# Reference: real-world facts, researched once

Real-world data the game needs to be accurate: locomotives, rolling stock,
resistance and brake figures, naming. The game's own values stay in CONFIG
and WORLD DATA in `index.html`; this folder is where they came from. The rules the
game builds on them are in [../design/](../design/README.md).

## Rules

- **Look here first.** A fact already here, with its source, isn't looked up
  again unless it's being re-verified.
- **What gets researched is added here in the same pull request**, in the
  file it belongs to, or a new file named for its subject with a row in the
  table below. A fact left only in a thread will be searched for again.
- **Every file says when it was researched, and every fact carries a
  source and a status:**
  - **Confirmed:** read on the primary source (the builder, the operator,
    the regulator, an official drawing).
  - **Secondary:** read on an encyclopedia, enthusiast site or article that
    restates the primary.
  - **Unconfirmed:** a figure without a source that states it, or an
    estimate. Say what would confirm it.
  - **Assumed:** no source was found, so the game chooses something
    plausible and says so (Tom, 2026-10-12). Say what it rests on (the
    general rule or analogy) and what would replace it. An assumption is
    swapped out when a source turns up; that swap is Tom's call.
- **Track comes from OpenRailwayMap** (openrailwaymap.org), the standard
  map reference (Tom, 2026-10-08). It draws OpenStreetMap's railway data,
  so geometry and tags are downloaded from the OSM API for the same area
  and checked against ORM's rendering of track use, switches, speeds and
  signals. Say which date the data was taken.
