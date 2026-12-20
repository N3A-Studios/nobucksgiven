# The leaderboard (BOARD)
The page at playnobucksgiven.com/leaderboard/, also served at leaderboard.playnobucksgiven.com (by the game's leaderboard
server, see its docs/specs/leaderboard.md).

- **BOARD-001** It offers the same lists as the game: this week or all time, each trip, each meanness.
- **BOARD-002** Every bush a player can send has a name and a picture here.
- **BOARD-003** A player's name is only ever shown as plain text, never run as part of the page.
- **BOARD-004** The top three stand on the stumps. An empty list says so, and so does a server that doesn't answer, with
  a button to try again. [manual]
- **BOARD-005** Its links to the other pages are whole addresses, because the page is also served at its own address.
- **BOARD-010** Pressing a line opens its run's card: place, name, how many it whacked, time, level and bush, and the build the game sent
  (weapons and roots with their levels, combos, junk with counts, dares), with the game's pictures where the site has them
  and the names always. A run from before builds were sent says "Build not recorded."
- **BOARD-007** Every weapon, root, combo, junk and dare the leaderboard server takes has its game name here, and every
  picture named exists.
- **BOARD-008** A run's video plays in its card. "Add your video" takes the code the game gives and a YouTube or Twitch link,
  says what the server answered, and shows the video at once.
- **BOARD-009** "Add your video" has one short line on how to record one: the phone's screen recorder, or Win+Alt+R (Xbox Game
  Bar) on a PC, then upload to YouTube and copy the link.
- **BOARD-011** In the list a player's name and the "video" button never break mid-word: the name stays on one line (shortened
  with … and shown in full on hover if it can't fit) and the button never wraps, so a line with a video is as tall as one
  without at desktop width. The bush picture beside the name is about 80 px wide there (the pictures are 176 px or more tall,
  so it stays sharp). On a narrow phone the button is just its play mark and the table never scrolls sideways. [layout: manual]

## Retired

- ~~**BOARD-006**~~ Retired, replaced by BOARD-010 (the card says "whacked", not "bonked").
