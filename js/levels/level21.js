/* =========================================================
   ÚROVEŇ 21 — TRIODITIS · hlavní pohon (FINÁLE)
   Učivo: vše dohromady – třídy, metody, výpočty, cykly, výjimky, property, __str__
   ========================================================= */
HEKATE.registerLevel({
  id: 21,
  system: "trioditis",
  file: "trioditis.py",
  title: "Na křižovatce tří cest",
  concepts: ["třídy a objekty", "výpočty", "hledání maxima", "výjimky", "__str__", "vše dohromady"],

  damage: `
<div class="alert"><b>⚠ ZÁVADA 21 · TRIODITIS</b><br>
Stav: přistávací manévr nepřipraven · Příčina: neúplný program pohonu · Priorita: FINÁLNÍ</div>
<p>Kapitáne, Hekaté krouží na oběžné dráze planety <b>Kerberos-7</b>. Všechny systémy jsou opravené kromě
posledního: hlavního pohonu <strong>Trioditis</strong>, který řídí přistání.</p>
<p>Sondy našly <b>tři</b> místa vhodná pro kolonii. Program pohonu je má ohodnotit a vybrat nejlepší, ověřit,
zda na manévr stačí palivo, a zapsat přistání do lodního deníku. Většina jeho částí je ale prázdná.</p>
<p>Je to poslední oprava. Pak na nové planetě poprvé vyklíčí semena ze Země.</p>
<div class="myth">Hekaté nesla přízvisko <i>Trioditis</i>, bohyně tří cest. Na rozcestích, kde se setkávaly tři cesty,
jí lidé stavěli sochy se třemi tvářemi a o úplňku jí tam nechávali dary. Teď stojíš na takové křižovatce i ty.</div>`,

  theory: `
<h3>Velké opakování</h3>
<p>V této úrovni použiješ téměř vše, co ses naučil. Tady je rychlý tahák:</p>
<pre><code># výpočty a zaokrouhlení
x = round(a * 2 - abs(b - 20), 1)   # abs() = absolutní hodnota (vzdálenost od nuly)

# hledání maxima cyklem
nejlepsi = seznam[0]                # začni PRVNÍM prvkem, ne nulou!
for prvek in seznam:
    if prvek.hodnota() &gt; nejlepsi.hodnota():
        nejlepsi = prvek

# výjimka při neplatné operaci
if potreba &gt; self._zasoba:
    raise ValueError("Nedostatek zásob")

# zapouzdření
@property
def zasoba(self):
    return self._zasoba

# hezký výpis objektu
def __str__(self):
    return f"{self.nazev} (zásoba {self._zasoba})"</code></pre>

<h3>Proč začít prvním prvkem</h3>
<p>Kdybys hledání maxima začal hodnotou <code>0</code>, selže to ve chvíli, kdy jsou všechny hodnoty záporné:
žádná není větší než 0. Začni proto prvním prvkem seznamu.</p>

<h3>abs()</h3>
<pre><code>abs(-7)    # 7
abs(7)     # 7
abs(18 - 20)  # 2 – o kolik se 18 liší od 20</code></pre>`,

  task: [
    "Doplň metodu <code>Lokalita.skore()</code>: <code>voda * 2 − abs(teplota − 20) − radiace * 10</code>, zaokrouhleno na 1 desetinné místo.",
    "Doplň funkci <code>vyber_nejlepsi(lokality)</code>: cyklem (bez <code>max()</code>) najdi a vrať lokalitu s nejvyšším skóre. Musí fungovat i pro záporná skóre.",
    "Doplň metodu <code>Lod.pristan(lokalita, spotreba)</code>: když spotřeba převyšuje palivo, vyvolej <code>ValueError(\"Nedostatek paliva\")</code> a nic neměň. Jinak odečti palivo, zapiš do deníku <code>Přistání: &lt;název&gt;</code> a vrať <code>True</code>.",
    "Doplň <code>Lod.__str__</code>, aby vracela např. <code>Hekaté (palivo 40)</code>.",
    "Klikni na <b>⚒ Opravit systém</b> a přistaň."
  ],
  expected: "Pláň Asfodel: skóre 13.0\nÚdolí Lété: skóre 73.0\nJezero Acherón: skóre 65.0\nVybraný cíl: Údolí Lété\nManévr zamítnut: Nedostatek paliva\nHekaté (palivo 40)\nLodní deník: ['Přistání: Údolí Lété']",

  starterCode:
`# ══════ MODUL TRIODITIS · hlavní pohon ══════

class Lokalita:
    def __init__(self, nazev, voda, teplota, radiace):
        self.nazev = nazev
        self.voda = voda            # % vody v půdě
        self.teplota = teplota      # průměrná teplota °C
        self.radiace = radiace      # mSv

    def skore(self):
        # Úkol 1 – voda * 2 − abs(teplota − 20) − radiace * 10,
        #          zaokrouhleno na 1 desetinné místo
        return 0


def vyber_nejlepsi(lokality):
    # Úkol 2 – vrať lokalitu s NEJVYŠŠÍM skóre (cyklem, bez max())
    return lokality[0]


class Lod:
    def __init__(self, nazev, palivo):
        self.nazev = nazev
        self._palivo = palivo
        self.denik = []

    @property
    def palivo(self):
        return self._palivo

    def pristan(self, lokalita, spotreba):
        # Úkol 3 – nedostatek paliva → raise ValueError("Nedostatek paliva")
        #          jinak: odečti palivo, do deníku zapiš "Přistání: <název>", vrať True
        pass

    # Úkol 4 – __str__  →  "Hekaté (palivo 40)"


# ── PŘISTÁVACÍ MANÉVR (tuto část neměň) ──
hekate = Lod("Hekaté", 100)
lokality = [
    Lokalita("Pláň Asfodel", 10, 25, 0.2),
    Lokalita("Údolí Lété", 40, 18, 0.5),
    Lokalita("Jezero Acherón", 60, 5, 4.0),
]
for l in lokality:
    print(f"{l.nazev}: skóre {l.skore()}")

cil = vyber_nejlepsi(lokality)
print("Vybraný cíl:", cil.nazev)

try:
    hekate.pristan(cil, 150)
except ValueError as chyba:
    print("Manévr zamítnut:", chyba)

hekate.pristan(cil, 60)
print(hekate)
print("Lodní deník:", hekate.denik)
`,

  hints: [
    "Skóre je jeden řádek: <code>return round(self.voda * 2 - abs(self.teplota - 20) - self.radiace * 10, 1)</code>. Nezapomeň na <code>self.</code> u každého atributu.",
    "Ve <code>vyber_nejlepsi</code> si do proměnné <code>nejlepsi</code> nejdřív ulož <b>první</b> lokalitu. Pak projdi všechny a když má některá vyšší skóre, ulož ji místo ní. Nakonec ji vrať.",
    "V <code>pristan</code> nejdřív kontrola: <code>if spotreba &gt; self._palivo: raise ValueError(\"Nedostatek paliva\")</code>. Pak <code>self._palivo -= spotreba</code>, <code>self.denik.append(f\"Přistání: {lokalita.nazev}\")</code> a <code>return True</code>. <code>__str__</code> vrací <code>f\"{self.nazev} (palivo {self._palivo})\"</code>.",
    `Řešení:<pre><code>    def skore(self):
        return round(self.voda * 2 - abs(self.teplota - 20) - self.radiace * 10, 1)


def vyber_nejlepsi(lokality):
    nejlepsi = lokality[0]
    for l in lokality:
        if l.skore() &gt; nejlepsi.skore():
            nejlepsi = l
    return nejlepsi

…
    def pristan(self, lokalita, spotreba):
        if spotreba &gt; self._palivo:
            raise ValueError("Nedostatek paliva")
        self._palivo -= spotreba
        self.denik.append(f"Přistání: {lokalita.nazev}")
        return True

    def __str__(self):
        return f"{self.nazev} (palivo {self._palivo})"</code></pre>`
  ],

  check: String.raw`
expect(is_class("Lokalita") and is_class("Lod") and is_func("vyber_nejlepsi"),
       "Třídy Lokalita, Lod a funkce vyber_nejlepsi musí existovat.", 1)
Lk = get("Lokalita")
Ld = get("Lod")

# Úkol 1
for args, ocek in [(("A", 30, 20, 0), 60.0), (("B", 0, 30, 1), -20.0), (("C", 5, 10, 0.3), -3.0), (("D", 40, 18, 0.5), 73.0)]:
    c = call(Lk(*args).skore)
    expect(c.error is None, "skore() spadla: " + str(c.error and c.error["message"]), 1)
    expect(isinstance(c.value, (int, float)) and abs(c.value - ocek) < 1e-9,
           "Lokalita(voda=" + str(args[1]) + ", teplota=" + str(args[2]) + ", radiace=" + str(args[3]) + ") má mít skóre " + str(ocek) + ", ale má " + repr(c.value) + ".", 1)
expect(lines[:3] == ["Pláň Asfodel: skóre 13.0", "Údolí Lété: skóre 73.0", "Jezero Acherón: skóre 65.0"],
       "Skóre tří lokalit má být 13.0, 73.0 a 65.0.", 1)

# Úkol 2
expect(not re.search(r"\bmax\(", code), "Nejlepší lokalitu najdi cyklem, bez funkce max().", 2)
a, b, c3, d = Lk("a", 50, 20, 0), Lk("b", 10, 20, 0), Lk("c", 0, 0, 1), Lk("d", 0, 60, 2)
for sez, ocek in [([a, b], a), ([b, a], a), ([b, c3, a], a), ([c3, d], c3), ([d, c3], c3), ([b], b)]:
    c = call(get("vyber_nejlepsi"), sez)
    expect(c.error is None, "vyber_nejlepsi() spadla: " + str(c.error and c.error["message"]), 2)
    expect(c.value is ocek, "vyber_nejlepsi() pro skóre " + str([x.skore() for x in sez]) + " má vrátit lokalitu se skóre " + str(ocek.skore()) +
           ". Funguje i pro záporná skóre (začínáš prvním prvkem)?", 2)
expect("Vybraný cíl: Údolí Lété" in lines, "Vybraným cílem má být Údolí Lété.", 2)

# Úkol 3
lod = Ld("T", 50)
c = call(lod.pristan, Lk("X", 1, 1, 1), 60)
expect(c.error is not None and c.error["type"] == "ValueError" and c.error["message"] == "Nedostatek paliva",
       "pristan() se spotřebou 60 při palivu 50 má vyvolat ValueError(\"Nedostatek paliva\").", 3)
expect(lod.palivo == 50 and lod.denik == [], "Po zamítnutém manévru se palivo ani deník nesmí změnit.", 3)
c = call(lod.pristan, Lk("Y", 1, 1, 1), 50)
expect(c.error is None and c.value is True, "pristan() se spotřebou 50 při palivu 50 se má povést a vrátit True.", 3)
expect(lod.palivo == 0 and lod.denik == ["Přistání: Y"], "Po přistání má palivo klesnout o spotřebu a do deníku přibýt „Přistání: Y“.", 3)
expect("Manévr zamítnut: Nedostatek paliva" in lines, "Manévr se spotřebou 150 má být zamítnut.", 3)

# Úkol 4
expect("__str__" in vars(Ld), "Třída Lod nemá metodu __str__.", 4)
expect(call(str, Ld("Argo", 7)).value == "Argo (palivo 7)", "str(Lod(\"Argo\", 7)) má být „Argo (palivo 7)“.", 4)
expect(lines[-2:] == ["Hekaté (palivo 40)", "Lodní deník: ['Přistání: Údolí Lété']"], "Závěr manévru neodpovídá očekávanému výstupu.", 4)
`,

  successText: `<p>Trysky Trioditis se rozzáří. Hekaté sestupuje atmosférou Kerbera-7 a měkce dosedá do <b>Údolí Lété</b>, kde je voda,
příjemná teplota a nízká radiace.</p>
<p>Opravil jsi všech 21 systémů a s nimi prošel celou cestu od prvního <code>print()</code> po abstraktní třídy.</p>`
});
