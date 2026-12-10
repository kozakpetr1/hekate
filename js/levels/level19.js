/* =========================================================
   ÚROVEŇ 19 — CHIMAIRA · rozhraní senzorů
   Učivo: polymorfismus, společné rozhraní (ABC), jedna smyčka pro různé objekty
   ========================================================= */
HEKATE.registerLevel({
  id: 19,
  system: "chimaira",
  file: "chimaira.py",
  title: "Mnoho tváří, jedno tělo",
  concepts: ["polymorfismus", "společné rozhraní", "ABC", "funkce nad rozhraním"],

  damage: `
<div class="alert"><b>⚠ ZÁVADA 19 · CHIMAIRA</b><br>
Stav: senzory nekompatibilní · Příčina: každý senzor mluví jiným jazykem · Priorita: vysoká</div>
<p>Kapitáne, před přistáním potřebuješ souhrnné hlášení ze všech senzorů. Rozhraní <strong>Chimaira</strong> je ale v chaosu.
Teploměr hlásí hodnotu metodou <code>teplota()</code>, dozimetr metodou <code>radiace_msv()</code> a nový barometr
nemá vůbec nic. Souhrnná smyčka proto zkouší typ každého senzoru zvlášť přes <code>if</code> a <code>elif</code>,
a na barometr někdo zapomněl.</p>
<p>Protokol přitom existuje: abstraktní třída <code>Senzor</code> určuje, že každý senzor má metody
<code>zmer()</code>, <code>jednotka()</code> a <code>v_norme()</code>. Stačí ho dodržet.</p>
<div class="myth">Chimaira byla bájná nestvůra s tělem lva, kozí hlavou na hřbetě a hadem místo ocasu.
Byly to tři různé bytosti v jednom těle. Podobně polymorfismus dovolí různým objektům vystupovat jednotně.</div>`,

  theory: `
<h3>Polymorfismus</h3>
<p><i>Poly-morfé</i> znamená řecky „mnoho tvarů“. Různé třídy mají metody se <b>stejným jménem</b> a každá je provede po svém.
Kód, který s nimi pracuje, se pak nemusí ptát, s jakým typem objektu právě pracuje:</p>
<pre><code>class Pes:
    def zvuk(self): return "Haf"
class Kocka:
    def zvuk(self): return "Mňau"

for zvire in [Pes(), Kocka(), Pes()]:
    print(zvire.zvuk())        # každé odpoví po svém</code></pre>

<h3>Bez polymorfismu</h3>
<pre><code>for z in zvirata:
    if type(z) == Pes:
        print(z.stekej())
    elif type(z) == Kocka:
        print(z.mnoukej())
    # … a pro každé nové zvíře další elif</code></pre>
<p>Každý nový druh by znamenal přepsat smyčku. Když se na nějaký zapomene, potichu se vynechá.</p>

<h3>Rozhraní + polymorfismus</h3>
<p>Abstraktní třída (minulá úroveň) zaručí, že všichni potomci mají stejné metody. Pak můžeš napsat
kód, který funguje pro <b>jakéhokoliv</b> potomka, i pro takového, který ještě neexistuje:</p>
<pre><code>def hlasity(zvirata):
    vysledek = []
    for z in zvirata:
        if z.hlasitost() &gt; 50:
            vysledek.append(z.jmeno)
    return vysledek</code></pre>

<h3>Řetězení porovnání</h3>
<p>Python umí zapsat interval přehledně: <code>15 &lt;= t &lt;= 30</code> znamená totéž co <code>15 &lt;= t and t &lt;= 30</code>.</p>`,

  task: [
    "Uprav třídy <code>Teplomer</code> a <code>Dozimetr</code>, aby dodržovaly rozhraní: hodnotu mají vracet metodou <code>zmer()</code>, ne <code>teplota()</code> a <code>radiace_msv()</code>.",
    "Napiš třídu <code>Barometr(Senzor)</code>: <code>zmer()</code> vrací tlak, <code>jednotka()</code> vrací <code>\"kPa\"</code> a <code>v_norme()</code> platí pro tlak 95 až 105 včetně.",
    "Přepiš souhrnnou smyčku polymorfně: bez <code>type()</code> a <code>isinstance()</code>, pro každý senzor stačí vypsat <code>s.zprava()</code>.",
    "Napiš funkci <code>kontrola(senzory)</code>, která vrátí seznam <b>názvů</b> senzorů, které nejsou v normě.",
    "Klikni na <b>⚒ Opravit systém</b>. Diagnostika tvou funkci vyzkouší i se senzorem, který neznáš."
  ],
  expected: "Teplota kabiny: 22.5 °C\nRadiace trupu: 1.4 mSv\nTlak kabiny: 101.3 kPa\nMimo normu: ['Radiace trupu']",

  starterCode:
`# ══════ MODUL CHIMAIRA · rozhraní senzorů ══════
from abc import ABC, abstractmethod

class Senzor(ABC):                           # ROZHRANÍ (neměň)
    def __init__(self, nazev):
        self.nazev = nazev

    @abstractmethod
    def zmer(self):
        """Vrátí naměřenou hodnotu."""

    @abstractmethod
    def jednotka(self):
        """Vrátí jednotku jako text."""

    @abstractmethod
    def v_norme(self):
        """Vrátí True, když je hodnota v normě."""

    def zprava(self):
        return f"{self.nazev}: {self.zmer()} {self.jednotka()}"


# Úkol 1 – teploměr a dozimetr nedodržují rozhraní
class Teplomer(Senzor):
    def __init__(self, nazev, teplota):
        super().__init__(nazev)
        self._teplota = teplota

    def teplota(self):
        return self._teplota

    def jednotka(self):
        return "°C"

    def v_norme(self):
        return 15 <= self._teplota <= 30


class Dozimetr(Senzor):
    def __init__(self, nazev, radiace):
        super().__init__(nazev)
        self._radiace = radiace

    def radiace_msv(self):
        return self._radiace

    def jednotka(self):
        return "mSv"

    def v_norme(self):
        return self._radiace < 1.0


# Úkol 2 – Barometr(Senzor): zmer() → tlak, jednotka "kPa", norma 95–105


# Úkol 4 – funkce kontrola(senzory) → seznam názvů senzorů mimo normu


# ── souhrnné hlášení ──
senzory = [Teplomer("Teplota kabiny", 22.5), Dozimetr("Radiace trupu", 1.4), Barometr("Tlak kabiny", 101.3)]

# Úkol 3 – přepiš polymorfně (jedno volání pro všechny senzory)
for s in senzory:
    if type(s) == Teplomer:
        print(s.nazev + ": " + str(s.teplota()) + " °C")
    elif type(s) == Dozimetr:
        print(s.nazev + ": " + str(s.radiace_msv()) + " mSv")

print("Mimo normu:", kontrola(senzory))
`,

  hints: [
    "Spusť program. Chyba <code>Can't instantiate abstract class Teplomer … 'zmer'</code> říká přesně, co rozhraní chybí. Stačí přejmenovat <code>def teplota(self)</code> na <code>def zmer(self)</code> a v dozimetru <code>radiace_msv</code> na <code>zmer</code>.",
    "Barometr napiš podle teploměru: konstruktor s <code>super().__init__(nazev)</code> a <code>self._tlak = tlak</code> a pak tři metody rozhraní. Norma: <code>return 95 &lt;= self._tlak &lt;= 105</code>.",
    "Smyčka se zkrátí na dva řádky: <code>for s in senzory:</code> a odsazené <code>print(s.zprava())</code>. Funkce <code>kontrola</code> je střadač seznamu: <code>vysledek = []</code>, v cyklu <code>if not s.v_norme(): vysledek.append(s.nazev)</code> a nakonec <code>return vysledek</code>.",
    `Řešení:<pre><code>class Teplomer(Senzor):
    …
    def zmer(self):
        return self._teplota
    …

class Dozimetr(Senzor):
    …
    def zmer(self):
        return self._radiace
    …

class Barometr(Senzor):
    def __init__(self, nazev, tlak):
        super().__init__(nazev)
        self._tlak = tlak

    def zmer(self):
        return self._tlak

    def jednotka(self):
        return "kPa"

    def v_norme(self):
        return 95 &lt;= self._tlak &lt;= 105

def kontrola(senzory):
    vysledek = []
    for s in senzory:
        if not s.v_norme():
            vysledek.append(s.nazev)
    return vysledek

…
for s in senzory:
    print(s.zprava())</code></pre>`
  ],

  check: String.raw`
S = get("Senzor")
expect(is_class("Senzor") and set(S.__abstractmethods__) == {"zmer", "jednotka", "v_norme"},
       "Rozhraní Senzor neměň – musí mít abstraktní metody zmer, jednotka a v_norme.", 1)

# Úkol 1
for jmeno, hodnota, jedn in [("Teplomer", 18.0, "°C"), ("Dozimetr", 0.3, "mSv")]:
    expect(is_class(jmeno), "Chybí třída " + jmeno + ".", 1)
    c = call(get(jmeno), "T", hodnota)
    expect(c.error is None, jmeno + " nejde vyrobit: " + str(c.error and c.error["message"]), 1)
    expect(call(c.value.zmer).value == hodnota, jmeno + ".zmer() má vrátit naměřenou hodnotu.", 1)
    expect(call(c.value.zprava).value == "T: " + str(hodnota) + " " + jedn, "Zpráva senzoru " + jmeno + " neodpovídá rozhraní.", 1)

# Úkol 2
expect(is_class("Barometr"), "Chybí třída Barometr.", 2)
B = get("Barometr")
expect(issubclass(B, S), "Barometr má být potomek rozhraní Senzor.", 2)
for tlak, ok in [(101.3, True), (95, True), (105, True), (94.9, False), (110, False)]:
    c = call(B, "B", tlak)
    expect(c.error is None, "Barometr nejde vyrobit: " + str(c.error and c.error["message"]), 2)
    b = c.value
    expect(call(b.zmer).value == tlak and call(b.jednotka).value == "kPa", "Barometr má měřit tlak v jednotce kPa.", 2)
    expect(call(b.v_norme).value is ok, "Barometr s tlakem " + str(tlak) + " kPa: v_norme() má vrátit " + str(ok) + ".", 2)

# Úkol 3
expect(not re.search(r"\btype\(|\bisinstance\(", code), "Smyčku přepiš bez type() a isinstance() – stačí s.zprava().", 3)
expect(lines[:3] == ["Teplota kabiny: 22.5 °C", "Radiace trupu: 1.4 mSv", "Tlak kabiny: 101.3 kPa"],
       "Souhrnné hlášení má obsahovat zprávy všech tří senzorů.", 3)

# Úkol 4 – kontrola funguje pro jakýkoli senzor
expect(is_func("kontrola"), "Chybí funkce kontrola(senzory).", 4)

class _Hydrometr(S):
    def __init__(self, nazev, vlhkost):
        super().__init__(nazev)
        self.v = vlhkost
    def zmer(self):
        return self.v
    def jednotka(self):
        return "%"
    def v_norme(self):
        return self.v <= 60

T = get("Teplomer")
D = get("Dozimetr")
testy = [
    ([T("t1", 22), D("d1", 1.4), B("b1", 101)], ["d1"]),
    ([T("t2", 40), _Hydrometr("h1", 80), B("b2", 100), _Hydrometr("h2", 20)], ["t2", "h1"]),
    ([], []),
]
for senz, ocek in testy:
    c = call(get("kontrola"), senz)
    expect(c.error is None, "kontrola() spadla: " + str(c.error and c.error["message"]), 4)
    expect(c.value == ocek, "kontrola() má pro tyto senzory vrátit " + repr(ocek) + ", ale vrací " + repr(c.value) + ". Funguje i pro senzory, které neznáš?", 4)
expect("Mimo normu: ['Radiace trupu']" in lines, "Poslední řádek má být „Mimo normu: ['Radiace trupu']“.", 4)
`,

  successText: `<p>Chimaira zpracuje všechny senzory jednotně, i ty, které budou na palubu přidány až v nové kolonii.
Jediný problém je zvýšená radiace na trupu. Štíty Aigis to zvládnou.</p>
<p>Ovládáš <b>polymorfismus</b>: díky společnému rozhraní píšeš kód jednou pro všechny potomky, bez větvení podle typu.</p>`
});
