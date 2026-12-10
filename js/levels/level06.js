/* =========================================================
   ÚROVEŇ 6 — THERMOS · termoregulace
   Učivo: porovnávání, if / elif / else, dvojtečka, odsazení bloků
   ========================================================= */
HEKATE.registerLevel({
  id: 6,
  system: "thermos",
  file: "thermos.py",
  title: "Rozhodnutí v kabině",
  concepts: ["< > <= >= == !=", "if", "elif", "else", "odsazení"],

  damage: `
<div class="alert"><b>⚠ ZÁVADA 06 · THERMOS</b><br>
Stav: regulátor nereaguje · Příčina: poškozená rozhodovací logika · Priorita: vysoká</div>
<p>Kapitáne, v kabině je 15 °C a stále se ochlazuje. Termoregulátor <strong>Thermos</strong> má
rozhodnout, jestli zapne ohřev, nebo chlazení, ale jeho program se ani nespustí. A i kdyby se spustil,
zapínal by ohřev i při teplotě, která je ještě v normě.</p>
<p>Navíc chybí hlídání vlhkosti. Ve vlhku by se v elektronice začala srážet voda.</p>
<div class="myth">Hekaté byla bohyní křižovatek, míst, kde se cesta dělí a poutník se musí rozhodnout, kudy dál.
Na rozcestích jí lidé stavěli sochy se třemi tvářemi, každá hleděla jiným směrem. Příkaz <code>if</code> je takové rozcestí v programu.</div>`,

  theory: `
<h3>Porovnávání</h3>
<p>Výsledkem porovnání je logická hodnota <code>True</code> nebo <code>False</code>:</p>
<pre><code>5 &lt; 8     # True   menší než
5 &gt; 8     # False  větší než
5 &lt;= 5    # True   menší nebo rovno
5 &gt;= 6    # False  větší nebo rovno
5 == 5    # True   rovná se (DVĚ rovnítka!)
5 != 3    # True   nerovná se</code></pre>
<div class="note">Jedno <code>=</code> ukládá hodnotu do proměnné, dvě <code>==</code> porovnávají.</div>

<h3>Podmínka if / elif / else</h3>
<pre><code>if teplota &lt; 18:
    print("Zima")
elif teplota &gt; 24:
    print("Horko")
else:
    print("Akorát")</code></pre>
<ul>
  <li><code>if</code> – „když platí…“. Za podmínkou je vždy <b>dvojtečka</b> <code>:</code>.</li>
  <li><code>elif</code> – „jinak, když platí…“ (zkratka z <i>else if</i>). Může jich být víc.</li>
  <li><code>else</code> – „ve všech ostatních případech“. Nemá podmínku.</li>
</ul>
<p>Python podmínky zkouší <b>shora dolů</b> a provede <b>jen první</b> větev, jejíž podmínka platí.</p>

<h3>Odsazení</h3>
<p>Příkazy, které patří do větve, musí být <b>odsazené</b>, standardně o 4 mezery (klávesa Tab).
Podle odsazení Python pozná, kde blok začíná a končí:</p>
<pre><code>if teplota &lt; 18:
    print("Zapínám ohřev")    # patří do if
    print("Ohřev běží")       # taky patří do if
print("Kontrola hotova")      # neodsazené – provede se vždy</code></pre>

<h3>Hranice intervalu</h3>
<p>Pozor na hranice: <code>teplota &lt; 18</code> pro 18 neplatí, <code>teplota &lt;= 18</code> pro 18 platí.
Vždy si rozmysli, kam patří samotná hraniční hodnota.</p>`,

  task: [
    "Oprav syntaxi regulace teploty: za <code>if</code> chybí dvojtečka a <code>print</code> pod ním není odsazený.",
    "Norma je 18 až 24 °C <b>včetně</b>. Oprav porovnání tak, aby se při 18 i 24 °C vypsalo <code>Teplota v normě</code>.",
    "Přidej hlídání vlhkosti: je-li <code>vlhkost</code> větší než 60, vypiš <code>Zapínám vysoušeč</code>, jinak <code>Vlhkost v normě</code>.",
    "Klikni na <b>⚒ Opravit systém</b>. Diagnostika program vyzkouší i s jinými hodnotami senzorů."
  ],
  expected: "Zapínám ohřev\nZapínám vysoušeč",

  starterCode:
`# ══════ MODUL THERMOS · termoregulace ══════
teplota = 15     # °C v kabině (hodnota ze senzoru)
vlhkost = 70     # % vlhkosti vzduchu (hodnota ze senzoru)

# Úkol 1 + 2 – regulace teploty (norma je 18 až 24 °C včetně)
if teplota <= 18
print("Zapínám ohřev")
elif teplota >= 24:
    print("Zapínám chlazení")
else:
    print("Teplota v normě")

# Úkol 3 – vlhkost nad 60 %:  "Zapínám vysoušeč"
#          jinak:              "Vlhkost v normě"
`,

  hints: [
    "Za každou podmínkou (<code>if …</code>, <code>elif …</code>, <code>else</code>) musí být dvojtečka. Řádek, který do větve patří, odsaď o 4 mezery (Tab).",
    "<code>teplota &lt;= 18</code> platí i pro 18, takže by se zapnul ohřev. Pro „menší než 18“ použij <code>&lt;</code>, pro „větší než 24“ použij <code>&gt;</code>.",
    "Hlídání vlhkosti je nová, samostatná podmínka pod tou první: <code>if vlhkost &gt; 60:</code> s odsazeným <code>print</code>, potom <code>else:</code> s dalším odsazeným <code>print</code>.",
    `Řešení:<pre><code>if teplota &lt; 18:
    print("Zapínám ohřev")
elif teplota &gt; 24:
    print("Zapínám chlazení")
else:
    print("Teplota v normě")

if vlhkost &gt; 60:
    print("Zapínám vysoušeč")
else:
    print("Vlhkost v normě")</code></pre>`
  ],

  check: String.raw`
TEPLO = ["Zapínám ohřev", "Zapínám chlazení", "Teplota v normě"]
VLHKO = ["Zapínám vysoušeč", "Vlhkost v normě"]

def jedna_zprava(r, moznosti):
    nalezene = [l for l in r.lines if l in moznosti]
    return nalezene[0] if len(nalezene) == 1 else None

# Úkol 1 – program běží a při výchozích 15 °C topí
expect("Zapínám ohřev" in lines, "Při 15 °C se má vypsat „Zapínám ohřev“.", 1)
expect(re.search(r"^if\s+teplota", code, re.M), "Regulaci teploty řeš příkazem if teplota …", 1)

# Úkol 2 – hranice intervalu
for t, ocekavano in [(10, "Zapínám ohřev"), (17, "Zapínám ohřev"), (18, "Teplota v normě"),
                     (21, "Teplota v normě"), (24, "Teplota v normě"),
                     (25, "Zapínám chlazení"), (35, "Zapínám chlazení")]:
    r = rerun({"teplota": t})
    expect(r.error is None, "Při teplotě " + str(t) + " °C program spadl: " + str(r.error and r.error["message"]), 2)
    z = jedna_zprava(r, TEPLO)
    expect(z is not None, "Při teplotě " + str(t) + " °C se má vypsat právě jedna zpráva o teplotě.", 2)
    expect(z == ocekavano, "Při teplotě " + str(t) + " °C má regulátor vypsat „" + ocekavano + "“, ale vypsal „" + z + "“.", 2)

# Úkol 3 – vlhkost
for v, ocekavano in [(70, "Zapínám vysoušeč"), (61, "Zapínám vysoušeč"), (60, "Vlhkost v normě"), (30, "Vlhkost v normě")]:
    r = rerun({"vlhkost": v})
    z = jedna_zprava(r, VLHKO)
    expect(z is not None, "Při vlhkosti " + str(v) + " % se má vypsat právě jedna zpráva o vlhkosti („Zapínám vysoušeč“ nebo „Vlhkost v normě“).", 3)
    expect(z == ocekavano, "Při vlhkosti " + str(v) + " % má systém vypsat „" + ocekavano + "“, ale vypsal „" + z + "“.", 3)
`,

  successText: `<p>Topení se rozběhne a v kabině se oteplí na příjemných 21 °C. Vysoušeč odvede přebytečnou vlhkost. Thermos teď rozhoduje správně.</p>
<p>Umíš porovnávat hodnoty a větvit program pomocí <code>if</code>, <code>elif</code> a <code>else</code>. Víš, že záleží na dvojtečce, odsazení i na hraničních hodnotách.</p>`
});
