# HEKATÉ · Ἑκάτη

**Výuková příběhová hra pro výuku základů Pythonu a OOP.**
Sci-fi hra, ve které opravuješ vesmírnou loď programováním v Pythonu.

## Příběh a cíl

Země utichla. Poslední živé buňky planety spí v kryokomorách lodi **Hekaté**. Tato archa života, pojmenovaná po řecké bohyni křižovatek, veze biologický materiál k založení nové kolonie.

Jsi **kapitán** lodi a zároveň její jediný člen posádky. Loď prolétla mračnem mikrometeoritů a **21 systémů je poškozeno**: od komunikačního majáku přes podporu života, kryokomory a reaktor až po navigaci. Opravíš je přes palubní **Python terminál**, jeden po druhém. Ve finále vybereš vhodnou planetu a dovedeš Hekaté k přistání.

- **Herní cíl:** opravit všech 21 systémů a zachránit náklad.
- **Výukový cíl:** projít základy Pythonu od `print()` přes podmínky, cykly, seznamy, funkce a výjimky až po třídy, dědičnost a polymorfismus.

Hra je určena začátečníkům: žákům nižších ročníků gymnázií a středních průmyslových škol se zaměřením na IT.

## Jak hru spustit

### 1. Online, bez instalace

Otevři v prohlížeči **https://kozakpetr1.github.io/hekate**.

- Funguje v aktuálním Chrome, Edge a Firefoxu na počítači.
- Při prvním spuštění se stáhne jádro Pythonu (asi 14 MB), takže start chvíli trvá. Pak už prohlížeč používá uloženou kopii.
- Postup se ukládá v prohlížeči. Na jiném počítači nebo v jiném prohlížeči ho přeneseš tlačítky **export** a **import** v horní liště.

### 2. Offline, stažením z GitHubu

