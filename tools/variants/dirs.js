// Five completely different character directions (2026-11-28, the user: none of the shading variants were right; try a few
// completely different directions). Shared rig (where the parts are), each direction draws it its own way.
let U = 0;
const hex = (h) => [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16));
const mix = (a, b, t) => '#' + hex(a).map((v, i) => Math.round(v + (hex(b)[i] - v) * t).toString(16).padStart(2, '0')).join('');
const rnd = (seed) => { let s = seed >>> 0 || 1; return () => ((s = (s * 1664525 + 1013904223) >>> 0) / 4294967296); };
const seedOf = (str) => [...String(str)].reduce((h, c) => (h * 31 + c.charCodeAt(0)) >>> 0, 7);
const IRIS = ['#58b947', '#1fa8a0', '#d9952a', '#3f8fe0', '#8c62d6'];
// a shape: ellipse or teardrop (narrower at the top), as points
const P = (sh, a, k = 1) => { const s = Math.sin(a), w = 1 - (sh.drop || 0) * Math.max(0, -s) * 0.55, up = s < 0 ? 1 + (sh.drop || 0) * 0.2 : 1; return [sh.cx + Math.cos(a) * sh.rx * w * k, sh.cy + s * sh.ry * up * k]; };
const smooth = (sh) => { let d = ''; for (let i = 0; i <= 60; i++) { const [x, y] = P(sh, (i / 60) * Math.PI * 2); d += `${i ? 'L' : 'M'}${x.toFixed(1)} ${y.toFixed(1)}`; } return d + 'Z'; };
const zig = (sh, n, len, seed) => { const r = rnd(seed); let d = ''; for (let i = 0; i < n * 2; i++) { const a = (i / (n * 2)) * Math.PI * 2, k = i % 2 ? 1 + (len * (0.5 + r())) / sh.rx : 1; const [x, y] = P(sh, a, k); d += `${i ? 'L' : 'M'}${x.toFixed(1)} ${y.toFixed(1)}`; } return d + 'Z'; };
const E = (cx, cy, rx, ry) => ({ cx, cy, rx, ry });

// The rig: big head on a small body (the sample's proportions), parts as shapes.
function rig(kind, c) {
  const sd = seedOf(c.name || 'Comet');
  if (kind === 'elf') return { kind, sd, iris: IRIS[sd % 5], skin: c.skin, hair: c.hair, cloth: c.outfit, hat: hex(c.hat).every((v) => v > 200) ? '#e8213b' : c.hat, // (no white hats: the user, same day)
    // (the user, 2026-11-28, after a felt elf photo: a snug rounded cap with a thick turned-up cuff of the same felt, no
    // pom-pom; smaller ears, lower; the face lower on the head, leaving room under the cap)
    // (the user, 2026-11-28, after a felt elf photo: a snug rounded cap with a thick turned-up cuff of the same felt; smaller
    // ears, lower; then a rounder face with the whole expression in its lower half, and the pom-pom back on a short floppy tip)
    head: E(60, 82, 31, 31), eyes: { cy: 89, gap: 12, r: 9.5 }, nose: E(60, 100, 3.6, 3), mouth: { y: 107, w: 5.5 },
    ears: [`M33 92 q-15 -2 -22 -15 q14 -1 25 8z`, `M87 92 q15 -2 22 -15 q-14 -1 -25 8z`],
    hatD: `M27 66 C25 30 50 18 70 20 C80 21 89 17 97 25 C91 27 88 33 91 44 C93 52 94 60 93 66 Q60 46 27 66Z`,
    band: `M25 76 Q60 55 95 76 Q97 69 95 62 Q60 42 25 62 Q23 69 25 76Z`,
    pom: E(98, 25, 7, 7), cheeks: [[41, 102], [79, 102]],
    body: `M38 160 q2 -32 22 -38 q20 6 22 38z`, collar: E(60, 122, 15, 5), neck: `M54 98 h12 v26 h-12z` };
  return { kind, sd, iris: IRIS[(sd >>> 3) % 5], skin: c.fur, fur: c.fur, noseC: c.nose,
    head: { ...E(60, 76, 28, 31), drop: 0.3 }, eyes: { cy: 70, gap: 12, r: 10 }, nose: E(60, 88, 7, 5.2), mouth: { y: 99, w: 6 },
    muzzle: E(60, 94, 15, 11), earsE: [E(26, 66, 15, 6.5), E(94, 66, 15, 6.5)], quiff: `M57 47 q-4 -10 3 -19 q6 -5 11 -2 q-7 1 -8 6 q-1 6 4 13z`,
    antlers: (dir) => { const x = 60 + dir * 14; return `M${x} 50 q${dir * 4} -14 ${dir * 2} -24 q${dir * -2} -9 ${dir * 6} -13 M${x + dir * 2} 36 q${dir * 10} -2 ${dir * 17} -11 q${dir * 4} -6 ${dir * 2} -9 M${x + dir * 3} 27 q${dir * -8} -4 ${dir * -8} -11`; },
    body: `M32 160 q0 -30 28 -40 q28 10 28 40z`, neck: `M47 96 q13 6 26 0 v26 h-26z`, scarf: `M40 116 q20 10 40 0 l2 12 q-22 12 -44 0z`, scarfTail: `M68 124 q4 14 -2 30 l11 -2 q4 -14 0 -28z` };
}
// expression numbers per mood
const X = (mood) => ({ look: { happy: [0.5, 0.6], waiting: [-3, 0.5], grumpy: [0, 2], yuck: [1, 0.5], yay: [0, 0] }[mood], lid: { happy: 0.3, waiting: 0.85, grumpy: 1, yuck: 1.15, yay: 0 }[mood], tilt: { happy: -1, waiting: -4, grumpy: 7, yuck: 2, yay: -3 }[mood] });
const mouthD = (R, mood) => { const { y, w } = R.mouth, x = 60; return { happy: `M${x - w} ${y} q${w} ${w} ${2 * w} 0`, yay: `M${x - w - 2} ${y - 2} q${w + 2} ${w * 1.8} ${2 * w + 4} 0z`, waiting: `M${x - w * 0.7} ${y + 1} h${w * 1.4}`, grumpy: `M${x - w} ${y + 4} q${w} ${-w} ${2 * w} 0`, yuck: `M${x - w} ${y + 2} q${w / 2} -4 ${w} 0 q${w / 2} 4 ${w} 0` }[mood]; };
const browD = (R, mood, side) => { const { cy, gap, r } = R.eyes, t = X(mood).tilt, x = 60 + side * gap, ix = x - side * r * 0.3, ox = x + side * r * 1.15, y = cy - r - 5;
  return `M${ix} ${y + t} Q${(ix + ox) / 2} ${y - 4} ${ox} ${y - t * 0.4} L${ox} ${y - t * 0.4 + 2.4} Q${(ix + ox) / 2} ${y - 0.5} ${ix} ${y + t + 3.8}Z`; };
