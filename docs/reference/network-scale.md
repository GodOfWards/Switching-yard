# Network scale: how big Argentina's railway is, as data

Researched 2026-12-26 for #179. These are the facts behind the scope in
[../design/network-scale.md](../design/network-scale.md). The scope's own
estimates and benchmarks are kept there, not here. Statuses are as in
[README.md](README.md).

## How long the network was

**In July 1978, FA had 34,123 route-km in service**, down from 39,779 km in
March 1976 after 5,656 km were closed (World Bank, *Argentina: Second
Railway Project*, 1979, ¶2.03, ¶2.17 and Table 2.1, from FA's own data;
`research/fa-operations/worldbank-1979-second-railway-project.pdf` in the
project files). **Status: Confirmed.** The game is set in 1977 or later
(#66), so this is the network to size for.

| Gauge | Railways | In service, July 1978 | Closed 1976–78 |
|---|---|---|---|
| Broad (1.676 m) | Roca 7,032, Mitre 5,636, **San Martín 4,563**, Sarmiento 3,425 | 20,656 km | 2,598 km |
| Metre (1.000 m) | Belgrano | 10,694 km | 2,714 km |
| Standard (1.435 m) | Urquiza | 2,773 km | 315 km |
| **Total** | | **34,123 km** | **5,656 km** |

- **The game's cars and engines are broad gauge**, so about 40% of the
  network (13,467 km of metre and standard gauge) can't take them. Where
  gauges meet, traffic is transhipped, not run through.
- **Traffic by line** (same table, gross tonnes a year): 7,250 km carried
  over 2 million, 7,079 km 0.8–2 million, 5,141 km 0.4–0.8 million, and
  **14,653 km (43%) under 0.4 million**. On the San Martín: 1,601, 833,
  545 and 1,584 km.
- **The report's ¶2.17** says most lines outside Buenos Aires are single
  track, and "nearly 90% of the track is straight with low gradients".
- **For dating lines to 1977**, the table's closures by railway and the
  report's Map IBRD 13699 (cited in ¶2.03, not in the PDF as read) are a
  source alongside `rail-network-fa-era.md`.

Earlier and later figures, for context:

| Year | Route length | Source | Status |
|---|---|---|---|
| c. 1954–57 (peak) | about 47,000 km | English Wikipedia, "Rail transport in Argentina" | Secondary |
| 1970 | 41,596 km | *Revista Geográfica Digital* (UNNE), 2013, read only through a search summary | Unconfirmed |
| 1980 | 34,113 km | Same | Unconfirmed |
| 1990 | 31,793 km | Same | Unconfirmed |

This is route length. Double track, passing loops, sidings and yards come
on top of it, so the length of track is larger. The report's Table 2.1
gives route only.

## How densely OpenStreetMap draws track

Measured 2026-12-26 on the two extracts the project already holds: Junín's
box (`research/junin/junin-2026-10-08.osm`, 3.5 × 4 km) and Rufino's
(`research/rufino/rufino-2026-12-19.osm`). Track is OSM `railway=rail` or
`disused`. "Running" has no `service` tag. "Yard" is `service=yard`,
`siding` or `spur`. "Kept at 1 m" counts the points left after removing
every point that lies within 1 m of the line through its neighbours
(Douglas–Peucker). The game's own curves would keep a few more points than
that. **Status: Confirmed** for OSM as of those dates.

| Extract | Kind | Track | OSM points | Metres per point | Kept at 1 m | Metres per point kept |
|---|---|---|---|---|---|---|
| Junín | Running | 34.2 km | 100 | 342 | 73 | 469 |
| Junín | Yard | 23.6 km | 268 | 88 | 204 | 116 |
| Rufino | Running | 141.1 km | 291 | 485 | 186 | 758 |
| Rufino | Yard | 9.2 km | 197 | 47 | 122 | 75 |

On the pampas, then, OSM draws open line with a point every 350 to 500 m,
and fewer are needed to keep the shape to a metre. Yards need a point
every 50 to 120 m. Hill and mountain lines (the Andes, the Sierras de
Córdoba) are not measured here and will need more. A national extract
would settle this. The source is the Argentina extract from
download.openstreetmap.fr, which #52 used.

The Map's lines are simplified to 200 m (`tools/rail_network.py`). At that
tolerance the eight lines out of Junín and Rufino (694 km) keep 53
points, about one every 13 km (from `rail-network-junin.geojson` and
`rail-network-rufino.geojson` as written into WORLD DATA).

## What a browser allows

- **A page opened as a file can't `fetch()` other files.** Chrome and
  Firefox give local files an opaque origin, so `fetch` and `XMLHttpRequest`
  to `file://` fail. A classic `<script src>` still loads from a local
  file. A module script (`type="module"`) does not. Sources: MDN, "Reason:
  CORS request not HTTP"; Mozilla bug 1570629. **Status: Secondary.** Not
  checked on Android Chrome, where opening local HTML is itself restricted.
- **iOS Safari caps the total memory of a page's canvases**: 224 MB to
  384 MB, by iOS version and device, in reports from iOS 12 to 15 (WebKit
  bug 190280; PQINA, "Total canvas memory use exceeds the maximum limit").
  Past the cap, drawing stops. The game uses one canvas the size of the
  screen, so this binds only if a version keeps big offscreen canvases,
  for example map tiles drawn ahead. **Status: Secondary**, and newer iOS
  versions may differ.
