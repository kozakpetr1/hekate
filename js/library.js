/* =========================================================
   BIBLIOTHÉKÉ — knihovna řeckých jmen (🏛 v horní liště)
   Seznam hesel po oddílech vlevo (s hledáním), text vpravo.
   Všechna hesla jsou otevřená. Odkazy <a data-lib="id"> v textu
   přeskočí na jiné heslo; klik na řecký název systému v zadání
   úrovně otevře heslo daného systému (openFor).
   ========================================================= */
window.HEKATE = window.HEKATE || {};

HEKATE.Library = (function () {
  const D = HEKATE.LibraryData;
  let el = {}, current = "hekate", filter = "";

  const esc = s => String(s).replace(/[&<>"]/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]));
  const sfx = n => HEKATE.Sfx && HEKATE.Sfx.play(n);
  const fold = s => String(s).normalize("NFD").replace(/[̀-ͯ]/g, "").toLowerCase();
  const byId = id => D.entries.find(e => e.id === id);

  function mount() {
    const box = document.createElement("div");
    box.className = "logbook library hidden";
    box.setAttribute("role", "dialog");
    box.setAttribute("aria-modal", "true");
    box.setAttribute("aria-label", "Knihovna Bibliothéké");
    box.innerHTML = `
      <div class="logbook-card library-card panel">
        <header class="lb-head">
          <div>
            <div class="lb-title">Knihovna <span lang="grc">Βιβλιοθήκη</span></div>
            <div class="lb-sub">Řecké mýty a slova, která na palubě potkáš · ${D.entries.length} hesel</div>
          </div>
          <button type="button" class="lb-close" aria-label="Zavřít (Esc)" title="Zavřít (Esc)">×</button>
        </header>
        <div class="lb-body">
          <div class="lib-side">
            <input class="lib-search" type="search" placeholder="Hledat heslo…" aria-label="Hledat heslo" spellcheck="false" autocomplete="off">
            <div class="lb-list lib-list"></div>
          </div>
          <article class="lb-page lib-page" tabindex="0"></article>
        </div>
      </div>`;
    document.body.appendChild(box);
    el = { box, list: box.querySelector(".lib-list"), page: box.querySelector(".lib-page"), search: box.querySelector(".lib-search") };

    box.addEventListener("click", e => { if (e.target === box) close(); });
    box.querySelector(".lb-close").addEventListener("click", close);
    el.list.addEventListener("click", e => { const b = e.target.closest("button[data-id]"); if (b) show(b.dataset.id); });
    el.page.addEventListener("click", e => {
      const a = e.target.closest("[data-lib]");
      if (a) { e.preventDefault(); show(a.dataset.lib); }
    });
    el.search.addEventListener("input", () => { filter = fold(el.search.value.trim()); renderList(); });
    el.search.addEventListener("keydown", e => {
      if (e.key === "Enter") { const first = visible()[0]; if (first) show(first.id); }
    });
    document.addEventListener("keydown", e => {
      if (el.box.classList.contains("hidden")) return;
      if (e.key === "Escape") close();
      else if (document.activeElement === el.search) return;
      else if (e.key === "ArrowDown" || e.key === "ArrowRight") step(1);
      else if (e.key === "ArrowUp" || e.key === "ArrowLeft") step(-1);
      else return;
      e.preventDefault();
    });
  }

  function visible() {
    if (!filter) return D.entries;
    return D.entries.filter(e => fold(e.name + " " + e.tag + " " + e.greek).includes(filter) ||
      fold(e.html.replace(/<[^>]+>/g, " ")).includes(filter));
  }

  function renderList() {
    const vis = new Set(visible().map(e => e.id));
    el.list.innerHTML = D.groups.map(g => {
      const items = D.entries.filter(e => e.group === g.id && vis.has(e.id));
      if (!items.length) return "";
      return `<div class="lib-group">${esc(g.title)}</div>` + items.map(e =>
        `<button type="button" data-id="${e.id}" class="${e.id === current ? "current" : ""}">
          <span class="lb-name">${esc(e.name)}</span><span class="lib-gr" lang="grc">${esc(e.greek.split(" · ")[0])}</span></button>`).join("");
    }).join("") || `<p class="lib-none">Nic takového v knihovně není.</p>`;
  }

  function step(dir) {
    const list = visible();
    const i = list.findIndex(e => e.id === current);
    const n = list[i + dir];
    if (n) show(n.id);
  }

  function show(id) {
    const e = byId(id);
    if (!e) return;
    current = id;
    const grp = D.groups.find(g => g.id === e.group);
    el.page.innerHTML = `
      <div class="lb-meta">${esc(grp.title)}</div>
      <h2 class="lb-entry-title">${esc(e.name)} <span class="lib-greek" lang="grc">${esc(e.greek)}</span></h2>
      <p class="lib-tag">${esc(e.tag)}</p>
      <div class="lb-text lib-text">${e.html}</div>
      ${e.ship ? `<div class="lib-ship"><b>Na palubě Hekaté</b><p>${e.ship}</p></div>` : ""}
      ${e.src ? `<p class="lib-src">Prameny: ${esc(e.src)}</p>` : ""}`;
    el.page.scrollTop = 0;
    renderList();
    const btn = el.list.querySelector(`[data-id="${id}"]`);
    if (btn) btn.scrollIntoView({ block: "nearest" });
    sfx("tick");
  }

  function init() { mount(); }
  function open(id) {
    el.box.classList.remove("hidden");
    show(id && byId(id) ? id : current);
    sfx("log");
    setTimeout(() => el.page.focus({ preventScroll: true }), 30);
  }
  /** Otevře heslo podle klíče systému lodi (roadmap.key). */
  function openFor(sysKey) {
    const e = D.entries.find(x => (x.sys || []).includes(sysKey));
    open(e ? e.id : "hekate");
  }
  function hasFor(sysKey) { return D.entries.some(x => (x.sys || []).includes(sysKey)); }
  function close() { el.box.classList.add("hidden"); }

  return { init, open, openFor, hasFor, close };
})();
