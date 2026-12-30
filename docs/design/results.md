# Results

Finished work is judged by operational requirements, not by whether it
reproduces a predetermined solution. It's an operational assessment, not
an economy or reward system.

## Rules

- **Four dimensions:**
  1. **Correctness:** the required cars and blocks, and their ordering
     levels and restrictions, are satisfied.
  2. **Efficiency:** no unnecessary switching or movement.
  3. **Timeliness:** done when required.
  4. **Operational validity:** the resulting formation is usable.
- **Outcomes read as:** Operationally valid; Valid but inefficient;
  Partially complete; Incomplete; Invalid formation.
- **Nothing fails.** Late is recorded, and the train leaves late; delays
  carry on down the line (below).
- **Knock-on delays** (#47; Tom, 2026-11-24). A held arrival opens its
  break-up late, which squeezes the builds it feeds; a build not ready
  makes its departure late, or the departure leaves without some of its
  cars. Only what the game times carries a delay: the yard, the main on
  the map, and a late departure's own cars, whose trips start when it
  actually leaves. Nothing makes up time but the yard's own slack between
  an arrival and its departures: no train leaves early, and nothing is
  made up off the map.
  - **A missed car** (one of its build's cars, still for its block, not
    on its train when it leaves) waits for the next train to its block.
    The train isn't held for it. Its history says why ("Missed 1102, not
    on Track 1; waits for 1104") and the register's line counts them
    ("2 cars left for 1104").
  - **A late departure's cause names its root**: the latest arrival that
    day the yard made late and that brought cars on its build, "Build not
    ready, after 1101 held outside 40 min". With none, it is plain "Build
    not ready". Its wait counts in the shift's yard total.
  - **On the board**, while an arrival is held, each build it feeds says
    so: "1203 held outside: its cars aren't in yet".
  - Implementation choices, retunable: a build's cars are those listed
    when its job opened; a departure "would have gone ahead" of a through
    train when none is booked on the main during its run out from its
    booked time; a Retiro arrival refused by the yard reads "held at La
    Oriental", one only slowed on its way in reads "late in".
- **Rough handling is a consequence, not a score:** a coupling closing
  faster than the hard-hit speed (`HARD_HIT_SPEED`, 5 km/h) damages the
  car, which becomes bad order and needs repair: a blue label, or a red
  one over 10 km/h (`RED_LABEL_SPEED`), which keeps the car where it
  stands until it's fixed ([disposition.md](disposition.md), #273).
  Retunable.
  A car run into a buffer stop faster than that is damaged the same way,
  and a car pulled or pushed in the loco's train with its hand brake on
  gets a notice ("Dragging FA 71842: hand brake on") above 2 km/h, with no
  other consequence (#134). Past two cars it counts them instead ("Dragging
  5 cars: hand brakes on"), since the car cards show which (#277; the
  threshold is retunable).
  Overheating the traction motors until they trip also counts as rough
  handling on the jobs being worked (Tom, 2026-11-24;
  [traction.md](traction.md)). What a damaged car's label means for where
  it may go is in [disposition.md](disposition.md).
- **A run-through switch derails the next move** (Tom, 2026-12-26, #14).
  A switch trailed through against its setting is damaged; the move that
  trails through it doesn't derail, and the next move over it derails its
  leading vehicle. The derailed car stays where it is until rerailed, and
  the switch is out of use until repaired. Hits don't derail; they cost a
  label. Implementation choices, retunable: the rerailing and repair
  times, whether a derailed car also gets a red label, and how the player
  is told a switch is damaged.
  **Flag and log only** (Tom, 2026-12-26; kept on 2026-12-28 and
  2026-12-30 after the research and the physics check were done): a
  trail-through is shown and logged, but nothing is damaged and nothing
  derails. The damage and derailment above are in the backlog and come
  back only when Tom asks. It is flagged when the leading end of
  a move (the player's train, a cut not coupled to the loco, or a train
  the station drives) trails through a switch set against it: a notice
  ("Trailed through R7 against its setting"), a line on the browser
  console naming the switch, the vehicle, who moved it and how fast, and
  a line in the car's history when a car leads. The switch is pushed over
  as before. Retunable.
  **No spring switches at Junín or Rufino** (Tom, 2026-12-26, #14): every
  switch there is damaged when trailed against it. A switch in WORLD DATA
  may take `spring: true`. A spring switch trailed through lies back once
  clear and isn't damaged: that follows from the research, not from Tom's
  call, and is retunable ([fa-switches.md](../reference/fa-switches.md)).
- **Passing a limit of authority is an overrun, not a hit** (Tom,
  2026-12-28, #261). The player's train runs on past the limit of a
  running track whose authority the player doesn't hold
  ([living-railway.md](living-railway.md)). Each time it goes on it shows
  a notice ("Passed the branch limit without authority") with a buzz,
  writes a line on the browser console with where and how fast, and the
  jobs being worked note it under the result ("Limit passed without
  authority: branch at 06:05"). Like a motor overheat, it doesn't change
  the outcome. Implementation choices, retunable: the buzz, the wording,
  and counting again only once the whole train has been off that
  authority's track.
- **Passing a shunting-limit board is an overrun too** (Tom, 2026-12-28,
  #268): the board short of each map edge
  ([living-railway.md](living-railway.md)) is shown, logged and noted the
  same way ("Passed the shunting limit: the brakes went on"; "Shunting
  limit passed at 06:05" under the result), once each time the train
  goes past, again only once the whole train has been back inside it. It
  doesn't change the outcome. Implementation choices, retunable: the
  buzz and the wording.
- **A hard slack run-in can be felt** (Tom, 2026-12-26, #37): a hard
  run-in or run-out shows a short notice ("Slack ran in", "Slack ran
  out"), and the phone
  vibrates briefly where it can (not on iPhone, whose Safari has no web
  vibration). How hard counts is a CONFIG constant, retunable. No other
  consequence. It fires on hard blows, a buffer or a cut met at about 2
  to 5 km/h (a coupling force past a third of the draft gear's, about
  740 kN), and stays quiet on ordinary starts and stops, which with tight
  couplings never pass about 240 kN (Tom, 2026-12-27, #37).
- **Efficiency** is measured against a simple par, not the best possible
  solution: a job is "inefficient" when its moves exceed 1.5 × (cars
  handled + blocks). Retunable.
- **Par allows for a run-around** (Tom, 2026-12-14, #132): a set-out or a
  pull on a track the loco reaches ahead of its cars, Tracks E and G
  ([jobs.md](jobs.md)), has 6 moves more in its par (`RUN_ROUND_MOVES`,
  retunable). The set-out played through took 7 moves at the least and 9
  in practice.
- **Par allows for a set-back** (Tom, 2026-12-27, #204): a set-out or a
  pull on a track set back into from a running line, Rufino's S1 and
  Track M (`setBack` in WORLD DATA), has 2 moves more in its par
  (`SET_BACK_MOVES`, retunable): out past the switch, and set back in. A
  1-car set-out played well takes 5 moves, against a par of 3 without
  them.
- **A move is a change of direction** of the player's loco, so stopping to
  throw a switch, uncouple or set a brake isn't one (Tom, 2026-11-24, #62).
- **A move goes to one job** (Tom, 2026-12-14, #132), however many are
  taken: the one with cars in the loco's train. Moves made light, or with
  no job's cars, go to the job last worked.
  - Implementation choices, retunable: with cars of several jobs in the
    train, the move goes to the job with most of them there, the job last
    worked on a tie; moves made before any job taken is worked go to the
    first one that is; the shunter easing the loco up for a hook-up isn't
    a move.
- **Timeliness sits beside the outcome, not in it.** The headline reads
  "Operationally valid · 25 min late"; late never lowers the outcome
  (#62).
- **The train register** (#62), after RITO art. 41 and 219
  ([fa-yard-operations.md](../reference/fa-yard-operations.md#paperwork)):
  Junín's register, reached from the board, has a line for every train
  that arrives, leaves or passes through the map, with its number, booked
  and actual times, minutes late or "on time", and the cause when the yard
  caused it. Grouped by shift, each with the minutes of delay the yard
  caused, freight and passenger apart. No weights, no points. Jobs taken
  at the time still note a held train.

## Open

- Whether the par of 1.5 still fits the yard's own jobs now that a move
  is a change of direction (#62): the v0.22.0 play-test only measured the
  set-out at the elevator (#132). To be checked in play.
