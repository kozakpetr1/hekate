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
| Zobrazit celou loď / přejít na jiný systém | ⌖ Celá loď | |
| Zvuk zapnout / vypnout | 🔊 v horní liště | |
| Lodní deník | 📜 v horní liště | `↑` `↓` mezi záznamy, `Esc` zavře |
| Odznaky | 🏅 v horní liště | |
| Pískoviště (volný Python) | 🧪 v horní liště | `Ctrl+Enter` spustí, `Esc` zavře |
| Skrýt / zobrazit panel se systémem | ▴ Skrýt | |

U každého systému najdeš záložky **Hlášení závady**, **Kodex** (výklad učiva), **Úkol** a **Nápověda**. Nápovědy se odkrývají postupně a poslední z nich obsahuje řešení.

### Odznaky

Za pokrok a dobré návyky získává kapitán **odznaky** (🏅 v horní liště, celkem 16). Jsou ve dvou skupinách:

- **Cesta lodí:** milníky osnovy, například základy Pythonu, cykly, funkce, OOP a celá hra.
- **Dovednosti a přístup:**
  - oprava na první pokus a série tří takových oprav;
  - opravy bez nápovědy;
  - vytrvalost (oprava po 5 a více pokusech);
  - pět různých druhů chyb („chyba je učitel“);
  - dobře položené dotazy na Métis;
  - pískoviště, lodní deník a export postupu.

Nový odznak se ohlásí oznámením vlevo dole. Odznaky se ukládají s postupem a přenášejí exportem.

### Pískoviště

**Pískoviště** (🧪 v horní liště) je volný Python mimo opravy lodi: nic se nehodnotí ani nepočítá do pokusů. Má vlastní editor, terminál s vysvětlením chyb a nabídku **ukázek** ke všem pojmům ze hry (od `print()` po dědičnost), které lze upravovat. Kód se v pískovišti průběžně ukládá.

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

Métis není skutečný jazykový model: běží offline a nic nikam neposílá.

## Pro vývojáře

Struktura projektu a popis jednotlivých souborů jsou v [docs/ARCHITEKTURA.md](docs/ARCHITEKTURA.md).