// lid: covers the eye circle from the top down to `k` radii (0 open .. 2 shut), sloping toward the nose when cross
const lidD = (x, cy, r, k, slope) => { const yl = cy - r + (k + slope) * r, yr = cy - r + (k - slope) * r, cl = (y) => Math.sqrt(Math.max(0, r * r - (y - cy) ** 2));
  return `M${x - cl(yl)} ${yl} A${r} ${r} 0 ${k > 1 ? 1 : 0} 1 ${x + cl(yr)} ${yr}Z`; };
const svg = (inner) => `<svg viewBox="0 0 120 160" xmlns="http://www.w3.org/2000/svg">${inner}</svg>`;

// ---------- 1. Plush CG: soft blurred light and shadow, fuzzy glowing edges, no outlines ----------
function plush(R, mood) {
  const id = 'p' + ++U, x = X(mood);
  const defs = `<defs><filter id="${id}f" x="-20%" y="-20%" width="140%" height="140%"><feTurbulence type="fractalNoise" baseFrequency="1.1" numOctaves="2" seed="${R.sd % 50}"/><feDisplacementMap in="SourceGraphic" scale="5"/></filter>
    <filter id="${id}b"><feGaussianBlur stdDeviation="4"/></filter><filter id="${id}s"><feGaussianBlur stdDeviation="1.6"/></filter>
    <radialGradient id="${id}w" cx=".45" cy=".3" r=".8"><stop offset=".55" stop-color="#fff"/><stop offset="1" stop-color="#cdd6d8"/></radialGradient>
    <radialGradient id="${id}i" cx=".5" cy=".7" r=".65"><stop offset="0" stop-color="${mix(R.iris, '#fff', 0.55)}"/><stop offset=".6" stop-color="${R.iris}"/><stop offset="1" stop-color="${mix(R.iris, '#000', 0.5)}"/></radialGradient></defs>`;
  let n = 0;
  // a soft form: its silhouette (fuzzy if furry), lit by blurred blobs inside it, with a glowing fuzz edge
  const form = (d, col, { furry = false, box } = {}) => { const cid = `${id}c${++n}`, [x0, y0, x1, y1] = box, w = x1 - x0, h = y1 - y0;
    return `<clipPath id="${cid}"><path d="${d}"${furry ? ` filter="url(#${id}f)"` : ''}/></clipPath>
      ${furry ? `<path d="${d}" fill="none" stroke="${mix(col, '#fff', 0.6)}" stroke-width="4" opacity=".7" filter="url(#${id}s)"/>` : ''}
      <path d="${d}" fill="${col}"${furry ? ` filter="url(#${id}f)"` : ''}/>
      <g clip-path="url(#${cid})"><ellipse cx="${x0 + w * 0.32}" cy="${y0 + h * 0.25}" rx="${w * 0.35}" ry="${h * 0.3}" fill="#fff" opacity=".35" filter="url(#${id}b)"/>
      <ellipse cx="${x0 + w * 0.65}" cy="${y0 + h * 0.95}" rx="${w * 0.6}" ry="${h * 0.35}" fill="#000" opacity=".28" filter="url(#${id}b)"/>
      ${furry ? `<path d="${d}" fill="none" stroke="${mix(col, '#fff', 0.5)}" stroke-width="3" opacity=".55" filter="url(#${id}s)"/>` : ''}</g>`; };
  const bb = (sh) => [sh.cx - sh.rx, sh.cy - sh.ry * 1.2, sh.cx + sh.rx, sh.cy + sh.ry];
  const eyes = () => { const { cy, gap, r } = R.eyes; let o = '';
    if (mood === 'yay') return [-1, 1].map((s) => `<path d="M${60 + s * gap - r} ${cy + 2} q${r} ${-r * 1.4} ${2 * r} 0" stroke="#2a1d16" stroke-width="2.6" fill="none" stroke-linecap="round"/>`).join('');
    for (const s of [-1, 1]) { const ex = 60 + s * gap, px = ex + x.look[0], py = cy + x.look[1];
      o += `<ellipse cx="${ex}" cy="${cy + 1.5}" rx="${r + 1.5}" ry="${r * 1.1 + 1.5}" fill="#000" opacity=".2" filter="url(#${id}s)"/><ellipse cx="${ex}" cy="${cy}" rx="${r}" ry="${r * 1.1}" fill="url(#${id}w)"/>
        <circle cx="${px}" cy="${py}" r="${r * 0.6}" fill="url(#${id}i)"/><circle cx="${px}" cy="${py}" r="${r * 0.28}" fill="#0c0f0e"/><ellipse cx="${px - r * 0.22}" cy="${py - r * 0.28}" rx="${r * 0.2}" ry="${r * 0.15}" fill="#fff"/>
        <path d="${lidD(ex, cy, r * 1.05, x.lid, mood === 'grumpy' ? -s * 0.3 : 0)}" fill="${R.skin}"/><path d="${lidD(ex, cy, r * 1.05, x.lid, mood === 'grumpy' ? -s * 0.3 : 0)}" fill="#000" opacity=".12"/>`; }
    return o + [-1, 1].map((s) => `<path d="${browD(R, mood, s)}" fill="${mix(R.kind === 'elf' ? R.hair : R.fur, '#000', 0.55)}"/>`).join(''); };
  const nose = (sh, col) => `<ellipse cx="${sh.cx}" cy="${sh.cy}" rx="${sh.rx}" ry="${sh.ry}" fill="${col}"/><ellipse cx="${sh.cx - sh.rx * 0.3}" cy="${sh.cy - sh.ry * 0.4}" rx="${sh.rx * 0.35}" ry="${sh.ry * 0.25}" fill="#fff" opacity=".7"/>`;
  const mouth = `<path d="${mouthD(R, mood)}" ${mood === 'yay' ? 'fill="#6a1420"' : 'fill="none"'} stroke="#3a1d16" stroke-width="2" stroke-linecap="round"/>`;
  if (R.kind === 'elf') return svg(defs + form(R.body, R.cloth, { box: [38, 122, 82, 160] }) + form(R.neck, R.skin, { box: [54, 98, 66, 124] }) + form(smooth(R.collar), '#f6f3d8', { furry: true, box: [45, 117, 75, 127] })
    + R.ears.map((d, i) => form(d, R.skin, { box: i ? [84, 52, 117, 80] : [3, 52, 36, 80] })).join('') + form(smooth(R.hairTuft), R.hair, { furry: true, box: [32, 51, 88, 69] })
    + form(smooth(R.head), R.skin, { box: bb(R.head) }) + `<ellipse cx="44" cy="92" rx="5" ry="3.5" fill="#ff6b7a" opacity=".35" filter="url(#${id}s)"/><ellipse cx="76" cy="92" rx="5" ry="3.5" fill="#ff6b7a" opacity=".35" filter="url(#${id}s)"/>`
    + eyes() + nose(R.nose, mix(R.skin, '#c0503a', 0.3)) + mouth + form(R.hatD, R.hat, { box: [32, 8, 105, 58] }) + form(smooth(R.trim), '#f6f3d8', { furry: true, box: [29, 49, 91, 63] }) + form(smooth(R.pom), '#f6f3d8', { furry: true, box: [90, 26, 104, 40] }));
  return svg(defs + [-1, 1].map((d) => `<path d="${R.antlers(d)}" stroke="#d8b376" stroke-width="5.5" fill="none" stroke-linecap="round"/><path d="${R.antlers(d)}" stroke="#fff3d6" stroke-width="1.8" fill="none" stroke-linecap="round" transform="translate(-1 -1)" opacity=".8"/>`).join('')
    + form(R.body, R.fur, { furry: true, box: [32, 120, 88, 160] }) + form(R.neck, R.fur, { furry: true, box: [47, 96, 73, 122] }) + form(R.scarf, '#e8213b', { box: [40, 112, 82, 134] }) + form(R.scarfTail, '#e8213b', { box: [66, 124, 81, 154] })
    + R.earsE.map((e) => form(smooth(e), R.fur, { furry: true, box: [e.cx - e.rx, e.cy - e.ry, e.cx + e.rx, e.cy + e.ry] }) + `<ellipse cx="${e.cx}" cy="${e.cy}" rx="${e.rx * 0.55}" ry="${e.ry * 0.4}" fill="#ffb3a3" opacity=".7" filter="url(#${id}s)"/>`).join('')
    + form(smooth(R.head), R.fur, { furry: true, box: bb(R.head) }) + form(R.quiff, R.fur, { furry: true, box: [52, 27, 72, 48] }) + form(smooth(R.muzzle), '#f4dfbd', { furry: true, box: [45, 83, 75, 105] })
    + eyes() + nose(R.nose, R.noseC) + mouth);
}

