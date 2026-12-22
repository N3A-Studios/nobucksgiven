"""Checks the site against docs/specs, without a browser. Run: python -m unittest discover tests"""
import json
import re
import shutil
import subprocess
import tempfile
import unittest
import zipfile
from html.parser import HTMLParser
from pathlib import Path
from urllib.parse import unquote, urlsplit

ROOT = Path(__file__).resolve().parent.parent
HOME = "https://playnobucksgiven.com"
PAGES = sorted(p for p in ROOT.rglob("*.html") if not p.relative_to(ROOT).parts[0].startswith(".") and p.relative_to(ROOT).parts[0] != "templates")
# folder: (<html lang>, hreflang, own name), from the build script itself
LANGS = {m[0]: m[1:] for m in re.findall(r"'?([\w-]+)'?: \['([\w-]+)', '([\w-]+)', '([^']+)'\]", (ROOT / "tools/i18n.mjs").read_text(encoding="utf-8"))}
EN = json.loads((ROOT / "i18n/en.json").read_text(encoding="utf-8"))
lang_of = lambda path: path.relative_to(ROOT).parts[0] if path.relative_to(ROOT).parts[0] in LANGS else "en"
LOADS = {("img", "src"), ("script", "src"), ("iframe", "src"), ("audio", "src"), ("video", "src"), ("video", "poster"),
         ("source", "src"), ("embed", "src"), ("object", "data"), ("use", "href"), ("image", "href")}


class Page(HTMLParser):
    def __init__(self, path):
        super().__init__()
        self.path, self.tags, self.title, self._in_title = path, [], "", False
        self.feed(path.read_text(encoding="utf-8"))

    def handle_starttag(self, tag, attrs):
        self.tags.append((tag, dict(attrs)))
        self._in_title = tag == "title"

    def handle_endtag(self, tag):
        self._in_title = False

    def handle_data(self, data):
        if self._in_title:
            self.title += data

    def all(self, tag):
        return [a for t, a in self.tags if t == tag]

    def links(self):
        """Every address on the page: (address, does the page load it by itself)."""
        for tag, a in self.tags:
            loads = tag == "link" and a.get("rel") != "canonical"
            for name in ("href", "src", "poster", "data"):
                if a.get(name):
                    yield a[name], loads or (tag, name) in LOADS
            for part in (a.get("srcset") or "").split(","):
                if part.strip():
                    yield part.split()[0], True
            yield from ((u, True) for u in css_links(a.get("style") or ""))


def css_links(css):
    return re.findall(r"url\(\s*['\"]?([^'\")]+)", css) + re.findall(r"@import\s+['\"]([^'\"]+)", css)


def outside(address):
    return bool(urlsplit(address).netloc) and not address.startswith(HOME + "/")


def target(address, source):
    """The file an inside address means."""
    path = unquote(urlsplit(address).path)
    file = ROOT / path.lstrip("/") if path.startswith("/") else (source.parent / path if path else source)
    return file / "index.html" if file.is_dir() else file


SITE = [Page(p) for p in PAGES]
STYLES = sorted(ROOT.rglob("*.css"))
COUNTER = "https://playnobucksgiven.goatcounter.com/count"
LANG_JS = (ROOT / "js/lang.js").read_text(encoding="utf-8")
SCRIPT = "".join(f.read_text(encoding="utf-8") for f in sorted((ROOT / "js").glob("*.js")) if f.name != "count.js")  # GoatCounter's own file: PRIV-011


class Site(unittest.TestCase):
    def test_SITE_001_every_inside_link_and_file_exists(self):
        wanted = [(p.path, a) for p in SITE for a, _ in p.links()]
        wanted += [(s, a) for s in STYLES for a in css_links(s.read_text(encoding="utf-8"))]
        wanted += [(p.path, a["content"]) for p in SITE for a in p.all("meta") if a.get("property") == "og:image"]
        missing = [f"{s.relative_to(ROOT)}: {a}" for s, a in wanted
                   if urlsplit(a).scheme in ("", "https") and not outside(a) and not target(a, s).is_file()]
        self.assertGreater(len(wanted), 10)
        self.assertEqual(missing, [])

    def test_SITE_002_every_link_to_a_place_on_a_page_finds_it(self):
        ids = {p.path.resolve(): {a["id"] for _, a in p.tags if a.get("id")} for p in SITE}
        lost = []
        for p in SITE:
            for a in (x.get("href", "") for x in p.all("a")):
                spot, file = urlsplit(a).fragment, target(a, p.path).resolve()
                if spot and not outside(a) and spot not in ids.get(file, ()):
                    lost.append(f"{p.path.relative_to(ROOT)}: {a}")
        self.assertEqual(lost, [])

    def test_SITE_003_every_page_says_what_it_is(self):
        for lang in LANGS:
            titles = [p.title for p in SITE if lang_of(p.path) == lang]
            self.assertEqual(len(set(titles)), len(titles), f"two {lang} pages share a title")
        for p in SITE:
            with self.subTest(page=str(p.path.relative_to(ROOT))):
                self.assertTrue(p.title.strip())
                self.assertEqual(p.all("html")[0].get("lang"), LANGS[lang_of(p.path)][0])
                self.assertEqual(len(p.all("h1")), 1)
                if p.path.name != "404.html":
                    self.assertTrue([a for a in p.all("meta") if a.get("name") == "description" and a.get("content")])

    def test_SITE_004_every_picture_has_an_alt_text(self):
        bare = [f"{p.path.relative_to(ROOT)}: {a.get('src')}" for p in SITE for a in p.all("img") if a.get("alt") is None]
        self.assertEqual(bare, [])

    def test_SITE_005_the_sitemap_lists_every_page(self):
        listed = set(re.findall(r"<loc>(.+?)</loc>", (ROOT / "sitemap.xml").read_text(encoding="utf-8")))
        pages = {HOME + "/" + p.relative_to(ROOT).as_posix().replace("index.html", "") for p in PAGES if p.name != "404.html"}
        self.assertEqual(listed, pages)

    def test_SITE_008_private_questions_go_to_the_support_address(self):
        for name in ("support", "privacy", "press"):
            page = next(p for p in SITE if p.path.parent.name == name)
            with self.subTest(page=name):
                self.assertIn("mailto:support@n3astudios.com", [a.get("href") for a in page.all("a")])
        for p in SITE:
            self.assertNotIn("question about something private", p.path.read_text(encoding="utf-8"))

    def test_SITE_009_the_legal_pages_are_final(self):
        for name in ("privacy", "terms"):
            with self.subTest(page=name):
                text = (ROOT / name / "index.html").read_text(encoding="utf-8")
                self.assertRegex(text, r"<p>In effect since [A-Z][a-z]+ \d{1,2}, \d{4}\.</p>")
                self.assertNotRegex(text, r"(?i)\bdraft\b")

    def test_SITE_010_github_links_use_the_studio_address(self):
        for f in [p.path for p in SITE] + [ROOT / "README.md"]:
            self.assertNotIn("github.com/chrisdfennell/nobucksgiven", f.read_text(encoding="utf-8"), f.name)


