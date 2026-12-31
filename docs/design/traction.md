# Traction

How the yard engine pulls, slips, heats its motors and burns fuel (#117).
Figures and sources: [../reference/diesel-traction.md](../reference/diesel-traction.md)
and [../reference/locomotives.md](../reference/locomotives.md). Every
number is retunable.

## Rules

- **The yard engine is an ALCO RSD-35**, 79 t, C-C, all six axles driven,
  with estimated figures (Tom, 2026-11-24). Through freights are headed by
  the RSD-16, which the game drives.
- **The throttle has 8 notches plus idle**, read 0–8 on two buttons. Each
  notch is a share of full power: 7, 13, 27, 38, 48, 64, 87, 100 %.
- **The engine runs up and down** (#239; Tom, 2026-12-28): each notch sets
  the governor's rpm, idle and notch 1 at 400, notch 8 at 1,025, evenly
  between. The rpm moves toward it at up to 60 rpm/s up and 45 down,
  easing in and out: about 3.6 s a notch and 12.6 s idle to full. Out of
  fuel it runs down to a stop; over a skip it idles, unless the player
  has stopped it (#311). The engine sound
  follows it.
- **The engine starts as #310 has it** (Tom, 2026-12-29): the generator
  cranks it, about 1 s up to 110 rpm and 4 s on to 150. Cranking gives no
  power and burns no fuel. At 150 it catches and runs rough, misfiring,
  up to 250 rpm in 4 s, and the governor takes it on to idle: about 13 s
  in all, shortened from the real 45–60 s.
- **The player starts and stops it on a cab panel** (#311; Tom,
  2026-12-30; sources in
  [../reference/locomotive-start-up.md](../reference/locomotive-start-up.md)).
  An Engine button at the yard's foot, beside the zoom buttons, opens it. Five
  controls, in order, each in English with FA's name small beneath (the
  RSD-16 crews' names, analogue for the RSD-35):
  1. **Battery** (*llave cuchilla*), on or off.
  2. **Fuel pump** (*llaves F.P.B.*), one switch for the control and fuel
     pump breakers; on, its fuel pressure gauge fills in 2 s.
  3. **Engine control**, Idle or Run (*llave control*, *MARCHA*): Idle to
     start, Run as the start's last step. Only at Run does the engine
     answer the throttle; at Idle it idles and gives no power.
  4. **Start** (*botón de arranque*), held until the green low oil light
     goes out (oil pressure at 35 psi of the 58 it runs at): about 9.5 s,
     past the catch. Then the engine holds by itself. Let go sooner and it
     stops, and it must stop turning before another try.
  5. **Stop** (*botón de parada*), held until the oil light comes on
     again, about 5.5 s; let go sooner and it picks up again.

  Shutdown is the start backwards: engine control to Idle, hold Stop,
  fuel pump off, battery off. Every control works only in that order: one
  out of order does nothing, no harm done, and a notice names the step
  missing (Start also wants the throttle at idle). The panel names the
  next step and edges its control. There is no generator field switch.
- **Warm-up gates notching up** (Tom): the throttle stays at idle until
  the cooling water reaches 49 °C (120 °F, the RS-11 manual's "before
  notching up"), shown on a gauge with a mark at 49. From cold (15 °C) that
  takes a minute at idle; Skip offers the engine warm as an event, so it
  can be skipped. Water warms on to 75 °C while the engine runs and cools
  back toward 15 °C while it stands, slowly (a 3-hour time constant), so a
  short wait needs no warm-up. The temperatures but 49 are invented.
- **A new shift starts with the engine idling** and warm (Tom): a new
  game, and each shift change, finds it running, at Run unless the
  throttle was left open (an engine run dry stays dry). The panel is for
  shutting it down on a long wait, to save idle fuel, and starting it
  again. A stopped engine burns nothing, over a skip too.
- **A stopped engine leaks its brake air** (#338; Tom, 2026-12-31): the
  main reservoir, pumped full in 40 s at idle, leaks with the engine
  stopped, down to the low mark (5 of FA's 8.5 kg/cm²) in an hour and on
  toward empty. Below the mark the loco and train brakes hold on full,
  whatever the levers say, and the engine gives no power; the bar's light
  reads "Air low", and a notice says so as it falls low and when a short
  idle brings it back. The cab panel shows it on a brake air gauge
  marked at the low line; while it pumps back up the panel reads
  "Pumping up air" with the seconds left, and the Engine button's dot is
  ochre (#359). A skip works it out at once, and a skip that ends with
  it low says so over the skip's other notices. A new shift, and fuel
  brought out to a game loco, find it full. The battery doesn't drain.
  The pump and leak times are invented, retunable.
- **The load builds** toward the notch's over about 4 s, and falls in
  about 1 s, after a notch change; a meter under the throttle shows it.
  **Pull follows the rpm:** the load can't pass the power of the notch the
  engine has run up to (read between notches), so a big notch-up pulls
  harder as the engine comes up to speed. Coming down, the load drops at
  once and the rpm sinks slowly.
- **Pull against speed:** the least of the notch's cap at low speed
  (starting pull × √share), its power over the speed, and the rail's grip.
  Pull fades out at the yard's 29 km/h limit.
- **Wheel slip:** asking for more than the grip slips the wheels. The grip
  is 0.25 of the weight on the driven axles at a stand on dry rail (0.35
  sanded), and **falls as speed rises** on Curtius and Kniffler's curve
  (Tom, 2026-11-24): about 90 % of it at 10 km/h. Pull drops to 60 % of
  the grip, the Wheel slip light shows, and it holds until the player
  notches down or puts sand on. **The rail is always dry** for now (Tom).
  A hard pull in N7 or N8 at walking pace slips; N6 and below, or sand,
  doesn't.
- **Sand** goes on while its button is held, from a box that empties
  slowly and is refilled with the fuel.
- **Traction motors heat** with the square of their current and cool by
  their blowers, which turn with the engine: fastest at full rpm, half as
  fast at idle, following the rpm as it runs up and down, not the notch
  (Tom, 2026-12-28, #247). The **load meter** shows the current as a share of
  continuous, with a red mark at continuous and ticks for the 60, 30, 15,
  10 and 5 minute bands past it; above continuous it names the band.
- **At the heat limit, a protective trip** (Tom): power cuts until the
  motors cool to 80 %. It counts as rough handling on the jobs being
  worked.
- **Fuel:** a gauge by the speed. The engine idles all shift, and burns by
  what it is doing, its rpm and load, not the notch (Tom, 2026-12-28,
  #247): a steady notch burns the notch's rate, idle the idle rate, and
  a slipping or tripped engine less. Below a quarter tank a **"Fuel the
  loco"** task shows on the board (not a job: nobody else does it, and
  it isn't assessed). The loco fills, and its sand box with it, standing
  at the fuel point beside the turntable. Run dry, the engine stops and fuel is brought out an hour
  later; the player then starts it on the cab panel (#311).
- **Skipping needs the throttle shut** as well as everything standing;
  over a skip the motors cool, a running engine idles (a stopped one
  stays stopped) and a loco at the fuel point fills.
- **The turntable turns a loco end for end** (Tom, 2026-12-26, #21): a
  loco standing fully on Junín's turntable bridge is turned 180° with a
  tap, over about two game minutes (retunable), and leaves by the same
  spur. Locos only; the one track OSM shows, no radiating tracks.
  The bridge is a straight segment on from the spur's end across the pit,
  as long as the pit is wide (about 23 m); a tap on the pit's middle turns
  a loco standing still, alone and wholly on it. While it turns the loco
  is held, the spur ends at the pit's rim, and Skip offers the turn's end.
  The loco doesn't fuel on the bridge: the fuel point stays 4 m into the
  spur's last segment, on the spur. All retunable.
- **No maintenance** in this build (Tom).

## Open

- Maintenance: engine start and air pump-up, a walk-around, damage from
  rough handling, shop visits (each its own issue when wanted; #117).
- Weather and wet rail.
