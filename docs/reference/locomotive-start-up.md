# Starting and shutting down an ALCo diesel (the RSD-35)

How the crew of an ALCo road switcher brought a cold engine to life, made
it ready to work, and shut it down again, from ALCo's own operating
manuals. Researched 2026-12-30 for #311 (the start-up panel), which
builds on #310 (the engine's start: crank, catch, rough, settle).

The procedure is ALCo's, the same in every ALCo-GE road switcher manual
found from 1951 to 1963, so it holds for every ALCo the game models: the
RSD-35 (yard engine), the RSD-16 (*Aconcagua*, through freights) and any
later DL-5xx. FA's RSD-35 is the case, under [The RSD-35 at FA](#the-rsd-35-at-fa).

**Decided (Tom):**
- **A short cab panel, in strict order, with shutdown** (2026-12-30,
  #311): about five thumb-sized controls in the real order. A missed or
  out-of-order step does no damage: the engine won't crank or catch, and
  a notice says which step is missing. A Stop control (and battery off)
  lets the player save idle fuel. The exact steps waited on this research.

**Status, in short:** the steps and their order are **Confirmed** for
ALCo's domestic road switchers of the RSD-35's years (manuals of 1959
and 1963) and **analogue** for FA's RSD-35: no FA or MLW export
operating manual was found. Warm-up time is **Assumed**. Each claim below
carries a README status and the project's research-method tag:
**sourced** (said of ALCo road switchers by ALCo), **analogue** (said of
another model, railway or era), **invented** (no source).

## Sources

In the order the research method ranks them. None is FA's own.

| Source | What it is | Used for |
|---|---|---|
| ALCO Products, *Operating Manual TP-426, Model RS-11 BTM Road Switcher* (DL-701 BTM), November 1959, from [rr-fallenflags.org](https://www.rr-fallenflags.org/manual/rs11-op.pdf) | ALCo's engineman's manual for an 1,800 hp 251-engined road switcher, two years before the first RSD-35 | The procedure; the main source |
| ALCO Products, *Operating Manual, Century 420 / Century 424* (DL-721A, DL-640A), dated "563" in its footers (May 1963), from [rr-fallenflags.org](https://www.rr-fallenflags.org/manual/c420-om.pdf) | The same manual for ALCo's next road switchers, built while the last RSD-35s were | Confirms the 1959 procedure word for word |
| American Locomotive / General Electric, *TP-800, 4 Motor Road Switcher* (RS-3), form date "951", [rr-fallenflags.org](https://www.rr-fallenflags.org/manual/rs3-rs3.html) | The older 244-engined road switcher | Where the procedure changed (start switch, shutdown) |
| ALCO, *DL-535 / DL-534* export brochure, c. 1964 (project files, `research/rolling-stock-looks/sources/alco/`) | The RSD-35's own model, for sale abroad | That the RSD-35 has the same control stand and control compartment |
| Indian Railways, *WDM2 GE Gov., Starting Circuit*, IRIMEE ([PDF](https://rskr.irimee.in/sites/default/files/ALCO%20loco%20WDM%202%20STARTING%20CKT.pdf)) | Training notes on the starting circuit of the WDM-2, ALCo's DL-560C export model of 1962 on, 251 engine, GE equipment | Why holding Start matters: what the circuit waits for |
| A. Bahadur, *Starting a WDM-2 Diesel Locomotive*, [IRFCA](https://irfca.org/docs/wdm2-starting.html) | An enthusiast's write-up of the same, today's practice | That export ALCos start the same way |

Not found: an FA rulebook rule on starting or stopping a diesel (the
RITO has none: searched for *batería*, *arranque*, *puesta en marcha*,
*apagar*, *motor diesel*), an FA or MLW operating manual for the
RSD-35 or RSD-16, or a crew memoir describing a start. Two Argentine
manuals on Scribd are leads (below), not read.

## Starting the engine

### Before starting

ALCo's manual has the crew check the engine room first (RS-11 1959, "In Engine
Compartment"; C420 1963 the same): no rags or tools near moving parts, lube oil
and cooling water drain valves closed, oil and water levels, governor
oil, emergency fuel shutoff open, radiator shutters and fan on
automatic, air cocks open, overspeed trip set. In the cab the throttle is
at Idle and the reverse and selector handles are Off, the ground relay
isn't tripped, and all traction motors are cut in. **Confirmed**,
sourced. None of this is a control on the panel the game needs; it is
the walk-round before it.

### The steps

The RS-11 manual's "Starting Diesel Engine", 1959, with the 1963 C420
manual's wording where it adds something. **Confirmed**, sourced for
ALCo road switchers 1959–63; analogue for FA's RSD-35.

| # | Step | What the crew sees | Notes |
|---|---|---|---|
| 1 | **Close the battery switch**, in the lower right corner of the control compartment | Lights work; the battery voltmeter reads | The compartment is the cabinet at the back of the cab |
| 2 | All circuit breakers on the control compartment panel closed | | Normally left closed |
| 3 | Throttle to **Idle**, reverse and selector handles to **Off** | | The throttle can't leave Idle without the reverse handle in, so this is the at-rest state |
| 4 | **Engine control switch to Idle** | | On the front of the control compartment, beside the start button |
| 5 | **Close the control and fuel pump breakers** on the engineman's control panel (C420: and reset the stop-run button and emergency fuel cutoff) | The fuel pump runs; **fuel oil pressure builds to 35–50 psi** (2.4–3.4 bar). The **starting indicating light**, over the start button, lights | The light stays on until the engine runs with oil pressure. If the engine control switch is at Run instead, the alarm bell rings and the low oil light lights too |
| 6 | **Push the start button and hold it** while the engine cranks, **until the starting indicating light goes out** | The engine cranks, fires and picks up | "Releasing the Start Button before the light goes out will stop the engine" |
| 7 | Don't flatten the battery cranking: after two or three failed tries, recheck the whole preparation | | The 1951 RS-3 manual adds: if the engine stops after an early release, it **must come to a complete stop** before cranking again |
| 8 | Check lubricating oil pressure: **35 psi minimum** (2.4 bar) | | RS-3 (244 engine): 15 psi |
| 9–12 | Crankcase exhauster breaker open, check the oil level at idle, close it again, check the exhauster light | | A routine check; not a start control |
| 13 | **Engine control switch to Run** | | Only now does the engine answer the throttle |

Then, before moving (RS-11, "Before Moving a Train"): brake handles and reverse lever in,
air pressures checked, brake test, hand brake released, and **"Have at
least 120° F water temperature, if possible, before notching up"**
(49 °C). To move, the crew **closes the generator field switch**, puts
the reverse handle Forward or Reverse and the selector to 1, releases
the brakes and opens the throttle. **Confirmed**, sourced.

### What the controls do

- **Battery switch.** Connects the battery to every circuit; pulled out
  with the engine stopped, "all electric apparatus on the locomotive is
  dead" (ALCo S-1/S-2/RS-1 operator manual,
  [rr-fallenflags.org](https://www.rr-fallenflags.org/manual/s1-gen.html)).
  **Confirmed**, sourced.
- **Control breaker** energizes the control circuits; **fuel pump
  breaker** starts the electric fuel pump that lifts fuel from the tank
  to the injection pumps. On ALCo the fuel is primed simply by running
  this pump until the gauge shows pressure; there is no separate prime
  button. The EMD-style "Fuel Prime / Engine Start" switch, held in
  prime for 10–15 s, is a different maker's design. **Confirmed**,
  sourced (ALCo); EMD from its GP38 manual
  ([rr-fallenflags.org](https://www.rr-fallenflags.org/manual/gp38-sec2.html)).
- **Engine control switch** (Off, Idle, Run). At **Idle** the engine
  runs but stays at idle whatever the throttle says, and its unit gives
  no power or dynamic braking: ALCo calls this "taking the engine off the
  line". At **Run** it follows the throttle. It is set to Idle to start
  and to Run once warm. **Confirmed**, sourced (RS-11, "Operating With Lead Unit Idling or Shut Down" and
  "Taking Diesel Engine Off the Line").
- **Start button.** Cranks the engine from the battery: the main
  generator is run as a motor through two starting contactors, CK1 and
  CK2 (WDM-2 circuit notes; the same contactors are named in an FA
  RSD-35 inspection sheet, below). The button also holds the engine's
  low-oil shutdown off. In the WDM-2's circuit the engine "holds" on its
  own only once it turns at **over 220 rpm and lube oil pressure reaches
  1.6 kg/cm²**; that is when the starting light goes out. Let go sooner
  and the governor shuts the fuel off. **Confirmed** for the WDM-2;
  analogue for the RSD-35, whose manuals say only "until the light goes
  out".
- **Generator field switch.** Lets the main generator feed the traction
  motors. Closed to move, opened before shutdown. With it open the
  engine can run at any speed and the loco won't move; ALCo uses that for
  faster air pumping. **Confirmed**, sourced.
- **Starting indicating light** (white). Lit while the engine isn't
  holding on its own; out once it is. **Confirmed**, sourced.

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

## Shutting down

The RS-11 manual's "Shutting Down Diesel Engine", 1959 (C420, 1963, the
same). **Confirmed**, sourced for 1959–63; analogue for FA's RSD-35.

1. **Open the generator field switch.**
2. **Engine control switch to Idle.**
3. **Press and hold the stop button**, beside the start button on the
   control compartment, **until the starting light (white) lights.**
4. Apply the hand brake and release the air brakes.
5. Open all other switches and circuit breakers on the engineman's
   control panel (control, fuel pump, lights).
6. **Open the battery switch.**

- **The red stop button** on the control stand (the stop-run switch)
  stops the engine, and every engine in a multiple-unit consist, but is
  "for emergency stop only"; normal shutdowns use the stop button on the
  control compartment. After a red-button stop, push the black Run
  button in to reset it before restarting. **Confirmed**, sourced (C420,
  "Emergency Engine Shut Down").
- **Emergency fuel cutoffs** (one each side by the fuel tank, one in the
  cab) stop the fuel pump and so the engine; reset in the cab before
  restarting. **Confirmed**, sourced (C420, "Emergency Fuel Cut Off").
- **The older RS-3 (1951)** has no stop button: the engine is stopped by
  turning the engine control switch to **Off**, and started with a
  start *switch* turned and held. The RSD-35's years used the button
  pair. **Confirmed**, sourced.
- **A battery left on with the engine stopped runs down.** With the
  engine dead the charging generator stops, and "the battery voltage
  will weaken enough in a few hours to prevent further locomotive
  operation" (RS-11, "Operating With Lead Unit Idling or Shut
  Down"). **Confirmed**, sourced.
- **Whether FA crews shut engines down during waits.** Not found
  (as in [diesel-traction.md](diesel-traction.md#fuel)). The manuals'
  only steer is to keep an engine idling "if conditions permit" to hold
  battery charge, air and temperature (RS-3), and to drain the water if
  it is left dead in freezing weather. **Unconfirmed**.

## The RSD-35 at FA

- **Same controls.** ALCo's DL-535 brochure (the RSD-35's model) labels
  a **control stand** and a separate **control compartment**, with the
  batteries below, as on the RS-11 the manual describes. **Confirmed**
  for the layout's parts; that each switch sits where the RS-11's does is
  **analogue**.
- **What differs for export.** The DL-535 has an air
  compressor-exhauster for vacuum brakes (FA's brake), not straight air.
  That changes the brake test before moving, not the start. **Confirmed**
  (brochure), analogue for the start.
- **Leads not read.** Two FA-era Argentine manuals are on Scribd, which
  blocks automated reading; seen only through search summaries, so
  **Unconfirmed**: *Mantenimiento Locomotora ALCO RSD-35, Rev. A*
  ([scribd 517443990](https://www.scribd.com/document/517443990/Rev-A-ALCO-RSD-35)),
  an inspection sheet that names the starting contactors CK1–CK2; and
  *Manual Averías Alco RSD 16*
  ([scribd 528947644](https://es.scribd.com/document/528947644/Manual-Averias-Alco-RSD-16)),
  a fault guide that has the crew hold the *botón de arranque* (start
  button) while checking CK1 and CK2 when the engine won't start.
  Either would confirm the FA names of the controls; reading them by
  hand is the next step if Tom wants the panel's labels in FA's words.
- **Spanish names** for the panel (*llave de batería*, *bomba de
  combustible*, *llave de control del motor* with *ralentí / marcha*,
  *botón de arranque*, *botón de parada*): only *botón de arranque* is
  seen in an FA source (above, Unconfirmed); the rest are **Assumed**
  (invented), a translation of ALCo's English.

## Against #311's guessed steps

The decision card guessed: battery, fuel pump (prime), engine control
switch, hold Start until it catches, warm-up before loading.

| Guess | What the sources say | Differs? |
|---|---|---|
| 1. Battery switch | Battery switch first | Same |
| 2. Fuel pump (prime) | The **control and fuel pump breakers**, closed together; wait for fuel pressure. Priming *is* running the pump; there's no prime button to hold (that's EMD) | Slightly: one step, "control and fuel pump", and it waits for pressure |
| 3. Engine control switch | Set to **Idle** for the start (1959–63 manuals put it *before* the fuel pump; the 1951 one after; either works). It goes to **Run** only at the end | Yes: it is set twice, Idle to start and Run once warm |
| 4. Hold Start until it catches | Hold **until the starting light goes out**: past the catch, until oil pressure is up. Let go early and the engine stops; it must stop turning before another try; two or three tries, then recheck | Yes: held longer than "until it catches", and an early release stops it |
| 5. Warm-up before loading | 49 °C (120 °F) cooling water before notching up, "if possible", then engine control switch to Run, then the **generator field switch** to move | Same idea; it ends with Run and the generator field switch, which the guess doesn't have |
| Shutdown: Stop, battery off | Generator field off, engine control switch to Idle, **hold the stop button until the starting light lights**, breakers off, battery off. The red stop button is emergency-only | Mostly the same; Stop is *held*, and the field and breakers come off too |

So a five-control strict panel true to ALCo's manuals would be, for
Tom to choose (design, #311):

1. **Battery switch.**
2. **Control and fuel pump** (one control; waits for fuel pressure).
3. **Engine control switch: Off / Idle / Run.** Idle to start.
4. **Start button**, held until the starting light goes out.
5. **Generator field switch**, closed to move once warm (with the engine
   control switch at Run).

and a shutdown of field off, engine control switch to Idle, **Stop held
until the light lights**, control and fuel pump off, battery off. Other
facts the game could use: the white starting light as the panel's
indicator; a battery left on with the engine dead runs flat in a few
hours; a failed start must spin down before the next try. Whether to use
any of them is Tom's call.
