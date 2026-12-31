# Double track in FA practice

Researched 2026-12-30 for #335: which track FA trains ran on over double
track, how a yard on a double main was worked (crossing from one main to
the other, who gave the authority, wrong-line moves), and whether
Palmira's main was double in the FA era. Written as network-wide practice,
with Palmira as the case and SM-B east of Membrillar as a second one
(Tom, 2026-12-26). Single-track authority, the block bell codes and the
switching rules in general are in
[fa-yard-operations.md](fa-yard-operations.md) and aren't repeated here.

Statuses follow [README.md](README.md) (Confirmed, Secondary, Unconfirmed,
Assumed). Each row also carries a tag for what the game would take from
it, as in [palmira-yard.md](palmira-yard.md): **sourced** (an FA source
states it, network-wide or for the place), **analogue** (stated for
another railway, era or place, or general practice applied here),
**invented** (nothing found; drawn to standard practice), **n/a** (today
only, not taken for the FA era).

Sources, in Tom's order: FA's rulebook (RITO, the 1958 text with FA's
amendments to 1993; RITO articles are cited "art. NNN"); the national
*Reglamento General de Ferrocarriles* of 1936 (RGF), which bound every
Argentine railway before and after FA; British practice, which the
broad-gauge companies brought; and, last, ALL Central's San Martín
timetable of December 2004, eleven years after FA, for Palmira's track
and yard limits. Copies are in the project files
(`research/fa-operations/rito-1993.pdf`,
`research/turnaround/sources/rgf-1995.pdf`,
`research/double-track/all-2004-itinerario-san-martin.pdf`).

## Summary

| Question | Result |
|---|---|
| Which track | **The left-hand track in the direction of travel** (RITO art. 248; RGF art. 54). The track trains take in the direction of rising kilometres is the *vía ascendente*, the other the *vía descendente*. Confirmed |
| Crossing between mains at a yard's throat | **Inside the station's limits it is the station's own move**, set by its switches and signals, not by the block. On double track the station's limits run from the home signal to the starting signal on each main (art. 29 b). The rules that bind: one piece of track for one train at a time (art. 63 c), and once line clear is given for a train, the track set for it may not be used until that train has stopped at the home signal or passed (art. 63 d). Confirmed |
| Switching out past the home signal | **Asked of the block station behind with bell code 3**, used only on double track; that station blocks the section until code 11 (art. 44). The British "blocking back outside home signal" is the same rule. Confirmed |
| Switching out past the starting signal | **Allowed behind a train still in the section** (art. 61 a 2). Otherwise **not found** in the RITO |
| Wrong-line running | **Only after an accident, or when a track is obstructed or under repair** (art. 248 b): the other track becomes a temporary single line with phone block and a written caution ticket (art. 314), or a pilotman where the section is blocked (art. 315). A special signal could allow a set stretch of wrong line (art. 117). Not for routine yard moves. Confirmed |
| A train put on the other main inside a station | **Allowed, but only when no loop that holds it is free** (art. 287); the loco then shows a red headlight (art. 261 c 2). Confirmed |
| Palmira double in the FA era? | **Likely, still Unconfirmed.** ALL's December 2004 timetable has the main as two tracks from Alto Verde to General Gutiérrez (45.5 km), a block section for each track; the last 11.7 km on to Mendoza had no traffic and no sections listed. No doubling between 1993 and 2004 is known, and the same timetable shows the operator **singling** double track elsewhere, not adding it. No FA-era source states it |
| Palmira's tracks | Rising kilometres run west (Retiro 0, Palmira 1028.5, Mendoza 1063), so **westbound trains run on the ascending track, the south one; eastbound on the descending track, the north one beside the yard**. Rule sourced, sides from OSM today |

## 1. Which track, network-wide

