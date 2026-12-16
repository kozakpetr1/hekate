/* =========================================================
   Řídicí logika hry
   ========================================================= */
(function () {
  const $ = sel => document.querySelector(sel);
  const S = HEKATE.Save;
  const TOTAL = HEKATE.roadmap.length;

  let editor = null;          // CodeMirror nebo obal nad textarea
  let level = null;           // právě otevřená úroveň
  let selectedAvatar = HEKATE.Avatars.list[0].id;
  let errorLine = null;

  /* ---------------- start ---------------- */
  document.addEventListener("DOMContentLoaded", () => {
    HEKATE.IntroAnim.play(() => HEKATE.Ambient.start());   // ~5 s odlet lodi; pak zvuky lodi na pozadí
    ["#intro-sigil", "#top-sigil", "#modal-sigil"].forEach(s => $(s).innerHTML = HEKATE.sigil());
    buildAvatarPicker();
    $("#intro-form").addEventListener("submit", onIntroSubmit);
    $("#btn-import-intro").addEventListener("click", () => $("#import-file").click());
    $("#import-file").addEventListener("change", onImportFile);

    if (S.profile) enterDeck();
    else $("#screen-intro").classList.remove("hidden");

    if (location.protocol === "file:") warnFileProtocol();
    else bootPython();
  });

  /* ---------------- úvod ---------------- */
  function buildAvatarPicker() {
    const box = $("#avatar-picker");
    box.innerHTML = HEKATE.Avatars.list.map(a => `
      <button type="button" class="avatar-option${a.id === selectedAvatar ? " selected" : ""}" data-id="${a.id}">
        ${HEKATE.Avatars.svg(a.id)}
        <div class="a-name">${a.name}</div><div class="a-role">${a.role}</div>
      </button>`).join("");
    box.querySelectorAll(".avatar-option").forEach(b => b.addEventListener("click", () => {
      selectedAvatar = b.dataset.id;
      box.querySelectorAll(".avatar-option").forEach(x => x.classList.toggle("selected", x === b));
    }));
  }

  function onIntroSubmit(e) {
    e.preventDefault();
    const name = $("#player-name").value.trim();
    if (!name) return;
    S.setProfile(name, selectedAvatar);
    enterDeck();
    // nový kapitán: jednou ukaž průvodce „O hře“
    if (!S.hasFlag("guideSeen")) {
      S.flag("guideSeen");
      setTimeout(() => HEKATE.Guide.open(), 600);
    }
  }

  /* ---------------- palubní deska ---------------- */
  function enterDeck() {
    $("#screen-intro").classList.add("hidden");
    $("#screen-deck").classList.remove("hidden");

    $("#crew-avatar").innerHTML = HEKATE.Avatars.svg(S.profile.avatar);
    $("#crew-name").textContent = S.profile.name;

    if (!editor) setupEditor();
    setupUi();
    HEKATE.ShipMap.init($("#ship-map"), $("#ship-tooltip"), selectSystem);

    const start = Math.min(S.current, TOTAL);
    openLevel(HEKATE.levels[start] ? start : lastPlayable());
    updateHull();
    term(`Vítej na palubě, kapitáne ${S.profile.name}.`, "t-sys");
  }

  function lastPlayable() {
    let id = 1;
    for (const r of HEKATE.roadmap) if (HEKATE.levels[r.id] && S.isUnlocked(r.id)) id = r.id;
    return id;
  }

  let uiReady = false;
  function setupUi() {
    if (uiReady) return;
    uiReady = true;

    document.querySelectorAll(".tab").forEach(t => t.addEventListener("click", () => showTab(t.dataset.tab)));
    $("#btn-run").addEventListener("click", runCode);
    $("#btn-check").addEventListener("click", checkCode);
    $("#btn-reset-code").addEventListener("click", resetCode);
    $("#btn-copy-code").addEventListener("click", copyCode);
    $("#btn-save-code").addEventListener("click", saveCode);
    $("#btn-max-code").addEventListener("click", () => toggleMax());
    document.addEventListener("keydown", e => {
      if (e.key !== "Escape" || !document.querySelector(".col-right.code-max")) return;
      if (document.querySelector('[aria-modal="true"]:not(.hidden)')) return;   // Esc patří otevřenému oknu
      toggleMax(false);
    });
    $("#btn-clear").addEventListener("click", () => $("#terminal").innerHTML = "");
    $("#btn-reset").addEventListener("click", resetProfile);
    $("#btn-export").addEventListener("click", exportProgress);
    $("#btn-import").addEventListener("click", () => $("#import-file").click());
    $("#repl-form").addEventListener("submit", onRepl);
    HEKATE.Metis.init({
      getCode: () => editor.get(), isCompleted: id => S.isCompleted(id),
      onAsk: id => S.addMetis(id),
      onGoodQuestion: () => { S.addGoodQuestion(); HEKATE.Badges.check(); }, getAsked: id => S.getMetis(id),
      predicted: key => S.predicted(key), onPredict: (key, ok) => { S.setPredict(key, ok); HEKATE.Badges.check(); }
    });
    let metisFaceUrl = "";
    HEKATE.Cutscene.init({
      profile: () => S.profile,
      metisFace: () => {
        if (!metisFaceUrl && HEKATE.MetisFace) { const c = document.createElement("canvas"); HEKATE.MetisFace.draw(c, "open", 1); metisFaceUrl = c.toDataURL(); }
        return metisFaceUrl;
      }
    });
    HEKATE.Logbook.init({
      isUnlocked: id => S.isCompleted(id), isRead: id => S.isLogRead(id), markRead: id => S.markLogRead(id),
      playerName: () => S.profile ? S.profile.name : "",
      onChange: () => { updateLogBadge(); HEKATE.Badges.check(); }
    });
    $("#btn-log").addEventListener("click", () => HEKATE.Logbook.open());
    HEKATE.Library.init();
    HEKATE.Result.init({ save: S, onResetProfile: resetProfile });
    $("#btn-result").addEventListener("click", () => HEKATE.Result.open());
    $("#btn-library").addEventListener("click", () => HEKATE.Library.open());
    $("#level-greek").addEventListener("click", () => level && HEKATE.Library.openFor(HEKATE.roadmap[level.id - 1].key));
    HEKATE.Badges.init(S);
    $("#btn-badges").addEventListener("click", () => HEKATE.Badges.open());
    HEKATE.Sandbox.init({
      getCode: () => S.sandbox, setCode: v => S.setSandbox(v),
      onRun: () => { S.flag("sandbox"); HEKATE.Badges.check(); },
      onError: t => HEKATE.Badges.noteError(t)
    });
    $("#btn-sandbox").addEventListener("click", () => HEKATE.Sandbox.open());
    HEKATE.Simulator.init({
      isCompleted: id => S.isCompleted(id),
      stars: id => S.simStars(id), setStars: (id, n) => S.setSimStars(id, n),
      getCode: id => S.simCode(id), setCode: (id, c) => S.setSimCode(id, c),
      onError: t => HEKATE.Badges.noteError(t),
      onResult: () => HEKATE.Badges.check()
    });
    $("#btn-sim").addEventListener("click", () => HEKATE.Simulator.open());
    HEKATE.Sphinx.init({
      stars: id => S.sphinxStars(id), setStars: (id, n) => S.setSphinxStars(id, n),
      onDone: () => HEKATE.Badges.check()
    });
    $("#btn-sphinx").addEventListener("click", () => HEKATE.Sphinx.open());
    HEKATE.Guide.init();
    $("#btn-guide").addEventListener("click", () => HEKATE.Guide.open());
    updateLogBadge();
    $("#btn-sound").addEventListener("click", () => { HEKATE.Ambient.toggle(); showSoundState(); });
    showSoundState();
    $("#btn-view-toggle").addEventListener("click", () => { setShipCollapsed(false); showShipView($("#ship-map").classList.contains("hidden") ? "map" : "system"); });
    $("#btn-collapse").addEventListener("click", () => setShipCollapsed(!$(".ship-panel").classList.contains("collapsed")));
    setShipCollapsed(localStorage.getItem("hekate.shipPanel") === "collapsed", true);
  }

  function updateLogBadge() {
    const n = HEKATE.Logbook.unreadCount(), b = $("#log-badge");
    b.textContent = n;
    b.classList.toggle("hidden", !n);
  }

  /** Skryje / zobrazí horní levý panel (systém / mapa). Blok pod ním se posune nahoru. */
  function setShipCollapsed(on, instant) {
    const p = $(".ship-panel");
    if (instant) { p.classList.add("no-anim"); setTimeout(() => p.classList.remove("no-anim"), 50); }
    p.classList.toggle("collapsed", on);
    $("#btn-collapse").setAttribute("aria-expanded", !on);
    $("#btn-collapse").title = on ? "Zobrazit panel se systémem" : "Skrýt panel se systémem";
    $(".collapse-label").textContent = on ? "Zobrazit" : "Skrýt";
    localStorage.setItem("hekate.shipPanel", on ? "collapsed" : "open");
  }

  function showSoundState() {
    const b = $("#btn-sound"), on = HEKATE.Ambient.enabled();
    b.hidden = !HEKATE.Ambient.supported();
    b.textContent = on ? "🔊" : "🔇";
    b.classList.toggle("off", !on);
    b.setAttribute("aria-pressed", on);
  }

  /** Levý horní panel: "system" = detail opravovaného systému, "map" = celá loď (navigace). */
  function showShipView(mode) {
    const map = mode === "map";
    $("#ship-map").classList.toggle("hidden", !map);
    $("#map-legend").classList.toggle("hidden", !map);
    $("#system-view").classList.toggle("hidden", map);
    $("#btn-view-toggle").textContent = map ? "◂ Zpět na systém" : "⌖ Celá loď";
    $("#view-title").textContent = map ? "Schéma lodi" : (level && S.isCompleted(level.id) ? "Opravený systém" : "Systém se závadou");
  }

  /** Hlášení závady problikává jako porucha na monitoru, dokud systém není opravený. */
  function setAlarm(on) {
    $("#pane-damage").classList.toggle("is-fixed", !on);
    document.querySelector('.tab[data-tab="damage"]').classList.toggle("alarm", on);
  }

  function showTab(name) {
    document.querySelectorAll(".tab").forEach(t => t.classList.toggle("active", t.dataset.tab === name));
    document.querySelectorAll(".tab-pane").forEach(p => p.classList.toggle("active", p.dataset.pane === name));
  }

  function updateHull() {
    const n = S.completedCount();
    $("#hull-fill").style.width = (n / TOTAL * 100) + "%";
    $("#hull-text").textContent = `${n} / ${TOTAL}`;
  }

  /* ---------------- výběr systému ---------------- */
  function selectSystem(id) {
    const meta = HEKATE.roadmap.find(r => r.id === id);
    if (!S.isUnlocked(id)) {
      term(`Systém ${meta.name} je zatím nedostupný. Opravuj systémy postupně — nejdřív č. ${S.current}.`, "t-fail");
      return;
    }
    if (!HEKATE.levels[id]) {
      showModal("Data poškozena",
        `<p>Systém <b>${meta.name}</b> (${meta.role}) čeká na opravu, ale jeho diagnostika se teprve připravuje.</p>
         <p>Učivo: <code>${meta.concept}</code></p>`,
        [{ label: "Rozumím", primary: true }]);
      return;
    }
    openLevel(id);
  }

  function openLevel(id) {
    level = HEKATE.levels[id];
    const meta = HEKATE.roadmap.find(r => r.id === id);

    $("#level-badge").textContent = String(id).padStart(2, "0");
    $("#level-system").textContent = `${meta.name} · ${meta.role}`;
    $("#level-greek").textContent = meta.greek;
    $("#level-title").textContent = level.title;
    $("#file-name").textContent = level.file || `${meta.key}.py`;

    $("#pane-damage").innerHTML = level.damage;
    setAlarm(!S.isCompleted(id));
    $("#pane-theory").innerHTML = level.theory;
    $("#pane-task").innerHTML = `
      <ol class="task-list" id="task-list">${level.task.map(t => `<li>${t}</li>`).join("")}</ol>
      ${level.expected ? `<h3>Očekávaný výstup</h3><pre class="expected"><code>${escapeHtml(level.expected)}</code></pre>` : ""}
      ${S.isCompleted(id) ? `<p class="t-ok">✔ Tento systém už je opravený. Můžeš si ho vyzkoušet znovu.</p>` : ""}`;
    renderHints();
    HEKATE.Metis.setLevel(level);
    clearTimeout(openLevel.predictTimer);
    openLevel.predictTimer = setTimeout(() => HEKATE.Metis.offerPredict(), 4000);
    if (S.isCompleted(id)) markTasks(Infinity);
    showTab("damage");
    updateShareLock();

    setCode(S.getCode(id) ?? level.starterCode);
    clearErrorLine();
    HEKATE.ShipMap.update(id);
    HEKATE.SystemView.render($("#system-view"), meta, S.isCompleted(id));
    showShipView("system");
  }

  /* ---------------- nápovědy ---------------- */
  function renderHints() {
    const id = level.id;
    const shown = S.getHints(id);
    const all = level.hints;
    let html = all.slice(0, shown).map((h, i) => {
      const isSol = i === all.length - 1;
      return `<div class="hint${isSol ? " solution" : ""}">
        <div class="hint-head">${isSol ? "Řešení" : "Nápověda " + (i + 1)}</div>${h}</div>`;
    }).join("");

    if (shown < all.length) {
      const nextIsSol = shown === all.length - 1;
      html += `<p class="hint-locked">${shown === 0 ? "Zkus to nejdřív sám. Když se zasekneš, odhal nápovědu." : ""}</p>
        <button id="btn-hint" class="btn${nextIsSol ? " btn-ghost" : ""}" type="button">
          ${nextIsSol ? "Zobrazit řešení" : "Odhalit nápovědu " + (shown + 1) + " / " + (all.length - 1)}
        </button>`;
    }
    $("#pane-hints").innerHTML = html;
    $("#hint-count").textContent = shown ? `${Math.min(shown, all.length)}/${all.length}` : "";

    const btn = $("#btn-hint");
    if (btn) btn.addEventListener("click", () => {
      if (shown === all.length - 1 && !confirm("Opravdu zobrazit celé řešení? Nejvíc se naučíš, když na to přijdeš sám.")) return;
      S.revealHint(id);
      renderHints();
    });
  }

  /* ---------------- editor ---------------- */
  function setupEditor() {
    const ta = $("#code");
    const run = () => runCode(), check = () => checkCode();
    if (window.CodeMirror) {
      const cm = CodeMirror.fromTextArea(ta, {
        mode: "python", theme: "hekate", lineNumbers: true, indentUnit: 4, tabSize: 4,
        matchBrackets: true, lineWrapping: false,
        extraKeys: {
          "Tab": c => c.somethingSelected() ? c.indentSelection("add") : c.replaceSelection("    ", "end"),
          "Shift-Tab": c => c.indentSelection("subtract"),
          "Ctrl-Enter": run, "Cmd-Enter": run,
          "Shift-Ctrl-Enter": check, "Shift-Cmd-Enter": check
        }
      });
      cm.on("change", () => { clearErrorLine(); if (level) S.setCode(level.id, cm.getValue()); });
      cm.on("keydown", (c, e) => { if (e.key.length === 1 || e.key === "Backspace" || e.key === "Enter" || e.key === "Tab") HEKATE.Sfx.play("key"); });
      editor = {
        get: () => cm.getValue(),
        set: v => { clearErrorLine(); cm.setValue(v); cm.clearHistory(); },
        markLine: n => { cm.addLineClass(n - 1, "wrap", "cm-error-line"); cm.scrollIntoView({ line: n - 1, ch: 0 }, 60); },
        unmarkLine: n => cm.removeLineClass(n - 1, "wrap", "cm-error-line"),
        refresh: () => cm.refresh(), focus: () => cm.focus()
      };
      setTimeout(() => cm.refresh(), 50);
    } else { // záloha bez CodeMirroru
      ta.addEventListener("input", () => level && S.setCode(level.id, ta.value));
      ta.addEventListener("keydown", e => {
        if (e.key === "Enter" && e.ctrlKey) { e.preventDefault(); e.shiftKey ? check() : run(); }
        if (e.key === "Tab") { e.preventDefault(); document.execCommand("insertText", false, "    "); }
      });
      editor = { get: () => ta.value, set: v => ta.value = v, markLine() {}, unmarkLine() {}, refresh() {} };
    }
  }

  function setCode(v) { editor.set(v); }
  function clearErrorLine() { if (errorLine) { editor.unmarkLine(errorLine); errorLine = null; } }

  function resetCode() {
    if (!level) return;
    if (!confirm("Vrátit původní poškozený kód? Tvoje úpravy se ztratí.")) return;
    S.clearCode(level.id);
    setCode(level.starterCode);
    term("Kód obnoven do původního (poškozeného) stavu.", "t-sys");
  }

  /* ---------------- rozbalení, kopírování, stažení ---------------- */
  function toggleMax(on) {
    const col = $(".col-right");
    on = on ?? !col.classList.contains("code-max");
    col.classList.toggle("code-max", on);
    document.body.classList.toggle("code-max-on", on);
    const b = $("#btn-max-code");
    b.textContent = on ? "⤡" : "⤢";
    b.title = on ? "Zmenšit editor zpět (Esc)" : "Rozbalit editor na celou obrazovku";
    b.setAttribute("aria-pressed", on);
    HEKATE.Sfx.play("whoosh");
    // editor změnil velikost: přeměřit hned i po doběhnutí přechodu
    editor.refresh(); setTimeout(() => editor.refresh(), 260);
    if (editor.focus) editor.focus();
  }

  // Hotové řešení se dá sdílet až po opravě systému, ať si ho spolužáci jen tak nepředávají.
  function shareLocked() { return !level || !S.isCompleted(level.id); }
  function updateShareLock() {
    const lock = shareLocked();
    for (const [sel, what] of [["#btn-copy-code", "Kopírovat kód do schránky"], ["#btn-save-code", "Stáhnout kód jako soubor .py"]]) {
      const b = $(sel);
      b.classList.toggle("locked", lock);
      b.title = lock ? what + " – odemkne se po opravě systému" : what;
    }
  }
  function lockedMsg() {
    term("Kód si můžeš zkopírovat nebo stáhnout, až tento systém opravíš.", "t-sys");
  }

  function copyCode() {
    if (shareLocked()) return lockedMsg();
    HEKATE.CodeShare.copy(editor.get()).then(ok => {
      HEKATE.CodeShare.flash($("#btn-copy-code"), ok ? "✔" : "✖");
      term(ok ? "Kód zkopírován do schránky." : "Kopírování se nepovedlo. Označ kód (Ctrl+A) a zkopíruj ho ručně (Ctrl+C).", ok ? "t-ok" : "t-fail");
    });
  }

  function saveCode() {
    if (shareLocked()) return lockedMsg();
    const meta = HEKATE.roadmap.find(r => r.id === level.id);
    const nn = String(level.id).padStart(2, "0");
    const base = (level.file || meta.key + ".py").replace(/\.py$/, "");
    const file = HEKATE.CodeShare.download(`hekate-${nn}-${HEKATE.CodeShare.slug(base)}.py`, editor.get(), [
      `HEKATÉ · systém ${nn} ${meta.name} (${meta.role})`,
      level.title,
      S.profile && S.profile.name ? `Kapitán: ${S.profile.name}` : ""
    ]);
    HEKATE.CodeShare.flash($("#btn-save-code"), "✔");
    term("Kód uložen do souboru " + file + ". Spustíš ho i v běžném Pythonu.", "t-ok");
  }

  /* ---------------- terminál ---------------- */
  function term(text, cls = "t-out", html = false) {
    const el = document.createElement("div");
    el.className = "t-line " + cls;
    if (html) el.innerHTML = text; else el.textContent = text;
    $("#terminal").appendChild(el);
    $("#terminal").scrollTop = $("#terminal").scrollHeight;
    return el;
  }
  const sep = () => term("", "t-sep");

  function showError(err) {
    const where = err.line ? ` (řádek ${err.line})` : "";
    const type = err.type === "StepLimit" ? "Zastaveno" : err.type;
    term(`✖ ${type}${where}: ${err.message}`, "t-err");
    if (err.text) term("    " + err.text, "t-err");
    term(HEKATE.Py.explain(err), "t-explain", true);
    if (err.line) { clearErrorLine(); errorLine = err.line; editor.markLine(err.line); }
  }

  /* ---------------- běh a ověření ---------------- */
  function execute(quietOk) {
    if (!HEKATE.Py.ready()) { term("Jádro Pythonu se ještě načítá, chvíli strpení…", "t-sys"); return null; }
    clearErrorLine();
    sep();
    term(`$ python ${$("#file-name").textContent}`, "t-cmd");
    const res = HEKATE.Py.run(editor.get());
    if (res.output) term(res.output.replace(/\n$/, ""), "t-out");
    else if (!res.error) term("(program nic nevypsal)", "t-sys");
    if (res.error) { showError(res.error); HEKATE.Sfx.play("error"); HEKATE.Badges.noteError(res.error.type); }
    else if (!quietOk) HEKATE.Sfx.play("run");
    return res;
  }

  function runCode() {
    const res = execute();
    if (res) HEKATE.Metis.scan(!res.error);
    if (res && res.error) HEKATE.Metis.notify(false, "error");
  }

  function checkCode() {
    if (!level) return;
    const res = execute(true);
    if (!res) return;
    S.addAttempt(level.id);
    if (res.error) { term("⚒ Oprava se nezdařila – program skončil chybou.", "t-fail"); HEKATE.Metis.scan(false); HEKATE.Metis.notify(false, "error"); return; }

    const result = HEKATE.Py.check(level.check);
    if (!result.passed) {
      term("⚒ Diagnostika: " + result.message, "t-fail");
      if (result.task) markTasks(result.task);
      HEKATE.Sfx.play("fail");
      HEKATE.Metis.scan(false);
      HEKATE.Metis.notify(false, "fail");
      return;
    }
    markTasks(Infinity);
    HEKATE.Metis.notify(true);
    const wasDone = S.isCompleted(level.id);
    const stats = S.complete(level.id);
    term(`✔ Systém ${HEKATE.roadmap[level.id - 1].name} opraven!`, "t-ok");
    HEKATE.ShipMap.update(level.id);
    HEKATE.SystemView.repair();
    HEKATE.Sfx.play("repair");
    HEKATE.Badges.check();
    setAlarm(false);
    updateShareLock();
    showShipView("system");
    updateHull();
    const lvl = level;
    const after = () => celebrate(lvl, stats, wasDone);
    if (!wasDone && HEKATE.Cutscene.has(lvl.id) && HEKATE.Cutscene.autoplay())
      setTimeout(() => HEKATE.Cutscene.play(lvl.id, after), 1100);   // krátce animace v panelu, pak scéna
    else setTimeout(after, 1500);                                       // nejdřív ať je vidět animace opravy
  }

  function celebrate(lvl, stats, wasDone) {
    const meta = HEKATE.roadmap[lvl.id - 1];
    const next = HEKATE.roadmap[lvl.id];
    if (!next && !wasDone && S.completedCount() === TOTAL) return showFinale(lvl);
    const actions = [{ label: "Zůstat zde" }];
    if (next) actions.push({
      label: `Další systém: ${next.name} →`, primary: true,
      onClick: () => selectSystem(next.id)
    });
    if (!wasDone) { actions.splice(1, 0, { label: "📜 Číst deník", onClick: () => HEKATE.Logbook.open(lvl.id) }); updateLogBadge(); setTimeout(() => HEKATE.Sfx.play("log"), 350); }
    showModal(`${meta.name} opraven`,
      `${lvl.successText || ""}
       ${wasDone ? "" : `<p class="log-note">📜 Do lodního deníku přibyl záznam <b>${escapeHtml(HEKATE.Logbook.title(lvl.id) || "")}</b>.</p>`}
       ${wasDone ? "" : HEKATE.SimData.filter(m => m.unlock === lvl.id).map(m => `<p class="log-note sim-note">🎮 V simulátoru štítu se odemkla mise <b>${m.id} · ${escapeHtml(m.title)}</b>.</p>`).join("")}
       ${wasDone ? "" : `<div class="stats">
         <div><b>${S.completedCount()}/${TOTAL}</b>systémů</div>
         <div><b>${stats.attempts}</b>pokusů</div>
         <div><b>${stats.hintsUsed}</b>nápověd</div></div>`}`,
      actions);
  }

  /** Konec hry – všechny systémy opraveny. */
  function showFinale(lvl) {
    let pokusy = 0, napovedy = 0, bezNapovedy = 0, metis = 0;
    for (const r of HEKATE.roadmap) {
      pokusy += S.getAttempts(r.id);
      metis += S.getMetis(r.id);
      napovedy += S.getHints(r.id);
      if (S.getHints(r.id) === 0) bezNapovedy++;
    }
    $("#modal").classList.add("finale");
    showModal("Hekaté přistála",
      `${lvl.successText || ""}
       <p>Kapitáne <b>${escapeHtml(S.profile.name)}</b>, archa života splnila svůj úkol. Ze Země přivezla semena, včely,
       stromy i ryby a v Údolí Lété teď začíná první kolonie. Dokázal jsi to s palubním terminálem a Pythonem.</p>
       <div class="stats">
         <div><b>${TOTAL}/${TOTAL}</b>systémů</div>
         <div><b>${pokusy}</b>pokusů</div>
         <div><b>${napovedy}</b>nápověd</div>
         <div><b>${bezNapovedy}</b>bez nápovědy</div>
         <div><b>${metis}</b>dotazů na Métis</div>
       </div>
       <p class="finale-note">Prošel jsi: <code>print</code> · proměnné · datové typy · operátory · řetězce · podmínky ·
       logické operátory · seznamy · <code>for</code> · <code>while</code> · funkce · slovníky · výjimky · třídy ·
       <code>__init__</code> · zapouzdření · dědičnost · ABC · polymorfismus · kompozice · magické metody.</p>
       <p class="finale-note">Tip: ulož si postup přes <b>export</b> v horní liště.</p>`,
      [{ label: "📜 Poslední záznam deníku", onClick: () => { $("#modal").classList.remove("finale"); HEKATE.Logbook.open(lvl.id); } },
       { label: "Zpět na palubu", primary: true, onClick: () => $("#modal").classList.remove("finale") }]);
    updateLogBadge();
    HEKATE.Sfx.play("finale");
  }

  /** Úkoly před číslem failedTask označí jako splněné, failedTask jako aktuální. */
  function markTasks(failedTask) {
    document.querySelectorAll("#task-list li").forEach((li, i) => {
      li.classList.toggle("done", i + 1 < failedTask);
      li.classList.toggle("current", i + 1 === failedTask);
    });
  }

  /* ---------------- export / import ---------------- */
  function exportProgress() {
    const data = S.exportData();
    const blob = new Blob([JSON.stringify(data, null, 2)], { type: "application/json" });
    const safe = (S.profile.name || "kapitan").normalize("NFD").replace(/[^\w-]+/g, "_");
    const a = document.createElement("a");
    a.href = URL.createObjectURL(blob);
    a.download = `hekate-postup-${safe}-${new Date().toISOString().slice(0, 10)}.json`;
    document.body.appendChild(a); a.click(); a.remove();
    setTimeout(() => URL.revokeObjectURL(a.href), 1000);
    term("Postup uložen do souboru " + a.download + ".", "t-ok");
    S.flag("exported"); HEKATE.Badges.check();
  }

  function onImportFile(e) {
    const file = e.target.files[0];
    e.target.value = "";
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      try {
        const obj = JSON.parse(reader.result);
        const who = obj && obj.profile ? obj.profile.name : "?";
        const n = obj && obj.completed ? Object.keys(obj.completed).length : 0;
        if (S.profile && !confirm(`Načíst postup kapitána ${who} (opravených systémů: ${n})? Současný postup bude přepsán.`)) return;
        S.importData(obj);
        location.reload();
      } catch (err) {
        alert("Import se nezdařil: " + (err instanceof SyntaxError ? "soubor není platný JSON." : err.message));
      }
    };
    reader.readAsText(file, "utf-8");
  }

  function warnFileProtocol() {
    const st = $("#py-status");
    st.textContent = "Python nedostupný (spusť hru přes spustit-hru.bat)";
    st.className = "py-status error";
    showModal("Spusť hru přes spouštěč",
      `<p>Hra je otevřená přímo ze souboru. Prohlížeč v tomto režimu nedovolí načíst palubní Python.</p>
       <p>Zavři tuto stránku a spusť soubor <b>spustit-hru.bat</b> ve složce hry. Hra se otevře
       v prohlížeči na adrese <code>http://localhost:8123</code> a poběží i bez internetu.</p>`,
      [{ label: "Rozumím", primary: true }]);
  }

  /* ---------------- REPL ---------------- */
  function onRepl(e) {
    e.preventDefault();
    const input = $("#repl-input");
    const line = input.value;
    if (!line.trim()) return;
    input.value = "";
    term(">>> " + line, "t-cmd");
    const res = HEKATE.Py.repl(line);
    if (res.output) term(res.output.replace(/\n$/, ""), "t-out");
    if (res.error) {
      term(`✖ ${res.error.type}: ${res.error.message}`, "t-err");
      term(HEKATE.Py.explain(res.error), "t-explain", true);
    }
  }

  /* ---------------- Python ---------------- */
  async function bootPython() {
    const st = $("#py-status");
    try {
      const v = await HEKATE.Py.init();
      st.textContent = `Python ${v ? "· Pyodide " + v : ""} připraven`;
      st.className = "py-status ready";
      $("#repl-input").disabled = false;
      term("Palubní jádro Pythonu je online.", "t-sys");
    } catch (err) {
      console.error(err);
      st.textContent = "Python nedostupný";
      st.className = "py-status error";
      term("Nepodařilo se načíst Python: " + err.message, "t-err");
    }
  }

  /* ---------------- modal ---------------- */
  function showModal(title, body, actions) {
    $("#modal-title").textContent = title;
    $("#modal-body").innerHTML = body;
    const box = $("#modal-actions");
    box.innerHTML = "";
    actions.forEach(a => {
      const b = document.createElement("button");
      b.className = "btn" + (a.primary ? " btn-primary" : " btn-ghost");
      b.textContent = a.label;
      b.addEventListener("click", () => { $("#modal").classList.add("hidden"); a.onClick && a.onClick(); });
      box.appendChild(b);
    });
    $("#modal").classList.remove("hidden");
  }

  function resetProfile() {
    if (!confirm("Smazat profil i celý postup a začít znovu? Tip: nejdřív si postup ulož přes „export“.")) return;
    S.reset();
    location.reload();
  }

  function escapeHtml(s) {
    return s.replace(/[&<>"]/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]));
  }
})();
