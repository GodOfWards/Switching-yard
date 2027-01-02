# Living railway

The yard should feel like part of a living railway, not an isolated
switching puzzle. All of this is long-term.

## Rules

- **Other trains don't need to be jobs.** Their movements can simply
  constrain the player's work. Example: the player is switching near the
  main line, a train approaches, the main must be cleared, the player
  holds inside yard limits, the train passes, work resumes. That gives
  "can I finish this move before the train arrives?"
- **Work the player doesn't take is done off-screen** for now; other crews
  doing it visibly on the map is backlog. A crew that can't put a car from
  Track 3 on its own track (blocked or full) puts it on Storage instead,
  so the next arrival can come in; a later sort moves it on
  (implementation choice, retunable; #130).
- **The yard engine starts on the head-shunt**, past X1, clear of every
  road train's route (implementation choice, retunable; #130).

- **The railway beyond the yard is a line graph**: stations, junctions,
  distances and shape, made from OpenStreetMap
  ([rail-network-junin.md](../reference/rail-network-junin.md)). Full
  switching track exists only in yards that are played. "Active" track
  means track in the FA era, 1977 or later: in use or disused, not
  lifted, and not closed before the game's time.

- **The map's edge has a shunting-limit board, not a buffer** (Tom,
  2026-12-28, #268): the line runs on beyond the map. A board stands
  short of every edge (`EDGE_BOARD_DISTANCE`, about 69 m). The player's
  train passing it is an overrun, as at a limit of authority: a notice
  ("Passed the shunting limit: the brakes went on") with a buzz, a line
  on the browser console, and a line on the jobs being worked
  ([results.md](results.md)), once each time the train goes past. Past
  it, running or pulling toward the edge, the brakes go on by themselves,
  as Emergency does, so the train stops over a real distance before the
  edge. Backing away is free; opening the throttle toward the edge again
  puts the brakes back on, with a notice once ("Past the shunting limit:
  set back inside it"). The distance is the stop from the yard's top
  speed (29 km/h) under the emergency brake with the air on, where every
  car brakes at 0.1 of its weight, plus 2 s for the brakes and the load,
  plus a 20 m margin. A train shoved past without its air may still reach
  the edge; there, as for a cut rolling free, it stops with no damage and
  the notice "The line runs on beyond the map" once. Through and road
  trains still leave the map at its edge. The board is drawn to FA's
  fixed-board practice and is Invented
  ([fa-yard-operations.md](../reference/fa-yard-operations.md#marking-the-shunting-limit)).
  Implementation choices, retunable: the emergency application, the
  margin, the wording and the board's look. Sized for the air on, with
  Rufino's SM-9 edge moved 40 m east past the map's cut so a loco and 6
  hoppers still fit past R19 for Gran Sud work (Tom, 2026-12-29, #268).

## The main line

Grounded in FA's rulebook
([fa-yard-operations.md](../reference/fa-yard-operations.md), Authority to
move).

- **The main is off limits unless authorized.** Authority is needed for
  the running tracks only: the main and the crossover joining it to the
  head-shunt. The yard's tracks are free; the player is the yard crew,
  under the station's standing consent.
- **The crossover is padlocked, lying for the main.** The player asks the
  station for the main for a time (10, 20 or 30 minutes). The station
  grants it, unlocking the crossover, when no train is due through in
  that time; otherwise it refuses and says when the next train is due.
- **Each authority is one use.** When done, the player gets off the
  running tracks, sets the crossover for the main and reports clear; the
  station padlocks it again. Kept past the time asked for is noted on the
  results of the job being worked.
- **Through freights** pass on the main without working the yard, two
  each way a day, as real trains the game drives. Each is offered 10
  minutes before it reaches the map. If the main is clear, it runs
  through. One due at the map inside the first 10 minutes of a new yard
  (from 06:00, day 1) is already on its way when play starts: it is
  offered at once and reaches the map at its booked time, as Rufino's
  7102 does at 06:00 (#409; Tom, 2027-01-01).
- **A train finding the main not clear is held**: it stands at the east
  home signal, or waits at the station side, until the player reports
  clear. A train offered while the player holds the main calls them off.
  The wait is the player's delay, noted on the results of the job being
  worked. No wreck is possible: the train obeys the signal.
- **The *Aconcagua*** (#77), a passenger train, runs through once each
  way a day like the freights: 565 from Retiro at 15:30 from the east, 566
  from Mendoza at 23:30 from the west.
- **A passenger train gets no conditional line clear at night** (#104).
  By day it is handled like a freight. Between 20:00 and 06:00, if the
  main isn't clear when it is offered, line clear is refused: it waits at
  the station behind (La Oriental from the east, Junín station from the
  west), out of sight, and the main chip says so. Once the player reports
  clear it is offered again and sets off, reaching the map 10 minutes
  later. Its delay, noted like any held train's, is its lateness at the
  map's edge, so a refusal costs at least the 10-minute run-in more than
  a conditional line clear would have.

## Rufino's running lines

Rufino works by the main line's rules above, with two authorities and
trains that turn off the main or stop
([rufino-crew-changes.md](../reference/rufino-crew-changes.md),
[rufino-traffic.md](../reference/rufino-traffic.md)).

- **Two authorities: the main and the branch.** The main covers SM-C, the
  crossover, the link from R16 to R17, SM-10's own track (reached only
  across the main at R12; Track 8 off it is yard track) and the loop
  south of the main. The branch covers SM-9 past R17. Each is asked for
  and reported clear on its own, for 10, 20 or 30 minutes, and granted
  when no train is due on it in that time. A padlocked switch asks for
  the one it goes with; the chip shows each the player holds, and Report
  clear gives back each the player is clear of.
- **The SM-9 siding is yard track**; R17 is padlocked lying for SM-9.
- **A move from one authority onto the other needs both.** Going past
  the limit of what the player holds is an overrun (Tom, 2026-12-28,
  #261): the train isn't stopped there, it runs on as its brakes and
  physics take it. The overrun is shown ("Passed the branch limit without
  authority"), logged on the console, and noted on the jobs being worked
  ([results.md](results.md)). It counts once each time the train goes
  onto that authority's track. It isn't a hit: hits are for buffers, cars
  and switches. Beyond Rufino's branch limit SM-9 runs on about 820 m to
  the map's edge, which has a shunting-limit board short of it (below). A through train is held
  while anything not the station's (the overrunning train, or a cut)
  stands anywhere on its path ahead of it (Tom, 2026-12-28, #279), in
  either direction: one due in waits off the map (or at the east home
  signal, where that's clear), one standing at Rufino waits at its stand
  for its way on. Its cause reads "Way not clear", the yard's delay. It
  follows absolute block: the station sends no train into a section it
  hasn't made sure is clear (RITO art. 62). "Ahead" is read from its
  head, or its edge while off the map, up to its stand and the sighting
  margin past it on the way in, and to its path's end on the way on; one
  already running that comes on something left on its way still stops on
  sight (implementation choices, retunable). The station doesn't put a
  switch back while anything not its own (the overrunning train, or a cut)
  stands on that switch's authority's track (Tom, 2026-12-28, #270): a
  hand switch isn't reset with a train out beyond it, so after an overrun
  through R17 the way back to the SM-9 siding stays as the train left it.
- **A train turning from the main onto SM-9 needs both clear**; one on the
  main alone only the main. One that stands at the station needs only its
  way in clear to come in (a fuel train from the west, only the main), and
  waits there for its way on. A road train whose route runs on only one
  (Venado Tuerto's, on the branch) holds only that one.
- **Through freights on the main run straight through**, with no stop.
- **The *Aconcagua* stands at the platform on the main** for about 5
  minutes, holding the main.
- **Trains turning onto a branch change crews**, standing about 10
  minutes (#249): the fuel-oil trains (Mendoza and San Lorenzo, two a day each
  way) on the loop, in from the west and out over R16 onto SM-9, crossing
  SM-10's track at R12, and back the same way; *El Sanrafaelino* (twice a
  week each way) on SM-10's own track at the island platform, for its
  passengers and crew together. The main stays free for other trains
  while one stands on the loop or SM-10.
- **A standing train goes on once its way on is clear**: no other
  train's route or train on it. A wait on another through train is not
  the yard's delay. When the yard first holds it there, a notice says so,
  as at its offer: "Clear the way for 7201 from Malargüe", or "Clear the
  north main for …" (#384).
- **The station locks a through train's switches** ahead of it as it
  runs, and lets each go once its tail has passed. Each stops on sight
  for anything left on its way, as a road train does; such a stop is the
  yard's delay.

## Palmira's double main

Palmira's main is two tracks (#381, after #335's findings in
[fa-double-track.md](../reference/fa-double-track.md)). Trains run on the
left: eastbound on the north main beside the yard, westbound on the south.
**Each main is its own authority** (Tom, 2027-01-01), asked for and
reported clear on its own under the rules above, so a through train needs
only the main it runs on; crossing from one to the other needs both.
Palmira's trains and where they stand are in `yards.md`. A through train
that stands for inspection, or for a crew change with it, does so by the
rules for one that changes crews.

## Retiro road trains

Junín's, as below. Rufino's run by the same rules on two ways at its
east end, over the crossover and by the SM-9 siding: `yards.md`.

Retiro's road trains (#78) run in from the east over the crossover, and
out the same way, so every one crosses the head-shunt and the ladder, the
player's working space. Mendoza's still come and go off the map at the
station side ([traffic.md](traffic.md)).

- **The routes.** In: the main from the east edge, the crossover, the
  lead, the ladder, Track 3 to the buffer, loco first. Out: Track 1, the
  ladder, the lead, the crossover, the main to the east edge.
- **An arrival is offered** 10 minutes before it reaches the map, about
  15 minutes before it is due on Track 3: a notice and the main chip.
- **It is accepted only** with Track 3 clear, its route clear of vehicles
  and fouling, the main not held by the player, and no through train due
  on the main before it is in clear (#57's grant rule). Otherwise it is
  **refused** and waits at La Oriental, off the map, and is offered again
  once all of that holds, still 10 minutes out. A player holding the main
  is called off, as for a through train.
- **On acceptance the station sets and locks the route**: the crossover
  and the ladder switches on it, shown padlocked, until the train is in
  clear. The player only keeps the route clear.
- **It runs in on sight**, driven by the game: line speed on the main,
  15 km/h from the crossover on, stopping short of anything put on its
  route. No wreck. Any such stop is the yard's delay.
- **At the buffer the road loco cuts off** and goes on west, off the map,
  toward the station. The cars stand coupled and secured, and the
  break-up job opens. The station unlocks the ladder switches and
  padlocks the crossover again.
- **A departure's road loco comes off the depot fan**, light, 20 minutes
  before departure (longer where its run to the far end of its track,
  hooking on and the check don't fit in 20: Palmira's, 21, #402), once
  the build is ready (reported done, or done by another crew if not
  taken). Its route, fan to Track 7, reversing to the
  lead past J1, reversing again to Track 1, needs no main; it is accepted
  and locked as an arrival's. It couples to the east end of Track 1's cut
  and the road crew hooks up, taking the cars for the train from that end:
  any car for its block standing there, whether or not the build listed
  it when it opened, up to 16 cars; the rest wait for the next train
  (#288).
- **The station checks the train** for 10 minutes, standing: brake test
  and paperwork (RITO art. 207).
- **At its time it pulls out**, accepted as an arrival is, over the
  crossover, and leaves at the east edge. A car that got a red label
  after the loco coupled on stays where it stands: the road crew cuts it
  off with the cars beyond it, and the train leaves short (light, if it
  was the first car). The cars left say why in their history (#287;
  Tom, 2026-12-31, over waiting for the fix: [decisions](../decisions.md)).
- **Lateness goes in the register** with the yard's cause: "Refused:
  Track 3 not clear", "Route not clear", "Yard loco on the route" (the
  player's train or a cut they left standing in the way, #130; a cut
  counts since #349, as for a stop, and the notice and chip say "your
  train is on its route"), "Build not ready", "Main held". A red-labelled
  car in the way stays "Route not clear". A road train past its time
  and not yet run is listed under **Waiting now** at the top of the
  register, with how late it is so far and the yard's part, counted as
  it will be once it runs (#130).
  A road train stopped on sight keeps what stopped it as it stops: the
  player's train or cuts count as "Yard loco on the route", anything
  else (a red-labelled car included) as "Route not clear" (#326). A
  departure standing on its way out after it pulled out has that time
  added to its register line once it is off the map: its lateness, the
  yard's part and the time it left (#329; when a departure counts
  as left, Tom, 2026-12-31: [decisions](../decisions.md)). The road
  train's chip names what stopped it too: "stopped: your train in the
  way", "stopped: red car in the way", or "stopped: route not clear"
  (#326).
  Waiting on a booked through train, or on another road train, is not
  the yard's delay, **unless the departure, leaving at its booked time,
  would have been accepted ahead of that through train** (#47): then the
  whole wait but on other road trains is the yard's, "Lost its path behind
  2401, build not ready" (or "route not clear", "main held").
- **A skip** does a road train's moves at once, at their times: an
  arrival accepted is laid on Track 3 as before #78, a departure's cars
  leave at its time. A skip waits while one is moving, unless it stands
  stopped on sight by what the player can't clear: their train or cuts
  while their loco is out of fuel, or a red-labelled car. Then it stays
  where it is through the skip, which stops when fuel comes or the car
  is fixed (#295, [time.md](time.md)). A skip refused while a road
  train stands stopped on sight says what stopped it: "1101 from Retiro
  stopped by your train", "… stopped by a red car" or "… stopped: route
  not clear"; while it moves, "Wait for 1101 from Retiro to stand"
  (#330).

## Open

- Other crews on the map: #46.
- Every active rail mapped, beyond the lines out of Junín: #52.
