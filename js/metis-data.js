/* =========================================================
   MÉTIS · Μῆτις — znalosti palubní AI
   GLOSSARY  – vysvětlení pojmů (k: klíčová slova bez diakritiky,
               "=slovo" = přesná shoda, "~slovo" = obecné slovo s malou
               vahou, jinak začátek slova;
               klíč se symbolem se hledá kdekoli v textu)
   LEVELS    – ke každému úkolu levelu jedna navádějící otázka (q)
               a pojmy (c), které s ním souvisejí.
   Žádný text NESMÍ prozradit hotové řešení – to má jen Nápověda.
   ========================================================= */
window.HEKATE = window.HEKATE || {};

HEKATE.MetisData = {
  GLOSSARY: [
    /* ---------- základy ---------- */
    { id: "print", t: "print()", k: ["print", "vypis", "vypsat", "vypise", "vypisuj"],
      x: "Funkce <code>print()</code> vypíše do terminálu to, co dostane v závorkách. Každé volání = jeden řádek výstupu. Víc hodnot odděl čárkou, Python mezi ně dá mezeru.",
      e: 'print("Dobrý den")\nprint("Rychlost:", 12)' },
    { id: "retezec", t: "řetězec (text)", k: ["retez", "string", "=str", "uvozovk", "~text"],
      x: "Text je v Pythonu <b>řetězec</b> a musí být v uvozovkách <code>\"…\"</code> nebo <code>'…'</code>. Bez nich Python považuje slovo za jméno proměnné nebo funkce.",
      e: 'jmeno = "Orion"     # řetězec\nprint(jmeno)' },
    { id: "komentar", t: "komentář", k: ["komentar", "#"],
      x: "Vše za <code>#</code> do konce řádku je komentář. Python ho přeskočí, slouží jen lidem.",
      e: "# tohle Python ignoruje\nprint(1)  # i tohle" },
    { id: "promenna", t: "proměnná", k: ["promenn", "variable", "jmeno promenne", "nazev promenne"],
      x: "Proměnná je pojmenovaná „krabička“ na hodnotu. Vznikne přiřazením <code>jmeno = hodnota</code>. Jméno nesmí začínat číslicí ani obsahovat mezeru a velikost písmen hraje roli. Proměnnou lze použít až <b>po</b> řádku, kde vznikla.",
      e: "rychlost = 12\nrychlost_max = 30\nprint(rychlost)" },
    { id: "prirazeni", t: "přiřazení a změna hodnoty", k: ["prirazen", "+=", "-=", "zvys", "sniz", "pricist", "pricte", "odecist"],
      x: "<code>=</code> uloží hodnotu z pravé strany do proměnné vlevo. Python nejdřív spočítá pravou stranu, proto funguje <code>x = x + 1</code>. Zkratky: <code>x += 1</code>, <code>x -= 3</code>.",
      e: "body = 10\nbody = body + 5   # 15\nbody += 1         # 16" },
    { id: "typy", t: "datové typy", k: ["datov", "~typ", "=type", "=int", "=float", "=bool", "cele cislo", "desetinn"],
      x: "Základní typy: <code>int</code> (celé číslo), <code>float</code> (desetinné, s tečkou), <code>str</code> (text), <code>bool</code> (<code>True</code>/<code>False</code>). Typ zjistíš funkcí <code>type(hodnota)</code>.",
      e: 'type(7)      # int\ntype(7.5)    # float\ntype("7")    # str' },
    { id: "prevod", t: "převod typů", k: ["prevod", "prevest", "pretyp", "int(", "float(", "str("],
      x: "Text s číslem není číslo: <code>\"2\" + \"3\"</code> dá <code>\"23\"</code>. Převod: <code>int(\"…\")</code> na celé číslo, <code>float(\"…\")</code> na desetinné, <code>str(…)</code> na text.",
      e: 'a = "4"\nprint(int(a) * 2)    # 8\nprint(float("0.5"))  # 0.5' },
    { id: "bool", t: "logická hodnota bool", k: ["=true", "=false", "logick hodnot", "pravda", "nepravda", "boolean"],
      x: "<code>True</code> a <code>False</code> se píšou <b>bez uvozovek</b> a s velkým písmenem. <code>\"True\"</code> v uvozovkách je obyčejný text.",
      e: "zapnuto = True\nprint(type(zapnuto))  # bool" },
    { id: "operatory", t: "aritmetické operátory", k: ["operator", "//", "**", "%", "deleni", "delit", "zbytek", "mocnin", "zavork", "priorit", "nasob", "scitan", "odcitan"],
      x: "<code>+ - * /</code> jako v matematice (<code>/</code> dává vždy desetinné číslo). <code>//</code> celočíselné dělení, <code>%</code> zbytek po dělení, <code>**</code> mocnina. Násobení a dělení má přednost, jinak se počítá zleva; pořadí změníš závorkami.",
      e: "17 // 5    # 3\n17 % 5     # 2\n3 ** 2     # 9\n10 - (2 + 3)  # 5" },
    { id: "metody_retezce", t: "metody řetězce", k: ["strip", "upper", "lower", "metod retez", "velka pismen", "mala pismen", "mezer na okraj"],
      x: "Řetězce mají metody volané tečkou: <code>strip()</code> odstraní mezery na okrajích, <code>upper()</code>/<code>lower()</code> převedou na velká/malá písmena. Vracejí <b>nový</b> řetězec a dají se řetězit.",
      e: 'slovo = "  ahoj "\nprint(slovo.strip().upper())   # AHOJ' },
    { id: "len", t: "len()", k: ["=len", "delk", "pocet znak", "pocet prvk", "kolik prvk"],
      x: "<code>len(x)</code> vrátí délku: počet znaků řetězce, prvků seznamu nebo klíčů slovníku. Je lepší než psát číslo ručně – funguje i když se data změní.",
      e: 'len("Hekaté")     # 6\nlen([3, 1, 2])   # 3' },
    { id: "index", t: "indexy", k: ["index", "~pozic", "zaporn", "posledni prvek", "prvni prvek", "[0]", "[-1]"],
      x: "Prvky se číslují <b>od nuly</b>: první je <code>x[0]</code>. Záporný index počítá od konce: <code>x[-1]</code> je poslední prvek.",
      e: 'slovo = "ORION"\nslovo[0]    # "O"\nslovo[-1]   # "N"' },
    { id: "rez", t: "řez [od:do]", k: ["=rez", "rezu", "rezem", "vyriznout", "vyrizn", "slice", "[od:do]", "podretez"],
      x: "<code>x[od:do]</code> vrátí kousek od indexu <i>od</i> po index <i>do</i>, ale <b>bez</b> prvku na pozici <i>do</i>. Délka řezu je tedy <code>do − od</code>.",
      e: 'kod = "ABCDEFG"\nkod[2:5]    # "CDE"' },
    { id: "fstring", t: "f-string", k: ["f-string", "fstring", "f string", "formatov", "dosadit", "slozen zavork", "{", "dosazen"],
      x: "Napíšeš-li před uvozovky písmeno <code>f</code>, Python do <code>{…}</code> uvnitř textu dosadí hodnoty proměnných nebo výrazů.",
      e: 'x = 3\nprint(f"Mám {x} jablka, dvojnásobek je {x * 2}")' },

    /* ---------- podmínky ---------- */
    { id: "if", t: "podmínka if / elif / else", k: ["=if", "elif", "=else", "podmink", "vetev", "vetve", "rozhodnut"],
      x: "<code>if podmínka:</code> provede odsazený blok, jen když podmínka platí. <code>elif</code> zkusí další podmínku, <code>else:</code> nastane, když žádná neplatila. Za každou hlavičkou je <b>dvojtečka</b> a blok je odsazený o 4 mezery.",
      e: 'if rychlost > 30:\n    print("Zpomal")\nelif rychlost < 10:\n    print("Přidej")\nelse:\n    print("OK")' },
    { id: "porovnani", t: "porovnávání", k: ["porovna", "==", "!=", "<=", ">=", "~vetsi", "~mensi", "~rovna", "vcetne"],
      x: "<code>==</code> rovná se (jedno <code>=</code> je přiřazení!), <code>!=</code> nerovná se, <code>&lt; &gt;</code> ostře menší/větší, <code>&lt;= &gt;=</code> včetně hranice. Python umí i řetězit: <code>1 &lt;= x &lt;= 9</code>.",
      e: "5 < 5     # False\n5 <= 5    # True\n1 <= 3 <= 9   # True" },
    { id: "odsazeni", t: "odsazení", k: ["odsaz", "indent", "~mezer", "=tab", "tabulator", "~blok"],
      x: "Python pozná, co patří do bloku (pod <code>if</code>, <code>for</code>, <code>def</code>, <code>class</code>…), podle <b>odsazení</b> – 4 mezery. Řádky jednoho bloku musí být odsazené stejně.",
      e: 'if True:\n    print("v bloku")\nprint("mimo blok")' },
    { id: "logicke", t: "and / or / not", k: ["=and", "=or", "=not", "logick operator", "slozen podmink", "obe podminky", "vsechny podminky", "aspon jedn"],
      x: "<code>a and b</code> platí, jen když platí <b>obě</b>. <code>a or b</code> platí, když platí <b>aspoň jedna</b>. <code>not a</code> výsledek obrátí.",
      e: "True and False   # False\nTrue or False    # True\nnot True         # False" },

    /* ---------- seznamy a cykly ---------- */
    { id: "seznam", t: "seznam (list)", k: ["seznam", "=list", "pole"],
      x: "Seznam je uspořádaná řada hodnot v hranatých závorkách. Prvky čteš indexem, délku zjistíš <code>len()</code>, měnit ho můžeš metodami.",
      e: 'planety = ["Merkur", "Venuše"]\nprint(planety[0])' },
    { id: "metody_seznamu", t: "append() a remove()", k: ["append", "remove", "pridat do seznamu", "odebrat", "odstranit", "smazat ze seznamu"],
      x: "<code>seznam.append(x)</code> přidá <code>x</code> na konec. <code>seznam.remove(x)</code> odstraní první výskyt <code>x</code>. Volají se tečkou za jménem seznamu.",
      e: 'barvy = ["modrá"]\nbarvy.append("zelená")\nbarvy.remove("modrá")' },
    { id: "in", t: "operátor in", k: ["=in", "obsahuje", "je v seznamu", "je ve slovniku", "nachazi"],
      x: "<code>x in kolekce</code> vrátí <code>True</code>, když je <code>x</code> v seznamu (u slovníku: mezi klíči, u řetězce: jako podřetězec).",
      e: '"Mars" in ["Země", "Mars"]   # True' },
    { id: "for", t: "cyklus for", k: ["=for", "=foru", "=forem", "~cyklus", "~cyklem", "~cyklu", "~smycka", "opakov", "~projit", "~prochaz"],
      x: "<code>for prvek in kolekce:</code> projde postupně všechny prvky; odsazený blok se provede pro každý z nich.",
      e: 'for jmeno in ["Ió", "Europa"]:\n    print(jmeno)' },
    { id: "range", t: "range()", k: ["range", "rozsah", "od 1", "od jedn", "od nul"],
      x: "<code>range(n)</code> dává čísla <code>0 … n−1</code>. <code>range(a, b)</code> dává <code>a … b−1</code> – horní mez se <b>nezapočítá</b>.",
      e: "for i in range(2, 5):\n    print(i)    # 2, 3, 4" },
    { id: "stradac", t: "střadač a počítadlo", k: ["stradac", "soucet", "secist", "secti", "pocitadl", "spocitat", "spocita", "celkem", "prumer", "nascitat"],
      x: "Střadač: <b>před</b> cyklem nastav proměnnou na začáteční hodnotu (0 nebo prázdný seznam), <b>v</b> cyklu k ní přičítej. Počítadlo je totéž, jen přičítá 1, když platí podmínka.",
      e: "soucet = 0\nfor x in [4, 5, 6]:\n    soucet += x\nprint(soucet)   # 15" },
    { id: "while", t: "cyklus while", k: ["while", "dokud"],
      x: "<code>while podmínka:</code> opakuje blok, <b>dokud</b> podmínka platí. Uvnitř se musí něco měnit, jinak se cyklus nikdy nezastaví.",
      e: "n = 3\nwhile n > 0:\n    print(n)\n    n -= 1" },
    { id: "nekonecny", t: "nekonečný cyklus", k: ["nekonecn", "zacykl", "porad bezi", "nekonci", "steplimit", "prilis dlouho"],
      x: "Cyklus je nekonečný, když jeho podmínka platí pořád – typicky se v těle cyklu nemění proměnná, kterou podmínka testuje. Palubní počítač takový program zastaví.",
      e: "x = 5\nwhile x > 0:\n    x -= 1   # bez tohoto řádku by cyklus nikdy neskončil" },
    { id: "break", t: "break", k: ["break", "ukoncit cyklus", "ukonci cyklus", "vyskocit", "prerusit"],
      x: "<code>break</code> okamžitě ukončí nejbližší cyklus a program pokračuje za ním.",
      e: "for x in range(10):\n    if x == 3:\n        break\n    print(x)   # 0, 1, 2" },

    /* ---------- funkce ---------- */
    { id: "funkce", t: "funkce (def)", k: ["funkc", "=def", "definic funkc", "zavolat", "volani", "zavolej"],
      x: "<code>def jmeno(parametry):</code> definuje funkci, odsazené tělo je její obsah. Funkce se provede až při <b>zavolání</b> <code>jmeno(…)</code> – se závorkami.",
      e: 'def pozdrav(kdo):\n    print("Ahoj,", kdo)\n\npozdrav("Ió")' },
    { id: "parametr", t: "parametry a argumenty", k: ["parametr", "argument"],
      x: "Parametry jsou jména v závorkách definice funkce. Při volání do nich Python dosadí argumenty – hodnoty, které funkci předáš.",
      e: "def soucin(a, b):\n    return a * b\n\nsoucin(3, 4)   # a=3, b=4" },
    { id: "return", t: "return vs. print", k: ["return", "vrati", "vratit", "vraci", "navratov", "none"],
      x: "<code>return</code> pošle výsledek zpět volajícímu – ten s ním může dál počítat. <code>print</code> jen něco vypíše; funkce bez <code>return</code> vrací <code>None</code>. Porovnání samo je výraz, takže jde vrátit přímo: <code>return a &gt; b</code>.",
      e: "def dvakrat(x):\n    return x * 2\n\nvysledek = dvakrat(5) + 1   # 11" },
    { id: "round", t: "round()", k: ["round", "zaokrouhl"],
      x: "<code>round(x, n)</code> zaokrouhlí na <code>n</code> desetinných míst, <code>round(x)</code> na celé číslo. <code>//</code> není zaokrouhlení – jen useknutí dolů.",
      e: "round(3.14159, 2)   # 3.14\nround(2.7)          # 3" },
    { id: "abs", t: "abs()", k: ["=abs", "absolutn"],
      x: "<code>abs(x)</code> vrátí absolutní hodnotu – vzdálenost od nuly, vždy nezápornou.",
      e: "abs(-7)   # 7\nabs(7)    # 7" },
    { id: "maximum", t: "hledání maxima", k: ["maxim", "nejvets", "nejlepsi", "nejvyss", "=max", "minim"],
      x: "Hledání maxima cyklem: na začátku si zapamatuj <b>první prvek</b> (ne nulu – hodnoty mohou být záporné). Pak projdi všechny a když najdeš lepší, zapamatuj si ho místo původního.",
      e: "cisla = [-5, -2, -9]\nnej = cisla[0]\nfor c in cisla:\n    if c > nej:\n        nej = c\nprint(nej)   # -2" },

    /* ---------- slovníky ---------- */
    { id: "slovnik", t: "slovník (dict)", k: ["slovnik", "=dict", "klic", "klice"],
      x: "Slovník páruje <b>klíč → hodnota</b>: <code>{\"a\": 1}</code>. Hodnotu čteš <code>d[klic]</code>, nový pár přidáš <code>d[klic] = hodnota</code>. Klíč musí sedět přesně, včetně diakritiky.",
      e: 'vek = {"Ió": 12}\nvek["Europa"] = 9\nprint(vek["Ió"])' },
    { id: "get", t: "get()", k: ["=get", "bezpecn", "nespadl", "nespadne", "vychozi hodnot", "neexistuj"],
      x: "<code>d.get(klic, nahrada)</code> vrátí hodnotu, a když klíč ve slovníku není, vrátí <code>nahrada</code> místo pádu programu s <code>KeyError</code>.",
      e: 'ceny = {"čaj": 30}\nceny.get("káva", 0)   # 0' },
    { id: "items", t: "items()", k: ["items", "projit slovnik", "klic i hodnot", "klice a hodnot"],
      x: "<code>for klic, hodnota in d.items():</code> projde slovník a v každém kroku dostaneš klíč i hodnotu najednou.",
      e: 'for jmeno, vek in {"Ió": 12}.items():\n    print(jmeno, vek)' },

    /* ---------- výjimky ---------- */
    { id: "vyjimka", t: "výjimky: try / except", k: ["vyjimk", "=try", "except", "osetrit", "osetren", "zachytit", "nespadl"],
      x: "Kód, který může selhat, dej do <code>try:</code>. Když nastane chyba, Python skočí do <code>except TypChyby as e:</code> a program pokračuje. <code>e</code> nese text chyby. Co je v <code>try</code> za chybným řádkem, se přeskočí.",
      e: 'try:\n    x = int("abc")\nexcept ValueError as e:\n    print("Chyba:", e)' },
    { id: "raise", t: "raise", k: ["raise", "vyvolat", "vyvolej", "vyhodit"],
      x: "<code>raise ValueError(\"text\")</code> úmyslně vyvolá výjimku – tak funkce oznámí, že dostala nesmyslná data. Za <code>raise</code> se už nic v bloku neprovede.",
      e: 'def odmocnina(x):\n    if x < 0:\n        raise ValueError("Záporné číslo")\n    return x ** 0.5' },

    /* ---------- objekty ---------- */
    { id: "trida", t: "třída (class)", k: ["trid", "=class", "~plan", "sablon"],
      x: "Třída je <b>plán</b> pro výrobu objektů: říká, jaká data (atributy) a schopnosti (metody) budou mít. Sama o sobě nic nevyrobí.",
      e: 'class Pes:\n    def stekni(self):\n        print("Haf")' },
    { id: "objekt", t: "objekt (instance)", k: ["objekt", "instanc", "vyrobit", "vyrob", "vytvorit objekt"],
      x: "Objekt vyrobíš <b>zavoláním</b> třídy se závorkami: <code>a = Pes()</code>. Bez závorek (<code>a = Pes</code>) jen dáš plánu další jméno. Každý objekt má svá vlastní data.",
      e: "rex = Pes()\nalik = Pes()   # dva různé objekty" },
    { id: "atribut", t: "atribut", k: ["atribut", "vlastnost objektu", "data objektu"],
      x: "Atribut je proměnná patřící objektu: <code>objekt.jmeno</code>. Uvnitř metod se píše <code>self.jmeno</code>.",
      e: 'rex = Pes()\nrex.jmeno = "Rex"\nprint(rex.jmeno)' },
    { id: "metoda", t: "metoda", k: ["metod", "zavolat metodu"],
      x: "Metoda je funkce uvnitř třídy. Volá se na objektu tečkou a <b>se závorkami</b>: <code>rex.stekni()</code>. Prvním parametrem v definici je vždy <code>self</code>.",
      e: "class Pes:\n    def stekni(self):\n        return \"Haf\"\n\nPes().stekni()" },
    { id: "self", t: "self", k: ["=self"],
      x: "<code>self</code> je objekt, na kterém se metoda právě volá. Přes něj metoda čte a mění <b>jeho</b> atributy: <code>self.baterie</code>. Bez <code>self.</code> by šlo jen o lokální proměnnou, která po skončení metody zmizí.",
      e: "class Lampa:\n    def zapni(self):\n        self.sviti = True" },
    { id: "init", t: "konstruktor __init__", k: ["__init__", "=init", "konstruktor"],
      x: "<code>__init__</code> se zavolá automaticky při výrobě objektu. Typicky uloží parametry do atributů: <code>self.x = x</code>. Argumenty předáš při výrobě: <code>Trida(…)</code>.",
      e: "class Bod:\n    def __init__(self, x, y):\n        self.x = x\n        self.y = y\n\nb = Bod(1, 2)" },
    { id: "zapouzdreni", t: "zapouzdření", k: ["zapouzdr", "podtrzitk", "chranen", "soukrom", "_atribut"],
      x: "Atribut začínající podtržítkem (<code>self._x</code>) je dohoda: „vnitřní, zvenku nesahat“. Přístup ven se pak řídí metodami nebo vlastnostmi, které mohou hodnotu kontrolovat.",
      e: "class Ucet:\n    def __init__(self):\n        self._zustatek = 0" },
    { id: "property", t: "@property a setter", k: ["property", "setter", "dekorator", "@"],
      x: "<code>@property</code> nad metodou z ní udělá vlastnost, kterou čteš bez závorek. <code>@jmeno.setter</code> nad stejnojmennou metodou s parametrem navíc určí, co se stane při přiřazení – může hodnotu zkontrolovat.",
      e: "class Ucet:\n    @property\n    def zustatek(self):\n        return self._z\n\n    @zustatek.setter\n    def zustatek(self, h):\n        self._z = h" },
    { id: "dedicnost", t: "dědičnost", k: ["dedic", "dedi", "zdedi", "potomek", "potomk", "rodic", "nadtrid", "podtrid"],
      x: "<code>class Potomek(Rodic):</code> – potomek získá všechny metody rodiče a může přidat nové nebo některé překrýt.",
      e: "class Zvire:\n    def dychej(self):\n        return \"nádech\"\n\nclass Ryba(Zvire):\n    pass\n\nRyba().dychej()" },
    { id: "super", t: "super()", k: ["super"],
      x: "<code>super()</code> zpřístupní rodičovskou třídu. <code>super().__init__(…)</code> nechá rodiče nastavit jeho atributy, <code>super().metoda()</code> zavolá rodičovskou verzi překryté metody.",
      e: "class Ryba(Zvire):\n    def __init__(self, jmeno):\n        super().__init__(jmeno)" },
    { id: "prekryti", t: "překrytí metody", k: ["prekryt", "prepsat metodu", "override", "prepis metod"],
      x: "Když potomek definuje metodu se stejným jménem jako rodič, použije se ta jeho. Rodičovskou verzi může uvnitř zavolat přes <code>super()</code>.",
      e: "class Ryba(Zvire):\n    def popis(self):\n        return super().popis() + \", pod vodou\"" },
    { id: "isinstance", t: "isinstance()", k: ["isinstance", "jakeho typu", "zjistit typ"],
      x: "<code>isinstance(obj, Trida)</code> zjistí, zda je objekt dané třídy (nebo jejího potomka). U polymorfismu se mu ale snažíme vyhnout – objekt má sám vědět, co dělat.",
      e: "isinstance(Ryba(), Zvire)   # True" },
    { id: "abc", t: "abstraktní třída (ABC)", k: ["abstrakt", "=abc", "abstractmethod", "protokol", "povinn metod"],
      x: "Třída dědící z <code>ABC</code> s metodami označenými <code>@abstractmethod</code> je jen „předpis“. Objekt nejde vyrobit, dokud potomek všechny povinné metody nedoplní – jinak <code>TypeError</code>.",
      e: "from abc import ABC, abstractmethod\n\nclass Tvar(ABC):\n    @abstractmethod\n    def obsah(self):\n        pass" },
    { id: "rozhrani", t: "rozhraní", k: ["rozhrani", "interface", "spolecn metod"],
      x: "Rozhraní je dohoda: „každý objekt tohoto druhu umí tyhle metody se stejnými jmény“. Díky tomu s nimi jde zacházet stejně.",
      e: "class Kruh(Tvar):\n    def obsah(self):\n        return 3.14 * self.r ** 2" },
    { id: "polymorfismus", t: "polymorfismus", k: ["polymorf", "mnoho tvar"],
      x: "Polymorfismus: různé objekty odpovídají na <b>stejné volání</b> každý po svém. Smyčka pak nemusí zjišťovat typ – prostě zavolá společnou metodu.",
      e: "for t in [Kruh(1), Ctverec(2)]:\n    print(t.obsah())" },
    { id: "kompozice", t: "kompozice", k: ["kompozic", "slozen objekt", "obsahuje objekt"],
      x: "Kompozice: objekt má mezi atributy jiné objekty (např. seznam), a práci jim deleguje. „Má“ místo „je“.",
      e: "class Flotila:\n    def __init__(self):\n        self.lode = []" },
    { id: "magicke", t: "magické metody", k: ["magick", "__str__", "__len__", "__eq__", "dunder", "dve podtrzitk"],
      x: "Metody s dvěma podtržítky z obou stran volá Python sám: <code>__str__</code> při <code>print(obj)</code>/<code>str(obj)</code> (musí <b>vracet</b> text), <code>__len__</code> při <code>len(obj)</code>, <code>__eq__</code> při <code>==</code> a tedy i u <code>in</code>.",
      e: 'class Bod:\n    def __str__(self):\n        return f"Bod({self.x}, {self.y})"' },

    /* ---------- chyby ---------- */
    { id: "nameerror", t: "NameError", k: ["nameerror", "neni definovan", "not defined", "nezna jmeno"],
      x: "<b>NameError</b>: Python nezná dané jméno. Bývá to překlep (<code>prnt</code>), chybějící uvozovky kolem textu, nebo proměnná použitá dřív, než vznikla.",
      e: 'print(ahoj)     # NameError\nprint("ahoj")   # správně' },
    { id: "syntaxerror", t: "SyntaxError", k: ["syntaxerror", "syntax", "invalid syntax", "neplatn zapis"],
      x: "<b>SyntaxError</b>: zápis nedává smysl ještě před spuštěním. Hledej chybějící uvozovku, závorku, dvojtečku nebo mezeru ve jméně. Chyba bývá na označeném řádku nebo těsně před ním.",
      e: 'if x > 3     # chybí dvojtečka\nprint("ahoj"  # chybí závorka' },
    { id: "indentationerror", t: "IndentationError", k: ["indentationerror", "unexpected indent", "expected an indented"],
      x: "<b>IndentationError</b>: nesedí odsazení. Za řádkem s dvojtečkou musí přijít odsazený blok a řádky jednoho bloku musí mít stejný počet mezer.",
      e: "for i in range(3):\nprint(i)        # chybí odsazení" },
    { id: "typeerror", t: "TypeError", k: ["typeerror", "unsupported operand", "can't instantiate", "takes", "positional argument"],
      x: "<b>TypeError</b>: operace s nevhodným typem (text + číslo), špatný počet argumentů funkce, nebo pokus vyrobit abstraktní třídu bez povinných metod. Přečti si konec hlášky – říká, co přesně nesedí.",
      e: '"Věk: " + 5        # TypeError\n"Věk: " + str(5)   # správně' },
    { id: "valueerror", t: "ValueError", k: ["valueerror"],
      x: "<b>ValueError</b>: typ je správný, ale hodnota nesmyslná – např. <code>int(\"abc\")</code>. Můžeš ji i sám vyvolat přes <code>raise</code>.",
      e: 'int("12")    # 12\nint("dvanáct")   # ValueError' },
    { id: "indexerror", t: "IndexError", k: ["indexerror", "out of range", "mimo rozsah"],
      x: "<b>IndexError</b>: sahá se na index, který neexistuje. Seznam o 5 prvcích má indexy 0–4; poslední prvek je vždy <code>[-1]</code>.",
      e: "x = [1, 2, 3]\nx[3]    # IndexError\nx[-1]   # 3" },
    { id: "keyerror", t: "KeyError", k: ["keyerror"],
      x: "<b>KeyError</b>: ve slovníku takový klíč není. Zkontroluj přesný zápis (i háčky a čárky) nebo použij <code>get()</code>.",
      e: 'd = {"č": 1}\nd["c"]          # KeyError\nd.get("c", 0)   # 0' },
    { id: "attributeerror", t: "AttributeError", k: ["attributeerror", "has no attribute"],
      x: "<b>AttributeError</b>: objekt takový atribut ani metodu nemá. Zkontroluj název, jestli jsi atribut nastavil přes <code>self.</code>, a jestli pracuješ s objektem, ne se třídou.",
      e: 'class A:\n    def __init__(self, x):\n        x = x        # chybí self. → později AttributeError' },
    { id: "zerodivision", t: "ZeroDivisionError", k: ["zerodivision", "deleni nulou"],
      x: "<b>ZeroDivisionError</b>: dělení nulou. Před dělením ověř, že dělitel není nula.",
      e: "if pocet > 0:\n    prumer = soucet / pocet" }
  ],

  /* ---------- navádění k úkolům jednotlivých levelů ---------- */
  LEVELS: {
    1: [
      { q: "Porovnej název funkce na prvním řádku s tím v Kodexu. Je napsaný úplně přesně? Python nepromíjí ani jedno chybějící písmeno.", c: ["print", "nameerror"] },
      { q: "Co Python udělá se slovy, která nejsou v uvozovkách? Zkus v terminálu dole napsat <code>print(Ahoj)</code> a potom <code>print(\"Ahoj\")</code>.", c: ["retezec", "syntaxerror"] },
      { q: "Podívej se, jak vypadají dva řádky nad ním. Třetí bude mít úplně stejnou stavbu, jen jiný text.", c: ["print"] }
    ],
    2: [
      { q: "Jaká jména proměnných hledá výpis dole? A smí jméno proměnné začínat číslicí nebo obsahovat mezeru?", c: ["promenna", "syntaxerror"] },
      { q: "Proměnná vznikne přiřazením jména a hodnoty. Na kterém místě v programu musí být, aby ji výpis už znal?", c: ["promenna"] },
      { q: "Jak zapíšeš „nová hodnota = stará hodnota a k ní něco navíc“? Kodex ukazuje i zkrácený zápis.", c: ["prirazeni"] }
    ],
    3: [
      { q: "Co vrátí <code>\"17\" + \"25\"</code>? Text a číslo jsou pro Python různé věci. Jak z textu udělat celé číslo?", c: ["typy", "prevod"] },
      { q: "Hodnota radiace má desetinnou tečku. Která převodní funkce umí desetinná čísla?", c: ["prevod"] },
      { q: "Je <code>\"True\"</code> v uvozovkách logická hodnota, nebo text? Zkus v terminálu <code>type(\"True\")</code> a <code>type(True)</code>.", c: ["bool", "typy"] }
    ],
    4: [
      { q: "Spočítej si ručně, co dá <code>1250 - 400 + 250</code>. Jak Pythonu říct, aby spotřeby nejdřív sečetl a teprve pak je odečetl?", c: ["operatory"] },
      { q: "Který operátor dává celé díly a který zbytek po dělení? Vyzkoušej v terminálu <code>17 // 5</code> a <code>17 % 5</code>.", c: ["operatory"] },
      { q: "Jak se v Pythonu píše mocnina? Pozor, znak <code>^</code> znamená něco úplně jiného.", c: ["operatory"] }
    ],
    5: [
      { q: "Které dvě metody řetězce potřebuješ – jednu na mezery, druhou na velikost písmen? Metody se dají volat za sebou.", c: ["metody_retezce"] },
      { q: "Která funkce vrací počet znaků? A počítáš délku čisté, nebo původní zprávy?", c: ["len"] },
      { q: "Na kterém indexu začíná slovo ELPIS a kolik má znaků? U řezu <code>[od:do]</code> se znak na pozici „do“ už nezapočítá.", c: ["rez", "index"] },
      { q: "Co chybí před uvozovkami, aby Python dosadil hodnoty do složených závorek?", c: ["fstring"] }
    ],
    6: [
      { q: "Co musí být na konci řádku s <code>if</code>? A jak Python pozná, které řádky do větve patří?", c: ["if", "odsazeni"] },
      { q: "Projdi podmínky s teplotou přesně 18. Který porovnávací operátor tuto hodnotu zahrne a který ne?", c: ["porovnani"] },
      { q: "Hlídání vlhkosti je samostatné rozhodnutí. Kolik větví potřebuješ a jaký operátor znamená „větší než“?", c: ["if", "porovnani"] }
    ],
    7: [
      { q: "Mají platit všechny tři podmínky současně, nebo stačí jedna? Který operátor tomu odpovídá? A není tam nějaká podmínka zapomenutá?", c: ["logicke"] },
      { q: "Alarm má houkat, když platí aspoň jedna z podmínek. Který logický operátor to vyjadřuje?", c: ["logicke"] },
      { q: "Kdy smíš do kryokomor – když karanténa platí, nebo když neplatí? Jak podmínku obrátit?", c: ["logicke"] }
    ],
    8: [
      { q: "Jak se volá metoda seznamu? Jméno seznamu, tečka, název metody a v závorce… co?", c: ["metody_seznamu", "seznam"] },
      { q: "Kterou metodou se přidává na konec seznamu?", c: ["metody_seznamu"] },
      { q: "Proč nepsat číslo ručně? Která funkce vrátí délku seznamu, i když se seznam později změní?", c: ["len"] },
      { q: "Od jakého čísla se indexuje? A jak se dostaneš k poslednímu prvku, aniž bys znal délku seznamu?", c: ["index", "indexerror"] },
      { q: "Který operátor zjistí, zda je hodnota v seznamu? Výsledkem je rovnou <code>True</code> nebo <code>False</code>.", c: ["in"] }
    ],
    9: [
      { q: "Jaká čísla dává <code>range(8)</code>? Jak zadat začátek i konec rozsahu?", c: ["range"] },
      { q: "Kde musí být řádek s počáteční nulou – uvnitř cyklu, nebo před ním? A v cyklu přičítáš, nebo jen přepisuješ?", c: ["stradac", "for"] },
      { q: "Počítadlo funguje jako střadač, jen nepřičítá výkon, ale jedničku. Kdy přesně ji má přičíst?", c: ["stradac", "if"] }
    ],
    10: [
      { q: "Proč se cyklus nikdy nezastaví? Co se musí v těle cyklu měnit, aby podmínka jednou přestala platit?", c: ["while", "nekonecny"] },
      { q: "V jakém pořadí jsou řádky v těle cyklu? Vypisuješ hodnoty před snížením, nebo až po něm?", c: ["while"] },
      { q: "Kontrola energie má proběhnout na začátku každého cyklu. Který příkaz cyklus okamžitě ukončí?", c: ["break", "if"] }
    ],
    11: [
      { q: "Co musí být na konci řádku s <code>def</code>? Stejné pravidlo platí pro <code>if</code> a <code>for</code>.", c: ["funkce", "syntaxerror"] },
      { q: "Jaký je rozdíl mezi tím, když funkce výsledek vypíše, a když ho vrátí? Co dostane volající, když funkce nic nevrací?", c: ["return"] },
      { q: "Funkce má dva parametry. Jakou operací z nich dostaneš dobu letu a kterou funkcí výsledek zaokrouhlíš?", c: ["funkce", "round"] },
      { q: "Co přesně porovnáváš? Výraz s porovnáním už sám je <code>True</code> nebo <code>False</code> – potřebuješ vůbec <code>if</code>?", c: ["return", "porovnani"] }
    ],
    12: [
      { q: "Je klíč v hranatých závorkách napsaný přesně tak jako ve slovníku? Pro Python je důležitý každý znak, i háček.", c: ["slovnik", "keyerror"] },
      { q: "Jak se do slovníku přidá nový klíč? A jak k existující hodnotě něco přičteš?", c: ["slovnik", "prirazeni"] },
      { q: "Která metoda slovníku přečte hodnotu bez pádu, když klíč chybí, a vrátí místo ní náhradní hodnotu?", c: ["get"] },
      { q: "Která metoda vrátí klíče i hodnoty najednou? Do <code>celkem</code> sčítej stejně jako u střadače.", c: ["items", "stradac"] }
    ],
    13: [
      { q: "Kdy je výkon mimo rozsah? Jak tu situaci zapsat jednou podmínkou a jakým příkazem vyvolat výjimku?", c: ["raise", "logicke"] },
      { q: "Které řádky mohou selhat? Ty patří do <code>try</code>. Co se má stát v <code>except</code> a jak se dostaneš k textu chyby?", c: ["vyjimka"] },
      { q: "Na kterém místě víš jistě, že se příkaz podařil? Tam patří přičtení. Celkový počet příkazů zjistíš funkcí <code>len()</code>.", c: ["vyjimka", "stradac"] }
    ],
    14: [
      { q: "Jaký je rozdíl mezi plánem (třídou) a výrobkem (objektem)? Co se musí napsat za jméno třídy, aby objekt opravdu vznikl?", c: ["objekt", "trida"] },
      { q: "Druhý dron vyrobíš stejně jako první. Které atributy mu potom nastavíš?", c: ["objekt", "atribut"] },
      { q: "Metoda je funkce objektu. Jak ji zavoláš – a co se stane, když zapomeneš závorky?", c: ["metoda"] },
      { q: "Metoda ve třídě má vždy jako první parametr… co? A jak se uvnitř metody dostaneš k baterii právě tohoto dronu?", c: ["self", "metoda"] }
    ],
    15: [
      { q: "Kam se ukládá hodnota parametru <code>nazev</code>? Obyčejná proměnná po skončení <code>__init__</code> zmizí, atribut objektu zůstane.", c: ["init", "self"] },
      { q: "Co otestovat nejdřív? Rozmysli dvě cesty: materiálu je dost / není dost. Co má každá cesta změnit a co vrátit?", c: ["metoda", "if"] },
      { q: "Metoda má text vrátit, ne vypsat. Jak do jednoho textu dosadíš název, materiál a počet vyrobených předmětů?", c: ["fstring", "return"] },
      { q: "Záložní fabrikátor se vyrábí stejně jako ten hlavní. Kterou jeho metodu potom zavoláš?", c: ["objekt", "metoda"] }
    ],
    16: [
      { q: "Čím se v Pythonu naznačuje, že atribut je „vnitřní“ a nemá se měnit zvenku?", c: ["zapouzdreni"] },
      { q: "Jak se z metody stane vlastnost, kterou čteš bez závorek? Co je potřeba napsat nad ni?", c: ["property"] },
      { q: "Setter má stejné jméno jako vlastnost. Jaký dekorátor nad něj patří a co musí udělat dřív, než hodnotu uloží?", c: ["property", "raise"] },
      { q: "Když v metodě použiješ jméno bez podtržítka, hodnota projde setterem. Proč je to tady důležité?", c: ["property"] }
    ],
    17: [
      { q: "Jak se v hlavičce třídy zapíše rodič? A kterým voláním necháš rodiče nastavit společné atributy?", c: ["dedicnost", "super"] },
      { q: "Jak v potomkovi zavoláš rodičovskou verzi metody a k jejímu výsledku něco připojíš?", c: ["super", "prekryti"] },
      { q: "Motor je další potomek. Který už opravený potomek ti může posloužit jako vzor?", c: ["dedicnost"] }
    ],
    18: [
      { q: "Z čeho musí abstraktní třída dědit a jak označíš metody, které musí mít každý potomek?", c: ["abc"] },
      { q: "Přečti si <code>TypeError</code>: kterou metodu Kameře chybí? A co ta chyba vypovídá o smyslu abstraktní třídy?", c: ["abc", "typeerror"] },
      { q: "Která existující třída je Anténě nejpodobnější? Jaké metody musí Anténa mít, aby ji šlo vyrobit?", c: ["dedicnost", "abc"] }
    ],
    19: [
      { q: "Jak se jmenuje metoda, kterou rozhraní vyžaduje? A jak se jmenují metody, které teploměr a dozimetr mají teď?", c: ["rozhrani", "polymorfismus"] },
      { q: "Které tři metody předepisuje rozhraní <code>Senzor</code>? A jak zapíšeš „mezi 95 a 105 včetně“?", c: ["rozhrani", "porovnani"] },
      { q: "Když všechny senzory umějí <code>zprava()</code>, proč se ptát, jakého jsou typu?", c: ["polymorfismus"] },
      { q: "Je to střadač – jen nesčítá čísla, ale sbírá názvy do seznamu. Kterou metodou se senzoru zeptáš, jestli je v normě?", c: ["stradac", "seznam"] }
    ],
    20: [
      { q: "Kterou magickou metodu volá <code>print()</code>? A má text vracet, nebo ho vypsat?", c: ["magicke"] },
      { q: "Kam se systémy v jádře ukládají? A co by měla vrátit funkce <code>len()</code>, když ji zavoláš na jádro?", c: ["magicke", "kompozice"] },
      { q: "Jak spočítáš průměr stavů všech systémů? A kterou funkcí ho zaokrouhlíš na celé číslo?", c: ["stradac", "round"] },
      { q: "Kdy jsou dva systémy „stejné“? Která magická metoda to určuje – a jak to potom ovlivní operátor <code>in</code>?", c: ["magicke", "in"] }
    ],
    21: [
      { q: "Přepiš vzorec ze zadání do Pythonu. Nezapomeň, jak se uvnitř metody přistupuje k atributům objektu.", c: ["self", "round", "abs"] },
      { q: "Hledání maxima: koho si pamatuješ na začátku? A proč nezačínat nulou, když skóre může být záporné?", c: ["maximum"] },
      { q: "Co se musí stát jako první, když paliva není dost? A v jakém pořadí potom změníš palivo a deník?", c: ["raise", "metoda"] },
      { q: "Která magická metoda určuje, co vypíše <code>print(lod)</code>? Má text vracet, nebo vypisovat?", c: ["magicke", "fstring"] }
    ]
  }
};
