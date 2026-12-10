/* =========================================================
   Zvuky úvodní animace – syntetizované přes Web Audio API
   (žádné zvukové soubory, funguje offline).
   Časová osa odpovídá intro-anim.js (~5,2 s):
     0,0 s  vesmírný dron + dunění motorů (s odletem slábne a hlubne)
     0,2 s  a 1,6 s  svištění hvězd
     3,1 s  tři zvony (trojí Hekaté) + tajemný akord
     3,6 s  záblesk motorů (stoupající tón), 4,2 s tlumený úder
   ========================================================= */
window.HEKATE = window.HEKATE || {};

HEKATE.IntroSound = (function () {
  const KEY = "hekate.sound";
  let ac = null, master = null;

  const supported = () => !!(window.AudioContext || window.webkitAudioContext);
  const enabled = () => localStorage.getItem(KEY) !== "off";
  const setEnabled = on => localStorage.setItem(KEY, on ? "on" : "off");

  function create() {
    if (ac) return ac;
    const AC = window.AudioContext || window.webkitAudioContext;
    ac = new AC();
    master = ac.createGain();
    master.gain.value = .8;
    const comp = ac.createDynamicsCompressor();
    master.connect(comp).connect(ac.destination);
    return ac;
  }

  /** Pokusí se zvuk odemknout. Bez kliknutí uživatele to prohlížeč obvykle nedovolí → false. */
  function unlock(wait = 250) {
    if (!ac) create();
    return Promise.race([ac.resume().catch(() => {}), new Promise(r => setTimeout(r, wait))])
      .then(() => ac.state === "running");
  }

  /* ---------- stavební prvky ---------- */
  function noise(sec, brown) {
    const buf = ac.createBuffer(1, Math.floor(ac.sampleRate * sec), ac.sampleRate);
    const d = buf.getChannelData(0);
    let last = 0;
    for (let i = 0; i < d.length; i++) {
      const w = Math.random() * 2 - 1;
      if (brown) { last = (last + .02 * w) / 1.02; d[i] = last * 3.5; } else d[i] = w;
    }
    const src = ac.createBufferSource();
    src.buffer = buf;
    return src;
  }
  const gain = v => { const g = ac.createGain(); g.gain.value = v; return g; };
  function filter(type, f, q = 1) { const n = ac.createBiquadFilter(); n.type = type; n.frequency.value = f; n.Q.value = q; return n; }
  function osc(type, f) { const o = ac.createOscillator(); o.type = type; o.frequency.value = f; return o; }
  function env(g, t, a, peak, hold, rel) {      // attack → hold → release
    g.gain.setValueAtTime(0.0001, t);
    g.gain.exponentialRampToValueAtTime(peak, t + a);
    g.gain.setValueAtTime(peak, t + a + hold);
    g.gain.exponentialRampToValueAtTime(0.0001, t + a + hold + rel);
  }

  /* ---------- zvuky ---------- */
  function drone(t) {               // hluboký vesmír: dva rozladěné pily přes dolní propust
    const g = gain(0), lp = filter("lowpass", 260, 2);
    [55, 55.6, 82.4].forEach(f => { const o = osc("sawtooth", f); o.connect(lp); o.start(t); o.stop(t + 7); });
    const lfo = osc("sine", .25), lg = gain(90);
    lfo.connect(lg).connect(lp.frequency); lfo.start(t); lfo.stop(t + 7);
    lp.connect(g).connect(master);
    env(g, t, 1.2, .12, 3.4, 2.2);
  }

  function engine(t) {              // dunění motorů: loď se vzdaluje → tišší a hlubší (Doppler)
    const n = noise(6, true), lp = filter("lowpass", 900, .7), g = gain(0);
    n.connect(lp).connect(g).connect(master);
    lp.frequency.setValueAtTime(900, t);
    lp.frequency.exponentialRampToValueAtTime(120, t + 4.6);
    g.gain.setValueAtTime(.0001, t);
    g.gain.exponentialRampToValueAtTime(.9, t + .35);
    g.gain.exponentialRampToValueAtTime(.03, t + 4.6);
    g.gain.exponentialRampToValueAtTime(.0001, t + 5.4);
    n.start(t); n.stop(t + 6);

    const o = osc("sawtooth", 86), olp = filter("lowpass", 380), og = gain(0);
    o.frequency.setValueAtTime(86, t);
    o.frequency.exponentialRampToValueAtTime(52, t + 4.6);
    o.connect(olp).connect(og).connect(master);
    env(og, t, .3, .16, 1.2, 3.2);
    o.start(t); o.stop(t + 5.5);

    const w = osc("sine", 520), wg = gain(0);     // vysoké kvílení turbíny
    w.frequency.setValueAtTime(520, t);
    w.frequency.exponentialRampToValueAtTime(300, t + 4);
    w.connect(wg).connect(master);
    env(wg, t, .4, .025, .8, 2.8);
    w.start(t); w.stop(t + 5);
  }

  function whoosh(t, dir) {         // svištění hvězd, putuje zleva doprava (nebo naopak)
    const n = noise(1.6), bp = filter("bandpass", 400, 1.4), g = gain(0);
    const pan = ac.createStereoPanner ? ac.createStereoPanner() : null;
    n.connect(bp).connect(g);
    if (pan) { g.connect(pan).connect(master); pan.pan.setValueAtTime(-dir, t); pan.pan.linearRampToValueAtTime(dir, t + 1.4); }
    else g.connect(master);
    bp.frequency.setValueAtTime(300, t);
    bp.frequency.exponentialRampToValueAtTime(2600, t + .6);
    bp.frequency.exponentialRampToValueAtTime(700, t + 1.4);
    env(g, t, .5, .22, .1, .8);
    n.start(t); n.stop(t + 1.6);
  }

  function bell(t, f, vol) {        // zvon: neharmonické alikvoty, dlouhý dozvuk
    [[1, 1], [2.76, .45], [5.4, .22], [8.93, .1]].forEach(([r, a]) => {
      const o = osc("sine", f * r), g = gain(0);
      o.connect(g).connect(master);
      g.gain.setValueAtTime(.0001, t);
      g.gain.exponentialRampToValueAtTime(vol * a, t + .008);
      g.gain.exponentialRampToValueAtTime(.0001, t + 3.2 / Math.sqrt(r));
      o.start(t); o.stop(t + 3.4);
    });
  }

  function pad(t) {                 // tajemný akord a moll při objevení názvu
    const lp = filter("lowpass", 1400), g = gain(0);
    lp.connect(g).connect(master);
    [110, 164.8, 220, 261.6, 329.6].forEach((f, i) => [-6, 6].forEach(c => {
      const o = osc(i < 2 ? "triangle" : "sine", f); o.detune.value = c;
      o.connect(lp); o.start(t); o.stop(t + 4.5);
    }));
    env(g, t, 1, .07, 1.4, 1.8);
  }

  function flare(t) {               // záblesk motorů v dálce + tlumený úder
    const o = osc("sine", 220), g = gain(0);
    o.frequency.setValueAtTime(220, t);
    o.frequency.exponentialRampToValueAtTime(1500, t + .6);
    o.connect(g).connect(master);
    env(g, t, .5, .05, .05, .5);
    o.start(t); o.stop(t + 1.2);

    const n = noise(1.2), hp = filter("highpass", 3000), ng = gain(0);
    n.connect(hp).connect(ng).connect(master);
    env(ng, t + .2, .4, .06, 0, .6);
    n.start(t + .2); n.stop(t + 1.4);

    const b = osc("sine", 72), bg = gain(0), bt = t + .6;
    b.frequency.setValueAtTime(72, bt);
    b.frequency.exponentialRampToValueAtTime(34, bt + 1.2);
    b.connect(bg).connect(master);
    env(bg, bt, .02, .5, 0, 1.4);
    b.start(bt); b.stop(bt + 1.6);
  }

  /** Spustí celou zvukovou stopu animace. */
  function start() {
    if (!ac || ac.state !== "running") return;
    master.gain.cancelScheduledValues(ac.currentTime);
    master.gain.setValueAtTime(.8, ac.currentTime);
    const t = ac.currentTime + .05;
    drone(t);
    engine(t);
    whoosh(t + .2, 1);
    whoosh(t + 1.6, -1);
    pad(t + 3.1);
    bell(t + 3.1, 440, .16); bell(t + 3.38, 659.3, .13); bell(t + 3.66, 880, .11);
    flare(t + 3.6);
  }

  /** Plynule ztlumí a uvolní audio. */
  function stop(fade = .8) {
    if (!ac) return;
    const ctx = ac, t = ctx.currentTime;
    master.gain.cancelScheduledValues(t);
    master.gain.setValueAtTime(master.gain.value, t);
    master.gain.linearRampToValueAtTime(0, t + fade);
    ac = null;
    setTimeout(() => ctx.close().catch(() => {}), fade * 1000 + 200);
  }

  /** Okamžité ztlumení / zapnutí během přehrávání. */
  function mute(on) {
    if (!ac) return;
    master.gain.cancelScheduledValues(ac.currentTime);
    master.gain.setTargetAtTime(on ? 0 : .8, ac.currentTime, .05);
  }

  return { supported, enabled, setEnabled, create, unlock, start, stop, mute };
})();
