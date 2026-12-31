# Traffic

The railway has traffic; jobs are the work needed to process it. Traffic
exists independently of the player's jobs.

## Rules

- **Traffic is cars and trains with a state** (where they are, loaded or
  empty, sound or bad order) and somewhere to go. A train arriving is a
  traffic event, not a job.
- **The flow:** traffic exists → arrives or moves → its
  [disposition](disposition.md) is determined → the work needed is
  identified ([jobs](jobs.md)) → the work is done → the traffic reaches
  its next state.
- **Cars live on across days**, so a player can follow one car through its
  cycle (loaded, moved, sorted, sent out, back). Each car keeps a history
  of what happened to it, off-screen work included.
- **Each car carries a waybill** naming where it is ultimately going. When
  it gets there, a new one is issued (load at the elevator, out to Buenos
  Aires, back empty). The waybill is the goal; the disposition is the next
  step.
- **Traffic comes from a plan in WORLD DATA:** each industry ships and
  receives set car types at set rates, and road trains run to a timetable.
- **Cars are grouped into blocks**, operational units that can travel,
  wait and be handled together.
- **Road trains run to a timetable** (#49): one arrival a shift and the
  departures that follow it (07:00 from Retiro, 09:00 to Retiro, 12:30 to
  Mendoza; 15:00 from Mendoza, 20:30 to Retiro; 23:00 from Retiro, 04:30
  to Mendoza; retunable). The second train to Retiro carries Molinos
  Tassara's traffic, which one a day can't (Tom, 2026-11-24, #105). An
  arrival opens a build job for each departure up to the next arrival. An arrival brings up to 12 cars, by the traffic
  plan; a departure takes at most 16, so a whole train fits the head-shunt behind the loco.
- **Mendoza's road trains appear and leave at the yard tracks' cut-off
  west end**: an arrival stands on the arrival track at the buffer, its
  road loco gone; a departure vanishes from its track. Their road locos
  stay off the map. An arrival is **held outside** while the arrival track
  has anything on it, and comes in late when it clears; the delay is
  recorded.
- **A yard can give each road train its own arrival track and size**
  (#336): Palmira's trains from the east come into the South Yard, each
  onto its own track, and SM-26's onto L1, while Track 1 takes the west's;
  held arrivals go in first come, first served onto each track. A train's
  fewest and most cars are its own where the yard says so (Palmira's
  eastbound departures take up to 30), else the 8 to 12 in and 16 out
  above. On a track with a switch at each end (a through track), an
  arrival stops, and another crew sets a cut, clear of the far end's
  fouling point, as off a buffer. That point is the last within 200 m of
  the far end where another track comes within the fouling clearance, as
  at the switch end. So a switch in the track near either end counts too:
  at Rufino, R4 (La Cesira's spur) near Track 7's far end keeps a crew's
  cuts about 185 m short of R3, with room for about 10 cars (Tom,
  2026-12-31: [decisions](../decisions.md)). A car past either point isn't clear on
  its track.
- **Retiro's road trains run in and out over the crossover** (#78), as
  real trains the game drives: see
  [living-railway.md](living-railway.md#retiro-road-trains).
- **The traffic plan (#50)** decides where cars go:
  - flows between Junín and the stations off the map, each a car type, a
    load and a rate in cars a week, sized to what the timetable can carry
    (each side balances in and out);
  - **a tank keeps one service**, wine or fuel oil (Tom, 2026-12-26,
    #176), or gas oil (Tom, 2026-12-30, #318), and only joins flows of
    that service, so its paint doesn't
    change between trips. A tank new to the yard, at the start or from
    the pool, gets its service by the yard's shares of tank flows;
  - each car serves one flow: loaded, it is billed to where its load goes;
    empty, back to where its flow loads. A car with no flow is billed to
    Junín to unload if loaded, and otherwise joins a flow short of cars
    or goes to storage; stored cars join flows short of cars at shift
    changes;
  - a car that leaves goes on a trip to its waybill's station: its round
    trip (about 8 days for the near stations, 12 for Retiro, 16 for
    Mendoza), give or take a quarter. It is unloaded or loaded there by
    the plan, and comes back on an arrival from that station's side,
    soonest due first, up to the train's cap of 12;
  - a new yard's first arrival from each side brings cars: the 8 soonest
    due back from its stations are due at the start, as if they came back
    before the game began (#135). No car is added for it;
  - each flow keeps a share of cars: its loaded cars a day times its
    cycle, the round trips plus a day and a half at Junín each time
    through (about 370 cars in all);
  - the **pool** is San Martín cars elsewhere on the line. An arrival with
    fewer than 8 cars due takes cars from it for flows short of cars, up
    to 8; a car leaving when its flow has more than 2 over its share stays
    out in the pool once its trip is over, and the pool forgets a car
    after 60 days.
  - At Junín, four industries do the loading and unloading. Two are
    invented (#84): the **grain elevator** loads Junín's grain, and the
    **goods shed** unloads merchandise and wine in casks and loads small
    lots. A car for one waits in the yard (elevator empties on the
    empties track, shed cars on the local track) until a set-out takes it
    there, and is billed on once worked ([jobs.md](jobs.md)).
  - Junín's fuel and materials get places of their own (Tom, 2026-12-26,
    #59), worked as set-outs like the elevator and the shed: **fuel tanks
    are set out at the depot**, on a fan track by the turntable, where the
    depot kept its oil reserve tanks
    ([diesel-traction.md](../reference/diesel-traction.md), Secondary),
    unloaded there and pulled as empties; **materials load on one of the
    two unused short tracks**, an invented loading track. Built as Track
    F, the fan track beside the turntable, where a cut of tanks is
    unloaded 3 hours after its set-out, and Track M, the short track off
    J12, which loads its open cars by the next shift change; 6 spots
    each, as the elevator and the shed. Fuel tanks wait on the local
    track, materials empties on the empties track. The tracks, the spots
    and the times are implementation choices, retunable. A car with no
    flow still meets the placeholder: loaded and left on the local track,
    it is unloaded at the next shift change, then rebilled.
  - **The depot's fuel is gas oil, 2 tanks a week** (Tom, 2026-12-30,
    #318), from Retiro: a diesel depot took gas oil, not fuel oil, and 2
    a week is the derived ceiling if every road loco through Junín
    fuelled there ([fa-service-traffic.md](../reference/fa-service-traffic.md)).
    The tanks are FA's internal-service livery, green with black bands
    and dome (NEFA 560; the card said a yellow band, a customer's gas-oil
    tank, so green is the research's, retunable). Materials stay 4 a week
    to Membrillar, an invented destination.
  - **Fuel tanks aren't placed as dangerous goods yet** (Tom, 2026-12-26,
    #59): only loaded tanks need art. 197's mid-train place, and Junín
    never sends a loaded fuel tank out on a train the player builds.
- **Bulk moves in through trains** (#56), not the road trains: the road
  trains carry wagonload traffic ([fa-freight-traffic.md](../reference/fa-freight-traffic.md)).

- **Molinos Tassara**, a real flour mill west of Junín's station, is an
  off-map destination cars can be sent to (Tom, 2026-11-24, #105). It
  doesn't replace the elevator on the map.
  - It ships bagged flour in box cars to Retiro (6 a week) and receives
    wheat in hoppers from O'Higgins (4 a week). Retunable.
  - A car for Tassara waits on the local track and goes out at the west
    end at the next shift change. It comes back about 2 days later on the
    next arrival from either side. The trip is off-screen.

## Open

- None.
