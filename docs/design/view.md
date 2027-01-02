# The view

What the screen shows: play, and the Map. The build is #53; the mock-ups
and the Big-map lab are linked there.

## Rules

- **Play happens zoomed in, following the loco** (#136), **with the view
  led toward where it runs** (Tom, 2027-01-01, #407). While the loco
  moves, the view eases ahead of it, to 0.4 of the way from the middle of
  the screen to its edge in the direction it runs on screen, so the same
  at any zoom, turn or orientation. It eases over about 1.5 s and swings
  through the loco when it reverses. Standing, the view holds where the
  run left it, so a switch or car stays where the player is about to tap
  it; before the first run the loco is in the middle. The lead is the same
  at any speed above a creep (holding and the fixed lead: Tom,
  2027-01-01). A creep above about 1 km/h counts as a run, so coupling up
  leads too (the lead's share, its ease time and the creep speed
  retunable). It eases on the game's clock, so the same on any screen's
  refresh rate. A drag pans away from it; ◎ follows it again. While the
  loco is off the screen, an arrow at the screen's edge points to it, with
  how far it is.
- **Play zoom is set in pixels per metre**, not as a share of the map, so
  play looks the same however big the map grows.
- **A two-finger twist turns the play view** (Tom, 2026-12-26, #96),
  freely, as in phone map apps; tapping the north arrow turns it back.
  Labels and the north arrow stay upright. The turn isn't saved: each
  session starts from the automatic quarter turn. The Map doesn't follow
  it: its first step keeps the automatic turn, and the others stay north
  up.
- **Switches show their names** (#139), so a job sheet's "run round via
  J5" can be followed: each switch's id beside it, on the side away from
  its diverging leg, in play and on the Map's two yard steps, where a dot
  marks each switch. Where track runs there, the name goes to the other
  side or round the switch, off the track if it can, but never nearer
  another switch than its own, where it would read as that one's (#203).
  A name that would cover a switch, a track number, a coupling, the
  arrows or another name is left out, so a crowded view thins itself
  out; the switch a taken job runs round by is placed first. A padlocked
  switch's lock sits beside it on a side with no other track, its name's
  side first, so it reads as that switch's and stays off stock alongside
  (#227; retunable).
- **Each yard track's number sits on a disc just past its clearance
  mark** (12 m). Where the disc would cover a switch at the zoom shown,
  as at a junction on the Map's yard step, it moves on along its track
  until it is clear of the switches and of the discs already placed
  (#203; retunable). A disc that would sit under the buttons down the
  left of the screen or the Jobs button, even partly, moves on the same
  way, or else back toward its clearance mark, and failing that is left
  out, so a button never half hides a number; a disc wholly off the
  screen stays off (#210; retunable). On the Map, where a big yard's
  tracks lie a few px apart, a disc that finds no clear spot is left out
  rather than lying on another disc or on a switch's dot (#366); where
  that leaves out an end of a group of tracks (S1 to S4, F1 to F16, the
  plain numbers), the discs are placed again with each group's ends
  first, so the ends show where there's room. Switch names there keep a
  little apart from the names above and below them, and one with no room
  for that is left out (#355; retunable).
- **Close switches ask which** (#23; Tom, 2026-12-24). A tap squarely on
  one switch throws it. A tap with a second switch in reach, not much
  farther than the nearest, opens a small menu over the spot instead, a
  button per switch: a diagram of it, turned as the screen shows it, with
  the leg it would be set to in its target's colours (green normal, yellow
  reversed), and its name. The buttons stand as their switches do on
  screen. Choosing a padlocked main switch opens the ask-for-the-main menu,
  as a tap does. Couplings and cars keep nearest-wins.
- **Zoomed out, the track shows where each switch leads** (Tom,
  2026-12-26, #29). At the plain-line zoom levels, the leg a switch is
  set to is drawn a bit brighter and the leg it isn't set to greyed,
  each all the way to the next switch or buffer. At those zooms this
  replaces the 25 m fade of the unset leg (`SWITCH_DIM_LENGTH`); at close
  zoom the rails-and-ties drawing and its fade stay as they are. A
  stretch that is a leg of the switch at each end (a crossover, a yard
  track with points at both ends) is coloured half by each switch, so one
  lined from one end only reads half bright, half grey (Tom, 2026-12-26).
  The colours are retunable.
- **Each throw flashes the switch's name** (#23; Tom, 2026-12-24): after
  any throw, by the menu or a plain tap, its name and new position show
  beside it for a couple of seconds of screen time, not game time, so a
  wrong throw is seen.
- **A notice stays within the screen** (#277; Tom, 2026-12-28). It sits
  centred under the clock; one too wide for the screen, less a margin
  each side that keeps it clear of the zoom buttons, wraps onto further
  lines, all centred. Three lines at most, so the longest notices read
  whole on a phone 320 px wide (#301): a longer one is cut with an
  ellipsis on the third. The margin and the three lines are retunable.
  Switch names under a notice are left out while it shows, and the arrow
  to the loco keeps below it (#259).
- **Each kind of loco and car is drawn with its own shape from above**
  (#169; Tom, 2026-12-25 and 2026-12-26), in FA's paint, flat: a loco's
  hoods, cab and walkways; a box car's roof; a hopper's roof between its
  sloped end bays; a gondola's walls round its load or floor; a flat's
  deck and load; a tank's round barrel and dome; a coach's roof and sides.
  Zoomed right out each is one bar; at play zoom its outline and paint;
  from about 4 px/m walkways, chevrons, hatches and the like. Tanks are
  painted by what they carry (about one wine tank in four a private
  owner's blue), coaches in mixed liveries, and each car is a little worn,
  the same every time. The card's highlight, hand brakes, couplings and
  the reverser's arrow read as before; a hand brake's band stays a
  narrow stripe across the car's middle however close the zoom (#225).
  How an empty car reads and the exact zooms are the build's choices,
  retunable: an empty box car, hopper or tank shows a dark core, an
  empty gondola its floor and an empty flat its bare deck (#177).
- **The Map is the overview**, separate from play zoom. A Map button opens
  it, and zooming out past play's widest level does too. The controls stay
  live while it is open. Nothing on it can be worked: no switches, no
  couplings, no cards.
- **The Map has three steps out:**
  1. **The yard**, drawn in its own shape and turned as play is, widened
     across the yard so its parallel tracks come apart. Lengths along the
     yard stay true. It shows the track numbers, the cars, the loco and
     what play shows.
  2. **The yard as lines**, north up: every stretch of track as a straight
     line, with the main line in full.
  3. **The lines out of the yard's station**, north up, to their next
     junction ([rail-network-junin.md](../reference/rail-network-junin.md),
     [rail-network-rufino.md](../reference/rail-network-rufino.md)), each
     drawn from the station. Closed lines are dashed. A line closed by the
     game's years, or another railway's crossing it, on the way doesn't
     end a line there: SM-C runs on past Alberdi to Rufino (#142). Another
     railway's line ending at it does: SM-10 stops at Huinca Renancó. Each
     line's name and where it goes stand beside its end, clear of the
     others where the screen allows.
     The other yards' lines are drawn under the yard's own, thinner and
     fainter, each from its own station, with only where it goes in small,
     dim type beside its end; the other yard's line back to this one is
     left out, as this yard's own runs there. The step is fitted to them
     too, so Junín's Map shows where SM-C's traffic goes on from Rufino,
     and Rufino's where it goes on from Junín (#159).
- **The Map's title names the step** ("Map · the yard · 1 of 3") on its
  own line just above the Engine button, lined up with it; the Map leaves
  room for that line, and the track numbers and switch names keep clear
  of it, so nothing hides it (#364; retunable).
- **A tap on the Map goes there.** On steps 1 and 2 play opens looking at
  the spot tapped, not following the loco. On step 3 a tap steps in to the
  yard.
- **The dev overlay is for troubleshooting** (#42). A long press of about a
  second on the version number turns it on, and again off; it starts off
  at every load, and ships in every release. It only shows: ids and the
  figures play hides drawn over the yard (couplings' gap, air and work,
  vehicles' and trains' ids and speed, hand brakes, switches and the leg
  each is set for, tracks and segments; only switches and tracks on the
  Map's yard steps), and a panel under the clock of the clock, jobs
  against par (next, taken first, so they show on the smallest phones,
  #223), the main, through trains, held arrivals, industries, the pool and
  `stateProblems()`, folded to one line by a tap on its header. Labels that
  would cover a coupling or each other are left out.
- **Save state** on the panel downloads the yard as it stands, a JSON file
  holding both parts of the save under their localStorage keys. To open
  it, write each key's value into localStorage on the game's page and
  reload, for example from the browser console:
  `for (const [k, v] of Object.entries(FILE)) localStorage.setItem(k, JSON.stringify(v))`,
  with `FILE` the file's contents. It loads only into a build with the
  same `SAVE_KEY` and WORLD DATA.

## Open

- None.
