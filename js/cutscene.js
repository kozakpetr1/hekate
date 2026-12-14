/* =========================================================
   CUT SCÉNY — krátké „filmové“ přehrání opravy systému
   Průběh (≈ 6 s, přeskočitelné):
     1. stmívačka a širokoúhlé pruhy, kamera přiblížená na poruchu
     2. zelený skenovací pruh → systém přejde do opraveného stavu
     3. efekt scény (signál, proudění, světlo hvězdy, nárazy…)
     4. bublina kapitána (avatar hráče), pak odpověď Métis
   Ovládání: klik / mezerník / Enter = dopsat text, pak pokračovat;
   Esc = přeskočit. Kresby systémů bere ze SystemView.art().
   ========================================================= */
window.HEKATE = window.HEKATE || {};

HEKATE.Cutscene = (function () {
  const KEY = "hekate.cutscenes";            // "off" = po opravě nepřehrávat automaticky
  const D = HEKATE.CutsceneData;
  let ctx = null, el = null, run = null;

  const esc = s => String(s).replace(/[&<>"]/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]));
  const sfx = n => HEKATE.Sfx && HEKATE.Sfx.play(n);
  const reduced = () => window.matchMedia && matchMedia("(prefers-reduced-motion: reduce)").matches;
  const range = n => Array.from({ length: n }, (_, i) => i);

  /* ---------------- efekty scén (SVG v souřadnicích kresby) ---------------- */
  function rings(x, y, n = 3, cls = "cs-ring") {
    return range(n).map(i => `<circle class="${cls}" style="animation-delay:${(i * .35).toFixed(2)}s" cx="${x}" cy="${y}" r="16"/>`).join("");
  }
  function burst(x, y, n = 14, dist = 70, delay = 0) {
    return range(n).map(i => {
      const a = (i / n) * Math.PI * 2 + Math.random() * .4, d = dist * (.6 + Math.random() * .6);
      return `<circle class="cs-par" style="--dx:${(Math.cos(a) * d).toFixed(1)}px;--dy:${(Math.sin(a) * d).toFixed(1)}px;animation-delay:${(delay + Math.random() * .25).toFixed(2)}s" cx="${x}" cy="${y}" r="${(1.2 + Math.random() * 1.6).toFixed(1)}"/>`;
    }).join("");
  }
  const flash = (x, y, r = 60, delay = 0) => `<circle class="cs-flash" style="animation-delay:${delay}s" cx="${x}" cy="${y}" r="${r}"/>`;

  const FX = {
    surge: ([x, y]) => flash(x, y, 90) + rings(x, y, 3) + burst(x, y, 18, 110),

    beacon: () => `
      <linearGradient id="cs-beam" x1="0" x2="1"><stop offset="0" stop-color="#5ee6ff" stop-opacity=".55"/><stop offset="1" stop-color="#5ee6ff" stop-opacity="0"/></linearGradient>
      <path class="cs-beam" d="M268 104 L440 30 L440 190 L268 118 Z" fill="url(#cs-beam)"/>
      ${range(6).map(i => `<path class="cs-wave" style="animation-delay:${(i * .38).toFixed(2)}s" d="M282 70 Q312 110 282 150"/>`).join("")}
      ${flash(270, 110, 40)}${rings(200, 128, 2)}${burst(270, 110, 12, 60)}`,

    breeze: () => `
      ${range(22).map(i => `<circle class="cs-airp" style="animation-delay:${(i * .13).toFixed(2)}s" cx="${376 + (i % 3) * 4}" cy="${102 + (i * 7) % 44}" r="${1 + (i % 3) * .6}"/>`).join("")}
      ${range(10).map(i => `<circle class="cs-bub" style="animation-delay:${(i * .21).toFixed(2)}s" cx="${[42, 52, 62, 96, 106, 116][i % 6]}" cy="186" r="${1.4 + (i % 3) * .7}"/>`).join("")}
      ${flash(250, 122, 70)}${rings(250, 122, 3)}`,

    starlight: () => `
      <circle class="cs-sunflare" cx="404" cy="18" r="70" fill="url(#cs-sun)"/>
      ${[[96, 110], [180, 150], [300, 100], [360, 160], [130, 70], [280, 60]].map(([x, y], i) =>
        `<path class="cs-ray" style="animation-delay:${(.15 + i * .12).toFixed(2)}s" d="M400 22 L${x} ${y}"/>`).join("")}
      ${burst(210, 120, 10, 60, .5)}`,

    impact: () => {
      const hits = [[129, 29, 430, -20], [162, 120, 450, 110], [129, 211, 430, 250]];
      return hits.map(([x, y, sx, sy], i) => {
        const d = (.2 + i * .55).toFixed(2);
        return `<g class="cs-rock" style="--fx:${sx - x}px;--fy:${sy - y}px;animation-delay:${d}s">
            <g transform="translate(${x} ${y})"><path class="trail" d="M10 0 H46" transform="rotate(${Math.atan2(sy - y, sx - x) * 180 / Math.PI})"/>
            <path class="rock" d="M-6 -5 L3 -7 L8 -1 L5 6 L-4 7 L-8 1Z"/></g></g>
          ${flash(x, y, 26, +d + .7)}${burst(x, y, 9, 34, +d + .7)}`;
      }).join("") + `<path class="cs-shieldglow" d="M91.5 5.5 A135 135 0 0 1 91.5 234.5"/>`;
    }
  };
  /* ---------- další stavební prvky: SMIL pohyb po dráze, kreslení čar, záblesky ---------- */
  const C = { cyan: "#5ee6ff", ok: "#4dffb0", gold: "#f3d692", violet: "#b89aff", ice: "#cfefff", fire: "#ffb36b" };
  /** Kroužky rozbíhající se od bodu v dané barvě. */
  const ringsC = (x, y, n, color, d0 = 0, cls = "cs-ring") => range(n).map(i =>
    `<circle class="${cls}" style="stroke:${color};animation-delay:${(d0 + i * .3).toFixed(2)}s" cx="${x}" cy="${y}" r="14"/>`).join("");
  /** Body putující po dráze (SMIL animateMotion; spustí se až s efektem). */
  function dots(path, n, dur, { r = 2.4, color = C.cyan, d0 = 0, glyphs = null } = {}) {
    return `<g class="cs-dots">${range(n).map(i => {
      const d = (d0 + i * dur / n).toFixed(2);
      const anim = `<animateMotion path="${path}" dur="${dur}s" begin="indefinite" data-d="${d}" repeatCount="indefinite"/>
        <animate attributeName="opacity" values="0;1;1;0" keyTimes="0;.12;.85;1" dur="${dur}s" begin="indefinite" data-d="${d}" repeatCount="indefinite"/>`;
      return glyphs
        ? `<text class="cs-glyph" opacity="0" text-anchor="middle" style="fill:${color}">${glyphs[i % glyphs.length]}${anim}</text>`
        : `<circle class="cs-dot" r="${r}" opacity="0" style="fill:${color}">${anim}</circle>`;
    }).join("")}</g>`;
  }
  /** Čára, která se postupně „nakreslí“. */
  const drawLine = (d, color, w = 2.5, delay = 0, dur = 1.2) =>
    `<path class="cs-draw" pathLength="1" style="stroke:${color};stroke-width:${w};--del:${delay}s;--dur:${dur}s" d="${d}"/>`;
  /** Krátké rozsvícení obdélníku (obrazovka, šuplík, karta). */
  const glowRect = (x, y, w, h, color, delay = 0, rx = 4) =>
    `<rect class="cs-rflash" style="fill:${color};animation-delay:${delay}s" x="${x}" y="${y}" width="${w}" height="${h}" rx="${rx}"/>`;
  const pop = (x, y, r, color, delay = 0) =>
    `<circle class="cs-pop" style="fill:${color};animation-delay:${delay.toFixed ? delay.toFixed(2) : delay}s" cx="${x}" cy="${y}" r="${r}"/>`;

  Object.assign(FX, {
    /* 03 Aisthésis – radar zachytí ozvy, senzory blikají, data tečou na obrazovku */
    radar: () => ringsC(110, 116, 4, C.ok) + [[146, 84], [80, 150], [60, 96], [150, 150]].map(([x, y], i) => pop(x, y, 6, C.ok, .4 + i * .35)).join("")
      + [250, 278, 306].map((x, i) => pop(x, 70, 9, C.cyan, .2 + i * .18)).join("")
      + dots("M278 100 V166", 6, 1.1, { color: C.cyan }) + glowRect(214, 168, 198, 50, C.ok, 1.1),

    /* 04 Metron – energie proteče rozvody ke všem spotřebičům, baterie se nabije */
    power: () => dots("M0 120 H120", 5, .9, { r: 3 })
      + ["M210 92 H250 Q262 92 262 80 V46 H316", "M210 120 H316", "M210 148 H250 Q262 148 262 160 V194 H316"].map((p, i) => dots(p, 5, 1.1, { r: 2.6, d0: .3 + i * .1 })).join("")
      + [[392, 39], [392, 113], [392, 187]].map(([x, y], i) => pop(x, y, 8, C.ok, .9 + i * .2)).join("")
      + glowRect(136, 200, 58, 14, C.ok, 1.3, 2) + ringsC(165, 120, 2, C.cyan, .1),

    /* 05 Logos – písmena se z datových jednotek seřadí na obrazovku */
    decode: () => range(7).map(i => pop(108, 45 + i * 26, 5, C.ok, i * .12)).join("")
      + dots("M118 60 Q190 10 250 70", 10, 1.4, { color: C.gold, glyphs: ["Α", "Ω", "Λ", "0", "1", "Σ", "E", "L", "P", "I", "S"] })
      + dots("M118 170 Q200 190 260 100", 8, 1.6, { color: C.cyan, glyphs: ["Δ", "1", "Φ", "0", "Ξ", "Z", "M", "Ě"], d0: .4 })
      + glowRect(180, 30, 230, 96, C.ok, 1.2),

    /* 06 Thermos – studená vlna přejede radiátory, rtuť klesne, vystoupá pára */
    cool: () => `<rect class="cs-coolwave" x="24" y="46" width="190" height="40"/>`
      + `<rect class="cs-merc" x="261" y="36" width="8" height="160" rx="4"><animate attributeName="y" from="36" to="112" dur="1.4s" begin="indefinite" data-d="0" fill="freeze"/>
          <animate attributeName="height" from="160" to="84" dur="1.4s" begin="indefinite" data-d="0" fill="freeze"/></rect>`
      + range(8).map(i => `<path class="cs-steam" style="animation-delay:${(.3 + i * .12).toFixed(2)}s" d="M${40 + i * 22} 44 q-5 -7 0 -12 t0 -12"/>`).join("")
      + pop(338, 108, 9, C.ok, 1.2),

    /* 07 Kleis – závory jedna po druhé zapadnou, zámek se zamkne */
    lock: () => range(8).map(i => {
        const a = i * 45 * Math.PI / 180;
        return pop((150 + 87 * Math.sin(a)).toFixed(1), (120 - 87 * Math.cos(a)).toFixed(1), 10, C.gold, .15 + i * .14);
      }).join("") + ringsC(150, 120, 2, C.gold, 1.3) + glowRect(306, 52, 92, 26, C.ok, 1.4, 3) + pop(150, 118, 14, C.cyan, 1.3),

    /* 08 Kryptá – mráz proteče potrubím, komory zamrznou, padá jinovatka */
    freeze: () => dots("M10 28 H410", 12, 1.6, { color: C.ice, r: 2 })
      + range(4).map(i => glowRect(32 + i * 98, 52, 60, 122, C.ice, .3 + i * .18, 28)).join("")
      + `<g class="cs-dots">${range(18).map(i => `<text class="cs-flake" style="animation-delay:${(i * .12).toFixed(2)}s" x="${30 + (i * 23) % 370}" y="40" opacity="0">✶</text>`).join("")}</g>`
      + ringsC(160, 110, 1, C.ice, .6) + ringsC(356, 110, 1, C.ice, .8),

    /* 10 Hydór – chladivo krouží okruhem, čerpadlo se roztočí, v nádrži bublá */
    coolant: () => dots("M70 50 H330 Q360 50 360 80 V160 Q360 190 330 190 H70 Q40 190 40 160 V80 Q40 50 70 50Z", 18, 3.2, { r: 3, color: C.cyan })
      + ringsC(40, 120, 3, C.cyan) + range(8).map(i => `<circle class="cs-bub" style="animation-delay:${(i * .25).toFixed(2)}s" cx="${170 + (i * 13) % 76}" cy="146" r="${1.6 + (i % 3) * .6}"/>`).join("")
      + pop(310, 120, 10, C.ok, 1),

    /* 11 Astron – kurz se vykreslí, zaměřovač zacvakne na cíl, hvězdy se rozzáří */
    course: () => drawLine("M130 120 L340 52", C.ok, 3, .2, 1)
      + dots("M130 120 L340 52", 3, 1.3, { color: "#fff", r: 2.4, d0: 1 })
      + `<circle class="cs-lock" cx="340" cy="52" r="12"/>`
      + [[96, 84], [118, 100], [112, 132], [146, 146], [168, 118]].map(([x, y], i) => pop(x, y, 6, C.gold, .1 + i * .12)).join("")
      + glowRect(254, 150, 158, 54, C.ok, 1.3),

    /* 12 Mnémé – světlo proběhne šroubovicí DNA, poškozené šuplíky se srovnají */
    helix: () => {
      const pts = ph => range(41).map(i => `${i ? "L" : "M"}${(80 + 30 * Math.sin(i * .3 + ph)).toFixed(1)} ${(16 + i * 5.2).toFixed(1)}`).join(" ");
      return dots(pts(0), 6, 2, { color: C.ok, r: 3 }) + dots(pts(Math.PI), 6, 2, { color: C.cyan, r: 3, d0: .15 })
        + [[254, 40], [328, 80], [254, 160]].map(([x, y], i) => glowRect(x, y, 68, 32, C.ok, .8 + i * .25, 3)).join("")
        + ringsC(288, 118, 2, C.gold, 1.4);
    },

    /* 14 Ergatés – oko se rozsvítí, rotory se roztočí, z paluby se zvedne prach */
    wake: () => pop(210, 110, 16, C.cyan, .1) + ringsC(210, 110, 2, C.cyan, .2)
      + [126, 294].map((x, i) => `<ellipse class="cs-rotor" style="animation-delay:${.4 + i * .1}s" cx="${x}" cy="74" rx="34" ry="5"/>`).join("")
      + range(16).map(i => {
          const dx = (i - 8) * 14, dy = -20 - Math.random() * 30;
          return `<circle class="cs-par" style="fill:#9a94b8;--dx:${dx}px;--dy:${dy.toFixed(0)}px;animation-delay:${(.6 + Math.random() * .3).toFixed(2)}s" cx="210" cy="212" r="${(1 + Math.random() * 2).toFixed(1)}"/>`;
        }).join(""),

    /* 15 Techné – tisková hlava vrství výrobek, vrstva po vrstvě */
    print: () => range(7).map(i => `<rect class="cs-layer" style="animation-delay:${(.2 + i * .22).toFixed(2)}s" x="${120 + Math.abs(3 - i) * 4}" y="${180 - i * 8}" width="${80 - Math.abs(3 - i) * 8}" height="7" rx="1"/>`).join("")
      + range(7).map(i => pop(160, 176 - i * 8, 5, C.fire, .2 + i * .22)).join("")
      + pop(160, 150, 40, C.ok, 1.9) + glowRect(326, 120, 74, 60, C.ok, 1.5),

    /* 16 Pyr – jádro se zažehne, magnetické prstence se rozzáří a oheň se zklidní */
    ignite: () => `<circle class="cs-core" cx="170" cy="120" r="56"/>` + ringsC(170, 120, 4, C.violet)
      + [80, 160].map((y, i) => drawLine(`M70 ${y} A100 16 0 0 0 270 ${y} A100 16 0 0 0 70 ${y}`, C.violet, 3, .3 + i * .2, 1.1)).join("")
      + burst(170, 120, 16, 90, .1),

    /* 17 Moirai – vlákna osudu se natáhnou od rodiče k potomkům */
    threads: () => [70, 210, 350].map((x, i) => drawLine(`M210 64 C210 110 ${x} 100 ${x} 150`, C.gold, 3, .1 + i * .2, 1)).join("")
      + [70, 210, 350].map((x, i) => glowRect(x - 56, 150, 112, 62, C.gold, 1 + i * .2, 8)).join("")
      + ringsC(210, 39, 2, C.gold),

    /* 18 Nomos – moduly zapadnou do sběrnice, protokol se uzamkne */
    protocol: () => dots("M20 196 H400", 10, 1.4, { color: C.cyan })
      + [[45, 40], [135, 60], [225, 60]].map(([x, y], i) => glowRect(x, y, 70, 104, C.ok, .2 + i * .3, 5)).join("")
      + [80, 170, 260].map((x, i) => pop(x, i ? 140 : 120, 7, C.ok, .3 + i * .3)).join("")
      + glowRect(315, 40, 70, 104, C.violet, 1.3, 5),

    /* 19 Chimaira – tři různé senzory pošlou data do jednoho rozhraní */
    unify: () => [["M60 50 L165 93.4", C.gold], ["M60 190 L165 146.6", C.fire], ["M360 120 L255 120", C.cyan]].map(([p, c], i) => dots(p, 4, .9, { color: c, r: 3, d0: i * .15 })).join("")
      + ringsC(210, 120, 3, C.ok, .6) + pop(210, 120, 30, C.ok, 1.1),

    /* 20 Kybernétés – kormidlo se roztočí, jádro rozešle řízení do celé lodi */
    helm: () => `<circle class="cs-helmglow" cx="120" cy="120" r="84"/>` + dots("M148 120 H232", 5, .7, { r: 3 })
      + `<rect class="cs-scrsweep" x="232" y="24" width="182" height="20"/>` + ringsC(120, 120, 4, C.gold, .2) + burst(120, 120, 18, 130, .1),

    /* 21 Trioditis – trysky zažehnou a loď zamíří k Údolí Lété */
    launch: () => [60, 120, 180].map((y, i) => `<ellipse class="cs-thrust" style="animation-delay:${(.1 + i * .12).toFixed(2)}s" cx="40" cy="${y}" rx="90" ry="22"/>`).join("")
      + drawLine("M250 120 Q320 90 360 154", C.ok, 2.5, .8, 1.2) + dots("M250 120 Q320 90 360 154", 2, 1.5, { color: "#fff", r: 2.6, d0: 1.6 })
      + ringsC(360, 154, 3, C.ok, 1.4)
  });

  /* zvuky efektů: [čas od startu efektu v s, zvuk] */
  const FX_SOUNDS = {
    beacon: [[.3, "ping"]], breeze: [[.1, "whoosh"]], starlight: [[.1, "whoosh"]], impact: [[.9, "hit"], [1.45, "hit"], [2, "hit"]],
    radar: [[.1, "ping"]], power: [[.1, "zap"]], decode: [[.1, "data"]], cool: [[.1, "hiss"]], lock: [[.15, "clank"], [.71, "clank"], [1.27, "clank"]],
    freeze: [[.1, "hiss"]], coolant: [[.1, "zap"]], course: [[1.2, "lockon"]], helix: [[.1, "data"]], wake: [[.2, "zap"], [.4, "whoosh"]],
    print: [[.2, "data"]], ignite: [[0, "ignite"]], threads: [[.1, "whoosh"]], protocol: [[.2, "clank"], [.5, "clank"], [.8, "clank"]],
    unify: [[.1, "zap"]], helm: [[.1, "whoosh"]], launch: [[0, "ignite"]]
  };

  /* ---------------- rozhraní ---------------- */
  function mount() {
    el = document.createElement("div");
    el.className = "cutscene hidden";
    el.setAttribute("role", "dialog");
    el.setAttribute("aria-modal", "true");
    el.innerHTML = `
      <div class="cs-bars"><i></i><i></i></div>
      <div class="cs-hud">
        <div class="cs-greek"></div>
        <div class="cs-id"></div>
        <div class="cs-status"></div>
      </div>
      <div class="cs-stage"><div class="cs-cam"><svg class="sv cs-art" viewBox="0 0 420 240" xmlns="http://www.w3.org/2000/svg"></svg></div><div class="cs-sweep"></div></div>
      <div class="cs-talk">
        <div class="cs-line cs-captain"><div class="cs-av"></div><div class="cs-bubble"><b class="cs-who"></b><span class="cs-text"></span></div></div>
        <div class="cs-line cs-metis"><div class="cs-bubble"><b class="cs-who">Métis</b><span class="cs-text"></span></div><div class="cs-av"></div></div>
      </div>
      <div class="cs-foot">
        <label class="cs-auto"><input type="checkbox"> přehrávat scénu po každé opravě</label>
        <span class="cs-hint">klik / mezerník – pokračovat · Esc – přeskočit</span>
        <button type="button" class="btn btn-primary cs-next">Pokračovat ▸</button>
      </div>`;
    document.body.appendChild(el);
    el.addEventListener("click", e => {
      if (e.target.closest(".cs-auto")) return;
      if (e.target.closest(".cs-next")) return finish();
      advance();
    });
    const cb = el.querySelector(".cs-auto input");
    cb.addEventListener("change", () => localStorage.setItem(KEY, cb.checked ? "on" : "off"));
    document.addEventListener("keydown", e => {
      if (!run) return;
      if (e.key !== "Escape" && e.key !== " " && e.key !== "Enter") return;
      e.preventDefault(); e.stopImmediatePropagation();      // ať Esc nezavře i deník pod scénou
      if (e.key === "Escape") finish(); else advance();
    }, true);
  }

  const $ = s => el.querySelector(s);
  function later(ms, fn) { const t = setTimeout(fn, ms); run.timers.push(t); }

  /** Postupné vypsání textu do bubliny. */
  function type(node, text, done) {
    node.textContent = "";
    node.parentElement.parentElement.classList.add("show");
    if (reduced()) { node.textContent = text; return done && later(400, done); }
    let i = 0;
    const tick = () => {
      if (!run) return;
      i += 1;
      node.textContent = text.slice(0, i);
      if (i % 2) sfx("tick");
      if (i < text.length) later(28, tick);
      else { run.typing = null; done && later(500, done); }
    };
    run.typing = { node, text, done };
    later(28, tick);
  }

  /** Klik / mezerník: dopsat rozepsané bubliny, jinak ukončit. */
  function advance() {
    if (!run) return;
    if (run.phase < 3) { jumpToEnd(); return; }
    finish();
  }
  function jumpToEnd() {
    run.timers.forEach(clearTimeout); run.timers = [];
    repairNow(true);
    const d = run.d;
    const cap = $(".cs-captain .cs-text"), met = $(".cs-metis .cs-text");
    cap.textContent = d.say; $(".cs-captain").classList.add("show");
    if (d.metis) { met.textContent = d.metis; $(".cs-metis").classList.add("show"); }
    run.typing = null;
    ready();
  }
  function ready() { run.phase = 3; el.classList.add("cs-ready"); }

  function repairNow(silent) {
    if (run.repaired) return;
    run.repaired = true;
    const svg = $(".cs-art");
    svg.classList.remove("is-broken");
    svg.classList.add("is-fixed", "repairing");
    $(".cs-stage").classList.add("go");
    svg.querySelectorAll(".cs-fx [data-d]").forEach(a => { try { a.beginElementAt(+a.dataset.d); } catch (e) { /* SMIL nedostupný */ } });
    $(".cs-status").textContent = "✓ SYSTÉM OBNOVEN";
    $(".cs-status").classList.add("ok");
    if (!silent) sfx("repair");
  }

  /* ---------------- veřejné API ---------------- */
  function init(c) { ctx = c; mount(); }
  const autoplay = () => localStorage.getItem(KEY) !== "off";
  const has = id => !!(D && D[id] && HEKATE.SystemView && HEKATE.SystemView.art);

  /** Přehraje scénu systému id. onDone se zavolá po zavření (i při přeskočení). */
  function play(id, onDone) {
    if (!has(id) || run) { onDone && onDone(); return; }
    const meta = HEKATE.roadmap[id - 1], d = D[id], art = HEKATE.SystemView.art(meta);
    if (!art) { onDone && onDone(); return; }
    run = { id, d, onDone, timers: [], phase: 0, repaired: false, typing: null };

    // scéna
    const [fx, fy] = d.focus || [210, 120];
    $(".cs-art").setAttribute("class", "sv cs-art is-broken");
    $(".cs-art").innerHTML = art.inner + `<g class="cs-fx">${(FX[d.fx] || FX.surge)([fx, fy])}</g>`;
    const cam = $(".cs-cam");
    cam.style.transformOrigin = `${(fx / 420 * 100).toFixed(1)}% ${(fy / 240 * 100).toFixed(1)}%`;
    $(".cs-stage").classList.remove("go");
    $(".cs-sweep").classList.remove("go");
    $(".cs-greek").textContent = meta.caps;
    $(".cs-id").textContent = `Systém ${String(id).padStart(2, "0")} · ${meta.name} — ${meta.role}`;
    $(".cs-status").textContent = "⚠ PORUCHA · " + art.bad[0];
    $(".cs-status").classList.remove("ok");

    // řeč
    const p = ctx.profile() || {};
    $(".cs-captain .cs-av").innerHTML = HEKATE.Avatars ? HEKATE.Avatars.svg(p.avatar) : "";
    $(".cs-captain .cs-who").textContent = `Kapitán ${p.name || ""}`.trim();
    $(".cs-metis .cs-av").innerHTML = ctx.metisFace ? `<img src="${ctx.metisFace()}" alt="">` : "";
    el.querySelectorAll(".cs-line").forEach(l => l.classList.remove("show"));
    el.querySelectorAll(".cs-text").forEach(t => t.textContent = "");
    $(".cs-auto input").checked = autoplay();

    el.classList.remove("hidden", "cs-out", "cs-ready", "cs-play");
    void el.offsetWidth;                         // restart animací
    el.classList.add("cs-play");
    sfx("scene");

    if (reduced()) { jumpToEnd(); return; }
    // časová osa
    later(1200, () => { run.phase = 1; $(".cs-sweep").classList.add("go"); });
    later(1650, () => {
      repairNow();
      (FX_SOUNDS[d.fx] || []).forEach(([t, n]) => later(t * 1000, () => sfx(n)));
    });
    later(3000, () => {
      run.phase = 2;
      type($(".cs-captain .cs-text"), d.say, () => {
        if (!d.metis) return ready();
        sfx("metis");
        type($(".cs-metis .cs-text"), d.metis, ready);
      });
    });
  }

  function finish() {
    if (!run) return;
    const done = run.onDone;
    run.timers.forEach(clearTimeout);
    run = null;
    el.classList.add("cs-out");
    $(".cs-sweep").classList.remove("go");
    setTimeout(() => { el.classList.add("hidden"); el.classList.remove("cs-out", "cs-play", "cs-ready"); done && done(); }, 450);
  }

  return { init, play, has, autoplay, isPlaying: () => !!run, skip: finish };
})();
