/* =========================================================
   MÉTIS · Μῆτις — palubní AI (předstíraná, offline)
   Nejde o jazykový model: dotaz se rozpozná podle klíčových slov,
   kód hráče se potichu spustí a ověří (stejně jako "Opravit systém")
   a odpověď se složí z připravených textů (metis-data.js).

   Kvalita odpovědi závisí na kvalitě dotazu (promptu):
     KONTEXT      – co se děje (chyba, řádek, výstup, co jsem zkusil)
     KONKRÉTNOST  – čeho se týká (úkol, řádek, proměnná, pojem)
     CÍL          – co chci (vysvětlit, najít chybu, poradit krok)
   0–1 bod → Métis se doptá a ukáže, jak dotaz vylepšit
   2 body  → nasměruje (navádějící otázka k úkolu, pojem)
   3 body  → navíc konkrétní diagnostika a příklad
   Hotové řešení nikdy neprozradí – to je jen v Nápovědě.
   ========================================================= */
window.HEKATE = window.HEKATE || {};

HEKATE.Metis = (function () {
  const D = HEKATE.MetisData;
  let ctx = null;           // { getCode, isCompleted, onAsk, getAsked }
  let level = null;
  const history = {};       // { [levelId]: [ {who, html, q?} ] }
  let busy = false;

  /* ================= text ================= */
  const norm = s => s.toLowerCase().normalize("NFD").replace(/[̀-ͯ]/g, "");
  const tokensOf = n => n.split(/[^a-z0-9_]+/).filter(Boolean);
  const esc = s => String(s).replace(/[&<>"]/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]));
  const pick = a => a[Math.floor(Math.random() * a.length)];

  const ORD = { prvni: 1, druh: 2, treti: 3, ctvrt: 4, pat: 5, sest: 6 };
  function taskNumber(n) {
    let m = n.match(/(?:ukol\w*|bod\w*|krok\w*|zadani\w*)\s*(?:c\.?|cislo)?\s*(\d)/) || n.match(/(\d)\s*\.?\s*(?:ukol|bod|krok)/);
    if (m) return +m[1];
    m = n.match(/(prvni|druh\w*|treti\w*|ctvrt\w*|pat\w*|sest\w*)\s+(?:ukol|bod|krok)/);
    if (m) for (const k in ORD) if (m[1].startsWith(k)) return ORD[k];
    return null;
  }
  function lineNumber(n) {
    const m = n.match(/(?:radk\w*|radek)\s*(?:c\.?|cislo)?\s*(\d+)/) || n.match(/(\d+)\s*\.\s*radk/);
    return m ? +m[1] : null;
  }

  /* ================= pojmy ================= */
  function keyHit(key, n, toks) {
    let generic = false;
    if (key[0] === "~") { generic = true; key = key.slice(1); }
    let hit;
    if (key[0] === "=") hit = toks.includes(key.slice(1));
    else if (/[^a-z0-9_ ]/.test(key)) hit = n.includes(key);
    else if (key.includes(" ")) hit = n.includes(key);
    else hit = toks.some(t => t.startsWith(key));
    return hit ? (generic ? 1 : key.replace(/^=/, "").length + 2) : 0;
  }
  function findConcept(n, toks) {
    const focus = new Set(levelData().flatMap(t => t.c));
    let best = null, bestScore = 0;
    for (const g of D.GLOSSARY) {
      let s = 0;
      for (const k of g.k) s += keyHit(k, n, toks);
      if (s && focus.has(g.id)) s += 3;
      if (s > bestScore) { bestScore = s; best = g; }
    }
    return best;
  }
  const concept = id => D.GLOSSARY.find(g => g.id === id);
  const levelData = () => (level && D.LEVELS[level.id]) || [];
  const realTasks = () => level ? level.task.length - 1 : 0;   // poslední úkol je vždy „Klikni na Opravit“

  /* ================= kvalita dotazu ================= */
  function codeIdents() {
    const ids = new Set();
    (ctx.getCode() || "")
      .replace(/("""[\s\S]*?"""|'''[\s\S]*?'''|"[^"\n]*"|'[^'\n]*')/g, " ")   // bez textů v uvozovkách
      .replace(/#.*$/gm, "")                                                 // a bez komentářů
      .replace(/[A-Za-z_][A-Za-z0-9_]*/g, w => { if (w.length >= 3) ids.add(norm(w)); });
    return ids;
  }
  function quality(raw, n, toks) {
    const ids = codeIdents();
    const words = toks.length;
    const mentionsCode = toks.some(t => ids.has(t)) || /[()=\[\]"'`:]/.test(raw.replace(/[?!.,]+$/, ""));
    const kontext = words >= 3 && (
      /(chyb|error|hlas|terminal|vypis|vystup|radk|radek|zkusil|zkousel|zkousim|napsal|mam tam|mam napsan|spadl|pada|nefung|nejde|zvyrazn|cerven|diagnost|neprojde|neprosl|vyjde|vychazi|misto|bezi|probehl|spustil)/.test(n)
      || mentionsCode || taskNumber(n) !== null);
    const konkretni = taskNumber(n) !== null || lineNumber(n) !== null || mentionsCode
      || /error\b|nameerror|syntaxerror|typeerror/.test(n) || !!findConcept(n, toks);
    const cil = /\?/.test(raw) || toks.some(t => /^(jak|proc|co|kde|kdy|kter\w*|muzes|muzete|vysvetl\w*|porad\w*|pomoz\w*|pomoc|chci|chtel|potrebuj\w*|zkontroluj|ukaz\w*|najdi|rekni|znamena)$/.test(t));
    return { kontext, konkretni, cil, score: kontext + konkretni + cil };
  }

  /* ================= diagnostika ================= */
  function analyze() {
    if (!HEKATE.Py || !HEKATE.Py.ready()) return { state: "notready" };
    const code = ctx.getCode();
    const res = HEKATE.Py.run(code);
    if (res.error) {
      const ln = res.error.line;
      return { state: "error", err: res.error, line: ln, lineText: ln ? (code.split("\n")[ln - 1] || "").trim() : "" };
    }
    const chk = HEKATE.Py.check(level.check);
    if (chk.passed) return { state: "passed" };
    return { state: "fail", msg: chk.message, task: chk.task || null };
  }

  /* ================= odpovědi ================= */
  const NOISE = ["⟨šum⟩", "⟨▒▒ ztráta dat ▒▒⟩", "⟨praskání⟩", "⟨Μ̷ῆ̸τ̵ι̷ς̶⟩"];
  const chip = id => { const g = concept(id); return g ? `<button type="button" class="m-chip" data-ask="Co je ${esc(g.t)}? Vysvětli mi to.">${esc(g.t)}</button>` : ""; };
  const chips = ids => ids && ids.length ? `<div class="m-chips">${ids.map(chip).join("")}</div>` : "";
  const pre = c => `<pre><code>${esc(c)}</code></pre>`;

  function exampleFor(a) {
    if (a.state === "error" && a.line) return `Na řádku ${a.line} mi terminál hlásí ${a.err.type}. Co ta chyba znamená a kde ji mám hledat?`;
    if (a.state === "fail" && a.task) return `Program běží, ale nevím si rady s úkolem ${a.task}. Na co se mám zaměřit?`;
    const c = levelData()[0];
    const g = c && concept(c.c[0]);
    return g ? `Co je ${g.t} a jak ho použít v úkolu 1?` : "Jak mám začít s úkolem 1?";
  }

  function coach(q, a) {
    const missing = [];
    if (!q.kontext) missing.push("<b>Kontext</b> – co se děje? Co hlásí terminál, na kterém řádku, co jsi už zkusil?");
    if (!q.konkretni) missing.push("<b>Konkrétnost</b> – čeho se dotaz týká? Číslo úkolu, řádek, jméno proměnné nebo pojem.");
    if (!q.cil) missing.push("<b>Cíl</b> – co ode mě chceš? Vysvětlit, najít chybu, poradit další krok?");
    let crumb = "";
    if (q.score === 1) {
      if (a.state === "error") crumb = `<p>Zachytila jsem jen útržek: program padá${a.line ? ` na řádku <b>${a.line}</b>` : ""}.</p>`;
      else if (a.state === "fail" && a.task) crumb = `<p>Zachytila jsem jen útržek: problém je někde v <b>úkolu ${a.task}</b>.</p>`;
      else if (a.state === "passed") crumb = `<p>Zachytila jsem jen útržek: program vypadá funkčně.</p>`;
    }
    return `<p>${pick(NOISE)} Mé jádro je po zásahu meteoritu poškozené, kapitáne. Rozumím jen jasně položeným otázkám.</p>
      ${crumb}<p>Doplň prosím:</p><ul>${missing.map(m => `<li>${m}</li>`).join("")}</ul>
      <p class="m-try">Třeba takhle: <i>„${esc(exampleFor(a))}“</i></p>`;
  }

  function errorReply(q, a, userLine) {
    const e = a.err;
    let h = `<p>Program spadne${a.line ? ` na řádku <b>${a.line}</b>` : ""} s chybou <code>${esc(e.type === "StepLimit" ? "zacyklení" : e.type)}</code>.</p>`;
    if (userLine && a.line && userLine !== a.line) {
      h += /Error$/.test(e.type) && /Syntax|Indentation|Tab/.test(e.type)
        ? `<p>Ptáš se na řádek ${userLine}, ale Python teď hlásí řádek ${a.line}. Chyby v zápisu hledá v celém programu ještě <b>před</b> spuštěním, proto je musíš opravit jako první${userLine === a.line - 1 ? " – a někdy je viník opravdu o řádek výš" : ""}.</p>`
        : `<p>Ptáš se na řádek ${userLine}, ale program teď padá na řádku ${a.line}. Začni tím.</p>`;
    }
    h += `<p>${HEKATE.Py.explain(e)}</p>`;
    const gid = { NameError: "nameerror", SyntaxError: "syntaxerror", IndentationError: "indentationerror", TypeError: "typeerror",
      ValueError: "valueerror", IndexError: "indexerror", KeyError: "keyerror", AttributeError: "attributeerror",
      ZeroDivisionError: "zerodivision", StepLimit: "nekonecny" }[e.type];
    if (q.score >= 3 && a.lineText) {
      h += `<p>Podívej se na ten řádek pozorně, znak po znaku:</p>${pre(a.lineText)}`;
      if (e.message && e.type !== "StepLimit") h += `<p class="m-dim">Původní hláška Pythonu: <code>${esc(e.message)}</code></p>`;
      h += `<p>Co na něm Python nemůže pochopit? Porovnej ho s příkladem v Kodexu.</p>`;
    } else if (q.score >= 3) {
      h += `<p>Co se na tom místě v programu děje? Porovnej ho s příkladem v Kodexu.</p>`;
    } else {
      h += `<p class="m-dim">Kdybys mi napsal víc (co hlásí terminál, co jsi zkusil a co chceš vědět), řeknu ti přesněji, kam se dívat.</p>`;
    }
    return h + chips(gid ? [gid] : []);
  }

  function taskReply(q, a, n, explicit) {
    const total = realTasks();
    if (n > total) return n === total + 1
      ? `<p>Úkol ${n} je jen kliknutí na <b>⚒ Opravit systém</b> – diagnostika pak ověří všechno ostatní.</p>`
      : `<p>Tento systém má jen ${total + 1} úkolů, kapitáne.</p>`;
    const t = levelData()[n - 1];
    let h = "";
    if (explicit && a.state === "fail" && a.task && a.task > n)
      return `<p>Úkol ${n} podle mé diagnostiky už vypadá <b>splněný ✓</b>. Teď tě brzdí úkol ${a.task}.</p>` + taskReply(q, a, a.task, false);
    else if (explicit && a.state === "passed")
      h += `<p>Podle diagnostiky je celý program v pořádku, takže i úkol ${n} ✓.</p>`;
    h += `<p><b>Úkol ${n}:</b> ${t ? t.q : "Přečti si zadání v záložce Úkol a rozděl ho na menší kroky."}</p>`;
    if (q.score >= 3) {
      if (a.state === "fail" && a.task === n) h += `<p>Diagnostika lodi k tomu hlásí: <i>${esc(a.msg)}</i></p>`;
      const g = t && concept(t.c[0]);
      if (g) h += `<p class="m-dim">Připomenu ${esc(g.t)}: ${g.x}</p>${pre(g.e)}<p class="m-dim">Příklad je schválně o něčem jiném – přenést ho do tvého programu musíš sám.</p>`;
    } else {
      h += `<p class="m-dim">Napiš mi víc (co jsi zkusil, co vidíš v terminálu) a ukážu ti i příklad.</p>`;
    }
    return h + chips(t ? t.c : []);
  }

  function diagnoseReply(q, a, n) {
    if (a.state === "notready") return `<p>Palubní jádro Pythonu se ještě probouzí, nemůžu program prověřit. Zatím ti řeknu, čím začít:</p>` + taskReply(q, a, 1, false);
    if (a.state === "error") return errorReply(q, a, lineNumber(n));
    if (a.state === "passed") return ctx.isCompleted(level.id)
      ? `<p>Tento systém už běží a program prochází diagnostikou ✓. Můžeš pokračovat dalším systémem.</p>`
      : `<p>Prověřila jsem program: diagnostika by teď měla projít ✓. Klikni na <b>⚒ Opravit systém</b>.</p>`;
    // fail
    const t = a.task || 1;
    let h = `<p>Program běží bez pádu, ale ${a.task ? `<b>úkol ${a.task}</b> ještě není hotový` : "diagnostika s ním ještě není spokojená"}.</p>`;
    if (!a.task && q.score >= 3) h += `<p>Diagnostika lodi hlásí: <i>${esc(a.msg)}</i></p>`;
    return h + taskReply(q, a, t, false);
  }

  function conceptReply(q, g) {
    const uses = levelData().map((t, i) => t.c.includes(g.id) ? i + 1 : 0).filter(Boolean);
    let h = `<p><b>${esc(g.t)}</b> — ${g.x}</p>`;
    if (q.score >= 2) h += pre(g.e);
    else h += `<p class="m-dim">Zeptej se celou větou (třeba „Co je … a jak se používá?“) a ukážu ti i příklad.</p>`;
    if (uses.length) h += `<p>V tomto systému se ti to hodí v ${uses.length > 1 ? "úkolech" : "úkolu"} ${uses.join(" a ")}.</p>`;
    return h;
  }

  const HOW_TO_ASK = `<p>Dobrý dotaz má tři části:</p>
    <ul><li><b>Kontext</b> – co se děje: co hlásí terminál, na kterém řádku, co jsi zkusil.</li>
    <li><b>Konkrétnost</b> – čeho se týká: úkol, řádek, proměnná, pojem.</li>
    <li><b>Cíl</b> – co chceš: vysvětlit, najít chybu, poradit další krok.</li></ul>
    <p>Čím lepší dotaz, tím přesněji odpovím. Pod každou tvou zprávou uvidíš, které části se ti povedly.</p>
    <p class="m-try">Slabý dotaz: <i>„nefunguje to“</i><br>Dobrý dotaz: <i>„Na řádku 6 mi terminál hlásí NameError. Co znamená a co mám zkontrolovat?“</i></p>`;

  function answer(raw) {
    const n = norm(raw).trim(), toks = tokensOf(n);
    const q = quality(raw, n, toks);
    const say = (html, counts = true) => ({ html, q, counts });

    if (!toks.length) return say(`<p>${pick(NOISE)} …</p>`, false);

    if (/(reseni|vyres|napis\w* (mi )?(to|kod|cel|program|funkc|tridu)|udelej\w* (to )?(za me|mi)|dej mi (kod|odpoved|reseni|vysledek)|cely kod|hotov\w* kod|opsat|zkopir)/.test(n))
      return say(`<p>To neudělám, kapitáne. Kdo si nechá loď opravit strojem, příště ji sám neopraví – a v hlubokém vesmíru nebudu vždycky funkční.</p>
        <p>Hotové řešení najdeš v záložce <b>Nápověda</b> jako poslední kartu. Raději mi napiš, kde ses zasekl, a povedu tě krok za krokem.</p>`);

    if (/(kdo (jsi|si|ste)|co (jsi|si) zac|co umis|jak se jmenujes|predstav se)/.test(n))
      return say(`<p>Jsem <b>Métis</b> (Μῆτις), palubní umělá inteligence Hekaté. Jméno mám po titánce moudré rady – i Zeus se jí radil.</p>
        <p>Umím prověřit tvůj program, vysvětlit chybu nebo pojem z Kodexu a navést tě k řešení úkolu. Hotový kód ti ale nedám.</p>${HOW_TO_ASK}`, false);

    if (/(jak se (mam |ma )?(ptat|zeptat)|jak (mam )?psat (dotaz|prompt)|prompt|dobry dotaz)/.test(n))
      return say(HOW_TO_ASK, false);

    if (toks.length <= 4 && /^(ahoj|cau|zdravim|nazdar|dobry den|dobre rano|hej|hello|hi)\b/.test(n))
      return say(`<p>Zdravím, kapitáne. Systém <b>${esc(HEKATE.roadmap[level.id - 1].name)}</b> čeká na opravu. S čím ti mám pomoct?</p>`, false);

    if (toks.length <= 5 && !/\bne(fung|jde)/.test(n) && toks.some(t => /^(dik\w*|dekuj\w*|super|paradn\w*|skvel\w*|vyborn\w*)$/.test(t) || /uz to (jde|funguje)/.test(n)))
      return say(`<p>${pick(["Ráda jsem pomohla, kapitáne.", "Hekaté je ve správných rukou.", "Výborně. Další systém čeká."])}</p>`, false);

    const n_task = taskNumber(n);
    const g = findConcept(n, toks);
    const explainWords = /(co je|co jsou|co znamen|vysvetl|jak funguj|k cemu|rozdil|jak se pis|jak se zapisuj|jak se pouziva|jak pouzit|priklad|nevim co je)/.test(n);
    const errorWords = /(chyb|error|hlas|spadl|pada|nefung|nejde|zvyrazn|cerven|nespust|zacykl|zasekl)/.test(n);
    const helpWords = /(co mam|co dal|jak dal|jak zacit|jak mam|nevim|pomoc|pomoz|porad|napov|zkontroluj|je to (dobre|spravne)|proc (to )?(nepro|neproch|neprojd)|neprojde|diagnost|dalsi krok|zaseknut|zasekl|co je spatne|kde je|hotov|v poradku|spravne|muzu (ho |to )?oprav)/.test(n);

    // pojem: „co je …“ má přednost, pokud se neptá zároveň na svou chybu
    if (explainWords && g && !(errorWords && /moj|mi |mam/.test(n)))
      return say(q.score >= 1 ? conceptReply(q, g) : coach(q, { state: "?" }));
    if (explainWords && !g)
      return say(`<p>Takový pojem v paměťových bankách nenacházím. V tomto systému pracuješ s: ${level.concepts.map(c => `<code>${esc(c)}</code>`).join(", ")}.</p>
        <p class="m-dim">Zkus se zeptat na některý z nich.</p>`);

    if (n_task !== null || errorWords || helpWords) {
      const a = analyze();
      if (q.score <= 1) return say(coach(q, a));
      if (n_task !== null && !(errorWords && a.state === "error")) return say(taskReply(q, a, n_task, true));
      return say(diagnoseReply(q, a, n));
    }

    if (g) return say(conceptReply(q, g));

    return say(`<p>${pick(NOISE)} Tomu nerozumím, kapitáne. Moje znalosti se týkají tvého programu, chyb, úkolů a pojmů z Kodexu.</p>
      <p class="m-try">Zkus třeba: <i>„${esc(exampleFor({ state: "?" }))}“</i></p>`, false);
  }

  /* ================= rozhraní: plovoucí avatar + dialog ================= */
  let el = {};               // odkazy na prvky
  let faces = [];            // živé CRT obličeje (avatar, hlavička dialogu)
  let faceImg = "";          // statický obrázek obličeje do zpráv
  let failStreak = 0, bubbleTimer = 0;

  function mount() {
    const fab = document.createElement("div");
    fab.className = "metis-fab";
    fab.innerHTML = `
      <div class="metis-bubble hidden" role="status">
        <button type="button" class="metis-bubble-text"></button>
        <button type="button" class="metis-bubble-x" aria-label="Zavřít">×</button>
      </div>
      <button type="button" class="metis-orb" aria-label="Métis – palubní AI" aria-expanded="false" title="Métis – palubní AI">
        <canvas></canvas><span class="metis-orb-glass"></span>
      </button>`;
    const dlg = document.createElement("section");
    dlg.className = "metis-dlg hidden";
    dlg.setAttribute("role", "dialog");
    dlg.setAttribute("aria-label", "Métis – palubní AI");
    dlg.innerHTML = `
      <div class="metis-dlg-bg" aria-hidden="true"></div>
      <header class="metis-dlg-head">
        <div class="metis-dlg-face"><canvas></canvas><span class="metis-orb-glass"></span></div>
        <div class="metis-who">
          <div class="metis-name">Métis <span lang="grc">Μῆτις</span></div>
          <div class="metis-role">palubní umělá inteligence</div>
          <div class="metis-status"><i></i>jádro poškozeno · online</div>
        </div>
        <button type="button" class="metis-close" aria-label="Zavřít (Esc)" title="Zavřít (Esc)">×</button>
      </header>
      <div class="metis-log" aria-live="polite"></div>
      <form class="metis-form" autocomplete="off">
        <textarea rows="2" maxlength="400" aria-label="Dotaz pro Métis" placeholder="Zeptej se Métis… (Enter odešle, Shift+Enter nový řádek)"></textarea>
        <button class="btn" type="submit">Odeslat</button>
      </form>
      <div class="metis-foot"><button type="button" class="link-btn" data-ask="Jak se mám ptát?">Jak se mám ptát?</button>
        <span class="metis-count"></span></div>`;
    document.body.append(fab, dlg);

    el = {
      fab, dlg, orb: fab.querySelector(".metis-orb"), bubble: fab.querySelector(".metis-bubble"),
      bubbleText: fab.querySelector(".metis-bubble-text"), log: dlg.querySelector(".metis-log"),
      ta: dlg.querySelector("textarea"), count: dlg.querySelector(".metis-count")
    };

    if (HEKATE.MetisFace) {
      faces = [HEKATE.MetisFace.mount(fab.querySelector("canvas"), 2), HEKATE.MetisFace.mount(dlg.querySelector(".metis-dlg-face canvas"), 2)];
      HEKATE.MetisFace.ready.then(() => {
        const c = document.createElement("canvas");
        HEKATE.MetisFace.draw(c, "open", 1);
        faceImg = c.toDataURL();
        dlg.querySelector(".metis-dlg-bg").style.backgroundImage = `url(${faceImg})`;
        el.log.querySelectorAll(".m-av").forEach(a => a.innerHTML = `<img src="${faceImg}" alt="">`);
      });
    }

    el.orb.addEventListener("click", () => toggle());
    el.bubbleText.addEventListener("click", () => { hideBubble(); open(); });
    fab.querySelector(".metis-bubble-x").addEventListener("click", hideBubble);
    dlg.querySelector(".metis-close").addEventListener("click", () => close());
    dlg.querySelector(".metis-form").addEventListener("submit", e => { e.preventDefault(); send(el.ta.value); });
    el.ta.addEventListener("keydown", e => { if (e.key === "Enter" && !e.shiftKey) { e.preventDefault(); send(el.ta.value); } });
    dlg.addEventListener("click", e => { const b = e.target.closest("[data-ask]"); if (b) send(b.dataset.ask); });
    document.addEventListener("keydown", e => { if (e.key === "Escape" && isOpen()) { close(); el.orb.focus(); } });
    makeDraggable(dlg.querySelector(".metis-dlg-head"));

    if (!localStorage.getItem("hekate.metisIntro")) setTimeout(() => {
      if (isOpen()) return;
      localStorage.setItem("hekate.metisIntro", "1");
      showBubble("Jsem Métis, palubní AI. Když si nebudeš vědět rady, klikni na mě.", 12000);
    }, 3500);
  }

  /* Dialog lze přetáhnout za hlavičku (aby nezakrýval kód); dvojklik ho vrátí do rohu. */
  const POS_KEY = "hekate.metisPos";
  function placeDialog(pos) {
    const d = el.dlg;
    if (!pos) { d.style.left = d.style.top = ""; d.classList.remove("moved"); return; }
    const w = d.offsetWidth || 360, h = d.offsetHeight || 400;
    const x = Math.max(8, Math.min(innerWidth - w - 8, pos.x)), y = Math.max(8, Math.min(innerHeight - h - 8, pos.y));
    d.style.left = x + "px"; d.style.top = y + "px"; d.classList.add("moved");
    return { x, y };
  }
  function makeDraggable(handle) {
    let start = null;
    handle.title = "Přetáhni okno, kam potřebuješ · dvojklik ho vrátí do rohu";
    handle.addEventListener("pointerdown", e => {
      if (e.button !== 0 || e.target.closest("button")) return;
      const r = el.dlg.getBoundingClientRect();
      start = { dx: e.clientX - r.left, dy: e.clientY - r.top };
      handle.setPointerCapture(e.pointerId);
      el.dlg.classList.add("dragging");
    });
    handle.addEventListener("pointermove", e => {
      if (!start) return;
      placeDialog({ x: e.clientX - start.dx, y: e.clientY - start.dy });
    });
    const end = () => {
      if (!start) return;
      start = null; el.dlg.classList.remove("dragging");
      if (el.dlg.classList.contains("moved")) localStorage.setItem(POS_KEY, JSON.stringify({ x: el.dlg.offsetLeft, y: el.dlg.offsetTop }));
    };
    handle.addEventListener("pointerup", end);
    handle.addEventListener("pointercancel", end);
    handle.addEventListener("dblclick", e => { if (!e.target.closest("button")) { localStorage.removeItem(POS_KEY); placeDialog(null); } });
    addEventListener("resize", () => { if (el.dlg.classList.contains("moved")) placeDialog({ x: el.dlg.offsetLeft, y: el.dlg.offsetTop }); });
  }

  const isOpen = () => !el.dlg.classList.contains("hidden");
  function open() {
    if (isOpen()) return;
    hideBubble();
    el.dlg.classList.remove("hidden", "closing");
    el.dlg.classList.add("opening");
    try { const p = JSON.parse(localStorage.getItem(POS_KEY)); if (p) placeDialog(p); } catch (e) { /* výchozí pozice */ }
    el.orb.setAttribute("aria-expanded", "true");
    el.fab.classList.add("active");
    setTimeout(() => el.dlg.classList.remove("opening"), 650);
    scrollDown();
    setTimeout(() => el.ta.focus({ preventScroll: true }), 120);
  }
  function close() {
    if (!isOpen()) return;
    el.dlg.classList.add("closing");
    el.orb.setAttribute("aria-expanded", "false");
    el.fab.classList.remove("active");
    setTimeout(() => { el.dlg.classList.add("hidden"); el.dlg.classList.remove("closing"); }, 260);
  }
  const toggle = () => isOpen() ? close() : open();

  function showBubble(text, ms = 14000) {
    if (isOpen()) return;
    clearTimeout(bubbleTimer);
    el.bubbleText.textContent = text;
    el.bubble.classList.remove("hidden");
    el.fab.classList.add("calling");
    faces.forEach(f => f.talk(true));
    setTimeout(() => faces.forEach(f => f.talk(false)), 1200);
    bubbleTimer = setTimeout(hideBubble, ms);
  }
  function hideBubble() {
    clearTimeout(bubbleTimer);
    el.bubble.classList.add("hidden");
    el.fab.classList.remove("calling");
  }

  function bubble(m) {
    const d = document.createElement("div");
    d.className = "m-msg " + (m.who === "ai" ? "m-ai" : "m-user");
    if (m.who === "ai") d.innerHTML = `<div class="m-av">${faceImg ? `<img src="${faceImg}" alt="">` : ""}</div><div class="m-text">${m.html}</div>`;
    else {
      const q = m.q;
      d.innerHTML = `<div class="m-text">${esc(m.text)}</div>` + (q ? `<div class="m-quality" title="Kvalita dotazu">
        <span class="${q.kontext ? "on" : ""}">Kontext</span><span class="${q.konkretni ? "on" : ""}">Konkrétnost</span><span class="${q.cil ? "on" : ""}">Cíl</span>
        <b>${q.score}/3</b></div>` : "");
    }
    return d;
  }

  function renderLog() {
    el.log.innerHTML = "";
    (history[level.id] || []).forEach(m => el.log.appendChild(bubble(m)));
    updateCount();
    scrollDown();
  }

  function push(m) {
    (history[level.id] = history[level.id] || []).push(m);
    const d = bubble(m);
    d.classList.add("m-new");
    el.log.appendChild(d);
    scrollDown();
  }
  const scrollDown = () => { el.log.scrollTop = el.log.scrollHeight; };

  function updateCount() {
    const c = level ? ctx.getAsked(level.id) : 0;
    el.count.textContent = c ? `dotazů v tomto systému: ${c}` : "";
  }

  function send(text) {
    text = (text || "").trim();
    if (!text || busy || !level) return;
    if (!isOpen()) open();
    el.ta.value = "";
    let reply;
    try { reply = answer(text); }
    catch (e) { console.warn(e); reply = { html: `<p>${pick(NOISE)} Při prověřování programu mi selhal obvod. Zkus program nejdřív spustit tlačítkem ▶ Spustit.</p>`, q: null, counts: false }; }
    push({ who: "user", text, q: reply.q });
    if (reply.counts) { ctx.onAsk(level.id); updateCount(); }

    busy = true;
    faces.forEach(f => f.talk(true));
    const typing = document.createElement("div");
    typing.className = "m-msg m-ai m-typing";
    typing.innerHTML = `<div class="m-av">${faceImg ? `<img src="${faceImg}" alt="">` : ""}</div><div class="m-text"><i></i><i></i><i></i></div>`;
    el.log.appendChild(typing); scrollDown();
    setTimeout(() => {
      typing.remove();
      busy = false;
      push({ who: "ai", html: reply.html });
      setTimeout(() => faces.forEach(f => f.talk(false)), 700);
    }, 500 + Math.min(900, reply.html.length * 1.5));
  }

  /* ================= veřejné API ================= */
  function init(c) { ctx = c; mount(); }

  function setLevel(lvl) {
    level = lvl;
    failStreak = 0;
    if (!history[lvl.id]) history[lvl.id] = [{ who: "ai", html:
      `<p>Zdravím, kapitáne. Jsem <b>Métis</b>, palubní AI. Můžu prověřit tvůj program, vysvětlit chybu nebo pojem a navést tě – hotové řešení ti ale nedám.</p>
       <p>Mé jádro je poškozené, takže rozumím jen jasným dotazům. Napiš, <b>co se děje</b>, <b>čeho se dotaz týká</b> a <b>co chceš vědět</b>.</p>` }];
    renderLog();
  }

  /** Hra hlásí výsledek spuštění / ověření. Po opakovaných nezdarech se Métis nabídne. */
  function notify(ok, kind) {
    if (ok) { failStreak = 0; return; }
    failStreak++;
    if (isOpen()) return;
    if (failStreak === 2 || failStreak === 5 || (failStreak > 5 && failStreak % 4 === 1)) {
      const texts = kind === "error"
        ? ["Program zase padá. Potřebuješ poradit, kapitáne?", "Vidím chybové hlášení. Mám se podívat, co se děje?"]
        : ["Diagnostika pořád neprochází. Potřebuješ poradit, kapitáne?", "Zasekl ses? Zeptej se mě – navedu tě."];
      showBubble(pick(texts));
    }
  }

  return { init, setLevel, notify, open, close, ask: send, _answer: t => answer(t) };
})();
