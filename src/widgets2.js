/* ===== Interaktív ábrák – 2. rész (talajcsere, talajjavítás, előterhelés, szerkezet) ===== */
(function () {
const { $, $$, clamp, lerp, fmt, H, pct } = window.U; const SV = window.SV, svg = window.mkSvg, pat = window.SVpat;
const bindR = (ids, fn) => ids.forEach(id => { const r = $('#' + id); if (r) r.addEventListener('input', fn); });
const out = (id, txt) => { const e = $(`[data-for="${id}"]`); if (e && e.textContent !== String(txt)) e.textContent = txt; };   // csak változáskor ír
const rv = (id) => { const r = $('#' + id); window.U.fillRange(r); return +r.value; };
const animate = (dur, fn, done) => { const t0 = performance.now(); const st = (t) => { const u = clamp((t - t0) / dur, 0, 1); fn(u); if (u < 1) requestAnimationFrame(st); else if (done) done(); }; requestAnimationFrame(st); };

/* ---------- 1/C talajcsere: a módszer ábrája (kiemelés, kiszélesítés, rétegenkénti tömörítés, teherterjedés, két ellenőrzés) ---------- */
(function replacementFig() {
  const host = $('#tcsFig'); if (!host) return;
  const arrow = (x, y1, y2, c, w, s, hw = 6) => { SV('line', { x1: x, y1, x2: x, y2: y2 - hw * 1.2, stroke: c, 'stroke-width': w }, s); SV('path', { d: `M${x - hw} ${y2 - hw * 1.6}L${x} ${y2}L${x + hw} ${y2 - hw * 1.6}Z`, fill: c }, s); };
  const dimH = (x1, x2, y, txt, s, up = true) => { SV('line', { x1, y1: y, x2, y2: y, stroke: 'var(--ink)', 'stroke-width': 1.2 }, s); [x1, x2].forEach(x => SV('line', { x1: x, y1: y - 6, x2: x, y2: y + 6, stroke: 'var(--ink)', 'stroke-width': 1.2 }, s)); SV('text', { x: (x1 + x2) / 2, y: up ? y - 6 : y + 17, 'text-anchor': 'middle', text: txt, 'font-size': 13.5 * FS, 'font-weight': 800, class: 'hl' }, s); };
  const dimV = (x, y1, y2, txt, s) => { SV('line', { x1: x, y1, x2: x, y2, stroke: 'var(--ink)', 'stroke-width': 1.2 }, s); [y1, y2].forEach(y => SV('line', { x1: x - 6, y1: y, x2: x + 6, y2: y, stroke: 'var(--ink)', 'stroke-width': 1.2 }, s)); SV('text', { x: x - 9, y: (y1 + y2) / 2 + 5, 'text-anchor': 'end', text: txt, 'font-size': 14 * FS, 'font-weight': 800, class: 'hl' }, s); };
  /* felirat kis kártyán: a mintás talajon is jól olvasható */
  let FS = 1;   // keskeny nézetben nagyobb feliratok
  const lab = (x, y, lines, s, c = 'var(--ink)') => { const g = SV('g', {}, s); lines.forEach((t, i) => SV('text', { x, y: y + i * 17 * FS, text: t, 'font-size': (i ? 13 : 14) * FS, 'font-weight': i ? 600 : 800, style: `fill:${i ? 'var(--ink2)' : c}` }, g)); try { const b = g.getBBox(); const r = SV('rect', { x: b.x - 7, y: b.y - 4, width: b.width + 14, height: b.height + 8, rx: 7, fill: 'var(--card)', opacity: .93, stroke: c, 'stroke-opacity': .35 }); g.insertBefore(r, g.firstChild); } catch (e) { } };
  const MEG = EN ? 'allow' : 'meg';   // a megengedett feszültség indexe
  const draw = () => {
    /* keskeny helyen a feliratok a metszet alá, egy oszlopba kerülnek */
    const nar = (host.clientWidth || 720) < 560; FS = nar ? 1.35 : 1;
    const W = nar ? 460 : 720, ys = nar ? 374 : 404, Hh = nar ? ys + 400 : ys; const s = svg(host, W, Hh); pat(s);
    const y0 = 96, yb = 176, v = 120, yv = yb + v, cx = nar ? 244 : 268, B = 150, th = 35, tg = Math.tan(th * Math.PI / 180), Bv = B + 2 * v * tg;
    const xl = cx - Bv / 2, xr = cx + Bv / 2, bl = cx - B / 2, br = cx + B / 2, sl = 30, xt = 482;
    // talajok
    SV('rect', { x: 0, y: 0, width: W, height: y0, fill: 'var(--card2)' }, s);
    SV('rect', { x: 0, y: y0, width: W, height: yb - y0, fill: 'url(#pClay)' }, s);
    SV('rect', { x: 0, y: yb, width: W, height: ys - yb, fill: 'url(#pSoft)' }, s);
    // munkagödör a terepig, visszatöltve
    SV('path', { d: `M${xl - sl} ${y0}L${xl} ${yb}L${xr} ${yb}L${xr + sl} ${y0}Z`, fill: 'url(#pFill)' }, s);
    SV('path', { d: `M${xl - sl} ${y0}L${xl} ${yb}M${xr} ${yb}L${xr + sl} ${y0}`, fill: 'none', stroke: '#4a3a2c', 'stroke-width': 1.4, 'stroke-dasharray': '6 4' }, s);
    SV('rect', { x: 0, y: y0 - 4, width: W, height: 5, fill: '#7d9a5b' }, s);
    // csereréteg: 30 cm-es rétegekben tömörítve
    SV('rect', { x: xl, y: yb, width: Bv, height: v, fill: 'url(#pGrav)', stroke: '#4a3a2c', 'stroke-width': 1.8 }, s);
    for (let i = 1; i < 4; i++) SV('line', { x1: xl, y1: yb + v * i / 4, x2: xr, y2: yb + v * i / 4, stroke: '#4a3a2c', 'stroke-width': 1, 'stroke-dasharray': '4 4', opacity: .75 }, s);
    // teherterjedés ϑ szögben
    SV('path', { d: `M${bl} ${yb}L${br} ${yb}L${xr} ${yv}L${xl} ${yv}Z`, fill: 'var(--coral)', opacity: .2 }, s);
    [[bl, xl], [br, xr]].forEach(([a, b]) => SV('line', { x1: a, y1: yb, x2: b, y2: yv, stroke: 'var(--coral-ink)', 'stroke-width': 2.2, 'stroke-dasharray': '8 5' }, s));
    const r = 46, sa = Math.sin(th * Math.PI / 180), ca = Math.cos(th * Math.PI / 180);
    SV('line', { x1: bl, y1: yb, x2: bl, y2: yb + r + 8, stroke: 'var(--ink)', 'stroke-width': 1, 'stroke-dasharray': '3 3' }, s);
    SV('path', { d: `M${bl} ${yb + r}A${r} ${r} 0 0 1 ${bl - r * sa} ${yb + r * ca}`, fill: 'none', stroke: 'var(--ink)', 'stroke-width': 1.4 }, s);
    const am = (90 + th / 2) * Math.PI / 180; SV('text', { x: bl + Math.cos(am) * (r + 12) - 4, y: yb + Math.sin(am) * (r + 12) + 6, text: 'ϑ', 'font-size': 15 * FS, 'font-weight': 800, class: 'hl', 'text-anchor': 'middle' }, s);
    // σ1 az alapsíkon, σ2 a csereréteg alján
    SV('rect', { x: bl, y: yb, width: B, height: 22, fill: 'var(--coral)', opacity: .75 }, s);
    for (let i = 0; i < 6; i++) arrow(bl + 12 + i * (B - 24) / 5, yb + 2, yb + 20, '#fff', 1.6, s, 4);
    const h2 = 22 * B / Bv + 4; SV('rect', { x: xl, y: yv, width: Bv, height: h2, fill: 'var(--amber)', opacity: .85 }, s);
    for (let i = 0; i < 9; i++) arrow(xl + 10 + i * (Bv - 20) / 8, yv + 1, yv + h2 - 1, '#fff', 1.3, s, 3);
    // alaptest és teher
    SV('rect', { x: bl, y: yb - 26, width: B, height: 26, fill: '#c3c7ca', stroke: '#4b5458', 'stroke-width': 1.6 }, s);
    SV('rect', { x: cx - 22, y: y0 - 42, width: 44, height: yb - 26 - (y0 - 42), fill: '#c3c7ca', stroke: '#4b5458', 'stroke-width': 1.6 }, s);
    arrow(cx, 6, y0 - 46, 'var(--ink)', 3.2, s, 8); SV('text', { x: cx + 14, y: 28, text: 'P', 'font-size': 17 * FS, 'font-weight': 800, class: 'hl' }, s);
    // talajvíz a csere alatt
    const yw = yv + 60; SV('line', { x1: 0, y1: yw, x2: W, y2: yw, stroke: 'var(--sky)', 'stroke-width': 2, 'stroke-dasharray': '10 6' }, s);
    SV('path', { d: `M24 ${yw - 14}L40 ${yw - 14}L32 ${yw - 3}Z`, fill: 'var(--sky)' }, s); SV('text', { x: 46, y: yw - 5, text: 'talajvíz', 'font-size': 12.5 * FS, 'font-weight': 700, class: 'hl', style: 'fill:var(--sky-ink)' }, s);
    // méretek
    dimH(bl, br, yb + 50, 'B', s); dimH(xl, xr, yv + h2 + 12, 'B + 2·v·tg ϑ', s, false);
    dimV(xl - 16, yb, yv, 'v', s); dimV(xl - sl - 26, y0, yb, 't', s);
    // feliratok: széles nézetben jobbra, vezetővonallal; keskenyben a metszet alatt, egy oszlopban
    const L1 = ['takaróréteg (γ_{0})', 'a gödör visszatöltve'], L2 = ['σ_{1} = P/B ≤ σ_{1,' + MEG + '}', 'a csererétegen'], L3 = ['csereréteg (γ_{1})', 'homokos kavics, zúzottkő', '≤ 30 cm-es rétegek, tömörítve'], L4 = ['σ_{2} ≤ σ_{2,' + MEG + '}', 'az alaprétegen'], L5 = ['gyenge, összenyomható', 'alapréteg (γ_{2})'];
    if (!nar) {
      lab(xt, 126, L1, s);
      SV('line', { x1: br + 4, y1: yb + 11, x2: xt - 6, y2: yb + 11, stroke: 'var(--coral-ink)', 'stroke-width': 1.2 }, s);
      lab(xt, yb + 16, L2, s, 'var(--coral-ink)');
      lab(xt, yb + 72, L3, s);
      SV('line', { x1: xr - 6, y1: yv + h2 / 2, x2: xt - 6, y2: yv + h2 / 2, stroke: 'var(--amber-ink)', 'stroke-width': 1.2 }, s);
      lab(xt, yv + 18, L4, s, 'var(--amber-ink)');
      lab(xt, yw + 26, L5, s);
    } else {
      let y = ys + 30; [[L1], [L2, 'var(--coral-ink)'], [L3], [L4, 'var(--amber-ink)'], [L5]].forEach(([Ls, c]) => { lab(16, y, Ls, s, c); y += Ls.length * 17 * FS + 16; });
    }
  };
  draw(); let lw = innerWidth; addEventListener('resize', () => { if (Math.abs(innerWidth - lw) < 24) return; lw = innerWidth; draw(); });
})();

/* ---------- c) talajcsere ---------- */
(function replacement() {
  const host = $('#tcsSvg'); if (!host) return; let build = 1;
  const draw = () => {
    const P = rv('tcsP'), B = rv('tcsB'), v = rv('tcsV'), th = rv('tcsT'), qa = rv('tcsQ'); const gw = $('#tcsGw').checked;
    out('tcsP', P + ' kN/m'); out('tcsB', fmt(B, 1) + ' m'); out('tcsV', fmt(v, 2) + ' m'); out('tcsT', th + '°'); out('tcsQ', qa + ' kPa');
    const tg = Math.tan(th * Math.PI / 180), Bv = B + 2 * v * tg; const s1 = P / B, s2 = P / Bv + 20 * v; const ok2 = s2 <= qa; const nl = Math.ceil(v / 0.3 - 1e-9);
    const W = 640, Hh = 340, k = 80, cx = 320, yb = 122; const s = svg(host, W, Hh); pat(s);
    SV('rect', { x: 0, y: 0, width: W, height: 44, fill: 'var(--card2)' }, s);
    SV('rect', { x: 0, y: 44, width: W, height: yb - 44, fill: 'url(#pFill)' }, s); SV('rect', { x: 0, y: yb, width: W, height: Hh - yb, fill: 'url(#pClay)' }, s); SV('rect', { x: 0, y: 42, width: W, height: 4, fill: '#7d9a5b' }, s);
    SV('text', { x: 10, y: 64, text: 'takaróréteg (γ_{0})', 'font-size': 12.5, 'font-weight': 700, class: 'hl' }, s); SV('text', { x: 10, y: Hh - 12, text: 'alapréteg – összenyomható (γ_{2})', 'font-size': 12.5, 'font-weight': 700, class: 'hl' }, s);
    const xL = cx - Bv * k / 2, xR = cx + Bv * k / 2, yv = yb + v * k; const pts = `${cx - B * k / 2},${yb} ${cx + B * k / 2},${yb} ${xR},${yv} ${xL},${yv}`;
    const fillH = v * k * build; SV('clipPath', { id: 'tcsClip' }, s); const cp = s.lastChild; SV('rect', { x: 0, y: yv - fillH, width: W, height: fillH }, cp);
    SV('rect', { x: xL - 8, y: yb, width: (xR - xL) + 16, height: v * k, fill: '#3a2e25', opacity: .3 }, s);
    const gfill = SV('g', { 'clip-path': 'url(#tcsClip)' }, s); SV('rect', { x: xL - 8, y: yb, width: xR - xL + 16, height: v * k, fill: 'url(#pGrav)' }, gfill);
    for (let i = 1; i < nl; i++) { const y = yv - i * 0.3 * k; SV('line', { x1: xL - 8, x2: xR + 8, y1: y, y2: y, stroke: '#5b4c3c', 'stroke-dasharray': '6 4', 'stroke-width': 1.2 }, gfill); }
    SV('polygon', { points: pts, fill: 'none', stroke: '#e5ae47', 'stroke-width': 2.5, 'stroke-dasharray': '7 5' }, s);
    SV('line', { x1: xL - 8, x2: xR + 8, y1: yv, y2: yv, stroke: '#2a6b56', 'stroke-width': 3 }, s);
    if (gw) { const yw = yb + v * k * 0.55; SV('line', { x1: 0, x2: W, y1: yw, y2: yw, stroke: '#2b78ad', 'stroke-width': 2.5 }, s); SV('path', { d: `M${W - 96},${yw - 12} l8,10 l8,-10 z`, fill: '#2b78ad' }, s); SV('text', { x: W - 74, y: yw - 5, text: 'talajvíz', 'font-size': 12, 'font-weight': 700, class: 'hl', style: 'fill:var(--sky-ink)' }, s); }
    // alaptest + teher
    SV('rect', { x: cx - B * k / 2, y: yb - 26, width: B * k, height: 26, fill: '#c3c7ca', stroke: '#4b5458' }, s); SV('rect', { x: cx - 12, y: 30, width: 24, height: yb - 56, fill: '#c3c7ca', stroke: '#4b5458' }, s);
    SV('line', { x1: cx, x2: cx, y1: 2, y2: 22, stroke: '#d4553a', 'stroke-width': 3 }, s); SV('path', { d: `M${cx - 7},18 L${cx},30 L${cx + 7},18 Z`, fill: '#d4553a' }, s); SV('text', { x: cx + 14, y: 20, text: `P = ${P} kN/m`, 'font-size': 13, 'font-weight': 800, fill: 'var(--coral-ink)' }, s);
    // feszültségek: az alapsíkon és a csereréteg alján
    SV('rect', { x: cx - B * k / 2, y: yb + 1, width: B * k, height: Math.min(14, v * k * .4), fill: '#d4553a', opacity: .6 }, s);
    SV('rect', { x: xL, y: yv + 2, width: xR - xL, height: 8, fill: ok2 ? '#39c2a5' : '#d4553a', opacity: .85 }, s);
    SV('text', { x: cx + B * k / 2 + 10, y: yb - 8, text: `σ_{1} = ${Math.round(s1)} kPa`, 'font-size': 13, 'font-weight': 800, class: 'hl', style: 'fill:var(--coral-ink)' }, s);
    SV('text', { x: cx, y: yv + 28, 'text-anchor': 'middle', text: `σ_{2} = ${Math.round(s2)} kPa`, 'font-size': 13.5, 'font-weight': 800, class: 'hl', style: `fill:${ok2 ? 'var(--ok)' : 'var(--bad)'}` }, s);
    // méretvonalak
    const yd = yv + 48; SV('line', { x1: xL, x2: xR, y1: yd, y2: yd, stroke: 'var(--ink)', 'stroke-width': 1.5 }, s); [xL, xR].forEach(x => SV('line', { x1: x, x2: x, y1: yd - 6, y2: yd + 6, stroke: 'var(--ink)', 'stroke-width': 1.5 }, s));
    SV('text', { x: cx, y: yd + 17, 'text-anchor': 'middle', text: `B + 2·v·tgϑ = ${fmt(Bv, 2)} m`, 'font-size': 12.5, 'font-weight': 800, class: 'hl' }, s);
    const xv = xL - 20; SV('line', { x1: xv, x2: xv, y1: yb, y2: yv, stroke: 'var(--ink)', 'stroke-width': 1.5 }, s); [yb, yv].forEach(y => SV('line', { x1: xv - 5, x2: xv + 5, y1: y, y2: y, stroke: 'var(--ink)', 'stroke-width': 1.5 }, s));
    SV('text', { x: xv - 8, y: (yb + yv) / 2 + 4, 'text-anchor': 'end', text: `v = ${fmt(v, 2)} m`, 'font-size': 12.5, 'font-weight': 700, class: 'hl' }, s);
    SV('text', { x: xR + 14, y: yv + 4, text: 'geotextília', 'font-size': 11.5, 'font-weight': 700, class: 'hl', style: 'fill:var(--teal-ink)' }, s);
    $('#tcsOut').innerHTML = `<div class="r"><span>σ<sub>1</sub> az alapsíkon (P/B)</span><b>${Math.round(s1)} kPa</b></div><div class="r"><span>σ<sub>2</sub> a csereréteg alján</span><b style="color:${ok2 ? 'var(--ok)' : 'var(--bad)'}">${Math.round(s2)} kPa</b></div><div class="r"><span>kiszélesítés oldalanként (v·tgϑ)</span><b>${fmt(v * tg, 2)} m</b></div><div class="r"><span>tömörítendő rétegek (≤ 30 cm)</span><b>${nl} db</b></div>`;
    const msgs = []; if (!ok2) msgs.push('✗ Az alapréteg terhelése nagyobb a megengedettnél – vastagabb csereréteg vagy szélesebb alap kell.'); else msgs.push('✓ A csereréteg alatti alapréteg terhelése megfelel.');
    if (gw) msgs.push('⚠ A talajvíz a cserezónában van – talajvíz alatt a cseretalaj nem tömöríthető! (víztelenítés vagy más módszer)');
    if (v < 0.5) msgs.push('A szokásos csereréteg-vastagság 50–80 cm.'); if (v > 0.8) msgs.push('Vastag csereréteg: nagy földmunka és elszállítás – költséges.');
    const mEl = $('#tcsMsg'); mEl.innerHTML = msgs.join('<br>'); const bad = !ok2 || gw; mEl.style.setProperty('--c', bad ? 'var(--coral)' : 'var(--ok)'); mEl.style.setProperty('--cs', bad ? 'var(--coral-soft)' : 'var(--ok-soft)');
  };
  bindR(['tcsP', 'tcsB', 'tcsV', 'tcsT', 'tcsQ'], draw); $('#tcsGw').addEventListener('change', draw);
  $('#tcsPlay').addEventListener('click', () => animate(3200, u => { build = Math.floor(u * 12) / 12; draw(); }, () => { build = 1; draw(); }));
  draw();
})();

/* ---------- vibroflotáció lépései ---------- */
(function vibro() {
  const host = $('#vibSvg'); if (!host) return; let step = 0, t = 0, shown = -1; const txt = ['A darura függesztett mélyvibrátor <span class="nw">(Ø 25–40 cm)</span> <b>önsúlyával és rezgéssel</b> hatol le; a lefelé haladást <b>vízbesajtolás (öblítés)</b> segíti.', 'A tervezett mélységben a rezgés a laza szemcséket <b>tömörebb elrendeződésbe</b> rázza – a lyuk körül tömörödött zóna alakul ki.', 'A vibrátort <b>fokozatosan felhúzzák</b>, közben a lyukba kavicsot, murvát, bányameddőt vagy homokot juttatnak, és a felfelé haladó vibrátorral tömörítik.', 'Kész a tömörített oszlop és környezete. A felszínen a <b>térfogatcsökkenés</b> miatt tölcsér képződik, ezt feltöltik. A pontokat raszterben ismétlik.'];
  const draw = () => {
    const W = 440, Hh = 300, gy = 70, cx = 262; const s = svg(host, W, Hh); pat(s);
    SV('rect', { x: 0, y: 0, width: W, height: gy, fill: 'var(--card2)' }, s); SV('rect', { x: 0, y: gy, width: W, height: Hh - gy, fill: 'url(#pSand)' }, s);
    const depth = step === 0 ? 40 + 170 * clamp(t, 0, 1) : step === 1 ? 210 : step === 2 ? 210 - 170 * clamp(t, 0, 1) : 40;
    if (step >= 1) { const r = step === 1 ? 30 + 30 * t : 60; const top = step >= 2 ? gy + (step === 3 ? 0 : 210 - 170 * t - 20) : gy + 170; SV('ellipse', { cx, cy: (top + gy + 230) / 2, rx: r + 10, ry: (gy + 230 - top) / 2 + 10, fill: '#a3874f', opacity: .5 }, s); }
    if (step >= 2) { const top = step === 3 ? gy : gy + depth; SV('rect', { x: cx - 16, y: top, width: 32, height: gy + 230 - top, fill: 'url(#pGrav)', stroke: '#6d5c47' }, s); }
    if (step >= 1) SV('text', { x: cx - 74, y: gy + 150, 'text-anchor': 'end', text: 'tömörödött zóna', 'font-size': 12.5, 'font-weight': 700, class: 'hl' }, s);
    SV('text', { x: 14, y: Hh - 12, text: 'laza homok', 'font-size': 12.5, 'font-weight': 700, class: 'hl' }, s);
    if (step === 3) { SV('path', { d: `M${cx - 70},${gy} Q${cx},${gy + 26} ${cx + 70},${gy}`, fill: '#cdb27a', stroke: '#8a6f40' }, s); SV('text', { x: cx, y: gy - 12, 'text-anchor': 'middle', text: 'tölcsér → feltöltik', 'font-size': 12.5, 'font-weight': 700, fill: 'var(--ink2)' }, s); }
    if (step < 3) {
      const y0 = gy + depth; SV('line', { x1: cx, x2: cx, y1: 0, y2: y0 - 60, stroke: '#4b5458', 'stroke-width': 3 }, s); SV('rect', { x: cx - 5, y: y0 - 70, width: 10, height: 12, rx: 2, fill: '#4b5458' }, s);
      const jit = Math.sin(performance.now() / 30) * 1.5; SV('rect', { x: cx - 12 + jit, y: y0 - 60, width: 24, height: 60, rx: 4, fill: '#e5ae47', stroke: '#8a5c05' }, s); SV('path', { d: `M${cx - 12 + jit},${y0} L${cx + jit},${y0 + 14} L${cx + 12 + jit},${y0} Z`, fill: '#8a5c05' }, s);
      if (step === 0) for (let i = 0; i < 6; i++) { const yy = y0 - 10 - ((performance.now() / 8 + i * 40) % 150); if (yy > gy) SV('circle', { cx: cx + (i % 2 ? 20 : -20) + Math.sin(yy / 10) * 4, cy: yy, r: 3, fill: '#7fc6e8', opacity: .9 }, s); }
      if (step === 1) for (let i = 1; i <= 3; i++) SV('circle', { cx, cy: y0, r: 12 + i * 14 + ((performance.now() / 20) % 14), fill: 'none', stroke: '#fff', opacity: .5 / i }, s);
      if (step === 2) for (let i = 0; i < 8; i++) { const yy = gy + ((performance.now() / 6 + i * 24) % (depth)); SV('circle', { cx: cx + (i % 2 ? 18 : -18), cy: yy, r: 3.5, fill: '#8f7c66' }, s); }
    }
    SV('text', { x: 14, y: 26, text: ['1. Lehatolás öblítéssel', '2. Tömörítés a talpon', '3. Felhúzás + anyagadagolás', '4. Kész tömörített zóna'][step], 'font-size': 15, 'font-weight': 800, fill: 'var(--ink)' }, s);
    if (shown !== step) { shown = step; $('#vibTxt').innerHTML = txt[step]; }   // csak változáskor ír a DOM-ba
  };
  let raf = null; const loop = () => { t = Math.min(1, t + 0.008); draw(); raf = requestAnimationFrame(loop); };
  const go = (k) => { step = k; t = 0; $$('#vibSteps button').forEach((b, i) => b.classList.toggle('on', i === k)); };
  $('#vibSteps').addEventListener('click', e => { const b = e.target.closest('button'); if (b) go(+b.dataset.v); });
  const io = new IntersectionObserver(es => es.forEach(en => { if (en.isIntersecting) { if (!raf) loop(); } else { cancelAnimationFrame(raf); raf = null; } })); io.observe(host);
  go(0);
  // finomszem-tartalom
  const fr = $('#vibFines'); const upd = () => { const f = rv('vibFines'); out('vibFines', pct(f)); const m = $('#vibFinesMsg'); const ptr = $('#vibPtr'); ptr.style.left = clamp(f / 40 * 100, 0, 100) + '%';
    m.innerHTML = f < 10 ? '<span class="status">jól tömöríthető – vibroflotáció ✓</span>' : f <= 15 ? '<span class="status w">határeset – próbatömörítés, raszter sűrítése</span>' : '<span class="status b">túl sok finom szem: a rezgés „elnyelődik” → kavicscölöp</span>'; };
  fr.addEventListener('input', upd); upd();
})();

/* ---------- dinamikus tömörítés ---------- */
(function dyn() {
  const host = $('#dynSvg'); if (!host) return; let drops = 0, anim = null; let soilN = 0.5;
  const draw = (fall = 0, ring = 0) => {
    const Wt = rv('dynW'), Hm = rv('dynH'); out('dynW', Wt + ' t'); out('dynH', Hm + ' m'); const d = soilN * Math.sqrt(Wt * Hm); const E = Wt * 9.81 * Hm / 1000;
    const W = 600, Hh = 380, gy = 206, k = 13; const s = svg(host, W, Hh); pat(s);
    SV('rect', { x: 0, y: 0, width: W, height: gy, fill: 'var(--card2)' }, s); SV('rect', { x: 0, y: gy, width: W, height: Hh - gy, fill: soilN < 0.45 ? 'url(#pSoft)' : 'url(#pFill)' }, s); SV('rect', { x: 0, y: gy - 3, width: W, height: 4, fill: '#8a8f6a' }, s);
    const cx = 330; const crater = Math.min(40, drops * 5);
    SV('path', { d: `M${cx - 50},${gy - 2} Q${cx},${gy + crater * 1.6} ${cx + 50},${gy - 2} Z`, fill: '#4a3d32' }, s);
    // tömörödött zóna
    const dz = Math.min(d, 12) * k; const zop = Math.min(.55, drops * .08);
    if (drops) SV('path', { d: `M${cx - 40},${gy} C${cx - 110},${gy + dz * .5} ${cx - 50},${gy + dz} ${cx},${gy + dz} C${cx + 50},${gy + dz} ${cx + 110},${gy + dz * .5} ${cx + 40},${gy} Z`, fill: '#e5ae47', opacity: zop, stroke: '#c2830c', 'stroke-dasharray': '5 4' }, s);
    // mélységskála a jobb szélen, az 5–7 m-es sávval
    SV('rect', { x: W - 52, y: gy, width: 52, height: Hh - gy, fill: 'var(--card)', opacity: .86 }, s);
    SV('rect', { x: W - 52, y: gy + 5 * k, width: 52, height: 2 * k, fill: 'var(--coral)', opacity: .32 }, s);
    for (let m = 0; m <= 12; m += 2) { SV('line', { x1: W - 52, x2: W - 44, y1: gy + m * k, y2: gy + m * k, stroke: 'var(--ink2)' }, s); if (m) SV('text', { x: W - 8, y: gy + m * k + 4, 'text-anchor': 'end', text: m + ' m', 'font-size': 11, 'font-weight': 600, fill: 'var(--ink2)' }, s); }
    SV('text', { x: W - 58, y: gy + 6 * k + 4, 'text-anchor': 'end', text: 'max. 6–8 m', 'font-size': 11.5, 'font-weight': 700, class: 'hl', style: 'fill:var(--coral-ink)' }, s);
    const yd = gy + Math.min(d, 12.6) * k; SV('line', { x1: cx - 120, x2: W - 52, y1: yd, y2: yd, stroke: 'var(--ink)', 'stroke-width': 1.5, 'stroke-dasharray': '4 4' }, s);
    SV('text', { x: cx - 124, y: Math.min(yd + 4, Hh - 10), 'text-anchor': 'end', text: `hatásmélység ≈ ${fmt(d, 1)} m`, 'font-size': 12.5, 'font-weight': 800, class: 'hl' }, s);
    // lánctalpas daru rácsos gémmel
    const bx = 34; SV('rect', { x: bx, y: gy - 16, width: 150, height: 14, rx: 7, fill: '#2f3337' }, s); for (let i = 0; i < 6; i++) SV('circle', { cx: bx + 12 + i * 25.2, cy: gy - 9, r: 5, fill: '#6b7176' }, s);
    SV('rect', { x: bx + 16, y: gy - 50, width: 112, height: 34, rx: 4, fill: '#e5ae47', stroke: '#8a5c05', 'stroke-width': 1.5 }, s); SV('rect', { x: bx + 4, y: gy - 44, width: 26, height: 28, rx: 3, fill: '#c9912c', stroke: '#8a5c05' }, s);
    SV('rect', { x: bx + 98, y: gy - 76, width: 36, height: 28, rx: 3, fill: '#e5ae47', stroke: '#8a5c05', 'stroke-width': 1.5 }, s); SV('rect', { x: bx + 104, y: gy - 70, width: 24, height: 14, fill: '#9fc3d6', stroke: '#5b524a' }, s);
    const px = bx + 122, py = gy - 46, tipX = cx + 2, tipY = 10; const dxb = tipX - px, dyb = tipY - py, L = Math.hypot(dxb, dyb), nx = -dyb / L * 6, ny = dxb / L * 6;
    SV('line', { x1: px + nx, y1: py + ny, x2: tipX, y2: tipY, stroke: '#c2830c', 'stroke-width': 2.2 }, s); SV('line', { x1: px - nx, y1: py - ny, x2: tipX, y2: tipY, stroke: '#c2830c', 'stroke-width': 2.2 }, s);
    for (let i = 0; i < 9; i++) { const a = i / 10, b2 = (i + 1) / 10, sg = i % 2 ? 1 : -1, w1 = 1 - a, w2 = 1 - b2; SV('line', { x1: px + dxb * a + nx * sg * w1, y1: py + dyb * a + ny * sg * w1, x2: px + dxb * b2 - nx * sg * w2, y2: py + dyb * b2 - ny * sg * w2, stroke: '#c2830c', 'stroke-width': 1.2 }, s); }
    SV('line', { x1: bx + 30, y1: gy - 44, x2: tipX, y2: tipY, stroke: '#4b5458', 'stroke-width': 1 }, s);
    // ejtősúly
    const hTop = gy - 22 - Hm * 3.9; const wy = lerp(hTop, gy - 4 + crater * .8, fall * fall);
    SV('line', { x1: tipX, y1: tipY, x2: cx, y2: fall > 0 ? Math.max(tipY, hTop - 20) : wy - 20, stroke: '#4b5458', 'stroke-width': 1.5 }, s);
    const ws = 18 + Wt * 0.35; SV('rect', { x: cx - ws, y: wy - 20, width: ws * 2, height: 20, rx: 3, fill: '#4b5458', stroke: '#222' }, s); SV('text', { x: cx, y: wy - 6, 'text-anchor': 'middle', text: Wt + ' t', 'font-size': 11.5, 'font-weight': 800, fill: '#fff' }, s);
    const hx = cx + ws + 16; SV('line', { x1: hx, x2: hx, y1: hTop, y2: gy - 3, stroke: 'var(--ink2)', 'stroke-width': 1.3 }, s); [hTop, gy - 3].forEach(y => SV('line', { x1: hx - 5, x2: hx + 5, y1: y, y2: y, stroke: 'var(--ink2)', 'stroke-width': 1.3 }, s));
    SV('text', { x: hx + 8, y: (hTop + gy) / 2 + 4, text: `H = ${Hm} m`, 'font-size': 12.5, 'font-weight': 700, fill: 'var(--ink2)' }, s);
    if (ring > 0) for (let i = 0; i < 3; i++) SV('ellipse', { cx, cy: gy + 4, rx: 20 + (ring + i * .2) * 160, ry: 6 + (ring + i * .2) * 60, fill: 'none', stroke: '#fff', 'stroke-width': 2, opacity: (1 - ring) * (1 - i * .3) }, s);
    SV('text', { x: 12, y: gy + 20, text: soilN < 0.45 ? 'telített finomszemcsés talaj' : soilN > 0.52 ? 'laza homok' : 'laza, vegyes feltöltés', 'font-size': 12.5, 'font-weight': 700, class: 'hl' }, s);
    $('#dynOut').innerHTML = `<div class="r"><span>ejtésenkénti energia W·g·H</span><b>${fmt(E, 1)} MJ</b></div><div class="r"><span>becsült hatásmélység n·√(W·H)</span><b>${fmt(d, 1)} m</b></div><div class="r"><span>ejtések ezen a ponton</span><b>${drops}</b></div><div class="r"><span>gödör (szemléltetés)</span><b>${fmt(crater / 40 * 1.5, 1)} m</b></div>${d > 7 ? '<div class="r" style="grid-column:1/-1"><span class="status w">⚠ A képlet nagy energiánál túlbecsül; a gyakorlatban max. 5⁠–⁠7 m.</span></div>' : ''}`;
  };
  window.U.seg('dynSoil', v => { soilN = +v; draw(); });
  bindR(['dynW', 'dynH'], () => draw());
  $('#dynDrop').addEventListener('click', () => { if (anim) return; anim = 1; animate(900, u => draw(u, 0), () => { drops = Math.min(8, drops + 1); animate(900, u => draw(0, u), () => { anim = null; draw(); }); }); });
  $('#dynReset').addEventListener('click', () => { drops = 0; draw(); });
  draw();
})();

/* ---------- kőtömzs ---------- */
/* (a kőtömzs régi lépésábrája helyett: proc.js – ktFig) */

/* ---------- injektálás: öt módszer egy metszeten ---------- */
(function injMethods() {
  const host = $('#injSvg'); if (!host) return;
  const M = [
    { n: 'Itatásos injektálás', e: 'Kis nyomással, a talaj szerkezetének megbontása nélkül töltjük ki a szemcsék közötti hézagokat. A hézagtérfogat közben nem változik meg, csak a hézagok kerülnek kitöltésre. Az injektálás csőfelhúzás közben, alulról felfelé, szakaszonként halad; a besajtolt mennyiséget és a nyomást folyamatosan mérik. Laza, nagy hézagú feltöltésben fordítva, felülről lefelé injektálnak: ott a már kiinjektált felső zóna zárja le a felszín felé az utat, így mélyebben a habarcs nem tör fel (lásd a kedvezőtlen altalaj tananyagát).',
      soil: 'szemcsés talajok és durva iszapok', mat: 'kis viszkozitású anyag: cementtej, mikrocement, vízüveg alapú vagy műgyanta oldat', pr: 'kicsi – a talaj nem reped meg',
      use: ['meglévő alapok utólagos megerősítése', 'tömítő függöny munkagödör vagy gát alatt', 'laza homok szilárdítása alagút- és munkagödör-építés előtt'],
      lab: 'a szemcsék helyben maradnak, csak a hézagok telnek ki' },
    { n: 'Talajtömörítő injektálás', e: 'Nagyobb nyomáson, szakaszosan kisebb üregeket képeznek, és ezeket a besajtolt, sűrű injektálóanyag tölti ki. Az anyag nem hatol be a pórusokba: kiszorítja és tömöríti a környező lazább talajt. Az egymás fölött kialakuló gömbökből teherviselő oszlopok jönnek létre.',
      soil: 'laza szemcsés talajok, iszapok és agyagok is', mat: 'sűrű, kis roskadású cementhabarcs', pr: 'nagyobb, szakaszonként alulról felfelé',
      use: ['laza talaj tömörítése meglévő épületek alatt', 'teherviselő oszlopok kialakítása', 'megsüllyedt kisebb építmények, padozatok visszaemelése'],
      lab: 'a habarcsgömbök kiszorítják és tömörítik a talajt' },
    { n: 'Kőzet hézagkitöltő injektálás', e: 'Olyan, mint az itatásos injektálás, csak a kőzettestek repedéshálózatát injektáljuk. Az anyag a fúrásból kiindulva a repedések mentén terjed, és kitölti azokat.',
      soil: 'repedezett, mállott kőzet', mat: 'cementtej, cementhabarcs, szükség esetén műgyanta', pr: 'a repedések nyitottságához igazítva',
      use: ['sziklarézsűk stabilizálása', 'alagutak főtéjének és homlokfalának stabilizálása', 'alapok alatti lazább kőzetek stabilizálása', 'kőzetösszletek vízzáróságának javítása'],
      lab: 'csak a kőzet repedéshálózata telik ki' },
    { n: 'Repesztő/kompenzáló injektálás', e: 'A talajok és kőzetek „kierőszakolt” repedésein keresztül, nagy nyomáson kis viszkozitású, gyorsan kötő injektálóanyagot sajtolnak be. A megnyíló repedésekben injektálóanyag-lemezek keletkeznek, és a talaj a felette lévő építménnyel együtt megemelkedik. A besajtolás szelepes csöveken keresztül többször megismételhető, így a mozgás pontosan adagolható.',
      soil: 'talajok és kőzetek, finom szemcsés talaj is', mat: 'kis viszkozitású, gyorsan kötő injektálóanyag', pr: 'nagy – a talaj megreped',
      use: ['leggyakrabban alagútépítés során', 'süllyedéskompenzálás', 'építmények visszaemelése'],
      lab: 'a repedésekben keletkező lemezek megemelik az épületet' },
    { n: 'Üregkitöltő injektálás', e: 'Kisebb-nagyobb üregek kitöltésére használják, gravitációsan vagy kisebb nyomással. Az üreg alulról felfelé telik meg; a nehezen elérhető részeket duzzadó habbal zárják le.',
      soil: 'természetes és mesterséges üregek', mat: 'döntően javított cementhabarcs, kiegészítve duzzadó poliuretán habokkal', pr: 'gravitációs vagy kicsi',
      use: ['kőzetek természetes üregeinek feltöltése', 'padozatok alatti üregek kiinjektálása', 'felhagyott pincék, bányajáratok, aknák, közművezetékek kitöltése'],
      lab: 'az üreg alulról felfelé telik meg' }];
  const KK = ['1. módszer', '2. módszer', '3. módszer', '4. módszer', '5. módszer'];
  const W = 560, Hh = 320, GY = 64, GROUT = '#e6eff3', GRS = '#7fa2b5';
  let k = 0, u = 1, raf = 0, D = null;
  const r = $('#injT');
  const surface = (s) => { SV('rect', { x: 0, y: 0, width: W, height: GY, fill: '#e8efe9' }, s); };
  const pump = (s, x) => { SV('rect', { x: x - 58, y: GY - 30, width: 48, height: 30, rx: 4, fill: '#d9a441', stroke: '#5b524a', 'stroke-width': 1.5 }, s); SV('circle', { cx: x - 48, cy: GY - 2, r: 5, fill: '#3b3b3b' }, s); SV('circle', { cx: x - 20, cy: GY - 2, r: 5, fill: '#3b3b3b' }, s); SV('path', { d: `M${x - 10},${GY - 16} Q${x},${GY - 26} ${x},${GY - 4}`, fill: 'none', stroke: '#3b3b3b', 'stroke-width': 3 }, s); };
  function build() {
    const s = svg(host, W, Hh); pat(s); D = { s }; surface(s);
    if (k === 0) {
      SV('rect', { x: 0, y: GY, width: W, height: Hh - GY, fill: '#3e3027' }, s);
      D.g = [290, 240, 190, 140].map(y => SV('ellipse', { cx: 300, cy: y, rx: 0, ry: 0, fill: GROUT, stroke: GRS, 'stroke-width': 1.5 }, s));
      let seed = 11; const rnd = () => (seed = seed * 16807 % 2147483647) / 2147483647; const gr = SV('g', {}, s);
      for (let y = GY + 7; y < Hh + 8; y += 12.5) for (let x = ((y / 12.5) % 2) * 7; x < W + 8; x += 15) SV('circle', { cx: x + (rnd() - .5) * 3, cy: y + (rnd() - .5) * 2, r: 4.3 + rnd() * .9, fill: ['#c9a96b', '#b8955a', '#d6b97f'][Math.floor(rnd() * 3)], stroke: '#8a6d3e', 'stroke-width': .8 }, gr);
      pump(s, 300); D.p = SV('line', { x1: 300, x2: 300, y1: GY - 4, y2: 290, stroke: '#4a4f54', 'stroke-width': 5 }, s);
    }
    if (k === 1) {
      SV('rect', { x: 0, y: GY, width: W, height: Hh - GY, fill: 'url(#pSoft)' }, s);
      D.h = [], D.b = [];
      [292, 246, 200, 154].forEach(y => { D.h.push(SV('circle', { cx: 300, cy: y, r: 0, fill: 'rgba(40,28,18,.32)' }, s)); });
      [292, 246, 200, 154].forEach(y => { D.b.push(SV('circle', { cx: 300, cy: y, r: 0, fill: GROUT, stroke: GRS, 'stroke-width': 2 }, s)); });
      D.ar = SV('g', { stroke: '#fff', 'stroke-width': 2, 'stroke-linecap': 'round' }, s);
      pump(s, 300); D.p = SV('line', { x1: 300, x2: 300, y1: GY - 4, y2: 292, stroke: '#4a4f54', 'stroke-width': 5 }, s);
    }
    if (k === 2) {
      SV('rect', { x: 0, y: GY, width: W, height: 26, fill: 'url(#pFill)' }, s);
      SV('rect', { x: 0, y: GY + 26, width: W, height: Hh - GY - 26, fill: '#8d9196' }, s);
      const F = ['M300,120 L250,132 L196,124 L130,140 L60,128', 'M300,120 L352,110 L420,124 L500,112', 'M300,170 L240,186 L170,176 L96,196', 'M300,170 L368,184 L440,172 L530,190', 'M300,224 L246,214 L180,232 L110,224', 'M300,224 L360,236 L436,222 L520,240', 'M300,276 L232,268 L150,284', 'M300,276 L374,288 L470,276', 'M250,132 L232,170 L240,186', 'M420,124 L432,160 L440,172', 'M180,232 L170,270 L150,284', 'M368,184 L380,215 L360,236'];
      D.f = F.map((d, i) => { SV('path', { d, fill: 'none', stroke: '#3a3d40', 'stroke-width': 5, 'stroke-linejoin': 'round' }, s); return { el: SV('path', { d, fill: 'none', stroke: GROUT, 'stroke-width': 3.2, 'stroke-linejoin': 'round' }, s), del: i < 8 ? (i % 2 ? .04 : 0) + Math.floor(i / 2) * .08 : .45 + (i - 8) * .06 }; });
      D.f.forEach(f => { f.L = f.el.getTotalLength ? f.el.getTotalLength() : 200; f.el.setAttribute('stroke-dasharray', f.L); f.el.setAttribute('stroke-dashoffset', f.L); });
      pump(s, 300); D.p = SV('line', { x1: 300, x2: 300, y1: GY - 4, y2: 290, stroke: '#4a4f54', 'stroke-width': 5 }, s);
    }
    if (k === 3) {
      const G = 150, PY = 238; D.G = G; D.PY = PY;
      SV('rect', { x: 0, y: GY, width: W, height: G - GY, fill: '#e8efe9' }, s);
      SV('rect', { x: 0, y: G, width: W, height: Hh - G, fill: 'url(#pClay)' }, s);
      SV('rect', { x: 40, y: G, width: 70, height: PY - G + 8, fill: '#d9d4c7', stroke: '#5b524a', 'stroke-width': 1.5 }, s);
      SV('circle', { cx: 440, cy: 290, r: 22, fill: '#2f3337', stroke: '#1d2023', 'stroke-width': 2 }, s);
      SV('text', { x: 440, y: 294, text: 'alagút', 'font-size': 11, class: 'injl2', fill: '#fff', 'text-anchor': 'middle', 'font-weight': 700 }, s);
      SV('line', { x1: 110, x2: 540, y1: PY, y2: PY, stroke: '#4a4f54', 'stroke-width': 5 }, s);
      D.l = []; for (let i = 0; i < 9; i++) { const x = 150 + i * 44; SV('rect', { x: x - 3, y: PY - 5, width: 6, height: 10, fill: '#c76e3d' }, s); D.l.push(SV('path', { d: '', fill: GROUT, stroke: GRS, 'stroke-width': 1.2 }, s)); D.l[i].x = x; }
      D.bd = SV('g', {}, s); const b = D.bd;
      SV('rect', { x: 290, y: G - 104, width: 210, height: 104, fill: '#f5efe2', stroke: '#5b524a', 'stroke-width': 2 }, b);
      SV('path', { d: `M282,${G - 104} L395,${G - 134} L508,${G - 104} Z`, fill: '#b8553d', stroke: '#5b524a', 'stroke-width': 2 }, b);
      for (let r2 = 0; r2 < 2; r2++) for (let i = 0; i < 5; i++) SV('rect', { x: 304 + i * 40, y: G - 90 + r2 * 44, width: 22, height: 24, fill: '#9fc3d6', stroke: '#5b524a', 'stroke-width': 1.2 }, b);
      SV('rect', { x: 284, y: G, width: 222, height: 14, fill: '#bfc3c6', stroke: '#5b524a' }, b);
      D.ref = SV('line', { x1: 270, x2: 520, y1: G + 14, y2: G + 14, stroke: '#17201e', 'stroke-width': 1.2, 'stroke-dasharray': '5 4' }, s);
      D.st = SV('text', { x: 548, y: G + 36, class: 'injl', 'font-size': 13, 'font-weight': 800, fill: '#c0392b', 'text-anchor': 'end', stroke: '#fff', 'stroke-width': 3, 'paint-order': 'stroke' }, s);
      SV('rect', { x: 52, y: G - 30, width: 46, height: 30, rx: 4, fill: '#d9a441', stroke: '#5b524a', 'stroke-width': 1.5 }, s);
    }
    if (k === 4) {
      SV('rect', { x: 0, y: GY, width: W, height: Hh - GY, fill: 'url(#pFill)' }, s);
      SV('rect', { x: 120, y: GY, width: 340, height: 14, fill: '#bfc3c6', stroke: '#5b524a' }, s);
      const cav = 'M160,150 C150,110 220,96 300,104 C380,100 450,112 446,160 C452,214 420,252 330,250 C250,256 168,246 160,206 Z';
      const cp = SV('clipPath', { id: 'injCav' }, s.querySelector('defs') || SV('defs', {}, s)); SV('path', { d: cav }, cp);
      SV('path', { d: cav, fill: '#2a2420', stroke: '#1b1714', 'stroke-width': 2 }, s);
      D.m = SV('rect', { x: 140, y: 260, width: 320, height: 0, fill: GROUT, 'clip-path': 'url(#injCav)' }, s);
      D.pu = SV('rect', { x: 140, y: 100, width: 320, height: 0, fill: '#f2d27a', 'clip-path': 'url(#injCav)' }, s);
      SV('path', { d: cav, fill: 'none', stroke: '#1b1714', 'stroke-width': 2 }, s);
      SV('text', { x: 548, y: 300, text: 'felhagyott pince, bányajárat', class: 'injl', 'font-size': 12, 'font-weight': 700, fill: '#fff', stroke: '#3b2f28', 'stroke-width': 3, 'paint-order': 'stroke', 'text-anchor': 'end' }, s);
      pump(s, 300); SV('line', { x1: 300, x2: 300, y1: GY - 4, y2: 112, stroke: '#4a4f54', 'stroke-width': 5 }, s);
    }
    const cap = $('#injCap'); if (cap) cap.textContent = M[k].lab;
    D.tt = SV('text', { x: W - 12, y: 22, class: 'injl', 'font-size': 12.5, 'font-weight': 700, fill: '#45307f', 'text-anchor': 'end' }, s);
  }
  const ease = x => x * x * (3 - 2 * x);
  function frame() {
    if (!D) return; const c = (a, b) => clamp((u - a) / (b - a), 0, 1);
    if (k === 0) { D.g.forEach((e, i) => { const f = ease(c(i / 4, (i + 1) / 4)); e.setAttribute('rx', 74 * f); e.setAttribute('ry', 30 * f); }); const st = Math.min(3, Math.floor(u * 4 - 1e-6)); D.p.setAttribute('y2', [290, 240, 190, 140][Math.max(0, st)]); }
    if (k === 1) { D.b.forEach((e, i) => { const f = ease(c(i / 4, (i + 1) / 4)); e.setAttribute('r', 21 * f); D.h[i].setAttribute('r', 44 * f); }); const st = Math.max(0, Math.min(3, Math.floor(u * 4 - 1e-6))); D.p.setAttribute('y2', [292, 246, 200, 154][st]);
      D.ar.innerHTML = ''; const y = [292, 246, 200, 154][st], f = ease(c(st / 4, (st + 1) / 4)); if (f > .15 && u < 1) for (let a = 0; a < 8; a++) { const an = a * Math.PI / 4, r1 = 24 * f, r2 = 24 * f + 12; SV('line', { x1: 300 + Math.cos(an) * r1, y1: y + Math.sin(an) * r1, x2: 300 + Math.cos(an) * r2, y2: y + Math.sin(an) * r2 }, D.ar); } }
    if (k === 2) D.f.forEach(f => { const v = c(f.del, f.del + .4); f.el.setAttribute('stroke-dashoffset', f.L * (1 - v)); });
    if (k === 3) { D.l.forEach((e, i) => { const f = ease(c(i * .06, i * .06 + .45)); const L = 22 * f, t = 5 * f, x = e.x; const y = D.PY; e.setAttribute('d', f > 0 ? `M${x - L},${y} Q${x - L / 2},${y - t} ${x},${y - t * 1.3} Q${x + L / 2},${y - t} ${x + L},${y} Q${x + L / 2},${y + t * .6} ${x},${y + t * .8} Q${x - L / 2},${y + t * .6} ${x - L},${y} Z` : ''); });
      const sett = 14 * (1 - ease(c(.25, 1))); D.bd.setAttribute('transform', `translate(0,${sett.toFixed(1)}) rotate(${(-sett * .12).toFixed(2)} 290 ${D.G})`); D.st.textContent = `süllyedés: ${Math.round(sett)} mm`; }
    if (k === 4) { const f = c(0, .82), g = c(.82, 1); const top = 104, bot = 256, h = (bot - top); const hm = h * .86 * f; D.m.setAttribute('y', bot - hm); D.m.setAttribute('height', hm); const hp = h * .14 * g; D.pu.setAttribute('y', bot - hm - hp); D.pu.setAttribute('height', hp); }
    const tt = pct(Math.round(u * 100)); if (D.tt.textContent !== tt) D.tt.textContent = tt;
    if (r) { r.value = Math.round(u * 100); window.U.fillRange(r); const o = $('[data-for="injT"]'); if (o) { const v = pct(Math.round(u * 100)); if (o.textContent !== v) o.textContent = v; } }
  }
  function info() {
    const m = M[k]; $('#injH').textContent = m.n;
    $('#injInfo').innerHTML = `<div class="kicker">${KK[k]}</div><h4>${m.n}</h4><p>${m.e}</p><div class="injrows"><div><b>Talaj</b><span>${m.soil}</span></div><div><b>Anyag</b><span>${m.mat}</span></div><div><b>Nyomás</b><span>${m.pr}</span></div></div><h5>Jellemző alkalmazás</h5><ul class="injuse">${m.use.map(x => `<li>${x}</li>`).join('')}</ul>`;
  }
  function play() { cancelAnimationFrame(raf); const t0 = performance.now(), dur = 5200; const st = (t) => { u = clamp((t - t0) / dur, 0, 1); frame(); if (u < 1) raf = requestAnimationFrame(st); }; u = 0; frame(); raf = requestAnimationFrame(st); }
  window.U.seg('injM', v => { k = +v; build(); info(); play(); });
  const pb = $('#injPlay'); if (pb) pb.addEventListener('click', play);
  if (r) r.addEventListener('input', () => { cancelAnimationFrame(raf); u = +r.value / 100; frame(); });
  build(); info(); u = 1; frame();
  let seen = false; const io = new IntersectionObserver(es => es.forEach(en => { if (en.isIntersecting && !seen) { seen = true; if (!matchMedia('(prefers-reduced-motion: reduce)').matches) play(); } })); io.observe(host);
})();

/* ---------- tömegstabilizáció ---------- */
(function massStab() {
  const host = $('#msSvg'); if (!host) return; let last = '';
  const draw = () => {
    const A = rv('msA'), Dp = rv('msD'), q = rv('msQ'), bk = rv('msK'), prog = rv('msT') / 100; out('msA', fmt(A) + ' m²'); out('msD', fmt(Dp, 1) + ' m'); out('msQ', fmt(q, 2) + ' m³/perc'); out('msK', bk + ' kg/m³'); out('msT', pct(prog * 100));
    const V = A * Dp, tmin = V / q, hours = tmin / 60, days = hours / 8, binder = V * bk / 1000;
    const res = `<div class="r"><span>stabilizálandó térfogat</span><b>${fmt(V)} m³</b></div><div class="r"><span>keverési idő (tiszta)</span><b>${fmt(hours, 0)} óra ≈ ${fmt(days, 1)} műszak</b></div><div class="r"><span>kötőanyag</span><b>${fmt(binder, 0)} t</b></div><div class="r"><span>keverőfej egy lépésben</span><b>≈ 1,2 m²</b></div>`; if (res !== last) { last = res; $('#msOut').innerHTML = res; }   // csak változáskor ír a DOM-ba
    const W = 480, Hh = 240, gy = 86; const s = svg(host, W, Hh); pat(s);
    SV('rect', { x: 0, y: 0, width: W, height: gy, fill: 'var(--card2)' }, s); SV('rect', { x: 0, y: gy, width: W, height: Hh - gy, fill: 'url(#pSoft)' }, s);
    const dpx = Dp / 7 * 112; const front = 30 + prog * 330; SV('rect', { x: 30, y: gy, width: front - 30, height: dpx, fill: '#9aa0a4', opacity: .92 }, s);
    for (let x = 30; x < front; x += 24) SV('line', { x1: x, x2: x, y1: gy, y2: gy + dpx, stroke: '#7d8387', 'stroke-width': 1 }, s);
    SV('rect', { x: 30, y: gy - 7, width: front - 30, height: 7, fill: 'url(#pGrav)' }, s);
    // kotró a stabilizált részen, maga előtt keverve
    const ex = Math.max(86, front - 66);
    const mz = gy + dpx * (0.5 + 0.45 * Math.sin(performance.now() / 600)); const hx = Math.max(front + 20, ex + 44);
    { /* a gép a videók 3D-s kotrójának képe (img/exc/ved_wNN.webp); a képelem megmarad a képkockák között, hogy ne villogjon */
      const EXW = { 22: [303, 322, 35.8, 316.8], 24: [316, 322, 34.4, 316.8], 26: [328, 322, 32.0, 316.8], 28: [341, 322, 30.6, 316.8], 30: [354, 322, 29.2, 316.8], 32: [367, 322, 27.8, 316.8], 34: [379, 322, 25.4, 316.8], 36: [392, 321, 24.0, 315.8], 38: [405, 316, 22.6, 310.8] }, K = 76 / 2.9, sc = K / 72, fq = Math.max(22, Math.min(38, Math.round(((hx - ex + 10) / K) * 5) * 2)), m = EXW[fq], X0 = hx - 4;
      let im = host.__exIm; if (!im) { im = host.__exIm = SV('image', { preserveAspectRatio: 'none' }); Object.keys(EXW).forEach((k) => { new Image().src = 'img/exc/ved_w' + k + '.webp'; }); }
      if (im.__k !== fq) { im.__k = fq; im.setAttribute('href', 'img/exc/ved_w' + fq + '.webp'); im.setAttribute('width', (m[0] * sc).toFixed(2)); im.setAttribute('height', (m[1] * sc).toFixed(2)); }
      im.setAttribute('x', (X0 - m[2] * sc).toFixed(2)); im.setAttribute('y', (gy - m[3] * sc).toFixed(2)); im.setAttribute('transform', `translate(${(2 * X0).toFixed(2)} 0) scale(-1 1)`); s.appendChild(im); }
    SV('path', { d: `M${hx - 4},${gy - 62} L${hx},${mz}`, stroke: '#6b7379', 'stroke-width': 5, fill: 'none', 'stroke-linecap': 'round' }, s); SV('circle', { cx: hx, cy: mz, r: 10, fill: '#4b5458', stroke: '#222' }, s); SV('path', { d: `M${hx - 7},${mz} h14 M${hx},${mz - 7} v14`, stroke: '#cfd3d6', 'stroke-width': 2 }, s);
    SV('rect', { x: W - 62, y: gy - 50, width: 48, height: 42, rx: 4, fill: '#c9412b' }, s); SV('text', { x: W - 38, y: gy - 24, 'text-anchor': 'middle', text: 'siló', 'font-size': 12, 'font-weight': 700, fill: '#fff' }, s); SV('path', { d: `M${W - 62},${gy - 20} C${W - 110},${gy - 8} ${ex + 34},${gy - 4} ${ex + 12},${gy - 22}`, stroke: '#222', 'stroke-width': 2, fill: 'none' }, s);
    if (prog > .12) SV('text', { x: 38, y: Hh - 12, text: 'stabilizált tömb', 'font-size': 13, 'font-weight': 700, class: 'hl' }, s); SV('text', { x: W - 10, y: Hh - 12, 'text-anchor': 'end', text: 'tőzeg, puha agyag', 'font-size': 13, 'font-weight': 700, class: 'hl' }, s);
  };
  bindR(['msA', 'msD', 'msQ', 'msK', 'msT'], draw); let raf = null; const io = new IntersectionObserver(es => es.forEach(en => { if (en.isIntersecting) { const lp = () => { draw(); raf = requestAnimationFrame(lp); }; if (!raf) lp(); } else { cancelAnimationFrame(raf); raf = null; } })); io.observe(host); draw();
})();

/* ---------- e) előterhelés: e – log σ' ---------- */
(function preload() {
  const host2 = $('#plTime'); if (!host2) return;
  const s0 = 60, Cc = 0.45, Cr = 0.06, e0 = 1.2, Hc = 6, TAU = 5, TM = 36;   // σ′0 (kPa), tömörödési és újraterhelési index, e0, rétegvastagság (m), időállandó (hónap), időtengely (hónap)
  const U = (t) => t <= 0 ? 0 : 1 - Math.exp(-t / TAU);
  const draw = () => {
    const ds = rv('plB'), dp = rv('plP'), tp = rv('plT'); out('plB', ds + ' kPa'); out('plP', dp ? dp + ' kPa' : 'nincs'); out('plT', tp + ' hónap');
    const f = Hc / (1 + e0) * 1000, lg = Math.log10;
    const sNo = f * Cc * lg((s0 + ds) / s0);                                   // előterhelés nélkül: az épület alatt a szűz ágon
    const sPreF = dp > 0 ? f * Cc * lg((s0 + dp) / s0) : 0;                   // az előterhelés végleges süllyedése
    const Up = dp > 0 ? U(tp) : 0, sPre = sPreF * Up;                          // a kivárási idő alatt kikényszerített rész
    const dpE = dp > 0 ? Math.max(0, Math.pow(10, lg(s0 + dp) * Up + lg(s0) * (1 - Up)) - s0) : 0;   // az elért előterhelési feszültség (a kikényszerített süllyedésnek megfelelő)
    const heave = dpE > 0 ? f * Cr * lg((s0 + dpE) / s0) : 0;                  // tehermentesítéskor visszaduzzad (újraterhelési ág)
    const sAfter = dp <= 0 ? sNo : ds <= dpE ? f * Cr * lg((s0 + ds) / s0) : f * Cr * lg((s0 + dpE) / s0) + f * Cc * lg((s0 + ds) / (s0 + dpE));
    // görbék (a süllyedés lefelé nő)
    const W2 = 560, H2 = 330; const s2 = svg(host2, W2, H2);
    const smx = Math.max(sNo, sPre + Math.max(0, sAfter - heave), 40); const stp = [10, 20, 25, 50, 100, 200, 250, 500].find(v => smx / v <= 5) || 500; const top = Math.ceil(smx / stp) * stp;
    const L = 58, Rr = 92, T = 34, B = 48, tx = (m) => L + m / TM * (W2 - L - Rr), sy = (v) => T + v / top * (H2 - T - B);
    for (let v = 0; v <= top + 1e-6; v += stp) { SV('line', { x1: tx(0), x2: tx(TM), y1: sy(v), y2: sy(v), stroke: 'var(--line2)' }, s2); SV('text', { x: tx(0) - 6, y: sy(v) + 3.5, 'text-anchor': 'end', 'font-size': 10.5, fill: 'var(--mute)', text: fmt(v) }, s2); }
    for (let m = 0; m <= TM; m += 6) { SV('line', { x1: tx(m), x2: tx(m), y1: T, y2: H2 - B, stroke: 'var(--line2)' }, s2); SV('text', { x: tx(m), y: H2 - B + 15, 'text-anchor': 'middle', 'font-size': 10.5, fill: 'var(--mute)', text: m }, s2); }
    SV('text', { x: (W2 + L) / 2, y: H2 - 12, 'text-anchor': 'middle', 'font-size': 11.5, 'font-weight': 600, fill: 'var(--ink2)', text: 'idő [hónap]' }, s2);
    SV('text', { x: 14, y: (H2 - B + T) / 2, 'text-anchor': 'middle', 'font-size': 11.5, 'font-weight': 600, fill: 'var(--ink2)', transform: `rotate(-90 14 ${(H2 - B + T) / 2})`, text: 'süllyedés [mm] ↓' }, s2);
    // szakaszok: előterhelés és kivárás | az épület terhel
    SV('rect', { x: tx(0), y: T, width: tx(tp) - tx(0), height: H2 - T - B, fill: 'var(--amber)', opacity: .12 }, s2);
    SV('text', { x: tx(tp / 2), y: T - 10, 'text-anchor': 'middle', 'font-size': 11.5, fill: 'var(--amber-ink)', 'font-weight': 700, text: dp > 0 ? 'előterhelés' : 'előkészítés' }, s2);
    SV('text', { x: tx((tp + TM) / 2), y: T - 10, 'text-anchor': 'middle', 'font-size': 11.5, fill: 'var(--teal-ink)', 'font-weight': 700, text: 'az épület terhel' }, s2);
    SV('line', { x1: tx(tp), x2: tx(tp), y1: T, y2: H2 - B, stroke: 'var(--ink2)', 'stroke-width': 1.2, 'stroke-dasharray': '4 3' }, s2);
    const a = [], p1 = [], p2 = [];
    for (let m = 0; m <= TM + 1e-6; m += .25) {
      a.push(`${tx(m).toFixed(1)},${sy(m < tp ? 0 : sNo * U(m - tp)).toFixed(1)}`);
      if (dp > 0 && m <= tp) p1.push(`${tx(m).toFixed(1)},${sy(sPreF * U(m)).toFixed(1)}`);
      if (dp > 0 && m >= tp) p2.push(`${tx(m).toFixed(1)},${sy(sPre - heave + sAfter * U(m - tp)).toFixed(1)}`);
    }
    SV('polyline', { points: a.join(' '), fill: 'none', stroke: 'var(--coral)', 'stroke-width': 2.6, 'stroke-dasharray': dp > 0 ? '7 4' : '' }, s2);
    if (dp > 0) {
      SV('polyline', { points: p1.join(' '), fill: 'none', stroke: 'var(--amber)', 'stroke-width': 3.2 }, s2);
      SV('line', { x1: tx(tp), x2: tx(tp), y1: sy(sPre), y2: sy(sPre - heave), stroke: 'var(--amber)', 'stroke-width': 3.2 }, s2);   // tehermentesítés: kis visszaduzzadás
      SV('polyline', { points: p2.join(' '), fill: 'none', stroke: 'var(--teal)', 'stroke-width': 3.4 }, s2);
      SV('circle', { cx: tx(tp), cy: sy(sPre), r: 4.5, fill: 'var(--amber)' }, s2);
    }
    // a végállapotok és az épület alatti süllyedés (kapcsos jel) a jobb szélen
    const brace = (y1, y2, x, c, txt) => { if (Math.abs(y2 - y1) < 2) return; SV('path', { d: `M${x} ${y1}h5V${y2}h-5`, fill: 'none', stroke: c, 'stroke-width': 1.6 }, s2); SV('text', { x: x + 9, y: (y1 + y2) / 2 + 4, text: txt, 'font-size': 11.5, 'font-weight': 800, class: 'hl', style: `fill:${c}` }, s2); };
    const yN = sy(sNo * U(TM - tp)); SV('circle', { cx: tx(TM), cy: yN, r: 4.5, fill: 'var(--coral)' }, s2);
    if (dp > 0) { const y0 = sy(sPre - heave), yA = sy(sPre - heave + sAfter * U(TM - tp)); SV('circle', { cx: tx(TM), cy: yA, r: 4.5, fill: 'var(--teal)' }, s2); brace(sy(0), yN, tx(TM) + 8, 'var(--coral)', ''); SV('text', { x: tx(TM) + 17, y: sy(0) + 14, text: fmt(sNo, 0) + ' mm', 'font-size': 11.5, 'font-weight': 800, class: 'hl', style: 'fill:var(--coral)' }, s2); brace(y0, yA, tx(TM) + 30, 'var(--teal-ink)', fmt(sAfter, 0) + ' mm'); }
    else brace(sy(0), yN, tx(TM) + 8, 'var(--coral)', fmt(sNo, 0) + ' mm');
    // eredmények és magyarázat
    const red = sNo > 0 ? Math.max(0, 1 - sAfter / sNo) : 0;
    $('#plOut').innerHTML = `<div class="r"><span>az épület alatt, előterhelés nélkül</span><b style="color:var(--coral)">${fmt(sNo, 0)} mm</b></div>`
      + `<div class="r"><span>az előterhelés alatt kikényszerítve</span><b style="color:var(--amber-ink)">${fmt(sPre, 0)} mm</b></div>`
      + `<div class="r" style="grid-column:1/-1"><span>az épület alatt, előterhelés után</span><b style="color:var(--teal-ink)">${fmt(sAfter, 0)} mm</b></div>`;
    const tx1 = dp <= 0
      ? `Előterhelés nélkül az épület teljes süllyedése – <b>${fmt(sNo, 0)} mm</b> – már a kész épület alatt, a használat során zajlik le.`
      : ds <= dpE
        ? `A ${tp} hónapos kivárás alatt a konszolidáció <b>${pct(Up * 100)}</b>-a lezajlott, a talaj így ${fmt(dpE, 0)} kPa többletfeszültséget „látott” – többet, mint amennyit az épület ad. Az épület alatt már csak az újraterhelési (lapos) ágon nyomódik össze: <b>${fmt(sAfter, 0)} mm</b> a ${fmt(sNo, 0)} mm helyett (−${pct(red * 100)}).`
        : `A ${tp} hónapos kivárás alatt a konszolidáció <b>${pct(Up * 100)}</b>-a zajlott le, a talaj ${fmt(dpE, 0)} kPa-t „látott” – ez kevesebb az épület ${ds} kPa-jánál. A különbség már a szűz (meredek) ágon nyomja össze a talajt: <b>${fmt(sAfter, 0)} mm</b> a ${fmt(sNo, 0)} mm helyett (−${pct(red * 100)}). Nagyobb vagy tovább hagyott előterhelés segít.`;
    const el = $('#plTxt'); if (el.innerHTML !== tx1) el.innerHTML = tx1;
  };
  bindR(['plB', 'plP', 'plT'], draw); draw();
  // Mexikóváros (El Moro): ballaszt + épület = állandó; a merev alapszerkezet a talajba süllyesztve (kompenzált alapozás)
  const mx = $('#mxSvg'); if (!mx) return; const r = $('#mxT');
  const dm = () => { const u = rv('mxT') / 100; out('mxT', pct(u * 100)); const W = 600, Hh = 250, gy = 190; const s = svg(mx, W, Hh); pat(s);
    SV('rect', { x: 0, y: 0, width: W, height: gy, fill: 'var(--card2)' }, s); SV('rect', { x: 0, y: gy, width: W, height: Hh - gy, fill: 'url(#pSoft)' }, s);
    const x0 = 120, bw = 300, fl = Math.round(u * 6), fh = 23;
    SV('rect', { x: x0 - 12, y: gy - 10, width: bw + 24, height: 50, fill: '#bfc3c6', stroke: '#4b5458' }, s);   // merev alapszerkezet a kiemelt gödörben
    for (let c = 1; c < 4; c++) SV('line', { x1: x0 - 12 + c * (bw + 24) / 4, x2: x0 - 12 + c * (bw + 24) / 4, y1: gy - 10, y2: gy + 40, stroke: '#8d9196', 'stroke-width': 1.2 }, s);
    // ballaszt: betontömbök az alapszerkezeten; rétegenként rakják fel, és felülről fogynak, ahogy az épület súlya nő
    const nb = 30, vis = Math.round((1 - u) * nb); for (let k = 0; k < vis; k++) { const row = Math.floor(k / 6), col = k % 6; SV('rect', { x: x0 + 4 + col * 49, y: gy - 10 - (row + 1) * 19, width: 46, height: 17, rx: 1.5, fill: '#a9a59c', stroke: '#5f5b55', 'stroke-width': 1 }, s); }
    // vb. váz: pillérek és födémek szintenként
    for (let i = 0; i < fl; i++) { const y = gy - 10 - (i + 1) * fh; for (let c = 0; c < 5; c++) SV('rect', { x: x0 + c * (bw - 8) / 4, y, width: 8, height: fh, fill: '#8d9196', stroke: '#4b5458', 'stroke-width': .8 }, s); SV('rect', { x: x0 - 4, y: y - 2, width: bw + 8, height: 5, fill: '#bfc3c6', stroke: '#4b5458', 'stroke-width': .8 }, s); }
    // teher-oszlop: kavics + épület = állandó
    const bx = 490, bh = 130, by = gy - 10; SV('rect', { x: bx, y: by - bh * u, width: 30, height: bh * u, fill: '#d4553a' }, s); SV('rect', { x: bx, y: by - bh, width: 30, height: bh * (1 - u), fill: '#a9a59c' }, s); SV('rect', { x: bx, y: by - bh, width: 30, height: bh, fill: 'none', stroke: 'var(--ink2)', 'stroke-width': 1.2 }, s);
    if (u < .9) SV('text', { x: bx + 38, y: by - bh + 16, text: 'ballaszt', 'font-size': 12, 'font-weight': 700, fill: 'var(--ink2)' }, s); if (u > .1) SV('text', { x: bx + 38, y: by - 6, text: 'épület', 'font-size': 12, 'font-weight': 700, fill: 'var(--coral-ink)' }, s);
    SV('text', { x: bx + 15, y: by - bh - 8, 'text-anchor': 'middle', text: 'Σ = állandó', 'font-size': 12, 'font-weight': 800, fill: 'var(--ink)' }, s);
    SV('text', { x: W - 12, y: Hh - 12, 'text-anchor': 'end', text: 'puha vulkáni agyag', 'font-size': 12.5, 'font-weight': 700, class: 'hl' }, s);
    const cap = u < .02 ? 'Ballaszt a tervezett épületsúlyig → a talaj visszakapja korábbi terhét' : u > .98 ? 'Kész épület – a ballaszt elfogyott, az összsúly nem nőtt' : 'Építés: a ballasztot napról napra annyival csökkentik, amennyi súly beépül'; const ce = $('#mxCap'); if (ce && ce.textContent !== cap) ce.textContent = cap; };
  r.addEventListener('input', dm); dm();
})();

/* ---------- f) szerkezeti merevség: merev vs csuklós keret ---------- */
(function frame() {
  /* egyhajós, két nyílású csarnokkeret: a jobb oszlop alatt puha agyag, a támasz δ-val süllyed;
     merev vagy csuklós csomópontok, kitöltő falazattal vagy anélkül */
  const host = $('#frSvg'); if (!host) return; let rigid = true;
  const draw = () => {
    const d = rv('frD'), wall = $('#frWall').checked; out('frD', d + ' mm');
    const W = 600, Hh = 330, X = [90, 300, 510], Y0 = 252, HC = 196; const s = svg(host, W, Hh); pat(s);
    const sink = d * 1.2, top = Y0 - HC; const dy = [0, 0, sink];
    const D = s.querySelector('defs');
    // tégla minta a kitöltő falazathoz
    const bp = SV('pattern', { id: 'pBrick', width: 24, height: 12, patternUnits: 'userSpaceOnUse' }, D);
    SV('rect', { width: 24, height: 12, fill: '#d9a27e' }, bp); SV('path', { d: 'M0 0.5H24M0 6.5H24M6 0.5V6.5M18 6.5V12.5', stroke: '#f3e6d8', 'stroke-width': 1.2 }, bp);
    // a jobb nyílás felső éle: merev keretnél kettős görbület, csuklósnál egyenes
    const beamR = (t) => { const y = top + dy[1] + (top + dy[2] - top - dy[1]) * (rigid ? (3 * t * t - 2 * t * t * t) : t); return y; };
    // kitöltő falazat mindkét nyílásban
    if (wall) {
      SV('rect', { x: X[0] + 4, y: top + 4, width: X[1] - X[0] - 8, height: HC - 4, fill: 'url(#pBrick)', stroke: '#b98263', 'stroke-width': 1 }, s);
      const pts = []; for (let k = 0; k <= 20; k++) { const t = k / 20; pts.push([X[1] + 4 + t * (X[2] - X[1] - 8), beamR(t) + 4]); }
      pts.push([X[2] - 4, Y0 + dy[2]], [X[1] + 4, Y0]);
      SV('polygon', { points: pts.map(p => p.map(v => v.toFixed(1)).join(',')).join(' '), fill: 'url(#pBrick)', stroke: '#b98263', 'stroke-width': 1 }, s);
      // ferde (lépcsős) nyírási repedések a torzuló jobb nyílásban
      if (d > 4) { const n = Math.min(3, 1 + Math.floor(d / 12)), sw = 1 + d / 12, col = d > 24 ? '#b5302a' : '#5a3b2c';
        for (let q = 0; q < n; q++) { const x0 = X[1] + 30 + q * 54, y0 = top + 26 + q * 6; let path = `M${x0} ${y0}`; let x = x0, y = y0;
          for (let k = 0; k < 9; k++) { x += 8; path += `L${x} ${y}`; y += 12; path += `L${x} ${y}`; if (y > Y0 - 16) break; }
          SV('path', { d: path, stroke: col, 'stroke-width': sw, fill: 'none', 'stroke-linejoin': 'round' }, s); }
      }
    }
    // térszín: a jobb oldali (puha) altalaj a pillérrel együtt süllyed
    const gp = `M0,${Y0} L400,${Y0} Q448,${Y0} 482,${Y0 + sink} L${W},${Y0 + sink} L${W},${Hh} L0,${Hh} Z`;
    SV('path', { d: gp, fill: 'url(#pSand)' }, s); SV('clipPath', { id: 'frClip' }, D).appendChild(SV('rect', { x: 410, y: 0, width: 190, height: Hh })); SV('path', { d: gp, fill: 'url(#pClay)', 'clip-path': 'url(#frClip)' }, s);
    SV('text', { x: 12, y: Hh - 12, text: 'tömör homok', 'font-size': 12.5, 'font-weight': 700, class: 'hl' }, s); SV('text', { x: W - 12, y: Hh - 12, 'text-anchor': 'end', text: 'puha agyag', 'font-size': 12.5, 'font-weight': 700, class: 'hl' }, s);
    // oszlopok és alaptestek
    for (let i = 0; i < 3; i++) { SV('line', { x1: X[i], y1: Y0 + dy[i], x2: X[i], y2: top + dy[i], stroke: 'var(--ink)', 'stroke-width': 7 }, s); SV('rect', { x: X[i] - 28, y: Y0 + dy[i], width: 56, height: 14, fill: '#bfc3c6', stroke: '#4b5458' }, s); }
    // gerendák: bal nyílás vízszintes; jobb nyílás merev keretnél hajlik, csuklósnál elfordul
    SV('line', { x1: X[0], y1: top, x2: X[1], y2: top, stroke: 'var(--ink)', 'stroke-width': 7 }, s);
    const bpts = []; for (let k = 0; k <= 24; k++) { const t = k / 24; bpts.push(`${(X[1] + t * (X[2] - X[1])).toFixed(1)},${beamR(t).toFixed(1)}`); }
    SV('polyline', { points: bpts.join(' '), fill: 'none', stroke: 'var(--ink)', 'stroke-width': 7 }, s);
    // csomópontok: merevnél négyzet (+ kényszererő-jelzés), csuklósnál kör
    for (let i = 0; i < 3; i++) { const p = [X[i], top + dy[i]];
      if (rigid) { if (d > 2 && i >= 1) SV('circle', { cx: p[0], cy: p[1], r: 7 + d * 0.45, fill: '#d4553a', opacity: .32 }, s); SV('rect', { x: p[0] - 6, y: p[1] - 6, width: 12, height: 12, fill: 'var(--ink)' }, s); }
      else SV('circle', { cx: p[0], cy: p[1], r: 7, fill: 'var(--card)', stroke: 'var(--ink)', 'stroke-width': 3 }, s); }
    // a süllyedés mérete
    if (d > 0) { const x = 568; SV('line', { x1: 482, x2: W, y1: Y0, y2: Y0, stroke: 'var(--ink2)', 'stroke-dasharray': '4 4' }, s); SV('line', { x1: x, x2: x, y1: Y0, y2: Y0 + sink, stroke: 'var(--coral)', 'stroke-width': 2.4 }, s); SV('path', { d: `M${x - 5},${Y0 + sink - 7} L${x},${Y0 + sink} L${x + 5},${Y0 + sink - 7}`, fill: 'none', stroke: 'var(--coral)', 'stroke-width': 2.4 }, s); }
    SV('text', { x: W - 12, y: Y0 - 10, 'text-anchor': 'end', text: `δ = ${d} mm`, 'font-size': 13.5, 'font-weight': 800, fill: 'var(--coral-ink)' }, s);
    const big = d > 20;
    const msg = rigid
      ? (wall ? `<b>Merev csomópontok, kitöltő falazattal:</b> a támaszsüllyedés <b>kényszererőket</b> (M, V) okoz a keretben, és a torzuló nyílásban a rideg <b>falazat megreped</b>.` : `<b>Merev csomópontok, kitöltő falazat nélkül:</b> a csomópontok nem tudnak elfordulni, a támaszsüllyedés <b>kényszererőket</b> (M, V) okoz – a teher átrendeződik.`)
      : (wall ? `<b>Csuklós csomópontok, kitöltő falazattal:</b> a keretben nincs kényszererő, de a nyílás torzul, és a <b>falazat megreped</b> – a falazat károsodását is meg kell akadályozni.` : `<b>Csuklós csomópontok, kitöltő falazat nélkül</b> (pl. előregyártott csarnok): a csuklók elfordulnak, <b>nincs többlet-igénybevétel</b> – a szerkezet károsodás nélkül követi a süllyedést.`);
    const tag = d <= 2 ? '' : rigid ? (wall ? (big ? '<span class="status b">kényszererő + falrepedés</span>' : '') : (big ? '<span class="status b">jelentős többlet-igénybevétel</span>' : '')) : (wall ? (big ? '<span class="status b">falrepedések</span>' : '') : '<span class="status">nincs károsodás</span>');
    const el = $('#frMsg'), html = msg + ' ' + tag; if (el.innerHTML !== html) el.innerHTML = html;
  };
  window.U.seg('frType', v => { rigid = v === 'rigid'; draw(); }); $('#frWall').addEventListener('change', draw); bindR(['frD'], draw); draw();
})();

/* ---------- g) építési ütem telített agyagon ---------- */
(function pace() {
  const host = $('#paSvg'); if (!host) return;
  const draw = () => {
    const tb = rv('paT'); out('paT', tb + (EN ? (tb === 1 ? ' month' : ' months') : ' hónap')); const tau = 6; const W = 600, Hh = 290, L = 56, R = 16, T = 44, B = 40; const s = svg(host, W, Hh);
    const tx = (m) => L + m / 30 * (W - L - R), uy = (v) => Hh - B - v * (Hh - T - B);
    for (let m = 0; m <= 30; m += 6) { SV('line', { x1: tx(m), x2: tx(m), y1: T, y2: Hh - B, stroke: 'var(--line2)' }, s); SV('text', { x: tx(m), y: Hh - B + 14, 'text-anchor': 'middle', 'font-size': 10.5, fill: 'var(--mute)', text: m }, s); }
    [0, .5, 1].forEach(v => { SV('line', { x1: L, x2: W - R, y1: uy(v), y2: uy(v), stroke: 'var(--line2)' }, s); SV('text', { x: L - 6, y: uy(v) + 3.5, 'text-anchor': 'end', 'font-size': 10.5, fill: 'var(--mute)', text: pct(v * 100) }, s); });
    SV('text', { x: (W + L) / 2, y: Hh - 8, 'text-anchor': 'middle', 'font-size': 11, 'font-weight': 600, fill: 'var(--ink2)', text: 'idő [hónap]' }, s);
    SV('text', { x: 13, y: (T + Hh - B) / 2, 'text-anchor': 'middle', 'font-size': 11, 'font-weight': 600, fill: 'var(--ink2)', transform: `rotate(-90 13 ${(T + Hh - B) / 2})`, text: 'a végső teher arányában' }, s);
    // pórusvíz-túlnyomás: lineáris teherfelhordás + exponenciális disszipáció
    const dt = 0.05; let u = 0; const pu = [], pq = []; let umax = 0, tmax = 0;
    for (let t = 0; t <= 30; t += dt) { const dq = t < tb ? dt / tb : 0; u += dq - u / tau * dt; if (u > umax) { umax = u; tmax = t; } pu.push(`${tx(t)},${uy(u)}`); pq.push(`${tx(t)},${uy(Math.min(1, t / tb))}`); }
    SV('rect', { x: L, y: uy(1), width: W - L - R, height: uy(0.55) - uy(1), fill: 'var(--coral)', opacity: .1 }, s); SV('text', { x: W - R - 6, y: uy(0.55) - 6, 'text-anchor': 'end', 'font-size': 11, fill: 'var(--coral-ink)', 'font-weight': 700, text: 'kockázatos tartomány (stabilitás!)' }, s);
    SV('polyline', { points: pq.join(' '), fill: 'none', stroke: 'var(--ink2)', 'stroke-width': 2, 'stroke-dasharray': '5 4' }, s); SV('polyline', { points: pu.join(' '), fill: 'none', stroke: 'var(--sky)', 'stroke-width': 3 }, s);
    SV('circle', { cx: tx(tmax), cy: uy(umax), r: 5, fill: 'var(--sky)', stroke: 'var(--card)', 'stroke-width': 2 }, s);
    // jelmagyarázat a diagram fölött
    SV('line', { x1: L, x2: L + 26, y1: 18, y2: 18, stroke: 'var(--ink2)', 'stroke-width': 2, 'stroke-dasharray': '5 4' }, s); SV('text', { x: L + 32, y: 22, 'font-size': 11.5, 'font-weight': 600, fill: 'var(--ink2)', text: 'teher' }, s);
    SV('line', { x1: L + 90, x2: L + 116, y1: 18, y2: 18, stroke: 'var(--sky)', 'stroke-width': 3 }, s); SV('text', { x: L + 122, y: 22, 'font-size': 11.5, 'font-weight': 600, fill: 'var(--ink2)', text: `pórusvíz-túlnyomás – csúcsa a teher ${pct(umax * 100)}-a` }, s);
    $('#paMsg').innerHTML = umax > 0.55 ? `<span class="status b">gyors építés</span> A telített agyagban a pórusvíz nem tud elég gyorsan kiszivárogni – a hatékony feszültség és ezzel a nyírószilárdság lassan nő: talajtörés, nagy süllyedéskülönbség veszélye.` : umax > 0.4 ? `<span class="status w">közepes ütem</span> A túlnyomás egy része még az építés alatt leépül.` : `<span class="status">lassú, kontrollált ütem</span> A teher növekedésével párhuzamosan konszolidálódik a talaj – biztonságosabb, de tovább tart és drágább.`;
  };
  bindR(['paT'], draw); draw();
})();
})();
