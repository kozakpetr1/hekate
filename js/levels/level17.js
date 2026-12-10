/* =========================================================
   ÚROVEŇ 17 — MOIRAI · moduly lodi
   Učivo: dědičnost, rodičovská a potomkovská třída, super(), překrytí metody
   ========================================================= */
HEKATE.registerLevel({
  id: 17,
  system: "moirai",
  file: "moirai.py",
  title: "Nitě osudu",
  concepts: ["dědičnost", "class Potomek(Rodic)", "super().__init__()", "překrytí metody", "isinstance()"],

  damage: `
<div class="alert"><b>⚠ ZÁVADA 17 · MOIRAI</b><br>
Stav: nekonzistentní moduly · Příčina: zkopírovaný kód · Priorita: vysoká</div>
<p>Kapitáne, všechny moduly lodi mají společný základ: název, spotřebu a vypínač. Kdysi ale někdo pro radarový senzor
<b>zkopíroval</b> celý kód obecného modulu a jeden řádek při tom vynechal. Nezapnutý senzor kvůli tomu
shodí celý systém <strong>Moirai</strong>, který moduly eviduje. Třída pro hlavní motor chybí úplně.</p>
<p>Kopírování kódu je past: chybu pak musíš opravovat na mnoha místech. Správné řešení je <b>dědičnost</b>.</p>
<div class="myth">Tři Moiry byly bohyně osudu. Klóthó spřádala nit života, Lachesis ji odměřovala a Atropos ji přestřihla.
Všechny tři pracovaly se stejnou nití, každá ale po svém. Podobně potomci třídy sdílejí společný základ a každý přidává něco vlastního.</div>`,

  theory: `
<h3>Dědičnost</h3>
<p>Když jsou si třídy podobné, napíšeš společný základ jednou do <b>rodičovské třídy</b>. Ostatní třídy
z ní <b>dědí</b>: dostanou všechny její atributy a metody a přidají jen to, co mají navíc.</p>
<pre><code>class Zvire:                       # rodič
    def __init__(self, jmeno):
        self.jmeno = jmeno
    def predstav_se(self):
        return f"Jsem {self.jmeno}"

class Pes(Zvire):                  # potomek – v závorce je rodič
    def stekej(self):
        return "Haf!"

p = Pes("Kerberos")
print(p.predstav_se())             # Jsem Kerberos  (zděděno)
print(p.stekej())                  # Haf!           (vlastní)</code></pre>

<h3>super() – zavolej rodiče</h3>
<p>Když potomek potřebuje vlastní konstruktor, ať nejdřív nechá rodiče nastavit společné atributy
a pak doplní své. Rodiče zavoláš přes <code>super()</code>:</p>
<pre><code>class Pes(Zvire):
    def __init__(self, jmeno, rasa):
        super().__init__(jmeno)    # rodič nastaví self.jmeno
        self.rasa = rasa           # potomek přidá své</code></pre>

<h3>Překrytí metody</h3>
<p>Potomek může napsat metodu se <b>stejným jménem</b>, jakou má rodič. Ta pak platí místo rodičovské.
Přes <code>super()</code> může na tu rodičovskou navázat:</p>
<pre><code>class Pes(Zvire):
    ...
    def predstav_se(self):
        return super().predstav_se() + f", rasa {self.rasa}"

print(Pes("Argos", "ohař").predstav_se())   # Jsem Argos, rasa ohař</code></pre>

<h3>Je to taky…?</h3>
<pre><code>isinstance(p, Pes)      # True
isinstance(p, Zvire)    # True – pes JE zvíře
issubclass(Pes, Zvire)  # True</code></pre>
<div class="note">Co je v rodiči, v potomkovi znovu nepiš. Opravíš-li chybu v rodiči, opraví se ve všech potomcích najednou.</div>`,

  task: [
    "Udělej ze <code>Senzor</code> potomka třídy <code>Modul</code>. V konstruktoru zavolej <code>super().__init__(nazev, spotreba)</code> a smaž zkopírované metody, které se zdědí.",
    "V <code>Senzor</code> překryj metodu <code>popis()</code>: vrať rodičovský popis přes <code>super().popis()</code> a k němu připoj <code>, dosah 40 AU</code>.",
    "Vytvoř třídu <code>Motor</code>, potomka <code>Modul</code>, s parametrem <code>tah</code>. Její <code>popis()</code> připojí <code>, tah 1200 kN</code>.",
    "Klikni na <b>⚒ Opravit systém</b>."
  ],
  expected: "Osvětlení [ZAP] spotřeba 2 kW\nRadar [ZAP] spotřeba 5 kW, dosah 40 AU\nHlavní motor [VYP] spotřeba 300 kW, tah 1200 kN",

  starterCode:
`# ══════ MODUL MOIRAI · moduly lodi ══════

class Modul:                                  # RODIČ – společný základ (neměň)
    def __init__(self, nazev, spotreba):
        self.nazev = nazev
        self.spotreba = spotreba
        self.zapnuto = False

    def zapni(self):
        self.zapnuto = True

    def popis(self):
        if self.zapnuto:
            stav = "ZAP"
        else:
            stav = "VYP"
        return f"{self.nazev} [{stav}] spotřeba {self.spotreba} kW"


# Úkol 1 + 2 – zkopírovaný kód → přepiš na potomka třídy Modul
class Senzor:
    def __init__(self, nazev, spotreba, dosah):
        self.nazev = nazev
        self.spotreba = spotreba
        self.dosah = dosah

    def zapni(self):
        self.zapnuto = True

    def popis(self):
        if self.zapnuto:
            stav = "ZAP"
        else:
            stav = "VYP"
        return f"{self.nazev} [{stav}] spotřeba {self.spotreba} kW, dosah {self.dosah} AU"


# Úkol 3 – třída Motor(Modul) s atributem tah


# ── evidence modulů (tuto část neměň) ──
moduly = [
    Modul("Osvětlení", 2),
    Senzor("Radar", 5, 40),
    Motor("Hlavní motor", 300, 1200),
]
moduly[0].zapni()
moduly[1].zapni()
for m in moduly:
    print(m.popis())
`,

  hints: [
    "Hlavička potomka má rodiče v závorce: <code>class Senzor(Modul):</code>. První řádek konstruktoru pak bude <code>super().__init__(nazev, spotreba)</code>. Ten nastaví název, spotřebu i <code>zapnuto</code> (právě to v kopii chybělo). Pod něj patří jen <code>self.dosah = dosah</code>.",
    "Metodu <code>zapni</code> ze Senzoru smaž, zdědí se. V <code>popis</code> stačí jeden řádek: <code>return super().popis() + f\", dosah {self.dosah} AU\"</code>.",
    "Motor napiš podle opraveného Senzoru, jen místo <code>dosah</code> použij <code>tah</code> a v popisu <code>, tah … kN</code>.",
    `Řešení:<pre><code>class Senzor(Modul):
    def __init__(self, nazev, spotreba, dosah):
        super().__init__(nazev, spotreba)
        self.dosah = dosah

    def popis(self):
        return super().popis() + f", dosah {self.dosah} AU"


class Motor(Modul):
    def __init__(self, nazev, spotreba, tah):
        super().__init__(nazev, spotreba)
        self.tah = tah

    def popis(self):
        return super().popis() + f", tah {self.tah} kN"</code></pre>`
  ],

  check: String.raw`
expect(is_class("Modul") and is_class("Senzor"), "Třídy Modul a Senzor musí existovat.", 1)
Modul = get("Modul")
Senzor = get("Senzor")

# Úkol 1 – dědičnost a super().__init__
expect(issubclass(Senzor, Modul), "Senzor má být potomek třídy Modul: class Senzor(Modul):", 1)
c = call(Senzor, "S", 3, 10)
expect(c.error is None, "Vytvoření Senzor(\"S\", 3, 10) spadlo: " + str(c.error and c.error["message"]), 1)
s = c.value
expect(getattr(s, "zapnuto", None) is False and s.nazev == "S" and s.spotreba == 3 and s.dosah == 10,
       "Nový senzor má mít nazev, spotreba, dosah a zapnuto = False. Voláš super().__init__(nazev, spotreba)?", 1)
expect("zapni" not in vars(Senzor), "Metodu zapni ze Senzoru smaž – zdědí se od Modulu.", 1)
expect("super().__init__(" in code, "V konstruktoru Senzoru zavolej super().__init__(nazev, spotreba).", 1)

# Úkol 2 – překrytí popis() přes super()
c = call(s.popis)
expect(c.error is None, "Popis nezapnutého senzoru spadl: " + str(c.error and c.error["message"]), 2)
expect(c.value == "S [VYP] spotřeba 3 kW, dosah 10 AU", "Popis senzoru má být „S [VYP] spotřeba 3 kW, dosah 10 AU“, ale je " + repr(c.value) + ".", 2)
puvodni = Modul.popis
try:
    Modul.popis = lambda self: "ZÁKLAD"
    test = call(Senzor("S", 1, 2).popis).value
finally:
    Modul.popis = puvodni
expect(test == "ZÁKLAD, dosah 2 AU", "Popis senzoru má navázat na rodiče přes super().popis(), ne opisovat jeho kód.", 2)

# Úkol 3 – Motor
expect(is_class("Motor"), "Chybí třída Motor.", 3)
Motor = get("Motor")
expect(issubclass(Motor, Modul), "Motor má být potomek třídy Modul: class Motor(Modul):", 3)
c = call(Motor, "M", 100, 500)
expect(c.error is None, "Vytvoření Motor(\"M\", 100, 500) spadlo: " + str(c.error and c.error["message"]), 3)
m = c.value
expect(getattr(m, "tah", None) == 500 and m.zapnuto is False, "Motor má mít atribut tah a zapnuto = False.", 3)
m.zapni()
expect(call(m.popis).value == "M [ZAP] spotřeba 100 kW, tah 500 kN", "Popis zapnutého motoru má být „M [ZAP] spotřeba 100 kW, tah 500 kN“.", 3)
try:
    Modul.popis = lambda self: "ZÁKLAD"
    test = call(Motor("M", 1, 2).popis).value
finally:
    Modul.popis = puvodni
expect(test == "ZÁKLAD, tah 2 kN", "Popis motoru má navázat na rodiče přes super().popis().", 3)
expect("zapni" not in vars(Motor), "Motor nemá mít vlastní zapni – zdědí ji.", 3)

expect(lines == ["Osvětlení [ZAP] spotřeba 2 kW", "Radar [ZAP] spotřeba 5 kW, dosah 40 AU", "Hlavní motor [VYP] spotřeba 300 kW, tah 1200 kN"],
       "Evidence modulů neodpovídá očekávanému výstupu.", 3)
`,

  successText: `<p>Systém Moirai eviduje všechny moduly jednotně. Senzor i motor stojí na společném základu třídy Modul
a každý přidává jen to, co ho odlišuje. Chybějící řádek už nikdy nikde nebude chybět.</p>
<p>Umíš použít <b>dědičnost</b>: vytvořit potomka, zavolat rodiče přes <code>super()</code> a překrýt metodu, aby na rodiče navazovala.</p>`
});
