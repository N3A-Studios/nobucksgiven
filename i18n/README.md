# The website's words, in 28 languages

`en.json` holds every word the site shows: page text, picture descriptions, titles, search and link-preview text, and what the
page scripts say. English is the source. Each other language has its own file here, and `node tools/i18n.mjs` builds every page
from `templates/` in every language. A string a language doesn't have yet shows in English. The rules are in
[docs/specs/languages.md](../docs/specs/languages.md) (LANG-001 to LANG-008).

| File | Language | The game's code | Address |
|---|---|---|---|
| `fr.json` | Français | fr | /fr/ |
| `de.json` | Deutsch | de | /de/ |
| `it.json` | Italiano | it | /it/ |
| `es.json` | Español (España) | es | /es/ |
| `es-419.json` | Español (Latinoamérica) | es_MX | /es-419/ |
| `pt-pt.json` | Português (Portugal) | pt_PT | /pt-pt/ |
| `pt-br.json` | Português (Brasil) | pt_BR | /pt-br/ |
| `ru.json` | Русский | ru | /ru/ |
| `uk.json` | Українська | uk | /uk/ |
| `pl.json` | Polski | pl | /pl/ |
| `cs.json` | Čeština | cs | /cs/ |
| `hu.json` | Magyar | hu | /hu/ |
| `ro.json` | Română | ro | /ro/ |
| `bg.json` | Български | bg | /bg/ |
| `el.json` | Ελληνικά | el | /el/ |
| `tr.json` | Türkçe | tr | /tr/ |
| `nl.json` | Nederlands | nl | /nl/ |
| `sv.json` | Svenska | sv | /sv/ |
| `da.json` | Dansk | da | /da/ |
| `nb.json` | Norsk bokmål | nb | /nb/ |
| `fi.json` | Suomi | fi | /fi/ |
| `ja.json` | 日本語 | ja | /ja/ |
| `ko.json` | 한국어 | ko | /ko/ |
| `zh-cn.json` | 简体中文 | zh_CN | /zh-cn/ |
| `zh-tw.json` | 繁體中文 | zh_TW | /zh-tw/ |
| `id.json` | Bahasa Indonesia | id | /id/ |
| `vi.json` | Tiếng Việt | vi | /vi/ |

The address scheme: lowercase web language tags, the region only where one language has two versions (es / es-419, pt-pt /
pt-br, zh-cn / zh-tw). English stays at the root.

## Translating

Edit only your language's `.json` file. Copy every key from `en.json` (not `_context`) and put your translation as its value.
`_context` in `en.json` explains strings that need it; `*` in a context key stands for any part of a key.

From the game's translator rules (wave 3), which hold here too:

- The game's name "No Bucks Given" stays English. Character and boss names (Bruce, Big Doug, Rocky Bulboa, Deborah, Cartzilla, Buttercup, Cookie, Tater Tot, Bearnice...) stay as they are unless the joke only works translated; then make a natural local pun.
- Card, weapon, junk and dare names: translate so they're funny and natural for a player in that language, not word for word. Keep the jokes (Bush Bucks, HOLY TRASH, Suspiciously Nice) as jokes. Pick one translation per name and use it consistently.
- Keep placeholders exactly ({Move}, {0}, {name}), BBCode tags, \n line breaks and leading/trailing spaces. Fill plural forms per the file's Plural-Forms header.
- Short text (buttons, labels under 25 characters) should stay within about 130% of the English length; prefer a shorter wording.
- Informal "you" where the language has a choice (du, tu, tú, ты...), like a game talking to a friend.
- Check with tools/lang.py (its check command) that your files have every msgid and valid syntax.

What that means on the website:

- **Names the game has:** `game.bush.*`, `game.item.*` and `game.place.*` are the game's own names for bushes, weapons, roots,
  combos, junk, dares and places. Use exactly what the game's `translations/<code>.po` says for your language, so the site and the
  game agree. Same for achievement names (the `<b>` at the start of each "Things You Probably Shouldn't Do" line).
- **HTML instead of BBCode:** keep every tag exactly as it is in English, attributes included (`<a href="../demo/">`,
  `<span class="js-only">`, `<b>`, `<br>`). Move tags where your sentence needs them; translate only the words between them.
  Never translate inside `<code>`.
- **Placeholders** look like `{n}`, `{weapon}`, `{bush}`: keep each one, move it where it belongs.
- **Plural forms:** keys ending in `.one` / `.other` are one plural string. Give the forms your language uses for whole numbers
  (`.one`, `.two`, `.few`, `.many`, `.other`, as in CLDR); the check tells you which ones it expects.
- **`lang.offer`** is shown to visitors whose browser speaks your language, on the English page: write "This page is also in
  <your language>" in your language ("Diese Seite gibt es auch auf Deutsch.").
- **Legal pages:** translate the privacy policy and the terms closely. Your page says the English version is the binding one.
- Typographic quotes and apostrophes of your language are welcome (’ „ “ « » 「 」).
- Check your file: `node tools/i18n.mjs --check` lists, per language, every missing key and every broken tag or placeholder. Then
  build: `node tools/i18n.mjs`, and commit your `.json` file together with the pages it rebuilt.

Every language file must have every key (LANG-008): the check fails on a missing, empty (`{}`) or partial file. The build
still shows English for what is missing, so a half-done file never breaks a page.

## Adding or changing a string

1. Put the words in `en.json` under a key that says where and what it is: `<page>.<section>.<short_words>` for page text,
   `<page>.js.<what>` for what a page script shows (`home.js.*`, `leaderboard.js.*`), `game.*` for the game's own names,
   `common.*` for text on several pages. Keep keys stable: never rename one just because the English wording changed.
2. In the page, put `{{the.key}}` in `templates/<page>` where the words go (text or an attribute such as `alt="{{...}}"`). Page
   scripts read their strings from the page: add the key's prefix to the page's `{{@json ...}}` if it isn't there, and use
   `tr('the.key', { name: value })`.
3. Add a `_context` line if a translator could misread it.
4. Run `node tools/i18n.mjs`. The pages are rebuilt for every language; the new string shows in English until translated.
5. The tests (`python -m unittest discover tests`) fail until every started language has the new key. That's on purpose: a
   change to the English text gets translated before it ships, the same rule the game has. If the meaning of an English string
   changes, give it a new key, so every language has to translate it again.

Never edit the built pages (`index.html`, `demo/index.html`, `de/...`): the build overwrites them, and the check fails if they
differ from what the sources say.
