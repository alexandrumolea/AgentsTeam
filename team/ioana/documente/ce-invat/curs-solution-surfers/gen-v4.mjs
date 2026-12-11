// v4 (Ioana, 2026-12-11, după răspunsul lui Alex pe v3): modulele ca butoane pe un rând + schema conflictului. node gen-v4.mjs
// Ordinea lui Alex: Self Reflection, Despre ce a fost modulul?, Key Insights (pliate), Întrebările cu care plec.
// Textul lui Alex e identic cu v1 (aceleași date, copiate din gen.mjs).
import { writeFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
const AICI = dirname(fileURLToPath(import.meta.url));

// ---------- textul lui Alex ----------
const REFL = {
  lead: 'Merită să investești în drumurile deja începute / să construiești pe investiția deja făcută.',
  intrebare: ['Din ce vrei să faci mai mult?', 'Ce vrei să continui?'],
  text: 'Sunt întrebări pe care nu mi le adresez suficient de frecvent. Din cauza faptului că nu mi le adresez, agenda mea se umple cu oportunități diverse, frumoase. Consecința negativă este că lucruri prețioase pe care le am, în care am investit, ajung să se degradeze.',
};
const MODUL = {
  lead: 'Instrumente diverse de coaching pentru schimbarea de perspectivă:',
  tetra: 'o metodă pentru a explora dilemele pe care le avem noi sau clienții noștri. Orice potențială alegere între două opțiuni are cel puțin 4 opțiuni de bază: A, B, amândouă sau niciuna. Explorând fiecare unghi pe îndelete, câștigi perspective suplimentare.',
  altele: ['Instrumente de team coaching', 'Instrumente de coaching sistemic', 'Practică'],
  conflict: {
    nume: 'Un instrument pentru conflict management',
    text: 'pentru orice conflict, există cel puțin patru perspective din care poți investiga lucrurile:',
    lista: ['perspectiva ta', 'perspectiva persoanei care este în conflict', 'perspectiva unei persoane care este parte din sistemul vostru', 'perspectiva unei persoane din exteriorul sistemului vostru (poate fi un expert în domeniu, un înțelept)'],
  },
};
const ev = (s, c = '') => `<span class="ev${c ? ' ' + c : ''}">${s}</span>`;
const M = (s) => ({ m: s }); // miezul: ce iese în evidență (bold); în C devine titlul pliat
// o insight = paragrafe; un paragraf = segmente (text sau {m}); {ul} = listă cu etichetă
const KI = [
  [
    [M('Solution Focused Methodology este în esență și o abordare sistemică.'), ' Ea explorează dinamicile / interacțiunile dintre elemente / oameni.'],
    ['O întrebare de genul: ', ev('„Cum va observa X la tine că s-a schimbat ceva?”'), ' explorează schimbările utile într-o interacțiune.'],
    [ev('„Ce te ajută / Ce îți este util din mediu / din ce fac ceilalți?”'), ' explorează potențialul existent deja în interacțiunile cu mediul și cu ceilalți, pentru a-l conștientiza, recunoaște și crește.'],
    { ul: 'Alte întrebări sistemice:', li: [ev('Ce vede o persoană din interiorul sistemului? Cum o impactează pe această persoană?')] },
  ],
  [
    [M(ev('„Te înțeleg perfect”', 'nu') + ' nu este foarte util pentru a transmite empatie cuiva.'), ' Nu demonstrează suficient de mult respect pentru om și experiența lui unică. Poți înlocui cu ', ev('„îmi imaginez că este dificil să...”', 'da'), ', sau cu clasicele: ', ev('observ, aud, îmi pare rău că treci prin asta', 'da'), '.'],
  ],
  [
    ['Dacă există 3 pași pe care îi propui clientului și la unul dintre ei are o reacție viscerală, poți întreba: ', ev('„Ce-ți spune asta?”'), ', ', ev('„Ce însemnătate are asta pentru tine?”'), ' în loc să insiști să încerce. ', M('Este mai utilă reacția pe care o are clientul, decât metodologia pe care o aveai tu în minte.')],
  ],
  [
    [M('Este foarte util pentru mine să am propriile mele obiective, chiar dacă sunt coach, și să mă concentrez pe asta.'), ' Mă ajută în procesul de detașare de la obiectivele clientului și nu-mi ia din prezență și dedicare. De exemplu, obiectivul meu poate fi să ascult mai profund și să-i las mai mult spațiu clientului, obiectiv care este foarte compatibil cu contextul de coaching. Când reușesc asta, mă face să mă simt „empowered”, lucru care îl și inspiră pe client, pentru că simte încrederea pe care mi-o iau eu din faptul că îmi ating propriile obiective.'],
  ],
  [
    [M(ev('„Ce te fascinează la munca pe care o faci? Ce te entuziasmează? Ce ți se pare interesant?”') + ' sunt alte întrebări pe care nu mi le adresez suficient de des.')],
  ],
  [[M('Metoda Solution Focused se concentrează pe a-ți schimba starea din care acționezi și, în consecință, acțiunile se pot naște mai ușor.')]],
  [[M('Conștientizarea progresului, resurselor, capacităților este un nutrient foarte valoros pentru schimbare și creștere.')]],
  [
    [M('Dacă cineva spune că îi este greu, un punct bun de început poate fi să-i adresăm întrebarea: ' + ev('„Și cum reușești să faci față acum?”')), ' ', ev('„And how are you coping with this difficult situation?”'), ' (sună și mai bine în engleză). O întrebare care va fi foarte utilă la mesele de Crăciun 🙂'],
  ],
];
// pachetul de întrebări (B): aceleași întrebări, scoase din text, în ordinea în care apar; „eu” = cele pe care și le pune Alex sieși
const PACHET = [
  { q: 'Din ce vrei să faci mai mult? Ce vrei să continui?', de: 'Self Reflection', eu: true },
  { q: 'Ce te fascinează la munca pe care o faci? Ce te entuziasmează? Ce ți se pare interesant?', de: 'Key Insight 5', eu: true },
  { q: 'Cum va observa X la tine că s-a schimbat ceva?', de: 'Key Insight 1' },
  { q: 'Ce te ajută / Ce îți este util din mediu / din ce fac ceilalți?', de: 'Key Insight 1' },
  { q: 'Ce vede o persoană din interiorul sistemului? Cum o impactează pe această persoană?', de: 'Key Insight 1' },
  { q: 'Ce-ți spune asta?', de: 'Key Insight 3' },
  { q: 'Ce însemnătate are asta pentru tine?', de: 'Key Insight 3' },
  { q: 'Și cum reușești să faci față acum?', en: 'And how are you coping with this difficult situation?', de: 'Key Insight 8' },
];

// ---------- piese ----------
const seg = (s) => (typeof s === 'string' ? s : `<b class="miez">${s.m}</b>`);
const scurt = (ins) => ins.length === 1 && Array.isArray(ins[0]) && ins[0].length === 1 && ins[0][0].m && !ins[0][0].m.includes('class="ev');
function insightPlin(ins) {
  if (scurt(ins)) return `<li><p class="scurt">${ins[0][0].m}</p></li>`;
  return '<li><div>' + ins.map((p) => (p.ul ? `<ul class="sub"><li class="et">${p.ul}</li>${p.li.map((x) => `<li>${x}</li>`).join('')}</ul>` : `<p>${p.map(seg).join('')}</p>`)).join('') + '</div></li>';
}
const nrIntrebari = (ins) => JSON.stringify(ins).split('?').length - 1;
function insightPliat(ins, i, deschis) {
  const miez = ins.flatMap((p) => (Array.isArray(p) ? p : [])).find((s) => typeof s === 'object').m;
  const rest = ins.map((p) => {
    if (p.ul) return `<ul class="sub"><li class="et">${p.ul}</li>${p.li.map((x) => `<li>${x}</li>`).join('')}</ul>`;
    const t = p.filter((s) => typeof s === 'string').join('').trim();
    return t ? `<p>${t}</p>` : '';
  }).join('');
  const q = (rest.match(/\?/g) || []).length;
  const n = `<span class="n">${i + 1}</span>`;
  if (!rest) return `<li><div class="plin">${n}<span><b>${miez}</b></span><span></span></div></li>`;
  return `<li><details${deschis ? ' open' : ''}><summary>${n}<span><b>${miez}</b>${q ? `<br><span class="q-nr"><i>?</i>${q === 1 ? 'o întrebare' : q + ' întrebări'}</span>` : ''}</span></summary><div class="corp-a">${rest}</div></details></li>`;
}
const reflectie = (cls = '') => `<section class="refl${cls}" aria-labelledby="reflH">
  <p class="cap">Self Reflection</p>
  <h3 class="titlu-r" id="reflH">${REFL.lead}</h3>
  <p class="mare"><span>„${REFL.intrebare[0]}</span><span>${REFL.intrebare[1]}”</span></p>
  <p>${REFL.text}</p>
</section>`;
const romb = `<div class="romb" aria-hidden="true"><svg viewBox="0 0 200 170"><path d="M24 85 L100 15 L176 85 L100 155 Z"/><circle cx="100" cy="85" r="5"/></svg><span class="a">A</span><span class="b">B</span><span class="amb">amândouă</span><span class="nic">niciuna</span></div>`;
const sistem = `<div class="sistem" aria-hidden="true"><svg viewBox="0 0 324 310"><circle class="gr" cx="128" cy="128" r="112"/><path class="tens" d="M99 112 H133"/></svg>
  <span class="et-s">sistemul vostru</span>
  <span class="p tu">tu</span><span class="p cf">persoana<br>în conflict</span><span class="p sis">cineva<br>din sistem</span>
  <span class="p ext">din exterior</span><span class="ext-n">un expert în domeniu,<br>un înțelept</span></div>`;
const despreModul = `<section class="bloc" aria-labelledby="modH">
  <h3 class="cap" id="modH">Despre ce a fost modulul?</h3>
  <p class="intro">${MODUL.lead}</p>
  <div class="tetra">${romb}<div class="t-txt"><p><b>Tetralema:</b> ${MODUL.tetra}</p></div></div>
  <div class="tetra conflict">${sistem}<div class="t-txt"><p><b>${MODUL.conflict.nume}:</b> ${MODUL.conflict.text}</p><ul>${MODUL.conflict.lista.map((x) => `<li>${x}</li>`).join('')}</ul></div></div>
  <ul class="unelte">${MODUL.altele.map((s) => `<li>${s}</li>`).join('')}</ul>
</section>`;
const kiPlin = `<section class="bloc" aria-labelledby="kiH"><h3 class="cap" id="kiH">Key Insights</h3><ol class="ki">${KI.map(insightPlin).join('')}</ol></section>`;
const kiPliat = `<section class="bloc" aria-labelledby="kiH"><h3 class="cap" id="kiH">Key Insights · ${KI.length}</h3><ol class="acc">${KI.map((x, i) => insightPliat(x, i, i === 0)).join('')}</ol></section>`;
const disc = `<span class="disc-curs t-coaching mare disc-mod" aria-hidden="true"><b>3</b><small>modulul</small></span>`;
const eyebrow = (scurt = false) => `<p class="eyebrow">Curs · Coaching · ${scurt ? '9–11 dec 2026' : '9–11 decembrie 2026'} <span class="ciorna">Ciornă</span></p>`;
const pachet = `<section class="pachet" aria-labelledby="pH">
  <div class="p-cap"><h3 class="cap" id="pH">Ia întrebările cu tine</h3><div class="p-nav"><span class="nr">1 / ${PACHET.length}</span><button type="button" class="pv" aria-label="Întrebarea anterioară">‹</button><button type="button" class="nx" aria-label="Întrebarea următoare">›</button></div></div>
  <ol class="carti">${PACHET.map((c) => `<li${c.eu ? ' class="eu"' : ''}><span class="qm" aria-hidden="true">?</span><p>„${c.q}”${c.en ? `<span class="en" lang="en">„${c.en}”</span>` : ''}</p><small>${c.de}</small></li>`).join('')}</ol>
</section>`;
const urmareste = `<section class="urmareste glass-read" aria-label="Cum afli de următoarea">
  <div class="ph"><span class="ph-tag">Linia de final · text: Maria / Clara</span><p>[Placeholder: postez aici, consecvent, insight-urile din drumul meu de creștere.]</p></div>
  <div class="act"><a class="btn" href="#">LinkedIn <span aria-hidden="true">→</span></a><a class="btn ghost" href="#">Instagram</a></div>
</section>`;


// ---------- v2 ----------
// „Întrebările cu care plec”: textul lui, neschimbat; ordinea: reflecția, apoi ideile (1, 3), apoi „Ce te fascinează…” (5)
const PLEC = PACHET.filter((c) => c.de !== 'Key Insight 5').concat(PACHET.filter((c) => c.de === 'Key Insight 5'));
const plec = `<section class="pachet plec" aria-labelledby="pH">
  <div class="p-cap"><h3 class="cap" id="pH">Întrebările cu care plec</h3><div class="p-nav"><span class="nr">1 / ${PLEC.length}</span><button type="button" class="pv" aria-label="Întrebarea anterioară">‹</button><button type="button" class="nx" aria-label="Întrebarea următoare">›</button></div></div>
  <ol class="carti">${PLEC.map((c) => `<li${c.eu ? ' class="eu"' : ''}><span class="qm" aria-hidden="true">?</span><p>„${c.q}”${c.en ? `<span class="en" lang="en">„${c.en}”</span>` : ''}</p><small>${c.de}</small></li>`).join('')}</ol>
</section>`;

// seria: 2 (oct 2026, fără insight-uri încă), 3 (dec 2026), 4 (feb 2027, urmează)
const MOD = [
  { n: 2, luna: 'oct 2026', lung: 'octombrie 2026', f: 'v4-modulul-2.html', fisa: false },
  { n: 3, luna: 'dec 2026', lung: 'decembrie 2026', f: 'v4-modulul-3.html', fisa: true },
  { n: 4, luna: 'feb 2027', lung: 'februarie 2027', f: null },
];
// varianta 1: discul cursului, fără text, + taburi
const discGol = `<span class="disc-curs t-coaching mare doar-b1" aria-hidden="true"><svg viewBox="0 0 28 28" width="30" height="30" aria-hidden="true" focusable="false"><circle cx="14" cy="14" r="9"/><circle cx="14" cy="14" r="3.5"/></svg></span>`;
const taburi = (cur) => `<nav class="taburi v2 doar-b1" aria-label="Modulele din serie">${MOD.map((m) =>
  m.n === cur ? `<span class="on" aria-current="page"><span class="w">Modulul&nbsp;</span>${m.n}<span class="dt">&nbsp;· ${m.luna.split(' ')[0]}<span class="an">&nbsp;${m.luna.split(' ')[1]}</span></span></span>`
  : m.f ? `<a href="${m.f}"${m.fisa ? '' : ' class="fara-fisa"'}><span class="w">Modulul&nbsp;</span>${m.n}<span class="dt">&nbsp;· ${m.luna.split(' ')[0]}<span class="an">&nbsp;${m.luna.split(' ')[1]}</span></span>${m.fisa ? '' : '<i class="curand" aria-label="insight-urile vin curând"></i>'}</a>`
  : `<span class="off" aria-disabled="true"><span class="w">Modulul&nbsp;</span>${m.n}<span class="dt">&nbsp;· ${m.luna.split(' ')[0]}<span class="an">&nbsp;${m.luna.split(' ')[1]}</span></span></span>`).join('')}</nav>`;
// varianta 2: fără bilă; numărul modulului stă în drumul dintre module
const statii = (cur) => `<nav class="mod-rand" aria-label="Modulele din serie"><ol>${MOD.map((m, k) => {
  const t = `Modulul ${m.n}<span class="an">&nbsp;· ${m.luna}</span>`;
  const b = m.n === cur ? `<span class="pill on" aria-current="page">${t}</span>`
    : m.f ? `<a class="pill" href="${m.f}">${t}</a>`
    : `<span class="pill off" aria-disabled="true">${t}</span>`;
  return `${k ? '<li class="ln" aria-hidden="true"></li>' : ''}<li>${b}</li>`;
}).join('')}</ol></nav>`;
const navJos = (cur) => {
  const i = MOD.findIndex((m) => m.n === cur), p = MOD[i - 1], u = MOD[i + 1];
  const st = p ? (p.f ? `<a href="${p.f}">‹ Modulul ${p.n} · ${p.lung}</a>` : '<span></span>') : '<span></span>';
  const dr = u ? (u.f ? `<a href="${u.f}" data-dir="1">Modulul ${u.n} · ${u.lung} ›</a>` : `<span class="viitor">Modulul ${u.n} · ${u.lung} · urmează</span>`) : '';
  return `<nav class="f-nav" aria-label="Celelalte module">${st}${dr}</nav>`;
};
const cap = (cur, data) => `<div class="f-sus"><a class="inapoi" href="#">‹ Toate insight-urile</a></div>
  <div class="f-cap">
    <div>
      <p class="eyebrow">Curs · Coaching · Modulul ${cur} · ${data} <span class="ciorna">Ciornă</span></p>
      <h2 id="fisaH">Solution Surfers</h2>
      <p class="sursa">Cursul de coaching PURE</p>
    </div>
  </div>
  ${statii(cur)}`;

const M3 = `<article class="fisa-p glass-read t-coaching" aria-labelledby="fisaH">
  ${cap(3, '9–11 decembrie 2026')}
  ${reflectie()}
  ${despreModul}
  ${kiPliat}
  ${plec}
  ${navJos(3)}
</article>`;
const M2 = `<article class="fisa-p glass-read t-coaching" aria-labelledby="fisaH">
  ${cap(2, 'octombrie 2026')}
  <section class="gol-m" aria-label="Modulul 2">
    <span class="cerc" aria-hidden="true"></span>
    <p class="mare-g">Insight-urile din modulul 2 vin curând.</p>
    <p class="ph-ui">[Text de interfață, de confirmat cu Maria]</p>
    <a class="btn" href="v4-modulul-3.html">Citește modulul 3 <span aria-hidden="true">→</span></a>
  </section>
  ${navJos(2)}
</article>`;

function paginaV2(titlu, main) {
  return `<!doctype html>
<html lang="ro">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover">
<meta name="color-scheme" content="only light">
<title>${titlu} · Real Time Insights · mock-up v4</title>
<link rel="stylesheet" href="assets/site.css">
<link rel="stylesheet" href="assets/curs.css">
<link rel="stylesheet" href="assets/curs-v2.css">
<link rel="stylesheet" href="assets/curs-v3.css">
<link rel="stylesheet" href="assets/curs-v4.css">
</head>
<body class="page rti-pag rti-una b2 v3 v4">
<div class="bg" aria-hidden="true"></div>
<header class="top glass">
  <a class="brand" href="#"><span class="dot" aria-hidden="true"></span><span class="m-long">Alex · Atelier de învățare</span><span class="m-short">Alex · Atelier</span></a>
  <nav class="nav-wide" aria-label="Atelierul"><a href="#">Coaching</a><a href="#">Latest Workshops</a><span class="sep" aria-hidden="true"></span><a href="#">Innovations</a><a href="#" aria-current="page">Real Time Insights</a><span class="sep" aria-hidden="true"></span><a href="#">Despre</a></nav>
  <details class="nav-menu"><summary>Meniu</summary><nav class="glass-read" aria-label="Atelierul"><a href="#">Coaching</a><a href="#">Latest Workshops</a><a href="#">Innovations</a><a href="#" aria-current="page">Real Time Insights</a><a href="#">Despre</a></nav></details>
</header>
<main id="main" class="cont">
${main}
${urmareste}
</main>
<script>
const q = new URLSearchParams(location.search);
if (q.has('cap')) document.body.classList.add('cap-mode');
const r = document.querySelector('.mod-rand ol'), on = r && r.querySelector('.on');
if (r && on && r.scrollWidth > r.clientWidth) r.scrollLeft = on.parentElement.offsetLeft - (r.clientWidth - on.offsetWidth) / 2;
const c = document.querySelector('.carti');
if (c) {
  const nr = document.querySelector('.pachet .nr'), n = c.children.length;
  const pas = () => c.children[1].offsetLeft - c.children[0].offsetLeft;
  document.querySelector('.pachet .nx').onclick = () => c.scrollBy({ left: pas(), behavior: 'smooth' });
  document.querySelector('.pachet .pv').onclick = () => c.scrollBy({ left: -pas(), behavior: 'smooth' });
  c.addEventListener('scroll', () => { nr.textContent = Math.min(n, Math.round(c.scrollLeft / pas()) + 1) + ' / ' + n; }, { passive: true });
}
</script>
</body>
</html>
`;
}

writeFileSync(join(AICI, 'v4-modulul-3.html'), paginaV2('Solution Surfers, modulul 3', M3));
writeFileSync(join(AICI, 'v4-modulul-2.html'), paginaV2('Solution Surfers, modulul 2', M2));
writeFileSync(join(AICI, 'index.html'), `<!doctype html>
<html lang="ro"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1"><meta name="color-scheme" content="only light">
<meta http-equiv="refresh" content="0; url=v4-modulul-3.html"><title>Real Time Insights · fișa de curs v4</title>
<style>body{margin:0;min-height:100vh;display:grid;place-items:center;background:#F6F4FA;color:#14161F;font:400 18px/1.5 system-ui,sans-serif}a{color:#2B44B8}</style></head>
<body><p>Se deschide <a href="v4-modulul-3.html">fișa de curs, v4</a>.</p></body></html>
`);
console.log('ok: v4 (modulul 3, modulul 2, index)');
