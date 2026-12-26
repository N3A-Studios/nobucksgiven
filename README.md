# No Bucks Given

[![An angry bush wearing a traffic cone, a tire and a toilet seat runs from a herd of deer, with three goats and two dogs](promo/steam/main_1232x706.png)](https://playnobucksgiven.com/)

**You're a bush. The deer want to eat you. You've had enough.**

Throw rocks. Whack deer. Wear garbage until you're a walking landfill. Befriend three real goats. Lose a leaf to a deer named
Kevin, who will wear it next time. Nobody dies. They just think about what they did.

No Bucks Given is a game in a hand-drawn style by N3A Studios, coming to Steam and Android in 2027.

**Play with the website: <https://playnobucksgiven.com/>**

## What's in here

This is the game's website and its pictures. The game itself isn't in here.

| | |
|---|---|
| [`press/`](press/) | the press kit: facts, descriptions, character cutouts, and [everything in one zip](press/no-bucks-given-press-kit.zip) |
| [`promo/steam/`](promo/steam/), [`promo/play/`](promo/play/) | the store pictures, full size |
| [`promo/paintings/`](promo/paintings/) | the two cover paintings, without words |
| everything else | the website: plain HTML, CSS and JavaScript, no build step |

All the pages: [the game](https://playnobucksgiven.com/), [leaderboard](https://leaderboard.playnobucksgiven.com/), [press kit](https://playnobucksgiven.com/press/), [support](https://playnobucksgiven.com/support/), [privacy](https://playnobucksgiven.com/privacy/),
[terms](https://playnobucksgiven.com/terms/), [credits](https://playnobucksgiven.com/credits/), [what's new](https://playnobucksgiven.com/updates/), and [a lost page](https://playnobucksgiven.com/404.html).

## Using the pictures

Writing, filming, streaming or drawing something about the game? Use any of it, no need to ask. Stream it, film it, monetize
it, please. Just don't sell the pictures themselves. The one-page version is in [LICENSE.md](LICENSE.md).

## Found a bug?

In the game or on the site, tell us on the [Issues page](https://github.com/N3A-Studios/nobucksgiven/issues).

## Changing the website

Open the folder through any small web server (`python -m http.server`, for example). `css/site.css` is shared by every page;
`css/home.css` and `js/home.js` are the front page.

The site is in English and 27 more languages. The pages are built: edit the page in `templates/` and its words in
`i18n/en.json`, then run `node tools/i18n.mjs` (Node 20 or newer, no packages) and commit what it rebuilt. How the words and the
translations work is in [i18n/README.md](i18n/README.md).

`updates/notes.json` is written by the game's build (one entry per build), which rebuilds the pages in the same commit.

What the site must do is in [`docs/specs/`](docs/specs/), and `python -m unittest discover tests` checks it (it runs
`node tools/i18n.mjs --check` too). Change the spec first, then the test, then the page.
