/* =========================================================
   Úvodní animace (~5 s): Hekaté se vzdaluje hlubokým vesmírem.
   Hvězdy = canvas (3D perspektiva), loď = SVG pohled zezadu.
   Přeskočení: klik, klávesa nebo tlačítko. Při „omezit pohyb“
   v systému se animace nepřehrává.
   ========================================================= */
window.HEKATE = window.HEKATE || {};

HEKATE.IntroAnim = (function () {
  const DURATION = 5.2;           // s

  const SHIP = `
  <svg viewBox="-220 -150 440 300" xmlns="http://www.w3.org/2000/svg">
    <defs>
      <linearGradient id="ia-metal" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#3a3560"/><stop offset=".55" stop-color="#1d1a36"/><stop offset="1" stop-color="#2a2548"/></linearGradient>
      <linearGradient id="ia-wing" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#1b2a55"/><stop offset="1" stop-color="#2a1f5c"/></linearGradient>
      <radialGradient id="ia-engine"><stop offset="0" stop-color="#fff"/><stop offset=".35" stop-color="#d9ccff"/><stop offset=".7" stop-color="#8a5cff" stop-opacity=".7"/><stop offset="1" stop-color="#8a5cff" stop-opacity="0"/></radialGradient>
      <radialGradient id="ia-halo"><stop offset="0" stop-color="#b9a8ff" stop-opacity=".55"/><stop offset="1" stop-color="#8a5cff" stop-opacity="0"/></radialGradient>
    </defs>
    <!-- prstenec (zadní polovina) -->
    <path d="M-120 -28 A120 30 0 0 1 120 -28" fill="none" stroke="#d4af6a" stroke-opacity=".45" stroke-width="4"/>
    <!-- solární křídla -->
    <g>
      <path d="M-46 -6 L-206 -40 L-200 -12 L-46 12Z" fill="url(#ia-wing)" stroke="#5ee6ff" stroke-opacity=".5"/>
      <path d="M46 -6 L206 -40 L200 -12 L46 12Z" fill="url(#ia-wing)" stroke="#5ee6ff" stroke-opacity=".5"/>
      <path d="M-86 -14 L-84 9 M-126 -23 L-124 3 M-166 -31 L-163 -4 M86 -14 L84 9 M126 -23 L124 3 M166 -31 L163 -4 M-46 2 L-203 -26 M46 2 L203 -26" stroke="#5ee6ff" stroke-opacity=".3"/>
      <circle class="ia-nav" cx="-205" cy="-40" r="3" fill="#ff4d5e"/>
      <circle class="ia-nav" cx="205" cy="-40" r="3" fill="#4dffb0" style="animation-delay:.5s"/>
    </g>
    <!-- trup v perspektivě (příď míří od nás) -->
    <path d="M-58 50 L58 50 L30 -104 Q0 -126 -30 -104Z" fill="url(#ia-metal)" stroke="#6f6690" stroke-width="1.5"/>
    <path d="M-44 20 L44 20 M-36 -20 L36 -20 M-28 -60 L28 -60 M0 -118 V40" stroke="#d4af6a" stroke-opacity=".25"/>
    <!-- prstenec (přední polovina) -->
    <path d="M-120 -28 A120 30 0 0 0 120 -28" fill="none" stroke="#d4af6a" stroke-width="4"/>
    <circle cx="-120" cy="-28" r="5" fill="#d4af6a"/><circle cx="120" cy="-28" r="5" fill="#d4af6a"/>
    <!-- zadní stěna s motory -->
    <path d="M-62 34 L-30 18 H30 L62 34 L62 70 L30 88 H-30 L-62 70Z" fill="url(#ia-metal)" stroke="#8a7d62" stroke-width="1.5"/>
    <circle class="ia-halo" cx="0" cy="54" r="96" fill="url(#ia-halo)"/>
    ${[[-30, 62], [30, 62], [0, 36]].map(([x, y], i) => `
      <circle cx="${x}" cy="${y}" r="16" fill="#0c0a1c" stroke="#8a7d62" stroke-width="2"/>
      <circle class="ia-engine" style="animation-delay:${i * .12}s" cx="${x}" cy="${y}" r="13" fill="url(#ia-engine)"/>`).join("")}
    <text x="0" y="84" text-anchor="middle" font-family="GFS Didot, serif" font-size="9" letter-spacing="3" fill="#d4af6a">ΕΚΑΤΗ</text>
  </svg>`;

  function play(onDone) {
    const done = () => { if (onDone) onDone(); };
    if (window.matchMedia && matchMedia("(prefers-reduced-motion: reduce)").matches) return done();

    const el = document.createElement("div");
    el.className = "intro-anim";
    el.innerHTML = `<canvas></canvas>
      <div class="ia-ship">${SHIP}</div>
      <div class="ia-text ia-t1">Hluboký vesmír · rok plavby 214</div>
      <div class="ia-text ia-t2">Archa života nese poslední semena Země</div>
      <div class="ia-title"><span lang="grc">ΕΚΑΤΗ</span>HEKATÉ</div>
      <button class="ia-skip" type="button">Přeskočit ▸</button>
      <button class="ia-mute" type="button" title="Zvuk zapnout / vypnout"></button>
      <div class="ia-gate hidden">
        <div class="sigil">${HEKATE.sigil ? HEKATE.sigil() : ""}</div>
        <div class="ia-gate-greek" lang="grc">ΕΚΑΤΗ</div>
        <button class="btn btn-primary ia-start" type="button">▶ Spustit</button>
        <button class="link-btn ia-silent" type="button">spustit bez zvuku</button>
      </div>`;
    document.body.appendChild(el);

    const canvas = el.querySelector("canvas"), ctx = canvas.getContext("2d");
    const ship = el.querySelector(".ia-ship");
    let W, H, vx, vy, raf, finished = false;
    const resize = () => {
      const dpr = Math.min(2, window.devicePixelRatio || 1);
      W = innerWidth; H = innerHeight;
      canvas.width = W * dpr; canvas.height = H * dpr; ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      vx = W * .5; vy = H * .4;           // úběžník
    };
    resize(); addEventListener("resize", resize);

    // hvězdy v 3D: x, y v rozsahu -1..1, z = hloubka
    const stars = Array.from({ length: 520 }, () => newStar(Math.random()));
    function newStar(z) {
      const c = Math.random();
      return { x: (Math.random() * 2 - 1) * 1.6, y: (Math.random() * 2 - 1) * 1.2, z: .05 + z * .95,
               col: c < .12 ? "243,214,146" : c < .2 ? "185,168,255" : c < .26 ? "94,230,255" : "255,255,255" };
    }

    let t0 = 0, last = 0;
    function frame(now) {
      const t = (now - t0) / 1000, dt = Math.min(.05, (now - last) / 1000);
      last = now;
      const F = Math.min(W, H) * .9;

      // --- hvězdy: kamera pomalu letí za lodí ---
      ctx.fillStyle = "rgba(4,3,12,.5)";
      ctx.fillRect(0, 0, W, H);
      const speed = .05 + .22 * Math.min(1, t / 3);
      for (const s of stars) {
        const px = vx + s.x / s.z * F, py = vy + s.y / s.z * F;
        s.z -= speed * dt;
        if (s.z <= .05) { Object.assign(s, newStar(1)); continue; }
        const nx = vx + s.x / s.z * F, ny = vy + s.y / s.z * F;
        if (nx < -50 || nx > W + 50 || ny < -50 || ny > H + 50) { Object.assign(s, newStar(1)); continue; }
        const a = Math.min(1, (1 - s.z) * 1.4);
        ctx.strokeStyle = `rgba(${s.col},${a})`;
        ctx.lineWidth = Math.max(.6, (1 - s.z) * 2.4);
        ctx.beginPath(); ctx.moveTo(px, py); ctx.lineTo(nx, ny); ctx.stroke();
      }

      // --- loď: vzdaluje se (zrychluje) k úběžníku ---
      const k = Math.min(t, 4.6);
      const z = 1 + .12 * k + .18 * Math.pow(k, 2.6);       // hloubka: zpočátku pomalu, pak zrychlí
      const base = Math.min(W / 440, H / 300) * 1.3;
      const sc = base / z;
      const p = 1 - 1 / z;                                  // 0 → 1 cesta k úběžníku
      const sx = vx + (W * .5 - vx) * (1 - p), sy = vy + (H * .72 - vy) * (1 - p);
      const roll = Math.sin(t * 1.3) * 3 * (1 - p);
      ship.style.transform = `translate(${sx}px, ${sy}px) translate(-50%, -50%) scale(${sc}) rotate(${roll}deg)`;
      ship.style.opacity = t > 4.3 ? Math.max(0, 1 - (t - 4.3) / .5) : 1;

      // záblesk motorů, když loď zmizí v dálce
      if (t > 3.6) {
        const g = Math.max(0, Math.sin(Math.min(1, (t - 3.6) / 1.2) * Math.PI));
        const r = 10 + g * 40;
        const grad = ctx.createRadialGradient(sx, sy + 8 * sc, 0, sx, sy + 8 * sc, r);
        grad.addColorStop(0, `rgba(255,255,255,${g})`);
        grad.addColorStop(.3, `rgba(185,168,255,${g * .7})`);
        grad.addColorStop(1, "rgba(138,92,255,0)");
        ctx.fillStyle = grad; ctx.beginPath(); ctx.arc(sx, sy + 8 * sc, r, 0, Math.PI * 2); ctx.fill();
      }

      if (t >= DURATION) { tEnd = t; return finish(); }
      raf = requestAnimationFrame(frame);
    }
    /* ---------- zvuk: prohlížeč ho pustí až po kliknutí → případně úvodní obrazovka ---------- */
    const Snd = HEKATE.IntroSound;
    const muteBtn = el.querySelector(".ia-mute");
    let soundOn = !!(Snd && Snd.supported() && Snd.enabled());
    const showMute = () => { muteBtn.textContent = soundOn ? "🔊" : "🔇"; muteBtn.classList.toggle("off", !soundOn); };
    showMute();
    muteBtn.addEventListener("click", e => {
      e.stopPropagation();
      soundOn = !soundOn;
      Snd.setEnabled(soundOn);
      if (soundOn && !started) return;
      if (soundOn) Snd.unlock().then(ok => { if (ok) { Snd.mute(false); if (!soundStarted) { soundStarted = true; Snd.start(); } } });
      else Snd.mute(true);
      showMute();
    });

    let started = false, soundStarted = false;
    function run(withSound) {
      started = true;
      el.querySelector(".ia-gate").classList.add("hidden");
      el.classList.add("ia-run");
      if (withSound) { soundStarted = true; Snd.start(); }
      t0 = last = performance.now();
      raf = requestAnimationFrame(frame);
      // přeskočení – až chvíli po startu, aby klik/Enter na „Spustit“ animaci hned neukončil
      setTimeout(() => { if (finished) return; el.addEventListener("click", finish); addEventListener("keydown", finish); }, 300);
    }

    if (!soundOn) run(false);
    else Snd.unlock().then(ok => {
      if (ok) return run(true);
      const gate = el.querySelector(".ia-gate");
      gate.classList.remove("hidden");
      el.querySelector(".ia-start").focus();
      el.querySelector(".ia-start").addEventListener("click", e => {
        e.stopPropagation();
        Snd.unlock(600).then(ok2 => run(ok2));
      });
      el.querySelector(".ia-silent").addEventListener("click", e => {
        e.stopPropagation();
        soundOn = false; Snd.setEnabled(false); showMute();
        run(false);
      });
    });

    let tEnd = 0;
    function finish() {
      const t = tEnd;
      if (finished) return;
      finished = true;
      cancelAnimationFrame(raf);
      removeEventListener("resize", resize);
      removeEventListener("keydown", finish);
      if (Snd && soundStarted) Snd.stop(t >= DURATION ? 1.2 : .5);
      el.classList.add("ia-out");
      setTimeout(() => { el.remove(); done(); }, 700);
    }
  }

  return { play };
})();
