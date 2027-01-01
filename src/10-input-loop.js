  // ==================================================
  // INPUT / LOOP
  // ==================================================
  // Pause holds the simulation step and every player action; zoom, follow
  // and pan still work, so the yard can be looked over while it is held.
  // A restored yard opens paused, so it waits for the player; retunable.
  let paused = restored;
  const togglePause = () => { paused = !paused; };
  const unlessPaused = fn => (...args) => { if (!paused) fn(...args); };
  // Leaving the page (another app, a call, a locked screen) pauses it, so
  // the game waits for the player to resume; retunable. It saves too: a
  // phone may drop the page while it is away.
  document.addEventListener("visibilitychange", () => { if (document.hidden) { paused = true; saveYard(true); } });
  window.addEventListener("pagehide", () => saveYard(true));

  // The HUD's writes (#393). An element is written only when what it is
  // given changes, the last value written kept beside it here, so a frame
  // in which the HUD shows the same writes nothing to the page and leaves
  // the browser no style to work out again and nothing to lay out. What
  // is written through these is written through these alone: the value
  // kept, not the page, says what the element holds.
  const hudWritten = new WeakMap();
  function hudChanged(el, what, value) {
    let w = hudWritten.get(el);
    if (!w) hudWritten.set(el, w = {});
    if (w[what] === value) return false;
    w[what] = value;
    return true;
  }
  const setText = (el, t) => { if (hudChanged(el, "text", t)) el.textContent = t; };
  const setHtml = (el, html) => { if (hudChanged(el, "html", html)) el.innerHTML = html; };
  const setClass = (el, name, on) => { if (hudChanged(el, `.${name}`, !!on)) el.classList.toggle(name, !!on); };
  const setStyle = (el, prop, value) => { if (hudChanged(el, prop, value)) el.style[prop] = value; };
  // The HUD's words are worked out only on a frame where they are due
  // (HUD_REFRESH_SECONDS): `hudDue`, set by the loop for each frame, from
  // the time since they last were, a press, tap or key since (`hudStale`),
  // or the screen's size changing. Outside the loop's frames it stays set,
  // so anything drawn from elsewhere (the benchmark, a card placed to be
  // measured) works everything out, as every frame once did.
  let hudDue = true, hudStale = true, hudAt = -Infinity, hudSize = "";
  for (const type of ["pointerdown", "pointerup", "pointercancel", "click", "keydown", "keyup"])
    window.addEventListener(type, () => { hudStale = true; }, true);

  // Keyboard: +/− zoom, M the Map, P pause, Q/A reverser, W/S or ↑/↓ throttle, R/F loco brake,
  // E/D train brake, Space emergency, X release, Z (held) sand.
  const KEYS = {
    q: () => moveReverser(1), a: () => moveReverser(-1),
    w: () => moveThrottle(1), ArrowUp: () => moveThrottle(1),
    s: () => moveThrottle(-1), ArrowDown: () => moveThrottle(-1),
    r: () => moveLocoBrake(1), f: () => moveLocoBrake(-1),
    e: () => moveTrainBrake(1), d: () => moveTrainBrake(-1),
    " ": emergency, x: release,
  };
  window.addEventListener("keydown", e => {
    if (e.repeat) return;
    if (VIEW_KEYS[e.key]) VIEW_KEYS[e.key]();
    else if (KEYS[e.key]) unlessPaused(KEYS[e.key])();
    else if (e.key === "z") unlessPaused(setSand)(true);
    else return;
    e.preventDefault();
  });
  window.addEventListener("keyup", e => { if (e.key === "z") setSand(false); });

  // pointerdown rather than click: it answers at once on touch screens.
  const onPress = (id, fn) => document.getElementById(id).addEventListener("pointerdown", e => {
    e.preventDefault(); unlessPaused(fn)();
  });
  onPress("revUp", () => moveReverser(1));
  onPress("revDown", () => moveReverser(-1));
  onPress("thrUp", () => moveThrottle(1));
  onPress("thrDown", () => moveThrottle(-1));
  onPress("lbUp", () => moveLocoBrake(1));
  onPress("lbDown", () => moveLocoBrake(-1));
  onPress("tbUp", () => moveTrainBrake(1));
  onPress("tbDown", () => moveTrainBrake(-1));
  onPress("releaseBtn", release);
  onPress("emergBtn", emergency);
  // Sand goes on while the button is held, and off when it's let go, even
  // paused, so it never sticks on.
  onPress("sandBtn", () => setSand(true));
  for (const ev of ["pointerup", "pointercancel", "pointerleave"]) document.getElementById("sandBtn").addEventListener(ev, () => setSand(false));

  // Zoom steps through ZOOM_LEVELS, then out past the widest into the
  // Map's steps; in from the Map's first step is play again.
  function zoomBy(delta) {
    if (camera.map) setMap(camera.map - delta);
    else if (delta < 0 && camera.zoom === 0) setMap(1);
    else camera.zoom = clampNotch(camera.zoom + delta, 0, ZOOM_LEVELS.length - 1);
  }
  // Opening the Map closes the menus and the card: nothing on it is worked.
  function setMap(step) {
    camera.map = clampNotch(step, 0, MAP_STEPS);
    if (camera.map) { menuFor = null; switchMenu = null; cardFor = null; askFor = null; }
  }
  const onViewPress = (id, fn) => document.getElementById(id).addEventListener("pointerdown", e => {
    e.preventDefault(); fn();
  });
  onViewPress("zoomIn", () => zoomBy(1));
  onViewPress("zoomOut", () => zoomBy(-1));
  onViewPress("followBtn", () => { camera.map = 0; camera.follow = true; });
  onViewPress("mapBtn", () => setMap(camera.map ? 0 : 1));
  onViewPress("pauseBtn", togglePause);
  // New yard opens the yard chooser (#22), on the sheet. A click, not a
  // press, so the sheet doesn't open under a finger still down.
  document.getElementById("newYardBtn").addEventListener("click", () => {
    sheet = sheet && sheet.yards ? null : { yards: true }; menuFor = null; switchMenu = null; cardFor = null; closeSkipMenu();
  });
  const VIEW_KEYS = { "+": () => zoomBy(1), "=": () => zoomBy(1), "-": () => zoomBy(-1), p: togglePause,
                      m: () => setMap(camera.map ? 0 : 1) };

  // A press on the yard that moves more than DRAG_START_PX pans it; one that
  // doesn't is a tap, acted on when it lifts. A second finger down turns
  // the press into a twist (#96): in play, the view turns with the line
  // between the two fingers, about the middle of the screen, once it has
  // turned TWIST_START; lifted within TWIST_SNAP of the automatic turn, it
  // snaps back to it. Neither finger then pans or taps until both lift.
  let press = null, twist = null;
  const fingers = {};
  const fingerAngle = () => { const [a, b] = Object.values(fingers); return Math.atan2(b.y - a.y, b.x - a.x); };
  canvas.addEventListener("pointerdown", e => {
    canvas.setPointerCapture(e.pointerId);
    fingers[e.pointerId] = { x: e.clientX, y: e.clientY };
    const n = Object.keys(fingers).length;
    if (n === 1 && !twist) press = { id: e.pointerId, x: e.clientX, y: e.clientY, dragging: false, cx: view.cx, cy: view.cy, view };
    else if (n === 2) { press = null; twist = { from: fingerAngle(), start: camera.twist, turning: false }; }
  });
  canvas.addEventListener("pointermove", e => {
    if (fingers[e.pointerId]) fingers[e.pointerId] = { x: e.clientX, y: e.clientY };
    if (twist) {
      if (camera.map || Object.keys(fingers).length !== 2) return;   // the Map stays north up
      const turn = Math.atan2(Math.sin(fingerAngle() - twist.from), Math.cos(fingerAngle() - twist.from));
      if (!twist.turning) {
        if (Math.abs(turn) < TWIST_START) return;
        twist.turning = true; twist.from = fingerAngle();   // turns from here, without a jump
        return;
      }
      camera.twist = twist.start + turn;
      return;
    }
    if (!press || e.pointerId !== press.id) return;
    const dx = e.clientX - press.x, dy = e.clientY - press.y;
    if (!press.dragging && Math.hypot(dx, dy) < DRAG_START_PX) return;
    press.dragging = true;
    if (camera.map) return;   // the Map stays put
    camera.follow = false;
    // The spot first pressed stays under the finger: screen motion back
    // into world metres through the view as it was then, turn and all.
    const a = press.view.toWorld(press.x, press.y), b = press.view.toWorld(e.clientX, e.clientY);
    camera.cx = press.cx - (b.x - a.x);
    camera.cy = press.cy - (b.y - a.y);
  });
  function lift(e) {
    delete fingers[e.pointerId];
    // A third finger down, then one of the twisting two up: the twist goes
    // on from the two left, without a jump.
    if (twist && Object.keys(fingers).length === 2) { twist.from = fingerAngle(); twist.start = camera.twist; }
    if (twist && !Object.keys(fingers).length) {
      const off = Math.atan2(Math.sin(camera.twist), Math.cos(camera.twist));
      camera.twist = Math.abs(off) < TWIST_SNAP ? 0 : off;
      twist = null;
    }
  }
  canvas.addEventListener("pointercancel", e => { lift(e); press = null; });
  canvas.addEventListener("pointerup", e => {
    lift(e);
    if (!press || e.pointerId !== press.id) return;
    const tapped = !press.dragging;
    press = null;
    if (tapped) tap(e);
  });

  // On the Map, a tap on steps 1 and 2 goes back to play looking at that
  // spot, and on step 3 steps in to the yard.
  // In play, a tap acts on the nearest thing within TAP_RADIUS_PX on screen: a
  // switch (throws it, or, padlocked, opens the menu to ask for the main),
  // a coupling or buffers meeting (opens its menu), the turntable's middle
  // (turns the loco on it, #21) or a car's middle (opens its card). Any tap
  // closes an open menu or card. Opening a card only shows, so it works
  // while paused. A through train's couplings aren't the player's.
  // When the nearest is a switch and another is in reach, not more than
  // SWITCH_MENU_SLACK_PX farther, the tap is unsure: it opens the switch
  // menu instead (#23). Couplings and cars keep nearest-wins.
  function tap(e) {
    const r = canvas.getBoundingClientRect();
    const tx = e.clientX - r.left, ty = e.clientY - r.top;
    if (camera.map) {
      sheet = null;
      if (skipOpen) closeSkipMenu();
      if (camera.map === 3) setMap(1);
      else { const p = view.toWorld(tx, ty); Object.assign(camera, { map: 0, follow: false, cx: p.x, cy: p.y }); }
      return;
    }
    // The north arrow puts a twisted view back to the automatic turn (#96).
    if (Math.hypot(tx - (screenW - NORTH_ARROW.right), ty - NORTH_ARROW.top) < NORTH_TAP_PX) {
      menuFor = null; switchMenu = null; cardFor = null; sheet = null; askFor = null;
      if (skipOpen) closeSkipMenu();
      camera.twist = 0;
      return;
    }
    let best = null, bestD = TAP_RADIUS_PX, bestShows = false, bestSwitch = false;
    const consider = (x, y, act, shows = false, isSwitch = false) => {
      const c = view.toScreen(x, y), d = Math.hypot(c.x - tx, c.y - ty);
      if (d < bestD) { best = act; bestD = d; bestShows = shows; bestSwitch = isSwitch; }
      return d;
    };
    const reach = [];
    for (const id in SWITCHES) {
      const d = consider(NODES[id].x, NODES[id].y, () => tapSwitch(id), false, true);
      if (d < TAP_RADIUS_PX) reach.push({ id, d });
    }
    for (const c of couplings()) if (!state.vehicles[c.vehicle].run) consider(c.at.x, c.at.y, () => { menuFor = c.key; });
    if (TURNTABLE) { const m = turntableMiddle(); consider(m.x, m.y, turnTable); }   // turns a loco on it (#21)
    for (const id in state.vehicles) {
      const v = state.vehicles[id];
      if (!v.controls) { const p = pointOn(v.seg, v.s); consider(p.x, p.y, () => { cardFor = id; }, true); }
    }
    if (bestSwitch) {
      const unsure = reach.filter(o => o.d <= bestD + SWITCH_MENU_SLACK_PX);
      if (unsure.length > 1) { const at = view.toWorld(tx, ty); best = () => openSwitchMenu(unsure.map(o => o.id), at); }
    }
    menuFor = null; switchMenu = null; cardFor = null; sheet = null; askFor = null; engineOpen = false;
    if (skipOpen) closeSkipMenu();
    if (best) (bestShows ? best : unlessPaused(best))();
  }
  // A switch tapped, or chosen from the switch menu: thrown, its name
  // flashing beside it; or, padlocked for the main (or the branch), the
  // menu to ask for it.
  function tapSwitch(id) {
    const a = SWITCH_AUTHORITY[id];
    if (a && !state.authority[a].held && !runLock(id)) askFor = id;
    else if (throwSwitch(id)) flashSwitch(id);
  }

  // The switch menu (#23): over the spot tapped (`switchMenu.at`, in world
  // metres), a button per switch in reach, each its diagram and name, until
  // a button or another tap closes it. The buttons stand as their switches
  // do on screen: in a column top to bottom when the switches lie more up
  // and down the screen than across (as along a portrait yard), else in a
  // row left to right; the column opens beside the spot, the row above it.
  // A row too wide for the screen stands as a column instead. A padlocked
  // switch's button shows the padlock its target does. The menu is built
  // again when what it shows changes while it is open: the screen turned,
  // or a switch listed set (a train trailing through it, the station
  // putting it back) or padlocked differently, so a button always throws
  // as it shows.
  const switchMenuEl = document.getElementById("switchMenu");
  let switchMenu = null;
  const LOCK_SVG = `<svg width="10" height="12" viewBox="0 0 10 12" aria-label="padlocked"><path d="M2.5 5.5V4a2.5 2.5 0 0 1 5 0v1.5" ` +
    `stroke="${PALETTE.light}" stroke-width="1.6" fill="none"/><rect x="1" y="5.5" width="8" height="6" rx="1" fill="${PALETTE.light}"/></svg>`;
  function openSwitchMenu(ids, at, column = null) {
    const p = Object.fromEntries(ids.map(id => [id, view.toScreen(NODES[id].x, NODES[id].y)]));
    const span = axis => Math.max(...ids.map(id => p[id][axis])) - Math.min(...ids.map(id => p[id][axis]));
    if (column === null) column = span("y") > span("x");
    const axis = column ? "y" : "x";
    ids = [...ids].sort((a, b) => p[a][axis] - p[b][axis]);
    switchMenu = { ids, at, column, shown: switchMenuShown(ids) };
    switchMenuEl.innerHTML = ids.map(id => `<button data-sw="${id}">${switchDiagram(id, 40)}<span>${id}</span>${padlocked(id) ? LOCK_SVG : ""}</button>`).join("");
    switchMenuEl.classList.toggle("column", column);
  }
  const switchMenuShown = ids => `${view.angle}|${ids.map(id => `${state.switches[id].set}:${padlocked(id)}`).join("|")}`;
  function placeSwitchMenu() {
    setClass(switchMenuEl, "open", !!switchMenu);
    if (!switchMenu) return;
    if (switchMenuShown(switchMenu.ids) !== switchMenu.shown) openSwitchMenu(switchMenu.ids, switchMenu.at);
    if (!switchMenu.column && switchMenuEl.offsetWidth > screenW - 60) openSwitchMenu(switchMenu.ids, switchMenu.at, true);
    const p = view.toScreen(switchMenu.at.x, switchMenu.at.y), w = switchMenuEl.offsetWidth, h = switchMenuEl.offsetHeight;
    const clamp = (v, lo, hi) => Math.max(lo, Math.min(hi, v));
    // Clear of the zoom buttons on the left and the clock, Skip, the north
    // arrow and any chip open under them at the top; beside the spot, or
    // above it (below near the top), so the switches stay in sight.
    const top = clearTop();
    let x, y;
    if (switchMenu.column) { x = p.x + 40 + w <= screenW - 8 ? p.x + 40 : p.x - 40 - w; y = p.y - h / 2; }
    else { x = p.x - w / 2; y = p.y - 40 - h >= top ? p.y - 40 - h : p.y + 40; }
    setStyle(switchMenuEl, "left", `${clamp(x, 52, screenW - w - 8)}px`);
    setStyle(switchMenuEl, "top", `${clamp(y, top, screenH - h - 8)}px`);
  }
  switchMenuEl.addEventListener("pointerdown", e => {
    e.preventDefault(); e.stopPropagation();
    const b = e.target.closest("button");
    if (b) { unlessPaused(tapSwitch)(b.dataset.sw); switchMenu = null; }
  });

  // Asking for the main (#57), or the branch (#143): the menu over the
  // padlocked switch `askFor` tapped, for the authority it goes with, a
  // button per time the player may ask for, until a button or another tap
  // closes it.
  const mainMenu = document.getElementById("mainMenu"), mainMenuLabel = mainMenu.querySelector("span");
  for (const m of AUTHORITY_MINUTES) mainMenu.insertAdjacentHTML("beforeend", `<button data-min="${m}">${m} min</button>`);
  let askFor = null;
  function placeMainMenu() {
    if (askFor && state.authority[SWITCH_AUTHORITY[askFor]].held) askFor = null;
    setClass(mainMenu, "open", !!askFor);
    if (!askFor) return;
    setText(mainMenuLabel, `Ask for the ${AUTHORITIES[SWITCH_AUTHORITY[askFor]].name}`);
    const p = view.toScreen(NODES[askFor].x, NODES[askFor].y);
    setStyle(mainMenu, "left", `${Math.max(170, Math.min(screenW - 170, p.x))}px`);
    setStyle(mainMenu, "top", `${p.y}px`);
    setStyle(mainMenu, "transform", `translate(-50%, ${p.y < 120 ? "40%" : "-140%"})`);
  }
  mainMenu.addEventListener("pointerdown", e => {
    e.preventDefault(); e.stopPropagation();
    const b = e.target.closest("button");
    if (b) { unlessPaused(askForAuthority)(SWITCH_AUTHORITY[askFor], Number(b.dataset.min)); askFor = null; }
  });
  // The main-line chip: holding the main or the branch (#143), until when
  // and Report clear (a train offered meanwhile calls the player off);
  // otherwise a Retiro road train under way (#78), or the through train
  // offered, held, standing at the station or passing. Holding both, it
  // shows when the first runs out.
  const mainChip = document.getElementById("mainChip");
  // A Retiro road train's state, for the chip, and whether it waits on
  // the yard; `short`, with the train's number for its name.
  function roadChip(r, short = false) {
    const tt = timetableEntry(r.tt), track = trackName(arrivalTrack(tt)), yard = r.why && ROAD_CAUSES[r.why];
    // Stopped on sight, it names what stopped it, as the register will
    // (stopCause(), #326).
    const stopped = !!SIGHT_TEXT[r.why] || (r.blocked && r.speed === 0), name = short ? tt.number : trainName(tt);
    const stop = `stopped: ${SIGHT_TEXT[r.why] || "route not clear"}`;
    if (r.kind === "arrival") return {
      refused: { text: `${name} · held at ${heldAt(tt)}: ${waitText(r) || "waiting"}`, warn: !!yard },
      accepted: { text: short ? `${name} · offered for ${track}, ${clockText(r.enters + inTime(r))}` : `${name} · offered, for ${track} at ${clockText(r.enters + inTime(r))}` },
      running: { text: `${name} · ${stopped ? stop : `coming in to ${track}`}`, warn: stopped },
      cutting: { text: `${name} · in, its loco cutting off` } }[r.status];
    const late = state.clock >= r.at;
    return {
      waiting: { text: `${tt.number} · road loco waits: ${waitText(r) || "build not ready"}`, warn: !!yard && state.clock >= readyBy(jobById(r.job) || { due: r.at }) },
      shed: { text: `${tt.number} · road loco ${stopped ? stop : "off shed"}`, warn: stopped },
      hooking: { text: `${tt.number} · road crew hooking up` },
      check: { text: `${name} · station check, leaves ${clockText(r.at)}` },
      ready: { text: `${name} · ${late && r.why ? `waits: ${waitText(r)}` : `ready, leaves ${clockText(r.at)}`}`, warn: late && !!yard },
      running: { text: `${name} · ${stopped ? stop : "leaving"}`, warn: stopped } }[r.status];
  }
  // What the chip says, and whether it warns. `short` names trains by
  // their number alone, for a chip too narrow for their full names (#167).
  function mainChipText(short) {
    // The Retiro road train shown is the first waiting on the yard, if one
    // is, so a train the player holds up isn't hidden behind one it
    // queues for (#130). Holding an authority, the train shown is the
    // first that needs it.
    const held = Object.keys(AUTHORITIES).filter(a => state.authority[a].held);
    const needsHeld = o => THROUGH_PATHS[o.tt].all.find(a => held.includes(a));
    const r = state.through.find(needsHeld) || state.through[0], tt = r && throughEntry(r.tt);
    const road = state.road.find(o => (roadChip(o) || {}).warn) || state.road[0];
    const calls = state.road.find(o => held.includes(o.why));
    let html = "", warn = false;
    if (held.length) {
      const callFor = r && needsHeld(r), over = a => state.clock > state.authority[a].until;
      warn = !!callFor || !!calls || held.some(over);
      html = (callFor ? (r.status === "refused" ? `${tt.number} held at ${waitsAt(tt)}` : `Clear the ${AUTHORITIES[callFor].name} for ${tt.number}`)
        : calls ? `Clear the ${AUTHORITIES[calls.why].name} for ${timetableEntry(calls.tt).number}`
        : held.length === 1 ? `${authorityTitle(held[0])} yours until ${clockText(state.authority[held[0]].until)}${over(held[0]) ? " · over time" : ""}`
        : `${held.map((a, i) => i ? AUTHORITIES[a].name : authorityTitle(a)).join(", ")} to ${clockText(Math.min(...held.map(a => state.authority[a].until)))}`)
        + " · <em>Report clear</em>";
    } else if (road && (!r || r.status === "offered")) {
      const c = roadChip(road, short) || { text: short ? timetableEntry(road.tt).number : roadName(road) };
      html = c.text; warn = !!c.warn;
    } else if (r) {
      // How it stands (STANDS): only a train that stops gets as far as
      // standing or running in to its stand; a freight running through
      // has no stand.
      const stand = STANDS[tt.stand] || {};
      const toStand = r.status === "running" && THROUGH_PATHS[r.tt].stand && !r.stood;
      html = `${r.status === "standing" || toStand || short ? tt.number : throughName(tt)} · ${r.status === "offered" ? `due ${clockText(r.enters)}` : r.status === "refused" ? `held at ${waitsAt(tt)}`
        : r.status === "held" ? (r.cause || "held").replace(/^H/, "h") : r.status === "standing"
        ? (state.clock < r.until ? `${stand.at} until ${clockText(r.until)}` : (r.cause || "waiting").replace(/^H/, "h"))
        : toStand ? stand.in : "passing"}`;
    }
    return { html, warn };
  }
  // The chip in full where it fits, else with the trains' numbers for
  // their names, and failing that in a smaller type, down to CHIP_MIN_PX
  // (the job chip's floor too: #271), so where a train goes is not cut
  // off. Measured only when the text or the screen's width changes;
  // worked out only when the HUD's words are due (#393). Retunable.
  const CHIP_MIN_PX = 11;
  let mainChipKey = "";
  function renderMainChip() {
    if (!hudDue) return;
    const { html, warn } = mainChipText(false), key = `${screenW} ${html}`;
    setClass(mainChip, "open", !!html);
    if (key !== mainChipKey) {
      mainChipKey = key;
      mainChip.innerHTML = html;
      mainChip.style.fontSize = "";
      const over = () => html && mainChip.scrollWidth > mainChip.clientWidth;
      if (over()) mainChip.innerHTML = mainChipText(true).html;
      for (let px = parseFloat(getComputedStyle(mainChip).fontSize) - 1; over() && px >= CHIP_MIN_PX; px--) mainChip.style.fontSize = `${px}px`;
    }
    setClass(mainChip, "warn", warn);
    setStyle(mainChip, "top", jobChip.classList.contains("open") ? "92px" : "54px");
  }
  // Tapped while holding the main or the branch, it reports each clear.
  mainChip.addEventListener("pointerdown", e => {
    e.preventDefault();
    unlessPaused(reportHeldClear)();
  });

  // The coupling menu, open over the coupling `menuFor` (its pair key) until
  // a button or another tap closes it, or the coupling is gone.
  const couplingMenu = document.getElementById("couplingMenu");
  const airBtn = document.getElementById("airBtn"), hookBtn = document.getElementById("hookBtn");
  const uncoupleBtn = document.getElementById("uncoupleBtn");
  let menuFor = null;
  const menuCoupling = () => menuFor && couplings().find(c => c.key === menuFor);
  function placeCouplingMenu() {
    const c = menuCoupling();
    if (!c) menuFor = null;
    setClass(couplingMenu, "open", !!c);
    if (!c) return;
    const p = view.toScreen(c.at.x, c.at.y);
    // Above the coupling, or below it near the top; clear of the zoom buttons.
    setStyle(couplingMenu, "left", `${Math.max(150, Math.min(screenW - 96, p.x))}px`);
    setStyle(couplingMenu, "top", `${p.y}px`);
    setStyle(couplingMenu, "transform", `translate(-50%, ${p.y < 80 ? "40%" : "-140%"})`);
    // Buffers meeting: Hook up. A coupling: its air, and Uncouple. Work
    // under way shows on its button, which then does nothing.
    const w = state.work[c.key];
    setStyle(hookBtn, "display", c.hooked ? "none" : "");
    setStyle(airBtn, "display", c.hooked ? "" : "none");
    setStyle(uncoupleBtn, "display", c.hooked ? "" : "none");
    setText(hookBtn, !w ? "Hook up" : c.gap > HOOK_REACH ? "Easing up…" : "Hooking up…");
    setText(uncoupleBtn, w ? "Uncoupling…" : "Uncouple");
    setText(airBtn, menuFor in state.air ? "Part air" : "Connect air");
  }
  const onMenuPress = (id, fn) => document.getElementById(id).addEventListener("pointerdown", e => {
    e.preventDefault(); e.stopPropagation();
    const c = menuCoupling();
    if (c && !(id !== "airBtn" && state.work[c.key])) unlessPaused(fn)(c);
    menuFor = null;
  });
  onMenuPress("hookBtn", c => hookUp(c.key));
  onMenuPress("airBtn", c => toggleAir(c.vehicle));
  onMenuPress("uncoupleBtn", c => uncouple(c.vehicle));

  // The car card, open over the car `cardFor` (its id) until another tap
  // closes it: FA (or the line's initials, on a car not yet repainted) and
  // the number, its kind and load, the type code, and its tare and load
  // limit as stencilled, with its hand brake. Its words are worked out
  // when the HUD's are due, or the card is for another car (`cardShown`);
  // it is placed by its car every frame (#393).
  const carCard = document.getElementById("carCard");
  const carText = document.getElementById("carText");
  const handBrakeBtn = document.getElementById("handBrakeBtn");
  let cardFor = null, cardShown = null;
  function placeCarCard() {
    const v = cardFor && state.vehicles[cardFor], car = v && state.cars[cardFor];
    if (!car) cardFor = cardShown = null;
    setClass(carCard, "open", !!car);
    if (!car) return;
    const at = pointOn(v.seg, v.s), p = view.toScreen(at.x, at.y);
    if (hudDue || cardShown !== cardFor) {
      cardShown = cardFor;
      const type = vehicleType(v);
      // FA's stencils (NEFA 771): T the tare and C the load limit, in kg.
      const kg = (t, digits) => String(t * 1000).padStart(digits, "0");
      // Then its traffic: the waybill, where it goes next, its bad-order
      // label and why (#273), and the last of its history.
      const c = state.cars[cardFor], block = dispositionOf(cardFor);
      const next = !block ? "stays where it is" : dispositionMet(cardFor) ? `${BLOCKS[block].name}, in place` : `to ${tracksText(block)}`;
      setHtml(carText, `<b>${car.line || "FA"} ${car.number}</b>${type.name} · ${loadedNow(cardFor) ? `loaded${c.flow ? `, ${FLOWS[c.flow].load}` : ""}` : "empty"}` +
        `<small>${car.line ? "" : `${type.code} ${FA_OPERATING_CODE} · `}T ${kg(type.tare, 5)} K · C ${kg(type.carga, 6)} K</small>` +
        `<small class="traffic">${c.waybill ? `Waybill: ${DESTINATIONS[c.waybill].name}` : "No waybill"} · ${next}</small>` +
        (c.badOrder ? `<small class="warn">${labelText(c.badOrder, c.loaded)}</small>` : "") +
        `<div class="history">${c.history.slice(-3).reverse().map(e => `${dayClock(e.at)} · ${e.text}`).join("<br>")}</div>`);
      // A red-labelled car's hand brake is locked on until it's fixed (#273).
      setText(handBrakeBtn, redLabel(cardFor) ? `Hand brake locked until ${clockText(c.badOrder.fixAt)}`
        : v.handBrake ? "Release hand brake" : "Set hand brake");
      setClass(handBrakeBtn, "on", v.handBrake);
    }
    // Next to the car and clear of it (#285): on a screen wider than tall,
    // too short for a card above or below a car mid-screen, beside it
    // first, else above or below it first; the first place clear of the
    // car and the Jobs button, or failing that the one covering least of
    // the car. Always on screen (a labelled car's card is taller: #273),
    // clear of the zoom buttons, and below the clock, any chip, Paused and
    // the notice's lines, so a notice raised from the card is read; where
    // the screen is too short for that, its foot stays on screen first.
    const w = carCard.offsetWidth, h = carCard.offsetHeight;
    const ends = Object.values(vehicleEnds(v)).map(e => { const q = pointOn(e.seg, e.s); return view.toScreen(q.x, q.y); });
    const xs = [p.x, ...ends.map(q => q.x)], ys = [p.y, ...ends.map(q => q.y)];
    const carBox = { x0: Math.min(...xs) - CARD_GAP_PX, x1: Math.max(...xs) + CARD_GAP_PX, y0: Math.min(...ys) - CARD_GAP_PX, y1: Math.max(...ys) + CARD_GAP_PX };
    const boxOf = el => ({ x0: el.offsetLeft, x1: el.offsetLeft + el.offsetWidth, y0: el.offsetTop, y1: el.offsetTop + el.offsetHeight });
    const jobsBox = boxOf(jobsBtn), engineBox = boxOf(engineBtn);
    const top = noticeFoot(), clamp = (v, lo, hi) => Math.max(lo, Math.min(hi, v));
    const place = (x, y) => {
      const x0 = clamp(x, 52, screenW - w - 8), y0 = Math.max(clearTop(), Math.min(screenH - h - 8, Math.max(top, y)));
      return { x0, y0, x1: x0 + w, y1: y0 + h };
    };
    const covers = (a, b) => Math.max(0, Math.min(a.x1, b.x1) - Math.max(a.x0, b.x0)) * Math.max(0, Math.min(a.y1, b.y1) - Math.max(a.y0, b.y0));
    const above = place(p.x - w / 2, carBox.y0 - h), below = place(p.x - w / 2, carBox.y1);
    const right = place(carBox.x1, p.y - h / 2), left = place(carBox.x0 - w, p.y - h / 2);
    let best = null, bestCost = Infinity;
    for (const r of screenW > screenH ? [right, left, above, below] : [above, below, right, left]) {
      const cost = covers(r, carBox) * 1e3 + covers(r, jobsBox) + covers(r, engineBox);
      if (cost < bestCost) { best = r; bestCost = cost; }
    }
    setStyle(carCard, "left", `${best.x0}px`);
    setStyle(carCard, "top", `${best.y0}px`);
  }
  // The car card's room from its car's ends, in CSS px. Retunable.
  const CARD_GAP_PX = 12;
  handBrakeBtn.addEventListener("pointerdown", e => {
    e.preventDefault(); e.stopPropagation();
    if (cardFor) unlessPaused(toggleHandBrake)(cardFor);
  });

  // Skip: a menu of the events ahead and the next SKIP_MARK_SECONDS marks,
  // open until an item, Skip again or a tap on the yard closes it. "…"
  // lists SKIP_MARKS_SHOWN more marks. It is redrawn as the clock moves on.
  const skipBtn = document.getElementById("skipBtn"), skipMenu = document.getElementById("skipMenu");
  let skipOpen = false, marksShown = SKIP_MARKS_SHOWN;
  function placeSkipMenu() {
    skipMenu.classList.toggle("open", skipOpen);
    skipBtn.classList.toggle("on", skipOpen);
    if (!skipOpen) return;
    const day = dayOf(state.clock), dayNote = at => dayOf(at) === day ? "" : ` <small>Day ${dayOf(at)}</small>`;
    let html = "<h3>Skip to next</h3>";
    // A job not taken that a skip passes the due time of goes to another
    // crew: the menu says so before the skip, beside the event and the marks.
    for (const e of eventsAhead()) {
      if (e.kind === "offer" && e.through) {
        const tt = throughEntry(e.through);
        html += `<button class="event" data-at="${e.at}"><b>${clockText(e.at)}</b><span>${throughName(tt)} offered` +
          `<small>Through to ${tt.to}, due ${clockText(e.at + OFFER_LEAD_SECONDS)}` +
          `${THROUGH_PATHS[tt.id].all.filter(a => state.authority[a].held).map(a => `; clear the ${AUTHORITIES[a].name}`).join("")}` +
          `${tt.passenger && !byDay(e.at) ? `<br>At night: if the main isn’t clear, it waits at ${waitsAt(tt)}` : ""}</small></span>${dayNote(e.at)}</button>`;
        continue;
      }
      const j = e.job && jobById(e.job), crew = j && !j.taken ? `<small class="warn">Not taken: another crew does it</small>` : "";
      const tt = e.tt && timetableEntry(e.tt), track = tt && trackName(arrivalTrack(tt));
      const text = e.kind === "offer" ? `${trainName(tt)} offered<small>For ${track} ${roadWay(tt).via}; keep its route clear</small>`
        : e.kind === "loco" ? `Road loco off shed for ${tt.number}<small>Its build must be ready</small>${crew}`
        : tt ? (tt.arrives ? `${trainName(tt)} arrives<small>${tt.east ? `${roadWay(tt).via.replace(/^./, c => c.toUpperCase())} onto ${track}` : `Onto ${track}`}</small>`
          : `${trainName(tt)} leaves${j ? (j.taken ? "<small>It waits for your build</small>" : crew) : ""}`)
        : j ? `${j.title} falls due${crew}` : e.industry ? `Work done at ${INDUSTRIES[e.industry].name}<small>A pull job opens</small>`
        : e.kind === "fuelled" ? `Loco fuelled<small>A full tank, and sand</small>`
        : e.kind === "fuel" ? `Fuel brought out<small>Then start the engine</small>`
        : e.kind === "warm" ? `Engine warm<small>The throttle notches up</small>`
        : e.kind === "turned" ? `Loco turned<small>On the turntable</small>`
        : e.kind === "fixed" ? `${carName(e.car)} fixed<small>Its red label turns blue</small>`
        : `Shift change<small>The next jobs open</small>`;
      html += `<button class="event" data-at="${e.at}"><b>${clockText(e.at)}</b><span>${text}</span>${dayNote(e.at)}</button>`;
    }
    const handed = openJobs().filter(j => !j.taken);
    html += `<h3>Skip to time</h3><div class="marks">`;
    let last = 0;
    for (let i = 0, at = nextMark(); i < marksShown; i++, at += SKIP_MARK_SECONDS) {
      const warn = handed.some(j => readyBy(j) <= at);
      html += `<button data-at="${at}"${warn ? ' class="warn"' : ""}>${clockText(at)}</button>`;
      last = at;
    }
    html += `<button data-more="1" aria-label="More times">…</button></div>`;
    const passed = handed.filter(j => readyBy(j) <= last).sort((a, b) => readyBy(a) - readyBy(b));
    if (passed.length) html += `<p class="note">From ${clockText(readyBy(passed[0]))}, another crew does: ${passed.map(j => j.title).join("; ")}</p>`;
    skipMenu.innerHTML = html;
  }
  function closeSkipMenu() { skipOpen = false; placeSkipMenu(); }
  skipBtn.addEventListener("pointerdown", e => {
    e.preventDefault();
    unlessPaused(() => {
      skipOpen = !skipOpen; marksShown = SKIP_MARKS_SHOWN; menuFor = null; switchMenu = null; cardFor = null; sheet = null; engineOpen = false;
      placeSkipMenu();
    })();
  });
  skipMenu.addEventListener("pointerdown", e => {
    const b = e.target.closest("button");
    if (!b) return;
    e.preventDefault();
    if (b.dataset.more) { marksShown += SKIP_MARKS_SHOWN; placeSkipMenu(); return; }
    unlessPaused(skipTo)(Number(b.dataset.at));
    closeSkipMenu();
  });

  // Jobs: the chip under the clock for the job being worked, which opens
  // its sheet; the Jobs button, which opens the board; and the sheet, which
  // shows the board or one job's sheet. A tap on a car's line shows that
  // car. The sheet is rewritten only when what it shows changes, and opens
  // only to look: taking, handing back and reporting done are actions.
  // What the chip, the button and the sheet say is worked out only when
  // the HUD's words are due (#393).
  const jobChip = document.getElementById("jobChip"), jobsBtn = document.getElementById("jobsBtn");
  const sheetEl = document.getElementById("sheet");
  let sheet = null, sheetHtml = "", chipKey = "";   // sheet: null, {} for the board, { job: id }, or { job: id, consist: true }
  const shortTime = at => `${clockText(at)}${dayOf(at) === dayOf(state.clock) ? "" : `, day ${dayOf(at)}`}`;
  const dayClock = at => `Day ${dayOf(at)} ${clockText(at)}`;
  function tracksText(block) {
    const n = blockTracks(block).map(t => YARD_TRACKS[t].number);
    return `Track ${n.join(" or ")}`;
  }
  // Where a car stood, for the player, from its line on a job's sheet.
  const placeName = l => l.track ? YARD_TRACKS[l.track].name + (l.fouling ? ", fouling the ladder" : "") : PLACE_OF[l.seg] || "the ladder";
  function renderJobs() {
    if (!hudDue) return;
    const open = openJobs(), taken = open.filter(j => j.taken), fresh = open.filter(j => !j.taken), worked = taken[0];
    let chip = "";
    if (worked) {
      const st = jobStatus(worked);
      chip = `<span>${worked.short}</span><span> · <em>${st.met} of ${st.lines.length}</em> done${readyBy(worked) <= state.clock ? " · late" : ""}</span>`;
    }
    setClass(jobChip, "open", !!worked);
    // In full where it fits, else in a smaller type down to CHIP_MIN_PX,
    // as the main-line chip (#167); failing that only the job's name is
    // cut short, never its progress (#271). Measured only when the text
    // or the screen's width changes.
    if (`${screenW} ${chip}` !== chipKey) {
      chipKey = `${screenW} ${chip}`;
      jobChip.innerHTML = chip;
      jobChip.style.fontSize = "";
      const name = jobChip.firstElementChild, over = () => name && name.scrollWidth > name.clientWidth;
      for (let px = parseFloat(getComputedStyle(jobChip).fontSize) - 1; over() && px >= CHIP_MIN_PX; px--) jobChip.style.fontSize = `${px}px`;
    }
    const label = taken.length ? `Jobs · ${taken.length} taken` : fresh.length ? `Jobs · ${fresh.length} new` : "Jobs";
    setText(jobsBtn, label);
    setClass(jobsBtn, "on", !!open.length || !!fuelTask());
    if (sheet && sheet.job && !jobById(sheet.job)) sheet = {};
    if (sheet) {
      const html = sheet.yards ? yardsHtml() : sheet.register ? registerHtml() : sheet.consist ? consistHtml(jobById(sheet.job)) : sheet.job ? jobSheetHtml(jobById(sheet.job)) : boardHtml();
      if (html !== sheetHtml) sheetEl.innerHTML = sheetHtml = html;
    }
    setClass(sheetEl, "open", !!sheet);
  }
  // A finished job in a line; a build's train, gone or still to go.
  const trainText = j => j.kind !== "build" ? "" : j.departed
    ? ` · left ${shortTime(j.departed.at)}${j.departed.late >= ON_TIME_SECONDS ? `, ${lateText(j.departed.late)} late` : ""}` : ` · leaves ${shortTime(j.due)}`;
  // Timeliness sits beside the outcome, never in it (#62).
  const lateness = late => late >= ON_TIME_SECONDS ? `${lateText(late)} late` : "on time";
  const headline = r => `${r.outcome} · ${lateness(r.late)}`;
  const outcomeText = j => (j.result.by === "crew" ? `Done by another crew at ${shortTime(j.result.at)}`
    : `${headline(j.result)} · ${shortTime(j.result.at)}`) + trainText(j);
  const dueText = j => j.kind !== "build" ? `due ${shortTime(j.due)}`
    : j.ready ? `ready ${shortTime(j.ready)}, leaves ${shortTime(j.due)}` : `leaves ${shortTime(j.due)}`;
  // The "Fuel the loco" task (#117), while the tank is below FUEL_LOW or
  // the loco is taking fuel: how full it is, and what's happening. Not a
  // job: nobody else does it, and it isn't assessed.
  function fuelTask() {
    const v = playerLoco(), c = v.controls, tr = vehicleType(v).traction, share = c.fuel / tr.tank;
    const filling = atFuelPoint(v) && share < 1;
    if (!filling && share >= FUEL_LOW) return null;
    const pc = `Fuel ${Math.round(share * 100)}%`;
    return { share, text: c.emptyAt !== null ? `Out of fuel; fuel comes out at ${clockText(c.emptyAt + FUEL_RESCUE_SECONDS)}`
      : filling ? `${pc}, taking fuel` : pc };
  }
  function boardHtml() {
    let h = `<div class="grab"></div><header><h2>Jobs · ${YARD_NAME}</h2><button data-act="register">Register</button>` +
      `<button data-act="close">Close ✕&#xFE0E;</button></header>`;
    const fuel = fuelTask();
    if (fuel) h += `<div class="job"><div><b>Fuel the loco</b><small${fuel.share < FUEL_LOW ? ` class="warn"` : ""}>` +
      `${fuel.text} · ${FUEL_POINT ? `at the fuel point ${FUEL_POINT.where}` : "brought out when the tank runs dry"}</small></div>` +
      (FUEL_POINT ? `<button class="act" data-act="fuelpoint">Show</button>` : "") + `</div>`;
    for (const j of openJobs()) {
      const late = readyBy(j) <= state.clock ? ` · <span class="warn">late</span>` : "";
      const held = j.kind === "build" && heldFeeding(j.run);
      h += `<div class="job" data-job="${j.id}"><div><b>${j.title}</b><small>${j.cars.length} car${j.cars.length === 1 ? "" : "s"} · ${dueText(j)}` +
        `${j.taken ? " · taken" : ""}${late}</small>${held ? `<small class="warn">${held}</small>` : ""}</div>` + (j.taken
          ? `<button class="act primary" data-act="open" data-job="${j.id}">Open</button>`
          : `<button class="act" data-act="take" data-job="${j.id}">Take</button>`) + `</div>`;
    }
    // Road trains ahead: the next arrival and the next departure.
    const ahead = runsBetween(state.timetableAt, state.clock + DAY).map(r => ({ ...r, tt: timetableEntry(r.tt) }));
    for (const r of [ahead.find(r => r.tt.arrives), ahead.find(r => !r.tt.arrives)]) {
      if (!r || state.jobs.some(j => j.run === r.id)) continue;
      const held = !r.tt.arrives && heldFeeding(r.id);
      h += `<div class="job later"><div><b>${r.tt.arrives ? "Break up" : "Build"} ${trainName(r.tt)}</b>` +
        `<small>${r.tt.arrives ? `arrives ${shortTime(r.at)}` : `leaves ${shortTime(r.at)}; opens with the train before it`}</small>` +
        `${held ? `<small class="warn">${held}</small>` : ""}</div></div>`;
    }
    for (const r of state.held) h += `<div class="job later"><div><b>${trainName(timetableEntry(r.tt))} held outside</b>` +
      `<small class="warn">Due ${shortTime(r.at)}; ${trackName(arrivalTrack(timetableEntry(r.tt)))} must be clear</small></div></div>`;
    for (const r of state.road) if (r.kind === "arrival" && r.status === "refused")
      h += `<div class="job later"><div><b>${roadName(r)} held at ${heldAt(timetableEntry(r.tt))}</b>` +
        `<small class="warn">Due ${shortTime(r.at)}; refused: ${waitText(r) || "waiting"}</small></div></div>`;
    const done = state.jobs.filter(j => j.result).reverse();
    if (done.length) h += `<h3><span>Finished</span><span></span></h3>`;
    for (const j of done) h += `<div class="job" data-job="${j.id}"><div><b>${j.title}</b><small>${outcomeText(j)}</small></div></div>`;
    return h;
  }
  // A finished job's sheet is the one kept when it finished (#192).
  function jobSheetHtml(j) {
    const st = (j.result && j.result.sheet) || jobSheet(j), shift = shiftAt(j.opens), tt = j.run && timetableEntry(j.run.split(".")[0]);
    let h = `<div class="grab"></div><header><button data-act="board" aria-label="All jobs">‹</button><h2>${j.title}</h2>` +
      `<button data-act="close" aria-label="Close">✕&#xFE0E;</button></header>` +
      `<div class="meta"><span>Place</span><span>${YARD_NAME}</span><span>Loco</span><span>${vehicleType(playerLoco()).name}</span>` +
      `<span>Shift</span><span>${clockText(shift.start).slice(0, 2)}–${clockText(shift.end).slice(0, 2)}, day ${dayOf(j.opens)}</span>` +
      (j.ready ? `<span>Ready by</span><span>${shortTime(j.ready)}</span>` : "") +
      `<span>${j.kind === "build" ? "Leaves" : "Due"}</span><span>${shortTime(j.due)}</span></div>`;
    const remarks = [];
    if (j.kind === "breakup") remarks.push(`Train ${tt.number} from ${tt.from}, on ${trackName(arrivalTrack(tt))}` +
      (j.arrivedLate >= ON_TIME_SECONDS ? (j.east ? `, ${lateText(j.arrivedLate)} late` : `, held outside ${lateText(j.arrivedLate)}`) : ""));
    if (j.kind === "build") remarks.push(`Train ${tt.number} to ${tt.to}, built on ${tracksText(j.block)} as one coupled cut, ` +
      `left by the loco, nothing else coupled in, the air joined through and every hand brake off` +
      (j.ready ? `; its road loco comes off shed for it at ${clockText(j.ready)} ` +
      `and couples on at the ladder end, and it leaves ${roadWay(tt).via}` : ""));
    // A set-out: loads, empties or both, by what the industry's flows do
    // there (not the cars as they stand, which the work changes), on any
    // spot or each at its own, worked by the next shift change or in the
    // industry's time (#59).
    if (j.kind === "setout") {
      const ind = INDUSTRIES[j.industry], block = YARD_TRACKS[ind.track].block, flows = Object.values(FLOWS).filter(f => f.atHome === j.industry);
      const unloads = flows.some(f => f.to === HOME), loads = flows.some(f => f.from === HOME);
      const [what, done] = unloads && !loads ? ["Loads", "unloaded"] : loads && !unloads ? ["Empties", "loaded"] : ["Cars", "worked"];
      remarks.push(`${what} to ${ind.name} on ${tracksText(block)}, ` + (BLOCKS[block].ordering === "exact"
        ? `each at its consignee's ${ind.spot}, numbered from the buffer` : `on any of its ${INDUSTRY_SPOTS} ${ind.spot}s from the buffer`) +
        `; ${done} ${ind.workTime === null ? "by the next shift change" : `${ind.workTime / HOUR} h`} after the set-out`);
    }
    if (j.kind === "pull") remarks.push(`Cars worked at ${INDUSTRIES[j.industry].name}, to their blocks`);
    // The loco comes to the industry's track ahead of its cars (#132).
    if (jobRunRound(j)) remarks.push(`${j.kind === "pull" ? "the cars go into the yard" : `the cars go onto ${YARD_TRACKS[INDUSTRIES[j.industry].track].name}`} ` +
      `ahead of the loco: run round via ${jobRunRound(j)}`);
    // One reached off a running track: out past that switch with its
    // authority (the branch, at Rufino's S1), and set back in.
    const setBack = (j.kind === "setout" || j.kind === "pull") && YARD_TRACKS[INDUSTRIES[j.industry].track].setBack;
    if (setBack) remarks.push(`${YARD_TRACKS[INDUSTRIES[j.industry].track].name} is off the running line: ask for the ${AUTHORITIES[SWITCH_AUTHORITY[setBack]].name}, ` +
      `go out past ${setBack} and set back in`);
    for (const b of Object.keys(BLOCKS)) if (BLOCKS[b].ordering === "block" && st.lines.some(l => l.block === b))
      remarks.push(`${BLOCKS[b].name} block in order from the ladder end: ${BLOCKS[b].groups.map(g => DESTINATIONS[g].name).join(", ")}`);
    if (remarks.length) h += `<p class="remarks"><span>Remarks:</span> ${remarks.join("; ")}.</p>`;
    if (j.result) h += resultHtml(j);
    else if (j.taken) h += `<div class="buttons"><button class="act" data-act="handback" data-job="${j.id}">Hand back</button>` +
      `<button class="act primary" data-act="done" data-job="${j.id}">Report done</button></div>`;
    else h += `<div class="buttons"><button class="act primary" data-act="take" data-job="${j.id}">Take</button></div>`;
    if (j.kind === "build") h += `<div class="buttons"><button class="act" data-act="consist" data-job="${j.id}">Consist</button></div>`;
    for (const b of Object.keys(BLOCKS)) {
      const lines = st.lines.filter(l => l.block === b);
      if (!lines.length) continue;
      h += `<h3><span>${BLOCKS[b].name} block · ${tracksText(b)}</span><span>${lines.filter(l => l.met).length} of ${lines.length}</span></h3>`;
      for (const l of lines) h += lineHtml(l);
      if (BLOCKS[b].ordering === "block") h += checkHtml(st.order[b], "In block order",
        `${BLOCKS[b].groups.map(g => DESTINATIONS[g].name).join(", ")}, from the ladder end`);
      if (j.kind === "build" && b === j.block) {
        h += checkHtml(st.cut.one, "One coupled cut", "Coupled together, the loco cut off");
        h += checkHtml(st.cut.clean, "Nothing else in the cut", "No car that isn't for this train");
        h += checkHtml(st.cut.air, "Air through the train", "Hoses joined between every two cars");
        h += checkHtml(st.cut.brakes, "Hand brakes off", st.braked.length ? `Still on: ${st.braked.join(", ")}` : "Released on every car");
      }
    }
    // A car with a red label (#273) has no block: it stays where it stands.
    const staying = st.lines.filter(l => !l.block && !l.away);
    if (staying.length) {
      h += `<h3><span>Stays where it stands</span><span>${staying.length}</span></h3>`;
      for (const l of staying) h += lineHtml(l);
    }
    const gone = st.lines.filter(l => l.away);
    if (gone.length) {
      h += `<h3><span>Gone</span><span>${gone.length}</span></h3>`;
      for (const l of gone) h += lineHtml(l);
    }
    return h;
  }
  // A line that ticks when `ok`: a check on the formation, not on a car.
  const checkHtml = (ok, title, note) => `<div class="line order${ok ? " met" : ""}"><div class="tick">${ok ? "✓" : ""}</div>` +
    `<div><b>${title}</b><small>${note}</small></div></div>`;
  // A line of a job's sheet, from jobSheet(): its car as it stood then.
  // A car still in the yard opens its card when tapped.
  function lineHtml(l) {
    const id = l.id;
    const sp = l.spot && l.block !== "repair" && INDUSTRIES[l.spot.industry];
    const to = l.away ? "Away" : !l.block ? "Stays put" : l.block === "repair" ? tracksText(l.block)
      : sp ? `${tracksText(l.block)} · ${sp.spot === "spot" && !l.spot.n ? "any spot" : `${sp.spot} ${l.spot.n}`}`
      : `${tracksText(l.block)} · ${DESTINATIONS[l.waybill].name}`;
    const where = l.away ? `left ${shortTime(l.awayAt)}` : l.inTrain ? "in your train" : `on ${placeName(l)}`;
    const tap = !l.away && state.cars[id] && state.cars[id].away === null;
    return `<div class="line${l.met ? " met" : ""}"${tap ? ` data-car="${id}"` : ""}><div class="tick">${l.met ? "✓" : ""}</div>` +
      `<div><b>${l.name}</b><small>${VEHICLE_TYPES[l.type].name} · ${l.loaded ? "loaded" : "empty"}</small>` +
      `${l.badOrder ? `<small class="warn">${labelText(l.badOrder, l.loaded)}</small>` : ""}</div>` +
      `<div class="where"><span>${to}</span><small>${where}</small></div></div>`;
  }
  function resultHtml(j) {
    const r = j.result, train = j.kind === "build" ? `<small>${j.departed ? `Left ${shortTime(j.departed.at)} with ${j.departed.cars} car${j.departed.cars === 1 ? "" : "s"}` +
      (j.departed.late >= ON_TIME_SECONDS ? `, <span class="warn">${lateText(j.departed.late)} late</span>` : "") : `Leaves ${shortTime(j.due)}`}</small>` +
      (j.departed && j.departed.missed ? `<small class="warn">${missedText(j.departed)}</small>` : "") : "";
    if (r.by === "crew") return `<div class="result"><b>Done by another crew</b><small>At ${shortTime(r.at)}</small>${train}` +
      `${r.left.length ? `<small class="warn">Left where they stood, the track blocked or full: ${r.left.map(carName).join(", ")}</small>` : ""}</div>`;
    const limits = j.limitsPassed.filter(l => l.authority), boards = j.limitsPassed.filter(l => l.edge);
    const rows = [
      `${r.met} of ${r.total} car${r.total === 1 ? "" : "s"} where they belong${r.inOrder === null || r.met < r.total ? "" : r.inOrder ? ", in block order" : ", out of block order"}`,
      r.cut && !(r.cut.one && r.cut.clean) ? `<span class="warn">${!r.cut.one ? "Not one coupled cut" : "Another car in the cut"}</span>` : "",
      r.cut && r.cut.air === false ? `<span class="warn">Air not joined through the train</span>` : "",
      r.cut && r.cut.brakes === false ? `<span class="warn">A hand brake still on</span>` : "",
      `${r.moves} move${r.moves === 1 ? "" : "s"} (changes of direction), par ${+r.par.toFixed(1)}`,
      `Reported at ${shortTime(r.at)}, due ${shortTime(j.due)}`].filter(Boolean);
    return `<div class="result"><b>${r.outcome} · ${r.late >= ON_TIME_SECONDS ? `<span class="warn">${lateness(r.late)}</span>` : lateness(r.late)}</b>${rows.map(t => `<small>${t}</small>`).join("")}${train}` +
      `${j.damaged.length ? `<small class="warn">Rough handling: ${j.damaged.map(d => `${carName(d.id)} damaged, ${d.label} label`).join("; ")}</small>` : ""}` +
      `${j.trainsHeld.length ? `<small class="warn">Main line: ${j.trainsHeld.map(h => `${h.number} held ${lateText(h.delay)}`).join(", ")}</small>` : ""}` +
      `${j.overruns.length ? `<small class="warn">Main kept past the time asked: ${j.overruns.map(lateText).join(", ")}</small>` : ""}` +
      `${j.overheats.length ? `<small class="warn">Rough handling: traction motors overheated at ${j.overheats.map(clockText).join(", ")}, power cut</small>` : ""}` +
      `${limits.length ? `<small class="warn">Limit passed without authority: ${limits.map(l => `${AUTHORITIES[l.authority].name} at ${clockText(l.at)}`).join(", ")}</small>` : ""}` +
      `${boards.length ? `<small class="warn">Shunting limit passed at ${boards.map(l => clockText(l.at)).join(", ")}</small>` : ""}</div>`;
  }
  // Junín's train register (#62), reached from the board: the trains of
  // the last REGISTER_DAYS days by shift, newest first, each with its
  // booked and actual times, how late, and the yard's cause; each shift
  // with the minutes of delay the yard caused, freight and passenger apart.
  // A departure's cars that missed it (#47): "2 cars left for 1104".
  const missedText = d => `${d.missed} car${d.missed === 1 ? "" : "s"} left${d.next ? ` for ${d.next}` : ""}`;
  // The road trains past their time and not yet run, for the register
  // (#130): those held outside for Track 3, and Retiro's held at La
  // Oriental or not yet gone, each with how late it is so far and the
  // part the yard caused, counted as the register will count it once it
  // runs. None is in the register until then.
  function waitingTrains() {
    const out = [];
    for (const run of state.held) {
      const late = state.clock - run.at, tt = timetableEntry(run.tt);
      if (late >= ON_TIME_SECONDS) out.push({ name: trainName(tt), booked: run.at, what: "held outside", late, yardLate: late, cause: `${trackName(arrivalTrack(tt))} not clear` });
    }
    for (const r of state.road) {
      const late = state.clock - r.at;
      // An arrival cutting off is in the register already (arrivedRoad(),
      // #325), as is a departure pulling out.
      if (late < ON_TIME_SECONDS || (r.kind === "departure" && r.status === "running") || r.status === "cutting") continue;
      const wait = { ...r.wait };
      if (r.why) wait[r.why] = (wait[r.why] || 0) + Math.max(0, state.clock - r.checkedAt);
      const d = roadDelay({ ...r, wait }, late);
      const what = r.kind === "departure" ? "not left yet" : r.status === "refused" ? `held at ${heldAt(timetableEntry(r.tt))}` : "on its way in";
      out.push({ name: roadName(r), booked: r.at, what, late, yardLate: d.yardLate, cause: d.yardLate >= ON_TIME_SECONDS ? d.cause : null });
    }
    return out.sort((a, b) => a.booked - b.booked);
  }
  function registerHtml() {
    let h = `<div class="grab"></div><header><button data-act="board" aria-label="All jobs">‹</button>` +
      `<h2>Train register</h2><button data-act="close" aria-label="Close">✕&#xFE0E;</button></header>`;
    const lines = [...state.register].sort((a, b) => b.actual - a.actual), waiting = waitingTrains();
    if (waiting.length) {
      const caused = waiting.reduce((t, l) => t + (l.cause ? l.yardLate : 0), 0);
      h += `<h3><span>Waiting now</span><span>${waiting.length} train${waiting.length === 1 ? "" : "s"}</span></h3>` +
        `<p class="remarks"><span>Delay caused by the yard so far:</span> freight ${caused >= ON_TIME_SECONDS ? lateText(caused) : "0 min"}.</p>`;
      for (const l of waiting) h += `<div class="line train"><div><b>${l.name}</b><small>Booked ${clockText(l.booked)} · ${l.what}</small>` +
        `${l.cause ? `<small class="warn">${l.cause}</small>` : ""}</div>` +
        `<div class="where"><span class="warn">${lateText(l.late)} late so far</span></div></div>`;
    }
    if (!lines.length) return h + (waiting.length ? "" : `<p class="remarks">No train has run yet.</p>`);
    const verb = { arrival: "arrived", departure: "left", through: "passed" };
    const shifts = [];
    for (const l of lines) {
      const start = shiftAt(l.actual).start;
      if (!shifts.length || shifts[shifts.length - 1].start !== start) shifts.push({ start, lines: [] });
      shifts[shifts.length - 1].lines.push(l);
    }
    for (const sh of shifts) {
      const caused = p => sh.lines.filter(l => l.cause && l.passenger === p).reduce((t, l) => t + (l.yardLate === undefined ? l.late : l.yardLate), 0);
      const total = p => { const s = caused(p); return s >= ON_TIME_SECONDS ? lateText(s) : "0 min"; };
      h += `<h3><span>Shift ${clockText(sh.start).slice(0, 2)}–${clockText(sh.start + SHIFT_HOURS * HOUR).slice(0, 2)}, day ${dayOf(sh.start)}</span>` +
        `<span>${sh.lines.length} train${sh.lines.length === 1 ? "" : "s"}</span></h3>` +
        `<p class="remarks"><span>Delay caused by the yard:</span> freight ${total(false)}, passenger ${total(true)}.</p>`;
      for (const l of sh.lines) h += `<div class="line train"><div><b>${l.name}</b>` +
        `<small>Booked ${clockText(l.booked)} · ${verb[l.kind]} ${clockText(l.actual)}</small>` +
        `${l.cause ? `<small class="warn">${l.cause}</small>` : ""}${l.missed ? `<small class="warn">${missedText(l)}</small>` : ""}</div>` +
        `<div class="where"><span${l.late >= ON_TIME_SECONDS ? ` class="warn"` : ""}>${l.late >= ON_TIME_SECONDS ? `${lateText(l.late)} late` : "On time"}</span></div></div>`;
    }
    return h;
  }
  // The consist page of a build job: a line per car of its train, as it
  // stands on its track from the ladder end (cars elsewhere after), and the
  // train's totals. Weights are tare plus load, in whole tonnes (RITO art.
  // 211).
  function consistHtml(j) {
    const tt = timetableEntry(j.run.split(".")[0]), track = blockTracks(j.block)[0];
    const ids = j.cars.filter(id => state.cars[id].away === null ? dispositionOf(id) === j.block : j.departed && state.cars[id].away === j.departed.at);
    const d = id => { const v = state.vehicles[id]; const o = v && trackAt(v) === track ? trackOffset(track, v.seg, v.s) : null; return o === null ? Infinity : o; };
    ids.sort((a, b) => d(a) - d(b));
    const rows = ids.map(id => {
      const type = VEHICLE_TYPES[state.cars[id].type], load = state.cars[id].loaded ? type.carga : 0;
      return { id, type, load, gross: type.tare + load };
    });
    const sum = f => rows.reduce((t, r) => t + f(r), 0);
    let h = `<div class="grab"></div><header><button data-act="open" data-job="${j.id}" aria-label="Back to the job">‹</button>` +
      `<h2>Consist · ${tt.number} to ${tt.to}</h2><button data-act="close" aria-label="Close">✕&#xFE0E;</button></header>` +
      `<div class="totals"><span><b>${rows.length}</b>cars</span><span><b>${sum(r => r.type.axles)}</b>axles</span>` +
      `<span><b>${Math.round(sum(r => r.type.length))} m</b>long</span><span><b>${sum(r => r.type.tare)} t</b>tare</span>` +
      `<span><b>${sum(r => r.gross)} t</b>gross</span></div>` +
      `<p class="remarks"><span>From the ladder end;</span> cars not yet on ${tracksText(j.block)} last.</p>` +
      `<table class="consist"><thead><tr><th>Car</th><th>Tare</th><th>Load</th><th>Gross</th><th>m</th></tr></thead><tbody>`;
    for (const r of rows) h += `<tr><td><b>${carName(r.id)}</b><small>${r.type.name}</small></td><td>${r.type.tare}</td>` +
      `<td>${r.load}</td><td>${r.gross}</td><td>${r.type.length}</td></tr>`;
    return h + `</tbody></table>`;
  }
  // The yard chooser (#22): every yard, the one being played first, with
  // where its save stands; another yard is gone on with or started, and the
  // one being played can be started again, which asks first: the yard as
  // it stands can't be had back.
  function yardsHtml() {
    const where = at => `Day ${dayOf(at)}, ${clockText(at)}`;
    let h = `<div class="grab"></div><header><h2>New yard</h2><button data-act="close">Close ✕&#xFE0E;</button></header>`;
    for (const id of [YARD_ID, ...Object.keys(YARDS).filter(id => id !== YARD_ID)]) {
      const y = YARDS[id], at = id === YARD_ID ? state.clock : savedClock(id);
      const status = id === YARD_ID ? `Playing · ${where(at)}` : at === null ? "Not started" : `Saved · ${where(at)}`;
      h += `<div class="job"><div><b>${y.YARD_NAME}</b><small>${y.YARD_ABOUT}</small><small>${status}</small></div>` +
        (id === YARD_ID ? "" : `<button class="act" data-act="yard" data-yard="${id}">${at === null ? "Start" : "Go on"}</button>`) + `</div>`;
    }
    return h + `<div class="job"><div><b>Start ${YARD_NAME} again</b><small>From the yard's first morning; its save is lost${Object.keys(YARDS).length > 1 ? ", the others' kept" : ""}</small></div>` +
      `<button class="act" data-act="restart">Start again</button></div>`;
  }
  sheetEl.addEventListener("click", e => {
    const b = e.target.closest("[data-act]"), line = e.target.closest("[data-car]"), row = e.target.closest(".job[data-job]");
    if (b) {
      const act = b.dataset.act, id = b.dataset.job;
      if (act === "close") sheet = null;
      else if (act === "yard") switchYard(b.dataset.yard);
      else if (act === "restart") {
        if (confirm(`Start ${YARD_NAME} again? The yard as it stands will be lost.`)) { newYard(); menuFor = null; switchMenu = null; cardFor = null; sheet = null; }
      }
      else if (act === "board") sheet = {};
      else if (act === "register") sheet = { register: true };
      else if (act === "open") sheet = { job: id };
      else if (act === "consist") sheet = { job: id, consist: true };
      else if (act === "fuelpoint" && FUEL_POINT) {   // show the fuel point
        const p = pointOn(FUEL_POINT.segment, FUEL_POINT.s);
        Object.assign(camera, { map: 0, follow: false, cx: p.x, cy: p.y, zoom: Math.max(camera.zoom, START_ZOOM) });
        sheet = null;
      }
      else if (act === "take") unlessPaused(() => { if (takeJob(id)) sheet = { job: id }; })();
      else if (act === "handback") unlessPaused(handBack)(id);
      else if (act === "done") unlessPaused(() => {
        const st = jobStatus(jobById(id)), left = st.lines.length - st.met;
        if (!left || confirm(`Report done with ${left} car${left === 1 ? "" : "s"} still to place?`)) reportDone(id);
      })();
    } else if (line) {                    // show the car, with its card
      const v = state.vehicles[line.dataset.car], p = pointOn(v.seg, v.s);
      Object.assign(camera, { map: 0, follow: false, cx: p.x, cy: p.y, zoom: Math.max(camera.zoom, START_ZOOM) });
      sheet = null; cardFor = line.dataset.car; menuFor = null;
      // Off the middle, left on a screen wider than tall and up on one
      // taller, just far enough that the car, CARD_GAP_PX and its card,
      // as wide or tall as it opens, sit centred in the room the card
      // may take (#285); never nearer the edge than half the car and a
      // little, nor past the middle. Placed once here to measure the card.
      placeCarCard();
      const wide = screenW > screenH, shown = makeView(screenW, screenH), mid = shown.toWorld(screenW / 2, screenH / 2);
      const half = vehicleType(v).length / 2 * shown.k, card = wide ? carCard.offsetWidth : carCard.offsetHeight;
      const [lo, hi] = wide ? [52, screenW - 8] : [noticeFoot(), screenH - 8], middle = wide ? screenW / 2 : screenH / 2;
      const at = Math.min(middle, Math.max(lo + half + 8, lo + (hi - lo - (2 * half + CARD_GAP_PX + card)) / 2 + half));
      const off = shown.toWorld(screenW / 2 + (wide ? middle - at : 0), screenH / 2 + (wide ? 0 : middle - at));
      camera.cx += off.x - mid.x; camera.cy += off.y - mid.y;
    } else if (row) sheet = { job: row.dataset.job };
  });
  jobsBtn.addEventListener("pointerdown", e => {
    e.preventDefault();
    sheet = sheet ? null : {}; menuFor = null; switchMenu = null; cardFor = null; engineOpen = false;
    if (skipOpen) closeSkipMenu();
  });
  jobChip.addEventListener("pointerdown", e => {
    e.preventDefault();
    const j = openJobs().find(j => j.taken);
    sheet = j ? { job: j.id } : null; menuFor = null; switchMenu = null; cardFor = null; engineOpen = false;
    if (skipOpen) closeSkipMenu();
  });

  // The Engine button, at the yard's foot beside the zoom column, and the cab
  // panel it opens (#311): the five controls in their order, battery, fuel
  // pump, engine control, Start and Stop, each in English with FA's name
  // small beneath (analogue: FA's RSD-16 crews' names, La Fraternidad
  // 1985), over the gauges they answer to, and a line naming the next
  // step. A switch is tapped; Start and Stop are held while the finger
  // that pressed it stays down, let go wherever it lifts, even paused. The panel is built once
  // and only its values change, so a held button stays the same element;
  // each is written only when it changes, a dial's bar to a tenth of a
  // percent of the dial, a fraction of a pixel (#393).
  // The gauges: fuel pressure, the low-oil light, the water and the brake
  // air (#359), each dial marked where the engine waits on it; the rpm
  // sits in the header, by the state, to keep the row to four.
  // The button's dot: sage running and answering the throttle, ochre
  // running on Idle, warming, pumping up air or starting, grey stopped.
  // Retunable.
  const engineBtn = document.getElementById("engineBtn"), enginePanel = document.getElementById("enginePanel");
  let engineOpen = false, engineHeld = null;   // engineHeld: the held button and the finger holding it
  const PANEL_CONTROLS = [
    { ctl: "battery", name: "Battery", fa: "llave cuchilla" },
    { ctl: "fuelPump", name: "Fuel pump", fa: "llaves F.P.B." },
    { ctl: "engineRun", name: "Engine control", fa: "llave control" },
    { hold: "start", name: "Start", fa: "botón de arranque" },
    { hold: "stop", name: "Stop", fa: "botón de parada" },
  ];
  const markAt = share => `<u style="left:${share * 100}%"></u>`;
  enginePanel.innerHTML = `<div class="grab"></div><header><h2>Engine</h2><span class="state"></span><b class="rpm"></b>` +
    `<button data-act="close" aria-label="Close">✕&#xFE0E;</button></header>` +
    `<div class="gauges"><div data-g="fuel"><span>Fuel pressure</span><div class="dial"><i></i></div></div>` +
    `<div data-g="oil" class="light">Low oil</div>` +
    `<div data-g="water"><span>Water <b></b></span><div class="dial"><i></i>${markAt((WATER_WARM_C - WATER_COLD_C) / (WATER_RUN_C - WATER_COLD_C))}</div></div>` +
    `<div data-g="air"><span>Brake air</span><div class="dial"><i></i>${markAt(AIR_LOW_SHARE)}</div></div></div>` +
    `<div class="steps">${PANEL_CONTROLS.map((k, i) => `<button ${k.ctl ? `data-ctl="${k.ctl}"` : `data-hold="${k.hold}"`}>` +
      `<i>${i + 1}</i><b>${k.name}</b><small>${k.fa}</small><em></em></button>`).join("")}</div><p class="hint"><span></span><b></b></p>`;
  const panelEls = {
    state: enginePanel.querySelector(".state"), hint: enginePanel.querySelector(".hint"),
    hintText: enginePanel.querySelector(".hint span"), noticeText: enginePanel.querySelector(".hint b"),
    fuel: enginePanel.querySelector('[data-g="fuel"] i'), oil: enginePanel.querySelector('[data-g="oil"]'),
    water: enginePanel.querySelector('[data-g="water"] i'), waterText: enginePanel.querySelector('[data-g="water"] b'),
    air: enginePanel.querySelector('[data-g="air"] i'), rpm: enginePanel.querySelector(".rpm"),
    buttons: Object.fromEntries(PANEL_CONTROLS.map(k => [k.ctl || k.hold, enginePanel.querySelector(`[data-${k.ctl ? "ctl" : "hold"}="${k.ctl || k.hold}"]`)])),
  };
  panelEls.buttonStates = Object.fromEntries(Object.entries(panelEls.buttons).map(([k, b]) => [k, b.querySelector("em")]));
  const dialWidth = share => `${(share * 100).toFixed(1)}%`;
  // The engine's state in a word or two, the next step on the panel (the
  // control it names is marked), and the button's dot.
  function enginePanelSteps(c) {
    const warm = `water ${Math.floor(c.water)} of ${WATER_WARM_C} °C`;
    if (c.running && c.stopping) return { state: "Stopping", hint: "Hold Stop until the oil light comes on", next: "stop", dot: "warn" };
    if (c.running && c.cranking) return { state: "Caught", hint: "Let go of Start", next: null, dot: "warn" };
    // The brake air low with the engine running (#359): the brakes hold and
    // there is no power until the compressor pumps it past the mark.
    if (c.running && airLow(c)) {
      const s = Math.max(1, Math.ceil((AIR_LOW_SHARE - c.reservoir) * AIR_PUMP_SECONDS));
      return { state: "Pumping up air", hint: `Brakes held, no power: air up in about ${s} s${c.engineRun ? "" : ". Next: engine control to Run"}`,
               next: c.engineRun ? null : "engineRun", dot: "warn" };
    }
    if (c.running && !c.engineRun) return { state: "Running at Idle", hint: "Next: engine control to Run. To stop: hold Stop", next: "engineRun", dot: "warn" };
    if (c.running && !engineAnswers(c)) return { state: "Warming up", hint: `The throttle waits for warm water: ${warm}. Skip covers it`, next: null, dot: "warn" };
    if (c.running) return { state: "Running", hint: "To stop: Idle, then hold Stop", next: "engineRun", dot: "on" };
    if (c.cranking) return { state: "Cranking", hint: "Hold Start until the oil light goes out", next: "start", dot: "warn" };
    if (c.rpm > 0) return { state: "Stopping", hint: "Wait for the engine to stop turning", next: null, dot: "" };
    const off = { state: "Stopped", dot: "" };
    if (!c.battery) return { ...off, hint: "Next: battery on", next: "battery" };
    if (!c.fuelPump) return { ...off, hint: "Next: fuel pump on, or battery off to finish", next: "fuelPump" };
    if (c.fuel <= 0) return { ...off, hint: "No fuel: the tank is dry", next: null };
    if (c.fuelPressure < 1) return { ...off, hint: "Fuel pressure building…", next: null };
    if (c.engineRun) return { ...off, hint: "Next: engine control to Idle", next: "engineRun" };
    if (c.throttle) return { ...off, hint: "Next: throttle to idle", next: null };
    return { ...off, hint: "Next: hold Start. Or fuel pump off, then battery off, to finish", next: "start" };
  }
  // Where the open panel covers the notice line, as on a short phone, the
  // notice is read in the hint's place while it shows (#359): when the
  // panel's top is above the notice's last line (its box less the 4 px
  // padding under it). The hint stays set, hidden, in the same cell as the
  // notice, so the line is as tall as the taller of the two and the echo
  // never changes the panel's height. Whether it covers is settled once
  // for each notice, as the panel opens or the notice comes, read after
  // the rest of the panel is set for the frame. Retunable.
  let echo = { notice: null, covers: false };
  function noticeCovered() {
    if (!engineOpen || !state.notice) { echo = { notice: null, covers: false }; return false; }
    if (echo.notice !== state.notice) {
      const nb = noticeBox();
      echo = { notice: state.notice, covers: !!nb && enginePanel.offsetTop < nb.y1 - 4 };
    }
    return echo.covers;
  }
  function renderEngine() {
    const c = playerLoco().controls, steps = enginePanelSteps(c);
    if (hudChanged(engineBtn, "class", steps.dot)) engineBtn.className = steps.dot;
    setClass(enginePanel, "open", engineOpen);
    if (!engineOpen) { noticeCovered(); return; }
    setText(panelEls.state, steps.state);
    setStyle(panelEls.fuel, "width", dialWidth(c.fuelPressure));
    setClass(panelEls.oil, "on", (c.battery || c.running) && c.oil < OIL_LIGHT_SHARE);
    setStyle(panelEls.water, "width", dialWidth(Math.max(0, Math.min(1, (c.water - WATER_COLD_C) / (WATER_RUN_C - WATER_COLD_C)))));
    setText(panelEls.waterText, `${Math.floor(c.water)} °C`);
    setStyle(panelEls.air, "width", dialWidth(Math.max(0, Math.min(1, c.reservoir))));
    setClass(panelEls.air, "low", airLow(c));
    setText(panelEls.rpm, `${Math.round(c.rpm)} rpm`);
    const states = { battery: c.battery ? "On" : "Off", fuelPump: c.fuelPump ? "On" : "Off", engineRun: c.engineRun ? "Run · MARCHA" : "Idle",
                     start: c.cranking ? "Held" : "Hold", stop: c.stopping ? "Held" : "Hold" };
    for (const k in panelEls.buttons) {
      const b = panelEls.buttons[k];
      setText(panelEls.buttonStates[k], states[k]);
      setClass(b, "on", k === "start" ? c.cranking : k === "stop" ? c.stopping : !!c[k]);
      setClass(b, "next", steps.next === k);
    }
    const echoed = noticeCovered();
    setText(panelEls.hintText, steps.hint);
    setText(panelEls.noticeText, echoed ? state.notice.text : "");
    setClass(panelEls.hint, "notice", echoed);
  }
  engineBtn.addEventListener("pointerdown", e => {
    e.preventDefault();
    engineOpen = !engineOpen; sheet = null; menuFor = null; switchMenu = null; cardFor = null;
    if (skipOpen) closeSkipMenu();
  });
  enginePanel.addEventListener("pointerdown", e => {
    const b = e.target.closest("button");
    if (!b) return;
    e.preventDefault();
    if (b.dataset.act === "close") { engineOpen = false; return; }
    if (b.dataset.ctl) unlessPaused(() => setPanelSwitch(b.dataset.ctl, !playerLoco().controls[b.dataset.ctl]))();
    else if (b.dataset.hold && !paused && !engineHeld) {     // one held at a time; a second finger does nothing
      engineHeld = { hold: b.dataset.hold, pointer: e.pointerId };
      (engineHeld.hold === "start" ? setStart : setStop)(true);
    }
  });
  // Only the finger that pressed it lets it go (or the page losing focus).
  const letGoEngine = e => {
    if (!engineHeld || (e && e.pointerId !== undefined && e.pointerId !== engineHeld.pointer)) return;
    (engineHeld.hold === "start" ? setStart : setStop)(false);
    engineHeld = null;
  };
  for (const ev of ["pointerup", "pointercancel"]) window.addEventListener(ev, letGoEngine);
  window.addEventListener("blur", () => letGoEngine(null));

  // The dev overlay (#42): a long press of DEV_PRESS_SECONDS on the version
  // number turns it on or off; a tap on the panel's header folds it; Save
  // state downloads the yard as it stands, for a bug report. None of it is
  // an action, so all of it works while paused.
  let devPress = null;
  versionEl.addEventListener("pointerdown", e => {
    e.preventDefault();
    clearTimeout(devPress);
    devPress = setTimeout(() => { devPress = null; dev.on = !dev.on; dev.folded = false; }, DEV_PRESS_SECONDS * 1000);
  });
  for (const type of ["pointerup", "pointercancel", "pointerleave"]) versionEl.addEventListener(type, () => { clearTimeout(devPress); devPress = null; });
  versionEl.addEventListener("contextmenu", e => e.preventDefault());   // a long press opens no menu
  devHead.addEventListener("pointerdown", e => { e.preventDefault(); dev.folded = !dev.folded; });
  document.getElementById("devSave").addEventListener("click", () => {
    const a = document.createElement("a"), t = Math.floor(state.clock);
    a.href = URL.createObjectURL(new Blob([saveFileText()], { type: "application/json" }));
    a.download = `switching-yard-v${GAME_CONFIG.VERSION}-day${dayOf(t)}-${clockText(t).replace(":", "")}.json`;
    document.body.appendChild(a); a.click(); a.remove();
    setTimeout(() => URL.revokeObjectURL(a.href), 1000);
  });

  // The yard is saved every SAVE_SECONDS of play, counted in steps.
  let last = performance.now(), acc = 0, sinceSave = 0;
  function frame(now) {
    acc = paused ? 0 : acc + Math.min((now - last) / 1000, STEP_SECONDS * MAX_STEPS_PER_FRAME);
    last = now;
    while (acc >= STEP_SECONDS) { step(STEP_SECONDS); acc -= STEP_SECONDS; sinceSave += STEP_SECONDS; }
    if (sinceSave >= SAVE_SECONDS) { saveYard(); sinceSave = 0; }
    // A notice that buzzes (#37) vibrates the phone once, where the browser
    // can: Safari on iOS has no web vibration, so there it's the notice alone.
    if (state.notice && state.notice.buzz) { state.notice.buzz = false; if (navigator.vibrate) navigator.vibrate(SLACK_BUZZ_MS); }
    // Whether the HUD's words are due this frame (#393).
    const size = `${screenW}x${screenH}`;
    hudDue = hudStale || size !== hudSize || now - hudAt >= HUD_REFRESH_SECONDS * 1000;
    if (hudDue) { hudStale = false; hudSize = size; hudAt = now; }
    render();
    hudDue = true;
    sound();
    requestAnimationFrame(frame);
  }
  requestAnimationFrame(frame);

