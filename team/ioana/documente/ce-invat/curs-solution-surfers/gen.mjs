// Generează cele trei direcții ale fișei de CURS (Ioana, 2026-12-11): node gen.mjs
// Un singur loc pentru text: textul lui Alex (Solution Surfers, modulul 3), copiat exact.
// Ce fac eu peste text: îl împart în blocuri și marchez ce iese în evidență (miez = bold, ev = întrebare/frază evidențiată).
import { writeFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
const AICI = dirname(fileURLToPath(import.meta.url));

// ---------- textul lui Alex ----------
const REFL = {
  lead: 'Faptul că merită să investești în drumurile deja începute și să construiești pe investiția deja făcută.',
  intrebare: ['Din ce vrei să faci mai mult?', 'Ce vrei să continui?'],
  text: 'Sunt întrebări pe care nu mi le adresez suficient de mult. Din cauza faptului că nu mi le adresez, agenda mea se umple cu oportunități diverse, frumoase. Consecința negativă însă pentru mine este că lucruri prețioase pe care le am, în care am investit, ajung să se degradeze.',
};
const MODUL = {
  lead: 'Instrumente diverse de coaching pentru schimbarea de perspectivă:',
  tetra: 'o metodă pentru a explora dilemele pe care le avem noi sau clienții noștri. Orice potențială alegere între două opțiuni are cel puțin 4 opțiuni de bază: A, B, amândouă sau niciuna. Explorând fiecare unghi pe îndelete, câștigi perspective suplimentare.',
  altele: ['Instrumente de team coaching', 'Un instrument pentru conflict management', 'Instrumente de coaching sistemic', 'Practică'],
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
    [M(ev('„Te înțeleg perfect”', 'nu') + ' nu este foarte util pentru a empatiza cu cineva.'), ' Nu demonstrează suficient de mult respect pentru om și experiența lui unică. Poți înlocui cu ', ev('„îmi imaginez că este dificil să...”', 'da'), ', sau cu clasicele: ', ev('observ, aud, îmi pare rău că treci prin asta', 'da'), '.'],
  ],
  [
    ['Dacă există 3 pași pe care îi propui clientului și la unul dintre ei are o reacție viscerală, poți întreba: ', ev('„Ce-ți spune asta?”'), ', ', ev('„Ce însemnătate are asta pentru tine?”'), ' în loc să insiști să încerce. ', M('Este utilă simpla reacție, mai mult decât metodologia pe care o aveai tu în minte.')],
  ],
  [
    [M('Este foarte util pentru mine să am propriile mele obiective, chiar dacă sunt coach, și să mă concentrez pe asta.'), ' Mă ajută în procesul de detașare de la obiectivele clientului și nu-mi ia din prezență și dedicare. De exemplu, obiectivul meu poate fi să ascult mai profund și să-i las mai mult spațiu clientului, obiectiv care este foarte compatibil cu contextul de coaching. Când reușesc asta, mă face să mă simt „empowered”, lucru care îl și inspiră pe client, pentru că simte încrederea pe care mi-o iau eu din faptul că îmi ating propriile obiective.'],
  ],
  [
    [M(ev('„Ce te fascinează la munca pe care o faci? Ce te entuziasmează? Ce ți se pare interesant?”') + ' sunt alte întrebări pe care nu mi le adresez suficient de des.')],
  ],
  [[M('Metoda Solution Focused se concentrează pe a-ți schimba starea din care acționezi și, în consecință, acțiunile se pot naște mai ușor.')]],
  [[M('Conștientizarea progresului, resurselor, capacităților este un nutrient foarte valoros pentru schimbare și creștere.')]],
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
  <h3 class="cap" id="reflH">Self Reflection</h3>
  <p class="intro">${REFL.lead}</p>
  <p class="mare"><span>„${REFL.intrebare[0]}</span><span>${REFL.intrebare[1]}”</span></p>
  <p>${REFL.text}</p>
</section>`;
const romb = `<div class="romb" aria-hidden="true"><svg viewBox="0 0 200 170"><path d="M24 85 L100 15 L176 85 L100 155 Z"/><circle cx="100" cy="85" r="5"/></svg><span class="a">A</span><span class="b">B</span><span class="amb">amândouă</span><span class="nic">niciuna</span></div>`;
const despreModul = `<section class="bloc" aria-labelledby="modH">
  <h3 class="cap" id="modH">Despre ce a fost modulul?</h3>
  <p class="intro">${MODUL.lead}</p>
  <div class="tetra">${romb}<div class="t-txt"><p><b>Tetralema:</b> ${MODUL.tetra}</p></div></div>
  <ul class="unelte">${MODUL.altele.map((s) => `<li>${s}</li>`).join('')}</ul>
</section>`;
const kiPlin = `<section class="bloc" aria-labelledby="kiH"><h3 class="cap" id="kiH">Key Insights</h3><ol class="ki">${KI.map(insightPlin).join('')}</ol></section>`;
const kiPliat = `<section class="bloc" aria-labelledby="kiH"><h3 class="cap" id="kiH">Key Insights · 7</h3><ol class="acc">${KI.map((x, i) => insightPliat(x, i, i === 0)).join('')}</ol></section>`;
const disc = `<span class="disc-curs t-coaching mare disc-mod" aria-hidden="true"><b>3</b><small>modulul</small></span>`;
const eyebrow = (scurt = false) => `<p class="eyebrow">Curs · Coaching · ${scurt ? '9–11 dec 2026' : '9–11 decembrie 2026'} <span class="ciorna">Ciornă</span></p>`;
const pachet = `<section class="pachet" aria-labelledby="pH">
  <div class="p-cap"><h3 class="cap" id="pH">Ia întrebările cu tine</h3><div class="p-nav"><span class="nr">1 / ${PACHET.length}</span><button type="button" class="pv" aria-label="Întrebarea anterioară">‹</button><button type="button" class="nx" aria-label="Întrebarea următoare">›</button></div></div>
  <ol class="carti">${PACHET.map((c) => `<li${c.eu ? ' class="eu"' : ''}><span class="qm" aria-hidden="true">?</span><p>„${c.q}”</p><small>${c.de}</small></li>`).join('')}</ol>
</section>`;
const urmareste = `<section class="urmareste glass-read" aria-label="Cum afli de următoarea">
  <div class="ph"><span class="ph-tag">Linia de final · text: Maria / Clara</span><p>[Placeholder: postez aici, consecvent, insight-urile din drumul meu de creștere.]</p></div>
  <div class="act"><a class="btn" href="#">LinkedIn <span aria-hidden="true">→</span></a><a class="btn ghost" href="#">Instagram</a></div>
</section>`;

function pagina(cheie, titlu, main) {
  const dirs = [['a', 'A · Reflecția întâi', 'a-reflectia-intai.html'], ['b', 'B · Caietul', 'b-caietul.html'], ['c', 'C · Harta pliată', 'c-harta-pliata.html']];
  return `<!doctype html>
<html lang="ro">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover">
<meta name="color-scheme" content="only light">
<title>${titlu} · Real Time Insights · mock-up curs</title>
<link rel="stylesheet" href="assets/site.css">
<link rel="stylesheet" href="assets/curs.css">
</head>
<body class="page rti-pag rti-una">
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
<nav class="dir-sw" aria-label="Direcțiile mock-up-ului">${dirs.map(([k, n, f]) => `<a href="${f}"${k === cheie ? ' aria-current="page"' : ''}>${n}</a>`).join('')}</nav>
<script>
if (location.search.includes('cap')) document.body.classList.add('cap-mode');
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

// ---------- A · Reflecția întâi: o coloană, o intrare care crește cu fiecare modul ----------
const A = `<article class="fisa-p glass-read t-coaching" aria-labelledby="fisaH">
  <div class="f-sus"><a class="inapoi" href="#">‹ Toate insight-urile</a></div>
  <div class="f-cap">
    <div>
      ${eyebrow()}
      <h2 id="fisaH">Solution Surfers</h2>
      <p class="sursa">Cursul de coaching PURE</p>
      <ul class="module" aria-label="Modulele"><li class="et">Modulele mele</li><li class="aici"><i aria-hidden="true"></i>3 · decembrie 2026</li><li class="urm"><i aria-hidden="true"></i>4 · februarie 2027</li></ul>
    </div>
    ${disc}
  </div>
  <div class="mod-h"><h3>Modulul 3</h3><span>9–11 decembrie 2026</span></div>
  ${reflectie()}
  ${despreModul}
  ${kiPlin}
  <div class="mod-h"><h3>Modulul 4</h3><span>februarie 2027</span></div>
  <p class="urmeaza"><i aria-hidden="true"></i><span><b>Urmează.</b> Insight-urile de după modulul 4 apar aici, deasupra modulului 3.</span></p>
</article>`;

// ---------- B · Caietul: două coloane, o intrare pe modul, legate în serie; întrebările ca pachet ----------
const B = `<article class="fisa-p glass-read t-coaching lat" aria-labelledby="fisaH">
  <div class="c-st">
    <div class="f-sus"><a class="inapoi" href="#">‹ Toate insight-urile</a></div>
    <div class="f-cap">
      <div>
        ${eyebrow(true)}
        <h2 id="fisaH">Solution Surfers, modulul 3</h2>
        <p class="sursa">Cursul de coaching PURE</p>
      </div>
      ${disc}
    </div>
    <p class="cap serie-et">Seria Solution Surfers</p>
    <ol class="serie" aria-label="Modulele din serie"><li><b>3</b>dec 2026</li><li class="linie" aria-hidden="true"></li><li class="urm"><b>4</b>feb 2027</li></ol>
    ${reflectie()}
  </div>
  <div class="dr-col">
    ${despreModul}
    ${kiPlin}
    ${pachet}
    <nav class="f-nav" aria-label="Alte intrări"><a href="#">‹ Perform Under Pressure</a><span class="viitor">Modulul 4 · februarie 2027</span></nav>
  </div>
</article>`;

// ---------- C · Harta pliată: o coloană, reflecția deschisă, insight-urile pliate; modulele ca taburi ----------
const C = `<article class="fisa-p glass-read t-coaching" aria-labelledby="fisaH">
  <div class="f-sus"><a class="inapoi" href="#">‹ Toate insight-urile</a></div>
  <div class="f-cap">
    <div>
      ${eyebrow()}
      <h2 id="fisaH">Solution Surfers</h2>
      <p class="sursa">Cursul de coaching PURE</p>
    </div>
    ${disc}
  </div>
  <div class="taburi" role="tablist" aria-label="Modulele"><span class="on" role="tab" aria-selected="true">Modulul 3<span class="dt"> · dec 2026</span></span><span class="off" role="tab" aria-disabled="true">Modulul 4<span class="dt"> · feb 2027</span></span></div>
  ${reflectie()}
  ${kiPliat}
  ${despreModul}
</article>`;

writeFileSync(join(AICI, 'a-reflectia-intai.html'), pagina('a', 'A · Reflecția întâi', A));
writeFileSync(join(AICI, 'b-caietul.html'), pagina('b', 'B · Caietul', B));
writeFileSync(join(AICI, 'c-harta-pliata.html'), pagina('c', 'C · Harta pliată', C));
console.log('ok: 3 pagini');
