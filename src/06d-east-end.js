  // ==================================================
  // EAST END
  // ==================================================
  // Road trains at the east end (#78; docs/design/living-railway.md), each
  // on its way's routes (ROAD_WAYS). An arrival is offered
  // OFFER_LEAD_SECONDS before it reaches the map's edge, ROAD_IN_TIME before
  // it is due on the arrival track. The station accepts it only with the
  // arrival track and its route clear of vehicles and fouling, the main not
  // held, and no through train due on the main during its run in; otherwise
  // it is refused, waits at the station behind (heldAt: La Oriental at
  // Junín), and is offered again once all of that holds, still
  // OFFER_LEAD_SECONDS out. A player holding the main is called off.
  // Accepted, its route is set and locked, and it runs in, driven by the
  // game, on sight, to the arrival track's buffer; there the route is
  // unlocked, the main's switches padlocked for the main, and its loco cuts
  // off and goes on west, off the map. A departure's road loco comes off
  // shed (Junín's fan; Rufino's depot, along the main) LOCO_OFF_SHED before
  // it leaves (longer where its run needs it: LOCO_LEAD), once the build
  // is ready (another crew builds it then if it isn't taken) and the
  // loco's route is clear; it couples to the east end
  // of the block's cut, the station checks the train for DEPARTURE_CHECK,
  // and at its time, accepted as an arrival is, it pulls out on its way.
  // Each run keeps how long it waited, by cause: a wait on a through train
  // or another road train isn't the yard's.
  const roadRun = id => state.road.find(r => r.id === id);
  const roadName = r => trainName(timetableEntry(r.tt));
  const ROAD_LOCO_LENGTH = VEHICLE_TYPES[ROAD_LOCO].length;
  const trainLength = t => t.vehicles.reduce((sum, id) => sum + vehicleType(state.vehicles[id]).length, 0);
  // Each route's legs, built once from WORLD DATA: the path from the leg's
  // `from`, segment by segment (`pieces`, each with how far along it
  // starts and the sense it is run in), with switches lying as it sets
  // them, to the end of track or a facing switch it doesn't set; how far
  // along it each node is; the stretches of it on the main; and, by
  // segment off it, each metre within FOULING_CLEARANCE of it, with how
  // far along the path it fouls. A leg after the first starts where its
  // loco, reversed, stood at the last one's stop (`checkFrom`). A leg with
  // no `from` starts at the far end of its yard `track`, which may be a
  // switch (Palmira's tracks 3 to 9, #336); a leg that names its `track`
  // ends on it, or leaves from it, wherever its path runs past.
  function buildLeg(spec) {
    const from = spec.from || TRACK_GEOM[spec.track].end, segs = spec.track && YARD_TRACKS[spec.track].segments;
    const leg = { ...spec, from, pieces: [], index: {}, nodes: { [from]: 0 }, main: [], zone: {}, length: 0, checkFrom: 0 };
    let node = from, seg = !spec.from ? segs[segs.length - 1] : SEGMENTS_AT[node] && SEGMENTS_AT[node].length === 1 ? SEGMENTS_AT[node][0] : null;
    while (seg && !leg.index[seg]) {
      const sense = SEGMENTS[seg].a === node ? 1 : -1, len = segmentLength(seg), piece = { seg, from: leg.length, sense };
      leg.pieces.push(piece);
      leg.index[seg] = piece;
      if (ofTrack(seg, "main")) {
        const last = leg.main[leg.main.length - 1];
        if (last && last[1] === leg.length) last[1] += len; else leg.main.push([leg.length, leg.length + len]);
      }
      leg.length += len;
      node = sense > 0 ? SEGMENTS[seg].b : SEGMENTS[seg].a;
      leg.nodes[node] = leg.length;
      const sw = SWITCHES[node];
      seg = sw ? (seg === sw.trunk ? spec.set[node] || null : sw.trunk) : SEGMENTS_AT[node].find(id => id !== seg) || null;
    }
    leg.end = node;
    // What fouls it: the samples off it near each metre of it
    // (sampleNear(), #391), each with the least `along` it was found
    // from, by segment in SEGMENTS' order.
    const found = {};
    let along = 0;
    const note = o => {
      if (leg.index[o.seg]) return;
      const z = found[o.seg] = found[o.seg] || {};
      if (!(z[o.s] <= along)) z[o.s] = along;
    };
    for (const p of leg.pieces) for (let d = 0, len = segmentLength(p.seg); d <= len; d += 1) {
      along = p.from + d;
      sampleNear(pointOn(p.seg, p.sense > 0 ? d : len - d), note);
    }
    for (const seg in SEGMENTS) if (found[seg]) leg.zone[seg] = found[seg];
    return leg;
  }
  // How far along `leg` the point `s` on `seg` is (the segment on it), and
  // the point `along` metres along it, with the sense it is run in there.
  function alongOf(leg, seg, s) {
    const p = leg.index[seg];
    return p.from + (p.sense > 0 ? s : segmentLength(seg) - s);
  }
  function pointAt(leg, along) {
    for (const p of leg.pieces) {
      const len = segmentLength(p.seg);
      if (along <= p.from + len + EPS) {
        const d = Math.max(0, Math.min(len, along - p.from));
        return { seg: p.seg, s: p.sense > 0 ? d : len - d, travel: p.sense };
      }
    }
    return null;
  }
  // Where a road train `len` long stops on `leg`, as how far along it its
  // head stands: SET_BACK off the buffer (or, on a through track, off its
  // far fouling point, as a crew sets a cut: layOnTrack()), or
  // ROAD_STAND_CLEAR past the switch or the yard track's fouling point it
  // clears. Off the map's edge, or against a cut, it has no fixed stop.
  function legStop(leg, len) {
    if (leg.stop === "buffer" && leg.track) return leg.nodes[TRACK_GEOM[leg.track].end] - SET_BACK - TRACK_GEOM[leg.track].endFouling;
    if (leg.stop === "buffer") return leg.length - SET_BACK;
    if (leg.stop === "edge" || leg.stop === "cut") return Infinity;
    const c = leg.stop.clearOf, track = YARD_TRACKS[c];
    return leg.nodes[track ? track.switch : c] + (track ? TRACK_GEOM[c].fouling : 0) + len + ROAD_STAND_CLEAR;
  }
  const ROAD_LEGS = {};
  for (const id in ROAD_ROUTES) ROAD_LEGS[id] = ROAD_ROUTES[id].map(buildLeg);
  for (const id in ROAD_LEGS) ROAD_LEGS[id].forEach((leg, i, legs) => {
    if (!i) return;
    const prev = legs[i - 1], tail = pointAt(prev, legStop(prev, ROAD_LOCO_LENGTH) - ROAD_LOCO_LENGTH);
    if (tail && leg.index[tail.seg]) leg.checkFrom = alongOf(leg, tail.seg, tail.s);
  });
  // The switches each route sets, and which a run has locked as each lies
  // for the leg it is on (or the next that sets it).
  const ROUTE_SWITCHES = {};
  for (const id in ROAD_ROUTES) ROUTE_SWITCHES[id] = [...new Set(ROAD_ROUTES[id].flatMap(l => Object.keys(l.set)))];
  function lockedFor(r, swId) {
    const legs = ROAD_ROUTES[r.route];
    for (let k = r.leg; k < legs.length; k++) if (legs[k].set[swId]) return legs[k].set[swId];
    for (let k = r.leg - 1; k >= 0; k--) if (legs[k].set[swId]) return legs[k].set[swId];
    return null;
  }

  // The fastest a road train `len` long, its head `pos` along `leg`, may
  // go to stop by `stopAt`: THROUGH_SPEED with all of it on the main,
  // braking at ROAD_DECEL to YARD_SPEED where the main ends ahead (unless
  // at the map's edge), and to a stand at `stopAt`.
  function roadCap(leg, pos, len, stopAt) {
    let cap = YARD_SPEED;
    for (const [a, b] of leg.main) {
      if (pos - len >= a - EPS && pos <= b + EPS) cap = THROUGH_SPEED;
      if (pos >= a && pos < b && b < leg.length) cap = Math.min(cap, Math.sqrt(YARD_SPEED ** 2 + 2 * ROAD_DECEL * (b - pos)));
    }
    return Math.min(cap, Math.sqrt(2 * ROAD_DECEL * Math.max(0, stopAt - pos)));
  }
  // How long a road train `len` long takes over `legs` with nothing in its
  // way, its head starting `from` along the first; a leg against a cut
  // stops `cutAt` along it, and one off the map's edge runs until all of
  // it is off. Worked out once, a step of a quarter second at a time.
  function nominalTime(legs, len, from, cutAt = 0) {
    const dt = 0.25;
    let t = 0;
    legs.forEach((leg, i) => {
      const edge = leg.stop === "edge", stop = leg.stop === "cut" ? cutAt : legStop(leg, len), done = edge ? leg.length + len : stop - 0.02;
      let pos = i ? leg.checkFrom : from, v = 0;
      for (let n = 0; pos < done && n < 1e5; n++) {
        const cap = roadCap(leg, Math.min(pos, leg.length), len, edge ? Infinity : stop);
        v = v < cap ? Math.min(cap, v + THROUGH_ACCEL * dt) : cap;
        pos += v * dt;
        t += dt;
      }
    });
    return t;
  }
  // The yard track a leg ends on (or, leaving the map, starts from), and how
  // far along the leg its switch is.
  // How far along a leg ending on a through track that track's far end
  // is, past which nothing is its way (Infinity on any other leg).
  const legReach = leg => leg.stop !== "edge" && leg.track ? leg.nodes[TRACK_GEOM[leg.track].end] : Infinity;
  const legTrack = leg => leg.track || Object.keys(YARD_TRACKS).find(t => TRACK_GEOM[t].end === (MAP_EDGES.includes(leg.end) ? leg.from : leg.end));
  const trackFrom = leg => leg.nodes[YARD_TRACKS[legTrack(leg)].switch];
  // By way (ROAD_WAYS): an arrival's run in, from the edge to the arrival
  // track's buffer; a departure's run out, the longest train from its
  // track's switch until off the map; its loco's run off shed, to a cut
  // halfway down its track. A skip does them at once, taking these times.
  // A way only arrivals take has no run out or loco's run, and one only
  // departures take no run in (Palmira's, #336). And the loco's lead, how
  // long before the train leaves it comes off shed: LOCO_OFF_SHED, or
  // longer where its run to a cut at the far end of its track, hooking on
  // and the check don't fit in that (Palmira's, whose depot is far: #402),
  // rounded up to the minute, so a departure with nothing in its way
  // leaves at its time. Taking the far end is the worst case; retunable.
  const LONGEST_DEPARTURE = ROAD_LOCO_LENGTH + Math.max(DEPARTURE_MAX_CARS, ...TIMETABLE.filter(tt => !tt.arrives).map(maxCars))
    * Math.max(...Object.values(VEHICLE_TYPES).filter(t => !t.loco && !t.coach).map(t => t.length));
  const ROAD_IN_TIME = {}, ROAD_OUT_TIME = {}, LOCO_RUN_TIME = {}, LOCO_LEAD = {};
  for (const w in ROAD_WAYS) {
    const legs = id => ROAD_LEGS[ROAD_WAYS[w][id]];
    if (ROAD_WAYS[w].in) ROAD_IN_TIME[w] = nominalTime(legs("in"), 0, 0);
    if (!ROAD_WAYS[w].out) continue;
    const shed = legs("shed"), shedLast = shed[shed.length - 1];
    ROAD_OUT_TIME[w] = nominalTime(legs("out"), LONGEST_DEPARTURE, trackFrom(legs("out")[0]));
    LOCO_RUN_TIME[w] = nominalTime(shed, ROAD_LOCO_LENGTH, SET_BACK + ROAD_LOCO_LENGTH,
                                   trackFrom(shedLast) + TRACK_GEOM[legTrack(shedLast)].length / 2);
    const farRun = nominalTime(shed, ROAD_LOCO_LENGTH, SET_BACK + ROAD_LOCO_LENGTH, trackFrom(shedLast) + TRACK_GEOM[legTrack(shedLast)].length);
    LOCO_LEAD[w] = Math.max(LOCO_OFF_SHED, Math.ceil((farRun + HOOK_UP_SECONDS + DEPARTURE_CHECK) / 60) * 60);
  }
  // A run's way, its route of kind `kind` (in, out or shed) and its legs,
  // and its run in.
  const runWay = r => timetableEntry(r.tt).east;
  const routeOf = (r, kind) => ROAD_WAYS[runWay(r)][kind];
  const legsOf = (r, kind) => ROAD_LEGS[routeOf(r, kind)];
  const inTime = r => ROAD_IN_TIME[runWay(r)];
  // How far ahead of its time a road train at the east end starts: an
  // arrival is offered, a departure's loco is due off shed.
  const roadStartAt = (tt, at) => tt.arrives ? at - ROAD_IN_TIME[tt.east] - OFFER_LEAD_SECONDS : at - LOCO_LEAD[tt.east];
  const ROAD_LEAD = Math.max(...Object.values(LOCO_LEAD), ...Object.values(ROAD_IN_TIME).map(t => t + OFFER_LEAD_SECONDS));
  // The next east-end road train still to start, with when it starts.
  function nextRoadRun() {
    const run = runsBetween(state.roadAt, state.clock + ROAD_LEAD).find(r => timetableEntry(r.tt).east);
    return run ? { ...run, start: roadStartAt(timetableEntry(run.tt), run.at) } : null;
  }
  // Why a run waits, by cause: the yard's, and the rest (a through train or
  // another road train due, which aren't). The register's cause for each.
  // An authority the player holds is a cause by its id ("Main held").
  // Track 1 here stands for an arrival's own track (waitText(), roadCause()).
  const ROAD_CAUSES = { track: `Refused: Track ${YARD_TRACKS[ARRIVAL_TRACK].number} not clear`, route: "Route not clear",
                        loco: "Yard loco on the route", build: "Build not ready" };
  const WAIT_TEXT = { track: `Track ${YARD_TRACKS[ARRIVAL_TRACK].number} not clear`, route: "route not clear",
                      loco: "your train is on its route", build: "build not ready",
                      through: "a through train is due", train: "another road train" };
  for (const a in AUTHORITIES) { ROAD_CAUSES[a] = `${authorityTitle(a)} held`; WAIT_TEXT[a] = `${AUTHORITIES[a].name} held`; }
  // Whose vehicles `ids` in a road train's way are, for its cause, the
  // same for a refusal and a stop on sight (#326, #349): "yours" when any
  // is in the player's train, else "red" when any has a red label, else
  // "yours" when any is the player's to move (a cut standing, in no road
  // or through train), else "other" (another train).
  function inWayOf(ids) {
    if (ids.some(id => inPlayerTrain(state.vehicles[id]))) return "yours";
    if (ids.some(redLabel)) return "red";
    return ids.some(id => !state.vehicles[id].run) ? "yours" : "other";
  }
  // Why run `r` waits on `why` (its own, if not given), and the register's
  // cause, naming its arrival's own track (#336); null when it doesn't.
  const runTrack = r => trackName(arrivalTrack(timetableEntry(r.tt)));
  const waitText = (r, why = r.why) => why === "track" ? `${runTrack(r)} not clear` : WAIT_TEXT[why] || null;
  const roadCause = (r, why) => why === "track" ? `Refused: ${runTrack(r)} not clear` : ROAD_CAUSES[why] || null;
  // The cause of a route found not clear by `hits` (legHits()): the yard
  // loco when the player's train or cuts are in the way (#130, #349), else
  // the route (a red-labelled car included).
  const routeCause = hits => inWayOf(hits.map(h => h.id)) === "yours" ? "loco" : "route";
  // The authorities each route's running tracks are under (#143).
  const ROUTE_AUTHORITIES = {};
  for (const id in ROAD_LEGS) ROUTE_AUTHORITIES[id] = [...new Set(ROAD_LEGS[id].flatMap(l => l.pieces.map(p => AUTHORITY_OF[p.seg]).filter(Boolean)))];
  // The authority a player holding would keep run `r` on route `route`:
  // the first held of those it needs, or null.
  const authorityHeld = route => ROUTE_AUTHORITIES[route].find(a => state.authority[a].held) || null;
  // Whether a run holds authority `a`: an arrival from acceptance until it
  // stands in clear, a departure from pulling out until it is gone, and a
  // departure's loco off shed until it stands on its train, each when its
  // route runs on a track under `a` (Rufino's loco off shed runs along the
  // main and onto the branch).
  function roadHolds(r, a) {
    const on = r.kind === "arrival" ? r.status === "accepted" || r.status === "running" : r.status === "running" || r.status === "shed";
    return on && ROUTE_AUTHORITIES[r.route].includes(a);
  }

  // A road train at the east end's time `run` has come, at `at`: an arrival is
  // offered; a departure's build job, opened now if its arrival hasn't
  // come, waits for its loco. advanceRoad() decides the rest.
  function startRoad(run, at) {
    state.roadAt = run.at + 1;
    const tt = timetableEntry(run.tt);
    const r = { id: run.id, tt: run.tt, at: run.at, kind: tt.arrives ? "arrival" : "departure", status: tt.arrives ? "refused" : "waiting",
                route: roadWay(tt)[tt.arrives ? "in" : "shed"], leg: 0, legSet: false, locks: [], speed: 0, vehicles: [], cars: [], blocked: false,
                enters: null, until: null, job: null, notional: false, light: false, why: null, wait: {}, checkedAt: at,
                path: null, behind: null };
    if (!tt.arrives) r.job = (state.jobs.find(j => j.run === run.id) || openBuild(run, at)).id;
    state.road.push(r);
    if (tt.arrives) setNotice(`${trainName(tt)} offered, for ${trackName(arrivalTrack(tt))}`);
  }
  // The time a run moves on by itself, if it does, for a skip: an
  // arrival accepted is in, a departure's check is done or its time comes.
  function roadWake(r) {
    if (r.kind === "arrival") return r.status === "accepted" ? r.enters + inTime(r) : null;
    return r.status === "check" ? r.until : r.status === "ready" ? r.at : null;
  }
  // Notes why run `r` is waiting at `now` (null: it isn't), adding the time
  // since it was last checked to its last cause, and tells the player
  // when the cause changes, unless `quiet` (a stop on sight, stopCause()).
  function noteWait(r, now, why, quiet = false) {
    // A skip can look at a run again at an earlier event's time; the clock
    // it was last checked at never goes back, so no wait is counted twice
    // (#130).
    if (now < r.checkedAt) now = r.checkedAt;
    if (r.why) r.wait[r.why] = (r.wait[r.why] || 0) + now - r.checkedAt;
    if (why === "through" && r.kind === "departure" && !r.behind) {
      const tt = throughDueTrain(now, ROAD_OUT_TIME[runWay(r)], ROUTE_AUTHORITIES[routeOf(r, "out")]);
      r.behind = tt ? tt.number : null;
    }
    if (why && why !== r.why && !quiet) setNotice(AUTHORITIES[why] ? `Clear the ${AUTHORITIES[why].name} for ${roadName(r)}`
      : `${roadName(r)}${r.kind === "arrival" ? " refused" : ""}: ${waitText(r, why)}`);
    r.why = why;
    r.checkedAt = now;
  }
  const checkDue = (r, now, instant) => instant || r.why === null || now - r.checkedAt >= ROAD_CHECK_SECONDS;
  // Whether an earlier run the same way is still waiting, or a departure
  // still standing: road trains go first come, first served.
  const queued = r => state.road.some(o => o !== r && o.kind === r.kind && state.road.indexOf(o) < state.road.indexOf(r)
    && (o.kind === "arrival" ? o.status === "refused" : o.status !== "running"));
  // A run's lateness by cause: what it waited on that isn't the yard's
  // (through trains, other road trains) is taken off; any lateness its
  // waits don't account for was lost stopped on sight. The cause is the
  // yard's longest wait.
  // A departure that would have had its path at its booked time (`path`)
  // and then waited behind through train `behind` lost it to the yard
  // (#47): the whole wait but on other road trains is the yard's, "Lost
  // its path behind 565, build not ready".
  // Time stopped on sight (stopCause()) counts here as the cause it is
  // put down as (SIGHT_CAUSES).
  function roadDelay(r, late) {
    const wait = {}, waited = Object.values(r.wait).reduce((t, w) => t + w, 0);
    for (const c in r.wait) { const k = SIGHT_CAUSES[c] || c; wait[k] = (wait[k] || 0) + r.wait[c]; }
    if (late > waited) wait.route = (wait.route || 0) + late - waited;
    const worst = Object.keys(ROAD_CAUSES).filter(c => wait[c] > 0).sort((a, b) => wait[b] - wait[a])[0];
    if (r.kind === "departure" && r.path && r.behind && wait.through > 0 && worst)
      return { cause: `Lost its path behind ${r.behind}, ${waitText(r, worst)}`, yardLate: Math.max(0, late - (wait.train || 0)) };
    const yardLate = Math.max(0, late - (wait.through || 0) - (wait.train || 0));
    return { cause: worst ? roadCause(r, worst) : null, yardLate };
  }

  // Whether a through train is due on any of authorities `auths` between
  // `now` and `seconds` later: one offered whose run over the map falls in
  // that time, or not yet offered and due in it, or one held, refused,
  // running or standing. The first such train, or null (throughDueTrain()).
  const throughNeedsAny = (id, auths) => THROUGH_PATHS[id].all.some(a => auths.includes(a));
  const throughDue = (now, seconds, auths) => !!throughDueTrain(now, seconds, auths);
  function throughDueTrain(now, seconds, auths) {
    for (const r of state.through) {
      if (!throughNeedsAny(r.tt, auths)) continue;
      const tt = throughEntry(r.tt);
      if (r.status !== "offered") return tt;
      if (r.enters + THROUGH_PATHS[r.tt].time > now && r.enters < now + seconds) return tt;
    }
    const x = runsBetween(state.throughAt + OFFER_LEAD_SECONDS, now + seconds, THROUGH_TIMETABLE)
      .find(x => throughNeedsAny(x.tt, auths) && x.at + THROUGH_PATHS[x.tt].time > now);
    return x ? throughEntry(x.tt) : null;
  }
  // Whether a through train is booked on any of `auths` between `at` and
  // `seconds` later, by the timetable alone: whether a departure leaving
  // at its booked time would have had its path (#47).
  const bookedThroughDue = (at, seconds, auths) => runsBetween(at - HOUR, at + seconds, THROUGH_TIMETABLE)
    .some(x => throughNeedsAny(x.tt, auths) && x.at + THROUGH_PATHS[x.tt].time > at);
  // Whether another run, road or through, has locked a switch that route
  // `route` sets.
  const roadBusy = (r, route) => [...state.road, ...state.through].some(o => o !== r && o.locks.some(id => ROUTE_SWITCHES[route].includes(id)));
  // What stands in the way on `leg` from `from` to `to` metres along it:
  // each point of a vehicle (not one of run `r`'s) on it, or fouling it,
  // with how far along, nearest first. Points every 2 m or so along each
  // vehicle are looked at.
  function legHits(leg, from, to, r) {
    const own = new Set(r ? r.vehicles : []), hits = [];
    for (const id in state.vehicles) {
      if (own.has(id)) continue;
      const v = state.vehicles[id], half = vehicleType(v).length / 2, n = Math.ceil(half);
      for (let i = 0; i <= n; i++) {
        const d = -half + i * 2 * half / n, p = walk(v.seg, v.s, d >= 0 ? v.dir : -v.dir, Math.abs(d));
        const on = !!leg.index[p.seg], z = leg.zone[p.seg];
        const along = on ? alongOf(leg, p.seg, p.s) : z ? z[Math.round(p.s)] : undefined;
        if (along !== undefined && along >= from && along <= to) hits.push({ along, id, foul: !on });
      }
    }
    return hits.sort((a, b) => a.along - b.along);
  }
  // Whether car `id` is for departure `r`'s train: for its build's block
  // (so sound, and not red-labelled) and on the map, whether or not its
  // build listed it when it opened: a car billed on to that block since,
  // or set at the cut's end by a crew, goes too, so the departure is never
  // held by a car it would take (#288).
  function forTrain(r, id) {
    const j = jobById(r.job), c = state.cars[id];
    return !!j && !!c && c.away === null && dispositionOf(id) === j.block;
  }
  // Whether a train is a cut departure `r`'s loco takes from: a car for
  // its train at the end the loco meets, no loco in it, and not driven.
  function takesFrom(r, t, endId) {
    return forTrain(r, endId) && !drivenBy(t) && !t.vehicles.some(id => state.vehicles[id].controls);
  }
  // On a leg against a cut, from `from`: how far along the cut's end is,
  // null when nothing stands there (no cut to take), false when what is
  // met first isn't one, or something fouls the way first.
  function cutAhead(leg, from, r) {
    const hit = legHits(leg, from, legReach(leg), r)[0];
    if (!hit) return null;
    const v = state.vehicles[hit.id];
    return !hit.foul && takesFrom(r, trainOf(v), hit.id) ? hit.along : false;
  }
  // Why an arrival can't be accepted, or null: the main held, a through
  // train due before it is in clear, another road train's route, the arrival track
  // not clear, its route not clear.
  function arrivalBlock(r, now) {
    const route = routeOf(r, "in"), held = authorityHeld(route);
    if (held) return held;
    if (throughDue(now, OFFER_LEAD_SECONDS + inTime(r), ROUTE_AUTHORITIES[route])) return "through";
    if (roadBusy(r, routeOf(r, "in"))) return "train";
    if (!trackClear(arrivalTrack(timetableEntry(r.tt)))) return "track";
    const leg = legsOf(r, "in")[0], hits = legHits(leg, 0, legReach(leg), r);
    return hits.length ? routeCause(hits) : null;
  }
  // Why a departure's loco can't come off shed at `now`, or null: an
  // authority its route needs held, or a through train due on it (Rufino's
  // runs along the main), another road train's route, its route not
  // clear. With nothing on its track for it to take, it doesn't come: the
  // departure is `light`.
  function shedBlock(r, now) {
    const route = routeOf(r, "shed"), held = authorityHeld(route);
    if (held) return held;
    if (throughDue(now, LOCO_RUN_TIME[runWay(r)], ROUTE_AUTHORITIES[route])) return "through";
    if (roadBusy(r, route)) return "train";
    const legs = legsOf(r, "shed"), last = legs.length - 1;
    for (let k = 0; k < last; k++) {
      const hits = legHits(legs[k], legs[k].checkFrom, legStop(legs[k], ROAD_LOCO_LENGTH) + ROAD_SIGHT_MARGIN, r);
      if (hits.length) return routeCause(hits);
    }
    const cut = cutAhead(legs[last], legs[last].checkFrom, r);
    if (cut === false) return routeCause(legHits(legs[last], legs[last].checkFrom, legReach(legs[last]), r).slice(0, 1));
    r.light = cut === null;
    return null;
  }
  // Why a departure can't pull out at `now`, or null: as an arrival, with
  // its route from its head (or its track's switch, before its loco is on).
  function outBlock(r, now) {
    const route = routeOf(r, "out"), held = authorityHeld(route);
    if (held) return held;
    if (throughDue(now, ROAD_OUT_TIME[runWay(r)], ROUTE_AUTHORITIES[route])) return "through";
    if (roadBusy(r, routeOf(r, "out"))) return "train";
    const leg = legsOf(r, "out")[0], head = r.vehicles.length && roadHead(r);
    const from = head && leg.index[head.seg] ? alongOf(leg, head.seg, head.s) : trackFrom(leg);
    const hits = legHits(leg, from, Infinity, r);
    return hits.length ? routeCause(hits) : null;
  }
  // The front end of a run's train, the way it is going.
  function roadHead(r) {
    const t = trainOf(state.vehicles[r.vehicles[0]]);
    return vehicleEnds(state.vehicles[t.vehicles[0]]).head;
  }

  // Sets and locks route `route` for run `r`, from its first leg.
  function lockRoute(r, route) {
    Object.assign(r, { route, leg: 0, locks: [...ROUTE_SWITCHES[route]] });
    r.legSet = setLeg(r);
  }
  // Sets the switches of the leg run `r` is on; false while one that must
  // move has a vehicle on it.
  function setLeg(r) {
    const set = ROAD_ROUTES[r.route][r.leg].set;
    for (const id in set) if (state.switches[id].set !== set[id]) {
      if (nodeOccupied(id)) return false;
      state.switches[id].set = set[id];
    }
    return true;
  }
  // The station unlocks a run's route and padlocks the crossover lying for
  // the main again.
  function unlockRoute(r) {
    r.locks = [];
    padlockSwitches();
  }

  // Whether anything not a run's stands anywhere on an accepted arrival's
  // way in (its first leg, to its track): over a skip it waits at its edge
  // then, never laid in over it (#299). In play it comes on if its first
  // train length is clear (enterArrival()) and stops on sight.
  // keptIds(): those vehicles, by id.
  const keptIds = r => { const leg = legsOf(r, "in")[0]; return [...new Set(legHits(leg, 0, legReach(leg), r).map(h => h.id).filter(id => !state.vehicles[id].run))]; };
  const keptAtEdge = r => keptIds(r).length > 0;
  // What road run `r` is stopped on sight by, if it stands so (#295): a
  // run running, or a departure's loco off shed, at a stand (speed 0),
  // either short of a train in its way that isn't the cut it takes, or
  // held at a switch its leg sets with a vehicle over it (#130). The ids
  // of that train's vehicles on its leg ahead, or fouling it, as for a
  // through train's way (throughBlock()), not the rest of a train lying
  // across it (the whole train if none is found there); or of those over
  // the switch; else null. Not `blocked` alone, which is set while it
  // still brakes.
  function stoppedRoadIds(r) {
    if ((r.status !== "running" && r.status !== "shed") || r.speed !== 0 || !r.vehicles.length) return null;
    if (!r.legSet) {
      const set = ROAD_ROUTES[r.route][r.leg].set, ids = [];
      for (const id in state.vehicles) {
        const nodes = [];
        vehicleEnds(state.vehicles[id], nodes);
        if (nodes.some(n => set[n] !== undefined && state.switches[n].set !== set[n])) ids.push(id);
      }
      return ids.length ? ids : null;
    }
    if (!r.blocked) return null;
    const leg = ROAD_LEGS[r.route][r.leg], t = trainOf(state.vehicles[r.vehicles[0]]);
    const hit = findObstacle(roadHead(r), ROAD_SIGHT_MARGIN + 5, t.id), other = hit && hit.kind === "train" && state.trains[hit.train];
    if (!other || (leg.stop === "cut" && takesFrom(r, other, endVehicle(other, hit.which).id))) return null;
    const end = roadHead(r);
    if (!leg.index[end.seg]) return null;   // off its route (driveRoad()): it stands, and refuses the skip
    const ahead = new Set(legHits(leg, alongOf(leg, end.seg, end.s), Infinity, r).map(h => h.id));
    const onWay = other.vehicles.filter(id => ahead.has(id));
    return onWay.length ? onWay : other.vehicles.slice();
  }
  // What road run `r` stands stopped on sight by, as a cause of its wait
  // (#326), kept apart from the waits that refused it (arrivalRoot()
  // reads those): "sightLoco" for the player's train or cuts, "sightRed"
  // for a red-labelled car, "sightRoute" for another train (inWayOf());
  // null when it isn't stopped so (or stands off its route, which
  // stoppedRoadIds() doesn't name). Recorded as it stops, in play and
  // over a skip (stepRoad()). The register puts them down as SIGHT_CAUSES
  // says.
  const SIGHT_OF = { yours: "sightLoco", red: "sightRed", other: "sightRoute" };
  const SIGHT_CAUSES = { sightLoco: "loco", sightRed: "route", sightRoute: "route" };
  // How the chip names each (#326), and a skip refused while it stands
  // (#330): "1101 · stopped: your train in the way", "1101 from Retiro
  // stopped by your train".
  const SIGHT_TEXT = { sightLoco: "your train in the way", sightRed: "red car in the way", sightRoute: "route not clear" };
  const SIGHT_REFUSAL = { sightLoco: "stopped by your train", sightRed: "stopped by a red car", sightRoute: "stopped: route not clear" };
  function stopCause(r) {
    const ids = stoppedRoadIds(r);
    return ids ? SIGHT_OF[inWayOf(ids)] : null;
  }
  // When each road run standing was last looked at by stopCause(), so one
  // it can't name is looked at every ROAD_CHECK_SECONDS, not every step.
  // Not saved.
  const stopLooked = new WeakMap();
  // When the player can clear what road run `r` is stopped on sight by,
  // if they can't now, or null (wayClearAt()): a road train stopped by
  // their loco or cuts while the loco is out of fuel, or by a red-labelled
  // car, doesn't refuse a skip but stands through it, and the skip stops
  // then (#295; Tom, 2026-12-30).
  function roadStoppedClearAt(r) {
    const ids = stoppedRoadIds(r);
    return ids ? wayClearAt(ids) : null;
  }
  // Moves run `r` on at `now`, as far as it can go without moving a
  // vehicle (stepRoad() drives those); `instant` in a skip, which does its
  // moves at once.
  function advanceRoad(r, now, instant) {
    if (r.kind === "arrival") {
      if (r.status === "refused" && checkDue(r, now, instant)) {
        const why = queued(r) ? "train" : arrivalBlock(r, now);
        noteWait(r, now, why);
        if (!why) acceptArrival(r, now);
      }
      if (r.status === "accepted") {
        if (!instant) { if (now >= r.enters) enterArrival(r, now); }
        else if (now >= r.enters + inTime(r) && trackClear(arrivalTrack(timetableEntry(r.tt))) && !keptAtEdge(r)) {
          unlockRoute(r);
          arrive(r, r.enters + inTime(r), r);
          r.status = "gone";
        }
      }
      if (r.status === "cutting" && (instant || now >= r.until)) cutOff(r);
    } else {
      const job = jobById(r.job);
      if (r.path === null && now >= r.at) r.path = !bookedThroughDue(r.at, ROAD_OUT_TIME[runWay(r)], ROUTE_AUTHORITIES[routeOf(r, "out")]);
      if (r.status === "waiting" && checkDue(r, now, instant)) {
        if (job && !job.result && !job.taken) doOffScreen(job, now);
        const why = !job || !job.result ? "build" : queued(r) ? "train" : shedBlock(r, now);
        noteWait(r, now, why);
        if (!why) offShed(r, now, instant);
      }
      if (r.status === "hooking" && (instant || now >= r.until)) hookOn(r, now);
      if (r.notional && !instant) placeLoco(r, now);
      if (r.status === "check" && now >= r.until) r.status = "ready";
      if (r.status === "ready" && now >= r.at && checkDue(r, now, instant)) {
        const why = r.light ? null : outBlock(r, now);
        noteWait(r, now, why);
        if (!why) pullOut(r, now, instant);
      }
    }
    if (r.status === "gone") state.road = state.road.filter(o => o !== r);
  }
  // An arrival accepted at `now`: its route set and locked, it reaches the
  // map OFFER_LEAD_SECONDS later.
  function acceptArrival(r, now) {
    lockRoute(r, routeOf(r, "in"));
    Object.assign(r, { status: "accepted", enters: now + OFFER_LEAD_SECONDS });
    if (r.wait.track || r.wait.route || r.wait.loco || r.wait.main || r.wait.through || r.wait.train)
      setNotice(`${roadName(r)} leaves ${heldAt(timetableEntry(r.tt))}, for ${runTrack(r)}`);
  }
  // An arrival reaches the map's east edge at `now`, at line speed, loco
  // first, with the cars due back by when it will stand on the arrival track; with
  // none, it is only registered. It waits off the map while anything is
  // in the way at the edge.
  function enterArrival(r, now) {
    const tt = timetableEntry(r.tt), leg = legsOf(r, "in")[0];
    const ids = arrivalCars(tt, now + inTime(r));
    if (!ids.length) {
      unlockRoute(r);
      arrive(r, now + inTime(r), r);
      r.status = "gone";
      return;
    }
    const len = ROAD_LOCO_LENGTH + ids.reduce((sum, id) => sum + VEHICLE_TYPES[state.cars[id].type].length, 0);
    if (legHits(leg, 0, len + ROAD_SIGHT_MARGIN, r).length) return;
    const loco = `${r.id}/loco`, head = pointAt(leg, len);
    addVehicle(loco, ROAD_LOCO);
    for (const id of ids) addVehicle(id, state.cars[id].type);
    layTrain(head.seg, head.s, head.travel, [loco, ...ids]);
    for (const id of [loco, ...ids]) state.vehicles[id].run = r.id;
    Object.assign(r, { status: "running", vehicles: [loco, ...ids], cars: ids, speed: roadCap(leg, len, len, Infinity) });
  }
  // An arrival stands at the arrival track's buffer at `now`: it has arrived; the
  // route is unlocked, the crossover padlocked, and its loco cuts off.
  function arrivedRoad(r, now) {
    unlockRoute(r);
    arrive(r, now, r);
    Object.assign(r, { status: "cutting", until: now + HOOK_UP_SECONDS, speed: 0 });
  }
  // Its loco cut off, it goes on west, off the map toward the station; the
  // cars stand secured, the hand brake set on the car at the buffer end.
  function cutOff(r) {
    const loco = `${r.id}/loco`;
    if (state.vehicles[loco]) { detach(loco); delete state.vehicles[loco]; }
    for (const id of r.cars) if (state.vehicles[id]) delete state.vehicles[id].run;
    if (r.cars.length && state.vehicles[r.cars[0]]) state.vehicles[r.cars[0]].handBrake = true;
    r.status = "gone";
  }
  // A departure's loco comes off shed at `now`, its route set and locked:
  // onto its route's first end of track, light. In a skip it is coupled and checked by
  // the time it would have been (`notional` until it is laid on). With
  // nothing to take, none comes.
  function offShed(r, now, instant) {
    if (r.light) { r.status = "ready"; return; }
    if (instant) { Object.assign(r, { status: "check", notional: true, until: now + LOCO_RUN_TIME[runWay(r)] + HOOK_UP_SECONDS + DEPARTURE_CHECK }); return; }
    lockRoute(r, routeOf(r, "shed"));
    const id = `${r.id}/loco`, head = pointAt(legsOf(r, "shed")[0], SET_BACK + ROAD_LOCO_LENGTH);
    addVehicle(id, ROAD_LOCO);
    layTrain(head.seg, head.s, head.travel, [id]);
    state.vehicles[id].run = r.id;
    Object.assign(r, { status: "shed", vehicles: [id], speed: 0 });
    setNotice(`Road loco off shed for ${roadName(r)}`);
  }
  // The road crew hooks the loco on (#33): to the cut it met, taking the
  // cars for the train from that end and leaving the rest. The station
  // checks the train for DEPARTURE_CHECK. If the cut has moved off, the
  // loco goes on to it.
  function hookOn(r, now) {
    const loco = state.vehicles[`${r.id}/loco`], lt = trainOf(loco);
    const hit = findObstacle(vehicleEnds(loco).head, HOOK_REACH, lt.id);
    const cut = hit && hit.kind === "train" && state.trains[hit.train];
    if (!cut || !takesFrom(r, cut, endVehicle(cut, hit.which).id)) { r.status = "shed"; return; }
    coupleCut(r, lt, cut, hit.which, hit.gap);
    unlockRoute(r);
    Object.assign(r, { status: "check", until: now + DEPARTURE_CHECK });
  }
  // It takes no more than its most cars (maxCars()): the rest, from its
  // build or not, wait for the next train (#288).
  function coupleCut(r, lt, cut, which, gap) {
    const order = which === "head" ? cut.vehicles.slice() : cut.vehicles.slice().reverse(), most = maxCars(timetableEntry(r.tt));
    let n = 1;
    while (n < order.length && n < most && forTrain(r, order[n])) n++;
    if (n < order.length) splitBehind(order[n - 1], order[n]);
    // A car taken that its build didn't list joins the list, so the job's
    // record and the cars' histories have it (#288).
    const job = jobById(r.job);
    for (const id of order.slice(0, n)) if (!job.cars.includes(id)) job.cars.push(id);
    const taken = trainOf(state.vehicles[order[0]]);
    const end = taken.vehicles.length === 1 ? which : taken.vehicles[0] === order[0] ? "head" : "tail";
    for (const id of taken.vehicles) moveVehicle(state.vehicles[id], (end === "head" ? 1 : -1) * gap);
    const loco = lt.vehicles[0];        // its head end meets the cut
    couple(lt, "head", taken, end);      // the loco leads, away from the cut
    state.air[pairKey(loco, order[0])] = 1;   // its crew joins the hose to the train (#61)
    for (const id of lt.vehicles) state.vehicles[id].run = r.id;
    r.vehicles = lt.vehicles.slice();
  }
  // After a skip, a loco coupled and checked meanwhile is laid on against
  // its cut on its track. Without its cut there, the train leaves as before
  // #78, its cars going off the map at once.
  function placeLoco(r) {
    const shed = legsOf(r, "shed"), leg = shed[shed.length - 1], start = pointAt(leg, trackFrom(leg));
    const hit = findObstacle(start, TRACK_GEOM[legTrack(leg)].length, null);
    r.notional = false;
    const cut = hit && hit.kind === "train" && state.trains[hit.train];
    if (!cut || !takesFrom(r, cut, endVehicle(cut, hit.which).id)) { r.light = true; return; }
    const end = walk(start.seg, start.s, start.travel, hit.gap), head = walk(end.seg, end.s, -end.travel, ROAD_LOCO_LENGTH);
    const id = `${r.id}/loco`;
    addVehicle(id, ROAD_LOCO);
    layTrain(head.seg, head.s, -head.travel, [id]);
    state.vehicles[id].run = r.id;
    reverseTrain(trainOf(state.vehicles[id]));
    coupleCut(r, trainOf(state.vehicles[id]), cut, hit.which, 0);
  }
  // A departure pulls out at `now`, its route set and locked: its cars
  // leave on it (depart()). In a skip, or with no loco on, they go off the
  // map at once. A car red-labelled since its loco coupled on stays where
  // it stands (leaveRed()).
  function pullOut(r, now, instant) {
    const job = jobById(r.job), late = Math.max(0, now - r.at), delay = roadDelay(r, late);
    leaveRed(r, now);
    const cars = r.vehicles.filter(id => state.cars[id]);
    if (instant || !r.vehicles.length) {
      if (r.vehicles.length) {
        depart(job, now, cars, delay);
        for (const id of r.vehicles) if (state.vehicles[id]) { detach(id); delete state.vehicles[id]; }
      } else depart(job, now, null, delay);
      unlockRoute(r);
      r.status = "gone";
      return;
    }
    lockRoute(r, routeOf(r, "out"));
    depart(job, now, cars, delay);
    // Its waits so far are in the register; from now on it keeps only the
    // time it stands stopped on its way out (addStood(), #329).
    Object.assign(r, { status: "running", speed: 0, wait: {} });
    setNotice(`${roadName(r)} leaves`);
  }

  // A car in departure `r`'s train that got a red label after its loco
  // coupled on must not move from where it stands (#273): the road crew
  // cuts it off at `now`, with every car beyond it from the loco, and the
  // train leaves short, light if it was the first. The cars left stand on
  // their track, the red car's hand brake on (#287; Tom, 2026-12-31,
  // over waiting for the fix, in decisions.md).
  function leaveRed(r, now) {
    const loco = state.vehicles[`${r.id}/loco`];
    if (!loco) return;
    const t = trainOf(loco), order = t.vehicles[0] === loco.id ? t.vehicles.slice() : t.vehicles.slice().reverse();
    const i = order.findIndex(redLabel);
    if (i < 1) return;
    splitBehind(order[i - 1], order[i]);
    for (const id of order.slice(i)) delete state.vehicles[id].run;
    r.vehicles = order.slice(0, i);
    logCar(order[i], `Cut off ${timetableEntry(r.tt).number}: red label`, now);
  }

  // Each step: the station keeps each locked switch lying for its run (a
  // spring switch trailed through lies back once clear), and each road
  // train moving is driven on sight; a departure's vehicles leave the map
  // one by one at the east edge, and gone, its route is unlocked.
  function stepRoad(dt) {
    for (const r of state.road) {
      for (const id of r.locks) {
        const want = lockedFor(r, id);
        if (want && state.switches[id].set !== want && !nodeOccupied(id)) state.switches[id].set = want;
      }
      if (r.status !== "running" && r.status !== "shed") continue;
      // What stopped it on sight, looked at as it stops and then every
      // ROAD_CHECK_SECONDS while it stands (stopCause()); none once it
      // moves.
      if (r.speed !== 0) { if (r.why) noteWait(r, state.clock, null, true); stopLooked.delete(r); }
      else if (!(state.clock - stopLooked.get(r) < ROAD_CHECK_SECONDS)) {
        stopLooked.set(r, state.clock);
        const why = stopCause(r);
        if (why || r.why) noteWait(r, state.clock, why, true);
      }
      if (r.route === routeOf(r, "out")) {
        for (;;) {
          const t = r.vehicles.length && trainOf(state.vehicles[r.vehicles[0]]), v = t && state.vehicles[t.vehicles[0]];
          if (!v) break;
          const e = vehicleEnds(v).head;
          if (walk(e.seg, e.s, e.travel, 1).short <= 0) break;
          detach(v.id);
          delete state.vehicles[v.id];
          r.vehicles = r.vehicles.filter(id => id !== v.id);
        }
        if (!r.vehicles.length) { unlockRoute(r); addStood(r); r.status = "gone"; continue; }
      }
      if (!r.legSet && !(r.legSet = setLeg(r))) { r.speed = 0; continue; }
      driveRoad(r, dt);
    }
    state.road = state.road.filter(r => r.status !== "gone");
  }
  // A departure gone off the map (#329): the time it stood stopped on sight
  // on its way out is the yard's, added to the line the register took as
  // it pulled out: its lateness, the yard's part of it and the time it
  // left, as if it had left that much later. Its cause becomes the stop's
  // when that is longer than the delay it had (when a departure counts
  // as left: Tom, 2026-12-31, in decisions.md). The job and the cars'
  // histories keep the time it pulled out.
  function addStood(r) {
    noteWait(r, state.clock, null, true);
    const stood = Object.values(r.wait).reduce((t, w) => t + w, 0);
    if (!(stood > 0)) return;
    const number = timetableEntry(r.tt).number;
    const line = state.register.find(l => l.kind === "departure" && l.number === number && l.booked === r.at);
    if (!line) return;
    const had = line.yardLate === undefined ? line.late : line.yardLate, yardLate = had + stood;
    const worst = roadDelay({ ...r, kind: "arrival" }, 0).cause;
    Object.assign(line, { late: line.late + stood, actual: line.actual + stood, yardLate,
                          cause: yardLate < ON_TIME_SECONDS ? null : line.cause && had >= stood ? line.cause : worst });
  }
  // Drives run `r` one step on its leg: on sight, braking to stop
  // ROAD_SIGHT_MARGIN short of anything in its way, or right up to the
  // cut it takes, or at its stop; there the leg is done.
  function driveRoad(r, dt) {
    const leg = ROAD_LEGS[r.route][r.leg], t = trainOf(state.vehicles[r.vehicles[0]]), end = roadHead(r);
    if (!leg.index[end.seg]) { r.speed = 0; r.blocked = true; return; }   // off its route: it stands
    const pos = alongOf(leg, end.seg, end.s), len = trainLength(t);
    let stopAt = legStop(leg, len), cut = false;
    r.blocked = false;
    const hit = findObstacle(end, r.speed ** 2 / (2 * ROAD_DECEL) + ROAD_SIGHT_MARGIN + 5, t.id);
    if (hit && hit.kind === "train") {
      const other = state.trains[hit.train];
      if (leg.stop === "cut" && takesFrom(r, other, endVehicle(other, hit.which).id)) { stopAt = pos + hit.gap; cut = true; }
      else if (pos + hit.gap - ROAD_SIGHT_MARGIN < stopAt) { stopAt = pos + hit.gap - ROAD_SIGHT_MARGIN; r.blocked = true; }
    }
    if (!r.blocked && stopAt - pos <= 0.02) { r.speed = 0; legDone(r, cut); return; }
    const cap = roadCap(leg, leg.stop === "edge" ? Math.min(pos, leg.length) : pos, len, stopAt);
    r.speed = r.speed < cap ? Math.min(cap, r.speed + THROUGH_ACCEL * dt) : cap;
  }
  // A leg done: an arrival stands at the buffer; a loco reaching its cut is
  // hooked on; one clear of a switch or fouling point reverses for the
  // next leg.
  function legDone(r, cut) {
    const now = state.clock;
    if (r.kind === "arrival") return arrivedRoad(r, now);
    if (cut) return Object.assign(r, { status: "hooking", until: now + HOOK_UP_SECONDS });
    if (r.leg + 1 >= ROAD_ROUTES[r.route].length) return;
    reverseTrain(trainOf(state.vehicles[r.vehicles[0]]));
    r.leg++;
    r.legSet = setLeg(r);
  }

  // WORLD DATA is checked first (CHECKS), so a broken id is named in the
  // console even when it stops the yard being built.
  const WORLD_PROBLEMS = worldProblems();
  for (const p of WORLD_PROBLEMS) console.error(`World data: ${p}`);
  state = makeState();

