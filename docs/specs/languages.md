# Languages (LANG)
The site in English and in the game's 27 other languages. English is the source: `i18n/en.json` holds every word a page or
its scripts show, `templates/` holds the pages, and `node tools/i18n.mjs` builds them. How to translate or add a string:
[i18n/README.md](../../i18n/README.md).

- **LANG-001** Every page is at its usual address in English and under `/<code>/` in each of the 27 other languages (codes in
  `tools/i18n.mjs`: fr, de, it, es, es-419, pt-pt, pt-br, ru, uk, pl, cs, hu, ro, bg, el, tr, nl, sv, da, nb, fi, ja, ko, zh-cn, zh-tw,
  id, vi), built from `i18n/<code>.json`. A string a language doesn't have yet shows in English.
- **LANG-002** A language file that has been started has every string of `en.json` (and the plural forms its language uses), with
  the same `{placeholders}`, the same HTML tags and the same text inside `<code>`. The built pages are what the sources say: running
  the build changes nothing. So changing English text means changing the language files too.
- **LANG-003** Every page but the lost one names its language, has itself as canonical, and links all 28 versions with hreflang,
  plus English as x-default. The sitemap lists every version of every page with the same alternates. The front page's JSON-LD
  says which language it is in (the WebSite; the VideoGame lists the game's languages, GAME-011).
- **LANG-004** Every footer has a language picker: each language in its own name, each link to the same page in that language.
- **LANG-005** On an English page, a visitor whose browser prefers one of the other languages gets one line, in that language,
  offering that version, and a button to close it for good. Nobody is sent anywhere on their own.
- **LANG-006** The translated privacy policy and terms say at the top that the English version is the binding one, and link to it.
- **LANG-007** Each language reads in a font that has all its letters: pages the webfonts can't spell use system fonts, and no
  word mixes two fonts. No extra font is downloaded. [manual]
- **LANG-008** All 27 language files are there and whole: `node tools/i18n.mjs --check` fails when one is missing, empty
  (`{}`) or lacks a string, so no page ships half in English.
