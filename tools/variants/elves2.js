// Felt elves, completely different approaches (2026-11-28, the user: keep the felt, but a completely different approach
// to make the elves cute; and less upset: their worst is only slight). The reindeer stay as they are (dirs.js felt).
let U = 0;
const hex = (h) => [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16));
const mix = (a, b, t) => '#' + hex(a).map((v, i) => Math.round(v + (hex(b)[i] - v) * t).toString(16).padStart(2, '0')).join('');
const rnd = (seed) => { let s = seed >>> 0 || 1; return () => ((s = (s * 1664525 + 1013904223) >>> 0) / 4294967296); };
const seedOf = (str) => [...String(str)].reduce((h, c) => (h * 31 + c.charCodeAt(0)) >>> 0, 7);
const ell = (cx, cy, rx, ry) => `M${cx - rx} ${cy} a${rx} ${ry} 0 1 0 ${2 * rx} 0 a${rx} ${ry} 0 1 0 ${-2 * rx} 0z`;
const fuzz = (cx, cy, rx, ry, n, len, seed) => { const r = rnd(seed); let d = ''; for (let i = 0; i < n * 2; i++) { const a = (i / (n * 2)) * Math.PI * 2, k = i % 2 ? 1 + (len * (0.5 + r())) / rx : 1; d += `${i ? 'L' : 'M'}${(cx + Math.cos(a) * rx * k).toFixed(1)} ${(cy + Math.sin(a) * ry * k).toFixed(1)}`; } return d + 'Z'; };
const INK = '#2a1c1a', CREAM = '#f4f0e0', BLUSH = '#ff7d8e';

function kit(sd) {
  const id = 'e' + ++U;
  const defs = `<defs><filter id="${id}t" x="-5%" y="-5%" width="110%" height="110%"><feTurbulence type="fractalNoise" baseFrequency="1.4" numOctaves="2" seed="${sd % 40}"/><feColorMatrix values="0 0 0 0 0  0 0 0 0 0  0 0 0 0 0  0 0 0 -1.2 .75"/><feComposite in2="SourceGraphic" operator="in" result="sp"/><feBlend in="SourceGraphic" in2="sp" mode="multiply"/></filter>
    <filter id="${id}s"><feDropShadow dx="0" dy="2" stdDeviation="1.4" flood-opacity=".4"/></filter></defs>`;
  const fp = (d, col) => `<g filter="url(#${id}s)"><path d="${d}" fill="${col}" filter="url(#${id}t)"/></g>`;
  return { id, defs, fp };
}
const svg = (inner) => `<svg viewBox="0 0 120 160" xmlns="http://www.w3.org/2000/svg">${inner}</svg>`;
const hatOf = (c) => (hex(c.hat).every((v) => v > 200) ? '#e8213b' : c.hat);
// the cap with the turned-up cuff, a short floppy tip and the pom-pom (as last approved), scaled about the head
const cap = (K, c, sd, { cx = 60, y = 66, w = 1 } = {}) => {
  const X = (x) => cx + (x - 60) * w, hat = hatOf(c);
  return K.fp(`M${X(27)} ${y} C${X(25)} ${y - 36} ${X(50)} ${y - 48} ${X(70)} ${y - 46} C${X(80)} ${y - 45} ${X(89)} ${y - 49} ${X(97)} ${y - 41} C${X(91)} ${y - 39} ${X(88)} ${y - 33} ${X(91)} ${y - 22} C${X(93)} ${y - 14} ${X(94)} ${y - 6} ${X(93)} ${y} Q${cx} ${y - 20} ${X(27)} ${y}Z`, hat)
    + K.fp(`M${X(25)} ${y + 10} Q${cx} ${y - 11} ${X(95)} ${y + 10} Q${X(97)} ${y + 3} ${X(95)} ${y - 4} Q${cx} ${y - 24} ${X(25)} ${y - 4} Q${X(23)} ${y + 3} ${X(25)} ${y + 10}Z`, mix(hat, '#000000', 0.14))
    + K.fp(fuzz(X(98), y - 41, 7, 7, 16, 1.1, sd + 2), CREAM);
};
const body = (K, c, sd, top = 114) => K.fp(`M28 160 Q28 ${top + 2} 60 ${top - 2} Q92 ${top + 2} 92 160Z`, c.outfit) + K.fp(fuzz(60, top - 1, 19, 5.5, 12, 1.6, sd + 3), CREAM);
// mild moods: the worst is a small pout
const MOOD = (m) => ({ happy: 0, waiting: 1, grumpy: 2, yuck: 2, yay: -1 }[m] ?? 0);

