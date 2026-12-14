/* =========================================================
   Pohledy na jednotlivé systémy lodi (SVG, 600 × 240)
   Každý systém má vlastní kresbu. Stav „porucha“ / „opraveno“
   přepíná jen CSS třída (.is-broken / .is-fixed):
     .dmg  – vidět jen při poruše (jiskry, praskliny, varování)
     .okv  – vidět jen po opravě (signál, proudění, plameny)
     .en   – energetické prvky: červeně blikají / svítí azurově
     .spin – rotující části: při poruše se zadrhávají
   ========================================================= */
window.HEKATE = window.HEKATE || {};

HEKATE.SystemView = (function () {
  const OX = 172;                 // kresba začíná vpravo od levého sloupce s popisem
  let root = null, current = null;

  /* ---------------- pomocné kreslicí funkce ---------------- */
  const pivot = (x, y, cls, inner, style = "") =>
    `<g transform="translate(${x} ${y})"><g class="${cls}"${style ? ` style="${style}"` : ""}>${inner}</g></g>`;
  const text = (x, y, t, cls = "sv-txt", anchor = "middle") =>
    `<text class="${cls}" x="${x}" y="${y}" text-anchor="${anchor}">${t}</text>`;
  /** Popisek s vodicí čarou: bod (x1,y1) → text u (x2,y2). */
  function call(x1, y1, x2, y2, t) {
    const end = x2 < x1;
    return `<g class="sv-call"><circle cx="${x1}" cy="${y1}" r="1.8"/><path d="M${x1} ${y1} L${x2} ${y2} h${end ? -8 : 8}"/>` +
      text(x2 + (end ? -11 : 11), y2 + 3, t, "sv-lbl", end ? "end" : "start") + `</g>`;
  }
  const spark = (x, y, d = 0, s = 1) =>
    pivot(x, y, "dmg", `<path class="spark" style="animation-delay:${d}s" transform="scale(${s})" d="M0 -8 L1.6 -1.6 L8 0 L1.6 1.6 L0 8 L-1.6 1.6 L-8 0 L-1.6 -1.6Z"/>`);
  const crack = d => `<path class="dmg crack" d="${d}"/>`;
  const warn = (x, y) => pivot(x, y, "dmg warn", `<path d="M0 -10 L10 8 H-10Z"/><text y="6" text-anchor="middle">!</text>`);
  const smoke = (x, y, d = 0) => pivot(x, y, "dmg", `<circle class="smoke" r="7" style="animation-delay:${d}s"/><circle class="smoke" r="5" style="animation-delay:${d + 1.1}s"/>`);
  const lamp = (x, y, r = 3) => `<circle class="lamp" cx="${x}" cy="${y}" r="${r}"/>`;
  const rivets = (x, y, w, h) => [[x + 4, y + 4], [x + w - 4, y + 4], [x + 4, y + h - 4], [x + w - 4, y + h - 4]]
    .map(([a, b]) => `<circle class="rivet" cx="${a}" cy="${b}" r="1.3"/>`).join("");
  const plate = (x, y, w, h, r = 4) => `<rect class="m" x="${x}" y="${y}" width="${w}" height="${h}" rx="${r}"/>${rivets(x, y, w, h)}`;
  /** Obrazovka: řádky při poruše (bad) a po opravě (good). */
  function screen(x, y, w, h, bad, good) {
    const rows = (arr, cls) => `<g class="${cls}">${arr.map((t, i) => text(x + 8, y + 15 + i * 11, t, "sv-scr", "start")).join("")}</g>`;
    return `<rect class="scr" x="${x}" y="${y}" width="${w}" height="${h}" rx="4"/>
      <rect class="scr-line" x="${x + 2}" y="${y + 2}" width="${w - 4}" height="2"/>
      ${rows(bad, "dmg sv-bad")}${rows(good, "okv sv-good")}`;
  }
  /** Ručkový měřák: úhly ručky -120 … 120 (0 = nahoru). */
  function gauge(x, y, r, badA, goodA, label) {
    const arc = (a1, a2, rr) => {
      const p = a => [x + rr * Math.sin(a * Math.PI / 180), y - rr * Math.cos(a * Math.PI / 180)];
      const [x1, y1] = p(a1), [x2, y2] = p(a2);
      return `M${x1.toFixed(1)} ${y1.toFixed(1)} A${rr} ${rr} 0 ${a2 - a1 > 180 ? 1 : 0} 1 ${x2.toFixed(1)} ${y2.toFixed(1)}`;
    };
    const ticks = Array.from({ length: 9 }, (_, i) => -120 + i * 30)
      .map(a => `<line class="tick" x1="${x}" y1="${y - r + 3}" x2="${x}" y2="${y - r + 8}" transform="rotate(${a} ${x} ${y})"/>`).join("");
    return `<circle class="m" cx="${x}" cy="${y}" r="${r + 4}"/><circle class="scr" cx="${x}" cy="${y}" r="${r}"/>
      <path class="zone-ok" d="${arc(-60, 60, r - 4)}"/><path class="zone-bad" d="${arc(75, 120, r - 4)}"/><path class="zone-bad" d="${arc(-120, -75, r - 4)}"/>
      ${ticks}
      <line class="needle dmg" x1="${x}" y1="${y}" x2="${x}" y2="${y - r + 6}" transform="rotate(${badA} ${x} ${y})"/>
      <line class="needle okv" x1="${x}" y1="${y}" x2="${x}" y2="${y - r + 6}" transform="rotate(${goodA} ${x} ${y})"/>
      <circle class="m" cx="${x}" cy="${y}" r="3"/>${text(x, y + r * 0.55, label, "sv-tiny")}`;
  }
  /** Potrubí: tlustá kovová trubka + proudící energie / kapalina. */
  const pipe = (d, w = 8) => `<path class="pipe" style="stroke-width:${w}" d="${d}"/><path class="flow en-s" d="${d}"/>`;
  const range = n => Array.from({ length: n }, (_, i) => i);

  /* ---------------- kresby systémů (souřadnice 0–420 × 0–240) ---------------- */
  const V = {};

  V.faros = {
    bad: ["signál 0 %", "vysílač mlčí"], good: ["signál 100 %", "spojení se Zemí"],
    draw: () => `
      <path class="m" d="M150 228 L172 150 H228 L250 228 Z"/>
      <path class="ln" d="M158 226 L222 156 M242 226 L178 156 M163 204 H237 M168 180 H232"/>
      <rect class="m" x="164" y="140" width="72" height="14" rx="3"/>
      ${pivot(200, 128, "dish", `
        <path class="ln" d="M6 -70 L58 -18 L6 46"/>
        <path class="m" d="M-2 -74 Q-64 -10 -2 54 L10 48 Q-42 -10 10 -68 Z"/>
        <path class="ln" d="M-16 -50 Q-40 -10 -16 32"/>
        <rect class="m" x="54" y="-24" width="14" height="12" rx="2"/>
        <circle class="en-f" cx="70" cy="-18" r="3.4"/>`)}
      <circle class="m" cx="200" cy="128" r="14"/><circle class="d" cx="200" cy="128" r="6"/>
      <g class="okv">${[0, 1, 2].map(i => `<path class="wave" style="animation-delay:${i * .5}s" d="M${286 + i * 26} ${80 - i * 16} Q${304 + i * 34} 110 ${286 + i * 26} ${140 + i * 16}"/>`).join("")}</g>
      <path class="dmg crack" d="M284 110 l7 -9 l6 15 l7 -13 l6 11 l6 -6"/>
      ${spark(270, 106, 0)}${spark(214, 122, .7, .8)}${smoke(262, 92, .3)}
      ${call(160, 70, 92, 40, "parabolická anténa")}${call(270, 112, 332, 36, "vysílač")}${call(188, 132, 92, 150, "rotátor")}
      ${screen(300, 172, 112, 46, ["TX → ZEMĚ: ---", "CHYBA: kód"], ["TX → ZEMĚ: OK", "vysílám…"])}`
  };

  V.pneuma = {
    bad: ["kyslík 15 %", "ventilátor stojí"], good: ["kyslík 98 %", "vzduch proudí"],
    draw: () => `
      ${[30, 84].map(x => `<rect class="m" x="${x}" y="50" width="44" height="150" rx="22"/>
        <rect class="dmg lvl-bad" x="${x + 8}" y="166" width="28" height="22" rx="8"/>
        <rect class="okv lvl-ok" x="${x + 8}" y="66" width="28" height="122" rx="10"/>
        ${text(x + 22, 44, "O₂", "sv-lbl")}`).join("")}
      ${pipe("M74 90 H120 Q140 90 140 110 V120 H196")}${pipe("M128 160 H196", 6)}
      <circle class="m" cx="250" cy="122" r="58"/><circle class="d" cx="250" cy="122" r="48"/>
      ${pivot(250, 122, "spin", range(6).map(i => `<path class="blade" transform="rotate(${i * 60})" d="M0 -6 Q18 -40 6 -44 Q-4 -30 -6 -6Z"/>`).join("") + `<circle class="m" r="8"/>`)}
      ${range(12).map(i => `<line class="ln" x1="250" y1="66" x2="250" y2="72" transform="rotate(${i * 30} 250 122)"/>`).join("")}
      ${pipe("M308 122 H352")}
      <rect class="m" x="352" y="96" width="22" height="52" rx="3"/>
      ${range(4).map(i => `<line class="ln" x1="356" y1="${104 + i * 11}" x2="370" y2="${104 + i * 11}"/>`).join("")}
      <g class="okv">${range(3).map(i => `<path class="air" style="animation-delay:${i * .6}s" d="M382 ${106 + i * 14} q8 -4 16 0 t16 0"/>`).join("")}</g>
      ${gauge(380, 46, 22, 105, -10, "O₂")}
      ${spark(214, 84, 0)}${spark(292, 150, .9, .8)}${crack("M120 86 l6 8 l-4 6 l7 6")}${warn(150, 196)}
      ${call(52, 120, 8, 226, "kyslíkové nádrže")}${call(250, 180, 236, 228, "recyklátor vzduchu")}${call(363, 148, 338, 200, "výdech")}`
  };

  V.aisthesis = {
    bad: ["data nečitelná", "typy se pletou"], good: ["data v pořádku", "všechny senzory měří"],
    draw: () => `
      <circle class="m" cx="110" cy="116" r="86"/><circle class="scr" cx="110" cy="116" r="76"/>
      ${[25, 50].map(r => `<circle class="ln" cx="110" cy="116" r="${r}"/>`).join("")}
      <path class="ln" d="M34 116 H186 M110 40 V192"/>
      ${pivot(110, 116, "spin sweep", `<path class="en-f sweep-cone" d="M0 0 L0 -76 A76 76 0 0 1 54 -54 Z"/>`)}
      <circle class="okv blip" cx="146" cy="84" r="3.5"/><circle class="okv blip" style="animation-delay:1s" cx="80" cy="150" r="3"/>
      <circle class="dmg blip-bad" cx="140" cy="140" r="4"/><circle class="dmg blip-bad" style="animation-delay:.4s" cx="74" cy="78" r="3"/>
      <rect class="m" x="270" y="100" width="16" height="60"/>
      <path class="m" d="M240 40 H316 Q330 40 330 54 V86 Q330 100 316 100 H240 Q226 100 226 86 V54 Q226 40 240 40Z"/>
      ${[250, 278, 306].map((x, i) => `<circle class="d" cx="${x}" cy="70" r="11"/><circle class="en-f lens" style="animation-delay:${i * .3}s" cx="${x}" cy="70" r="5"/>`).join("")}
      ${spark(304, 52, .2)}${spark(236, 96, 1, .7)}
      ${screen(214, 168, 198, 50, ['teplota = "21" + "5"', '→ "215" °C ???'], ["teplota = 21 + 5", "→ 26 °C ✓"])}
      ${call(150, 60, 200, 22, "radar")}${call(290, 40, 312, 14, "senzorová hlava")}`
  };

  V.metron = {
    bad: ["baterie 0 %", "rozdělení nesedí"], good: ["baterie nabitá", "energie rozdělena"],
    draw: () => `
      ${pipe("M0 120 H120", 10)}${text(40, 108, "z reaktoru", "sv-lbl")}
      ${plate(120, 70, 90, 100, 6)}
      ${range(3).map(i => `<rect class="d" x="134" y="${84 + i * 26}" width="34" height="16" rx="2"/>${lamp(186, 92 + i * 26, 4)}`).join("")}
      ${pipe("M210 92 H250 Q262 92 262 80 V46 H316")}${pipe("M210 120 H316")}${pipe("M210 148 H250 Q262 148 262 160 V194 H316")}
      ${[[30, "motor"], [104, "podpora"], [178, "komory"]].map(([y, t]) => `${plate(316, y, 84, 32)}${text(358, y + 20, t, "sv-txt")}${lamp(392, y + 9, 2.6)}`).join("")}
      ${plate(124, 190, 82, 34)}<rect class="d" x="134" y="198" width="62" height="18" rx="2"/>
      <rect class="dmg lvl-bad" x="136" y="200" width="6" height="14"/><rect class="okv lvl-ok" x="136" y="200" width="58" height="14"/>
      <path class="ln" d="M165 170 V190"/>
      ${spark(214, 140, 0)}${spark(262, 172, .6, .8)}${crack("M286 192 l-6 6 l7 4 l-5 6")}${warn(230, 40)}
      ${call(165, 207, 90, 226, "baterie")}${call(130, 76, 80, 40, "rozvodný uzel")}`
  };

  V.logos = {
    bad: ["zprávy poškozené", "text je rozházený"], good: ["archiv čitelný", "128 zpráv"],
    draw: () => `
      ${plate(20, 24, 110, 200, 6)}
      ${range(7).map(i => `<rect class="d" x="32" y="${36 + i * 26}" width="86" height="18" rx="2"/>
        ${lamp(108, 45 + i * 26, 2.4)}<line class="ln" x1="40" y1="${45 + i * 26}" x2="90" y2="${45 + i * 26}"/>`).join("")}
      ${pipe("M130 80 H180", 5)}${pipe("M130 150 Q160 150 160 120 H180", 5)}
      ${screen(180, 30, 230, 96, ["Z▒PR#ÁVA ZE Z?MĚ", "▒ dor%zí ▒▒ 2▒4 ▒▒", "IndexError: index"], ["ZPRÁVA ZE ZEMĚ · rok 214", "„Hodně štěstí, Hekaté.“", "zpráva 1 z 128"])}
      <path class="m" d="M188 150 H396 Q408 150 408 162 V200 Q408 212 396 212 H188 Q176 212 176 200 V162 Q176 150 188 150Z"/>
      <circle class="m" cx="186" cy="181" r="12"/><circle class="m" cx="398" cy="181" r="12"/>
      ${range(4).map(i => `<line class="script-line" x1="206" y1="${164 + i * 11}" x2="${370 - (i % 2) * 40}" y2="${164 + i * 11}"/>`).join("")}
      ${crack("M290 150 l-6 14 l8 8 l-7 14 l5 10 l-4 16")}${spark(136, 78, .2, .8)}${warn(150, 196)}
      ${call(75, 30, 100, 10, "datové jednotky")}${call(330, 212, 300, 232, "svitek zpráv")}`
  };

  V.thermos = {
    bad: ["teplota 61 °C", "přehřívání"], good: ["teplota 21 °C", "v normě"],
    draw: () => `
      ${plate(24, 206, 190, 18)}
      ${range(8).map(i => `<rect class="fin" x="${34 + i * 22}" y="46" width="12" height="160" rx="2"/>`).join("")}
      <rect class="m" x="24" y="34" width="190" height="14" rx="3"/>
      <g class="dmg">${range(4).map(i => `<path class="heat" style="animation-delay:${i * .4}s" d="M${50 + i * 44} 30 q-6 -8 0 -14 t0 -14"/>`).join("")}</g>
      <rect class="m" x="252" y="20" width="26" height="170" rx="13"/><circle class="m" cx="265" cy="198" r="22"/>
      <rect class="d" x="259" y="30" width="12" height="160" rx="6"/><circle class="d" cx="265" cy="198" r="15"/>
      <rect class="dmg merc-bad" x="261" y="36" width="8" height="160" rx="4"/><circle class="dmg merc-bad" cx="265" cy="198" r="12"/>
      <rect class="okv merc-ok" x="261" y="112" width="8" height="84" rx="4"/><circle class="okv merc-ok" cx="265" cy="198" r="12"/>
      ${range(8).map(i => `<line class="tick" x1="280" y1="${40 + i * 20}" x2="286" y2="${40 + i * 20}"/>`).join("")}
      ${text(292, 43, "60°", "sv-tiny", "start")}${text(292, 123, "20°", "sv-tiny", "start")}
      ${plate(318, 50, 92, 120)}
      ${[["TOPIT", 82], ["OK", 112], ["CHLADIT", 142]].map(([t, y], i) => `<circle class="mode ${i === 1 ? "mode-ok" : "mode-off"}" cx="338" cy="${y - 4}" r="6"/>${text(352, y, t, "sv-txt", "start")}`).join("")}
      ${spark(120, 120, 0)}${spark(60, 170, .8, .7)}${warn(340, 34)}
      ${call(150, 100, 200, 10, "radiátory")}${call(252, 160, 214, 232, "teploměr")}`
  };

  V.kleis = {
    bad: ["zámky povolené", "přístup komukoli"], good: ["zamčeno", "přístup jen kapitán"],
    draw: () => `
      <circle class="m" cx="150" cy="120" r="104"/><circle class="d" cx="150" cy="120" r="92"/>
      ${range(8).map(i => `<g transform="rotate(${i * 45} 150 120)"><rect class="bolt" x="143" y="22" width="14" height="22" rx="2"/></g>`).join("")}
      <circle class="m" cx="150" cy="120" r="66"/>
      ${pivot(150, 120, "spin wheel", range(6).map(i => `<g transform="rotate(${i * 60})"><rect class="m" x="-3" y="-56" width="6" height="44"/><circle class="m" cy="-58" r="6"/></g>`).join("") + `<circle class="ln" r="48"/>`)}
      <circle class="m" cx="150" cy="120" r="18"/>
      <path class="key en-s" d="M150 108 a7 7 0 1 1 -0.1 0 M150 122 V136 M150 130 h6 M150 134 h4"/>
      ${plate(296, 40, 112, 160)}
      <rect class="scr" x="306" y="52" width="92" height="26" rx="3"/>
      ${text(352, 69, "PŘÍSTUP ?", "sv-scr dmg sv-bad")}${text(352, 69, "ZAMČENO ✓", "sv-scr okv sv-good")}
      ${range(12).map(i => `<rect class="d key-btn" x="${312 + (i % 3) * 28}" y="${88 + Math.floor(i / 3) * 24}" width="22" height="18" rx="3"/>`).join("")}
      ${lamp(318, 194, 4)}${lamp(386, 194, 4)}
      ${spark(214, 70, 0)}${spark(150, 32, .5, .8)}${warn(70, 210)}
      ${call(214, 186, 250, 230, "jistící závory")}${call(296, 120, 270, 14, "kódový zámek")}`
  };

  V.krypta = {
    bad: ["komory K2 a K4 se ohřívají", "−4 °C"], good: ["všechny komory", "−196 °C"],
    draw: () => `
      ${pipe("M10 28 H410", 7)}
      ${range(4).map(i => {
        const x = 22 + i * 98, bad = i % 2 === 1;
        return `${pipe(`M${x + 40} 28 V40`, 5)}
        <rect class="m" x="${x}" y="40" width="80" height="164" rx="36"/>
        <rect class="pod${bad ? " pod-bad" : ""}" x="${x + 10}" y="52" width="60" height="122" rx="28"/>
        <g class="${bad ? "life-bad" : "life"}"><circle cx="${x + 40}" cy="96" r="9"/><circle cx="${x + 32}" cy="120" r="6"/><circle cx="${x + 48}" cy="126" r="7"/><circle cx="${x + 40}" cy="146" r="5"/></g>
        ${text(x + 40, 196, "K" + (i + 1), "sv-lbl")}${lamp(x + 66, 188, 3)}
        ${bad ? warn(x + 40, 222) + spark(x + 70, 70, i * .4, .8) : ""}`;
      }).join("")}`
  };

  V.helios = {
    bad: ["výkon 31 %", "poškozené články"], good: ["výkon 100 %", "panely míří ke Slunci"],
    draw: () => {
      const wing = (x0, flip) => `<g transform="translate(${x0} 54) skewX(${flip ? 16 : -16})">
        <rect class="m" x="-4" y="-4" width="150" height="120" rx="3"/>
        ${range(18).map(i => {
          const c = i % 6, r = Math.floor(i / 6), bad = [2, 7, 9, 15].includes(i);
          return `<rect class="cell${bad ? " cell-bad" : ""}" style="animation-delay:${(c + r) * .12}s" x="${c * 24}" y="${r * 38}" width="22" height="36" rx="1"/>` +
            (bad ? crack(`M${c * 24 + 4} ${r * 38 + 4} l8 12 l-4 6 l10 12`) : "");
        }).join("")}</g>`;
      return `
      <radialGradient id="sv-sun"><stop offset="0" stop-color="#fff7d6"/><stop offset=".3" stop-color="#ffcf6a" stop-opacity=".8"/><stop offset="1" stop-color="#ff9a3c" stop-opacity="0"/></radialGradient>
      <circle cx="404" cy="18" r="46" fill="url(#sv-sun)"/>
      <g class="okv">${[0, 1, 2].map(i => `<path class="ray" style="animation-delay:${i * .5}s" d="M392 ${30 + i * 8} L${250 - i * 60} ${70 + i * 10}"/>`).join("")}</g>
      ${wing(22, false)}${wing(242, true)}
      <rect class="m" x="196" y="40" width="28" height="160" rx="4"/>
      ${pivot(210, 120, "spin slow", `<circle class="m" r="18"/><path class="ln" d="M-12 0 H12 M0 -12 V12"/>`)}
      ${spark(80, 80, 0)}${spark(330, 160, .6, .8)}${spark(140, 172, 1.1, .7)}
      ${call(210, 190, 230, 230, "otočný kloub")}${call(60, 180, 20, 230, "solární články")}`;
    }
  };

  V.hydor = {
    bad: ["únik chladiva", "tlak klesá"], good: ["okruh těsný", "tlak 2,4 bar"],
    draw: () => `
      <path class="pipe" style="stroke-width:12" d="M70 50 H330 Q360 50 360 80 V160 Q360 190 330 190 H70 Q40 190 40 160 V80 Q40 50 70 50Z"/>
      <path class="flow en-s" d="M70 50 H330 Q360 50 360 80 V160 Q360 190 330 190 H70 Q40 190 40 160 V80 Q40 50 70 50Z"/>
      <circle class="m" cx="40" cy="120" r="30"/><circle class="d" cx="40" cy="120" r="22"/>
      ${pivot(40, 120, "spin", range(5).map(i => `<path class="blade" transform="rotate(${i * 72})" d="M0 0 Q12 -6 16 -16 Q4 -14 0 0Z"/>`).join(""))}
      ${plate(340, 92, 50, 56)}${range(5).map(i => `<line class="ln" x1="${346 + i * 9}" y1="98" x2="${346 + i * 9}" y2="142"/>`).join("")}
      ${plate(150, 80, 110, 80, 8)}<rect class="d" x="160" y="90" width="90" height="60" rx="4"/>
      <path class="water dmg" d="M162 132 q11 -4 22 0 t22 0 t22 0 t20 0 V148 H162Z"/>
      <path class="water okv" d="M162 100 q11 -4 22 0 t22 0 t22 0 t20 0 V148 H162Z"/>
      ${pipe("M205 80 V50", 5)}${pipe("M205 160 V190", 5)}
      ${gauge(310, 120, 20, -100, 20, "bar")}
      ${crack("M230 184 l4 6 l-3 4 l5 6")}
      <g class="dmg">${range(3).map(i => `<path class="drop" style="animation-delay:${i * .5}s" d="M236 200 q-4 6 0 9 q4 -3 0 -9Z"/>`).join("")}<ellipse class="puddle" cx="236" cy="232" rx="18" ry="3"/></g>
      ${spark(40, 88, .3, .8)}${warn(110, 214)}
      ${call(28, 140, 8, 226, "čerpadlo")}${call(205, 140, 150, 228, "nádrž")}${call(372, 92, 342, 22, "výměník")}`
  };

  V.astron = {
    bad: ["kurz neznámý", "výpočet chybí"], good: ["kurz 047,3°", "cíl Kerberos-7"],
    draw: () => `
      <circle class="m" cx="130" cy="120" r="104"/><circle class="scr" cx="130" cy="120" r="94"/>
      ${range(72).map(i => `<line class="tick" x1="130" y1="${28 + (i % 6 ? 0 : -2)}" x2="130" y2="${34}" transform="rotate(${i * 5} 130 120)"/>`).join("")}
      ${pivot(130, 120, "spin slow", `<circle class="ln" r="66"/><circle class="ln" r="40"/>
        ${range(5).map(i => `<path class="rete" transform="rotate(${i * 72})" d="M0 -66 Q10 -50 0 -40 Q-10 -50 0 -66Z"/>`).join("")}`)}
      <path class="const" d="M96 84 L118 100 L112 132 L146 146 L168 118"/>
      ${[[96, 84], [118, 100], [112, 132], [146, 146], [168, 118]].map(([x, y]) => `<circle class="star" cx="${x}" cy="${y}" r="2.2"/>`).join("")}
      <path class="okv course" d="M130 120 L340 52"/>
      <g class="okv"><circle class="target" cx="340" cy="52" r="12"/><path class="target" d="M340 34 V44 M340 60 V70 M322 52 H332 M348 52 H358"/></g>
      ${pivot(330, 70, "dmg drift", `<circle class="target-bad" r="12"/><path class="target-bad" d="M0 -18 V-8 M0 8 V18 M-18 0 H-8 M8 0 H18"/>`)}
      <circle class="star big" cx="340" cy="52" r="3"/>
      ${screen(254, 150, 158, 54, ["KURZ: ???", "NameError: vzdálenost"], ["KURZ: 047,3°", "cíl: Kerberos-7"])}
      ${spark(214, 84, .4, .8)}
      ${call(60, 60, 20, 18, "astroláb")}${call(336, 62, 300, 112, "cílová hvězda")}`
  };

  V.mneme = {
    bad: ["katalog rozházený", "druhy nelze najít"], good: ["katalog v pořádku", "412 druhů"],
    draw: () => {
      const pts = (ph) => range(41).map(i => { const y = 16 + i * 5.2, x = 80 + 30 * Math.sin(i * .3 + ph); return `${i ? "L" : "M"}${x.toFixed(1)} ${y.toFixed(1)}`; }).join(" ");
      const rungs = range(14).map(i => {
        const k = i * 3 + 1, y = 16 + k * 5.2, a = 80 + 30 * Math.sin(k * .3), b = 80 + 30 * Math.sin(k * .3 + Math.PI);
        return `<line class="rung${[3, 4, 9].includes(i) ? " rung-bad" : ""}" x1="${a.toFixed(1)}" y1="${y}" x2="${b.toFixed(1)}" y2="${y}"/>`;
      }).join("");
      const names = ["včela", "dub", "losos", "pšenice", "vlk", "jabloň", "kapr", "len", "koza", "ječmen", "sova", "líska"];
      return `
      ${rungs}<path class="helix en-s" d="${pts(0)}"/><path class="helix en-s" d="${pts(Math.PI)}"/>
      ${plate(170, 30, 236, 176, 6)}
      ${names.map((n, i) => {
        const x = 180 + (i % 3) * 74, y = 40 + Math.floor(i / 3) * 40, bad = [1, 5, 10].includes(i);
        return `<g${bad ? ' class="drawer-bad"' : ""}><rect class="d" x="${x}" y="${y}" width="68" height="32" rx="3"/>
          <rect class="m" x="${x + 26}" y="${y + 22}" width="16" height="5" rx="2"/>
          ${bad ? text(x + 34, y + 16, "???", "sv-txt dmg sv-bad") + text(x + 34, y + 16, n, "sv-txt okv") : text(x + 34, y + 16, n, "sv-txt")}</g>`;
      }).join("")}
      ${spark(74, 70, 0, .8)}${spark(92, 168, .7, .7)}${warn(150, 222)}
      ${call(110, 116, 140, 230, "genetický kód")}${call(300, 30, 318, 12, "katalog druhů")}`;
    }
  };

  V.aigis = {
    bad: ["štít 12 %", "trup bez ochrany"], good: ["štít 100 %", "meteority odraženy"],
    draw: () => {
      const cx = 20, cy = 120, r1 = 128, r2 = 142, a1 = 32, a2 = 148;
      const P = (r, a) => `${(cx + r * Math.sin(a * Math.PI / 180)).toFixed(1)} ${(cy - r * Math.cos(a * Math.PI / 180)).toFixed(1)}`;
      const band = `M${P(r1, a1)} A${r1} ${r1} 0 0 1 ${P(r1, a2)} L${P(r2, a2)} A${r2} ${r2} 0 0 0 ${P(r2, a1)}Z`;
      return `
      <pattern id="sv-hex" width="12" height="20.8" patternUnits="userSpaceOnUse"><path d="M6 0 L12 3.5 V10.4 L6 13.9 L0 10.4 V3.5Z M6 13.9 V20.8" fill="none" stroke="currentColor" stroke-width=".8"/></pattern>
      <path class="hull-sec" d="M-10 30 Q110 40 130 120 Q110 200 -10 210 Z"/>
      <path class="ln" d="M0 60 Q90 70 104 120 Q90 170 0 180 M20 30 V210 M60 36 V204"/>
      ${[[96, 76], [124, 120], [96, 164]].map(([x, y]) => `<circle class="m" cx="${x}" cy="${y}" r="9"/><circle class="en-f" cx="${x}" cy="${y}" r="4"/>`).join("")}
      <path class="shield" d="${band}"/><path class="shield-hex" d="${band}"/>
      ${[[350, 40, -20], [392, 140, 0], [330, 214, 20]].map(([x, y, a], i) => `<g transform="translate(${x} ${y}) rotate(${a})">
        <path class="trail" d="M8 0 H48"/><path class="rock" d="M-6 -5 L3 -7 L8 -1 L5 6 L-4 7 L-8 1Z"/></g>`).join("")}
      <g class="okv">${[[129, 29], [162, 120], [129, 211]].map(([x, y], i) => `<circle class="deflect" style="animation-delay:${i * .5}s" cx="${x}" cy="${y}" r="8"/>`).join("")}</g>
      ${spark(118, 98, 0)}${spark(110, 150, .6)}${smoke(100, 80, .2)}${crack("M126 110 l-10 6 l6 8 l-12 6")}
      ${call(124, 120, 250, 112, "emitory štítu")}${call(150, 70, 250, 40, "energetický štít")}`;
    }
  };

  V.ergates = {
    bad: ["dron nereaguje", "leží na palubě"], good: ["dron připraven", "čeká na příkaz"],
    draw: () => `
      <path class="deck-floor" d="M0 214 H420"/>
      ${range(14).map(i => `<path class="hazard" d="M${i * 30} 218 l10 0 l-8 12 l-10 0Z"/>`).join("")}
      <ellipse class="shadow" cx="210" cy="212" rx="70" ry="5"/>
      ${pivot(210, 110, "drone", `
        <path class="m" d="M-80 -22 L-50 -14 M80 -22 L50 -14" style="stroke-width:4"/>
        ${[-84, 84].map(x => `<rect class="m" x="${x - 6}" y="-34" width="12" height="14" rx="3"/>
          <ellipse class="rotor" cx="${x}" cy="-36" rx="34" ry="3.5"/>`).join("")}
        <path class="m" d="M-50 -22 H50 L60 0 L50 22 H-50 L-60 0Z"/>
        <path class="ln" d="M-40 -10 H40 M-40 10 H40"/>
        <circle class="d" cx="0" cy="0" r="13"/><circle class="en-f eye" cx="0" cy="0" r="6"/>
        <path class="m" d="M-20 22 L-26 44 L-14 58 M20 22 L26 44 L14 58" style="fill:none;stroke-width:5"/>
        <path class="ln" d="M-14 58 L-8 66 M14 58 L8 66"/>`)}
      ${spark(160, 160, 0)}${spark(262, 150, .8, .8)}${smoke(220, 150, .4)}
      ${text(210, 30, "ΕΡΓΑΤΗΣ-1", "sv-lbl okv")}
      ${call(290, 74, 350, 30, "rotor")}${call(210, 110, 360, 110, "kamera")}${call(230, 160, 360, 180, "manipulátor")}`
  };

  V.techne = {
    bad: ["tiskne nesmysly", "chybí nastavení"], good: ["fabrikátor připraven", "výroba běží"],
    draw: () => `
      <path class="m" d="M30 20 H290 V36 H30Z M30 20 V222 H46 V36 M290 20 V222 H274 V36" style="fill-rule:evenodd"/>
      <rect class="m" x="30" y="206" width="260" height="16"/>
      <rect class="pipe" x="46" y="54" width="228" height="6" style="stroke-width:1"/>
      ${pivot(160, 57, "head", `<rect class="m" x="-18" y="-12" width="36" height="24" rx="3"/><path class="m" d="M-6 12 H6 L2 24 H-2Z"/>${lamp(10, -4, 2.4)}
        <path class="okv beam" d="M0 26 V128"/>`)}
      <rect class="d" x="70" y="188" width="180" height="10" rx="2"/>
      <g class="okv part">${range(7).map(i => `<rect x="${120 + Math.abs(3 - i) * 4}" y="${180 - i * 8}" width="${80 - Math.abs(3 - i) * 8}" height="7" rx="1"/>`).join("")}</g>
      <path class="dmg spaghetti" d="M118 186 q10 -30 22 -8 t16 -20 t20 10 t10 -24 t22 18 q6 10 -6 22 t-30 -6 t-24 8"/>
      ${plate(316, 24, 94, 198, 6)}
      <circle class="d" cx="363" cy="70" r="30"/>${pivot(363, 70, "spin", `<circle class="spool" r="22"/><path class="ln" d="M-22 0 H22 M0 -22 V22"/>`)}
      ${pipe("M340 92 Q300 120 280 60 H178", 2)}
      ${screen(326, 120, 74, 60, ["__init__ ?", "atribut ?"], ["__init__ ✓", "výroba ok"])}
      ${spark(160, 86, 0)}${spark(214, 170, .6, .8)}${warn(363, 204)}
      ${call(70, 196, 10, 232, "tisková deska")}${call(178, 50, 230, 8, "tisková hlava")}`
  };

  V.pyr = {
    bad: ["reaktor nestabilní", "teplota roste"], good: ["reaktor stabilní", "výkon 1250 kW"],
    draw: () => `
      <radialGradient id="sv-core-ok"><stop offset="0" stop-color="#fff"/><stop offset=".25" stop-color="#b9a8ff"/><stop offset=".6" stop-color="#8a5cff" stop-opacity=".6"/><stop offset="1" stop-color="#8a5cff" stop-opacity="0"/></radialGradient>
      <radialGradient id="sv-core-bad"><stop offset="0" stop-color="#fff"/><stop offset=".25" stop-color="#ffcf6a"/><stop offset=".6" stop-color="#ff4d5e" stop-opacity=".7"/><stop offset="1" stop-color="#ff4d5e" stop-opacity="0"/></radialGradient>
      <ellipse class="ring-back" cx="170" cy="80" rx="100" ry="16"/><ellipse class="ring-back" cx="170" cy="160" rx="100" ry="16"/>
      <path class="m" d="M100 30 Q100 14 116 14 H224 Q240 14 240 30 V210 Q240 226 224 226 H116 Q100 226 100 210Z"/>
      <rect class="d" x="118" y="44" width="104" height="152" rx="40"/>
      <circle class="core okv" cx="170" cy="120" r="56" fill="url(#sv-core-ok)"/>
      <circle class="core core-bad dmg" cx="170" cy="120" r="66" fill="url(#sv-core-bad)"/>
      ${[134, 156, 184, 206].map((x, i) => `<rect class="m" x="${x - 4}" y="${[60, 44, 76, 48][i]}" width="8" height="60"/>`).join("")}
      <path class="ring-front" d="M70 80 A100 16 0 0 0 270 80"/><path class="ring-front" d="M70 160 A100 16 0 0 0 270 160"/>
      ${[["výkon", 300, 40, 88], ["teplota", 350, 20, 66]].map(([t, x, hb, hg]) => `${plate(x - 4, 28, 36, 168)}
        <rect class="d" x="${x + 6}" y="40" width="16" height="140" rx="3"/>
        <rect class="dmg lvl-bad" x="${x + 8}" y="${180 - 138 + hb}" width="12" height="${138 - hb}" rx="2"/>
        <rect class="okv lvl-ok" x="${x + 8}" y="${180 - hg}" width="12" height="${hg}" rx="2"/>
        ${text(x + 14, 212, t, "sv-tiny")}`).join("")}
      ${warn(170, 228)}${spark(230, 60, 0)}${spark(110, 186, .5, .8)}
      ${call(120, 60, 40, 30, "řídicí tyče")}${call(150, 130, 40, 140, "jádro")}${call(100, 200, 40, 220, "magnetické prstence")}`
  };

  V.moirai = {
    bad: ["moduly odpojené", "chybí základ"], good: ["moduly propojené", "dědí ze základu"],
    draw: () => `
      ${plate(150, 14, 120, 50, 8)}${text(210, 36, "Modul", "sv-lbl")}${text(210, 52, "základ (rodič)", "sv-tiny")}
      ${pivot(246, 39, "spin slow", `<circle class="spool" r="9"/><path class="ln" d="M-9 0 H9"/>`)}
      ${[[70, "Senzor", "Klóthó"], [210, "Motor", "Lachesis"], [350, "Osvětlení", "Atropos"]].map(([x, t, g], i) => `
        <path class="thread okv" d="M210 64 C210 110 ${x} 100 ${x} 150"/>
        <path class="thread-bad dmg" d="M210 64 C210 84 ${(210 + x) / 2} 92 ${(210 + x) / 2 + (i - 1) * 6} 100 M${x + 4} 128 C${x} 136 ${x} 142 ${x} 150"/>
        ${spark((210 + x) / 2 + (i - 1) * 6, 106, i * .4, .7)}
        ${plate(x - 56, 150, 112, 62, 8)}${text(x, 176, t, "sv-lbl")}${text(x, 194, g, "sv-tiny")}${lamp(x + 46, 160, 3)}
        <text class="sv-tiny okv" x="${x}" y="${208}" text-anchor="middle">super().__init__()</text>`).join("")}
      ${warn(372, 40)}${call(270, 30, 330, 14, "vlákno osudu")}`
  };

  V.nomos = {
    bad: ["modul nepasuje", "chybí protokol"], good: ["všechny moduly", "dodržují protokol"],
    draw: () => {
      const card = (x, t, cls = "") => `<g class="${cls}"><rect class="m" x="${x}" y="40" width="70" height="104" rx="5"/>
        <rect class="d" x="${x + 8}" y="50" width="54" height="30" rx="2"/>${text(x + 35, 98, t, "sv-txt")}${lamp(x + 35, 120, 4)}
        ${range(5).map(i => `<rect class="pin" x="${x + 9 + i * 11}" y="144" width="7" height="12"/>`).join("")}</g>`;
      return `
      ${plate(14, 156, 392, 58, 6)}
      ${range(4).map(i => `<rect class="slot" x="${40 + i * 90}" y="160" width="80" height="10" rx="2"/>`).join("")}
      ${pipe("M20 196 H400", 4)}
      ${card(45, "Čerpadlo")}
      <g transform="translate(0 20)">${card(135, "Kamera", "okv")}</g>
      <g transform="translate(6 -24) rotate(-12 170 92)" class="dmg"><g class="card-bad">${card(135, "Kamera")}</g></g>
      ${spark(186, 130, 0)}${warn(170, 18)}
      <g transform="translate(0 20)">${card(225, "Anténa", "okv")}</g>
      <rect class="ghost" x="315" y="40" width="70" height="104" rx="5"/>${text(350, 86, "Zařízení", "sv-txt ghost-t")}${text(350, 100, "abstraktní", "sv-tiny")}
      ${call(400, 186, 414, 232, "sběrnice")}${call(315, 50, 300, 10, "nelze vyrobit")}`;
    }
  };

  V.chimaira = {
    bad: ["každý senzor jinak", "smyčka se větví"], good: ["jedno rozhraní", "s.zprava() pro všechny"],
    draw: () => {
      const sens = [[60, 50, "teplota()", "°C"], [60, 190, "radiace_msv()", "mSv"], [360, 120, "?", "kPa"]];
      return `
      <circle class="m" cx="210" cy="120" r="48"/><circle class="d" cx="210" cy="120" r="38"/>
      ${pivot(210, 120, "spin slow", range(3).map(i => `<path class="en-s hub-ring" transform="rotate(${i * 120})" d="M0 -30 A30 30 0 0 1 26 15"/>`).join(""))}
      ${text(210, 124, "Senzor", "sv-lbl")}
      ${sens.map(([x, y, bad, unit], i) => {
        const ex = 210 + (x - 210) * .3, ey = 120 + (y - 120) * .38;
        const shape = ["M-5 -5 H5 V5 H-5Z", "M0 -6 L6 5 H-6Z", "M-6 0 L0 -6 L6 0 L0 6Z"][i];
        return `${pipe(`M${x} ${y} L${ex.toFixed(1)} ${ey.toFixed(1)}`, 5)}
        <circle class="m" cx="${x}" cy="${y}" r="30"/><circle class="d" cx="${x}" cy="${y}" r="22"/>${text(x, y + 4, unit, "sv-lbl")}
        <g transform="translate(${ex.toFixed(1)} ${ey.toFixed(1)})"><path class="plug-bad dmg" d="${shape}"/><circle class="plug okv" r="6"/></g>
        ${text((x + ex) / 2, (y + ey) / 2 - 10, bad, "sv-tiny dmg sv-bad")}${text((x + ex) / 2, (y + ey) / 2 - 10, "zmer()", "sv-tiny okv sv-good")}`;
      }).join("")}
      ${spark(254, 138, 0, .8)}${spark(176, 96, .6, .7)}
      ${call(210, 168, 250, 226, "společné rozhraní")}${call(360, 150, 350, 214, "nový barometr")}`;
    }
  };

  V.kybernetes = {
    bad: ["jádro nečitelné", "výpis objektů selhal"], good: ["jádro řídí loď", "průměrný stav 81 %"],
    draw: () => `
      ${pivot(120, 120, "spin slow helm", `
        <circle class="rim" r="84"/><circle class="ln" r="74"/>
        ${range(8).map(i => `<g transform="rotate(${i * 45})"><rect class="m" x="-3" y="-80" width="6" height="56"/><rect class="m" x="-5" y="-108" width="10" height="26" rx="5"/></g>`).join("")}`)}
      <rect class="m" x="92" y="92" width="56" height="56" rx="6"/><rect class="d" x="102" y="102" width="36" height="36" rx="3"/>
      ${range(4).map(i => `<line class="ln" x1="${108 + i * 8}" y1="88" x2="${108 + i * 8}" y2="92"/><line class="ln" x1="${108 + i * 8}" y1="148" x2="${108 + i * 8}" y2="152"/>`).join("")}
      <circle class="en-f core-dot" cx="120" cy="120" r="7"/>
      ${pipe("M148 120 H232", 5)}
      ${screen(232, 24, 182, 192,
        ["<__main__.System object", "   at 0x7f3a1c0d>", "<__main__.System object", "   at 0x7f3a2e90>", "", "len(jadro)", "TypeError: no len()"],
        ["Kybernétés", "  Fáros   (100 %)", "  Pneuma  (90 %)", "  Pyr     (75 %)", "  Hélios  (60 %)", "", "průměrný stav 81 %"])}
      ${spark(160, 60, 0)}${spark(120, 210, .7, .8)}
      ${call(160, 44, 196, 14, "kormidlo")}${call(140, 140, 200, 226, "procesor")}`
  };

  V.trioditis = {
    bad: ["trysky studené", "přistání nelze"], good: ["trysky zažehnuty", "cíl: Údolí Lété"],
    draw: () => `
      <radialGradient id="sv-planet" cx=".35" cy=".3"><stop offset="0" stop-color="#3b6b8f"/><stop offset=".6" stop-color="#22385a"/><stop offset="1" stop-color="#121a33"/></radialGradient>
      <radialGradient id="sv-flame"><stop offset="0" stop-color="#fff"/><stop offset=".3" stop-color="#b9a8ff"/><stop offset=".7" stop-color="#8a5cff" stop-opacity=".5"/><stop offset="1" stop-color="#8a5cff" stop-opacity="0"/></radialGradient>
      <circle cx="380" cy="250" r="164" class="atmo"/>
      <circle cx="380" cy="250" r="150" fill="url(#sv-planet)"/>
      <path class="ln" d="M250 180 Q320 160 410 170 M270 140 Q330 120 410 126"/>
      <g class="roads"><path d="M330 210 L300 160 M330 210 L360 154 M330 210 L330 236"/></g>
      ${[[300, 160, "Asfodel"], [360, 154, "Lété"], [330, 236, "Acherón"]].map(([x, y, t], i) => `<circle class="${i === 1 ? "site site-ok" : "site"}" cx="${x}" cy="${y}" r="4"/>${text(x, y - 8, t, "sv-tiny")}`).join("")}
      ${plate(150, 30, 100, 180, 10)}
      ${pipe("M200 44 V196", 4)}
      ${[60, 120, 180].map((y, i) => `
        <g class="okv">${pivot(110, y, "flame", `<ellipse cx="-50" cy="0" rx="64" ry="18" fill="url(#sv-flame)"/>`, `animation-delay:${i * .15}s`)}</g>
        <path class="m" d="M150 ${y - 18} L112 ${y - 26} L112 ${y + 26} L150 ${y + 18}Z"/>
        <ellipse class="nozzle" cx="112" cy="${y}" rx="6" ry="26"/>
        ${spark(116, y - 10, i * .4, .7)}`).join("")}
      ${text(200, 24, "ΤΡΙΟΔΙΤΙΣ", "sv-lbl")}
      ${warn(200, 222)}
      ${call(112, 36, 70, 12, "tři trysky")}${call(360, 154, 300, 100, "místo přistání")}`
  };

  /* ---------------- rámec pohledu ---------------- */
  function miniMap(meta) {
    const boxes = HEKATE.roadmap.map(r => {
      const [x, y, w, h] = r.box;
      return `<rect class="${r.id === meta.id ? "mm-on" : "mm-off"}" x="${x}" y="${y}" width="${w}" height="${h}" rx="4"/>`;
    }).join("");
    return `<g transform="translate(16 108) scale(.24)">
      <path class="mm-hull" d="M92 50 L480 50 Q512 50 532 80 L590 130 L532 180 Q512 210 480 210 L92 210 Q82 210 82 200 L82 60 Q82 50 92 50 Z M12 96 H82 V164 H12 Q4 164 4 156 V104 Q4 96 12 96 Z"/>
      ${boxes}</g>`;
  }

  function frame(meta, def) {
    const gsize = Math.min(24, 150 / (meta.caps.length * 0.74)).toFixed(1);
    return `
      <defs>
        <linearGradient id="sv-metal" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#2e2a4c"/><stop offset=".5" stop-color="#1b1833"/><stop offset="1" stop-color="#262140"/></linearGradient>
        <pattern id="sv-grid" width="20" height="20" patternUnits="userSpaceOnUse"><path d="M20 0 H0 V20" fill="none" stroke="#5ee6ff" stroke-opacity=".07"/></pattern>
        <filter id="sv-glow" x="-50%" y="-50%" width="200%" height="200%"><feGaussianBlur stdDeviation="2.5" result="b"/><feMerge><feMergeNode in="b"/><feMergeNode in="SourceGraphic"/></feMerge></filter>
      </defs>
      <rect x="0" y="0" width="600" height="240" fill="url(#sv-grid)"/>
      <path class="sv-corner" d="M4 18 V4 H18 M582 4 H596 V18 M596 222 V236 H582 M18 236 H4 V222"/>
      <text class="sv-greek" x="16" y="36" style="font-size:${gsize}px">${meta.caps}</text>
      ${text(16, 54, `SYSTÉM ${String(meta.id).padStart(2, "0")} · ${meta.name.toUpperCase()}`, "sv-id", "start")}
      ${text(16, 68, meta.role, "sv-role", "start")}
      ${text(16, 100, "UMÍSTĚNÍ NA LODI", "sv-tiny", "start")}
      ${miniMap(meta)}
      <g class="dmg">${text(16, 190, "⚠ PORUCHA", "sv-status sv-status-bad", "start")}</g>
      <g class="okv">${text(16, 190, "✓ V PROVOZU", "sv-status sv-status-ok", "start")}</g>
      <g class="dmg">${def.bad.map((t, i) => text(16, 206 + i * 13, t, "sv-detail sv-bad", "start")).join("")}</g>
      <g class="okv">${def.good.map((t, i) => text(16, 206 + i * 13, t, "sv-detail sv-good", "start")).join("")}</g>
      <line class="sv-sep" x1="${OX - 8}" y1="16" x2="${OX - 8}" y2="224"/>
      <g transform="translate(${OX} 0)">${def.draw()}</g>
      <rect class="sv-scan" x="0" y="0" width="600" height="6"/>`;
  }

  /** Vykreslí systém do kontejneru. fixed = opravený stav. */
  function render(container, meta, fixed) {
    ensureDefs();
    root = container; current = meta;
    const def = V[meta.key];
    if (!def) { container.innerHTML = ""; return; }
    container.innerHTML = `<svg class="sv ${fixed ? "is-fixed" : "is-broken"}" viewBox="0 0 600 240" xmlns="http://www.w3.org/2000/svg"
      role="img" aria-label="${meta.name} – ${meta.role}, ${fixed ? "v provozu" : "porucha"}">${frame(meta, def)}</svg>`;
  }

  /** Přepne zobrazený systém do opraveného stavu s animací opravy. */
  function repair() {
    const svg = root && root.querySelector("svg.sv");
    if (!svg) return;
    svg.classList.remove("is-broken");
    svg.classList.add("is-fixed", "repairing");
    setTimeout(() => svg.classList.remove("repairing"), 1600);
  }

  /* Sdílené definice (kov, záře, šestiúhelníky) v trvale vykresleném SVG na začátku stránky.
     CSS odkazuje na url(#sv-…); kdyby jediná kopie ležela ve skrytém panelu, prohlížeč by
     výplně a záře jinde (např. v cut scéně) nevykreslil. */
  function ensureDefs() {
    if (document.getElementById("sv-defs")) return;
    const d = document.createElementNS("http://www.w3.org/2000/svg", "svg");
    d.id = "sv-defs";
    d.setAttribute("aria-hidden", "true");
    d.setAttribute("style", "position:absolute;width:0;height:0;overflow:hidden");
    d.innerHTML = `<defs>
      <linearGradient id="sv-metal" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#2e2a4c"/><stop offset=".5" stop-color="#1b1833"/><stop offset="1" stop-color="#262140"/></linearGradient>
      <pattern id="sv-grid" width="20" height="20" patternUnits="userSpaceOnUse"><path d="M20 0 H0 V20" fill="none" stroke="#5ee6ff" stroke-opacity=".07"/></pattern>
      <filter id="sv-glow" x="-50%" y="-50%" width="200%" height="200%"><feGaussianBlur stdDeviation="2.5" result="b"/><feMerge><feMergeNode in="b"/><feMergeNode in="SourceGraphic"/></feMerge></filter>
      <pattern id="sv-hex" width="12" height="20.8" patternUnits="userSpaceOnUse"><path d="M6 0 L12 3.5 V10.4 L6 13.9 L0 10.4 V3.5Z M6 13.9 V20.8" fill="none" stroke="currentColor" stroke-width=".8"/></pattern>
    </defs>`;
    document.body.prepend(d);
  }

  /** Samotná kresba systému (souřadnice 0–420 × 0–240) pro jiné pohledy, např. cut scénu.
      Vložené přechody dostanou vlastní id (prefix), aby nekolidovaly s panelem. */
  function art(meta, prefix = "cs") {
    ensureDefs();
    const def = V[meta.key];
    if (!def) return null;
    const inner = def.draw()
      .replace(/id="sv-(?!metal|grid|glow|hex)([\w-]+)"/g, `id="${prefix}-$1"`)
      .replace(/url\(#sv-(?!metal|grid|glow|hex)([\w-]+)\)/g, `url(#${prefix}-$1)`);
    return { inner, bad: def.bad, good: def.good };
  }

  return { render, repair, art, ensureDefs, keys: () => Object.keys(V) };
})();
