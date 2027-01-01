  // ==================================================
  // CHECKS
  // ==================================================
  // What WORLD DATA names that doesn't exist, as a list of problems: every
  // id a table names must be in the table it names. Run at every start,
  // before the yard is built (end of EAST END); a problem shows in the
  // console and as a notice.
  function worldProblems() {
    const out = [], has = (table, id) => Object.prototype.hasOwnProperty.call(table, id);
    const need = (ok, text) => { if (!ok) out.push(text); };
    const trackHas = name => has(SEGMENTS, name) || has(SEGMENTS, name + "_1");
    for (const id in SEGMENTS) for (const end of ["a", "b"]) need(has(NODES, SEGMENTS[id][end]), `segment ${id}: node ${SEGMENTS[id][end]} doesn't exist`);
    for (const id in SWITCHES) {
      const sw = SWITCHES[id];
      need(has(NODES, id), `switch ${id}: no node of that name`);
      for (const seg of [sw.trunk, ...sw.legs]) {
        if (!has(SEGMENTS, seg)) { out.push(`switch ${id}: segment ${seg} doesn't exist`); continue; }
        need(SEGMENTS[seg].a === id || SEGMENTS[seg].b === id, `switch ${id}: segment ${seg} doesn't end at it`);
      }
      need(sw.legs.length === 2 && sw.legs.includes(sw.normal), `switch ${id}: normal ${sw.normal} isn't one of its two legs`);
      need(sw.spring === undefined || typeof sw.spring === "boolean", `switch ${id}: spring must be true or false`);
    }
    for (const id of MAP_EDGES) {
      need(has(NODES, id), `map edge ${id}: node doesn't exist`);
      need(!!EDGE_BOARDS[id], `map edge ${id}: a switch or end of track stands within EDGE_BOARD_DISTANCE (${EDGE_BOARD_DISTANCE.toFixed(0)} m) of it, so its shunting-limit board has no plain track (#268)`);
    }
    if (TURNTABLE) {                      // a bridge out to the pit's far rim (#21)
      const b = SEGMENTS[TURNTABLE.bridge];
      need(!!b, `turntable: bridge ${TURNTABLE.bridge} doesn't exist`);
      if (b) need(!b.r, `turntable: bridge ${TURNTABLE.bridge} isn't straight`);
      if (b) need(!SWITCHES[b.a] && !SWITCHES[b.b] && !MAP_EDGES.includes(b.b) && SEGMENTS_AT[b.b].length === 1,
        `turntable: bridge ${TURNTABLE.bridge} must end in the pit, at no switch or edge`);
    }
    const numbers = new Set();
    for (const id in CARS) {
      const c = CARS[id];
      need(has(VEHICLE_TYPES, c.type) && !VEHICLE_TYPES[c.type].loco, `car ${id}: kind ${c.type} isn't a car kind`);
      need(!numbers.has(c.number), `car ${id}: number ${c.number} is used twice`);
      numbers.add(c.number);
    }
    for (const type in CAR_NUMBERS) need(has(VEHICLE_TYPES, type), `car numbers: kind ${type} doesn't exist`);
    const laid = new Set();
    for (const t of START_TRAINS) {
      need(has(SEGMENTS, t.segment), `starting train: segment ${t.segment} doesn't exist`);
      for (const v of t.vehicles) {
        need(!laid.has(v.id), `starting train: ${v.id} is laid out twice`);
        laid.add(v.id);
        need(has(CARS, v.id) || has(VEHICLE_TYPES, v.type), `starting train: ${v.id} is neither a car nor of a known kind`);
      }
    }
    need(laid.has(PLAYER_LOCO), `player loco ${PLAYER_LOCO} isn't laid out`);
    const playerType = START_TRAINS.flatMap(t => t.vehicles).find(v => v.id === PLAYER_LOCO);
    need(!playerType || (has(VEHICLE_TYPES, playerType.type) && !!VEHICLE_TYPES[playerType.type].traction), `player loco ${PLAYER_LOCO}: its kind has no traction figures`);
    need(!FUEL_POINT || (has(SEGMENTS, FUEL_POINT.segment) && FUEL_POINT.s >= 0 && FUEL_POINT.s <= segmentLength(FUEL_POINT.segment)),
      `fuel point: ${FUEL_POINT && FUEL_POINT.s} m along ${FUEL_POINT && FUEL_POINT.segment} isn't on track`);
    for (const id in YARD_TRACKS) {
      const t = YARD_TRACKS[id];
      need(has(SWITCHES, t.switch), `${t.name}: switch ${t.switch} doesn't exist`);
      for (const seg of t.segments) need(has(SEGMENTS, seg), `${t.name}: segment ${seg} doesn't exist`);
      need(t.block === null || has(BLOCKS, t.block), `${t.name}: block ${t.block} doesn't exist`);
      need(!t.runRound || has(SWITCHES, t.runRound), `${t.name}: run-round switch ${t.runRound} doesn't exist`);
      need(!t.setBack || has(SWITCHES, t.setBack), `${t.name}: set-back switch ${t.setBack} doesn't exist`);
    }
    need(has(YARD_TRACKS, ARRIVAL_TRACK), `arrival track ${ARRIVAL_TRACK} doesn't exist`);
    // An arrival's own track, or its way's (#336).
    for (const tt of TIMETABLE) need(!tt.track || has(YARD_TRACKS, tt.track), `train ${tt.number}: track ${tt.track} doesn't exist`);
    for (const w in ROAD_WAYS) need(!ROAD_WAYS[w].track || has(YARD_TRACKS, ROAD_WAYS[w].track), `road way ${w}: track ${ROAD_WAYS[w].track} doesn't exist`);
    for (const tt of TIMETABLE) need((!tt.minCars || Number.isInteger(tt.minCars)) && (!tt.maxCars || Number.isInteger(tt.maxCars))
      && (!tt.arrives || minCars(tt) <= maxCars(tt)), `train ${tt.number}: its fewest and most cars aren't whole numbers, fewest first`);
    // A cut set on a block's track or an arrival track is laid from its far
    // end toward its switch (layOnTrack()), so no switch inside the track
    // may face that way where a cut can reach it: the cut would follow the
    // switch as it lies (#336).
    for (const id in YARD_TRACKS) {
      if (!YARD_TRACKS[id].block && !ARRIVAL_TRACKS.includes(id)) continue;
      const segs = YARD_TRACKS[id].segments, g = TRACK_GEOM[id];
      for (let i = 0; i + 1 < segs.length; i++) {
        const near = segs[i], far = segs[i + 1], node = g.segs[near].fromA ? SEGMENTS[near].b : SEGMENTS[near].a, sw = SWITCHES[node];
        if (!sw || sw.trunk !== far) continue;
        need(g.segs[far].from >= g.length - g.endFouling - SET_BACK,
          `${YARD_TRACKS[id].name}: switch ${node} faces its switch end where a cut set on it reaches`);
      }
    }
    // Each road train at its most fits where it stands (#336): an arrival
    // and its loco, if it brings one in, on its track clear of the fouling
    // points; a departure on the longest of its block's tracks, each car as
    // long as the longest kind its block's flows carry, or else the yard's.
    const room = t => TRACK_GEOM[t].length - TRACK_GEOM[t].fouling - TRACK_GEOM[t].endFouling - SET_BACK;
    const kindLength = types => Math.max(...types.filter(k => has(VEHICLE_TYPES, k)).map(k => VEHICLE_TYPES[k].length));
    const yardKinds = [...Object.values(FLOWS).map(f => f.type), ...Object.values(CARS).map(c => c.type)];
    for (const tt of TIMETABLE) {
      if (tt.arrives) {
        const t = arrivalTrack(tt), length = maxCars(tt) * kindLength(yardKinds) + (tt.east ? ROAD_LOCO_LENGTH : 0);
        need(!has(YARD_TRACKS, t) || length <= room(t),
          `train ${tt.number}: ${maxCars(tt)} cars (${length.toFixed(0)} m) don't fit on ${YARD_TRACKS[t] ? YARD_TRACKS[t].name : t} (${has(YARD_TRACKS, t) ? room(t).toFixed(0) : 0} m)`);
        continue;
      }
      const ends = new Set(Object.keys(DESTINATIONS).filter(d => DESTINATIONS[d].block === tt.block));
      const kinds = Object.values(FLOWS).filter(f => ends.has(f.to) || ends.has(f.from)).map(f => f.type);
      const tracks = Object.keys(YARD_TRACKS).filter(t => YARD_TRACKS[t].block === tt.block);
      const length = maxCars(tt) * kindLength(kinds.length ? kinds : yardKinds), most = Math.max(0, ...tracks.map(room));
      need(!tracks.length || length <= most, `train ${tt.number}: ${maxCars(tt)} cars (${length.toFixed(0)} m) don't fit on any track of block ${tt.block} (${most.toFixed(0)} m)`);
    }
    for (const p of PLACES) for (const name of p.tracks) need(trackHas(name), `${p.name}: track ${name} has no segments`);
    for (const a in AUTHORITIES) for (const name of AUTHORITIES[a].tracks) need(trackHas(name), `running track ${name} (${a}) has no segments`);
    for (const id in BLOCKS) for (const g of BLOCKS[id].groups || []) need(has(DESTINATIONS, g), `block ${id}: group ${g} isn't a destination`);
    for (const id in INDUSTRIES) need(has(YARD_TRACKS, INDUSTRIES[id].track), `industry ${id}: track ${INDUSTRIES[id].track} doesn't exist`);
    // Every spot stands clear of its track's fouling point (#59).
    for (const id in INDUSTRIES) need(!has(YARD_TRACKS, INDUSTRIES[id].track) || spotSpan(id, null).near >= TRACK_GEOM[INDUSTRIES[id].track].fouling,
      `industry ${id}: its ${INDUSTRY_SPOTS} spots don't fit clear of ${YARD_TRACKS[INDUSTRIES[id].track].name}'s fouling point`);
    for (const id in DESTINATIONS) need(has(BLOCKS, DESTINATIONS[id].block), `destination ${id}: block ${DESTINATIONS[id].block} doesn't exist`);
    // The wagon shops (#274): exactly one takes the cars no other serves,
    // and each serves blocks that exist.
    const shops = Object.keys(DESTINATIONS).filter(d => DESTINATIONS[d].shop);
    need(shops.filter(d => DESTINATIONS[d].shop.fallback).length === 1, "destinations: no single fallback wagon shop");
    for (const d of shops) {
      // One at the yard itself (`here`: Palmira's repair siding, #336) is
      // on the map, in its block's tracks.
      if (DESTINATIONS[d].shop.here) need(blockTracks(DESTINATIONS[d].block).length > 0, `wagon shop ${d}: here, but block ${DESTINATIONS[d].block} has no track`);
      else need(has(DESTINATIONS, DESTINATIONS[d].near) && !!DESTINATIONS[DESTINATIONS[d].near].away, `wagon shop ${d}: near ${DESTINATIONS[d].near}, not a station away`);
      for (const b of DESTINATIONS[d].shop.serves || []) need(has(BLOCKS, b), `wagon shop ${d}: serves block ${b}, which doesn't exist`);
    }
    for (const id in DESTINATIONS) need(!DESTINATIONS[id].side || TIMETABLE.some(tt => tt.arrives && tt.side === DESTINATIONS[id].side),
      `destination ${id}: no arrival comes from side ${DESTINATIONS[id].side}`);
    for (const id in FLOWS) {
      const f = FLOWS[id];
      for (const end of [f.from, f.to]) need(end === HOME || (has(DESTINATIONS, end) && DESTINATIONS[end].away), `flow ${id}: ${end} isn't ${STATION.name} or a station away`);
      need(has(VEHICLE_TYPES, f.type), `flow ${id}: kind ${f.type} doesn't exist`);
      need(!f.atHome || has(INDUSTRIES, f.atHome), `flow ${id}: industry ${f.atHome} doesn't exist`);
    }
    for (const id in START_TRAFFIC) {
      const t = START_TRAFFIC[id];
      if (!has(CARS, id)) { out.push(`starting traffic: car ${id} doesn't exist`); continue; }
      need(!t.flow || (has(FLOWS, t.flow) && FLOWS[t.flow].type === CARS[id].type), `starting traffic: ${id}'s flow ${t.flow} doesn't exist or carries another kind`);
      need(!t.waybill || has(DESTINATIONS, t.waybill), `starting traffic: ${id}'s waybill ${t.waybill} isn't a destination`);
    }
    for (const tt of TIMETABLE) need(has(BLOCKS, tt.arrives ? tt.side : tt.block), `train ${tt.number}: block ${tt.side || tt.block} doesn't exist`);
    for (const tt of TIMETABLE) need(!tt.east || has(ROAD_WAYS, tt.east), `train ${tt.number}: way ${tt.east} isn't in ROAD_WAYS`);
    // A way has the routes the trains that take it need: an arrival its
    // run in, a departure its run out and its loco's run off shed (#336).
    for (const w in ROAD_WAYS) for (const k of ["in", "out", "shed"]) {
      const used = TIMETABLE.some(tt => tt.east === w && (k === "in") === !!tt.arrives);
      need(used ? has(ROAD_ROUTES, ROAD_WAYS[w][k]) : !ROAD_WAYS[w][k] || has(ROAD_ROUTES, ROAD_WAYS[w][k]), `road way ${w}: route ${ROAD_WAYS[w][k]} doesn't exist`);
    }
    for (const w in ROAD_WAYS) need(!ROAD_WAYS[w].shed === !ROAD_WAYS[w].out, `road way ${w}: a run out needs its loco's run off shed, and the other way round`);
    for (const tt of THROUGH_TIMETABLE) {
      need(has(THROUGH_EDGES, tt.enters), `through train ${tt.number}: edge ${tt.enters} doesn't exist`);
      need(has(THROUGH_CONSISTS, tt.consist), `through train ${tt.number}: make-up ${tt.consist} doesn't exist`);
    }
    // Each through train's path (THROUGH_PATHS, built from these, #143)
    // passes every switch its route sets, set to one of its own legs, runs
    // to another edge of the map, and has room to stand on its stand track.
    for (const tt of THROUGH_TIMETABLE) {
      const name = `through train ${tt.number}`, route = tt.route && THROUGH_ROUTES[tt.route], p = THROUGH_PATHS[tt.id];
      need(!tt.route || route, `${name}: route ${tt.route} doesn't exist`);
      need(!tt.stand || has(STANDS, tt.stand), `${name}: stand ${tt.stand} isn't one of ${Object.keys(STANDS).join(", ")}`);
      need(!tt.onDays || tt.onDays.every(d => Number.isInteger(d) && d >= 0 && d < 7), `${name}: onDays aren't days of the week`);
      if (!p) continue;
      need(MAP_EDGES.includes(p.leg.end) && p.leg.end !== THROUGH_EDGES[tt.enters].node, `${name}: its path doesn't reach another edge of the map`);
      if (route) for (const sw in route.set) {
        if (!has(SWITCHES, sw)) { out.push(`${name}: switch ${sw} doesn't exist`); continue; }
        need(SWITCHES[sw].legs.includes(route.set[sw]), `${name}: ${route.set[sw]} isn't a leg of ${sw}`);
        need(has(p.leg.nodes, sw), `${name}: its path doesn't pass ${sw}`);
      }
      if (tt.stand) need(p.stand && p.stand.fits, `${name}: it has no room to stand on ${(route && route.stand) || "main"}`);
    }
    for (const c in THROUGH_CONSISTS) {
      need(has(VEHICLE_TYPES, THROUGH_CONSISTS[c].loco) && VEHICLE_TYPES[THROUGH_CONSISTS[c].loco].loco, `through make-up ${c}: loco ${THROUGH_CONSISTS[c].loco} isn't a loco`);
      for (const type of THROUGH_CONSISTS[c].cars) need(has(VEHICLE_TYPES, type), `through make-up ${c}: kind ${type} doesn't exist`);
    }
    // Retiro's road trains (#78): each leg's path (ROAD_LEGS, built from
    // these) passes every switch it sets, set to one of its own legs, and
    // ends where its stop says.
    need(has(VEHICLE_TYPES, ROAD_LOCO) && VEHICLE_TYPES[ROAD_LOCO].loco, `road loco ${ROAD_LOCO} isn't a loco`);
    for (const id in ROAD_ROUTES) ROAD_ROUTES[id].forEach((spec, i) => {
      const leg = ROAD_LEGS[id][i], name = `road route ${id}, leg ${i + 1}`;
      // From an end of track, or (no `from`) from the far end of its yard
      // track; a leg naming its track runs along it (#336).
      if (spec.from) need(has(NODES, spec.from) && SEGMENTS_AT[spec.from].length === 1, `${name}: ${spec.from} isn't an end of track`);
      if (spec.track) need(YARD_TRACKS[spec.track].segments.every(seg => has(leg.index, seg)), `${name}: its path doesn't run along ${YARD_TRACKS[spec.track].name}`);
      for (const sw in spec.set) {
        if (!has(SWITCHES, sw)) { out.push(`${name}: switch ${sw} doesn't exist`); continue; }
        need(SWITCHES[sw].legs.includes(spec.set[sw]), `${name}: ${spec.set[sw]} isn't a leg of ${sw}`);
        need(has(leg.nodes, sw), `${name}: its path doesn't pass ${sw}`);
      }
      const ends = leg.end && SEGMENTS_AT[leg.end].length === 1;
      if (spec.stop === "edge") need(MAP_EDGES.includes(leg.end), `${name}: its path doesn't reach the map's edge`);
      else if (spec.stop === "buffer" && spec.track) need(has(leg.nodes, TRACK_GEOM[spec.track].end) && legStop(leg, 0) > trackFrom(leg) + TRACK_GEOM[spec.track].fouling,
        `${name}: no room on ${YARD_TRACKS[spec.track].name} clear of its fouling points`);
      else if (spec.stop === "buffer" || spec.stop === "cut") need(ends && !MAP_EDGES.includes(leg.end) && (spec.stop === "buffer" || legTrack(leg)),
        `${name}: its path doesn't end at a ${spec.stop === "cut" ? "yard track's " : ""}buffer`);
      else {
        const c = spec.stop && spec.stop.clearOf, at = has(YARD_TRACKS, c) ? YARD_TRACKS[c].switch : c;
        need(has(leg.nodes, at), `${name}: its stop, clear of ${c}, isn't on its path`);
      }
    });
    for (const e in THROUGH_EDGES) need(MAP_EDGES.includes(THROUGH_EDGES[e].node), `through edge ${e}: ${THROUGH_EDGES[e].node} isn't a map edge`);
    return out;
  }

  // What is wrong with STATE as it stands, as a list of problems: the
  // checks a saved yard must pass (fitsYard()), and every vehicle in
  // exactly the one train it names.
  function stateProblems() {
    const out = [], seen = {};
    if (!fitsYard(state)) out.push("the yard doesn't pass fitsYard()");
    for (const tid in state.trains) for (const id of state.trains[tid].vehicles) {
      if (seen[id]) out.push(`vehicle ${id} is in trains ${seen[id]} and ${tid}`);
      seen[id] = tid;
      if (!state.vehicles[id] || state.vehicles[id].train !== tid) out.push(`train ${tid} lists ${id}, which isn't in it`);
    }
    for (const id in state.vehicles) if (!seen[id]) out.push(`vehicle ${id} is in no train`);
    const tt = state.turntable;
    if (tt && !(state.vehicles[tt.vehicle] && onBridge(state.vehicles[tt.vehicle], true) && state.vehicles[tt.vehicle].speed === 0))
      out.push(`the turntable turns ${tt.vehicle}, which isn't standing wholly on its bridge`);
    return out;
  }

  if (WORLD_PROBLEMS.length) setNotice(`World data has ${WORLD_PROBLEMS.length} problem${WORLD_PROBLEMS.length > 1 ? "s" : ""}: see the console`);

  // The benchmark (index.html?bench, or ?bench=<yard id> for a yard other
  // than the first: #155): fixed scenarios, timed, on a yard of its own.
  // It plays a fresh yard standing, drawn at each of BENCH_VIEWS, and with
  // the loco under power, then ages a fresh yard BENCH_DAYS by skipping
  // from event to event, checking after each skip that the saved cars
  // match STATE (a change that forgot carsChanged() shows here) and every
  // BENCH_CHECK_EVERY skips that STATE has no problems, and times the aged
  // yard; last, a fresh yard with a through train running (#395). Its
  // result is left on window.switchingBenchResults for
  // .github/scripts/perf_check.py, which holds the budgets and tolerances.
  // Each timing is a list of runs in ms, each run the mean of the calls
  // it makes: the page's clock ticks in 0.1 ms, so nothing is timed a call
  // at a time (#395). `start` is the page's start-up, once. The result
  // names the yard played and every yard in YARDS, so the check can load
  // the page again for each of the others, and the views
  // window.switchingBenchView() can show, so the check can time the real
  // frame loop on them.
  const BENCH_DAYS = 30;                // about when the cars' histories are full
  const BENCH_CHECK_EVERY = 20;
  const BENCH_RENDERS = 20;             // render() calls in one timed run
  const BENCH_THROUGH_DAYS = 2;         // how long the benchmark waits for a through train to run
  // Where the aging yard's loco is parked, by yard: on a short track, clear
  // of the trains that run as the yard ages. At Junín, clear of Retiro's
  // road trains' routes (#78); at Rufino, off the SM-9 lead every train
  // uses, on track 8's stub; at Palmira, off the lead, on spur E4 (#336).
  // A yard not named here keeps its loco where it starts. The benchmark's
  // own choice; retunable.
  const BENCH_PARKING = {
    junin: { segment: "stub2_7", s: 20, dir: -1 },
    rufino: { segment: "yard8_1", s: 20, dir: 1 },
    palmira: { segment: "e4_4", s: 40, dir: 1 },
  };
  // The views timed, by name, each following the loco: every zoom, and the
  // Map's first step, the yard (#395). The start view is `zoom${START_ZOOM}`.
  const BENCH_VIEWS = { ...Object.fromEntries(ZOOM_LEVELS.map((k, zoom) => [`zoom${zoom}`, { zoom, map: 0 }])), map1: { zoom: START_ZOOM, map: 1 } };
  const benchView = name => Object.assign(camera, BENCH_VIEWS[name], { follow: true });
  // A yard with a fixed seed, so every load plays the same traffic.
  const freshYard = () => { const r = Math.random; Math.random = () => 0.5; try { newYard(); } finally { Math.random = r; } };
  // `started` is the page's start-up in ms (below). A ?bench=<id> naming
  // no yard plays the first, as WORLD DATA chooses, and says so among the
  // problems, so a mistyped id doesn't read as a good run of Junín (#400).
  function runBench(started) {
    const out = { version: GAME_CONFIG.VERSION, yard: YARD_ID, yards: Object.keys(YARDS), views: Object.keys(BENCH_VIEWS),
                  problems: worldProblems(), timings: { start: [started] }, scenario: {} };
    const asked = new URLSearchParams(location.search).get("bench");
    if (asked && asked !== YARD_ID) out.problems.push(`no yard "${asked}": played ${YARD_ID} instead (the yards are ${out.yards.join(", ")})`);
    const gc = () => { if (window.gc) window.gc(); };
    // `runs` runs of `f`, each the mean of the `per` calls `f` makes.
    const timed = (f, runs, per = 1) => {
      const out = [];
      gc();
      for (let i = 0; i < runs; i++) { const t = performance.now(); f(); out.push((performance.now() - t) / per); }
      return out;
    };
    const each = (f, n) => () => { for (let i = 0; i < n; i++) f(); };
    const steps = n => each(() => step(STEP_SECONDS), n);
    const renders = () => (render(), timed(each(render, BENCH_RENDERS), 10, BENCH_RENDERS));
    // A fresh yard with its loco parked clear of the trains that run.
    const parkedYard = () => {
      freshYard();
      const park = BENCH_PARKING[YARD_ID];
      if (park && !Object.prototype.hasOwnProperty.call(SEGMENTS, park.segment)) out.problems.push(`parking segment ${park.segment} doesn't exist`);
      else if (park) layTrain(park.segment, park.s, park.dir, (detach(PLAYER_LOCO), [PLAYER_LOCO]));
    };
    try {
      paused = true;
      freshYard();
      out.problems.push(...stateProblems().map(p => `fresh yard: ${p}`));
      out.timings.step = timed(steps(60), 20, 60);
      out.timings.render = renders();
      // Every other view: zoomed out costs more than the start view, and
      // the Map draws the yard its own way.
      for (const name in BENCH_VIEWS) {
        if (name === `zoom${START_ZOOM}`) continue;
        benchView(name);
        out.timings["render" + name[0].toUpperCase() + name.slice(1)] = renders();
      }
      benchView(`zoom${START_ZOOM}`);
      release(); moveReverser(1); moveThrottle(THROTTLE_NOTCHES);
      out.timings.stepMoving = timed(steps(60), 10, 60);
      out.scenario.locoSpeed = +playerLoco().speed.toFixed(2);
      if (!playerLoco().speed) out.problems.push("the loco didn't move under power");

      parkedYard();
      const start = state.clock;
      let skips = 0, skipMs = 0;
      while (state.clock < start + BENCH_DAYS * DAY) {
        const e = eventsAhead()[0], t = performance.now();
        if (!e || !skipTo(e.at)) { out.problems.push(`aging: the skip at day ${(state.clock / DAY).toFixed(2)} was refused`); break; }
        skipMs += performance.now() - t;
        skips++;
        saveYard();
        if (localStorage.getItem(CARS_KEY) !== JSON.stringify({ saved: saves, cars: state.cars, pool: state.pool }))
          out.problems.push(`aging: the saved cars don't match the yard after the skip to ${dayClock(state.clock)}`);
        if (skips % BENCH_CHECK_EVERY === 0) out.problems.push(...stateProblems().map(p => `aging, ${dayClock(state.clock)}: ${p}`));
      }
      out.problems.push(...stateProblems().map(p => `aged yard: ${p}`));
      out.timings.skip = [skipMs / skips];
      out.timings.save = timed(each(saveYard, 20), 10, 20);
      out.timings.saveAll = timed(each(() => saveYard(true), 5), 6, 5);
      out.timings.renderAged = renders();
      out.scenario.skips = skips;
      out.scenario.cars = Object.keys(state.cars).length + Object.keys(state.pool).length;
      out.scenario.savedKB = Math.round(((localStorage.getItem(SAVE_KEY) || "").length + (localStorage.getItem(CARS_KEY) || "").length) / 1024);

      // A through train running, in a yard that has them: a fresh yard
      // skipped from event to event to the first one offered with its way
      // clear, on to the last ten-minute mark before it reaches the map,
      // then stepped until it is laid and runs. A skip to that mark refused
      // costs only the steps in its place.
      if (THROUGH_TIMETABLE.length) {
        parkedYard();
        const until = state.clock + BENCH_THROUGH_DAYS * DAY;
        let r, refused = false;
        while (!(r = state.through.find(r => r.status === "offered" && !throughBlock(r))) && state.clock < until) {
          const e = eventsAhead()[0];
          if (!e || !skipTo(e.at)) { refused = true; out.problems.push(`through train: the skip at day ${(state.clock / DAY).toFixed(2)} was refused`); break; }
        }
        if (r) {
          const mark = Math.floor(r.enters / SKIP_MARK_SECONDS) * SKIP_MARK_SECONDS;
          if (mark > state.clock) skipTo(mark);
          for (let n = Math.ceil((r.enters - state.clock) / STEP_SECONDS) + 1; n > 0 && r.status === "offered"; n--) step(STEP_SECONDS);
        }
        if (refused) { /* said above */ }
        else if (!r || r.status !== "running") out.problems.push(`through train: none ran within ${BENCH_THROUGH_DAYS} days`);
        else {
          out.scenario.throughVehicles = r.vehicles.length;
          out.timings.stepThrough = timed(steps(60), 20, 60);
          if (r.status !== "running") out.problems.push(`through train: ${throughEntry(r.tt).number} didn't keep running while timed`);
        }
      }
    } catch (e) {
      out.error = String(e && e.stack || e);
    } finally {
      try { localStorage.removeItem(SAVE_KEY); localStorage.removeItem(CARS_KEY); } catch (e) { /* blocked */ }
    }
    window.switchingBenchResults = out;
    const med = a => [...a].sort((x, y) => x - y)[a.length >> 1];
    const pre = document.createElement("pre");
    pre.style.cssText = "position:fixed;inset:0;margin:0;padding:16px;overflow:auto;white-space:pre-wrap;overflow-wrap:anywhere;background:#000d;color:#ecebe7;font:12px/1.4 monospace;z-index:9";
    pre.textContent = [`Benchmark, v${out.version}, ${YARD_NAME}`, out.error ? `Failed: ${out.error}` : "",
      ...Object.entries(out.timings).map(([k, v]) => `${k.padEnd(12)} ${med(v).toFixed(3)} ms (median of ${v.length})`),
      `scenario     ${JSON.stringify(out.scenario)}`, `problems     ${out.problems.length}`, ...out.problems].join("\n");
    document.body.appendChild(pre);
    // For the check's frame timings (#395): the game as it plays, a fresh
    // yard running on the real loop at one of BENCH_VIEWS, with the result
    // taken off the screen. The check times the frames from outside, where
    // the browser's style, layout and drawing count as well as the script.
    window.switchingBenchView = name => {
      if (!Object.prototype.hasOwnProperty.call(BENCH_VIEWS, name)) return false;
      pre.remove();
      freshYard();
      benchView(name);
      paused = false;
      return true;
    };
  }
  // The benchmark starts after the first frame drawn at the screen's size
  // (the canvas has none until the first layout), so on a page that is
  // showing. The page's start-up is timed to there (#395): from the page
  // read, through the script, to the end of that frame's script; this
  // callback runs after the loop's own.
  function benchAtFirstFrame() {
    if (screenW <= 1) { requestAnimationFrame(benchAtFirstFrame); return; }
    const nav = performance.getEntriesByType("navigation")[0], started = performance.now() - (nav ? nav.responseEnd : 0);
    setTimeout(() => runBench(started), 0);
  }
  if (BENCH) requestAnimationFrame(benchAtFirstFrame);

  // Exposed for testing in a browser console or headless check.
  // The traffic plan as it stands, for checking by hand (#50): each
  // flow's cars against its share, and the cars that joined from the pool
  // and left for it, a week, since `poolSince`.
  function traffic() {
    const flows = {};
    for (const f in FLOWS) flows[f] = { cars: flowCars(f), share: flowShare(f) };
    const weeks = Math.max(1, state.clock - state.poolSince) / (7 * DAY);
    return { flows, cars: Object.keys(state.cars).length, pool: Object.keys(state.pool).length,
             joinedAWeek: +(state.poolCount.joined / weeks).toFixed(1), leftAWeek: +(state.poolCount.left / weeks).toFixed(1) };
  }
  // Runs the clock `seconds` on the game's fixed step, as the loop does,
  // whatever a check asks for: a longer step stiffens the couplings'
  // spring past what SLACK_SUBSTEPS keeps stable, so a cut shoved against
  // a buffer gains speed it never has in play (#206). Rounded to whole
  // steps, at least one.
  function runFor(seconds = STEP_SECONDS) {
    for (let n = Math.max(1, Math.round(seconds / STEP_SECONDS)); n > 0; n--) step(STEP_SECONDS);
  }
  window.switching = { get state() { return state; }, step: runFor, traffic, throwSwitch, uncouple, hookUp, meetings, moveReverser, moveThrottle,
    moveLocoBrake, moveTrainBrake, emergency, release, trainEnds, toggleAir, toggleHandBrake, brakeReach, skipTo, eventsAhead,
    takeJob, handBack, reportDone, ROAD_LEGS, ROAD_IN_TIME, ROAD_OUT_TIME, LOCO_RUN_TIME, LOCO_LEAD, jobStatus, dispositionOf, dispositionMet, blockInOrder, damageCar, TRACK_GEOM,
    get paused() { return paused; }, togglePause, askForAuthority, reportClear, homeSignal, THROUGH_PATHS, padlocked, NODES, get view() { return view; }, saveYard, loadYard, newYard, fitsYard, SAVE_KEY, worldProblems, stateProblems,
    setSand, atFuelPoint, restLocos, FUEL_POINT, ADHESION, turnTable, onBridge, TURNTABLE, setPanelSwitch, setStart, setStop,
    get sound() { return { on: soundOn, running: !!audio && audio.ctx.state === "running", ready: Object.keys(soundBuffers),
                           recorded: Object.keys(soundBuffers).filter(k => soundBuffers[k].recorded), engineRpm: Math.round(playerLoco().controls.rpm), voices }; },
    toggleSound, soundCues };
