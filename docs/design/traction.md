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
  fuel it runs down to a stop; over a skip it idles. The engine sound
  follows it.
- **The engine starts itself** (#310; Tom, 2026-12-29): on a new game the
  player's loco is cold, and an engine that ran dry starts once it has
  fuel again. The generator cranks it, about 1 s up to 110 rpm and 4 s
  on to 150. Cranking gives no power and burns no fuel. At 150 it catches
  and runs rough, misfiring, up to 250 rpm in 4 s, and the governor takes
  it on to idle: about 13 s in all, shortened from the real 45–60 s.
  From the catch the loco pulls as far as the rpm allows, so weakly at
  first. A notice stays up while it cranks ("Engine starting: no
  power until it catches") and another shows when it catches ("Engine
  running: power builds as it revs up"); neither pushes aside another
  notice, such as the rescue's. A skip finishes the start at once. There is no start or stop
  control yet; a full start-up procedure is #311.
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
  later.
- **Skipping needs the throttle shut** as well as everything standing;
  over a skip the motors cool, the engine idles and a loco at the fuel
  point fills.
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
