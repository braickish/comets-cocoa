// Copy the game into app/www for the iOS app: the same files the website serves, with the Google Fonts links
// swapped for the bundled fonts (app/fonts), so the app works offline and makes no network requests.
// Usage (from app/): node build-web.mjs   (npm run sync also runs this, then copies www into the Xcode project)
import { cpSync, mkdirSync, readFileSync, readdirSync, rmSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';

const ROOT = new URL('..', import.meta.url).pathname;
const WWW = new URL('www/', import.meta.url).pathname;
rmSync(WWW, { recursive: true, force: true });
mkdirSync(WWW);

const files = readdirSync(ROOT).filter((f) => /\.(js|css|png)$/.test(f));
for (const f of files) cpSync(join(ROOT, f), join(WWW, f));
cpSync(new URL('fonts/', import.meta.url).pathname, join(WWW, 'fonts'), { recursive: true, filter: (f) => !f.endsWith('.txt') });

let html = readFileSync(join(ROOT, 'index.html'), 'utf8');
const before = html;
html = html.replace(/<link[^>]+fonts\.(googleapis|gstatic)\.com[^>]*>\n?/g, '');
html = html.replace(/<link rel="stylesheet" href="style\.css[^"]*">/, '<link rel="stylesheet" href="fonts/fonts.css">\n$&');
html = html.replace(/\?v=\d+/g, '');
if (html === before || /https?:\/\/(?!www\.w3\.org)/.test(html)) throw new Error('index.html changed shape: check the font links');
writeFileSync(join(WWW, 'index.html'), html);

// Nothing in the copied game may reach the network.
for (const f of [...files.filter((f) => !f.endsWith('.png')), 'index.html']) {
  const hits = readFileSync(join(WWW, f), 'utf8').match(/https?:\/\/(?!www\.w3\.org)[^\s"'`)]+/g);
  if (hits) throw new Error(`${f} links out: ${hits.join(', ')}`);
}
console.log(`www: index.html + ${files.length} files + fonts`);