// ---------- 1. Kawaii felt doll ----------
function doll(c, mood, o = {}) {
  const sd = seedOf(c.name), K = kit(sd), m = MOOD(mood), hy = 84;
  const hair = mix(c.hair, '#000000', 0.05);
  // bangs: swoops from the parting across the forehead, down past the temples
  const bangs = `M28 72 Q30 60 44 58 L78 58 Q92 60 92 74 Q93 84 89 92 Q86 82 84 74 Q78 80 70 78 Q72 72 70 68 Q62 80 46 80 Q52 74 52 68 Q42 78 34 76 Q34 84 31 92 Q26 82 28 72Z`;
  const ex = (s) => 60 + s * 14, ey = 93, look = mood === 'waiting' ? -1.6 : 0;
  let eyes = '';
  // (meeting the reindeer (the user, 2026-11-28): felt eyes built like theirs, a white felt oval, a coloured iris low and a
  // little in, a pupil and two shines; with lashes; lids come down only a little, the mood stays mild. o.eyes: 'mid' / 'big')
  const IRIS = ['#58b947', '#1fa8a0', '#d9952a', '#3f8fe0', '#8c62d6'], iris = IRIS[sd % 5];
  if (o.eyes) for (const s of [-1, 1]) {
    const er = o.eyes === 'big' ? 7.2 : 5.9, x = ex(s), cid = `${K.id}c${s}`;
    if (mood === 'yay') { eyes += `<path d="M${x - er} ${ey + 1} q${er} ${-er * 1.3} ${2 * er} 0" stroke="${INK}" stroke-width="2.6" fill="none" stroke-linecap="round"/>`; continue; }
    const ix = x + (mood === 'waiting' ? -er * 0.35 : -s * er * 0.18), iy = ey + er * 0.4, ir = er * 0.56;
    const lid = { waiting: 0.55, grumpy: 0.75, yuck: 0.85 }[mood] || 0, slope = mood === 'grumpy' ? s * 1.6 : 0;
    eyes += `<clipPath id="${cid}"><path d="${ell(x, ey, er, er * 1.1)}"/></clipPath>` + K.fp(ell(x, ey, er, er * 1.1), '#faf7ee')
      + `<g clip-path="url(#${cid})"><circle cx="${ix}" cy="${iy}" r="${ir}" fill="${iris}" filter="url(#${K.id}t)"/><circle cx="${ix}" cy="${iy}" r="${ir * 0.5}" fill="#151012"/>
        <path d="M${ix - ir * 0.42} ${iy - ir * 0.22} l${ir * 0.22} ${-ir * 0.22}" stroke="#fff" stroke-width="1.8" stroke-linecap="round"/><circle cx="${ix + ir * 0.4}" cy="${iy + ir * 0.32}" r="${Math.max(0.7, ir * 0.13)}" fill="#fff" opacity=".9"/>
        ${lid ? K.fp(`M${x - er - 1} ${ey - er * 1.2} H${x + er + 1} V${ey - er * 1.1 + lid * er * 1.1 * 2 * 0.55 - slope} L${x - er - 1} ${ey - er * 1.1 + lid * er * 1.1 * 2 * 0.55 + slope}Z`, c.skin) : ''}</g>`
      + `<path d="M${x + s * er * 0.75} ${ey - er * 0.7} l${s * 2.4} -1.8 M${x + s * er * 0.95} ${ey - er * 0.3} l${s * 2.6} -.6" stroke="${INK}" stroke-width="1.1" stroke-linecap="round"/>`;
  }
  else for (const s of [-1, 1]) {
    const x = ex(s) + look;
    if (mood === 'yay') { eyes += `<path d="M${x - 4.5} ${ey + 1} q4.5 -6 9 0" stroke="${INK}" stroke-width="2.6" fill="none" stroke-linecap="round"/>`; continue; }
    const ry = mood === 'grumpy' || mood === 'yuck' ? 3.4 : 4.8; // (a little sleepy-cross, never glaring)
    eyes += `<ellipse cx="${x}" cy="${ey + (4.8 - ry) * 0.6}" rx="3.9" ry="${ry}" fill="${INK}"/><circle cx="${x - 1.3}" cy="${ey - ry * 0.38}" r="1.4" fill="#fff"/><circle cx="${x + 1.5}" cy="${ey + ry * 0.36}" r=".6" fill="#fff"/>`;
    eyes += `<path d="M${x + s * 3.4} ${ey - 3} l${s * 2.4} -1.6 M${x + s * 3.9} ${ey - 1} l${s * 2.6} -.4" stroke="${INK}" stroke-width="1.1" stroke-linecap="round"/>`; // (lashes)
  }
  const by = o.eyes === 'big' ? ey - 12 : o.eyes ? ey - 10.5 : ey - 9;
  const brows = (m >= 1 || o.eyes) ? [-1, 1].map((s) => `<path d="M${ex(s) - s * 3} ${by + (m === 2 ? 1.2 : 0)} q${s * 3} ${m === 2 ? 1 : -1.5} ${s * 6} ${m === 2 ? -1.5 : 0}" stroke="${mix(hair, '#000000', 0.3)}" stroke-width="1.6" fill="none" stroke-linecap="round"/>`).join('') : '';
  const mouth = { happy: `M55 104 q5 4.5 10 0`, yay: `M54 102 q6 8 12 0z`, waiting: `M57 105 h6`, grumpy: `M56 106 q4 -2.4 8 0`, yuck: `M55 105 q2.5 -2 5 0 q2.5 2 5 0` }[mood];
  return svg(K.defs + body(K, c, sd) + K.fp(`M34 94 q-15 -1 -21 -13 q13 -1 23 7z`, c.skin) + K.fp(`M86 94 q15 -1 21 -13 q-13 -1 -23 7z`, c.skin)
    + K.fp(ell(60, hy, 32, 30), c.skin) + K.fp(bangs, hair)
    + `<ellipse cx="42" cy="101" rx="5.5" ry="3.8" fill="${BLUSH}" opacity="${mood === 'grumpy' ? 0.85 : 0.6}"/><ellipse cx="78" cy="101" rx="5.5" ry="3.8" fill="${BLUSH}" opacity="${mood === 'grumpy' ? 0.85 : 0.6}"/>`
    + eyes + brows + `<ellipse cx="60" cy="99" rx="2.2" ry="1.6" fill="${mix(c.skin, '#b04030', 0.45)}"/>`
    + `<path d="${mouth}" ${mood === 'yay' ? `fill="#b0283a"` : 'fill="none"'} stroke="${INK}" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"/>`
    + cap(K, c, sd, { y: 64 }));
}

