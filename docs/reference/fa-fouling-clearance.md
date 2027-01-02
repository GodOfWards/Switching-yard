# Fouling points and clearance marks in FA practice

Researched 2027-01-01 for #403. How far apart two tracks' centres must be
where a vehicle stands "clear" of the other track, network-wide, with the
game's three yards as the case. Each fact carries a status (README's
Confirmed, Secondary, Unconfirmed, Assumed) and a tag for how it was
reached (Tom, 2026-12-26): **sourced** (an FA or Argentine source),
**analogue** (another railway's practice) or **invented**. The research
method ranks the sources: FA first, then other broad-gauge lines of the
same years, then pre-1948 British company practice, and today's practice
last. Rows from after 1993 say so.

**Decided (Tom):**
- **`FOULING_CLEARANCE` is 4.0 m between track centres** (2027-01-01,
  #403). It was confirmed once the vehicle limit had been corrected to
  3.90 m. The close track pairs at each yard were first moved to FA
  spacing and Palmira's Track S2 lengthened (#425, #426, #427; v0.44.13,
  v0.44.15, v0.44.16). The figure was then set in CONFIG (#403).

**In short:** FA's rulebook names the fouling point and its marker but
doesn't say where the marker goes. What it does fix is the largest
vehicle: 3.90 m wide at car-body height (RITO art. 411). So two vehicles
can touch once track centres are under 3.90 m. FA laid tracks 4.20 m
apart, which is exactly twice its fixed-structure half-width. That puts
the clearance window at **3.90 to 4.20 m** between centres. The game
uses 3 m, below that window, and it draws vehicles exactly 3 m wide. So
a vehicle the game counts as clear is drawn touching (#403).

## General practice

### What FA called it

| Fact | Source | Status | Tag |
|---|---|---|---|
| FA's rulebook calls the fouling point **la cruzada** and its marker the **estaca de cruzada**. An entry signal governs up to the next absolute signal "or failing that, up to the stake of the first *cruzada* at the other end of the station" | RITO art. 63 a.1, 112 a.1, 115 a | Confirmed | sourced |
| Other rules use the term too. The distant signal isn't cleared until the *cruzadas* are clear for the train. A train crossing another stops short of the *estaca de cruzada de salida*, "libre de cruzadas". A train set back into a siding to let another pass signals once its loco, and then its tail, stand clear of the *cruzada*. Switching ends with the fouling points clear, and parked cars are left "libres de las cruzadas". Carmen repairing a car on a track put their danger signal on the vehicle nearest the *cruzada* | RITO art. 134, 270, 271, 288 b, 392, 393, 418; see also [fa-yard-operations.md](fa-yard-operations.md) | Confirmed | sourced |
| The marker is an **estaca de libranza**: a concrete "mushroom" 400 mm across, 250 mm buried, its dome 80 mm above the ground, finished in smooth white cement. The drawing carries FA's title block and covers all gauges and lines | GVO 3031, FA Vía y Obras (CNRT copy; date not shown). Copy in the project files at `research/fouling/gvo_3031.pdf` | Confirmed | sourced |
| **After FA:** ALL's 2004 San Martín timetable uses *estaca de libranza* the same way. A train held for a crossing pulls up "taking care that its tail passes the *estaca de libranza* of the switch it has left behind". A loop's length is given "between *estacas de libranza*". It is later than FA, so it ranks below FA sources | ALL, *Itinerario San Martín*, 2004 (project files, `research/double-track/`) | Confirmed for 2004 | sourced |
| A glossary defines the *estaca de libranza* as "a post at a switch that marks how far trains may go without risk of striking another train standing or running on the other track" | UTN course notes *Conceptos básicos de ferrocarriles* (2020), read only in a search snippet | Secondary | sourced |
| **Where the stake goes.** Neither RITO, the turnout drawing (GVO 612) nor the stake drawing (GVO 3031) says. A Vía y Obras rule (an NTVyO) would confirm it, or an FA station track plan (*plano de vías*) that dimensions a stake | — | Unconfirmed | — |

### How wide a vehicle may be

RITO art. 411's broad-gauge drawing ([image](fa-rolling-stock-gauge-rito411.png),
a copy of plan GVO 3234) draws the *máximo de tren rodante* as the inner
heavy outline, and the fixed-structure minimum as the outer one. Read to
scale: 7.52 m overall height, 1.676 m gauge.

| Fact | Source | Status | Tag |
|---|---|---|---|
| FA's largest broad-gauge (1,676 mm) vehicle is **1.70 m** either side of the track centre from about 1.35 m to 2.30 m above the rail. From 2.30 m to about 3.04 m, at car-body height, it is **1.95 m either side, so 3.90 m wide**. Above that it narrows to the roof arc (R = 1.22 m). The standard-gauge drawing on the next page has the same shape, with the step at 1.85 m | RITO art. 411 (amended 1990), drawing *Gálibos máximo de trenes y mínimo de obras, trocha ancha*. It goes back to plans FFAA/10 and 10/A (1955, 1958) | Confirmed | sourced |
| "The largest rolling stock must not be exceeded whatever the vehicle's state of movement". So the outline already allows for sway | same drawing, notes | Confirmed | sourced |
| The least distance from the track centre to a fixed structure is **2.10 m** (4.20 m overall), and 1.60 m at platform height | same drawing | Confirmed | sourced |
| FA's real vehicles are narrower than the limit: covered cars 2.77–2.95 m over the roof, and the RSD-35's ALCO body 2.915 m | [fa-freight-cars.md](fa-freight-cars.md), [locomotives.md](locomotives.md) | Confirmed / Secondary | sourced |
| **Two vehicles at the limit touch below 3.90 m between track centres** (derived: 1.95 + 1.95). Two real 2.9–3.0 m vehicles touch at about 2.9–3.0 m | derived from the above | Confirmed (arithmetic) | sourced |

### How far apart FA laid tracks

| Fact | Source | Status | Tag |
|---|---|---|---|
| FA's standard broad-gauge crossovers are drawn for track centres of **4.20 m** (GVO 3064, a 1-in-12 crossover), and **4.50 m and 5.00 m** (GVO 3056, 3057, both 1-in-8) | *Distribución de durmientes en enlace simple*, trocha 1676 (CNRT copies). Project files, `research/fouling/` | Confirmed (date not shown) | sourced |
| **4.20 m is twice the fixed-structure half-width** (2 × 2.10 m). It leaves 0.30 m between two vehicles at the 3.90 m limit. So FA's closest usual spacing sits just above the vehicle limit | derived from RITO art. 411 and GVO 3064 | Confirmed (arithmetic) | sourced |
| In new works, inside stations where electric signalling is planned, tracks are at least **4.50 m** apart | RITO art. 411, note to the gauge drawing (1990) | Confirmed | sourced |
| Usual track centres are 4.20 m on broad gauge and 3.80 m on metre gauge | UTN course notes (2020), search snippet only | Secondary | sourced |
| FA's 1-in-8 broad-gauge turnout runs 21.73 m from the switch points to the frog. The two track centres diverge at 7° 07′ 30″ from a point 8.27 m past the points, and are 2.09 m apart 3.38 m past the frog | GVO 612, *Desviación Tg 1:8, riel 50 kg*, FA Vía y Obras. Project files, `research/fouling/GVO_612.pdf` | Confirmed | sourced |
| On a straight 1-in-8 turnout, measured from the switch points, the track centres are **3.90 m apart at about 39.7 m, 4.00 m at about 40.5 m and 4.20 m at about 42.1 m**. Each 0.1 m of clearance costs about 0.8 m of track | derived from GVO 612 (spacing ≈ distance past the 8.27 m point × sin 7.125°) | Confirmed (arithmetic) | sourced |

### What other railways do (today's practice, ranked last)

No pre-1948 British company rule was found, for example a Railway
Clearing House or Board of Trade rule, or a company appendix on fouling
bars and clearance marks. Neither was a rule from another broad-gauge
line of FA's years. Every row here describes **today's** practice.

| Fact | Source | Status | Tag |
|---|---|---|---|
| **Britain, today:** the *fouling point* is where the nearest rails of the two tracks are a "six-foot" apart, 1,970 mm today. That is track centres of about 3.4 m on standard gauge. A separate **clearance point**, where vehicles are actually stood clear, lies a further 5.86 m beyond it, or 4.88 m (16 ft) on older layouts being renewed | [railwaytrackblog.com, "Where's the point?"](https://railwaytrackblog.com/2023/02/20/wheres-the-point/) (2023), and a RailForums thread on depot fouling points. Neither cites the Network Rail standard | Unconfirmed | analogue (today) |
| Mapped onto FA's outline, the British pair gives 3.90 m plus about 5 m of track. On a 1-in-8 turnout that is **about 4.5–4.6 m**, more than FA's 4.20 m spacing. So the British practice doesn't fit FA's track spacing | derived from GVO 612 | Unconfirmed | analogue (today) |
| **North America, today:** the clearance point is "the location near a turnout beyond which it is unsafe for passage on an adjacent track". BNSF's industry track rules work to a **"14-ft clearance point"**, where track centres are 14 ft (4.27 m) | US 49 CFR 218.93 for the definition; BNSF industry track guidelines, seen via search | Confirmed (definition) / Secondary (14 ft) | analogue (today) |
| **Spain, today** (Iberian gauge, 1,668 mm, close to FA's 1,676 mm): the *piquete de entrevía*, a concrete block striped white and black, marks "the point up to which running on both tracks is compatible without risk of contact between vehicles or their loads". It stands where the two tracks' gauges cross, with allowances | es.wikipedia, *Piquete de entrevía*; Orden FOM/1630/2015 (Instrucción Ferroviaria de Gálibos) | Secondary | analogue (today) |

## The game as the case

| Fact | Source | Status |
|---|---|---|
| CONFIG's `FOULING_CLEARANCE` is **3 m** between track centres, marked unconfirmed. Vehicles are drawn **3 m wide** (`bodyWidth` in RENDERING; at least 10 px when zoomed out). So a vehicle standing at the fouling point is drawn exactly touching one passing on the other track. That is the fault in #403 | `src/01-config.js`, `src/09-rendering.js`, v0.44.6 | Confirmed |
| 3 m is below FA's vehicle limit of 3.90 m. **The game disagrees with the source.** Fixing it in the game is Tom's call | this file | Confirmed |
| The fouling point is the last point, within 200 m of a track's switch, where **any** other track's centre comes within `FOULING_CLEARANCE`. So if two tracks run parallel closer than the figure, the track is fouled for the whole stretch, up to the search's 200 m cap | `src/04-utilities.js` | Confirmed |

### Each yard's track spacing

**Junín:** the yard tracks are about 4.5 m apart on OSM
([junin-yard.md](junin-yard.md); Confirmed for today). In the game,
Tracks 4 and 5 come as close as about 3.2–3.4 m. The CONFIG comment says
3.2 m, and the measurement below agrees.

**Rufino:** measured 2027-01-01 from `research/rufino/rufino-2026-12-19.osm`.
Samples were taken every 10 m along each rail way, where another way runs
parallel within 8 m. Most pairs are **4.0–6.0 m** apart (337 samples at
4.0–4.5 m, 170 at 4.5–5.0 m, 167 at 5.0–5.5 m, 173 at 5.5–6.0 m). A few
fall at 3.5–4.0 m. In the game, Tracks 6 and 7 come to about 3.2 m,
Track 5 to about 3.4 m at its far end, and Tracks 2 and 3 to about
3.8–4.0 m. Status: Unconfirmed. OSM traced on imagery is good to about
half a metre to a metre, so it can't settle differences this small.
Measuring the pairs on imagery would.

**Palmira:** measured the same way from
`research/palmira/palmira-2026-12-28.osm`. Most pairs are **3.5–5.5 m**
apart (1,035 samples at 3.5–4.0 m, 1,210 at 4.0–4.5 m, 1,725 at
4.5–5.0 m, 1,166 at 5.0–5.5 m). Some are under 3.5 m, where OSM's ways
run close, like the north main that comes within 2.5 m of the south main
([palmira-yard.md](palmira-yard.md)). The invented South Yard is laid
5 m apart. In the game, Tracks 3 and 4 come to about 3.3–3.4 m, Tracks 1
and 2 to about 3.8–3.9 m, and D1 to about 3.6 m. Status: Unconfirmed.
OSM is as coarse as at Rufino, and the game's close pairs follow OSM
there. FA's 4.20 m is the usual spacing they would be drawn to.

### What a larger figure costs

Measured 2027-01-01 on v0.44.6. Only the constant was changed, in a copy
outside the repo, and each yard was loaded headless to read its fouling
distances and `worldProblems()`. "200 m" is the search's cap, so on a
long track it means its first 200 m, not the whole track.

| Figure | Junín | Rufino | Palmira |
|---|---|---|---|
| 3.0 m (now) | — | — | — |
| 3.4 m | Track 4 fouling 50 → 100 m, Track 5 46 → 61 m | Track 6 fouled end to end | Track 3 fouled end to end, Track 4 keeps about 319 m of 689; world check fails (5561, 5503) |
| 3.9 m | Track 4 → 200 m, Track 5 → 175 m | Track 6 fouled end to end, Track 5 keeps about 65 m of 465, Track 2 → 98 m, Track 7 → 163 m; world check fails (3401) | Tracks 1 to 4 → 200 m (Track 3 end to end, Track 4 keeps about 289 m); world check fails (5561, 5503) |
| 4.0 m | Track 4 → 200 m, Track 5 → 197 m | as 3.9 m, and Tracks 2 and 3 → 200 m (of 654 and 546 m) | as 3.9 m, D1 → 88 m |

On every other track, each 0.1 m adds about 1 m to the fouling point, or
5–10 m from 3 m to 4 m. So **any figure in FA's window needs the close
pairs moved to FA spacing first**, in WORLD DATA for each yard. The
other way is to limit the fouling search to where the two tracks are
still diverging. Which to do is an implementation choice. The world
check fails at Palmira from 3.2 m and at Rufino from 3.5 m.

**Palmira's Track S2 fails on length alone.** It isn't a close pair:
it's in the invented South Yard, laid 5 m apart. At 3 m it holds train
5503 (407 m) with only about 2 m to spare, and its fouling points creep
out like every other track's. It is short for 5503 from 3.2 m, and about
18–20 m short at 3.9–4.0 m. So at Palmira, S2 also needs lengthening, or
5503 shortening. The 5561 failure (block mendoza) does come from the
close pairs.

## Recommendation (for Tom; not applied)

- **4.0 m between track centres, retunable.** It is above FA's sourced
  3.90 m vehicle limit and under FA's sourced 4.20 m spacing. Against a
  3 m drawn vehicle it shows a 1 m gap, which can be seen on a phone.
  The 0.1 m margin over 3.90 m is **invented**.
- **3.9 m** is the least the source supports. It costs almost as much
  track as 4.0 m.
- **4.2 m** would put the mark exactly at FA's usual track spacing, so
  tracks laid 4.20 m apart would sit right on the limit. Not
  recommended.
- **Any of these needs the layout work above first**, and Palmira's Track S2 lengthened (or train 5503 shortened).
- **What would confirm FA's own figure:** an FA Vía y Obras rule on
  placing *estacas de libranza*, or an FA station track plan that
  dimensions a stake.
