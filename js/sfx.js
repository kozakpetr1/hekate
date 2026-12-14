/* =========================================================
   Zvuky herních událostí – syntetizované přes Web Audio API
   (žádné soubory, offline). Řídí se stejným přepínačem zvuku
   jako zvuky na pozadí (klíč "hekate.sound").
     repair  – oprava systému: stoupající zvony, třpyt, nádech
     error   – program spadl: tlumené dvojité bzučení
     fail    – diagnostika neprošla: klesající dvojtón
     run     – program doběhl: krátké pípnutí
     key     – psaní v editoru: tiché cvaknutí klávesy
     metis   – odpověď Métis: jemný dvojtón
     bubble  – Métis se ozve bublinou: cinknutí
     log     – nový záznam v lodním deníku: tři tóny
     tick    – dálnopis při vypisování záznamu deníku
     finale  – přistání: slavnostní akord
   ========================================================= */
window.HEKATE = window.HEKATE || {};

HEKATE.Sfx = (function () {
  const KEY = "hekate.sound";
  let ac = null, out = null, noiseBuf = null;
  let lastKey = 0;

  const enabled = () => localStorage.getItem(KEY) !== "off";
  const supported = () => !!(window.AudioContext || window.webkitAudioContext);

  function ctx() {
    if (!ac) {
      const AC = window.AudioContext || window.webkitAudioContext;
      ac = new AC();
      out = ac.createGain(); out.gain.value = .7;
      const comp = ac.createDynamicsCompressor();
      out.connect(comp).connect(ac.destination);
      noiseBuf = ac.createBuffer(1, ac.sampleRate, ac.sampleRate);
      const d = noiseBuf.getChannelData(0);
      for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1;
    }
    if (ac.state === "suspended") ac.resume().catch(() => {});
    return ac;
  }

  /* ---------- stavební prvky ---------- */
  function tone(t, f, dur, { type = "sine", vol = .1, attack = .005, to = null, pan = 0, dest = out } = {}) {
    const o = ac.createOscillator(), g = ac.createGain();
    o.type = type; o.frequency.setValueAtTime(f, t);
    if (to) o.frequency.exponentialRampToValueAtTime(to, t + dur);
    g.gain.setValueAtTime(.0001, t);
    g.gain.exponentialRampToValueAtTime(vol, t + attack);
    g.gain.exponentialRampToValueAtTime(.0001, t + dur);
    let node = o.connect(g);
    if (pan && ac.createStereoPanner) { const p = ac.createStereoPanner(); p.pan.value = pan; node = node.connect(p); }
    node.connect(dest);
    o.start(t); o.stop(t + dur + .05);
  }
  function noise(t, dur, { type = "bandpass", f = 2000, q = 1, vol = .1, attack = .003, to = null } = {}) {
    const s = ac.createBufferSource(); s.buffer = noiseBuf;
    const fl = ac.createBiquadFilter(); fl.type = type; fl.frequency.setValueAtTime(f, t); fl.Q.value = q;
    if (to) fl.frequency.exponentialRampToValueAtTime(to, t + dur);
    const g = ac.createGain();
    g.gain.setValueAtTime(.0001, t);
    g.gain.exponentialRampToValueAtTime(vol, t + attack);
    g.gain.exponentialRampToValueAtTime(.0001, t + dur);
    s.connect(fl).connect(g).connect(out);
    s.start(t, Math.random() * .5); s.stop(t + dur + .05);
  }
  function bell(t, f, vol, len = 1.6) {
    [[1, 1], [2.76, .35], [5.4, .12]].forEach(([r, a]) => tone(t, f * r, len / Math.sqrt(r), { vol: vol * a, attack: .006 }));
  }

  /* ---------- zvuky ---------- */
  const SOUNDS = {
    repair(t) {
      tone(t, 110, 1.8, { type: "triangle", vol: .12, attack: .5 });                 // nádech motorů
      noise(t + .05, 1.2, { f: 600, to: 5000, q: .8, vol: .05, attack: .6 });         // vzestupný šum
      [523.3, 659.3, 784, 1046.5, 1318.5].forEach((f, i) => bell(t + .15 + i * .11, f, .09 - i * .008, 1.8));
      noise(t + .7, 1.4, { type: "highpass", f: 6000, vol: .03, attack: .2 });          // třpyt
    },
    error(t) {
      [0, .17].forEach(dt => {
        const o = ac.createOscillator(), lp = ac.createBiquadFilter(), g = ac.createGain();
        o.type = "square"; o.frequency.value = 98;
        lp.type = "lowpass"; lp.frequency.value = 600;
        g.gain.setValueAtTime(.0001, t + dt); g.gain.exponentialRampToValueAtTime(.07, t + dt + .01);
        g.gain.setValueAtTime(.07, t + dt + .1); g.gain.exponentialRampToValueAtTime(.0001, t + dt + .14);
        o.connect(lp).connect(g).connect(out); o.start(t + dt); o.stop(t + dt + .16);
      });
    },
    fail(t) {
      tone(t, 659.3, .16, { type: "triangle", vol: .09 });
      tone(t + .15, 440, .3, { type: "triangle", vol: .09 });
    },
    run(t) {
      noise(t, .02, { f: 3000, vol: .05 });
      tone(t + .01, 1318.5, .09, { vol: .045 });
    },
    key(t) {
      noise(t, .018, { f: 1800 + Math.random() * 2200, q: 2.5, vol: .035 + Math.random() * .015 });
    },
    tick(t) {
      noise(t, .012, { f: 3500 + Math.random() * 1500, q: 3, vol: .025 });
    },
    metis(t) {
      tone(t, 1174.7, .14, { vol: .04 });
      tone(t + .09, 1568, .22, { vol: .035 });
    },
    bubble(t) {
      bell(t, 1318.5, .05, 1.2);
      bell(t + .12, 1760, .035, 1.2);
    },
    log(t) {
      [784, 987.8, 1174.7].forEach((f, i) => bell(t + i * .14, f, .06, 1.4));
      noise(t, .5, { f: 2500, to: 600, q: 1, vol: .02, attack: .05 });
    },
    scene(t) {                                   // nástup scény: hluboký nádech a šum
      tone(t, 55, 2.2, { type: "sine", vol: .14, attack: .8 });
      tone(t, 82.4, 2.2, { type: "triangle", vol: .05, attack: 1 });
      noise(t, 1.6, { type: "lowpass", f: 300, to: 1800, vol: .05, attack: .9 });
    },
    whoosh(t) {
      noise(t, .9, { f: 400, to: 4200, q: 1.2, vol: .07, attack: .35 });
    },
    hit(t) {                                     // náraz kamene do štítu
      tone(t, 120, .35, { type: "sine", to: 40, vol: .2, attack: .004 });
      noise(t, .25, { type: "lowpass", f: 1800, to: 200, vol: .12 });
      tone(t + .02, 1760, .4, { vol: .03 });
    },
    ping(t) {                                    // signál majáku
      [0, .45, .9].forEach((d, i) => tone(t + d, 1568, .7, { vol: .07 - i * .02, pan: .5 }));
    },
    zap(t) {                                     // energie se rozběhne
      tone(t, 60, 1.1, { type: "sawtooth", to: 240, vol: .05, attack: .3 });
      noise(t, .8, { f: 900, to: 3000, q: 4, vol: .04, attack: .2 });
    },
    data(t) {                                    // rychlé datové cvrlikání
      for (let i = 0; i < 9; i++) tone(t + i * .07, 900 + Math.random() * 1400, .05, { type: "square", vol: .02 });
    },
    hiss(t) {                                    // chlad / pára
      noise(t, 1.6, { type: "highpass", f: 3000, to: 7000, vol: .06, attack: .25 });
    },
    clank(t) {                                   // zapadnutí kovové závory
      tone(t, 180, .18, { type: "square", to: 70, vol: .07, attack: .002 });
      noise(t, .08, { f: 2500, q: 3, vol: .08 });
    },
    lockon(t) {                                  // zaměřovač zacvakne
      tone(t, 1318.5, .08, { vol: .05 }); tone(t + .1, 1760, .25, { vol: .05 });
    },
    ignite(t) {                                  // zážeh: dunivý nádech
      noise(t, 2, { type: "lowpass", f: 120, to: 900, vol: .16, attack: .3 });
      tone(t, 45, 2, { type: "sawtooth", vol: .05, attack: .4 });
    },
    badge(t) {
      [659.3, 830.6, 987.8, 1318.5].forEach((f, i) => bell(t + i * .08, f, .06, 1.5));
      tone(t, 329.6, .9, { type: "triangle", vol: .05, attack: .05 });
    },
    finale(t) {
      [261.6, 329.6, 392, 523.3].forEach((f, i) => tone(t + i * .05, f, 3.2, { type: "triangle", vol: .07, attack: .4 }));
      [523.3, 659.3, 784, 1046.5, 1318.5, 1568].forEach((f, i) => bell(t + .2 + i * .13, f, .08, 2.4));
      noise(t + .6, 2.4, { type: "highpass", f: 5500, vol: .03, attack: .5 });
    }
  };

  /** Přehraje zvuk události (když je zvuk zapnutý). */
  function play(name) {
    if (!supported() || !enabled() || !SOUNDS[name]) return;
    if (name === "key") {                       // cvakání omezíme, ať nešumí při rychlém psaní
      const now = performance.now();
      if (now - lastKey < 45) return;
      lastKey = now;
    }
    try {
      ctx();                                    // pozastavený kontext se rozběhne a naplánovaný zvuk zahraje
      SOUNDS[name](ac.currentTime + .01);
    } catch (e) { /* zvuk není podstatný pro hru */ }
  }

  return { play };
})();
