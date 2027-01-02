# Palmira yard

Researched 2026-12-28 for the third yard (#243), from OpenStreetMap,
satellite imagery of 2014 and 2026, FA's 1988 car-marking instruction and
railfan photo captions of 1985. What moved through Palmira, its role and
its crews are in [palmira-traffic.md](palmira-traffic.md); how a yard at
the head of a flow worked, network-wide, is in
[fa-origin-yards.md](fa-origin-yards.md). Neither is repeated here.

Statuses follow [README.md](README.md) (Confirmed, Secondary,
Unconfirmed, Assumed). Each row also carries a tag for what the game
would take from it, as in [fa-country-industries.md](fa-country-industries.md):
**sourced** (a source states it for Palmira in the FA era), **analogue**
(stated for another place or era, or general practice applied here),
**invented** (nothing found; drawn to standard practice), **n/a** (today
only, not taken for the FA era).

Files beside this one:

- [palmira-yard-sketch.png](palmira-yard-sketch.png): today's OSM track
  turned 32.6° so the main line lies flat, west on the left, with the
  features seen on imagery but not mapped.
- Project files `research/palmira/`: the OSM download of 2026-12-28
  (`palmira-2026-12-28.osm`, © OpenStreetMap contributors, ODbL), Esri
  World Imagery of 2026 with OSM drawn over it, and Esri Wayback imagery
  of 20 February 2014 (Esri and its providers; kept out of the repo for
  their licence).

## Decided (Tom)

- **2026-12-30, decision card: Palmira's east end is played, with an
  invented South Yard** (#336): from 100 m west of the station to 2,450 m
  east. The North Yard is today's track; the South Yard is drawn in as 4
  tracks (about 430 m in the design, retunable) on the strip of section
  3, whose placing stays Unconfirmed. It receives every train from the
  east, and cars are built into trains in the North Yard. In
  [../decisions.md](../decisions.md).
- **2026-12-28, decision card: Palmira is the third yard** (#243), over
  Laboulaye, the Buenos Aires end and holding off. In
  [../decisions.md](../decisions.md).

## Summary

| Question | Result |
|---|---|
| FA-era track plan | **Not found.** No FA plan, track diagram or aerial photo from before 1993 was found online. The FA-era layout below is today's track plus what imagery, captions and the 1988 instruction show |
| Today's yard | **Found** (OSM, re-mapped in detail on 2026-12-25 and 26, checked against 2026 imagery): within 3 km of the station, **25.2 km of yard track, 6.9 km of spur, 3.3 km of siding, 98 switches, 26 buffer stops**. "Within 3 km" also means within the download box, which reaches only about 1.9 km north of the station; no yard track runs past its edge. The figures in [next-yard.md](next-yard.md) (16.7 km, November 2026) predate the re-mapping |
| Two yards in the FA era | **Found by name, placed by inference.** A 1985 caption has a loaded crude train from the east entering "South Yard" (*Playa Sur*), "the receiving one for oil trains bound to the Luján de Cuyo Refinery"; another has empties from the west arriving at "North Yard" (*Playa Norte*). The South Yard was abandoned once that traffic ended in the early 1990s. Whether the two were split by direction or by traffic is not settled |
| Where the South Yard was | **Unconfirmed:** a strip of railway land about 920 m long and 50 to 60 m wide, with track scars, beside the main line at the south-east end, on 2014 and 2026 imagery. The line runs about 33° off east–west, so that end lies over 1 km south of the station: the names fit yards named by **end** of the station, not by side of the line |
| Inspection and repair | **Found:** in 1988 Palmira was a San Martín inspection station (*estación revisora*, code 523) and one of its three repair sidings (*desvío*, code 583). La Paz, Monte Comán and San Luis were inspection stations too |
| Depot and shops | **Partly found:** a depot area with a 20 m turntable west of the yard; a ringed pit about 45 m across inside the loop, unmapped, maybe an old turntable. Which was the FA-era loco depot or wagon shop is not settled ([palmira-traffic.md](palmira-traffic.md), section 4) |
| Lines meeting here | **Found:** the main line SM-D east (to La Paz and Retiro) and west (to Mendoza), SM-28 from Fray Luis Beltrán 9 km west (to San Juan, avoiding Mendoza city), and two abandoned branches, SM-26 (*Circuito Rivadavia*) and SM-27 (to Tres Porteñas) |

## 1. The lines (north up)

| Fact | Source | Status | Tag |
|---|---|---|---|
| Station at **km 1028.5** from Retiro (OSM `railway:position`); first train 1 November 1884 (local history) or 1885 (others). So Palmira is about 607 km past Rufino (km 421.1) and 774 km past Junín (km 254.9) | OSM node 675014137; palmira-mendoza.blogspot.com (2009, quoting local history and a 2004 bill); es.wikipedia *Estación Palmira* gives 1883 | Secondary (the dates disagree) | sourced |
| **The main line is two tracks** from about Coquimbito (about 20 km west, toward Mendoza) to Alto Verde (about 23 km east; straight-line distances), and single beyond. Mendoza is 34.5 km west (km 1063), La Paz 105 km east (km 923.1) | OSM, two parallel `usage=main` ways each side; positions from OSM station nodes | Confirmed for today; double track in the FA era is **Unconfirmed but likely**: ALL's timetable of December 2004 has it double from Alto Verde to General Gutiérrez, past Coquimbito, and no doubling after 1993 is known ([fa-double-track.md](fa-double-track.md), section 4) | analogue |
| **SM-28** leaves the main line at Fray Luis Beltrán, 9 km west, and runs north-west by Rodeo de la Cruz to Espejo on the San Juan line (SM-E), so San Juan traffic reached Palmira without passing Mendoza city. In use today | OSM ways with `ref=SM-28`; stations near them | Confirmed for today | sourced, by the 1970 figures in [palmira-traffic.md](palmira-traffic.md) ("a San Juan … de Palmira vía Fray Luis Beltrán") |
| **SM-26, the *Circuito Rivadavia***: a branch of about 68 km that leaves Palmira and comes back to the main line, by Jorge Newbery, Rodríguez Peña, Medrano, Los Árboles, Andrade, Rivadavia and Philipps. Abandoned; OSM keeps 182 m of it as abandoned track, leaving the east throat southward, its route on south as razed track (ways 279426476 and 176128684, `razed:railway=rail`), and its station nodes | OSM ways 1597722197, 279426476 and 176128684, and stations; es-academic copy of es.wikipedia *Circuito Rivadavia* | Secondary; FA-era dating is #245's | sourced for the route |
| **SM-27**: 24 km north-east to Gurruchaga, Chapanay and Tres Porteñas, leaving the main line 2.2 km east of the station. Abandoned in OSM. Opened 1916 "mainly for wine" | OSM way 123201304; es.wikipedia *Estación Palmira* (weakly sourced) | Secondary for the route, Unconfirmed for the date; FA-era dating is #245's | sourced for the route |
| East of La Paz the main line SM-D is disused toward Villa Mercedes in OSM today; SM-21 (from San Rafael and Monte Comán) joins it at José Néstor Lencinas, about 56 km east of Palmira in a straight line | OSM; [next-yard.md](next-yard.md) | Confirmed for today | n/a |
| The main line crosses the Mendoza river on a truss bridge 950 m west of the station | OSM ways 53377342, 1178513914 | Confirmed for today | sourced (the river and the bridge predate FA) |

## 2. The yard today (the sketch)

Distances are along the main line, 0 = the station building, west
negative. "North" is the side away from the town, up in the sketch.

| Part | Fact | Source | Status | Tag |
|---|---|---|---|---|
| West end and depot (−720 to −200 m) | North of the main line: a fan of spurs into a long shed, two more stub tracks, and a **turntable about 20 m across** (OSM perimeter 65 m) beside the station. A short disused spur and three razed spurs were mapped on 2026-12-25 | OSM (way 242088427 for the turntable); 2026 imagery | Confirmed for today | analogue for the FA era (a turntable this size suits the RSD-16 and smaller; that it was there before 1993 is not found) |
| The yard (about −350 to +850 m) | **10 to 12 tracks**, all on the north side, between 20 and 220 m from the main line, merging into it at the east throat about 850 m east of the station. A second group of 4 tracks lies further north, 300 to 390 m out | OSM cross-sections (scratch script) | Confirmed for today | sourced in outline: the 1985 "North Yard" is most likely this yard (section 3) |
| Balloon loop | A track runs right round the yard, out to 650 m north, past the large shed of today's *Centro Logístico Palmira* (Trenes Argentinos Cargas). A loop lets a train turn without a turntable or wye | OSM; 2026 imagery | Confirmed for today | n/a until dated: the 2014 imagery already shows it, so it predates the present operator's works, but nothing dates it before 1993 |
| Ringed pit (about +107 m, 555 m north) | Inside the loop, a round pit about 45 m across with a curved track bed leading to it. Not in OSM. On both the 2014 and the 2026 imagery | Imagery | Unconfirmed: a turntable or the base of a roundhouse is the likely reading, as a 45 m pit is too big for a water tank | invented until identified |
| Stub fan south of the main line (+900 to +1,450 m) | Eight stub tracks fanning south-east, full of stored cars in 2026, plus spurs | OSM; 2026 imagery | Confirmed for today | n/a |
| Spurs north of the main line at the east end (+1,000 to +1,450 m) | Six spurs ending at buffer stops among sheds and stacked materials | OSM; 2026 imagery | Confirmed for today; their FA-era use (permanent-way depot, the repair siding, a goods shed) is not found | invented |
| Unidentified alignment | A straight bank about 600 m long runs north-north-east from the yard's north side to the road (about −33.0428, −68.5548), on the 2014 imagery; perhaps an old spur toward the wineries north of the road | 2014 imagery | Unconfirmed | invented |

## 3. Working back to the FA era

| Fact | Source | Status | Tag |
|---|---|---|---|
| **Palmira had a North Yard and a South Yard in 1985.** RSD-16 8468 brought train 5508 (empty oil tanks from YPF's Luján de Cuyo refinery, west) into the North Yard early on 15 December 1985; FPD7 8424 brought train 5529 (crude from Malargüe, from the east) into the South Yard the same day. The South Yard "was the receiving one for oil trains bound to the Luján de Cuyo Refinery" and was abandoned once a pipeline replaced the trains in the early 1990s | J. Pastine, RailPictures.net photos 673451 and 351994, both 15 Dec 1985 | Secondary (photographer's captions, written later) | sourced |
| **Names by end, not by side.** The main line runs WNW–ESE, about 33° off east–west, so its east end lies over 1 km south of the station and its west end north of it. Read by **end**, *Playa Norte* is the yard at the north-west end (today's yard, beside the station) and *Playa Sur* the one at the south-east end. Read by side of the line, both would be "north", as today's yard and the strip below both lie north-east of the main line. The end reading is used here | Inference from the captions, OSM and the line's bearing | Unconfirmed | analogue |
| **The North Yard is today's yard.** It is the yard at the north-west end, and the empties from the west arrived there | Inference, as above | Unconfirmed | analogue |
| **The South Yard was the strip east of the yard.** From about +1,500 to +2,400 m, on the north-east side of the main line, a strip of railway land 50 to 60 m wide (room for 8 to 10 tracks at FA's spacing) shows track scars and no track. It ends where SM-27 leaves. A receiving yard there takes trains from the east straight in, as the caption describes. The stub fan south of the main line can't: it is entered from the west end only, and it is still in use, while the caption's yard was abandoned. **Two readings of why it was separate:** a yard for each direction (the North Yard taking trains from the west, the South Yard from the east), or a yard for one traffic (the crude for the refinery), since it was abandoned when that traffic ended. The captions fit both | 2014 and 2026 imagery; OSM | Unconfirmed (identification on imagery; an aerial photo from before 1993 would settle it) | invented in its track count and length; sourced that a receiving yard existed |
| **Palmira was an inspection station and a repair siding** in 1988: estación revisora 523 and desvío 583 (the San Martín's other repair sidings were Alianza 581 and Avanzada 585; its one wagon shop, *taller*, was Alianza 570). The Mendoza-area inspection stations were Mendoza P. (520, passengers), San Juan (522), Palmira (523), La Paz (525), Monte Comán (526), Malargüe (530), Villa Krausse (531) and Perdriel (533, by the Luján de Cuyo refinery) | FA, Instrucción Técnica MR4-001 No. 6 (May 1988), Annex 8 (CNRT copy, project files `research/junin-yard/`) | Confirmed | sourced |
| Where the repair siding stood in the yard | | Not found. The east-end spurs and the depot area are candidates | invented |
| The 1906 workshops: local sources say Palmira got the railway's steam-loco repair shops in 1906 and that in 1958 Palmira and Junín were chosen for the diesel shops. Sagastume's informant, Ítalo Marone, has Palmira as a **wagon** point and Mendoza as the diesel shop; the World Bank's 1979 report mentions "a proposal to sell the Mendoza workshop to private industry" | palmira-mendoza.blogspot.com (2009; a 2004 bill and a student documentary); Sagastume (2021), note 63 (Marone: Talleres Junín from 1950, later its technical office; interview 14, 2011); World Bank 1979 ¶2.25 | Unconfirmed (they disagree; Marone's version and the World Bank's mention of a Mendoza workshop weigh more for the 1970s) | analogue |
| Removed track not found in OSM's lifecycle tags beyond the two branches, a few razed spurs at the depot, a razed track from the turntable to the yard's west ladder (way 1597545007) and a 41 m razed link in the fan, from the end of a stub to the fan's lead (way 1597722202). No ghost lines beyond those in section 2 were seen | OSM; imagery | Confirmed as far as looked | n/a |

## 4. What the FA-era layout would be, for design

Drawn from sections 2 and 3, for the design issue to decide. None of
this is decided.

- **Sourced in outline:** a main line through on the south side; the North
  Yard (today's yard) on the north side, made up and received from the
  west; a South Yard receiving from the east (or receiving the crude for
  the refinery: both readings fit); a depot with a turntable at
  the west end; an inspection station and a repair siding somewhere in it;
  two wine branches leaving at the east end and SM-28 a few km west.
- **Invented until something better is found:** the South Yard's track
  count and length (8 to 10 tracks, about 900 m, from the strip); where
  the repair siding stood; what the east-end spurs and the stub fan did;
  whether the balloon loop existed; whether the two yards were split by
  direction or by traffic.
- **Far bigger than Rufino.** Today's track tagged yard within 3 km is about
  three times Rufino's (25.2 km against 7.8, both from OSM in December 2026); a slice of it would be played,
  as at Rufino (#144).

## Not found

- Any FA track plan, station plan or aerial photo of Palmira before 1993.
  IGN's air photo archive (*fototeca*) and Google Earth's historical
  imagery are not reachable from here; Esri Wayback starts in 2014.
- When the balloon loop and the stub fan were laid; what the ringed pit
  was.
- Which tracks the South Yard had.

## What would close the gaps

1. An IGN air photo of Palmira from the 1960s to 1980s (IGN *fototeca*,
   by request) or Google Earth's oldest historical image.
2. A San Martín station diagram (*plano de vías*) of Palmira, or FA's
   *Cuadro de estaciones*; railfans' archives (ForoTrenes, Portal de
   Trenes) and the Museo Ferroviario.
3. More of Julio Pastine's 1985 Palmira photos on RailPictures.net, whose
   captions name the yards.

## How the east end became game track

Done 2026-12-31 (#243, step 1 of #336's design). `tools/palmira_east.py`
reads the OSM download of 2026-12-28 (project files,
`research/palmira/palmira-2026-12-28.osm`) and prints WORLD DATA's
track. It lays track with `tools/junin_east.py`'s functions and settings
([junin-yard.md](junin-yard.md), "How the east end became game track").
Following the research method (Tom, 2026-12-26), today's OSM track is
the minimum; the two abandoned branches are put back from OSM's
lifecycle tags (`abandoned` and `razed`); nothing older was found to add
(section 3, Not found), so the South Yard and the east crossover are
drawn to FA practice. Each part, tagged as in the tables above:

| Part | How it is laid | Tag |
|---|---|---|
| The frame | Turned 32.4° from east (a bearing of 122.4°), which levels the main to 0.02°; `NORTH` keeps true north. The game's (0, 0) is the south main abreast of the station building, which stands 12 m south of it | n/a |
| The slice | Everything joined to the lead between the cuts at −100 m and +2,450 m (Tom, 2026-12-30); the two mains are cut at −350 m instead, so a through train stopped at the station stands on the map (Tom, 2027-01-01, #385; no switch lies on them between −350 and −100). A track crossing a cut ends there: at a buffer for North Yard tracks 1 and 10 to 14 and the depot lead and spur, off the map for both mains, Track 2 (#381) and SM-27 | n/a |
| Left out | North of y = −225 m and west of +760 m: the balloon loop and the four tracks beyond Track 14 (#336); a track cut off there goes back to its switch. One 21 m stub into the depot area at the west cut (way 1597653191). Two razed tracks: from the turntable to the west ladder (way 1597545007), which leads into the depot, off the map; and the 41 m link from F1's end to the fan's lead (way 1597722202): put back, its switch would stand 7 m from P32, closer than the tool's 25 m, and F1 works as a stub without it (retunable) | n/a |
| North Yard, spurs, fan, loops | Today's track (OSM, Confirmed for today), as laid out in sections 2 and 4: 14 tracks, the spurs' lead with D1, D2 and E1 to E6 (eight spurs, not six as section 2 counted: the outer branch forks three times), the stub fan F1 to F16 (sixteen stubs, with the three short ones off the loops), and the loops L1 to L5 south of the mains | analogue for the FA era (today's track; section 3) |
| The double main | OSM's two mains. East of the crossover OSM's north main has few nodes and comes within 2.5 m of the south main; from +1,600 m it is laid 4.5 m north of it, as Junín's yard tracks are apart | analogue |
| SM-26 | OSM's 182 m of abandoned track (way 1597722197), from where it leaves yard track 1597722200, which it runs on from to the south lead at P15; then OSM's razed route (way 279426476) south, past the fan, to the map's edge at y = +184 m (+1,152 m along), 34 m or more clear of the fan | sourced for the route |
| The east crossover | Invented (review of #356; Tom can overrule it on #336): a crossover east of SM-27's junction, from the north main at P70 (+2,215 m) to the south main at P71 (+2,290 m), facing a train from the east. With trains on the left (RITO art. 248, #335's findings), arrivals from the east run on the south main, and the South Yard joins only the north main, at P68; this takes them across short of it, as today's crossover at P58 and P62 does for the North Yard. Drawn to FA practice like that one, 75 m for the mains' 4.5 m; clear of SM-27's switch and of the shunting-limit boards at the east cut, with about 90 m between P71 and the south main's board for a loco and a few cars | invented |
| SM-27 | OSM's abandoned way 123201304, from the main at P69 to the east cut | sourced for the route |
| The South Yard | Invented (Tom, 2026-12-30, #336): four tracks, S1 to S4, 5 m apart, S1 10 m north of the main, on the strip where the 1985 Playa Sur most likely stood (section 3). Each end is a ladder of 1-in-6 turnouts 30 m apart, every track's switch set short of its line by the turnout's rise so the track comes straight off its curve. The west end leaves the lead at P55 (+1,440 m), short of the lead's junction with the main, so cuts move between the yards off the main; the east end joins the main at P68 (+2,130 m), 32 m short of SM-27. S1 is 552 m between switches, S2 492, S3 and S4 about 432: the west ladder stands 22 m west of where the tool put it (P60 at +1,518 m), so S2 holds train 5503 (407 m) clear of its fouling points at the 4.0 m clearance (2027-01-01, #427) | invented |
| Tracks 1 and 3 and the lead, laid by hand | 2027-01-01, #427. OSM, and so the tool, had Track 3 3.3–3.4 m from Track 4 for 350 m; Track 1 closing from 4.5 m to 3.8 m on Track 2 and to 3.3 m on the lead; and the lead 3.7 m from D1. Those are under or near FA's 3.90 m vehicle ([fa-fouling-clearance.md](fa-fouling-clearance.md)), and OSM can't settle differences under a metre, so likely tracing error (Unconfirmed). **Track 3** leaves P6 and P16 along the same directions, on 138 m and 272 m curves, onto a straight 4.25 m south of Track 4's, about 0.9 m south of OSM's line. **Track 1** runs straight at y = −8.8 m, level with Track 2 rather than the main, at least 4.25 m from Track 2, the lead and the main; near P51 two 400 m curves take it back onto its old line into the switch. It is 0.25 m south of OSM at the west cut and up to 1.3 m south near +1,230 m. **The lead** runs flatter from P27 (a 1,500 m curve there), up to 0.8 m south of its old line, 4.3 m or more from both Track 1 and D1, and comes into P51 as before, its curves re-solved. Every joint and switch leg stays tangent. The 4.25 m spacing is drawn to FA's usual 4.20 m (GVO 3064, sourced); the spacing, the curves and the level Track 1 are retunable. Rerunning `tools/palmira_east.py` would undo this, and put the South Yard's west ladder back 22 m east (#437) | invented |
| Track L1, laid by hand | 2027-01-02, #448. As the tool laid it, L1 ran 3.87–4.2 m from the south main between x = 112 and 225 m, under or near FA's 3.90 m vehicle ([fa-fouling-clearance.md](fa-fouling-clearance.md)). It now leaves P9 on a 96.1 m curve (101 m before) onto one straight parallel to the south main and 4.35 m from it, then a 2,000 m curve (300 m before) onto its old straight into P14's curve. P9, P14 and the directions L1 leaves them on are unchanged, and every joint stays tangent. It moves up to 0.5 m south near x = 125 and 0.3 m north near x = 380, and is 4.28 m or more from the main (4.35 m along its straight). The spacing is drawn to FA's usual 4.20 m (GVO 3064, sourced); the spacing and the curves are retunable. Rerunning `tools/palmira_east.py` would undo this | invented |
| Switches | P1 to P71, west to east. Three stood closer than 25 m to a neighbour and were moved out: P57 (the lead onto the main, 10.4 m), P15 (SM-26's track off the south lead, 8 m), P34 (0.7 m) | n/a |
| Names | North Yard tracks 1 to 14 from the main-line side (OSM ways 1189992860, 1597544991, 1597545018, 1597545017, 123122615, 1597653222, 1597653223, 123122632, 242088425, 123122588, 123122596, 123122630, 1597653218, 1597653219); the lead (1597544991 east of P26, and 1189992860 east of P51); D1 (1597544992 past P47) and D2 (123122601); E1 to E6 from the lead outward; L1 (1189992856), L2 (1189992858), L3 (1189992857), L4 (1597904269), L5 (1597904270); F1 (1597722201) to F16 from the mains outward. Between switches, a piece is named for its two switches, as P12P18. The names are the game's, retunable | n/a |

The yard is about 3.7 times Rufino's in track pieces (528 segments, 71
switches, 47 yard tracks), and the Performance check's render timing is
over its budget there (#352). The lines out of Palmira, for the Map's
outermost step, are not drawn yet (#353).

## Sources

- OpenStreetMap, API download of 2026-12-28 for -33.07 to -33.03,
  -68.60 to -68.53 (about 1.9 km north and 2.5 km south of the station), and the Mendoza extract from download.openstreetmap.fr
  of the same day (© OpenStreetMap contributors, ODbL). The yard was
  re-mapped by one mapper on 2026-12-25 and 26.
- Esri World Imagery (2026) and Esri Wayback release of 2014-02-20, tiles
  at zoom 17, viewed for this research only.
- FA, Instrucción Técnica MR4-001 No. 6, *Rotulado*, May 1988, Annex 8.
- J. Pastine, RailPictures.net: photo 673451 (RSD-16 8468, Playa Norte,
  train 5508) and photo 351994 (FPD7 8424, Playa Sur, train 5529), both
  15 December 1985.
- es.wikipedia, *Estación Palmira* (read 2026-12-28; weakly sourced, its
  dates disagree with each other); es-academic copy of *Circuito
  Rivadavia*.
- palmira-mendoza.blogspot.com, July 2009 archive: local-history posts
  and the text of a 2004 Cámara de Diputados bill, matched by title to
  expediente 0147-D-04 ([palmira-traffic.md](palmira-traffic.md), Sources).
- C. Sagastume (2021), *Imaginarios sociales de los trabajadores
  ferroviarios de Junín (1948–1973)*, PhD thesis, UNLP, note 63.
- World Bank (1979), *Staff Appraisal Report, Argentina Second Railway
  Project*, Report 2155b-AR, ¶2.25.