// ---------- 2. Mochi: a wide squishy face, tiny far-apart dot eyes, cat-mouth ----------
function mochi(c, mood) {
  const sd = seedOf(c.name), K = kit(sd), m = MOOD(mood), cy = 92;
  const ex = (s) => 60 + s * 19, ey = 93, look = mood === 'waiting' ? -1.4 : 0;
  let eyes = '';
  for (const s of [-1, 1]) { const x = ex(s) + look;
    if (mood === 'yay') { eyes += `<path d="M${x - 3.5} ${ey + 1} q3.5 -4.5 7 0" stroke="${INK}" stroke-width="2.4" fill="none" stroke-linecap="round"/>`; continue; }
    if (m === 2) { eyes += `<path d="M${x - 3.2} ${ey} q3.2 ${mood === 'yuck' ? 1.5 : 2.2} 6.4 0" stroke="${INK}" stroke-width="2.4" fill="none" stroke-linecap="round"/>`; continue; } // (a little squint)
    eyes += `<circle cx="${x}" cy="${ey}" r="3.1" fill="${INK}"/><circle cx="${x + 0.9}" cy="${ey - 1}" r="1.05" fill="#fff"/>`; }
  const brows = m >= 1 ? [-1, 1].map((s) => `<path d="M${ex(s) - s * 2.5} ${ey - 7} l${s * 5} ${m === 2 ? -1.2 : -0.4}" stroke="${INK}" stroke-width="1.4" stroke-linecap="round" opacity=".7"/>`).join('') : '';
  const mouth = { happy: `M54 101 q3 3 6 0 q3 3 6 0`, yay: `M54 100 q6 8 12 0z`, waiting: `M57.5 102 h5`, grumpy: `M56.5 103 q3.5 -2 7 0`, yuck: `M55 102 q2.5 -1.6 5 0 q2.5 1.6 5 0` }[mood];
  return svg(K.defs + body(K, c, sd, 118) + K.fp(`M28 98 q-14 0 -19 -11 q12 -2 21 5z`, c.skin) + K.fp(`M92 98 q14 0 19 -11 q-12 -2 -21 5z`, c.skin)
    + K.fp(`M24 92 C24 66 42 60 60 60 C78 60 96 66 96 92 C96 112 80 118 60 118 C40 118 24 112 24 92Z`, c.skin)
    + `<ellipse cx="36" cy="101" rx="7" ry="4.5" fill="${BLUSH}" opacity=".6"/><ellipse cx="84" cy="101" rx="7" ry="4.5" fill="${BLUSH}" opacity=".6"/>`
    + eyes + brows + `<path d="${mouth}" ${mood === 'yay' ? `fill="#b0283a"` : 'fill="none"'} stroke="${INK}" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"/>`
    + K.fp(`M34 74 q4 -6 10 -4 q-2 6 -8 8z M86 74 q-4 -6 -10 -4 q2 6 8 8z`, c.hair)
    + cap(K, c, sd, { y: 74, w: 1.12 }));
}

