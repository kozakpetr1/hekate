/* =========================================================
   ODZNAKY — motivační vyznamenání kapitána
   Podmínky se vyhodnocují z uloženého postupu (storage.js),
   takže fungují i po importu. Odznaky získané „zpětně“ (při
   načtení hry) se přidají potichu, nové se ohlásí oznámením.
   ========================================================= */
window.HEKATE = window.HEKATE || {};

HEKATE.Badges = (function () {
  let S = null, el = {};

  const done = id => S.isCompleted(id);
  const range = (a, b) => Array.from({ length: b - a + 1 }, (_, i) => a + i);
  const allDone = ids => ids.every(done);
  const doneList = () => HEKATE.roadmap.map(r => r.id).filter(done);
  const firstTry = id => done(id) && S.getAttempts(id) <= 1 && S.getHints(id) === 0;
  const errorTypes = () => Object.keys(S.flags || {}).filter(k => k.startsWith("err:")).length;

  /* Skupina: learn = osnova, skill = dovednost a přístup */
  const LIST = [
    { id: "jiskra",   group: "learn", icon: "✦", name: "První jiskra", greek: "Σπινθήρ",
      desc: "Oprav první systém lodi.", test: () => doneList().length >= 1 },
    { id: "zaklady",  group: "learn", icon: "Α", name: "Abeceda Pythonu", greek: "Ἀλφάβητος",
      desc: "Oprav systémy 1–7: výpis, proměnné, typy, operátory, řetězce a podmínky.", test: () => allDone(range(1, 7)) },
    { id: "proudy",   group: "learn", icon: "↻", name: "Pán proudů", greek: "Ῥεῦμα",
      desc: "Oprav systémy 8–10: seznamy a cykly for a while.", test: () => allDone(range(8, 10)) },
    { id: "stavitel", group: "learn", icon: "ƒ", name: "Stavitel funkcí", greek: "Τέκτων",
      desc: "Oprav systémy 11–13: funkce, slovníky a výjimky.", test: () => allDone(range(11, 13)) },
    { id: "architekt",group: "learn", icon: "⌂", name: "Objektový architekt", greek: "Ἀρχιτέκτων",
      desc: "Oprav systémy 14–20: třídy, zapouzdření, dědičnost, ABC, polymorfismus a kompozice.", test: () => allDone(range(14, 20)) },
    { id: "kybernetes",group: "learn", icon: "☸", name: "Kormidelník", greek: "Κυβερνήτης",
      desc: "Oprav všech 21 systémů a doveď Hekaté k Údolí Lété.", test: () => doneList().length >= HEKATE.roadmap.length },

    { id: "napoprve", group: "skill", icon: "◎", name: "Napoprvé", greek: "Εὐστοχία",
      desc: "Oprav systém na první pokus a bez nápovědy.", test: () => doneList().some(firstTry) },
    { id: "moirai",   group: "skill", icon: "⫴", name: "Tři Moiry", greek: "Μοῖραι",
      desc: "Oprav tři systémy po sobě, každý na první pokus a bez nápovědy.",
      test: () => range(1, HEKATE.roadmap.length - 2).some(i => firstTry(i) && firstTry(i + 1) && firstTry(i + 2)) },
    { id: "samostatny", group: "skill", icon: "☉", name: "Vlastní hlavou", greek: "Αὐτάρκεια",
      desc: "Oprav 7 systémů, aniž bys otevřel jedinou nápovědu.", test: () => doneList().filter(id => S.getHints(id) === 0).length >= 7 },
    { id: "herakles", group: "skill", icon: "♆", name: "Héraklova vytrvalost", greek: "Ἡρακλῆς",
      desc: "Nevzdej to: oprav systém, i když to vyšlo až na pátý pokus nebo později.", test: () => doneList().some(id => S.getAttempts(id) >= 5) },
    { id: "lovec",    group: "skill", icon: "⚠", name: "Lovec chyb", greek: "Θηρευτής",
      desc: "Setkej se s pěti různými druhy chyb (NameError, TypeError…). Chyba je učitel.", test: () => errorTypes() >= 5 },
    { id: "sokrates", group: "skill", icon: "?", name: "Sókratův žák", greek: "Σωκράτης",
      desc: "Polož Métis dotaz, který splní všechna tři kritéria: kontext, konkrétnost a cíl.", test: () => S.goodQuestions >= 1 },
    { id: "dialektik",group: "skill", icon: "⁇", name: "Dialektik", greek: "Διαλεκτικός",
      desc: "Polož Métis pět výborných dotazů (3/3).", test: () => S.goodQuestions >= 5 },
    { id: "daidalos", group: "skill", icon: "⚙", name: "Daidalova dílna", greek: "Δαίδαλος",
      desc: "Vyzkoušej si vlastní program v pískovišti.", test: () => S.hasFlag("sandbox") },
    { id: "kronikar", group: "skill", icon: "✎", name: "Kronikář", greek: "Χρονογράφος",
      desc: "Přečti 10 záznamů lodního deníku.", test: () => S.logReadCount() >= 10 },
    { id: "pythie",   group: "skill", icon: "◈", name: "Delfská Pýthie", greek: "Πυθία",
      desc: "Správně předpověz výstup kódu v „Co se stane?“ desetkrát – na první tip.", test: () => S.predictCorrect() >= 10 },
    { id: "perseus",  group: "skill", icon: "⛉", name: "Perseův štít", greek: "Περσεύς",
      desc: "Dokonči první misi v simulátoru štítu.", test: () => HEKATE.SimData.some(m => S.simStars(m.id) >= 1) },
    { id: "egida",    group: "skill", icon: "⬡", name: "Egida", greek: "Αἰγίς",
      desc: "Získej ve všech misích simulátoru tři hvězdy.", test: () => HEKATE.SimData.every(m => S.simStars(m.id) >= 3) },
    { id: "sfinx",    group: "skill", icon: "✦", name: "Sfinžina hádanka", greek: "Σφίγξ",
      desc: "Dokonči u Sfingy libovolný okruh aspoň na jednu hvězdu.", test: () => HEKATE.SphinxData.topics.concat([{ id: "mix" }]).some(t => S.sphinxStars(t.id) >= 1) },
    { id: "oidipus",  group: "skill", icon: "✧", name: "Oidipús", greek: "Οἰδίπους",
      desc: "Získej u Sfingy ve všech okruzích aspoň dvě hvězdy.", test: () => HEKATE.SphinxData.topics.every(t => S.sphinxStars(t.id) >= 2) },
    { id: "mnemosyne",group: "skill", icon: "⎘", name: "Mnémosyné", greek: "Μνημοσύνη",
      desc: "Ulož si postup do souboru přes „export“.", test: () => S.hasFlag("exported") }
  ];

  const esc = s => String(s).replace(/[&<>"]/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]));

  /* ---------------- vyhodnocení ---------------- */
  /** Projde podmínky a udělí nové odznaky. silent = bez oznámení. Vrací nově získané. */
  function check(silent) {
    if (!S || !S.profile) return [];
    const fresh = [];
    for (const b of LIST) {
      if (S.hasBadge(b.id)) continue;
      let ok = false;
      try { ok = b.test(); } catch (e) { ok = false; }
      if (ok) { S.earnBadge(b.id); fresh.push(b); }
    }
    if (fresh.length && !silent) fresh.forEach((b, i) => setTimeout(() => toast(b), 600 + i * 2600));
    updateButton();
    return fresh;
  }

  /** Zaznamená druh chyby (pro odznak Lovec chyb). */
  function noteError(type) {
    if (!type || type === "StepLimit" || !S) return;
    S.flag("err:" + type);
    check();
  }

  /* ---------------- UI ---------------- */
  function mount() {
    const toastBox = document.createElement("div");
    toastBox.className = "badge-toasts";
    toastBox.setAttribute("aria-live", "polite");
    document.body.appendChild(toastBox);

    const box = document.createElement("div");
    box.className = "badges-dlg hidden";
    box.setAttribute("role", "dialog");
    box.setAttribute("aria-modal", "true");
    box.setAttribute("aria-label", "Odznaky");
    box.innerHTML = `
      <div class="badges-card panel">
        <header class="lb-head">
          <div>
            <div class="lb-title">Odznaky <span lang="grc">Τιμαί</span></div>
            <div class="lb-sub"></div>
          </div>
          <button type="button" class="lb-close" aria-label="Zavřít (Esc)" title="Zavřít (Esc)">×</button>
        </header>
        <div class="badges-body"></div>
      </div>`;
    document.body.appendChild(box);
    el = { toastBox, box, body: box.querySelector(".badges-body"), sub: box.querySelector(".lb-sub") };
    box.addEventListener("click", e => { if (e.target === box) close(); });
    box.querySelector(".lb-close").addEventListener("click", close);
    document.addEventListener("keydown", e => { if (e.key === "Escape" && !box.classList.contains("hidden")) close(); });
  }

  function medal(b, earned) {
    return `<div class="badge-medal ${earned ? "earned" : "locked"} g-${b.group}" aria-hidden="true"><span>${b.icon}</span></div>`;
  }

  function render() {
    const n = LIST.filter(b => S.hasBadge(b.id)).length;
    el.sub.textContent = `Získáno ${n} z ${LIST.length}`;
    const section = (group, title) => `
      <h3 class="badges-h">${title}</h3>
      <div class="badges-grid">${LIST.filter(b => b.group === group).map(b => {
        const on = S.hasBadge(b.id), d = S.badgeDate(b.id);
        return `<div class="badge-card ${on ? "earned" : "locked"}">
          ${medal(b, on)}
          <div class="badge-info">
            <div class="badge-name">${esc(b.name)} <span lang="grc">${b.greek}</span></div>
            <div class="badge-desc">${esc(b.desc)}</div>
            ${on && d ? `<div class="badge-date">získáno ${new Date(d).toLocaleDateString("cs-CZ")}</div>` : ""}
          </div></div>`;
      }).join("")}</div>`;
    el.body.innerHTML = section("learn", "Cesta lodí – osnova") + section("skill", "Dovednosti a přístup");
  }

  function toast(b) {
    const t = document.createElement("div");
    t.className = "badge-toast";
    t.innerHTML = `${medal(b, true)}<div><div class="bt-kicker">Nový odznak</div>
      <div class="bt-name">${esc(b.name)}</div><div class="bt-desc">${esc(b.desc)}</div></div>`;
    t.addEventListener("click", () => { t.remove(); open(); });
    el.toastBox.appendChild(t);
    HEKATE.Sfx && HEKATE.Sfx.play("badge");
    setTimeout(() => t.classList.add("out"), 6500);
    setTimeout(() => t.remove(), 7200);
  }

  function updateButton() {
    const b = document.querySelector("#btn-badges .badge-count");
    if (b && S) b.textContent = LIST.filter(x => S.hasBadge(x.id)).length;
  }

  function open() { render(); el.box.classList.remove("hidden"); }
  function close() { el.box.classList.add("hidden"); }

  function init(storage) { S = storage; mount(); check(true); }

  return { init, check, noteError, open, close, list: LIST };
})();