class Privacy(unittest.TestCase):
    def test_PRIV_006_the_game_has_no_ads(self):
        self.assertIn("The game has no ads, on Android or on Windows.", (ROOT / "privacy/index.html").read_text(encoding="utf-8"))
        self.assertIn("<h2>Ads</h2>\n<p>There aren’t any.</p>", (ROOT / "terms/index.html").read_text(encoding="utf-8"))
        for p in SITE:
            self.assertNotRegex(p.path.read_text(encoding="utf-8"), r"(?i)admob|advertising id|personalized ads|shows? ads|my ad center|ad settings", p.path)

    def test_PRIV_013_the_policy_says_what_crash_reports_and_play_stats_send(self):
        policy = (ROOT / "privacy/index.html").read_text(encoding="utf-8")
        for words in ('id="reports"', "Crash reports and play stats", "They’re on by default", "Send crash reports and play stats",
                      "newest 20 crash reports of each kind", "180 days", "Steam ID", "doesn’t keep the address"):
            self.assertIn(words, policy)
        for page in sorted(ROOT.glob("*/privacy/index.html")):
            self.assertIn('id="reports"', page.read_text(encoding="utf-8"), page)

    def test_PRIV_014_the_policy_says_where_the_run_ended_and_what_the_install_number_is(self):
        policy = (ROOT / "privacy/index.html").read_text(encoding="utf-8")
        for words in ("where on the map the run ended", "rounded to the meter", "install number", "a random number the game makes itself",
                      "never the numbers", "deletes it", "makes a new one"):
            self.assertIn(words, policy)
        for page in sorted(ROOT.glob("*/privacy/index.html")):
            text = page.read_text(encoding="utf-8")
            self.assertEqual(text.count("<p>", text.index('id="reports"')) >= 5, True, page)

    def test_PRIV_015_the_policy_explains_the_google_play_purchase(self):
        policy = (ROOT / "privacy/index.html").read_text(encoding="utf-8")
        for words in ("one in-app purchase through Google Play unlocks the full game", "We never see your card or payment details",
                      "Nothing about the purchase is sent to our servers", "never in your save", "unlocks again by itself", "Refunds go through Google Play"):
            self.assertIn(words, policy)
        self.assertNotRegex(policy, r"[$€£]\s?\d")
        for page in sorted(ROOT.glob("*/privacy/index.html")):
            text = page.read_text(encoding="utf-8")
            self.assertEqual(text.count('id="purchase"'), 1, page)
            self.assertEqual(text.count('href="#purchase"') + text.count("{{privacy.short.purchase}}"), 1, page)
            self.assertEqual(text.count("<p>", text.index('id="purchase"')) >= 4, True, page)

    def test_PRIV_007_play_games_is_only_in_the_google_play_version(self):
        self.assertIn("The test versions out now have no Play Games", (ROOT / "privacy/index.html").read_text(encoding="utf-8"))

    def test_PRIV_001_no_page_loads_anything_from_another_site(self):
        loaded = [(p.path.name, a) for p in SITE for a, loads in p.links() if loads and outside(a)]
        loaded += [(s.name, a) for s in STYLES for a in css_links(s.read_text(encoding="utf-8")) if outside(a)]
        self.assertEqual(loaded, [])

    def test_PRIV_012_nothing_is_kept_and_only_our_server_is_asked(self):
        code = SCRIPT.replace(LANG_JS, "") + "".join(p.path.read_text(encoding="utf-8") for p in SITE)
        for word in ("document.cookie", "cookieStore", "localStorage", "sessionStorage", "indexedDB", "sendBeacon",
                     "XMLHttpRequest", "WebSocket", "EventSource", "gtag", "googletagmanager"):
            self.assertNotIn(word, code)
        asks = re.findall(r"\bfetch\s*\(.*", code)
        self.assertEqual(len(asks), 2)
        self.assertRegex(asks[0], r"^fetch\(`\$\{SERVER\}/top\?.*\{ credentials: 'omit', referrerPolicy: 'no-referrer'")
        self.assertRegex(asks[1], r"^fetch\(`\$\{SERVER\}/video`, \{ method: 'POST', credentials: 'omit', referrerPolicy: 'no-referrer'")
        for ask in asks:
            self.assertIn(ask, Leaderboard.CODE)
        self.assertNotIn("headers", Leaderboard.CODE, "PRIV-012: nothing more goes along")
        self.assertEqual(re.findall(r"const SERVER = '(.+)'", code), ["https://leaderboard.playnobucksgiven.com"])
        sends = [(p.path.name, tag) for p in SITE for tag, a in p.tags
                 if (tag == "form" and a.get("method") != "dialog") or {"action", "formaction", "formmethod", "ping"} & a.keys()]
        self.assertEqual(sends, [])

    def test_PRIV_011_every_page_counts_with_our_own_copy_of_goatcounter(self):
        for p in SITE:
            counters = [a for a in p.all("script") if "data-goatcounter" in a]
            self.assertEqual(len(counters), 1, p.path)
            self.assertEqual(counters[0]["data-goatcounter"], COUNTER, p.path)
            self.assertEqual(target(counters[0]["src"], p.path).resolve(), ROOT / "js/count.js", p.path)
            self.assertFalse([a["src"] for a in p.all("script") if a.get("src") and outside(a["src"])], p.path)
        count = (ROOT / "js/count.js").read_text(encoding="utf-8")
        self.assertIn("ISC license", count)
        for word in ("document.cookie", "cookieStore", "sessionStorage", "indexedDB", "setItem('skip", "gtag"):
            self.assertNotIn(word, count.replace("localStorage.setItem('skipgc'", ""))
        self.assertIn("goatcounter", (ROOT / "privacy/index.html").read_text(encoding="utf-8").lower())

    def test_PRIV_003_youtube_loads_only_after_pressing_play(self):
        self.assertEqual([p.path.name for p in SITE if p.all("iframe")], [])
        home = (ROOT / "js/home.js").read_text(encoding="utf-8")
        made = re.findall(r"createElement\('iframe'\)", home)
        press = re.search(r"\$\$\('\.play\[data-yt\]'\)\.forEach\(a => a\.addEventListener\('click', e => \{(.+?)\n\}\)\);", home, re.S)
        self.assertEqual(len(made), 1)
        self.assertIn("createElement('iframe')", press[1])
        self.assertEqual(set(re.findall(r"https://[\w.-]*youtu[\w.-]*", SCRIPT)), {"https://www.youtube-nocookie.com"})

    def test_PRIV_009_a_runs_video_loads_only_after_pressing_play(self):
        code = Leaderboard.CODE
        self.assertEqual(len(re.findall(r"iframe", code)), 1)
        play = re.search(r"\n(function play\(.+?\n\})", code, re.S)[1]
        self.assertIn("el('iframe'", play)
        self.assertEqual(re.findall(r"\bplay\(", code.replace(play, "")), ["play("], "PRIV-009: only a press on the play button")
        self.assertIn("addEventListener('click', () => play(", code)
        self.assertEqual(set(re.findall(r"https://([\w.-]+)", code)), {"leaderboard.playnobucksgiven.com", "www.youtube-nocookie.com", "player.twitch.tv", "clips.twitch.tv"})
        policy = (ROOT / "privacy/index.html").read_text(encoding="utf-8")
        self.assertIn("nothing loads from YouTube or Twitch until you press play", policy)

    def test_PRIV_004_a_video_still_opens_without_javascript(self):
        plays = [a for p in SITE for a in p.all("a") if "data-yt" in a]
        self.assertTrue(plays)
        for a in plays:
            self.assertEqual(a["href"], "https://youtu.be/" + a["data-yt"])


