// All drawing: SVG strings built in code (no image files).
import { FLAVORS, SAUCES, FILL_OK } from './data.js';
import { feltGroup } from './felt.js';

const svg = (vb, inner, cls = '') => `<svg viewBox="${vb}" class="${cls}" xmlns="http://www.w3.org/2000/svg">${inner}</svg>`;
const INK = '#1c2421'; // (near-black ink outlines, 2026-11-28 restyle)
// Felt (2026-11-28, the user: felt beyond the characters): soft things (toppings, candy) are felt, through the page's
// shared #felt filter (index.html): their ink outlines dropped, the felt grain and a soft shadow instead. Hard and shiny
// things (glass, brass, the pot, coins) stay smooth.
const FELT_INK = new RegExp(` stroke="${INK}"( stroke-width="[\\d.]+")?`, 'g');
export const felt = (s) => feltGroup(s.replace(FELT_INK, ''));
const flavorColor = (id) => (id === 'mixed' ? '#a26e47' : FLAVORS.find((f) => f.id === id)?.color ?? '#823910');
const sauceColor = (id) => SAUCES.find((s) => s.id === id)?.color ?? '#dc0426';

// ---------- The customers ----------
// Elves and reindeer live in characters.js (felt, 2026-11-28).
export { elf, reindeer, santa } from './characters.js';

