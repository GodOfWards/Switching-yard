# Industries and yard engines at FA country junctions: general practice

Researched 2026-12-26 for #189 (roadmap R2), with Rufino as the first case
([rufino-industries.md](rufino-industries.md)). This file holds what
applies network-wide; each yard's own facts go in that yard's file (Tom,
2026-12-26: research for one yard is written as general FA-era practice,
with yard-specific facts kept apart). How a yard itself worked (formation,
crews, paperwork, authority) is in [fa-yard-operations.md](fa-yard-operations.md)
and isn't repeated here.

Statuses follow [README.md](README.md) (Confirmed, Secondary, Unconfirmed,
Assumed). Each row also carries a **tag** for how the game may use it:

- **sourced**: a source states it for the place and the era.
- **analogue**: stated for another place, line or era, or general
  practice applied to this case.
- **invented**: nothing found; the game chooses, and says so.

A tag says what the game would take from a row, and the Status column says
how sure it is. So an identification made on the spot (a building matched
to a firm, a mark seen on imagery) is tagged by what it would give the
game, and its doubt goes in Status. A row about today's state only, which
the game doesn't take for the FA era, is tagged **n/a**.

## Decided (Tom)

- **2026-12-26, project chat: how to research FA-era (1948–1993)
  operations and logistics.** Sources in this order: FA's rulebooks (RITO)
  and reports of the era, such as the World Bank's; other broad-gauge FA
  lines in the same years; pre-1948 British company practice, which FA
  inherited; today's practice only as a last resort, since much changed
  after 1993. Every assumption is tagged sourced,
  analogue or invented. For track, today's OSM is the minimum: work back to
  what's gone (old aerials, OSM abandoned tags, ghost lines on imagery, FA
  track diagrams, old station plans), and where nothing is found draw it to
  standard FA practice, marked invented. Today's layout isn't assumed to be
  a cut-down FA one: some yards were rebuilt or got new sidings after 1993.
  Also in [../decisions.md](../decisions.md#2026-12-26-how-research-is-done-193-266) (#193).

## Summary

| Question | Result |
|---|---|
| What a pampas junction town shipped by rail | **Grain outbound**, most in block trains by the late 1970s; flour from town mills; little inbound beyond fuel and merchandise. Confirmed nationally, analogue for any one town |
| Who loaded the grain | Grain dealers (*acopiadores*) and co-ops, from **railway grain sheds on railway land** and from **their own sidings** (*desvío propio*); the Junta Nacional de Granos owned the port silos and unloaded trains there |
| How a private siding was worked | Cars **delivered to** and **taken from** the siding by the yard or a pick-up freight; whoever handled them (switchman, controller or guard) checked their state on delivery and on removal (RITO art. 407) |
| What switched a small yard | **Steam shunters until 1980–82**, then far fewer diesel shunters: FA planned 32 diesel shunters for 80 broad-gauge steam ones, and 130 shunting locos (the Cockerill *locotractores*) came in 1979–81 for all gauges. A yard without one was worked by road locos. Which yard got which: not found |

## 1. What was loaded where

| Fact | Source | Status | Tag |
|---|---|---|---|
| About 7.5 Mt of grain a year by rail, average haul 270–330 km; **about 70 % in block trains** (cars of one origin and destination, no intermediate switching), held back by non-specialised wagons and poor terminals | World Bank 1979 SAR ¶2.31–2.32, ¶2.47 and its note; already in [fa-freight-traffic.md](fa-freight-traffic.md) | Confirmed | sourced |
| The **Junta Nacional de Granos owned and ran all the port grain silos** and unloaded trains inside its port areas | World Bank 1979 SAR ¶1.07 | Confirmed | sourced |
| The Bank's **grain storage project** (Loan 1521-AR), planned to be in full operation by 1983, built silos and "better terminal facilities for grains on railway sidings in both production and port areas", with wagons converted to hoppers. The project's **rail accesses to silos** were finished in 1980 | World Bank 1979 SAR ¶2.47, Table/annex "Access to silos"; World Bank 1989 PCR 7855 ¶3.02 and Table 2 | Confirmed | sourced. Which inland towns got project silos is on Map IBRD 13699, not in the copy read |
| Grain stores are listed today by how they reach the railway: **own siding** (*desvío propio*), **plot beside the railway** (*lote lindero*, loads over the station's tracks or a short private track), or **no access**. A **railway grain shed** (*galpón ferroviario*) on railway land, leased to a dealer or co-op, appears in these lists at old stations (Membrillar 1,500 t, Rufino 4,200 t) | MAGyP *Acopios con desvío propio / con lote lindero a ferrocarril*, read 2026-11-23 and 2026-12-14 ([fa-freight-traffic.md](fa-freight-traffic.md), [rufino-yard.md](rufino-yard.md)) | Secondary, modern lists | analogue for the FA era: the sheds are old, the lists are not |
| A railway grain shed on railway land is the **pre-1948 company pattern** for station grain, and so likely in use under FA | Inference from where the sheds stand and what they're called | Unconfirmed | analogue |
| Steel bins and sheet silos (*silos de chapa*) are mostly later than the FA era; concrete silos and brick or sheet sheds are the older forms | Building types in OSM and imagery; Membrillar, O'Higgins and Vedia cases in [fa-freight-traffic.md](fa-freight-traffic.md) | Unconfirmed | analogue: use the building type as a first guess at a plant's age, not as proof |
| **Town flour mills had their own sidings.** On the San Martín, **Molinos Tassara** at Junín had its own sidings (three plants, today unused for 20 years) | MAGyP list, in [fa-yard-operations.md](fa-yard-operations.md#junín) | Secondary | analogue for any FA-era town mill on the line |
| The Minetti company's Córdoba mill (*Letizia*) was built on the line of the Central Argentino, and in June 1899 the town gave it leave to cross a public street with a spur (*ramal*) to the mill. Minetti built the *El Plata* mill at Devoto in 1895 with the Boero brothers, bought the Escudero mill at Marcos Juárez in 1915 and the *Iris* at Rufino in 1916; Minetti y Cía of Rosario (1914), near the port, aimed flour and pasta at export to Europe | González Aguirre 2001, *Travesía* 5/6, pp. 233–248 | Secondary. That the export went **by rail** is an inference: Unconfirmed | sourced for the Córdoba spur; analogue for the other mills |
| Junín's game traffic for Tassara: **bagged flour in box cars to Retiro, 6 a week; wheat in hoppers, 4 a week** (about half the mill's wheat, the rest by truck) | Tom, 2026-11-24, #105 ([../decisions.md](../decisions.md)) | Assumed (estimates, retunable) | analogue: the game's standing figures for a town mill |
| Grain loads **outbound in the harvest months** (wheat in summer, corn and sorghum in autumn); a station's grain moves in a few months of the year | [fa-freight-traffic.md](fa-freight-traffic.md) | Confirmed for the national pattern | analogue for one station |

## 2. How a private siding was worked

| Fact | Source | Status | Tag |
|---|---|---|---|
| When cars are **delivered to a private siding** (*desvío particular*), or received or taken out of it, the switchman (*cambista*), controller or guard who handles them checks their state, at once tells the siding's owner of any damage, and informs the station chief | RITO 1993, art. 407 | Confirmed | sourced |
| A siding **between stations** (*desvío intermedio*) is locked with a drawer lock that only the staff for that block section opens; where the section must be freed while a train works the siding, a **subsidiary staff instrument** stands at the siding and one at a neighbouring station | RITO 1993, art. 99–100 | Confirmed | sourced. Not a yard rule: a siding inside a station's limits is the station's |
| Cars for sidings and stations along a line travel in a **pick-up freight** (*tren de carga de maniobras*, bell code 2-5), against the through freight (2-4) | RITO 1993, art. 42; [fa-yard-operations.md](fa-yard-operations.md) | Confirmed | sourced |
| Rope shunting (*maniobra con soga*), moving cars on a parallel track with a rope from the loco, is allowed only *en caso de fuerza mayor* | RITO 1993, art. 387 | Confirmed | sourced: not a normal way to place cars at a siding |

## 3. What switched a small yard

| Fact | Source | Status | Tag |
|---|---|---|---|
| In 1978 FA had 1,171 diesel locos of 22 types and 681 steam; **steam was used mainly as yard shunters**. FA planned steam out of train service by 1980 and **out of the yards by 1982** | World Bank 1979 SAR ¶2.20–2.21 | Confirmed | sourced |
| **138 broad-gauge steam shunters** in 1978, **20 of them on the San Martín** (Mitre 8, Roca 110; note 2), and no broad-gauge steam freight locos. FA's "Scrapping Program" (May 1978) **planned** to scrap all 138, 40, 40 and 58, in 1978–80. Whether it was carried out: **not confirmed**. (Note 1, freight locos moved to shunting, is the narrow gauge's) | World Bank 1979 SAR, Table 2.3 (p. 52; read from the scan: the text layer has 128) | Confirmed for the plan | sourced |
| The project's replacement case: **80 broad-gauge steam shunters (of 138) replaced by 32 diesel shunters**, an economic return of 19 % | World Bank 1979 SAR, ¶4.06 and the annex table for the shunting subproject | Confirmed | sourced. So most yards that had a steam shunter did not get a diesel one of their own: **analogue** that smaller yards lost their dedicated engine |
| **130 shunting locomotives** were bought under the project and delivered by 1981, the full number. The 1979 appraisal's item list gives the project's share as 52 broad gauge, 1 narrow, 1 standard; the two figures don't match, and which gauges the other 76 went to isn't stated | World Bank 1989 PCR 7855, Table 2; World Bank 1979 SAR ¶3.06 (ii)(a) | Confirmed | sourced |
| Those are the **Cockerill *locotractores***, 130 in 1979–81, 12 to the San Martín; Belgian, diesel-hydraulic, Detroit Series 71 V8 | [locomotives.md](locomotives.md) (Museo Astillero Río Santiago); railpictures.net 841667 caption | Secondary | sourced for the type; **where the San Martín's 12 were based: not found** |
| A *locotractor* running on the line runs under **absolute block**, as a train | RITO 1993, art. 269 | Confirmed | sourced. The article groups *locotractores* with *autovías* (track cars) and doesn't say whether it means the Cockerill shunters or light service tractors |
| The San Martín's **RSD-35s** (70, 1961–63) were its light branch and local locos; post-FA photos show them switching at Junín and at Rufino | [locomotives.md](locomotives.md); [rufino-industries.md](rufino-industries.md) | Secondary, post-FA | analogue for the FA era |
| A yard with no engine of its own was **worked by the road locos** of trains stopping there, or by a loco sent out from a depot | No FA source found that says so | Unconfirmed | analogue (general railway practice; fits the 80 → 32 replacement) |

### What a yard engine choice rests on, by period

For any yard with no record of its own (all of them so far):

| Period | Likely engine | Tag |
|---|---|---|
| To about 1980 | A steam shunter from the line's depot | analogue (Table 2.3) |
| 1981 on, a busy yard | A Cockerill *locotractor*, if the yard was among the few that got one | analogue; not placed anywhere known |
| 1981 on, any yard | A road loco (on the San Martín, an RSD-35 or RSD-16) doing the work between runs, or a local's engine | analogue |

## Not found

- Map IBRD 13699 (the grain storage project's silo sites), and which inland
  towns got a project silo with a rail access.
- Where the San Martín's 12 Cockerill *locotractores* were based, and their
  power and weight.
- Any FA list of private sidings (*desvíos particulares*) by station, or of
  the railway grain sheds and their tenants.
- Whether FA charged siding owners for switching, and how often cars were
  placed and pulled at a siding.

## Leads

- The World Bank's *Grain Storage Project* appraisal (Loan 1521-AR, about
  1977–78) for the silo map and the rail accesses.
- FA's *Reglamento de desvíos particulares* or tariff books, if any copy
  is online.
- Museo Nacional Ferroviario, for the *locotractor* allocation of 1981.

## Sources

- World Bank (1979), *Staff Appraisal Report, Argentina, Second Railway
  Project*, project files `research/fa-operations/worldbank-1979-second-railway-project.pdf`:
  ¶1.07, ¶2.20–2.22, ¶2.31–2.32, ¶2.47 and note, ¶3.06, ¶4.03–4.06, Table 2.3,
  annex tables. Read 2026-12-26.
- World Bank (1989), *Project Completion Report, Argentina Second Railway
  Project (Loan 1677-AR)*, Report 7855, ¶3.02 and Table 2. Project files
  `research/turnaround/sources/worldbank-1989-second-railway-pcr-7855.pdf`.
  Read 2026-12-26.
- FA, *Reglamento Interno Técnico Operativo* (RITO), 1993 edition, art. 42,
  99–100, 269, 387, 407. Project files `research/fa-operations/rito-1993.pdf`.
- A. González Aguirre, "Grupos de poder en la región cordobesa. La familia
  Minetti, su actividad en la industria molinera, 1867–1920", *Travesía*
  5/6 (2000–2001), pp. 233–248 (dialnet.unirioja.es, article 7605659).
- railpictures.net photo 841667 (Cockerill *locotractor*, Ferroclub
  Argentino), caption.
- MAGyP grain-store lists, as cited in [fa-freight-traffic.md](fa-freight-traffic.md)
  and [rufino-yard.md](rufino-yard.md).
