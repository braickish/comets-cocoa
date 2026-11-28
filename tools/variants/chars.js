// Character style variations (2026-11-28, the user: the character styling isn't right yet; try more variations before
// pushing). A sketch renderer, not the game's art.js: one character drawer with style options, so the variants can sit
// side by side on tools/variants/index.html. The chosen one gets folded into art.js.
const INK = '#1c2421';
let UID = 0;
const hex = (h) => [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16));
const mix = (a, b, t) => '#' + hex(a).map((v, i) => Math.round(v + (hex(b)[i] - v) * t).toString(16).padStart(2, '0')).join('');
function rand(seed) { let s = seed >>> 0 || 1; return () => ((s = (s * 1664525 + 1013904223) >>> 0) / 4294967296); }
const seedOf = (str) => [...String(str)].reduce((h, c) => (h * 31 + c.charCodeAt(0)) >>> 0, 7);

// A point on a shape at angle a (0 = right, y down): an ellipse, or a teardrop narrowing to the top (`drop` 0..1).
const pt = (sh, a, k = 1) => { const s = Math.sin(a), w = sh.drop ? 1 - sh.drop * Math.max(0, -s) * 0.55 : 1, up = sh.drop && s < 0 ? 1 + sh.drop * 0.18 : 1;
  return [sh.cx + Math.cos(a) * sh.rx * w * k, sh.cy + s * sh.ry * up * k]; };
// A tufted outline around the shape (n tufts ~len long); len 0: smooth.
function outline(sh, n, len, seed) {
  if (!len) { let d = ''; for (let i = 0; i <= 48; i++) { const [x, y] = pt(sh, (i / 48) * Math.PI * 2); d += `${i ? 'L' : 'M'}${x.toFixed(1)} ${y.toFixed(1)} `; } return d + 'Z'; }
  const r = rand(seed), step = (Math.PI * 2) / n, R = Math.max(sh.rx, sh.ry);
  let [x, y] = pt(sh, 0), d = `M${x.toFixed(1)} ${y.toFixed(1)}`;
  for (let i = 0; i < n; i++) {
    const a = step * i, b = a + step, out = 1 + (len * (0.6 + r() * 0.7)) / R;
    const [tx, ty] = pt(sh, a + step * (0.35 + r() * 0.5), out), [bx, by] = pt(sh, b), [c1x, c1y] = pt(sh, a + step * 0.15, 1 + (out - 1) * 0.35), [c2x, c2y] = pt(sh, b - step * 0.1, 1 + (out - 1) * 0.1);
    d += ` Q${c1x.toFixed(1)} ${c1y.toFixed(1)} ${tx.toFixed(1)} ${ty.toFixed(1)} Q${c2x.toFixed(1)} ${c2y.toFixed(1)} ${bx.toFixed(1)} ${by.toFixed(1)}`;
  }
  return d + 'Z';
}