class Demo(unittest.TestCase):
    def test_GET_001_two_buttons_give_the_newest_demo(self):
        for name in ("index.html", "demo/index.html"):
            links = [a.get("href") for a in Page(ROOT / name).all("a")]
            for end in ("zip", "apk"):
                self.assertIn("https://github.com/N3A-Studios/nobucksgiven/releases/latest/download/NoBucksGivenDemo." + end, links, name)

    def test_GET_002_the_page_says_how_to_start_it(self):
        text = (ROOT / "demo/index.html").read_text(encoding="utf-8")
        for words in ("Extract All", "NoBucksGivenDemo.exe", "Run anyway", "may install apps"):
            self.assertIn(words, text)

    def test_GET_005_the_windows_warning_is_said_before_the_download(self):
        text = (ROOT / "demo/index.html").read_text(encoding="utf-8")
        note = text.find('class="heads-up"')
        self.assertGreater(note, text.find("NoBucksGivenDemo.zip"), "after the buttons")
        self.assertLess(note, text.find('id="windows"'), "before the Windows steps")
        self.assertIn("“More info”, then “Run anyway”", text[note:note + 300])

    def test_GET_003_every_page_links_to_the_demo(self):
        for page in PAGES:
            if page.name != "404.html":
                links = [a.get("href", "") for a in Page(page).all("a")]
                self.assertTrue(page.parent.name == "demo" or any(h.endswith("demo/") for h in links), page)


