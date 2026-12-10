/* =========================================================
   ÚROVEŇ 13 — AIGIS · štíty
   Učivo: výjimky, try / except, except … as, raise
   ========================================================= */
HEKATE.registerLevel({
  id: 13,
  system: "aigis",
  file: "aigis.py",
  title: "Štít proti chaosu",
  concepts: ["výjimky", "try", "except", "as", "raise", "ValueError"],

  damage: `
<div class="alert"><b>⚠ ZÁVADA 13 · AIGIS</b><br>
Stav: štíty se hroutí · Příčina: neošetřené chyby vstupu · Priorita: kritická</div>
<p>Kapitáne, blížíš se k pásu asteroidů kolem Kerbera a štíty <strong>Aigis</strong> musí reagovat na příkazy z konzole.
Stačí ale jeden překlep v příkazu a celý program štítů <b>spadne</b>. Loď pak zůstane bez ochrany.</p>
<p>Ještě horší je, že systém přijme i nesmyslný výkon 120 % nebo −5 %. Takový příkaz by generátor štítu spálil.</p>
<div class="myth">Aigis (latinsky egida) byl božský štít, který nosili Zeus a Athéna. Podle Hésioda byla Hekaté jedinou
z titánů, které Zeus po vítězství nad nimi ponechal všechny pocty a pravomoci. Chránila námořníky a poutníky před pohromou.</div>`,

  theory: `
<h3>Výjimky</h3>
<p>Když při běhu nastane chyba (<code>ValueError</code>, <code>KeyError</code>, <code>ZeroDivisionError</code> …),
Python vyvolá <b>výjimku</b>. Pokud ji nikdo nezachytí, program spadne.</p>

<h3>try / except – zachycení výjimky</h3>
<pre><code>text = "abc"
try:
    cislo = int(text)          # tady může nastat chyba
    print("Číslo:", cislo)
except ValueError:
    print("To není číslo!")    # provede se jen při chybě
print("Program běží dál")</code></pre>
<p>Python zkusí blok <code>try</code>. Když v něm nastane výjimka uvedeného typu, zbytek bloku přeskočí,
provede <code>except</code> a pokračuje dál. Program nespadne.</p>

<h3>Text chyby</h3>
<p>Přes <code>as</code> získáš samotnou výjimku a s ní i její popis:</p>
<pre><code>try:
    int("abc")
except ValueError as chyba:
    print("Chyba:", chyba)
# Chyba: invalid literal for int() with base 10: 'abc'</code></pre>

<h3>raise – vyvolání vlastní výjimky</h3>
<p>Funkce může sama ohlásit, že dostala nepřípustnou hodnotu:</p>
<pre><code>def nastav_rychlost(r):
    if r &lt; 0:
        raise ValueError("Rychlost nesmí být záporná")
    return f"Rychlost {r}"</code></pre>
<p>Po <code>raise</code> funkce okamžitě skončí (podobně jako po <code>return</code>) a výjimka „letí“ k místu volání.
Tam ji lze zachytit pomocí <code>try / except</code>.</p>

<h3>Výjimky v cyklu</h3>
<p>Když je <code>try / except</code> <b>uvnitř</b> cyklu, chyba ukončí jen aktuální krok a cyklus pokračuje dalším prvkem.</p>
<div class="note">Zachytávej jen výjimky, které čekáš, např. <code>except ValueError:</code>.
Samotné <code>except:</code> by schovalo i chyby, o kterých chceš vědět.</div>`,

  task: [
    "Ve funkci <code>nastav_stit()</code> vyvolej <code>raise ValueError(\"Výkon mimo rozsah 0–100\")</code>, když je výkon menší než 0 nebo větší než 100.",
    "V cyklu obal převod příkazu a nastavení štítu do <code>try / except ValueError as chyba</code>. Při chybě vypiš <code>Chyba:</code> a text chyby, program nesmí spadnout.",
    "Do <code>uspesne</code> počítej příkazy, které se podařilo provést, a nakonec vypiš <code>Štíty připraveny: 3 z 6</code> (použij <code>len()</code>).",
    "Klikni na <b>⚒ Opravit systém</b>. Diagnostika vyzkouší i jiné příkazy."
  ],
  expected: "Štít nastaven na 40 %\nChyba: invalid literal for int() with base 10: 'abc'\nChyba: Výkon mimo rozsah 0–100\nŠtít nastaven na 75 %\nChyba: Výkon mimo rozsah 0–100\nŠtít nastaven na 100 %\nŠtíty připraveny: 3 z 6",

  starterCode:
`# ══════ MODUL AIGIS · štíty ══════

def nastav_stit(vykon):
    # Úkol 1 – výkon menší než 0 nebo větší než 100 je nebezpečný:
    #          vyvolej ValueError("Výkon mimo rozsah 0–100")
    return f"Štít nastaven na {vykon} %"

# příkazy z konzole (NEMĚŇ)
prikazy = ["40", "abc", "120", "75", "-5", "100"]

uspesne = 0
# Úkol 2 + 3 – program nesmí spadnout; chybu vypiš a pokračuj dalším příkazem
for prikaz in prikazy:
    vykon = int(prikaz)
    print(nastav_stit(vykon))

print("Štíty připraveny")
`,

  hints: [
    "Ve funkci nejdřív otestuj rozsah: <code>if vykon &lt; 0 or vykon &gt; 100:</code> a pod tím odsazené <code>raise ValueError(\"Výkon mimo rozsah 0–100\")</code>. Až za podmínkou nech původní <code>return</code>.",
    "Celé tělo cyklu (převod i volání funkce) odsaď pod <code>try:</code>. Pod něj, na úrovni <code>try</code>, napiš <code>except ValueError as chyba:</code> a odsazené <code>print(\"Chyba:\", chyba)</code>.",
    "<code>uspesne += 1</code> dej do bloku <code>try</code> hned za úspěšné nastavení štítu. Když nastane chyba, tento řádek se přeskočí. Na konci: <code>print(f\"Štíty připraveny: {uspesne} z {len(prikazy)}\")</code>.",
    `Řešení:<pre><code>def nastav_stit(vykon):
    if vykon &lt; 0 or vykon &gt; 100:
        raise ValueError("Výkon mimo rozsah 0–100")
    return f"Štít nastaven na {vykon} %"

prikazy = ["40", "abc", "120", "75", "-5", "100"]

uspesne = 0
for prikaz in prikazy:
    try:
        vykon = int(prikaz)
        print(nastav_stit(vykon))
        uspesne += 1
    except ValueError as chyba:
        print("Chyba:", chyba)

print(f"Štíty připraveny: {uspesne} z {len(prikazy)}")</code></pre>`
  ],

  check: String.raw`
ROZSAH = "Výkon mimo rozsah 0–100"

# Úkol 1 – raise ve funkci
expect(is_func("nastav_stit"), "Funkce nastav_stit neexistuje.", 1)
for v in (0, 40, 100):
    c = call(get("nastav_stit"), v)
    expect(c.error is None and c.value == "Štít nastaven na " + str(v) + " %",
           "nastav_stit(" + str(v) + ") má vrátit „Štít nastaven na " + str(v) + " %“.", 1)
for v in (-5, -1, 101, 120):
    c = call(get("nastav_stit"), v)
    expect(c.error is not None, "nastav_stit(" + str(v) + ") má vyvolat výjimku, ale vrátila " + repr(c.value) + ".", 1)
    expect(c.error["type"] == "ValueError" and c.error["message"] == ROZSAH,
           "nastav_stit(" + str(v) + ") má vyvolat ValueError(\"" + ROZSAH + "\"), ale vyvolala " + c.error["type"] + ": " + c.error["message"], 1)
expect(re.search(r"\braise\s+ValueError\(", code), "Použij raise ValueError(...).", 1)

# Úkol 2 – try / except v cyklu
expect(re.search(r"^\s+try\s*:", code, re.M) and re.search(r"^\s+except\s+ValueError", code, re.M),
       "V cyklu použij try: a except ValueError as chyba:", 2)
ocek = ["Štít nastaven na 40 %", "Chyba: invalid literal for int() with base 10: 'abc'", "Chyba: " + ROZSAH,
        "Štít nastaven na 75 %", "Chyba: " + ROZSAH, "Štít nastaven na 100 %"]
expect(lines[:6] == ocek, "Výpis příkazů má vypadat takto:\n" + "\n".join(ocek), 2)

r = rerun({"prikazy": ["x", "5", "999", "", "50"]})
expect(r.error is None, "S jinými příkazy program spadl: " + str(r.error and r.error["type"]) + ". Zachytáváš výjimky uvnitř cyklu?", 2)
expect(sum(1 for l in r.lines if l.startswith("Chyba:")) == 3, "Každý chybný příkaz má vypsat jeden řádek „Chyba: …“.", 2)

# Úkol 3 – počítadlo
expect(get("uspesne") == 3, "Úspěšné příkazy mají být 3, ale uspesne je " + repr(get("uspesne")) + ".", 3)
expect(lines[-1:] == ["Štíty připraveny: 3 z 6"], "Poslední řádek má být „Štíty připraveny: 3 z 6“.", 3)
expect(r.get("uspesne") == 2 and "Štíty připraveny: 2 z 5" in r.lines,
       "S jinými příkazy nesedí souhrn. Počítáš úspěchy v try a celkový počet přes len(prikazy)?", 3)
`,

  successText: `<p>Aigis se rozzáří modrým světlem. Nesmyslné příkazy štít odmítne, překlep ho neshodí a asteroidy se od něj odrážejí jako od zdi.</p>
<p>Umíš zachytit výjimku pomocí <code>try / except</code>, přečíst její text a sám vyvolat výjimku přes <code>raise</code>.
Tím končí část o struktuře programu. Další na řadě je <b>objektově orientované programování</b>.</p>`
});
