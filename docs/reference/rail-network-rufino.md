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

## The lines out of Rufino

![Lines out of Rufino](rail-network-rufino.png)

| Line (OSM `ref`, `name`) | Out of Rufino | To | Length | Track | Stations on it (OSM) | Status |
|---|---|---|---|---|---|---|
| SM-C, FC San Martín | East | **Junín**, the walk reaching Junín's own station area | 163.6 km | In use | Coronel Roseti, Castellanos, Diego de Alvear, Iriarte, Juan Bautista Alberdi, Edmundo Banbury Perkins, Vedia, Leandro N. Alem, Blandengues, Las Parvas, Saforcada | Secondary |
| SM-C, FC San Martín | West, towards Mendoza | **Laboulaye**, where SM-13 (disused) leaves | 63.0 km | In use | Vivero, Leguizamón, Salas, Rosales, Apeadero km 474, Laboulaye | Secondary |
| SM-9, FC Mitre | East, north side | 7 km short of **Venado Tuerto**, a junction | 81.9 km | In use | Tarragona, Sancti Spíritu, San Eduardo | Secondary |
| SM-10, FC San Martín | West beside SM-C, then south-west | **Cañada Verde**, where SM-14 leaves; past Huinca Renancó (below) | 191.1 km | In use | Cañada Seca, Santa Regina, Coronel Charlone, Hipólito Bouchard, Burmeister, Onagoity, Italó, Pincen, Ranqueles, Huinca Renancó, Nazca, Cañada Verde | Secondary |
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
- **SM-10 runs past Huinca Renancó.** The Sarmiento's line (OSM
  `ref=S-17`, `name=FC Sarmiento`) ends at Huinca Renancó and joins SM-10
  there. By the rule that a walk along a San Martín line passes another
  railway's line (#142), SM-10 runs on to the next San Martín junction,
  SM-14 at Cañada Verde (OSM, read 2026-12-19; Confirmed for today). The
  design in #144 expected Huinca Renancó; stopping there instead would
  need that rule narrowed to crossings.
- **SM-11** is drawn dashed, as closed: the walk passes it as a station
  wherever it leaves (`CLOSED`), though no year is found for it.
- **SM-C and SM-10 leave Rufino side by side** on separate tracks and part
  1.7 km out, inside the station's 3 km circle, so they are two lines
  ([rufino-yard.md](rufino-yard.md)).
