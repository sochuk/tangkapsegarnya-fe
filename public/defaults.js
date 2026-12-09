// Sub-path the game is served under (injected by the server, '' at the root).
window.TS_BASE = window.TS_BASE || '';

// Default game config. Used when the CMS is unreachable and as the base every CMS config is merged onto.
// Keep in sync with tangkapsegarnya-cms/defaults.json.
window.TS_DEFAULTS = {
  texts: {
    title: 'Tangkap Segarnya!',
    lobbySubtitle: 'Pindai QR dengan HP kamu untuk ikut main',
    thanks: 'Terima kasih sudah main!',
    botName: 'Bot',
    rewardText: ''          // e.g. "Menangkan merchandise eksklusif!" (empty = hidden)
  },
  style: 'sky',             // sky | tunnel (dark-blue neon tunnel, AQUA Fruity Fresho proposal)
  rules: {
    roundSeconds: 60,
    resultsSeconds: 12,
    autoStartDelay: 3,
    stunSeconds: 1.2,
    catcherSpeed: 1150,
    spawnStart: 0.6, spawnEnd: 0.3,
    fallStart: 380, fallEnd: 640,
    leaderboard: 1          // show today's top scores (1/0)
  },
  // type: normal | bonus (glow, falls faster) | bomb (stuns the catcher)
  // group: items with the same group share one row on the results screen
  items: [
    { id: 'water', name: 'Botol air', sprite: 'water', image: '', type: 'normal', group: 'Air', points: 10, weight: 34, size: 130, color: '#4fc3f7' },
    { id: 'orange', name: 'Jeruk', sprite: 'orange', image: '', type: 'normal', group: 'Buah', points: 5, weight: 10, size: 110, color: '#ffb347' },
    { id: 'straw', name: 'Stroberi', sprite: 'straw', image: '', type: 'normal', group: 'Buah', points: 5, weight: 10, size: 110, color: '#ffb347' },
    { id: 'apple', name: 'Apel', sprite: 'apple', image: '', type: 'normal', group: 'Buah', points: 5, weight: 10, size: 110, color: '#ffb347' },
    { id: 'grape', name: 'Anggur', sprite: 'grape', image: '', type: 'normal', group: 'Buah', points: 5, weight: 10, size: 110, color: '#ffb347' },
    { id: 'flavor', name: 'Botol rasa buah', sprite: 'flavor', image: '', type: 'bonus', group: 'Rasa', points: 20, weight: 8, size: 130, color: '#ff3d7f' },
    { id: 'bomb', name: 'Bom', sprite: 'bomb', image: '', type: 'bomb', group: 'Bom', points: -15, weight: 18, size: 120, color: '#2b2f3a' }
  ],
  assets: { background: '', backgroundPortrait: '', phoneBackground: '', catcher1: '', catcher2: '', logo: '' },
  sounds: { normal: '', bonus: '', bomb: '', music: '' }
};

// Merge a (possibly partial or malformed) remote config onto the defaults.
window.TS_mergeConfig = function (remote) {
  const D = window.TS_DEFAULTS, r = remote && typeof remote === 'object' ? remote : {};
  const pick = (base, over) => {
    const out = { ...base };
    if (over && typeof over === 'object') for (const k in base) {
      const v = over[k];
      if (typeof base[k] === 'number' && Number.isFinite(+v) && v !== '' && v !== null) out[k] = +v;
      else if (typeof base[k] === 'string' && typeof v === 'string') out[k] = v;
    }
    return out;
  };
  const items = Array.isArray(r.items) && r.items.length ? r.items : D.items;
  return {
    style: ['sky', 'tunnel'].includes(r.style) ? r.style : D.style,
    texts: pick(D.texts, r.texts),
    rules: pick(D.rules, r.rules),
    assets: pick(D.assets, r.assets),
    sounds: pick(D.sounds, r.sounds),
    items: (function () {
      const list = items.map((it, i) => {
        const m = pick({ id: 'item' + i, name: 'Item', sprite: '', image: '', type: 'normal', group: 'Lainnya', points: 5, weight: 10, size: 110, color: '#ffb347' }, it);
        if (!['normal', 'bonus', 'bomb'].includes(m.type)) m.type = 'normal';
        m.weight = Math.max(0, m.weight); m.size = Math.max(40, Math.min(300, m.size));
        return m;
      }).filter(it => it.weight > 0 && (it.image || it.sprite));
      return list.length ? list : D.items.map(it => ({ ...it }));
    })()
  };
};

// Fetch the live config from the game server (which proxies and caches the CMS).
// link: billboard share token (or empty for the default theme).
// Returns { conf, blocked } — blocked is set when the CMS says the link is unknown, disabled or expired.
window.TS_fetchConfig = async function (link) {
  try {
    const r = await fetch(window.TS_BASE + '/config.json' + (link ? '?link=' + encodeURIComponent(link) + '&game=tangkap' : ''), { cache: 'no-store' });
    if (r.status === 404 || r.status === 410) { const e = await r.json().catch(() => ({})); return { conf: null, blocked: e.error || 'Link tidak aktif.' }; }
    if (r.ok) return { conf: window.TS_mergeConfig(await r.json()) };
  } catch {}
  return { conf: null };
};
window.TS_loadConfig = async function (link) {
  const { conf, blocked } = await window.TS_fetchConfig(link);
  return { conf: conf || window.TS_mergeConfig({}), blocked };
};
