/* =========================================================
   SIMULÁTOR ŠTÍTU AIGIS
   Nepovinné mise mimo 21 oprav. Hráč napíše program, který
   v každém kole vybere sektor štítu; simulátor ho spustí
   v Pyodide pro všechna kola najednou (záznam rozhodnutí)
   a pak průlet přehraje jako animaci.
   Hodnocení je relativní: 3 ★ = tak dobře, jak to vůbec šlo.
   ========================================================= */
window.HEKATE = window.HEKATE || {};

HEKATE.Simulator = (function () {
  let ctx = null, el = {}, editor = null, cur = null, defined = false, play = null, errLine = null;
  const D = () => HEKATE.SimData;
  const SECT = () => HEKATE.SimData.SECT;
  const sec = y => HEKATE.SimData.sec(y);
  const sfx = n => HEKATE.Sfx && HEKATE.Sfx.play(n);
  const esc = s => String(s).replace(/[&<>"]/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]));
  const NS = "http://www.w3.org/2000/svg";
  const SECT_NAME = { horni: "horní", stredni: "střední", dolni: "dolní" };

  /* ---------- Python: spuštění programu pro všechna kola ---------- */
  const PY = String.raw`
_HK_SIM_SECT = ("horni", "stredni", "dolni")

def _hk_sim_val(v):
    if isinstance(v, str):
        return {"v": v}
    return {"bad": repr(v)}

def _hk_sim_go(source, spec, res, buf):
    try:
        code = compile(source, "<hekate>", "exec")
    except SyntaxError as e:
        res["error"] = _hk_error(e)
        return
    base = {"__name__": "__main__"}
    if spec.get("setup"):
        exec(spec["setup"], base)
    energy = spec.get("energy")
    fn = None
    ns = dict(base)
    if spec["mode"] == "func":
        try:
            _hk_traced(lambda: exec(code, ns))
        except BaseException as e:
            res["error"] = _hk_error(e)
            return
        fn = ns.get("stit")
        if not callable(fn):
            res["error"] = {"type": "SimError", "message": "V programu chybí funkce stit(...).", "line": None}
            return
    for i, data in enumerate(spec["rounds"]):
        start = len(buf.getvalue())
        try:
            if fn is not None:
                arg = data["asteroidy"]
                if spec.get("objects"):
                    objs = []
                    for a in arg:
                        cls = ns.get(a["cls"])
                        if cls is None:
                            raise NameError("name '%s' is not defined" % a["cls"])
                        objs.append(cls(a["vyska"], a["velikost"]))
                    arg = objs
                val = _hk_traced(lambda: fn(arg))
                r = _hk_sim_val(val)
            else:
                rns = dict(base)
                rns.update(data)
                if energy is not None:
                    rns["energie"] = energy
                _hk_traced(lambda: exec(code, rns))
                r = _hk_sim_val(rns["stit"]) if "stit" in rns else {"missing": True}
        except BaseException as e:
            err = _hk_error(e)
            err["round"] = i + 1
            res["error"] = err
            res["rounds"].append({"out": buf.getvalue()[start:start + 2000]})
            return
        r["out"] = buf.getvalue()[start:start + 2000]
        if energy is not None:
            r["energie"] = energy
            if r.get("v") in _HK_SIM_SECT and energy > 0:
                energy -= 1
        res["rounds"].append(r)

def _hk_sim(source, spec_json):
    spec = json.loads(spec_json)
    res = {"rounds": [], "error": None}
    buf = io.StringIO()
    old = (sys.stdout, sys.stderr)
    sys.stdout = buf
    sys.stderr = buf
    try:
        _hk_sim_go(source, spec, res, buf)
    finally:
        sys.stdout, sys.stderr = old
    return json.dumps(res)
`;

  /* ---------- náhoda se semínkem (každý průlet jiný) ---------- */
  function mulberry32(a) {
    return function () {
      a |= 0; a = a + 0x6D2B79F5 | 0;
      let t = Math.imul(a ^ a >>> 15, 1 | a);
      t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t;
      return ((t ^ t >>> 14) >>> 0) / 4294967296;
    };
  }

  /* ---------- hodnocení ---------- */
  function evaluate(m, rounds, decide) {
    let energy = m.energy ?? null, dmg = 0, naive = 0;
    const ev = rounds.map((r, i) => {
      const d = decide(i);
      const on = SECT().includes(d) && (energy === null || energy > 0);
      const before = energy;
      if (on && energy !== null) energy--;
      let rd = 0;
      const blocked = r.truth.map(a => {
        const b = on && sec(a.y) === d;
        naive += a.w;
        if (!b) rd += a.w;
        return b;
      });
      dmg += rd;
      return { d, on, blocked, dmg: rd, energyBefore: before, energy };
    });
    return { dmg, naive, ev };
  }
  function grade(m, rounds, decisions) {
    const me = evaluate(m, rounds, i => decisions[i]);
    const best = evaluate(m, rounds, i => m.best(rounds[i].view));
    const span = me.naive - best.dmg;
    const score = span <= 0 ? (me.dmg <= best.dmg ? 1 : 0) : Math.max(0, Math.min(1, (me.naive - me.dmg) / span));
    const stars = score >= .999 ? 3 : score >= .9 ? 2 : score >= .75 ? 1 : 0;
    const hull = d => me.naive ? Math.round(100 * (1 - d / me.naive)) : 100;
    return { me, best, stars, score, hull: hull(me.dmg), bestHull: hull(best.dmg) };
  }

  /* ---------- zápis hodnot tak, jak by je vypsal Python ---------- */
  function pyRepr(v) {
    if (typeof v === "string") return JSON.stringify(v);
    if (Array.isArray(v)) return "[" + v.map(pyRepr).join(", ") + "]";
    if (v && typeof v === "object") {
      if (v.cls) return `${v.cls}(vyska=${v.vyska}, velikost=${v.velikost})`;
      return "{" + Object.entries(v).map(([k, x]) => `${JSON.stringify(k)}: ${pyRepr(x)}`).join(", ") + "}";
    }
    return String(v);
  }
  function viewText(m, view, energy) {
    const parts = Object.entries(view).map(([k, v]) => `${k} = ${pyRepr(v)}`);
    if (m.energy != null && energy != null) parts.push(`energie = ${energy}`);
    return parts.join(" · ");
  }

  /* ================= DOM ================= */
  function mount() {
    const box = document.createElement("div");
    box.className = "sim-dlg hidden";
    box.setAttribute("role", "dialog");
    box.setAttribute("aria-modal", "true");
    box.setAttribute("aria-label", "Simulátor štítu");
    box.innerHTML = `
      <div class="sim-card panel editor-panel">
        <header class="lb-head">
          <div>
            <div class="lb-title">Simulátor štítu <span lang="grc">Αἰγίς</span></div>
            <div class="lb-sub">Tréninkové průlety pásem asteroidů · nepovinné mise · každý průlet je jiný</div>
          </div>
          <button type="button" class="lb-close" aria-label="Zavřít (Esc)" title="Zavřít (Esc)">×</button>
        </header>
        <div class="sim-body">
          <nav class="sim-list" aria-label="Mise"></nav>
          <div class="sim-left">
            <div class="sim-brief"></div>
            <div class="editor-wrap sim-editor"><textarea class="sim-code" spellcheck="false"></textarea></div>
            <div class="sim-tools">
              <button type="button" class="btn btn-ghost sim-reset" title="Vrátit výchozí kód mise">Výchozí kód</button>
              <button type="button" class="btn btn-ghost btn-icon sim-copy" title="Kopírovat kód do schránky" aria-label="Kopírovat kód">⧉</button>
              <button type="button" class="btn btn-ghost btn-icon sim-save" title="Stáhnout kód jako soubor .py" aria-label="Stáhnout kód">⤓</button>
              <span class="sb-spacer"></span>
              <button type="button" class="btn sim-run" title="Spustit průlet (Ctrl+Enter)">▶ Spustit průlet</button>
            </div>
          </div>
          <div class="sim-right">
            <div class="sim-hud"><span class="sim-round">Kolo –</span><span class="sim-hullv">Trup 100 %</span><span class="sim-energy"></span>
              <span class="sb-spacer"></span>
              <button type="button" class="link-btn sim-speed" title="Rychlost přehrávání">rychlost 1×</button>
              <button type="button" class="link-btn sim-skip" disabled>přeskočit ▸▸</button></div>
            <div class="sim-arena">
              <svg viewBox="0 0 640 300" preserveAspectRatio="xMidYMid meet" aria-hidden="true">
                <g class="sim-stars"></g>
                <g class="sim-bands"></g>
                <path class="sim-hull" d="M0 14 Q74 36 86 150 Q74 264 0 286 Z"/>
                <path class="sim-hull-ln" d="M0 60 Q54 74 62 150 Q54 226 0 240 M0 150 H64"/>
                <rect class="sim-hullflash" x="0" y="0" width="92" height="300"/>
                <g class="sim-segs"></g>
                <g class="sim-rocks"></g>
                <g class="sim-fx"></g>
              </svg>
              <div class="sim-result hidden"></div>
            </div>
            <div class="sim-now"></div>
            <div class="sim-log terminal" aria-live="polite"></div>
          </div>
        </div>
      </div>`;
    document.body.appendChild(box);
    el = {
      box, list: box.querySelector(".sim-list"), brief: box.querySelector(".sim-brief"), ta: box.querySelector(".sim-code"),
      run: box.querySelector(".sim-run"), svg: box.querySelector("svg"), rocks: box.querySelector(".sim-rocks"),
      fx: box.querySelector(".sim-fx"), segs: box.querySelector(".sim-segs"), log: box.querySelector(".sim-log"),
      now: box.querySelector(".sim-now"), result: box.querySelector(".sim-result"), round: box.querySelector(".sim-round"),
      hullv: box.querySelector(".sim-hullv"), energy: box.querySelector(".sim-energy"), skip: box.querySelector(".sim-skip"),
      speed: box.querySelector(".sim-speed"), flash: box.querySelector(".sim-hullflash")
    };
    drawArena();
    box.addEventListener("click", e => { if (e.target === box) close(); });
    box.querySelector(".lb-close").addEventListener("click", close);
    el.run.addEventListener("click", run);
    el.skip.addEventListener("click", () => play && finish(true));
    el.speed.addEventListener("click", () => {
      speed = speed === 1 ? 3 : 1;
      el.speed.textContent = `rychlost ${speed}×`;
    });
    box.querySelector(".sim-reset").addEventListener("click", () => {
      if (!cur || !confirm("Vrátit výchozí kód mise? Tvůj kód se přepíše.")) return;
      editor.set(cur.starter);
    });
    box.querySelector(".sim-copy").addEventListener("click", e => {
      const btn = e.currentTarget;
      HEKATE.CodeShare.copy(editor.get()).then(ok => HEKATE.CodeShare.flash(btn, ok ? "✔" : "✖"));
    });
    box.querySelector(".sim-save").addEventListener("click", e => {
      if (!cur) return;
      HEKATE.CodeShare.download(`hekate-simulator-${cur.id}-${HEKATE.CodeShare.slug(cur.title)}.py`, editor.get(), [
        `HEKATÉ · Simulátor štítu · mise ${cur.id}: ${cur.title}`,
        ...(cur.mode === "func"
          ? ["Pozor: funkci stit() volá simulátor a dodává jí data o asteroidech" + (cur.objects ? " (i třídy Teleso, Kamen, Led)." : "."),
             "Mimo hru ji musíš zavolat sám, např. print(stit(...))."]
          : ["Pozor: data o asteroidech (např. proměnnou " + (cur.id === 3 ? "asteroidy" : "vyska") + ") dodává simulátor v každém kole.",
             "Mimo hru je musíš doplnit sám, jinak kód skončí chybou NameError."])
      ]);
      HEKATE.CodeShare.flash(e.currentTarget, "✔");
    });
    el.list.addEventListener("click", e => {
      const b = e.target.closest("[data-m]");
      if (b) select(+b.dataset.m);
    });
    el.result.addEventListener("click", e => {
      const b = e.target.closest("[data-act]");
      if (!b) return;
      if (b.dataset.act === "again") run();
      if (b.dataset.act === "next") select(cur.id + 1);
    });
    document.addEventListener("keydown", e => {
      if (e.key === "Escape" && !box.classList.contains("hidden")) close();
    });
    setupEditor();
    // Okno se otevírá animací se zmenšením: editor si během ní změří menší výšku řádku
    // a kurzor by pak neseděl na řádcích. Po doběhnutí animace proto rozměry přeměří.
    box.querySelector(".sim-card").addEventListener("animationend", e => { if (e.target === e.currentTarget) editor.refresh(); });
    if (document.fonts) document.fonts.ready.then(() => editor.refresh());
  }

  function drawArena() {
    let stars = "";
    const r = mulberry32(7);
    for (let i = 0; i < 70; i++) stars += `<circle cx="${(100 + r() * 540).toFixed(0)}" cy="${(r() * 300).toFixed(0)}" r="${(r() * 1.1 + .3).toFixed(1)}" opacity="${(.3 + r() * .6).toFixed(2)}"/>`;
    el.svg.querySelector(".sim-stars").innerHTML = stars;
    el.svg.querySelector(".sim-bands").innerHTML = SECT().map((s, i) =>
      `<rect class="sim-band" data-s="${s}" x="92" y="${i * 100}" width="548" height="100"/>
       ${i ? `<line class="sim-div" x1="92" y1="${i * 100}" x2="640" y2="${i * 100}"/>` : ""}
       <text class="sim-blbl" x="632" y="${i * 100 + 16}" text-anchor="end">${s} · ${i * 100}–${i * 100 + 99}</text>`).join("");
    el.segs.innerHTML = SECT().map((s, i) =>
      `<path class="sim-seg" data-s="${s}" d="M104 ${i * 100 + 8} Q128 ${i * 100 + 50} 104 ${i * 100 + 92}"/>`).join("");
  }

  function setupEditor() {
    const ta = el.ta;
    const runKey = () => run();
    if (window.CodeMirror) {
      const cm = CodeMirror.fromTextArea(ta, {
        mode: "python", theme: "hekate", lineNumbers: true, indentUnit: 4, tabSize: 4, matchBrackets: true,
        extraKeys: {
          "Tab": c => c.somethingSelected() ? c.indentSelection("add") : c.replaceSelection("    ", "end"),
          "Shift-Tab": c => c.indentSelection("subtract"),
          "Ctrl-Enter": runKey, "Cmd-Enter": runKey
        }
      });
      cm.on("change", () => { clearErr(); if (cur) ctx.setCode(cur.id, cm.getValue()); });
      cm.on("focus", () => cm.refresh());   // pojistka: přeměřit řádky, kdyby se okno mezitím změnilo
      cm.on("keydown", (c, e) => { if (e.key.length === 1 || e.key === "Backspace" || e.key === "Enter") sfx("key"); });
      editor = {
        get: () => cm.getValue(), set: v => cm.setValue(v), focus: () => cm.focus(), refresh: () => cm.refresh(),
        readOnly: v => cm.setOption("readOnly", v),
        mark: n => { cm.addLineClass(n - 1, "wrap", "cm-error-line"); cm.scrollIntoView({ line: n - 1, ch: 0 }, 40); },
        unmark: n => cm.removeLineClass(n - 1, "wrap", "cm-error-line")
      };
    } else {
      ta.addEventListener("input", () => cur && ctx.setCode(cur.id, ta.value));
      ta.addEventListener("keydown", e => { if (e.key === "Enter" && e.ctrlKey) { e.preventDefault(); run(); } });
      editor = { get: () => ta.value, set: v => { ta.value = v; cur && ctx.setCode(cur.id, v); }, focus: () => ta.focus(), refresh() {}, readOnly: v => { ta.readOnly = v; }, mark() {}, unmark() {} };
    }
  }
  function clearErr() { if (errLine) { editor.unmark(errLine); errLine = null; } }

  const unlocked = m => ctx.isCompleted(m.unlock);
  const sysName = id => (HEKATE.roadmap.find(r => r.id === id) || {}).name || id;
  const starsTxt = n => "★".repeat(n) + "☆".repeat(3 - n);

  function renderList() {
    el.list.innerHTML = D().map(m => {
      const ok = unlocked(m), st = ctx.stars(m.id);
      return `<button type="button" class="sim-mis${cur && cur.id === m.id ? " on" : ""}${ok ? "" : " locked"}" data-m="${m.id}">
        <span class="sim-mn">Mise ${m.id}</span><b>${esc(m.title)}</b>
        <span class="sim-ml">${ok ? esc(m.learn) : `🔒 po opravě systému ${m.unlock} · ${esc(sysName(m.unlock))}`}</span>
        ${ok ? `<span class="sim-st${st ? "" : " none"}">${starsTxt(st)}</span>` : ""}</button>`;
    }).join("");
  }

  function select(id) {
    const m = D().find(x => x.id === id);
    if (!m) return;
    stop();
    cur = m;
    renderList();
    const ok = unlocked(m);
    el.brief.innerHTML = `<h3>Mise ${m.id} · ${esc(m.title)}</h3>${m.brief}` +
      (ok ? "" : `<p class="sim-lockmsg">🔒 Mise se odemkne, až opravíš systém ${m.unlock} (${esc(sysName(m.unlock))}). Zadání si ale můžeš přečíst už teď.</p>`);
    el.brief.scrollTop = 0;
    editor.set(ok ? (ctx.getCode(m.id) ?? m.starter) : m.starter);
    editor.readOnly(!ok);
    el.run.disabled = !ok;
    clearErr();
    resetArena();
    el.log.innerHTML = "";
    logLine(ok ? "Napiš program a spusť průlet. Každý průlet je jiný, takže program musí fungovat obecně." : "Mise je zatím zamčená.", "t-sys");
    setTimeout(() => editor.refresh(), 20);
  }

  /* ================= běh ================= */
  let speed = 1;
  function logLine(text, cls, html) {
    const d = document.createElement("div");
    d.className = "t-line " + cls;
    if (html) d.innerHTML = text; else d.textContent = text;
    el.log.appendChild(d);
    el.log.scrollTop = el.log.scrollHeight;
    return d;
  }

  function resetArena() {
    el.rocks.innerHTML = el.fx.innerHTML = "";
    el.result.classList.add("hidden");
    el.segs.querySelectorAll(".sim-seg").forEach(s => s.classList.remove("on"));
    el.round.textContent = "Kolo –";
    el.hullv.textContent = "Trup 100 %";
    el.hullv.className = "sim-hullv";
    el.energy.textContent = cur && cur.energy != null ? `Energie ${cur.energy}` : "";
    el.now.innerHTML = "";
    el.skip.disabled = true;
  }

  function run() {
    if (!cur || !unlocked(cur)) return;
    if (!HEKATE.Py.ready()) { logLine("Jádro Pythonu se ještě načítá, chvíli strpení…", "t-sys"); return; }
    stop();
    clearErr();
    resetArena();
    el.log.innerHTML = "";
    ensure();
    const m = cur;
    const rounds = m.gen(mulberry32((Date.now() ^ (Math.random() * 1e9)) >>> 0));
    const spec = { mode: m.mode, energy: m.energy ?? null, setup: m.setup || "", objects: !!m.objects, rounds: rounds.map(r => r.view) };
    let res;
    try { res = HEKATE.Py.callJson("_hk_sim", editor.get(), JSON.stringify(spec)); }
    catch (e) { console.warn(e); logLine("Simulátor selhal: " + e.message, "t-err"); return; }
    ctx.onRun && ctx.onRun();
    logLine(`$ python simulator_aigis.py   # mise ${m.id}, ${rounds.length} kol`, "t-cmd");

    if (res.error) {
      showError(res, rounds);
      return;
    }
    const warn = new Set();
    const decisions = res.rounds.map((r, i) => {
      const allowed = [...SECT(), ...(m.off ? [m.off] : [])];
      if (r.missing) { warn.add(`Kolo ${i + 1}: proměnná stit nebyla nastavena – štít zůstal vypnutý.`); return null; }
      if (r.bad !== undefined) { warn.add(`Kolo ${i + 1}: stit má hodnotu ${r.bad}, ale má to být text, např. "horni".${r.bad === "None" && m.mode === "func" ? " Nezapomněl jsi na return?" : ""}`); return null; }
      if (!allowed.includes(r.v)) { warn.add(`Kolo ${i + 1}: neznámý sektor "${r.v}". Povolené hodnoty: ${allowed.map(a => `"${a}"`).join(", ")}.`); return null; }
      return r.v;
    });
    const g = grade(m, rounds, decisions);
    play = { m, rounds, res, g, warn: [...warn], i: -1, logged: 0, timers: [], hull: 100, dmg: 0 };
    el.skip.disabled = false;
    el.run.disabled = true;
    sfx("whoosh");
    nextRound();
  }

  function showError(res, rounds) {
    const err = res.error;
    const r = err.round;
    if (r) {
      logLine(`Kolo ${r} · ${viewText(cur, rounds[r - 1].view, null)}`, "t-sys");
      const out = (res.rounds[res.rounds.length - 1] || {}).out;
      if (out) logLine(out.replace(/\n$/, ""), "t-out");
    }
    const type = err.type === "StepLimit" ? "Zastaveno" : err.type === "SimError" ? "Chyba" : err.type;
    logLine(`✖ ${type}${err.line ? ` (řádek ${err.line})` : ""}${r ? ` v kole ${r}` : ""}: ${err.message}`, "t-err");
    if (err.text) logLine("    " + err.text, "t-err");
    if (err.type !== "SimError") logLine(HEKATE.Py.explain(err), "t-explain", true);
    if (err.line) { errLine = err.line; editor.mark(err.line); }
    sfx("error");
    ctx.onError && ctx.onError(err.type);
    showResult(null, "Program spadl dřív, než štít stihl zareagovat. Oprav chybu a zkus to znovu.");
  }

  const later = (ms, fn) => play.timers.push(setTimeout(fn, ms / speed));

  function nextRound() {
    const p = play;
    p.i++;
    if (p.i >= p.rounds.length) { finish(false); return; }
    const i = p.i, r = p.rounds[i], ev = p.g.me.ev[i], pr = p.res.rounds[i];
    el.round.textContent = `Kolo ${i + 1}/${p.rounds.length}`;
    if (cur.energy != null) el.energy.textContent = `Energie ${ev.energyBefore}`;
    el.now.innerHTML = `<code>${esc(viewText(p.m, r.view, ev.energyBefore))}</code> → <code class="${ev.on ? "ok" : "off"}">stit = ${esc(pr.v !== undefined ? JSON.stringify(pr.v) : pr.bad ?? "?")}</code>`;
    // asteroidy přilétají
    const T = 1500;
    const nodes = r.truth.map((a, k) => rock(a, k));
    nodes.forEach((n, k) => {
      const x0 = 660 + k * 26 + Math.random() * 30;
      n.anim = n.g.animate([{ transform: `translate(${x0}px, ${n.a.y}px)` }, { transform: `translate(118px, ${n.a.y}px)` }],
        { duration: (T * .75) / speed, easing: "linear", fill: "forwards" });
    });
    later(T * .42, () => {
      el.segs.querySelectorAll(".sim-seg").forEach(s => s.classList.toggle("on", ev.on && s.dataset.s === ev.d));
      if (ev.on) sfx("zap");
    });
    later(T * .75, () => {
      let hit = 0;
      nodes.forEach((n, k) => {
        if (ev.blocked[k]) { burst(118, n.a.y, "#5ee6ff", 10); n.g.remove(); }
        else {
          n.g.animate([{ transform: `translate(118px, ${n.a.y}px)` }, { transform: `translate(52px, ${n.a.y}px)` }], { duration: 160 / speed, fill: "forwards" });
          hit += n.a.w;
        }
      });
      later(160, () => {
        nodes.forEach((n, k) => {
          if (ev.blocked[k]) return;
          burst(52, n.a.y, n.a.w ? "#ff6b78" : "#cfefff", n.a.w ? 12 : 6);
          n.g.remove();
        });
        if (ev.blocked.some(Boolean)) sfx("ping");
        if (hit) {
          p.dmg += hit;
          p.hull = p.g.me.naive ? Math.round(100 * (1 - p.dmg / p.g.me.naive)) : 100;
          el.hullv.textContent = `Trup ${p.hull} %`;
          el.hullv.className = "sim-hullv" + (p.hull < 50 ? " bad" : p.hull < 80 ? " warn" : "");
          el.flash.classList.remove("go"); void el.flash.getBBox(); el.flash.classList.add("go");
          sfx("hit");
        }
        logRound(i, hit);
      });
    });
    later(T, () => { el.segs.querySelectorAll(".sim-seg").forEach(s => s.classList.remove("on")); nextRound(); });
  }

  function logRound(i, hit) {
    const p = play, r = p.rounds[i], ev = p.g.me.ev[i], pr = p.res.rounds[i];
    const blocked = ev.blocked.filter(Boolean).length, total = r.truth.length;
    const harmless = r.truth.filter((a, k) => !ev.blocked[k] && !a.w).length;
    const bev = p.g.best.ev[i], good = ev.dmg <= bev.dmg;
    const wasted = ev.on && ev.blocked.every((b, k) => !b || !r.truth[k].w) && p.m.off && bev.d === p.m.off;
    const better = bev.d === p.m.off ? "štít vypnout" : `sektor "${bev.d}"`;
    let verdict;
    if (!hit) verdict = wasted ? "⚠ zbytečně – tenhle led by neublížil, energie ubyla"
      : blocked ? `✔ odraženo${harmless ? ", led se rozprskl" : ""}` : (harmless ? "✔ led se rozprskl bez škody" : "✔ bez zásahu");
    else if (good) verdict = `✔ nejlepší možná volba · prošlo ${total - blocked - harmless} z ${total} · trup ${p.hull} %`;
    else if (!ev.on && ev.energyBefore === 0 && HEKATE.SimData.SECT.includes(ev.d)) verdict = `✖ zásah · došla energie, štít se nezapnul · trup ${p.hull} %`;
    else verdict = `✖ zásah${total > 1 ? ` (${total - blocked - harmless} z ${total})` : ""} · lepší byl ${better} · trup ${p.hull} %`;
    p.logged = i + 1;
    const d = logLine("", !good ? "t-err" : wasted ? "t-warn" : "t-ok");
    d.innerHTML = `<b>Kolo ${i + 1}</b> · ${esc(viewText(p.m, r.view, ev.energyBefore))} → stit = ${esc(pr.v !== undefined ? JSON.stringify(pr.v) : pr.bad ?? "–")} · ${verdict}`;
    if (pr.out) logLine(pr.out.replace(/\n$/, ""), "t-out");
  }

  function rock(a, k) {
    const g = document.createElementNS(NS, "g");
    const r = 4 + a.size * 2.2;
    let inner;
    if (a.kind === "led") inner = `<path class="sim-ice" d="M0 ${-r} L${r * .8} 0 L0 ${r} L${-r * .8} 0Z"/><path class="sim-ice-ln" d="M0 ${-r} V${r}"/>`;
    else if (a.kind === "kometa") inner = `<path class="sim-tail" d="M${r * .6} ${-r * .7} L${r * 5} 0 L${r * .6} ${r * .7}Z"/><circle class="sim-comet" r="${r}"/>`;
    else {
      const pts = Array.from({ length: 8 }, (_, j) => { const an = j / 8 * Math.PI * 2, rr = r * (.75 + ((k * 7 + j * 13) % 5) / 10); return `${(Math.cos(an) * rr).toFixed(1)} ${(Math.sin(an) * rr).toFixed(1)}`; });
      inner = `<path class="sim-rock" d="M${pts.join(" L")}Z"/>`;
    }
    g.innerHTML = `<g class="sim-spin" style="animation-duration:${(1.2 + (k % 3) * .5).toFixed(1)}s">${inner}</g>`;
    g.style.transform = `translate(700px, ${a.y}px)`;
    el.rocks.appendChild(g);
    return { g, a };
  }

  function burst(x, y, color, n) {
    const g = document.createElementNS(NS, "g");
    g.innerHTML = `<circle class="sim-ring" cx="${x}" cy="${y}" r="6" style="stroke:${color}"/>` +
      Array.from({ length: n }, (_, j) => {
        const an = j / n * Math.PI * 2 + Math.random() * .4, d = 14 + Math.random() * 18;
        return `<circle class="sim-par" cx="${x}" cy="${y}" r="${(1 + Math.random() * 1.6).toFixed(1)}" style="fill:${color};--dx:${(Math.cos(an) * d).toFixed(0)}px;--dy:${(Math.sin(an) * d).toFixed(0)}px"/>`;
      }).join("");
    el.fx.appendChild(g);
    setTimeout(() => g.remove(), 900);
  }

  function stop() {
    if (!play) return;
    play.timers.forEach(clearTimeout);
    el.rocks.querySelectorAll("g").forEach(g => g.getAnimations && g.getAnimations().forEach(a => a.cancel()));
    play = null;
    el.run.disabled = !(cur && unlocked(cur));
    el.skip.disabled = true;
  }

  function finish(skipped) {
    const p = play;
    if (!p) return;
    if (skipped) {
      // dopiš záznam zbylých kol
      for (let i = p.logged; i < p.rounds.length; i++) {
        const hit = p.rounds[i].truth.reduce((s, a, k) => s + (p.g.me.ev[i].blocked[k] ? 0 : a.w), 0);
        p.dmg += hit;
        p.hull = p.g.me.naive ? Math.round(100 * (1 - p.dmg / p.g.me.naive)) : 100;
        logRound(i, hit);
      }
    }
    stop();
    el.rocks.innerHTML = "";
    el.segs.querySelectorAll(".sim-seg").forEach(s => s.classList.remove("on"));
    el.round.textContent = `Hotovo · ${p.rounds.length} kol`;
    el.hullv.textContent = `Trup ${p.g.hull} %`;
    el.hullv.className = "sim-hullv" + (p.g.hull < 50 ? " bad" : p.g.hull < 80 ? " warn" : "");
    p.warn.forEach(w => logLine("⚠ " + w, "t-err"));
    const prev = ctx.stars(p.m.id);
    ctx.setStars(p.m.id, p.g.stars);
    showResult(p.g, null, prev);
  }

  const SAY = {
    3: ["Bez jediného zbytečného škrábance. Líp to nešlo, kapitáne.", "Štít četl pás jako knihu. Dobrá práce."],
    2: ["Štít drží, ale pár kamenů proklouzlo zbytečně. Projdi záznam kol.", "Skoro. Ještě v něčem se tvůj program rozhoduje jinak, než by měl."],
    1: ["Prošli jsme, ale trup to odnesl víc, než musel. Podívej se, ve kterých kolech to selhalo.", "Přežili jsme. Program ale ještě nerozhoduje dobře ve všech případech."],
    0: ["Takhle by trup nevydržel. V záznamu kol uvidíš, kde štít mířil jinam.", "Tohle bych na ostrý průlet nepustila. Zkus program upravit podle záznamu."]
  };
  const pick = a => a[Math.floor(Math.random() * a.length)];

  function showResult(g, errText, prev = 0) {
    const m = cur, next = D().find(x => x.id === m.id + 1);
    const canNext = g && g.stars >= 1 && next && unlocked(next);
    el.result.innerHTML = g ? `
      <div class="sim-stars-big" aria-label="${g.stars} ze 3 hvězd">${starsTxt(g.stars)}</div>
      <div class="sim-res-t">${g.stars ? `Mise ${m.id} splněna` : "Mise nesplněna"}${g.stars > prev && prev ? " · nový rekord" : ""}</div>
      <div class="sim-res-n">Trup ${g.hull} % · nejlépe šlo ${g.bestHull} %</div>
      <p class="sim-res-m"><b>Métis:</b> ${esc(pick(SAY[g.stars]))}</p>
      <div class="sim-res-b"><button type="button" class="btn btn-ghost" data-act="again">↻ Nový průlet</button>
        ${canNext ? `<button type="button" class="btn" data-act="next">Mise ${next.id} ▸</button>` : ""}</div>`
      : `<div class="sim-res-t">Program spadl</div><p class="sim-res-m"><b>Métis:</b> ${esc(errText)}</p>
         <div class="sim-res-b"><button type="button" class="btn btn-ghost" data-act="again">↻ Zkusit znovu</button></div>`;
    el.result.classList.remove("hidden");
    renderList();
    if (g) sfx(g.stars === 3 ? "badge" : g.stars ? "repair" : "fail");
    ctx.onResult && ctx.onResult();
  }

  function ensure() { if (!defined) { HEKATE.Py.define(PY); defined = true; } }

  /* ================= API ================= */
  function init(c) { ctx = c; mount(); }
  function open() {
    el.box.classList.remove("hidden");
    if (!cur) {
      const first = D().find(m => unlocked(m) && !ctx.stars(m.id)) || [...D()].reverse().find(unlocked) || D()[0];
      select(first.id);
    } else { renderList(); select(cur.id); }
    setTimeout(() => { editor.refresh(); if (unlocked(cur)) editor.focus(); }, 30);
    setTimeout(() => editor.refresh(), 450);   // po doběhnutí úvodní animace okna
  }
  function close() { stop(); el.box.classList.add("hidden"); }
  const unlockedCount = () => D().filter(unlocked).length;

  return { init, open, close, unlockedCount, _grade: grade, _ensure: ensure };
})();