class Updates(unittest.TestCase):
    NOTES = json.loads((ROOT / "updates/notes.json").read_text(encoding="utf-8"))
    SAMPLE = {"builds": [{"build": 127, "date": "2026-12-23", "new": ["A <b>goose</b> & a \"moose\""], "changed": [], "fixed": ["Pandas"]},
                         {"build": 126, "date": "2026-12-22", "new": [], "changed": ["Rocky hits harder"], "fixed": []}]}

    def built(self, notes, lang="en"):
        """The page as tools/i18n.mjs builds it from these notes (in a copy of the site)."""
        with tempfile.TemporaryDirectory() as tmp:
            tmp = Path(tmp)
            for f in [*ROOT.glob("tools/*.mjs"), *ROOT.glob("i18n/*"), *ROOT.glob("templates/**/*.html"), ROOT / "sitemap.xml"]:
                (tmp / f.relative_to(ROOT)).parent.mkdir(parents=True, exist_ok=True)
                shutil.copy(f, tmp / f.relative_to(ROOT))
            (tmp / "updates").mkdir(exist_ok=True)
            (tmp / "updates/notes.json").write_text(json.dumps(notes), encoding="utf-8")
            subprocess.run(["node", "tools/i18n.mjs"], cwd=tmp, capture_output=True, check=True)
            text = (tmp / ("" if lang == "en" else lang) / "updates/index.html").read_text(encoding="utf-8")
        return text[text.index("<main"):text.index("</main>")]

    def test_UPD_001_every_build_newest_first_with_its_groups(self):
        main = self.built(self.SAMPLE)
        self.assertLess(main.index('id="build-127"'), main.index('id="build-126"'))
        self.assertIn('<h2>Build 127 <time datetime="2026-12-23">2026-12-23</time></h2>', main)
        first = main[main.index('id="build-127"'):main.index('id="build-126"')]
        self.assertEqual(re.findall(r"<h3>(\w+)</h3>", first), ["New", "Fixed"])
        self.assertEqual(re.findall(r"<h3>(\w+)</h3>", main[main.index('id="build-126"'):]), ["Changed"])

    def test_UPD_002_in_every_language_the_notes_stay_english(self):
        main = self.built(self.SAMPLE, "de")
        self.assertIn("<h2>Version 127", main)
        self.assertIn("<h3>Behoben</h3>", main)
        self.assertIn("<li>Pandas</li>", main)
        self.assertIn("Englisch", main)
        self.assertIn("English", EN["updates.every_build_newest_first"])
        for lang in LANGS:
            self.assertTrue((ROOT / ("" if lang == "en" else lang) / "updates/index.html").is_file(), lang)

    def test_UPD_003_built_in_no_script_and_notes_are_only_text(self):
        main = self.built(self.SAMPLE)
        self.assertIn("<li>A &lt;b&gt;goose&lt;/b&gt; &amp; a &quot;moose&quot;</li>", main)
        page = (ROOT / "updates/index.html").read_text(encoding="utf-8")
        scripts = {Path(a["src"]).name for a in Page(ROOT / "updates/index.html").all("script") if a.get("src")}
        self.assertLessEqual(scripts, {"count.js", "lang.js"})   # the counter and the language offer, as on every page
        self.assertNotIn("fetch(", page)

    def test_UPD_004_no_builds_yet(self):
        self.assertIn(f"<p>{EN['updates.no_notes_yet']}</p>", self.built({"builds": []}))

    def test_UPD_005_every_footer_links_to_whats_new(self):
        for page in PAGES:
            footer = page.read_text(encoding="utf-8").split("<footer", 1)[1]
            self.assertTrue(re.search(r'<a href="[^"]*updates/">', footer), page)

    def test_UPD_006_the_notes_file(self):
        builds = self.NOTES["builds"]
        self.assertEqual(set(self.NOTES), {"builds"})
        self.assertLessEqual(len(builds), 100)
        numbers = [b["build"] for b in builds]
        self.assertEqual(numbers, sorted(set(numbers), reverse=True))
        for b in builds:
            self.assertEqual(set(b), {"build", "date", "new", "changed", "fixed"}, b)
            self.assertIsInstance(b["build"], int)
            self.assertRegex(b["date"], r"^\d{4}-\d{2}-\d{2}$")
            self.assertTrue(all(isinstance(x, str) and x.strip() for g in ("new", "changed", "fixed") for x in b[g]), b)
            self.assertTrue(b["new"] or b["changed"] or b["fixed"], b)


