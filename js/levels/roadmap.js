/* =========================================================
   Plán všech 21 systémů lodi (metadata + rozmístění na mapě)
   Plná data úrovní se registrují zvlášť (levelXX.js).
   ========================================================= */
window.HEKATE = window.HEKATE || {};
HEKATE.levels = {};
HEKATE.registerLevel = function (level) { HEKATE.levels[level.id] = level; };

/* Jméno lodi řecky: Ἑκάτη (počáteční H v přepisu je přídech, ne písmeno Η). */
HEKATE.shipGreek = { name: "Ἑκάτη", caps: "ΕΚΑΤΗ" };

/* greek = řecký tvar s přízvuky, caps = verzálky pro nápisy na lodi (řecké verzálky se píšou bez přízvuků) */
HEKATE.roadmap = [
  { id: 1,  key: "faros",      name: "Fáros",      greek: "Φάρος", caps: "ΦΑΡΟΣ",      role: "komunikační maják",   concept: "print(), řetězce, komentáře",          box: [518, 113, 46, 34] },
  { id: 2,  key: "pneuma",     name: "Pneuma",     greek: "Πνεῦμα", caps: "ΠΝΕΥΜΑ",     role: "podpora života",      concept: "proměnné a přiřazení",                 box: [380, 112, 62, 36] },
  { id: 3,  key: "aisthesis",  name: "Aisthésis",  greek: "Αἴσθησις", caps: "ΑΙΣΘΗΣΙΣ",  role: "senzory",             concept: "datové typy a převody",                box: [380,  62, 62, 36] },
  { id: 4,  key: "metron",     name: "Metron",     greek: "Μέτρον", caps: "ΜΕΤΡΟΝ",     role: "rozvod energie",      concept: "aritmetické operátory",                box: [170, 162, 62, 36] },
  { id: 5,  key: "logos",      name: "Logos",      greek: "Λόγος", caps: "ΛΟΓΟΣ",      role: "archiv zpráv",        concept: "řetězce, indexy, f-stringy",           box: [450, 162, 62, 36] },
  { id: 6,  key: "thermos",    name: "Thermos",    greek: "Θερμός", caps: "ΘΕΡΜΟΣ",    role: "termoregulace",       concept: "if / elif / else",                     box: [240,  62, 62, 36] },
  { id: 7,  key: "kleis",      name: "Kleis",      greek: "Κλείς", caps: "ΚΛΕΙΣ",      role: "bezpečnostní zámky",  concept: "and, or, not",                         box: [310,  62, 62, 36] },
  { id: 8,  key: "krypta",     name: "Kryptá",     greek: "Κρυπτά", caps: "ΚΡΥΠΤΑ",     role: "kryokomory",          concept: "seznamy (list)",                       box: [310, 112, 62, 36] },
  { id: 9,  key: "helios",     name: "Hélios",     greek: "Ἥλιος", caps: "ΗΛΙΟΣ",     role: "solární panely",      concept: "cyklus for, range()",                  box: [200,  10, 170, 28] },
  { id: 10, key: "hydor",      name: "Hydór",      greek: "Ὕδωρ", caps: "ΥΔΩΡ",      role: "chladicí okruh",      concept: "cyklus while, break",                  box: [100,  62, 62, 36] },
  { id: 11, key: "astron",     name: "Astron",     greek: "Ἄστρον", caps: "ΑΣΤΡΟΝ",     role: "navigace",            concept: "funkce, parametry, return",            box: [450,  62, 62, 36] },
  { id: 12, key: "mneme",      name: "Mnémé",      greek: "Μνήμη", caps: "ΜΝΗΜΗ",      role: "genetický katalog",   concept: "slovníky (dict)",                      box: [310, 162, 62, 36] },
  { id: 13, key: "aigis",      name: "Aigis",      greek: "Αἰγίς", caps: "ΑΙΓΙΣ",      role: "štíty",               concept: "výjimky try / except",                 box: [170,  62, 62, 36] },
  { id: 14, key: "ergates",    name: "Ergatés",    greek: "Ἐργάτης", caps: "ΕΡΓΑΤΗΣ",    role: "opravný dron",        concept: "třída a objekt",                       box: [240, 112, 62, 36] },
  { id: 15, key: "techne",     name: "Techné",     greek: "Τέχνη", caps: "ΤΕΧΝΗ",     role: "fabrikátor",          concept: "__init__, atributy, metody",           box: [240, 162, 62, 36] },
  { id: 16, key: "pyr",        name: "Pyr",        greek: "Πῦρ", caps: "ΠΥΡ",        role: "reaktor",             concept: "zapouzdření, @property",               box: [170, 112, 62, 36] },
  { id: 17, key: "moirai",     name: "Moirai",     greek: "Μοῖραι", caps: "ΜΟΙΡΑΙ",     role: "moduly lodi",         concept: "dědičnost, super()",                   box: [100, 162, 62, 36] },
  { id: 18, key: "nomos",      name: "Nomos",      greek: "Νόμος", caps: "ΝΟΜΟΣ",      role: "protokol modulů",     concept: "abstraktní třídy (ABC)",               box: [100, 112, 62, 36] },
  { id: 19, key: "chimaira",   name: "Chimaira",   greek: "Χίμαιρα", caps: "ΧΙΜΑΙΡΑ",   role: "rozhraní senzorů",    concept: "polymorfismus přes rozhraní",          box: [380, 162, 62, 36] },
  { id: 20, key: "kybernetes", name: "Kybernétés", greek: "Κυβερνήτης", caps: "ΚΥΒΕΡΝΗΤΗΣ", role: "řídicí jádro",        concept: "kompozice, magické metody",            box: [450, 112, 62, 36] },
  { id: 21, key: "trioditis",  name: "Trioditis",  greek: "Τριοδῖτις", caps: "ΤΡΙΟΔΙΤΙΣ",  role: "hlavní pohon",        concept: "finále – vše dohromady",               box: [16,  100, 60, 60] }
];