// ---------- 2. Paper cut-out: crisp flat layers, a shadow under each, cut-edge borders, paper grain ----------
function paper(R, mood) {
  const id = 'q' + ++U, x = X(mood);
  const defs = `<defs><filter id="${id}d" x="-20%" y="-20%" width="140%" height="150%"><feDropShadow dx="0" dy="2.2" stdDeviation="1.2" flood-color="#000" flood-opacity=".38"/></filter>
    <filter id="${id}g"><feTurbulence type="fractalNoise" baseFrequency=".8" numOctaves="3" seed="3"/><feColorMatrix values="0 0 0 0 0  0 0 0 0 0  0 0 0 0 0  0 0 0 .18 0"/><feComposite in2="SourceGraphic" operator="in"/></filter></defs>`;
  const cut = (d, col) => `<g filter="url(#${id}d)"><path d="${d}" fill="${col}" stroke="#fffdf2" stroke-width="1.6" stroke-linejoin="round"/></g><path d="${d}" fill="#000" filter="url(#${id}g)"/>`;
  const eyes = () => { const { cy, gap, r } = R.eyes; let o = '';
    for (const s of [-1, 1]) { const ex = 60 + s * gap;
      if (mood === 'yay') { o += `<path d="M${ex - r} ${cy + 3} l${r} ${-r} l${r} ${r}" stroke="#1c2421" stroke-width="3" fill="none"/>`; continue; }
      o += cut(`M${ex - r} ${cy} L${ex - r * 0.6} ${cy - r} L${ex + r * 0.6} ${cy - r} L${ex + r} ${cy} L${ex + r * 0.6} ${cy + r} L${ex - r * 0.6} ${cy + r}Z`, '#fffdf2');
      o += `<path d="M${ex + x.look[0] - r * 0.4} ${cy + x.look[1]} l${r * 0.4} ${-r * 0.45} l${r * 0.4} ${r * 0.45} l${-r * 0.4} ${r * 0.45}z" fill="#1c2421"/>`;
      if (x.lid > 0.4) o += `<path d="M${ex - r - 1} ${cy - r - 1} H${ex + r + 1} V${cy - r + x.lid * r + (mood === 'grumpy' ? s * -3 : 0)} L${ex - r - 1} ${cy - r + x.lid * r + (mood === 'grumpy' ? s * 3 : 0)}Z" fill="${R.skin}"/>`; }
    return o + [-1, 1].map((s) => `<path d="${browD(R, mood, s)}" fill="#1c2421"/>`).join(''); };
  const mouth = `<path d="${mouthD(R, mood)}" ${mood === 'yay' ? 'fill="#1c2421"' : 'fill="none"'} stroke="#1c2421" stroke-width="2.4" stroke-linejoin="miter"/>`;
  if (R.kind === 'elf') return svg(defs + cut(R.body, R.cloth) + cut(R.neck, R.skin) + cut(zig(R.collar, 10, 3, R.sd), '#fffdf2') + R.ears.map((d) => cut(d, R.skin)).join('') + cut(zig(R.hairTuft, 12, 5, R.sd), R.hair)
    + cut(smooth(R.head), R.skin) + `<circle cx="44" cy="92" r="4" fill="#ff5a6a" opacity=".55"/><circle cx="76" cy="92" r="4" fill="#ff5a6a" opacity=".55"/>` + eyes()
    + `<path d="M60 86 l3 5 h-6z" fill="${mix(R.skin, '#a03020', 0.4)}"/>` + mouth + cut(R.hatD, R.hat) + cut(zig(R.trim, 16, 3.5, R.sd + 1), '#fffdf2') + cut(zig(R.pom, 7, 3, R.sd + 2), '#fffdf2'));
  return svg(defs + [-1, 1].map((d) => `<g filter="url(#${id}d)"><path d="${R.antlers(d)}" stroke="#fffdf2" stroke-width="7.5" fill="none" stroke-linejoin="round"/><path d="${R.antlers(d)}" stroke="#f0c35a" stroke-width="5" fill="none" stroke-linejoin="round"/></g>`).join('')
    + cut(zig({ cx: 60, cy: 156, rx: 30, ry: 36 }, 14, 4, R.sd + 1), R.fur) + cut(R.neck, R.fur) + cut(R.scarf, '#e8213b') + `<path d="M44 118 v10 M52 121 v10 M60 122 v10 M68 121 v10 M76 118 v10" stroke="#1c2421" stroke-width="3" opacity=".35"/>` + cut(R.scarfTail, '#e8213b')
    + R.earsE.map((e) => cut(zig(e, 6, 2.5, R.sd + 4), R.fur)).join('') + cut(zig(R.head, 18, 4, R.sd), R.fur) + cut(R.quiff, R.fur) + cut(zig(R.muzzle, 10, 2, R.sd + 5), '#fff1d6')
    + eyes() + cut(smooth(R.nose), R.noseC) + mouth);
}