class Leaderboard(unittest.TestCase):
    PAGE = next(p for p in SITE if p.path.parent.name == "leaderboard")
    CODE = (ROOT / "js/leaderboard.js").read_text(encoding="utf-8")

    def test_BOARD_001_the_same_lists_as_the_game(self):
        picks = {(a["name"], a["value"]) for a in self.PAGE.all("input") if a.get("type") == "radio"}
        self.assertEqual(picks, {("span", "all"), ("span", "week"), ("trip", "Countryside"), ("trip", "Town"),
                                 ("mean", "Mild"), ("mean", "Spicy"), ("mean", "OhDeer")})

    def test_BOARD_002_every_bush_has_a_name_and_a_picture(self):
        bushes = re.findall(r"(\w+): '(\w+)'", re.search(r"const BUSHES = \{(.+?)\n\};", self.CODE, re.S)[1])
        self.assertEqual([k for k, _ in bushes if not EN.get(f"game.bush.{k}", "").strip()], [])
        self.assertEqual({kind for kind, _ in bushes}, set("""Boxwood Cactus Rosebush ChristmasTree Tumbleweed Bonsai Ivy Kale
            Flytrap Palm Pumpkin Swan Tomato Bamboo Dandelion Houseplant Plastic Mushrooms Willow Golden Pepper Hydrangry""".split()))
        self.assertEqual([f for _, f in bushes if not (ROOT / f"img/{f}.webp").is_file()], [])

    ITEMS = """SplitRocks StickyPotatoes BiggerBoom ItchyTrigger Squirrel Beehive Turkey Fern Thorny RunnerBeans DeepRoots LoadedPotato
        ThanksgivingReturns Slingshot Boomerang Crossbow Fireworks PotatoCannon RocketLauncher TurkeyLauncher Goats Gnome LeafBlower Skunk Chicken
        Dogs Mower AirHorn Toaster GuineaPigs Disco SqueakySiren HurricaneOfSparks GnomeMulcher StinkBombDisco HerdingDogs
        EnergyDrink BadMilk DuctTape HalfBrick FridgeMagnet ScratchTicket BubbleWrap SingleSock Coupons YardSign GasStationSushi LeftFlipFlop
        WetCardboard PoolNoodle LostDogPoster MysteryRemote ToiletSeat TrafficCone GardenHose WhoopeeCushion ShoppingCart Flamingo JumperCables
        OldTv GooseWhistle Fruitcake TubeMan KaraokeMachine BrokenTreadmill OfficeChair FireExtinguisher Microwave SpareTire StolenGnome
        BusinessCard CarnivalGoldfish HauntedDoll Mixtape DivorcePapers Trophy GoldenToilet Couch BottomlessVacuum KevinsMomsNumber HandSanitizer
        NoDumpsters TravelLight UntouchableStart AngryDoug SkippedNap Clipboard""".split()   # the server's lists (the game's server/leaderboard/worker.js)

    def test_BOARD_007_every_item_the_server_takes_has_a_name(self):
        items = re.search(r"const ITEMS = \{(.+?)\n\};", self.CODE, re.S)[1]
        found = re.findall(r"(\w+): '([\w/]*)'", items)
        self.assertEqual([k for k, _ in found], self.ITEMS)
        self.assertEqual([f for _, f in found if f and not (ROOT / f"img/{f}.webp").is_file()], [])
        self.assertEqual([k for k, _ in found if not EN.get(f"game.item.{k}", "").strip()], [])   # the names: i18n/en.json

    def test_BOARD_010_a_line_opens_its_runs_card(self):
        self.assertEqual([a.get("id") for a in self.PAGE.all("dialog")], ["card"])
        for part in ("card-title", "card-build", "card-video", "add", "add-code", "add-link", "add-says"):
            self.assertIn(part, {a.get("id") for _, a in self.PAGE.tags})
        self.assertEqual(EN["leaderboard.js.no_build"], "Build not recorded.")
        self.assertIn("} whacked, ", EN["leaderboard.js.stats"])
        self.assertIn("showModal()", self.CODE)

    def test_BOARD_008_adding_a_video_says_what_the_server_answered(self):
        for status in ("200", "403", "404", "422", "429"):
            self.assertTrue(EN[f"leaderboard.js.said_{status}"].strip())
        self.assertIn("[200, 403, 404, 422, 429]", self.CODE)
        self.assertIn("r.video = ", self.CODE, "BOARD-008: shown at once")

    def test_BOARD_009_the_form_says_how_to_record_a_video(self):
        text = (ROOT / "leaderboard" / "index.html").read_text(encoding="utf-8")
        self.assertRegex(text, r'id="add-record">[^<]*screen recorder[^<]*Win\+Alt\+R')

    def test_BOARD_011_names_and_the_video_button_never_break_mid_word(self):
        css = (ROOT / "css/leaderboard.css").read_text(encoding="utf-8")
        rule = lambda sel: next(b for s, b in re.findall(r"([^{}]+)\{([^}]*)\}", css) if s.strip().endswith(sel) and ":" not in s)
        self.assertIn("white-space:nowrap", rule(".scores .run span"))
        self.assertIn("text-overflow:ellipsis", rule(".scores .run span"))
        self.assertIn("white-space:nowrap", rule(".scores .run small"))
        self.assertNotRegex(css, r"break-all|overflow-wrap:\s*anywhere[^}]*\}\s*\.scores|\.scores tbody th\{[^}]*(break|anywhere)")
        self.assertIn("width:80px;height:68px", rule(".scores tbody img"))
        self.assertIn("title: r.name", self.CODE)

    def test_BOARD_003_a_name_is_only_text(self):
        self.assertNotRegex(self.CODE, r"innerHTML|outerHTML|insertAdjacentHTML|document\.write|createContextualFragment|\beval\b")

    def test_BOARD_005_links_work_at_its_own_address_too(self):
        self.assertEqual([a["href"] for a in self.PAGE.all("a") if not a["href"].startswith(("https://", "#"))], [])


