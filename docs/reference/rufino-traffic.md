# Rufino: FA-era traffic and trains

Researched 2026-12-14 for the next yard after Junín (#144). Statuses follow [README.md](README.md):
**Confirmed** (primary or official source), **Secondary** (one secondary
source), **Derived** (worked out here, inputs given), **Unconfirmed**
(inference or weak source), **Not found**.

Companion file: [rufino-history.md](rufino-history.md) (same folder,
another thread, same day) covers the depot and workshop, staff, paperwork,
town history and the line graph to Junín. This file doesn't repeat those;
it covers what moved through Rufino.

## The short answer

1. **Rufino was where the Cuyo freight split.** FA's 1984 figures for the
   World Bank show the line from Venado Tuerto to the port of Villa
   Constitución carrying **2.57 million t a year at an average haul of
   785 km**, more than the San Martín main line's 1.0 Mt average. Hauls
   that long can only come from Cuyo through Rufino. So the bigger share of
   the Mendoza traffic seems to have turned off at Rufino for the Paraná
   ports, not gone on to Buenos Aires via Junín. Confirmed for the figures;
   the reading is **Derived**.
2. **The fuel oil for San Lorenzo (about 900,000 t a year in 1977) left the
   main line at Rufino** for Venado Tuerto, Melincué and Santa Teresa.
   **Secondary**, and it settles the open question in
   project files `research/traffic/junin-traffic-fa-era.md`: it did not pass Junín.
3. **Branches in the FA era:** SM-9 to Venado Tuerto open (freight; its
   passenger trains ended March 1977); SM-10 to Huinca Renancó and Monte
   Comán open (freight and *El Sanrafaelino* to 1993); SM-11 to La Carlota
   **not settled** (freight-only line, abandoned now, no closure date).
4. **Passengers:** every Cuyo express stopped or passed here, plus daily
   Retiro–Junín–Rufino trains and the twice-weekly *El Sanrafaelino*,
   which turned off at Rufino. All ended 10 March 1993.
5. **Local industries and the switcher: not found for the FA era.** Today's
   rail-served grain plants are listed below; which engine shunted Rufino
   is unknown.

## 1. The lines out of Rufino in the FA era

| OSM ref | To | FA era | Evidence | Status |
|---|---|---|---|---|
| SM-C east | Junín, Retiro (166 km to Junín) | Open | Main line | Confirmed |
| SM-C west | Laboulaye, Villa Mercedes, Mendoza | Open | Densest freight section in 1977, Mendoza–Rufino over 2 Mt a year (World Bank 1979 ¶2.32) | Confirmed |
| SM-9 | Venado Tuerto, then Mitre track via Melincué and Santa Teresa to Rosario, San Lorenzo and Villa Constitución | **Open for freight throughout.** Passengers until March 1977 | Oil trains Mendoza–San Lorenzo and a Rosario–Mendoza railcar ran this way; freight from Cuyo shows in the 1984 Villa Constitución–Venado Tuerto figures (section 2); used as the La Picasa detour from 1998, so never lifted | Secondary (upgrades "Unknown" in `rail-network-fa-era.md`) |
| SM-10 | Huinca Renancó, Monte Comán (503 km), for San Rafael | **Open** | *El Sanrafaelino* to 1993; **Huinca Renancó was an FA car inspection station (513) in 1988** | Confirmed open in 1988 (MR4-001); Secondary otherwise |
| SM-11 | La Carlota (Rufino end of the Villa María line) | **Not settled** | Freight only from the start. **From 1949 the La Carlota–Villa María half went to the Mitre**, so the San Martín's part was Rufino–La Carlota. Abandoned now. Station stubs on es.wikipedia claim freight Villa María–Rufino under ALL and TAC (templated, unreliable); a search summary seen by the companion thread says its life ended "in the 1960s" (source unknown) | Unconfirmed |

Notes:

- The 1949 transfers come from es.wikipedia *Ferrocarril General San
  Martín*, citing the *Boletín de la Asociación Permanente* of the Pan
  American Railway Congress, vol. 36 (1952), pp. 43–44: Rufino–Venado
  Tuerto (and Junín–Pergamino) to the San Martín, and "el ramal La Carlota
  a Villa María" to the Mitre. Secondary.
- Venado Tuerto itself stayed a **Mitre** station (code 227 in the Mitre's
  1988 list, with Santa Teresa 226, San Lorenzo 219 and Villa Constitución
  213). So a train for the ports changed railway at Venado Tuerto, not at
  Rufino. Whether San Martín locos and crews ran through on Mitre track is
  **not found**.
- **Cuyo–Bahía Blanca traffic did not pass Rufino.** It used Justo Daract–
  Cañada Verde–Huinca Renancó–Darregueira (both sections were World Bank
  track renewals, section 2), joining SM-10 west of Rufino. Derived from
  the map.

## 2. How much moved, and where

### What was found

| Fact | Source | Status |
|---|---|---|
| FA, **1984**, per section (freight t a year, plus "seasonal" t; average freight haul; freight and passenger trains a year): | World Bank 1989, Second Railway Project PCR 7855, Table 12 "Basic Data for Economic Reevaluation, Track Renewal Projects", source FA June 1986 (project files `research/turnaround/sources/worldbank-1989-second-railway-pcr-7855.pdf`, p. 36) | **Confirmed** |
| · **J.C. Paz–Mendoza** (the San Martín main line through Rufino): **1,000,000 t + 110,000 seasonal; 910 km; 3,100 freight and 2,844 passenger trains**; 1.2 million passengers, 640 km average trip | same | Confirmed |
| · **Villa Constitución–Venado Tuerto** (Mitre, the line SM-9 feeds): **2,570,000 t + 320,000 seasonal; 785 km; 5,100 freight trains**; no passengers | same | Confirmed |
| · Huinca Renancó–Darregueira: 1,600,000 t + 173,000; 530 km; 3,120 freight trains | same | Confirmed |
| · Cañada Verde–Justo Daract: 278,000 t + 50,000; 700 km; 600 freight trains | same | Confirmed |
| 1977 main flows: heavy fuel oil **almost 900,000 t a year Mendoza to San Lorenzo (900 km)**; wine over 600,000 t Mendoza/San Juan to Buenos Aires; limestone about 212,000 t Mendoza to Buenos Aires. Densest section over 2 Mt, Mendoza–Rufino | World Bank 1979 SAR ¶2.32 (project files `research/fa-operations/`) | Confirmed |
| Heavy fuel oil was the one petroleum traffic rail still held, as no pipeline could take it; average haul 792 km | World Bank 1979 ¶2.41–2.42 | Confirmed |
| Freight through Venado Tuerto: "petroleros procedentes de Mendoza hacia San Lorenzo vía Melincué y Santa Teresa", grain trains to Villa Constitución, vegetable oil, stone, cattle and general freight from Cuyo and the pampas | es.wikipedia *Estación Venado Tuerto* (cites Guía Peuser 1934 and 1948, Guía Expreso 1956, a rail blog) | Secondary, undated |
| Santa Teresa is the junction for the Peyrano–Santa Teresa–Rosario line, i.e. the way on to Rosario and San Lorenzo | es.wikipedia *Estación Santa Teresa* | Secondary |
| **Pre-FA benchmark, 1941:** two trains a day of 22 tank cars left Anchoris (Mendoza) for San Lorenzo (sometimes Campana), 900 t each; 48 hours on the road; a set was back at Anchoris six days after loading | Timmermann, *Páginas* 17 (43), 2025, p. 15, citing *Revista Mensual BAP*, July 1941 | Secondary (crude oil, not fuel oil; route not stated) |
| 2005, under BAP/ALL: about **15 freight trains a day** at Rufino (grain, stone, coal, oil, wine); Rufino a crew and loco base, a yard of "countless" cars | Plataforma14, "Último tren a La Picasa" | Secondary, post-FA |

### Derived: what this means at Rufino

All **Derived**; inputs in the right column.

| | Figure | Inputs |
|---|---|---|
| Freight trains east of Rufino toward Junín | **about 8 a day**, both directions together (1984) | 3,100 a year on J.C. Paz–Mendoza ÷ 365; an average over the whole line, so the Rufino–Junín stretch may be lighter |
| Freight trains on the Venado Tuerto side | **up to 14 a day** (1984) | 5,100 a year on Villa Constitución–Venado Tuerto ÷ 365. Some come off the Mitre's Río Cuarto and Pergamino lines at Venado Tuerto or Melincué, not from Rufino |
| Share of Cuyo traffic that turned off at Rufino | **more than half, probably** | The Venado Tuerto line's 785 km average haul is twice the 405 km of its own Río Cuarto–Villa Constitución route, so much of its 2.57 Mt came from beyond Rufino; the main line averaged only 1.0 Mt |
| Fuel-oil tank cars through Rufino | **about 43 loaded a day** toward Venado Tuerto, and as many empties back west (1977) | 900,000 t ÷ about 57 t a tank (a 60 m³ tank at fuel-oil density) ÷ 365. Matches the 1941 count of 2 × 22 tanks a day |
| Wine tanks through Rufino | **about 28 loaded a day** toward Junín, and as many empties back (1977) | From the Junín notes; wine went to Buenos Aires |
| Limestone through Rufino | **about 16 loaded a day** toward Junín (1977) | Same |
| Passenger trains | **about 8 a day**, both directions (1984) | 2,844 a year ÷ 365, line average |

**Consequence for the Junín notes:** `junin-traffic-fa-era.md` counted the
fuel oil as "up to 40 a day, only if routed via Junín". It wasn't, and the
1984 split suggests Junín saw less of the Cuyo tonnage than the 2 Mt
density implies. Its wine and limestone rows stand.

## 3. What was exchanged between routes

No FA document describes Rufino's yard work (see the companion file, §4).
This is the traffic picture the flows above support.

| Between | What | Direction | Status |
|---|---|---|---|
| **SM-C west ↔ SM-9** (Mendoza ↔ Venado Tuerto and the ports) | **Fuel oil** for San Lorenzo, loaded east, empties west; other Cuyo freight for Rosario and Villa Constitución. The biggest flow at Rufino | Both | Secondary for the oil; Derived for the rest |
| SM-C west ↔ SM-C east (Mendoza ↔ Junín, Buenos Aires) | Wine in tank cars, limestone, other Cuyo freight; empties back | Both | Confirmed flows; whether they were re-made at Rufino or ran through as blocks is **not found**. About 70% of FA grain moved in block trains (WB 1979) and oil and wine suit blocks, so many trains may only have changed crew or loco |
| SM-10 ↔ SM-C east and SM-9 | Grain from southern Córdoba and north-west Buenos Aires province; possibly wine and fruit from San Rafael | Mostly east | **Unconfirmed.** Huinca Renancó being an inspection station in 1988 shows real freight on SM-10; what it carried is not found. ALL's 2000 San Rafael train carried wine, packaged goods and grain (La Nación, 31 Oct 2000), route not stated |
| SM-11 ↔ SM-C east | Grain from the La Carlota line, if it still ran | East | Unconfirmed (line status unknown) |
| Rufino itself | Grain out; little in | Out | Derived (no FA-era list) |

A tank train switching at Rufino before leaving west for Laboulaye in
December 1961 is the one eyewitness hint (Roizarena 2026, p. 103, in the
companion file).

## 4. Passenger trains through Rufino

| Train | Route | Frequency, era | Status |
|---|---|---|---|
| *El Aconcagua* 565/566 (*El Zonda* before the early 1980s; *El Cuyano* in 1992–93) | Retiro–Junín–**Rufino**–Laboulaye–…–Mendoza–San Juan | Daily, stopping at Rufino | Secondary (`docs/reference/aconcagua.md`) |
| *El Libertador* 561/562 | Retiro–Mendoza, pullman and sleepers | Daily; passed Rufino, stop not found | Secondary |
| *El Sanjuanino* 563/564, *El Cóndor* | Retiro–Mendoza / San Juan; El Cóndor also Mendoza/San Rafael | Not found | Secondary |
| *Sierras Grandes* 567/568 | Retiro–Villa Mercedes–Villa Dolores | Summers, 3 a week | Secondary |
| Unnamed 571/572 | **Retiro–Junín–Rufino**, terminating at Rufino | Daily | Secondary (es.wikipedia FA table, via `aconcagua.md`) |
| ***El Sanrafaelino*** | Retiro–Rufino–**SM-10**–San Rafael | **Twice a week**, to 1993; leaves the main line at Rufino | Secondary (es.wikipedia *Ferrocarril General San Martín*) |
| Rosario–Mendoza railcar | Rosario–Santa Teresa–Melincué–Venado Tuerto–**Rufino**–Mendoza, 5-car Ganz railcars | Up to twice a week each way; **ended March 1977** | Secondary (*Estación Venado Tuerto*) |
| Retiro or Rosario medium-distance trains terminating at Rufino via Venado Tuerto | Often mixed (passengers and freight) | **Ended March 1977**; the December 1981 revival (*Tren Ciudad de Pergamino*) ran only Retiro–Venado Tuerto | Secondary (same) |

- **Last passenger train: 10 March 1993** (es.wikipedia *Estación
  Rufino*; the San Martín article gives 11 March). Secondary.
- So in a game set from 1977, SM-9 has **no passenger trains** (a 1977
  start could see the last ones), SM-10 has *El Sanrafaelino*, and the
  main line has the Cuyo expresses and the Rufino locals.

## 5. Local industries

### FA era: not found

Followed up 2026-12-26 in [rufino-industries.md](rufino-industries.md):
the Minetti flour mill (1916–1996) is the one FA-era plant found.

No FA-era list of Rufino's rail customers turned up. Rufino sits in the
grain belt of General López department (Santa Fe) and the 1891 Villa María
line was built as a grain feeder (es.wikipedia *Ferrocarril Villa María a
Rufino*). A grain station role is safe; named plants are not.

### Today (OpenStreetMap, read 2026-12-14): Secondary, modern

Read from the OSM Santa Fe extract (download.openstreetmap.fr, ©
OpenStreetMap contributors, ODbL), features within about 80 m of a track
and 1.5 km of the station:

| Plant | Where | Rail | Status |
|---|---|---|---|
| **ACA** (Asociación de Cooperativas Argentinas), 55,000 t; bought the former Kiñewen plant in 2013 | 0.3 km, by the station | **Own siding, in use by 2021** (TAC loco entered it, Oct 2021); hoppers derailed shunting there in 2023 | Secondary (ACA publication; Crónica Ferroviaria) |
| **Unión Mercantil La Cesira S.A.**, grain store, with a row of silos | 0.4 km, beside the yard tracks | Beside the yard | Secondary (OSM) |
| **Cargill** silos | 1.0 km, beside the yard | Beside the yard | Secondary (OSM) |
| **AGD** (Aceitera General Deheza), a row of about 12 silos | 1.2 km, at the end of the yard | Beside the yard | Secondary (OSM) |
| Four storage tanks on a San Martín spur | 0.6 km | Spur | OSM, unnamed; possibly the loco fuelling point (ALL reopened a "taller de locomotoras, vagones y estación de servicio" here in 2005, notife). OSM tags them LPG (`content=glp`), which argues against diesel: not settled, see [rufino-industries.md](rufino-industries.md) §3 |
| Litoral Gas LPG plant; La Serenísima dairy tanks; Cooperativa Eléctrica | 1–2 km | Not rail-served in OSM | OSM |
| Stone unloading siding (600 m off the main line) | Opened February 2023 | Siding | Secondary (Crónica Ferroviaria, 20 Mar 2023) |

These firms are mostly post-FA in this form (Cargill and AGD existed in the
1970s, but their Rufino plants are not dated). For the game: **grain
elevators beside the yard, loading outbound in season**, is the defensible
FA-era picture. **Derived.**

## 6. The switcher

**Not found** (followed up 2026-12-26 in [rufino-industries.md](rufino-industries.md), still not found). What there is:

- Rufino had a steam locomotive shop and depot from 1890 until **1979**,
  then nothing locomotive-related is recorded until ALL reopened a shop in
  2005 (notife 2005; details in the companion file). The 1979 closure fits
  FA's plan to take steam out of the yards by 1982. Secondary.
- It was an FA **car inspection station (509)** in 1988, so cars were
  examined in formation there, as at Junín. Confirmed (MR4-001, May 1988).
- The San Martín's diesel depots named in the 1970s were Retiro, Villa
  Mercedes and Mendoza, not Rufino (Sagastume 2021, note 63). Secondary.
- Options by date, from `docs/reference/locomotives.md`: a steam shunter to
  about 1980; one of the 12 Cockerill *locotractores* the San Martín got in
  1980–81 (none placed anywhere known); or an **ALCO RSD-35**, the San
  Martín's branch loco. A forum post (seen only in a search summary, in the
  companion file) has an RSD-35 taking a train on from Rufino to San Rafael
  in 1984, so RSD-35s worked SM-10 out of Rufino. **Unconfirmed**, but the
  game's yard engine choice (RSD-35) fits Rufino as well as Junín.

