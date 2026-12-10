// Mini-game server: static files + WebSocket rooms (1 host screen, 2 phone players) for every game
// (Tangkap Segarnya! at /, Tebas Segar! at /tebas/). Config per game/theme comes from the CMS.
const http = require('http');
const fs = require('fs');
const path = require('path');
const { WebSocketServer } = require('ws');
const QRCode = require('qrcode');

const PORT = process.env.PORT || 3000;
// BASE_PATH: serve the game under a sub-path behind a reverse proxy (e.g. /minigame). Requests without
// the prefix still work, so the CMS and health checks can call the container directly.
const BASE = (() => { let b = (process.env.BASE_PATH || '').trim().replace(/\/+$/, ''); if (b && !b.startsWith('/')) b = '/' + b; return b; })();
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
// link = billboard share token from the CMS ('' = default theme).
// CMS says the link is unknown/disabled/expired → { status: 404/410 } and the cached copy is dropped.
// CMS unreachable → last cached copy, so billboards keep running through a CMS outage.
const LINK_RE = /^[A-Za-z0-9_-]{8,40}$/;
const GAMES = ['tangkap', 'tebas'];
async function getConfig(link, game = 'tangkap', linkGame = '') {
  if (!GAMES.includes(game)) game = 'tangkap';
  if (linkGame && !GAMES.includes(linkGame)) linkGame = '';
  // link + game = that game's theme on the link; link alone = the link's own theme (and its list of games)
  const cacheFile = path.join(CACHE, link ? `link-${link}${linkGame ? '-' + linkGame : ''}.json` : game === 'tangkap' ? 'config.json' : `config-${game}.json`);
  if (CMS_URL) {
    try {
      const r = await fetch(link ? `${CMS_URL}/api/links/${link}/config${linkGame ? '?game=' + linkGame : ''}` : `${CMS_URL}/api/config?game=${game}`, { signal: AbortSignal.timeout(2500) });
      if (r.status === 404 || r.status === 410) {
        fs.promises.unlink(cacheFile).catch(() => {});
        return { status: r.status, text: await r.text(), source: 'cms' };
      }
      if (r.ok) {
        // asset paths from the CMS (/uploads/x) are served through this server (/cms/uploads/x)
        const text = JSON.stringify(await r.json()).replaceAll('"/uploads/', `"${BASE}/cms/uploads/`);
        fs.promises.mkdir(CACHE, { recursive: true }).then(() => fs.promises.writeFile(cacheFile, text)).catch(() => {});
        // warm the asset cache in the background so the event survives a CMS outage
        for (const m of text.matchAll(/\/cms\/uploads\/([^"]+)"/g)) if (ASSET_RE.test(m[1])) fetchAsset(m[1]).catch(() => {});
        return { status: 200, text, source: 'cms' };
      }
    } catch {}
  }
  try { return { status: 200, text: await fs.promises.readFile(cacheFile, 'utf8'), source: 'cache' }; } catch {}
  return { status: 200, text: '{}', source: 'default' };
}

async function getHub(link) {
  const cacheFile = path.join(CACHE, `hub-${link}.json`);
  if (CMS_URL) {
    try {
      const r = await fetch(`${CMS_URL}/api/links/${link}/hub`, { signal: AbortSignal.timeout(2500) });
      if (r.status === 404 || r.status === 410) { fs.promises.unlink(cacheFile).catch(() => {}); return { status: r.status, text: await r.text() }; }
      if (r.ok) {
        const text = JSON.stringify(await r.json()).replaceAll('"/uploads/', `"${BASE}/cms/uploads/`);
        fs.promises.writeFile(cacheFile, text).catch(() => {});
        for (const m of text.matchAll(/\/cms\/uploads\/([^"]+)"/g)) if (ASSET_RE.test(m[1])) fetchAsset(m[1]).catch(() => {});
        return { status: 200, text };
      }
    } catch {}
  }
  try { return { status: 200, text: await fs.promises.readFile(cacheFile, 'utf8') }; } catch {}
  return { status: 404, text: '{"error":"Link tidak ditemukan."}' };
}

// player names are shown on a public screen: replace rude ones with "Pemain N"
const BAD_LONG = ['anjing', 'anjir', 'bangsat', 'kontol', 'memek', 'ngentot', 'ngewe', 'jancok', 'jancuk', 'goblok', 'tolol', 'kampret', 'bajingan', 'keparat', 'pepek', 'pantek', 'lonte', 'perek', 'peler', 'titit', 'bencong', 'fuck', 'shit', 'bitch', 'pussy', 'whore', 'nigga', 'nigger', 'asshole', 'penis', 'vagina', 'porn', 'bokep', 'colmek', 'jembut', 'pukimak', 'cukimai', 'kimak', 'setan', 'iblis'];
const BAD_WORD = ['asu', 'itil', 'coli', 'sange', 'puki', 'tai', 'babi', 'bego', 'dick', 'cock', 'sex', 'seks', 'ass', 'mampus'];
function cleanName(raw, slot) {
  const name = String(raw || '').replace(/[\u0000-\u001f<>]/g, '').trim().slice(0, 14);
  if (!name) return 'Pemain ' + slot;
  const norm = name.toLowerCase().replace(/[013457@$!|]/g, c => ({ 0: 'o', 1: 'i', 3: 'e', 4: 'a', 5: 's', 7: 't', '@': 'a', $: 's', '!': 'i', '|': 'i' }[c]));
  const squashed = norm.replace(/[^a-z]/g, '').replace(/(.)\1+/g, '$1');
  const words = norm.split(/[^a-z]+/).map(w => w.replace(/(.)\1+/g, '$1'));
  if (BAD_LONG.some(w => squashed.includes(w.replace(/(.)\1+/g, '$1'))) || words.some(w => BAD_WORD.includes(w))) return 'Pemain ' + slot;
  return name;
}

const server = http.createServer(async (req, res) => {
  const url = new URL(req.url, 'http://x');
  if (BASE && url.pathname === BASE) { res.writeHead(301, { Location: BASE + '/' + url.search }); return res.end(); }
  if (BASE && url.pathname.startsWith(BASE + '/')) url.pathname = url.pathname.slice(BASE.length);
  if (url.pathname === '/healthz') { res.writeHead(200, { 'Content-Type': 'text/plain' }); return res.end('ok'); }
  // for deploys: how many game rooms have a phone connected right now (the pipeline waits for 0)
  if (url.pathname === '/busyz') {
    let n = 0;
    for (const r of rooms.values()) if (r.game !== 'hub' && [1, 2].some((k) => r.players[k] && r.players[k].ws && r.players[k].ws.readyState === 1)) n++;
    res.writeHead(200, { 'Content-Type': 'text/plain', 'Cache-Control': 'no-store' }); return res.end(String(n));
  }
  if (url.pathname === '/config.json') {
    const link = url.searchParams.get('link') || '';
    if (link && !LINK_RE.test(link)) { res.writeHead(404, { 'Content-Type': 'application/json' }); return res.end('{"error":"Link tidak ditemukan."}'); }
    const game = url.searchParams.get('game') || 'tangkap';
    const { status, text, source } = await getConfig(link, game, link ? game : '');
    res.writeHead(status, { 'Content-Type': 'application/json; charset=utf-8', 'Cache-Control': 'no-store', 'X-Config-Source': source });
    return res.end(text);
  }
  if (url.pathname === '/hub.json') {
    const link = url.searchParams.get('link') || '';
    if (!LINK_RE.test(link)) { res.writeHead(404, { 'Content-Type': 'application/json' }); return res.end('{"error":"Link tidak ditemukan."}'); }
    const { status, text } = await getHub(link);
    res.writeHead(status, { 'Content-Type': 'application/json; charset=utf-8', 'Cache-Control': 'no-store' });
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
  if (p === '/tebas') { res.writeHead(301, { Location: BASE + '/tebas/' + url.search }); return res.end(); }
  if (p === '/tebas/') p = '/tebas/index.html';
  // /s/<link>: billboard screen for a CMS share link; the link's theme says which game to open
  const sm = p.match(/^\/s\/([A-Za-z0-9_-]{8,40})(?:\/(tangkap|tebas))?\/?$/);
  if (sm) {
    p = '/host.html';
    if (sm[2]) { if (sm[2] === 'tebas') p = '/tebas/index.html'; }
    else {
      const { status, text } = await getConfig(sm[1]);
      if (status === 200) {
        try { const c = JSON.parse(text); if ((c.games || []).length > 1) p = '/hub.html'; else if (c.game === 'tebas') p = '/tebas/index.html'; } catch {}
      }
    }
  }
  if (p === '/pick') p = '/pick.html';
  if (p === '/') p = '/host.html';
  if (p === '/play' || p === '/main') p = '/play.html';
  const file = path.normalize(path.join(PUB, p));
  if (!file.startsWith(PUB)) { res.writeHead(403); return res.end(); }
  fs.readFile(file, (err, data) => {
    if (err) { res.writeHead(404, { 'Content-Type': 'text/plain' }); return res.end('Tidak ditemukan'); }
    res.writeHead(200, { 'Content-Type': TYPES[path.extname(file)] || 'application/octet-stream', 'Cache-Control': 'no-cache' });
    if (path.extname(file) === '.html') {
      // pages use root-absolute paths; point them at BASE and tell the scripts where they live
      data = data.toString('utf8').replace('<head>', `<head><script>window.TS_BASE=${JSON.stringify(BASE)}</script>`).replaceAll('src="/', `src="${BASE}/`);
      // Tebas pages use relative paths; the base keeps them working when opened as /s/<link>
      if (p.startsWith('/tebas/')) data = data.replace('<head>', `<head><base href="${BASE}/tebas/">`);
    }
    res.end(data);
  });
});

// ---- daily leaderboard: top scores per game + billboard link, per day (Asia/Jakarta), shared by every screen of
// that link. The CMS keeps the full history (PostgreSQL): every round's scores are sent there, and after a restart
// the day's top 10 is read back from it. leaderboard.json (cache volume) is the fallback when the CMS is down. ----
const BOARD_FILE = path.join(CACHE, 'leaderboard.json');
let boards = {}; try { boards = JSON.parse(fs.readFileSync(BOARD_FILE, 'utf8')); } catch {}
const today = () => new Intl.DateTimeFormat('en-CA', { timeZone: 'Asia/Jakarta' }).format(new Date());
const boardKey = (room) => `${room.game}|${room.link || '-'}|${today()}`;
const boardTop = (room) => (boards[boardKey(room)] || []).slice(0, 10).map(({ name, score }) => ({ name, score }));
// the game menu (hub) shows the top 10 of every game on its link
const hubBoards = (room) => Object.fromEntries(['tangkap', 'tebas'].map((g) => [g, boardTop({ game: g, link: room.link })]));
let boardSave = null;
const SCORE_KEY = process.env.SCORE_KEY || '';
// scores waiting to reach the CMS (kept in memory and retried, so a CMS restart does not lose a round)
const outbox = [];
async function flushScores() {
  while (CMS_URL && outbox.length) {
    const b = outbox[0];
    try {
      const r = await fetch(`${CMS_URL}/api/scores`, { method: 'POST', headers: { 'Content-Type': 'application/json', 'X-Score-Key': SCORE_KEY }, body: JSON.stringify(b), signal: AbortSignal.timeout(5000) });
      // 401 = a CMS without the scores API yet (during a deploy), 5xx = CMS trouble: keep and retry later.
      // 403/404/413/422 = this batch will never be accepted (wrong key, deleted link, bad data): drop it.
      if (r.status === 401 || r.status >= 500) throw new Error('CMS ' + r.status);
      if (!r.ok) console.warn('skor ditolak CMS:', r.status, await r.text().catch(() => ''));
      outbox.shift();
    } catch (e) { return; } // try again later
  }
  if (importing && !outbox.length) { importing = false; fs.promises.writeFile(IMPORTED, new Date().toISOString()).catch(() => {}); console.log('riwayat leaderboard lama terkirim ke CMS'); }
}
// one time: the days already in leaderboard.json (before the CMS kept history) go to the CMS with their own day
const IMPORTED = path.join(CACHE, 'leaderboard-sent-to-cms');
let importing = false;
if (CMS_URL && !fs.existsSync(IMPORTED) && Object.keys(boards).length) {
  importing = true;
  for (const [key, list] of Object.entries(boards)) {
    const [game, link, day] = key.split('|');
    outbox.push({ game, link: link === '-' ? '' : link, entries: list.map((e) => ({ name: e.name, score: e.score, day, at: e.at })) });
  }
  setTimeout(flushScores, 5000);
}
setInterval(flushScores, 30000);
// once per game + link + day: merge the CMS's top 10 into the board (after a restart, or a second server)
const boardLoaded = new Set();
async function loadBoard(game, link) {
  const key = boardKey({ game, link });
  if (!CMS_URL || boardLoaded.has(key)) return;
  boardLoaded.add(key);
  try {
    const r = await fetch(`${CMS_URL}/api/scores/top?game=${encodeURIComponent(game)}&link=${encodeURIComponent(link || '')}&day=${key.split('|')[2]}`, { signal: AbortSignal.timeout(4000) });
    if (!r.ok) throw new Error('CMS ' + r.status);
    const top = (await r.json()).top || [], list = boards[key] || (boards[key] = []);
    for (const e of top) if (!list.some((x) => x.name === e.name && x.score === e.score)) list.push({ name: e.name, score: e.score, at: 0 });
    list.sort((a, b) => b.score - a.score || a.at - b.at); list.length = Math.min(list.length, 10);
    pushBoards(game, link);
  } catch (e) { boardLoaded.delete(key); }
}
function pushBoards(game, link) {
  for (const r of rooms.values()) {
    if (r.game === game && r.link === link) send(r.host, { t: 'board', top: boardTop(r) });
    if (r.game === 'hub' && r.link === link) send(r.host, { t: 'boards', boards: hubBoards(r) });
  }
}
function addScores(room, entries) {
  outbox.push({ game: room.game, link: room.link || '', entries: entries.map((e) => ({ name: e.name, score: e.score })) });
  flushScores();
  const key = boardKey(room), list = boards[key] || (boards[key] = []);
  for (const e of entries) list.push({ name: e.name, score: e.score, at: Date.now() });
  list.sort((a, b) => b.score - a.score || a.at - b.at); list.length = Math.min(list.length, 10);
  // keep a week of days
  const keep = new Set(Array.from({ length: 7 }, (_, i) => new Intl.DateTimeFormat('en-CA', { timeZone: 'Asia/Jakarta' }).format(new Date(Date.now() - i * 864e5))));
  for (const k of Object.keys(boards)) if (!keep.has(k.split('|')[2])) delete boards[k];
  clearTimeout(boardSave); boardSave = setTimeout(() => fs.promises.writeFile(BOARD_FILE, JSON.stringify(boards)).catch(() => {}), 500);
  // every screen of the same game + link gets the new ranking
  pushBoards(room.game, room.link);
}

// ---- rooms ----
const rooms = new Map(); // code -> { host, game, link, players: {1:{ws,token,name}|null, 2:...} }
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

const wss = new WebSocketServer({ noServer: true });
server.on('upgrade', (req, socket, head) => {
  const p = new URL(req.url, 'http://x').pathname;
  if (p !== '/ws' && p !== BASE + '/ws') return socket.destroy();
  wss.handleUpgrade(req, socket, head, (ws) => wss.emit('connection', ws, req));
});
wss.on('connection', (ws) => {
  ws.isAlive = true;
  ws.on('pong', () => { ws.isAlive = true; });
  ws.on('message', (raw) => {
    let m; try { m = JSON.parse(raw); } catch { return; }

    // ---------- host ----------
    if (m.t === 'host') {
      const link = typeof m.link === 'string' && LINK_RE.test(m.link) ? m.link : '';
      let code = typeof m.code === 'string' && /^[A-Z]{4}$/.test(m.code) ? m.code : null;
      const hostId = typeof m.hostId === 'string' ? m.hostId.slice(0, 40) : '';
      const game = GAMES.includes(m.game) || m.game === 'hub' ? m.game : 'tangkap';
      let room = code && rooms.get(code);
      if (room && room.link !== link) { room = null; code = null; } // code taken by another billboard
      // the room's screen is still connected and this is a different screen (another tab/device opened the same
      // link): give it a room of its own instead of taking over — otherwise the two screens kick each other forever
      // and the round on the first screen never finishes. Same screen (reload, network blip) = same hostId = takeover.
      if (room && room.host && room.host !== ws && room.host.readyState === 1 && room.hostId !== hostId) { room = null; code = null; }
      if (room && room.game !== game && room.host && room.host !== ws && room.host.readyState === 1 && room.hostId !== hostId) { room = null; code = null; }
      if (room) {
        if (room.host && room.host !== ws) try { room.host.close(); } catch {}
        // back to the game menu from a game (round over, timed out, or the screen reloaded): players of that game
        // must not linger in the menu (their phones keep reconnecting with their token) — free both seats
        if (game === 'hub' && room.game !== 'hub') for (const s of [1, 2]) { const p = room.players[s]; if (p) { send(p.ws, { t: 'kicked' }); room.players[s] = null; } }
        room.host = ws; room.hostId = hostId; room.game = game;
      }
      else {
        if (!code || rooms.has(code)) code = newCode(); // reclaim the billboard's previous code after a restart, so its QR stays the same
        room = { host: ws, hostId, game, link, players: { 1: null, 2: null } }; rooms.set(code, room);
      }
      ws.role = 'host'; ws.code = code;
      send(ws, { t: 'room', code });
      send(ws, game === 'hub' ? { t: 'boards', boards: hubBoards(room) } : { t: 'board', top: boardTop(room) });
      for (const g of (game === 'hub' ? ['tangkap', 'tebas'] : [game])) loadBoard(g, room.link);
      pushPlayers(room);
      return;
    }
    if (ws.role === 'host') {
      const room = rooms.get(ws.code); if (!room) return;
      if (m.t === 'toPlayer') { const p = room.players[m.slot]; if (p) send(p.ws, m.msg); }
      if (m.t === 'toAll') { for (const s of [1, 2]) if (room.players[s]) send(room.players[s].ws, m.msg); }
      // end of a round: the screen reports the human players' scores (names are re-checked here)
      if (m.t === 'score' && Array.isArray(m.entries)) {
        const entries = m.entries.slice(0, 2).map((e, i) => ({ name: cleanName(e && e.name, i + 1), score: Math.round(Number(e && e.score)) }))
          .filter((e) => Number.isFinite(e.score) && e.score > 0 && e.score <= 100000);
        if (entries.length) addScores(room, entries);
      }
      if (m.t === 'kick') { // free slots after a round
        for (const s of (m.slots || [1, 2])) { const p = room.players[s]; if (p) { send(p.ws, { t: 'kicked' }); room.players[s] = null; } }
        pushPlayers(room);
      }
      // new room code after every round: old QR links and typed codes stop working, so players who want
      // another round have to scan the new QR on the screen
      if (m.t === 'rotate') {
        for (const s of [1, 2]) { const p = room.players[s]; if (p) { send(p.ws, { t: 'kicked' }); room.players[s] = null; } }
        const next = newCode();
        rooms.delete(ws.code); rooms.set(next, room); ws.code = next;
        send(ws, { t: 'room', code: next });
        pushPlayers(room);
      }
      return;
    }

    // ---------- player ----------
    if (m.t === 'join') {
      const code = String(m.code || '').toUpperCase().trim();
      const room = rooms.get(code);
      if (!room) return send(ws, { t: 'error', reason: 'room', text: 'Kode sudah tidak berlaku atau salah. Scan ulang QR di layar besar.' });
      let slot = null;
      // reclaim by token (reconnect)
      for (const s of [1, 2]) if (room.players[s] && m.token && room.players[s].token === m.token) slot = s;
      // a phone from an earlier round reconnecting with its old token must not take a free seat as a new visitor
      if (!slot && m.token) return send(ws, { t: 'kicked', reason: 'expired' });
      if (!slot) {
        const want = Number(m.slot);
        if (room.game === 'tangkap' && (want === 1 || want === 2)) {
          // a QR belongs to one slot: scanning a taken one (e.g. from a photo) never moves you to the other slot
          if (!room.players[want]) slot = want;
          else if (!room.players[3 - want]) return send(ws, { t: 'error', reason: 'taken', text: `QR Pemain ${want} sudah dipakai. Scan QR Pemain ${3 - want} di layar besar.` });
        } else if ((want === 1 || want === 2) && !room.players[want]) slot = want;
        else if (!room.players[1]) slot = 1; else if (!room.players[2]) slot = 2;
      }
      if (room.game === 'hub' && slot === 2) return send(ws, { t: 'error', reason: 'busy', text: 'Ada pengunjung yang sedang memilih game. Tunggu sebentar, lalu scan QR di layar lagi.' });
      if (!slot) return send(ws, { t: 'error', reason: 'full', text: 'Billboard ini sedang dipakai 2 pemain. Coba lagi setelah ronde selesai (sekitar 1 menit).' });
      const prev = room.players[slot];
      if (prev && prev.ws && prev.ws !== ws) try { prev.ws.close(); } catch {}
      const name = cleanName(m.name || prev?.name, slot);
      const tk = prev?.token || token();
      room.players[slot] = { ws, token: tk, name };
      ws.role = 'player'; ws.code = code; ws.slot = slot;
      send(ws, { t: 'joined', slot, token: tk, name, code, link: room.link });
      send(room.host, { t: 'joined', slot });
      pushPlayers(room);
      return;
    }
    if (ws.role === 'player') {
      const room = rooms.get(ws.code); if (!room || room.players[ws.slot]?.ws !== ws) return;
      if (m.t === 'ping') return send(ws, { t: 'pong', ts: m.ts });
      if (m.t === 'in') send(room.host, { t: 'in', slot: ws.slot, dir: Math.max(-1, Math.min(1, Number(m.dir) || 0)) });
      if (m.t === 'ready') send(room.host, { t: 'ready', slot: ws.slot });
      if (m.t === 'solo') send(room.host, { t: 'solo', slot: ws.slot });
      // billboard menu: player 1 picks a game; in a game player 1 picks "berdua" (duo) or "sendiri" (solo)
      if (m.t === 'pick' && GAMES.includes(m.game)) send(room.host, { t: 'pick', slot: ws.slot, game: m.game });
      if (m.t === 'mode' && (m.mode === 'duo' || m.mode === 'solo')) send(room.host, { t: 'mode', slot: ws.slot, mode: m.mode });
      if (m.t === 'b' && m.d && typeof m.d === 'object') {
        const num = (v) => Math.max(-2, Math.min(2, Number(v) || 0));
        const d = { k: String(m.d.k || '').slice(0, 8) };
        if (typeof m.d.d === 'string') d.d = m.d.d.slice(0, 6);
        for (const f of ['x', 'p', 'a', 'c']) if (m.d[f] != null) d[f] = num(m.d[f]);
        if (m.d.e != null) d.e = Math.max(0, Math.min(5, Math.floor(Number(m.d.e) || 0)));
        send(room.host, { t: 'b', slot: ws.slot, d });
      }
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
  const now = Date.now();
  if (now - (global.lastPing || 0) >= 15000) { global.lastPing = now; wss.clients.forEach((ws) => { if (!ws.isAlive) return ws.terminate(); ws.isAlive = false; try { ws.ping(); } catch {} }); }
  for (const [code, room] of rooms) {
    const hostUp = room.host && room.host.readyState === 1;
    if (hostUp) room.lastSeen = now; else if (now - (room.lastSeen || now) > 30 * 60e3) rooms.delete(code);
    else room.lastSeen = room.lastSeen || now;
    // a phone that left (closed the browser, lost signal) gives its seat back after 30 s even if the
    // billboard page is asleep, so the screen never stays stuck on "menyambung ulang…"
    let freed = false;
    for (const s of [1, 2]) {
      const p = room.players[s]; if (!p) continue;
      if (p.ws && p.ws.readyState === 1) { p.offAt = 0; continue; }
      p.offAt = p.offAt || now;
      if (now - p.offAt > 30e3) { room.players[s] = null; freed = true; }
    }
    if (freed) pushPlayers(room);
  }
}, 5000);

server.listen(PORT, () => console.log(`Mini-game jalan di http://localhost:${PORT}${BASE}/ (Tangkap Segarnya!) dan ${BASE}/tebas/ (Tebas Segar!)  CMS: ${CMS_URL || 'tidak dipakai'}`));
