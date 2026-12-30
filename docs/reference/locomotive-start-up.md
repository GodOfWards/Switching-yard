# Starting and shutting down an ALCo diesel (the RSD-35)

How the crew of an ALCo road switcher brought a cold engine to life, made
it ready to work, and shut it down again. Researched 2026-12-30 for #311
(the start-up panel), which builds on #310 (the engine's start: crank,
catch, rough, settle).

FA's rulebook, an FA-era crew manual for the RSD-16 and ALCo's own
operating manuals give the steps. They agree on the order. They differ by
model on two details: where the engine control switch sits for the start,
and which light tells the crew to let go of the start button. So each
claim below names the models it holds for. FA's RSD-35 is the case, under
[The RSD-35 at FA](#the-rsd-35-at-fa); a later ALCo the game models adds
its own case from the same sources.

**Decided (Tom):**
- **A short cab panel, in strict order, with shutdown** (2026-12-30,
  #311): about five thumb-sized controls in the real order. A missed or
  out-of-order step does no damage: the engine won't crank or catch, and
  a notice says which step is missing. A Stop control (and battery off)
  lets the player save idle fuel. The exact steps waited on this research.

**Status, in short:** the order of the steps is **Confirmed** for ALCo's
domestic road switchers of 1959–63 and, in FA's own words, for FA's
RSD-16 (1985). For FA's RSD-35 it is **analogue**: no FA or MLW manual
for it was found. FA's rule that an unattended diesel is stopped is
**Confirmed**. Warm-up time is **Assumed**. Each claim carries a README
status and the project's research-method tag: **sourced** (said by FA, or
by ALCo of the model named), **analogue** (said of another model, railway
or era), **invented** (no source).

## Sources

In the order the research method ranks them: FA's rules, FA-era
practice, ALCo's own manuals, other railways, today's practice last.

| Source | What it is | Status | Used for |
|---|---|---|---|
| FA, *Reglamento Interno Técnico Operativo* (RITO), 1993 text, art. 243 (project files, `research/fa-operations/rito-1993.pdf`, p. 118) | FA's rulebook | Confirmed | Stopping an unattended diesel |
| *Manual de averías locomotoras Alco: Alco R.S.D. 16*, *La Fraternidad* (the enginemen's union magazine), vol. 1985, August, pp. 203–213 (page images in the project files, `research/locomotive-start-up/lafraternidad-1985-rsd16-averias/`; from [scribd 528947644](https://es.scribd.com/document/528947644/Manual-Averias-Alco-RSD-16)) | An FA-era fault guide for FA's RSD-16, written for its crews | Confirmed for the RSD-16 at FA | The crews' names for the controls, the start button's release cue, the stop buttons, pressures, the control compartment's layout |
| ALCO Products, *Operating Manual TP-426, Model RS-11 BTM Road Switcher* (DL-701 BTM), November 1959, [rr-fallenflags.org](https://www.rr-fallenflags.org/manual/rs11-op.pdf) | ALCo's engineman's manual for an 1,800 hp 251-engined road switcher, two years before the first RSD-35 | Confirmed for the RS-11 | The full procedure, the main source |
| ALCO Products, *Operating Manual, Century 420 / Century 424* (DL-721A, DL-640A), dated "563" in its footers (May 1963), [rr-fallenflags.org](https://www.rr-fallenflags.org/manual/c420-om.pdf) | The same manual for ALCo's next road switchers, built while the last RSD-35s were | Confirmed for the C420/C424 | The same steps in near-identical wording |
| American Locomotive / General Electric, *TP-800, 4 Motor Road Switcher* (RS-3), form date "951", [rr-fallenflags.org](https://www.rr-fallenflags.org/manual/rs3-rs3.html) | The older 244-engined road switcher | Confirmed for the RS-3 | How the older procedure differs |
| ALCO, *DL-535 / DL-534* export brochure, c. 1964 (project files, `research/rolling-stock-looks/sources/alco/`) | The RSD-35's own model, for sale abroad | Confirmed for the layout's parts | That the RSD-35 has a control stand and a separate control compartment |
| Indian Railways, *WDM2 GE Gov., Starting Circuit*, IRIMEE ([PDF](https://rskr.irimee.in/sites/default/files/ALCO%20loco%20WDM%202%20STARTING%20CKT.pdf)) | Training notes on the starting circuit of the WDM-2, ALCo's DL-560C export model of 1962 on, 251 engine, GE equipment; today's teaching | Confirmed for the WDM-2 | What the starting circuit waits for |
| A. Bahadur, *Starting a WDM-2 Diesel Locomotive*, [IRFCA](https://irfca.org/docs/wdm2-starting.html) | An enthusiast's write-up, today's practice; its own disclaimer says it is "neither complete nor accurate" | Secondary | That export ALCos start the same way |
| *Planilla de revisión "A" – Locomotoras Alco Montreal RSD-35*, version March 201x ([scribd 517443990](https://www.scribd.com/document/517443990/Rev-A-ALCO-RSD-35); decoded text in the project files, `research/locomotive-start-up/rsd35-planilla-revision-a-201x-decoded.txt`) | A 2010s inspection sheet for MLW-built RSD-35s; it lists PLC equipment, so the units were rebuilt | Confirmed for the 2010s, today's practice | Today's names for some controls, backing the 1985 ones |

Not found: an FA or MLW operating manual for the RSD-35, or a crew memoir
describing a start.

## FA's rule: an unattended diesel is stopped

RITO art. 243, "Personal de conducción no debe abandonar las
locomotoras" (1993 text, p. 118). **Confirmed**, sourced, FA-wide:

- a) The crew don't leave the locomotive in their charge without good
  cause.
- b) On a steam loco the driver and fireman may never both be away; one
  always stays on watch. *"Tratándose de otro tipo de tracción deberá
  pararse el motor si no queda nadie de guardia"*: on any other traction
  (a diesel), **the engine is stopped if nobody stays on watch**.

So the rule covers a loco the crew leaves. Whether FA crews shut the
engine down during a wait with the crew still aboard was not found
(**Unconfirmed**); see [Shutting down](#shutting-down).

## Starting the engine

### Before starting

ALCo's manual has the crew check the engine room first (RS-11 1959, "In
Engine Compartment"; C420 1963 the same): no rags or tools near moving
parts, lube oil and cooling water drain valves closed, oil and water
levels, governor oil, emergency fuel shutoff open, radiator shutters and
fan on automatic, air cocks open, overspeed trip set. In the cab the
throttle is at Idle and the reverse and selector handles are Off, the
ground relay isn't tripped, and all traction motors are cut in.
**Confirmed**, sourced for the RS-11 and C420. FA's RSD-16 crews checked
the compressor's oil gauge before starting (*"antes de poner en marcha el
diesel"*; La Fraternidad p. 211). None of this is a control on the panel
the game needs; it is the walk-round before it.

### The steps (RS-11 and C420, a single unit)

The RS-11 manual's "Starting Diesel Engine", 1959, keeping its own step
numbers, with the 1963 C420 manual's differences noted. **Confirmed**,
sourced for the RS-11 and C420; analogue for FA's RSD-35.

| Manual step | Step | What the crew sees | Notes |
|---|---|---|---|
| 1 | **Close the battery switch**, in the lower right corner of the control compartment | Lights work; the battery voltmeter reads | The compartment is the cabinet at the back of the cab |
| 2 | All circuit breakers on the control compartment panel closed | | Normally left closed |
| 3 | Toggle switches on the control panel work the lights | | |
| 4–5 | Throttle to **Idle**, reverse and selector handles to **Off** | | The throttle can't leave Idle without the reverse handle in, so this is the at-rest state |
| 6–7 | Ground relay cut-out closed and not tripped; traction motor cut-out "All In" | | |
| 8 | **Engine control switch to Idle** | | On the front of the control compartment, beside the start button |
| 9 | **Close the control and fuel pump breakers** on the engineman's control panel (C420 adds: reset the stop-run button and the emergency fuel cutoff) | The fuel pump runs; **fuel oil pressure builds to 35–50 psi** (2.4–3.4 bar). The **starting indicating light**, over the start button, lights | The light stays on until the engine runs with oil pressure. If the engine control switch is at Run instead, the alarm bell rings and the low oil light lights too |
| 10 | **Push the start button and hold it** while the engine cranks, **until the starting indicating light goes out** | The engine cranks, fires and picks up | "Releasing the Start Button before the light goes out will stop the engine" |
| 11 | Don't flatten the battery cranking: after two or three failed tries, recheck the whole preparation | | The 1951 RS-3 manual adds: if the engine stops after an early release, it **must come to a complete stop** before cranking again |
| 12 | Check lubricating oil pressure: **35 psi minimum** (2.4 bar) | | RS-3 (244 engine): 15 psi |
| 13–16 | Crankcase exhauster breaker open, check the oil level at idle, close it again, check the exhauster light (RS-11 "ON", C420 "Off") | | A routine check, not a start control |
| 17 | **Engine control switch to Run** | | The last step of the start. Only now does the engine answer the throttle |

Then, before moving (RS-11, "Before Moving a Train"): brake handles and
reverse lever in, air pressures checked, brake test, hand brake released,
and, as the list's last item, **"Have at least 120° F water temperature,
if possible, before notching up"** (49 °C). To move, the crew **closes the
generator field switch**, puts the reverse handle Forward or Reverse and
the selector to 1, releases the brakes and opens the throttle.
**Confirmed**, sourced for the RS-11 and C420.

So on a single unit the engine control switch goes to **Run at once**, at
the end of the start, and the warm-up rule waits on **notching up**, not
on Run.

### The other procedure: putting an engine "on the line" (multiple units)

A second passage, for a unit taken out of a multiple-unit consist and
started again, puts the warm-up before Run instead. RS-11, "Putting
Diesel Engine 'On the Line' in M.U. Operation": "If the engine has been
shut down, start in usual manner. Turn Engine Control Switch to RUN
position. However, it is advisable to allow engine to warm up to at least
120 deg. F. before putting the engine on-the-line." C420, the same
passage: "It is desirable to allow engine which has been shut down to
attain at least 120°F water temperature before applying load. When engine
is warmed up, turn engine control switch to 'Run' position." **Confirmed**,
sourced for the RS-11 and C420.

The game's loco runs alone, so the **single-unit procedure** is the one
that fits: Run at the end of the start, warm-up before notching up.
Whether the game makes warm-up gate the throttle, Run, or neither is a
design point for #311.

### Where the models differ

- **The RS-11, RSD-12 and C420/C424** (251 engine) start with the engine
  control switch at **Idle** and the start button held until the **white
  starting indicating light** goes out. **Confirmed**, sourced.
- **Other ALCo units of the 1950s** start with the engine control switch
  at **Off**, the button held "until … the lube oil pressure reads 20
  psi" (RS-11, "Emergency Engine Shut Down", restarting a mixed consist).
  The RS-3 (1951) is one: a start *switch* turned and held, the fuel pump
  breaker closed before the engine control switch is turned, and a
  **green low oil pressure light** that goes out with the alarm bell once
  oil pressure is up. **Confirmed**, sourced.
- **FA's RSD-16 (1958)**: the crew hold the start button until *"el motor
  diesel arranque y se apague la luz indicadora de baja presión de
  aceite"* (the engine starts and the **low oil pressure light** goes
  out), and the same light is green (*"se enciende la luz verde"* on low
  oil pressure, which also sounds the alarm and stops the engine). Its
  control compartment has the start button, a stop button and the
  *llave control* side by side, as on the RS-11 (La Fraternidad pp. 204,
  209, 212). That diagram is titled "Gabinete alta tensión – ALCO": it
  draws an ALCo-built RSD-16, and the MLW-built ("Montreal")
  compartment isn't drawn. **Confirmed**, sourced for the RSD-16 at FA. Where its
  engine control switch sits for the start is not stated.
- **For the RSD-35 (251 engine, 1961–63)** no source says which. Both
  families agree on the cue: **let go once a light goes out because oil
  pressure is up**. Calling it the starting light (RS-11) or the low oil
  pressure light (FA's RSD-16) is open: **analogue** either way.

### What the controls do, with FA's names

The FA names are the RSD-16 crews' (La Fraternidad 1985, **Confirmed** for
the RSD-16 at FA; **analogue** for the RSD-35). Where today's RSD-35
inspection sheet uses the same name it is noted (2010s, today's practice).

- **Battery switch**, ***llave cuchilla*** (knife switch, "BS"; the 2010s
  RSD-35 sheet: *llave cuchilla de batería*). Connects the battery to
  every circuit; pulled out with the engine stopped, "all electric
  apparatus on the locomotive is dead" (ALCo S-1/S-2/RS-1 operator manual,
  [rr-fallenflags.org](https://www.rr-fallenflags.org/manual/s1-gen.html)).
  Opening it with the engine **running** doesn't stop the engine: FA's
  crews were told to open it on the road if the battery overcharged, and
  the train "seguirá en trayecto en forma normal" (La Fraternidad p. 208).
  **Confirmed**.
- **Control breaker** energizes the control circuits. On FA's RSD-16 the
  breaker on the control stand that the throttle depends on is the
  ***llave MCB (control de gobierno)***: tripped, the engine won't rev
  and the loco won't pull (pp. 205–206). That it is the same breaker as
  ALCo's "control breaker" is **Unconfirmed** (function only).
- **Fuel pump breakers**, ***llaves térmicas F.P.B. y M.F.P.B.***
  (*interruptores bomba de combustible*): on FA's RSD-16 one on the front
  of the ***gabinete de alta tensión*** (the control compartment), one on
  the ***torre de control*** (the control stand). Both start the electric
  fuel pump (2010s: *motor bomba de combustible*) that lifts fuel from the
  tank to the injection pumps. FA's figure for fuel pressure is **3.5
  kg/cm²** (p. 213), inside ALCo's 35–50 psi. On ALCo the fuel is primed
  simply by running this pump until the gauge shows pressure; there is no
  prime button. The EMD "Fuel Prime / Engine Start" switch, held in prime
  for 10–15 s, is another maker's design (GP38 manual,
  [rr-fallenflags.org](https://www.rr-fallenflags.org/manual/gp38-sec2.html)).
  **Confirmed**.
- **Engine control switch** (Off, Idle, Run). FA's RSD-16 crews name a
  ***llave de potencia (roseta)*** that must be at ***"MARCHA"*** for the
  engine to rev and the loco to pull (pp. 205–206), and the control
  compartment's diagram labels a ***llave control*** beside the start and
  stop buttons (p. 212, the ALCo-built compartment). By function and place these are the engine
  control switch; whether the two names are one switch is
  **Unconfirmed**. At **Idle** the engine runs but stays at idle whatever
  the throttle says, and its unit gives no power or dynamic braking:
  ALCo calls this "taking the engine off the line". At **Run** it follows
  the throttle. **Confirmed**, sourced for the RS-11 ("Operating With Lead
  Unit Idling or Shut Down"; "Taking Diesel Engine Off the Line").
- **Start button**, ***botón de arranque***. Cranks the engine from the
  battery: the main generator is run as a motor through two starting
  contactors, **CK1 and CK2** (WDM-2 circuit notes; FA's RSD-16 manual,
  p. 204, *"no entra CK1 y CK2"*; the 2010s RSD-35 sheet: *contactores de
  arranque CK1-CK2*). The button also holds off the low-oil shutdown. In
  the WDM-2's circuit the engine "holds" on its own only once it turns at
  **over 220 rpm and lube oil pressure reaches 1.6 kg/cm²**; that is when
  the light goes out. Let go sooner and the governor shuts the fuel off.
  **Confirmed** for the WDM-2; analogue for the RSD-35.
- **Stop button**, ***botón de parada*** (FA's RSD-16 control
  compartment, p. 212, the ALCo-built one). The normal stop. **Confirmed**.
- **Emergency stop**, ***botón o interruptor de parada de emergencia***:
  on FA's RSD-16, once used it is "saltado hacia el exterior el botón
  negro" and is reset by pushing the black button back in; until then
  the engine won't start (p. 204). **Confirmed**.
- **Generator field switch**, FA: ***llave de campo del generador***
  (p. 206: tripped, *"la locomotora no tracciona"*; the 2010s RSD-35
  sheet: *interruptores de campo*). Lets the main generator feed the
  traction motors. Closed to move, opened before shutdown. With it open
  the engine can run at any speed and the loco won't move; ALCo uses that
  for faster air pumping. **Confirmed**.
- **The light.** RS-11 and C420: the white **starting indicating light**,
  lit while the engine isn't holding on its own. FA's RSD-16: the green
  **low oil pressure light** (*luz indicadora de baja presión de aceite*;
  on the compartment's diagram, *marcador B.P. aceite*). See above.

### How long it takes

- **Cranking to idle.** The manuals give no time. Two FA RSD-35
  recordings measured in [diesel-sound.md](diesel-sound.md#an-rsd-35-cold-start-measured-2026-12-29)
  crank for about 5.5 s and 14 s, run rough for 10–15 s and settle for up
  to 30 s. **Unconfirmed**, two recordings. The button is held through
  the cranking and the first firings, until oil pressure is up: a few
  seconds after the catch, not the whole settle (inference from the
  circuit above; **Unconfirmed**, analogue).
- **Warm-up.** The rule is a temperature, not a time: 120 °F (49 °C) of
  cooling water before notching up, "if possible". How long that takes
  at idle depends on how cold the engine was and the weather; no figure
  was found. **Assumed** (invented): in the Argentine pampa, where the
  water starts near air temperature, minutes rather than seconds; the
  game picks a time and says so.

### FA's figures (RSD-16)

La Fraternidad p. 213, "Presiones en los circuitos". **Confirmed** for the
RSD-16 at FA; analogue for the RSD-35.

| | FA RSD-16 | ALCo RS-11 |
|---|---|---|
| Fuel | 3.5 kg/cm² (50 psi) | 35–50 psi (2.4–3.4 bar) "at all engine speeds" |
| Engine oil, running | 4–5 kg/cm² (57–71 psi) | 55–60 psi (3.9–4.2 bar), "Lubricating Oil Pressure Gauge" |
| Engine oil, just after the start | | 35 psi (2.4 bar) minimum, step 12 |
| Main reservoirs | 8–9 kg/cm² | |

## Shutting down

The RS-11 manual's "Shutting Down Diesel Engine", 1959 (C420, 1963, the
same). **Confirmed**, sourced for the RS-11 and C420; analogue for FA's
RSD-35.

1. **Open the generator field switch.**
2. **Engine control switch to Idle.**
3. **Press and hold the stop button**, beside the start button on the
   control compartment, **until the starting light (white) lights.**
4. Apply the hand brake and release the air brakes.
5. Open all other switches and circuit breakers on the engineman's
   control panel (control, fuel pump, lights).
6. **Open the battery switch.**

- **FA:** the stop button is there on FA's RSD-16 (*botón de parada*,
  p. 212, ALCo-built), and art. 243 b requires the engine stopped when nobody stays
  with the loco (above). **Confirmed**.
- **The red stop button** on the control stand (the stop-run switch)
  stops the engine, and every engine in a multiple-unit consist, but is
  "for emergency stop only"; normal shutdowns use the stop button on the
  control compartment. After a red-button stop, push the black Run
  button in to reset it before restarting. **Confirmed**, sourced (C420,
  "Emergency Engine Shut Down"; FA's RSD-16 the same, above).
- **Emergency fuel cutoffs** (one each side by the fuel tank, one in the
  cab) stop the fuel pump and so the engine; reset in the cab before
  restarting. **Confirmed**, sourced (C420, "Emergency Fuel Cut Off").
- **The older RS-3 (1951)** has the emergency Stop-Run buttons ("Engine
  Stop Button to be used for Emergency Stop ONLY") but no normal stop
  button on the control compartment: its engine is stopped by turning
  the engine control switch to **Off**. **Confirmed**, sourced.
- **A battery left on with the engine stopped runs down.** With the
  engine dead the charging generator stops, and "the battery voltage
  will weaken enough in a few hours to prevent further locomotive
  operation" (RS-11, "Operating With Lead Unit Idling or Shut Down").
  FA's RSD-16 crews, with charging failed, could run on to the next
  station on the battery with as few lights as possible (La Fraternidad
  p. 209). **Confirmed**.
- **Idling or shutting down during a wait.** With nobody on watch, FA
  says stop (art. 243 b). With the crew aboard, no FA rule was found
  (**Unconfirmed**). ALCo's manuals give no general rule either: "keep
  engine idling if conditions permit" (RS-3, RS-11) is said only of a
  lead unit cut out while its dynamic brakes are used in a multiple-unit
  consist, and an engine with a failed traction motor blower "may be run
  at IDLE speed to protect against freezing, but otherwise it should be
  shut down" (RS-3). Drain the water from a unit left dead in freezing
  weather (RS-11). **Confirmed** for those cases only.

## The RSD-35 at FA

- **Same controls.** ALCo's DL-535 brochure (the RSD-35's model) labels
  a **control stand** and a separate **control compartment**, with the
  batteries below, as on the RS-11 and FA's RSD-16 (whose crews called
  them the *torre de control* and the *gabinete de alta tensión*).
  **Confirmed** for the layout's parts; that each switch sits where the
  RSD-16's does is **analogue**.
- **MLW-built units.** FA's RSD-16 manual tells "unidades Montreal"
  apart from ALCo-built ones where parts sit differently (the D.M.R.
  relay, air cocks, shutter cocks). Its fault tables give the start and
  stop controls once for both (La Fraternidad pp. 204–206, 210), but its
  one compartment diagram (p. 212) is the ALCo-built unit's; the Montreal
  compartment, the kind the RSD-35s had, isn't drawn, so where each
  switch sits on an MLW unit is **Unconfirmed**. The San
  Martín's 70 RSD-35s were MLW-built ([locomotives.md](locomotives.md#alco-rsd-35-the-yard-engine)).
  **Confirmed** for the RSD-16; analogue for the RSD-35.
- **Brakes.** The DL-535 has an air compressor-exhauster; that this is
  for vacuum brakes (FA's train brake) is an inference, as the brochure
  doesn't say. FA's RSD-16 manual has its own "Sistema neumático
  compresor exhaustor" section with vacuum gauges in cm (p. 210). Either
  way it changes the brake test before moving, not the start.
  **Confirmed** (brochure label, RSD-16 manual), inference for the
  RSD-35.
- **Today's names.** The 2010s RSD-35 inspection sheet names the *llave
  cuchilla de batería*, *interruptores de campo*, *contactores de arranque
  CK1-CK2* and *motor bomba de combustible*. It is today's practice, the
  method's last resort; it backs the 1985 names but says nothing of the
  FA era's procedure.

## Against #311's guessed steps

The decision card guessed: battery, fuel pump (prime), engine control
switch, hold Start until it catches, warm-up before loading.

| Guess | What the sources say | Differs? |
|---|---|---|
| 1. Battery switch | *Llave cuchilla* first | Same |
| 2. Fuel pump (prime) | The **control and fuel pump breakers** (FA: MCB, F.P.B. and M.F.P.B.); wait for fuel pressure. Priming *is* running the pump; there's no prime button to hold (that's EMD) | Slightly: "control and fuel pump", and it waits for pressure |
| 3. Engine control switch | RS-11 and C420: to **Idle** before the fuel pump; older ALCos: at **Off**, fuel pump first. Either way it goes to **Run** (FA: *MARCHA*) at the end of the start | Yes: set at Idle (or Off) to start, then Run |
| 4. Hold Start until it catches | Hold **until the light goes out** (RS-11: starting light; FA's RSD-16: low oil pressure light): past the catch, until oil pressure is up. Let go early and the engine stops; it must stop turning before another try; two or three tries, then recheck | Yes: held longer than "until it catches", and an early release stops it |
| 5. Warm-up before loading | Single unit: Run at once, then 49 °C (120 °F) water "if possible" **before notching up**, then the **generator field switch** to move. Warm-up before Run is the multiple-unit "on the line" case | Same idea; warm-up gates notching up, and the guess has no generator field switch |
| Shutdown: Stop, battery off | Generator field off, engine control switch to Idle, **hold the stop button** (FA: *botón de parada*) until the light lights, breakers off, battery off. The red stop button is emergency-only. FA's rule: stop the engine whenever nobody stays with the loco | Mostly the same; Stop is *held*, and the field and breakers come off too |

So a five-control strict panel true to these sources would be, for Tom to
choose (design, #311):

1. **Battery switch** (*llave cuchilla*).
2. **Control and fuel pump** (one control for MCB and the fuel pump
   breakers; waits for fuel pressure).
3. **Engine control switch: Idle / Run** (*llave control*, *MARCHA*).
   Idle to start, Run as the start's last step.
4. **Start button** (*botón de arranque*), held until the light goes out.
5. **Generator field switch** (*llave de campo del generador*), closed to
   move; the throttle waits for 49 °C if Tom wants warm-up to gate it.

and a shutdown of field off, engine control switch to Idle, **Stop held
until the light lights**, control and fuel pump off, battery off. Other
facts the game could use: one indicator light, lit until oil pressure is
up; a battery left on with the engine dead runs flat in a few hours;
opening the battery with the engine running doesn't stop it; a failed
start must spin down before the next try; and FA's rule that a loco left
alone has its engine stopped. Whether to use any of them is Tom's call.