| Fact | Source | Status | Tag |
|---|---|---|---|
| **"On double-track lines trains must run on the track on the left in their direction of travel."** Quadruple track counts as two double-track sections unless laid down otherwise | RITO art. 248 a | Confirmed | sourced |
| The same rule for **every Argentine railway**, private and state: "trains and light engines must always run on the track on the left in the direction of travel". Running the other way is allowed only after an accident, for a relief train or for track repair, under the station masters of that section (from 1991 also the Control operator where trains run under art. 47 a) | RGF art. 54 (1936 decree, as updated to 1995; the article's wording was amended by decree 1140 of 14 June 1991) | Confirmed | sourced |
| **Ascending and descending track**: the *vía ascendente* is the one on which trains run in the direction of rising kilometres, the *vía descendente* the one for falling kilometres | RITO, definitions (Title II) | Confirmed | sourced |
| Fixed signals stand **on the left of the track they govern**, unless sight or space calls for elsewhere; where two tracks' signals are on separate posts, the left post is for the left track | art. 107, 108 b | Confirmed | sourced |
| **Track numbers in a double-track station**: the whistle code for asking switches calls the loop track 3 at a double-track station (track 2 at a single-track one), so tracks 1 and 2 are the two mains there | art. 179 d, note (inferred from the numbering). ALL's 2004 timetable fits it: an unlabelled note among Division 36/96's observations (Palmira or Gutiérrez) says *"En prolongación vía tercera no se puede estacionar vagones"*, and Pilar–Membrillar's stations list "Vía 1", "Vía 2" for the mains and "Vía 3" for the loop | Confirmed for the code; the reading that 1 and 2 are the mains is an inference | sourced |
| Running on the left is **British practice**, as on the railways of Great Britain, which the British-owned broad-gauge companies (BAP, Central Argentino, Sud) brought with their rules | en.wikipedia *Railway block code* (British signalling for the left-hand double line); no source found for the companies bringing it | Secondary for British practice; Unconfirmed that the companies brought it | analogue |
| Double track was rare on FA: outside the Buenos Aires suburban system "most of the lines are single track" (1978) | World Bank (1979) ¶2.17 | Confirmed | sourced |
| Trolleys (*zorras*) run on the track for the direction of travel; only pedal velocipedes may run wrong line, and not when running under a departure order | art. 337 | Confirmed | sourced |

## 2. Block on double track

| Fact | Source | Status | Tag |
|---|---|---|---|
| A **block station's limits on double track** are the tracks between the home (or outer home) signal and the starting (or advanced starting) signal; on single track, between the home signals | art. 29 | Confirmed | sourced |
| **Absolute block**: no more than one train in a block section, on the same track, at the same time. While a train is in the section, the station it left **may occupy the section with switching** behind it, unless the gradient makes that unwise | art. 61 a | Confirmed | sourced |
| Line clear is asked with bell code 2 and the train's class, as on single track; on double track the station asking need only check its section is clear, as no opposing train can be in it (the single-track check for an opposing line clear is not asked) | art. 42, 62 | Confirmed | sourced |
| Double-track block instruments (Harper, Westinghouse style "L") show **each track's state apart**: one indicator for the ascending track and one for the descending | art. 80, 85 | Confirmed | sourced |
| Bell codes **used only on double track**: 3 *Permita ocupar en este extremo la sección de bloqueo* (5-1), 7 *Recibí permiso para ocupar…* (1-2-2), and 21 *Vehículos escapados, vía contraria* (3-2-3, runaway vehicles on the opposite track; 20 is for runaways on the right track) | art. 42, notes | Confirmed | sourced |
| The British absolute block codes have the same pairs: **3-3 "blocking back outside home signal"**, sent only for a movement going beyond the home signal into the section behind; 2-5-5 and 4-5-5 for trains running away on the wrong and the right line | en.wikipedia *Railway block code*; railforums.co.uk thread *Signalling terminology: blocking back* (a signaller's account) | Secondary | analogue |
| A double-track block station may **close** (switch out): it waits until any train it accepted or sent has arrived, links its neighbours' instruments directly, clears all its main-line signals and clamps the facing switches | art. 58 | Confirmed | sourced |
| On double track, notices to drivers (caution on the track, water, crew changes) go on the written form *Notificaciones al conductor*, not on a departure order as on single track | art. 264 a 1 | Confirmed | sourced |
| At a **junction of double with single track**, two opposing trains may be accepted in poor visibility only if the one heading for the single line has detonators placed and the junction switch lies to lead from the single line to the other track | art. 299 c | Confirmed | sourced |

## 3. A yard on a double main

How a station on double track gets cars and trains across the mains, and
where the RITO stops.

| Fact | Source | Status | Tag |
|---|---|---|---|
| **Crossing from one main to the other inside the station's limits** is a move over the station's own switches, authorised by the cambista's hand signal and, where fixed signals govern, by those (art. 368, 369), or by the signalman where switches are worked from a cabin (art. 371). The RITO has no separate rule for crossing a main: it is a switching move like any other | art. 368 to 371; no article names crossing a main (searched *cruzada*, *cambio de cruce*, *vía contraria*) | Confirmed | sourced |
| **What limits it**: no stretch of track inside the station's limits may be set for more than one train at a time (art. 63 c); once the station has given line clear for a train, it may not use the block section or the track set for that train until the train has stopped at the home signal, entered, been turned off the main, or passed (art. 63 d). So a move across the other main has to wait for, or keep clear of, a train already accepted on that main | art. 63 c, d | Confirmed | sourced |
| A station may give line clear while its main is obstructed inside its home switches **if it has another track to receive the train on** and sets the switches for it (art. 63 b); otherwise only a conditional line clear, with the train stopped at the station behind and told to stop at the home signal (art. 64) | art. 63 b, 64 | Confirmed | sourced |
| **Switching out past the home signal** on double track, onto the track trains arrive on: the station asks the block station behind (the one trains come from) with code 3, only if its instrument shows the section clear. That station repeats the code and sets its instrument to occupied, or refuses with code 25; on a short section it refuses if it has already accepted a train whose safety margin would be cut. Code 11 clears it; both stations write it in the train register | art. 44 | Confirmed | sourced |
| **Switching out past the starting signal** onto the track trains leave by: allowed while the train just sent is still in the section (art. 61 a 2). With no train ahead, the RITO gives no procedure. British practice asks the station ahead to accept a "shunt into the forward section" (not read on a primary source). **For the game: treated as asking line clear from the station ahead, bell code 2 with the light-engine class (4)**, resting on art. 61 a 2 and the British rule; replaced if FA's Appendix (*Apéndice*) or a station's own rules turn up a procedure | art. 61 a 2; British practice | Assumed | invented |
| Switching beyond the station's limits is done pulling out and pushing back where possible; otherwise someone rides the far car or its number is checked so nothing is left out in the section | art. 379 | Confirmed | sourced |
| **Putting a train on the other main to let another pass** inside a station is barred when a loop that holds it is free (art. 287). When it is done, the guard turns the tail lamps once the train stands clear of the crossovers at both ends, and the driver shows **a red headlight** instead of white until the other train's loco has passed (art. 261 c) | art. 287, 261 c | Confirmed | sourced |
| A train set back to be turned off the main is first warned; once clear of the crossovers the driver whistles and the guard shows green (red if not clear) toward the station (art. 288). On double track, a train set back in a block section stops short of the station's first switch or its home signal until let in (art. 263 c 2) | art. 288, 263 c 2 | Confirmed | sourced |
| **Wrong-line running for trains** only after an accident, or when a track is obstructed or under repair (art. 248 b: *"en casos de accidentes, obstrucción o reparación de una de las vías"*). The working track becomes a "temporary single line" between the two crossovers nearest the obstruction; the block instruments are taken out of use and trains are worked by phone or telegraph under absolute block; every driver gets a green caution ticket naming the obstructed track and where the single line begins and ends; trailing switches that become facing are locked or clamped for each train; signals for the blocked track stay at danger and wrong-line trains are hand-signalled past them; wrong-line trains whistle at every level crossing, since the automatic warnings won't work, and show a red headlight at night | art. 314 | Confirmed | sourced |
| Where a section is blocked outright, trains work to the obstruction under a **pilotman** with a red armband, who rides each train or signs a written order for it | art. 315 | Confirmed | sourced |
| A **signal authorising entry to the wrong line** existed: at clear, a train may run wrong line to a set point | art. 117 | Confirmed (in the rulebook); whether any was at Palmira is not found | sourced |
| A **work train** may enter a double-track section by the wrong line only exceptionally, with Control's authority, after code 3 permission from the block station at the far end and a phone call saying where and until when; its written order says which track it occupies | art. 60 a | Confirmed | sourced |
| The same pattern in Britain: **single line working** over the other line under a pilotman, and wrong-line orders for trains sent into an obstructed section | British rule books; not read on a primary source here | Unconfirmed | analogue |

## 4. Palmira

Distances are along the main line from the station building, east
positive, as in [palmira-yard.md](palmira-yard.md); "north" is the yard's
side.

| Fact | Source | Status | Tag |
|---|---|---|---|
| **Kilometres rise westward** through Palmira: Alto Verde 1005.8, Palmira 1028.5, Mendoza 1063.0. So the ascending track carries westbound trains (to Mendoza) and the descending track eastbound trains (to Buenos Aires) | ALL (2004), Division 36/96; OSM `railway:position`. Both are after FA; no change to the kilometre posts since FA is known, as the line and its stations are the same | Confirmed for 2004 and today | analogue |
| **Westbound trains run on the south track, eastbound on the north track**, beside the yard: left-hand running applied to OSM's two mains, 4 to 7 m apart as drawn, the north one being the one the yard's loop and the east crossover join | RITO art. 248; OSM of 2026-12-28 | Rule Confirmed; the sides Confirmed for today | sourced for the rule, analogue for the FA-era sides |
| **Double track, Alto Verde to General Gutiérrez, in December 2004**: Division "36/96 Alto Verde – Mendoza – Alto Verde" lists every block section twice, one per direction, from Alto Verde (km 1005.8) to General Gutiérrez "O" (km 1051.3), 45.5 km (Palmira's own: CPM1 km 1025.9 → 1029.3, CPM2 back; Coquimbito–Gutiérrez too, CCQCCE1/2 and CCECBU1/2). The last 11.7 km, Gutiérrez to Mendoza (km 1063.0), is *"Sector sin Circulación Transitoriamente"* with no sections listed, so whether it was double then is not stated. The pair of division numbers is how the timetable marks double track (Pilar–Membrillar is "31/91", its tracks "Vía 1 (Div. 31)" and "Vía 2 (Div. 91)"). OSM today has double track only as far west as Coquimbito, so Coquimbito–Gutiérrez has been singled or lifted since 2004 | ALL (2004), Divisions 31/91 and 36/96; OSM | Confirmed for 2004 | analogue for the FA era |
| **Double in the FA era**: likely. ALL took over in 1999, BAP's concession began in 1993; no doubling in those years is known, and the 2004 timetable shows the operator singling double track near Junín and Rufino (below). An FA timetable (*itinerario*), a working timetable appendix or a dated photo would settle it | Inference from the above | Unconfirmed | analogue |
| **Palmira's yard limits in 2004**: km 1026.8 on the east (San Martín) side, km 1029.3 and 1029.6 on the west (Fray Luis Beltrán) side: about 1.7 km east and 0.8 to 1.1 km west of the station. The table's columns are headed *Límite Oeste* and *Límite Este*; that the two west figures are for the two tracks is a reading of it, not stated. These limits fall just outside today's crossovers (about km 1026.9 east and km 1029.0 west), which supports the crossovers being in the same places by 2004. Palmira was worked as a yard (*patio*), not as a block station; inside yard limits trains move at reduced speed, not a set one (the Junín note) | ALL (2004), Divisions 32, 36/96, 45 | Confirmed for 2004 | n/a (ALL's yard limits replaced the FA station limits of art. 29) |
| The next block stations in 2004: **Libertador General San Martín** (km 1019.2, 9.3 km east) and **Barcala** (km 1033.0, 4.5 km west). FA's own block stations here are not found | ALL (2004), Division 36/96 | Confirmed for 2004 | analogue |
| **Today's crossings between the mains** (OSM): a **trailing crossover** about 450 to 520 m west of the station, which lets a train come off the north main onto the south main heading west without setting back; and a **facing crossover** about 1,525 to 1,600 m east, which takes a westbound train off the south main onto the north main, just where the yard's loop joins it. A loop beside the north main runs from about −430 to +1,510 m, and the yard fans off it | OSM ways 1189992861 (west crossover, tagged as main), 1189992859 (east crossover), 1189992860 (loop), measured | Confirmed for today | analogue for the FA era |
| **So, read with the rules**: a train from the west (eastbound) runs straight into the loop and the yard, crossing nothing; a train **from the east** crosses the eastbound main at the east crossover to reach the yard; a departure **east** leaves the loop onto the north main without crossing; a departure **west** crosses the north main at the west crossover to the south main. Each crossing of the north main is a station move that waits for any eastbound train already accepted (art. 63 c, d) | Rules above applied to today's track | Unconfirmed for the FA era (the crossovers' FA-era places aren't known) | analogue |
| **Switching past Palmira's signals on today's track**: the yard's loop joins the **north** main at both ends (−433 and +1,509 m). At the **west** end a pull out onto the north main heads toward that main's home signal, the track trains arrive on from the west, so art. 44 covers it: code 3 to the block station west. At the **east** end a pull out onto the north main heads out along the departure track toward its starting signal: **the case the RITO gives no procedure for** (section 3) unless an eastbound train has just left (art. 61 a 2). The yard reaches the south main at the east end only by the facing crossover, so a pull past the east home signal on the south main (code 3 to the block station east) would need that crossover | art. 44, 61 a 2 applied to OSM | Rule Confirmed; the track is today's | sourced for the rules, analogue for the track |
| **Junctions in 2004**: the *Circuito Rivadavia* (Division 45, SM-26) left the main at km 1028.152, about 350 m east of the station, its switch lying normally for the main; listed but without traffic ("sector sin circulación transitoriamente"). SM-28 (Division 41, *Cto. Guaymallén*) left at Fray Luis Beltrán, km 1038.117, by electric switches, to the ascending track by route "5555" and back by the descending by "6666". Alto Verde's junction from double to single track worked automatically as trains passed | ALL (2004), Divisions 35, 36/96, 41, 45 | Confirmed for 2004 | n/a (FA-era dating of the branches is #245's) |
| **A through train standing at Palmira** (an inspection or crew-change stop) blocks its own main: the station behind may be given line clear for the next train on that main only if the track is clear to the starting signal, or onto another free track (art. 63 a, b), or with a conditional line clear (art. 64). Standing vehicles on running tracks inside station limits is to be avoided (art. 289 b) | RITO applied | Rule Confirmed | sourced for the rule |

## 5. SM-B east of Membrillar, and double track since singled

| Fact | Source | Status | Tag |
|---|---|---|---|
| **SM-B is double track east of Membrillar** (km 223.2) toward Pilar and Buenos Aires: Division 31/91, every section listed per track; Membrillar's switch from single to double works automatically, and trains slow to 50 km/h at it | ALL (2004), Division 31/91, 32; OSM ([rail-network-junin.md](rail-network-junin.md)) | Confirmed for 2004 and today | analogue for the FA era |
| **Double track singled before 2004 near Junín and Rufino**: "Junín–La Oriental: the double track becomes single, trains running on the ascending track"; "Junín–Saforcada runs as single track on the ex-descending, yard limit to Desvío Nidera (bulletin 26, 23 March 2002)"; "Diego de Alvear–Castellanos: the double track becomes single on the ascending track; at both stations the ex-descending becomes the loop". Speed limits at Membrillar and Saforcada, west side, "passing from single to descending track". So these stretches **had two tracks** before 2002–2004; whether in the FA era is not found. Filed as #350 | ALL (2004), Division 32 notes | Confirmed for 2002–2004 | analogue |

## What the game would take (for #336 step 3; nothing decided)

- **Sourced**: left-hand running, so westbound on the south main and
  eastbound on the north main beside the yard; crossing a main is the
  station's own move, held while a train is accepted on that main;
  switching past a home signal needs code 3 from the station behind;
  wrong-line running only after an accident or for an obstruction or
  repairs, never for routine moves; a
  train put on the other main only when no loop holds it, with a red
  headlight; a train standing on a main holds the next one on that main.
- **Analogue**: that Palmira's main was double in the FA era (2004
  timetable); today's crossovers and loop as the FA-era ones; the 2004
  block stations either side.
