/* =========================================================
   ÚROVEŇ 16 — PYR · reaktor
   Učivo: zapouzdření, chráněný atribut _x, @property, setter s kontrolou, konstanta třídy
   ========================================================= */
HEKATE.registerLevel({
  id: 16,
  system: "pyr",
  file: "pyr.py",
  title: "Oheň pod zámkem",
  concepts: ["zapouzdření", "_atribut", "@property", "setter", "konstanta třídy"],

  damage: `
<div class="alert"><b>⚠ ZÁVADA 16 · PYR</b><br>
Stav: reaktor nechráněn · Příčina: chybějící zapouzdření · Priorita: kritická</div>
<p>Kapitáne, reaktor <strong>Pyr</strong> je srdce lodi. Jeho řídicí objekt má ale vážnou slabinu: výkon je obyčejný
atribut, do kterého může kterákoli část programu zapsat cokoliv. Stačí jeden chybný příkaz <code>pyr.vykon = 150</code>
a reaktor se přehřeje.</p>
<p>Výkon musí být <b>zapouzdřený</b>: každá změna musí projít kontrolou, která nebezpečnou hodnotu odmítne.</p>
<div class="myth"><i>Pyr</i> znamená řecky oheň. Prométheus ho ukradl bohům a daroval lidem, za což byl krutě potrestán.
Hekaté je zobrazována s pochodněmi: oheň v jejích rukou svítí, ale nespaluje. Je pod kontrolou.</div>`,

  theory: `
<h3>Zapouzdření</h3>
<p>Objekt má chránit svá data, aby se do nich nedostala nesmyslná hodnota. Zvenku se s ním má pracovat jen přes
<b>kontrolované vstupy</b>. Tomu se říká <b>zapouzdření</b>.</p>

<h3>Chráněný atribut _x</h3>
<p>Podtržítko na začátku jména je dohoda programátorů: <i>„tohle je vnitřní věc objektu, zvenku na to nesahej“</i>.
Python zápis nezakáže, ale každý programátor ví, že by to neměl dělat.</p>
<pre><code>self._palivo = 0      # vnitřní (chráněný) atribut</code></pre>

<h3>@property – vlastnost pro čtení</h3>
<p>Dekorátor <code>@property</code> udělá z metody <b>vlastnost</b>. Zvenku se čte jako atribut, bez závorek, ale ve skutečnosti se zavolá metoda:</p>
<pre><code>class Nadrz:
    def __init__(self):
        self._palivo = 0

    @property
    def palivo(self):            # čtení: n.palivo
        return self._palivo

n = Nadrz()
print(n.palivo)                  # 0 – žádné závorky!</code></pre>

<h3>Setter – kontrolovaný zápis</h3>
<p>Druhá metoda se stejným jménem a dekorátorem <code>@jmeno.setter</code> se zavolá při <b>přiřazení</b>.
Je to ideální místo pro kontrolu:</p>
<pre><code>    @palivo.setter
    def palivo(self, hodnota):   # zápis: n.palivo = 50
        if hodnota &lt; 0 or hodnota &gt; 100:
            raise ValueError("Neplatné množství paliva")
        self._palivo = hodnota

n.palivo = 50     # projde kontrolou
n.palivo = 500    # ValueError – nádrž zůstane na 50</code></pre>
<div class="note">Uvnitř setteru zapisuj do <code>self._palivo</code> (s podtržítkem). Zápis do <code>self.palivo</code> by setter zavolal znovu a znovu, donekonečna.</div>

<h3>Konstanta třídy</h3>
<p>Hodnota zapsaná přímo ve třídě (mimo metody) je společná všem objektům. Velká písmena říkají, že se nemá měnit:</p>
<pre><code>class Nadrz:
    KAPACITA = 100
    ...
        if hodnota &gt; self.KAPACITA: ...</code></pre>
<p>Když se kapacita změní, upravíš jedno číslo na jednom místě.</p>

<h3>Kontrola platí všude</h3>
<p>I metody uvnitř třídy můžou měnit hodnotu přes setter, např. <code>self.palivo += 10</code>. Kontrola pak platí i pro ně.</p>`,

  task: [
    "V konstruktoru ukládej výkon do <b>chráněného</b> atributu <code>self._vykon</code> (s podtržítkem).",
    "Přidej vlastnost <code>vykon</code> pro čtení (<code>@property</code>), která vrací <code>self._vykon</code>.",
    "Přidej setter <code>@vykon.setter</code>: hodnotu menší než 0 nebo větší než <code>self.MAX_VYKON</code> odmítne pomocí <code>raise ValueError(\"Nebezpečný výkon reaktoru\")</code>. Jinak ji uloží.",
    "Přidej metodu <code>zvys(o_kolik)</code>, která zvýší výkon <b>přes setter</b> (<code>self.vykon += o_kolik</code>), takže kontrola platí i pro ni.",
    "Klikni na <b>⚒ Opravit systém</b>."
  ],
  expected: "Pyr výkon: 90\nOdmítnuto: Nebezpečný výkon reaktoru\nOdmítnuto: Nebezpečný výkon reaktoru\nVýkon zůstal: 90",

  starterCode:
`# ══════ MODUL PYR · reaktor ══════
class Reaktor:
    MAX_VYKON = 100          # konstanta třídy

    def __init__(self, nazev):
        self.nazev = nazev
        self.vykon = 0       # Úkol 1 – ukládej do chráněného atributu _vykon

    # Úkol 2 – vlastnost vykon pro čtení (@property)

    # Úkol 3 – setter @vykon.setter s kontrolou rozsahu 0 až MAX_VYKON

    # Úkol 4 – metoda zvys(o_kolik), zvyšuje výkon přes setter


# ── zkouška reaktoru (tuto část neměň) ──
pyr = Reaktor("Pyr")
pyr.vykon = 60
pyr.zvys(30)
print(pyr.nazev, "výkon:", pyr.vykon)

try:
    pyr.vykon = 150
except ValueError as chyba:
    print("Odmítnuto:", chyba)

try:
    pyr.zvys(20)
except ValueError as chyba:
    print("Odmítnuto:", chyba)

print("Výkon zůstal:", pyr.vykon)
`,

  hints: [
    "Vlastnost pro čtení je metoda s dekorátorem nad sebou:<pre><code>    @property\n    def vykon(self):\n        return self._vykon</code></pre>",
    "Setter má stejné jméno jako vlastnost, ale jiný dekorátor a parametr navíc: <code>@vykon.setter</code>, <code>def vykon(self, hodnota):</code>. Uvnitř nejdřív kontrola s <code>raise</code>, pak <code>self._vykon = hodnota</code>. Pro horní mez použij <code>self.MAX_VYKON</code>, ne číslo 100.",
    "Metoda <code>zvys</code> je krátká: <code>self.vykon += o_kolik</code>. Protože používá <code>vykon</code> bez podtržítka, projde setterem a jeho kontrolou.",
    `Řešení:<pre><code>class Reaktor:
    MAX_VYKON = 100

    def __init__(self, nazev):
        self.nazev = nazev
        self._vykon = 0

    @property
    def vykon(self):
        return self._vykon

    @vykon.setter
    def vykon(self, hodnota):
        if hodnota &lt; 0 or hodnota &gt; self.MAX_VYKON:
            raise ValueError("Nebezpečný výkon reaktoru")
        self._vykon = hodnota

    def zvys(self, o_kolik):
        self.vykon += o_kolik</code></pre>`
  ],

  check: String.raw`
CHYBA = "Nebezpečný výkon reaktoru"
expect(is_class("Reaktor"), "Třída Reaktor neexistuje.", 1)
R = get("Reaktor")

r = R("Test")
expect(getattr(r, "nazev", None) == "Test", "Reaktor si má pamatovat svůj název v self.nazev.", 1)
expect("_vykon" in vars(r) and vars(r)["_vykon"] == 0, "Nový reaktor má mít výkon uložený v chráněném atributu self._vykon = 0.", 1)

# Úkol 2 – property
expect(isinstance(vars(R).get("vykon"), property), "vykon má být vlastnost: nad metodu vykon dej dekorátor @property.", 2)
expect(r.vykon == 0, "Vlastnost vykon má vracet self._vykon.", 2)

# Úkol 3 – setter
expect(vars(R)["vykon"].fset is not None, "Vlastnosti vykon chybí setter (@vykon.setter).", 3)
for v in (0, 55, 100):
    c = call(lambda: setattr(r, "vykon", v))
    expect(c.error is None, "Nastavení výkonu " + str(v) + " má projít, ale skončilo chybou: " + str(c.error and c.error["message"]), 3)
    expect(r.vykon == v and vars(r)["_vykon"] == v, "Po nastavení výkonu " + str(v) + " má být výkon " + str(v) + ".", 3)
for v in (101, 150, -1):
    c = call(lambda: setattr(r, "vykon", v))
    expect(c.error is not None and c.error["type"] == "ValueError" and c.error["message"] == CHYBA,
           "Nastavení výkonu " + str(v) + " má vyvolat ValueError(\"" + CHYBA + "\").", 3)
    expect(r.vykon == 100, "Po odmítnutém nastavení (" + str(v) + ") musí výkon zůstat beze změny.", 3)

puvodni_max = R.MAX_VYKON
try:
    R.MAX_VYKON = 200
    c = call(lambda: setattr(r, "vykon", 150))
    ok = c.error is None
finally:
    R.MAX_VYKON = puvodni_max
expect(ok, "Pro horní mez v setteru použij konstantu self.MAX_VYKON místo čísla 100.", 3)

# Úkol 4 – zvys přes setter
expect(callable(getattr(R, "zvys", None)), "Třída Reaktor nemá metodu zvys.", 4)
r2 = R("Test2")
c = call(r2.zvys, 40)
expect(c.error is None and r2.vykon == 40, "zvys(40) u nového reaktoru má nastavit výkon 40.", 4)
c = call(r2.zvys, 70)
expect(c.error is not None and c.error["type"] == "ValueError",
       "zvys(70) při výkonu 40 by překročil maximum. Má vyvolat ValueError, protože zvyšuje přes setter (self.vykon += …).", 4)
expect(r2.vykon == 40, "Po odmítnutém zvýšení musí výkon zůstat 40.", 4)

expect(lines == ["Pyr výkon: 90", "Odmítnuto: " + CHYBA, "Odmítnuto: " + CHYBA, "Výkon zůstal: 90"],
       "Výstup zkoušky reaktoru neodpovídá očekávanému.", 4)
`,

  successText: `<p>Reaktor Pyr běží stabilně na 90 %. Pokus nastavit 150 % i zvýšit výkon nad maximum bezpečnostní kontrola odmítla.
Oheň je pod zámkem.</p>
<p>Umíš zapouzdřit data objektu: schovat je do chráněného atributu a zpřístupnit přes <code>@property</code> a setter, který hlídá platné hodnoty.</p>`
});