// ---------- 3. Clay / stop-motion: chunky matte forms, soft light, thumbprint texture, bead eyes ----------
function clay(R, mood) {
  const id = 'c' + ++U, x = X(mood);
  const defs = `<defs><filter id="${id}l" x="-10%" y="-10%" width="120%" height="120%"><feTurbulence type="fractalNoise" baseFrequency=".07" numOctaves="2" seed="${R.sd % 30}" result="n"/>
      <feDiffuseLighting in="n" surfaceScale="1.6" lighting-color="#fff" result="lit"><feDistantLight azimuth="225" elevation="55"/></feDiffuseLighting>
      <feComposite in="lit" in2="SourceGraphic" operator="arithmetic" k1="1.15" k2="0" k3="0" k4="0" result="tex"/><feComposite in="tex" in2="SourceGraphic" operator="in"/></filter>
    <filter id="${id}s" x="-20%" y="-20%" width="140%" height="150%"><feDropShadow dx="1" dy="3" stdDeviation="2" flood-opacity=".35"/></filter>
    <filter id="${id}b"><feGaussianBlur stdDeviation="3.5"/></filter></defs>`;
  let n = 0;
  const lump = (d, col) => { const cid = `${id}k${++n}`; return `<clipPath id="${cid}"><path d="${d}"/></clipPath><g filter="url(#${id}s)"><path d="${d}" fill="${col}" filter="url(#${id}l)"/></g>
    <g clip-path="url(#${cid})"><path d="${d}" fill="none" stroke="#fff" stroke-width="6" opacity=".25" filter="url(#${id}b)" transform="translate(-3 -3)"/><path d="${d}" fill="none" stroke="#000" stroke-width="8" opacity=".25" filter="url(#${id}b)" transform="translate(3 4)"/></g>`; };
  // (eyes: the user, 2026-11-28: more dynamic eyes, not beads: clay whites, coloured iris and pupil that look about, clay lids)
  const eyes = () => { const { cy, gap, r } = R.eyes; let o = '';
    for (const s of [-1, 1]) { const ex = 60 + s * gap, px = ex + x.look[0], py = cy + x.look[1];
      if (mood === 'yay') { o += lump(`M${ex - r} ${cy + 3} q${r} ${-r * 1.7} ${2 * r} 0 q${-r} ${-r * 0.9} ${-2 * r} 0z`, mix(R.skin, '#000', 0.25)); continue; }
      o += lump(`M${ex - r} ${cy} a${r} ${r * 1.08} 0 1 0 ${2 * r} 0 a${r} ${r * 1.08} 0 1 0 ${-2 * r} 0z`, '#f7f4ec');
      o += `<circle cx="${px}" cy="${py}" r="${r * 0.58}" fill="${R.iris}"/><circle cx="${px}" cy="${py + r * 0.15}" r="${r * 0.4}" fill="${mix(R.iris, '#fff', 0.3)}" opacity=".5"/><circle cx="${px}" cy="${py}" r="${r * 0.28}" fill="#140f0d"/>
        <ellipse cx="${px - r * 0.22}" cy="${py - r * 0.26}" rx="${r * 0.2}" ry="${r * 0.15}" fill="#fff"/>`;
      if (x.lid > 0.35) o += lump(lidD(ex, cy, r * 1.06, x.lid, mood === 'grumpy' ? -s * 0.35 : 0), R.skin); }
    return o + [-1, 1].map((s) => lump(browD(R, mood, s), mix(R.kind === 'elf' ? R.hair : R.fur, '#000', 0.5))).join(''); };
  const mouth = `<path d="${mouthD(R, mood)}" ${mood === 'yay' ? 'fill="#5a1018"' : 'fill="none"'} stroke="#3a1814" stroke-width="2.6" stroke-linecap="round"/>`;
  if (R.kind === 'elf') return svg(defs + lump(R.body, R.cloth) + lump(R.neck, R.skin) + lump(smooth(R.collar), '#f3eedc') + R.ears.map((d) => lump(d, R.skin)).join('') + lump(smooth(R.hairTuft), R.hair)
    + lump(smooth(R.head), R.skin) + `<ellipse cx="44" cy="91" rx="5" ry="3.5" fill="#ff7080" opacity=".45" filter="url(#${id}b)"/><ellipse cx="76" cy="91" rx="5" ry="3.5" fill="#ff7080" opacity=".45" filter="url(#${id}b)"/>` + eyes()
    + lump(smooth({ ...R.nose, rx: 5, ry: 4 }), mix(R.skin, '#c05040', 0.25)) + mouth + lump(R.hatD, R.hat) + lump(smooth(R.trim), '#f3eedc') + lump(smooth(R.pom), '#f3eedc'));
  return svg(defs + [-1, 1].map((d) => `<g filter="url(#${id}s)"><path d="${R.antlers(d)}" stroke="#d9b880" stroke-width="7" fill="none" stroke-linecap="round" filter="url(#${id}l)"/></g>`).join('')
    + lump(`M28 160 q0 -32 32 -42 q32 10 32 42z`, R.fur) + lump(R.neck, R.fur) + lump(R.scarf, '#e8213b') + lump(R.scarfTail, '#e8213b')
    + R.earsE.map((e) => lump(smooth(e), R.fur)).join('') + lump(smooth(R.head), R.fur) + lump(R.quiff, R.fur) + lump(smooth(R.muzzle), '#f2dcbc')
    + eyes() + lump(smooth(R.nose), R.noseC) + mouth);
}