// ---------- Cocoa mug (glass, so you can see how full it is) ----------
const MUG = {
  small: { x: 58, w: 80, top: 92, bot: 182 },
  big: { x: 46, w: 104, top: 58, bot: 182 },
};
// bare: just the shapes, in a 200 x 200 space, for placing inside a scene.
export function mug(item, { showLine = true, bare = false } = {}) {
  if (!item && bare) return '';
  if (!item) return svg('0 0 200 200', `<ellipse cx="100" cy="186" rx="70" ry="8" fill="#000" opacity=".12"/>
    <text x="100" y="110" text-anchor="middle" class="hint-text">pick a mug</text>`);
  const m = MUG[item.size];
  const inner = { x: m.x + 6, w: m.w - 12, top: m.top + 6, bot: m.bot - 8 };
  const h = inner.bot - inner.top;
  const level = Math.min(1, item.fill);
  const surf = inner.bot - h * level;
  const col = flavorColor(item.flavor);
  const cx = m.x + m.w / 2;
  let out = `<ellipse cx="${cx}" cy="${m.bot + 4}" rx="${m.w * 0.62}" ry="7" fill="#000" opacity=".12"/>`;
  // Handle.
  out += `<path d="M${m.x + m.w - 2} ${m.top + 20} q34 0 34 ${(m.bot - m.top) * 0.35} q0 ${(m.bot - m.top) * 0.3} -34 ${(m.bot - m.top) * 0.35}" fill="none" stroke="${INK}" stroke-width="14" stroke-linecap="round"/><path d="M${m.x + m.w - 2} ${m.top + 20} q34 0 34 ${(m.bot - m.top) * 0.35} q0 ${(m.bot - m.top) * 0.3} -34 ${(m.bot - m.top) * 0.35}" fill="none" stroke="#e10c2c" stroke-width="9.5" stroke-linecap="round"/>`;
  // Cocoa.
  if (item.fill > 0) {
    out += `<rect x="${inner.x}" y="${surf}" width="${inner.w}" height="${inner.bot - surf}" rx="6" fill="${col}"/>`;
    out += `<ellipse cx="${cx}" cy="${surf}" rx="${inner.w / 2}" ry="4" fill="${col}" stroke="#fff" stroke-opacity=".25"/>`;
  }
  // Glass.
  out += `<rect x="${m.x}" y="${m.top}" width="${m.w}" height="${m.bot - m.top}" rx="12" fill="#e8f6ff" fill-opacity=".14" stroke="${INK}" stroke-width="2.6"/>`;
  out += `<path d="M${m.x + 10} ${m.top + 14} v${(m.bot - m.top) * 0.6}" stroke="#fff" stroke-width="5" stroke-linecap="round" opacity=".6"/>`;
  // The fill line: fill to here.
  if (showLine && !item.spilled) {
    const okY = inner.bot - h * FILL_OK, fullY = inner.top;
    out += `<rect x="${m.x + 2}" y="${fullY}" width="${m.w - 4}" height="${okY - fullY}" fill="#99f17a" opacity="${item.fill > 0.02 ? 0.12 : 0.2}"/>`;
    out += `<path d="M${m.x + 2} ${okY} h${m.w - 4}" stroke="#29ad1d" stroke-width="2.5" stroke-dasharray="6 5"/>`;
  }
  // Spilled: running down the sides into a puddle.
  if (item.spilled) {
    out += `<path d="M${m.x - 2} ${m.top} q-6 30 -2 60 q4 20 -2 ${m.bot - m.top - 70} M${m.x + m.w + 2} ${m.top} q6 40 2 ${m.bot - m.top - 10}" stroke="${col}" stroke-width="9" fill="none" stroke-linecap="round"/>`;
    out += `<ellipse cx="${cx}" cy="${m.bot + 5}" rx="${m.w * 0.75}" ry="9" fill="${col}"/>`;
  }
  // Toppings sit on top of the cocoa (or the cream).
  const t = item.toppings, before = out.length; // (the toppings, from here, are felt)
  let top = surf, creamAt = null; // (creamAt: the cream's base, half width and height, when there's cream for the rest to sit on)
  if (t.cane) out += cane(m.x + m.w - 22, surf, m.top);
  if (t.cream) {
    // (a piped swirl of whipped cream (the user, 2026-11-28: more realistic on the cocoa; it was a row of bubbles): three
    // stacked tiers, each narrower, with the swirl's grooves wrapping round them, shading to the lower right, a highlight
    // upper left, and a soft curled peak; a full mug's spills a little over the rim, a part-full one's sits in the glass)
    const full = surf <= m.top + 6, cy = full ? m.top + 8 : surf + 2;
    const W = inner.w / 2 + (full ? 5 : -1), H = Math.min(W * 1.15, cy - 6);
    const CR = '#fffaf2', SH = '#efe5d2', GR = '#e2d6bf';
    const tier = (w, yb, yt) => `M${cx - w} ${yb} C${cx - w - 4} ${yb - (yb - yt) * 0.55} ${cx - w * 0.55} ${yt} ${cx} ${yt} C${cx + w * 0.55} ${yt} ${cx + w + 4} ${yb - (yb - yt) * 0.55} ${cx + w} ${yb} C${cx + w * 0.5} ${yb + 6} ${cx - w * 0.5} ${yb + 6} ${cx - w} ${yb}Z`;
    const tiers = [[W, cy, cy - H * 0.42], [W * 0.74, cy - H * 0.3, cy - H * 0.7], [W * 0.46, cy - H * 0.6, cy - H * 0.94]];
    let c = '';
    for (const [w, yb, yt] of tiers) {
      const h = yb - yt;
      c += `<path d="${tier(w, yb, yt)}" fill="${CR}"/>`;
      c += `<path d="M${cx + w * 0.15} ${yb + 4} C${cx + w * 0.8} ${yb + 3} ${cx + w + 2} ${yb - h * 0.4} ${cx + w * 0.55} ${yt + h * 0.25} C${cx + w * 0.75} ${yb - h * 0.35} ${cx + w * 0.6} ${yb - 2} ${cx + w * 0.15} ${yb + 4}Z" fill="${SH}"/>`; // (shade, lower right)
      c += `<path d="M${cx - w * 0.85} ${yb - h * 0.15} Q${cx - w * 0.1} ${yb - h * 0.05} ${cx + w * 0.75} ${yt + h * 0.35}" stroke="${GR}" stroke-width="2.2" fill="none" stroke-linecap="round"/>`; // (the swirl's groove)
      c += `<path d="M${cx - w * 0.7} ${yt + h * 0.55} Q${cx - w * 0.55} ${yt + h * 0.12} ${cx - w * 0.12} ${yt + h * 0.06}" stroke="#ffffff" stroke-width="2.6" fill="none" stroke-linecap="round" opacity=".9"/>`; // (highlight)
    }
    const py = cy - H * 0.94; // (the curled peak)
    c += `<path d="M${cx - 6} ${py + 4} C${cx - 5} ${py - 7} ${cx + 4} ${py - 12} ${cx + 9} ${py - 9} C${cx + 3} ${py - 7} ${cx + 3} ${py - 1} ${cx + 6} ${py + 4}Z" fill="${CR}"/>`;
    c += `<path d="M${cx - 3} ${py} C${cx - 2} ${py - 6} ${cx + 3} ${py - 9} ${cx + 7} ${py - 8.5}" stroke="${GR}" stroke-width="1.6" fill="none" stroke-linecap="round"/>`;
    out += c;
    top = cy - H * 0.38; // (other toppings sit on the bottom tier's shoulder)
    creamAt = { cy, W, H };
  }
  const n = t.mallows;
  for (let i = 0; i < n; i++) {
    let x = cx - (n - 1) * 9 + i * 18 + (i % 2 ? 2 : -2), y = top - 6 - (i % 2) * 7;
    if (creamAt) { const { cy: b, W: w, H: h } = creamAt, side = i % 2 ? 1 : -1, k = Math.floor(i / 2); // (tucked into the cream, either side)
      x = cx + side * w * (0.62 - k * 0.22); y = b - h * (0.22 + k * 0.2); }
    out += `<rect x="${x - 7}" y="${y - 6}" width="14" height="12" rx="4" fill="#fff" stroke="#d8ccb4" stroke-width="1.4" transform="rotate(${(i * 23) % 30 - 15} ${x} ${y})"/>`;
  }
  if (t.sprinkles) {
    const cols = ['#ff3147', '#29ad1d', '#ffcd34', '#2372d9', '#ffa2bd'];
    for (let i = 0; i < 16; i++) {
      let x = inner.x + 6 + ((i * 37) % (inner.w - 12)), y = top - 2 - ((i * 13) % 12);
      if (creamAt) { const { cy: b, W: w, H: h } = creamAt, fy = ((i * 13) % 16) / 16, tw = w * (1 - fy * 0.62); // (over the swirl, inside its outline)
        y = b - 4 - fy * h * 0.82; x = cx - tw * 0.8 + ((i * 37) % 100) / 100 * tw * 1.5; }
      out += `<rect x="${x}" y="${y}" width="6" height="2.4" rx="1.2" fill="${cols[i % 5]}" transform="rotate(${(i * 47) % 180} ${x + 3} ${y + 1})"/>`;
    }
  }
  if (t.drizzle && creamAt) { // (over the cream: chocolate draped round each tier of the swirl, and a couple of drips)
    const { cy: b, W: w, H: h } = creamAt;
    const rows = [[w * 0.95, b - h * 0.08], [w * 0.7, b - h * 0.38], [w * 0.44, b - h * 0.66]];
    for (const [rw, y] of rows) out += `<path d="M${cx - rw} ${y - 3} Q${cx} ${y + rw * 0.28} ${cx + rw} ${y - 5}" stroke="#682a06" stroke-width="3.4" fill="none" stroke-linecap="round"/>`;
    out += `<path d="M${cx - w * 0.45} ${b - h * 0.08 + w * 0.08} q-1 6 1 9 M${cx + w * 0.3} ${b - h * 0.38 + w * 0.1} q1 5 -1 8" stroke="#682a06" stroke-width="3" fill="none" stroke-linecap="round"/>`;
  } else if (t.drizzle) {
    let d = `M${inner.x + 4} ${top + 2}`;
    const steps = 8, sw = (inner.w - 8) / steps;
    for (let i = 1; i <= steps; i++) d += ` L${inner.x + 4 + i * sw} ${top + 2 - (i % 2) * 10}`;
    out += `<path d="${d}" stroke="#682a06" stroke-width="4" fill="none" stroke-linecap="round" stroke-linejoin="round"/>`;
  }
  if (t.cookie) out += gingerbread(m.x - 6, m.top - 14, 0.9);
  out = out.slice(0, before) + felt(out.slice(before));
  return bare ? out : svg('0 0 200 200', out);
}
function cane(x, bottom, top) {
  const y0 = Math.min(bottom, top + 40) + 10;
  const len = y0 - (top - 34);
  return `<g><path d="M${x} ${y0} v${-len} q0 -16 -14 -16 q-12 0 -12 12" stroke="#cbbfa8" stroke-width="11.5" fill="none" stroke-linecap="round"/>
    <path d="M${x} ${y0} v${-len} q0 -16 -14 -16 q-12 0 -12 12" stroke="#fff" stroke-width="9" fill="none" stroke-linecap="round"/>
    <path d="M${x} ${y0} v${-len} q0 -16 -14 -16 q-12 0 -12 12" stroke="#fd0c2b" stroke-width="9" fill="none" stroke-linecap="butt" stroke-dasharray="6 6"/>
    <path d="M${x} ${y0} v${-len} q0 -16 -14 -16 q-12 0 -12 12" stroke="${INK}" stroke-width="1.2" fill="none" opacity=".4" transform="translate(4.5 0)"/></g>`;
}
function gingerbread(x, y, s) {
  return `<g transform="translate(${x} ${y}) scale(${s})">
    <path d="M29 13 a9 9 0 1 1 -18 0 a9 9 0 1 1 18 0 M10 20 h20 l12 8 l-4 6 l-8 -4 v10 l8 14 l-6 4 l-10 -12 l-6 0 l-10 12 l-6 -4 l8 -14 v-10 l-8 4 l-4 -6 z" fill="#de7723" stroke="${INK}" stroke-width="2" stroke-linejoin="round"/>
    <circle cx="17" cy="12" r="1.5" fill="${INK}"/><circle cx="23" cy="12" r="1.5" fill="${INK}"/>
    <path d="M16 16 q4 3 8 0" stroke="#fff" stroke-width="1.5" fill="none"/>
    <circle cx="20" cy="26" r="1.8" fill="#ff3147"/><circle cx="20" cy="33" r="1.8" fill="#29ad1d"/></g>`;
}

