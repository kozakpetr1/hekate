/* =========================================================
   ÚROVEŇ 15 — TECHNÉ · fabrikátor
   Učivo: konstruktor __init__, atributy přes self, metody s parametry, stav objektu
   ========================================================= */
HEKATE.registerLevel({
  id: 15,
  system: "techne",
  file: "techne.py",
  title: "Dílna Héfaista",
  concepts: ["__init__", "self.atribut", "metody s parametry", "stav objektu", "více instancí"],

  damage: `
<div class="alert"><b>⚠ ZÁVADA 15 · TECHNÉ</b><br>
Stav: fabrikátor nevyrábí · Příčina: poškozený řídicí objekt · Priorita: vysoká</div>
<p>Kapitáne, drony potřebují náhradní díly a ty vyrábí 3D fabrikátor <strong>Techné</strong>.
Jeho řídicí třída si ale nepamatuje vlastní název, metoda pro výrobu nedělá vůbec nic a hlášení o stavu je prázdné.</p>
<p>Pro jistotu chceš mít i <b>záložní</b> fabrikátor. Každý stroj musí mít vlastní materiál a vlastní seznam výrobků.</p>
<div class="myth"><i>Techné</i> znamená řecky řemeslo nebo dovednost, odtud slovo technika.
Héfaistos, kovář bohů, ukoval Achillův štít i Diův trůn. Jeho dílna prý byla v nitru sopky.</div>`,

  theory: `
<h3>Konstruktor __init__</h3>
<p>V minulé úrovni jsi atributy nastavoval až po vyrobení objektu. Pohodlnější je to udělat rovnou při výrobě.
K tomu slouží speciální metoda <code>__init__</code> (dvě podtržítka na každé straně), <b>konstruktor</b>.
Python ji zavolá automaticky, když vyrábíš objekt:</p>
<pre><code>class Raketa:
    def __init__(self, nazev, palivo):
        self.nazev = nazev        # ulož do OBJEKTU
        self.palivo = palivo
        self.naklad = []          # každá raketa má svůj vlastní seznam

r = Raketa("Ikaros", 70)          # → __init__(r, "Ikaros", 70)
print(r.nazev)                    # Ikaros</code></pre>

<h3>Proč self.</h3>
<p><code>nazev</code> uvnitř metody je jen dočasná proměnná, která po skončení metody zmizí.
<code>self.nazev</code> je atribut objektu, který si objekt <b>pamatuje</b>. Bez <code>self.</code> objekt hodnotu zapomene.</p>
<pre><code>def __init__(self, nazev):
    nazev = nazev        # ✖ nic se neuloží
    self.nazev = nazev   # ✔ objekt si název pamatuje</code></pre>

<h3>Metody mění stav objektu</h3>
<pre><code>class Raketa:
    ...
    def natankuj(self, mnozstvi):
        self.palivo = self.palivo + mnozstvi

    def naloz(self, vec):
        self.naklad.append(vec)

    def stav(self):
        return f"{self.nazev}: palivo {self.palivo}, náklad {len(self.naklad)}"</code></pre>
<p>Metoda může mít kromě <code>self</code> další parametry. Při volání je zadáš normálně: <code>r.natankuj(20)</code>.</p>

<h3>Metoda může vracet výsledek</h3>
<pre><code>    def odpal(self, potreba):
        if self.palivo &lt; potreba:
            return False          # nedostatek paliva – nic se nestane
        self.palivo -= potreba
        return True</code></pre>
<div class="note">Každý objekt má vlastní atributy. Když výrobek přidáš do jednoho fabrikátoru, v seznamu druhého se neobjeví.</div>`,

  task: [
    "Oprav konstruktor <code>__init__</code>, aby si fabrikátor zapamatoval svůj <code>nazev</code>.",
    "Doplň metodu <code>vyrob(predmet, spotreba)</code>: když je materiálu <b>dost</b> (aspoň tolik, kolik je spotřeba), odečti spotřebu, přidej předmět do <code>self.vyrobeno</code> a vrať <code>True</code>. Jinak nic neměň a vrať <code>False</code>.",
    "Doplň metodu <code>stav()</code>, aby vracela text ve tvaru <code>Techné-1: materiál 30, vyrobeno 2</code>.",
    "Vyrob záložní fabrikátor <code>zaloha</code> s názvem <code>\"Techné-2\"</code> a 50 jednotkami materiálu a vyrob na něm <code>\"anténa\"</code> se spotřebou 10.",
    "Klikni na <b>⚒ Opravit systém</b>."
  ],
  expected: "Techné-1: materiál 30, vyrobeno 2\n['ventil', 'tryska']\nTechné-2: materiál 40, vyrobeno 1\n['anténa']",

  starterCode:
`# ══════ MODUL TECHNÉ · fabrikátor ══════
class Fabrikator:
    def __init__(self, nazev, material):
        nazev = nazev
        self.material = material
        self.vyrobeno = []

    def vyrob(self, predmet, spotreba):
        # Úkol 2 – je-li materiálu dost: odečti spotřebu, přidej předmět
        #          do self.vyrobeno a vrať True; jinak vrať False
        pass

    def stav(self):
        # Úkol 3 – vrať např. "Techné-1: materiál 30, vyrobeno 2"
        return ""


hlavni = Fabrikator("Techné-1", 100)
hlavni.vyrob("ventil", 30)
hlavni.vyrob("tryska", 40)
hlavni.vyrob("čerpadlo", 50)     # na tohle už materiál nestačí

# Úkol 4 – záložní fabrikátor "Techné-2" s 50 jednotkami, vyrob na něm "anténa" (spotřeba 10)


# ── hlášení (tuto část neměň) ──
print(hlavni.stav())
print(hlavni.vyrobeno)
print(zaloha.stav())
print(zaloha.vyrobeno)
`,

  hints: [
    "V konstruktoru chybí <code>self.</code>: <code>self.nazev = nazev</code>. Ostatní atributy jsou už napsané správně.",
    "Ve <code>vyrob</code> nejdřív otestuj <code>if self.material &lt; spotreba:</code> a v tom případě vrať <code>False</code>. Jinak proveď <code>self.material -= spotreba</code> a <code>self.vyrobeno.append(predmet)</code> a vrať <code>True</code>.",
    "Ve <code>stav</code> vrať f-string: <code>return f\"{self.nazev}: materiál {self.material}, vyrobeno {len(self.vyrobeno)}\"</code>. Záložní fabrikátor vyrobíš stejně jako <code>hlavni</code>, jen s jinými argumenty.",
    `Řešení:<pre><code>class Fabrikator:
    def __init__(self, nazev, material):
        self.nazev = nazev
        self.material = material
        self.vyrobeno = []

    def vyrob(self, predmet, spotreba):
        if self.material &lt; spotreba:
            return False
        self.material -= spotreba
        self.vyrobeno.append(predmet)
        return True

    def stav(self):
        return f"{self.nazev}: materiál {self.material}, vyrobeno {len(self.vyrobeno)}"

…
zaloha = Fabrikator("Techné-2", 50)
zaloha.vyrob("anténa", 10)</code></pre>`
  ],

  check: String.raw`
expect(is_class("Fabrikator"), "Třída Fabrikator neexistuje.", 1)
F = get("Fabrikator")

c = call(F, "Test", 50)
expect(c.error is None, "Vyrobení Fabrikator(\"Test\", 50) spadlo: " + str(c.error and c.error["message"]), 1)
f = c.value
expect(getattr(f, "nazev", None) == "Test", "Konstruktor si nepamatuje název. Ulož ho do self.nazev.", 1)
expect(f.material == 50 and f.vyrobeno == [], "Konstruktor má nastavit material a prázdný seznam vyrobeno.", 1)

# Úkol 2 – vyrob
c = call(f.vyrob, "a", 20)
expect(c.value is True, "vyrob(\"a\", 20) při 50 jednotkách materiálu má vrátit True, ale vrací " + repr(c.value) + ".", 2)
expect(f.material == 30 and f.vyrobeno == ["a"], "Po vyrob(\"a\", 20) má být materiál 30 a vyrobeno ['a'], ale je " + repr(f.material) + " a " + repr(f.vyrobeno) + ".", 2)
c = call(f.vyrob, "b", 31)
expect(c.value is False, "vyrob(\"b\", 31) při 30 jednotkách materiálu má vrátit False.", 2)
expect(f.material == 30 and f.vyrobeno == ["a"], "Když materiál nestačí, nesmí se nic změnit.", 2)
c = call(f.vyrob, "c", 30)
expect(c.value is True and f.material == 0 and f.vyrobeno == ["a", "c"],
       "vyrob(\"c\", 30) při přesně 30 jednotkách materiálu se má povést (materiálu je dost).", 2)

# Úkol 3 – stav
c = call(f.stav)
expect(c.value == "Test: materiál 0, vyrobeno 2", "stav() má vrátit „Test: materiál 0, vyrobeno 2“, ale vrací " + repr(c.value) + ".", 3)

# nezávislost instancí
g = F("Druhý", 10)
expect(g.vyrobeno == [] and g.vyrobeno is not f.vyrobeno, "Každý fabrikátor musí mít svůj vlastní seznam vyrobeno.", 3)

# Úkol 4 – záloha
z = get("zaloha")
expect(isinstance(z, F), "Vyrob záložní fabrikátor: zaloha = Fabrikator(\"Techné-2\", 50)", 4)
expect(z.nazev == "Techné-2" and z.material == 40 and z.vyrobeno == ["anténa"],
       "Záloha Techné-2 má po výrobě antény (spotřeba 10) mít materiál 40 a vyrobeno ['anténa'].", 4)
h = get("hlavni")
expect(h.vyrobeno == ["ventil", "tryska"] and h.material == 30, "Hlavní fabrikátor má mít vyrobeno ['ventil', 'tryska'] a materiál 30.", 4)
expect(lines == ["Techné-1: materiál 30, vyrobeno 2", "['ventil', 'tryska']", "Techné-2: materiál 40, vyrobeno 1", "['anténa']"],
       "Hlášení na konci neodpovídá očekávanému výstupu.", 4)
`,

  successText: `<p>Trysky fabrikátoru se rozžhaví a vyjede ventil a tryska. Na čerpadlo materiál nestačil, ale stroj to bezpečně odmítl.
Záložní Techné-2 mezitím vytiskla anténu.</p>
<p>Umíš napsat konstruktor <code>__init__</code>, ukládat data do objektu přes <code>self</code> a psát metody, které mění stav objektu a vracejí výsledek.</p>`
});
