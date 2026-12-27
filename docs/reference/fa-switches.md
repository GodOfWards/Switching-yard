# Switches in FA practice: spring switches and trailing through

What Ferrocarriles Argentinos' rules say about **spring switches** (*cambios
de resorte*, *cambios a resorte*) and about **trailing through** a switch
set against the move (*pasar de talón* a switch not lying for it), and
which switches at each modelled yard are spring switches. Researched
2026-12-26 (#183) for derailment (#14).

The rules are FA-wide, so they hold for every yard the game models. Each
yard gets its own section under [Yards](#yards); Junín and Rufino are the
first. A new yard adds its section and marks its switches from it.

**Decided (Tom):**
- **Derailment** (2026-12-26, #14): a switch trailed through against its
  setting is damaged and the next move over it derails; spring switches
  are exempt. Which switches are spring switches waited on this research.
- **Flag and log only, for now** (2026-12-26): until the research is done
  and the game's physics is shown to detect a trail-through correctly, a
  trail-through is only flagged and logged. Nothing is damaged and nothing
  derails yet.
- **No spring switches at Junín or Rufino** (2026-12-26, #14): every
  switch at both yards is damaged when trailed against its setting. A
  switch in WORLD DATA can take an optional `spring: true`, for a later
  yard or a source found later. Chosen over picking some anyway (no
  source) or keeping today's push-over with no damage. That a spring
  switch lies back to its setting once clear, undamaged, follows from the
  research (art. 156 b; the glossary's lever that parks in one position
  only), not from Tom's call; retunable.

**Status:** the rules are **Confirmed**, read on FA's rulebook, the RITO,
in the text that carries FA's amendments to May 1993 (the copy used by
[fa-yard-operations.md](fa-yard-operations.md#sources)). **No spring switch
at Junín or Rufino was found** in any source, so the game marks none there
(**Assumed**, Tom's call above).

## Sources

- FA, *Reglamento Interno Técnico Operativo* (RITO), text with amendments
  to May 1993: art. 26, 155, 156, 167, 271 d, 370. Project files,
  `research/fa-operations/rito-1993.pdf`. Searched for *resorte*, *talón*,
  *talonable*, *forzado*.
- FA, MR 4-002 (1972) and MR 4-001 n.º 6 (1988); World Bank, *Second
  Railway Project* (1979); Sagastume (2021), *Ferroviarios de Junín*;
  Roizarena (2026) on Rufino. Project files. Searched for the same words:
  nothing on spring switches.
- OpenStreetMap, read through api.openstreetmap.org on 2026-12-26 for
  Junín (bbox −60.975, −34.600, −60.925, −34.565: 4 switch nodes inside
  it, 3 more on ways crossing its edge) and the project file
  `research/rufino/rufino-2026-12-19.osm` for Rufino (25 switches). OSM marks a spring switch with `railway:switch:resetting=yes`;
  **no switch in either area carries any `railway:switch*` tag**, only
  `railway=switch`. That is weak evidence: OSM shows today's track, not
  the FA era's; the tag is rarely used anywhere; and OSM maps only a few
  of the switches the game has at Junín (4 against WORLD DATA's 23).
- *Glossary of terms used in these pages, English-Spanish*, mepsi.org
  (`mepsi.org/pdf/railroad-terms.pdf`, file dated 2007-09-30), terms from
  Argentine practice, many from the Río Turbio line (RFIRT).
- Puerto de Valencia, *Protocolo para realizar los cambios en los aparatos
  de vía*, AX-CO 6-01 rev. 2, 2021-02-15 (valenciaport.com). Modern and
  Spanish, not FA: read only for the names of the three ways a switch can
  take a trailing move.

## The rules

| Fact | Source | Status |
|---|---|---|
| A switch is **taken *de talón*** (trailing) when the train reaches its points from the end opposite the point tips, and ***de punta*** (facing) when it meets the tips first | RITO art. 26 | Confirmed |
| **A switch must not be passed unless it is closed in the right position**; drivers check this too where they can see it | RITO art. 156 a | Confirmed |
| **Spring switches are the exception**: they "may be passed trailing whatever position they lie in" (*pueden ser pasados de talón cualquiera sea la posición en que se encuentren*) | RITO art. 156 b | Confirmed |
| Before letting a move over a switch, the cambista makes sure its points lie right and are closed, and the driver checks too; a light engine without a cambista checks every switch itself. **Not needed for a spring switch taken trailing** (nor for one covered by a fixed signal at clear) | RITO art. 370 a, b | Confirmed |
| **A switch forced is out of use**: any switch, catch point or lock "forced or affected in abnormal circumstances is treated as broken (*descompuesto*) even if it shows no damage", and maintenance is called. A broken switch is reported at once; the station wires the Vía y Obras inspector and gang foreman (for the points) or the signal inspector (for rods and locks), and Control; the times it failed and was put right go in the train register | RITO art. 167 a, d | Confirmed |
| A switch normally taken trailing that must be taken facing (a train on the wrong road) is first clamped and padlocked unless it has a lock | RITO art. 155 c | Confirmed |
| After a train dispatched on hand signals leaves, every hand switch it took trailing is checked and put back (*revisados y regularizados*) | RITO art. 271 d | Confirmed |
| **Where FA used spring switches** (which tracks, how many): the RITO names them only as an exception and says nothing of where they were. Not found in any FA source read | — | Unconfirmed |
| In Argentine usage a *cambio a resorte* (sprung points) "does not necessarily involve the use of springs, but more usually … a hand lever weighted to self park in one position only, unlike the usual arrangement where it will self park in either position" | mepsi.org glossary | Secondary |
| Three ways a switch can take a trailing move against it: **not trailable** (the points are forced and deformed); **trailable, not returning** (pushed over without damage, they stay over until thrown back); **trailable, returning** (they go back to where they lay once the train has passed) | Valencia port protocol, §6 | Secondary (not FA) |

What this means for the game:

- **FA treats a forced ordinary switch as broken.** Trailing one against
  its setting breaks the rule (art. 156 a), and the switch is out of use
  until maintenance has seen it, even if it looks unharmed (art. 167 d,
  *aunque aparentemente no haya sufrido averías*), so it may well come
  through intact. That backs Tom's rule that a trailed switch is out of
  use until repaired, whether or not it was physically bent. That it was
  physically not trailable (the first kind) rests only on analogy: the
  Valencia protocol lists its weighted-lever (*marmita*) switches apart
  from its trailable ones (§1). That the **next move over it derails** is
  the game's own simplification; no source says what physically happened
  next.
- **An FA spring switch is the third kind** (art. 156 b): trailing it is
  normal and it lies back. The game's switches today act like the second
  kind: a trail pushes them over and they stay (`routeFrom`,
  `src/04-utilities.js`).

## Yards

### Junín

| Fact | Source | Status |
|---|---|---|
| No switch in the modelled area is named a spring switch by any source read: no OSM tag, no plan, no account | as above | Unconfirmed |
| Whether the yard ladders were hand-worked or cabin-worked: still not found ([fa-yard-operations.md](fa-yard-operations.md#working-the-switches)) | — | Unconfirmed |

### Rufino

| Fact | Source | Status |
|---|---|---|
| No switch in the modelled area is named a spring switch by any source read: no OSM tag, no plan, no account | as above | Unconfirmed |
| The east and west cabins ([rufino-yard.md](rufino-yard.md)) suggest the main-line and junction switches were lever-worked. They say nothing about the yard ladders the game models, which [fa-yard-operations.md](fa-yard-operations.md#working-the-switches) assumes are hand switches | — | Unconfirmed |

## Decided for #14: none at Junín or Rufino

**No spring switches at Junín or Rufino** (Assumed): every switch there
is an ordinary switch, damaged when trailed against its setting. It rests
on the RITO treating spring switches as the exception (art. 156 b), on no
source naming one at either yard, and on the game's switches being yard
ladders, fans and crossovers worked by the player as cambista. A switch
taken over by the station for a road or through train counts the same:
forcing a cabin-worked switch is just as much a breakage (art. 167 d).

So that a later yard, or a source found later, can mark one, a switch in
WORLD DATA would take an optional `spring: true`; a spring switch lies
back to its setting once clear. Replaced if a plan, photo or OSM tag
names a spring switch at a modelled yard.

## Does the game detect a trail-through correctly?

Checked 2026-12-26 on `main` (v0.28.0, commit d02fa71), with a copy of
`index.html` that logged every time a vehicle reached a switch on a leg
the switch wasn't set to. Not committed; the method is here so it can be
run again.

- **At load, nothing.** Laying the starting trains at either yard logs no
  trail-through.
- **12 game hours of traffic, nothing.** Stepping each yard 12 game hours
  at the fixed step, `step(STEP_SECONDS)` (2,592,000 steps of 1/60 s; no
  `skipTo`, which removes through trains without running them), with the
  player idle, ran Junín's road and through trains (a1101, d1102,
  x2401–x2403, p565) and Rufino's (d3101, d3301, a3302, f7103, x2401,
  x2402, p565) with no trail-through: the station sets their switches
  before they reach them.
- **A real one is caught once.** Also at the fixed step: at Rufino, R7
  set against the light loco, then the loco driven through it trailing:
  exactly one event, at R7, from the loco's leading end (`moveVehicle` →
  `trailSwitches`), and the switch pushed over to the loco's leg. By the
  code, vehicles behind find it already over, so a cut should log it
  once; the test ran a light loco only.

So the place to detect it is the one line in `routeFrom` where a trailing
move pushes a switch over. Points for the flag-and-log build to watch:

- **Trailing, not reaching.** `trailSwitches` also walks each vehicle's
  rear half outward, which pushes a switch over for a vehicle already
  standing across it. That only fires if a switch was set against a
  vehicle standing on it. Every path that sets a switch refuses that with
  `nodeOccupied`: the player's `throwSwitch` (`src/07-actions.js`) and the
  station's setters in `src/06c-through-trains.js` (`lockThrough`,
  `padlockSwitches`, `stepThrough`) and `src/06d-east-end.js` (`setLeg`,
  `stepRoad`). So today it
  fires only for a real trail; a build should still log only the vehicle
  end leading the move, and not while trains are being laid (`layTrain`).
- **Between two cars.** `nodeOccupied` counts a node under a vehicle, not
  one in the few centimetres of slack between coupled vehicles, so a
  switch can in principle be set between two cars of a cut, by the player
  or the station alike. Rare; the log will show it if it happens.
- **Speed plays no part.** Tom's rule has no speed in it, and neither does
  detection: a trail-through is the same at 2 km/h or 20. Hard hits stay
  with bad order (#60).
- **Saved state.** Damage on a switch is new saved state, so the build
  that adds it changes `SAVE_KEY`; flag and log alone needn't.

## Not found

- Any FA plan, track diagram or photo marking a spring switch at Junín or
  Rufino.
- An FA technical instruction (Vía y Obras) on what to do with a switch
  trailed through, beyond RITO art. 167.
- Where FA fitted spring switches as a rule (loop ends, sidings, catch
  points). What would settle it: an FA *Apéndice* to the RITO for the line
  (each station's special instructions), or a Vía y Obras standard.
