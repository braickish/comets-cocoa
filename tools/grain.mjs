// One-off: the felt grain as a small tileable PNG (black speckles, alpha only), so felt is drawn from an image instead of
// a noise filter run per piece per frame (2026-11-28, the user: it felt really slow). Prints a data: URI.
import { deflateSync } from 'node:zlib';
const N = Number(process.argv[2] || 96), A = Number(process.argv[3] || 0.55);
let s = 12345; const r = () => ((s = (s * 1664525 + 1013904223) >>> 0) / 4294967296);
// tileable value noise, two octaves, plus fine fibres
const grid = (g) => { const v = Array.from({ length: g * g }, r); return (x, y) => { const fx = (x / N) * g, fy = (y / N) * g, x0 = Math.floor(fx), y0 = Math.floor(fy), tx = fx - x0, ty = fy - y0;
  const at = (i, j) => v[((j % g) + g) % g * g + ((i % g) + g) % g], sm = (t) => t * t * (3 - 2 * t);
  const a = at(x0, y0) + (at(x0 + 1, y0) - at(x0, y0)) * sm(tx), b = at(x0, y0 + 1) + (at(x0 + 1, y0 + 1) - at(x0, y0 + 1)) * sm(tx); return a + (b - a) * sm(ty); }; };
const o1 = grid(N / 4), o2 = grid(N / 2), o3 = grid(N);
const raw = Buffer.alloc(N * (N * 4 + 1));
for (let y = 0; y < N; y++) { raw[y * (N * 4 + 1)] = 0; for (let x = 0; x < N; x++) {
  const n = o1(x, y) * 0.35 + o2(x, y) * 0.35 + o3(x, y) * 0.3, a = Math.max(0, Math.min(1, (n - 0.42) * 2.4)) * A; // (speckles where the noise is high)
  const i = y * (N * 4 + 1) + 1 + x * 4; raw[i] = raw[i + 1] = raw[i + 2] = 0; raw[i + 3] = Math.round(a * 255); } }
const crc = (b) => { let c, t = []; for (let n = 0; n < 256; n++) { c = n; for (let k = 0; k < 8; k++) c = c & 1 ? 0xedb88320 ^ (c >>> 1) : c >>> 1; t[n] = c >>> 0; } let x = 0xffffffff; for (const v of b) x = t[(x ^ v) & 255] ^ (x >>> 8); return (x ^ 0xffffffff) >>> 0; };
const chunk = (type, data) => { const len = Buffer.alloc(4); len.writeUInt32BE(data.length); const td = Buffer.concat([Buffer.from(type), data]); const c = Buffer.alloc(4); c.writeUInt32BE(crc(td)); return Buffer.concat([len, td, c]); };
const ihdr = Buffer.alloc(13); ihdr.writeUInt32BE(N, 0); ihdr.writeUInt32BE(N, 4); ihdr[8] = 8; ihdr[9] = 6;
const png = Buffer.concat([Buffer.from([137, 80, 78, 71, 13, 10, 26, 10]), chunk('IHDR', ihdr), chunk('IDAT', deflateSync(raw, { level: 9 })), chunk('IEND', Buffer.alloc(0))]);
process.stdout.write('data:image/png;base64,' + png.toString('base64'));