// ---------- Pasta ----------
const NOODLE_COLOR = { crunchy: '#ffedb1', perfect: '#ffcb5a', mushy: '#e9deaa' };
function noodles(type, cook, cx, cy, w) {
  const col = NOODLE_COLOR[cook] || NOODLE_COLOR.perfect;
  let out = '';
  if (type === 'spaghetti') {
    for (let i = 0; i < 9; i++) {
      const x = cx - w / 2 + 10 + (i * (w - 20)) / 8, y = cy - 6 + (i % 3) * 5;
      const wig = cook === 'crunchy' ? 0 : cook === 'mushy' ? 3 : 9;
      out += `<path d="M${x - 22} ${y} q11 ${-wig} 22 0 q11 ${wig} 22 0" stroke="${INK}" stroke-width="7" fill="none" stroke-linecap="round"/>`;
      out += `<path d="M${x - 22} ${y} q11 ${-wig} 22 0 q11 ${wig} 22 0" stroke="${col}" stroke-width="4.5" fill="none" stroke-linecap="round"/>`;
    }
  } else {
    const pos = [[-40, 2], [-20, -6], [0, 4], [20, -5], [40, 3], [-30, -14], [10, -14], [30, -15], [-8, -22], [-48, -6], [48, -8]];
    for (const [dx, dy] of pos) {
      const x = cx + (dx * w) / 120, y = cy + dy;
      if (type === 'bowties') out += `<path d="M${x - 9} ${y - 6} l9 6 l9 -6 v12 l-9 -6 l-9 6 z" fill="${col}" stroke="${INK}" stroke-width="1.8" stroke-linejoin="round"/><circle cx="${x}" cy="${y}" r="2.4" fill="${col}" stroke="${INK}" stroke-width="1.2"/>`;
      else out += `<path d="M${x - 9} ${y + 5} q0 -14 9 -14 q9 0 9 14 q-9 -5 -18 0z" fill="${col}" stroke="${INK}" stroke-width="1.8"/><path d="M${x - 4} ${y + 2} l2 -8 M${x} ${y + 1} v-9 M${x + 4} ${y + 2} l-2 -8" stroke="${INK}" stroke-width="1" opacity=".5"/>`;
    }
  }
  if (cook === 'mushy') out += `<ellipse cx="${cx}" cy="${cy + 4}" rx="${w * 0.42}" ry="10" fill="#e1d49e" opacity=".55"/>`;
  return out;
}
const TOP_SPOTS = [[-40, -8], [-14, -20], [16, -16], [40, -6], [-26, 4], [4, 0], [28, 6], [-4, -30], [-46, 6], [46, 10]];
function pastaToppings(t, cx, cy) {
  let out = '';
  let k = 0;
  const spot = () => { const [dx, dy] = TOP_SPOTS[k++ % TOP_SPOTS.length]; return [cx + dx, cy + dy]; };
  if (t.carrot) for (let i = 0; i < 3; i++) { const [x, y] = spot(); out += `<path d="M${x - 8} ${y} q4 -8 8 0 q4 8 8 0 q4 -8 8 0" stroke="#ff9226" stroke-width="4" fill="none" stroke-linecap="round"/>`; }
  if (t.crumbles) for (let i = 0; i < 12; i++) { const x = cx - 48 + ((i * 41) % 96), y = cy - 24 + ((i * 17) % 28); out += `<rect x="${x}" y="${y}" width="5" height="4" fill="${i % 2 ? '#fff' : '#fd0c2b'}" stroke="${INK}" stroke-width=".6" transform="rotate(${i * 31} ${x} ${y})"/>`; }
  if (t.chips) for (let i = 0; i < 8; i++) { const x = cx - 44 + ((i * 29) % 88), y = cy - 20 + ((i * 23) % 26); out += `<path d="M${x} ${y - 6} q5 6 4 8 q-4 3 -8 0 q-1 -2 4 -8z" fill="#552107"/>`; }
  const gumCols = ['#ff3147', '#29ad1d', '#ffcd34', '#9d2bca', '#ffa2bd'];
  for (let i = 0; i < (t.gumdrops || 0); i++) { const [x, y] = spot(); out += `<path d="M${x - 8} ${y + 5} q0 -15 8 -15 q8 0 8 15 z" fill="${gumCols[i % 5]}" stroke="${INK}" stroke-width="1.8"/><circle cx="${x - 3}" cy="${y - 4}" r="1.2" fill="#fff"/><circle cx="${x + 2}" cy="${y}" r="1" fill="#fff"/>`; }
  for (let i = 0; i < (t.peppermints || 0); i++) { const [x, y] = spot(); out += peppermint(x, y, 9); }
  return out;
}
export function peppermint(x, y, r) {
  let out = `<circle cx="${x}" cy="${y}" r="${r}" fill="#fff" stroke="${INK}" stroke-width="1.8"/>`;
  for (let a = 0; a < 6; a += 2) {
    const a0 = (a * Math.PI) / 3, a1 = ((a + 1) * Math.PI) / 3;
    out += `<path d="M${x} ${y} L${x + Math.cos(a0) * r * 0.9} ${y + Math.sin(a0) * r * 0.9} A${r * 0.9} ${r * 0.9} 0 0 1 ${x + Math.cos(a1) * r * 0.9} ${y + Math.sin(a1) * r * 0.9} z" fill="#fd0c2b"/>`;
  }
  return out;
}
export function bowl(item, { bare = false } = {}) {
  if (!item && bare) item = { noodle: null, sauce: null, toppings: {} };
  if (!item) return svg('0 0 200 160', `<ellipse cx="100" cy="150" rx="70" ry="7" fill="#000" opacity=".12"/>
    <text x="100" y="90" text-anchor="middle" class="hint-text">drain noodles here</text>`);
  let out = `<ellipse cx="100" cy="150" rx="74" ry="8" fill="#000" opacity=".12"/>`;
  out += `<path d="M22 86 q6 60 78 60 q72 0 78 -60 z" fill="#fceed0" stroke="${INK}" stroke-width="2.6"/>`;
  out += `<path d="M30 108 q70 26 140 0 l-3 9 q-67 25 -134 0z" fill="#e10c2c"/><path d="M120 92 q42 0 54 -6 q-4 40 -40 54 q22 -22 -14 -48z" fill="#000" opacity=".1"/>`;
  out += `<ellipse cx="100" cy="86" rx="78" ry="16" fill="#f6e9cd" stroke="${INK}" stroke-width="2.6"/>`;
  if (item.noodle) out += noodles(item.noodle, item.cook, 100, 80, 140);
  if (item.sauce) out += `<path d="M58 76 q10 -22 42 -20 q34 -2 44 20 q-8 10 -42 10 q-36 0 -44 -10z" fill="${sauceColor(item.sauce)}" stroke="${INK}" stroke-width="2" opacity=".93"/>`;
  out += felt(pastaToppings(item.toppings, 100, 70));
  return bare ? out : svg('0 0 200 160', out);
}
export function pot(noodle, cook, { bare = false } = {}) {
  let out = `<ellipse cx="100" cy="166" rx="80" ry="9" fill="#000" opacity=".15"/>
    <path d="M86 168 l-6 10 M114 168 l6 10" stroke="#555" stroke-width="5"/>
    <rect x="58" y="164" width="84" height="8" rx="3" fill="#3d3d3d"/>
    <path d="M30 72 h-14 M170 72 h14" stroke="${INK}" stroke-width="9" stroke-linecap="round"/>
    <path d="M30 66 h140 v80 q0 22 -22 22 h-96 q-22 0 -22 -22z" fill="#e5793e" stroke="${INK}" stroke-width="2.6"/>
    <path d="M128 66 h42 v80 q0 22 -22 22 h-16 q16 -10 -4 -102z" fill="#000" opacity=".16"/>
    <rect x="40" y="76" width="9" height="70" rx="4.5" fill="#ffe5ca" opacity=".5"/>
    <path d="M30 98 h140" stroke="#a84113" stroke-width="3" opacity=".5"/>
    <ellipse cx="100" cy="64" rx="74" ry="14" fill="#f38f52" stroke="${INK}" stroke-width="2.6"/>
    <ellipse cx="100" cy="66" rx="64" ry="9" fill="#b2e6f5" stroke="#a84113" stroke-width="1.5"/>`;
  if (noodle) {
    out += `<g class="bubbles">${[40, 70, 100, 125, 150].map((x, i) => `<circle cx="${x}" cy="${60 + (i % 2) * 4}" r="${4 + (i % 3)}" fill="#e9f7ff" stroke="#fff" style="animation-delay:${i * 0.17}s"/>`).join('')}</g>`;
    const col = NOODLE_COLOR[cook] || NOODLE_COLOR.crunchy;
    if (noodle === 'spaghetti') out += `<path d="M78 60 l-8 -34 M90 58 l-2 -38 M104 58 l4 -36 M116 60 l10 -32" stroke="${col}" stroke-width="5" stroke-linecap="round"/>`;
    else out += noodles(noodle, cook, 100, 56, 100);
    out += `<g class="steam"><path d="M70 30 q-8 -10 0 -20 q8 -10 0 -20 M100 24 q-8 -10 0 -20 q8 -10 0 -20 M130 30 q-8 -10 0 -20 q8 -10 0 -20" stroke="#fff" stroke-width="4" fill="none" opacity=".7" stroke-linecap="round"/></g>`;
  }
  return bare ? out : svg('0 -20 200 200', out);
}

