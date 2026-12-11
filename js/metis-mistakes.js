/* =========================================================
   MÉTIS · katalog typických chyb
   Statická kontrola kódu hráče (bez spuštění): rozpozná časté
   omyly začátečníků a vrátí cílenou, ale návodnou poznámku.
   Řešení nikdy neprozradí – jen ukáže, kde a proč přemýšlet.

   Pravidlo: { id, task, re | fn, say, raw? }
     re  – regulární výraz zkoušený na každý řádek (bez komentářů;
           obsah řetězců je vymazán, pokud není raw: true)
     fn  – vlastní test (c) → číslo řádku (1…) nebo 0
     task – číslo úkolu, kterého se omyl týká (null = obecně)
   ========================================================= */
window.HEKATE = window.HEKATE || {};

HEKATE.MetisMistakes = (function () {

  /* ---------- příprava kódu ---------- */
  function prepare(code) {
    const raw = (code || "").replace(/\t/g, "    ").split("\n");
    const lines = [], bare = [];
    for (const l of raw) {
      let out = "", blank = "", q = null;
      for (let i = 0; i < l.length; i++) {
        const ch = l[i];
        if (q) {
          if (ch === "\\") { out += ch + (l[i + 1] || ""); blank += "  "; i++; continue; }
          if (ch === q) { q = null; out += ch; blank += ch; continue; }
          out += ch; blank += " "; continue;
        }
        if (ch === "#") break;
        if (ch === '"' || ch === "'") { q = ch; out += ch; blank += ch; continue; }
        out += ch; blank += ch;
      }
      lines.push(out.replace(/\s+$/, ""));
      bare.push(blank.replace(/\s+$/, ""));
    }
    const indent = i => (lines[i].match(/^ */) || [""])[0].length;
    const empty = i => !lines[i].trim();
    /** Řádky těla def/class se jménem name (indexy od 0), včetně hlavičky. */
    function block(name, kind = "(?:def|class)") {
      const re = new RegExp(`^\\s*${kind}\\s+${name}\\b`);
      const s = lines.findIndex(l => re.test(l));
      if (s < 0) return null;
      const ind = indent(s), idx = [s];
      for (let i = s + 1; i < lines.length; i++) {
        if (empty(i)) continue;
        if (indent(i) <= ind) break;
        idx.push(i);
      }
      return idx;
    }
    const find = (re, idx, useRaw) => {
      const src = useRaw ? lines : bare;
      for (const i of idx || src.keys()) if (re.test(src[i])) return i + 1;
      return 0;
    };
    const has = (re, idx, useRaw) => find(re, idx, useRaw) > 0;
    return { lines, bare, indent, empty, block, find, has, text: bare.join("\n") };
  }

  /** Řádek uvnitř cyklu for/while, na kterém se proměnná nuluje. */
  function resetInLoop(c, name) {
    const re = new RegExp(`^\\s+${name}\\s*=\\s*0\\s*$`);
    for (let i = 0; i < c.lines.length; i++) {
      if (!re.test(c.bare[i])) continue;
      for (let j = i - 1; j >= 0; j--) {
        if (c.empty(j)) continue;
        if (c.indent(j) < c.indent(i)) { if (/^\s*(for|while)\b/.test(c.bare[j])) return i + 1; break; }
      }
    }
    return 0;
  }
  /** return uvnitř cyklu v těle funkce (cyklus skončí po prvním průchodu). */
  function returnInLoop(c, fname) {
    const b = c.block(fname, "def");
    if (!b) return 0;
    let loopInd = -1;
    for (const i of b) {
      if (/^\s*(for|while)\b/.test(c.bare[i])) { loopInd = c.indent(i); continue; }
      if (loopInd >= 0 && c.indent(i) <= loopInd) loopInd = -1;
      if (loopInd >= 0 && /^\s*return\b/.test(c.bare[i]) && !/^\s*(if|elif|else)\b/.test(c.bare[i - 1] || "")) {
        // return přímo v těle cyklu (ne pod podmínkou)
        if (c.indent(i) === loopInd + 4) return i + 1;
      }
    }
    return 0;
  }
  const inBlockRe = (c, name, re, kind, raw) => { const b = c.block(name, kind); return b ? c.find(re, b, raw) : 0; };

  /* ---------- obecné omyly (všechny levely) ---------- */
  const GLOBAL = [
    { id: "g-quotes", raw: true, re: /[„“”‚‘’]/,
      say: "Na tomto řádku jsou typografické uvozovky „ “. Python rozumí jen rovným <code>\"</code> nebo <code>'</code> – zkus je přepsat z klávesnice." },
    { id: "g-andor", re: /&&|\|\|/,
      say: "Python nepoužívá <code>&amp;&amp;</code> a <code>||</code>. Jaká slova Python používá pro „a zároveň“ a „nebo“?" },
    { id: "g-bang", re: /(^|[^!=<>])!(?!=)\s*[A-Za-z_(]/,
      say: "Vykřičník jako zápor Python nezná. Kterým slovem se v Pythonu podmínka obrací?" },
    { id: "g-lowerbool", re: /(=|==|return|\(|,)\s*(true|false|none)\b/,
      say: "Logické hodnoty se v Pythonu píšou s velkým písmenem: <code>True</code>, <code>False</code>, <code>None</code>." },
    { id: "g-strbool", re: /(=|return)\s*["'](True|False)["']/, raw: true,
      say: "V uvozovkách je to jen <b>text</b>, ne logická hodnota. Jaký je rozdíl mezi <code>\"True\"</code> a <code>True</code>?" },
    { id: "g-assign-if", re: /^\s*(if|elif|while)\b[^=!<>]*[^=!<>:]=(?!=)/,
      say: "V podmínce je jen jedno <code>=</code>. To v Pythonu znamená <b>přiřazení</b>. Jak se zapisuje <b>porovnání</b>?" },
    { id: "g-colon", fn: c => {
        for (let i = 0; i < c.bare.length; i++) {
          const l = c.bare[i];
          if (/^\s*(if|elif|else|for|while|def|class|try|except|finally)\b/.test(l) && !/:/.test(l) && !/[\\(,\[]$/.test(l)) return i + 1;
        }
        return 0;
      }, say: "Na konci tohoto řádku chybí <b>dvojtečka</b>. Řádky s <code>if</code>, <code>for</code>, <code>while</code>, <code>def</code>, <code>class</code>… otevírají blok a končí <code>:</code>." },
    { id: "g-indent", fn: c => {
        for (let i = 0; i < c.bare.length; i++) {
          if (!/^\s*(if|elif|else|for|while|def|class|try|except|finally|with)\b/.test(c.bare[i])) continue;
          if (/:\s*\S/.test(c.bare[i]) && !/:\s*$/.test(c.bare[i])) continue;      // jednořádkový blok „if x: příkaz“
          let j = i + 1;
          while (j < c.lines.length && c.empty(j)) j++;
          if (j < c.lines.length && c.indent(j) <= c.indent(i)) return j + 1;
        }
        return 0;
      }, say: "Tento řádek má patřit do bloku nad ním, ale není <b>odsazený</b>. Python pozná, co patří pod <code>if</code>/<code>for</code>/<code>def</code>, jen podle odsazení (4 mezery)." },
    { id: "g-print2", re: /^\s*print\s+["'\w]/,
      say: "Takhle se <code>print</code> psal ve starém Pythonu 2. Dnes je to funkce – co za ní vždycky patří?" },
    { id: "g-noself", fn: c => {
        for (let i = 0; i < c.bare.length; i++) {
          const m = c.bare[i].match(/^(\s+)def\s+\w+\(\s*([^)]*)\)/);
          if (!m || /^self\b/.test(m[2].trim())) continue;
          if (/@staticmethod|@classmethod/.test(c.bare[i - 1] || "")) continue;
          for (let j = i - 1; j >= 0; j--) {
            if (c.empty(j)) continue;
            if (c.indent(j) < m[1].length) { if (/^\s*class\b/.test(c.bare[j])) return i + 1; break; }
          }
        }
        return 0;
      }, say: "Tahle metoda je uvnitř třídy, ale chybí jí první parametr <code>self</code>. Přes něj se metoda dostane k objektu, na kterém byla zavolána." },
    { id: "g-dunder", re: /def\s+(_(str|len|eq|init)_|(str|len|eq|init)__|__(str|len|eq|init)_?)\s*\(/,
      say: "Magické metody mají <b>dvě</b> podtržítka na obou stranách jména, např. <code>__init__</code>." },
    { id: "g-retprint", re: /return\s+print\(/,
      say: "<code>print()</code> jen vypíše text na obrazovku a sám vrací <code>None</code>. Co má funkce opravdu vrátit?" }
  ];

  /* ---------- omyly podle levelu ---------- */
  const L = {
    1: [
      { id: "prnt", task: 1, re: /\b(prnt|Print|pirnt|prit|pritn)\s*\(/,
        say: "Funkce se musí jmenovat <b>přesně</b> <code>print</code> – Python nepozná zkratku ani velké písmeno." },
      { id: "noquote", task: 2, re: /\bprint\(\s*[A-Za-zÀ-ž][^"'()]*\s[^"'()]*\)/,
        say: "Text uvnitř <code>print()</code> nemá uvozovky, takže ho Python považuje za jména proměnných. Čím se v Pythonu označuje text?" }
    ],
    2: [
      { id: "digit", task: 1, re: /^\s*\d+[A-Za-z_]\w*\s*=/,
        say: "Jméno proměnné nesmí začínat číslicí. Podívej se, jak se proměnná jmenuje ve výpisu dole." },
      { id: "space", task: 1, re: /^\s*[A-Za-z_]\w*\s+[A-Za-z_]\w*\s*=(?!=)/,
        say: "Ve jméně proměnné je mezera – Python v tom vidí dvě slova. Čím se slova v názvu proměnné spojují?" },
      { id: "tlakstr", task: 2, re: /^\s*tlak\s*=\s*["']/,
        say: "Tlak je teď v uvozovkách, tedy <b>text</b>. Má to být číslo." },
      { id: "kyslik23", task: 3, re: /^\s*kyslik\s*=\s*23\s*$/,
        say: "Přepsat hodnotu na 23 je podvod na palubních přístrojích 🙂 Úkol chce zvýšit <b>stávající</b> hodnotu – jak na pravé straně přiřazení použiješ samotnou proměnnou <code>kyslik</code>?" }
    ],
    3: [
      { id: "intsum", task: 1, re: /int\(\s*senzor_a\s*\+\s*senzor_b\s*\)/,
        say: "Převádíš až výsledek. Jenže <code>\"17\" + \"25\"</code> je u textů <code>\"1725\"</code>. Co kdybys převedl každý senzor zvlášť?" },
      { id: "senzdata", task: 1, re: /^\s*senzor_[ab]\s*=\s*\d/,
        say: "Data ze senzorů se nemění – přijdou vždycky jako text. Převeď je až při výpočtu." },
      { id: "intrad", task: 2, re: /int\(\s*radiace/,
        say: "<code>int()</code> umí jen celá čísla – s <code>\"0.35\"</code> si neporadí. Která funkce převádí na desetinné číslo?" },
      { id: "stitstr", task: 3, re: /stit_aktivni\s*=\s*["']/,
        say: "Štít je pořád text (v uvozovkách). Úkol chce logickou hodnotu typu <code>bool</code>." }
    ],
    4: [
      { id: "zavorky", task: 1, fn: c => { const i = c.find(/vykon_reaktoru\s*-\s*spotreba_motoru\s*\+\s*spotreba_podpory/); return i && !/\(/.test(c.bare[i - 1].split("=")[1] || "") ? i : 0; },
        say: "Python počítá zleva doprava: od výkonu odečte motor, ale podporu <b>přičte</b>. Jak závorkami říct, že se mají odečíst obě spotřeby najednou?" },
      { id: "natvrdo", task: 1, re: /^\s*zbytek\s*=\s*\d+\s*$/,
        say: "Výsledek napsaný natvrdo nepočítá – kdyby se změnil výkon reaktoru, číslo by nesedělo. Nech to spočítat Python." },
      { id: "deleni", task: 2, re: /na_komoru\s*=.*[^/]\/(?!\/)/,
        say: "Obyčejné <code>/</code> dává desetinné číslo (85.71…). Komory ale dostanou jen <b>celé</b> kW. Který operátor dělí celočíselně?" },
      { id: "zbytekop", task: 2, re: /do_baterie\s*=.*\/\//,
        say: "<code>//</code> vrací, kolikrát se číslo vejde. Do baterie ale jde to, co <b>zbude</b>. Který operátor vrací zbytek po dělení?" },
      { id: "xor", task: 3, re: /kapacita\s*=\s*2\s*\^\s*10/,
        say: "Stříška <code>^</code> v Pythonu mocninu <b>neznamená</b> (je to bitová operace). Jak se v Pythonu zapisuje mocnina?" },
      { id: "krat", task: 3, re: /kapacita\s*=\s*2\s*\*\s*10\b/,
        say: "Jedna hvězdička je násobení: 2 · 10 = 20. Mocnina se píše jinak – zkus se podívat do Kodexu k aritmetickým operátorům." }
    ],
    5: [
      { id: "nozavorky", task: 1, re: /\.(strip|upper|lower)\b(?!\s*\()/,
        say: "Metodu musíš <b>zavolat</b> – chybí za ní závorky <code>()</code>." },
      { id: "neulozeno", task: 1, re: /^\s*zprava\.(strip|upper)\(\)/,
        say: "Řetězce se nedají změnit na místě: metoda vrátí <b>nový</b> řetězec. Kam jeho výsledek ukládáš?" },
      { id: "lenpuvodni", task: 2, re: /delka\s*=\s*len\(\s*zprava\s*\)/,
        say: "Počítáš znaky <b>původní</b> zprávy i s okrajovými mezerami. Úkol chce délku té vyčištěné." },
      { id: "rez", task: 3, re: /sonda\[\s*6\s*:\s*(5|10)\s*\]/,
        say: "U řezu <code>[od:do]</code> je druhé číslo <b>index</b>, ne délka, a znak na něm už se nezapočítá. Jméno začíná na 6 a má 5 znaků – kde tedy končí?" },
      { id: "nof", task: 4, raw: true, re: /print\(\s*["'][^"']*\{\w+\}/,
        say: "Složené závorky dosadí hodnotu jen ve <b>f-stringu</b>. Co musí stát těsně před uvozovkami?" }
    ],
    6: [
      { id: "hranice", task: 2, re: /teplota\s*<=\s*18|teplota\s*>=\s*24/,
        say: "Norma je 18 až 24 °C <b>včetně</b>. Co se teď vypíše, když je přesně 18 °C? Rozmysli rozdíl mezi <code>&lt;</code> a <code>&lt;=</code>." },
      { id: "vlhkost60", task: 3, re: /vlhkost\s*>=\s*60/,
        say: "Zadání říká „větší než 60“. Je 60 % ještě v normě?" },
      { id: "elifvlhkost", task: 3, re: /^\s*elif\s+vlhkost/,
        say: "Vlhkost kontroluješ jako <code>elif</code> u teploty. Když se spustí ohřev, na vlhkost už nedojde. Nemá to být samostatná podmínka?" }
    ],
    7: [
      { id: "dvereor", task: 1, re: /^\s*if\s+tlak_v_komore.*\bor\b/,
        say: "U vnějších dveří musí platit <b>všechny</b> podmínky zároveň. Které spojení to vyjadřuje?" },
      { id: "dvere2", task: 1, fn: c => { const i = c.find(/^\s*if\s+tlak_v_komore/); return i && !/vnitrni_zavrene/.test(c.bare[i - 1]) ? i : 0; },
        say: "Kontroluješ jen dvě ze tří podmínek. Která chybí? (Podívej se do hodnot senzorů nahoře.)" },
      { id: "alarmand", task: 2, re: /^\s*if\s+kyslik.*\band\b/,
        say: "Alarm má houkat, když platí <b>aspoň jedna</b> podmínka. <code>and</code> chce obě najednou." },
      { id: "nonot", task: 3, re: /^\s*if\s+karantena\s*(==\s*(False|True))?\s*:/,
        say: "Do kryokomor se smí, jen když karanténa <b>neplatí</b>. Úkol chce podmínku otočit operátorem <code>not</code>." }
    ],
    8: [
      { id: "removeidx", task: 1, re: /\.remove\(\s*\d+\s*\)/,
        say: "<code>remove()</code> hledá <b>hodnotu</b>, ne pozici. Co přesně je v seznamu za poškozený záznam?" },
      { id: "assignappend", task: 2, re: /=\s*vzorky\.(append|remove)\(/,
        say: "<code>append()</code> i <code>remove()</code> mění seznam přímo a vracejí <code>None</code>. Když výsledek přiřadíš zpět, seznam ztratíš." },
      { id: "plusstr", task: 2, re: /vzorky\s*(\+=|=\s*vzorky\s*\+)\s*["']/,
        say: "K seznamu nejde přičíst text. Která metoda přidá prvek na konec?" },
      { id: "pocet", task: 3, re: /^\s*pocet\s*=\s*\d+\s*$/,
        say: "Počet napsaný natvrdo nesedí, jakmile se seznam změní. Kterou funkcí Python spočítá prvky sám?" },
      { id: "index1", task: 4, re: /prvni\s*=\s*vzorky\[\s*1\s*\]/,
        say: "Pozor, v Pythonu se indexuje od <b>nuly</b>. Na indexu 1 je až druhý vzorek." },
      { id: "poslkladny", task: 4, re: /posledni\s*=\s*vzorky\[\s*\d+\s*\]/,
        say: "Pevné číslo indexu přestane platit, když se délka seznamu změní. Jak se v Pythonu dostaneš k poslednímu prvku <b>od konce</b>?" },
      { id: "vcelaliteral", task: 5, re: /^\s*ma_vcelu\s*=\s*(True|False)\s*$/,
        say: "Napsat <code>True</code> natvrdo nestačí – co když včela v seznamu chybí? Nech to zjistit operátor <code>in</code>." },
      { id: "vcelahacek", task: 5, raw: true, re: /["']vcela["']\s+(not\s+)?in/,
        say: "V seznamu je „včela“ <b>s háčkem</b>. Pro Python jsou „vcela“ a „včela“ dva různé texty." }
    ],
    9: [
      { id: "range0", task: 1, re: /range\(\s*(0\s*,\s*)?8\s*\)/,
        say: "<code>range(8)</code> dá čísla 0 až 7. Panely se ale číslují od 1. Jak říct, odkud má <code>range</code> začít?" },
      { id: "range18", task: 1, re: /range\(\s*1\s*,\s*8\s*\)/,
        say: "Konec rozsahu se do <code>range</code> nezapočítává – <code>range(1, 8)</code> skončí na 7. Kde má tedy skončit?" },
      { id: "reset", task: 2, fn: c => resetInLoop(c, "celkem"),
        say: "<code>celkem = 0</code> je <b>uvnitř</b> cyklu, takže se součet v každém kole vynuluje. Kam ho přesunout, aby se nastavil jen jednou?" },
      { id: "prepis", task: 2, re: /^\s+celkem\s*=\s*vykon\s*$/,
        say: "Tímhle <code>celkem</code> v každém kole <b>přepíšeš</b> výkonem jednoho panelu. Jak k němu výkon <b>přičíst</b>?" },
      { id: "sum", task: 2, re: /\bsum\(|\.count\(/,
        say: "Funkce <code>sum()</code> a metoda <code>count()</code> by to zvládly, ale úkol je o tom, umět to <b>cyklem</b>. Zkus to bez nich." },
      { id: "reset2", task: 3, fn: c => resetInLoop(c, "nefunkcni"),
        say: "<code>nefunkcni = 0</code> je uvnitř cyklu – počítadlo se pokaždé vynuluje." },
      { id: "noinit", task: 3, fn: c => { const i = c.find(/nefunkcni\s*(\+=|=\s*nefunkcni\s*\+)/); return i && !c.has(/^nefunkcni\s*=\s*0/) ? i : 0; },
        say: "Přičítáš k <code>nefunkcni</code>, ale ta proměnná ještě neexistuje. Co musí stát <b>před</b> cyklem?" }
    ],
    10: [
      { id: "nekonecny", task: 1, fn: c => c.has(/^\s*while\b/) && !c.has(/tlak\s*(-=|=\s*tlak\s*-)/) ? c.find(/^\s*while\b/) : 0,
        say: "Uvnitř cyklu se tlak vůbec nemění, takže podmínka <code>tlak &gt; 100</code> platí navždy. Co se má v každém cyklu stát s tlakem a energií?" },
      { id: "poradi", task: 2, fn: c => { const p = c.find(/^\s+print\(.*Cyklus/, null, true), t = c.find(/tlak\s*(-=|=\s*tlak\s*-)/); return p && t && p < t ? p : 0; },
        say: "Stav vypisuješ ještě <b>před</b> snížením tlaku. Úkol chce vypsat hodnoty už po snížení." },
      { id: "kontrolapozde", task: 3, fn: c => { const k = c.find(/if\s+energie\s*</), e = c.find(/energie\s*(-=|=\s*energie\s*-)/); return k && e && k > e ? k : 0; },
        say: "Kontrola energie je až po jejím snížení. Úkol chce kontrolu na <b>začátku</b> těla cyklu." },
      { id: "le8", task: 3, re: /energie\s*<=\s*8/,
        say: "Zadání říká „méně než 8“. Při přesně 8 jednotkách se ještě čerpá." },
      { id: "nobreak", task: 3, fn: c => { const i = c.find(/Nedostatek energie/, null, true); return i && !c.has(/^\s*break\s*$/) ? i : 0; },
        say: "Hlášení o nedostatku energie vypíšeš, ale cyklus běží dál. Který příkaz cyklus okamžitě ukončí?" }
    ],
    11: [
      { id: "printnotreturn", task: 2, fn: c => inBlockRe(c, "vzdalenost", /^\s+print\(/, "def"),
        say: "Funkce výsledek jen <b>vypíše</b>; kdo ji zavolá, dostane <code>None</code>. Jak funkce hodnotu <b>předá zpět</b>?" },
      { id: "celodel", task: 3, fn: c => inBlockRe(c, "doba_letu", /\/\//, "def"),
        say: "<code>//</code> zahodí desetinnou část. Úkol chce výsledek zaokrouhlit na 1 desetinné místo." },
      { id: "noround", task: 3, fn: c => { const b = c.block("doba_letu", "def"); if (!b) return 0; const i = c.find(/^\s+return\b/, b); return i && !/round\(/.test(c.bare[i - 1]) ? i : 0; },
        say: "Podíl vracíš nezaokrouhlený. Která vestavěná funkce zaokrouhluje – a jak jí řekneš „na 1 desetinné místo“?" },
      { id: "round0", task: 3, re: /round\(\s*[^,()]*\/[^,()]*\)/,
        say: "<code>round()</code> bez druhého argumentu zaokrouhlí na <b>celé</b> číslo. Kolik desetinných míst chceš?" },
      { id: "palivogt", task: 4, re: /palivo\s*>\s*2\s*\*|2\s*\*\s*vzdalenost\s*<\s*palivo/,
        say: "„Aspoň dvojnásobek“ – co když je paliva <b>přesně</b> dvojnásobek? Má funkce vrátit True?" }
    ],
    12: [
      { id: "klic", task: 1, raw: true, re: /katalog\[\s*["']vcela["']\s*\]/,
        say: "Klíč musí sedět <b>přesně</b>, včetně háčků. Jak je včela zapsaná v katalogu nahoře?" },
      { id: "tecka", task: 1, re: /katalog\.(?!get\b|items\b|keys\b|values\b|pop\b|update\b|setdefault\b|append\b)\w+/,
        say: "K hodnotám slovníku se nepřistupuje tečkou. Jaké závorky se používají s klíčem?" },
      { id: "append", task: 2, re: /katalog\.append\(/,
        say: "Slovník nemá <code>append()</code>. Nový klíč vznikne prostým přiřazením do hranatých závorek." },
      { id: "losos", task: 2, raw: true, re: /katalog\[\s*["']losos["']\s*\]\s*=\s*\d/,
        say: "Lososovi hodnotu <b>přepisuješ</b> pevným číslem. Úkol chce ke stávajícímu počtu 3 přičíst – kdyby jich bylo jinak, pořád to musí fungovat." },
      { id: "vlk", task: 3, raw: true, re: /katalog\[\s*["']vlk["']\s*\]/,
        say: "Vlk v katalogu není, takže <code>katalog[\"vlk\"]</code> skončí chybou <code>KeyError</code>. Jak se slovníku zeptat <b>bezpečně</b>, s výchozí hodnotou?" },
      { id: "getnone", task: 3, raw: true, re: /\.get\(\s*["']vlk["']\s*\)/,
        say: "<code>get()</code> bez druhého argumentu vrátí <code>None</code>, ne 0. Co mu ještě předat?" },
      { id: "kluc", task: 4, re: /celkem\s*(\+=|=\s*celkem\s*\+)\s*druh\b/,
        say: "<code>druh</code> je <b>klíč</b> (text), ne počet. Jak se z katalogu dostaneš k hodnotě – nebo jak procházet klíče i hodnoty zároveň?" },
      { id: "reset", task: 4, fn: c => resetInLoop(c, "celkem"),
        say: "<code>celkem = 0</code> je uvnitř cyklu – součet se v každém kole vynuluje." }
    ],
    13: [
      { id: "raisestr", task: 1, re: /raise\s+["']/,
        say: "<code>raise</code> potřebuje <b>výjimku</b>, ne holý text. Jaký typ výjimky chce zadání?" },
      { id: "returnexc", task: 1, re: /return\s+ValueError/,
        say: "Výjimku <b>vracíš</b> jako obyčejnou hodnotu – nic se nestane. Výjimka se <b>vyvolává</b> jiným příkazem." },
      { id: "andrange", task: 1, re: /vykon\s*<\s*0\s+and\s+vykon\s*>\s*100/,
        say: "Výkon nemůže být zároveň menší než 0 <b>a</b> větší než 100. Stačí, když platí jedno z toho." },
      { id: "trymimo", task: 2, fn: c => {
          const t = c.find(/^\s+try\s*:/), e = c.find(/^\s+except\b/), call = c.find(/^(?!\s*def\b).*nastav_stit\(/);
          if (!t || !e || !call) return 0;
          return call < t || call > e ? call : 0;
        }, say: "Volání <code>nastav_stit()</code> je <b>mimo</b> blok <code>try</code>. ValueError z něj proto program pořád shodí. Co všechno má být uvnitř <code>try</code>?" },
      { id: "bareexcept", task: 2, re: /^\s*except\s*:/,
        say: "Holé <code>except:</code> chytí úplně všechno, i chyby, o kterých bys chtěl vědět. Úkol chce zachytit konkrétně <code>ValueError</code> a uložit si ji do proměnné." },
      { id: "uspesne", task: 3, fn: c => c.has(/^\s+try\s*:/) && !c.has(/uspesne\s*(\+=|=\s*uspesne\s*\+)/) ? c.find(/^\s+try\s*:/) : 0,
        say: "Počítadlo <code>uspesne</code> se nikde nezvyšuje. Kam patří, aby se započítaly jen příkazy, které prošly?" },
      { id: "sest", task: 3, raw: true, re: /print\(.*\bz\s+6\b/,
        say: "Počet příkazů máš natvrdo. Kdyby jich přišlo víc, nesedělo by to – nech ho spočítat funkcí." }
    ],
    14: [
      { id: "trida", task: 1, re: /^\s*(alfa|beta)\s*=\s*Dron\s*$/,
        say: "Bez závorek je v proměnné jen <b>plán</b> (třída), ne vyrobený dron. Co se s třídou musí udělat, aby vznikl objekt?" },
      { id: "hlaseni", task: 3, re: /\.hlaseni\b(?!\s*\()/,
        say: "Bez závorek metodu nevoláš – vypíše se jen něco jako „bound method“. Co chybí?" },
      { id: "vybitself", task: 4, fn: c => inBlockRe(c, "je_vybity", /(^|[^.\w])baterie\b/, "def"),
        say: "Uvnitř metody se k baterii dronu dostaneš jen přes <code>self</code>. Samotné <code>baterie</code> Python nezná." },
      { id: "le20", task: 4, fn: c => inBlockRe(c, "je_vybity", /<=\s*20/, "def"),
        say: "„Pod 20 %“ – je dron s přesně 20 % vybitý?" },
      { id: "venku", task: 4, re: /^def\s+je_vybity/,
        say: "Metoda <code>je_vybity</code> je napsaná mimo třídu. Aby patřila dronu, musí být <b>odsazená</b> uvnitř <code>class Dron</code>." },
      { id: "betaargs", task: 2, fn: c => !c.has(/def\s+__init__/) ? c.find(/Dron\(\s*["']/, null, true) : 0,
        say: "Třída <code>Dron</code> zatím nemá konstruktor s parametry, takže jí jméno a baterii při výrobě předat nejde. Udělej to stejně jako u alfy." }
    ],
    15: [
      { id: "lokalni", task: 1, re: /^\s+nazev\s*=\s*nazev\s*$/,
        say: "Takhle ukládáš název do <b>lokální</b> proměnné, která po skončení <code>__init__</code> zmizí. Jak se zapisuje atribut, který si objekt zapamatuje?" },
      { id: "bezself", task: 2, fn: c => inBlockRe(c, "vyrob", /^\s+(material|vyrobeno)\b|[^.\w](material|vyrobeno)\s*(-=|<|>|\.append)/, "def"),
        say: "Uvnitř metody pracuješ s <code>material</code>/<code>vyrobeno</code> bez <code>self.</code> – to nejsou atributy fabrikátoru." },
      { id: "vic", task: 2, fn: c => inBlockRe(c, "vyrob", /self\.material\s*>\s*spotreba|spotreba\s*<\s*self\.material/, "def"),
        say: "„Aspoň tolik, kolik je spotřeba“ – co když je materiálu <b>přesně</b> tolik? Má výroba proběhnout?" },
      { id: "seznam", task: 3, raw: true, re: /vyrobeno\s+\{self\.vyrobeno\}/,
        say: "Do textu vkládáš celý seznam. Stav chce jen <b>počet</b> vyrobených předmětů." },
      { id: "stavprint", task: 3, fn: c => inBlockRe(c, "stav", /^\s+print\(/, "def"),
        say: "<code>stav()</code> má text <b>vrátit</b>, ne vypsat – vypisuje ho až kód dole." }
    ],
    16: [
      { id: "verejny", task: 1, fn: c => inBlockRe(c, "__init__", /self\.vykon\s*=/, "def"),
        say: "Výkon se pořád ukládá do veřejného <code>self.vykon</code>. Úkol chce chráněný atribut – jak se v Pythonu označuje, že je „jen pro vnitřní použití“?" },
      { id: "rekurze", task: 2, fn: c => {
          for (let i = 0; i < c.bare.length; i++) if (/@property/.test(c.bare[i])) {
            const b = c.block("vykon", "def"); if (b) return c.find(/return\s+self\.vykon\b/, b);
          }
          return 0;
        }, say: "Vlastnost <code>vykon</code> vrací <code>self.vykon</code> – tedy sama sebe, a to donekonečna (RecursionError). Ze kterého atributu má číst?" },
      { id: "setrek", task: 3, fn: c => { const s = c.find(/@vykon\.setter/); if (!s) return 0; for (let i = s; i < Math.min(s + 8, c.bare.length); i++) if (/self\.vykon\s*=(?!=)/.test(c.bare[i])) return i + 1; return 0; },
        say: "Setter ukládá do <code>self.vykon</code>, čímž zavolá sám sebe. Kam má hodnotu uložit?" },
      { id: "nosetter", task: 3, fn: c => c.has(/@property/) && !c.has(/@vykon\.setter/) && (c.bare.filter(l => /def\s+vykon\b/.test(l)).length > 1) ? c.find(/def\s+vykon\b/) : 0,
        say: "Máš dvě metody <code>vykon</code>, ale druhá nemá dekorátor setteru. Jak Pythonu řekneš, že je to <code>vykon</code> pro zápis?" },
      { id: "andrange", task: 3, re: /<\s*0\s+and\s+\w+\s*>/,
        say: "Hodnota nemůže být zároveň pod 0 <b>a</b> nad maximem. Stačí jedno z toho." },
      { id: "sto", task: 3, re: /hodnota\s*>\s*100\b/,
        say: "Maximum máš natvrdo 100. Úkol chce použít konstantu třídy – kdyby se reaktor vylepšil, změní se jen na jednom místě." },
      { id: "obchazi", task: 4, fn: c => inBlockRe(c, "zvys", /self\._vykon\s*(\+=|=)/, "def"),
        say: "<code>zvys()</code> zapisuje přímo do <code>_vykon</code>, a tím <b>obchází</b> kontrolu v setteru. Přes co má zvyšovat?" }
    ],
    17: [
      { id: "nedeli", task: 1, re: /^\s*class\s+Senzor\s*:/,
        say: "<code>Senzor</code> zatím z ničeho nedědí. Jak se v hlavičce třídy zapisuje rodič?" },
      { id: "superself", task: 1, re: /super\(\)\.__init__\(\s*self\b/,
        say: "<code>super()</code> předá <code>self</code> sám – ty mu dáváš jen zbývající argumenty." },
      { id: "superbez", task: 1, re: /\bsuper\.\w+/,
        say: "<code>super</code> je funkce – co za ní musí být, než se zavolá metoda rodiče?" },
      { id: "nopopissuper", task: 2, fn: c => c.has(/class\s+Senzor\s*\(\s*Modul/) && !c.has(/super\(\)\.popis\(\)/) ? c.find(/def\s+popis/, c.block("Senzor", "class")) : 0,
        say: "Popis teď skládáš celý znovu. Úkol chce převzít rodičovský popis přes <code>super()</code> a k němu jen něco připojit." },
      { id: "plusnum", task: 2, re: /\+\s*self\.(dosah|tah)\b/,
        say: "K textu nejde přičíst číslo. Jak číslo vložit do textu? (f-string nebo převod na text)" },
      { id: "motor", task: 3, re: /^\s*class\s+Motor\s*:/,
        say: "<code>Motor</code> má být potomkem <code>Modul</code>, jinak nezdědí zapínání ani popis." }
    ],
    18: [
      { id: "noabc", task: 1, re: /^\s*class\s+Zarizeni\s*:/,
        say: "<code>Zarizeni</code> ještě nedědí z <code>ABC</code>, takže ji pořád jde vyrobit." },
      { id: "dekorator", task: 1, re: /^\s*abstractmethod\s*$/,
        say: "Dekorátor se píše se zavináčem na samostatném řádku nad metodou." },
      { id: "malodek", task: 1, fn: c => { const b = c.block("Zarizeni", "class"); if (!b || !c.has(/class\s+Zarizeni\s*\(\s*ABC/)) return 0; const n = b.filter(i => /@abstractmethod/.test(c.bare[i])).length; return n && n < 2 ? b[0] + 1 : 0; },
        say: "Protokol má dvě povinné metody, ale jako abstraktní je označená jen jedna." },
      { id: "strnum", task: 2, raw: true, re: /return\s+["']\d+["']/,
        say: "Spotřeba v uvozovkách je text. Má to být číslo." },
      { id: "antenasuper", task: 3, fn: c => { const b = c.block("Antena", "class"); if (!b) return 0; const i = c.find(/def\s+__init__/, b); return i && !c.has(/super\(\)\.__init__/, b) ? i : 0; },
        say: "Konstruktor <code>Antena</code> neuloží název – o ten se stará rodič. Jak ho zavoláš?" },
      { id: "signal", task: 3, re: /signal\s*>\s*50/,
        say: "„Aspoň 50“ – je anténa se signálem přesně 50 v pořádku?" },
      { id: "antenadedi", task: 3, re: /^\s*class\s+Antena\s*:/,
        say: "<code>Antena</code> musí být potomkem <code>Zarizeni</code>, jinak protokol nesplňuje." }
    ],
    19: [
      { id: "jmeno", task: 1, re: /def\s+(teplota|radiace_msv)\s*\(/,
        say: "Rozhraní <code>Senzor</code> chce, aby každý senzor vracel hodnotu stejnou metodou. Jak se ta metoda v rozhraní jmenuje?" },
      { id: "norma", task: 2, re: /95\s*<\s*self\._?tlak|self\._?tlak\s*<\s*105/,
        say: "Norma 95 až 105 je <b>včetně</b>. Projde barometr s tlakem přesně 95?" },
      { id: "typ", task: 3, re: /\btype\(\s*s\s*\)|isinstance\(/,
        say: "Polymorfismus znamená, že se <b>neptáš</b>, jaký senzor to je. Každý ví sám, jak se vypsat – kterou společnou metodu má?" },
      { id: "retloop", task: 4, fn: c => returnInLoop(c, "kontrola"),
        say: "<code>return</code> je uvnitř cyklu, takže funkce skončí hned u prvního senzoru. Kde má být?" },
      { id: "obj", task: 4, fn: c => inBlockRe(c, "kontrola", /\.append\(\s*s\s*\)/, "def"),
        say: "Do výsledku přidáváš celý objekt senzoru. Úkol chce seznam <b>názvů</b>." },
      { id: "normabez", task: 4, re: /\.v_norme\b(?!\s*\()/,
        say: "Bez závorek metodu nevoláš – a samotná metoda je pro <code>if</code> vždycky „pravda“." },
      { id: "printkontrola", task: 4, fn: c => inBlockRe(c, "kontrola", /^\s+print\(/, "def"),
        say: "Funkce má seznam <b>vrátit</b>, ne vypsat – vypisuje ho až kód dole." }
    ],
    20: [
      { id: "strprint", task: 1, fn: c => inBlockRe(c, "__str__", /^\s+print\(/, "def"),
        say: "<code>__str__</code> musí text <b>vrátit</b>. Když ho jen vypíše, <code>print(system)</code> spadne s TypeError." },
      { id: "lenlist", task: 2, fn: c => inBlockRe(c, "__len__", /return\s+self\.systemy\s*$/, "def"),
        say: "<code>__len__</code> musí vrátit <b>číslo</b>, ne seznam." },
      { id: "round", task: 3, fn: c => { const i = c.find(/\/\s*len\(/); return i && !/round\(/.test(c.bare[i - 1]) ? i : 0; },
        say: "Průměr vychází desetinný. Úkol chce zaokrouhlit na celé číslo – kterou funkcí?" },
      { id: "celodel", task: 3, re: /\/\/\s*len\(/,
        say: "<code>//</code> zaokrouhluje vždy <b>dolů</b>. Úkol chce běžné zaokrouhlení funkcí <code>round()</code>." },
      { id: "eqrek", task: 4, re: /return\s+self\s*==\s*\w+\s*$/,
        say: "<code>self == jiny</code> uvnitř <code>__eq__</code> zavolá znovu <code>__eq__</code> – donekonečna. Co přesně mají dva systémy mít stejné?" },
      { id: "noin", task: 4, fn: c => c.has(/def\s+__eq__/) && c.block("pridej", "def") && !c.has(/\bin\s+self\.systemy/, c.block("pridej", "def")) ? c.find(/def\s+pridej/) : 0,
        say: "<code>__eq__</code> už máš, ale <code>pridej</code> zatím nekontroluje, jestli systém v jádře už je. Který operátor to u seznamu zjistí?" }
    ],
    21: [
      { id: "bezself", task: 1, fn: c => inBlockRe(c, "skore", /(^|[^.\w])(voda|teplota|radiace)\b/, "def"),
        say: "Ve <code>skore()</code> používáš atributy bez <code>self.</code> – tak je Python nenajde." },
      { id: "abs", task: 1, fn: c => { const b = c.block("skore", "def"); if (!b) return 0; const i = c.find(/teplota\s*-\s*20/, b); return i && !/abs\(/.test(c.bare[i - 1]) ? i : 0; },
        say: "Odchylka od 20 °C má být <b>kladná</b>, ať je teplota vyšší, nebo nižší. Která funkce dělá z čísla jeho absolutní hodnotu?" },
      { id: "round", task: 1, fn: c => { const b = c.block("skore", "def"); if (!b) return 0; const i = c.find(/^\s+return\b/, b); return i && /voda/.test(c.bare[i - 1]) && !/round\(/.test(c.bare[i - 1]) ? i : 0; },
        say: "Skóre má být zaokrouhlené na 1 desetinné místo." },
      { id: "max", task: 2, re: /\bmax\(/,
        say: "Úkol chce najít nejlepší lokalitu <b>cyklem</b>, bez <code>max()</code>." },
      { id: "nula", task: 2, fn: c => inBlockRe(c, "vyber_nejlepsi", /^\s+\w+\s*=\s*0\s*$/, "def"),
        say: "Začínáš s nulou. Co když budou mít všechny lokality <b>záporné</b> skóre? Čím je lepší začít?" },
      { id: "retloop", task: 2, fn: c => returnInLoop(c, "vyber_nejlepsi"),
        say: "<code>return</code> uvnitř cyklu ukončí hledání hned v prvním kole." },
      { id: "skorebez", task: 2, re: /\.skore\b(?!\s*\()/,
        say: "<code>skore</code> je metoda – bez závorek ji nezavoláš a porovnáváš samotnou funkci." },
      { id: "printraise", task: 3, fn: c => inBlockRe(c, "pristan", /print\(.*Nedostatek/, "def", true),
        say: "Nedostatek paliva jen <b>vypíšeš</b>, ale manévr pokračuje. Zadání chce vyvolat výjimku." },
      { id: "ge", task: 3, re: /spotreba\s*>=\s*self\._?palivo/,
        say: "„Převyšuje“ znamená víc než palivo. Smí loď přistát, když spotřeba přesně odpovídá palivu?" },
      { id: "property", task: 3, re: /self\.palivo\s*(-=|=)/,
        say: "<code>palivo</code> je vlastnost jen pro čtení (nemá setter), takže do ní zapsat nejde. Který atribut ukrývá skutečnou hodnotu?" },
      { id: "strprint", task: 4, fn: c => inBlockRe(c, "__str__", /^\s+print\(/, "def"),
        say: "<code>__str__</code> musí text <b>vrátit</b>, ne vypsat." }
    ]
  };

  /** Najde typické omyly v kódu. Vrací [{ id, task, line, lineText, say }] – nejdřív omyly levelu. */
  function detect(levelId, code) {
    const c = prepare(code), found = [];
    for (const r of [...(L[levelId] || []), ...GLOBAL]) {
      let line = 0;
      try { line = r.fn ? r.fn(c) : c.find(r.re, null, r.raw); } catch (e) { line = 0; }
      if (line) found.push({ id: (L[levelId] || []).includes(r) ? `${levelId}-${r.id}` : r.id, task: r.task || null,
        line, lineText: (c.lines[line - 1] || "").trim(), say: r.say });
    }
    return found;
  }

  return { detect, _rules: L, _global: GLOBAL };
})();
