// Render the App Store images with headless Chrome: the icon (1024 x 1024) and the iPhone 6.9" screenshots
// (1320 x 2868: a 440 x 956 page at 3x). Needs the local server: python3 -m http.server 8770 (from the project root).
// Usage: node tools/store/capture.mjs [icon|shots|ipad|all]   (ipad: the iPad 13" screenshots, 2064 x 2752)
import { spawn } from 'node:child_process';
import { mkdtempSync, writeFileSync, mkdirSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';

const what = process.argv[2] || 'all';
const BASE = `http://127.0.0.1:${process.env.PORT || 8770}`;
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const OUT = new URL('../../store/', import.meta.url).pathname;
mkdirSync(join(OUT, 'screenshots'), { recursive: true });

async function browser() {
  const port = 9300 + Math.floor(Math.random() * 500);
  const chrome = spawn('/Applications/Google Chrome.app/Contents/MacOS/Google Chrome', ['--headless=new', `--user-data-dir=${mkdtempSync(join(tmpdir(), 'cc-store-'))}`,
    `--remote-debugging-port=${port}`, '--hide-scrollbars', '--autoplay-policy=no-user-gesture-required', 'about:blank'], { stdio: 'ignore' });
  let targets;
  for (let i = 0; i < 50; i++) { try { targets = await (await fetch(`http://127.0.0.1:${port}/json`)).json(); if (targets.length) break; } catch {} await sleep(200); }
  const ws = new WebSocket(targets.find((t) => t.type === 'page').webSocketDebuggerUrl);
  await new Promise((r) => ws.addEventListener('open', r));
  let id = 0; const pending = new Map();
  ws.addEventListener('message', (ev) => { const m = JSON.parse(ev.data); if (m.id && pending.has(m.id)) { pending.get(m.id)(m); pending.delete(m.id); }
    if (m.method === 'Runtime.exceptionThrown') console.log('[exception]', m.params.exceptionDetails.exception?.description); });
  const send = (method, params = {}) => new Promise((r) => { const i = ++id; pending.set(i, r); ws.send(JSON.stringify({ id: i, method, params })); });
  await send('Runtime.enable'); await send('Page.enable');
  const evaluate = async (expression) => (await send('Runtime.evaluate', { expression, awaitPromise: true, returnByValue: true })).result?.result?.value;
  const shot = async (file) => { const r = await send('Page.captureScreenshot', { format: 'png' }); writeFileSync(file, Buffer.from(r.result.data, 'base64')); console.log('wrote', file); };
  return { send, evaluate, shot, close: () => chrome.kill() };
}

const B = await browser();
// icon variants: node tools/store/capture.mjs variant '<query>' <out.png>
if (what === 'variant') {
  await B.send('Emulation.setDeviceMetricsOverride', { width: 1024, height: 1024, deviceScaleFactor: 1, mobile: false });
  await B.send('Page.navigate', { url: `${BASE}/tools/store/icon.html?${process.argv[3]}` });
  await sleep(2500);
  await B.shot(process.argv[4]);
}
// the product page header (3840 x 1646): node tools/store/capture.mjs header [v] [out.png]; v 1 (through the window, the user's
// pick, 2026-12-01) to store/header-3840.png by default
if (what === 'header') {
  await B.send('Emulation.setDeviceMetricsOverride', { width: 1920, height: 823, deviceScaleFactor: 2, mobile: false });
  await B.send('Page.navigate', { url: `${BASE}/tools/store/header.html?v=${process.argv[3] || 1}` });
  await sleep(3000);
  await B.shot(process.argv[4] || join(OUT, 'header-3840.png'));
}
if (what === 'icon' || what === 'all') {
  await B.send('Emulation.setDeviceMetricsOverride', { width: 1024, height: 1024, deviceScaleFactor: 1, mobile: false });
  await B.send('Page.navigate', { url: `${BASE}/tools/store/icon.html?style=banner&bg=night&deer=1` }); // (the user's pick, 2026-11-28: the felt title banner and Comet on a snowy night)
  await sleep(2500);
  await B.shot(join(OUT, 'icon-1024.png'));
}
if (what === 'shots' || what === 'all') {
  await B.send('Emulation.setDeviceMetricsOverride', { width: 440, height: 956, deviceScaleFactor: 3, mobile: true });
  for (let n = 1; n <= 6; n++) {
    await B.send('Page.navigate', { url: `${BASE}/tools/store/frame.html?n=${n}` });
    for (let i = 0; i < 80 && (await B.evaluate('document.title')) !== 'ready'; i++) await sleep(250);
    await sleep(300);
    await B.shot(join(OUT, 'screenshots', `iphone-6.9-${n}.png`));
  }
}
if (what === 'ipad' || what === 'all') { // iPad 13" (2064 x 2752)
  await B.send('Emulation.setDeviceMetricsOverride', { width: 1032, height: 1376, deviceScaleFactor: 2, mobile: true });
  for (let n = 1; n <= 6; n++) {
    await B.send('Page.navigate', { url: `${BASE}/tools/store/frame.html?n=${n}&ipad=1` });
    for (let i = 0; i < 80 && (await B.evaluate('document.title')) !== 'ready'; i++) await sleep(250);
    await sleep(300);
    await B.shot(join(OUT, 'screenshots', `ipad-13-${n}.png`));
  }
}
B.close();
process.exit(0);
