# Dating FA-era lines: general practice

Researched 2026-12-26 for #52 (roadmap R3). This file holds what applies
to any line on the network: FA's own branch codes, when lines closed, how
to tell whether a line was open in the game's years, and the states a
line could be in. Each area's lines go in their own file; the first cases
are [rail-network-fa-era.md](rail-network-fa-era.md) (round Junín),
[rufino-history.md](rufino-history.md) (Rufino's lines) and
[rail-network-next-ring.md](rail-network-next-ring.md) (the ring beyond
both).

Statuses follow [README.md](README.md) (Confirmed, Secondary, Unconfirmed,
Assumed). Each row also carries a **tag** for how the game may use it, as
in [fa-country-industries.md](fa-country-industries.md): **sourced** (a
source states it for the place and the era), **analogue** (stated for
another place, line or era, or general practice applied to the case),
**invented** (nothing found; the game chooses, and says so).

Tom's calls this rests on are in [../decisions.md](../decisions.md):
"active" means OSM `rail` plus `disused` (2026-10-08, #52), the game is
set in 1977 or later with no exact year (2026-10-08, #66), and the
research method of 2026-12-26 (being recorded by #193). None of them came
from this file's facts.

## FA's branch codes

| What | Value | Source | Status | Tag |
|---|---|---|---|---|
| Each railway's lines carry a letter prefix: S (Sarmiento), R (Roca), SM (San Martín), GM (Mitre), U (Urquiza), and the Belgrano's own letters (CC, F, G, M, P…) | 1985 list | `lista-ramales-FFAA-1985.txt` | Secondary | sourced |
| **Main-line sections are lettered**, branches numbered: SM (A) Retiro–Pilar, **SM (B) Pilar–Junín**, **SM (C) Junín–Villa Mercedes**, SM (D) Villa Mercedes–San Luis–Mendoza, SM (E) Mendoza–San Juan; GM-1 (A) to (G) for the Mitre's Rosario main line | Same | Same | Secondary | sourced |
| **OSM's `ref` tags follow these codes**: SM-B is SM (B), SM-9 is SM-9. So OSM refs can serve as the stable line ids that [../design/network-scale.md](../design/network-scale.md) asks for | Comparison of the list with OSM, 2026-12-26 | This research | Confirmed for the lines compared (every line in the next ring) | sourced |
| **The codes follow FA's own split of lines between railways**, not today's operators: SM-9 Rufino–Emp. Venado Tuerto and SM-5 Junín–Rojas–Km 7 are San Martín codes on lines OSM names "FC Mitre" (the 1949 transfer); Villa María–Rufino is split into **SM-11 Rufino–La Carlota** and **GM-72 Villa María–La Carlota** (the La Carlota–Villa María half went to the Mitre in 1949) | Same | Same; [rufino-traffic.md](rufino-traffic.md) for 1949 | Secondary | sourced |
| **A code is an id, not evidence that the line was open.** The list also names lines never built ("S-28 Estela–Guatraché no construido", "S-32 Macachín–Alpachiri no construido") | Same | Same | Secondary | sourced |
| "SM-41 Colonia Alvear O.–Bowen (ant. S7)" can be read two ways: an old code kept for a stub of S-7 lifted after Chamaicó–Bowen closed in 1977, or the stub re-coded to the San Martín because that closure left it joined only at Colonia Alvear, and kept in use. Neither reading is sourced | Same | This research | Unconfirmed | n/a |
| Some numbers are blank and a few entries carry question marks: the list is a transcription with gaps | Same | Same | Secondary | n/a |

**Source:** the file `lista-ramales-FFAA-1985.txt` in the public
repository `arielsbecker/codigos-ramales` on GitHub, read 2026-12-26. The
repository doesn't say where the list was copied from; its README describes
a spreadsheet digitised from EFEA's (later FA's) 1964 station-code manual,
kept as a PDF on Dropbox (not opened). The 1985 date comes from the file's
name, and a forum post seen in 2026-11 says FA's 1985 rules coded branches
this way ([rail-network-fa-era.md](rail-network-fa-era.md)). Secondary
until the rules or a printed list are found.

## When lines closed

| When | What closed | Source | Status | Tag |
|---|---|---|---|---|
| 1961 (Frondizi, Plan Larkin) | About 4,000 km of lines, branches and installations decided for removal | es.wikipedia *Ferrocarril General San Martín* | Secondary | sourced |
| March 1976 to July 1978 | **5,656 km closed** (66% planned for removal too), route-km 39,779 to 34,123; **374 stations on other lines closed**; intercity passenger train-km cut 45% | World Bank 1979, *Second Railway Project*, ¶2.03 | Confirmed | sourced |
| The same, by railway | **Roca 1,531 km, Mitre 600, Sarmiento 405, San Martín 62** (broad gauge 2,598); Belgrano 2,714 (metre); Urquiza 315 (standard). So the San Martín closed almost nothing before July 1978 | World Bank 1979, Table 2.1 *Route and Track Data*, FA data as of July 1978 | Confirmed | sourced for each railway; **analogue** for any one line |
| 1977–1982, as planned in 1978 | 5,000 km in 1977, 856 km in 1978, 3,644 km in 1979, then 1,500, 500 and 500: **12,000 km** in all. FA had studied 21,430 km by the end of 1978 and recommended 9,159 km for closure | World Bank 1979, ¶2.05 | Confirmed (as a plan) | sourced |
| What was done, counted from 1976 | **9,776 km by the end of 1979, 10,218 by 1980, 10,405 by 1981**, then no more; the further studies were never made. So about 4,100 km more closed between July 1978 and the end of 1979: **open in July 1978 doesn't mean open through the whole game era** | World Bank 1989, *Second Railway Project PCR*, ¶4.04 and Table 6 | Confirmed | sourced |
| By early 1983 | "Eliminated 7,600 km of uneconomic branch lines, recommended an additional 3,000 km for elimination, reduced service on another 13,000 km" | World Bank 1983, *First Railway Project PCR* | Confirmed | sourced |
| From 1980 | **About 5,000 km formally open but with no scheduled trains** ("prestaciones a la demanda"); stations closed 1976–82: 25% | Müller (2012), table notes, the author's own estimate | Unconfirmed (an estimate) | sourced |
| 10 March 1993 | The last FA intercity passenger trains ran; freight went to concessions in 1991–93 (FEPSA, NCA, BAP and others) | [rufino-traffic.md](rufino-traffic.md); es.wikipedia | Secondary | n/a for the era, used for dating below |

What it means for a game set in 1977 or later: **its first years sit in the
biggest closure wave FA had.** About a seventh of the route-km closed
between March 1976 and July 1978, about a quarter (10,405 of 39,779 km)
by 1981, and many more lines stayed open only on paper.

### Cases

The closures dated so far, kept in their own files; listed here to test
the totals above.

| Line | Closed | File | Status |
|---|---|---|---|
| G-6 Pergamino–Vedia (metre gauge) | 28 Oct 1961 | [rail-network-fa-era.md](rail-network-fa-era.md) | Secondary |
| GM-5 San Nicolás–Pergamino | Dec 1961 | Same | Secondary |
| SM-5 Junín–Pergamino, 88 km | 1961, reopened for freight 1964, closed 1977 | Same | Secondary |
| SM-8 Alberdi–Mayor J. Orellano–H. Bouchard, 168 km | 1976, perhaps only passengers (#208) | Same | Unconfirmed |
| S-7 Chamaicó–Bowen | Decree 2294/77, 5 Aug 1977 | Same | Secondary |
| GM-44 Carmen–Guatimozín, 73 km | 1977, "desactivado del servicio de pasajeros y de cargas" | [rail-network-next-ring.md](rail-network-next-ring.md) | Secondary |

**SM-8 and SM-5 don't fit the World Bank's San Martín total.** Between
them they come to 256 km, against 62 km closed on the whole San Martín
from March 1976 to July 1978. So one of the dates is wrong, a line closed
before March 1976 or after July 1978, or it was counted under another
railway (SM-5 was moved from the Mitre to the San Martín in 1949, and may
have gone back). Not settled: #208 (2026-12-27) found no decree or
timetable for SM-8, traced its 1976 to a municipal town history, and found
local accounts of passenger trains on it into the 1980s; the readings that
fit are in [rail-network-fa-era.md](rail-network-fa-era.md), SM-8.

## How to tell whether a line was open in the game's years

The evidence, strongest first. It follows Tom's method order (FA documents
and era reports, then other lines of the same years, then today).

1. **An FA document of the era that names the place.** FA's MR4-001 of
   May 1988 lists every inspection station (*estación revisora*) by
   railway; a station on it was working freight in 1988: **Confirmed**
   and **sourced** for 1988. Read back to 1977 it is **analogue**, as in 3
   below. **At a junction it shows that the station worked freight, not
   which of its lines did**: Laboulaye says nothing about SM-12 or SM-13,
   and Huinca Renancó can't tell SM-10 from S-17. Working timetables and
   RITO annexes would name lines; none is in reference/ yet.
2. **The World Bank's reports**: network totals, closures by railway (the
   July 1978 table above), and density bands, but not which line is in
   which. A railway's total is **sourced** for that railway and
   **analogue** for one of its lines: the San Martín's 62 km makes any of
   its lines likely open in July 1978, but not after it. Their Map IBRD
   13699 (cited in 1979 ¶2.03) would date every line in 1978; it hasn't
   been found.
3. **The 1990s concessions.** A line handed to a freight concessionaire in
   1991–93 (FEPSA, NCA, BAP and later ALL) was on FA's books at the end,
   and a line with trains today almost certainly ran in 1977. Lines rarely
   reopened once closed (SM-5's 1964 reopening is the exception found so
   far). Tag **analogue**: it reads the 1977 state from a later one.
4. **Spanish Wikipedia line and station articles, railfan blogs.** Useful
   leads, often uncited. Station stubs use templated sentences that can be
   wrong: two of Villa María–Rufino's stubs say freight runs there under
   ALL or Trenes Argentinos Cargas, while OSM shows the track lifted
   ([rufino-traffic.md](rufino-traffic.md)). A phrase like "desafectado
   por el gobierno de Carlos Menem" (Jovita, Del Campillo) dates a closure
   to 1989–99 and is worth more than an infobox. Status **Secondary**,
   tag **sourced** or **analogue** by what it says. **Read a closing year
   for what closed**: a town history's "the railway closed in 1976" or "the
   town has had no trains since 1976" often means the last passenger
   train, and a station closing isn't its line closing (FA closed 374
   stations on lines that stayed open, 1976–78, World Bank 1979 ¶2.03).
   SM-8 is the case ([rail-network-fa-era.md](rail-network-fa-era.md)).
   A town's local memory ("the last trains ran in the 80s") is a lead,
   **Unconfirmed**.
5. **OSM's track state.** `rail` today supports open in 1977 (as in 3).
   `disused` alone says nothing about 1977. `abandoned` or `razed` says
   the track was lifted, not when; since about two thirds of the 1976–78
   closures were to be lifted, a lifted line is often a 1977–79 closure,
   but no more than that. **A line lifted early may be missing from OSM
   altogether**: SM-13's last 104 km, Jovita to Villa Valeria, aren't
   mapped ([rail-network-next-ring.md](rail-network-next-ring.md)).
   Tag **analogue**.
6. **A code in the 1985 list**: an id only (above).

When nothing is found, the line's 1977 state is **invented**, and how the
game draws it is #179's stage 1 to settle (the scope proposes drawing
undated lines as "unknown" first).

