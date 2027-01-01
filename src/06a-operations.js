  // ==================================================
  // OPERATIONS
  // ==================================================
  // Dispositions and jobs (docs/design/, #48, #49, #50). A car's
  // disposition, the next step the game decides for it, sends it to a
  // block's yard track, or leaves it where it is. A job's lines are
  // checked against the yard as it stands, so a car damaged mid-job
  // changes its line. The events ahead (industries' work, shift changes,
  // road trains due) are acted on here in time order.

  // The game's own choices (which cars get new waybills, and where to)
  // come from `state.seed`, so a saved yard goes on the same way.
  function random() {
    let t = state.seed = (state.seed + 0x6D2B79F5) | 0;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  }
  const carName = id => { const c = state.cars[id] || state.pool[id]; return `${c.line || "FA"} ${c.number}`; };
  function logCar(id, text, at = state.clock) {
    const h = state.cars[id].history;
    h.push({ at: Math.round(at), text });
    carsChanged();
    if (h.length > HISTORY_KEPT) h.shift();
  }
  const jobById = id => state.jobs.find(j => j.id === id);
  // When a job must be done: when due, or an east-end build when its road
  // loco comes off shed (#78). Another crew does one not taken then.
  const readyBy = j => j.ready || j.due;
  const openJobs = () => state.jobs.filter(j => !j.result);

  // The block a car goes to next, or null when it stays where it is (or is
  // away). Placeholder rule until #45, but for bad order (#273): a car with
  // a red label stays where it stands; one with a blue label goes to
  // repair empty, and loaded runs on to its destination as any other,
  // and an empty one that needs repair away is billed there (#274); one
  // set out at an industry, to that industry's track; otherwise its
  // waybill's destination decides.
  function dispositionOf(id) {
    const c = state.cars[id];
    if (c.away !== null) return null;
    if (redLabel(id)) return null;
    if (c.badOrder && !c.loaded && !c.badOrder.shop) return "repair";
    if (c.spot) return YARD_TRACKS[INDUSTRIES[c.spot.industry].track].block;
    return c.waybill ? DESTINATIONS[c.waybill].block : null;
  }
  // A car's bad-order label (#273): "blue", "red" or null; and as the car
  // card and the job sheet say it.
  const labelOf = id => { const c = state.cars[id]; return c && c.badOrder ? c.badOrder.label : null; };
  const redLabel = id => labelOf(id) === "red";
  const labelText = (b, loaded) => b.label === "red" ? `Red label, do not move: ${b.why}; fixed by ${clockText(b.fixAt)}`
    : `Blue label, do not load: ${b.why}${b.shop ? `; for repair at ${DESTINATIONS[b.shop].name}${loaded ? " once empty" : ""}` : ""}` +
      (b.fixAt !== null ? `; in the shop until day ${dayOf(b.fixAt)}, ${clockText(b.fixAt)}` : "");
  // Whether a car's blue label is for shop work done on the map, at the
  // yard's own repair siding (Palmira's, #336), not away.
  const shopHere = b => !!b && !!b.shop && !!DESTINATIONS[b.shop].shop.here;
  const blockTracks = block => Object.keys(YARD_TRACKS).filter(t => YARD_TRACKS[t].block === block);
  const inPlayerTrain = v => v.train === playerLoco().train;
  // The yard track a vehicle's middle is on, or null.
  const trackAt = v => TRACK_OF[v.seg] || null;
  // Whether a vehicle stands wholly on yard track `trackId`, clear of its
  // fouling points, at the switch and at a far end that is one (#336).
  function clearOn(v, trackId) {
    const e = vehicleEnds(v), g = TRACK_GEOM[trackId];
    return [e.head, e.tail].every(end => {
      const d = trackOffset(trackId, end.seg, end.s);
      return d !== null && d >= g.fouling && d <= g.length - g.endFouling;
    });
  }
  // A car's disposition is met when it is left (not in the loco's train)
  // clear on one of its block's tracks, or when it has none; one set out at
  // an industry, when its middle is on its spot (any of them, where any
  // does).
  function dispositionMet(id) {
    const block = dispositionOf(id), v = state.vehicles[id], sp = state.cars[id].spot;
    if (!block) return true;
    if (inPlayerTrain(v)) return false;
    if (sp && block !== "repair") return onSpot(v, sp.industry, sp.n);
    return blockTracks(block).some(t => clearOn(v, t));
  }
  function onSpot(v, ind, n) {
    const d = trackOffset(INDUSTRIES[ind].track, v.seg, v.s), span = spotSpan(ind, n);
    return d !== null && d >= span.near && d <= span.far;
  }
  // Whether a block in `block` order stands in it on each of its tracks:
  // from the ladder end, its cars' destinations come in its groups' order.
  // Cars on the track with another disposition don't count.
  function blockInOrder(block) {
    const groups = BLOCKS[block].groups;
    for (const t of blockTracks(block)) {
      const order = Object.keys(state.cars)
        .filter(id => dispositionOf(id) === block && trackAt(state.vehicles[id]) === t)
        .map(id => { const v = state.vehicles[id]; return { g: groups.indexOf(state.cars[id].waybill), d: trackOffset(t, v.seg, v.s) }; })
        .sort((a, b) => a.d - b.d);
      if (order.some((o, i) => i && o.g < order[i - 1].g)) return false;
    }
    return true;
  }
  // A job checked against the yard: a line per car (its block, and whether
  // it's met), how many are met, and whether each block in block order the
  // job touches stands in it (null when it touches none). A job gone away
  // on its train is met. For a build job, `cut` too: whether its train's
  // cars that are on the map stand coupled as one cut (`one`), with
  // nothing else coupled in (`clean`), their air hoses joined between
  // every two of them (`air`), and every hand brake off (`brakes`), as a
  // departure needs (#61; RITO art. 367, 450).
  function jobStatus(job) {
    const lines = job.cars.map(id => ({ id, block: dispositionOf(id), met: dispositionMet(id), away: state.cars[id].away !== null }));
    const ordered = [...new Set(lines.map(l => l.block))].filter(b => b && BLOCKS[b].ordering === "block");
    const st = { lines, met: lines.filter(l => l.met).length,
                 inOrder: ordered.length ? ordered.every(blockInOrder) : null, cut: null };
    if (job.kind === "build") {
      const ids = lines.filter(l => l.block === job.block).map(l => l.id);
      const trains = new Set(ids.map(id => state.vehicles[id].train));
      const t = trains.size === 1 && state.trains[[...trains][0]];
      st.cut = !ids.length ? { one: true, clean: true, air: true, brakes: true }
        : { one: !!t && !t.vehicles.some(id => state.vehicles[id].controls), clean: !!t && t.vehicles.every(id => ids.includes(id)),
            air: !!t && t.vehicles.every((id, i) => !i || pairKey(t.vehicles[i - 1], id) in state.air),
            brakes: ids.every(id => !state.vehicles[id].handBrake) };
    }
    return st;
  }
  // A job's sheet as it stands (#192): its lines, each with what the
  // sheet shows of its car (name, kind, load, bad order, waybill, spot,
  // and where it stands: away since when, on which track or segment,
  // fouling, in the player's train), each block in block order it touches
  // and whether that stands in order, a build's cut, and the cars in a
  // build's own block with a hand brake still on. Kept in the job's result
  // when it finishes, so its sheet shows it as it was assessed, not
  // against the cars' later waybills; plain data, so it saves.
  function jobSheet(job) {
    const st = jobStatus(job), order = {};
    for (const l of st.lines) if (l.block && BLOCKS[l.block].ordering === "block" && !(l.block in order)) order[l.block] = blockInOrder(l.block);
    const lines = st.lines.map(l => {
      const c = state.cars[l.id], v = state.vehicles[l.id], t = l.away ? null : trackAt(v);
      return { ...l, name: carName(l.id), type: c.type, loaded: c.loaded, badOrder: c.badOrder ? { ...c.badOrder } : null, waybill: c.waybill,
               spot: c.spot ? { ...c.spot } : null, awayAt: c.away, seg: l.away ? null : v.seg, track: t || null,
               fouling: !!t && !clearOn(v, t), inTrain: !l.away && inPlayerTrain(v) };
    });
    const braked = job.kind === "build" ? lines.filter(l => l.block === job.block && !l.away && state.vehicles[l.id].handBrake).map(l => l.name) : [];
    return { lines, order, cut: st.cut, braked };
  }
  // Whether a job's formation is usable: its blocks in order and, for a
  // build, its train one cut with nothing else in it, the air joined
  // through it and no hand brake on.
  const formationValid = st => st.inOrder !== false && (!st.cut || (st.cut.one && st.cut.clean && st.cut.air && st.cut.brakes));

  // Each change of direction of the player's loco is a move (#62): the
  // way it moves, cab end first or not, unlike the last way it moved. A
  // move goes to one of the jobs taken, not to each (#132): the one with
  // most of its cars in the loco's train, the job last worked where two
  // have as many. With none of their cars in it, running light or with
  // other cars, the move goes to the job last worked; before any is
  // worked it waits, loose, for the first one that is (implementation
  // choice, retunable).
  function countMoves() {
    const v = playerLoco(), sense = Math.sign(v.speed * v.flip);
    if (!sense || sense === state.locoSense) return;
    state.moves++; state.locoSense = sense;
    const taken = openJobs().filter(j => j.taken);
    if (!taken.length) return;
    const train = new Set(trainOf(v).vehicles);
    let job = taken.find(j => j.id === state.lastJob) || null, most = 0;
    for (const j of taken) {
      const n = j.cars.filter(id => train.has(id)).length;
      if (n > most || (n === most && n && j.id === state.lastJob)) { job = j; most = n; }
    }
    if (!job) { state.looseMoves++; return; }
    job.moves += 1 + state.looseMoves;
    Object.assign(state, { lastJob: job.id, looseMoves: 0 });
  }

  // Rough handling (#273): a car hit harder than DAMAGE_SPEED gets a blue
  // label, harder than RED_LABEL_SPEED a red one, a blue car's turned red.
  // A red car's hand brake goes on at once, and stays on until it is fixed
  // where it stands, RED_FIX_TIME later (fixRed()). Returns the label it
  // got now, or null. Jobs being worked note the car and the label it got
  // (the worse, if it's hit again), kept as it was at the hit.
  function damageCar(id, speed) {
    const c = state.cars[id];
    if (!c) return null;
    const label = speed > RED_LABEL_SPEED ? "red" : "blue", had = labelOf(id);
    if (had === "red" || (had === "blue" && label === "blue")) return null;
    c.badOrder = { label, why: `Damaged in a hit at ${(speed * 3.6).toFixed(0)} km/h`, fixAt: label === "red" ? state.clock + RED_FIX_TIME : null, shop: null };
    if (label === "red") redFixFrom = Math.min(redFixFrom, c.badOrder.fixAt);
    if (label === "red" && state.vehicles[id]) state.vehicles[id].handBrake = true;
    logCar(id, `${label === "red" ? "Red" : "Blue"} label: ${c.badOrder.why}`);
    for (const j of openJobs()) if (j.taken) {
      const d = j.damaged.find(d => d.id === id);
      if (d) d.label = label; else j.damaged.push({ id, label });
    }
    return label;
  }
  // The red-labelled car fixed soonest by the clock, or null. It is asked
  // every step, so the cars are walked only once the clock has reached
  // `redFixFrom` (#392): no red label in the state `redFixOf` is fixed
  // before then. Each walk sets it again, to the soonest red label's time
  // (none: never), and damageCar() brings it forward for a new one, the
  // only place a red label is put on. One taken off elsewhere only leaves
  // it early, and the walk then finds nothing due. A yard loaded or begun
  // again is another state, and is walked. Never saved.
  let redFixFrom = Infinity, redFixOf = null;
  function redFixDue() {
    if (redFixOf === state && state.clock < redFixFrom) return null;
    let due = null, soonest = Infinity;
    for (const id in state.cars) {
      const b = state.cars[id].badOrder;
      if (!b || b.label !== "red") continue;
      if (b.fixAt < soonest) soonest = b.fixAt;
      if (b.fixAt <= state.clock && (!due || b.fixAt < due.at)) due = { id, at: b.fixAt };
    }
    redFixFrom = soonest; redFixOf = state;
    return due;
  }
  // Red-labelled car `id` is fixed where it stands at `at`: its label is
  // swapped for a blue one, and its hand brake may be let off again. It
  // needs repair away (#274), at the place shopFor() picks: empty, it's
  // billed there now; loaded, it runs on to its destination first, *para
  // talleres una vez vacío* (RITO art. 417, MR 4-001 art. 8). Unloaded at
  // home, it's billed there then (rebill()); off the map, it's repaired at
  // its destination (resolveTrip()).
  function fixRed(id, at) {
    const c = state.cars[id], b = c.badOrder;
    Object.assign(b, { label: "blue", fixAt: null, shop: shopFor(id) });
    logCar(id, `Fixed where it stood: blue label${c.loaded ? `, for repair at ${DESTINATIONS[b.shop].name} once empty` : ""}`, at);
    if (!c.loaded) toShop(id, at);
  }
  // Empty car `id`, needing repair away, is billed there at `at`: it leaves
  // any industry it was set out at, and joins the builds open for that
  // block that aren't taken or full, as if it had been for them when they
  // opened (openBuild()), so an east-end road loco takes it with the rest.
  function toShop(id, at) {
    const c = state.cars[id], b = c.badOrder;
    Object.assign(c, { waybill: b.shop, spot: null });
    logCar(id, `Waybill: ${DESTINATIONS[b.shop].name}, for repair`, at);
    const block = DESTINATIONS[b.shop].block;
    for (const j of openJobs())
      if (j.kind === "build" && j.block === block && !j.taken && j.cars.length < maxCars(timetableEntry(j.run.split(".")[0])) && !j.cars.includes(id)) j.cars.push(id);
  }
  // Where car `id` is repaired away (#274): the one on the side of its
  // waybill's station, by its block (a shop's own, or one it `serves`);
  // otherwise the `fallback` one.
  function shopFor(id) {
    const w = state.cars[id].waybill, block = w && DESTINATIONS[w].block, shops = Object.keys(DESTINATIONS).filter(d => DESTINATIONS[d].shop);
    return shops.find(d => DESTINATIONS[d].block === block || (DESTINATIONS[d].shop.serves || []).includes(block))
      || shops.find(d => DESTINATIONS[d].shop.fallback);
  }
  // Why a red-labelled car can't be moved, as a notice.
  const redNotice = id => `${carName(id)}: red label, stays until ${clockText(state.cars[id].badOrder.fixAt)}`;

  // Acts, in time order, on every industry's work done, shift change,
  // road train and east-end road train's start the clock has reached, then
  // lets in any arrival held outside whose track is clear, moves the east end's
  // road trains on (#78), and the main's through trains. `instant` while
  // the clock skips: nothing moves then, so a road train at the east end's moves
  // are done at once, each at its time, and it is checked again after
  // every event in the skip.
  function runEvents(instant = false) {
    const woke = instant ? new Set() : null;
    for (;;) {
      const now = state.clock, next = [];
      const ind = industryDue(), run = runsBetween(state.timetableAt, now)[0], road = nextRoadRun();
      if (ind) next.push({ at: ind.at, go: () => industryReady(ind.ind, ind.at) });
      const fix = redFixDue();
      if (fix) next.push({ at: fix.at, go: () => fixRed(fix.id, fix.at) });
      if (state.nextShiftAt <= now) next.push({ at: state.nextShiftAt, go: () => {
        shiftChange(state.nextShiftAt);
        state.nextShiftAt += SHIFT_HOURS * HOUR;
      } });
      if (run) next.push({ at: run.at, go: () => {
        state.timetableAt = run.at + 1;
        const tt = timetableEntry(run.tt);
        if (tt.east) return;                // Retiro's start ahead of their time: startRoad()
        if (tt.arrives) state.held.push(run);
        else departureDue(run);
        letInArrivals(run.at);
      } });
      if (road && road.start <= now) next.push({ at: road.start, go: () => startRoad(road, road.start) });
      if (instant) for (const r of state.road) {
        const at = roadWake(r);
        if (at !== null && at <= now && !woke.has(r.id + "@" + at)) next.push({ at, go: () => woke.add(r.id + "@" + at) });
      }
      if (!next.length) break;
      // The soonest; on a tie, in the order above.
      const e = next.reduce((a, b) => b.at < a.at ? b : a);
      e.go();
      if (instant) for (const r of [...state.road]) advanceRoad(r, e.at, true);
    }
    letInArrivals(state.clock);
    for (const r of [...state.road]) advanceRoad(r, state.clock, instant);
    mainEvents();
  }
  // The road trains (or the through trains of `table`) that run from
  // `from` to `to`, soonest first: each a timetable entry's id, the time it
  // runs, and an id for that day's run. One that runs `everyDays` days, or
  // `onDays` of the week, is left out on the others.
  // It is asked several times a step, nearly always for a stretch with no
  // train in it (#392), so each table is kept by time of day (byTime())
  // and a day's trains are read from the first one not before `from` up
  // to `to`: none looked at, nothing sorted, when none runs. A table with
  // a time outside the day is read whole and sorted, as any was before.
  function runsBetween(from, to, table = TIMETABLE) {
    const out = [], sorted = byTime(table);
    for (let day = Math.floor(from / DAY); day * DAY <= to; day++) {
      let first = 0;
      for (let past = sorted ? sorted.length : 0; first < past;) {
        const mid = (first + past) >> 1;
        if (day * DAY + sorted[mid].at < from) first = mid + 1; else past = mid;
      }
      for (let i = first; i < table.length; i++) {
        const tt = sorted ? sorted[i] : table[i], at = day * DAY + tt.at;
        if (sorted && at > to) break;
        if (tt.everyDays && day % tt.everyDays) continue;
        if (tt.onDays && !tt.onDays.includes(day % 7)) continue;
        if (at >= from && at <= to) out.push({ id: `${tt.id}.${day}`, tt: tt.id, at });
      }
    }
    return sorted ? out : out.sort((a, b) => a.at - b.at);
  }
  // A timetable's entries by time of day, soonest first, those at the
  // same time in the table's order, worked out once for each table: a
  // day's trains in the order they run, and all before the next day's.
  // null for a table with a time that isn't within the day, which that
  // doesn't hold for.
  const TABLES_BY_TIME = new Map();
  function byTime(table) {
    if (!TABLES_BY_TIME.has(table)) TABLES_BY_TIME.set(table, table.every(tt => tt.at >= 0 && tt.at < DAY) ? table.slice().sort((a, b) => a.at - b.at) : null);
    return TABLES_BY_TIME.get(table);
  }
  const timetableEntry = id => TIMETABLE.find(t => t.id === id);
  // The way an `east` road train runs (ROAD_WAYS), and the station a
  // refused one is held at.
  const roadWay = tt => ROAD_WAYS[tt.east];
  const heldAt = tt => roadWay(tt).holdAt;
  const trainName = tt => `${tt.number} ${tt.arrives ? "from " + tt.from : "to " + tt.to}`;

  // At a shift change: jobs not taken that fall due are done off-screen;
  // cars staying out in the pool whose trips are over go there, and the
  // pool forgets those out POOL_KEEP_DAYS; cars left on the repair track
  // are repaired (one there for shop work, at the yard's own repair siding,
  // goes in the shop the first time and comes out SHOP_TIME later: #336),
  // and loads for Junín left on the local track unloaded and
  // empties for loading left on the empties track loaded (placeholders for
  // the traffic no industry takes), each with a new waybill; stored cars
  // go to flows short of cars; cars for a station reached through the west
  // end go out (toWestEnd()); set-outs open at the industries free for
  // them; and a job opens to sort the cars still not where they belong. A
  // car in an open job is left alone. The player's engine, left stopped,
  // is found idling (#311).
  function shiftChange(at) {
    carsChanged();
    engineForNewShift();
    for (const j of openJobs()) if (!j.taken && j.kind !== "build" && j.due <= at) doOffScreen(j, at);
    toWestEnd(at);
    for (const id of Object.keys(state.cars)) {
      const t = state.cars[id].trip;
      if (t && t.pool && t.back <= at) { resolveTrip(id); toPool(id, at); state.poolCount.left++; }
    }
    for (const id in state.pool) if (at - state.pool[id].away >= POOL_KEEP_DAYS * DAY) delete state.pool[id];
    const busy = new Set(openJobs().flatMap(j => j.cars));
    for (const id in state.cars) {
      const c = state.cars[id], v = state.vehicles[id], block = dispositionOf(id);
      if (c.away !== null || busy.has(id) || v.speed !== 0 || v.run || !block || !dispositionMet(id)) continue;
      if (c.badOrder && block === "repair" && shopHere(c.badOrder) && (c.badOrder.fixAt === null || c.badOrder.fixAt > at)) {
        if (c.badOrder.fixAt !== null) continue;
        c.badOrder.fixAt = at + SHOP_TIME;
        logCar(id, `In the shop on ${YARD_TRACKS[trackAt(v)].name}, until day ${dayOf(c.badOrder.fixAt)}, ${clockText(c.badOrder.fixAt)}`, at);
      } else if (c.badOrder && block === "repair") {
        c.badOrder = null;
        logCar(id, `Repaired on ${YARD_TRACKS[trackAt(v)].name}: label off`, at);
        rebill(id, at);
      } else if (c.waybill === HOME && c.loaded) {
        c.loaded = false;
        logCar(id, `Unloaded at ${STATION.name}`, at);
        rebill(id, at);
      } else if (c.waybill === "forLoading" && !c.loaded) {
        c.loaded = true;
        logCar(id, `Loaded at ${STATION.name}`, at);
        rebill(id, at);
      } else if (block === "storage" && !c.flow && !c.loaded && (c.flow = flowFor(id, { shortOnly: true }))) {
        rebill(id, at);
      }
    }
    openSetOuts(at);
    openSortJob(at);
    const done = state.jobs.filter(j => j.result && (j.kind !== "build" || j.departed));
    if (done.length > JOBS_KEPT) state.jobs = state.jobs.filter(j => !done.includes(j) || done.indexOf(j) >= done.length - JOBS_KEPT);
  }
  // Opens a job, due at the next shift change, for the cars on the map
  // whose dispositions aren't met and that no open job holds.
  function openSortJob(at) {
    const busy = new Set(openJobs().flatMap(j => j.cars));
    const cars = Object.keys(state.cars).filter(id => state.cars[id].away === null && !busy.has(id) && !dispositionMet(id));
    if (!cars.length) return;
    const due = at + SHIFT_HOURS * HOUR;
    addJob({ kind: "sort", title: `Sort the yard for the ${clockText(due)} shift`, short: "Sort the yard", opens: at, due, cars });
  }
  // The industries (#84). A set-out opens at a shift change for an
  // industry with no set-out or pull job open: up to INDUSTRY_SPOTS of the
  // cars billed to it, standing where they belong in the yard, each given
  // its spot (at the shed, a door each, 1 up, in no particular order). Once
  // the set-out is done, its work takes the industry's time; then the cars
  // on their spots are loaded or unloaded and billed on, and a pull job
  // opens to bring them to the yard. Cars not on their spots by then go
  // back to waiting.
  const jobOpen = id => { const j = id && jobById(id); return !!j && !j.result; };
  function openSetOuts(at) {
    carsChanged();
    const busy = new Set(openJobs().flatMap(j => j.cars));
    for (const ind in INDUSTRIES) {
      const st = state.industries[ind];
      if (st.setOut || jobOpen(st.pull)) continue;
      const cars = Object.keys(state.cars).filter(id => {
        const c = state.cars[id];
        return c.away === null && c.waybill === ind && (!c.badOrder || (c.loaded && !redLabel(id))) && !busy.has(id) && state.vehicles[id].speed === 0 && dispositionMet(id);
      }).slice(0, INDUSTRY_SPOTS);
      if (!cars.length) continue;
      const doors = cars.map((_, i) => i + 1);
      for (let i = doors.length - 1; i > 0; i--) { const j = Math.floor(random() * (i + 1)); [doors[i], doors[j]] = [doors[j], doors[i]]; }
      cars.forEach((id, i) => { state.cars[id].spot = { industry: ind, n: BLOCKS[YARD_TRACKS[INDUSTRIES[ind].track].block].ordering === "exact" ? doors[i] : null }; });
      const name = INDUSTRIES[ind].name;
      st.setOut = addJob({ kind: "setout", industry: ind, title: `Set out ${cars.length} car${cars.length === 1 ? "" : "s"} at ${name}`,
                           short: `Set out at ${name}`, opens: at, due: at + SHIFT_HOURS * HOUR, cars }).id;
    }
  }
  // A job just finished at `at`: its sheet is kept as it stands (#192); a
  // set-out starts its industry's work, and its work is done by the next
  // shift change or after its `workTime`.
  function jobFinished(job, at) {
    job.result.sheet = jobSheet(job);
    if (job.kind !== "setout") return;
    const wt = INDUSTRIES[job.industry].workTime;
    state.industries[job.industry].readyAt = wt === null ? shiftAt(at).end : at + wt;
  }
  // The industry whose work is done soonest by the clock, or null.
  function industryDue() {
    let due = null;
    for (const ind in INDUSTRIES) {
      const r = state.industries[ind].readyAt;
      if (r !== null && r <= state.clock && (!due || r < due.at)) due = { ind, at: r };
    }
    return due;
  }
  // Industry `ind`'s work is done at `at`.
  function industryReady(ind, at) {
    carsChanged();
    const st = state.industries[ind], spec = INDUSTRIES[ind], worked = [];
    for (const id in state.cars) {
      const c = state.cars[id];
      if (!c.spot || c.spot.industry !== ind) continue;
      const v = state.vehicles[id], n = c.spot.n;
      if ((!c.badOrder || c.loaded) && !redLabel(id) && v.speed === 0 && dispositionMet(id)) {
        const f = FLOWS[c.flow], where = `at ${spec.name}${n ? `, ${spec.spot} ${n}` : ""}`;
        if (f && c.loaded && f.to === HOME) { c.loaded = false; logCar(id, `Unloaded ${where}`, at); }
        else if (f && !c.loaded && f.from === HOME) { c.loaded = true; logCar(id, `Loaded ${where}`, at); }
        c.spot = null;
        rebill(id, at);
        worked.push(id);
      } else c.spot = null;
    }
    Object.assign(st, { setOut: null, readyAt: null });
    if (!worked.length) return;
    const due = shiftAt(at + HOUR).end;
    st.pull = addJob({ kind: "pull", industry: ind, title: `Pull ${worked.length} car${worked.length === 1 ? "" : "s"} from ${spec.name}`,
                       short: `Pull from ${spec.name}`, opens: at, due, cars: worked }).id;
  }
  // Adds a job, its cars listed by block, not yet taken.
  function addJob(job) {
    const blockOrder = Object.keys(BLOCKS);
    job.cars.sort((a, b) => blockOrder.indexOf(dispositionOf(a)) - blockOrder.indexOf(dispositionOf(b)));
    const j = { id: "job" + state.nextJob++, blocks: new Set(job.cars.map(dispositionOf)).size,
                taken: false, moves: 0, damaged: [], trainsHeld: [], overruns: [], overheats: [], limitsPassed: [], result: null, ...job };
    state.jobs.push(j);
    return j;
  }