// ---------- 4. Vinyl toy: simple geometry, two-tone cel shading, crisp gloss highlights ----------
function vinyl(R, mood) {
  const id = 'v' + ++U, x = X(mood);
  let n = 0;
  const toy = (d, col) => { const cid = `${id}k${++n}`; return `<clipPath id="${cid}"><path d="${d}"/></clipPath><path d="${d}" fill="${col}"/>
    <g clip-path="url(#${cid})"><path d="${d}" fill="${mix(col, '#2a1040', 0.32)}" transform="translate(7 6)" opacity="1" style="mix-blend-mode:normal" /><path d="${d}" fill="${col}" transform="translate(-2 -2)"/></g>
    <path d="${d}" fill="none" stroke="${mix(col, '#1a0a20', 0.6)}" stroke-width="2.4" stroke-linejoin="round"/>`; };
  const gloss = (cx, cy, rx, ry) => `<path d="M${cx - rx * 0.75} ${cy - ry * 0.2} A${rx * 0.8} ${ry * 0.8} 0 0 1 ${cx - rx * 0.1} ${cy - ry * 0.78}" stroke="#fff" stroke-width="3" fill="none" stroke-linecap="round" opacity=".85"/><circle cx="${cx - rx * 0.62}" cy="${cy - ry * 0.62}" r="1.6" fill="#fff"/>`;
  const eyes = () => { const { cy, gap, r } = R.eyes; let o = '';
    for (const s of [-1, 1]) { const ex = 60 + s * gap;
      if (mood === 'yay') { o += `<path d="M${ex - r * 0.8} ${cy + 2} q${r * 0.8} ${-r * 1.3} ${r * 1.6} 0" stroke="#170c1c" stroke-width="3.6" fill="none" stroke-linecap="round"/>`; continue; }
      o += `<ellipse cx="${ex + x.look[0] * 0.4}" cy="${cy + x.look[1] * 0.4}" rx="${r * 0.75}" ry="${r * 0.95}" fill="#170c1c"/><ellipse cx="${ex + x.look[0] * 0.4 - r * 0.25}" cy="${cy + x.look[1] * 0.4 - r * 0.4}" rx="${r * 0.26}" ry="${r * 0.32}" fill="#fff"/><circle cx="${ex + x.look[0] * 0.4 + r * 0.3}" cy="${cy + x.look[1] * 0.4 + r * 0.35}" r="${r * 0.12}" fill="#fff"/>`;
      if (x.lid > 0.4) o += `<path d="${lidD(ex, cy, r, x.lid, mood === 'grumpy' ? -s * 0.35 : 0)}" fill="${R.skin}"/><path d="${lidD(ex, cy, r, x.lid, mood === 'grumpy' ? -s * 0.35 : 0)}" fill="none" stroke="${mix(R.skin, '#1a0a20', 0.6)}" stroke-width="1.6"/>`; }
    return o + [-1, 1].map((s) => `<path d="${browD(R, mood, s)}" fill="#170c1c"/>`).join(''); };
  const mouth = `<path d="${mouthD(R, mood)}" ${mood === 'yay' ? 'fill="#170c1c"' : 'fill="none"'} stroke="#170c1c" stroke-width="2.6" stroke-linecap="round"/>`;
  const head = { ...R.head, drop: 0 };
  if (R.kind === 'elf') return svg(toy(R.body, R.cloth) + toy(R.neck, R.skin) + R.ears.map((d) => toy(d, R.skin)).join('') + toy(smooth(head), R.skin) + gloss(head.cx, head.cy, head.rx, head.ry)
    + `<ellipse cx="43" cy="91" rx="4.5" ry="3" fill="#ff5a8a" opacity=".6"/><ellipse cx="77" cy="91" rx="4.5" ry="3" fill="#ff5a8a" opacity=".6"/>` + eyes() + mouth
    + toy(R.hatD, R.hat) + toy(`M28 52 h64 v10 h-64z`, '#f6f3e6') + toy(smooth(R.pom), '#f6f3e6') + gloss(R.pom.cx, R.pom.cy, R.pom.rx, R.pom.ry));
  return svg([-1, 1].map((d) => `<path d="${R.antlers(d)}" stroke="#3a2016" stroke-width="8" fill="none" stroke-linecap="round"/><path d="${R.antlers(d)}" stroke="#ffd36a" stroke-width="5" fill="none" stroke-linecap="round"/>`).join('')
    + toy(R.body, R.fur) + toy(R.neck, R.fur) + toy(R.scarf, '#ff2a4a') + toy(R.scarfTail, '#ff2a4a') + R.earsE.map((e) => toy(smooth(e), R.fur)).join('') + toy(smooth(head), R.fur) + gloss(head.cx, head.cy, head.rx, head.ry)
    + toy(smooth(R.muzzle), '#fde6c6') + eyes() + toy(smooth(R.nose), R.noseC) + gloss(R.nose.cx, R.nose.cy, R.nose.rx, R.nose.ry) + mouth);
}

