# Decisions

Design calls Tom has made, newest first, with where they were made. The
values these produced live in CONFIG and WORLD DATA in `index.html`.

## 2027-01-01: The shunter waits for the train to settle (#410)

Made in this project thread, on a decision card: option A of three. Built
in #431 (v0.44.14), in [design/disposition.md](design/disposition.md).

- **Asked to uncouple straight after shutting off, the shunter waits**
  for the train to stand, then does his work, rather than the player being
  refused and told to wait, or having to ease back onto the buffers. His
  seconds start once every vehicle of the train stands; opening the
  throttle calls him off. The game's own notice says "shut off and
  uncouple", and RITO 1993 art. 174 a 6 has the couplings eased with the
  train stopped before uncoupling (sourced; art. 401 b 1, the shunter not
  going between coaches until they're fully stopped, applied to freight
  is analogue). How slow counts as settling (`SETTLING_SPEED`) is
  retunable.

## 2027-01-01: A through train due at the start is already on its way (#409)

Made in this project thread, on a decision card: option A of three.

- **A through train due at the map inside the offer lead of a new yard's
  start (06:00, day 1) is already on its way**: it is offered at once and
  reaches the map at its booked time, rather than not running until day 2
  or its time being moved. Rufino's 7102, booked 06:00, is the case. A
  real railway doesn't start at 06:00; a train due at the map's edge then
  has been running for hours (invented: the day-1 start is the game's).
  Rule in [design/living-railway.md](design/living-railway.md).

## 2027-01-01: Palmira's crude empties stand east of the station (#405)

Made in the project chat ("Agreed, go ahead", to the coordinator's
picks). Built in #386 (v0.44.1).

- **The crude empties (7202) stand just east of the station**, their tail
  at Track 2's shunting-limit board, in place of abreast it. Track 2
  can't run on west like the mains without bringing in another switch,
  for one train. The trains on the mains stand abreast the station, as
  decided on #385; the loaded crude stands on S4 (#381).

## 2027-01-01: Derailment isn't coming back; it stays logged only (#14)

Made in the project chat on 2027-01-01, when the design calls left were
listed: "we are not bringing back derailments, we should be using them
as logs for now". Confirms the 2026-12-30 call below.

- **A trail-through stays flagged and logged only** (#14, v0.30.0):
  nothing is damaged and nothing derails. Derailment isn't on the list
  of design calls to bring back; the damage and derailment rule in
  [design/results.md](design/results.md) stays written down, unbuilt.

## 2027-01-01: The camera's lead holds standing and is the same at any speed (#407)

Made in the project chat ("Agreed, go ahead", to the coordinator's
picks). Built as shipped in 0.44.6 (PR #408), in
[design/view.md](design/view.md).

- **Standing, the view holds where the run left it**, rather than drifting
  back to the middle, so a switch or car doesn't move under the player's
  finger.
- **The lead is the same at any speed above a creep**, rather than growing
  with speed: yard speeds are low, and a fixed lead is easier to read. How
  far it leads, how fast it eases and the creep speed stay retunable.

## 2027-01-01: The camera leads the loco (#407)

Made in the project chat ("a new camera, that offsets the view towards
the direction of movement"). Built in the pull request for #407, in
[design/view.md](design/view.md).

- **Following, the view runs ahead of the loco in the direction it
  moves**, in place of keeping it in the middle of the screen (#136). How
  far, how fast it eases and the creep speed are Claude's choices,
  retunable; holding standing and a fixed lead were Tom's calls, in the
  entry above.

## 2027-01-01: Palmira's mains run on further west; pulling past the starting signal is asking for the main (#385, #381)

Made in the project chat ("Yes", to the coordinator's picks). Built in
the pull request for #385, in [design/yards.md](design/yards.md).

- **Palmira's two mains run on to 350 m west of the station** (#385), 250 m
  past the rest of the slice's west cut, so a through train stopped at the
  station stands all on the map. Chosen over leaving the trains standing
  at the map's edge and over standing them east of the station, which
  would put them in the wrong place (except the crude empties, #405).
- **Pulling out past the east end's starting signal with no train ahead
  is asking the station for the north main** (#381), as built: the RITO
  gives no procedure for it (`reference/fa-double-track.md`), so this is
  the research's assumed reading, a safe default, marked invented and
  retunable if a source turns up.

## 2027-01-01: Palmira's two mains are an authority each (#381)

Made on a decision card in the project thread, as Claude recommended.
Built in the pull request for #381, in [design/yards.md](design/yards.md)
and [design/living-railway.md](design/living-railway.md).

- **Each of Palmira's mains is its own authority**, the north main (with
  SM-27) and the south main, asked for and reported clear on its own, as
  Rufino's main and branch are (#143). With trains on the left (RITO art.
  248), a through train needs only the main it runs on, and crossing a
  main waits only for a train accepted on that main (art. 63 c, d;
  [reference/fa-double-track.md](reference/fa-double-track.md)). A move
  over a crossover needs both. Chosen over keeping one authority for both
  mains, under which any through train on either calls the player off.

## 2026-12-31: Palmira's Buenos Aires trains on Tracks 6 and 7; Rufino's Track 7 kept clear of R4 (#336)

Made in the project chat ("Ok", on the coordinator's picks). Built in
PR #374 (0.43.0), in [design/yards.md](design/yards.md) and
[design/traffic.md](design/traffic.md).

- **Palmira's departures to Retiro and La Paternal are made up on Tracks 6
  and 7**, not on 3 and 4 as #336's table had them. Neither 3 nor 4 holds
  a 30-car train (room for about 23 box cars and 26 tanks), and the
  30-car limit (2026-12-30, below) outranks the table, which was marked
  retunable. Mendoza's train moves to Track 3 and storage to Track 4.
  Chosen over keeping the table and capping those trains at what 3 and 4
  hold.
- **At Rufino, crews' cuts on Track 7 stand clear of R4**, the switch to
  La Cesira's spur, which leaves about 10 cars of storage room instead of
  22. A cut over R4 would block the spur, so every call there would need
  extra shunting. If storage proves short in play, room is to be found on
  another track.

## 2026-12-31: East-end departures leave short; when one counts as left; a standing cut refuses as yours (#287, #329, #349)

Made in the project chat ("Agreed"), each as Claude recommended. #287
and #329 were built that way in #343, pending this call.

- **A car red-labelled after the road loco has coupled on stays, and the
  train leaves short** (#287): the road crew cuts it off with the cars
  beyond it, which wait for the next train; light, if it was the first
  car (invented). Chosen over waiting for the fix (RED_FIX_TIME), which
  holds every east-end departure behind it. Basis: a red label means the
  car must not move (MR 4-001 art. 4); trains were cut down when needed
  (RITO art. 224); connections wait for passenger trains only (art. 226);
  and "missed connections are recorded, trains not held" (#47).
- **A departure counts as left when it clears the map, less its running
  time** (#329): the register line written at pull-out gets the time it
  stood stopped on sight on its way out added, to its lateness, the
  yard's part and the time it left; the job card and the cars' histories
  keep the pull-out time. Chosen over registering it only when its last
  vehicle leaves the map, which would add running time to "left". Basis:
  the departure is signalled ahead as the train leaves into the section
  (RITO art. 67 b), so time standing in the yard is lateness; the map's
  edge standing for the station's limit is an analogue, not sourced.
- **A road train refused by a cut the player left standing counts it as
  the yard loco** (#349), as a stop on sight does (#326): "Yard loco on
  the route" in the register, "your train is on its route" in the notice
  and chip (also for the player's loco, in place of "your loco is on its
  route"). A red-labelled car in the way stays "Route not clear". Chosen
  over counting only the player's train. The wording is the game's, with
  no FA source.

## 2026-12-31: Track discs may jump while panning (#334)

Made on the layout thread's decision card, the option Claude recommended.

- **A track's number disc may jump along its track while the view is
  panned** (#334), as the clear spot it would take crosses the notice,
  the clock or another disc. Accepted as is: the disc still names the
  right track, and the jumps happen only mid-pan. Remembering each
  disc's spot was tried and barely helped (24 jumps to 18 over the same
  sweeps, the largest still 320 px). Chosen over hiding a disc rather
  than jumping, or drawing the notice over discs; the recommendation's
  reason was that each brings back a problem #210 or #328 fixed.

## 2026-12-31: A stopped engine leaks its brake air; shift changes start it (#338, #311)

Made in the project chat ("Agreed", on the coordinator's suggestion).
Built in [design/traction.md](design/traction.md).

- **A stopped engine slowly leaks its brake air** (#338), over about an
  hour, and needs a short idle to pump it back up. #360 builds it with
  the brakes holding on and no power below the low mark; that is the
  implementation's, not part of Tom's call, and retunable.
- **The battery doesn't drain** with the engine stopped.
- **A shift change still brings a stopped engine back up idling**
  (#311), as well as a new game.

## 2026-12-30: 320 px is the narrowest phone width supported (#301)

Made in the project thread ("Go ahead", on the coordinator's recommendation).

- **The game supports phones down to 320 px wide** (#301), held upright,
  and so down to 320 px tall on their side. Narrower isn't supported.
  It already worked in portrait; a layout that doesn't fit that width or
  height is a bug, as #332 (the landscape controls, fixed in 0.39.6) and
  #339 are. How to fix #345 (the yard turned upright on a notched 568 px
  phone) is still open.

## 2026-12-30: Name what stopped a road train (#326, #330)

Made in the project thread ("Go ahead", on the coordinator's
recommendation).

- **A road train stopped on sight names what stopped it** on its chip,
  in the register and in a refused skip, from one cause EAST END records
  as it stops, so the three agree. Your train or your cars: "stopped:
  your train in the way", "Yard loco on the route" (counted under
  `loco`, in play and over a skip), "1101 from Retiro stopped by your
  train". A red-labelled car: "stopped: red car in the way", "Route not
  clear", "… stopped by a red car". Anything else keeps "route not
  clear". Chosen over the old "route not clear" for all of them. "Clear
  its way" was dropped, since what's in the way isn't always the
  player's to move. While the train moves, the refusal keeps "Wait for …
  to stand". Rules in [design/living-railway.md](design/living-railway.md).

## 2026-12-30: Palmira: no harvest season for now; its wine branches taken as open (#336)

Made in the project chat ("Agreed"), both as Claude recommended. These
close #336's design.

- **No grape-harvest season for now.** The 1970 figures show about a
  third more general trains in February to April
  ([reference/palmira-traffic.md](reference/palmira-traffic.md),
  section 3), but the game's days carry no date, so a season would need
  a calendar first (#342).
- **SM-26 (*Circuito Rivadavia*) and SM-27 (Tres Porteñas) are taken as
  open** in the game's years until network stage 1 (#245) dates them; if
  either closed before 1977, its trains drop out (by the 1977 rule, #66).

## 2026-12-30: Palmira's east end is played, with an invented South Yard, and trains up to 30 cars (#336)

Made in the Palmira design project thread, on decision cards, each the
option Claude recommended. The design is #336; its plan is in the
project files, `design/palmira/east-end-plan.png`.

- **Palmira's east end is played, with the South Yard**: from 100 m west
  of the station to 2,450 m east (2.55 km). The North Yard is today's
  track from OSM; the **South Yard** is drawn in, invented, as 4 tracks
  (about 430 m in the design, retunable) on the strip where the 1985
  *Playa Sur* is placed by inference (Unconfirmed;
  [reference/palmira-yard.md](reference/palmira-yard.md), section 3).
  It receives every train from the east, and cars are built into trains
  in the North Yard. Chosen over the
  east end on today's track only and the west end (the depot fan, which
  would play like Junín's).
- **Eastbound departures run up to 30 cars**, as 1970's maximum
  ([reference/palmira-traffic.md](reference/palmira-traffic.md)), for the
  Buenos Aires and ports trains; branch locals and arrivals stay shorter.
  Chosen over Junín's sizes (8 to 12 in, up to 16 out). The Performance
  check confirms the car count.

## 2026-12-30: The start-up panel's controls (#311)

Made in the project chat, on the steps proposed after the research
([reference/locomotive-start-up.md](reference/locomotive-start-up.md),
#324). Built in [design/traction.md](design/traction.md).

- **Five controls, in order**, in English with FA's names small beneath:
  Battery (*llave cuchilla*), Fuel pump (one switch for the control and
  fuel pump breakers; its gauge fills in a couple of seconds; no prime
  button), Engine control Idle/Run (*MARCHA*: Idle to start, Run as the
  start's last step), Start (*botón de arranque*, held until the oil
  light goes out; let go early and the engine stops, and must stop
  turning before another try) and Stop (*botón de parada*, held).
- **Shutdown** is the start backwards: Idle, hold Stop, fuel pump off,
  battery off.
- **No generator field switch**: one more thing before every move, for no
  play. Retunable.
- **Warm-up gates notching up**: the throttle stays at idle until the
  water reaches 49 °C, about a minute, and a skip covers it. Retunable.
- **A new shift starts with the engine idling**: the panel is for
  shutting down on a long wait and starting again.

## 2026-12-30: Start-up panel, skip past a road train stopped by what the player can't clear, sound off by default (#311, #295, #233)

Made on the project thread's decision cards, each the option Claude
recommended; #233's default then changed in the project chat.

- **The engine start-up is a short cab panel, strict, with shutdown**
  (#311): about five thumb-sized controls in the real order (battery,
  fuel pump, engine control switch, hold Start until it catches, warm-up
  before loading). A missed or out-of-order step does no damage: the
  engine won't crank or catch, and a notice says which step is missing.
  A Stop control lets the player save idle fuel. The exact steps wait
  on research into the RSD-35's real start and shutdown.
- **A skip goes ahead while a road train stands stopped on sight by
  what the player can't clear** (#295): their loco out of fuel, or a
  red-labelled car, as for through trains in #292 and #293. It stands
  through the skip, its wait the yard's, and the skip stops when fuel
  comes or the car is fixed.
- **Sound is off by default** (#233; Tom, in the project chat: "Off
  until you tap the speaker, by default"): it stays off until the player
  taps the speaker, and the choice is kept from then on. The card first
  kept it on, on the premise that a phone on silent stays silent; that
  holds on an iPhone, but Android's silent mode doesn't mute a page's
  sound, so Tom changed the pick. The on/off button stays under Pause.
  A horn with RITO's signals comes later, as #322. This settles the
  three calls the 2026-12-28 sound entry (#228) lists as still open.

## 2026-12-30: Junín's depot fuel is gas oil, 2 tanks a week (#318)

Made on the project thread's decision card, after the service-traffic
research ([reference/fa-service-traffic.md](reference/fa-service-traffic.md), #316).

- **Junín's depot takes gas oil, 2 tanks a week** (#318), not fuel oil
  at 8. Gas oil becomes a third tank service beside wine and fuel oil
  (extending the 2026-12-26 rule, #176). 2 a week is the derived ceiling
  if every road loco through Junín fuelled there; no source gives the
  real rate. Retunable.
- The card described the tanks with a yellow band. NEFA 560, read after,
  gives FA's internal-service gas oil a green body with black bands and
  dome, so the tanks are built green; that colour is the research's, not
  part of Tom's call, and retunable.

## 2026-12-30: Derailment stays flag and log only (#14)

Made in the project chat on 2026-12-28 ("No go for derailment, we're
leaving it in the backlog") and recorded on #14, then kept in the project
chat on 2026-12-30 ("I'd prefer derailment to be log only, still").

- **A trail-through is only flagged and logged** (#14), as built in
  v0.30.0. Nothing is damaged and nothing derails, although the
  spring-switch research (#183) is done and the physics check in
  [reference/fa-switches.md](reference/fa-switches.md) found
  trail-through detection sound, the two conditions the 2026-12-26 call
  waited on. The damage and derailment rule decided then stays written
  down in [design/results.md](design/results.md) in case it comes back,
  which it does only when Tom asks.

## 2026-12-30: The engine idles at 400 rpm (#309)

Recorded on the issue, which was closed as not planned.

- **Idle stays at 400 rpm** (#309), not the 440–455 rpm heard just after
  the RSD-35 cold start measured for #307. The warm idle in a second
  recording (about 405–415 rpm, measured for #310) fits 400 better, and
  moving it would mean retuning the gallop fade for no clear gain. A
  source (an ALCo 251 notch table, an FA manual) can reopen it. Figures in
  [reference/diesel-sound.md](reference/diesel-sound.md#figures).

## 2026-12-29: The engine sounds like the RSD-35 and starts itself (#307, #310)

Made on the issues: #307 after an A/B render, #310's spec on the issue,
and its notices in the project chat ("Agreed", then "Yes").

- **The engine sound is modelled on the RSD-35** (#307, "Use the RSD-35
  version"), not the GT22CW recordings it was first matched to: the
  darker colour and the ALCo gallop at idle, taken as band levels from a
  recording of an RSD-35 cold start. The recording itself stays out of
  the repository, as in #228. Research in
  [reference/diesel-sound.md](reference/diesel-sound.md).
- **The engine starts itself** (#310) on a new game and when a dry
  engine is refuelled. It cranks, catches and settles to idle in about
  13 s, and gives power from the catch. The player has no control of it
  yet; the full start-up procedure is #311.
- **Two notices show the start**, with no new HUD element: "Engine
  starting" while it cranks, and "Engine running" at the catch, when
  power comes, rather than at idle. A mark on the load meter can come
  with #311. Rules in [design/traction.md](design/traction.md).

## 2026-12-29: The map-edge board is sized for the air on; SM-9 runs on 40 m (#268)

Made in the "Build the map-edge board" thread (Tom's pick on a decision
card, of the option Claude recommended).

- **The shunting-limit board's distance is sized for trains with their
  air on** (#268): the stop from the yard's top speed under the emergency
  brake with every car braked, plus the brakes' build-up and a margin,
  about 69 m. A heavy cut shoved past it without its air may still reach
  the edge, where it stops as a cut rolling free does. Sizing for the air
  off (about 365–410 m) was turned down, as it would have needed Rufino's
  map about 300 m wider.
- **Rufino's SM-9 runs on 40 m past the map's east cut** (#268), to
  +1,490 m, so its board stands about 122 m past R19 and a loco and 6
  hoppers still fit there for Gran Sud work. Rules in
  [design/living-railway.md](design/living-railway.md).

## 2026-12-29: The loco may shove an uncoupled red cut (#302)

Made in the project chat ("I agree", on the coordinator's suggestion).

- **The player's loco may still shove a red-labelled cut it isn't
  coupled to**, as before: only a locked brake in the player's own train
  holds it (#294), and a shove against a hand-braked car is still
  physically possible. No change to the game. Rules in
  [design/disposition.md](design/disposition.md).

## 2026-12-29: A skip runs past a train held for a road train stuck on the player; a red car holds the player's train (#293, #294)

Made in the project chat ("Alright", on the coordinator's suggestion).

- **A skip goes ahead when a through train waits on a road train that is
  itself stuck on the player** while they can't act (their loco out of
  fuel), as in #292, one step removed. The train stays held, its wait the
  yard's, and the skip stops when fuel is brought out.
- **A red-labelled car coupled in the player's own train holds it**
  (#294): its brake is locked, so the train can't be driven off until
  the player uncouples the car. Rules in
  [design/disposition.md](design/disposition.md).

## 2026-12-28: A skip never runs past a held through train; notices stay on screen (#283, #292, #277)

Made on the issues (#283 and #277, "decided"; #283's refusal confirmed
"Agreed" in the project chat; #292 "Allow the skip", in the project chat).

- **A skip never runs past a through train the yard is holding** (#283).
  While one waits held for an authority, a road train or its way not
  clear, at its stand or off the map's edge, the skip is refused with a
  notice naming the train and why ("7103 waiting: way not clear"),
  rather than run up to the hold. A skip toward an event later than a
  held train's due time stops at that time. The train is never sent on
  through the player's train, and its whole wait is the yard's delay.
  Through trains that aren't held still pass on during a skip.
- **Unless the player can't clear the way** (#292): when what holds the
  train is something the player can't move (their loco out of fuel, a
  red-labelled car), the skip is allowed, the train still held.
- **A notice stays within the screen** (#277): one too wide wraps onto a
  second line, both centred, in portrait and landscape. The
  dragging-brakes notice names at most two cars; past that it reads
  "Dragging 5 cars: hand brakes on", since the car cards show which.

## 2026-12-28: A through train is held while the way ahead isn't clear (#279)

Made in the "Fix the dead stop at Rufino's branch limit" thread ("Agreed",
on Claude's suggestion).

- **A through train is held while anything not the station's stands
  anywhere on its path ahead** (#279), in either direction: off the map
  (or at the east home signal) coming in, at its stand going on. "Way not
  clear", the yard's delay. Absolute block: the station sends no train
  into a section it hasn't made sure is clear (RITO 1993 art. 62,
  Sourced; read onto the station's own running tracks, Analogue). It
  replaces #269's hold, which covered only the train's length and
  stopping distance from its edge, and keeps R17 from being set behind an
  overrunning loco.

## 2026-12-28: The way back after an overrun; a shunting-limit board at the edge (#270, #268)

Made in the "Fix the dead stop at Rufino's branch limit" thread ("Yes",
on Claude's suggestions).

- **The station doesn't put a switch back while the player's train (or a
  cut) stands on that switch's authority's track** (#270). A hand switch
  isn't reset with a train out beyond it, and a switch trailed through
  stays where the wheels left it; resetting it punished one overrun twice.
- **The map's edge gets a shunting-limit board short of it, not a
  buffer** (#268): the line runs on beyond the map. Passing the board is
  an overrun, as at a limit of authority, and past it the brakes go on by
  themselves, so the train stops over a real distance before the edge.
  What FA used to mark it is still to be found (no named board in RITO
  1993); until then it is drawn to FA sign practice and marked Invented.

## 2026-12-28: Passing a limit is an overrun; blowers and fuel follow rpm (#261, #247)

Made in the project chat ("Go ahead", on the coordinator's suggestions).

- **Passing the limit of authority is an overrun, not a hit** (#261). A
  limit is an authority limit, not a buffer: running past it breaks the
  rules, it doesn't hit anything (FA practice: passing a limit without
  permission). The hard stop goes; the train rolls on under its own
  physics, and the overrun is shown with its cause and noted on the jobs
  being worked. "Hit" stays for real objects: buffers, cars and fouled
  switches. Where the track beyond a limit is a stub or the map's edge, a
  physical buffer stop that registers a hit goes there instead; at
  Rufino's branch limit (R17) SM-9 runs on about 820 m, so none is
  needed. Rules in [design/living-railway.md](design/living-railway.md)
  and [design/results.md](design/results.md).
- **Traction motor blowers and fuel burn follow the engine's rpm** (#247),
  fuel with the load as well, not the throttle notch, as pull and sound
  already do (#239). Low priority: a few seconds' difference at each notch
  change.

## 2026-12-28: Palmira is the third yard (#243)

Made in the project chat, on a decision card.

- **Palmira (Mendoza), at the end of the main line SM-D, is the third
  yard** after Junín and Rufino. Chosen over Laboulaye (the next junction
  west of Rufino, the cheaper pick), the Buenos Aires end (Caseros, Santos
  Lugares, La Paternal) and holding off. It adds what Junín and Rufino
  lack: making up loaded wine and general trains at their origin
  (Secondary; the fuel-oil trains came through from the refinery). The
  candidates are in [reference/next-yard.md](reference/next-yard.md) and
  [reference/rail-network-next-ring.md](reference/rail-network-next-ring.md).
- Its research is in [reference/palmira-yard.md](reference/palmira-yard.md)
  and [reference/palmira-traffic.md](reference/palmira-traffic.md); its
  FA-era routes lean on network stage 1's dating (#245). The design comes
  next, as an issue like #144.

## 2026-12-28: The crew-change stand at Rufino is 10 minutes (#249)

Made in the crew-change project thread ("10 minutes").

- **A crew change at Rufino stands 10 minutes, not 15** (#249), from a
  derived estimate (handover, the new crew's check of the loco, the
  guard's change at the rear); no FA source gives the time. Assumed,
  retunable. It covers the fuel-oil trains on the loop and *El
  Sanrafaelino* on SM-10's own track. Supersedes the 15-minute stand in
  the 2026-12-26 entries below. Research in
  [reference/rufino-crew-changes.md](reference/rufino-crew-changes.md#how-long-the-stand-takes).

## 2026-12-28: Pull follows the engine's rpm (#239)

Made in the project chat, answering the issue's question.

- **Pulling power depends on the engine's rpm** (#239): on a notch-up the
  load waits for the engine to run up, instead of reaching the notch's in
  about 4 s whatever the engine is doing. The simulation keeps the rpm on
  the fixed step, and the sound reads it. Chosen over leaving the physics
  alone (sound and pull disagreeing) and over a faster sound-only ramp.

## 2026-12-28: Sound, made in code and matched to Tom's recordings (#228)

Made in the "Add sound to the game" project thread.

- **The game gets sound** (#228): engine, buffers meeting, slack,
  couplings and switches first, heard from the camera, with an on/off
  button.
- **Tom's own recordings stay private**, out of the public repository.
  The shipped sounds are made in code, shaped to the spectra measured
  from his recordings (only those band levels are taken from them). For
  trying the recordings out, a page opened with `?audio` loads them from
  a local `audio/` folder beside `index.html`, which `.gitignore` keeps
  out of the repository. Chosen over committing the recordings (not
  sure they may be published) and over sounds made in code with no
  reference.
- Still open on the issue: whether sound is on by default, where the
  button sits, and a horn control. Settled in the 2026-12-30 entry
  above (#233).

## 2026-12-27: Par for set-back tracks, on-demand lines, the yardmaster's role (#204, #179, #60)

Made in the "Recommend answers to the open design calls" project thread, on
decision cards, each as recommended.

- **A set-back track's par allows for the set-back** (#204): a set-out or
  pull on a track reached by setting back from a running line (`setBack`
  in WORLD DATA: Rufino's S1 and Track M) has 2 moves more in its par, for
  going out past the switch and setting back in, as a run-round track has
  `RUN_ROUND_MOVES` (2026-12-14, #132). A 1-car set-out played in the
  fewest moves (5) then scores valid. Retunable. Chosen over 3 (one move of
  slack, since the run-round allowance was set to the moves taken in
  practice, not the fewest) and over leaving par as it is.
  The rule goes into [design/results.md](design/results.md) with the
  build.
- **Lines open only on demand aren't their own state on the Map, for now**
  (#179): about 5,000 km of FA lines were worked only on demand from 1980
  (Müller 2012, [reference/fa-line-dating.md](reference/fa-line-dating.md)),
  but the game is set in 1977 or later with no year fixed, so it may be
  before 1980, and no source names the lines.
  They're drawn as open. Revisit if a year after 1980 is fixed or a list
  of the lines is found. Chosen over a state used only for lines a source
  names, and over guessing the lines and marking them invented. Rule in
  [design/network-scale.md](design/network-scale.md).
- **The player taking the yardmaster's role waits until something needs
  it** (#60): the game keeps deciding dispositions, and the role gets its
  own issue when wanted. Chosen over designing it now, before the labels
  and shop work are built. Rule in
  [design/disposition.md](design/disposition.md).

## 2026-12-27: Slack is felt on hard blows only (#37)

Made in the "Build the quick UI changes" project thread, on a decision
card. Rule in [design/results.md](design/results.md).

- **The slack notice and buzz fire on hard blows**, a buffer or a cut met
  at about 2 to 5 km/h, and not on ordinary starts and stops (retunable:
  `SLACK_FELT_FORCE`). Chosen, as recommended, over also firing on hard
  starts and stops, and over parking the feature. The couplings have no
  free play, so a start or stop never builds the force a blow does.

## 2026-12-26: The owning thread marks a pull request ready (#254)

A standing project rule, relayed by the project chat; it replaces the
earlier rule that Tom marks pull requests ready for review.

- **Once a draft's review thread approves it and its findings are
  resolved, the owning thread marks it ready for review itself** and
  pushes the version commit (merge `main`, bump the version, the
  changelog entry; a docs-only pull request gets no version). No go from
  Tom is needed. **Merging to `main` stays Tom's.** A thread says "ready
  to merge" only once the pull request is out of draft. The steps are in
  `CLAUDE.md` (Working on your own, The wrap).

## 2026-12-26: How research is done (#193, #266)

Made in the project chat, agreeing to the coordinator's proposal. The tags
are defined in
[reference/fa-country-industries.md](reference/fa-country-industries.md).

- **Research is written as general FA-era practice that applies
  network-wide, with each yard as a case** (#266): what is researched for
  Junín or Rufino will be needed for every yard modelled and made
  playable. Yard-specific facts are kept clearly apart from the general
  rules.
- **Sources, in order, for FA-era (1948–1993) operations and logistics**:
  FA's rulebooks (RITO) and reports of the era, such as the World Bank's;
  other broad-gauge FA lines in the same years; pre-1948 British company
  practice, which FA inherited; today's practice only as a last resort,
  since much changed after 1993.
- **Every claim or assumption is tagged sourced, analogue or invented**,
  so it can be retuned.
- **For track, today's OSM is the minimum**: work back to what's gone (old
  aerials such as IGN and Google Earth's history, OSM abandoned and disused
  tags, ghost lines on imagery, FA track diagrams, old station plans), and
  where nothing is found draw it to standard FA practice, marked invented.
  Today's layout isn't assumed to be a cut-down FA one: some yards were
  rebuilt or got new sidings after 1993.

## 2026-12-26: A crossover lined at one end reads half and half (#29)

Made in the "Build the quick UI changes" project thread, on a decision
card, while building the route highlight. Rule in
[design/view.md](design/view.md).

- **A stretch with a switch at each end, such as a crossover, is coloured
  half by each switch** when zoomed out: lined from one end only, it reads
  half bright, half grey. Chosen, as recommended, over bright all the way
  when either end is set toward it, and over grey unless both ends agree
  (which leaves a Rufino track thrown into from one end grey). Shipped
  in 0.30.1 (PR #184).

## 2026-12-26: The whole-network map (#179)

Made in the "Argentina-scale map calls" project thread, on three decision
cards. Rules and the scope in [design/network-scale.md](design/network-scale.md).

- **How far: every station switchable is the goal**: every broad-gauge
  line drivable at 1:1 and every station on it playable. Chosen over the
  recommended Map now with a one-line trial later, the Map only, or
  drivable lines only. Ends the two-tier rule of 2026-10-08 (#52) as the
  stages arrive. The thread read it as the end point, built in the
  scope's stage order (Map, then Junín–Rufino, then wider lines, then
  stations); Tom didn't contest that, but it isn't his call. Making the
  long runs fun is designed later (#187).
- **One file**, everything parsed at start; past a measured limit
  (retunable: `index.html` over about 5 MB or a 2 s load on Tom's phone),
  regions are stored as text inside it and parsed when the player nears
  them. Keeps the one-file rule of 2026-10-08. Chosen, as recommended,
  over parsing everything always or separate region files.
- **A station generated from OSM is playable as it comes**, with default
  operations, and marked in the game as generated; research upgrades it.
  Chosen, as recommended, over a light era check before it opens, or
  scenery and timetable stops only. Asked in the thread first what
  Junín's yard took to build.

## 2026-12-26: The Minetti mill comes onto Rufino's map (#144)

Made in the Rufino industries research thread, on a decision card.
Research in [reference/rufino-industries.md](reference/rufino-industries.md).

- **Rufino's real Minetti flour mill (Molino Iris, milling 1916–1996) goes
  on the map on an invented spur**, drawn to FA practice and marked
  invented, since no track to it remains. Its traffic is Junín's
  Tassara's: bagged flour in box cars to Retiro, 6 a week, and wheat in
  hoppers, 4 a week (retunable). Chosen over an off-map destination like
  Tassara and over leaving the mill out. Where the spur leaves and its
  switch's name were left to the build: Track M, off the main at R20
  (PR 200).

## 2026-12-26: Open design calls: fuel, bad order, derailment, UI (#59, #60, #14, #29, #37, #21, #96, #176)

Made in the design-calls project thread, all as recommended: the first
seven on decision cards, each from three or four options, the last two
in words.

- **#59, Junín's fuel and materials:** fuel tanks are set out at the
  depot, on a fan track by the turntable; materials load on one of the
  two unused short tracks. Chosen over materials off the map, both off
  the map, or the placeholder. Rules in [design/traffic.md](design/traffic.md).
- **#60, bad order:** FA's labels and shop work (MR 4-001). A hard hit
  gives a blue label (may move, not load; light repair on the repair
  track), a harder one a red label (stays where it stands until fixed
  there), and shop work is billed away to Alianza or Palmira. Chosen over
  labels only, shop work only, or the placeholder. Rules in
  [design/disposition.md](design/disposition.md).
- **#14, derailment:** back, from run-through switches only. A switch
  trailed through against its setting is damaged and the next move over
  it derails; spring switches are exempt. Overspeed hits don't derail.
  Chosen over also derailing on hits, keeping it deferred, or none.
  Rules in [design/results.md](design/results.md). Later the same day:
  flag and log only (nothing damaged, nothing derails) until the research
  is done and the physics is shown to detect a trail-through correctly;
  findings in [reference/fa-switches.md](reference/fa-switches.md) (#183).
  Spring switches: none at Junín or Rufino; a switch can take an optional
  `spring` mark for later yards or a source found later. Chosen over
  picking some anyway or keeping today's push-over.
- **#29, route highlight:** at plain-line zoom the set leg is a bit
  brighter and the unset leg greyed, up to the next switch or buffer.
  Chosen over today's 25 m, or no change. Rules in [design/view.md](design/view.md).
- **#37, slack feedback:** a short notice on a hard run-in or run-out,
  plus a brief vibration where the phone supports it. Chosen over a
  shake of the cars, vibration only, or nothing. Rules in
  [design/results.md](design/results.md).
- **#21, turntable:** a simple 180° turn, locos only, taking about two
  game minutes. Chosen over an instant turn, a rotating bridge with
  invented tracks, or leaving the dead end. Rules in
  [design/traction.md](design/traction.md).
- **#96, pinch to rotate:** the play view only, reset by the north arrow,
  not saved. Chosen over both views, a saved angle, or not at all. Rules
  in [design/view.md](design/view.md).
- **#59, dangerous goods:** a fuel tank isn't placed as dangerous goods
  in the formation order yet, since Junín never sends a loaded one out
  ("go with your suggestions").
- **#176, tank service:** a tank keeps one service, wine or fuel oil, and
  only joins that service's flows; a new tank's service is picked by the
  yard's shares of tank flows ("go with your suggestions"). Rules in
  [design/traffic.md](design/traffic.md).

## 2026-12-26: A fuel train comes in while only the branch is held (#143)

Made on a decision card, from two options, raised by the review of #178.

- **A fuel train for SM-9 needs only its way in to come in**: from the
  west, only the main. It changes crews on the loop and waits there for
  the branch if the player still holds it, rather than waiting off the
  map until both are clear. Holding the branch through its time then costs
  only what's left of the hold after the 15-minute stand.

## 2026-12-26: SM-10's own track goes with the main (#143)

Made on the Rufino running-lines thread ("yes, go ahead").

- **SM-10's own track is under the main's authority**: the player reaches
  it, and Track 8 off it, only across the main at R12, so there is no
  third authority. Rufino has two: the main and the branch (SM-9).

## 2026-12-26: Where the fuel-oil trains change crews at Rufino (#143)

Made on a decision card, from four options, as the most realistic.

- **The fuel-oil trains change crews on the loop south of the main**, the
  track by the station building with a platform beside it (about 510 m on
  the map, room for a 22-tank train), not on the main or the branch: a
  station keeps its main clear for a 15-minute stand when it has a free
  loop. No source confirms which track they used (Unconfirmed; RITO 1993
  and [reference/rufino-crew-changes.md](reference/rufino-crew-changes.md)
  don't say).
- ***El Sanrafaelino* stops on SM-10's own track**, at the island
  platform, for its passengers and crew together.

## 2026-12-26: How rolling stock is drawn (#169)

Made in the project thread ("I agree, go ahead"), from the mockup of
three styles on [reference/rolling-stock-looks.md](reference/rolling-stock-looks.md)'s
references.

- **Flat paint, not shaded.** Shading barely showed at the game's sizes
  and costs drawing time on a phone.
- **About one wine tank in four in a private owner's blue** (NEFA 560
  note 4). Not dated to the FA era, so the share is retunable.
- **Detail grows with zoom.** At play zoom each kind draws its real
  outline and paint blocks; walkways, chevrons and roof hatches only from
  about 4 px/m up. Zoomed right out, a simple bar.
- **Drawn in code**, as canvas paths, not images: one file, sharp at
  every zoom.

## 2026-12-25: The Gran Sud store loads hoppers on S1 (#144)

Made on the Rufino thread, on a decision card.

- **The invented grain store by the old Gran Sud station loads hoppers on
  S1**, about 6 a week for Rosario; **S2 stays a free track**. Chosen over
  loading on both tracks, and over a store that receives box cars.

## 2026-12-25: Rolling stock paint (#169, #170)

Made in the project thread ("Agreed, go ahead"), from the references in
[reference/rolling-stock-looks.md](reference/rolling-stock-looks.md).

- **Locos: FA's photo scheme, one for both.** Hood and cab roofs dark
  charcoal (not black, so they read on the black yard), short hood and
  hood ends yellow, the red band as a thin line along each side, dark
  walkways, chevrons on the end platforms; one red for the RSD-35 and
  the RSD-16.
- **Coaches: grey roofs on all; side colours mixed per coach**, grey with
  a red stripe or NEFA 450's white and blue.
- **Tanks painted by what they carry**: fuel oil all black (derived from
  NEFA 560's petroleum row), wine grey. No grain triangles, as they're on
  the sides only.
- **Clean paint with a little fixed wear** per car, subtle enough that
  kinds read apart.

## 2026-12-24: Tapping close switches (#23)

Made on the close-switches design thread, from the options in #23 and
the FA rules on working switches in
[reference/fa-yard-operations.md](reference/fa-yard-operations.md).

- **A menu when a tap is unsure (option A)**: a tap squarely on one
  switch throws it; one with a second switch in reach, not much farther
  than the nearest, opens a menu of them. Each button shows a small
  diagram of its switch, turned as the screen shows it, with the leg it
  would be set to in the indicator colours, and its name. Chosen over
  zooming in when unsure, setting a route by track (its own issue if
  wanted) and leaving it.
- **A name flash on each throw**: after any throw the switch's name and
  new position show beside it for 2 seconds of screen time, so a wrong
  throw is seen.

## 2026-12-22: Each yard's Map shows the other's lines (#159)

Made on #144 (2026-12-14) and in the project chat (2026-12-22). Built in
PR #163; the rules are in [design/view.md](design/view.md).

- **Junín's other lines show faintly on Rufino's Map** (2026-12-14, #144).
- **Junín's Map shows Rufino's lines faintly too**, the same way, so both
  maps match (2026-12-22).
- **The other yard's lines carry small destination labels**, so the faint
  lines make sense without clutter (2026-12-22).

## 2026-12-22: Crews at Rufino (#143)

Made in the project chat ("go"), from the research in
[reference/rufino-crew-changes.md](reference/rufino-crew-changes.md).

- **Main-line freights run through Rufino** with no crew change: Junín
  crews rested at Laboulaye, past Rufino.
- **Only trains turning onto a branch change crews** there (the fuel oil
  onto SM-9, *El Sanrafaelino* onto SM-10): Rufino was a relay point with
  crews based in the town. The best fit for the evidence; no source
  confirms it either way.

## 2026-12-19: Rufino's track first, as free switching (#144)

Made on the Rufino design thread, picking the next step of #144's order
of work.

- **Rufino's track is built next as free switching**: the track, the
  yard engine and cars standing, with no trains, jobs or industries yet.
  Those come in #144's next steps.
- **On the Map, SM-10 stops at Huinca Renancó**, where the Sarmiento's
  line ends, not at Cañada Verde: a line walked passes another railway's
  line only where it crosses, as at Diego de Alvear.

## 2026-12-14: Rufino, the next yard (#144, #142, #22, #143)

Made in the project chat and on the Rufino design thread, from the
research in the project files (`research/rufino/`, now in
`reference/rufino-*.md`). The design is #144;
its rules go into design/ as each part is built.

- **Rufino is the next yard, and its east end is played**: where SM-9
  leaves for Venado Tuerto, so Mendoza's traffic splits between Buenos
  Aires and the river ports, with grain sidings to work. Chosen over the
  west end, whose turntable depot fan would play much like Junín's.
- **On the Map, SM-C runs straight from Junín to Rufino**, Alberdi a
  station on it, its branch closed in 1976 (#142). The walk also passes
  Diego de Alvear, where the Mitre's Rosario–Puerto Belgrano line crosses
  (found while building, 2026-12-19).
- **The design's recommendations stand** (Tom, "agreed"): the map from
  230 m west of the station to 1,450 m east; an invented grain store on
  the old Gran Sud tracks; the track roles and timetable as proposed; the
  fuel-oil trains run through; La Cesira loads hoppers; fuel is brought
  out to the yard engine.
- **One yard at a time, a save for each**, chosen on ↺; the made-up yard
  of v0.2.2 is dropped for good (#22).
- **SM-9 needs authority**, apart from the main's (#143). Whether through
  freights stop to change crews is still open there.

## 2026-12-14: Switch names in play (#139)

Made in the project chat. The rule is in [design/view.md](design/view.md).

- **Switch names show in play**, not only with the dev overlay, so the
  job sheet's "run round via J5" can be followed.

## 2026-12-14: Run-rounds in par, and the shunter calls the loco up (#132, #133)

Made in the project chat and thread, after the v0.22.0 play-test. The par
rules are in [design/results.md](design/results.md).

- **The layout stays; par is fixed.** Tracks E and G follow the real yard,
  and running round the cars to reach them is real switching, so the
  run-around is the puzzle at the industries, not a fault to design out.
- **Par allows for the run-around:** about 6 moves more for a job at the
  elevator or the goods shed, set-out or pull, from a flag in world data.
  Its job sheet says so: "run round via J5".
- **A move goes to one job, not to every job taken.** Moves made light go
  to the job last worked.
- **Hook up calls the loco up.** With the loco standing within about
  1.5 m of a standing cut, Hook up eases it onto the buffers, a few
  seconds longer, as a shunter calls a loco up. Notch 1 stays as lively as
  it is, and the hook's reach stays 15 cm.

## 2026-12-14: Free hits (#134)

Made in the project thread, from the v0.22.0 play-test. The rule is in
[design/results.md](design/results.md).

- **A buffer stop damages a car as any hit does:** met faster than the
  damage speed, the car goes bad order.
- **A dragged hand brake gets a notice and costs nothing.** Flat wheels
  are not built.

## 2026-11-24: Knock-on delays (#47)

Made in the project chat, from the RITO (amended to 1993; art. 215, 221,
224 to 226, 246, 278, in
[reference/fa-yard-operations.md](reference/fa-yard-operations.md#delays)).
The rules are in [design/results.md](design/results.md) and
[design/living-railway.md](design/living-railway.md#retiro-road-trains).

- **Reach: only what the game times.** A delay carries through the yard
  and onto the main on the map; off the map, a late departure only delays
  its own cars' return. Arrivals still come in on time unless the yard
  holds them.
- **Recovery: only through the yard's own slack.** No train leaves early
  when its build is done (art. 225 would allow it), and nothing is made up
  off the map.
- **Missed connections are recorded, trains not held.** A car of a build
  that misses its train waits for the next one to its block; its history
  says why, and the register's line counts them ("2 cars left for 1104").
- **A knock-on delay counts as the yard's, with its root named:** "Build
  not ready, after 1101 held outside 40 min". This refines #78's rule:
  waiting on a booked through train is not the yard's delay, **unless the
  train, leaving at its booked time, would have been accepted ahead of
  it**; then the whole wait is the yard's, "Lost its path behind 565,
  build not ready".
- **Shown in what exists:** the register, the car's history, and the
  board, where a build fed by an arrival held says so. No delay board.

## 2026-11-24: Diesel-electric traction and the RSD-35 (#117)

Made in the project thread and on #117, from the research in #116
([reference/diesel-traction.md](reference/diesel-traction.md),
[reference/locomotives.md](reference/locomotives.md)). The rules are in
[design/traction.md](design/traction.md).

- **The yard engine becomes an ALCO RSD-35**, replacing the G12, with
  figures estimated from its weight and its sister, the Renfe 313, marked
  Unconfirmed. The goal is accuracy. Supersedes "The loco models a GM
  G12 / GR12" (2026-10-08).
- **Through freights are headed by the RSD-16**, the G12 leaving the game.
- **8 notches** plus idle, replacing 0–4.
- **Rail is always dry** for now; slip and sand are built so weather can
  come later.
- **Grip falls as speed rises** (Curtius–Kniffler's shape, scaled to the
  usable 0.25 at a stand), so a hard pull slips on dry rail and sand
  matters. Asked in the thread after the first build showed dry rail never
  slipping.
- **Run dry, fuel is brought out an hour later; sand refills with the
  fuel.** Kept as proposed in the pull request.
- **At the heat limit, a protective trip:** power cuts until the motors
  cool to 80 %; the overheat counts as rough handling in results.
- **Fuel:** a gauge, and a "Fuel the loco" task at the turntable fuel
  point when it runs low, about every 4 days.
- **No maintenance mechanic** in this build.

## 2026-11-24: Retiro road trains over the crossover (#78)

Made in the project thread. The rules are in
[design/living-railway.md](design/living-railway.md#retiro-road-trains).

- **Scope:** the Retiro arrivals and the Retiro departures both run over
  the crossover; Mendoza's stay off the map at the station side.
- **Route:** the station sets and locks it when it accepts the train; the
  player only keeps it clear.
- **A train that can't come in** waits at La Oriental, off the map, its
  lateness in the register; it never blocks the main.
- **Road locos:** an arriving one goes off west at the cut; a departing
  one comes off the depot fan 20 minutes ahead.

## 2026-11-24: The dev overlay (#42)

Made in the project thread. How it shows is in
[design/view.md](design/view.md).

- **Turned on by a long press** (about a second) on the version number in
  the readout; the same press turns it off.
- **Everything shows at once** when it is on; its panel folds to one line.
- **In every release**, hidden behind the long press. No separate dev
  build.
- **Not remembered**: it starts off at every load.
- It is display only, with a **Save state** button that downloads the yard
  for a bug report.

## 2026-11-24: Job requirements for a departure (#61)

Made in the project thread, all four as proposed. Facts in
[reference/fa-yard-operations.md](reference/fa-yard-operations.md); the
rules in [design/jobs.md](design/jobs.md).

- **A departure also needs its air hoses joined through the train and
  every hand brake off** (RITO art. 367, 450). Not asked of a sort or a
  set-out.
- **Each block in a consist keeps its own ordering level** (the Retiro
  block in block order, the rest none); **the blocks go in order of
  destination** (art. 197).
- **"Left on a track"** stays: uncoupled from the loco and clear of the
  fouling point.
- **Left out for now**: art. 197's places for dangerous goods and two-axle
  cars, until the game has either (#59's fuel, or the first two-axle car).

## 2026-11-24: Results: the train register, lateness, moves (#62)

Made in the project thread. The rules are in
[design/results.md](design/results.md).

- **A train register** at Junín, a page reached from the board, with a
  line for every train through the map: number, booked and actual times,
  minutes late or "on time", and the yard's cause. Grouped by shift, each
  shift with its total minutes of delay caused by the yard, passenger and
  freight apart. Minutes only, no weights or points.
- **Timeliness sits beside the outcome**, not in it: "Operationally valid
  · 25 min late". Late never lowers the outcome.
- **A move is a change of direction** of the player's loco, not a start
  from a stand.

## 2026-11-24: Standing cuts are secured (#109)

Made in the project chat, after #33's build found that an unbraked cut
rolls out of hook-up reach when the loco touches it.

- **Cuts left by other crews have a hand brake set**, as real crews secure
  what they leave. The player secures their own.

## 2026-11-24: The *Aconcagua* and passenger trains at night (#77, #104)

Made in the project thread. Facts in
[reference/aconcagua.md](reference/aconcagua.md) and
[reference/fa-yard-operations.md](reference/fa-yard-operations.md); the
rules in [design/living-railway.md](design/living-railway.md).

- **The *Aconcagua* runs through on the main**, once each way a day: 565
  from Retiro reaches the map's east edge at 15:30, 566 from Mendoza its
  west edge at 23:30. The times are the game's (Assumed), picked so every
  shift sees two through trains.
- **An RSD-16 and 7 Materfer coaches**: F, CT ×2, P ×2, R, PA. One coach
  body labelled by FA code, 25 m long (Assumed). Grey with a thin red
  stripe and dark blue ends; the RSD-16 in FA yellow-orange and red.
- **The RSD-16 is a second loco type**, alongside the G12.
- **No conditional line clear for a passenger train at night** (RITO art.
  64 d 3). Daylight is 06:00 to 20:00, all year. At night, with the main
  not clear, line clear is refused: the train waits off the map, is
  offered again once the main is clear, and only then sets off, 10
  minutes out. Its delay is its real lateness at the map's edge, run-in
  included.
## 2026-11-24: Hook-and-screw couplings (#33)

Made in the project thread, from the coupler research in
[reference/train-physics.md](reference/train-physics.md#couplers). These
replace "Coupling needs a minimum closing speed" (Physics update, first
part) and the 5 cm of free play under Slack, for bogie cars.

- **Hook and screw with side buffers is the rule for every broad-gauge car
  and loco**, replacing the automatic coupler; not a second type beside it.
  Vehicles that meet touch buffers and push, and never couple on their own.
- **Two-axle cars use a plain chain link**, left slack.
- **Slack: nearly tight.** The screw is tightened until the buffers touch,
  so bogie cars lose the 5 cm of free play; the buffers and draft gear
  still give.
- **Hooking up takes a few seconds** of a shunter's work, as does
  uncoupling.
- **FA's 20 t and 30 t coupling rule** (MR-706 D-5) is left out for now.

## 2026-11-24: Molinos Tassara off the map (#45)

Made in the project chat, after the Junín research of 2026-11-23
([fa-yard-operations.md](reference/fa-yard-operations.md#junín)).

- **The invented grain elevator stays on the east throat.** Molinos
  Tassara, the one real rail-served industry found, stood west of the
  station, off the map, so it doesn't replace it.
- **Molinos Tassara becomes an off-map destination** cars can be sent to
  (#105).
- **Its traffic** (2026-11-24, #105): bagged flour in box cars to Retiro,
  6 a week; wheat in hoppers from O'Higgins, 4 a week (about half the
  mill's wheat; the rest by truck). Estimates, retunable.
- **Tassara cars use the west end**: a car for the mill waits on the local
  track, goes out at the next shift change, and comes back about 2 days
  later on an arrival. The moves to and from the mill stay off-screen.
- **A second daily road train to Retiro** (2026-11-24, in the project
  thread, #105): on top of the rest, Tassara's 10 cars a week overload the
  one 16-car train to Retiro, which already left full 9 days in 10. A
  departure 1102 to Retiro at 09:00 joins the timetable (time retunable).

## 2026-11-23: The Map (#53)

Made in the "Big-map view" thread, with the Big-map lab (linked in #53).
The rules are in [design/view.md](design/view.md).

- **The Map has its own zoom steps** (2026-10-13): the first is still a
  rough layout of the track; further out it turns into lines.
- **The first step keeps the turn of the yard view** that was open; the
  second and beyond lock to north (2026-10-13). Turning by hand is for
  later: #96.
- **The first step is widened** across the yard, so its tracks come apart.
- **A tap on the Map goes there**, leaving play looking at that spot.
- **Play zoom is in pixels per metre**, whatever the map's size; the Map
  replaces the old zoomed-all-the-way-out level.
- **Step 2 is the yard as straight lines, step 3 the lines out of Junín.**

## 2026-10-12: A grain elevator and a goods shed at Junín (#84)

Made in the "Stage 3 planning" thread. The rules are in
[design/jobs.md](design/jobs.md) and [design/traffic.md](design/traffic.md).

- **Both industries are invented.** No rail-served industry at Junín was
  found (#45), so a grain elevator (acopio) and a goods shed (galpón de
  cargas) stand in, to be replaced if research finds real ones. The
  elevator takes Junín's grain (20 hoppers a week); the shed unloads
  merchandise and wine in casks and loads small lots (about 38 box cars
  a week). Chosen over the elevator alone. Fuel and materials stay on the
  shift-change placeholder.
- **They go on two east-throat tracks**, added back to the map from the
  OSM export, rather than the two short tracks already on it. Their real
  use is unknown, so the assignment is a liberty.
- **Exact order is at the shed**: each car goes to its consignee's door.
  At the elevator, hoppers are interchangeable, so any spot does.
- **6 spots each.** The elevator loads a cut by the next shift change
  after its set-out (chosen over a time per car); each shed door works its
  car in 2 hours (assumed); a pull opens when the work is done.

## 2026-10-12: Traffic plan and waybill cycle (#50, #86)

Made in the "next step after the fixes" thread. The rules are in
[design/traffic.md](design/traffic.md); the figures in #50.

- **Rates are derived from the timetable, which stays as it is.** Every car
  that leaves toward one side comes back from that side, so the single
  Retiro departure (16 cars) and the single Mendoza arrival (12) cap the
  traffic at about 190 cars a week each way. A second Retiro departure was
  turned down. The flows (128 loaded cars a week) are estimates; the first
  draft was sized by feel and was about 5× too low.
- **The road trains carry wagonload traffic.** FA's bulk (wine in tank
  cars, most grain in block trains) moved in through trains, the game's
  through freights (#56). Research: [fa-freight-traffic.md](reference/fa-freight-traffic.md).
- **Away time follows FA's car turnaround**: 18 days on broad gauge (1979
  target). Round trip from Junín about 8 days for O'Higgins, Membrillar and
  Vedia, 12 for Retiro, 16 for Mendoza; the split by distance is assumed.
  The fleet grows to about 350 cars, most of them away.
- **Short arrivals are topped up from a pool** of San Martín cars elsewhere
  on the line, chosen over running short or smoothing. FA cars kept a home
  line (RITO art. 415), so the pool is the line's, not FA's whole network.
  Cars no flow needs return to the pool after unloading; a car 60 days in
  the pool is dropped from the save.
- **Top up only flows short of cars** (decided while building, PR #87).
  Topping every arrival up to 8 jams the yard: the two Retiro arrivals
  then bring at least 16 cars a day, the one Retiro departure's whole
  cap, and in 90-day runs track 1 filled and arrivals were held for days.
  So arrivals now vary from 1 to 12 cars (about 9 on average), and the
  pool steps in only when the plan is short. Chosen over a second Retiro
  departure or a lower minimum.

## 2026-10-12: Junín specifics are assumed; stage 3 split (#45, #50)

Made in the "next step after the fixes" thread.

- **What wasn't found about Junín is assumed**, not waited for: track
  roles, block order, industries, traffic and paperwork fields. Each
  assumption is marked **Assumed** in [reference/](reference/README.md)
  with what it rests on and what would replace it; the list is in
  [fa-yard-operations.md](reference/fa-yard-operations.md#assumed-for-the-game).
  #45 stays open as background research and blocks nothing.
- **Stage 3 is split**: #50 is the traffic plan and waybill cycle, with no
  map change; #84 is an industry at Junín (a grain elevator, assumed) with
  set-out and pull jobs. Knock-on delays (#47) come after both.

## 2026-10-09: Main-line traffic and authority to move (#56, #57)

Made in the "#56 and #57" thread. The rules are in
[design/living-railway.md](design/living-railway.md).

- **The main is off limits unless authorized**, after the train-sim
  practice Tom knows: ask, wait for authority, report back when off. In
  FA's terms the station grants it, and the main's hand switches are
  padlocked lying for the main (RITO art. 154).
- **Asking gives a time estimate** (10, 20 or 30 minutes); the station
  refuses if a train is due in it. Each authority is one use; overrunning
  is noted on results.
- **Through trains are real trains on the map**, offered 10 minutes
  ahead, held at the home signal when the main isn't clear, the wait the
  player's delay. No wreck.
- **Freight only in the first pass**; the *Aconcagua* waits for coaches
  (#77). Retiro road trains over the crossover later (#78).

## 2026-10-09: Main line as track (#44)

Made in the "#56 and #57" thread. The single-track main runs from the
yard's west cut to 1 km past the crossover, joined to the head-shunt by
Junín's real crossover, open to the player until #57 (built in v0.9.1).

## 2026-10-09: Jobs stage 2, road trains (#49)

Made in the "Stage 2" thread. The rules are in
[design/traffic.md](design/traffic.md) and [design/jobs.md](design/jobs.md).

- **Road trains appear and leave at the yard tracks' cut-off west end**,
  their road locos off the map. Main-line traffic and authority to move
  (#56, #57), being designed alongside, may later bring them in over the
  lead.
- **Track 3 becomes the arrival track**; the local block keeps track 4
  only. Tracks 1 (Retiro) and 2 (Mendoza) are blocks and departure tracks.
- **One arrival and one departure a shift**, directions alternating;
  arrivals 8–12 cars, departures at most 16 (fits the head-shunt).
- **A build job** puts its train on its track as one coupled cut, nothing
  else in it, no bad-order car, the Retiro block in order. Taken and late,
  the train waits for the player; an arrival waits outside while track 3
  is occupied.
- **Cars off the map** come back on a later arrival with their load
  flipped; Junín's unloading and loading happen at shift change.
  Placeholders until #50.

## 2026-10-09: Traffic sources for the FA era (#45)

Made in the "FA classification research" thread. See
[fa-yard-operations.md](reference/fa-yard-operations.md).

- **The era stays FA, 1977 or later.** Tom would switch it if research
  on what the network moved proved too thin.
- **Traffic is mixed from two sources**: the product mix, seasons and
  destinations may come from modern data; the kinds of traffic and
  trains (livestock, boxcar merchandise, small lots, pick-up freights)
  come from FA's own rulebook. Volumes are estimates, labelled as such.
  Modern operation (mostly block trains) isn't carried back.

## 2026-10-09: Jobs stage 1 on the east end

- **Yard tracks get destination blocks** (#48): 1 Retiro, 2 Mendoza, 3–4
  local, 5 storage, 6 empties, 7 repair. The fan holds locos only; the
  lead and head-shunt are for switching. Replaces the fan track roles.
- **A stage 1 job** classifies named cars onto their block tracks, the
  Retiro block in block order, due at shift change.
- **Placeholder dispositions** until #45: waybill destination to its
  block, bad order to repair, otherwise stay.
- **A coupling above 5 km/h damages the car** (bad order); "inefficient"
  is over 1.5 × a par of cars handled plus blocks. Both retunable.
- **The game clock is its own issue** (#70), not urgent.

## 2026-10-08: The east end of Junín (#44)

Made in the "new map" thread. See
[junin-yard.md](reference/junin-yard.md).

- **The next map is Junín's east end**: the ladder where seven yard tracks
  meet one lead, the yard tracks cut short at a buffer, the depot fan
  where it really leaves, and the lead cut at a buffer as a head-shunt.
  The main line is drawn but isn't track. Free switching; jobs come later.
- **The fan is laid again for accuracy**, following OSM, and the first
  game fan is discarded. Its track numbers change, so #48's track roles
  need mapping onto the new ones.

## 2026-10-08: The rail network (#52)

Made in the "#52" thread. See
[rail-network-junin.md](reference/rail-network-junin.md).

- **"Active" means track in the FA era**: OSM `rail` plus `disused`, not
  `abandoned`.
- **Two tiers**: the network as a line graph; full track only in yards
  that are played.
- **First area**: every line out of Junín to its next junction.
- **The graph goes in WORLD DATA**, made by a script in the repo, so the
  game stays one file.
- **Research first**: no game change until the overview (#53) or
  main-line traffic (#56) needs the network. #44 stays first for jobs.
- **The game is set in 1977 or later** (#66): the Pergamino–Junín line
  (SM-5), which stopped in 1977, is closed. No exact year is fixed.

## 2026-10-08: Railway operations

Made after Tom's operations summary, in the "Jobs" thread. These rework
the job calls below; the current rules are in [design/](design/README.md).

- **Traffic first, jobs second.** Traffic exists on its own; a train
  arriving is a traffic event. Disposition decides what happens next to
  each car or block, including staying put; jobs are the work that
  follows.
- **The game decides dispositions**, as a yardmaster's instructions; the
  player may take that role later.
- **Requirements, not arrangements.** Each block has an ordering level:
  exact, block, or none, set by whoever needs the cars.
- **Results are an operational assessment**: correctness, efficiency,
  timeliness, operational validity. Rough handling is a consequence (a
  damaged car goes bad order), not a score.
- **Three documentation layers:** history in `reference/`, rules in
  `design/`, the minimum simulation in issues and code.
- **OpenRailwayMap is the standard map reference.**
- Later: main-line traffic (#56), authority to move (#57).

## 2026-10-08: Freight cars

- **Tapping a car opens its card**: line and number, kind, load, tare and
  load limit as stencilled, with its hand brake as a button. Replaces
  tapping a car to set its hand brake (#18).
- **Car marks: both kinds** (#54). Most cars carry FA's unified panel
  (monogram and type code, NEFA 555); a few not yet repainted keep their
  line's initials. See [fa-freight-cars.md](reference/fa-freight-cars.md).
- **Paint: FA's colours** (#64). Box, grain and open cars all FA grey,
  told apart on the card rather than by colour; the container flat yellow,
  the gasoil tank black with a yellow band. Cars still in line marks keep
  an older brown.

## 2026-10-08: Jobs

Made in the "Jobs" design thread; the full rules are in #35, built in
three stages (#48, #49, #50).

- **A job is one operation**: the chain of tasks a piece of work needs
  (pull from an industry, set out, bring to the yard, build a consist,
  leave cars on a track, take a consist apart, sort the yard for the next
  shift). It can span the yard and the industries near it.
- **Cars live on across days**, each with a waybill naming its next
  destination, so a player can follow one car through its cycle. Traffic
  comes from a plan in WORLD DATA: industries' rates and a road-train
  timetable.
- **The player takes as many jobs as they like** from a job board. Work
  they don't take is done off-screen when due; other crews on the map are
  backlog (#46).
- **Time runs at real time**, with skips to the next event or to a
  10-minute mark, only when nothing the player could touch is moving.
- **A job sheet** states the end result, grouped by task, a line per car
  that ticks itself. Weights go on a consist page for trains being built.
- **Nothing fails**: jobs have due times, lateness is recorded and the
  train leaves late. The report scores time, rough handling and moves.
  Knock-on delays later (#47).
- **Stages**: 1. clock, board, sheet and "sort the yard" on the fan;
  2. bigger map (#44), road trains, consists; 3. industries and waybills.
- **How yards work** is researched from real FA practice (#45).
- **Stage 1 on the fan** (#48): tracks get destination blocks (1 Retiro,
  7 Mendoza, 2–3 local, 4 repair, 5–6 storage); a sort job puts named cars
  on their block tracks by a time, the Retiro block in order; three 8-hour
  shifts from 06:00; a history log per car; clock and Skip at the top, the
  sheet sliding up from the bottom.
- **The map grows by only what jobs need** (#44); mapping every active
  rail is the long-term aim (#52). Play happens zoomed in, following the
  loco, with zoomed out as an overview (#53).
- **Trains are capped shorter than real**, about 15–20 cars (≈ 250 m), so
  tracks shrink; retunable. The option kept: real train lengths (40 cars
  ≈ 600 m, unchecked) if the map grows enough.

## 2026-10-08: Saving

- **The whole yard is saved as it stands**, mid-move included, every 5 s
  of play and on leaving the page; no save button (#13).
- **New yard** (↺, under Pause) starts over, after asking.
- **A restored yard opens paused.** A save that no longer fits the yard
  is dropped for a fresh one.

## 2026-10-08: Slack

- **Each vehicle moves on its own**, joined by couplings with about 5 cm of
  free play and a stiff draft gear, so a loco starts a cut one car at a
  time and a cut runs in on the loco brake (#26). Replaces the one rigid
  train of Physics A–H.

## 2026-10-08: Physics update, first part

Made in the "Realistic physics update design" thread. These replace
Physics D, F and G below.

- **Real drag per car** from load and bearings (Davis equation), not the
  tight yard setting (#25).
- **Real curve drag** on the Junín curves (#16).
- **Air isn't connected on coupling.** The train brake works only on cars
  whose air runs back to the loco and has charged (#17).
- **Tapping a coupling opens a small menu**, Air and Uncouple (#17).
- **Hand brakes on every car**, set or released by tapping the car (#15).
- **Coupling needs a minimum closing speed**, or a shove hard enough. A
  gentle touch only pushes (#30).
- Next: slack (#26). Later: derailment (#14), hook-and-screw couplings
  (#33).

## 2026-10-08: Switch indicators and track look

- **Switches show their position after FA practice** (RGF art. 100): a
  green disc when set normal, a yellow triangle on black when reversed.
  The triangle points along the set leg.
- **The unset leg fades** for its first stretch past the switch.
- **Track is drawn as rails and ties when zoomed in**, and as a single line
  zoomed out, where rails would crowd. See
  [switch-indicators.md](reference/switch-indicators.md).

## 2026-10-08: Junín depot fan

- **The yard is the depot fan at Junín**, from OpenStreetMap: seven
  dead-end tracks and a turntable spur off one lead. Chosen over the east
  throat. See [junin-yard.md](reference/junin-yard.md).
- **The turntable doesn't turn** for now; its spur is a dead end (#21).
- **A north arrow** sits in a corner of the view.

## 2026-10-08: Controls (PR #4, v0.3.0)

- **Reverser** (Fwd / N / Rev, cab end first is forward) sets direction;
  the throttle runs 0–4.
- **Strict reverser rules**: it moves only when stopped with the throttle
  shut, the throttle won't open in N, and the loco starts in N.
- **An arrow on the loco** shows the set direction.
- **Control buttons** a bit smaller (44 px).
- **Zoom buttons at the top left**; zoomed in, the view follows the loco
  and a drag pans.

## 2026-10-08: Curves and a bigger yard (PR #6, v0.2.2)

- **Turnouts at 25° and tracks 12 m apart**, against a real yard's ~7° and
  ~5 m, so it reads on a phone. All curves 50 m radius. A 50 m headshunt
  that fits the loco and two cars. The yard it shaped was replaced by
  Junín's depot fan, and then the east end (#44), laid from OpenStreetMap.

## 2026-10-08: Setting and loco

- **Setting is Argentina.** Locos, cars and naming stay within Argentine
  railways. Naming reference:
  [argentine-rolling-stock-naming.md](reference/argentine-rolling-stock-naming.md).
- **The loco models a GM G12 / GR12**, over the Class 08 and SW1500
  (PR #5, v0.2.1). See [locomotives.md](reference/locomotives.md).

## 2026-10-08: Physics (PR #3, v0.2.0)

- **A. Throttle** gives force over mass, not a target speed. Weight matters.
- **B. Hard hit** (above coupling speed) is a jolt and the vehicles bounce
  apart. No derailment.
- **C. Running through a switch** set against you pushes it over. No
  derailment.
- **D. Uncouple** by tapping the gap between two vehicles.
- **E. Brakes** are notched levers, plus Emergency and Release buttons.
- **F. A car cut loose** rolls free with no brakes. Hand brakes may come
  later.
- **G. Drag** uses the tight yard setting (a 10 km/h cut rolls ~60 m), not
  realistic drag (200–400 m). See [train-physics.md](reference/train-physics.md).
- **H. Train brake** builds up over a few seconds.
- Out of scope for now: slack between cars, gradients, wheel slip.

## Open questions

Pending work and open designs are GitHub Issues ([issues.md](issues.md)),
not kept here.
