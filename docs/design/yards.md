# Yards

The build is #22; the second yard is Rufino's east end (#144), the third
Palmira's (#243, designed in #336).

## Rules

- **One yard is played at a time:** Junín's east end, Rufino's east
  end (#144) or Palmira's east end (#336). Rufino has its traffic, road
  trains, jobs, industries and through trains as Junín does, with two
  authorities (`living-railway.md`, Rufino's running lines). Palmira is
  free switching for now (below).
- **Each yard keeps its own save.** Choosing one never touches another's;
  the yard last played opens at load.
- **The ↺ button opens the New yard sheet:** each yard with its day and
  time if it has a save, **Go on** to play a saved one, **Start** for one
  not yet played, and **Start <yard> again** for the one being played,
  which asks first because the yard as it stands is lost.
- **Cars between yards are trips off the map**, as at every other station
  off the map. A car pool shared by yards is not part of this.
- **No made-up yards.** The made-up yard of v0.2.2 is dropped for good.

- **At Rufino, fuel is brought out to the yard engine wherever it
  stands** (#144): there is no fuel point to drive to. For now it comes
  when the tank runs dry, as at Junín; bringing it out sooner comes with
  Rufino's jobs.

## Rufino

Rufino works by Junín's rules (`traffic.md`, `jobs.md`,
`living-railway.md`), with these differences. The roles and timetable
are #144's (Tom, 2026-12-14); the rest are implementation choices,
retunable.

- **Track roles:** 1 arrivals from every side; 2 Buenos Aires; 3 the
  ports, in set-out order (Venado Tuerto, Villa Constitución, Rosario);
  4 Mendoza; 5 San Rafael; 6 local; 7 empties and storage; 8,
  across the main, bad order; C, La Cesira's spur; S1, the Gran Sud
  store's; M, the Minetti mill's. A car another crew clears off Track 1
  goes to 7.
- **Road trains, one arrival a shift:** from Mendoza at 06:30, onto
  Track 1 at the west end; from Venado Tuerto at 14:30, in off SM-9 by
  the SM-9 siding; from Junín at 22:30, in over the crossover. Departures:
  to Venado Tuerto at 08:30 from 3, by the siding; to Retiro at 11:00
  from 2, over the crossover; to San Rafael at 16:00 from 5, **every
  other day**; to Mendoza at 18:00 and 04:30 from 4. West-end trains
  appear and vanish there, as Mendoza's do at Junín.
- **Two ways in and out at the east end**, each with its own routes:
  over the crossover (held at Coronel Roseti when refused) and by the
  SM-9 siding (held at Tarragona).
- **A departure's road loco comes from the depot**, off the map to the
  west: along the main through the station, over R16 onto SM-9, where it
  reverses clear of R17, then back by the siding onto its train. While
  it runs it holds the main and the branch, and the player can't be
  given either.
- **SM-10's stations** (Huinca Renancó, San Rafael) send their cars back
  on the arrival from Mendoza, since both come in at the west end; they
  go out on San Rafael's train.
- **Two industries load hoppers**, any hopper on any spot, as Junín's
  elevator: **La Cesira's grain shed** on C, for Villa Constitución and
  Retiro, and an **invented grain store on S1**, by the old Gran Sud
  station, for Rosario. C leaves Track 7 at R4 facing west, so a set-out
  runs round on 6 and 7 by R3. S1 faces east off the Venado Tuerto line:
  a set-out goes out past R19 on the branch (the branch held) and sets
  back in. S2 is a free track. Their empties wait on Track 7.
- **The Minetti flour mill** (real, 1916–1996) is on the map on an
  **invented spur, M** (Tom, 2026-12-26, #144; research in
  `docs/reference/rufino-industries.md`), with Junín's Tassara's traffic:
  bagged flour to Retiro in box cars, 6 a week, and wheat in hoppers, 4 a
  week, from Huinca Renancó. It unloads the hoppers and loads the box
  cars, any car on any spot, by the next shift change. M leaves the main
  at R20, east of R16, facing west, and runs 176 m south-west to a buffer
  by the mill's silos: a set-out holds the main, goes out over the
  crossover past R20 and sets back in. Its cars wait on Track 6. The
  switch's place, its name (after R19, so the others keep theirs), the
  spur's line and Huinca Renancó are implementation choices, retunable.
- **Rufino's other loads** (merchandise and materials in) are unloaded by
  the shift-change placeholder, on Track 6.
- **The yard engine starts on the ladder** between R5 and R7, off every
  yard track and every road route.

## Palmira

Palmira's east end is built in #336's order of work; step 1, its track as
free switching, is in. Its track and how it was laid are in
`docs/reference/palmira-yard.md` ("How the east end became game track").
Until step 2 (track roles, traffic, road trains, jobs and the repair
siding), these hold; all are implementation choices, retunable:

- **Cars stand, with no traffic.** 24 cars stand on the yard tracks, each
  billed to storage, and every yard track is the storage block, so a car
  standing clear on any track is where it belongs: a sort job opens at a
  shift change only for cars left on a lead or short of a fouling point.
- **One authority covers both mains**, their two crossovers and SM-27, as
  Rufino's main covered its branches before #143. The double main's own
  rules are step 3, after #335. SM-26 leaves the south lead, not the main,
  so for now it is worked as yard track.
- **The South Yard is reached off the lead**, at P55, and joins the north
  main at its east end, P68; the yard engine can run through it onto the
  main. An invented crossover east of SM-27 (P70, P71) brings a train
  from the east off the south main to P68, since trains run on the left
  (RITO art. 248, #335); Tom can overrule it on #336.
- **Fuel is brought out to the yard engine wherever it stands**, as at
  Rufino; the depot is off the map to the west.
- **The yard engine starts on the lead** between the ladder and the spurs.
- **The Map's outermost step shows only the station** until the lines out
  of Palmira are drawn (#353).

## Open

Nothing open.
