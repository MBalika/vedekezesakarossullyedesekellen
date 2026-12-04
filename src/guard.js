/* ===== Formázás (sorkizárás + magyar elválasztás + nem törő egységek) – a /formazas szabályai szerint ===== */
const GUARD = (() => {
  const $$ = (s, r = document) => [...r.querySelectorAll(s)];
  const NB = '\u00A0', WJ = '\u2060', NNB = '\u202F', NBH = '\u2011', SHY = '\u00AD';
  const SKIP = new Set(['SCRIPT', 'STYLE', 'TEXTAREA', 'INPUT', 'CODE', 'PRE', 'svg', 'SVG', 'CANVAS', 'SELECT', 'OPTION']);
  const BLOCK = 'main p, main li, main dd, main figcaption, main h2, main h3, main h4, main td, main th, main .insight, main .expl, main .qt, main .opt span, main .tf .st, main .tf .fb, main label, main .res, main .lead, main .card h4, .hero .lead, .hero .sub, footer p, footer li, .ytc-bar small';
  const HYPH = 'main p, main li, main dd, main figcaption, main .insight, main .expl, main .tf .fb, main .lead, .hero .lead, footer p';
  const NOHY = 'sub, sup, code, button, label, output, td, th, .nw, .mono, h1, h2, h3, h4, h5, .kicker, .stat, .chip, .seg, .fact, .val, .v, .k';
  const TERMS = EN ? ['harmful settlement', 'differential settlement', 'serviceability limit state', 'ultimate limit state', 'contact pressure', 'foundation level', 'deep compaction', 'dynamic compaction', 'vibro stone column', 'stone column', 'two-component grouting', 'resin grouting', 'vertical drain', 'consolidation time', 'effective stress', 'normally consolidated', 'settlement joint', 'statically determinate', 'construction sequence', 'load spread angle', 'stress concentration', 'elastic half-space', 'relative rotation', 'angular distortion', 'fines content', 'drop height', 'Ménard–Mayne', 'e–log σ′', 'rigid joints', 'pinned joints', 'raft foundation', 'Torre Latinoamericana'] : ['káros süllyedés', 'egyenlőtlen süllyedés', 'használhatósági határállapot', 'teherbírási határállapot', 'kisebb talpnyomás', 'mélyebb alapsík', 'mélytömörítés', 'dinamikus tömörítés', 'vibrált kőoszlop', 'kőoszlop-raszter', 'kétkomponensű injektálás', 'műanyag bázisú injektálás', 'utólagos alapmegerősítés', 'függőleges drén', 'konszolidációs idő', 'hatékony feszültség', 'normálisan konszolidált', 'süllyedési hézag', 'statikailag határozott', 'építési sorrend', 'teherterjedési szög', 'feszültségkoncentráció', 'rugalmas féltér', 'relatív elfordulás', 'szögtorzulás', 'finomszem-tartalom', 'ejtési magasság', 'Ménard–Mayne-féle becslés', 'Jáky-féle', 'e–log σ′', 'talajtörés', 'merev csomópontok', 'csuklós csomópontok', 'térszíni lemezalap', 'cement+homok habarcs', 'vízüveg alapú', 'Torre Latinoamericana'];
  const termRx = new RegExp('(' + TERMS.sort((a, b) => b.length - a.length).map(t => t.replace(/[.*+?^${}()|[\]\\]/g, '\\$&').replace(/ /g, '[ \\u00A0]')).join('|') + ')', 'giu');
  const MULT_SYM = /^(tg|ctg|sin|cos|tan|exp|ln|log)\b/;
  const NUMW = EN ? /(^|[\s(\u00A0\u2060“])((?:[Tt]wo|[Tt]hree|[Ff]our|[Ff]ive|[Ss]ix|[Ss]even|[Ee]ight|[Nn]ine|[Tt]en|[Ff]irst|[Ss]econd|[Tt]hird|[Ff]ourth|[Ff]ifth|[Bb]oth|[Aa]ll|[Ss]everal))(?=\s\S)\s/g : /(^|[\s(\u00A0\u2060„])((?:[Kk]ét|[Hh]árom|[Nn]égy|[Öö]t|[Hh]at|[Hh]ét|[Nn]yolc|[Kk]ilenc|[Tt]íz|[Hh]úsz|[Ss]záz|[Ee]zer|[Ee]lső|[Mm]ásodik|[Hh]armadik|[Nn]egyedik|[Öö]tödik|[Hh]atodik|[Hh]etedik|[Nn]yolcadik|[Kk]ilencedik|[Tt]izedik|[Mm]indkét|[Mm]indhárom|[Nn]éhány|[Ee]gyik|[Kk]ettő|[Hh]armincnyolc|[Nn]egyven|[Hh]etven))(?=\s\S)\s/g;
  function textPass(s) {
    if (!/[ \-–·]/.test(s)) return s;
    // ezres tagolás
    s = s.replace(/(^|[^\d,.])(\d{1,3}) (\d{3})(?!\d)/g, '$1$2' + NNB + '$3');
    // operátorok
    // szavak közötti nyíllánc: a nyíl a következő szóhoz tapad, előtte törhet a sor
    s = s.replace(/([\p{L}\u00AD]{3}[)”]?) → (?=[(„]?[\p{L}\u00AD]{3})/gu, '$1 →' + NB);
    s = s.replace(/ ([=≤≥≈→←×±<>⇒]) /g, NB + '$1' + NB);
    // sor eleji vagy zárójel utáni relációjel + érték („(≤ 25–30 m)”): a jel nem maradhat a sor végén
    s = s.replace(/(^|[\s(\u00A0„])([≤≥≈<>~±]) (?=[\p{N}\p{L}(])/gu, '$1$2' + NB);
    s = s.replace(/([\p{N}\p{L})\]′″]) ([+−]) (?=[\p{N}\p{L}(])/gu, '$1' + NB + '$2' + NB);
    s = s.replace(/ \/ /g, NB + '/' + NB);
    // a · kettős szerepe
    s = s.replace(/ · (?=(\S+))/g, (m, nxt) => {
      const w = nxt.replace(/^[(„"]/, '');
      if (/^\p{L}{3,}/u.test(w) && !MULT_SYM.test(w)) return m;
      return NB + '·' + NB;
    });
    // azonosítók
    s = s.replace(/(\d)-(\d)/g, '$1' + NBH + '$2');
    s = s.replace(/\b([A-Z]{2,5})-(\d)/g, '$1' + NBH + '$2');
    s = s.replace(/\b(MSZ|EN|ISO|DIN|ASCE|IRC|FprEN|prEN) (?=[A-Z\d])/g, '$1' + NB);
    s = s.replace(/(\S)–(\S)/g, '$1' + WJ + '–' + WJ + '$2');
    // függvénynév + argumentum
    s = s.replace(/\b(tg|ctg|sin|cos|tan|ln|log|exp) /g, '$1' + NB);
    // rövidítések
    s = s.replace(/(\S) ([–—]) /g, '$1' + NB + '$2 ');   /* gondolatjel */
    s = s.replace(/(^|[\s(\u00A0])(pl\.|kb\.|ill\.|ún\.|max\.|min\.|ld\.|vö\.|cca\.|átl\.|ill|ún|kb|e\.g\.|i\.e\.|approx\.|cf\.|No\.|Fig\.) (?=\S)/g, '$1$2' + NB);
    // szám + mértékegység / szó; magában álló szám
    s = s.replace(/(^|[\s(\u00A0\u2060~≈≤≥=<>−+])(\d+(?:[,.]\d+)?\.?%?) (?=\S)/g, '$1$2' + NB);
    s = s.replace(/(^|[\s(\u00A0\u2060~≈≤≥=<>−+])(\d+(?:[,.]\d+)?\.?%?) (?=\S)/g, '$1$2' + NB);
    // névelők, rövid kötőszavak
    for (let i = 0; i < 2; i++) s = s.replace(EN ? /(^|[\s(\u00A0\u2060“‘])(a|an|the|A|An|The|&) (?=\S)/g : /(^|[\s(\u00A0\u2060„])(a|az|A|Az|s|e|egy|Egy|és|És) (?=\S)/g, '$1$2' + NB);
    // betűvel írt számnév + amit számlál
    s = s.replace(NUMW, '$1$2' + NB);
    // utótagos kötőjel (30°-nál, RFA-n, 1173-ban)
    s = s.replace(/([\d°′″%)\]\p{Lu}\u2080-\u2089])-(\p{Ll}{1,6})(?=$|[\s.,;:!?)”\u00A0\u2060])/gu, '$1' + NBH + '$2');
    return s;
  }
  // szövegcsomópontok határán: a névelő / rövid szó / szám ne maradjon a sor végén, ha a következő szó egy másik elemben (pl. <b>) kezdődik
  const SHORTEND = EN ? new RegExp('(^|[\\s(\u00A0\u2060“‘])(a|an|the|A|An|The|e\\.g\\.|i\\.e\\.|approx\\.|\\d+(?:[,.]\\d+)?\\.?%?) $') : new RegExp('(^|[\\s(\u00A0\u2060„])(a|az|A|Az|s|e|egy|Egy|és|És|pl\\.|kb\\.|ill\\.|ún\\.|\\d+(?:[,.]\\d+)?\\.?%?) $');
  function crossPass(nodes) {
    for (let i = 0; i < nodes.length - 1; i++) { const a = nodes[i], b = nodes[i + 1]; const av = a.nodeValue, bv = b.nodeValue; if (!av || !bv) continue;
      if (av.endsWith(' ') && /^\S/.test(bv) && SHORTEND.test(av)) a.nodeValue = av.slice(0, -1) + NB;
      if (/^ [–—] /.test(b.nodeValue) && /\S$/.test(a.nodeValue)) b.nodeValue = NB + b.nodeValue.slice(1);   /* gondolatjel a csomóponthatáron */
      const ms = /^ ([=≤≥≈→←×±<>⇒+−/]) /.exec(b.nodeValue); if (ms && /\S$/.test(a.nodeValue)) b.nodeValue = NB + ms[1] + NB + b.nodeValue.slice(3);
      const me = / ([=≤≥≈→←×±<>⇒+−/]) $/.exec(a.nodeValue); if (me && /^\S/.test(b.nodeValue)) a.nodeValue = a.nodeValue.slice(0, -3) + NB + me[1] + NB; }
  }
  function bindPositions(full, cpl = 70) {
    const bind = new Set();
    const segMax = Math.max(14, Math.min(38, 0.42 * cpl)), parMax = Math.max(10, Math.min(24, 0.30 * cpl));
    const mark = (a, b) => { for (let i = a; i < b; i++) if (full[i] === ' ') bind.add(i); };
    // tagolás · ; – mentén
    const sepRx = / · |; | – /g;
    let last = 0, m, lastSep = '';
    const segs = [];
    while ((m = sepRx.exec(full))) { segs.push([last, m.index, lastSep, m[0]]); last = m.index + m[0].length; lastSep = m[0]; }
    segs.push([last, full.length, lastSep, '']);
    if (segs.length > 1) {
      for (const [a, b, before, after] of segs) {
        const t = full.slice(a, b).trim();
        // felsorolás-tag (· ;) ~38 karakterig; gondolatjel mellett csak rövid címke vagy verdikt
        const dashOnly = (before === ' – ' || before === '') && (after === ' – ' || after === '') && (before || after);
        const lim = dashOnly ? Math.min(22, segMax) : segMax;
        if (t.length > 0 && t.length < lim) mark(a, b);
      }
    }
    // rövid zárójeles rész
    const pr = /\(([^()]{1,30})\)/g;
    while ((m = pr.exec(full))) { if (m[0].length <= parMax) mark(m.index, m.index + m[0].length); }
    // szakkifejezések
    termRx.lastIndex = 0;
    while ((m = termRx.exec(full))) mark(m.index, m.index + m[0].length);
    // címke: érték
    const lv = /(\p{L}[\p{L}\p{N}′_]{1,22}): ([\d−+±≤≥=<>~≈α-ωΑ-Ω]\S{0,9}(?:[ \u00A0][^\s;·]{1,7})?)(?=$|[;,.·)\s])/gu;
    while ((m = lv.exec(full))) { if (m[0].length <= 34) mark(m.index, m.index + m[0].length); }
    return bind;
  }
  function textNodes(root) {
    const out = [];
    const w = document.createTreeWalker(root, NodeFilter.SHOW_TEXT, {
      acceptNode(n) {
        let p = n.parentNode;
        while (p && p !== root) { if (SKIP.has(p.nodeName) || (p.dataset && p.dataset.noguard !== undefined)) return NodeFilter.FILTER_REJECT; p = p.parentNode; }
        return NodeFilter.FILTER_ACCEPT;
      }
    });
    let n; while ((n = w.nextNode())) out.push(n);
    return out;
  }
  let hyph = null;
  const done = new WeakMap();
  function processBlock(el) {
    if (!el.isConnected) return;
    if (el.closest('[data-noguard]')) return;
    const cur = el.textContent;
    if (done.get(el) === cur) return;
    const nodes = textNodes(el);
    for (const n of nodes) { const v = textPass(n.nodeValue); if (v !== n.nodeValue) n.nodeValue = v; }
    crossPass(nodes);
    // blokk-szintű kötés
    const full = nodes.map(n => n.nodeValue).join('');
    // sorhossz karakterben: a doboz szélességéhez igazodó „rövid” határ
    const fs = parseFloat(getComputedStyle(el).fontSize) || 16;
    const cpl = el.clientWidth > 40 ? el.clientWidth / (fs * 0.52) : 70;
    const bind = bindPositions(full, cpl);
    if (bind.size) {
      let off = 0;
      for (const n of nodes) {
        const v = n.nodeValue; let o = '', ch = false;
        for (let i = 0; i < v.length; i++) {
          if (v[i] === ' ' && bind.has(off + i)) { o += NB + WJ; ch = true; } else o += v[i];
        }
        off += v.length;
        if (ch) n.nodeValue = o;
      }
    }
    if (hyph && el.matches(HYPH)) {
      for (const n of textNodes(el)) {
        if (n.parentElement && n.parentElement.closest(NOHY) && n.parentElement.closest(NOHY) !== el) continue;
        const parts = n.nodeValue.split(/( )/);
        let ch = false;
        for (let i = 0; i < parts.length; i += 2) {
          const t = parts[i];
          if (!t || !/\p{L}{6,}/u.test(t)) continue;
          const clean = t.replace(/\u00AD/g, '');
          let h;
          if (t.includes(WJ)) {
            // 16 karakternél hosszabb kötött csoport: csak az utolsó szava választható el
            const vis = clean.replace(/[\u2060]/g, '');
            if (vis.length <= 16) continue;
            const k = Math.max(clean.lastIndexOf('\u00A0'), clean.lastIndexOf(WJ));
            const tail = clean.slice(k + 1);
            if (!/\p{L}{6,}/u.test(tail)) continue;
            h = clean.slice(0, k + 1) + hyph(tail);
          } else h = hyph(clean);
          if (h !== t) { parts[i] = h; ch = true; }
        }
        if (ch) n.nodeValue = parts.join('');
      }
    }
    done.set(el, el.textContent);
  }
  let obs = null, pend = new Set(), sched = false;
  function run(root = document.body) {
    const set = new Set();
    if (root.matches && root.matches(BLOCK)) set.add(root);
    $$(BLOCK, root).forEach(e => set.add(e));
    if (obs) obs.disconnect();
    set.forEach(processBlock);
    if (obs) { obs.takeRecords(); observe(); }
  }
  function observe() { obs.observe(document.body, { childList: true, subtree: true, characterData: true }); }
  function flush() {
    sched = false;
    const roots = Array.from(pend); pend.clear();
    if (obs) obs.disconnect();
    for (const r of roots) {
      if (!r.isConnected) continue;
      const blk = r.closest ? r.closest(BLOCK) : null;
      if (blk) processBlock(blk);
      if (r.querySelectorAll) $$(BLOCK, r).forEach(processBlock);
    }
    if (obs) { obs.takeRecords(); observe(); }
  }
  function start() {
    run();
    obs = new MutationObserver(recs => {
      for (const r of recs) {
        const t = r.type === 'characterData' ? r.target.parentElement : r.target;
        if (t) pend.add(t);
      }
      if (!sched) { sched = true; requestAnimationFrame(flush); }
    });
    observe();
    // Hyphenopoly
    const H = window.Hyphenopoly;
    if (H && H.hyphenators && H.hyphenators[EN ? 'en-gb' : 'hu']) {
      H.hyphenators[EN ? 'en-gb' : 'hu'].then(fn => { hyph = s => fn(s); const all = $$(HYPH); all.forEach(e => done.delete(e)); run(); }).catch(() => {});
    }
  }
  // vászonra szánt szöveg őrzése
  function text(s, cpl = 60) {
    let v = textPass(s);
    const bind = bindPositions(v, cpl);
    if (bind.size) v = Array.from(v).map((c, i) => (c === ' ' && bind.has(i)) ? NB + WJ : c).join('');
    return v;
  }
  return { start, run, text, textPass };
})();

window.GUARD = GUARD;
try { GUARD.start(); } catch (e) { console.error('Formázás-őr hiba', e); }

/* Balra zárt tartalék: ha egy sorkizárt dobozban (keskeny kártya) feltűnő lyuk marad, a blokk balra zárt lesz. */
/* RAG3 – lyukas sorkizárt blokk tartaléka (formázás skill): (1) ha a szép tördelés (text-wrap: pretty) lyukas,
   előbb sima tördeléssel (text-wrap: wrap, .twr) próbálja – a blokk sorkizárt marad; (2) csak ha így is lyukas,
   balra zárt lesz (.rag). Az összetartozó egységek (NBSP/U+2060 kötések) érintetlenek maradnak.
   Idempotens: a döntést szélesség + szöveg szerint megjegyzi, ismételt futáskor nem mér újra. */
const RAG3 = (() => {
  try { const st = document.createElement('style'); st.textContent = '.twr{text-wrap:wrap!important}'; document.head.appendChild(st); } catch (e) {}
  const memo = new WeakMap();
  const sig = (el) => el.textContent;   // a teljes szöveg (az elválasztás után is újramér)
  function bad(el, strict) {
    const fs = parseFloat(getComputedStyle(el).fontSize) || 16; const all = document.createRange(); all.selectNodeContents(el); const rs = all.getClientRects(); if (rs.length < 2) return false;
    let lastTop = -1e9; for (const r of rs) if (r.width && r.top > lastTop) lastTop = r.top; let big = 0, mid = 0;
    // sima tördelésnél (strict): egy nem utolsó, nagyon rövid sor (pl. hosszú, nem törhető képlet előtt) is rossz – a sorokat
    // függőleges átfedés szerint vonjuk össze, így az alsó/felső index nem számít külön sornak; <br>-es blokknál nem vizsgáljuk
    if (strict && !el.querySelector('br')) { const L = []; for (const r of rs) { if (!r.width || !r.height) continue; let l = L.find((q) => Math.min(q.b, r.bottom) - Math.max(q.t, r.top) > 0.5 * Math.min(q.b - q.t, r.height));
      if (!l) L.push({ t: r.top, b: r.bottom, l: r.left, r: r.right }); else { l.t = Math.min(l.t, r.top); l.b = Math.max(l.b, r.bottom); l.l = Math.min(l.l, r.left); l.r = Math.max(l.r, r.right); } }
      L.sort((a, b) => a.t - b.t); for (let i = 0; i < L.length - 1; i++) if (L[i].r - L[i].l < el.clientWidth * 0.35) return true; }
    const w = document.createTreeWalker(el, NodeFilter.SHOW_TEXT); let n;
    while ((n = w.nextNode())) { const t = n.nodeValue; for (let i = 0; i < t.length; i++) { const c = t[i]; if (c !== ' ' && c !== '\u00A0') continue; const r = document.createRange(); r.setStart(n, i); r.setEnd(n, i + 1); const b = r.getBoundingClientRect(); if (!b.width || b.top >= lastTop - 2) continue; if (b.width > fs * 1.15) big++; else if (b.width > fs * 0.9) mid++; } }
    return big > 0 || mid >= 2;
  }
  function check(el) {
    if (!el || !el.isConnected || !el.offsetParent) return;
    const w = el.clientWidth, s = sig(el), m = memo.get(el);
    if (m && m.w === w && m.s === s) { el.classList.toggle('twr', m.res === 'twr'); el.classList.toggle('rag', m.res === 'rag'); return; }
    el.classList.remove('rag', 'twr'); let res = 'ok';
    if (getComputedStyle(el).textAlign === 'justify' && bad(el)) { el.classList.add('twr'); res = 'twr'; if (bad(el, true)) { el.classList.remove('twr'); el.classList.add('rag'); res = 'rag'; } }
    memo.set(el, { w, s, res });
  }
  return { check };
})();

const RAG = (() => {
  const SEL = 'main p, main li, main dd, main figcaption, main .insight, main .expl, main .tf .fb, footer.foot p, .hero p.lead';
  function check(el) { RAG3.check(el); }
  const run = () => document.querySelectorAll(SEL).forEach(e => { if (e.offsetParent) check(e); });
  let tm = 0; const later = (d) => { clearTimeout(tm); tm = setTimeout(run, d); };
  addEventListener('resize', () => later(250)); document.addEventListener('click', () => later(150)); document.addEventListener('input', () => later(300));
  return { run, later };
})();
window.RAG = RAG;
setTimeout(() => RAG.run(), 600);
if (window.Hyphenopoly && Hyphenopoly.hyphenators && Hyphenopoly.hyphenators[EN ? 'en-gb' : 'hu']) Hyphenopoly.hyphenators[EN ? 'en-gb' : 'hu'].then(() => setTimeout(() => RAG.run(), 300)).catch(() => {});

/* fmtjust 2026-12-04: (1) a legalabb haromsoros szovegblokk mindig sorkizart, (2) a relaciojel az ertekehez tapad, (3) a szavak kozotti nyillanc a nyil elott torhet */
(function () {
  if (typeof window === 'undefined' || window.__fmtJust) return; window.__fmtJust = 1;
  var NB = ' ', SHY = '­', doc = document;
  var st = doc.createElement('style');
  st.textContent = 'html body .fj.fj.fj.fj.fj{text-align:justify!important;hyphens:manual;-webkit-hyphens:manual}html body .fj.fj.fj.fj.fj-c{text-align-last:center!important}html body .fj.fj.fj.fj.fj-l{text-align-last:auto!important}html body .fj.fj.fj.fj>.fj-kc{text-align:center!important;text-align-last:center!important}html body .fj.fj.fj.fj>.fj-kl{text-align:left!important;text-align-last:auto!important}';
  (doc.head || doc.documentElement).appendChild(st);
  var SKIP = 'svg,math,.f,script,style,button,select,option,textarea,input,code,pre,table,nav,h1,h2,h3,h4,h5,h6,summary,label,.nojust,[contenteditable]';
  var RE_REL = /(^|[\s( „])([≤≥≈<>~±]) (?=[\p{N}\p{L}(])/gu;
  var RE_ARR = /([\p{L}­]{3}[)”]?)[  ]→[  ](?=[(„]?[\p{L}­]{3})/gu;
  var RE_WORD = /^[(„]?[\p{L}]{6,}[.,;:!?)”]*$/u;
  var hy = null, memo = new WeakMap(), busy = false, dirty = false, timer = 0, lastW = 0;
  function root() { return doc.body; }
  function fixText(n) {
    var s = n.nodeValue, o = s;
    if (/[≤≥≈<>~±] /.test(s)) s = s.replace(RE_REL, '$1$2' + NB);
    if (s.indexOf('→') >= 0) s = s.replace(RE_ARR, '$1 →' + NB);
    if (s !== o) n.nodeValue = s;
  }
  function lines(el, cap) {
    var r = doc.createRange(); r.selectNodeContents(el); var rs = r.getClientRects(), tops = [];
    for (var i = 0; i < rs.length; i++) { var q = rs[i]; if (!q.width || !q.height) continue; var f = false; for (var j = 0; j < tops.length; j++) if (Math.abs(tops[j] - q.top) < q.height * 0.6) { f = true; break; } if (!f) { tops.push(q.top); if (tops.length >= (cap || 3)) return tops.length; } }
    return tops.length;
  }
  function glue(el) {
    var w = doc.createTreeWalker(el, NodeFilter.SHOW_TEXT), n;
    while ((n = w.nextNode())) { var s = n.nodeValue, o = s; if (s.indexOf(' ') < 0) continue;
      s = s.replace(/ ([=\u2264\u2265\u2248\u00D7\u00B1<>]) (?=\S)/g, NB + '$1' + NB).replace(/(\d) (?=[a-zA-Z\u00B5\u00B0%\u2030][\p{L}\u00B2\u00B3\/%]{0,4}(?![\p{L}]))/gu, '$1' + NB);
      if (s !== o) n.nodeValue = s; }
  }
  function hyphenate(el) {
    if (!hy || el.textContent.indexOf(SHY) >= 0) return;
    var w = doc.createTreeWalker(el, NodeFilter.SHOW_TEXT), n, list = [];
    while ((n = w.nextNode())) list.push(n);
    list.forEach(function (n) {
      var p = n.parentElement; if (!p || p.closest('sub,sup,code,.nb,.nw,.f,.formula') || getComputedStyle(p).whiteSpace.indexOf('nowrap') >= 0) return;
      var parts = n.nodeValue.split(' '), ch = false;
      for (var i = 0; i < parts.length; i++) if (RE_WORD.test(parts[i])) { var h = hy(parts[i]); if (h && h !== parts[i]) { parts[i] = h; ch = true; } }
      if (ch) n.nodeValue = parts.join(' ');
    });
  }
  function check(el) {
    if (el.closest(SKIP) || !el.offsetParent) return;
    if (el.closest('.formula,.eq') && /[=\u2264\u2265\u2248]/.test(el.textContent)) return;   /* keplet: marad kozepen */
    var w = el.clientWidth, len = el.textContent.length, m = memo.get(el);
    if (m && m[0] === w && m[1] === len) return; memo.set(el, [w, len]);
    var cs = getComputedStyle(el), fs = parseFloat(cs.fontSize) || 16, lh = parseFloat(cs.lineHeight) || fs * 1.4;
    if (el.offsetHeight < lh * 2.5) { if (el.classList.contains('fj') && lines(el) < 2) el.classList.remove('fj', 'fj-c', 'fj-l'); return; }
    if (el.classList.contains('fj')) return;
    var ta = cs.textAlign; if (ta === 'justify' && !el.classList.contains('rag')) return;
    if (parseInt(cs.fontWeight, 10) >= 600 || fs >= 22 || cs.whiteSpace.indexOf('pre') === 0 || cs.whiteSpace === 'nowrap') return;
    var kids = [], kl = 0;
    for (var c = el.firstElementChild; c; c = c.nextElementSibling) { if (c.tagName === 'BR') continue; var kc = getComputedStyle(c), d = kc.display; if (d.indexOf('inline') === 0 || d === 'contents' || d === 'none') continue; if (kc.position === 'absolute' || kc.position === 'fixed') continue; if (d !== 'block' && d !== 'list-item') return; var k = lines(c, 3); if (k >= 3) return; kl += k; kids.push([c, kc.textAlign]); }
    if (kids.length > 3) return;
    if (lines(el, 3 + kl) < 3 + kl) return;
    kids.forEach(function (q) { q[0].classList.add(q[1].indexOf('center') >= 0 ? 'fj-kc' : q[1] === 'justify' ? 'fj-kj' : 'fj-kl'); });
    el.classList.add('fj', ta.indexOf('center') >= 0 ? 'fj-c' : 'fj-l'); glue(el); hyphenate(el);
  }
  function scan() {
    if (busy) { dirty = true; return; } busy = true; dirty = false; window.__fmtJustBusy = 1;
    var W = doc.documentElement.clientWidth;
    if (lastW && W !== lastW) { memo = new WeakMap(); doc.querySelectorAll('.fj').forEach(function (e) { e.classList.remove('fj', 'fj-c', 'fj-l'); }); }
    lastW = W;
    var w = doc.createTreeWalker(root(), NodeFilter.SHOW_TEXT), seen = new Set(), disp = new Map();
    function isInline(e) { var d = disp.get(e); if (d === undefined) { d = getComputedStyle(e).display.indexOf('inline') === 0; disp.set(e, d); } return d; }
    function step() {
      var t0 = performance.now(), n;
      while ((n = w.nextNode())) {
        if (n.nodeValue.length > 2 && n.nodeValue.trim()) {
          var el = n.parentElement;
          if (el && !el.closest('svg,script,style,textarea,code,pre')) {
            fixText(n);
            while (el && el !== doc.body && isInline(el)) el = el.parentElement;
            if (el && !seen.has(el)) { seen.add(el); check(el); }
          }
        }
        if (performance.now() - t0 > 10) { setTimeout(step, 0); return; }
      }
      busy = false; window.__fmtJustBusy = 0; if (dirty) later(200);
    }
    step();
  }
  function later(ms) { clearTimeout(timer); timer = setTimeout(scan, ms || 250); }
  function start() {
    scan();
    var H = window.Hyphenopoly;
    if (H && H.hyphenators) { var en = (doc.documentElement.lang || 'hu').toLowerCase().indexOf('en') === 0; var pr = H.hyphenators[en ? 'en-gb' : 'hu'] || H.hyphenators[en ? 'en-us' : 'hu']; if (pr && pr.then) pr.then(function (f) { hy = function (s) { return f(s); }; doc.querySelectorAll('.fj').forEach(hyphenate); }).catch(function () {}); }
    try { new MutationObserver(function (recs) {
      var ch = false;
      for (var a = 0; a < recs.length; a++) { var r0 = recs[a]; if (r0.type !== 'attributes') { ch = true; continue; } var t0 = r0.target; if (t0.classList && t0.classList.contains('rag') && !t0.classList.contains('fj')) { memo.delete(t0); check(t0); } }
      if (!ch) return;
      if (busy || recs.length > 40) { later(300); return; }
      var seen = new Set(), k = 0;
      for (var i = 0; i < recs.length; i++) {
        if (recs[i].type === 'attributes') continue; var t = recs[i].target, e = t.nodeType === 1 ? t : t.parentElement; if (!e || !e.isConnected || e.closest('svg,script,style,textarea,code,pre')) continue;
        var w = doc.createTreeWalker(t, NodeFilter.SHOW_TEXT), n = t.nodeType === 3 ? t : w.nextNode();
        while (n) { if (++k > 300) { later(300); return; } if (n.nodeValue.length > 2 && n.nodeValue.trim()) { fixText(n); var el = n.parentElement; while (el && el !== doc.body && getComputedStyle(el).display.indexOf('inline') === 0) el = el.parentElement; if (el && !seen.has(el)) { seen.add(el); check(el); } } n = t.nodeType === 3 ? null : w.nextNode(); }
      }
    }).observe(root(), { childList: true, characterData: true, subtree: true, attributes: true, attributeFilter: ['class'] }); } catch (e) {}
    addEventListener('resize', function () { later(250); });
    addEventListener('load', function () { later(300); });
    doc.addEventListener('click', function () { later(450); }, true);
    if (doc.fonts && doc.fonts.ready) doc.fonts.ready.then(function () { memo = new WeakMap(); later(100); });
  }
  if (doc.readyState === 'loading') doc.addEventListener('DOMContentLoaded', start); else start();
})();
/* /fmtjust */
