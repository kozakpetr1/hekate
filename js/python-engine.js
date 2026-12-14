/* =========================================================
   Python engine — Pyodide (CPython ve WebAssembly)
   - běh kódu hráče v izolovaném jmenném prostoru
   - zachycení výstupu, ochrana proti nekonečnému cyklu
   - ověřovací testy úrovní, REPL, české vysvětlení chyb
   ========================================================= */
window.HEKATE = window.HEKATE || {};

HEKATE.Py = (function () {
  let pyodide = null;
  let fnRun, fnCheck, fnRepl;

  const PRELUDE = String.raw`
import sys, io, json, re

class _HekateStepLimit(Exception):
    pass

class _HekateFail(Exception):
    def __init__(self, msg, task=None):
        super().__init__(msg)
        self.task = task

_hk = {"ns": {}, "output": "", "source": ""}
_HK_MAX_STEPS = 200000
_HK_MAX_OUTPUT = 20000   # znaků; delší výstup (typicky nekonečný cyklus) se zkrátí
_HK_FILES = ("<hekate>", "<repl>")

def _hk_traced(fn):
    """Spustí fn s počítadlem řádků – zastaví nekonečné cykly."""
    steps = [0]
    def local_trace(frame, event, arg):
        if event == "line":
            steps[0] += 1
            if steps[0] > _HK_MAX_STEPS:
                raise _HekateStepLimit()
        return local_trace
    def global_trace(frame, event, arg):
        if frame.f_code.co_filename in _HK_FILES:
            return local_trace
        return None
    previous = sys.gettrace()
    sys.settrace(global_trace)
    try:
        return fn()
    finally:
        sys.settrace(previous)

def _hk_error(e):
    if isinstance(e, _HekateStepLimit):
        return {"type": "StepLimit", "message": "program běžel příliš dlouho", "line": None}
    if isinstance(e, SyntaxError):
        return {"type": type(e).__name__, "message": str(e.msg), "line": e.lineno,
                "text": (e.text or "").rstrip()}
    line = None
    tb = e.__traceback__
    while tb is not None:
        if tb.tb_frame.f_code.co_filename in _HK_FILES:
            line = tb.tb_lineno
        tb = tb.tb_next
    return {"type": type(e).__name__, "message": str(e), "line": line}

def _hk_capture(fn):
    buf = io.StringIO()
    old = (sys.stdout, sys.stderr)
    sys.stdout = buf
    sys.stderr = buf
    error = None
    try:
        fn()
    except BaseException as e:
        error = _hk_error(e)
    finally:
        sys.stdout, sys.stderr = old
    out = buf.getvalue()
    if len(out) > _HK_MAX_OUTPUT:
        out = out[:_HK_MAX_OUTPUT] + "\n… (výstup byl příliš dlouhý a byl zkrácen)\n"
    return out, error

def _hk_run(source):
    ns = {"__name__": "__main__"}
    def go():
        code = compile(source, "<hekate>", "exec")
        _hk_traced(lambda: exec(code, ns))
    out, error = _hk_capture(go)
    _hk["ns"] = ns
    _hk["output"] = out
    _hk["source"] = source
    return json.dumps({"output": out, "error": error})

def _hk_check(check_src):
    out = _hk["output"]
    def expect(cond, msg, task=None):
        """task = číslo úkolu (1, 2, …), kterého se kontrola týká"""
        if not cond:
            raise _HekateFail(msg, task)
    source = _hk["source"]
    # kód bez komentářů (jednoduše: vše za # se zahodí)
    code = "\n".join(l.split("#")[0].rstrip() for l in source.splitlines())

    def get(name, default=None):
        """Hodnota proměnné hráče (nebo default, když neexistuje)."""
        return _hk["ns"].get(name, default)

    def code_of(name):
        """Text posledního řádku, kde se do proměnné name přiřazuje (bez komentáře)."""
        found = ""
        pattern = r"\s*" + re.escape(name) + r"\s*(=(?!=)|\+=|-=|\*=|/=|//=|%=|\*\*=)"
        for l in code.splitlines():
            if re.match(pattern, l):
                found = l.strip()
        return found

    class _Rerun:
        """Výsledek opakovaného běhu: output, lines, ns, error, get(name)."""
        def __init__(self, output, error, ns):
            self.output = output
            self.lines = [l.strip() for l in output.strip().splitlines()]
            self.error = error
            self.ns = ns
        def get(self, name, default=None):
            return self.ns.get(name, default)

    def rerun(changes):
        """Spustí kód hráče znovu, ale PRVNÍ přiřazení do zadaných proměnných
        nahradí jinými hodnotami, např. rerun({"teplota": 30}).
        Tak ověříme, že program funguje obecně, nejen pro výchozí data."""
        src_lines = source.splitlines()
        done = set()
        for i, l in enumerate(src_lines):
            for name, val in changes.items():
                if name in done:
                    continue
                m = re.match(r"(\s*)" + re.escape(name) + r"\s*=(?!=)", l)
                if m:
                    src_lines[i] = m.group(1) + name + " = " + repr(val)
                    done.add(name)
        ns2 = {"__name__": "__main__"}
        src2 = "\n".join(src_lines)
        def go():
            code2 = compile(src2, "<hekate>", "exec")
            _hk_traced(lambda: exec(code2, ns2))
        out2, err2 = _hk_capture(go)
        missing = [n for n in changes if n not in done]
        if missing:
            raise _HekateFail("V programu chybí původní řádek s proměnnou " + ", ".join(missing) + ". Data ze senzorů neměň a nemaž.")
        return _Rerun(out2, err2, ns2)

    class _Call:
        """Výsledek volání funkce hráče: value, output, error (slovník nebo None)."""
        def __init__(self, value, output, error):
            self.value = value
            self.output = output
            self.lines = [l.strip() for l in output.strip().splitlines()]
            self.error = error

    def call(fn, *args):
        """Zavolá funkci hráče fn(*args) bezpečně: zachytí výstup, výjimku i zacyklení."""
        box = {}
        def go():
            box["v"] = _hk_traced(lambda: fn(*args))
        out2, err2 = _hk_capture(go)
        return _Call(box.get("v"), out2, err2)

    def is_func(name):
        """Existuje v programu hráče funkce tohoto jména?"""
        return callable(_hk["ns"].get(name)) and not isinstance(_hk["ns"].get(name), type)

    def is_class(name):
        """Existuje v programu hráče třída tohoto jména?"""
        return isinstance(_hk["ns"].get(name), type)

    env = {
        "call": call,
        "is_func": is_func,
        "is_class": is_class,
        "rerun": rerun,
        "output": out,
        "lines": [l.strip() for l in out.strip().splitlines()],
        "ns": _hk["ns"],
        "source": source,
        "code": code,
        "get": get,
        "code_of": code_of,
        "expect": expect,
        "re": re,
    }
    try:
        _hk_traced(lambda: exec(check_src, env))
        return json.dumps({"passed": True})
    except _HekateFail as e:
        return json.dumps({"passed": False, "message": str(e), "task": e.task})
    except _HekateStepLimit:
        return json.dumps({"passed": False, "message": "Tvůj kód se při testu zacyklil."})
    except Exception as e:
        return json.dumps({"passed": False, "message": "Test selhal: " + type(e).__name__ + ": " + str(e)})

_hk_repl_ns = {"__name__": "__main__"}

def _hk_repl(line):
    def go():
        try:
            code = compile(line, "<repl>", "eval")
            val = _hk_traced(lambda: eval(code, _hk_repl_ns))
            if val is not None:
                print(repr(val))
        except SyntaxError:
            code = compile(line, "<repl>", "exec")
            _hk_traced(lambda: exec(code, _hk_repl_ns))
    out, error = _hk_capture(go)
    return json.dumps({"output": out, "error": error})
`;

  async function init() {
    if (typeof loadPyodide !== "function") {
      throw new Error("Knihovnu Pyodide se nepodařilo stáhnout (jsi připojen k internetu?).");
    }
    pyodide = await loadPyodide();
    pyodide.runPython(PRELUDE);
    fnRun = pyodide.globals.get("_hk_run");
    fnCheck = pyodide.globals.get("_hk_check");
    fnRepl = pyodide.globals.get("_hk_repl");
    return pyodide.version;
  }

  const ready = () => pyodide !== null;
  const run = source => JSON.parse(fnRun(source));
  const check = checkSrc => JSON.parse(fnCheck(checkSrc));
  const repl = line => JSON.parse(fnRepl(line));
  /** Doplní do jádra další pythonové definice (např. simulátor). */
  const define = src => pyodide.runPython(src);
  /** Zavolá pythonovou funkci, která vrací JSON, a výsledek rozbalí. */
  function callJson(name, ...args) {
    const fn = pyodide.globals.get(name);
    if (!fn) throw new Error(`Funkce ${name} v jádře Pythonu neexistuje.`);
    try { return JSON.parse(fn(...args)); } finally { fn.destroy && fn.destroy(); }
  }

  /* ---------- české vysvětlení chyb ---------- */
  function explain(err) {
    const m = err.message || "";
    const t = err.type;
    let match;

    if (t === "StepLimit")
      return "Program se nejspíš zacyklil (nekonečný cyklus). Palubní počítač ho z bezpečnostních důvodů zastavil. Zkontroluj podmínku cyklu.";

    if (t === "NameError" && (match = m.match(/name '(.+?)' is not defined/))) {
      const name = match[1];
      let tip = `Python nezná jméno <code>${name}</code>. Buď je v něm překlep, nebo jsi zapomněl uvozovky kolem textu, nebo proměnnou používáš dřív, než jsi ji vytvořil.`;
      const known = ["print", "input", "len", "range", "int", "str", "float", "type", "list", "dict", "True", "False", "None"];
      const near = known.find(k => similar(k, name));
      if (near && near !== name) tip += ` Nemyslel jsi <code>${near}</code>?`;
      return tip;
    }

    if (t === "SyntaxError" || t === "IndentationError" || t === "TabError") {
      if (/invalid decimal literal/.test(m)) return "Jméno proměnné nesmí začínat číslicí (např. <code>2dusik</code>). Číslice smí být až uvnitř nebo na konci jména: <code>dusik2</code>.";
      if (/unterminated string/.test(m)) return "Neukončený řetězec – text musí začínat i končit uvozovkami (<code>\"…\"</code>).";
      if (/was never closed/.test(m)) return "Některá závorka nebyla uzavřena. Ke každé <code>(</code> patří <code>)</code>.";
      if (/unmatched/.test(m)) return "Přebývá uzavírací závorka, ke které chybí otevírací.";
      if (/expected ':'/.test(m)) return "Na konci řádku chybí dvojtečka <code>:</code> (za <code>if</code>, <code>for</code>, <code>while</code>, <code>def</code>, <code>class</code> …).";
      if (/unexpected indent/.test(m)) return "Řádek je odsazený, ale odsazený být nemá. Odstraň mezery na jeho začátku.";
      if (/expected an indented block/.test(m)) return "Za řádkem s dvojtečkou musí následovat odsazený blok (4 mezery).";
      if (/unindent does not match/.test(m)) return "Odsazení nesedí – řádky ve stejném bloku musí mít stejný počet mezer.";
      if (/forgot a comma/.test(m)) return "Neplatný zápis. Nejčastěji chybí uvozovky kolem textu nebo čárka mezi hodnotami.";
      if (/invalid character/.test(m)) return "V kódu je nepovolený znak (např. typografické uvozovky „ “ místo obyčejných \" \").";
      if (/'=' .*'=='|Maybe you meant '=='/.test(m)) return "Pro porovnání se používá <code>==</code>, jedno <code>=</code> je přiřazení.";
      return "Python nerozumí zápisu na tomto řádku. Zkontroluj uvozovky, závorky, dvojtečky, odsazení a jestli jméno proměnné neobsahuje mezeru.";
    }

    if (t === "TypeError" && (match = m.match(/instantiate abstract class (\w+).*?method(?:s)? '?([\w', ]+?)'?$/)))
      return `Třída <code>${match[1]}</code> je pořád abstraktní: chybí jí metoda <code>${match[2].replace(/'/g, "")}</code>, kterou předepisuje rodič. Doplň ji do třídy, pak z ní půjde vytvořit objekt.`;
    if (t === "TypeError" && /instantiate abstract class/.test(m))
      return "Z abstraktní třídy nejde vytvořit objekt. Potomek musí doplnit všechny metody označené @abstractmethod.";

    const map = {
      TypeError: "Operace s nevhodným datovým typem – např. sčítáš text a číslo, nebo voláš funkci se špatným počtem argumentů.",
      ValueError: "Hodnota má správný typ, ale nesmyslný obsah – např. <code>int(\"abc\")</code>.",
      ZeroDivisionError: "Dělení nulou. Ani Hekaté to nedokáže.",
      IndexError: "Index je mimo rozsah – seznam nebo řetězec tak dlouhý není. Pamatuj: indexuje se od 0.",
      KeyError: "Ve slovníku takový klíč není.",
      AttributeError: "Objekt takový atribut ani metodu nemá. Zkontroluj název (a <code>self.</code> u tříd).",
      RecursionError: "Funkce volá sama sebe donekonečna.",
      EOFError: "Program čekal na vstup, který nepřišel."
    };
    return map[t] || "Při běhu programu nastala chyba.";
  }

  function similar(a, b) { // jednoduchá Levenshteinova vzdálenost ≤ 2
    if (Math.abs(a.length - b.length) > 2) return false;
    const d = Array.from({ length: a.length + 1 }, (_, i) => [i]);
    for (let j = 1; j <= b.length; j++) d[0][j] = j;
    for (let i = 1; i <= a.length; i++)
      for (let j = 1; j <= b.length; j++)
        d[i][j] = Math.min(d[i - 1][j] + 1, d[i][j - 1] + 1, d[i - 1][j - 1] + (a[i - 1] === b[j - 1] ? 0 : 1));
    return d[a.length][b.length] <= 2;
  }

  return { init, ready, run, check, repl, explain, define, callJson };
})();
