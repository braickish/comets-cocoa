// Felt, cheaply (2026-11-28, the user: it felt really slow): a felt piece is drawn three times, with no filter: a soft
// shadow under it (a black copy, offset), the piece, and the grain pattern (index.html #grain, felt.png) laid over it.
// (It was a noise filter with a blurred shadow per piece, run again every time anything near it moved.)
const paint = (s, p) => s.replace(/ fill="(?!none)[^"]*"/g, ` fill="${p}"`).replace(/ stroke="(?!none)[^"]*"/g, ` stroke="${p}"`)
  .replace(/ (?:class|filter)="[^"]*"/g, '');
// a group of shapes as felt (shadow + them + grain); flat: no shadow
export const feltGroup = (s, { flat = false, dy = 1.6 } = {}) =>
  `${flat ? '' : `<g transform="translate(0 ${dy})" opacity=".28">${paint(s, '#000')}</g>`}${s}<g pointer-events="none">${paint(s, 'url(#grain)')}</g>`;
// every self-closing shape marked filter="url(#felt)" / "url(#felt-flat)" in an SVG string, made felt that way
export const expandFelt = (svg) => svg.replace(/<(path|circle|ellipse|rect)\b([^>]*?) filter="url\(#felt(-flat)?\)"([^>]*?)\/>/g,
  (_, tag, a, flat, b) => feltGroup(`<${tag}${a}${b}/>`, { flat: !!flat }));
