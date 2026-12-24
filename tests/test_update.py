"""the Update page (update/): it's built and linked, it loads nothing from another site, its words
are all in site/copy.toml, firmware.json is copied, and its scripts' sums agree with tools/cvp.py
(tests/card.test.mjs, when node is installed)"""
import base64
import copy
import hashlib
import json
import os
import re
import shutil
import subprocess
import unittest

from helpers import ROOT, tmp
import build_site
import registry
import sitecopy

ASSETS = os.path.join(ROOT, "site", "assets")


def read(path):
    with open(path) as f:
        return f.read()


class UpdatePage(unittest.TestCase):
    @classmethod
    def setUpClass(cls):
        cls.out = os.path.join(tmp(), "_site")
        build_site.build(cls.out)
        cls.page = read(os.path.join(cls.out, "update", "index.html"))

    def test_it_is_built_and_linked(self):
        self.assertIn("<title>Update your SD card: Parrot Cart plugins</title>", self.page)
        self.assertIn('<a class="btn btn--secondary" href="update/">Update your SD card</a>',
                      read(os.path.join(self.out, "index.html")))
        self.assertIn('<a class="link" href="../update/">Check your SD card for updates</a>',
                      read(os.path.join(self.out, "plugins", "index.html")))
        for rel in ("index.html", "plugins/index.html", "submit/index.html", "update/index.html",
                    "plugins/parrotcart.nes/index.html"):
            pre = "../" * rel.count("/")
            self.assertIn(f'<li><a href="{pre}update/">Update your SD card</a></li>', read(os.path.join(self.out, rel)), rel)
        # its own links, scripts and data are files of the site
        for h in re.findall(r'(?:href|src|data-registry|data-firmware|data-root)="([^"]*)"', self.page):
            if h.startswith(("https://", "#", "../developers/")):      # (the portal: tests/test_dev.py)
                continue
            target = os.path.normpath(os.path.join(self.out, "update", h.split("#")[0]))
            if h.split("#")[0].endswith("/"):
                target = os.path.join(target, "index.html") if h != "../" else target
            self.assertTrue(os.path.exists(target), h)
        for name in ("card.js", "update.js"):
            self.assertIn(f'<script src="../assets/{name}" defer></script>', self.page)
            self.assertTrue(os.path.exists(os.path.join(self.out, "assets", name)))

    def test_it_loads_nothing_from_another_site(self):
        # no fonts, scripts, styles or pictures from elsewhere: links to other sites are only <a>
        for tag, attr, url in re.findall(r'<(\w+)\b[^>]*?\b(href|src)="([^"]*)"', self.page):
            if tag != "a":
                self.assertFalse(re.match(r"^(https?:)?//", url), (tag, url))
        self.assertNotIn("fonts.googleapis", self.page)
        self.assertIn("fonts.googleapis", read(os.path.join(self.out, "index.html")))     # (the other pages keep them)
        # and a Content-Security-Policy that says so, with a hash for each inline script
        csp = re.search(r'<meta http-equiv="Content-Security-Policy" content="([^"]+)">', self.page)[1]
        rules = dict(r.strip().split(" ", 1) for r in csp.split(";"))
        self.assertEqual(rules["default-src"], "'none'")
        self.assertEqual(rules["connect-src"], "'self'")
        self.assertEqual(rules["img-src"], "'self'")
        self.assertEqual(rules["style-src"], "'self'")
        inline = re.findall(r"<script>(.*?)</script>", self.page, re.S)
        self.assertEqual(len(inline), 2)
        want = {"'sha256-" + base64.b64encode(hashlib.sha256(s.encode()).digest()).decode() + "'" for s in inline}
        self.assertEqual(set(rules["script-src"].split()), {"'self'"} | want)
        self.assertNotIn("Content-Security-Policy", read(os.path.join(self.out, "index.html")))

    def test_the_scripts_call_only_this_site(self):
        for name in ("card.js", "update.js"):
            js = read(os.path.join(ASSETS, name))
            for bad in ("http://", "https://", "XMLHttpRequest", "WebSocket", "sendBeacon", "import(", "eval(",
                        "new Function", "innerHTML", "outerHTML", "insertAdjacentHTML", "document.write", "localStorage"):
                self.assertNotIn(bad, js, (name, bad))
        js = read(os.path.join(ASSETS, "update.js"))
        # every fetch goes through get(), which refuses another origin
        self.assertEqual(js.count("fetch("), 1)
        self.assertIn("if (u.origin !== location.origin) throw", js)

    def test_the_words(self):
        """every word update.js shows is in [update.say], and every one there is used"""
        js = read(os.path.join(ASSETS, "update.js"))
        used = build_site.script_words()
        self.assertGreater(len(used), 40)
        # a key is only ever written in one of the ways script_words() reads (so none is missed)
        for m in re.finditer(r"'([a-z]+(?:_[a-z]+)+|[a-z]+ing|added|updated|zipped|done|zip|found|updates|ticked|copy|clash)'", js):
            self.assertIn(m[1], used, js[max(0, m.start() - 40):m.end()])
        say = sitecopy.COPY.table(build_site.SCRIPT_WORDS)
        self.assertEqual(sorted(used - set(say)), [], "update.js uses these, and [update.say] doesn't have them")
        self.assertEqual(sorted(set(say) - used), [], "[update.say] has these, and update.js doesn't use them")
        words = json.loads(re.search(r'<script type="application/json" id="update-words">(.*?)</script>', self.page, re.S)[1])
        self.assertEqual(set(words), set(say))
        self.assertEqual(words["fail_match"], "The download didn’t match this site’s file, so we left your copy alone.")
        for k, v in say.items():
            self.assertEqual(set(re.findall(r"\{(\w+)\}", v)) <= {"count", "done", "folder", "have", "latest", "path",
                                                                  "version"}, True, k)
        # the lists' columns: each one named, and in the page in the order build_site gives
        names = sitecopy.COPY.table("update.columns")
        for k, cols in build_site.UPDATE_LISTS.items():
            table = re.search(rf'<table class="spec upd__table" data-list="{k}">(.*?)</table>', self.page, re.S)[1]
            self.assertEqual(re.findall(r'data-col="(\w+)"', table), cols)
            self.assertTrue(set(cols) <= set(names), k)
            self.assertIn(f'data-group="{k}"', self.page)
            for col in cols:
                self.assertIn(f"{col}:", js, (k, col))     # update.js fills each column by name
        self.assertEqual(set(names), {c for cols in build_site.UPDATE_LISTS.values() for c in cols})
        self.assertEqual(set(sitecopy.COPY.table("update.lists")),
                         {f"{k}_{x}" for k in build_site.UPDATE_LISTS for x in ("title", "lead")} - {"current_lead"})

    def test_the_words_follow_the_rules(self):
        """the owner's rules for public words: no em dashes, no semicolons, no "the X's own" """
        data = sitecopy.COPY.data()
        texts = []

        def walk(v):
            if isinstance(v, dict):
                for x in v.values():
                    walk(x)
            elif isinstance(v, list):
                for x in v:
                    walk(x)
            else:
                texts.append(v)
        walk(data["update"])
        walk({k: data["home"]["install"][k] for k in ("update_text", "update_button")})
        walk([data["browse"]["update_link"], data["footer"]["update"]])
        for t in texts:
            self.assertNotIn("—", t)
            self.assertNotIn(";", t)
            self.assertNotRegex(t, r"(?i)\bthe \w+'s own\b|\bowns?\b")

    def test_firmware_json(self):
        fw = json.loads(read(os.path.join(self.out, "firmware.json")))
        self.assertEqual(fw, build_site.load_firmware())
        self.assertEqual((fw["version"], fw["size"]), ("1.27", 973312))
        self.assertEqual(fw["support"], "https://parrotcart.com/support/#firmware")
        # the file the Update page puts on a card is that firmware
        with open(os.path.join(self.out, "firmware", "PARROTCART.UF2"), "rb") as f:
            data = f.read()
        self.assertEqual((len(data), hashlib.sha256(data).hexdigest()), (fw["size"], fw["sha256"]))
        for over in ({"sha256": "0" * 64}, {"size": fw["size"] + 1}):
            with self.assertRaises(SystemExit) as cm:
                build_site.firmware_file(dict(fw, **over))
            self.assertIn("isn't the file firmware.json names", str(cm.exception))
        bad = dict(fw, sha256="x")
        path = os.path.join(tmp(), "firmware.json")
        registry.write_json(path, bad)
        with self.assertRaises(SystemExit) as cm:
            build_site.load_firmware(path)
        self.assertIn("format 1, version", str(cm.exception))
        registry.write_json(path, dict(fw, support="javascript:alert(1)"))
        with self.assertRaises(SystemExit):
            build_site.load_firmware(path)

    def test_card_folders(self):
        config = registry.load_config(ROOT)
        folders = build_site.card_folders(config)
        self.assertEqual(folders["arcade"], "/PLUGINS/ARCADE")
        self.assertEqual(folders["consoles"], "/PLUGINS/SYSTEMS")
        self.assertIn('data-folders="{&quot;arcade&quot;:&quot;/PLUGINS/ARCADE&quot;', self.page)
        self.assertEqual(build_site.card_folders(dict(config, card_folders={})), {})
        for bad in ({"emulators": "/PLUGINS/X"}, {"arcade": "/GAMES"}, {"arcade": "/PLUGINS/A/B"},
                    {"arcade": "/PLUGINS/arcade"}, {"arcade": 1}, ["arcade"]):
            with self.assertRaises(SystemExit, msg=bad):
                build_site.card_folders(dict(config, card_folders=bad))

    def test_a_missing_word_stops_the_build(self):
        for table, key in (("lists", "fresh_title"), ("columns", "notes"), ("say", "fail_match")):
            data = copy.deepcopy(sitecopy.COPY.data())
            del data["update"][table][key]
            old, build_site.T = build_site.T, sitecopy.Copy(data=data)
            try:
                with self.assertRaises(sitecopy.CopyError) as cm:
                    build_site.update_page([], registry.load_config(ROOT))
            finally:
                build_site.T = old
            self.assertIn(f"update.{table}.{key} is missing", str(cm.exception))


@unittest.skipUnless(shutil.which("node"), "node isn't installed")
class Scripts(unittest.TestCase):
    def test_card_js(self):
        """tests/card.test.mjs: card.js against cvp.py on the site's plugins (and PARROTCART_CVP_DIRS),
        the lists on a made-up card, and the zip"""
        r = subprocess.run(["node", os.path.join(ROOT, "tests", "card.test.mjs")], cwd=ROOT, capture_output=True,
                           text=True, timeout=600)
        self.assertEqual(r.returncode, 0, r.stdout + r.stderr)
        self.assertIn("all passed", r.stdout)


if __name__ == "__main__":
    unittest.main()
