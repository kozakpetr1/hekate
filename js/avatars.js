/* =========================================================
   Avatary posádky + sigil Hekaté (SVG generované v kódu)
   ========================================================= */
window.HEKATE = window.HEKATE || {};

HEKATE.Avatars = (function () {
  // Každý avatar: barva skafandru, barva hledí a emblém na přilbě.
  const list = [
    { id: "nyx",    name: "Nyx",    role: "pilotka",     suit: "#3a2a6e", visor: "#8a5cff", accent: "#f3d692", emblem: "moon"  },
    { id: "orion",  name: "Orion",  role: "inženýr",     suit: "#1d3a52", visor: "#5ee6ff", accent: "#ff9a3c", emblem: "star"  },
    { id: "demetra",name: "Démétra",role: "bioložka",    suit: "#1f4a3a", visor: "#4dffb0", accent: "#f3d692", emblem: "leaf"  },
    { id: "talos",  name: "Talos",  role: "android",     suit: "#5a3d1c", visor: "#ff9a3c", accent: "#5ee6ff", emblem: "gear"  }
  ];

  const emblems = {
    moon: '<path d="M50 20a7 7 0 1 0 5 12a6 6 0 1 1-5-12z" fill="ACC"/>',
    star: '<path d="M50 18l2.2 5 5.3.4-4 3.5 1.2 5.2L50 29.4l-4.7 2.7 1.2-5.2-4-3.5 5.3-.4z" fill="ACC"/>',
    leaf: '<path d="M44 31c0-8 6-12 12-12c0 8-5 12-12 12zm0 0l8-8" fill="ACC" stroke="ACC" stroke-width="1"/>',
    gear: '<circle cx="50" cy="25" r="5" fill="none" stroke="ACC" stroke-width="2.4" stroke-dasharray="2.2 1.4"/><circle cx="50" cy="25" r="1.8" fill="ACC"/>'
  };

  function svg(id) {
    const a = list.find(x => x.id === id) || list[0];
    const gid = "v" + a.id + Math.random().toString(36).slice(2, 7);
    const isAndroid = a.id === "talos";
    return `
<svg viewBox="0 0 100 100" xmlns="http://www.w3.org/2000/svg">
  <defs>
    <radialGradient id="${gid}" cx="40%" cy="35%" r="70%">
      <stop offset="0" stop-color="#ffffff" stop-opacity=".55"/>
      <stop offset=".25" stop-color="${a.visor}" stop-opacity=".9"/>
      <stop offset="1" stop-color="#05060d"/>
    </radialGradient>
  </defs>
  <rect width="100" height="100" fill="#07081a"/>
  <circle cx="50" cy="50" r="46" fill="none" stroke="${a.accent}" stroke-opacity=".25"/>
  <!-- ramena -->
  <path d="M14 100c2-20 16-30 36-30s34 10 36 30z" fill="${a.suit}" stroke="${a.accent}" stroke-opacity=".6"/>
  <path d="M40 74h20v8H40z" fill="${a.accent}" opacity=".7"/>
  <!-- přilba -->
  <circle cx="50" cy="46" r="28" fill="${a.suit}" stroke="${a.accent}" stroke-width="1.5"/>
  ${isAndroid
      ? `<rect x="30" y="38" width="40" height="16" rx="5" fill="url(#${gid})" stroke="${a.accent}" stroke-width="1"/>
         <rect x="36" y="44" width="10" height="4" fill="${a.visor}"/><rect x="54" y="44" width="10" height="4" fill="${a.visor}"/>`
      : `<ellipse cx="50" cy="49" rx="20" ry="16" fill="url(#${gid})" stroke="${a.accent}" stroke-width="1"/>
         <path d="M37 44q6-8 16-7" stroke="#fff" stroke-opacity=".6" stroke-width="2" fill="none" stroke-linecap="round"/>`}
  ${emblems[a.emblem].replace(/ACC/g, a.accent)}
  <circle cx="23" cy="48" r="3" fill="${a.visor}"/><circle cx="77" cy="48" r="3" fill="${a.visor}"/>
</svg>`;
  }

  return { list, svg };
})();

/* Sigil: trojitý měsíc (dorůstající – úplněk – couvající) uvnitř strophalu (Hekatina kola) */
HEKATE.sigil = function () {
  const spokes = Array.from({ length: 12 }, (_, i) => {
    const a = (i * 30) * Math.PI / 180;
    const x1 = 50 + Math.cos(a) * 38, y1 = 50 + Math.sin(a) * 38;
    const x2 = 50 + Math.cos(a) * 46, y2 = 50 + Math.sin(a) * 46;
    return `<line x1="${x1.toFixed(1)}" y1="${y1.toFixed(1)}" x2="${x2.toFixed(1)}" y2="${y2.toFixed(1)}"/>`;
  }).join("");
  return `
<svg viewBox="0 0 100 100" xmlns="http://www.w3.org/2000/svg">
  <g class="spin" fill="none" stroke="#d4af6a" stroke-width="1">
    <circle cx="50" cy="50" r="47" stroke-opacity=".5"/>
    <circle cx="50" cy="50" r="37" stroke-opacity=".7"/>
    <g stroke-opacity=".6">${spokes}</g>
    <path d="M50 13 C70 22 30 30 50 40 C70 50 30 58 50 68 C70 78 30 82 50 87" stroke="#8a5cff" stroke-opacity=".7" stroke-width="1.4"/>
  </g>
  <g fill="#f3d692">
    <circle cx="50" cy="50" r="9"/>
    <path d="M33 41a10 10 0 1 0 0 18a9 9 0 1 1 0-18z"/>
    <path d="M67 41a10 10 0 1 1 0 18a9 9 0 1 0 0-18z"/>
  </g>
  <circle cx="50" cy="50" r="3.2" fill="#ff9a3c"/>
</svg>`;
};
