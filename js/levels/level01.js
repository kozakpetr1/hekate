/* =========================================================
   ÚROVEŇ 1 — FÁROS · komunikační maják
   Učivo: print(), řetězce, komentáře, čtení chybových hlášek
   ========================================================= */
HEKATE.registerLevel({
  id: 1,
  system: "faros",
  file: "faros.py",
  title: "Probuzení majáku",
  concepts: ["print()", "řetězce", "komentáře", "chybové hlášky"],

  damage: `
<div class="alert"><b>⚠ ZÁVADA 01 · FÁROS</b><br>
Stav: vysílač nečinný · Příčina: poškozený řídicí program · Priorita: kritická</div>
<p>Kapitáne, probouzíš se z hibernace. Ve tmě bliká jen jediné hlášení: komunikační maják <strong>Fáros</strong> mlčí.
Mikrometeorit zasáhl paměťový modul a jeho vysílací program je teď plný chyb.</p>
<p>Dokud maják nevyšle signál, je Hekaté pro zbytek vesmíru neviditelná — a žádná sonda tě nenajde, kdyby se něco pokazilo.</p>
<div class="myth">Hekaté bývala zobrazována se dvěma pochodněmi v rukou. Svítila Démétře na cestu, když v podsvětí hledala svou dceru.
Fáros je pochodeň naší lodi.</div>
<p>Otevři záložku <b>Úkol</b> a poté kód v editoru vpravo.</p>`,

  theory: `
<h3>Funkce print()</h3>
<p>Příkaz <code>print()</code> vypíše do terminálu to, co mu dáš do závorek.</p>
<pre><code>print("Ahoj, vesmíre")
print(42)</code></pre>
<p>Každé volání <code>print()</code> vypíše jeden řádek.</p>

<h3>Řetězce (text)</h3>
<p>Text se v Pythonu nazývá <b>řetězec</b> (anglicky <i>string</i>) a musí být uzavřený v uvozovkách —
dvojitých <code>"…"</code> nebo jednoduchých <code>'…'</code>. Bez uvozovek by si Python myslel, že jde o název něčeho, co má znát.</p>
<pre><code>print("FÁROS")    # správně – text v uvozovkách
print(FÁROS)      # chyba – Python hledá něco jménem FÁROS</code></pre>

<h3>Komentáře</h3>
<p>Vše za znakem <code>#</code> až do konce řádku je <b>komentář</b>. Python ho ignoruje; slouží lidem.</p>

<h3>Přesnost</h3>
<p>Python je přísný: <code>print</code> funguje, <code>Print</code> ani <code>prnt</code> ne. Velikost písmen i každý znak hrají roli.</p>

<h3>Jak číst chybovou hlášku</h3>
<p>Když program spadne, terminál ukáže <b>typ chyby</b>, <b>číslo řádku</b> (ten se v editoru zvýrazní červeně) a vysvětlení. Nejčastější:</p>
<ul>
  <li><code>SyntaxError</code> – zápis nedává smysl (chybí uvozovka, závorka…). Python ho najde ještě <i>před</i> spuštěním.</li>
  <li><code>NameError</code> – Python nezná dané jméno (překlep, chybějící uvozovky).</li>
</ul>
<div class="note">Tip: <b>Ctrl+Enter</b> spustí program, <b>Ctrl+Shift+Enter</b> ho rovnou ověří. Dole v terminálu můžeš za <code>&gt;&gt;&gt;</code> zkoušet jednotlivé příkazy.</div>`,

  task: [
    "Oprav první řádek programu, aby maják vypsal <code>FÁROS ONLINE</code>.",
    "Oprav druhý řádek, aby vypsal <code>Volací znak: HEKATE</code>.",
    "Přidej třetí řádek, který vypíše <code>Hledám život</code>.",
    "Klikni na <b>⚒ Opravit systém</b>."
  ],
  expected: "FÁROS ONLINE\nVolací znak: HEKATE\nHledám život",

  starterCode:
`# ══════ MODUL FÁROS · vysílací program ══════
# Řádky začínající znakem # jsou komentáře – Python je přeskakuje.
# Mikrometeorit poškodil tento program. Najdi a oprav chyby.

prnt("FÁROS ONLINE")
print(Volací znak: HEKATE)

# Sem přidej řádek, který vypíše:  Hledám život
`,

  hints: [
    "Klikni na <b>▶ Spustit</b> a přečti si hlášku v terminálu. Ukáže typ chyby a číslo řádku, který se v editoru zvýrazní.",
    "Text musí být vždy v uvozovkách: <code>print(\"nějaký text\")</code>. Na řádku s volacím znakem uvozovky chybí.",
    "Funkce se jmenuje přesně <code>print</code>. Python nepozná, že <code>prnt</code> znamená totéž.",
    "Řešení:<pre><code>print(\"FÁROS ONLINE\")\nprint(\"Volací znak: HEKATE\")\nprint(\"Hledám život\")</code></pre>"
  ],

  check: String.raw`
def norm(s):
    return s.strip().rstrip(".!…").strip().lower()

expect(len(lines) > 0, "Maják mlčí – program nic nevypsal. Použij funkci print().", 1)
expect(lines[0] == "FÁROS ONLINE",
       "1. řádek musí být přesně „FÁROS ONLINE“, ale vysílá se „" + lines[0] + "“.", 1)
expect(len(lines) > 1, "Chybí 2. řádek s volacím znakem lodi.", 2)
expect(lines[1] == "Volací znak: HEKATE",
       "2. řádek musí být přesně „Volací znak: HEKATE“, ale vysílá se „" + lines[1] + "“.", 2)
expect(len(lines) > 2, "Chybí 3. řádek. Přidej vlastní print() s textem Hledám život.", 3)
expect(norm(lines[2]) == "hledám život",
       "3. řádek má být „Hledám život“, ale vysílá se „" + lines[2] + "“.", 3)
expect(len(lines) == 3, "Maják vysílá něco navíc – výstup má mít přesně 3 řádky.", 3)
`,

  successText: `<p>Fáros znovu září. Do temnoty se nese signál <b>HEKATE</b> a palubní počítač hlásí první opravený systém.</p>
<p>Naučil ses <code>print()</code>, řetězce v uvozovkách a čtení chybových hlášek — to budeš potřebovat u každé další opravy.</p>`
});
