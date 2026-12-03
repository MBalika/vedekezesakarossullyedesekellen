/* ===== Teszt és fogalomtár: rendező játék, fogalomtár ===== */
(function teszt() {
  const { $, $$, EN } = window.U;
  // elem-készítő: h('div', { class: 'x', html: '…' }, gyerek, …)
  const h = (tag, attrs = {}, ...kids) => { const e = document.createElement(tag); for (const k in attrs) { const v = attrs[k]; if (v == null || v === false) continue; if (k === 'html') e.innerHTML = v; else if (v === true) e.setAttribute(k, ''); else e.setAttribute(k, v); } kids.forEach((c) => { if (c != null) e.append(c); }); return e; };

  /* ---------- rendező játék: jó döntés vagy hiba? ---------- */
  const SRT = [
    { k: 'j', t: 'Szélesebb alap, ha a puha agyag alatt homok van', e: 'A eset: a szélesebb alap a feszültség egy részét a mélyebben fekvő, kevésbé összenyomódó homokra közvetíti (1/A).' },
    { k: 'r', t: 'Szélesebb alap, ha a homok alatt puha agyag van', e: 'B eset: szélesítéskor a lejjebb fekvő puha agyag kap nagyobb feszültséget, a süllyedés akár nőhet is (1/A).' },
    { k: 'j', t: 'Pinceszint, ha pár méterrel lejjebb jobb réteg van', e: 'Az alapsík jobb rétegre kerülhet, és a kiemelt föld tehermentesíti az altalajt – ez a kompenzált alapozás elve (1/B).' },
    { k: 'r', t: 'Talajcsere talajvíz alatt', e: 'Talajvíz alatt a cseretalaj nem tömöríthető megfelelően – a talajcsere általában csak talajvíz felett végezhető (1/C).' },
    { k: 'j', t: 'Mélytömörítés laza homokban, feltöltésben', e: 'A vibroflotáció laza szemcsés talajok, feltöltések tömörítésére való; kb. 10–12 % finomszem-tartalom fölött már nem hatékony (2/A).' },
    { k: 'r', t: 'Dinamikus tömörítés egy meglévő épület mellett', e: 'A 6–30 t-s ejtősúly erős rezgést kelt – épületek közelében nem alkalmazható (2/B).' },
    { k: 'j', t: 'Kőtömzs nagyon puha, szerves talajban', e: 'A bedöngölt szemcsés anyag tömöríti a puha altalajt, és Ø 2,0–3,5 m-es teherbíró tömzsök alakulnak ki (2/C).' },
    { k: 'r', t: 'Cementbesajtolás finom homokba, iszapba', e: 'A cement szemcséi nem jutnak be a finom pórusokba: cementtel csak 0,8–1 mm-nél durvább talaj injektálható (3/A).' },
    { k: 'j', t: 'Talajtömörítő injektálás iszapos, agyagos talajban', e: 'A sűrű habarcsgömbök kiszorítják és tömörítik a környező talajt, ezért finom szemcsés talajban is alkalmazható (3/B).' },
    { k: 'r', t: 'Tömegstabilizáció a puha terület közepéről indítva', e: 'A stabilizálást mindig állékony területről kell kezdeni – a géplánc maga előtt haladva stabilizálja a talajt (3/F).' },
    { k: 'j', t: 'Előterhelés függőleges drénekkel', e: 'A drének lerövidítik a pórusvíz útját: a konszolidáció, így a kivárási idő is rövidebb (4/A).' },
    { k: 'r', t: 'Merev csomópontú keret kitöltő falazattal, süllyedésre gyanús területen', e: 'A merev kapcsolatokban többlet-igénybevétel ébred, és a rideg falazat is megreped – lehetőleg statikailag határozott szerkezet kell (4/B).' },
    { k: 'j', t: 'Süllyedési hézag az eltérően terhelt épületrészek között', e: 'A hosszú, különbözőképpen terhelt részek így egymástól függetlenül süllyedhetnek (4/B).' },
    { k: 'r', t: 'A süllyedésre érzékeny részek építése minél korábban', e: 'Fordítva: a süllyedésre érzékeny szerkezeti részeket lehetőleg minél később építjük meg (4/C).' },
  ];
  function initSorter() {
    const host = $('#srt'); if (!host) return;
    const shuffle = (a) => { for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };
    const score = h('span', { class: 'srt-score' });
    const bSol = h('button', { type: 'button', class: 'chip' }, 'Megoldás'), bRe = h('button', { type: 'button', class: 'chip' }, '↺ Újrakezdés');
    const pool = h('div', { class: 'srt-pool', 'aria-label': 'Besorolásra váró helyzetek' });
    const mkBin = (k, t, sub) => h('div', { class: 'srt-bin', role: 'button', tabindex: '0', 'data-k': k }, h('div', { class: 'srt-bin-h', html: `<b>${t}</b><small>${sub}</small>` }), h('div', { class: 'srt-bin-l' }));
    const binJ = mkBin('j', 'Jó döntés', 'csökkenti a káros süllyedést'), binR = mkBin('r', 'Hiba', 'nem hat, vagy ront');
    const fb = h('div', { class: 'srt-fb', 'aria-live': 'polite' });
    host.classList.add('srt');
    host.append(h('div', { class: 'srt-bar' }, score, h('span', { class: 'srt-sp' }), bSol, bRe), pool, h('div', { class: 'srt-bins' }, binJ, binR), fb);
    const bins = [binJ, binR];
    let st, sel = null;
    const upd = () => { score.innerHTML = `Besorolva: <b>${st.done}/${SRT.length}</b> · elsőre jó: <b>${st.first}</b>`; };
    const select = (i) => { sel = i; $$('.srt-chip', pool).forEach((c) => c.classList.toggle('sel', +c.dataset.i === i)); bins.forEach((b) => b.classList.toggle('armed', i !== null)); };
    const binAt = (x, y) => bins.find((b) => { const r = b.getBoundingClientRect(); return x >= r.left && x <= r.right && y >= r.top && y <= r.bottom; }) || null;
    const place = (i, k, quiet) => {
      const it = SRT[i], c = $(`.srt-chip[data-i="${i}"]`, host); if (!c || c.classList.contains('placed')) return;
      if (it.k === k) {
        if (!st.tried.has(i) && !quiet) st.first++;
        st.done++; c.classList.remove('sel'); c.classList.add('placed');
        $('.srt-bin-l', k === 'j' ? binJ : binR).append(c);
        if (!quiet) { fb.dataset.s = 'ok'; fb.innerHTML = `<b>✓ ${it.t}</b>${it.e}`; }
      } else {
        st.tried.add(i); c.classList.remove('bad'); void c.offsetWidth; c.classList.add('bad');
        fb.dataset.s = 'bad'; fb.innerHTML = `<b>✗ Nem egészen – ${it.t}</b>${it.e}`;
      }
      select(null); upd();
      if (st.done === SRT.length && !quiet) { fb.dataset.s = 'done'; fb.innerHTML = `<b>Kész!</b>Mind a ${SRT.length} helyzetet besoroltad, ebből ${st.first} elsőre sikerült.`; }
    };
    const chip = (i) => {
      const c = h('button', { type: 'button', class: 'srt-chip', 'data-i': i, html: SRT[i].t });
      let drag = null;
      c.addEventListener('pointerdown', (e) => { if (c.classList.contains('placed')) return; drag = { x: e.clientX, y: e.clientY, on: false }; try { c.setPointerCapture(e.pointerId); } catch (x) { /* */ } });
      c.addEventListener('pointermove', (e) => {
        if (!drag) return; const dx = e.clientX - drag.x, dy = e.clientY - drag.y;
        if (!drag.on && Math.hypot(dx, dy) > 6) { drag.on = true; c.classList.add('drag'); select(null); }
        if (drag.on) { c.style.transform = `translate(${dx}px, ${dy}px)`; const b = binAt(e.clientX, e.clientY); bins.forEach((x) => x.classList.toggle('hover', x === b)); }
      });
      c.addEventListener('pointerup', (e) => {
        if (!drag) return; const was = drag.on; drag = null; c.classList.remove('drag'); c.style.transform = ''; bins.forEach((x) => x.classList.remove('hover'));
        if (c.classList.contains('placed')) return;
        if (was) { const b = binAt(e.clientX, e.clientY); if (b) place(i, b.dataset.k); } else select(sel === i ? null : i);
      });
      c.addEventListener('pointercancel', () => { drag = null; c.classList.remove('drag'); c.style.transform = ''; });
      c.addEventListener('keydown', (e) => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); if (!c.classList.contains('placed')) select(sel === i ? null : i); } });
      return c;
    };
    bins.forEach((b) => {
      const go = () => { if (sel !== null) place(sel, b.dataset.k); };
      b.addEventListener('click', go);
      b.addEventListener('keydown', (e) => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); go(); } });
    });
    const reset = () => {
      st = { first: 0, done: 0, tried: new Set() }; sel = null;
      pool.innerHTML = ''; bins.forEach((b) => { $('.srt-bin-l', b).innerHTML = ''; b.classList.remove('armed'); });
      shuffle(SRT.map((x, i) => i)).forEach((i) => pool.append(chip(i)));
      fb.dataset.s = ''; fb.innerHTML = '<b>Kezdd el!</b>Húzd a kártyákat a megfelelő dobozba – vagy koppints egy kártyára, majd a dobozra.';
      upd();
    };
    bRe.addEventListener('click', reset);
    bSol.addEventListener('click', () => { SRT.forEach((it, i) => place(i, it.k, true)); fb.dataset.s = 'done'; fb.innerHTML = '<b>Megoldás</b>Minden helyzet a helyére került. Az Újrakezdés gombbal újra próbálhatod.'; });
    reset();
  }

  /* ---------- fogalomtár ---------- */
  const TOPICS = [
    { k: '0', t: 'Alapok', c: 'sky' },
    { k: '1', t: 'Alapozás átalakítása', c: 'teal' },
    { k: '2', t: 'Mechanikai tömörítés', c: 'amber' },
    { k: '3', t: 'Injektálás, szilárdítás', c: 'violet' },
    { k: '4', t: 'Tervezői eszközök', c: 'coral' },
  ];
  // go: a cél azonosítója; open: a megnyitandó fül (csoport:fül); inj: az injektálási módszer sorszáma
  const GL = [
    // alapok
    { k: '0', t: 'Talajszilárdítás', go: 'tomorites', d: 'Az alap alatti, a süllyedés szempontjából veszélyes talajok tulajdonságainak mesterséges javítása – idegen anyag bejuttatásával és/vagy a talaj tömörítésével.' },
    { k: '0', t: 'Határmélység', go: 'talpnyomas', d: 'Az a mélység, ameddig a többletfeszültség okozta összenyomódást figyelembe vesszük: a hazai gyakorlatban ahol Δσ<sub>z</sub> = σ<sub>g</sub>/5. A szélesebb alap alatt mélyebbre ér.' },
    { k: '0', t: 'Többletfeszültség – p<sub>0</sub>', go: 'talpnyomas', d: 'A talpfeszültség és az alapsíkon működő geosztatikus feszültség különbsége: p<sub>0</sub> = σ<sub>talp</sub> − σ<sub>g</sub>. Ez okozza az összenyomódást – a földkiemelés ezért csökkenti.' },
    { k: '0', t: 'Kany-féle feszültségszámítás', go: 'talpnyomas', d: 'A sávalap alatti függőleges többletfeszültség a karakterisztikus pont alatti szorzókkal: Δσ<sub>z</sub> = p<sub>0</sub> · k(z/B). Az oldal ábrái ezzel számolnak.' },
    { k: '0', t: 'Feszültséghagyma', go: 'szim3d', d: 'Az azonos többletfeszültségű pontokat összekötő, hagyma alakú felület az alap alatt. A 3D szimulátorban kapcsolható; a szélesebb alap alatt mélyebbre nyúlik.' },
    { k: '0', t: 'Ödométeres modulus – E<sub>oed</sub>', go: 'szim3d', d: 'A talaj összenyomódási modulusa oldalirányú alakváltozás nélkül; a rétegenkénti összegzés: s = Σ Δσ<sub>z</sub> · Δh / E<sub>oed</sub>.' },
    { k: '0', t: 'Süllyedéskülönbség', go: 'attekintes', d: 'Két alappont süllyedésének különbsége – ez torzítja a szerkezetet és repeszti a falakat. Hogy mennyi tűrhető el, azt a Síkalapok süllyedésszámítása tananyag mutatja be.' },
    // 1. alapozás átalakítása
    { k: '1', t: 'Kisebb talpnyomás', go: 'talpnyomas', d: 'Nagyobb alapfelület, kisebb talpfeszültség. A süllyedés mégsem csökken arányosan: az alaptest nehezebb, és alatta mélyebbre jut a feszültség – nő a határmélység.' },
    { k: '1', t: 'A és B eset', go: 'talpnyomas', d: 'A eset: puha agyag felül, homok alul – a szélesítés hatásos. B eset: homok felül, puha agyag alul – a szélesebb alap alatt az agyag kap nagyobb feszültséget, a süllyedés akár nőhet is.' },
    { k: '1', t: 'Mélyebb alapsík', go: 'alapsik', d: 'Akkor jön szóba, ha pár méteren belül kevésbé összenyomódó, jobb teherbíró réteg van. Nő a takarás és a talajtöréssel szembeni biztonság, az alapszélesség csökkenthető.' },
    { k: '1', t: 'Takarás', go: 'alapsik', d: 'Az alap melletti talaj vastagsága az alapsík fölött. Mélyebb alapsíknál nagyobb, így nő a talajtöréssel szembeni biztonság.' },
    { k: '1', t: 'Pilléralap gerendaráccsal', go: 'alapsik', d: '2–2,5 m-nél mélyebb sávalap már nem gazdaságos: ilyenkor pilléralapozás (vagy kútalapozás) készül, amelyet felül gerendarács köt össze.' },
    { k: '1', t: 'Pince kettős hatása', go: 'alapsik', d: 'Az alapsík mélyebben fekvő teherbíró rétegre kerülhet, és a kiemelt földtömeg súlya tehermentesíti az altalajt.' },
    { k: '1', t: 'Kompenzált alapozás', go: 'alapsik', d: 'Annyi talajt emelnek ki, amennyinek a súlyát az építmény visszapótolja. Ha a kiemelt talaj a nehezebb, kellően merev vb. lemezalappal az építmény gyakorlatilag mozdulatlan.' },
    { k: '1', t: 'Ráfordítás-index', go: 'szim3d', d: 'A 3D szimulátorban a beton és a földmunka összevetése a kiinduló tervvel (= 100): megmutatja, mennyibe kerül a kisebb süllyedés.' },
    { k: '1', t: 'Talajcsere', go: 'talajcsere', d: 'Az alapsík alatti, erősen összenyomódó talaj cseréje homokos kavicsra, zúzottkőre vagy törtbetonra, legfeljebb 30 cm-es rétegekben tömörítve, talajvíz felett; szokásos vastagsága 50–80 cm.' },
    { k: '1', t: 'Teherterjedési szög – ϑ', go: 'tcssim', d: 'A csererétegben a teher ϑ szögben terjed szét, és a réteg alján B + 2·v·tg ϑ szélességen oszlik el – ezért a gödör oldalanként v·tg ϑ-val szélesebb az alapnál.' },
    { k: '1', t: 'Ellenőrzés a csereréteg alján', go: 'talajcsere', d: 'A talajtöréssel szembeni biztonságot a csererétegen és a csereréteg alsó síkja alatti talajon is igazolni kell: σ<sub>2</sub> = P/(B + 2·v·tg ϑ) + γ<sub>1</sub>·v.' },
    { k: '1', t: 'Geotextília, georács', go: 'talajcsere', d: 'Elválasztó és erősítő műanyag réteg: talajcserénél a csereréteg alatt, tömegstabilizációnál a teherelosztó rétegben lehet rá szükség.' },
    // 2. mechanikai tömörítés
    { k: '2', t: 'Mélytömörítés (vibroflotáció)', go: 't-mech', open: 'mech:m1', d: 'A 25–40 cm átmérőjű mélyvibrátor öblítéssel hatol le, majd felhúzás közben kaviccsal töltve tömöríti a talajt. Laza szemcsés talajhoz, feltöltéshez (finomszem-tartalom kb. 10–12 % alatt).' },
    { k: '2', t: 'Mélyvibrátor', go: 't-mech', open: 'mech:m1', d: 'Daruval függesztett rezgéskeltő cső, amely önsúlyánál fogva hatol le a javítandó zóna aljáig; a vibroflotációnál vízbesajtolás (öblítés) segíti.' },
    { k: '2', t: 'Dinamikus tömörítés', go: 't-mech', open: 'mech:m2', d: '6–30 t-s ejtősúly ejtegetése 10–30 m magasból; legfeljebb 6–8 m mélységig hatásos, laza szemcsés összletben és feltöltésben, nagy felületen. Erős rezgés – épületek mellett nem.' },
    { k: '2', t: 'Ménard–Mayne-becslés', go: 't-mech', open: 'mech:m2', d: 'A dinamikus tömörítés hatásmélysége: d ≈ n·√(W·H) (W tonnában, H méterben), n ≈ 0,5 a legtöbb talajra. Becslés – a tényleges mélységet próbatömörítés igazolja.' },
    { k: '2', t: 'Pihentetés', go: 't-mech', open: 'mech:m2', d: 'A dinamikus tömörítés fázisai közötti várakozás. Időtartama a tervezett paraméterek része, az ejtősúly, az ejtési magasság, a raszter és az ejtésszám mellett.' },
    { k: '2', t: 'Kőtömzs', go: 't-mech', open: 'mech:m3', d: 'Ejtegetés közben a súly alá szemcsés anyagot adagolnak, amelyet a döngölőgép a nagyon puha altalajba dolgoz: tömörít, és Ø 2,0–3,5 m-es teherbíró tömzsök alakulnak ki.' },
    { k: '2', t: 'Kavicscölöp (vibrált kőoszlop)', go: 't-mech', open: 'mech:m4', d: 'A kőtömzshöz hasonló, de kisebb átmérőjű (Ø ≈ 0,6–1,0 m) szemcsés oszlopok; csendes, kis vibrációjú eljárás, és függőleges drénként is hat.' },
    { k: '2', t: 'Zsilipes mélyvibrátor', go: 't-mech', open: 'mech:m4', d: 'Alsó adagolású vibrátor: a talajt oldalra kiszorítja, a kavicsot a csúcsán juttatja ki; a behatolást hidraulikus nyomás és sűrített levegő is segíti.' },
    // 3. injektálás, szilárdítás
    { k: '3', t: 'Injektálás', go: 't-inj', open: 'inj:i1', d: 'Kötőanyag bejuttatása a talaj vagy a kőzet pórusaiba, repedéseibe, üregeibe fúrt vagy vert csöveken át. A hézagtérfogat csökkenésével javul a szilárdság és az alakváltozási viselkedés.' },
    { k: '3', t: 'Furatkészítés', go: 't-inj', open: 'inj:i1', d: 'Az injektálás első lépése: béléscsöves ütvefúrás, kanalas vagy vésős fúrás, rotary fúrás, fúrócsövek leverése vagy levibrálása.' },
    { k: '3', t: 'Itatásos injektálás', go: 'injmod', open: 'inj:i1', inj: '0', d: 'Kis nyomással, kis viszkozitású anyaggal tölti ki a hézagokat; a talaj szerkezete és hézagtérfogata nem változik. Szemcsés talajban, durva iszapban.' },
    { k: '3', t: 'Cementbesajtolás', go: 'tablazat', d: 'Cementtej vagy cement + homok habarcs perforált csöveken át (50–100 cm-enként, 7–10 atm), alulról felfelé. Cementtel csak 0,8–1 mm-nél durvább talaj injektálható. (Nagy hézagú feltöltésben viszont felülről lefelé injektálnak, hogy a kiinjektált felső zóna lezárja a felszín felé az utat.)' },
    { k: '3', t: 'Talajtömörítő injektálás', go: 'injmod', open: 'inj:i1', inj: '1', d: 'Sűrű habarcsból szakaszosan, nagyobb nyomáson gömböket képeznek, amelyek kiszorítják és tömörítik a környező talajt; iszapban és agyagban is alkalmazható.' },
    { k: '3', t: 'Kőzet hézagkitöltő injektálás', go: 'injmod', open: 'inj:i1', inj: '2', d: 'A repedezett kőzet repedéshálózatának kitöltése itatásos jelleggel, cementalapú anyaggal: sziklarézsűnél, alagútnál, alap alatti kőzetben, vízzárásra.' },
    { k: '3', t: 'Repesztő/kompenzáló injektálás', go: 'injmod', open: 'inj:i1', inj: '3', d: 'Nagy nyomással, gyorsan kötő anyaggal megrepesztik a talajt, a kialakuló anyaglemezek megemelik. Leggyakrabban alagútépítésnél, süllyedéskompenzálásra, visszaemelésre.' },
    { k: '3', t: 'Üregkitöltő injektálás', go: 'injmod', open: 'inj:i1', inj: '4', d: 'Meglévő üreg – pince, bányajárat, akna – kitöltése gravitációsan vagy kis nyomással, javított cementhabarccsal, duzzadó poliuretán habbal kiegészítve.' },
    { k: '3', t: 'Kétkomponensű műgyanta', go: 'tablazat', d: 'Duzzadó injektálóanyag, amely a talajjal kemény geokompozitot alkot. Homokos, iszapos talajban hatásos, agyagban nem; utólagos megerősítésre használják.' },
    { k: '3', t: 'Tömegstabilizáció', go: 't-inj', open: 'inj:i2', d: 'A talaj helyben átkeverése kötőanyaggal (mész, cement, gipsz, kohósalak) kotróra szerelt keverőfejjel. Tőzegben, puha agyagban, rendszerint legfeljebb 5 m mélyig; mindig állékony területről indul.' },
    { k: '3', t: 'Mélykeverés', go: 't-inj', open: 'inj:i2', d: 'A talaj helyben, kötőanyaggal való keverése. Típusai: az oszlopszerű és a részszerinti keverés, valamint a tömegstabilizáció.' },
    { k: '3', t: 'Keverőfej', go: 't-inj', open: 'inj:i2', d: 'A tömegstabilizáció 1,5 m széles, Ø 0,95 m-es forgó feje a keverőszár alján: egy lépésben ≈ 1,2 m²-t fog át, percenként 0,5–0,8 m³ talajt kever át.' },
    { k: '3', t: 'Teherelosztó réteg', go: 't-inj', open: 'inj:i2', d: 'A stabilizált felület nem rögtön éri el végleges teherbírását: szükség esetén geotextíliából, georácsból és szemcsés anyagból teherelosztó réteg készül rá.' },
    // 4. tervezői eszközök
    { k: '4', t: 'Előterhelés', go: 'eloterheles', d: 'Előzetesen felhordott terheléssel kikényszerítik az altalaj összenyomódásának legalább egy részét; utána a réteg előterheltként viselkedik, a végleges teher alatt jóval kisebb az összenyomódás.' },
    { k: '4', t: 'Függőleges drén', go: 'eloterheles', d: 'A talajba épített szivárgó elem, amely lerövidíti a pórusvíz útját – így gyorsabb a konszolidáció, rövidebb az előterhelés kivárási ideje. A kavicscölöp is így hat.' },
    { k: '4', t: 'Konszolidáció', go: 'plsim', d: 'A telített agyag időben lezajló összenyomódása a pórusvíz kiszivárgásával. A szimulátor lefutása: U(t) = 1 − e<sup>−t/5</sup>, t hónapban.' },
    { k: '4', t: 'Kivárási idő – t<sub>p</sub>', go: 'plsim', d: 'Ameddig az előterhelés a területen marad. Utána a terhet eltávolítják, és csak ezután kerül rá az épület.' },
    { k: '4', t: 'Ballaszt', go: 'eloterheles', d: 'Ideiglenes teher a merev alapszerkezeten. Az El Morónál az épületsúlyig rakták (kavics helyett betontömbök), majd napról napra annyit vettek el, amennyi súly beépült.' },
    { k: '4', t: 'El Moro (Lotería Nacional)', go: 'eloterheles', d: 'José A. Cuevas mexikóvárosi épülete az 1930-as évekből: kompenzált alapozás és ballaszt. A kiemelés után a gödörfenék legfeljebb 127 cm-t emelkedett.' },
    { k: '4', t: 'Statikailag határozott szerkezet', go: 'szerkezet', d: 'Csuklós kapcsolatokkal a pillérek, gerendák, födémek el tudnak fordulni, így süllyedéskülönbségnél sem ébred többlet-igénybevétel. Süllyedésre gyanús területen ez a cél.' },
    { k: '4', t: 'Merev vagy hajlékony szerkezet', go: 'szerkezet', d: 'A szerkezet vagy olyan merev, hogy a süllyedéskülönbségből adódó feszültségeket károsodás nélkül elbírja, vagy olyan hajlékony, hogy az alakváltozásokat károsodás nélkül követi.' },
    { k: '4', t: 'Kitöltő falazat', go: 'szerkezet', d: 'A keretbe épített merev, rideg fal: a keret nyílásának torzulását nem tudja követni, ezért megreped. A csuklós kialakítás ott igazán előnyös, ahol nincs ilyen fal.' },
    { k: '4', t: 'Süllyedési hézag', go: 'tablazat', d: 'Szerkezeti elválasztás a hosszú, különbözőképpen terhelt épületrészek között, hogy egymástól függetlenül süllyedhessenek; a hődilatáció miatt eleve szükséges.' },
    { k: '4', t: 'Hajlékony közműbekötés', go: 'szerkezet', d: 'Nagy süllyedésű építménynél ovális falnyílás, hajlékony vezeték és védőcső – így a vezeték követheti a mozgást.' },
    { k: '4', t: 'Építési sorrend', go: 'sorrend', d: 'A süllyedésre érzékeny szerkezeti részeket minél később építjük meg. Telített agyagon a pórusvíznyomás-növekedés az ütem lassítását diktálja.' },
    { k: '4', t: 'Ütemezett teherfelhordás', go: 'sorrend', d: 'Silóknál, folyadéktároló tartályoknál a teher felhordása szabályozható; hídfőknél a süllyedést a háttöltés építési ideje befolyásolja.' },
    { k: '4', t: 'Mélyalapozás', go: 'melyalap', d: 'Cölöp, résfal: ha síkalapozással meg nem engedhető süllyedések adódnának, sok esetben ez a legegyszerűbb, leggyorsabb és legolcsóbb megoldás.' },
  ];
  function initGloss() {
    const box = $('#gloss'); if (!box) return;
    const norm = (x) => x.replace(/<[^>]+>/g, '').toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, '');
    const top = (k) => TOPICS.find((x) => x.k === k);
    const bar = h('div', { class: 'gl-bar' });
    const inp = h('input', { class: 'gl-in', type: 'search', placeholder: 'Keresés a fogalmak között… (pl. drén, injektálás, határmélység)', 'aria-label': 'Keresés a fogalomtárban' });
    const cnt = h('span', { class: 'gl-cnt' });
    bar.append(inp, cnt);
    const chips = h('div', { class: 'gl-chips', role: 'group', 'aria-label': 'Szűrés módszercsoportra' });
    const dl = h('dl', { class: 'gl-list' });
    let topic = 'all';
    const chip = (k, t, col) => { const b = h('button', { type: 'button', class: k === topic ? 'on' : null, style: col ? `--gc:var(--${col})` : null }, t); b.addEventListener('click', () => { topic = k; $$('button', chips).forEach((x) => x.classList.toggle('on', x === b)); render(); }); chips.append(b); };
    chip('all', 'Mind'); TOPICS.forEach((x) => chip(x.k, x.t, x.c));
    // angolul a névelő (the) nem számít a sorrendben
    const items = GL.map((g) => ({ g, key: norm(g.t).replace(/^the\s+/, '') })).sort((a, b) => a.key.localeCompare(b.key, EN ? 'en' : 'hu')).map(({ g }) => {
      const tp = top(g.k);
      const d = h('div', { class: 'gl-i', style: `--gc:var(--${tp.c})` },
        h('span', { class: 'gl-tp' }, tp.t), h('dt', { html: g.t }),
        h('dd', {}, h('p', { html: g.d }), h('a', { href: '#' + g.go, 'data-open': g.open || null, 'data-inj': g.inj != null ? g.inj : null }, 'Ugrás a fejezethez →')));
      return { d, k: g.k, s: norm(g.t + ' ' + g.d) };
    });
    const none = h('p', { class: 'gl-none', hidden: true }, 'Nincs találat – próbálj rövidebb szórészletet.');
    items.forEach((x) => dl.append(x.d)); dl.append(none);
    const render = () => {
      const q = norm(inp.value.trim()); let n = 0;
      items.forEach((x) => { const on = (topic === 'all' || x.k === topic) && (!q || x.s.includes(q)); if (x.d.hidden === on) x.d.hidden = !on; if (on) n++; });
      const txt = `${n} / ${GL.length} fogalom`; if (cnt.textContent !== txt) cnt.textContent = txt;
      if (none.hidden !== !!n) none.hidden = !!n;
    };
    inp.addEventListener('input', render);
    render();
    box.append(bar, chips, dl);
  }

  /* ---------- más oldalról horgonnyal érkezve: a cél a ragadós fejléc alá kerüljön, akkor is, ha a később felépülő tartalom elmozdítja
     (a fülekre mutató horgonyokat – #kavicscolop … – az app.js kezeli; frissítéskor a keep-pos dönt) ---------- */
  const arrive = () => {
    const id = decodeURIComponent(location.hash.slice(1)); if (!id || id === 'top') return;
    const el = document.getElementById(id); if (!el || !el.closest('main')) return;
    const nav = performance.getEntriesByType && performance.getEntriesByType('navigation')[0];
    if ((nav && nav.type === 'reload') || (window.__keepPos && window.__keepPos.restoring)) return;
    const bar = $('.topbar'); const go = () => scrollTo({ top: Math.max(0, el.getBoundingClientRect().top + scrollY - (bar ? bar.offsetHeight : 0) - 10), behavior: 'instant' });
    const tms = [], EVS = ['wheel', 'touchstart', 'keydown', 'mousedown'];
    const stop = () => { tms.forEach(clearTimeout); EVS.forEach((e) => removeEventListener(e, stop, true)); };
    go(); [250, 700, 1400, 2200, 3300].forEach((ms) => tms.push(setTimeout(go, ms))); tms.push(setTimeout(stop, 3400));
    EVS.forEach((e) => addEventListener(e, stop, { capture: true, passive: true }));
  };

  addEventListener('DOMContentLoaded', () => { initSorter(); initGloss(); requestAnimationFrame(arrive); });
})();
