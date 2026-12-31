// Live tekenbord. De tekenaar stuurt stukjes lijn; een inhoudslijst (l) laat iedereen gaten opsporen en opnieuw opvragen.
const Bord = (() => {
  const cv = document.createElement("canvas"); cv.width = 800; cv.height = 600; cv.id = "bord"; cv.setAttribute("role", "img"); cv.setAttribute("aria-label", "Tekenbord");
  const cx = cv.getContext("2d", { willReadFrequently: true });
  let sleutel = "", str = new Map(), stuur = () => {}, mij = null, tekenaar = null, actief = false;
  let kleur = "#1b1b1b", dik = 10, vul = false, nr = 0, bezig = null, verz = 0, vraagT = 0;
  const wis = () => { cx.fillStyle = "#fff"; cx.fillRect(0, 0, 800, 600); };
  function lijn(s, van) {
    const p = s.p; if (!p.length) return;
    if (s.f) return van === 0 && giet(p[0], p[1], s.c);
    cx.strokeStyle = cx.fillStyle = s.c; cx.lineWidth = s.w; cx.lineCap = cx.lineJoin = "round"; cx.beginPath();
    if (p.length === 2) { cx.arc(p[0], p[1], s.w / 2, 0, 7); cx.fill(); return; }
    const a = Math.max(0, van - 2); cx.moveTo(p[a], p[a + 1]);
    for (let i = a + 2; i < p.length; i += 2) cx.lineTo(p[i], p[i + 1]);
    cx.stroke();
  }
  function giet(x, y, c) {
    x = Math.max(0, Math.min(799, x | 0)); y = Math.max(0, Math.min(599, y | 0));
    const im = cx.getImageData(0, 0, 800, 600), d = im.data, n = parseInt(c.slice(1), 16), R = n >> 16, G = n >> 8 & 255, B = n & 255;
    const s = (y * 800 + x) * 4, r = d[s], g = d[s + 1], b = d[s + 2]; if (Math.abs(r - R) + Math.abs(g - G) + Math.abs(b - B) < 6) return;
    const zelfde = i => Math.abs(d[i * 4] - r) + Math.abs(d[i * 4 + 1] - g) + Math.abs(d[i * 4 + 2] - b) < 130;
    const op = new Uint8Array(480000), st = [y * 800 + x]; op[st[0]] = 1;
    while (st.length) {
      const i = st.pop(), px = i % 800; d[i * 4] = R; d[i * 4 + 1] = G; d[i * 4 + 2] = B;
      for (const j of [px > 0 ? i - 1 : -1, px < 799 ? i + 1 : -1, i - 800, i + 800]) if (j >= 0 && j < 480000 && !op[j] && zelfde(j)) { op[j] = 1; st.push(j); }
    }
    cx.putImageData(im, 0, 0);
  }
  const alles = () => { wis(); [...str.values()].sort((a, b) => a.i - b.i).forEach(s => lijn(s, 0)); };
  function zet(k, wie, ik, fn, mag) {
    mij = ik; stuur = fn; tekenaar = wie; actief = mag && wie === ik;
    cv.style.cursor = actief ? "crosshair" : "default"; cv.style.touchAction = actief ? "none" : "auto";
    if (!actief) bezig = null;
    if (k !== sleutel) { sleutel = k; str = new Map(); nr = 0; bezig = null; wis(); }
  }
  const lijst = () => stuur({ id: mij, t: sleutel, l: [...str.values()].map(s => [s.i, s.p.length]) });
  function flush() {
    if (!bezig || verz >= bezig.p.length) return;
    stuur({ id: mij, t: sleutel, i: bezig.i, c: bezig.c, w: bezig.w, f: bezig.f, o: verz, p: bezig.p.slice(verz) }); verz = bezig.p.length;
  }
  function nieuw(p) { bezig = { i: ++nr, c: kleur, w: dik, f: vul ? 1 : 0, p }; verz = 0; str.set(bezig.i, bezig); lijn(bezig, 0); }
  const punt = e => { const r = cv.getBoundingClientRect(); return [Math.round((e.clientX - r.left) / r.width * 800), Math.round((e.clientY - r.top) / r.height * 600)]; };
  cv.addEventListener("pointerdown", e => {
    if (!actief || bezig) return; e.preventDefault(); try { cv.setPointerCapture(e.pointerId); } catch {}
    nieuw(punt(e)); bezig.pid = e.pointerId; if (vul) klaar();
  });
  cv.addEventListener("pointermove", e => {
    if (!actief || !bezig || e.pointerId !== bezig.pid) return;
    const ev = e.getCoalescedEvents ? e.getCoalescedEvents() : []; 
    for (const q of ev.length ? ev : [e]) {
      const [x, y] = punt(q), p = bezig.p, L = p.length; if (Math.abs(x - p[L - 2]) + Math.abs(y - p[L - 1]) < 3) continue;
      p.push(x, y); lijn(bezig, L);
      if (p.length >= 400) { flush(); const pid = bezig.pid; nieuw([x, y]); bezig.pid = pid; }
    }
  });
  function klaar() { if (!bezig) return; flush(); bezig = null; lijst(); }
  for (const n of ["pointerup", "pointercancel"]) cv.addEventListener(n, e => bezig && e.pointerId === bezig.pid && klaar());
  setInterval(flush, 70);
  setInterval(() => actief && lijst(), 2000);
  const num = v => Number.isFinite(v);
  function ontvang(m) {
    if (m.t !== sleutel || m.id === mij) return;
    if (m.need) {
      if (mij !== tekenaar || !Array.isArray(m.need)) return;
      for (const i of m.need.slice(0, 60)) { const s = str.get(i); if (s) stuur({ id: mij, t: sleutel, i: s.i, c: s.c, w: s.w, f: s.f, o: 0, p: s.p }); }
      return;
    }
    if (m.id !== tekenaar) return;
    if (Array.isArray(m.l)) {
      const er = new Map(m.l); let weg = false;
      for (const i of [...str.keys()]) if (!er.has(i)) { str.delete(i); weg = true; }
      if (weg) alles();
      clearTimeout(vraagT);
      vraagT = setTimeout(() => { const need = m.l.filter(([i, n]) => !str.has(i) || str.get(i).p.length < n).map(x => x[0]); if (need.length && m.t === sleutel) stuur({ id: mij || "tv", t: sleutel, need }); }, 350);
      return;
    }
    if (!num(m.i) || !num(m.o) || !num(m.w) || !/^#[0-9a-f]{6}$/i.test(m.c) || !Array.isArray(m.p) || m.p.length > 900 || !m.p.every(num)) return;
    let s = str.get(m.i); const nw = !s;
    if (nw) { if (m.o) return; s = { i: m.i, c: m.c, w: m.w, f: m.f, p: [] }; }
    const L = s.p.length; if (m.o > L || m.o + m.p.length <= L) return;
    if (nw) str.set(m.i, s);
    s.p.push(...m.p.slice(L - m.o));
    if (Math.max(...str.keys()) === m.i) lijn(s, L); else alles();
  }
  wis();
  return { cv, zet, ontvang, get kleur() { return kleur; }, get dik() { return dik; }, get vul() { return vul; },
    kies(o) { if (o.kleur) kleur = o.kleur; if (o.dik) dik = o.dik; if ("vul" in o) vul = o.vul; },
    terug() { klaar(); const k = [...str.keys()]; if (k.length) { str.delete(Math.max(...k)); alles(); lijst(); } },
    leeg() { bezig = null; str = new Map(); wis(); lijst(); }, _aantal: () => str.size };
})();