// The style kit for one drawing: gradients, clips and filters with ids unique to it.
function kit(o) {
  const id = 'v' + ++UID, defs = [];
  const add = (s) => { defs.push(s); return `${id}x${defs.length}`; };
  // (lit from the top left: light there, the colour itself over most of it, a little darker only toward the far edge;
  // `pale`: thin or light parts, trims and pom-poms, barely darkened, or they go grey)
  const grad = (base, pale = false) => {
    if (o.shading === 'flat') return base;
    const hi = o.shading === 'soft' ? 0.3 : 0.4, lo = (o.shading === 'soft' ? 0.18 : 0.26) * (pale ? 0.35 : 1);
    const g = add(''); defs[defs.length - 1] = `<radialGradient id="${g}" cx=".38" cy=".26" r="1"><stop offset="0" stop-color="${mix(base, '#fff', hi)}"/><stop offset=".55" stop-color="${base}"/><stop offset="1" stop-color="${mix(base, '#000', lo)}"/></radialGradient>`;
    return `url(#${g})`;
  };
  const glowF = o.glow ? add('') : null; if (glowF) defs[defs.length - 1] = `<filter id="${glowF}" x="-30%" y="-30%" width="160%" height="160%"><feGaussianBlur stdDeviation="${o.glow}"/></filter>`;
  // A part: its outline d, base colour; fur strands inside if furry.
  const part = (d, base, { furry = false, seed = 1, box = null, pale = false } = {}) => {
    let s = '';
    if (o.glow && furry) s += `<path d="${d}" fill="none" stroke="${mix(base, '#fff', 0.55)}" stroke-width="5" opacity=".75" filter="url(#${glowF})"/>`;
    s += `<path d="${d}" fill="${grad(base, pale)}"/>`;
    const c = add(''); defs[defs.length - 1] = `<clipPath id="${c}"><path d="${d}"/></clipPath>`;
    if (furry && o.strands && box) {
      const r = rand(seed + 99); let st = '';
      for (let i = 0; i < o.strands; i++) {
        const x = box[0] + r() * (box[2] - box[0]), y = box[1] + r() * (box[3] - box[1]), a = Math.PI / 2 + (x - (box[0] + box[2]) / 2) / 60 + (r() - 0.5) * 0.8, L = 3 + r() * 4;
        st += `<path d="M${x.toFixed(1)} ${y.toFixed(1)} q${(Math.cos(a) * L * 0.5 + 1).toFixed(1)} ${(Math.sin(a) * L * 0.5).toFixed(1)} ${(Math.cos(a) * L).toFixed(1)} ${(Math.sin(a) * L).toFixed(1)}" stroke="${i % 3 ? mix(base, '#fff', 0.35) : mix(base, '#000', 0.35)}" stroke-width=".9" opacity=".55" fill="none" stroke-linecap="round"/>`;
      }
      s += `<g clip-path="url(#${c})">${st}</g>`;
    }
    if (o.rim) s += `<g clip-path="url(#${c})"><path d="${d}" fill="none" stroke="${mix(base, '#fff', 0.7)}" stroke-width="3" opacity=".6" transform="translate(2 2.4)"/></g>`;
    if (o.line !== 'none') s += `<path d="${d}" fill="none" stroke="${o.line === 'ink' ? INK : mix(base, '#000', 0.55)}" stroke-width="${o.lineW ?? 1.8}" stroke-linejoin="round"/>`;
    return s;
  };
  const ball = (cx, cy, rx, ry, base) => `<ellipse cx="${cx}" cy="${cy}" rx="${rx}" ry="${ry}" fill="${o.shading === 'flat' ? base : grad(base)}"${o.line !== 'none' ? ` stroke="${o.line === 'ink' ? INK : mix(base, '#000', 0.55)}" stroke-width="1.5"` : ''}/><ellipse cx="${cx - rx * 0.3}" cy="${cy - ry * 0.35}" rx="${rx * 0.3}" ry="${ry * 0.2}" fill="#fff" opacity=".6"/>`;
  return { part, ball, grad, defs: () => `<defs>${defs.join('')}</defs>` };
}

