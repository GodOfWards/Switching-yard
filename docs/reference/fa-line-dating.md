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

## Decided (Tom)

These calls bind the dating; they are recorded in
[../decisions.md](../decisions.md).

- **2026-10-08: "Active" means track in the FA era**: OSM `railway=rail`
  plus `railway=disused`, not `abandoned` (#52).
- **2026-10-08: the game is set in 1977 or later** (#66). No exact year is
  fixed, so a line that closed during 1977 counts as closed (SM-5's case,
  [rail-network-junin.md](rail-network-junin.md)).
- **2026-12-26: research method.** For FA-era operations: FA rulebooks
  and era reports first, then other broad-gauge FA lines of the same years,
  then pre-1948 British company practice, today's practice last. Tag every
  claim sourced, analogue or invented. For track: start from today's OSM,
  then work backwards with old aerials, OSM's abandoned and disused tags,
  FA diagrams and station plans; don't assume today's layout is a cut-down
  FA one (recorded in decisions.md by #193).

## FA's branch codes

| What | Value | Source | Status | Tag |
|---|---|---|---|---|
| Each railway's lines carry a letter prefix: S (Sarmiento), R (Roca), SM (San Martín), GM (Mitre), U (Urquiza), and the Belgrano's own letters (CC, F, G, M, P…) | 1985 list | `lista-ramales-FFAA-1985.txt` | Secondary | sourced |
| **Main-line sections are lettered**, branches numbered: SM (A) Retiro–Pilar, **SM (B) Pilar–Junín**, **SM (C) Junín–Villa Mercedes**, SM (D) Villa Mercedes–San Luis–Mendoza, SM (E) Mendoza–San Juan; GM-1 (A) to (G) for the Mitre's Rosario main line | Same | Same | Secondary | sourced |
| **OSM's `ref` tags follow these codes**: SM-B is SM (B), SM-9 is SM-9. So OSM refs can serve as the stable line ids that [../design/network-scale.md](../design/network-scale.md) asks for | Comparison of the list with OSM, 2026-12-26 | This research | Confirmed for the lines compared (every line in the next ring) | sourced |
| **The codes follow FA's own split of lines between railways**, not today's operators: SM-9 Rufino–Emp. Venado Tuerto and SM-5 Junín–Rojas–Km 7 are San Martín codes on lines OSM names "FC Mitre" (the 1949 transfer); Villa María–Rufino is split into **SM-11 Rufino–La Carlota** and **GM-72 Villa María–La Carlota** (the La Carlota–Villa María half went to the Mitre in 1949) | Same | Same; [rufino-traffic.md](rufino-traffic.md) for 1949 | Secondary | sourced |
| **A code is an id, not evidence that the line was open.** The list also names lines never built ("S-28 Estela–Guatraché no construido") and old codes of lifted track ("SM-41 Colonia Alvear O.–Bowen (ant. S7)", the S-7 section closed in 1977) | Same | Same | Secondary | sourced |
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
| 1961 (Frondizi, Plan Larkin) | About 4,000 km of lines, branches and installations decided for removal. Cases near Junín: G-6 Pergamino–Vedia (metre gauge) from 28 Oct 1961, GM-5 San Nicolás–Pergamino Dec 1961, SM-5 Junín–Pergamino (reopened for freight 1964) | es.wikipedia *Ferrocarril General San Martín*; cases in [rail-network-fa-era.md](rail-network-fa-era.md) | Secondary | sourced |
| March 1976 to July 1978 | **5,656 km closed** (66% planned for removal too), route-km 39,779 to 34,123; **374 stations on other lines closed**; intercity passenger train-km cut 45% | World Bank 1979, *Second Railway Project*, ¶2.03 | Confirmed | sourced |
| 1977–1982, as planned in 1978 | 5,000 km in 1977, 856 km in 1978, 3,644 km in 1979, then 1,500, 500 and 500: **12,000 km** in all. FA had studied 21,430 km by the end of 1978 and recommended 9,159 km for closure | World Bank 1979, ¶2.05 | Confirmed (as a plan) | sourced |
| What was done | **10,405 km closed** during the project; the drive stopped after 1979–81 and the further studies were never made | World Bank 1989, *Second Railway Project PCR*, ¶4.04 and the summary | Confirmed | sourced |
| By early 1983 | "Eliminated 7,600 km of uneconomic branch lines, recommended an additional 3,000 km for elimination, reduced service on another 13,000 km" | World Bank 1983, *First Railway Project PCR* | Confirmed | sourced |
| From 1980 | **About 5,000 km formally open but with no scheduled trains** ("prestaciones a la demanda"); stations closed 1976–82: 25% | Müller (2012), table notes, the author's own estimate | Unconfirmed (an estimate) | analogue |
| 1977, cases | SM-8 Alberdi–Bouchard (1976), GM-44 Carmen–Guatimozín ("desactivado del servicio de pasajeros y de cargas" in 1977), SM-5 (1977), S-7 Chamaicó–Bowen (Decree 2294/77, 5 Aug 1977) | [rail-network-fa-era.md](rail-network-fa-era.md); Guatimozín local history site | Secondary | sourced |
| 10 March 1993 | The last FA intercity passenger trains ran; freight went to concessions in 1991–93 (FEPSA, NCA, BAP and others) | [rufino-traffic.md](rufino-traffic.md); es.wikipedia | Secondary | n/a for the era, used for dating below |

What it means for a game set in 1977 or later: **its first years sit in the
biggest closure wave FA had.** About a seventh of the route-km closed
between March 1976 and July 1978, about a quarter (10,405 of 39,779 km)
by the early 1980s, and many more lines stayed open only on paper.

## How to tell whether a line was open in the game's years

The evidence, strongest first. It follows Tom's method order (FA documents
and era reports, then other lines of the same years, then today).

1. **An FA document of the era that names the place.** FA's MR4-001 of
   May 1988 lists every inspection station (*estación revisora*) by
   railway; a station on it was working freight in 1988, and so its line
   was open in 1977 unless something says it reopened. Working timetables
   and RITO annexes would do the same; none is in reference/ yet.
   **Confirmed** where a station is listed. Tag **sourced**.
2. **The World Bank's reports**: network totals, closures by railway, and
   density bands, but not which line is in which. Their Map IBRD 13699
   (cited in 1979 ¶2.03) would date every line in 1978; it hasn't been
   found. Tag **sourced** when it names the line.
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
   tag **sourced** or **analogue** by what it says.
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
- **The 1977–79 closure decrees and their annexes.** Decree 547/77 is
  named in one search summary only ([rail-network-fa-era.md](rail-network-fa-era.md)).
- **FA's 1985 rules** that set the branch codes, or any printed FA list.
- **EFEA's 1964 station-code manual**, on Dropbox through the
  `codigos-ramales` repository; not opened.
- **A list of the lines worked only on demand** after 1980.

## Sources

All read 2026-12-26 unless said.

- World Bank (1979), *Argentina: Second Railway Project*, Report 2155b-AR,
  ¶2.03, ¶2.05 (project files `research/fa-operations/`).
- World Bank (1983), *Project Completion Report: First Railway Project*,
  Report 4379; World Bank (1989), *Project Completion Report: Second
  Railway Project*, Report 7855, ¶4.04 (project files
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
