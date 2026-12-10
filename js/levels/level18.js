/* =========================================================
   ÚROVEŇ 18 — NOMOS · protokol modulů
   Učivo: abstraktní třída, ABC, @abstractmethod, povinné rozhraní
   ========================================================= */
HEKATE.registerLevel({
  id: 18,
  system: "nomos",
  file: "nomos.py",
  title: "Zákon pro všechny",
  concepts: ["ABC", "@abstractmethod", "abstraktní třída", "rozhraní", "TypeError"],

  damage: `
<div class="alert"><b>⚠ ZÁVADA 18 · NOMOS</b><br>
Stav: moduly porušují protokol · Příčina: nevynucené rozhraní · Priorita: vysoká</div>
<p>Kapitáne, každé zařízení na palubě musí umět dvě věci: provést <b>diagnostiku</b> a nahlásit svou <b>spotřebu</b>.
Tak to stanovuje palubní protokol <strong>Nomos</strong>. Nikdo ale jeho dodržování nehlídá.</p>
<p>Nová kamera proto metodu pro spotřebu vůbec nemá a hlásí <code>None kW</code>. Systém dokonce dovolí vyrobit
„obecné zařízení“, které neumí nic. Protokol musí být <b>vynucený</b>: zařízení, které ho nesplňuje, nesmí vůbec vzniknout.</p>
<div class="myth"><i>Nomos</i> znamená řecky zákon nebo řád. Platil pro všechny bez výjimky, podobně jako abstraktní
třída určuje, co musí umět každý její potomek.</div>`,

  theory: `
<h3>Abstraktní třída</h3>
<p>Někdy chceš rodičovskou třídu jen jako <b>předpis</b>: „každý potomek musí mít tyto metody“.
Samotný rodič je ale moc obecný, než aby se z něj dal vyrobit objekt. Takové třídě se říká <b>abstraktní</b>.</p>
<pre><code>from abc import ABC, abstractmethod     # modul abc = Abstract Base Classes

class Tvar(ABC):                        # dědí z ABC → je abstraktní
    @abstractmethod
    def obsah(self):                    # povinná metoda, bez těla
        pass

    def popis(self):                    # běžná metoda – zdědí ji všichni
        return f"Obsah je {self.obsah()}"</code></pre>

<h3>Co ABC vynutí</h3>
<pre><code>t = Tvar()                # TypeError – abstraktní třídu nelze vyrobit

class Ctverec(Tvar):
    def __init__(self, a):
        self.a = a
    def obsah(self):          # povinnou metodu implementuje
        return self.a ** 2

c = Ctverec(3)
print(c.popis())          # Obsah je 9

class Kruh(Tvar):         # obsah() chybí!
    pass
k = Kruh()                # TypeError: Can't instantiate abstract class Kruh …</code></pre>
<p>Chyba se objeví hned při vytváření objektu, ne až někdy později při běhu. Tak se na chybu přijde včas.</p>

<h3>Rozhraní</h3>
<p>Sadu povinných metod nazýváme <b>rozhraní</b>. Kdo s objekty pracuje, spoléhá na to, že každý potomek
rozhraní splňuje. Díky tomu může volat <code>obsah()</code> u čtverce, kruhu i trojúhelníku stejně.</p>
<div class="note">Abstraktní metoda nemá vlastní kód. Stačí <code>pass</code> nebo dokumentační řetězec <code>"""…"""</code>.
Skutečné tělo dodá každý potomek.</div>`,

  task: [
    "Udělej ze <code>Zarizeni</code> abstraktní třídu: dědí z <code>ABC</code> a metody <code>diagnostika()</code> a <code>spotreba()</code> označ dekorátorem <code>@abstractmethod</code>.",
    "Po opravě nepůjde vyrobit <code>Kamera</code>, protože porušuje protokol. Doplň do ní metodu <code>spotreba()</code>, která vrací <code>3</code>.",
    "Napiš třídu <code>Antena</code>, potomka <code>Zarizeni</code>, s parametry <code>nazev</code> a <code>signal</code>. Diagnostika je v pořádku, když je signál aspoň 50, spotřeba je <code>5</code>.",
    "Klikni na <b>⚒ Opravit systém</b>."
  ],
  expected: "Protokol Nomos: obecné zařízení nelze vyrobit\nČerpadlo A: OK, 12 kW\nKamera: OK, 3 kW\nAnténa: PORUCHA, 5 kW",

  starterCode:
`# ══════ MODUL NOMOS · protokol modulů ══════
from abc import ABC, abstractmethod

# Úkol 1 – protokol: každé zařízení MUSÍ mít diagnostika() a spotreba()
class Zarizeni:
    def __init__(self, nazev):
        self.nazev = nazev

    def diagnostika(self):
        """Vrátí True, když je zařízení v pořádku."""
        pass

    def spotreba(self):
        """Vrátí spotřebu v kW."""
        pass

    def hlaseni(self):                     # společná metoda (neměň)
        if self.diagnostika():
            stav = "OK"
        else:
            stav = "PORUCHA"
        return f"{self.nazev}: {stav}, {self.spotreba()} kW"


class Cerpadlo(Zarizeni):
    def __init__(self, nazev, tlak):
        super().__init__(nazev)
        self.tlak = tlak

    def diagnostika(self):
        return self.tlak <= 150

    def spotreba(self):
        return 12


# Úkol 2 – kamera nesplňuje protokol
class Kamera(Zarizeni):
    def diagnostika(self):
        return True


# Úkol 3 – třída Antena(Zarizeni): nazev, signal; OK při signálu >= 50; spotřeba 5


# ── kontrola protokolu (tuto část neměň) ──
try:
    Zarizeni("Neznámé")
    print("CHYBA: obecné zařízení se podařilo vyrobit!")
except TypeError:
    print("Protokol Nomos: obecné zařízení nelze vyrobit")

for z in [Cerpadlo("Čerpadlo A", 120), Kamera("Kamera"), Antena("Anténa", 30)]:
    print(z.hlaseni())
`,

  hints: [
    "Abstraktní třída dědí z <code>ABC</code>: <code>class Zarizeni(ABC):</code>. Nad každou povinnou metodu napiš na samostatný řádek <code>@abstractmethod</code>.",
    "Po opravě protokolu skončí program chybou <code>TypeError: Can't instantiate abstract class Kamera …</code>. Přesně tohle ABC dělá: nedovolí vyrobit kameru, které chybí <code>spotreba()</code>. Doplň ji: <code>def spotreba(self): return 3</code>.",
    "Antena vypadá podobně jako Cerpadlo: konstruktor s <code>super().__init__(nazev)</code> a <code>self.signal = signal</code>, <code>diagnostika</code> vrací <code>self.signal &gt;= 50</code> a <code>spotreba</code> vrací 5.",
    `Řešení:<pre><code>class Zarizeni(ABC):
    def __init__(self, nazev):
        self.nazev = nazev

    @abstractmethod
    def diagnostika(self):
        pass

    @abstractmethod
    def spotreba(self):
        pass
    …

class Kamera(Zarizeni):
    def diagnostika(self):
        return True

    def spotreba(self):
        return 3

class Antena(Zarizeni):
    def __init__(self, nazev, signal):
        super().__init__(nazev)
        self.signal = signal

    def diagnostika(self):
        return self.signal &gt;= 50

    def spotreba(self):
        return 5</code></pre>`
  ],

  check: String.raw`
from abc import ABC
expect(is_class("Zarizeni"), "Třída Zarizeni neexistuje.", 1)
Z = get("Zarizeni")
expect(issubclass(Z, ABC), "Zarizeni má dědit z ABC: class Zarizeni(ABC):", 1)
abstraktni = set(getattr(Z, "__abstractmethods__", set()))
expect(abstraktni == {"diagnostika", "spotreba"},
       "Abstraktní (@abstractmethod) mají být právě metody diagnostika a spotreba, teď jsou: " + (", ".join(sorted(abstraktni)) or "žádné") + ".", 1)
c = call(Z, "X")
expect(c.error is not None and c.error["type"] == "TypeError", "Obecné Zarizeni nesmí jít vyrobit.", 1)
expect("Protokol Nomos: obecné zařízení nelze vyrobit" in lines, "Kontrola protokolu má ohlásit, že obecné zařízení nelze vyrobit.", 1)

class _Neuplne(Z):
    def diagnostika(self):
        return True
expect(call(_Neuplne, "N").error is not None, "Zařízení bez metody spotreba() nesmí jít vyrobit.", 1)

# Úkol 2 – kamera
K = get("Kamera")
c = call(K, "Kamera")
expect(c.error is None, "Kameru nejde vyrobit: " + str(c.error and c.error["message"]) + " Doplň jí metodu spotreba().", 2)
expect(call(c.value.spotreba).value == 3, "Kamera.spotreba() má vracet 3.", 2)
expect(call(c.value.hlaseni).value == "Kamera: OK, 3 kW", "Hlášení kamery má být „Kamera: OK, 3 kW“.", 2)

# Úkol 3 – anténa
expect(is_class("Antena"), "Chybí třída Antena.", 3)
A = get("Antena")
expect(issubclass(A, Z), "Antena má být potomek třídy Zarizeni.", 3)
for sig, ok in [(30, False), (49, False), (50, True), (90, True)]:
    c = call(A, "T", sig)
    expect(c.error is None, "Antena(\"T\", " + str(sig) + ") nejde vyrobit: " + str(c.error and c.error["message"]), 3)
    a = c.value
    expect(a.nazev == "T" and getattr(a, "signal", None) == sig, "Antena si má pamatovat nazev a signal.", 3)
    expect(call(a.diagnostika).value is ok, "Anténa se signálem " + str(sig) + ": diagnostika() má vrátit " + str(ok) + ".", 3)
    expect(call(a.spotreba).value == 5, "Antena.spotreba() má vracet 5.", 3)

expect(lines == ["Protokol Nomos: obecné zařízení nelze vyrobit", "Čerpadlo A: OK, 12 kW", "Kamera: OK, 3 kW", "Anténa: PORUCHA, 5 kW"],
       "Výstup kontroly protokolu neodpovídá očekávanému.", 3)
`,

  successText: `<p>Protokol Nomos platí. Zařízení, které neumí diagnostiku a hlášení spotřeby, se na palubě nedá ani vyrobit.
Kamera hlásí 3 kW a nová anténa poctivě přiznává slabý signál.</p>
<p>Umíš vytvořit <b>abstraktní třídu</b> pomocí <code>ABC</code> a <code>@abstractmethod</code> a víš, k čemu je vynucené rozhraní.
Na tom stojí další úroveň: polymorfismus.</p>`
});
