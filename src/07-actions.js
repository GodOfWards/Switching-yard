  // ==================================================
  // ACTIONS
  // ==================================================
  const clampNotch = (n, lo, hi) => Math.max(lo, Math.min(hi, n));
  // The reverser: forward (+1), neutral (0) or reverse (−1), one position a
  // press. It moves only with the throttle shut and the train stopped.
  // Retunable: both rules are design choices.
  function moveReverser(delta) {
    const v = playerLoco(), c = v.controls;
    const next = clampNotch(c.reverser + delta, -1, 1);
    if (next === c.reverser) return false;
    if (c.throttle) { setNotice("Shut the throttle first"); return false; }
    if (v.speed !== 0) { setNotice("Stop before moving the reverser"); return false; }
    c.reverser = next;
    return true;
  }
  // The throttle opens only with the engine answering it (#311: running,
  // its engine control at Run and warm) and the reverser in forward or
  // reverse. Notching down ends a wheel slip (#117).
  function moveThrottle(delta) {
    const c = playerLoco().controls;
    if (delta > 0 && !engineAnswers(c)) {
      setNotice(!c.running || c.stopping ? "Engine stopped: start it on the Engine panel"
        : !c.engineRun ? "Engine control is at Idle: set it to Run on the Engine panel"
        : `Warming up: notch up at ${WATER_WARM_C} °C (now ${Math.floor(c.water)} °C)`);
      return;
    }
    if (delta > 0 && !c.reverser) { setNotice("Reverser is in neutral"); return; }
    const next = clampNotch(c.throttle + delta, 0, THROTTLE_NOTCHES);
    if (next < c.throttle) c.slip = false;
    c.throttle = next;
  }
  // Sand goes on while the button is held (#117), from a box that empties
  // as it's used; putting it on ends a wheel slip, if there's sand left.
  function setSand(on) {
    const c = playerLoco().controls;
    c.sanding = on;
    if (on && c.sand > 0) c.slip = false;
  }
  // The cab panel (#311; Tom, 2026-12-30): the battery, the fuel pump and
  // the engine control (true at Run), each switched on or off, and Start
  // and Stop, each held. They work in order: to start, battery, fuel pump,
  // engine control at Idle, Start held until the oil light goes out
  // (stepPanel()), then Run; to stop, the same backwards: Idle, Stop held
  // until the light comes on, fuel pump off, battery off. A control out
  // of order does nothing, and the notice names the step missing: this
  // gives it, or null when `control` may go `on` (true) or off.
  function panelRefusal(control, on) {
    const c = playerLoco().controls;
    switch (control) {
      case "battery": return !on && c.fuelPump ? "Fuel pump off first" : null;
      case "fuelPump": return on ? (!c.battery ? "Battery on first" : null)
        : c.running ? "Stop the engine first: engine control to Idle, then hold Stop" : null;
      case "engineRun": return on && !c.running ? "Start the engine first: Run is the start’s last step" : null;
      case "start": return c.running ? "The engine is running" : !c.battery ? "Battery on first" : !c.fuelPump ? "Fuel pump on first"
        : c.fuel <= 0 ? "No fuel: the tank is dry" : c.fuelPressure < 1 ? "Wait for the fuel pressure"
        : c.engineRun ? "Engine control to Idle first" : c.throttle ? "Throttle to idle first"
        : c.rpm > 0 ? "Wait for the engine to stop turning" : null;
      case "stop": return !c.running ? (c.rpm > 0 ? "The engine is stopping" : "The engine is stopped")
        : c.engineRun ? "Engine control to Idle first" : null;
    }
    return null;
  }
  // Switches the battery, the fuel pump or the engine control (`control`)
  // on or off, if it may go.
  function setPanelSwitch(control, on) {
    const c = playerLoco().controls;
    if (c[control] === on) return false;
    const no = panelRefusal(control, on);
    if (no) { setNotice(no); return false; }
    c[control] = on;
    return true;
  }
  // Start, held (`on`) or let go. Let go before the oil light goes out, the
  // engine stops, and must stop turning before another try. Let go even
  // paused, so it never sticks on.
  function setStart(on) {
    const c = playerLoco().controls;
    if (!on) {
      if (c.cranking && !c.running && c.rpm > 0) setNotice("Start let go too soon: the engine stops. Let it stop turning, then try again");
      c.cranking = false;
      return false;
    }
    if (c.cranking) return false;
    const no = panelRefusal("start", true);
    if (no) { setNotice(no); return false; }
    c.cranking = true;
    return true;
  }
  // Stop, held (`on`) or let go. Let go before the oil light comes on, the
  // engine picks up again.
  function setStop(on) {
    const c = playerLoco().controls;
    if (!on) {
      if (c.stopping && c.running) setNotice("Stop let go too soon: hold it until the oil light comes on");
      c.stopping = false;
      return false;
    }
    if (c.stopping) return false;
    const no = panelRefusal("stop", true);
    if (no) { setNotice(no); return false; }
    c.stopping = true;
    return true;
  }
  function moveLocoBrake(delta) {
    const c = playerLoco().controls;
    c.locoBrake = clampNotch(c.locoBrake + delta, 0, LOCO_BRAKE_NOTCHES);
  }
  function moveTrainBrake(delta) {
    const c = playerLoco().controls;
    c.trainBrake = clampNotch(c.trainBrake + delta, 0, TRAIN_BRAKE_NOTCHES);
    c.emergency = false;
  }
  // Emergency: power off, both brakes full, the train brake at its fastest.
  // Shutting the throttle ends a wheel slip, as notching down does (#181).
  function emergency() {
    const c = playerLoco().controls;
    c.throttle = 0; c.locoBrake = LOCO_BRAKE_NOTCHES; c.trainBrake = TRAIN_BRAKE_NOTCHES; c.emergency = true;
    c.slip = false;
  }
  // Release: both brake levers off.
  function release() {
    const c = playerLoco().controls;
    c.locoBrake = 0; c.trainBrake = 0; c.emergency = false;
  }
  // A switch with a vehicle over it cannot be thrown, nor one the station
  // has locked for a road train at the east end (#78) or a through train
  // (#143), nor one padlocked on a running track the player doesn't hold.
  function throwSwitch(swId) {
    const lock = runLock(swId), a = SWITCH_AUTHORITY[swId];
    if (lock) { setNotice(`Locked for ${runName(lock)}`); return false; }
    if (a && !state.authority[a].held) { setNotice(`Padlocked: ask the station for the ${AUTHORITIES[a].name}`); return false; }
    if (nodeOccupied(swId)) { setNotice("A train is on that switch"); return false; }
    const sw = SWITCHES[swId], cur = state.switches[swId];
    cur.set = cur.set === sw.legs[0] ? sw.legs[1] : sw.legs[0];
    cue("switch", NODES[swId], 1, swId);
    return true;
  }
  // The vehicle coupled behind `vehicleId` in its train, or null.
  function behind(vehicleId) {
    const t = trainOf(state.vehicles[vehicleId]), i = t.vehicles.indexOf(vehicleId);
    return i >= 0 && i < t.vehicles.length - 1 ? t.vehicles[i + 1] : null;
  }
  // Connects or parts the air at the coupling behind `vehicleId`. Newly
  // connected air starts uncharged.
  function toggleAir(vehicleId) {
    const next = behind(vehicleId);
    if (!next) return false;
    const k = pairKey(vehicleId, next);
    if (k in state.air) delete state.air[k]; else state.air[k] = 0;
    return true;
  }
  // Sets or releases a car's hand brake. A loco has none; it has its own
  // brake. A red-labelled car's stays on until it's fixed (#273).
  function toggleHandBrake(vehicleId) {
    const v = state.vehicles[vehicleId];
    if (!v || v.controls) return false;
    if (v.handBrake && redLabel(vehicleId)) { setNotice(redNotice(vehicleId)); return false; }
    v.handBrake = !v.handBrake;
    return true;
  }
  // Coupling is a shunter's work, HOOK_UP_SECONDS with both vehicles
  // standing (#33; stepWork() finishes it). Hook up joins two trains whose
  // ends meet (meetings()), by the pair key of the meeting; Uncouple parts a
  // train behind its vehicle `vehicleId`. Uncouple is taken with the train
  // still settling, the throttle shut (#410): the shunter waits for it to
  // stand (stepWork()).
  function startWork(kind, a, b, first = 0) {
    const k = pairKey(a, b);
    if (state.work[k]) return false;
    if (kind === "unhook" && throttleOpen(a)) { setNotice("Shut off before the shunter goes in"); return false; }
    const settle = workSettling(a, b, kind);
    if (settle === null) { setNotice("Stop before the shunter goes in"); return false; }
    state.work[k] = { kind, a, b, done: state.clock + first + HOOK_UP_SECONDS };
    if (settle) setNotice("The shunter waits for the train to stand");
    return true;
  }
  // Past HOOK_REACH, the shunter calls the loco up first (#133;
  // stepWork()): the time to ease up to the buffers, then the hook-up's.
  // Neither train may hold a red-labelled car (#273): it doesn't move
  // from where it stands, so the shunter won't couple onto it.
  function hookUp(key) {
    const m = meetings().find(m => m.key === key);
    if (!m) return false;
    const red = [m.a, m.b].flatMap(id => trainOf(state.vehicles[id]).vehicles).find(redLabel);
    if (red) { setNotice(redNotice(red)); return false; }
    const called = m.gap > HOOK_REACH;
    if (!startWork("hook", m.a, m.b, called ? m.gap / EASE_SPEED : 0)) return false;
    if (called) setNotice("The shunter calls you up");
    return true;
  }
  function uncouple(vehicleId) {
    const next = behind(vehicleId);
    return !!next && startWork("unhook", vehicleId, next);
  }
  // Parts a train between its vehicles `a` and `b`, coupled next to each
  // other, and the air there too. Both parts keep moving; a part without a
  // loco has its air bled off.
  function splitBehind(a, b) {
    const t = trainOf(state.vehicles[a]), i = t.vehicles.indexOf(a), j = t.vehicles.indexOf(b);
    if (i < 0 || j < 0 || Math.abs(i - j) !== 1) return false;
    const at = Math.min(i, j);
    delete state.air[pairKey(a, b)];
    delete state.gaps[pairKey(a, b)];
    const rest = { id: "t" + state.nextTrain++, vehicles: t.vehicles.slice(at + 1) };
    t.vehicles = t.vehicles.slice(0, at + 1);
    for (const id of rest.vehicles) state.vehicles[id].train = rest.id;
    state.trains[rest.id] = rest;
    return true;
  }

  // The main (#57), or Rufino's branch (#143): the player asks the station
  // for authority `a` for `minutes`. It's granted, unlocking its switches,
  // when no through train needing it is offered or on the map and none will
  // be offered in that time; otherwise refused, saying why. A road train at
  // the east end (#78) whose route runs under `a` is treated as a through
  // train: one waiting to come in or to leave, or under way, refuses it,
  // as one offered or leaving in that time does. A departure whose road
  // loco comes off shed along the running tracks (Rufino's) counts from
  // when its loco is due, its lead (LOCO_LEAD) before it leaves.
  function askForAuthority(a, minutes) {
    if (!AUTHORITIES[a] || state.authority[a].held || !AUTHORITY_MINUTES.includes(minutes)) return false;
    const needs = route => ROUTE_AUTHORITIES[route].includes(a);
    const r = state.through.find(o => THROUGH_PATHS[o.tt].all.includes(a));
    if (r) {
      const is = { offered: "offered", refused: "waiting", held: "held", running: "running", standing: "standing at the station" }[r.status];
      setNotice(`Refused: ${throughName(throughEntry(r.tt))} is ${is}`);
      return false;
    }
    const until = state.clock + minutes * 60;
    const road = state.road.find(o => roadHolds(o, a) || (o.kind === "arrival" && o.status === "refused" && needs(routeOf(o, "in")))
      || (o.kind === "departure" && ((o.at < until && needs(routeOf(o, "out"))) || (o.status === "waiting" && needs(routeOf(o, "shed"))))));
    if (road) {
      const leaving = road.kind === "departure" && road.status !== "running";
      setNotice(`Refused: ${roadName(road)} ${leaving ? (road.at > state.clock ? `leaves at ${clockText(road.at)}` : "is due to leave")
        : road.status === "refused" ? "is waiting" : road.kind === "arrival" ? "is coming in" : "is leaving"}`);
      return false;
    }
    const comes = runsBetween(state.roadAt, until + ROAD_LEAD).find(x => {
      const tt = timetableEntry(x.tt);
      if (!tt.east) return false;
      const way = ROAD_WAYS[tt.east], shed = needs(way.shed);
      if (!(tt.arrives ? needs(way.in) : shed || needs(way.out))) return false;
      return (tt.arrives || shed ? roadStartAt(tt, x.at) : x.at) < until;
    });
    if (comes) {
      const tt = timetableEntry(comes.tt);
      setNotice(`Refused: ${trainName(tt)} ${tt.arrives ? "is due at" : "leaves at"} ${clockText(comes.at)}`);
      return false;
    }
    const next = nextOfferAt(a);
    if (next && next.at < until) {
      setNotice(`Refused: ${throughName(next.tt)} is due at ${clockText(next.at + OFFER_LEAD_SECONDS)}`);
      return false;
    }
    state.authority[a] = { held: true, until };
    setNotice(`The ${AUTHORITIES[a].name} is yours until ${clockText(until)}`);
    return true;
  }
  // The player reports authority `a` clear: its switches lying for their
  // line, and nothing but driven trains on its running tracks, nor on those
  // of an authority the player doesn't hold. The station
  // padlocks its switches. Kept past the time asked for, it's noted on the
  // jobs being worked.
  function reportClear(a) {
    if (!AUTHORITIES[a] || !state.authority[a].held) return false;
    const name = AUTHORITIES[a].name;
    const wrong = AUTHORITY_SWITCHES.find(id => SWITCH_AUTHORITY[id] === a && state.switches[id].set !== SWITCHES[id].normal);
    if (wrong) { setNotice(`Set ${wrong} for the ${name} first`); return false; }
    // A cut let roll onto another authority's track that the player doesn't
    // hold (over R17, from the main's link onto the branch) must come back
    // first too.
    for (const id in state.vehicles) {
      const v = state.vehicles[id], e = vehicleEnds(v);
      if (v.run) continue;
      if ([v, e.head, e.tail].some(p => AUTHORITY_OF[p.seg] === a)) { setNotice(`Not clear: get off the ${name} first`); return false; }
      const stray = [v, e.head, e.tail].map(p => AUTHORITY_OF[p.seg]).find(b => b && b !== a && !state.authority[b].held);
      if (stray) { setNotice(`Not clear: cars left on the ${AUTHORITIES[stray].name}`); return false; }
    }
    const over = state.clock - state.authority[a].until;
    if (over >= 60) for (const j of openJobs()) if (j.taken) j.overruns.push(over);
    state.authority[a] = { held: false, until: null };
    setNotice(`${authorityTitle(a)} reported clear`);
    mainEvents();
    return true;
  }

  // The player reports clear each authority they hold, as far as each can
  // be; the notice for one that can't stays up.
  function reportHeldClear() {
    let refused = null;
    for (const a in AUTHORITIES) if (state.authority[a].held && !reportClear(a)) refused = state.notice;
    if (refused) state.notice = refused;
  }

  // Skips the clock ahead to `at`, an event ahead or a SKIP_MARK_SECONDS
  // mark, only while every vehicle stands still and the throttle is shut,
  // and no through train is held by the yard (#283). A road train stopped
  // on sight by what the player can't clear stands through it, and the
  // skip stops when they can (#295; Tom, 2026-12-30). For an arrival,
  // or a departure's loco off shed, the time skipped goes into its
  // lateness, the yard's, as time lost stopped on sight (roadDelay()), as
  // it would have in play; for a departure pulling out it is added to its
  // register line once it is off the map (addStood(), #329). A skip
  // refused while a road train stands stopped on sight says what stopped
  // it (#330), or, while it moves, to wait for it to stand.
  // Nothing else moves or changes: no physics runs during a skip; the
  // locos' heat and fuel are worked out at once (restLocos()).
  function skipTo(at) {
    if (!(at > state.clock) || !(at % SKIP_MARK_SECONDS === 0 || eventsAhead().some(e => e.at === at))) return false;
    if (playerLoco().speed !== 0) { setNotice("Stop the loco before skipping"); return false; }
    if (playerLoco().controls.throttle) { setNotice("Shut the throttle before skipping"); return false; }
    const stopped = new Map();   // each road train standing through the skip, with when it can go on
    for (const r of state.road) {
      const clear = roadStoppedClearAt(r);
      if (clear !== null && clear > state.clock) stopped.set(r, clear);
    }
    const moving = state.road.find(r => (r.status === "running" || r.status === "shed") && !stopped.has(r));
    if (moving) {
      const why = stopCause(moving), number = timetableEntry(moving.tt).number;
      setNotice(why ? `${moving.status === "shed" ? `Road loco for ${number}` : roadName(moving)} ${SIGHT_REFUSAL[why]}`
        : `Wait for ${moving.status === "shed" ? "the road loco" : roadName(moving)} to stand`);
      return false;
    }
    for (const id in state.vehicles) {
      if (state.vehicles[id].speed !== 0 && !state.vehicles[id].run) { setNotice("Wait for the cars to stop"); return false; }
    }
    // Nor while a through train the yard is holding waits; a skip past
    // one's time stops there (#283; Tom, 2026-12-28).
    const refusal = throughSkipRefusal();
    if (refusal) { setNotice(refusal); return false; }
    const due = throughHeldDue(at);
    if (due !== null) at = due;
    for (const clear of stopped.values()) if (clear < at) at = clear;
    // A through train running clear, or standing at the station to its
    // time, passes on during the skip, as late as it was held; one whose
    // way on isn't clear stays.
    for (const r of state.through) if (passesOnInSkip(r)) {
      for (const id of r.vehicles) { detach(id); delete state.vehicles[id]; }
      r.status = "gone";
      r.locks = [];
      registerThrough(r);
    }
    state.through = state.through.filter(r => r.status !== "gone");
    padlockSwitches();
    restLocos(at - state.clock);
    state.clock = at;
    stepWork();
    stepTurntable();
    runEvents(true);
    // Back with the brake air low, the player is told why the brakes hold
    // (#338), over any notice of the skip's events: a shift change that
    // started the engine has pumped it up already (#359).
    const pc = playerLoco().controls;
    if (pc && airLow(pc)) setNotice("Brake air low: start the engine to pump it up");
    if (due !== null && throughSkipRefusal()) setNotice(throughSkipRefusal());
    return true;
  }

  // The turntable (#21): a loco standing alone, wholly on the bridge and
  // still, with no shunter at work on it, is turned end for end over
  // TURNTABLE_TURN_SECONDS (stepTurntable() finishes it). Locos only.
  function turnTable() {
    if (!TURNTABLE) return false;
    if (state.turntable) { setNotice("The turntable is turning"); return false; }
    const on = Object.values(state.vehicles).filter(v => onBridge(v));
    if (!on.length) { setNotice("Run the loco onto the turntable first"); return false; }
    const v = on[0];
    if (on.length > 1 || !vehicleType(v).loco || trainOf(v).vehicles.length > 1 || v.run) { setNotice("The turntable takes a loco on its own"); return false; }
    if (Object.values(state.work).some(w => w.a === v.id || w.b === v.id)) { setNotice("Wait for the shunter"); return false; }
    if (!onBridge(v, true)) { setNotice("Bring the loco wholly onto the turntable"); return false; }
    if (v.speed !== 0) { setNotice("Stop the loco on the turntable first"); return false; }
    state.turntable = { vehicle: v.id, done: state.clock + TURNTABLE_TURN_SECONDS };
    setNotice(`Turning the loco: about ${Math.round(TURNTABLE_TURN_SECONDS / 60)} min`);
    return true;
  }

  // Jobs: the player takes one from the board, hands it back, or reports it
  // done, which assesses it. A job handed back after it fell due goes to
  // another crew at once.
  function takeJob(jobId) {
    const j = jobById(jobId);
    if (!j || j.result || j.taken) return false;
    if (!openJobs().some(o => o.taken)) state.looseMoves = 0;   // moves made with no job taken are no job's
    Object.assign(j, { taken: true, moves: 0, damaged: [], trainsHeld: [], overruns: [], overheats: [], limitsPassed: [] });
    return true;
  }
  function handBack(jobId) {
    const j = jobById(jobId);
    if (!j || j.result || !j.taken) return false;
    j.taken = false;
    if (readyBy(j) <= state.clock) {
      doOffScreen(j, state.clock);
      if (j.kind === "build" && !j.ready) depart(j, state.clock);   // a Retiro build's loco comes for it (#78)
    }
    return true;
  }
  // A build reported done after its train's time lets the train go now.
  function reportDone(jobId) {
    const j = jobById(jobId);
    if (!j || j.result || !j.taken) return false;
    assess(j, state.clock);
    if (j.kind === "build" && !j.departed && !j.ready && j.due <= state.clock) depart(j, state.clock);
    return true;
  }

