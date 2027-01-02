  // ==================================================
  // TRAFFIC
  // ==================================================
  // The cars' traffic and the road trains that carry it, stepped from
  // OPERATIONS: waybills from the traffic plan's flows, trips off the map
  // and the pool; arrivals let in and the cars they bring; departures, the
  // builds that feed them and the cars that miss them; work done off-screen
  // by another crew; and a job's result when the player reports it.

  // Issues car `id` its waybill from the plan: by its flow, to where its
  // load goes or, empty, back to where its flow loads. A car with no flow
  // is billed to Junín to unload if loaded; empty, it joins a flow short of
  // cars, or goes to storage.
  // A car needing repair away (#274) is billed there instead, once empty.
  function rebill(id, at) {
    const c = state.cars[id];
    if (c.badOrder && c.badOrder.shop && !c.loaded) { if (c.waybill !== c.badOrder.shop) toShop(id, at); return; }
    if (!c.flow && !c.loaded) c.flow = flowFor(id, { shortOnly: true });
    c.waybill = c.flow ? flowWaybill(id) : c.loaded ? HOME : "stored";
    logCar(id, `Waybill: ${DESTINATIONS[c.waybill].name}`, at);
  }

  // The traffic plan (#50). A station of a flow is a DESTINATIONS id off
  // the map, or HOME, the yard itself, which waybills name by what the car
  // is there for: a flow's industry, or else the placeholder's tracks.
  const homeAs = (station, loaded, f) => station !== HOME ? station : f.atHome || (loaded ? HOME : "forLoading");
  function flowWaybill(id) {
    const c = state.cars[id], f = FLOWS[c.flow];
    return c.loaded ? homeAs(f.to, true, f) : homeAs(f.from, false, f);
  }
  // The side a station's cars come back from: its `side`, or its block.
  const sideOf = x => DESTINATIONS[x].side || DESTINATIONS[x].block;
  const offMapEnds = f => [FLOWS[f].from, FLOWS[f].to].filter(s => s !== HOME);
  // The cars a flow keeps: its loaded cars a day times its cycle, the
  // round trip to each station off the map and a pass through Junín each.
  function flowShare(f) {
    const ends = offMapEnds(f);
    const days = ends.reduce((t, e) => t + DESTINATIONS[e].away / DAY, 0) + YARD_DAYS_PER_PASS * ends.length;
    return Math.round(FLOWS[f].perWeek / 7 * days);
  }
  // The cars serving flow `f`, not counting those staying out in the pool.
  const flowCars = f => Object.values(state.cars).filter(c => c.flow === f && !(c.trip && c.trip.pool)).length;
  // A flow for a car of kind `type` (any kind if null), of load `service`
  // if given, with a station on `side` if given: one short of cars if any,
  // else (unless `shortOnly`) any; picked by rate. Null when none fits.
  function pickFlow(type, { side = null, shortOnly = false, service = null } = {}) {
    const fits = Object.keys(FLOWS).filter(f => (!type || FLOWS[f].type === type) && (!service || FLOWS[f].load === service)
      && (!side || offMapEnds(f).some(e => sideOf(e) === side)));
    const short = fits.filter(f => flowCars(f) < flowShare(f));
    const from = short.length ? short : shortOnly ? [] : fits;
    let r = random() * from.reduce((t, f) => t + FLOWS[f].perWeek, 0);
    for (const f of from) { if (r < FLOWS[f].perWeek) return f; r -= FLOWS[f].perWeek; }
    return from.length ? from[from.length - 1] : null;
  }
  // A flow for car `id`: one of its kind and, if it keeps one, its service.
  const flowFor = (id, opts = {}) => pickFlow(state.cars[id].type, { ...opts, service: state.cars[id].service });
  // Tank service (#176). The service a car of kind `type` keeps on flow
  // `f`: the flow's load where its kind keeps one, else null.
  const serviceOf = (type, f) => VEHICLE_TYPES[type].oneService ? FLOWS[f].load : null;
  // A service for a new car of kind `type` with no flow yet (null where
  // its kind keeps none): one of the loads of the yard's flows of its
  // kind, picked by their shares of cars. Null when none carries its kind.
  function pickService(type) {
    if (!VEHICLE_TYPES[type].oneService) return null;
    const fits = Object.keys(FLOWS).filter(f => FLOWS[f].type === type);
    let r = random() * fits.reduce((t, f) => t + flowShare(f), 0);
    for (const f of fits) { if (r < flowShare(f)) return FLOWS[f].load; r -= flowShare(f); }
    return fits.length ? FLOWS[fits[fits.length - 1]].load : null;
  }
  // The numbers the cars in the yard's traffic and the pool carry.
  const usedNumbers = () => new Set([...Object.values(state.cars), ...Object.values(state.pool)].map(c => c.number));
  // A car new to the game, of kind `type` and service `service` (null for
  // one picked by pickService()), away: an unused number in its kind's
  // band, and now and then the San Martín's own initials. `used` is the
  // numbers taken (usedNumbers()); a caller adding many cars passes one
  // set for them all, which gains each new car's number (#397).
  function newCar(type, service = null, used = usedNumbers()) {
    carsChanged();
    const id = "p" + state.nextCar++, [lo, hi] = CAR_NUMBERS[type];
    let number;
    do number = String(lo + Math.floor(random() * (hi - lo + 1))); while (used.has(number));
    used.add(number);
    state.cars[id] = { type, number, line: random() < POOL_LINE_SHARE ? POOL_LINE : null, loaded: false,
                       service: service || pickService(type), flow: null,
                       waybill: null, spot: null, badOrder: null, away: state.clock, trip: null, history: [] };
    return id;
  }
  // Puts car `id`, away at the start, on a trip of `flow` (or its own, or
  // one that fits it), part way through: at one of the flow's stations
  // off the map, picked by time spent there, due back within its round
  // trip. A car no flow fits goes to the pool.
  function startTrip(id, flow) {
    carsChanged();
    const c = state.cars[id];
    c.flow = flow || c.flow || flowFor(id);
    if (!c.flow) return toPool(id, state.clock);
    const ends = offMapEnds(c.flow);
    let r = random() * ends.reduce((t, e) => t + DESTINATIONS[e].away, 0), x = ends[ends.length - 1];
    for (const e of ends) { if (r < DESTINATIONS[e].away) { x = e; break; } r -= DESTINATIONS[e].away; }
    const back = state.clock + random() * DESTINATIONS[x].away;
    Object.assign(c, { loaded: x === FLOWS[c.flow].to, waybill: x, away: back - DESTINATIONS[x].away,
                       trip: { at: x, back, pool: false } });
  }
  // At the start, the first arrival from `side` has cars to bring (#135):
  // of the cars at its stations, its fewest (minCars()) soonest due are
  // due by now, as if they came back since a train before the game began.
  // Flows keep their shares: no car is added.
  function dueForFirstArrival(side) {
    const tt = TIMETABLE.find(t => t.arrives && t.side === side);
    const ids = Object.keys(state.cars).filter(id => {
      const t = state.cars[id].trip;
      return t && !t.pool && !DESTINATIONS[t.at].westEnd && sideOf(t.at) === side;
    }).sort((a, b) => state.cars[a].trip.back - state.cars[b].trip.back).slice(0, tt ? minCars(tt) : ARRIVAL_CARS_MIN);
    for (const id of ids) {
      const c = state.cars[id];
      if (c.trip.back <= state.clock) continue;
      c.trip.back = state.clock;
      c.away = state.clock - DESTINATIONS[c.trip.at].away;
    }
  }
  // Car `id`'s trip is over: at its station it was unloaded, if its load
  // was for there, or loaded, if it came empty to load there, and
  // repaired if it went with a blue label. Its history has it halfway
  // through the trip.
  function resolveTrip(id) {
    carsChanged();
    const c = state.cars[id], f = FLOWS[c.flow], x = c.trip.at, when = (c.away + c.trip.back) / 2;
    const name = DESTINATIONS[x].name;
    if (f && c.loaded && x === f.to) { c.loaded = false; logCar(id, `Unloaded at ${name}`, when); }
    else if (f && !c.loaded && x === f.from) { c.loaded = true; logCar(id, `Loaded at ${name}`, when); }
    else logCar(id, `At ${name}`, when);
    // A car that left loaded with a blue label (#273) is repaired there.
    if (c.badOrder) { c.badOrder = null; logCar(id, `Repaired at ${name}: label off`, when); }
    c.away = null; c.trip = null;
  }
  // Car `id` stays out on the San Martín, elsewhere on the line: it moves
  // to the pool, with when, and leaves the jobs that list it.
  function toPool(id, at) {
    carsChanged();
    const c = state.cars[id];
    Object.assign(c, { flow: null, waybill: null, spot: null, away: at, trip: null });
    logCar(id, "Stays out on the San Martín, elsewhere on the line", at);
    state.pool[id] = c;
    delete state.cars[id];
    for (const j of state.jobs) {
      j.cars = j.cars.filter(x => x !== id);
      j.damaged = j.damaged.filter(d => d.id !== id);
      if (j.result && j.result.left) j.result.left = j.result.left.filter(x => x !== id);
    }
  }
  // A car joins an arrival from `side` out of the pool: a flow short of
  // cars with a station on that side gets a car of its kind (and, for a
  // tank, of its service: #176), one in the pool or a new one, coming from
  // that station by the plan. Returns its
  // id, or null when no flow there is short. Only short flows, so that
  // the arrivals from Retiro, at least 8 cars each twice a day, don't fill
  // the one departure to Retiro (16 cars) past what it can take.
  function joinFromPool(side, at) {
    carsChanged();
    const f = pickFlow(null, { side, shortOnly: true });
    if (!f) return null;
    const type = FLOWS[f].type, service = serviceOf(type, f);
    let id = Object.keys(state.pool).find(p => state.pool[p].type === type && state.pool[p].service === service);
    if (id) { state.cars[id] = state.pool[id]; delete state.pool[id]; }
    else id = newCar(type, service);
    const c = state.cars[id], x = offMapEnds(f).find(e => sideOf(e) === side);
    Object.assign(c, { flow: f, loaded: x === FLOWS[f].to, waybill: x, away: at, trip: { at: x, back: at, pool: false } });
    logCar(id, "Joined from the San Martín's cars elsewhere on the line", at);
    state.poolCount.joined++;
    return id;
  }

  // The track an arrival comes onto: its own `track`, its way's at the
  // east end, or else ARRIVAL_TRACK (#336: Palmira's trains from the east
  // come into the South Yard, SM-26's onto L1). Every track an arrival
  // comes onto, and how the board names one.
  const arrivalTrack = tt => tt.track || (tt.east && ROAD_WAYS[tt.east].track) || ARRIVAL_TRACK;
  const ARRIVAL_TRACKS = [...new Set([ARRIVAL_TRACK, ...TIMETABLE.filter(tt => tt.arrives).map(arrivalTrack)])];
  const trackName = t => `Track ${YARD_TRACKS[t].number}`;
  // The fewest and most cars a road train runs with: its own `minCars` and
  // `maxCars` (Palmira's eastbound departures take up to 30: Tom,
  // 2026-12-30, #336), or else CONFIG's.
  const minCars = tt => tt.minCars || ARRIVAL_CARS_MIN;
  const maxCars = tt => tt.maxCars || (tt.arrives ? ARRIVAL_CARS_MAX : DEPARTURE_MAX_CARS);
  // Lets in the arrivals held outside, first come first onto each track,
  // while it stands clear and no east-end arrival has its route set for it.
  function letInArrivals(at) {
    for (const run of [...state.held]) {
      const track = arrivalTrack(timetableEntry(run.tt));
      if (state.held.find(h => arrivalTrack(timetableEntry(h.tt)) === track) !== run || !trackClear(track)
          || state.road.some(r => r.kind === "arrival" && r.status !== "refused" && arrivalTrack(timetableEntry(r.tt)) === track)) continue;
      state.held = state.held.filter(h => h !== run);
      arrive(run, at);
    }
  }
  // Whether nothing stands on yard track `trackId`, not even an end.
  function trackClear(trackId) {
    const g = TRACK_GEOM[trackId];
    for (const id in state.vehicles) {
      const v = state.vehicles[id], e = vehicleEnds(v);
      if ([v, e.head, e.tail].some(p => g.segs[p.seg])) return false;
    }
    return true;
  }
  // The cars a road train from `tt`'s side brings at `at`: those due back
  // by then from the stations on its side, soonest due first, up to its
  // most (maxCars()), topped up from the pool toward its fewest; none
  // already on a road train at the east end coming in.
  function arrivalCars(tt, at) {
    const coming = new Set(state.road.flatMap(r => r.cars));
    const ids = Object.keys(state.cars).filter(id => {
      const t = state.cars[id].trip;
      return t && !t.pool && t.back <= at && !coming.has(id) && (DESTINATIONS[t.at].westEnd || sideOf(t.at) === tt.side);
    }).sort((a, b) => state.cars[a].trip.back - state.cars[b].trip.back).slice(0, maxCars(tt));
    for (let id; ids.length < minCars(tt) && (id = joinFromPool(tt.side, at));) ids.push(id);
    return ids;
  }
  // A road train arrives at `at`, onto its track (arrivalTrack()), with its cars
  // (arrivalCars()). Each is loaded or unloaded at its station by the plan,
  // and billed on. A job opens to break it up, due at the shift change, and
  // one to build each departure that follows it, up to the next arrival.
  // A road train at the east end, `road` (#78), brings the cars it ran in with,
  // already standing on the track; or, done at once in a skip, its cars
  // are laid there as any arrival's. Its lateness and cause are its own.
  function arrive(run, at, road = null) {
    const tt = timetableEntry(run.tt), late = Math.max(0, at - run.at), onMap = !!road && road.vehicles.length > 0;
    const ids = onMap ? road.cars : arrivalCars(tt, at);
    const note = late < ON_TIME_SECONDS ? "" : road ? `, ${lateText(late)} late` : `, held outside ${lateText(late)}`;
    const delay = road ? roadDelay(road, late) : { cause: `${trackName(arrivalTrack(tt))} not clear`, yardLate: late };
    registerTrain({ number: tt.number, name: trainName(tt), passenger: false, kind: "arrival", booked: run.at, late, ...delay });
    const root = delay.yardLate >= ON_TIME_SECONDS ? arrivalRoot(tt, delay, road) : null;
    for (const id of ids) {
      resolveTrip(id);
      if (!onMap) addVehicle(id, state.cars[id].type);
      logCar(id, `Arrived on ${trainName(tt)}${note}`, at);
      rebill(id, at);
    }
    if (ids.length) {
      if (!onMap) layOnTrack(arrivalTrack(tt), ids);
      addJob({ kind: "breakup", title: `Break up ${trainName(tt)}`, short: `Break up ${tt.number}`, opens: at,
               due: shiftAt(at).end, cars: ids, run: run.id, arrivedLate: late, root, ...(tt.east ? { east: true } : {}) });
    }
    for (const next of feeds(run))
      if (next.at >= state.timetableAt && !state.jobs.some(j => j.run === next.id)) openBuild(next, at);
  }
  // The departures arrival `run` feeds: those after it, up to the next
  // arrival.
  function feeds(run) {
    const out = [];
    for (const next of runsBetween(run.at + 1, run.at + DAY)) {
      if (timetableEntry(next.tt).arrives) break;
      out.push(next);
    }
    return out;
  }
  // Knock-on delays (#47; docs/design/results.md). An arrival the yard
  // made late is the root of a late departure it brought cars for: how
  // the departure's cause names it, "after 1101 held outside 40 min". A
  // east-end arrival (#78) refused by the yard was held at the station behind (heldAt); one
  // only stopped on sight on its way in was late in.
  function arrivalRoot(tt, delay, road) {
    const refused = road && ["track", "route", "loco", "main"].some(c => road.wait[c] > 0);
    const how = !road ? "held outside" : refused ? `held at ${heldAt(tt)}` : "late in";
    return `after ${tt.number} ${how} ${lateText(delay.yardLate)}`;
  }
  // The root of build `cars`' lateness for departure `run`: the latest
  // arrival that day the yard made late and that brought any of them, by
  // its break-up job; null when none did.
  function buildRoot(run, cars) {
    const b = state.jobs.filter(j => j.kind === "breakup" && j.root && j.opens > run.at - DAY && j.cars.some(id => cars.includes(id)))
      .sort((a, b) => b.opens - a.opens)[0];
    return b ? b.root : null;
  }
  // The arrival held, outside or at the station behind (heldAt), whose cars departure
  // `runId` waits on, for the board: "1101 held outside: its cars aren't
  // in yet"; null when none is.
  function heldFeeding(runId) {
    const held = [...state.held.map(run => ({ run, where: "outside" })),
                  ...state.road.filter(r => r.kind === "arrival" && r.status === "refused").map(run => ({ run, where: `at ${heldAt(timetableEntry(run.tt))}` }))];
    const h = held.find(h => feeds(h.run).some(n => n.id === runId));
    return h ? `${timetableEntry(h.run.tt).number} held ${h.where}: its cars aren't in yet` : null;
  }
  // Opens the job to build departure `run`: every car on the map whose
  // disposition is its block, up to its most (maxCars()), those already on
  // its track first.
  function openBuild(run, at) {
    const tt = timetableEntry(run.tt), track = blockTracks(tt.block)[0];
    const onTrack = id => trackAt(state.vehicles[id]) === track ? 0 : 1;
    const cars = Object.keys(state.cars).filter(id => state.cars[id].away === null && dispositionOf(id) === tt.block)
      .sort((a, b) => onTrack(a) - onTrack(b)).slice(0, maxCars(tt));
    // An east-end departure's build must be ready for its road loco off shed.
    return addJob({ kind: "build", title: `Build ${trainName(tt)}`, short: `Build ${tt.number}`, opens: at, due: run.at,
                    cars, run: run.id, block: tt.block, departed: null, root: buildRoot(run, cars), ...(tt.east ? { ready: roadStartAt(tt, run.at) } : {}) });
  }
  // A departure's time has come. Built, or not taken (and so built now by
  // another crew), it leaves; taken and not reported done, it waits for
  // the player. With no job (its arrival still held), one opens and
  // another crew does it.
  function departureDue(run) {
    const j = state.jobs.find(j => j.run === run.id) || openBuild(run, run.at);
    if (j.taken && !j.result) return;
    if (!j.result) doOffScreen(j, run.at);
    depart(j, run.at);
  }
  // Build job `job`'s train leaves at `at`, taking its cars that stand
  // where they belong: on its track, left by the loco, sound. They go away,
  // off the map, on a trip to their waybills' stations; the rest wait for
  // the next train. A car whose flow has more than FLOW_SLACK cars over
  // its share will stay out in the pool once its trip is over.
  // An east-end departure (#78) gives the cars its road loco took, `taken`,
  // which leave on the map, and its own delay.
  // The train isn't held for the cars of its build that miss it (#47):
  // each still for its block, on the map, waits for the next train to it,
  // and says why in its history; the register's line counts them. A late
  // build's cause names its root, the arrival the yard made late that
  // brought its cars (buildRoot()).
  function depart(job, at, taken = null, delay = null) {
    const tt = timetableEntry(job.run.split(".")[0]), late = Math.max(0, at - job.due);
    const going = taken || job.cars.filter(id => state.cars[id].away === null && dispositionOf(id) === job.block && dispositionMet(id));
    const missed = job.cars.filter(id => state.cars[id] && state.cars[id].away === null && dispositionOf(id) === job.block && !going.includes(id));
    const nextRun = runsBetween(job.due + 1, job.due + 2 * DAY).find(r => timetableEntry(r.tt).block === job.block);
    const next = nextRun ? timetableEntry(nextRun.tt).number : null;
    for (const id of going) sendAway(id, at, `Left on ${trainName(tt)}${late >= ON_TIME_SECONDS ? `, ${lateText(late)} late` : ""}`, !!taken);
    for (const id of missed) logCar(id, `Missed ${tt.number}, ${missedWhy(id, job.block, going.length >= maxCars(tt))}${next ? `; waits for ${next}` : ""}`, at);
    job.departed = { at, cars: going.length, late, missed: missed.length, next };
    const d = { ...(delay || { cause: "Build not ready", yardLate: late }) };
    if (job.root && d.cause && /build not ready$/i.test(d.cause)) d.cause += `, ${job.root}`;
    registerTrain({ number: tt.number, name: trainName(tt), passenger: false, kind: "departure", booked: job.due, late,
                    ...d, missed: missed.length, next });
  }
  // Why car `id`, for `block`, wasn't on its train: `full` when the train
  // left with its most cars (#288). One coupled to a red-labelled
  // car was cut off with it (#287).
  function missedWhy(id, block, full = false) {
    if (inPlayerTrain(state.vehicles[id])) return "in the loco's train";
    if (dispositionMet(id)) return trainOf(state.vehicles[id]).vehicles.some(redLabel) ? "behind a red-labelled car"
      : full ? "train full" : "not in its cut";
    return `not on Track ${blockTracks(block).map(t => YARD_TRACKS[t].number).join(" or ")}`;
  }
  // Car `id` leaves at `at` on a trip to its waybill's station: off the
  // map now, or, `onTrain`, as its train runs off it.
  function sendAway(id, at, text, onTrain = false) {
    if (!onTrain) {
      detach(id);
      delete state.vehicles[id];
    }
    const c = state.cars[id], x = c.waybill;
    const pool = !c.flow || flowCars(c.flow) > flowShare(c.flow) + FLOW_SLACK;
    const back = at + DESTINATIONS[x].away * (1 + TRIP_SPREAD * (2 * random() - 1));
    Object.assign(c, { away: at, trip: { at: x, back, pool } });
    logCar(id, text, at);
  }
  // At a shift change, the cars billed to a station reached through the
  // west end (#105) go out to it, off-screen: those standing where they
  // belong on its block's track, sound or loaded with a blue label, and in
  // no open job or the loco's train.
  function toWestEnd(at) {
    const busy = new Set(openJobs().flatMap(j => j.cars));
    for (const id of Object.keys(state.cars)) {
      const c = state.cars[id], d = c.waybill && DESTINATIONS[c.waybill];
      if (!d || !d.westEnd || c.away !== null || (c.badOrder && !c.loaded) || redLabel(id) || c.spot || busy.has(id)) continue;
      if (state.vehicles[id].speed !== 0 || !dispositionMet(id)) continue;
      sendAway(id, at, `Left at the west end for ${d.name}`);
    }
  }

  // Another crew does a job off-screen at `at`: each car not yet where it
  // belongs, standing and not in the loco's train, is set on a track of its
  // block. A car on an arrival track whose block's tracks are blocked or
  // full is set on ARRIVAL_OVERFLOW's instead, to clear the way for the
  // next arrival (#130). Cars it can't set stay put.
  function doOffScreen(job, at) {
    const left = [];
    for (const id of job.cars) {
      if (dispositionMet(id)) continue;
      const v = state.vehicles[id], free = v.speed === 0 && !inPlayerTrain(v) && !v.run;
      const track = free && blockTracks(dispositionOf(id)).find(t => setOnTrack(t, id));
      const from = trackAt(v), overflow = free && !track && ARRIVAL_TRACKS.includes(from) && blockTracks(ARRIVAL_OVERFLOW).find(t => setOnTrack(t, id));
      if (track) logCar(id, `Set on ${YARD_TRACKS[track].name} by another crew`, at);
      else if (overflow) { logCar(id, `Set on ${YARD_TRACKS[overflow].name} by another crew, to clear ${trackName(from)}`, at); left.push(id); }
      else left.push(id);
    }
    job.result = { by: "crew", at, left };
    jobFinished(job, at);
  }
  // Takes vehicle `id` out of its train, splitting the train around it.
  function detach(id) {
    const v = state.vehicles[id], t = trainOf(v), i = t.vehicles.indexOf(id);
    for (const j of [i - 1, i + 1]) if (t.vehicles[j]) {
      const k = pairKey(id, t.vehicles[j]);
      delete state.air[k]; delete state.gaps[k];
    }
    delete state.trains[t.id];
    for (const part of [t.vehicles.slice(0, i), t.vehicles.slice(i + 1)]) {
      if (!part.length) continue;
      const nt = { id: "t" + state.nextTrain++, vehicles: part };
      for (const p of part) state.vehicles[p].train = nt.id;
      state.trains[nt.id] = nt;
    }
    v.train = null;
  }
  // Sets car `id` on yard track `trackId`, off-screen: the cars already
  // there and it are laid out again as one cut from the buffer, it at the
  // ladder end, or in its group's place for a block in block order, or by
  // its spot from the buffer for one in exact order. In block order, a car
  // there for another block (one labelled since, or billed to repair away:
  // #273, #274) goes to the buffer end, behind the block's cars, so an
  // east-end road loco can take them (implementation choice, retunable). Not done, and false,
  // when a vehicle on the track is moving, is the loco, reaches off it or
  // has a red label (#273: it doesn't move from where it stands), or when
  // the cut wouldn't stand clear.
  function setOnTrack(trackId, id) {
    const g = TRACK_GEOM[trackId], trains = new Set();
    for (const vid in state.vehicles) {
      const v = state.vehicles[vid], e = vehicleEnds(v);
      if ([v, e.head, e.tail].some(p => g.segs[p.seg])) trains.add(v.train);
    }
    const there = [];
    for (const tid of trains) for (const vid of state.trains[tid].vehicles) {
      const v = state.vehicles[vid], e = vehicleEnds(v);
      if (v.controls || v.speed !== 0 || redLabel(vid) || !g.segs[e.head.seg] || !g.segs[e.tail.seg]) return false;
      if (vid !== id) there.push({ vid, d: trackOffset(trackId, v.seg, v.s) });
    }
    const cut = there.sort((a, b) => b.d - a.d).map(o => o.vid).concat(id);   // from the buffer
    const block = BLOCKS[YARD_TRACKS[trackId].block];
    if (block.ordering === "block") {
      const rank = vid => { const g = block.groups.indexOf(state.cars[vid].waybill); return dispositionOf(vid) === YARD_TRACKS[trackId].block ? (g >= 0 ? g : -1) : Infinity; };
      cut.sort((a, b) => rank(b) - rank(a));
    } else if (block.ordering === "exact") {
      const rank = vid => { const sp = state.cars[vid] && state.cars[vid].spot; return sp && sp.n ? sp.n : Infinity; };
      cut.sort((a, b) => rank(a) - rank(b));
    }
    const length = cut.reduce((sum, vid) => sum + vehicleType(state.vehicles[vid]).length, 0);
    if (length + SET_BACK > g.length - g.fouling - g.endFouling) return false;
    for (const vid of cut) detach(vid);
    layOnTrack(trackId, cut);
    return true;
  }
  // Lays vehicles `ids`, in no train, out on yard track `trackId` as one
  // cut, listed from the buffer, SET_BACK off it (or off a through track's
  // far fouling point), secured by the crew that left it: the car at the
  // buffer end has its hand brake set (#109), the rest keep theirs as they
  // were. The cut's far end is found along the track's own segments, not
  // by walking the switches as they lie: a switch inside the track (P5 on
  // Palmira's Track 6) would turn a walk off it (#336).
  function layOnTrack(trackId, ids) {
    const g = TRACK_GEOM[trackId], d = g.length - SET_BACK - g.endFouling;
    const seg = YARD_TRACKS[trackId].segments.find(id => d <= g.segs[id].from + segmentLength(id));
    const { from, fromA } = g.segs[seg], len = segmentLength(seg);
    layTrain(seg, fromA ? d - from : len - (d - from), fromA ? 1 : -1, ids);
    if (ids.length) state.vehicles[ids[0]].handBrake = true;
  }

  // The switch a job's cars are run round by first, or null: a set-out's
  // or a pull's at an industry whose track has `runRound` (#132).
  const jobRunRound = job => (job.industry && YARD_TRACKS[INDUSTRIES[job.industry].track].runRound) || null;
  // The switch a job's cars are set back in past, or null: a set-out's or
  // a pull's at an industry whose track has `setBack` (#204).
  const jobSetBack = job => (job.industry && YARD_TRACKS[INDUSTRIES[job.industry].track].setBack) || null;
  // A job's par: PAR_PER_CAR_AND_BLOCK for each car and each block it
  // handles, RUN_ROUND_MOVES where its cars are run round, and
  // SET_BACK_MOVES where they are set back in. Its moves are its own,
  // `moves` (countMoves()).
  const jobPar = job => PAR_PER_CAR_AND_BLOCK * (job.cars.length + job.blocks) +
    (jobRunRound(job) ? RUN_ROUND_MOVES : 0) + (jobSetBack(job) ? SET_BACK_MOVES : 0);
  // Assesses a job the player reports done at `at` (docs/design/results.md):
  // correctness, ordering, moves against par, timeliness, and the cars
  // damaged while it was worked.
  function assess(job, at) {
    const st = jobStatus(job), moves = job.moves, par = jobPar(job);
    let outcome;
    if (st.met === st.lines.length) outcome = !formationValid(st) ? "Invalid formation" : moves > par ? "Valid but inefficient" : "Operationally valid";
    else outcome = st.met ? "Partially complete" : "Incomplete";
    for (const l of st.lines) if (l.met && l.block && !l.away) logCar(l.id, `Left on ${YARD_TRACKS[trackAt(state.vehicles[l.id])].name}, ${BLOCKS[l.block].name}`, at);
    job.result = { by: "player", at, outcome, met: st.met, total: st.lines.length, inOrder: st.inOrder, cut: st.cut,
                   moves, par, late: Math.max(0, at - readyBy(job)) };
    jobFinished(job, at);
  }

