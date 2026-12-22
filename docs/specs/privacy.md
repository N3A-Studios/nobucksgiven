# Privacy (PRIV)
The privacy page makes these promises about the website. Changing one means changing that page too.

- **PRIV-001** No page loads a font, script, style, picture or sound from another site.
- ~~**PRIV-002** The site keeps nothing on the visitor's device and sends nothing anywhere: no cookies, no storage, no
  analytics.~~ Replaced by PRIV-005 when the Leaderboard page came (2026-12-16).
- **PRIV-003** Nothing loads from YouTube until the visitor presses play; then the video comes from
  youtube-nocookie.com.
- **PRIV-004** Without JavaScript, pressing play opens the same video on YouTube.
- ~~**PRIV-005** The site keeps nothing on the visitor's device and has no cookies, storage or analytics. Only the Leaderboard
  page asks for something: the list from our own server, without cookies and without saying which page asked.~~ Replaced by
  PRIV-008 when runs got videos (2026-12-19).
- **PRIV-006** The game has no ads on any system: the privacy policy and the terms say so, and no page explains ad settings.
- **PRIV-007** The privacy policy says that Play Games comes with the Google Play version, and that the test versions don't
  have it, until a build of the game has it.
- ~~**PRIV-008** The site keeps nothing on the visitor's device and has no cookies, storage or analytics. Only the Leaderboard
  page talks to a server, our own: it asks for the list, and sends a code, a link and which run it is for when the visitor adds their video. Never
  with cookies, never saying which page asked.~~ Replaced by PRIV-010 when the visit counter came (2026-12-19).
- **PRIV-009** A run's video on the Leaderboard page loads nothing until the visitor presses play; then a YouTube video comes
  from youtube-nocookie.com and a Twitch one from player.twitch.tv or clips.twitch.tv. The privacy policy says so.
- ~~**PRIV-010** The site has no cookies, keeps nothing on the visitor's device and has no ads. Every page tells GoatCounter it was
  visited: the page's address, where the visitor came from, the browser and screen size, and the country (GoatCounter works it out
  from the IP address and doesn't keep the address). No personal profile, nothing that follows a visitor between sites. Besides
  that, only the Leaderboard page talks to a server, our own: it asks for the list, and sends a code, a link and which run it is for
  when the visitor adds their video. Never with cookies, never saying which page asked. The privacy policy says all this.~~ Replaced by PRIV-012 when the site came in other languages (2026-12-20).
- **PRIV-012** The site has no cookies and no ads, and keeps one thing on the visitor's device: if they close the line
  offering the page in their language (LANG-005), their browser notes that (`localStorage`, `lang-offer`) so it isn't offered
  again. The note never leaves the device. Every page tells GoatCounter it was
  visited: the page's address, where the visitor came from, the browser and screen size, and the country (GoatCounter works it out
  from the IP address and doesn't keep the address). No personal profile, nothing that follows a visitor between sites. Besides
  that, only the Leaderboard page talks to a server, our own: it asks for the list, and sends a code, a link and which run it is for
  when the visitor adds their video. Never with cookies, never saying which page asked. The privacy policy says all this.
- **PRIV-011** The counter script is our own copy, `js/count.js` (GoatCounter's, ISC license, unchanged), so PRIV-001 still holds.
  Every page loads it with `data-goatcounter` pointing at `https://playnobucksgiven.goatcounter.com/count`, the only other site a page
  talks to for counting.
- **PRIV-013** The privacy policy says the game sends crash reports and play stats by itself, on by default with a switch in Settings
  (the game's STATS-001 to STATS-005), what each carries, what never goes along, and how long they are kept (newest 20 crash reports of each
  kind, play stats 180 days), in every language.
- **PRIV-014** The privacy policy also says a play-stats note carries where on the map the run ended (meters from the middle of the place,
  rounded to the meter), and that each copy of the game makes a random install number the first time it reports: made from nothing about
  the player, used only to count players and how many a crash happened to, never shown, deleted when the switch is turned off and made
  anew when it is turned on, in every language.
- **PRIV-015** The privacy policy says that on Google Play the game is free to try (the demo) and one in-app purchase through Google Play
  unlocks the full game; that Google handles the payment under its own privacy policy and Google Play's terms, so N3A Studios never sees
  card or payment details, name or email; that the game asks Google Play whether the Google account bought the unlock (at start and when the
  app comes back to the front), remembers "unlocked" on the device next to the settings and never in the save, sends nothing about the
  purchase to N3A Studios' servers, and unlocks again by itself after a reinstall or a new phone on the same Google account; and that refunds go
  through Google Play. It has a line in "The short version", a section of its own (`id="purchase"`) and a line in what the game keeps on the
  device, in every language, and names no price.
