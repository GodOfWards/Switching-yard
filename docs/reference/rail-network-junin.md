# Rail network around Junín

Researched 2026-10-08 from OpenStreetMap (#52). The yard itself is in
[junin-yard.md](junin-yard.md). Which lines were open in the FA era, the
second ring of lines and the research behind the correction to SM-B's
next junction (#107) are in [rail-network-fa-era.md](rail-network-fa-era.md)
(2026-11-23). The lines are in the game as the Map's
outermost step (#53): `tools/rail_network.py game` writes them, simplified
to 200 m, into WORLD DATA as `NETWORK_LINES`.

## Decided (Tom)

- **2026-10-08: "Active" means track in the FA era**: OSM `railway=rail`
  plus `railway=disused` (track still down), not `railway=abandoned`
  (track lifted). This also catches lines closed before the 1970s, so a
  line's dates are checked before it's relied on.
- **2026-10-08: Two tiers.** The network is a line graph (stations,
  junctions, distances, shape); full switching track exists only in the
  yards that are played.
- **2026-10-08: First area: every line out of Junín to its next
  junction.**
- **2026-10-08: The game is set in 1977 or later** (#66), so SM-5
  (Pergamino–Junín, stopped 1977) counts as closed. No exact year is
  fixed.
- **2026-12-14: SM-C runs straight from Junín to Rufino** (#142), Alberdi
  a station on it: a line closed by the game's years doesn't make a
  junction.
- **2026-10-08: The graph goes in WORLD DATA**, simplified, made by
  `tools/rail_network.py`, so the game stays one file. It goes in when the
  overview (#53) or main-line traffic (#56) needs it.

## The lines out of Junín

![Lines out of Junín](rail-network-junin.png)

| Line (OSM `ref`, `name`) | Out of Junín | To | Length | Track | Stations on it (OSM) | Status |
|---|---|---|---|---|---|---|
| SM-C, FC San Martín | West | **Rufino**, at its east throat, where SM-9 to Venado Tuerto leaves. Changed 2026-12-19 (#142): the first walk stopped at Juan Bautista Alberdi, where SM-8 leaves, closed in 1976 (below) | 162.2 km | In use | Saforcada, Las Parvas, Blandengues, Leandro N. Alem, Vedia, Edmundo Banbury Perkins, Juan Bautista Alberdi, Iriarte, Diego de Alvear, Castellanos, Coronel Roseti | Secondary |
| SM-7, FC San Martín | West, then north-west at Saforcada | Arribeños, where disused SM-4 leaves | 64.3 km | In use | Saforcada, Agustina, Fortín Tiburcio, Arenales, Arribeños | Secondary |
| SM-5, FC Mitre | East, then north | A junction with disused SM-4 in Rojas partido, 8 km past Rafael Obligado | 35.1 km | Disused | Agustín Roca, Rafael Obligado | Secondary |
| SM-B, FC San Martín | East, towards Buenos Aires | Chacabuco, where SM-6 leaves. **Corrected 2026-11-24 (#107):** the first walk stopped at Membrillar, where SM-B becomes double track, and read that as SM-6 leaving ([rail-network-fa-era.md](rail-network-fa-era.md)) | 42.6 km | In use | La Oriental, O'Higgins, Membrillar, Chacabuco | Secondary |

Source: the OpenStreetMap extract of Argentina from
download.openstreetmap.fr, data as of 2026-10-07 01:06 UTC (© OpenStreetMap
contributors, ODbL). The same refs are what OpenRailwayMap labels the lines
with. The lines' geometry and these figures are in
[rail-network-junin.geojson](rail-network-junin.geojson).

Notes on the table:

- **SM-C and SM-7 leave Junín side by side** on separate tracks and part
  at Saforcada, 10 km out. They have no connection there in OSM, so in
  the graph they are two lines from Junín, not a junction at Saforcada.
  Secondary.
- **Junín to Rufino** is 166.2 km by the station table (km 254.9 to
  421.1 from Retiro; es.wikipedia "Ramal ferroviario Retiro-San
  Luis-Mendoza", read 2026-12-14, Secondary). OSM's track measures
  162.2 km because the walk starts at the edge of Junín's 3 km circle and
  stops at Rufino's east throat, 0.6 km short of the station.
- **Diego de Alvear: a crossing, not a junction for the graph**
  (2026-12-19, #142). 6 km west of Diego de Alvear station a 1 km
  connecting track, unnamed in OSM, leaves SM-C for the Rosario–Puerto
  Belgrano line (OSM `ref=GM-68`, `name=FC Mitre`, operated today by
  FEPSA), which crosses SM-C there. That line was the Mitre's in the FA
  era, so the walk along a San Martín line passes it (OSM, read from the
  2026-12-19 extract; Confirmed for today). Whether the connecting track
  was down in the FA era is **not found**.
- **No abandoned line** reaches Junín in OSM. Lines lifted before OSM
  mapped them may be missing altogether.

## History of the lines

Researched 2026-10-08 (#66), from Spanish Wikipedia's articles on the
lines and their stations. All Secondary: most dates there carry "citation
needed", and where two articles disagree both are given.

| Line | Real name | Built by, opened | In the 1970s–80s | Today |
|---|---|---|---|---|
| SM-B | Retiro–Junín, part of the Retiro–San Luis–Mendoza main line | Buenos Aires al Pacífico (BAP); Junín station 1884, Membrillar 1886 | Open: the BAP main line, San Martín under FA. The long-distance *Aconcagua* (Retiro–Mendoza–San Juan) ran until suspended in 1993 | Freight (Trenes Argentinos Cargas) and Retiro–Junín passenger trains |
| SM-C | Junín westward on the same main line | BAP; Saforcada station 1886 | Open, as SM-B | Freight as far as Villa Mercedes |
| SM-7 | Ramal Saforcada–Santa Isabel, 103 km | BAP, 1901–02; joined to a Mitre branch towards Rosario in 1954 | Open (passengers into the early 1990s, freight today; Secondary, 2026-11-23, [rail-network-fa-era.md](rail-network-fa-era.md)) | OSM tags it in use; Wikipedia's infobox says "no operations". They disagree |
| SM-5 | Ramal Pergamino–Junín, 88 km | Ferrocarril de la Provincia de Buenos Aires (the Oeste), reaching Junín on 3 February 1885; later Central Argentino | Open with heavy freight under FA ("more than 50 freight trains", Agustín Roca article) until it **stopped in 1977** (Agustín Roca; Rafael Obligado's infobox). Rafael Obligado's text says it closed in 1961 and reopened for freight under Illia: both are right, closed 1961, reopened 1964, closed 1977 (2026-11-23, [rail-network-fa-era.md](rail-network-fa-era.md)) | Rojas–Junín abandoned, track damaged by a flood between Junín and Agustín Roca; Pergamino–Rojas occasional freight (Nuevo Central Argentino) |

- **SM-5's railway under FA** is given as Mitre (the branch's article)
  and as San Martín (Rafael Obligado's article). A 1949 decree moved it to
  the San Martín; whether it moved back before 1977 is Unconfirmed
  ([rail-network-fa-era.md](rail-network-fa-era.md)).
- **The branches at the line ends**, matched by route: SM-8 at Juan
  Bautista Alberdi is the Ramal Alberdi–Hipólito Bouchard (opened
  1903–06, closed 1976 per its article, now listed under Trenes
  Argentinos Cargas). SM-4 at Arribeños is probably the Ramal
  Rawson–Arribeños (BAP, 1912, 132 km, abandoned by 2014), an inference
  from where it runs. SM-6 is the Chacabuco–Mayor José Orellano branch and leaves SM-B at Chacabuco, not Membrillar ([rail-network-fa-era.md](rail-network-fa-era.md)).
- **The SM codes** are freight ramal codes in use today: Trenes
  Argentinos Cargas wrote of rehabilitating "54 kilómetros del ramal
  SM12" (argentina.gob.ar, 15 July 2021). Secondary, one instance; OSM's
  SM-B, SM-C… appear to follow that scheme. Whether FA used the same
  codes: probably yes, from 1985 (Secondary,
  [rail-network-fa-era.md](rail-network-fa-era.md)); an FA ramal list
  would settle it.
- **What it means for "active"**: SM-B, SM-C and SM-7 were open in
  the FA era. SM-5 was open until 1977; with the game
  set in 1977 or later (Tom, above), it is closed, leaving three active
  lines out of Junín.

Sources: es.wikipedia.org articles "Ramal ferroviario Pergamino-Junín",
"Ramal ferroviario Saforcada-Santa Isabel", "Ramal ferroviario
Retiro-San Luis-Mendoza", "Ramal ferroviario Alberdi-Hipólito Bouchard",
"Ramal ferroviario Rawson-Arribeños", "Estación Junín", "Estación
Saforcada", "Estación Membrillar", "Estación Arribeños", "Estación
Agustín Roca", "Estación Rafael Obligado", all read 2026-10-08;
argentina.gob.ar/node/267687 (Trenes Argentinos Cargas, 2021).

## Method

`tools/rail_network.py` (needs `pip install osmium matplotlib`):

1. **`extract`** keeps, from the Argentina extract, every way tagged
   `railway=rail` or `railway=disused` with no `service` tag (yards,
   sidings, spurs and crossovers are yard detail) and not `usage=tourism`,
   in a box 3° by 2.5° either side of Junín, plus station and halt nodes,
   disused ones included. A run takes about three to four minutes.
2. **`walk`** treats track within 3 km of Junín station as the station.
   Every track leaving that circle is followed outward. Exits whose track
   meets again outside are one line; of those, the one with the most track
   in use is kept.
3. A node where the track divides is a **junction** when at least two of
   the ways onward reach 5 km or more from it (followed up to 20 km of
   track) without rejoining each other or leading back into Junín.
   Shorter ones are spurs, and rejoining ones are loops, so the walk
   carries on past them. A divide where every way onward carries the
   line's own `ref` is **double track**, not a junction: OSM draws SM-B
   from Membrillar east as two tracks that don't rejoin within the search.
   The walk follows each track and keeps the nearer junction (added
   2026-11-24, #107; it found SM-6 leaving the southern track at
   Chacabuco).
   The walk goes past two kinds of divide as if they were stations
   (2026-12-19, #142): where a line closed by the game's years leaves
   (`CLOSED`: SM-5, SM-8), and, on a San Martín line, where another
   railway's line crosses it (a `ref` not starting `SM-`, found on the
   branch's track or within 5 km beyond it, whose track lies on both sides
   of the line walked within 5 km; narrowed 2026-12-19, #144, so the
   Sarmiento's line ending at Huinca Renancó makes a junction). That takes
   SM-C past Alberdi and Diego de Alvear to Rufino.
   A divide where the line's own track runs on but meets the way it came
   again within the search (a loop at the station, as at Laboulaye on SM-C
   out of Rufino) is a junction when another line leaves there (added
   2026-12-19, #144; Junín's lines came out the same).
4. A station is **on a line** when it's within 400 m of the track; one
   from another railway can show up where two lines pass close (Vedia has
   a Belgrano station beside the San Martín one).

The numbers in steps 2 to 4 are judgment calls, named constants at the
top of the script, retunable.

Access from the cloud environment: download.openstreetmap.fr works
(484 MB); Geofabrik resets the connection; Overpass doesn't work.

## Size

Simplified to 50 m, the four lines are 32 points in all (OSM has 268;
measured before #107, which made SM-B 9 points of 83).
At that rate the network for a whole province would still be small for
WORLD DATA, so size doesn't limit how far the graph can reach.