// ---------- 5. Felt ornament: felt texture, stitched seams, button eyes, hung on a loop ----------
function felt(R, mood) {
  const id = 'f' + ++U, x = X(mood);
  const defs = `<defs><filter id="${id}t" x="-5%" y="-5%" width="110%" height="110%"><feTurbulence type="fractalNoise" baseFrequency="1.4" numOctaves="2" seed="${R.sd % 40}"/><feColorMatrix values="0 0 0 0 0  0 0 0 0 0  0 0 0 0 0  0 0 0 -1.2 .75"/><feComposite in2="SourceGraphic" operator="in" result="sp"/><feBlend in="SourceGraphic" in2="sp" mode="multiply"/></filter>
    <filter id="${id}s"><feDropShadow dx="0" dy="2" stdDeviation="1.4" flood-opacity=".4"/></filter></defs>`;
  const fp = (d, col) => `<g filter="url(#${id}s)"><path d="${d}" fill="${col}" filter="url(#${id}t)"/></g><path d="${d}" fill="none" stroke="${mix(col, '#fff', 0.55)}" stroke-width="1.2" stroke-dasharray="3 2.4" transform="translate(${0}) scale(1)" opacity=".9" style="transform-box:fill-box;transform-origin:center;transform:scale(.9)"/>`;
  // (eyes: the user, 2026-11-28: dynamic felt eyes, not buttons; then, after the reference: the iris sits in the inner
  // corner (toward the nose, a little low), not centred; no dark outlines. Felt whites, a coloured felt iris with a stitched
  // ring, a pupil, a white stitch for the shine, felt lids for the mood; clipped to the white so the iris tucks into the corner)
  // (closed (yay) eyes: just the dark arc, no white stitched line under it: the user, same day)
  const eyes = () => { const { cy, gap, r } = R.eyes; let o = '';
    for (const s of [-1, 1]) { const ex = 60 + s * gap;
      if (mood === 'yay') { o += `<path d="M${ex - r} ${cy + 2} q${r} ${-r * 1.6} ${2 * r} 0" stroke="#1c1416" stroke-width="2.8" fill="none" stroke-linecap="round"/>`; continue; }
      // (where the iris sits: in toward the nose and a little down; waiting, both glance aside; grumpy, low and in)
      const inX = { happy: -s * r * 0.2, grumpy: -s * r * 0.16, yuck: -s * r * 0.1, waiting: -r * 0.42 }[mood] ?? -s * r * 0.2; // (a little back out from the nose: less cross-eyed, the user, same day)
      const inY = { happy: r * 0.56, grumpy: r * 0.58, yuck: r * 0.42, waiting: r * 0.54 }[mood] ?? r * 0.56; // (a little lower still, the user, same day)
      const px = ex + inX, py = cy + inY, ir = r * (R.o?.bigIris ? 0.64 : 0.5), cid = `${id}e${s}`;
      o += `<clipPath id="${cid}"><ellipse cx="${ex}" cy="${cy}" rx="${r}" ry="${r * 1.1}"/></clipPath>`;
      o += fp(`M${ex - r} ${cy} a${r} ${r * 1.1} 0 1 0 ${2 * r} 0 a${r} ${r * 1.1} 0 1 0 ${-2 * r} 0z`, '#faf7ee');
      // (cartoon irises (the user's elf picture, 2026-11-28): a big tall oval nearly filling the eye, tucked under its top, a
      // darker rim, lighter toward the bottom, a big pupil, a large shine at the upper right and a small one lower left)
      if (R.o?.cartoon) { const ix = ex + ({ waiting: -r * 0.3 }[mood] ?? -s * r * 0.08), iy = cy + r * 0.14, rx = r * 0.7, ry = r * 0.88, gid = `${cid}g`;
        o += `<defs><radialGradient id="${gid}" cx=".5" cy=".72" r=".7"><stop offset="0" stop-color="${mix(R.iris, '#ffffff', 0.45)}"/><stop offset=".7" stop-color="${R.iris}"/><stop offset="1" stop-color="${mix(R.iris, '#000000', 0.35)}"/></radialGradient></defs>
          <g clip-path="url(#${cid})"><ellipse cx="${ix}" cy="${iy}" rx="${rx}" ry="${ry}" fill="url(#${gid})" stroke="${mix(R.iris, '#000000', 0.55)}" stroke-width="1.1"/>
          <ellipse cx="${ix}" cy="${iy + r * 0.05}" rx="${rx * 0.52}" ry="${ry * 0.55}" fill="#120d0c"/>
          <ellipse cx="${ix + rx * 0.32}" cy="${iy - ry * 0.32}" rx="${rx * 0.3}" ry="${ry * 0.26}" fill="#fff"/><circle cx="${ix - rx * 0.38}" cy="${iy + ry * 0.38}" r="${rx * 0.12}" fill="#fff" opacity=".9"/>
          ${x.lid > 0.35 ? fp(lidD(ex, cy, r * 1.1, x.lid, mood === 'grumpy' ? -s * 0.35 : 0), R.skin) : ''}</g>`; continue; }
      o += `<g clip-path="url(#${cid})"><circle cx="${px}" cy="${py}" r="${ir}" fill="${R.iris}" filter="url(#${id}t)"/><circle cx="${px}" cy="${py}" r="${ir - 1}" fill="none" stroke="${mix(R.iris, '#fff', 0.5)}" stroke-width=".8" stroke-dasharray="2 1.5"/>
        <circle cx="${px}" cy="${py}" r="${ir * 0.5}" fill="#151012"/><path d="M${px - ir * 0.42} ${py - ir * 0.22} l${ir * 0.22} ${-ir * 0.22}" stroke="#fff" stroke-width="2.2" stroke-linecap="round"/><circle cx="${px + ir * 0.4}" cy="${py + ir * 0.32}" r="${Math.max(0.8, ir * 0.12)}" fill="#fff" opacity=".9"/>
        ${x.lid > 0.35 ? fp(lidD(ex, cy, r * 1.1, x.lid, mood === 'grumpy' ? -s * 0.35 : 0), R.skin) : ''}</g>`; }
    // (soft brows (cuteness try): thin arcs in the hair colour instead of heavy dark ones)
    if (R.o?.softBrows) return o + [-1, 1].map((s) => { const t = X(mood).tilt * 0.7, x0 = 60 + s * gap, ix = x0 - s * r * 0.45, ox = x0 + s * r * 0.85, y = cy - r - 3;
      return `<path d="M${ix} ${y + t * 0.8} Q${x0} ${y - 3.5} ${ox} ${y - t * 0.3}" stroke="${mix(R.hair || R.fur, '#000000', 0.35)}" stroke-width="2.2" fill="none" stroke-linecap="round"/>`; }).join('');
    return o + [-1, 1].map((s) => `<path d="${browD(R, mood, s)}" fill="#1c1416" filter="url(#${id}t)"/>`).join(''); };
  const mouth = `<path d="${mouthD(R, mood)}" fill="none" stroke="#1c1416" stroke-width="2.2" stroke-dasharray="3 1.6" stroke-linecap="round"/>`;
  // (noses you can see (the user, 2026-11-28): a padded felt ball, bigger, with a light stitched edge and a highlight)
  const nose = (cx, cy, rx, ry, col) => `<g filter="url(#${id}s)"><ellipse cx="${cx}" cy="${cy}" rx="${rx}" ry="${ry}" fill="${col}" filter="url(#${id}t)"/></g>
    <ellipse cx="${cx}" cy="${cy}" rx="${rx - 1.6}" ry="${ry - 1.6}" fill="none" stroke="${mix(col, '#fff', 0.6)}" stroke-width=".9" stroke-dasharray="2.2 1.6"/>
    <path d="M${cx - rx * 0.5} ${cy - ry * 0.25} q${rx * 0.2} ${-ry * 0.35} ${rx * 0.5} ${-ry * 0.4}" stroke="#fff" stroke-width="1.8" stroke-linecap="round" fill="none" opacity=".85"/>`;
  // (cuteness tries, R.o: chubby: no stick neck, a round little body right under the head with the collar under the chin;
  // fringe: a felt fringe of hair under the cuff; bigCheeks: bigger, rosier cheeks)
  const ch = R.o?.chubby, body = R.kind !== 'elf' ? '' : ch ? fp(`M28 160 Q28 116 60 112 Q92 116 92 160Z`, R.cloth) + fp(zig(E(60, 113, 19, 5.5), 12, 1.6, R.sd + 3), '#f4f0e0') : fp(R.body, R.cloth) + fp(R.neck, R.skin) + fp(smooth(R.collar), '#f4f0e0');
  const fringe = R.kind !== 'elf' || !R.o?.fringe ? '' : R.o.fringe === 'soft'
    ? fp(`M30 70 Q34 63 42 62 L78 62 Q86 63 90 70 Q87 76 82 71 Q77 78 70 70 Q64 79 58 70 Q52 78 46 70 Q40 77 36 71 Q33 75 30 70Z`, R.hair) // (rounded locks)
    : fp(`M30 70 Q34 64 40 62 L80 62 Q86 64 90 70 L86 72 L82 67 L76 74 L70 66 L62 75 L56 66 L48 73 L42 67 L36 74Z`, R.hair);
  if (R.kind === 'elf') return svg(defs + body + R.ears.map((d) => fp(d, R.skin)).join('') + fp(smooth(R.head), R.skin) + fringe
    + R.cheeks.map(([cx, cy]) => `<circle cx="${cx}" cy="${cy}" r="${R.o?.bigCheeks ? 6.5 : 4.5}" fill="#ff6b80" opacity="${R.o?.bigCheeks ? 0.7 : 0.6}"/>`).join('') + eyes() + nose(60, R.nose.cy - 1, 5, 4.2, mix(R.skin, '#d0503a', 0.4)) + mouth + fp(R.hatD, R.hat) + fp(R.band, mix(R.hat, '#000000', 0.14)) + fp(zig(R.pom, 16, 1.1, R.sd + 2), '#f4f0e0'));
  return svg(defs + [-1, 1].map((d) => `<g filter="url(#${id}s)"><path d="${R.antlers(d)}" stroke="#e6c98e" stroke-width="6" fill="none" stroke-linecap="round" filter="url(#${id}t)"/></g>`).join('')
    + fp(R.body, R.fur) + fp(R.neck, R.fur) + fp(R.scarf, '#e8213b') + fp(R.scarfTail, '#e8213b') + R.earsE.map((e) => fp(smooth(e), R.fur)).join('') + fp(smooth(R.head), R.fur) + fp(smooth(R.muzzle), '#f4e2c4')
    + eyes() + nose(60, 87, 9.5, 7, R.noseC === '#2b1d14' || hex(R.noseC)[0] < 90 ? '#3a2a26' : R.noseC) + mouth);
}

export const DIRECTIONS = [
  { key: '1', name: 'Plush CG: soft light, fuzzy glowing edges, no lines (closest to the sample)', f: plush },
  { key: '2', name: 'Paper cut-out: crisp layers with shadows, edgy', f: paper },
  { key: '3', name: 'Clay / stop-motion: chunky matte, bead eyes', f: clay },
  { key: '4', name: 'Vinyl toy: simple shapes, cel shading, gloss', f: vinyl },
  { key: '5', name: 'Felt ornament: stitched seams, button eyes', f: felt },
];
export const draw = (dir, kind, c, mood, o = {}) => { const R = { ...rig(kind, c), o };
  if (o.eyeR || o.gap) R.eyes = { ...R.eyes, r: o.eyeR || R.eyes.r, gap: o.gap || R.eyes.gap }; // (eye size and spacing tries)
  return dir.f(R, mood); };