## Not found

- Any FA working timetable or freight train list for the San Martín.
- The split of the 2 Mt Mendoza–Rufino density by direction or by
  destination (Buenos Aires vs the ports). The 1984 section figures are
  the nearest.
- What SM-10 and SM-11 carried, and when SM-11 closed.
- Whether San Martín crews and locos ran through Venado Tuerto onto Mitre
  track.
- FA-era grain plants at Rufino.

## Leads not followed

- The World Bank 1979 SAR may hold the 1977 versions of the track-renewal
  section data (only the 1984 PCR table was read).
- *De la carreta al brillante*, vol. 1 (Rufino history, Scribd): didn't
  load.
- Chamber of Deputies bill 2607-D-2020 (about Rufino's railway; found in a
  search): `www4.hcdn.gob.ar` is blocked from this session.
- MAGyP's lists of grain stores by rail access (used for Junín) have moved;
  the General López rows were not found.
- `arielsbecker/codigos-ramales` on GitHub (FA 1985 branch list), already
  noted in `rail-network-fa-era.md`, would settle SM-11.

## Sources

- World Bank (1989), *Project Completion Report, Argentina Second Railway
  Project (Loan 1677-AR)*, Report 7855, Table 12. Project files
  project files `research/turnaround/sources/`.
- World Bank (1979), *Staff Appraisal Report, Argentina Second Railway
  Project*, Report 2155b-AR, ¶2.32, 2.41–2.42, 3.06. Project files
  project files `research/fa-operations/`.
