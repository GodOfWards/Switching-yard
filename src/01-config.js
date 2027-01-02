  // ==================================================
  // CONFIG
  // ==================================================
  const GAME_CONFIG = { VERSION: "0.44.16" };
  const STEP_SECONDS = 1 / 60;          // fixed simulation step
  const MAX_STEPS_PER_FRAME = 5;        // drop time rather than spiral after a stall
  const VIEW_MARGIN = 8;                // metres of ground kept around the yard
  const ZOOM_LEVELS = [1.2, 2.4, 4, 6, 9, 12]; // px per metre, whatever the map's size (#53); the closest two let a coupling or a switch be seen up close (#224); retunable
  const START_ZOOM = 1;                 // play starts zoomed in, following the loco; an index into ZOOM_LEVELS; retunable
  const MAP_STEPS = 3;                  // the Map's steps out: the yard, the yard as lines, the lines out of Junín (#53)
  const MAP_WIDEN_MAX = 3;              // the Map's yard step widens across the yard up to this many times; retunable
  const DRAG_START_PX = 8;              // CSS px a press moves before it pans instead of tapping
  const TAP_RADIUS_PX = 32;             // CSS px from a switch or coupling that a tap counts; retunable (a fingertip)
  // The play view's twist (#96; Tom, 2026-12-26): two fingers turn it once
  // they have turned TWIST_START, and lifted within TWIST_SNAP of the
  // automatic turn it snaps back to it. A tap within NORTH_TAP_PX of the
  // north arrow's middle puts it back. Retunable.
  const TWIST_START = 8 * Math.PI / 180;    // rad
  const TWIST_SNAP = 6 * Math.PI / 180;     // rad
  const NORTH_TAP_PX = 24;                  // CSS px: a thumb-sized target round a small arrow
  // The camera leads the loco (#407; Tom, 2027-01-01): following, while the
  // loco runs faster than CAMERA_LEAD_MOVING the view eases ahead of it, in
  // the direction it moves, to CAMERA_LEAD_SHARE of the way from the middle
  // of the screen to its edge that way, with a time constant of
  // CAMERA_LEAD_EASE seconds of the game's clock. Standing, the lead holds.
  // A move of more than CAMERA_LEAD_JUMP times what the loco can run in
  // the time, or over more clock than a frame runs (MAX_STEPS_PER_FRAME),
  // is a jump (a skip, a new yard), not a run. All retunable.
  const CAMERA_LEAD_SHARE = 0.4;
  const CAMERA_LEAD_EASE = 1.5;             // s
  const CAMERA_LEAD_MOVING = 0.3;           // m/s, about 1 km/h: a coupling creep still leads
  const CAMERA_LEAD_JUMP = 2;
  // Close switches (#23): a tap with a second switch in reach, at most
  // SWITCH_MENU_SLACK_PX farther than the nearest, opens a menu of them
  // rather than throwing the nearest. After any throw the switch's name and
  // new position show beside it for SWITCH_FLASH_SECONDS of screen time
  // (Tom, 2026-12-24). Both retunable.
  const SWITCH_MENU_SLACK_PX = 12;
  const SWITCH_FLASH_SECONDS = 2;
  // The dev overlay (#42): a long press of DEV_PRESS_SECONDS on the version
  // number turns it on or off. Its labels are DEV_LABEL_PX high; the
  // panel's live stateProblems() runs every DEV_PROBLEMS_SECONDS, as it
  // checks the whole yard. All retunable.
  const DEV_PRESS_SECONDS = 1;
  const DEV_LABEL_PX = 11;
  const DEV_PROBLEMS_SECONDS = 1;
  // The HUD's words (#393): the job chip, the Jobs button, the open sheet,
  // the main-line chip and the car card's text are worked out again every
  // HUD_REFRESH_SECONDS of screen time, and on the frame after any press,
  // tap or key, so the player's own action is answered at once and what
  // changes by itself (a car rolling to its place) shows on the first
  // frame at or after this, so up to a frame later than it. What moves (a
  // menu over its coupling, the engine panel's gauges) is still placed
  // every frame. Kept at 0.2 s (Tom, 2027-01-01); retunable.
  const HUD_REFRESH_SECONDS = 0.2;
  // Switch names in play and on the Map's yard steps (#139): SWITCH_NAME_PX
  // high in play, SWITCH_NAME_MAP_PX on the Map, where each name also
  // keeps SWITCH_NAME_MAP_GAP px clear of the names above and below it,
  // so stacked ones don't run together (#355); a name with no room for
  // that is left out. Retunable.
  const SWITCH_NAME_PX = 12;
  const SWITCH_NAME_MAP_PX = 10;
  const SWITCH_NAME_MAP_GAP = 2;
  const GAUGE = 1.676;                  // m, Argentine broad gauge (Junín's)
  const TIE_SPACING = 0.65;             // m between tie centres; approximate
  const TIE_LENGTH = 2.75;              // m; approximate
  const TRACK_DETAIL_K = 4;             // px per metre at which track is drawn as rails and ties; retunable
  // Rolling stock (#169; Tom, 2026-12-26): below STOCK_SHAPE_K px per
  // metre each vehicle is one bar; from it, its kind's outline and paint;
  // from STOCK_DETAIL_K, walkways, chevrons, roof hatches and the like.
  // The play zoom (2.4) draws the outline. Both retunable.
  const STOCK_SHAPE_K = 2;
  const STOCK_DETAIL_K = 4;
  const SWITCH_DIM_LENGTH = 25;         // m of the unset leg faded past a switch, at close zoom (#29); retunable
  const SWITCH_DIM_STEPS = 5;           // steps the fade is drawn in
  // The turntable (#21; Tom, 2026-12-26): a loco is turned end for end in
  // about two game minutes. Retunable.
  const TURNTABLE_TURN_SECONDS = 2 * 60;
  const G = 9.81;                       // m/s²

  // Diesel-electric traction (#117; docs/design/traction.md, figures in
  // docs/reference/diesel-traction.md). A loco's own figures (power at the
  // rail, starting and continuous pull, fuel) are its kind's `traction` in
  // WORLD DATA; these are the rules every loco follows. The reverser sets
  // the pull's direction (cab end first is forward). The throttle has
  // THROTTLE_NOTCHES notches above idle, each a share of full power; the
  // load, a share of full, builds toward the notch's over about
  // LOAD_UP_SECONDS and falls over about LOAD_DOWN_SECONDS. At load `l`
  // the loco asks for the lesser of the notch's cap, starting pull × √l,
  // and its power, l × power at the rail / speed. Asking for more than the
  // rail's grip, ADHESION × the weight on the driven axles, slips the
  // wheels: the load drops until it asks for SLIP_SHARE of the grip, and
  // holds there until the throttle is notched down or sand goes on.
  const THROTTLE_NOTCHES = 8;
  const NOTCH_POWER = [0.07, 0.13, 0.27, 0.38, 0.48, 0.64, 0.87, 1];  // N1–N8, an EMD 16-645 on test (NSW EPA); Assumed for the ALCO 251
  const LOAD_UP_SECONDS = 4;            // the load's lag toward its target (the notch's, capped by the rpm): within 5 % in this time once the target stands; Assumed, retunable
  const LOAD_DOWN_SECONDS = 1;          // Assumed, retunable
  // The engine's speed (#239; Tom, 2026-12-28: pull follows the rpm).
  // Each notch sets the governor's rpm: idle and notch 1 at ENGINE_RPM's
  // first, notch 8 at its second, evenly between. The rpm runs toward it
  // at up to ENGINE_RAMP_UP or ENGINE_RAMP_DOWN, easing in and out: its
  // rate changes by at most ENGINE_RAMP_EASE each second (stopping at
  // once when turned back) and is capped at √(2 × EASE × the gap) near
  // the notch's (Open Rails' curve): about 3.6 s a notch, 12.6 s idle to
  // full (docs/reference/diesel-sound.md). Out of fuel it runs down to a
  // stop. The load can't pass the power of where the rpm has got to
  // (NOTCH_POWER read between notches, and down to nothing below idle),
  // so on a notch-up the pull comes as the engine runs up; coming down,
  // the load drops at once and the rpm sinks slowly. The range and rates
  // are invented, near an ALCo 251's; all retunable.
  const ENGINE_RPM = [400, 1025];
  const ENGINE_RAMP_UP = 60;            // rpm/s
  const ENGINE_RAMP_DOWN = 45;          // rpm/s
  const ENGINE_RAMP_EASE = 25;          // rpm/s²
  // The engine's start (#310; Tom, 2026-12-29), while Start is held on
  // the cab panel below (#311). The main generator cranks it, spinning
  // up at ENGINE_CRANK_SPINUP to ENGINE_CRANK_RPM and then turning on to
  // ENGINE_CATCH_RPM in ENGINE_CRANK_SECONDS. There it catches, and runs rough, misfiring,
  // up to ENGINE_ROUGH_RPM in ENGINE_ROUGH_SECONDS, then the governor
  // takes it on to idle at the ramp above: about 13 s in all, against
  // 45–60 s in two RSD-35 recordings (docs/reference/diesel-sound.md),
  // shortened for play. Cranking, it gives no power; from the catch, the
  // power the rpm allows. The figures are invented within the recordings';
  // all retunable.
  const ENGINE_CRANK_RPM = 110;
  const ENGINE_CRANK_SPINUP = 110;      // rpm/s
  const ENGINE_CATCH_RPM = 150;
  const ENGINE_CRANK_SECONDS = 4;
  const ENGINE_ROUGH_RPM = 250;
  const ENGINE_ROUGH_SECONDS = 4;
  const ENGINE_CATCH_FIRING = 0.5;      // the share of firings that burn at the catch, rising to all at idle
  // The cab panel that starts and stops it (#311; Tom, 2026-12-30;
  // docs/reference/locomotive-start-up.md). Five controls, worked in
  // order: the battery, the fuel pump, the engine control (Idle or Run),
  // Start, held, and Stop, held. The fuel pump's pressure fills from
  // none to full in FUEL_PUMP_SECONDS ("a couple of seconds": Tom), and
  // the engine fires only on FUEL_PRESSURE_FIRES of it. Oil pressure
  // follows the rpm, a share of its running pressure at idle and above,
  // OIL_SECONDS behind; the low oil light is lit below OIL_LIGHT_SHARE
  // of it, 35 psi of the 55–60 an ALCo 251 runs at (RS-11 manual,
  // 1959). Start is held until that light goes out, and the engine then
  // holds by itself; let go sooner and it stops. Stop is held until the
  // light comes on again. The cooling water warms at idle by
  // WATER_WARM_RATE, from WATER_COLD_C to WATER_WARM_C in
  // WARM_UP_SECONDS, up to WATER_RUN_C, and the throttle stays at idle
  // until it reaches WATER_WARM_C (120 °F, RS-11 1959, "before notching
  // up"). A stopped engine's water cools toward WATER_COLD_C with time
  // constant WATER_COOL_SECONDS. The 49 °C and 35 psi are sourced for
  // the RS-11; the minute is Tom's; the rest is invented. All retunable.
  const FUEL_PUMP_SECONDS = 2;
  const FUEL_PRESSURE_FIRES = 0.5;      // share of full fuel pressure the engine fires on; invented
  const OIL_SECONDS = 1;                // invented
  const OIL_LIGHT_SHARE = 35 / 58;      // 35 psi of about 58 running (RS-11 1959: 55–60)
  const WATER_COLD_C = 15;              // °C, a cold engine's water: the pampa's yearly mean, about; Assumed
  const WATER_WARM_C = 49;              // °C, 120 °F (RS-11 1959)
  const WATER_RUN_C = 75;               // °C, warm at work; Assumed
  const WARM_UP_SECONDS = 60;           // cold to WATER_WARM_C at idle; Tom, "about a minute"
  const WATER_WARM_RATE = (WATER_WARM_C - WATER_COLD_C) / WARM_UP_SECONDS;  // °C/s
  const WATER_COOL_SECONDS = 3 * 3600;  // a stopped engine's: invented, so it stays warm through a short wait
  const engineNotchRpm = n => ENGINE_RPM[0] + (n - 1) / (THROTTLE_NOTCHES - 1) * (ENGINE_RPM[1] - ENGINE_RPM[0]);
  // Where `rpm` lies among the notches: 0 at idle and notch 1, up to
  // THROTTLE_NOTCHES − 1 at full; below idle, negative.
  const engineNotchAt = rpm => (rpm - ENGINE_RPM[0]) / (ENGINE_RPM[1] - ENGINE_RPM[0]) * (THROTTLE_NOTCHES - 1);
  // The rpm's share between idle and full: 0 at idle (and below), 1 at full.
  const engineShare = rpm => Math.max(0, Math.min(1, engineNotchAt(rpm) / (THROTTLE_NOTCHES - 1)));
  const LOCO_MAX_SPEED = 8;             // m/s (29 km/h); a yard limit, not the loco's own; pull fades to nothing over the last GOVERNOR_BAND
  const GOVERNOR_BAND = 1;              // m/s
  const ADHESION = { dry: 0.25, sanded: 0.35 };  // usable share of the weight on drivers at a stand (EMD); the rail is always dry for now (Tom)
  // The grip falls as speed rises, by the shape of Curtius and Kniffler's
  // curve, μ = 0.161 + 7.5 / (v + 44) with v in km/h, scaled so it is
  // ADHESION at a stand (Tom, 2026-11-24): about 90 % of it at 10 km/h,
  // 83 % at 21 km/h. The curve is Secondary; scaling it to EMD's usable
  // figure is Assumed, retunable.
  const curtiusKniffler = kmh => 0.161 + 7.5 / (kmh + 44);
  const ADHESION_AT_SPEED = speed => curtiusKniffler(Math.abs(speed) * 3.6) / curtiusKniffler(0);  // speed in m/s
  const SLIP_SHARE = 0.6;               // a slipping loco's pull, as a share of the grip; Assumed, retunable
  const SAND_BOX_SECONDS = 20 * 60;     // s of sanding a full box holds; Assumed, retunable
  // Traction motor heat, `heat` per loco, 1 at the trip: it moves by
  // (r² − b·heat) / MOTOR_HEAT_SECONDS a second, r the motor current as a
  // share of continuous (taken as pull / continuous pull) and b the
  // blowers' cooling. The blowers turn with the engine (#247; Tom,
  // 2026-12-28): BLOWER_IDLE at idle rpm up to 1 at full, by the rpm's
  // share between them (engineShare), not by the notch. At 1
  // the motors trip: no power until the heat falls to MOTOR_RESET_HEAT.
  // The time constant is fitted to an EMD D37's plate (5 min at 1.42×, 15
  // min at 1.18×); no GE 761 plate was found. The load meter marks, past
  // continuous, how long from cold each current is allowed:
  // r = 1 / √(1 − e^(−t / MOTOR_HEAT_SECONDS)).
  const MOTOR_HEAT_SECONDS = 10 * 60;   // Assumed, retunable
  const BLOWER_IDLE = 0.5;              // Assumed, retunable
  const MOTOR_RESET_HEAT = 0.8;         // Tom, 2026-11-24
  const LOAD_METER_MINUTES = [60, 30, 15, 10, 5];
  const LOAD_METER_BANDS = LOAD_METER_MINUTES.map(m => ({ minutes: m, r: 1 / Math.sqrt(1 - Math.exp(-m * 60 / MOTOR_HEAT_SECONDS)) }));
  const LOAD_METER_MAX = 1.8;           // the meter's full scale, as a share of continuous
  // Fuel, in litres, burned by what the engine is doing (#247; Tom,
  // 2026-12-28: fuel follows the rpm and the load, not the notch). Under
  // full load each notch burns a share of the top notch's burn, from the
  // same EMD test's litres an hour (N1 55 … N8 618), Assumed for the ALCO
  // 251, read between the notches at the rpm the engine has reached. With
  // no load it burns the idle rate scaled by rpm (the engine's own
  // friction and pumping, taken as rising with speed; Assumed). Between
  // the two by the load as a share of the power at that rpm, so in a
  // steady notch it burns the notch's figure and at idle the idle rate, as
  // before; running up, running down, slipping or tripped it burns what
  // the engine is giving. The engine
  // idles all shift (Assumed). Below FUEL_LOW of the tank a "Fuel the
  // loco" task appears; the loco fills, and its sand box with it, standing
  // with its middle within FUEL_REACH of the fuel point (WORLD DATA), at
  // FUEL_FILL_RATE, in a yard that has one. Run dry, its engine stops, and
  // the depot brings fuel out to it FUEL_RESCUE_SECONDS later. All
  // Assumed, retunable.
  const NOTCH_FUEL = [55, 90, 179, 245, 309, 400, 538, 618].map(l => l / 618);
  const DIESEL_DENSITY = 0.84;          // kg/L
  const FUEL_LOW = 0.25;                // share of the tank
  const FUEL_FILL_RATE = 150 / 60;      // L/s; a quarter tank filled in about 12 min
  const FUEL_REACH = 6;                 // m
  const FUEL_RESCUE_SECONDS = 3600;     // s

  // Rolling resistance, from the constant part of the Davis equation:
  // 1.3 lb per short ton of weight plus a fixed drag per axle that depends
  // on the bearings (29 lb plain, 18 lb roller; AAR RP-548). The speed terms
  // add little at yard speeds and are left out. A loaded 60 t box car on
  // plain bearings comes to about 0.0015 of its weight and rolls about 255 m
  // from 10 km/h; an empty one about 0.0028, 145 m.
  // See docs/reference/train-physics.md.
  const LBF = 4.448;                    // N per pound-force
  const SHORT_TON = 907.2;              // kg
  const DAVIS_WEIGHT_SHARE = 1.3 * LBF / (SHORT_TON * G);  // share of weight, ≈ 0.00065
  const BEARING_AXLE_DRAG = { plain: 29 * LBF, roller: 18 * LBF };  // N per axle
  const STARTING_RESISTANCE = { plain: 0.01, roller: 0.0025 };     // share of weight to get a standing vehicle moving; Unconfirmed, retunable

  // Curve resistance: about 0.7 lb per short ton per degree of curve, where
  // a curve of radius R metres is 1746.4 / R degrees (100 ft chord
  // definition). A vehicle on a curve adds CURVE_RESISTANCE / R of its
  // weight: about 0.004 at 150 m, 0.0075 at 82 m.
  const CURVE_LB_PER_TON_DEGREE = 0.7;  // Secondary; retunable
  const CURVE_RESISTANCE = CURVE_LB_PER_TON_DEGREE * LBF / (SHORT_TON * G) * 1746.4;  // m

  // Brakes. Each is a notched lever; the force builds toward the lever's
  // setting at its rate, as a share of full per second.
  const LOCO_BRAKE_NOTCHES = 4;         // retunable
  const LOCO_BRAKE_RATIO = 0.15;        // full force as a share of the loco's weight; retunable
  const LOCO_BRAKE_RATE = 2;            // full in half a second
  const TRAIN_BRAKE_NOTCHES = 5;        // retunable
  const TRAIN_BRAKE_RATIO = 0.1;        // full force as a share of the whole train's weight; retunable
  const TRAIN_BRAKE_APPLY_RATE = 1 / 4; // full in 4 s; retunable
  const TRAIN_BRAKE_RELEASE_RATE = 1 / 5; // off in 5 s; retunable
  const EMERGENCY_RATE = 1;             // full train brake in 1 s; retunable
  // The train brake works only on cars whose air is connected all the way
  // back to the loco. A coupling's air, once connected, charges over
  // AIR_CHARGE_SECONDS; a real brake pipe takes minutes.
  const AIR_CHARGE_SECONDS = 15;        // retunable
  // The loco's main reservoir (#338; Tom, 2026-12-31), a share of full:
  // the engine's compressor pumps it up at idle, empty to full in
  // AIR_PUMP_SECONDS, and with the engine stopped it leaks, down to
  // AIR_LOW_SHARE in AIR_LOW_AFTER ("about an hour": Tom) and on toward
  // empty. Below AIR_LOW_SHARE the brakes hold on whatever the levers
  // say and the engine gives no power, until a short idle pumps it back
  // up. AIR_LOW_SHARE is a 5 kg/cm² brake supply in FA's RSD-16's 8–9
  // kg/cm² main reservoirs (docs/reference/locomotive-start-up.md);
  // analogue for the RSD-35. The pump and leak times are invented. All
  // retunable.
  const AIR_PUMP_SECONDS = 40;
  const AIR_LOW_SHARE = 5 / 8.5;
  const AIR_LOW_AFTER = 3600;           // s
  const AIR_LEAK_RATE = (1 - AIR_LOW_SHARE) / AIR_LOW_AFTER;  // share/s
  // A hand brake: about a tenth of a loaded car's weight pressed on the
  // shoes, at a shoe friction near 0.3. The same force on every car, so an
  // empty stops sooner than a load. Unconfirmed; retunable.
  const HAND_BRAKE_FORCE = 0.1 * 0.3 * 60e3 * G;  // N, ≈ 17.7 kN
  // The shunting-limit board (#268; Tom, 2026-12-28): one stands
  // EDGE_BOARD_DISTANCE in from each map edge, where the line runs on
  // beyond the map. Past it the player's train gets an emergency
  // application by itself (implementation choice, retunable), so it must
  // stop from the yard's top speed before the edge. With the air on, every
  // car brakes at TRAIN_BRAKE_RATIO of its weight and the loco at more, so
  // the heaviest train stops no slower than TRAIN_BRAKE_RATIO × G. To that
  // is added the run while the brakes build (full in 1 / EMERGENCY_RATE)
  // and the load falls (LOAD_DOWN_SECONDS), taken at full speed, and a
  // margin: about 69 m. A train shoved past it without its air may still
  // reach the edge. Sized for the air on (Tom, 2026-12-29, #268); the
  // margin is retunable.
  const EDGE_BOARD_MARGIN = 20;         // m; retunable
  const EDGE_BRAKE_LAG = 1 / EMERGENCY_RATE + LOAD_DOWN_SECONDS;  // s
  const EDGE_BOARD_DISTANCE = LOCO_MAX_SPEED ** 2 / (2 * TRAIN_BRAKE_RATIO * G) + LOCO_MAX_SPEED * EDGE_BRAKE_LAG + EDGE_BOARD_MARGIN;  // m, ≈ 68.6

  // Contact (#33). Every vehicle has side buffers and a hook, as on FA's
  // broad gauge: ends that meet touch buffers and push, and never couple on
  // their own. Ends meeting faster than HARD_HIT_SPEED are a hard hit: a
  // jolt, and the two bounce apart by HARD_HIT_RESTITUTION.
  const HARD_HIT_SPEED = 5 / 3.6;       // m/s closing speed; retunable
  // Coupling is a shunter's work (#33): Hook up puts the link over the hook
  // and tightens the screw until the buffers meet (MR-706 D-8); Uncouple
  // slackens and unhooks it. Either takes HOOK_UP_SECONDS, with both
  // vehicles standing. Ends up to HOOK_REACH apart can be hooked up: the
  // reach of a slackened screw coupling, the gap closed as it tightens.
  const HOOK_UP_SECONDS = 10;           // s; "a few seconds" (Tom, 2026-11-24); retunable
  const HOOK_REACH = 0.15;              // m; estimated, retunable
  // The shunter calls the loco up (#133; Tom, 2026-12-14): Hook up with the
  // player's train standing up to CALL_UP_REACH from a standing cut eases
  // it onto the buffers at EASE_SPEED first, then the hook-up's own time.
  const CALL_UP_REACH = 1.5;            // m; retunable
  const EASE_SPEED = 0.3;               // m/s, about 1 km/h; implementation choice, retunable
  // The shunter waits for the train to stand (#410; Tom, 2027-01-01): asked
  // to uncouple with the throttle shut while the draft gear is still
  // letting go, he takes the work and goes in once every vehicle of the
  // train stands, HOOK_UP_SECONDS from then. The two vehicles at the
  // coupling no faster than SETTLING_SPEED are settling: below what the
  // speed readout shows (0.0 km/h). Faster, they are moving, and he won't
  // go in, or comes out. Implementation choice, retunable.
  const SETTLING_SPEED = 0.05 / 3.6;    // m/s

  // Slack. A screw coupling is tightened until the buffers touch, so it has
  // SCREW_FREE_PLAY; a two-axle car's chain link is left slack (RITO art.
  // 210 b), CHAIN_FREE_PLAY (#26's 5 cm). Inside the free play, nothing
  // passes between the two vehicles. Past it, stretched or bunched, the
  // buffers and draft gear act as a stiff damped spring, rated at
  // DRAFT_GEAR_FORCE over DRAFT_GEAR_TRAVEL (AAR M-901-G: 500,000 lb over
  // about 3 in). Secondary; see docs/reference/train-physics.md. The spring
  // is stiff, so the simulation takes SLACK_SUBSTEPS smaller steps within
  // each fixed step.
  const SCREW_FREE_PLAY = 0;            // m: nearly tight (Tom, 2026-11-24)
  const CHAIN_FREE_PLAY = 0.05;         // m, about 2 in; Unconfirmed, retunable
  const DRAFT_GEAR_TRAVEL = 0.075;      // m, about 3 in
  const DRAFT_GEAR_FORCE = 500e3 * LBF; // N at full travel, ≈ 2.2 MN
  const DRAFT_GEAR_STIFFNESS = DRAFT_GEAR_FORCE / DRAFT_GEAR_TRAVEL;  // N/m, ≈ 30 MN/m
  const DRAFT_GEAR_DAMPING = 0.5;       // share of critical damping; friction draft gears soak up a lot; estimated, retunable
  const SLACK_SUBSTEPS = 8;             // keeps the spring stable: about 0.1 rad of its swing a substep
  const HARD_HIT_RESTITUTION = 0.3;     // retunable
  // A hard run-in or run-out (#37; Tom, 2026-12-26): a coupling in the
  // player's train whose force passes SLACK_FELT_FORCE, bunched or
  // stretched, shows a notice and buzzes the phone for SLACK_BUZZ_MS where
  // it can, once a blow. A third of the draft gear's rating: above any
  // steady pull (an RSD-35 starts at about 190 kN) or braking, and above a
  // careful 2 km/h coupling; reached when cars run in at about 3 km/h
  // against a stop or a cut. Retunable.
  const SLACK_FELT_FORCE = DRAFT_GEAR_FORCE / 3;  // N, ≈ 740 kN
  const SLACK_SETTLE_SECONDS = 3;       // s a coupling stays calm before it counts again; retunable
  const SLACK_BUZZ_MS = 60;             // ms; retunable
  // The clock runs at real time, one game second a step-second, and counts
  // seconds from midnight before day 1. Shifts are SHIFT_HOURS long from
  // FIRST_SHIFT_HOUR; a new yard starts at the first. Skip jumps, with
  // everything standing, to an event ahead or a SKIP_MARK_SECONDS mark.
  // See docs/design/time.md.
  const HOUR = 3600;                    // s
  const DAY = 24 * HOUR;                // s
  const SHIFT_HOURS = 8;                // 06–14, 14–22, 22–06
  const FIRST_SHIFT_HOUR = 6;
  const START_CLOCK = FIRST_SHIFT_HOUR * HOUR;  // 06:00, day 1
  const SKIP_MARK_SECONDS = 10 * 60;    // marks at xx:x0
  const SKIP_MARKS_SHOWN = 4;           // marks the Skip menu lists, and adds a press of "…"; retunable
  // Operations (#48, #49): traffic, dispositions, jobs and results. See
  // docs/design/. Road trains run to TIMETABLE; an arrival brings up to
  // ARRIVAL_CARS_MAX cars, topped up from the pool toward ARRIVAL_CARS_MIN
  // while the plan is short of cars, and a departure takes up to
  // DEPARTURE_MAX_CARS, so a whole train fits the 281 m head-shunt behind
  // the loco (16 cars of 15.5 m average and a 14 m loco: 262 m).
  const ARRIVAL_CARS_MIN = 8;           // retunable
  const ARRIVAL_CARS_MAX = 12;          // retunable
  const DEPARTURE_MAX_CARS = 16;        // retunable
  // The traffic plan (#50; docs/design/traffic.md). Each flow keeps about
  // the cars its rate needs over a cycle: its rate a day times the cycle,
  // the stations' round trips plus YARD_DAYS_PER_PASS for each pass
  // through Junín. An arrival with fewer than ARRIVAL_CARS_MIN cars due
  // takes more from the pool, the San Martín's cars elsewhere on the line,
  // for flows short of their share;
  // a car leaving when its flow has more than FLOW_SLACK over its share
  // stays out there, in the pool, and one in the pool POOL_KEEP_DAYS is
  // forgotten. POOL_LINE_SHARE of the cars new to the game keep the
  // San Martín's own initials. All retunable.
  const YARD_DAYS_PER_PASS = 1.5;       // days a car spends at Junín each time through; estimated
  const FLOW_SLACK = 2;                 // cars
  const POOL_KEEP_DAYS = 60;
  const POOL_LINE_SHARE = 0.1;
  // A trip takes its station's round trip, give or take this share, so
  // cars that left together don't all come back together.
  const TRIP_SPREAD = 0.25;             // retunable
  // Industries at Junín (#84). Each has INDUSTRY_SPOTS spots, numbered
  // from its track's buffer, SPOT_LENGTH apart: a car is on a spot when
  // its middle is. A set-out takes up to that many cars. The elevator loads
  // a cut set out by the next shift change; each of the goods shed's doors
  // unloads or loads its car in SHED_WORK_TIME. Retunable; the times are
  // assumed.
  const INDUSTRY_SPOTS = 6;
  const SPOT_LENGTH = 16;               // m; a car is at most 15.5 m
  const SHED_WORK_TIME = 2 * HOUR;
  // The depot's oil tanks (#59) are filled from a cut of fuel tanks set out
  // beside them in DEPOT_UNLOAD_TIME; the materials track loads its open
  // cars by the next shift change, as the elevator does. Assumed, retunable.
  const DEPOT_UNLOAD_TIME = 3 * HOUR;
  // Main-line traffic and authority to move (#56, #57; see
  // docs/design/living-railway.md). A through train is offered
  // OFFER_LEAD_SECONDS before it reaches the map's edge and runs through at
  // THROUGH_SPEED; held, it stands at the east home signal, HOME_SIGNAL_IN
  // metres in from the map's east edge, or waits off the map at the station
  // behind (always, where a switch stands closer to the edge than that, as
  // at Palmira: there's no room on the map to stand outside it). The
  // player asks for the main, or a yard's other authority (the branch at
  // Rufino, #143; each main at Palmira, #381), for one of AUTHORITY_MINUTES.
  // A passenger train gets a conditional line clear only by day (#104;
  // RITO art. 64 d 3): offered outside DAYLIGHT_FROM to DAYLIGHT_TO with the
  // main not clear, it is refused line clear (art. 65) and waits at the
  // station behind until the main is clear, then sets off, still
  // OFFER_LEAD_SECONDS out. Daylight is a fixed window, the same all year,
  // rounding Junín's sunrise and sunset; retunable.
  const OFFER_LEAD_SECONDS = 10 * 60;   // roughly the run from La Oriental; retunable
  const THROUGH_SPEED = 40 / 3.6;       // m/s; retunable
  const THROUGH_ACCEL = 0.15;           // m/s², a held train starting away; retunable
  const HOME_SIGNAL_IN = 330;           // m; more than the longest through train (Rufino's fuel oil: 17.1 m + 22 tanks: 325 m); retunable
  const DAYLIGHT_FROM = 6 * HOUR;
  const DAYLIGHT_TO = 20 * HOUR;
  const AUTHORITY_MINUTES = [10, 20, 30];  // retunable
  // A through train that stops (#143) stands with its middle abreast the
  // station building: PASSENGER_STAND for its passengers, CREW_CHANGE_STAND
  // for a new crew (with its passengers too, if it has any). Both
  // retunable. PASSENGER_STAND is Assumed, no source. CREW_CHANGE_STAND is
  // Assumed, derived: the relief's walk to the loco, the drivers' handover
  // and the new crew's check of the loco, the guard changing at the rear
  // meanwhile (Tom, 2026-12-28, #249; docs/reference/rufino-crew-changes.md).
  // At Palmira, an inspection station (estación revisora 523 in 1988,
  // docs/reference/palmira-yard.md), the fuel-oil trains stand
  // INSPECTION_STAND for the carmen's walk along them (Assumed, #336: that
  // they stopped there is not found), and the crude
  // CREW_AND_INSPECTION_STAND for a new crew and the inspection (#336, an
  // hour; the count of trains is invented). Retunable.
  const PASSENGER_STAND = 5 * 60;       // s
  const CREW_CHANGE_STAND = 10 * 60;    // s
  const INSPECTION_STAND = 20 * 60;     // s
  const CREW_AND_INSPECTION_STAND = 60 * 60;  // s
  // Retiro road trains over the crossover (#78; docs/design/living-railway.md).
  // The game drives them, at THROUGH_SPEED while the whole train is on the
  // main and YARD_SPEED off it, on sight: braking at ROAD_DECEL, each stops
  // ROAD_SIGHT_MARGIN short of anything in its way, and stands
  // ROAD_STAND_CLEAR past a switch or fouling point it clears to reverse. A
  // departure's road loco comes off the depot fan LOCO_OFF_SHED before the
  // train leaves; once it is coupled, the station checks the train
  // (RITO art. 207) for DEPARTURE_CHECK. A road train waiting for its
  // route has it checked every ROAD_CHECK_SECONDS.
  const YARD_SPEED = 15 / 3.6;          // m/s; Assumed: no FA switching speed found; retunable
  const ROAD_DECEL = 0.3;               // m/s²; estimated, retunable
  const ROAD_SIGHT_MARGIN = 10;         // m; retunable
  const ROAD_STAND_CLEAR = 5;           // m; retunable
  const LOCO_OFF_SHED = 20 * 60;        // s; retunable
  const DEPARTURE_CHECK = 10 * 60;      // s, brake test and paperwork; Assumed, retunable
  const ROAD_CHECK_SECONDS = 1;
  // A job is inefficient when its moves pass this many per car handled
  // and per block. A move is each change of direction of the player's
  // loco (#62), so stopping to throw a switch or uncouple isn't one.
  const PAR_PER_CAR_AND_BLOCK = 1.5;    // retunable
  // A job at an industry whose track the loco reaches ahead of its cars
  // (a yard track's `runRound`) has these moves more in its par, for
  // running round them (#132; Tom, 2026-12-14): the set-out played
  // through took 7 at the least, 9 in practice, against a par of 3.
  const RUN_ROUND_MOVES = 6;            // retunable
  // A job at an industry whose track is set back into from a running line
  // (a yard track's `setBack`) has these moves more in its par: out past
  // the switch, and set back in (#204; Tom, 2026-12-27). A 1-car set-out
  // played well takes 5 moves, against a par of 3 without them.
  const SET_BACK_MOVES = 2;             // retunable
  // The train register (#62, RITO art. 41): a train less than
  // ON_TIME_SECONDS late shows on time, and the register keeps
  // REGISTER_DAYS days, today's and yesterday's.
  const ON_TIME_SECONDS = 60;
  const REGISTER_DAYS = 2;
  // A coupling closing faster than this damages the car: it goes bad order,
  // with FA's blue label (no cargar: may move, not load). Faster than
  // RED_LABEL_SPEED, a red label: it doesn't move from where it stands
  // until fixed there, RED_FIX_TIME later, when its label turns blue (#273;
  // MR 4-001, 1988, docs/design/disposition.md). Speeds and time are
  // implementation choices, retunable.
  const DAMAGE_SPEED = HARD_HIT_SPEED;  // retunable
  const RED_LABEL_SPEED = 10 / 3.6;     // m/s; retunable
  const RED_FIX_TIME = 2 * HOUR;        // s of game time; retunable
  // In the player's train its locked brake holds the train (#294; Tom,
  // 2026-12-29) while the loco pulls. Moving, the car skids with
  // RED_SKID_SHARE times the most the loco can pull (its grip, sanded), so
  // the train comes to a stand within metres of the hit even under full
  // power; standing, it holds outright. Invented; retunable.
  const RED_SKID_SHARE = 2;
  // Once fixed, a car that had a red label needs more than light repair,
  // which the yard can't do: it's billed away, once empty, to Alianza's
  // shop or Palmira's repair sidings (#274; WORLD DATA's `shop`
  // destinations), whose trip is its nearby station's plus SHOP_TIME there.
  // Invented, retunable.
  const SHOP_TIME = 7 * DAY;
  // A car in the loco's train moving faster than this with its hand brake
  // on is being dragged: a notice says so (#134), naming the cars up to
  // DRAG_NAMES_MAX of them, or else counting them (#277; the car cards
  // show which).
  const HAND_BRAKE_DRAG_SPEED = 2 / 3.6;  // m/s; retunable
  const DRAG_NAMES_MAX = 2;             // retunable
  // A car stands clear of the ladder where its yard track is this far from
  // any other track, centre to centre. Each track's fouling point is worked
  // out from it. Tom's figure (2027-01-01, #403): FA's largest vehicle is
  // 3.90 m wide (RITO art. 411) and FA laid tracks 4.20 m apart (GVO 3064),
  // so a car clear at 4.0 m isn't drawn touching a train passing on the
  // other track; the 0.1 m over the vehicle is invented. Every yard's close
  // pairs were laid 4.2 m or more apart first (#425, #426, #427).
  // docs/reference/fa-fouling-clearance.md; retunable.
  const FOULING_CLEARANCE = 4.0;        // m
  const SET_BACK = 1;                   // m off the buffer that cars set by another crew stand
  const HISTORY_KEPT = 20;              // entries a car's history keeps
  const JOBS_KEPT = 8;                  // finished jobs the board keeps
  const NOTICE_SECONDS = 2;             // how long a message stays up
  const SAVE_SECONDS = 5;               // s of play between saves; leaving the page saves too; retunable
  const EPS = 1e-6;                     // metres; positions this close are the same

