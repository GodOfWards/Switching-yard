# Network scale: Argentina at 1:1

The scope of a game that covers the whole FA network, not only the yards
it has today (#179). It sets out what exists, what the sizes really are,
the options, and Tom's calls on them. The facts it rests on are in
[../reference/network-scale.md](../reference/network-scale.md).

## Rules

Tom's calls ([decisions.md](../decisions.md)). The first four are from
2026-10-08 (#52); the next three from 2026-12-26 (#179), which change the
two-tier rule and keep the one-file rule; the last from 2026-12-27 (#179).

- **"Active" means track in the FA era**: OSM `rail` plus `disused`.
- **Two tiers, for now**: the network is a line graph, and full switching
  track exists only in the yards that are played. The goal below ends
  this, stage by stage.
- **The graph goes in WORLD DATA**, made by a script in the repo, **so the
  game stays one file.**
- **The game is set in 1977 or later.**
- **The goal is every station switchable** (option C below): every
  broad-gauge line drivable at 1:1 and every station on it playable.
  It is built in the stages' order: the whole network on the Map first,
  then Junín–Rufino as track, then wider lines, then stations. The order
  is the thread's reading of Tom's pick, which he didn't contest; he
  hasn't made it a call. How to make the long runs between yards fun is
  designed when the Junín–Rufino line gets close (#187).
- **One file.** `index.html` stays whole, everything parsed at start.
  Once it passes a measured limit, regions are stored as text inside it
  and parsed when the player nears them. No separate region files. The
  limit is a retunable threshold: `index.html` over about 5 MB, or a load
  over 2 s on Tom's phone.
- **A station generated from OSM is playable as it comes**, with default
  operations, and **marked in the game as generated**. Any station can
  later be researched and built up by hand, as Junín and Rufino were, and
  loses the mark.
- **Lines open only on demand are drawn as open** (Tom, 2026-12-27,
  #179), not as a state of their own, for now: the state only exists from
  1980, the game is set in 1977 or later with no year fixed, so it may be
  before 1980, and no source names the lines ([fa-line-dating.md](../reference/fa-line-dating.md)). Revisited
  if a year after 1980 is fixed or a list of the lines is found.

## Open

- **Making the long runs between yards fun** (#187), designed when the
  Junín–Rufino line gets close.

## Generated stations

How a generated station is made (Claude's proposal, 2026-12-26, put to
Tom before his call; each part retunable). Of Junín's three kinds of
work, it gets the first generated, the second reused, and defaults in
place of the third:

- **Track** comes from OSM as Junín's did (`rail` plus `disused`), with no
  hand fixes. OSM's `abandoned` and razed ways inside the station are
  listed as possibly there in 1977, not laid, so research can put them
  back one station at a time. Today's OSM can also hold track FA never
  had, sidings added or yards rebuilt since the FA era, which only research
  takes out. So the network starts from today's map and is researched
  backwards where a station is played seriously; the "generated" mark
  covers both kinds of error.
- **Rules** are the game's own, already written for any yard.
- **Operations** are defaults drawn from data that covers the whole
  country, not invented station by station:
  - **Track roles** from the layout: the through loop is the running
    track, dead ends are sidings.
  - **Industries** from real lists where they exist, such as MAGyP's
    list of grain stores and their rail access (modern, read so far only
    for Junín's area: [../reference/fa-freight-traffic.md](../reference/fa-freight-traffic.md)),
    so elevators stand where real ones stand or stood; otherwise a
    generic shed.
  - **Traffic** sized by the line's 1978 tonnage band (World Bank,
    [../reference/network-scale.md](../reference/network-scale.md)).
    The reference gives only the km in each band, not which line is in
    which; that is stage 1's research (Map IBRD 13699 if found). Until a
    line's band is found, it takes the lowest band, marked invented.
  - **Trains** from the network timetable, stopping as they pass.

What a hand-built station adds over this is Junín's third kind of work:
the cars it starts with, a researched role for each track (arrival,
blocks, running tracks), traffic sized by
research, its timetables and routes. Even Junín's two industries are
invented, because the real ones weren't found.

## What the game holds today

- **Two yards, each about 9 km of track.** Junín's east end has 147 nodes,
  147 segments and 23 switches over 1.8 km by 0.2 km. Rufino's east end
  has 135 nodes, 138 segments and 19 switches. Each is one entry in WORLD
  DATA's `YARDS`, and one yard is loaded at a time.
- **Track is straight lines and circular curves between nodes**, not
  polylines. A straight needs only its two ends, so on these yards there
  is a node about every 60 m, dense only because of the ladders and fans.
- **A yard's operations outweigh its track.** Junín's entry is 46 KB:
  about 20 KB of nodes, segments and switches, and 26 KB of cars, track
  roles, industries, traffic plan, timetables and road-train routes, all
  researched and written by hand.
- **The Map's outer step is a line graph.** `tools/rail_network.py` walks
  OSM from each yard's station to the next junction and writes the lines,
  simplified to 200 m, as `NETWORK_LINES`. SM-C's 162 km from Junín to
  Rufino is three points. `NEIGHBOUR_LINES` draws the other yard's lines.
- **The rest of the network already runs as a timetable.** Cars off the
  map are trips with a due time, the pool stands in for the line's cars,
  and through trains are offered, run past and logged without track
  beyond the map's edges.
- **Some code assumes a yard-sized world.** These are fine at 150
  segments and would not be at 100,000 (below):
  - RENDERING draws every segment every frame (`09-rendering.js:501`
    and `:755`). Zoomed in, `drawTrack` draws two rails and a tie every
    0.65 m (`TIE_SPACING`), which at 34,000 km would be about 52 million
    ties a frame. It also walks every node for buffer stops (`:513`) and
    every switch and segment for labels (`:1117`–`:1147`).
  - UTILITIES finds fouling points at start-up by keeping a sample object
    for every metre of track and comparing them (`04-utilities.js:146`–
    `:156`). At 34,000 km that is about 34 million objects, a memory
    problem as well as a time one.
  - EAST END's `buildLeg` (`06d-east-end.js:36`) samples every metre of
    every segment off a road train's path each time a leg is built, during
    play.
  - Input checks every switch on a tap (`10-input-loop.js:136`).

## How big it really is

FA had **34,123 route-km in July 1978**: 20,656 km broad gauge, 10,694 km
metre and 2,773 km standard. The San Martín, the game's railway, had
4,563 km (reference). **The game's cars and engines are broad gauge**, so
the metre and standard lines, about 40% of the network, can't take them,
and a line that changes gauge ends there for the game.

The node counts below are estimates (Unconfirmed). They take OSM's
density measured at Junín and Rufino, one point kept every 300 to 700 m
of open line, and add curve ends, for 1.5 to 4.5 nodes per km. Both
places are flat, so hill lines would add to them, though the report puts
nearly 90% of FA's track on straight, flat line.

| What | Nodes | In today's source style | Compact, built | Compact, gzipped |
|---|---|---|---|---|
| The whole network as the Map's graph (a point per 13 km), with about 2,000 stations and their names | about 3,000 points | about 150 KB | about 120 KB | about 40 KB |
| The San Martín as drivable track (4,563 km) | 7,000–20,000 | 0.8–2.6 MB | 0.3–0.7 MB | 0.1–0.25 MB |
| All broad gauge as drivable track (20,656 km) | 31,000–93,000 | 3.5–12 MB | 1.1–3.4 MB | 0.4–1.1 MB |
| Every line as drivable track (34,123 km) | 50,000–150,000 | 6–20 MB | 1.8–5.5 MB | 0.6–1.8 MB |
| Each hand-built yard, with its operations | about 150 | about 45 KB | about 25 KB | about 8 KB |
| Every station generated from OSM (about 2,000 stations, guessed at 30–100 nodes each) | 60,000–200,000 | 7–26 MB | 2.2–7.4 MB | 0.7–2.4 MB |

"Today's source style" is WORLD DATA as written now: an object per node
and per segment, keyed by a name, at about 100 to 130 bytes for each node
with its segment (the real yards run about 134, the benchmark's plainer
objects 99). "Compact, built" is flat arrays of numbers that a build
script writes from the same data: x and y in a national frame, to seven
digits, and for each segment its two nodes and its radius. That measured
37 bytes a node. Switches and other joins add a little on top. The
station count is a guess; FA's station list would replace it.

**So size alone doesn't force a split for A or B.** Every broad-gauge
line, built compact, is 1 to 3.5 MB, which a phone loads in about half a
second per 100,000 nodes (below). C, every line and every station, could
reach 13 MB compact. That is where loading only the region in play starts
to pay. The source style is what blows up, because it is written for
hand editing.

## One file or region files

| | One file, all parsed at start | One file, regions stored as text | Game plus region files |
|---|---|---|---|
| Opening it | Open `index.html` anywhere, offline | The same | Needs serving over http (GitHub Pages, or a local server). `fetch` from a file is blocked. Plain `<script src>` files still load from a folder, but only as a set kept beside the game |
| Start-up | Everything compiled and built at load: about 0.5 s per 100,000 nodes compact, 3 s in today's style, on a phone-speed CPU (measured below) | The browser still reads the whole file, but each region stays a string (for example in `<script type="application/json">`) until the player nears it, then is parsed | Only the region in play is downloaded and parsed |
| Memory | All of it, all the time: about 13 MB per 100,000 nodes compact, about 41 MB as today's objects | The text of every region, plus the parsed region in play | The region in play, plus the graph |
| Building and CI | As now: `build.py` writes one file, and the Build check compares it | As now, with regions written as data blocks | A build writes the game and the region files. The Build and Performance checks learn to cover every region |
| Saves | As now, one save per yard | Every region's state saved apart | The same |
| Edits and pull requests | One `index.html` diff, already 445 KB | The same | A content change touches only its region's file |

Loading by region pays when the data is tens of MB, or when the work in
one region must not cost the others. At A's and B's sizes it mainly buys
smaller diffs and less memory. Tom's phone serves the game over http, so
region files work there; his PC opens it as a file, where they would
have to be plain script files beside it. Regions stored as text work the
same everywhere and get most of the start-up gain. Both add a boundary that
every running train has to cross.

## The near area in detail, the rest as a timetable

A drivable network can't step every train's physics everywhere: there
would be dozens of trains and thousands of cars at once. Railway games
handle this with a **bubble** round the player:

- **Inside the bubble** (the yard in play, or a few km round the player's
  train), trains are vehicles with couplings and slack, stepped by
  `step(dt)` as now.
- **Outside it**, a train is a timetable entry: which block it's in, when
  it reaches the next station, and its consist as a list. It moves by
  events, not steps, as through trains and off-map trips do today.
- **Crossing the edge**: a train entering the bubble is placed as
  vehicles at the spot its timetable says, moving at its timetable speed.
  A train leaving it is folded back into an entry. Meets and passes
  outside the bubble are settled by the block rules (#143's authority),
  not by physics.

This extends what the game already does, so it isn't new in kind. The hard
parts are a train that must become vehicles where another train already
stands, and keeping the timetable honest when the player delays a train
inside the bubble.

**Driving at 1:1 takes real time.** Junín to Rufino is 166 km by the
station table (`rufino-traffic.md`; the 162 km above is OSM's line between
the two station areas). FA's freight trains averaged 22.8 to 26.6 km/h in
1970–86, stops included as far as the source says
([fa-car-turnaround.md](../reference/fa-car-turnaround.md), Confirmed),
which makes Junín to Rufino about **6.5 hours** of play. A train running
at line speed without stops would be quicker. No line-speed figure for
SM-C is in reference/ yet, so that is a research item for stage 4. Either
way a drivable network needs time compression or a skip for the open
line, as `time.md`'s skip does for waiting. Whether that is fun is the
first thing to test.

## Generated from OSM, or drawn by hand

The two yards are already half generated: `tools/junin_east.py` and
`tools/rufino_east.py` read OSM, round corners into curves and place the
switches, and then a few things are fixed by hand (four of Junín's
switches moved out to 25 m apart). Then the operations are researched and
written by hand, which is where the time goes.

- **Running line generates well.** Open line is long, simple and well
  mapped. The same tool that writes `NETWORK_LINES` can write it as track
  at full detail, with each station's passing loop.
- **Stations generate badly in the details.** OSM shows today's track.
  Sidings lifted since the FA era are missing or tagged abandoned, small
  stations are often sketched, and switch positions are approximate. A
  generated station is likely to be drivable but wrong in places.
- **Operations can't be generated** beyond defaults: a generic grain
  elevator, a passing loop, the timetable's trains stopping. A yard is
  only as good as Junín's or Rufino's with their kind of research.

The scope suggested generating every line and every station's running
track, with generated stations as timetable stops and scenery until
someone builds them up. Tom chose otherwise (Rules): a generated station
is playable with default operations and marked as generated, and
research upgrades it. How one is made is in Generated stations, above.

## Phone memory and performance

Measured with a synthetic line of 100,000 nodes in headless Chromium, with
the CPU slowed 4× to stand in for a mid-range phone (method below). Each
frame strokes **one line per segment** on a phone-sized canvas, viewing
about a kilometre of track, which is much less than RENDERING draws
(two rails and ties when zoomed in).

| | Today's style (objects by name) | Compact arrays |
|---|---|---|
| Data, raw and gzipped | 9.9 MB, 1.9 MB | 3.7 MB, 1.2 MB |
| Page load | 3.1–3.5 s | 0.53 s |
| Of which: reading and compiling the script | 2.1 s | 0.39 s |
| Of which: running it, which builds the data | 0.38–0.54 s | 0.02 s |
| JS memory after load (the empty page: 0.6 MB) | 41.5 MB | 13.3 MB |

| One frame, one stroke per segment | Today's style | Compact arrays |
|---|---|---|
| Every segment | 340–380 ms | 22–25 ms |
| Skipping off-screen segments, checked one by one | 310 ms | 2.3–2.5 ms |
| Only the 2 km grid cells on screen | 0.02–0.03 ms | 0.01–0.02 ms |

The cost of the one-by-one check in today's style is walking 100,000
objects by name (`for…in SEGMENTS`, `NODES[s.a]`), not the check itself.
With compact arrays the same plain loop is already cheap at this size.

What follows:

- **Compact arrays or a spatial index, either of which fixes drawing at
  100,000 nodes.** Both are needed for more than that, and the index for
  taps, fouling points and `buildLeg`, which look track up by where it is.
  With both, the size of the network stops mattering to the frame rate.
- **Whole-track precomputing goes.** Fouling points and the like are
  computed for the yard or bubble in play, not for the whole network at
  every start. Writing them at build time instead would mean porting the
  track geometry (`pointOn`, arcs) from UTILITIES' JavaScript to the
  Python build, or running JavaScript in the build, two sources for the
  same geometry. Computing them in play for the bubble only is the
  implementation choice this scope assumes (retunable).
- **Memory is not the limit** at A's and B's sizes on a phone of the last
  few years, if the data is compact. The real risks are start-up time in
  today's style and per-frame loops over all the track.
- **Saves:** one save per yard fits localStorage easily, as now. A
  whole-network save of every car may need IndexedDB, or saving only what
  differs from the timetable. Browsers set the limits per site and they
  vary, so this is measured when a stage needs it.

## Options

**A. The whole network on the Map** (the two tiers kept). Run the
extraction over the whole country and draw every FA-era line on a fourth
Map step out, with pan and zoom, stations and line names. Yards stay
islands, played one at a time, and trips between them stay a timetable.
One file. Adds about 150 KB in source with the stations and names, 40 KB
gzipped. Dating every line for 1977 is the long research step; the World
Bank's 1978 closures help, and undated lines can be drawn as "unknown"
first. Metre and standard gauge lines are drawn too, marked as another
gauge.

**B. Lines drivable at 1:1.** Generate running track for the lines,
starting with Junín–Rufino, whose two ends already exist, with each
station's passing loop. The player can take a train out of one yard and
into the next. Other trains run in the bubble. Needs compact data and the
spatial index, the bubble, block authority along the line (#143), time
compression, and saves that follow the player between yards. It grows in
steps: one line, then the San Martín (about 4,600 km), then all broad
gauge (about 20,700 km). Metre and standard gauge lines stay on the Map,
since the game's stock can't run on them. All broad gauge still fits in
one file, parsed at start, if the data is built compact.

**C. Every station switchable.** B, plus every station generated from OSM
with default operations, and hand-built yards where it matters. This is
the point where loading only the region in play starts to pay off, for
start-up and diffs more than memory: regions stored as text inside the
one file, or region files (fetched on the phone, plain scripts beside
the game on a PC opening it as a file). Tom chose regions stored as text. It is also where the generated stations' quality
becomes the game's quality.

## Recommendation

The scope recommended A now, B as a one-line trial, and C only if B
proved fun, in one file, splitting only past a measured limit. Tom chose
C as the goal (Rules above), built in the same order, and one file with
regions stored as text past the limit.

Whatever is built, the data is made so it can grow: stable ids for lines
and stations (OSM `ref` and names, never indexes), one national
coordinate frame next to each yard's own, gauge on every line, and a
compact format the build writes from readable sources.

## Stages

Sizes as in the roadmap: S small, M medium, L large, XL several L. Each
stage is one issue and one pull request, or more where it says so.

| # | Stage | Kind | Size | Needs |
|---|---|---|---|---|
| 1 | **Every FA-era line as data**: run `tools/rail_network.py` over the national extract; every line with its stations, junctions, length and gauge; each line's 1978 tonnage band where found; FA-era dating where found (the World Bank's 1978 closures, Map IBRD 13699 if it can be found), "unknown" elsewhere | research | M (dating: L, can trail) | — |
| 2 | **The Map's fourth step, Argentina**: the graph in WORLD DATA, compact; pan and zoom across the country; the played yards marked and tappable | ui | M | 1 |
| 3 | **Compact track and a spatial index**: drawing, taps, fouling points and `buildLeg` look track up by grid; whole-track precomputing limited to the yard or bubble in play | code-health | M | — |
| 4 | **Junín–Rufino as track**: SM-C generated at full detail, with each station's passing loop, joining the two yards' main lines; SM-C's line speeds researched | content, tool | L | 3 |
| 5 | **The bubble**: through trains as timetable entries outside it, vehicles inside, handed over at its edge | mechanic | L | 4, #143 |
| 6 | **Driving between yards**: the player's train leaves one yard and arrives at the next; time compression on the open line; saves across yards | mechanic | L | 5 |
| 7 | **Wider lines**: the San Martín, then all broad gauge, generated as in 4 | content, tool | L each | 6 |
| 8 | **Stations from OSM**: a generator for station track with default operations, as in Generated stations; each marked as generated; regions stored as text inside the one file once the threshold is passed | tool, mechanic | XL | 7 |

Stages 1 to 3 change nothing Tom decided before #179. Stage 4 onward
ends the two-tier rule, as #179's calls allow.

## Method of the measurements

Done 2026-12-26 in this environment's headless Chromium, with Chrome
DevTools' CPU throttling at 4×. These numbers are Unconfirmed until
measured on a real phone (#19).

- **Today's yards**: node, segment and switch counts and track length read
  from `YARDS` in `src/02-world-data.js`, curves measured as arcs.
- **Synthetic network**: the script is
  `research/network-scale/bench.js` in the project files (`node bench.js
  [nodes] [throttle]`, with Playwright). It makes 100,000 nodes along a
  wandering line in a national frame, 200–900 m apart, every third
  segment a curve, and writes the same track twice. "Today's style": the
  WORLD DATA object form. "Compact": `Float64Array`s of x and y, and for
  segments `Int32Array`s of their two nodes and a `Float32Array` of radii.
  Each is inlined in a page and kept referenced, so nothing is collected.
  Load time is navigation to the load event. "Reading and compiling" is
  from the end of a tiny script before the data to the first line of the
  data's script. "Running it" is that script's own time. Memory is
  `performance.memory.usedJSHeapSize` after a forced garbage collection.
  Ranges are two runs.
- **Drawing**: one path, one `moveTo`/`lineTo` per segment, on a
  390 × 844 canvas at 0.4 px/m (about 1 km in view), averaged over 5 to 50
  frames.
