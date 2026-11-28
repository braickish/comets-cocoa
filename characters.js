// The customers, in felt (2026-11-28, the user: after trying many directions, felt toys): the reindeer as stitched felt
// pieces with big white felt eyes (the iris low and a little in, two shines, felt lids for the mood), and the elves as
// little kawaii felt dolls (solid dark eyes with lashes, felt bangs, rosy cheeks, a cuffed cap with a floppy tip and a
// pom-pom, a round body). The elves' moods stay mild: their worst is a small pout. Worked out in tools/variants/.
import { expandFelt } from './felt.js';
// elf(look, mood) / reindeer(look, mood) -> an SVG string (class "char", 120 x 160); mood: happy | waiting | grumpy | yay | yuck.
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
const svg = (inner) => `<svg viewBox="0 0 120 160" class="char" xmlns="http://www.w3.org/2000/svg">${expandFelt(inner)}</svg>`; // (felt pieces: felt.js)

// ---------- 5. Felt ornament: felt texture, stitched seams, button eyes, hung on a loop ----------
function felt(R, mood) {
  const id = 'f' + ++U, x = X(mood);
  const defs = ''; // (felt: the page's shared #felt / #felt-flat filters, index.html; was a noise filter per drawing)
  const fp = (d, col) => `<path d="${d}" fill="${col}" filter="url(#felt)"/>`;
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
      o += `<g clip-path="url(#${cid})"><circle cx="${px}" cy="${py}" r="${ir}" fill="${R.iris}" filter="url(#felt-flat)"/><circle cx="${px}" cy="${py}" r="${ir - 1}" fill="none" stroke="${mix(R.iris, '#fff', 0.5)}" stroke-width=".8" stroke-dasharray="2 1.5"/>
        <circle cx="${px}" cy="${py}" r="${ir * 0.5}" fill="#151012"/><path d="M${px - ir * 0.42} ${py - ir * 0.22} l${ir * 0.22} ${-ir * 0.22}" stroke="#fff" stroke-width="2.2" stroke-linecap="round"/><circle cx="${px + ir * 0.4}" cy="${py + ir * 0.32}" r="${Math.max(0.8, ir * 0.12)}" fill="#fff" opacity=".9"/>
        ${x.lid > 0.35 ? fp(lidD(ex, cy, r * 1.1, x.lid, mood === 'grumpy' ? -s * 0.35 : 0), R.skin) : ''}</g>`; }
    // (soft brows (cuteness try): thin arcs in the hair colour instead of heavy dark ones)
    if (R.o?.softBrows) return o + [-1, 1].map((s) => { const t = X(mood).tilt * 0.7, x0 = 60 + s * gap, ix = x0 - s * r * 0.45, ox = x0 + s * r * 0.85, y = cy - r - 3;
      return `<path d="M${ix} ${y + t * 0.8} Q${x0} ${y - 3.5} ${ox} ${y - t * 0.3}" stroke="${mix(R.hair || R.fur, '#000000', 0.35)}" stroke-width="2.2" fill="none" stroke-linecap="round"/>`; }).join('');
    return o + [-1, 1].map((s) => `<path d="${browD(R, mood, s)}" fill="#1c1416" filter="url(#felt-flat)"/>`).join(''); };
  const mouth = `<path d="${mouthD(R, mood)}" fill="none" stroke="#1c1416" stroke-width="2.2" stroke-dasharray="3 1.6" stroke-linecap="round"/>`;
  // (noses you can see (the user, 2026-11-28): a padded felt ball, bigger, with a light stitched edge and a highlight)
  const nose = (cx, cy, rx, ry, col) => `<ellipse cx="${cx}" cy="${cy}" rx="${rx}" ry="${ry}" fill="${col}" filter="url(#felt)"/>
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
  return svg(defs + [-1, 1].map((d) => `<path d="${R.antlers(d)}" stroke="#e6c98e" stroke-width="6" fill="none" stroke-linecap="round" filter="url(#felt)"/>`).join('')
    + fp(R.body, R.fur) + fp(R.neck, R.fur) + fp(R.scarf, '#e8213b') + fp(R.scarfTail, '#e8213b') + R.earsE.map((e) => fp(smooth(e), R.fur)).join('') + fp(smooth(R.head), R.fur) + fp(smooth(R.muzzle), '#f4e2c4')
    + eyes() + nose(60, 87, 9.5, 7, R.noseC === '#2b1d14' || hex(R.noseC)[0] < 90 ? '#3a2a26' : R.noseC) + mouth);
}


// ---------- The elves ----------
const ell = (cx, cy, rx, ry) => `M${cx - rx} ${cy} a${rx} ${ry} 0 1 0 ${2 * rx} 0 a${rx} ${ry} 0 1 0 ${-2 * rx} 0z`;
const fuzz = (cx, cy, rx, ry, n, len, seed) => { const r = rnd(seed); let d = ''; for (let i = 0; i < n * 2; i++) { const a = (i / (n * 2)) * Math.PI * 2, k = i % 2 ? 1 + (len * (0.5 + r())) / rx : 1; d += `${i ? 'L' : 'M'}${(cx + Math.cos(a) * rx * k).toFixed(1)} ${(cy + Math.sin(a) * ry * k).toFixed(1)}`; } return d + 'Z'; };
const INK = '#2a1c1a', CREAM = '#f4f0e0', BLUSH = '#ff7d8e';

function kit(sd) {
  const id = 'e' + ++U;
  const defs = ''; // (felt: the page's shared #felt / #felt-flat filters, index.html; was a noise filter per drawing)
  const fp = (d, col) => `<path d="${d}" fill="${col}" filter="url(#felt)"/>`;
  return { id, defs, fp };
}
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
function doll(c, mood) {
  const sd = seedOf(c.name), K = kit(sd), m = MOOD(mood), hy = 84;
  const hair = mix(c.hair, '#000000', 0.05);
  // bangs: swoops from the parting across the forehead, down past the temples
  const bangs = `M28 72 Q30 60 44 58 L78 58 Q92 60 92 74 Q93 84 89 92 Q86 82 84 74 Q78 80 70 78 Q72 72 70 68 Q62 80 46 80 Q52 74 52 68 Q42 78 34 76 Q34 84 31 92 Q26 82 28 72Z`;
  const ex = (s) => 60 + s * 14, ey = 93, look = mood === 'waiting' ? -1.6 : 0;
  let eyes = '';
  for (const s of [-1, 1]) {
    const x = ex(s) + look;
    if (mood === 'yay') { eyes += `<path d="M${x - 4.5} ${ey + 1} q4.5 -6 9 0" stroke="${INK}" stroke-width="2.6" fill="none" stroke-linecap="round"/>`; continue; }
    const ry = mood === 'grumpy' || mood === 'yuck' ? 3.4 : 4.8; // (a little sleepy-cross, never glaring)
    eyes += `<ellipse cx="${x}" cy="${ey + (4.8 - ry) * 0.6}" rx="3.9" ry="${ry}" fill="${INK}"/><circle cx="${x - 1.3}" cy="${ey - ry * 0.38}" r="1.4" fill="#fff"/><circle cx="${x + 1.5}" cy="${ey + ry * 0.36}" r=".6" fill="#fff"/>`;
    eyes += `<path d="M${x + s * 3.4} ${ey - 3} l${s * 2.4} -1.6 M${x + s * 3.9} ${ey - 1} l${s * 2.6} -.4" stroke="${INK}" stroke-width="1.1" stroke-linecap="round"/>`; // (lashes)
  }
  const by = ey - 9;
  const brows = m >= 1 ? [-1, 1].map((s) => `<path d="M${ex(s) - s * 3} ${by + (m === 2 ? 1.2 : 0)} q${s * 3} ${m === 2 ? 1 : -1.5} ${s * 6} ${m === 2 ? -1.5 : 0}" stroke="${mix(hair, '#000000', 0.3)}" stroke-width="1.6" fill="none" stroke-linecap="round"/>`).join('') : '';
  const mouth = { happy: `M55 104 q5 4.5 10 0`, yay: `M54 102 q6 8 12 0z`, waiting: `M57 105 h6`, grumpy: `M56 106 q4 -2.4 8 0`, yuck: `M55 105 q2.5 -2 5 0 q2.5 2 5 0` }[mood];
  return svg(K.defs + body(K, c, sd) + K.fp(`M34 94 q-15 -1 -21 -13 q13 -1 23 7z`, c.skin) + K.fp(`M86 94 q15 -1 21 -13 q-13 -1 -23 7z`, c.skin)
    + K.fp(ell(60, hy, 32, 30), c.skin) + K.fp(bangs, hair)
    + `<ellipse cx="42" cy="101" rx="5.5" ry="3.8" fill="${BLUSH}" opacity="${mood === 'grumpy' ? 0.85 : 0.6}"/><ellipse cx="78" cy="101" rx="5.5" ry="3.8" fill="${BLUSH}" opacity="${mood === 'grumpy' ? 0.85 : 0.6}"/>`
    + eyes + brows + `<ellipse cx="60" cy="99" rx="2.2" ry="1.6" fill="${mix(c.skin, '#b04030', 0.45)}"/>`
    + `<path d="${mouth}" ${mood === 'yay' ? `fill="#b0283a"` : 'fill="none"'} stroke="${INK}" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"/>`
    + cap(K, c, sd, { y: 64 }));
}