- **Research is general FA-era practice, with each yard as a case** (Tom,
  2026-12-26): what is researched for one yard will be needed for every
  yard made playable, so write it as practice that applies network-wide,
  and keep yard-specific facts clearly apart from the general rules
  ([../decisions.md](../decisions.md#2026-12-26-how-research-is-done-193-266)).
- **Tom's design calls** that a file's facts led to go at the top of that
  file under **Decided (Tom)**, dated, and in `../decisions.md`.
- **When a figure here and a figure in the game disagree,** say so in the
  file. Fixing it in the game is Tom's call.

## Files

| File | Covers |
|---|---|
| [locomotives.md](locomotives.md) | Switcher candidates (Class 08, SW1500, GM G12, GAIA); why the yard engine is an ALCO RSD-35, its figures; the ALCo RSD-16 on the *Aconcagua* and the through freights |
| [diesel-traction.md](diesel-traction.md) | How a DC diesel-electric pulls: notches, adhesion and slip, traction motor heating and short-time ratings, fuel per notch, a switcher's duty cycle, fuelling at Junín, inspection |
| [locomotive-start-up.md](locomotive-start-up.md) | Starting and shutting down an ALCo diesel, network-wide, with FA's RSD-35 as the case: FA's rule that an unattended diesel is stopped (RITO art. 243); FA crews' names for the controls from a 1985 RSD-16 fault manual; ALCo's 1959 and 1963 single-unit procedure (battery, control and fuel pump, engine control switch, start button held until the light goes out, Run, warm-up before notching up, generator field) and the multiple-unit "on the line" variant; where models differ; shutdown and the stop buttons; against #311's guessed panel |
| [diesel-sound.md](diesel-sound.md) | How a locomotive diesel sounds and why: the ALCo 251's firing frequencies (six, twelve, sixteen) against an EMD 645, rpm ramp, load and turbo lag; why v0.32.0's engine misses; how sims and procedural audio make one; the recommended model; freely licensed recordings with licences |
| [train-physics.md](train-physics.md) | Rolling and starting resistance (Davis), curve drag, brakes, air, hand brakes, slack, FA coupler types and which vehicles carried them |
| [argentine-rolling-stock-naming.md](argentine-rolling-stock-naming.md) | Line initials, FA loco numbers, Spanish car type names, current operators |
| [fa-freight-cars.md](fa-freight-cars.md) | FA freight cars: load limits and tares from FA's specifications, type codes, the marking panel, tare stencil, paint colours, couplers in brief, lengths of the grain hopper and box car, older broad-gauge cars from a 1910–1945 diagram book, two-axle cars |
| [junin-yard.md](junin-yard.md) | Junín yard from OpenStreetMap, the depot fan section and how it became game track |
| [rufino-yard.md](rufino-yard.md) | Rufino yard from OpenStreetMap: the junction, the yard, its industries, and how the east end became game track |
| [rufino-history.md](rufino-history.md) | Rufino in the FA system: the inspection station, the depot and shop, staff, paperwork, town history, the line to Junín |
| [rufino-traffic.md](rufino-traffic.md) | What moved through Rufino in the FA era: the Cuyo traffic's split, fuel oil for San Lorenzo, the trains |
| [rufino-industries.md](rufino-industries.md) | Rufino's FA-era industries and yard engine: the Minetti flour mill (1916–1996) by the east end, what S1/S2 and La Cesira are known to have been, track since removed, which engine switched it |
| [rufino-crew-changes.md](rufino-crew-changes.md) | Whether trains changed crews at Rufino in the FA era: a relay town, but Junín crews ran on to Laboulaye; how long a crew change stood |
| [rail-network-rufino.md](rail-network-rufino.md) | The lines out of Rufino to their next junction, from OpenStreetMap |
| [rail-network-palmira.md](rail-network-palmira.md) | The lines out of Palmira to their next junction, from OpenStreetMap, with the two lifted wine branches taken as open; `rail-network-palmira.geojson` |
| [rail-network-junin.md](rail-network-junin.md) | The lines out of Junín to their next junction, from OpenStreetMap, and how they were extracted (`tools/rail_network.py`) |
| [rail-network-fa-era.md](rail-network-fa-era.md) | Which lines around Junín were open in 1977, the second ring of lines, SM-B's real next junction, FA's ramal codes, SM-8's unsettled closing date; `rail-network-fa-era.json` |
| [rail-network-next-ring.md](rail-network-next-ring.md) | The next ring of lines beyond Junín's and Rufino's, to their next junctions: lengths, stations, FA's 1985 codes, which were open in 1977, FA's 1988 inspection stations there; `rail-network-next-ring.geojson` |
| [fa-line-dating.md](fa-line-dating.md) | Dating any FA-era line, network-wide: FA's 1985 branch codes and how OSM's refs follow them, the closure waves (1961, 1976–82, 1993), the evidence for whether a line was open in 1977 and how much each kind is worth, the states a line could be in |
| [network-scale.md](network-scale.md) | How big the FA network was (34,123 route-km in 1978 by gauge and railway, traffic density; other years), how densely OSM draws track, and what a browser allows for loading data and canvas memory |
| [palmira-yard.md](palmira-yard.md) | Palmira yard (Mendoza) from OpenStreetMap and 2014/2026 imagery: the lines that meet there, today's yard, the 1985 North and South Yards, the inspection station and repair siding, what the FA-era layout would be; `palmira-yard-sketch.png` |
| [palmira-traffic.md](palmira-traffic.md) | Palmira's FA-era role (where Mendoza's freight trains were made up), its flows (fuel oil, crude, wine, San Juan traffic), 1970 train counts checked against 1977 tonnages, depot, staff, crews, industries |
| [fa-origin-yards.md](fa-origin-yards.md) | Yards at the head of a flow, network-wide: FA's 24 major yards, block and unit trains, commercial zones, gathering cuts and sending empties, inspection and repair sidings, yards by direction, train size, harvest seasons; Palmira as the case |
| [next-yard.md](next-yard.md) | Candidates for the next yard after Junín (Rufino, Palmira, Caseros, Justo Daract, Chacabuco), ranked from OSM yard track and FA traffic |
| [fa-yard-operations.md](fa-yard-operations.md) | How an FA yard worked, from FA's rulebook (RITO): train formation order, switching rules, crews, the vehicle list and train weight, bad-order labels, authority to use the main line; Junín's inspection station and rail-served mill |
| [fa-double-track.md](fa-double-track.md) | Double track in FA practice, network-wide: left-hand running (RITO art. 248, RGF art. 54), ascending and descending track, block on double track, crossing between mains at a yard, switching past the home signal (art. 44), wrong-line working (art. 314, 315); Palmira's double main as the case (westbound on the south track, double in ALL's 2004 timetable, today's crossovers), SM-B east of Membrillar, and double track near Junín and Rufino singled by 2004 |
| [fa-country-industries.md](fa-country-industries.md) | Industries and yard engines at FA country junctions, network-wide: who loaded grain and where, town mills' sidings, how a private siding was worked (RITO), what switched a small yard after steam; the research method and its sourced / analogue / invented tags |
| [fa-freight-traffic.md](fa-freight-traffic.md) | What FA carried, how much and how far (1977, World Bank), the San Martín's traffic through Junín, what Vedia, O'Higgins and Membrillar shipped, wine by rail (tank cars, barrels, bottling at origin), freight car turnaround (1977 actual and target) |
| [fa-service-traffic.md](fa-service-traffic.md) | The railway's own fuel and materials, network-wide: service traffic in FA's rules, gas oil against fuel oil, how depot fuel came (company tanks from an oil refinery, underground cisterns) and how fast it unloads, how much a depot like Junín took (derived bounds), what a stores and shop town sent out; Junín as the case |
| [fa-car-turnaround.md](fa-car-turnaround.md) | FA freight car turnaround by gauge 1977–1986, freight train speed, free time to load and unload, legal transit times, a cycle split by distance, how broad-gauge cars moved between lines |
| [aconcagua.md](aconcagua.md) | The *Aconcagua* (FA trains 565/566): route, consist, Materfer coaches and their FA codes, livery from a photo, the RSD-16, what wasn't found |
| [fa-switches.md](fa-switches.md) | Spring switches and trailing through a switch in FA's rules (RITO art. 156, 167, 370), which switches at each modelled yard are spring switches (none found at Junín or Rufino), and whether the game detects a trail-through correctly |
| [fa-fouling-clearance.md](fa-fouling-clearance.md) | Fouling points and clearance marks, network-wide: FA's *cruzada* and *estaca de cruzada / de libranza* (RITO, GVO 3031), FA's largest vehicle outline (3.90 m wide at car-body height, RITO art. 411), FA track centres (4.20–5.00 m) and its 1-in-8 turnout, British, North American and Spanish practice today; each yard's track spacing, the game's 3 m figure and what a larger one costs; the recommended value |
| [switch-indicators.md](switch-indicators.md) | How Argentine railways show a switch's position (RGF art. 100), and the track figures used to draw rails |
| [rolling-stock-looks.md](rolling-stock-looks.md) | How FA's locos, freight cars and coaches looked in the 1970s–80s, for drawing them from above: FA's marking and paint drawings, ALCO builder diagrams, dated railfan photos; Tom's paint calls |