class Languages(unittest.TestCase):
    OTHERS = [l for l in LANGS if l != "en"]
    ADDRESSES = ["", "demo/", "leaderboard/", "press/", "support/", "privacy/", "terms/", "credits/", "updates/"]

    def test_LANG_001_every_page_in_every_language(self):
        self.assertEqual(len(self.OTHERS), 27)
        for lang in self.OTHERS:
            self.assertTrue((ROOT / f"i18n/{lang}.json").is_file(), lang)
            for page in [ROOT / "404.html"] + [ROOT / a / "index.html" for a in self.ADDRESSES]:
                self.assertTrue((ROOT / lang / page.relative_to(ROOT)).is_file(), f"{lang}/{page.relative_to(ROOT)}")

    def test_LANG_002_the_languages_are_whole_and_the_pages_are_built(self):
        run = subprocess.run(["node", "tools/i18n.mjs", "--check"], cwd=ROOT, capture_output=True, text=True, encoding="utf-8")
        self.assertEqual(run.returncode, 0, run.stdout + run.stderr)

    def test_LANG_008_a_missing_empty_or_partial_language_fails_the_check(self):
        with tempfile.TemporaryDirectory() as tmp:
            tmp = Path(tmp)
            for f in [*ROOT.glob("tools/*.mjs"), *ROOT.glob("i18n/*"), *ROOT.glob("templates/**/*.html"), ROOT / "sitemap.xml", ROOT / "updates/notes.json",
                      *PAGES]:
                (tmp / f.relative_to(ROOT)).parent.mkdir(parents=True, exist_ok=True)
                shutil.copy(f, tmp / f.relative_to(ROOT))
            check = lambda: subprocess.run(["node", "tools/i18n.mjs", "--check"], cwd=tmp, capture_output=True, text=True, encoding="utf-8")
            self.assertEqual(check().returncode, 0, check().stdout)
            fr = tmp / "i18n/fr.json"
            whole = json.loads(fr.read_text(encoding="utf-8"))
            for broken, says in ((None, "i18n/fr.json: no such file"), ({}, "fr: empty"),
                                 (dict(list(whole.items())[1:]), "fr: 1 problem(s)")):
                with self.subTest(says=says):
                    fr.unlink(missing_ok=True)
                    if broken is not None:
                        fr.write_text(json.dumps(broken, ensure_ascii=False), encoding="utf-8")
                    run = check()
                    self.assertNotEqual(run.returncode, 0)
                    self.assertIn(says, run.stdout)

    def test_LANG_003_every_page_names_all_its_versions(self):
        for p in SITE:
            if p.path.name == "404.html":
                continue
            lang, rel = lang_of(p.path), p.path.relative_to(ROOT).as_posix().replace("index.html", "")
            address = rel[len(lang) + 1:] if lang != "en" else rel
            with self.subTest(page=rel):
                links = [a for a in p.all("link") if a.get("rel") == "alternate"]
                want = {LANGS[l][1]: f"{HOME}/{'' if l == 'en' else l + '/'}{address}" for l in LANGS} | {"x-default": f"{HOME}/{address}"}
                self.assertEqual({a["hreflang"]: a["href"] for a in links}, want)
                self.assertEqual(len(links), 29)
                self.assertEqual([a["href"] for a in p.all("link") if a.get("rel") == "canonical"], [want[LANGS[lang][1]]])
        sitemap = (ROOT / "sitemap.xml").read_text(encoding="utf-8")
        self.assertEqual(len(re.findall(r"<url>", sitemap)), 28 * 9)
        self.assertTrue(all(u.count("<xhtml:link") == 29 for u in re.findall(r"<url>.*?</url>", sitemap)))
        for lang in LANGS:
            home = ROOT / ("" if lang == "en" else lang) / "index.html"
            ld = json.loads(re.search(r'<script type="application/ld\+json">(.+?)</script>', home.read_text(encoding="utf-8"))[1])
            self.assertEqual({x["@type"]: x["inLanguage"] for x in ld},
                             {"WebSite": LANGS[lang][0], "VideoGame": [v[0] for v in LANGS.values()]}, lang)   # GAME-011

    def test_LANG_004_every_footer_has_the_language_picker(self):
        for p in SITE:
            lang = lang_of(p.path)
            with self.subTest(page=str(p.path.relative_to(ROOT))):
                text = p.path.read_text(encoding="utf-8")
                picker = re.search(r'<footer.*<details class="langs">(.+?)</details>', text, re.S)[1]
                links = re.findall(r'<a href="([^"]+)" hreflang="[^"]+" lang="([^"]+)"( aria-current="page")?>([^<]+)</a>', picker)
                self.assertEqual([(l, n) for _, l, _, n in links], [(v[0], v[2]) for v in LANGS.values()])
                self.assertEqual([l for _, l, cur, _ in links if cur], [LANGS[lang][0]])
                own = p.path.relative_to(ROOT).as_posix().replace("index.html", "")
                own = own[len(lang) + 1:] if lang != "en" else own
                self.assertTrue(all(h.endswith("/" + own) for h, _, _, _ in links), [h for h, _, _, _ in links])

    def test_LANG_005_english_pages_offer_a_language_and_never_redirect(self):
        self.assertNotRegex(LANG_JS, r"location|\.replace\(|navigate|<meta http-equiv")
        self.assertIn("navigator.languages", LANG_JS)
        for p in SITE:
            text = p.path.read_text(encoding="utf-8")
            self.assertNotIn('http-equiv="refresh"', text)
            if lang_of(p.path) != "en":
                self.assertNotIn('id="lang-offer"', text, p.path)
        self.assertIn("lang.offer", EN)
        self.assertIn("lang.offer_close", EN)

    def test_LANG_006_translated_legal_pages_defer_to_the_english(self):
        for lang in self.OTHERS:
            for name in ("privacy", "terms"):
                with self.subTest(page=f"{lang}/{name}"):
                    text = (ROOT / lang / name / "index.html").read_text(encoding="utf-8")
                    self.assertRegex(text, rf'<p class="binding">[^<]+<a href="{HOME}/{name}/" hreflang="en">')
        for name in ("privacy", "terms"):
            self.assertNotIn('class="binding"', (ROOT / name / "index.html").read_text(encoding="utf-8"))

    def test_PRIV_012_the_language_note_is_all_that_is_kept(self):
        self.assertEqual(re.findall(r"localStorage\.\w+\([^)]*\)", LANG_JS), ["localStorage.getItem(KEY)", "localStorage.setItem(KEY, 'closed')"])
        self.assertIn("KEY = 'lang-offer'", LANG_JS)
        self.assertNotRegex(LANG_JS, r"fetch|XMLHttpRequest|sendBeacon|cookie|sessionStorage|indexedDB")
        policy = (ROOT / "privacy/index.html").read_text(encoding="utf-8")
        self.assertIn("that note is all the site saves on your device, and it never leaves it", policy)


