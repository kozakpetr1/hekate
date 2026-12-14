/* =========================================================
   „CO SE STANE?“ — Métis ukáže krátký kód a hráč tipuje výstup.
   Dvě otázky ke každému levelu, k jeho učivu (ne k řešení úkolu).
   answer = index správné možnosti. Správnost všech odpovědí je
   ověřená skutečným spuštěním kódu v Pythonu.
   ========================================================= */
window.HEKATE = window.HEKATE || {};

HEKATE.PredictData = {
 "1": [
  {
   "code": "print(\"Hekaté\", \"volá\")\nprint(\"Zemi\")",
   "options": [
    "Hekaté volá\nZemi",
    "Hekatévolá\nZemi",
    "Hekaté volá Zemi"
   ],
   "answer": 0,
   "why": "print() odděluje své argumenty mezerou a na konci odřádkuje. Druhý print proto píše na nový řádek."
  },
  {
   "code": "print(\"Ahoj\" * 3)",
   "options": [
    "Ahoj 3",
    "AhojAhojAhoj",
    "Ahoj Ahoj Ahoj"
   ],
   "answer": 1,
   "why": "Řetězec vynásobený číslem se zopakuje – bez mezer, přesně tak, jak je napsaný."
  }
 ],
 "2": [
  {
   "code": "kyslik = 18\nkyslik = kyslik + 3\nprint(kyslik)",
   "options": [
    "18",
    "21",
    "kyslik + 3"
   ],
   "answer": 1,
   "why": "Python nejdřív spočítá pravou stranu (18 + 3) a výsledek uloží zpátky do proměnné kyslik."
  },
  {
   "code": "a = 5\nb = a\na = 9\nprint(b)",
   "options": [
    "5",
    "9",
    "14"
   ],
   "answer": 0,
   "why": "Do b se uložila hodnota, kterou měla a v tu chvíli (5). Pozdější změna a už b neovlivní."
  }
 ],
 "3": [
  {
   "code": "print(\"21\" + \"5\")",
   "options": [
    "26",
    "215",
    "TypeError"
   ],
   "answer": 1,
   "why": "Obojí jsou řetězce (v uvozovkách), takže + je spojí za sebe. Čísla by se sečetla."
  },
  {
   "code": "print(int(\"7\") + 3)",
   "options": [
    "73",
    "10",
    "TypeError"
   ],
   "answer": 1,
   "why": "int(\"7\") převede text na číslo 7, a to už se dá sečíst s 3."
  }
 ],
 "4": [
  {
   "code": "print(17 // 5, 17 % 5)",
   "options": [
    "3 2",
    "3.4 2",
    "2 3"
   ],
   "answer": 0,
   "why": "// je celočíselné dělení (17 : 5 = 3) a % zbytek po dělení (17 − 15 = 2)."
  },
  {
   "code": "print(2 + 3 * 4)",
   "options": [
    "20",
    "14",
    "24"
   ],
   "answer": 1,
   "why": "Násobení má přednost před sčítáním: nejdřív 3 * 4 = 12, potom 2 + 12."
  }
 ],
 "5": [
  {
   "code": "s = \"KERBEROS\"\nprint(s[0], s[-1])",
   "options": [
    "K S",
    "E S",
    "K O"
   ],
   "answer": 0,
   "why": "Index 0 je první znak, index -1 poslední."
  },
  {
   "code": "print(\"Hekaté\"[1:4])",
   "options": [
    "Hek",
    "eka",
    "ekat"
   ],
   "answer": 1,
   "why": "Řez [1:4] začíná indexem 1 a končí PŘED indexem 4 – vezme znaky 1, 2 a 3."
  }
 ],
 "6": [
  {
   "code": "t = 24\nif t > 24:\n    print(\"Chladím\")\nelif t >= 18:\n    print(\"OK\")\nelse:\n    print(\"Topím\")",
   "options": [
    "Chladím",
    "OK",
    "Topím"
   ],
   "answer": 1,
   "why": "24 není větší než 24, takže první podmínka neplatí. Druhá (24 >= 18) platí, a další větve se už nezkoušejí."
  },
  {
   "code": "x = 5\nif x > 3:\n    print(\"A\")\nif x > 4:\n    print(\"B\")",
   "options": [
    "A",
    "A\nB",
    "B"
   ],
   "answer": 1,
   "why": "Jsou to dva samostatné příkazy if, ne if a elif. Python vyhodnotí oba a oba platí."
  }
 ],
 "7": [
  {
   "code": "print(True and not False)",
   "options": [
    "True",
    "False",
    "TypeError"
   ],
   "answer": 0,
   "why": "not False je True. True and True je True."
  },
  {
   "code": "palivo = 30\nstit = False\nif palivo > 20 or stit:\n    print(\"Start\")\nelse:\n    print(\"Čekám\")",
   "options": [
    "Start",
    "Čekám",
    "Start\nČekám"
   ],
   "answer": 0,
   "why": "U or stačí, aby platila jedna část. palivo > 20 platí, takže na stit už nezáleží."
  }
 ],
 "8": [
  {
   "code": "druhy = [\"pšenice\", \"včely\"]\ndruhy.append(\"dub\")\nprint(len(druhy), druhy[-1])",
   "options": [
    "2 včely",
    "3 dub",
    "3 pšenice"
   ],
   "answer": 1,
   "why": "append() přidá prvek na konec seznamu. Seznam má teď 3 prvky a poslední je dub."
  },
  {
   "code": "print(\"losos\" in [\"pšenice\", \"losos\"])",
   "options": [
    "True",
    "False",
    "1"
   ],
   "answer": 0,
   "why": "Operátor in zjistí, jestli je prvek v seznamu, a vrátí True nebo False."
  }
 ],
 "9": [
  {
   "code": "s = 0\nfor i in range(4):\n    s += i\nprint(s)",
   "options": [
    "10",
    "6",
    "4"
   ],
   "answer": 1,
   "why": "range(4) dá čísla 0, 1, 2, 3 – čtyřka v něm není. 0 + 1 + 2 + 3 = 6."
  },
  {
   "code": "for p in [\"A\", \"B\"]:\n    print(p * 2)",
   "options": [
    "AB\nAB",
    "AA\nBB",
    "AABB"
   ],
   "answer": 1,
   "why": "Cyklus vezme každý prvek zvlášť a pro každý jednou provede tělo cyklu."
  }
 ],
 "10": [
  {
   "code": "n = 10\nwhile n > 3:\n    n -= 3\nprint(n)",
   "options": [
    "4",
    "1",
    "-2"
   ],
   "answer": 1,
   "why": "n postupně klesá: 10 → 7 → 4 → 1. Při n = 1 už podmínka n > 3 neplatí a cyklus skončí."
  },
  {
   "code": "i = 0\nwhile True:\n    i += 1\n    if i == 3:\n        break\nprint(i)",
   "options": [
    "2",
    "3",
    "program se zacyklí"
   ],
   "answer": 1,
   "why": "while True by běžel donekonečna, ale break cyklus ukončí, jakmile i dosáhne 3."
  }
 ],
 "11": [
  {
   "code": "def dvakrat(x):\n    return x * 2\n\nprint(dvakrat(3) + 1)",
   "options": [
    "7",
    "8",
    "6"
   ],
   "answer": 0,
   "why": "Funkce vrátí 6 a k vrácené hodnotě se teprve potom přičte 1."
  },
  {
   "code": "def dvakrat(x):\n    print(x * 2)\n\nv = dvakrat(3)\nprint(v)",
   "options": [
    "6\n6",
    "6\nNone",
    "None"
   ],
   "answer": 1,
   "why": "Funkce 6 jen vypíše, ale nic nevrací (chybí return). Do v se proto uloží None."
  }
 ],
 "12": [
  {
   "code": "k = {\"dub\": 3, \"len\": 5}\nk[\"dub\"] += 1\nprint(k[\"dub\"])",
   "options": [
    "3",
    "4",
    "6"
   ],
   "answer": 1,
   "why": "Ke klíči dub patří hodnota 3. Po += 1 je to 4."
  },
  {
   "code": "k = {\"dub\": 3, \"len\": 5}\nprint(k.get(\"kapr\", 0))",
   "options": [
    "KeyError",
    "0",
    "None"
   ],
   "answer": 1,
   "why": "get() při chybějícím klíči nespadne, ale vrátí náhradní hodnotu – tady 0."
  }
 ],
 "13": [
  {
   "code": "try:\n    print(int(\"12a\"))\nexcept ValueError:\n    print(\"Chyba\")\nprint(\"Konec\")",
   "options": [
    "Chyba\nKonec",
    "12\nKonec",
    "Chyba"
   ],
   "answer": 0,
   "why": "int(\"12a\") vyvolá ValueError, provede se except a program pak pokračuje dál."
  },
  {
   "code": "try:\n    x = 10 / 0\n    print(\"A\")\nexcept ZeroDivisionError:\n    print(\"B\")",
   "options": [
    "A\nB",
    "B",
    "A"
   ],
   "answer": 1,
   "why": "Výjimka nastane už na prvním řádku bloku try. Zbytek bloku se přeskočí, takže A se nevypíše."
  }
 ],
 "14": [
  {
   "code": "class Dron:\n    def hlaseni(self):\n        return \"Alfa hlásí\"\n\nd = Dron()\nprint(d.hlaseni())",
   "options": [
    "Alfa hlásí",
    "<__main__.Dron object>",
    "TypeError"
   ],
   "answer": 0,
   "why": "d je objekt třídy Dron. Zavoláním jeho metody hlaseni() dostaneme vrácený text."
  },
  {
   "code": "class Dron:\n    pass\n\na = Dron()\nb = Dron()\na.baterie = 80\nb.baterie = 30\nprint(a.baterie)",
   "options": [
    "80",
    "30",
    "110"
   ],
   "answer": 0,
   "why": "a a b jsou dva různé objekty. Každý má svou vlastní baterii."
  }
 ],
 "15": [
  {
   "code": "class Dron:\n    def __init__(self, jmeno):\n        self.jmeno = jmeno\n        self.baterie = 100\n    def pracuj(self):\n        self.baterie -= 30\n\na = Dron(\"Alfa\")\na.pracuj()\na.pracuj()\nprint(a.baterie)",
   "options": [
    "70",
    "40",
    "100"
   ],
   "answer": 1,
   "why": "__init__ nastaví baterii na 100 a každé pracuj() ubere 30. Dvakrát: 100 − 60 = 40."
  },
  {
   "code": "class Dron:\n    def __init__(self, jmeno):\n        self.jmeno = jmeno\n        self.baterie = 100\n    def pracuj(self):\n        self.baterie -= 30\n\na = Dron(\"Alfa\")\na.pracuj()\nb = Dron(\"Beta\")\nprint(b.baterie)",
   "options": [
    "70",
    "100",
    "40"
   ],
   "answer": 1,
   "why": "Beta je nový objekt a __init__ mu nastaví vlastní plnou baterii. Práce Alfy ji neovlivní."
  }
 ],
 "16": [
  {
   "code": "class Reaktor:\n    def __init__(self):\n        self._vykon = 50\n    @property\n    def vykon(self):\n        return self._vykon\n\nr = Reaktor()\nprint(r.vykon)",
   "options": [
    "50",
    "<bound method ...>",
    "AttributeError"
   ],
   "answer": 0,
   "why": "Díky @property se metoda vykon čte jako atribut – bez závorek – a vrátí hodnotu _vykon."
  },
  {
   "code": "class Reaktor:\n    def __init__(self):\n        self._vykon = 50\n    @property\n    def vykon(self):\n        return self._vykon\n    @vykon.setter\n    def vykon(self, v):\n        if v > 100:\n            v = 100\n        self._vykon = v\n\nr = Reaktor()\nr.vykon = 140\nprint(r.vykon)",
   "options": [
    "140",
    "100",
    "50"
   ],
   "answer": 1,
   "why": "Přiřazení r.vykon = 140 zavolá setter. Ten hodnotu nad 100 ořízne na 100."
  }
 ],
 "17": [
  {
   "code": "class Modul:\n    def stav(self):\n        return \"neznámý\"\n\nclass Stit(Modul):\n    def stav(self):\n        return \"drží\"\n\nprint(Stit().stav())",
   "options": [
    "neznámý",
    "drží",
    "neznámý drží"
   ],
   "answer": 1,
   "why": "Potomek Stit překrývá metodu stav() rodiče. Použije se jeho vlastní verze."
  },
  {
   "code": "class Modul:\n    pass\n\nclass Stit(Modul):\n    pass\n\nprint(isinstance(Stit(), Modul))",
   "options": [
    "True",
    "False",
    "Stit"
   ],
   "answer": 0,
   "why": "Štít je potomek Modulu, takže je zároveň i Modul. isinstance() proto vrátí True."
  }
 ],
 "18": [
  {
   "code": "from abc import ABC, abstractmethod\n\nclass Zarizeni(ABC):\n    @abstractmethod\n    def stav(self):\n        pass\n\ntry:\n    z = Zarizeni()\n    print(\"Vytvořeno\")\nexcept TypeError:\n    print(\"Nelze vytvořit\")",
   "options": [
    "Vytvořeno",
    "Nelze vytvořit",
    "Vytvořeno\nNelze vytvořit"
   ],
   "answer": 1,
   "why": "Z abstraktní třídy nejde vytvořit objekt. Python vyvolá TypeError."
  },
  {
   "code": "from abc import ABC, abstractmethod\n\nclass Zarizeni(ABC):\n    @abstractmethod\n    def stav(self):\n        pass\n\nclass Kamera(Zarizeni):\n    def foto(self):\n        return \"cvak\"\n\ntry:\n    print(Kamera().foto())\nexcept TypeError:\n    print(\"Nelze vytvořit\")",
   "options": [
    "cvak",
    "Nelze vytvořit",
    "None"
   ],
   "answer": 1,
   "why": "Kamera nedoplnila abstraktní metodu stav(), takže je pořád abstraktní a objekt z ní vytvořit nejde."
  }
 ],
 "19": [
  {
   "code": "class Senzor:\n    def zprava(self):\n        return \"?\"\n\nclass Teplomer(Senzor):\n    def zprava(self):\n        return \"21 °C\"\n\nclass Barometr(Senzor):\n    def zprava(self):\n        return \"101 kPa\"\n\nfor s in [Teplomer(), Barometr()]:\n    print(s.zprava())",
   "options": [
    "?\n?",
    "21 °C\n101 kPa",
    "21 °C"
   ],
   "answer": 1,
   "why": "Stejné volání s.zprava() se u každého objektu chová jinak podle jeho třídy. To je polymorfismus."
  },
  {
   "code": "for x in [\"abc\", [1, 2]]:\n    print(len(x))",
   "options": [
    "3\n2",
    "2\n2",
    "TypeError"
   ],
   "answer": 0,
   "why": "len() funguje pro řetězec i seznam – jedno rozhraní, různé typy. Řetězec má 3 znaky, seznam 2 prvky."
  }
 ],
 "20": [
  {
   "code": "class Modul:\n    def __init__(self, nazev):\n        self.nazev = nazev\n    def __str__(self):\n        return f\"Modul {self.nazev}\"\n\nprint(Modul(\"Fáros\"))",
   "options": [
    "Modul Fáros",
    "<__main__.Modul object>",
    "Fáros"
   ],
   "answer": 0,
   "why": "print() si u objektu řekne o text metodou __str__ a vypíše, co vrátí."
  },
  {
   "code": "class Jadro:\n    def __init__(self):\n        self.moduly = [\"Fáros\", \"Pyr\", \"Hélios\"]\n    def __len__(self):\n        return len(self.moduly)\n\nprint(len(Jadro()))",
   "options": [
    "3",
    "1",
    "TypeError"
   ],
   "answer": 0,
   "why": "len(objekt) zavolá metodu __len__. Ta vrátí počet modulů."
  }
 ],
 "21": [
  {
   "code": "vysky = [120, 80, 95]\nprint(max(vysky), vysky.index(max(vysky)))",
   "options": [
    "120 0",
    "120 1",
    "95 2"
   ],
   "answer": 0,
   "why": "max() najde největší hodnotu (120) a index() její pozici. Indexuje se od 0."
  },
  {
   "code": "def pristani(rychlost):\n    if rychlost > 5:\n        raise ValueError(\"Příliš rychle\")\n    return \"Přistáno\"\n\ntry:\n    print(pristani(8))\nexcept ValueError as e:\n    print(e)",
   "options": [
    "Přistáno",
    "Příliš rychle",
    "ValueError"
   ],
   "answer": 1,
   "why": "raise funkci okamžitě ukončí. Výjimku zachytí except a print(e) vypíše její text."
  }
 ]
};
