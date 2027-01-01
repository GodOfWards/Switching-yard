  // ==================================================
  // THROUGH TRAINS
  // ==================================================
  // The running lines (#56, #57, #143; docs/design/living-railway.md).
  // Through trains are offered OFFER_LEAD_SECONDS before they reach the
  // map's edge. With every authority their path needs clear (no one holding
  // it) and nothing on their way, the station gives line clear and the
  // train runs through, driven by the game on its path; otherwise it is
  // held, standing at the east home signal or off the map at the station
  // behind, until the player reports clear, and the wait is the player's
  // delay (a wait on another through train isn't). The player holds an
  // authority by asking for it for a time, when no train is due on it; a
  // train offered while they hold it calls them off. A passenger train
  // offered at night with the main not clear is refused line clear (#104):
  // it waits at the station behind, and is offered again once the main is
  // clear, reaching the map OFFER_LEAD_SECONDS after that. A train that
  // stands at the station (#143) stops there with its middle abreast the
  // station building for its stand, and goes on once its way on is clear.
  // A run's `at` is its booked time at the map's edge; `enters`, when it
  // will actually get there once it has line clear.
  const throughEntry = id => THROUGH_TIMETABLE.find(t => t.id === id);
  const throughName = tt => tt.name ? `${tt.number} ${tt.name}` : `${tt.number} from ${tt.from}`;
  const byDay = at => { const t = at % DAY; return t >= DAYLIGHT_FROM && t < DAYLIGHT_TO; };
  const waitsAt = tt => THROUGH_EDGES[tt.enters].station;
  const throughRun = id => state.through.find(r => r.id === id);
  // The through train or east-end road train a train belongs to, if it is
  // one: the game drives it.
  function drivenBy(t) {
    const v = t && state.vehicles[t.vehicles[0]];
    return v && v.run ? throughRun(v.run) || roadRun(v.run) : null;
  }
  // Where a train coming in at map edge `edge` stands `d` metres in from
  // it, facing in: the segment, how far along it, and the sense it faces.
  function inFromEdge(edge, d) {
    const node = THROUGH_EDGES[edge].node, seg = SEGMENTS_AT[node][0];
    const atA = SEGMENTS[seg].a === node;
    const w = walk(seg, atA ? 0 : segmentLength(seg), atA ? 1 : -1, d);
    return { seg: w.seg, s: w.s, dir: w.travel };
  }
  // The east home signal, HOME_SIGNAL_IN in from the east edge along the
  // track there, or null where a switch stands closer to the edge than
  // that (Palmira's P71, #381): no room on the map to stand outside it.
  const HAS_HOME_SIGNAL = (() => {
    const edge = THROUGH_EDGES.east && THROUGH_EDGES.east.node;
    if (!edge || !SEGMENTS_AT[edge]) return false;
    let node = edge, seg = SEGMENTS_AT[edge][0];
    for (let d = 0; d < HOME_SIGNAL_IN;) {
      d += segmentLength(seg);
      node = SEGMENTS[seg].a === node ? SEGMENTS[seg].b : SEGMENTS[seg].a;
      if (d < HOME_SIGNAL_IN && (SWITCHES[node] || SEGMENTS_AT[node].length !== 2)) return false;
      seg = SEGMENTS_AT[node].find(id => id !== seg);
    }
    return true;
  })();
  const homeSignal = () => HAS_HOME_SIGNAL ? inFromEdge("east", HOME_SIGNAL_IN) : null;
  // A through train's vehicle kinds, head first, and its vehicles' ids: the
  // run's id and the place in the make-up.
  const throughKinds = tt => { const c = THROUGH_CONSISTS[tt.consist]; return [c.loco, ...c.cars]; };
  const throughIds = r => throughKinds(throughEntry(r.tt)).map((_, i) => `${r.id}/${i}`);
  const throughType = id => { const [run, i] = id.split("/"); return throughKinds(throughEntry(run.split(".")[0]))[Number(i)]; };
  const throughLength = tt => throughKinds(tt).reduce((sum, type) => sum + VEHICLE_TYPES[type].length, 0);
  // Why a through train stops (`stand`): for its passengers, a new crew,
  // inspection (Palmira, #381), or both of those. How long it stands, and
  // how the main chip says it stands (`at`) and runs in to its stand (`in`).
  const STANDS = {
    passengers: { seconds: PASSENGER_STAND, at: "at the platform", in: "in to the platform" },
    crew: { seconds: CREW_CHANGE_STAND, at: "changing crews", in: "in to change crews" },
    inspection: { seconds: INSPECTION_STAND, at: "at inspection", in: "in for inspection" },
    crewAndInspection: { seconds: CREW_AND_INSPECTION_STAND, at: "crew change and inspection", in: "in for a crew change" },
  };
  const standSeconds = tt => STANDS[tt.stand] ? STANDS[tt.stand].seconds : 0;

  // Each through train's path, by timetable entry, built once from WORLD
  // DATA: its leg (buildLeg()) from its edge, facing switches set as its
  // route says and every other lying as padlocked; how each switch on it
  // lies for it (`lie`); where it stands, if it does: how far along its
  // head stops (`stand`), its middle abreast the station on its route's
  // stand track (the main if none), kept on that track, and on a yard
  // track clear of its fouling points at both ends (Palmira's crude on S4,
  // #381), so it blocks no other track while it stands, and inside the
  // shunting-limit boards where its path starts or ends at the map's edge
  // (#385), so all of it stands on the map; the authorities
  // its whole path needs (`all`), its way in to the stand (`before`) and
  // its path on from there (`after`); its stretches of running track
  // (`running`), where it may run at line speed; and its run over the map,
  // from reaching the edge until gone, with nothing in its way (`time`).
  const THROUGH_PATHS = {};
  for (const tt of THROUGH_TIMETABLE) {
    const route = (tt.route && THROUGH_ROUTES[tt.route]) || {}, len = throughLength(tt);
    const normals = Object.fromEntries(Object.keys(SWITCHES).map(id => [id, SWITCHES[id].normal]));
    if (!SEGMENTS_AT[THROUGH_EDGES[tt.enters] && THROUGH_EDGES[tt.enters].node]) continue;   // CHECKS names it
    const leg = buildLeg({ from: THROUGH_EDGES[tt.enters].node, set: { ...normals, ...route.set } }), lie = {};
    leg.pieces.forEach((p, i) => {
      const next = leg.pieces[i + 1], node = p.sense > 0 ? SEGMENTS[p.seg].b : SEGMENTS[p.seg].a, sw = SWITCHES[node];
      if (sw && next) lie[node] = p.seg === sw.trunk ? next.seg : p.seg;
    });
    let stand = null;
    if (tt.stand) {
      const track = route.stand || "main", on = leg.pieces.filter(p => ofTrack(p.seg, track));
      if (on.length) {
        const a = on[0].from, b = on[on.length - 1].from + segmentLength(on[on.length - 1].seg), g = TRACK_GEOM[track];
        // On a yard track, its fouling points: the one it leaves by, past
        // its head, and the one it came in by, behind its tail.
        const outAtEnd = g && leg.nodes[g.end] >= b - EPS;
        const clearOut = g ? Math.max(ROAD_STAND_CLEAR, outAtEnd ? g.endFouling : g.fouling) : ROAD_STAND_CLEAR;
        const clearIn = g ? (outAtEnd ? g.fouling : g.endFouling) : 0;
        const lo = Math.max(a + clearIn, MAP_EDGES.includes(leg.from) ? EDGE_BOARD_DISTANCE : -Infinity);
        const hi = Math.min(b - clearOut, MAP_EDGES.includes(leg.end) ? leg.length - EDGE_BOARD_DISTANCE : Infinity);
        let mid = a, best = Infinity;
        for (let d = a; d <= b; d += 1) { const q = pointAt(leg, d), x = pointOn(q.seg, q.s).x; if (Math.abs(x - STATION.x) < best) { best = Math.abs(x - STATION.x); mid = d; } }
        stand = { head: Math.max(lo + len, Math.min(hi, mid + len / 2)), seconds: standSeconds(tt), track, fits: len <= hi - lo };
      }
    }
    const running = [];
    for (const p of leg.pieces) {
      if (!RUNNING.has(p.seg)) continue;
      const last = running[running.length - 1], to = p.from + segmentLength(p.seg);
      if (last && Math.abs(last[1] - p.from) < EPS) last[1] = to; else running.push([p.from, to]);
    }
    const authsOf = pieces => [...new Set(pieces.map(p => AUTHORITY_OF[p.seg]).filter(Boolean))];
    const after = stand ? leg.pieces.filter(p => p.from + segmentLength(p.seg) > stand.head - len) : leg.pieces;
    const before = stand ? leg.pieces.filter(p => p.from < stand.head) : leg.pieces;
    const path = { leg, lie, len, stand, running, all: authsOf(leg.pieces), before: authsOf(before), after: authsOf(after) };
    // Its run: in as fast as it may (throughCap()) with its head `len` in
    // from the edge, to its stand, then on until its head is `len` past the
    // far edge. Where its head is and how fast it goes each whole second
    // into its run (`timeline`, [along, speed]), and when it stops at its stand
    // (`standFrom`), so a skip can lay it where it would be by then (#383).
    const dt = 0.25, timeline = [];
    let t = 0, pos = len, v = throughCap(path, len, stand ? stand.head : Infinity), stood = !stand, standFrom = null;
    for (let n = 0; n < 1e5 && pos < leg.length + len; n++) {
      while (timeline.length <= t) timeline.push([pos, v]);
      const stop = stood ? Infinity : stand.head;
      if (!stood && stop - pos <= 0.02) { stood = true; standFrom = t; t += stand.seconds; v = 0; continue; }
      const cap = throughCap(path, pos, stop);
      v = v < cap ? Math.min(cap, v + THROUGH_ACCEL * dt) : cap;
      pos += v * dt;
      t += dt;
    }
    THROUGH_PATHS[tt.id] = { ...path, time: t, timeline, standFrom };
  }
  // The fastest a through train may go with its head `pos` along its path
  // `p`, to stop by `stopAt`: THROUGH_SPEED with all of it on running
  // track, YARD_SPEED on yard track (Palmira's crude on the lead and
  // through the South Yard, #381), as a road train does, braking at
  // ROAD_DECEL to YARD_SPEED where the running track ends ahead. Running
  // track at either end of its path runs on past the map's edge.
  function throughCap(p, pos, stopAt) {
    let cap = YARD_SPEED;
    for (const [a0, b0] of p.running) {
      const a = a0 <= EPS ? -Infinity : a0, b = b0 >= p.leg.length - EPS ? Infinity : b0;
      if (pos - p.len >= a - EPS && pos <= b + EPS) cap = THROUGH_SPEED;
      if (pos >= a && pos < b) cap = Math.min(cap, Math.sqrt(YARD_SPEED ** 2 + 2 * ROAD_DECEL * (b - pos)));
    }
    return Math.min(cap, Math.sqrt(2 * ROAD_DECEL * Math.max(0, stopAt - pos)));
  }
  const pathOf = r => THROUGH_PATHS[r.tt];
  // How far along its path the head, and the tail, of a through train on
  // the map stand.
  function throughEnds(r) {
    const p = pathOf(r), t = trainOf(state.vehicles[r.vehicles[0]]);
    const ends = { head: vehicleEnds(state.vehicles[t.vehicles[0]]).head, tail: vehicleEnds(state.vehicles[t.vehicles[t.vehicles.length - 1]]).tail };
    const along = e => p.leg.index[e.seg] ? alongOf(p.leg, e.seg, e.s) : null;
    return { head: along(ends.head), tail: along(ends.tail) };
  }
  // Whether a through train's next stretch is its way on from its stand:
  // standing there, or gone on.
  const onward = r => r.stood || r.status === "standing";
  // The switches a through train needs locked for the stretch it runs
  // next: those ahead of its tail, up to its stand until it has stood.
  function throughNeeds(r) {
    const p = pathOf(r), tail = r.vehicles.length ? throughEnds(r).tail : 0, upTo = p.stand && !onward(r) ? p.stand.head : Infinity;
    return Object.keys(p.lie).filter(id => p.leg.nodes[id] >= (tail === null ? 0 : tail) - EPS && p.leg.nodes[id] <= upTo);
  }

  // Who keeps a through train from its next stretch, or null: the player
  // holding an authority that stretch needs (`authority`; a train that
  // stands needs only its way in to come in, and waits there for its way
  // on), a road train holding one
  // or on its way or locking a switch it needs (`road`), another
  // through train doing so (`through`), or anything else standing on that
  // stretch ahead of it (`way`: the player's train past a limit it
  // doesn't hold, or a cut; #279, Tom, 2026-12-28, after RITO art. 62: the
  // station sends no train into a section it hasn't made sure is clear), so
  // it is never laid over it nor sent toward it.
  function throughBlock(r) {
    const p = pathOf(r), auths = onward(r) ? p.after : p.before;
    const mine = auths.find(a => state.authority[a].held);
    if (mine) return { authority: mine };
    // Up to its stand, and the sighting margin past it that it would stop
    // short by (ROAD_SIGHT_MARGIN), until it has stood; then to its end.
    const ahead = r.vehicles.length ? throughEnds(r).head || 0 : 0, upTo = p.stand && !onward(r) ? p.stand.head + ROAD_SIGHT_MARGIN : p.leg.length;
    const inWay = legHits(p.leg, ahead, upTo, r).filter(h => !state.vehicles[h.id].run).map(h => h.id);
    if (inWay.length) return { way: true, ids: inWay };
    const road = state.road.find(o => auths.some(a => roadHolds(o, a)));
    if (road) return { road };
    const need = throughNeeds(r);
    const from = r.vehicles.length ? throughEnds(r).head || 0 : 0;
    const onWay = o => o.vehicles.some(id => { const v = state.vehicles[id]; return v && p.leg.index[v.seg] && alongOf(p.leg, v.seg, v.s) >= from - EPS; });
    const other = o => o !== r && o.id !== r.id && (o.locks.some(id => need.includes(id)) || onWay(o));
    const roadIn = state.road.find(other);
    if (roadIn) return { road: roadIn };
    const through = state.through.find(other);
    return through ? { through } : null;
  }
  // Whether the player or a road train keeps a through train off: what
  // refuses a passenger train line clear at night.
  const yardBlocks = b => !!b && !b.through;

  // What a through train is held for, from its block `b`, as the
  // register names it.
  function heldCause(b) {
    const a = b.authority;
    return b.road ? `Held for ${roadName(b.road)}` : b.through ? `Held for ${throughEntry(b.through.tt).number}` : b.way ? "Way not clear"
      : state.clock > state.authority[a].until ? `${authorityTitle(a)} kept past its time` : `Held for the ${AUTHORITIES[a].name}`;
  }
  // What the yard would keep a through train for as things stand (a
  // block, or null): its next stretch, and, if it has yet to reach its
  // stand, its way on from there too.
  function yardBlockAhead(r) {
    const b = throughBlock(r);
    if (yardBlocks(b)) return b;
    const on = pathOf(r).stand && !onward(r) ? throughBlock({ ...r, status: "standing" }) : null;
    return yardBlocks(on) ? on : null;
  }

  // When what the yard holds a through train for, its block `b`, can be
  // cleared by the player, if it can't now (#292; Tom, 2026-12-28), or
  // null: what is in the train's way, or on the track of the authority it
  // waits for (wayClearAt()). Held for a road train (#293; Tom,
  // 2026-12-29): when the player can clear what that road train waits
  // on, if it's theirs. In play that's an arrival accepted but kept at
  // its edge past its time by anything of the player's on its way in
  // (keptAtEdge()), or a road train stopped on sight by it (#295), each
  // as for the through train's own way: their loco out of fuel, or a
  // red-labelled car (#295 widened #293 to count one, retunable). The
  // other causes are covered for when they arise (none can hold a
  // through train today): an authority the player holds, as above, or
  // their loco, its route or its track in its way while their loco is
  // dry, a red car not counted there. A road train waiting on anything
  // else goes on by itself, so the skip waits.
  function clearableAt(b) {
    if (b.road) {
      const o = b.road, c = playerLoco().controls;
      if (AUTHORITIES[o.why]) return clearableAt({ authority: o.why });
      const stopped = stoppedRoadIds(o);
      if (stopped) return wayClearAt(stopped);
      const kept = o.kind === "arrival" && o.status === "accepted" && state.clock >= o.enters ? keptIds(o) : [];
      if (kept.length) return wayClearAt(kept);
      return ["track", "route", "loco"].includes(o.why) && c.emptyAt !== null ? c.emptyAt + FUEL_RESCUE_SECONDS : null;
    }
    return wayClearAt(b.way ? b.ids : b.authority ? Object.keys(state.vehicles).filter(id => {
      const v = state.vehicles[id], e = vehicleEnds(v);
      return !v.run && [v, e.head, e.tail].some(q => AUTHORITY_OF[q.seg] === b.authority);
    }) : []);
  }
  // When the player can clear vehicles `ids` out of a train's way, if
  // they can't now, or null: with anything there, nothing moves while
  // their loco is out of fuel, until fuel is brought out; a red-labelled
  // car (#273) stays until it's fixed. The later of those. Null too when
  // any is a run's, which goes on by itself.
  function wayClearAt(ids) {
    if (!ids.length || ids.some(id => state.vehicles[id].run)) return null;
    const c = playerLoco().controls, times = c.emptyAt !== null ? [c.emptyAt + FUEL_RESCUE_SECONDS] : [];
    for (const id of ids) { const bo = state.cars[id] && state.cars[id].badOrder; if (bo && bo.label === "red") times.push(bo.fixAt); }
    return times.length ? Math.max(...times) : null;
  }
  // A running through train stopped on sight short of something in its way.
  const stoppedOnSight = r => r.status === "running" && r.blocked && r.speed === 0;
  // The trains the yard holds on what the player can't clear, each with
  // when they can: a skip runs past them, but no further than that. Held
  // at the edge, at its stand or stopped on sight; not one held for
  // another through train, whose wait would go to that train.
  function heldUnclearable() {
    const out = [];
    for (const r of state.through) {
      const held = r.status === "held" || (r.status === "standing" && r.heldBy) || stoppedOnSight(r);
      if (!held || r.heldBy === "through") continue;
      const b = yardBlockAhead(r), at = b ? clearableAt(b) : null;
      if (at !== null) out.push({ r, at });
    }
    return out;
  }

  // A skip never runs past a through train the yard is holding (#283;
  // Tom, 2026-12-28). It is refused while one waits, for an authority, a
  // road train or its way not clear, at its stand or off the map's edge
  // (one held for another through train too, if the yard would hold it
  // next), or while one running would be held before it is through; this
  // gives the notice that says so, naming the train and why ("7103
  // waiting: way not clear", "7103 coming in: …" for one still running
  // in held on its way in, "… leaving: …" for one gone on from its stand
  // or held only on its way on from there, #384), or null. A train
  // waiting on what the player can't clear doesn't refuse it (#292): it
  // stays held through the skip, its whole wait the yard's, and the skip
  // stops when the player can clear it (throughHeldDue()). So does one
  // stopped on sight. One still running does refuse it until it stops,
  // and one held for another through train until that one has gone,
  // unless that one is itself held, or standing its time to be held, on
  // what the player can't clear: then it waits behind it through the
  // skip, its wait that train's.
  function throughSkipRefusal() {
    const unclearable = new Set(heldUnclearable().map(h => h.r)), stuck = new Set(unclearable);
    for (const r of state.through) if (r.status === "standing" && !r.heldBy) {
      const b = yardBlockAhead(r);
      if (b && clearableAt(b) !== null) stuck.add(r);
    }
    for (let more = true; more;) {
      more = false;
      for (const r of state.through) {
        if (r.heldBy !== "through" || stuck.has(r)) continue;
        const b = throughBlock(r);
        if (b && b.through && stuck.has(b.through)) { unclearable.add(r); stuck.add(r); more = true; }
      }
    }
    for (const r of state.through) {
      const running = r.status === "running";
      if (!running && r.status !== "held" && !(r.status === "standing" && r.heldBy)) continue;
      if (unclearable.has(r)) continue;
      const b = yardBlockAhead(r);
      if (!b) continue;
      // Running in with its way in clear, what holds it is its way on (#384).
      const how = !running ? "waiting" : r.stood || !yardBlocks(throughBlock(r)) ? "leaving" : "coming in";
      return `${throughEntry(r.tt).number} ${how}: ${heldCause(b).replace(/^./, c => c.toLowerCase())}`;
    }
    return null;
  }
  // The soonest time before `at` that a through train comes due, to reach
  // the map or to set off from its stand, that the yard would hold then,
  // as things stand now, or that the player can clear what one is held
  // for; or null. A skip toward `at` stops there, so the train is held
  // at its time, not sent on, nor held only from the skip's end with the
  // time skipped not counted.
  function throughHeldDue(at) {
    let due = null;
    const consider = (r, when) => { if (when > state.clock && when < at && (due === null || when < due) && yardBlockAhead(r)) due = when; };
    // One held on what the player can't clear: when they can (#292).
    for (const h of heldUnclearable()) if (h.at > state.clock && h.at < at && (due === null || h.at < due)) due = h.at;
    for (const r of state.through) {
      if (r.status === "offered") consider(r, r.enters);
      else if (r.status === "standing" && !r.heldBy) consider(r, r.until);
    }
    for (const run of runsBetween(state.throughAt + OFFER_LEAD_SECONDS, at, THROUGH_TIMETABLE)) {
      if (throughEntry(run.tt).passenger && !byDay(run.at - OFFER_LEAD_SECONDS)) continue;  // refused line clear by night: it waits off the line
      consider({ id: run.id, tt: run.tt, status: "offered", vehicles: [], locks: [], stood: false }, run.at);
    }
    return due;
  }
  // Whether a through train passes on during a skip: one running clear,
  // not stopped on sight, or standing at the station to its time with its
  // way on clear. One stopped on sight always stays, even on something
  // throughBlock() doesn't see: never sent on through what stopped it,
  // the time skipped goes into its lateness as it leaves.
  const passesOnInSkip = r => (r.status === "running" && !stoppedOnSight(r)) || (r.status === "standing" && !yardBlocks(throughBlock(r)));

  // Offers each through train whose time has come, gives line clear or holds
  // each one reaching the map, lets go those held once their way is clear,
  // and sends on those that have stood their time.
  function mainEvents() {
    for (const run of runsBetween(state.throughAt + OFFER_LEAD_SECONDS, state.clock + OFFER_LEAD_SECONDS, THROUGH_TIMETABLE)) {
      state.throughAt = run.at - OFFER_LEAD_SECONDS + 1;
      const tt = throughEntry(run.tt);
      const r = { id: run.id, tt: run.tt, at: run.at, enters: run.at, status: "offered", speed: 0, vehicles: [], locks: [], stood: false,
                  until: null, heldBy: null, waited: 0, waitYard: 0, waitOther: 0, checkedAt: state.clock };
      state.through.push(r);
      const b = throughBlock(r);
      if (!yardBlocks(b)) continue;
      if (tt.passenger && !byDay(run.at - OFFER_LEAD_SECONDS)) {
        r.status = "refused";
        r.cause = `Held at ${waitsAt(tt)} by night`;
        setNotice(`${tt.number} held at ${waitsAt(tt)}: night`);
      } else setNotice(clearNotice(tt, b));
    }
    for (const r of state.through) {
      const tt = throughEntry(r.tt), p = pathOf(r);
      if (r.status === "refused" && !yardBlocks(throughBlock(r))) {
        // Line clear at last: it sets off, OFFER_LEAD_SECONDS out. Its
        // delay is its lateness at the map's edge.
        r.status = "offered";
        r.enters = Math.max(r.at, state.clock + OFFER_LEAD_SECONDS);
        const delay = r.late = r.enters - r.at;
        if (delay > 0) for (const j of openJobs()) if (j.taken) j.trainsHeld.push({ number: tt.number, delay });
        setNotice(`${tt.number} leaves ${waitsAt(tt)}${delay >= ON_TIME_SECONDS ? `, ${lateText(delay)} late` : ""}`);
      }
      if (r.status === "offered" && r.enters <= state.clock) {
        const b = throughBlock(r);
        if (b) holdThrough(r, b);
        else if (state.clock - r.enters >= 1 && state.clock - r.enters < p.time) runThroughFrom(r, state.clock - r.enters);
        else if (state.clock - r.enters < p.time) runThrough(r, THROUGH_SPEED);
        else { r.status = "gone"; registerThrough(r); }  // passed while the clock skipped
      }
      if (r.status === "held" || (r.status === "standing" && state.clock >= r.until)) {
        // The time since it was last looked at goes to what held it then.
        const wait = r.heldBy ? state.clock - r.checkedAt : 0;
        r.waited += wait;
        if (r.heldBy === "through") r.waitOther += wait; else r.waitYard += wait;
        r.checkedAt = state.clock;
        const b = throughBlock(r);
        if (!b) goOn(r, tt);
        else if (r.status === "standing") holdAtStand(r, b);
        else noteHeld(r, b);
      }
    }
    state.through = state.through.filter(r => r.status !== "gone");
  }
  // Notes what holds a through train, as the register will name it if
  // the yard made it late: an authority held (or kept past its time), a
  // road train, its way not clear, or another through train, which
  // isn't the yard's.
  function noteHeld(r, b) {
    r.heldBy = b.through ? "through" : b.road ? "road" : b.way ? "way" : "authority";
    if (b.through && r.cause) return;
    r.cause = heldCause(b);
  }
  // The notice that the yard holds a through train, from its block `b`:
  // what to clear for it, or the road train it waits for.
  function clearNotice(tt, b) {
    return b.authority ? `Clear the ${AUTHORITIES[b.authority].name} for ${throughName(tt)}` : b.way ? `Clear the way for ${throughName(tt)}`
      : `${throughName(tt)} held for ${roadName(b.road)}`;
  }
  // Notes what holds a through train at its stand on its way on, telling
  // the player when the yard starts holding it, as at its offer (#384).
  function holdAtStand(r, b) {
    const was = r.heldBy;
    noteHeld(r, b);
    if (yardBlocks(b) && (!was || was === "through")) setNotice(clearNotice(throughEntry(r.tt), b));
  }
  // A through train's way is clear: one held goes on, from the home
  // signal or in at its edge, and one at the station sets off; its wait on
  // the yard is noted on the jobs being worked.
  function goOn(r, tt) {
    const wait = r.waitYard;
    if (wait > 0) {
      for (const j of openJobs()) if (j.taken) j.trainsHeld.push({ number: tt.number, delay: wait });
      setNotice(`${throughName(tt)} held ${lateText(wait)}`);
    }
    r.waitYard = 0;
    r.heldBy = null;
    if (r.status === "standing") r.stood = true;
    if (r.vehicles.length) { r.status = "running"; r.speed = 0; lockThrough(r); }
    else runThrough(r, THROUGH_SPEED);
  }
  // A through train reaches the map with its way not clear: from the east
  // it stands at the home signal, if the map has one and nothing is in the
  // way there; otherwise it waits off the map.
  function holdThrough(r, b) {
    r.status = "held";
    r.checkedAt = state.clock;
    noteHeld(r, b);
    const tt = throughEntry(r.tt), sig = homeSignal();
    if (tt.enters === "east" && sig && !legHits(pathOf(r).leg, 0, HOME_SIGNAL_IN + ROAD_SIGHT_MARGIN, r).length) layThrough(r, sig);
  }
  // A through train comes in at its edge of the map at `speed`, or slower
  // if it is to stand soon after.
  function runThrough(r, speed) {
    const tt = throughEntry(r.tt), p = pathOf(r), len = throughLength(tt);
    r.status = "running";
    r.speed = Math.min(speed, throughCap(p, len, p.stand && !r.stood ? p.stand.head : Infinity));
    // Its switches are set before it is laid, so it comes in over any
    // that stand within its length of the edge (Palmira's P71, #381).
    lockThrough(r);
    layThrough(r, inFromEdge(tt.enters, len));
    lockThrough(r);
  }
  // A through train that reached its edge `into` seconds ago, over a skip,
  // with nothing in its way, is laid where its run would have it by now
  // (#383): running at its speed there, or standing its time at its stand,
  // so the skip makes it no later than it would have been in play. One past
  // its stand whose way on isn't clear now stands there, held; the time
  // skipped since the end of its stand isn't put down to the yard.
  function runThroughFrom(r, into) {
    const p = pathOf(r), standTo = p.stand ? p.standFrom + p.stand.seconds : null;
    let [head, speed] = p.timeline[Math.min(p.timeline.length - 1, Math.floor(into))];
    const stands = !!p.stand && into >= p.standFrom && (into < standTo || !!throughBlock({ ...r, status: "standing" }));
    if (stands) { head = p.stand.head; speed = 0; }
    Object.assign(r, { status: "running", speed, stood: !!p.stand && !stands && into >= p.standFrom });
    // Its switches are set before it is laid, as at its edge; then it
    // keeps those ahead of its tail, up to its stand until it has stood.
    lockThrough(r);
    // Its head past the far edge, the vehicles wholly beyond it are gone.
    let ids = throughIds(r);
    while (ids.length > 1 && head - throughVehicleLength(ids[0]) >= p.leg.length) { head -= throughVehicleLength(ids[0]); ids = ids.slice(1); }
    const q = pointAt(p.leg, Math.min(head, p.leg.length));
    layThrough(r, { seg: q.seg, s: q.s, dir: q.travel }, ids);
    lockThrough(r);
    if (!stands) return;
    Object.assign(r, { status: "standing", until: r.enters + standTo, checkedAt: r.enters + standTo });
    if (r.until > state.clock) return;
    // Held at its stand since its time, over the skip: what holds it now
    // (a road train or another through train; the skip stops at its edge
    // time for one of the player's) may have come after that, so the time
    // skipped since is noted as a wait that isn't the yard's, and only its
    // wait from now goes to what holds it.
    const skipped = state.clock - r.until;
    r.waited += skipped;
    r.waitOther += skipped;
    r.checkedAt = state.clock;
    holdAtStand(r, throughBlock(r));
  }
  const throughVehicleLength = id => VEHICLE_TYPES[throughType(id)].length;
  function layThrough(r, at, ids = throughIds(r)) {
    for (const id of ids) { addVehicle(id, throughType(id)); state.vehicles[id].run = r.id; }
    layTrain(at.seg, at.s, at.dir, ids);
    r.vehicles = ids;
  }
  // The station sets and locks the switches of a through train's next
  // stretch, each lying for it (those with a vehicle on them as soon as
  // they are free: stepThrough()).
  function lockThrough(r) {
    const p = pathOf(r);
    r.locks = throughNeeds(r);
    for (const id of r.locks) if (state.switches[id].set !== p.lie[id] && !nodeOccupied(id)) state.switches[id].set = p.lie[id];
  }
  // The run, road or through, holding switch `swId` locked, if one does, and
  // a run's name.
  const runLock = swId => state.road.find(r => r.locks.includes(swId)) || state.through.find(r => r.locks.includes(swId)) || null;
  const runName = r => state.road.includes(r) ? roadName(r) : throughName(throughEntry(r.tt));
  // Whether a switch is padlocked: on a running track whose authority the
  // player doesn't hold, or locked for a run.
  const padlocked = swId => (!!SWITCH_AUTHORITY[swId] && !state.authority[SWITCH_AUTHORITY[swId]].held) || !!runLock(swId);
  // The station puts each switch on the running tracks back to lie for its
  // line, padlocked, once no run holds it locked, the player doesn't hold
  // its authority and nothing stands on it. Nor while anything not the
  // station's, the player's train past a limit (#261) or a cut, stands on
  // that authority's track (#270; Tom, 2026-12-28): a hand switch isn't
  // reset with a train out beyond it, so the way back stays as it was left.
  function padlockSwitches() {
    let out = null;                       // authorities with anything not the station's on their track, worked out once if needed
    for (const id of AUTHORITY_SWITCHES) {
      const a = SWITCH_AUTHORITY[id];
      if (state.switches[id].set === SWITCHES[id].normal || state.authority[a].held || runLock(id) || nodeOccupied(id)) continue;
      if (!out) {
        out = new Set();
        for (const vid in state.vehicles) {
          const v = state.vehicles[vid], e = vehicleEnds(v);
          if (v.run) continue;
          for (const p of [v, e.head, e.tail]) if (AUTHORITY_OF[p.seg]) out.add(AUTHORITY_OF[p.seg]);
        }
      }
      if (!out.has(a)) state.switches[id].set = SWITCHES[id].normal;
    }
  }
  // Each step: the station keeps each switch a through train has locked
  // lying for it, letting go those its tail has passed; a train starting
  // away gathers speed and is driven on sight on its path, stopping at its
  // stand; a running train's vehicles leave the map one by one at its far
  // edge; gone, it's done.
  function stepThrough(dt) {
    for (const r of state.through) {
      if (!r.vehicles.length || (r.status !== "running" && r.status !== "standing")) continue;
      const p = pathOf(r), tail = throughEnds(r).tail;
      if (tail !== null) r.locks = r.locks.filter(id => p.leg.nodes[id] > tail + 1);
      for (const id of r.locks) if (state.switches[id].set !== p.lie[id] && !nodeOccupied(id)) state.switches[id].set = p.lie[id];
      if (r.status !== "running") continue;
      for (;;) {
        const v = state.vehicles[r.vehicles[0]];
        if (!v) break;
        const e = vehicleEnds(v).head;
        if (walk(e.seg, e.s, e.travel, 1).short <= 0) break;
        detach(v.id);
        delete state.vehicles[v.id];
        r.vehicles.shift();
      }
      if (!r.vehicles.length) {
        r.locks = [];
        r.status = "gone";
        registerThrough(r, Math.max(0, state.clock - r.at - p.time));
        continue;
      }
      driveThrough(r, dt);
    }
    state.through = state.through.filter(r => r.status !== "gone");
    padlockSwitches();
  }
  // Drives a through train one step on its path: at line speed on running
  // track and yard speed off it (throughCap()), braking at ROAD_DECEL to
  // stop ROAD_SIGHT_MARGIN short of anything in its way, and at its stand,
  // where it stands its time. A stop on sight is the
  // yard's delay, unless it is already held for something else.
  function driveThrough(r, dt) {
    const p = pathOf(r), t = trainOf(state.vehicles[r.vehicles[0]]), end = vehicleEnds(state.vehicles[t.vehicles[0]]).head;
    if (!p.leg.index[end.seg]) { r.speed = 0; r.blocked = true; return; }   // off its path: it stands
    const pos = alongOf(p.leg, end.seg, end.s);
    let stopAt = p.stand && !r.stood ? p.stand.head : Infinity;
    r.blocked = false;
    const hit = findObstacle(end, r.speed ** 2 / (2 * ROAD_DECEL) + ROAD_SIGHT_MARGIN + 5, t.id);
    if (hit && hit.kind === "train" && pos + hit.gap - ROAD_SIGHT_MARGIN < stopAt) { stopAt = pos + hit.gap - ROAD_SIGHT_MARGIN; r.blocked = true; }
    if (r.blocked && !r.cause) r.cause = "Route not clear";
    if (!r.blocked && stopAt - pos <= 0.02) {
      Object.assign(r, { status: "standing", speed: 0, until: state.clock + p.stand.seconds, checkedAt: state.clock + p.stand.seconds });
      return;
    }
    const cap = throughCap(p, pos, stopAt);
    r.speed = r.speed < cap ? Math.min(cap, r.speed + THROUGH_ACCEL * dt) : cap;
  }
  // Junín's train register (#62; RITO art. 41, 219): a line for each train
  // that runs, road trains as they arrive or leave and through trains as
  // they pass, with its booked time, the time it actually ran (booked plus
  // how late), and, when the yard made it late, the cause. A line's
  // `yardLate` is the part of its lateness the yard caused, when not all of
  // it (#78). Lines older than REGISTER_DAYS days are dropped.
  function registerTrain(line) {
    const from = (Math.floor(state.clock / DAY) - (REGISTER_DAYS - 1)) * DAY;
    state.register = state.register.filter(l => l.actual >= from);
    const yardLate = line.yardLate === undefined ? line.late : line.yardLate;
    state.register.push({ ...line, actual: line.booked + line.late, cause: yardLate >= ON_TIME_SECONDS ? line.cause || null : null });
  }
  // A through train has passed. Its lateness, `late`, is when it left the
  // map against when it would have left running through unhindered: the
  // time it waited, and from a stand its restart too. Off the map while
  // the clock skipped, it's its lateness setting off. A wait on another
  // through train isn't the yard's.
  function registerThrough(r, late = (r.late || 0) + (r.waited || 0)) {
    const tt = throughEntry(r.tt);
    registerTrain({ number: tt.number, name: throughName(tt), passenger: !!tt.passenger, kind: "through",
                    booked: r.at, late, yardLate: Math.max(0, late - (r.waitOther || 0)), cause: r.cause || null });
  }

  // When the next through train not yet offered will be, of those whose
  // path needs authority `a` (any, if none is given).
  function nextOfferAt(a = null) {
    const run = runsBetween(state.throughAt + OFFER_LEAD_SECONDS, state.clock + DAY + OFFER_LEAD_SECONDS, THROUGH_TIMETABLE)
      .find(x => !a || THROUGH_PATHS[x.tt].all.includes(a));
    return run ? { at: run.at - OFFER_LEAD_SECONDS, tt: throughEntry(run.tt) } : null;
  }

