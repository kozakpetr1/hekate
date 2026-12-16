/* =========================================================
   O HŘE — úvodní seznámení: příběh, cíl, jak hrát, co je na palubě
   Modální okno s obsahem vlevo a kapitolami vpravo.
   Otevírá ho tlačítko ❔ v horní liště (vedle zvuku).
   ========================================================= */
window.HEKATE = window.HEKATE || {};

HEKATE.Guide = (function () {
  let el = {};

  const CHAPTERS = [
    { id: "pribeh", t: "Příběh", html: `
      <p class="gd-lead">Země utichla. Poslední živé buňky planety spí v kryokomorách lodi <b>Hekaté</b> – archy, která veze semena,
      zvířata a paměť Země k založení nové kolonie.</p>
      <p>Jsi <b>kapitán</b> a zároveň jediný člověk na palubě. Loď prolétla mračnem mikrometeoritů, hibernační kapsle tě probudila
      o tři roky dřív, než měla, a kolem bliká jen rudé světlo poruch. Poškozeno je <b>21 systémů</b>: maják, vzduch, senzory,
      kryokomory, reaktor, štíty i navigace.</p>
      <p>Mluvit můžeš jen s <b>Métis</b>, palubní umělou inteligencí. Náraz zasáhl i její jádro, takže zpočátku odpovídá jen v útržcích.
      S každým opraveným systémem se jí daří lépe.</p>
      <p>Systémy opravuješ přes palubní terminál v jazyce <b>Python</b>. Jeden po druhém, až dovedeš Hekaté k planetě Kerberos-7
      a do Údolí Lété.</p>
      <div class="myth">Hekaté byla řecká bohyně křižovatek, cest a klíčů. Každý systém lodi nese jméno z řecké mytologie
      a v hlášení o závadě se dozvíš, odkud pochází.</div>` },

    { id: "cil", t: "Cíl hry", html: `
      <p><b>Herní cíl:</b> opravit všech 21 systémů, zachránit náklad a přistát.</p>
      <p><b>Co se naučíš:</b> základy Pythonu a objektového programování. Systémy jdou za sebou tak, jak na sebe navazuje učivo:</p>
      <table class="gd-table">
        <tr><td>1–7</td><td>výpis, proměnné, datové typy, operátory, řetězce, podmínky</td></tr>
        <tr><td>8–10</td><td>seznamy, cykly <code>for</code> a <code>while</code></td></tr>
        <tr><td>11–13</td><td>funkce, slovníky, výjimky</td></tr>
        <tr><td>14–20</td><td>třídy a objekty, zapouzdření, dědičnost, abstraktní třídy, polymorfismus, kompozice</td></tr>
        <tr><td>21</td><td>všechno dohromady: výběr planety a přistání</td></tr>
      </table>
      <p>Další systém se odemkne, až opravíš předchozí. K opraveným se můžeš kdykoli vrátit přes <b>⌖ Celá loď</b>.</p>` },

    { id: "oprava", t: "Jak opravit systém", html: `
      <ol class="gd-steps">
        <li><b>Hlášení závady</b> – co se porouchalo a proč. Začni tady.</li>
        <li><b>Kodex</b> – výklad učiva s příklady. Všechno, co k opravě potřebuješ, je tu.</li>
        <li><b>Úkol</b> – co přesně máš v kódu udělat a jaký výstup se očekává. Splněné úkoly se odškrtávají.</li>
        <li>Uprav kód v editoru a vyzkoušej ho tlačítkem <b>▶ Spustit</b>. Výstup i případnou chybu uvidíš v terminálu,
          chyba je vysvětlená česky a řádek s ní se zvýrazní.</li>
        <li>Až program funguje, klikni na <b>⚒ Opravit systém</b>. Diagnostika program ověří, často i s jinými daty,
          takže musí fungovat obecně, ne jen pro jeden příklad.</li>
      </ol>
      <p>Když se zasekneš, v záložce <b>Nápověda</b> se dají odkrývat rady jedna po druhé. Poslední z nich je celé řešení,
      ale zkus to nejdřív sám – za opravu bez nápovědy jsou odznaky.</p>
      <p>Pokusy se počítají, ale nic se tím neztratí. Chyba je na palubě běžná věc a terminál ti řekne, co s ní.</p>` },

    { id: "metis", t: "Métis", html: `
      <p><b>Métis</b> je palubní AI – její obličej najdeš vpravo dole. Prověří tvůj program, vysvětlí chybu nebo pojem
      a navede tě otázkou. <b>Hotové řešení ti ale nedá.</b></p>
      <p>Její jádro je poškozené, takže čím lépe se zeptáš, tím lépe odpoví. Dobrý dotaz má tři části:</p>
      <ul>
        <li><b>Kontext</b> – co se děje (co hlásí terminál, co jsi zkusil),</li>
        <li><b>Konkrétnost</b> – čeho se to týká (úkol, řádek, proměnná, pojem),</li>
        <li><b>Cíl</b> – co chceš vědět (vysvětlit, najít chybu, poradit další krok).</li>
      </ul>
      <p class="gd-ex">„Na řádku 5 mi to hlásí TypeError. Úkol 2 – proč nejde sečíst teplota a 5?“</p>
      <p>Métis si pamatuje rozhovor, takže se můžeš doptat: „proč?“, „nerozumím“, „a co dál?“.
      Sama se ozve, když vidí v kódu častý omyl nebo když ti program opakovaně padá.</p>
      <p>Občas ti nabídne hádanku <b>Co se stane?</b> – ukáže krátký kód a ty tipuješ, co vypíše. Hádanku si můžeš
      vyžádat i odkazem pod jejím oknem.</p>` },

    { id: "paluba", t: "Co je ještě na palubě", html: `
      <div class="gd-grid">
        <div><b>📜 Lodní deník</b><p>Po každé opravě přibude záznam kapitána. Dohromady vyprávějí příběh plavby.
          U záznamu si můžeš znovu přehrát scénu opravy.</p></div>
        <div><b>🎬 Scény</b><p>Po opravě se přehraje krátká scéna: systém ožije a kapitán prohodí pár slov s Métis.
          Přeskočíš ji klávesou Esc.</p></div>
        <div><b>🎮 Simulátor štítu</b><p>Nepovinné mise: tvůj program řídí štít v pásu asteroidů a ty sleduješ, jak se mu daří.
          Mise se odemykají opravou systémů. Až 3 hvězdy za misi.</p></div>
        <div><b>🧩 Sfinga</b><p>Hlavolamy na procvičení Pythonu: kvízy, doplňovačky, propojovačky, rozházené řádky kódu,
          hledání chyb, psaní vlastního kódu, šifry a UML diagramy tříd. Všechny okruhy jsou volné hned od začátku, Métis poradí.</p></div>
        <div><b>🏛 Knihovna</b><p>Co znamenají řecká jména ve hře: Hekaté, Métis, Moiry, Chiméra i slova jako logos nebo kybernétés.
          Heslo systému otevřeš i kliknutím na jeho řecký název v zadání.</p></div>
        <div><b>🧪 Pískoviště</b><p>Volný Python bez hodnocení. Vyzkoušej si cokoli, nebo si otevři ukázku k libovolnému pojmu.</p></div>
        <div><b>🏅 Odznaky</b><p>Za pokrok i za dobré návyky: oprava napoprvé, bez nápovědy, dobré dotazy na Métis, hádanky, mise…</p></div>
        <div><b>⌖ Mapa lodi</b><p>Celá loď s vyznačenými systémy. Najetím zjistíš, co který systém učí, kliknutím na něj přejdeš.</p></div>
      </div>` },

    { id: "ovladani", t: "Ovládání", html: `
      <table class="gd-table gd-keys">
        <tr><td>Spustit program</td><td>▶ Spustit · <kbd>Ctrl</kbd>+<kbd>Enter</kbd></td></tr>
        <tr><td>Ověřit opravu</td><td>⚒ Opravit systém · <kbd>Ctrl</kbd>+<kbd>Shift</kbd>+<kbd>Enter</kbd></td></tr>
        <tr><td>Vrátit původní kód</td><td>↺ Původní kód</td></tr>
        <tr><td>Editor na celou obrazovku</td><td>⤢ v hlavičce editoru · <kbd>Esc</kbd> zmenší</td></tr>
        <tr><td>Kopírovat / stáhnout kód (.py)</td><td>⧉ / ⤓ v hlavičce editoru · u úkolu až po opravě systému</td></tr>
        <tr><td>Otevřít vlastní soubor .py</td><td>📂 Načíst .py v pískovišti</td></tr>
        <tr><td>Odsazení bloku</td><td><kbd>Tab</kbd> / <kbd>Shift</kbd>+<kbd>Tab</kbd> (4 mezery)</td></tr>
        <tr><td>Rychlý příkaz Pythonu</td><td>řádek <code>&gt;&gt;&gt;</code> pod terminálem</td></tr>
        <tr><td>Celá loď / jiný systém</td><td>⌖ Celá loď</td></tr>
        <tr><td>Zavřít okno, přeskočit scénu</td><td><kbd>Esc</kbd></td></tr>
        <tr><td>Odznaky · pískoviště · simulátor · Sfinga · deník · knihovna · výsledek do soutěže · zvuk · tento průvodce</td><td>🏅 🧪 🎮 🧩 📜 🏛 🏆 🔊 ❔ v horní liště</td></tr>
      </table>` },

    { id: "postup", t: "Uložení postupu", html: `
      <p>Postup se ukládá automaticky do prohlížeče na tomto počítači – rozepsaný kód, opravené systémy, odznaky i deník.
      Hra nepotřebuje internet ani účet a nic nikam neposílá.</p>
      <p>Chceš pokračovat jinde, třeba doma? Pod svým jménem vpravo nahoře klikni na <b>export</b> – stáhne se soubor s postupem.
      Na druhém počítači ho nahraješ přes <b>import</b>.</p>
      <p><b>Nový profil</b> smaže postup a začne hru od začátku. Předtím si raději udělej export.</p>` }
  ];

  function mount() {
    const box = document.createElement("div");
    box.className = "guide-dlg hidden";
    box.setAttribute("role", "dialog");
    box.setAttribute("aria-modal", "true");
    box.setAttribute("aria-label", "O hře");
    box.innerHTML = `
      <div class="guide-card panel">
        <header class="lb-head">
          <div>
            <div class="lb-title">O hře <span lang="grc">Ἑκάτη</span></div>
            <div class="lb-sub">Průvodce pro nového kapitána · příběh, cíl a co všechno na palubě najdeš</div>
          </div>
          <button type="button" class="lb-close" aria-label="Zavřít (Esc)" title="Zavřít (Esc)">×</button>
        </header>
        <div class="guide-body">
          <nav class="guide-nav" aria-label="Kapitoly">
            ${CHAPTERS.map((c, i) => `<button type="button" data-ch="${c.id}"><span>${i + 1}</span>${c.t}</button>`).join("")}
          </nav>
          <div class="guide-page" tabindex="0">
            ${CHAPTERS.map(c => `<section id="gd-${c.id}"><h2>${c.t}</h2>${c.html}</section>`).join("")}
          </div>
        </div>
      </div>`;
    document.body.appendChild(box);
    el = { box, page: box.querySelector(".guide-page"), nav: box.querySelector(".guide-nav") };
    box.addEventListener("click", e => { if (e.target === box) close(); });
    box.querySelector(".lb-close").addEventListener("click", close);
    el.nav.addEventListener("click", e => {
      const b = e.target.closest("[data-ch]");
      if (!b) return;
      const sec = el.page.querySelector("#gd-" + b.dataset.ch);
      el.page.scrollTo({ top: sec.offsetTop - el.page.offsetTop - 4, behavior: "smooth" });
    });
    // zvýrazni kapitolu, kterou právě čteš
    el.page.addEventListener("scroll", markCurrent);
    document.addEventListener("keydown", e => { if (e.key === "Escape" && !box.classList.contains("hidden")) close(); });
  }

  function markCurrent() {
    const top = el.page.scrollTop + 40;
    let cur = CHAPTERS[0].id;
    el.page.querySelectorAll("section").forEach(s => { if (s.offsetTop - el.page.offsetTop <= top) cur = s.id.slice(3); });
    if (el.page.scrollTop + el.page.clientHeight >= el.page.scrollHeight - 4) cur = CHAPTERS[CHAPTERS.length - 1].id;
    el.nav.querySelectorAll("button").forEach(b => b.classList.toggle("on", b.dataset.ch === cur));
  }

  function open() {
    el.box.classList.remove("hidden");
    el.page.scrollTop = 0;
    markCurrent();
    setTimeout(() => el.page.focus({ preventScroll: true }), 50);
  }
  function close() { el.box.classList.add("hidden"); }

  function init() { mount(); }
  return { init, open, close };
})();
