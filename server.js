// Tangkap Segarnya! — server: static files + WebSocket rooms (1 host screen, 2 phone players)
const http = require('http');
const fs = require('fs');
const path = require('path');
const { WebSocketServer } = require('ws');
const QRCode = require('qrcode');

const PORT = process.env.PORT || 3000;
const PUB = path.join(__dirname, 'public');
const TYPES = { '.html': 'text/html; charset=utf-8', '.js': 'text/javascript; charset=utf-8', '.css': 'text/css; charset=utf-8', '.svg': 'image/svg+xml', '.png': 'image/png', '.ico': 'image/x-icon' };

// ---- CMS link: config + uploaded assets are fetched from the CMS and cached on disk,
// so the game keeps working with the last known config if the CMS goes offline during an event.
const CMS_URL = (process.env.CMS_URL ?? 'http://localhost:4000').replace(/\/+$/, '');
const CACHE = path.join(__dirname, '.cms-cache');
const CACHE_UP = path.join(CACHE, 'uploads');
fs.mkdirSync(CACHE_UP, { recursive: true });
const ASSET_RE = /^[a-f0-9]{16,64}\.(png|jpe?g|webp|gif|svg|mp3|ogg|wav|m4a)$/;
const ASSET_TYPES = { png: 'image/png', jpg: 'image/jpeg', jpeg: 'image/jpeg', webp: 'image/webp', gif: 'image/gif', svg: 'image/svg+xml', mp3: 'audio/mpeg', ogg: 'audio/ogg', wav: 'audio/wav', m4a: 'audio/mp4' };
const ASSET_HEADERS = { 'Cache-Control': 'public, max-age=31536000, immutable', 'X-Content-Type-Options': 'nosniff', 'Content-Security-Policy': "default-src 'none'; style-src 'unsafe-inline'; img-src data:; sandbox" };

async function fetchAsset(name) {
  const file = path.join(CACHE_UP, name);
  try { return await fs.promises.readFile(file); } catch {}
  if (!CMS_URL) return null;
  const r = await fetch(`${CMS_URL}/uploads/${name}`, { signal: AbortSignal.timeout(10000) });
  if (!r.ok) return null;
  const buf = Buffer.from(await r.arrayBuffer());
  try { await fs.promises.mkdir(CACHE_UP, { recursive: true }); await fs.promises.writeFile(file, buf); } catch {}
  return buf;
}
async function getConfig() {
  const cacheFile = path.join(CACHE, 'config.json');
  if (CMS_URL) {
    try {
      const r = await fetch(`${CMS_URL}/api/config`, { signal: AbortSignal.timeout(2500) });
      if (r.ok) {
        // asset paths from the CMS (/uploads/x) are served through this server (/cms/uploads/x)
        const text = JSON.stringify(await r.json()).replaceAll('"/uploads/', '"/cms/uploads/');
        fs.promises.mkdir(CACHE, { recursive: true }).then(() => fs.promises.writeFile(cacheFile, text)).catch(() => {});
        // warm the asset cache in the background so the event survives a CMS outage
        for (const m of text.matchAll(/"\/cms\/uploads\/([^"]+)"/g)) if (ASSET_RE.test(m[1])) fetchAsset(m[1]).catch(() => {});
        return { text, source: 'cms' };
      }
    } catch {}
  }
  try { return { text: await fs.promises.readFile(cacheFile, 'utf8'), source: 'cache' }; } catch {}
  return { text: '{}', source: 'default' };
}

const server = http.createServer(async (req, res) => {
  const url = new URL(req.url, 'http://x');
  if (url.pathname === '/config.json') {
    const { text, source } = await getConfig();
    res.writeHead(200, { 'Content-Type': 'application/json; charset=utf-8', 'Cache-Control': 'no-store', 'X-Config-Source': source });
    return res.end(text);
  }
  if (url.pathname.startsWith('/cms/uploads/')) {
    const name = url.pathname.slice('/cms/uploads/'.length);
    if (!ASSET_RE.test(name)) { res.writeHead(404); return res.end(); }
    let buf = null; try { buf = await fetchAsset(name); } catch {}
    if (!buf) { res.writeHead(404); return res.end(); }
    res.writeHead(200, { 'Content-Type': ASSET_TYPES[name.split('.').pop()], ...ASSET_HEADERS });
    return res.end(buf);
  }
  if (url.pathname === '/qr.svg') {
    const text = url.searchParams.get('text') || '';
    if (text.length > 300) { res.writeHead(400); return res.end(); }
    const svg = await QRCode.toString(text, { type: 'svg', margin: 1, errorCorrectionLevel: 'M', color: { dark: url.searchParams.get('c') ? '#' + url.searchParams.get('c').replace(/[^0-9a-f]/gi, '').slice(0, 6) : '#17324d', light: '#ffffff' } });
    res.writeHead(200, { 'Content-Type': 'image/svg+xml', 'Cache-Control': 'no-store' });
    return res.end(svg);
  }
  let p = url.pathname;
  if (p === '/') p = '/host.html';
  if (p === '/play' || p === '/main') p = '/play.html';
  const file = path.normalize(path.join(PUB, p));
  if (!file.startsWith(PUB)) { res.writeHead(403); return res.end(); }
  fs.readFile(file, (err, data) => {
    if (err) { res.writeHead(404, { 'Content-Type': 'text/plain' }); return res.end('Tidak ditemukan'); }
    res.writeHead(200, { 'Content-Type': TYPES[path.extname(file)] || 'application/octet-stream', 'Cache-Control': 'no-cache' });
    res.end(data);
  });
});

