# Jobs

A job is the work needed to carry out dispositions: a chain of tasks. It
can span the yard and the industries near it.

## Rules

- **Jobs are derived from traffic and dispositions**, not the other way
  round. Avoid: job → predetermined cars → predetermined tracks →
  reproduce an exact arrangement. Prefer: traffic → operational
  requirement → valid solutions → physical work → operational result.
- **Task kinds:** pull cars that are ready from an industry; set out cars
  at an industry; bring cars into the yard; build a consist; leave cars on
  a given track; take a consist apart; sort the yard for the next shift.
- **A job states requirements, not an arrangement.** Several solutions can
  satisfy it.
- **Each block in a requirement has an ordering level**, set by whoever
  needs the cars:
  - **exact:** A1-A2-A3, for example an industry that needs A1 at its
    first door;
  - **block:** A cars before B cars, any order inside each;
  - **none:** the cars only need to be present.
  So A2-A1-A3-A4 | B3-B1-B2 against A1-A2-A3-A4 | B1-B2-B3 is fully correct
  under block order and an invalid formation under exact order.
- **A departure's blocks go in order of destination** (RITO art. 197),
  each keeping its own level inside it (#61). Counted from the ladder
  end of its track, where the road loco couples on (implementation
  choice, retunable). Every departure carries one block today, so this
  binds once a train takes two; inside the Retiro block its destinations
  already go in order: O'Higgins, Membrillar, Retiro.
- **A departure's formation is usable** only with the air joined through
  and every hand brake off; with every car placed, missing either reads
  as an invalid formation (implementation choice, retunable). A sort or a
  set-out asks for neither.
- **The job board** lists open jobs with due times, and above them the
  "Fuel the loco" task while the tank is low ([traction.md](traction.md)),
  which isn't a job. The player takes as
  many as they like and can hand one back. Work not taken is done
  off-screen when due.
- **The job sheet** reads as a list: a header (job, place, loco, shift,
  date, remarks); requirements grouped by task; a line per car (number,
  type and load, where it is, where it goes, notes). A line ticks itself
  when its requirement is met. Weights go on a consist page for a train
  being built. A finished job's sheet stays as it was assessed (#192):
  its lines, blocks and checks as they stood when it was reported or done
  by another crew, not against its cars' later waybills; a build's cars
  keep their place on it after the train leaves, and its result says so.
- **Stage 1 uses a simplified form**: destination blocks on the east
  end's yard tracks (#48). It's an early-game representation, not the
  model. A stage 1 job classifies named cars onto their block tracks
  (ordering: none) with the Retiro block in block order, due at shift
  change. Exact order came with the goods shed (#84).
- **A car is left on its track** when it is uncoupled from the loco and
  clear of the track's fouling point (#61).
- **Yard tracks**, numbered from the main-line side (#49): 1 Retiro and
  2 Mendoza (each a block and where its departures are built), 3 arrival,
  4 local (cars for the goods shed and fuel tanks for the depot wait
  here), 5 storage, 6 empties (empties for the elevator and the materials
  track wait here), 7 repair (bad order). Off the lead in the east
  throat, Track E is the grain elevator's and Track G the goods shed's
  (#84). Track F, the fan track beside the turntable, is the depot's oil
  tanks', and Track M, the first short track, the materials track's (#59;
  implementation choices, retunable). The loco comes to all four ahead of
  its cars: E and G leave the lead away from the yard, and F and M face
  back east, reached by reversing on Track 7. So it runs round them
  first, by the wye at J5; a job there says so in its remarks ("run
  round via J5", #132), and its par allows for it
  ([results.md](results.md)). The rest of the fan and the turntable spur
  hold locos only; the lead and head-shunt are for switching, never a
  block.
- **Stage 2 jobs** (#49), from the [road trains](traffic.md):
  - **Break up an arrival:** its cars to their block tracks, as stage 1;
    opens on arrival, due at the next shift change.
  - **Build a departure:** every car for the train (up to the cap) on its
    track as one coupled cut, left by the loco, with nothing else in it,
    no bad-order car, the Retiro block in block order, its air hoses
    joined between every two cars and every hand brake off (RITO art.
    367, 450; #61). Opens with the arrival before it; due at departure
    time. A build taken and not
    reported done by then holds the train, which leaves when it is, late.
  - **Sort the yard** stays for cars that need moving outside a train's
    jobs: repaired, unloaded or loaded cars with new waybills.
- **Stage 3b jobs** (#84, #59), at Junín's four industries, each with 6 spots
  numbered from its track's buffer; a car is on a spot when its middle is:
  - **Set out at an industry:** opens at a shift change when the industry
    has no set-out or pull open, with up to 6 of the cars waiting for it
    in the yard; due at the next shift change. At the elevator, the
    depot and the materials track any spot does (ordering none); at the
    goods shed each car goes to its
    consignee's door (ordering **exact**), doors 1 up in no particular
    order.
  - **The work:** once the set-out is done, the elevator and the
    materials track load their cut by the next shift change; each of the
    shed's doors unloads or loads its car in 2 hours; the depot's tanks
    are filled from the cut in 3 hours (retunable). Cars not on their
    spots by then go back to waiting.
  - **Pull from an industry:** opens when the work is done, with the cars
    worked; each to its block's track, as a sort; due at the end of the
    shift (at least an hour on).
- **The consist page** of a build: a line per car (tare, load, gross,
  length) and the train's totals (cars, axles, length, tare, gross) in
  whole tonnes, as the RITO weighs a train (art. 211,
  [fa-yard-operations.md](../reference/fa-yard-operations.md)). No
  tonnage limit is checked yet.

## Open

- Which destinations make up the Retiro block, and their order. Stage 1
  uses O'Higgins, Membrillar, Retiro from the ladder end (content,
  retunable).
- Art. 197's place for two-axle cars, left out until the game has one.
  Dangerous goods are left out by a rule in [traffic.md](traffic.md).
- More industries. The fuel and materials places are decided, not yet
  built ([traffic.md](traffic.md), #59).