- **Assumed (invented)**: switching past a starting signal with no train
  ahead, treated as asking line clear (bell code 2, light engine, class
  beat 4). **This gap is exactly Palmira's east-end shunting**: the
  yard's loop leads out onto the north main, the eastbound departure
  track, so every pull past the east end's starting signal falls in it.
  Tom may want to decide it for #336 step 3.

## Not found

- An FA timetable, working appendix (*Apéndice*) or station diagram
  stating Palmira's double track, its crossovers or its signals.
- FA's block stations between Alto Verde and Mendoza.
- A RITO procedure for switching past a starting signal with no train
  ahead.
- When the double track near Junín and Rufino was laid and singled (#350).

## Sources

- FA, *Reglamento Interno Técnico Operativo* (RITO), 1958 text with
  amendments to May 1993, argentina.gob.ar/sites/default/files/rito.pdf
  (project files `research/fa-operations/rito-1993.pdf`): definitions,
  art. 29, 42, 44, 58, 60–64, 80, 85, 107, 108, 117, 179, 248, 261, 263,
  264, 287–289, 299, 314, 315, 337, 368–371, 379. Read 2026-12-30.
- *Reglamento General de Ferrocarriles*, decree 90.325 of 12 September
  1936, updated to 31 December 1995, art. 54 and supplement (project files
  `research/turnaround/sources/rgf-1995.pdf` and
  `rgf-suplemento-1995.pdf`).
- América Latina Logística, Central region, *Itinerario San Martín*
  (file name `5-2004-ALL-05-ctral-10dic2004.pdf`, 10 December 2004 by its
  name; PDF made 2009), 117 pages, divisions 31/91, 32, 35, 36/96, 41, 45.
  Found at boletos.co.nr.elserver.com; its provenance is not stated, but
  it is the operator's own working document. Copy in the project files at
  `research/double-track/all-2004-itinerario-san-martin.pdf`.
- World Bank (1979), *Staff Appraisal Report, Argentina Second Railway
  Project*, Report 2155b-AR, ¶2.17.
- en.wikipedia, *Railway block code* (read 2026-12-30); railforums.co.uk,
  *Signalling terminology: blocking back* (thread 116450).
- OpenStreetMap, the Palmira download of 2026-12-28 described in
  [palmira-yard.md](palmira-yard.md) (© OpenStreetMap contributors, ODbL),
  measured with a scratch script along the main turned 32.6°.