## The states a line could be in

What the sources above distinguish, for any line in 1977 or later:

| State | Seen in | Status |
|---|---|---|
| Closed and lifted | World Bank 1979 (66% of the 1976–78 closures planned for removal) | Confirmed |
| Closed, track left down | The other third of those closures; OSM `disused` on some | Confirmed for the share |
| **Open, no scheduled trains** (trains run on demand) | About 5,000 km from 1980 (Müller 2012) | Unconfirmed |
| Open for freight | Most branches after the 1977 passenger cuts | Secondary |
| Open for freight and passengers | Main lines and some branches, to March 1993 | Secondary |

Whether the game's Map shows "open on demand" apart from "open" is a
design question for Tom (in Open below). Nothing here decides it.

## Open

- **For Tom: does the country Map show lines open only on demand as their
  own state?** The sources give about 5,000 km of them from 1980, but
  don't say which lines. Putting the question on #179 for stage 1.

## Not found

- **Map IBRD 13699** (World Bank 1979): every line's state in 1978.
- **Why SM-8 (1976) and SM-5 (1977) add up to more than the San
  Martín's 62 km closed to July 1978** (Cases above). Searched 2026-12-27
  for #208: SM-8's 1976 comes from a General Villegas municipal page
  (archived 2016, not opened here) and may be the end of passenger
  trains; no decree, timetable or dated last train found
  ([rail-network-fa-era.md](rail-network-fa-era.md), SM-8).