// ---------- 3. Button-nose toddler: big felt-ball nose, small shiny eyes, freckles, round droopy ears ----------
function toddler(c, mood) {
  const sd = seedOf(c.name), K = kit(sd), m = MOOD(mood);
  const ex = (s) => 60 + s * 11, ey = 90, look = mood === 'waiting' ? -1.4 : 0;
  let eyes = '';
  for (const s of [-1, 1]) { const x = ex(s) + look;
    if (mood === 'yay') { eyes += `<path d="M${x - 3.6} ${ey + 1} q3.6 -5 7.2 0" stroke="${INK}" stroke-width="2.4" fill="none" stroke-linecap="round"/>`; continue; }
    const ry = m === 2 ? 2.8 : 4.2;
    eyes += `<ellipse cx="${x}" cy="${ey + (4.2 - ry) * 0.5}" rx="3.2" ry="${ry}" fill="${INK}"/><circle cx="${x + 1}" cy="${ey - ry * 0.35}" r="1.2" fill="#fff"/>`; }
  const brows = [-1, 1].map((s) => `<path d="M${ex(s) - s * 2.6} ${ey - 8 + (m === 2 ? 1 : 0)} q${s * 2.6} ${m === 2 ? 0.8 : -1.6} ${s * 5.2} ${m === 2 ? -1.2 : 0}" stroke="${mix(c.hair, '#000000', 0.3)}" stroke-width="1.6" fill="none" stroke-linecap="round"/>`).join('');
  const mouth = { happy: `M54 107 q6 5 12 0`, yay: `M53 105 q7 9 14 0z`, waiting: `M57 108 h6`, grumpy: `M56 109 q4 -2.4 8 0`, yuck: `M55 108 q2.5 -2 5 0 q2.5 2 5 0` }[mood];
  const fr = [[42, 99], [45, 102], [40, 103], [78, 99], [75, 102], [80, 103]].map(([x, y]) => `<circle cx="${x}" cy="${y}" r=".9" fill="${mix(c.skin, '#7a3a20', 0.45)}"/>`).join('');
  return svg(K.defs + body(K, c, sd)
    + K.fp(`M30 82 q-16 2 -16 14 q4 8 14 4z`, c.skin) + K.fp(`M90 82 q16 2 16 14 q-4 8 -14 4z`, c.skin)
    + K.fp(ell(60, 86, 30, 30), c.skin) + `<circle cx="42" cy="101" r="5.5" fill="${BLUSH}" opacity=".5"/><circle cx="78" cy="101" r="5.5" fill="${BLUSH}" opacity=".5"/>` + fr
    + eyes + brows + K.fp(ell(60, 99, 5.6, 4.8), mix(c.skin, '#d0503a', 0.42)) + `<ellipse cx="58.3" cy="97.3" rx="1.8" ry="1.2" fill="#fff" opacity=".75"/>`
    + `<path d="${mouth}" ${mood === 'yay' ? `fill="#b0283a"` : 'fill="none"'} stroke="${INK}" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"/>`
    + K.fp(`M38 70 q8 6 16 0 q6 6 12 0 q8 6 16 0 L82 64 L38 64z`, c.hair) + cap(K, c, sd, { y: 66 }));
}

export const ELF_APPROACHES = [
  { key: '1', name: 'Kawaii felt doll', f: doll },
  { key: '2', name: 'Mochi: wide squishy face, tiny dot eyes', f: mochi },
  { key: '3', name: 'Button-nose toddler', f: toddler },
];
