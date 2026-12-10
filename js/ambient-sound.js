/* =========================================================
   Zvuky na pozadí během hry – syntetizované přes Web Audio API
   (žádné zvukové soubory, funguje offline).
   Vrstvy:
     • hukot strojovny (nízké tóny + hnědý šum, pomalu dýchá)
     • šum ventilace (tlumený, filtr se pomalu přelévá)
     • pípání přístrojů (náhodně, krátké série, různě v prostoru)
     • dunění z dálky (občas, pomalé nabobtnání a doznění)
     • vesmírné tóny (občas, klouzavý tón s ozvěnou)
     • cvakání relé (vzácně)
   Hlasitost je záměrně nízká, aby nerušila při přemýšlení.
   Zapnutí/vypnutí sdílí s úvodní animací klíč "hekate.sound".
   ========================================================= */
window.HEKATE = window.HEKATE || {};

HEKATE.Ambient = (function () {
  const KEY = "hekate.sound";
  const VOLUME = .45;
  let ac = null, master = null, echo = null;
  let running = false, timers = [], waitingForGesture = false;

  const supported = () => !!(window.AudioContext || window.webkitAudioContext);
  const enabled = () => localStorage.getItem(KEY) !== "off";

  /* ---------- stavební prvky ---------- */
  const gain = v => { const g = ac.createGain(); g.gain.value = v; return g; };
  function filter(type, f, q = 1) { const n = ac.createBiquadFilter(); n.type = type; n.frequency.value = f; n.Q.value = q; return n; }
  function osc(type, f) { const o = ac.createOscillator(); o.type = type; o.frequency.value = f; return o; }
  function pan(v) {
    if (!ac.createStereoPanner) return gain(1);
    const p = ac.createStereoPanner(); p.pan.value = v; return p;
  }
  function noiseBuf(sec, kind) {     // "white" | "brown" | "pink"
    const buf = ac.createBuffer(1, Math.floor(ac.sampleRate * sec), ac.sampleRate);
    const d = buf.getChannelData(0);
    let last = 0, b0 = 0, b1 = 0, b2 = 0;
    for (let i = 0; i < d.length; i++) {
      const w = Math.random() * 2 - 1;
      if (kind === "brown") { last = (last + .02 * w) / 1.02; d[i] = last * 3.5; }
      else if (kind === "pink") { b0 = .99765 * b0 + w * .099; b1 = .963 * b1 + w * .2965; b2 = .57 * b2 + w * 1.0527; d[i] = (b0 + b1 + b2 + w * .1848) * .2; }
      else d[i] = w;
    }
    return buf;
  }
  function noise(buf, loop) {
    const s = ac.createBufferSource(); s.buffer = buf; s.loop = !!loop; return s;
  }
  function lfo(rate, depth, target, type = "sine") {
    const o = osc(type, rate), g = gain(depth);
    o.connect(g).connect(target); o.start();
    return o;
  }
  const rnd = (a, b) => a + Math.random() * (b - a);
  const pick = arr => arr[Math.floor(Math.random() * arr.length)];

  /** Opakované plánování náhodných událostí (jen když zvuk běží). */
  function every(minS, maxS, fn, firstMin = minS) {
    const tick = delay => timers.push(setTimeout(() => {
      if (!running) return;
      if (ac && ac.state === "running") fn(ac.currentTime + .05);
      tick(rnd(minS, maxS));
    }, delay * 1000));
    tick(rnd(firstMin, maxS));
  }

  let brownBuf, pinkBuf, whiteBuf;

  /* ---------- trvalé vrstvy ---------- */
  function hum() {
    // nízký hukot reaktoru: dva rozladěné tóny + oktáva, amplituda pomalu "dýchá"
    const g = gain(.0), lp = filter("lowpass", 180, .8);
    lp.connect(g).connect(master);
    [[41, .5], [41.4, .5], [82.2, .18], [123.5, .05]].forEach(([f, v]) => {
      const o = osc(f < 50 ? "sine" : "triangle", f), og = gain(v);
      o.connect(og).connect(lp); o.start();
    });
    g.gain.value = .22;
    lfo(.07, .06, g.gain);

    // hřmění strojovny: hnědý šum přes dolní propust
    const n = noise(brownBuf, true), nlp = filter("lowpass", 140, .7), ng = gain(.32);
    n.connect(nlp).connect(ng).connect(master); n.start();
    lfo(.031, 40, nlp.frequency);
  }

  function vent() {
    // ventilace: růžový šum přes pásmovou propust, střed pomalu putuje, mírně do stran
    const n = noise(pinkBuf, true), bp = filter("bandpass", 700, .6), g = gain(.05);
    const p = pan(0);
    n.connect(bp).connect(g).connect(p).connect(master); n.start();
    lfo(.045, 260, bp.frequency);
    lfo(.11, .018, g.gain);
    if (p.pan) lfo(.02, .35, p.pan);
  }

  /* ---------- občasné události ---------- */
  function beeps(t) {
    // pípání přístrojů: 1–4 krátké tóny, každá série jinde v prostoru
    const base = pick([880, 1046.5, 1174.7, 1318.5, 1568, 1760, 2093]);
    const n = 1 + Math.floor(Math.random() * 4);
    const step = rnd(.09, .2), p = pan(rnd(-.8, .8));
    p.connect(master);
    const pattern = pick([[1, 1, 1, 1], [1, 1.5, 1, 1.5], [1, 1.26, 1.5, 2], [2, 1.5, 1.26, 1], [1, 1, 1.5, 1]]);
    for (let i = 0; i < n; i++) {
      const tt = t + i * step, o = osc(pick(["sine", "square"]) , base * pattern[i]);
      const lp = filter("lowpass", 3200), g = gain(0);
      o.connect(lp).connect(g).connect(p);
      g.gain.setValueAtTime(.0001, tt);
      g.gain.exponentialRampToValueAtTime(o.type === "square" ? .012 : .03, tt + .006);
      g.gain.exponentialRampToValueAtTime(.0001, tt + .07);
      o.start(tt); o.stop(tt + .09);
    }
  }

  function rumble(t) {
    // dunění z dálky: hluboký šum nabobtná, pomalu odezní; pod ním klesající tón
    const dur = rnd(4, 7), n = noise(brownBuf), lp = filter("lowpass", rnd(70, 120), 1.2), g = gain(0);
    const p = pan(rnd(-.6, .6));
    n.connect(lp).connect(g).connect(p).connect(master);
    g.gain.setValueAtTime(.0001, t);
    g.gain.exponentialRampToValueAtTime(rnd(.5, .8), t + dur * .35);
    g.gain.exponentialRampToValueAtTime(.0001, t + dur);
    n.start(t, rnd(0, 4)); n.stop(t + dur + .1);

    const o = osc("sine", rnd(38, 48)), og = gain(0);
    o.frequency.exponentialRampToValueAtTime(rnd(26, 32), t + dur);
    o.connect(og).connect(p);
    og.gain.setValueAtTime(.0001, t);
    og.gain.exponentialRampToValueAtTime(.18, t + dur * .4);
    og.gain.exponentialRampToValueAtTime(.0001, t + dur);
    o.start(t); o.stop(t + dur + .1);

    // trup lodi se ozve kovovým zaskřípěním
    if (Math.random() < .5) creak(t + dur * rnd(.3, .6));
  }

  function creak(t) {
    const o = osc("sawtooth", rnd(150, 240)), bp = filter("bandpass", rnd(500, 900), 9), g = gain(0);
    o.frequency.linearRampToValueAtTime(o.frequency.value * rnd(.8, 1.2), t + 1.2);
    lfo(rnd(14, 26), 8, o.frequency);
    o.connect(bp).connect(g).connect(pan(rnd(-.7, .7))).connect(master);
    g.gain.setValueAtTime(.0001, t);
    g.gain.exponentialRampToValueAtTime(.035, t + .4);
    g.gain.exponentialRampToValueAtTime(.0001, t + 1.4);
    o.start(t); o.stop(t + 1.5);
  }

  function cosmos(t) {
    // vesmírný tón: pomalu klouže, s vibratem a dlouhou ozvěnou
    const f = pick([220, 261.6, 293.7, 329.6, 392, 440]), dur = rnd(3, 5);
    const o = osc("sine", f), o2 = osc("triangle", f * 1.5), g = gain(0), lp = filter("lowpass", 1600);
    o.frequency.setValueAtTime(f, t);
    o.frequency.exponentialRampToValueAtTime(f * pick([.75, .84, 1.12, 1.33]), t + dur);
    o2.frequency.setValueAtTime(f * 1.5, t);
    o2.frequency.exponentialRampToValueAtTime(f * 1.5 * pick([.89, 1.06]), t + dur);
    const vib = osc("sine", 5.2), vg = gain(f * .008); vib.connect(vg).connect(o.frequency);
    const g2 = gain(.25);
    o.connect(lp); o2.connect(g2).connect(lp);
    const p = pan(rnd(-.7, .7));
    lp.connect(g).connect(p);
    p.connect(master); p.connect(echo);
    g.gain.setValueAtTime(.0001, t);
    g.gain.exponentialRampToValueAtTime(.045, t + dur * .4);
    g.gain.exponentialRampToValueAtTime(.0001, t + dur);
    [o, o2, vib].forEach(x => { x.start(t); x.stop(t + dur + .1); });
  }

  function relay(t) {
    // cvaknutí relé / kontaktu, někdy dvakrát
    const times = Math.random() < .4 ? [0, rnd(.08, .16)] : [0];
    const p = pan(rnd(-.9, .9)); p.connect(master);
    times.forEach(dt => {
      const n = noise(whiteBuf), hp = filter("bandpass", rnd(1800, 3500), 3), g = gain(0), tt = t + dt;
      n.connect(hp).connect(g).connect(p);
      g.gain.setValueAtTime(.0001, tt);
      g.gain.exponentialRampToValueAtTime(.12, tt + .002);
      g.gain.exponentialRampToValueAtTime(.0001, tt + .03);
      n.start(tt, rnd(0, .5)); n.stop(tt + .05);
    });
  }

  function sonar(t) {
    // vzdálený sonarový impuls s ozvěnou
    const o = osc("sine", 1320), g = gain(0);
    o.frequency.setValueAtTime(1320, t);
    o.frequency.exponentialRampToValueAtTime(1180, t + .6);
    const p = pan(rnd(-.5, .5));
    o.connect(g).connect(p); p.connect(echo); p.connect(master);
    g.gain.setValueAtTime(.0001, t);
    g.gain.exponentialRampToValueAtTime(.02, t + .01);
    g.gain.exponentialRampToValueAtTime(.0001, t + .9);
    o.start(t); o.stop(t + 1);
  }

  /* ---------- řízení ---------- */
  function build() {
    const AC = window.AudioContext || window.webkitAudioContext;
    ac = new AC();
    master = gain(0);
    const comp = ac.createDynamicsCompressor();
    master.connect(comp).connect(ac.destination);

    // ozvěna (zpožďovací smyčka s tlumením výšek) pro vesmírné tóny a sonar
    echo = gain(.6);
    const d = ac.createDelay(2), fb = gain(.45), elp = filter("lowpass", 1800);
    echo.connect(d).connect(elp).connect(fb).connect(d);
    elp.connect(master);
    d.delayTime.value = .48;

    brownBuf = noiseBuf(8, "brown"); pinkBuf = noiseBuf(6, "pink"); whiteBuf = noiseBuf(1, "white");
    hum(); vent();
    every(2.5, 8, beeps, 1.5);
    every(14, 32, rumble, 6);
    every(18, 40, cosmos, 10);
    every(5, 16, relay, 4);
    every(25, 55, sonar, 15);
  }

  function fadeTo(v, sec) {
    if (!ac) return;
    const t = ac.currentTime;
    master.gain.cancelScheduledValues(t);
    master.gain.setValueAtTime(master.gain.value, t);
    master.gain.linearRampToValueAtTime(v, t + sec);
  }

  function onGesture() {
    removeEventListener("pointerdown", onGesture, true);
    removeEventListener("keydown", onGesture, true);
    waitingForGesture = false;
    if (running && ac) ac.resume().then(() => fadeTo(VOLUME, 3)).catch(() => {});
  }

  function onVisibility() {
    if (!ac || !running) return;
    if (document.hidden) ac.suspend().catch(() => {});
    else ac.resume().catch(() => {});
  }

  /** Spustí zvuky pozadí (pokud je zvuk zapnutý). Bez kliknutí počká na první interakci. */
  function start(fadeIn = 4) {
    if (!supported() || !enabled() || running) return;
    running = true;
    if (!ac) build();
    document.addEventListener("visibilitychange", onVisibility);
    ac.resume().catch(() => {});
    setTimeout(() => {
      if (!running) return;
      if (ac.state === "running") fadeTo(VOLUME, fadeIn);
      else if (!waitingForGesture) {
        waitingForGesture = true;
        addEventListener("pointerdown", onGesture, true);
        addEventListener("keydown", onGesture, true);
      }
    }, 150);
  }

  /** Plynule ztlumí a uvolní audio. */
  function stop(fade = .6) {
    if (!running) return;
    running = false;
    timers.forEach(clearTimeout); timers = [];
    document.removeEventListener("visibilitychange", onVisibility);
    if (waitingForGesture) onGesture();
    const ctx = ac;
    fadeTo(0, fade);
    ac = null;
    setTimeout(() => ctx && ctx.close().catch(() => {}), fade * 1000 + 200);
  }

  /** Přepínač ve hře: uloží volbu a zvuk zapne/vypne. */
  function toggle() {
    const on = !enabled();
    localStorage.setItem(KEY, on ? "on" : "off");
    if (on) start(1.5); else stop();
    return on;
  }

  return { supported, enabled, start, stop, toggle, isRunning: () => running };
})();
