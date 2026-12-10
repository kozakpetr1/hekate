/* =========================================================
   ÚROVEŇ 8 — KRYPTÁ · kryokomory se vzorky
   Učivo: seznamy, indexy, len(), append(), remove(), in
   ========================================================= */
HEKATE.registerLevel({
  id: 8,
  system: "krypta",
  file: "krypta.py",
  title: "Archa semen",
  concepts: ["list", "indexy", "len()", "append()", "remove()", "in"],

  damage: `
<div class="alert"><b>⚠ ZÁVADA 08 · KRYPTÁ</b><br>
Stav: chybný inventář · Příčina: poškozený záznam v seznamu · Priorita: vysoká</div>
<p>Kapitáne, v kryokomorách <strong>Kryptá</strong> spí poslední zástupci pozemského života:
semena, zárodky a buňky. Jejich seznam je ale poškozený. Je v něm nesmyslný záznam <code>XX-chyba</code>,
chybí vzorek orchideje, který jsi naložil na poslední chvíli, a program inventury padá s chybou <code>IndexError</code>.</p>
<p>Bez přesného inventáře nebude možné na nové planetě založit kolonii.</p>
<div class="myth"><i>Kryptá</i> znamená řecky skrytá místa, odtud slovo krypta. Hekaté byla strážkyní skrytých míst
a podle mýtů vládla nad zemí, mořem i nebem.</div>`,

  theory: `
<h3>Seznam (list)</h3>
<p>Seznam uchovává <b>více hodnot</b> v jednom pořadí. Píše se do hranatých závorek, prvky odděluje čárka:</p>
<pre><code>planety = ["Merkur", "Venuše", "Země"]
cisla = [4, 8, 15, 16, 23, 42]
prazdny = []</code></pre>

<h3>Indexy</h3>
<p>Stejně jako u řetězců se prvky číslují <b>od nuly</b>. Záporné indexy počítají od konce:</p>
<pre><code>planety[0]     # "Merkur"   první
planety[2]     # "Země"
planety[-1]    # "Země"     poslední – funguje vždy, ať je seznam jakkoli dlouhý
planety[3]     # IndexError – prvek s indexem 3 neexistuje</code></pre>

<h3>Délka a přítomnost prvku</h3>
<pre><code>len(planety)            # 3
"Země" in planety       # True
"Pluto" in planety      # False</code></pre>

<h3>Změny seznamu</h3>
<pre><code>planety.append("Mars")      # přidá na konec
planety.remove("Venuše")    # odstraní první výskyt dané hodnoty
planety.insert(0, "Slunce") # vloží na zadaný index
planety[1] = "Merkúr"       # přepíše prvek na indexu 1
print(planety)</code></pre>
<div class="note">Metody <code>append()</code> a <code>remove()</code> mění přímo původní seznam. Nepiš proto
<code>planety = planety.append("Mars")</code>. <code>append</code> nic nevrací a v proměnné by skončilo <code>None</code>.</div>`,

  task: [
    "Odstraň ze seznamu poškozený záznam <code>\"XX-chyba\"</code> metodou <code>remove()</code>.",
    "Přidej na konec seznamu nový vzorek <code>\"orchidej\"</code> metodou <code>append()</code>.",
    "Do <code>pocet</code> ulož počet vzorků pomocí <code>len()</code>.",
    "Do <code>prvni</code> ulož první vzorek a do <code>posledni</code> poslední vzorek. Pro poslední použij záporný index.",
    "Do <code>ma_vcelu</code> ulož, zda je v seznamu <code>\"včela\"</code> (operátor <code>in</code>).",
    "Klikni na <b>⚒ Opravit systém</b>."
  ],
  expected: "Vzorky: ['pšenice', 'včela', 'dub', 'losos', 'vlk', 'orchidej']\nPočet: 6\nPrvní: pšenice | Poslední: orchidej\nVčela na palubě: True",

  starterCode:
`# ══════ MODUL KRYPTÁ · kryokomory ══════
# Seznam vzorků v kryokomorách (tento řádek NEMĚŇ):
vzorky = ["pšenice", "včela", "dub", "losos", "XX-chyba", "vlk"]

# Úkol 1 – odstraň poškozený záznam "XX-chyba"

# Úkol 2 – přidej na konec nový vzorek "orchidej"

# Úkol 3 – kolik vzorků je v seznamu?
pocet = 6

# Úkol 4 – první a poslední vzorek
prvni = vzorky[1]
posledni = vzorky[6]

# Úkol 5 – je na palubě včela? (True / False)
ma_vcelu = True

# ── inventura (tuto část neměň) ──
print("Vzorky:", vzorky)
print("Počet:", pocet)
print("První:", prvni, "| Poslední:", posledni)
print("Včela na palubě:", ma_vcelu)
`,

  hints: [
    "Metoda se volá tečkou za jménem seznamu: <code>vzorky.remove(\"XX-chyba\")</code>. Stejně funguje i <code>append</code>.",
    "Indexy začínají nulou, první prvek je tedy <code>vzorky[0]</code>. Seznam má 6 prvků (indexy 0–5), proto <code>vzorky[6]</code> hlásí IndexError. Poslední prvek je vždy <code>vzorky[-1]</code>.",
    "Čísla nepiš ručně, nech je spočítat Python: <code>pocet = len(vzorky)</code> a <code>ma_vcelu = \"včela\" in vzorky</code>. Diagnostika program vyzkouší i s jiným seznamem.",
    `Řešení:<pre><code>vzorky.remove("XX-chyba")
vzorky.append("orchidej")
pocet = len(vzorky)
prvni = vzorky[0]
posledni = vzorky[-1]
ma_vcelu = "včela" in vzorky</code></pre>`
  ],

  check: String.raw`
expect('vzorky = ["pšenice", "včela", "dub", "losos", "XX-chyba", "vlk"]' in code,
       "Původní řádek se seznamem vzorků neměň – úpravy dělej metodami.", 1)
v = get("vzorky")
expect(isinstance(v, list), "Proměnná vzorky už není seznam. Nepřiřadil jsi do ní výsledek append() nebo remove()?", 1)
expect("XX-chyba" not in v, "V seznamu je pořád poškozený záznam XX-chyba.", 1)
expect(".remove(" in code, "Záznam odstraň metodou remove().", 1)
expect(v.count("orchidej") == 1 and v[-1] == "orchidej", "Na konci seznamu má být jednou vzorek „orchidej“.", 2)
expect(".append(" in code, "Vzorek přidej metodou append().", 2)
expect(v == ["pšenice", "včela", "dub", "losos", "vlk", "orchidej"], "Seznam má vypadat takto: " + str(["pšenice", "včela", "dub", "losos", "vlk", "orchidej"]), 2)

expect(get("pocet") == 6 and "len(" in code_of("pocet"), "Počet vzorků spočítej funkcí len(vzorky).", 3)
expect(get("prvni") == "pšenice", "První vzorek je „pšenice“. Pamatuj, že indexy začínají nulou.", 4)
expect(get("posledni") == "orchidej", "Poslední vzorek je „orchidej“.", 4)
expect("[-1]" in code_of("posledni").replace(" ", ""), "Pro poslední vzorek použij záporný index: vzorky[-1].", 4)
expect(get("ma_vcelu") is True and " in " in code_of("ma_vcelu"),
       "Přítomnost včely zjisti operátorem in: \"včela\" in vzorky.", 5)

# obecnost – jiný seznam vzorků
r = rerun({"vzorky": ["mech", "XX-chyba", "kapr", "jedle"]})
expect(r.error is None, "S jiným seznamem vzorků program spadl: " + str(r.error and r.error["message"]), 3)
expect(r.get("pocet") == 4, "S jiným seznamem nesedí počet. Používáš len(vzorky)?", 3)
expect(r.get("prvni") == "mech", "S jiným seznamem nesedí první vzorek.", 4)
expect(r.get("ma_vcelu") is False, "Se seznamem bez včely má být ma_vcelu False. Používáš operátor in?", 5)
`,

  successText: `<p>Inventura sedí: šest druhů pozemského života bezpečně spí v kryokomorách, včetně orchideje. Kryptá hlásí stabilní stav.</p>
<p>Umíš vytvořit seznam, sáhnout do něj indexem, zjistit jeho délku a přidávat nebo odebírat prvky. Bez seznamů by ses ve vyšších úrovních neobešel.</p>`
});
