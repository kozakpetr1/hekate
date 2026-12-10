/* =========================================================
   ÚROVEŇ 12 — MNÉMÉ · genetický katalog
   Učivo: slovníky (dict), klíč–hodnota, přidání a změna, get(), in, items()
   ========================================================= */
HEKATE.registerLevel({
  id: 12,
  system: "mneme",
  file: "mneme.py",
  title: "Paměť Země",
  concepts: ["dict", "klíč a hodnota", "KeyError", "get()", "items()"],

  damage: `
<div class="alert"><b>⚠ ZÁVADA 12 · MNÉMÉ</b><br>
Stav: katalog nečitelný · Příčina: poškozené přístupy do paměti · Priorita: vysoká</div>
<p>Kapitáne, genetický katalog <strong>Mnémé</strong> eviduje, kolik zásobníků s genetickým materiálem
má každý druh. Při každém dotazu ale padá s chybou <code>KeyError</code>, nový vzorek orchideje v něm chybí
a souhrnná zpráva vypisuje jen holá jména druhů, bez počtů.</p>
<p>Pro založení kolonie musíš vědět přesně, co vezeš.</p>
<div class="myth"><i>Mnémé</i> znamená řecky paměť. Bohyně paměti Mnémosyné byla matkou devíti Múz.
Hekaté, která znala cesty mezi světy, prý pamatovala i to, co ostatní zapomněli.</div>`,

  theory: `
<h3>Slovník (dict)</h3>
<p>Slovník ukládá dvojice <b>klíč → hodnota</b>. K hodnotě se nedostaneš pořadím jako v seznamu, ale <b>klíčem</b>:</p>
<pre><code>posadka = {"kapitán": "Novák", "pilot": "Nyx", "lékař": "Démétra"}

print(posadka["pilot"])      # Nyx</code></pre>
<p>Slovník se píše do složených závorek <code>{}</code>, mezi klíčem a hodnotou je dvojtečka, dvojice oddělují čárky.</p>

<h3>Přidání a změna</h3>
<pre><code>zasoby = {"voda": 120, "kyslík": 80}
zasoby["jídlo"] = 45         # klíč neexistuje → přidá se
zasoby["voda"] = 100         # klíč existuje → hodnota se přepíše
zasoby["kyslík"] += 5        # zvýší hodnotu o 5
del zasoby["jídlo"]          # odstraní dvojici</code></pre>

<h3>Chybějící klíč</h3>
<pre><code>zasoby["palivo"]             # KeyError – takový klíč není!
"palivo" in zasoby           # False – test, zda klíč existuje
zasoby.get("palivo", 0)      # 0 – bezpečné čtení s výchozí hodnotou
zasoby.get("voda", 0)        # 100</code></pre>
<div class="note">Klíč musí sedět <b>přesně</b>, včetně diakritiky a velikosti písmen: <code>"kyslík"</code> a <code>"kyslik"</code> jsou dva různé klíče.</div>

<h3>Procházení slovníku</h3>
<pre><code>for klic in zasoby:                 # prochází jen klíče
    print(klic)

for klic, hodnota in zasoby.items(): # klíče i hodnoty najednou
    print(f"{klic}: {hodnota}")</code></pre>
<p><code>len(zasoby)</code> vrátí počet dvojic.</p>`,

  task: [
    "Oprav přístup ke včele, aby <code>vcela</code> obsahovala počet zásobníků včely (klíč musí sedět přesně).",
    "Přidej do katalogu <code>\"orchidej\"</code> se 2 zásobníky a lososovi <b>přičti</b> 3 zásobníky.",
    "Zjisti bezpečně počet zásobníků vlka. Ve výchozím katalogu vlk není, takže výsledek má být 0 a program nesmí spadnout.",
    "Vypiš katalog ve tvaru <code>pšenice: 6</code> (každý druh na řádek) a do <code>celkem</code> sečti všechny zásobníky cyklem.",
    "Klikni na <b>⚒ Opravit systém</b>. Diagnostika program vyzkouší i s jiným katalogem."
  ],
  expected: "Včela: 3\nVlk: 0\npšenice: 6\nvčela: 3\ndub: 4\nlosos: 5\norchidej: 2\nCelkem zásobníků: 20",

  starterCode:
`# ══════ MODUL MNÉMÉ · genetický katalog ══════
# druh → počet zásobníků s genetickým materiálem (tento řádek NEMĚŇ)
katalog = {"pšenice": 6, "včela": 3, "dub": 4, "losos": 2}

# Úkol 1 – kolik zásobníků má včela?
vcela = katalog["vcela"]
print("Včela:", vcela)

# Úkol 2 – přidej "orchidej" (2 zásobníky) a lososovi přičti 3 zásobníky


# Úkol 3 – kolik zásobníků má vlk? (když v katalogu není → 0)
vlk = katalog["vlk"]
print("Vlk:", vlk)

# Úkol 4 – výpis "druh: počet" a součet všech zásobníků
celkem = 0
for druh in katalog:
    print(druh)

print("Celkem zásobníků:", celkem)
`,

  hints: [
    "Klíč v katalogu je <code>\"včela\"</code> s háčkem. <code>\"vcela\"</code> je pro Python úplně jiný klíč, a proto vznikne <code>KeyError</code>.",
    "Nový klíč přidáš přiřazením: <code>katalog[\"orchidej\"] = 2</code>. K existující hodnotě přičteš takto: <code>katalog[\"losos\"] += 3</code>. Pro bezpečné čtení použij <code>katalog.get(\"vlk\", 0)</code>.",
    "Klíče i hodnoty najednou dostaneš přes <code>for druh, pocet in katalog.items():</code>. V cyklu vypiš <code>f\"{druh}: {pocet}\"</code> a přičti <code>celkem += pocet</code>.",
    `Řešení:<pre><code>vcela = katalog["včela"]
print("Včela:", vcela)

katalog["orchidej"] = 2
katalog["losos"] += 3

vlk = katalog.get("vlk", 0)
print("Vlk:", vlk)

celkem = 0
for druh, pocet in katalog.items():
    print(f"{druh}: {pocet}")
    celkem += pocet</code></pre>`
  ],

  check: String.raw`
expect('katalog = {"pšenice": 6, "včela": 3, "dub": 4, "losos": 2}' in code,
       "Původní řádek s katalogem neměň – změny dělej přes klíče.", 2)

expect(get("vcela") == 3 and 'katalog["včela"]' in code_of("vcela").replace("'", '"'),
       "Do proměnné vcela načti hodnotu z katalogu klíčem \"včela\".", 1)

k = get("katalog")
expect(isinstance(k, dict), "Proměnná katalog už není slovník.", 2)
expect(k.get("orchidej") == 2, "V katalogu chybí \"orchidej\" se 2 zásobníky.", 2)
expect(k.get("losos") == 5, "Losos má mít 2 + 3 = 5 zásobníků, ale má " + repr(k.get("losos")) + ".", 2)

expect(get("vlk") == 0, "Vlk není v katalogu, výsledek má být 0.", 3)

# obecnost – jiný katalog
r = rerun({"katalog": {"mech": 1, "včela": 7, "losos": 10, "vlk": 4}})
expect(r.error is None, "S jiným katalogem program spadl: " + str(r.error and r.error["message"]), 3)
expect(r.get("vcela") == 7, "S jiným katalogem nesedí počet včel.", 1)
expect(r.get("katalog", {}).get("losos") == 13, "Lososovi přičti 3 k jeho současné hodnotě (katalog[\"losos\"] += 3), nepiš rovnou 5.", 2)
expect(r.get("vlk") == 4, "Když vlk v katalogu je, musí se načíst jeho počet. Použij katalog.get(\"vlk\", 0).", 3)

r2 = rerun({"katalog": {"včela": 1, "losos": 0}})
expect(r2.error is None and r2.get("vlk") == 0, "Když vlk v katalogu není, musí vyjít 0 a program nesmí spadnout.", 3)

# Úkol 4
expect(get("celkem") == 20, "Celkem zásobníků má být 20, ale je " + repr(get("celkem")) + ".", 4)
expect("sum(" not in code, "Zásobníky sečti cyklem, bez funkce sum().", 4)
vypis = [l for l in lines if ":" in l and not l.startswith(("Včela:", "Vlk:", "Celkem"))]
expect(vypis == ["pšenice: 6", "včela: 3", "dub: 4", "losos: 5", "orchidej: 2"],
       "Výpis katalogu má mít řádky ve tvaru „pšenice: 6“ pro každý druh.", 4)
expect(r.get("celkem") == 1 + 7 + 13 + 4 + 2, "S jiným katalogem nesedí součet. Sčítáš hodnoty v cyklu?", 4)
expect("Celkem zásobníků: 20" in lines, "Poslední řádek má být „Celkem zásobníků: 20“.", 4)
`,

  successText: `<p>Mnémé je zase čitelná: 20 zásobníků s pěti druhy pozemského života, od pšenice po orchidej. Katalog je připravený pro kolonii.</p>
<p>Umíš pracovat se slovníky: číst a měnit hodnoty podle klíče, bezpečně se ptát přes <code>get()</code> a procházet dvojice přes <code>items()</code>.</p>`
});
