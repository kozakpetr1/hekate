/* =========================================================
   BIBLIOTHÉKÉ — knihovna řeckých jmen, která hráč ve hře potká
   Všechna hesla jsou otevřená od začátku.
     group – oddíl v seznamu
     sys   – klíče systémů lodi (roadmap.key), které na heslo odkazují
             (klik na řecký název systému v zadání úrovně otevře heslo)
     html  – text hesla; <a data-lib="id"> odkazuje na jiné heslo
     ship  – souvislost s lodí Hekaté
     src   – hlavní antické prameny
   Kde se verze mýtů liší, text to říká.
   ========================================================= */
window.HEKATE = window.HEKATE || {};

HEKATE.LibraryData = {
  groups: [
    { id: "hekate", title: "Hekaté" },
    { id: "bohove", title: "Bohové a Titáni" },
    { id: "bytosti", title: "Bytosti a příšery" },
    { id: "lide", title: "Hrdinové a lidé" },
    { id: "symboly", title: "Symboly a místa" },
    { id: "slova", title: "Slova, která přežila" }
  ],
  entries: [
    /* ======================================================= HEKATÉ */
    { id: "hekate", group: "hekate", name: "Hekaté", greek: "Ἑκάτη", tag: "bohyně cest, prahů, noci a světla ve tmě",
      html: `
<p>Hekaté patří k nejzáhadnějším bohyním řeckého světa. Nebyla jednou z dvanácti olympských bohů a badatelé soudí, že její kult
mohl do Řecka přijít z Malé Asie, nejspíš z Kárie. Přesto ji Řekové uctívali po celé zemi: u městských bran, na prazích domů
i na křižovatkách cest.</p>
<h3>Hésiodova Hekaté</h3>
<p>Nejstarší podrobný popis přináší básník Hésiodos v <i>Theogonii</i> (Zrození bohů, asi 700 př. n. l.). Hekaté je u něj dcerou
Titána Persa a Asterie, bohyně hvězdné noci. Hésiodos o ní píše s nečekanou úctou: Zeus ji prý ctil nade všechny ostatní
a ponechal jí podíl na zemi, na moři i na hvězdném nebi. Pomáhá tomu, komu chce: soudcům při rozhodování, vojákům v boji,
jezdcům a závodníkům, rybářům na moři i pastýřům u stád. Tady ještě nejde o temnou bohyni, ale o mocnou a laskavou ochránkyni.</p>
<h3>Pochodně pro Démétru</h3>
<p>Nejznámější příběh s Hekaté vypráví <i>Homérský hymnus na Démétru</i>. Když bůh podsvětí Hádés unesl Persefonu, dceru bohyně
<a data-lib="demeter">Démétér</a>, slyšeli její výkřik jen dva: <a data-lib="helios">Hélios</a> na nebi a Hekaté ve své jeskyni.
Démétér hledala dceru devět dní s hořícími pochodněmi v rukou. Desátého dne jí vyšla naproti Hekaté, také se světlem v ruce,
a společně šly za Héliem, který jim prozradil, kdo dívku odvedl. Když se Persefona později směla vracet na zem, Hekaté se stala
její stálou průvodkyní na cestě mezi světy.</p>
<h3>Bohyně křižovatek a prahů</h3>
<p>Postupně se z Hekaté stala bohyně všeho, co leží „mezi“: prahů, bran, křižovatek, soumraku a noci, přechodu mezi světem živých
a mrtvých. Na křižovatkách stávaly její sochy, <i>hekataia</i>, často se třemi těly či třemi tvářemi, aby hleděla do všech cest
najednou. Sochař Alkamenés vytvořil takovou trojí Hekaté v Athénách už v 5. století př. n. l. Na křižovatky jí lidé za novoluní
nosili obětní jídlo, takzvané Hekatiny večeře. Provázeli ji psi, kteří v noci štěkají na cestách.</p>
<p>Pozdější básníci z ní udělali i paní magie a kouzelných bylin. V <i>Argonautice</i> Apollónia z Rhodu je její kněžkou čarodějka
Médeia. Měla mnoho přízvisek: <i>Trioditis</i> (ta z trojcestí, viz <a data-lib="trioditis">Trioditis</a>), <i>Propylaia</i>
(ta před branou), <i>Kleidúchos</i> (ta, jež drží klíče, viz <a data-lib="kleis">Hekatin klíč</a>) a <i>Fósforos</i>
(nositelka světla). Římané ji znali jako Trivii.</p>
<h3>Symboly</h3>
<p>Na vyobrazeních drží Hekaté nejčastěji dvě pochodně. Dalšími jejími znameními jsou klíč, pes a trojí podoba. Pochodeň svítí
na cestu ve tmě, klíč otevírá a zavírá přechody, trojí tvář vidí všechny směry, kterými se dá jít.</p>`,
      ship: `Archa nese jméno bohyně, která svítí na cestu ve tmě a provází poutníky mezi světy, tak jako provázela Persefonu.
Loď je daleko od Země, ve tmě, a musí najít cestu. První opravený systém je maják (pochodeň), zámky lodi nesou jméno Hekatina klíče
a hlavní pohon, který rozhodne, kudy dál, se jmenuje po Hekaté z trojcestí.`,
      src: "Hésiodos, Theogonie 404–452 · Homérský hymnus na Démétru · Apollónios Rhodský, Argonautika · Pausaniás, Cesta po Řecku 2.30" },

    /* ======================================================= BOHOVÉ */
    { id: "metis", group: "bohove", name: "Métis", greek: "Μῆτις", tag: "bohyně moudrosti a důvtipu",
      html: `
<p>Métis byla jednou z Ókeanoven, dcer Titána Ókeana a Téthys. Její jméno znamená moudrost, ale ne tu knižní: řecké slovo
<i>métis</i> označuje praktický důvtip, schopnost najít řešení tam, kde síla nestačí. Homér nazývá chytrého Odyssea
<i>polymétis</i>, „mnohoúmyslný“.</p>
<p>Podle Apollodóra pomohla Métis mladému Diovi proti jeho otci Kronovi, který spolykal vlastní děti. Dala Kronovi lék, po kterém
je všechny vyvrhl, a Zeus tak získal sourozence, s nimiž pak Titány porazil. Hésiodos ji uvádí jako Diovu první manželku. Když se
ale Zeus dozvěděl věštbu, že jejich syn by ho jednou svrhl, Métis spolkl. Hésiodos dodává, že ji spolkl proto, aby mu napříště
radila zevnitř. Z Diovy hlavy se pak narodila bohyně Athéna, už dospělá a v plné zbroji.</p>`,
      ship: "Palubní AI se jmenuje po bohyni důvtipu, která radí, ale nerozhoduje. Rozhoduje kapitán.",
      src: "Hésiodos, Theogonie 886–900 · Apollodóros, Bibliothéké 1.2.1 · Homér, Odysseia" },

    { id: "demeter", group: "bohove", name: "Démétér a Persefona", greek: "Δημήτηρ · Περσεφόνη", tag: "bohyně obilí a její dcera",
      html: `
<p>Démétér, dcera Krona a Rhey, byla bohyní obilí, úrody a obdělané země. Její dcera Persefona (zvaná také Koré, „dívka“) sbírala
jednou na louce květiny, když se pod ní rozevřela země a bůh podsvětí Hádés ji odvezl do své říše, se svolením jejího otce Dia.</p>
<p>Démétér hledala dceru devět dní s pochodněmi, nejedla a nemyla se. Pomohla jí teprve <a data-lib="hekate">Hekaté</a>
a <a data-lib="helios">Hélios</a> jí prozradil, co se stalo. Rozhněvaná bohyně přestala dávat zemi úrodu, a lidem i bohům hrozil
hlad. Zeus nakonec poslal pro Persefonu posla Herma. Hádés ji pustil, dal jí ale předtím ochutnat zrnko granátového jablka. Kdo
okusí jídlo podsvětí, musí se tam vracet, a tak Persefona tráví část roku dole a část nahoře s matkou.</p>
<p>Řekové tím vysvětlovali roční období: když je Persefona v podsvětí, země odpočívá; když se vrací, všechno znovu raší. Na příběhu
stála i slavná eleusínská mystéria, tajné obřady, o kterých zasvěcení nesměli mluvit.</p>`,
      ship: "Archa veze ze Země semena, obilí a živé vzorky uložené v kryokomorách: dary Démétér, které mají znovu vyklíčit na nové planetě.",
      src: "Homérský hymnus na Démétru · Hésiodos, Theogonie 912–914 · Ovidius, Proměny 5" },

    { id: "helios", group: "bohove", name: "Hélios", greek: "Ἥλιος", tag: "Slunce, které vidí všechno", sys: ["helios"],
      html: `
<p>Hélios je Slunce samo. Byl synem Titánů Hyperíona a Theie a bratrem Seléné (Měsíce) a Éós (Jitřenky). Každý den projíždí
oblohu od východu k západu ve voze taženém ohnivými koni. Podle některých básníků se v noci plaví po světovém oceánu ve zlatém poháru
zpátky na východ, aby mohl ráno znovu vyjet.</p>
<p>Protože shora vidí všechno, býval svědkem i tam, kde ostatní mlčeli. Démétře prozradil, kdo unesl Persefonu, a podle
<i>Odysseie</i> donesl Héfaistovi zprávu o nevěře jeho ženy Afrodíty. Nejsmutnější příběh se týká jeho syna Faethónta, který si
vyprosil, aby směl jeden den řídit sluneční vůz. Koně se mu vymkli, vůz spaloval zemi a Zeus ho musel zasáhnout bleskem.</p>
<p>Na ostrově Rhodos stála Héliova obrovská bronzová socha, Rhodský kolos, jeden ze sedmi divů světa.</p>`,
      ship: "Po Héliovi se jmenují solární panely lodi, které ze slunečního světla dělají energii.",
      src: "Homérský hymnus na Hélia · Homérský hymnus na Démétru · Homér, Odysseia 8 a 12 · Ovidius, Proměny 2" },

    { id: "mnemosyne", group: "bohove", name: "Mnémosyné a Mnémé", greek: "Μνημοσύνη · Μνήμη", tag: "Paměť a matka Múz", sys: ["mneme"],
      html: `
<p>Mnémosyné, Paměť, byla Titánka, dcera Úrana (Nebe) a Gaie (Země). Se Diem měla devět dcer, Múzy, bohyně básnictví, hudby,
dějepisu a astronomie. Řekové to tak cítili logicky: bez paměti není báseň ani příběh. Pěvci v době, kdy se ještě nepsalo,
přednášeli tisíce veršů zpaměti a na začátku vzývali Múzy, aby jim pomohly si vzpomenout.</p>
<p>Cestovatel Pausaniás zaznamenal starší podání, podle něhož se na hoře Helikón původně uctívaly jen tři Múzy: Meleté (Cvičení),
Mnémé (Paměť) a Aoidé (Zpěv). Paměť tu stojí přesně mezi cvičením a výkonem.</p>
<p>Ze stejného kořene pocházejí slova <i>mnemotechnika</i> (pomůcka k zapamatování), <i>amnézie</i> (ztráta paměti) a <i>amnestie</i>,
doslova „zapomenutí“ trestu.</p>`,
      ship: "Mnémé je genetický katalog lodi, paměť všeho živého, co archa veze. Odznak Mnémosyné získáš za uložení postupu do souboru.",
      src: "Hésiodos, Theogonie 53–79 a 915–917 · Pausaniás, Cesta po Řecku 9.29" },

    { id: "prometheus", group: "bohove", name: "Prométheus a oheň", greek: "Προμηθεύς · πῦρ", tag: "Titán, který přinesl lidem oheň", sys: ["pyr"],
      html: `
<p>Prométheus byl Titán, syn Íapeta. Jeho jméno se vykládá jako „ten, kdo myslí dopředu“, jeho bratr Epimétheus je „ten, kdo myslí
až potom“. Podle Hésioda Zeus lidem odepřel oheň a Prométheus ho tajně ukradl a donesl jim ho schovaný v duté stonce fenyklu.</p>
<p>Trest byl krutý. Zeus dal Prométhea přikovat ke skále, kam každý den přilétal orel a požíral mu játra, která přes noc znovu
dorostla. Vysvobodil ho až <a data-lib="herakles">Hérakles</a>. Lidé za oheň zaplatili také: Zeus jim poslal Pandoru
(viz <a data-lib="elpis">Pandora a Elpis</a>). V Aischylově tragédii <i>Spoutaný Prométheus</i> Titán říká, že lidi nenaučil jen
rozdělávat oheň, ale i počítat, psát, stavět a léčit.</p>
<p>Řecké slovo pro oheň, <i>pyr</i>, žije v <i>pyrotechnice</i>, v <i>pyromanovi</i> i v léku <i>antipyretiku</i>,
který snižuje horečku.</p>`,
      ship: "Reaktor lodi se jmenuje Pyr, oheň. Bez něj by archa neměla energii, tak jako lidé bez Prométheova daru.",
      src: "Hésiodos, Theogonie 507–616 · Hésiodos, Práce a dny 42–105 · Aischylos, Spoutaný Prométheus" },

    { id: "moirai", group: "bohove", name: "Moiry", greek: "Μοῖραι", tag: "tři sestry, které předou osud", sys: ["moirai"],
      html: `
<p>Moiry byly tři bohyně osudu. Klóthó („přadlena“) přede nit lidského života, Lachesis („ta, která přiděluje“) ji odměřuje
a Atropos („neodvratná“) ji v určený čas přestřihne. Každá má jinou úlohu a teprve dohromady tvoří celý osud.</p>
<p>Už Hésiodos uvádí dva rodokmeny: jednou jsou dcerami Noci (Nyx), jindy Dia a Themidy, bohyně řádu. Podle některých příběhů se
jejich rozhodnutí nemohli vzepřít ani sami bohové. Slovo <i>moira</i> znamená „podíl“ nebo „úděl“, tedy to, co komu připadne.
Římané Moiry znali jako Parky.</p>`,
      ship: "Moduly lodi se jmenují po Moirách: sestry s vlastní rolí a společným základem, jako třídy, které dědí od jednoho rodiče. Odznak Tři Moiry získáš za tři opravy po sobě, každou napoprvé a bez nápovědy.",
      src: "Hésiodos, Theogonie 217–222 a 904–906 · Platón, Ústava 10" },

    /* ======================================================= BYTOSTI */
    { id: "chimaira", group: "bytosti", name: "Chiméra", greek: "Χίμαιρα", tag: "tvor složený z lva, kozy a hada", sys: ["chimaira"],
      html: `
<p>Chiméra byla příšera, která pustošila kraj Lýkii v Malé Asii. Homér ji v <i>Iliadě</i> popisuje jako tvora, který je vpředu lev,
vzadu had a uprostřed koza, a chrlí oheň. Hésiodos jí dává tři hlavy a za matku Echidnu, napůl ženu a napůl hada.</p>
<p>Zabil ji hrdina Bellerofontés, který si s pomocí bohyně Athény zkrotil okřídleného koně Pégasa a zaútočil na ni ze vzduchu.
Slavná etruská bronzová socha Chiméry z Arezza je dnes ve Florencii.</p>
<p>Slovo <i>chiméra</i> dnes znamená přelud nebo nesplnitelnou představu. V biologii se tak říká organismu, který má buňky dvou
různých jedinců.</p>`,
      ship: "Rozhraní senzorů se jmenuje po Chiméře: jeden tvor, mnoho podob. Přesně o tom je polymorfismus, kdy různé třídy odpovídají na stejné volání každá po svém.",
      src: "Homér, Ilias 6.179–183 · Hésiodos, Theogonie 319–325 · Apollodóros, Bibliothéké 2.3" },

    { id: "kerberos", group: "bytosti", name: "Kerberos", greek: "Κέρβερος", tag: "strážce brány do podsvětí",
      html: `
<p>Kerberos byl pes, který hlídal vstup do Hádovy říše. Dovnitř pustil každého, ven nikoho. Hésiodos mu přisuzuje padesát hlav,
běžně se ale zobrazoval se třemi psími hlavami a hadím ocasem. Byl to sourozenec <a data-lib="chimaira">Chiméry</a>, dítě Týfóna
a Echidny.</p>
<p>Přelstít ho dokázalo jen málo lidí. Pěvec Orfeus ho uspal hrou na lyru, když sestupoval pro svou ženu Eurydiku.
<a data-lib="herakles">Hérakles</a> ho v posledním ze svých dvanácti úkolů vynesl holýma rukama na povrch, ukázal ho králi
Eurystheovi a zase vrátil.</p>`,
      ship: "Archa míří k planetě Kerberos-7 v soustavě hvězdy Kerberos. Přistát má v <a data-lib=\"lethe\">Údolí Lété</a>.",
      src: "Hésiodos, Theogonie 310–312 a 769–774 · Apollodóros, Bibliothéké 2.5.12 · Vergilius, Aeneis 6" },

    { id: "sfinga", group: "bytosti", name: "Sfinga", greek: "Σφίγξ", tag: "dávala hádanky, kdo neuhodl, zahynul",
      html: `
<p>Řecká Sfinga měla hlavu ženy, tělo lva a ptačí křídla. Podle nejznámější verze ji na město Théby poslala bohyně Héra. Usadila
se na skále u cesty a každému, kdo šel kolem, dala hádanku. Kdo neuhodl, toho zahubila.</p>
<p>Hádanka zněla zhruba takto: Co chodí ráno po čtyřech, v poledne po dvou a večer po třech? Odpověď našel až
<a data-lib="oidipus">Oidipús</a>: člověk. Jako dítě leze po čtyřech, dospělý chodí po dvou a ve stáří se opírá o hůl. Sfinga se
pak vrhla ze skály.</p>
<p>Egyptská sfinga je jiná bytost: lev s hlavou krále, strážce chrámů a hrobek, jako velká sfinga v Gíze. Řekové pro ni jen
použili své jméno.</p>`,
      ship: "Po Sfinze se jmenují hlavolamy na procvičení Pythonu. Tady za špatnou odpověď nehrozí nic, jen další pokus.",
      src: "Sofoklés, Král Oidipús · Apollodóros, Bibliothéké 3.5.8 · Hésiodos, Theogonie 326" },

    /* ======================================================= LIDÉ */
    { id: "oidipus", group: "lide", name: "Oidipús", greek: "Οἰδίπους", tag: "rozluštil hádanku, ale ne svůj osud",
      html: `
<p>Oidipús byl synem thébského krále Láia a královny Iokasté. Věštba předpověděla, že zabije otce a ožení se s matkou, a proto byl
jako nemluvně odnesen z města. Vyrostl v Korintu a o svém původu nic nevěděl. Když se věštbu dozvěděl, utekl z Korintu, aby se
jí vyhnul. Na místě, kde se stýkaly tři cesty, se pohádal s cizím mužem a zabil ho. Byl to Láios.</p>
<p>V Thébách pak rozluštil hádanku <a data-lib="sfinga">Sfingy</a>, osvobodil město a jako odměnu dostal trůn i ruku ovdovělé
královny. Když po letech vyšla pravda najevo, Iokasté se zabila a Oidipús se oslepil. Příběh zpracoval Sofoklés v tragédii
<i>Král Oidipús</i>, jedné z nejhranějších her všech dob.</p>`,
      ship: "Odznak Oidipús získáš, když u Sfingy zvládneš všechny okruhy aspoň na dvě hvězdy.",
      src: "Sofoklés, Král Oidipús · Apollodóros, Bibliothéké 3.5.7–9" },

    { id: "perseus", group: "lide", name: "Perseus", greek: "Περσεύς", tag: "přemohl Medúsu díky odrazu ve štítu",
      html: `
<p>Perseus byl synem Dia a Danaé. Král Polydektés, který se chtěl Perseovy matky zbavit ochránce, ho poslal pro hlavu Medúsy,
Gorgony, jejíž pohled měnil každého v kámen. Na nemožný úkol nebyl sám: od bohů dostal okřídlené sandály, přilbu, která dělala
neviditelným, vak na hlavu a zahnutý meč. Bohyně Athéna mu dala lesklý štít.</p>
<p>Perseus se na Medúsu nedíval přímo, jen na její odraz ve štítu, a tak ji mohl porazit. Hlavu pak daroval Athéně, která ji
připevnila na svou <a data-lib="aigis">egidu</a>. Na zpáteční cestě zachránil princeznu Andromedu před mořskou obludou. Perseus
i Andromeda mají na nebi svá souhvězdí.</p>`,
      ship: "Odznak Perseův štít získáš za první misi v simulátoru štítu. I tam se k cíli jde nepřímo: přes program, který štít řídí.",
      src: "Apollodóros, Bibliothéké 2.4 · Ovidius, Proměny 4–5 · Hésiodos, Štít Héraklův" },

    { id: "herakles", group: "lide", name: "Hérakles", greek: "Ἡρακλῆς", tag: "dvanáct úkolů a nekonečná vytrvalost",
      html: `
<p>Hérakles, syn Dia a smrtelné Alkmény, byl nejsilnějším z řeckých hrdinů. Bohyně Héra ho nenáviděla od narození a jednou
na něj seslala šílenství. Jako pokání musel sloužit králi Eurystheovi a splnit pro něj dvanáct úkolů, které se zdály nesplnitelné.
Mezi nimi bylo zabít nemejského lva, vyčistit za jediný den Augiášovy chlévy a vynést z podsvětí <a data-lib="kerberos">Kerbera</a>.</p>
<p>Nejpoučnější je zápas s lernskou hydrou: za každou useknutou hlavu jí narostly dvě nové. Hérakles uspěl, až když změnil postup
a jeho synovec Iolaos pahýly hned vypaloval pochodní. Po smrti byl Hérakles přijat mezi bohy. Římané ho znali jako Herkula
a dodnes říkáme „herkulovská práce“.</p>`,
      ship: "Odznak Héraklova vytrvalost patří těm, kdo se nevzdají ani po mnoha neúspěšných pokusech. Chyby v programu bývají jako hlavy hydry: pomůže změnit postup.",
      src: "Apollodóros, Bibliothéké 2.4–2.7 · Hésiodos, Theogonie 313–318 · Sofoklés, Trachíňanky" },

    { id: "daidalos", group: "lide", name: "Daidalos", greek: "Δαίδαλος", tag: "vynálezce, stavitel labyrintu",
      html: `
<p>Daidalos byl athénský řemeslník a vynálezce, nejzručnější ze všech lidí. Pro krétského krále Mínóa postavil labyrint, bludiště
tak složité, že z něj nikdo nenašel cestu ven. Byl v něm uvězněn Mínótauros, napůl člověk a napůl býk.</p>
<p>Když Mínós nechtěl Daidala pustit z ostrova, vyrobil Daidalos z peří a vosku křídla pro sebe a svého syna Íkara. Varoval ho,
ať neletí příliš nízko k moři ani příliš vysoko ke slunci. Íkaros nedbal, vosk roztál a chlapec spadl do moře. Daidalos doletěl
až na Sicílii. Řekové mu připisovali i vynález nástrojů a sochy tak dokonalé, že prý vypadaly, jako by se hýbaly. Slovo
<i>daidalos</i> znamenalo „umně vyrobený“.</p>`,
      ship: "Odznak Daidalova dílna získáš za první vlastní program v pískovišti, dílně, kde si můžeš vyzkoušet cokoli.",
      src: "Apollodóros, Bibliothéké 3.15.8 a Epitomé 1 · Ovidius, Proměny 8.183–235" },

    { id: "pythie", group: "lide", name: "Pýthie", greek: "Πυθία", tag: "věštkyně z Delf",
      html: `
<p>Pýthie byla kněžka Apollónovy věštírny v Delfách, nejslavnější věštírny antického světa. Místo se dříve jmenovalo Pýthó a podle
pověsti tam Apollón zabil obrovského hada Pýthóna. Lidé z celého Řecka i odjinud přicházeli s otázkami o válkách, sňatcích
i zakládání měst a Pýthie jim jménem boha odpovídala.</p>
<p>Odpovědi bývaly mnohoznačné. Podle Hérodota se lýdský král Kroisos zeptal, zda má táhnout proti Peršanům, a dozvěděl se, že
překročí-li řeku Halys, zničí velkou říši. Zničil: svou vlastní. Na delfském chrámu byly vytesány výroky „Poznej sám sebe“ a „Nic
příliš“. Programovací jazyk Python, mimochodem, dostal jméno po britské komediální skupině Monty Python, ne po delfském hadovi.</p>`,
      ship: "Odznak Delfská Pýthie získáš, když desetkrát napoprvé správně předpovíš výstup kódu. Na rozdíl od Pýthie máš jistotu: Python odpovídá vždy stejně.",
      src: "Homérský hymnus na Apollóna · Hérodotos, Dějiny 1.46–56 · Pausaniás, Cesta po Řecku 10" },

    { id: "sokrates", group: "lide", name: "Sókratés", greek: "Σωκράτης", tag: "filozof, který se ptal",
      html: `
<p>Sókratés (asi 469–399 př. n. l.) nebyl postava z mýtu, ale skutečný athénský filozof. Sám nenapsal ani řádek, známe ho hlavně
z dialogů svého žáka Platóna. Chodil po athénském tržišti a ptal se lidí, co je spravedlnost, odvaha nebo dobro. Otázkami je
dovedl k tomu, že zjistili, že to vlastně nevědí.</p>
<p>Svou metodu přirovnával k řemeslu své matky, porodní báby: sám prý žádné moudrosti nerodí, jen pomáhá druhým, aby na pravdu
přišli sami. Když delfská věštírna prohlásila, že nikdo není moudřejší než on, vyložil si to tak, že je moudrý jen v tom, že ví,
co neví. Athéňané ho nakonec odsoudili k smrti a Sókratés vypil jed z bolehlavu.</p>`,
      ship: "Odznaky Sókratův žák a Dialektik jsou za dobré otázky na Métis. Dobrá otázka je napůl hotová odpověď.",
      src: "Platón, Obrana Sókratova · Platón, Theaitétos 149–151 · Platón, Faidón" },

    { id: "elpis", group: "lide", name: "Pandora a Elpis", greek: "Πανδώρα · Ἐλπίς", tag: "nádoba se zly a naděje na dně",
      html: `
<p>Když <a data-lib="prometheus">Prométheus</a> ukradl oheň, rozhodl se Zeus lidi potrestat. Héfaistos z hlíny vytvořil první ženu,
bohové ji obdarovali krásou, šikovností i lstí a dostala jméno Pandora, „všemi obdarovaná“. Přinesla s sebou nádobu (řecky
<i>pithos</i>, velký džbán; „Pandořina skříňka“ je až pozdější novověký omyl v překladu). Když ji otevřela, rozletěla se do světa
všechna zla, nemoci a starosti.</p>
<p>Na dně zůstala jen Elpis, naděje. Hésiodos neříká jasně, proč tam zůstala a jestli je to dobře, nebo špatně, a vykladači se
o tom přou dodnes: je naděje to poslední dobré, co lidem zbylo, nebo jen další trápení?</p>`,
      ship: "Sonda ELPIS je naděje archy: posílá zprávy z planety Kerberos-7 a ukazuje, jestli tam stojí za to letět.",
      src: "Hésiodos, Práce a dny 42–105 · Hésiodos, Theogonie 570–612" },

    /* ======================================================= SYMBOLY */
    { id: "aigis", group: "symboly", name: "Aigis (egida)", greek: "Αἰγίς", tag: "štít bohů a záštita", sys: ["aigis"],
      html: `
<p>Aigis byla zbroj nejvyšších bohů. Nosil ji Zeus a často i jeho dcera Athéna. Podle starších představ to byl plášť nebo štít
z kozí kůže (řecky <i>aix</i> je koza), obšitý třásněmi. Když jím Zeus zatřásl, zvedla se bouře a nepřátele zachvátil strach.
Athéna na svou egidu připevnila hlavu Medúsy, kterou jí daroval <a data-lib="perseus">Perseus</a>.</p>
<p>Odtud pochází české rčení „pod egidou“, tedy pod ochranou nebo záštitou někoho. Akce „pod egidou ministerstva“ je zkrátka
pod jeho štítem.</p>`,
      ship: "Štíty lodi se jmenují Aigis a v simulátoru štítu je řídí tvůj program. Odznak Egida dostaneš za tři hvězdy ve všech misích.",
      src: "Homér, Ilias 5.738–742 a 15.229 · Apollodóros, Bibliothéké 2.4.3" },

    { id: "kleis", group: "symboly", name: "Hekatin klíč (Kleis)", greek: "κλείς", tag: "klíč od bran mezi světy", sys: ["kleis"],
      html: `
<p><a data-lib="hekate">Hekaté</a> měla přízvisko <i>Kleidúchos</i>, „ta, jež drží klíče“. Klíč byl jejím znamením, protože
hlídala přechody: bránu domu, bránu města i bránu do podsvětí. Kdo měl klíč, rozhodoval, kdo projde a kdo ne. Orfický hymnus
ji oslovuje jako klíčnici a vládkyni celého světa.</p>
<p>Řecké <i>kleis</i> znamená klíč, ale také klíční kost, a v lékařských názvech se objevuje dodnes: krční sval
<i>musculus sternocleidomastoideus</i> má ve jménu hrudní kost, klíční kost a bradavkový výběžek.</p>`,
      ship: "Bezpečnostní zámky lodi se jmenují Kleis. Rozhodují podmínky s and, or a not: kdo projde a kdo ne.",
      src: "Orfický hymnus na Hekaté" },

    { id: "trioditis", group: "symboly", name: "Trioditis", greek: "Τριοδῖτις", tag: "Hekaté z trojcestí", sys: ["trioditis"],
      html: `
<p>Trioditis znamená „ta z trojcestí“. Tak se říkalo <a data-lib="hekate">Hekaté</a> na místech, kde se cesta dělí na tři. Řekové
taková místa považovali za zvláštní: poutník se tu musí rozhodnout a cesty vedou do neznáma. Stávaly tu sochy Hekaté se třemi
tvářemi, každá hleděla do jedné cesty.</p>
<p>Římané jí říkali Trivia, z latinského <i>trivium</i>, „tři cesty“. Na rozcestí se lidé potkávali a vyměňovali si obyčejné řeči,
a tak z trivia vzniklo slovo <i>triviální</i>, všední. Ve středověkých školách se trivium stalo názvem tří základních předmětů:
gramatiky, rétoriky a dialektiky.</p>`,
      ship: "Hlavní pohon lodi se jmenuje Trioditis. Poslední systém, který rozhodne, kterou cestou se archa vydá.",
      src: "Theokritos, Idyly 2 · Pausaniás, Cesta po Řecku 2.30.2 · Vergilius, Aeneis 4.609" },

    { id: "faros", group: "symboly", name: "Fáros", greek: "Φάρος", tag: "maják, který dal jméno všem majákům", sys: ["faros"],
      html: `
<p>Fáros byl malý ostrov před egyptskou Alexandrií. Ve 3. století př. n. l. na něm za vlády Ptolemaiovců vyrostl maják, jako
stavitel se obvykle uvádí Sóstratos z Knidu. Podle odhadů měřil přes sto metrů a na vrcholu v noci hořel oheň, který lodím ukazoval
cestu do přístavu. Patřil k sedmi divům světa a stál přes tisíc let, než ho ve 14. století zničila zemětřesení.</p>
<p>Jméno ostrova se stalo slovem pro maják: italsky a španělsky <i>faro</i>, francouzsky <i>phare</i>, řecky dodnes <i>fáros</i>.</p>`,
      ship: "Prvním systémem, který opravuješ, je komunikační maják Fáros. Dokud nevysílá, je loď pro zbytek vesmíru neviditelná.",
      src: "Strabón, Zeměpis 17.1.6 · Plinius starší, Přírodní historie 36.83" },

    { id: "lethe", group: "symboly", name: "Lété a Acherón", greek: "Λήθη · Ἀχέρων", tag: "řeky podsvětí",
      html: `
<p>Řecké podsvětí protékalo několik řek. Přes Acherón, řeku žalu, převážel duše zemřelých převozník Charón a za cestu chtěl
minci, kterou mrtvým dávali pozůstalí do úst. Acherón je i skutečná řeka v severozápadním Řecku a u ní stávala věštírna, kde se
podle víry dalo mluvit s mrtvými.</p>
<p>Lété byla řeka zapomnění. Kdo se z ní napil, zapomněl na všechno, co prožil. V Platónově <i>Ústavě</i> vypráví bojovník Ér, který
se vrátil ze záhrobí, že duše před novým narozením procházejí pustou plání Zapomnění a pijí z řeky, aby si minulý život nepamatovaly.
Řecké slovo pro pravdu, <i>alétheia</i>, se někdy vykládá jako „nezapomnění“, „to, co není skryté“.</p>`,
      ship: "Archa má přistát v Údolí Lété na planetě Kerberos-7, jezero Acherón je jedním ze záložních cílů. Na rozdíl od duší z mýtu si ale kolonisté nesou paměť Země s sebou, v katalogu Mnémé.",
      src: "Homér, Odysseia 10.513 · Platón, Ústava 10.621 · Vergilius, Aeneis 6" },

    /* ======================================================= SLOVA */
    { id: "pneuma", group: "slova", name: "Pneuma", greek: "πνεῦμα", tag: "dech, vítr, duch", sys: ["pneuma"],
      html: `<p><i>Pneuma</i> znamená dech nebo vítr, později i ducha, životní sílu. Stoičtí filozofové učili, že pneuma prostupuje celý svět
a drží ho pohromadě. Ze stejného základu pochází <i>pneumatika</i> (plná vzduchu), <i>pneumatický</i> (poháněný vzduchem)
a příbuzné slovo <i>pneumón</i>, plíce, se skrývá v <i>pneumonii</i>, zápalu plic.</p>`,
      ship: "Podpora života: systém, který lodi dává dech." },
    { id: "aisthesis", group: "slova", name: "Aisthésis", greek: "αἴσθησις", tag: "vnímání smysly", sys: ["aisthesis"],
      html: `<p><i>Aisthésis</i> je vnímání smysly: zrakem, sluchem, hmatem. Z něj vzniklo slovo <i>estetika</i>, původně nauka o smyslovém
poznání, teprve později o kráse. <i>Anestezie</i> je doslova „bez vnímání“, proto při ní nic necítíme, a <i>synestezie</i> je
stav, kdy se smysly prolínají, třeba když někdo „vidí“ zvuky v barvách.</p>`,
      ship: "Senzory: smysly lodi, které měří okolí." },
    { id: "metron", group: "slova", name: "Metron", greek: "μέτρον", tag: "míra", sys: ["metron"],
      html: `<p><i>Metron</i> je míra. Najdeme ho v <i>metru</i>, <i>geometrii</i> (měření země), <i>symetrii</i> (souměrnosti),
<i>termometru</i> (měřidle tepla) i v <i>metronomu</i>. Jednomu ze sedmi řeckých mudrců, Kleobúlovi, se připisuje výrok
<i>Metron ariston</i>, „míra je nejlepší“.</p>`,
      ship: "Rozvod energie: všechno se tu měří a počítá operátory." },
    { id: "logos", group: "slova", name: "Logos", greek: "λόγος", tag: "slovo, řeč, rozum", sys: ["logos"],
      html: `<p><i>Logos</i> má mnoho významů: slovo, řeč, výpočet, důvod i rozum. Filozof Hérakleitos jím označoval rozumný řád světa.
Žije v <i>logice</i>, ve všech vědách na <i>-logie</i> (biologie, geologie), v <i>dialogu</i>, <i>katalogu</i>
i v <i>logaritmu</i> (logos a arithmos, „poměr“ a „číslo“).</p>`,
      ship: "Archiv zpráv: systém, který pracuje s textem, tedy s řetězci." },
    { id: "thermos", group: "slova", name: "Thermos", greek: "θερμός", tag: "teplý", sys: ["thermos"],
      html: `<p><i>Thermos</i> znamená teplý, horký. Odtud <i>termika</i> (stoupající teplý vzduch), <i>termální</i> prameny,
<i>termostat</i> (to, co udržuje teplo stálé), <i>termofor</i> (nosič tepla) i <i>termoska</i>.</p>`,
      ship: "Termoregulace: systém, který podle teploty rozhoduje, jestli topit, nebo chladit." },
    { id: "krypta", group: "slova", name: "Kryptá", greek: "κρυπτός", tag: "skryté", sys: ["krypta"],
      html: `<p><i>Kryptos</i> znamená skrytý, tajný, <i>kryptá</i> jsou „skrytá místa“. Odtud <i>krypta</i>, podzemní prostor pod kostelem,
a <i>kryptografie</i>, nauka o šifrování: psaní, které je skryté před nepovolanými. <i>Apokryf</i> je zase spis „skrytý“,
nepřijatý mezi uznávané texty.</p>`,
      ship: "Kryokomory se vzorky: skrytý poklad archy. A šifry ze Sfingy jsou kryptografie v malém." },
    { id: "hydor", group: "slova", name: "Hydór", greek: "ὕδωρ", tag: "voda", sys: ["hydor"],
      html: `<p><i>Hydór</i> je voda. Odtud <i>hydraulika</i>, <i>hydrant</i>, <i>hydratace</i> a latinský název vodíku <i>hydrogenium</i>,
„ten, kdo tvoří vodu“. První známý řecký filozof Thalés z Mílétu učil, že počátkem všeho je právě voda.</p>`,
      ship: "Chladicí okruh: voda koluje dokola, dokud se cyklus nezastaví." },
    { id: "astron", group: "slova", name: "Astron", greek: "ἄστρον", tag: "hvězda, souhvězdí", sys: ["astron"],
      html: `<p><i>Astron</i> je hvězda nebo souhvězdí. Najdeme ho v <i>astronomii</i> (hvězdy a nomos, „zákon“), v <i>astronautovi</i>
(hvězdný námořník) i v <i>asteroidu</i>, doslova „hvězdě podobném“, protože v dalekohledu vypadal jako hvězda.</p>`,
      ship: "Navigace: počítá kurz mezi hvězdami pomocí funkcí." },
    { id: "ergates", group: "slova", name: "Ergatés", greek: "ἐργάτης", tag: "dělník, pracovník", sys: ["ergates"],
      html: `<p><i>Ergatés</i> je pracovník, od slova <i>ergon</i>, dílo nebo práce. Z téhož základu je <i>energie</i> (en-ergeia, „činnost“),
<i>ergonomie</i> (pravidla pro pohodlnou práci), <i>synergie</i> (spolupráce) i <i>alergie</i>, doslova „jiná reakce“ těla.</p>`,
      ship: "Opravný dron: první objekt, který na lodi vytvoříš podle třídy." },
    { id: "techne", group: "slova", name: "Techné", greek: "τέχνη", tag: "umění, řemeslo, dovednost", sys: ["techne"],
      html: `<p><i>Techné</i> znamenalo umění i řemeslo zároveň. Řekové mezi sochařem, lékařem a kovářem nedělali velký rozdíl: každý
ovládal svou <i>techné</i>, dovednost, kterou se dá naučit. Odtud <i>technika</i>, <i>technologie</i>, <i>polytechnika</i>
i <i>pyrotechnika</i>.</p>`,
      ship: "Fabrikátor: vyrábí objekty podle plánu, třídy s __init__ a metodami." },
    { id: "nomos", group: "slova", name: "Nomos", greek: "νόμος", tag: "zákon, pravidlo, zvyk", sys: ["nomos"],
      html: `<p><i>Nomos</i> je zákon nebo pravidlo. Skrývá se v <i>autonomii</i> (vlastní zákon), <i>astronomii</i> (zákony hvězd),
<i>gastronomii</i> i <i>ekonomii</i>, kde se spojuje s <i>oikos</i>, dům: původně to byla správa domácnosti.</p>`,
      ship: "Protokol modulů: abstraktní třída předepisuje pravidla, která musí každý modul dodržet." },
    { id: "kybernetes", group: "slova", name: "Kybernétés", greek: "κυβερνήτης", tag: "kormidelník", sys: ["kybernetes"],
      html: `<p><i>Kybernétés</i> je kormidelník lodi. Už Platón přirovnával vládu nad obcí ke kormidlování. Přes latinské <i>gubernare</i>
se slovo dostalo do slov <i>guvernér</i> a anglického <i>government</i>. Matematik Norbert Wiener podle něj v roce 1948 pojmenoval
<i>kybernetiku</i>, vědu o řízení a zpětné vazbě, a odtud pochází i předpona <i>kyber-</i>.</p>`,
      ship: "Řídicí jádro, srdce lodi. Odznak Kormidelník je za opravu všech systémů." },
    { id: "gymnasion", group: "slova", name: "Gymnasion", greek: "γυμνάσιον", tag: "místo cvičení",
      html: `<p><i>Gymnasion</i> bylo místo, kde muži cvičili, od slova <i>gymnos</i>, nahý, protože se cvičilo bez oděvu. V gymnasiích ale
také učili filozofové: Platónova Akademie i Aristotelovo Lykeion byly původně gymnasia. Odtud naše <i>gymnázium</i> a <i>lyceum</i>.</p>`,
      ship: "Pískoviště nese řecký nápis Gymnasion: místo, kde si Python volně procvičíš." },
    { id: "bibliotheke", group: "slova", name: "Bibliothéké", greek: "βιβλιοθήκη", tag: "schránka na knihy",
      html: `<p><i>Bibliothéké</i> je doslova „schránka na knihy“, od <i>biblion</i>, kniha. Slovo <i>byblos</i> znamenalo papyrus, podle
fénického přístavu Byblos, přes který se papyrus do Řecka dovážel. Nejslavnější antickou knihovnou byla Alexandrijská knihovna.
Pod názvem <i>Bibliothéké</i> se také dochovala sbírka řeckých mýtů připisovaná Apollodórovi, ze které čerpá i tato knihovna.</p>`,
      ship: "Tahle knihovna na palubě. Všechna hesla jsou otevřená." }
  ]
};
