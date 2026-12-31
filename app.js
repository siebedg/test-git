{
const app = document.getElementById("app"), meld = document.getElementById("meld"), $ = i => document.getElementById(i);
const ses = (k, v) => { try { return v === undefined ? sessionStorage.getItem(k) : v === null ? sessionStorage.removeItem(k) : sessionStorage.setItem(k, v); } catch { return null; } };
let id = ses("sa-id"); if (!id) { id = rnd(10); ses("sa-id", id); }
let naam = haal("sa-naam") || "", code = location.hash.slice(1).toUpperCase().replace(/[^A-Z]/g, "").slice(0, 4);
let rol = null, motor = null, lijnen = null, st = null, laatst = 0, eind = 0, up = 0, sinds = 0, cur = "", keuze = {}, gok = null, zeker = 0;
const TV = () => rol === "tv", ik = () => st && st.p.find(p => p.id === id), baas = () => !!motor || (st && st.h === id);
const pers = b => `aria-pressed="${!!b}"`;

/* ---------- verbinden ---------- */
function stuur(m) {
  const o = TV() ? m : { id, naam, ...m };
  if (motor) motor.msg(o, true); else lijnen && lijnen.send("c", o);
}
function krijg(o) {
  if (st && (o.t < st.t || (o.t === st.t && o.n <= st.n))) return;
  if (st && o.t !== st.t) { keuze = {}; gok = null; }
  st = o; laatst = Date.now(); eind = laatst + o.left; toon();
}
function verbind(kanalen) {
  sinds = Date.now();
  lijnen = net(code, kanalen, (k, o) => {
    if (k === "h" && !motor) krijg(o);
    if (k === "c" && motor) motor.msg(o, false);
    if (k === "d") Bord.ontvang(o);
  }, u => { up = u; if (u && !motor && !TV()) stuur({}); });
}
function host(r, oud) {
  rol = r; code = oud ? oud.code : rnd(4); st = null; cur = "";
  history.replaceState(null, "", "#" + code); ses("sa-rol", JSON.stringify({ host: 1, rol, code }));
  verbind(["c", "d"]);
  motor = Motor({ code, lokaal: r === "speler" ? id : null, oud, uit: s => { lijnen.send("h", s); krijg(s); } });
  if (r === "speler") stuur({});
  krijg(motor.publiek());
}
function mee(r) {
  rol = r; st = null; cur = ""; history.replaceState(null, "", "#" + code); ses("sa-rol", JSON.stringify({ rol, code }));
  verbind(["h", "d"]); toon();
}
function weg() {
  if (motor) motor.stop(); if (lijnen) lijnen.stop();
  motor = lijnen = st = rol = null; code = ""; cur = ""; ses("sa-rol", null); history.replaceState(null, "", location.pathname); toon();
}
setInterval(() => {
  if (!rol) return;
  if (!TV()) stuur({});
}, 3000);
setInterval(() => {
  if (!rol || !st || TV()) return;
  const m = ik();
  if (st.f === "q" && keuze[st.i] !== undefined && m && !m.a) stuur({ a: { v: st.v, k: keuze[st.i] } });
  if (gok && m) { if (m.gq >= gok.q || gok.v !== st.bk) gok = null; else stuur({ g: gok }); }
}, 700);
setInterval(() => { if (rol) { klok(); melding(); } }, 200);
function melding() {
  const m = !st ? "" : motor ? (!up && Date.now() - sinds > 6000 ? "Geen internetverbinding. Ik blijf proberen." : "") : Date.now() - laatst > 9000 ? "Even geen contact met de host. Staat zijn scherm nog open?" : "";
  meld.hidden = !m; if (meld.textContent !== m) meld.textContent = m;
  if (!st) toon();
}
function klok() {
  if (!st) return;
  const l = Math.max(0, eind - Date.now()), loopt = ["q", "teken", "kies"].includes(st.f), d = loopt && st.dur ? l / st.dur : 1;
  const a = $("sec"), b = $("balk"), g = $("vul"), t = $("tel");
  if (a) a.textContent = loopt ? Math.ceil(l / 1000) + " s" : "";
  if (b) b.style.width = 100 * d + "%";
  if (g) g.style.height = 6 + 80 * d + "%";
  if (t) { t.textContent = loopt ? Math.ceil(l / 1000) : ""; t.className = d < .2 && st.gr === "bier" ? "laag" : ""; }
}

/* ---------- schermen ---------- */
function zetHtml(key, html) {
  if (cur === key) return false; cur = key;
  const f = document.activeElement && app.contains(document.activeElement) ? document.activeElement.dataset.f : null;
  app.innerHTML = html;
  if (f) { const e = app.querySelector(`[data-f="${f}"]`); if (e) e.focus({ preventScroll: true }); }
  klok(); return true;
}
const vol = t => baas() ? `<button class="go" data-next data-f="next">${t}</button>` : "";
const wacht = () => baas() ? "" : `<p>${esc((st.p.find(p => p.id === st.h) || { n: "De host" }).n)} gaat verder.</p>`;
const stop = () => baas() ? `<button class="stil" data-menu data-f="menu">Ander spel of andere thema's</button>` : "";
const kop = m => `<div class="bar"><span>${esc(m.n)}</span><span id="sec"></span><span>${m.s} punten</span></div>`;
const balk = `<div class="balk"><i id="balk"></i></div>`;
const rang = p => st.p.filter(x => x.s > p.s).length + 1;
function stand() {
  const l = [...st.p].sort((a, b) => b.s - a.s).slice(0, 10), top = Math.max(1, l[0] ? l[0].s : 1);
  return `<div class="kol" style="gap:.6rem">${l.map(p => `<div class="rij"><span>${rang(p)}</span><span>${esc(p.n)}</span><i style="width:${100 * p.s / top}%"></i><span>${p.s}</span></div>`).join("")}</div>`;
}
const spelers = () => `<ul class="sp">${st.p.map(p => `<li class="${p.on ? "" : "uit"} ${st.f === "q" && p.a ? "ja" : ""}">${esc(p.n)}</li>`).join("")}</ul>`;
const glas = () => `<div class="glas ${st.gr === "bier" ? "" : "kaars"}" aria-hidden="true"><div class="in"><div class="vul" id="vul"></div></div><strong id="tel"></strong></div>`;
const link = () => new URL("./", location.href).href.split("#")[0];
function uitnodiging() {
  const q = qrcode(0, "M"); q.addData(link() + "#" + st.code); q.make();
  return `<div class="join"><div class="qr">${q.createSvgTag({ cellSize: 4, margin: 0, scalable: true })}</div><div><p>Scan, of ga naar <strong>${esc(link().replace(/^https?:..|\/$/g, ""))}</strong> met code</p><p class="code">${esc(st.code)}</p></div></div>`;
}
function instel() {
  const c = st.cfg, k = (o, t, aan) => `<button data-cfg='${JSON.stringify(o)}' data-f='${JSON.stringify(o).replace(/\W/g, "").slice(0, 60)}' ${pers(aan)}>${t}</button>`;
  const groep = g => THEMAS.filter(t => t.groep === g).map(t => t.id), alle = THEMAS.map(t => t.id), zelfde = l => l.length === c.th.length && l.every(x => c.th.includes(x));
  const n = THEMAS.filter(t => c.th.includes(t.id)).reduce((s, t) => s + t.vragen.length, 0), on = st.p.filter(p => p.on).length;
  let h = `<div class="vak"><h3>Welk spel?</h3><div class="keus twee">${k({ spel: "quiz" }, "Quiz", c.spel === "quiz")}${k({ spel: "teken" }, "Tekenen en raden", c.spel === "teken")}</div>`;
  if (c.spel === "quiz") h += `<h3>Thema's</h3><div class="keus">${k({ th: alle }, "Alles", zelfde(alle))}${k({ th: groep("bier") }, "Bierquiz", zelfde(groep("bier")))}${k({ th: groep("trivia") }, "Trivia", zelfde(groep("trivia")))}${k({ th: [] }, "Niets", !c.th.length)}</div>
    <div class="keus">${THEMAS.map(t => `<button data-th="${t.id}" data-f="th${t.id}" ${pers(c.th.includes(t.id))}>${t.naam} <small>${t.vragen.length}</small></button>`).join("")}</div>
    <h3>Volgorde</h3><div class="keus">${k({ mix: false }, "Per thema", !c.mix)}${k({ mix: true }, "Alles door elkaar", c.mix)}</div>
    <h3>Aantal vragen</h3><div class="keus">${[10, 20, 30, 50, 100].map(x => k({ aantal: x }, x, c.aantal === x)).join("")}${k({ aantal: 0 }, "Alle " + n, !c.aantal)}</div>
    <h3>Tijd per vraag</h3><div class="keus">${[15, 25, 40].map(x => k({ tijd: x }, x + " s", c.tijd === x)).join("")}</div>`;
  else h += `<p>Om de beurt kiest iemand 1 van 3 woorden en tekent het. De rest raadt mee op zijn eigen scherm.</p>
    <h3>Hoeveel keer tekent iedereen?</h3><div class="keus">${[1, 2, 3].map(x => k({ beurten: x }, x + " keer", c.beurten === x)).join("")}</div>
    <h3>Tekentijd</h3><div class="keus">${[60, 80, 120].map(x => k({ ttijd: x }, x + " s", c.ttijd === x)).join("")}</div>`;
  const nee = !on ? "Nog geen spelers" : c.spel === "quiz" ? (c.th.length ? "" : "Kies minstens één thema") : on < 2 ? "Je hebt minstens 2 spelers nodig" : "";
  return h + `</div><button class="go" data-next data-f="next" ${nee ? "disabled" : ""}>${nee || "Start"}</button>`;
}
const streep = m => { const g = m.split(" "); return g.map(w => `<span>${[...w].map(c => `<u>${c === "_" ? "&nbsp;" : esc(c)}</u>`).join("")}</span>`).join("") + `<em>${letters(m)}</em>`; };
const letters = w => w.split(" ").map(x => x.length).join(" + ") + " letters";

function thuis() {
  document.body.className = ""; document.documentElement.className = "";
  const oud = haal("sa-spel"), vers = oud && oud.cfg && Array.isArray(oud.vr) && Date.now() - oud.bew < 36e5 * 3 && oud.f !== "einde" && oud.p.length;
  const veld = `<label>Jouw naam<input id="naam" maxlength="14" autocomplete="off" value="${esc(naam)}"></label>`;
  zetHtml("thuis" + code, code ? `<div class="mid"><h1>Spelavond</h1><p>Je bent uitgenodigd voor spel <strong>${esc(code)}</strong>.</p>${veld}<button class="go" data-doe="mee">Meespelen</button><button data-doe="kijk">Toon op tv of groot scherm</button><button class="stil" data-doe="terug">Zelf een nieuw spel starten</button></div>`
    : `<div class="mid"><h1>Spelavond</h1><p>Quiz met ${THEMAS.reduce((s, t) => s + t.vragen.length, 0)} vragen in ${THEMAS.length} thema's, en tekenen en raden.</p>${veld}
    <div class="vak"><h3>Nieuw spel</h3><button class="go" data-doe="hostspeler">Starten en zelf meespelen</button><button data-doe="hosttv">Starten op tv of groot scherm</button>${vers ? `<button class="stil" data-doe="verder">Verder met spel ${esc(oud.code)}</button>` : ""}</div>
    <div class="vak"><h3>Meedoen met een spel</h3><label>Code<input id="code" maxlength="4" autocomplete="off" autocapitalize="characters"></label><div class="keus twee"><button data-doe="mee" style="background:var(--creme);color:var(--inkt)">Meespelen</button><button data-doe="kijk">Alleen tonen op tv</button></div></div></div>`);
}
function toon() {
  if (!rol) return thuis();
  document.documentElement.className = TV() ? "tv" : "";
  const m = ik();
  if (!st || (!TV() && !m)) {
    return zetHtml("wacht" + (Date.now() - sinds > 9000), `<div class="mid"><h2>Verbinden met spel ${esc(code)}…</h2><p>${Date.now() - sinds > 9000 ? "Dit duurt lang. Klopt de code, en staat het scherm van de host open?" : "Een paar seconden."}</p><button data-doe="weg">Terug</button></div>`);
  }
  const f = st.f, tek = ["kies", "teken", "woord"].includes(f);
  document.body.className = tek || (st.cfg.spel === "teken") ? "tek" : st.gr === "bier" && f !== "lobby" ? "bier" : "";
  if (tek) return tekenscherm(m);
  let h;
  if (f === "lobby") {
    const links = `${uitnodiging()}<div class="kol" style="gap:.5rem"><p><strong>${st.p.length} ${st.p.length === 1 ? "speler" : "spelers"}</strong></p>${spelers()}</div>`;
    const [paneel, knop] = baas() ? instel().split(/(?=<button class="go" data-next)/) : [];
    if (TV()) h = `<h1>Spelavond</h1><div class="twk"><div class="kol">${links}${knop || ""}</div><div class="kol">${baas() ? paneel : `<p class="weet">${esc((st.p.find(p => p.id === st.h) || { n: "De host" }).n)} kiest het spel op zijn gsm.</p>`}</div></div>`;
    else h = `<h1>Hallo ${esc(m.n)}</h1>${links}${baas() ? instel() + (motor ? `<p>Het spel draait op dit toestel. Hou deze pagina open tijdens het spelen.</p>` : "") : `<p>${esc((st.p.find(p => p.id === st.h) || { n: "De host" }).n)} kiest het spel en start.</p>`}<button class="stil" data-doe="weg">Verlaten</button>`;
  } else if (f === "ronde") {
    const t = `<p>Thema ${st.r} van ${st.rt}</p><h1>${esc(st.th)}</h1><p class="weet">${st.rn} ${st.rn === 1 ? "vraag" : "vragen"}, ${st.cfg.tijd} seconden per vraag. Snel en juist levert het meeste op.</p>`;
    h = TV() ? `<div class="metglas"><div class="kol">${t}</div>${glas()}</div><div class="voet">${stop()}${vol("Begin")}</div>` : kop(m) + `<div class="mid">${t}${wacht()}${vol("Begin")}${stop()}</div>`;
  } else if (f === "q" || f === "antw") {
    const a = f === "antw", nr = `<p>Vraag ${st.i + 1} van ${st.tot}, ${esc(st.th)}</p>`, kz = m && keuze[st.i];
    const wie = j => a ? st.p.filter((p, x) => st.k[x] === j).map(p => esc(p.n) + (p.w ? " +" + p.w : "")).join(", ") : "";
    const vak = (o, j) => `<b>${"ABCD"[j]}</b><span>${esc(o)}</span>${wie(j) ? `<small>${wie(j)}</small>` : ""}`;
    if (TV() || a) {
      const op = `<div class="opt">${st.o.map((o, j) => `<div class="${a ? (j === st.c ? "juist" : "nee") : ""}">${vak(o, j)}</div>`).join("")}</div>`;
      h = TV() ? `<div class="metglas"><div class="kol">${nr}<h2>${esc(st.q)}</h2>${op}${a ? `<p class="weet">${esc(st.u)}</p>` : spelers()}</div>${glas()}</div><div class="voet">${stop()}${vol(a ? "Volgende" : "Toon antwoord")}</div>`
        : kop(m) + `<h1>${m.w ? "Juist! +" + m.w : m.a ? "Fout" : "Te laat"}</h1><p>${esc(st.q)}</p>${op}<p>${esc(st.u)}</p>${wacht()}${vol("Volgende")}`;
    } else h = kop(m) + balk + nr + `<h2>${esc(st.q)}</h2><div class="opt">${st.o.map((o, j) => `<button data-k="${j}" class="${kz === j ? "pick" : ""}" ${kz !== undefined || m.a ? "disabled" : ""}>${vak(o, j)}</button>`).join("")}</div><p>${kz === undefined && !m.a ? "Hoe sneller, hoe meer punten." : m.a ? `Antwoord binnen. Nog ${st.p.filter(p => p.on && !p.a).length} te gaan.` : "Versturen…"}</p>`;
  } else if (f === "stand") {
    const t = `<h1>Tussenstand</h1><p>Na vraag ${st.i + 1} van ${st.tot}</p>${stand()}`;
    h = TV() ? t + `<div class="voet">${stop()}${vol("Verder")}</div>` : `<div class="mid">${t}${wacht()}${vol("Verder")}${stop()}</div>`;
  } else {
    const top = Math.max(...st.p.map(p => p.s)), w = st.p.filter(p => p.s === top);
    const t = `<h2>${w.length > 1 ? "Gelijkspel" : "De winnaar is"}</h2><h1>${w.map(p => esc(p.n)).join(" en ")}</h1>${stand()}${m && st.tot ? `<p>Jij had ${m.j} van de ${st.tot} juist.</p>` : ""}`;
    h = TV() ? t + `<div class="voet">${vol("Nieuw spel")}</div>` : `<div class="mid">${t}${wacht()}${vol("Nieuw spel kiezen")}</div>`;
  }
  zetHtml(h, h);
}

/* ---------- tekenen ---------- */
const KL = ["#1b1b1b", "#7d7d7d", "#8a5a32", "#e02424", "#ff8a1f", "#ffd21f", "#2fa84f", "#1f6fe0", "#6ec6ff", "#7a3fc4", "#ff7ab8", "#ffffff"];
const KLN = ["Zwart", "Grijs", "Bruin", "Rood", "Oranje", "Geel", "Groen", "Blauw", "Lichtblauw", "Paars", "Roze", "Wit (gom)"];
function gereedschap() {
  return `<div class="kl">${KL.map((c, i) => `<button data-kl="${c}" aria-label="${KLN[i]}" style="background:${c}" ${pers(Bord.kleur === c)}></button>`).join("")}</div>
  <div class="tl">${[4, 10, 22, 44].map((d, i) => `<button data-dik="${d}" aria-label="Dikte ${i + 1}" ${pers(!Bord.vul && Bord.dik === d)}><i style="width:${.3 + i * .35}rem;height:${.3 + i * .35}rem"></i></button>`).join("")}<button data-vul ${pers(Bord.vul)}>Vullen</button><button data-terug>Terug</button><button data-leeg>Wissen</button></div>`;
}
function tekenscherm(m) {
  const t = st.p.find(p => p.id === st.d) || { n: "?" }, zelf = !TV() && st.d === id, f = st.f;
  Bord.zet(st.bk, st.d, TV() ? null : id, o => lijnen && lijnen.send("d", o), f === "teken");
  const beurt = `Tekening ${st.b + 1} van ${st.bt}`;
  if (f === "kies") {
    const b = zelf ? `<h1>Kies een woord</h1><p>Jij tekent, de rest raadt.</p>${st.opt.map((w, k) => `<button class="go" data-kies="${k}">${esc(w)}<br><small>${letters(w)}</small></button>`).join("")}` : `<h1>${esc(t.n)} kiest een woord</h1><p>${beurt}. Maak je klaar om te raden.</p>${TV() ? stand() : ""}`;
    return void zetHtml("kies" + st.bk, (TV() ? "" : kop(m)) + balk + `<div class="mid">${b}</div>${TV() ? `<div class="voet">${stop()}</div>` : ""}`);
  }
  const kant = `<div id="lijst"></div><ul class="chat" id="chat"></ul>`;
  const nieuw = zetHtml(f + st.bk, TV()
    ? `<div class="tekv"><div class="kol"><div class="woord" id="woord"></div><div id="plek"></div></div><div class="kol"><h2 style="font-size:2rem">${esc(t.n)} tekent</h2><p>${beurt}</p>${balk}${kant}<div>${vol(f === "teken" ? "Sla over" : "Volgende")}</div></div></div>`
    : `<div class="bar"><span>${zelf ? "Jij tekent" : esc(t.n) + " tekent"}</span><span id="sec"></span><span>${beurt.replace("Tekening ", "")}</span></div>${balk}<div class="woord" id="woord"></div><div id="plek"></div><div id="onder"></div>${kant}<div id="knop"></div>`);
  if (nieuw) {
    $("plek").append(Bord.cv);
    if (!TV()) {
      if (f === "teken") $("onder").innerHTML = zelf ? `<div class="kol" style="gap:.5rem" id="gr">${gereedschap()}</div>` : `<form class="raad" id="raad"><input id="gok" maxlength="40" autocomplete="off" autocorrect="off" autocapitalize="off" spellcheck="false" enterkeyhint="send" aria-label="Jouw gok" placeholder="Wat is het?"><button class="go">Raad</button></form>`;
      else $("onder").innerHTML = `<div class="kol">${stand()}${vol("Volgende tekening")}${stop()}</div>`;
      const r = $("raad"); if (r) r.onsubmit = e => {
        e.preventDefault(); const w = $("gok").value.trim(); if (!w) return;
        gok = { q: Math.max(Date.now(), gok ? gok.q + 1 : 0), v: st.bk, w }; stuur({ g: gok }); $("gok").value = ""; $("gok").focus();
      };
    }
  }
  const raak = m && m.w > 0, zie = f === "woord" || zelf || raak;
  const w = zie ? `<span>${esc(st.w)}</span><em>${f === "woord" ? "was het woord" : raak ? "geraden! +" + m.w : letters(st.w)}</em>` : streep(st.m);
  if ($("woord").dataset.h !== w) { $("woord").dataset.h = w; $("woord").innerHTML = w; }
  const r = $("raad"); if (r && r.hidden !== !!raak) r.hidden = !!raak;
  const chat = (st.chat || []).slice(TV() ? -9 : -6).reverse().map(c => c.ok ? `<li class="ok">${esc(c.n)} heeft het geraden!</li>` : `<li class="${c.b && c.i === id ? "b" : ""}"><strong>${esc(c.n)}:</strong> ${esc(c.w)}${c.b && c.i === id ? " (bijna!)" : ""}</li>`).join("");
  if ($("chat").dataset.h !== chat) { $("chat").dataset.h = chat; $("chat").innerHTML = chat; }
  const l = TV() ? stand() : ""; if ($("lijst").dataset.h !== l) { $("lijst").dataset.h = l; $("lijst").innerHTML = l; }
  const kn = !TV() && f === "teken" && baas() ? `<button class="stil" data-menu>Spel stoppen</button>` : "", ke = $("knop"); if (ke && ke.dataset.h !== kn) { ke.dataset.h = kn; ke.innerHTML = kn; }
}

/* ---------- knoppen ---------- */
app.addEventListener("click", e => {
  const b = e.target.closest("button"); if (!b || b.disabled) return; const d = b.dataset;
  if (d.doe) {
    const nm = $("naam"), cd = $("code"); if (nm) { naam = nm.value.trim(); bewaar("sa-naam", naam); }
    if (d.doe === "terug") { code = ""; history.replaceState(null, "", location.pathname); return toon(); }
    if (d.doe === "weg") return weg();
    if (["mee", "hostspeler"].includes(d.doe) && !naam) { nm.focus(); nm.placeholder = "Vul eerst je naam in"; return; }
    if (d.doe === "mee" || d.doe === "kijk") {
      if (cd) { const c = cd.value.trim().toUpperCase(); if (!/^[A-Z]{4}$/.test(c)) { cd.value = ""; cd.placeholder = "4 letters"; return cd.focus(); } code = c; }
      return mee(d.doe === "mee" ? "speler" : "tv");
    }
    if (d.doe === "hostspeler") return host("speler");
    if (d.doe === "hosttv") return host("tv");
    if (d.doe === "verder") { const o = haal("sa-spel"); if (o.lokaal) { id = o.lokaal; ses("sa-id", id); } return host(o.lokaal ? "speler" : "tv", o); }
  }
  if (!st) return;
  if ("next" in d) { stuur({ next: st.v }); return; }
  if ("menu" in d) {
    if (Date.now() - zeker > 4000) { zeker = Date.now(); const t = b.textContent; b.textContent = "Zeker? De punten gaan weg"; setTimeout(() => b.textContent = t, 4000); return; }
    zeker = 0; return stuur({ menu: st.t });
  }
  if (d.cfg) return stuur({ cfg: JSON.parse(d.cfg) });
  if (d.th) return stuur({ cfg: { th: st.cfg.th.includes(d.th) ? st.cfg.th.filter(x => x !== d.th) : [...st.cfg.th, d.th] } });
  if (d.k && st.f === "q" && keuze[st.i] === undefined) { keuze[st.i] = +d.k; stuur({ a: { v: st.v, k: +d.k } }); return toon(); }
  if (d.kies) return stuur({ kies: { v: st.bk, k: +d.kies } });
  if (d.kl) Bord.kies({ kleur: d.kl }); else if (d.dik) Bord.kies({ dik: +d.dik, vul: false }); else if ("vul" in d) Bord.kies({ vul: !Bord.vul });
  else if ("terug" in d) return Bord.terug(); else if ("leeg" in d) return Bord.leeg(); else return;
  $("gr").innerHTML = gereedschap();
});
addEventListener("keydown", e => {
  if (e.key === "Enter" && (e.target.id === "code" || (e.target.id === "naam" && !$("code")))) app.querySelector('[data-doe="mee"]').click();
  if (TV() && baas() && st && st.f !== "lobby" && ["ArrowRight", "PageDown"].includes(e.key)) { e.preventDefault(); stuur({ next: st.v }); }
});

// na herladen gewoon verdergaan waar je was
const was = (() => { try { return JSON.parse(ses("sa-rol")); } catch { return null; } })(), oud = haal("sa-spel");
if (was && (!code || code === was.code)) {
  code = was.code;
  if (was.host && oud && oud.code === code) host(was.rol, oud); else if (!was.host && (was.rol === "tv" || naam)) mee(was.rol); else toon();
} else toon();
}
