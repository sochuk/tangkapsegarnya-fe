/* Tebas Segar! on the mini-game server: replaces the PeerJS (WebRTC) link with the server's WebSocket rooms
   (same messages as before, so game.js and play.html keep working), loads this screen's config from the CMS
   (texts, rules, modes) and draws QR codes with the server's /qr.svg. */
(function () {
  const BASE = window.TS_BASE || '';
  // billboard link: /s/<token> on the big screen, ?t=<token> on phones (added to the QR)
  const LINK = (location.pathname.slice(BASE.length).match(/^\/s\/([A-Za-z0-9_-]{8,40})(?:\/tebas)?\/?$/) || [])[1]
    || new URLSearchParams(location.search).get('t') || '';
  const HOST_ID = (() => { try { let id = sessionStorage.getItem('mgHostId'); if (!id) { id = Math.random().toString(36).slice(2) + Date.now().toString(36); sessionStorage.setItem('mgHostId', id); } return id; } catch (e) { return Math.random().toString(36).slice(2); } })();

  const DEFAULTS = {
    texts: {
      title1: 'Tebas', title2: 'Segar!',
      tagline: 'Belah buahnya, pecahkan gelembung botolnya, hindari landak laut. HP kamu jadi pedang air.',
      scanTitle: 'Scan untuk jadi pedang',
      hint: 'Tebas gelembung botol · hindari landak laut',
      thanks: 'Terima kasih sudah main!',
      rewardText: ''
    },
    style: 'fresho', // plaza (juice-bar plaza) | fresho (neon tunnel, lychee/peach/lime/mint)
    rules: { roundSeconds: 60, resultsSeconds: 15, ptsFruit: 5, ptsBotol: 10, ptsRasa: 20, ptsLandak: -15, cutSpeed: 7, chanceBotol: 11, chanceRasa: 4, chanceLandak: 11, leaderboard: 1 },
    modes: { twoPlayer: 1, cpu: 1, online: 0 },
    // uploaded images (empty = built-in 3D): background, logo, and one per object kind
    assets: { logo: '', background: '', jeruk: '', apel: '', stroberi: '', anggur: '', semangka: '', botol: '', rasa: '', landak: '' },
    // uploaded sounds (empty = built-in beeps; music empty = none)
    sounds: { cut: '', pop: '', hit: '', combo: '', skill: '', music: '' }
  };
  function merge(remote) {
    const r = remote && typeof remote === 'object' ? remote : {};
    const pick = (base, over) => {
      const out = Object.assign({}, base);
      if (over && typeof over === 'object') for (const k in base) {
        const v = over[k];
        if (typeof base[k] === 'number' && v !== '' && v !== null && Number.isFinite(+v)) out[k] = +v;
        else if (typeof base[k] === 'string' && typeof v === 'string') out[k] = v;
      }
      return out;
    };
    const c = { texts: pick(DEFAULTS.texts, r.texts), rules: pick(DEFAULTS.rules, r.rules), modes: pick(DEFAULTS.modes, r.modes),
      assets: pick(DEFAULTS.assets, r.assets), sounds: pick(DEFAULTS.sounds, r.sounds), style: r.style === 'fresho' ? 'fresho' : 'plaza' };
    if (!c.modes.twoPlayer && !c.modes.cpu && !c.modes.online) c.modes.twoPlayer = 1; // at least one mode
    return c;
  }
  async function fetchConfig() {
    try {
      const r = await fetch(BASE + '/config.json?' + (LINK ? 'link=' + encodeURIComponent(LINK) + '&' : '') + 'game=tebas', { cache: 'no-store' });
      if (r.status === 404 || r.status === 410) { const e = await r.json().catch(() => ({})); return { blocked: e.error || 'Link tidak aktif.' }; }
      if (r.ok) return { conf: merge(await r.json()) };
    } catch (e) {}
    return { conf: null };
  }

  // opened from the billboard menu (/s/<link>/tebas?hub=1&c=CODE): same room, and back to the menu after the round
  const FROM_HUB = new URLSearchParams(location.search).get('hub') === '1' && !!LINK;
  const TB = window.TB = { BASE, LINK, FROM_HUB, DEFAULTS, merge, fetchConfig, cfg: merge({}) };
  TB.ready = fetchConfig().then((res) => { if (res.conf) TB.cfg = res.conf; TB.blocked = res.blocked || null; if (window.TSGame) TSGame.configure(Object.assign({}, TB.cfg.rules, { fruits: ['jeruk', 'apel', 'stroberi'] /* lime, peach, lychee only */ })); return TB.cfg; });
  // load a script once the config is in (game.js reads it when it starts)
  TB.boot = (src) => TB.ready.then(() => {
    if (TB.blocked) return showBlocked(TB.blocked); // link disabled or expired in the CMS
    const s = document.createElement('script'); s.src = src; document.body.appendChild(s);
  });
  function showBlocked(msg) {
    const d = document.createElement('div');
    d.style.cssText = 'position:fixed;inset:0;display:grid;place-items:center;background:#0b2a45;color:#fff;font:600 28px Fredoka,system-ui,sans-serif;text-align:center;z-index:99;padding:40px';
    d.innerHTML = '<div><div style="font-size:56px;font-weight:700;margin-bottom:16px">Game tidak tersedia</div><div></div><div style="opacity:.75;margin-top:12px;font-size:22px">Hubungi pemilik kampanye. Halaman ini mengecek ulang setiap menit.</div></div>';
    d.querySelector('div > div:nth-child(2)').textContent = msg; document.body.appendChild(d);
    setInterval(async () => { const r = await fetchConfig(); if (!r.blocked) location.reload(); }, 60000);
  }

  // WebSocket to this server; the big screen's "host" message also says which game, link and screen it is
  window.SSWebSocket = function () {
    const ws = new WebSocket((location.protocol === 'https:' ? 'wss://' : 'ws://') + location.host + BASE + '/ws');
    if (window.SS_ROLE === 'host') {
      const send = ws.send.bind(ws);
      ws.send = (raw) => {
        try { const m = JSON.parse(raw); if (m && m.t === 'host') { m.game = 'tebas'; m.link = LINK; m.hostId = HOST_ID; raw = JSON.stringify(m); } } catch (e) {}
        send(raw);
      };
    }
    return ws;
  };
  window.ssQR = (text, color) => BASE + '/qr.svg?c=' + String(color || '#12233a').replace('#', '') + '&text=' + encodeURIComponent(text);
})();
