/* =========================================================
   VÝSLEDEK DO SOUTĚŽE (🏆 v horní liště)
   Žák zadá jméno, příjmení a kód soutěže od učitele, uvidí
   rozpis bodů a uloží soubor s podepsaným kódem do sdílené
   složky. Výsledková listina (vysledky.html) složku sleduje.
   ========================================================= */
window.HEKATE = window.HEKATE || {};

HEKATE.Result = (function () {
  const RC = HEKATE.ResultCode;
  let S, el = {}, onResetProfile = () => {};

  const esc = s => String(s).replace(/[&<>"]/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]));

  function mount() {
    const box = document.createElement("div");
    box.className = "logbook result-dlg hidden";
    box.setAttribute("role", "dialog");
    box.setAttribute("aria-modal", "true");
    box.setAttribute("aria-label", "Výsledek do soutěže");
    box.innerHTML = `
      <div class="logbook-card result-card panel">
        <header class="lb-head">
          <div>
            <div class="lb-title">Výsledek do soutěže</div>
            <div class="lb-sub">Body se počítají z celé dosavadní hry</div>
          </div>
          <button type="button" class="lb-close" aria-label="Zavřít (Esc)" title="Zavřít (Esc)">×</button>
        </header>
        <div class="res-body">
          <form class="res-form" autocomplete="off">
            <label>Jméno<input name="first" required maxlength="40" spellcheck="false"></label>
            <label>Příjmení<input name="last" required maxlength="40" spellcheck="false"></label>
            <label>Kód soutěže <small>(napíše učitel)</small><input name="contest" required maxlength="20" spellcheck="false"></label>
          </form>
          <table class="res-score"></table>
          <div class="res-actions">
            <button type="button" class="btn btn-primary res-send">📤 Poslat výsledek</button>
            <button type="button" class="btn btn-ghost res-copy" title="Kód pro ruční vložení do listiny">⧉ Kopírovat kód</button>
          </div>
          <p class="res-msg" aria-live="polite"></p>
          <div class="res-after hidden">
            <p>Končíš a k počítači přijde další žák? Smaž svůj profil, ať začíná od nuly.</p>
            <button type="button" class="btn btn-ghost res-reset">Smazat profil a skončit</button>
          </div>
        </div>
      </div>`;
    document.body.appendChild(box);
    el = { box, form: box.querySelector(".res-form"), table: box.querySelector(".res-score"),
      msg: box.querySelector(".res-msg"), after: box.querySelector(".res-after") };

    box.addEventListener("click", e => { if (e.target === box) close(); });
    box.querySelector(".lb-close").addEventListener("click", close);
    box.querySelector(".res-send").addEventListener("click", send);
    box.querySelector(".res-copy").addEventListener("click", e => copy(e.currentTarget));
    box.querySelector(".res-reset").addEventListener("click", () => { close(); onResetProfile(); });
    el.form.addEventListener("submit", e => { e.preventDefault(); send(); });
    el.form.addEventListener("input", () => { el.msg.textContent = ""; el.msg.className = "res-msg"; });
    document.addEventListener("keydown", e => { if (e.key === "Escape" && !box.classList.contains("hidden")) close(); });
  }

  function info() {
    const f = el.form.elements;
    return { first: f.first.value.trim(), last: f.last.value.trim(), contest: f.contest.value.trim() };
  }

  function renderScore() {
    const r = RC.fromSave(S, { first: "", last: "", contest: "" });
    const p = RC.score(r);
    const row = (a, b, c) => `<tr><td>${a}</td><td>${b}</td><td>${c}</td></tr>`;
    el.table.innerHTML =
      row("Opravené systémy", `${p.systems} / 21`, p.sysPts) +
      row(`<span class="res-sub">pokusy navíc · nápovědy</span>`, `<span class="res-sub">${p.extraAttempts} · ${p.hints}</span>`, "") +
      row("Odznaky", `${p.badges} × 20`, p.badgePts) +
      row("Hvězdy ze simulátoru a Sfingy", `${p.stars} × 5`, p.starPts) +
      `<tr class="res-total"><td>Celkem</td><td></td><td>${p.total} b.</td></tr>`;
    el.table.title = "Systém: 100 bodů, −10 za každý další pokus (nejvýš −40), −15 za nápovědu, vždy aspoň 30.";
  }

  function build() {
    const i = info();
    const f = el.form.elements;
    if (!i.first) { f.first.focus(); return say("Vyplň jméno.", "err"); }
    if (!i.last) { f.last.focus(); return say("Vyplň příjmení.", "err"); }
    if (!RC.normContest(i.contest)) { f.contest.focus(); return say("Vyplň kód soutěže, který napsal učitel.", "err"); }
    S.setContestant(i);
    const r = RC.fromSave(S, i);
    return { r, code: RC.encode(r), score: RC.score(r) };
  }

  function say(text, kind) { el.msg.textContent = text; el.msg.className = "res-msg" + (kind ? " " + kind : ""); return null; }

  async function send() {
    const b = build();
    if (!b) return;
    const slug = HEKATE.CodeShare.slug;
    const name = `hekate-${slug(b.r.p)}-${slug(b.r.j)}.txt`;
    const text = `HEKATÉ – výsledek do soutěže ${b.r.c}\r\n${b.r.j} ${b.r.p} (kapitán ${b.r.k})\r\n` +
      `Body: ${b.score.total} · opravené systémy: ${b.score.systems}/21\r\n\r\n${b.code}\r\n`;
    if (window.showSaveFilePicker) {
      try {
        const h = await showSaveFilePicker({ suggestedName: name, id: "hekate-vysledky",
          types: [{ description: "Výsledek hry Hekaté", accept: { "text/plain": [".txt"] } }] });
        const w = await h.createWritable(); await w.write(text); await w.close();
        say(`Výsledek ${b.score.total} b. je uložený v souboru ${h.name}. Pokud jsi ho neuložil do složky, kterou určil učitel, ulož ho znovu tam.`, "ok");
      } catch (e) {
        if (e && e.name === "AbortError") return say("Ukládání zrušeno. Soubor ulož do složky, kterou určil učitel.");
        return say("Soubor se nepodařilo uložit: " + e.message, "err");
      }
    } else {
      const a = document.createElement("a");
      a.href = URL.createObjectURL(new Blob([text], { type: "text/plain;charset=utf-8" }));
      a.download = name; document.body.appendChild(a); a.click(); a.remove();
      setTimeout(() => URL.revokeObjectURL(a.href), 2000);
      say(`Soubor ${name} je ve Stažených souborech. Přesuň ho do složky, kterou určil učitel.`, "ok");
    }
    el.after.classList.remove("hidden");
    HEKATE.Sfx && HEKATE.Sfx.play("repair");
  }

  async function copy(btn) {
    const b = build();
    if (!b) return;
    const ok = await HEKATE.CodeShare.copy(b.code);
    HEKATE.CodeShare.flash(btn, ok ? "✓ Zkopírováno" : "Nejde kopírovat");
    if (ok) { say(`Kód (${b.score.total} b.) je ve schránce. Pošli ho učiteli.`, "ok"); el.after.classList.remove("hidden"); }
  }

  function open() {
    const f = el.form.elements, c = S.contestant || {};
    f.first.value = c.first || ""; f.last.value = c.last || ""; f.contest.value = c.contest || "";
    el.after.classList.add("hidden"); say("");
    renderScore();
    el.box.classList.remove("hidden");
    setTimeout(() => (f.first.value ? el.box.querySelector(".res-send") : f.first).focus(), 30);
  }
  function close() { el.box.classList.add("hidden"); }

  function init(opts) { S = opts.save; onResetProfile = opts.onResetProfile || onResetProfile; mount(); }

  return { init, open, close };
})();