// ---------- Ticket and button icons (40 x 40) ----------
const ic = (inner) => svg('0 0 40 40', inner, 'icon');
export const ICONS = {
  small: ic(`<rect x="11" y="16" width="16" height="18" rx="4" fill="#dff3ff" stroke="${INK}" stroke-width="2.4"/><path d="M27 20 q7 0 7 5 q0 5 -7 5" stroke="#f50928" stroke-width="3.4" fill="none"/>`),
  big: ic(`<rect x="7" y="6" width="22" height="30" rx="5" fill="#dff3ff" stroke="${INK}" stroke-width="2.4"/><path d="M29 12 q8 0 8 8 q0 8 -8 8" stroke="#f50928" stroke-width="3.6" fill="none"/>`),
  flavor: (id) => ic(`<path d="M8 14 h24 l-3 20 q-9 4 -18 0 z" fill="${flavorColor(id)}" stroke="${INK}" stroke-width="2.4" stroke-linejoin="round"/>${id === 'peppermint' ? peppermint(20, 10, 6) : ''}${id === 'white' ? '<circle cx="20" cy="24" r="3" fill="#fff" stroke="#e8d6af"/>' : ''}`),
  cream: ic(`<ellipse cx="20" cy="30" rx="15" ry="6.5" fill="#fffaf2"/><ellipse cx="20" cy="23" rx="11.5" ry="6" fill="#fffaf2"/><ellipse cx="20" cy="16" rx="7.5" ry="5" fill="#fffaf2"/><path d="M19 12 q2 -7 6 -6 q-3 1 -3 6z" fill="#fffaf2"/><path d="M10 28 q10 4 20 0 M13 21 q7 3 14 0" stroke="#e6dcc6" stroke-width="1.4" fill="none" stroke-linecap="round"/>`), // (inside its box: it ran off the right side)
  mallows: ic(`<rect x="5" y="16" width="14" height="13" rx="4" fill="#fff" stroke="${INK}" stroke-width="2"/><rect x="19" y="11" width="15" height="13" rx="4" fill="#fff" stroke="${INK}" stroke-width="2" transform="rotate(12 26 17)"/><rect x="15" y="24" width="14" height="12" rx="4" fill="#fff" stroke="${INK}" stroke-width="2"/>`),
  cane: ic(`<path d="M24 36 v-22 q0 -9 -7 -9 q-7 0 -7 7" stroke="#cbbfa8" stroke-width="8" fill="none" stroke-linecap="round"/><path d="M24 36 v-22 q0 -9 -7 -9 q-7 0 -7 7" stroke="#fff" stroke-width="6" fill="none" stroke-linecap="round"/><path d="M24 36 v-22 q0 -9 -7 -9 q-7 0 -7 7" stroke="#fd0c2b" stroke-width="6" fill="none" stroke-linecap="butt" stroke-dasharray="4.5 4.5"/>`),
  sprinkles: ic(['#ff3147', '#29ad1d', '#ffcd34', '#2372d9', '#ffa2bd', '#ff3147', '#29ad1d', '#2372d9'].map((c, i) => `<rect x="${7 + (i * 11) % 24}" y="${8 + (i * 7) % 24}" width="9" height="3.4" rx="1.7" fill="${c}" transform="rotate(${i * 50} ${11 + (i * 11) % 24} ${10 + (i * 7) % 24})"/>`).join('')),
  drizzle: ic(`<path d="M5 22 l6 -8 l6 10 l6 -10 l6 10 l6 -8" stroke="#682a06" stroke-width="4" fill="none" stroke-linecap="round" stroke-linejoin="round"/>`),
  cookie: ic(gingerbread(7, 2, 0.62)),
  spaghetti: ic(`<path d="M4 14 q8 -6 16 0 q8 6 16 0 M4 22 q8 -6 16 0 q8 6 16 0 M4 30 q8 -6 16 0 q8 6 16 0" stroke="#ffcb5a" stroke-width="4" fill="none" stroke-linecap="round"/>`),
  bowties: ic(`<path d="M6 12 l14 9 l14 -9 v18 l-14 -9 l-14 9 z" fill="#ffcb5a" stroke="${INK}" stroke-width="2.2" stroke-linejoin="round"/><circle cx="20" cy="21" r="3.5" fill="#ffcb5a" stroke="${INK}" stroke-width="1.8"/>`),
  shells: ic(`<path d="M6 30 q0 -22 14 -22 q14 0 14 22 q-14 -8 -28 0z" fill="#ffcb5a" stroke="${INK}" stroke-width="2.2"/><path d="M14 26 l3 -12 M20 25 v-14 M26 26 l-3 -12" stroke="${INK}" stroke-width="1.4" opacity=".6"/>`),
  sauce: (id) => ic(`<path d="M20 5 q12 16 12 23 a12 12 0 0 1 -24 0 q0 -7 12 -23z" fill="${sauceColor(id)}" stroke="${INK}" stroke-width="2.4"/>`),
  gumdrops: ic(`<path d="M5 32 q0 -18 10 -18 q10 0 10 18z" fill="#ff3147" stroke="${INK}" stroke-width="2"/><path d="M17 34 q0 -18 10 -18 q10 0 10 18z" fill="#29ad1d" stroke="${INK}" stroke-width="2"/>`),
  peppermints: ic(peppermint(20, 20, 14)),
  chips: ic(`<path d="M12 8 q7 9 6 12 q-6 4 -12 0 q-1 -3 6 -12z M28 18 q7 9 6 12 q-6 4 -12 0 q-1 -3 6 -12z" fill="#552107"/>`),
  carrot: ic(`<path d="M6 20 q5 -10 9 0 q5 10 9 0 q5 -10 9 0" stroke="#ff9226" stroke-width="5" fill="none" stroke-linecap="round"/>`),
  crumbles: ic([0, 1, 2, 3, 4, 5, 6, 7].map((i) => `<rect x="${7 + (i * 13) % 26}" y="${8 + (i * 9) % 24}" width="7" height="6" fill="${i % 2 ? '#fff' : '#fd0c2b'}" stroke="${INK}" stroke-width="1" transform="rotate(${i * 33} ${10 + (i * 13) % 26} ${11 + (i * 9) % 24})"/>`).join('')),
  trash: ic(`<path d="M10 12 h20 l-2 24 h-16 z" fill="#9aa5ad" stroke="${INK}" stroke-width="2.4" stroke-linejoin="round"/><path d="M7 11 h26 M16 7 h8" stroke="${INK}" stroke-width="3" stroke-linecap="round"/>`),
};

