/* =========================================================
   SIMULÁTOR ŠTÍTU AIGIS — mise
   Hráč píše program, který v každém kole rozhodne, který sektor
   štítu zapnout (horni / stredni / dolni). Mise kopírují osnovu
   a odemykají se opravou systému `unlock`.

   mode  – "script": kód se spustí v každém kole znovu, simulátor
           předem nastaví proměnné z `view` a přečte proměnnou stit;
           "func":   kód se spustí jednou a simulátor pak každé kolo
           volá funkci stit(asteroidy).
   gen(rnd)  – vytvoří kola: { view: data pro hráče, truth: [asteroidy] }
               asteroid = { y: skutečná výška, kind, size, w: škoda při zásahu }
   best(view) – referenční rozhodnutí (pro výpočet nejlepšího možného výsledku)
   ========================================================= */
window.HEKATE = window.HEKATE || {};

(function () {
  const SECT = ["horni", "stredni", "dolni"];
  const sec = y => SECT[Math.min(2, Math.floor(y / 100))];
  const yIn = (rnd, s) => Math.round(s * 100 + 12 + rnd() * 76);
  const int = (rnd, a, b) => a + Math.floor(rnd() * (b - a + 1));
  const shuffle = (rnd, a) => { for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(rnd() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };
  /** Sektor s největším součtem vah. */
  const argmax = (items, weight) => {
    const sum = { horni: 0, stredni: 0, dolni: 0 };
    items.forEach(it => { const w = weight(it); if (w !== null) sum[w[0]] += w[1]; });
    return SECT.reduce((b, s) => sum[s] > sum[b] ? s : b, "horni");
  };
  const parseY = v => typeof v === "number" ? v : (/^\d+$/.test(v) ? +v : null);

  const SECTOR_FN = `def sektor(vyska):
    if vyska < 100:
        return "horni"
    elif vyska < 200:
        return "stredni"
    return "dolni"
`;

  const OBJ_SETUP = `from abc import ABC, abstractmethod

class Teleso(ABC):
    def __init__(self, vyska, velikost):
        self.vyska = vyska
        self.velikost = velikost

    @abstractmethod
    def nebezpeci(self):
        pass

class Kamen(Teleso):
    def nebezpeci(self):
        return self.velikost * 2

class Led(Teleso):
    def nebezpeci(self):
        if self.velikost < 4:
            return 0
        return self.velikost
`;

  HEKATE.SimData = [
    {
      id: 1, unlock: 6, title: "Tři emitory", learn: "if · elif · else",
      mode: "script",
      brief: `<p>Štít má tři sektory a v každém kole smí být zapnutý jen jeden. Každé kolo letí k lodi jeden asteroid.</p>
        <p>Proměnná <code>vyska</code> říká, v jaké výšce asteroid letí (0–299). Nastav proměnnou <code>stit</code> na sektor, kterým proletí:</p>
        <ul><li><code>"horni"</code> pro výšku 0–99</li><li><code>"stredni"</code> pro výšku 100–199</li><li><code>"dolni"</code> pro výšku 200–299</li></ul>`,
      starter: `# Simulátor AIGIS · mise 1 · Tři emitory
# Program se spouští v každém kole znovu.
# vyska = výška asteroidu (0–299), nastavuje ji simulátor

if vyska < 100:
    stit = "horni"
# doplň další větve pro "stredni" a "dolni"
`,
      gen(rnd) {
        const order = shuffle(rnd, [0, 0, 0, 1, 1, 1, 2, 2, 2, int(rnd, 0, 2)]);
        return order.map(s => { const y = yIn(rnd, s); return { view: { vyska: y }, truth: [{ y, kind: "kamen", size: 3, w: 10 }] }; });
      },
      best: v => sec(v.vyska)
    },
    {
      id: 2, unlock: 7, title: "Kámen, nebo led?", learn: "and · or · not",
      mode: "script", energy: 7, off: "vypnuto",
      brief: `<p>Teď letí i kusy ledu. <b>Malý led</b> (velikost menší než 4) se o trup rozprskne bez škody. Velký led a každý kámen trup poškodí.</p>
        <p>Každé zapnutí štítu stojí 1 jednotku energie a energie je jen <b>7</b> – přesně tolik, kolik je nebezpečných asteroidů. Když dojde, štít už nezapneš.</p>
        <p>Proměnné: <code>vyska</code>, <code>typ</code> (<code>"kamen"</code> nebo <code>"led"</code>), <code>velikost</code> (1–5) a <code>energie</code>.
        Nastav <code>stit</code> na sektor, nebo na <code>"vypnuto"</code>, když asteroid neublíží.</p>`,
      starter: `# Simulátor AIGIS · mise 2 · Kámen, nebo led?
# typ = "kamen" nebo "led", velikost = 1–5, energie = zbývající energie štítu

if vyska < 100:
    sektor = "horni"
elif vyska < 200:
    sektor = "stredni"
else:
    sektor = "dolni"

# Teď se štít zapne vždycky a energie brzy dojde.
# Zapni ho jen tehdy, když je asteroid nebezpečný, jinak nastav "vypnuto".
stit = sektor
`,
      gen(rnd) {
        const items = [];
        for (let i = 0; i < 5; i++) items.push({ kind: "kamen", size: int(rnd, 1, 5) });
        for (let i = 0; i < 2; i++) items.push({ kind: "led", size: int(rnd, 4, 5) });
        for (let i = 0; i < 7; i++) items.push({ kind: "led", size: int(rnd, 1, 3) });
        return shuffle(rnd, items).map(a => {
          const y = yIn(rnd, int(rnd, 0, 2)), bad = a.kind === "kamen" || a.size >= 4;
          return { view: { vyska: y, typ: a.kind, velikost: a.size }, truth: [{ y, kind: a.kind, size: a.size, w: bad ? 4 + a.size * 2 : 0 }] };
        });
      },
      best: v => (v.typ === "kamen" || v.velikost >= 4) ? sec(v.vyska) : "vypnuto"
    },
    {
      id: 3, unlock: 9, title: "Roj", learn: "seznam · for · počítadlo",
      mode: "script",
      brief: `<p>Asteroidy teď letí v rojích. V proměnné <code>asteroidy</code> je seznam jejich výšek, třeba <code>[40, 150, 170, 260]</code>.</p>
        <p>Štít pokryje pořád jen jeden sektor. Spočítej, kolik asteroidů letí do kterého sektoru, a nastav <code>stit</code> na ten, kam jich letí <b>nejvíc</b>.</p>`,
      starter: `# Simulátor AIGIS · mise 3 · Roj
# asteroidy = seznam výšek, např. [40, 150, 170, 260]

horni = 0
stredni = 0
dolni = 0

for v in asteroidy:
    pass   # podle výšky v zvyš správné počítadlo

# vyber sektor s největším počtem
stit = "horni"
`,
      gen(rnd) {
        return Array.from({ length: 10 }, () => {
          const main = int(rnd, 0, 2), ys = [];
          const n = int(rnd, 2, 3);
          for (let i = 0; i < n; i++) ys.push(yIn(rnd, main));
          for (let i = 0, m = int(rnd, 1, 3); i < m; i++) { const s = (main + 1 + int(rnd, 0, 1)) % 3; if (ys.filter(y => sec(y) === SECT[s]).length < n - 1) ys.push(yIn(rnd, s)); }
          shuffle(rnd, ys);
          return { view: { asteroidy: ys }, truth: ys.map(y => ({ y, kind: "kamen", size: 2, w: 1 })) };
        });
      },
      best: v => argmax(v.asteroidy, y => [sec(y), 1])
    },
    {
      id: 4, unlock: 12, title: "Váha kamenů", learn: "def · return · slovník",
      mode: "func",
      brief: `<p>Senzory teď hlásí i velikost. Napiš funkci <code>stit(asteroidy)</code>, kterou simulátor zavolá v každém kole.</p>
        <p>Dostane seznam slovníků, např. <code>[{"vyska": 120, "velikost": 3}, {"vyska": 40, "velikost": 1}]</code>, a má <b>vrátit</b> sektor,
        kam míří největší <b>celková velikost</b> asteroidů. Dva malé kameny nadělají méně škody než jeden velký.</p>
        <p>Funkce <code>sektor(vyska)</code> je už hotová.</p>`,
      starter: `# Simulátor AIGIS · mise 4 · Váha kamenů

${SECTOR_FN}
def stit(asteroidy):
    soucty = {"horni": 0, "stredni": 0, "dolni": 0}
    # pro každý asteroid přičti jeho velikost do správného sektoru

    # vrať sektor s největším součtem
    return "horni"
`,
      gen(rnd) {
        return Array.from({ length: 10 }, () => {
          const list = Array.from({ length: int(rnd, 3, 5) }, () => ({ y: yIn(rnd, int(rnd, 0, 2)), size: int(rnd, 1, 5) }));
          return { view: { asteroidy: list.map(a => ({ vyska: a.y, velikost: a.size })) }, truth: list.map(a => ({ y: a.y, kind: "kamen", size: a.size, w: a.size })) };
        });
      },
      best: v => argmax(v.asteroidy, a => [sec(a.vyska), a.velikost])
    },
    {
      id: 5, unlock: 13, title: "Rušené senzory", learn: "try · except · int()",
      mode: "func",
      brief: `<p>Pás je plný prachu a senzory začínají zlobit. Výška teď někdy přijde jako text, třeba <code>"145"</code>, a někdy úplně chybí: <code>"???"</code>.</p>
        <p>Úkol je stejný jako v misi 4, jen výšku nejdřív převeď na číslo pomocí <code>int()</code>. Asteroid, jehož výšku nejde přečíst,
        přeskoč – použij <code>try / except ValueError</code>. Program nesmí spadnout.</p>`,
      starter: `# Simulátor AIGIS · mise 5 · Rušené senzory
# vyska může být číslo 145, text "145", nebo nečitelné "???"

${SECTOR_FN}
def stit(asteroidy):
    soucty = {"horni": 0, "stredni": 0, "dolni": 0}
    for a in asteroidy:
        s = sektor(a["vyska"])     # spadne, když vyska není číslo
        soucty[s] += a["velikost"]

    nejlepsi = "horni"
    for s in soucty:
        if soucty[s] > soucty[nejlepsi]:
            nejlepsi = s
    return nejlepsi
`,
      gen(rnd) {
        return Array.from({ length: 10 }, (_, r) => {
          const list = Array.from({ length: int(rnd, 3, 5) }, () => ({ y: yIn(rnd, int(rnd, 0, 2)), size: int(rnd, 1, 5) }));
          const view = list.map(a => ({ vyska: rnd() < .5 ? String(a.y) : a.y, velikost: a.size }));
          if (r % 3 !== 1) view[int(rnd, 0, view.length - 1)].vyska = "???";
          return { view: { asteroidy: view }, truth: list.map(a => ({ y: a.y, kind: "kamen", size: a.size, w: a.size })) };
        });
      },
      best: v => argmax(v.asteroidy, a => { const y = parseY(a.vyska); return y === null ? null : [sec(y), a.velikost]; })
    },
    {
      id: 6, unlock: 19, title: "Mnoho tváří", learn: "dědičnost · ABC · polymorfismus",
      mode: "func", objects: true, setup: OBJ_SETUP,
      brief: `<p>Kometa! Simulátor už zná tělesa <code>Kamen</code> a <code>Led</code>. Obě dědí z abstraktní třídy <code>Teleso</code> a mají metodu
        <code>nebezpeci()</code>, která vrátí, jak velkou škodu by těleso způsobilo.</p>
        <pre><code>${OBJ_SETUP.replace(/</g, "&lt;")}</code></pre>
        <p>1. Doplň třídu <code>Kometa(Teleso)</code>. Její nebezpečí je <b>trojnásobek</b> velikosti.</p>
        <p>2. Napiš <code>stit(telesa)</code>: dostane seznam objektů (kameny, led i komety) a vrátí sektor s největším součtem <code>nebezpeci()</code>.
        Typ tělesa nezjišťuj – každé ví samo, jak je nebezpečné.</p>`,
      starter: `# Simulátor AIGIS · mise 6 · Mnoho tváří
# Třídy Teleso, Kamen a Led už simulátor zná (viz zadání).

${SECTOR_FN}
class Kometa(Teleso):
    pass   # doplň metodu nebezpeci()

def stit(telesa):
    # telesa = seznam objektů; každý má .vyska, .velikost a .nebezpeci()
    return "horni"
`,
      gen(rnd) {
        const W = { Kamen: s => 2 * s, Led: s => s < 4 ? 0 : s, Kometa: s => 3 * s };
        const KIND = { Kamen: "kamen", Led: "led", Kometa: "kometa" };
        return Array.from({ length: 10 }, (_, r) => {
          const list = Array.from({ length: int(rnd, 3, 5) }, (_, i) => {
            const cls = (i === 0 && r % 2 === 0) ? "Kometa" : ["Kamen", "Led", "Led", "Kometa"][int(rnd, 0, 3)];
            return { cls, y: yIn(rnd, int(rnd, 0, 2)), size: int(rnd, 1, 5) };
          });
          return {
            view: { asteroidy: list.map(a => ({ cls: a.cls, vyska: a.y, velikost: a.size })) },
            truth: list.map(a => ({ y: a.y, kind: KIND[a.cls], size: a.size, w: W[a.cls](a.size) }))
          };
        });
      },
      best: v => argmax(v.asteroidy, a => [sec(a.vyska), ({ Kamen: s => 2 * s, Led: s => s < 4 ? 0 : s, Kometa: s => 3 * s })[a.cls](a.velikost)])
    }
  ];

  HEKATE.SimData.SECT = SECT;
  HEKATE.SimData.sec = sec;
})();
