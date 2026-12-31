  // ==================================================
  // ARCHITECTURE
  // ==================================================
  // The game is one file, index.html, built from src/ by tools/build.py
  // (#113): the page is src/shell.html, its style src/style.css, and each
  // section below is one file, src/00-architecture.js to src/11-checks.js,
  // in this order. They run inside one strict-mode IIFE and share its scope.
  // No dependencies. Content and mechanics are kept apart so a pass can
  // touch one without the other.
  //
  //   CONFIG       version and every tunable game rule, as named constants.
  //   WORLD DATA   what all yards share: the kinds of rolling stock (a
  //                loco's with its traction figures), car numbers, codes
  //                and paint. Then YARDS, a table of the yards by id
  //                (#22), each holding, for its yard: track nodes,
  //                straight or curved segments between them, switches,
  //                the running tracks, and where track runs on beyond
  //                the map; the fuel point and the turntable if it has
  //                them, the cars with their markings and loads, and where it all starts; the yard
  //                tracks' blocks, its industries, the
  //                destinations waybills name, the cars' traffic at the
  //                start, the traffic plan's flows and the numbers of cars
  //                that join, and the road trains' and through trains'
  //                timetables, and the ways and routes the road trains at
  //                the east end run;
  //                the lines out of the yard, for the Map. After YARDS,
  //                NEIGHBOUR_LINES: each yard's view of the other yards'
  //                stations and lines, for its Map (#159). YARD_ID is
  //                the yard being played; the rest of the code reads
  //                its names, unpacked from YARDS[YARD_ID].
  //                Content passes (a new siding, a new yard) touch only this.
  //   STATE        what changes while playing: the time of day, switch
  //                positions, vehicles, the trains they are coupled into,
  //                the shunter's work under way at couplings,
  //                the loco's controls, its cab panel (battery, fuel pump,
  //                engine control, its gauges) and its traction (load,
  //                slip, sand, motor heat, fuel), the cars' traffic (away off the
  //                map included) and the pool of cars elsewhere on the
  //                line, the industries' work, the jobs, the arrivals held
  //                outside, the road trains at the east end under way,
  //                the through trains offered, refused line clear
  //                or running, who holds the main, the turntable turning,
  //                and the train register.
  //                Built from WORLD DATA by makeState(); never edits WORLD DATA.
  //   UTILITIES    small geometry, track-walking and lookup helpers.
  //   SIMULATION   advances STATE by one fixed step, step(dt): the clock, and
  //                all movement rules: traction (the engine started and
  //                stopped from the cab panel, the load, wheel slip,
  //                motor heat and fuel, and over a skip the locos at
  //                rest), forces, brakes, slack, contact
  //                buffer to buffer, the player's train passing a limit
  //                or a shunting-limit board short of the map's edge (its
  //                brakes put on past the board), and the shunter's
  //                hooking up and uncoupling coming due, and the
  //                turntable's turn. The events
  //                ahead (a job due, a shift change)
  //                come from here too. The
  //                loop calls it at a fixed rate, so behaviour never depends
  //                on the display's frame rate.
  //   OPERATIONS   the rules of the railway's work, stepped from SIMULATION:
  //                the game's own choices, the cars' dispositions, jobs
  //                opening with the road trains and at shift changes,
  //                their lines checked against the yard, moves, rough
  //                handling, the events ahead acted on in time order, and
  //                the industries' set-outs, work and pulls.
  //   TRAFFIC      the cars' traffic by the plan, their trips off the map
  //                and the pool; road trains arriving and leaving, the
  //                builds that feed them, with the knock-on delays: a late
  //                build's root and the cars that missed their train; work
  //                done off-screen; and results.
  //   THROUGH TRAINS
  //                through trains offered, held or run past on the main,
  //                the switches padlocked or locked for a run, and the
  //                train register of every train run and how late.
  //   EAST END     the road trains at the east end offered, accepted on
  //                their locked routes and driven on sight. Last, the
  //                start-up: WORLD DATA checked, then STATE made.
  //   ACTIONS      what the player can do (reverser, levers, Emergency,
  //                Release, sand, the cab panel's switches, Start and
  //                Stop, throw a switch, connect or part the air,
  //                hook up or uncouple, set a hand brake, turn a loco on the
  //                turntable, skip ahead, take, hand back
  //                or report a job, ask for the main or report it clear),
  //                and the rules on
  //                when they may. They change STATE; they never draw.
  //   PERSISTENCE  keeps STATE in localStorage between visits, a save for
  //                each yard and which yard was played last, switches
  //                yard, and starts a yard again: the cars apart from
  //                the rest, written only
  //                when carsChanged() says they changed, and gives the
  //                save as a file, for a bug report. SAVE_KEY changes
  //                with every change to the saved shape.
  //   RENDERING    draws STATE to the canvas and the controls (the job
  //                board and sheet are drawn in INPUT, beside their menus),
  //                through a camera (zoom, follow or pan, or the Map's steps
  //                out) that is display only; and the dev overlay (#42),
  //                ids and hidden figures over the yard and a panel of
  //                STATE, for troubleshooting. It never holds rules.
  //   SOUND        what the player hears (#228), display only like
  //                RENDERING: the cues SIMULATION and ACTIONS leave
  //                (buffers meeting, slack, hook-ups and uncouplings,
  //                switches thrown) and the player's loco's engine at
  //                the rpm SIMULATION keeps, heard from the camera; the on/off button. The
  //                sounds are made in code, the engine live where the browser
  //                allows (an AudioWorklet); ?audio tries recordings from
  //                a local audio/ folder over them.
  //   INPUT / LOOP keyboard, buttons and taps to ACTIONS; the fixed-step loop,
  //                and Pause, which holds the loop's steps and the player's
  //                actions but not the camera; when to save; the dev
  //                overlay's long press, fold and Save state.
  //   CHECKS       what WORLD DATA names that doesn't exist, checked at every
  //                start; what is wrong with STATE; and the benchmark page
  //                (index.html?bench), which times fixed scenarios and ages
  //                a yard to check it, for the Performance check in CI.
  //
  // Coordinates are metres, +x along the yard, +y to its right; WORLD DATA
  // says where north is. They are the world's, not the screen's: RENDERING
  // fits the yard to the screen and, on a portrait screen, turns it a
  // quarter so the yard runs up the screen (see makeView()).
  // Physics is in SI units: metres, seconds, kilograms, newtons.
  //
  // A train is a list of coupled vehicles, ordered from its head to its tail.
  // Each vehicle has its own speed (+ toward its train's head); the couplings
  // between them have play, so a train stretches and bunches (slack). A
  // vehicle stands on the track at its centre, with `dir` the segment sense
  // (+1 toward `b`) that points toward its train's head; a lone car or loco
  // is a train of one.
  // Identity is an id string, never an array index.
  // ==================================================

