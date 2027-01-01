# Fouling points and clearance marks in FA practice

Researched 2027-01-01 for #403. How far apart two tracks' centres must be
where a vehicle stands "clear" of the other track, network-wide, with the
game's three yards as the case. Each fact carries a status (README's
Confirmed, Secondary, Unconfirmed, Assumed) and a tag for how it was
reached (Tom, 2026-12-26): **sourced** (an FA or Argentine source),
**analogue** (another railway's practice) or **invented**.

**In short:** FA's rulebook names the fouling point and its marker but
not where the marker goes. What it does fix is how wide a vehicle may be:
3.40 m. So two vehicles touch once track centres are under 3.40 m, and
that is the least a fouling point can be. British and North American
practice set their mark a few metres further on, where track centres are
about 4.0 to 4.3 m. The game uses 3 m, which is less than FA's vehicle
width, and the game draws vehicles exactly 3 m wide. That is why a
vehicle counted as clear is drawn touching (#403).

## General practice

### What FA called it

| Fact | Source | Status | Tag |
|---|---|---|---|
| FA's rulebook calls the fouling point **la cruzada** and its marker **la estaca de cruzada**. An entry signal governs up to the next absolute signal "or failing that, up to the stake of the first *cruzada* at the other end of the station" | RITO art. 63 a.1, 112 a.1, 115 a | Confirmed | sourced |
| The distant signal isn't cleared until the *cruzadas* are clear for the train. Switching ends with the fouling points clear, and parked cars are left "libres de las cruzadas". A train set back into a siding to let another pass signals once its loco, and then its tail, stand clear of the *cruzada* | RITO art. 134, 288 b, 392, 393; see also [fa-yard-operations.md](fa-yard-operations.md) | Confirmed | sourced |
| The marker is an **estaca de libranza**: a concrete "mushroom" 400 mm across, 250 mm buried, its dome 80 mm above the ground, finished in smooth white cement. The drawing carries FA's title block, for all gauges and lines | GVO 3031, FA Vía y Obras (CNRT copy; date not shown). Copy in the project files, `research/fouling/gvo_3031.pdf` | Confirmed | sourced |
| After 1993 ALL's San Martín timetable uses *estaca de libranza* the same way. A train held for a crossing pulls up "taking care that its tail passes the *estaca de libranza* of the switch it has left behind". A loop's length is given "between *estacas de libranza*" | ALL, *Itinerario San Martín*, 2004 (project files, `research/double-track/`) | Confirmed for 2004 | sourced |
| A glossary: the *estaca de libranza* is "a post at a switch that marks how far trains may go without risk of striking another train standing or running on the other track" | UTN course notes *Conceptos básicos de ferrocarriles* (2020), read only in a search snippet | Secondary | sourced |
| **Where the stake goes is not found.** RITO doesn't say. Neither do the turnout drawing (GVO 612) or the stake drawing (GVO 3031). A Vía y Obras rule (an NTVyO) or an FA station track plan with stakes marked would settle it | — | Not found | — |

### How wide a vehicle may be

| Fact | Source | Status | Tag |
|---|---|---|---|
| FA's largest rolling stock on broad gauge (1,676 mm) is **1.70 m either side of the track centre, 3.40 m wide**, from 1.35 m to 4.0 m above the rail. RITO adds that "the largest rolling stock must not be exceeded whatever the vehicle's state of movement", so 3.40 m already allows for sway | RITO art. 411 (amended 1990), drawing *Gálibos máximo de trenes y mínimo de obras, trocha ancha*, a copy of plan GVO 3234. It goes back to plans FFAA/10 and 10/A (1955, 1958). [Image](fa-rolling-stock-gauge-rito411.png) | Confirmed | sourced |
| The least distance from the track centre to a fixed structure is 2.10 m, and 1.60 m at platform height | same drawing | Confirmed | sourced |
| FA's real vehicles are narrower than that limit: covered cars 2.77–2.95 m over the roof, the RSD-35's ALCO body 2.915 m | [fa-freight-cars.md](fa-freight-cars.md), [locomotives.md](locomotives.md) | Confirmed / Secondary | sourced |
| **So two vehicles touch below 3.40 m between track centres** at the largest gauge (derived: 1.70 + 1.70). Two real 2.9–3.0 m vehicles touch at about 2.9–3.0 m, with nothing to spare | derived from the above | Confirmed (arithmetic) | sourced |

### How far apart FA laid tracks

| Fact | Source | Status | Tag |
|---|---|---|---|
| FA's standard broad-gauge crossovers are drawn for track centres of **4.20, 4.50 and 5.00 m** | GVO 3064 (4.20 m), 3056 (4.50 m), 3057 (5.00 m), *Distribución de durmientes en enlace simple*, trocha 1676 (CNRT copies). In the project files, `research/fouling/` | Confirmed (date not shown) | sourced |
| In new works, inside stations where electric signalling is planned, tracks are at least **4.50 m** apart | RITO art. 411, note to the gauge drawing (1990) | Confirmed | sourced |
| Usual track centres: 4.20 m on broad gauge, 3.80 m on metre gauge | UTN course notes (2020), search snippet only | Secondary | sourced |
| Junín's yard tracks are about 4.5 m apart on OSM | [junin-yard.md](junin-yard.md) | Confirmed for today | sourced |
| FA's 1-in-8 broad-gauge turnout: 21.73 m from the switch points to the frog. The two track centres diverge at 7° 07′ 30″ from a point 8.27 m past the points, and are 2.09 m apart 3.38 m past the frog | GVO 612, *Desviación Tg 1:8, riel 50 kg*, FA Vía y Obras. Project files, `research/fouling/GVO_612.pdf` | Confirmed | sourced |
| From GVO 612, where a straight 1-in-8 turnout's track centres reach a given spacing, measured from the switch points: **3.40 m at about 35.7 m, 4.00 m at about 40.5 m, 4.20 m at about 42.1 m**. The step from 3.40 m to 4.00 m is about 4.8 m of track | derived (spacing ≈ distance from the 8.27 m point × sin 7.125°) | Confirmed (arithmetic) | sourced |

### What other railways do

| Fact | Source | Status | Tag |
|---|---|---|---|
| **Britain:** the *fouling point* is where the nearest rails of the two tracks are a "six-foot" apart, 1,970 mm today. That is track centres of about 3.4 m on standard gauge, about where two vehicles' largest outlines meet. A separate **clearance point**, where vehicles are actually stood clear, lies a further 5.86 m beyond it (4.88 m, 16 ft, on older layouts being renewed) | [railwaytrackblog.com, "Where's the point?"](https://railwaytrackblog.com/2023/02/20/wheres-the-point/) (2023); a RailForums thread on depot fouling points. Neither cites the Network Rail standard | Unconfirmed | analogue |
| The British pair maps onto FA broad gauge as the outline limit (3.40 m) plus about 5 m of track. On a 1-in-8 turnout that is about **4.0 m** between centres (derived from GVO 612 above). That the British companies that built the broad-gauge lines used this pair before 1948 is **not found** | derived | Unconfirmed | analogue |
| **North America:** the clearance point is "the location near a turnout beyond which it is unsafe for passage on an adjacent track". BNSF's industry track rules work to a **"14-ft clearance point"**, where track centres are 14 ft (4.27 m) | US 49 CFR 218.93 (definition); BNSF industry track guidelines, via search | Confirmed (definition) / Secondary (14 ft) | analogue |
| **Spain (Iberian gauge, 1,668 mm, close to FA's 1,676 mm):** the *piquete de entrevía*, a white and black striped concrete block, marks "the point up to which running on both tracks is compatible without risk of contact between vehicles or their loads". It stands where the two tracks' gauges cross, with allowances | es.wikipedia, *Piquete de entrevía*; Orden FOM/1630/2015 (Instrucción Ferroviaria de Gálibos) | Secondary | analogue |

## The game as the case

| Fact | Source | Status |
|---|---|---|
| CONFIG's `FOULING_CLEARANCE` is **3 m** between track centres, marked unconfirmed. Vehicles are drawn **3 m wide** (`bodyWidth` in RENDERING, at least 10 px when zoomed out). So a vehicle at the fouling point is drawn exactly touching one passing on the other track. This is the fault in #403 | `src/01-config.js`, `src/09-rendering.js`, v0.44.6 | Confirmed |
| 3 m is below FA's largest vehicle outline (3.40 m). **It disagrees with the sourced floor.** Fixing that in the game is Tom's call | this file | Confirmed |
| The fouling point is found as the last point within 200 m of a track's switch where **any** other track's centre comes within `FOULING_CLEARANCE`. So a pair of tracks that run parallel closer than the figure is fouled along that whole stretch. The CONFIG comment says Junín's Tracks 4 and 5 run as little as 3.2 m apart, against about 4.5 m on OSM | `src/04-utilities.js` | Confirmed |

**What a larger figure costs, measured 2027-01-01** on v0.44.6 with only
the constant changed (a copy outside the repo, each yard loaded headless).
Metres from the switch to the fouling point, at 3.0 / 3.4 / 3.6 / 4.0 m:

- **Most tracks** move out by 2–4 m at 3.4 m and 5–10 m at 4.0 m. On a
  400–700 m track that costs about one car length.
- **Junín:** Track 4 goes 50 → 100 → 145 → 200 m, and Track 5 goes
  46 → 61 → 106 → 197 m. These are the 3.2 m pair.
- **Rufino:** Track 6 is fouled end to end from 3.4 m. Tracks 5, 2 and 3
  are fouled end to end at 3.6 m or 4.0 m. Track 7's far end is already at
  185 m. From 3.6 m, the world check fails: train 3401 doesn't fit any San
  Rafael track.
- **Palmira:** Tracks 3 and 4 are fouled end to end from 3.4 m. At 4.0 m,
  Tracks 1 and 2 are too. From 3.4 m, the world check fails: trains 5561
  and 5503 no longer fit.

So any figure above about 3.2 m also needs the track pairs laid closer
than FA spacing moved apart in WORLD DATA, or the fouling search limited
to where the two tracks are still diverging. That is an implementation
choice, filed with the recommendation.

## Recommendation (for Tom; not applied)

- **4.0 m between track centres (analogue, retunable).** It sits above
  FA's sourced 3.40 m limit with about 0.6 m to spare. It matches where
  British practice puts the clearance point on a 1-in-8 turnout (about
  4.0 m), and it is a little under North America's 14 ft and FA's 4.20 m
  crossovers, so it never reaches track laid at FA spacing. A 3 m drawn
  vehicle then shows a 1 m gap to a passing one.
- **3.40 m** is the least that is sourced. Vehicles wouldn't touch, but
  the drawn gap is 0.4 m, which is hard to see on a phone.
- **Either figure needs the layout work above first**, or Junín 4–5,
  Rufino 5–7 and Palmira 1–4 lose most of their length.
- **What would confirm FA's own figure:** an FA Vía y Obras rule on
  placing *estacas de libranza*, or an FA station track plan (a *plano de
  vías*) that dimensions a stake.
