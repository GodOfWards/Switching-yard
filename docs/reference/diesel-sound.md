# Diesel engine sound: how an ALCo 251 sounds, and how to make it in code

What a medium-speed locomotive diesel sounds like and why, the numbers a
sound model needs, how train simulators and procedural audio build one,
and freely licensed recordings to compare against. Researched 2026-12-28
for #235, to give #234's "better code model" (Tom's choice) its facts.
Statuses as in [README.md](README.md), with Tom's research tags
(2026-12-26) beside them: Confirmed and Secondary are **sourced**;
**Assumed (analogue)** is taken from another engine or a simulator;
**Assumed (invented)** has no source and is a starting value, retunable.
**Code** marks what was read in `src/` on `main` (v0.32.0), which is
sourced from the game itself. Nothing here changes the game; the sound
code is #234's.

## Short answer

A locomotive diesel is a slow, big engine: the RSD-35's inline-six 251
fires only 20 times a second at idle and about 50 at full, so its
exhaust beats are close to being heard one by one, each a deep pressure
pulse ringing in a short, wide stack. Over that sits a turbocharger whine
that lags behind the throttle, and the whole sound changes with the
generator's load as well as with rpm. The rpm itself never jumps: the
governor drives it toward each notch's speed over seconds.

The game's v0.32.0 engine misses most of that (Code, see below): it is
built as a V12, its firings are bursts of white noise rather than
pressure pulses, each notch is a fixed loop crossfaded to the next, and
the turbo is a fixed tone with no lag and no load. The recommended
model is a live **pulse train through resonators** (one pulse per
cylinder firing, the exhaust as tuned delay lines), run in an
AudioWorklet, or in a Worker in short blocks where a worklet can't run
(plain http, as on Tom's phone), with a continuous rpm, load and turbo
spool, and finished
with the band levels already measured from Tom's recordings (a GT22CW's
EMD 12-645, so an analogue colour for the ALCo, Assumed). Step plan at
the end.

## The engines

### Figures

