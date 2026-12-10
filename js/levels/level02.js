/* =========================================================
   ÚROVEŇ 2 — PNEUMA · podpora života
   Učivo: proměnné, přiřazení, pravidla pojmenování, změna hodnoty
   ========================================================= */
HEKATE.registerLevel({
  id: 2,
  system: "pneuma",
  file: "pneuma.py",
  title: "Dech lodi",
  concepts: ["proměnné", "přiřazení =", "pojmenování", "změna hodnoty"],

  damage: `
<div class="alert"><b>⚠ ZÁVADA 02 · PNEUMA</b><br>
Stav: nestabilní atmosféra · Příčina: ztracená nastavení · Priorita: vysoká</div>
<p>Kapitáne, maják vysílá, ale vzduch v kabině řídne. Systém podpory života <strong>Pneuma</strong>
si nepamatuje, jaké hodnoty má udržovat — část nastavení se při nárazu poškodila a jedno úplně chybí.</p>
<p>Palubní počítač si hodnoty ukládá do <b>proměnných</b>. Když má proměnná chybné jméno, počítač ji nenajde.
A bez správného tlaku a kyslíku dlouho nevydržíš.</p>
<div class="myth">Řecké slovo <i>pneuma</i> znamená dech nebo vítr. Staří Řekové věřili, že pneuma je síla, která udržuje tělo naživu.</div>`,

  theory: `
<h3>Proměnná</h3>
<p>Proměnná je pojmenovaná „schránka“ na hodnotu. Vytvoříš ji <b>přiřazením</b>:</p>
<pre><code>kyslik = 21
print(kyslik)      # vypíše 21</code></pre>
<p>Znak <code>=</code> neznamená „rovná se“ jako v matematice, ale <b>„ulož do“</b>: hodnotu vpravo ulož do proměnné vlevo.</p>

<h3>Pravidla pro jména proměnných</h3>
<ul>
  <li>smí obsahovat písmena, číslice a podtržítko <code>_</code>,</li>
  <li><b>nesmí začínat číslicí</b> (<code>2dusik</code> ✖, <code>dusik2</code> ✔),</li>
  <li><b>nesmí obsahovat mezeru</b> – víceslovná jména spojujeme podtržítkem: <code>teplota_kabiny</code>,</li>
  <li>velikost písmen hraje roli: <code>Tlak</code> a <code>tlak</code> jsou dvě různé proměnné,</li>
  <li>dohoda programátorů: malá písmena a <b>bez diakritiky</b> (<code>kyslik</code>, ne <code>kyslík</code>).</li>
</ul>

<h3>Změna hodnoty</h3>
<p>Do proměnné můžeš kdykoliv uložit novou hodnotu. Nová hodnota může vzniknout i z té staré:</p>
<pre><code>energie = 50
energie = energie + 10   # vezmi starou hodnotu, přičti 10, ulož zpět
print(energie)           # 60
energie += 5             # zkrácený zápis téhož
print(energie)           # 65</code></pre>

<h3>Výpis více hodnot</h3>
<p>Funkci <code>print()</code> můžeš dát víc hodnot oddělených čárkou. Vypíše je za sebou s mezerou:</p>
<pre><code>print("Kyslík:", kyslik, "%")   # Kyslík: 21 %</code></pre>
<div class="note">Proměnnou musíš nejdřív vytvořit a až potom použít. Jinak Python ohlásí <code>NameError</code>.</div>`,

  task: [
    "Oprav jména proměnných pro dusík a teplotu, aby odpovídala jménům ve výpisu dole (<code>dusik</code>, <code>teplota_kabiny</code>).",
    "Vytvoř proměnnou <code>tlak</code> s hodnotou <code>101</code>.",
    "Zvyš hodnotu proměnné <code>kyslik</code> o 2. Použij samotnou proměnnou (<code>kyslik = kyslik + 2</code> nebo <code>+=</code>), ne přepsání na 23.",
    "Klikni na <b>⚒ Opravit systém</b>."
  ],
  expected: "Kyslík: 23 %\nDusík: 78 %\nTeplota: 22 °C\nTlak: 101 kPa",

  starterCode:
`# ══════ MODUL PNEUMA · podpora života ══════
# Proměnná = pojmenovaná schránka na hodnotu:   jmeno = hodnota

kyslik = 21
2dusik = 78
teplota kabiny = 22

# Sem vytvoř proměnnou tlak (hodnota 101 kPa)


# Kyslíku je málo – tady zvyš hodnotu proměnné kyslik o 2


# ── výpis stavu atmosféry (tuto část neměň) ──
print("Kyslík:", kyslik, "%")
print("Dusík:", dusik, "%")
print("Teplota:", teplota_kabiny, "°C")
print("Tlak:", tlak, "kPa")
`,

  hints: [
    "Jméno proměnné nesmí začínat číslicí ani obsahovat mezeru. Podívej se na výpis dole – jaká jména tam počítač hledá?",
    "Novou proměnnou vytvoříš přiřazením, např. <code>tlak = 101</code>. Musí být nad výpisem, jinak ji Python při výpisu ještě nezná.",
    "Ke staré hodnotě přičteš takto: <code>kyslik = kyslik + 2</code>. Python nejdřív spočítá pravou stranu (21 + 2) a výsledek uloží zpět do <code>kyslik</code>.",
    `Řešení:<pre><code>kyslik = 21
dusik = 78
teplota_kabiny = 22

tlak = 101

kyslik = kyslik + 2</code></pre>`
  ],

  check: String.raw`
expect(get("dusik") == 78, "Proměnná dusik s hodnotou 78 neexistuje. Oprav jméno 2dusik.", 1)
expect(get("teplota_kabiny") == 22, "Proměnná teplota_kabiny s hodnotou 22 neexistuje. Oprav jméno s mezerou.", 1)
expect(get("tlak") == 101, "Proměnná tlak musí mít hodnotu 101.", 2)

zmena = code_of("kyslik")
expect("+=" in zmena or re.search(r"=\s*kyslik\s*\+", zmena),
       "Hodnotu kyslíku zvyš pomocí samotné proměnné: kyslik = kyslik + 2 (nebo kyslik += 2).", 3)
expect(re.search(r"^\s*kyslik\s*=\s*21\s*$", code, re.M), "Původní nastavení kyslik = 21 nech beze změny a hodnotu až potom zvyš.", 3)
expect(get("kyslik") == 23, "Kyslík má po zvýšení mít hodnotu 23, ale má " + str(get("kyslik")) + ".", 3)

expect(lines[-4:] == ["Kyslík: 23 %", "Dusík: 78 %", "Teplota: 22 °C", "Tlak: 101 kPa"],
       "Výpis stavu atmosféry neodpovídá. Neměnil jsi spodní část programu?", 4)
`,

  successText: `<p>Ventily zasyčí a kabinou proudí čerstvý vzduch. Pneuma drží kyslík na 23 % a tlak na 101 kPa.</p>
<p>Umíš vytvořit proměnnou, správně ji pojmenovat a změnit její hodnotu. Proměnné budeš používat v každém dalším programu.</p>`
});