function eyes(K, o, cx, cy, gap, r, mood, skin, iris) {
  const L = cx - gap, Rx = cx + gap, line = o.line === 'none' ? mix(skin, '#000', 0.5) : INK;
  if (mood === 'yay') return `<path d="M${L - r} ${cy + 2} q${r} ${-r * 1.6} ${2 * r} 0 M${Rx - r} ${cy + 2} q${r} ${-r * 1.6} ${2 * r} 0" stroke="${INK}" stroke-width="3" fill="none" stroke-linecap="round"/>`;
  const look = { happy: [0.6, 0.6], waiting: [-r * 0.3, 0.6], grumpy: [0, r * 0.2], yuck: [1, 0.4] }[mood] || [0, 1];
  const lids = { happy: [0.3, 0.3], waiting: [0.85, 0.85], grumpy: [1.1, 0.5], yuck: [1.15, 1.15] }[mood] || [0.3, 0.3];
  let out = '';
  for (const [x, side] of [[L, -1], [Rx, 1]]) {
    const px = x + look[0], py = cy + look[1], ir = r * (o.iris ?? 0.58);
    const white = o.shading === 'flat' ? '#fff' : `url(#${o._eyeW})`, irisF = o.shading === 'flat' ? iris : `url(#${o._iris})`;
    out += `<ellipse cx="${x}" cy="${cy}" rx="${r}" ry="${r * 1.1}" fill="${white}" stroke="${line}" stroke-width="1.8"/>`;
    out += `<circle cx="${px}" cy="${py}" r="${ir}" fill="${irisF}"/><circle cx="${px}" cy="${py}" r="${ir * 0.5}" fill="#0d1110"/>`;
    out += `<ellipse cx="${px - ir * 0.35}" cy="${py - ir * 0.4}" rx="${ir * 0.32}" ry="${ir * 0.26}" fill="#fff"/><circle cx="${px + ir * 0.35}" cy="${py + ir * 0.35}" r="${ir * 0.12}" fill="#fff" opacity=".8"/>`;
    const [inner, outer] = lids, [yl, yr] = side < 0 ? [outer, inner] : [inner, outer];
    const p = (sd, dd) => { const y = cy - r + dd * r, dx = Math.sqrt(Math.max(0, r * r - (y - cy) ** 2)); return [x + sd * dx, y]; };
    const [lx, ly] = p(-1, yl), [rx2, ry2] = p(1, yr);
    out += `<path d="M${lx} ${ly} A${r} ${r * 1.1} 0 ${(yl + yr) / 2 > 1 ? 1 : 0} 1 ${rx2} ${ry2} Z" fill="${skin}"/><path d="M${lx - 1} ${ly} L${rx2 + 1} ${ry2}" stroke="${line}" stroke-width="1.8" stroke-linecap="round"/>`;
  }
  const brow = (x, side, y0, tilt) => { const w = r * 1.25, ix = x - side * w * 0.2, ox = x + side * w;
    return `<path d="M${ix} ${y0 + tilt} Q${(ix + ox) / 2} ${y0 - 4} ${ox} ${y0 - tilt * 0.4} L${ox} ${y0 - tilt * 0.4 + 2.2} Q${(ix + ox) / 2} ${y0 - 0.5} ${ix} ${y0 + tilt + 3.6}Z" fill="${o.browCol || INK}"/>`; };
  const by = cy - r * 1.1 - 4, tilt = { grumpy: 6, waiting: -3, yuck: 2, happy: -1 }[mood] ?? 0;
  return out + brow(L, -1, by + (mood === 'grumpy' ? 3 : 0), tilt) + brow(Rx, 1, by - (mood === 'waiting' ? 3 : 0), tilt);
}
function mouth(cx, my, mood, w) {
  return { happy: `<path d="M${cx - w} ${my} q${w} ${w * 0.9} ${2 * w} -1" stroke="${INK}" stroke-width="2.2" fill="none" stroke-linecap="round"/>`,
    yay: `<path d="M${cx - w - 2} ${my - 2} q${w + 2} ${w * 1.6} ${2 * w + 4} 0 z" fill="#7a0e1c" stroke="${INK}" stroke-width="1.6"/><path d="M${cx - w * 0.5} ${my + w * 0.55} q${w * 0.5} ${-w * 0.35} ${w} 0" fill="#f4677a"/>`,
    waiting: `<path d="M${cx - w * 0.7} ${my + 2} h${w * 1.4}" stroke="${INK}" stroke-width="2.2" stroke-linecap="round"/>`,
    grumpy: `<path d="M${cx - w} ${my + 4} q${w} ${-w * 0.9} ${2 * w} 1" stroke="${INK}" stroke-width="2.4" fill="none" stroke-linecap="round"/>`,
    yuck: `<path d="M${cx - w} ${my + 2} q${w * 0.5} -4 ${w} 0 q${w * 0.5} 4 ${w} 0" stroke="${INK}" stroke-width="2.2" fill="none" stroke-linecap="round"/>` }[mood] || '';
}
const IRISES = ['#58b947', '#1fa8a0', '#d9952a', '#3f8fe0', '#8c62d6'];
function eyeDefs(K, o, iris) { if (o.shading === 'flat') return '';
  o._eyeW = 'ew' + ++UID; o._iris = 'ei' + UID;
  return `<radialGradient id="${o._eyeW}" cx=".45" cy=".35" r=".75"><stop offset=".5" stop-color="#fff"/><stop offset="1" stop-color="#b8c4c9"/></radialGradient><radialGradient id="${o._iris}" cx=".5" cy=".65" r=".6"><stop offset="0" stop-color="${mix(iris, '#fff', 0.5)}"/><stop offset=".55" stop-color="${iris}"/><stop offset="1" stop-color="${mix(iris, '#000', 0.55)}"/></radialGradient>`; }

