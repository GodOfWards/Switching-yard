# Rail network around Rufino

Researched 2026-12-19 from OpenStreetMap (#144), the same way as Junín's:
[rail-network-junin.md](rail-network-junin.md) has the method, the rules
it follows and Tom's calls on what counts as a line. The yard itself is in
[rufino-yard.md](rufino-yard.md). The lines are in the game as the Map's
outermost step when Rufino is played: `tools/rail_network.py --yard rufino
game` writes them, simplified to 200 m, into Rufino's entry in WORLD DATA
as `NETWORK_LINES`.

## Decided (Tom)

- **2026-12-14, on #144's summary: the Map's outermost step at Rufino is
  the lines out of it** to their next junction, SM-11 dashed as closed.
- **2026-12-19: SM-10 stops at Huinca Renancó**, where the Sarmiento's
  line ends: a walk passes another railway's line only where it crosses
  (#144).

## The lines out of Rufino

![Lines out of Rufino](rail-network-rufino.png)

| Line (OSM `ref`, `name`) | Out of Rufino | To | Length | Track | Stations on it (OSM) | Status |
|---|---|---|---|---|---|---|
| SM-C, FC San Martín | East | **Junín**, the walk reaching Junín's own station area | 163.6 km | In use | Coronel Roseti, Castellanos, Diego de Alvear, Iriarte, Juan Bautista Alberdi, Edmundo Banbury Perkins, Vedia, Leandro N. Alem, Blandengues, Las Parvas, Saforcada | Secondary |
| SM-C, FC San Martín | West, towards Mendoza | **Laboulaye**, where SM-13 (disused) leaves | 63.0 km | In use | Vivero, Leguizamón, Salas, Rosales, Apeadero km 474, Laboulaye | Secondary |
| SM-9, FC Mitre | East, north side | 7 km short of **Venado Tuerto**, a junction | 81.9 km | In use | Tarragona, Sancti Spíritu, San Eduardo | Secondary |
| SM-10, FC San Martín | West beside SM-C, then south-west | **Huinca Renancó**, where the Sarmiento's line to Realicó and General Pico ends (below) | 169.4 km | In use | Cañada Seca, Santa Regina, Coronel Charlone, Hipólito Bouchard, Burmeister, Onagoity, Italó, Pincen, Ranqueles | Secondary |
| SM-11, FC San Martín | North-west from the depot side | 8 km past Viamonte, where the disused track ends | 75.4 km | Disused | Laguna del Monte, La Cesira, Viamonte | Secondary for today; closed in the game's years **Unconfirmed** ([rufino-history.md](rufino-history.md)) |

Source: the OpenStreetMap extract of Argentina from
download.openstreetmap.fr, read on 2026-12-19 (© OpenStreetMap
contributors, ODbL). The lines' geometry and these figures are in
[rail-network-rufino.geojson](rail-network-rufino.geojson).

Notes on the table:

- **Junín to Rufino** is 166.2 km by the station table
  ([rail-network-junin.md](rail-network-junin.md)); from Rufino the walk
  measures 163.6 km, from the edge of Rufino's 3 km circle to Junín's.
- **SM-C west: Laboulaye.** The first walk ran past Laboulaye onto SM-13
  (disused, toward Jovita), because OSM's SM-C there loops back on itself
  within the search. The walk now takes that as a junction (2026-12-19,
  [rail-network-junin.md](rail-network-junin.md), step 3).
- **SM-10 ends at Huinca Renancó** (Tom, 2026-12-19). The Sarmiento's
  line (OSM `ref=S-17`, `name=FC Sarmiento`) ends there and joins SM-10
  (OSM, read 2026-12-19; Confirmed for today). The first walk ran on past
  it to Cañada Verde (191.1 km, where SM-14 leaves), because a walk along
  a San Martín line passed any other railway's line (#142). Now it passes
  one only where it crosses, as at Diego de Alvear
  ([rail-network-junin.md](rail-network-junin.md), step 3).
- **The Sarmiento's line at Huinca Renancó in the game's years.** Built
  by the Bahía Blanca and North Western, it reached Huinca Renancó in 1908
  (en.wikipedia "Bahía Blanca and North Western Railway", read
  2026-12-19; Secondary). The branch Huinca Renancó–General Pico–Catriló–
  Darregueira is concessioned whole to Ferroexpreso Pampeano for freight,
  and had passenger trains between Realicó and Catriló until 2015
  (es.wikipedia "Ramal ferroviario Huinca Renancó-General Pico-Catriló-
  Darregueira", read 2026-12-19; Secondary), and its track is down in OSM
  today. No closure was found, so it is taken as open in 1977:
  **Unconfirmed**. An FA timetable or working timetable of the 1970s would
  confirm it.
- **SM-11** is drawn dashed, as closed: the walk passes it as a station
  wherever it leaves (`CLOSED`), though no year is found for it.
- **SM-C and SM-10 leave Rufino side by side** on separate tracks and part
  1.7 km out, inside the station's 3 km circle, so they are two lines
  ([rufino-yard.md](rufino-yard.md)).
