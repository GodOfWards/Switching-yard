  // ==================================================
  // SOUND
  // ==================================================
  // What the player hears (#228). Display only, like RENDERING: it never
  // holds rules, and nothing of it is saved but the player's on/off, kept
  // apart from the save under SOUND_KEY (so SAVE_KEY is untouched). Each
  // frame, sound() plays the cues SIMULATION and ACTIONS left in soundCues
  // (UTILITIES) and plays the player's loco's engine at its rpm.
  //
  // Every sound is made here, in code, when the audio starts (in a Worker
  // where it can, so the game doesn't stall): no recordings ship. For
  // trying recordings out, a page opened with ?audio (served over http,
  // as on Tom's phone) also fetches the files LOCAL_SOUNDS names from an
  // audio/ folder beside index.html, kept out of the repository
  // (.gitignore), and each one found takes its sound's place; an engine
  // recording is looped with LOCAL_LOOP_FADE across its seam. Without
  // ?audio nothing is fetched, so no missing file is asked for.

  // Sound is off until the player taps the speaker (Tom, 2026-12-30,
  // #233): Android's silent mode doesn't mute a page's sound, so a game
  // that started with it on would be heard. Once on, the choice is kept.
  // A browser plays nothing before the player touches the page, so with
  // sound on the audio starts on the first touch or key, and every
  // control is one. On an iPhone on silent it stays silent: Web Audio's
  // default there, kept (implementation choice, retunable). It falls
  // quiet while paused, on the Map and with the page hidden; the
  // benchmark never starts it.
  //
  // Where a sound is heard from: the player listens from above the
  // middle of the screen, SOUND_HEIGHT_PX / zoom metres up, so a sound
  // falls off with its distance from there, and zooming out quietens the
  // whole yard. At START_ZOOM a sound under the middle is at full volume;
  // zooming in never makes it louder. It pans with its place across the
  // screen, up to SOUND_PAN_MAX.
  const SOUND_KEY = "switching-yard-sound";    // localStorage: "on", or off
  const SOUND_VOLUME = 0.8;                     // the whole mix; retunable
  const SOUND_HEIGHT_PX = 200;                  // retunable
  const SOUND_PAN_MAX = 0.6;                    // retunable
  const SOUND_VOICES = 12;                      // one-shots at once; more are dropped
  const SOUND_FRESH_SECONDS = 0.5;              // game seconds a cue may wait before it's stale
  const SOUND_REPEAT_SECONDS = 0.25;            // a key heard again within this is the same blow, or a push
  const SOUND_RATE = 22050;                     // Hz, the sounds made here
  // The engine follows the loco's rpm (SIMULATION, #239). Where it can,
  // it's made as it plays (#236), in an AudioWorklet, so each firing
  // comes at the rpm of that moment (engineRender). Otherwise, and when
  // Tom's recordings stand in for it, it plays a loop per notch, engine-1
  // (idle and notch 1) to engine-8, each recorded or made at its notch's
  // rpm (engineNotchRpm, CONFIG), and the rpm is heard through them: all
  // the loops play, and the two whose rpm it lies between are heard,
  // crossfaded by where it lies and each pitched to it, so the sound
  // glides through the notches as the engine runs up or down. Working
  // harder (its load) it sounds a little louder, by up to
  // ENGINE_LOAD_GAIN. Out of fuel it runs down to a stop. Retunable.
  const SOUND_ENGINE_GAIN = 0.7;
  const ENGINE_LOAD_GAIN = 0.25;
  // The rpm a made loop really runs at: its notch's, rounded to whole
  // cycles of two turns in ENGINE_LOOP samples, so it loops seamlessly.
  const engineLoopRpm = n => Math.round(ENGINE_LOOP / SOUND_RATE * engineNotchRpm(n) / 120) * 120 * SOUND_RATE / ENGINE_LOOP;
  const ENGINE_CYLINDERS = 6;
  const ENGINE_FIRING = [1, 5, 3, 6, 2, 4];     // an inline six's usual order: analogue
  const ENGINE_ROAR = 0.3;                      // the burn's noise on each pulse, to the pulse's peak: invented
  const ENGINE_BLOCK_NOISE = 0.1;               // the block's own noise between pulses: invented
  const ENGINE_EXHAUST_HZ = [[80, 4, 0.2], [30, 3, 0.1]];   // [Hz, Q, mix]: a 1.5 m stack, a 4 m manifold, invented
  // Each cue kind: which sounds (one picked at random), how loud and how
  // fast, from the cue's strength. A hit's strength is its closing speed
  // (a hard hit at HARD_HIT_SPEED is full volume, and from 40% of it a
  // heavy blow); slack's, its force over SLACK_FELT_FORCE. Retunable.
  const SOUND_SETS = {
    hit: ["hit-1", "hit-2", "hit-3", "hit-4"],
    knock: ["knock-1", "knock-2", "knock-3", "knock-4"],
    switch: ["switch-1", "switch-2", "switch-3"],
  };
  const CUE_SOUNDS = {
    hit: s => { const f = Math.min(1, s / HARD_HIT_SPEED); return { set: f > 0.4 ? "hit" : "knock", gain: 0.3 + 0.7 * f, rate: 1 }; },
    slack: s => ({ set: "hit", gain: Math.min(1, 0.4 + 0.3 * s), rate: 0.9 }),
    couple: () => ({ set: "knock", gain: 0.8, rate: 1 }),
    uncouple: () => ({ set: "knock", gain: 0.45, rate: 1.2 }),
    switch: () => ({ set: "switch", gain: 0.7, rate: 1 }),
  };

  // Making the sounds. Each is a Float32Array at SOUND_RATE, from a seeded
  // random source, so every load sounds the same. Each is built rough
  // (thumps, bursts of noise, ringing steel) and then shaped by an FFT so
  // its spectrum, band by band over SOUND_BANDS, matches a target. The
  // targets were measured from Tom's recordings (#228), which stay
  // private: only these levels, in dB of each band's share of the whole,
  // are taken from them. Retunable.
  const SOUND_BANDS = [30, 60, 120, 250, 500, 1000, 2000, 4000, 8000, 11025];   // Hz, band edges
  // The engine's (#307): Tom's recordings are a GT22CW's EMD two-stroke,
  // at each notch; an RSD-35 recording (a YouTube cold start Tom shared,
  // which can't ship either) gives the player's own ALCo at idle, much
  // darker. Tom chose the RSD-35's (2026-12-29): idle is its, and each
  // notch above takes the GT22's rise from idle with the same tilt,
  // RSD-35 idle less GT22 idle, band by band, renormalised to a whole.
  // The tilt above idle is invented; retunable.
  const ENGINE_RSD35_IDLE = [-9.1, -7.3, -9.2, -7.1, -5.7, -16.7, -18.4, -29.3, -35.6];
  const ENGINE_GT22_BANDS = [                   // idle (and notch 1) to notch 8
      [-21.5, -11.6, -15.8, -8.7, -4.8, -6.0, -11.7, -9.6, -23.5],
      [-17.3, -6.5, -11.9, -11.6, -7.3, -6.4, -12.1, -8.4, -29.9],
      [-25.2, -6.3, -19.4, -15.6, -5.8, -7.2, -8.1, -9.6, -29.6],
      [-25.2, -6.6, -9.1, -11.1, -7.3, -7.9, -10.4, -9.4, -16.2],
      [-28.5, -10.9, -6.3, -11.7, -10.1, -6.8, -9.9, -7.1, -21.2],
      [-22.0, -3.9, -7.6, -10.7, -9.4, -9.5, -13.2, -13.1, -24.2],
      [-26.9, -14.0, -5.0, -10.2, -9.6, -8.2, -11.0, -7.0, -22.1],
      [-27.8, -14.4, -5.1, -9.7, -10.4, -7.5, -10.9, -7.2, -19.7],
  ];
  const SOUND_TARGETS = {
    engine: ENGINE_GT22_BANDS.map(row => {
      const tilted = row.map((db, b) => db + ENGINE_RSD35_IDLE[b] - ENGINE_GT22_BANDS[0][b]);
      const whole = 10 * Math.log10(tilted.reduce((sum, db) => sum + 10 ** (db / 10), 0));
      return tilted.map(db => db - whole);
    }),
    hit: [-6.8, -4.7, -10.1, -8.8, -12.3, -13.3, -15.4, -18.4, -28.3],
    knock: [-6.8, -6.9, -12.8, -7.9, -12.5, -12.0, -13.9, -18.1, -24.3],
    switch: [-22.8, -6.4, -6.3, -6.3, -7.4, -12.8, -14.3, -19.6, -31.4],
  };
  function soundRandom(seed) {
    return () => {
      seed = (seed + 0x6D2B79F5) | 0;
      let t = Math.imul(seed ^ (seed >>> 15), 1 | seed);
      t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
      return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
    };
  }
  // An FFT in place, of a power-of-two length; `inverse` scales by 1/n.
  function fft(re, im, inverse = false) {
    const n = re.length;
    for (let i = 1, j = 0; i < n; i++) {
      let bit = n >> 1;
      for (; j & bit; bit >>= 1) j ^= bit;
      j ^= bit;
      if (i < j) { [re[i], re[j]] = [re[j], re[i]]; [im[i], im[j]] = [im[j], im[i]]; }
    }
    for (let len = 2; len <= n; len <<= 1) {
      const ang = (inverse ? 2 : -2) * Math.PI / len, wr = Math.cos(ang), wi = Math.sin(ang);
      for (let i = 0; i < n; i += len) {
        let cr = 1, ci = 0;
        for (let j = 0; j < len / 2; j++) {
          const a = i + j, b = a + len / 2, tr = re[b] * cr - im[b] * ci, ti = re[b] * ci + im[b] * cr;
          re[b] = re[a] - tr; im[b] = im[a] - ti; re[a] += tr; im[a] += ti;
          [cr, ci] = [cr * wr - ci * wi, cr * wi + ci * wr];
        }
      }
    }
    if (inverse) for (let i = 0; i < n; i++) { re[i] /= n; im[i] /= n; }
  }
  // `x` shaped so each band's share of its energy is `target` (dB). A loop
  // has a power-of-two length and is shaped round, so it stays seamless;
  // a one-shot is padded to twice its length first. Each band's gain is
  // spread across it smoothly, on a log scale, and held within ±30 dB.
  function shapeTo(x, target, loop = false) {
    let n = 1;
    while (n < x.length * (loop ? 1 : 2)) n <<= 1;
    const re = new Float64Array(n), im = new Float64Array(n), hz = i => i * SOUND_RATE / n;
    re.set(x);
    fft(re, im);
    const bands = SOUND_BANDS.length - 1, energy = new Float64Array(bands);
    let total = 0;
    for (let i = 1, b = -1; i <= n / 2; i++) {
      while (b < bands && hz(i) >= SOUND_BANDS[b + 1]) b++;
      const p = re[i] * re[i] + im[i] * im[i];
      if (b >= 0 && b < bands) energy[b] += p;
      total += p;
    }
    const gains = Array.from(energy, (e, b) => Math.max(-30, Math.min(30, target[b] - 10 * Math.log10(e / total + 1e-12))));
    const centres = gains.map((_, b) => Math.sqrt(SOUND_BANDS[b] * SOUND_BANDS[b + 1]));
    for (let i = 1, k = 0; i <= n / 2; i++) {
      const f = hz(i);
      while (k < bands && centres[k] <= f) k++;
      const db = k === bands ? gains[bands - 1] : k === 0 ? gains[0]
        : gains[k - 1] + (gains[k] - gains[k - 1]) * Math.log(f / centres[k - 1]) / Math.log(centres[k] / centres[k - 1]);
      const g = 10 ** (db / 20);
      re[i] *= g; im[i] *= g;
      if (i < n / 2) { re[n - i] = re[i]; im[n - i] = -im[i]; }
    }
    re[0] = 0; im[0] = 0;
    fft(re, im, true);
    return Float32Array.from(re.subarray(0, x.length));
  }
  function scaleTo(x, peak) { const m = x.reduce((m, v) => Math.max(m, Math.abs(v)), 1e-9); return x.map(v => v * peak / m); }
  function rms(x) { return Math.sqrt(x.reduce((s, v) => s + v * v, 0) / x.length); }

  // Struck steel, starting `at` seconds into `out`: a burst of noise and a
  // few inharmonic modes, ringing down fast and then slowly (`fast` and
  // `slow`, s), as a blow does on a car's frame.
  function strike(out, at, rnd, { f0, fast, slow, gain = 1 }) {
    const start = Math.round(at * SOUND_RATE);
    const modes = [1, 2.32, 4.11, 6.3, 8.9, 12.7].map((r, i) => ({ f: f0 * r * (0.96 + 0.08 * rnd()), a: (0.5 + rnd()) / (1 + i) }));
    for (let i = start; i < out.length; i++) {
      const t = (i - start) / SOUND_RATE, env = (0.8 * Math.exp(-t / fast) + 0.2 * Math.exp(-t / slow)) * Math.min(1, t / 0.002);
      let v = 1.5 * (2 * rnd() - 1);
      for (const m of modes) v += m.a * Math.sin(2 * Math.PI * m.f * t);
      out[i] += gain * env * v;
    }
  }
  // Buffers meeting hard (a heavy blow and its rebound through the draft
  // gear) or a knock: a gentle touch, a knuckle closing.
  function makeHit(seed, heavy) {
    const rnd = soundRandom(seed), out = new Float32Array(Math.round((heavy ? 0.6 : 0.4) * SOUND_RATE));
    strike(out, 0.005, rnd, { f0: (heavy ? 120 : 220) + 60 * rnd(), fast: heavy ? 0.045 : 0.04, slow: heavy ? 0.3 : 0.18 });
    if (heavy) strike(out, 0.035 + 0.03 * rnd(), rnd, { f0: 150 + 60 * rnd(), fast: 0.03, slow: 0.15, gain: 0.4 });
    return scaleTo(shapeTo(out, SOUND_TARGETS[heavy ? "hit" : "knock"]), 0.9);
  }
  // A switch thrown: the lever's latch, a brief slide of the points, and
  // the blade closing against the stock rail.
  function makeSwitch(seed) {
    const rnd = soundRandom(seed), out = new Float32Array(Math.round(0.6 * SOUND_RATE));
    for (let i = 0; i < 0.04 * SOUND_RATE; i++) out[i] = 0.15 * Math.sin(Math.PI * i / (0.04 * SOUND_RATE)) * (2 * rnd() - 1);
    strike(out, 0.04, rnd, { f0: 160 + 50 * rnd(), fast: 0.07, slow: 0.22 });
    return scaleTo(shapeTo(out, SOUND_TARGETS.switch), 0.9);
  }
  // The engine (#240, #236, #307; docs/reference/diesel-sound.md): the RSD-35's
  // inline-six four-stroke (an ALCO 6-251-D), made as it plays. Each
  // cylinder fires once a cycle of two turns, in ENGINE_FIRING's order,
  // 120° apart (each cylinder's traits are drawn on their own, so the
  // order only matters once each has its own exhaust): a pressure pulse
  // that rises in under a millisecond and dies in a few, low-passed, with
  // a little roar riding on it. Each cylinder has its own strength, decay
  // and timing (the cycle's slow lope), and each firing varies a little
  // more, drawn as it fires, so nothing repeats. Every other firing comes
  // a little late and strong, the one between early and weak
  // (ENGINE_GALLOP): the two-beat gallop heard in the RSD-35 recording,
  // whose orders 4.5 and 7.5 are near the firing's own at idle. It fades
  // out over the first ENGINE_GALLOP_FADE rpm above idle: a second
  // recording, two RSD-35s working at about 520–610 rpm, shows it much
  // weaker, and kept on higher it booms at order 1.5. The pulses ring in
  // the exhaust, two resonances at ENGINE_EXHAUST_HZ, over the block's own
  // faint noise. Then a peaking filter per band (ENGINE_EQ_Q wide) gives
  // the band levels of SOUND_TARGETS.engine, with gains found by
  // engineEq() for each notch and read between them by rpm, and a
  // turbocharger's whine is added, rising from 1.5 kHz at idle to 3 kHz
  // at full. Each notch is about a decibel louder than the last, as in
  // the recordings. The pulse, roar, lope and exhaust figures are
  // invented, to tune by ear; all retunable.
  const ENGINE_GALLOP = [0.1, 0.3];             // alternate firings' interval and strength, ±: invented, fitted to the recording's orders
  // Starting (#310): a firing that doesn't burn (engineFiring, SIMULATION:
  // none while cranking, stopping or out of fuel, some misfiring as it catches) is
  // only the air pushed out, ENGINE_COMPRESSION as strong and without the
  // burn's roar, and while the main generator cranks it, its hum rises
  // with the rpm, ENGINE_STARTER_ORDER times a turn. Once it burns it is
  // as loud as at idle, as in the recordings; turned without burning
  // (cranked, or running down dry) it is quieter the slower it turns.
  // Invented, retunable.
  const ENGINE_COMPRESSION = 0.5;
  const ENGINE_STARTER_ORDER = 40;
  const ENGINE_STARTER_GAIN = 0.02;
  const ENGINE_GALLOP_FADE = 150;               // rpm above idle where the gallop is gone: invented, under the second recording's 520 rpm
  const ENGINE_EQ_Q = 1.4;                      // about an octave
  const ENGINE_EQ_PASSES = 4;                   // rounds of measuring and correcting each notch's gains
  const ENGINE_HIGHPASS = 40;                   // Hz: under the lowest band's middle, taking off the pulses' mean
  // Hz: phones' usual rate, which the live engine plays at; at SOUND_RATE
  // the top band's filter sits too near the top to measure it by.
  const ENGINE_EQ_RATE = 48000;
  // An engine's state at sample rate `sr`, its cylinders drawn from `seed`.
  function engineVoice(sr, seed) {
    const rnd = soundRandom(seed), bands = SOUND_BANDS.length - 1;
    const st = {
      sr, rnd, phase: 0, next: 1, k: 0, d1: 0, e1: 0, d2: 0, e2: 0, roar: 0, lp: 0, whine: 0, starter: 0, at: NaN,
      cyl: Array.from({ length: ENGINE_CYLINDERS }, () => ({ gain: 0.88 + 0.24 * rnd(), tau: 0.004 + 0.003 * rnd(), shift: 0.06 * (rnd() - 0.5) })),
      // Each resonance as loud at its peak whatever the rate, as loud as
      // at SOUND_RATE.
      res: ENGINE_EXHAUST_HZ.map(([hz, q, mix]) => {
        const w = 2 * Math.PI * hz / sr, r = Math.exp(-w / (2 * q));
        return { g: (1 - r) * Math.sin(w) / Math.sin(2 * Math.PI * hz / SOUND_RATE), b1: 2 * r * Math.cos(w), b2: -r * r, mix, y1: 0, y2: 0 };
      }),
      // Noise as dense per hertz whatever the rate, and a low-pass
      // (Butterworth) at SOUND_RATE's top, so the engine sounds much alike
      // at any rate; at SOUND_RATE itself (the loops), where the top
      // band's filter sits too near the top to cut it, at 0.3 × the rate.
      noise: Math.sqrt(sr / SOUND_RATE),
      top: butterworth(Math.min(SOUND_RATE / 2, 0.3 * sr), sr, false),
      // The pulses only push, so their mean, and the deep rumble below
      // the recordings' lowest band, are taken off (a high-pass).
      low: butterworth(ENGINE_HIGHPASS, sr, true),
      eq: Array.from({ length: bands }, () => ({ b0: 1, b1: 0, b2: 0, a1: 0, a2: 0, x1: 0, x2: 0, y1: 0, y2: 0 })),
      gain: 1,
    };
    st.filters = [st.low, ...st.eq, st.top];
    return st;
  }
  // A two-pole Butterworth filter at `hz` for sample rate `sr`, high-pass
  // if `high`, else low-pass.
  function butterworth(hz, sr, high) {
    const w = 2 * Math.PI * hz / sr, alpha = Math.sin(w) / Math.SQRT2, a0 = 1 + alpha, c = Math.cos(w), k = high ? (1 + c) / 2 : (1 - c) / 2;
    return { b0: k / a0, b1: (high ? -2 : 2) * k / a0, b2: k / a0, a1: -2 * c / a0, a2: (1 - alpha) / a0, x1: 0, x2: 0, y1: 0, y2: 0 };
  }
  // The engine state `st` run on to fill `out` at `rpm`, its tone and
  // level read from `eq` (engineEq()'s table) for where the rpm lies.
  function engineRender(st, rpm, eq, out, burn = 1, starter = 0) {
    const { sr, rnd, cyl, res } = st, bands = st.eq.length, per = bands + 1, top = THROTTLE_NOTCHES - 1;
    const at = Math.max(0, Math.min(top, engineNotchAt(rpm)));
    if (Math.abs(at - st.at) > 1e-3 || !(st.at === st.at)) {
      st.at = at;
      const lo = Math.min(top - 1, Math.floor(at)), f = at - lo, gain = b => eq[lo * per + b] + (eq[(lo + 1) * per + b] - eq[lo * per + b]) * f;
      st.eq.forEach((q, b) => {
        const A = 10 ** (gain(b) / 40), w = 2 * Math.PI * Math.sqrt(SOUND_BANDS[b] * SOUND_BANDS[b + 1]) / sr;
        const alpha = Math.sin(w) / (2 * ENGINE_EQ_Q), a0 = 1 + alpha / A;
        Object.assign(q, { b0: (1 + alpha * A) / a0, b1: -2 * Math.cos(w) / a0, b2: (1 - alpha * A) / a0, a1: -2 * Math.cos(w) / a0, a2: (1 - alpha / A) / a0 });
      });
      st.gain = 10 ** (gain(bands) / 20);
    }
    const share = at / top, gallop = Math.min(1, Math.max(0, 1 - (rpm - ENGINE_RPM[0]) / ENGINE_GALLOP_FADE)), running = burn > 1e-3 ? 1 : Math.min(1, rpm / ENGINE_RPM[0]), roarNoise = ENGINE_ROAR * st.noise, blockNoise = ENGINE_BLOCK_NOISE * st.noise;
    const fire = rpm / 120 * ENGINE_CYLINDERS / sr, lp = Math.exp(-2 * Math.PI * 400 / sr), roarDecay = Math.exp(-1 / (0.012 * sr));
    const whineStep = 2 * Math.PI * (1500 + 1500 * share) / sr, whineGain = (0.004 + 0.008 * share) * running;
    const starterStep = 2 * Math.PI * rpm / 60 * ENGINE_STARTER_ORDER / sr, starterGain = ENGINE_STARTER_GAIN * starter;
    for (let i = 0; i < out.length; i++) {
      st.phase += fire;
      if (st.phase >= st.next) {
        st.phase -= st.next;
        const c = cyl[ENGINE_FIRING[st.k] - 1], odd = st.k % 2 ? 1 : -1;
        const burns = burn > 0.999 || rnd() < burn;   // glide() leaves it just short of 1
        const a = c.gain * (0.93 + 0.14 * rnd()) * (1 - odd * gallop * ENGINE_GALLOP[1]) * (burns ? 1 : ENGINE_COMPRESSION);
        st.k = (st.k + 1) % ENGINE_CYLINDERS;
        st.next = 1 + odd * gallop * ENGINE_GALLOP[0] + cyl[ENGINE_FIRING[st.k] - 1].shift - c.shift + 0.02 * (rnd() - 0.5);
        st.e1 = Math.exp(-1 / (c.tau * sr)); st.e2 = Math.exp(-1 / (c.tau * sr) - 1 / (0.0006 * sr));
        st.d1 += a; st.d2 += a; if (burns) st.roar += a;
      }
      st.d1 *= st.e1; st.d2 *= st.e2; st.roar *= roarDecay;
      st.lp = lp * st.lp + (1 - lp) * (st.d1 - st.d2);
      let x = st.lp + roarNoise * (2 * rnd() - 1) * st.roar + blockNoise * (2 * rnd() - 1), y = x;
      for (const r of res) { const v = r.g * x + r.b1 * r.y1 + r.b2 * r.y2; r.y2 = r.y1; r.y1 = v; y += r.mix * v; }
      for (const q of st.filters) {
        const v = q.b0 * y + q.b1 * q.x1 + q.b2 * q.x2 - q.a1 * q.y1 - q.a2 * q.y2;
        q.x2 = q.x1; q.x1 = y; q.y2 = q.y1; q.y1 = v; y = v;
      }
      st.whine = (st.whine + whineStep) % (2 * Math.PI);
      st.starter = (st.starter + starterStep) % (2 * Math.PI);
      out[i] = y * st.gain * running + whineGain * Math.sin(st.whine)
        + (starterGain && starterGain * (Math.sin(st.starter) + 0.5 * Math.sin(2 * st.starter)));
    }
  }
  // Each notch's band gains (dB) and level (dB), in a row of
  // SOUND_BANDS.length entries: the engine played at the notch's rpm at
  // ENGINE_EQ_RATE, its bands up to SOUND_RATE's top measured (as the
  // recordings were) and their gains corrected toward
  // SOUND_TARGETS.engine, ENGINE_EQ_PASSES times (the filters overlap, so
  // once isn't enough), each held within ±30 dB as shapeTo() does; then
  // its level set to the notch's loudness. Made once, then kept.
  let engineEqTable = null;
  function engineEq() {
    if (engineEqTable) return engineEqTable;
    const bands = SOUND_BANDS.length - 1, per = bands + 1, table = new Float32Array(THROTTLE_NOTCHES * per);
    const sr = ENGINE_EQ_RATE, n = 1 << 16, warm = 8192, x = new Float32Array(warm + n);
    const play = notch => { engineRender(engineVoice(sr, 2000 + notch), engineNotchRpm(notch), table, x); return x.subarray(warm); };
    for (let notch = 1; notch <= THROTTLE_NOTCHES; notch++) {
      const row = table.subarray((notch - 1) * per, notch * per);
      for (let pass = 0; pass < ENGINE_EQ_PASSES; pass++) {
        const re = Float64Array.from(play(notch)), im = new Float64Array(n), energy = new Float64Array(bands);
        fft(re, im);
        let total = 0;
        for (let i = 1, b = -1; i * sr / n < SOUND_RATE / 2; i++) {
          while (b < bands && i * sr / n >= SOUND_BANDS[b + 1]) b++;
          const p = re[i] * re[i] + im[i] * im[i];
          if (b >= 0 && b < bands) energy[b] += p;
          total += p;
        }
        for (let b = 0; b < bands; b++)
          row[b] = Math.max(-30, Math.min(30, row[b] + SOUND_TARGETS.engine[notch - 1][b] - 10 * Math.log10(energy[b] / total + 1e-12)));
      }
      row[bands] = 0;
      row[bands] = 20 * Math.log10(10 ** ((notch - 8) / 20) * 0.15 / rms(play(notch)));
    }
    return (engineEqTable = table);
  }
  // The engine at notch `n` as a loop, for where it can't be made live
  // (no AudioWorklet): ENGINE_LOOP samples at engineLoopRpm(n), whole
  // cycles, played on one cycle further and that cycle faded into the
  // start at equal power, so it joins with the firings in step.
  const ENGINE_LOOP = 1 << 16;                  // samples, about 3 s
  function makeEngine(n) {
    const rpm = engineLoopRpm(n), cycle = Math.round(120 / rpm * SOUND_RATE), warm = 4096, len = ENGINE_LOOP;
    const x = new Float32Array(warm + len + cycle);
    engineRender(engineVoice(SOUND_RATE, 1000 + n), rpm, engineEq(), x);
    const out = x.slice(warm, warm + len);
    for (let i = 0; i < cycle; i++) {
      const a = (i / cycle) * Math.PI / 2;
      out[i] = out[i] * Math.sin(a) + x[warm + len + i] * Math.cos(a);
    }
    return out;
  }
  // Every sound, by name, and how to make it ([maker, its arguments]), in
  // the order they're made, the short ones first.
  const SOUND_MAKERS = {
    ...Object.fromEntries(SOUND_SETS.switch.map((name, i) => [name, ["switch", 30 + i]])),
    ...Object.fromEntries(SOUND_SETS.knock.map((name, i) => [name, ["hit", 20 + i, false]])),
    ...Object.fromEntries(SOUND_SETS.hit.map((name, i) => [name, ["hit", 10 + i, true]])),
    "engine-eq": ["engineEq"],
    ...Object.fromEntries([1, 2, 3, 4, 5, 6, 7, 8].map(n => [`engine-${n}`, ["engine", n]])),
  };
  function makeFromSpec([maker, ...args]) {
    return maker === "engineEq" ? engineEq().slice() : maker === "engine" ? makeEngine(...args) : maker === "hit" ? makeHit(...args) : makeSwitch(...args);
  }
  // The sounds are made off the main thread, so the game doesn't stall at
  // the first touch: in a Worker whose script is the makers above, as
  // text, through a Blob URL, so the game stays one file. Where a Worker
  // can't start, they're made on the main thread, one a frame.
  function soundWorkerScript() {
    const consts = { SOUND_RATE, SOUND_BANDS, SOUND_TARGETS, ENGINE_RPM, THROTTLE_NOTCHES, ENGINE_CYLINDERS, ENGINE_FIRING, ENGINE_GALLOP, ENGINE_GALLOP_FADE, ENGINE_COMPRESSION, ENGINE_STARTER_ORDER, ENGINE_STARTER_GAIN, ENGINE_ROAR, ENGINE_BLOCK_NOISE, ENGINE_EXHAUST_HZ, ENGINE_EQ_Q, ENGINE_EQ_PASSES, ENGINE_HIGHPASS, ENGINE_EQ_RATE, ENGINE_LOOP };
    return [
      ...Object.entries(consts).map(([k, v]) => `const ${k} = ${JSON.stringify(v)};`),
      `const engineNotchRpm = ${engineNotchRpm};`,
      `const engineNotchAt = ${engineNotchAt};`,
      `const engineLoopRpm = ${engineLoopRpm};`,
      "let engineEqTable = null;",
      ...[soundRandom, fft, shapeTo, scaleTo, rms, strike, makeHit, makeSwitch, butterworth, engineVoice, engineRender, engineEq, makeEngine, makeFromSpec].map(String),
      "onmessage = e => { for (const [name, spec] of e.data) { const x = makeFromSpec(spec); postMessage({ name, x }, [x.buffer]); } };",
    ].join("\n");
  }
  // The engine played live (#236): an AudioWorkletProcessor running
  // engineRender() at the rpm set on its `rpm` parameter, through
  // engineEq()'s table, made as text through a Blob URL like the Worker.
  // An AudioWorklet runs only in a secure context (https, or localhost
  // as on Tom's phone); elsewhere the engine plays its loops. Set to an
  // rpm of 0 (not heard) it rests, making nothing.
  function engineWorkletScript() {
    const consts = { SOUND_RATE, SOUND_BANDS, ENGINE_RPM, THROTTLE_NOTCHES, ENGINE_CYLINDERS, ENGINE_FIRING, ENGINE_GALLOP, ENGINE_GALLOP_FADE, ENGINE_COMPRESSION, ENGINE_STARTER_ORDER, ENGINE_STARTER_GAIN, ENGINE_ROAR, ENGINE_BLOCK_NOISE, ENGINE_EXHAUST_HZ, ENGINE_EQ_Q, ENGINE_HIGHPASS };
    return [
      ...Object.entries(consts).map(([k, v]) => `const ${k} = ${JSON.stringify(v)};`),
      `const engineNotchAt = ${engineNotchAt};`,
      ...[soundRandom, butterworth, engineVoice, engineRender].map(String),
      `registerProcessor("engine", class extends AudioWorkletProcessor {
        static get parameterDescriptors() { return [{ name: "rpm", defaultValue: 0, minValue: 0, automationRate: "k-rate" },
          { name: "burn", defaultValue: 1, minValue: 0, maxValue: 1, automationRate: "k-rate" },
          { name: "starter", defaultValue: 0, minValue: 0, maxValue: 1, automationRate: "k-rate" }]; }
        constructor(o) { super(); this.st = engineVoice(sampleRate, 1); this.eq = o.processorOptions.eq; }
        process(inputs, outputs, params) { if (outputs[0][0] && params.rpm[0] > 1) engineRender(this.st, params.rpm[0], this.eq, outputs[0][0], params.burn[0], params.starter[0]); return true; }
      });`,
    ].join("\n");
  }
  // The live engine started once its table is made, into the engine's
  // gain, silent until runEngine() turns it up. If the worklet won't
  // load, the loops carry on.
  function startLive(eq) {
    const { ctx, engineBus } = audio;
    // Below SOUND_RATE the top band's filter would sit past the top of
    // the rate and blow up (a headset in hands-free mode can run at 16
    // kHz), so there the loops play.
    if (!ctx.audioWorklet || ctx.sampleRate < SOUND_RATE || audio.live || audio.livePending) return;
    audio.livePending = true;                   // the loops hold off meanwhile
    const url = URL.createObjectURL(new Blob([engineWorkletScript()], { type: "text/javascript" }));
    ctx.audioWorklet.addModule(url).then(() => {
      // Its first values the loco's own, so a start already cranking isn't
      // heard firing while the glides catch up.
      const c = playerLoco().controls;
      const node = new AudioWorkletNode(ctx, "engine", { numberOfInputs: 0, outputChannelCount: [1], processorOptions: { eq },
        parameterData: { rpm: c.rpm, burn: engineFiring(c), starter: engineCranking(c) ? 1 : 0 } });
      const gain = ctx.createGain();
      gain.gain.value = 0;
      node.connect(gain).connect(engineBus);
      audio.live = { node, gain, rpm: node.parameters.get("rpm"), burn: node.parameters.get("burn"), starter: node.parameters.get("starter") };
    }).catch(why => console.warn(`sound: the live engine didn't start (${why}); it plays its loops`))
      .finally(() => { URL.revokeObjectURL(url); audio.livePending = false; });
  }
  // Tom's recordings, by the sound each stands in for (#228), under audio/.
  const LOCAL_AUDIO = new URLSearchParams(location.search).has("audio");
  const LOCAL_SOUNDS = {
    ...Object.fromEntries([1, 2, 3, 4, 5, 6, 7, 8].map(n => [`engine-${n}`, `tren/motor_idle${n}.wav`])),
    ...Object.fromEntries(SOUND_SETS.hit.map((name, i) => [name, `tren/grab_golpe_${["04", "08", "12", "20"][i]}.wav`])),
    ...Object.fromEntries(SOUND_SETS.knock.map((name, i) => [name, `tren/grab_golpe_${["07", "11", "05", "25"][i]}.wav`])),
    ...Object.fromEntries(SOUND_SETS.switch.map((name, i) => [name, `tren/cambio${i + 1}.wav`])),
  };
  const LOCAL_LOOP_FADE = 0.25;                 // s

  let soundOn = (() => { try { return localStorage.getItem(SOUND_KEY) === "on"; } catch (e) { return false; } })();
  let audio = null, voices = 0;
  // The engine as heard: its rpm, the wall clock it was last moved at,
  // and the loops playing, by notch, each with its source and gain.
  const engine = { rpm: 0, loops: {} };
  const soundBuffers = {}, lastHeard = {};
  const soundBtn = document.getElementById("soundBtn");

  // The audio graph, made once on the first touch: the engine's own gain
  // and pan, into the mix, and the mix through a compressor, so a pile-up
  // of blows doesn't clip. The sounds are made in the Worker, or else a
  // frame at a time (makeSound()); with ?audio, the recordings are
  // fetched over them.
  function startAudio() {
    const AC = window.AudioContext || window.webkitAudioContext;
    if (audio || !AC) return;
    const ctx = new AC(), master = ctx.createGain(), engineBus = ctx.createGain(), limit = ctx.createDynamicsCompressor();
    const enginePan = ctx.createStereoPanner ? ctx.createStereoPanner() : null;
    master.gain.value = 0;
    master.connect(limit).connect(ctx.destination);
    if (enginePan) engineBus.connect(enginePan).connect(master); else engineBus.connect(master);
    audio = { ctx, master, engineBus, enginePan, toMake: Object.keys(SOUND_MAKERS), worker: null, live: null, livePending: false, set: {} };
    try {
      const url = URL.createObjectURL(new Blob([soundWorkerScript()], { type: "text/javascript" })), worker = new Worker(url);
      worker.onmessage = e => {
        URL.revokeObjectURL(url);
        audio.toMake = audio.toMake.filter(name => name !== e.data.name);
        storeSound(e.data.name, e.data.x);
        if (!audio.toMake.length) worker.terminate();
      };
      worker.onerror = e => { e.preventDefault(); worker.terminate(); audio.worker = null; };   // the main thread carries on
      worker.postMessage(audio.toMake.map(name => [name, SOUND_MAKERS[name]]));
      audio.worker = worker;
    } catch (e) { audio.worker = null; }
    if (LOCAL_AUDIO) for (const name in LOCAL_SOUNDS) {
      fetch(`audio/${LOCAL_SOUNDS[name]}`)
        .then(r => r.ok ? r.arrayBuffer() : Promise.reject(r.status))
        .then(bytes => ctx.decodeAudioData(bytes))
        .then(buffer => {
          if (name.startsWith("engine-")) buffer = loopRecording(buffer);
          soundBuffers[name] = { buffer, loopStart: 0, loopEnd: buffer.duration, recorded: true };
        })
        .catch(why => console.warn(`sound: no audio/${LOCAL_SOUNDS[name]} (${why})`));
    }
  }
  // A sound made, kept unless a recording already stands in for it.
  function storeSound(name, x) {
    if (name === "engine-eq") { startLive(x); return; }
    if (soundBuffers[name] && soundBuffers[name].recorded) return;
    const buffer = audio.ctx.createBuffer(1, x.length, SOUND_RATE);
    buffer.getChannelData(0).set(x);
    soundBuffers[name] = { buffer, loopStart: 0, loopEnd: buffer.duration };
  }
  // Without the Worker, the next sound still to make, on the main thread.
  // One a frame; engine-eq alone holds its frame for about half a second
  // (a few on a phone), but a browser without Workers is rare.
  function makeSound() {
    if (audio.worker || !audio.toMake.length) return;
    const name = audio.toMake.shift();
    if (!(soundBuffers[name] && soundBuffers[name].recorded)) storeSound(name, makeFromSpec(SOUND_MAKERS[name]));
  }
  // A recording made a seamless loop: its last LOCAL_LOOP_FADE seconds
  // faded into its first, at equal power.
  function loopRecording(rec) {
    const x = rec.getChannelData(0), fade = Math.round(LOCAL_LOOP_FADE * rec.sampleRate), len = x.length - fade;
    if (len <= fade) return rec;
    const out = audio.ctx.createBuffer(1, len, rec.sampleRate), y = out.getChannelData(0);
    y.set(x.subarray(0, len));
    for (let i = 0; i < fade; i++) {
      const a = (i / fade) * Math.PI / 2;
      y[i] = x[i] * Math.sin(a) + x[len + i] * Math.cos(a);
    }
    return out;
  }
  // A touch or a key wakes the audio, if sound is on.
  function wakeAudio() {
    if (!soundOn || BENCH) return;
    startAudio();
    if (audio && audio.ctx.state !== "running") audio.ctx.resume();
  }
  for (const type of ["pointerdown", "touchend", "click", "keydown"]) document.addEventListener(type, wakeAudio, true);
  // A hidden page runs no frames, so sound() can't quieten it: the audio
  // is suspended instead, and the next touch wakes it (the game comes
  // back paused anyway).
  document.addEventListener("visibilitychange", () => { if (document.hidden && audio) audio.ctx.suspend(); });

  // The on/off button, under Pause: a speaker, struck out when off.
  const SPEAKER = '<path d="M3 6h3l4-3v10l-4-3H3z" fill="currentColor"/>';
  const SPEAKER_ON = `<svg viewBox="0 0 16 16" width="18" height="18">${SPEAKER}<path d="M12 5.5a3.5 3.5 0 0 1 0 5M13.5 3.5a6 6 0 0 1 0 9" fill="none" stroke="currentColor" stroke-width="1.3" stroke-linecap="round"/></svg>`;
  const SPEAKER_OFF = `<svg viewBox="0 0 16 16" width="18" height="18">${SPEAKER}<path d="M11.5 6l4 4M15.5 6l-4 4" fill="none" stroke="currentColor" stroke-width="1.3" stroke-linecap="round"/></svg>`;
  function showSoundBtn() {
    soundBtn.classList.toggle("off", !soundOn);
    soundBtn.innerHTML = soundOn ? SPEAKER_ON : SPEAKER_OFF;
    soundBtn.setAttribute("aria-label", soundOn ? "Sound off" : "Sound on");
  }
  function toggleSound() {
    soundOn = !soundOn;
    try { localStorage.setItem(SOUND_KEY, soundOn ? "on" : "off"); } catch (e) { /* private browsing: this visit only */ }
    if (soundOn) wakeAudio(); else if (audio) audio.ctx.suspend();
    showSoundBtn();
  }
  soundBtn.addEventListener("click", toggleSound);
  showSoundBtn();

  // How loud and where across the screen a sound at world point `p` is.
  function hearing(p) {
    const k = view.k || ZOOM_LEVELS[START_ZOOM], s = view.toScreen(p.x, p.y);
    const dx = (s.x - screenW / 2) / k, dy = (s.y - screenH / 2) / k;
    const gain = Math.min(1, SOUND_HEIGHT_PX / ZOOM_LEVELS[START_ZOOM] / Math.hypot(dx, dy, SOUND_HEIGHT_PX / k));
    const pan = Math.max(-1, Math.min(1, (s.x - screenW / 2) / (screenW / 2))) * SOUND_PAN_MAX;
    return { gain, pan };
  }

  // The engine of loco controls `c` at its rpm (0 when it's stopped),
  // with its misfires and its cranking while it starts (#310): played live
  // if it can be, and Tom's recordings aren't standing in for it;
  // otherwise its loops, and a loop whose sound is new (made, or a
  // recording arrived) starts again with it. Whichever isn't heard fades
  // out (the loops stop). While the live engine is starting, the loops
  // wait for it.
  function runEngine(c) {
    const rpm = c.rpm;
    engine.rpm = rpm;
    const recorded = Object.keys(soundBuffers).some(name => name.startsWith("engine-") && soundBuffers[name].recorded);
    const live = audio.live && !recorded;
    if (audio.live) {
      glide("liveRpm", audio.live.rpm, live ? rpm : 0, 0.05);
      glide("liveBurn", audio.live.burn, engineFiring(c), 0.05);
      glide("liveStarter", audio.live.starter, engineCranking(c) ? 1 : 0, 0.1);
      glide("live", audio.live.gain.gain, live ? 1 : 0, 0.05);
    }
    if (live || (audio.livePending && !recorded)) {
      for (const n in engine.loops) {
        const t = audio.ctx.currentTime;
        engine.loops[n].gain.gain.setTargetAtTime(0, t, 0.05);
        engine.loops[n].src.stop(t + 0.3);
        delete engine.loops[n]; delete audio.set[`loop${n}`]; delete audio.set[`rate${n}`];
      }
      return;
    }
    // Where the rpm lies: between notch `lo` and the next, `f` of the way.
    const top = THROTTLE_NOTCHES - 1, at = Math.max(0, Math.min(top, engineNotchAt(engine.rpm)));
    const lo = Math.min(top, Math.floor(at)) + 1, f = at - (lo - 1);
    const running = Math.min(1, engine.rpm / ENGINE_RPM[0]);   // below idle, stopping
    for (let n = 1; n <= THROTTLE_NOTCHES; n++) {
      const s = soundBuffers[`engine-${n}`];
      if (!s) continue;
      let loop = engine.loops[n];
      if (!loop || loop.buffer !== s.buffer) {
        if (loop) {                             // the old sound fades out under the new
          const t = audio.ctx.currentTime;
          loop.gain.gain.setTargetAtTime(0, t, 0.05);
          loop.src.stop(t + 0.3);
        }
        const { ctx, engineBus } = audio, src = ctx.createBufferSource(), gain = ctx.createGain();
        Object.assign(src, { buffer: s.buffer, loop: true, loopStart: s.loopStart, loopEnd: s.loopEnd });
        gain.gain.value = 0;
        src.connect(gain).connect(engineBus);
        src.start(ctx.currentTime, s.loopStart + Math.random() * (s.loopEnd - s.loopStart));
        loop = engine.loops[n] = { buffer: s.buffer, src, gain };
        delete audio.set[`loop${n}`]; delete audio.set[`rate${n}`];
      }
      const share = n === lo ? Math.cos(f * Math.PI / 2) : n === lo + 1 ? Math.sin(f * Math.PI / 2) : 0;
      glide(`loop${n}`, loop.gain.gain, share * running, 0.05);
      const own = s.recorded ? engineNotchRpm(n) : engineLoopRpm(n);   // so the two heard fire together
      glide(`rate${n}`, loop.src.playbackRate, Math.max(0.5, engine.rpm / own), 0.05);   // silent ones too, ready to come in
    }
  }

  // One cue played, if a voice is free and its sound is ready.
  function playCue(q) {
    const how = CUE_SOUNDS[q.kind] && CUE_SOUNDS[q.kind](q.strength), set = how && SOUND_SETS[how.set];
    const s = set && soundBuffers[set[Math.floor(Math.random() * set.length)]];
    if (!s || voices >= SOUND_VOICES) return;
    const { ctx, master } = audio, h = hearing(q);
    const src = ctx.createBufferSource(), gain = ctx.createGain();
    src.buffer = s.buffer;
    src.playbackRate.value = how.rate * (0.95 + 0.1 * Math.random());
    gain.gain.value = how.gain * h.gain;
    let out = src.connect(gain);
    if (ctx.createStereoPanner) { const pan = ctx.createStereoPanner(); pan.pan.value = h.pan; out = out.connect(pan); }
    out.connect(master);
    voices++;
    src.onended = () => { voices--; };
    src.start();
  }

  // An audio parameter glided toward `value`, only when that moves it; to
  // 0 always exactly, so nothing is left faintly playing.
  function glide(key, param, value, tau) {
    const was = audio.set[key] ?? NaN;
    if (was === value || (value !== 0 && Math.abs(was - value) < 1e-3)) return;
    audio.set[key] = value;
    param.setTargetAtTime(value, audio.ctx.currentTime, tau);
  }

  // Each frame: the mix up or down, the engine at its rpm and place, and
  // the fresh cues played. A key heard again within SOUND_REPEAT_SECONDS
  // of its last cue isn't played, and holds it quiet longer: a blow's
  // rebound, or a train pushed against buffers, which meets them anew at
  // every step, sounds once. Without running audio, the cues are dropped.
  function sound() {
    const cues = soundCues.splice(0);
    if (!audio || audio.ctx.state !== "running") return;
    makeSound();
    const { master, engineBus, enginePan } = audio, wall = performance.now() / 1000;
    const quiet = paused || !!camera.map || document.hidden;
    glide("master", master.gain, quiet ? 0 : SOUND_VOLUME, 0.05);
    const loco = playerLoco(), c = loco.controls;
    runEngine(c);
    const h = hearing(pointOn(loco.seg, loco.s));
    glide("engine", engineBus.gain, SOUND_ENGINE_GAIN * (1 + ENGINE_LOAD_GAIN * c.load) * h.gain, 0.1);
    if (enginePan) glide("pan", enginePan.pan, h.pan, 0.1);
    if (quiet) return;
    for (const q of cues) {
      if (q.at > state.clock || state.clock - q.at > SOUND_FRESH_SECONDS) continue;
      const recent = wall - (lastHeard[q.key] || -Infinity) < SOUND_REPEAT_SECONDS;
      lastHeard[q.key] = wall;
      if (!recent) playCue(q);
    }
    for (const key in lastHeard) if (wall - lastHeard[key] > SOUND_REPEAT_SECONDS) delete lastHeard[key];
  }
