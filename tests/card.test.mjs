// The Update page's sums (site/assets/card.js), checked with node:
//
//   node tests/card.test.mjs [FOLDER ...]
//
// - parse() against tools/cvp.py parse() on every .CVP in the site's plugins/,
//   in each FOLDER given (searched all the way down) and in PARROTCART_CVP_DIRS
//   (folders split by ':'), and on made-up headers for each way a file can be
//   wrong. The two must agree on every field of every file.
// - vercmp() against cvp.vercmp() on every pair of the versions seen and some odd ones.
// - compare() on a made-up card: out of date, on the card twice, unknown,
//   newer, up to date, unreadable, and the ones to add, each in its folder.
// - zip(): unzip -t passes, the paths are the card's, and Python's zipfile reads
//   the same bytes back.
//
// python3 runs cvp.py. It exits 1 on the first list of failures.
import { createRequire } from 'node:module';
import { execFileSync, spawnSync } from 'node:child_process';
import { mkdtempSync, readdirSync, readFileSync, statSync, writeFileSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join, dirname, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import assert from 'node:assert/strict';

const ROOT = resolve(dirname(fileURLToPath(import.meta.url)), '..');
const C = createRequire(import.meta.url)(join(ROOT, 'site', 'assets', 'card.js'));
const TMP = mkdtempSync(join(tmpdir(), 'card-test-'));
process.on('exit', () => rmSync(TMP, { recursive: true, force: true }));

let failures = 0, checks = 0;
function test(name, fn) {
  return Promise.resolve().then(fn).then(
    () => console.log(`ok   ${name}`),
    (e) => { failures++; console.log(`FAIL ${name}\n     ${String(e && e.stack || e).split('\n').slice(0, 6).join('\n     ')}`); });
}

function python(code, input) {
  const r = spawnSync('python3', ['-I', '-c', code], { cwd: ROOT, input, maxBuffer: 1 << 28, encoding: 'utf8' });
  if (r.status !== 0) throw new Error(`python3 failed: ${r.stderr}`);
  return r.stdout;
}

const PY_HEAD = `
import json, os, sys
sys.path.insert(0, os.path.join(os.getcwd(), "tools"))
sys.path.insert(0, os.path.join(os.getcwd(), "tests"))
import cvp
`;

function cvps(dir, out = []) {
  let names;
  try { names = readdirSync(dir); } catch { return out; }
  for (const n of names) {
    const p = join(dir, n);
    let st;
    try { st = statSync(p); } catch { continue; }
    if (st.isDirectory()) cvps(p, out);
    else if (/\.cvp$/i.test(n) && st.isFile()) out.push(p);
  }
  return out;
}

// made-up files, one for each way the header can be wrong (tests/helpers.py writes them as the SDK does)
function madeUp() {
  const dir = join(TMP, 'made-up');
  python(PY_HEAD + `
import struct, helpers
out = sys.argv[1] if len(sys.argv) > 1 else ${JSON.stringify(join(TMP, 'made-up'))}
os.makedirs(out, exist_ok=True)
img = helpers.image()
ok = helpers.make_cvp(img)
def put(name, b):
    open(os.path.join(out, name), "wb").write(b)
def patch(b, off, raw):
    b = bytearray(b); b[off:off + len(raw)] = raw; return bytes(b)
put("ok.cvp", ok)
put("readme.CVP", helpers.make_cvp(img, readme="Hello\\nthere\\n"))
put("short.cvp", ok[:100])
put("just-280.cvp", ok[:280])
put("just-287.cvp", ok[:287])
put("magic.cvp", b"CVPLUX\\0\\0" + ok[8:])
put("zeros.cvp", bytes(4096))
put("cut.cvp", ok[:len(ok) - 10])
put("hdr-small.cvp", patch(ok, 8, struct.pack("<I", 100)))
put("hdr-288.cvp", patch(ok, 8, struct.pack("<I", 288)))
put("hdr-284.cvp", patch(ok, 8, struct.pack("<I", 284)))
put("huge-image.cvp", patch(ok, 16, struct.pack("<I", 0xFFFFFFF0)))
put("upper-id.cvp", helpers.make_cvp(img, id="Tester.Thing"))
put("no-dot.cvp", helpers.make_cvp(img, id="testerthing"))
put("dot-first.cvp", helpers.make_cvp(img, id=".thing"))
put("dot-last.cvp", helpers.make_cvp(img, id="thing."))
put("odd-id.cvp", helpers.make_cvp(img, id="a.b c"))
put("blank.cvp", helpers.make_cvp(img, name="", version=""))
put("long-name.cvp", helpers.make_cvp(img, name="N" * 32, version="1.2.3456789012345", by="B" * 32, home="/" + "H" * 31))
put("latin1.cvp", helpers.make_cvp(img, name="Caf\\xe9", by="\\x01x", opens=(".n\\xe9s", ".gb")))
put("opens.cvp", helpers.make_cvp(img, opens=(".nes", ".NES", ".fds", ".a", ".b", ".c", ".d", ".eeeeeee")))
put("flags.cvp", helpers.make_cvp(img, flags=0xFFFFFFFF, icon=bytes(range(8)), file_icon=b"\\xff" * 8, api=7))
put("ext-8.cvp", patch(ok, 196, b"ABCDEFGH" * 8))
put("tab-in-id.cvp", patch(ok, 52, b"tester\\tthing\\0"))
`);
  return cvps(dir);
}

const results = (files) => JSON.parse(python(PY_HEAD + `
out = {}
for path in sys.stdin.read().split("\\n"):
    if path:
        code, p = cvp.parse(open(path, "rb").read())
        out[path] = [code, p]
print(json.dumps(out))
`, files.join('\n')));

async function jsParse(path) {
  const all = readFileSync(path);
  return C.parse(new Uint8Array(all.buffer, all.byteOffset, Math.min(all.length, C.HEAD)), all.length);
}

// ---- the header ----

const dirs = process.argv.slice(2).concat((process.env.PARROTCART_CVP_DIRS || '').split(':')).filter(Boolean);
const site = cvps(join(ROOT, 'plugins')).concat(cvps(join(ROOT, 'examples', 'plugins')));
const real = [...new Set(site.concat(...dirs.map((d) => cvps(d))))].sort();
const versions = new Set();

await test(`parse() agrees with cvp.py on ${real.length} real files (${site.length} from the site)`, async () => {
  assert.ok(site.length > 0, 'no .CVP in plugins/');
  const want = results(real);
  const bad = [];
  for (const path of real) {
    const got = await jsParse(path);
    checks++;
    versions.add(got[1].version);
    try { assert.deepStrictEqual(got, want[path]); } catch (e) { bad.push(`${path}: ${e.message.split('\n').slice(0, 12).join(' ')}`); }
  }
  assert.deepStrictEqual(bad, []);
});

await test('parse() agrees with cvp.py on made-up headers', async () => {
  const files = madeUp();
  assert.ok(files.length >= 20, files.length);
  const want = results(files);
  const codes = new Set();
  for (const path of files) {
    const got = await jsParse(path);
    checks++;
    versions.add(got[1].version);
    codes.add(got[0]);
    assert.deepStrictEqual(got, want[path], path);
  }
  assert.deepStrictEqual([...codes].sort(), [C.EID, C.ESIZE, C.EMAGIC, C.OK].sort());
});

await test('vercmp() agrees with cvp.py', () => {
  const odd = ['', '?', '0', '1', '1.2', '1.2.3', '1.2.3.4', '01.002.0003', '1.10.0', '1.9.9', '1.2.3-beta', 'v1.2.3',
    '1..2', '.1', '99999999999999999999.0.0', '99999999999999999998.0.0', '1.2.x', '١.٢', '1.2.3 ',
    '0.1.10', '0.1.9', '0.10', '0.9.99', '1.21', '1.20', '1.2.0', '2', '00000000000000000000001.0.0'];
  const all = [...new Set([...versions, ...odd])];
  const want = JSON.parse(python(PY_HEAD + `
vs = json.loads(sys.stdin.read())
print(json.dumps([[cvp.vercmp(a, b) for b in vs] for a in vs]))
`, JSON.stringify(all)));
  all.forEach((a, i) => all.forEach((b, j) => { checks++; assert.equal(C.vercmp(a, b), want[i][j], `${a} vs ${b}`); }));
});

// ---- the card against the registry ----

const hdr = (id, version, extra = {}) => Object.assign({ id, name: id.split('.').pop(), version, icon: '00'.repeat(8), sha256: 'a'.repeat(64) }, extra);
const file = (path, header, code = C.OK) => ({ path, size: 4096, code, header: header || {} });
const plugin = (id, name, version, tags, extra = {}) => Object.assign({
  id, name, version, tags, icon: '11'.repeat(8), notes: `Changes since 0.0.1:\n\n- **${name}** is \`better\` now. [More](https://example.invalid)\n- Other`,
  download: { name: `${name.toUpperCase()}.CVP`, url: `https://x.invalid/plugins/${id}/${name.toUpperCase()}.CVP`, size: 10, sha256: 'b'.repeat(64) },
  image: { sha256: 'a'.repeat(64) },
}, extra);

const REG = {
  url: 'https://x.invalid/registry.json',
  plugins: [
    plugin('pc.dkong', 'Dkong', '0.1.11', ['arcade']),
    plugin('pc.nes', 'Nes', '0.5.1', ['consoles']),
    plugin('pc.gb', 'Gb', '0.1.10', ['consoles']),
    plugin('pc.lua', 'Lua', '0.1.10', ['programming']),
    plugin('pc.timeplt', 'Timeplt', '0.1.10', ['arcade']),
    plugin('pc.padtest', 'Padtest', '0.1.14', ['tools'], { image: { sha256: 'c'.repeat(64) } }),
    plugin('pc.galaga', 'Galaga', '0.1.8', ['arcade']),
    plugin('pc.c64', 'C64', '0.1.1', ['computers', 'consoles']),
    plugin('pc.poker', 'Poker', '0.1.0', ['games']),
    plugin('pc.mario', 'Mario', '0.1.6', ['arcade']),
  ],
};
const FOLDERS = { arcade: '/PLUGINS/ARCADE', consoles: '/PLUGINS/SYSTEMS', computers: '/PLUGINS/SYSTEMS' };
const CARD = {
  plugins: 'PLUGINS',
  dirs: ['PLUGINS/Arcade', 'PLUGINS/SYSTEMS', 'PLUGINS/TEST'],
  files: [
    file('PLUGINS/Arcade/DKONG.CVP', hdr('pc.dkong', '0.1.9')),                 // out of date
    file('PLUGINS/SYSTEMS/NES.CVP', hdr('pc.nes', '0.4.14')),                   // out of date
    file('PLUGINS/GB.CVP', hdr('pc.gb', '0.1.3')),                              // twice
    file('PLUGINS/SYSTEMS/GB.CVP', hdr('pc.gb', '0.1.10')),
    file('PLUGINS/LUA.CVP', hdr('pc.lua', '0.1.10')),                           // up to date
    file('PLUGINS/PADTEST.CVP', hdr('pc.padtest', '0.1.14')),                   // the same version, another build
    file('PLUGINS/Arcade/TIMEPLT.CVP', hdr('pc.timeplt', '0.2.0')),             // newer
    file('PLUGINS/TEST/BUSCHK.CVP', hdr('pc.test.buscheck', '0.1.0')),          // unknown
    file('PLUGINS/BROKEN.CVP', {}, C.EMAGIC),                                   // unreadable
    file('PLUGINS/ARCADE/MARIO.CVP', hdr('pc.marioclone', '9.9.9')),            // unknown, and in the way of Mario
  ],
};

await test('compare() sorts a made-up card into its lists', () => {
  const r = C.compare(CARD, REG, FOLDERS);
  const ids = (k) => r[k].map((x) => x.id);
  assert.deepStrictEqual(ids('updates'), ['pc.dkong', 'pc.nes']);
  assert.deepStrictEqual(r.updates.map((x) => [x.path, x.version, x.latest]),
    [['PLUGINS/Arcade/DKONG.CVP', '0.1.9', '0.1.11'], ['PLUGINS/SYSTEMS/NES.CVP', '0.4.14', '0.5.1']]);
  assert.equal(r.updates[0].notes, 'Dkong is better now. More');
  assert.deepStrictEqual(ids('twice'), ['pc.gb']);
  assert.deepStrictEqual(r.twice[0].copies, [{ path: 'PLUGINS/GB.CVP', version: '0.1.3' }, { path: 'PLUGINS/SYSTEMS/GB.CVP', version: '0.1.10' }]);
  assert.deepStrictEqual(ids('current'), ['pc.lua', 'pc.padtest']);
  assert.deepStrictEqual(r.current.map((x) => x.released), [true, false]);
  assert.deepStrictEqual(ids('newer'), ['pc.timeplt']);
  assert.deepStrictEqual(ids('unknown'), ['pc.test.buscheck', 'pc.marioclone']);       // by name: buscheck, marioclone
  assert.deepStrictEqual(r.unreadable.map((x) => x.path), ['PLUGINS/BROKEN.CVP']);
  // the ones to add: in their folder, as the card spells it, and never over a file that's there
  assert.deepStrictEqual(r.fresh.map((x) => [x.id, x.path, x.clash]), [
    ['pc.c64', 'PLUGINS/SYSTEMS/C64.CVP', null],
    ['pc.galaga', 'PLUGINS/Arcade/GALAGA.CVP', null],
    ['pc.mario', 'PLUGINS/Arcade/MARIO.CVP', 'PLUGINS/ARCADE/MARIO.CVP'],
    ['pc.poker', 'PLUGINS/POKER.CVP', null],
  ]);
  // every plugin of the card is in one list
  const listed = ['updates', 'current', 'newer', 'unknown', 'unreadable'].reduce((n, k) => n + r[k].length, 0)
    + r.twice.reduce((n, t) => n + t.copies.length, 0);
  assert.equal(listed, CARD.files.length);
});

await test('compare() on a card with no PLUGINS folder offers every plugin, in a new one', () => {
  const r = C.compare({ plugins: null, dirs: [], files: [] }, REG, FOLDERS);
  assert.equal(r.fresh.length, REG.plugins.length);
  assert.ok(r.fresh.every((x) => x.path.startsWith('PLUGINS/') && !x.clash));
  assert.equal(r.fresh.find((x) => x.id === 'pc.dkong').folder, 'PLUGINS/ARCADE');
  assert.equal(C.compare({ plugins: 'plugins', dirs: [], files: [] }, REG, {}).fresh[0].folder, 'plugins');
});

await test('whatsNew() and cartTxt()', () => {
  assert.equal(C.whatsNew('Changes since 0.1.6:\n\n- The Switch 2 Pro Controller works.\n- More'), 'The Switch 2 Pro Controller works.');
  assert.equal(C.whatsNew('The first release. ADAM is a computer.\n\n- It needs `adam.zip`.'), 'The first release. ADAM is a computer.');
  assert.equal(C.whatsNew('## New\n\n1. **Bold** [link](x) `code`'), 'Bold link code');
  assert.equal(C.whatsNew('Source: https://x\n'), '');
  assert.equal(C.whatsNew(undefined), '');
  assert.deepStrictEqual(C.cartTxt('parrotcart 1\nfirmware 1.21\r\ncommit abc123\ncolecovision 1.0.4\nmovies 1.1.8\n\nodd\nfirmware 9\n'),
    { parrotcart: '1', firmware: '1.21', commit: 'abc123', colecovision: '1.0.4', movies: '1.1.8' });
});

// ---- the zip ----

await test('zip(): unzip -t passes, the paths are the card\'s, and the bytes come back', async () => {
  const pick = real.slice(0, 3).map((p) => new Uint8Array(readFileSync(p)));
  const files = [
    { path: 'PLUGINS/ARCADE/DKONG.CVP', data: pick[0] || new Uint8Array([1, 2, 3]) },
    { path: 'PLUGINS/SYSTEMS/NES.CVP', data: pick[1] || new Uint8Array(0) },
    { path: 'PLUGINS/LUA.CVP', data: pick[2] || new Uint8Array(70000).fill(7) },
    { path: 'PLUGINS/ARCADE/EMPTY.CVP', data: new Uint8Array(0) },
  ];
  const parts = C.zip(files, new Date(2026, 11, 18, 13, 37, 42));
  const path = join(TMP, 'update.zip');
  writeFileSync(path, Buffer.concat(parts.map((p) => Buffer.from(p.buffer, p.byteOffset, p.length))));
  const names = ['PLUGINS/', 'PLUGINS/ARCADE/', 'PLUGINS/ARCADE/DKONG.CVP', 'PLUGINS/SYSTEMS/', 'PLUGINS/SYSTEMS/NES.CVP',
    'PLUGINS/LUA.CVP', 'PLUGINS/ARCADE/EMPTY.CVP'];
  if (spawnSync('unzip', ['-v']).status === 0) {
    const t = execFileSync('unzip', ['-t', path], { encoding: 'utf8' });
    assert.match(t, /No errors detected/);
    assert.deepStrictEqual(execFileSync('unzip', ['-Z1', path], { encoding: 'utf8' }).trim().split('\n'), names);
  } else console.log('     (no unzip here: zipfile only)');
  const back = JSON.parse(python(PY_HEAD + `
import zipfile, hashlib
z = zipfile.ZipFile(sys.stdin.read().strip())
assert z.testzip() is None
print(json.dumps([[i.filename, i.compress_type, i.date_time, hashlib.sha256(z.read(i)).hexdigest()] for i in z.infolist()]))
`, path));
  assert.deepStrictEqual(back.map((x) => x[0]), names);
  assert.ok(back.every((x) => x[1] === 0), 'stored');
  assert.deepStrictEqual(back[2][2], [2026, 12, 18, 13, 37, 42]);
  for (const f of files) {
    const got = back.find((x) => x[0] === f.path);
    assert.equal(got[3], await C.sha256(f.data), f.path);
  }
  assert.throws(() => C.zip([files[0], files[0]]), /twice/);
});

await test('crc32() and sha256() agree with Python', async () => {
  const bufs = [new Uint8Array(0), new TextEncoder().encode('123456789'), new Uint8Array(100000).map((_, i) => (i * 7919) & 255)];
  const want = JSON.parse(python(PY_HEAD + `
import zlib, hashlib
bufs = [bytes(x) for x in json.loads(sys.stdin.read())]
print(json.dumps([[zlib.crc32(b), hashlib.sha256(b).hexdigest()] for b in bufs]))
`, JSON.stringify(bufs.map((b) => Array.from(b)))));
  for (let i = 0; i < bufs.length; i++) {
    assert.equal(C.crc32(bufs[i]), want[i][0]);
    assert.equal(await C.sha256(bufs[i]), want[i][1]);
  }
});

console.log(failures ? `${failures} failed` : `all passed (${checks} comparisons)`);
process.exit(failures ? 1 : 0);
