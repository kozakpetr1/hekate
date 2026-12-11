/* =========================================================
   MÉTIS · obličej v kvalitě starého CRT monitoru
   SVG kresba (antická bohyně s čelenkou) se vykreslí do malého
   rastru, jas se rozdělí do několika úrovní s rastrováním
   (dithering) a každý pixel se vykreslí jako svítící bod
   s mezerou mezi řádky (řádkování obrazovky).
   Snímky: oči otevřené / zavřené × ústa zavřená / pootevřená.
   ========================================================= */
window.HEKATE = window.HEKATE || {};

HEKATE.MetisFace = (function () {
  const W = 60, H = 74;                 // rozlišení „obrazovky“
  const LEVELS = 7;                     // počet úrovní jasu
  const COLOR = [196, 176, 255];        // fosforová barva (fialovo-bílá)

  function svg(eyesOpen, mouthOpen) {
    // oko: mandlový tvar, duhovka s odleskem, horní víčko s řasami vybíhajícími ven
    const eye = (cx, dir) => eyesOpen
      ? `<path d="M${cx - 6.8} 56 Q${cx - 1} 49.6 ${cx + 6.8} 55.2 Q${cx + 1} 60.4 ${cx - 6.8} 56Z" fill="#f6f6f6"/>
         <circle cx="${cx + dir * .3}" cy="55.5" r="3.3" fill="#2e2e2e"/>
         <circle cx="${cx + dir * .3}" cy="55.5" r="1.7" fill="#050505"/>
         <circle cx="${cx + dir * .3 + 1}" cy="54.3" r="1" fill="#fff"/>
         <path d="M${cx - 7.3} 56.2 Q${cx - 1} 49 ${cx + 7.3} 55" fill="none" stroke="#080808" stroke-width="1.8"/>
         <path d="M${cx + dir * 6.6} ${dir > 0 ? 55 : 56.2} l${dir * 2.4} -2.2" stroke="#080808" stroke-width="1.3"/>
         <path d="M${cx - 5} 58.2 Q${cx} 59.4 ${cx + 5} 57.6" fill="none" stroke="#8a8a8a" stroke-width=".8"/>`
      : `<path d="M${cx - 7} 56 Q${cx} 59.2 ${cx + 7} 55.4" fill="none" stroke="#080808" stroke-width="1.8"/>
         <path d="M${cx + dir * 6.4} ${dir > 0 ? 55.6 : 56} l${dir * 2.2} .6" stroke="#080808" stroke-width="1.2"/>`;
    const mouth = mouthOpen
      ? `<path d="M44.5 79 Q50 77 55.5 79 Q50 85.5 44.5 79Z" fill="#161616"/>
         <path d="M45 79 Q50 77.6 55 79" stroke="#9a9a9a" stroke-width="1.1" fill="none"/>
         <path d="M46.5 82.6 Q50 84.6 53.5 82.6" stroke="#c8c8c8" stroke-width=".9" fill="none"/>`
      : `<path d="M44 79 Q47 76.6 50 77.8 Q53 76.6 56 79 Q50 79.8 44 79Z" fill="#6a6a6a"/>
         <path d="M44.4 79.2 Q50 83.6 55.6 79.2 Q50 80.6 44.4 79.2Z" fill="#a4a4a4"/>
         <path d="M47.5 81.4 Q50 82 52.5 81.4" stroke="#e0e0e0" stroke-width=".7" fill="none"/>
         <path d="M44 79 Q43.3 78.4 43 77.6 M56 79 Q56.7 78.4 57 77.6" stroke="#6a6a6a" stroke-width=".7" fill="none"/>`;
    return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 100 125" width="${W}" height="${H}">
  <defs>
    <radialGradient id="skin" cx="50%" cy="42%" r="62%">
      <stop offset="0" stop-color="#ffffff"/><stop offset=".55" stop-color="#e8e8e8"/><stop offset="1" stop-color="#9a9a9a"/>
    </radialGradient>
    <linearGradient id="neck" x1="0" x2="0" y1="0" y2="1"><stop offset="0" stop-color="#4a4a4a"/><stop offset=".3" stop-color="#bdbdbd"/><stop offset="1" stop-color="#8a8a8a"/></linearGradient>
    <radialGradient id="hair" cx="50%" cy="28%" r="72%"><stop offset="0" stop-color="#6a6a6a"/><stop offset="1" stop-color="#262626"/></radialGradient>
  </defs>
  <rect width="100" height="125" fill="#000"/>
  <!-- vlasy: drdol a vlny splývající na ramena -->
  <ellipse cx="50" cy="19" rx="13" ry="8.5" fill="url(#hair)"/>
  <path d="M24 60 C18 36 30 17 50 17 C70 17 82 36 76 60 C75 76 80 92 86 108 C78 112 70 110 66 104 L34 104 C30 110 22 112 14 108 C20 92 25 76 24 60Z" fill="url(#hair)"/>
  <path d="M28 46 C22 58 30 70 24 82 C21 90 24 98 19 106 M32 62 C28 74 34 84 29 96
           M72 46 C78 58 70 70 76 82 C79 90 76 98 81 106 M68 62 C72 74 66 84 71 96
           M39 13 C43 17 46 18 50 13 C54 18 57 17 61 13" stroke="#a6a6a6" stroke-width="1.3" fill="none"/>
  <!-- krk, ramena, řasy peplu -->
  <path d="M43 88 L43 103 C35 106 22 110 14 125 L86 125 C78 110 65 106 57 103 L57 88Z" fill="url(#neck)"/>
  <path d="M43 98 Q50 102 57 98" stroke="#6a6a6a" stroke-width="1.2" fill="none"/>
  <path d="M14 125 C26 114 38 112 50 116 C62 112 74 114 86 125Z" fill="#8a8a8a"/>
  <path d="M28 125 C34 119 41 116 47 117 M72 125 C66 119 59 116 53 117 M40 125 C44 121 47 119 50 119 C53 119 56 121 60 125" stroke="#c4c4c4" stroke-width="1.1" fill="none"/>
  <circle cx="50" cy="118.5" r="2" fill="#fff"/>
  <!-- obličej: oválný, brada do špičky -->
  <path d="M31 53 C31 36 39 28 50 28 C61 28 69 36 69 53 C69 71 61 88 50 92 C39 88 31 71 31 53Z" fill="url(#skin)"/>
  <path d="M42 89 Q50 95 58 89 L57 93 Q50 97 43 93Z" fill="#3a3a3a"/>
  <!-- jemné stínování tváří a líčka -->
  <path d="M32 60 C33 72 38 82 44 88 C38 84 33 74 32 60Z" fill="#9a9a9a" opacity=".6"/>
  <path d="M68 60 C67 72 62 82 56 88 C62 84 67 74 68 60Z" fill="#9a9a9a" opacity=".6"/>
  <!-- vlasy v čele, rozdělené pěšinkou, vlny k uším -->
  <path d="M31 49 C29 32 39 24 50 25 C61 24 71 32 69 49 C66 40 59 34 50 36 C41 34 34 40 31 49Z" fill="#3a3a3a"/>
  <path d="M33 45 C37 37 44 34 50 36 M67 45 C63 37 56 34 50 36 M35 41 C39 35 44 33 48 34" stroke="#b4b4b4" stroke-width="1" fill="none"/>
  <!-- čelenka s půlměsícem a perlami -->
  <path d="M31 33 C38 23.5 62 23.5 69 33 L67 35.5 C60 27.5 40 27.5 33 35.5Z" fill="#ffffff"/>
  <path d="M45.8 22.6 A4.6 4.6 0 1 0 54.2 22.6 A3.7 3.7 0 1 1 45.8 22.6Z" fill="#fff"/>
  <circle cx="38" cy="29.4" r=".9" fill="#fff"/><circle cx="62" cy="29.4" r=".9" fill="#fff"/>
  <!-- obočí: tenké klenuté oblouky -->
  <path d="M34 49 Q40.5 44.8 47 47.6" stroke="#1a1a1a" stroke-width="1.5" fill="none"/>
  <path d="M53 47.6 Q59.5 44.8 66 49" stroke="#1a1a1a" stroke-width="1.5" fill="none"/>
  ${eye(41.2, -1)}${eye(58.8, 1)}
  <!-- nos: jen jemný náznak -->
  <path d="M51.2 58 C51.8 63 52.4 67 52.6 70" stroke="#b0b0b0" stroke-width="1" fill="none"/>
  <path d="M47.2 72.4 Q50 74.4 52.8 72.4" stroke="#8a8a8a" stroke-width="1.1" fill="none"/>
  <!-- ústa -->
  ${mouth}
  <!-- náušnice -->
  <circle cx="31" cy="68" r="1.4" fill="#fff"/><circle cx="31" cy="71.4" r="1.1" fill="#ddd"/>
  <circle cx="69" cy="68" r="1.4" fill="#fff"/><circle cx="69" cy="71.4" r="1.1" fill="#ddd"/>
</svg>`;
  }

  /* Bayerova matice 4×4 pro rastrování */
  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5].map(v => (v + .5) / 16);

  function rasterize(svgText) {
    return new Promise(resolve => {
      const img = new Image();
      img.onload = () => {
        const c = document.createElement("canvas");
        c.width = W; c.height = H;
        const g = c.getContext("2d");
        g.drawImage(img, 0, 0, W, H);
        const d = g.getImageData(0, 0, W, H).data;
        const out = new Uint8Array(W * H);
        for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) {
          const i = (y * W + x) * 4;
          let v = (d[i] * .3 + d[i + 1] * .59 + d[i + 2] * .11) / 255;
          v = Math.pow(v, 1.05);
          const q = v * (LEVELS - 1), lo = Math.floor(q);
          out[y * W + x] = Math.min(LEVELS - 1, lo + ((q - lo) > BAYER[(y % 4) * 4 + (x % 4)] ? 1 : 0));
        }
        resolve(out);
      };
      img.onerror = () => resolve(null);
      img.src = "data:image/svg+xml;charset=utf-8," + encodeURIComponent(svgText);
    });
  }

  let frames = null;                     // { open, blink, talk, talkBlink }
  const ready = Promise.all([svg(true, false), svg(false, false), svg(true, true), svg(false, true)].map(rasterize))
    .then(([open, blink, talk, talkBlink]) => { frames = { open, blink, talk, talkBlink }; });

  /** Vykreslí snímek do plátna. px = velikost bodu, jitter = rušení řádků. */
  function draw(canvas, frame, px, opts = {}) {
    const f = frames && frames[frame];
    if (!f) return;
    const cw = W * px, ch = H * px;
    if (canvas.width !== cw || canvas.height !== ch) { canvas.width = cw; canvas.height = ch; }
    const g = canvas.getContext("2d");
    g.fillStyle = "#000"; g.fillRect(0, 0, cw, ch);
    const gap = px >= 3 ? 1 : 0;
    const [r, gg, b] = COLOR;
    const glitchRow = opts.glitch ? Math.floor(Math.random() * H) : -1;
    for (let y = 0; y < H; y++) {
      const shift = (y === glitchRow || y === glitchRow + 1) ? (Math.random() * 4 - 2) * px : 0;
      const rowDim = opts.roll != null ? .82 + Math.max(0, .18 - Math.abs(y / H - opts.roll)) * 1.6 : 1;   // putující světlejší pruh
      for (let x = 0; x < W; x++) {
        const v = f[y * W + x];
        if (!v) continue;
        const a = (v / (LEVELS - 1)) * rowDim * (opts.noise ? (0.85 + Math.random() * .15) : 1);
        g.fillStyle = `rgba(${r},${gg},${b},${Math.min(1, a)})`;
        g.fillRect(x * px + shift, y * px, px, px - gap);
      }
    }
  }

  /** Živý obličej na plátně: mrká, při mluvení hýbe ústy, občas zarušení. */
  function mount(canvas, px) {
    const st = { talking: false, blinkUntil: 0, nextBlink: performance.now() + 2000 + Math.random() * 3000, raf: 0, last: 0, roll: 0 };
    function tick(now) {
      st.raf = requestAnimationFrame(tick);
      if (now - st.last < 90) return;          // ~11 snímků/s – starý monitor
      st.last = now;
      if (now > st.nextBlink) { st.blinkUntil = now + 140; st.nextBlink = now + 2500 + Math.random() * 4500; }
      const blink = now < st.blinkUntil;
      const mouth = st.talking && Math.floor(now / 130) % 2 === 0;
      const frame = mouth ? (blink ? "talkBlink" : "talk") : (blink ? "blink" : "open");
      st.roll = (st.roll + .035) % 1.4;
      draw(canvas, frame, px, { noise: true, glitch: Math.random() < .06, roll: st.roll - .2 });
    }
    ready.then(() => { st.raf = requestAnimationFrame(tick); });
    return {
      talk(on) { st.talking = on; },
      stop() { cancelAnimationFrame(st.raf); }
    };
  }

  return { ready, mount, draw, size: { W, H } };
})();
