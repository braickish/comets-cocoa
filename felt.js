// Felt, cheaply (2026-11-28, the user: it felt really slow): a felt piece is drawn three times, with no filter: a soft
// shadow under it (a black copy, offset), the piece, and the grain pattern (index.html #grain, felt.png) laid over it.
// (It was a noise filter with a blurred shadow per piece, run again every time anything near it moved.)
const paint = (s, p) => s.replace(/ fill="(?!none)[^"]*"/g, ` fill="${p}"`).replace(/ stroke="(?!none)[^"]*"/g, ` stroke="${p}"`)
  .replace(/ (?:class|filter)="[^"]*"/g, '');
// How strong the grain is on a colour: full on dark and mid colours, fading to a quarter on white and cream (the user,
// same day: lighter on the white and light colours; speckles there read as grey and dirty).
export const grainOn = (col) => {
  const m = /^#([0-9a-f]{3}|[0-9a-f]{6})$/i.exec(col || ''); if (!m) return 1;
  let h = m[1]; if (h.length === 3) h = [...h].map((c) => c + c).join('');
  const [r, g, b] = [0, 2, 4].map((i) => parseInt(h.slice(i, i + 2), 16) / 255), L = 0.2126 * r + 0.7152 * g + 0.0722 * b;
  return +Math.max(0.25, Math.min(1, 1 - (L - 0.55) / 0.4 * 0.75)).toFixed(2);
};
// the grain copy of the shapes: each painted with the pattern, as strong as its own colour allows
const grainy = (s) => s.replace(/<(\w+)([^>]*?)(\/?)>/g, (all, tag, attrs, close) => {
  if (tag === 'g' || tag === 'defs') return all.replace(/ (?:class|filter)="[^"]*"/g, '');
  let k = 1; attrs = attrs.replace(/ (fill|stroke)="(?!none)([^"]*)"/g, (_, a, c) => { k = Math.min(k, grainOn(c)); return ` ${a}="url(#grain)"`; }).replace(/ (?:class|filter)="[^"]*"/g, '');
  return `<${tag}${attrs}${k < 1 ? ` opacity="${k}"` : ''}${close}>`;
});
// a group of shapes as felt (shadow + them + grain); flat: no shadow
export const feltGroup = (s, { flat = false, dy = 1.6 } = {}) =>
  `${flat ? '' : `<g transform="translate(0 ${dy})" opacity=".28">${paint(s, '#000')}</g>`}${s}<g pointer-events="none">${grainy(s)}</g>`;
// every self-closing shape marked filter="url(#felt)" / "url(#felt-flat)" in an SVG string, made felt that way
export const expandFelt = (svg) => svg.replace(/<(path|circle|ellipse|rect)\b([^>]*?) filter="url\(#felt(-flat)?\)"([^>]*?)\/>/g,
  (_, tag, a, flat, b) => feltGroup(`<${tag}${a}${b}/>`, { flat: !!flat }));
