/* =========================================================
   ÚROVEŇ 3 — AISTHÉSIS · senzory
   Učivo: datové typy int, float, str, bool; type(); převody int(), float()
   ========================================================= */
HEKATE.registerLevel({
  id: 3,
  system: "aisthesis",
  file: "aisthesis.py",
  title: "Smysly lodi",
  concepts: ["int", "float", "str", "bool", "type()", "int()", "float()"],

  damage: `
<div class="alert"><b>⚠ ZÁVADA 03 · AISTHÉSIS</b><br>
Stav: senzory hlásí nesmysly · Příčina: data ve špatném formátu · Priorita: vysoká</div>
<p>Kapitáne, senzory trupu tvrdí, že součet teplot je <b>1725 °C</b> a radiace je <b>„0.350.35“</b>.
Loď by přitom při 1725 °C dávno neexistovala.</p>
<p>Senzory <strong>Aisthésis</strong> posílají naměřené hodnoty jako <b>text</b>, ne jako čísla.
Palubní počítač pak místo sčítání čísel jen lepí texty k sobě. Hodnoty je potřeba převést na správný <b>datový typ</b>.</p>
<div class="myth"><i>Aisthésis</i> znamená řecky vnímání smysly. Hekaté se říkalo i <i>Fósforos</i>, nositelka světla:
vidí, co jiní ve tmě nevidí.</div>`,

  theory: `
<h3>Datové typy</h3>
<p>Každá hodnota v Pythonu má svůj <b>typ</b>. Typ určuje, co s hodnotou jde dělat.</p>
<pre><code>17          # int   – celé číslo
0.35        # float – desetinné číslo (s TEČKOU, ne čárkou!)
"17"        # str   – řetězec (text), i když obsahuje číslice
True, False # bool  – logická hodnota (pravda / nepravda)</code></pre>
<p>Typ hodnoty zjistíš funkcí <code>type()</code>:</p>
<pre><code>print(type(17))     # &lt;class 'int'&gt;
print(type("17"))   # &lt;class 'str'&gt;</code></pre>

<h3>Proč na typu záleží</h3>
<pre><code>print(17 + 25)       # 42      – čísla se sečtou
print("17" + "25")   # 1725    – texty se spojí za sebe
print("ab" * 3)      # ababab  – text se zopakuje
print("17" + 25)     # TypeError – text a číslo sečíst nejde</code></pre>

<h3>Převody mezi typy</h3>
<pre><code>int("17")      # 17     text → celé číslo
float("0.35")  # 0.35   text → desetinné číslo
str(42)        # "42"   číslo → text
int(3.9)       # 3      desetinná část se useknutím ztratí</code></pre>
<p>Převod můžeš uložit zpět do téže proměnné: <code>a = int(a)</code>.</p>

<h3>Logické hodnoty</h3>
<p><code>True</code> a <code>False</code> se píšou <b>bez uvozovek</b> a s velkým počátečním písmenem.
<code>"True"</code> v uvozovkách je obyčejný text.</p>
<div class="note">Pozor na past: <code>int("0.35")</code> skončí chybou <code>ValueError</code>. Text s desetinnou tečkou převeď funkcí <code>float()</code>.</div>`,

  task: [
    "Data ze senzorů neměň. Převeď <code>senzor_a</code> a <code>senzor_b</code> funkcí <code>int()</code> tak, aby <code>soucet</code> byl <code>42</code>.",
    "Převeď <code>radiace</code> funkcí <code>float()</code>, aby <code>dvojnasobek</code> byl <code>0.7</code>.",
    "Nastav <code>stit_aktivni</code> na logickou hodnotu <code>True</code> (typ <code>bool</code>), ne na text.",
    "Klikni na <b>⚒ Opravit systém</b>."
  ],
  expected: "Součet teplot: 42\nDvojnásobná radiace: 0.7\nTyp štítu: <class 'bool'>",

  starterCode:
`# ══════ MODUL AISTHÉSIS · senzory ══════
# Senzory posílají naměřené hodnoty jako TEXT (řetězce).
# Tyto čtyři řádky jsou data ze senzorů – NEMĚŇ je.
senzor_a = "17"        # teplota trupu vlevo (°C)
senzor_b = "25"        # teplota trupu vpravo (°C)
radiace = "0.35"       # úroveň radiace
stit_aktivni = "ano"   # stav štítu

# Úkol 1 – teploty sečti jako ČÍSLA (má vyjít 42)
soucet = senzor_a + senzor_b
print("Součet teplot:", soucet)

# Úkol 2 – radiaci vynásob dvěma jako desetinné číslo (má vyjít 0.7)
dvojnasobek = radiace * 2
print("Dvojnásobná radiace:", dvojnasobek)

# Úkol 3 – stav štítu musí být logická hodnota, ne text
print("Typ štítu:", type(stit_aktivni))
`,

  hints: [
    "Spusť program a podívej se na výsledky: <code>\"17\" + \"25\"</code> dá <code>1725</code>, protože se spojí dva texty. Text na číslo převede <code>int(...)</code>.",
    "Převod můžeš dát přímo do výpočtu: <code>soucet = int(senzor_a) + int(senzor_b)</code>. U radiace je desetinná tečka, takže potřebuješ <code>float(radiace)</code>.",
    "Logická hodnota se píše bez uvozovek: <code>True</code>. Nový řádek <code>stit_aktivni = True</code> dej pod data ze senzorů a nad poslední <code>print</code>.",
    `Řešení:<pre><code>soucet = int(senzor_a) + int(senzor_b)
print("Součet teplot:", soucet)

dvojnasobek = float(radiace) * 2
print("Dvojnásobná radiace:", dvojnasobek)

stit_aktivni = True
print("Typ štítu:", type(stit_aktivni))</code></pre>`
  ],

  check: String.raw`
puvodni = ['senzor_a = "17"', 'senzor_b = "25"', 'radiace = "0.35"']
expect(all(p in code for p in puvodni),
       "Data ze senzorů (senzor_a, senzor_b, radiace) neměň – převeď je až ve výpočtu pomocí int() a float().", 1)

s = get("soucet")
expect(isinstance(s, int) and s == 42,
       "Součet teplot má být číslo 42, ale je " + repr(s) + ". Převeď oba senzory funkcí int().", 1)
expect("int(" in code, "Použij převod int().", 1)

d = get("dvojnasobek")
expect(isinstance(d, float) and abs(d - 0.7) < 1e-9,
       "Dvojnásobek radiace má být desetinné číslo 0.7, ale je " + repr(d) + ". Převeď radiaci funkcí float().", 2)

expect(get("stit_aktivni") is True,
       "stit_aktivni má být logická hodnota True (bez uvozovek), ale je " + repr(get("stit_aktivni")) + ".", 3)
expect("Typ štítu: <class 'bool'>" in lines, "Výpis typu štítu se nezměnil na bool.", 3)
`,

  successText: `<p>Senzory hlásí rozumné hodnoty: trup má v součtu 42 °C, radiace je v normě a štít je aktivní.</p>
<p>Víš, že <code>"17"</code> a <code>17</code> jsou pro Python dvě různé věci, a umíš hodnoty převádět mezi typy.</p>`
});