| | Value | Source | Status |
|---|---|---|---|
| RSD-35 (the player's loco) engine | ALCO **6-251-D**, inline six, 1,370/1,215 CV (1,350/1,200 hp), turbosupercharged | ALCO's DL-535 and DL-535-B/S brochures (project files, `research/rolling-stock-looks/sources/alco/`); the RSD-35 is a DL-535 ([locomotives.md](locomotives.md#alco-rsd-35-the-yard-engine)) | Confirmed for the DL-535; Secondary for FA's units |
| RSD-16 (*Aconcagua*, through freights) engine | ALCO **12-251-C**, 2,180 CV (2,150 bhp) "set at 1,980 CV (1,950 HP) for this application" | ALCO's DL-543/DL-541 brochure (same folder); the DL-541 succeeded the RSD-16 (DL-540) ([rolling-stock-looks.md](rolling-stock-looks.md)); matches locomotives.md's ~1,950 hp | Confirmed for the DL-541; Secondary for FA's RSD-16s |
| Bore × stroke | 9 × 10.5 in (229 × 267 mm) | [Wikipedia: ALCO 251](https://en.wikipedia.org/wiki/ALCO_251) | Secondary |
| Turbocharger | exhaust-driven, intercooled (the 251's improvement on the 244) | [Wikipedia: ALCO 251](https://en.wikipedia.org/wiki/ALCO_251) | Secondary |
| Speed range, 16-251B (Indian WDM-2) | 400–1,000 rpm | [Wikipedia: WDM-2](https://en.wikipedia.org/wiki/Indian_locomotive_class_WDM-2) | Secondary |
| Rated speed by rating letter | 1,000, 1,050 or 1,100 rpm (Fairbanks Morse 251 rating table) | [Scribd copy](https://www.scribd.com/document/412645870/Fairbanks-Morse-ALCO-251), read through a search summary only | Unconfirmed |
| Game's engine rpm | idle 400, notch 8 1,025 (`ENGINE_RPM`) | Code | Assumed, near the above |
| Rpm at each notch, 251 | **not found** | — | — |
| GM GT22CW (the source of Tom's recordings) engine | EMD **12-645E3**, two-stroke V12, 2,475 hp gross (2,250 for traction); 315 rpm minimum, 900 maximum | [Wikipedia: EMD GT22 Series](https://en.wikipedia.org/wiki/EMD_GT22_Series); [The Diesel Shop: GT22CU and GT22CW](https://thedieselshop.us/Data%20EMD%20GT22CU.HTML); that the recordings are a GT22CW: Tom, 2026-12-28 | Secondary (figures); Confirmed (source, Tom) |
| EMD 16-645E3, for comparison | idle 315 rpm (low idle 200), notch 8 900; two-stroke | [Wikipedia: EMD 645](https://en.wikipedia.org/wiki/EMD_645); [PMC table](https://pmc.ncbi.nlm.nih.gov/articles/PMC7312617/table/ijerph-17-03788-t001) | Secondary |
| Firing order, 251 | **not found**. Inline sixes commonly fire 1-5-3-6-2-4 at even 120° intervals | general four-stroke practice ([Wikipedia: Firing order](https://en.wikipedia.org/wiki/Firing_order)) | Assumed (analogue) |
| V angle and firing, 12-645 (Tom's recordings) | 45° V; fires 1-7-4-10-2-8-6-12-3-9-5-11, at gaps alternating 45° and 15°, a pattern repeating every 60° of crank: a strong 6th order at rpm / 10 (31.5 Hz at 315 rpm) | [Wikipedia: EMD 645](https://en.wikipedia.org/wiki/EMD_645), firing-order note | Secondary |
| V angle, 251 V engines | **not found**. A V12 fires evenly (every 60°) only at a 60° V or with split crankpins; otherwise unevenly, which is part of its sound | general engine practice | Assumed (analogue): even 60° until found |

Notch rpm between idle and notch 8: one forum post says EMD's notch speeds
look uneven because they were picked to avoid vibration criticals
([OGR forum](https://www.ogrforum.com/topic/rt-what-do-the-throttle-positions-relate-to),
Unconfirmed). Until a 251 table turns up, **Assumed**: notch 1 at idle
rpm, then even steps to notch 8 (400, 400, 489, 579, 668, 757, 846, 936,
1,025 for idle and N1–N8 with the game's range). A 251 notch table would
replace this.

### What the ear hears: firing frequency

A four-stroke fires each cylinder once every two turns, so the firing
frequency is rpm / 60 × cylinders / 2; a two-stroke, once a turn
(general engine physics: the sound is built of harmonics at whole
multiples of the crank's turning rate, and on a four-stroke also at half
multiples, because each cylinder's cycle takes two turns). The values
below are worked from that rule.

| Engine | Idle | Notch 8 | Crank turn (1st order) | One full cycle (½ order) |
|---|---|---|---|---|
| 6-251, 4-stroke (RSD-35) | 20 Hz at 400 rpm | 51 Hz at 1,025 | 6.7–17 Hz | 3.3–8.5 Hz |
| 12-251, 4-stroke (RSD-16, if 12) | 40 Hz | 103 Hz | 6.7–17 Hz | 3.3–8.5 Hz |
| 16-251, 4-stroke | 53 Hz | 137 Hz | 6.7–17 Hz | 3.3–8.5 Hz |
| 12-645, 2-stroke (GT22CW) | 63 Hz at 315 | 180 Hz at 900 | 5.3–15 Hz | — |
| 16-645, 2-stroke (EMD) | 84 Hz at 315 | 240 Hz at 900 | 5.3–15 Hz | — |

This is the main reason an ALCo six "chugs" while an EMD 16 "chants": at
20 Hz the beats sit at the edge of being heard one by one, and at 84 Hz
they fuse into a tone. The cycle's ½ order (3–8 Hz) is the slow lope you
hear when one cylinder is a little stronger than the others
(Assumed, invented, from the table).

### Turbocharger

- Exhaust-driven on the 251, so it only spins up once the exhaust has
  the energy: turbo lag. Forum posts say ALCos (and older GE engines)
  "smoke up" when notched up quickly, from that lag
  ([Trains.com forum](https://forum.trains.com/t/a-question-about-the-rs27/211901),
  read through a search summary; Unconfirmed). EMD's 645 turbo is gear-driven at low notches and freewheels
  at high ones (an overrunning clutch; a blower at low speed), which is
  why its whine follows the throttle more closely
  ([Wikipedia: EMD 645](https://en.wikipedia.org/wiki/EMD_645), Secondary).
- Turbo speed: about 18,000–19,000 rpm on a WDM-2 (16-251B) in an IRFCA
  turbocharger run-down check, which also says a good turbo takes over
  90 s to stop freewheeling (IRFCA page, read only through a search
  summary; the page refused a direct fetch) — Unconfirmed.
- Whine frequency = turbo rev/s × blade count. Blade count not found;
  with 12–20 blades at 18,000 rpm it would be 3.6–6 kHz at full; the one
  clear turbo tone in Tom's recordings (`motor_gt22`, below) runs 1.5 kHz
  at idle to 2.65 kHz at full, but that is a 645's turbo, which follows
  the throttle differently (above). **Working range: 1.5 kHz at idle to
  3 kHz at full** (Assumed, invented, between the two, with the 645 as an
  analogue; v0.32.0 uses 1.8–3.8).
  Enthusiasts single out the ALCo 539's and turbo units' high whine
  ([Trains.com forum](https://forum.trains.com/t/sound-in-locomotives-which-do-you-prefer/96960?page=3),
  read through a search summary; Unconfirmed).

### Rpm ramp and load

- **Rpm**: each notch sets the governor's target speed and the governor
  moves the fuel racks to reach it
  ([US patent 4,634,887](https://patents.justia.com/patent/4634887),
  Secondary). No 251 ramp rate was found. Open Rails' diesel model caps
  the change at `ChangeUpRPMpS` / `ChangeDownRPMpS` and also limits how
  fast that rate itself changes (`RateOfChangeUp/DownRPMpSS`, J): the rate
  can grow by at most J each second and is capped at √(2·J·Δrpm) as the
  target nears, so a run-up starts and ends gently
  ([Open Rails manual, physics](https://open-rails.readthedocs.io/en/latest/physics.html);
  the √ cap is in its `DieselEngine.cs`, `UpdateRPM`, as read by this
  PR's review). Its example engine uses 50 rpm/s up, 20 down and J = 5
  rpm/s². Secondary for Open Rails; Assumed (analogue) for the 251.
  Worked with the game's range (idle 400, a notch 89 rpm, full 1,025):

  | Curve | One notch up | One notch down | Idle to full | Full to idle |
  |---|---|---|---|---|
  | Open Rails example (50 / 20 rpm/s, J = 5) | 8.0 s | 8.0 s | 22.1 s | 34.8 s |
  | Open Rails' caps alone, no J | 1.8 s | 4.5 s | 12.5 s | 31.2 s |
  | PR 237 as built (60 / 45 rpm/s, no J) | 1.5 s | 2.0 s | 10.4 s | 13.9 s |
  | **Working curve: 60 / 45 rpm/s, J = 25** | **3.6 s** | **3.6 s** | **12.6 s** | **15.5 s** |

  The working curve keeps PR 237's rates and adds Open Rails' easing with
  a J that rounds the ends without making a notch take 8 s (Assumed,
  invented). Measured `motor_up` / `motor_down` times would inform it
  (not measured yet; Open), though they are a GT22CW's 645 governor, an
  analogue for the 251, not its own.
- **Load** is separate from rpm: the load regulator raises the main
  generator's excitation as the engine comes up to speed
  ([Trains.com forum](https://forum.trains.com/t/diesel-locomotive-load-regulator-controls/211888),
  Unconfirmed). The game already models load moving toward the notch's
  share over `LOAD_UP_SECONDS` (4 s) and `LOAD_DOWN_SECONDS` (1 s) (Code).
  A loaded engine sounds different from an unloaded one at the same rpm,
  which is why Open Rails can drive sounds by power or torque, not only
  rpm ([Open Rails manual, sound](https://open-rails.readthedocs.io/en/latest/sound.html),
  Secondary).
- **So a notch-up sounds like** (Assumed, invented, from the above): the rpm starts
  rising at once, the exhaust gets harder as load follows, the turbo whine
  comes in late, and for a second or two the engine sounds heavy and rough
  (the "smoke" moment). A notch-down: the exhaust softens at once as load
  drops, the rpm sinks slowly, and the whine hangs on and dies away.

## Why v0.32.0's engine doesn't sound like one (Code)

Read in `makeEngine()` and `setEngine()` in `src/09b-sound.js`.

1. **Wrong engine.** `ENGINE_CYLINDERS = 12`: a V12 firing at 40–103 Hz,
   not the RSD-35's six at 20–51 Hz. The chug is gone before anything
   else is tried.
2. **Firings are noise, not pulses.** Each firing is an 80 ms burst of
   noise decaying with a 15 ms time constant; 75 % of it is a fixed
   waveform per cylinder, so v0.32.0 does have a per-cylinder beat. A real exhaust pulse is a pressure wave, mostly energy
   below a few hundred hertz, whose repetition makes the engine-order
   harmonics. White-noise bursts give a hiss with a rhythm. The FFT
   shaping to Tom's octave-band levels fixes the overall tilt but can't
   add harmonics that aren't there.
3. **A fixed loop per notch.** Eight pre-made 3 s loops; a notch change
   crossfades two loops at different rpm over 1.5 s, which sounds like
   two engines, not one changing speed. No pitch glide.
4. **No load or turbo behaviour.** The turbo is a fixed sine per notch;
   nothing lags, nothing depends on load.
5. **A 3 s pattern.** The per-firing randomness is baked into the loop,
   so the same variation repeats every 3 s.

## How others make a diesel

| Approach | How | Who | Fits here? |
|---|---|---|---|
| **A. Loops by notch, crossfaded and pitched** | A recorded loop per notch (sometimes loaded and unloaded sets), pitch-shifted a little around its notch's rpm and crossfaded by rpm; run-up and run-down recordings for transitions | Trainz ([wiki](https://game.ts2009.com/mediaWiki/index.php/Engine_and_Track_sounds)), Open Rails / MSTS (sounds keyed to throttle, rpm and power: [manual](https://open-rails.readthedocs.io/en/latest/sound.html)), DCC decoders ([ESU S0767, ALCo 12-251B recorded from an MLW RS-18](https://projects.esu.eu/projects/print/S0767)), crossfading patents ([US 2006/0177797](https://patents.justia.com/patent/20060177797)) | The right frame for the ramp, and what #234 is building now. With code-made loops it only moves the problem: the loops must be good first |
| **B. Granular / pitch-synchronous** | Cut a recording into one-engine-cycle grains and re-join them at the wanted rpm (PSOLA / HSOLA), or a commercial granular engine | [Jagla, Maillard & Martin 2012 (JASA)](https://hal.archives-ouvertes.fr/hal-00730614), [ICASSP 2012](https://hal.archives-ouvertes.fr/hal-00661228v2); [Crankcase REV for Wwise](https://www.audiokinetic.com/products/plug-ins/crankcase-rev/) | Best for recordings that can't ship anyway; needs a recording to cut from. Not for a code-only engine |
| **C. Additive: harmonics plus noise** | One sine per engine order (½, 1, 1½ …), amplitudes looked up by rpm and torque from measured tables; noise modulated by the firing; a resonator bank | [Doerfler & Wyse 2026](https://arxiv.org/abs/2603.07584v1): 128 orders up to 64, noise bursts shaped by orders ½–2, and exhaust resonance from a bank of parallel feedback delay networks tuned to characteristic exhaust resonance frequencies | Good, and the tables could be measured from Tom's recordings as numbers only. 30–60 sines in a worklet is cheap. Harder to make lumpy and alive than D |
| **D. Physically informed: pulses through resonators** | A pulse per cylinder firing, timed by crank angle and firing order, each a little different; the intake, manifold and exhaust as digital waveguides (delay lines with feedback); throttle, cylinders and pipe lengths as parameters | [Baldan et al. 2015](https://air.iuav.it/handle/11578/264484) (procedural, cheaper than samples); the Sound Design Toolkit's [motor model](https://sdt.lim.di.unimi.it/docs/API/v2.2-078/group__motor.html) (four/two-stroke, 1–12 cylinders, rpm, throttle, intake/extractor/exhaust/muffler/outlet lengths, asymmetry); Farnell's *Designing Sound* engine practical (pulses timed by delay lines, filtered noise for the block: [companion](https://mitp-content-server.mit.edu/books/content/sectbyfn/books_pres_0/8375/designing_sound.zip/practical22.html)) | **Recommended.** Rpm glides for free, load changes the pulses, the I6's beat comes from the model, tiny code |

A patent on vehicle sound synthesis notes that repeating one firing
waveform sounds monotonous, so each firing must vary
([US 6,859,539](https://image-ppubs.uspto.gov/dirsearch-public/print/downloadPdf/6859539),
Secondary). Model-train sound makers say pitch-bending one loop is fine for
machinery but not for a prime mover
([Eurobricks](https://www.eurobricks.com/forum/forums/topic/181763-pfx-brick-sound-with-trains),
Unconfirmed). Both point away from a single fixed loop.

## The recommended model (D, finished with C's measured levels)

Every number below is a starting point to tune by ear, each a named
constant in the sound code: Assumed (invented) unless sourced, and retunable.

**State, updated every audio block** (display only; it holds no rule and
changes nothing in the simulation):
- `rpm` moves toward the notch's rpm on the working curve above
  (60 rpm/s up, 45 down, J = 25 rpm/s²).
- `load` is the game's own `controls.load`, already lagged (Code).
- `spool` (turbo, 0–1) moves toward `0.15 + 0.85 × load × rpm share`
  (rpm share 0 at idle, 1 at full), with a time constant of about 3 s up
  and 6 s down. The 0.15 floor is the turbo turning at idle on exhaust
  alone (Assumed, invented; the >90 s run-down is freewheeling with no
  exhaust at all).

**Source: the firings.**
- A crank-angle phase runs at rpm / 60 turns a second; one cycle is two
  turns. Each cylinder fires at its slot in the firing order, every 120°
  on a six, and (Assumed, V angle not found) every 60° on a twelve.
- Each firing is a pressure pulse, not noise: a fast rise (about 1 ms)
  and a decay of a few milliseconds, low-passed so most of its energy is
  under about 500 Hz, plus a little filtered noise riding on it (the
  burn's roar). Its strength is about 0.4 + 0.6 × load: a loaded engine
  is harder, not just faster.
- Each cylinder keeps its own fixed gain (±10–15 %) and pulse shape, which
  gives the ½-order lope; each firing adds jitter (gain ±5–10 %, timing
  ±1 % of the interval) drawn live, so nothing repeats.

**Filter: the exhaust.**
- Two or three waveguides (a delay line with feedback and damping) for
  the manifold and the stack, plus a body resonance or two as resonant
  band-passes. A pipe's quarter-wave resonance is c / 4L; with hot exhaust
  at c ≈ 500 m/s, a 1.5 m stack rings near 80 Hz and a 4 m manifold near
  30 Hz (Assumed lengths and gas speed). Tune the delays and feedback
  until the low bands sound right.
- Then one fixed EQ per notch, interpolated by rpm, from the band levels
  already in `SOUND_TARGETS.engine` (measured from Tom's recordings,
  numbers only; Code). That keeps the overall colour the recordings have,
  which is a GT22CW's EMD 12-645 (Assumed, analogue for the 251).

**Over it.**
- Turbo: two sines a few hertz apart plus narrow-band noise at
  1.5 kHz + 1.5 kHz × spool's rise above its floor (the working range
  above), loudness rising with spool. Because spool lags, the whine comes in late on a notch-up and
  hangs on a notch-down.
- Mechanical: soft clicks at the valve events (high-passed, quiet), a
  cooling fan's broadband hum that cuts in and out, and the traction
  motor blowers, engine-driven (diesel-traction.md), a whine following
  rpm. All small.
- Distance: a low-pass that closes with distance from the listener, on
  top of the existing pan and gain (Code: `SOUND_HEIGHT_PX`).

**Web Audio.**
- The best home is an `AudioWorkletProcessor`: per-sample control of the
  phase is what makes the rpm glide clean. Supported from Safari 14.1,
  iOS Safari 14.5, and current Chrome and Firefox
  ([caniuse](https://caniuse.com/mdn-api_audioworklet), Secondary). The
  processor's code is inlined as a string and loaded from a Blob URL, so
  `index.html` stays one file.
- **Risk: AudioWorklet runs only in a secure context** (https,
  `localhost`, and, in Chrome, likely `file://`)
  ([MDN](https://developer.mozilla.org/en-US/docs/Web/API/AudioWorklet),
  Secondary). Tom's phone serves the game over http
  ([../design/network-scale.md](../design/network-scale.md)); if the page
  is opened at a LAN address rather than `localhost`, `ctx.audioWorklet`
  is undefined, in exactly the setup the tuning is done in.
  **Settled by the spike (2026-12-28, #236, Confirmed on Tom's phone):**
  Simple HTTP Server opens the game at `http://127.0.0.1:8888`, which
  counts as a secure context, so `ctx.audioWorklet` is there and the
  live engine played smoothly (Android 10, Chrome, 48 kHz, 5 ms output
  latency). Headless Chromium matched it: the worklet loads over
  `localhost` and is missing over a LAN address. Worker blocks of 50 ms
  also played with no late block. So the game plays the engine in a
  worklet, and keeps the pre-made loops for a page without one (Code,
  #236). The paths weighed for that case:
  - **Chunks from a Worker** (works over http): the same synthesis code
    renders the engine in blocks of about 50–100 ms in a Web Worker
    (v0.32.0 already makes its sounds in one), the phase carried across
    blocks, each played as an `AudioBufferSourceNode` scheduled
    back-to-back; rpm, load and spool are sent with each block's request.
    An engine changes slowly, so 50–100 ms of control lag is not heard
    (Assumed, invented). Render at `ctx.sampleRate`, not `SOUND_RATE`,
    so the blocks aren't each resampled and their seams don't click, and
    keep two or three blocks queued so a main-thread stall leaves no gap.
    This may be the main path rather than the fallback.
  - `ScriptProcessorNode`: deprecated, but it still runs over http in
    current browsers and is a simpler stopgap than queued blocks
    (review of PR 238; Unconfirmed).
  - The pre-made loops pitched by `rpm / loop rpm` (approach A) stay as
    the last resort.
  - Or serve over https or `localhost`, which is Tom's setup choice.
- Write the synthesis as one plain function (state in, a block of samples
  out) so the worklet and the Worker run the same code.
- Cost: six pulses a cycle, three delay lines, a handful of biquads, one
  oscillator pair: a small fraction of one core on a phone (Assumed,
  invented).

### What a code model won't do well

Exact ALCo character comes from things no model here knows: the real
stack's shape, the turbo's blade count, the block's own rattles. Expect
"a convincing big slow diesel" rather than "that RSD-35", and tune it
against Tom's recordings by ear on his phone for colour and ramp feel
only: they are a two-stroke 12-645, not the 251 (Assumed, invented).

## Freely licensed recordings (checked 2026-12-28)

For listening and calibration; a CC0 or CC BY file could also ship. None
is a confirmed ALCo 251. Licences read on each sound's Freesound page.

| Sound | What | Licence | Use |
|---|---|---|---|
| [Freesound 135700](https://freesound.org/s/135700), kicknit79, "4000+hp v-16 emd locomotive" | EMD 16-cylinder on load test, notch 8, 1:28 | CC0 | A loaded engine at full: how hard the exhaust gets |
| [Freesound 146325](https://freesound.org/s/146325) / [146326](https://freesound.org/s/146326), themanitou | Three linked diesels idling, Quesnel BC, 2:00 | CC0 (both) | Idle texture, compressor |
| [Freesound 417553](https://freesound.org/people/Wakerone/sounds/417553/), Wakerone, "Engine Train Idle" | A loco idling at Retiro, Buenos Aires, 1:09, 96 kHz; model not named | CC0 | Argentine, so possibly FA-type; worth Tom identifying by ear |
| [Freesound 747794](https://freesound.org/s/747794), [747795](https://freesound.org/s/747795), [747797](https://freesound.org/s/747797), Fercraft64 | Renfe 333.107 idle and accelerating, short loops (about 1 s) | CC0 (all three) | An EMD-engined broad-gauge loco; transitions |
| [Freesound 17853](https://freesound.org/s/17853), patchen | Diesel approaches, idles, leaves, Austin TX, 1:32 | CC BY 4.0 | Idle and pull-away; credit if shipped |
| [Freesound 403888](https://freesound.org/people/arundasstp/sounds/403888/), arundasstp | Indian Railways diesel leaving Vaniyambalam, Kerala, phone, 16 kHz | CC BY 4.0 | Indian broad-gauge diesels were mostly ALCo-251 family; model not stated, so Unconfirmed |
| [Freesound 165122](https://freesound.org/s/165122), ultradust | Freight loco idles and departs, Seoul, 1:09 | CC BY 4.0 | Departure ramp |
| [Freesound 773336](https://freesound.org/s/773336), WeenyBeany | GE V16 (Pacific National NR) idle loop, 8.6 s | CC BY 4.0 | Four-stroke V16 idle |
| [Freesound 786067](https://freesound.org/people/chungus43A/sounds/786067/), chungus43A | **Synthesized** EMD 567: notch 7/8 down to idle and back, 1:16, made in BeepBox | CC0 | Proof a browser synth can get close; listen for its ramp |
| [Freesound 270867](https://freesound.org/s/270867) (Sulzer Type 2), [546944](https://freesound.org/s/546944) (Spartanburg idle) | | CC BY-NC 4.0 | **Excluded**: non-commercial |

Not found: any freely licensed ALCo 251 recording on Freesound (searches
for "alco", "WDM", "locomotora", "renfe locomotora" gave nothing useful).
Wikimedia Commons could not be searched: its API answered "too busy" and
429 on every try; worth another look.

## Tom's recordings, measured (2026-12-28)

Measured by the sound thread on Tom's private `tren` set, numbers only,
at 11 kHz; the audio stays out of the repo. **The set is from a GM
GT22CW** (Tom, 2026-12-28; #242), so its engine is an EMD 12-645E3, a
two-stroke V12 running 315 to 900 rpm (figures above). The measurements
are Unconfirmed: one analysis.

- **Harmonic spacing** (autocorrelation of the log spectrum over 15–800 Hz, spacings searched from 6 Hz):
  `motor_idle7` 15.1 Hz and `motor_idle8` 16.5 Hz, both clean, and matching
  the envelope's modulation; `idle6` 26.5 Hz. Lower notches don't resolve
  cleanly (`idle1–3` about 37–40 Hz, `idle5–6` 26–27, `idle4` 88).
  `motor_gt22`: 32.6 Hz at idle, 28.3 Hz in the run.
- **Read against the GT22CW's engine** (all Unconfirmed).
  - **Top notches:** 15.1 and 16.5 Hz fit the 12-645's crank order in
    ratio (1.09, believable for notch 7 to 8), but read about 10 % high:
    906 and 990 rpm, against a 900 rpm maximum, and notch 7 should sit
    well below it. Playback speed, file names that aren't notch numbers,
    or the analysis could explain it. The search ran from 6 Hz, so 15.1
    isn't held at an edge.
  - **Near idle:** the 12-645's uneven firing (Figures) repeats every 60°
    of crank, so a strong 6th order at rpm / 10. `motor_gt22`'s 32.6 Hz
    at idle is about 326 rpm, and `idle1–3`'s 37–40 Hz about 370–400 rpm,
    both near its 315 rpm idle. `idle4` (88 Hz) and `idle5–6` (26–27 Hz)
    still don't fit.
  - The four-stroke 251 reading the doc also weighed is set aside.
- **What it means for the game** (Code): `SOUND_TARGETS.engine`, the band
  levels the code-made engine is shaped to, are a 12-645's colour. They
  stand in for the RSD-35's ALCo 251, whose rhythm the model makes
  (#240). Under `?audio`, the player's RSD-35 is heard with a GT22CW's
  engine. The set would suit GT22CWs if the game runs them: FA did
  ([aconcagua.md](aconcagua.md), [train-physics.md](train-physics.md)).
- **A notch change** (`motor_up1` only, 2.8 s): loudness within ±1 dB,
  the spectral centroid falls from about 1.3 to 0.8 kHz and rises again
  (the bog, perhaps); pitch tracking inconclusive.
- **Whine:** no narrow line in `motor_idle` that follows the notch; narrow
  peaks in 1–5 kHz wander (1.5 kHz at idle1, 1.78 at idle2, 3.39 at idle4,
  1.04 at idle8). `motor_gt22` has a strong one: +24 dB at 1.54 kHz at
  idle and 2.65 kHz at full, in the range assumed above for a turbo.

Since this was written (Code): the rpm ramps on the working curve and
lives in the simulation, where it also caps the pull (#234, #239,
v0.33.0); the made engine is the inline six firing pressure pulses
(#240, v0.32.3); live synthesis is #236.

## An RSD-35 cold start, measured (2026-12-29)

A YouTube recording of an FA RSD-35 starting from cold, 28.7 s, 48 kHz
mp3 (Tom, 2026-12-29). Measured by the sound thread, numbers only; the
audio isn't ours to ship and stays out of the repo. It's one recording,
of unknown distance and microphone, so all of this is **Unconfirmed**,
one analysis, but it is the player's own loco (#307).

- **The start, read from loudness and the harmonic comb.** 0–5.5 s is
  quiet, about 16 dB under the later idle, with a comb of 6.03 Hz. At
  the 6-251's firing rate of rpm / 20, that would be cranking at about
  120 rpm. From about 5.8 s it is loud on the same comb, so first firings
  while still cranking, perhaps. About 14–17 s has a comb of 12.7 Hz, an
  overshoot of about 510 rpm if that is order 1.5. From 18 s it idles:
  the reading is uncertain until there.
- **Idle rpm: about 440–455.** Three readings agree from 19–24 s: the
  strongest line, 22.6 Hz (the firing, order 3, so 452 rpm); a comb of
  11.32 Hz (order 1.5); and a weaker one of 3.76 Hz (order ½). It drifts
  down to about 440 rpm by 27 s (comb 10.99 Hz), so a warm idle may be
  lower. The game assumes 400 (Figures); changing that is a separate
  call.
- **A two-beat gallop.** At idle, orders 3, 4.5 and 6 are all about
  −12 dB of the whole, order 7.5 −23.5, and order 1.5 only −35. A
  repeat every 240° of crank, two firings, means alternate firings
  differ. That could be in timing, strength or pulse shape; the
  exhaust's grouping is a guess. The even six of v0.33.3 had order 4.5
  at −33 dB. Uneven timing alone raises 4.5 but empties order 6;
  alternate strength alone barely moves 4.5. Both together, ±10 % in
  interval and ±30 % in strength (`ENGINE_GALLOP`, Assumed, invented,
  fitted to these orders), give −11.4 for 4.5 and −17.5 for 6.
- **Colour at idle**, dB of each band's share up to 11 kHz, 18–28.7 s:

  | Band (Hz) | 30 | 60 | 120 | 250 | 500 | 1k | 2k | 4k | 8k |
  |---|---|---|---|---|---|---|---|---|---|
  | RSD-35 idle | −9.1 | −7.3 | −9.2 | −7.1 | −5.7 | −16.7 | −18.4 | −29.3 | −35.6 |
  | GT22CW idle (Tom's set) | −21.5 | −11.6 | −15.8 | −8.7 | −4.8 | −6.0 | −11.7 | −9.6 | −23.5 |

  Much darker: from 1 kHz up it is 7–20 dB under the GT22, and 30–60 Hz
  is 12 dB over. The recording's background, before the start, is about
  16 dB under the idle, so it barely colours this.
- **A second recording: two RSD-35s working** (YouTube, 69 s, Tom,
  2026-12-29). This is two locos together, moving, at an unknown
  distance, so the lines are smeared. It is **Unconfirmed**.
  - Firing comb of 26–30.5 Hz, so about 520–610 rpm if that is order 3,
    with order 1 also showing.
  - Orders 1.5 at −43 to −57 dB of the whole, and 4.5 2–11 dB under
    order 3: the gallop is much weaker working than at idle.
  - Colour, 20–60 s: −9.4, −3.5, −8.9, −8.7, −10.3, −15.3, −19.6,
    −24.9, −34.0 (bands as in the table above). Dark like the idle,
    the 60–120 Hz band strongest.
- **A start, from a TV programme** (Tom, 2026-12-29; the start-up
  from 12:10 of part 2, with narration over it). It is **Unconfirmed**,
  read from numbers alone.
  - About 14 s of cranking, quiet, with a weak steady beat.
  - The catch, about 7 dB louder within a second.
  - About 15 s of rough running with no steady rhythm.
  - Then about 30 s of settling: the beat speeds up from about 335 to
    405 rpm, if read as order 1.5.
  - Warm idle later in the programme reads about 400–415 rpm (13:20–15:25
    and 17:05–18:00). Its colour, under the narration, is brighter than
    the cold-start clip's. One stretch with little speech, 16:20–16:45,
    is 5–11 dB brighter above 500 Hz than the game's targets, but its
    rpm can't be told apart (512 or 1,025).
  - With the cold start above, the game's start (#310) is cranking, a
    sudden catch, rough running, then a settle. Cranking measures 7–16 dB
    under idle and the rough running about as loud as idle. The game
    makes cranking 12 dB under idle and the catch 8 dB over the cranking.
- **What it means for the game** (Code, #307): Tom chose the RSD-35's
  sound after hearing an A/B render (2026-12-29). `ENGINE_RSD35_IDLE` is
  the idle row. Each notch above keeps the GT22's change from idle with
  the same tilt (RSD-35 idle less GT22 idle, band by band, Assumed,
  invented), since the recording has no notches. The second
  recording's colour around notch 3 falls near that rule's: 60–120 Hz
  strongest, and 4–11 kHz within about 5 dB. The gallop is
  `ENGINE_GALLOP`. It is at full strength at idle and fades out over
  the first `ENGINE_GALLOP_FADE` (150) rpm above it, so it is gone by
  550 rpm, below the second recording's 520–610. Kept on at full, it
  made order 1.5 about 10–20 dB stronger, depending on the method, a
  boom at 25.6 Hz. The second recording's mid-range order 4.5 isn't
  modelled: its lines are smeared by two engines and motion (Assumed,
  invented; retunable).

## Step plan

For #234's thread, which owns the sound code; each step a small pull
request.

1. **The ramp** (#234, PR 237): an `rpm` that moves on the working
   curve above (PR 237 has the rates; the easing is the addition); the loops pitched by `rpm / loop rpm` and crossfaded by where
   rpm falls between notches.
2. **The right engine**: six cylinders for the RSD-35, firing in order
   1-5-3-6-2-4 (Assumed); pulses instead of noise bursts. Even inside the
   pre-made loops this alone should bring back the chug.
3. **Live synthesis** (#236): first a spike on Tom's phone browser
   (over his http LAN address) and on his PC (`file://`): check
   `isSecureContext`, try `audioWorklet.addModule()` from a Blob URL, and
   try the Worker-chunk path. Then move the engine into whichever runs
   there (pulse train, per-cylinder variation drawn live, waveguide
   exhaust, the measured band EQ); rpm continuous, the eight loops kept
   only as the last resort.
4. **Load and turbo**: pulse strength and roar from `load`; the turbo's
   lagging spool and whine; the notch-up bog and the notch-down hang.
5. **Polish and a second voice**: valve clicks, fan, blowers, the distance
   low-pass; the same model with twelve cylinders for the RSD-16 on
   through trains. A two-stroke V12 like Tom's GT22CW set (the 12-645
   above) would be a third, if the game runs GT22CWs; it would need the
   645's uneven firing (45° and 15° gaps), not even 30° gaps.

Check each step by ear against Tom's recordings on his phone (`?audio`),
and by spectrogram with the sound thread's tools, for colour and ramp feel
only: the recordings are a GT22CW's 12-645 firing at 63–180 Hz, so
matching the 6-251's firing (20–51 Hz) to them would push the model the
wrong way (Assumed). Check the firing frequency against the figures above
instead.

## Open

- A 251 notch-rpm table, its firing order, its V angle and turbo blade count (ALCo or
  Fairbanks Morse manuals, Indian Railways WDM-2/WDM-3 handbooks).
- How long `motor_up2–7` and `motor_down1–7` (the GT22CW set) take a
  notch (not measured yet), and what `idle4`'s 88 Hz and `idle5–6`'s 26–27 Hz lines are.
- Wikimedia Commons, once its search answers.