// ---- rooms ----
const rooms = new Map(); // code -> { host, players: {1:{ws,token,name}|null, 2:...} }
const LETTERS = 'ABCDEFGHJKLMNPQRSTUVWXYZ';
function newCode() {
  let c;
  do { c = Array.from({ length: 4 }, () => LETTERS[Math.floor(Math.random() * LETTERS.length)]).join(''); } while (rooms.has(c));
  return c;
}
const send = (ws, msg) => { if (ws && ws.readyState === 1) ws.send(JSON.stringify(msg)); };
const token = () => Math.random().toString(36).slice(2, 12);

function playersInfo(room) {
  const out = {};
  for (const s of [1, 2]) {
    const p = room.players[s];
    out[s] = p ? { name: p.name, online: !!(p.ws && p.ws.readyState === 1) } : null;
  }
  return out;
}
function pushPlayers(room) { send(room.host, { t: 'players', players: playersInfo(room) }); }

const wss = new WebSocketServer({ server, path: '/ws' });
wss.on('connection', (ws) => {
  ws.isAlive = true;
  ws.on('pong', () => { ws.isAlive = true; });
  ws.on('message', (raw) => {
    let m; try { m = JSON.parse(raw); } catch { return; }

    // ---------- host ----------
    if (m.t === 'host') {
      let code = typeof m.code === 'string' && /^[A-Z]{4}$/.test(m.code) ? m.code : null;
      let room = code && rooms.get(code);
      if (room) { if (room.host && room.host !== ws) try { room.host.close(); } catch {} room.host = ws; }
      else { code = newCode(); room = { host: ws, players: { 1: null, 2: null } }; rooms.set(code, room); }
      ws.role = 'host'; ws.code = code;
      send(ws, { t: 'room', code });
      pushPlayers(room);
      return;
    }
    if (ws.role === 'host') {
      const room = rooms.get(ws.code); if (!room) return;
      if (m.t === 'toPlayer') { const p = room.players[m.slot]; if (p) send(p.ws, m.msg); }
      if (m.t === 'toAll') { for (const s of [1, 2]) if (room.players[s]) send(room.players[s].ws, m.msg); }
      if (m.t === 'kick') { // free slots after a round
        for (const s of (m.slots || [1, 2])) { const p = room.players[s]; if (p) { send(p.ws, { t: 'kicked' }); room.players[s] = null; } }
        pushPlayers(room);
      }
      return;
    }

    // ---------- player ----------
    if (m.t === 'join') {
      const code = String(m.code || '').toUpperCase().trim();
      const room = rooms.get(code);
      if (!room) return send(ws, { t: 'error', reason: 'room', text: 'Kode ruang tidak ditemukan. Cek lagi kode di layar besar.' });
      let slot = null;
      // reclaim by token (reconnect)
      for (const s of [1, 2]) if (room.players[s] && m.token && room.players[s].token === m.token) slot = s;
      if (!slot) {
        const want = Number(m.slot);
        if ((want === 1 || want === 2) && !room.players[want]) slot = want;
        else if (!room.players[1]) slot = 1; else if (!room.players[2]) slot = 2;
      }
      if (!slot) return send(ws, { t: 'error', reason: 'full', text: 'Dua pemain sudah bermain. Tunggu giliran berikutnya ya!' });
      const prev = room.players[slot];
      if (prev && prev.ws && prev.ws !== ws) try { prev.ws.close(); } catch {}
      const name = String(m.name || prev?.name || ('Pemain ' + slot)).slice(0, 14);
      const tk = prev?.token || token();
      room.players[slot] = { ws, token: tk, name };
      ws.role = 'player'; ws.code = code; ws.slot = slot;
      send(ws, { t: 'joined', slot, token: tk, name, code });
      send(room.host, { t: 'joined', slot });
      pushPlayers(room);
      return;
    }
    if (ws.role === 'player') {
      const room = rooms.get(ws.code); if (!room || room.players[ws.slot]?.ws !== ws) return;
      if (m.t === 'ping') return send(ws, { t: 'pong', ts: m.ts });
      if (m.t === 'in') send(room.host, { t: 'in', slot: ws.slot, dir: Math.max(-1, Math.min(1, Number(m.dir) || 0)) });
      if (m.t === 'ready') send(room.host, { t: 'ready', slot: ws.slot });
      if (m.t === 'leave') { room.players[ws.slot] = null; pushPlayers(room); }
    }
  });
  ws.on('close', () => {
    const room = ws.code && rooms.get(ws.code);
    if (!room) return;
    if (ws.role === 'player' && room.players[ws.slot]?.ws === ws) { send(room.host, { t: 'in', slot: ws.slot, dir: 0 }); pushPlayers(room); }
  });
});

// heartbeat + cleanup of rooms whose host is gone for 30 min
setInterval(() => {
  wss.clients.forEach((ws) => { if (!ws.isAlive) return ws.terminate(); ws.isAlive = false; try { ws.ping(); } catch {} });
  const now = Date.now();
  for (const [code, room] of rooms) {
    const hostUp = room.host && room.host.readyState === 1;
    if (hostUp) room.lastSeen = now; else if (now - (room.lastSeen || now) > 30 * 60e3) rooms.delete(code);
    else room.lastSeen = room.lastSeen || now;
  }
}, 15000);

server.listen(PORT, () => console.log(`Tangkap Segarnya! jalan di http://localhost:${PORT}  (CMS: ${CMS_URL || 'tidak dipakai'})`));
