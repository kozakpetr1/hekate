/* =========================================================
   SFINGA — hlavolamy na procvičení Pythonu (🧩 v horní liště)
   Okruhy podle témat + smíšená výprava. Kvíz, doplňovačka,
   propojovačka, seřazování řádků a „Co vypíše?“ s náhodnými
   čísly (správnou odpověď spočítá Python ve hře).
   Métis radí ve třech krocích: obecná rada, konkrétní rada, řešení.
   Hodnocení: 1 bod napoprvé, ½ bodu napodruhé; s nápovědou max. 2 ★.
   ========================================================= */
window.HEKATE = window.HEKATE || {};

HEKATE.Sphinx = (function () {
  const D = HEKATE.SphinxData;
  const RUN_LEN = 8, MIX_LEN = 10;
  let ctx = null, el = {}, run = null, faceUrl = "";

  const sfx = n => HEKATE.Sfx && HEKATE.Sfx.play(n);
  const esc = s => String(s).replace(/[&<>"]/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]));
  const shuffle = a => { a = a.slice(); for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };
  const norm = s => String(s).replace(/\r/g, "").split("\n").map(l => l.trim().replace(/\s+/g, " ")).join("\n").trim();
  const starsTxt = n => "★".repeat(n) + "☆".repeat(3 - n);

  const TYPE_LABEL = { quiz: "Kvíz", meaning: "Co dělá tento kód?", predict: "Co se stane?", fill: "Doplňovačka",
                       match: "Propojovačka", order: "Seřaď řádky", calc: "Co vypíše?",
                       bug: "Najdi chybu", write: "Napiš kód", cipher: "Šifra", uml: "UML diagram" };
  const kindOf = t => t.kind || t.type;

  /* první rada Métis: obecná podle typu úlohy */
  const HINT1 = {
    quiz: "Přečti si všechny tři možnosti a nejdřív vyluč tu, která jistě neplatí.",
    meaning: "Projdi kód řádek po řádku a zkus si říct, co který řádek dělá.",
    predict: "Projdi kód řádek po řádku a hodnoty proměnných si piš bokem.",
    fill: "Podívej se, co má program vypsat, a zkus si představit, co na prázdném místě chybí.",
    match: "Začni dvojicí, kterou víš jistě. Zbylých možností pak ubude.",
    order: "Najdi nejdřív řádek, který musí být první: co se musí nastavit, než se to použije? Odsazení je už správně.",
    calc: "Zapisuj si hodnoty proměnných po každém řádku. Výstup napiš tak, jak by ho vypsal print().",
    bug: "Přečti si, co má program vypsat, a projdi řádky jeden po druhém. Kde se Python zastaví, nebo kde se počítá něco jiného?",
    write: "Začni nejjednodušším případem a projdi si kód v hlavě s čísly ze zadání. Vyzkoušet si ho můžeš tlačítkem Spustit.",
    cipher: "Podívej se, co šifrovací kód udělá s jedním znakem, a pak udělej opak. Luštit můžeš i v pískovišti.",
    uml: "Obdélník je třída: nahoře jméno, pod ním atributy, dole metody. Čáry ukazují vztahy mezi třídami."
  };
  const HINT2_PREDICT = "Pozor na detaily: mezery mezi hodnotami, odřádkování, uvozovky a jestli vyjde int, nebo float.";

  const END = [
    "Tohle téma ještě potřebuje čas, kapitáne. Projdi si vysvětlení u úloh a zkus to znovu. Úlohy se pokaždé zamíchají.",
    "Základ máš. Zkus okruh za chvíli znovu, úlohy budou v jiném pořadí.",
    "Dobrá práce, kapitáne. Pár míst stojí za to projít ještě jednou.",
    "Bez zaváhání. Tenhle okruh máš zvládnutý."
  ];

  /* ---------------- jednoduché zvýraznění Pythonu ---------------- */
  const RX = /(#[^\n]*)|([fF]?"(?:[^"\\\n]|\\.)*"|[fF]?'(?:[^'\\\n]|\\.)*')|(@\w+)|\b(\d+(?:\.\d+)?)\b|\b(def|class|return|if|elif|else|for|while|in|not|and|or|try|except|finally|import|from|pass|break|continue|True|False|None|lambda|with|as|is|del|raise)\b|\b(print|len|range|int|str|float|bool|sum|max|min|type|super|list|dict|sorted|enumerate|isinstance|abs|round)\b(?=\()/g;
  function hl(code) {
    let out = "", last = 0, m;
    RX.lastIndex = 0;
    while ((m = RX.exec(code))) {
      out += esc(code.slice(last, m.index));
      const cls = m[1] ? "c" : m[2] ? "s" : m[3] ? "d" : m[4] ? "n" : m[5] ? "k" : "b";
      out += `<span class="sx-${cls}">${esc(m[0])}</span>`;
      last = RX.lastIndex;
    }
    return out + esc(code.slice(last));
  }

  function face() {
    if (!faceUrl && HEKATE.MetisFace) {
      const c = document.createElement("canvas");
      HEKATE.MetisFace.draw(c, "open", 1);
      faceUrl = c.toDataURL();
    }
    return faceUrl ? `<img class="sph-face" src="${faceUrl}" alt="">` : `<span class="sph-face sph-face-txt">M</span>`;
  }

  /* ---------------- okno ---------------- */
  function mount() {
    const box = document.createElement("div");
    box.className = "sph-dlg hidden";
    box.setAttribute("role", "dialog");
    box.setAttribute("aria-modal", "true");
    box.setAttribute("aria-label", "Sfinga – hlavolamy");
    box.innerHTML = `
      <div class="sph-card panel">
        <header class="lb-head">
          <div>
            <div class="lb-title">Sfinga <span lang="grc">Σφίγξ</span></div>
            <div class="lb-sub">Hlavolamy na procvičení Pythonu · okruhy jsou volné · úlohy se pokaždé zamíchají</div>
          </div>
          <button type="button" class="lb-close" aria-label="Zavřít (Esc)" title="Zavřít (Esc)">×</button>
        </header>
        <div class="sph-body">
          <nav class="sph-list" aria-label="Okruhy"></nav>
          <main class="sph-main"></main>
        </div>
      </div>`;
    document.body.appendChild(box);
    el = { box, list: box.querySelector(".sph-list"), main: box.querySelector(".sph-main") };
    box.addEventListener("click", e => { if (e.target === box) close(); });
    box.querySelector(".lb-close").addEventListener("click", close);
    document.addEventListener("keydown", e => { if (e.key === "Escape" && !box.classList.contains("hidden")) close(); });
    el.list.addEventListener("click", e => {
      const b = e.target.closest("[data-t]");
      if (!b) return;
      if (run && !run.done && run.i > 0 && run.topic !== b.dataset.t &&
          !confirm("Rozehraný okruh se ukončí. Začít jiný?")) return;
      start(b.dataset.t);
    });
  }

  function topicTitle(id) { return id === "mix" ? "Smíšená výprava" : D.topics.find(t => t.id === id).title; }

  function renderList() {
    const item = (id, title, sub) => {
      const st = ctx.stars(id);
      return `<button type="button" class="sph-top${run && run.topic === id && !run.done ? " on" : ""}" data-t="${id}">
        <b>${esc(title)}</b><span class="sph-tsub">${sub}</span>
        <span class="sph-st${st ? "" : " none"}">${starsTxt(st)}</span></button>`;
    };
    el.list.innerHTML =
      item("mix", "🎲 Smíšená výprava", `${MIX_LEN} úloh ze všech okruhů`) +
      `<div class="sph-sep">Okruhy</div>` +
      D.topics.map((t, i) => item(t.id, `${i + 1} · ${t.title}`, `${t.tasks.length + t.predict.length} úloh`)).join("");
  }

  function home() {
    const total = D.topics.reduce((s, t) => s + ctx.stars(t.id), 0);
    el.main.innerHTML = `
      <div class="sph-home">
        <div class="sph-metis">${face()}<div class="sph-say">
          <p>Dlouhá služba, kapitáne? Připravila jsem ti hlavolamy z Pythonu: kvízy, doplňovačky, propojovačky,
          rozházené řádky kódu a programy, u kterých tipuješ výstup.</p>
          <p>Vyber si okruh vlevo, nebo zkus smíšenou výpravu. Když se zasekneš, zeptej se mě.</p></div></div>
        <ul class="sph-rules">
          <li>Okruh má ${RUN_LEN} úloh, smíšená výprava ${MIX_LEN}. Úlohy se pokaždé vyberou a zamíchají znovu.</li>
          <li>Správně napoprvé = celý bod, napodruhé = půl bodu. Chyba nic nebere, jen zkus znovu.</li>
          <li>Hvězdy: ★ od 50 %, ★★ od 70 %, ★★★ od 90 %. S nápovědou od Métis jsou nejvýš dvě.</li>
        </ul>
        <p class="sph-total">Hvězdy v okruzích: <b>${total}</b> / ${D.topics.length * 3}</p>
      </div>`;
  }

  /* ---------------- výběr úloh ---------------- */
  function pickRun(topicId) {
    if (topicId === "mix") {
      // kolem dokola přes zamíchané okruhy a zároveň přes typy úloh, ať je výprava pestrá
      const pools = shuffle(D.topics).map(t => shuffle(t.tasks.concat(t.predict)));
      const kinds = shuffle(Object.keys(TYPE_LABEL));
      const out = [];
      for (let k = 0; out.length < MIX_LEN; k++) {
        const pool = pools[k % pools.length], want = kinds[k % kinds.length];
        const j = pool.findIndex(x => kindOf(x) === want);
        out.push(pool.splice(j >= 0 ? j : pool.length - 1, 1)[0]);
      }
      return out;
    }
    const t = D.topics.find(x => x.id === topicId);
    // kolem dokola přes typy úloh, ať je okruh pestrý
    const groups = {};
    for (const task of shuffle(t.tasks.concat(t.predict))) (groups[kindOf(task)] = groups[kindOf(task)] || []).push(task);
    const g = shuffle(Object.values(groups));
    const out = [];
    for (let k = 0; out.length < Math.min(RUN_LEN, t.tasks.length + t.predict.length); k++) {
      const grp = g[k % g.length];
      if (grp.length) out.push(grp.pop());
    }
    return shuffle(out);
  }

  function prepare(task) {
    const it = { task, tries: 0, hint: 0, solved: false, revealed: false };
    if (task.type === "quiz") {
      it.opts = shuffle(task.options.map((o, i) => ({ o, ok: i === 0 })));
    } else if (task.type === "calc") {
      const p = task.gen(Math.random);
      it.code = task.tpl.replace(/\$(\w+)/g, (_, k) => p[k]);
    } else if (task.type === "order") {
      let o;
      do { o = shuffle(task.lines.map((l, i) => i)); } while (o.every((v, i) => v === i));
      it.order = o;
    } else if (task.type === "cipher") {
      it.plain = task.phrases[Math.floor(Math.random() * task.phrases.length)];
    } else if (task.type === "bug") {
      it.stage = 1;
    } else if (task.type === "match") {
      it.right = shuffle(task.pairs.map((p, i) => i));
      it.pairs = {};          // levý index → pravý index
      it.locked = {};         // správně spojené
      it.sel = null;
    }
    return it;
  }

  function start(topicId) {
    run = { topic: topicId, items: pickRun(topicId).map(prepare), i: 0, pts: 0, hinted: false, done: false };
    sfx("bubble");
    renderList();
    renderTask();
  }

  /* ---------------- zobrazení úlohy ---------------- */
  function renderTask() {
    const it = run.items[run.i], t = it.task, n = run.items.length;
    const k = kindOf(t);
    el.main.innerHTML = `
      <div class="sph-task">
        <div class="sph-prog">
          <span class="sph-ptitle">${esc(topicTitle(run.topic))}</span>
          <span class="sph-pbar"><i style="width:${run.i / n * 100}%"></i></span>
          <span>Úloha ${run.i + 1} / ${n}</span>
        </div>
        <div class="sph-kind">${TYPE_LABEL[k]}</div>
        <div class="sph-q">${t.q}</div>
        <div class="sph-widget"></div>
        <div class="sph-feedback" aria-live="polite"></div>
        <div class="sph-hints"></div>
        <div class="sph-actions">
          <button type="button" class="btn btn-ghost sph-ask">Zeptat se Métis</button>
          <span class="sb-spacer"></span>
          <button type="button" class="btn btn-primary sph-check">Zkontrolovat</button>
          <button type="button" class="btn btn-primary sph-next hidden">${run.i + 1 < n ? "Další úloha →" : "Výsledek →"}</button>
        </div>
      </div>`;
    el.w = el.main.querySelector(".sph-widget");
    el.fb = el.main.querySelector(".sph-feedback");
    el.check = el.main.querySelector(".sph-check");
    el.next = el.main.querySelector(".sph-next");
    el.ask = el.main.querySelector(".sph-ask");
    el.check.addEventListener("click", check);
    el.next.addEventListener("click", next);
    el.ask.addEventListener("click", ask);
    ({ quiz: wQuiz, fill: wFill, match: wMatch, order: wOrder, calc: wCalc, bug: wBug, write: wWrite, cipher: wCipher })[t.type](it);
    if (t.uml) el.w.insertAdjacentHTML("afterbegin", `<div class="sph-uml">${umlSvg(t.uml)}</div>`);
    if (t.type === "quiz" || (t.type === "bug" && it.stage === 1)) el.check.classList.add("hidden");   // odpovídá se kliknutím
    const first = el.w.querySelector("input, select");
    if (first) setTimeout(() => first.focus(), 30);
  }

  const codeBlock = code => `<pre class="sph-code">${hl(code)}</pre>`;

  function wQuiz(it) {
    const t = it.task, pre = t.kind === "predict" || t.codeOpts;
    el.w.innerHTML = (t.code ? codeBlock(t.code) : "") + `<div class="sph-opts${pre ? " pre" : ""}">` +
      it.opts.map((o, i) => `<button type="button" class="sph-opt" data-i="${i}">${pre ? `<pre>${t.codeOpts ? hl(o.o) : esc(o.o)}</pre>` : esc(o.o)}</button>`).join("") + `</div>`;
    el.w.querySelectorAll(".sph-opt").forEach(b => b.addEventListener("click", () => {
      if (it.solved) return;
      const o = it.opts[+b.dataset.i];
      if (o.ok) { b.classList.add("right"); solved(it); }
      else { b.classList.add("wrong"); b.disabled = true; wrong(it, "Tahle to není. Zkus jinou možnost."); }
    }));
  }

  function wFill(it) {
    const t = it.task, parts = t.code.split("___");
    let html = "";
    parts.forEach((p, i) => {
      html += hl(p);
      if (i < t.blanks.length) {
        const b = t.blanks[i];
        html += b.options
          ? `<select class="sph-blank" data-b="${i}"><option value="">…</option>${b.options.map(o => `<option>${esc(o)}</option>`).join("")}</select>`
          : `<input class="sph-blank" data-b="${i}" spellcheck="false" autocomplete="off" size="${Math.max(4, Math.max(...b.accept.map(a => a.length)) + 1)}">`;
      }
    });
    el.w.innerHTML = `<pre class="sph-code">${html}</pre>`;
    el.w.querySelectorAll("input.sph-blank").forEach(inp => inp.addEventListener("keydown", e => { if (e.key === "Enter") { e.preventDefault(); check(); } }));
  }

  function wCalc(it) {
    el.w.innerHTML = codeBlock(it.code) +
      `<label class="sph-out"><span>Výstup:</span><input class="sph-ans" spellcheck="false" autocomplete="off" placeholder="napiš, co program vypíše"></label>`;
    el.w.querySelector(".sph-ans").addEventListener("keydown", e => { if (e.key === "Enter") { e.preventDefault(); check(); } });
  }

  function wOrder(it) {
    const t = it.task;
    el.w.innerHTML = `<ol class="sph-lines">${it.order.map((li, pos) => `
      <li class="sph-line" draggable="true" data-pos="${pos}">
        <span class="sph-grip" aria-hidden="true">⋮⋮</span><code>${hl(t.lines[li])}</code>
        <span class="sph-mv"><button type="button" data-mv="-1" title="Posunout nahoru" aria-label="Nahoru">▲</button><button type="button" data-mv="1" title="Posunout dolů" aria-label="Dolů">▼</button></span>
      </li>`).join("")}</ol>`;
    const ol = el.w.querySelector("ol");
    const move = (from, to) => {
      if (to < 0 || to >= it.order.length || it.solved) return;
      const [x] = it.order.splice(from, 1);
      it.order.splice(to, 0, x);
      sfx("key");
      wOrder(it);
    };
    ol.addEventListener("click", e => {
      const b = e.target.closest("[data-mv]");
      if (b) { const pos = +b.closest("li").dataset.pos; move(pos, pos + +b.dataset.mv); }
    });
    let drag = null;
    ol.addEventListener("dragstart", e => { const li = e.target.closest("li"); if (!li || it.solved) return e.preventDefault(); drag = +li.dataset.pos; li.classList.add("drag"); e.dataTransfer.effectAllowed = "move"; e.dataTransfer.setData("text/plain", ""); });
    ol.addEventListener("dragover", e => {
      e.preventDefault();
      ol.querySelectorAll(".over").forEach(x => x.classList.remove("over"));
      const li = e.target.closest("li"); if (li) li.classList.add("over");
    });
    ol.addEventListener("dragend", () => ol.querySelectorAll(".drag,.over").forEach(x => x.classList.remove("drag", "over")));
    ol.addEventListener("drop", e => {
      e.preventDefault();
      const li = e.target.closest("li");
      if (li && drag !== null) move(drag, +li.dataset.pos);
      drag = null;
    });
  }

  /* najdi chybu: 1. klik na řádek, 2. oprava řádku */
  function wBug(it) {
    const t = it.task, lines = t.code.split("\n");
    el.w.innerHTML = `<ol class="sph-lines sph-buglines">${lines.map((l, i) => `
      <li class="sph-line${it.stage === 2 && i + 1 === t.line ? " found" : ""}${(it.miss || []).includes(i) ? " miss" : ""}" data-ln="${i}">
        <code>${hl(l) || " "}</code></li>`).join("")}</ol>
      ${it.stage === 2 ? `<label class="sph-out sph-fix"><span>Oprava ${t.line}. řádku:</span>
        <input class="sph-ans" spellcheck="false" autocomplete="off" value="${esc(it.fixVal ?? lines[t.line - 1])}"></label>
        <p class="sph-mhelp">Odsazení na začátku řádku se počítá. Oprav jen to, co je špatně.</p>`
        : `<p class="sph-mhelp">Klikni na řádek, na kterém je chyba.</p>`}`;
    if (it.stage === 1) el.w.querySelectorAll("[data-ln]").forEach(li => li.addEventListener("click", () => {
      if (it.solved || it.stage !== 1) return;
      const n = +li.dataset.ln;
      if (n + 1 === t.line) {
        it.stage = 2; sfx("lockon");
        el.fb.innerHTML = `<span class="sph-good">✔ Ano, chyba je tady. Teď ji oprav.</span>`;
        el.check.classList.remove("hidden");
        wBug(it);
        const inp = el.w.querySelector(".sph-ans");
        inp.focus(); inp.setSelectionRange(inp.value.length, inp.value.length);
      } else {
        (it.miss = it.miss || []).push(n);
        wrong(it, "Na tomhle řádku chyba není. Zkus jiný.");
        wBug(it);
      }
    }));
    const inp = el.w.querySelector(".sph-ans");
    if (inp) {
      inp.addEventListener("input", () => { it.fixVal = inp.value; });
      inp.addEventListener("keydown", e => { if (e.key === "Enter") { e.preventDefault(); check(); } });
    }
  }

  /* napiš kód: malý editor + Spustit, kontrola na několika případech */
  function wWrite(it) {
    const t = it.task;
    el.w.innerHTML = `<div class="sph-ed editor-wrap"><textarea spellcheck="false"></textarea></div>
      <div class="sph-edbar"><button type="button" class="btn btn-ghost sph-try">▶ Spustit</button>
        <span class="sph-mhelp">Ctrl+Enter zkontroluje řešení na všech testech.</span></div>
      <pre class="sph-term hidden"></pre>`;
    const ta = el.w.querySelector("textarea");
    ta.value = it.src ?? t.starter;
    if (window.CodeMirror) {
      const cm = CodeMirror.fromTextArea(ta, {
        mode: "python", theme: "hekate", lineNumbers: true, indentUnit: 4, tabSize: 4, matchBrackets: true,
        extraKeys: {
          "Tab": c => c.somethingSelected() ? c.indentSelection("add") : c.replaceSelection("    ", "end"),
          "Shift-Tab": c => c.indentSelection("subtract"), "Ctrl-Enter": () => check(), "Cmd-Enter": () => check()
        }
      });
      cm.on("change", () => { it.src = cm.getValue(); });
      it.get = () => cm.getValue(); it.set = v => cm.setValue(v);
      setTimeout(() => { cm.refresh(); cm.focus(); cm.setCursor(cm.lineCount(), 0); }, 30);
    } else {
      ta.addEventListener("input", () => { it.src = ta.value; });
      it.get = () => ta.value; it.set = v => { ta.value = v; };
    }
    el.w.querySelector(".sph-try").addEventListener("click", () => {
      const out = el.w.querySelector(".sph-term");
      // spustí první test: u proměnných je nastaví, u funkce ji zavolá a ukáže výsledek
      const c = t.cases[0], M = D.MARK;
      const res = runCase(c, it.get());
      out.classList.remove("hidden");
      if (!res) { out.textContent = "Jádro Pythonu se ještě načítá…"; return; }
      const txt = res.output.split("\n").map(l => l.startsWith(M) ? `→ ${c.show} vrací ${l.slice(M.length)}` : l).join("\n").replace(/\n$/, "");
      out.textContent = (c.pre ? `# ${c.show}\n` : "") + (txt || "(program nic nevypsal)") +
        (res.error ? `\n✖ ${res.error.type}${res.error.line ? ` (řádek ${res.error.line})` : ""}: ${res.error.message}` : "");
      sfx(res.error ? "error" : "run");
    });
  }

  /* šifra: zprávu zašifruje Python ve hře */
  function wCipher(it) {
    const t = it.task;
    if (it.cipher === undefined) {
      const res = pyRun(`zprava = ${JSON.stringify(it.plain)}\n${t.encoder}\nprint(sifra)`);
      if (!res) {
        el.w.innerHTML = `<p class="sph-wait">Jádro Pythonu se ještě načítá…</p>`;
        setTimeout(() => { if (run && run.items[run.i] === it) wCipher(it); }, 600);
        return;
      }
      it.cipher = res.output.trim();
    }
    el.w.innerHTML = codeBlock(`zprava = "???"\n${t.encoder}\nprint(sifra)`) +
      `<div class="sph-secret"><span>Zachycená zpráva:</span><code>${esc(it.cipher)}</code></div>
       <label class="sph-out"><span>Původní zpráva:</span><input class="sph-ans" spellcheck="false" autocomplete="off" placeholder="napiš rozluštěnou zprávu"></label>`;
    el.w.querySelector(".sph-ans").addEventListener("keydown", e => { if (e.key === "Enter") { e.preventDefault(); check(); } });
  }

  /* ---------------- UML diagram tříd (SVG) ---------------- */
  function umlSvg(spec) {
    const CW = 7.4, LH = 17, PAD = 10;
    const boxes = {};
    for (const c of spec.classes) {
      const meth = c.methods.map(m => typeof m === "string" ? { t: m } : m);
      const lines = [c.name, ...c.attrs, ...meth.map(m => m.t)];
      if (c.abstract) lines.push("«abstract»");
      const w = Math.max(110, Math.max(...lines.map(l => l.length)) * CW + PAD * 2);
      const head = c.abstract ? LH * 2 + 6 : LH + 10;
      const ah = Math.max(1, c.attrs.length) * LH + 8, mh = Math.max(1, meth.length) * LH + 8;
      boxes[c.name] = { c, meth, x: c.x, y: c.y, w, head, ah, mh, h: head + ah + mh };
    }
    const W = Math.max(...Object.values(boxes).map(b => b.x + b.w)) + 12;
    const H = Math.max(...Object.values(boxes).map(b => b.y + b.h)) + 12;
    let svg = "";
    // spoje
    for (const l of spec.links) {
      const a = boxes[l.from], b = boxes[l.to];
      const ac = { x: a.x + a.w / 2, y: a.y + a.h / 2 }, bc = { x: b.x + b.w / 2, y: b.y + b.h / 2 };
      let p1, p2;
      if (Math.abs(ac.y - bc.y) > Math.abs(ac.x - bc.x)) {
        p1 = { x: ac.x, y: ac.y > bc.y ? a.y : a.y + a.h }; p2 = { x: bc.x, y: ac.y > bc.y ? b.y + b.h : b.y };
      } else {
        // vodorovně: obě strany ve stejné výšce, uprostřed společného pásu obou tříd
        const top = Math.max(a.y, b.y), bot = Math.min(a.y + a.h, b.y + b.h);
        const yy = bot > top ? (top + bot) / 2 : (ac.y + bc.y) / 2;
        p1 = { x: ac.x > bc.x ? a.x : a.x + a.w, y: yy }; p2 = { x: ac.x > bc.x ? b.x + b.w : b.x, y: yy };
      }
      const ang = Math.atan2(p2.y - p1.y, p2.x - p1.x), ca = Math.cos(ang), sa = Math.sin(ang);
      const pt = (base, along, side) => `${(base.x + along * ca - side * sa).toFixed(1)},${(base.y + along * sa + side * ca).toFixed(1)}`;
      if (l.type === "inherit") {
        // prázdný trojúhelník u rodiče (p2)
        const tip = p2, back = { x: p2.x - 14 * ca, y: p2.y - 14 * sa };
        svg += `<line class="u-ln" x1="${p1.x}" y1="${p1.y}" x2="${back.x}" y2="${back.y}"/>`;
        svg += `<polygon class="u-tri" points="${pt(tip, 0, 0)} ${pt(tip, -14, 8)} ${pt(tip, -14, -8)}"/>`;
      } else {
        // plný kosočtverec u celku (p1)
        const s = p1, end = { x: p1.x + 20 * ca, y: p1.y + 20 * sa };
        svg += `<line class="u-ln" x1="${end.x}" y1="${end.y}" x2="${p2.x}" y2="${p2.y}"/>`;
        svg += `<polygon class="u-dia" points="${pt(s, 0, 0)} ${pt(s, 10, 6)} ${pt(s, 20, 0)} ${pt(s, 10, -6)}"/>`;
        if (l.label) svg += `<text class="u-lbl" x="${p2.x - 10 * ca}" y="${p2.y - 10 * sa - 8}" text-anchor="end">${esc(l.label)}</text>`;
      }
    }
    // třídy
    for (const b of Object.values(boxes)) {
      const { c, x, y, w } = b;
      let ty = y;
      svg += `<rect class="u-box" x="${x}" y="${y}" width="${w}" height="${b.h}" rx="4"/>`;
      if (c.abstract) svg += `<text class="u-st" x="${x + w / 2}" y="${ty + 15}" text-anchor="middle">«abstract»</text>`;
      svg += `<text class="u-name${c.abstract ? " u-abs" : ""}" x="${x + w / 2}" y="${ty + (c.abstract ? LH + 16 : 18)}" text-anchor="middle">${esc(c.name)}</text>`;
      ty += b.head;
      svg += `<line class="u-sep" x1="${x}" y1="${ty}" x2="${x + w}" y2="${ty}"/>`;
      c.attrs.forEach((a, i) => { svg += `<text class="u-row" x="${x + PAD}" y="${ty + 16 + i * LH}">${esc(a)}</text>`; });
      ty += b.ah;
      svg += `<line class="u-sep" x1="${x}" y1="${ty}" x2="${x + w}" y2="${ty}"/>`;
      b.meth.forEach((m, i) => { svg += `<text class="u-row${m.abstract ? " u-abs" : ""}" x="${x + PAD}" y="${ty + 16 + i * LH}">${esc(m.t)}</text>`; });
    }
    return `<svg viewBox="0 0 ${W} ${H}" width="${W}" role="img" aria-label="UML diagram tříd">${svg}</svg>`;
  }

  const MATCH_COLORS = ["#5ee6ff", "#ffcf5a", "#c79bff", "#7dffb8", "#ff9a8a"];
  function wMatch(it) {
    const t = it.task;
    const tag = (txt, code) => code ? `<code>${esc(txt)}</code>` : esc(txt);
    const right = {};               // pravý index → levý index
    for (const [l, r] of Object.entries(it.pairs)) right[r] = +l;
    el.w.innerHTML = `<p class="sph-mhelp">Klikni na položku vlevo a pak na tu, která k ní patří, vpravo. Kliknutím na spojenou položku vlevo spojení zrušíš.</p>
      <div class="sph-match">
        <div class="sph-mcol">${t.pairs.map((p, i) => {
          const c = it.pairs[i] !== undefined ? MATCH_COLORS[i] : "";
          return `<button type="button" class="sph-mi${it.sel === i ? " sel" : ""}${it.locked[i] ? " ok" : ""}" data-l="${i}" ${c ? `style="--mc:${c}"` : ""}>
            ${c ? `<i class="sph-mn">${i + 1}</i>` : ""}${tag(p[0], t.codeLeft)}</button>`;
        }).join("")}</div>
        <div class="sph-mcol">${it.right.map(r => {
          const l = right[r];
          const c = l !== undefined ? MATCH_COLORS[l] : "";
          return `<button type="button" class="sph-mi${l !== undefined && it.locked[l] ? " ok" : ""}" data-r="${r}" ${c ? `style="--mc:${c}"` : ""}>
            ${c ? `<i class="sph-mn">${l + 1}</i>` : ""}${tag(t.pairs[r][1], false)}</button>`;
        }).join("")}</div>
      </div>`;
    el.w.querySelectorAll("[data-l]").forEach(b => b.addEventListener("click", () => {
      if (it.solved) return;
      const i = +b.dataset.l;
      if (it.locked[i]) return;
      if (it.pairs[i] !== undefined) delete it.pairs[i];
      it.sel = i;
      sfx("key"); wMatch(it);
    }));
    el.w.querySelectorAll("[data-r]").forEach(b => b.addEventListener("click", () => {
      if (it.solved) return;
      const r = +b.dataset.r;
      if (it.sel === null) {        // bez výběru vlevo: kliknutí na spojenou položku spojení zruší
        const l = right[r];
        if (l !== undefined && !it.locked[l]) { delete it.pairs[l]; wMatch(it); }
        return;
      }
      const l = right[r];
      if (l !== undefined) { if (it.locked[l]) return; delete it.pairs[l]; }
      it.pairs[it.sel] = r;
      // další nespojená položka vlevo
      const free = t.pairs.map((_, i) => i).filter(i => it.pairs[i] === undefined);
      it.sel = free.length ? free[0] : null;
      sfx("key"); wMatch(it);
    }));
  }

  /* ---------------- kontrola ---------------- */
  function pyRun(code) {
    if (!HEKATE.Py || !HEKATE.Py.ready()) return null;
    return HEKATE.Py.run(code);
  }
  const pyNotReady = () => { el.fb.innerHTML = `<span class="sph-wait">Jádro Pythonu se ještě načítá, za chvíli to zkus znovu.</span>`; };

  function check() {
    const it = run.items[run.i], t = it.task;
    if (it.solved) return;
    if (t.type === "fill") {
      const vals = [...el.w.querySelectorAll(".sph-blank")].map(x => x.value.trim());
      if (vals.some(v => !v)) { el.fb.innerHTML = `<span class="sph-wait">Nejdřív doplň všechna prázdná místa.</span>`; return; }
      const exact = vals.every((v, i) => t.blanks[i].accept.some(a => a.replace(/\s+/g, "") === v.replace(/\s+/g, "")));
      if (exact) return solved(it);
      if (t.expect && !t.blanks.some(b => b.options)) {
        let k = 0;
        const res = pyRun(t.code.replace(/___/g, () => vals[k++]));
        if (!res) return pyNotReady();
        if (!res.error && norm(res.output) === norm(t.expect)) return solved(it, "Tohle řešení funguje také.");
        return wrong(it, res.error ? `Program skončil chybou <b>${esc(res.error.type)}</b>: ${esc(res.error.message)}` :
          `Program by vypsal <code>${esc(res.output.trim() || "(nic)")}</code>, ale má vypsat <code>${esc(t.expect)}</code>.`);
      }
      return wrong(it, "Tohle tam nepatří. Zkus to znovu.");
    }
    if (t.type === "calc") {
      const ans = el.w.querySelector(".sph-ans").value;
      if (!ans.trim()) { el.fb.innerHTML = `<span class="sph-wait">Napiš, co program vypíše.</span>`; return; }
      const res = pyRun(it.code);
      if (!res) return pyNotReady();
      it.answer = res.output;
      if (norm(ans) === norm(res.output)) return solved(it);
      const a = norm(ans).replace(/["']/g, ""), b = norm(res.output).replace(/["']/g, "");
      return wrong(it, a === b ? "Skoro: print() vypisuje text bez uvozovek." : "Program vypíše něco jiného. Projdi ho ještě jednou řádek po řádku.");
    }
    if (t.type === "order") {
      if (it.order.every((v, i) => v === i)) return solved(it);
      if (t.expect) {
        const res = pyRun(it.order.map(i => t.lines[i]).join("\n"));
        if (res && !res.error && norm(res.output) === norm(t.expect)) return solved(it, "I v tomhle pořadí program funguje.");
        const okPos = it.order.filter((v, i) => v === i).length;
        const why = res && res.error ? ` Program by skončil chybou <b>${esc(res.error.type)}</b>.` : "";
        return wrong(it, `Ještě ne.${why} Na svém místě ${okPos === 1 ? "je 1 řádek" : okPos >= 2 && okPos <= 4 ? `jsou ${okPos} řádky` : `je ${okPos} řádků`} z ${t.lines.length}.`);
      }
      return wrong(it, "Ještě ne. Zkus pořadí upravit.");
    }
    if (t.type === "bug") {
      if (it.stage !== 2) return;
      const fixed = t.code.split("\n");
      fixed[t.line - 1] = el.w.querySelector(".sph-ans").value.replace(/\s+$/, "");
      const res = pyRun(fixed.join("\n"));
      if (!res) return pyNotReady();
      if (!res.error && norm(res.output) === norm(t.expect)) return solved(it);
      return wrong(it, res.error ? `Pořád chyba: <b>${esc(res.error.type)}</b>: ${esc(res.error.message)}<div class="sph-explain">${HEKATE.Py.explain(res.error)}</div>` :
        `Program teď vypíše <code>${esc(res.output.trim() || "(nic)")}</code>, má vypsat <code>${esc(t.expect)}</code>.`);
    }
    if (t.type === "cipher") {
      const ans = el.w.querySelector(".sph-ans").value;
      if (!ans.trim()) { el.fb.innerHTML = `<span class="sph-wait">Napiš rozluštěnou zprávu.</span>`; return; }
      const nm = x => x.normalize("NFD").replace(/[\u0300-\u036f]/g, "").toUpperCase().replace(/\s+/g, " ").trim();
      if (nm(ans) === nm(it.plain)) return solved(it, `Zpráva zní <b>${esc(it.plain)}</b>.`);
      return wrong(it, "Takhle zpráva nezní. Zkus to znovu, nebo si napiš dešifrovací program v pískovišti.");
    }
    if (t.type === "write") return checkWrite(it);
    if (t.type === "match") {
      if (Object.keys(it.pairs).length < t.pairs.length) { el.fb.innerHTML = `<span class="sph-wait">Nejdřív spoj všechny dvojice.</span>`; return; }
      let bad = 0;
      for (const [l, r] of Object.entries(it.pairs)) {
        if (+l === r) it.locked[l] = true; else { delete it.pairs[l]; bad++; }
      }
      if (!bad) { wMatch(it); return solved(it); }
      const free = t.pairs.map((_, i) => i).filter(i => it.pairs[i] === undefined);
      it.sel = free[0];
      wMatch(it);
      return wrong(it, `${bad === 1 ? "Jedna dvojice nesedí" : `${bad} dvojice nesedí`}. Správné zůstaly spojené, zbytek zkus znovu.`);
    }
  }

  /* Spustí případ: pre + kód hráče + post. Čísla řádků v chybě přepočítá na řádky hráčova kódu. */
  function runCase(c, code) {
    const pre = c.pre ? c.pre + "\n" : "";
    const r = pyRun(pre + code + (c.post ? "\n" + c.post : ""));
    if (r && r.error && pre) {
      const off = pre.split("\n").length - 1;
      if (r.error.line) r.error.line -= off;
      r.error.message = r.error.message.replace(/line (\d+)/g, (_, n) => "line " + Math.max(1, n - off));
    }
    return r;
  }

  function checkWrite(it) {
    const t = it.task, M = D.MARK;
    const code = it.get();
    const val = out => out.includes(M) ? out.slice(out.lastIndexOf(M) + M.length).split("\n")[0] : out;
    if (!it.expected) {
      it.expected = [];
      for (const c of t.cases) {
        const r = runCase(c, t.solution);
        if (!r) return pyNotReady();
        it.expected.push(val(r.output));
      }
    }
    let passed = 0;
    for (let i = 0; i < t.cases.length; i++) {
      const c = t.cases[i];
      const r = runCase(c, code);
      if (!r) return pyNotReady();
      if (r.error) return wrong(it, `Test ${i + 1} (<code>${esc(c.show)}</code>): kód skončil chybou <b>${esc(r.error.type)}</b>: ${esc(r.error.message)}` +
        `<div class="sph-explain">${HEKATE.Py.explain(r.error)}</div>`);
      const got = val(r.output);
      if (norm(got) !== norm(it.expected[i])) {
        const shown = c.post && !r.output.includes(M) ? "(nic, chybí výsledek)" : (got.trim() || "(nic)");
        return wrong(it, `Splněno testů: ${passed}/${t.cases.length}. Pro <code>${esc(c.show)}</code> vychází <code>${esc(shown)}</code>, správně je <code>${esc(it.expected[i].trim())}</code>.`);
      }
      passed++;
    }
    return solved(it, `Splněno testů: ${t.cases.length}/${t.cases.length}.`);
  }

  function wrong(it, msg) {
    it.tries++;
    sfx("fail");
    el.fb.innerHTML = `<span class="sph-bad">✖ ${msg}</span>`;
  }

  function solved(it, extra) {
    it.tries++;
    it.solved = true;
    if (!it.revealed) run.pts += it.tries === 1 ? 1 : it.tries === 2 ? .5 : 0;
    sfx(it.revealed ? "bubble" : "run");
    const t = it.task;
    const head = it.revealed ? "Takhle to vychází:" : it.tries === 1 ? "✔ Správně napoprvé." : "✔ Správně.";
    const out = t.type === "calc" && it.answer !== undefined ? `<pre class="sph-res">${esc(it.answer.replace(/\n$/, ""))}</pre>` :
      t.type === "bug" ? `<pre class="sph-res">${t.line}. řádek: ${esc(t.fix.trim())}</pre>` : "";
    el.fb.innerHTML = `<div class="${it.revealed ? "sph-rev" : "sph-ok"}"><b>${head}</b>${extra ? " " + extra : ""}${out}${t.why ? `<p>${t.why}</p>` : ""}</div>`;
    el.check.classList.add("hidden");
    el.ask.classList.add("hidden");
    el.next.classList.remove("hidden");
    el.w.querySelectorAll("input, select").forEach(x => x.disabled = true);
    el.w.classList.add("done");
    el.next.focus();
  }

  /* ---------------- Métis ---------------- */
  function ask() {
    const it = run.items[run.i], t = it.task;
    if (it.solved) return;
    it.hint++;
    run.hinted = true;
    sfx("metis");
    const box = el.main.querySelector(".sph-hints");
    let txt, btn = "";
    if (it.hint === 1) txt = HINT1[kindOf(t)];
    else if (it.hint === 2) txt = t.hint || (t.kind === "predict" ? HINT2_PREDICT : HINT1[kindOf(t)]);
    else if (it.hint === 3) { txt = "Chceš vidět řešení? Bod za tuhle úlohu pak nebude, ale vysvětlení ti ukážu."; btn = `<button type="button" class="btn btn-ghost sph-reveal">Ukaž mi řešení</button>`; }
    else return;
    box.innerHTML += `<div class="sph-metis small">${face()}<div class="sph-say"><p>${txt}</p>${btn}</div></div>`;
    const r = box.querySelector(".sph-reveal");
    if (r) r.addEventListener("click", () => { r.disabled = true; reveal(it); });
    if (it.hint >= 3) el.ask.classList.add("hidden");
    else el.ask.textContent = "Další rada od Métis";
  }

  function reveal(it) {
    const t = it.task;
    if (t.type === "calc") { const res = pyRun(it.code); if (!res) return pyNotReady(); it.answer = res.output; el.w.querySelector(".sph-ans").value = res.output.trim(); }
    if (t.type === "quiz") it.opts.forEach((o, i) => { if (o.ok) el.w.querySelector(`[data-i="${i}"]`).classList.add("right"); });
    if (t.type === "fill") el.w.querySelectorAll(".sph-blank").forEach((x, i) => { x.value = t.blanks[i].accept[0]; });
    if (t.type === "order") { it.order = t.lines.map((_, i) => i); wOrder(it); }
    if (t.type === "bug") { it.stage = 2; it.fixVal = t.fix; wBug(it); }
    if (t.type === "cipher") { if (it.cipher === undefined) return pyNotReady(); el.w.querySelector(".sph-ans").value = it.plain; }
    if (t.type === "write") { it.set(t.solution); }
    if (t.type === "match") { t.pairs.forEach((_, i) => { it.pairs[i] = i; it.locked[i] = true; }); it.sel = null; wMatch(it); }
    it.revealed = true;
    solved(it);
  }

  /* ---------------- průběh ---------------- */
  function next() {
    run.i++;
    if (run.i < run.items.length) return renderTask();
    finish();
  }

  function finish() {
    run.done = true;
    const n = run.items.length, score = run.pts / n;
    let st = score >= .9 ? 3 : score >= .7 ? 2 : score >= .5 ? 1 : 0;
    const capped = run.hinted && st === 3;
    if (capped) st = 2;
    const before = ctx.stars(run.topic);
    ctx.setStars(run.topic, st);
    sfx(st >= 2 ? "repair" : st ? "log" : "fail");
    const first = run.items.filter(x => x.tries === 1 && !x.revealed).length;
    el.main.innerHTML = `
      <div class="sph-end">
        <div class="sph-ptitle">${esc(topicTitle(run.topic))}</div>
        <div class="sph-bigstars">${starsTxt(st)}</div>
        <p class="sph-score">${Math.round(score * 100)} % · napoprvé ${first} z ${n}${st > before ? ` · <b>nový rekord</b>` : ""}</p>
        <div class="sph-metis">${face()}<div class="sph-say"><p>${END[st]}</p>
          ${capped ? `<p>Tentokrát jsem ti radila, proto dvě hvězdy. Zkus to příště sám a třetí je tvoje.</p>` : ""}</div></div>
        <div class="sph-actions center">
          <button type="button" class="btn btn-ghost sph-home">Zpět na okruhy</button>
          <button type="button" class="btn btn-primary sph-again">Hrát znovu</button>
        </div>
      </div>`;
    el.main.querySelector(".sph-again").addEventListener("click", () => start(run.topic));
    el.main.querySelector(".sph-home").addEventListener("click", () => { run = null; renderList(); home(); });
    renderList();
    ctx.onDone && ctx.onDone();
  }

  /* ---------------- veřejné ---------------- */
  function init(c) { ctx = c; D.withPredict(); mount(); }
  function open() {
    renderList();
    if (!run) home();
    el.box.classList.remove("hidden");
    sfx("bubble");
  }
  function close() { el.box.classList.add("hidden"); }

  return { init, open, close, _start: start, _run: () => run };
})();