for (const k of ['cream', 'mallows', 'cane', 'sprinkles', 'drizzle', 'cookie', 'gumdrops', 'peppermints', 'chips', 'carrot', 'crumbles'])
  ICONS[k] = ICONS[k].replace(/(<svg[^>]*>)([\s\S]*)<\/svg>$/, (_, open, inner) => `${open}${felt(inner)}</svg>`); // (felt toppings)

// ---------- The toy line (the schedule) ----------
// Painted wood (grain lines, a light top edge) and felt (stitched), mixed along the belt (2026-11-28, the user: more
// wooden and felt-look toys, and now and then a felt carrot for the reindeer: TOY_CARROT).
const WOOD = '#e2a96a', WOOD_D = '#b5773f', WOOD_L = '#f5cf98';
const grain = (d) => `<path d="${d}" stroke="${WOOD_D}" stroke-width="1" fill="none" stroke-linecap="round" opacity=".8"/>`;
const stitch = (d, col = '#fff6e6') => `<path d="${d}" stroke="${col}" stroke-width="1.1" stroke-dasharray="2 1.8" fill="none" stroke-linecap="round"/>`;
const wood = {
  train: ic(`<rect x="4" y="25" width="31" height="4" rx="1" fill="${WOOD_D}" stroke="${INK}" stroke-width="1.8"/>
    <rect x="6" y="15" width="17" height="11" rx="3" fill="#e8213b" stroke="${INK}" stroke-width="2"/><path d="M8 17.5 h13" stroke="#fff" stroke-width="1.4" opacity=".45"/>
    <rect x="9" y="8" width="5" height="8" rx="1" fill="#29ad1d" stroke="${INK}" stroke-width="1.8"/>
    <rect x="22" y="7" width="12" height="19" rx="1.5" fill="${WOOD}" stroke="${INK}" stroke-width="2"/><rect x="25" y="10" width="6" height="5.5" rx="1" fill="#3b2417"/>
    ${grain('M24 19 q4 -1.4 8 0 M24 22.5 q4 1 8 -.4')}
    <circle cx="11" cy="31" r="4.6" fill="${WOOD}" stroke="${INK}" stroke-width="2"/><circle cx="11" cy="31" r="1.5" fill="#ffcd34"/>
    <circle cx="27" cy="31" r="4.6" fill="${WOOD}" stroke="${INK}" stroke-width="2"/><circle cx="27" cy="31" r="1.5" fill="#ffcd34"/>`),
  block: ic(`<path d="M7 13 l6 -6 h20 l-6 6z" fill="${WOOD_L}" stroke="${INK}" stroke-width="2" stroke-linejoin="round"/>
    <path d="M27 13 l6 -6 v20 l-6 6z" fill="${WOOD_D}" stroke="${INK}" stroke-width="2" stroke-linejoin="round"/>
    <rect x="7" y="13" width="20" height="20" fill="${WOOD}" stroke="${INK}" stroke-width="2"/>
    <rect x="9.5" y="15.5" width="15" height="15" fill="none" stroke="#e8213b" stroke-width="1.6"/>
    <text x="17" y="28.5" font-size="13" font-weight="900" text-anchor="middle" fill="#29ad1d" font-family="sans-serif">B</text>
    ${grain('M14 9.5 h14 M29.5 14 v12')}`),
  horse: ic(`<path d="M4 33 q16 7 32 0" stroke="${INK}" stroke-width="5" fill="none" stroke-linecap="round"/><path d="M4 33 q16 7 32 0" stroke="${WOOD_D}" stroke-width="2.6" fill="none" stroke-linecap="round"/>
    <path d="M12 23 l-3 10 M27 23 l3 10" stroke="${INK}" stroke-width="5.4" stroke-linecap="round"/><path d="M12 23 l-3 10 M27 23 l3 10" stroke="${WOOD}" stroke-width="3" stroke-linecap="round"/>
    <path d="M8 20 q-4 -1 -4 5" stroke="#e8213b" stroke-width="2.6" fill="none" stroke-linecap="round"/>
    <ellipse cx="19" cy="20" rx="11" ry="5.5" fill="${WOOD}" stroke="${INK}" stroke-width="2"/>
    <path d="M26 18 l4 -10 q2 -3 5 -1 l1.5 5 q0 2 -2 2 l-3 0 l-2 6z" fill="${WOOD}" stroke="${INK}" stroke-width="2" stroke-linejoin="round"/>
    <path d="M28.5 9 q-2 4 -3 8" stroke="#e8213b" stroke-width="2.4" fill="none" stroke-linecap="round"/><circle cx="32" cy="10" r="1.1" fill="${INK}"/>
    <rect x="15" y="14" width="8" height="4.4" rx="1.5" fill="#2372d9" stroke="${INK}" stroke-width="1.6"/>
    ${grain('M11 21 q7 2 13 0')}`),
  top: ic(`<rect x="18" y="2.5" width="4" height="8" rx="1.5" fill="${WOOD_D}" stroke="${INK}" stroke-width="1.8"/>
    <path d="M20 38 L10 25 q-2.5 -4 0 -8 q4 -6 10 -6.5 q6 .5 10 6.5 q2.5 4 0 8z" fill="${WOOD}" stroke="${INK}" stroke-width="2" stroke-linejoin="round"/>
    <path d="M8.6 21 q11.4 4 22.8 0" stroke="#e8213b" stroke-width="3.6" fill="none"/><path d="M12 27 q8 2.6 16 0" stroke="#29ad1d" stroke-width="2.6" fill="none"/>
    <path d="M15.5 32 q4.5 1.4 9 0" stroke="#2372d9" stroke-width="2" fill="none"/><path d="M12.5 15.5 q3.5 -2.6 7 -3" stroke="#fff" stroke-width="1.6" opacity=".55" fill="none" stroke-linecap="round"/>`),
  soldier: ic(`<rect x="12" y="34" width="16" height="4" rx="1" fill="${WOOD_D}" stroke="${INK}" stroke-width="1.6"/>
    <rect x="14.5" y="28" width="4.5" height="7" fill="#2372d9" stroke="${INK}" stroke-width="1.6"/><rect x="21" y="28" width="4.5" height="7" fill="#2372d9" stroke="${INK}" stroke-width="1.6"/>
    <rect x="13" y="19" width="14" height="10" rx="1.5" fill="#e8213b" stroke="${INK}" stroke-width="1.8"/><path d="M20 20 v8" stroke="#ffcd34" stroke-width="1.6" stroke-dasharray="1.6 1.6"/>
    <rect x="14.5" y="11.5" width="11" height="8.5" rx="2" fill="${WOOD}" stroke="${INK}" stroke-width="1.8"/>
    <circle cx="18" cy="15" r="1" fill="${INK}"/><circle cx="22" cy="15" r="1" fill="${INK}"/><path d="M17.5 18 h5" stroke="#fff" stroke-width="1.4"/>
    <rect x="14" y="3" width="12" height="9.5" rx="2" fill="#2b2b33" stroke="${INK}" stroke-width="1.8"/><path d="M14 10.5 h12" stroke="#ffcd34" stroke-width="1.6"/>`),
};
const feltToy = {
  teddy: ic(felt(`<circle cx="12" cy="9" r="4" fill="#b8742f"/><circle cx="28" cy="9" r="4" fill="#b8742f"/>
    <ellipse cx="20" cy="29" rx="10" ry="9" fill="#b8742f"/><ellipse cx="8.5" cy="26" rx="3.5" ry="5" fill="#b8742f" transform="rotate(25 8.5 26)"/><ellipse cx="31.5" cy="26" rx="3.5" ry="5" fill="#b8742f" transform="rotate(-25 31.5 26)"/>
    <circle cx="20" cy="15" r="9" fill="#c98543"/><ellipse cx="20" cy="18.5" rx="4.5" ry="3.4" fill="#f0c995"/><ellipse cx="20" cy="30" rx="5.5" ry="5" fill="#f0c995"/>`)
    + `<circle cx="16.5" cy="13.5" r="1.4" fill="#2a160a"/><circle cx="23.5" cy="13.5" r="1.4" fill="#2a160a"/><ellipse cx="20" cy="17.4" rx="1.6" ry="1.1" fill="#2a160a"/>${stitch('M20 26 v8', '#8a521d')}`),
  stocking: ic(felt(`<path d="M14 9 h12 v14 q0 3 3 5 l3 2 q3 3 0 6 q-2.5 2 -6 0 l-9 -6 q-3 -2.5 -3 -6z" fill="#e8213b"/><rect x="12" y="4" width="16" height="8" rx="2" fill="#fffaf2"/>`)
    + stitch('M15.5 13 v9 q0 3 3 5 l8 5.5') + `<circle cx="20" cy="20" r="2" fill="#29ad1d"/>`),
  star: ic(felt(`<path d="M20 3 l4.8 10.2 l11 1.4 l-8.1 7.6 l2.1 11 l-9.8 -5.4 l-9.8 5.4 l2.1 -11 l-8.1 -7.6 l11 -1.4z" fill="#ffc21a" stroke="#ffc21a" stroke-width="2" stroke-linejoin="round"/>`)
    + stitch('M20 8 l3.3 7 l7.6 1 l-5.6 5.2 l1.4 7.6 l-6.7 -3.7 l-6.7 3.7 l1.4 -7.6 l-5.6 -5.2 l7.6 -1z', '#fff3c4')),
  ball: ic(felt(`<circle cx="20" cy="20" r="14" fill="#2372d9"/><path d="M6.5 16 q13.5 -6 27 0 v8 q-13.5 6 -27 0z" fill="#ffcd34"/><path d="M17 6.4 q-5 13.6 0 27.2 h6 q5 -13.6 0 -27.2z" fill="#e8213b"/>`)
    + stitch('M6.5 16 q13.5 -6 27 0 M6.5 24 q13.5 6 27 0')),
};
export const TOY_CARROT = ic(felt(`<path d="M28 10 q6 4 2.5 9 L9 35.5 q-2.5 1.5 -1.6 -1.4 L22.5 11.5 q2.5 -3.5 5.5 -1.5z" fill="#ff8a1e"/>
  <path d="M27 11 q-3 -8 -8 -8 q2 5 6 9z M28.5 10.5 q1 -8 6 -9 q0 6 -4.5 10z M29.5 12.5 q6 -4 9 -1 q-4 3 -8.5 2.5z" fill="#29ad1d"/>`)
  + `<path d="M20 18 l3 2 M16.5 23.5 l3 2 M13 29 l2.6 1.8 M24 14 l2.5 1.6" stroke="#c85a0a" stroke-width="1.3" stroke-linecap="round"/>`);
