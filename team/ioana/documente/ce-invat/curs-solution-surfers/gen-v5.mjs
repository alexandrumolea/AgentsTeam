// v5 (Ioana, 2026-12-11): texte îmbunătățite pentru cursivitate (vocea lui Alex, fără bare oblice și fără repetiții),
// badge-ul de întrebări 1:1 cu cardurile din „Întrebările cu care plec”, butonul LinkedIn → în albastru BEMORE #2B44B8.
// Pornește din gen-v4.mjs; lasă v4-* și capturi/v4-* complet neatinse pentru comparație. Rulare: node gen-v5.mjs
import { writeFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
const AICI = dirname(fileURLToPath(import.meta.url));

// ---------- textul lui Alex (v5, cursiv) ----------
const REFL = {
  lead: 'Merită să construiești mai departe pe drumurile deja începute.',
  intrebare: ['Din ce vrei să faci mai mult?', 'Ce vrei să continui?'],
  text: 'Sunt întrebări pe care nu mi le pun destul de des. Așa ajunge agenda mea să se umple cu oportunități noi și frumoase, în timp ce lucruri prețioase pe care le am deja — și în care am investit mult — încep să se degradeze.',
};
const MODUL = {
  lead: 'Instrumente diverse de coaching pentru schimbarea de perspectivă:',
  tetra: 'o metodă prin care explorăm dilemele pe care le avem noi sau clienții noștri. Orice alegere care pare între două variante are, de fapt, cel puțin patru direcții: A, B, amândouă sau niciuna. Când explorezi fiecare unghi pe îndelete, apar perspective pe care altfel nu le-ai fi văzut.',
  altele: ['Instrumente de team coaching', 'Instrumente de coaching sistemic', 'Practică'],
  conflict: {
    nume: 'Un instrument pentru conflict management',
    text: 'orice conflict poate fi privit din cel puțin patru perspective:',
    lista: [
      'perspectiva ta',
      'perspectiva persoanei cu care ești în conflict',
      'perspectiva cuiva din interiorul sistemului vostru',
      'perspectiva cuiva din exterior (un expert în domeniu, un înțelept)',
    ],
  },
};
const ev = (s, c = '') => `<span class="ev${c ? ' ' + c : ''}">${s}</span>`;
const M = (s) => ({ m: s }); // miezul: ce iese în evidență (bold); devine titlul pliat
// o insight = paragrafe; un paragraf = segmente (text sau {m}); {ul} = listă cu etichetă
const KI = [
  [
    [M('Solution Focused Methodology este în esență și o abordare sistemică.'), ' Explorează dinamicile și interacțiunile dintre oameni și mediul lor.'],
    ['O întrebare de genul: ', ev('„Cum va observa X la tine că s-a schimbat ceva?”'), ' explorează schimbările utile într-o interacțiune.'],
    [ev('„Ce te ajută din jurul tău — din mediu sau din ce fac ceilalți?”'), ' explorează potențialul existent deja în interacțiunile cu mediul și cu ceilalți, pentru a-l conștientiza, recunoaște și crește.'],
    { ul: 'Alte întrebări sistemice:', li: [ev('„Ce vede o persoană din interiorul sistemului? Cum o afectează asta?”')] },
  ],
  [
    [M(ev('„Te înțeleg perfect”', 'nu') + ' nu ajută prea mult când vrei să arăți empatie.'), ' Nu lasă destul respect pentru om și pentru experiența lui unică. Poți înlocui cu ', ev('„Îmi imaginez că este dificil să…”', 'da'), ' sau cu clasicele: ', ev('observ, aud, îmi pare rău că treci prin asta', 'da'), '.'],
  ],
  [
    ['Dacă îi propui trei pași și la unul dintre ei are o reacție viscerală, în loc să insiști să încerce, poți întreba: ', ev('„Ce-ți spune asta?”'), ' sau ', ev('„Ce înseamnă asta pentru tine?”'), ' ', M('Reacția clientului este mai utilă decât metodologia pe care o aveai tu în minte.')],
  ],
  [
    [M('Chiar și ca coach, mă ajută mult să am propriile obiective și să rămân atent la ele.'), ' Mă ajută să mă detașez de obiectivele clientului, fără să pierd din prezență și dedicare. De exemplu, obiectivul meu poate fi să ascult mai profund și să-i las mai mult spațiu — ceva complet firesc într-o sesiune de coaching. Când reușesc asta, simt mai multă putere și încredere, iar clientul simte și el starea asta.'],
  ],
  [
    [M(ev('„Ce te fascinează la munca pe care o faci? Ce te entuziasmează? Ce ți se pare interesant?”') + ' sunt alte întrebări pe care nu mi le pun destul de des.')],
  ],
  [[M('Metoda Solution Focused pornește de la a-ți schimba starea din care acționezi — iar de acolo, acțiunile se nasc mai ușor.')]],
  [[M('Conștientizarea progresului, a resurselor și a capacităților este un nutrient foarte valoros pentru schimbare și creștere.')]],
  [
    [M('Dacă cineva spune că îi este greu, un punct bun de început poate fi să-l întrebăm: ' + ev('„Și cum reușești să faci față acum?”')), ' ', ev('„And how are you coping with this difficult situation?”'), ' (sună și mai bine în engleză). O întrebare care va fi foarte utilă la mesele de Crăciun 🙂'],
  ],
];
// pachetul de întrebări (8 carduri): aceleași întrebări din text; „eu” = cele pe care și le pune Alex sieși
const PACHET = [
  { q: 'Din ce vrei să faci mai mult? Ce vrei să continui?', de: 'Self Reflection', eu: true },
  { q: 'Ce te fascinează la munca pe care o faci? Ce te entuziasmează? Ce ți se pare interesant?', de: 'Key Insight 5', eu: true },
  { q: 'Cum va observa X la tine că s-a schimbat ceva?', de: 'Key Insight 1' },
  { q: 'Ce te ajută din jurul tău — din mediu sau din ce fac ceilalți?', de: 'Key Insight 1' },
  { q: 'Ce vede o persoană din interiorul sistemului? Cum o afectează asta?', de: 'Key Insight 1' },
  { q: 'Ce-ți spune asta?', de: 'Key Insight 3' },
  { q: 'Ce înseamnă asta pentru tine?', de: 'Key Insight 3' },
  { q: 'Și cum reușești să faci față acum?', en: 'And how are you coping with this difficult situation?', de: 'Key Insight 8' },
];

// ---------- piese ----------
function insightPliat(ins, i, deschis) {
  const miez = ins.flatMap((p) => (Array.isArray(p) ? p : [])).find((s) => typeof s === 'object').m;
  const rest = ins.map((p) => {
    if (p.ul) return `<ul class="sub"><li class="et">${p.ul}</li>${p.li.map((x) => `<li>${x}</li>`).join('')}</ul>`;
    const t = p.filter((s) => typeof s === 'string').join('').trim();
    return t ? `<p>${t}</p>` : '';
  }).join('');
  // 1:1 cu cardurile corespunzătoare din „Întrebările cu care plec” (Insight 1 = 3, Insight 3 = 2, Insight 8 = 1)
  const q = PACHET.filter((c) => c.de === `Key Insight ${i + 1}`).length;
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
const kiPliat = `<section class="bloc" aria-labelledby="kiH"><h3 class="cap" id="kiH">Key Insights · ${KI.length}</h3><ol class="acc">${KI.map((x, i) => insightPliat(x, i, i === 0)).join('')}</ol></section>`;
const urmareste = `<section class="urmareste glass-read" aria-label="Cum afli de următoarea">
  <div class="ph"><span class="ph-tag">Linia de final · text: Maria / Clara</span><p>[Placeholder: postez aici, consecvent, insight-urile din drumul meu de creștere.]</p></div>
  <div class="act"><a class="btn" href="#">LinkedIn <span aria-hidden="true">→</span></a><a class="btn ghost" href="#">Instagram</a></div>
</section>`;

// „Întrebările cu care plec”: ordinea reflecția, apoi ideile (1, 3, 8), apoi „Ce te fascinează…” (5)
const PLEC = PACHET.filter((c) => c.de !== 'Key Insight 5').concat(PACHET.filter((c) => c.de === 'Key Insight 5'));
const plec = `<section class="pachet plec" aria-labelledby="pH">
  <div class="p-cap"><h3 class="cap" id="pH">Întrebările cu care plec</h3><div class="p-nav"><span class="nr">1 / ${PLEC.length}</span><button type="button" class="pv" aria-label="Întrebarea anterioară">‹</button><button type="button" class="nx" aria-label="Întrebarea următoare">›</button></div></div>
  <ol class="carti">${PLEC.map((c) => `<li${c.eu ? ' class="eu"' : ''}><span class="qm" aria-hidden="true">?</span><p>„${c.q}”${c.en ? `<span class="en" lang="en">„${c.en}”</span>` : ''}</p><small>${c.de}</small></li>`).join('')}</ol>
</section>`;

// seria: 2 (oct 2026, fără insight-uri încă), 3 (dec 2026), 4 (feb 2027, urmează)
const MOD = [
  { n: 2, luna: 'oct 2026', lung: 'octombrie 2026', f: 'v5-modulul-2.html', fisa: false },
  { n: 3, luna: 'dec 2026', lung: 'decembrie 2026', f: 'v5-modulul-3.html', fisa: true },
  { n: 4, luna: 'feb 2027', lung: 'februarie 2027', f: null },
];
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
    <a class="btn" href="v5-modulul-3.html">Citește modulul 3 <span aria-hidden="true">→</span></a>
  </section>
  ${navJos(2)}
</article>`;

function paginaV5(titlu, main) {
  return `<!doctype html>
<html lang="ro">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover">
<meta name="color-scheme" content="only light">
<title>${titlu} · Real Time Insights · mock-up v5</title>
<link rel="stylesheet" href="assets/site.css">
<link rel="stylesheet" href="assets/curs.css">
<link rel="stylesheet" href="assets/curs-v2.css">
<link rel="stylesheet" href="assets/curs-v3.css">
<link rel="stylesheet" href="assets/curs-v4.css">
<link rel="stylesheet" href="assets/curs-v5.css">
</head>
<body class="page rti-pag rti-una b2 v3 v4 v5">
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

writeFileSync(join(AICI, 'v5-modulul-3.html'), paginaV5('Solution Surfers, modulul 3', M3));
writeFileSync(join(AICI, 'v5-modulul-2.html'), paginaV5('Solution Surfers, modulul 2', M2));
writeFileSync(join(AICI, 'index.html'), `<!doctype html>
<html lang="ro"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1"><meta name="color-scheme" content="only light">
<meta http-equiv="refresh" content="0; url=v5-modulul-3.html"><title>Real Time Insights · fișa de curs v5</title>
<style>body{margin:0;min-height:100vh;display:grid;place-items:center;background:#F6F4FA;color:#14161F;font:400 18px/1.5 system-ui,sans-serif}a{color:#2B44B8}</style></head>
<body><p>Se deschide <a href="v5-modulul-3.html">fișa de curs, v5</a>.</p></body></html>
`);
console.log('ok: v5 (modulul 3, modulul 2, index)');
