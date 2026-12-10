/* =========================================================
   ÚROVEŇ 11 — ASTRON · navigace
   Učivo: def, volání funkce, parametry, return vs. print, round()
   ========================================================= */
HEKATE.registerLevel({
  id: 11,
  system: "astron",
  file: "astron.py",
  title: "Kurz ke Kerberu",
  concepts: ["def", "parametry", "return", "return vs. print", "round()"],

  damage: `
<div class="alert"><b>⚠ ZÁVADA 11 · ASTRON</b><br>
Stav: navigace nevypočítá kurz · Příčina: poškozené výpočetní rutiny · Priorita: kritická</div>
<p>Kapitáne, víme, že na planetě <b>Kerberos-7</b> je voda. Navigační počítač <strong>Astron</strong> ale nedokáže
spočítat, jak je daleko, jak dlouho poletíš a jestli vystačí palivo. Jeho výpočetní <b>funkce</b> jsou poškozené:
jedna se nedá spustit, druhá výsledek jen vypíše na obrazovku, místo aby ho předala dál, a dvě úplně chybí.</p>
<p>Bez přesného kurzu by Hekaté mohla minout planetu o miliony kilometrů.</p>
<div class="myth">Hekaté byla dcerou titána Persa a titánky Asterie, bohyně hvězd. Odtud podle mýtů pochází její moc
nad nocí a nebeskými tělesy. Řecky <i>astron</i> znamená hvězda.</div>`,

  theory: `
<h3>Funkce</h3>
<p>Funkce je pojmenovaný kus kódu, který můžeš spustit (<b>zavolat</b>) kolikrát chceš. Funkce už znáš:
<code>print()</code>, <code>len()</code>, <code>int()</code>. Teď si vytvoříš vlastní.</p>
<pre><code>def pozdrav():                 # definice: def, jméno, závorky, dvojtečka
    print("Ahoj, kapitáne!")   # tělo funkce je odsazené

pozdrav()                      # volání – teprve teď se tělo provede
pozdrav()</code></pre>

<h3>Parametry</h3>
<p>Do závorek napíšeš <b>parametry</b>, tedy proměnné, do kterých se při volání dosadí hodnoty (<b>argumenty</b>):</p>
<pre><code>def pozdrav(jmeno, hodnost):
    print(f"Ahoj, {hodnost} {jmeno}!")

pozdrav("Novák", "kapitáne")    # jmeno = "Novák", hodnost = "kapitáne"</code></pre>

<h3>return – vrácení výsledku</h3>
<p><code>return</code> funkci ukončí a <b>předá výsledek</b> tam, odkud byla zavolána. S výsledkem pak můžeš dál počítat:</p>
<pre><code>def obsah_obdelniku(a, b):
    return a * b

s = obsah_obdelniku(3, 4)      # s = 12
print(s * 2)                   # 24</code></pre>

<h3>return, nebo print?</h3>
<pre><code>def spatne(a, b):
    print(a * b)      # jen VYPÍŠE na obrazovku …

x = spatne(3, 4)      # vypíše 12, ale …
print(x)              # None – funkce nic nevrátila!</code></pre>
<div class="note"><code>print</code> ukazuje výsledek <b>člověku</b>, <code>return</code> ho předává <b>programu</b>.
Výpočetní funkce mají výsledek vracet.</div>

<h3>Vracení True / False</h3>
<pre><code>def je_plnolety(vek):
    return vek &gt;= 18          # výsledek porovnání je True nebo False</code></pre>

<h3>Zaokrouhlení</h3>
<pre><code>round(3.14159, 2)    # 3.14
round(12.46, 1)      # 12.5</code></pre>
<p>Funkci musíš <b>nadefinovat dřív</b>, než ji zavoláš. Proto definice píšeme na začátek programu.</p>`,

  task: [
    "Oprav definici funkce <code>hlavicka()</code>, aby šla zavolat a vypsala <code>=== ASTRON NAVIGACE ===</code>.",
    "Funkce <code>vzdalenost()</code> má výsledek <b>vrátit</b> pomocí <code>return</code>, ne vypsat.",
    "Napiš funkci <code>doba_letu(vzdalenost, rychlost)</code>, která vrátí podíl vzdálenosti a rychlosti zaokrouhlený na 1 desetinné místo.",
    "Napiš funkci <code>staci_palivo(palivo, vzdalenost)</code>, která vrátí <code>True</code>, když palivo je aspoň dvojnásobek vzdálenosti, jinak <code>False</code>.",
    "Klikni na <b>⚒ Opravit systém</b>. Diagnostika zavolá tvé funkce s různými hodnotami."
  ],
  expected: "=== ASTRON NAVIGACE ===\nVzdálenost ke Kerberu-7: 50.0 AU\nDoba letu: 12.5 dní\nPaliva dost: True",

  starterCode:
`# ══════ MODUL ASTRON · navigace ══════

# Úkol 1 – vypíše hlavičku navigace
def hlavicka()
    print("=== ASTRON NAVIGACE ===")

# Úkol 2 – vzdálenost dvou bodů v rovině (Pythagorova věta)
def vzdalenost(x1, y1, x2, y2):
    dx = x2 - x1
    dy = y2 - y1
    print((dx ** 2 + dy ** 2) ** 0.5)

# Úkol 3 – doba_letu(vzdalenost, rychlost)
#          = vzdalenost / rychlost, zaokrouhleno na 1 desetinné místo


# Úkol 4 – staci_palivo(palivo, vzdalenost)
#          True, když palivo >= 2 * vzdalenost, jinak False


# ── navigační výpočet (tuto část neměň) ──
hlavicka()
d = vzdalenost(0, 0, 30, 40)
print("Vzdálenost ke Kerberu-7:", d, "AU")
print("Doba letu:", doba_letu(d, 4), "dní")
print("Paliva dost:", staci_palivo(120, d))
`,

  hints: [
    "Za hlavičkou funkce <code>def hlavicka()</code> chybí dvojtečka, stejně jako u <code>if</code>.",
    "Ve funkci <code>vzdalenost</code> nahraď <code>print(…)</code> za <code>return …</code>. Teď se výsledek vypíše, ale funkce vrátí <code>None</code>, proto se ve výpisu objeví „Vzdálenost … None“.",
    "Nová funkce se píše stejně jako ty hotové: <code>def doba_letu(vzdalenost, rychlost):</code> a odsazené <code>return round(vzdalenost / rychlost, 1)</code>. Ve funkci <code>staci_palivo</code> můžeš rovnou vrátit výsledek porovnání: <code>return palivo &gt;= 2 * vzdalenost</code>.",
    `Řešení:<pre><code>def hlavicka():
    print("=== ASTRON NAVIGACE ===")

def vzdalenost(x1, y1, x2, y2):
    dx = x2 - x1
    dy = y2 - y1
    return (dx ** 2 + dy ** 2) ** 0.5

def doba_letu(vzdalenost, rychlost):
    return round(vzdalenost / rychlost, 1)

def staci_palivo(palivo, vzdalenost):
    return palivo &gt;= 2 * vzdalenost</code></pre>`
  ],

  check: String.raw`
def chyba_volani(c):
    return "funkce spadla: " + c.error["type"] + ": " + c.error["message"] if c.error else ""

# Úkol 1
expect(is_func("hlavicka"), "Funkce hlavicka neexistuje.", 1)
c = call(get("hlavicka"))
expect(c.error is None and c.lines == ["=== ASTRON NAVIGACE ==="],
       "Funkce hlavicka() má vypsat právě jeden řádek: === ASTRON NAVIGACE ===", 1)

# Úkol 2
expect(is_func("vzdalenost"), "Funkce vzdalenost neexistuje.", 2)
for args, ocek in [((0, 0, 30, 40), 50.0), ((0, 0, 3, 4), 5.0), ((1, 1, 4, 5), 5.0), ((-2, 3, -2, 3), 0.0)]:
    c = call(get("vzdalenost"), *args)
    expect(c.error is None, "vzdalenost" + str(args) + " – " + chyba_volani(c), 2)
    expect(c.value is not None, "vzdalenost" + str(args) + " vrací None. Výsledek musíš vrátit pomocí return.", 2)
    expect(isinstance(c.value, (int, float)) and abs(c.value - ocek) < 1e-9,
           "vzdalenost" + str(args) + " má vrátit " + str(ocek) + ", ale vrací " + repr(c.value) + ".", 2)
    expect(c.output == "", "Funkce vzdalenost má výsledek jen vrátit, nic nevypisovat.", 2)

# Úkol 3
expect(is_func("doba_letu"), "Chybí funkce doba_letu(vzdalenost, rychlost).", 3)
for args, ocek in [((50.0, 4), 12.5), ((100, 3), 33.3), ((10, 4), 2.5), ((7, 7), 1.0)]:
    c = call(get("doba_letu"), *args)
    expect(c.error is None, "doba_letu" + str(args) + " – " + chyba_volani(c), 3)
    expect(c.value is not None, "doba_letu" + str(args) + " vrací None. Chybí return?", 3)
    expect(isinstance(c.value, (int, float)) and abs(c.value - ocek) < 1e-9,
           "doba_letu" + str(args) + " má vrátit " + str(ocek) + ", ale vrací " + repr(c.value) + ". Nezapomněl jsi zaokrouhlit na 1 místo?", 3)

# Úkol 4
expect(is_func("staci_palivo"), "Chybí funkce staci_palivo(palivo, vzdalenost).", 4)
for args, ocek in [((120, 50.0), True), ((100, 50), True), ((99, 50), False), ((0, 10), False), ((10, 0), True)]:
    c = call(get("staci_palivo"), *args)
    expect(c.error is None, "staci_palivo" + str(args) + " – " + chyba_volani(c), 4)
    expect(c.value is ocek, "staci_palivo" + str(args) + " má vrátit " + str(ocek) + ", ale vrací " + repr(c.value) + ".", 4)

expect(lines == ["=== ASTRON NAVIGACE ===", "Vzdálenost ke Kerberu-7: 50.0 AU", "Doba letu: 12.5 dní", "Paliva dost: True"],
       "Navigační výpis neodpovídá očekávanému výstupu. Neměnil jsi spodní část programu?", 4)
`,

  successText: `<p>Astron hlásí: <b>Kerberos-7 je 50 AU daleko, let potrvá 12,5 dne a paliva je dost.</b>
Hekaté mírně natáčí příď a motory se rozzáří. Kurz je nastaven.</p>
<p>Umíš psát vlastní funkce s parametry a víš, proč výpočetní funkce mají výsledek vracet pomocí <code>return</code>, a ne ho jen vypisovat.
Tuto dovednost budeš potřebovat i v metodách tříd.</p>`
});
