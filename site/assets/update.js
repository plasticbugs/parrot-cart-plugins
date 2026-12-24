// The Update page (update/): it reads the plugins in the SD card's /PLUGINS
// folder, holds them up against registry.json (card.js does the sums) and
// updates the ticked ones. Where the browser can write to a folder (Chrome,
// Edge: showDirectoryPicker) it writes each file over the old one and reads it
// back. Where it can only read one (Safari, Firefox: <input webkitdirectory>)
// it makes a zip laid out like the card. Its words are in the page
// (#update-words, from site/copy.toml [update.say]).
//
// The cart's firmware is one more thing to tick, if the cart's is older than
// firmware.json's: PARROTCART.UF2 at the top of the card (or of the zip), and
// the cart's menu installs it. The page can only put it there if the folder
// picked was the card itself. From PLUGINS it can't get at the card's top.
//
// It fetches only this site's files, registry.json, firmware.json and the
// plugins' copies beside their pages, and the page's Content-Security-Policy
// holds it to that. Nothing from the card leaves the browser.
(() => {
  'use strict';
  const C = window.ParrotCard;
  const box = document.querySelector('[data-update]');
  if (!box || !C) return;
  const say = JSON.parse(document.getElementById('update-words').textContent);
  const words = (key, v = {}) => say[key].replace(/\{(\w+)\}/g, (m, k) => (k in v ? String(v[k]) : m));
  const $ = (sel, el = box) => el.querySelector(sel);
  const $$ = (sel, el = box) => Array.from(el.querySelectorAll(sel));
  const folders = JSON.parse(box.dataset.folders || '{}');
  const siteRoot = new URL(box.dataset.root, location.href);
  const keyed = (key) => Object.assign(new Error(key), { key });
  const upper = (s) => s.toUpperCase();

  // ---- this site's files only ----

  async function get(url) {
    const u = new URL(url, location.href);
    if (u.origin !== location.origin) throw keyed('fail_download');
    const r = await fetch(u, { cache: 'no-cache', credentials: 'same-origin' });
    if (!r.ok) throw keyed('fail_download');
    return r;
  }

  // a plugin's download.url is on the site registry.json names; the same path here is our copy
  function ownCopy(reg, p) {
    const base = String(reg.url || '').replace(/registry\.json$/, '');
    const url = String(p.download.url || '');
    if (!base || !url.startsWith(base)) throw keyed('fail_download');
    return new URL(url.slice(base.length), siteRoot);
  }

  // the plugin's file, checked against registry.json before anything is written
  async function fetchPlugin(reg, p) {
    const data = new Uint8Array(await (await get(ownCopy(reg, p))).arrayBuffer());
    if (data.length !== p.download.size || await C.sha256(data) !== p.download.sha256) throw keyed('fail_match');
    const [code, h] = C.parse(data.subarray(0, C.HEAD), data.length);
    if (code !== C.OK || h.id !== p.id || h.version !== p.version) throw keyed('fail_match');
    return data;
  }

  // the cart's firmware, checked against firmware.json. Every cart takes this file name (1.22 on takes others too).
  const FW_NAME = 'PARROTCART.UF2';
  async function fetchFirmware(fw) {
    const data = new Uint8Array(await (await get(new URL(`firmware/${FW_NAME}`, siteRoot))).arrayBuffer());
    if (data.length !== fw.size || await C.sha256(data) !== fw.sha256) throw keyed('fail_match');
    return data;
  }
  const fetchItem = (reg, it) => (it.kind === 'firmware' ? fetchFirmware(it.fw) : fetchPlugin(reg, it.plugin));

  // ---- the page ----

  const status = (s) => { $('[data-status]').textContent = s; };

  // The note over the update button: what the status line at the top says,
  // where the eye is when an update ends. The status line is the one screen
  // readers hear, so the note is hidden from them.
  const toast = $('[data-toast]');
  let toastTimer = 0;
  const toastOff = () => { clearTimeout(toastTimer); toast.hidden = true; };
  const toastLater = (ms) => { clearTimeout(toastTimer); toastTimer = setTimeout(toastOff, ms); };
  function pop(s, bad) {
    status(s);
    if (!s) return;
    $('[data-toast-text]').textContent = s;
    toast.dataset.state = bad ? 'bad' : 'ok';
    toast.hidden = false;
    toast.classList.remove('is-in');
    void toast.offsetWidth;                 // so the slide plays again for a second note
    toast.classList.add('is-in');
    toastLater(8000);
  }
  const canWrite = typeof window.showDirectoryPicker === 'function';
  const canRead = 'webkitdirectory' in document.createElement('input');
  let mode = canWrite ? 'write' : canRead ? 'zip' : 'none';
  const input = $('[data-pick-files] input');
  let card = null;          // what was read: see readHandle() and readFiles()
  let busy = false;

  function showMode() {
    $$('[data-mode]').forEach((el) => { el.hidden = el.dataset.mode !== mode; });
    $('[data-pick]').hidden = mode !== 'write';
    $('[data-pick-files]').hidden = mode !== 'zip';
  }

  const data = (async () => {
    if (!window.isSecureContext || !(window.crypto && window.crypto.subtle)) throw keyed('not_secure');
    const [reg, fw] = await Promise.all([
      get(box.dataset.registry).then((r) => r.json()).catch(() => { throw keyed('no_list'); }),
      get(box.dataset.firmware).then((r) => r.json()).catch(() => null),
    ]);
    return { reg, fw };
  })();
  data.catch((e) => status(words(e.key || 'no_list')));

  function el(tag, attrs, ...kids) {
    const e = document.createElement(tag);
    for (const [k, v] of Object.entries(attrs || {})) {
      if (v === null || v === undefined || v === false) continue;
      if (k === 'class') e.className = v;
      else if (k === 'text') e.textContent = v;
      else e.setAttribute(k, v === true ? '' : v);
    }
    for (const k of kids) if (k !== null && k !== undefined) e.append(k);
    return e;
  }

  // a plugin's 8x8 icon, as the site draws it (tools/tvscreen.py _path)
  function icon(hexstr) {
    const svg = $('template[data-icon]').content.firstElementChild.cloneNode(true);
    if (/^[0-9a-f]{16}$/.test(hexstr || '') && hexstr !== '0'.repeat(16)) {
      let d = '';
      for (let y = 0; y < 8; y++) {
        const b = parseInt(hexstr.substr(2 * y, 2), 16);
        for (let x = 0; x < 8;) {
          if (b >> (7 - x) & 1) {
            const s = x;
            while (x < 8 && b >> (7 - x) & 1) x++;
            d += `M${s} ${y}h${x - s}v1h${s - x}z`;
          } else x++;
        }
      }
      svg.querySelector('path').setAttribute('d', d);
    }
    return svg;
  }

  // ---- reading the card ----

  // Chrome and Edge: the folder picked, the card's top folder or its PLUGINS
  async function readHandle(dir) {
    let plug = null, uf2 = null;
    for await (const [name, h] of dir.entries()) {
      if (h.kind === 'directory' && upper(name) === 'PLUGINS') plug = h;
      else if (h.kind === 'file' && upper(name) === FW_NAME) uf2 = h;
    }
    const top = plug ? dir : upper(dir.name) === 'PLUGINS' ? null : dir;
    if (!plug && !top) plug = dir;
    const c = { kind: 'write', picked: dir, top, plug, plugins: plug ? plug.name : null, files: [], dirs: [], cartFile: null, uf2: top ? uf2 : null };
    async function walk(d, path, depth) {
      for await (const [name, h] of d.entries()) {
        if (name.startsWith('.')) continue;          // macOS's ._ files and the like, as the menu skips them
        const p = `${path}/${name}`;
        if (h.kind === 'directory') {
          if (depth < 8) { c.dirs.push(p); await walk(h, p, depth + 1); }
        } else if (/\.cvp$/i.test(name)) c.files.push({ path: p, handle: h });
        else if (depth === 0 && upper(name) === 'CART.TXT') c.cartFile = h;
      }
    }
    if (plug) await walk(plug, plug.name, 0);
    return c;
  }

  // Safari and Firefox: every file under the folder picked, with its path from there
  // (a File from the picker, or {file, path} from the tests)
  function readFiles(list) {
    const all = Array.from(list, (x) => (x instanceof File
      ? { file: x, parts: (x.webkitRelativePath || x.name).split('/') } : { file: x.file, parts: x.path.split('/') }));
    const picked = all.length ? all[0].parts[0] : '';
    const c = { kind: 'zip', picked: { name: picked }, plugins: null, files: [], dirs: [], cartFile: null, uf2: null };
    let cut = -1;
    if (all.some((a) => a.parts.length > 2 && upper(a.parts[1]) === 'PLUGINS')) cut = 1;
    else if (upper(picked) === 'PLUGINS') cut = 0;
    if (cut < 0) return c;
    if (cut === 1) c.uf2 = (all.find((a) => a.parts.length === 2 && upper(a.parts[1]) === FW_NAME) || { file: null }).file;
    const dirs = new Set();
    for (const a of all) {
      const parts = a.parts.slice(cut);
      if (parts.length < 2 || upper(parts[0]) !== 'PLUGINS' || parts.some((x) => x.startsWith('.'))) continue;
      c.plugins = c.plugins || parts[0];
      for (let i = 2; i < parts.length; i++) dirs.add(parts.slice(0, i).join('/'));
      const name = parts[parts.length - 1];
      if (/\.cvp$/i.test(name)) c.files.push({ path: parts.join('/'), file: a.file });
      else if (parts.length === 2 && upper(name) === 'CART.TXT') c.cartFile = a.file;
    }
    if (cut === 0) c.plugins = picked;
    c.dirs = Array.from(dirs);
    return c;
  }

  async function readHeaders(c) {
    let done = 0;
    for (const f of c.files) {
      status(words('reading', { done: ++done, count: c.files.length }));
      const file = f.file || await f.handle.getFile();
      f.size = file.size;
      [f.code, f.header] = C.parse(new Uint8Array(await file.slice(0, C.HEAD).arrayBuffer()), file.size);
    }
    c.cart = null;
    if (c.cartFile) {
      try {
        const file = c.cartFile.getFile ? await c.cartFile.getFile() : c.cartFile;
        if (file.size < 4096) c.cart = C.cartTxt(await file.text());
      } catch (e) { c.cart = null; }
    }
  }

  // is the newest firmware on the card already, for the cart to install?
  async function firmwareWaits(c, fw) {
    if (!fw || !c.uf2) return false;
    try {
      const file = c.uf2.getFile ? await c.uf2.getFile() : c.uf2;
      return file.size === fw.size && await C.sha256(new Uint8Array(await file.arrayBuffer())) === fw.sha256;
    } catch (e) { return false; }
  }

  async function check(read) {
    if (busy) return;
    busy = true;
    lock(true);
    toastOff();
    $('[data-results]').hidden = true;
    try {
      const { reg, fw } = await data;
      const c = await read();
      await readHeaders(c);
      c.waits = await firmwareWaits(c, fw);
      card = c;
      show(c, reg, fw);
    } catch (e) {
      status(words(e.key || 'cant_read'));
    } finally {
      busy = false;
      lock(false);
    }
  }

  // ---- the lists ----

  const ticks = new Map();         // a tick box: its item
  const rows = new Map();          // an item: its row's status cell

  const code = (s) => el('code', { class: 'code', text: s });
  const muted = (s) => el('span', { class: 'muted', text: s });

  function pluginCell(item) {
    const name = item.plugin
      ? el('a', { href: `${box.dataset.root}plugins/${encodeURIComponent(item.id)}/`, text: item.name })
      : el('span', { text: item.name });
    return el('div', { class: 'upd__plugin' }, icon(item.icon || (item.plugin && item.plugin.icon)), name);
  }

  // a list's rows: cells(item) gives {column: content}, and the page's table says which columns, in order
  function fill(list, items, cells) {
    const group = $(`[data-group="${list}"]`);
    const body = $(`[data-list="${list}"] tbody`);
    const cols = $$(`[data-list="${list}"] thead th`).map((th) => [th.dataset.col, th.textContent]);
    body.replaceChildren();
    group.hidden = !items.length;
    $('[data-n]', group).textContent = items.length ? `(${items.length})` : '';
    for (const item of items) {
      const c = cells(item);
      body.append(el('tr', {}, ...cols.map(([k, label]) =>
        el('td', { 'data-label': label, 'data-col': k, class: k === 'tick' ? 'upd__tick' : null }, c[k] === undefined ? '' : c[k]))));
    }
  }

  function tick(item, on, kind) {
    const box = el('input', { type: 'checkbox', 'aria-label': item.name });
    box.checked = on;
    item.kind = kind;
    if (item.clash) box.disabled = true;
    box.addEventListener('change', count);
    ticks.set(box, item);
    return box;
  }

  function said(item, first) {
    const s = el('span', { class: 'upd__state', 'data-state': '' });
    rows.set(item, s);
    return el('div', {}, first, s);
  }

  function show(c, reg, fw) {
    ticks.clear();
    rows.clear();
    const r = C.compare(c, reg, folders);
    const found = c.files.length;
    const lines = [found === 0 ? words('found_none') : found === 1 ? words('found_one') : words('found', { count: found })];
    if (!c.plugins) lines.unshift(words('no_folder', { folder: c.picked.name }));
    else if (found) {
      const n = r.updates.length;
      lines.push(n === 0 ? words('updates_none') : n === 1 ? words('updates_one') : words('updates', { count: n }));
    }

    // the firmware, from CART.TXT (firmware 1.21 on writes it)
    const fwBox = $('[data-fw]');
    let fwTick = null;
    fwBox.hidden = !fw || !c.plugins;
    if (fw && c.plugins) {
      const have = c.cart && c.cart.firmware;
      const newest = have && C.vercmp(have, fw.version) >= 0;
      // no CART.TXT: the firmware is older than 1.21, which is only out of date once 1.21 is out
      const unsure = !have && C.vercmp(fw.version, '1.21') < 0;
      const old = !newest && !unsure;
      const canAdd = c.kind === 'zip' || !!c.top;
      $('[data-fw-text]').textContent = unsure ? words('firmware_unknown', { latest: fw.version })
        : !have ? words('firmware_old', { latest: fw.version })
          : newest ? words('firmware_newest', { have }) : words('firmware_have', { have, latest: fw.version });
      const link = $('[data-fw-link]');
      link.hidden = !!newest || c.waits;
      if (/^https:\/\/[^\s"'<>`]+$/.test(fw.support || '')) link.href = fw.support;
      else link.hidden = true;
      fwBox.dataset.state = newest ? 'ok' : unsure ? 'unsure' : 'old';
      if (old && !c.waits) lines.push(words('firmware_line', { latest: fw.version }));
      // the tick box, or what to do first
      const item = { name: words('firmware_tick', { latest: fw.version }), path: FW_NAME, fw };
      const offer = old && !c.waits && canAdd;
      $('[data-fw-pick]').hidden = !(old && !canAdd);
      $('[data-fw-add]').hidden = !offer;
      if (offer) {
        fwTick = tick(item, true, 'firmware');
        $('[data-fw-add]').replaceChildren(fwTick, el('span', { text: item.name }));
      }
      const state = $('[data-fw-state]');
      state.textContent = old && c.waits ? words('firmware_waits') : '';
      state.dataset.state = old && c.waits ? 'added' : '';
      rows.set(item, state);
    }
    status(lines.join(' '));

    fill('updates', r.updates, (it) => ({
      tick: tick(it, true, 'update'), plugin: said(it, pluginCell(it)), have: code(it.version), latest: code(it.latest),
      notes: it.notes ? el('span', { class: 'upd__notes', text: it.notes }) : '', file: code(it.path) }));
    fill('twice', r.twice, (it) => ({ plugin: pluginCell(it),
      files: el('ul', { class: 'upd__copies' }, ...it.copies.map((x) => el('li', { text: words('copy', x) }))) }));
    fill('fresh', r.fresh, (it) => ({ tick: tick(it, false, 'add'),
      plugin: said(it, it.clash ? el('div', {}, pluginCell(it), muted(words('clash', { path: it.clash }))) : pluginCell(it)),
      version: code(it.plugin.version), folder: code(it.folder) }));
    fill('newer', r.newer, (it) => ({ plugin: pluginCell(it), have: code(it.version), latest: code(it.latest), file: code(it.path) }));
    fill('unknown', r.unknown, (it) => ({ plugin: pluginCell(it), id: code(it.id), version: code(it.version), file: code(it.path) }));
    fill('bad', r.unreadable, (it) => ({ file: code(it.path),
      why: it.code === C.EMAGIC ? words('why_magic') : it.code === C.ESIZE ? words('why_size') : words('why_id') }));
    fill('current', r.current, (it) => ({
      plugin: it.released ? pluginCell(it) : el('div', {}, pluginCell(it), muted(words('not_released'))),
      version: code(it.version), file: code(it.path) }));

    $('[data-zip]').hidden = true;
    $('[data-go]').textContent = c.kind === 'write' ? words('write_button') : words('zip_button');
    $('[data-bar]').hidden = !(r.updates.length || r.fresh.length || fwTick);
    $('[data-again]').hidden = false;
    $('[data-results]').hidden = false;
    count();
  }

  // the plugins, then the firmware
  const ticked = () => Array.from(ticks).filter(([b]) => b.checked && !b.disabled).map(([, it]) => it)
    .sort((a, b) => (a.kind === 'firmware') - (b.kind === 'firmware'));

  const plugins = (items) => items.filter((it) => it.kind !== 'firmware').length;

  function count() {
    if (busy) { $('[data-go]').disabled = true; return; }   // the count stays as it was while an update runs
    const items = ticked();
    const n = plugins(items);
    $('[data-ticked]').textContent = items.length > n
      ? (n === 0 ? words('ticked_firmware') : n === 1 ? words('ticked_firmware_one') : words('ticked_firmware_more', { count: n }))
      : n === 0 ? words('ticked_none') : n === 1 ? words('ticked_one') : words('ticked', { count: n });
    $('[data-go]').disabled = busy || items.length === 0;
  }

  function lock(on) {
    ticks.forEach((it, b) => { b.disabled = on || !!it.clash; });
    for (const b of [$('[data-pick]'), $('[data-fw-pick] button'), $('[data-again]'), input]) b.disabled = on;
    $('[data-pick-files]').classList.toggle('is-off', on);
    count();
  }

  // The update button while it works: a spinner and what it's doing, until the
  // note pops up over it at the end
  function working(on) {
    const b = $('[data-go]');
    const write = card.kind === 'write';
    const label = !on ? (write ? words('write_button') : words('zip_button'))
      : write ? words('write_busy') : words('zip_busy');
    b.classList.toggle('is-busy', on);
    if (on) b.setAttribute('aria-busy', 'true'); else b.removeAttribute('aria-busy');
    b.replaceChildren(...(on ? [el('span', { class: 'upd__spin', 'aria-hidden': 'true' })] : []), label);
    if (on) { toastOff(); status(label); }
  }

  function mark(item, key, v, bad) {
    const s = rows.get(item);
    if (!s) return;
    s.textContent = words(key, v || {});
    s.dataset.state = bad ? 'bad' : key === 'firmware_waits' ? 'added' : key;
  }

  // ---- updating ----

  async function childDir(dir, name) {
    for await (const [n, h] of dir.entries()) if (h.kind === 'directory' && upper(n) === upper(name)) return h;
    return dir.getDirectoryHandle(name, { create: true });
  }

  // a new plugin's file: in its folder, made if it isn't there, and never over another file
  async function newFile(item) {
    const parts = item.path.split('/');
    let dir = card.plug;
    if (!dir) dir = card.plug = await childDir(card.top, parts[0]);
    for (const part of parts.slice(1, -1)) dir = await childDir(dir, part);
    const name = parts[parts.length - 1];
    for await (const [n] of dir.entries()) if (upper(n) === upper(name)) throw keyed('fail_clash');
    return dir.getFileHandle(name, { create: true });
  }

  // the firmware's file at the top of the card, over an older one waiting there
  async function firmwareFile() {
    for await (const [n, h] of card.top.entries()) if (h.kind === 'file' && upper(n) === FW_NAME) return h;
    return card.top.getFileHandle(FW_NAME, { create: true });
  }

  async function write(items, reg) {
    const root = card.picked;
    if (await root.queryPermission({ mode: 'readwrite' }) !== 'granted'
        && await root.requestPermission({ mode: 'readwrite' }) !== 'granted') {
      pop(words('fail_permission'), true);
      return;
    }
    let ok = 0, failed = 0, firmware = false;
    for (const it of items) {
      try {
        mark(it, 'downloading');
        const bytes = await fetchItem(reg, it);
        mark(it, 'writing');
        let handle;
        try {
          handle = it.kind === 'firmware' ? await firmwareFile() : it.kind === 'add' ? await newFile(it) : card.files.find((f) => f.path === it.path).handle;
          const w = await handle.createWritable();
          await w.write(bytes);
          await w.close();
        } catch (e) {
          throw e.key ? e : keyed('fail_write');
        }
        mark(it, 'checking');
        const back = new Uint8Array(await (await handle.getFile()).arrayBuffer());
        if (back.length !== bytes.length || await C.sha256(back) !== (it.kind === 'firmware' ? it.fw : it.plugin.download).sha256) throw keyed('fail_verify');
        if (it.kind === 'firmware') mark(it, 'firmware_waits');
        else if (it.kind === 'add') mark(it, 'added');
        else mark(it, 'updated', { version: it.plugin.version });
        for (const [b, x] of ticks) if (x === it) b.checked = false;      // done: not to be written again
        if (it.kind === 'firmware') firmware = true; else ok++;
      } catch (e) {
        mark(it, e.key || 'fail_write', null, true);
        failed++;
      }
    }
    pop([ok === 1 ? words('done_one') : ok ? words('done', { count: ok }) : '',
      firmware ? words('done_firmware') : '', ok || firmware ? words('done_eject') : '',
      failed ? words('done_failed', { count: failed }) : ''].filter(Boolean).join(' '), failed > 0);
  }

  let zipUrl = null;
  async function zip(items, reg) {
    const files = [];
    for (const it of items) {
      try {
        mark(it, 'downloading');
        files.push({ path: it.path, data: await fetchItem(reg, it) });
        mark(it, 'zipped');
      } catch (e) {
        mark(it, e.key || 'fail_download', null, true);
      }
    }
    if (!files.length) { pop(words('zip_none'), true); return; }
    if (zipUrl) URL.revokeObjectURL(zipUrl);
    zipUrl = URL.createObjectURL(new Blob(C.zip(files, new Date()), { type: 'application/zip' }));
    const day = new Date();
    const stamp = [day.getFullYear(), day.getMonth() + 1, day.getDate()].map((n) => String(n).padStart(2, '0')).join('-');
    const link = $('[data-zip-link]');
    link.href = zipUrl;
    link.download = `parrot-cart-update-${stamp}.zip`;
    $('[data-zip-files]').replaceChildren(...files.map((f) => el('li', {}, code(f.path))));
    const firmware = files.some((f) => f.path === FW_NAME);
    const n = files.length - (firmware ? 1 : 0);
    $('[data-zip-steps]').hidden = n === 0;             // (they're about its PLUGINS folder)
    $('[data-zip-fw]').hidden = !firmware;
    $('[data-zip]').hidden = false;
    const failed = items.length - files.length;
    pop([firmware ? (n === 0 ? words('zip_firmware') : n === 1 ? words('zip_firmware_one') : words('zip_firmware_more', { count: n }))
      : n === 1 ? words('zip_one') : words('zip', { count: n }),
      failed ? words('done_failed', { count: failed }) : ''].filter(Boolean).join(' '), failed > 0);
    $('[data-zip]').scrollIntoView({ block: 'start', behavior: 'smooth' });
    link.focus({ preventScroll: true });
  }

  async function go() {
    const items = ticked();
    if (busy || !items.length) return;
    busy = true;
    lock(true);
    working(true);
    items.forEach((it) => mark(it, 'waiting'));
    try {
      const { reg } = await data;
      if (card.kind === 'write') await write(items, reg);
      else await zip(items, reg);
    } finally {
      busy = false;
      working(false);
      lock(false);
    }
  }

  // ---- the buttons ----

  const pick = async () => {
    let dir;
    try {
      dir = await window.showDirectoryPicker({ id: 'parrot-cart-sd', mode: 'readwrite' });
    } catch (e) {
      if (e.name !== 'AbortError') status(words('cant_read'));
      return;
    }
    check(() => readHandle(dir));
  };
  $('[data-pick]').addEventListener('click', pick);
  $('[data-fw-pick] button').addEventListener('click', pick);
  input.addEventListener('change', () => {
    const files = Array.from(input.files);
    input.value = '';           // so picking the same folder again reads it again
    if (files.length) check(() => Promise.resolve(readFiles(files)));
  });
  $('[data-again]').addEventListener('click', () => {
    if (card && card.kind === 'write') check(() => readHandle(card.picked));
    else input.click();
  });
  $('[data-go]').addEventListener('click', go);
  $('[data-toast-x]').addEventListener('click', toastOff);
  document.addEventListener('keydown', (e) => { if (e.key === 'Escape' && !toast.hidden) toastOff(); });
  toast.addEventListener('mouseenter', () => clearTimeout(toastTimer));
  toast.addEventListener('mouseleave', () => { if (!toast.hidden) toastLater(4000); });

  showMode();
  status(mode === 'none' ? '' : words('loading'));
  data.then(() => { if (!card) status(''); }, () => {});

  // for the tests (tests/update_page.mjs): a folder handle or a list of files, as the pickers give them
  window.ParrotUpdate = {
    mode: (m) => { mode = m; showMode(); },
    openFolder: (dir) => check(() => readHandle(dir)),
    openFiles: (files) => check(() => Promise.resolve(readFiles(files))),
    go,
  };
})();
