/* =========================================================
   Úložiště — pouze localStorage
   ========================================================= */
window.HEKATE = window.HEKATE || {};

HEKATE.Save = (function () {
  const KEY = "hekate.save.v1";

  function empty() {
    return {
      version: 1,
      profile: null,          // { name, avatar }
      current: 1,             // nejvyšší odemčená úroveň
      completed: {},          // { [id]: { attempts, hintsUsed, finishedAt } }
      attempts: {},           // { [id]: počet ověření }
      hints: {},              // { [id]: počet odhalených nápověd }
      metis: {},              // { [id]: počet dotazů na palubní AI Métis }
      logRead: {},            // { [id]: true } přečtené záznamy lodního deníku
      badges: {},             // { [odznak]: datum získání }
      flags: {},              // jednorázové události: { exported, sandbox }
      goodQuestions: 0,       // počet dotazů na Métis s hodnocením 3/3
      sandbox: null,          // kód v pískovišti
      predict: {},            // { "level:otázka": true/false } první tip u „Co se stane?“
      sim: {},                // { [mise]: { stars, code } } simulátor štítu
      sphinx: {},             // { [okruh]: nejlepší počet hvězd } hlavolamy Sfingy
      code: {},               // { [id]: rozepsaný kód }
      pid: null,              // náhodný identifikátor profilu (soutěž: odhalí pokračování v cizím postupu)
      contestant: null        // { first, last, contest } jméno žáka pro výsledkovou listinu
    };
  }

  const newPid = () => Array.from(crypto.getRandomValues(new Uint8Array(6)), b => b.toString(16).padStart(2, "0")).join("");

  let data = load();

  function load() {
    try {
      const raw = localStorage.getItem(KEY);
      if (!raw) return empty();
      return Object.assign(empty(), JSON.parse(raw));
    } catch (e) {
      console.warn("Uložená data jsou poškozená, začínám znovu.", e);
      return empty();
    }
  }

  function persist() {
    try { localStorage.setItem(KEY, JSON.stringify(data)); }
    catch (e) { console.warn("Nelze uložit postup:", e); }
  }

  return {
    get profile() { return data.profile; },
    setProfile(name, avatar) { data.profile = { name, avatar }; if (!data.pid) data.pid = newPid(); persist(); },
    get profileId() { if (!data.pid) { data.pid = newPid(); persist(); } return data.pid; },
    get contestant() { return data.contestant; },
    setContestant(c) { data.contestant = c; persist(); },
    completedInfo(id) { return data.completed[id] || null; },

    get current() { return data.current; },
    isCompleted(id) { return !!data.completed[id]; },
    isUnlocked(id) { return id <= data.current; },
    completedCount() { return Object.keys(data.completed).length; },

    complete(id) {
      if (!data.completed[id]) {
        data.completed[id] = {
          attempts: data.attempts[id] || 1,
          hintsUsed: data.hints[id] || 0,
          finishedAt: new Date().toISOString()
        };
      }
      if (data.current === id) data.current = id + 1;
      persist();
      return data.completed[id];
    },

    addAttempt(id) { data.attempts[id] = (data.attempts[id] || 0) + 1; persist(); return data.attempts[id]; },
    getAttempts(id) { return data.attempts[id] || 0; },

    getHints(id) { return data.hints[id] || 0; },
    revealHint(id) { data.hints[id] = (data.hints[id] || 0) + 1; persist(); return data.hints[id]; },

    getMetis(id) { return (data.metis || {})[id] || 0; },
    addMetis(id) { data.metis = data.metis || {}; data.metis[id] = (data.metis[id] || 0) + 1; persist(); return data.metis[id]; },

    isLogRead(id) { return !!(data.logRead || {})[id]; },
    markLogRead(id) { data.logRead = data.logRead || {}; data.logRead[id] = true; persist(); },

    logReadCount() { return Object.keys(data.logRead || {}).length; },

    hasBadge(id) { return !!(data.badges || {})[id]; },
    earnBadge(id) { data.badges = data.badges || {}; data.badges[id] = new Date().toISOString(); persist(); },
    badgeDate(id) { return (data.badges || {})[id] || null; },
    flag(name) { data.flags = data.flags || {}; if (!data.flags[name]) { data.flags[name] = true; persist(); } },
    get flags() { return data.flags || {}; },
    hasFlag(name) { return !!(data.flags || {})[name]; },
    addGoodQuestion() { data.goodQuestions = (data.goodQuestions || 0) + 1; persist(); },
    get goodQuestions() { return data.goodQuestions || 0; },
    get sandbox() { return data.sandbox; },
    setSandbox(code) { data.sandbox = code; persist(); },

    /* „Co se stane?“ – počítá se jen první tip */
    predicted(key) { return key in (data.predict || {}); },
    setPredict(key, ok) { data.predict = data.predict || {}; if (!(key in data.predict)) { data.predict[key] = !!ok; persist(); } },
    predictCorrect() { return Object.values(data.predict || {}).filter(Boolean).length; },

    /* simulátor štítu */
    simStars(id) { return ((data.sim || {})[id] || {}).stars || 0; },
    setSimStars(id, n) { data.sim = data.sim || {}; const m = data.sim[id] = data.sim[id] || {}; if (n > (m.stars || 0)) { m.stars = n; persist(); } },
    simCode(id) { return ((data.sim || {})[id] || {}).code; },
    setSimCode(id, code) { data.sim = data.sim || {}; (data.sim[id] = data.sim[id] || {}).code = code; persist(); },

    /* Sfinga – hlavolamy */
    sphinxStars(id) { return (data.sphinx || {})[id] || 0; },
    setSphinxStars(id, n) { data.sphinx = data.sphinx || {}; if (n > (data.sphinx[id] || 0)) { data.sphinx[id] = n; persist(); } },

    getCode(id) { return data.code[id]; },
    setCode(id, code) { data.code[id] = code; persist(); },
    clearCode(id) { delete data.code[id]; persist(); },

    reset() { data = empty(); persist(); },

    /* ---------- export / import postupu (soubor .json) ---------- */
    exportData() {
      return Object.assign({ game: "HEKATE", exportedAt: new Date().toISOString() }, data);
    },

    importData(obj) {
      if (!obj || obj.game !== "HEKATE" || typeof obj !== "object")
        throw new Error("Soubor neobsahuje uložený postup hry Hekaté.");
      if (!obj.profile || typeof obj.profile.name !== "string")
        throw new Error("V souboru chybí profil kapitána.");
      const fresh = empty();
      for (const k of Object.keys(fresh)) if (k in obj) fresh[k] = obj[k];
      fresh.current = Math.max(1, parseInt(fresh.current, 10) || 1);
      fresh.flags = Object.assign({}, fresh.flags, { imported: true });
      data = fresh;
      persist();
    }
  };
})();
