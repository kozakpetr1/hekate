/* =========================================================
   ÚROVEŇ 10 — HYDÓR · chladicí okruh
   Učivo: cyklus while, podmínka cyklu, nekonečný cyklus, break
   ========================================================= */
HEKATE.registerLevel({
  id: 10,
  system: "hydor",
  file: "hydor.py",
  title: "Vody Styxu",
  concepts: ["while", "podmínka cyklu", "nekonečný cyklus", "break"],

  damage: `
<div class="alert"><b>⚠ ZÁVADA 10 · HYDÓR</b><br>
Stav: přetlak v chladicím okruhu · Příčina: zaseknuté čerpadlo · Priorita: kritická</div>
<p>Kapitáne, panely dobíjejí, ale reaktor se přehřívá a tlak v chladicím okruhu <strong>Hydór</strong> stoupl na 180 kPa.
Čerpadlo má běžet, <b>dokud</b> tlak neklesne na 100 kPa nebo níž. Jeho program se ale zacyklí:
čerpadlo běží donekonečna a tlak se nemění.</p>
<p>Čerpadlo navíc nehlídá vlastní energii. Kdyby baterie došla uprostřed cyklu, mohlo by se poškodit.</p>
<div class="myth">Styx byla podsvětní řeka a i bohové přísahali při jejích vodách. Hekaté jako strážkyně bran
podsvětí znala cesty podél jejích břehů. <i>Hydór</i> znamená řecky voda.</div>`,

  theory: `
<h3>Cyklus while</h3>
<p><code>while</code> opakuje blok, <b>dokud platí podmínka</b>. Hodí se, když předem nevíš, kolikrát se má cyklus provést:</p>
<pre><code>palivo = 10
while palivo &gt; 0:
    print("Letím, palivo:", palivo)
    palivo -= 3
print("Došlo palivo")</code></pre>
<p>Před každým opakováním se podmínka znovu vyhodnotí. Když přestane platit, program pokračuje za cyklem.</p>

<h3>Nekonečný cyklus</h3>
<p>Když se uvnitř cyklu nemění nic, na čem podmínka závisí, podmínka platí pořád a cyklus nikdy neskončí:</p>
<pre><code>x = 5
while x &gt; 0:
    print(x)     # x se nemění → nekonečný cyklus!</code></pre>
<p>Palubní počítač takový program po chvíli zastaví a ohlásí to. Na běžném počítači by program „zamrzl“.</p>

<h3>break – okamžité ukončení cyklu</h3>
<pre><code>while True:                 # záměrně nekonečný cyklus
    prikaz = dalsi_prikaz()
    if prikaz == "stop":
        break               # vyskočí z cyklu ven
    proved(prikaz)</code></pre>
<p><code>break</code> funguje v <code>while</code> i ve <code>for</code>. Příbuzný příkaz <code>continue</code> přeskočí zbytek
aktuálního kroku a pokračuje dalším opakováním.</p>

<h3>for, nebo while?</h3>
<ul>
  <li><code>for</code> – když víš, <b>co</b> procházíš (seznam, rozsah čísel).</li>
  <li><code>while</code> – když opakuješ, <b>dokud</b> něco platí.</li>
</ul>`,

  task: [
    "Oprav nekonečný cyklus: v každém cyklu čerpadla sniž <code>tlak</code> o 12 a <code>energie</code> o 8.",
    "Po každém cyklu vypiš <b>už snížené</b> hodnoty, např. <code>Cyklus 1: tlak 168 kPa, energie 42</code>.",
    "Pokud na začátku cyklu zbývá méně než 8 jednotek energie, vypiš <code>Nedostatek energie – čerpadlo zastaveno</code> a ukonči cyklus příkazem <code>break</code>.",
    "Klikni na <b>⚒ Opravit systém</b>. Diagnostika vyzkouší i jiné výchozí hodnoty."
  ],
  expected: "Cyklus 1: tlak 168 kPa, energie 42\nCyklus 2: tlak 156 kPa, energie 34\n…\nCyklus 6: tlak 108 kPa, energie 2\nNedostatek energie – čerpadlo zastaveno\nHotovo po 6 cyklech, tlak 108 kPa",

  starterCode:
`# ══════ MODUL HYDÓR · chladicí okruh ══════
tlak = 180        # kPa v okruhu (hodnota ze senzoru)
energie = 50      # energie baterie čerpadla (hodnota ze senzoru)
cykly = 0

# Čerpadlo běží, DOKUD je tlak větší než 100 kPa.
# Jeden cyklus: tlak -12, energie -8, vypíše stav.
while tlak > 100:
    cykly += 1
    print(f"Cyklus {cykly}: tlak {tlak} kPa, energie {energie}")

# Úkol 3 – kontrolu energie dej na ZAČÁTEK těla cyklu:
#   méně než 8 → vypiš "Nedostatek energie – čerpadlo zastaveno" a break

print(f"Hotovo po {cykly} cyklech, tlak {tlak} kPa")
`,

  hints: [
    "Spusť program. Palubní počítač ho zastaví, protože se v cyklu nemění <code>tlak</code> a podmínka <code>tlak &gt; 100</code> platí pořád. Do těla cyklu přidej <code>tlak -= 12</code> a <code>energie -= 8</code>.",
    "Pořadí řádků v cyklu je důležité. Hodnoty nejdřív sniž a teprve potom je vypiš, jinak se v prvním cyklu vypíše původních 180 kPa.",
    "Kontrola energie patří na začátek těla cyklu (odsazená pod <code>while</code>): <code>if energie &lt; 8:</code>, pod ní odsazený <code>print(…)</code> a <code>break</code>.",
    `Řešení:<pre><code>while tlak &gt; 100:
    if energie &lt; 8:
        print("Nedostatek energie – čerpadlo zastaveno")
        break
    tlak -= 12
    energie -= 8
    cykly += 1
    print(f"Cyklus {cykly}: tlak {tlak} kPa, energie {energie}")</code></pre>`
  ],

  check: String.raw`
ZPRAVA = "Nedostatek energie – čerpadlo zastaveno"
expect(re.search(r"^while\s", code, re.M), "Čerpadlo musí běžet v cyklu while.", 1)

# Úkol 1 – s dostatkem energie musí tlak klesnout pod 100
r = rerun({"energie": 1000})
expect(r.error is None, "Cyklus se pořád zacykluje nebo padá. Snižuješ v něm tlak?", 1)
expect(r.get("tlak") == 96 and r.get("cykly") == 7,
       "S dostatkem energie má čerpadlo proběhnout 7 cyklů a skončit na 96 kPa, ale skončilo po " +
       str(r.get("cykly")) + " cyklech na " + str(r.get("tlak")) + " kPa. Snižuješ tlak o 12?", 1)
expect(r.get("energie") == 1000 - 7 * 8, "Každý cyklus má spotřebovat 8 jednotek energie.", 1)

# Úkol 2 – výpis po snížení
expect("Cyklus 1: tlak 168 kPa, energie 42" in lines,
       "První cyklus má vypsat „Cyklus 1: tlak 168 kPa, energie 42“. Vypisuješ hodnoty až po snížení?", 2)
cyk = [l for l in r.lines if l.startswith("Cyklus")]
expect(len(cyk) == 7 and cyk[-1] == "Cyklus 7: tlak 96 kPa, energie 944",
       "Každý cyklus má vypsat jeden řádek se sníženými hodnotami.", 2)

# Úkol 3 – nedostatek energie a break
expect(re.search(r"\bbreak\b", code), "Při nedostatku energie ukonči cyklus příkazem break.", 3)
expect(ZPRAVA in lines, "Při energii 50 má čerpadlo po 6 cyklech vypsat „" + ZPRAVA + "“.", 3)
expect(get("cykly") == 6 and get("tlak") == 108,
       "Při energii 50 má čerpadlo zvládnout 6 cyklů a skončit na 108 kPa, ale skončilo po " +
       str(get("cykly")) + " cyklech na " + str(get("tlak")) + " kPa.", 3)
expect(lines.count(ZPRAVA) == 1, "Zpráva o nedostatku energie se má vypsat jen jednou.", 3)
expect(ZPRAVA not in r.lines, "Když je energie dost, zpráva o nedostatku energie se vypsat nemá.", 3)

r2 = rerun({"energie": 7})
expect(r2.get("cykly") == 0 and ZPRAVA in r2.lines,
       "Při energii 7 se čerpadlo nemá spustit ani jednou. Kontroluješ energii na začátku cyklu?", 3)
r3 = rerun({"tlak": 90})
expect(r3.get("cykly") == 0 and ZPRAVA not in r3.lines,
       "Když je tlak už na začátku 90 kPa, čerpadlo nemá vůbec běžet.", 1)
`,

  successText: `<p>Čerpadlo pracuje, chladivo proudí a tlak klesá. Když dojde energie, čerpadlo se bezpečně zastaví a počká na dobití z panelů Hélios.</p>
<p>Umíš opakovat příkazy cyklem <code>while</code>, víš, jak vzniká nekonečný cyklus, a umíš cyklus předčasně ukončit příkazem <code>break</code>.
Tím máš za sebou celé řízení toku programu: podmínky i cykly.</p>`
});
