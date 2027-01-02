  // ==================================================
  // STATE
  // ==================================================
  function makeState() {
    // `clock` is the time of day, in seconds since midnight before day 1.
    // `air` holds each coupling whose air is connected, by its pair key, with
    // how far its charge has come (0 to 1).
    // `gaps` holds each coupling's opening past touching, by its pair key: 0
    // buffers touching, its free play (freePlay()) fully stretched before the
    // draft gear. `work` holds the shunter's work under way at a coupling or
    // a meeting of buffers, by its pair key: hooking up or uncoupling, and
    // when it is done (#33).
    // `cars` holds each car in the game's traffic, by id: its kind, number
    // and line initials (or null), whether it is loaded, its `service` (the
    // load it keeps to, a flow's, where its kind has `oneService`: #176; or
    // null), its flow (a FLOWS id, or null), its waybill (a DESTINATIONS id, or null), its `spot` at
    // an industry while it is set out there (null, or the industry and the
    // spot's number, null where any spot does), its bad-order label (or
    // null: #273, its colour, blue or red, why, and when a red one is
    // fixed where it stands), whether it is away off the map (null, or since when) and its
    // history. A car away has no vehicle; its `trip` says which
    // station it is at, when it is due back, and whether it stays out in
    // the pool instead. `pool` holds the cars out in the pool, by id, each
    // with when it went there; `nextCar` numbers the cars that join, and
    // `poolCount` counts those that joined and left since `poolSince`.
    // `industries` holds, by industry, its set-out job open or being
    // worked, when that work is done (`readyAt`), and its pull job. `jobs`
    // holds the jobs open and the last JOBS_KEPT finished, each with its
    // own `moves`. `moves` counts the loco's changes of direction,
    // `locoSense` the way it last moved (+1 cab first, −1 back, 0 not yet);
    // `lastJob` is the job last worked, which the next moves made light go
    // to, and `looseMoves` those made with jobs taken before any was worked
    // (#132; countMoves());
    // `register` is Junín's train register (#62): a line for each road or
    // through train run in REGISTER_DAYS, with its booked and actual times,
    // how late, the yard's cause (naming its root, #47) and, for a
    // departure, how many of its build's cars missed it and the train they
    // wait for;
    // `nextShiftAt` is the next shift change to act on, and `timetableAt`
    // the time from which road trains are still to run; `held` lists the
    // arrivals held outside, waiting for the arrival track; `roadAt` the
    // time from which Retiro's road trains (#78) are still to start, and
    // `road` those started: offered, refused, coming in, a road loco off
    // shed, standing for the station's check, or leaving, each with its
    // vehicles on the map, its speed and its waits by cause. `throughAt` is
    // the time from which through trains are still to be offered, from
    // OFFER_LEAD_SECONDS before the start: one due at the map inside that
    // lead is already on its way, offered at once and on time (#409);
    // `through` lists those offered, held, running or standing at the
    // station, each with its vehicles on the map, its speed and the
    // switches it holds locked. `authority` says, for each of AUTHORITIES
    // (the main, and Rufino's branch: #143), whether the player holds it,
    // and until when. `turntable`, while the turntable (#21) turns a loco,
    // names it and when the turn is done; null otherwise. `seed` drives the
    // game's choices of traffic.
    const st = { clock: START_CLOCK, switches: {}, vehicles: {}, trains: {}, air: {}, gaps: {}, work: {}, nextTrain: 1,
                 cars: {}, jobs: [], nextJob: 1, moves: 0, locoSense: 0, lastJob: null, looseMoves: 0, register: [], nextShiftAt: START_CLOCK,
                 timetableAt: START_CLOCK, held: [], roadAt: START_CLOCK, road: [], throughAt: START_CLOCK - OFFER_LEAD_SECONDS, through: [],
                 authority: Object.fromEntries(Object.keys(AUTHORITIES).map(a => [a, { held: false, until: null }])),
                 pool: {}, nextCar: 1, poolCount: { joined: 0, left: 0 }, poolSince: START_CLOCK, industries: {},
                 turntable: null, seed: Math.floor(Math.random() * 2 ** 31), notice: null };
    for (const id in SWITCHES) st.switches[id] = { set: SWITCHES[id].normal };
    for (const id in INDUSTRIES) st.industries[id] = { setOut: null, readyAt: null, pull: null };
    state = st;                           // walk() reads the switches as it lays trains out
    for (const t of START_TRAINS) {
      for (const v of t.vehicles) addVehicle(v.id, startType(v), v.flip);
      layTrain(t.segment, t.s, t.dir, t.vehicles.map(v => v.id));
      // A cut on a yard track stands secured, its car nearest the buffer
      // with the hand brake set (#109).
      const track = TRACK_OF[t.segment], cars = t.vehicles.filter(v => !VEHICLE_TYPES[startType(v)].loco).map(v => st.vehicles[v.id]);
      if (track && cars.length === t.vehicles.length)
        cars.reduce((a, b) => trackOffset(track, b.seg, b.s) > trackOffset(track, a.seg, a.s) ? b : a).handBrake = true;
    }
    for (const id in CARS) {
      const t = START_TRAFFIC[id] || {}, car = CARS[id];
      st.cars[id] = { type: car.type, number: car.number, line: car.line || null, loaded: car.loaded,
                      service: t.flow ? serviceOf(car.type, t.flow) : pickService(car.type), flow: t.flow || null, waybill: t.waybill || null, spot: null,
                      badOrder: t.badOrder ? { label: "blue", why: t.badOrder, fixAt: null, shop: null } : null,
                      away: st.vehicles[id] ? null : START_CLOCK, trip: null, history: [] };
      if (st.vehicles[id]) {
        if (t.flow) st.cars[id].waybill = flowWaybill(id);
        if (st.cars[id].waybill) logCar(id, `Waybill: ${DESTINATIONS[st.cars[id].waybill].name}`);
        if (t.badOrder) logCar(id, `Blue label: ${t.badOrder}`);
      } else startTrip(id);
    }
    // Each flow's share of cars that the starting ones don't fill join
    // now, already on their trips. Each new car adds one to its flow's
    // cars, so they are counted once, and the numbers taken are kept in
    // one set, not gathered again for each car (#397).
    const used = usedNumbers();
    for (const f in FLOWS)
      for (let n = flowCars(f), share = flowShare(f); n < share; n++) startTrip(newCar(FLOWS[f].type, serviceOf(FLOWS[f].type, f), used), f);
    for (const side of new Set(TIMETABLE.filter(tt => tt.arrives).map(tt => tt.side))) dueForFirstArrival(side);
    runEvents();                          // the first shift's jobs open
    return st;
  }
  // Puts vehicle `id` of kind `type` into STATE, standing and in no train.
  function addVehicle(id, type, flip = 1) {
    state.vehicles[id] = { id, type, flip, speed: 0, handBrake: false };
    // A loco's controls, and its traction (#117): the `load` built up (a
    // share of full), the `pull` it gives this step (N), whether its wheels
    // `slip`, whether sand is going on (`sanding`) and how much is left in
    // the box (`sand`, a share), its motors' `heat` (1 trips them) and
    // whether they are `tripped`, its `fuel` in litres, when it ran dry
    // (`emptyAt`, or null), and its engine's speed (`rpm`) and how fast
    // that is changing (`rpmRate`, rpm/s; #239). Then its cab panel
    // (#311): the `battery` and `fuelPump` switched on, the engine control
    // at Run (`engineRun`, false at Idle), Start held (`cranking`) or Stop
    // (`stopping`), whether the engine is `running`, holding by itself,
    // and its fuel pressure, oil pressure (each a share of full) and
    // cooling `water` (°C), and its main `reservoir` of brake air, a share
    // of full (#338). A loco starts idling and warm, with a full
    // tank and box: a new shift finds the engine running (Tom,
    // 2026-12-30).
    const tr = VEHICLE_TYPES[type].traction;
    if (VEHICLE_TYPES[type].loco) state.vehicles[id].controls = { reverser: 0, throttle: 0, locoBrake: 0, trainBrake: 0,
      locoApplied: 0, trainApplied: 0, emergency: false,
      load: 0, pull: 0, slip: false, sanding: false, sand: 1, heat: 0, tripped: false, fuel: tr ? tr.tank : 0, emptyAt: null,
      rpm: tr ? ENGINE_RPM[0] : 0, rpmRate: 0,
      battery: !!tr, fuelPump: !!tr, engineRun: !!tr, cranking: false, stopping: false, running: !!tr,
      fuelPressure: tr ? 1 : 0, oil: tr ? 1 : 0, water: tr ? WATER_RUN_C : WATER_COLD_C, reservoir: 1 };
  }
  // Lays vehicles `ids` out as one train, coupled and bunched, back from
  // its head end, which stands `s` metres along `segment` facing `dir` (+1
  // toward the segment's `b`). Each vehicle must already be in no train.
  function layTrain(segment, s, dir, ids) {
    const train = { id: "t" + state.nextTrain++, vehicles: [] };
    let end = { seg: segment, s, travel: -dir };              // walking back from the head
    for (const id of ids) {
      const v = state.vehicles[id], half = vehicleType(v).length / 2;
      const c = walk(end.seg, end.s, end.travel, half);
      Object.assign(v, { train: train.id, seg: c.seg, s: c.s, dir: -c.travel, speed: 0 });
      if (train.vehicles.length) state.gaps[pairKey(train.vehicles[train.vehicles.length - 1], id)] = 0;
      train.vehicles.push(id);
      end = walk(c.seg, c.s, c.travel, half);
    }
    state.trains[train.id] = train;
    for (const id of ids) trailSwitches(state.vehicles[id]);
    return train;
  }
  let state = null;                     // made once every helper exists, at the end of EAST END
  // Whether the cars or the pool changed since they were last saved. Whatever
  // changes either calls carsChanged(); PERSISTENCE writes them only then.
  let carsDirty = true;
  const carsChanged = () => { carsDirty = true; };