class Press(unittest.TestCase):
    PAGE = (ROOT / "press/index.html").read_text(encoding="utf-8")
    ZIP = ROOT / "press/no-bucks-given-press-kit.zip"

    def test_PRESS_001_the_zip_has_every_character_on_the_page(self):
        with zipfile.ZipFile(self.ZIP) as z:
            self.assertIsNone(z.testzip())
            inside = {n.split("/", 1)[1] for n in z.namelist()}
        shown = set(re.findall(r'href="(characters/[^"]+)" download', self.PAGE))
        self.assertTrue(shown)
        self.assertEqual(shown - inside, set())
        self.assertLessEqual({"README.txt", "LICENSE.txt", "logo.png"}, inside)

    def test_PRESS_002_the_page_tells_the_size_of_the_zip(self):
        said = int(re.search(r"Download it all \((\d+) MB\)", self.PAGE)[1])
        self.assertLess(abs(said - self.ZIP.stat().st_size / 1e6), 1)

    def test_PRESS_003_the_readme_tells_where_to_find_us(self):
        with zipfile.ZipFile(self.ZIP) as z:
            readme = z.read("No Bucks Given/README.txt").decode("utf-8")
        self.assertIn("https://playnobucksgiven.com/", readme)
        self.assertIn("support@n3astudios.com", readme)
        self.assertNotIn("github.io", readme)


