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
| Skrýt / zobrazit panel se systémem | ▴ Skrýt | |

U každého systému najdeš záložky **Hlášení závady**, **Kodex** (výklad učiva), **Úkol** a **Nápověda**. Nápovědy se odkrývají postupně a poslední z nich obsahuje řešení.

### Métis – palubní AI

Místo nápovědy se můžeš zeptat palubní umělé inteligence **Métis** (Μῆτις): klikni na její obličej v pravém dolním rohu. Když ti program opakovaně padá, sama se nabídne bublinou. Okno s ní lze přetáhnout, aby nezakrývalo kód (dvojklik na hlavičku ho vrátí do rohu), a zavřít klávesou Esc. Prověří tvůj program, vysvětlí chybu nebo pojem a navede tě otázkou. Hotové řešení ale nikdy neprozradí. Její jádro je poškozené, takže čím lépe se zeptáš, tím přesněji odpoví. Dobrý dotaz má tři části:

- **Kontext** – co se děje (co hlásí terminál, na kterém řádku, co jsi zkusil),
- **Konkrétnost** – čeho se týká (úkol, řádek, proměnná, pojem),
- **Cíl** – co chceš (vysvětlit, najít chybu, poradit další krok).

Pod každým dotazem uvidíš, které části se povedly. Métis není skutečný jazykový model: běží offline a nic nikam neposílá.

## Pro vývojáře

Struktura projektu a popis jednotlivých souborů jsou v [docs/ARCHITEKTURA.md](docs/ARCHITEKTURA.md).
