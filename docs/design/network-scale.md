# Network scale: Argentina at 1:1

The scope of a game that covers the whole FA network, not only the yards
it has today (#179). It sets out what exists, what the sizes really are,
the options, and a recommendation. **Nothing here is decided** beyond the
Rules, which are Tom's earlier calls. The facts it rests on are in
[../reference/network-scale.md](../reference/network-scale.md).

## Rules

These are Tom's earlier calls ([decisions.md](../decisions.md), 2026-10-08,
#52). A whole-network game would change the second and third.

- **"Active" means track in the FA era**: OSM `rail` plus `disused`.
- **Two tiers**: the network is a line graph, and full switching track
  exists only in the yards that are played.
- **The graph goes in WORLD DATA**, made by a script in the repo, **so the
  game stays one file.**
- **The game is set in 1977 or later.**

## Open

All three are #179's, for Tom.

1. **How far to go:** the whole network on the Map only (A below), every
   line drivable at 1:1 (B), or every station switchable too (C).
2. **One file or several:** keep `index.html` whole, or split it into the
   game plus region files loaded as the player nears them.
3. **Generated stations:** whether a station generated from OSM, with no
   hand work, is good enough to play in, or only as scenery and a
   timetable stop.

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
- **Some code assumes a yard-sized world.** RENDERING draws every segment
  every frame. UTILITIES finds fouling points by sampling every segment
  each metre and comparing the samples with each other. Input checks
  every switch on a tap. All of these are fine at 150 segments and would
  not be at 100,000 (below).

## How big it really is

The FA network was about **34,000 km of route** in 1980 (reference).
These figures are estimates (Unconfirmed). They are built from the OSM
density measured at Junín and Rufino, which are flat, so hill lines would
add to them.

| What | Points or nodes | In today's source style | Compact, built | Compact, gzipped |
|---|---|---|---|---|
| The whole network as the Map's line graph (about 1 point per 13 km) | about 3,000 | about 100 KB | about 40 KB | under 20 KB |
| Every line as drivable track (1 node per 300–700 m, plus curve ends) | 50,000–150,000 | 6–18 MB | 1–3 MB | 0.4–1 MB |
| Each hand-built yard, with its operations | about 150 | about 45 KB | about 25 KB | about 8 KB |
| Every station generated from OSM (about 2,000 stations, guessed at 30–100 nodes each) | 60,000–200,000 | 7–24 MB | 1–4 MB | 0.5–1.5 MB |

"Today's source style" is WORLD DATA as written now: an object per node
and per segment, keyed by a name, at about 120 bytes for each node and its
segment. "Compact, built" is flat arrays of numbers that a build script
writes from the same data, at about 18 bytes a node. The station count is
a guess; FA's station list would replace it.

**So size alone doesn't force a split.** Even every line and every
station, built compact, comes to a few MB, which a phone loads in well
under a second. The source style is what blows up, because it is written
for hand editing.

## One file or region files

| | One file | Game plus region files |
|---|---|---|
| Opening it | Open `index.html` anywhere, offline | Needs serving over http (GitHub Pages, or a local server). `fetch` from a file is blocked. Plain `<script src>` files still load from a folder, but only as a set kept beside the game |
| Start-up | Everything parsed at load: about 0.3 s for 100,000 nodes compact, 2.6 s in today's style, on a phone-speed CPU (measured below) | Only the region in play |
| Memory | All of it, all the time: about 2 MB of arrays compact, about 35 MB as today's objects | The region in play, plus the graph |
| Building and CI | As now: `build.py` writes one file, and the Build check compares it | A build writes the game and the region files. The Build and Performance checks learn to cover every region |
| Saves | As now, one save per yard | Every region's state saved apart. A train crossing a region boundary is handed over |
| Edits and pull requests | One `index.html` diff, already 445 KB | A content change touches only its region's file |

Loading by region is the right tool when the data is tens of MB, or when
the work in one region must not cost the others. At the sizes above it
mainly buys smaller diffs and less memory. It costs the "open the file
anywhere" property, and it adds a boundary that every running train has
to cross.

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

**Driving at 1:1 takes real time.** Junín to Rufino is 166 km. At a
freight's 50–60 km/h that is about three hours of play, so a drivable
network needs time compression or a skip for the open line, as `time.md`'s
skip does for waiting. Whether that is fun is the first thing to test.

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
  elevator, a passing loop, the timetable's trains stopping. Each yard
  worth playing still needs Junín's or Rufino's kind of research.

A workable mix: generate every line and every station's running track,
and hand-build only the yards that are played, as now. A generated station
is a timetable stop and scenery until someone builds it up.

## Phone memory and performance

Measured with a synthetic network of 100,000 nodes in headless Chromium,
with the CPU slowed 4× to stand in for a mid-range phone (method below):

| | Today's style (objects by name) | Compact arrays |
|---|---|---|
| Page load | 2.6 s | 0.34 s |
| Parse of the data alone | 0.38 s | 0.01 s |
| JS memory after load | 39 MB | 6 MB (the empty page's own) |

| Drawing one frame of play | Time |
|---|---|
| Every segment, as RENDERING does now | 350 ms |
| Skipping the segments off screen, checked one by one | 260 ms |
| Only the grid cells on screen (2 km cells) | 0.07 ms |

What follows:

- **A spatial index is the one change every larger option needs.**
  Drawing, taps and fouling points look up track by where it is, through a
  grid, never by walking all of it. With the index, the size of the
  network stops mattering to the frame rate.
- **Precomputed geometry moves to the build.** Fouling points, track
  lengths and the like are written by the build script, or computed for
  the bubble only, not for the whole network at every start.
- **Memory is not the limit** at these sizes on any phone of the last few
  years, if the data is compact. The real risks are start-up time in
  today's style and per-frame loops over all the track.
- **Saves:** localStorage holds a few MB per site. One save per yard fits
  easily. A whole-network save of every car would need IndexedDB, or saving
  only what differs from the timetable.

## Options

**A. The whole network on the Map** (the two tiers kept). Run the
extraction over the whole country and draw every FA-era line on a fourth
Map step out, with pan and zoom, stations and line names. Yards stay
islands, played one at a time, and trips between them stay a timetable.
One file. Adds about 40 KB. Dating every line for 1977 is the long research
step; undated lines can be drawn as "unknown" first.

**B. Every line drivable at 1:1.** Generate running track for the lines,
starting with Junín–Rufino, whose two ends already exist, with each
station's passing loop. The player can take a train out of one yard and
into the next. Other trains run in the bubble. Needs the spatial index,
the bubble, block authority along the line (#143), time compression, and
saves that follow the player between yards. It still fits in one file if
the data is built compact.

**C. Every station switchable.** B, plus every station generated from OSM
with default operations, and hand-built yards where it matters. This is
the point where region files start to pay off, for start-up and diffs
more than memory. It is also where the generated stations' quality
becomes the game's quality.

## Recommendation

**A now, B as one-line trial later, C only if B proves fun.** Keep one
file. Split into region files only when a measured limit is hit: as a
retunable threshold, `index.html` over about 5 MB or a load over 2 s on
Tom's phone.

- A is cheap, fits the existing rules, and gives the Map the scale Tom is
  after.
- B's open question is gameplay, not data: is three hours of open line
  fun, with compression? One line between two built yards answers it
  without committing to the whole country.
- Whatever is chosen, build the data so it can grow: stable ids for lines
  and stations (OSM `ref` and names, never indexes), one national
  coordinate frame next to each yard's own, and a compact format the build
  writes from readable sources.

## Stages

Sizes as in the roadmap: S small, M medium, L large, XL several L. Each
stage is one issue and one pull request, or more where it says so.

| # | Stage | Kind | Size | Needs |
|---|---|---|---|---|
| 1 | **Every FA-era line as data**: run `tools/rail_network.py` over the national extract; every line with its stations, junctions and length; FA-era dating where found, "unknown" elsewhere | research | M (dating: L, can trail) | — |
| 2 | **The Map's fourth step, Argentina**: the graph in WORLD DATA, compact; pan and zoom across the country; the played yards marked and tappable | ui | M | 1 |
| 3 | **Spatial index**: drawing, taps and fouling points look track up by grid; fouling points and similar written at build time | code-health | S–M | — |
| 4 | **Junín–Rufino as track**: SM-C generated at full detail, with each station's passing loop, joining the two yards' main lines | content, tool | L | 3 |
| 5 | **The bubble**: through trains as timetable entries outside it, vehicles inside, handed over at its edge | mechanic | L | 4, #143 |
| 6 | **Driving between yards**: the player's train leaves one yard and arrives at the next; time compression on the open line; saves across yards | mechanic | L | 5 |
| 7 | **Stations from OSM**: a generator for station track with default operations; region files if the threshold above is passed | tool, mechanic | XL | 6 |

Stages 1 to 3 change nothing Tom has decided. Stage 4 onward changes the
two-tier rule, and stage 7 possibly the one-file rule, so each waits for
#179's calls.

## Method of the measurements

Done 2026-12-26 in this environment's headless Chromium, with Chrome
DevTools' CPU throttling at 4×. These numbers are Unconfirmed until
measured on a real phone (#19).

- **Today's yards**: node, segment and switch counts and track length read
  from `YARDS` in `src/02-world-data.js`, curves measured as arcs.
- **Synthetic network**: 100,000 nodes along a wandering line 200–900 m
  apart, every third segment a curve. "Today's style": the WORLD DATA
  object form, 9.7 MB (2.1 MB gzipped). "Compact": one flat array of
  coordinates, 1.8 MB (0.7 MB gzipped). Each was inlined in a page; load
  time is navigation to load, parse time is the script's own, memory is
  `performance.memory.usedJSHeapSize` after a garbage collection.
- **Drawing**: one path of every segment, on a 390 × 844 canvas, against
  only those in the 2 km grid cells on screen, averaged over 5 to 50
  frames.