export const elf = (c, mood = 'happy') => doll(c, mood);
export const reindeer = (c, mood = 'happy') => felt({ ...rig('reindeer', c), o: {} }, mood);

// ---------- Santa (the Christmas Eve thank-you page), the same felt as the elves ----------
// (2026-11-28, the user: Santa appears at the end and thanks you; styled in the same felt approach.) Jolly closed eyes,
// a fluffy felt beard and moustache, a red felt-ball nose, rosy cheeks, a floppy cap with a pom-pom, waving.
export function santa() {
  const K = kit(5150), SKIN = '#ffd2ab', RED = '#e8213b', RED_D = '#b8122a';
  const out = []
    // suit, fur down the front, belt and buckle
    .concat(K.fp(`M26 180 Q26 128 80 120 Q134 128 134 180Z`, RED))
    .concat(K.fp(`M72 124 h16 v56 h-16z`, CREAM))
    .concat(K.fp(`M31 152 Q80 146 129 152 l1 12 Q80 158 30 164z`, '#2b2228'))
    .concat(K.fp(`M69 147 h22 v17 h-22z`, '#ffc21a'), `<rect x="74" y="151.5" width="12" height="8" fill="#2b2228"/>`)
    // the waving arm: sleeve, fur cuff, mitten
    .concat(K.fp(`M112 132 Q128 120 134 100 l14 6 Q142 132 122 146z`, RED))
    .concat(K.fp(fuzz(141, 101, 10, 6, 10, 1.4, 31), CREAM))
    .concat(K.fp(ell(143, 86, 9, 11), '#29ad1d'), K.fp(ell(134, 88, 3.6, 5.5), '#29ad1d'))
    // beard (a cloud), the face window, cheeks
    .concat(K.fp(fuzz(80, 104, 40, 36, 18, 3, 77), CREAM))
    .concat(K.fp(ell(80, 86, 25, 18), SKIN))
    .concat(`<ellipse cx="62" cy="94" rx="6" ry="4" fill="${BLUSH}" opacity=".7"/><ellipse cx="98" cy="94" rx="6" ry="4" fill="${BLUSH}" opacity=".7"/>`)
    // jolly eyes (closed, smiling), fluffy brows
    .concat([-1, 1].map((s) => `<path d="M${80 + s * 10 - 5} ${88} q5 -6 10 0" stroke="${INK}" stroke-width="2.8" fill="none" stroke-linecap="round"/>`).join(''))
    .concat(K.fp(fuzz(69, 79, 7, 2.6, 7, 1, 5), CREAM), K.fp(fuzz(91, 79, 7, 2.6, 7, 1, 6), CREAM))
    // "ho ho": an open smile, then the moustache over it, then the nose
    .concat(`<ellipse cx="80" cy="111" rx="5.5" ry="4.2" fill="#b0283a" stroke="${INK}" stroke-width="1.6"/><ellipse cx="80" cy="113" rx="3" ry="1.6" fill="#ff7d8e"/>`)
    .concat(K.fp(`M80 101 q-8 -6 -18 -2 q-8 4 -6 10 q3 -4 10 -3 q9 1 14 -5z`, CREAM), K.fp(`M80 101 q8 -6 18 -2 q8 4 6 10 q-3 -4 -10 -3 q-9 1 -14 -5z`, CREAM))
    .concat(`<ellipse cx="80" cy="97" rx="6.5" ry="5.2" fill="#ef4b5a" filter="url(#felt)"/><path d="M76.5 95 q1.5 -2 4 -2.4" stroke="#fff" stroke-width="1.6" stroke-linecap="round" fill="none" opacity=".85"/>`)
    // the cap: a floppy tip to the right, a fur cuff, a pom-pom
    .concat(K.fp(`M47 72 C44 34 78 14 104 20 C122 25 132 40 136 56 C126 49 116 47 112 53 C116 60 116 67 114 72 Q80 58 47 72Z`, RED))
    .concat(K.fp(`M104 20 C122 25 132 40 136 56 C128 51 120 49 115 52 C118 40 114 28 104 20Z`, RED_D))
    .concat(K.fp(`M41 80 Q80 62 119 80 Q123 71 119 61 Q80 45 41 61 Q37 71 41 80Z`, CREAM))
    .concat(K.fp(fuzz(136, 58, 10, 10, 16, 1.4, 9), CREAM));
  return `<svg viewBox="0 0 160 180" class="char" xmlns="http://www.w3.org/2000/svg">${expandFelt(out.join(''))}</svg>`;
}
