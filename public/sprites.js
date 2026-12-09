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
      <rect x="39" y="3" width="22" height="11" rx="3" fill="${c.f('#e9f3ff', '#ffffff')}" stroke="#7aa6d8" stroke-width="1.5"/>
      ${[42, 46, 50, 54, 58].map((x) => `<line x1="${x}" y1="5" x2="${x}" y2="12" stroke="#b7cde8" stroke-width="1"/>`).join('')}
      <path d="M41 14 H59 V22 Q70 28 70 40 V86 Q70 95 61 95 H39 Q30 95 30 86 V40 Q30 28 41 22Z" fill="#dff4ff" opacity=".55" stroke="#ffffff" stroke-width="2"/>
      <path d="M32 44 H68 V86 Q68 93 61 93 H39 Q32 93 32 86Z" fill="${c.f(body, light)}" opacity=".92"/>
      <path d="M31 50 H69 V76 H31Z" fill="#ffffff" stroke="#cfe0f5" stroke-width="1"/>
      <text x="50" y="57" text-anchor="middle" font-size="5.5" font-weight="900" fill="#0a4fb3" font-family="Arial,sans-serif">AQUA</text>
      <text x="50" y="63" text-anchor="middle" font-size="5" font-weight="900" font-style="italic" fill="${labelC}" font-family="Arial,sans-serif">Fruity Fresho</text>
      <text x="50" y="69" text-anchor="middle" font-size="4.6" font-weight="800" fill="${labelC}" font-family="Arial,sans-serif">${l1}</text>
      <text x="50" y="74" text-anchor="middle" font-size="4.6" font-weight="800" fill="${labelC}" font-family="Arial,sans-serif">${l2}</text>
      <rect x="35" y="27" width="4" height="60" rx="2" fill="#fff" opacity=".6"/>`;
  Object.assign(SPR, {
    bottleLP: () => svg('0 0 100 100', 200, 200, c => FBOTTLE(c, '#ff7aa8', '#ffe3ee', '#ff2f86', '#e0186a', 'LYCHEE', 'PEACH') +
      `<polygon points="80,8 84,18 95,18 86,25 89,36 80,29 71,36 74,25 65,18 76,18" fill="${P.star}" stroke="${P.ink}" stroke-width="2.5" stroke-linejoin="round"/>`),
    bottleLM: () => svg('0 0 100 100', 200, 200, c => FBOTTLE(c, '#3fd27f', '#e2fff0', '#12a052', '#0e8a45', 'LIME', 'MINT')),
  });
  // ---- AQUA Fruity Fresho art (proposal slides 37-39): glossy lychee, peach, lime with mint,
  // deep-blue LED-screen background with light network, water splash and ice ----
  let fid = 0;
  const FR = {
    grad(defs, stops, type = 'radial', attrs = 'cx="35%" cy="30%" r="75%"') {
      const id = 'fr' + (fid++);
      defs.push(`<${type}Gradient id="${id}" ${attrs}>${stops.map(([o, col, op = 1]) => `<stop offset="${o}" stop-color="${col}" stop-opacity="${op}"/>`).join('')}</${type}Gradient>`);
      return `url(#${id})`;
    },
    leaf(d, x, y, s = 1, rot = 0) {
      const g = FR.grad(d, [[0, '#b9ff8a'], [0.5, '#3ccf5a'], [1, '#178a3a']], 'linear', 'x1="0" y1="0" x2="1" y2="1"');
      return `<g transform="translate(${x} ${y}) rotate(${rot}) scale(${s})">
        <path d="M0 0 C6 -12 22 -18 34 -14 C30 -2 16 6 0 0Z" fill="${g}" stroke="#0f6a2c" stroke-width=".8"/>
        <path d="M1 -1 C10 -7 20 -11 31 -13" stroke="#e8ffd8" stroke-width="1.1" fill="none" opacity=".8"/>
        ${[8, 15, 22].map((t) => `<path d="M${t} ${-t * 0.4} l3 -5 M${t} ${-t * 0.4} l2 5" stroke="#e8ffd8" stroke-width=".7" opacity=".6"/>`).join('')}</g>`;
    },
    lychee(d, x, y, r) {
      const g = FR.grad(d, [[0, '#ff9fb2'], [0.35, '#ff3d64'], [0.75, '#c8103c'], [1, '#7a0624']]);
      let bumps = '';
      for (let i = 0; i < 70; i++) {
        const a = i * 2.39996, rr = r * 0.92 * Math.sqrt((i + 0.5) / 70);
        const bx = x + Math.cos(a) * rr, by = y + Math.sin(a) * rr, s = r * 0.085;
        bumps += `<path d="M${(bx - s).toFixed(1)} ${(by + s * 0.6).toFixed(1)} L${bx.toFixed(1)} ${(by - s).toFixed(1)} L${(bx + s).toFixed(1)} ${(by + s * 0.6).toFixed(1)}Z" fill="${i % 3 ? '#8a0a2c' : '#ffb0c0'}" opacity="${i % 3 ? 0.35 : 0.45}"/>`;
      }
      return `<circle cx="${x}" cy="${y}" r="${r}" fill="${g}"/>${bumps}
        <ellipse cx="${x - r * 0.38}" cy="${y - r * 0.42}" rx="${r * 0.28}" ry="${r * 0.15}" transform="rotate(-35 ${x - r * 0.38} ${y - r * 0.42})" fill="#fff" opacity=".7"/>
        <path d="M${x} ${y - r * 0.95} q${-r * 0.05} ${-r * 0.25} ${r * 0.12} ${-r * 0.36}" stroke="#6b3b12" stroke-width="${(r * 0.07).toFixed(1)}" fill="none" stroke-linecap="round"/>`;
    },
    lycheeFlesh(d, x, y, r) {
      const sh = FR.grad(d, [[0, '#ff5a7a'], [1, '#a00a32']], 'linear', 'x1="0" y1="0" x2="0" y2="1"');
      const fl = FR.grad(d, [[0, '#ffffff'], [0.5, '#f6f2ea'], [1, '#d8d0bf']], 'radial', 'cx="40%" cy="35%" r="70%"');
      return `<path d="M${x - r} ${y} A${r} ${r} 0 0 0 ${x + r} ${y} Z" fill="${sh}"/>
        <path d="M${x - r} ${y} l${r * 0.25} ${-r * 0.18} l${r * 0.25} ${r * 0.16} l${r * 0.25} ${-r * 0.18} l${r * 0.25} ${r * 0.16} l${r * 0.25} ${-r * 0.18} l${r * 0.25} ${r * 0.16} l${r * 0.25} ${-r * 0.18} l${r * 0.25} ${r * 0.2}Z" fill="${sh}"/>
        <ellipse cx="${x}" cy="${y - r * 0.28}" rx="${r * 0.82}" ry="${r * 0.78}" fill="${fl}" opacity=".96"/>
        <ellipse cx="${x - r * 0.28}" cy="${y - r * 0.62}" rx="${r * 0.22}" ry="${r * 0.12}" transform="rotate(-25 ${x - r * 0.28} ${y - r * 0.62})" fill="#fff"/>
        <path d="M${x + r * 0.3} ${y - r * 0.9} q${r * 0.35} ${r * 0.35} ${r * 0.2} ${r * 0.9}" stroke="#fff" stroke-width="${(r * 0.06).toFixed(1)}" fill="none" opacity=".8" stroke-linecap="round"/>`;
    },
    peach(d, x, y, r) {
      const g = FR.grad(d, [[0, '#fff0b0'], [0.35, '#ffbe6a'], [0.7, '#ff7a52'], [1, '#d83a4c']]);
      const blush = FR.grad(d, [[0, '#ff3d5c', 0.65], [1, '#ff3d5c', 0]], 'radial', 'cx="50%" cy="50%" r="50%"');
      return `<path d="M${x} ${y - r * 0.78} C${x - r * 0.75} ${y - r * 1.05} ${x - r * 1.08} ${y - r * 0.2} ${x - r * 0.95} ${y + r * 0.28} C${x - r * 0.8} ${y + r * 0.92} ${x - r * 0.2} ${y + r * 1.05} ${x} ${y + r * 0.95} C${x + r * 0.2} ${y + r * 1.05} ${x + r * 0.8} ${y + r * 0.92} ${x + r * 0.95} ${y + r * 0.28} C${x + r * 1.08} ${y - r * 0.2} ${x + r * 0.75} ${y - r * 1.05} ${x} ${y - r * 0.78}Z" fill="${g}"/>
        <ellipse cx="${x + r * 0.35}" cy="${y + r * 0.3}" rx="${r * 0.55}" ry="${r * 0.5}" fill="${blush}"/>
        <path d="M${x} ${y - r * 0.74} C${x - r * 0.2} ${y - r * 0.1} ${x - r * 0.12} ${y + r * 0.5} ${x} ${y + r * 0.9}" stroke="#c8503a" stroke-width="${(r * 0.05).toFixed(1)}" fill="none" opacity=".5"/>
        <ellipse cx="${x - r * 0.5}" cy="${y - r * 0.25}" rx="${r * 0.14}" ry="${r * 0.3}" transform="rotate(20 ${x - r * 0.5} ${y - r * 0.25})" fill="#fff" opacity=".6"/>`;
    },
    peachHalf(d, x, y, r) {
      const sk = FR.grad(d, [[0, '#ff9a5a'], [1, '#d8344a']], 'linear', 'x1="0" y1="0" x2="1" y2="1"');
      const fl = FR.grad(d, [[0, '#ffe9a0'], [0.6, '#ffbf4a'], [1, '#ff8a2a']], 'radial', 'cx="45%" cy="45%" r="60%"');
      const pit = FR.grad(d, [[0, '#c8602a'], [1, '#6b2a12']], 'radial', 'cx="40%" cy="35%" r="70%"');
      return `<circle cx="${x}" cy="${y}" r="${r}" fill="${sk}"/><circle cx="${x}" cy="${y}" r="${r * 0.88}" fill="${fl}"/>
        <ellipse cx="${x + r * 0.05}" cy="${y + r * 0.05}" rx="${r * 0.3}" ry="${r * 0.36}" fill="#ff7a3a" opacity=".55"/>
        <ellipse cx="${x + r * 0.05}" cy="${y + r * 0.05}" rx="${r * 0.22}" ry="${r * 0.28}" fill="${pit}"/>
        <ellipse cx="${x - r * 0.45}" cy="${y - r * 0.45}" rx="${r * 0.2}" ry="${r * 0.1}" transform="rotate(-40 ${x - r * 0.45} ${y - r * 0.45})" fill="#fff" opacity=".7"/>`;
    },
    lime(d, x, y, r) {
      const g = FR.grad(d, [[0, '#e6ff9a'], [0.35, '#8ee03a'], [0.75, '#3fa52a'], [1, '#1f6a18']]);
      let pores = '';
      for (let i = 0; i < 30; i++) { const a = i * 2.39996, rr = r * 0.85 * Math.sqrt((i + 0.5) / 30); pores += `<circle cx="${(x + Math.cos(a) * rr * 1.15).toFixed(1)}" cy="${(y + Math.sin(a) * rr * 0.9).toFixed(1)}" r="${(r * 0.03).toFixed(1)}" fill="#1f6a18" opacity=".35"/>`; }
      return `<ellipse cx="${x}" cy="${y}" rx="${r * 1.12}" ry="${r * 0.92}" fill="${g}"/>${pores}
        <path d="M${x + r * 1.1} ${y - r * 0.05} q${r * 0.14} 0 ${r * 0.16} ${r * 0.1}" stroke="#2f7a18" stroke-width="${(r * 0.1).toFixed(1)}" stroke-linecap="round" fill="none"/>
        <ellipse cx="${x - r * 0.45}" cy="${y - r * 0.4}" rx="${r * 0.32}" ry="${r * 0.14}" transform="rotate(-25 ${x - r * 0.45} ${y - r * 0.4})" fill="#fff" opacity=".65"/>`;
    },
    limeSlice(d, x, y, r) {
      const fl = FR.grad(d, [[0, '#f4ffd0'], [0.5, '#c8f060'], [1, '#86cf2a']], 'radial', 'cx="50%" cy="50%" r="50%"');
      let seg = '';
      for (let i = 0; i < 10; i++) { const a = i / 10 * Math.PI * 2; seg += `<line x1="${x}" y1="${y}" x2="${(x + Math.cos(a) * r * 0.78).toFixed(1)}" y2="${(y + Math.sin(a) * r * 0.78).toFixed(1)}" stroke="#f6ffe0" stroke-width="${(r * 0.05).toFixed(1)}" stroke-linecap="round"/>`; }
      return `<circle cx="${x}" cy="${y}" r="${r}" fill="#2f9a22"/><circle cx="${x}" cy="${y}" r="${r * 0.92}" fill="#effbd0"/>
        <circle cx="${x}" cy="${y}" r="${r * 0.82}" fill="${fl}"/>${seg}<circle cx="${x}" cy="${y}" r="${r * 0.1}" fill="#f6ffe0"/>
        <ellipse cx="${x - r * 0.4}" cy="${y - r * 0.42}" rx="${r * 0.22}" ry="${r * 0.1}" transform="rotate(-40 ${x - r * 0.4} ${y - r * 0.42})" fill="#fff" opacity=".8"/>`;
    },
    ice(d, x, y, s, rot) {
      const g = FR.grad(d, [[0, '#ffffff', 0.95], [0.5, '#bfefff', 0.7], [1, '#6fcfff', 0.55]], 'linear', 'x1="0" y1="0" x2="1" y2="1"');
      return `<g transform="rotate(${rot} ${x} ${y})"><rect x="${x - s / 2}" y="${y - s / 2}" width="${s}" height="${s}" rx="${s * 0.22}" fill="${g}" stroke="#e8fbff" stroke-width="${(s * 0.04).toFixed(1)}"/>
        <rect x="${x - s * 0.3}" y="${y - s * 0.32}" width="${s * 0.35}" height="${s * 0.12}" rx="${s * 0.05}" fill="#fff" opacity=".85"/></g>`;
    },
    // water splash band along the bottom edge (w = width, y = top of the splash)
    splash(d, w, y, h) {
      const g1 = FR.grad(d, [[0, '#9fe8ff', 0.95], [0.5, '#2fa8ff', 0.9], [1, '#0a5fd0', 0.95]], 'linear', 'x1="0" y1="0" x2="0" y2="1"');
      const g2 = FR.grad(d, [[0, '#ffffff', 0.95], [1, '#8fdcff', 0.6]], 'linear', 'x1="0" y1="0" x2="0" y2="1"');
      const wave = (yy, amp, n, ph) => { let p = `M0 ${yy}`; const st = w / n; for (let i = 0; i < n; i++) { const x0 = i * st; p += ` Q${(x0 + st / 4).toFixed(0)} ${(yy - amp * Math.sin(i + ph)).toFixed(0)} ${(x0 + st / 2).toFixed(0)} ${yy} T${(x0 + st).toFixed(0)} ${yy}`; } return p + ` V${y + h + 40} H0Z`; };
      let drops = '';
      for (let i = 0; i < 60; i++) { const dx = (i * 137.5) % w, dy = y - 10 - ((i * 53) % 120), rr = 3 + (i * 7) % 9; drops += `<ellipse cx="${dx.toFixed(0)}" cy="${dy}" rx="${rr * 0.8}" ry="${rr}" fill="#dff7ff" opacity="${(0.35 + (i % 5) * 0.1).toFixed(2)}"/>`; }
      // curling crests rising at both sides, like the splash framing the proposal slides
      const burst = (cx, dir) => { let o = ''; for (let i = 0; i < 9; i++) { const ang = (-90 + dir * (15 + i * 9)) * Math.PI / 180, L = 120 + (i * 37) % 120; const ex = cx + Math.cos(ang) * L, ey = y + 40 + Math.sin(ang) * L; o += `<path d="M${cx} ${y + 50} Q${((cx + ex) / 2 + dir * 20).toFixed(0)} ${((y + 50 + ey) / 2).toFixed(0)} ${ex.toFixed(0)} ${ey.toFixed(0)}" stroke="#bff0ff" stroke-width="${14 - i}" stroke-linecap="round" fill="none" opacity=".75"/><circle cx="${(ex + dir * 10).toFixed(0)}" cy="${(ey - 14).toFixed(0)}" r="${9 - (i % 4)}" fill="#e8fbff" opacity=".85"/>`; } return o; };
      return `${burst(60, 1)}${burst(w - 60, -1)}<path d="${wave(y + 30, 26, 9, 0)}" fill="${g1}"/><path d="${wave(y + 62, 16, 13, 1.3)}" fill="${g2}" opacity=".55"/>
        <path d="${wave(y + 90, 12, 17, 2.1)}" fill="#1f7fe8" opacity=".85"/>${drops}`;
    },
  };
  // one composed fruit item (main fruit + cut piece + mint), 100x100 view
  const fresh = (build) => { const d = []; const body = build(d); return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 100 100" width="200" height="200"><defs>${d.join('')}<filter id="sh" x="-20%" y="-20%" width="140%" height="140%"><feDropShadow dx="0" dy="2" stdDeviation="2" flood-color="#00163f" flood-opacity=".45"/></filter></defs><g filter="url(#sh)">${body}</g></svg>`; };
  Object.assign(SPR, {
    lychee: () => fresh((d) => `${FR.leaf(d, 46, 26, 0.9, -30)}${FR.lychee(d, 42, 52, 30)}${FR.lycheeFlesh(d, 68, 74, 20)}`),
    peach: () => fresh((d) => `${FR.leaf(d, 50, 20, 0.95, -20)}${FR.peach(d, 44, 50, 34)}${FR.peachHalf(d, 72, 76, 19)}`),
    lime: () => fresh((d) => `${FR.leaf(d, 50, 24, 0.9, -25)}${FR.lime(d, 42, 50, 30)}${FR.limeSlice(d, 70, 74, 21)}`),
    // sea urchin (Fresho Slash hazard): glossy navy-purple body, long spikes, small warning face
    urchin: () => fresh((d) => {
      const body = FR.grad(d, [[0, '#9b7bff'], [0.45, '#4b2a9e'], [1, '#1a0b45']]);
      const sp = FR.grad(d, [[0, '#2a1660'], [1, '#c9b8ff']], 'linear', 'x1="0" y1="0" x2="1" y2="0"');
      let spikes = '';
      for (let i = 0; i < 28; i++) {
        const a = i / 28 * Math.PI * 2 + (i % 2) * 0.11, L = i % 2 ? 44 : 38, w = 0.09;
        const x1 = 50 + Math.cos(a - w) * 22, y1 = 54 + Math.sin(a - w) * 22, x2 = 50 + Math.cos(a + w) * 22, y2 = 54 + Math.sin(a + w) * 22;
        const tx = 50 + Math.cos(a) * L, ty = 54 + Math.sin(a) * L;
        spikes += `<path d="M${x1.toFixed(1)} ${y1.toFixed(1)} L${tx.toFixed(1)} ${ty.toFixed(1)} L${x2.toFixed(1)} ${y2.toFixed(1)}Z" fill="${sp}" transform="rotate(0)"/>`;
      }
      return `${spikes}<circle cx="50" cy="54" r="25" fill="${body}"/>
        ${Array.from({ length: 18 }, (_, i) => { const a = i * 2.4, r = 6 + (i * 5) % 16; return `<circle cx="${(50 + Math.cos(a) * r).toFixed(1)}" cy="${(54 + Math.sin(a) * r).toFixed(1)}" r="1.6" fill="#d6c8ff" opacity=".45"/>`; }).join('')}
        <ellipse cx="41" cy="44" rx="7" ry="4" transform="rotate(-30 41 44)" fill="#fff" opacity=".6"/>
        <path d="M40 55 l6 3 M60 55 l-6 3" stroke="#fff" stroke-width="2.4" stroke-linecap="round"/>
        <circle cx="44" cy="60" r="2.6" fill="#fff"/><circle cx="56" cy="60" r="2.6" fill="#fff"/>
        <path d="M45 68 q5 -3 10 0" stroke="#fff" stroke-width="2" fill="none" stroke-linecap="round"/>`;
    }),
    mint: () => fresh((d) => `${FR.leaf(d, 18, 70, 2, -30)}${FR.leaf(d, 30, 88, 1.6, -60)}`),
    // background like the game screens in the proposal: deep-blue LED wall, light network, bokeh, ice, splash, fruit corners
    tunnel: (W = 1920, H = 1080) => {
      const d = [], k = Math.min(W, H) / 1080, X = (f) => Math.round(f * W), Y = (f) => Math.round(f * H);
      const base = FR.grad(d, [[0, '#2f8cff'], [0.45, '#0c3fb0'], [1, '#030f3a']], 'radial', 'cx="50%" cy="38%" r="75%"');
      const glow = FR.grad(d, [[0, '#7fe6ff', 0.55], [1, '#7fe6ff', 0]], 'radial', 'cx="50%" cy="50%" r="50%"');
      const streak = FR.grad(d, [[0, '#ffffff', 0], [0.5, '#e6fbff', 0.9], [1, '#ffffff', 0]], 'linear', 'x1="0" y1="0" x2="1" y2="0"');
      // light network (plexus)
      const pts = []; for (let i = 0; i < 46; i++) pts.push([(i * 397 + 120) % W, Y(0.07) + ((i * 271) % Y(0.58))]);
      let net = '';
      for (let i = 0; i < pts.length; i++) for (let j = i + 1; j < pts.length; j++) { const dx = pts[i][0] - pts[j][0], dy = pts[i][1] - pts[j][1]; if (dx * dx + dy * dy < 260 * 260 * k * k * 1.4) net += `<line x1="${pts[i][0]}" y1="${pts[i][1]}" x2="${pts[j][0]}" y2="${pts[j][1]}" stroke="#8fe4ff" stroke-width="1.6" opacity=".28"/>`; }
      net += pts.map(([x, y], i) => `<circle cx="${x}" cy="${y}" r="${3 + (i % 3) * 2}" fill="#dff8ff" opacity=".8"/>`).join('');
      let bokeh = ''; for (let i = 0; i < 26; i++) bokeh += `<circle cx="${(i * 733) % W}" cy="${Y(0.05) + (i * 389) % Y(0.7)}" r="${10 + (i * 17) % 34}" fill="#bff0ff" opacity="${(0.05 + (i % 4) * 0.035).toFixed(3)}"/>`;
      const streaks = [[0.14, 0.2, -18, 900], [0.51, 0.13, -14, 1100], [0.27, 0.48, -20, 760], [0.73, 0.4, -16, 700]].map(([fx, fy, r, l]) => [X(fx), Y(fy), r, l * k]).map(([x, y, r, l]) => `<rect x="${x - l / 2}" y="${y - 3}" width="${l}" height="6" rx="3" fill="${streak}" transform="rotate(${r} ${x} ${y})" opacity=".55" filter="url(#bl)"/>`).join('');
      const ices = [[0.05, 0.8, 70, -15], [0.16, 0.86, 52, 20], [0.33, 0.89, 40, 8], [0.67, 0.89, 44, -10], [0.85, 0.86, 56, 15], [0.95, 0.8, 72, -22], [0.11, 0.31, 36, 25], [0.9, 0.28, 40, -18]].map(([fx, fy, s, r]) => FR.ice(d, X(fx), Y(fy), s * k, r)).join('');
      const B = H - 1080 * k; // fruit corners keep their size and stick to the bottom corners
      const left = `<g transform="translate(0 ${B}) scale(${k})">${FR.leaf(d, 130, 880, 3.2, -40)}${FR.lychee(d, 120, 960, 86)}${FR.lycheeFlesh(d, 270, 1010, 58)}${FR.leaf(d, 330, 960, 2.2, -10)}</g>`;
      const right = `<g transform="translate(${W - 1920 * k} ${B}) scale(${k})">${FR.leaf(d, 1700, 860, 3, -150)}${FR.peachHalf(d, 1640, 990, 72)}${FR.limeSlice(d, 1810, 940, 84)}${FR.leaf(d, 1880, 1040, 2.4, -120)}</g>`;
      const front = FR.splash(d, W, H - 180 * k, 180 * k) + ices + left + right; // build first: it adds gradients to defs
      return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${W} ${H}" width="${W}" height="${H}" preserveAspectRatio="none">
      <defs>${d.join('')}<filter id="bl" x="-10%" y="-200%" width="120%" height="500%"><feGaussianBlur stdDeviation="4"/></filter>
      <filter id="nb" x="-5%" y="-5%" width="110%" height="110%"><feGaussianBlur stdDeviation="7"/></filter></defs>
      <rect width="${W}" height="${H}" fill="${base}"/><ellipse cx="${W / 2}" cy="${H * 0.4}" rx="${W * 0.38}" ry="${H * 0.34}" fill="${glow}"/>
      ${bokeh}${net}${streaks}
      <rect x="14" y="14" width="${W - 28}" height="${H - 28}" rx="${36 * k}" fill="none" stroke="#5fe0ff" stroke-width="10" opacity=".75" filter="url(#nb)"/>
      <rect x="14" y="14" width="${W - 28}" height="${H - 28}" rx="36" fill="none" stroke="#dff8ff" stroke-width="3" opacity=".8"/>
      ${front}</svg>`;
    },
  });
  // only lime, lychee and peach in every game: older themes that still name other fruits/bottles show the Fresho art
  Object.assign(SPR, { orange: SPR.lime, apple: SPR.peach, straw: SPR.lychee, grape: SPR.lychee, water: SPR.bottleLM, flavor: SPR.bottleLP });
  SPR.url = (s) => 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(s);
  window.SPR = SPR;
})();
