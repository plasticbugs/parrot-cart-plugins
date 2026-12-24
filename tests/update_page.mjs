// The Update page (update/) in headless Chrome, against a copy of an SD card:
//
//   node tests/update_page.mjs --card FOLDER [--site _site] [--shots DIR] [--chrome PATH]
//
// FOLDER is a card's top folder (with PLUGINS in it). Nothing in it changes:
// the page works on copies.
//
// - Chrome and Edge's way: the card goes into the browser's private file system
//   (navigator.storage), whose folders are the same FileSystemDirectoryHandle a
//   picked folder is, so the page reads and writes them as it would the card.
//   (A headless browser can't answer showDirectoryPicker, so the test hands the
//   page the folder through window.ParrotUpdate.) It updates the out-of-date
//   plugins, adds three new ones, and checks every file afterwards: the updated
//   and added ones are registry.json's, and nothing else changed. The cart's
//   firmware goes to the top of the card, over an old one there.
// - Safari and Firefox's way: the card's files go to the page's folder input,
//   with a CART.TXT for firmware 1.21. It makes the zip, and unzip -t and the
//   files in it are checked the same way.
// - The page must log no errors and break no Content-Security-Policy rule.
//
// With --shots, it saves a picture of each state. Build the site first
// (python3 tools/build_site.py --out _site). Exits 1 on a failure.
import { spawn, execFileSync } from 'node:child_process';
import { createServer } from 'node:http';
import { createHash } from 'node:crypto';
import { cpSync, existsSync, mkdirSync, mkdtempSync, readdirSync, readFileSync, rmSync, statSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join, resolve, relative, extname, sep } from 'node:path';

const arg = (name, dflt) => { const i = process.argv.indexOf(`--${name}`); return i > 0 ? process.argv[i + 1] : dflt; };
const SITE = resolve(arg('site', '_site'));
const CARD_IN = arg('card') && resolve(arg('card'));
const SHOTS = arg('shots') && resolve(arg('shots'));
const CHROME = arg('chrome', '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome');
if (!CARD_IN || !existsSync(join(SITE, 'update', 'index.html'))) {
  console.log('usage: node tests/update_page.mjs --card FOLDER [--site _site] [--shots DIR] [--chrome PATH]');
  process.exit(2);
}
const TMP = mkdtempSync(join(tmpdir(), 'update-page-'));
const sha = (b) => createHash('sha256').update(b).digest('hex');
const REG = JSON.parse(readFileSync(join(SITE, 'registry.json'), 'utf8'));
const FW = JSON.parse(readFileSync(join(SITE, 'firmware.json'), 'utf8'));
const upper = (s) => s.toUpperCase();
let badFirmware = false;          // the server sends a firmware file with a wrong byte
const BY_ID = new Map(REG.plugins.map((p) => [p.id, p]));
let failures = 0;
const ok = (cond, what) => { console.log(`${cond ? 'ok  ' : 'FAIL'} ${what}`); if (!cond) failures++; };

// the card twice: as it is (Chrome's run) and with a CART.TXT (Safari's run)
const CARD = join(TMP, 'card'), CARD2 = join(TMP, 'card2');
cpSync(CARD_IN, CARD, { recursive: true });
cpSync(CARD_IN, CARD2, { recursive: true });
writeFileSync(join(CARD, 'parrotcart.uf2'), 'an old firmware file');        // (the page writes over it, whatever its case)
const plugDir = readdirSync(CARD2).find((n) => n.toUpperCase() === 'PLUGINS') || 'PLUGINS';
mkdirSync(join(CARD2, plugDir), { recursive: true });
writeFileSync(join(CARD2, plugDir, 'CART.TXT'), 'parrotcart 1\nfirmware 1.21\ncommit 0000000\ncolecovision 1.0.4\nmovies 1.1.8\n');

function walk(dir, out = []) {
  for (const n of readdirSync(dir)) {
    const p = join(dir, n);
    if (statSync(p).isDirectory()) walk(p, out); else out.push(p);
  }
  return out;
}
const files = (dir) => walk(dir).map((p) => relative(dir, p).split(sep).join('/')).sort();
const hashes = (dir) => Object.fromEntries(files(dir).map((f) => [f, sha(readFileSync(join(dir, f)))]));

