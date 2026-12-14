/* =========================================================
   SDÍLENÍ KÓDU — stažení .py, kopírování do schránky, načtení .py
   Vše offline: soubor vzniká v prohlížeči, nic se nikam neposílá.
   ========================================================= */
window.HEKATE = window.HEKATE || {};

HEKATE.CodeShare = (function () {
  /** Bez diakritiky a mezer, aby šel název souboru bez potíží otevřít všude. */
  function slug(s) {
    return String(s || "").normalize("NFD").replace(/[̀-ͯ]/g, "")
      .toLowerCase().replace(/[^a-z0-9]+/g, "_").replace(/^_+|_+$/g, "") || "kod";
  }

  /** Hlavička v komentáři: řádky textu → "# …". Prázdné řádky vynechá. */
  function header(lines) {
    const date = new Date().toLocaleDateString("cs-CZ");
    const all = lines.filter(Boolean).concat([`Uloženo ${date} ve hře HEKATÉ`]);
    return all.map(l => "# " + l).join("\n") + "\n\n";
  }

  /** Stáhne kód jako soubor .py. Vrací použité jméno souboru. */
  function download(name, code, headLines) {
    const file = name.endsWith(".py") ? name : name + ".py";
    let body = String(code).replace(/\s+$/, "") + "\n";
    if (headLines && headLines.length) body = header(headLines) + body;
    const blob = new Blob([body], { type: "text/x-python;charset=utf-8" });
    const a = document.createElement("a");
    a.href = URL.createObjectURL(blob);
    a.download = file;
    document.body.appendChild(a); a.click(); a.remove();
    setTimeout(() => URL.revokeObjectURL(a.href), 1000);
    HEKATE.Sfx && HEKATE.Sfx.play("data");
    return file;
  }

  /** Zkopíruje text do schránky. Vrací Promise<boolean>. */
  function copy(text) {
    const done = ok => { if (ok && HEKATE.Sfx) HEKATE.Sfx.play("data"); return ok; };
    if (navigator.clipboard && window.isSecureContext) {
      return navigator.clipboard.writeText(text).then(() => done(true), () => done(fallback(text)));
    }
    return Promise.resolve(done(fallback(text)));
  }
  function fallback(text) {   // pro file:// a starší prohlížeče
    const ta = document.createElement("textarea");
    ta.value = text; ta.setAttribute("readonly", "");
    ta.style.cssText = "position:fixed;left:-9999px;top:0";
    document.body.appendChild(ta); ta.select();
    let ok = false;
    try { ok = document.execCommand("copy"); } catch (e) { ok = false; }
    ta.remove();
    return ok;
  }

  /** Nechá hráče vybrat soubor .py / .txt. Vrací Promise<{name, text}|null>. */
  function pickFile() {
    return new Promise(resolve => {
      const inp = document.createElement("input");
      inp.type = "file";
      inp.accept = ".py,.txt,text/x-python,text/plain";
      inp.addEventListener("change", () => {
        const f = inp.files[0];
        if (!f) return resolve(null);
        if (f.size > 200000) { alert("Soubor je na pískoviště příliš velký (víc než 200 kB)."); return resolve(null); }
        const r = new FileReader();
        r.onload = () => resolve({ name: f.name, text: String(r.result).replace(/\r\n?/g, "\n") });
        r.onerror = () => resolve(null);
        r.readAsText(f, "utf-8");
      });
      inp.click();
    });
  }

  /** Krátké potvrzení u tlačítka (např. „Zkopírováno“). */
  function flash(btn, text) {
    if (!btn) return;
    if (!btn.dataset.label) btn.dataset.label = btn.innerHTML;
    btn.textContent = text;
    btn.classList.add("cs-flash");
    clearTimeout(btn._flashT);
    btn._flashT = setTimeout(() => { btn.innerHTML = btn.dataset.label; btn.classList.remove("cs-flash"); }, 1600);
  }

  return { slug, download, copy, pickFile, flash };
})();
