# HEKATÉ — architektura a návrh úrovní

## 1. Technologie

| Vrstva | Řešení | Proč |
|---|---|---|
| Spuštění | `spustit-hru.bat` → `tools/server.ps1` (mini webserver v PowerShellu, bez instalace) | Pyodide se nedá načíst z `file://`; offline běh přes `http://localhost:8123` |
| Struktura | `index.html` (jedna stránka, 2 obrazovky: úvod / palubní deska) | jednoduché, bez buildu |
| Vzhled | `css/style.css`, CSS proměnné, fonty Cinzel / Exo 2 / JetBrains Mono (lokálně ve `vendor/fonts`) | tmavý futuristický styl + antické písmo |
| Python | **Pyodide 0.26.4** (CPython 3.12 ve WebAssembly), lokálně ve `vendor/pyodide` | skutečný Python vč. tříd, dědičnosti, výjimek, f‑stringů |
| Editor | **CodeMirror 5**, lokálně ve `vendor/codemirror`, záložně obyčejná `textarea` | zvýraznění syntaxe, čísla řádků |
| Data úrovní | `js/levels/levelXX.js` — objekt ve formátu JSON registrovaný přes `HEKATE.registerLevel({...})` | funguje i při otevření `index.html` přímo ze souboru (file://), kde `fetch()` na JSON nefunguje |
| Úložiště | pouze `localStorage` (klíč `hekate.save.v1`) + **export/import** do souboru `.json` | profil, postup, rozepsaný kód; přenos mezi počítači ve škole a doma |

Bez instalace, bez bundleru, bez internetu. Hra se spouští souborem `spustit-hru.bat` (Windows); jinde `python -m http.server 8123` ve složce hry, případně Live Server ve VS Code.

## 2. Struktura souborů

```
spustit-hru.bat     – spouštěč pro Windows (dvojklik)
tools/server.ps1    – mini webserver na http://localhost:8123
vendor/             – offline kopie: pyodide/, codemirror/, fonts/
index.html
vysledky.html       – výsledková listina soutěže pro učitele (sleduje sdílenou složku, CSV, tisk)
css/style.css
js/
  storage.js        – Save: profil, postup, koncepty kódu (localStorage)
  avatars.js        – SVG avatary (4 postavy)
  ship-map.js       – 2D SVG mapa celé lodi, 21 systémů (navigace přes tlačítko „Celá loď“)
  system-views.js   – SVG kresba každého systému zvlášť; stav porucha / opraveno přepíná CSS (.is-broken / .is-fixed)
  intro-anim.js     – úvodní animace (~5 s): loď odlétá hlubokým vesmírem; lze přeskočit
  intro-sound.js    – zvuky animace syntetizované přes Web Audio (bez souborů); ztlumení se pamatuje v localStorage („hekate.sound“)
  ambient-sound.js  – zvuky lodi na pozadí během hry (hukot, ventilace, pípání přístrojů, dunění z dálky, vesmírné tóny); tlačítko 🔊 v horní liště, sdílí volbu „hekate.sound“
  sfx.js            – zvuky herních událostí (oprava, chyba, neprošlá diagnostika, psaní, Métis, deník, finále);
                      syntetizované, řídí se stejným přepínačem zvuku „hekate.sound“
  logbook-data.js   – 21 záznamů lodního deníku (záznam N se odemkne opravou systému N)
  logbook.js        – okno lodního deníku: seznam záznamů, „poškozené“ zamčené záznamy, nový záznam se vypisuje
                      jako z dálnopisu; přečtené záznamy se ukládají (logRead) a jsou součástí exportu
  cutscene-data.js  – hlášky kapitána a Métis + efekt a ohnisko kamery pro scénu každého systému
  cutscene.js       – přehrávač cut scén po opravě (kresba ze SystemView.art, skenovací pruh, efekty,
                      bubliny); přeskočení klik/mezerník/Esc; „hekate.cutscenes“ = automatické přehrávání
  guide.js          – průvodce „O hře“ (❔ v horní liště): příběh, cíl, jak opravit systém, Métis, co je na palubě,
                      ovládání a uložení postupu; kapitoly vlevo, obsah se posouvá
  badges.js         – 21 odznaků (osnova + dovednosti); podmínky se počítají z uloženého postupu,
                      nové se ohlásí oznámením vlevo dole; okno se seznamem
  codeshare.js      – sdílení kódu: stažení .py (s hlavičkou v komentáři), kopírování do schránky
                      (se zálohou přes execCommand), výběr souboru .py; vše offline
  result-code.js    – kód výsledku soutěže (sdílí hra i vysledky.html): vlastní SHA-256 + HMAC (funguje i ze
                      souboru), JSON → base64url + podpis, výpočet bodů, kontroly smysluplnosti, findAll v textu
  result.js         – okno 🏆 Výsledek do soutěže: jméno, příjmení, kód soutěže, rozpis bodů, uložení souboru
                      přes showSaveFilePicker (jinak stažení), kopírování kódu, smazání profilu pro dalšího žáka
  library-data.js   – knihovna Bibliothéké: 36 hesel (Hekaté, bohové, bytosti, lidé, symboly, řecká slova),
                      sys = systémy lodi, které na heslo odkazují
  library.js        – okno knihovny (🏛) ve stylu deníku: oddíly, hledání, odkazy mezi hesly,
                      openFor(klíč systému) pro klik na řecký název v zadání
  sphinx-data.js    – Sfinga: 13 okruhů úloh (quiz, fill, match, order, calc s generátorem čísel,
                      bug, write s testy proti vzorovému řešení, cipher, UML diagramy),
                      k nim se přidají otázky „Co se stane?“ z úrovní okruhu
  sphinx.js         – Sfinga (🧩): výběr pestré sady úloh, ovládání typů úloh, kontrola přes Pyodide
                      (doplňovačka a pořadí uznají každé řešení se správným výstupem), kreslení UML do SVG, rady Métis ve 3 krocích,
                      hvězdy do storage (sphinx)
  sandbox.js        – pískoviště: volný Python s vlastním editorem a terminálem, ukázky k osnově,
                      kód se ukládá do profilu (sandbox)
  simulator-data.js – 6 misí simulátoru štítu: zadání, výchozí kód, generátor kol (gen), referenční
                      rozhodnutí (best) a systém, který misi odemkne (unlock)
  simulator.js      – simulátor štítu Aigis: Python harness (_hk_sim) spustí program hráče pro všechna kola
                      najednou, JS pak průlet přehraje jako animaci; hodnocení 0–3 ★ relativně k nejlepšímu
                      možnému výsledku; hvězdy a kód misí v profilu (sim)
  python-engine.js  – načtení Pyodide, běh kódu, zachycení výstupu, limit kroků, české vysvětlení chyb, REPL
  metis.js          – palubní AI Métis (předstíraná, offline): rozpozná typ dotazu, ohodnotí jeho kvalitu
                      (kontext / konkrétnost / cíl), potichu prověří kód hráče a složí odpověď; nikdy nedá řešení.
                      Plovoucí avatar vpravo dole, nemodální dialog (lze přetáhnout), bublina po opakovaných chybách
  metis-face.js     – obličej Métis v CRT kvalitě: SVG kresba → malý rastr → dithering → svítící body s řádkováním;
                      mrká, při odpovědi hýbe ústy, občas zarušení
  metis-mistakes.js – katalog typických omylů (obecné + pro každý z 21 levelů): statická kontrola kódu
                      bez spuštění; vrací řádek, číslo úkolu a návodnou poznámku (nikdy řešení)
  predict-data.js   – hádanky „Co se stane?“: 2 ke každému levelu (kód, 3 možnosti, správná, vysvětlení);
                      správnost ověřena spuštěním v Pythonu; první tipy v profilu (predict)
  metis-data.js     – znalosti Métis: slovník pojmů (vysvětlení + příklad) a ke každému úkolu všech 21 levelů
                      jedna navádějící otázka; nový level = přidat položku do LEVELS
  levels/
    roadmap.js      – metadata všech 20 systémů (název, koncept, stav)
    level01.js      – plná data úrovně 1
  game.js           – řídicí logika: obrazovky, briefing, nápovědy, ověření, postup
docs/ARCHITEKTURA.md
```

## 3. Formát úrovně

```js
HEKATE.registerLevel({
  id: 1,
  system: "faros",                 // klíč systému na mapě lodi
  title: "...",
  concepts: ["print()", "..."],
  damage: "Hlášení o poškození (příběh)",
  theory: "HTML – výklad nové látky (Kodex)",
  task: ["krok 1", "krok 2"],       // co přesně má hráč udělat
  starterCode: "...",               // poškozený kód, který hráč opravuje
  hints: ["...", "...", "..."],     // postupně odhalované, poslední = řešení
  check: "...Python kód ověření...",// viz níže
  successText: "..."
});
```

**Ověření (`check`)** je Python kód, který se spustí po kódu hráče v odděleném prostoru a má k dispozici:

- `output` – vše, co hráčův program vypsal,
- `lines` – výstup rozdělený na řádky (bez okrajových mezer),
- `ns` – proměnné, funkce a třídy, které hráč vytvořil (pro OOP úrovně: `ns["Dron"]` …),
- `source` – zdrojový text hráče, `code` – totéž bez komentářů,
- `get("jmeno")` – hodnota proměnné hráče (nebo `None`),
- `call(get("fce"), 3, 4)` – bezpečně zavolá funkci hráče; vrací `.value`, `.output`, `.lines`, `.error` (výjimka jako slovník `{"type", "message"}`, nebo `None`); `is_func("fce")` ověří, že funkce existuje,
- `rerun({"teplota": 30})` – spustí kód hráče znovu, jen první přiřazení do `teplota` nahradí hodnotou 30; vrací objekt s `.output`, `.lines`, `.error`, `.get()`. Slouží k ověření, že program funguje obecně (podmínky, cykly), ne jen pro výchozí data,
- `code_of("jmeno")` – poslední řádek, kde hráč do proměnné přiřazuje (např. pro kontrolu, že použil `//` nebo `int()`),
- `expect(podmínka, "česká zpráva při nesplnění", task=N)` – `task` je nepovinné číslo úkolu, ke kterému kontrola patří.

Díky tomu lze v pozdějších úrovních testovat funkce (`ns["vypocti_kurz"](3, 4) == 5`), třídy, dědičnost apod.

## 4. Python engine

- Kód hráče běží v souboru `<hekate>` ve vlastním jmenném prostoru.
- `stdout`/`stderr` se zachytí a zobrazí v terminálu.
- **Ochrana proti nekonečným cyklům:** `sys.settrace` počítá řádky, po 200 000 krocích běh ukončí (důležité od úrovně s `while`).
- Chyby se zobrazují jako originální hláška Pythonu + **české vysvětlení** (NameError, SyntaxError, IndentationError, TypeError, …) + číslo řádku zvýrazněné v editoru.
- Terminál má i řádek REPL (`>>>`) pro zkoušení příkazů.

## 5. Herní smyčka

1. Úvod: příběh, jméno, výběr avataru (uloženo).
2. Palubní deska: mapa lodi (20 systémů), vybraný systém → hlášení závady, Kodex (teorie), úkol, nápovědy.
3. Hráč upraví kód → **Spustit** (jen běh) / **Opravit systém** (běh + ověření).
4. Úspěch → systém na mapě zezelená, odemkne se další. Ukládá se počet pokusů a použitých nápověd.
5. Postup je striktně lineární.

## 6. Návrh 21 úrovní

Každý systém nese řecké jméno, oprava je vždy „opravit / dopsat poškozený kód“.

| # | Systém | Závada | Učivo |
|---|---|---|---|
| 1 | **Fáros** – komunikační maják | vysílací program obsahuje překlepy | `print()`, řetězce, komentáře, čtení chybové hlášky |
| 2 | **Pneuma** – podpora života | chybí nastavení kyslíku a tlaku | proměnné, přiřazení, pojmenování |
| 3 | **Aisthésis** – senzory | senzory vrací text místo čísel | datové typy `int`, `float`, `str`, `bool`, `type()`, převody |
| 4 | **Metron** – rozvod energie | špatný výpočet spotřeby | aritmetika, `//`, `%`, `**`, priorita operátorů |
| 5 | **Logos** – archiv zpráv | zprávy jsou zkomolené | metody řetězců, indexy, řezy, f‑stringy |
| 6 | **Thermos** – termoregulace | regulátor nereaguje | `if / elif / else`, porovnávání |
| 7 | **Kleis** (Hekatin klíč) – bezpečnostní zámky | zámky se otevírají chybně | `and`, `or`, `not`, složené podmínky |
| 8 | **Kryptá** – kryokomory se vzorky | rozházený seznam vzorků | seznamy, `append`, `len`, `in`, indexy |
| 9 | **Hélios** – solární panely | panely je nutné kalibrovat jeden po druhém | `for`, `range()`, akumulace |
| 10 | **Hydór** – chladicí okruh | čerpadlo musí běžet, dokud tlak neklesne | `while`, `break`, `continue` |
| 11 | **Astron** – navigace | chybí výpočetní rutiny | funkce, parametry, `return` |
| 12 | **Mnémé** – genetický katalog | katalog druhů je nečitelný | slovníky, procházení `items()` |
| 13 | **Aigis** – štíty | štíty padají při chybném vstupu | `try / except`, `raise` |
| 14 | **Ergatés** – opravný dron | dron neexistuje, jen jeho plán | `class`, objekt, instance |
| 15 | **Techné** – fabrikátor | stroj nezná své parametry | `__init__`, atributy, metody, `self` |
| 16 | **Pyr** – reaktor | kdokoliv může nastavit nebezpečný výkon | zapouzdření, `_atribut`, `@property`, validace |
| 17 | **Moirai** – moduly lodi | každý modul má vlastní kopii kódu | dědičnost, `super()` |
| 18 | **Nomos** – protokol modulů | nové moduly nedodržují povinné rozhraní a loď za letu padá | abstraktní třídy: `from abc import ABC, abstractmethod`, povinné metody, proč nejde vytvořit instanci ABC |
| 19 | **Chimaira** – rozhraní senzorů | různé senzory, jedno rozhraní | polymorfismus přes společnou ABC, překrývání metod |
| 20 | **Kybernétés** – řídicí jádro | jádro nedokáže vypsat stav systémů | kompozice, `__str__`, `__repr__`, `__eq__`, `__len__` |
| 21 | **Trioditis** – hlavní pohon | finální integrace | vše dohromady: loď jako objekt složený ze systémů, výpočet kurzu k nové planetě |

Gradace: 1–5 základy syntaxe, 6–10 řízení toku, 11–13 struktura programu, 14–21 OOP.

Cílová skupina: začátečníci, nižší ročníky 4letých gymnázií a IT oborů SŠ. Hráč je oslovován jako **kapitán** (mužský rod), avatar může být muž i žena.

Od zhruba 8. úrovně může mít úroveň **více dílčích úkolů** (2–4). Každá kontrola `expect(..., task=N)` patří k úkolu N; panel Úkol pak průběžně odškrtává splněné úkoly a zvýrazní ten, na kterém hráč uvízl.