export function elf(c, mood, o) {
  const K = kit(o), sd = seedOf(c.name), iris = IRISES[sd % 5], CREAM = '#f6f3d8', big = o.prop === 'big';
  const head = big ? { cx: 60, cy: 74, rx: 29, ry: 32, drop: 0.25 } : { cx: 60, cy: 85, rx: 25, ry: 28 };
  const eD = eyeDefs(K, o, iris);
  const body = big ? `M44 160 q0 -24 8 -34 q8 -5 16 0 q8 10 8 34z` : `M30 160 q0 -30 13 -42 q17 -9 34 0 q13 12 13 42 z`;
  const hy = head.cy - head.ry * (big ? 1.05 : 0.8);
  const hat = `M${60 - head.rx - 2} ${hy + 4} q4 -28 22 -44 q14 -12 24 -6 q10 6 4 16 q-6 8 -2 14 q4 6 12 4 q-4 10 -14 6 q-8 -4 -6 -14 q2 -8 -4 -10 q-8 -2 -14 10 q-6 12 -6 26 z`;
  const earY = head.cy + 2, ears = `M${60 - head.rx + 2} ${earY} q-24 -8 -34 -30 q22 4 38 18 z M${60 + head.rx - 2} ${earY} q24 -8 34 -30 q-22 4 -38 18 z`;
  const er = big ? 10.5 : 9, ey = head.cy - (big ? 2 : 4);
  const inner = `
    ${K.part(body, c.outfit)}
    ${big ? `<rect x="55" y="${head.cy + head.ry - 6}" width="10" height="24" fill="${mix(c.skin, '#000', 0.15)}"/>` : ''}
    ${K.part(outline({ cx: 60, cy: big ? 126 : 116, rx: big ? 13 : 21, ry: 6 }, 12, o.tuft ? 4 : 2, sd + 3), CREAM, { pale: true, furry: true, seed: sd + 3, box: [36, 108, 84, 124] })}
    ${K.part(ears, c.skin)}
    ${K.part(outline({ cx: 60, cy: hy + 8, rx: head.rx + 3, ry: 14 }, 16, o.tuft ? 6 : 3, sd), c.hair, { furry: true, seed: sd, box: [28, hy - 8, 92, hy + 24] })}
    ${K.part(outline(head, 0, 0, 0), c.skin)}
    ${mood === 'grumpy' ? `<ellipse cx="60" cy="${head.cy + 4}" rx="${head.rx - 2}" ry="${head.ry - 8}" fill="#ff2c36" opacity=".2"/>` : ''}
    ${eyes(K, o, 60, ey, big ? 12 : 11, er, mood, c.skin, iris)}
    ${K.ball(60, ey + er + 6, big ? 3.6 : 4.2, big ? 3 : 3.4, mix(c.skin, '#c0503a', 0.35))}
    <circle cx="${60 - head.rx * 0.72}" cy="${ey + er + 7}" r="5" fill="#ff5a6a" opacity="${mood === 'grumpy' ? 0 : 0.3}"/><circle cx="${60 + head.rx * 0.72}" cy="${ey + er + 7}" r="5" fill="#ff5a6a" opacity="${mood === 'grumpy' ? 0 : 0.3}"/>
    ${mouth(60, ey + er + 15, mood, big ? 6 : 7)}
    ${K.part(hat, c.hat)}
    ${K.part(outline({ cx: 60, cy: hy + 2, rx: head.rx + 5, ry: 6.5 }, 16, o.tuft ? 4.5 : 2.5, sd + 1), CREAM, { pale: true, furry: true, seed: sd + 1, box: [26, hy - 6, 94, hy + 10] })}
    ${K.part(outline({ cx: 97, cy: hy - 18, rx: 6, ry: 6 }, 9, o.tuft ? 3.5 : 2, sd + 2), CREAM, { pale: true, furry: true, seed: sd + 2, box: [90, hy - 25, 104, hy - 11] })}`;
  return `<svg viewBox="0 0 120 160" xmlns="http://www.w3.org/2000/svg">${K.defs().replace('</defs>', eD + '</defs>')}${inner}</svg>`;
}

