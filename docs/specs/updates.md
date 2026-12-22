# What's new (UPD)
`/updates/`: every build of the game, newest first, in the words of the people who made it. The game's build writes the notes
(the game's `docs/specs/patchnotes.md`, NOTES-009); this site only shows them.

- **UPD-001** The What's new page lists every build in `updates/notes.json`, newest first: "Build N" with its date, then New,
  Changed and Fixed, each only when it has lines.
- **UPD-002** It is at `/updates/` and in every language (LANG-001). Its own words are translated like any page; the notes stay
  English in every language, and the page says so.
- **UPD-003** The list is built into the page with the others (`node tools/i18n.mjs`): no script and nothing fetched, so PRIV-012
  holds. A note is only text: `<`, `&` and quotes show as written, never as HTML.
- **UPD-004** With no builds yet, the page says the notes come with the next build.
- **UPD-005** Every page's footer links to What's new.
- **UPD-006** `updates/notes.json` is `{"builds": [...]}`; each build has `build` (a whole number), `date` (YYYY-MM-DD) and `new`,
  `changed`, `fixed` (lists of text), with at least one line. Each build once, newest first, at most 100. The game's build
  changes the file and rebuilds the pages in one commit, straight to main.