1. Na stránce repozitáře [github.com/kozakpetr1/hekate](https://github.com/kozakpetr1/hekate) klikni na **Code → Download ZIP**. Případně repozitář naklonuj:
   ```
   git clone https://github.com/kozakpetr1/hekate.git
   ```
2. ZIP **rozbal** do libovolné složky. Spouštět hru přímo z otevřeného ZIPu nejde.
3. Ve složce hry spusť **`spustit-hru.bat`** (Windows).
   - Otevře se okno malého lokálního serveru a hra se sama otevře v prohlížeči na adrese `http://localhost:8123`.
   - Pokud je port obsazený, server zkusí další volný, nejvýše 8140.
   - **Okno serveru nech během hraní otevřené.** Jeho zavřením hru ukončíš.
4. Hra pak běží **úplně bez internetu**. Python ([Pyodide](https://pyodide.org)), písma i editor jsou součástí složky.

> **Proč nestačí poklepat na `index.html`?**
> Prohlížeč nedovolí stránce otevřené přímo ze souboru (`file://`) načíst Python. Hra to pozná a připomene, že je potřeba použít `spustit-hru.bat`.

**macOS a Linux:** soubor `.bat` se zde nespustí. Ve složce hry stačí spustit libovolný jednoduchý webový server, například s Pythonem:

```
python3 -m http.server 8123
```

Pak otevři `http://localhost:8123`.

## Ovládání

| Akce | Tlačítko | Klávesy |
|---|---|---|
| Spustit program | ▶ Spustit | `Ctrl+Enter` |
| Ověřit opravu systému | ⚒ Opravit systém | `Ctrl+Shift+Enter` |
| Vrátit původní kód | ↺ Původní kód | |
| Rozbalit editor (s terminálem) na celou obrazovku | ⤢ v hlavičce editoru | `Esc` zmenší |
| Kopírovat kód / stáhnout ho jako `.py` | ⧉ / ⤓ v hlavičce editoru (u úkolu až po opravě systému) | |
| Zobrazit celou loď / přejít na jiný systém | ⌖ Celá loď | |
| Zvuk zapnout / vypnout | 🔊 v horní liště | |
| Průvodce „O hře“ (příběh, cíl, jak hrát; novému kapitánovi se otevře sám) | ❔ v horní liště | `Esc` zavře |
| Lodní deník | 📜 v horní liště | `↑` `↓` mezi záznamy, `Esc` zavře |
| Knihovna (řecké mýty a slova ze hry) | 🏛 v horní liště, nebo klik na řecký název systému v zadání | `↑` `↓` mezi hesly, `Esc` zavře |
| Odznaky | 🏅 v horní liště | |
| Pískoviště (volný Python) | 🧪 v horní liště | `Ctrl+Enter` spustí, `Esc` zavře |
| Simulátor štítu (mise navíc) | 🎮 v horní liště | `Ctrl+Enter` spustí průlet, `Esc` zavře |
| Sfinga (hlavolamy na procvičení Pythonu) | 🧩 v horní liště | `Enter` zkontroluje odpověď, `Esc` zavře |
| Skrýt / zobrazit panel se systémem | ▴ Skrýt | |
| Poslat výsledek do soutěže | 🏆 v horní liště | `Esc` zavře |

U každého systému najdeš záložky **Hlášení závady**, **Kodex** (výklad učiva), **Úkol** a **Nápověda**. Nápovědy se odkrývají postupně a poslední z nich obsahuje řešení.

### Odznaky

Za pokrok a dobré návyky získává kapitán **odznaky** (🏅 v horní liště, celkem 21). Jsou ve dvou skupinách:

- **Cesta lodí:** milníky osnovy, například základy Pythonu, cykly, funkce, OOP a celá hra.
- **Dovednosti a přístup:**
  - oprava na první pokus a série tří takových oprav;
  - opravy bez nápovědy;
  - vytrvalost (oprava po 5 a více pokusech);
  - pět různých druhů chyb („chyba je učitel“);
  - dobře položené dotazy na Métis;
  - pískoviště, lodní deník a export postupu;
  - deset správných tipů v „Co se stane?“;
  - první splněná mise simulátoru a tři hvězdy ve všech misích.

Nový odznak se ohlásí oznámením vlevo dole. Odznaky se ukládají s postupem a přenášejí exportem.

### Pískoviště

**Pískoviště** (🧪 v horní liště) je volný Python mimo opravy lodi: nic se nehodnotí ani nepočítá do pokusů. Má vlastní editor, terminál s vysvětlením chyb a nabídku **ukázek** ke všem pojmům ze hry (od `print()` po dědičnost), které lze upravovat. Kód se v pískovišti průběžně ukládá. Tlačítkem **📂 Načíst .py** si žák otevře vlastní soubor nebo kód od spolužáka, tlačítky ⧉ a ⤓ kód zkopíruje nebo stáhne.

### Sdílení kódu

Kód z úkolu, pískoviště i simulátoru lze zkopírovat do schránky (⧉) nebo stáhnout jako soubor `.py` (⤓). Soubor vzniká přímo v prohlížeči, nic se nikam neposílá. Stažený soubor má nahoře v komentáři systém, název úkolu, jméno kapitána a datum. Kód z úkolů běží i v běžném Pythonu. Kód ze simulátoru potřebuje data, která dodává simulátor, což hlavička souboru připomíná.

U úkolů se kopírování a stažení odemkne **až po opravě systému**, aby si žáci jen tak nepředávali hotová řešení (běžné Ctrl+C v editoru samozřejmě funguje dál).

### Simulátor štítu

**Simulátor štítu Aigis** (🎮 v horní liště) nabízí šest nepovinných misí mimo 21 oprav. Hráč napíše program, který v každém kole rozhodne, který ze tří sektorů štítu zapnout, a pak sleduje, jak jeho štít odráží asteroidy. Mise se odemykají opravou systémů a kopírují osnovu:

| Mise | Odemkne se po systému | Procvičí |
|---|---|---|
| 1 · Tři emitory | 6 Thermos | `if` / `elif` / `else` |
| 2 · Kámen, nebo led? | 7 Kleis | `and` / `or`, hospodaření s energií |
| 3 · Roj | 9 Hélios | seznam, `for`, počítadla |
| 4 · Váha kamenů | 12 Mnémé | funkce s `return`, slovník |
| 5 · Rušené senzory | 13 Aigis | `try` / `except`, `int()` |
| 6 · Mnoho tváří | 19 Chimaira | dědičnost, abstraktní třída, polymorfismus |

Každý průlet má náhodná data, takže program musí fungovat obecně. Záznam pod animací ukazuje pro každé kolo data, rozhodnutí programu a výsledek; když šlo kolo zvládnout lépe, prozradí, který sektor byl lepší. Hodnocení je relativní: **3 hvězdy** znamenají, že líp to s danými asteroidy nešlo. Nejlepší výsledek a kód každé mise se ukládají s postupem.

### Sfinga – hlavolamy

**Sfinga** (🧩 v horní liště) je samostatná hra na procvičení Pythonu: kapitán se na lodi nudí a Métis mu chystá hlavolamy. Všech **13 okruhů je volných hned od začátku**, takže je můžou využít i žáci, kteří jen procvičují (třeba před maturitou), bez hraní úrovní.

| Okruh | Témata |
|---|---|
| 1 · Výstup, proměnné a typy | `print()`, přiřazení, `int` / `float` / `str` / `bool` |
| 2 · Operátory a výrazy | `//`, `%`, `**`, priorita |
| 3 · Řetězce a f-stringy | indexy, řezy, metody, f-stringy |
| 4 · Podmínky a logika | `if` / `elif` / `else`, `and` / `or` / `not` |
| 5 · Seznamy | indexy, `append`, `sort`, `in` |
| 6 · Cykly for a while | `range()`, střádač, `while`, `break` |
| 7 · Funkce | parametry, výchozí hodnoty, `return` |
| 8 · Slovníky | klíče, `get()`, `items()` |
| 9 · Výjimky | `try` / `except` / `else` / `finally` |
| 10 · Třídy a objekty | `__init__`, `self`, atributy, `@property` |
| 11 · Dědičnost a polymorfismus | `super()`, ABC, magické metody |
| 12 · Šifry a hádanky | obrácený text, Caesar, ROT13, `ord()` / `chr()`, řezy, palindrom |
| 13 · UML diagramy tříd | atributy a metody, viditelnost, dědičnost, abstraktní třída, kompozice |

Typy úloh: **kvíz**, **co dělá tento kód**, **co se stane** (otázky „Co se stane?“ z úrovní), **doplňovačka** (uzná i jiné řešení, které v Pythonu dá správný výstup), **propojovačka**, **seřaď řádky** (uzná i jiné pořadí se stejným výstupem), **co vypíše** s náhodnými čísly, kde správnou odpověď spočítá Python ve hře, **najdi chybu** (klikni na chybný řádek a oprav ho; oprava se ověří spuštěním), **napiš kód** (malý editor, kód se otestuje na několika vstupech a porovná se vzorovým řešením), **šifra** (hra vylosuje zprávu, zašifruje ji ukázaným kódem a hráč ji rozluští) a **UML diagram** (kvízy a doplňovačky nad diagramem tříd, který hra vykreslí). Okruh má 8 úloh, **smíšená výprava** 10 úloh napříč okruhy; výběr i pořadí se pokaždé zamíchají.

Body: správně napoprvé 1, napodruhé ½. Hvězdy: ★ od 50 %, ★★ od 70 %, ★★★ od 90 %. **Métis** radí ve třech krocích (obecná rada, konkrétní rada, řešení); kdo si nechá poradit, získá nejvýš dvě hvězdy, ukázané řešení je bez bodu. Nejlepší výsledek okruhu se ukládá s postupem. Za Sfingu jsou dva odznaky: *Sfinžina hádanka* (první okruh) a *Oidipús* (všech 13 okruhů aspoň na ★★).

Úlohy jsou v `js/sphinx-data.js`; všechny výstupy, doplnění a pořadí jsou ověřené spuštěním v Pythonu.

### Knihovna Bibliothéké

**Knihovna** (🏛 v horní liště) vysvětluje řecká jména, která hráč ve hře potká. Má 36 hesel a všechna jsou otevřená od začátku. Na začátku je delší heslo o **Hekaté**: Hésiodova Theogonie, pochodně pro Démétru, bohyně křižovatek a prahů, symboly a proč se po ní jmenuje loď. Další oddíly:

- **Bohové a Titáni:** Métis, Démétér a Persefona, Hélios, Mnémosyné, Prométheus, Moiry;
- **Bytosti a příšery:** Chiméra, Kerberos, Sfinga;
- **Hrdinové a lidé:** Oidipús, Perseus, Hérakles, Daidalos, Pýthie, Sókratés, Pandora a Elpis;
- **Symboly a místa:** Aigis, Hekatin klíč, Trioditis, Fáros, Lété a Acherón;
- **Slova, která přežila:** Pneuma, Aisthésis, Metron, Logos, Thermos, Kryptá, Hydór, Astron, Ergatés, Techné, Nomos, Kybernétés, Gymnasion, Bibliothéké. U nich je vždy uvedeno, co slovo znamenalo a kde ho najdeme dnes (pneumatika, estetika, kryptografie, ekonomie…).

Každé heslo má krátkou souvislost s lodí („Na palubě Hekaté“) a hlavní antické prameny. Hesla na sebe odkazují a dají se vyhledávat. Kliknutím na řecký název systému v zadání úrovně (např. Φάρος) se otevře jeho heslo. Texty jsou v `js/library-data.js`.

### Cut scény

Po opravě systému se přehraje krátká **scéna**: kamera se přiblíží k poruše, systém se rozsvítí (signál majáku, proudění vzduchu, světlo hvězdy, nárazy do štítu…) a kapitán to okomentuje v bublině, Métis mu odpoví. Scénu přeskočí klik, mezerník nebo Esc. Automatické přehrávání po opravě lze vypnout zaškrtávátkem přímo ve scéně. Každou scénu si lze zpětně pustit v lodním deníku tlačítkem **▶ Přehrát scénu**.

### Lodní deník

Po každé opravě systému se v **lodním deníku** (📜 v horní liště) obnoví jeden záznam kapitána. Všech 21 záznamů dohromady vypráví příběh plavby: probuzení, poslední zprávu ze Země, postupné „uzdravování“ palubní AI Métis a přistání v Údolí Lété. Zatím neobnovené záznamy jsou poškozené.

### Métis – palubní AI

Místo nápovědy se můžeš zeptat palubní umělé inteligence **Métis** (Μῆτις): klikni na její obličej v pravém dolním rohu. Když ti program opakovaně padá, sama se nabídne bublinou. Okno s ní lze přetáhnout, aby nezakrývalo kód (dvojklik na hlavičku ho vrátí do rohu), a zavřít klávesou Esc. Prověří tvůj program, vysvětlí chybu nebo pojem a navede tě otázkou. Hotové řešení ale nikdy neprozradí. Její jádro je poškozené, takže čím lépe se zeptáš, tím přesněji odpoví. Dobrý dotaz má tři části:

- **Kontext** – co se děje (co hlásí terminál, na kterém řádku, co jsi zkusil),
- **Konkrétnost** – čeho se týká (úkol, řádek, proměnná, pojem),
- **Cíl** – co chceš (vysvětlit, najít chybu, poradit další krok).

Pod každým dotazem uvidíš, které části se povedly.

Métis si **pamatuje rozhovor**. Na doplňující otázku jako „a co dál?“, „nerozumím“, „proč?“ nebo „pořád to nejde“ naváže na předchozí odpověď. Program přitom znovu prověří, a když se hráč netrefí ani napodruhé, přidává postupně víc pomoci (stále bez hotového řešení). Doplňující otázka přebírá kontext i konkrétnost z rozhovoru, a proto ji Métis označí „navazuje“.

Métis také zná **typické omyly** každého levelu, například `celkem = 0` uvnitř cyklu, `2 ^ 10` místo mocniny, `/` místo `//`, chybějící `self` nebo `return` uvnitř cyklu. Po spuštění programu prohlédne kód. Když v něm takový omyl najde, upozorní bublinou ještě dřív, než hráč klikne na Opravit systém, a cíleně se k němu vrátí i v odpovědích.

Při otevření neopraveného systému Métis občas nabídne hádanku **„Co se stane?“**: ukáže krátký kód k učivu levelu a hráč tipuje ze tří možností, co vypíše. Po tipu vysvětlí, proč to tak je. Hádanku si lze kdykoli vyžádat odkazem **Co se stane?** pod oknem Métis. Ke každému levelu jsou dvě hádanky a do odznaku se počítá jen první tip.

Métis není skutečný jazykový model: běží offline a nic nikam neposílá.

## Soutěž a výsledková listina

Na projektový den mohou žáci soutěžit o nejlepší výsledek. Funguje to bez serveru, stačí sdílená síťová složka, do které mohou žáci ukládat a učitel ji číst.

**Učitel:**
1. Otevře výsledkovou listinu `vysledky.html` v Edge nebo Chrome: online na **https://kozakpetr1.github.io/hekate/vysledky.html**, nebo offline přes `spustit-hru.bat` na adrese `http://localhost:8123/vysledky.html`.
2. Vyplní **kód soutěže**, například `ZEUS26`, a napíše ho žákům na tabuli. Listina přijme jen výsledky s tímto kódem.
3. Klikne na **📁 Vybrat složku** a vybere sdílenou složku. Listina ji pak každých 5 s prochází a nové výsledky se objeví samy. Po znovuotevření listiny stačí potvrdit přístup tlačítkem **▶ Pokračovat ve sledování**.

**Žák:** klikne na 🏆, vyplní jméno, příjmení a kód soutěže a klikne na **📤 Poslat výsledek**. Prohlížeč nabídne, kam soubor uložit, a žák vybere sdílenou složku. Edge i Chrome si složku napříště pamatují. Pak může profil smazat, aby další žák u stejného počítače začínal od nuly. Pokud prohlížeč ukládání do složky neumí, soubor skončí ve Stažených souborech a žák ho do složky přesune. Jako záloha slouží **⧉ Kopírovat kód**: kód pošle učiteli a ten ho vloží do listiny ručně.

**Body:** opravený systém 100 b., −10 za každý další pokus (nejvýš −40), −15 za odhalenou nápovědu, vždy aspoň 30. Odznak +20, hvězda ze simulátoru nebo Sfingy +5. Pošle-li žák výsledek víckrát, platí ten nejlepší.

**Listina dále umí:** pořadí se stejným místem při shodě bodů, export do Excelu (CSV), tisk, ruční vložení kódů a jednorázové načtení souborů pro prohlížeče, které neumějí sledovat složku. Data listiny se ukládají v prohlížeči učitele.

**Ochrana:** kód je podepsaný (HMAC-SHA256), takže ručně upravený kód listina odmítne. Upozornění ⚠ dostane výsledek:
- poslaný ze stejného profilu hry jako výsledek jiného žáka (pokračování v cizím postupu);
- se shodným postupem jako jiný žák;
- s postupem načteným ze souboru přes import;
- s nesmyslnými hodnotami.

Bez serveru nejde ochrana udělat stoprocentní: kdo umí číst JavaScript hry, může kód padělat. Na školní soutěž to stačí a podezřelý výsledek si lze nechat ukázat přímo ve hře.

## Pro vývojáře

Struktura projektu a popis jednotlivých souborů jsou v [docs/ARCHITEKTURA.md](docs/ARCHITEKTURA.md).