// along the belt: wood and felt taking turns
export const TOYS = [wood.train, feltToy.teddy, wood.block, feltToy.star, wood.horse, feltToy.stocking, wood.top, feltToy.ball, wood.soldier];

// ---------- The title, in felt (2026-11-28, the user: felt for the title, red or red and white, not black and green) ----------
// 'banner': white felt letters on a red felt banner, stitched round its edge; 'letters': red felt letters with a white
// felt "COMET'S", outlined in red, straight on the card.
export function logo(style = 'banner') {
  const T = (txt, x, y, size, fill, extra = '') => `<text x="${x}" y="${y}" text-anchor="middle" font-family="'Londrina Solid', sans-serif" font-weight="900" font-size="${size}" fill="${fill}" ${extra}>${txt}</text>`;
  if (style === 'banner') return svg('0 0 360 156', `
    ${feltGroup('<path d="M18 14 L342 6 L330 78 L348 150 L12 144 L28 76Z" fill="#e8213b"/>', { dy: 3 })}
    <path d="M26 22 L334 15 L322 78 L338 142 L22 136 L36 76Z" fill="none" stroke="#fff3e6" stroke-width="2" stroke-dasharray="7 5" opacity=".9"/>
    <g transform="rotate(-3 180 78)">${feltGroup(T("COMET'S", 180, 70, 54, '#fffaf2') + T('COCOA', 180, 130, 64, '#fffaf2'), { dy: 3 })}</g>`, 'logo-art');
  return svg('0 0 360 156', `
    <g transform="rotate(-3 180 78)">${feltGroup(T("COMET'S", 180, 66, 56, '#fffaf2', 'stroke="#e8213b" stroke-width="7" paint-order="stroke" stroke-linejoin="round"') + T('COCOA', 182, 134, 72, '#e8213b'), { dy: 3 })}</g>
    <g transform="rotate(-3 180 78)">${T('COCOA', 182, 134, 72, 'none', 'stroke="#fff3e6" stroke-width="1.4" stroke-dasharray="5 4" opacity=".8"')}</g>`, 'logo-art');
}
