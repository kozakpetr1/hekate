/* =========================================================
   ÚROVEŇ 7 — KLEIS · bezpečnostní zámky
   Učivo: logické operátory and, or, not; složené podmínky
   ========================================================= */
HEKATE.registerLevel({
  id: 7,
  system: "kleis",
  file: "kleis.py",
  title: "Klíč Hekaté",
  concepts: ["and", "or", "not", "složené podmínky", "bool"],

  damage: `
<div class="alert"><b>⚠ ZÁVADA 07 · KLEIS</b><br>
Stav: zámky reagují chybně · Příčina: poškozené logické obvody · Priorita: kritická</div>
<p>Kapitáne, tohle je nebezpečné. Bezpečnostní systém <strong>Kleis</strong> by teď otevřel vnější dveře
přechodové komory, i když jsou vnitřní dveře do lodi otevřené. Celá atmosféra by unikla do vesmíru.</p>
<p>Alarm ovzduší se přitom nespustí, i když je v kabině 45 °C. A do kryokomor tě systém nepustí,
přestože žádná karanténa neplatí. Logické obvody zámků jsou přehozené.</p>
<div class="myth">Hekaté nesla přízvisko <i>Kleidúchos</i>, nositelka klíčů. Strážila brány mezi světy:
mezi dnem a nocí, světem živých a podsvětím. Řecky se klíč řekne <i>kleis</i>.</div>`,

  theory: `
<h3>Logické operátory</h3>
<p>Spojují více podmínek do jedné:</p>
<pre><code>a and b    # True, jen když platí OBĚ podmínky
a or b     # True, když platí ASPOŇ JEDNA podmínka
not a      # obrátí hodnotu: not True → False</code></pre>

<h3>Pravdivostní tabulka</h3>
<pre><code>  a      b     | a and b | a or b
 True   True   |  True   |  True
 True   False  |  False  |  True
 False  True   |  False  |  True
 False  False  |  False  |  False</code></pre>

<h3>Příklady</h3>
<pre><code>vek = 15
ma_listek = True
if vek &gt;= 12 and ma_listek:
    print("Můžeš do kina")

if teplota &lt; 0 or snezi:
    print("Vezmi si bundu")

prsi = False
if not prsi:
    print("Deštník nepotřebuješ")</code></pre>

<h3>Logické proměnné v podmínce</h3>
<p>Proměnná typu <code>bool</code> už sama je podmínka. Nemusíš psát <code>== True</code>:</p>
<pre><code>if skafandr:           # totéž co: if skafandr == True:
if not karantena:      # totéž co: if karantena == False:</code></pre>

<h3>Více podmínek najednou</h3>
<p><code>and</code> i <code>or</code> lze řetězit: <code>a and b and c</code> platí, jen když platí všechny tři.
Když kombinuješ <code>and</code> s <code>or</code>, použij pro přehlednost závorky: <code>(a or b) and c</code>.</p>`,

  task: [
    "Vnější dveře se smí otevřít, jen když platí <b>všechny tři</b> podmínky: tlak v komoře je 0, kapitán má skafandr a vnitřní dveře jsou zavřené.",
    "Alarm se musí spustit, když je kyslíku méně než 19 % <b>nebo</b> teplota vyšší než 40 °C (stačí jedno z toho).",
    "Do kryokomor smíš, jen když <b>neplatí</b> karanténa. Použij operátor <code>not</code>.",
    "Klikni na <b>⚒ Opravit systém</b>. Diagnostika vyzkouší všechny kombinace."
  ],
  expected: "Vnější dveře: ZAMČENO\nALARM: nebezpečné ovzduší!\nKryokomory: přístup povolen",

  starterCode:
`# ══════ MODUL KLEIS · bezpečnostní zámky ══════
# Hodnoty ze senzorů:
tlak_v_komore = 0          # kPa v přechodové komoře
skafandr = True            # má kapitán na sobě skafandr?
vnitrni_zavrene = False    # jsou vnitřní dveře do lodi zavřené?
kyslik = 21                # % kyslíku v kabině
teplota = 45               # °C v kabině
karantena = False          # platí karanténa kryokomor?

# Úkol 1 – vnější dveře (musí platit VŠECHNY tři podmínky)
if tlak_v_komore == 0 or skafandr:
    print("Vnější dveře: OTEVŘENO")
else:
    print("Vnější dveře: ZAMČENO")

# Úkol 2 – alarm ovzduší (stačí JEDNA z podmínek)
if kyslik < 19 and teplota > 40:
    print("ALARM: nebezpečné ovzduší!")
else:
    print("Ovzduší v pořádku")

# Úkol 3 – vstup do kryokomor (jen když NEPLATÍ karanténa)
if karantena:
    print("Kryokomory: přístup povolen")
else:
    print("Kryokomory: přístup zamítnut")
`,

  hints: [
    "„Všechny podmínky musí platit“ znamená <code>and</code>. „Stačí jedna z nich“ znamená <code>or</code>. V zámku dveří je teď <code>or</code> a navíc chybí třetí podmínka <code>vnitrni_zavrene</code>.",
    "Podmínky spojíš za sebou: <code>if a == 0 and b and c:</code>. U alarmu stačí vyměnit <code>and</code> za <code>or</code>.",
    "<code>if karantena:</code> pustí dovnitř právě <i>při</i> karanténě. Přidej <code>not</code>: <code>if not karantena:</code>.",
    `Řešení:<pre><code>if tlak_v_komore == 0 and skafandr and vnitrni_zavrene:
    print("Vnější dveře: OTEVŘENO")
else:
    print("Vnější dveře: ZAMČENO")

if kyslik &lt; 19 or teplota &gt; 40:
    print("ALARM: nebezpečné ovzduší!")
else:
    print("Ovzduší v pořádku")

if not karantena:
    print("Kryokomory: přístup povolen")
else:
    print("Kryokomory: přístup zamítnut")</code></pre>`
  ],

  check: String.raw`
def stav(r, moznosti):
    z = [l for l in r.lines if l in moznosti]
    return z[0] if len(z) == 1 else None

ano_ne = lambda b: "ano" if b else "ne"

# Úkol 1 – dveře: všech 8 kombinací
DVERE = ["Vnější dveře: OTEVŘENO", "Vnější dveře: ZAMČENO"]
for tlak in (0, 7):
    for sk in (True, False):
        for vz in (True, False):
            r = rerun({"tlak_v_komore": tlak, "skafandr": sk, "vnitrni_zavrene": vz})
            expect(r.error is None, "Program spadl: " + str(r.error and r.error["message"]), 1)
            ok = tlak == 0 and sk and vz
            ocek = DVERE[0] if ok else DVERE[1]
            z = stav(r, DVERE)
            expect(z == ocek,
                   "Tlak " + str(tlak) + " kPa, skafandr: " + ano_ne(sk) + ", vnitřní dveře zavřené: " + ano_ne(vz) +
                   " → má být „" + ocek + "“, ale je „" + str(z) + "“.", 1)

# Úkol 2 – alarm
ALARM = ["ALARM: nebezpečné ovzduší!", "Ovzduší v pořádku"]
for k, t in [(21, 45), (18, 20), (18, 45), (21, 20), (19, 40)]:
    r = rerun({"kyslik": k, "teplota": t})
    ocek = ALARM[0] if (k < 19 or t > 40) else ALARM[1]
    z = stav(r, ALARM)
    expect(z == ocek, "Kyslík " + str(k) + " %, teplota " + str(t) + " °C → má být „" + ocek + "“, ale je „" + str(z) + "“.", 2)

# Úkol 3 – karanténa
KRYO = ["Kryokomory: přístup povolen", "Kryokomory: přístup zamítnut"]
for kar in (False, True):
    r = rerun({"karantena": kar})
    ocek = KRYO[1] if kar else KRYO[0]
    z = stav(r, KRYO)
    expect(z == ocek, "Karanténa: " + ano_ne(kar) + " → má být „" + ocek + "“, ale je „" + str(z) + "“.", 3)
expect(re.search(r"\bnot\s+karantena\b", code), "Pro kryokomory použij operátor not: if not karantena:", 3)
`,

  successText: `<p>Zámky cvaknou. Vnější dveře zůstanou zamčené, dokud nejsou splněné všechny bezpečnostní podmínky.
Alarm hlídá ovzduší a kryokomory jsou zase přístupné.</p>
<p>Ovládáš logické operátory <code>and</code>, <code>or</code> a <code>not</code> a umíš z nich skládat bezpečné podmínky.</p>`
});
