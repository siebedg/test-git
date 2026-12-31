// De spelmotor. Draait op het toestel dat het spel start; dat toestel kan zelf ook meespelen (lokaal = zijn speler-id).
const schud = a => { for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };
const plat = s => String(s).toLowerCase().normalize("NFD").replace(/[^a-z0-9]/g, "");
function afstand(a, b) {
  let r = Array.from({ length: b.length + 1 }, (_, i) => i);
  for (let i = 1; i <= a.length; i++) { const n = [i]; for (let j = 1; j <= b.length; j++) n[j] = Math.min(n[j - 1] + 1, r[j] + 1, r[j - 1] + (a[i - 1] !== b[j - 1])); r = n; }
  return r[b.length];
}
const bewaar = (k, v) => { try { localStorage.setItem(k, JSON.stringify(v)); } catch {} };
const haal = k => { try { return JSON.parse(localStorage.getItem(k)); } catch { return null; } };
const CFG = { spel: "quiz", th: THEMAS.map(t => t.id), mix: false, aantal: 30, tijd: 25, beurten: 2, ttijd: 80 };

function Motor({ code, lokaal, oud, uit }) {
  const vers = (p, cfg) => ({ code, lokaal, t: Date.now(), n: 0, f: "lobby", cfg, p, vr: [], i: 0, rij: [], b: 0, chat: [], eind: 0, dur: 0 });
  if (oud) oud.p.forEach(p => p.z = Date.now());
  let g = oud || vers([], { ...CFG, ...(haal("sa-cfg") || {}) });
  const nu = Date.now, aan = p => p.id === lokaal || nu() - p.z < 14000;
  const leider = () => lokaal || (g.p.find(aan) || g.p[0] || {}).id;
  const sl = () => [g.t, g.f, g.i, g.b].join("-"), beurt = () => g.t + "-" + g.b;
  const V = () => { const [th, ix] = g.vr[g.i].v; return THEMAS[th].vragen[ix]; };
  const opts = () => g.vr[g.i].perm.map(k => V()[1][k]), juist = () => g.vr[g.i].perm.indexOf(0);
  const klok = s => { g.dur = s * 1000; g.eind = nu() + g.dur; };
  const spel = id => g.p.find(p => p.id === id);
  const raders = () => g.p.filter(p => p.id !== g.rij[g.b] && (aan(p) || p.w));

  function msg(m, lok) {
    let p;
    if (m.id) {
      if (typeof m.id !== "string" || m.id.length > 20 || (m.id === lokaal && !lok)) return;
      const naam = String(m.naam || "").slice(0, 14);
      p = spel(m.id);
      const terug = !p && g.p.find(x => x.n === naam && x.id !== lokaal && !aan(x)); // zelfde naam, nieuw tabblad: neem de punten over
      if (terug) { g.rij = g.rij.map(x => x === terug.id ? m.id : x); terug.id = m.id; terug.gq = 0; p = terug; }
      if (!p) {
        if (g.p.length >= 20 || !naam) return;
        p = { id: m.id, n: naam, s: 0, a: null, w: 0, j: 0, gq: 0, z: nu() }; g.p.push(p);
        if (g.cfg.spel === "teken" && g.f !== "lobby" && g.f !== "einde") g.rij.push(p.id);
        wijzig();
      }
      p.z = nu();
      if (naam && p.n !== naam) { p.n = naam; wijzig(); }
    }
    if (p && m.a && g.f === "q" && m.a.v === sl() && p.a === null && [0, 1, 2, 3].includes(m.a.k)) {
      p.a = m.a.k;
      if (p.a === juist()) p.w = 500 + Math.round(500 * Math.max(0, g.eind - nu()) / g.dur);
      wijzig(); klaar();
    }
    if (p && m.kies && g.f === "kies" && m.kies.v === beurt() && p.id === g.rij[g.b] && g.opties[m.kies.k]) teken(g.opties[m.kies.k]);
    if (p && m.g && Number(m.g.q) > p.gq) { p.gq = Number(m.g.q); raad(p, m.g); wijzig(); klaar(); }
    if (lok || m.id === leider()) {
      if (m.cfg && g.f === "lobby") {
        const c = m.cfg;
        for (const k of ["mix"]) if (typeof c[k] === "boolean") g.cfg[k] = c[k];
        for (const k of ["aantal", "tijd", "beurten", "ttijd"]) if (Number.isInteger(c[k]) && c[k] >= 0 && c[k] < 1000) g.cfg[k] = c[k];
        if (c.spel === "quiz" || c.spel === "teken") g.cfg.spel = c.spel;
        if (Array.isArray(c.th)) g.cfg.th = THEMAS.map(t => t.id).filter(x => c.th.includes(x));
        bewaar("sa-cfg", g.cfg); wijzig();
      }
      if (m.next === sl()) next();
      if (m.menu === g.t && g.f !== "lobby") { g = vers(g.p.filter(aan).map(schoon), g.cfg); wijzig(); }
    }
  }
  const schoon = p => ({ ...p, s: 0, a: null, w: 0, j: 0 });

  function start() {
    const c = g.cfg;
    if (c.spel === "quiz" ? !c.th.length || !g.p.length : g.p.filter(aan).length < 2) return;
    g = vers(g.p.filter(aan).map(schoon), c);
    if (c.spel === "teken") {
      const ids = schud(g.p.map(p => p.id));
      for (let r = 0; r < c.beurten; r++) g.rij.push(...ids);
      g.b = -1; return volgendeBeurt();
    }
    // vragen die hier nog niet gespeeld zijn komen eerst
    const gezien = new Set(haal("sa-gezien") || []);
    let pot = schud(c.th.map(id => THEMAS.findIndex(t => t.id === id))).map(th => {
      const v = schud(THEMAS[th].vragen.map((_, ix) => [th, ix]));
      return [...v.filter(x => !gezien.has(x.join())), ...v.filter(x => gezien.has(x.join()))];
    });
    const alle = pot.reduce((s, x) => s + x.length, 0), max = c.aantal ? Math.min(c.aantal, alle) : alle, uitk = pot.map(() => []);
    let k = 0;
    for (let i = 0; k < max; i = (i + 1) % pot.length) if (pot[i].length) { uitk[i].push(pot[i].shift()); k++; }
    g.vr = (c.mix ? schud(uitk.flat()) : uitk.flat()).map(v => ({ v, perm: schud([0, 1, 2, 3]) }));
    if (c.mix) vraag(); else g.f = "ronde";
  }
  function vraag() {
    g.f = "q"; g.p.forEach(p => { p.a = null; p.w = 0; }); klok(g.cfg.tijd);
    const z = (haal("sa-gezien") || []).filter(x => x !== g.vr[g.i].v.join()); z.push(g.vr[g.i].v.join()); bewaar("sa-gezien", z);
  }
  function toon() { g.f = "antw"; g.p.forEach(p => { p.s += p.w; if (p.w) p.j++; }); wijzig(); }

  const nieuweWoorden = () => {
    const op = new Set(haal("sa-woorden") || []);
    const w = WOORDEN.map(l => { const v = l.filter(x => !op.has(x)); return (v.length ? v : l)[Math.floor(Math.random() * (v.length || l.length))]; });
    bewaar("sa-woorden", [...op, ...w].slice(-200)); return w;
  };
  function volgendeBeurt() {
    do g.b++; while (g.b < g.rij.length && !(spel(g.rij[g.b]) && aan(spel(g.rij[g.b]))));
    if (g.b >= g.rij.length) { g.f = "einde"; return; }
    g.p.forEach(p => { p.w = 0; p.a = null; }); g.chat = []; g.woord = ""; g.open = [];
    g.opties = nieuweWoorden(); g.f = "kies"; klok(20);
  }
  function teken(w) { g.woord = w; g.open = []; g.f = "teken"; klok(g.cfg.ttijd); wijzig(); }
  function raad(p, m) {
    if (g.f !== "teken" || m.v !== beurt() || p.id === g.rij[g.b] || p.w) return;
    const w = String(m.w || "").trim().slice(0, 40), a = plat(w), b = plat(g.woord); if (!a) return;
    if (a === b) { p.w = 100 + Math.round(400 * Math.max(0, g.eind - nu()) / g.dur); p.j++; g.chat.push({ i: p.id, n: p.n, ok: 1 }); }
    else g.chat.push({ i: p.id, n: p.n, w, b: b.length > 3 && afstand(a, b) === 1 ? 1 : 0 });
    g.chat = g.chat.slice(-12);
  }
  function eindBeurt() {
    const t = spel(g.rij[g.b]), r = raders(), som = r.reduce((s, p) => s + p.w, 0);
    if (t) t.w = r.length ? Math.round(som / r.length) : 0;
    g.p.forEach(p => p.s += p.w); g.f = "woord"; klok(9); wijzig();
  }
  function klaar() {
    if (g.f === "q") { const l = g.p.filter(aan); if (l.length && l.every(p => p.a !== null)) toon(); }
    if (g.f === "teken") { const l = raders(); if (l.length && l.every(p => p.w)) eindBeurt(); }
  }
  function next() {
    if (g.f === "lobby") start();
    else if (g.f === "ronde") vraag();
    else if (g.f === "q") return toon();
    else if (g.f === "antw") {
      const c = g.vr[g.i + 1];
      if (!c) g.f = "einde";
      else if (!g.cfg.mix && c.v[0] !== g.vr[g.i].v[0]) g.f = "stand";
      else if (g.cfg.mix && (g.i + 1) % 10 === 0) g.f = "stand";
      else { g.i++; vraag(); }
    } else if (g.f === "stand") { g.i++; if (g.cfg.mix) vraag(); else g.f = "ronde"; }
    else if (g.f === "teken") return eindBeurt();
    else if (g.f === "woord") volgendeBeurt();
    else if (g.f === "einde") g = vers(g.p.filter(aan).map(schoon), g.cfg);
    wijzig();
  }
  function tik() {
    const op = g.eind && nu() >= g.eind;
    if (g.f === "q") op ? toon() : klaar();
    else if (g.f === "kies") { const t = spel(g.rij[g.b]); if (!t || !aan(t)) { volgendeBeurt(); wijzig(); } else if (op) teken(g.opties[Math.floor(Math.random() * 3)]); }
    else if (g.f === "teken") {
      const t = spel(g.rij[g.b]); if (op || !t || !aan(t)) return eindBeurt();
      const L = [...g.woord].map((c, i) => c === " " ? -1 : i).filter(i => i >= 0), nh = L.length <= 3 ? 0 : L.length <= 5 ? 1 : L.length <= 9 ? 2 : 3;
      const weg = 1 - (g.eind - nu()) / g.dur;
      if (g.open.length < nh && weg > .4 + .45 * g.open.length / nh) { g.open.push(schud(L.filter(i => !g.open.includes(i)))[0]); wijzig(); }
      else klaar();
    } else if (g.f === "woord" && op) { volgendeBeurt(); wijzig(); }
  }
  function publiek() {
    g.n = Math.max(g.n + 1, nu());
    const teken = ["kies", "teken", "woord"].includes(g.f);
    const o = { t: g.t, n: g.n, f: g.f, i: g.i, b: g.b, v: sl(), code, cfg: g.cfg, h: leider(), left: Math.max(0, g.eind - nu()), dur: g.dur,
      p: g.p.map(p => ({ id: p.id, n: p.n, s: p.s, a: p.a !== null, w: g.f === "q" ? 0 : p.w, j: p.j, on: aan(p), gq: p.gq })) };
    if (g.vr.length) {
      const th = THEMAS[g.vr[g.i].v[0]], hier = g.vr.map((x, k) => [x, k]).filter(([x]) => x.v[0] === g.vr[g.i].v[0]);
      Object.assign(o, { tot: g.vr.length, th: th.naam, gr: th.groep, rn: hier.length, r: new Set(g.vr.slice(0, g.i + 1).map(x => x.v[0])).size, rt: new Set(g.vr.map(x => x.v[0])).size });
    }
    if (g.f === "q" || g.f === "antw") { o.q = V()[0]; o.o = opts(); }
    if (g.f === "antw") { o.c = juist(); o.u = V()[2]; o.k = g.p.map(p => p.a); }
    if (teken) Object.assign(o, { d: g.rij[g.b], bt: g.rij.length, bk: beurt(), chat: g.chat });
    if (g.f === "kies") o.opt = g.opties;
    if (g.f === "teken") o.m = [...g.woord].map((c, i) => c === " " || g.open.includes(i) ? c : "_").join("");
    if (g.f === "teken" || g.f === "woord") o.w = g.woord;
    return o;
  }
  function wijzig() { bewaar("sa-spel", { ...g, bew: nu() }); uit(publiek()); }
  const a = setInterval(() => uit(publiek()), 1500), b = setInterval(tik, 200);
  return { msg, publiek, stop() { clearInterval(a); clearInterval(b); } };
}
