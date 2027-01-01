  // ==================================================
  // SIMULATION
  // ==================================================
  // A vehicle's ends trail through switches as well as its centre, so a
  // switch is pushed over the moment a vehicle reaches it. For a vehicle
  // moving in `sense` (+1 toward its train's head, −1 away), its leading end
  // flags a switch it trails through set against it (trailedThrough()); its
  // other end, and a vehicle being laid out (sense 0), push over silently.
  function trailSwitches(v, sense = 0) {
    const half = vehicleType(v).length / 2;
    walk(v.seg, v.s, v.dir, half, sense > 0 ? v : true);
    walk(v.seg, v.s, -v.dir, half, sense < 0 ? v : true);
  }

  // Vehicle `v`, leading its move, has trailed through switch `swId` set
  // against it, coming off leg `leg` (#14). By Tom's rule the switch is
  // damaged and the next move over it derails; for now it is only flagged
  // and logged (Tom, 2026-12-26; docs/design/results.md): a notice, a line
  // on the console naming the switch, the vehicle, who moved it and how
  // fast, and a line in the car's history if it is a car. The switch is
  // pushed over as before; nothing is damaged and nothing derails.
  function trailedThrough(swId, v, leg) {
    const t = trainOf(v), run = drivenBy(t), car = !!state.cars[v.id];
    const who = run ? runName(run) : t && t.id === playerLoco().train ? "the player's train" : "a cut not coupled to the loco";
    const kmh = (Math.abs(v.speed) * 3.6).toFixed(1);
    console.info(`Trail-through: ${swId} on day ${dayOf(state.clock)} at ${clockText(state.clock)}:${pad2(Math.floor(state.clock % 60))}, ${car ? carName(v.id) : v.id} leading ${who} ` +
      `at ${kmh} km/h, off ${leg} with the switch set for ${state.switches[swId].set}`);
    if (car) logCar(v.id, `Trailed through ${swId} against its setting`);
    setNotice(`Trailed through ${swId} against its setting`);
  }

  // Flips a train end for end: same vehicles, same motion, head and tail
  // swapped.
  function reverseTrain(t) {
    t.vehicles.reverse();
    for (const id of t.vehicles) { const v = state.vehicles[id]; v.dir *= -1; v.flip *= -1; v.speed = -v.speed; }
  }

  // A notice on screen for NOTICE_SECONDS. With `buzz`, the phone also
  // vibrates briefly where it can (INPUT / LOOP does it, once).
  function setNotice(text, buzz = false) { state.notice = { text, time: NOTICE_SECONDS, buzz }; }

  // Moves each lever's brake force toward its setting; with the brake air
  // low, toward full, whatever the levers say (#338).
  function stepBrakes(c, dt) {
    const approach = (cur, target, upRate, downRate) => target > cur
      ? Math.min(target, cur + upRate * dt) : Math.max(target, cur - downRate * dt);
    const held = airLow(c);
    c.locoApplied = approach(c.locoApplied, held ? 1 : c.locoBrake / LOCO_BRAKE_NOTCHES, LOCO_BRAKE_RATE, LOCO_BRAKE_RATE);
    c.trainApplied = approach(c.trainApplied, held ? 1 : c.trainBrake / TRAIN_BRAKE_NOTCHES,
      c.emergency ? EMERGENCY_RATE : TRAIN_BRAKE_APPLY_RATE, TRAIN_BRAKE_RELEASE_RATE);
  }
  // Whether loco controls `c`'s brake air is too low to work the brakes
  // (#338).
  const airLow = c => c.reservoir < AIR_LOW_SHARE;

  // What a step works on (#392): each train with what doesn't change
  // inside a step, worked out once, not in every substep. Its vehicles
  // head first (`vs`) with their masses; the pair key (`keys`) and free
  // play of the coupling behind each; the game's run that drives it, if
  // any (`run`); whether it is the player's (`mine`); and room for the
  // step's own figures, by the vehicle's or the coupling's place in the
  // train: the forces (vehicleForces()), how far the train brake reaches,
  // the couplings with their air linked to a loco, and how far each
  // vehicle has moved in the step (`travel`). The keys and the free play
  // are kept from step to step while the train is the same vehicles in
  // the same order; the arrays are used again, so a step builds nothing
  // new for a train that stands as it was. Nothing here is saved, and
  // nothing outside a step reads it.
  const stepTrains = [], stepTrainOf = new Map();
  function trainsForStep() {
    const own = playerLoco().train;
    stepTrains.length = 0;
    for (const id in state.trains) {
      const t = state.trains[id], ids = t.vehicles, n = ids.length;
      let r = stepTrainOf.get(id);
      if (!r || r.t !== t) stepTrainOf.set(id, r = { t, ids: [], vs: [], mass: [], keys: [], play: [], forces: [], reach: [], linked: [], applied: [], moved: [], travel: [], run: null, mine: false });
      let same = r.ids.length === n;
      for (let i = 0; same && i < n; i++) same = r.ids[i] === ids[i];
      for (let i = 0; i < n; i++) { r.vs[i] = state.vehicles[ids[i]]; r.travel[i] = 0; }
      if (!same) {
        r.ids = ids.slice();
        r.vs.length = r.mass.length = r.reach.length = r.applied.length = r.moved.length = r.travel.length = n;
        r.keys.length = r.play.length = r.linked.length = Math.max(0, n - 1);
        for (let i = 0; i + 1 < n; i++) { r.keys[i] = pairKey(ids[i], ids[i + 1]); r.play[i] = freePlay(r.vs[i], r.vs[i + 1]); }
        for (let i = r.forces.length; i < n; i++) r.forces.push({ pull: 0, hold: 0, roll: 0, start: 0 });
      }
      r.run = drivenBy(t);
      r.mine = id === own;
      if (!r.run) for (let i = 0; i < n; i++) r.mass[i] = vehicleMass(r.vs[i]);
      stepTrains.push(r);
    }
    // Trains gone since (coupled into another, off the map, another yard).
    if (stepTrainOf.size > stepTrains.length) for (const [id, r] of stepTrainOf) if (state.trains[id] !== r.t) stepTrainOf.delete(id);
    return stepTrains;
  }

  // Charges the air at each coupling of step train `r` linked to a loco by
  // connected air all the way; any other coupling's air is bled off.
  function stepAir(r, dt) {
    const vs = r.vs, keys = r.keys, linked = r.linked, n = vs.length;
    if (n < 2) return;
    for (let i = 0; i + 1 < n; i++) linked[i] = false;
    // From the head, then from the tail: on from a loco, as far as the air
    // is connected.
    let on = false;
    for (let i = 0; i < n; i++) {
      if (vs[i].controls) { on = true; continue; }
      on = on && i > 0 && keys[i - 1] in state.air;
      if (on) linked[i - 1] = true;
    }
    on = false;
    for (let i = n - 1; i >= 0; i--) {
      if (vs[i].controls) { on = true; continue; }
      on = on && i + 1 < n && keys[i] in state.air;
      if (on) linked[i] = true;
    }
    for (let i = 0; i + 1 < n; i++) {
      const k = keys[i];
      if (k in state.air) state.air[k] = linked[i] ? Math.min(1, state.air[k] + dt / AIR_CHARGE_SECONDS) : 0;
    }
  }

  // How much of the train brake reaches each vehicle: all of it on a
  // loco; on a car, the weakest charge between it and a loco; 0 when the air
  // is not connected all the way. reachInto() works it out for vehicles
  // `vs`, head first, with their couplings' pair keys, into `reach`, by
  // place in the train; brakeReach() gives it for train `t`, by id.
  function reachInto(vs, keys, reach) {
    const n = vs.length;
    let carry = 0;
    for (let i = 0; i < n; i++) {
      if (vs[i].controls) carry = 1;
      else carry = i > 0 ? Math.min(carry, state.air[keys[i - 1]] || 0) : 0;
      reach[i] = Math.max(0, carry);
    }
    carry = 0;
    for (let i = n - 1; i >= 0; i--) {
      if (vs[i].controls) carry = 1;
      else carry = i + 1 < n ? Math.min(carry, state.air[keys[i]] || 0) : 0;
      reach[i] = Math.max(reach[i] || 0, carry);
    }
  }
  function brakeReach(t) {
    const ids = t.vehicles, vs = ids.map(id => state.vehicles[id]), keys = [], by = [], reach = {};
    for (let i = 0; i + 1 < ids.length; i++) keys.push(pairKey(ids[i], ids[i + 1]));
    reachInto(vs, keys, by);
    ids.forEach((id, i) => { reach[id] = by[i]; });
    return reach;
  }

  // Diesel-electric traction (#117; docs/design/traction.md). Each step,
  // a loco's load moves toward its notch's, its pull is worked out from
  // the load, its speed and the rail's grip, and its motors heat or cool
  // and its engine burns fuel by what it does. A loco whose kind has no
  // `traction` (the game drives it) gives no pull.
  const tractionOf = v => vehicleType(v).traction;
  // The pull loco `v` asks for at load share `load`, before the rail's
  // grip: the notch's cap or its power at this speed, whichever is less,
  // fading out near the yard's speed limit.
  function askedPull(v, tr, load) {
    const along = v.speed * v.controls.reverser * v.flip;        // speed in the direction of pull
    const governor = Math.max(0, Math.min(1, (LOCO_MAX_SPEED - along) / GOVERNOR_BAND));
    return Math.min(tr.starting * Math.sqrt(load), load * tr.power / Math.max(Math.abs(along), EPS)) * governor;
  }
  // The rail's grip under loco `v`: the adhesion, sanded while sand goes
  // on and the box has some, falling with speed, times the weight on its
  // driven axles.
  const sanding = c => c.sanding && c.sand > 0;
  const gripOf = (v, tr) => (sanding(v.controls) ? ADHESION.sanded : ADHESION.dry) * ADHESION_AT_SPEED(v.speed)
    * tr.driven * vehicleMass(v) * G;
  // Whether loco `v` stands at the fuel point.
  function atFuelPoint(v) {
    if (!FUEL_POINT) return false;
    const p = pointOn(v.seg, v.s), f = pointOn(FUEL_POINT.segment, FUEL_POINT.s);
    return v.speed === 0 && Math.hypot(p.x - f.x, p.y - f.y) <= FUEL_REACH;
  }
  // Litres an hour loco controls `c` burn now (CONFIG, #247): the idle
  // rate scaled by rpm with no load, up to the full-load burn at that rpm
  // (NOTCH_FUEL read at the rpm, as the power is) by the load as a share
  // of the power there. Cranking or stopped, it burns none.
  function burnRate(c, tr) {
    if (!engineBurns(c)) return 0;
    const full = tr.topBurn * notchesAt(NOTCH_FUEL, c.rpm);
    const none = tr.idleBurn * c.rpm / ENGINE_RPM[0], power = rpmPower(c.rpm);
    const share = power > 0 ? Math.min(1, c.load / power) : 0;
    return none + Math.max(0, full - none) * share;
  }
  // Burns `litres` from loco `v`'s tank, with the notice when it falls
  // low, and stops its engine when it runs dry at `at`.
  function burnFuel(v, tr, litres, at) {
    const c = v.controls, before = c.fuel;
    c.fuel = Math.max(0, c.fuel - litres);
    if (before >= FUEL_LOW * tr.tank && c.fuel < FUEL_LOW * tr.tank && c.fuel > 0) setNotice(FUEL_POINT ? `Fuel low: fuel the loco ${FUEL_POINT.where}` : "Fuel low: fuel is brought out when the tank runs dry");
    if (before > 0 && c.fuel === 0) {
      Object.assign(c, { emptyAt: at, load: 0, pull: 0, slip: false, running: false });
      setNotice(`Out of fuel: the engine stopped. Fuel comes out at ${clockText(at + FUEL_RESCUE_SECONDS)}`);
    }
  }
  // The depot brings fuel out to a loco run dry, FUEL_RESCUE_SECONDS after.
  // The player starts theirs again on the cab panel (#311); the game's
  // own locos run again at once.
  function rescueDue(v, tr, at) {
    const c = v.controls;
    if (c.emptyAt === null || at < c.emptyAt + FUEL_RESCUE_SECONDS) return;
    Object.assign(c, { fuel: tr.tank, emptyAt: null });
    if (v.id === PLAYER_LOCO) setNotice("Fuel brought out: start the engine on the Engine panel");
    else Object.assign(c, { running: true, rpm: ENGINE_RPM[0], rpmRate: 0, fuelPressure: 1, oil: 1, reservoir: 1 });
  }
  // Fills loco `v`'s tank, and its sand box, at the fuel point for `dt`.
  function fillAt(v, tr, dt) {
    const c = v.controls;
    c.fuel = Math.min(tr.tank, c.fuel + FUEL_FILL_RATE * dt);
    if (tr.tank - c.fuel < 0.01) c.fuel = tr.tank;
    if (c.fuel > 0) c.emptyAt = null;
    c.sand = 1;
  }
  // The motors trip at full heat: power is cut until they cool. It counts
  // as rough handling on the jobs being worked (Tom, 2026-11-24).
  function checkTrip(c) {
    if (!c.tripped && c.heat >= 1) {
      Object.assign(c, { tripped: true, slip: false });
      for (const j of openJobs()) if (j.taken) j.overheats.push(Math.round(state.clock));
      setNotice("Traction motors overheated: power cut until they cool");
    } else if (c.tripped && c.heat <= MOTOR_RESET_HEAT) {
      c.tripped = false;
      setNotice("Traction motors cooled: power back");
    }
  }
  // Loco controls `c`'s engine run `dt` seconds toward `target` rpm, on
  // the governor's eased ramp (CONFIG, #239). Starting, it is cranked up
  // to the catch, and runs rough past it only once it burns.
  function stepEngine(c, target, dt) {
    if (target > 0 && c.rpm < ENGINE_ROUGH_RPM) {     // starting: cranking, then catching (#310)
      c.rpmRate = c.rpm < ENGINE_CRANK_RPM ? ENGINE_CRANK_SPINUP
        : c.rpm < ENGINE_CATCH_RPM ? (ENGINE_CATCH_RPM - ENGINE_CRANK_RPM) / ENGINE_CRANK_SECONDS
        : (ENGINE_ROUGH_RPM - ENGINE_CATCH_RPM) / ENGINE_ROUGH_SECONDS;
      c.rpm = Math.min(engineBurns(c) ? ENGINE_ROUGH_RPM : ENGINE_CATCH_RPM, c.rpm + c.rpmRate * dt);
      return;
    }
    const gap = target - c.rpm;
    const want = Math.sign(gap) * Math.min(gap > 0 ? ENGINE_RAMP_UP : ENGINE_RAMP_DOWN, Math.sqrt(2 * ENGINE_RAMP_EASE * Math.abs(gap)));
    if (c.rpmRate * want < 0) c.rpmRate = 0;    // turned back: stops at once, then eases
    c.rpmRate += Math.max(-ENGINE_RAMP_EASE * dt, Math.min(ENGINE_RAMP_EASE * dt, want - c.rpmRate));
    c.rpm = Math.max(0, c.rpm + c.rpmRate * dt);
    if (Math.abs(gap) < 0.5 && Math.abs(c.rpmRate) <= ENGINE_RAMP_EASE * dt) Object.assign(c, { rpm: target, rpmRate: 0 });
  }
  // A notch table (NOTCH_POWER, NOTCH_FUEL) read at `rpm`: between the
  // notches' rpm, and falling to nothing below idle.
  function notchesAt(table, rpm) {
    const at = engineNotchAt(rpm);
    if (at <= 0) return table[0] * Math.max(0, rpm / ENGINE_RPM[0]);
    const lo = Math.min(THROTTLE_NOTCHES - 2, Math.floor(at)), f = Math.min(1, at - lo);
    return table[lo] + (table[lo + 1] - table[lo]) * f;
  }
  // The share of full power the engine can give at `rpm`: none while it's
  // only being cranked.
  function rpmPower(rpm) { return rpm < ENGINE_CATCH_RPM ? 0 : notchesAt(NOTCH_POWER, rpm); }
  // Whether loco controls `c`'s engine burns fuel (#311): its fuel
  // pressure up and Stop not held, running or held on Start, and turning
  // at the catch or faster.
  const engineBurns = c => c.fuel > 0 && c.fuelPressure >= FUEL_PRESSURE_FIRES && !c.stopping && (c.running || c.cranking)
    && c.rpm >= ENGINE_CATCH_RPM;
  // Whether it is being cranked: Start held, not yet caught (#310, #311).
  const engineCranking = c => c.cranking && !c.running && c.battery && c.rpm < ENGINE_CATCH_RPM;
  // Whether it answers the throttle (#311): running, its engine control
  // at Run, and warm.
  const engineAnswers = c => c.running && !c.stopping && c.engineRun && c.water >= WATER_WARM_C;
  // Whether it pulls when the throttle is open: answering it, and the
  // brake air up (#338).
  const enginePulls = c => engineAnswers(c) && !airLow(c);
  // The share of firings that burn (#310): none while it doesn't burn,
  // ENGINE_CATCH_FIRING at the catch, rising to all at idle.
  const engineFiring = c => !engineBurns(c) ? 0
    : Math.min(1, ENGINE_CATCH_FIRING + (1 - ENGINE_CATCH_FIRING) * (c.rpm - ENGINE_CATCH_RPM) / (ENGINE_RPM[0] - ENGINE_CATCH_RPM));
  // A stopped engine's cooling water after `dt` seconds more (#311).
  const cooledWater = (water, dt) => WATER_COLD_C + (water - WATER_COLD_C) * Math.exp(-dt / WATER_COOL_SECONDS);
  const ENGINE_STARTING_TEXT = "Cranking: hold Start until the oil light goes out";
  // The cab panel's gauges for `dt` (#311): the fuel pump fills its
  // pressure, run from the battery or, running, the engine's own
  // generator; the oil pressure follows the rpm; the water warms while
  // it runs and cools while it stands. Held on Start, the engine holds by
  // itself once it burns and the oil light goes out; held on Stop, it
  // stops once the light comes on again; starved of fuel, it stops.
  function stepPanel(v, c, dt) {
    const feed = c.fuelPump && (c.battery || c.running) && c.fuel > 0, player = v.id === PLAYER_LOCO;
    c.fuelPressure = Math.max(0, Math.min(1, c.fuelPressure + (feed ? dt : -dt) / FUEL_PUMP_SECONDS));
    c.oil += (Math.min(1, c.rpm / ENGINE_RPM[0]) - c.oil) * Math.min(1, dt / OIL_SECONDS);
    c.water = c.running ? Math.min(WATER_RUN_C, c.water + WATER_WARM_RATE * dt) : cooledWater(c.water, dt);
    // The brake air (#338): pumped up while the engine burns, leaking while
    // it stands; the player is told as it falls low and comes back.
    const low = airLow(c);
    c.reservoir = engineBurns(c) ? Math.min(1, c.reservoir + dt / AIR_PUMP_SECONDS) : Math.max(0, c.reservoir - AIR_LEAK_RATE * dt);
    if (player && low !== airLow(c)) setNotice(low ? "Brake air up: the brakes answer the levers again"
      : "Brake air low: the brakes hold on until the engine pumps it up");
    if (!c.running && c.cranking && engineBurns(c) && c.oil >= OIL_LIGHT_SHARE) {
      c.running = true;
      if (player) setNotice("Oil light out: the engine holds. Let go of Start, then engine control to Run");
    } else if (c.running && c.stopping && c.oil < OIL_LIGHT_SHARE) {
      c.running = false;
      if (player) setNotice("Engine stopped: let go of Stop, then fuel pump off and battery off");
    } else if (c.running && c.fuelPressure < FUEL_PRESSURE_FIRES) c.running = false;
  }
  // A new shift finds the player's engine idling, warm (#311; Tom,
  // 2026-12-30): one left stopped is running when the shift changes, at
  // Run unless the throttle was left open. One run dry stays dry until
  // fuel comes. A skip over the change counts the engine stopped to the
  // skip's end (restLocos() runs first). Retunable.
  function engineForNewShift() {
    const c = playerLoco().controls;
    if (!c || c.running || c.fuel <= 0) return;
    Object.assign(c, { battery: true, fuelPump: true, engineRun: !c.throttle, running: true, cranking: false, stopping: false,
                       rpm: ENGINE_RPM[0], rpmRate: 0, fuelPressure: 1, oil: 1, water: Math.max(c.water, WATER_RUN_C), reservoir: 1 });
    setNotice("Shift change: the new shift has the engine idling");
  }
  function stepTraction(v, dt) {
    const c = v.controls, tr = tractionOf(v);
    if (!tr) return;
    stepPanel(v, c, dt);
    const answers = engineAnswers(c), notch = enginePulls(c) && !c.tripped && c.reverser ? c.throttle : 0;
    stepEngine(c, c.running && !c.stopping ? (answers ? engineNotchRpm(Math.max(1, c.throttle)) : ENGINE_RPM[0])
      : engineCranking(c) || (c.cranking && engineBurns(c)) ? ENGINE_RPM[0] : 0, dt);
    // The player is told of the start while it cranks (#310, #311),
    // without pushing aside another notice (such as the rescue's).
    if (v.id === PLAYER_LOCO) {
      const mine = !state.notice || state.notice.text === ENGINE_STARTING_TEXT;
      if (c.cranking && !c.running && c.rpm > 0 && mine) setNotice(ENGINE_STARTING_TEXT);
      // The throttle opened before the brake air is back (#338).
      if (answers && airLow(c) && c.throttle && !state.notice) setNotice("Brake air low: no power until the engine pumps it up");
    }
    const target = notch ? Math.min(NOTCH_POWER[notch - 1], rpmPower(c.rpm)) : 0;
    // The load builds or falls toward the notch's, as far as the engine
    // has run up to it; slipping, it holds. Tripped, the engine not
    // answering the throttle, or the brake air low, power is cut at once.
    if (!enginePulls(c) || c.tripped) c.load = 0;
    else if (!c.slip || target < c.load) {
      const tau = (target > c.load ? LOAD_UP_SECONDS : LOAD_DOWN_SECONDS) / 3;    // within 5 % in three time constants
      c.load += (target - c.load) * Math.min(1, dt / tau);
      if (target === 0 && c.load < 1e-4) c.load = 0;
    }
    const grip = gripOf(v, tr);
    let ask = c.reverser && c.load ? askedPull(v, tr, c.load) : 0;
    if (!c.slip && ask > grip * (1 + 1e-9)) {
      // The wheels let go: the load drops until it asks for SLIP_SHARE of
      // the grip, at this speed.
      c.slip = true;
      const want = SLIP_SHARE * grip, along = Math.abs(v.speed);
      c.load = Math.min(c.load, Math.max((want / tr.starting) ** 2, want * along / tr.power));
      ask = askedPull(v, tr, c.load);
    }
    c.pull = c.slip ? Math.min(ask, SLIP_SHARE * grip) : ask;
    if (sanding(c)) c.sand = Math.max(0, c.sand - dt / SAND_BOX_SECONDS);
    // Heat: the current share squared in, the blowers' cooling out.
    const r = c.pull / tr.continuous, b = BLOWER_IDLE + (1 - BLOWER_IDLE) * engineShare(c.rpm);
    c.heat = Math.max(0, c.heat + (r * r - b * c.heat) / MOTOR_HEAT_SECONDS * dt);
    checkTrip(c);
    burnFuel(v, tr, burnRate(c, tr) * dt / HOUR, state.clock);
    rescueDue(v, tr, state.clock);
    if (atFuelPoint(v)) fillAt(v, tr, dt);
  }
  // A skip of `dt` seconds from the clock, everything standing and the
  // throttle shut: no physics runs, so each loco's motors cool, its engine
  // idles, warming, or stands stopped, cooling (#311), and it takes fuel
  // at the fuel point, worked out at once. Its brake air low at the end
  // is told by skipTo(), after the skip's events (#359).
  function restLocos(dt) {
    for (const id in state.vehicles) {
      const v = state.vehicles[id], c = v.controls, tr = c && tractionOf(v);
      if (!tr) continue;
      Object.assign(c, { load: 0, pull: 0, slip: false });
      c.heat *= Math.exp(-BLOWER_IDLE * dt / MOTOR_HEAT_SECONDS);
      checkTrip(c);
      // Its water and brake air: warm and full for the time it runs, then
      // cooling and leaking for the rest (#311, #338).
      const rest = ran => {
        if (ran > 0) Object.assign(c, { water: Math.min(WATER_RUN_C, c.water + WATER_WARM_RATE * ran),
                                        reservoir: Math.min(1, c.reservoir + ran / AIR_PUMP_SECONDS) });
        c.water = cooledWater(c.water, dt - ran);
        c.reservoir = Math.max(0, c.reservoir - AIR_LEAK_RATE * (dt - ran));
      };
      const idle = () => Object.assign(c, { rpm: c.running ? ENGINE_RPM[0] : 0, rpmRate: 0, oil: c.running ? 1 : 0,
                                            fuelPressure: c.fuelPump && (c.battery || c.running) && c.fuel > 0 ? 1 : 0 });
      if (atFuelPoint(v)) { fillAt(v, tr, (1 - (c.running ? tr.idleBurn : 0) / HOUR / FUEL_FILL_RATE) * dt); rest(c.running ? dt : 0); idle(); continue; }
      let left = dt, at = state.clock;
      if (c.fuel > 0 && c.running) {
        const lasts = c.fuel / tr.idleBurn * HOUR, t = Math.min(left, lasts);
        burnFuel(v, tr, t >= lasts ? c.fuel : tr.idleBurn * t / HOUR, at + t);
        left -= t; at += t;
        rest(t);
      } else rest(0);
      if (left > 0 && c.emptyAt !== null && c.emptyAt + FUEL_RESCUE_SECONDS <= state.clock + dt) {
        const from = c.emptyAt + FUEL_RESCUE_SECONDS;
        rescueDue(v, tr, from);
        if (c.running) burnFuel(v, tr, tr.idleBurn * (state.clock + dt - from) / HOUR, state.clock + dt);
      }
      idle();
    }
  }

  // The forces on each vehicle of step train `r` this step, by its place
  // in the train: `pull` (+ toward the head), `hold` from brakes, and the
  // resistance to rolling (`roll`) or to getting a standing vehicle moving
  // (`start`). Curves add to both. The train brake reaches only cars with
  // their air connected and charged; a hand brake holds its car whatever
  // train it is in. In the player's train, while the loco pulls, a
  // red-labelled car's locked brake (#273) skids if it moves, bringing the
  // train to a stand (RED_SKID_SHARE), and holds it fast once it stands:
  // the loco can't move it off (#294; Tom, 2026-12-29). A hit still shoves
  // it, on a cut or on the player's train with the power off, as before.
  function vehicleForces(r) {
    const vs = r.vs, n = vs.length, reach = r.reach, loco = playerLoco(), own = r.mine;
    reachInto(vs, r.keys, reach);
    const skid = own && RED_SKID_SHARE * ADHESION.sanded * tractionOf(loco).driven * vehicleMass(loco) * G;
    let trainApplied = 0;
    for (let i = 0; i < n; i++) {
      const c = vs[i].controls;
      if (c) trainApplied = Math.max(trainApplied, c.trainApplied);
    }
    for (let i = 0; i < n; i++) {
      const v = vs[i], type = vehicleType(v), c = v.controls, weight = r.mass[i] * G;
      let pull = 0, hold = 0;
      if (c && c.pull) pull = c.reverser * v.flip * c.pull;       // toward the head, or not
      if (c) hold += c.locoApplied * LOCO_BRAKE_RATIO * weight;
      hold += trainApplied * TRAIN_BRAKE_RATIO * weight * reach[i];
      if (v.handBrake) hold += HAND_BRAKE_FORCE;
      if (own && loco.controls.pull && v.handBrake && redLabel(v.id)) hold = v.speed === 0 ? Infinity : hold + skid;
      if (state.turntable && state.turntable.vehicle === v.id) hold = Infinity;   // held on the turning bridge (#21)
      const radius = SHAPES[v.seg].radius;
      const curve = radius ? CURVE_RESISTANCE / radius * weight : 0;
      const f = r.forces[i];
      f.pull = pull; f.hold = hold;
      f.roll = DAVIS_WEIGHT_SHARE * weight + type.axles * BEARING_AXLE_DRAG[type.bearing] + curve;
      f.start = STARTING_RESISTANCE[type.bearing] * weight + curve;
    }
  }

  // The force in the coupling behind vehicle `i` of step train `r`, between
  // it (`front`) and the next (`back`): + pulling them together
  // (stretched), − pushing them apart (bunched), nothing while the gap is
  // within the free play.
  function couplerForce(r, i) {
    const gap = state.gaps[r.keys[i]], play = r.play[i];
    if (gap >= 0 && gap <= play) return 0;
    const front = r.vs[i], back = r.vs[i + 1];
    const opening = front.speed - back.speed;                     // how fast the gap grows
    const mF = r.mass[i], mB = r.mass[i + 1];
    const damping = 2 * DRAFT_GEAR_DAMPING * Math.sqrt(DRAFT_GEAR_STIFFNESS * mF * mB / (mF + mB));
    if (gap > 0) return Math.max(0, DRAFT_GEAR_STIFFNESS * (gap - play) + damping * opening);
    return Math.min(0, DRAFT_GEAR_STIFFNESS * gap + damping * opening);
  }

  // Changes a vehicle's speed, its mass `m`, by `applied` (its pull and
  // coupler forces, + toward the head) against its brakes and resistance,
  // which hold back but never more than it takes to stop. A standing
  // vehicle stays put until `applied` beats its brakes and starting
  // resistance, so a loco takes up the slack and starts a cut one car at a
  // time.
  function accelerateVehicle(v, f, applied, dt, m) {
    if (v.speed === 0) {
      if (Math.abs(applied) <= f.hold + f.start) return;
      v.speed = Math.sign(applied) * (Math.abs(applied) - f.hold - f.roll) / m * dt;
      return;
    }
    const next = v.speed + (applied - Math.sign(v.speed) * (f.hold + f.roll)) / m * dt;
    v.speed = Math.sign(next) === Math.sign(v.speed) ? next : 0;
  }

  // The nearest thing ahead of a train end within `dist` metres: another
  // train's end facing it, or the end of track. null when the way is clear.
  // An end facing it up to DRAFT_GEAR_TRAVEL behind still counts, touching:
  // a coupling parted while bunched leaves its two ends pressed that far
  // into each other. Looking ahead never pushes switches over.
  // The limit of an authority the player doesn't hold is no obstacle: a
  // train runs past it, and that is an overrun (noteLimits()).
  function findObstacle(end, dist, selfId) {
    // Every other train's two ends, head then tail: each one walk out from
    // its end vehicle's middle (as trainEnds() gives them).
    const others = [];
    for (const id in state.trains) {
      if (id === selfId) continue;
      const ids = state.trains[id].vehicles, first = state.vehicles[ids[0]], last = state.vehicles[ids[ids.length - 1]];
      const head = walk(first.seg, first.s, first.dir, vehicleType(first).length / 2);
      const tail = walk(last.seg, last.s, -last.dir, vehicleType(last).length / 2);
      head.train = tail.train = id; head.which = "head"; tail.which = "tail";
      others.push(head, tail);
    }
    let { seg, s, travel } = end, gone = 0;
    for (;;) {
      const len = segmentLength(seg), room = travel > 0 ? len - s : s;
      const reach = Math.min(room, dist - gone);
      let best = null, bestD = 0;
      for (let i = 0; i < others.length; i++) {
        const o = others[i];
        if (o.seg !== seg || o.travel !== -travel) continue;
        const d = (o.s - s) * travel;
        if (d >= -DRAFT_GEAR_TRAVEL && d <= reach + EPS && (!best || d < bestD)) { best = o; bestD = d; }
      }
      if (best) return { kind: "train", train: best.train, which: best.which, gap: gone + Math.max(0, bestD) };
      if (dist - gone <= room) return null;
      gone += room;
      const nodeId = travel > 0 ? SEGMENTS[seg].b : SEGMENTS[seg].a;
      const next = routeFrom(nodeId, seg, false);
      if (!next) return { kind: "buffer", node: nodeId, gap: gone };
      travel = SEGMENTS[next].a === nodeId ? 1 : -1;
      s = travel > 0 ? 0 : segmentLength(next);
      seg = next;
    }
  }

  // Slack felt in the player's train (#37): the force in the coupling
  // behind vehicle `i` of its step train `r` passing SLACK_FELT_FORCE,
  // bunched a hard run-in, stretched a hard run-out: a notice, and a buzz
  // of the phone.
  // One blow counts once: the coupling counts again only after its force
  // has stayed under half that for SLACK_SETTLE_SECONDS, so the rebound
  // after a hit isn't a second notice. It doesn't push aside another
  // notice, and a run-in running down the train shows once. `slackFelt`
  // holds the couplings still settling, by pair key, with the seconds they
  // have been calm: display feedback only, never saved.
  const slackFelt = {};
  function noteSlack(r, i, dt) {
    const key = r.keys[i], f = couplerForce(r, i), felt = slackFelt[key], back = r.vs[i + 1];
    if (Math.abs(f) <= SLACK_FELT_FORCE) {
      if (felt && (Math.abs(f) >= SLACK_FELT_FORCE / 2 ? (felt.calm = 0) : (felt.calm += dt)) >= SLACK_SETTLE_SECONDS) delete slackFelt[key];
      return;
    }
    if (felt) { felt.calm = 0; return; }
    slackFelt[key] = { calm: 0 };
    cue("slack", pointOn(back.seg, back.s), Math.abs(f) / SLACK_FELT_FORCE, key);
    const text = f < 0 ? "Slack ran in" : "Slack ran out";
    if (!state.notice) setNotice(text, true);
    else if (state.notice.text === text) state.notice.time = NOTICE_SECONDS;
  }

  // Moves a vehicle `d` metres (+ toward its train's head).
  function moveVehicle(v, d) {
    if (d === 0) return;
    const sense = Math.sign(d);
    const p = walk(v.seg, v.s, v.dir * sense, Math.abs(d), v);
    v.seg = p.seg; v.s = p.s; v.dir = p.travel * sense;
    trailSwitches(v, sense);
  }

  // The vehicle at end `which` ("head" or "tail") of train `t`.
  const endVehicle = (t, which) => state.vehicles[t.vehicles[which === "head" ? 0 : t.vehicles.length - 1]];
  // Which end of train `t` its end vehicle `v` is; for a train of one, the
  // end it met with, `which`.
  const endOf = (t, v, which) => t.vehicles.length === 1 ? which : t.vehicles[0] === v.id ? "head" : "tail";

  // Train X's end `xEnd` has met train Y's end `yEnd`. The two end vehicles
  // meet buffer to buffer; the rest feel it through their couplings. Speeds
  // are compared along one axis, pointing from X into Y. They never couple:
  // that is Hook up's work (hookUp()).
  function contact(X, xEnd, Y, yEnd) {
    const a = endVehicle(X, xEnd), b = endVehicle(Y, yEnd);
    const xs = xEnd === "head" ? 1 : -1, ys = yEnd === "head" ? -1 : 1;
    const uA = a.speed * xs, uB = b.speed * ys, closing = uA - uB;
    if (closing <= 0) return;                                   // already parting
    if (closing > SOUND_HIT_MIN) cue("hit", pointOn(a.seg, a.s), closing, pairKey(a.id, b.id));
    const mA = vehicleMass(a), mB = vehicleMass(b);
    const shared = (mA * uA + mB * uB) / (mA + mB);              // momentum is kept
    const damaged = closing > DAMAGE_SPEED ? [a, b].filter(v => damageCar(v.id, closing)).map(v => carName(v.id)) : [];
    if (damaged.length) setNotice(`${damaged.join(", ")} damaged at ${(closing * 3.6).toFixed(0)} km/h: ${closing > RED_LABEL_SPEED ? "red" : "blue"} label`);
    if (closing > HARD_HIT_SPEED) {
      a.speed = (shared + HARD_HIT_RESTITUTION * (shared - uA)) * xs;
      b.speed = (shared + HARD_HIT_RESTITUTION * (shared - uB)) * ys;
      if (!damaged.length) setNotice(`Hard hit at ${(closing * 3.6).toFixed(0)} km/h`);
      return;
    }
    a.speed = shared * xs;                                       // a gentle meeting: buffers touch and push
    b.speed = shared * ys;
  }

  // Joins Y onto X. X's coupling end becomes its tail and Y's its head, so
  // the joined train runs X's vehicles then Y's. The new coupling starts
  // with its buffers touching.
  function couple(X, xEnd, Y, yEnd) {
    if (xEnd === "head") reverseTrain(X);
    if (yEnd === "tail") reverseTrain(Y);
    state.gaps[pairKey(X.vehicles[X.vehicles.length - 1], Y.vehicles[0])] = 0;
    for (const id of Y.vehicles) state.vehicles[id].train = X.id;
    X.vehicles = X.vehicles.concat(Y.vehicles);
    delete state.trains[Y.id];
  }

  // Where two trains' ends meet, buffer to buffer or up to HOOK_REACH
  // apart, uncoupled: each with its pair key, the two end vehicles, their
  // trains and ends, and the gap. The player's train meets a cut from up
  // to CALL_UP_REACH, the shunter calling it up (#133). A through train is
  // never one of them.
  function meetings() {
    const out = [], seen = new Set(), own = playerLoco().train;
    for (const id in state.trains) {
      const X = state.trains[id];
      if (drivenBy(X)) continue;
      const ends = trainEnds(X);
      for (const xEnd of ["head", "tail"]) {
        const hit = findObstacle(ends[xEnd], id === own ? CALL_UP_REACH : HOOK_REACH, id);
        if (!hit || hit.kind !== "train") continue;
        const Y = state.trains[hit.train];
        if (drivenBy(Y)) continue;
        const a = endVehicle(X, xEnd), b = endVehicle(Y, hit.which), key = pairKey(a.id, b.id);
        if (seen.has(key)) continue;
        seen.add(key);
        out.push({ key, a: a.id, b: b.id, X, xEnd, Y, yEnd: hit.which, gap: hit.gap });
      }
    }
    return out;
  }

  // Whether a piece of the shunter's work of `kind` between vehicles `a`
  // and `b` waits for the train to settle (#410): null when `a` or `b`
  // moves (for an uncoupling, faster than SETTLING_SPEED; he won't go in);
  // for an uncoupling, true while any vehicle of the train still creeps,
  // since he waits for the whole train to stand; otherwise false.
  function workSettling(a, b, kind) {
    const pair = Math.max(Math.abs(state.vehicles[a].speed), Math.abs(state.vehicles[b].speed));
    if (kind !== "unhook") return pair === 0 ? false : null;
    if (pair > SETTLING_SPEED) return null;
    return trainOf(state.vehicles[a]).vehicles.some(id => state.vehicles[id].speed !== 0);
  }
  // Whether the player's throttle is open with vehicle `id` in its train.
  const throttleOpen = id => trainOf(state.vehicles[id]).id === playerLoco().train && playerLoco().controls.throttle > 0;

  // The shunter's work at couplings (#33): each piece done once its time
  // comes, or dropped, with a notice, if a vehicle moved or the coupling or
  // meeting is gone. Hooking up closes the gap and joins the two trains;
  // uncoupling parts them, and the air with them. Skipping stands
  // everything, so work falls due during a skip as in play.
  // A hook-up to the player's train first eases it onto the cut's buffers
  // at EASE_SPEED (#133), the shunter calling it up: moved as it stands,
  // its speed still 0, so it is no move and opening the throttle stops the
  // work (implementation choice). `dt` is the step's time, 0 in a skip.
  // Uncoupling waits out the train settling (#410): while any vehicle of
  // the train creeps, the shunter's time starts again, so it runs from when
  // the whole train stands; the two he goes between moving faster than
  // SETTLING_SPEED, or opening the throttle, calls him off.
  function stepWork(dt = 0) {
    for (const k in state.work) {
      const w = state.work[k], a = state.vehicles[w.a], b = state.vehicles[w.b];
      const what = w.kind === "hook" ? "Hook-up" : "Uncoupling";
      if (!a || !b) { delete state.work[k]; continue; }
      if (w.kind === "unhook" && throttleOpen(w.a)) { delete state.work[k]; setNotice(`${what} stopped: the throttle was opened`); continue; }
      const settle = workSettling(w.a, w.b, w.kind);
      if (settle === null) { delete state.work[k]; setNotice(`${what} stopped: the cars moved`); continue; }
      if (settle) { w.done = state.clock + HOOK_UP_SECONDS; continue; }
      const due = state.clock >= w.done;
      if (w.kind === "unhook") { if (due) { delete state.work[k]; splitBehind(w.a, w.b); cue("uncouple", pointOn(a.seg, a.s), 1, k); } continue; }
      const m = meetings().find(m => m.key === k);
      if (!m) { delete state.work[k]; setNotice(`${what} stopped: the cars are apart`); continue; }
      // The player's train eases up; between two cuts, the screw draws
      // them together at the end, until the buffers meet.
      const own = playerLoco().train, mover = m.X.id === own ? "X" : m.Y.id === own ? "Y" : due ? "Y" : null;
      const d = due ? m.gap : Math.min(m.gap, EASE_SPEED * dt);
      if (mover && d > 0) {
        const sense = m[mover === "X" ? "xEnd" : "yEnd"] === "head" ? 1 : -1;
        for (const id of m[mover].vehicles) moveVehicle(state.vehicles[id], sense * d);
      }
      if (!due) continue;
      delete state.work[k];
      couple(m.X, m.xEnd, m.Y, m.yEnd);
      cue("couple", pointOn(a.seg, a.s), 1, k);
    }
  }

  // Moves each vehicle of step train `r` by its own speed. The two end
  // vehicles stop short at whatever they meet, then meet it; each
  // coupling's gap changes by how far its two vehicles moved apart. A
  // train with every vehicle standing moves nothing and meets nothing:
  // only the slack felt in the player's settles.
  function advance(r, dt) {
    const t = r.t, vs = r.vs, last = vs.length - 1, moved = r.moved;
    let standing = true;
    for (let i = 0; standing && i <= last; i++) standing = vs[i].speed * dt === 0;
    if (standing) {
      if (r.mine) for (let i = 0; i < last; i++) noteSlack(r, i, dt);
      return;
    }
    let hits = null;
    for (let i = 0; i <= last; i++) {
      const v = vs[i], d = v.speed * dt;
      const lead = i === 0 && d > 0 ? "head" : i === last && d < 0 ? "tail" : null;
      const hit = lead && findObstacle(walk(v.seg, v.s, lead === "head" ? v.dir : -v.dir, vehicleType(v).length / 2), Math.abs(d), t.id);
      moved[i] = hit ? Math.sign(d) * hit.gap : d;
      r.travel[i] += Math.abs(moved[i]);
      moveVehicle(v, moved[i]);
      if (hit) (hits || (hits = [])).push({ v, lead, hit, other: hit.kind === "train" && endVehicle(state.trains[hit.train], hit.which) });
    }
    for (let i = 0; i < last; i++) {
      state.gaps[r.keys[i]] += moved[i] - moved[i + 1];
      if (r.mine) noteSlack(r, i, dt);
    }
    if (!hits) return;
    for (const { v, lead, hit, other } of hits) {
      if (hit.kind === "buffer") {
        // A buffer stop: the vehicle stops against it, and a car meeting it
        // faster than DAMAGE_SPEED is damaged as in any hit (#134). A
        // through train leaves the map at its edge (stepThrough). The
        // player's train is stopped short of it by the board's brakes
        // (noteBoards()); a cut rolling free, or a train shoved past the
        // board without its air, still stops at the edge, with no damage
        // and the notice once, not every step it is pushed (#268).
        // The turntable's pit wall, at the bridge's far end or the spur's end
        // while it turns (#21), stops a vehicle as a buffer does.
        const into = Math.abs(v.speed), kmh = (into * 3.6).toFixed(0);
        const stop = TURNTABLE && [SEGMENTS[TURNTABLE.bridge].a, SEGMENTS[TURNTABLE.bridge].b].includes(hit.node) ? "the turntable pit" : "the buffers";
        if (!MAP_EDGES.includes(hit.node) && into > SOUND_HIT_MIN) cue("hit", NODES[hit.node], into, `${v.id}|${hit.node}`);
        if (MAP_EDGES.includes(hit.node)) { if (!drivenBy(trainOf(v)) && !(state.notice && state.notice.text === EDGE_TEXT)) setNotice(EDGE_TEXT); }
        else if (into > DAMAGE_SPEED && damageCar(v.id, into)) setNotice(`${carName(v.id)} damaged on ${stop} at ${kmh} km/h: ${labelOf(v.id)} label`);
        else if (into > HARD_HIT_SPEED) setNotice(`Hit ${stop} at ${kmh} km/h`);
        v.speed = 0;
        continue;
      }
      // An earlier meeting this substep may have joined or turned the trains.
      // A through train is never coupled to: meeting one stops the
      // vehicle as a buffer would.
      const X = trainOf(v), Y = trainOf(other);
      if (X !== Y && (drivenBy(X) || drivenBy(Y))) { v.speed = 0; continue; }
      if (X !== Y) contact(X, endOf(X, v, lead), Y, endOf(Y, other, hit.which));
    }
  }

  // A vehicle that hasn't moved at all in a whole step (its step train's
  // `travel`) stands, whatever speed the last meeting left it (#131): a
  // cut pressed against a braked loco by its own bunched buffers meets it
  // again every substep, and each meeting hands both a sliver of speed
  // that the brakes take off again the next, so neither ever moves but
  // neither reads 0. A train the game drives keeps the speed it is driven
  // at.
  function settleStanding(trains) {
    for (const r of trains) {
      if (r.run) continue;
      for (let i = 0; i < r.vs.length; i++) if (r.vs[i].speed && !r.travel[i]) r.vs[i].speed = 0;
    }
  }

  // A car in the player's train moving with its hand brake on is being
  // dragged (#134): a notice names it, or counts them past DRAG_NAMES_MAX
  // (#277), kept up while it lasts, unless another notice is showing. A
  // standing red-labelled car holding the train while the loco pulls says
  // so instead (#294): it has to be uncoupled. Only with the throttle open:
  // shut off, the pull takes a few seconds to die away, and the notice
  // would tell the player to do what they've done (#410).
  function noteDraggedBrakes(own) {
    const loco = playerLoco(), c = loco.controls;
    const held = c.throttle && c.pull && c.reverser && own.ids.find((id, i) => redLabel(id) && own.vs[i].speed === 0);
    if (held) {
      const text = `Held by ${carName(held)}, red label until ${clockText(state.cars[held].badOrder.fixAt)}: shut off and uncouple`;
      if (!state.notice || state.notice.text === text) setNotice(text);
      return;
    }
    const names = [];
    for (const v of own.vs) if (v.handBrake && Math.abs(v.speed) > HAND_BRAKE_DRAG_SPEED) names.push(carName(v.id));
    if (!names.length) return;
    const text = names.length > DRAG_NAMES_MAX ? `Dragging ${names.length} cars: hand brakes on`
      : `Dragging ${names.join(", ")}: hand brake${names.length > 1 ? "s" : ""} on`;
    if (!state.notice || state.notice.text === text) setNotice(text);
  }

  // Passing the limit of authority (#261; Tom, 2026-12-28). The player's
  // train isn't stopped where a running track under an authority the
  // player doesn't hold begins: it runs on as its physics takes it, and
  // going onto that track is an overrun, not a hit (hits are for buffers,
  // cars and switches). It is shown and logged: a notice naming the
  // authority, with a buzz; a line on the browser console with where and
  // how fast; and a line on the jobs being worked (`limitsPassed`). It
  // counts once each time the train goes on: again only after the whole
  // train has been off that authority's track, or the player has held it.
  // `limitsOn` holds the authorities not held that the train stood on at
  // the last step, for the state `limitsOf`; a yard loaded or begun again
  // is taken as it stands, with no overrun. Never saved. `own` is the
  // player's step train and `ends` its vehicles' ends (vehicleEnds()),
  // head first, which noteBoards() reads too.
  let limitsOn = new Set(), limitsOf = null;
  function noteLimits(own, ends) {
    const loco = playerLoco(), on = new Set();
    for (let i = 0; i < ends.length; i++) {
      const v = own.vs[i], e = ends[i];
      for (const p of [v, e.head, e.tail]) { const a = AUTHORITY_OF[p.seg]; if (a && !state.authority[a].held) on.add(a); }
    }
    const passed = limitsOf === state ? [...on].filter(a => !limitsOn.has(a)) : [];
    limitsOn = on; limitsOf = state;
    for (const a of passed) {
      const name = AUTHORITIES[a].name, kmh = (Math.abs(loco.speed) * 3.6).toFixed(1);
      console.info(`Limit passed: the ${name} on day ${dayOf(state.clock)} at ${clockText(state.clock)}:${pad2(Math.floor(state.clock % 60))}, ` +
        `the player's train at ${kmh} km/h, without the ${name}'s authority`);
      for (const j of openJobs()) if (j.taken) j.limitsPassed.push({ authority: a, at: Math.round(state.clock) });
      setNotice(`Passed the ${name} limit without authority`, true);
    }
  }

  // The shunting-limit boards (#268; Tom, 2026-12-28). The map's edge is
  // no buffer: the line runs on beyond it. A board stands
  // EDGE_BOARD_DISTANCE in from each edge (EDGE_BOARDS), and the player's
  // train passing it is an overrun, as at a limit of authority
  // (noteLimits()): a notice with a buzz, a line on the browser console
  // with where and how fast, and a line on the jobs being worked
  // (`limitsPassed`, with the edge). It counts once each time the train
  // goes past: again only after the whole train has been back inside the
  // board. While any of the train stands past it, running or pulling
  // toward the edge, the brakes go on by themselves: power off, both
  // brakes full, as Emergency does (implementation choice, retunable), so
  // the train stops over a real distance before the edge. Backing away is
  // free; opening the throttle toward the edge again puts them back on,
  // with a notice once. `boardsPast` holds the edges whose boards the
  // train stood past at the last step, for the state `boardsOf`, as
  // `limitsOn` does. Never saved.
  const EDGE_TEXT = "The line runs on beyond the map", BOARD_AGAIN_TEXT = "Past the shunting limit: set back inside it";
  let boardsPast = new Set(), boardsOf = null;
  function noteBoards(ends) {
    const loco = playerLoco(), c = loco.controls, past = new Map();
    for (const e of ends) {
      for (const [end, side] of [[e.head, 1], [e.tail, -1]]) {
        const b = pastBoard(end.seg, end.s);
        // The train's sense (+ toward its head) that heads for the edge.
        if (b) past.set(b.edge, end.travel === b.travel ? side : -side);
      }
    }
    const passed = boardsOf === state ? [...past.keys()].filter(edge => !boardsPast.has(edge)) : [];
    boardsPast = new Set(past.keys()); boardsOf = state;
    for (const edge of passed) {
      const kmh = (Math.abs(loco.speed) * 3.6).toFixed(1), where = PLACE_OF[EDGE_BOARDS[edge].seg] || "the line";
      console.info(`Shunting limit passed: on ${where}, toward the map's edge (${edge}), on day ${dayOf(state.clock)} at ` +
        `${clockText(state.clock)}:${pad2(Math.floor(state.clock % 60))}, the player's train at ${kmh} km/h`);
      for (const j of openJobs()) if (j.taken) j.limitsPassed.push({ edge, at: Math.round(state.clock) });
      setNotice("Passed the shunting limit: the brakes went on", true);
    }
    for (const toward of past.values()) {
      const running = Math.sign(loco.speed) === toward, pulling = c.throttle > 0 && c.reverser * loco.flip === toward;
      if (!running && !pulling) continue;
      const again = !passed.length && !(c.emergency && c.locoBrake === LOCO_BRAKE_NOTCHES && c.trainBrake === TRAIN_BRAKE_NOTCHES);
      Object.assign(c, { throttle: 0, locoBrake: LOCO_BRAKE_NOTCHES, trainBrake: TRAIN_BRAKE_NOTCHES, emergency: true, slip: false });
      if (again && !(state.notice && state.notice.text === BOARD_AGAIN_TEXT)) setNotice(BOARD_AGAIN_TEXT);
    }
  }

  // One substep of the step's trains: coupler forces, then speeds, then
  // moves. No train is made, joined or parted inside a step's substeps
  // (meetings never couple: contact()), so the step's list holds for all
  // of them.
  function substep(trains, dt) {
    for (const r of trains) {
      const vs = r.vs, n = vs.length, applied = r.applied, forces = r.forces;
      if (r.run) { for (let i = 0; i < n; i++) vs[i].speed = r.run.speed; continue; }   // the game drives it
      for (let i = 0; i < n; i++) applied[i] = forces[i].pull;
      for (let i = 0; i + 1 < n; i++) {
        const tension = couplerForce(r, i);
        applied[i] -= tension;
        applied[i + 1] += tension;
      }
      for (let i = 0; i < n; i++) accelerateVehicle(vs[i], forces[i], applied[i], dt, r.mass[i]);
    }
    for (const r of trains) advance(r, dt);
  }

  // The turntable's turn done (#21): the loco on the bridge stands turned
  // end for end, at the same distance from the pit's middle, its cab the
  // other way round; the bridge lines up with the spur again.
  function stepTurntable() {
    if (!state.turntable || state.clock < state.turntable.done) return;
    const v = state.vehicles[state.turntable.vehicle];
    state.turntable = null;
    if (!v) return;
    v.s = segmentLength(v.seg) - v.s;
    v.dir = -v.dir;
    setNotice("Turned: the loco faces the other way");
  }

  function step(dt) {
    state.clock += dt;
    for (const id in state.vehicles) if (state.vehicles[id].controls) {
      stepBrakes(state.vehicles[id].controls, dt);
      stepTraction(state.vehicles[id], dt);
    }
    const trains = trainsForStep();
    for (const r of trains) stepAir(r, dt);
    for (const r of trains) if (!r.run) vehicleForces(r);       // a train the game drives feels none
    for (let i = 0; i < SLACK_SUBSTEPS; i++) substep(trains, dt / SLACK_SUBSTEPS);
    settleStanding(trains);
    const own = stepTrainOf.get(playerLoco().train), ends = own.vs.map(v => vehicleEnds(v));
    noteDraggedBrakes(own);
    noteLimits(own, ends);
    noteBoards(ends);
    stepWork(dt);
    stepTurntable();
    countMoves();
    stepThrough(dt);
    stepRoad(dt);
    runEvents();
    if (state.notice && (state.notice.time -= dt) <= 0) state.notice = null;
  }

  // The shift the clock `at` falls in: when it began and when it ends.
  function shiftAt(at) {
    const len = SHIFT_HOURS * HOUR;
    const start = START_CLOCK + Math.floor((at - START_CLOCK) / len) * len;
    return { start, end: start + len };
  }
  // The events ahead of the clock, soonest first, up to and including the
  // end of this shift: jobs falling due, road trains arriving and leaving
  // (a departure with its build job), a road train at the east end offered or its
  // loco off shed (#78), through trains offered, an industry's work done,
  // the loco full at the fuel point or fuel brought out to it, its engine
  // warm (#311), and the shift change, when the next jobs open.
  function eventsAhead() {
    const end = shiftAt(state.clock).end, out = [];
    const train = (at, tt, run, kind = "train") => {
      const j = state.jobs.find(j => j.run === run);
      if (at > state.clock && at <= end) out.push({ at, kind, tt, job: j && !j.result ? j.id : null });
    };
    for (const j of state.jobs) if (!j.result && j.kind !== "build" && j.due > state.clock && j.due <= end) out.push({ at: j.due, kind: "due", job: j.id });
    for (const r of runsBetween(state.timetableAt, end)) if (!timetableEntry(r.tt).east) train(r.at, r.tt, r.id);
    // Those at the east end: those still to start, by when they start and their time;
    // those started, by when an arrival accepted is in or a departure leaves.
    for (const r of runsBetween(state.roadAt, end + ROAD_LEAD)) {
      const tt = timetableEntry(r.tt);
      if (!tt.east) continue;
      train(roadStartAt(tt, r.at), r.tt, r.id, tt.arrives ? "offer" : "loco");
      train(r.at, r.tt, r.id);
    }
    for (const r of state.road) {
      const at = r.kind === "arrival" ? (r.status === "accepted" ? r.enters + inTime(r) : null) : r.at;
      if (at !== null) train(at, r.tt, r.id);
    }
    for (const r of runsBetween(Math.max(state.throughAt, state.clock + 1) + OFFER_LEAD_SECONDS, end + OFFER_LEAD_SECONDS, THROUGH_TIMETABLE))
      out.push({ at: r.at - OFFER_LEAD_SECONDS, kind: "offer", through: r.tt });
    for (const ind in INDUSTRIES) {
      const r = state.industries[ind].readyAt;
      if (r !== null && r > state.clock && r < end) out.push({ at: r, kind: "industry", industry: ind });
    }
    // A loco taking fuel is full, or one run dry gets fuel brought out.
    for (const id in state.vehicles) {
      const v = state.vehicles[id], tr = v.controls && tractionOf(v);
      if (!tr) continue;
      const c = v.controls, full = atFuelPoint(v) && tr.tank - c.fuel >= 0.01
        ? state.clock + (tr.tank - c.fuel) / (FUEL_FILL_RATE - tr.idleBurn / HOUR) : null;
      if (full !== null && full < end) out.push({ at: full, kind: "fuelled" });
      else if (c.emptyAt !== null && c.emptyAt + FUEL_RESCUE_SECONDS < end) out.push({ at: c.emptyAt + FUEL_RESCUE_SECONDS, kind: "fuel" });
    }
    // The player's engine warm enough to notch up (#311), on the next
    // whole second: the same from step to step, as skipTo() asks.
    const pc = playerLoco().controls;
    if (pc.running && pc.water < WATER_WARM_C) {
      const at = Math.ceil(state.clock + (WATER_WARM_C - pc.water) / WATER_WARM_RATE + 1e-6);
      if (at < end) out.push({ at, kind: "warm" });
    }
    if (state.turntable && state.turntable.done < end) out.push({ at: state.turntable.done, kind: "turned" });
    // A red-labelled car fixed where it stands (#273).
    for (const id in state.cars) {
      const b = state.cars[id].badOrder;
      if (b && b.label === "red" && b.fixAt > state.clock && b.fixAt < end) out.push({ at: b.fixAt, kind: "fixed", car: id });
    }
    out.push({ at: end, kind: "shift" });
    return out.sort((a, b) => a.at - b.at);
  }
  // The first SKIP_MARK_SECONDS mark after the clock.
  const nextMark = () => (Math.floor(state.clock / SKIP_MARK_SECONDS) + 1) * SKIP_MARK_SECONDS;

  // Whether any vehicle stands over a node.
  function nodeOccupied(nodeId) {
    for (const id in state.vehicles) {
      const nodes = [];
      vehicleEnds(state.vehicles[id], nodes);
      if (nodes.includes(nodeId)) return true;
    }
    return false;
  }

