/* =========================================================
   ÚROVEŇ 20 — KYBERNÉTÉS · řídicí jádro
   Učivo: kompozice (objekt složený z objektů), magické metody __str__, __len__, __eq__
   ========================================================= */
HEKATE.registerLevel({
  id: 20,
  system: "kybernetes",
  file: "kybernetes.py",
  title: "Kormidelník",
  concepts: ["kompozice", "__str__", "__len__", "__eq__", "in a ==", "magické metody"],

  damage: `
<div class="alert"><b>⚠ ZÁVADA 20 · KYBERNÉTÉS</b><br>
Stav: jádro bez přehledu · Příčina: neúplná třída jádra · Priorita: kritická</div>
<p>Kapitáne, řídicí jádro <strong>Kybernétés</strong> má spojit všechny opravené systémy do jednoho celku.
Zatím ale žádný systém nepřidá. Místo názvu systému vypíše <code>&lt;__main__.System object at 0x…&gt;</code>
a na otázku „kolik systémů řídíš?“ odpoví chybou.</p>
<p>Navíc by jádro přijalo tentýž systém dvakrát a dva reaktory by si navzájem přepisovaly příkazy.</p>
<div class="myth"><i>Kybernétés</i> znamená řecky kormidelník, ten, kdo řídí loď. Z tohoto slova vznikl i pojem kybernetika,
věda o řízení. Hekaté jako průvodkyně byla tou, kdo ukazuje cestu, když ostatní bloudí.</div>`,

  theory: `
<h3>Kompozice – objekt složený z objektů</h3>
<p>Dědičnost vyjadřuje vztah „<b>je</b>“ (motor <i>je</i> modul). <b>Kompozice</b> vyjadřuje vztah „<b>má</b>“:
jádro <i>má</i> systémy. Objekt si ostatní objekty uloží do svých atributů, třeba do seznamu:</p>
<pre><code>class Flotila:
    def __init__(self):
        self.lode = []                 # flotila MÁ lodě
    def pridej(self, lod):
        self.lode.append(lod)</code></pre>

<h3>Magické metody</h3>
<p>Metody s dvojitými podtržítky (<code>__init__</code> už znáš) volá Python <b>sám</b> v určitých situacích.
Díky nim se tvoje objekty chovají jako vestavěné typy:</p>
<pre><code>class Lod:
    def __init__(self, jmeno, posadka):
        self.jmeno = jmeno
        self.posadka = posadka

    def __str__(self):                 # print(lod), str(lod), f"{lod}"
        return f"Loď {self.jmeno}"

    def __len__(self):                 # len(lod)
        return self.posadka

    def __eq__(self, jina):            # lod1 == lod2
        return self.jmeno == jina.jmeno

a = Lod("Argo", 50)
print(a)                    # Loď Argo   (místo &lt;__main__.Lod object at …&gt;)
print(len(a))               # 50
print(a == Lod("Argo", 3))  # True – podle našeho pravidla stačí stejné jméno</code></pre>

<h3>in používá ==</h3>
<p>Operátor <code>in</code> u seznamu porovnává prvky pomocí <code>==</code>. Když napíšeš vlastní <code>__eq__</code>,
bude <code>in</code> řídit tvoje pravidlo:</p>
<pre><code>flotila = [Lod("Argo", 50)]
Lod("Argo", 10) in flotila  # True</code></pre>
<div class="note"><code>__str__</code> musí vrátit text (<code>return</code>, ne <code>print</code>), <code>__len__</code> celé číslo a <code>__eq__</code> True/False.</div>`,

  task: [
    "Doplň do třídy <code>System</code> metodu <code>__str__</code>, aby <code>print(system)</code> vypsal např. <code>Fáros (100 %)</code>.",
    "Doplň metodu <code>pridej(system)</code> v jádře (přidá systém do <code>self.systemy</code> a vrátí <code>True</code>) a metodu <code>__len__</code> (počet systémů).",
    "Doplň <code>__str__</code> jádra ve tvaru <code>Kybernétés: 4 systémy, průměrný stav 81 %</code>. Průměr zaokrouhli na celé číslo funkcí <code>round()</code>.",
    "Doplň <code>__eq__</code> do <code>System</code>: dva systémy jsou si rovné, když mají stejný název. Pak uprav <code>pridej</code>, aby systém, který už v jádře je (<code>in</code>), nepřidal a vrátil <code>False</code>.",
    "Klikni na <b>⚒ Opravit systém</b>."
  ],
  expected: "Fáros (100 %)\nPočet systémů: 4\nKybernétés: 4 systémy, průměrný stav 81 %\nDuplicitní systém odmítnut\nPočet systémů: 4",

  starterCode:
`# ══════ MODUL KYBERNÉTÉS · řídicí jádro ══════

class System:
    def __init__(self, nazev, stav):
        self.nazev = nazev
        self.stav = stav            # 0–100 %

    # Úkol 1 – __str__  →  "Fáros (100 %)"

    # Úkol 4 – __eq__   →  rovné, když mají stejný název


class Jadro:
    def __init__(self, nazev):
        self.nazev = nazev
        self.systemy = []           # KOMPOZICE: jádro MÁ systémy

    def pridej(self, system):
        # Úkol 2 – přidej do self.systemy, vrať True
        # Úkol 4 – duplicitní systém nepřidávej, vrať False
        pass

    # Úkol 2 – __len__  →  počet systémů

    # Úkol 3 – __str__  →  "Kybernétés: 4 systémy, průměrný stav 81 %"


# ── spuštění jádra (tuto část neměň) ──
jadro = Jadro("Kybernétés")
for s in [System("Fáros", 100), System("Pneuma", 90), System("Pyr", 75), System("Hélios", 60)]:
    jadro.pridej(s)

print(System("Fáros", 100))
print("Počet systémů:", len(jadro))
print(jadro)
if not jadro.pridej(System("Pyr", 50)):
    print("Duplicitní systém odmítnut")
print("Počet systémů:", len(jadro))
`,

  hints: [
    "Magické metody se píšou jako ostatní metody, jen mají speciální jméno: <code>def __str__(self):</code> a odsazené <code>return f\"{self.nazev} ({self.stav} %)\"</code>. Pozor, dvě podtržítka na každé straně.",
    "<code>pridej</code>: <code>self.systemy.append(system)</code> a <code>return True</code>. <code>__len__</code> jen vrátí <code>len(self.systemy)</code>. Průměr spočítej jako součet stavů v cyklu (nebo <code>sum</code>) dělený počtem a pak použij <code>round(…)</code>.",
    "<code>__eq__(self, jiny)</code> vrátí <code>self.nazev == jiny.nazev</code>. V <code>pridej</code> pak na začátek dej <code>if system in self.systemy: return False</code>. <code>in</code> teď používá tvoje <code>__eq__</code>.",
    `Řešení:<pre><code>class System:
    …
    def __str__(self):
        return f"{self.nazev} ({self.stav} %)"

    def __eq__(self, jiny):
        return self.nazev == jiny.nazev


class Jadro:
    …
    def pridej(self, system):
        if system in self.systemy:
            return False
        self.systemy.append(system)
        return True

    def __len__(self):
        return len(self.systemy)

    def __str__(self):
        soucet = 0
        for s in self.systemy:
            soucet += s.stav
        prumer = round(soucet / len(self.systemy))
        return f"{self.nazev}: {len(self)} systémy, průměrný stav {prumer} %"</code></pre>`
  ],

  check: String.raw`
expect(is_class("System") and is_class("Jadro"), "Třídy System a Jadro musí existovat.", 1)
Sy = get("System")
J = get("Jadro")

# Úkol 1
expect("__str__" in vars(Sy), "Třída System nemá metodu __str__.", 1)
c = call(str, Sy("Hydór", 42))
expect(c.error is None and c.value == "Hydór (42 %)", "str(System(\"Hydór\", 42)) má být „Hydór (42 %)“, ale je " + repr(c.value) + ".", 1)
expect(lines[:1] == ["Fáros (100 %)"], "První řádek výstupu má být „Fáros (100 %)“.", 1)

# Úkol 2
j = J("Test")
c = call(j.pridej, Sy("A", 10))
expect(c.value is True and len(j.systemy) == 1, "pridej() má systém přidat do self.systemy a vrátit True.", 2)
expect("__len__" in vars(J), "Třída Jadro nemá metodu __len__.", 2)
call(j.pridej, Sy("B", 32))
c = call(len, j)
expect(c.error is None and c.value == 2, "len(jadro) má vrátit počet systémů.", 2)
expect(j.systemy[0].nazev == "A", "Jádro si má systémy ukládat jako objekty do seznamu self.systemy.", 2)

# Úkol 3
expect("__str__" in vars(J), "Třída Jadro nemá metodu __str__.", 3)
c = call(str, j)
expect(c.error is None and c.value == "Test: 2 systémy, průměrný stav 21 %",
       "Pro jádro „Test“ se systémy 10 % a 32 % má str() vrátit „Test: 2 systémy, průměrný stav 21 %“, ale vrací " + repr(c.value) + ".", 3)
call(j.pridej, Sy("C", 100))
expect(call(str, j).value == "Test: 3 systémy, průměrný stav 47 %", "Průměr stavů zaokrouhli funkcí round() na celé číslo.", 3)
j3 = J("Zaokr")
for st in (0, 0, 2):
    call(j3.pridej, Sy("Z" + str(len(j3.systemy)), st))
expect(call(str, j3).value == "Zaokr: 3 systémy, průměrný stav 1 %",
       "Průměr stavů 0, 0 a 2 je 0,67 %, zaokrouhleně 1 %. Použij round(), ne celočíselné dělení //.", 3)
expect("Kybernétés: 4 systémy, průměrný stav 81 %" in lines, "Výpis jádra má být „Kybernétés: 4 systémy, průměrný stav 81 %“.", 3)

# Úkol 4
expect("__eq__" in vars(Sy), "Třída System nemá metodu __eq__.", 4)
expect(call(lambda: Sy("X", 1) == Sy("X", 99)).value is True, "Dva systémy se stejným názvem mají být rovné (==).", 4)
expect(call(lambda: Sy("X", 1) == Sy("Y", 1)).value is False, "Systémy s různým názvem nemají být rovné.", 4)
j2 = J("Dup")
call(j2.pridej, Sy("P", 1))
c = call(j2.pridej, Sy("P", 2))
expect(c.value is False and len(j2.systemy) == 1, "Systém se stejným názvem se nesmí přidat podruhé a pridej() má vrátit False.", 4)
expect(lines[-2:] == ["Duplicitní systém odmítnut", "Počet systémů: 4"], "Duplicitní Pyr má být odmítnut a počet systémů zůstat 4.", 4)
`,

  successText: `<p>Kybernétés převezme kormidlo. Všechny systémy jsou propojené v jednom jádru, které je umí vyjmenovat, spočítat
a nedovolí žádný z nich zdvojit. Loď je poprvé od nárazu zase jeden celek.</p>
<p>Umíš skládat objekty z jiných objektů (<b>kompozice</b>) a pomocí magických metod <code>__str__</code>, <code>__len__</code>
a <code>__eq__</code> naučit vlastní třídy chovat se jako vestavěné typy Pythonu.</p>`
});
