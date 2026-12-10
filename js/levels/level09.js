/* =========================================================
   ÚROVEŇ 9 — HÉLIOS · solární panely
   Učivo: cyklus for, range(), procházení seznamu, sčítání v cyklu, počítadlo
   ========================================================= */
HEKATE.registerLevel({
  id: 9,
  system: "helios",
  file: "helios.py",
  title: "Panely ve světle hvězdy",
  concepts: ["for", "range()", "procházení seznamu", "střadač", "počítadlo"],

  damage: `
<div class="alert"><b>⚠ ZÁVADA 09 · HÉLIOS</b><br>
Stav: chybná kalibrace a měření výkonu · Příčina: poškozené cykly · Priorita: střední</div>
<p>Kapitáne, loď se blíží ke hvězdě soustavy Kerberos a solární křídlo <strong>Hélios</strong> může konečně dobíjet.
Kalibrace ale začíná neexistujícím „panelem 0“ a celkový výkon ukazuje jen výkon posledního panelu.
Počet nefunkčních panelů, které jsou otočené od hvězdy, se nepočítá vůbec.</p>
<p>Panelů je osm a zkoušet je ručně jeden po druhém by trvalo dlouho. Na opakování má Python <b>cykly</b>.</p>
<div class="myth">Hélios, bůh Slunce, projížděl každý den po obloze a viděl vše, co se na Zemi dělo.
Když bůh podsvětí unesl Persefonu, byli Hélios a Hekaté jediní, kdo slyšeli její volání.
Hekaté pak s pochodněmi pomáhala Démétře hledat ztracenou dceru.</div>`,

  theory: `
<h3>Cyklus for</h3>
<p>Cyklus <code>for</code> opakuje blok příkazů pro <b>každý prvek</b> seznamu (nebo jiné řady hodnot):</p>
<pre><code>planety = ["Merkur", "Venuše", "Země"]
for planeta in planety:
    print("Zkoumám", planeta)</code></pre>
<p>Proměnná <code>planeta</code> postupně dostane hodnotu každého prvku. Odsazený blok se provede třikrát.</p>

<h3>range() – řada čísel</h3>
<pre><code>range(5)       # 0, 1, 2, 3, 4          (od 0, číslo 5 už ne!)
range(1, 6)    # 1, 2, 3, 4, 5          (od 1 do 6, bez 6)
range(0, 10, 2)# 0, 2, 4, 6, 8          (krok 2)

for i in range(1, 4):
    print("Pokus", i)      # Pokus 1, Pokus 2, Pokus 3</code></pre>

<h3>Střadač – sčítání v cyklu</h3>
<p>Proměnnou pro součet vytvoř <b>před cyklem</b> s hodnotou 0 a v cyklu k ní přičítej:</p>
<pre><code>body = [3, 5, 2]
soucet = 0              # PŘED cyklem!
for b in body:
    soucet = soucet + b # nebo soucet += b
print(soucet)           # 10</code></pre>
<div class="note">Kdyby <code>soucet = 0</code> stálo <b>uvnitř</b> cyklu, vynulovalo by se v každém kroku
a na konci by v něm zůstala jen poslední hodnota.</div>

<h3>Počítadlo – podmínka v cyklu</h3>
<pre><code>znamky = [1, 3, 1, 2, 1]
jednicky = 0
for z in znamky:
    if z == 1:
        jednicky += 1
print(jednicky)         # 3</code></pre>`,

  task: [
    "Oprav kalibraci, aby se vypsalo <code>Kalibruji panel 1</code> až <code>Kalibruji panel 8</code> (ne od nuly).",
    "Oprav sčítání: do <code>celkem</code> sečti výkon všech panelů pomocí cyklu (bez funkce <code>sum()</code>).",
    "V tomtéž cyklu spočítej do <code>nefunkcni</code> panely s výkonem 0 (bez metody <code>count()</code>).",
    "Klikni na <b>⚒ Opravit systém</b>. Diagnostika program vyzkouší i s jinými panely."
  ],
  expected: "Kalibruji panel 1\nKalibruji panel 2\n…\nKalibruji panel 8\nCelkový výkon: 85 kW\nNefunkční panely: 2",

  starterCode:
`# ══════ MODUL HÉLIOS · solární panely ══════
# Výkon jednotlivých panelů v kW (NEMĚŇ). 0 = panel je otočený od hvězdy.
panely = [12, 15, 0, 14, 13, 0, 16, 15]

# Úkol 1 – kalibrace: "Kalibruji panel 1" až "Kalibruji panel 8"
for i in range(8):
    print("Kalibruji panel", i)

# Úkol 2 + 3 – celkový výkon a počet nefunkčních panelů
for vykon in panely:
    celkem = 0
    celkem = vykon
    # sem doplň počítání nefunkčních panelů

print(f"Celkový výkon: {celkem} kW")
print(f"Nefunkční panely: {nefunkcni}")
`,

  hints: [
    "<code>range(8)</code> dává čísla 0 až 7. Potřebuješ 1 až 8, tedy <code>range(1, 9)</code>. Druhé číslo se už nezapočítá.",
    "<code>celkem = 0</code> patří <b>před</b> cyklus, jinak se v každém kroku vynuluje. V cyklu pak přičítej: <code>celkem = celkem + vykon</code> (nebo <code>+=</code>). Teď se hodnota jen přepisuje.",
    "Počítadlo funguje stejně: před cyklem <code>nefunkcni = 0</code>, v cyklu <code>if vykon == 0:</code> a pod tím odsazené <code>nefunkcni += 1</code>.",
    `Řešení:<pre><code>for i in range(1, 9):
    print("Kalibruji panel", i)

celkem = 0
nefunkcni = 0
for vykon in panely:
    celkem += vykon
    if vykon == 0:
        nefunkcni += 1</code></pre>`
  ],

  check: String.raw`
kal = [l for l in lines if l.startswith("Kalibruji panel")]
expect("Kalibruji panel 0" not in kal, "Kalibrace začíná panelem 0, takový panel neexistuje. Panely se číslují 1 až 8.", 1)
expect(kal == ["Kalibruji panel " + str(i) for i in range(1, 9)],
       "Kalibrace má vypsat „Kalibruji panel 1“ až „Kalibruji panel 8“, každý panel jednou.", 1)
expect(re.search(r"^for\s+\w+\s+in\s+range\(", code, re.M), "Kalibraci proveď cyklem for s funkcí range().", 1)

expect(get("panely") == [12, 15, 0, 14, 13, 0, 16, 15], "Seznam panelů neměň.", 2)
expect("sum(" not in code, "Výkon sečti cyklem, bez funkce sum().", 2)
expect(get("celkem") == 85, "Celkový výkon má být 85 kW, ale je " + repr(get("celkem")) + ". Je celkem = 0 před cyklem a přičítáš?", 2)

expect(".count(" not in code, "Nefunkční panely spočítej v cyklu, bez metody count().", 3)
expect(get("nefunkcni") == 2, "Nefunkční panely mají být 2, ale je " + repr(get("nefunkcni")) + ".", 3)
expect("Celkový výkon: 85 kW" in lines and "Nefunkční panely: 2" in lines, "Výpis na konci neměň.", 3)

for test, c, n in [([5, 0, 7, 0, 0], 12, 3), ([10, 20, 30], 60, 0), ([0], 0, 1)]:
    r = rerun({"panely": test})
    expect(r.error is None, "S panely " + str(test) + " program spadl: " + str(r.error and r.error["message"]), 2)
    expect(r.get("celkem") == c, "S panely " + str(test) + " má být celkem " + str(c) + " kW, ale vyšlo " + repr(r.get("celkem")) + ".", 2)
    expect(r.get("nefunkcni") == n, "S panely " + str(test) + " mají být nefunkční " + str(n) + ", ale vyšlo " + repr(r.get("nefunkcni")) + ".", 3)
`,

  successText: `<p>Všech osm panelů je zkalibrovaných. Křídlo Hélios se natáčí ke hvězdě a do baterií proudí 85 kW. Dva otočené panely zatím zapisuješ do seznamu závad.</p>
<p>Umíš opakovat příkazy cyklem <code>for</code>, generovat čísla funkcí <code>range()</code> a v cyklu sčítat a počítat. Tyto vzory se v programování používají neustále.</p>`
});
