/* =========================================================
   ÚROVEŇ 5 — LOGOS · archiv zpráv
   Učivo: metody řetězců, len(), indexy, řezy, f-stringy
   ========================================================= */
HEKATE.registerLevel({
  id: 5,
  system: "logos",
  file: "logos.py",
  title: "Zpráva z Kerbera",
  concepts: ["strip()", "upper()", "len()", "indexy", "řezy [a:b]", "f-stringy"],

  damage: `
<div class="alert"><b>⚠ ZÁVADA 05 · LOGOS</b><br>
Stav: nečitelné zprávy · Příčina: poškozený dekodér · Priorita: střední</div>
<p>Kapitáne, opravený maják zachytil první odpověď. Průzkumná sonda <b>ELPIS</b> posílá zprávu z planety
<b>Kerberos-7</b>, ale archiv <strong>Logos</strong> ji neumí zpracovat. Text je plný mezer, sonda je
v hlášení označena jen jedním písmenem a místo hodnot se vypisují složené závorky.</p>
<p>Oprav dekodér a zjistíš, co sonda našla.</p>
<div class="myth">Kerberos byl trojhlavý pes, strážce podsvětí. V některých mýtech Hekaté doprovázeli psi a jejich štěkot
ohlašoval, že bohyně přichází. <i>Elpis</i> znamená řecky naděje. Podle mýtu zůstala na dně Pandořiny skříňky.</div>`,

  theory: `
<h3>Délka řetězce</h3>
<pre><code>zprava = "HEKATE"
print(len(zprava))     # 6</code></pre>

<h3>Indexy – jednotlivé znaky</h3>
<p>Každý znak má své pořadové číslo (<b>index</b>). Počítá se <b>od nuly</b>:</p>
<pre><code> H  E  K  A  T  E
 0  1  2  3  4  5
-6 -5 -4 -3 -2 -1

zprava[0]    # "H"
zprava[3]    # "A"
zprava[-1]   # "E"  (záporný index počítá od konce)</code></pre>

<h3>Řezy – kus řetězce</h3>
<p><code>text[od:do]</code> vrátí znaky od indexu <code>od</code> až <b>před</b> index <code>do</code> (ten už ne):</p>
<pre><code>zprava[0:3]   # "HEK"   indexy 0, 1, 2
zprava[2:5]   # "KAT"
zprava[:2]    # "HE"    od začátku
zprava[4:]    # "TE"    do konce</code></pre>

<h3>Metody řetězců</h3>
<p>Metoda se volá tečkou za řetězcem a vrací <b>nový</b> řetězec (původní se nezmění):</p>
<pre><code>"  ahoj  ".strip()     # "ahoj"   odstraní mezery na okrajích
"ahoj".upper()         # "AHOJ"   velká písmena
"AHOJ".lower()         # "ahoj"   malá písmena
"a-b".replace("-", "+")# "a+b"    nahrazení</code></pre>
<p>Metody lze řetězit: <code>"  ahoj ".strip().upper()</code> → <code>"AHOJ"</code>.</p>

<h3>f-stringy – vkládání hodnot do textu</h3>
<p>Když před uvozovky napíšeš <code>f</code>, můžeš do textu vkládat proměnné ve složených závorkách:</p>
<pre><code>jmeno = "Novák"
vek = 15
print(f"Kapitán {jmeno} má {vek} let.")   # Kapitán Novák má 15 let.</code></pre>
<div class="note">Bez písmene <code>f</code> se závorky nevyhodnotí a vypíšou se doslova: <code>{jmeno}</code>.</div>`,

  task: [
    "Vyčisti zprávu: do <code>cista</code> ulož <code>zprava</code> bez mezer na okrajích a převedenou na VELKÁ písmena.",
    "Do <code>delka</code> ulož počet znaků čisté zprávy pomocí <code>len()</code>.",
    "Do <code>jmeno</code> vyřízni z <code>sonda</code> jméno sondy pomocí řezu. Má vyjít <code>ELPIS</code>.",
    "Oprav poslední <code>print</code> na f-string, aby se do hlášení dosadily hodnoty.",
    "Klikni na <b>⚒ Opravit systém</b>."
  ],
  expected: "Sonda ELPIS hlásí: PLANETA KERBEROS-7: VODA NALEZENA (33 znaků)",

  starterCode:
`# ══════ MODUL LOGOS · archiv zpráv ══════
# Přijatá data (NEMĚŇ):
zprava = "   planeta kerberos-7: voda nalezena    "
sonda = "SONDA-ELPIS-0451"

# Úkol 1 – odstraň okrajové mezery a převeď na velká písmena
cista = zprava

# Úkol 2 – kolik znaků má čistá zpráva?
delka = 0

# Úkol 3 – jméno sondy začíná na indexu 6 a má 5 znaků
jmeno = sonda[6]

# Úkol 4 – sestav hlášení
print("Sonda {jmeno} hlásí: {cista} ({delka} znaků)")
`,

  hints: [
    "Metody se dají řetězit: <code>zprava.strip().upper()</code> nejdřív odstraní mezery a výsledek pak převede na velká písmena. Délku zjistíš pomocí <code>len(cista)</code>.",
    "<code>sonda[6]</code> vrátí jen jeden znak. Pro víc znaků použij řez <code>sonda[od:do]</code>. Jméno má 5 znaků a začíná na indexu 6, takže konec je 6 + 5 = 11 (index 11 už se nezapočítá).",
    "Před uvozovky v posledním <code>print</code> stačí připsat písmeno <code>f</code>: <code>print(f\"Sonda {jmeno} …\")</code>.",
    `Řešení:<pre><code>cista = zprava.strip().upper()
delka = len(cista)
jmeno = sonda[6:11]
print(f"Sonda {jmeno} hlásí: {cista} ({delka} znaků)")</code></pre>`
  ],

  check: String.raw`
expect('zprava = "   planeta kerberos-7: voda nalezena    "' in code and 'sonda = "SONDA-ELPIS-0451"' in code,
       "Přijatá data (zprava, sonda) neměň – zpracuj je metodami a řezy.", 1)

c = get("cista")
expect(c == "PLANETA KERBEROS-7: VODA NALEZENA",
       "Čistá zpráva má být „PLANETA KERBEROS-7: VODA NALEZENA“, ale je " + repr(c) + ".", 1)
expect("strip" in code_of("cista") and "upper" in code_of("cista"),
       "Čistou zprávu vytvoř z proměnné zprava pomocí metod strip() a upper().", 1)

expect(get("delka") == 33 and "len(" in code_of("delka"),
       "Délku zjisti funkcí len(cista). Má vyjít 33.", 2)

j = get("jmeno")
expect(j == "ELPIS", "Jméno sondy má být „ELPIS“, ale je " + repr(j) + ".", 3)
expect(re.search(r"sonda\[\s*-?\d*\s*:\s*-?\d*\s*\]", code_of("jmeno")),
       "Jméno sondy vyřízni řezem, např. sonda[6:11].", 3)

ocekavane = "Sonda ELPIS hlásí: PLANETA KERBEROS-7: VODA NALEZENA (33 znaků)"
expect("{" not in output, "Ve výpisu jsou pořád složené závorky. Chybí před uvozovkami písmeno f?", 4)
expect(ocekavane in lines, "Hlášení má znít přesně: " + ocekavane, 4)
expect(re.search(r"""\bf["']""", code), "Hlášení sestav pomocí f-stringu.", 4)
`,

  successText: `<p>Archiv Logos dekóduje zprávu: <b>„PLANETA KERBEROS-7: VODA NALEZENA“</b>. Kde je voda, může být i život.
Hekaté má poprvé po dlouhé době cíl.</p>
<p>Umíš pracovat s řetězci: měřit délku, vybírat znaky indexem, vyřezávat části, upravovat text metodami a skládat ho f-stringy.</p>`
});
