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
  // tonnes, and FA's paint for it (NEFA 560–562): a body colour, and a
  // tank's band. Figures, their status and sources:
  // docs/reference/fa-freight-cars.md. Every car length, and the tares and
  // loads marked there as estimates, are Unconfirmed; retunable. Colours
  // are FA's, lightened where FA's black would vanish on the black yard.
  // The Materfer coach body (#77; docs/reference/aconcagua.md): light grey
  // with a thin red stripe under the windows, dark blue ends. Its length
  // and tare are Assumed (no source; European coaches of the era), and its
  // bearings Unconfirmed. Retunable.
  const MATERFER_COACH = { coach: true, length: 25, tare: 45, carga: 0, axles: 4, bearing: "roller",
                           colour: "#c9c5ca", stripe: "#c23b2e", stripeShare: 0.1, ends: "#1d3561" };
  const VEHICLE_TYPES = {
    // The yard engine (#117): an ALCo RSD-35, the San Martín's light
    // branch-and-local loco, C-C with all six axles driven. Its figures are
    // estimates from its weight and its sister, the Renfe 313
    // (docs/reference/diesel-traction.md): `power` at the rail (W),
    // `starting` and `continuous` pull (N), the share of its weight on
    // `driven` axles, its fuel `tank` (L) and burn in the top notch and at
    // idle (L/h). Its length is a placeholder; its paint is FA's, as on
    // the RSD-16 (Unconfirmed for the RSD-35). `cab`: the cab's span in
    // metres back from the cab end, behind its short hood (Assumed).
    rsd35:     { loco: true, name: "ALCo RSD-35", length: 14, mass: 79e3, axles: 6, bearing: "roller", colour: "#e3a12a",
                 stripe: "#c23b2e", stripeShare: 0.22, cab: [2.2, 4.6],
                 traction: { power: 895e3 * 0.8, starting: 0.25 * 79e3 * G, continuous: 120e3, driven: 1, tank: 2500,
                             topBurn: 1200 * 157.6 / 1000 / DIESEL_DENSITY, idleBurn: 8 } },
    // The Aconcagua's loco (#77), and the through freights' (Tom,
    // 2026-11-24): FA yellow-orange, its red lower band showing along the
    // sides. docs/reference/locomotives.md. The game drives it.
    rsd16:     { loco: true, name: "ALCo RSD-16", length: 17.1, mass: 108e3, axles: 6, bearing: "roller", colour: "#e3a12a",
                 stripe: "#c23b2e", stripeShare: 0.22 },
    cubierto:  { name: "Vagón cubierto",  code: "26", length: 15.5, tare: 21, carga: 50, axles: 4, bearing: "plain", colour: "#a2a5a3" },
    tolva:     { name: "Tolva cerealera", code: "75", length: 15,   tare: 21, carga: 58, axles: 4, bearing: "plain", colour: "#a2a5a3" },
    bordeAlto: { name: "Borde alto",      code: "54", length: 14,   tare: 20, carga: 60, axles: 4, bearing: "plain", colour: "#a2a5a3" },
    plataforma: { name: "Plataforma",     code: "68", length: 19.5, tare: 19, carga: 61, axles: 4, bearing: "plain", colour: "#c9a634" },
    tanque:    { name: "Vagón tanque",    code: "82", length: 14,   tare: 21, carga: 50, axles: 4, bearing: "plain", colour: "#3a3c40", band: "#e2b420" },
    // Passenger coaches (#77): one Materfer body, a kind for each FA code.
    coachF:    { ...MATERFER_COACH, name: "Furgón",          code: "F" },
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
      // The turntable does not turn; its spur is a dead end. Source and method:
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
      // it starts set to. A node with only one segment is the end of track, with
      // a buffer stop, unless it is in MAP_EDGES.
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
      // `s` metres along `segment`.
      const FUEL_POINT = { segment: "turntableSpur_5", s: 4 };

      // Operations (docs/design/). The yard tracks, numbered from the main-line
      // side, each with its switch, its segments from the switch to the buffer,
      // and the block it holds; track 3 holds none, as the arrival track (#49).
      // The Retiro and Mendoza blocks' tracks are where their departures are
      // built. The rest of the track holds no block: the fan and the turntable
      // spur are for locos, the lead (the head-shunt) and the ladder for
      // switching, the main line and its crossover for trains, and the two
      // short tracks aren't used. Two east-throat tracks, off the lead, are
      // the industries' (INDUSTRIES): their real use is unknown, so giving
      // them to the elevator and the shed is the game's liberty (#84). Their
      // `number` is the letter on their disc. Both leave T2 away from the yard,
      // so the loco, which leaves a yard track at the lead end of its cars,
      // reaches them ahead of its cars: `runRound` is the switch it runs round
      // them by first, the wye's (#132). PLACES names those for the player, by track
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
      };
      const ARRIVAL_TRACK = "yard3";
      // Where another crew clears a car off the arrival track to when its own
      // block's track is blocked or full (#130), so the next arrival can come
      // in; a later sort moves it on. Implementation choice, retunable.
      const ARRIVAL_OVERFLOW = "storage";
      const PLACES = [
        { name: "the head-shunt", tracks: ["lead"] },
        { name: "the fan", tracks: ["fan1", "fan2", "fan3", "fan4", "fan5", "fan6", "fan7", "fan8", "turntableSpur",
          "J10J12", "J11J13", "J13J14", "J13J15", "J14J16", "J14J18", "J15J17", "J17J19"] },
        { name: "a short track", tracks: ["stub1", "stub2"] },
        { name: "the east throat", tracks: ["T2T1"] },
        { name: "the main line", tracks: ["main", "crossover"] },
      ];
      // The running tracks (vías de corrida, RITO art. 26): the track trains
      // run on, as against the yard's tracks for switching and storing.
      const RUNNING_TRACKS = ["main", "crossover"];
      // Blocks, in the order the job sheet lists them. A block in `block`
      // order stands with its cars' destinations in the order of `groups`,
      // from the ladder end; one with ordering `none` only needs its cars there,
      // and one in `exact` order each car on its own spot.
      const BLOCKS = {
        retiro:  { name: "Retiro",    ordering: "block", groups: ["ohiggins", "membrillar", "retiro"] },
        mendoza: { name: "Mendoza",   ordering: "none" },
        local:   { name: "Local",     ordering: "none" },
        empties: { name: "Empties",   ordering: "none" },
        storage: { name: "Storage",   ordering: "none" },
        repair:  { name: "Bad order", ordering: "none" },
        elevator: { name: "Elevator", ordering: "none" },
        shed:    { name: "Goods shed", ordering: "exact" },
      };
      // The industries at Junín (#84), each on its track, both invented: the
      // one rail-served industry found at Junín, Molinos Tassara, stood off the
      // map, and is a station of its own in DESTINATIONS (#45, #105). A
      // flow with `atJunin` loads or unloads at that industry; the rest at
      // Junín stay the shift-change placeholder. `spot` is what a spot is
      // called there. The elevator's cars stand on any spot; at the shed, a
      // car is set out at its consignee's door.
      const INDUSTRIES = {
        elevator: { name: "the elevator",   short: "Elevator",   track: "throat1", spot: "spot", workTime: null },
        shed:     { name: "the goods shed", short: "Goods shed", track: "throat2", spot: "door", workTime: SHED_WORK_TIME },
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
        stored:     { name: "Storage",            block: "storage" },
        tassara:    { name: "Molinos Tassara",    block: "local",   away: 2 * DAY, westEnd: true },
      };
      // The traffic plan (#50): each flow carries `load` in cars of kind
      // `type` from one station to another, `perWeek` loaded cars a week, and
      // each car goes back empty to where it was loaded. Stations are
      // DESTINATIONS off the map, or "junin". Sized to what the timetable can
      // carry: each side balances in and out; the Retiro side, about 120
      // cars a week each way, needs both its departures (#105). FA's bulk (wine in tank trains, most grain) moved
      // in through trains; these are wagonload. Estimates, retunable; Tom's
      // calls of 2026-10-12, docs/decisions.md.
      const FLOWS = {
        grainJunin:   { from: "junin",   to: "retiro",     type: "tolva",     load: "grain",                   perWeek: 20, atJunin: "elevator" },
        grainVedia:   { from: "vedia",   to: "retiro",     type: "tolva",     load: "grain",                   perWeek: 20 },
        wineTanks:    { from: "mendoza", to: "retiro",     type: "tanque",    load: "wine",                    perWeek: 10 },
        fruitMendoza: { from: "mendoza", to: "retiro",     type: "cubierto",  load: "fruit and wine in casks", perWeek: 6 },
        wineJunin:    { from: "mendoza", to: "junin",      type: "cubierto",  load: "wine in casks",           perWeek: 10, atJunin: "shed" },
        merchMendoza: { from: "retiro",  to: "mendoza",    type: "cubierto",  load: "merchandise",             perWeek: 22 },
        merchJunin:   { from: "retiro",  to: "junin",      type: "cubierto",  load: "merchandise",             perWeek: 16, atJunin: "shed" },
        fuelJunin:    { from: "retiro",  to: "junin",      type: "tanque",    load: "fuel",                    perWeek: 8 },
        lotsVedia:    { from: "junin",   to: "vedia",      type: "cubierto",  load: "small lots",              perWeek: 8, atJunin: "shed" },
        lotsOHiggins: { from: "junin",   to: "ohiggins",   type: "cubierto",  load: "small lots",              perWeek: 4, atJunin: "shed" },
        materials:    { from: "junin",   to: "membrillar", type: "bordeAlto", load: "materials",               perWeek: 4 },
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
      // `east`, run in and out over the crossover on ROAD_ROUTES (#78).
      const TIMETABLE = [
        { id: "a1101", number: "1101", arrives: true, from: "Retiro",  side: "retiro",   at: 7 * HOUR, east: true },
        { id: "d1102", number: "1102", arrives: false, to: "Retiro",  block: "retiro",   at: 9 * HOUR, east: true },
        { id: "d1202", number: "1202", arrives: false, to: "Mendoza", block: "mendoza",  at: 12.5 * HOUR },
        { id: "a1203", number: "1203", arrives: true, from: "Mendoza", side: "mendoza",  at: 15 * HOUR },
        { id: "d1104", number: "1104", arrives: false, to: "Retiro",  block: "retiro",   at: 20.5 * HOUR, east: true },
        { id: "a1105", number: "1105", arrives: true, from: "Retiro",  side: "retiro",   at: 23 * HOUR, east: true },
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

      // Through trains (#56, #77): they pass on the main without working the
      // yard. `enters` is the edge of the map they come in at: from Retiro the
      // east, from Mendoza the west, the station side. `at` is when the head
      // reaches that edge. `consist` is the train's make-up in
      // THROUGH_CONSISTS, a freight's cars loaded. A `passenger` train gets no
      // conditional line clear at night (#104). Numbers and freight times are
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
      const YARD_NAME = "Junín, east end";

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
        FUEL_POINT, YARD_TRACKS, ARRIVAL_TRACK, ARRIVAL_OVERFLOW, PLACES, RUNNING_TRACKS,
        BLOCKS, INDUSTRIES, DESTINATIONS, FLOWS, START_TRAFFIC, TIMETABLE, ROAD_LOCO,
        ROAD_ROUTES, THROUGH_TIMETABLE, THROUGH_CONSISTS, THROUGH_EDGES, YARD_NAME,
        NETWORK_LINES, SAVE_NAME, YARD_ABOUT
      };
    })(),
  };

  // The yard being played: the one last chosen (#22), stored by PERSISTENCE
  // under LAST_YARD_KEY, or the first in YARDS. The benchmark page
  // (index.html?bench) always plays the first.
  const LAST_YARD_KEY = "switching-game.last-yard";
  const YARD_ID = (() => {
    let id = null;
    try { if (!new URLSearchParams(location.search).has("bench")) id = localStorage.getItem(LAST_YARD_KEY); } catch (e) { /* storage blocked */ }
    return YARDS[id] ? id : Object.keys(YARDS)[0];
  })();
  const {
    NORTH, NODES, SEGMENTS, SWITCHES, MAP_EDGES, CARS, START_TRAINS, PLAYER_LOCO, FUEL_POINT,
    YARD_TRACKS, ARRIVAL_TRACK, ARRIVAL_OVERFLOW, PLACES, RUNNING_TRACKS, BLOCKS, INDUSTRIES,
    DESTINATIONS, FLOWS, START_TRAFFIC, TIMETABLE, ROAD_LOCO, ROAD_ROUTES, THROUGH_TIMETABLE,
    THROUGH_CONSISTS, THROUGH_EDGES, YARD_NAME, NETWORK_LINES, SAVE_NAME
  } = YARDS[YARD_ID];
