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
  // ---- "Fresho" set (AQUA Fruity Fresho proposal): lychee, peach, lime, mint, two flavour bottles, neon tunnel ----
  const mint = (c, x, y, s = 1, rot = 0) => `<g transform="translate(${x} ${y}) rotate(${rot}) scale(${s})">
      <path d="M0 0 Q-14 -6 -18 -20 Q-4 -18 0 0Z" fill="${c.f('#2fbf6a', '#b6ffcf')}" stroke="${P.ink}" stroke-width="3" stroke-linejoin="round"/>
      <path d="M0 0 Q12 -10 22 -14 Q16 2 0 0Z" fill="${c.f('#22a85a', '#9ff5bf')}" stroke="${P.ink}" stroke-width="3" stroke-linejoin="round"/>
      <path d="M-2 -3 Q-9 -9 -13 -16 M2 -2 Q10 -7 16 -10" stroke="#1b7a43" stroke-width="1.6" fill="none" opacity=".7"/></g>`;
  const FBOTTLE = (c, body, light, capC, labelC, l1, l2) => `
      <rect x="38" y="5" width="24" height="10" rx="3" fill="${c.f(capC, light)}"${c.s}/>
      <rect x="41" y="14" width="18" height="11" fill="${c.f(body, light)}"${c.s}/>
      <path d="${BOTTLE}" fill="${c.f(body, light)}"${c.s}/>
      <rect x="30" y="48" width="40" height="26" fill="${P.label}"${c.s}/>
      <text x="50" y="59" text-anchor="middle" font-size="8.5" font-weight="900" fill="${labelC}" font-family="Arial,sans-serif">${l1}</text>
      <text x="50" y="69" text-anchor="middle" font-size="8.5" font-weight="900" fill="${labelC}" font-family="Arial,sans-serif">${l2}</text>
      ${c.hi(37, 38, 3, 9)}${c.hi(37, 84, 2.5, 5)}`;
  Object.assign(SPR, {
    lychee: () => svg('0 0 100 100', 200, 200, c => `
      <circle cx="50" cy="56" r="33" fill="${c.f('#d81e4d', '#ff9ab0')}"${c.s}/>
      ${Array.from({ length: 26 }, (_, i) => { const a = i * 2.4, r = 8 + (i * 7) % 22; const x = 50 + Math.cos(a) * r, y = 56 + Math.sin(a) * r * 0.95; return `<path d="M${(x - 3).toFixed(1)} ${(y + 2).toFixed(1)} l3 -5 l3 5z" fill="#b5123c" opacity=".55"/>`; }).join('')}
      <path d="M50 24 Q49 16 53 12" fill="none" stroke="${P.ink}" stroke-width="3.5" stroke-linecap="round"/>
      ${mint(c, 54, 20, 0.9, 10)}
      ${c.hi(37, 42, 8, 5, -35)}`),
    peach: () => svg('0 0 100 100', 200, 200, c => `
      <path d="M50 26 C30 20 13 38 17 62 C21 84 41 94 50 90 C59 94 79 84 83 62 C87 38 70 20 50 26Z" fill="${c.f('#ff8a5c', '#ffe0b8')}"${c.s}/>
      <path d="M50 28 C43 48 45 70 50 88" fill="none" stroke="#e2603a" stroke-width="2.6" opacity=".6"/>
      <ellipse cx="66" cy="66" rx="14" ry="12" fill="#ff5e7e" opacity=".35"/>
      <path d="M50 27 Q50 18 54 13" fill="none" stroke="${P.ink}" stroke-width="3.5" stroke-linecap="round"/>
      ${mint(c, 55, 21, 0.85, 15)}
      ${c.hi(32, 46, 5, 10, 20)}`),
    lime: () => svg('0 0 100 100', 200, 200, c => `
      <ellipse cx="50" cy="56" rx="36" ry="30" transform="rotate(-18 50 56)" fill="${c.f('#4fb82a', '#d6ff8a')}"${c.s}/>
      <path d="M17 66 q-6 -3 -6 -9 M83 46 q6 3 6 9" stroke="${P.ink}" stroke-width="3.5" stroke-linecap="round" fill="none"/>
      ${Array.from({ length: 14 }, (_, i) => `<circle cx="${(34 + (i * 13) % 34).toFixed(0)}" cy="${(44 + (i * 7) % 26).toFixed(0)}" r="1.4" fill="#2f8a1a" opacity=".45"/>`).join('')}
      ${mint(c, 58, 28, 0.85, 20)}
      ${c.hi(35, 46, 8, 5, -30)}`),
    mint: () => svg('0 0 100 100', 200, 200, c => `${mint(c, 50, 72, 2.2, 0)}${mint(c, 44, 60, 1.6, -40)}${mint(c, 58, 58, 1.5, 35)}`),
    bottleLP: () => svg('0 0 100 100', 200, 200, c => FBOTTLE(c, '#ff7aa8', '#ffe3ee', '#ff2f86', '#e0186a', 'LYCHEE', 'PEACH') +
      `<polygon points="80,8 84,18 95,18 86,25 89,36 80,29 71,36 74,25 65,18 76,18" fill="${P.star}" stroke="${P.ink}" stroke-width="2.5" stroke-linejoin="round"/>`),
    bottleLM: () => svg('0 0 100 100', 200, 200, c => FBOTTLE(c, '#3fd27f', '#e2fff0', '#12a052', '#0e8a45', 'LIME', 'MINT')),
    // dark-blue tunnel with neon arches, LED walls and a splash of water + ice at the bottom
    tunnel: () => {
      const arches = Array.from({ length: 7 }, (_, i) => {
        const k = Math.pow(0.72, i), w = 150 * k, h = 82 * k, x = 80 - w / 2, y = 88 - h, r = 14 * k;
        return `<path d="M${x} 88 V${y + r} Q${x} ${y} ${x + r} ${y} H${x + w - r} Q${x + w} ${y} ${x + w} ${y + r} V88" fill="none" stroke="#3ad1ff" stroke-width="${(1.6 * k + 0.4).toFixed(2)}" opacity="${(1 - i * 0.1).toFixed(2)}" filter="url(#glow)"/>`;
      }).join('');
      const floor = Array.from({ length: 9 }, (_, i) => `<path d="M80 50 L${(i * 20).toFixed(0)} 90" stroke="#2a8cff" stroke-width=".35" opacity=".45"/>`).join('');
      const panels = (side) => Array.from({ length: 5 }, (_, i) => { const x = side < 0 ? 2 + i * 7 : 158 - (i + 1) * 7; return `<rect x="${x}" y="${20 + i * 3}" width="6" height="${40 - i * 6}" rx="1" fill="#1b5fd6" opacity="${(0.35 - i * 0.05).toFixed(2)}" stroke="#6fd8ff" stroke-width=".3"/>`; }).join('');
      const ice = [[14, 80, 6, -12], [30, 84, 4.5, 18], [128, 82, 5.5, 10], [146, 79, 6.5, -20], [62, 86, 3.5, 8], [100, 86, 4, -6]]
        .map(([x, y, s, r]) => `<rect x="${x - s / 2}" y="${y - s / 2}" width="${s}" height="${s}" rx="${s * 0.25}" transform="rotate(${r} ${x} ${y})" fill="#dff6ff" opacity=".75" stroke="#9fe8ff" stroke-width=".3"/>`).join('');
      return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 160 90" width="1920" height="1080" preserveAspectRatio="none">
      <defs><linearGradient id="tb" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#030b24"/><stop offset=".55" stop-color="#0a2a6b"/><stop offset="1" stop-color="#0d3f9e"/></linearGradient>
      <radialGradient id="tc" cx=".5" cy=".55" r=".5"><stop offset="0" stop-color="#5fd0ff" stop-opacity=".55"/><stop offset="1" stop-color="#5fd0ff" stop-opacity="0"/></radialGradient>
      <filter id="glow" x="-20%" y="-20%" width="140%" height="140%"><feGaussianBlur stdDeviation=".8" result="b"/><feMerge><feMergeNode in="b"/><feMergeNode in="SourceGraphic"/></feMerge></filter></defs>
      <rect width="160" height="90" fill="url(#tb)"/><ellipse cx="80" cy="50" rx="46" ry="26" fill="url(#tc)"/>
      ${panels(-1)}${panels(1)}${arches}${floor}
      <path d="M0 80 Q20 74 40 79 T80 77 T120 79 T160 75 V90 H0Z" fill="#1a8fe0" opacity=".85"/>
      <path d="M0 85 Q12 82 24 85 T48 85 T72 85 T96 85 T120 85 T144 85 T160 84 V90 H0Z" fill="#7fd6ff" opacity=".7"/>${ice}</svg>`;
    }
  });
  SPR.url = (s) => 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(s);
  window.SPR = SPR;
})();
