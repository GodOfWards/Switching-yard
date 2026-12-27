# Rail network: the next ring beyond Junín and Rufino

Researched 2026-12-26 for #52 (roadmap R3), to feed the country Map
(#179, stage 1 in [../design/network-scale.md](../design/network-scale.md)).
This is a case file: how to date a line anywhere on the network, FA's
branch codes and the closure waves are general and live in
[fa-line-dating.md](fa-line-dating.md). The lines out of the two yards are
in [rail-network-junin.md](rail-network-junin.md),
[rail-network-rufino.md](rail-network-rufino.md),
[rail-network-fa-era.md](rail-network-fa-era.md) and
[rufino-history.md](rufino-history.md); this file starts where they stop.

Statuses as in [README.md](README.md); tags (sourced, analogue, invented)
as in [fa-line-dating.md](fa-line-dating.md).

## What "the next ring" is here

The game's graph today is every line out of Junín and out of Rufino to its
next junction. Its far ends are five junctions: **Chacabuco** and
**Arribeños** (Junín's lines), **Laboulaye**, **Empalme Venado Tuerto**
and **Huinca Renancó** (Rufino's). SM-11, drawn closed, ends 8 km past
Viamonte in OSM; the line ran to **La Carlota**. The next ring is every
line out of those junctions, other than the way back, to its own next
junction. Same rules as the first ring: a line closed by the game's
years doesn't make a junction (Tom, 2026-12-14, #142, in
[rail-network-junin.md](rail-network-junin.md)), though it is still
drawn, dashed, as SM-11 is on Rufino's Map (Tom, 2026-12-14); and a walk
passes another railway's line only where it crosses (Tom, 2026-12-19,
#144, in [rail-network-rufino.md](rail-network-rufino.md)).

![The next ring](rail-network-next-ring.png)

## The lines

Lengths are OSM track from the edge of the start junction's 3 km circle
to the next junction, so a few km short of station to station. The
geometry and these figures are in
[rail-network-next-ring.geojson](rail-network-next-ring.geojson).

| Line (OSM `ref`, FA's 1985 code) | From – to | Length | Track today | Stations on it (OSM) | In 1977 | Evidence | Status | Tag |
|---|---|---|---|---|---|---|---|---|
| SM-B, *SM (B) Pilar–Junín* | Chacabuco – **Rawson** (SM-4) | 33.9 km | In use | Cucha Cucha, San Patricio | **Open** | The BAP main line; the *Aconcagua* (*El Cuyano* from 1992) to March 1993 ([aconcagua.md](aconcagua.md)); FA inspection stations either side in 1988 (Junín, and Mercedes beyond Rawson). For this segment that is an inference: it is the only line between them | Secondary | sourced |
| SM-6, *Chacabuco–Mayor J. Orellano* | Chacabuco – **Mayor J. Orellano**, a dead end once SM-8 closed | 149.7 km | 66.8 km in use, 82.9 disused | Coliqueo, Gregorio Villafañe, Irala, Morse, Baigorrita, Bermúdez, Triunvirato, El Dorado, Günther | Probably open | A diversion for *El Cuyano* ([rail-network-fa-era.md](rail-network-fa-era.md)). The San Martín closed only 62 km from March 1976 to July 1978 (World Bank 1979, Table 2.1), so likely open then | Unconfirmed | analogue |
| SM-4, *Rawson–Arribeños* | Arribeños – **Rawson** (SM-B) | 129.5 km | Disused | Ham, Ascensión, La Angelita, Sol de Mayo, Los Indios, Inés Indart, Coronel Isleño, Monroe, Ingeniero Silveyra | **Open** | Trains until 10 March 1993 (endesvio, Inés Indart); the San Martín's 62 km of closures to July 1978 agree (analogue) | Secondary | sourced |
| SM-7, *Saforcada–Santa Isabel* | Arribeños – **Santa Isabel** (GM-46) | 46.5 km | In use | Teodelina, Villa Cañás | **Open** | Joined to GM-46 in 1954 as a through route to Rosario; freight today | Secondary | sourced |
| SM-C, *SM (C) Junín–Villa Mercedes* | Laboulaye – **Vicuña Mackenna** (SM-15) | 93.8 km | In use | Guardia Vieja, Curapaligüe, Riobamba, Gavilán, General Levalle, La Cautiva, General Soler | **Open** | Main line; Mendoza–Rufino the densest freight section of 1977 (World Bank 1979 ¶2.32) | Confirmed | sourced |
| SM-12, *Laboulaye–Sampacho* | Laboulaye – **Sampacho** (SM-15, SM-16, SM-17) | 177.5 km (183 km by es.wikipedia) | Disused; Laboulaye–El Rastreador reopened by Trenes Argentinos Cargas in 2021 | Fray Cayetano Rodríguez, Ruiz Díaz de Guzmán, Pacheco de Melo, El Rastreador, Huanchillas, Pavín, Monte de los Gauchos, Adelia María, Punta del Agua, Carolina, San Basilio, Malena, Los Jagüeles | Probably open | Opened 11 July 1929 (BAP); "abandoned by the private operator ALL", so it was in the 1990s concession. The San Martín closed only 62 km to July 1978, so likely open then. No closure found | Unconfirmed | analogue |
| SM-13, *Laboulaye–Villa Valeria* | Laboulaye – **Villa Valeria**, a dead end. OSM's track stops 7 km short of Jovita | 71.9 km in OSM; the line was 176 km | Disused; the rest not mapped | Salguero, Melo, Serrano, San Joaquín (OSM); Jovita, Mattaldi, Nicolás Bruzone, Del Campillo, De La Serna, Villa Valeria beyond (es.wikipedia) | **Open** | Stations opened 1905; the line was "desafectado por el gobierno de Carlos Menem" (es.wikipedia *Estación Jovita*, *Estación Del Campillo*), so closed 1989–99; the San Martín's 62 km of closures to July 1978 agree (analogue) | Secondary | sourced |
| GM-13, *Villa Constitución–Venado Tuerto–Río Cuarto* | Empalme Venado Tuerto – **Melincué** (GM-10, GM-46) | 52.8 km | In use | Venado Tuerto, Carmen, Elortondo | **Open** | Confirmed open in 1984–88: 2.57 Mt a year from Venado Tuerto to Villa Constitución in 1984 ([rufino-traffic.md](rufino-traffic.md)), and Venado Tuerto an FA (Mitre) inspection station in 1988. 1977 is read back from those | Secondary | sourced |
| GM-13, the same | Empalme Venado Tuerto – **Río Cuarto** (GM-4, GM-39) | 228.6 km | In use | Maggiolo, Arias, Alejo Ledesma, Benjamín Gould, Canals, San Severo, Olmos, La Carlota, Los Cisnes, Alejandro, Las Acequias, San Ambrosio, La Gilda | **Open** | In use today; both ends FA (Mitre) inspection stations in 1988 (Venado Tuerto 227, Río Cuarto 242). Opened 1891 to La Carlota and 1902 to Río Cuarto (en.wikipedia) | Secondary | analogue |
| SM-10, *Rufino–H. Renancó–Monte Comán* | Huinca Renancó – **Cañada Verde** (SM-14) | 17.9 km | In use | Nazca | **Open** | *El Sanrafaelino* to 1993 ([rufino-traffic.md](rufino-traffic.md)). Huinca Renancó was an FA inspection station in 1988, but as a junction station it can't tell SM-10 from S-17 | Secondary | sourced |
| S-17, *Darregueira–Huinca Renancó* | Huinca Renancó – **Realicó** (S-7) | 22.9 km | In use | Watt | Probably open | Concessioned whole to FEPSA for freight (1991) and in use; passengers Realicó–Catriló until 2015; Realicó an FA (Sarmiento) inspection station in 1988 | Secondary | analogue |

**Closed by 1977, met at the ring's junctions** (drawn red and dotted on
the map, in the GeoJSON as `fa_1977: closed`):

| Line | Where | Closed | Source | Status |
|---|---|---|---|---|
| SM-8 Alberdi–Mayor J. Orellano–H. Bouchard | Leaves SM-6 at Orellano | 1976, from a town history, perhaps only the end of passenger trains; locals at Emilio V. Bunge recall passenger trains into the 1980s; **conflicts with the World Bank's 62 km for the whole San Martín** to July 1978. Not settled (#208) | [rail-network-fa-era.md](rail-network-fa-era.md), SM-8 | Unconfirmed |
| GM-44 Carmen–Guatimozín | Leaves GM-13 at Carmen; 27.4 km disused in OSM | 1977, "desactivado del servicio de pasajeros y de cargas" | Guatimozín local history site | Secondary |
| G-6 Pergamino–Vedia (metre gauge) | Crosses SM-7 near Arribeños | 28 Oct 1961 | [rail-network-fa-era.md](rail-network-fa-era.md) | Secondary |

## What it means for the graph

- **Carmen is not a junction in 1977.** GM-44 closed that year, so GM-13
  runs from Empalme Venado Tuerto to Melincué in one line, with Carmen a
  station.
- **SM-6 ends at Mayor J. Orellano**, its own end in FA's code list, as
  long as SM-8 beyond it had closed in 1976. That date conflicts with the
  World Bank's San Martín total (above). If SM-8 proves open in 1977,
  Orellano is a junction and SM-8 joins the ring, and **Juan Bautista
  Alberdi becomes a junction on SM-C** too: Tom's 2026-12-14 call (#142)
  runs SM-C straight from Junín to Rufino because SM-8 had closed, so that
  would be his to revisit. Filed as #208.
- **La Carlota is a junction only if SM-11 was open.** It isn't settled
  ([rufino-history.md](rufino-history.md)); the game draws SM-11 closed,
  so GM-13 runs from Empalme Venado Tuerto to Río Cuarto in one line. If
  SM-11 proves open, it splits there: 125.5 km and 102.0 km.
- **SM-13's last 104 km aren't in OSM.** The track mapped ends 7 km short
  of Jovita; the line ran on to Villa Valeria and was open until the
  1990s. Drawing it means working backwards from old aerials and maps, as
  Tom's method says; until then that end would be **invented** geometry.
- **Railways change at the junctions.** At Empalme Venado Tuerto the San
  Martín's SM-9 meets the Mitre's GM-13; at Huinca Renancó the San
  Martín's SM-10 meets the Sarmiento's S-17; at Santa Isabel SM-7 meets
  the Mitre's GM-46. All are broad gauge (OSM `gauge=1676`), so the
  game's stock can run through.
- **Four lines here were open or probably open in 1977 but are disused
  now** (SM-4, SM-6's western half, SM-12, SM-13), so a map drawn from today's in-use track
  alone would miss them. That is why the 2026-10-08 rule counts disused
  track.

## FA inspection stations in and next to the ring (1988)

From MR4-001 (May 1988), Annex 8: the stations where FA inspected freight
cars, by railway. A station listed here was working freight in 1988:
**Confirmed** for 1988, analogue for 1977. At a junction it doesn't say
which line the freight came by.

| Railway | Stations in or next to the ring |
|---|---|
| San Martín | Mercedes (507), Junín (508), Rufino (509), Laboulaye (511, printed "Laboulage"), Huinca Renancó (513), Villa Mercedes (514) |
| Mitre | Pergamino (204), Villa Constitución (213), Santa Teresa (226), Venado Tuerto (227), Villa María "G" (241), Río Cuarto (242) |
| Sarmiento | Realicó (120), Lincoln (116), General Pico (134) |

## Beyond the ring

The junctions where this ring stops, and what leaves them, for the next
step out. From OSM and the 1985 code list; **not dated**.

| Junction | Lines onward (1985 code) |
|---|---|
| Rawson | SM-B on to Mercedes (58 km) and Pilar |
| Santa Isabel | GM-46 Peyrano–Wheelwright–Rastreador Fournier |
| Melincué | GM-13 east to Santa Teresa and Villa Constitución; GM-10 Casilda–Melincué; GM-46; GM-31 Pergamino–Wheelwright–Melincué (partly abandoned in OSM) |
| Río Cuarto | GM-4 Villa María–Río Cuarto–Km 136; GM-39 Río Cuarto–Río Tercero |
| Vicuña Mackenna | SM-C on to Justo Daract and Villa Mercedes; SM-15 Vicuña Mackenna–Sampacho |
| Sampacho | SM-15, SM-16 Sampacho–Achiras, SM-17 Km 136–Sampacho–Villa Mercedes |
| Cañada Verde | SM-14 Cañada Verde–Justo Daract; SM-10 on to Monte Comán |
| Realicó | S-7 Bragado–Lincoln–Realicó (east) and on to Chamaicó and Bowen (west, partly closed 1977); S-17 on to General Pico and Darregueira |

## Not found

- **SM-11's closure** (Rufino–La Carlota): still open as in
  [rufino-history.md](rufino-history.md). FA's 1985 list still gives it a
  code, which proves nothing (see [fa-line-dating.md](fa-line-dating.md)).
- **SM-8's real closing date**, against the World Bank's 62 km for the
  San Martín: searched 2026-12-27 (#208), not settled
  ([rail-network-fa-era.md](rail-network-fa-era.md), SM-8).
- **SM-12's and SM-6's last trains.** The book by María Julia García and
  Roberto Tarditi, *Historia de Adelia María y del ramal ferroviario
  Laboulaye-Sampacho 1925-1935* (reissued 2020), covers SM-12's start
  only, by its title.
- **Track lifted before OSM mapped it**, beyond SM-13: not checked against
  old aerials here.

## Method

Done 2026-12-26 with the Argentina extract from download.openstreetmap.fr
(492 MB, © OpenStreetMap contributors, ODbL) and `tools/rail_network.py`:

1. `extract`, with the box moved to centre on 62.4° W, 34.1° S and
   widened to 3.4° by 2.4° either side (set in a driver script, not in the
   tool).
2. `walk` from each ring junction in turn: Chacabuco, Arribeños,
   Laboulaye, Empalme Venado Tuerto (the end of Rufino's SM-9 walk),
   Huinca Renancó and La Carlota, then from Santa Isabel, Rawson, Realicó,
   Melincué, Carmen and Mayor J. Orellano to check each line from its
   other end. `OWN_PREFIX` was set to the railway of the junction (`GM-`
   at Venado Tuerto and La Carlota). Each walk also returns the line back
   to Junín or Rufino, which is left out.
3. Two walks needed reading by hand, both noted above:
   - **From Arribeños, SM-7 ran on along GM-46 to Melincué** (118.2 km).
     SM-7 ends at Santa Isabel on the Mitre's through line, and the
     tool's crossing test reads a line ending on another railway's through
     line as a crossing. The walk from Santa Isabel gives 46.5 km. Filed
     as #202.
   - **SM-B between Chacabuco and Rawson is double track**: the walk from
     Rawson came back along the other track via Membrillar (65.0 km). The
     walk from Chacabuco gives 33.9 km, which is taken.
4. Each line was matched to FA's 1985 code by its end stations
   ([fa-line-dating.md](fa-line-dating.md)) and dated from the sources
   below.

## Sources

Read 2026-12-26 unless said.

- OpenStreetMap, Argentina extract (above).
- `lista-ramales-FFAA-1985.txt`, `arielsbecker/codigos-ramales` on GitHub.
- Ferrocarriles Argentinos, *Instrucción Técnica MR4-001*, May 1988,
  Annex 8 (project files `research/junin-yard/`).
- es.wikipedia.org: *Ramal ferroviario Laboulaye-Sampacho*, *Ramal
  ferroviario Laboulaye-Villa Valeria*, *Ramal ferroviario Villa
  María-Rufino*, *Ramal ferroviario Huinca Renancó-General Pico-Catriló-
  Darregueira*; *Estación Jovita*, *Estación Del Campillo*, *Estación
  Adelia María*, *Estación Huanchilla*, *Estación Viamonte*.
- en.wikipedia.org: *Santa Fe and Córdoba Great Southern Railway* (seen
  through a search summary).
- sites.google.com/view/guatimozin, *Ferrocarril a Guatimozín*.
- Earlier files: [rail-network-fa-era.md](rail-network-fa-era.md)
  (2026-11-23), [rufino-traffic.md](rufino-traffic.md) and
  [rufino-history.md](rufino-history.md) (2026-12).