// ---- a server for the site and the card's files ----

const TYPES = { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css', '.json': 'application/json', '.svg': 'image/svg+xml', '.png': 'image/png' };
const server = createServer((req, res) => {
  const url = new URL(req.url, 'http://x');
  let path = decodeURIComponent(url.pathname);
  let base = SITE;
  if (path === '/__card.json' || path === '/__card2.json') {
    res.writeHead(200, { 'content-type': 'application/json' });
    return res.end(JSON.stringify(files(path === '/__card.json' ? CARD : CARD2)));
  }
  if (path.startsWith('/__card2/')) { base = CARD2; path = path.slice(8); } else if (path.startsWith('/__card/')) { base = CARD; path = path.slice(7); }
  let file = resolve(join(base, path));
  if (!file.startsWith(base)) { res.writeHead(403); return res.end(); }
  if (existsSync(file) && statSync(file).isDirectory()) file = join(file, 'index.html');
  if (!existsSync(file)) { res.writeHead(404); return res.end(); }
  res.writeHead(200, { 'content-type': TYPES[extname(file)] || 'application/octet-stream', 'cache-control': 'no-store' });
  const body = readFileSync(file);
  if (badFirmware && path === '/firmware/PARROTCART.UF2') body[1000] ^= 1;
  res.end(body);
});
await new Promise((r) => server.listen(0, '127.0.0.1', r));
const ORIGIN = `http://127.0.0.1:${server.address().port}`;      // (a secure context, as localhost is)

// ---- headless Chrome, by the DevTools protocol ----

const profile = join(TMP, 'profile');
const downloads = join(TMP, 'downloads');
mkdirSync(downloads);
const chrome = spawn(CHROME, ['--headless=new', '--remote-debugging-port=0', `--user-data-dir=${profile}`, '--no-first-run',
  '--no-default-browser-check', '--disable-extensions', '--window-size=1440,1000', 'about:blank'], { stdio: 'ignore' });
const cleanup = () => {
  try { chrome.kill(); } catch {}
  server.close();
  try { rmSync(TMP, { recursive: true, force: true, maxRetries: 5, retryDelay: 200 }); } catch {}
};
process.on('exit', cleanup);
let port;
for (let i = 0; i < 100 && !port; i++) {
  await new Promise((r) => setTimeout(r, 100));
  try { port = readFileSync(join(profile, 'DevToolsActivePort'), 'utf8').split('\n')[0]; } catch {}
}
const targets = await (await fetch(`http://127.0.0.1:${port}/json/list`)).json();
const ws = new WebSocket(targets.find((t) => t.type === 'page').webSocketDebuggerUrl);
await new Promise((r) => ws.addEventListener('open', r, { once: true }));
let seq = 0;
const waiting = new Map();
const problems = [];
ws.addEventListener('message', (m) => {
  const msg = JSON.parse(m.data);
  if (msg.id && waiting.has(msg.id)) {
    const [res, rej] = waiting.get(msg.id);
    waiting.delete(msg.id);
    msg.error ? rej(new Error(JSON.stringify(msg.error))) : res(msg.result);
  } else if (msg.method === 'Runtime.exceptionThrown') problems.push(msg.params.exceptionDetails.exception?.description || msg.params.exceptionDetails.text);
  else if (msg.method === 'Runtime.consoleAPICalled' && ['error', 'warning'].includes(msg.params.type)) problems.push(msg.params.args.map((a) => a.value ?? a.description).join(' '));
  else if (msg.method === 'Log.entryAdded' && ['error', 'warning'].includes(msg.params.entry.level)) problems.push(`${msg.params.entry.source}: ${msg.params.entry.text}`);
});
const cdp = (method, params = {}) => new Promise((res, rej) => { const id = ++seq; waiting.set(id, [res, rej]); ws.send(JSON.stringify({ id, method, params })); });
const js = async (expr) => {
  const r = await cdp('Runtime.evaluate', { expression: `(async () => { ${expr} })()`, awaitPromise: true, returnByValue: true, userGesture: true });
  if (r.exceptionDetails) throw new Error(r.exceptionDetails.exception?.description || r.exceptionDetails.text);
  return r.result.value;
};
async function until(expr, what, ms = 60000) {
  for (const end = Date.now() + ms; Date.now() < end;) {
    if (await js(`return !!(${expr})`)) return;
    await new Promise((r) => setTimeout(r, 100));
  }
  throw new Error(`timed out: ${what}`);
}
await cdp('Runtime.enable');
await cdp('Log.enable');
await cdp('Page.enable');
await cdp('Browser.setDownloadBehavior', { behavior: 'allow', downloadPath: downloads });

async function open(path, width = 1440, height = 1000) {
  view = [width, height];
  await cdp('Emulation.setDeviceMetricsOverride', { width, height, deviceScaleFactor: 1, mobile: width < 600 });
  await cdp('Page.navigate', { url: ORIGIN + path });
  await until(`document.readyState === 'complete' && (!document.querySelector('[data-update]') || (window.ParrotUpdate && !/Getting/.test(document.querySelector('[data-status]').textContent)))`, `${path} loads`);
}
let view = [1440, 1000];
async function shot(name) {
  if (!SHOTS) return;
  mkdirSync(SHOTS, { recursive: true });
  // the whole page in one viewport, so the bar at the bottom sits where it ends up
  const { cssContentSize } = await cdp('Page.getLayoutMetrics');
  const height = Math.min(Math.ceil(cssContentSize.height), 16000);
  await cdp('Emulation.setDeviceMetricsOverride', { width: view[0], height, deviceScaleFactor: 1, mobile: view[0] < 600 });
  await new Promise((r) => setTimeout(r, 200));
  const { data } = await cdp('Page.captureScreenshot', { format: 'png' });
  writeFileSync(join(SHOTS, `${name}.png`), Buffer.from(data, 'base64'));
  await cdp('Emulation.setDeviceMetricsOverride', { width: view[0], height: view[1], deviceScaleFactor: 1, mobile: view[0] < 600 });
}
async function shotOf(selector, name, pad = 48) {
  if (!SHOTS) return;
  mkdirSync(SHOTS, { recursive: true });
  const r = await js(`const e = document.querySelector(${JSON.stringify(selector)}); e.scrollIntoView(); const b = e.getBoundingClientRect(); return [b.x + scrollX, b.y + scrollY, b.width, b.height];`);
  const { data } = await cdp('Page.captureScreenshot', { format: 'png', captureBeyondViewport: true,
    clip: { x: 0, y: Math.max(0, r[1] - pad), width: 1440, height: r[3] + 2 * pad, scale: 1 } });
  writeFileSync(join(SHOTS, `${name}.png`), Buffer.from(data, 'base64'));
}
const lists = () => js(`const out = {};
  for (const g of document.querySelectorAll('[data-group]')) {
    out[g.dataset.group] = g.hidden ? [] : [...g.querySelectorAll('tbody tr')].map((tr) => tr.innerText.replace(/\\s+/g, ' ').trim());
  }
  return out;`);
const fwState = () => js(`const q = (s) => document.querySelector(s), b = q('[data-fw-add] input');
  return { add: !q('[data-fw-add]').hidden, checked: !!b && b.checked, label: q('[data-fw-add]').textContent, pick: !q('[data-fw-pick]').hidden,
    link: !q('[data-fw-link]').hidden, state: q('[data-fw-state]').textContent, text: q('[data-fw-text]').textContent };`);
const tickByName = (names) => js(`for (const n of ${JSON.stringify(names)}) {
    const b = [...document.querySelectorAll('[data-group="fresh"] input[type=checkbox]')].find((x) => x.getAttribute('aria-label') === n);
    if (!b) throw new Error('no tick box for ' + n);
    b.click();
  }`);

// the registry's file for a card path: by the plugin's ID in the file
const idOf = (bytes) => bytes.slice(52, 84).toString('latin1').split('\0')[0];

try {
  // ---- the links to the page ----
  await open('/');
  ok(await js(`return !!document.querySelector('.update-cta a[href="update/"]')`), 'the home page links to update/');
  await shotOf('.update-cta', '10-home-link', 360);
  await open('/plugins/');
  ok(await js(`return !!document.querySelector('.banner__more a[href="../update/"]')`), 'All plugins links to update/');

  // ---- Chrome and Edge: the card in the browser's own folders ----
  await open('/update/');
  ok(await js(`return !document.querySelector('[data-pick]').hidden && document.querySelector('[data-mode="write"]').hidden === false`), 'Chrome shows the write mode');
  ok(await js(`return !document.querySelector('link[href*="googleapis"]')`), 'no web fonts');
  await shot('01-start-chrome');
  const n = await js(`const root = await navigator.storage.getDirectory();
    try { await root.removeEntry('card', { recursive: true }); } catch (e) {}
    const card = await root.getDirectoryHandle('card', { create: true });
    const list = await (await fetch('/__card.json')).json();
    for (const rel of list) {
      const parts = rel.split('/');
      let d = card;
      for (const p of parts.slice(0, -1)) d = await d.getDirectoryHandle(p, { create: true });
      const w = await (await d.getFileHandle(parts.at(-1), { create: true })).createWritable();
      await w.write(await (await fetch('/__card/' + rel.split('/').map(encodeURIComponent).join('/'))).arrayBuffer());
      await w.close();
    }
    window.__card = card;
    return list.length;`);
  ok(n === files(CARD).length, `the card is in the browser's folders (${n} files)`);
  await js(`await ParrotUpdate.openFolder(window.__card)`);
  await until(`!document.querySelector('[data-results]').hidden`, 'the lists show');
  const before = await lists();
  console.log('     ' + await js(`return document.querySelector('[data-status]').textContent`));
  for (const [k, v] of Object.entries(before)) console.log(`     ${k}: ${v.length}${v.length && k !== 'fresh' ? '\n       ' + v.join('\n       ') : ''}`);
  // no CART.TXT on this card: older than 1.21, which is only out of date once there's a 1.21
  const fwLine = await js(`return document.querySelector('[data-fw-text]').textContent`);
  ok(fwLine === `Your cart’s firmware is older than 1.21. The newest is ${FW.version}.`, `no CART.TXT: ${fwLine}`);
  const fw1 = await fwState();
  ok(fw1.add && fw1.checked && !fw1.pick && fw1.label === `Add firmware ${FW.version} to the card`, `the firmware is offered, ticked: ${fw1.label}`);
  await js(`document.querySelector('[data-group="current"]').open = true`);
  await shot('02-checked-chrome');
  await js(`document.querySelector('[data-group="current"]').open = false`);

  // update the old ones, and add three
  const adding = ['Galaga', 'ADAM', 'Vector Storm'].filter((name) => REG.plugins.some((p) => p.name === name));
  await tickByName(adding);
  const ticked = await js(`return document.querySelector('[data-ticked]').textContent`);
  ok(ticked === `Cart firmware and ${before.updates.length + adding.length} plugins ticked`, `the bar counts the ticks: ${ticked}`);
  // while it works: a spinner in the button and no note yet (on a slow network, so there's time to look)
  await cdp('Network.enable');
  await cdp('Network.emulateNetworkConditions', { offline: false, latency: 0, downloadThroughput: 256 * 1024, uploadThroughput: -1 });
  const spin = await js(`ParrotUpdate.go(); const b = document.querySelector('[data-go]');
    return { busy: b.classList.contains('is-busy') && b.getAttribute('aria-busy') === 'true', spinner: !!b.querySelector('.upd__spin'),
      text: b.textContent, note: !document.querySelector('[data-toast]').hidden }`);
  ok(spin.busy && spin.spinner && spin.text === 'Updating the SD card' && !spin.note, `a spinner in the button while it works: ${spin.text}`);
  await shotOf('[data-bar]', '02b-working-chrome', 24);
  await cdp('Network.emulateNetworkConditions', { offline: false, latency: 0, downloadThroughput: -1, uploadThroughput: -1 });
  await until(`/Done|didn/.test(document.querySelector('[data-status]').textContent)`, 'the update finishes', 120000);
  const idle = await js(`const b = document.querySelector('[data-go]');
    return { busy: b.classList.contains('is-busy') || b.hasAttribute('aria-busy') || !!b.querySelector('.upd__spin'), text: b.textContent }`);
  ok(!idle.busy && idle.text === 'Update the SD card', 'the spinner stops when the note pops up');
  console.log('     ' + await js(`return document.querySelector('[data-status]').textContent`));
  const note = await js(`const t = document.querySelector('[data-toast]'), r = t.getBoundingClientRect(), b = document.querySelector('[data-go]').getBoundingClientRect();
    return { shown: !t.hidden, same: t.querySelector('[data-toast-text]').textContent === document.querySelector('[data-status]').textContent,
      state: t.dataset.state, onScreen: r.top >= 0 && r.bottom <= innerHeight, overButton: r.bottom <= b.top && b.top - r.bottom < 80 }`);
  ok(note.shown && note.same && note.state === 'ok', 'a note over the update button says what the status line says');
  ok(note.onScreen && note.overButton, 'the note is on screen, just over the update button');
  await shot('03-updated-chrome');
  await js(`document.querySelector('[data-toast-x]').click()`);
  ok(await js(`return document.querySelector('[data-toast]').hidden`), 'the note closes with its x');

  // what's on the card now: every file, by its bytes
  const after = await js(`const out = {};
    async function walk(d, path) {
      for await (const [name, h] of d.entries()) {
        const p = path ? path + '/' + name : name;
        if (h.kind === 'directory') await walk(h, p);
        else {
          const b = new Uint8Array(await (await h.getFile()).arrayBuffer());
          const id = new TextDecoder('latin1').decode(b.subarray(52, 84)).split('\\0')[0];
          out[p] = [ParrotCard ? await ParrotCard.sha256(b) : '', b.length, id];
        }
      }
    }
    await walk(window.__card, '');
    return out;`);
  const was = hashes(CARD);
  const updatedPaths = before.updates.map((r) => r.split(' ').find((w) => /\.CVP$/i.test(w)));
  let changed = 0, same = 0, added = 0, firmware = 0;
  for (const [path, [h, , id]] of Object.entries(after)) {
    if (upper(path) === 'PARROTCART.UF2') {
      firmware++;
      ok(path in was && h === FW.sha256 && h !== was[path], `${path} is now firmware ${FW.version}`);
    } else if (path in was) {
      if (h === was[path]) { same++; ok(!updatedPaths.includes(path), `${path} kept`); continue; }
      changed++;
      ok(updatedPaths.includes(path) && BY_ID.get(id) && h === BY_ID.get(id).download.sha256, `${path} is now ${id} ${BY_ID.get(id)?.version}, the registry's file`);
    } else {
      added++;
      ok(BY_ID.get(id) && h === BY_ID.get(id).download.sha256 && adding.includes(BY_ID.get(id).name), `${path} added: ${id}, the registry's file`);
    }
  }
  ok(Object.keys(was).every((p) => p in after), 'no file went missing');
  ok(firmware === 1, 'one firmware file at the top of the card');
  ok(changed === updatedPaths.length && added === adding.length, `${changed} updated, ${added} added, ${same} untouched`);
  const where = Object.keys(after).filter((p) => !(p in was)).sort();
  console.log(`     added at ${where.join(', ')}`);

  await js(`document.querySelector('[data-again]').click()`);
  await until(`!document.querySelector('[data-results]').hidden && /found/.test(document.querySelector('[data-status]').textContent)`, 'the card is checked again');
  ok(await js(`return document.querySelector('[data-toast]').hidden`), 'checking the card again leaves no note');
  const again = await lists();
  ok(again.updates.length === 0, 'checked again: no updates left');
  ok(again.current.length === before.current.length + before.updates.length + adding.length, 'checked again: they are up to date');
  const fw2 = await fwState();
  ok(!fw2.add && !fw2.pick && !fw2.link && /^It’s on the card\./.test(fw2.state), `checked again: the firmware waits for the cart: ${fw2.state}`);
  await shot('04-checked-again-chrome');

  // the PLUGINS folder picked, as the page used to ask: it can't get at the top of the card, so it asks for the card
  await js(`await ParrotUpdate.openFolder(await window.__card.getDirectoryHandle(${JSON.stringify(plugDir)}))`);
  await until(`!document.querySelector('[data-results]').hidden`, 'the lists show for PLUGINS alone');
  const fw3 = await fwState();
  ok(!fw3.add && fw3.pick && (await lists()).current.length === again.current.length, 'PLUGINS picked: the plugins are read, and the firmware asks for the card');
  await shotOf('[data-fw]', '04b-pick-the-card');

  // only the firmware out of date, on a card with nothing else to do: a bad download is caught, then a good one
  await js(`const top = window.__card; for await (const [n, h] of top.entries()) if (h.kind === 'file' && n.toUpperCase() === 'PARROTCART.UF2') await top.removeEntry(n);
    await ParrotUpdate.openFolder(top)`);
  await until(`!document.querySelector('[data-results]').hidden`, 'the lists show');
  ok(await js(`return document.querySelector('[data-ticked]').textContent`) === 'Cart firmware ticked', 'only the firmware is ticked');
  const topFw = () => js(`for await (const [n, h] of window.__card.entries()) if (n.toUpperCase() === 'PARROTCART.UF2') return n + ' ' + await ParrotCard.sha256(new Uint8Array(await (await h.getFile()).arrayBuffer())); return '';`);
  badFirmware = true;
  await js(`await ParrotUpdate.go()`);
  badFirmware = false;
  ok(/match/.test((await fwState()).state) && await topFw() === '', `a bad download never reaches the card: ${(await fwState()).state}`);
  await js(`await ParrotUpdate.go()`);
  ok(await topFw() === `PARROTCART.UF2 ${FW.sha256}`, 'tried again: PARROTCART.UF2 is on the card');
  const doneFw = await js(`return document.querySelector('[data-status]').textContent`);
  ok(doneFw === 'The new firmware is on the card, and the cart’s menu will install it. Eject the card, put it back in the cart and turn it on.', doneFw);
  await shotOf('[data-fw]', '04c-firmware-added');

  // the newest firmware in the cart already: nothing to add
  await js(`const d = await window.__card.getDirectoryHandle(${JSON.stringify(plugDir)}); const w = await (await d.getFileHandle('CART.TXT', { create: true })).createWritable();
    await w.write('parrotcart 1\\nfirmware ${FW.version}\\n'); await w.close(); await ParrotUpdate.openFolder(window.__card)`);
  await until(`!document.querySelector('[data-results]').hidden`, 'the lists show');
  const fw4 = await fwState();
  ok(!fw4.add && !fw4.pick && !fw4.state && fw4.text === `Your cart has firmware ${FW.version}, the newest.`, fw4.text);

  // a phone's width
  await open('/update/', 390, 844);
  await js(`await ParrotUpdate.openFolder(await (await navigator.storage.getDirectory()).getDirectoryHandle('card'))`);
  await until(`!document.querySelector('[data-results]').hidden`, 'the lists show on a phone');
  await shot('08-phone');

  // ---- Safari and Firefox: the folder input, and a zip ----
  await open('/update/');
  await js(`ParrotUpdate.mode('zip')`);
  ok(await js(`return document.querySelector('[data-pick]').hidden && !document.querySelector('[data-pick-files]').hidden`), 'the zip mode shows the folder input');
  await shot('05-start-safari');
  // the input as a browser fills it: each file with its path from the folder picked (PLUGINS here)
  const viaInput = await (async () => {
    try {
      const { root } = await cdp('DOM.getDocument');
      const { nodeId } = await cdp('DOM.querySelector', { nodeId: root.nodeId, selector: '[data-pick-files] input' });
      await cdp('DOM.setFileInputFiles', { nodeId, files: [join(CARD2, plugDir)] });
      await until(`!document.querySelector('[data-results]').hidden`, 'the input reads the folder', 10000);
      return await js(`return document.querySelector('[data-status]').textContent`);
    } catch (e) { return null; }
  })();
  if (viaInput) console.log('     the folder went in through the input itself');
  else {
    console.log('     (Chrome would not fill a folder input here: the files go in as the input gives them)');
    await js(`const list = await (await fetch('/__card2.json')).json();
      const out = [];
      for (const rel of list) {
        const b = await (await fetch('/__card2/' + rel.split('/').map(encodeURIComponent).join('/'))).blob();
        out.push({ path: rel, file: new File([b], rel.split('/').at(-1)) });
      }
      await ParrotUpdate.openFiles(out);`);
    await until(`!document.querySelector('[data-results]').hidden`, 'the lists show');
  }
  const zipLists = await lists();
  ok(zipLists.updates.length === before.updates.length, 'the zip mode finds the same updates');
  const fw5 = await fwState();
  ok(fw5.text === `Your cart has firmware 1.21. The newest is ${FW.version}.` && fw5.add && fw5.checked, `CART.TXT firmware 1.21 shows, and the new one is offered: ${fw5.text}`);
  ok(await js(`return document.querySelector('[data-go]').textContent === 'Make the zip'`), 'the button makes a zip');
  await tickByName(adding.slice(0, 1));
  await shot('06-checked-safari');
  const zipSpin = await js(`ParrotUpdate.go(); const b = document.querySelector('[data-go]');
    return { spinner: b.classList.contains('is-busy') && !!b.querySelector('.upd__spin'), text: b.textContent }`);
  ok(zipSpin.spinner && zipSpin.text === 'Making the zip', `a spinner while the zip is made: ${zipSpin.text}`);
  await until(`!document.querySelector('[data-zip]').hidden || /no zip/.test(document.querySelector('[data-status]').textContent)`, 'the zip is made', 120000);
  ok(await js(`const b = document.querySelector('[data-go]'); return !b.querySelector('.upd__spin') && b.textContent === 'Make the zip'`), 'the spinner stops when the zip is ready');
  console.log('     ' + await js(`return document.querySelector('[data-status]').textContent`));
  const zipNote = await js(`const t = document.querySelector('[data-toast]'), r = t.getBoundingClientRect(), b = document.querySelector('[data-go]').getBoundingClientRect();
    return { shown: !t.hidden, same: t.querySelector('[data-toast-text]').textContent === document.querySelector('[data-status]').textContent,
      state: t.dataset.state, onScreen: r.top >= 0 && r.bottom <= innerHeight, overButton: r.bottom <= b.top && b.top - r.bottom < 80 }`);
  ok(zipNote.shown && zipNote.same && zipNote.state === 'ok' && zipNote.onScreen, 'a note over the button says the zip is ready');
  await shot('07-zip-ready-safari');
  await js(`document.querySelector('[data-zip-link]').click()`);
  let zip;
  for (let i = 0; i < 100 && !zip; i++) {
    await new Promise((r) => setTimeout(r, 100));
    zip = readdirSync(downloads).find((n) => n.endsWith('.zip'));
  }
  ok(!!zip && /^parrot-cart-update-\d{4}-\d\d-\d\d\.zip$/.test(zip), `the zip downloads as ${zip}`);
  if (zip) {
    const z = join(downloads, zip);
    ok(/No errors detected/.test(execFileSync('unzip', ['-t', z], { encoding: 'utf8' })), 'unzip -t passes');
    const out = join(TMP, 'unzipped');
    execFileSync('unzip', ['-q', z, '-d', out]);
    const inZip = files(out);
    const want = updatedPaths.concat(where.filter((p) => adding.slice(0, 1).includes(BY_ID.get(after[p][2])?.name)), ['PARROTCART.UF2']).sort();
    ok(JSON.stringify(inZip) === JSON.stringify(want), `the zip holds ${inZip.join(', ')}`);
    for (const f of inZip) {
      const b = readFileSync(join(out, f));
      if (f === 'PARROTCART.UF2') { ok(sha(b) === FW.sha256, 'the firmware in the zip is the one firmware.json names'); continue; }
      ok(BY_ID.get(idOf(b)) && sha(b) === BY_ID.get(idOf(b)).download.sha256, `${f} in the zip is the registry's file`);
    }
  }
  ok(JSON.stringify(hashes(CARD2)) !== '{}' && files(CARD2).every((f) => existsSync(join(CARD2, f))), 'the card copy was only read');

  // a browser that can't open folders
  await open('/update/');
  await js(`ParrotUpdate.mode('none')`);
  await shot('09-no-folders');

  ok(problems.length === 0, `no errors or policy breaks in the console${problems.length ? ':\n       ' + problems.join('\n       ') : ''}`);
} catch (e) {
  failures++;
  console.log(`FAIL ${e.stack || e}`);
}
console.log(failures ? `${failures} failed` : 'all passed');
ws.close();
process.exit(failures ? 1 : 0);
