  // ==================================================
  // WORLD DATA
  // ==================================================
  // What every yard shares comes first: the kinds of rolling stock and how
  // cars are numbered and painted. Then YARDS, each yard's own data by id;
  // the yard being played (YARD_ID) is unpacked under the same names at the
  // end, so the rest of the game reads NODES, TIMETABLE and the others as if
  // there were one yard (#22). A new yard is a new entry in YARDS.

  // Kinds of rolling stock. Lengths are over the couplers. FA-era cars run
  // on plain bearings (Unconfirmed); the locos on roller bearings.
  // A freight car kind has its Spanish name, its FA type code (type and
  // sub-type, NEFA 958), its stencilled tare and load limit (`carga`) in
  // tonnes. Figures, their status and sources:
  // docs/reference/fa-freight-cars.md. Every car length, and the tares and
  // loads marked there as estimates, are Unconfirmed; retunable.
  // How each kind looks from above (#169; Tom, 2026-12-25 and 2026-12-26;
  // docs/reference/rolling-stock-looks.md): `look` names the drawing
  // RENDERING gives it, so a new kind of an existing look needs no new
  // drawing code; `colour` is its body, which is also the whole of it
  // drawn as one bar (zoomed out, and on the Map); `paint` the rest of its
  // colours. FA's paint (NEFA 450, 560–562; the locos from photos), the
  // screen values matched by eye, as the IRAM codes' are not published,
  // and fuel oil's black lightened to a dark grey so it reads on the yard.
  // A kind with `oneService` keeps one service, a flow's load, for good
  // (#176): a tank carries one of wine, fuel oil or gas oil (Tom,
  // 2026-12-30, #318), never two. A tank's body is by its service
  // (`byLoad`; any other, fuel oil's black), and so are the two bands
  // round its barrel and its dome (`bandByLoad`; none where it has none,
  // nor on a car in its old line's paint), so it doesn't
  // change between trips. Gas oil is the railway's own depot fuel, in
  // FA's internal-service livery: green, black bands and dome (NEFA 560,
  // servicio interno; docs/reference/fa-service-traffic.md); the green
  // matched by eye. A share of the wine tanks are private
  // owners' blue (NEFA 560 note 4; not dated to the FA era, so the share
  // is retunable). A coach's sides are one of its kind's `liveries`, picked
  // per coach.
  const FA_PAINT = {
    yellow: "#e8a92e", red: "#c23b2e", charcoal: "#33302c", frame: "#2a2a2a",
    grey: "#a7abaa", greyDark: "#8d9190", runningBoard: "#6f6a62", floor: "#4a3d33", load: "#8b7f70",
    deck: "#d0ab36", oil: "#4a4c51", wine: "#9fa4a6", serviceGreen: "#3f6b44", privateBlue: "#3d6db0", platform: "#555753",
    coachRoof: "#b8bbbc", coachGrey: "#c9c5ca", white: "#e9e8e3", blue: "#2a5aa8", darkBlue: "#1d3561",
    brown: "#6e4a33", gangway: "#2b2b2b",
  };
  // Each car is a little faded or dirty, the same every time: its colours
  // scaled by up to half this either way. Retunable.
  const PAINT_WEAR = 0.12;
  const FREIGHT_GREY = { edge: FA_PAINT.greyDark, runningBoard: FA_PAINT.runningBoard };
  // The Materfer coach body (#77; docs/reference/aconcagua.md). Its length
  // and tare are Assumed (no source; European coaches of the era), and its
  // bearings Unconfirmed. Retunable. Its sides: light grey with a thin red
  // stripe under the windows and dark blue ends (the Aconcagua's photos),
  // or NEFA 450's white window band, red stripe and blue body; a van
  // (furgón) blue, or the older brown.
  const COACH_LIVERIES = [
    { side: FA_PAINT.coachGrey, stripe: FA_PAINT.red, ends: FA_PAINT.darkBlue },
    { side: FA_PAINT.white, stripe: FA_PAINT.red, edge: FA_PAINT.blue, ends: FA_PAINT.blue },
  ];
  const VAN_LIVERIES = [
    { side: FA_PAINT.blue, ends: FA_PAINT.darkBlue },
    { side: FA_PAINT.brown, ends: FA_PAINT.gangway },
  ];
  const MATERFER_COACH = { coach: true, length: 25, tare: 45, carga: 0, axles: 4, bearing: "roller",
                           look: "coach", colour: FA_PAINT.coachGrey, liveries: COACH_LIVERIES,
                           paint: { roof: FA_PAINT.coachRoof, gangway: FA_PAINT.gangway } };
  // FA's loco scheme, one for both (photos, Secondary): yellow short hood
  // and hood ends, charcoal roofs (not black, so they read on the black
  // yard), the red band a thin line down each side, a dark frame and
  // walkways, chevrons on the end platforms. `cab`: the cab's span in
  // metres back from the cab end, behind its short hood (Assumed).
  const FA_LOCO_PAINT = { roof: FA_PAINT.charcoal, frame: FA_PAINT.frame, band: FA_PAINT.red };
  const VEHICLE_TYPES = {
    // The yard engine (#117): an ALCo RSD-35, the San Martín's light
    // branch-and-local loco, C-C with all six axles driven. Its figures are
    // estimates from its weight and its sister, the Renfe 313
    // (docs/reference/diesel-traction.md): `power` at the rail (W),
    // `starting` and `continuous` pull (N), the share of its weight on
    // `driven` axles, its fuel `tank` (L) and burn in the top notch and at
    // idle (L/h). Its length is a placeholder; its paint is FA's, as on
    // the RSD-16 (Unconfirmed for the RSD-35).
    rsd35:     { loco: true, name: "ALCo RSD-35", length: 14, mass: 79e3, axles: 6, bearing: "roller",
                 look: "loco", colour: FA_PAINT.yellow, paint: FA_LOCO_PAINT, cab: [2.2, 4.6],
                 traction: { power: 895e3 * 0.8, starting: 0.25 * 79e3 * G, continuous: 120e3, driven: 1, tank: 2500,
                             topBurn: 1200 * 157.6 / 1000 / DIESEL_DENSITY, idleBurn: 8 } },
    // The Aconcagua's loco (#77), and the through freights' (Tom,
    // 2026-11-24). docs/reference/locomotives.md. The game drives it.
    rsd16:     { loco: true, name: "ALCo RSD-16", length: 17.1, mass: 108e3, axles: 6, bearing: "roller",
                 look: "loco", colour: FA_PAINT.yellow, paint: FA_LOCO_PAINT, cab: [2.6, 5] },
    cubierto:  { name: "Vagón cubierto",  code: "26", length: 15.5, tare: 21, carga: 50, axles: 4, bearing: "plain",
                 look: "boxCar", colour: FA_PAINT.grey, paint: FREIGHT_GREY },
    tolva:     { name: "Tolva cerealera", code: "75", length: 15,   tare: 21, carga: 58, axles: 4, bearing: "plain",
                 look: "hopper", colour: FA_PAINT.grey, paint: FREIGHT_GREY },
    bordeAlto: { name: "Borde alto",      code: "54", length: 14,   tare: 20, carga: 60, axles: 4, bearing: "plain",
                 look: "gondola", colour: FA_PAINT.grey, paint: { ...FREIGHT_GREY, floor: FA_PAINT.floor, load: FA_PAINT.load } },
    plataforma: { name: "Plataforma",     code: "68", length: 19.5, tare: 19, carga: 61, axles: 4, bearing: "plain",
                 look: "flat", colour: FA_PAINT.deck, paint: { frame: FA_PAINT.frame, load: FA_PAINT.load } },
    tanque:    { name: "Vagón tanque",    code: "82", length: 14,   tare: 21, carga: 50, axles: 4, bearing: "plain",
                 look: "tank", colour: FA_PAINT.oil, byLoad: { wine: FA_PAINT.wine, "gas oil": FA_PAINT.serviceGreen },
                 bandByLoad: { "gas oil": FA_PAINT.oil }, oneService: true,
                 privateOwner: { load: "wine", share: 0.25, colour: FA_PAINT.privateBlue },
                 paint: { frame: FA_PAINT.frame, platform: FA_PAINT.platform } },
    // Passenger coaches (#77): one Materfer body, a kind for each FA code.
    coachF:    { ...MATERFER_COACH, name: "Furgón",          code: "F", colour: FA_PAINT.blue, liveries: VAN_LIVERIES },
    coachCT:   { ...MATERFER_COACH, name: "Coche turista",   code: "CT" },
    coachP:    { ...MATERFER_COACH, name: "Coche primera",   code: "P" },
    coachR:    { ...MATERFER_COACH, name: "Coche comedor",   code: "R" },
    coachPA:   { ...MATERFER_COACH, name: "Coche pullman",   code: "PA" },
  };
  // FA's operating digit for plains, low speed (NEFA 956): the third digit
  // of every car's code here.
  const FA_OPERATING_CODE = "3";
  // A car not repainted since FA's unified panel keeps its broad-gauge
  // line's older paint (CARS, in each yard).
  const LINE_PAINT = "#8a5a3a";
  // Numbers for the cars that join from the pool, by kind: FA's
  // broad-gauge range, in the bands the cars above use. The game's;
  // retunable.
  const CAR_NUMBERS = {
    tolva: [64000, 66999], cubierto: [45000, 49999], bordeAlto: [71000, 72999],
    plataforma: [83000, 83999], tanque: [92000, 93999],
  };
  const POOL_LINE = "FCGSM";            // the San Martín's initials, on cars not yet repainted

  const YARDS = {
    junin: (() => {
      // The east end of Junín yard (Buenos Aires), on the San Martín line,
      // from OpenStreetMap: seven yard tracks ladder into one lead, and the
      // locomotive depot fan leaves the northernmost of them just short of the
      // ladder. The yard tracks really run on about 1.1 km west to the station;
      // here they are cut off at a buffer. The lead really runs on into the east
      // throat; here it ends at a buffer, as a head-shunt. The single-track main
      // line runs alongside, joined to the head-shunt by the yard's one real
      // crossover (switches X1 and X2), and runs on off the map at both ends.
      // The turntable turns a loco end for end (#21; TURNTABLE below): its
      // bridge runs on from the spur across the pit. Source and method:
      // docs/reference/junin-yard.md.
      //
      // Track follows OSM's lines, generated by tools/junin_east.py: OSM's
      // corners are rounded with curves, and each track leaves its switch
      // along the switch's direction, then curves onto OSM's line. Switches
      // stand where OSM puts them, except four (one at the ladder's start,
      // three in the fan) that stood closer than 25 m to the one before and
      // were moved out to 25 m. Yard tracks are numbered from the main-line
      // side, fan tracks from the turntable side; the numbers and names are the
      // game's, not the railway's. A segment named name_1, name_2... is one of
      // the pieces of that track, numbered from the end nearer the lead.
      //
      // The yard is turned 20.6° from east so the main line lies along x; NORTH
      // is true north on these axes. Coordinates are metres from where yard
      // track 1 is cut off.
      //
      // Every segment runs from node `a` to node `b`: a straight line, or, with
      // `r`, a circular curve of radius |r| metres that bends right (r > 0) or
      // left (r < 0) on the way from a to b, with x to the right and y down.
      // Track joins smoothly: where segments meet, the curves are laid out so
      // the directions match. A switch sits on a node: `trunk` is the
      // single-track side, `legs` the two diverging routes, and `normal` the leg
      // it starts set to. An optional `spring: true` marks a spring switch, which
      // a move trails through without being flagged (#14); it still stays where
      // it was pushed, as lying back isn't built yet. None at Junín or Rufino
      // (docs/reference/fa-switches.md). A node with only one segment is the end
      // of track, with a buffer stop, unless it is in MAP_EDGES.
      const NORTH = { x: 0.352, y: -0.936 };  // unit vector: (sin 20.6°, −cos 20.6°)
      const NODES = {
        J7:                 { x: 235.56, y: -28.73 },
        J19:                { x: 384.3, y: -122.16 },
        J15:                { x: 280.93, y: -84.6 },
        J14:                { x: 278.28, y: -88.48 },
        J13:                { x: 259.06, y: -72.49 },
        J16:                { x: 293.44, y: -108.35 },
        J18:                { x: 354.26, y: -126.15 },
        J5:                 { x: 262.7, y: -26.18 },
        J1:                 { x: 518.57, y: 0.43 },
        J12:                { x: 258.86, y: -54.63 },
        J10:                { x: 179.3, y: -29.75 },
        T2:                 { x: 601.49, y: -4.23 },
        J17:                { x: 340.44, y: -110.35 },
        J2:                 { x: 493.57, y: 0.33 },
        J11:                { x: 143.12, y: -30.41 },
        J4:                 { x: 411.8, y: -9.27 },
        X2:                 { x: 767.77, y: 10.89 },
        X1:                 { x: 715.14, y: 6.36 },
        J9:                 { x: 345.27, y: -18.3 },
        J8:                 { x: 293.82, y: -23.02 },
        J6:                 { x: 383.07, y: -14.51 },
        J3:                 { x: 452.49, y: -4.98 },
        T1:                 { x: 552.56, y: 0.56 },
        stub2End:           { x: 509.8, y: -36.81 },
        fan5End:            { x: 474.52, y: -160.09 },
        fan6End:            { x: 476.98, y: -153.66 },
        fan7End:            { x: 480.49, y: -147.38 },
        fan4End:            { x: 471.12, y: -167.88 },
        fan3End:            { x: 467.32, y: -177.62 },
        turntableSpurEnd:   { x: 331.01, y: -170.6 },
        fan1End:            { x: 454.03, y: -210.23 },
        fan2End:            { x: 462.63, y: -186.79 },
        stub1End:           { x: 483.86, y: -56.22 },
        fan8End:            { x: 483.02, y: -137.59 },
        throat2End:         { x: 1103.57, y: -13.63 },
        throat1End:         { x: 1105.55, y: -9.74 },
        yard1End:           { x: 0, y: -3.15 },
        yard7End:           { x: 0, y: -31.77 },
        yard3End:           { x: 0, y: -11.18 },
        mainEastEnd:        { x: 1800, y: 15.36 },
        mainWestEnd:        { x: -10, y: 6.33 },
        leadEnd:            { x: 800, y: 6.74 },
        yard5End:           { x: 0, y: -20.18 },
        yard6End:           { x: 0, y: -24.73 },
        yard4End:           { x: 0, y: -15.53 },
        yard2End:           { x: 0, y: -7.32 },
        stub2Bend1:         { x: 257.23, y: -29.21 },
        stub2Bend2:         { x: 273.3, y: -30.84 },
        stub2Bend3:         { x: 293.46, y: -33.57 },
        stub2Bend4:         { x: 314.07, y: -37.08 },
        stub2Bend5:         { x: 336.01, y: -39.72 },
        stub2Bend6:         { x: 358.11, y: -40.26 },
        J5J7Bend1:          { x: 249.14, y: -27.6 },
        J7J10Bend1:         { x: 207.44, y: -29.51 },
        fan5Bend1:          { x: 418.95, y: -134.32 },
        fan6Bend1:          { x: 388.77, y: -123.2 },
        fan6Bend2:          { x: 390.82, y: -123.65 },
        fan6Bend3:          { x: 437.09, y: -137.82 },
        J17J19Bend1:        { x: 362.28, y: -116.58 },
        J15J17Bend1:        { x: 282.45, y: -85.47 },
        J15J17Bend2:        { x: 324.78, y: -104.97 },
        J15J17Bend3:        { x: 333.11, y: -107.92 },
        fan7Bend1:          { x: 289.73, y: -88.66 },
        fan7Bend2:          { x: 314.03, y: -96.07 },
        fan7Bend3:          { x: 388.67, y: -114.39 },
        fan7Bend4:          { x: 406.8, y: -119.44 },
        fan7Bend5:          { x: 420.63, y: -123.77 },
        fan7Bend6:          { x: 446.56, y: -133.22 },
        J13J15Bend1:        { x: 270.02, y: -78.5 },
        fan4Bend1:          { x: 362.7, y: -118.79 },
        J14J18Bend1:        { x: 297.32, y: -99.56 },
        J14J18Bend2:        { x: 321.9, y: -111.36 },
        J14J18Bend3:        { x: 327.46, y: -113.96 },
        J13J14Bend1:        { x: 268.86, y: -80.18 },
        J14J16Bend1:        { x: 286.45, y: -97.78 },
        J11J13Bend1:        { x: 162.17, y: -32.65 },
        J11J13Bend2:        { x: 164.24, y: -33.17 },
        J11J13Bend3:        { x: 202.88, y: -45.77 },
        J11J13Bend4:        { x: 211.92, y: -49.41 },
        J11J13Bend5:        { x: 239.59, y: -62.23 },
        J11J13Bend6:        { x: 257.46, y: -71.64 },
        turntableSpurBend1: { x: 296.91, y: -112.38 },
        turntableSpurBend2: { x: 304.85, y: -122.66 },
        turntableSpurBend3: { x: 310.22, y: -130.8 },
        turntableSpurBend4: { x: 325.86, y: -159.21 },
        fan1Bend1:          { x: 324.79, y: -138.52 },
        fan1Bend2:          { x: 351.95, y: -159.23 },
        fan1Bend3:          { x: 370.75, y: -172.16 },
        fan1Bend4:          { x: 390.94, y: -182.72 },
        fan2Bend1:          { x: 375.61, y: -138.9 },
        fan2Bend2:          { x: 427.15, y: -170.11 },
        J1J5Bend1:          { x: 478.58, y: -3.99 },
        J1J5Bend2:          { x: 386.05, y: -24.29 },
        J1J5Bend3:          { x: 365.63, y: -27.69 },
        J1J5Bend4:          { x: 344.98, y: -28.33 },
        J1J5Bend5:          { x: 291.02, y: -25.53 },
        J5J8Bend1:          { x: 278.26, y: -24.54 },
        J1J2Bend1:          { x: 506.07, y: 0.38 },
        leadBend0:          { x: 535.57, y: 0.52 },
        leadBend3:          { x: 613.39, y: 0.46 },
        leadBend4:          { x: 650.6, y: 2.98 },
        leadBend5:          { x: 651.49, y: 3.1 },
        leadBend6:          { x: 686.91, y: 5.85 },
        leadBend7:          { x: 713.81, y: 6.34 },
        leadBend9:          { x: 716.46, y: 6.37 },
        stub1Bend1:         { x: 271.85, y: -57.73 },
        stub1Bend2:         { x: 272.68, y: -57.83 },
        stub1Bend3:         { x: 300.13, y: -59.92 },
        stub1Bend4:         { x: 321.03, y: -60.55 },
        stub1Bend5:         { x: 339.05, y: -60.55 },
        J10J12Bend1:        { x: 193.48, y: -31.86 },
        J10J12Bend2:        { x: 206.42, y: -36.05 },
        J10J12Bend3:        { x: 214.91, y: -38.94 },
        J10J12Bend4:        { x: 258.26, y: -54.41 },
        fan8Bend1:          { x: 262.53, y: -55.99 },
        fan8Bend2:          { x: 346.64, y: -88.32 },
        fan8Bend3:          { x: 359.59, y: -92.96 },
        fan8Bend4:          { x: 428.3, y: -115.81 },
        fan8Bend5:          { x: 448.09, y: -123.17 },
        J10J11Bend1:        { x: 161.21, y: -30.1 },
        throat2Bend1:       { x: 703.03, y: -17.73 },
        throat2Bend2:       { x: 663.17, y: -15.48 },
        throat2Bend3:       { x: 643.75, y: -13.08 },
        throat2Bend4:       { x: 614.23, y: -6.79 },
        throat1Bend1:       { x: 662.47, y: -10.36 },
        throat1Bend2:       { x: 694.0, y: -11.86 },
        T2T1Bend1:          { x: 577.06, y: -1.24 },
        J2J3Bend1:          { x: 473.0, y: -1.78 },
        yard1Bend1:         { x: 493.26, y: 0.33 },
        yard7Bend1:         { x: 142.29, y: -30.42 },
        J4J6Bend1:          { x: 397.43, y: -11.9 },
        J3J4Bend1:          { x: 432.12, y: -6.96 },
        yard3Bend1:         { x: 384.77, y: -11.2 },
        mainBend0:          { x: 593.01, y: 8.97 },
        mainBend1:          { x: 595.0, y: 8.99 },
        mainBend2:          { x: 767.43, y: 10.89 },
        mainBend5:          { x: 1168.94, y: 14.12 },
        mainBend6:          { x: 1171.28, y: 14.13 },
        mainBend7:          { x: 1646.12, y: 14.25 },
        mainBend8:          { x: 1648.22, y: 14.26 },
        crossoverBend1:     { x: 741.46, y: 8.64 },
        J8J9Bend1:          { x: 319.57, y: -20.86 },
        J6J9Bend1:          { x: 364.19, y: -16.53 },
        yard5Bend1:         { x: 324.28, y: -19.51 },
        yard6Bend1:         { x: 279.1, y: -23.65 },
        yard4Bend1:         { x: 356.08, y: -16.37 },
        yard2Bend1:         { x: 432.11, y: -6.14 },
        turntableFar:       { x: 340.57, y: -191.73 },
      };
      const SEGMENTS = {
        stub2_1:         { a: "J7", b: "stub2Bend1", r: -138.5 },
        stub2_2:         { a: "stub2Bend1", b: "stub2Bend2" },
        stub2_3:         { a: "stub2Bend2", b: "stub2Bend3", r: -300.0 },
        stub2_4:         { a: "stub2Bend3", b: "stub2Bend4" },
        stub2_5:         { a: "stub2Bend4", b: "stub2Bend5", r: 227.3 },
        stub2_6:         { a: "stub2Bend5", b: "stub2Bend6", r: 235.3 },
        stub2_7:         { a: "stub2Bend6", b: "stub2End" },
        J5J7_1:          { a: "J5", b: "J5J7Bend1", r: 1031.3 },
        J5J7_2:          { a: "J5J7Bend1", b: "J7", r: -249.1 },
        J7J10_1:         { a: "J7", b: "J7J10Bend1", r: -496.9 },
        J7J10_2:         { a: "J7J10Bend1", b: "J10", r: 1490.7 },
        fan5_1:          { a: "J19", b: "fan5Bend1", r: -190 },
        fan5_2:          { a: "fan5Bend1", b: "fan5End" },
        fan6_1:          { a: "J19", b: "fan6Bend1", r: 190 },
        fan6_2:          { a: "fan6Bend1", b: "fan6Bend2" },
        fan6_3:          { a: "fan6Bend2", b: "fan6Bend3", r: -300.0 },
        fan6_4:          { a: "fan6Bend3", b: "fan6End" },
        J17J19_1:        { a: "J17", b: "J17J19Bend1", r: 517.1 },
        J17J19_2:        { a: "J17J19Bend1", b: "J19", r: 1495.3 },
        J15J17_1:        { a: "J15", b: "J15J17Bend1", r: -190 },
        J15J17_2:        { a: "J15J17Bend1", b: "J15J17Bend2", r: 255.9 },
        J15J17_3:        { a: "J15J17Bend2", b: "J15J17Bend3" },
        J15J17_4:        { a: "J15J17Bend3", b: "J17", r: 190 },
        fan7_1:          { a: "J15", b: "fan7Bend1", r: 59.6 },
        fan7_2:          { a: "fan7Bend1", b: "fan7Bend2", r: 230.3 },
        fan7_3:          { a: "fan7Bend2", b: "fan7Bend3" },
        fan7_4:          { a: "fan7Bend3", b: "fan7Bend4", r: -300.0 },
        fan7_5:          { a: "fan7Bend4", b: "fan7Bend5" },
        fan7_6:          { a: "fan7Bend5", b: "fan7Bend6", r: -300.0 },
        fan7_7:          { a: "fan7Bend6", b: "fan7End" },
        J13J15_1:        { a: "J13", b: "J13J15Bend1", r: -964.2 },
        J13J15_2:        { a: "J13J15Bend1", b: "J15", r: -1943.3 },
        fan4_1:          { a: "J17", b: "fan4Bend1", r: -190 },
        fan4_2:          { a: "fan4Bend1", b: "fan4End" },
        fan3:            { a: "J18", b: "fan3End" },
        J14J18_1:        { a: "J14", b: "J14J18Bend1", r: 138.5 },
        J14J18_2:        { a: "J14J18Bend1", b: "J14J18Bend2" },
        J14J18_3:        { a: "J14J18Bend2", b: "J14J18Bend3", r: 300.0 },
        J14J18_4:        { a: "J14J18Bend3", b: "J18" },
        J13J14_1:        { a: "J13", b: "J13J14Bend1", r: -36.6 },
        J13J14_2:        { a: "J13J14Bend1", b: "J14", r: 54.8 },
        J14J16_1:        { a: "J14", b: "J14J16Bend1", r: -25.7 },
        J14J16_2:        { a: "J14J16Bend1", b: "J16", r: 60.0 },
        J11J13_1:        { a: "J11", b: "J11J13Bend1", r: -73.6 },
        J11J13_2:        { a: "J11J13Bend1", b: "J11J13Bend2" },
        J11J13_3:        { a: "J11J13Bend2", b: "J11J13Bend3", r: -300.0 },
        J11J13_4:        { a: "J11J13Bend3", b: "J11J13Bend4" },
        J11J13_5:        { a: "J11J13Bend4", b: "J11J13Bend5", r: -300.0 },
        J11J13_6:        { a: "J11J13Bend5", b: "J11J13Bend6" },
        J11J13_7:        { a: "J11J13Bend6", b: "J13", r: -190 },
        turntableSpur_1: { a: "J16", b: "turntableSpurBend1", r: 124.7 },
        turntableSpur_2: { a: "turntableSpurBend1", b: "turntableSpurBend2", r: -86.9 },
        turntableSpur_3: { a: "turntableSpurBend2", b: "turntableSpurBend3" },
        turntableSpur_4: { a: "turntableSpurBend3", b: "turntableSpurBend4", r: -204.3 },
        turntableSpur_5: { a: "turntableSpurBend4", b: "turntableSpurEnd" },
        fan1_1:          { a: "J16", b: "fan1Bend1", r: 190 },
        fan1_2:          { a: "fan1Bend1", b: "fan1Bend2" },
        fan1_3:          { a: "fan1Bend2", b: "fan1Bend3", r: 232.6 },
        fan1_4:          { a: "fan1Bend3", b: "fan1Bend4", r: 160.4 },
        fan1_5:          { a: "fan1Bend4", b: "fan1End" },
        fan2_1:          { a: "J18", b: "fan2Bend1", r: -112.2 },
        fan2_2:          { a: "fan2Bend1", b: "fan2Bend2", r: 287.9 },
        fan2_3:          { a: "fan2Bend2", b: "fan2End" },
        J1J5_1:          { a: "J1", b: "J1J5Bend1", r: 190 },
        J1J5_2:          { a: "J1J5Bend1", b: "J1J5Bend2" },
        J1J5_3:          { a: "J1J5Bend2", b: "J1J5Bend3", r: -202.9 },
        J1J5_4:          { a: "J1J5Bend3", b: "J1J5Bend4", r: -124.8 },
        J1J5_5:          { a: "J1J5Bend4", b: "J1J5Bend5" },
        J1J5_6:          { a: "J1J5Bend5", b: "J5", r: 190 },
        J5J8_1:          { a: "J5", b: "J5J8Bend1", r: 1007.7 },
        J5J8_2:          { a: "J5J8Bend1", b: "J8", r: -496.4 },
        J1J2_1:          { a: "J1", b: "J1J2Bend1", r: -16354.0 },
        J1J2_2:          { a: "J1J2Bend1", b: "J2", r: 5294.9 },
        lead_1:          { a: "leadBend0", b: "J1", r: -6126.7 },
        lead_2:          { a: "T1", b: "leadBend0", r: 2025.7 },
        lead_3:          { a: "T1", b: "leadBend3" },
        lead_4:          { a: "leadBend3", b: "leadBend4", r: 269.6 },
        lead_5:          { a: "leadBend4", b: "leadBend5" },
        lead_6:          { a: "leadBend5", b: "leadBend6", r: -300.0 },
        lead_7:          { a: "leadBend6", b: "leadBend7" },
        lead_8:          { a: "leadBend7", b: "X1", r: -190 },
        lead_9:          { a: "X1", b: "leadBend9", r: -190 },
        lead_10:         { a: "leadBend9", b: "leadEnd" },
        stub1_1:         { a: "J12", b: "stub1Bend1", r: 59.6 },
        stub1_2:         { a: "stub1Bend1", b: "stub1Bend2" },
        stub1_3:         { a: "stub1Bend2", b: "stub1Bend3", r: 300.0 },
        stub1_4:         { a: "stub1Bend3", b: "stub1Bend4" },
        stub1_5:         { a: "stub1Bend4", b: "stub1Bend5", r: 300.0 },
        stub1_6:         { a: "stub1Bend5", b: "stub1End" },
        J10J12_1:        { a: "J10", b: "J10J12Bend1", r: -43.5 },
        J10J12_2:        { a: "J10J12Bend1", b: "J10J12Bend2" },
        J10J12_3:        { a: "J10J12Bend2", b: "J10J12Bend3", r: -300.0 },
        J10J12_4:        { a: "J10J12Bend3", b: "J10J12Bend4" },
        J10J12_5:        { a: "J10J12Bend4", b: "J12", r: -190 },
        fan8_1:          { a: "J12", b: "fan8Bend1", r: -190 },
        fan8_2:          { a: "fan8Bend1", b: "fan8Bend2" },
        fan8_3:          { a: "fan8Bend2", b: "fan8Bend3", r: 300.0 },
        fan8_4:          { a: "fan8Bend3", b: "fan8Bend4" },
        fan8_5:          { a: "fan8Bend4", b: "fan8Bend5", r: -300.0 },
        fan8_6:          { a: "fan8Bend5", b: "fan8End" },
        J10J11_1:        { a: "J10", b: "J10J11Bend1", r: 8328.1 },
        J10J11_2:        { a: "J10J11Bend1", b: "J11", r: -2785.5 },
        throat2_1:       { a: "throat2End", b: "throat2Bend1" },
        throat2_2:       { a: "throat2Bend1", b: "throat2Bend2", r: -300.0 },
        throat2_3:       { a: "throat2Bend2", b: "throat2Bend3" },
        throat2_4:       { a: "throat2Bend3", b: "throat2Bend4", r: -174.2 },
        throat2_5:       { a: "throat2Bend4", b: "T2", r: 66.2 },
        throat1_1:       { a: "T2", b: "throat1Bend1" },
        throat1_2:       { a: "throat1Bend1", b: "throat1Bend2", r: 300.0 },
        throat1_3:       { a: "throat1Bend2", b: "throat1End" },
        T2T1_1:          { a: "T2", b: "T2T1Bend1", r: -553.7 },
        T2T1_2:          { a: "T2T1Bend1", b: "T1", r: 172.4 },
        J2J3_1:          { a: "J2", b: "J2J3Bend1", r: 106.8 },
        J2J3_2:          { a: "J2J3Bend1", b: "J3", r: -232.7 },
        yard1_1:         { a: "J2", b: "yard1Bend1", r: 190 },
        yard1_2:         { a: "yard1Bend1", b: "yard1End" },
        yard7_1:         { a: "J11", b: "yard7Bend1", r: -190 },
        yard7_2:         { a: "yard7Bend1", b: "yard7End" },
        J4J6_1:          { a: "J4", b: "J4J6Bend1", r: 190.9 },
        J4J6_2:          { a: "J4J6Bend1", b: "J6", r: -184.8 },
        J3J4_1:          { a: "J3", b: "J3J4Bend1", r: -769.4 },
        J3J4_2:          { a: "J3J4Bend1", b: "J4", r: 346.6 },
        yard3_1:         { a: "J4", b: "yard3Bend1", r: -190 },
        yard3_2:         { a: "yard3Bend1", b: "yard3End" },
        crossover_1:     { a: "X1", b: "crossoverBend1", r: 176.3 },
        crossover_2:     { a: "crossoverBend1", b: "X2", r: -173.9 },
        main_1:          { a: "mainBend0", b: "mainWestEnd" },
        main_2:          { a: "mainBend1", b: "mainBend0", r: -300.0 },
        main_3:          { a: "mainBend2", b: "mainBend1" },
        main_4:          { a: "X2", b: "mainBend2", r: 190 },
        main_5:          { a: "X2", b: "mainBend5" },
        main_6:          { a: "mainBend5", b: "mainBend6", r: -300.0 },
        main_7:          { a: "mainBend6", b: "mainBend7" },
        main_8:          { a: "mainBend7", b: "mainBend8", r: 300.0 },
        main_9:          { a: "mainBend8", b: "mainEastEnd" },
        J8J9_1:          { a: "J8", b: "J8J9Bend1", r: 5908.3 },
        J8J9_2:          { a: "J8J9Bend1", b: "J9", r: 957.7 },
        J6J9_1:          { a: "J6", b: "J6J9Bend1", r: -285.1 },
        J6J9_2:          { a: "J6J9Bend1", b: "J9", r: 483.5 },
        yard5_1:         { a: "J9", b: "yard5Bend1", r: -190 },
        yard5_2:         { a: "yard5Bend1", b: "yard5End" },
        yard6_1:         { a: "J8", b: "yard6Bend1", r: -190 },
        yard6_2:         { a: "yard6Bend1", b: "yard6End" },
        yard4_1:         { a: "J6", b: "yard4Bend1", r: -190 },
        yard4_2:         { a: "yard4Bend1", b: "yard4End" },
        yard2_1:         { a: "J3", b: "yard2Bend1", r: -190 },
        yard2_2:         { a: "yard2Bend1", b: "yard2End" },
        turntableBridge: { a: "turntableSpurEnd", b: "turntableFar" },
      };
      const SWITCHES = {
        J1:  { trunk: "lead_1", legs: ["J1J2_1", "J1J5_1"], normal: "J1J2_1" },
        X1:  { trunk: "lead_8", legs: ["lead_9", "crossover_1"], normal: "lead_9" },
        T1:  { trunk: "lead_2", legs: ["T2T1_2", "lead_3"], normal: "lead_3" },
        T2:  { trunk: "T2T1_1", legs: ["throat1_1", "throat2_5"], normal: "throat1_1" },
        J2:  { trunk: "J1J2_2", legs: ["J2J3_1", "yard1_1"], normal: "yard1_1" },
        X2:  { trunk: "main_5", legs: ["crossover_2", "main_4"], normal: "main_4" },
        J3:  { trunk: "J2J3_2", legs: ["yard2_1", "J3J4_1"], normal: "J3J4_1" },
        J4:  { trunk: "J3J4_2", legs: ["J4J6_1", "yard3_1"], normal: "J4J6_1" },
        J5:  { trunk: "J5J7_1", legs: ["J1J5_6", "J5J8_1"], normal: "J5J8_1" },
        J6:  { trunk: "J4J6_2", legs: ["yard4_1", "J6J9_1"], normal: "J6J9_1" },
        J7:  { trunk: "J7J10_1", legs: ["stub2_1", "J5J7_2"], normal: "J5J7_2" },
        J8:  { trunk: "J8J9_1", legs: ["yard6_1", "J5J8_2"], normal: "J5J8_2" },
        J9:  { trunk: "J6J9_2", legs: ["J8J9_2", "yard5_1"], normal: "J8J9_2" },
        J10: { trunk: "J10J11_1", legs: ["J7J10_2", "J10J12_1"], normal: "J7J10_2" },
        J11: { trunk: "yard7_1", legs: ["J11J13_1", "J10J11_2"], normal: "J10J11_2" },
        J12: { trunk: "J10J12_5", legs: ["fan8_1", "stub1_1"], normal: "fan8_1" },
        J13: { trunk: "J11J13_7", legs: ["J13J15_1", "J13J14_1"], normal: "J13J15_1" },
        J14: { trunk: "J13J14_2", legs: ["J14J18_1", "J14J16_1"], normal: "J14J18_1" },
        J15: { trunk: "J13J15_2", legs: ["J15J17_1", "fan7_1"], normal: "J15J17_1" },
        J16: { trunk: "J14J16_2", legs: ["turntableSpur_1", "fan1_1"], normal: "turntableSpur_1" },
        J17: { trunk: "J15J17_4", legs: ["J17J19_1", "fan4_1"], normal: "J17J19_1" },
        J18: { trunk: "J14J18_4", legs: ["fan3", "fan2_1"], normal: "fan3" },
        J19: { trunk: "J17J19_2", legs: ["fan5_1", "fan6_1"], normal: "fan6_1" },
      };
      // Ends of track where the line runs on beyond the map: no buffer stop.
      const MAP_EDGES = ["mainWestEnd", "mainEastEnd"];

      // The cars the game starts with, by id: the FA number, and whether each
      // starts loaded (to its load limit); a car's load is STATE from then on,
      // and more cars join from the pool (CAR_NUMBERS). Most carry FA's unified panel (NEFA 555): the monogram and the
      // type code. A car with `line` has not been repainted since: it keeps
      // that broad-gauge line's initials and the older paint, LINE_PAINT. FA
      // numbered broad-gauge cars 40000–99999; which numbers go to which kind,
      // and which cars keep their line's marks, is the game's; retunable.
      const CARS = {
        car1:  { type: "tolva",      number: "64218", loaded: true },
        car2:  { type: "tolva",      number: "64377", loaded: true },
        car3:  { type: "cubierto",   number: "47105", loaded: false, line: "FCDFS" },
        car4:  { type: "bordeAlto",  number: "71842", loaded: false },
        car5:  { type: "plataforma", number: "83016", loaded: false },
        car6:  { type: "tanque",     number: "92260", loaded: false },
        car7:  { type: "cubierto",   number: "45931", loaded: false },
        car8:  { type: "cubierto",   number: "48570", loaded: true, line: "FCGR" },
        car9:  { type: "tolva",      number: "64502", loaded: false },
        car10: { type: "tolva",      number: "64611", loaded: false },
        car11: { type: "cubierto",   number: "46288", loaded: false },
        car12: { type: "bordeAlto",  number: "71960", loaded: true },
        car13: { type: "tanque",     number: "92417", loaded: true },
        car14: { type: "bordeAlto",  number: "72035", loaded: false, line: "FCDFS" },
        car15: { type: "cubierto",   number: "45377", loaded: true },
        car16: { type: "plataforma", number: "83122", loaded: false },
        car17: { type: "tolva",      number: "64733", loaded: true },
        car18: { type: "tolva",      number: "64859", loaded: false },
        car19: { type: "tolva",      number: "64926", loaded: true },
        car20: { type: "tolva",      number: "65041", loaded: true },
        car21: { type: "tolva",      number: "65188", loaded: false },
        car22: { type: "cubierto",   number: "45512", loaded: true },
        car23: { type: "cubierto",   number: "46037", loaded: false },
        car24: { type: "cubierto",   number: "46745", loaded: true, line: "FCDFS" },
        car25: { type: "cubierto",   number: "47388", loaded: true },
        car26: { type: "cubierto",   number: "48021", loaded: false },
        car27: { type: "cubierto",   number: "48693", loaded: true },
        car28: { type: "bordeAlto",  number: "71577", loaded: true },
        car29: { type: "bordeAlto",  number: "72214", loaded: false },
        car30: { type: "bordeAlto",  number: "72386", loaded: true, line: "FCGR" },
        car31: { type: "plataforma", number: "83247", loaded: true },
        car32: { type: "plataforma", number: "83305", loaded: false },
        car33: { type: "tanque",     number: "92538", loaded: true },
        car34: { type: "tanque",     number: "92671", loaded: false },
        car35: { type: "tanque",     number: "92804", loaded: true },
        car36: { type: "tolva",      number: "65302", loaded: true },
        car37: { type: "cubierto",   number: "45864", loaded: false },
        car38: { type: "bordeAlto",  number: "72509", loaded: true },
        car39: { type: "tolva",      number: "65417", loaded: false, line: "FCGR" },
        car40: { type: "cubierto",   number: "47816", loaded: true },
      };
      // Each starting train is laid out back from its head end, which stands `s`
      // metres along `segment` and faces `dir` (+1 toward the segment's `b`).
      // Vehicles are named by id: a car's kind comes from CARS, a loco gives its
      // `type`. A loco's cab faces the head unless it has `flip: -1`.
      // Each yard track's cut is listed from the buffer end. The arrival track,
      // 3, starts empty for the first arrival. Cars not laid out here start
      // away, off the map, and come in on the arrivals. The yard engine starts
      // on the head-shunt, past X1, clear of every road train's route (#130),
      // cab toward the ladder. Implementation choice, retunable.
      const START_TRAINS = [
        { segment: "lead_10", s: 50, dir: -1, vehicles: [{ id: "loco1", type: "rsd35" }] },
        { segment: "yard1_2", s: 430, dir: 1, vehicles: [{ id: "car1" }, { id: "car2" }] },
        { segment: "yard2_2", s: 370, dir: 1, vehicles: [{ id: "car9" }, { id: "car12" }, { id: "car6" }] },
        { segment: "yard4_2", s: 290, dir: 1, vehicles: [{ id: "car3" }, { id: "car7" }, { id: "car8" }, { id: "car15" }, { id: "car13" }] },
        { segment: "yard5_2", s: 260, dir: 1, vehicles: [{ id: "car14" }, { id: "car16" }, { id: "car11" }] },
        { segment: "yard6_2", s: 220, dir: 1, vehicles: [{ id: "car4" }, { id: "car5" }, { id: "car10" }] },
      ];
      const PLAYER_LOCO = "loco1";
      // Where locos take fuel (#117): beside the turntable, where Junín's
      // depot kept its oil reserve tanks (Secondary; diesels fuelling there is
      // Unconfirmed). A loco fuels standing with its middle near this point,
      // `s` metres along `segment`; `where` says where that is, for the player.
      const FUEL_POINT = { segment: "turntableSpur_5", s: 4, where: "by the turntable" };
      // The turntable (#21): its bridge, a segment as long as the pit is
      // wide (OSM: about 23 m), that turns a loco standing on it end for end
      // and lines up with the spur again. The game's, after the one track
      // OSM shows: no radiating tracks.
      const TURNTABLE = { bridge: "turntableBridge" };

      // Operations (docs/design/). The yard tracks, numbered from the main-line
      // side, each with its switch, its segments from the switch to the buffer,
      // and the block it holds; track 3 holds none, as the arrival track (#49).
      // The Retiro and Mendoza blocks' tracks are where their departures are
      // built. The rest of the track holds no block: the fan and the turntable
      // spur are for locos, the lead (the head-shunt) and the ladder for
      // switching, the main line and its crossover for trains, and the
      // second short track isn't used. Four tracks are the industries'
      // (INDUSTRIES): two east-throat tracks off the lead, whose real use is
      // unknown, so giving them to the elevator and the shed is the game's
      // liberty (#84); the fan track beside the turntable, by the depot's oil
      // reserve tanks, where its fuel tanks are unloaded; and the first
      // short track, an invented loading track for materials (#59; which fan
      // track and which short track are implementation choices, retunable).
      // Their `number` is the letter on their disc. The loco, which leaves a
      // yard track at the lead end of its cars, reaches each of them ahead of
      // its cars: the east-throat tracks leave T2 away from the yard, and the
      // fan and the short tracks face back east, reached by reversing on
      // Track 7. `runRound` is the switch it runs round them by first, the
      // wye's (#132). PLACES names those for the player, by track
      // name (a track's segments are `name` or `name_1`, `name_2`...); anything
      // else is the ladder.
      const YARD_TRACKS = {
        yard1: { name: "Track 1", number: 1, switch: "J2",  segments: ["yard1_1", "yard1_2"], block: "retiro" },
        yard2: { name: "Track 2", number: 2, switch: "J3",  segments: ["yard2_1", "yard2_2"], block: "mendoza" },
        yard3: { name: "Track 3", number: 3, switch: "J4",  segments: ["yard3_1", "yard3_2"], block: null },
        yard4: { name: "Track 4", number: 4, switch: "J6",  segments: ["yard4_1", "yard4_2"], block: "local" },
        yard5: { name: "Track 5", number: 5, switch: "J9",  segments: ["yard5_1", "yard5_2"], block: "storage" },
        yard6: { name: "Track 6", number: 6, switch: "J8",  segments: ["yard6_1", "yard6_2"], block: "empties" },
        yard7: { name: "Track 7", number: 7, switch: "J11", segments: ["yard7_1", "yard7_2"], block: "repair" },
        throat1: { name: "Track E", number: "E", switch: "T2", segments: ["throat1_1", "throat1_2", "throat1_3"], block: "elevator",
                   runRound: "J5" },
        throat2: { name: "Track G", number: "G", switch: "T2",
                   segments: ["throat2_5", "throat2_4", "throat2_3", "throat2_2", "throat2_1"], block: "shed", runRound: "J5" },
        fan1:    { name: "Track F", number: "F", switch: "J16", segments: ["fan1_1", "fan1_2", "fan1_3", "fan1_4", "fan1_5"], block: "depot",
                   runRound: "J5" },
        stub1:   { name: "Track M", number: "M", switch: "J12", segments: ["stub1_1", "stub1_2", "stub1_3", "stub1_4", "stub1_5", "stub1_6"],
                   block: "materials", runRound: "J5" },
      };
      const ARRIVAL_TRACK = "yard3";
      // Where another crew clears a car off the arrival track to when its own
      // block's track is blocked or full (#130), so the next arrival can come
      // in; a later sort moves it on. Implementation choice, retunable.
      const ARRIVAL_OVERFLOW = "storage";
      const PLACES = [
        { name: "the head-shunt", tracks: ["lead"] },
        { name: "the fan", tracks: ["fan2", "fan3", "fan4", "fan5", "fan6", "fan7", "fan8", "turntableSpur",
          "J10J12", "J11J13", "J13J14", "J13J15", "J14J16", "J14J18", "J15J17", "J17J19"] },
        { name: "the turntable", tracks: ["turntableBridge"] },
        { name: "the short track", tracks: ["stub2"] },
        { name: "the east throat", tracks: ["T2T1"] },
        { name: "the main line", tracks: ["main", "crossover"] },
      ];
      // The running tracks (vías de corrida, RITO art. 26): the track trains
      // run on, as against the yard's tracks for switching and storing, by
      // the authority the player asks the station for to go on them (#57,
      // #143): its `name` ("the main", "Main held"), and its `tracks`. Junín
      // has one, the main.
      const AUTHORITIES = { main: { name: "main", tracks: ["main", "crossover"] } };
      // Blocks, in the order the job sheet lists them. A block in `block`
      // order stands with its cars' destinations in the order of `groups`,
      // from the ladder end; one with ordering `none` only needs its cars there,
      // and one in `exact` order each car on its own spot.
      const BLOCKS = {
        retiro:  { name: "Retiro",    ordering: "block", groups: ["ohiggins", "membrillar", "alianza", "retiro"] },
        mendoza: { name: "Mendoza",   ordering: "none" },
        local:   { name: "Local",     ordering: "none" },
        empties: { name: "Empties",   ordering: "none" },
        storage: { name: "Storage",   ordering: "none" },
        repair:  { name: "Bad order", ordering: "none" },
        elevator: { name: "Elevator", ordering: "none" },
        shed:    { name: "Goods shed", ordering: "exact" },
        depot:   { name: "Oil tanks", ordering: "none" },
        materials: { name: "Materials", ordering: "none" },
      };
      // The industries at Junín (#84, #59), each on its track. The elevator,
      // the shed and the materials track are invented: the one rail-served
      // industry found at Junín, Molinos Tassara, stood off the map, and is a
      // station of its own in DESTINATIONS (#45, #105). The depot's oil
      // tanks are real (docs/reference/diesel-traction.md, Secondary), their
      // track the game's. A flow with `atHome` loads or unloads at that
      // industry; any other at Junín stays the shift-change placeholder.
      // `spot` is what a spot is called there. Cars stand on any spot,
      // except at the shed, where a car is set out at its consignee's door.
      // Fuel tanks aren't placed as dangerous goods yet (Tom, 2026-12-26,
      // #59): Junín never sends a loaded one out on a train the player builds.
      const INDUSTRIES = {
        elevator: { name: "the elevator",   short: "Elevator",   track: "throat1", spot: "spot", workTime: null },
        shed:     { name: "the goods shed", short: "Goods shed", track: "throat2", spot: "door", workTime: SHED_WORK_TIME },
        depot:    { name: "the depot's oil tanks", short: "Oil tanks", track: "fan1", spot: "spot", workTime: DEPOT_UNLOAD_TIME },
        materials: { name: "the materials track", short: "Materials", track: "stub1", spot: "spot", workTime: null },
      };
      // Where a waybill can send a car, and its block. A station off the map
      // has `away`, a car's round trip from Junín to it and back, its time
      // there included: from FA's 18-day broad-gauge car turnaround, split by
      // distance (docs/reference/fa-freight-traffic.md; the split is assumed,
      // retunable). Its block is also its side: cars come back from it on the
      // arrivals from that side. A station `westEnd` is reached through the
      // west end instead, off-screen (#105): its cars wait on its block's
      // track, go out at the next shift change, and come back on the next
      // arrival from either side.
      const DESTINATIONS = {
        ohiggins:   { name: "O'Higgins",          block: "retiro",  away: 8 * DAY },
        membrillar: { name: "Membrillar",         block: "retiro",  away: 8 * DAY },
        retiro:     { name: "Retiro",             block: "retiro",  away: 12 * DAY },
        vedia:      { name: "Vedia",              block: "mendoza", away: 8 * DAY },
        mendoza:    { name: "Mendoza",            block: "mendoza", away: 16 * DAY },
        junin:      { name: "Junín, to unload",   block: "local" },
        forLoading: { name: "Junín, for loading", block: "empties" },
        elevator:   { name: "Junín, the elevator", block: "empties" },
        shed:       { name: "Junín, the goods shed", block: "local" },
        depot:      { name: "Junín, the depot", block: "local" },
        materials:  { name: "Junín, the materials track", block: "empties" },
        stored:     { name: "Storage",            block: "storage" },
        tassara:    { name: "Molinos Tassara",    block: "local",   away: 2 * DAY, westEnd: true },
        // Where a car needing more than light repair is billed (#274; MR
        // 4-001 Annex 8, docs/reference/fa-yard-operations.md): Alianza, the
        // San Martín's wagon shop (taller, 570), near Retiro, and Palmira's
        // repair sidings (desvío, 583), near Mendoza. Each one's `away` is
        // its `near` station's plus SHOP_TIME, set below (assumed,
        // retunable). A car goes to the one whose block, or `serves`, its
        // waybill's block is; otherwise to the `fallback` one.
        alianza:    { name: "Alianza", block: "retiro",  near: "retiro",  shop: { fallback: true } },
        palmira:    { name: "Palmira", block: "mendoza", near: "mendoza", shop: {} },
      };
      for (const d of Object.values(DESTINATIONS)) if (d.shop) d.away = DESTINATIONS[d.near].away + SHOP_TIME;
      // The traffic plan (#50): each flow carries `load` in cars of kind
      // `type` from one station to another, `perWeek` loaded cars a week, and
      // each car goes back empty to where it was loaded. Stations are
      // DESTINATIONS off the map, or "junin". Sized to what the timetable can
      // carry: each side balances in and out; the Retiro side, about 120
      // cars a week each way, needs both its departures (#105). FA's bulk (wine in tank trains, most grain) moved
      // in through trains; these are wagonload. Estimates, retunable; Tom's
      // calls of 2026-10-12, docs/decisions.md.
      const FLOWS = {
        grainJunin:   { from: "junin",   to: "retiro",     type: "tolva",     load: "grain",                   perWeek: 20, atHome: "elevator" },
        grainVedia:   { from: "vedia",   to: "retiro",     type: "tolva",     load: "grain",                   perWeek: 20 },
        wineTanks:    { from: "mendoza", to: "retiro",     type: "tanque",    load: "wine",                    perWeek: 10 },
        fruitMendoza: { from: "mendoza", to: "retiro",     type: "cubierto",  load: "fruit and wine in casks", perWeek: 6 },
        wineJunin:    { from: "mendoza", to: "junin",      type: "cubierto",  load: "wine in casks",           perWeek: 10, atHome: "shed" },
        merchMendoza: { from: "retiro",  to: "mendoza",    type: "cubierto",  load: "merchandise",             perWeek: 22 },
        merchJunin:   { from: "retiro",  to: "junin",      type: "cubierto",  load: "merchandise",             perWeek: 16, atHome: "shed" },
        // The depot's own gas oil (Tom, 2026-12-30, #318): 2 a week, the
        // derived ceiling if every road loco through Junín fuelled here
        // (docs/reference/fa-service-traffic.md). Retunable.
        fuelJunin:    { from: "retiro",  to: "junin",      type: "tanque",    load: "gas oil",                 perWeek: 2, atHome: "depot" },
        lotsVedia:    { from: "junin",   to: "vedia",      type: "cubierto",  load: "small lots",              perWeek: 8, atHome: "shed" },
        lotsOHiggins: { from: "junin",   to: "ohiggins",   type: "cubierto",  load: "small lots",              perWeek: 4, atHome: "shed" },
        materials:    { from: "junin",   to: "membrillar", type: "bordeAlto", load: "materials",               perWeek: 4, atHome: "materials" },
        // Molinos Tassara's mill, off the map west of the station (#105): about
        // 11,000 t of flour a year out, and about half the wheat it needs in
        // (the rest by road). docs/reference/fa-freight-traffic.md.
        flourTassara: { from: "tassara", to: "retiro",     type: "cubierto",  load: "bagged flour",            perWeek: 6 },
        wheatTassara: { from: "ohiggins", to: "tassara",   type: "tolva",     load: "wheat",                   perWeek: 4 },
      };
      // Each car's traffic at the start: its flow, or a waybill when it has
      // none, and why it's bad order, if it is. Cars away at the start, and
      // the rest of each flow's share, are put on their trips by makeState();
      // a starting car no flow uses goes to the pool.
      const START_TRAFFIC = {
        car1:  { flow: "grainJunin" },   car2:  { flow: "grainVedia" },
        car9:  { flow: "grainVedia" },   car12: { flow: "materials" },     car6:  { flow: "wineTanks" },
        car3:  { flow: "lotsVedia" },    car7:  { flow: "merchJunin", badOrder: "Brake rigging" },
        car8:  { flow: "merchJunin" },   car15: { flow: "lotsOHiggins" },  car13: { flow: "fuelJunin" },
        car14: { waybill: "stored" },    car16: { waybill: "stored" },     car11: { waybill: "stored" },
        car4:  { flow: "materials" },    car5:  { waybill: "stored" },     car10: { flow: "grainJunin" },
      };
      // Road trains (#49), each day: an arrival comes onto ARRIVAL_TRACK,
      // bringing cars back from away; a departure takes its block's cars from
      // that block's track and goes. `at` is the time of day an arrival stands
      // on its track or a departure leaves; numbers are the game's. An arrival
      // brings the cars coming back from the stations on its `side` (their
      // block). Retiro has two departures a day: one 16-car train can't take
      // Molinos Tassara's traffic on top of the rest (#105). Retunable.
      // Mendoza's trains appear at, and vanish from, the yard tracks' cut-off
      // west end: an arrival stands at the buffer, its road loco gone. The
      // buffer stands for the rest of the yard toward the station. Retiro's,
      // `east`, run in and out over the crossover on ROAD_ROUTES (#78), by
      // their way in ROAD_WAYS.
      const TIMETABLE = [
        { id: "a1101", number: "1101", arrives: true, from: "Retiro",  side: "retiro",   at: 7 * HOUR, east: "retiro" },
        { id: "d1102", number: "1102", arrives: false, to: "Retiro",  block: "retiro",   at: 9 * HOUR, east: "retiro" },
        { id: "d1202", number: "1202", arrives: false, to: "Mendoza", block: "mendoza",  at: 12.5 * HOUR },
        { id: "a1203", number: "1203", arrives: true, from: "Mendoza", side: "mendoza",  at: 15 * HOUR },
        { id: "d1104", number: "1104", arrives: false, to: "Retiro",  block: "retiro",   at: 20.5 * HOUR, east: "retiro" },
        { id: "a1105", number: "1105", arrives: true, from: "Retiro",  side: "retiro",   at: 23 * HOUR, east: "retiro" },
        { id: "d1206", number: "1206", arrives: false, to: "Mendoza", block: "mendoza",    at: 4.5 * HOUR },
      ];
      // The routes the station sets and locks for a Retiro road train (#78),
      // each as legs: a leg runs from end of track `from`, the switches lying as
      // `set` says (trailing ones too, so they show it), to its `stop`: the
      // buffer, off the map at the edge, on sight against the cut it takes, or
      // standing clear of a switch or of a yard track's fouling point
      // (`clearOf`), where it reverses for the next leg. An arrival runs in from
      // the east edge to Track 3, loco first; a departure out from Track 1. Its
      // road loco, ROAD_LOCO's kind, comes off fan track 8, the nearest the
      // ladder: the fan leaves Track 7 beside the ladder, so the loco reverses
      // on Track 7, and on the lead past J1, to reach Track 1 from the lead.
      // The routes are the game's reading of the map; retunable. The road loco
      // is an RSD-16, the San Martín's main-line power, as on the through
      // freights (Tom, 2026-11-24, #117).
      const ROAD_LOCO = "rsd16";
      const ROAD_ROUTES = {
        in: [{ from: "mainEastEnd", stop: "buffer",
               set: { X2: "crossover_2", X1: "crossover_1", T1: "lead_3", J1: "J1J2_1", J2: "J2J3_1", J3: "J3J4_1", J4: "yard3_1" } }],
        out: [{ from: "yard1End", stop: "edge",
                set: { J2: "yard1_1", J1: "J1J2_1", T1: "lead_3", X1: "crossover_1", X2: "crossover_2" } }],
        shed: [
          { from: "fan8End", stop: { clearOf: "yard7" }, set: { J12: "fan8_1", J10: "J10J12_1", J11: "J10J11_2" } },
          { from: "yard7End", stop: { clearOf: "J1" }, set: { J11: "J10J11_2", J10: "J7J10_2", J7: "J5J7_2", J5: "J1J5_6", J1: "J1J5_1" } },
          { from: "leadEnd", stop: "cut", set: { J1: "J1J2_1", J2: "yard1_1" } },
        ],
      };
      // Each way road trains run at the east end: the ROAD_ROUTES an arrival
      // runs `in` on, a departure `out` on, and its loco off `shed` on; the
      // station a refused arrival is held at (`holdAt`); and how the board
      // says it runs (`via`).
      const ROAD_WAYS = {
        retiro: { in: "in", out: "out", shed: "shed", holdAt: "La Oriental", via: "over the crossover" },
      };

      // Through trains (#56, #77): they pass on the main without working the
      // yard. `enters` is the edge of the map they come in at: from Retiro the
      // east, from Mendoza the west, the station side. `at` is when the head
      // reaches that edge. `consist` is the train's make-up in
      // THROUGH_CONSISTS, a freight's cars loaded. A `passenger` train gets no
      // conditional line clear at night (#104). A train runs along the main
      // unless it names a `route` in THROUGH_ROUTES, and may `stand` at the
      // station (#143: "passengers" or "crew"); one with `onDays` runs only
      // on those days of the week, counted from the game's first day as 0.
      // Numbers and freight times are
      // the game's; the Aconcagua's numbers are FA's, its Junín times the
      // game's, picked so every shift sees two trains (Assumed: no FA
      // timetable found). Retunable.
      const THROUGH_TIMETABLE = [
        { id: "x2401", number: "2401", from: "Retiro",  to: "Mendoza", enters: "east", at: 9.5 * HOUR,   consist: "freight" },
        { id: "x2402", number: "2402", from: "Mendoza", to: "Retiro",  enters: "west", at: 13.75 * HOUR, consist: "freight" },
        { id: "p565",  number: "565",  name: "Aconcagua", from: "Retiro", to: "Mendoza", enters: "east", at: 15.5 * HOUR,
          consist: "aconcagua", passenger: true },
        { id: "x2403", number: "2403", from: "Retiro",  to: "Mendoza", enters: "east", at: 17.25 * HOUR, consist: "freight" },
        { id: "p566",  number: "566",  name: "Aconcagua", from: "Mendoza", to: "Retiro", enters: "west", at: 23.5 * HOUR,
          consist: "aconcagua", passenger: true },
        { id: "x2404", number: "2404", from: "Mendoza", to: "Retiro",  enters: "west", at: 2 * HOUR,     consist: "freight" },
      ];
      // Each make-up: the loco at the head, then the cars from behind it. A
      // freight's loco is an RSD-16, the San Martín's main-line power (Tom,
      // 2026-11-24, #117). The Aconcagua's (#77, Tom 2026-11-24; retunable): an RSD-16, the van, two
      // tourist, two first, the restaurant and the pullman.
      const THROUGH_CONSISTS = {
        freight: { loco: "rsd16", cars: ["tolva", "tolva", "tolva", "cubierto", "cubierto", "tolva", "bordeAlto", "tanque",
          "tanque", "tolva", "tolva", "cubierto", "plataforma", "tolva", "tolva"] },
        aconcagua: { loco: "rsd16", cars: ["coachF", "coachCT", "coachCT", "coachP", "coachP", "coachR", "coachPA"] },
      };
      // Each edge's end of track, and the station behind it, where a train
      // refused line clear waits: La Oriental to the east, Junín station to
      // the west.
      const THROUGH_EDGES = { east: { node: "mainEastEnd", station: "La Oriental" }, west: { node: "mainWestEnd", station: "Junín station" } };
      // Junín's through trains all run straight along the main.
      const THROUGH_ROUTES = {};
      const YARD_NAME = "Junín, east end";
      // The station the lines leave from, for the Map's outermost step: its
      // name, and where it stands in the yard's metres (OSM's station node).
      const STATION = { name: "Junín", x: -532, y: 4 };
      // The station's id in FLOWS and DESTINATIONS: the yard itself, where a
      // flow loads or unloads on the map.
      const HOME = "junin";

      // The lines out of Junín to their next junction (#52), for the Map's
      // outermost step (#53). Generated by tools/rail_network.py game from
      // docs/reference/rail-network-junin.geojson: OSM, simplified to
      // 200 m, in the yard's metres. `closed` lines had stopped by the
      // game's years. Don't edit by hand.
      const NETWORK_LINES = [
        { id: "SM-C", to: "Rufino", km: 162.2,
          points: [[-3500, -129], [-71883, -45127], [-138521, -89940]] },
        { id: "SM-7", to: "Arribeños", km: 64.3,
          points: [[-3499, -131], [-11751, -5687], [-4582, -19477], [-7105, -31761], [-9973, -37806], [-11818, -39068], [-16814, -41527], [-19478, -47364], [-20306, -50841], [-21219, -52156]] },
        { id: "SM-B", to: "Chacabuco", km: 42.6,
          points: [[2303, 19], [6983, 213], [34744, 15214], [35557, 15965], [37286, 19376], [38454, 20098]] },
        { id: "SM-5", to: "8 km from Rafael Obligado", km: 35.1, closed: true,
          points: [[2407, -163], [6438, -2073], [20352, -15459], [26755, -24854]] },
      ];

      // The save's name for this yard (PERSISTENCE): Junín keeps the one it
      // had before there were yards, so its saves carry over.
      const SAVE_NAME = "yard";
      // What the yard chooser says of it (#22).
      const YARD_ABOUT = "The ladder, the depot fan, and Retiro's trains over the crossover.";
      return {
        NORTH, NODES, SEGMENTS, SWITCHES, MAP_EDGES, CARS, START_TRAINS, PLAYER_LOCO,
        FUEL_POINT, TURNTABLE, YARD_TRACKS, ARRIVAL_TRACK, ARRIVAL_OVERFLOW, PLACES, AUTHORITIES,
        BLOCKS, INDUSTRIES, DESTINATIONS, FLOWS, START_TRAFFIC, TIMETABLE, ROAD_LOCO,
        ROAD_ROUTES, ROAD_WAYS, THROUGH_TIMETABLE, THROUGH_CONSISTS, THROUGH_EDGES, THROUGH_ROUTES, YARD_NAME,
        NETWORK_LINES, SAVE_NAME, YARD_ABOUT, STATION, HOME
      };
    })(),
    rufino: (() => {
      // The east end of Rufino yard (Santa Fe), on the San Martín line, from
      // OpenStreetMap as mapped today (#144): no FA-era track plan was found.
      // Seven yard tracks lie north of the single-track main line and ladder,
      // at their east end, into one lead: the SM-9 siding, which runs on to the
      // Venado Tuerto line (SM-9), and is joined by a crossover (R14, R15) to
      // the main toward Junín. Tracks 1 to 3 really run on west to the west
      // throat and the depot; here they end at a buffer where the map is cut,
      // 230 m west of the station. Tracks 4 to 7 keep their west switches (R1
      // to R3) on the diagonal toward the depot, which ends at a buffer at the
      // cut, so 6 and 7 make a run-round loop. La Cesira's spur leaves track 7
      // at R4, facing west. South of the main, SM-10's own track for San Rafael
      // runs through the station and joins the main at R12, with the loop
      // (`siding`) beside it and track 8 off it. Out on SM-9, two tracks by the old Gran
      // Sud station (S1, S2) leave it at R19, facing east. South of the main,
      // east of R16, M, the Minetti flour mill's spur, leaves it at R20 facing
      // west. The main, SM-9 and SM-10 run on off the map. SM-9 is kept 40 m
      // past the east cut, to +1,490 m along its last straight, so the
      // shunting-limit board short of its edge leaves room past R19 for a
      // loco and 6 hoppers worked into S1 (Tom, 2026-12-29, #268); rerunning
      // the tool cuts it back. Source and method: docs/reference/rufino-yard.md.
      //
      // Track is laid from OSM's lines by tools/rufino_east.py, the way
      // Junín's is (its comment above says how); one switch, R6, stood closer
      // than 25 m to R8 and was moved out to 25 m. Switches are R1 to R19 from
      // west to east, yard tracks numbered from the main-line side; the names
      // are the game's (Tom, 2026-12-14, #144). A segment named name_1,
      // name_2... is one of the pieces of that track, numbered from west to
      // east.
      //
      // M and R20 are invented, laid by hand, not by the tool (Tom,
      // 2026-12-26, #144): the Minetti mill (Molino Iris, milling 1916–1996)
      // stood south of the main at about +395 to +595 m, but no track to it
      // remains and its siding isn't documented (docs/reference/
      // rufino-industries.md). It is drawn to FA practice as a private siding
      // off a single main: one switch on the main, worked by the yard engine
      // under the main's authority, facing west so the yard engine, coming
      // out over the crossover, sets back in with its cars ahead. A curved
      // strip on today's imagery runs from the mill yard east and north
      // toward the line (Unconfirmed), as M does. R20 stands 32 m from R17,
      // the nearest switch, and is numbered after the rest so their names
      // stand; M runs 176 m, on a 190 m curve and a straight, to a buffer
      // by the silos. Implementation choices, retunable. Rerunning the tool
      // drops them, and its main_10 to main_12 are main_10 to main_13 here.
      //
      // The yard is turned 14° from east (a bearing of 104°) so the main line
      // lies along x; NORTH is true north on these axes. Coordinates are metres
      // from the main line abreast of the station building, which stands 32 m
      // south of it.
      const NORTH = { x: -0.242, y: -0.970 };  // unit vector: (−sin 14°, −cos 14°)
      const NODES = {
        depotLeadEnd:   { x: -230, y: -12.76 },
        yard3End:       { x: -230, y: -10.12 },
        yard2End:       { x: -230, y: -6.14 },
        yard1End:       { x: -230, y: -2.13 },
        mainWestEnd:    { x: -230, y: 2.17 },
        sm10End:        { x: -230, y: 13.04 },
        sidingEnd:      { x: -230, y: 16.79 },
        depotLeadBend1: { x: -208.21, y: -15.07 },
        R1:             { x: -203.59, y: -15.62 },
        depotLeadBend3: { x: -187.73, y: -17.98 },
        yard4Bend1:     { x: -180.19, y: -17.22 },
        R2:             { x: -171.89, y: -20.49 },
        depotLeadBend5: { x: -156.86, y: -22.66 },
        yard5Bend1:     { x: -145.08, y: -22.58 },
        R3:             { x: -141.84, y: -24.86 },
        yard7Bend1:     { x: -140.23, y: -25.12 },
        yard7Bend2:     { x: -135.77, y: -25.84 },
        yard6Bend1:     { x: -113.07, y: -27.07 },
        yard7Bend3:     { x: -90.64, y: -29.72 },
        mainBend1:      { x: -70.31, y: 0.32 },
        mainBend2:      { x: -68.28, y: 0.3 },
        yard7Bend4:     { x: 19.57, y: -30.86 },
        R4:             { x: 19.98, y: -30.86 },
        yard7Bend6:     { x: 20.39, y: -30.87 },
        spurCBend1:     { x: 37.36, y: -32.95 },
        yard6Bend2:     { x: 50.9, y: -27.2 },
        spurCBend2:     { x: 54.63, y: -36.93 },
        yard6Bend3:     { x: 57.39, y: -27.27 },
        spurCBend3:     { x: 63.21, y: -39.05 },
        yard8End:       { x: 97.06, y: 23.9 },
        spurCBend4:     { x: 116.96, y: -53.14 },
        spurCBend5:     { x: 151.85, y: -64.61 },
        yard7Bend7:     { x: 197.42, y: -33.45 },
        yard8Bend1:     { x: 205.42, y: 22.66 },
        yard7Bend8:     { x: 208.15, y: -33.41 },
        sidingBend1:    { x: 212.98, y: 12.94 },
        yard7Bend9:     { x: 213.53, y: -33.3 },
        sidingBend2:    { x: 220.13, y: 12.79 },
        yard6Bend4:     { x: 222.25, y: -30.96 },
        yard7Bend10:    { x: 234.91, y: -31.61 },
        yard8Bend2:     { x: 237.13, y: 20.61 },
        sidingBend3:    { x: 243.62, y: 12.03 },
        yard5Bend2:     { x: 245.39, y: -25.24 },
        yard5Bend3:     { x: 245.71, y: -25.24 },
        yard7Bend11:    { x: 247.97, y: -29.82 },
        R5:             { x: 250.13, y: -29.54 },
        yard8Bend3:     { x: 255.83, y: 18.4 },
        sm10Bend1:      { x: 257.32, y: 10.15 },
        yard4Bend2:     { x: 261.53, y: -20.17 },
        R5R7Bend1:      { x: 271.71, y: -26.91 },
        yard5Bend4:     { x: 274.09, y: -25.4 },
        sidingBend4:    { x: 275.94, y: 9.22 },
        yard4Bend3:     { x: 276.85, y: -19.88 },
        sidingBend5:    { x: 278.32, y: 8.88 },
        yard4Bend4:     { x: 280.5, y: -19.72 },
        R6:             { x: 280.58, y: 8.58 },
        spurCEnd:       { x: 286.79, y: -118.32 },
        yard8Bend4:     { x: 289.33, y: 9.56 },
        sm10Bend3:      { x: 292.98, y: 6.95 },
        R7:             { x: 293.25, y: -24.03 },
        yard4Bend5:     { x: 302.87, y: -16.85 },
        yard4Bend6:     { x: 304.13, y: -16.58 },
        R8:             { x: 305.4, y: 5.57 },
        sm10Bend5:      { x: 311.91, y: 5.1 },
        R9:             { x: 315.89, y: -15.39 },
        R7R10Bend1:     { x: 319.29, y: -18.68 },
        R9R10Bend1:     { x: 330.68, y: -15.47 },
        R10:            { x: 345.47, y: -15.68 },
        sm10Bend6:      { x: 347.82, y: 3.15 },
        R10R11Bend1:    { x: 349.42, y: -15.83 },
        yard2Bend1:     { x: 357.84, y: -11.87 },
        sm10Bend7:      { x: 359.74, y: 2.74 },
        yard2Bend2:     { x: 365.16, y: -11.85 },
        R10R11Bend2:    { x: 373.68, y: -15.52 },
        R10R11Bend3:    { x: 382.07, y: -14.9 },
        sm10Bend8:      { x: 394.87, y: 2.23 },
        R10R11Bend4:    { x: 397.25, y: -13.38 },
        yard2Bend3:     { x: 404.81, y: -11.27 },
        R10R11Bend5:    { x: 422.29, y: -10.23 },
        R11:            { x: 424.01, y: -10.02 },
        sm10Bend9:      { x: 426.17, y: -0.88 },
        R11R13Bend1:    { x: 437.64, y: -8.14 },
        mainBend3:      { x: 438.63, y: -2.12 },
        R12:            { x: 439.08, y: -2.12 },
        mainBend5:      { x: 440.83, y: -2.12 },
        yard1Bend1:     { x: 450.46, y: -7.08 },
        R13:            { x: 451.32, y: -7.08 },
        sm9SidingBend1: { x: 477.07, y: -7.09 },
        spurMEnd:       { x: 496.38, y: 55.96 },
        R14:            { x: 502.83, y: -7.09 },
        sm9SidingBend3: { x: 503.33, y: -7.09 },
        crossoverBend1: { x: 522.85, y: -4.48 },
        mainBend6:      { x: 541.21, y: -1.92 },
        R15:            { x: 542.87, y: -1.92 },
        sm9SidingBend4: { x: 559.31, y: -7.39 },
        mainBend8:      { x: 567.72, y: -2.27 },
        sm9SidingBend5: { x: 571.5, y: -7.21 },
        spurMBend1:     { x: 580.01, y: 15.28 },
        R16:            { x: 592.56, y: -2.73 },
        sm9SidingBend6: { x: 602.86, y: -6.1 },
        R16R17Bend1:    { x: 610.33, y: -4.58 },
        R17:            { x: 627.98, y: -7.76 },
        sm9Bend1:       { x: 632.98, y: -8.67 },
        R20:            { x: 660, y: -3.84 },
        sm9Bend2:       { x: 712.3, y: -24.24 },
        mainBend10:     { x: 720.33, y: -4.83 },
        mainBend11:     { x: 724.29, y: -4.87 },
        s1End:          { x: 727.14, y: -136.45 },
        s2End:          { x: 729.64, y: -166.88 },
        sm9Bend3:       { x: 732.97, y: -27.55 },
        sm9Bend4:       { x: 761.6, y: -31.12 },
        sm9Bend5:       { x: 798.44, y: -33.42 },
        s2Bend1:        { x: 844.75, y: -166.22 },
        s2Bend2:        { x: 917.96, y: -156.71 },
        sm9Bend6:       { x: 931.03, y: -33.53 },
        sm9Bend7:       { x: 933.95, y: -33.55 },
        s1Bend1:        { x: 969.88, y: -137.47 },
        s2Bend3:        { x: 998.06, y: -136.05 },
        R18:            { x: 1008.1, y: -133.75 },
        R18R19Bend1:    { x: 1022.27, y: -131.46 },
        R18R19Bend2:    { x: 1031.59, y: -130.31 },
        R18R19Bend3:    { x: 1083.69, y: -115.96 },
        R18R19Bend4:    { x: 1101.56, y: -108.09 },
        R18R19Bend5:    { x: 1115.64, y: -101.45 },
        sm9Bend8:       { x: 1127.66, y: -35.6 },
        sm9Bend9:       { x: 1131.97, y: -35.68 },
        R18R19Bend6:    { x: 1163.67, y: -77.25 },
        R18R19Bend7:    { x: 1177.17, y: -70.87 },
        R18R19Bend8:    { x: 1188.04, y: -66.06 },
        R18R19Bend9:    { x: 1224.41, y: -53.15 },
        R18R19Bend10:   { x: 1233.88, y: -50.59 },
        R18R19Bend11:   { x: 1258.61, y: -44.99 },
        R18R19Bend12:   { x: 1275.84, y: -41.84 },
        sm9Bend10:      { x: 1295.84, y: -39.77 },
        R19:            { x: 1299.15, y: -39.83 },
        sm9Bend12:      { x: 1302.45, y: -39.82 },
        sm9End:         { x: 1490, y: -37.98 },
        mainEastEnd:    { x: 1450, y: -7.16 },
      };
      const SEGMENTS = {
        yard3:       { a: "yard3End", b: "R9" },
        main_1:      { a: "mainWestEnd", b: "mainBend1" },
        sm10_1:      { a: "sm10End", b: "sm10Bend1" },
        depotLead_1: { a: "depotLeadEnd", b: "depotLeadBend1" },
        siding_1:    { a: "sidingEnd", b: "sidingBend1" },
        yard2_1:     { a: "yard2End", b: "yard2Bend1" },
        yard1_1:     { a: "yard1End", b: "yard1Bend1" },
        main_2:      { a: "mainBend1", b: "mainBend2", r: 300.0 },
        sm10_2:      { a: "sm10Bend1", b: "R6", r: -190 },
        depotLead_2: { a: "depotLeadBend1", b: "R1", r: -190 },
        siding_2:    { a: "sidingBend1", b: "sidingBend2", r: -300.0 },
        yard2_2:     { a: "yard2Bend1", b: "yard2Bend2", r: 300.0 },
        yard1_2:     { a: "yard1Bend1", b: "R13", r: 190 },
        main_3:      { a: "mainBend2", b: "mainBend3" },
        sm10_3:      { a: "R6", b: "sm10Bend3", r: -3169.6 },
        depotLead_3: { a: "R1", b: "depotLeadBend3", r: -451.3 },
        siding_3:    { a: "sidingBend2", b: "sidingBend3" },
        yard2_3:     { a: "yard2Bend2", b: "yard2Bend3" },
        main_4:      { a: "mainBend3", b: "R12", r: -190 },
        sm10_4:      { a: "sm10Bend3", b: "R8", r: 284.0 },
        depotLead_4: { a: "depotLeadBend3", b: "R2", r: 930.2 },
        siding_4:    { a: "sidingBend3", b: "sidingBend4", r: -300.0 },
        yard2_4:     { a: "yard2Bend3", b: "R11", r: 190 },
        main_5:      { a: "R12", b: "mainBend5", r: 190 },
        sm10_5:      { a: "R8", b: "sm10Bend5", r: 190 },
        depotLead_5: { a: "R2", b: "depotLeadBend5", r: 1481.8 },
        siding_5:    { a: "sidingBend4", b: "sidingBend5" },
        main_6:      { a: "mainBend5", b: "mainBend6" },
        sm10_6:      { a: "sm10Bend5", b: "sm10Bend6" },
        depotLead_6: { a: "depotLeadBend5", b: "R3", r: -1043.6 },
        siding_6:    { a: "sidingBend5", b: "R6", r: 190 },
        main_7:      { a: "mainBend6", b: "R15", r: -190 },
        sm10_7:      { a: "sm10Bend6", b: "sm10Bend7", r: 300.0 },
        main_8:      { a: "R15", b: "mainBend8", r: -1702.7 },
        sm10_8:      { a: "sm10Bend7", b: "sm10Bend8" },
        main_9:      { a: "mainBend8", b: "R16", r: 5094.4 },
        sm10_9:      { a: "sm10Bend8", b: "sm10Bend9", r: -186.4 },
        main_10:     { a: "R16", b: "R20" },
        sm10_10:     { a: "sm10Bend9", b: "R12", r: 73.6 },
        main_11:     { a: "R20", b: "mainBend10" },
        main_12:     { a: "mainBend10", b: "mainBend11", r: 300.0 },
        main_13:     { a: "mainBend11", b: "mainEastEnd" },
        yard4_1:     { a: "R1", b: "yard4Bend1", r: 190 },
        yard4_2:     { a: "yard4Bend1", b: "yard4Bend2" },
        yard4_3:     { a: "yard4Bend2", b: "yard4Bend3", r: 300.0 },
        yard4_4:     { a: "yard4Bend3", b: "yard4Bend4" },
        yard4_5:     { a: "yard4Bend4", b: "yard4Bend5", r: 135.5 },
        yard4_6:     { a: "yard4Bend5", b: "yard4Bend6" },
        yard4_7:     { a: "yard4Bend6", b: "R9", r: -53.7 },
        yard5_1:     { a: "R2", b: "yard5Bend1", r: 190 },
        yard5_2:     { a: "yard5Bend1", b: "yard5Bend2" },
        yard5_3:     { a: "yard5Bend2", b: "yard5Bend3", r: 300.0 },
        yard5_4:     { a: "yard5Bend3", b: "yard5Bend4" },
        yard5_5:     { a: "yard5Bend4", b: "R7", r: 124.7 },
        yard7_1:     { a: "R3", b: "yard7Bend1", r: -190 },
        yard6_1:     { a: "R3", b: "yard6Bend1", r: 190 },
        yard7_2:     { a: "yard7Bend1", b: "yard7Bend2" },
        yard6_2:     { a: "yard6Bend1", b: "yard6Bend2" },
        yard7_3:     { a: "yard7Bend2", b: "yard7Bend3", r: 300.0 },
        yard6_3:     { a: "yard6Bend2", b: "yard6Bend3", r: -300.0 },
        yard7_4:     { a: "yard7Bend3", b: "yard7Bend4" },
        yard6_4:     { a: "yard6Bend3", b: "yard6Bend4" },
        yard7_5:     { a: "yard7Bend4", b: "R4", r: -190 },
        yard6_5:     { a: "yard6Bend4", b: "R5", r: 190 },
        yard7_6:     { a: "R4", b: "yard7Bend6", r: -190 },
        yard7_7:     { a: "yard7Bend6", b: "yard7Bend7" },
        yard7_8:     { a: "yard7Bend7", b: "yard7Bend8", r: 300.0 },
        yard7_9:     { a: "yard7Bend8", b: "yard7Bend9" },
        yard7_10:    { a: "yard7Bend9", b: "yard7Bend10", r: 186.7 },
        yard7_11:    { a: "yard7Bend10", b: "yard7Bend11" },
        yard7_12:    { a: "yard7Bend11", b: "R5", r: -190 },
        spurC_1:     { a: "R4", b: "spurCBend1", r: -81.8 },
        spurC_2:     { a: "spurCBend1", b: "spurCBend2" },
        spurC_3:     { a: "spurCBend2", b: "spurCBend3", r: -300.0 },
        spurC_4:     { a: "spurCBend3", b: "spurCBend4" },
        spurC_5:     { a: "spurCBend4", b: "spurCBend5", r: -300.0 },
        spurC_6:     { a: "spurCBend5", b: "spurCEnd" },
        spurM_1:     { a: "spurMEnd", b: "spurMBend1" },
        spurM_2:     { a: "spurMBend1", b: "R20", r: 190 },
        yard8_1:     { a: "yard8End", b: "yard8Bend1" },
        yard8_2:     { a: "yard8Bend1", b: "yard8Bend2", r: -300.0 },
        yard8_3:     { a: "yard8Bend2", b: "yard8Bend3" },
        yard8_4:     { a: "yard8Bend3", b: "yard8Bend4", r: -123.6 },
        yard8_5:     { a: "yard8Bend4", b: "R8", r: 53.7 },
        R5R7_1:      { a: "R5", b: "R5R7Bend1", r: -2959.4 },
        R5R7_2:      { a: "R5R7Bend1", b: "R7", r: 696.1 },
        R7R10_1:     { a: "R7", b: "R7R10Bend1", r: 246.2 },
        R7R10_2:     { a: "R7R10Bend1", b: "R10", r: -92.9 },
        R9R10_1:     { a: "R9", b: "R9R10Bend1", r: 1646.8 },
        R9R10_2:     { a: "R9R10Bend1", b: "R10", r: -544.5 },
        R10R11_1:    { a: "R10", b: "R10R11Bend1", r: -190 },
        R10R11_2:    { a: "R10R11Bend1", b: "R10R11Bend2", r: 197.4 },
        R10R11_3:    { a: "R10R11Bend2", b: "R10R11Bend3" },
        R10R11_4:    { a: "R10R11Bend3", b: "R10R11Bend4", r: 300.0 },
        R10R11_5:    { a: "R10R11Bend4", b: "R10R11Bend5" },
        R10R11_6:    { a: "R10R11Bend5", b: "R11", r: -190 },
        R11R13_1:    { a: "R11", b: "R11R13Bend1", r: 332.1 },
        R11R13_2:    { a: "R11R13Bend1", b: "R13", r: -85.7 },
        sm9Siding_1: { a: "R13", b: "sm9SidingBend1", r: 4850.3 },
        sm9Siding_2: { a: "sm9SidingBend1", b: "R14", r: -4875.9 },
        sm9Siding_3: { a: "R14", b: "sm9SidingBend3", r: -190 },
        sm9Siding_4: { a: "sm9SidingBend3", b: "sm9SidingBend4" },
        sm9Siding_5: { a: "sm9SidingBend4", b: "sm9SidingBend5", r: 300.0 },
        sm9Siding_6: { a: "sm9SidingBend5", b: "sm9SidingBend6" },
        sm9Siding_7: { a: "sm9SidingBend6", b: "R17", r: -124.7 },
        crossover_1: { a: "R14", b: "crossoverBend1", r: 76.7 },
        crossover_2: { a: "crossoverBend1", b: "R15", r: -75.5 },
        R16R17_1:    { a: "R16", b: "R16R17Bend1", r: -103.0 },
        R16R17_2:    { a: "R16R17Bend1", b: "R17", r: 777.9 },
        sm9_1:       { a: "R17", b: "sm9Bend1", r: -190 },
        sm9_2:       { a: "sm9Bend1", b: "sm9Bend2" },
        sm9_3:       { a: "sm9Bend2", b: "sm9Bend3", r: 300.0 },
        sm9_4:       { a: "sm9Bend3", b: "sm9Bend4" },
        sm9_5:       { a: "sm9Bend4", b: "sm9Bend5", r: 300.0 },
        sm9_6:       { a: "sm9Bend5", b: "sm9Bend6" },
        sm9_7:       { a: "sm9Bend6", b: "sm9Bend7", r: -300.0 },
        sm9_8:       { a: "sm9Bend7", b: "sm9Bend8" },
        sm9_9:       { a: "sm9Bend8", b: "sm9Bend9", r: -300.0 },
        sm9_10:      { a: "sm9Bend9", b: "sm9Bend10" },
        sm9_11:      { a: "sm9Bend10", b: "R19", r: 190 },
        sm9_12:      { a: "R19", b: "sm9Bend12", r: 190 },
        sm9_13:      { a: "sm9Bend12", b: "sm9End" },
        s1_1:        { a: "s1End", b: "s1Bend1" },
        s1_2:        { a: "s1Bend1", b: "R18", r: 190 },
        s2_1:        { a: "s2End", b: "s2Bend1" },
        s2_2:        { a: "s2Bend1", b: "s2Bend2", r: 300.0 },
        s2_3:        { a: "s2Bend2", b: "s2Bend3" },
        s2_4:        { a: "s2Bend3", b: "R18", r: -190 },
        R18R19_1:    { a: "R18", b: "R18R19Bend1", r: -190 },
        R18R19_2:    { a: "R18R19Bend1", b: "R18R19Bend2" },
        R18R19_3:    { a: "R18R19Bend2", b: "R18R19Bend3", r: 185.7 },
        R18R19_4:    { a: "R18R19Bend3", b: "R18R19Bend4" },
        R18R19_5:    { a: "R18R19Bend4", b: "R18R19Bend5", r: 300.0 },
        R18R19_6:    { a: "R18R19Bend5", b: "R18R19Bend6" },
        R18R19_7:    { a: "R18R19Bend6", b: "R18R19Bend7", r: -300.0 },
        R18R19_8:    { a: "R18R19Bend7", b: "R18R19Bend8" },
        R18R19_9:    { a: "R18R19Bend8", b: "R18R19Bend9", r: -254.2 },
        R18R19_10:   { a: "R18R19Bend9", b: "R18R19Bend10" },
        R18R19_11:   { a: "R18R19Bend10", b: "R18R19Bend11", r: -300.0 },
        R18R19_12:   { a: "R18R19Bend11", b: "R18R19Bend12" },
        R18R19_13:   { a: "R18R19Bend12", b: "R19", r: -124.7 },
      };
      const SWITCHES = {
        R1:  { trunk: "depotLead_2", legs: ["yard4_1", "depotLead_3"], normal: "depotLead_3" },
        R2:  { trunk: "depotLead_4", legs: ["depotLead_5", "yard5_1"], normal: "depotLead_5" },
        R3:  { trunk: "depotLead_6", legs: ["yard6_1", "yard7_1"], normal: "yard7_1" },
        R4:  { trunk: "yard7_5", legs: ["yard7_6", "spurC_1"], normal: "yard7_6" },
        R5:  { trunk: "R5R7_1", legs: ["yard7_12", "yard6_5"], normal: "yard7_12" },
        R6:  { trunk: "sm10_3", legs: ["siding_6", "sm10_2"], normal: "siding_6" },
        R7:  { trunk: "R7R10_1", legs: ["yard5_5", "R5R7_2"], normal: "R5R7_2" },
        R8:  { trunk: "sm10_5", legs: ["yard8_5", "sm10_4"], normal: "sm10_4" },
        R9:  { trunk: "R9R10_1", legs: ["yard3", "yard4_7"], normal: "yard3" },
        R10: { trunk: "R10R11_1", legs: ["R7R10_2", "R9R10_2"], normal: "R9R10_2" },
        R11: { trunk: "R11R13_1", legs: ["yard2_4", "R10R11_6"], normal: "R10R11_6" },
        R12: { trunk: "main_5", legs: ["main_4", "sm10_10"], normal: "main_4" },
        R13: { trunk: "sm9Siding_1", legs: ["yard1_2", "R11R13_2"], normal: "yard1_2" },
        R14: { trunk: "sm9Siding_2", legs: ["sm9Siding_3", "crossover_1"], normal: "sm9Siding_3" },
        R15: { trunk: "main_8", legs: ["crossover_2", "main_7"], normal: "main_7" },
        R16: { trunk: "main_9", legs: ["main_10", "R16R17_1"], normal: "main_10" },
        R17: { trunk: "sm9_1", legs: ["sm9Siding_7", "R16R17_2"], normal: "R16R17_2" },
        R18: { trunk: "R18R19_1", legs: ["s2_4", "s1_2"], normal: "s2_4" },
        R19: { trunk: "sm9_12", legs: ["sm9_11", "R18R19_13"], normal: "sm9_11" },
        R20: { trunk: "main_11", legs: ["main_10", "spurM_2"], normal: "main_10" },
      };
      // Ends of track where the line runs on beyond the map: no buffer stop.
      // The loop south of the main (`siding`) runs on west to the west throat,
      // so the fuel-oil trains come and go there (#143).
      const MAP_EDGES = ["mainWestEnd", "mainEastEnd", "sm10End", "sm9End", "sidingEnd"];

      // The cars standing at the start, with their traffic in START_TRAFFIC.
      // Which cars, and where, is the game's; retunable. FA numbers, as at
      // Junín.
      const CARS = {
        car1:  { type: "tolva",      number: "65520", loaded: true },
        car2:  { type: "tolva",      number: "65647", loaded: true },
        car3:  { type: "tolva",      number: "65713", loaded: true, line: "FCGR" },
        car4:  { type: "tolva",      number: "65859", loaded: true },
        car5:  { type: "tanque",     number: "92915", loaded: true  },
        car6:  { type: "tanque",     number: "93042", loaded: true  },
        car7:  { type: "tanque",     number: "93178", loaded: true  },
        car8:  { type: "cubierto",   number: "46412", loaded: true },
        car9:  { type: "cubierto",   number: "47233", loaded: true, line: "FCDFS" },
        car10: { type: "cubierto",   number: "48118", loaded: false },
        car11: { type: "bordeAlto",  number: "72641", loaded: false },
        car12: { type: "bordeAlto",  number: "72788", loaded: true },
        car13: { type: "plataforma", number: "83419", loaded: false },
        car14: { type: "tolva",      number: "66004", loaded: false },
        car15: { type: "tolva",      number: "66137", loaded: false },
        car16: { type: "tolva",      number: "66251", loaded: false, line: "FCGR" },
        car17: { type: "tolva",      number: "66390", loaded: false },
        car18: { type: "cubierto",   number: "47586", loaded: false },
        car19: { type: "tolva",      number: "65932", loaded: true },
      };
      // Laid out as at Junín. Each cut on tracks 1 to 3 stands against the
      // buffer at the cut; on 4, 5 and 7 well clear of both their switches.
      // Track 1 (arrivals) and 6 (the run-round) start empty of cars. The yard
      // engine, an RSD-35 as at Junín (one worked out of Rufino in 1984,
      // Unconfirmed), starts on the ladder between R5 and R7, facing east: on
      // no yard track, so another crew can still work every one, and clear of
      // the road trains' routes over the SM-9 siding. Implementation choice,
      // retunable.
      const START_TRAINS = [
        { segment: "R5R7_2", s: 10, dir: 1, vehicles: [{ id: "loco1", type: "rsd35" }] },
        { segment: "yard2_1", s: 2, dir: -1, vehicles: [{ id: "car5" }, { id: "car6" }, { id: "car7" }] },
        { segment: "yard3", s: 2, dir: -1, vehicles: [{ id: "car1" }, { id: "car2" }, { id: "car3" }, { id: "car4" }] },
        { segment: "yard4_2", s: 120, dir: -1, vehicles: [{ id: "car8" }, { id: "car9" }, { id: "car10" }, { id: "car18" }] },
        { segment: "yard5_2", s: 150, dir: -1, vehicles: [{ id: "car11" }, { id: "car12" }, { id: "car13" }, { id: "car19" }] },
        { segment: "yard7_7", s: 30, dir: -1, vehicles: [{ id: "car14" }, { id: "car15" }, { id: "car16" }, { id: "car17" }] },
      ];
      const PLAYER_LOCO = "loco1";
      // No fuel point: fuel is brought out to the yard engine wherever it
      // stands (Tom, 2026-12-14, #144). For now it comes when the tank runs
      // dry, as at Junín.
      const FUEL_POINT = null;
      const TURNTABLE = null;               // none at Rufino's east end (#21)

      // The yard tracks, as at Junín, each with its switch at the ladder and its
      // segments from there to its far end: the buffer at the cut for 1 to 3,
      // the west switch for 4 to 7. Their roles are #144's (Tom, 2026-12-14;
      // retunable): 1 arrivals from every side; 2 Buenos Aires; 3 the ports;
      // 4 Mendoza; 5 San Rafael; 6 local, and the run-round with 7; 7 empties
      // and storage; 8, across the main, repair.
      const YARD_TRACKS = {
        yard1: { name: "Track 1", number: 1, switch: "R13", segments: ["yard1_2", "yard1_1"], block: null },
        yard2: { name: "Track 2", number: 2, switch: "R11", segments: ["yard2_4", "yard2_3", "yard2_2", "yard2_1"], block: "buenosAires" },
        yard3: { name: "Track 3", number: 3, switch: "R9",  segments: ["yard3"], block: "ports" },
        yard4: { name: "Track 4", number: 4, switch: "R9",  segments: ["yard4_7", "yard4_6", "yard4_5", "yard4_4", "yard4_3", "yard4_2",
          "yard4_1"], block: "mendoza" },
        yard5: { name: "Track 5", number: 5, switch: "R7",  segments: ["yard5_5", "yard5_4", "yard5_3", "yard5_2", "yard5_1"], block: "sanRafael" },
        yard6: { name: "Track 6", number: 6, switch: "R5",  segments: ["yard6_5", "yard6_4", "yard6_3", "yard6_2", "yard6_1"], block: "local" },
        yard7: { name: "Track 7", number: 7, switch: "R5",  segments: ["yard7_12", "yard7_11", "yard7_10", "yard7_9", "yard7_8", "yard7_7",
          "yard7_6", "yard7_5", "yard7_4", "yard7_3", "yard7_2", "yard7_1"], block: "storage" },
        yard8: { name: "Track 8", number: 8, switch: "R8",  segments: ["yard8_5", "yard8_4", "yard8_3", "yard8_2", "yard8_1"], block: "repair" },
        // The industries' tracks (#144): C, La Cesira's spur, leaves Track 7
        // at R4 facing west, so a set-out runs round by R3 on 6 and 7; S1, out
        // on the Venado Tuerto line, is reached past R19 and set back into
        // (`setBack`: the switch on a running track it is set back in from);
        // M, the mill's, off the main, is reached past R20 the same way.
        spurC: { name: "Track C", number: "C", switch: "R4", segments: ["spurC_1", "spurC_2", "spurC_3", "spurC_4", "spurC_5", "spurC_6"],
                 block: "laCesira", runRound: "R3" },
        s1:    { name: "Track S1", number: "S1", switch: "R18", segments: ["s1_2", "s1_1"], block: "granSud", setBack: "R19" },
        spurM: { name: "Track M", number: "M", switch: "R20", segments: ["spurM_2", "spurM_1"], block: "minetti", setBack: "R20" },
      };
      const ARRIVAL_TRACK = "yard1";
      // As at Junín: storage, Track 7. Implementation choice, retunable.
      const ARRIVAL_OVERFLOW = "storage";
      const PLACES = [
        { name: "the SM-9 siding", tracks: ["sm9Siding"] },
        { name: "the depot lead", tracks: ["depotLead"] },
        { name: "the Gran Sud tracks", tracks: ["s2", "R18R19"] },
        { name: "the Venado Tuerto line", tracks: ["sm9"] },
        { name: "the San Rafael line", tracks: ["sm10"] },
        { name: "the loop", tracks: ["siding"] },
        { name: "the main line", tracks: ["main", "crossover", "R16R17"] },
      ];
      // The running tracks, as at Junín, under two authorities (Tom,
      // 2026-12-14 and 2026-12-26, #143). The main: SM-C, its crossover to the
      // yard's lead and its link to SM-9 (R16 to R17), SM-10's own track, which
      // the player reaches only across the main at R12 (Track 8 off it stays
      // yard track), and the loop south of the main beside it, kept for the
      // fuel-oil trains' crew changes (implementation choice: reached only
      // off SM-10's track; retunable). The branch: SM-9, past R17. Each
      // switch goes with the running track its trunk is on (R17 with the
      // branch), or else with one of its legs'.
      const AUTHORITIES = {
        main:   { name: "main",   tracks: ["main", "crossover", "R16R17", "sm10", "siding"] },
        branch: { name: "branch", tracks: ["sm9"] },
      };
      // Blocks, in the order the job sheet lists them, as at Junín. The ports
      // block stands in the order its train sets out (#144; the order is the
      // game's reading of the map, retunable): Venado Tuerto first, then Villa
      // Constitución, on the Mitre's own line from there, then Rosario, by
      // Melincué and Santa Teresa (docs/reference/rufino-traffic.md). San
      // Lorenzo takes only the fuel oil, which runs through (#143).
      const BLOCKS = {
        buenosAires: { name: "Buenos Aires", ordering: "none" },
        ports:       { name: "Ports",        ordering: "block", groups: ["venadoTuerto", "villaConstitucion", "rosario"] },
        mendoza:     { name: "Mendoza",      ordering: "none" },
        sanRafael:   { name: "San Rafael",   ordering: "none" },
        local:       { name: "Local",        ordering: "none" },
        storage:     { name: "Empties and storage", ordering: "none" },
        repair:      { name: "Bad order",    ordering: "none" },
        laCesira:    { name: "La Cesira",    ordering: "none" },
        granSud:     { name: "Gran Sud store", ordering: "none" },
        minetti:     { name: "Minetti mill", ordering: "none" },
      };
      // The industries at Rufino (#144). Two load hoppers, any hopper on any
      // spot, as Junín's elevator: La Cesira's railway grain shed on C
      // (real, its FA-era use Unconfirmed: docs/reference/rufino-traffic.md),
      // and on S1 a grain store by the old Gran Sud station, invented and
      // unnamed (Tom, 2026-12-14), to be replaced if research finds the real
      // one. S2 stays a free track. On M, the Minetti flour mill (real,
      // milling through the FA era; its siding invented: Tom, 2026-12-26,
      // docs/reference/rufino-industries.md) unloads wheat from hoppers and
      // loads bagged flour into box cars, any car on any spot, worked by the
      // next shift change as the others. Rufino's other loads in
      // (merchandise and materials) stay the shift-change placeholder, on
      // the local track.
      const INDUSTRIES = {
        laCesira: { name: "La Cesira's grain shed",   short: "La Cesira", track: "spurC", spot: "spot", workTime: null },
        granSud:  { name: "the Gran Sud grain store", short: "Gran Sud",  track: "s1",    spot: "spot", workTime: null },
        minetti:  { name: "the Minetti flour mill",   short: "Minetti",   track: "spurM", spot: "spot", workTime: null },
      };
      // Where a waybill can send a car, as at Junín. `away` is on Junín's
      // scale (8 days near by, 12 to Retiro from Junín, 16 to Mendoza),
      // stretched by each station's distance from Rufino: Retiro 421 km,
      // Mendoza about 640, Venado Tuerto 89, Villa Constitución and Rosario
      // about 230 to 270, Huinca Renancó 169, San Rafael about
      // 550 (docs/reference/rufino-history.md, rail-network-rufino.md;
      // the stretch is assumed, retunable). SM-10's stations are reached
      // from the west end, so their cars come back on the arrival from
      // Mendoza (`side`), and go out on San Rafael's train.
      const DESTINATIONS = {
        retiro:            { name: "Retiro",             block: "buenosAires", away: 13 * DAY },
        venadoTuerto:      { name: "Venado Tuerto",      block: "ports",       away: 9 * DAY },
        villaConstitucion: { name: "Villa Constitución", block: "ports",       away: 11 * DAY },
        rosario:           { name: "Rosario",            block: "ports",       away: 12 * DAY },
        mendoza:           { name: "Mendoza",            block: "mendoza",     away: 15 * DAY },
        huincaRenanco:     { name: "Huinca Renancó",     block: "sanRafael",   away: 10 * DAY, side: "mendoza" },
        sanRafael:         { name: "San Rafael",         block: "sanRafael",   away: 14 * DAY, side: "mendoza" },
        rufino:            { name: "Rufino, to unload",  block: "local" },
        forLoading:        { name: "Rufino, for loading", block: "storage" },
        laCesira:          { name: "Rufino, La Cesira",  block: "storage" },
        granSud:           { name: "Rufino, the Gran Sud store", block: "storage" },
        // Loaded hoppers and empty box cars alike, so on the local track, as
        // Junín's goods shed's. Implementation choice, retunable.
        minetti:           { name: "Rufino, the Minetti mill", block: "local" },
        stored:            { name: "Storage",            block: "storage" },
        // Repair away (#274), as Junín's: Palmira also takes the San Rafael
        // line's side, which leaves the main west of Rufino.
        alianza:           { name: "Alianza", block: "buenosAires", near: "retiro",  shop: { fallback: true } },
        palmira:           { name: "Palmira", block: "mendoza",     near: "mendoza", shop: { serves: ["sanRafael"] } },
      };
      for (const d of Object.values(DESTINATIONS)) if (d.shop) d.away = DESTINATIONS[d.near].away + SHOP_TIME;
      // The traffic plan (#144): Mendoza and the ports, the largest
      // wagonload flow; Mendoza and Buenos Aires; Buenos Aires and San Rafael;
      // grain off SM-10 for the ports; Rufino's own grain out from its
      // industries (`atHome`), for the ports and Buenos Aires (#144), and some
      // merchandise and materials in. The fuel oil for San Lorenzo runs
      // through, in its own trains (#143). The Minetti mill has Junín's
      // Tassara's traffic (Tom, 2026-12-26, #144; #105's figures): bagged
      // flour to Retiro, 6 box cars a week, and wheat in, 4 hoppers a week,
      // from Huinca Renancó, in SM-10's wheat country (the game's pick,
      // retunable). Sized to the timetable: each side balances in and out,
      // about 78 cars a week in from the west (one arrival a day, up to 12
      // cars), 54 from the ports and 52 from Buenos Aires. Estimates from
      // docs/reference/rufino-traffic.md, retunable.
      const FLOWS = {
        wineRosario:    { from: "mendoza",       to: "rosario",           type: "tanque",    load: "wine",                    perWeek: 10 },
        cuyoPorts:      { from: "mendoza",       to: "villaConstitucion", type: "cubierto",  load: "fruit and wine in casks", perWeek: 6 },
        merchRosario:   { from: "rosario",       to: "mendoza",           type: "cubierto",  load: "merchandise",             perWeek: 10 },
        wineRetiro:     { from: "mendoza",       to: "retiro",            type: "tanque",    load: "wine",                    perWeek: 12 },
        merchMendoza:   { from: "retiro",        to: "mendoza",           type: "cubierto",  load: "merchandise",             perWeek: 12 },
        merchSanRafael: { from: "retiro",        to: "sanRafael",         type: "cubierto",  load: "merchandise",             perWeek: 6 },
        wineSanRafael:  { from: "sanRafael",     to: "retiro",            type: "cubierto",  load: "wine in casks",           perWeek: 6 },
        grainHuinca:    { from: "huincaRenanco", to: "villaConstitucion", type: "tolva",     load: "grain",                   perWeek: 12 },
        grainCesira:    { from: "rufino",        to: "villaConstitucion", type: "tolva",     load: "grain",                   perWeek: 6, atHome: "laCesira" },
        grainCesiraBA:  { from: "rufino",        to: "retiro",            type: "tolva",     load: "grain",                   perWeek: 4, atHome: "laCesira" },
        grainGranSud:   { from: "rufino",        to: "rosario",           type: "tolva",     load: "grain",                   perWeek: 6, atHome: "granSud" },
        merchRufino:    { from: "retiro",        to: "rufino",            type: "cubierto",  load: "merchandise",             perWeek: 6 },
        materials:      { from: "venadoTuerto",  to: "rufino",            type: "bordeAlto", load: "materials",               perWeek: 4 },
        flourMinetti:   { from: "rufino",        to: "retiro",            type: "cubierto",  load: "bagged flour",            perWeek: 6, atHome: "minetti" },
        wheatMinetti:   { from: "huincaRenanco", to: "rufino",            type: "tolva",     load: "wheat",                   perWeek: 4, atHome: "minetti" },
      };
      // Each starting car's traffic, as at Junín. The departure tracks start
      // with only their own block's cars (2 Buenos Aires, 3 the ports); the
      // rest give the first shift a sort to do, among them an empty box car
      // and a hopper of wheat for the mill (cars 18 and 19).
      const START_TRAFFIC = {
        car1:  { flow: "grainHuinca" },  car2:  { flow: "grainHuinca" },  car3:  { flow: "grainCesira" },
        car4:  { flow: "grainCesira" },  car5:  { flow: "wineRetiro" },   car6:  { flow: "wineRetiro" },
        car7:  { flow: "wineRetiro" },   car8:  { flow: "merchMendoza" },
        car9:  { flow: "merchRufino" },  car10: { flow: "merchSanRafael" }, car11: { flow: "materials" },
        car12: { flow: "materials" },    car13: { waybill: "stored", badOrder: "Flat wheel" }, car14: { flow: "grainCesira" },
        car15: { flow: "grainGranSud" },  car16: { flow: "grainHuinca" },  car17: { waybill: "stored" },
        car18: { flow: "flourMinetti" },  car19: { flow: "wheatMinetti" },
      };
      // Road trains (#144; Tom, 2026-12-14; retunable), one arrival a shift,
      // as at Junín. Mendoza's and San Rafael's appear at, and vanish from,
      // the west end, as Mendoza's do at Junín: an arrival stands at Track 1's
      // buffer. Those for Retiro and from Junín run over the crossover, and
      // those for and from Venado Tuerto by the SM-9 siding, `east`, by their
      // way in ROAD_WAYS. San Rafael's leaves every other day (`everyDays`).
      // Numbers are the game's.
      const TIMETABLE = [
        { id: "a3201", number: "3201", arrives: true,  from: "Mendoza",       side: "mendoza",     at: 6.5 * HOUR },
        { id: "d3301", number: "3301", arrives: false, to: "Venado Tuerto",   block: "ports",      at: 8.5 * HOUR,  east: "sm9" },
        { id: "d3101", number: "3101", arrives: false, to: "Retiro",          block: "buenosAires", at: 11 * HOUR,  east: "junin" },
        { id: "a3302", number: "3302", arrives: true,  from: "Venado Tuerto", side: "ports",       at: 14.5 * HOUR, east: "sm9" },
        { id: "d3401", number: "3401", arrives: false, to: "San Rafael",      block: "sanRafael",  at: 16 * HOUR,   everyDays: 2 },
        { id: "d3203", number: "3203", arrives: false, to: "Mendoza",         block: "mendoza",    at: 18 * HOUR },
        { id: "a3102", number: "3102", arrives: true,  from: "Junín",         side: "buenosAires", at: 22.5 * HOUR, east: "junin" },
        { id: "d3205", number: "3205", arrives: false, to: "Mendoza",         block: "mendoza",    at: 4.5 * HOUR },
      ];
      // The routes the station sets and locks for a road train at the east
      // end, as at Junín. Arrivals come in from Junín over the crossover, and
      // from Venado Tuerto off SM-9 by the siding, onto Track 1; departures
      // leave from Track 2 over the crossover and from Track 3 by the siding.
      // A departure's road loco comes from the depot, off the map to the west:
      // along the main through the station and over R16 onto SM-9, where it
      // reverses clear of R17, then back by the siding onto its train. Trains
      // over the crossover have R20, the mill's switch, set for the main. The
      // game's reading of the map; retunable.
      const ROAD_LOCO = "rsd16";
      const SHED_OUT = { from: "mainWestEnd", stop: { clearOf: "R17" },
                         set: { R12: "main_4", R15: "main_7", R16: "R16R17_1", R17: "R16R17_2", R19: "sm9_11" } };
      const ROAD_ROUTES = {
        inJunin: [{ from: "mainEastEnd", stop: "buffer",
                    set: { R20: "main_10", R16: "main_10", R15: "crossover_2", R14: "crossover_1", R13: "yard1_2" } }],
        outRetiro: [{ from: "yard2End", stop: "edge",
                      set: { R11: "yard2_4", R13: "R11R13_2", R14: "crossover_1", R15: "crossover_2", R16: "main_10", R20: "main_10" } }],
        shedRetiro: [SHED_OUT, { from: "sm9End", stop: "cut",
                                 set: { R19: "sm9_11", R17: "sm9Siding_7", R14: "sm9Siding_3", R13: "R11R13_2", R11: "yard2_4" } }],
        inSm9: [{ from: "sm9End", stop: "buffer",
                  set: { R19: "sm9_11", R17: "sm9Siding_7", R14: "sm9Siding_3", R13: "yard1_2" } }],
        outSm9: [{ from: "yard3End", stop: "edge",
                   set: { R9: "yard3", R10: "R9R10_2", R11: "R10R11_6", R13: "R11R13_2", R14: "sm9Siding_3", R17: "sm9Siding_7", R19: "sm9_11" } }],
        shedSm9: [SHED_OUT, { from: "sm9End", stop: "cut",
                              set: { R19: "sm9_11", R17: "sm9Siding_7", R14: "sm9Siding_3", R13: "R11R13_2", R11: "R10R11_6", R10: "R9R10_2",
                                     R9: "yard3" } }],
      };
      // A refused arrival is held at the first station out: Coronel Roseti on
      // SM-C, Tarragona on SM-9 (docs/reference/rail-network-rufino.md).
      const ROAD_WAYS = {
        junin: { in: "inJunin", out: "outRetiro", shed: "shedRetiro", holdAt: "Coronel Roseti", via: "over the crossover" },
        sm9:   { in: "inSm9",   out: "outSm9",    shed: "shedSm9",    holdAt: "Tarragona",      via: "by the SM-9 siding" },
      };
      // Through trains (#143), as at Junín. Main-line freights and the
      // Aconcagua run along the main, the freights without stopping (Tom,
      // 2026-12-22: Junín's crews ran through to Laboulaye), 565 and 566
      // standing at the platform for their passengers. Trains turning onto a
      // branch change crews here (Tom, 2026-12-22): the fuel oil for San
      // Lorenzo, loaded east and empties back west, two trains a day each
      // way of 22 tanks (docs/reference/rufino-traffic.md: about 43 tanks a
      // day, and the 1941 trains of 22), on the loop (Tom, 2026-12-26); and
      // El Sanrafaelino, twice a week each way, on SM-10's own track at the
      // island platform, for its passengers and crew together (Tom,
      // 2026-12-26). The freights' times follow Junín's, about four hours
      // on at 40 km/h; every number and time is the game's (no FA
      // timetable found). Retunable.
      const THROUGH_TIMETABLE = [
        { id: "f7101", number: "7101", from: "Mendoza",     to: "San Lorenzo", enters: "loop", at: 3.25 * HOUR, consist: "fuelOil",
          route: "loopToSm9", stand: "crew" },
        { id: "f7102", number: "7102", from: "San Lorenzo", to: "Mendoza",     enters: "sm9",  at: 6 * HOUR,    consist: "fuelOil",
          route: "sm9ToLoop", stand: "crew" },
        { id: "s582",  number: "582",  name: "El Sanrafaelino", from: "San Rafael", to: "Retiro", enters: "sm10", at: 8.75 * HOUR,
          consist: "sanrafaelino", passenger: true, route: "fromSm10", stand: "crew", onDays: [1, 4] },
        { id: "x2402", number: "2402", from: "Mendoza",     to: "Retiro",      enters: "west", at: 9.75 * HOUR,  consist: "freight" },
        { id: "x2401", number: "2401", from: "Retiro",      to: "Mendoza",     enters: "east", at: 13.5 * HOUR,  consist: "freight" },
        { id: "f7103", number: "7103", from: "Mendoza",     to: "San Lorenzo", enters: "loop", at: 15.25 * HOUR, consist: "fuelOil",
          route: "loopToSm9", stand: "crew" },
        { id: "p565",  number: "565",  name: "Aconcagua", from: "Retiro", to: "Mendoza", enters: "east", at: 17.75 * HOUR,
          consist: "aconcagua", passenger: true, stand: "passengers" },
        { id: "f7104", number: "7104", from: "San Lorenzo", to: "Mendoza",     enters: "sm9",  at: 18.75 * HOUR, consist: "fuelOil",
          route: "sm9ToLoop", stand: "crew" },
        { id: "s581",  number: "581",  name: "El Sanrafaelino", from: "Retiro", to: "San Rafael", enters: "east", at: 19.5 * HOUR,
          consist: "sanrafaelino", passenger: true, route: "toSm10", stand: "crew", onDays: [0, 3] },
        { id: "x2403", number: "2403", from: "Retiro",      to: "Mendoza",     enters: "east", at: 20.5 * HOUR,  consist: "freight" },
        { id: "p566",  number: "566",  name: "Aconcagua", from: "Mendoza", to: "Retiro", enters: "west", at: 21.25 * HOUR,
          consist: "aconcagua", passenger: true, stand: "passengers" },
        { id: "x2404", number: "2404", from: "Mendoza",     to: "Retiro",      enters: "west", at: 22 * HOUR,    consist: "freight" },
      ];
      // Each make-up, as at Junín: the freight and the Aconcagua are Junín's
      // trains run on. The fuel oil: an RSD-16 and 22 tanks. El Sanrafaelino:
      // an RSD-35, as photographed at Monte Comán in 1988
      // (docs/reference/rolling-stock-looks.md), its van, three tourist and a
      // first (the make-up is Assumed). Retunable.
      const THROUGH_CONSISTS = {
        freight: { loco: "rsd16", cars: ["tolva", "tolva", "tolva", "cubierto", "cubierto", "tolva", "bordeAlto", "tanque",
          "tanque", "tolva", "tolva", "cubierto", "plataforma", "tolva", "tolva"] },
        aconcagua: { loco: "rsd16", cars: ["coachF", "coachCT", "coachCT", "coachP", "coachP", "coachR", "coachPA"] },
        fuelOil: { loco: "rsd16", cars: Array(22).fill("tanque") },
        sanrafaelino: { loco: "rsd35", cars: ["coachF", "coachCT", "coachCT", "coachCT", "coachP"] },
      };
      // Each edge's end of track, and the station behind it where a train
      // refused line clear waits (docs/reference/rail-network-rufino.md):
      // Coronel Roseti on SM-C east, Vivero on SM-C west (the loop joins the
      // main at the west throat, off the map), Tarragona on SM-9 and Cañada
      // Seca on SM-10.
      const THROUGH_EDGES = {
        east: { node: "mainEastEnd", station: "Coronel Roseti" }, west: { node: "mainWestEnd", station: "Vivero" },
        loop: { node: "sidingEnd", station: "Vivero" }, sm9: { node: "sm9End", station: "Tarragona" },
        sm10: { node: "sm10End", station: "Cañada Seca" },
      };
      // The routes trains turning off the main take: the switches they face
      // set (`set`; any other lies as padlocked), and the track they `stand`
      // on. The fuel oil in by the loop and out over R16 onto SM-9, crossing
      // SM-10's track at R12, and back the same way; El Sanrafaelino between
      // the main and SM-10 by R12.
      const THROUGH_ROUTES = {
        loopToSm9: { set: { R16: "R16R17_1" }, stand: "siding" },
        sm9ToLoop: { set: { R12: "sm10_10" }, stand: "siding" },
        toSm10:    { set: { R12: "sm10_10", R6: "sm10_2" }, stand: "sm10" },
        fromSm10:  { set: {}, stand: "sm10" },
      };
      const YARD_NAME = "Rufino, east end";
      const STATION = { name: "Rufino", x: 0, y: 32 };
      const HOME = "rufino";

      // The lines out of Rufino to their next junction (#52), for the Map's
      // outermost step (#53). Generated by tools/rail_network.py game from
      // docs/reference/rail-network-rufino.geojson: OSM, simplified to
      // 200 m, in the yard's metres. `closed` lines had stopped by the
      // game's years. Don't edit by hand.
      const NETWORK_LINES = [
        { id: "SM-10", to: "Huinca Renancó", km: 169.4,
          points: [[-2798, 791], [-9249, 13039], [-13295, 18368], [-17738, 21258], [-50045, 61153], [-73384, 77025], [-78878, 78837], [-85660, 83581], [-88824, 88091], [-114109, 94994], [-124085, 96609], [-131876, 98687]] },
        { id: "SM-C", to: "Junín", km: 163.6,
          points: [[2336, -12], [73412, -892], [153403, -2583], [163062, -2844], [165507, -4232]] },
        { id: "SM-9", to: "7 km from Venado Tuerto", km: 81.9,
          points: [[2590, -322], [12514, -10797], [16348, -13778], [28677, -25477], [42226, -49404], [43071, -52043], [49161, -66124]] },
        { id: "SM-C", to: "Laboulaye", km: 63.0,
          points: [[-1896, 15], [-64848, 274]] },
        { id: "SM-11", to: "8 km from Viamonte", km: 75.4, closed: true,
          points: [[-2105, -626], [-6295, -3588], [-6949, -4720], [-8172, -4911], [-20196, -11535], [-44105, -43953], [-52935, -49602], [-54536, -51331], [-54787, -52046]] },
      ];

      const SAVE_NAME = "rufino";
      const YARD_ABOUT = "Where Mendoza's traffic splits for Buenos Aires and the ports: trains in and out by the crossover and the Venado Tuerto line.";
      return {
        NORTH, NODES, SEGMENTS, SWITCHES, MAP_EDGES, CARS, START_TRAINS, PLAYER_LOCO,
        FUEL_POINT, TURNTABLE, YARD_TRACKS, ARRIVAL_TRACK, ARRIVAL_OVERFLOW, PLACES, AUTHORITIES,
        BLOCKS, INDUSTRIES, DESTINATIONS, FLOWS, START_TRAFFIC, TIMETABLE, ROAD_LOCO,
        ROAD_ROUTES, ROAD_WAYS, THROUGH_TIMETABLE, THROUGH_CONSISTS, THROUGH_EDGES, THROUGH_ROUTES, YARD_NAME,
        NETWORK_LINES, SAVE_NAME, YARD_ABOUT, STATION, HOME
      };
    })(),
  };

  // Each yard's view of the other yards (#159): their stations and the lines
  // out of them, for the Map's outermost step, drawn faintly under the
  // yard's own lines with their destinations. In the viewing yard's metres;
  // the other yard's line back to the viewing yard is left out, as the
  // viewer's own line runs there. Generated by tools/rail_network.py
  // neighbours from docs/reference/rail-network-<yard>.geojson, simplified to
  // 200 m as each yard's own NETWORK_LINES. Don't edit by hand.
  const NEIGHBOUR_LINES = {
    junin: [
      { yard: "rufino", station: { name: "Rufino", x: -139027, y: -90248 }, lines: [
        { id: "SM-10", to: "Huinca Renancó", km: 169.4,
          points: [[-141750, -91207], [-153982, -84777], [-160320, -82680], [-165600, -82818], [-214698, -68268], [-242826, -68420], [-248357, -70040], [-256605, -69976], [-261755, -68055], [-286393, -76695], [-295485, -81017], [-303049, -83719]] },
        { id: "SM-9", to: "7 km from Venado Tuerto", km: 81.9,
          points: [[-136703, -89071], [-122631, -92075], [-117798, -92358], [-101060, -95007], [-76389, -107034], [-74200, -108729], [-61225, -116874]] },
        { id: "SM-C", to: "Laboulaye", km: 63.0,
          points: [[-140571, -91335], [-192315, -126786]] },
        { id: "SM-11", to: "8 km from Viamonte", km: 75.4, closed: true,
          points: [[-140379, -91982], [-142134, -96794], [-142029, -98097], [-142922, -98948], [-149022, -111214], [-150238, -151454], [-154272, -161108], [-154604, -163439], [-154405, -164170]] },
      ] },
    ],
    rufino: [
      { yard: "junin", station: { name: "Junín", x: 165857, y: -4474 }, lines: [
        { id: "SM-7", to: "Arribeños", km: 64.3,
          points: [[163327, -2897], [153344, -2775], [151421, -18200], [142344, -26872], [136533, -30215], [134289, -30204], [128759, -29385], [123235, -32674], [120571, -35063], [119068, -35627]] },
        { id: "SM-B", to: "Chacabuco", km: 42.6,
          points: [[168209, -6074], [172189, -8576], [203675, -12021], [204776, -11866], [208146, -10043], [209522, -10112]] },
        { id: "SM-5", to: "8 km from Rafael Obligado", km: 35.1, closed: true,
          points: [[168192, -6282], [170437, -10147], [174320, -29074], [174267, -40446]] },
      ] },
    ],
  };

  // The yard being played: the one last chosen (#22), stored by PERSISTENCE
  // under LAST_YARD_KEY, or the first in YARDS. The benchmark page plays
  // the yard it names (index.html?bench=rufino), or the first (?bench),
  // never the last chosen (#155).
  const LAST_YARD_KEY = "switching-game.last-yard";
  const YARD_ID = (() => {
    let id = null;
    const params = new URLSearchParams(location.search);
    if (params.has("bench")) id = params.get("bench");
    else try { id = localStorage.getItem(LAST_YARD_KEY); } catch (e) { /* storage blocked */ }
    return Object.prototype.hasOwnProperty.call(YARDS, id) ? id : Object.keys(YARDS)[0];
  })();
  const {
    NORTH, NODES, SEGMENTS, SWITCHES, MAP_EDGES, CARS, START_TRAINS, PLAYER_LOCO, FUEL_POINT, TURNTABLE,
    YARD_TRACKS, ARRIVAL_TRACK, ARRIVAL_OVERFLOW, PLACES, AUTHORITIES, BLOCKS, INDUSTRIES,
    DESTINATIONS, FLOWS, START_TRAFFIC, TIMETABLE, ROAD_LOCO, ROAD_ROUTES, ROAD_WAYS, THROUGH_TIMETABLE,
    THROUGH_CONSISTS, THROUGH_EDGES, THROUGH_ROUTES, YARD_NAME, NETWORK_LINES, SAVE_NAME, STATION, HOME
  } = YARDS[YARD_ID];
