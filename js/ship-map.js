/* =========================================================
   2D schéma lodi Hekaté — SVG, 20 systémů
   ========================================================= */
window.HEKATE = window.HEKATE || {};

HEKATE.ShipMap = (function () {
  let root, tooltip, onSelect;

  function hullSvg() {
    return `
    <defs>
      <linearGradient id="hullGrad" x1="0" y1="0" x2="0" y2="1">
        <stop offset="0" stop-color="#1c1838"/><stop offset=".5" stop-color="#110f24"/><stop offset="1" stop-color="#1a1534"/>
      </linearGradient>
      <linearGradient id="panelGrad" x1="0" y1="0" x2="1" y2="0">
        <stop offset="0" stop-color="#1b2a55"/><stop offset="1" stop-color="#2a1f5c"/>
      </linearGradient>
      <radialGradient id="exhaust" cx="1" cy=".5" r="1">
        <stop offset="0" stop-color="#8a5cff" stop-opacity=".9"/><stop offset="1" stop-color="#8a5cff" stop-opacity="0"/>
      </radialGradient>
      <filter id="glowFlame" x="-50%" y="-50%" width="200%" height="200%">
        <feGaussianBlur stdDeviation="3" result="b"/><feMerge><feMergeNode in="b"/><feMergeNode in="SourceGraphic"/></feMerge>
      </filter>
    </defs>

    <!-- výtokové plameny -->
    <ellipse cx="6" cy="130" rx="22" ry="22" fill="url(#exhaust)" opacity=".6">
      <animate attributeName="opacity" values=".25;.6;.25" dur="2.4s" repeatCount="indefinite"/>
    </ellipse>

    <!-- vzpěry solárního křídla -->
    <path class="hull-detail" d="M230 38 L250 50 M340 38 L320 50 M285 38 L285 50"/>

    <!-- trup -->
    <path class="hull" d="M92 50 L480 50 Q512 50 532 80 L590 130 L532 180 Q512 210 480 210 L92 210 Q82 210 82 200 L82 60 Q82 50 92 50 Z"/>
    <path class="hull-detail" d="M92 105 H515 M92 155 H515 M165 54 V206 M235 54 V206 M305 54 V206 M375 54 V206 M445 54 V206"/>

    <!-- motorový blok -->
    <path class="hull" d="M12 96 H82 V164 H12 Q4 164 4 156 V104 Q4 96 12 96 Z"/>

    <text class="hull-name" x="300" y="233" text-anchor="middle">${HEKATE.shipGreek.caps}</text>
    `;
  }

  function sysSvg(s) {
    const [x, y, w, h] = s.box;
    const cx = x + w / 2;
    const isPanel = s.key === "helios";
    const panelLines = isPanel
      ? Array.from({ length: 9 }, (_, i) => `<line x1="${x + (i + 1) * w / 10}" y1="${y + 2}" x2="${x + (i + 1) * w / 10}" y2="${y + h - 2}" stroke="#5ee6ff" stroke-opacity=".18"/>`).join("")
      : "";
    return `
    <g class="sys" data-id="${s.id}" tabindex="0">
      <rect x="${x}" y="${y}" width="${w}" height="${h}" rx="5"/>
      ${panelLines}
      <text class="sys-greek" x="${cx}" y="${y + h / 2}" style="font-size:${greekSize(s.caps, w)}px">${s.caps}</text>
      <text class="sys-latin" x="${cx}" y="${y + h - 4}">${String(s.id).padStart(2, "0")} ${s.name.toUpperCase()}</text>
    </g>`;
  }

  /** Velikost řeckého nápisu tak, aby se vešel do obdélníku systému. */
  function greekSize(text, width) {
    return Math.min(11, (width - 6) / (text.length * 0.7)).toFixed(1);
  }

  function init(container, tooltipEl, selectCb) {
    root = container; tooltip = tooltipEl; onSelect = selectCb;
    // Panel s backdrop-filter tvoří vlastní vrstvu (stacking context) a „uvězní“ i position: fixed.
    // Tooltip proto přesuneme přímo do <body>, aby byl nad všemi panely.
    document.body.appendChild(tooltip);
    root.innerHTML = `<svg viewBox="0 0 600 240" xmlns="http://www.w3.org/2000/svg" role="img" aria-label="Schéma lodi Hekaté">
      ${hullSvg()}
      ${HEKATE.roadmap.map(sysSvg).join("")}
    </svg>`;

    root.querySelectorAll(".sys").forEach(g => {
      const id = +g.dataset.id;
      g.addEventListener("click", () => onSelect(id));
      g.addEventListener("keydown", e => { if (e.key === "Enter") onSelect(id); });
      g.addEventListener("mousemove", e => showTip(id, e));
      g.addEventListener("mouseleave", () => tooltip.classList.add("hidden"));
    });
  }

  function stateText(id) {
    const S = HEKATE.Save;
    if (S.isCompleted(id)) return "✔ opraveno";
    if (id === S.current) return HEKATE.levels[id] ? "▶ právě opravuješ" : "▶ na řadě (úroveň se připravuje)";
    return "✖ poškozeno – nejdřív oprav předchozí systémy";
  }

  function showTip(id, e) {
    const s = HEKATE.roadmap.find(r => r.id === id);
    tooltip.innerHTML = `<span class="tt-greek">${s.greek}</span><b>${String(id).padStart(2, "0")} · ${s.name}</b> — ${s.role}<br>
      <span class="tt-concept">${s.concept}</span><br><span class="tt-state">${stateText(id)}</span>`;
    tooltip.classList.remove("hidden");
    // drž tooltip uvnitř okna
    const w = tooltip.offsetWidth, h = tooltip.offsetHeight;
    const x = Math.min(e.clientX + 14, window.innerWidth - w - 8);
    const y = e.clientY + 14 + h > window.innerHeight ? e.clientY - h - 10 : e.clientY + 14;
    tooltip.style.left = x + "px";
    tooltip.style.top = y + "px";
  }

  function update(selectedId) {
    const S = HEKATE.Save;
    root.querySelectorAll(".sys").forEach(g => {
      const id = +g.dataset.id;
      g.classList.remove("broken", "active", "fixed", "locked", "selected");
      if (S.isCompleted(id)) g.classList.add("fixed");
      else if (id === S.current) g.classList.add("active");
      else g.classList.add("broken", "locked");
      if (id === selectedId) g.classList.add("selected");
    });
  }

  return { init, update };
})();