- **The 1977–79 closure decrees and their annexes.** Decree 547/77 is
  named in one search summary only ([rail-network-fa-era.md](rail-network-fa-era.md)).
- **FA's 1985 rules** that set the branch codes, or any printed FA list.
- **EFEA's 1964 station-code manual**, on Dropbox through the
  `codigos-ramales` repository; not opened.
- **A list of the lines worked only on demand** after 1980.

## Sources

All read 2026-12-26 unless said.

- World Bank (1979), *Argentina: Second Railway Project*, Report 2155b-AR,
  ¶2.03, ¶2.05, Table 2.1 (project files `research/fa-operations/`).
- World Bank (1983), *Project Completion Report: First Railway Project*,
  Report 4379; World Bank (1989), *Project Completion Report: Second
  Railway Project*, Report 7855, ¶4.04 and Table 6 (project files
  `research/turnaround/sources/`).
- Müller, A. (2012), *Racionalización en el ferrocarril estatal
  argentino: ¿qué se logró?*, Universidad de Buenos Aires (project files
  `research/turnaround/sources/muller-2012-racionalizacion.pdf`), table of
  network figures and its notes.
- Ferrocarriles Argentinos, *Instrucción Técnica MR4-001*, May 1988,
  Annex 8, *Estaciones revisoras*, CNRT copy (project files
  `research/junin-yard/mr4-001-n6-1988-rotulado.pdf`).
- `arielsbecker/codigos-ramales` on GitHub, `lista-ramales-FFAA-1985.txt`
  and README.
- sites.google.com/view/guatimozin, *Ferrocarril a Guatimozín*.
- es.wikipedia.org: *Ferrocarril General San Martín*; *Estación Jovita*,
  *Estación Del Campillo*.
