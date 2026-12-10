/* =========================================================
   ÚROVEŇ 14 — ERGATÉS · opravný dron
   Učivo: třída, objekt (instance), atributy objektu, metoda, self
   ========================================================= */
HEKATE.registerLevel({
  id: 14,
  system: "ergates",
  file: "ergates.py",
  title: "Plán a stroj",
  concepts: ["class", "objekt", "instance", "atribut", "metoda", "self"],

  damage: `
<div class="alert"><b>⚠ ZÁVADA 14 · ERGATÉS</b><br>
Stav: opravné drony nevyrobeny · Příčina: poškozená výrobní linka · Priorita: vysoká</div>
<p>Kapitáne, zbývající opravy už nezvládneš sám. V hangáru <strong>Ergatés</strong> je uložený <b>plán</b>
opravného dronu, ale výrobní linka podle něj žádný skutečný dron nevyrobila. Místo dronu „Alfa“ přepisuje
samotný plán. Druhý dron chybí úplně a hlášení dronů vypisuje jen nesrozumitelné
<code>&lt;function …&gt;</code>.</p>
<p>Odteď se pouštíš do <b>objektově orientovaného programování</b>. Opravené systémy lodi budou objekty.</p>
<div class="myth"><i>Ergatés</i> znamená řecky dělník. Bůh kovářství Héfaistos si podle mýtů vyrobil zlaté
pomocnice, které uměly chodit, mluvit i pracovat. Byly to první „roboti“ v příbězích lidstva.</div>`,

  theory: `
<h3>Třída a objekt</h3>
<p><b>Třída</b> (<code>class</code>) je <b>plán</b>: popisuje, jaké vlastnosti a schopnosti budou mít věci daného druhu.
<b>Objekt</b> (také <b>instance</b>) je konkrétní věc vyrobená podle plánu. Podle jednoho plánu můžeš vyrobit libovolně mnoho objektů.</p>
<pre><code>class Raketa:          # plán (název třídy s velkým písmenem)
    pass               # zatím prázdný

r1 = Raketa()          # vyrobení objektu – ZÁVORKY!
r2 = Raketa()          # další, samostatný objekt</code></pre>
<div class="note"><code>r = Raketa</code> bez závorek nic nevyrobí, jen dá plánu druhé jméno.
Objekt vznikne teprve <b>zavoláním</b> třídy: <code>Raketa()</code>.</div>

<h3>Atributy – vlastnosti objektu</h3>
<p>Objekt si může pamatovat vlastní hodnoty. Zapisují se přes tečku:</p>
<pre><code>r1.nazev = "Ikaros"
r1.palivo = 70
r2.nazev = "Daidalos"
print(r1.nazev, r2.nazev)   # Ikaros Daidalos – každý objekt má svoje</code></pre>

<h3>Metody – schopnosti objektu</h3>
<p>Metoda je funkce napsaná <b>uvnitř třídy</b>. Její první parametr je vždy <code>self</code>, tedy objekt, se kterým metoda právě pracuje:</p>
<pre><code>class Raketa:
    def hlaseni(self):
        return f"Raketa {self.nazev}, palivo {self.palivo} %"

r1 = Raketa()
r1.nazev = "Ikaros"
r1.palivo = 70
print(r1.hlaseni())         # Raketa Ikaros, palivo 70 %</code></pre>
<p>Při volání <code>r1.hlaseni()</code> se za <code>self</code> automaticky dosadí <code>r1</code>. Proto do závorek nic nepíšeš.</p>
<div class="note">Metodu musíš <b>zavolat se závorkami</b>. <code>r1.hlaseni</code> bez závorek jen ukáže, že metoda existuje (<code>&lt;bound method …&gt;</code>).</div>`,

  task: [
    "Oprav výrobu dronu <code>alfa</code>: musí to být <b>objekt</b> vyrobený podle třídy <code>Dron</code>, ne samotná třída.",
    "Vyrob druhý dron do proměnné <code>beta</code> se jménem <code>\"Beta\"</code> a baterií <code>15</code>.",
    "Vypiš hlášení obou dronů: <b>zavolej</b> metodu <code>hlaseni()</code> (oprav řádek pro alfu a přidej řádek pro betu).",
    "Do třídy <code>Dron</code> přidej metodu <code>je_vybity(self)</code>, která vrátí <code>True</code>, když je baterie dronu pod 20 %, jinak <code>False</code>.",
    "Klikni na <b>⚒ Opravit systém</b>."
  ],
  expected: "Dron Alfa: baterie 80 %\nDron Beta: baterie 15 %\nAlfa vybitý: False\nBeta vybitý: True",

  starterCode:
`# ══════ MODUL ERGATÉS · opravné drony ══════
# TŘÍDA = plán dronu. Podle něj se vyrábějí konkrétní drony = OBJEKTY.
class Dron:
    def hlaseni(self):
        return f"Dron {self.jmeno}: baterie {self.baterie} %"

    # Úkol 4 – metoda je_vybity(self): True, když je baterie pod 20 %


# Úkol 1 – vyrob dron Alfa podle plánu
alfa = Dron
alfa.jmeno = "Alfa"
alfa.baterie = 80

# Úkol 2 – vyrob dron Beta (baterie 15) do proměnné beta


# Úkol 3 – hlášení obou dronů
print(alfa.hlaseni)

# ── kontrola baterií (tuto část neměň) ──
print("Alfa vybitý:", alfa.je_vybity())
print("Beta vybitý:", beta.je_vybity())
`,

  hints: [
    "Spusť program a podívej se na výstup. <code>alfa = Dron</code> nic nevyrobí, jen dá plánu další jméno. Objekt vznikne voláním se závorkami: <code>alfa = Dron()</code>. Stejně tak metodu musíš zavolat: <code>alfa.hlaseni()</code>.",
    "Beta se vyrábí stejně jako alfa: <code>beta = Dron()</code> a pod tím nastav <code>beta.jmeno</code> a <code>beta.baterie</code>.",
    "Metoda se píše dovnitř třídy, odsazená stejně jako <code>hlaseni</code>: <code>def je_vybity(self):</code> a odsazené <code>return self.baterie &lt; 20</code>.",
    `Řešení:<pre><code>class Dron:
    def hlaseni(self):
        return f"Dron {self.jmeno}: baterie {self.baterie} %"

    def je_vybity(self):
        return self.baterie &lt; 20

alfa = Dron()
alfa.jmeno = "Alfa"
alfa.baterie = 80

beta = Dron()
beta.jmeno = "Beta"
beta.baterie = 15

print(alfa.hlaseni())
print(beta.hlaseni())</code></pre>`
  ],

  check: String.raw`
expect(is_class("Dron"), "Třída Dron neexistuje.", 1)
Dron = get("Dron")
alfa = get("alfa")
expect(alfa is not Dron, "Proměnná alfa je pořád samotná třída (plán). Vyrob objekt: alfa = Dron()", 1)
expect(isinstance(alfa, Dron), "alfa má být objekt třídy Dron.", 1)
expect(get("beta") is not alfa, "beta = alfa nevyrobí nový dron, jen dá alfě druhé jméno. Vyrob betu: beta = Dron()", 2)
expect(getattr(alfa, "jmeno", None) == "Alfa" and getattr(alfa, "baterie", None) == 80,
       "Dron alfa má mít jmeno „Alfa“ a baterii 80.", 1)
expect("jmeno" not in vars(Dron), "Jméno se zapsalo přímo do plánu (třídy) místo do objektu. Vyrábíš alfu se závorkami?", 1)

beta = get("beta")
expect(isinstance(beta, Dron), "Proměnná beta má být objekt třídy Dron: beta = Dron()", 2)
expect(beta is not alfa, "beta musí být nový, samostatný objekt, ne další jméno pro alfu.", 2)
expect(getattr(beta, "jmeno", None) == "Beta" and getattr(beta, "baterie", None) == 15,
       "Dron beta má mít jmeno „Beta“ a baterii 15.", 2)

expect(not any("<bound method" in l or "<function" in l for l in lines),
       "Ve výpisu je „<bound method …>“. Metodu musíš zavolat se závorkami: alfa.hlaseni()", 3)
expect("Dron Alfa: baterie 80 %" in lines and "Dron Beta: baterie 15 %" in lines,
       "Vypiš hlášení obou dronů: print(alfa.hlaseni()) a print(beta.hlaseni())", 3)

expect(callable(getattr(Dron, "je_vybity", None)), "Třída Dron nemá metodu je_vybity.", 4)
for b, ocek in [(80, False), (20, False), (19, True), (0, True)]:
    d = Dron()
    d.jmeno = "Test"
    d.baterie = b
    c = call(d.je_vybity)
    expect(c.error is None, "je_vybity() spadla: " + str(c.error and c.error["message"]) + ". Používáš self.baterie?", 4)
    expect(c.value is ocek, "Dron s baterií " + str(b) + " %: je_vybity() má vrátit " + str(ocek) + ", ale vrací " + repr(c.value) + ".", 4)
expect(lines[-2:] == ["Alfa vybitý: False", "Beta vybitý: True"], "Kontrola baterií na konci neodpovídá.", 4)
`,

  successText: `<p>Výrobní linka se rozbzučí a z hangáru vylétnou dva drony, Alfa a Beta. Beta hned hlásí slabou baterii a sama zamíří k nabíječce.</p>
<p>Rozumíš rozdílu mezi <b>třídou</b> (plánem) a <b>objektem</b> (konkrétní věcí). Umíš objekty vyrábět, dávat jim atributy a volat jejich metody přes <code>self</code>.</p>`
});
