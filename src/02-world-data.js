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
      // Tracks 4, 5 and 6 are laid by hand over the tool's output (#425): each
      // keeps its switch and the direction it leaves on, and curves onto a
      // line parallel to the main, 4.25 m from the next, just over FA's usual
      // 4.20 m (GVO 3064). The tool had Tracks 4 and 5 closing to 3.2 m, under
      // FA's 3.90 m vehicle (RITO art. 411; docs/reference/fa-fouling-clearance.md).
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
        yard5End:           { x: 0, y: -20.25 },
        yard6End:           { x: 0, y: -24.5 },
        yard4End:           { x: 0, y: -16.0 },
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
        yard5Bend1:         { x: 310.77, y: -20.25 },
        yard6Bend1:         { x: 257.55, y: -24.5 },
        yard4Bend1:         { x: 361.83, y: -16.0 },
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
        yard5_1:         { a: "J9", b: "yard5Bend1", r: -306.1 },
        yard5_2:         { a: "yard5Bend1", b: "yard5End" },
        yard6_1:         { a: "J8", b: "yard6Bend1", r: -445.3 },
        yard6_2:         { a: "yard6Bend1", b: "yard6End" },
        yard4_1:         { a: "J6", b: "yard4Bend1", r: -152.2 },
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
        { segment: "yard4_2", s: 295.75, dir: 1, vehicles: [{ id: "car3" }, { id: "car7" }, { id: "car8" }, { id: "car15" }, { id: "car13" }] },
        { segment: "yard5_2", s: 246.5, dir: 1, vehicles: [{ id: "car14" }, { id: "car16" }, { id: "car11" }] },
        { segment: "yard6_2", s: 198.45, dir: 1, vehicles: [{ id: "car4" }, { id: "car5" }, { id: "car10" }] },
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
      // Tracks 6 and 7, C's first curves and switch R4 are laid by hand over
      // the tool's output (#426): the tool's curves off the ladders brought
      // Tracks 5, 6 and 7 to 3.1–3.5 m apart, under FA's 3.90 m vehicle
      // (RITO art. 411; docs/reference/fa-fouling-clearance.md). Each leaves
      // its switches along the same direction and curves onto one straight
      // line, 4.25 m from the next, just over FA's usual 4.20 m (GVO 3064);
      // R4 moves onto Track 7's line, 2 m north and 2 m east. Spaced off the
      // game's Track 5, they sit about 1.5–2 m north of OSM's lines (#433).
      // Track 2 is moved 0.3 m toward Track 1 at R11, tapering to nothing at
      // its buffer, on a 130 m curve into R11, and Track 3 is swung 0.3 m
      // north about R9 at its buffer, so the two are 4.2 m apart. The main
      // west of R12 runs straight from its west edge to a 5610 m curve into
      // R12 (#435), not bending at x = −70 as OSM and the tool have it, so
      // it is 4.3 m or more from Track 1; mainBend1 and mainBend2 stay at
      // their old x, so a saved vehicle on main_1 to main_3 keeps its place.
      // Rerunning the tool would undo this.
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
      // from where the main line ran abreast of the station building, which
      // stands 32 m south of it (the main now crosses x = 0 at y = 0.67, #435).
      const NORTH = { x: -0.242, y: -0.970 };  // unit vector: (−sin 14°, −cos 14°)
      const NODES = {
        depotLeadEnd:   { x: -230, y: -12.76 },
        yard3End:       { x: -230, y: -10.42 },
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
        yard6Bend1:     { x: -139.75, y: -25.18 },
        yard6Bend2:     { x: -118.72, y: -26.92 },
        yard7Bend1:     { x: -113.82, y: -29.26 },
        yard7Bend2:     { x: -86.6, y: -31.55 },
        mainBend1:      { x: -70.31, y: 1.127 },
        mainBend2:      { x: -68.28, y: 1.114 },
        yard7Bend3:     { x: -40.0, y: -32.11 },
        yard7Bend4:     { x: 19.0, y: -32.81 },
        R4:             { x: 22.0, y: -32.85 },
        yard7Bend6:     { x: 25.0, y: -32.88 },
        spurCBend1:     { x: 39.39, y: -34.93 },
        yard8End:       { x: 97.06, y: 23.9 },
        yard7Bend7:     { x: 100.0, y: -33.78 },
        spurCBend2:     { x: 102.07, y: -49.37 },
        spurCBend3:     { x: 110.77, y: -51.52 },
        spurCBend4:     { x: 116.96, y: -53.14 },
        yard7Bend8:     { x: 150.0, y: -34.38 },
        spurCBend5:     { x: 151.85, y: -64.61 },
        yard7Bend9:     { x: 192.84, y: -34.89 },
        yard8Bend1:     { x: 205.42, y: 22.66 },
        sidingBend1:    { x: 212.98, y: 12.94 },
        yard7Bend10:    { x: 218.46, y: -33.46 },
        sidingBend2:    { x: 220.13, y: 12.79 },
        yard6Bend3:     { x: 226.89, y: -31.04 },
        yard7Bend11:    { x: 234.29, y: -31.5 },
        yard8Bend2:     { x: 237.13, y: 20.61 },
        sidingBend3:    { x: 243.62, y: 12.03 },
        yard5Bend2:     { x: 245.39, y: -25.24 },
        yard5Bend3:     { x: 245.71, y: -25.24 },
        yard6Bend4:     { x: 247.29, y: -29.89 },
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
        yard2Bend1:     { x: 357.84, y: -11.57 },
        sm10Bend7:      { x: 359.74, y: 2.74 },
        yard2Bend2:     { x: 365.16, y: -11.55 },
        R10R11Bend2:    { x: 373.68, y: -15.52 },
        R10R11Bend3:    { x: 382.07, y: -14.9 },
        sm10Bend8:      { x: 394.87, y: 2.23 },
        R10R11Bend4:    { x: 397.25, y: -13.38 },
        mainBend3:      { x: 409.08, y: -2.0 },
        yard2Bend3:     { x: 410.83, y: -10.88 },
        R10R11Bend5:    { x: 422.29, y: -10.23 },
        R11:            { x: 424.01, y: -10.02 },
        sm10Bend9:      { x: 426.17, y: -0.88 },
        R11R13Bend1:    { x: 437.64, y: -8.14 },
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
        mainEastEnd:    { x: 1450, y: -7.16 },
        sm9End:         { x: 1490, y: -37.98 },
      };
      const SEGMENTS = {
        yard3:       { a: "yard3End", b: "R9" },
        main_1:      { a: "mainWestEnd", b: "mainBend1" },
        sm10_1:      { a: "sm10End", b: "sm10Bend1" },
        depotLead_1: { a: "depotLeadEnd", b: "depotLeadBend1" },
        siding_1:    { a: "sidingEnd", b: "sidingBend1" },
        yard2_1:     { a: "yard2End", b: "yard2Bend1" },
        yard1_1:     { a: "yard1End", b: "yard1Bend1" },
        main_2:      { a: "mainBend1", b: "mainBend2" },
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
        main_4:      { a: "mainBend3", b: "R12", r: 5610 },
        sm10_4:      { a: "sm10Bend3", b: "R8", r: 284.0 },
        depotLead_4: { a: "depotLeadBend3", b: "R2", r: 930.2 },
        siding_4:    { a: "sidingBend3", b: "sidingBend4", r: -300.0 },
        yard2_4:     { a: "yard2Bend3", b: "R11", r: 129.9 },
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
        yard7_1:     { a: "R3", b: "yard7Bend1" },
        yard6_1:     { a: "R3", b: "yard6Bend1" },
        yard7_2:     { a: "yard7Bend1", b: "yard7Bend2", r: 190 },
        yard6_2:     { a: "yard6Bend1", b: "yard6Bend2", r: 150 },
        yard7_3:     { a: "yard7Bend2", b: "yard7Bend3" },
        yard6_3:     { a: "yard6Bend2", b: "yard6Bend3" },
        yard7_4:     { a: "yard7Bend3", b: "yard7Bend4" },
        yard6_4:     { a: "yard6Bend3", b: "yard6Bend4", r: 150 },
        yard7_5:     { a: "yard7Bend4", b: "R4" },
        yard6_5:     { a: "yard6Bend4", b: "R5" },
        yard7_6:     { a: "R4", b: "yard7Bend6" },
        yard7_7:     { a: "yard7Bend6", b: "yard7Bend7" },
        yard7_8:     { a: "yard7Bend7", b: "yard7Bend8" },
        yard7_9:     { a: "yard7Bend8", b: "yard7Bend9" },
        yard7_10:    { a: "yard7Bend9", b: "yard7Bend10", r: 190 },
        yard7_11:    { a: "yard7Bend10", b: "yard7Bend11" },
        yard7_12:    { a: "yard7Bend11", b: "R5" },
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
        { segment: "yard7_7", s: 25.4, dir: -1, vehicles: [{ id: "car14" }, { id: "car15" }, { id: "car16" }, { id: "car17" }] },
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
    palmira: (() => {
      // The east end of Palmira yard (Mendoza), on the San Martín's main line
      // SM-D, from OpenStreetMap as re-mapped in December 2026 (#243, #336):
      // no FA-era track plan or aerial photo was found. The slice runs from
      // 100 m west of the station to 2,450 m east (Tom, 2026-12-30, #336);
      // the two mains run on to 350 m west, so a through train stopped at
      // the station stands all on the map (Tom, 2027-01-01, #385). No switch
      // lies on them there: the loop and the west crossover are further west.
      // The main is two tracks: the north `main`, on the yard's side, and the
      // `southMain`, beside the platform, joined by two crossovers (P58 to
      // P62, and P70 to P71). North of them the North Yard, today's yard (the
      // 1985 caption's Playa Norte): tracks 2 to 14 ladder at their east end
      // into one lead, which joins Track 1 at P51 and the main at P57.
      // Tracks 1, 2 and 10 to 14 really run on west toward the depot; here
      // they end at a buffer where the map is cut, as do the depot lead and
      // spur, all but Track 2, which runs on off the map, as the main does,
      // for the crude trains that come and go by it (#381). Tracks 3 to 9
      // keep their west switches, on the west ladder. North of the lead, the
      // spurs' lead carries the east-end spurs, D1 and D2 (the repair siding, desvío 583,
      // its place invented) and E1 to E6. South of the mains, Track L1 runs
      // beside the south main from P10 to P13; the south lead runs on from it
      // to the stub fan F1 to F16, entered from the west, and to the loops L2
      // to L5, which join the south main again at P64. SM-26 (the Circuito
      // Rivadavia) leaves the south lead at P15 and SM-27 (to Tres Porteñas)
      // the main at P69; both are gone today (abandoned or razed in OSM) and
      // laid as open in the game's years until #245 dates them (Tom,
      // 2026-12-30, #336). Left out: the balloon loop and the four tracks
      // north of Track 14 (#336); a 21 m stub into the depot area at the west
      // cut; and two razed tracks, one from the turntable to the west ladder
      // (it leads into the depot, off the map) and a 41 m link from F1's end
      // to the fan's lead (put back, its switch would stand 7 m from P32,
      // and F1 works as a stub without it; retunable). Source and method:
      // docs/reference/palmira-yard.md.
      //
      // Track is laid from OSM's lines by tools/palmira_east.py, the way
      // Junín's is (its comment above says how). Three switches stood closer
      // than 25 m to their neighbours and were moved out (P57 by 10.4 m, P15
      // by 8 m, P34 by 0.7 m). OSM's north main east of the crossover comes
      // within 2.5 m of the south main; it is laid 4.5 m north of it there.
      // SM-26 runs along OSM's abandoned and then razed ways to the map's
      // edge south of the fan. East of SM-27, an invented crossover (P70,
      // P71) takes a train from the east off the south main onto the north
      // main, so into the South Yard at P68: with trains on the left (#335;
      // RITO art. 248), arrivals from the east run on the south main. Drawn
      // to FA practice like the crossover at P58 and P62; retunable, and
      // Tom's to overrule on #336. Switches are P1 to P71 from west to east;
      // yard tracks are numbered from the main-line side; the names are the
      // game's (implementation choices, retunable). A segment named
      // name_1, name_2... is one of the pieces of that track, numbered from
      // west to east.
      //
      // The South Yard, S1 to S4, is invented (Tom, 2026-12-30, #336): the
      // 1985 caption's Playa Sur, which received the trains from the east,
      // most likely stood on the strip of railway land north of the main from
      // about +1,500 m to SM-27 (docs/reference/palmira-yard.md, section 3).
      // It is drawn to FA practice by the tool: four tracks 5 m apart, S1
      // 10 m north of the main, each end a ladder of 1-in-6 turnouts 30 m
      // apart. Its west end leaves the lead at P55, short of the lead's own
      // junction with the main, so cuts move between the two yards off the
      // main; its east end joins the main at P68, 32 m short of SM-27's
      // junction. S1 is 552 m between its switches, S2 492 m, S3 and S4
      // about 432 m: the west ladder stands 22 m further west than the tool
      // put it, so S2 holds train 5503 (407 m) clear of its fouling points
      // at the 4.0 m clearance (#427).
      //
      // Tracks 1 and 3 and the lead from P27 to P51 are laid by hand over
      // the tool's output (#427). OSM, and so the tool, had Track 3 3.3–3.4 m
      // from Track 4, Track 1 closing from 4.5 to 3.8 m on Track 2 and to
      // 3.3 m on the lead, and the lead 3.7 m from D1: under or near FA's
      // 3.90 m vehicle (RITO art. 411; docs/reference/
      // fa-fouling-clearance.md). Track 3 now leaves P6 and P16 along the
      // same directions, on 138 m and 272 m curves, onto a straight 4.25 m
      // south of Track 4's, just over FA's usual 4.20 m (GVO 3064). Track 1
      // runs straight at y = −8.8 m, at least 4.25 m from Track 2, the lead
      // and the main, then curves onto its old line into P51. The lead runs
      // flatter from P27, between Track 1 and D1, into P51 as before.
      // Rerunning the tool would undo this, and put the South Yard's west
      // ladder back 22 m east (#437).
      //
      // The yard is turned 32.4° from east (a bearing of 122.4°) so the main
      // line lies along x; NORTH is true north on these axes. Coordinates are
      // metres from the south main abreast of the station building, which
      // stands 12 m south of it.
      const NORTH = { x: -0.536, y: -0.844 };  // unit vector: (−sin 32.4°, −cos 32.4°)
      const NODES = {
        mainWestEnd:        { x: -350.0, y: -3.81 },
        southMainWestEnd:   { x: -350.0, y: 0.71 },
        yard14End:          { x: -100.0, y: -205.82 },
        yard13End:          { x: -100.0, y: -200.51 },
        yard12End:          { x: -100.0, y: -195.29 },
        yard11End:          { x: -100.0, y: -144.42 },
        yard10End:          { x: -100.0, y: -119.27 },
        depotSpurEnd:       { x: -100.0, y: -105.83 },
        depotLeadEnd:       { x: -100.0, y: -72.03 },
        westLadderEnd:      { x: -100.0, y: -29.79 },
        yard2End:           { x: -100.0, y: -13.58 },
        yard1End:           { x: -100.0, y: -8.8 },
        yard1Bend1:         { x: 1233.48, y: -8.8 },
        yard1Bend2:         { x: 1245.48, y: -8.98 },
        yard1Bend3:         { x: 1279.31, y: -9.99 },
        yard1Bend4:         { x: 1290.98, y: -10.17 },
        westLadderBend1:    { x: -91.64, y: -31.86 },
        P1:                 { x: -87.82, y: -32.77 },
        yard4Bend1:         { x: -79.64, y: -34.43 },
        westLadderBend3:    { x: -74.64, y: -36.59 },
        depotSpurBend1:     { x: -66.15, y: -112.42 },
        P2:                 { x: -61.67, y: -41.13 },
        yard4Bend2:         { x: -60.59, y: -37.87 },
        westLadderBend5:    { x: -44.23, y: -47.77 },
        yard4Bend3:         { x: -43.35, y: -40.47 },
        yard5Bend1:         { x: -40.87, y: -47.0 },
        P3:                 { x: -27.09, y: -55.14 },
        depotSpurBend2:     { x: -20.75, y: -117.7 },
        westLadderBend7:    { x: -13.8, y: -61.65 },
        depotSpurBend3:     { x: -8.87, y: -118.17 },
        yard10Bend1:        { x: -7.23, y: -118.31 },
        P4:                 { x: -3.3, y: -118.31 },
        yard10Bend3:        { x: -2.77, y: -118.31 },
        yard6Bend1:         { x: -2.31, y: -65.46 },
        depotLeadBend1:     { x: -1.45, y: -103.13 },
        westLadderBend8:    { x: 3.37, y: -70.91 },
        depotLeadBend2:     { x: 7.93, y: -105.92 },
        P5:                 { x: 22.8, y: -74.93 },
        depotLeadBend3:     { x: 25.99, y: -110.98 },
        yard7Bend1:         { x: 26.18, y: -76.12 },
        yard4Bend4:         { x: 28.7, y: -49.19 },
        westLadderBend9:    { x: 30.22, y: -83.72 },
        P6:                 { x: 30.56, y: -49.43 },
        westLadderBend10:   { x: 30.75, y: -83.94 },
        yard4Bend6:         { x: 32.12, y: -49.62 },
        yard5Bend2:         { x: 33.76, y: -63.53 },
        P7:                 { x: 36.52, y: -86.24 },
        depotLeadBend4:     { x: 41.46, y: -114.87 },
        yard9Bend1:         { x: 42.27, y: -88.32 },
        yard6Bend3:         { x: 46.44, y: -81.83 },
        dockEnd:            { x: 47.38, y: 13.0 },
        yard3Bend1:         { x: 48.0, y: -50.6 },
        yard3Bend2:         { x: 460.19, y: -52.29 },
        depotLeadBend5:     { x: 51.28, y: -117.07 },
        yard8Bend1:         { x: 54.45, y: -91.54 },
        yard7Bend2:         { x: 57.98, y: -87.02 },
        yard4Bend7:         { x: 58.07, y: -52.81 },
        yard6Bend4:         { x: 59.88, y: -84.83 },
        yard8Bend2:         { x: 61.19, y: -93.0 },
        yard5Bend3:         { x: 65.84, y: -68.71 },
        yard10Bend4:        { x: 66.24, y: -118.83 },
        yard5Bend4:         { x: 67.0, y: -68.83 },
        P8:                 { x: 67.11, y: -118.84 },
        yard10Bend6:        { x: 68.57, y: -118.84 },
        yard9Bend2:         { x: 79.06, y: -100.94 },
        yard7Bend3:         { x: 79.09, y: -92.25 },
        yard6Bend5:         { x: 85.44, y: -88.78 },
        yard8Bend3:         { x: 85.46, y: -97.2 },
        yard8Bend4:         { x: 91.05, y: -97.93 },
        yard4Bend8:         { x: 93.38, y: -55.04 },
        P9:                 { x: 96.73, y: 5.52 },
        yard5Bend5:         { x: 97.12, y: -70.39 },
        yard7Bend4:         { x: 100.74, y: -94.8 },
        l1Bend1:            { x: 107.33, y: 4.48 },
        yard6Bend6:         { x: 111.32, y: -89.89 },
        l1Bend3:            { x: 111.85, y: 4.28 },
        yard9Bend3:         { x: 113.62, y: -109.7 },
        yard8Bend5:         { x: 119.61, y: -100.3 },
        l1Bend2:            { x: 120.48, y: 1.91 },
        yard7Bend5:         { x: 122.49, y: -95.63 },
        yard14Bend1:        { x: 126.06, y: -205.52 },
        l1Bend4:            { x: 126.46, y: 3.98 },
        yard8Bend6:         { x: 128.22, y: -100.6 },
        yard8Bend7:         { x: 140.3, y: -100.78 },
        southMainBend1:     { x: 143.98, y: 0.11 },
        P10:                { x: 144.36, y: 0.11 },
        yard9Bend4:         { x: 149.15, y: -112.65 },
        yard14Bend2:        { x: 153.33, y: -204.24 },
        yard14Bend3:        { x: 192.09, y: -200.65 },
        P11:                { x: 209.22, y: -199.84 },
        yard13Bend2:        { x: 306.39, y: -199.64 },
        yard13Bend3:        { x: 317.25, y: -199.42 },
        yard13Bend4:        { x: 333.18, y: -198.81 },
        yard5Bend6:         { x: 350.49, y: -70.78 },
        yard13Bend5:        { x: 356.0, y: -197.06 },
        yard5Bend7:         { x: 361.27, y: -70.6 },
        yard5Bend8:         { x: 366.03, y: -70.43 },
        yard13Bend6:        { x: 368.6, y: -195.61 },
        yard5Bend9:         { x: 386.23, y: -68.74 },
        P12:                { x: 389.99, y: -194.37 },
        P13:                { x: 398.5, y: 0.32 },
        P12P18Bend1:        { x: 399.46, y: -194.35 },
        P13P14Bend1:        { x: 413.36, y: 1.21 },
        P12P18Bend2:        { x: 420.49, y: -193.45 },
        l1Bend6:            { x: 421.2, y: 5.11 },
        l1Bend7:            { x: 426.56, y: 5.18 },
        yard4Bend9:         { x: 426.7, y: -56.4 },
        P13P14Bend2:        { x: 427.6, y: 2.93 },
        yard11Bend1:        { x: 433.95, y: -144.64 },
        P13P14Bend3:        { x: 435.58, y: 3.78 },
        P12P18Bend3:        { x: 441.31, y: -190.54 },
        yard5Bend10:        { x: 442.14, y: -61.29 },
        P12P18Bend4:        { x: 442.86, y: -190.24 },
        yard5Bend11:        { x: 447.28, y: -60.56 },
        l1Bend8:            { x: 451.1, y: 5.71 },
        yard4Bend10:        { x: 451.89, y: -55.45 },
        yard4Bend11:        { x: 461.32, y: -54.69 },
        P14:                { x: 464.67, y: 6.5 },
        P12P18Bend5:        { x: 465.96, y: -183.71 },
        P12P18Bend6:        { x: 468.36, y: -182.81 },
        yard11Bend2:        { x: 468.63, y: -142.64 },
        southLeadBend1:     { x: 477.11, y: 7.69 },
        yard6Bend7:         { x: 479.34, y: -89.42 },
        yard4Bend12:        { x: 483.12, y: -52.14 },
        yard6Bend8:         { x: 485.74, y: -89.34 },
        P12P18Bend7:        { x: 485.89, y: -175.63 },
        P15:                { x: 489.56, y: 8.83 },
        P12P18Bend8:        { x: 490.61, y: -173.52 },
        yard7Bend6:         { x: 496.02, y: -94.28 },
        southLeadBend3:     { x: 497.68, y: 9.34 },
        yard4Bend13:        { x: 499.99, y: -49.53 },
        sm26Bend1:          { x: 500.53, y: 10.24 },
        P16:                { x: 501.18, y: -49.35 },
        yard4Bend15:        { x: 502.17, y: -49.21 },
        yard8Bend8:         { x: 503.04, y: -98.8 },
        yard6Bend9:         { x: 508.98, y: -88.81 },
        yard11Bend3:        { x: 509.2, y: -137.94 },
        yard9Bend5:         { x: 510.68, y: -112.5 },
        yard10Bend7:        { x: 513.64, y: -116.74 },
        P12P18Bend9:        { x: 516.4, y: -159.79 },
        southLeadBend4:     { x: 516.98, y: 10.13 },
        southLeadBend5:     { x: 519.68, y: 10.25 },
        yard8Bend9:         { x: 520.68, y: -98.19 },
        sm26Bend2:          { x: 523.46, y: 13.16 },
        yard10Bend8:        { x: 524.32, y: -116.5 },
        yard8Bend10:        { x: 525.42, y: -97.88 },
        yard9Bend6:         { x: 526.69, y: -112.06 },
        yard7Bend7:         { x: 528.65, y: -92.39 },
        yard9Bend7:         { x: 531.73, y: -111.79 },
        yard10Bend9:        { x: 532.2, y: -116.18 },
        yard11Bend4:        { x: 534.21, y: -133.7 },
        yard11Bend5:        { x: 534.61, y: -133.61 },
        yard6Bend10:        { x: 534.84, y: -87.11 },
        sm26Bend3:          { x: 538.52, y: 14.37 },
        southLeadBend6:     { x: 541.42, y: 11.34 },
        yard7Bend8:         { x: 545.47, y: -90.48 },
        P17:                { x: 547.1, y: 11.54 },
        yard6Bend11:        { x: 547.82, y: -85.69 },
        yard8Bend11:        { x: 548.94, y: -95.43 },
        yard8Bend12:        { x: 550.76, y: -95.17 },
        f1Bend1:            { x: 550.86, y: 11.58 },
        sm26Bend4:          { x: 552.84, y: 15.18 },
        yard4Bend16:        { x: 554.69, y: -41.73 },
        yard10Bend10:       { x: 555.22, y: -114.19 },
        yard9Bend8:         { x: 557.6, y: -108.59 },
        yard11Bend6:        { x: 558.29, y: -127.12 },
        yard11Bend7:        { x: 560.55, y: -126.38 },
        yard6Bend12:        { x: 567.97, y: -82.79 },
        southLeadBend8:     { x: 568.79, y: 10.74 },
        yard9Bend9:         { x: 571.68, y: -105.84 },
        yard8Bend13:        { x: 575.42, y: -90.56 },
        yard10Bend11:       { x: 577.9, y: -109.84 },
        yard11Bend8:        { x: 579.19, y: -119.61 },
        yard7Bend9:         { x: 580.5, y: -84.4 },
        yard10Bend12:       { x: 582.97, y: -108.56 },
        yard4Bend17:        { x: 583.37, y: -39.04 },
        P12P18Bend10:       { x: 584.78, y: -117.06 },
        yard4Bend18:        { x: 585.63, y: -38.93 },
        P18:                { x: 586.96, y: -115.72 },
        yard8Bend14:        { x: 587.48, y: -87.78 },
        yard6Bend13:        { x: 588.63, y: -79.09 },
        yard5Bend12:        { x: 596.62, y: -38.02 },
        yard6Bend14:        { x: 597.44, y: -77.38 },
        sm26Bend5:          { x: 598.17, y: 16.66 },
        P19:                { x: 598.58, y: -37.73 },
        yard7Bend10:        { x: 599.19, y: -80.01 },
        P19P26Bend1:        { x: 600.58, y: -37.46 },
        yard8Bend15:        { x: 603.41, y: -83.64 },
        P18P20Bend1:        { x: 604.32, y: -105.34 },
        yard10Bend13:       { x: 604.69, y: -102.23 },
        southLeadBend9:     { x: 605.33, y: 7.29 },
        sm26Bend6:          { x: 607.88, y: 16.82 },
        yard10Bend14:       { x: 610.12, y: -100.42 },
        yard9Bend10:        { x: 611.19, y: -95.31 },
        yard8Bend16:        { x: 619.33, y: -79.03 },
        yard7Bend11:        { x: 620.33, y: -74.21 },
        P20:                { x: 621.82, y: -95.22 },
        yard9Bend11:        { x: 625.46, y: -90.43 },
        yard6Bend15:        { x: 626.87, y: -71.21 },
        southLeadBend10:    { x: 631.67, y: 5.96 },
        P20P22Bend1:        { x: 636.89, y: -86.93 },
        yard7Bend12:        { x: 644.78, y: -66.53 },
        P21:                { x: 646.15, y: -66.09 },
        yard8Bend17:        { x: 649.94, y: -68.35 },
        P22:                { x: 652.02, y: -78.77 },
        P21P23Bend1:        { x: 670.13, y: -58.68 },
        P22P24Bend1:        { x: 687.03, y: -59.7 },
        P23:                { x: 693.77, y: -50.35 },
        P22P24Bend2:        { x: 695.55, y: -54.88 },
        P23P24Bend1:        { x: 712.18, y: -43.09 },
        P22P24Bend3:        { x: 713.49, y: -44.33 },
        P24:                { x: 730.64, y: -35.95 },
        P24P25Bend1:        { x: 743.58, y: -30.51 },
        P19P26Bend2:        { x: 747.41, y: -18.45 },
        P19P26Bend3:        { x: 747.82, y: -18.4 },
        P25:                { x: 756.65, y: -25.44 },
        P25P27Bend1:        { x: 768.22, y: -22.06 },
        P25P27Bend2:        { x: 769.81, y: -21.67 },
        spurLeadBend1:      { x: 769.95, y: -22.32 },
        spurLeadBend2:      { x: 773.77, y: -21.8 },
        P19P26Bend4:        { x: 776.52, y: -14.73 },
        yard2Bend1:         { x: 793.86, y: -13.49 },
        P26:                { x: 795.07, y: -13.48 },
        spurLeadBend3:      { x: 795.15, y: -19.62 },
        P25P27Bend3:        { x: 795.46, y: -16.46 },
        P25P27Bend4:        { x: 795.92, y: -16.39 },
        spurLeadBend4:      { x: 796.43, y: -19.53 },
        leadBend1:          { x: 814.1, y: -13.26 },
        spurLeadBend5:      { x: 815.91, y: -18.89 },
        P25P27Bend5:        { x: 821.0, y: -13.54 },
        P25P27Bend6:        { x: 821.64, y: -13.49 },
        P27:                { x: 833.13, y: -13.06 },
        leadBend3:          { x: 840.26, y: -13.05 },
        sm26Bend7:          { x: 862.55, y: 16.86 },
        f1Bend2:            { x: 864.42, y: 11.68 },
        southLeadBend11:    { x: 878.75, y: 4.42 },
        P28:                { x: 880.66, y: 4.42 },
        f1Bend3:            { x: 883.19, y: 12.27 },
        sm26Bend8:          { x: 885.97, y: 17.78 },
        sm26Bend9:          { x: 891.07, y: 18.18 },
        f1Bend4:            { x: 893.39, y: 12.92 },
        P28P29Bend1:        { x: 894.54, y: 4.6 },
        P28P32Bend1:        { x: 902.61, y: 6.45 },
        P29:                { x: 908.42, y: 4.8 },
        l2Bend1:            { x: 909.62, y: 4.8 },
        f1Bend5:            { x: 912.84, y: 14.78 },
        sm26Bend10:         { x: 917.39, y: 21.42 },
        P28P32Bend2:        { x: 921.85, y: 9.97 },
        sm26Bend11:         { x: 922.77, y: 22.32 },
        P29P30Bend1:        { x: 928.42, y: 6.21 },
        f1End:              { x: 931.87, y: 17.23 },
        P28P32Bend3:        { x: 947.05, y: 15.71 },
        P30:                { x: 948.39, y: 8.28 },
        l3Bend1:            { x: 951.43, y: 8.47 },
        sm26Bend12:         { x: 955.78, y: 29.81 },
        sm26Bend13:         { x: 959.14, y: 30.78 },
        P31:                { x: 963.74, y: -18.79 },
        l3Bend2:            { x: 964.94, y: 9.22 },
        P30P33Bend1:        { x: 965.89, y: 10.19 },
        P32:                { x: 978.93, y: 24.43 },
        P31P40Bend1:        { x: 979.02, y: -19.71 },
        l3Bend3:            { x: 981.54, y: 9.69 },
        P33:                { x: 983.33, y: 12.62 },
        P31P40Bend2:        { x: 985.87, y: -20.55 },
        sm26Bend14:         { x: 988.89, y: 41.04 },
        P32P34Bend1:        { x: 991.01, y: 27.66 },
        sm26Bend15:         { x: 991.08, y: 41.93 },
        spurLeadBend7:      { x: 992.31, y: -18.74 },
        l4Bend1:            { x: 999.62, y: 14.04 },
        P33P35Bend1:        { x: 1000.51, y: 14.97 },
        P34:                { x: 1003.09, y: 30.86 },
        P32P41Bend1:        { x: 1004.66, y: 29.57 },
        P31P40Bend3:        { x: 1005.09, y: -23.75 },
        f12Bend1:           { x: 1015.6, y: 33.74 },
        P34P37Bend1:        { x: 1015.75, y: 34.23 },
        P35:                { x: 1017.69, y: 17.35 },
        P35P44Bend1:        { x: 1020.37, y: 17.68 },
        P36:                { x: 1020.88, y: -18.74 },
        sm26Bend16:         { x: 1023.59, y: 57.75 },
        P31P40Bend4:        { x: 1023.84, y: -28.98 },
        sm26Bend17:         { x: 1028.23, y: 60.42 },
        P37:                { x: 1028.42, y: 37.6 },
        l5Bend1:            { x: 1033.03, y: 18.76 },
        l4Bend2:            { x: 1035.17, y: 15.61 },
        P32P41Bend2:        { x: 1035.88, y: 33.6 },
        P31P40Bend5:        { x: 1036.01, y: -33.23 },
        e2Bend1:            { x: 1041.21, y: -20.13 },
        spurLeadBend9:      { x: 1044.23, y: -18.89 },
        P32P41Bend3:        { x: 1044.55, y: 34.84 },
        P37P38Bend1:        { x: 1047.69, y: 43.9 },
        l4Bend3:            { x: 1048.31, y: 15.9 },
        e2Bend2:            { x: 1055.2, y: -22.02 },
        sm26Bend18:         { x: 1059.8, y: 81.3 },
        l5Bend2:            { x: 1061.77, y: 20.25 },
        f12Bend2:           { x: 1061.85, y: 42.76 },
        P35P44Bend2:        { x: 1065.43, y: 23.05 },
        P38:                { x: 1066.64, y: 51.17 },
        P39:                { x: 1067.58, y: -18.95 },
        P31P40Bend6:        { x: 1068.74, y: -47.22 },
        spurLeadBend11:     { x: 1069.62, y: -18.92 },
        P40:                { x: 1073.52, y: -49.74 },
        e2Bend3:            { x: 1076.86, y: -26.38 },
        l5Bend3:            { x: 1077.26, y: 20.65 },
        e2Bend4:            { x: 1077.34, y: -26.51 },
        e3Bend1:            { x: 1077.72, y: -52.1 },
        f12Bend3:           { x: 1080.78, y: 47.1 },
        sm26Bend19:         { x: 1084.03, y: 99.63 },
        f14Bend1:           { x: 1084.96, y: 57.05 },
        P38P42Bend1:        { x: 1084.99, y: 58.43 },
        e1Bend1:            { x: 1085.78, y: -19.92 },
        P40P43Bend1:        { x: 1090.55, y: -61.33 },
        P35P44Bend3:        { x: 1092.95, y: 25.05 },
        e1Bend2:            { x: 1093.96, y: -20.84 },
        e2Bend5:            { x: 1097.39, y: -33.15 },
        P32P41Bend4:        { x: 1100.92, y: 43.79 },
        P41:                { x: 1101.51, y: 43.89 },
        P42:                { x: 1103.26, y: 65.89 },
        sm26Bend20:         { x: 1103.36, y: 116.85 },
        f16Bend1:           { x: 1105.09, y: 66.62 },
        f14Bend2:           { x: 1106.6, y: 62.82 },
        P43:                { x: 1106.75, y: -74.22 },
        sm26Bend21:         { x: 1107.28, y: 120.96 },
        f14Bend3:           { x: 1107.42, y: 63.04 },
        f15Bend1:           { x: 1114.71, y: 70.09 },
        e1Bend3:            { x: 1115.21, y: -24.81 },
        e2Bend6:            { x: 1116.75, y: -41.63 },
        sm26Bend22:         { x: 1117.12, y: 131.77 },
        e2Bend7:            { x: 1117.85, y: -42.16 },
        P43P45Bend1:        { x: 1119.55, y: -84.17 },
        f15Bend2:           { x: 1120.1, y: 71.87 },
        sm26Bend23:         { x: 1120.31, y: 135.45 },
        e4Bend1:            { x: 1120.36, y: -83.43 },
        P41P46Bend1:        { x: 1120.72, y: 46.86 },
        P35P44Bend4:        { x: 1121.71, y: 25.81 },
        f5Bend1:            { x: 1121.96, y: 45.36 },
        P44:                { x: 1125.28, y: 25.87 },
        f3Bend1:            { x: 1127.27, y: 25.88 },
        P45:                { x: 1132.34, y: -94.14 },
        e6Bend1:            { x: 1134.15, y: -95.5 },
        f15Bend3:           { x: 1134.45, y: 76.23 },
        e4Bend2:            { x: 1134.89, y: -92.16 },
        sm26Bend24:         { x: 1134.96, y: 154.85 },
        e1Bend4:            { x: 1135.65, y: -31.84 },
        e2Bend8:            { x: 1136.67, y: -52.06 },
        spurLeadBend12:     { x: 1138.91, y: -17.77 },
        e4Bend3:            { x: 1139.93, y: -95.12 },
        P46:                { x: 1139.94, y: 49.74 },
        sm26Bend25:         { x: 1140.09, y: 162.69 },
        e5Bend1:            { x: 1140.42, y: -99.79 },
        P47:                { x: 1140.82, y: -17.74 },
        f5Bend2:            { x: 1141.93, y: 45.15 },
        d1Bend1:            { x: 1142.68, y: -17.74 },
        f5Bend3:            { x: 1143.48, y: 45.14 },
        e5Bend2:            { x: 1143.84, y: -101.98 },
        f16Bend2:           { x: 1145.39, y: 82.4 },
        f4Bend1:            { x: 1147.55, y: 27.35 },
        f15Bend4:           { x: 1151.81, y: 81.02 },
        d2Bend1:            { x: 1152.05, y: -18.18 },
        sm26End:            { x: 1152.43, y: 183.7 },
        f15Bend5:           { x: 1154.03, y: 81.63 },
        e1Bend5:            { x: 1154.82, y: -40.06 },
        e5Bend3:            { x: 1155.78, y: -109.26 },
        P46P48Bend1:        { x: 1161.29, y: 52.85 },
        f6Bend1:            { x: 1169.5, y: 51.72 },
        e6Bend2:            { x: 1171.82, y: -123.42 },
        d2Bend2:            { x: 1174.84, y: -21.21 },
        f16Bend3:           { x: 1176.1, y: 92.56 },
        d2Bend3:            { x: 1176.54, y: -21.52 },
        e1Bend6:            { x: 1177.64, y: -51.04 },
        e6Bend3:            { x: 1180.88, y: -129.87 },
        P48:                { x: 1182.68, y: 55.7 },
        e1Bend7:            { x: 1184.29, y: -54.6 },
        e1Bend8:            { x: 1193.24, y: -59.6 },
        e6Bend4:            { x: 1197.54, y: -141.29 },
        d2Bend4:            { x: 1200.64, y: -27.04 },
        P48P49Bend1:        { x: 1201.78, y: 57.77 },
        f7Bend1:            { x: 1208.63, y: 57.06 },
        leadBend4:          { x: 1227.65, y: -13.52 },
        e6Bend5:            { x: 1215.99, y: -152.97 },
        P49:                { x: 1220.9, y: 59.67 },
        d2Bend5:            { x: 1224.08, y: -34.87 },
        d2Bend6:            { x: 1225.9, y: -35.59 },
        f4Bend2:            { x: 1226.44, y: 37.29 },
        leadBend5:          { x: 1246.34, y: -12.96 },
        f8Bend1:            { x: 1236.38, y: 60.64 },
        P49P50Bend1:        { x: 1243.26, y: 61.95 },
        d2Bend7:            { x: 1251.64, y: -48.06 },
        f8Bend2:            { x: 1260.1, y: 61.14 },
        e6End:              { x: 1262.05, y: -179.83 },
        f4Bend3:            { x: 1264.49, y: 39.64 },
        P50:                { x: 1265.61, y: 64.28 },
        f8Bend3:            { x: 1270.45, y: 61.19 },
        f9Bend1:            { x: 1284.66, y: 65.36 },
        leadBend6:          { x: 1285.9, y: -10.53 },
        P50P52Bend1:        { x: 1289.15, y: 66.77 },
        P51:                { x: 1297.59, y: -10.18 },
        leadBend8:          { x: 1298.91, y: -10.18 },
        f9Bend2:            { x: 1310.47, y: 65.54 },
        P52:                { x: 1312.66, y: 69.56 },
        f9Bend3:            { x: 1315.05, y: 65.53 },
        f11Bend1:           { x: 1316.49, y: 70.1 },
        f10Bend1:           { x: 1327.73, y: 70.53 },
        e5End:              { x: 1341.88, y: -216.81 },
        l5Bend4:            { x: 1342.11, y: 20.64 },
        P53:                { x: 1342.68, y: 20.64 },
        f2Bend1:            { x: 1343.24, y: 20.64 },
        f10Bend2:           { x: 1345.05, y: 70.48 },
        f10Bend3:           { x: 1346.6, y: 70.47 },
        leadBend9:          { x: 1368.75, y: -9.75 },
        l5Bend6:            { x: 1369.89, y: 18.79 },
        l4Bend4:            { x: 1375.76, y: 15.98 },
        e4End:              { x: 1379.22, y: -232.71 },
        l4Bend5:            { x: 1381.26, y: 15.93 },
        l4Bend6:            { x: 1388.67, y: 15.8 },
        e1End:              { x: 1395.15, y: -176.79 },
        e3End:              { x: 1396.51, y: -236.76 },
        P54:                { x: 1396.99, y: 15.18 },
        e2End:              { x: 1401.41, y: -203.57 },
        f3End:              { x: 1406.4, y: 25.1 },
        f2End:              { x: 1406.59, y: 20.26 },
        d2End:              { x: 1421.2, y: -146.64 },
        l5Bend8:            { x: 1422.78, y: 11.73 },
        d1End:              { x: 1431.18, y: -18.64 },
        leadBend10:         { x: 1437.67, y: -9.34 },
        P55:                { x: 1440, y: -9.31 },
        leadBend12:         { x: 1442.17, y: -9.26 },
        f11End:             { x: 1444.79, y: 89.79 },
        f10End:             { x: 1444.86, y: 69.68 },
        f9End:              { x: 1444.89, y: 64.43 },
        f8End:              { x: 1444.9, y: 58.91 },
        f16End:             { x: 1444.9, y: 165.63 },
        f7End:              { x: 1444.93, y: 53.32 },
        f6End:              { x: 1444.94, y: 48.61 },
        f5End:              { x: 1444.96, y: 43.58 },
        f4End:              { x: 1444.98, y: 39.3 },
        f15End:             { x: 1445.43, y: 159.7 },
        l3Bend4:            { x: 1446.64, y: 9.86 },
        f13End:             { x: 1446.84, y: 149.42 },
        f14End:             { x: 1446.88, y: 154.51 },
        f12End:             { x: 1447.89, y: 143.72 },
        P56:                { x: 1448.68, y: 9.85 },
        l3Bend6:            { x: 1449.67, y: 9.84 },
        leadBend13:         { x: 1450.35, y: -9.02 },
        syApproachBend1:    { x: 1463.45, y: -10.34 },
        l3Bend7:            { x: 1480.17, y: 9.37 },
        syApproachBend2:    { x: 1484.25, y: -12.54 },
        leadBend14:         { x: 1486.83, y: -5.64 },
        mainBend1:          { x: 1497.7, y: -4.66 },
        P57:                { x: 1498.98, y: -4.65 },
        mainBend3:          { x: 1511.48, y: -4.46 },
        syApproachBend3:    { x: 1515.84, y: -14.21 },
        l3Bend8:            { x: 1516.19, y: 6.63 },
        l3Bend9:            { x: 1519.61, y: 6.16 },
        P58:                { x: 1523.97, y: -4.25 },
        mainBend5:          { x: 1525.43, y: -4.24 },
        l2Bend2:            { x: 1535.14, y: 5.02 },
        crossoverBend1:     { x: 1535.89, y: -3.76 },
        P59:                { x: 1536.0, y: 5.01 },
        l2Bend4:            { x: 1538.36, y: 4.99 },
        P60:                { x: 1518.0, y: -14.21 },
        P60P61Bend1:        { x: 1533.01, y: -15.16 },
        l2Bend5:            { x: 1557.11, y: 4.68 },
        crossoverBend2:     { x: 1560.75, y: -1.97 },
        crossoverBend3:     { x: 1562.11, y: -1.87 },
        P61:                { x: 1548.0, y: -16.62 },
        s2Bend1:            { x: 1550.23, y: -16.76 },
        l2Bend6:            { x: 1573.83, y: 3.94 },
        crossoverBend4:     { x: 1584.51, y: -0.15 },
        P61P63Bend1:        { x: 1563.04, y: -18.76 },
        P62:                { x: 1598.89, y: 0.41 },
        P63:                { x: 1578.0, y: -21.62 },
        s2Bend2:            { x: 1584.45, y: -18.72 },
        southMainBend5:     { x: 1614.15, y: 0.42 },
        l2Bend7:            { x: 1615.49, y: 0.92 },
        s4Bend1:            { x: 1599.02, y: -25.13 },
        s3Bend1:            { x: 1599.78, y: -23.68 },
        s2Bend3:            { x: 1601.57, y: -19.21 },
        P64:                { x: 1629.4, y: 0.42 },
        s3Bend2:            { x: 1619.57, y: -24.13 },
        s3Bend3:            { x: 1626.43, y: -24.21 },
        s4Bend2:            { x: 1648.34, y: -29.21 },
        s4Bend3:            { x: 1939.66, y: -29.21 },
        s3Bend4:            { x: 1961.57, y: -24.21 },
        s3Bend5:            { x: 1968.43, y: -24.13 },
        s3Bend6:            { x: 1988.22, y: -23.68 },
        s4Bend4:            { x: 1988.98, y: -25.13 },
        s2Bend4:            { x: 1991.57, y: -19.21 },
        s2Bend5:            { x: 1998.43, y: -19.13 },
        P65:                { x: 2010, y: -21.62 },
        s2Bend6:            { x: 2018.22, y: -18.68 },
        s1Bend1:            { x: 2019.99, y: -14.21 },
        P65P66Bend1:        { x: 2025.0, y: -19.12 },
        s1Bend2:            { x: 2030.01, y: -14.04 },
        P66:                { x: 2040, y: -16.62 },
        s1Bend3:            { x: 2051.85, y: -13.31 },
        P66P67Bend1:        { x: 2054.99, y: -14.07 },
        P67:                { x: 2070, y: -11.62 },
        P67P68Bend1:        { x: 2072.59, y: -11.24 },
        P67P68Bend2:        { x: 2094.48, y: -8.2 },
        P67P68Bend3:        { x: 2105.49, y: -6.46 },
        P67P68Bend4:        { x: 2117.28, y: -4.37 },
        P68:                { x: 2130, y: -3.24 },
        mainBend7:          { x: 2146.11, y: -3.22 },
        P69:                { x: 2162.22, y: -3.19 },
        sm27Bend1:          { x: 2188.24, y: -4.94 },
        mainBend9:          { x: 2188.61, y: -3.15 },
        P70:                { x: 2215, y: -3.1 },
        eastCrossoverBend1: { x: 2228.97, y: -2.57 },
        eastCrossoverBend2: { x: 2276.03, y: 0.98 },
        P71:                { x: 2290, y: 1.52 },
        sm27Bend2:          { x: 2380.12, y: -31.14 },
        sm27Bend3:          { x: 2404.48, y: -35.5 },
        sm27End:            { x: 2450.0, y: -45.59 },
        mainEastEnd:        { x: 2450.0, y: -2.71 },
        southMainEastEnd:   { x: 2450.0, y: 1.79 },
      };
      const SEGMENTS = {
        southMain_1:     { a: "southMainWestEnd", b: "southMainBend1" },
        main_1:          { a: "mainWestEnd", b: "mainBend1" },
        southMain_2:     { a: "southMainBend1", b: "P10", r: 190 },
        main_2:          { a: "mainBend1", b: "P57", r: 190 },
        southMain_3:     { a: "P10", b: "P13" },
        main_3:          { a: "P57", b: "mainBend3", r: 679.5 },
        southMain_4:     { a: "P13", b: "P62" },
        main_4:          { a: "mainBend3", b: "P58", r: -811.0 },
        southMain_5:     { a: "P62", b: "southMainBend5", r: -12237.8 },
        main_5:          { a: "P58", b: "mainBend5", r: -190 },
        southMain_6:     { a: "southMainBend5", b: "P64", r: 11384.7 },
        main_6:          { a: "mainBend5", b: "P68" },
        southMain_7:     { a: "P64", b: "P71" },
        main_7:          { a: "P68", b: "mainBend7" },
        southMain_8:     { a: "P71", b: "southMainEastEnd" },
        main_8:          { a: "mainBend7", b: "P69" },
        main_9:          { a: "P69", b: "mainBend9" },
        main_10:         { a: "mainBend9", b: "P70" },
        main_11:         { a: "P70", b: "mainEastEnd" },
        yard1_1:         { a: "yard1End", b: "yard1Bend1" },
        yard1_2:         { a: "yard1Bend1", b: "yard1Bend2", r: -400 },
        yard1_3:         { a: "yard1Bend2", b: "yard1Bend3" },
        yard1_4:         { a: "yard1Bend3", b: "yard1Bend4", r: 400 },
        yard1_5:         { a: "yard1Bend4", b: "P51" },
        yard12:          { a: "yard12End", b: "P12" },
        westLadder_1:    { a: "westLadderEnd", b: "westLadderBend1" },
        yard10_1:        { a: "yard10End", b: "yard10Bend1" },
        depotSpur_1:     { a: "depotSpurEnd", b: "depotSpurBend1" },
        depotLead_1:     { a: "depotLeadEnd", b: "depotLeadBend1" },
        yard11_1:        { a: "yard11End", b: "yard11Bend1" },
        yard2_1:         { a: "yard2End", b: "yard2Bend1" },
        yard13_1:        { a: "yard13End", b: "P11" },
        yard14_1:        { a: "yard14End", b: "yard14Bend1" },
        westLadder_2:    { a: "westLadderBend1", b: "P1", r: 190 },
        yard10_2:        { a: "yard10Bend1", b: "P4", r: -190 },
        depotSpur_2:     { a: "depotSpurBend1", b: "depotSpurBend2", r: 300.0 },
        depotLead_2:     { a: "depotLeadBend1", b: "depotLeadBend2", r: 300.0 },
        yard11_2:        { a: "yard11Bend1", b: "yard11Bend2", r: 300.0 },
        yard2_2:         { a: "yard2Bend1", b: "P26", r: 190 },
        yard13_2:        { a: "P11", b: "yard13Bend2" },
        yard14_2:        { a: "yard14Bend1", b: "yard14Bend2", r: 300.0 },
        westLadder_3:    { a: "P1", b: "westLadderBend3", r: -115.2 },
        yard10_3:        { a: "P4", b: "yard10Bend3", r: 190 },
        depotSpur_3:     { a: "depotSpurBend2", b: "depotSpurBend3" },
        depotLead_3:     { a: "depotLeadBend2", b: "depotLeadBend3" },
        yard11_3:        { a: "yard11Bend2", b: "yard11Bend3" },
        yard13_3:        { a: "yard13Bend2", b: "yard13Bend3", r: 300.0 },
        yard14_3:        { a: "yard14Bend2", b: "yard14Bend3" },
        westLadder_4:    { a: "westLadderBend3", b: "P2", r: 1390.3 },
        yard10_4:        { a: "yard10Bend3", b: "yard10Bend4" },
        depotSpur_4:     { a: "depotSpurBend3", b: "P4", r: 190 },
        depotLead_4:     { a: "depotLeadBend3", b: "depotLeadBend4", r: 300.0 },
        yard11_4:        { a: "yard11Bend3", b: "yard11Bend4", r: 241.6 },
        yard13_4:        { a: "yard13Bend3", b: "yard13Bend4" },
        yard14_4:        { a: "yard14Bend3", b: "P11", r: -190 },
        westLadder_5:    { a: "P2", b: "westLadderBend5", r: -292.4 },
        yard10_5:        { a: "yard10Bend4", b: "P8", r: 190 },
        depotLead_5:     { a: "depotLeadBend4", b: "depotLeadBend5" },
        yard11_5:        { a: "yard11Bend4", b: "yard11Bend5" },
        yard13_5:        { a: "yard13Bend4", b: "yard13Bend5", r: 300.0 },
        westLadder_6:    { a: "westLadderBend5", b: "P3", r: -885.9 },
        yard10_6:        { a: "P8", b: "yard10Bend6", r: 190 },
        depotLead_6:     { a: "depotLeadBend5", b: "P8", r: 73.6 },
        yard11_6:        { a: "yard11Bend5", b: "yard11Bend6", r: 261.7 },
        yard13_6:        { a: "yard13Bend5", b: "yard13Bend6" },
        westLadder_7:    { a: "P3", b: "westLadderBend7", r: -190 },
        yard10_7:        { a: "yard10Bend6", b: "yard10Bend7" },
        yard11_7:        { a: "yard11Bend6", b: "yard11Bend7" },
        yard13_7:        { a: "yard13Bend6", b: "P12", r: -190 },
        westLadder_8:    { a: "westLadderBend7", b: "westLadderBend8" },
        yard10_8:        { a: "yard10Bend7", b: "yard10Bend8", r: 300.0 },
        yard11_8:        { a: "yard11Bend7", b: "yard11Bend8", r: 289.9 },
        westLadder_9:    { a: "westLadderBend8", b: "westLadderBend9", r: 300.0 },
        yard10_9:        { a: "yard10Bend8", b: "yard10Bend9" },
        yard11_9:        { a: "yard11Bend8", b: "P18", r: 53.7 },
        westLadder_10:   { a: "westLadderBend9", b: "westLadderBend10" },
        yard10_10:       { a: "yard10Bend9", b: "yard10Bend10", r: 250.4 },
        westLadder_11:   { a: "westLadderBend10", b: "P7", r: 190 },
        yard10_11:       { a: "yard10Bend10", b: "yard10Bend11", r: 203.6 },
        yard10_12:       { a: "yard10Bend11", b: "yard10Bend12" },
        yard10_13:       { a: "yard10Bend12", b: "yard10Bend13", r: 300.0 },
        yard10_14:       { a: "yard10Bend13", b: "yard10Bend14" },
        yard10_15:       { a: "yard10Bend14", b: "P20", r: 66.2 },
        yard4_1:         { a: "P1", b: "yard4Bend1", r: 190 },
        yard4_2:         { a: "yard4Bend1", b: "yard4Bend2" },
        yard4_3:         { a: "yard4Bend2", b: "yard4Bend3", r: 300.0 },
        yard4_4:         { a: "yard4Bend3", b: "yard4Bend4" },
        yard4_5:         { a: "yard4Bend4", b: "P6", r: -190 },
        yard4_6:         { a: "P6", b: "yard4Bend6", r: 190 },
        yard4_7:         { a: "yard4Bend6", b: "yard4Bend7" },
        yard4_8:         { a: "yard4Bend7", b: "yard4Bend8", r: 300.0 },
        yard4_9:         { a: "yard4Bend8", b: "yard4Bend9" },
        yard4_10:        { a: "yard4Bend9", b: "yard4Bend10", r: 300.0 },
        yard4_11:        { a: "yard4Bend10", b: "yard4Bend11" },
        yard4_12:        { a: "yard4Bend11", b: "yard4Bend12", r: 300.0 },
        yard4_13:        { a: "yard4Bend12", b: "yard4Bend13" },
        yard4_14:        { a: "yard4Bend13", b: "P16", r: -190 },
        yard4_15:        { a: "P16", b: "yard4Bend15", r: -190 },
        yard4_16:        { a: "yard4Bend15", b: "yard4Bend16" },
        yard4_17:        { a: "yard4Bend16", b: "yard4Bend17", r: -300.0 },
        yard4_18:        { a: "yard4Bend17", b: "yard4Bend18" },
        yard4_19:        { a: "yard4Bend18", b: "P19", r: 138.5 },
        yard5_1:         { a: "P2", b: "yard5Bend1", r: 190 },
        yard5_2:         { a: "yard5Bend1", b: "yard5Bend2" },
        yard5_3:         { a: "yard5Bend2", b: "yard5Bend3", r: 280.4 },
        yard5_4:         { a: "yard5Bend3", b: "yard5Bend4" },
        yard5_5:         { a: "yard5Bend4", b: "yard5Bend5", r: 300.0 },
        yard5_6:         { a: "yard5Bend5", b: "yard5Bend6" },
        yard5_7:         { a: "yard5Bend6", b: "yard5Bend7", r: 300.0 },
        yard5_8:         { a: "yard5Bend7", b: "yard5Bend8" },
        yard5_9:         { a: "yard5Bend8", b: "yard5Bend9", r: 206.8 },
        yard5_10:        { a: "yard5Bend9", b: "yard5Bend10" },
        yard5_11:        { a: "yard5Bend10", b: "yard5Bend11", r: 300.0 },
        yard5_12:        { a: "yard5Bend11", b: "yard5Bend12" },
        yard5_13:        { a: "yard5Bend12", b: "P19", r: -190 },
        yard6_1:         { a: "P3", b: "yard6Bend1", r: 603.1 },
        yard6_2:         { a: "yard6Bend1", b: "P5", r: 1154.9 },
        yard6_3:         { a: "P5", b: "yard6Bend3", r: 190 },
        yard6_4:         { a: "yard6Bend3", b: "yard6Bend4" },
        yard6_5:         { a: "yard6Bend4", b: "yard6Bend5", r: 196.3 },
        yard6_6:         { a: "yard6Bend5", b: "yard6Bend6", r: 292.0 },
        yard6_7:         { a: "yard6Bend6", b: "yard6Bend7" },
        yard6_8:         { a: "yard6Bend7", b: "yard6Bend8", r: 300.0 },
        yard6_9:         { a: "yard6Bend8", b: "yard6Bend9" },
        yard6_10:        { a: "yard6Bend9", b: "yard6Bend10", r: 300.0 },
        yard6_11:        { a: "yard6Bend10", b: "yard6Bend11" },
        yard6_12:        { a: "yard6Bend11", b: "yard6Bend12", r: 300.0 },
        yard6_13:        { a: "yard6Bend12", b: "yard6Bend13" },
        yard6_14:        { a: "yard6Bend13", b: "yard6Bend14", r: 300.0 },
        yard6_15:        { a: "yard6Bend14", b: "yard6Bend15" },
        yard6_16:        { a: "yard6Bend15", b: "P21", r: 190 },
        yard7_1:         { a: "P5", b: "yard7Bend1", r: 190 },
        yard7_2:         { a: "yard7Bend1", b: "yard7Bend2" },
        yard7_3:         { a: "yard7Bend2", b: "yard7Bend3", r: 124.8 },
        yard7_4:         { a: "yard7Bend3", b: "yard7Bend4", r: 285.7 },
        yard7_5:         { a: "yard7Bend4", b: "yard7Bend5", r: 262.4 },
        yard7_6:         { a: "yard7Bend5", b: "yard7Bend6" },
        yard7_7:         { a: "yard7Bend6", b: "yard7Bend7", r: 300.0 },
        yard7_8:         { a: "yard7Bend7", b: "yard7Bend8" },
        yard7_9:         { a: "yard7Bend8", b: "yard7Bend9", r: 300.0 },
        yard7_10:        { a: "yard7Bend9", b: "yard7Bend10" },
        yard7_11:        { a: "yard7Bend10", b: "yard7Bend11", r: 300.0 },
        yard7_12:        { a: "yard7Bend11", b: "yard7Bend12" },
        yard7_13:        { a: "yard7Bend12", b: "P21", r: 190 },
        yard3_1:         { a: "P6", b: "yard3Bend1", r: 138.4 },
        yard3_2:         { a: "yard3Bend1", b: "yard3Bend2" },
        yard3_3:         { a: "yard3Bend2", b: "P16", r: 272.0 },
        yard8_1:         { a: "P7", b: "yard8Bend1", r: 124.7 },
        yard9_1:         { a: "P7", b: "yard9Bend1", r: 190 },
        yard8_2:         { a: "yard8Bend1", b: "yard8Bend2" },
        yard9_2:         { a: "yard9Bend1", b: "yard9Bend2" },
        yard8_3:         { a: "yard8Bend2", b: "yard8Bend3", r: 300.0 },
        yard9_3:         { a: "yard9Bend2", b: "yard9Bend3", r: 216.9 },
        yard8_4:         { a: "yard8Bend3", b: "yard8Bend4" },
        yard9_4:         { a: "yard9Bend3", b: "yard9Bend4", r: 214.6 },
        yard8_5:         { a: "yard8Bend4", b: "yard8Bend5", r: 300.0 },
        yard9_5:         { a: "yard9Bend4", b: "yard9Bend5" },
        yard8_6:         { a: "yard8Bend5", b: "yard8Bend6" },
        yard9_6:         { a: "yard9Bend5", b: "yard9Bend6", r: 300.0 },
        yard8_7:         { a: "yard8Bend6", b: "yard8Bend7", r: 300.0 },
        yard9_7:         { a: "yard9Bend6", b: "yard9Bend7" },
        yard8_8:         { a: "yard8Bend7", b: "yard8Bend8" },
        yard9_8:         { a: "yard9Bend7", b: "yard9Bend8", r: 188.1 },
        yard8_9:         { a: "yard8Bend8", b: "yard8Bend9", r: 300.0 },
        yard9_9:         { a: "yard9Bend8", b: "yard9Bend9" },
        yard8_10:        { a: "yard8Bend9", b: "yard8Bend10" },
        yard9_10:        { a: "yard9Bend9", b: "yard9Bend10", r: 300.0 },
        yard8_11:        { a: "yard8Bend10", b: "yard8Bend11", r: 300.0 },
        yard9_11:        { a: "yard9Bend10", b: "yard9Bend11" },
        yard8_12:        { a: "yard8Bend11", b: "yard8Bend12" },
        yard9_12:        { a: "yard9Bend11", b: "P22", r: 171.0 },
        yard8_13:        { a: "yard8Bend12", b: "yard8Bend13", r: 300.0 },
        yard8_14:        { a: "yard8Bend13", b: "yard8Bend14" },
        yard8_15:        { a: "yard8Bend14", b: "yard8Bend15", r: 300.0 },
        yard8_16:        { a: "yard8Bend15", b: "yard8Bend16" },
        yard8_17:        { a: "yard8Bend16", b: "yard8Bend17", r: 300.0 },
        yard8_18:        { a: "yard8Bend17", b: "P23" },
        dock:            { a: "dockEnd", b: "P9" },
        l1_1:            { a: "P9", b: "l1Bend1", r: 101.0 },
        l1_2:            { a: "P9", b: "l1Bend2", r: -32061.8 },
        l1_3:            { a: "l1Bend1", b: "l1Bend3" },
        l1_4:            { a: "l1Bend3", b: "l1Bend4", r: 300.0 },
        l1_5:            { a: "l1Bend2", b: "P10", r: 157.8 },
        l1_6:            { a: "l1Bend4", b: "l1Bend6" },
        l1_7:            { a: "l1Bend6", b: "l1Bend7", r: 300.0 },
        l1_8:            { a: "l1Bend7", b: "l1Bend8" },
        l1_9:            { a: "l1Bend8", b: "P14", r: 190 },
        P12P18_1:        { a: "P12", b: "P12P18Bend1" },
        P12P18_2:        { a: "P12P18Bend1", b: "P12P18Bend2", r: 256.2 },
        P12P18_3:        { a: "P12P18Bend2", b: "P12P18Bend3", r: 191.1 },
        P12P18_4:        { a: "P12P18Bend3", b: "P12P18Bend4" },
        P12P18_5:        { a: "P12P18Bend4", b: "P12P18Bend5", r: 147.1 },
        P12P18_6:        { a: "P12P18Bend5", b: "P12P18Bend6" },
        P12P18_7:        { a: "P12P18Bend6", b: "P12P18Bend7", r: 300.0 },
        P12P18_8:        { a: "P12P18Bend7", b: "P12P18Bend8" },
        P12P18_9:        { a: "P12P18Bend8", b: "P12P18Bend9", r: 211.8 },
        P12P18_10:       { a: "P12P18Bend9", b: "P12P18Bend10" },
        P12P18_11:       { a: "P12P18Bend10", b: "P18", r: -190 },
        P13P14_1:        { a: "P13", b: "P13P14Bend1", r: 124.7 },
        P13P14_2:        { a: "P13P14Bend1", b: "P13P14Bend2" },
        P13P14_3:        { a: "P13P14Bend2", b: "P13P14Bend3", r: -300.0 },
        P13P14_4:        { a: "P13P14Bend3", b: "P14" },
        southLead_1:     { a: "P14", b: "southLeadBend1", r: 2491.0 },
        southLead_2:     { a: "southLeadBend1", b: "P15", r: -869.1 },
        southLead_3:     { a: "P15", b: "southLeadBend3", r: -190 },
        southLead_4:     { a: "southLeadBend3", b: "southLeadBend4" },
        southLead_5:     { a: "southLeadBend4", b: "southLeadBend5", r: 300.0 },
        southLead_6:     { a: "southLeadBend5", b: "southLeadBend6" },
        southLead_7:     { a: "southLeadBend6", b: "P17", r: -190 },
        southLead_8:     { a: "P17", b: "southLeadBend8", r: -190 },
        southLead_9:     { a: "southLeadBend8", b: "southLeadBend9" },
        southLead_10:    { a: "southLeadBend9", b: "southLeadBend10", r: 300.0 },
        southLead_11:    { a: "southLeadBend10", b: "southLeadBend11" },
        southLead_12:    { a: "southLeadBend11", b: "P28", r: 190 },
        sm26_1:          { a: "P15", b: "sm26Bend1", r: 124.7 },
        sm26_2:          { a: "sm26Bend1", b: "sm26Bend2", r: -250.4 },
        sm26_3:          { a: "sm26Bend2", b: "sm26Bend3" },
        sm26_4:          { a: "sm26Bend3", b: "sm26Bend4", r: -300.0 },
        sm26_5:          { a: "sm26Bend4", b: "sm26Bend5" },
        sm26_6:          { a: "sm26Bend5", b: "sm26Bend6", r: -300.0 },
        sm26_7:          { a: "sm26Bend6", b: "sm26Bend7" },
        sm26_8:          { a: "sm26Bend7", b: "sm26Bend8", r: 300.0 },
        sm26_9:          { a: "sm26Bend8", b: "sm26Bend9" },
        sm26_10:         { a: "sm26Bend9", b: "sm26Bend10", r: 300.0 },
        sm26_11:         { a: "sm26Bend10", b: "sm26Bend11" },
        sm26_12:         { a: "sm26Bend11", b: "sm26Bend12", r: 300.0 },
        sm26_13:         { a: "sm26Bend12", b: "sm26Bend13" },
        sm26_14:         { a: "sm26Bend13", b: "sm26Bend14", r: 300.0 },
        sm26_15:         { a: "sm26Bend14", b: "sm26Bend15" },
        sm26_16:         { a: "sm26Bend15", b: "sm26Bend16", r: 264.6 },
        sm26_17:         { a: "sm26Bend16", b: "sm26Bend17" },
        sm26_18:         { a: "sm26Bend17", b: "sm26Bend18", r: 300.0 },
        sm26_19:         { a: "sm26Bend18", b: "sm26Bend19" },
        sm26_20:         { a: "sm26Bend19", b: "sm26Bend20", r: 161.3 },
        sm26_21:         { a: "sm26Bend20", b: "sm26Bend21" },
        sm26_22:         { a: "sm26Bend21", b: "sm26Bend22", r: 300.0 },
        sm26_23:         { a: "sm26Bend22", b: "sm26Bend23" },
        sm26_24:         { a: "sm26Bend23", b: "sm26Bend24", r: 181.2 },
        sm26_25:         { a: "sm26Bend24", b: "sm26Bend25" },
        sm26_26:         { a: "sm26Bend25", b: "sm26End", r: 252.9 },
        f1_1:            { a: "P17", b: "f1Bend1", r: -190 },
        f1_2:            { a: "f1Bend1", b: "f1Bend2" },
        f1_3:            { a: "f1Bend2", b: "f1Bend3", r: 300.0 },
        f1_4:            { a: "f1Bend3", b: "f1Bend4" },
        f1_5:            { a: "f1Bend4", b: "f1Bend5", r: 300.0 },
        f1_6:            { a: "f1Bend5", b: "f1End" },
        P18P20_1:        { a: "P18", b: "P18P20Bend1", r: -1730.8 },
        P18P20_2:        { a: "P18P20Bend1", b: "P20", r: -1118.7 },
        P19P26_1:        { a: "P19", b: "P19P26Bend1", r: -190 },
        P19P26_2:        { a: "P19P26Bend1", b: "P19P26Bend2" },
        P19P26_3:        { a: "P19P26Bend2", b: "P19P26Bend3", r: -300.0 },
        P19P26_4:        { a: "P19P26Bend3", b: "P19P26Bend4" },
        P19P26_5:        { a: "P19P26Bend4", b: "P26", r: -153.9 },
        P20P22_1:        { a: "P20", b: "P20P22Bend1", r: -695.3 },
        P20P22_2:        { a: "P20P22Bend1", b: "P22", r: 2080.3 },
        P21P23_1:        { a: "P21", b: "P21P23Bend1", r: -1021.9 },
        P21P23_2:        { a: "P21P23Bend1", b: "P23", r: 242.3 },
        P22P24_1:        { a: "P22", b: "P22P24Bend1" },
        P22P24_2:        { a: "P22P24Bend1", b: "P22P24Bend2", r: 300.0 },
        P22P24_3:        { a: "P22P24Bend2", b: "P22P24Bend3" },
        P22P24_4:        { a: "P22P24Bend3", b: "P24", r: -124.7 },
        P23P24_1:        { a: "P23", b: "P23P24Bend1", r: -648.8 },
        P23P24_2:        { a: "P23P24Bend1", b: "P24", r: 1109.5 },
        P24P25_1:        { a: "P24", b: "P24P25Bend1", r: 360.0 },
        P24P25_2:        { a: "P24P25Bend1", b: "P25", r: -149.3 },
        P25P27_1:        { a: "P25", b: "P25P27Bend1", r: -153.9 },
        spurLead_1:      { a: "P25", b: "spurLeadBend1", r: -73.6 },
        P25P27_2:        { a: "P25P27Bend1", b: "P25P27Bend2" },
        spurLead_2:      { a: "spurLeadBend1", b: "spurLeadBend2" },
        P25P27_3:        { a: "P25P27Bend2", b: "P25P27Bend3", r: -292.6 },
        spurLead_3:      { a: "spurLeadBend2", b: "spurLeadBend3", r: -300.0 },
        P25P27_4:        { a: "P25P27Bend3", b: "P25P27Bend4" },
        spurLead_4:      { a: "spurLeadBend3", b: "spurLeadBend4" },
        P25P27_5:        { a: "P25P27Bend4", b: "P25P27Bend5", r: -300.0 },
        spurLead_5:      { a: "spurLeadBend4", b: "spurLeadBend5", r: -300.0 },
        P25P27_6:        { a: "P25P27Bend5", b: "P25P27Bend6" },
        spurLead_6:      { a: "spurLeadBend5", b: "P31" },
        P25P27_7:        { a: "P25P27Bend6", b: "P27", r: -171.0 },
        spurLead_7:      { a: "P31", b: "spurLeadBend7", r: 20269.6 },
        spurLead_8:      { a: "spurLeadBend7", b: "P36", r: -7161.4 },
        spurLead_9:      { a: "P36", b: "spurLeadBend9", r: -2544.3 },
        spurLead_10:     { a: "spurLeadBend9", b: "P39", r: 1375.4 },
        spurLead_11:     { a: "P39", b: "spurLeadBend11", r: 190 },
        spurLead_12:     { a: "spurLeadBend11", b: "spurLeadBend12" },
        spurLead_13:     { a: "spurLeadBend12", b: "P47", r: -190 },
        lead_1:          { a: "P26", b: "leadBend1", r: 1842.4 },
        lead_2:          { a: "leadBend1", b: "P27", r: -1474.6 },
        lead_3:          { a: "P27", b: "leadBend3", r: -1500 },
        lead_4:          { a: "leadBend3", b: "leadBend4" },
        lead_5:          { a: "leadBend4", b: "leadBend5", r: 300 },
        lead_6:          { a: "leadBend5", b: "leadBend6" },
        lead_7:          { a: "leadBend6", b: "P51", r: -190 },
        lead_8:          { a: "P51", b: "leadBend8", r: 190 },
        lead_9:          { a: "leadBend8", b: "leadBend9" },
        lead_10:         { a: "leadBend9", b: "leadBend10" },
        lead_11:         { a: "leadBend10", b: "P55", r: 190 },
        lead_12:         { a: "P55", b: "leadBend12", r: 190 },
        lead_13:         { a: "leadBend12", b: "leadBend13" },
        lead_14:         { a: "leadBend13", b: "leadBend14", r: 291.0 },
        lead_15:         { a: "leadBend14", b: "P57", r: -81.8 },
        P28P29_1:        { a: "P28", b: "P28P29Bend1", r: 746.2 },
        P28P32_1:        { a: "P28", b: "P28P32Bend1", r: 124.7 },
        P28P29_2:        { a: "P28P29Bend1", b: "P29", r: -880.5 },
        P28P32_2:        { a: "P28P32Bend1", b: "P28P32Bend2" },
        P28P32_3:        { a: "P28P32Bend2", b: "P28P32Bend3", r: 300.0 },
        P28P32_4:        { a: "P28P32Bend3", b: "P32" },
        P29P30_1:        { a: "P29", b: "P29P30Bend1", r: 157.1 },
        l2_1:            { a: "P29", b: "l2Bend1", r: -190 },
        P29P30_2:        { a: "P29P30Bend1", b: "P30", r: -320.9 },
        l2_2:            { a: "l2Bend1", b: "l2Bend2" },
        l2_3:            { a: "l2Bend2", b: "P59", r: -190 },
        l2_4:            { a: "P59", b: "l2Bend4", r: -190 },
        l2_5:            { a: "l2Bend4", b: "l2Bend5" },
        l2_6:            { a: "l2Bend5", b: "l2Bend6", r: -300.0 },
        l2_7:            { a: "l2Bend6", b: "l2Bend7" },
        l2_8:            { a: "l2Bend7", b: "P64", r: 190 },
        l3_1:            { a: "P30", b: "l3Bend1", r: -190 },
        P30P33_1:        { a: "P30", b: "P30P33Bend1", r: 236.3 },
        l3_2:            { a: "l3Bend1", b: "l3Bend2" },
        P30P33_2:        { a: "P30P33Bend1", b: "P33", r: -1096.6 },
        l3_3:            { a: "l3Bend2", b: "l3Bend3", r: -300.0 },
        l3_4:            { a: "l3Bend3", b: "l3Bend4" },
        l3_5:            { a: "l3Bend4", b: "P56", r: -190 },
        l3_6:            { a: "P56", b: "l3Bend6", r: -190 },
        l3_7:            { a: "l3Bend6", b: "l3Bend7" },
        l3_8:            { a: "l3Bend7", b: "l3Bend8", r: -300.0 },
        l3_9:            { a: "l3Bend8", b: "l3Bend9" },
        l3_10:           { a: "l3Bend9", b: "P59", r: 124.7 },
        P31P40_1:        { a: "P31", b: "P31P40Bend1", r: -124.7 },
        P31P40_2:        { a: "P31P40Bend1", b: "P31P40Bend2" },
        P31P40_3:        { a: "P31P40Bend2", b: "P31P40Bend3", r: -227.9 },
        P31P40_4:        { a: "P31P40Bend3", b: "P31P40Bend4", r: -151.5 },
        P31P40_5:        { a: "P31P40Bend4", b: "P31P40Bend5" },
        P31P40_6:        { a: "P31P40Bend5", b: "P31P40Bend6", r: -263.9 },
        P31P40_7:        { a: "P31P40Bend6", b: "P40", r: -190 },
        P32P41_1:        { a: "P32", b: "P32P41Bend1", r: -190 },
        P32P34_1:        { a: "P32", b: "P32P34Bend1", r: -1340.6 },
        P32P41_2:        { a: "P32P41Bend1", b: "P32P41Bend2" },
        P32P34_2:        { a: "P32P34Bend1", b: "P34", r: 4009.1 },
        P32P41_3:        { a: "P32P41Bend2", b: "P32P41Bend3", r: 300.0 },
        P32P41_4:        { a: "P32P41Bend3", b: "P32P41Bend4" },
        P32P41_5:        { a: "P32P41Bend4", b: "P41", r: -190 },
        P33P35_1:        { a: "P33", b: "P33P35Bend1", r: 1460.2 },
        l4_1:            { a: "P33", b: "l4Bend1", r: -190 },
        P33P35_2:        { a: "P33P35Bend1", b: "P35", r: -1857.7 },
        l4_2:            { a: "l4Bend1", b: "l4Bend2" },
        l4_3:            { a: "l4Bend2", b: "l4Bend3", r: -300.0 },
        l4_4:            { a: "l4Bend3", b: "l4Bend4" },
        l4_5:            { a: "l4Bend4", b: "l4Bend5", r: -300.0 },
        l4_6:            { a: "l4Bend5", b: "l4Bend6" },
        l4_7:            { a: "l4Bend6", b: "P54", r: -73.6 },
        P34P37_1:        { a: "P34", b: "P34P37Bend1", r: -60780.0 },
        f12_1:           { a: "P34", b: "f12Bend1", r: -190 },
        P34P37_2:        { a: "P34P37Bend1", b: "P37", r: 19326.7 },
        f12_2:           { a: "f12Bend1", b: "f12Bend2" },
        f12_3:           { a: "f12Bend2", b: "f12Bend3", r: 300.0 },
        f12_4:           { a: "f12Bend3", b: "f12End" },
        P35P44_1:        { a: "P35", b: "P35P44Bend1", r: -190 },
        l5_1:            { a: "P35", b: "l5Bend1", r: -190 },
        P35P44_2:        { a: "P35P44Bend1", b: "P35P44Bend2" },
        l5_2:            { a: "l5Bend1", b: "l5Bend2" },
        P35P44_3:        { a: "P35P44Bend2", b: "P35P44Bend3", r: -300.0 },
        l5_3:            { a: "l5Bend2", b: "l5Bend3", r: -300.0 },
        P35P44_4:        { a: "P35P44Bend3", b: "P35P44Bend4" },
        l5_4:            { a: "l5Bend3", b: "l5Bend4" },
        P35P44_5:        { a: "P35P44Bend4", b: "P44", r: -190 },
        l5_5:            { a: "l5Bend4", b: "P53", r: -190 },
        l5_6:            { a: "P53", b: "l5Bend6", r: -209.3 },
        l5_7:            { a: "l5Bend6", b: "P54", r: 13675.7 },
        l5_8:            { a: "P54", b: "l5Bend8", r: -8750.1 },
        l5_9:            { a: "l5Bend8", b: "P56", r: 209.5 },
        e2_1:            { a: "P36", b: "e2Bend1", r: -153.9 },
        e2_2:            { a: "e2Bend1", b: "e2Bend2" },
        e2_3:            { a: "e2Bend2", b: "e2Bend3", r: -171.3 },
        e2_4:            { a: "e2Bend3", b: "e2Bend4" },
        e2_5:            { a: "e2Bend4", b: "e2Bend5", r: -187.4 },
        e2_6:            { a: "e2Bend5", b: "e2Bend6", r: -290.6 },
        e2_7:            { a: "e2Bend6", b: "e2Bend7" },
        e2_8:            { a: "e2Bend7", b: "e2Bend8", r: -300.0 },
        e2_9:            { a: "e2Bend8", b: "e2End" },
        f13:             { a: "P37", b: "f13End" },
        P37P38_1:        { a: "P37", b: "P37P38Bend1", r: 184.3 },
        P37P38_2:        { a: "P37P38Bend1", b: "P38", r: -2234.6 },
        f14_1:           { a: "P38", b: "f14Bend1", r: -190 },
        P38P42_1:        { a: "P38", b: "P38P42Bend1", r: 649.6 },
        f14_2:           { a: "f14Bend1", b: "f14Bend2" },
        P38P42_2:        { a: "P38P42Bend1", b: "P42", r: -2350.2 },
        f14_3:           { a: "f14Bend2", b: "f14Bend3", r: 300.0 },
        f14_4:           { a: "f14Bend3", b: "f14End" },
        e1_1:            { a: "P39", b: "e1Bend1", r: -153.9 },
        e1_2:            { a: "e1Bend1", b: "e1Bend2" },
        e1_3:            { a: "e1Bend2", b: "e1Bend3", r: -149.6 },
        e1_4:            { a: "e1Bend3", b: "e1Bend4", r: -146.2 },
        e1_5:            { a: "e1Bend4", b: "e1Bend5" },
        e1_6:            { a: "e1Bend5", b: "e1Bend6", r: -292.5 },
        e1_7:            { a: "e1Bend6", b: "e1Bend7" },
        e1_8:            { a: "e1Bend7", b: "e1Bend8", r: -300.0 },
        e1_9:            { a: "e1Bend8", b: "e1End" },
        e3_1:            { a: "P40", b: "e3Bend1", r: -190 },
        P40P43_1:        { a: "P40", b: "P40P43Bend1", r: -105.3 },
        e3_2:            { a: "e3Bend1", b: "e3End" },
        P40P43_2:        { a: "P40P43Bend1", b: "P43", r: 435.0 },
        P41P46_1:        { a: "P41", b: "P41P46Bend1", r: -13137.2 },
        f5_1:            { a: "P41", b: "f5Bend1", r: -124.7 },
        P41P46_2:        { a: "P41P46Bend1", b: "P46", r: -2422.8 },
        f5_2:            { a: "f5Bend1", b: "f5Bend2" },
        f5_3:            { a: "f5Bend2", b: "f5Bend3", r: 300.0 },
        f5_4:            { a: "f5Bend3", b: "f5End" },
        f15_1:           { a: "P42", b: "f15Bend1", r: -190 },
        f16_1:           { a: "P42", b: "f16Bend1", r: -190 },
        f15_2:           { a: "f15Bend1", b: "f15Bend2" },
        f16_2:           { a: "f16Bend1", b: "f16Bend2" },
        f15_3:           { a: "f15Bend2", b: "f15Bend3", r: -300.0 },
        f16_3:           { a: "f16Bend2", b: "f16Bend3", r: -300.0 },
        f15_4:           { a: "f15Bend3", b: "f15Bend4" },
        f16_4:           { a: "f16Bend3", b: "f16End" },
        f15_5:           { a: "f15Bend4", b: "f15Bend5", r: -300.0 },
        f15_6:           { a: "f15Bend5", b: "f15End" },
        e4_1:            { a: "P43", b: "e4Bend1", r: 153.9 },
        P43P45_1:        { a: "P43", b: "P43P45Bend1", r: -631.2 },
        e4_2:            { a: "e4Bend1", b: "e4Bend2" },
        P43P45_2:        { a: "P43P45Bend1", b: "P45", r: 672.7 },
        e4_3:            { a: "e4Bend2", b: "e4Bend3", r: 300.0 },
        e4_4:            { a: "e4Bend3", b: "e4End" },
        f4_1:            { a: "P44", b: "f4Bend1", r: 190 },
        f3_1:            { a: "P44", b: "f3Bend1", r: -190 },
        f4_2:            { a: "f4Bend1", b: "f4Bend2" },
        f3_2:            { a: "f3Bend1", b: "f3End" },
        f4_3:            { a: "f4Bend2", b: "f4Bend3", r: -300.0 },
        f4_4:            { a: "f4Bend3", b: "f4End" },
        e5_1:            { a: "P45", b: "e5Bend1", r: 124.7 },
        e6_1:            { a: "P45", b: "e6Bend1", r: 190 },
        e5_2:            { a: "e5Bend1", b: "e5Bend2" },
        e6_2:            { a: "e6Bend1", b: "e6Bend2" },
        e5_3:            { a: "e5Bend2", b: "e5Bend3", r: 300.0 },
        e6_3:            { a: "e6Bend2", b: "e6Bend3", r: 300.0 },
        e5_4:            { a: "e5Bend3", b: "e5End" },
        e6_4:            { a: "e6Bend3", b: "e6Bend4" },
        e6_5:            { a: "e6Bend4", b: "e6Bend5", r: 300.0 },
        e6_6:            { a: "e6Bend5", b: "e6End" },
        P46P48_1:        { a: "P46", b: "P46P48Bend1", r: -24854.1 },
        f6_1:            { a: "P46", b: "f6Bend1", r: -190 },
        P46P48_2:        { a: "P46P48Bend1", b: "P48", r: -940.6 },
        f6_2:            { a: "f6Bend1", b: "f6End" },
        d2_1:            { a: "P47", b: "d2Bend1", r: -124.7 },
        d1_1:            { a: "P47", b: "d1Bend1", r: -190 },
        d2_2:            { a: "d2Bend1", b: "d2Bend2", r: -236.0 },
        d1_2:            { a: "d1Bend1", b: "d1End" },
        d2_3:            { a: "d2Bend2", b: "d2Bend3" },
        d2_4:            { a: "d2Bend3", b: "d2Bend4", r: -279.3 },
        d2_5:            { a: "d2Bend4", b: "d2Bend5", r: -233.4 },
        d2_6:            { a: "d2Bend5", b: "d2Bend6" },
        d2_7:            { a: "d2Bend6", b: "d2Bend7", r: -189.4 },
        d2_8:            { a: "d2Bend7", b: "d2End" },
        P48P49_1:        { a: "P48", b: "P48P49Bend1", r: -741.6 },
        f7_1:            { a: "P48", b: "f7Bend1", r: -190 },
        P48P49_2:        { a: "P48P49Bend1", b: "P49", r: 2396.0 },
        f7_2:            { a: "f7Bend1", b: "f7End" },
        P49P50_1:        { a: "P49", b: "P49P50Bend1", r: -7561.5 },
        f8_1:            { a: "P49", b: "f8Bend1", r: -190 },
        P49P50_2:        { a: "P49P50Bend1", b: "P50", r: 3179.3 },
        f8_2:            { a: "f8Bend1", b: "f8Bend2" },
        f8_3:            { a: "f8Bend2", b: "f8Bend3", r: -300.0 },
        f8_4:            { a: "f8Bend3", b: "f8End" },
        P50P52_1:        { a: "P50", b: "P50P52Bend1", r: -7395.1 },
        f9_1:            { a: "P50", b: "f9Bend1", r: -190 },
        P50P52_2:        { a: "P50P52Bend1", b: "P52", r: 850.3 },
        f9_2:            { a: "f9Bend1", b: "f9Bend2" },
        f9_3:            { a: "f9Bend2", b: "f9Bend3", r: -300.0 },
        f9_4:            { a: "f9Bend3", b: "f9End" },
        f11_1:           { a: "P52", b: "f11Bend1", r: 190 },
        f10_1:           { a: "P52", b: "f10Bend1", r: -112.2 },
        f11_2:           { a: "f11Bend1", b: "f11End" },
        f10_2:           { a: "f10Bend1", b: "f10Bend2" },
        f10_3:           { a: "f10Bend2", b: "f10Bend3", r: -300.0 },
        f10_4:           { a: "f10Bend3", b: "f10End" },
        f2_1:            { a: "P53", b: "f2Bend1", r: -190 },
        f2_2:            { a: "f2Bend1", b: "f2End" },
        syApproach_1:    { a: "P55", b: "syApproachBend1", r: -190 },
        syApproach_2:    { a: "syApproachBend1", b: "syApproachBend2" },
        syApproach_3:    { a: "syApproachBend2", b: "syApproachBend3", r: 300.0 },
        syApproach_4:    { a: "syApproachBend3", b: "P60" },
        crossover_1:     { a: "P58", b: "crossoverBend1", r: 190 },
        crossover_2:     { a: "crossoverBend1", b: "crossoverBend2" },
        crossover_3:     { a: "crossoverBend2", b: "crossoverBend3", r: 300.0 },
        crossover_4:     { a: "crossoverBend3", b: "crossoverBend4" },
        crossover_5:     { a: "crossoverBend4", b: "P62", r: -190 },
        s1_1:            { a: "P60", b: "s1Bend1" },
        P60P61_1:        { a: "P60", b: "P60P61Bend1", r: -119.3 },
        s1_2:            { a: "s1Bend1", b: "s1Bend2", r: 300.0 },
        P60P61_2:        { a: "P60P61Bend1", b: "P61", r: 262.7 },
        s1_3:            { a: "s1Bend2", b: "s1Bend3" },
        s1_4:            { a: "s1Bend3", b: "P67", r: 153.9 },
        s2_1:            { a: "P61", b: "s2Bend1", r: 190 },
        P61P63_1:        { a: "P61", b: "P61P63Bend1", r: -105.3 },
        s2_2:            { a: "s2Bend1", b: "s2Bend2" },
        P61P63_2:        { a: "P61P63Bend1", b: "P63", r: 316.7 },
        s2_3:            { a: "s2Bend2", b: "s2Bend3", r: 300.0 },
        s2_4:            { a: "s2Bend3", b: "s2Bend4" },
        s2_5:            { a: "s2Bend4", b: "s2Bend5", r: 300.0 },
        s2_6:            { a: "s2Bend5", b: "s2Bend6" },
        s2_7:            { a: "s2Bend6", b: "P66", r: 153.9 },
        s3_1:            { a: "P63", b: "s3Bend1", r: 153.9 },
        s4_1:            { a: "P63", b: "s4Bend1" },
        s3_2:            { a: "s3Bend1", b: "s3Bend2" },
        s4_2:            { a: "s4Bend1", b: "s4Bend2", r: 300.0 },
        s3_3:            { a: "s3Bend2", b: "s3Bend3", r: 300.0 },
        s4_3:            { a: "s4Bend2", b: "s4Bend3" },
        s3_4:            { a: "s3Bend3", b: "s3Bend4" },
        s4_4:            { a: "s4Bend3", b: "s4Bend4", r: 300.0 },
        s3_5:            { a: "s3Bend4", b: "s3Bend5", r: 300.0 },
        s4_5:            { a: "s4Bend4", b: "P65" },
        s3_6:            { a: "s3Bend5", b: "s3Bend6" },
        s3_7:            { a: "s3Bend6", b: "P65", r: 153.9 },
        P65P66_1:        { a: "P65", b: "P65P66Bend1" },
        P65P66_2:        { a: "P65P66Bend1", b: "P66" },
        P66P67_1:        { a: "P66", b: "P66P67Bend1", r: 2304.5 },
        P66P67_2:        { a: "P66P67Bend1", b: "P67", r: -768.1 },
        P67P68_1:        { a: "P67", b: "P67P68Bend1", r: -190 },
        P67P68_2:        { a: "P67P68Bend1", b: "P67P68Bend2" },
        P67P68_3:        { a: "P67P68Bend2", b: "P67P68Bend3", r: 300.0 },
        P67P68_4:        { a: "P67P68Bend3", b: "P67P68Bend4" },
        P67P68_5:        { a: "P67P68Bend4", b: "P68", r: -73.6 },
        sm27_1:          { a: "P69", b: "sm27Bend1", r: -190 },
        sm27_2:          { a: "sm27Bend1", b: "sm27Bend2" },
        sm27_3:          { a: "sm27Bend2", b: "sm27Bend3", r: -300.0 },
        sm27_4:          { a: "sm27Bend3", b: "sm27End" },
        eastCrossover_1: { a: "P70", b: "eastCrossoverBend1", r: 190 },
        eastCrossover_2: { a: "eastCrossoverBend1", b: "eastCrossoverBend2" },
        eastCrossover_3: { a: "eastCrossoverBend2", b: "P71", r: -190 },
      };
      const SWITCHES = {
        P1:  { trunk: "westLadder_2", legs: ["yard4_1", "westLadder_3"], normal: "yard4_1" },
        P2:  { trunk: "westLadder_4", legs: ["westLadder_5", "yard5_1"], normal: "westLadder_5" },
        P3:  { trunk: "westLadder_6", legs: ["yard6_1", "westLadder_7"], normal: "yard6_1" },
        P4:  { trunk: "yard10_3", legs: ["depotSpur_4", "yard10_2"], normal: "depotSpur_4" },
        P5:  { trunk: "yard6_2", legs: ["yard6_3", "yard7_1"], normal: "yard7_1" },
        P6:  { trunk: "yard4_5", legs: ["yard4_6", "yard3_1"], normal: "yard4_6" },
        P7:  { trunk: "westLadder_11", legs: ["yard8_1", "yard9_1"], normal: "yard9_1" },
        P8:  { trunk: "yard10_6", legs: ["depotLead_6", "yard10_5"], normal: "yard10_5" },
        P9:  { trunk: "dock", legs: ["l1_1", "l1_2"], normal: "l1_2" },
        P10: { trunk: "southMain_3", legs: ["southMain_2", "l1_5"], normal: "southMain_2" },
        P11: { trunk: "yard13_2", legs: ["yard14_4", "yard13_1"], normal: "yard13_1" },
        P12: { trunk: "P12P18_1", legs: ["yard13_7", "yard12"], normal: "yard12" },
        P13: { trunk: "southMain_3", legs: ["southMain_4", "P13P14_1"], normal: "southMain_4" },
        P14: { trunk: "southLead_1", legs: ["P13P14_4", "l1_9"], normal: "P13P14_4" },
        P15: { trunk: "southLead_2", legs: ["sm26_1", "southLead_3"], normal: "southLead_3" },
        P16: { trunk: "yard4_15", legs: ["yard4_14", "yard3_3"], normal: "yard4_14" },
        P17: { trunk: "southLead_7", legs: ["southLead_8", "f1_1"], normal: "f1_1" },
        P18: { trunk: "P18P20_1", legs: ["P12P18_11", "yard11_9"], normal: "P12P18_11" },
        P19: { trunk: "P19P26_1", legs: ["yard4_19", "yard5_13"], normal: "yard5_13" },
        P20: { trunk: "P20P22_1", legs: ["yard10_15", "P18P20_2"], normal: "P18P20_2" },
        P21: { trunk: "P21P23_1", legs: ["yard6_16", "yard7_13"], normal: "yard7_13" },
        P22: { trunk: "P22P24_1", legs: ["P20P22_2", "yard9_12"], normal: "P20P22_2" },
        P23: { trunk: "P23P24_1", legs: ["P21P23_2", "yard8_18"], normal: "yard8_18" },
        P24: { trunk: "P24P25_1", legs: ["P22P24_4", "P23P24_2"], normal: "P23P24_2" },
        P25: { trunk: "P24P25_2", legs: ["spurLead_1", "P25P27_1"], normal: "P25P27_1" },
        P26: { trunk: "lead_1", legs: ["P19P26_5", "yard2_2"], normal: "yard2_2" },
        P27: { trunk: "lead_3", legs: ["P25P27_7", "lead_2"], normal: "lead_2" },
        P28: { trunk: "southLead_12", legs: ["P28P29_1", "P28P32_1"], normal: "P28P29_1" },
        P29: { trunk: "P28P29_2", legs: ["P29P30_1", "l2_1"], normal: "l2_1" },
        P30: { trunk: "P29P30_2", legs: ["l3_1", "P30P33_1"], normal: "l3_1" },
        P31: { trunk: "spurLead_6", legs: ["P31P40_1", "spurLead_7"], normal: "spurLead_7" },
        P32: { trunk: "P28P32_4", legs: ["P32P41_1", "P32P34_1"], normal: "P32P34_1" },
        P33: { trunk: "P30P33_2", legs: ["P33P35_1", "l4_1"], normal: "P33P35_1" },
        P34: { trunk: "P32P34_2", legs: ["f12_1", "P34P37_1"], normal: "P34P37_1" },
        P35: { trunk: "P33P35_2", legs: ["P35P44_1", "l5_1"], normal: "P35P44_1" },
        P36: { trunk: "spurLead_8", legs: ["e2_1", "spurLead_9"], normal: "spurLead_9" },
        P37: { trunk: "P34P37_2", legs: ["P37P38_1", "f13"], normal: "f13" },
        P38: { trunk: "P37P38_2", legs: ["f14_1", "P38P42_1"], normal: "P38P42_1" },
        P39: { trunk: "spurLead_10", legs: ["e1_1", "spurLead_11"], normal: "spurLead_11" },
        P40: { trunk: "P31P40_7", legs: ["e3_1", "P40P43_1"], normal: "e3_1" },
        P41: { trunk: "P32P41_5", legs: ["P41P46_1", "f5_1"], normal: "P41P46_1" },
        P42: { trunk: "P38P42_2", legs: ["f15_1", "f16_1"], normal: "f16_1" },
        P43: { trunk: "P40P43_2", legs: ["e4_1", "P43P45_1"], normal: "P43P45_1" },
        P44: { trunk: "P35P44_5", legs: ["f3_1", "f4_1"], normal: "f3_1" },
        P45: { trunk: "P43P45_2", legs: ["e5_1", "e6_1"], normal: "e6_1" },
        P46: { trunk: "P41P46_2", legs: ["P46P48_1", "f6_1"], normal: "P46P48_1" },
        P47: { trunk: "spurLead_13", legs: ["d1_1", "d2_1"], normal: "d1_1" },
        P48: { trunk: "P46P48_2", legs: ["f7_1", "P48P49_1"], normal: "P48P49_1" },
        P49: { trunk: "P48P49_2", legs: ["P49P50_1", "f8_1"], normal: "P49P50_1" },
        P50: { trunk: "P49P50_2", legs: ["P50P52_1", "f9_1"], normal: "P50P52_1" },
        P51: { trunk: "lead_8", legs: ["yard1_5", "lead_7"], normal: "yard1_5" },
        P52: { trunk: "P50P52_2", legs: ["f10_1", "f11_1"], normal: "f11_1" },
        P53: { trunk: "l5_5", legs: ["l5_6", "f2_1"], normal: "f2_1" },
        P54: { trunk: "l5_8", legs: ["l5_7", "l4_7"], normal: "l5_7" },
        P55: { trunk: "lead_11", legs: ["syApproach_1", "lead_12"], normal: "lead_12" },
        P56: { trunk: "l3_6", legs: ["l3_5", "l5_9"], normal: "l3_5" },
        P57: { trunk: "main_3", legs: ["lead_15", "main_2"], normal: "main_2" },
        P58: { trunk: "main_4", legs: ["main_5", "crossover_1"], normal: "main_5" },
        P59: { trunk: "l2_4", legs: ["l2_3", "l3_10"], normal: "l2_3" },
        P60: { trunk: "syApproach_4", legs: ["P60P61_1", "s1_1"], normal: "s1_1" },
        P61: { trunk: "P60P61_2", legs: ["P61P63_1", "s2_1"], normal: "s2_1" },
        P62: { trunk: "southMain_5", legs: ["southMain_4", "crossover_5"], normal: "southMain_4" },
        P63: { trunk: "P61P63_2", legs: ["s3_1", "s4_1"], normal: "s4_1" },
        P64: { trunk: "southMain_7", legs: ["l2_8", "southMain_6"], normal: "southMain_6" },
        P65: { trunk: "P65P66_1", legs: ["s3_7", "s4_5"], normal: "s4_5" },
        P66: { trunk: "P66P67_1", legs: ["s2_7", "P65P66_2"], normal: "P65P66_2" },
        P67: { trunk: "P67P68_1", legs: ["s1_4", "P66P67_2"], normal: "P66P67_2" },
        P68: { trunk: "main_7", legs: ["main_6", "P67P68_5"], normal: "main_6" },
        P69: { trunk: "main_8", legs: ["sm27_1", "main_9"], normal: "main_9" },
        P70: { trunk: "main_10", legs: ["eastCrossover_1", "main_11"], normal: "main_11" },
        P71: { trunk: "southMain_8", legs: ["southMain_7", "eastCrossover_3"], normal: "southMain_7" },
      };
      // Ends of track where the line runs on beyond the map: no buffer stop.
      const MAP_EDGES = ["mainWestEnd", "mainEastEnd", "southMainWestEnd", "southMainEastEnd", "sm26End", "sm27End", "yard2End"];

      // The cars standing at the start, with their traffic in START_TRAFFIC.
      // Which cars, and where, is the game's; retunable. FA numbers, as at
      // Junín: wine tanks, box cars, and high-sided cars for the limestone
      // (docs/reference/palmira-traffic.md).
      const CARS = {
        car1:  { type: "tanque",     number: "92233", loaded: true },
        car2:  { type: "tanque",     number: "92418", loaded: true },
        car3:  { type: "tanque",     number: "92671", loaded: true, line: "FCGSM" },
        car4:  { type: "tanque",     number: "92805", loaded: true },
        car5:  { type: "cubierto",   number: "45391", loaded: true },
        car6:  { type: "cubierto",   number: "46158", loaded: true },
        car7:  { type: "cubierto",   number: "47702", loaded: true, line: "FCDFS" },
        car8:  { type: "cubierto",   number: "48364", loaded: false },
        car9:  { type: "bordeAlto",  number: "71256", loaded: true },
        car10: { type: "bordeAlto",  number: "71489", loaded: true },
        car11: { type: "bordeAlto",  number: "71903", loaded: true },
        car12: { type: "bordeAlto",  number: "72117", loaded: true },
        car13: { type: "tanque",     number: "93024", loaded: false },
        car14: { type: "tanque",     number: "93187", loaded: false },
        car15: { type: "tanque",     number: "93342", loaded: false },
        car16: { type: "tanque",     number: "93560", loaded: false },
        car17: { type: "tanque",     number: "92047", loaded: false },
        car18: { type: "tanque",     number: "92139", loaded: false },
        car19: { type: "tanque",     number: "92356", loaded: false },
        car20: { type: "tanque",     number: "92590", loaded: false },
        car21: { type: "tanque",     number: "92748", loaded: false },
        car22: { type: "plataforma", number: "83166", loaded: false },
        car23: { type: "plataforma", number: "83402", loaded: false },
        car24: { type: "cubierto",   number: "49027", loaded: false },
      };
      // Laid out as at Junín, each cut well clear of its track's switches.
      // Track 6 starts with the 08:30 to Retiro's box cars, ready; Track 5
      // with wine for Rosario and one tank for La Paternal among them;
      // limestone for San Nicolás on Track 9, the SM-26 block's; empty tanks
      // for Tres Porteñas against Track 11's buffer, for the 07:00; empties
      // from the east on S2 in the South Yard, as off a train from Buenos
      // Aires, for SM-26 and San Juan; and in the fan, on F6, two flats in
      // store, one of them bad order, and an empty box car for Rosario.
      // Track 1 (arrivals from the west), the rest of the South Yard and L1
      // (arrivals) start empty. The yard engine, an RSD-35 as at Junín and
      // Rufino (analogue: RSD-35s worked round Mendoza in 1985), starts on
      // the spurs' lead, facing east: off the lead, which every road train
      // at the east end runs along (#336 had it on the lead). Implementation
      // choices, retunable.
      const START_TRAINS = [
        { segment: "spurLead_6", s: 70, dir: 1, vehicles: [{ id: "loco1", type: "rsd35" }] },
        { segment: "yard6_7", s: 200, dir: -1, vehicles: [{ id: "car5" }, { id: "car6" }, { id: "car7" }, { id: "car8" }] },
        { segment: "yard5_6", s: 80, dir: -1, vehicles: [{ id: "car1" }, { id: "car2" }, { id: "car3" }, { id: "car4" }] },
        { segment: "yard9_5", s: 120, dir: -1, vehicles: [{ id: "car9" }, { id: "car10" }, { id: "car11" }, { id: "car12" }] },
        { segment: "yard11_1", s: 2, dir: -1, vehicles: [{ id: "car13" }, { id: "car14" }, { id: "car15" }, { id: "car16" }] },
        { segment: "s2_4", s: 122, dir: -1, vehicles: [{ id: "car17" }, { id: "car18" }, { id: "car19" }, { id: "car20" },
          { id: "car21" }] },
        { segment: "f6_2", s: 273, dir: 1, vehicles: [{ id: "car22" }, { id: "car23" }, { id: "car24" }] },
      ];
      const PLAYER_LOCO = "loco1";
      // No fuel point: the depot is off the map to the west, so fuel is
      // brought out to the yard engine wherever it stands, as at Rufino
      // (#336). For now it comes when the tank runs dry.
      const FUEL_POINT = null;
      const TURNTABLE = null;               // the depot's is off the map, to the west

      // The yard tracks, as at Junín, each with its switch at the ladder end
      // and its segments from there to its far end: the buffer at the cut,
      // at a spur's or the fan's end, or the west switch. A track with
      // switches at both ends counts from its east one (a cut is set clear of
      // the fouling point at its far end too). Their roles follow #336's
      // (Tom, 2026-12-30), with these implementation choices, retunable: 1
      // arrivals from the west; 2 kept clear for the crude empties, which
      // come with the through trains (#336's third step); 3 Mendoza and 4
      // storage, where #336 had Retiro and La Paternal: neither holds a
      // 30-car train (Tom's most for an eastbound departure), so the two
      // Buenos Aires departures, split by what they carry, take the two
      // longest of the main yard, 6 Retiro (general) and 7 La Paternal
      // (wine), and Mendoza's train of at most 20 takes 3; 5 the ports, with
      // the cars for San Luis and Villa Mercedes, which its train sets out on
      // the way; 8 San Juan; 9 SM-26; 10 SM-27; 11 local; 12 to 14 and the fan, F1 to F16, empties and storage; D1
      // and D2 the repair siding; S1 to S4 arrivals from the east and SM-27;
      // L1 arrivals off SM-26. E1 to E6 and the loops L2 to L5 are free
      // tracks. L1 ends at P9, where the dock and the link to the south main
      // leave it.
      const YARD_TRACKS = {
        yard1:  { name: "Track 1", number: 1, switch: "P51", segments: ["yard1_5", "yard1_4", "yard1_3", "yard1_2", "yard1_1"], block: null },
        yard2:  { name: "Track 2", number: 2, switch: "P26", segments: ["yard2_2", "yard2_1"], block: null },
        yard3:  { name: "Track 3", number: 3, switch: "P16", segments: ["yard3_3", "yard3_2", "yard3_1"],
          block: "mendoza" },
        yard4:  { name: "Track 4", number: 4, switch: "P19", segments: ["yard4_19", "yard4_18", "yard4_17", "yard4_16", "yard4_15",
          "yard4_14", "yard4_13", "yard4_12", "yard4_11", "yard4_10", "yard4_9", "yard4_8", "yard4_7", "yard4_6", "yard4_5", "yard4_4",
          "yard4_3", "yard4_2", "yard4_1"], block: "storage" },
        yard5:  { name: "Track 5", number: 5, switch: "P19", segments: ["yard5_13", "yard5_12", "yard5_11", "yard5_10", "yard5_9",
          "yard5_8", "yard5_7", "yard5_6", "yard5_5", "yard5_4", "yard5_3", "yard5_2", "yard5_1"], block: "ports" },
        yard6:  { name: "Track 6", number: 6, switch: "P21", segments: ["yard6_16", "yard6_15", "yard6_14", "yard6_13", "yard6_12",
          "yard6_11", "yard6_10", "yard6_9", "yard6_8", "yard6_7", "yard6_6", "yard6_5", "yard6_4", "yard6_3", "yard6_2",
          "yard6_1"], block: "retiro" },
        yard7:  { name: "Track 7", number: 7, switch: "P21", segments: ["yard7_13", "yard7_12", "yard7_11", "yard7_10", "yard7_9",
          "yard7_8", "yard7_7", "yard7_6", "yard7_5", "yard7_4", "yard7_3", "yard7_2", "yard7_1"], block: "laPaternal" },
        yard8:  { name: "Track 8", number: 8, switch: "P23", segments: ["yard8_18", "yard8_17", "yard8_16", "yard8_15", "yard8_14",
          "yard8_13", "yard8_12", "yard8_11", "yard8_10", "yard8_9", "yard8_8", "yard8_7", "yard8_6", "yard8_5", "yard8_4", "yard8_3",
          "yard8_2", "yard8_1"], block: "sanJuan" },
        yard9:  { name: "Track 9", number: 9, switch: "P22", segments: ["yard9_12", "yard9_11", "yard9_10", "yard9_9", "yard9_8",
          "yard9_7", "yard9_6", "yard9_5", "yard9_4", "yard9_3", "yard9_2", "yard9_1"], block: "sm26" },
        yard10: { name: "Track 10", number: 10, switch: "P20", segments: ["yard10_15", "yard10_14", "yard10_13", "yard10_12", "yard10_11",
          "yard10_10", "yard10_9", "yard10_8", "yard10_7", "yard10_6", "yard10_5", "yard10_4", "yard10_3", "yard10_2",
          "yard10_1"], block: "sm27" },
        yard11: { name: "Track 11", number: 11, switch: "P18", segments: ["yard11_9", "yard11_8", "yard11_7", "yard11_6", "yard11_5",
          "yard11_4", "yard11_3", "yard11_2", "yard11_1"], block: "local" },
        yard12: { name: "Track 12", number: 12, switch: "P12", segments: ["yard12"], block: "storage" },
        yard13: { name: "Track 13", number: 13, switch: "P12", segments: ["yard13_7", "yard13_6", "yard13_5", "yard13_4", "yard13_3",
          "yard13_2", "yard13_1"], block: "storage" },
        yard14: { name: "Track 14", number: 14, switch: "P11", segments: ["yard14_4", "yard14_3", "yard14_2",
          "yard14_1"], block: "storage" },
        d1:     { name: "Track D1", number: "D1", switch: "P47", segments: ["d1_1", "d1_2"], block: "repair" },
        d2:     { name: "Track D2", number: "D2", switch: "P47", segments: ["d2_1", "d2_2", "d2_3", "d2_4", "d2_5", "d2_6", "d2_7",
          "d2_8"], block: "repair" },
        e1:     { name: "Track E1", number: "E1", switch: "P39", segments: ["e1_1", "e1_2", "e1_3", "e1_4", "e1_5", "e1_6", "e1_7",
          "e1_8", "e1_9"], block: null },
        e2:     { name: "Track E2", number: "E2", switch: "P36", segments: ["e2_1", "e2_2", "e2_3", "e2_4", "e2_5", "e2_6", "e2_7",
          "e2_8", "e2_9"], block: null },
        e3:     { name: "Track E3", number: "E3", switch: "P40", segments: ["e3_1", "e3_2"], block: null },
        e4:     { name: "Track E4", number: "E4", switch: "P43", segments: ["e4_1", "e4_2", "e4_3", "e4_4"], block: null },
        e5:     { name: "Track E5", number: "E5", switch: "P45", segments: ["e5_1", "e5_2", "e5_3", "e5_4"], block: null },
        e6:     { name: "Track E6", number: "E6", switch: "P45", segments: ["e6_1", "e6_2", "e6_3", "e6_4", "e6_5",
          "e6_6"], block: null },
        s1:     { name: "Track S1", number: "S1", switch: "P67", segments: ["s1_4", "s1_3", "s1_2", "s1_1"], block: null },
        s2:     { name: "Track S2", number: "S2", switch: "P66", segments: ["s2_7", "s2_6", "s2_5", "s2_4", "s2_3", "s2_2",
          "s2_1"], block: null },
        s3:     { name: "Track S3", number: "S3", switch: "P65", segments: ["s3_7", "s3_6", "s3_5", "s3_4", "s3_3", "s3_2",
          "s3_1"], block: null },
        s4:     { name: "Track S4", number: "S4", switch: "P65", segments: ["s4_5", "s4_4", "s4_3", "s4_2", "s4_1"], block: null },
        l1:     { name: "Track L1", number: "L1", switch: "P14", segments: ["l1_9", "l1_8", "l1_7", "l1_6", "l1_4", "l1_3",
          "l1_1"], block: null },
        l2:     { name: "Track L2", number: "L2", switch: "P64", segments: ["l2_8", "l2_7", "l2_6", "l2_5", "l2_4", "l2_3", "l2_2",
          "l2_1"], block: null },
        l3:     { name: "Track L3", number: "L3", switch: "P59", segments: ["l3_10", "l3_9", "l3_8", "l3_7", "l3_6", "l3_5", "l3_4",
          "l3_3", "l3_2", "l3_1"], block: null },
        l4:     { name: "Track L4", number: "L4", switch: "P54", segments: ["l4_7", "l4_6", "l4_5", "l4_4", "l4_3", "l4_2",
          "l4_1"], block: null },
        l5:     { name: "Track L5", number: "L5", switch: "P56", segments: ["l5_9", "l5_8", "l5_7", "l5_6", "l5_5", "l5_4", "l5_3",
          "l5_2", "l5_1"], block: null },
        f1:     { name: "Track F1", number: "F1", switch: "P17", segments: ["f1_1", "f1_2", "f1_3", "f1_4", "f1_5",
          "f1_6"], block: "storage" },
        f2:     { name: "Track F2", number: "F2", switch: "P53", segments: ["f2_1", "f2_2"], block: "storage" },
        f3:     { name: "Track F3", number: "F3", switch: "P44", segments: ["f3_1", "f3_2"], block: "storage" },
        f4:     { name: "Track F4", number: "F4", switch: "P44", segments: ["f4_1", "f4_2", "f4_3", "f4_4"], block: "storage" },
        f5:     { name: "Track F5", number: "F5", switch: "P41", segments: ["f5_1", "f5_2", "f5_3", "f5_4"], block: "storage" },
        f6:     { name: "Track F6", number: "F6", switch: "P46", segments: ["f6_1", "f6_2"], block: "storage" },
        f7:     { name: "Track F7", number: "F7", switch: "P48", segments: ["f7_1", "f7_2"], block: "storage" },
        f8:     { name: "Track F8", number: "F8", switch: "P49", segments: ["f8_1", "f8_2", "f8_3", "f8_4"], block: "storage" },
        f9:     { name: "Track F9", number: "F9", switch: "P50", segments: ["f9_1", "f9_2", "f9_3", "f9_4"], block: "storage" },
        f10:    { name: "Track F10", number: "F10", switch: "P52", segments: ["f10_1", "f10_2", "f10_3", "f10_4"], block: "storage" },
        f11:    { name: "Track F11", number: "F11", switch: "P52", segments: ["f11_1", "f11_2"], block: "storage" },
        f12:    { name: "Track F12", number: "F12", switch: "P34", segments: ["f12_1", "f12_2", "f12_3", "f12_4"], block: "storage" },
        f13:    { name: "Track F13", number: "F13", switch: "P37", segments: ["f13"], block: "storage" },
        f14:    { name: "Track F14", number: "F14", switch: "P38", segments: ["f14_1", "f14_2", "f14_3", "f14_4"], block: "storage" },
        f15:    { name: "Track F15", number: "F15", switch: "P42", segments: ["f15_1", "f15_2", "f15_3", "f15_4", "f15_5",
          "f15_6"], block: "storage" },
        f16:    { name: "Track F16", number: "F16", switch: "P42", segments: ["f16_1", "f16_2", "f16_3", "f16_4"], block: "storage" },
      };
      const ARRIVAL_TRACK = "yard1";
      // As at Junín and Rufino: storage. Implementation choice, retunable.
      const ARRIVAL_OVERFLOW = "storage";
      const PLACES = [
        { name: "the lead", tracks: ["lead"] },
        { name: "the spurs' lead", tracks: ["spurLead"] },
        { name: "the South Yard's lead", tracks: ["syApproach"] },
        { name: "the west ladder", tracks: ["westLadder"] },
        { name: "the depot lead", tracks: ["depotLead", "depotSpur"] },
        { name: "the dock", tracks: ["dock"] },
        { name: "the south lead", tracks: ["southLead"] },
        { name: "the Circuito Rivadavia line", tracks: ["sm26"] },
        { name: "the Tres Porteñas line", tracks: ["sm27"] },
        { name: "the north main", tracks: ["main"] },
        { name: "the south main", tracks: ["southMain"] },
        { name: "the crossover", tracks: ["crossover"] },
        { name: "the east crossover", tracks: ["eastCrossover"] },
      ];
      // The running tracks: both mains, their crossovers, and SM-27, which
      // leaves the north main at P69. Each main is its own authority (Tom,
      // 2027-01-01, #381), asked for and reported clear on its own, as
      // Rufino's main and branch are (#143): trains run on the left (RITO
      // art. 248; #335), so a through train needs only the main it runs on,
      // and crossing a main waits only for a train accepted on that one
      // (art. 63 c, d). SM-27 goes with the north main, as does the crossover
      // from P58; the east crossover, which trains from the east take off
      // the south main at P71, goes with the south main. A move over either
      // passes onto both mains, so it needs both. SM-26 leaves the south lead, not the main,
      // so it is worked as yard track. Implementation choices, retunable.
      const AUTHORITIES = {
        north: { name: "north main", tracks: ["main", "crossover", "sm27"] },
        south: { name: "south main", tracks: ["southMain", "eastCrossover"] },
      };
      // Blocks, in the order the job sheet lists them, as at Junín. The ports
      // block stands in the order its train sets out (the game's reading of
      // the line, retunable): San Luis and Villa Mercedes on the way, then,
      // past Rufino, San Nicolás and Rosario.
      const BLOCKS = {
        retiro:     { name: "Retiro",            ordering: "none" },
        laPaternal: { name: "La Paternal",       ordering: "none" },
        ports:      { name: "Ports",             ordering: "block", groups: ["sanLuis", "villaMercedes", "sanNicolas", "rosario"] },
        mendoza:    { name: "Mendoza",           ordering: "none" },
        sanJuan:    { name: "San Juan",          ordering: "none" },
        sm26:       { name: "Circuito Rivadavia", ordering: "none" },
        sm27:       { name: "Tres Porteñas",     ordering: "none" },
        local:      { name: "Local",             ordering: "none" },
        storage:    { name: "Empties and storage", ordering: "none" },
        repair:     { name: "Repair siding",     ordering: "none" },
      };
      // No industries of Palmira's own were found (#336): the loading points
      // are off the map, down the branches.
      const INDUSTRIES = {};
      // Where a waybill can send a car, as at Junín. `away` is on Junín's and
      // Rufino's scale, about 8 days near by and 1 day more for each 90 km
      // or so (Assumed, retunable): Retiro, km 1028.5 from Palmira by the
      // kilometre posts (docs/reference/fa-double-track.md), and La Paternal
      // beside it; Rosario and San Nicolás about 850 to 900 km by Rufino;
      // Villa Mercedes about 340 km and San Luis about 245; San Juan about
      // 170 by SM-28; Mendoza 34.5 km; Tres Porteñas 24 km up SM-27, and the
      // Circuito Rivadavia's stations up to about 40 km out
      // (docs/reference/palmira-yard.md). Every station east comes back on
      // a train from Buenos Aires (`side`).
      const DESTINATIONS = {
        retiro:        { name: "Retiro",         block: "retiro",     away: 19 * DAY },
        laPaternal:    { name: "La Paternal",    block: "laPaternal", away: 19 * DAY, side: "retiro" },
        sanLuis:       { name: "San Luis",       block: "ports",      away: 11 * DAY, side: "retiro" },
        villaMercedes: { name: "Villa Mercedes", block: "ports",      away: 12 * DAY, side: "retiro" },
        sanNicolas:    { name: "San Nicolás",    block: "ports",      away: 18 * DAY, side: "retiro" },
        rosario:       { name: "Rosario",        block: "ports",      away: 17 * DAY, side: "retiro" },
        mendoza:       { name: "Mendoza",        block: "mendoza",    away: 8 * DAY },
        sanJuan:       { name: "San Juan",       block: "sanJuan",    away: 10 * DAY },
        rivadavia:     { name: "Rivadavia",      block: "sm26",       away: 8 * DAY },
        tresPortenas:  { name: "Tres Porteñas",  block: "sm27",       away: 8 * DAY },
        palmira:       { name: "Palmira, to unload", block: "local" },
        forLoading:    { name: "Palmira, for loading", block: "storage" },
        stored:        { name: "Storage",        block: "storage" },
        // Palmira's own repair siding (desvío 583, MR4-001, 1988), D1 and D2:
        // shop work is done here, on the spot, not billed away (#336). The
        // one shop, so every car's.
        repairSiding:  { name: "Palmira's repair siding", block: "repair", shop: { here: true, fallback: true } },
      };
      // The traffic plan (#336): wine east from SM-27, SM-26, San Juan and
      // Mendoza, to La Paternal's wineries and to Rosario; general (fruit,
      // and wine in casks) from Mendoza and San Juan to Retiro and the
      // intermediate stations; limestone from San Juan to San Nicolás's
      // steelworks (its loading point isn't found: today's route, an
      // analogue); merchandise west from Retiro and Rosario for Mendoza and
      // San Juan; and the empties back. No harvest season (Tom, 2026-12-30).
      // Sized to the timetable at about 160 cars a week, 1.2 times Junín's
      // flows and, with their longer trips, about twice its cars: each side
      // balances in and out, about 160 a week in from Buenos Aires (two
      // trains a day), 28 from SM-27, 21 from SM-26, 54 from San Juan and 57
      // from Mendoza. Invented, from the 1977 flows' shares
      // (docs/reference/palmira-traffic.md); retunable.
      const FLOWS = {
        wineTres:     { from: "tresPortenas", to: "laPaternal",    type: "tanque",    load: "wine",                    perWeek: 28 },
        wineRiv:      { from: "rivadavia",    to: "laPaternal",    type: "tanque",    load: "wine",                    perWeek: 21 },
        wineSanJuan:  { from: "sanJuan",      to: "laPaternal",    type: "tanque",    load: "wine",                    perWeek: 14 },
        wineRosario:  { from: "mendoza",      to: "rosario",       type: "tanque",    load: "wine",                    perWeek: 14 },
        cuyoRetiro:   { from: "mendoza",      to: "retiro",        type: "cubierto",  load: "fruit and wine in casks", perWeek: 14 },
        sanJuanRetiro: { from: "sanJuan",     to: "retiro",        type: "cubierto",  load: "fruit and wine in casks", perWeek: 10 },
        cuyoMercedes: { from: "mendoza",      to: "villaMercedes", type: "cubierto",  load: "fruit and wine in casks", perWeek: 5 },
        cuyoSanLuis:  { from: "sanJuan",      to: "sanLuis",       type: "cubierto",  load: "fruit and wine in casks", perWeek: 4 },
        limestone:    { from: "sanJuan",      to: "sanNicolas",    type: "bordeAlto", load: "limestone",               perWeek: 14 },
        merchMendoza: { from: "retiro",       to: "mendoza",       type: "cubierto",  load: "merchandise",             perWeek: 14 },
        merchSanJuan: { from: "retiro",       to: "sanJuan",       type: "cubierto",  load: "merchandise",             perWeek: 12 },
        merchRosario: { from: "rosario",      to: "mendoza",       type: "cubierto",  load: "merchandise",             perWeek: 10 },
      };
      // Each starting car's traffic, as at Junín: Track 3's for Retiro, the
      // rest a sort for the first shift.
      const START_TRAFFIC = {
        car1:  { flow: "wineRosario" },  car2:  { flow: "wineRosario" },  car3:  { flow: "wineTres" },
        car4:  { flow: "wineRosario" },  car5:  { flow: "cuyoRetiro" },   car6:  { flow: "cuyoRetiro" },
        car7:  { flow: "sanJuanRetiro" }, car8: { flow: "merchSanJuan" }, car9:  { flow: "limestone" },
        car10: { flow: "limestone" },    car11: { flow: "limestone" },    car12: { flow: "limestone" },
        car13: { flow: "wineTres" },     car14: { flow: "wineTres" },     car15: { flow: "wineTres" },
        car16: { flow: "wineTres" },     car17: { flow: "wineRiv" },      car18: { flow: "wineRiv" },
        car19: { flow: "wineRiv" },      car20: { flow: "wineSanJuan" },  car21: { flow: "wineSanJuan" },
        car22: { waybill: "stored" },    car23: { waybill: "stored", badOrder: "Brake rigging down" },
        car24: { flow: "merchRosario" },
      };
      // Road trains (#336; Tom, 2026-12-30; retunable): #336's timetable,
      // its numbers the game's in the San Martín's 55xx (FA's freight series
      // round Palmira in 1985, docs/reference/palmira-traffic.md), even
      // eastbound and odd westbound, as the trains from Buenos Aires (odd)
      // and to Retiro (even) run (analogue: FA's usual parity). Mendoza's
      // and San Juan's appear at, and vanish from, the west end, as Mendoza's
      // do at Junín and Rufino, arriving on Track 1 at its buffer. The
      // trains from Buenos Aires and Tres Porteñas run in at the east end
      // (`east`, by their way in ROAD_WAYS) into the South Yard, each onto
      // its own track (`track`), stopping clear of its far end; those for
      // Retiro, La Paternal, Rosario and Tres Porteñas run out at the east
      // end by the lead. SM-26's come and go across their junction
      // off-screen for now (implementation choice, retunable): their
      // junction faces east off the south lead, which no yard track but L1
      // reaches without reversing across both mains, so the local arrives on
      // L1 and leaves from Track 9 as Mendoza's do. Eastbound departures to
      // Buenos Aires and the ports take up to 30 cars (`maxCars`; Tom,
      // 2026-12-30); arrivals and the branch and west trains run shorter,
      // their fewest and most cars the game's.
      const TIMETABLE = [
        { id: "a5562", number: "5562", arrives: true,  from: "Mendoza",      side: "mendoza", at: 2 * HOUR,    minCars: 4, maxCars: 16 },
        { id: "d5561", number: "5561", arrives: false, to: "Mendoza",        block: "mendoza", at: 3.5 * HOUR, maxCars: 20 },
        { id: "a5501", number: "5501", arrives: true,  from: "Buenos Aires", side: "retiro",  at: 5.5 * HOUR,  east: "inS1", maxCars: 20 },
        { id: "d5522", number: "5522", arrives: false, to: "Tres Porteñas",  block: "sm27",   at: 7 * HOUR,    east: "sm27" },
        { id: "d5502", number: "5502", arrives: false, to: "Retiro",         block: "retiro", at: 8.5 * HOUR,  east: "retiro", maxCars: 30 },
        { id: "a5521", number: "5521", arrives: true,  from: "Tres Porteñas", side: "sm27",   at: 10 * HOUR,   east: "inSm27", minCars: 3 },
        { id: "d5532", number: "5532", arrives: false, to: "Rivadavia",      block: "sm26",   at: 12 * HOUR },
        { id: "a5542", number: "5542", arrives: true,  from: "San Juan",     side: "sanJuan", at: 13 * HOUR,   minCars: 4, maxCars: 16 },
        { id: "d5541", number: "5541", arrives: false, to: "San Juan",       block: "sanJuan", at: 15.5 * HOUR, maxCars: 20 },
        { id: "a5503", number: "5503", arrives: true,  from: "Buenos Aires", side: "retiro",  at: 17.5 * HOUR, east: "inS2", maxCars: 20 },
        { id: "d5504", number: "5504", arrives: false, to: "Rosario",        block: "ports",  at: 19 * HOUR,   east: "ports", maxCars: 30 },
        { id: "a5531", number: "5531", arrives: true,  from: "Rivadavia",    side: "sm26",    at: 21 * HOUR,   track: "l1", minCars: 2 },
        { id: "d5506", number: "5506", arrives: false, to: "La Paternal",    block: "laPaternal", at: 23.5 * HOUR, east: "laPaternal", maxCars: 30 },
      ];
      // The routes the station sets and locks for a road train at the east
      // end, as at Junín. With trains on the left (#335), a train from
      // Buenos Aires runs in on the south main and over the east crossover
      // (P71, P70) onto the north main, then into the South Yard at P68; one
      // from Tres Porteñas off SM-27 at P69 the same way in. Departures leave
      // their track by the east ladder and the lead onto the north main at
      // P57, and run out east on it, Tres Porteñas's turning onto SM-27 at
      // P69. A departure's road loco comes from the depot, off the map to
      // the west: along the north main through the station to beyond the
      // crossover at P58, where it reverses, then back over P57 and along
      // the lead onto its train. The game's reading of the map; retunable.
      const ROAD_LOCO = "rsd16";
      const EAST_OUT = { P51: "lead_7", P55: "lead_12", P57: "lead_15", P58: "main_5", P68: "main_6" };
      const SHED_OUT = { from: "mainWestEnd", stop: { clearOf: "P58" }, set: { P57: "main_2", P58: "main_5" } };
      const TO_TRACK = {
        yard5:  { P19: "yard5_13", P26: "P19P26_5", P27: "lead_2" },
        yard6:  { P5: "yard6_3", P21: "yard6_16", P23: "P21P23_2", P24: "P23P24_2", P25: "P25P27_1", P27: "P25P27_7" },
        yard7:  { P21: "yard7_13", P23: "P21P23_2", P24: "P23P24_2", P25: "P25P27_1", P27: "P25P27_7" },
        yard10: { P4: "yard10_2", P8: "yard10_5", P20: "yard10_15", P22: "P20P22_2", P24: "P22P24_4", P25: "P25P27_1", P27: "P25P27_7" },
      };
      const shed = (track, last) => [SHED_OUT, { from: "mainEastEnd", track, stop: "cut", set: { ...TO_TRACK[track], ...EAST_OUT, ...last } }];
      const out = (track, last) => [track === "yard10" ? { from: "yard10End", stop: "edge", set: { ...TO_TRACK[track], ...EAST_OUT, ...last } }
        : { track, stop: "edge", set: { ...TO_TRACK[track], ...EAST_OUT, ...last } }];
      const MAIN_OUT = { P69: "main_9", P70: "main_11" };
      const FROM_EAST = { P71: "eastCrossover_3", P70: "eastCrossover_1", P69: "main_9", P68: "P67P68_5" };
      const ROAD_ROUTES = {
        inS1:    [{ from: "southMainEastEnd", track: "s1", stop: "buffer", set: { ...FROM_EAST, P67: "s1_4" } }],
        inS2:    [{ from: "southMainEastEnd", track: "s2", stop: "buffer", set: { ...FROM_EAST, P67: "P66P67_2", P66: "s2_7" } }],
        inSm27:  [{ from: "sm27End", track: "s3", stop: "buffer",
                    set: { P69: "sm27_1", P68: "P67P68_5", P67: "P66P67_2", P66: "P65P66_2", P65: "s3_7" } }],
        outRetiro: out("yard6", MAIN_OUT),          shedRetiro: shed("yard6", MAIN_OUT),
        outPaternal: out("yard7", MAIN_OUT),        shedPaternal: shed("yard7", MAIN_OUT),
        outPorts: out("yard5", MAIN_OUT),           shedPorts: shed("yard5", MAIN_OUT),
        outSm27: out("yard10", { P69: "sm27_1" }),  shedSm27: shed("yard10", MAIN_OUT),
      };
      // A refused arrival is held at the first station out: Alto Verde on the
      // main, where the double track ends (docs/reference/palmira-yard.md),
      // and Gurruchaga on SM-27. Each way of the trains in names the South
      // Yard track it comes onto; a way of the trains out, none.
      const ROAD_WAYS = {
        inS1:       { in: "inS1",   track: "s1", holdAt: "Alto Verde", via: "over the east crossover" },
        inS2:       { in: "inS2",   track: "s2", holdAt: "Alto Verde", via: "over the east crossover" },
        inSm27:     { in: "inSm27", track: "s3", holdAt: "Gurruchaga", via: "off SM-27" },
        retiro:     { out: "outRetiro",   shed: "shedRetiro",   via: "by the lead and the north main" },
        laPaternal: { out: "outPaternal", shed: "shedPaternal", via: "by the lead and the north main" },
        ports:      { out: "outPorts",    shed: "shedPorts",    via: "by the lead and the north main" },
        sm27:       { out: "outSm27",     shed: "shedSm27",     via: "by the lead and SM-27" },
      };
      // Through trains on the double main (#336; #381), on the left (RITO
      // art. 248; #335): eastbound on the north main, westbound on the south.
      // The fuel oil, Luján de Cuyo to San Lorenzo, is Rufino's trains run
      // back to their refinery, the same numbers, two a day each way, each
      // standing 20 minutes at the station for inspection (#336, Assumed).
      // The crude, Malargüe to Luján de Cuyo (#336, the 1985 captions; the
      // count invented), one a day each way, stands an hour for a crew change
      // and inspection: the loaded train in from the east over the east
      // crossover into the South Yard, on S4, then on west by the South
      // Yard's lead, the lead and Track 2; the empties in from the west by
      // Track 2, standing beside the station, then on east by the lead and
      // the north main. El Aconcagua stands at the platform. Times are the
      // game's: Rufino's runs of the same trains brought here at about 40
      // km/h (70 for the Aconcagua), kept clear of the road trains at the
      // east end. Numbers the game's too: 72xx for the crude. Retunable.
      const THROUGH_TIMETABLE = [
        { id: "f7103", number: "7103", from: "Luján de Cuyo", to: "San Lorenzo", enters: "west", at: 1 * HOUR,     consist: "fuelOil",
          stand: "inspection" },
        { id: "p565",  number: "565",  name: "Aconcagua", from: "Retiro", to: "Mendoza", enters: "east", at: 2.25 * HOUR,
          consist: "aconcagua", passenger: true, route: "south", stand: "passengers" },
        { id: "f7104", number: "7104", from: "San Lorenzo", to: "Luján de Cuyo", enters: "east", at: 8.75 * HOUR,  consist: "fuelOil",
          route: "south", stand: "inspection" },
        { id: "c7201", number: "7201", from: "Malargüe",    to: "Luján de Cuyo", enters: "east", at: 11 * HOUR,    consist: "crude",
          route: "crudeLoaded", stand: "crewAndInspection" },
        { id: "p566",  number: "566",  name: "Aconcagua", from: "Mendoza", to: "Retiro", enters: "west", at: 13 * HOUR,
          consist: "aconcagua", passenger: true, stand: "passengers" },
        { id: "f7101", number: "7101", from: "Luján de Cuyo", to: "San Lorenzo", enters: "west", at: 14 * HOUR,    consist: "fuelOil",
          stand: "inspection" },
        { id: "c7202", number: "7202", from: "Luján de Cuyo", to: "Malargüe",   enters: "track2", at: 15.5 * HOUR, consist: "crude",
          route: "crudeEmpty", stand: "crewAndInspection" },
        { id: "f7102", number: "7102", from: "San Lorenzo", to: "Luján de Cuyo", enters: "east", at: 20 * HOUR,    consist: "fuelOil",
          route: "south", stand: "inspection" },
      ];
      // Each make-up: the fuel oil as at Rufino, an RSD-16 and 22 tanks; the
      // crude an RSD-16 and 20 tanks, to stand on S4 clear of its fouling
      // points; the Aconcagua as at Junín and Rufino. Retunable.
      const THROUGH_CONSISTS = {
        aconcagua: { loco: "rsd16", cars: ["coachF", "coachCT", "coachCT", "coachP", "coachP", "coachR", "coachPA"] },
        fuelOil: { loco: "rsd16", cars: Array(22).fill("tanque") },
        crude: { loco: "rsd16", cars: Array(20).fill("tanque") },
      };
      // Each edge a through train comes in at, and the station behind it
      // where one refused line clear waits: Alto Verde on the south main
      // east, as for the road trains; Barcala on the north main west and on
      // Track 2, the next block station that way in 2004 (FA's own not
      // found; docs/reference/fa-double-track.md).
      const THROUGH_EDGES = {
        east: { node: "southMainEastEnd", station: "Alto Verde" }, west: { node: "mainWestEnd", station: "Barcala" },
        track2: { node: "yard2End", station: "Barcala" },
      };
      // The routes of the trains off the north main: along the south main,
      // every switch lying for it; the loaded crude over the east crossover,
      // through the South Yard's east ladder onto S4, then out by its west
      // ladder, the lead and Track 2 (the lead's own line west); the empties
      // by Track 2 and the lead, every switch it faces lying for it.
      const THROUGH_ROUTES = {
        south:       { set: {}, stand: "southMain" },
        crudeLoaded: { set: { P71: "eastCrossover_3", P68: "P67P68_5", P67: "P66P67_2", P66: "P65P66_2", P65: "s4_5",
                              P51: "lead_7", P27: "lead_2", P26: "yard2_2" }, stand: "s4" },
        crudeEmpty:  { set: {}, stand: "yard2" },
      };
      const YARD_NAME = "Palmira, east end";
      const STATION = { name: "Palmira", x: 2, y: 12 };
      const HOME = "palmira";
      // The lines out of Palmira to their next junction (#52), for the Map's
      // outermost step (#53). Generated by tools/rail_network.py game from
      // docs/reference/rail-network-palmira.geojson: OSM, simplified to
      // 200 m, in the yard's metres. `closed` lines had stopped by the
      // game's years. Don't edit by hand.
      const NETWORK_LINES = [
        { id: "SM-D", to: "José Néstor Lencinas", km: 53.2,
          points: [[2846, 3], [11030, -1], [12364, -302], [30149, -137], [40077, -561], [55938, -2076]] },
        { id: "SM-D", to: "Fray Luis Beltrán", km: 6.0,
          points: [[-2983, 0], [-8963, 877]] },
        { id: "SM-26", to: "2 km from Alto Verde", km: 41.6,
          points: [[1204, 2588], [1007, 5236], [1228, 7669], [2314, 10551], [2956, 14106], [3297, 14494], [4865, 14847], [11640, 10148], [17381, 9104], [22913, 6894], [23515, 6011], [23952, 135], [24395, -187]] },
        { id: "SM-27", to: "Tres Porteñas", km: 23.4,
          points: [[2812, -294], [4529, -2040], [6014, -13128], [5664, -13992], [6183, -17736], [5697, -21016], [4824, -22469]] },
        { id: "SM-28", to: "Espejo", km: 26.1,
          points: [[-2983, 0], [-10547, 979], [-12513, -58], [-16129, -1029], [-21263, -3082], [-29423, -7003], [-30660, -6812], [-32295, -8193], [-33297, -8406]] },
      ];

      const SAVE_NAME = "palmira";
      const YARD_ABOUT = "Where Mendoza's trains are made up: trains from Buenos Aires into the South Yard, wine off the branches, and long trains out east.";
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
    palmira: [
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
