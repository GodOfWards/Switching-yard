# Yards

The build is #22; the second yard is Rufino's east end (#144), the third
Palmira's (#243, designed in #336).

## Rules

- **One yard is played at a time:** Junín's east end, Rufino's east
  end (#144) or Palmira's east end (#336). Rufino has its traffic, road
  trains, jobs, industries and through trains as Junín does, with two
  authorities (`living-railway.md`, Rufino's running lines). Palmira has
  its traffic, road trains and jobs, and its own repair siding; its through
  trains come next (below).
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

Palmira's east end is built in #336's order of work: step 1, its track as
free switching; step 2, its track roles, traffic, road trains, jobs and
repair siding; and step 3, the through trains on the double main and its
own rules (#381). Its track and how it was laid are in
`docs/reference/palmira-yard.md` ("How the east end became game track").
These hold; beyond Tom's calls on #336, all are implementation choices,
retunable:

- **Each track has a role** (after #336's table): 1 arrivals from the
  west; 2 kept clear for the crude, which comes and goes by it; 3 Mendoza; 4, and 12
  to 14 and the fan, empties and storage; 5 the ports, in set-out order
  (San Luis, Villa Mercedes, San Nicolás, Rosario), the intermediate
  stations riding with them; 6 Retiro (general) and 7 La Paternal (wine),
  the two Buenos Aires trains split by what they carry; 8 San Juan; 9
  SM-26; 10 SM-27; 11 local; D1 and D2 the repair siding; S1 to S4 the
  South Yard, arrivals from the east and SM-27, S4 kept for the loaded
  crude; L1 arrivals off SM-26. E1
  to E6 and the loops L2 to L5 are free. #336 had the Buenos Aires trains
  on 3 and 4, but neither holds 30 cars (Track 3 has room for about 23
  box cars, 4 for 26 tanks), so they take the two longest tracks of the
  main yard, and Mendoza's train of at most 20 takes 3 (Tom, 2026-12-31:
  [decisions](../decisions.md)).
- **Thirteen road trains a day**, #336's timetable: from Buenos Aires at
  05:30 onto S1 and 17:30 onto S2, and from Tres Porteñas at 10:00 onto
  S3, each run in at the east end over its locked route, stopping clear of
  the South Yard's west ladder; to Tres Porteñas (07:00), Retiro (08:30),
  Rosario (19:00) and La Paternal (23:30), each run out by the lead and
  the north main, its road loco from the depot along the north main past
  P58 and back over P57 onto its train. Mendoza's and San Juan's come and
  go at the west end, as Mendoza's do at Junín. Trains are numbered even
  eastbound and odd westbound. **SM-26's come and go
  off-screen**: its junction faces east off the south lead, which no
  yard track but L1 reaches without reversing across both mains, so its
  local arrives on L1 and leaves from Track 9 as a west-end train does.
  Running it on the map is filed for later.
- **Train sizes are each train's**: eastbound departures to Buenos Aires
  and the ports take up to 30 cars (Tom, 2026-12-30); branch and west
  trains up to 16 or 20; arrivals up to 12 to 20, with fewer from the
  branches. A road train's `minCars` and `maxCars` in WORLD DATA set them;
  Junín's and Rufino's keep CONFIG's. CHECKS make sure each train at its
  most fits where it stands.
- **The traffic plan** is about 160 cars a week (1.2 times Junín's flows,
  about twice its cars with Palmira's longer trips): wine from SM-27,
  SM-26, San Juan and Mendoza to La Paternal and Rosario, general to Retiro
  and the intermediate stations, limestone from San Juan to San Nicolás,
  merchandise west, and the empties back. No harvest season (Tom,
  2026-12-30). Most trains run 5 to 15 cars at this traffic; the cap of
  30 matters when cars are left for a later train.
- **The repair siding does shop work on the spot** (#336): a car that
  needs shop work is billed to D1 and D2, not away; set there, the next
  shift change puts it in the shop, and it comes out repaired SHOP_TIME
  later, at the first shift change after. Light repair (a blue label)
  is done there at the next shift change, as on any yard's repair track.
  Arrivals bringing cars in for repair from elsewhere (#336's 3 a week)
  are filed for later.
- **Each main is its own authority** (Tom, 2027-01-01, #381;
  [decisions](../decisions.md)): the north main, with SM-27 and the
  crossover from P58, and the south main, with the east crossover from
  P71. Each is asked for and reported clear on its own, as Rufino's main
  and branch are ([living-railway.md](living-railway.md)). Trains run on
  the left (RITO art. 248; `docs/reference/fa-double-track.md`), so a
  through train needs only the main it runs on, and the player can work
  the north main while a westbound train passes on the south. A move over
  a crossover passes onto both mains, so it needs both. Pulling out past
  the east end's starting signal with no train ahead, which the RITO gives
  no procedure for, is asking the station for the north main (the
  research's assumed reading, kept by Tom, 2027-01-01; invented,
  retunable).
- **Through trains** (#336; times, numbers and make-ups the game's): the
  fuel oil, Luján de Cuyo to San Lorenzo, Rufino's trains 7101 to 7104,
  two a day each way, each standing 20 minutes at the station for
  inspection (Palmira was an inspection station; that they stopped is
  Assumed); the crude, Malargüe to Luján de Cuyo, 7201 loaded from the
  east and 7202 empty from the west, each standing an hour for a crew
  change and inspection; and *El Aconcagua*, 565 and 566, at the platform.
  The loaded crude runs in on the south main, over the east crossover and
  the South Yard's east ladder onto S4, stands clear of its fouling points,
  then goes on west by the South Yard's lead, the lead and Track 2. The
  empties come in from the west on Track 2, stand just east of the station
  (their tail at Track 2's shunting-limit board; see below), and go on
  east by the lead and the north main. Both run over yard track, as
  the road trains at the east end do: a cut left on their way holds them,
  the yard's delay. Their times are Rufino's runs brought here, kept clear
  of the road trains at the east end.
- **Track 2 runs on west off the map**, as it really does toward the
  depot, with a shunting-limit board instead of a buffer (#381): the crude
  comes and goes by it. The other tracks cut at the west end keep their
  buffers.
- **The two mains run on 250 m further west than the yard's tracks**, to
  350 m west of the station (Tom, 2027-01-01, #385; [decisions](../decisions.md)),
  so a through train stopped at the station stands all on the map, inside
  the shunting-limit boards, and one from the west runs in to its stand.
  No switch lies on them there. Any through train standing where its path
  starts or ends at the map's edge stands inside the boards: the crude
  empties on Track 2 stand about 115 m east of the station for it (kept
  by Tom, 2027-01-01, #405).
- **No home signal at the east end**: the first switch in from the east,
  P71, is 160 m from the edge, too close for a train to stand outside it,
  so a train held from the east waits off the map at Alto Verde. From the
  west, held trains wait at Barcala, the next block station in 2004.
- **The South Yard is reached off the lead**, at P55, and joins the north
  main at its east end, P68; the yard engine can run through it onto the
  main. An invented crossover east of SM-27 (P70, P71) brings a train
  from the east off the south main to P68, since trains run on the left
  (RITO art. 248, #335); Tom can overrule it on #336.
- **Fuel is brought out to the yard engine wherever it stands**, as at
  Rufino; the depot is off the map to the west.
- **The yard engine starts on the spurs' lead**, off the lead that every
  road train at the east end runs along (#336 had it on the lead).
- **The Map's outermost step shows only the station** until the lines out
  of Palmira are drawn (#353).

## Open

Nothing open.
