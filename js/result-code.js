/* =========================================================
   KÓD VÝSLEDKU — společný pro hru (🏆) a výsledkovou listinu
   (vysledky.html). Výsledek = JSON → UTF-8 → base64url,
   podepsaný HMAC-SHA256. Podpis brání ruční úpravě kódu;
   proti člověku, který čte zdrojový kód hry, stoprocentní
   ochrana bez serveru neexistuje (viz README).
   ========================================================= */
window.HEKATE = window.HEKATE || {};

HEKATE.ResultCode = (function () {
  const PREFIX = "HK1";
  const LEVELS = 21, MAX_BADGES = 21, MAX_SIM = 18, MAX_SPHINX = 42;

  /* ---------- SHA-256 a HMAC (synchronně, funguje i ze souboru) ---------- */
  const K = new Uint32Array([
    0x428a2f98,0x71374491,0xb5c0fbcf,0xe9b5dba5,0x3956c25b,0x59f111f1,0x923f82a4,0xab1c5ed5,
    0xd807aa98,0x12835b01,0x243185be,0x550c7dc3,0x72be5d74,0x80deb1fe,0x9bdc06a7,0xc19bf174,
    0xe49b69c1,0xefbe4786,0x0fc19dc6,0x240ca1cc,0x2de92c6f,0x4a7484aa,0x5cb0a9dc,0x76f988da,
    0x983e5152,0xa831c66d,0xb00327c8,0xbf597fc7,0xc6e00bf3,0xd5a79147,0x06ca6351,0x14292967,
    0x27b70a85,0x2e1b2138,0x4d2c6dfc,0x53380d13,0x650a7354,0x766a0abb,0x81c2c92e,0x92722c85,
    0xa2bfe8a1,0xa81a664b,0xc24b8b70,0xc76c51a3,0xd192e819,0xd6990624,0xf40e3585,0x106aa070,
    0x19a4c116,0x1e376c08,0x2748774c,0x34b0bcb5,0x391c0cb3,0x4ed8aa4a,0x5b9cca4f,0x682e6ff3,
    0x748f82ee,0x78a5636f,0x84c87814,0x8cc70208,0x90befffa,0xa4506ceb,0xbef9a3f7,0xc67178f2]);

  function sha256(msg) {
    const len = msg.length, total = ((len + 9 + 63) >> 6) << 6;
    const buf = new Uint8Array(total); buf.set(msg); buf[len] = 0x80;
    const dv = new DataView(buf.buffer);
    dv.setUint32(total - 8, Math.floor(len / 0x20000000)); dv.setUint32(total - 4, (len << 3) >>> 0);
    const H = new Uint32Array([0x6a09e667,0xbb67ae85,0x3c6ef372,0xa54ff53a,0x510e527f,0x9b05688c,0x1f83d9ab,0x5be0cd19]);
    const W = new Uint32Array(64);
    const rot = (x, n) => (x >>> n) | (x << (32 - n));
    for (let o = 0; o < total; o += 64) {
      for (let i = 0; i < 16; i++) W[i] = dv.getUint32(o + i * 4);
      for (let i = 16; i < 64; i++) {
        const a = W[i - 15], b = W[i - 2];
        W[i] = (W[i - 16] + (rot(a, 7) ^ rot(a, 18) ^ (a >>> 3)) + W[i - 7] + (rot(b, 17) ^ rot(b, 19) ^ (b >>> 10))) >>> 0;
      }
      let [a, b, c, d, e, f, g, h] = H;
      for (let i = 0; i < 64; i++) {
        const t1 = (h + (rot(e, 6) ^ rot(e, 11) ^ rot(e, 25)) + ((e & f) ^ (~e & g)) + K[i] + W[i]) >>> 0;
        const t2 = ((rot(a, 2) ^ rot(a, 13) ^ rot(a, 22)) + ((a & b) ^ (a & c) ^ (b & c))) >>> 0;
        h = g; g = f; f = e; e = (d + t1) >>> 0; d = c; c = b; b = a; a = (t1 + t2) >>> 0;
      }
      H[0] += a; H[1] += b; H[2] += c; H[3] += d; H[4] += e; H[5] += f; H[6] += g; H[7] += h;
    }
    const out = new Uint8Array(32), odv = new DataView(out.buffer);
    H.forEach((v, i) => odv.setUint32(i * 4, v));
    return out;
  }
  function hmac(key, msg) {
    if (key.length > 64) key = sha256(key);
    const k = new Uint8Array(64); k.set(key);
    const ip = k.map(x => x ^ 0x36), op = k.map(x => x ^ 0x5c);
    const inner = new Uint8Array(64 + msg.length); inner.set(ip); inner.set(msg, 64);
    const outer = new Uint8Array(96); outer.set(op); outer.set(sha256(inner), 64);
    return sha256(outer);
  }

  const enc = s => new TextEncoder().encode(s);
  const dec = b => new TextDecoder().decode(b);
  function b64u(bytes) {
    let s = ""; bytes.forEach(b => s += String.fromCharCode(b));
    return btoa(s).replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/, "");
  }
  function unb64u(s) {
    const bin = atob(s.replace(/-/g, "+").replace(/_/g, "/") + "===".slice((s.length + 3) % 4));
    return Uint8Array.from(bin, c => c.charCodeAt(0));
  }
  // klíč podpisu (jen lehce skrytý, ať ho nenajde hledání v textu)
  const KEY = enc(String.fromCharCode(...[72,69,75,65,84,201,183,116,119,111,32,116,111,114,99,104,101,115,183,75,101,114,98,101,114,111,115,45,55].map(c => c ^ 1 ^ 1)) + "·" + LEVELS);
  const sign = payload => b64u(hmac(KEY, enc(payload)).slice(0, 12));

  /** Kód soutěže: velká písmena bez diakritiky a mezer. */
  const normContest = s => String(s || "").normalize("NFD").replace(/[̀-ͯ]/g, "").replace(/[^0-9a-z]/gi, "").toUpperCase();

  /* ---------- body ---------- */
  /** Body za jeden opravený systém: 100, −10 za každý další pokus (nejvýš −40), −15 za nápovědu, nejméně 30. */
  const levelPoints = (attempts, hints) => Math.max(30, 100 - Math.min(40, 10 * Math.max(0, attempts - 1)) - 15 * hints);

  /** Rozpis bodů z výsledku r = { l:[[pokusy,nápovědy]|null…], b, s, f } */
  function score(r) {
    const done = r.l.filter(Boolean);
    const sys = done.reduce((a, [at, h]) => a + levelPoints(at, h), 0);
    const parts = { systems: done.length, sysPts: sys, badges: r.b, badgePts: 20 * r.b, stars: r.s + r.f, starPts: 5 * (r.s + r.f),
      extraAttempts: done.reduce((a, [at]) => a + Math.max(0, at - 1), 0), hints: done.reduce((a, [, h]) => a + h, 0) };
    parts.total = parts.sysPts + parts.badgePts + parts.starPts;
    return parts;
  }

  /** Sestaví výsledek z uloženého postupu. */
  function fromSave(S, info) {
    const l = [];
    for (let id = 1; id <= LEVELS; id++) {
      const c = S.completedInfo(id);
      l.push(c ? [Math.max(1, c.attempts | 0), Math.max(0, c.hintsUsed | 0)] : null);
    }
    let s = 0; for (let m = 1; m <= 6; m++) s += S.simStars(m);
    const topics = HEKATE.SphinxData.topics.map(t => t.id).concat(["mix"]);
    const f = topics.reduce((a, t) => a + S.sphinxStars(t), 0);
    const b = HEKATE.Badges.list.filter(x => S.hasBadge(x.id)).length;
    return { v: 1, c: normContest(info.contest), j: info.first.trim(), p: info.last.trim(),
      k: (S.profile && S.profile.name) || "", id: S.profileId, i: S.hasFlag("imported") ? 1 : 0,
      l, b, s, f, t: new Date().toISOString() };
  }

  function encode(r) {
    const payload = b64u(enc(JSON.stringify(r)));
    return `${PREFIX}.${payload}.${sign(payload)}`;
  }

  /** Přečte kód. Vrací { ok:true, r, score, warn:[] } nebo { ok:false, error }. */
  function decode(code) {
    const m = String(code).trim().match(/^HK1\.([A-Za-z0-9_-]+)\.([A-Za-z0-9_-]{16})$/);
    if (!m) return { ok: false, error: "Tohle není kód výsledku hry Hekaté." };
    if (sign(m[1]) !== m[2]) return { ok: false, error: "Kód je poškozený nebo upravený (nesedí podpis)." };
    let r;
    try { r = JSON.parse(dec(unb64u(m[1]))); } catch (e) { return { ok: false, error: "Kód nejde přečíst." }; }
    if (!r || r.v !== 1 || !Array.isArray(r.l) || r.l.length !== LEVELS) return { ok: false, error: "Neznámá verze kódu." };
    const warn = [];
    const done = r.l.map(Boolean);
    const firstGap = done.indexOf(false);
    if (firstGap >= 0 && done.slice(firstGap).some(Boolean)) warn.push("systémy nejsou opravené popořadě");
    if (r.b > MAX_BADGES || r.s > MAX_SIM || r.f > MAX_SPHINX) warn.push("víc odznaků nebo hvězd, než jde získat");
    if (r.i) warn.push("postup byl načten ze souboru (import)");
    return { ok: true, r, score: score(r), warn };
  }

  /** Najde v textu všechny kódy (soubor i vložený seznam). */
  const findAll = text => String(text).match(/HK1\.[A-Za-z0-9_-]+\.[A-Za-z0-9_-]{16}/g) || [];

  return { encode, decode, findAll, fromSave, score, levelPoints, normContest, _sha256: sha256, _hmac: hmac };
})();
