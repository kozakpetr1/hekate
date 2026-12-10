/* =========================================================
   ÚROVEŇ 4 — METRON · rozvod energie
   Učivo: + - * /, celočíselné dělení //, zbytek %, mocnina **, priorita, závorky
   ========================================================= */
HEKATE.registerLevel({
  id: 4,
  system: "metron",
  file: "metron.py",
  title: "Míra všech věcí",
  concepts: ["+ - * /", "//", "%", "**", "priorita operátorů", "závorky"],

  damage: `
<div class="alert"><b>⚠ ZÁVADA 04 · METRON</b><br>
Stav: chybné rozdělení energie · Příčina: poškozené výpočty · Priorita: vysoká</div>
<p>Kapitáne, reaktor dodává energii, ale rozvodný uzel <strong>Metron</strong> ji dělí špatně.
Ostatním systémům posílá víc energie, než ve skutečnosti zbývá. Kryokomory dostávají
desetinné zlomky kilowattů, se kterými neumí pracovat, a baterie zůstává prázdná.</p>
<p>V kryokomorách spí semena, zárodky a buňky. Bez stabilního napájení se začnou probouzet.</p>
<div class="myth"><i>Metron</i> znamená řecky míra. Na chrámu v Delfách stálo heslo <i>„Nic přes míru“</i>.</div>`,

  theory: `
<h3>Aritmetické operátory</h3>
<pre><code>7 + 2    # 9    sčítání
7 - 2    # 5    odčítání
7 * 2    # 14   násobení
7 / 2    # 3.5  dělení – výsledek je VŽDY float
7 // 2   # 3    celočíselné dělení (kolikrát se 2 celá vejde do 7)
7 % 2    # 1    zbytek po celočíselném dělení (modulo)
7 ** 2   # 49   mocnina (7 na druhou)</code></pre>

<h3>Celočíselné dělení a zbytek</h3>
<p>Máš 17 bonbonů a 5 kamarádů. Každý dostane <code>17 // 5</code> = 3 bonbony a <code>17 % 5</code> = 2 bonbony zbudou.</p>

<h3>Priorita operátorů</h3>
<p>Platí stejná pravidla jako v matematice:</p>
<ol>
  <li><code>**</code> mocnina,</li>
  <li><code>*  /  //  %</code> násobení a dělení,</li>
  <li><code>+  -</code> sčítání a odčítání (zleva doprava).</li>
</ol>
<pre><code>print(10 - 3 + 2)     # 9   (10 - 3) + 2
print(10 - (3 + 2))   # 5   závorky se počítají první
print(2 + 3 * 4)      # 14
print((2 + 3) * 4)    # 20</code></pre>
<div class="note">Pozor: <code>2 * 10</code> je 20, ale <code>2 ** 10</code> je 1024. Jedna hvězdička násobí, dvě umocňují.</div>`,

  task: [
    "Oprav výpočet <code>zbytek</code>: od výkonu reaktoru se musí odečíst <b>obě</b> spotřeby. Má vyjít <code>600</code>. Použij závorky.",
    "Rozděl <code>zbytek</code> mezi 7 kryokomor: <code>na_komoru</code> = celé kW na komoru (<code>//</code>), <code>do_baterie</code> = co zbude (<code>%</code>).",
    "Kapacita baterie je 2 na desátou. Oprav výpočet <code>kapacita</code> (má vyjít <code>1024</code>).",
    "Klikni na <b>⚒ Opravit systém</b>."
  ],
  expected: "Zbývá: 600 kW\nNa komoru: 85 kW\nDo baterie: 5 kW\nKapacita baterie: 1024",

  starterCode:
`# ══════ MODUL METRON · rozvod energie ══════
vykon_reaktoru = 1250      # kW
spotreba_motoru = 400      # kW
spotreba_podpory = 250     # kW
pocet_komor = 7

# Úkol 1 – kolik energie zbývá po odečtení OBOU spotřeb?
zbytek = vykon_reaktoru - spotreba_motoru + spotreba_podpory
print("Zbývá:", zbytek, "kW")

# Úkol 2 – každá komora dostane jen CELÉ kW,
#          to, co při dělení zbude, jde do baterie
na_komoru = zbytek / pocet_komor
do_baterie = 0
print("Na komoru:", na_komoru, "kW")
print("Do baterie:", do_baterie, "kW")

# Úkol 3 – kapacita baterie je 2 na desátou
kapacita = 2 * 10
print("Kapacita baterie:", kapacita)
`,

  hints: [
    "Python počítá <code>1250 - 400 + 250</code> zleva doprava, takže spotřebu podpory <b>přičte</b>. Spotřeby nejdřív sečti v závorce a pak je odečti najednou.",
    "Obyčejné dělení <code>/</code> vrací desetinné číslo (85.71…). Celé díly dává <code>//</code> a zbytek po dělení dává <code>%</code>, např. <code>zbytek % pocet_komor</code>.",
    "Mocnina se zapisuje dvěma hvězdičkami: <code>2 ** 10</code>.",
    `Řešení:<pre><code>zbytek = vykon_reaktoru - (spotreba_motoru + spotreba_podpory)
na_komoru = zbytek // pocet_komor
do_baterie = zbytek % pocet_komor
kapacita = 2 ** 10</code></pre>`
  ],

  check: String.raw`
r = code_of("zbytek")
expect(get("zbytek") == 600, "Zbytek energie má být 600 kW, ale je " + repr(get("zbytek")) + ".", 1)
expect("vykon_reaktoru" in r and "spotreba_" in r,
       "Zbytek spočítej z proměnných (vykon_reaktoru, spotreba_motoru, spotreba_podpory), nepiš rovnou 600.", 1)

n = get("na_komoru")
expect(isinstance(n, int) and n == 85,
       "Každá komora má dostat 85 celých kW, ale dostává " + repr(n) + ". Použij celočíselné dělení //.", 2)
expect("//" in code_of("na_komoru"), "Pro na_komoru použij celočíselné dělení //.", 2)
expect(get("do_baterie") == 5 and "%" in code_of("do_baterie"),
       "Do baterie má jít zbytek po dělení (5 kW). Použij operátor %.", 2)

expect(get("kapacita") == 1024 and "**" in code_of("kapacita"),
       "Kapacita má být 2 na desátou = 1024. Mocnina se píše **.", 3)
`,

  successText: `<p>Energie proudí tam, kam má: 85 kW do každé kryokomory a 5 kW do baterie. Metron drží rovnováhu.</p>
<p>Znáš všechny aritmetické operátory včetně <code>//</code>, <code>%</code> a <code>**</code> a víš, kdy použít závorky.</p>`
});
