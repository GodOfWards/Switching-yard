  // ==================================================
  // RENDERING
  // ==================================================
  // Canvas colours, matched to the page's CSS palette. Rolling stock keeps
  // its own colours in WORLD DATA.
  const PALETTE = {
    bg: "#000",
    trackFar: "#777d80",   // track as one line, zoomed out: steel grey
    trackSet: "#a4aaac",   // zoomed out, a leg a switch is set to, to the next switch or buffer (#29); retunable
    trackUnset: "#45494b", // zoomed out, a leg it isn't set to, greyed (#29); retunable
    ties: "#484039",       // dark, so the rails lead and the ties are texture
    rails: "#b5b9b7",
    buffer: "#d6d0c4",
    switchEdge: "#000",
    switchNormal: "#38b96b",
    switchReversed: "#d4a052", // ochre, the CSS --warn
    light: "#ecebe7",      // cab, hand-brake band, notices
    accent: "#829c85",     // reverser arrow, Paused; the CSS --accent
    pausedFill: "rgba(23, 27, 25, 0.88)",  // behind Paused, as the chips; the CSS --overlay
    air: "#78afc4",
    north: "#a0aaa2",      // the CSS --muted
    ballast: "#292b2a",    // under the running tracks, setting them apart from the yard's
    signalClear: "#38b96b",
    signalDanger: "#e54840",
    label: "#252927",      // a yard track's number disc
    mapRunning: "#5c6264",  // the Map: the running tracks, darker than the yard's
    mapClosed: "#545859",   // the Map: a closed line, dashed
    mapOther: "#3f4344",    // the Map: another yard's lines (#159), fainter than the yard's own
    mapOtherLabel: "#7a827c",  // the Map: their destinations, dimmer than the yard's own labels
    mapFrameFill: "rgba(130, 156, 133, 0.13)",  // the Map: what play shows, the accent faintly
    pit: "#161817",        // the turntable's pit (#21), a little lighter than the ground
    pitRim: "#5c6264",     // its ring wall
    labelBlue: "#3f7fe8",  // a bad-order label (#273), blue: do not load; retunable
    labelRed: "#e54840",   // red: do not move; the signal's danger red
  };
  const canvas = document.getElementById("yard");
  // What is drawn on: the yard's canvas, but the track layer's own while
  // it is being drawn (#390).
  let ctx = canvas.getContext("2d");
  const readoutText = document.getElementById("readoutText"), fuelGauge = document.getElementById("fuelGauge");
  const versionEl = document.getElementById("version");
  versionEl.textContent = `v${GAME_CONFIG.VERSION}`;
  const followBtn = document.getElementById("followBtn");
  const zoomEl = document.getElementById("zoom");
  const mapBtn = document.getElementById("mapBtn");
  const pauseBtn = document.getElementById("pauseBtn");
  const levers = { rev: document.getElementById("revLever"), thr: document.getElementById("thrLever"), lb: document.getElementById("lbLever"),
                   tb: document.getElementById("tbLever") };
  const loadMeter = document.getElementById("loadMeter"), slipLight = document.getElementById("slipLight");
  const sandBtn = document.getElementById("sandBtn");
  // The load meter's face (#117): its scale to LOAD_METER_MAX, a red mark
  // at continuous and a tick for each of LOAD_METER_BANDS past it.
  const meterAt = r => `${Math.min(1, r / LOAD_METER_MAX) * 100}%`;
  loadMeter.innerHTML = `<span class="label">Load<b></b></span><div class="dial"><i></i>` +
    LOAD_METER_BANDS.map(b => `<s style="left:${meterAt(b.r)}"></s>`).join("") + `<u style="left:${meterAt(1)}"></u></div>`;
  const loadNeedle = loadMeter.querySelector("i"), loadText = loadMeter.querySelector("b");

  // Points every few metres along a stretch of a segment, from `s0` to `s1`,
  // for drawing it. A straight needs only its ends.
  function trackPoints(segId, s0, s1) {
    const n = SHAPES[segId].radius ? Math.max(1, Math.ceil(Math.abs(s1 - s0) / 2)) : 1, out = [];
    for (let i = 0; i <= n; i++) out.push(pointOn(segId, s0 + (s1 - s0) * i / n));
    return out;
  }

  // World bounds, from WORLD DATA, once. Curves can bow out past their nodes.
  // BOUNDS holds all the track, which the camera can pan over; YARD_BOUNDS
  // the track but the running tracks, which the Map's first step fits
  // the screen, so the main line runs on off it.
  function boundsOf(ids) {
    const pts = ids.flatMap(id => trackPoints(id, 0, segmentLength(id)));
    const xs = pts.map(p => p.x), ys = pts.map(p => p.y);
    return { minX: Math.min(...xs) - VIEW_MARGIN, maxX: Math.max(...xs) + VIEW_MARGIN,
             minY: Math.min(...ys) - VIEW_MARGIN, maxY: Math.max(...ys) + VIEW_MARGIN };
  }
  const BOUNDS = boundsOf(Object.keys(SEGMENTS));
  // Where each shunting-limit board stands (#268), once: on the left of
  // the line facing the edge, as FA put its signals and boards (RITO art.
  // 107, 453 a 2), on a post BOARD_POST
  // long, unless that brings it within BOARD_CLEAR of another track or
  // another board, as at Rufino's west end, where yard track 1, the main,
  // SM-10 and the loop end close side by side; then on a post
  // BOARD_POST_SHORT long, or on the right. Every way of setting them is
  // tried: the one with every board clear and the fewest on the right,
  // then the fewest short, wins, or failing that the one whose closest
  // board stands clearest. `side` is the world offset from the track to
  // the post's foot, 2 m out, and `post` its length. Implementation
  // choice, retunable.
  const BOARD_POST = 3.5, BOARD_POST_SHORT = 1.5, BOARD_CLEAR = 3, BOARD_GROUP = 30;
  const BOARD_SPOTS = {};
  {
    const samples = Object.keys(SEGMENTS).flatMap(seg => {
      const out = [];
      for (let s = 0, len = segmentLength(seg); s <= len; s += 1) out.push(pointOn(seg, s));
      return out;
    });
    const near = (a, pts) => Math.min(...pts.map(q => Math.hypot(q.x - a.x, q.y - a.y)));
    // Each board's four choices, left or right, long post or short: where
    // the board stands, how clear of track it is, and what it costs.
    const choices = Object.keys(EDGE_BOARDS).map(edge => {
      const b = EDGE_BOARDS[edge], p = pointOn(b.seg, b.s), left = { x: p.uy * b.travel, y: -p.ux * b.travel };
      return [left, { x: -left.x, y: -left.y }].flatMap((side, right) => [BOARD_POST, BOARD_POST_SHORT].map((post, short) => {
        const top = { x: p.x + side.x * (2 + post), y: p.y + side.y * (2 + post) };
        return { edge, p, side, post, top, clear: near(top, samples), cost: right * 10 + short };
      }));
    });
    // Boards within BOARD_GROUP of each other are set together; groups
    // apart can't crowd each other, so each is tried on its own.
    const groups = [];
    for (const c of choices) {
      const g = groups.find(g => g.some(o => Math.hypot(o[0].p.x - c[0].p.x, o[0].p.y - c[0].p.y) < BOARD_GROUP));
      if (g) g.push(c); else groups.push([c]);
    }
    for (const group of groups) {
      let best = null;
      for (let code = 0; code < 4 ** group.length; code++) {
        const pick = group.map((c, i) => c[Math.floor(code / 4 ** i) % 4]);
        const clear = Math.min(...pick.map((c, i) => Math.min(c.clear, ...pick.filter((_, j) => j !== i).map(o => Math.hypot(o.top.x - c.top.x, o.top.y - c.top.y)))));
        const score = clear >= BOARD_CLEAR ? 1e6 - pick.reduce((n, c) => n + c.cost, 0) : clear;
        if (!best || score > best.score) best = { pick, score };
      }
      for (const c of best.pick) BOARD_SPOTS[c.edge] = { p: c.p, side: c.side, post: c.post };
    }
  }
  // Each switch's legs, each walked to the next switch or buffer (#29),
  // once, from WORLD DATA: LEG_REACH[switch][leg] is the stretch a run off
  // the points that way passes, its segments in order, each with the end
  // it is entered at, and how far of it the switch speaks for. A stretch
  // that is a leg of the switch at its far end too (a crossover, a yard
  // track with points at both ends) is shared: each switch speaks for the
  // half nearer it.
  const LEG_REACH = {};
  for (const id in SWITCHES) {
    LEG_REACH[id] = {};
    for (const leg of SWITCHES[id].legs) {
      const segs = [];
      let node = id, length = 0;
      for (let seg = leg; seg && !segs.some(e => e.seg === seg);) {
        const fromA = SEGMENTS[seg].a === node;
        segs.push({ seg, fromA });
        length += segmentLength(seg);
        node = fromA ? SEGMENTS[seg].b : SEGMENTS[seg].a;
        if (SWITCHES[node] || SEGMENTS_AT[node].length !== 2) break;
        seg = SEGMENTS_AT[node].find(s => s !== seg);
      }
      const last = segs[segs.length - 1].seg, shared = node !== id && SWITCHES[node] && SWITCHES[node].legs.includes(last);
      LEG_REACH[id][leg] = { segs, reach: shared ? length / 2 : length };
    }
  }
  const YARD_BOUNDS = boundsOf(Object.keys(SEGMENTS).filter(id => !RUNNING.has(id)));
  // Each segment's world box, once, its curve's bow counted, so drawYard()
  // can skip what lies off the screen (#352): Palmira's east end has over
  // three times Junín's track.
  const SEGMENT_BOXES = {};
  for (const id in SEGMENTS) {
    const pts = trackPoints(id, 0, segmentLength(id)), xs = pts.map(p => p.x), ys = pts.map(p => p.y);
    SEGMENT_BOXES[id] = { minX: Math.min(...xs), maxX: Math.max(...xs), minY: Math.min(...ys), maxY: Math.max(...ys) };
  }
  // How far round the screen drawYard() still draws (#352), in px and in
  // metres: past the widest thing it draws at a segment or a switch, the
  // ballast, a target and its padlock (px), a buffer stop and the bow of a
  // curve between the points it is drawn through (m). Generous, as
  // drawing a little too much costs little. Implementation choice,
  // retunable.
  const CULL_PAD_PX = 60, CULL_PAD_M = 10;
  // The world box holding the screen and `px` px round it, then `m` metres
  // more, in this view: wider than the screen when the view is turned off
  // square, never narrower. worldBox() is the same for any box on the
  // screen, (x0, y0) to (x1, y1).
  function worldBox(x0, y0, x1, y1, m) {
    const cs = [[x0, y0], [x1, y0], [x0, y1], [x1, y1]].map(([x, y]) => view.toWorld(x, y));
    const xs = cs.map(p => p.x), ys = cs.map(p => p.y);
    return { minX: Math.min(...xs) - m, maxX: Math.max(...xs) + m, minY: Math.min(...ys) - m, maxY: Math.max(...ys) + m };
  }
  const screenWorldBox = (px, m) => worldBox(-px, -px, screenW + px, screenH + px, m);
  // What of a straight segment's stretch, `s0` to `s1`, lies inside world
  // box `b`, as [from, to] along the segment, or null when none of it
  // does; a curve's stretch is given whole. drawTrackBed() draws only
  // the ties on that (#390): Palmira's main runs straight for kilometres.
  function stretchInside(id, s0, s1, b) {
    if (SHAPES[id].radius) return [s0, s1];
    const p = pointOn(id, s0), q = pointOn(id, s1);
    let t0 = 0, t1 = 1;
    for (const [d, lo, hi] of [[q.x - p.x, b.minX - p.x, b.maxX - p.x], [q.y - p.y, b.minY - p.y, b.maxY - p.y]]) {
      if (d === 0) { if (lo > 0 || hi < 0) return null; continue; }
      t0 = Math.max(t0, Math.min(lo / d, hi / d)); t1 = Math.min(t1, Math.max(lo / d, hi / d));
    }
    return t0 < t1 ? [s0 + (s1 - s0) * t0, s0 + (s1 - s0) * t1] : null;
  }
  const boxesMeet = (a, b) => a.minX <= b.maxX && a.maxX >= b.minX && a.minY <= b.maxY && a.maxY >= b.minY;
  const inBox = (p, b) => p.x >= b.minX && p.x <= b.maxX && p.y >= b.minY && p.y <= b.maxY;

  // What the screen shows. In play, ZOOM_LEVELS[zoom] px per metre,
  // following the player's loco until a drag pans it to (cx, cy). `map` is
  // the Map's step out (#53), 1 to MAP_STEPS, or 0 in play.
  // `twist` is the player's own turn of the play view (#96), radians
  // clockwise on screen, on top of the automatic quarter turn; a two-finger
  // twist sets it and a tap on the north arrow puts it back to 0. It isn't
  // saved, so each session starts from the automatic turn.
  // `lead` is how far the view runs ahead of the loco it follows (#407): a
  // world vector, at most 1 long, in the direction the loco last ran, eased
  // on the game's clock; `at` is the loco's point and the clock it was taken at.
  const camera = { zoom: START_ZOOM, follow: true, cx: 0, cy: 0, map: 0, twist: 0, lead: { x: 0, y: 0, at: null } };
  // The north arrow, in the top right corner: its centre from the right
  // and the top, and its size, in CSS px. The switch names, the dev labels
  // and the track discs (#333) keep clear of northArrowBox(), the arrow
  // and its N wherever it points (#136).
  const NORTH_ARROW = { right: 26, top: 34, size: 10 };
  const northArrowBox = () => {
    const A = NORTH_ARROW, r = A.size * 2 + 8;
    return { x0: screenW - A.right - r, x1: screenW - A.right + r, y0: A.top - r, y1: A.top + r };
  };
  // A notice (#277): centred under the clock, within the screen's width
  // less NOTICE.margin each side, which keeps it clear of the zoom buttons
  // as the clock bar is (#clockBar); one too wide wraps at a space onto
  // further lines, NOTICE.lines at most, the last cut with an ellipsis if
  // still too long. Three lines, so the longest notices are read whole on
  // a phone 320 px wide (#301). In CSS px. Retunable.
  const NOTICE = { margin: 52, lines: 3, lineHeight: 19, font: "600 15px system-ui, sans-serif" };

  // A yard wider than it is tall, on a screen taller than it is wide, is
  // turned a quarter anticlockwise: +x runs up the screen and +y runs right.
  function yardTurned(w, h) {
    return (h > w) === (YARD_BOUNDS.maxX - YARD_BOUNDS.minX > YARD_BOUNDS.maxY - YARD_BOUNDS.minY);
  }
  // The world↔screen mappings for a canvas of w×h CSS px: toScreen(x, y)
  // and its inverse toWorld(sx, sy). `key` is all a view maps by, as text:
  // two views with the same key map the same (#394).
  const makeView = (w, h) => camera.map ? makeMapView(w, h) : makePlayView(w, h);
  // Play: the view centres on the camera's point, which stays inside
  // BOUNDS, so the track never leaves the screen. Following, that point is
  // the loco, led toward where it runs (#407): standing, the view holds
  // where the last run left it. The view turns by `angle`, clockwise on
  // screen: the automatic quarter turn (−90°, so +x runs up the screen) and
  // the player's twist (#96).
  function makePlayView(w, h) {
    const turned = yardTurned(w, h), k = ZOOM_LEVELS[camera.zoom];
    const angle = (turned ? -Math.PI / 2 : 0) + camera.twist;
    // Rounded, so the automatic turns map exactly as before.
    const cos = Math.round(Math.cos(angle) * 1e12) / 1e12, sin = Math.round(Math.sin(angle) * 1e12) / 1e12;
    const loco = playerLoco(), p = pointOn(loco.seg, loco.s), lead = camera.lead, now = state.clock;
    // The lead eases toward the way the loco moved since the last view,
    // while it runs; a jump leaves it be. Worked out in play, followed or
    // not, so ◎ finds it current. Timed on the game's clock, which moves
    // only by the fixed steps, so the ease and the move always cover the
    // same steps whatever the screen's refresh rate, and a pause, a stall
    // or a hidden tab doesn't move it (#408 review).
    if (lead.at && now > lead.at.t) {
      const dt = now - lead.at.t, mx = p.x - lead.at.x, my = p.y - lead.at.y, moved = Math.hypot(mx, my);
      // More clock than a frame runs (a skip, a load) is a jump too.
      const run = dt <= STEP_SECONDS * (MAX_STEPS_PER_FRAME + 0.5) && moved <= LOCO_MAX_SPEED * dt * CAMERA_LEAD_JUMP;
      if (moved > 0 && Math.abs(loco.speed) > CAMERA_LEAD_MOVING && run) {
        const a = 1 - Math.exp(-dt / CAMERA_LEAD_EASE);
        lead.x += (mx / moved - lead.x) * a;
        lead.y += (my / moved - lead.y) * a;
      }
    }
    if (!lead.at || now !== lead.at.t) lead.at = { x: p.x, y: p.y, t: now };
    let cx = camera.cx, cy = camera.cy;
    if (camera.follow) {
      // On screen the lead runs (ux, uy); it reaches CAMERA_LEAD_SHARE of
      // the way to the screen's edge that way, at any zoom or turn.
      const ux = lead.x * cos - lead.y * sin, uy = lead.x * sin + lead.y * cos, len = Math.hypot(ux, uy);
      const edge = len ? Math.min(Math.abs(ux) > 1e-9 ? w / 2 / Math.abs(ux / len) : Infinity,
                                  Math.abs(uy) > 1e-9 ? h / 2 / Math.abs(uy / len) : Infinity) : 0;
      const far = CAMERA_LEAD_SHARE * edge / k;
      cx = p.x + lead.x * far; cy = p.y + lead.y * far;
    }
    cx = Math.max(BOUNDS.minX, Math.min(BOUNDS.maxX, cx));
    cy = Math.max(BOUNDS.minY, Math.min(BOUNDS.maxY, cy));
    return {
      k, turned, angle, cx, cy, key: `${w}x${h} ${k} ${angle} ${cx} ${cy}`,
      toScreen: (x, y) => ({ x: w / 2 + ((x - cx) * cos - (y - cy) * sin) * k, y: h / 2 + ((x - cx) * sin + (y - cy) * cos) * k }),
      toWorld: (sx, sy) => {
        const dx = (sx - w / 2) / k, dy = (sy - h / 2) / k;
        return { x: cx + dx * cos + dy * sin, y: cy - dx * sin + dy * cos };
      },
    };
  }
  // The Map, kept clear of the buttons and the clock: MAP_INSET is the room
  // left at the top, right, bottom and left, in CSS px. At the bottom that
  // is the row of the Engine and Jobs buttons, 52, and the Map's title
  // above it, MAP_TITLE_LINE (#364).
  const MAP_TITLE_LINE = 18;   // px; retunable
  const MAP_INSET = { top: 56, right: 16, bottom: 52 + MAP_TITLE_LINE, left: 52 };
  // Step 3 leaves more room at the sides for the names at the lines' ends.
  const MAP_LABEL_ROOM = 48;
  // Step 3's labels keep off lines: what a px of line under a label costs,
  // against a px² of another label (5) or the far places' 200 (#159;
  // retunable).
  const MAP_LABEL_ON_LINE = 8;
  // Step 1 is the yard turned as play is, fitted, and widened across the
  // yard (k along it, ka across) so its tracks come apart. Steps 2 and up
  // are north up, fitted to their points (mapPoints()).
  function makeMapView(w, h) {
    const side = camera.map === 3 ? MAP_LABEL_ROOM : 0;
    const M = { ...MAP_INSET, left: MAP_INSET.left + side, right: MAP_INSET.right + side };
    const aw = w - M.left - M.right, ah = h - M.top - M.bottom;
    if (camera.map === 1) {
      const B = YARD_BOUNDS, along = B.maxX - B.minX, across = B.maxY - B.minY, turned = yardTurned(w, h);
      const roomAlong = turned ? ah : aw, roomAcross = turned ? aw : ah;
      const k = Math.min(roomAlong / along, roomAcross / across);
      const ka = Math.max(k, Math.min(MAP_WIDEN_MAX * k, roomAcross / across));
      const oa = (turned ? M.top : M.left) + (roomAlong - along * k) / 2;
      const oc = (turned ? M.left : M.top) + (roomAcross - across * ka) / 2;
      return {
        k, ka, turned, key: `map1 ${w}x${h}`,
        toScreen: turned
          ? (x, y) => ({ x: oc + (y - B.minY) * ka, y: oa + (B.maxX - x) * k })
          : (x, y) => ({ x: oa + (x - B.minX) * k, y: oc + (y - B.minY) * ka }),
        toWorld: turned
          ? (sx, sy) => ({ x: B.maxX - (sy - oa) / k, y: B.minY + (sx - oc) / ka })
          : (sx, sy) => ({ x: B.minX + (sx - oa) / k, y: B.minY + (sy - oc) / ka }),
      };
    }
    // North up: east (E) runs right, north (NORTH) up the screen.
    const E = { x: -NORTH.y, y: NORTH.x }, en = p => ({ e: p.x * E.x + p.y * E.y, n: p.x * NORTH.x + p.y * NORTH.y });
    const pts = mapPoints(camera.map).map(en), es = pts.map(p => p.e), ns = pts.map(p => p.n);
    const e0 = Math.min(...es), e1 = Math.max(...es), n0 = Math.min(...ns), n1 = Math.max(...ns);
    const k = Math.min(aw / (e1 - e0), ah / (n1 - n0));
    const ox = M.left + (aw - (e1 - e0) * k) / 2, oy = M.top + (ah - (n1 - n0) * k) / 2;
    return {
      k, turned: false, key: `map${camera.map} ${w}x${h}`,
      toScreen: (x, y) => { const q = en({ x, y }); return { x: ox + (q.e - e0) * k, y: oy + (n1 - q.n) * k }; },
      toWorld: (sx, sy) => { const e = e0 + (sx - ox) / k, n = n1 - (sy - oy) / k; return { x: e * E.x + n * NORTH.x, y: e * E.y + n * NORTH.y }; },
    };
  }
  // The other yards as this yard's Map sees them (#159).
  const NEIGHBOURS = NEIGHBOUR_LINES[YARD_ID] || [];
  // What a north-up step of the Map fits: step 2 the track, step 3 the lines
  // out of the yard's station as well, and the other yards' (#159).
  const TRACK_ENDS = Object.keys(SEGMENTS).flatMap(id => [pointOn(id, 0), pointOn(id, segmentLength(id))]);
  const NETWORK_POINTS = NETWORK_LINES.concat(NEIGHBOURS.flatMap(n => n.lines)).flatMap(l => l.points.map(([x, y]) => ({ x, y })));
  const mapPoints = step => step === 2 ? TRACK_ENDS : TRACK_ENDS.concat(NETWORK_POINTS);
  // `pixelRatio` is the canvas's px to a CSS px, as resize() set it.
  let screenW = 1, screenH = 1, pixelRatio = 1, view = makeView(1, 1);
  // The view as makeView() last made it, kept while a frame's is the same
  // (render()), and the frames drawn so far: what is worked out once for
  // each view or once a frame is kept by them (#394).
  let madeView = view, frameNo = 0;
  // Whether two lists of screen boxes are the same boxes in the same order.
  const sameBoxes = (a, b) => a.length === b.length && a.every((p, i) => p.x0 === b[i].x0 && p.x1 === b[i].x1 && p.y0 === b[i].y0 && p.y1 === b[i].y1);

  function resize() {
    const r = canvas.getBoundingClientRect(), dpr = window.devicePixelRatio || 1;
    canvas.width = Math.round(r.width * dpr);
    canvas.height = Math.round(r.height * dpr);
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    screenW = r.width; screenH = r.height; pixelRatio = dpr;
  }
  new ResizeObserver(resize).observe(canvas);

  function line(x1, y1, x2, y2, colour, width) {
    const a = view.toScreen(x1, y1), b = view.toScreen(x2, y2);
    ctx.strokeStyle = colour; ctx.lineWidth = width;
    ctx.beginPath(); ctx.moveTo(a.x, a.y); ctx.lineTo(b.x, b.y); ctx.stroke();
  }
  // The length of the piece a to q inside box b (Liang–Barsky clipping).
  function lengthInside(a, q, b) {
    const dx = q.x - a.x, dy = q.y - a.y;
    if (Math.max(a.x, q.x) < b.x0 || Math.min(a.x, q.x) > b.x1 || Math.max(a.y, q.y) < b.y0 || Math.min(a.y, q.y) > b.y1) return 0;
    let t0 = 0, t1 = 1;
    const clip = (p, r) => {
      if (p === 0) return r >= 0;
      const t = r / p;
      if (p < 0) t0 = Math.max(t0, t); else t1 = Math.min(t1, t);
      return t0 < t1;
    };
    if (!clip(-dx, a.x - b.x0) || !clip(dx, b.x1 - a.x) || !clip(-dy, a.y - b.y0) || !clip(dy, b.y1 - a.y)) return 0;
    return (t1 - t0) * Math.hypot(dx, dy);
  }
  // All the track as straight pieces, world points [a, q] and the segment's
  // id, once: what the switch names (#203) and padlocks (#227) keep off. Curves go in pieces of up to 8 m, off the
  // arc by under 0.2 m on the sharpest yard curve: finer than a label needs.
  const TRACK_PIECES = Object.keys(SEGMENTS).flatMap(id => {
    const len = segmentLength(id), n = SHAPES[id].radius ? Math.ceil(len / 8) : 1, out = [];
    for (let i = 0; i < n; i++) out.push([pointOn(id, len * i / n), pointOn(id, len * (i + 1) / n), id]);
    return out;
  });
  // The pieces on the screen in this view, filed in a grid of PIECE_CELL px
  // squares by where they run, and how much of them lies inside a screen
  // box: trackInside(b), leaving out the segments in the set `skip`.
  const PIECE_CELL = 32;
  let pieceMemo = { view: null, grid: null };
  function trackInside(b, skip = null) {
    if (pieceMemo.view !== view) {
      const grid = new Map(), cell = v => Math.floor(v / PIECE_CELL);
      for (const [a, q, id] of TRACK_PIECES) {
        const A = view.toScreen(a.x, a.y), Q = view.toScreen(q.x, q.y), piece = [A, Q, id];
        const x0 = Math.max(-PIECE_CELL, Math.min(A.x, Q.x)), x1 = Math.min(screenW + PIECE_CELL, Math.max(A.x, Q.x));
        const y0 = Math.max(-PIECE_CELL, Math.min(A.y, Q.y)), y1 = Math.min(screenH + PIECE_CELL, Math.max(A.y, Q.y));
        if (x0 > x1 || y0 > y1) continue;   // off the screen
        for (let i = cell(x0); i <= cell(x1); i++) for (let j = cell(y0); j <= cell(y1); j++) {
          const key = i * 4096 + j;
          if (!grid.has(key)) grid.set(key, []);
          grid.get(key).push(piece);
        }
      }
      pieceMemo = { view, grid };
    }
    const cell = v => Math.floor(v / PIECE_CELL), seen = new Set();
    let sum = 0;
    for (let i = cell(b.x0); i <= cell(b.x1); i++) for (let j = cell(b.y0); j <= cell(b.y1); j++)
      for (const piece of pieceMemo.grid.get(i * 4096 + j) || []) {
        if (seen.has(piece) || (skip && skip.has(piece[2]))) continue;
        seen.add(piece); sum += lengthInside(piece[0], piece[1], b);
      }
    return sum;
  }
  function polyline(points, colour, width) {
    ctx.strokeStyle = colour; ctx.lineWidth = width;
    ctx.beginPath();
    points.forEach((p, i) => { const c = view.toScreen(p.x, p.y); i ? ctx.lineTo(c.x, c.y) : ctx.moveTo(c.x, c.y); });
    ctx.stroke();
  }
  const endPoint = e => pointOn(e.seg, e.s);
  // A point `d` metres from `p` toward `q`.
  function toward(p, q, d) {
    const len = Math.hypot(q.x - p.x, q.y - p.y) || 1;
    return { x: p.x + (q.x - p.x) * d / len, y: p.y + (q.y - p.y) * d / len };
  }
  // Where each coupling is: the joint behind every vehicle but a train's
  // last, `hooked`; and where two trains' ends meet uncoupled, between them,
  // with the `gap` between their buffers.
  function couplings() {
    const out = [];
    for (const id in state.trains) {
      const t = state.trains[id];
      for (let i = 0; i < t.vehicles.length - 1; i++) {
        const v = state.vehicles[t.vehicles[i]];
        out.push({ vehicle: v.id, key: pairKey(v.id, t.vehicles[i + 1]), hooked: true, at: endPoint(vehicleEnds(v).tail) });
      }
    }
    for (const m of meetings()) {
      const p = endPoint(trainEnds(m.X)[m.xEnd]), q = endPoint(trainEnds(m.Y)[m.yEnd]);
      out.push({ vehicle: m.a, key: m.key, hooked: false, gap: m.gap, at: { x: (p.x + q.x) / 2, y: (p.y + q.y) / 2 } });
    }
    return out;
  }

  // Rolling stock (#169): each kind is drawn from above by its `look`
  // (WORLD DATA), in the vehicle's own frame, in screen px: x across it,
  // −W/2 to W/2, and y along it from its front (a loco's cab end) at 0 to
  // L. `fine` is STOCK_DETAIL_K or closer; `p` its paint (stockPaint());
  // `loaded` whether it carries a load. Flat paint, no shading (Tom,
  // 2026-12-26). An empty box car, hopper or tank, whose load doesn't
  // show from above, keeps the dark core it has zoomed out; an empty
  // gondola shows its floor and an empty flat its bare deck.
  // Implementation choices, retunable.
  const box = (x, y, w, h, colour) => { ctx.fillStyle = colour; ctx.fillRect(x, y, w, h); };
  function roundBox(x, y, w, h, r, colour) {
    ctx.fillStyle = colour; ctx.beginPath();
    if (ctx.roundRect) ctx.roundRect(x, y, w, h, Math.max(0, Math.min(r, w / 2, h / 2))); else ctx.rect(x, y, w, h);
    ctx.fill();
  }
  const hollow = (L, W, k) => box(-W * 0.2, k, W * 0.4, L - 2 * k, PALETTE.bg);
  // Lines across the body every `every` px between y0 and y1, from x0 to x1.
  function ribs(x0, x1, y0, y1, every, colour) {
    ctx.strokeStyle = colour; ctx.lineWidth = 1; ctx.beginPath();
    for (let y = y0 + every; y < y1 - every / 2; y += every) { ctx.moveTo(x0, y); ctx.lineTo(x1, y); }
    ctx.stroke();
  }
  // A loco's cab span when its kind names none, in metres from its cab
  // end: past the end platform and a short hood.
  const DEFAULT_CAB = [2.4, 4.8];
  const STOCK_LOOKS = {
    // Frame and walkways, the red band a line down each side, the yellow
    // short hood, the charcoal cab roof, and the long hood's charcoal roof
    // edged in its yellow sides and end; the end platforms yellow, striped
    // as chevrons close up, with the fans, stack and windscreen.
    loco(L, W, k, fine, p, type) {
      const P = type.paint, plat = Math.min(0.9 * k, L * 0.08), hood = W * 0.7, band = Math.max(1, W * 0.08);
      const [a, b] = type.cab || DEFAULT_CAB, yellow = p.body, roof = p.w(P.roof), r = Math.min(4, k * 0.5), edge = Math.max(1, k * 0.15);
      box(-W / 2, 0, W, L, p.w(P.frame));
      box(-W / 2, plat, band, L - 2 * plat, P.band); box(W / 2 - band, plat, band, L - 2 * plat, P.band);
      roundBox(-hood / 2, plat, hood, a * k - plat, r, yellow);
      box(-W * 0.46, a * k, W * 0.92, (b - a) * k, roof);
      const h0 = (b + 0.15) * k, hl = L - plat - h0;
      roundBox(-hood / 2, h0, hood, hl, r, yellow);
      roundBox(-hood / 2 + edge, h0, hood - 2 * edge, hl - edge, r, roof);
      for (const y of [0, L - plat]) {
        box(-W / 2, y, W, plat, yellow);
        if (!fine) continue;
        ctx.save(); ctx.beginPath(); ctx.rect(-W / 2, y, W, plat); ctx.clip();
        ctx.strokeStyle = P.frame; ctx.lineWidth = Math.max(1, W * 0.1); ctx.beginPath();
        for (let o = -plat; o < W / 2; o += W * 0.32) { ctx.moveTo(o, y); ctx.lineTo(o + plat, y + plat); ctx.moveTo(-o, y); ctx.lineTo(-o - plat, y + plat); }
        ctx.stroke(); ctx.restore();
      }
      if (fine) {
        ctx.fillStyle = shade(P.roof, 0.6); ctx.strokeStyle = shade(P.roof, 1.6); ctx.lineWidth = 1;
        const fr = Math.min(hood * 0.3, 0.65 * k);                                        // two fans, back from the hood's end
        for (const m of [0.9, 2.4]) { ctx.beginPath(); ctx.arc(0, L - plat - m * k, fr, 0, Math.PI * 2); ctx.fill(); ctx.stroke(); }
        box(-hood * 0.12, (b + 2.5) * k, hood * 0.24, 0.6 * k, P.frame);                 // exhaust stack
        box(-W * 0.3, a * k + 0.2 * k, W * 0.6, 0.25 * k, PALETTE.light);                // the windscreen's top edge
      }
    },
    // Roof with dark ends; close up, its ribs and running board.
    boxCar(L, W, k, fine, p, type, loaded) {
      const P = type.paint, e = Math.max(1, 0.3 * k);
      box(-W / 2, 0, W, L, p.body);
      box(-W / 2, 0, W, e, p.w(P.edge)); box(-W / 2, L - e, W, e, p.w(P.edge));
      if (fine) {
        ribs(-W / 2, W / 2, 0, L, k, shade(p.body, 0.86));
        box(-W * 0.09, e, W * 0.18, L - 2 * e, p.w(P.runningBoard));
      }
      if (!loaded) hollow(L, W, k);
    },
    // Roof between the sloped bays at each end, which narrow to the
    // ends; close up, its hatches in a row and a narrow running board.
    hopper(L, W, k, fine, p, type, loaded) {
      const P = type.paint, bay = Math.min(1.3 * k, L * 0.12), tip = W * 0.3;
      box(-W / 2, bay, W, L - 2 * bay, p.body);
      ctx.fillStyle = shade(p.body, 0.72); ctx.beginPath();
      ctx.moveTo(-W / 2, bay); ctx.lineTo(-tip, 0); ctx.lineTo(tip, 0); ctx.lineTo(W / 2, bay);
      ctx.moveTo(-W / 2, L - bay); ctx.lineTo(-tip, L); ctx.lineTo(tip, L); ctx.lineTo(W / 2, L - bay);
      ctx.fill();
      if (fine) {
        box(-W * 0.05, bay, W * 0.1, L - 2 * bay, p.w(P.runningBoard));
        const n = 6, hl = (L - 2 * bay) / n, hatch = shade(p.body, 0.72);
        for (let i = 0; i < n; i++) roundBox(-W * 0.3, bay + i * hl + hl * 0.18, W * 0.6, hl * 0.64, 2, hatch);
      }
      if (!loaded) hollow(L, W, k);
    },
    // Side walls round an open top: the load, or the floor when empty;
    // close up, the walls' ribs.
    gondola(L, W, k, fine, p, type, loaded) {
      const P = type.paint, rim = Math.max(2, W * 0.14);
      box(-W / 2, 0, W, L, p.body);
      box(-W / 2 + rim, rim, W - 2 * rim, L - 2 * rim, p.w(loaded ? P.load : P.floor));
      if (fine) {
        ribs(-W / 2, -W / 2 + rim, 0, L, 1.2 * k, p.w(P.edge));
        ribs(W / 2 - rim, W / 2, 0, L, 1.2 * k, p.w(P.edge));
      }
    },
    // A deck between dark side sills, its load on it; close up, the planks.
    flat(L, W, k, fine, p, type, loaded) {
      const P = type.paint, sill = Math.max(1.5, W * 0.1);
      box(-W / 2, 0, W, L, p.w(P.frame));
      box(-W / 2 + sill, 0, W - 2 * sill, L, p.body);
      if (fine) ribs(-W / 2 + sill, W / 2 - sill, 0, L, 0.6 * k, shade(p.body, 0.82));
      if (loaded) box(-W * 0.35, k, W * 0.7, L - 2 * k, p.w(P.load));
    },
    // A round barrel narrower than the frame, the dome at the middle, and
    // its service's two bands round the barrel where it has them (NEFA 560:
    // one toward each end), the dome then in the bands' colour; close up,
    // the platform round the dome. A sixth in and half a metre wide are the
    // game's choice (the drawing has them over the bogies, about 14% in and
    // 0.8 m wide); retunable.
    tank(L, W, k, fine, p, type, loaded) {
      const P = type.paint, bw = W * 0.82;
      box(-W / 2, 0, W, L, p.w(P.frame));
      roundBox(-bw / 2, 0.5 * k, bw, L - k, bw / 2, p.body);
      if (p.band) for (const at of [L / 6, L * 5 / 6]) box(-bw / 2, at - 0.25 * k, bw, 0.5 * k, p.band);
      if (!loaded) hollow(L, W, k);
      if (fine) box(-W / 2, L / 2 - 0.8 * k, W, 1.6 * k, p.w(P.platform));
      ctx.fillStyle = p.band || shade(p.body, 0.85); ctx.beginPath(); ctx.arc(0, L / 2, bw * 0.28, 0, Math.PI * 2); ctx.fill();
    },
    // Its sides at the edges (a blue body outside, a red stripe), wide
    // enough to tell its livery, the grey roof, its ends and dark gangways; close up, the roof vents.
    coach(L, W, k, fine, p, type) {
      const P = type.paint, lv = p.livery, e = Math.max(1.5, W * 0.17), end = 0.4 * k;
      box(-W / 2, 0, W, L, p.w(lv.side));
      const out = lv.edge ? e * 0.6 : 0;
      if (lv.edge) { box(-W / 2, 0, out, L, p.w(lv.edge)); box(W / 2 - out, 0, out, L, p.w(lv.edge)); }
      if (lv.stripe) { box(-W / 2 + out, 0, e * 0.5, L, lv.stripe); box(W / 2 - out - e * 0.5, 0, e * 0.5, L, lv.stripe); }
      box(-W / 2, 0, W, end, p.w(lv.ends)); box(-W / 2, L - end, W, end, p.w(lv.ends));
      const rw = W - 2 * e - out * 2;
      box(-rw / 2, end, rw, L - 2 * end, p.w(P.roof));
      box(-W * 0.3, 0, W * 0.6, end, P.gangway); box(-W * 0.3, L - end, W * 0.6, end, P.gangway);
      if (fine) { const vent = shade(P.roof, 0.7); for (let y = 2.5 * k; y < L - 2 * k; y += 2.5 * k) box(-W * 0.08, y, W * 0.16, 0.5 * k, vent); }
    },
  };
  // A colour scaled by `f`, kept, as there are only a few.
  const shades = new Map();
  function shade(hex, f) {
    const key = hex + f;
    let out = shades.get(key);
    if (!out) {
      const v = parseInt(hex.slice(1), 16);
      out = "#" + [v >> 16, v >> 8 & 255, v & 255].map(c => Math.max(0, Math.min(255, Math.round(c * f))).toString(16).padStart(2, "0")).join("");
      shades.set(key, out);
    }
    return out;
  }
  // A fixed number in [0, 1) for `key` and `salt`, the same every time.
  function stockPick(key, salt) {
    let h = (2166136261 ^ salt) >>> 0;
    for (let i = 0; i < key.length; i++) h = Math.imul(h ^ key.charCodeAt(i), 16777619);
    h = Math.imul(h ^ h >>> 15, 2246822507); h = Math.imul(h ^ h >>> 13, 3266489909); h ^= h >>> 16;
    return (h >>> 0) / 4294967296;
  }
  // A vehicle's paint (#169): its body by its kind, by a tank's service,
  // what it carries for good (#176; and a share of wine tanks a private
  // owner's), or its line's older
  // paint on a car not repainted; a coach's livery; and its wear, `w`,
  // which scales a colour. All picked from its number (a through train's
  // vehicle: its id), so they stay the same. `bar` is its colour as one bar.
  // Kept by car number (a through train's vehicle: its id), and by its
  // service, as it changes only with those; a car's id can come back
  // with another number after a new yard.
  const paints = new Map();
  function stockPaint(id, type) {
    const car = state.cars[id], at = car ? `${car.number}|${car.service}|${car.line}` : id;
    let out = paints.get(at);
    if (out && out.type === type) return out;
    if (paints.size > 5000) paints.clear();         // through trains' vehicles come and go
    out = paintFor(id, type);
    paints.set(at, out);
    return out;
  }
  function paintFor(id, type) {
    const car = state.cars[id], key = car ? car.number : id;
    const load = car ? car.service : null;
    let body = type.colour;
    if (type.byLoad && Object.prototype.hasOwnProperty.call(type.byLoad, load)) body = type.byLoad[load];
    const po = type.privateOwner;
    if (po && load === po.load && stockPick(key, 1) < po.share) body = po.colour;
    if (car && car.line) body = LINE_PAINT;
    const livery = type.liveries ? type.liveries[Math.floor(stockPick(key, 2) * type.liveries.length)] : null;
    const f = Math.round((1 + PAINT_WEAR * (stockPick(key, 3) - 0.5)) * 100) / 100, w = hex => shade(hex, f);
    // A car in its old line's paint predates the service livery: no bands.
    const band = !(car && car.line) && type.bandByLoad && Object.prototype.hasOwnProperty.call(type.bandByLoad, load)
      ? w(type.bandByLoad[load]) : null;
    return { type, w, body: w(body), bar: livery ? livery.side : body, livery, band };
  }

  // A notice's text broken into lines no wider than `w` px in the
  // current font, at spaces; NOTICE.lines at most, the last cut with an
  // ellipsis if the text runs on. A word wider than `w` on its own is cut
  // too.
  function noticeLines(text, w) {
    const fits = t => ctx.measureText(t).width <= w;
    const lines = [];
    let line = "";
    for (const word of text.split(" ")) {
      const next = line ? `${line} ${word}` : word;
      if (!line || fits(next)) line = next;
      else { lines.push(line); line = word; }
    }
    lines.push(line);
    if (lines.length > NOTICE.lines) lines.splice(NOTICE.lines - 1, Infinity, lines.slice(NOTICE.lines - 1).join(" "));
    return lines.map(l => {
      if (fits(l)) return l;
      while (l.length > 1 && !fits(l + "…")) l = l.slice(0, -1);
      return l.trimEnd() + "…";
    });
  }

  // The notice's first baseline, under the clock, any chip and Paused;
  // and the foot of the room it may take, NOTICE.lines of it, whether or
  // not a notice shows, which the car card keeps below (#285).
  const noticeBaseline = () => 72 + 38 * (openChipCount() + (paused ? 1 : 0));
  const noticeFoot = () => noticeBaseline() + NOTICE.lineHeight * (NOTICE.lines - 1) + 6;
  // The notice showing: its lines and the box they cover, 4 px round, for
  // the switch names and the arrow to the loco to keep clear of (#259);
  // null with none. Worked out again only when its text, the screen's
  // width or its place changes.
  let noticeMemo = { key: null, box: null };
  function noticeBox() {
    if (!state.notice) return null;
    const y = noticeBaseline(), key = `${screenW} ${y} ${state.notice.text}`;
    if (noticeMemo.key !== key) {
      const font = ctx.font;
      ctx.font = NOTICE.font;
      const lines = noticeLines(state.notice.text, screenW - 2 * NOTICE.margin), w = Math.max(...lines.map(l => ctx.measureText(l).width));
      ctx.font = font;
      noticeMemo = { key, box: { lines, y, x0: screenW / 2 - w / 2 - 4, x1: screenW / 2 + w / 2 + 4, y0: y - 15, y1: y + NOTICE.lineHeight * (lines.length - 1) + 8 } };
    }
    return noticeMemo.box;
  }

  function render() {
    // A frame whose view maps as the last one's did keeps the last one's
    // object, so what is worked out once for each view (trackInside()'s
    // grid, the track discs, the padlocks, the switch names) holds from
    // frame to frame while the camera stands, and isn't worked out again
    // on every frame (#394). makeView() still runs each frame: it eases
    // the camera's lead.
    frameNo++;
    const made = makeView(screenW, screenH);
    if (made.key !== madeView.key) madeView = made;
    view = madeView;
    ctx.lineCap = "round";
    if (camera.map) { ctx.clearRect(0, 0, canvas.width, canvas.height); drawMap(); } else drawYard();   // drawYard() clears it itself (#390)
    if (dev.on) drawDevLabels(); else drawSwitchNames();
    drawSwitchFlash();
    placeCouplingMenu();
    placeSwitchMenu();
    placeCarCard();
    placeMainMenu();

    // North arrow in the top right corner, turned with the view.
    {
      const o = view.toScreen(0, 0), n = view.toScreen(NORTH.x, NORTH.y);
      const len = Math.hypot(n.x - o.x, n.y - o.y) || 1, ux = (n.x - o.x) / len, uy = (n.y - o.y) / len;
      const cx = screenW - NORTH_ARROW.right, cy = NORTH_ARROW.top, size = NORTH_ARROW.size;
      ctx.fillStyle = PALETTE.north;
      ctx.beginPath();
      ctx.moveTo(cx + ux * size, cy + uy * size);
      ctx.lineTo(cx - ux * size * 0.6 - uy * size * 0.5, cy - uy * size * 0.6 + ux * size * 0.5);
      ctx.lineTo(cx - ux * size * 0.3, cy - uy * size * 0.3);
      ctx.lineTo(cx - ux * size * 0.6 + uy * size * 0.5, cy - uy * size * 0.6 - ux * size * 0.5);
      ctx.fill();
      ctx.font = "600 11px system-ui, sans-serif"; ctx.textAlign = "center"; ctx.textBaseline = "middle";
      ctx.fillText("N", cx + ux * size * 2, cy + uy * size * 2);
      ctx.globalAlpha = 1; ctx.textAlign = "start"; ctx.textBaseline = "alphabetic";
    }

    const nb = noticeBox();
    if (nb) {
      ctx.globalAlpha = Math.min(1, state.notice.time);
      ctx.font = NOTICE.font; ctx.textAlign = "center";
      ctx.fillStyle = PALETTE.light;
      nb.lines.forEach((line, i) => ctx.fillText(line, screenW / 2, nb.y + i * NOTICE.lineHeight));   // under the clock, the chips and Paused
      ctx.globalAlpha = 1; ctx.textAlign = "start";
    }
    const pb = pausedBox();
    if (pb) {
      ctx.fillStyle = PALETTE.pausedFill; ctx.strokeStyle = PALETTE.accent; ctx.lineWidth = 1.5;
      ctx.beginPath(); (ctx.roundRect ? ctx.roundRect(pb.x0, pb.y0, pb.x1 - pb.x0, pb.y1 - pb.y0, 16) : ctx.rect(pb.x0, pb.y0, pb.x1 - pb.x0, pb.y1 - pb.y0)); ctx.fill(); ctx.stroke();
      ctx.font = PAUSED_FONT; ctx.textAlign = "center"; ctx.textBaseline = "middle";
      ctx.fillStyle = PALETTE.accent;
      ctx.fillText("Paused", screenW / 2, (pb.y0 + pb.y1) / 2 + 0.5);
      ctx.textAlign = "start"; ctx.textBaseline = "alphabetic";
    }

    const loco = playerLoco(), c = loco.controls, t = trainOf(loco);
    const cars = t.vehicles.length - 1, reach = brakeReach(t);
    const braked = t.vehicles.filter(id => !state.vehicles[id].controls && reach[id] >= 1).length;
    const text = `${(Math.abs(loco.speed) * 3.6).toFixed(1)} km/h · ${cars} car${cars === 1 ? "" : "s"}${cars ? ` · air ${braked}/${cars}` : ""}`;
    if (readoutText.textContent !== text) readoutText.textContent = text;
    const tr = vehicleType(loco).traction, fuelShare = c.fuel / tr.tank;
    const fuelHtml = `Fuel ${Math.round(fuelShare * 100)}%<span class="meter"><i style="width:${fuelShare * 100}%"></i></span>`;
    if (fuelGauge.innerHTML !== fuelHtml) fuelGauge.innerHTML = fuelHtml;
    fuelGauge.classList.toggle("warn", fuelShare < FUEL_LOW);
    // The load meter: motor current as a share of continuous, and past it
    // the band it's in, the minutes allowed from cold. The light shows a
    // wheel slip, or else the power cut by hot motors, an empty tank or
    // the brake air low (#338) or the engine stopped (#311).
    const r = c.pull / tr.continuous, band = [...LOAD_METER_BANDS].reverse().find(b => r <= b.r);
    loadNeedle.style.width = meterAt(r);
    loadMeter.classList.toggle("over", r > 1);
    loadText.textContent = c.tripped ? "power cut" : r > 1 ? (band ? `${band.minutes} min` : `< ${LOAD_METER_MINUTES[LOAD_METER_MINUTES.length - 1]} min`) : "";
    const light = c.slip ? "Wheel slip" : c.tripped ? "Motors hot" : c.fuel <= 0 ? "No fuel" : airLow(c) ? "Air low" : !c.running ? "Engine off" : "Wheel slip";
    if (slipLight.textContent !== light) slipLight.textContent = light;
    slipLight.classList.toggle("on", c.slip);
    slipLight.classList.toggle("danger", !c.slip && (c.tripped || c.fuel <= 0 || !c.running || airLow(c)));
    sandBtn.classList.toggle("on", c.sanding && c.sand > 0);
    const sandText = c.sand > 0 ? `Sand <small>${Math.round(c.sand * 100)}%</small>` : "No sand";
    if (sandBtn.innerHTML !== sandText) sandBtn.innerHTML = sandText;
    renderClock();
    renderJobs();
    renderEngine();
    renderMainChip();
    renderDevPanel();
    followBtn.classList.toggle("on", camera.follow && !camera.map);
    mapBtn.classList.toggle("on", !!camera.map);
    pauseBtn.classList.toggle("on", paused);
    pauseBtn.innerHTML = paused ? "▶&#xFE0E;" : "❚❚";
    pauseBtn.setAttribute("aria-label", paused ? "Resume" : "Pause");
    levers.rev.innerHTML = `Reverser<b>${c.reverser > 0 ? "Fwd" : c.reverser < 0 ? "Rev" : "N"}</b>`;
    levers.thr.innerHTML = `Throttle<b>${c.throttle}/${THROTTLE_NOTCHES}</b>` +
      `<div class="meter"><i style="width:${c.load * 100}%"></i></div>`;
    levers.lb.innerHTML = `Loco brake<b>${c.locoBrake}/${LOCO_BRAKE_NOTCHES}</b>` +
      `<div class="meter"><i style="width:${c.locoApplied * 100}%"></i></div>`;
    levers.tb.innerHTML = `Train brake<b>${c.emergency ? "EMERG" : c.trainBrake + "/" + TRAIN_BRAKE_NOTCHES}</b>` +
      `<div class="meter"><i style="width:${c.trainApplied * 100}%"></i></div>`;
  }

  // The turntable (#21): how far round its bridge has turned, 0 to π, and
  // the canvas transform `m` turned that far about the pit's middle on
  // screen. The view only turns and scales, so a turn on the ground is the
  // same turn on screen.
  const turntableAngle = () => state.turntable
    ? Math.PI * Math.min(1, Math.max(0, 1 - (state.turntable.done - state.clock) / TURNTABLE_TURN_SECONDS)) : 0;
  function turnedAbout(m) {
    const c = turntableMiddle(), p = view.toScreen(c.x, c.y);
    return m.translate(p.x, p.y).rotate(turntableAngle() * 180 / Math.PI).translate(-p.x, -p.y);
  }
  // The pit, a ring as wide as the bridge is long, over the bridge's own
  // track; then the bridge, turned as far as it has gone: zoomed out a line,
  // close in a deck with its two rails.
  function drawTurntable(trackWidth, detailed) {
    const k = view.k, half = segmentLength(TURNTABLE.bridge) / 2, c = turntableMiddle(), p = view.toScreen(c.x, c.y);
    ctx.fillStyle = PALETTE.pit; ctx.strokeStyle = PALETTE.pitRim; ctx.lineWidth = Math.max(1.5, k * 0.4);
    ctx.beginPath(); ctx.arc(p.x, p.y, (half + 0.6) * k, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
    const plain = ctx.getTransform();
    ctx.setTransform(turnedAbout(plain));
    const pts = trackPoints(TURNTABLE.bridge, 0, 2 * half);
    if (!detailed) polyline(pts, PALETTE.trackFar, trackWidth);
    else {
      ctx.lineCap = "butt";
      polyline(pts, PALETTE.ties, k * TIE_LENGTH * 0.9);                           // the deck
      for (const side of [-1, 1])                                                  // rails
        polyline(pts.map(q => ({ x: q.x - q.uy * GAUGE / 2 * side, y: q.y + q.ux * GAUGE / 2 * side })), PALETTE.rails, Math.max(1.2, k * 0.12));
      ctx.lineCap = "round";
    }
    ctx.setTransform(plain);
  }

  // A hand brake's band (#225) is HAND_BRAKE_BAND_M long along the car but
  // no more than HAND_BRAKE_BAND_PX on the screen, and stands out past the
  // car's sides by at most HAND_BRAKE_OVERHANG_PX, so close in it stays a
  // stripe, not a block. Retunable.
  const HAND_BRAKE_BAND_M = 1.5, HAND_BRAKE_BAND_PX = 6, HAND_BRAKE_OVERHANG_PX = 5;
  // A bad-order label's card (#273) is BAD_ORDER_LABEL_M square, at
  // least 5 px and at most 0.6 of the car's width on the screen. Retunable.
  const BAD_ORDER_LABEL_M = 1.2;
  // A shunting-limit board's letters show from this size in px (#268):
  // the closest two zooms. Retunable.
  const BOARD_WORDS_PX = 20;
  // The track in play, at the camera's zoom: the running tracks' ballast,
  // every stretch of track as the switches lie, and the buffer stops.
  // What lies wholly outside the world box `seen` is skipped (#352).
  function drawTrackBed(seen) {
    const k = view.k;
    const trackWidth = Math.max(3, k);
    const detailed = k >= TRACK_DETAIL_K;
    const shows = id => boxesMeet(SEGMENT_BOXES[id], seen);
    for (const id of RUNNING) if (shows(id)) polyline(trackPoints(id, 0, segmentLength(id)), PALETTE.ballast, Math.max(trackWidth * 3, k * TIE_LENGTH * 1.6));
    // A stretch of track, `s0` to `s1` along segment `id`, zoomed in: two
    // rails on ties. Only the ties inside `seen` are drawn (#390). The
    // rails are drawn end to end, as the browser lands a line a part of a
    // px differently when its ends move.
    function drawTrack(id, s0, s1, alpha) {
      const r = stretchInside(id, s0, s1, seen);
      if (!r) return;
      const pts = trackPoints(id, s0, s1);
      ctx.globalAlpha = alpha;
      const half = GAUGE / 2, len = Math.abs(s1 - s0), dir = Math.sign(s1 - s0) || 1;
      const from = Math.abs(r[0] - s0), to = Math.abs(r[1] - s0);
      ctx.lineCap = "butt";
      ctx.strokeStyle = PALETTE.ties; ctx.lineWidth = Math.max(1.5, k * 0.25);  // ties, in one path
      ctx.beginPath();
      for (let d = TIE_SPACING / 2; d < len && d <= to; d += TIE_SPACING) {
        if (d < from) continue;
        const p = pointOn(id, s0 + dir * d), h = TIE_LENGTH / 2;
        const e1 = view.toScreen(p.x - p.uy * h, p.y + p.ux * h), e2 = view.toScreen(p.x + p.uy * h, p.y - p.ux * h);
        ctx.moveTo(e1.x, e1.y); ctx.lineTo(e2.x, e2.y);
      }
      ctx.stroke();
      for (const side of [-1, 1])                                        // rails
        polyline(pts.map(p => ({ x: p.x - p.uy * half * side, y: p.y + p.ux * half * side })), PALETTE.rails, Math.max(1.2, k * 0.12));
      ctx.lineCap = "round";
      ctx.globalAlpha = 1;
    }
    // Zoomed out, each switch's legs are drawn to the next switch or buffer
    // (#29): the leg it is set to a bit brighter, the other greyed, so the
    // lined routes read at a glance. On a stretch two switches share, each
    // colours its own half (LEG_REACH), so a crossover lined at one end only
    // reads half set (retunable). Plain track goes down first, then the
    // greyed legs, then the set, which draw over the others where legs
    // overlap at the points.
    if (!detailed) {
      for (const id in SEGMENTS) if (shows(id)) polyline(trackPoints(id, 0, segmentLength(id)), PALETTE.trackFar, trackWidth);
      for (const on of [false, true]) for (const id in SWITCHES) for (const leg of SWITCHES[id].legs) {
        if ((leg === state.switches[id].set) !== on) continue;
        let left = LEG_REACH[id][leg].reach;
        for (const { seg, fromA } of LEG_REACH[id][leg].segs) {
          const len = segmentLength(seg), d = Math.min(len, left);
          if (shows(seg)) polyline(fromA ? trackPoints(seg, 0, d) : trackPoints(seg, len, len - d), on ? PALETTE.trackSet : PALETTE.trackUnset, trackWidth);
          if ((left -= d) <= 0) break;
        }
      }
    }
    // Close in, the leg a switch is not set to fades in from the switch, so
    // the route through the points reads at a glance.
    const dimmed = {};
    if (detailed) for (const id in SWITCHES) for (const leg of SWITCHES[id].legs)
      if (leg !== state.switches[id].set) (dimmed[leg] = dimmed[leg] || []).push(SEGMENTS[leg].a === id ? "a" : "b");
    // Faded stretches go down first, so the set route draws over them where
    // the legs still overlap. They fade in from the switch in a few steps.
    const solid = [];
    if (detailed) for (const id in SEGMENTS) {
      if (!shows(id)) continue;
      const len = segmentLength(id), ends = dimmed[id] || [], reach = Math.min(SWITCH_DIM_LENGTH, len / 2);
      const s0 = ends.includes("a") ? reach : 0, s1 = ends.includes("b") ? len - reach : len;
      solid.push([id, s0, s1]);
      for (let i = 0; i < SWITCH_DIM_STEPS; i++) {
        const f0 = i / SWITCH_DIM_STEPS, f1 = (i + 1) / SWITCH_DIM_STEPS, alpha = 0.3 + 0.7 * f0;
        if (s0 > 0) drawTrack(id, s0 * f0, s0 * f1, alpha);
        if (s1 < len) drawTrack(id, len - (len - s1) * f0, len - (len - s1) * f1, alpha);
      }
    }
    for (const [id, s0, s1] of solid) drawTrack(id, s0, s1, 1);
    // Buffer stops at every end of track but the map's edges.
    for (const id in NODES) {
      if (!inBox(NODES[id], seen) || SEGMENTS_AT[id].length !== 1 || MAP_EDGES.includes(id) || (TURNTABLE && id === SEGMENTS[TURNTABLE.bridge].b)) continue;
      const seg = SEGMENTS_AT[id][0], p = pointOn(seg, SEGMENTS[seg].a === id ? 0 : segmentLength(seg));
      line(p.x - p.uy * 2, p.y + p.ux * 2, p.x + p.uy * 2, p.y - p.ux * 2, PALETTE.buffer, Math.max(3, k * 0.8));
    }
  }
  // The track is most of what a frame costs to draw and changes only when
  // a switch is thrown, so it is kept as a picture (#390): drawTrackBed()
  // draws it once into a canvas of its own, TRACK_LAYER_MARGIN CSS px
  // wider than the screen all round, and each frame starts by copying
  // that over the yard's canvas, in place of clearing it, moved by as far
  // as the camera has moved since. A picture can only be copied sharp a
  // whole canvas px at a time, so while the camera moves the frame's view
  // is moved with it, by under half a canvas px (nudged()): everything
  // else is drawn where the track is, and only the camera is off by that.
  // When the camera has moved past the margin the picture is moved back
  // under it and only the strips that brings in are drawn. A switch
  // thrown has only the part of the picture it changes drawn again
  // (thrownBox()); more than TRACK_LAYER_MAX_THROWN at once, as a skip or
  // a new yard sets them, and the picture is drawn again whole. Where a
  // canvas px is wider than 1 / TRACK_LAYER_REST_RATIO of a CSS px, so
  // that half of one can be seen, a camera that has been at rest off a
  // whole px for TRACK_LAYER_REST_FRAMES frames has the picture drawn
  // again whole, so at rest the view is the camera's own and the track
  // lies where drawing it straight onto the yard would put it. Not on the
  // first frame at rest: a screen faster than the 60 Hz step has frames
  // between steps, three of them at 240 Hz, on which a camera following
  // the engine hasn't moved. A frame on which the view's look changed
  // (the zoom, its turn, the screen's size) draws the track straight onto
  // the yard and the picture is made on the next, so a twist by hand
  // (#96), which changes it every frame, costs what it did. So does a
  // screen too big for the picture: TRACK_LAYER_MAX_AREA canvas px, under
  // the 16.7 million an iPhone allows a canvas. Display only.
  // Implementation choices, retunable.
  const TRACK_LAYER_MARGIN = 128, TRACK_LAYER_MAX_AREA = 16e6, TRACK_LAYER_REST_FRAMES = 8;
  const TRACK_LAYER_REST_RATIO = 2, TRACK_LAYER_MAX_THROWN = 6;
  // `ok` while the picture shows the track as it looks now, drawn with the
  // camera at (cx, cy); `look` is what the track looked like on the last
  // frame, (lastX, lastY) where the camera was then, and `rest` how many
  // frames it has been there since.
  const trackLayer = { canvas: null, ctx: null, ok: false, cx: 0, cy: 0, lastX: null, lastY: null, rest: 0,
                       nudge: { of: null, x: 0, y: 0, view: null },
                       look: { k: 0, angle: 0, w: 0, h: 0, ratio: 0, sets: {} } };
  // Play's view `v` moved (x, y) CSS px on the screen, its centre with it,
  // and its key its own, as it maps its own way (#394).
  function nudged(v, x, y) {
    const c = v.toWorld(screenW / 2 - x, screenH / 2 - y);
    return { ...v, cx: c.x, cy: c.y, key: `${v.key} +${x},${y}`,
      toScreen: (wx, wy) => { const p = v.toScreen(wx, wy); p.x += x; p.y += y; return p; },
      toWorld: (sx, sy) => v.toWorld(sx - x, sy - y) };
  }
  // What of the track's look changed since the last frame: true when the
  // view's did (its zoom or turn, the screen's size), else the switches
  // thrown since, by id.
  function trackLookChanged() {
    const L = trackLayer.look, thrown = [];
    const all = L.k !== view.k || L.angle !== view.angle || L.w !== screenW || L.h !== screenH || L.ratio !== pixelRatio;
    L.k = view.k; L.angle = view.angle; L.w = screenW; L.h = screenH; L.ratio = pixelRatio;
    for (const id in SWITCHES) {
      const set = state.switches[id].set;
      if (L.sets[id] !== set) { L.sets[id] = set; thrown.push(id); }
    }
    return all || thrown;
  }
  // The box of the picture, as [x, y, w, h] in canvas px, that throwing
  // switch `id` changes the look of, in this view: close in, its legs'
  // segments whole and a tie's length round them, as a leg's ties are
  // laid from where its fade ends, so they all move; zoomed out, the
  // segments it colours (LEG_REACH). `pad`, `lw` and `lh` are the
  // picture's margin and size.
  function thrownBox(id, pad, lw, lh) {
    const close = view.k >= TRACK_DETAIL_K, m = close ? TIE_LENGTH : 0, n = NODES[id];
    const b = { minX: n.x, maxX: n.x, minY: n.y, maxY: n.y };
    for (const leg of SWITCHES[id].legs) for (const { seg } of close ? [{ seg: leg }] : LEG_REACH[id][leg].segs) {
      const s = SEGMENT_BOXES[seg];
      b.minX = Math.min(b.minX, s.minX - m); b.maxX = Math.max(b.maxX, s.maxX + m); b.minY = Math.min(b.minY, s.minY - m); b.maxY = Math.max(b.maxY, s.maxY + m);
    }
    const cs = [[b.minX, b.minY], [b.maxX, b.minY], [b.minX, b.maxY], [b.maxX, b.maxY]].map(([x, y]) => view.toScreen(x, y));
    const xs = cs.map(p => p.x), ys = cs.map(p => p.y), w = Math.max(3, view.k) + 2;   // the line's width, and its soft edge
    const px = (v, max) => Math.max(0, Math.min(max, Math.round(v * pixelRatio) + pad));
    const x0 = px(Math.min(...xs) - w, lw), x1 = px(Math.max(...xs) + w, lw), y0 = px(Math.min(...ys) - w, lh), y1 = px(Math.max(...ys) + w, lh);
    return [x0, y0, x1 - x0, y1 - y0];
  }
  // The track drawn into its picture in this view, over the box w by h
  // canvas px at (x, y) of it only; `pad` is the picture's margin in
  // canvas px.
  function paintTrackLayer(x, y, w, h, pad) {
    if (w <= 0 || h <= 0) return;
    const yard = ctx, r = pixelRatio;
    ctx = trackLayer.ctx;
    ctx.save();
    try {
      ctx.setTransform(1, 0, 0, 1, 0, 0);
      ctx.beginPath(); ctx.rect(x, y, w, h); ctx.clip();
      ctx.clearRect(x, y, w, h);
      ctx.setTransform(r, 0, 0, r, pad, pad);
      ctx.lineCap = "round";
      drawTrackBed(worldBox((x - pad) / r - CULL_PAD_PX, (y - pad) / r - CULL_PAD_PX, (x + w - pad) / r + CULL_PAD_PX, (y + h - pad) / r + CULL_PAD_PX, CULL_PAD_M));
    } finally { ctx.restore(); ctx = yard; }
  }
  // A frame in play starts here: the yard's canvas cleared and the track
  // drawn on it, from its picture where that can be. It may nudge `view`,
  // so nothing is drawn before it.
  function drawTrackLayer() {
    const T = trackLayer, thrown = trackLookChanged(), r = pixelRatio;
    const pad = Math.round(TRACK_LAYER_MARGIN * r), lw = canvas.width + 2 * pad, lh = canvas.height + 2 * pad;
    if (!T.canvas) { T.canvas = document.createElement("canvas"); T.ctx = T.canvas.getContext("2d"); }
    if (thrown === true || !T.ctx || lw * lh > TRACK_LAYER_MAX_AREA) {
      T.ok = false;
      ctx.clearRect(0, 0, canvas.width, canvas.height);
      drawTrackBed(screenWorldBox(CULL_PAD_PX, CULL_PAD_M));
      return;
    }
    // How far the picture has moved on the screen since it was drawn, in
    // canvas px, and the whole px of that.
    let dx = 0, dy = 0, x = 0, y = 0;
    T.rest = view.cx === T.lastX && view.cy === T.lastY ? T.rest + 1 : 0;
    if (T.ok) {
      const c = view.toScreen(T.cx, T.cy), still = r < TRACK_LAYER_REST_RATIO && T.rest >= TRACK_LAYER_REST_FRAMES;
      dx = (c.x - screenW / 2) * r; dy = (c.y - screenH / 2) * r;
      x = Math.round(dx); y = Math.round(dy);
      if ((still && (x !== dx || y !== dy)) || Math.abs(x) >= lw || Math.abs(y) >= lh || thrown.length > TRACK_LAYER_MAX_THROWN) T.ok = false;   // at rest, moved right off it, or too much thrown
    }
    T.lastX = view.cx; T.lastY = view.cy;
    const whole = !T.ok;
    if (!T.ok) {
      if (T.canvas.width !== lw || T.canvas.height !== lh) { T.canvas.width = lw; T.canvas.height = lh; }
      paintTrackLayer(0, 0, lw, lh, pad);
      T.ok = true; T.cx = view.cx; T.cy = view.cy;
      dx = dy = x = y = 0;
    }
    if (x !== dx || y !== dy) {
      // The same view nudged the same way is the same object, so what is
      // kept for each view holds with the camera at rest off a whole px
      // (#394).
      const nx = (x - dx) / r, ny = (y - dy) / r;
      if (T.nudge.of !== view || T.nudge.x !== nx || T.nudge.y !== ny) T.nudge = { of: view, x: nx, y: ny, view: nudged(view, nx, ny) };
      view = T.nudge.view;
    }
    if (Math.abs(x) > pad || Math.abs(y) > pad) {
      // Past the margin: the picture is moved under the camera, and what
      // that brings in at its edges is drawn.
      const mid = view.toWorld(screenW / 2, screenH / 2);
      T.ctx.setTransform(1, 0, 0, 1, 0, 0);
      T.ctx.globalCompositeOperation = "copy";
      T.ctx.drawImage(T.canvas, x, y);
      T.ctx.globalCompositeOperation = "source-over";
      paintTrackLayer(x > 0 ? 0 : lw + x, 0, Math.min(lw, Math.abs(x)), lh, pad);
      paintTrackLayer(0, y > 0 ? 0 : lh + y, lw, Math.min(lh, Math.abs(y)), pad);
      T.cx = mid.x; T.cy = mid.y;
      x = y = 0;
    }
    if (!whole && thrown.length) {
      // Drawn in the view the picture is in: this one, moved back by as
      // far as the picture is copied off its place.
      const live = view;
      if (x || y) view = nudged(view, -x / r, -y / r);
      for (const id of thrown) paintTrackLayer(...thrownBox(id, pad, lw, lh), pad);
      view = live;
    }
    // The picture covers the yard's canvas, so copying it clears what the
    // last frame drew as well.
    ctx.setTransform(1, 0, 0, 1, 0, 0);
    ctx.globalCompositeOperation = "copy";
    ctx.drawImage(T.canvas, x - pad, y - pad);
    ctx.globalCompositeOperation = "source-over";
    ctx.setTransform(r, 0, 0, r, 0, 0);
  }
  // The yard in play, at the camera's zoom.
  function drawYard() {
    drawTrackLayer();
    const k = view.k;
    const trackWidth = Math.max(3, k);
    const detailed = k >= TRACK_DETAIL_K;
    // What lies wholly off the screen is skipped (#352).
    const seen = screenWorldBox(CULL_PAD_PX, CULL_PAD_M);

    if (TURNTABLE) drawTurntable(trackWidth, detailed);

    // Switch targets, after FA practice (RGF art. 100): a green disc when the
    // switch is set normal, a yellow triangle on black when it is reversed,
    // pointing along the leg it is set to.
    for (const id in SWITCHES) {
      if (!inBox(NODES[id], seen)) continue;
      const n = NODES[id], set = state.switches[id].set, normal = set === SWITCHES[id].normal;
      const len = segmentLength(set), atA = SEGMENTS[set].a === id;
      const c = view.toScreen(n.x, n.y), r = Math.max(6, k * 1.6);
      const ahead = pointOn(set, atA ? Math.min(6, len) : len - Math.min(6, len)), q = view.toScreen(ahead.x, ahead.y);
      const dl = Math.hypot(q.x - c.x, q.y - c.y) || 1, ux = (q.x - c.x) / dl, uy = (q.y - c.y) / dl;
      ctx.strokeStyle = PALETTE.switchEdge; ctx.lineWidth = 2;
      ctx.beginPath();
      if (normal) { ctx.fillStyle = PALETTE.switchNormal; ctx.arc(c.x, c.y, r * 0.8, 0, Math.PI * 2); }
      else {
        ctx.fillStyle = PALETTE.switchReversed;
        ctx.moveTo(c.x + ux * r * 1.2, c.y + uy * r * 1.2);
        ctx.lineTo(c.x - ux * r * 0.7 - uy * r, c.y - uy * r * 0.7 + ux * r);
        ctx.lineTo(c.x - ux * r * 0.7 + uy * r, c.y - uy * r * 0.7 - ux * r);
        ctx.closePath();
      }
      ctx.stroke(); ctx.fill();
      // Padlocked, lying for the main (or the branch, #143) or locked for a
      // road or through train's route (#78): a small lock beside it.
      if (padlocked(id)) {
        const { x: lx, y: ly, w } = padlockSpot(id);
        ctx.strokeStyle = PALETTE.light; ctx.lineWidth = Math.max(1.5, w * 0.18);
        ctx.beginPath(); ctx.arc(lx, ly - w * 0.25, w * 0.3, Math.PI, 0); ctx.stroke();
        ctx.fillStyle = PALETTE.light; ctx.fillRect(lx - w / 2, ly - w * 0.25, w, w * 0.65);
      }
    }
    // The east home signal, beside the main on the side away from the yard:
    // clear while a through train or a Retiro road train from the east runs
    // in past it, at danger otherwise. A yard with no east edge for
    // through trains has none, nor one with no room for it (Palmira, #381).
    const sig = homeSignal();
    if (sig) {
      const p = pointOn(sig.seg, sig.s), side = 3.5;
      const past = r => r.vehicles.some(id => pointOn(state.vehicles[id].seg, state.vehicles[id].s).x > p.x);
      const clear = state.through.some(r => r.status === "running" && throughEntry(r.tt).enters === "east" && past(r))
        || state.road.some(r => r.kind === "arrival" && r.status === "running" && past(r));
      const foot = { x: p.x - p.uy * 2, y: p.y + p.ux * 2 }, top = { x: p.x - p.uy * (2 + side), y: p.y + p.ux * (2 + side) };
      line(foot.x, foot.y, top.x, top.y, PALETTE.light, Math.max(1.5, k * 0.25));
      const c = view.toScreen(top.x, top.y);
      ctx.fillStyle = clear ? PALETTE.signalClear : PALETTE.signalDanger; ctx.strokeStyle = PALETTE.switchEdge; ctx.lineWidth = 2;
      ctx.beginPath(); ctx.arc(c.x, c.y, Math.max(5, k * 1.1), 0, Math.PI * 2); ctx.stroke(); ctx.fill();
    }

    // The shunting-limit boards (#268), one short of each map edge, on the
    // left of the line facing a train heading for the edge, where FA put
    // its fixed signals and boards (RITO art. 107, 453 a 2), or where the
    // left is crowded on a shorter post or the right, as art. 107 allows
    // for want of space (BOARD_SPOTS): a white board lettered in black,
    // as its speed boards are (art. 129), reading LM, límite de maniobras.
    // FA's own board for it isn't found, so it is Invented (docs/reference/
    // fa-yard-operations.md). Too small to read, two black bars stand for
    // the letters. Retunable.
    for (const edge in EDGE_BOARDS) {
      const { p, side: n, post } = BOARD_SPOTS[edge];
      const foot = { x: p.x + n.x * 2, y: p.y + n.y * 2 }, top = { x: p.x + n.x * (2 + post), y: p.y + n.y * (2 + post) };
      const c = view.toScreen(top.x, top.y), w = Math.max(10, k * 2.4);
      if (c.x < -w || c.x > screenW + w || c.y < -w || c.y > screenH + w) continue;
      line(foot.x, foot.y, top.x, top.y, PALETTE.light, Math.max(1.5, k * 0.25));
      ctx.fillStyle = PALETTE.light; ctx.strokeStyle = PALETTE.switchEdge; ctx.lineWidth = 2;
      ctx.beginPath(); ctx.rect(c.x - w / 2, c.y - w / 2, w, w); ctx.stroke(); ctx.fill();
      ctx.fillStyle = PALETTE.switchEdge;
      if (w >= BOARD_WORDS_PX) {
        ctx.font = `bold ${Math.floor(w * 0.5)}px system-ui, sans-serif`; ctx.textAlign = "center"; ctx.textBaseline = "middle";
        ctx.fillText("LM", c.x, c.y + w * 0.04);
        ctx.textAlign = "start"; ctx.textBaseline = "alphabetic";
      } else for (const i of [-1, 1]) ctx.fillRect(c.x - w * 0.3, c.y + i * w * 0.18 - w * 0.07, w * 0.6, w * 0.14);
    }

    // Vehicles, each drawn end to end with a small gap; couplings bridge
    // it. Zoomed out, each is one bar, a loco's cab light; from
    // STOCK_SHAPE_K its kind's look. Only those on the screen are drawn.
    const bodyWidth = Math.max(10, 3 * k), inset = 0.5, reach = bodyWidth + 4, shaped = k >= STOCK_SHAPE_K, fine = k >= STOCK_DETAIL_K;
    const plain = ctx.getTransform(), turning = state.turntable && state.turntable.vehicle;
    ctx.lineCap = "butt";
    for (const id in state.vehicles) {
      // The loco on a turning turntable is drawn turned with the bridge (#21).
      const base = id === turning ? turnedAbout(plain) : plain;
      const v = state.vehicles[id], type = vehicleType(v), e = vehicleEnds(v);
      const head = endPoint(e.head), tail = endPoint(e.tail);
      const front = toward(head, tail, inset), back = toward(tail, head, inset);
      const sf = view.toScreen(front.x, front.y), sb = view.toScreen(back.x, back.y);
      if (Math.max(sf.x, sb.x) < -reach || Math.min(sf.x, sb.x) > screenW + reach
        || Math.max(sf.y, sb.y) < -reach || Math.min(sf.y, sb.y) > screenH + reach) continue;
      ctx.setTransform(base);   // only for those drawn: setting it costs (#352)
      if (id === cardFor) line(back.x, back.y, front.x, front.y, PALETTE.accent, bodyWidth + 4);  // its card is open
      const car = state.cars[id], p = stockPaint(id, type), loaded = !car || loadedNow(id);
      // Its own frame: y from its front (a loco's cab end) to the other end, x across.
      const [o, q] = type.loco && v.flip < 0 ? [sb, sf] : [sf, sb];
      const L = Math.hypot(q.x - o.x, q.y - o.y) || 1, ux = (q.x - o.x) / L, uy = (q.y - o.y) / L, W = bodyWidth;
      ctx.setTransform(base); ctx.transform(uy, -ux, ux, uy, o.x, o.y);
      const look = shaped && STOCK_LOOKS[type.look];      // a kind with no look is drawn as its bar
      if (look) look(L, W, k, fine, p, type, loaded);
      else {
        const [c0, c1] = type.cab || DEFAULT_CAB;
        box(-W / 2, 0, W, L, p.bar);
        if (type.loco) box(-W * 0.3, c0 * k, W * 0.6, (c1 - c0) * k, PALETTE.light);
        if (!loaded) hollow(L, W, k);
      }
      // A bad-order label (#273): a card on the car, blue or red, a quarter
      // of the way along, outlined dark so it reads on any paint.
      const bo = car && car.badOrder;
      if (bo) {
        const side = Math.max(5, Math.min(W * 0.6, k * BAD_ORDER_LABEL_M)), y0 = Math.min(L * 0.25, L - side);
        box(-side / 2 - 1, y0 - 1, side + 2, side + 2, PALETTE.switchEdge);
        box(-side / 2, y0, side, side, bo.label === "red" ? PALETTE.labelRed : PALETTE.labelBlue);
      }
      ctx.setTransform(base);
      if (type.coach && k > 2.5) {                        // a coach's FA code, on its roof
        const m = view.toScreen((head.x + tail.x) / 2, (head.y + tail.y) / 2);
        ctx.fillStyle = p.livery.ends; ctx.font = `700 ${Math.round(Math.min(13, bodyWidth * 0.7))}px system-ui, sans-serif`;
        ctx.textAlign = "center"; ctx.textBaseline = "middle";
        ctx.fillText(type.code, m.x, m.y + 0.5);
        ctx.textAlign = "start"; ctx.textBaseline = "alphabetic";
      }
      if (v.handBrake) {                                  // a hand brake set: a light band across its middle
        const half = Math.min(HAND_BRAKE_BAND_M, HAND_BRAKE_BAND_PX / k) / 2;
        const a = toward(head, tail, type.length / 2 - half), b = toward(head, tail, type.length / 2 + half);
        line(a.x, a.y, b.x, b.y, PALETTE.light, bodyWidth + Math.min(bodyWidth * 0.3, HAND_BRAKE_OVERHANG_PX * 2));
      }
      if (v.controls && v.controls.reverser) {            // arrow off the end the reverser points to
        const toHead = v.controls.reverser * v.flip > 0;
        const pe = toHead ? head : tail, po = toHead ? tail : head;
        const e = view.toScreen(pe.x, pe.y), o = view.toScreen(po.x, po.y);
        const len = Math.hypot(e.x - o.x, e.y - o.y) || 1, ux = (e.x - o.x) / len, uy = (e.y - o.y) / len;
        const size = Math.max(7, k * 1.5), bx = e.x + ux * size * 0.4, by = e.y + uy * size * 0.4;
        ctx.fillStyle = PALETTE.accent;
        ctx.beginPath();
        ctx.moveTo(bx + ux * size * 1.2, by + uy * size * 1.2);
        ctx.lineTo(bx - uy * size * 0.8, by + ux * size * 0.8);
        ctx.lineTo(bx + uy * size * 0.8, by - ux * size * 0.8);
        ctx.fill();
      }
    }
    ctx.setTransform(plain);
    // Couplings: dark with no air; with air connected, a larger dot that
    // fills in blue as the air charges. Buffers meeting uncoupled: a ring.
    // The shunter's work under way: an arc round it, filling as it's done.
    for (const c of couplings()) {
      const p = view.toScreen(c.at.x, c.at.y), air = state.air[c.key], r = Math.max(2.5, k * 0.5), w = state.work[c.key];
      if (!c.hooked) {
        ctx.strokeStyle = PALETTE.bg; ctx.lineWidth = Math.max(1.5, r * 0.6);
        ctx.beginPath(); ctx.arc(p.x, p.y, r * 1.3, 0, Math.PI * 2); ctx.stroke();
      } else {
        ctx.fillStyle = PALETTE.bg;
        ctx.beginPath(); ctx.arc(p.x, p.y, air === undefined ? r : r * 1.6, 0, Math.PI * 2); ctx.fill();
        if (air !== undefined) {
          ctx.fillStyle = PALETTE.air; ctx.globalAlpha = 0.35 + 0.65 * air;
          ctx.beginPath(); ctx.arc(p.x, p.y, r * 1.1, 0, Math.PI * 2); ctx.fill();
          ctx.globalAlpha = 1;
        }
      }
      if (w) {
        const done = Math.max(0, 1 - Math.max(0, w.done - state.clock) / HOOK_UP_SECONDS);   // empty while the loco eases up
        ctx.strokeStyle = PALETTE.accent; ctx.lineWidth = Math.max(2, r * 0.6);
        ctx.beginPath(); ctx.arc(p.x, p.y, r * 2.4, -Math.PI / 2, -Math.PI / 2 + done * Math.PI * 2); ctx.stroke();
      }
    }
    // Each yard track: a clearance mark across it at its fouling point, and
    // its number on a disc a little past it.
    // Those off the screen are skipped (#352).
    for (const id in YARD_TRACKS) {
      const g = TRACK_GEOM[id], p = trackPoint(id, g.fouling), h = GAUGE * 1.2;
      if (inBox(p, seen)) line(p.x - p.uy * h, p.y + p.ux * h, p.x + p.uy * h, p.y - p.ux * h, PALETTE.buffer, Math.max(1.5, k * 0.3));
      const badge = trackBadges()[id], r = trackDiscR();
      if (!badge) continue;
      const c = badge.c;
      if (c.x + r + 2 < 0 || c.x - r - 2 > screenW || c.y + r + 2 < 0 || c.y - r - 2 > screenH) continue;
      ctx.fillStyle = PALETTE.label; ctx.strokeStyle = PALETTE.trackFar; ctx.lineWidth = 1.5;
      ctx.beginPath(); ctx.arc(c.x, c.y, r, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
      ctx.fillStyle = PALETTE.light; ctx.font = `600 ${Math.round(r * 1.1)}px system-ui, sans-serif`;
      ctx.textAlign = "center"; ctx.textBaseline = "middle";
      ctx.fillText(YARD_TRACKS[id].number, c.x, c.y + 0.5);
      ctx.textAlign = "start"; ctx.textBaseline = "alphabetic";
    }
    // Each industry's spots: a tick across its track at either end of each,
    // with its number where cars go to a numbered spot, and its name
    // beside them.
    for (const ind in INDUSTRIES) {
      const t = INDUSTRIES[ind].track, all = spotSpan(ind, null), h = GAUGE * 0.9;
      // Labels go on the side away from the other industries' tracks.
      const mid = trackPoint(t, (all.near + all.far) / 2), others = Object.keys(INDUSTRIES).filter(o => o !== ind)
        .map(o => { const sa = spotSpan(o, null); return trackPoint(INDUSTRIES[o].track, (sa.near + sa.far) / 2); });
      const away = sd => Math.min(Infinity, ...others.map(o => Math.hypot(mid.x - mid.uy * sd - o.x, mid.y + mid.ux * sd - o.y)));
      const side = away(1) >= away(-1) ? 1 : -1;
      for (let i = 0; i <= INDUSTRY_SPOTS; i++) {
        const p = trackPoint(t, all.far - i * SPOT_LENGTH);
        line(p.x - p.uy * h, p.y + p.ux * h, p.x + p.uy * h, p.y - p.ux * h, PALETTE.buffer, Math.max(1, k * 0.2));
      }
      ctx.fillStyle = PALETTE.label; ctx.textAlign = "center"; ctx.textBaseline = "middle";
      if (BLOCKS[YARD_TRACKS[t].block].ordering === "exact" && k > 2.5) {
        ctx.font = `600 ${Math.round(Math.min(12, k * 1.6))}px system-ui, sans-serif`;
        for (let n = 1; n <= INDUSTRY_SPOTS; n++) {
          const sp = spotSpan(ind, n), p = trackPoint(t, (sp.near + sp.far) / 2), c = view.toScreen(p.x - p.uy * 3 * side, p.y + p.ux * 3 * side);
          ctx.fillText(n, c.x, c.y);
        }
      }
      const c = view.toScreen(mid.x - mid.uy * 7 * side, mid.y + mid.ux * 7 * side);
      ctx.font = `600 ${Math.round(Math.max(10, Math.min(13, k * 2)))}px system-ui, sans-serif`;
      ctx.fillText(INDUSTRIES[ind].short, c.x, c.y);
      ctx.textAlign = "start"; ctx.textBaseline = "alphabetic";
    }
    // The fuel point (#117): a tick across the track at either end of
    // where a loco's middle may stand to fuel, and "Fuel" beside it.
    if (FUEL_POINT) {
      const f = pointOn(FUEL_POINT.segment, FUEL_POINT.s), h = GAUGE * 0.9;
      for (const d of [-FUEL_REACH, FUEL_REACH]) {
        const x = f.x + f.ux * d, y = f.y + f.uy * d;
        line(x - f.uy * h, y + f.ux * h, x + f.uy * h, y - f.ux * h, PALETTE.buffer, Math.max(1, k * 0.2));
      }
      const c = view.toScreen(f.x + f.uy * 6, f.y - f.ux * 6);
      ctx.fillStyle = PALETTE.north; ctx.textAlign = "center"; ctx.textBaseline = "middle";
      ctx.font = `600 ${Math.round(Math.max(10, Math.min(13, k * 2)))}px system-ui, sans-serif`;
      ctx.fillText("Fuel", c.x, c.y);
      ctx.textAlign = "start"; ctx.textBaseline = "alphabetic";
    }
    // The cars of a job being worked that aren't yet where they belong: an
    // amber dot on each.
    for (const j of openJobs()) if (j.taken) for (const l of jobStatus(j).lines) {
      if (l.met) continue;
      const v = state.vehicles[l.id], at = pointOn(v.seg, v.s), c = view.toScreen(at.x, at.y);
      ctx.fillStyle = PALETTE.accent; ctx.strokeStyle = PALETTE.bg; ctx.lineWidth = 2;
      ctx.beginPath(); ctx.arc(c.x, c.y, Math.max(4, k * 0.7), 0, Math.PI * 2); ctx.stroke(); ctx.fill();
    }
    // Panned away from the loco: an arrow at the screen's edge points to
    // it, with how far it is.
    const a = locoArrow();
    if (a) {
      const { ax, ay, ux, uy, size } = a;
      ctx.fillStyle = PALETTE.light;
      ctx.beginPath();
      ctx.moveTo(ax + ux * size, ay + uy * size);
      ctx.lineTo(ax - ux * size * 0.6 - uy * size * 0.7, ay - uy * size * 0.6 + ux * size * 0.7);
      ctx.lineTo(ax - ux * size * 0.6 + uy * size * 0.7, ay - uy * size * 0.6 - ux * size * 0.7);
      ctx.fill();
      ctx.font = "600 12px system-ui, sans-serif"; ctx.textAlign = "center"; ctx.textBaseline = "middle";
      ctx.fillText(a.text, a.tx, a.ty);
      ctx.textAlign = "start"; ctx.textBaseline = "alphabetic";
    }
  }
  // In play with the loco off the screen, where the arrow to it goes: its
  // tip's base (ax, ay), its direction (ux, uy) and size, and the distance
  // as text at (tx, ty); otherwise null.
  function locoArrow() {
    const lp = pointOn(playerLoco().seg, playerLoco().s), ls = view.toScreen(lp.x, lp.y);
    if (camera.map || (ls.x >= 0 && ls.x <= screenW && ls.y >= 0 && ls.y <= screenH)) return null;
    const nb = noticeBox(), top = Math.max(clearTop(), nb ? nb.y1 : 0);   // its tip under any chip, Paused and the notice (#259)
    const size = 12, edge = { top: top + size + 4, right: 24, bottom: 24, left: MAP_INSET.left + 8 };
    const cx = screenW / 2, cy = screenH / 2, dx = ls.x - cx, dy = ls.y - cy;
    const t = Math.min((dx > 0 ? screenW - edge.right - cx : cx - edge.left) / Math.abs(dx || 1e-9),
                       (dy > 0 ? screenH - edge.bottom - cy : cy - edge.top) / Math.abs(dy || 1e-9));
    const ax = cx + dx * t, ay = cy + dy * t, ux = dx / Math.hypot(dx, dy), uy = dy / Math.hypot(dx, dy);
    return { ax, ay, ux, uy, size, tx: ax - ux * size * 2.6, ty: ay - uy * size * 2.6,
             text: `${Math.round(Math.hypot(lp.x - view.cx, lp.y - view.cy) / 10) * 10} m` };
  }
  // What the arrow to the loco covers on the screen, its head and its
  // distance, as boxes; none when it isn't drawn. Leaves the font as it was.
  function locoArrowBoxes() {
    const a = locoArrow();
    if (!a) return [];
    const font = ctx.font;
    ctx.font = "600 12px system-ui, sans-serif";
    const tw = ctx.measureText(a.text).width / 2 + 3, s = a.size * 1.2;
    ctx.font = font;
    return [{ x0: a.ax - s, x1: a.ax + s, y0: a.ay - s, y1: a.ay + s }, { x0: a.tx - tw, x1: a.tx + tw, y0: a.ty - 9, y1: a.ty + 9 }];
  }

  // The Map (#53), to see where everything is; nothing on it can be worked.
  // Step 1 is the yard's own shape with the cars on it, step 2 every
  // stretch of track as a straight line, step 3 the lines out of the yard's
  // station, over the other yards' lines drawn faintly (#159).
  // Steps 1 and 2 frame what play shows.
  const MAP_TITLES = ["", "Map · the yard", "Map · the yard as lines", `Map · the lines out of ${STATION.name}`];
  function drawMap() {
    const step = camera.map, S = (x, y) => view.toScreen(x, y);
    const path = (pts, colour, width) => {
      ctx.strokeStyle = colour; ctx.lineWidth = width;
      ctx.beginPath();
      pts.forEach((p, i) => { const c = S(p.x, p.y); i ? ctx.lineTo(c.x, c.y) : ctx.moveTo(c.x, c.y); });
      ctx.stroke();
    };
    if (step < 3) {
      const pv = makePlayView(screenW, screenH);
      const corners = [[0, 0], [screenW, 0], [screenW, screenH], [0, screenH]].map(([x, y]) => pv.toWorld(x, y));
      ctx.fillStyle = PALETTE.mapFrameFill; ctx.strokeStyle = PALETTE.accent; ctx.lineWidth = 1.5;
      ctx.beginPath();
      corners.forEach((p, i) => { const c = S(p.x, p.y); i ? ctx.lineTo(c.x, c.y) : ctx.moveTo(c.x, c.y); });
      ctx.closePath(); ctx.fill(); ctx.stroke();
    }
    for (const id in SEGMENTS) {
      const pts = step === 1 ? trackPoints(id, 0, segmentLength(id)) : [pointOn(id, 0), pointOn(id, segmentLength(id))];
      path(pts, RUNNING.has(id) ? PALETTE.mapRunning : PALETTE.trackFar, step === 3 ? 2.5 : 2);
    }
    if (step === 3) {
      // The lines leave from the station (STATION), each where it is
      // walked from, just outside it.
      const station = [STATION.x, STATION.y];
      // The other yards' lines first, thin and faint, so the yard's own lie
      // over them; each leaves its own station as the yard's do.
      for (const n of NEIGHBOURS) for (const l of n.lines) {
        ctx.setLineDash(l.closed ? [4, 4] : []);
        path([{ x: n.station.x, y: n.station.y }].concat(l.points.map(([x, y]) => ({ x, y }))), PALETTE.mapOther, 1.5);
      }
      ctx.setLineDash([]);
      for (const l of NETWORK_LINES) path([{ x: STATION.x, y: STATION.y }, { x: l.points[0][0], y: l.points[0][1] }], PALETTE.mapRunning, 2.5);
      ctx.font = "600 12px system-ui, sans-serif"; ctx.textBaseline = "middle";
      // Each line's name and where it goes sit beside its end (above, below,
      // to a side or a corner), kept on the screen, whichever covers least of the
      // labels already placed and the ends' dots (#142: SM-C to
      // Rufino draws Junín's other lines close together).
      const j = S(station[0], station[1]);
      // The station's name, and the knot of lines leaving it, are kept clear.
      const placed = [{ x0: j.x - 36, x1: j.x + 36, y0: j.y - 24, y1: j.y + 24, weight: 1 }];
      // The Map's title is kept clear as an end's dot is (#364).
      placed.push({ ...mapTitle(), weight: 20 });
      const ends = NETWORK_LINES.map(l => { const [ex, ey] = l.points[l.points.length - 1]; return S(ex, ey); });
      const otherLines = NEIGHBOURS.flatMap(n => n.lines);
      const otherEnds = otherLines.map(l => { const [ex, ey] = l.points[l.points.length - 1]; return S(ex, ey); });
      const dot = c => placed.push({ x0: c.x - 6, x1: c.x + 6, y0: c.y - 6, y1: c.y + 6, weight: 20 });
      ends.forEach(dot);
      // The other yards' stations, where their lines leave in a knot, are
      // kept clear as lightly as the yard's own, so a label beside the
      // yard's own line's end there moves off the knot when it has room.
      for (const n of NEIGHBOURS) { const c = S(n.station.x, n.station.y);
        placed.push({ x0: c.x - 16, x1: c.x + 16, y0: c.y - 16, y1: c.y + 16, weight: 1 }); }
      // A box is slid back onto the screen, then scored by how much it covers:
      // an end's dot most, a label less, the knot at the station least.
      const onScreen = b => { const dx = Math.max(0, 4 - b.x0) - Math.max(0, b.x1 - (screenW - 4));
        return { x0: b.x0 + dx, x1: b.x1 + dx, y0: b.y0, y1: b.y1 }; };
      // The lines on the screen, the yard's own and the other yards', each
      // from its station, as pieces; a label is scored by the length of
      // line it lies across too (#159), MAP_LABEL_ON_LINE for each px.
      const pieces = [];
      const addLine = (st, pts) => { let a = S(st.x, st.y);
        for (const [x, y] of pts) { const q = S(x, y); pieces.push([a, q]); a = q; } };
      for (const l of NETWORK_LINES) addLine(STATION, l.points);
      for (const n of NEIGHBOURS) for (const l of n.lines) addLine(n.station, l.points);
      const covers = b => placed.reduce((sum, o) =>
        sum + o.weight * Math.max(0, Math.min(b.x1, o.x1) - Math.max(b.x0, o.x0)) * Math.max(0, Math.min(b.y1, o.y1) - Math.max(b.y0, o.y0)), 0)
        + MAP_LABEL_ON_LINE * pieces.reduce((sum, [a, q]) => sum + lengthInside(a, q, b), 0);
      for (const l of NETWORK_LINES) {
        ctx.setLineDash(l.closed ? [5, 5] : []);
        path(l.points.map(([x, y]) => ({ x, y })), l.closed ? PALETTE.mapClosed : PALETTE.trackFar, 2.5);
      }
      ctx.setLineDash([]);
      // The widest labels are placed first, while there is most room.
      const labels = NETWORK_LINES.map((l, i) => {
        const name = `${l.id}${l.closed ? " (closed)" : ""}`;
        return { c: ends[i], name, to: l.to, w: Math.max(ctx.measureText(name).width, ctx.measureText(l.to).width) };
      }).sort((p, q) => q.w - p.w);
      // Where a label w by h goes beside the end at c: the best place, put
      // down in `placed`; `leader` draws the thin line back to the end, in
      // `lead`, if it is far.
      const spot = (c, w, h) => {
        const box = (cx, top) => ({ x0: cx - w / 2, x1: cx + w / 2, y0: top, y1: top + h });
        const near = [box(c.x, c.y - 8 - h), box(c.x, c.y + 8), box(c.x + 9 + w / 2, c.y - h / 2), box(c.x - 9 - w / 2, c.y - h / 2),
                      box(c.x + 4 + w / 2, c.y - 4 - h), box(c.x - 4 - w / 2, c.y - 4 - h), box(c.x + 4 + w / 2, c.y + 4), box(c.x - 4 - w / 2, c.y + 4)];
        // Failing those, further out, with a thin line back to the end.
        const far = [box(c.x, c.y - 36 - h), box(c.x, c.y + 36), box(c.x + 20 + w / 2, c.y - 28 - h), box(c.x - 20 - w / 2, c.y - 28 - h),
                     box(c.x + 20 + w / 2, c.y + 28), box(c.x - 20 - w / 2, c.y + 28)].map(t => ({ ...t, far: true }));
        const score = t => covers(t) + (t.far ? 200 : 0);
        const b = near.concat(far).map(t => ({ ...onScreen(t), far: t.far })).reduce((best, t) => score(t) < score(best) ? t : best);
        placed.push({ ...b, weight: 5 });
        // A far label's line back is kept clear too, as a line.
        if (b.far) pieces.push([c, leadTo(c, b)]);
        return b;
      };
      // Where a far label's line back to its end at c meets its box b.
      const leadTo = (c, b) => ({ x: Math.max(b.x0, Math.min(b.x1, c.x)), y: c.y < b.y0 ? b.y0 : b.y1 });
      const leader = (c, b, lead) => {
        if (!b.far) return;
        const { x: tx, y: ty } = leadTo(c, b);
        ctx.strokeStyle = lead; ctx.lineWidth = 1;
        ctx.beginPath(); ctx.moveTo(c.x, c.y); ctx.lineTo(tx, ty); ctx.stroke();
      };
      const own = labels.map(l => ({ ...l, b: spot(l.c, l.w, 30) }));
      // The other yards' lines carry only where they go, small and dim,
      // placed after the yard's own so they give way: their ends' dots are
      // only kept clear from here on, so the yard's own labels stand as
      // they would without them. They are drawn first, so the yard's own
      // labels lie over them.
      otherEnds.forEach(dot);
      ctx.font = "500 10px system-ui, sans-serif";
      const otherLabels = otherLines.map((l, i) => ({ c: otherEnds[i], to: l.to, w: ctx.measureText(l.to).width }))
        .sort((p, q) => q.w - p.w);
      for (const { c, to, w } of otherLabels) {
        const b = spot(c, w, 14);
        leader(c, b, PALETTE.mapOtherLabel);
        ctx.fillStyle = PALETTE.mapOtherLabel; ctx.beginPath(); ctx.arc(c.x, c.y, 2.5, 0, Math.PI * 2); ctx.fill();
        ctx.textAlign = "center"; ctx.fillText(to, (b.x0 + b.x1) / 2, b.y0 + 7);
      }
      ctx.font = "600 12px system-ui, sans-serif";
      for (const { c, name, to, b } of own) {
        leader(c, b, PALETTE.north);
        ctx.fillStyle = PALETTE.light; ctx.beginPath(); ctx.arc(c.x, c.y, 3.5, 0, Math.PI * 2); ctx.fill();
        // A halo in the background's colour keeps lines crossing it off the text.
        const mx = (b.x0 + b.x1) / 2;
        ctx.textAlign = "center"; ctx.strokeStyle = PALETTE.bg; ctx.lineWidth = 3; ctx.lineJoin = "round";
        ctx.strokeText(name, mx, b.y0 + 7); ctx.strokeText(to, mx, b.y0 + 23);
        ctx.fillText(name, mx, b.y0 + 7);
        ctx.fillStyle = PALETTE.north; ctx.fillText(to, mx, b.y0 + 23);
      }
      ctx.fillStyle = PALETTE.light; ctx.textAlign = "center";
      ctx.beginPath(); ctx.arc(j.x, j.y, 5, 0, Math.PI * 2); ctx.fill();
      ctx.fillText(STATION.name, j.x, j.y + 16);
    } else {
      ctx.lineCap = "butt";
      for (const id in state.vehicles) {
        const v = state.vehicles[id], type = vehicleType(v), e = vehicleEnds(v);
        path([endPoint(e.head), endPoint(e.tail)], stockPaint(id, type).bar, type.loco ? 6 : 4);
      }
      ctx.lineCap = "round";
      if (step === 1) for (const id in YARD_TRACKS) {
        const badge = trackBadges()[id];
        if (!badge) continue;
        const c = badge.c;
        ctx.fillStyle = PALETTE.label; ctx.strokeStyle = PALETTE.trackFar; ctx.lineWidth = 1.5;
        ctx.beginPath(); ctx.arc(c.x, c.y, 9, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
        ctx.fillStyle = PALETTE.light; ctx.font = "600 10px system-ui, sans-serif";
        ctx.textAlign = "center"; ctx.textBaseline = "middle";
        ctx.fillText(YARD_TRACKS[id].number, c.x, c.y + 0.5);
      }
    }
    // The player's loco, ringed.
    const lp = pointOn(playerLoco().seg, playerLoco().s), lc = S(lp.x, lp.y);
    ctx.strokeStyle = PALETTE.light; ctx.lineWidth = 2;
    ctx.beginPath(); ctx.arc(lc.x, lc.y, 10, 0, Math.PI * 2); ctx.stroke();
    // The title, at the left just above the Engine button, clear of it
    // (#364), with a halo in the background's colour over any line.
    // Lined up with the button's left edge, it stays clear of the column
    // of buttons down the left at any height.
    const title = mapTitle();
    ctx.font = MAP_TITLE_FONT; ctx.textAlign = "start"; ctx.textBaseline = "alphabetic";
    ctx.strokeStyle = PALETTE.bg; ctx.lineWidth = 3; ctx.lineJoin = "round";
    ctx.strokeText(title.text, title.x0 + 2, title.base);
    ctx.fillStyle = PALETTE.north; ctx.fillText(title.text, title.x0 + 2, title.base);
  }
  const MAP_TITLE_FONT = "600 12px system-ui, sans-serif";
  // The Map's title: its text, baseline, and box 2 px round, which the
  // track discs and switch names keep clear of. Worked out once for each
  // view. Leaves the font as it was.
  let titleMemo = { view: null, at: null };
  function mapTitle() {
    if (titleMemo.view === view) return titleMemo.at;
    const step = camera.map, text = `${MAP_TITLES[step]} · ${step} of ${MAP_STEPS}`;
    const eb = engineButtonBox(), base = Math.min(screenH - 14, eb.y0 - 7), font = ctx.font;
    ctx.font = MAP_TITLE_FONT;
    const w = ctx.measureText(text).width;
    ctx.font = font;
    titleMemo = { view, at: { text, base, x0: eb.x0 - 2, x1: eb.x0 + 2 + w, y0: base - 14, y1: base + 5 } };
    return titleMemo.at;
  }
  // The Engine button's left edge and top on the canvas, read again only
  // when the screen's size changes, so a frame doesn't force a layout.
  // Hidden, it is taken as standing below the screen at the left inset.
  let engineBoxMemo = { key: null, box: null };
  function engineButtonBox() {
    const key = `${screenW}x${screenH}`;
    if (engineBoxMemo.key !== key) {
      const q = document.getElementById("engineBtn").getBoundingClientRect(), cr = canvas.getBoundingClientRect();
      engineBoxMemo = { key, box: q.height ? { x0: q.left - cr.left, y0: q.top - cr.top } : { x0: MAP_INSET.left, y0: screenH } };
    }
    return engineBoxMemo.box;
  }

  // Where a segment leaves switch `id`, as a screen unit vector: 6 m along
  // it, or toward its far end on the Map's step 2, where it is one line.
  function switchLeaves(id, seg) {
    const c = view.toScreen(NODES[id].x, NODES[id].y), len = segmentLength(seg), atA = SEGMENTS[seg].a === id;
    const p = camera.map === 2 ? pointOn(seg, atA ? len : 0) : pointOn(seg, atA ? Math.min(6, len) : len - Math.min(6, len));
    const q = view.toScreen(p.x, p.y), d = Math.hypot(q.x - c.x, q.y - c.y) || 1;
    return { x: (q.x - c.x) / d, y: (q.y - c.y) / d };
  }
  // The side of switch `id` away from its diverging leg, as a screen unit
  // vector: the legs' pull off the trunk's line points to the diverging leg.
  function nameSide(id) {
    const sw = SWITCHES[id], t = switchLeaves(id, sw.trunk), l = sw.legs.map(seg => switchLeaves(id, seg));
    const L = { x: l[0].x + l[1].x, y: l[0].y + l[1].y };
    const dot = L.x * t.x + L.y * t.y, pl = { x: L.x - dot * t.x, y: L.y - dot * t.y }, pn = Math.hypot(pl.x, pl.y);
    return pn > 1e-3 ? { x: -pl.x / pn, y: -pl.y / pn } : { x: -t.y, y: t.x };
  }

  // The sizes on screen of a switch's target and a yard track's number
  // disc, as they are drawn: in play by the zoom, on the Map fixed.
  const switchTargetR = () => camera.map ? 4 : Math.max(6, view.k * 1.6) * 1.2;
  const trackDiscR = () => camera.map ? 9 : Math.max(8, Math.min(12, view.k * 2));
  // Where each yard track's number disc goes (#203): BADGE_PAST metres past
  // its fouling point, or, where a disc there would cover a switch's target
  // at this zoom (on the Map's yard step a junction is a few px across), on
  // along the track to the first spot clear of every target and of the
  // discs placed so far, never past the track's end; failing that, where
  // it was. A disc that would start on one already placed moves on the
  // same way (#168), so two tracks off one ladder switch never show their
  // numbers on top of each other; one off the screen stays put, as moving
  // it could bring it on. A disc under the buttons at the top left, the
  // Jobs button, the arrow to the loco and its distance (#231), Paused,
  // the clock, Skip, an open chip (#258), the notice while it shows, the
  // north arrow (#333), the Map's title (#364), or one cut off by the
  // screen's top edge (#328), moves on the same way (#210), or else back
  // toward its fouling point, and failing a clear spot is left out, so
  // neither half hides the other. On the Map, where a yard's tracks can be
  // a few px apart (#355), a disc that finds no clear spot and would lie
  // on another disc, or on a switch's dot (#366), is left out too; and
  // where that leaves out an end of a group of tracks (S1 to S4, F1 to
  // F16, the plain numbers), the discs are placed again with each group's
  // ends first, kept if that shows more ends, so a crowded group shows
  // where it starts and stops where there's room. By track id: the world
  // point `p` and the screen point `c`, or null where it's left out.
  // Worked out once for each view.
  const BADGE_PAST = 12;   // m; retunable
  // A group is the tracks whose numbers share the letters before their
  // digits; its ends are its lowest and highest numbers. A track numbered
  // without digits is in no group. DISC_ENDS lists the ends, and
  // DISC_ENDS_FIRST every yard track, the ends first. Implementation
  // choice, retunable.
  const DISC_ENDS = (() => {
    const groups = {};
    for (const id in YARD_TRACKS) {
      const m = /^(\D*)(\d+)$/.exec(String(YARD_TRACKS[id].number));
      if (m) (groups[m[1]] = groups[m[1]] || []).push({ id, n: Number(m[2]) });
    }
    return Object.values(groups).flatMap(g => {
      const lo = Math.min(...g.map(t => t.n)), hi = Math.max(...g.map(t => t.n));
      return g.filter(t => t.n === lo || t.n === hi).map(t => t.id);
    });
  })();
  const DISC_ENDS_FIRST = DISC_ENDS.concat(Object.keys(YARD_TRACKS).filter(id => !DISC_ENDS.includes(id)));
  // Kept while the view and what stands over the yard (`buttons`) are what
  // they were, looked at once a frame (#394).
  let badgeMemo = { view: null, frame: 0, buttons: [], at: null };
  function trackBadges() {
    if (badgeMemo.view === view && badgeMemo.frame === frameNo) return badgeMemo.at;
    // The column of buttons reaches to the screen's left edge, so a disc
    // moved out from under it never stops as a sliver in the gap; one
    // wholly off the screen isn't under it and stays off.
    // The clock, Skip and any open chip stand over the top too (#258), and
    // so does the notice while it shows, as for the switch names (#259).
    // The top edge is a line along y = 0, the screen's width: a disc
    // across it is cut off, and one wholly above it, or wholly off a
    // side, is off the screen and stays put (#328).
    const topEdge = { x0: 0, x1: screenW, y0: 0, y1: 0 };
    const buttons = nameButtonBoxes().map((b, i) => i === 0 ? { ...b, x0: 0 } : b)
      .concat(clockBoxes(), openChipBoxes(), locoArrowBoxes(), pausedBox() || [], noticeBox() || [], northArrowBox(), topEdge,
        camera.map ? mapTitle() : []);
    if (badgeMemo.view === view && sameBoxes(badgeMemo.buttons, buttons)) { badgeMemo.frame = frameNo; return badgeMemo.at; }
    const discR = trackDiscR(), clearance = switchTargetR() + discR + 2, ds = Math.max(1, 4 / view.k);   // a step of 4 px
    const targets = Object.keys(SWITCHES).map(id => view.toScreen(NODES[id].x, NODES[id].y));
    const offButtons = c => buttons.every(b => c.x + discR <= b.x0 || c.x - discR >= b.x1 || c.y + discR <= b.y0 || c.y - discR >= b.y1);
    // The targets filed in a grid of `clearance` squares, so a spot is
    // checked only against those in its own square and the eight round it,
    // the only ones that can be nearer than `clearance` (#352).
    const cell = v => Math.floor(v / clearance), near = new Map();
    for (const t of targets) {
      const key = cell(t.x) * 1e6 + cell(t.y);
      if (!near.has(key)) near.set(key, []);
      near.get(key).push(t);
    }
    // Clear of them by `room`, which is at most `clearance`; a disc lies
    // on a target nearer than their two radii.
    const offTargets = (c, room = clearance) => {
      const i = cell(c.x), j = cell(c.y);
      for (let a = i - 1; a <= i + 1; a++) for (let b = j - 1; b <= j + 1; b++)
        for (const t of near.get(a * 1e6 + b) || []) if (Math.hypot(t.x - c.x, t.y - c.y) < room) return false;
      return true;
    };
    const onTarget = c => !offTargets(c, switchTargetR() + discR);
    const offScreen = c => c.x + discR < 0 || c.x - discR > screenW || c.y + discR < 0 || c.y - discR > screenH;
    const apart = discR * 2 + 4, pcell = v => Math.floor(v / apart);
    // The discs placed in the order given (#355).
    function placeAll(order) {
      // The discs placed, filed the same way in squares of the gap they keep.
      const filed = new Map(), at = {}, moving = [];
      const file = c => {
        const key = pcell(c.x) * 1e6 + pcell(c.y);
        if (!filed.has(key)) filed.set(key, []);
        filed.get(key).push(c);
      };
      const offPlaced = c => {
        const i = pcell(c.x), j = pcell(c.y);
        for (let a = i - 1; a <= i + 1; a++) for (let b = j - 1; b <= j + 1; b++)
          for (const o of filed.get(a * 1e6 + b) || []) if (Math.hypot(o.x - c.x, o.y - c.y) < apart) return false;
        return true;
      };
      const clear = c => offTargets(c) && offButtons(c) && offPlaced(c);
      for (const id of order) {
        const p = trackPoint(id, TRACK_GEOM[id].fouling + BADGE_PAST), c = view.toScreen(p.x, p.y);
        at[id] = { p, c };
        if (offTargets(c) && offButtons(c) && (offScreen(c) || offPlaced(c))) file(c); else moving.push(id);
      }
      for (const id of moving) {
        const g = TRACK_GEOM[id], last = g.length - discR / view.k, under = !offButtons(at[id].c);
        // A disc moved from under a button takes only a spot wholly on the
        // screen, so it shows or is left out, never parked just off an edge.
        const fits = c => clear(c) && (!under || (c.x - discR >= 0 && c.x + discR <= screenW && c.y - discR >= 0 && c.y + discR <= screenH));
        let found = false;
        for (let s = g.fouling + BADGE_PAST + ds; s <= last; s += ds) {
          const p = trackPoint(id, s), c = view.toScreen(p.x, p.y);
          if (fits(c)) { at[id] = { p, c }; found = true; break; }
        }
        // Under a button, it may also step back toward the fouling point.
        for (let s = g.fouling + BADGE_PAST - ds; under && !found && s >= g.fouling + discR / view.k; s -= ds) {
          const p = trackPoint(id, s), c = view.toScreen(p.x, p.y);
          if (fits(c)) { at[id] = { p, c }; found = true; }
        }
        if (!found && (under || (camera.map && (!offPlaced(at[id].c) || onTarget(at[id].c))))) at[id] = null;
        else file(at[id].c);
      }
      return at;
    }
    let at = placeAll(Object.keys(YARD_TRACKS));
    const ends = a => DISC_ENDS.filter(id => a[id]).length;
    if (camera.map && ends(at) < DISC_ENDS.length) {
      const again = placeAll(DISC_ENDS_FIRST);
      if (ends(again) > ends(at)) at = again;
    }
    badgeMemo = { view, frame: frameNo, buttons, at };
    return at;
  }

  // Where a padlocked switch's lock goes (#227): beside its target, off
  // the track where it can be, so it reads as that switch's and never
  // lies over stock on the next track. Tried at the corners on the switch
  // name's side, then straight out on that side, then the same on the
  // other side; the first with no track under it (stock counted as wide
  // as it's drawn), or failing that the one with least. PADLOCK_MAX_PX
  // keeps it small close in. Screen point `x`, `y` and size `w`, by switch
  // id, worked out once for each view. Retunable.
  const PADLOCK_MAX_PX = 12;
  let padlockMemo = { view: null, at: {} };
  function padlockSpot(id) {
    if (padlockMemo.view !== view) padlockMemo = { view, at: {} };
    if (padlockMemo.at[id]) return padlockMemo.at[id];
    const k = view.k, r = Math.max(6, k * 1.6), w = Math.min(PADLOCK_MAX_PX, Math.max(7, r * 0.9));
    const c = view.toScreen(NODES[id].x, NODES[id].y), n = nameSide(id), t = { x: -n.y, y: n.x };
    const half = Math.max(10, 3 * k) / 2 + 2;   // half the stock's drawn width, and a little
    const own = new Set([SWITCHES[id].trunk, ...SWITCHES[id].legs]);   // its own track isn't the next track
    const out = (a, b) => { const x = n.x * a + t.x * b, y = n.y * a + t.y * b, d = Math.hypot(x, y); return { x: x / d, y: y / d }; };
    const dirs = [1, -1].flatMap(a => [out(a, 1), out(a, -1), out(a, 0)]);
    let best = null, least = Infinity;
    for (const d of dirs) {
      const reach = r + w * 0.6 + 2, x = c.x + d.x * reach, y = c.y + d.y * reach;
      const across = trackInside({ x0: x - w / 2 - half, x1: x + w / 2 + half, y0: y - w / 2 - half, y1: y + w / 2 + half }, own);
      if (across < least - 0.5) { best = { x, y, w }; least = across; }
      if (across < 0.5) break;
    }
    return (padlockMemo.at[id] = best);
  }

  // Where the yard is clear of what stands over its top: below the clock,
  // Skip and the north arrow, and below the job and main-line chips while
  // they're open and Paused while paused. The switch menu keeps below it
  // (#23), and so does the arrow to the loco.
  const clearTop = () => [...openChipBoxes(), pausedBox()].filter(Boolean)
    .reduce((t, b) => Math.max(t, b.y1 + 4), MAP_INSET.top);
  const openChipCount = () => (jobChip.classList.contains("open") ? 1 : 0) + (mainChip.classList.contains("open") ? 1 : 0);
  // The job and main-line chips while open, as boxes on the canvas, 2 px
  // round, for the switch names to keep clear of (#173). Read again only
  // when a chip opens, closes, moves or changes its text, so a frame
  // doesn't force a layout.
  let chipMemo = { key: null, boxes: [] };
  function openChipBoxes() {
    const open = [jobChip, mainChip].filter(c => c.classList.contains("open"));
    const key = `${screenW}x${screenH} ${open.map(c => `${c.id} ${c.style.top} ${c.textContent}`).join("|")}`;
    if (chipMemo.key !== key) {
      const cr = canvas.getBoundingClientRect();
      chipMemo = { key, boxes: open.map(el => { const q = el.getBoundingClientRect();
        return { x0: q.left - cr.left - 2, x1: q.right - cr.left + 2, y0: q.top - cr.top - 2, y1: q.bottom - cr.top + 2 }; }) };
    }
    return chipMemo.boxes;
  }
  // While paused, where "Paused" stands (#175): a pill under the clock and
  // any chip open, in the chips' slot and shape, so it never covers the
  // yard's middle, where the player looks; the switch names keep clear of
  // it. Null when not paused. Retunable.
  const PAUSED_FONT = "600 15px system-ui, sans-serif";
  let pausedWidth = null;   // measured once: setting the font each frame costs (#352)
  function pausedBox() {
    if (!paused) return null;
    if (pausedWidth === null) {
      const font = ctx.font;
      ctx.font = PAUSED_FONT;
      pausedWidth = ctx.measureText("Paused").width + 28;
      ctx.font = font;
    }
    const w = pausedWidth, y0 = 54 + 38 * openChipCount();
    return { x0: screenW / 2 - w / 2, x1: screenW / 2 + w / 2, y0, y1: y0 + 32 };
  }

  // The name flash (#23): after the player throws a switch, its name and new
  // position show beside it, in its target's colour, for
  // SWITCH_FLASH_SECONDS of screen time (not game time, so a skip or a
  // pause doesn't cut it short), fading out over the last of it, so a wrong
  // throw is seen. Display only: INPUT calls flashSwitch() after a throw.
  const switchFlash = { id: null, until: 0 };
  function flashSwitch(id) { switchFlash.id = id; switchFlash.until = performance.now() + SWITCH_FLASH_SECONDS * 1000; }
  // Where the flash stands, beside the switch on its name's side, or the
  // other side if that's off screen; null when none shows. Not on the Map.
  // Sets the flash's font.
  const FLASH_PX = SWITCH_NAME_PX + 1;
  function switchFlashLabel() {
    const left = (switchFlash.until - performance.now()) / 1000, id = switchFlash.id;
    if (!id || left <= 0 || camera.map) return null;
    ctx.font = `700 ${FLASH_PX}px system-ui, sans-serif`;
    const r = Math.max(6, view.k * 1.6) * 1.2, h = FLASH_PX + 2;
    const normal = state.switches[id].set === SWITCHES[id].normal;
    const text = `${id} ${normal ? "normal" : "reversed"}`, w = ctx.measureText(text).width + 12, bh = h + 6;
    // A spot is free when it is on the canvas, clear of what stands over
    // it (the strip under the clock, Skip and the north arrow, the column of
    // buttons at the top left, the Jobs button, any chip open and Paused), and off every switch's
    // target, its own too, so the flash never hides the switch a wrong
    // throw should have been. Failing that, the spot hidden least: a share of it
    // hidden costs ten times that share, a target covered one each.
    const c = view.toScreen(NODES[id].x, NODES[id].y), n = nameSide(id), t = { x: -n.y, y: n.x };
    const targets = Object.keys(SWITCHES).map(o => view.toScreen(NODES[o].x, NODES[o].y));
    let box = null, bestCost = Infinity;
    const cr = canvas.getBoundingClientRect(), rectOf = el => { const q = el.getBoundingClientRect(); return { x0: q.left - cr.left - 4, x1: q.right - cr.left + 4, y0: q.top - cr.top - 4, y1: q.bottom - cr.top + 4 }; };
    const over = [{ x0: -Infinity, x1: Infinity, y0: -Infinity, y1: MAP_INSET.top }, { x0: -Infinity, x1: 0, y0: -Infinity, y1: Infinity },
      { x0: screenW, x1: Infinity, y0: -Infinity, y1: Infinity }, { x0: -Infinity, x1: Infinity, y0: screenH, y1: Infinity },
      rectOf(zoomEl), rectOf(jobsBtn), ...[jobChip, mainChip].filter(el => el.classList.contains("open")).map(rectOf), ...[pausedBox()].filter(Boolean)];
    const hidden = b => over.reduce((a, o) => a + Math.max(0, Math.min(b.x1, o.x1) - Math.max(b.x0, o.x0)) * Math.max(0, Math.min(b.y1, o.y1) - Math.max(b.y0, o.y0)), 0) / ((b.x1 - b.x0) * (b.y1 - b.y0));
    // Beside it on each side, then the corners, then a step and two steps
    // farther out.
    const dirs = [n, { x: -n.x, y: -n.y }, t, { x: -t.x, y: -t.y }];
    const diag = [[1, 1], [1, -1], [-1, 1], [-1, -1]].map(([a, b]) => ({ x: (n.x * a + t.x * b) * Math.SQRT1_2, y: (n.y * a + t.y * b) * Math.SQRT1_2 }));
    const spots = [0, 1, 2].flatMap(far => [...dirs, ...diag].map(d => ({ d, far })));
    for (const { d, far } of spots) {
      const x = c.x + d.x * (r + 4 + w / 2 + far * (r * 2 + 8)), y = c.y + d.y * (r + 4 + bh / 2 + far * (r * 2 + 8));
      const b = { x0: x - w / 2, x1: x + w / 2, y0: y - bh / 2, y1: y + bh / 2 };
      const cost = 10 * Math.min(1, hidden(b)) +
        targets.filter(q => q.x > b.x0 - r && q.x < b.x1 + r && q.y > b.y0 - r && q.y < b.y1 + r).length;
      if (cost < bestCost) { box = b; bestCost = cost; }
      if (!cost) break;
    }
    return { id, text, box, color: normal ? PALETTE.switchNormal : PALETTE.switchReversed, alpha: Math.min(1, left / 0.4) };
  }
  function drawSwitchFlash() {
    const f = switchFlashLabel();
    if (!f) return;
    const b = f.box;
    ctx.globalAlpha = f.alpha;
    ctx.fillStyle = PALETTE.bg; ctx.strokeStyle = f.color; ctx.lineWidth = 1.5;
    ctx.beginPath(); (ctx.roundRect ? ctx.roundRect(b.x0, b.y0, b.x1 - b.x0, b.y1 - b.y0, 6) : ctx.rect(b.x0, b.y0, b.x1 - b.x0, b.y1 - b.y0)); ctx.fill(); ctx.stroke();
    ctx.fillStyle = f.color; ctx.textAlign = "center"; ctx.textBaseline = "middle";
    ctx.fillText(f.text, (b.x0 + b.x1) / 2, (b.y0 + b.y1) / 2 + 0.5);
    ctx.globalAlpha = 1; ctx.textAlign = "start"; ctx.textBaseline = "alphabetic";
  }

  // A switch's button in the close-switches menu (#23): a small diagram of
  // switch `id`, turned as the screen shows it, its trunk and both legs,
  // with the leg a throw would set it to in its target's colours (a green
  // disc for normal, a yellow triangle along it for reversed). The normal
  // leg runs straight on from the trunk, pointing as it does DIAGRAM_LOOK
  // metres out, and the reversed leg leaves it DIAGRAM_SPLAY to the side it
  // lies on there, wider than the track's angle, so which way a switch
  // diverges shows at a glance. SVG markup, `size` px square. Retunable.
  const DIAGRAM_LOOK = 15, DIAGRAM_SPLAY = Math.PI / 5;
  function switchDiagram(id, size) {
    const sw = SWITCHES[id], to = sw.legs.find(seg => seg !== state.switches[id].set), normal = to === sw.normal;
    const reversedLeg = sw.legs.find(seg => seg !== sw.normal), o = view.toScreen(NODES[id].x, NODES[id].y);
    const out = seg => {
      const atA = SEGMENTS[seg].a === id, w = walk(seg, atA ? 0 : segmentLength(seg), atA ? 1 : -1, DIAGRAM_LOOK), p = pointOn(w.seg, w.s);
      const q = view.toScreen(p.x, p.y); return { x: q.x - o.x, y: q.y - o.y };
    };
    const n = out(sw.normal), r = out(reversedLeg), base = Math.atan2(n.y, n.x);
    const side = Math.sign(n.x * r.y - n.y * r.x) || 1;
    const len = size * 0.4, end = a => ({ x: Math.cos(a) * len, y: Math.sin(a) * len });
    const ends = { trunk: end(base + Math.PI), normal: end(base), reversed: end(base + side * DIAGRAM_SPLAY) };
    // Centred on the figure, not on the switch.
    const xs = [0, ...Object.values(ends).map(e => e.x)], ys = [0, ...Object.values(ends).map(e => e.y)];
    const dx = size / 2 - (Math.min(...xs) + Math.max(...xs)) / 2, dy = size / 2 - (Math.min(...ys) + Math.max(...ys)) / 2;
    const P = q => `${(q.x + dx).toFixed(1)},${(q.y + dy).toFixed(1)}`, O = { x: 0, y: 0 };
    const line = (q, colour, w) => `<path d="M${P(O)}L${P(q)}" stroke="${colour}" stroke-width="${w}" stroke-linecap="round"/>`;
    const colour = normal ? PALETTE.switchNormal : PALETTE.switchReversed, toEnd = normal ? ends.normal : ends.reversed;
    let svg = line(ends.trunk, PALETTE.rails, 3) + line(normal ? ends.reversed : ends.normal, PALETTE.trackFar, 2.5) + line(toEnd, colour, 4);
    const m = size * 0.1, ux = toEnd.x / len, uy = toEnd.y / len, edge = `stroke="${PALETTE.switchEdge}" stroke-width="1.5"`;
    svg += normal ? `<circle cx="${dx.toFixed(1)}" cy="${dy.toFixed(1)}" r="${(m * 0.9).toFixed(1)}" fill="${colour}" ${edge}/>`
      : `<path d="M${P({ x: ux * m * 1.3, y: uy * m * 1.3 })}L${P({ x: -ux * m * 0.7 - uy * m, y: -uy * m * 0.7 + ux * m })}` +
        `L${P({ x: -ux * m * 0.7 + uy * m, y: -uy * m * 0.7 - ux * m })}Z" fill="${colour}" ${edge}/>`;
    return `<svg width="${size}" height="${size}" viewBox="0 0 ${size} ${size}" fill="none" aria-hidden="true">${svg}</svg>`;
  }

  // The buttons a switch name keeps clear of, the column at the top left
  // and the Jobs button, as boxes on the canvas: read again only when the
  // screen's size or the Jobs button's label changes, so a frame doesn't
  // force a layout.
  let nameButtons = { key: null, boxes: [] };
  function nameButtonBoxes() {
    const key = `${screenW}x${screenH} ${jobsBtn.textContent}`;
    if (nameButtons.key !== key) {
      const cr = canvas.getBoundingClientRect();
      nameButtons = { key, boxes: [zoomEl, jobsBtn].map(el => { const q = el.getBoundingClientRect();
        return { x0: q.left - cr.left - 2, x1: q.right - cr.left + 2, y0: q.top - cr.top - 2, y1: q.bottom - cr.top + 2 }; }) };
    }
    return nameButtons.boxes;
  }

  // The clock and Skip, as boxes on the canvas, 2 px round, for the track
  // discs to keep clear of (#258): read again only when the screen's size
  // or the clock's shift text changes.
  let clockMemo = { key: null, boxes: [] };
  function clockBoxes() {
    const key = `${screenW}x${screenH} ${clockShift.textContent}`;
    if (clockMemo.key !== key) {
      const cr = canvas.getBoundingClientRect();
      clockMemo = { key, boxes: ["clock", "skipBtn"].map(id => { const q = document.getElementById(id).getBoundingClientRect();
        return { x0: q.left - cr.left - 2, x1: q.right - cr.left + 2, y0: q.top - cr.top - 2, y1: q.bottom - cr.top + 2 }; }) };
    }
    return clockMemo.boxes;
  }

  // Switch names (#139), so a job sheet's "run round via J5" can be
  // followed: each switch's id beside its target, on the side away from
  // its diverging leg, or else the other side, or else round it, off the
  // track where it can be (#203): the first of those spots with no track
  // under it, or failing that the one with least, but never one nearer
  // another switch than its own. In play and on the Map's
  // yard steps, where a dot marks each switch; the dev overlay shows its
  // own. A name that would cover a switch target, a track disc, a padlock,
  // a coupling, the north arrow, the arrow to the loco or another name,
  // or sit under the clock, the buttons at the top left, the Jobs
  // button, an open chip (#173), Paused, the notice showing (#259) or the
  // Map's title (#364), is left out, so a crowded view thins itself; so
  // is one whose switch's target is wholly off the screen (#232), as it
  // names nothing the player can see.
  // A taken job's run-round switch is placed first, so it shows if it can.
  // The names' places are kept (`namesMemo`) while the view, what they
  // keep clear of, the order they are placed in and the switch flashing
  // are what they were, and only drawn (#394).
  let namesMemo = { view: null, used: [], order: "", flash: null, placed: [] };
  function drawSwitchNames() {
    if (camera.map === 3) return;
    const k = view.k, onMap = camera.map > 0, px = onMap ? SWITCH_NAME_MAP_PX : SWITCH_NAME_PX, h = px + 2, used = [];
    // On the Map a name also keeps SWITCH_NAME_MAP_GAP from the names
    // placed before it above and below it (#355); side by side, the 4 px
    // the box adds to the name's width keeps them apart.
    const names = [], apart = onMap ? SWITCH_NAME_MAP_GAP : 0;
    const hits = (b, o, g) => b.x0 < o.x1 && b.x1 > o.x0 && b.y0 - g < o.y1 && b.y1 + g > o.y0;
    const free = b => b.x0 >= 0 && b.x1 <= screenW && b.y0 >= MAP_INSET.top && b.y1 <= screenH &&
      !used.some(o => hits(b, o, 0)) && !names.some(o => hits(b, o, apart));
    const keep = (c, r) => used.push({ x0: c.x - r, x1: c.x + r, y0: c.y - r, y1: c.y + r });
    const r = switchTargetR(), discR = trackDiscR();
    for (const id in SWITCHES) {
      const c = view.toScreen(NODES[id].x, NODES[id].y);
      keep(c, r);
      if (onMap) { ctx.fillStyle = PALETTE.light; ctx.beginPath(); ctx.arc(c.x, c.y, 2, 0, Math.PI * 2); ctx.fill(); }
      if (!onMap && padlocked(id)) { const l = padlockSpot(id); keep(l, l.w * 0.6); }
    }
    for (const id in YARD_TRACKS) if (trackBadges()[id]) keep(trackBadges()[id].c, discR);
    used.push(northArrowBox());
    if (onMap) used.push(mapTitle());   // #364
    used.push(...nameButtonBoxes(), ...openChipBoxes(), ...locoArrowBoxes());
    const pb = pausedBox(), nb = noticeBox();
    if (pb) used.push(pb);
    if (nb) used.push(nb);   // #259
    if (!onMap) for (const cp of couplings()) keep(view.toScreen(cp.at.x, cp.at.y), Math.max(2.5, k * 0.5) * 2.4 + 2);
    const flash = switchFlashLabel();
    if (flash) used.push(flash.box);
    // A name's box is always within the screen below MAP_INSET.top, so
    // what lies wholly outside that can't be in its way (#352).
    const inside = { x0: 0, x1: screenW, y0: MAP_INSET.top, y1: screenH };
    const crossing = used.filter(o => o.x1 > inside.x0 && o.x0 < inside.x1 && o.y1 > inside.y0 && o.y0 < inside.y1);
    used.length = 0; used.push(...crossing);
    // A name is read as the nearest switch's, so a spot nearer another
    // switch than its own is never taken.
    // A name's box lies inside, so a switch at least `own` from inside is
    // no nearer it than its own (#352).
    const boxTo = (b, c) => Math.hypot(Math.max(b.x0 - c.x, 0, c.x - b.x1), Math.max(b.y0 - c.y, 0, c.y - b.y1));
    const dots = Object.keys(SWITCHES).map(o => { const c = view.toScreen(NODES[o].x, NODES[o].y); return { id: o, c, out: boxTo(inside, c) }; });
    const ownNearest = (b, id, c) => { const own = boxTo(b, c); return dots.every(d => d.id === id || d.out >= own || boxTo(b, d.c) >= own); };
    const first = new Set(openJobs().filter(j => j.taken).map(jobRunRound).filter(Boolean));
    const order = [...first, ...Object.keys(SWITCHES).filter(id => !first.has(id))];
    // The track on the screen, as pieces, and how far it is drawn either
    // side of its line, rails and ties close in.
    const halfTrack = onMap ? 1 : k >= TRACK_DETAIL_K ? k * TIE_LENGTH / 2 : Math.max(3, k) / 2;
    ctx.font = `600 ${px}px system-ui, sans-serif`;
    ctx.textAlign = "center"; ctx.textBaseline = "middle"; ctx.lineJoin = "round";
    const orderKey = order.join(), flashId = flash ? flash.id : null, M = namesMemo;
    const kept = M.view === view && M.order === orderKey && M.flash === flashId && sameBoxes(M.used, used);
    const placed = kept ? M.placed : [];
    if (!kept) for (const id of order) {
      if (flash && flash.id === id) continue;   // its flash stands in for its name
      const c = view.toScreen(NODES[id].x, NODES[id].y);
      if (c.x + r < 0 || c.x - r > screenW || c.y + r < 0 || c.y - r > screenH) continue;   // its target is off the screen
      const w = ctx.measureText(id).width + 4, n = nameSide(id);
      // Beside the switch, on its name's side, else the other; then round
      // it (to either side, above, below, the corners), nearest its name's
      // side first; then, in a play view twisted by hand (#96), where the
      // first two can lie on a diagonal and overlap the switch's own
      // target, out along the same line just far enough to clear it.
      const gap = r + 3, near = [], far = [], g2 = Math.max(gap * 0.75, r + 1);   // corners clear of the target
      for (const side of [1, -1]) {
        const nx = n.x * side, ny = n.y * side;
        const t = Math.min(Math.abs(nx) > 1e-6 ? (gap + w / 2) / Math.abs(nx) : Infinity, Math.abs(ny) > 1e-6 ? (gap + h / 2) / Math.abs(ny) : Infinity);
        near.push({ x: c.x + nx * (gap + w / 2), y: c.y + ny * (gap + h / 2) });
        far.push({ x: c.x + nx * t, y: c.y + ny * t });
      }
      const round = [[1, 0], [-1, 0], [0, 1], [0, -1], [1, 1], [1, -1], [-1, 1], [-1, -1]]
        .map(([sx, sy]) => ({ x: c.x + sx * ((sy ? g2 : gap) + w / 2), y: c.y + sy * ((sx ? g2 : gap) + h / 2), lean: (sx * n.x + sy * n.y) / Math.hypot(sx, sy) }))
        .sort((p, q) => q.lean - p.lean);
      // How much track a box lies across, the track's width counted.
      const onTrack = b => trackInside({ x0: b.x0 - halfTrack, x1: b.x1 + halfTrack, y0: b.y0 - halfTrack, y1: b.y1 + halfTrack });
      let best = null, least = Infinity;
      for (const { x, y } of near.concat(round, !onMap && camera.twist ? far : [])) {
        const b = { x0: x - w / 2, x1: x + w / 2, y0: y - h / 2, y1: y + h / 2 };
        if (!free(b) || !ownNearest(b, id, c)) continue;
        const across = onTrack(b);
        if (across < least - 0.5) { best = { b, x, y }; least = across; }
        if (across < 0.5) break;
      }
      if (!best) continue;
      names.push(best.b);
      placed.push({ id, x: best.x, y: best.y });
    }
    if (!kept) namesMemo = { view, used: used.slice(), order: orderKey, flash: flashId, placed };
    for (const { id, x, y } of placed) {
      ctx.strokeStyle = PALETTE.bg; ctx.lineWidth = 3; ctx.strokeText(id, x, y + 0.5);
      ctx.fillStyle = PALETTE.light; ctx.fillText(id, x, y + 0.5);
    }
    ctx.textAlign = "start"; ctx.textBaseline = "alphabetic";
  }

  // The clock at the top: the time, then the day and the shift. Written
  // only when it changes.
  const clockTime = document.getElementById("clockTime"), clockShift = document.getElementById("clockShift");
  let clockMinute = null;
  function renderClock() {
    if (Math.floor(state.clock / 60) === clockMinute) return;
    clockMinute = Math.floor(state.clock / 60);
    const shift = shiftAt(state.clock);
    clockTime.textContent = clockText(state.clock);
    clockShift.textContent = `Day ${dayOf(state.clock)} · Shift ${clockText(shift.start).slice(0, 2)}–${clockText(shift.end).slice(0, 2)}`;
    placeSkipMenu();
  }


  // The dev overlay (#42), for troubleshooting: while `dev.on`, the yard's
  // ids and the figures play hides, drawn over the yard, and a panel of
  // STATE under the clock, folded to its header while `dev.folded`. A long
  // press on the version number turns it on or off (INPUT); it starts off
  // at every load. Display only: every figure is read from STATE or an
  // existing helper, and it never takes a tap but on its own panel.
  const dev = { on: false, folded: false };
  const devTime = at => `day ${dayOf(at)} ${clockText(at)}:${pad2(Math.floor(at % 60))}`;
  // Labels over the yard: at each coupling its gap past touching, its air's
  // charge and the shunter's work with the seconds left; each vehicle's id,
  // its train's and its speed when moving, and HB with its hand brake on;
  // each switch's id and the leg it is set for; each yard track's id; each
  // segment's id at its middle. Placed in that order, and a label that
  // would overlap a coupling ring or one already placed is left out, so
  // the yard thins itself out zoomed out. On the Map's yard steps, only
  // the switches and the tracks; none on the lines out of Junín.
  function drawDevLabels() {
    if (camera.map === 3) return;
    const k = view.k, h = DEV_LABEL_PX + 2, used = [];   // screen boxes taken
    const free = b => !used.some(o => b.x0 < o.x1 && b.x1 > o.x0 && b.y0 < o.y1 && b.y1 > o.y0);
    ctx.font = `600 ${DEV_LABEL_PX}px ui-monospace, Menlo, Consolas, monospace`;
    ctx.textAlign = "center"; ctx.textBaseline = "middle"; ctx.lineJoin = "round";
    // `text` at world point (x, y), `dy` CSS px below it, if it fits.
    const label = (text, x, y, colour, dy = 0) => {
      const c = view.toScreen(x, y), w = ctx.measureText(text).width, cy = c.y + dy;
      const b = { x0: c.x - w / 2 - 2, x1: c.x + w / 2 + 2, y0: cy - h / 2, y1: cy + h / 2 };
      if (b.x1 < 0 || b.x0 > screenW || b.y1 < 0 || b.y0 > screenH || !free(b)) return;
      used.push(b);
      ctx.strokeStyle = PALETTE.bg; ctx.lineWidth = 3; ctx.strokeText(text, c.x, cy);
      ctx.fillStyle = colour; ctx.fillText(text, c.x, cy);
    };
    const keep = (x, y, r) => { const c = view.toScreen(x, y); used.push({ x0: c.x - r, x1: c.x + r, y0: c.y - r, y1: c.y + r }); };
    const swR = camera.map ? 4 : Math.max(6, k * 1.6) * 1.2, discR = camera.map ? 9 : Math.max(8, Math.min(12, k * 2));
    for (const id in SWITCHES) keep(NODES[id].x, NODES[id].y, swR);          // the switch targets and track discs, kept clear
    used.push(northArrowBox());   // the north arrow and its N, wherever it points (#136)
    for (const id in YARD_TRACKS) { const b = trackBadges()[id]; if (b) keep(b.p.x, b.p.y, discR); }
    if (!camera.map) {
      const cs = couplings(), ring = Math.max(2.5, k * 0.5) * 2.4 + 2;
      for (const c of cs) keep(c.at.x, c.at.y, ring);   // the rings too
      for (const c of cs) {
        const air = state.air[c.key], w = state.work[c.key];
        const parts = [`${((c.hooked ? state.gaps[c.key] : c.gap) * 100).toFixed(1)} cm${c.hooked ? "" : " apart"}`];
        if (air !== undefined) parts.push(`air ${Math.round(air * 100)}%`);
        if (w) parts.push(`${w.kind === "hook" ? "hook up" : "uncouple"} ${Math.max(0, Math.ceil(w.done - state.clock))} s`);
        label(parts.join(" · "), c.at.x, c.at.y, PALETTE.air, -(ring + h / 2));
      }
      for (const id in state.vehicles) {
        const v = state.vehicles[id], p = pointOn(v.seg, v.s);
        label(`${id} · ${v.train}${v.speed ? ` · ${(Math.abs(v.speed) * 3.6).toFixed(1)} km/h` : ""}`, p.x, p.y, PALETTE.light);
        if (v.handBrake) label("HB", p.x, p.y, PALETTE.switchReversed, h);
      }
    }
    for (const id in SWITCHES) {
      const set = state.switches[id].set;
      label(`${id} → ${set}`, NODES[id].x, NODES[id].y, set === SWITCHES[id].normal ? PALETTE.switchNormal : PALETTE.switchReversed, swR + h / 2 + 1);
    }
    for (const id in YARD_TRACKS) {
      const b = trackBadges()[id];
      if (!b) continue;
      label(id, b.p.x, b.p.y, PALETTE.light, discR + h / 2 + 1);
    }
    if (!camera.map) for (const id in SEGMENTS) {
      const p = pointOn(id, segmentLength(id) / 2);
      label(id, p.x, p.y, PALETTE.north);
    }
    ctx.textAlign = "start"; ctx.textBaseline = "alphabetic";
  }

  // The panel: the clock raw and as day and time, day or night by the
  // night rule, the seed; who holds the main; the through trains, the
  // Retiro road trains and the arrivals held outside; the open jobs; the
  // industries and the pool;
  // stateProblems(), run every DEV_PROBLEMS_SECONDS as it checks the whole
  // yard. Written only when it changes.
  const devPanel = document.getElementById("devPanel"), devHead = document.getElementById("devHead");
  const devBody = document.getElementById("devBody");
  // In landscape the panel runs down to --dev-foot above the yard's foot
  // (#219): 8 px, or 8 px above the Jobs button where the two would meet,
  // as on a narrow phone on its side. Measured again only when the screen's
  // size or the Jobs button's label changes, as nameButtonBoxes() is.
  let devHeadText = "", devBodyHtml = "", devProblems = [], devCheckedAt = -Infinity, devFoot = { key: null, px: 8 };
  function renderDevPanel() {
    devPanel.classList.toggle("open", dev.on);
    if (!dev.on) return;
    devPanel.style.setProperty("--dev-top", `${54 + 38 * (openChipCount() + (paused ? 1 : 0))}px`);   // under Paused too
    const jobsBox = nameButtonBoxes()[1];                 // 2 px round the Jobs button, in the yard's px
    if (devFoot.key !== nameButtons.key) {
      const right = devPanel.getBoundingClientRect().right - canvas.getBoundingClientRect().left;
      devFoot = { key: nameButtons.key, px: jobsBox.x0 < right ? screenH - jobsBox.y0 + 6 : 8 };
      devPanel.style.setProperty("--dev-foot", `${devFoot.px}px`);
    }
    const now = performance.now();
    if (now - devCheckedAt >= DEV_PROBLEMS_SECONDS * 1000) { devProblems = stateProblems(); devCheckedAt = now; }
    const head = `${dev.folded ? "▸" : "▾"} ${clockText(state.clock)}:${pad2(Math.floor(state.clock % 60))} · ${devProblems.length} problem${devProblems.length === 1 ? "" : "s"}`;
    if (head !== devHeadText) devHead.textContent = devHeadText = head;
    devPanel.classList.toggle("folded", dev.folded);
    if (dev.folded) return;
    const at = t => t === null || t === undefined ? "–" : devTime(t);
    const row = (key, text, warn = false) => `<div${warn ? ' class="warn"' : ""}><b>${key}</b> ${text}</div>`;
    let html = row("clock", `${state.clock.toFixed(1)} s · ${devTime(state.clock)} · ${byDay(state.clock) ? "by day" : "at night"} ` +
      `(day is ${clockText(DAYLIGHT_FROM)}–${clockText(DAYLIGHT_TO)}) · seed ${state.seed}`);
    // The jobs next, those taken first, so they show without scrolling on
    // the smallest phones on their side (#223), where the panel holds only
    // a few rows.
    for (const j of [...openJobs()].sort((x, y) => y.taken - x.taken)) html += row(j.id, `${j.short || j.title} · ${j.taken ? `taken · moves ${j.moves} of par ${+jobPar(j).toFixed(1)}` : "not taken"}` +
      ` · due ${at(j.due)}`, j.due <= state.clock);
    if (!openJobs().length) html += row("jobs", "none open");
    for (const a in AUTHORITIES) { const h = state.authority[a];
      html += row(AUTHORITIES[a].name, h.held ? `held by you until ${at(h.until)}` : "clear", h.held && state.clock > h.until); }
    for (const r of state.through) html += row("through", `${r.id} · ${r.status}${r.cause ? ` · ${r.cause}` : ""} · booked ${at(r.at)}, ` +
      `enters ${at(r.enters)}${r.late ? ` · late ${Math.round(r.late)} s` : ""}${r.vehicles.length ? ` · ${(r.speed * 3.6).toFixed(1)} km/h` : ""}`,
      r.status !== "offered" && r.status !== "running" && r.status !== "standing");
    if (!state.through.length) html += row("through", "none");
    for (const r of state.road) html += row("road", `${r.id} · ${r.kind} · ${r.status}${r.why ? ` · ${r.why}` : ""} · booked ${at(r.at)} · ` +
      `${r.route} leg ${r.leg}${r.locks.length ? ` · locked ${r.locks.join(" ")}` : ""}${r.vehicles.length ? ` · ${(r.speed * 3.6).toFixed(1)} km/h` : ""}`,
      r.status === "refused" || r.blocked);
    for (const r of state.held) html += row("held", `${r.tt} · due ${at(r.at)}, outside`, true);
    for (const id in state.industries) {
      const i = state.industries[id];
      html += row(id, `set-out ${i.setOut || "–"} · ready ${at(i.readyAt)} · pull ${i.pull || "–"}`);
    }
    html += row("pool", `${Object.keys(state.pool).length} cars · joined ${state.poolCount.joined}, left ${state.poolCount.left} since ${at(state.poolSince)}`);
    html += row("problems", devProblems.length ? devProblems.join("; ") : "none", devProblems.length > 0);
    if (html !== devBodyHtml) devBody.innerHTML = devBodyHtml = html;
  }
