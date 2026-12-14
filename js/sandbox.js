/* =========================================================
   PÍSKOVIŠTĚ — volný Python mimo opravy lodi
   Vlastní editor a terminál, žádná diagnostika ani pokusy.
   Kód se ukládá do profilu (storage: sandbox). Nabízí ukázky
   k osnově, aby si hráč mohl pojmy vyzkoušet po svém.
   ========================================================= */
window.HEKATE = window.HEKATE || {};

HEKATE.Sandbox = (function () {
  let ctx = null, el = {}, editor = null, errLine = null, fileName = "piskoviste.py";

  const WELCOME = `# Pískoviště – tady nic neopravuješ, jen zkoušíš.
# Napiš libovolný Python a spusť ho (Ctrl+Enter).
# Vlevo nahoře najdeš ukázky ke všem pojmům ze hry.

posadka = ["kapitán", "Métis", "Alfa", "Beta"]
for clen in posadka:
    print(f"Na palubě: {clen}")
`;

  /* Ukázky podle osnovy – krátké, upravitelné, s náměty k pokusům. */
  const EXAMPLES = [
    { t: "print() a řetězce", c: `print("Hekaté volá Zemi")
print("Rok plavby", 214)
print("A" * 10)
# Zkus: vypiš své jméno 3× na jeden řádek.` },
    { t: "Proměnné a typy", c: `kyslik = 23          # int
tlak = 101.3         # float
lod = "Hekaté"       # str
v_poradku = True     # bool
print(type(kyslik), type(tlak), type(lod), type(v_poradku))
# Zkus: převeď "42" na číslo pomocí int() a přičti 8.` },
    { t: "Operátory", c: `energie = 85 * 7
print("Celkem:", energie, "kW")
print("Celočíselně:", 17 // 5, "zbytek:", 17 % 5)
print("Mocnina:", 2 ** 10)
# Zkus: kolik dní je 300 hodin? (// a %)` },
    { t: "f-string a indexy", c: `zprava = "VODA NALEZENA"
print(zprava[0], zprava[-1])
print(zprava[:4])
print(zprava.lower(), len(zprava))
planeta = "Kerberos-7"
print(f"Sonda ELPIS na planetě {planeta}: {zprava}")` },
    { t: "if / elif / else", c: `teplota = 15
if teplota < 18:
    print("Topím")
elif teplota > 24:
    print("Chladím")
else:
    print("Akorát")
# Zkus: přidej větev pro teplotu pod nulou.` },
    { t: "Seznamy a for", c: `druhy = ["pšenice", "včely", "losos", "dub"]
druhy.append("orchidej")
for i, d in enumerate(druhy, 1):
    print(i, d)
print("Počet druhů:", len(druhy))` },
    { t: "while a break", c: `palivo = 100
den = 0
while True:
    palivo -= 13
    den += 1
    if palivo < 20:
        break
print(f"Rezerva dosažena po {den} dnech, zbývá {palivo} %")` },
    { t: "Funkce", c: `def doba_letu(vzdalenost, rychlost=4):
    """Vrátí počet dní letu."""
    return vzdalenost / rychlost

print(doba_letu(50))
print(doba_letu(50, rychlost=5))
# Zkus: napiš funkci, která převede °C na °F.` },
    { t: "Slovníky", c: `katalog = {"pšenice": 4, "včely": 2, "orchidej": 1}
katalog["dub"] = 3
for druh, pocet in katalog.items():
    print(f"{druh:10} {pocet} kontejnerů")
print("Celkem:", sum(katalog.values()))` },
    { t: "try / except", c: `vstupy = ["12", "osm", "5"]
for v in vstupy:
    try:
        print(int(v) * 2)
    except ValueError:
        print(f"'{v}' není číslo – přeskakuji")` },
    { t: "Třída a objekt", c: `class Dron:
    def __init__(self, jmeno, baterie=100):
        self.jmeno = jmeno
        self.baterie = baterie

    def pracuj(self, kolik):
        self.baterie -= kolik
        print(f"{self.jmeno}: baterie {self.baterie} %")

alfa = Dron("Alfa")
alfa.pracuj(30)
beta = Dron("Beta", 60)
beta.pracuj(10)` },
    { t: "Dědičnost a polymorfismus", c: `class Modul:
    def __init__(self, nazev):
        self.nazev = nazev
    def stav(self):
        return "neznámý"
    def __str__(self):
        return f"{self.nazev}: {self.stav()}"

class Stit(Modul):
    def stav(self):
        return "drží"

class Reaktor(Modul):
    def stav(self):
        return "90 %"

for m in [Stit("Aigis"), Reaktor("Pyr")]:
    print(m)` }
  ];

  const sfx = n => HEKATE.Sfx && HEKATE.Sfx.play(n);
  const esc = s => String(s).replace(/[&<>"]/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]));

  function mount() {
    const box = document.createElement("div");
    box.className = "sandbox-dlg hidden";
    box.setAttribute("role", "dialog");
    box.setAttribute("aria-modal", "true");
    box.setAttribute("aria-label", "Pískoviště");
    box.innerHTML = `
      <div class="sandbox-card panel editor-panel">
        <header class="lb-head">
          <div>
            <div class="lb-title">Pískoviště <span lang="grc">Γυμνάσιον</span></div>
            <div class="lb-sub">Volný Python · nic se nehodnotí, nic se nepočítá · kód se ukládá</div>
          </div>
          <button type="button" class="lb-close" aria-label="Zavřít (Esc)" title="Zavřít (Esc)">×</button>
        </header>
        <div class="sb-tools">
          <select class="sb-examples" aria-label="Ukázky">
            <option value="">📂 Ukázky…</option>
            ${EXAMPLES.map((e, i) => `<option value="${i}">${esc(e.t)}</option>`).join("")}
          </select>
          <button type="button" class="btn btn-ghost sb-load" title="Otevřít soubor .py z počítače">📂 Načíst .py</button>
          <button type="button" class="btn btn-ghost btn-icon sb-copy" title="Kopírovat kód do schránky" aria-label="Kopírovat kód">⧉</button>
          <button type="button" class="btn btn-ghost btn-icon sb-save" title="Stáhnout kód jako soubor .py" aria-label="Stáhnout kód">⤓</button>
          <span class="sb-spacer"></span>
          <button type="button" class="btn btn-ghost sb-clear" title="Vymazat výstup terminálu">Vyčistit výstup</button>
          <button type="button" class="btn btn-ghost sb-new" title="Prázdný soubor">Nový</button>
          <button type="button" class="btn sb-run" title="Spustit (Ctrl+Enter)">▶ Spustit</button>
        </div>
        <div class="sb-body">
          <div class="editor-wrap sb-editor"><textarea class="sb-code" spellcheck="false"></textarea></div>
          <div class="sb-term terminal" aria-live="polite"></div>
        </div>
      </div>`;
    document.body.appendChild(box);
    el = {
      box, term: box.querySelector(".sb-term"), sel: box.querySelector(".sb-examples"),
      ta: box.querySelector(".sb-code")
    };
    box.addEventListener("click", e => { if (e.target === box) close(); });
    box.querySelector(".lb-close").addEventListener("click", close);
    box.querySelector(".sb-run").addEventListener("click", run);
    box.querySelector(".sb-clear").addEventListener("click", () => { el.term.innerHTML = ""; });
    box.querySelector(".sb-load").addEventListener("click", load);
    box.querySelector(".sb-copy").addEventListener("click", e => {
      const btn = e.currentTarget;
      HEKATE.CodeShare.copy(editor.get()).then(ok => {
        HEKATE.CodeShare.flash(btn, ok ? "✔" : "✖");
        if (!ok) line("Kopírování se nepovedlo. Označ kód (Ctrl+A) a zkopíruj ho ručně (Ctrl+C).", "t-fail");
      });
    });
    box.querySelector(".sb-save").addEventListener("click", e => {
      const f = HEKATE.CodeShare.download(fileName, editor.get());
      HEKATE.CodeShare.flash(e.currentTarget, "✔");
      line("Kód uložen do souboru " + f + ".", "t-ok");
    });
    box.querySelector(".sb-new").addEventListener("click", () => {
      if (editor.get().trim() && !confirm("Začít s prázdným souborem? Současný kód v pískovišti se ztratí.")) return;
      editor.set(""); fileName = "piskoviste.py"; editor.focus();
    });
    el.sel.addEventListener("change", () => {
      const ex = EXAMPLES[el.sel.value];
      el.sel.value = "";
      if (!ex) return;
      const cur = editor.get().trim();
      if (cur && cur !== WELCOME.trim() && !EXAMPLES.some(e => e.c.trim() === cur) &&
          !confirm(`Nahradit současný kód ukázkou „${ex.t}“?`)) return;
      editor.set(ex.c); fileName = "piskoviste.py"; editor.focus();
    });
    document.addEventListener("keydown", e => {
      if (e.key === "Escape" && !box.classList.contains("hidden")) close();
    });
    setupEditor();
    // Okno se otevírá animací se zmenšením: editor si během ní změří menší výšku řádku
    // a kurzor by pak neseděl na řádcích. Po doběhnutí animace proto rozměry přeměří.
    box.querySelector(".sandbox-card").addEventListener("animationend", e => { if (e.target === e.currentTarget) editor.refresh(); });
    if (document.fonts) document.fonts.ready.then(() => editor.refresh());
  }

  function setupEditor() {
    const ta = el.ta;
    ta.value = ctx.getCode() || WELCOME;
    if (window.CodeMirror) {
      const cm = CodeMirror.fromTextArea(ta, {
        mode: "python", theme: "hekate", lineNumbers: true, indentUnit: 4, tabSize: 4, matchBrackets: true,
        extraKeys: {
          "Tab": c => c.somethingSelected() ? c.indentSelection("add") : c.replaceSelection("    ", "end"),
          "Shift-Tab": c => c.indentSelection("subtract"),
          "Ctrl-Enter": run, "Cmd-Enter": run
        }
      });
      cm.on("change", () => { clearErr(); ctx.setCode(cm.getValue()); });
      cm.on("focus", () => cm.refresh());   // pojistka: přeměřit řádky, kdyby se okno mezitím změnilo
      cm.on("keydown", (c, e) => { if (e.key.length === 1 || e.key === "Backspace" || e.key === "Enter") sfx("key"); });
      editor = {
        get: () => cm.getValue(), set: v => cm.setValue(v), focus: () => cm.focus(), refresh: () => cm.refresh(),
        mark: n => { cm.addLineClass(n - 1, "wrap", "cm-error-line"); cm.scrollIntoView({ line: n - 1, ch: 0 }, 40); },
        unmark: n => cm.removeLineClass(n - 1, "wrap", "cm-error-line")
      };
    } else {
      ta.addEventListener("input", () => ctx.setCode(ta.value));
      ta.addEventListener("keydown", e => { if (e.key === "Enter" && e.ctrlKey) { e.preventDefault(); run(); } });
      editor = { get: () => ta.value, set: v => { ta.value = v; ctx.setCode(v); }, focus: () => ta.focus(), refresh() {}, mark() {}, unmark() {} };
    }
  }

  function clearErr() { if (errLine) { editor.unmark(errLine); errLine = null; } }

  function line(text, cls, html) {
    const d = document.createElement("div");
    d.className = "t-line " + cls;
    if (html) d.innerHTML = text; else d.textContent = text;
    el.term.appendChild(d);
    el.term.scrollTop = el.term.scrollHeight;
  }

  function run() {
    if (!HEKATE.Py.ready()) { line("Jádro Pythonu se ještě načítá, chvíli strpení…", "t-sys"); return; }
    clearErr();
    if (el.term.childElementCount) line("", "t-sep");
    line("$ python " + fileName, "t-cmd");
    const res = HEKATE.Py.run(editor.get());
    if (res.output) line(res.output.replace(/\n$/, ""), "t-out");
    else if (!res.error) line("(program nic nevypsal)", "t-sys");
    if (res.error) {
      const err = res.error;
      const type = err.type === "StepLimit" ? "Zastaveno" : err.type;
      line(`✖ ${type}${err.line ? ` (řádek ${err.line})` : ""}: ${err.message}`, "t-err");
      if (err.text) line("    " + err.text, "t-err");
      line(HEKATE.Py.explain(err), "t-explain", true);
      if (err.line) { errLine = err.line; editor.mark(err.line); }
      sfx("error");
      ctx.onError && ctx.onError(err.type);
    } else sfx("run");
    ctx.onRun && ctx.onRun();
  }

  function load() {
    HEKATE.CodeShare.pickFile().then(f => {
      if (!f) return;
      const cur = editor.get().trim();
      if (cur && cur !== WELCOME.trim() && !EXAMPLES.some(e => e.c.trim() === cur) &&
          !confirm(`Nahradit současný kód souborem „${f.name}“?`)) return;
      editor.set(f.text);
      fileName = /\.py$/i.test(f.name) ? f.name : f.name.replace(/\.[^.]*$/, "") + ".py";
      line(`Načten soubor ${f.name}. Spustíš ho tlačítkem ▶ Spustit nebo Ctrl+Enter.`, "t-sys");
      editor.focus();
    });
  }

  function init(c) { ctx = c; mount(); }
  function open() {
    el.box.classList.remove("hidden");
    setTimeout(() => { editor.refresh(); editor.focus(); }, 30);
    setTimeout(() => editor.refresh(), 450);   // po doběhnutí úvodní animace okna
  }
  function close() { el.box.classList.add("hidden"); }

  return { init, open, close, examples: EXAMPLES };
})();