class Game(unittest.TestCase):
    HOME_PAGE = (ROOT / "index.html").read_text(encoding="utf-8")
    PRESS_PAGE = Press.PAGE
    BOSSES = ["Rocky Bulboa", "Captain Goldenbutt", "Rabid Panda", "Bruce the Moose", "Deborah from the HOA", "Cartzilla",
              "The Prize Pig", "The Cow Who Jumped Over It"]   # the game's LevelTuning.BossNames, place by place

    def list_in_script(self, name):
        return re.findall(r"^  \['(\w+)',", re.search(rf"const {name} = \[\n(.+?)\n\];", SCRIPT, re.S)[1], re.M)

    def test_GAME_009_the_site_never_says_bonk(self):
        files = [p for p in ROOT.rglob("*") if p.suffix in (".html", ".js", ".css", ".xml", ".txt", ".json")
                 and not p.relative_to(ROOT).parts[0] in (".git", ".github", "docs", "tests")]
        texts = [(str(p.relative_to(ROOT)), p.read_text(encoding="utf-8")) for p in files]
        with zipfile.ZipFile(ROOT / "press/no-bucks-given-press-kit.zip") as z:
            texts += [(n, z.read(n).decode("utf-8")) for n in z.namelist() if n.endswith((".txt", ".md", ".html"))]
        said = [name for name, text in texts if "bonk" in text.replace(".bonked", "").lower()]   # r.bonked: the server's field
        self.assertEqual(said, [], "GAME-009: say whack, not bonk")

    def test_GAME_007_the_counts_are_the_games(self):
        junk, bushes = self.list_in_script("JUNK"), self.list_in_script("BUSHES")
        self.assertEqual((len(junk), len(set(junk)), len(bushes), len(set(bushes))), (45, 45, 22, 22))
        self.assertEqual([j for j in junk if not (ROOT / f"img/junk/{j}.webp").is_file()], [])
        self.assertEqual([b for b in bushes if not (ROOT / f"img/{b}.webp").is_file()], [])
        self.assertEqual(len(re.findall(r'<button type="button" data-w=', self.HOME_PAGE)), 15)
        for page, words in ((self.HOME_PAGE, ("45 kinds of junk", "Twenty-two bushes", "73 of them")),
                            (self.PRESS_PAGE, ("45 kinds of junk", "Twenty-two of them", "fifteen weapons", "<dd>73,"))):
            for w in words:
                self.assertTrue(w in page, w)

    def test_GAME_008_the_bush_rack_starts_with_the_starters_eleven_a_shelf(self):
        bushes = self.list_in_script("BUSHES")
        self.assertEqual(bushes[:3], ["shrub_rose", "shrub_hydrangea", "bush"])   # the game's picker: Rosebush, Hydrangry, Boxwood
        css = (ROOT / "css/home.css").read_text(encoding="utf-8")
        self.assertRegex(css, r"\.rack\{[^}]*grid-template-columns:repeat\(11,[^}]*100% 50%")
        self.assertRegex(css, r"@media\(max-width:620px\)\{[^@]*\.rack\{grid-template-columns:repeat\(6,[^}]*25%")
        self.assertIn("BUSHES.findIndex(([pic]) => pic === 'bush')", SCRIPT)   # the Boxwood is picked first, and Dillion sits elsewhere

    def test_GAME_002_the_fight_card_has_every_boss(self):
        card = re.search(r'<div class="bill"(.+?)<!-- /bill -->', self.HOME_PAGE, re.S)[1]
        self.assertEqual(re.findall(r'<b class="who">([^<]+)</b>', card), self.BOSSES)
        for words in ("7:30", "Herd Rage", "entrance", "ding ding"):
            self.assertTrue(words in card, words)
        for p in SITE:
            text = p.path.read_text(encoding="utf-8")
            self.assertNotRegex(text, r"(?i)moose</b>\s*boss of the meadow|cow queen</b>\s*boss of the swamp|Golden Moose", p.path)
        cast = re.findall(r"<b>([^<]+)</b>Boss of", self.PRESS_PAGE)
        self.assertEqual(sorted(cast), sorted(self.BOSSES))

    def test_GAME_003_dares_and_the_daily_run(self):
        for words in ("Dares", "golden acorns", "Daily run", "everybody", "One try"):
            self.assertTrue(words in self.HOME_PAGE, words)

    def test_GAME_004_what_came_with_the_newer_builds(self):
        for words in ("seven secret combos", "pairs with", "hats", "Christmas in the Meadow", "mouse button", "Tell us",
                      "build number", "N3A Studios film"):
            self.assertTrue(words in self.HOME_PAGE, words)

    def test_GAME_010_captain_goldenbutt_is_the_cornfields_boss(self):
        self.assertIn('<span>The Cornfield</span> <b class="who">Captain Goldenbutt</b> His treasure comes from within.', self.HOME_PAGE)
        self.assertIn('<a href="characters/captain_goldenbutt.png" download><img src="thumbs/captain_goldenbutt.webp"', self.PRESS_PAGE)
        with zipfile.ZipFile(Press.ZIP) as z:
            self.assertIn("No Bucks Given/characters/captain_goldenbutt.png", z.namelist())
            readme = z.read("No Bucks Given/README.txt").decode("utf-8")
        self.assertEqual(EN["game.item.AngryDoug"], "Goldenbutt is angry today")
        self.assertEqual(EN["home.js.bush.Pumpkin.how"], "Beat Captain Goldenbutt.")
        texts = [readme, SCRIPT] + [p.path.read_text(encoding="utf-8") for p in SITE] + \
                [f.read_text(encoding="utf-8") for f in (ROOT / "i18n").glob("*.json")]
        self.assertEqual([t[:60] for t in texts if "Bigger Doug" in t], [])

    def test_GAME_011_the_game_speaks_28_languages(self):
        demo = (ROOT / "demo/index.html").read_text(encoding="utf-8")
        for page in (self.HOME_PAGE, demo):
            self.assertIn("English and 27 more languages", page)
            self.assertIn("Automatic", page)
        self.assertIn("<dd>English and 27 more", self.PRESS_PAGE)
        with zipfile.ZipFile(Press.ZIP) as z:
            self.assertIn("English and 27 more languages", z.read("No Bucks Given/README.txt").decode("utf-8"))
        # the JSON-LD list: LANG-003's test

    def test_GAME_012_what_came_with_build_120(self):
        for words in ("Continue", "crosshair", "NOGGIN!", "level 25", "Mama Panda", "dinner bell", "baby pandas", "tip"):
            self.assertTrue(words in self.HOME_PAGE, words)

    def test_GAME_005_every_postcard_has_two_sizes(self):
        cards = re.findall(r'<a href="img/shots/([\w-]+)\.webp" data-cap="([^"]+)"><img src="img/shots/([\w-]+)\.webp"', self.HOME_PAGE)
        self.assertGreaterEqual(len(cards), 10)
        self.assertEqual([big for big, _, small in cards if small != big + "_s"], [])
        caps = " ".join(cap for _, cap, _ in cards)
        for who in ("Rocky Bulboa", "Bruce the Moose", "entrance"):
            self.assertIn(who, caps)
        offered = set(re.findall(r'<img src="\.\./img/shots/([\w-]+)_s\.webp"', self.PRESS_PAGE))
        self.assertEqual({big for big, _, _ in cards} - offered, set())


if __name__ == "__main__":
    unittest.main()