- FA, Instrucción Técnica MR4-001 No. 6 (May 1988), Annex 8 (CNRT copy).
  Project files `research/junin-yard/`.
- E. A. Timmermann (2025), "El transporte de petróleo en Mendoza: ¿un
  problema o una solución? (1930-1943)", *Páginas* 17 (43), UNR,
  doi 10.35305/rp.v17i43.922.
- es.wikipedia, read 2026-12-14: *Ferrocarril General San Martín*,
  *Estación Rufino*, *Estación Venado Tuerto*, *Estación Santa Teresa*,
  *Estación Melincué*, *Ferrocarril Villa María a Rufino*, *Ramal
  ferroviario Villa María-Rufino*, *Ramal ferroviario Rufino-Monte Comán*,
  *Estación Huinca Renancó*, stations La Carlota, Assunta, La Cesira,
  Laguna del Monte.
- en.wikipedia: *Santa Fe and Córdoba Great Southern Railway*.
- Plataforma14, "Último tren a La Picasa" (2005 trip report).
- Crónica Ferroviaria (blog), "Estación Rufino" label: turntable restored
  2020; stone siding 2023; ACA siding derailment 2023.
- ACA, publication COOP/4132, acacoop.com.ar (Rufino plant); notife.com, 11 May 2005
  (workshop reopening).
- La Nación, 31 Oct 2000 (San Rafael freight); El Ciudadano, 29 Nov 2018
  (Rufino–Santa Teresa renewal).
- OpenStreetMap contributors (ODbL), Santa Fe extract from
  download.openstreetmap.fr, 2026-12-14.
