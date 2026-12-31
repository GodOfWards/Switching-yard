  // ==================================================
  // PERSISTENCE
  // ==================================================
  // The yard is saved as it stands, mid-move included: every vehicle with
  // its speed, the trains, couplings' slack and air, switches, hand brakes,
  // the loco's controls and its traction (load, slip, sand, motor heat and
  // fuel; its cab panel, #311; sand, Start and Stop held on are let go), the clock, the cars' traffic, the jobs and the
  // road trains. That is all of STATE but the notice. A yard saved before
  // road trains isn't carried over: its cars stand where they didn't
  // expect them, and none are away. A save
  // that doesn't fit the yard (WORLD DATA changed since) is set aside for a
  // fresh yard. SAVE_KEY changes with every change to the saved shape.
  //
  // The save is in two parts. The cars and the pool, with their histories,
  // are most of it and change only when something happens to a car, so
  // they are written under CARS_KEY only when carsChanged() was called since
  // (or `all`, on leaving the page); the rest is small and written every
  // time. Both carry the same `saved` count, so a load never joins a rest
  // to cars from another save.
  // Each yard has its own save (#22), named by its SAVE_NAME, so choosing
  // one never touches another's; the yard last played is remembered under
  // LAST_YARD_KEY (WORLD DATA reads it at start).
  // The benchmark page (index.html?bench, CHECKS) saves under keys of its
  // own, never over the player's yard.
  const BENCH = new URLSearchParams(location.search).has("bench");
  const saveKeyOf = id => `switching-game.${YARDS[id].SAVE_NAME}.28` + (BENCH ? ".bench" : "");
  const SAVE_KEY = saveKeyOf(YARD_ID);
  const CARS_KEY = SAVE_KEY + ".cars";
  let saves = 0;

  // The save's two parts, as written under CARS_KEY and SAVE_KEY.
  function saveParts() {
    const { cars, pool, notice, ...rest } = state;
    return { cars: { saved: saves, cars, pool },
             rest: { version: GAME_CONFIG.VERSION, saved: saves, state: { ...rest, notice: null } } };
  }
  function saveYard(all = false) {
    try {
      const withCars = carsDirty || all;
      if (withCars) saves++;
      const p = saveParts();
      if (withCars) { localStorage.setItem(CARS_KEY, JSON.stringify(p.cars)); carsDirty = false; }
      localStorage.setItem(SAVE_KEY, JSON.stringify(p.rest));
    } catch (e) { carsDirty = true; /* storage full or blocked: play goes on unsaved */ }
  }
  // The yard as it stands, as a file for a bug report (#42): both parts of
  // the save under their keys, so writing each into localStorage and
  // reloading opens this yard exactly (docs/design/view.md).
  function saveFileText() {
    const p = saveParts();
    return JSON.stringify({ [SAVE_KEY]: p.rest, [CARS_KEY]: p.cars });
  }

  // Whether a saved STATE fits this yard: the same switches and vehicles,
  // every vehicle on a segment that exists, every train whole, and slack
  // at every coupling.
  function fitsYard(st) {
    const isObj = o => !!o && typeof o === "object";
    const sameKeys = (o, ref) => isObj(o) && Object.keys(o).sort().join() === Object.keys(ref).sort().join();
    if (!isObj(st) || !(st.clock >= 0 && Number.isFinite(st.clock))) return false;
    if (!isObj(st.trains) || !isObj(st.air) || !isObj(st.gaps) || !Number.isInteger(st.nextTrain)) return false;
    if (!isObj(st.work) || !Object.values(st.work).every(w => isObj(w) && ["hook", "unhook"].includes(w.kind)
        && typeof w.a === "string" && typeof w.b === "string" && Number.isFinite(w.done))) return false;
    if (!sameKeys(st.switches, SWITCHES)) return false;
    if (!isObj(st.cars) || !isObj(st.pool) || !Array.isArray(st.jobs) || !Number.isInteger(st.nextJob) || !Number.isInteger(st.moves)
        || !Number.isInteger(st.looseMoves) || (st.lastJob !== null && typeof st.lastJob !== "string")
        || !Number.isInteger(st.locoSense) || !Array.isArray(st.register)
        || !st.register.every(l => isObj(l) && typeof l.number === "string" && Number.isFinite(l.booked) && Number.isFinite(l.late))
        || !Number.isInteger(st.seed) || !Number.isFinite(st.nextShiftAt) || !Number.isFinite(st.timetableAt)) return false;
    if (!Array.isArray(st.held) || !st.held.every(r => isObj(r) && timetableEntry(r.tt) && Number.isFinite(r.at))) return false;
    if (!Number.isFinite(st.roadAt) || !Array.isArray(st.road) || !st.road.every(r => isObj(r) && typeof r.id === "string"
        && timetableEntry(r.tt) && timetableEntry(r.tt).east && Number.isFinite(r.at) && ROAD_ROUTES[r.route]
        && Number.isInteger(r.leg) && r.leg >= 0 && r.leg < ROAD_ROUTES[r.route].length && Number.isFinite(r.speed)
        && ["refused", "accepted", "running", "cutting", "waiting", "shed", "hooking", "check", "ready"].includes(r.status)
        && Array.isArray(r.vehicles) && Array.isArray(r.cars) && Array.isArray(r.locks) && r.locks.every(id => SWITCHES[id])
        && isObj(r.wait) && Number.isFinite(r.checkedAt))) return false;
    if (!Number.isFinite(st.throughAt) || !sameKeys(st.authority, AUTHORITIES) || !Object.values(st.authority).every(h => isObj(h)
        && typeof h.held === "boolean" && (!h.held || Number.isFinite(h.until)))) return false;
    if (!Array.isArray(st.through) || !st.through.every(r => isObj(r) && throughEntry(r.tt) && Number.isFinite(r.at) && Number.isFinite(r.enters)
        && ["offered", "refused", "held", "running", "standing"].includes(r.status) && Number.isFinite(r.speed) && Array.isArray(r.vehicles)
        && Array.isArray(r.locks) && r.locks.every(id => SWITCHES[id]) && typeof r.stood === "boolean"
        && ["waited", "waitYard", "waitOther", "checkedAt"].every(k => Number.isFinite(r[k]))
        && (r.status !== "standing" || Number.isFinite(r.until)) && [null, "authority", "road", "through", "way"].includes(r.heldBy))) return false;
    if (!Number.isInteger(st.nextCar) || !isObj(st.poolCount) || !Number.isInteger(st.poolCount.joined)
        || !Number.isInteger(st.poolCount.left) || !Number.isFinite(st.poolSince)) return false;
    // A car is in the traffic or in the pool, never both; one in the pool
    // is away, with no flow or trip.
    if (Object.keys(st.pool).some(id => st.cars[id])) return false;
    if (!sameKeys(st.industries, INDUSTRIES) || Object.values(st.industries).some(i => !isObj(i)
        || (i.setOut !== null && typeof i.setOut !== "string") || (i.pull !== null && typeof i.pull !== "string")
        || (i.readyAt !== null && !Number.isFinite(i.readyAt)))) return false;
    const carFits = c => isObj(c) && VEHICLE_TYPES[c.type] && !VEHICLE_TYPES[c.type].loco && typeof c.number === "string"
      && Array.isArray(c.history) && (c.waybill === null || !!DESTINATIONS[c.waybill]) && typeof c.loaded === "boolean"
      && (c.flow === null || (!!FLOWS[c.flow] && FLOWS[c.flow].type === c.type))
      // A car keeps its kind's service (#176): one of the loads its kind
      // carries here (null if none does), and none for another kind.
      && (VEHICLE_TYPES[c.type].oneService && Object.values(FLOWS).some(f => f.type === c.type)
        ? Object.values(FLOWS).some(f => f.type === c.type && f.load === c.service) : c.service === null)
      // and serves only flows of it.
      && (c.flow === null || c.service === (VEHICLE_TYPES[c.type].oneService ? FLOWS[c.flow].load : null))
      // A bad-order label (#273): blue (with when its shop work at the
      // yard's own repair siding is done, once begun: #336), or red with
      // when it's fixed; and where it's repaired away, or null: billed
      // there unless still loaded (#274).
      && (c.badOrder === null || (isObj(c.badOrder) && typeof c.badOrder.why === "string"
          && (c.badOrder.label === "blue" ? c.badOrder.fixAt === null || (Number.isFinite(c.badOrder.fixAt) && shopHere(c.badOrder))
            : c.badOrder.label === "red" && Number.isFinite(c.badOrder.fixAt))
          && (c.badOrder.shop === null || (!!DESTINATIONS[c.badOrder.shop] && !!DESTINATIONS[c.badOrder.shop].shop && (c.loaded || c.waybill === c.badOrder.shop)))))
      && (c.away === null ? c.trip === null : Number.isFinite(c.away))
      && (c.spot === null || (isObj(c.spot) && !!INDUSTRIES[c.spot.industry]
          && (c.spot.n === null || (Number.isInteger(c.spot.n) && c.spot.n >= 1 && c.spot.n <= INDUSTRY_SPOTS))));
    for (const id in st.pool) { const c = st.pool[id]; if (!carFits(c) || c.flow !== null || c.trip !== null) return false; }
    // A car on the map always has a waybill: Rufino's saves from before its
    // traffic (v0.25) have none, and start a fresh yard.
    for (const id in st.cars) {
      const c = st.cars[id], t = c.trip;
      if (!carFits(c) || (c.away === null && c.waybill === null)) return false;
      if (c.away !== null && !(isObj(t) && DESTINATIONS[t.at] && DESTINATIONS[t.at].away
          && Number.isFinite(t.back) && typeof t.pool === "boolean")) return false;
    }
    for (const j of st.jobs) if (!isObj(j) || !Array.isArray(j.cars) || !j.cars.every(id => st.cars[id]) || !Number.isFinite(j.due)
        || !Array.isArray(j.overheats) || !Number.isInteger(j.moves)
        || !Array.isArray(j.damaged) || !j.damaged.every(d => isObj(d) && typeof d.id === "string" && (d.label === "blue" || d.label === "red"))
        || !Array.isArray(j.limitsPassed) || !j.limitsPassed.every(l => isObj(l) && (!!AUTHORITIES[l.authority] || MAP_EDGES.includes(l.edge)) && Number.isFinite(l.at))) return false;
    for (const id in SWITCHES) if (!SWITCHES[id].legs.includes(st.switches[id].set)) return false;
    if (st.turntable !== null && !(TURNTABLE && isObj(st.turntable) && st.vehicles[st.turntable.vehicle]
        && st.vehicles[st.turntable.vehicle].seg === TURNTABLE.bridge && Number.isFinite(st.turntable.done))) return false;
    // Every loco, and every car not away, has a vehicle.
    const startIds = {};
    for (const t of START_TRAINS) for (const v of t.vehicles) if (!CARS[v.id]) startIds[v.id] = v.type;
    for (const id in st.cars) if (st.cars[id].away === null) startIds[id] = st.cars[id].type;
    const runOf = {};                     // a through train's vehicles on the map
    for (const r of st.through) for (const id of r.vehicles) { startIds[id] = throughType(id); runOf[id] = r.id; }
    // A Retiro road train's (#78): its loco, and its cars, away while they
    // run in or out.
    for (const r of st.road) for (const id of r.vehicles) { startIds[id] = st.cars[id] ? st.cars[id].type : ROAD_LOCO; runOf[id] = r.id; }
    if (!sameKeys(st.vehicles, startIds)) return false;
    for (const id in st.vehicles) {
      const v = st.vehicles[id], type = VEHICLE_TYPES[v.type];
      if (v.id !== id || v.type !== startIds[id] || !SEGMENTS[v.seg] || !st.trains[v.train] || (v.run || null) !== (runOf[id] || null)) return false;
      if (!(v.s >= 0 && v.s <= segmentLength(v.seg)) || !Number.isFinite(v.speed)) return false;
      if (Math.abs(v.dir) !== 1 || Math.abs(v.flip) !== 1 || !!type.loco !== isObj(v.controls)) return false;
      const c = v.controls;
      if (c && (!["load", "pull", "sand", "heat", "fuel", "rpm", "fuelPressure", "oil", "water", "reservoir"].every(k => Number.isFinite(c[k]) && c[k] >= 0) || !Number.isFinite(c.rpmRate)
          || !["battery", "fuelPump", "engineRun", "cranking", "stopping", "running"].every(k => typeof c[k] === "boolean")
          || !Number.isInteger(c.throttle) || c.throttle < 0 || c.throttle > THROTTLE_NOTCHES
          || typeof c.slip !== "boolean" || typeof c.tripped !== "boolean" || typeof c.sanding !== "boolean"
          || (c.emptyAt !== null && !Number.isFinite(c.emptyAt)))) return false;
    }
    const placed = {};
    for (const tid in st.trains) {
      const ids = st.trains[tid].vehicles;
      if (st.trains[tid].id !== tid || !Array.isArray(ids) || !ids.length) return false;
      for (let i = 0; i < ids.length; i++) {
        const v = st.vehicles[ids[i]];
        if (!v || v.train !== tid || placed[ids[i]]) return false;
        placed[ids[i]] = true;
        if (i && !Number.isFinite(st.gaps[pairKey(ids[i - 1], ids[i])])) return false;
      }
    }
    return Object.keys(placed).length === Object.keys(startIds).length;
  }

  // The saved yard, if there is one that fits; otherwise the fresh one
  // makeState() built stays.
  function loadYard() {
    try {
      // Saves of an older shape are never read again: free their space.
      const current = new Set(Object.keys(YARDS).flatMap(id => [saveKeyOf(id), saveKeyOf(id) + ".cars"]));
      for (const k of Object.keys(localStorage))
        if (/^switching-game\.[\w-]+\.\d+(\.cars)?$/.test(k) && !current.has(k)) localStorage.removeItem(k);
      const saved = JSON.parse(localStorage.getItem(SAVE_KEY)), cars = JSON.parse(localStorage.getItem(CARS_KEY));
      if (!saved || !cars || saved.saved !== cars.saved) return false;
      const st = { ...saved.state, cars: cars.cars, pool: cars.pool };
      if (fitsYard(st)) {
        for (const id in st.vehicles) if (st.vehicles[id].controls) Object.assign(st.vehicles[id].controls, { sanding: false, cranking: false, stopping: false });
        state = st; saves = cars.saved; carsDirty = false; return true;
      }
    } catch (e) { /* unreadable or blocked: start fresh */ }
    return false;
  }

  // A fresh yard as WORLD DATA lays it out, saved over the old one.
  function newYard() {
    state = makeState();
    saveYard(true);
  }

  // Another yard's saved clock, for the chooser: null if it has no save.
  function savedClock(id) {
    try { const c = JSON.parse(localStorage.getItem(saveKeyOf(id))).state.clock; return Number.isFinite(c) ? c : null; }
    catch (e) { return null; }
  }
  // Play another yard: this one is saved, that one becomes the yard last
  // played, and the page starts again with it (WORLD DATA is unpacked for
  // one yard at start).
  function switchYard(id) {
    saveYard(true);
    try { localStorage.setItem(LAST_YARD_KEY, id); } catch (e) { return; }
    location.reload();
  }

  const restored = !BENCH && loadYard();
  if (!BENCH) try { localStorage.setItem(LAST_YARD_KEY, YARD_ID); } catch (e) { /* storage blocked */ }

