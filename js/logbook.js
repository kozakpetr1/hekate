/* =========================================================
   LODNÍ DENÍK — okno se záznamy kapitána
   Záznam N je čitelný po opravě systému N, jinak je „poškozený“.
   Nepřečtený záznam se při prvním otevření vypisuje jako
   z dálnopisu (kliknutím se vypíše celý najednou).
   ========================================================= */
window.HEKATE = window.HEKATE || {};

HEKATE.Logbook = (function () {
  const DATA = HEKATE.LogbookData;
  let ctx = null;           // { isUnlocked(id), isRead(id), markRead(id), playerName(), onChange() }
  let el = {}, current = 1, typing = null;

  const esc = s => String(s).replace(/[&<>"]/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]));
  const pad = n => String(n).padStart(2, "0");
  const sfx = n => HEKATE.Sfx && HEKATE.Sfx.play(n);
  const reduced = () => window.matchMedia && matchMedia("(prefers-reduced-motion: reduce)").matches;

  function mount() {
    const box = document.createElement("div");
    box.className = "logbook hidden";
    box.setAttribute("role", "dialog");
    box.setAttribute("aria-modal", "true");
    box.setAttribute("aria-label", "Lodní deník");
    box.innerHTML = `
      <div class="logbook-card panel">
        <header class="lb-head">
          <div>
            <div class="lb-title">Lodní deník <span lang="grc">Ἡμερολόγιον</span></div>
            <div class="lb-sub"></div>
          </div>
          <button type="button" class="lb-close" aria-label="Zavřít (Esc)" title="Zavřít (Esc)">×</button>
        </header>
        <div class="lb-body">
          <ol class="lb-list"></ol>
          <article class="lb-page" tabindex="0"></article>
        </div>
      </div>`;
    document.body.appendChild(box);
    el = { box, list: box.querySelector(".lb-list"), page: box.querySelector(".lb-page"), sub: box.querySelector(".lb-sub") };

    box.addEventListener("click", e => { if (e.target === box) close(); });
    box.querySelector(".lb-close").addEventListener("click", close);
    el.list.addEventListener("click", e => { const b = e.target.closest("button[data-id]"); if (b) show(+b.dataset.id); });
    el.page.addEventListener("click", e => {
      const b = e.target.closest("[data-play]");
      if (b) { finishTyping(); HEKATE.Cutscene.play(+b.dataset.play, () => el.page.focus({ preventScroll: true })); return; }
      finishTyping();
    });
    document.addEventListener("keydown", e => {
      if (el.box.classList.contains("hidden")) return;
      if (e.key === "Escape") close();
      else if (e.key === "ArrowDown" || e.key === "ArrowRight") step(1);
      else if (e.key === "ArrowUp" || e.key === "ArrowLeft") step(-1);
      else return;
      e.preventDefault();
    });
  }

  function renderList() {
    const n = DATA.filter((_, i) => ctx.isUnlocked(i + 1)).length;
    el.sub.textContent = `Hekaté · záznamy kapitána · obnoveno ${n} z ${DATA.length}`;
    el.list.innerHTML = DATA.map((d, i) => {
      const id = i + 1, open = ctx.isUnlocked(id), fresh = open && !ctx.isRead(id);
      const sys = HEKATE.roadmap[i];
      return `<li><button type="button" data-id="${id}" class="${open ? "" : "locked"}${id === current ? " current" : ""}"
        ${open ? "" : `title="Záznam se obnoví po opravě systému ${pad(id)} · ${esc(sys.name)}"`}>
        <span class="lb-num">${pad(id)}</span>
        <span class="lb-name">${open ? esc(d.title) : "▒▒▒▒▒▒▒"}</span>
        ${fresh ? `<span class="lb-new">nový</span>` : ""}</button></li>`;
    }).join("");
  }

  function step(dir) {
    for (let id = current + dir; id >= 1 && id <= DATA.length; id += dir)
      if (ctx.isUnlocked(id)) return show(id);
  }

  function show(id) {
    finishTyping();
    current = id;
    const d = DATA[id - 1], sys = HEKATE.roadmap[id - 1];
    if (!ctx.isUnlocked(id)) {
      el.page.innerHTML = `<div class="lb-corrupt">
        <div class="lb-meta">Záznam ${pad(id)} · ▒▒▒ ▒▒▒▒▒ ▒▒▒</div>
        <p>⟨ZÁZNAM POŠKOZEN⟩</p>
        <p>Data tohoto záznamu leží v paměti systému <b>${esc(sys.name)}</b>. Obnoví se, až systém ${pad(id)} opravíš.</p>
      </div>`;
      renderList();
      return;
    }
    const fresh = !ctx.isRead(id);
    const name = ctx.playerName();
    el.page.innerHTML = `
      <div class="lb-meta">Záznam ${pad(id)} · rok plavby 214, den ${d.day} · systém ${esc(sys.name)}
        ${HEKATE.Cutscene && HEKATE.Cutscene.has(id) ? `<button type="button" class="lb-play" data-play="${id}" title="Přehrát scénu opravy systému ${esc(sys.name)}">▶ Přehrát scénu</button>` : ""}</div>
      <h3 class="lb-entry-title">${esc(d.title)}</h3>
      <div class="lb-text">${d.text.map(p => `<p>${esc(p)}</p>`).join("")}</div>
      <div class="lb-sign">— kapitán ${esc(name)}</div>`;
    el.page.scrollTop = 0;
    if (fresh) {
      ctx.markRead(id);
      if (!reduced()) typeOut();
    }
    renderList();
    ctx.onChange && ctx.onChange();
  }

  /* Vypisování jako z dálnopisu: text se odkrývá znak po znaku. */
  function typeOut() {
    const ps = [...el.page.querySelectorAll(".lb-text p, .lb-sign")];
    const full = ps.map(p => p.textContent);
    ps.forEach((p, i) => { p.textContent = ""; p.classList.add(i ? "pending" : "typing"); });
    let pi = 0, ci = 0;
    el.page.classList.add("is-typing");
    const id = setInterval(() => {
      for (let k = 0; k < 2; k++) {                     // 2 znaky za krok
        if (pi >= ps.length) return finishTyping();
        ci++;
        ps[pi].textContent = full[pi].slice(0, ci);
        if (ci >= full[pi].length) {
          ps[pi].classList.remove("typing"); pi++; ci = 0;
          if (ps[pi]) ps[pi].classList.replace("pending", "typing");
        }
      }
      if (Math.random() < .5) sfx("tick");
    }, 22);
    typing = { id, restore: () => ps.forEach((p, i) => { p.textContent = full[i]; p.classList.remove("typing", "pending"); }) };
  }
  function finishTyping() {
    if (!typing) return;
    clearInterval(typing.id);
    typing.restore();
    typing = null;
    el.page.classList.remove("is-typing");
  }

  /* ================= veřejné API ================= */
  function init(c) { ctx = c; mount(); }

  /** Otevře deník na zadaném záznamu (jinak na prvním nepřečteném, nebo posledním obnoveném). */
  function open(id) {
    if (!id) {
      const unread = DATA.findIndex((_, i) => ctx.isUnlocked(i + 1) && !ctx.isRead(i + 1));
      if (unread >= 0) id = unread + 1;
      else { id = 1; for (let i = DATA.length; i >= 1; i--) if (ctx.isUnlocked(i)) { id = i; break; } }
    }
    el.box.classList.remove("hidden");
    show(id);
    el.page.focus({ preventScroll: true });
  }
  function close() {
    finishTyping();
    el.box.classList.add("hidden");
  }
  const unreadCount = () => DATA.filter((_, i) => ctx.isUnlocked(i + 1) && !ctx.isRead(i + 1)).length;
  const title = id => DATA[id - 1] && DATA[id - 1].title;

  return { init, open, close, unreadCount, title };
})();
