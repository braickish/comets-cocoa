// One-off (2026-11-28 restyle, the user: brighter, more saturated, a bit edgier): every hex colour in the art and styles
// pushed more saturated and a little brighter; greens toward chartreuse, reds toward a bright crimson. Neutrals left alone.
import { readFileSync, writeFileSync } from 'node:fs';
const files = process.argv.slice(2);
const toHsl = (h) => { let [r, g, b] = [0, 2, 4].map((i) => parseInt(h.slice(i, i + 2), 16) / 255); const mx = Math.max(r, g, b), mn = Math.min(r, g, b), l = (mx + mn) / 2; let s = 0, hu = 0; if (mx !== mn) { const d = mx - mn; s = l > 0.5 ? d / (2 - mx - mn) : d / (mx + mn); hu = mx === r ? (g - b) / d + (g < b ? 6 : 0) : mx === g ? (b - r) / d + 2 : (r - g) / d + 4; hu *= 60; } return [hu, s, l]; };
const toHex = (h, s, l) => { const f = (n) => { const k = (n + h / 30) % 12, a = s * Math.min(l, 1 - l); return Math.round(255 * (l - a * Math.max(-1, Math.min(k - 3, 9 - k, 1)))).toString(16).padStart(2, '0'); }; return '#' + f(0) + f(8) + f(4); };
function bump(hex) {
  let h = hex.slice(1); if (h.length === 3) h = [...h].map((c) => c + c).join('');
  let [hu, s, l] = toHsl(h.toLowerCase());
  if (s < 0.12 || l > 0.96 || l < 0.05) return hex; // (whites, blacks, greys)
  if (hu >= 95 && hu <= 165) hu = hu - (hu - 85) * 0.45; // greens toward chartreuse
  if (hu >= 330 || hu <= 8) hu = (hu + 360 - 352) % 360 < 180 ? 352 + ((hu + 360 - 352) % 360) * 0.5 : 352 - ((352 - hu + 360) % 360) * 0.5; // reds toward crimson
  s = Math.min(1, s * 1.3 + 0.06);
  if (l > 0.25 && l < 0.85) l = Math.min(0.9, l * 1.06);
  return toHex((hu + 360) % 360, s, l);
}
for (const f of files) {
  const src = readFileSync(f, 'utf8');
  writeFileSync(f, src.replace(/#[0-9a-fA-F]{6}\b|#[0-9a-fA-F]{3}\b(?![0-9a-fA-F])/g, (m) => bump(m)));
}
