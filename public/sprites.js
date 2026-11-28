// Placeholder art, style "A + C" (thick outlines + gloss). Replace any sprite by returning your own SVG/PNG.
(function () {
  let uid = 0;
  const P = {
    ink: '#17324d', water: '#1a8fe0', waterL: '#b8f0ff', cap: '#0a4fb3', label: '#fff', labelInk: '#0a4fb3',
    flav: '#ff3d7f', flavL: '#ffc36b', flavCap: '#c4146a', orange: '#ff8a00', orangeL: '#ffe07a',
    straw: '#e8002d', strawL: '#ff8fa3', apple: '#d0102e', appleL: '#ff7a8c', grape: '#7a24c5', grapeL: '#d39bff',
    leaf: '#2ecc40', bomb: '#1f2536', bombL: '#6b7a99', p1: '#0a7cff', p1L: '#9fdcff', p2: '#ff5a1f', p2L: '#ffd08a', star: '#ffe14d'
  };
  function svg(vb, w, h, build) {
    const defs = [];
    const c = {
      p: P,
      s: ` stroke="${P.ink}" stroke-width="3.5" stroke-linejoin="round" stroke-linecap="round"`,
      f: (base, light) => { const id = 'g' + (uid++); defs.push(`<radialGradient id="${id}" cx="35%" cy="28%" r="80%"><stop offset="0" stop-color="${light}"/><stop offset=".55" stop-color="${base}"/><stop offset="1" stop-color="${base}"/></radialGradient>`); return `url(#${id})`; },
      hi: (cx, cy, rx, ry, rot = 0) => `<ellipse cx="${cx}" cy="${cy}" rx="${rx}" ry="${ry}" transform="rotate(${rot} ${cx} ${cy})" fill="#fff" opacity=".75"/>`
    };
    const body = build(c);
    return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="${vb}" width="${w}" height="${h}"><defs>${defs.join('')}</defs>${body}</svg>`;
  }
  const BOTTLE = 'M41 24 Q30 30 30 40 V86 Q30 94 38 94 H62 Q70 94 70 86 V40 Q70 30 59 24 Z';
  const stem = `stroke="${P.ink}" stroke-width="3.5" stroke-linecap="round"`;
  const SPR = {
    water: () => svg('0 0 100 100', 200, 200, c => `
      <rect x="38" y="5" width="24" height="10" rx="3" fill="${c.f(P.cap, P.waterL)}"${c.s}/>
      <rect x="41" y="14" width="18" height="11" fill="${c.f(P.water, P.waterL)}"${c.s}/>
      <path d="${BOTTLE}" fill="${c.f(P.water, P.waterL)}"${c.s}/>
      <rect x="30" y="50" width="40" height="22" fill="${P.label}"${c.s}/>
      <text x="50" y="65" text-anchor="middle" font-size="10" font-weight="800" fill="${P.labelInk}" font-family="Arial,sans-serif">AIR</text>
      ${c.hi(37, 38, 3, 9)}${c.hi(37, 82, 2.5, 6)}`),
    flavor: () => svg('0 0 100 100', 200, 200, c => `
      <rect x="38" y="5" width="24" height="10" rx="3" fill="${c.f(P.flavCap, P.flavL)}"${c.s}/>
      <rect x="41" y="14" width="18" height="11" fill="${c.f(P.flav, P.flavL)}"${c.s}/>
      <path d="${BOTTLE}" fill="${c.f(P.flav, P.flavL)}"${c.s}/>
      <rect x="30" y="50" width="40" height="22" fill="${P.label}"${c.s}/>
      <circle cx="40" cy="61" r="5" fill="${P.orange}"/>
      <text x="56" y="65" text-anchor="middle" font-size="9" font-weight="800" fill="${P.flavCap}" font-family="Arial,sans-serif">RASA</text>
      ${c.hi(37, 38, 3, 9)}
      <polygon points="80,8 84,18 95,18 86,25 89,36 80,29 71,36 74,25 65,18 76,18" fill="${P.star}" stroke="${P.ink}" stroke-width="2.5" stroke-linejoin="round"/>`),
    orange: () => svg('0 0 100 100', 200, 200, c => `
      <circle cx="50" cy="56" r="34" fill="${c.f(P.orange, P.orangeL)}"${c.s}/>
      <path d="M50 24 Q49 16 52 12" fill="none" ${stem}/>
      <path d="M52 20 Q64 6 78 14 Q66 28 52 20Z" fill="${c.f(P.leaf, '#b6ffc0')}"${c.s}/>
      ${c.hi(37, 42, 8, 5, -35)}`),
    straw: () => svg('0 0 100 100', 200, 200, c => `
      <path d="M50 94 C22 80 12 52 20 38 C28 24 72 24 80 38 C88 52 78 80 50 94Z" fill="${c.f(P.straw, P.strawL)}"${c.s}/>
      ${[[36, 46], [50, 44], [64, 46], [42, 60], [58, 60], [50, 74], [32, 58], [68, 58]].map(([x, y]) => `<ellipse cx="${x}" cy="${y}" rx="1.8" ry="2.6" fill="#ffe8a3"/>`).join('')}
      <path d="M50 34 L40 22 L46 26 L50 14 L54 26 L60 22 Z M30 30 L50 34 L70 30 L58 38 L42 38Z" fill="${c.f(P.leaf, '#b6ffc0')}"${c.s}/>
      ${c.hi(30, 46, 4, 8, 20)}`),
    apple: () => svg('0 0 100 100', 200, 200, c => `
      <path d="M50 32 C36 20 14 26 16 54 C18 80 36 94 50 86 C64 94 82 80 84 54 C86 26 64 20 50 32Z" fill="${c.f(P.apple, P.appleL)}"${c.s}/>
      <path d="M50 32 Q50 20 54 12" fill="none" ${stem}/>
      <path d="M55 22 Q66 10 78 16 Q68 28 55 22Z" fill="${c.f(P.leaf, '#b6ffc0')}"${c.s}/>
      ${c.hi(28, 48, 5, 10, 15)}`),
    grape: () => svg('0 0 100 100', 200, 200, c => `
      <path d="M50 22 Q52 12 58 8" fill="none" ${stem}/>
      <path d="M54 18 Q68 6 80 14 Q70 26 54 18Z" fill="${c.f(P.leaf, '#b6ffc0')}"${c.s}/>
      ${[[34, 34], [50, 32], [66, 34], [42, 50], [58, 50], [34, 64], [66, 64], [50, 66], [42, 80], [58, 80], [50, 92]].reverse().map(([x, y]) => `<circle cx="${x}" cy="${y - 2}" r="10" fill="${c.f(P.grape, P.grapeL)}" stroke="${P.ink}" stroke-width="3"/>${c.hi(x - 3, y - 6, 2.5, 1.6, -30)}`).join('')}`),
    bomb: (label = '−15') => svg('0 0 100 100', 200, 200, c => `
      <circle cx="48" cy="60" r="32" fill="${c.f(P.bomb, P.bombL)}"${c.s}/>
      <rect x="40" y="22" width="16" height="10" rx="2" fill="${c.f(P.bomb, P.bombL)}"${c.s}/>
      <path d="M48 22 Q50 10 64 12" fill="none" ${stem}/>
      <polygon points="68,2 71,9 78,8 73,14 77,20 70,18 67,25 64,18 57,19 62,13 58,7 65,9" fill="${P.star}" stroke="${P.ink}" stroke-width="2" stroke-linejoin="round"/>
      <text x="48" y="68" text-anchor="middle" font-size="16" font-weight="900" fill="#ffffff" opacity=".85" font-family="Arial,sans-serif">${label}</text>
      ${c.hi(34, 46, 7, 4, -35)}`),
    catcher: (who) => svg('0 0 160 90', 320, 180, c => {
      const col = who === 1 ? P.p1 : P.p2, colL = who === 1 ? P.p1L : P.p2L;
      return `<path d="M14 22 H146 L132 80 Q130 86 124 86 H36 Q30 86 28 80 Z" fill="${c.f(col, colL)}"${c.s}/>
      <path d="M22 44 H138 M27 62 H133" stroke="${P.ink}" stroke-width="3" opacity=".5"/>
      <rect x="6" y="12" width="148" height="14" rx="7" fill="${c.f(col, colL)}"${c.s}/>
      ${c.hi(40, 18, 22, 2.5)}
      <text x="80" y="72" text-anchor="middle" font-size="24" font-weight="900" fill="#fff" stroke="${P.ink}" stroke-width="1.5" paint-order="stroke" font-family="Arial,sans-serif">P${who}</text>`;
    }),
    background: () => {
      const bub = [[12, 30, 2.4], [24, 52, 1.6], [150, 40, 2], [140, 60, 1.4], [80, 28, 1.2], [116, 50, 1.6], [60, 44, 1.2]]
        .map(([x, y, r]) => `<circle cx="${x}" cy="${y}" r="${r}" fill="#ffffff55" stroke="#17324d" stroke-width=".3"/><circle cx="${x - r * .35}" cy="${y - r * .35}" r="${r * .28}" fill="#fff"/>`).join('');
      return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 160 90" width="1920" height="1080" preserveAspectRatio="none"><defs><linearGradient id="sky" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#6fcdfc"/><stop offset="1" stop-color="#d8f3ff"/></linearGradient></defs>
      <rect width="160" height="90" fill="url(#sky)"/>
      <g fill="#fff" stroke="#17324d" stroke-width=".6"><path d="M18 22 q4 -7 10 -3 q5 -6 11 0 q6 0 5 5 h-28 q-3 -2 2 -2z"/><path d="M112 14 q4 -6 9 -2 q5 -5 10 0 q5 0 4 4 h-25 q-2 -2 2 -2z"/></g>
      <circle cx="140" cy="12" r="7" fill="#ffd23f" stroke="#17324d" stroke-width=".6"/>
      <path d="M0 74 Q20 66 40 72 T80 70 T120 72 T160 68 V90 H0Z" fill="#7bd389" stroke="#17324d" stroke-width=".6"/>
      <path d="M0 82 Q10 78 20 82 T40 82 T60 82 T80 82 T100 82 T120 82 T140 82 T160 82 V90 H0Z" fill="#3aa7e8" stroke="#17324d" stroke-width=".6"/>${bub}</svg>`;
    }
  };
  SPR.url = (s) => 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(s);
  window.SPR = SPR;
})();
