// Generatorul paginii de comparație „Alignment · elementul viu” (Ioana, 2026-12-02).
// Patru idei noi pentru obiectul viu din primul ecran al paginii Alignment, după feedbackul lui Alex
// („nu e rău”, dar unda „arată prea mult ca o râmă care merge”; vrea variante, ceva viu, organic, immersive).
// Rulare, din rădăcina repo-ului: node team/ioana/documente/alignment-viu/variante-gen.mjs
// Scrie variante.html lângă el. Pagina e un mock-up de sine stătător (artifact privat), nu pagina reală.
//
// Toate scenele sunt doar HTML + SVG + CSS: JS-ul din pagină face doar „Reia” și comutatorul de mișcare,
// deci fiecare scenă poate merge pe site fără script (pagina-html.mjs). Starea finală e stilul de bază al
// fiecărui element; animațiile pornesc din starea de început (fill both). Cu mișcarea oprită
// (animation:none) rămâne singură imaginea de final.
//
// Povestea e aceeași în toate: 0–3 s bariere · 3–6,5 s coach-ul traduce · de la 6,5 s împreună.
import { writeFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const AICI = dirname(fileURLToPath(import.meta.url));
const f = n => +n.toFixed(2);

// ---------- A · Picăturile: SVG, viewBox 800 × 500 ----------
const pietre = [[352, 205, 19], [373, 296, 15], [401, 238, 21], [428, 178, 13], [431, 305, 17], [455, 252, 15]];
const sA = `<svg viewBox="0 0 800 500" aria-hidden="true" focusable="false">
<defs>
<radialGradient id="a-cer" cx=".36" cy=".3" r=".78"><stop offset="0" stop-color="#EAF7FF"/><stop offset=".42" stop-color="#8FD3F7"/><stop offset="1" stop-color="#3C8BE4"/></radialGradient>
<radialGradient id="a-pie" cx=".64" cy=".3" r=".78"><stop offset="0" stop-color="#FFF1E8"/><stop offset=".42" stop-color="#F7B79A"/><stop offset="1" stop-color="#EC7A26"/></radialGradient>
<radialGradient id="a-lav" cx=".5" cy=".32" r=".75"><stop offset="0" stop-color="#F6F2FF"/><stop offset=".5" stop-color="#C8BAF2"/><stop offset="1" stop-color="#9A88E0"/></radialGradient>
<radialGradient id="a-piatra" cx=".38" cy=".32" r=".8"><stop offset="0" stop-color="#FFFFFF"/><stop offset="1" stop-color="#D9D3E8"/></radialGradient>
<filter id="a-goo" filterUnits="userSpaceOnUse" x="0" y="0" width="800" height="500" color-interpolation-filters="sRGB">
<feGaussianBlur in="SourceGraphic" stdDeviation="14" result="b"/>
<feColorMatrix in="b" values="0 0 0 0 0  0 0 0 0 0  0 0 0 0 0  0 0 0 26 -11" result="forma"/>
<feGaussianBlur in="SourceGraphic" stdDeviation="13" result="c"/>
<feColorMatrix in="c" values="1 0 0 0 0  0 1 0 0 0  0 0 1 0 0  0 0 0 4 0" result="cul"/>
<feComposite in="cul" in2="forma" operator="in"/>
</filter>
<filter id="a-moale" filterUnits="userSpaceOnUse" x="0" y="0" width="800" height="500"><feGaussianBlur stdDeviation="22"/></filter>
<filter id="a-luciu" x="-50%" y="-50%" width="200%" height="200%"><feGaussianBlur stdDeviation="5"/></filter>
</defs>
<g filter="url(#a-moale)">
  <g class="a-mers a-A"><g class="a-leagan"><circle cx="310" cy="245" r="136" fill="#8FD3F7" opacity=".45"/><ellipse cx="310" cy="388" rx="96" ry="12" fill="#2B44B8" opacity=".22"/></g></g>
  <g class="a-mers a-B"><g class="a-leagan"><circle cx="490" cy="245" r="136" fill="#F7B79A" opacity=".5"/><ellipse cx="490" cy="388" rx="96" ry="12" fill="#C96A1E" opacity=".2"/></g></g>
  <g class="a-mijloc"><circle cx="400" cy="250" r="70" fill="#B7A6EA" opacity=".5"/></g>
</g>
<g class="a-pietre">${pietre.map(([x, y, r], i) => `<g class="a-piatra" style="--i:${i}"><g class="a-tremur"><circle cx="${x}" cy="${y + 4}" r="${r}" fill="#2B44B8" opacity=".10" filter="url(#a-luciu)"/><circle cx="${x}" cy="${y}" r="${r}" fill="url(#a-piatra)" stroke="#FFFFFF" stroke-width="2"/><circle cx="${x - r * .35}" cy="${y - r * .38}" r="${r * .22}" fill="#FFFFFF" opacity=".9"/></g></g>`).join('')}</g>
<g filter="url(#a-goo)">
  <g class="a-mers a-A"><g class="a-leagan"><g class="a-unduire"><circle cx="310" cy="245" r="108" fill="url(#a-cer)"/></g></g></g>
  <g class="a-mers a-B"><g class="a-leagan"><g class="a-unduire"><circle cx="490" cy="245" r="108" fill="url(#a-pie)"/></g></g></g>
  <g class="a-mijloc"><g class="a-resp"><ellipse cx="400" cy="244" rx="46" ry="76" fill="url(#a-lav)"/></g></g>
</g>
<g class="a-luciri">
  <g class="a-mers a-A"><g class="a-leagan"><g class="a-unduire"><ellipse cx="272" cy="192" rx="38" ry="20" fill="#FFFFFF" opacity=".8" transform="rotate(-28 272 192)" filter="url(#a-luciu)"/><circle cx="258" cy="186" r="7" fill="#FFFFFF"/></g></g></g>
  <g class="a-mers a-B"><g class="a-leagan"><g class="a-unduire"><ellipse cx="528" cy="192" rx="38" ry="20" fill="#FFFFFF" opacity=".75" transform="rotate(28 528 192)" filter="url(#a-luciu)"/><circle cx="542" cy="186" r="7" fill="#FFFFFF"/></g></g></g>
</g>
<g class="a-coach"><circle cx="400" cy="250" r="26" fill="#F28C3B" opacity=".18"/><circle cx="400" cy="250" r="8" fill="#F28C3B" stroke="#C96A1E" stroke-width="2"/></g>
</svg>`;

// ---------- B · Geamul: HTML + CSS, mască animată ----------
const cuvinte = [['nespuse', 38, 30, .3], ['„mereu”', 56, 24, .7], ['etichete', 47, 47, 1.1], ['presupuneri', 60, 62, 1.5], ['„el crede că…”', 36, 70, 1.9], ['„niciodată”', 63, 40, 2.3]];
const stropi = [[12, 20, 1.6, 0], [20, 78, 2.2, 1], [86, 18, 1.8, 0], [92, 70, 2.4, 1], [44, 14, 1.4, 0], [70, 86, 1.6, 0], [30, 50, 1.2, 0], [76, 46, 1.4, 0], [8, 48, 1.2, 0]];
const sfera = cls => `<i class="sfera ${cls}"></i>`;
const sB = `<div class="b-strat b-clar">
  <div class="b-punte"></div>
  <div class="b-p b-p1"><i class="halo h-cer"></i>${sfera('cer')}</div>
  <div class="b-p b-p2"><i class="halo h-pie"></i>${sfera('pie')}</div>
</div>
<div class="b-strat b-abur">
  <div class="b-p b-p1">${sfera('cer')}</div>
  <div class="b-p b-p2">${sfera('pie')}</div>
  <div class="b-ceata"></div>
  ${cuvinte.map(([t, x, y, d]) => `<span class="b-cuv" style="left:${x}%;top:${y}%;--d:${d}s">${t}</span>`).join('')}
  ${stropi.map(([x, y, s, curge]) => `<i class="b-strop${curge ? ' curge' : ''}" style="left:${x}%;top:${y}%;--s:${s}cqw"></i>`).join('')}
</div>`;

// ---------- C · Ecoul: HTML + CSS ----------
const sC = `<div class="c-comun"><i class="c-comun-lum"></i><i class="c-comun-inel"></i></div>
<div class="c-mijloc"></div>
<div class="c-jum c-jum-a"><i class="c-unda u-cer c-u1a"></i></div>
<div class="c-jum c-jum-b"><i class="c-unda u-pie c-u1b"></i></div>
<i class="c-u2"></i>
<div class="c-bariere"><i class="c-b c-b1"></i><i class="c-b c-b2"></i><i class="c-b c-b3"></i></div>
<div class="c-s c-sa"><div class="c-r1"><div class="c-r2">${sfera('cer')}</div></div></div>
<div class="c-s c-sb"><div class="c-r1"><div class="c-r2">${sfera('pie')}</div></div></div>`;

// ---------- D · Orbita comună: CSS 3D ----------
// praful dintre cei doi: poziții în % din scenă; drumul spre centru în cqw (înălțimea scenei = 62,5 cqw)
const praf = [[37, 34, 1.4], [41, 58, 1.1], [44, 40, 1.8], [46, 66, 1.2], [48, 30, 1], [50, 48, 1.5], [52, 62, 1.1], [54, 36, 1.3], [56, 54, 1.7], [58, 42, 1], [60, 66, 1.2], [63, 50, 1.4], [40, 46, 1], [61, 31, 1.1], [45, 52, 1.3], [55, 70, 1]];
const corp = (cls, culoare) => `<div class="d-centru ${cls}"><div class="d-rot"><div class="d-raza"><div class="d-contra"><div class="d-bb">${sfera(culoare)}</div></div></div></div></div>`;
const sD = `<div class="d-praf">${praf.map(([x, y, s], i) => `<i style="left:${x}%;top:${y}%;--s:${s}cqw;--dx:${f(50 - x)}cqw;--dy:${f((50 - y) * .625)}cqw;--i:${i}"></i>`).join('')}</div>
<div class="d-lume"><div class="d-plan d-jos">
  <i class="d-propriu d-pa"></i><i class="d-propriu d-pb"></i>
  <div class="d-inel-rot"><i class="d-inel d-inel-lum"></i><i class="d-inel"></i></div>
</div></div>
<div class="d-lume"><div class="d-plan">
  <div class="d-miez"><i class="d-noi"></i><i class="d-coach"></i></div>
  ${corp('d-ca', 'cer')}${corp('d-cb', 'pie')}
</div></div>`;

// ---------- conținutul cardurilor ----------
const variante = [
  { id: 'picaturile', lit: 'A', nume: 'Picăturile', scena: sA, cls: 's-a',
    sug: 'Două culori care se lovesc de ce s-a strâns între ele. După ce coach-ul le face loc, se ating și din ele apare a treia culoare: ce construiesc împreună.',
    tel: 'Aceeași scenă, mai mică, deasupra textului. Formele sunt mari și se citesc bine și la 360 px.',
    oprit: 'Rămâne imaginea de final: cele două picături unite, cu lavanda între ele.',
    js: 'Da. SVG cu un filtru care unește formele, plus animații CSS.',
    greu: ['mediu', 'Filtrul SVG trebuie testat în Safari și pe un telefon mai vechi. Dacă e greu de randat, forma unită se desenează direct, fără filtru.'] },
  { id: 'geamul', lit: 'B', nume: 'Geamul', scena: sB, cls: 's-b',
    sug: 'Între doi oameni e un geam aburit, iar pe abur stau nespusele. Coach-ul șterge geamul, cei doi se văd clar și lumina trece de la unul la altul.',
    tel: 'Geamul ține tot cardul. Pe telefon păstrăm 3–4 cuvinte pe abur, ca să rămână mari.',
    oprit: 'Geamul limpezit, cu abur doar la margini, și lumina dintre cei doi.',
    js: 'Da. CSS: o mască animată cu @property. Unde @property lipsește, se vede direct finalul.',
    greu: ['ușor', 'Cuvintele de pe abur le alege Maria.'] },
  { id: 'ecoul', lit: 'C', nume: 'Ecoul', scena: sC, cls: 's-c',
    sug: 'Fiecare respiră în ritmul lui și trimite unde, care se opresc în bariere. Barierele se dau la o parte, ritmurile se potrivesc și cei doi încep să respire împreună: undele pleacă acum dintr-un singur loc, dintre ei, și îi cuprind pe amândoi.',
    tel: 'Merge la orice lățime. Sub 400 px sfere puțin mai mari, ca să nu pară puncte.',
    oprit: 'Cele două sfere în cercul comun, cu lumina de la mijloc.',
    js: 'Da. Doar CSS.',
    greu: ['ușor', 'Cel mai ieftin la randare dintre cele patru.'] },
  { id: 'orbita', lit: 'D', nume: 'Orbita comună', scena: sD, cls: 's-d',
    sug: 'Fiecare se învârte în jurul lui. Coach-ul adună ce stă între ei și ține locul de centru, până când cei doi se rotesc pe aceeași orbită, în jurul a ceva comun. E rudă cu orbita de pe Despre.',
    tel: 'Orbita se strânge în lățime, cei doi rămân la 9–10 % din card.',
    oprit: 'Orbita comună, cu cei doi față în față și lumina din centru.',
    js: 'Da. CSS 3D (rotații pe straturi).',
    greu: ['mediu', 'Ordinea în adâncime (cine trece prin față) se verifică în Safari pe iPhone.'] },
];

const card = v => `<article class="var" id="${v.id}" aria-labelledby="t-${v.id}">
  <div class="card sticla">
    <div class="scena ${v.cls}" role="img" aria-label="${v.nume}: ${v.sug.replace(/"/g, '&quot;')}">${v.scena}</div>
    <div class="bara">
      <ol class="faze" aria-hidden="true"><li class="f1">Bariere</li><li class="f2">Coach-ul traduce</li><li class="f3">Împreună</li></ol>
      <button class="btn reia" type="button" data-reia="${v.id}" aria-label="Reia varianta ${v.lit}, ${v.nume}"><span aria-hidden="true">↻</span> Reia</button>
    </div>
  </div>
  <div class="nota sticla citit">
    <h2 id="t-${v.id}"><span class="lit">${v.lit}</span>${v.nume}</h2>
    <p class="sug">${v.sug}</p>
    <dl>
      <div><dt>Pe telefon</dt><dd>${v.tel}</dd></div>
      <div><dt>Cu mișcarea oprită</dt><dd>${v.oprit}</dd></div>
      <div><dt>Fără JavaScript, pe site</dt><dd>${v.js}</dd></div>
      <div><dt>Cât de greu se face</dt><dd><b class="greu g-${v.greu[0].replace('ș', 's')}">${v.greu[0]}</b> ${v.greu[1]}</dd></div>
    </dl>
  </div>
</article>`;

const CSS = String.raw`
/* Layout: cardurile stau la mărimea lor reală din primul ecran (coloana din dreapta, ~560 px), câte două pe rând; sub fiecare, nota. */
:root{
  --text:#14161F; --muted:#474A58; --accent:#2B44B8;
  --cer:#4FA3F0; --cer-d:#8FD3F7; --lav:#B7A6EA; --pie:#F7B79A; --por:#F28C3B; --por-inel:#C96A1E;
  --mesh:#F3EEF6; --glass:rgb(255 255 255/.80); --glass-read:rgb(255 255 255/.93); --edge:rgb(255 255 255/.6); --line:rgb(20 22 31/.14);
  --f-titlu:"Sora",ui-sans-serif,system-ui,-apple-system,"Segoe UI",sans-serif;
  --f-text:"Inter Tight",ui-sans-serif,system-ui,-apple-system,"Segoe UI",sans-serif;
  --r:22px;
}
*{box-sizing:border-box}
body{margin:0;color:var(--text);font:400 16px/1.6 var(--f-text);background-color:var(--mesh);
  background-image:
    radial-gradient(60% 70% at 4% 6%,rgb(79 163 240/.75),transparent 70%),
    radial-gradient(50% 55% at 70% 0%,rgb(143 211 247/.7),transparent 70%),
    radial-gradient(55% 60% at 32% 80%,rgb(183 166 234/.75),transparent 70%),
    radial-gradient(50% 60% at 86% 56%,rgb(247 183 154/.7),transparent 70%),
    radial-gradient(48% 58% at 100% 100%,rgb(242 140 59/.6),transparent 70%);
  background-attachment:fixed}
.pagina{max-width:1200px;margin:0 auto;padding-block:28px 64px;padding-left:max(16px,env(safe-area-inset-left,0px));padding-right:max(16px,env(safe-area-inset-right,0px));display:grid;gap:22px}
h1,h2{font-family:var(--f-titlu);margin:0;text-wrap:balance}
p{margin:0}
:focus-visible{outline:3px solid var(--accent);outline-offset:3px;border-radius:10px}

.sticla{background:var(--glass);-webkit-backdrop-filter:blur(18px) saturate(1.4);backdrop-filter:blur(18px) saturate(1.4);border:1px solid var(--edge);border-radius:var(--r);box-shadow:inset 0 1px 0 rgb(255 255 255/.8),0 14px 34px -20px rgb(43 68 184/.4)}
.citit{background:var(--glass-read)}
@supports not ((backdrop-filter:blur(1px)) or (-webkit-backdrop-filter:blur(1px))){.sticla{background:#fff}}
@media (prefers-reduced-transparency:reduce){.sticla{background:#fff;-webkit-backdrop-filter:none;backdrop-filter:none}}

.cap{padding:26px 30px;display:grid;gap:12px;grid-template-columns:minmax(0,1fr) auto;align-items:end}
.cap .eyebrow{grid-column:1/-1;font:600 12px/1.2 var(--f-text);letter-spacing:.14em;text-transform:uppercase;color:var(--muted)}
.cap .eyebrow::before{content:"";display:inline-block;width:9px;height:9px;border-radius:50%;background:var(--por);box-shadow:0 0 0 1px var(--por-inel);margin-right:8px;vertical-align:1px}
.cap h1{font-weight:200;font-size:clamp(34px,4.6vw,52px);line-height:1.05;letter-spacing:-.02em}
.cap p{color:var(--muted);max-width:64ch;margin-top:8px}
.comenzi{display:flex;flex-wrap:wrap;gap:10px;justify-content:flex-end}
.btn{display:inline-flex;align-items:center;gap:8px;min-height:48px;padding:0 20px;border-radius:999px;font:500 16px/1 var(--f-text);cursor:pointer;border:1px solid var(--line);background:rgb(255 255 255/.75);color:var(--text)}
.btn[aria-pressed="true"],.btn.plin{background:var(--text);color:#fff;border-color:var(--text)}

.grila{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:22px 22px}
.var{display:grid;gap:12px;align-content:start;min-width:0}
.card{padding:10px;display:grid;gap:10px}
.bara{display:flex;align-items:center;justify-content:space-between;gap:10px;padding:0 4px 2px 6px}
.faze{list-style:none;margin:0;padding:0;display:flex;flex-wrap:wrap;gap:6px}
.faze li{font:600 12px/1 var(--f-text);letter-spacing:.06em;text-transform:uppercase;padding:7px 10px;border-radius:999px;background:rgb(255 255 255/.7);color:var(--muted);border:1px solid var(--line)}
.faze .f3{background:var(--text);color:#fff;border-color:var(--text)}
.faze .f1{animation:fazaA 3s both}
.faze .f2{animation:fazaB 6.5s both}
.faze .f3{animation:fazaC 6.5s both}
@keyframes fazaA{0%,97%{background:var(--text);color:#fff;border-color:var(--text)}}
@keyframes fazaB{0%,45%{background:rgb(255 255 255/.7);color:var(--muted);border-color:var(--line)}46%,98%{background:var(--text);color:#fff;border-color:var(--text)}100%{background:rgb(255 255 255/.7);color:var(--muted);border-color:var(--line)}}
@keyframes fazaC{0%,98%{background:rgb(255 255 255/.7);color:var(--muted);border-color:var(--line)}}
.reia{min-height:44px;padding:0 16px;font-size:16px}
.reia span{font-size:18px}

.nota{padding:20px 22px;display:grid;gap:12px}
.nota h2{font-weight:300;font-size:28px;line-height:1.15;display:flex;align-items:center;gap:12px}
.lit{display:inline-grid;place-items:center;width:34px;height:34px;border-radius:50%;font:600 15px/1 var(--f-text);color:var(--accent);background:#fff;border:2px solid var(--cer)}
.sug{font-size:17px;line-height:1.5}
.nota dl{margin:0;display:grid;gap:10px;border-top:1px solid var(--line);padding-top:12px}
.nota dl div{display:grid;grid-template-columns:150px minmax(0,1fr);gap:12px}
.nota dt{font-weight:600;font-size:14px;line-height:1.5;color:var(--muted);padding-top:1px}
.nota dd{margin:0;font-size:16px;line-height:1.5}
.greu{display:inline-block;font:600 13px/1 var(--f-text);letter-spacing:.06em;text-transform:uppercase;padding:5px 9px;border-radius:999px;margin-right:6px;vertical-align:1px}
.g-usor{background:#E3F1E0;color:#2F5A2A}
.g-mediu{background:#FCE9DB;color:#8A4A14}

.reco{padding:24px 28px;display:grid;gap:10px;max-width:880px}
.reco h2{font-weight:300;font-size:30px}
.reco p{max-width:70ch}
.reco ol{margin:0;padding-left:22px;display:grid;gap:6px}

@media (max-width:900px){.grila{grid-template-columns:minmax(0,1fr)}.cap{grid-template-columns:minmax(0,1fr)}.comenzi{justify-content:flex-start}}
@media (max-width:520px){.nota dl div{grid-template-columns:minmax(0,1fr);gap:2px}.cap{padding:22px 20px}.nota{padding:18px}
  .bara{flex-wrap:wrap;justify-content:flex-end}.faze{flex:1 1 100%;flex-wrap:nowrap;gap:4px}.faze li{font-size:11px;letter-spacing:.03em;padding:6px 8px}}

/* ================= scenele ================= */
.scena{position:relative;aspect-ratio:16/10;max-width:100%;container-type:inline-size;overflow:hidden;border-radius:16px;isolation:isolate;
  background:radial-gradient(90% 85% at 50% 42%,#FFFFFF 0%,#F8F5FC 52%,#ECE6F7 100%);
  box-shadow:inset 0 0 0 1px rgb(20 22 31/.06)}
.scena svg{position:absolute;inset:0;width:100%;height:100%;display:block}

/* sferele: sticlă plină, colorată, cu lumină sus și umbră jos */
.sfera{position:absolute;inset:0;border-radius:50%;display:block;
  background:radial-gradient(circle at 34% 28%,#FFFFFF 0 5%,var(--c1) 20%,var(--c2) 56%,var(--c3) 100%);
  box-shadow:inset -1.4cqw -1.8cqw 3cqw rgb(var(--ink)/.28),inset .8cqw 1cqw 1.6cqw rgb(255 255 255/.75),0 2.4cqw 4cqw -1.6cqw rgb(var(--ink)/.5)}
.sfera::after{content:"";position:absolute;left:16%;top:10%;width:40%;height:26%;border-radius:50%;background:radial-gradient(closest-side,rgb(255 255 255/.95),rgb(255 255 255/0));transform:rotate(-24deg)}
.sfera.cer{--c1:#D6EFFD;--c2:#8FD3F7;--c3:#3C8BE4;--ink:43 68 184}
.sfera.pie{--c1:#FFE9DD;--c2:#F7B79A;--c3:#EC7A26;--ink:201 106 30}

/* ---------- A · Picăturile ---------- */
.s-a g{transform-box:fill-box;transform-origin:center}
.s-a .a-mers{transform-box:view-box;transform-origin:0 0}
.a-A{animation:aMersA 9s both}
.a-B{animation:aMersB 9s both}
@keyframes aMersA{
  0%{transform:translateX(-138px)}
  11%{transform:translateX(-104px);animation-timing-function:cubic-bezier(.2,.8,.3,1)}
  17%{transform:translateX(-108px)}
  25%{transform:translateX(-108px);animation-timing-function:cubic-bezier(.2,.8,.3,1)}
  31%{transform:translateX(-138px)}
  70%{transform:translateX(-126px);animation-timing-function:cubic-bezier(.55,0,.25,1)}
  100%{transform:translateX(0)}}
@keyframes aMersB{
  0%{transform:translateX(138px)}
  11%{transform:translateX(104px);animation-timing-function:cubic-bezier(.2,.8,.3,1)}
  17%{transform:translateX(108px)}
  25%{transform:translateX(108px);animation-timing-function:cubic-bezier(.2,.8,.3,1)}
  31%{transform:translateX(138px)}
  70%{transform:translateX(126px);animation-timing-function:cubic-bezier(.55,0,.25,1)}
  100%{transform:translateX(0)}}
.a-A .a-leagan{animation:aLeaganA 6s ease-in-out 9s infinite alternate}
.a-B .a-leagan{animation:aLeaganB 6s ease-in-out 9s infinite alternate}
@keyframes aLeaganA{to{transform:translate(-9px,4px)}}
@keyframes aLeaganB{to{transform:translate(10px,-4px)}}
.a-A .a-unduire{animation:aUnd1 4.2s ease-in-out infinite alternate}
.a-B .a-unduire{animation:aUnd2 5.1s ease-in-out infinite alternate}
@keyframes aUnd1{from{transform:scale(1.03,.97) rotate(-4deg)}to{transform:scale(.97,1.04) rotate(5deg)}}
@keyframes aUnd2{from{transform:scale(.97,1.035) rotate(4deg)}to{transform:scale(1.035,.97) rotate(-5deg)}}
.a-mijloc{animation:aMijloc 9s both}
@keyframes aMijloc{0%,72%{transform:scale(0);opacity:0}90%{transform:scale(1.08);opacity:1}100%{transform:scale(1);opacity:1}}
.a-resp{animation:aResp 5s ease-in-out 9s infinite alternate}
@keyframes aResp{to{transform:scale(1.1)}}
.a-piatra{opacity:0;animation:aTopire 1.3s cubic-bezier(.5,0,.6,1) both;animation-delay:calc(3s + var(--i) * .32s)}
@keyframes aTopire{from{opacity:1;transform:none}to{opacity:0;transform:translateY(-22px) scale(.3)}}
.a-tremur{animation:aTremur 3.2s both}
@keyframes aTremur{0%,9%{transform:none}11%{transform:translateX(3px) rotate(4deg)}14%{transform:translateX(-2px)}17%,23%{transform:none}25%{transform:translateX(-3px) rotate(-4deg)}28%{transform:translateX(2px)}31%,100%{transform:none}}
.a-coach{opacity:0;animation:aCoach 9s both}
@keyframes aCoach{0%,27%{opacity:0;transform:scale(.3)}34%{opacity:1;transform:scale(1)}52%{transform:scale(1.25)}66%{opacity:1;transform:scale(1)}84%,100%{opacity:0;transform:scale(1.8)}}

/* ---------- B · Geamul ---------- */
@property --rx{syntax:"<percentage>";inherits:false;initial-value:66%}
@property --ry{syntax:"<percentage>";inherits:false;initial-value:82%}
.b-strat{position:absolute;inset:0}
.b-p{position:absolute;top:50%;width:23cqw;aspect-ratio:1;margin:-11.5cqw 0 0 -11.5cqw;animation:bResp 5s ease-in-out infinite alternate}
.b-p1{left:28%}.b-p2{left:72%;animation-delay:-2.5s}
.b-clar .b-p1{translate:2cqw 0;animation:bResp 5s ease-in-out infinite alternate,bVino1 9s both}
.b-clar .b-p2{translate:-2cqw 0;animation:bResp 5s ease-in-out -2.5s infinite alternate,bVino2 9s both}
@keyframes bVino1{0%,72%{translate:0 0}100%{translate:2cqw 0}}
@keyframes bVino2{0%,72%{translate:0 0}100%{translate:-2cqw 0}}
@keyframes bResp{from{scale:1}to{scale:1.05}}
.halo{position:absolute;inset:-28%;border-radius:50%;display:block}
.h-cer{background:radial-gradient(closest-side,rgb(143 211 247/.55),rgb(143 211 247/0))}
.h-pie{background:radial-gradient(closest-side,rgb(247 183 154/.6),rgb(247 183 154/0))}
.b-punte{position:absolute;left:30%;right:30%;top:50%;height:22cqw;margin-top:-11cqw;border-radius:50%;
  background:radial-gradient(closest-side,rgb(255 255 255/.95) 0%,rgb(214 204 247/.8) 35%,rgb(183 166 234/.35) 70%,rgb(183 166 234/0) 100%);
  animation:bPunte 9s both,bPunteResp 5s ease-in-out 9s infinite alternate}
@keyframes bPunte{0%,72%{opacity:0;transform:scaleX(.2)}100%{opacity:1;transform:scaleX(1)}}
@keyframes bPunteResp{to{transform:scale(1.06,1.12)}}
.b-abur{--rx:66%;--ry:82%;
  -webkit-mask-image:radial-gradient(var(--rx) var(--ry) at 50% 50%,transparent 54%,#000 100%);
  mask-image:radial-gradient(var(--rx) var(--ry) at 50% 50%,transparent 54%,#000 100%);
  animation:bSterge 9s both}
@keyframes bSterge{0%,30%{--rx:0%;--ry:0%}46%{--rx:30%;--ry:16%;animation-timing-function:cubic-bezier(.3,0,.2,1)}74%,100%{--rx:66%;--ry:82%}}
.b-abur .b-p .sfera{filter:blur(2.6cqw)}
.b-ceata{position:absolute;inset:0;background:rgb(244 241 250/.62);
  background-image:url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='160' height='160'%3E%3Cfilter id='n'%3E%3CfeTurbulence type='fractalNoise' baseFrequency='.9' numOctaves='2' stitchTiles='stitch'/%3E%3CfeColorMatrix values='0 0 0 0 1  0 0 0 0 1  0 0 0 0 1  0 0 0 .55 0'/%3E%3C/filter%3E%3Crect width='160' height='160' filter='url(%23n)'/%3E%3C/svg%3E")}
.b-cuv{position:absolute;transform:translate(-50%,-50%);font:italic 300 3.3cqw/1 var(--f-text);color:rgb(71 74 88/.62);white-space:nowrap;letter-spacing:.01em;
  animation:bCuv 1.4s ease-out both;animation-delay:var(--d)}
@keyframes bCuv{from{opacity:0;filter:blur(6px)}to{opacity:1;filter:blur(0)}}
.b-strop{position:absolute;width:var(--s);aspect-ratio:1;border-radius:50%;display:block;
  background:radial-gradient(circle at 35% 30%,rgb(255 255 255/.95) 0 18%,rgb(255 255 255/.25) 40%,rgb(120 110 170/.18) 100%);
  box-shadow:0 .2cqw .3cqw rgb(43 68 184/.18)}
.b-strop.curge{animation:bCurge 7s cubic-bezier(.6,0,.9,.6) 1s infinite}
@keyframes bCurge{0%{transform:none;opacity:0}8%{opacity:1}70%{transform:translateY(16cqw) scaleY(1.25);opacity:1}100%{transform:translateY(20cqw);opacity:0}}

/* ---------- C · Ecoul ---------- */
.c-s{position:absolute;top:50%;width:17cqw;aspect-ratio:1;margin:-8.5cqw 0 0 -8.5cqw;z-index:3}
.c-sa{left:24%}.c-sb{left:76%}
.c-r1,.c-r2{position:absolute;inset:0}
.c-sa .c-r1{animation:cResp1 2.2s ease-in-out 3}
.c-sb .c-r1{animation:cResp1 3.3s ease-in-out 2}
@keyframes cResp1{0%,100%{scale:1}50%{scale:1.1}}
.c-r2{animation:cResp2 4s ease-in-out 6.6s infinite}
@keyframes cResp2{0%,100%{scale:1}50%{scale:1.08}}
.c-unda{position:absolute;top:50%;width:17cqw;aspect-ratio:1;margin:-8.5cqw 0 0 -8.5cqw;border-radius:50%;display:block;opacity:0;
  border:.7cqw solid rgb(var(--u)/.6);box-shadow:0 0 2.2cqw rgb(var(--u)/.5),inset 0 0 2.2cqw rgb(var(--u)/.4)}
.u-cer{--u:79 163 240;left:24%}
.u-pie{--u:242 140 59;left:76%}
.c-jum{position:absolute;inset:0}
.c-jum-a{animation:cDeschideA 6.6s both}
.c-jum-b{animation:cDeschideB 6.6s both}
@keyframes cDeschideA{0%,55%{clip-path:inset(0 53% 0 0)}100%{clip-path:inset(0 0 0 0)}}
@keyframes cDeschideB{0%,55%{clip-path:inset(0 0 0 53%)}100%{clip-path:inset(0 0 0 0)}}
.c-u1a{animation:cUnda 2.2s cubic-bezier(.2,.6,.4,1) 3}
.c-u1b{animation:cUnda 3.3s cubic-bezier(.2,.6,.4,1) 2}
@keyframes cUnda{0%{opacity:.95;scale:1}100%{opacity:0;scale:3.6}}
.c-u2{position:absolute;left:7%;right:7%;top:17%;bottom:17%;border-radius:50%;display:block;opacity:0;
  border:.5cqw solid rgb(183 166 234/.75);box-shadow:0 0 2cqw rgb(183 166 234/.5),inset 0 0 2cqw rgb(183 166 234/.4);
  animation:cUnda3 4s cubic-bezier(.25,.6,.4,1) 6.6s infinite}
@keyframes cUnda3{0%{opacity:.9;scale:.3}100%{opacity:0;scale:1.2}}
.c-bariere{position:absolute;inset:0;z-index:2}
.c-b{position:absolute;left:50%;width:3.2cqw;margin-left:-1.6cqw;border-radius:1.6cqw;display:block;opacity:0;
  background:linear-gradient(160deg,rgb(255 255 255/.95),rgb(222 216 236/.85));border:1px solid #fff;
  box-shadow:0 1cqw 2cqw -1cqw rgb(43 68 184/.35),inset 0 0 0 1px rgb(183 166 234/.35)}
.c-b1{top:9%;height:19cqw;rotate:-9deg;animation:cB1 6.6s both}
.c-b2{top:38%;height:15cqw;rotate:7deg;animation:cB2 6.6s both}
.c-b3{top:62%;height:17cqw;rotate:-4deg;animation:cB3 6.6s both}
@keyframes cB1{0%,52%{opacity:1;translate:0 0}100%{opacity:0;translate:-3cqw -30cqw}}
@keyframes cB2{0%,56%{opacity:1;scale:1}100%{opacity:0;scale:.4 1.4}}
@keyframes cB3{0%,52%{opacity:1;translate:0 0}100%{opacity:0;translate:3cqw 30cqw}}
.c-mijloc{position:absolute;left:50%;top:50%;width:20cqw;aspect-ratio:1;margin:-10cqw;border-radius:50%;z-index:1;opacity:.75;
  background:radial-gradient(closest-side,rgb(255 255 255/.95),rgb(200 186 242/.75) 40%,rgb(183 166 234/0));
  animation:cMijloc 4s ease-in-out 6.6s infinite both}
@keyframes cMijloc{0%{opacity:0;scale:.6}48%{opacity:1;scale:1.05}100%{opacity:.15;scale:1.25}}
.c-comun{position:absolute;left:7%;right:7%;top:17%;bottom:17%;animation:cComun 10.6s both}
@keyframes cComun{0%,62%{opacity:0;transform:scale(.82,.7)}100%{opacity:1;transform:none}}
.c-comun i{position:absolute;inset:0;border-radius:50%;display:block;animation:cComunResp 4s ease-in-out 10.6s infinite}
@keyframes cComunResp{0%,100%{scale:1}50%{scale:1.035}}
.c-comun-inel{opacity:.8;background:linear-gradient(90deg,#4FA3F0,#B7A6EA 50%,#F28C3B);
  -webkit-mask:radial-gradient(closest-side,transparent 94%,#000 96%,#000 99%,transparent 100%);mask:radial-gradient(closest-side,transparent 94%,#000 96%,#000 99%,transparent 100%)}
.c-comun-lum{background:radial-gradient(closest-side,rgb(183 166 234/.18),rgb(183 166 234/.10) 80%,rgb(183 166 234/.45) 97%,transparent 100%);filter:blur(.8cqw)}

/* ---------- D · Orbita comună ---------- */
.s-d{background:radial-gradient(80% 85% at 50% 50%,#FFFFFF 0%,#F6F2FC 55%,#E9E2F6 100%)}
.d-lume{position:absolute;inset:0;perspective:110cqw;perspective-origin:50% 30%}
.d-plan,.d-plan *{transform-style:preserve-3d}
.d-plan{position:absolute;left:50%;top:52%;width:0;height:0;transform:rotateX(66deg)}
.d-propriu,.d-inel,.d-inel-rot,.d-centru,.d-rot,.d-raza,.d-contra,.d-bb,.d-miez{position:absolute;left:0;top:0;display:block}
.d-propriu{width:16cqw;height:16cqw;margin:-8cqw;border-radius:50%;border:.35cqw solid rgb(var(--u)/.55);box-shadow:0 0 1.4cqw rgb(var(--u)/.35);opacity:0}
.d-pa{--u:79 163 240;translate:-25cqw 0;animation:dPropriu 9s both}
.d-pb{--u:242 140 59;translate:25cqw 0;animation:dPropriu 9s both}
@keyframes dPropriu{0%,36%{opacity:1;scale:1}66%,100%{opacity:0;scale:1.8}}
.d-inel-rot{animation:dRot 7s linear infinite}
.d-inel{width:58cqw;height:58cqw;margin:-29cqw;border-radius:50%;
  background:conic-gradient(from 90deg,rgb(79 163 240/1) 0%,rgb(183 166 234/.3) 3%,rgb(183 166 234/.3) 20%,rgb(247 183 154/.6) 46%,rgb(242 140 59/1) 50%,rgb(183 166 234/.3) 53%,rgb(183 166 234/.3) 70%,rgb(143 211 247/.65) 96%,rgb(79 163 240/1) 100%);
  -webkit-mask:radial-gradient(closest-side,transparent 95.4%,#000 96.4%,#000 99%,transparent 100%);mask:radial-gradient(closest-side,transparent 95.4%,#000 96.4%,#000 99%,transparent 100%);
  animation:dInel 9s both}
.d-inel-lum{filter:blur(1cqw);-webkit-mask:radial-gradient(closest-side,transparent 90%,#000 96%,transparent 100%);mask:radial-gradient(closest-side,transparent 90%,#000 96%,transparent 100%)}
@keyframes dInel{0%,52%{opacity:0;scale:.55}84%,100%{opacity:1;scale:1}}
.d-centru{animation:dCentru 9s cubic-bezier(.5,0,.25,1) both}
.d-ca{--c0:-25cqw}.d-cb{--c0:25cqw}
@keyframes dCentru{0%,38%{translate:var(--c0) 0}82%,100%{translate:0 0}}
.d-rot{animation:dRot 7s linear infinite}
.d-contra{animation:dRot 7s linear infinite reverse}
.d-cb .d-rot,.d-cb .d-contra{animation-delay:-3.5s}
@keyframes dRot{to{rotate:360deg}}
.d-raza{translate:29cqw 0;animation:dRaza 9s cubic-bezier(.5,0,.25,1) both}
@keyframes dRaza{0%,38%{translate:8cqw 0}82%,100%{translate:29cqw 0}}
.d-bb{transform:rotateX(-66deg)}
.d-bb .sfera{inset:auto;left:-5cqw;top:-5cqw;width:10cqw;height:10cqw}
.d-miez{transform:rotateX(-66deg)}
.d-noi{position:absolute;width:18cqw;height:18cqw;left:-9cqw;top:-9cqw;border-radius:50%;display:block;
  background:radial-gradient(closest-side,rgb(255 255 255/1),rgb(214 204 247/.85) 35%,rgb(183 166 234/.35) 65%,rgb(183 166 234/0));
  animation:dNoi 9s both,dNoiResp 3.5s ease-in-out 9s infinite alternate}
@keyframes dNoi{0%,70%{opacity:0;scale:.3}100%{opacity:1;scale:1}}
@keyframes dNoiResp{to{scale:1.12}}
.d-coach{position:absolute;width:2.2cqw;height:2.2cqw;left:-1.1cqw;top:-1.1cqw;border-radius:50%;display:block;background:var(--por);box-shadow:0 0 0 .3cqw var(--por-inel),0 0 0 2.2cqw rgb(242 140 59/.16);opacity:0;
  animation:dCoach 9s both}
@keyframes dCoach{0%,26%{opacity:0;scale:.2}33%{opacity:1;scale:1}46%{scale:1.4}60%{scale:1;opacity:1}86%,100%{opacity:0;scale:.6}}
.d-praf{position:absolute;inset:0;z-index:2}
.d-praf i{position:absolute;width:var(--s);aspect-ratio:1;margin:calc(var(--s) / -2);border-radius:50%;display:block;opacity:0;
  background:radial-gradient(circle at 35% 30%,#FFFFFF,#CFC8E2);box-shadow:0 .3cqw .6cqw rgb(43 68 184/.22);
  animation:dPraf 1.1s cubic-bezier(.6,0,.4,1) both;animation-delay:calc(2.9s + var(--i) * .14s)}
@keyframes dPraf{from{opacity:1;translate:0 0;scale:1}to{opacity:0;translate:var(--dx) var(--dy);scale:.2}}

/* mișcarea oprită: rămâne starea de final (stilul de bază al fiecărui element) */
.still .scena *,.still .faze *{animation:none!important}
@media (prefers-reduced-motion:reduce){.scena *,.faze *{animation:none!important}}
`;

const JS = String.raw`
// Doar pentru mock-up: „Reia” (pornește din nou animațiile unui card) și comutatorul de mișcare.
(function(){
  function reia(card){
    if(!card||!card.getAnimations) return;
    card.getAnimations({subtree:true}).forEach(function(a){ try{ a.currentTime=0; a.play(); }catch(e){} });
  }
  document.addEventListener('click',function(e){
    var b=e.target.closest('[data-reia]');
    if(b){ reia(b.closest('.card')); return; }
    if(e.target.closest('#reia-toate')){ document.querySelectorAll('.card').forEach(reia); return; }
    var o=e.target.closest('#oprit');
    if(o){
      var on=o.getAttribute('aria-pressed')!=='true';
      o.setAttribute('aria-pressed',String(on));
      o.textContent=on?'Pornește mișcarea':'Vezi cu mișcarea oprită';
      document.body.classList.toggle('still',on);
    }
  });
})();
`;

const html = `<title>Alignment, elementul viu</title>
<meta name="claude:viewport-fit-sides" content="cover">
<link rel="preconnect" href="https://fonts.googleapis.com">
<link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
<link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Inter+Tight:ital,wght@0,400;0,500;0,600;1,300&family=Sora:wght@200;300;400&display=swap">
<style>${CSS}</style>
<main class="pagina">
  <header class="cap sticla citit">
    <span class="eyebrow">Innovations · Alignment · mock-up, nu pagina reală</span>
    <div>
      <h1>Patru idei pentru obiectul viu</h1>
      <p>Fiecare card e la mărimea lui din primul ecran și spune aceeași poveste în 9–10 secunde: bariere, coach-ul care traduce, apoi cei doi împreună. După aceea, scena continuă să respire. Apasă „Reia” ca să vezi din nou începutul.</p>
    </div>
    <div class="comenzi">
      <button class="btn plin" id="reia-toate" type="button">↻ Reia toate</button>
      <button class="btn" id="oprit" type="button" aria-pressed="false">Vezi cu mișcarea oprită</button>
    </div>
  </header>
  <div class="grila">
${variante.map(card).join('\n')}
  </div>
  <section class="reco sticla citit" aria-labelledby="t-reco">
    <h2 id="t-reco">Recomandarea mea</h2>
    <p><b>A · Picăturile.</b> E cea mai organică și cea mai aproape de sticla lichidă din brand. Spune toată ideea paginii fără cuvinte: două culori care nu se amestecă din cauza a ce stă între ele, apoi o a treia culoare, pe care niciunul n-o avea singur. „Cresc împreună” se vede.</p>
    <p>Dacă vrei ca barierele să fie mai explicite, <b>B · Geamul</b> e a doua alegere: nespusele scrise pe abur sunt cel mai aproape de textul paginii.</p>
  </section>
</main>
<script>${JS}</script>
`;

writeFileSync(join(AICI, 'variante.html'), html);
console.log('scris: variante.html', (html.length / 1024).toFixed(1) + ' KB');
