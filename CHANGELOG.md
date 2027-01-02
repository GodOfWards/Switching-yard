# Changelog

Newest first. One entry per version bump.

## 0.44.18

**Changed**
- A frame with the camera standing takes less work: the track numbers,
  padlocks and switch names are placed once and kept until something
  they keep clear of changes, not placed again on every frame. Most on
  Palmira zoomed out and on the Map (#394).

## 0.44.17

**Fixed**
- Rufino's 7102 from San Lorenzo, booked at 06:00, runs on the first day:
  it's already on its way when a new yard starts, and reaches the map on
  time, instead of not running until day 2 (#409).

## 0.44.16

**Changed**
- Palmira's Track 3 runs 4.25 m from Track 4 instead of 3.3 m, and
  Track 1 stays 4.25 m clear of Track 2 and the lead. The South Yard's
  tracks are 22 m longer, so S2 still holds the 407 m train from Buenos
  Aires. A Palmira yard in progress starts fresh (#427).

## 0.44.15

**Changed**
- Rufino's Tracks 6 and 7 run 4.25 m apart, just over FA's usual 4.20 m,
  instead of closing to 3.1 m near their switches. La Cesira's switch
  moves 2 m onto Track 7's line, and Tracks 2 and 3 are 4.2 m apart
  (#426).

## 0.44.14

**Fixed**
- Uncoupling straight after shutting off, as the notice for a red-labelled
  car holding the train says to, isn't refused or dropped as "the cars
  moved" any more: the shunter waits for the train to settle, then
  uncouples. Opening the throttle calls him off, and the "held by" notice
  no longer comes back once the throttle is shut (#410).

## 0.44.13

**Changed**
- Junín's Tracks 4, 5 and 6 run 4.25 m apart, just over FA's usual
  4.20 m, instead of closing to 3.2 m near their switches (#425).

## 0.44.12

**Changed**
- The yard draws faster, most of all Rufino and Palmira zoomed in: the
  track is kept as a picture and drawn again only where a switch is
  thrown or when the view changes, not on every frame (#390).

## 0.44.11

**Changed**
- A yard starts faster again: seeding its cars takes a few milliseconds
  where Palmira's took about sixty on a desktop. Nothing in play
  changes (#397).

## 0.44.10

**Changed**
- The buttons, chips, menus and sheets over the yard are written to the
  page only when they change, and the words on the job chip, the Jobs
  button, an open sheet, the main-line chip and a car's card are worked
  out five times a second, and at once after a touch, instead of every
  frame. Nothing looks or answers differently; a phone has less to do
  each frame, most with a car's card, a coupling's menu or a job's sheet
  open (#393).

## 0.44.9

**Fixed**
- At Palmira, a departure with nothing in its way leaves at its time in
  play, not a few seconds late: its road loco comes off shed 21 minutes
  ahead, not 20, since the depot is far (#402).

## 0.44.8

**Fixed**
- The benchmark page (`index.html?bench=<id>`) lists a problem when the id
  names no yard, instead of quietly timing the first yard (#400).

## 0.44.7

**Changed**
- The simulation's step is four to eight times cheaper, so a phone
  catching up after a stalled frame has far less to do. Nothing plays
  differently (#392).

## 0.44.6

**Changed**
- The view leads the loco: while it moves, the camera eases ahead of it
  toward where it is going, and holds when it stops (#407).

## 0.44.5

**Changed**
- A yard starts faster, Palmira most of all: about a quarter of a second
  of work before its first frame where it took nearly four, on a desktop;
  a phone is several times slower. Nothing in play changes (#391).

## 0.44.4

**Changed**
- The benchmark page (`index.html?bench`) also times the start-up, drawing
  at every zoom and on the Map, and a step with a through train running;
  and the Performance check times the real frame loop, with the browser's
  style, layout and drawing in it (#395).

## 0.44.3

**Fixed**
- A skip no longer makes a through train late: one due on the map during
  the skip is where its run would have it when the skip ends, running or
  standing at the station with the rest of its time to stand (#383).
- A through train held at its stand by the yard now says so with a notice
  ("Clear the way for 7201 from Malargüe"), as one held at its offer
  does; and a skip refused by a train whose way on from its stand is
  blocked says "7201 leaving: way not clear" instead of "coming in"
  (#384).

## 0.44.2

**Fixed**
- The Map's title reads whole: it sits just above the Engine button,
  lined up with it, instead of under it (#364).
- On the Map's yard step, a track number no longer covers a switch's
  dot: where there's no clear spot for it, it's left out (#366).

## 0.44.1

**Fixed**
- At Palmira, through trains stopped at the station stand all on the
  map: the two mains run on 250 m further west, and a train from the west
  runs in to its stand instead of appearing there. The crude empties on
  Track 2 stand clear of the shunting-limit board (#385). A Palmira save
  from before this version starts a fresh yard.

## 0.44.0

**Added**
- Palmira's through trains: the fuel oil between Luján de Cuyo and San
  Lorenzo, two a day each way, standing 20 minutes at the station for
  inspection; the crude from Malargüe, in from the east into the South
  Yard and out west by Track 2, and its empties back the other way, each
  standing an hour for a crew change and inspection; and *El Aconcagua*
  at the platform. Trains run on the left: eastbound on the north main,
  westbound on the south (#381).
- Palmira's two mains are an authority each: ask for the north main or
  the south main on its own, and work one while a train passes on the
  other. A move over a crossover needs both (#381).

**Changed**
- Palmira's Track 2 runs on off the map at the west end, with a
  shunting-limit board, for the crude trains (#381).
- Through trains keep to yard speed off the running track, as road
  trains do (#381).

## 0.43.4

**Fixed**
- On the Map, track numbers no longer pile up on each other: where tracks
  lie too close, some are left out, and each group's first and last (S1
  and S4, F1 and F16) show where there's room. Switch names stacked one
  above another keep a little apart, leaving one out where there's no
  room (#355).

## 0.43.3

**Added**
- Palmira's Map, at its widest step, draws the lines out of Palmira: the
  main line west to Fray Luis Beltrán and east to José Néstor Lencinas,
  SM-28 on to Espejo, and the wine branches SM-26 (round by Rivadavia)
  and SM-27 (to Tres Porteñas) (#353).

## 0.43.2

**Fixed**
- A road train refused because a cut you left standing is on its route
  now says "Yard loco on the route" in the register and "your train is
  on its route" on its notice and chip, as a stop by the same cut does;
  a red-labelled car still reads "Route not clear" (#349).
- An arrival held by your train says when it leaves for the yard, as
  one held on the track or route does (#349).

## 0.43.1

**Changed**
- The yard draws faster, most of all at Palmira, by skipping what lies
  off the screen (#352). Nothing looks different.

## 0.43.0

**Added**
- Palmira has traffic, road trains and jobs (#336). Each track has a
  role: arrivals from the west on 1, Mendoza on 3, the ports on 5 (in
  set-out order: San Luis, Villa Mercedes, San Nicolás, Rosario), Retiro
  on 6, La Paternal's wine on 7, San Juan on 8, the Circuito Rivadavia on
  9, Tres Porteñas on 10, local on 11, storage on 4, 12 to 14 and the
  fan, and the repair siding on D1 and D2.
- Thirteen road trains a day. Trains from Buenos Aires run in over the
  east crossover into the South Yard, onto S1 at 05:30 and S2 at 17:30.
  The train from Tres Porteñas comes in off SM-27 onto S3. Trains to
  Retiro, La Paternal, Rosario and Tres Porteñas leave by the lead, and
  their road locos come from the depot along the north main. Mendoza's
  and San Juan's trains come and go at the west end. The Circuito
  Rivadavia's trains arrive on L1 and leave from Track 9, for now
  off-screen.
- Trains to Buenos Aires and the ports take up to 30 cars. Trains are
  numbered even eastbound and odd westbound.
- Palmira's repair siding does shop work on the spot. A car that needs
  shop work goes to D1 or D2, goes into the shop at the next shift
  change, and comes out repaired a week later.

**Changed**
- A cut set by another crew on a track with a switch at each end stands
  clear of the far switch too, at every yard, and a car past that point
  no longer counts as clear on its track. At Rufino this keeps cuts on
  Track 7 clear of La Cesira's spur at R4.
- Saves from before this version start a fresh yard, because the saved
  shape changed.

## 0.42.1

**Fixed**
- The Engine panel shows the brake air on a gauge, and while the air
  pumps back up it reads "Pumping up air" with the seconds left; the
  Engine button's dot turns ochre meanwhile (#359).
- After a skip that leaves the brake air low, the notice saying so is no
  longer hidden by the skip's other notices (#359).
- On a short phone, a notice that comes while the Engine panel is open
  shows in the panel, where it can be read (#359).

## 0.42.0

**Added**
- Palmira's east end, a third yard to play (#243), for now free
  switching. Choose it on ↺. It has:
  - the double main line and its two crossovers;
  - the North Yard's fourteen tracks laddering into the lead;
  - the spurs D1, D2 and E1 to E6;
  - south of the mains, the loops L1 to L5 and the fan F1 to F16;
  - the Circuito Rivadavia and Tres Porteñas lines;
  - the South Yard, S1 to S4, drawn where Palmira's 1985 *Playa Sur*
    most likely stood.

## 0.41.1

**Fixed**
- A road train stopped short of something on its way names what's in
  the way on its chip: "stopped: your train in the way", "stopped: red
  car in the way" or "stopped: route not clear" (#326).
- A skip refused while a road train stands stopped says so, "1101 from
  Retiro stopped by your train", instead of asking you to wait for it to
  stand (#330).
- The train register no longer lists an arrival twice, as waiting and as
  arrived, while its loco cuts off (#325).

## 0.41.0

**Added**
- A stopped engine slowly leaks its brake air (#338). After about an
  hour stopped, the brakes hold on and the loco has no power until a
  short idle pumps the air back up; the bar's light reads "Air low"
  until then. The battery doesn't drain.

## 0.40.1

**Fixed**
- A car that gets a red label after an east-end road loco has coupled on
  stays where it stands: the train leaves without it and the cars beyond
  it, and they say why (#287).
- A departure held at the east end no longer waits forever for a car for
  its own block that its build didn't list: the road loco takes it, up to
  the 16-car limit (#288).
- Time a departure stands on its way out, stopped short of something in
  its way, now counts in the register as the yard's delay (#329). A road
  train stopped by your train or your cars is put down as "Yard loco on
  the route", no longer "Route not clear" (#326).

## 0.40.0

**Added**
- An engine start-up panel (#311). The Engine button, at the foot of the
  yard beside the zoom buttons, opens the cab panel: battery, fuel pump,
  engine control (Idle/Run), and Start and Stop, which are held. It
  starts and shuts down the loco in FA's order, with FA's names in small
  print. A step out of order does nothing, and a notice says which step
  is missing. Shut the engine down on a long wait to save fuel. Started
  cold, it warms for about a minute before the throttle notches up, and
  Skip covers the wait.

**Changed**
- A new game, and each shift change, finds the engine idling (#311); it
  no longer cranks by itself. After running dry, start it again on the
  panel.

## 0.39.6

**Fixed**
- On a small phone on its side (down to 320 px tall), the controls fit
  the screen (#332): they're laid out four across, as when the phone is
  upright, and the page no longer scrolls.
- Track number discs no longer sit over the north arrow (#333).

## 0.39.5

**Fixed**
- On a phone on its side with a notch, the controls keep their full
  width (#320): the strip no longer gives up the notch's room twice.
- Track number discs no longer sit under a notice or cut off at the top
  of the screen (#328): they step along their track into view, or are
  left out until there's room.

## 0.39.4

**Changed**
- Sound is off when you start, until you tap the speaker under Pause, so
  a phone on silent doesn't play it (Android's silent mode doesn't mute
  the page). Once you turn it on, it stays on (#233).

## 0.39.3

**Fixed**
- The car card keeps clear of the car it describes and of the notice
  under the clock (#285). On a phone on its side it opens beside the
  car, and a car shown from a job's sheet is framed off-centre so its
  card fits.
- The job chip shows the job's progress however long its name (#271):
  it uses a smaller type, then shortens the name.
- On a phone on its side, "Wheel slip" fits on one line (#262): the
  controls' strip is a little wider.
- A long notice reads whole on the narrowest phones (#301): it can run
  to three lines.
- Switch names and the arrow to the loco no longer sit under a notice
  (#259).
- Track number discs no longer sit under the clock, Skip or the chips
  (#258).

## 0.39.2

**Fixed**
- A skip is no longer refused while a road train stands stopped short of
  your loco when it's out of fuel, or short of a red-labelled car (#295).
  The train stays where it is through the skip, the skip stops when fuel
  comes or the car is fixed, and an arrival's wait counts as the yard's. A through
  train held for a road train stuck on a red car lets the skip run too.

## 0.39.1

**Changed**
- Junín's depot now takes **gas oil**, 2 tanks a week instead of fuel
  oil at 8, in FA's green internal-service tanks with black bands and
  dome (#318). A Junín save from before starts a fresh yard.

## 0.39.0

**Added**
- The engine starts itself (#310). On a new game the RSD-35 is cold. It
  cranks, catches, runs rough and settles to idle in about 13 s, and an
  engine that ran dry does the same once it has fuel. It pulls from the
  catch, weakly until it reaches idle. A notice stays up while it
  cranks, and another says when it catches.

## 0.38.1

**Changed**
- The engine sounds like the RSD-35 (#307): darker, with the ALCo's
  two-beat gallop at idle that fades as it revs, measured from
  recordings of the real loco.

## 0.38.0

**Added**
- A shunting-limit board short of every map edge (#268). The line runs
  on beyond the map, so the edge is no longer a buffer your train stops
  dead against. Passing the board is an overrun, noted on your jobs like
  a limit passed without authority, and past it the brakes go on by
  themselves, stopping the train before the edge. Set back inside the
  board to carry on.

**Changed**
- At Rufino, SM-9 runs on 40 m further east, so a loco and 6 hoppers
  still fit past R19 for Gran Sud work, short of its board.
- Saves start fresh (the save's shape changed).

## 0.37.2

**Changed**
- A red-labelled car in your own train now holds it where it stands
  (#294): its brake is locked, so the loco can't pull or shove it off,
  and a car labelled while you're under power skids the train to a stand
  within metres. A notice names the car and its fix time; shut off and
  uncouple it to go on.

## 0.37.1

**Fixed**
- A skip goes ahead when a through train waits on a road train that
  can't move until your loco has fuel, such as an arrival kept at the
  edge by your dry loco (#293). The train stays held, its wait counts as
  the yard's, and the skip stops when fuel is brought out.
- Over a skip, an arrival kept at the edge by your train no longer lands
  through it (#299).

## 0.37.0

**Added**
- Shop work (#274): a car that had a red label needs more than light
  repair, which the yard can't do. Once it's fixed where it stands, it's
  billed to the wagon shop at Alianza, or to Palmira's repair sidings if
  it was headed toward Mendoza, and leaves on the next train that way;
  a loaded car goes to its destination first and is repaired once empty.
  It comes back repaired. Saved yards start fresh with this version.

## 0.36.1

**Fixed**
- A skip no longer runs past a through train the yard is holding
  (#283). While one waits for the main, a road train or a clear way,
  the skip is refused with a notice such as "7103 waiting: way not
  clear". A skip past such a train's time stops there, and its whole
  wait counts as the yard's delay. If what holds it is something you
  can't move (your loco out of fuel, or a red-labelled car), the skip is
  allowed and stops when fuel comes or the car is fixed (#292).
- A long notice wraps onto a second line instead of running off the
  screen (#277). Dragging three or more hand brakes reads "Dragging 5
  cars: hand brakes on".

## 0.36.0

**Added**
- Bad-order labels (#273): a hit over 5 km/h gives a car FA's blue
  label (do not load), and over 10 km/h a red one (do not move). A red
  car's hand brake stays on and the shunter won't couple onto it; it's
  fixed where it stands two hours later, when its label turns blue, and
  the Skip menu lists that time. An empty blue car goes to the repair
  track; a loaded one runs on to its destination and is repaired there,
  and it's never set out for loading. The label shows on the car, its
  card, the job sheet and the job's result. Saved yards start fresh with
  this version.

## 0.35.0

**Fixed**
- A finished job's sheet shows the job as it was assessed (#192): once
  an industry worked a finished set-out's cars, its sheet used to read
  them against their new waybills ("Retiro block · 0 of 1") under a
  result that said they were where they belong. Saved yards start
  fresh with this version.

## 0.34.4

**Fixed**
- Through trains wait for a clear way (#279): a through train isn't
  sent toward your train while it stands on the train's path, coming in
  or going on ("Way not clear", the yard's delay), so after an overrun
  onto Rufino's branch R17 is never set behind you.

## 0.34.3

**Fixed**
- The way back after an overrun (#270): after running onto Rufino's
  branch without authority, R17 stays as the train left it while the
  train is out there, so backing out returns to the SM-9 siding instead
  of leading onto the main.

## 0.34.2

**Fixed**
- The main-line chip no longer cuts off where a train is going on a
  phone held upright (#167): where the full name doesn't fit, it names
  the train by its number, as "3302 · coming in to Track 1", and in a
  smaller type if need be.
- The dev overlay's panel lists the jobs right after the clock, taken
  ones first (#223), so they show without scrolling on the smallest
  phones on their side.

## 0.34.1

**Changed**
- Blowers and fuel follow the engine (#247): the traction motor blowers
  turn with the engine's rpm, and fuel burns by its rpm and load,
  instead of jumping with the throttle notch, so both lag a notch change
  as the engine runs up or down, and the blowers in the lower notches
  turn at the engine's slower speed, so the motors warm a little faster
  there. Steady running burns the same as before; a slipping or tripped
  engine burns less.

## 0.34.0

**Added**
- Overruns of a limit of authority (#261): passing the limit of the
  branch (or the main) without holding it shows "Passed the branch limit
  without authority", and the jobs being worked note it under their
  result. A through train due in while the overrunning train stands
  where it would come onto the map, or within its stopping distance, is
  held off it ("Way in not clear"), the yard's delay. Saves from before
  start a fresh yard.

**Fixed**
- No dead stop at a limit of authority (#261): the loco no longer stops
  from full speed in no distance at the branch's limit at Rufino, nor
  slips against it; it runs on.

## 0.33.5

**Changed**
- Spring switch mark checked (#196): the world check flags a switch
  whose `spring` mark isn't true or false, and WORLD DATA's switch
  format documents the mark. No change in play.

## 0.33.4

**Fixed**
- Labels over the yard no longer sit on each other (#232, #231, #173,
  #168): a switch's name shows only while its switch is on the screen
  and never under an open job or main-line chip, and a track's number
  disc steps along its track out from under the arrow to the loco or
  another disc, so Rufino's tracks 3 and 4, and 6 and 7, read apart.
- "Paused" no longer covers the yard (#175): it shows as a pill under
  the clock, and switch names, discs and the arrow to the loco keep
  clear of it.

## 0.33.3

**Changed**
- The engine is made live as it plays (#236), where the browser allows
  (an AudioWorklet: https, or `localhost` as on a phone's local
  server), so its firings follow the rpm smoothly through a run-up or
  run-down. Elsewhere, and under `?audio` recordings, it plays its loops
  as before.

## 0.33.2

**Fixed**
- Emergency ends a wheel slip (#181): after an emergency stop from a
  slip, opening the throttle again gives power, instead of nothing
  until the throttle was notched down.

## 0.33.1

**Changed**
- Shorter crew changes at Rufino (#249): fuel-oil trains and *El
  Sanrafaelino* stand 10 minutes for a new crew, not 15, so the loop is
  free sooner.

## 0.33.0

**Changed**
- Pull follows the engine (#239): opening the throttle wide, the train
  pulls harder as the engine runs up, over about 12 seconds from idle
  to full, instead of reaching full pull in about 4 while the engine
  still sounds half-way up. Coming down, the pull still drops at once.
  Saves from earlier versions don't carry over.

## 0.32.3

**Changed**
- The engine sounds like the loco's own (#240): an inline six that
  chugs 20 times a second at idle and about 50 at full, each beat a
  deep exhaust pulse ringing in the stack, instead of a hiss with a
  rhythm. The turbo's whine sits a little lower.

## 0.32.2

**Changed**
- The engine runs up and down between notches (#234): its sound glides
  up in pitch over about 12 seconds when the throttle opens, easing in
  and out, and back down when it closes, instead of jumping to the
  next notch. It's a little louder under load, and out of fuel it runs
  down to a stop.

## 0.32.1

**Fixed**
- A hand brake's band stays a stripe close in (#225): at the closest zoom
  notches it had grown into a big white block across the car. It is now
  a narrow band across the car's middle at every zoom.
- A padlock no longer sits on the next track (#227): a locked switch's
  lock goes beside it on the side with no other track, so it reads as
  that switch's and stays off stock alongside, such as the loco beside X2
  at Junín.
- A track's number disc no longer hides under the buttons (#210): where it
  would sit under the zoom buttons or the Jobs button, it moves on along
  its track, or is left out if there's no room.

## 0.32.0

**Added**
- Sound (#228): the loco's engine, which runs up and down with the
  throttle; buffers meeting, between cars or against a buffer stop,
  louder the harder they hit; slack running in and out; hook-ups and
  uncouplings; and switches thrown. Sounds are heard from where the
  screen looks, so zooming out quietens the yard, and they pan across
  the screen. The speaker button under Pause turns sound off or on, and
  the game remembers the choice. Nothing plays until the first touch,
  and a phone on silent stays silent.

## 0.31.6

**Changed**
- Play zooms in closer (#224): two more notches past the old closest,
  at 9 and 12 px per metre, so a coupling, a car's paint or a switch's
  blades can be seen up close.

## 0.31.5

**Fixed**
- The dev overlay's panel shows the job lines on a phone on its side
  (#219): in landscape it now runs down to the foot of the yard instead
  of stopping at a third of its height, stopping short of the Jobs button
  where the two would meet, so moves and par show without scrolling.

## 0.31.4

**Fixed**
- Switch names keep off the track (#203): where track runs beside a
  switch, its name moves to the other side or round it, but never nearer
  another switch than its own. R17's name at Rufino no longer sits on
  Track M, and more names show on the Map.
- A track's number disc no longer covers a switch (#203): where it would,
  as M at the R16/R17/R20 junction on the Map, it moves on along its track
  until it is clear.

## 0.31.3

**Changed**
- Fairer par for set-back tracks (#204): set-outs and pulls on Rufino's
  S1 and Track M, which you reach by going out past the switch and
  setting back in, now allow 2 moves more, so a short job done well no
  longer scores "inefficient".

## 0.31.2

**Added**
- Slack you can feel (#37): a hard run-in or run-out in your train shows
  "Slack ran in" or "Slack ran out", and the phone gives a short buzz
  where the browser can (not on an iPhone).

## 0.31.1

**Changed**
- Code health (#211): the operations code is split into four smaller
  sections (operations, traffic, through trains, east end), with no change
  to play.

## 0.31.0

**Added**
- Junín's turntable turns (#21). Run the loco alone onto the turntable,
  stop it wholly on the bridge and tap the pit: it's turned end for end in
  about two minutes and comes off the same spur facing the other way. Skip
  can jump to the end of the turn.

**Changed**
- Saves from before this version start a fresh yard, as the saved shape
  changed.

## 0.30.3

**Added**
- Rufino's Minetti flour mill (#144), the real mill south of the main, on
  an invented spur: Track M, off the main at R20 east of R16. It unloads
  wheat from Huinca Renancó (4 hoppers a week) and loads bagged flour for
  Retiro (6 box cars a week). A set-out holds the main, goes out past R20
  and sets back in. Its cars wait on Track 6.

**Changed**
- Saves of Rufino from earlier versions start a fresh yard.

## 0.30.2

**Added**
- Turn the view by hand (#96): in play, twist two fingers to turn the yard
  any way round, as in a phone's maps; tap the north arrow to put it back.
  Labels stay upright. Each visit starts from the usual turn, and the Map
  stays as it was.

## 0.30.1

**Changed**
- Zoomed out, the track shows where each switch leads (#29): the leg a
  switch is set to is drawn a bit brighter and the leg it isn't set to
  greyed, each all the way to the next switch or buffer. A stretch with a
  switch at each end, such as a crossover, is coloured half by each, so
  one lined from one end only reads half bright, half grey. This replaces
  the short fade of the unset leg at those zooms; close in, the rails and
  ties are drawn as before.

## 0.30.0

**Added**
- Trailing through a switch set against you is flagged (#14). For now it
  is only flagged and logged: a notice ("Trailed through R7 against its
  setting"), a line on the browser console naming the switch, the
  vehicle, who moved it and how fast, and a line in the car's history
  when a car leads. The switch is pushed over as before; nothing is
  damaged and nothing derails yet. A switch marked as a spring switch
  is exempt (none at Junín or Rufino).

## 0.29.0

**Added**
- Junín's depot oil tanks (#59). Fuel tanks for the depot wait on the
  local track and are set out on Track F, the fan track beside the
  turntable. They're unloaded 3 hours later and pulled as empties for
  Retiro.
- Junín's materials track (#59). Empty open cars for materials wait on
  the empties track and are set out on Track M, the short track off the
  fan's second lead. They're loaded by the next shift change and pulled
  for Membrillar. Both tracks need a run round via J5, as E and G do.

**Changed**
- Each tank keeps one service, wine or fuel oil, and joins only flows of
  it, so its paint no longer changes between trips (#176). A new tank's
  service is picked by the yard's shares of tank flows.
- A set-out's remarks say whether it brings loads or empties.
- Saves from earlier versions start a fresh yard.

## 0.28.0

**Added**
- Rufino's running lines (#143). Two authorities, the main and the
  branch: SM-9 past R17 is the branch, asked for and reported clear on
  its own, for 10, 20 or 30 minutes; the main covers SM-C, the
  crossover, the link to SM-9, SM-10's own track and the loop. A
  padlocked switch asks for the one it goes with, and the chip shows
  each one held. The player's train stops at the limit of what it holds,
  and an authority can't be reported clear while cars are left on one
  the player doesn't hold.
- Through trains at Rufino. Main-line freights 2401 to 2404 run straight
  through. The *Aconcagua* 565 and 566 stand about 5 minutes at the
  platform. The fuel oil for San Lorenzo, two 22-tank trains a day each
  way, comes in by the loop south of the main, changes crews there for
  about 15 minutes and goes out over R16 onto SM-9, crossing SM-10's
  track at R12; the empties come back the same way. With the branch
  still held, a fuel train from the west comes in anyway and waits on
  the loop. *El Sanrafaelino*, twice a week each way, turns between the
  main and SM-10 at R12 and stands at the island platform on SM-10's
  track. While one stands on the loop or SM-10 the main stays free.
- A through train's switches are locked ahead of it and let go behind
  it, and it stops on sight for anything on its way. A wait on another
  through train isn't the yard's delay.

**Changed**
- Venado Tuerto's road trains hold only the branch, and trains on the
  main alone only the main.
- S1's job sheet says to ask for the branch.
- Saves from before this version start a fresh yard, as the saved shape
  changed.

## 0.27.1

**Changed**
- Locos and cars are drawn with their real shapes from above, in FA
  paint (#169). A loco shows its yellow short hood, charcoal cab and long
  hood, walkways and red band. A box car shows its roof, a hopper its
  sloped end bays, a gondola its load or bare floor, a flat its deck, a
  tank its round barrel and dome, and a coach its grey roof. Zoom in to
  4 px/m or more to see walkways, chevrons, roof hatches, ribs and vents.
  Zoomed right out, each vehicle is still a simple bar.
- Tanks are painted by what they carry: wine tanks grey, with about one
  in four in a private owner's blue, and fuel oil black. Coaches mix grey
  with a red stripe and NEFA 450's white and blue. Each car is a little
  worn, and always the same way.

## 0.27.0

**Added**
- Rufino's industries (#144). La Cesira's grain shed on Track C loads
  hoppers for Villa Constitución and Retiro. C leaves Track 7 facing
  west, so a set-out runs round on 6 and 7. A grain store by the old
  Gran Sud station loads hoppers on Track S1 for Rosario, reached out on
  the Venado Tuerto line and set back into. S2 is a free track. Their
  empties wait on Track 7.
- An industry set-out or pull at Track S1 says on its sheet to ask for
  the main, go out past R19 and set back in.

**Changed**
- A Rufino save from before this version starts a fresh yard, since its
  industries have changed.

## 0.26.1

**Changed**
- Close switches ask which (#23). A tap with a second switch in reach,
  not much farther than the nearest, opens a menu over the spot: a button
  per switch, with a small diagram of it turned as the screen shows it,
  the leg it would be set to in its target's colours, and its name. A tap
  squarely on one switch throws it as before. Choosing a padlocked main
  switch opens the menu to ask for the main.
- A padlocked switch's button shows its padlock.
- Each throw flashes the switch's name and new position ("J15
  reversed") beside it for 2 seconds, so a wrong throw is seen.

## 0.26.0

**Added**
- Rufino has traffic, road trains and jobs (#144). Each track has a role:
  arrivals, Buenos Aires, the ports (in set-out order: Venado Tuerto,
  Villa Constitución, Rosario), Mendoza, San Rafael, local, empties and
  storage, and bad order. Three arrivals and five departures a day.
  Trains for and from Venado Tuerto run by the SM-9 siding, and those for
  Retiro and from Junín run over the crossover. Mendoza's and San
  Rafael's come and go at the west end, and San Rafael's leaves every
  other day. A departure's road loco comes from the depot along the main,
  reverses out on SM-9, and backs onto its train.

**Changed**
- A Rufino save from before this version starts a fresh yard, because
  its cars have no waybills.

## 0.25.2

**Changed**
- Each yard's Map shows the other yard's lines faintly on its last step,
  with small destination names: Junín's shows where SM-C goes on from
  Rufino, and Rufino's shows Junín's other lines (#159).

## 0.25.1

**Changed**
- The benchmark page plays any yard, `index.html?bench=rufino`, and the
  Performance check runs the checks on every yard, so a Rufino data error
  fails a pull request (#155).

## 0.25.0

**Added**
- Rufino's east end, a second yard to play (#144), for now free
  switching: seven yard tracks laddering into the SM-9 siding, a
  crossover to the main toward Junín, the run-round on tracks 6 and 7, La
  Cesira's spur, and the Gran Sud tracks out on the Venado Tuerto line.
  Choose it on ↺. On the Map, its outermost step shows the lines out of
  Rufino, SM-10 to Huinca Renancó.

## 0.24.0

**Added**
- A save for each yard, and the ↺ button opens a New yard sheet (#22):
  each yard with its day and time, Go on or Start for the others, and
  Start again for the one being played. The yard last played opens at
  load. Junín's save is kept.

## 0.23.2

**Changed**
- On the Map, SM-C runs from Junín to Rufino (#142), past Alberdi, whose
  branch closed in 1976, and past Diego de Alvear, where the Mitre's
  Rosario–Puerto Belgrano line crosses. The lines' names now sit clear of
  each other.

## 0.23.1

**Added**
- Switch names show in play and on the Map (#139), beside each switch, so
  a job sheet's "run round via J5" can be followed. Where names would
  crowd, some are left out; a taken job's run-round switch comes first.

## 0.23.0

**Changed**
- Par allows for the run-around at the industries (#132): a set-out or a
  pull at the elevator or the goods shed has 6 moves more in its par, and
  its job sheet says to run round via J5.
- A move counts for one job, not for every job taken (#132): the one with
  cars in the loco's train, or the job last worked when running light.
- Hook up calls the loco up (#133): standing within 1.5 m of a standing
  cut, the loco eases onto the buffers before the shunter hooks up, a few
  seconds longer. Saved yards start fresh.

## 0.22.2

**Fixed**
- A new yard's first trains bring cars (#135): 1101 came in empty on day 1
  and its break-up vanished from the board. The 8 cars soonest due from
  each side now come on its first arrival.
- A car run into a buffer stop at over 5 km/h is damaged and goes bad
  order, as in any hard hit, and moving a car in your train with its hand
  brake on says so ("Dragging FA 71842: hand brake on") (#134).
- The board reads "1 car" for one car; following the loco keeps it in the
  middle of the screen instead of at the map's edge; the dev overlay's
  labels keep clear of the north arrow (#136).

## 0.22.1

**Fixed**
- Hook up and the reverser no longer refuse with "Stop before the shunter
  goes in" while the loco stands braked against a cut (#131).
- Road trains no longer jam for days (#130). The yard engine starts on the
  head-shunt past X1, clear of Retiro's routes. A road train held up by
  the player's loco says so ("your loco is on its route"; in the register
  "Yard loco on the route"), and the main-line chip shows the train
  waiting on the yard first. Another crew that can't put a car from
  Track 3 on its own track puts it on Storage, so arrivals can come in.
  The register lists trains past their time and not yet run under
  "Waiting now", with the yard's delay so far. Waits were counted twice
  over skips, which could hide the yard's part of a delay.

## 0.22.0

**Added**
- Knock-on delays (#47): a departure leaves without the cars of its build
  that aren't on it; each waits for the next train to its block, its
  history says why, and the register counts them ("2 cars left for
  1104"). A late departure's cause names the arrival the yard held that
  brought its cars ("Build not ready, after 1101 held outside 40 min"). A
  Retiro departure that would have had its path at its booked time and
  then waits behind a through train counts the whole wait as the yard's
  ("Lost its path behind 2401, build not ready"). The board says when a
  build's arrival is held. Saves start fresh.

## 0.21.0

**Added**
- The yard engine is an ALCO RSD-35, the San Martín's light branch loco,
  replacing the G12, which never ran on the line (#117, #116). Its figures
  are estimates from its weight and its sister, the Renfe 313. Through
  freights and Retiro's road trains are headed by the RSD-16.
- Diesel-electric traction (#117): 8 notches plus idle, the load building
  over a few seconds after a notch change; pull limited by the notch, by
  power at speed and by the rail's grip.
- Wheel slip: the rail's grip falls as speed rises, and asking for more
  than it slips the wheels. The Wheel slip light shows and pull drops
  until the throttle is notched down or sand goes on. A hard pull in notch
  7 or 8 at walking pace slips. Sand is held on with its button (or Z).
- A load meter: motor current against continuous, with the short-time
  bands. Too much current for too long trips the motors: power cuts until
  they cool, and the jobs being worked note it as rough handling.
- Fuel: a gauge, burned by the notch in use and at idle. Below a quarter
  tank a "Fuel the loco" task shows on the board; the loco fills, and its
  sand box, at the fuel point by the turntable. Run dry, fuel is brought
  out an hour later.

**Changed**
- The throttle reads 0–8.
- Skipping needs the throttle shut. Over a skip the motors cool and the
  engine idles; the loco full at the fuel point is an event to skip to.
- A yard saved before this version is not carried over.

## 0.20.0

**Added**
- Retiro's road trains run in and out over the crossover (#78). An
  arrival is offered 10 minutes before it reaches the map. The station
  accepts it only with Track 3 and its route clear, the main free and no
  through train due; otherwise it waits at La Oriental and is offered
  again once they are. Accepted, its route is set and padlocked, and it
  runs in on sight to Track 3's buffer, stopping short of anything in its
  way, where its loco cuts off and goes on west.
- A Retiro departure's road loco comes off the depot fan 20 minutes
  ahead, once the build is ready, reverses on Track 7 and the lead,
  couples to Track 1's cut, its crew joining the hose to the train, and
  the station checks the train for 10 minutes. At its time it pulls out
  over the crossover.
- The main chip shows a Retiro train's state; the board lists one
  refused; the skip menu has its offer and its loco off shed.
- The register gives a Retiro train's lateness the yard's cause:
  refused with Track 3 not clear, route not clear, build not ready, main
  held. A wait on a through train isn't the yard's.

**Changed**
- A Retiro build must be ready by its loco's time (20 minutes before
  departure): it is late after that, and another crew does it then if
  it isn't taken.
- The main is refused to the player while a Retiro train waits or runs,
  or is due in the time asked for.
- A yard saved before this version is not carried over.

## 0.19.2

**Added**
- A dev overlay for troubleshooting (#42): a long press on the version
  number turns it on or off, and it starts off at every load. Over the
  yard it labels each coupling's gap, air and the shunter's work with
  seconds left, each vehicle's id, train and speed, hand brakes, each
  switch and the leg it is set for, and each track's and segment's id. A
  panel under the clock shows the clock in seconds, day or night, the
  seed, who holds the main, through trains and held arrivals, open jobs
  with moves against par, the industries, the pool and any problems with
  the yard; a tap on its header folds it. **Save state** downloads the
  yard as a file that loads back exactly.

## 0.19.1

**Changed**
- The Map's lines out of Junín end SM-B at Chacabuco, where the branch to
  Mayor José Orellano leaves, not at Membrillar (#107). SM-B only becomes
  double track at Membrillar.

## 0.19.0

**Added**
- A build job also needs its train's air hoses joined between every two
  cars and every hand brake off before it leaves (#61; RITO art. 367,
  450). Both are lines on the job sheet, which names the cars still
  braked; with either missing the result reads "Invalid formation".

## 0.18.1

**Changed**
- The game's source is split into `src/`, one file per section, and built
  into `index.html` by `tools/build.py` (#113). Nothing in the game changes.

## 0.18.0

**Added**
- Junín's train register, from the board's Register button (#62): every
  train of today and yesterday, by shift, with its booked and actual
  times, minutes late or on time, and the cause when the yard delayed it.
  Each shift totals the delay the yard caused, freight and passenger apart.

**Changed**
- A finished job's headline shows its timeliness beside the outcome:
  "Operationally valid · 25 min late".
- A move, for the par, is each change of direction of the loco, not each
  start from a stand.
- A yard saved before this version is not carried over.

## 0.17.1

**Changed**
- Cuts left by other crews stand with a hand brake set on the car at the
  buffer end (#109). Buffer up to one at walking pace and it holds, ready
  to hook up. Release the brake from the car's card before pulling, or
  drag it.

## 0.17.0

**Added**
- The *Aconcagua*, FA's daily Retiro–Mendoza express, runs through on the
  main: 565 from Retiro at 15:30, 566 from Mendoza at 23:30. An ALCo
  RSD-16 in FA yellow-orange and red heads seven grey Materfer coaches,
  each marked with its FA code.
- At night (20:00 to 06:00), a passenger train offered while the main
  isn't clear is refused line clear. It waits off the map until the main
  is reported clear, then sets off and arrives 10 minutes later. Its delay
  counts from its booked time.

**Changed**
- A yard saved by an earlier version starts fresh.

## 0.16.0

**Added**
- Molinos Tassara, Junín's flour mill, off the map west of the station
  (#105). It ships bagged flour to Retiro in box cars and takes wheat from
  O'Higgins in hoppers. Its cars wait on Track 4, go out at the next shift
  change and come back about 2 days later.
- A second daily road train to Retiro, 1102 at 09:00.

**Changed**
- An arrival opens a build job for every departure until the next arrival.

## 0.15.0

**Added**
- Hook-and-screw couplings, as on FA's broad gauge (#33). Cars never
  couple on their own: ease up until the buffers touch, tap the ring
  between them and Hook up. Hooking up and uncoupling take the shunter
  10 s, with everything standing.

**Changed**
- Bogie cars are screwed up tight, with no free play between them; a
  two-axle car's chain link keeps 5 cm.
- A yard saved before this version is not carried over.

## 0.14.2

**Added**
- A Map, opened by its button or by zooming out past play's widest level.
  It has three steps out: the yard widened so its tracks come apart, the
  yard as lines north-up, and the lines out of Junín. A tap on it goes to
  that spot.
- An arrow at the screen's edge points to the loco when the view is panned
  away from it.

**Changed**
- Zoom levels are set in pixels per metre, so play looks the same however
  big the map grows. The old zoomed-all-the-way-out level is replaced by
  the Map.

## 0.14.1

**Changed**
- `render()` is split into one function per layer it draws (#91).
  Nothing is drawn differently.

## 0.14.0

**Fixed**
- The game no longer stutters every few seconds after many days of play.
  It now saves the cars only when something happened to them.

**Added**
- A benchmark page, `index.html?bench`, that times the game and checks the
  yard for problems.

**Changed**
- A yard saved by an earlier version starts fresh.

## 0.13.0

**Added**
- A grain elevator on Track E and a goods shed on Track G, two tracks of
  Junín's east throat now on the map. Both are invented: no rail-served
  industry at Junín was found.
- Set-out jobs take cars to the industries. At the elevator any of its
  6 spots will do. At the goods shed each car goes to its consignee's
  door, in exact order.
- The elevator loads its cars by the next shift change, and the shed's
  doors work their cars in 2 hours. Then a pull job brings them back to
  the yard.
- The Skip menu shows when an industry's work is done.

**Changed**
- Grain, merchandise, wine in casks and small lots at Junín go through
  the industries. Only fuel and materials are still loaded and unloaded
  at the shift change.
- A yard saved by an earlier version starts fresh.

## 0.12.0

**Added**
- A traffic plan: cars carry grain, wine, fuel, merchandise and small lots
  between Junín, Retiro, Mendoza, Vedia, O'Higgins and Membrillar, at set
  rates.
- Cars go on trips. A car that leaves is away for its station's round trip
  (8 to 16 days), is loaded or unloaded there, and comes back on a train
  from that side with its next waybill.
- About 370 cars in traffic. Cars from elsewhere on the San Martín join
  when the plan is short of cars and stay out when it has too many.
- The car card shows what a loaded car carries.

**Changed**
- Arrivals bring the cars due back, up to 12, so their size varies.
- A yard saved by an earlier version starts fresh.

## 0.11.1

**Changed**
- New colour palette: green-grey chrome, a sage accent, ochre for
  reversed switches and warnings.

## 0.11.0

**Added**
- The main line belongs to the station. The crossover is padlocked lying
  for the main: ask for the main for 10, 20 or 30 minutes, and report clear
  when you are off it. The station refuses if a train is due.
- Through freights: four a day between Retiro and Mendoza run through on
  the main, hauled by a G12. Each is offered 10 minutes ahead and held at
  the home signal if you hold the main.
- Results show trains held for the main, with their delay, and time kept
  on the main past what you asked for.
- A home signal at the east end, and padlock marks on the main's switches.

**Changed**
- A yard saved by an earlier version starts fresh.

## 0.10.0

**Added**
- Road trains: one arrival and one departure a shift, Retiro and Mendoza
  in turn (07:00, 12:30, 15:00, 20:30, 23:00, 04:30). Arrivals stand on
  Track 3 at the buffer end; departures leave from Track 1 (Retiro) or
  Track 2 (Mendoza).
- Break-up jobs: an arrival's cars to their block tracks, due at shift
  change.
- Build jobs: a departure's cars on its track as one coupled cut, nothing
  else in it, the Retiro block in order, due when the train leaves. A
  build taken and late holds the train, which leaves late.
- The consist page of a build: tare, load, gross and length per car, and
  the train's totals.
- An arrival waits outside while Track 3 is occupied, and comes in late.
- Cars travel: one that leaves comes back on a later arrival, empty if it
  left loaded, loaded if it left empty. Loads on the local track are
  unloaded, and empties on the empties track loaded, at shift change.
- 24 more freight cars, 40 in all.

**Changed**
- Track 3 is the arrival track; the local block is Track 4 only.
- The Skip menu lists arrivals and departures.
- A yard saved by an earlier version starts fresh.

## 0.9.1

**Added**
- The main line is track: single, running on off the map at both ends,
  joined to the head-shunt by Junín's real crossover. The player may use
  it; no trains run on it yet.

**Changed**
- The head-shunt follows its real line, bending in beside the main for
  its last 200 m. A yard saved by an earlier version starts fresh.

## 0.9.0

**Added**
- Jobs: a job opens at each shift change to sort the yard's cars onto
  their tracks (1 Retiro, 2 Mendoza, 3–4 local, 5 storage, 6 empties,
  7 repair), the Retiro block in order, due at the next shift change.
  Take it from the Jobs board and follow it on its sheet; a job not taken
  is done by another crew.
- Reporting a job done assesses it: cars placed, block order, moves
  against par, and on time or late.
- Each car has a waybill and a history on its card. A car hit harder than
  5 km/h is damaged and goes bad order, for the repair track.
- Track numbers, and a clearance mark where each yard track stands clear
  of the ladder.

**Changed**
- The cars start on the yard tracks. A yard saved by an earlier version
  starts fresh.

## 0.8.0

**Added**
- A clock: the time of day, the day and the shift sit at the top of the
  yard. It runs at real time from 06:00, day 1, and is saved with the
  yard.
- Skip: with everything standing still, jump to the next shift change or
  to a time on a 10-minute mark.

## 0.7.3

**Changed**
- The yard is now the east end of Junín: seven yard tracks ladder into
  one lead, with the depot fan, two short tracks and a head-shunt. The
  fan is laid again to follow the real track. The main line runs
  alongside but can't be used.
- Sixteen cars instead of eight.
- Play starts zoomed in, following the loco, and zoom reaches further for
  the bigger yard.

## 0.7.2

**Changed**
- Most cars carry FA's marks: FA, the type code and the number, with the
  tare and load limit stencilled in kilograms as FA did. A couple not yet
  repainted keep their old line's initials and brown paint.
- Cars are painted as FA painted them: grey box cars, hoppers and
  gondolas, a yellow container flat, a black tank car with a yellow band.

## 0.7.1

**Changed**
- The cars are FA freight cars: box cars, grain hoppers, a gondola, a flat
  and a tank car, each with its line's initials and FA number, loaded or
  empty. Loaded cars are heavier than before (71–80 t), empties lighter
  (19–21 t).
- Tapping a car opens its card: number, kind, load, tare and load limit,
  and a button for its hand brake.

## 0.7.0

**New**
- The yard is saved as you leave it and comes back on your next visit,
  paused, with every car where it stood.
- New yard (↺, under Pause) starts over with a fresh yard, after asking.

## 0.6.2

**Changed**
- Dark palette: the yard and controls sit on black, with cool grey track
  and chrome, one amber accent and red kept for Emergency.
- Buttons are 10% smaller; in landscape the controls stack in two columns
  so the yard gets more width.

## 0.6.1

**Fixed**
- After uncoupling while pushing, the loco no longer passes through the
  cars it left; it meets and pushes them.

## 0.6.0

**New**
- Slack between cars. Each coupling has a few centimetres of play, so the
  loco starts a cut one car at a time, and a cut runs in behind the loco
  when only the loco brakes.

**Changed**
- Train ends meet car to car, and the rest of the train feels it through
  the couplings.
- Coupling by shoving takes a firmer push than before: about notch 2
  against a hand-braked car.

## 0.5.0

**New**
- Air between cars. Coupling doesn't connect it: tap a coupling and pick
  Connect air. The train brake then reaches the car once the air has
  charged. Without air, a move stops on the loco brake.
- Hand brakes. Tap a car to set or release one.

**Changed**
- Cars roll real distances, by load and bearings: a loaded box car about
  255 m from 10 km/h, an empty one about 145 m.
- Curves slow cars, more on tighter ones.
- Tapping a coupling opens a menu (Air, Uncouple) instead of uncoupling at
  once.
- Coupling needs a closing speed of at least 1.5 km/h, or a firm shove. A
  gentle touch only pushes.

## 0.4.1

**Changed**
- Switches show their position the Argentine way: a green disc when set
  normal, a yellow triangle when reversed, pointing along the set track.
  The track a switch isn't set to fades out near the switch.
- Zoomed in, track is drawn as rails on ties.

## 0.4.0

**New**
- Pause. The ❚❚ button under the zoom buttons (P on a keyboard) holds
  the game; ▶ resumes it. While paused the controls, switches and
  couplings don't respond, but zoom, follow and dragging the yard still
  work. Leaving the page pauses it.

## 0.3.1

**Changed**
- The yard is now the locomotive depot fan at Junín, Buenos Aires, on the
  San Martín line, from OpenStreetMap. A 110 m approach leads to seven
  dead-end tracks (56 to 182 m) and a spur to the turntable, with seven
  switches. The turntable doesn't turn yet. Cars start on tracks 1, 3, 6
  and 7.

**New**
- A north arrow in the top right corner. The yard is turned to fit the
  screen, so north is rarely up.

## 0.3.0

**New**
- Reverser. It sets the loco's direction: Fwd (cab end first), N or Rev,
  one position a press (Q/A on a keyboard). It moves only with the
  throttle shut and the train stopped, and the throttle won't open with it
  in N. The loco starts in N. A yellow arrow at the loco's end shows which
  way it will move.
- Zoom. Buttons at the top left zoom in and out (+/− on a keyboard), up
  to 4×. Zoomed in, the view follows the loco; drag the yard to look
  around, and ◎ follows the loco again. Taps on switches and couplings
  now act when the finger lifts, so a drag never throws a switch.

**Changed**
- The throttle runs 0 to 4; direction comes from the reverser.
- Control buttons are smaller (44 px tall, was 56) to fit the reverser's
  column.

## 0.2.2

**New**
- Curved track. A segment can be a circular curve of a given radius;
  trains run along it and cars are drawn as chords across it.
- A bigger yard. A 50 m headshunt at the west end leads to a ladder of
  four sidings (157, 121, 86 and 50 m), a run-around loop north of the main
  and an industry spur curving south off the east end. Seven switches. Eight
  cars start spread over three sidings and the spur.
- Every curve is 50 m radius. Turnouts leave at 25° with tracks 12 m apart:
  wider than a real yard so it reads on a phone.

## 0.2.1

**Changed**
- The loco is now modelled on a GM G12, as run on Argentina's Sarmiento
  line: 109 t, 187 kN of pull and about 780 kW at the rail. It's heavier
  and stronger than before, and holds its full pull up to about 15 km/h.
  Yard speed stays capped at 29 km/h.

## 0.2.0

**New**
- Physics. Vehicles have weight. The loco's pull is shared across its
  notches and limited by its power at speed. Rolling resistance, tuned for
  a small yard, lets a car cut loose at 10 km/h roll about 60 m. A standing
  vehicle needs extra force to get moving.
- Rolling stock. Two cuts of box cars, loaded and empty, stand in the
  sidings. Running into a car at 5 km/h or less couples it. Anything faster
  is a hard hit, and the two bounce apart. Tap a coupling to uncouple; the
  cars roll free with no brakes.
- Brakes. A notched loco brake acts on the loco alone and comes on in half
  a second. A notched train brake acts on the whole coupled train and
  builds up over 4 seconds. Release takes both off. Emerg cuts the
  throttle and puts both brakes fully on, with the train brake at full in
  1 second.
- A switch can't be thrown while a vehicle stands on it.

**Fixed**
- Trains stop with their end, not their middle, at the buffers.

## 0.1.1

**Changed**
- Built for a phone held upright. The yard fills the screen and, in
  portrait, is turned so it runs up the screen; landscape shows it as laid
  out. The canvas is sharp on high-density screens.
- On-screen − / Stop / + buttons along the bottom, in thumb reach; tapping
  near a switch throws it. The keyboard still works.

## 0.1.0

**New**
- `index.html`: a single-file skeleton with the ARCHITECTURE layout, a
  fixed-step loop and canvas rendering.
- A small yard: a main line and a two-switch ladder into two sidings.
- One locomotive with a four-notch throttle each way; it stops at the end of
  track and trails through switches set against it, pushing them over.
- Click a switch to throw it.
