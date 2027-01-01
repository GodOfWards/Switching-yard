# Rail network around Palmira

Researched 2026-12-31 from OpenStreetMap (#353), for the Map's outermost
step at Palmira, as Junín's and Rufino's were:
[rail-network-junin.md](rail-network-junin.md) has the method and Tom's
calls on what counts as a line, and
[rail-network-rufino.md](rail-network-rufino.md) the second yard's case.
The yard is in [palmira-yard.md](palmira-yard.md) (section 1 lists the
lines meeting there); what moved over them is in
[palmira-traffic.md](palmira-traffic.md). Neither is repeated here.
`tools/rail_network.py --yard palmira game` writes the lines, simplified to
200 m, into Palmira's entry in WORLD DATA as `NETWORK_LINES`.

Statuses follow [README.md](README.md). Tags as in
[palmira-yard.md](palmira-yard.md): **sourced**, **analogue**,
**invented**, **n/a** (today only).

## Decided (Tom)

- **2026-12-30, #336: the Map's outermost step at Palmira is the lines out
  of it to their next junction, as at Rufino**: SM-D west to Fray Luis
  Beltrán (where SM-28 leaves) and east to José Néstor Lencinas (where
  SM-21 joins), SM-28 on to Espejo, SM-26 round its loop, SM-27 to Tres
  Porteñas.
- **2026-12-30, #336: SM-26 and SM-27 are taken as open** in the game's
  years until #245 dates them, though OSM has both lifted
  ([../decisions.md](../decisions.md)).

## The lines out of Palmira

![Lines out of Palmira](rail-network-palmira.png)

| Line (OSM `ref`, `name`) | Out of Palmira | To | Length | Track today | Stations on it (OSM) | Status | Tag |
|---|---|---|---|---|---|---|---|
| SM-D, FC San Martín | East, towards La Paz and Buenos Aires; two tracks to Alto Verde | **José Néstor Lencinas**, where SM-21 from Monte Comán and San Rafael joins | 53.2 km | In use | Libertador General San Martín, Ingeniero Giagnoni, Alto Verde, Santa Rosa, José Néstor Lencinas | Secondary | sourced: SM-21 was open in 1985, when the Malargüe crude came up it ([palmira-traffic.md](palmira-traffic.md), section 3) |
| SM-D, FC San Martín | West, towards Mendoza; two tracks | **Fray Luis Beltrán**, where SM-28 leaves | 6.0 km | In use | Barcala, Fray Luis Beltrán | Secondary | sourced |
| SM-28, FC San Martín | From Fray Luis Beltrán, north-west | **Espejo**, on the San Juan line (SM-E) | 26.1 km beyond Fray Luis Beltrán | In use | Pedregal, Rodeo de la Cruz, Buena Nueva, Lagunita, Espejo | Secondary | sourced: San Juan's traffic reached Palmira by it in 1970 ([palmira-yard.md](palmira-yard.md), section 1) |
| SM-26, FC San Martín (*Circuito Rivadavia*) | South from the east throat | Round by Rivadavia, back onto SM-D **2 km past Alto Verde** | 41.6 km | Lifted: 182 m abandoned, the rest razed | Jorge Newbery, Rodríguez Peña, Medrano, Los Árboles, Andrade, Rivadavia, Philipps | Secondary for the route; open in the game's years by Tom's call (above) | sourced for the route; open is Tom's call until #245 |
| SM-27, FC San Martín | North-east, leaving the main 2.2 km east of the station | **Tres Porteñas**, where it ends | 23.4 km | Lifted (abandoned) | Gurruchaga, Chapanay, Tres Porteñas | Secondary for the route; open by Tom's call (above) | sourced for the route; open is Tom's call until #245 |

Source: the OpenStreetMap extract of Mendoza province from
download.openstreetmap.fr, data as of 2026-12-31 00:47 UTC (© OpenStreetMap
contributors, ODbL). The lines' geometry and these figures are in
[rail-network-palmira.geojson](rail-network-palmira.geojson). Lengths are
OSM track from the edge of Palmira's 3 km circle, as at the other yards.

Notes on the table:

- **SM-26's loop is 68 km round.** OSM's razed route runs 41.6 km from
  Palmira to where it meets SM-D east of Alto Verde, by a wye (both legs
  in OSM); back to Palmira along SM-D is about 23 km more, which matches
  the 68 km es.wikipedia gives for the *Circuito Rivadavia*
  ([palmira-yard.md](palmira-yard.md), section 1). Secondary. The walk
  takes the wye's east leg; which leg trains used is not found, and the
  Map draws only where the line ends.
- **SM-26's label reads "2 km from Alto Verde"**, the tool's naming for an
  end with no station within 1 km, as Rufino's "7 km from Venado Tuerto".
  Alto Verde is a halt on SM-D, so the end is on the main line.
- **SM-28 is drawn from Palmira by way of SM-D**: the game draws every
  line from the yard's station, so its points run along SM-D's 9 km to
  Fray Luis Beltrán, then up SM-28. Its length in the table is SM-28's own.
- **SM-D east isn't cut at Alto Verde**, where SM-26 comes back: a line
  closed by the game's years doesn't make a junction (Tom, 2026-12-14,
  #142), and SM-26, taken as open, is Palmira's own loop rather than
  another line out; the design puts SM-D's end at Lencinas (#336).
- **Two tracks.** OSM draws SM-D as two tracks from about Coquimbito,
  20 km west, to Alto Verde, 23 km east. Whether it was double in the FA
  era is in [palmira-yard.md](palmira-yard.md) (Unconfirmed but likely);
  the Map draws one line either way.
- **Lifted lines that don't end a line.** Three lifted San Martín tracks
  leave the lines above in OSM: **SM-43**, 6 km south from Fray Luis
  Beltrán itself (abandoned); **SM-44**, 2 km west off SM-28 by Rodeo de
  la Cruz (abandoned); and an unnamed razed track of 3 km off SM-28 near
  the same place. Lifted track isn't a line (Tom, 2026-10-08, in
  [rail-network-junin.md](rail-network-junin.md)) unless a yard takes it
  as open, so they make no junction and aren't drawn. Whether any was
  open in 1977 is #245's to find; if one was, SM-28 would end earlier.
  Further off are SM-29 and SM-30 south of Mendoza, and the Belgrano's
  metre-gauge lines (A-10, A-12), which the game's broad-gauge cars can't
  use.
- **No neighbours.** Junín and Rufino are over 600 km east, and no line out
  of Palmira ends at either, so Palmira's Map draws no other yard's lines
  and theirs don't draw Palmira's (below).

## How the walk was made

`tools/rail_network.py` as for Junín
([rail-network-junin.md](rail-network-junin.md), Method), with what
Palmira needed:

1. **`extract`** also keeps the lines a yard takes as open though OSM has
   them lifted (`railway=abandoned`, or a `razed:railway` or
   `abandoned:railway` tag): for Palmira, SM-26 and SM-27 (`open` in
   `STARTS`). They are counted as abandoned track (`abandoned_km` in the
   geojson) and dashed in the picture.
2. **`walk` follows Palmira's lines by their `ref`** to the stops the
   design names (Fray Luis Beltrán, José Néstor Lencinas, Espejo: `stops`
   in `STARTS`), instead of judging each junction from the track. The
   junction walk used at Junín and Rufino stopped early here, at Fray Luis
   Beltrán without telling a junction and at Alto Verde: OSM draws SM-28
   joining among Fray Luis Beltrán's loops (passing tracks with no
   `service` tag), and the double track carries the walk round through
   Palmira and out by the other track, so every branch near the yard looks
   like the way back. Where the line divides the follow takes the branch
   reaching furthest from Palmira. Junín's and Rufino's walks are
   unchanged (their regenerated `NEIGHBOUR_LINES` match).
3. **SM-28 is followed on** from Fray Luis Beltrán (`onward`), from its
   track nearest the stop where SM-D ends.
4. **Neighbours are yards a line joins.** `neighbours` now writes another
   yard's lines into a yard's Map only when a line of one ends at the
   other's station, as SM-C joins Junín and Rufino. Without that rule
   Palmira's lines would stretch Junín's and Rufino's maps 600 km west.
   An implementation choice, retunable: the design says the other yards'
   lines are drawn ([../design/view.md](../design/view.md)), written when
   there were two.
5. **Palmira's frame** is `tools/palmira_east.py`'s, whose game origin is
   the south main abreast of the station, frame y −8.70 m (the tool prints
   it); `STARTS` names it as `offset`, since that tool works it out as it
   runs.

```
python3 tools/rail_network.py --yard palmira extract mendoza-latest.osm.pbf palmira.json
python3 tools/rail_network.py --yard palmira walk palmira.json out/
python3 tools/rail_network.py --yard palmira game docs/reference/rail-network-palmira.geojson
python3 tools/rail_network.py neighbours
```