export function reindeer(c, mood, o) {
  const K = kit(o), sd = seedOf(c.name), iris = IRISES[(sd >>> 3) % 5], MUZ = '#f6e2c2', big = o.prop === 'big';
  const head = big ? { cx: 60, cy: 72, rx: 31, ry: 34, drop: 0.35 } : { cx: 60, cy: 74, rx: 27, ry: 34 };
  const eD = eyeDefs(K, o, iris), T = o.tuft ? 4.5 : 2.2, N = o.tuft ? 24 : 40;
  const antler = (dir) => { const x = 60 + dir * 15, y = head.cy - head.ry + 8;
    const d = `M${x} ${y} q${dir * 4} -14 ${dir * 2} -26 q${dir * -2} -10 ${dir * 6} -14 M${x + dir * 2} ${y - 14} q${dir * 10} -2 ${dir * 18} -12 q${dir * 4} -6 ${dir * 2} -10 M${x + dir * 3} ${y - 24} q${dir * -8} -4 ${dir * -8} -12`;
    return (o.line !== 'none' ? `<path d="${d}" stroke="${o.line === 'ink' ? INK : '#6b4a20'}" stroke-width="8.5" fill="none" stroke-linecap="round"/>` : '') + `<path d="${d}" stroke="#e8c486" stroke-width="5.5" fill="none" stroke-linecap="round"/>` + (o.shading !== 'flat' ? `<path d="${d}" stroke="#fff6dc" stroke-width="1.6" fill="none" stroke-linecap="round" opacity=".8" transform="translate(-1 -1)"/>` : ''); };
  const ey = head.cy - (big ? 3 : 8), er = big ? 11 : 9.5;
  const body = big ? { cx: 60, cy: 162, rx: 22, ry: 34 } : { cx: 60, cy: 156, rx: 34, ry: 34 };
  const sy = big ? 124 : 118, sw = big ? 18 : 27;
  const inner = `
    ${antler(-1)}${antler(1)}
    ${K.part(outline(body, N - 4, T, sd + 1), c.fur, { furry: true, seed: sd + 1, box: [20, 120, 100, 160] })}
    ${K.part(`M${60 - sw} ${sy} q${sw} 12 ${2 * sw} 0 l3 14 q${-sw - 3} 14 ${-2 * sw - 6} 0 z`, '#e8213b')}
    <path d="M${60 - sw * 0.6} ${sy + 3} v15 M${60 - sw * 0.15} ${sy + 6} v15 M${60 + sw * 0.3} ${sy + 6} v15 M${60 + sw * 0.75} ${sy + 3} v15 M${60 - sw - 1} ${sy + 7} q${sw + 1} 12 ${2 * sw + 2} 0" stroke="#5a0614" stroke-width="4" opacity=".35" fill="none"/>
    ${K.part(outline({ cx: 60 - head.rx - 5, cy: ey - 2, rx: 16, ry: 7 }, 9, T * 0.7, sd + 4), c.fur, { furry: true, seed: sd + 4, box: [20, ey - 10, 50, ey + 6] })}
    ${K.part(outline({ cx: 60 + head.rx + 5, cy: ey - 2, rx: 16, ry: 7 }, 9, T * 0.7, sd + 6), c.fur, { furry: true, seed: sd + 6, box: [70, ey - 10, 100, ey + 6] })}
    <ellipse cx="${60 - head.rx - 6}" cy="${ey - 2}" rx="9" ry="2.6" fill="#ffb7a8" opacity=".7"/><ellipse cx="${60 + head.rx + 6}" cy="${ey - 2}" rx="9" ry="2.6" fill="#ffb7a8" opacity=".7"/>
    ${K.part(outline(head, N, T, sd), c.fur, { furry: true, seed: sd, box: [head.cx - head.rx, head.cy - head.ry * 1.2, head.cx + head.rx, head.cy + head.ry] })}
    ${K.part(`M${57} ${head.cy - head.ry * (big ? 1.2 : 1) + 4} q-3 -10 4 -18 q5 -5 10 -3 q-6 1 -7 6 q-1 6 4 12z`, c.fur, { furry: true, seed: sd + 9, box: [50, head.cy - head.ry - 22, 70, head.cy - head.ry + 6] })}
    ${mood === 'grumpy' ? `<ellipse cx="60" cy="${head.cy + 2}" rx="${head.rx - 4}" ry="${head.ry - 10}" fill="#ff2c36" opacity=".18"/>` : ''}
    ${eyes(K, o, 60, ey, big ? 13 : 12, er, mood, c.fur, iris)}
    ${K.part(outline({ cx: 60, cy: head.cy + head.ry * 0.62, rx: big ? 14 : 17, ry: big ? 11 : 13 }, 14, T * 0.5, sd + 5), MUZ, { pale: true, furry: true, seed: sd + 5, box: [40, head.cy + 8, 80, head.cy + head.ry] })}
    ${K.ball(60, head.cy + head.ry * 0.47, big ? 6.5 : 8, big ? 5 : 6, c.nose)}
    ${mouth(60, head.cy + head.ry * 0.8, mood, big ? 6 : 7)}`;
  return `<svg viewBox="0 0 120 160" xmlns="http://www.w3.org/2000/svg">${K.defs().replace('</defs>', eD + '</defs>')}${inner}</svg>`;
}

// The variants.
export const VARIANTS = [
  { key: 'A', name: 'Now (flat, ink, spiky fur)', o: { shading: 'flat', line: 'ink', tuft: true, strands: 0 } },
  { key: 'B', name: 'Soft 3D: shaded, tinted lines, rim light', o: { shading: 'soft', line: 'tint', lineW: 1.6, rim: true, tuft: false, strands: 40 } },
  { key: 'C', name: 'Rendered: no lines, deep shading, glowing fuzz', o: { shading: 'deep', line: 'none', rim: true, glow: 1.6, tuft: true, strands: 70, browCol: '#2a2420' } },
  { key: 'D', name: 'Rendered, big-head lanky (closer to the sample)', o: { shading: 'deep', line: 'none', rim: true, glow: 1.6, tuft: true, strands: 70, prop: 'big', iris: 0.62, browCol: '#2a2420' } },
  { key: 'E', name: 'Big-head, soft 3D with thin ink lines', o: { shading: 'soft', line: 'ink', lineW: 1.3, rim: true, tuft: false, strands: 50, prop: 'big', iris: 0.62 } },
];
