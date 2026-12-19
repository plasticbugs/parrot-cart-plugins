// card.js: what the Update page (update/) needs to know about an SD card,
// with no page in sight, so node can test it (tests/card.test.mjs).
//
//   parse(bytes, size)  a .CVP's header as tools/cvp.py parse() reads it,
//                       from the file's first 512 bytes and its size
//   vercmp(a, b)        tools/cvp.py vercmp(): the cart's cvp_vercmp()
//   compare(card, registry, folders)
//                       the plugins on a card against registry.json
//   whatsNew(notes)     a release's notes in one line
//   cartTxt(text)       /PLUGINS/CART.TXT (firmware 1.21 on) as {key: value}
//   zip(files, date)    a zip with nothing compressed, as Uint8Array parts
//   sha256(bytes)       hex, by the browser's (or node's) crypto
//
// Keep parse() and vercmp() in step with tools/cvp.py: the test runs both
// over every real .CVP it can find and they must agree.
(function (root) {
  'use strict';

  const HEAD = 512;                   // what parse() needs: mkcvp.py's header
  const HDR_MIN = 280;                // plugins.h CVP_HDR_MIN
  const HDR_README = 288;
  const EXTS = 8;
  const OK = 0, EMAGIC = -1, ESIZE = -2, EID = -3;
  const MAGIC = [0x43, 0x56, 0x50, 0x4c, 0x55, 0x47, 0, 0];     // CVPLUG\0\0
  const ID_CHARS = /^[a-z0-9.\-_]*$/;

  const u32 = (b, o) => (b[o] | b[o + 1] << 8 | b[o + 2] << 16 | b[o + 3] << 24) >>> 0;
  const hex = (b, from, to) => Array.from(b.subarray(from, to), (x) => x.toString(16).padStart(2, '0')).join('');

  // plugins.c text(): up to the first 0 of an n-byte field, ? for a byte outside 32-126
  function text(b, off, n) {
    const lim = Math.min(off + n, b.length);
    let s = '', bad = false;
    for (let i = off; i < lim && b[i] !== 0; i++) {
      const c = b[i];
      if (c < 32 || c > 126) { bad = true; s += '?'; } else s += String.fromCharCode(c);
    }
    return [s, bad];
  }

  function idOk(s) {
    const dot = s.indexOf('.');
    return dot > 0 && dot + 1 < s.length && ID_CHARS.test(s);
  }

  // [code, fields], the fields named as cvp.py names them
  function parse(bytes, size) {
    const b = bytes instanceof Uint8Array ? bytes : new Uint8Array(bytes);
    const p = {
      hdr_size: 0, api: 0, image_size: 0, sha256: '', id: '', name: '', version: '', dev: '', home: '',
      ext: Array(EXTS).fill(''), flags: 0, icon: '00'.repeat(8), file_icon: '00'.repeat(8), nonascii: [],
      readme_off: 0, readme_len: 0,
    };
    if (size < HDR_MIN) return [ESIZE, p];
    if (MAGIC.some((x, i) => b[i] !== x)) return [EMAGIC, p];
    p.hdr_size = u32(b, 8);
    p.api = u32(b, 12);
    p.image_size = u32(b, 16);
    p.sha256 = hex(b, 20, 52);
    for (const [key, off, n] of [['id', 52, 32], ['name', 84, 32], ['version', 116, 16], ['dev', 132, 32], ['home', 164, 32]]) {
      const [s, bad] = text(b, off, n);
      p[key] = s;
      if (bad) p.nonascii.push(key);
    }
    for (let i = 0; i < EXTS; i++) {
      const [s, bad] = text(b, 196 + 8 * i, 8);
      p.ext[i] = s;
      if (bad) p.nonascii.push('opens');
    }
    p.flags = u32(b, 260);
    p.icon = hex(b, 264, 272);
    p.file_icon = hex(b, 272, 280);
    if (p.hdr_size >= HDR_README && size >= HDR_README) {
      p.readme_off = u32(b, 280);
      p.readme_len = u32(b, 284);
    }
    p.name_raw = p.name;
    p.version_raw = p.version;
    if (!p.name) p.name = p.id;
    if (!p.version) p.version = '?';
    if (p.hdr_size < HDR_MIN || p.hdr_size + p.image_size > size) return [ESIZE, p];
    if (!idOk(p.id)) return [EID, p];
    return [OK, p];
  }

  // the first three numbers, as digit strings without leading zeros, so any length compares right
  function nums(s) {
    const out = [];
    let i = 0;
    for (let k = 0; k < 3; k++) {
      const from = i;
      while (i < s.length && s.charCodeAt(i) >= 48 && s.charCodeAt(i) <= 57) i++;
      out.push(s.slice(from, i).replace(/^0+/, ''));
      if (i < s.length && s[i] === '.') i++;
    }
    return out;
  }

  function vercmp(a, b) {
    const x = nums(String(a)), y = nums(String(b));
    for (let k = 0; k < 3; k++) {
      if (x[k].length !== y[k].length) return x[k].length < y[k].length ? -1 : 1;
      if (x[k] !== y[k]) return x[k] < y[k] ? -1 : 1;
    }
    return 0;
  }

  // the first line of a release's notes that says something, as plain text
  function whatsNew(notes) {
    for (let line of String(notes || '').split('\n')) {
      line = line.trim();
      if (!line || line.startsWith('#') || line.endsWith(':') || /^source:/i.test(line)) continue;
      return line.replace(/^([-*+]|\d+\.)\s+/, '')
        .replace(/\*\*(.+?)\*\*/g, '$1').replace(/`([^`]+)`/g, '$1').replace(/\[([^\]]+)\]\([^)]*\)/g, '$1');
    }
    return '';
  }

  // CART.TXT: ASCII lines of "key value"
  function cartTxt(s) {
    const out = {};
    for (const raw of String(s).split('\n')) {
      const line = raw.replace(/\r$/, '').trim();
      const m = /^([A-Za-z0-9_.-]+)\s+(.*)$/.exec(line);
      if (m && !(m[1].toLowerCase() in out)) out[m[1].toLowerCase()] = m[2].trim();
    }
    return out;
  }

  const byName = (a, b) => a.name.toLowerCase().localeCompare(b.name.toLowerCase()) || (a.path || '').localeCompare(b.path || '');
  const byPath = (a, b) => (a.path < b.path ? -1 : a.path > b.path ? 1 : 0);
  const upper = (s) => s.toUpperCase();

  // the folder for a plugin of the registry: the first of its tags that has one, else /PLUGINS
  function folderFor(plugin, folders) {
    for (const t of plugin.tags || []) if (folders && folders[t]) return folders[t].replace(/^\/+|\/+$/g, '');
    return 'PLUGINS';
  }

  // The plugins on a card against the registry. card is
  //   {files: [{path, size, code, header}], dirs: [path], plugins: 'PLUGINS' (as the card spells it) or null}
  // where a path runs from the card's top folder, like PLUGINS/ARCADE/DKONG.CVP.
  // Each plugin of the card lands in one list; a plugin of the registry the card doesn't have is in fresh.
  function compare(card, registry, folders) {
    const reg = new Map((registry.plugins || []).map((p) => [p.id, p]));
    const out = { updates: [], current: [], newer: [], twice: [], unknown: [], unreadable: [], fresh: [] };
    const byId = new Map();
    for (const f of card.files) {
      if (f.code !== OK) {
        out.unreadable.push({ path: f.path, name: f.path.split('/').pop(), code: f.code });
        continue;
      }
      if (!byId.has(f.header.id)) byId.set(f.header.id, []);
      byId.get(f.header.id).push(f);
    }
    for (const [id, files] of byId) {
      const plugin = reg.get(id);
      const h = files[0].header;
      const name = plugin ? plugin.name : h.name;
      if (files.length > 1) {
        out.twice.push({ id, name, plugin, copies: files.map((f) => ({ path: f.path, version: f.header.version })).sort(byPath) });
        continue;
      }
      const f = files[0];
      const item = { id, name, plugin, path: f.path, version: h.version, icon: h.icon };
      if (!plugin) { out.unknown.push(item); continue; }
      const c = vercmp(h.version, plugin.version);
      if (c < 0) out.updates.push(Object.assign(item, { latest: plugin.version, notes: whatsNew(plugin.notes) }));
      else if (c > 0) out.newer.push(Object.assign(item, { latest: plugin.version }));
      else out.current.push(Object.assign(item, { released: !plugin.image || h.sha256 === plugin.image.sha256 }));
    }
    // the ones to add: in the folder for their kind, spelled as the card spells it if it's there
    const spelled = new Map();
    const top = card.plugins || 'PLUGINS';
    for (const d of [top].concat(card.dirs || [])) spelled.set(upper(d), d);
    const taken = new Map(card.files.map((f) => [upper(f.path), f.path]));
    for (const plugin of reg.values()) {
      if (byId.has(plugin.id)) continue;
      const want = folderFor(plugin, folders).split('/');
      want[0] = top;
      const folder = spelled.get(upper(want.join('/'))) || want.join('/');
      const path = `${folder}/${plugin.download.name}`;
      out.fresh.push({ id: plugin.id, name: plugin.name, plugin, folder, path, clash: taken.get(upper(path)) || null });
    }
    for (const k of Object.keys(out)) out[k].sort(byName);
    return out;
  }

  // ---- a zip with nothing compressed ----

  let table = null;
  function crc32(b) {
    if (!table) {
      table = new Uint32Array(256);
      for (let n = 0; n < 256; n++) {
        let c = n;
        for (let k = 0; k < 8; k++) c = c & 1 ? 0xedb88320 ^ (c >>> 1) : c >>> 1;
        table[n] = c >>> 0;
      }
    }
    let c = 0xffffffff;
    for (let i = 0; i < b.length; i++) c = table[(c ^ b[i]) & 0xff] ^ (c >>> 8);
    return (c ^ 0xffffffff) >>> 0;
  }

  // files: [{path: 'PLUGINS/ARCADE/DKONG.CVP', data: Uint8Array}]. The folders get entries of their
  // own, so an unzipper makes them even if it skips files. Returns the parts, for a Blob or a Buffer.
  function zip(files, date) {
    const d = date || new Date();
    const time = d.getHours() << 11 | d.getMinutes() << 5 | (d.getSeconds() >> 1);
    const day = Math.max(0, d.getFullYear() - 1980) << 9 | (d.getMonth() + 1) << 5 | d.getDate();
    const enc = new TextEncoder();
    const entries = [];
    const seen = new Set();
    for (const f of files) {
      const parts = f.path.split('/');
      for (let i = 1; i < parts.length; i++) {
        const dir = parts.slice(0, i).join('/') + '/';
        if (!seen.has(dir)) { seen.add(dir); entries.push({ path: dir, data: new Uint8Array(0), dir: true }); }
      }
      if (seen.has(f.path)) throw new Error(`${f.path} is in the zip twice`);
      seen.add(f.path);
      entries.push({ path: f.path, data: f.data, dir: false });
    }
    const out = [], central = [];
    let at = 0;
    for (const e of entries) {
      const name = enc.encode(e.path);
      const crc = crc32(e.data);
      const head = new DataView(new ArrayBuffer(30));
      head.setUint32(0, 0x04034b50, true);
      head.setUint16(4, 10, true);              // the version needed: stored
      head.setUint16(6, 0x0800, true);          // the name is UTF-8
      head.setUint16(8, 0, true);               // stored
      head.setUint16(10, time, true);
      head.setUint16(12, day, true);
      head.setUint32(14, crc, true);
      head.setUint32(18, e.data.length, true);
      head.setUint32(22, e.data.length, true);
      head.setUint16(26, name.length, true);
      head.setUint16(28, 0, true);
      const cen = new DataView(new ArrayBuffer(46));
      cen.setUint32(0, 0x02014b50, true);
      cen.setUint16(4, 20, true);               // made by: MS-DOS (FAT), as the card is
      cen.setUint16(6, 10, true);
      cen.setUint16(8, 0x0800, true);
      cen.setUint16(10, 0, true);
      cen.setUint16(12, time, true);
      cen.setUint16(14, day, true);
      cen.setUint32(16, crc, true);
      cen.setUint32(20, e.data.length, true);
      cen.setUint32(24, e.data.length, true);
      cen.setUint16(28, name.length, true);
      cen.setUint32(38, e.dir ? 0x10 : 0x20, true);   // FAT's directory or archive bit
      cen.setUint32(42, at, true);
      out.push(new Uint8Array(head.buffer), name, e.data);
      central.push(new Uint8Array(cen.buffer), name);
      at += 30 + name.length + e.data.length;
    }
    const size = central.reduce((n, p) => n + p.length, 0);
    const end = new DataView(new ArrayBuffer(22));
    end.setUint32(0, 0x06054b50, true);
    end.setUint16(8, entries.length, true);
    end.setUint16(10, entries.length, true);
    end.setUint32(12, size, true);
    end.setUint32(16, at, true);
    return out.concat(central, [new Uint8Array(end.buffer)]);
  }

  async function sha256(bytes) {
    const d = await root.crypto.subtle.digest('SHA-256', bytes);
    return hex(new Uint8Array(d), 0, 32);
  }

  const api = { HEAD, OK, EMAGIC, ESIZE, EID, parse, idOk, vercmp, whatsNew, cartTxt, folderFor, compare, crc32, zip, sha256 };
  if (typeof module === 'object' && module.exports) module.exports = api;
  else root.ParrotCard = api;
})(typeof globalThis !== 'undefined' ? globalThis : this);
