// Carousel LinkedIn Wise Teams: Scopul comun vs. obiectivul individual — 6 slide-uri 1080×1350 + PDF 4:5 + grid 3×2.
// Autor vizual: Ioana (2026-12-18). Texte: Clara (`team/clara/documente/drafts/linkedin-obiective-comune-vs-individuale-2026-12-18.md`).
// Brand: exclusiv Wise Teams (manual-wise-v1.html + iCloud The-Wise-proiect/00-Instructiuni-proiect-The-Wise.md).
// Reguli canonice: Cream #F7F5F0, Ink #1F1D1A, cele 4 capabilități, zero interpuncte, zero liniuțe lungi, zero bile/rețele decorative (exceptând sigla oficială wise), color-scheme: light.
// Rulare din rădăcina repo-ului:  node team/ioana/documente/carusel-wise-obiective-2026-12/gen.mjs
import { readFileSync, writeFileSync, mkdtempSync, statSync, rmSync } from 'node:fs';
import { join, dirname } from 'node:path';
import { tmpdir } from 'node:os';
import { fileURLToPath, pathToFileURL } from 'node:url';
import { spawn } from 'node:child_process';
import { launch } from '../../../../curs/teste/cdp.mjs';

const HERE = dirname(fileURLToPath(import.meta.url));
const W = 1080;
const H = 1350;
const FONT = '"Poppins","Avenir Next",Avenir,"Helvetica Neue",Arial,sans-serif';

// Paleta canonică Wise Teams (00-Instructiuni-proiect-The-Wise.md) + variante de text AA (contrast ≥ 4,8:1 pe Cream/Alb).
const C = {
  cream: '#F7F5F0',
  hartie: '#FFFFFF',
  nisip: '#EDE8DF',
  linie: '#E4DDD2',
  linieFin: '#D5CEC2',
  ink: '#1F1D1A',
  grafit: '#5E5A55',
  // Cele 4 capabilități oficiale (forme / accente) + valori de text WCAG AA
  flux: '#1A8C8F',
  fluxText: '#147275',
  fluxTint: '#E9F4F4',
  incredere: '#3B4FC4',
  incredereText: '#3345B0',
  incredereTint: '#ECEFFA',
  livrare: '#D9432F',
  livrareText: '#B83220',
  livrareTint: '#FCECE9',
  anticipare: '#F4A024',
  anticipareText: '#8F5500',
  anticipareTint: '#FEF4E4',
};

// Toate textele într-un singur loc, ușor de ajustat dacă Alex sau Andreea schimbă un cuvânt.
const CONTINUT = {
  cofondatori: 'Alex Molea & Andreea Cimpoeșu',
  cofondatoriRol: 'co-fondatori Wise Teams',
  brand: 'Wise Teams',
  site: 'thewise.team',

  s1: {
    eyebrow: 'WISE TEAMS',
    titlu: 'Scopul comun sau obiectivul individual?',
    subtitlu: 'Tensiunea pe care o trăim în echipele de conducere și cum o putem pune pe masă.',
    invitatie: 'Citește mai departe',
  },
  s2: {
    numar: '01',
    eticheta: 'Când scopul comun înghite tot',
    titlu: '„Lasă-ți agenda la ușă” e o cerere nerealistă.',
    sursaCitat: 'Adam Kahane, Facilitating Breakthrough',
    corp: 'Obiectivul personal îl simți, iar la cel comun îți asumi să contribui. Nu mereu poți rezona perfect cu el și nu cred că este necesar.',
    notaEticheta: 'Consecință',
    nota: 'Fără spațiu personal apar conformarea, oboseala sau momentul când lași armele pe masă.',
  },
  s3: {
    numar: '02',
    eticheta: 'Când fiecare trage doar pentru el',
    titlu: 'Libertatea fără coordonare produce blocaj.',
    corp: 'Inițiativele necoordonate au impact limitat și duc la fragmentare.',
    notaEticheta: 'Consecință',
    nota: 'Pierzi exact avantajul unei echipe: perspective diferite, resurse comune și sprijin.',
  },
  s4: {
    numar: '03',
    eticheta: 'Echilibrul în mișcare',
    titlu: 'Putere și conexiune, nu una în locul celeilalte.',
    corp: 'Puterea e impulsul fiecăruia de a crește. Conexiunea e grija pentru întreg.',
    notaEticheta: 'Miez',
    nota: 'Agreăm explicit că punem efort spre obiectivul comun, dar respectăm și obiectivele individuale ale fiecăruia și lăsăm spațiu pentru ele.',
  },
  s5: {
    numar: '04',
    eticheta: 'Metodologia Wise Teams',
    titlu: 'Începem cu Oglinda comună.',
    corp: 'Strategic Focus Tool privește 16 comportamente pe 4 capabilități:',
    capabilitati: [
      { nume: 'Flux', desc: 'Cum circulă munca, informația și deciziile.', col: C.flux, text: C.fluxText },
      { nume: 'Încredere', desc: 'Cât adevăr poate duce echipa.', col: C.incredere, text: C.incredereText },
      { nume: 'Livrare', desc: 'Aliniere la început, consecvență după.', col: C.livrare, text: C.livrareText },
      { nume: 'Anticipare', desc: 'Loc pentru ce urmează.', col: C.anticipare, text: C.anticipareText },
    ],
    notaEticheta: 'Miez',
    nota: 'Echipa vede împreună unde stă și poate construi spre <b>o echipă emergentă</b>, unde interacțiunea depășește suma eforturilor individuale.',
  },
  s6: {
    eyebrow: 'STRATEGIC FOCUS TOOL',
    titlu: 'Ești manager de manageri?',
    invitatie: 'Dacă ești curios cum arată harta echipei tale, poți completa formularul Strategic Focus Tool pe <b>thewise.team</b> (durează câteva minute).',
    intrebare: 'În echipa ta, spre ce trage mai tare balanța?',
  },
};

// Sigla oficială Wise Teams (reconstruită după brand-wise/elemente/wordmark.svg — singurul loc unde apar noduri).
function wordmark({ h = 44, text = C.anticipare, nod = C.ink } = {}) {
  const w = Math.round((h * 620) / 265);
  return `<svg class="wm" width="${w}" height="${h}" viewBox="30 10 620 265" role="img" aria-label="wise">
<text x="38" y="262" font-family='${FONT}' font-size="222" font-weight="700" letter-spacing="-4" textLength="487" lengthAdjust="spacing" fill="${text}">wise</text>
<path d="M424 91 L540 36 L617 151" fill="none" stroke="${nod}" stroke-width="12" stroke-linecap="round" stroke-linejoin="round"/>
<circle cx="424" cy="91" r="20" fill="${nod}"/><circle cx="540" cy="36" r="22" fill="${nod}"/><circle cx="617" cy="151" r="28" fill="${nod}"/>
</svg>`;
}

// Banda superioară în cele 4 culori canonice Wise (doar segmente drepte subțiri, 8px).
const topBandHtml = () => `<div class="top-band" aria-hidden="true">
  <span style="background:${C.flux}"></span>
  <span style="background:${C.incredere}"></span>
  <span style="background:${C.livrare}"></span>
  <span style="background:${C.anticipare}"></span>
</div>`;

// Footer unitar pe toate cele 6 slide-uri: sigla wise stânga + paginație simplă dreapta (zero interpuncte).
const footerHtml = (nr) => {
  const segs = Array.from({ length: 6 }, (_, i) => {
    const cls = i + 1 === nr ? 'seg activ' : i + 1 < nr ? 'seg trecut' : 'seg';
    return `<i class="${cls}"></i>`;
  }).join('');
  return `<footer class="footer">
    ${wordmark({ h: 42 })}
    <div class="progres">
      <div class="segmente" aria-hidden="true">${segs}</div>
      <span class="pagina">${nr} / 6</span>
    </div>
  </footer>`;
};

const antetHtml = (s, { tint, text, border }) => `<header class="antet">
  <div class="eyebrow-row">
    <span class="eyebrow-num" style="background:${tint};color:${text};border-color:${border}">${s.numar}</span>
    <span class="eyebrow-sep" aria-hidden="true">/</span>
    <span class="eyebrow" style="color:${text}">${s.eticheta}</span>
  </div>
  <h1 class="titlu">${s.titlu}</h1>
  ${s.sursaCitat ? `<p class="sursa-citat">${s.sursaCitat}</p>` : ''}
</header>`;

const CSS_BAZA = `
:root{color-scheme:light}
*{box-sizing:border-box;margin:0;padding:0}
html,body{width:${W}px;height:${H}px;overflow:hidden;color-scheme:light;background:${C.cream}}
body{
  position:relative;
  background:${C.cream};
  color:${C.ink};
  font-family:${FONT};
  -webkit-font-smoothing:antialiased;
}
.top-band{
  position:absolute;left:0;right:0;top:0;height:8px;
  display:grid;grid-template-columns:repeat(4,1fr);
}
.wrap{
  position:absolute;inset:8px 0 0 0;
  padding:64px 78px 52px;
  display:flex;flex-direction:column;
}
.antet{flex:none}
.eyebrow-row{display:flex;align-items:center;gap:14px}
.eyebrow-num{
  display:inline-flex;align-items:center;justify-content:center;
  min-width:48px;height:38px;padding:0 12px;border-radius:10px;
  border:1.5px solid transparent;
  font:700 20px/1 ${FONT};letter-spacing:.06em;font-variant-numeric:tabular-nums;
}
.eyebrow-sep{font:500 22px/1 ${FONT};color:${C.linieFin}}
.eyebrow{
  font:600 20px/1.1 ${FONT};
  letter-spacing:.15em;text-transform:uppercase;
}
.titlu{
  margin-top:22px;
  font:700 56px/1.08 ${FONT};
  letter-spacing:-.032em;color:${C.ink};
  text-wrap:balance;
}
.sursa-citat{
  margin-top:14px;
  font:500 22px/1.25 ${FONT};
  color:${C.grafit};
}
.corp{
  flex:1;min-height:0;
  display:flex;flex-direction:column;justify-content:center;gap:32px;
  padding:22px 0 24px;
}
.diagrama-card{
  background:${C.hartie};
  border-radius:20px;
  padding:26px 32px 24px;
  border:1px solid rgb(31 29 26 / .06);
}
.diagrama-svg{display:block;width:100%;height:auto}
.corp-text{
  font:500 35px/1.34 ${FONT};
  letter-spacing:-.015em;color:${C.ink};
  text-wrap:pretty;
}
.nota-card{
  flex:none;
  position:relative;
  background:${C.hartie};
  border-radius:18px;
  padding:28px 36px 30px 44px;
  border:1px solid rgb(31 29 26 / .06);
  margin-bottom:28px;
}
.nota-bara{
  position:absolute;left:18px;top:24px;bottom:24px;width:6px;border-radius:4px;
}
.nota-et{
  font:700 18px/1 ${FONT};
  letter-spacing:.16em;text-transform:uppercase;
}
.nota-txt{
  margin-top:10px;
  font:400 30px/1.34 ${FONT};
  color:${C.ink};
  text-wrap:pretty;
}
.nota-txt b{font-weight:700;color:${C.ink}}

.footer{
  flex:none;
  padding-top:24px;
  border-top:1.5px solid ${C.linie};
  display:flex;align-items:center;justify-content:space-between;gap:20px;
}
.wm{display:block;flex:none}
.progres{display:flex;align-items:center;gap:18px;flex:none}
.segmente{display:flex;align-items:center;gap:6px}
.seg{height:5px;width:14px;border-radius:3px;background:${C.linie}}
.seg.trecut{background:rgb(31 29 26 / .32)}
.seg.activ{width:32px;background:${C.ink}}
.pagina{font:600 22px/1 ${FONT};color:${C.grafit};font-variant-numeric:tabular-nums;white-space:nowrap}
`;

// ─── SLIDE 1 · Copertă ───────────────────────────────────────────────────────
const slide1 = () => {
  const s = CONTINUT.s1;
  return `<style>${CSS_BAZA}
.wrap{padding:72px 80px 52px}
.coperta-sus{
  flex:none;
  display:flex;align-items:center;justify-content:space-between;
}
.coperta-eb{
  font:600 21px/1 ${FONT};letter-spacing:.2em;text-transform:uppercase;color:${C.grafit};
}
.hero-coperta{
  flex:1;display:flex;flex-direction:column;justify-content:center;
  padding:16px 0 20px;
}
.semn-balanta{
  display:block;margin-bottom:44px;
}
.coperta-h1{
  font:700 84px/1.05 ${FONT};
  letter-spacing:-.038em;color:${C.ink};
  text-wrap:balance;
}
.bara-4{
  display:grid;grid-template-columns:repeat(4,36px);gap:8px;
  margin:46px 0 38px;
}
.bara-4 i{display:block;height:6px;border-radius:3px}
.coperta-sub{
  max-width:830px;
  font:400 38px/1.38 ${FONT};
  color:${C.grafit};
  text-wrap:pretty;
}
.coperta-jos{
  flex:none;margin-bottom:28px;
  display:flex;align-items:flex-end;justify-content:space-between;gap:24px;
}
.autori{display:flex;flex-direction:column;gap:6px}
.autori-nume{font:600 25px/1.15 ${FONT};color:${C.ink}}
.autori-brand{font:500 21px/1.15 ${FONT};color:${C.grafit}}
.swipe-cta{
  display:inline-flex;align-items:center;gap:12px;
  font:600 23px/1 ${FONT};color:${C.ink};
}
</style>
${topBandHtml()}
<div class="wrap">
  <div class="coperta-sus">
    <span class="coperta-eb">${s.eyebrow}</span>
  </div>

  <div class="hero-coperta">
    <svg class="semn-balanta" width="380" height="68" viewBox="0 0 380 68" aria-hidden="true">
      <line x1="8" y1="34" x2="372" y2="34" stroke="${C.linie}" stroke-width="2" stroke-dasharray="6 7"/>
      <polygon points="190,34 178,60 202,60" fill="${C.nisip}" stroke="${C.ink}" stroke-width="2" stroke-linejoin="round"/>
      <line x1="164" y1="60" x2="216" y2="60" stroke="${C.linieFin}" stroke-width="2.5" stroke-linecap="round"/>
      <line x1="36" y1="42" x2="344" y2="26" stroke="${C.ink}" stroke-width="4" stroke-linecap="round"/>
      <rect x="24" y="16" width="94" height="16" rx="4" fill="${C.incredere}"/>
      <rect x="262" y="4" width="94" height="16" rx="4" fill="${C.livrare}"/>
    </svg>

    <h1 class="coperta-h1">${s.titlu}</h1>

    <div class="bara-4" aria-hidden="true">
      <i style="background:${C.flux}"></i>
      <i style="background:${C.incredere}"></i>
      <i style="background:${C.livrare}"></i>
      <i style="background:${C.anticipare}"></i>
    </div>

    <p class="coperta-sub">${s.subtitlu}</p>
  </div>

  <div class="coperta-jos">
    <div class="autori">
      <span class="autori-nume">${CONTINUT.cofondatori}</span>
      <span class="autori-brand">${CONTINUT.brand}</span>
    </div>
    <span class="swipe-cta">
      <span>${s.invitatie}</span>
      <svg width="24" height="24" viewBox="0 0 24 24" fill="none" aria-hidden="true">
        <path d="M4 12h15m-5-5 5 5-5 5" stroke="${C.ink}" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"/>
      </svg>
    </span>
  </div>

  ${footerHtml(1)}
</div>`;
};

// ─── SLIDE 2 · 01 Când scopul comun înghite tot ──────────────────────────────
const slide2 = () => {
  const s = CONTINUT.s2;
  return `<style>${CSS_BAZA}
.corp{gap:28px;padding:18px 0 22px}
.corp-text{font-size:32px;line-height:1.36}
</style>
${topBandHtml()}
<div class="wrap">
  ${antetHtml(s, { tint: C.incredereTint, text: C.incredereText, border: 'rgb(59 79 196 / .22)' })}

  <div class="corp">
    <div class="diagrama-card">
      <svg class="diagrama-svg" viewBox="0 0 856 232" role="img" aria-label="Balanță înclinată spre scopul comun">
        <line x1="96" y1="122" x2="760" y2="122" stroke="${C.linie}" stroke-width="2" stroke-dasharray="6 7"/>
        <line x1="380" y1="180" x2="476" y2="180" stroke="${C.linieFin}" stroke-width="2.5" stroke-linecap="round"/>
        <polygon points="428,122 408,180 448,180" fill="${C.nisip}" stroke="${C.ink}" stroke-width="2.2" stroke-linejoin="round"/>

        <!-- Brațul înclinat spre stânga (-11°) -->
        <line x1="156" y1="174" x2="700" y2="70" stroke="${C.ink}" stroke-width="4.5" stroke-linecap="round"/>

        <!-- Capăt stâng greu: Scop comun (accent Încredere #3B4FC4, fără bile) -->
        <line x1="176" y1="162" x2="176" y2="170" stroke="${C.incredere}" stroke-width="3"/>
        <rect x="92" y="130" width="168" height="32" rx="7" fill="${C.incredere}"/>
        <text x="176" y="214" text-anchor="middle" font-family='${FONT}' font-size="22" font-weight="700" fill="${C.incredereText}">Scop comun</text>

        <!-- Capăt drept comprimat / ridicat: Obiectiv individual -->
        <line x1="684" y1="62" x2="684" y2="73" stroke="${C.grafit}" stroke-width="2"/>
        <rect x="646" y="48" width="76" height="14" rx="4" fill="${C.cream}" stroke="${C.grafit}" stroke-width="2"/>
        <text x="684" y="28" text-anchor="middle" font-family='${FONT}' font-size="21" font-weight="500" fill="${C.grafit}">Obiectiv individual</text>
      </svg>
    </div>

    <p class="corp-text">${s.corp}</p>
  </div>

  <div class="nota-card">
    <span class="nota-bara" style="background:${C.incredere}" aria-hidden="true"></span>
    <p class="nota-et" style="color:${C.incredereText}">${s.notaEticheta}</p>
    <p class="nota-txt">${s.nota}</p>
  </div>

  ${footerHtml(2)}
</div>`;
};

// ─── SLIDE 3 · 02 Când fiecare trage doar pentru el ──────────────────────────
const slide3 = () => {
  const s = CONTINUT.s3;
  return `<style>${CSS_BAZA}</style>
${topBandHtml()}
<div class="wrap">
  ${antetHtml(s, { tint: C.livrareTint, text: C.livrareText, border: 'rgb(217 67 47 / .24)' })}

  <div class="corp">
    <div class="diagrama-card">
      <svg class="diagrama-svg" viewBox="0 0 856 232" role="img" aria-label="Balanță înclinată spre obiective individuale fragmentate">
        <line x1="96" y1="122" x2="760" y2="122" stroke="${C.linie}" stroke-width="2" stroke-dasharray="6 7"/>
        <line x1="380" y1="180" x2="476" y2="180" stroke="${C.linieFin}" stroke-width="2.5" stroke-linecap="round"/>
        <polygon points="428,122 408,180 448,180" fill="${C.nisip}" stroke="${C.ink}" stroke-width="2.2" stroke-linejoin="round"/>

        <!-- Brațul înclinat spre dreapta (+11°) -->
        <line x1="156" y1="70" x2="700" y2="174" stroke="${C.ink}" stroke-width="4.5" stroke-linecap="round"/>

        <!-- Capăt stâng ridicat / slăbit: Scop comun -->
        <line x1="172" y1="62" x2="172" y2="73" stroke="${C.grafit}" stroke-width="2"/>
        <rect x="134" y="48" width="76" height="14" rx="4" fill="${C.cream}" stroke="${C.grafit}" stroke-width="2"/>
        <text x="172" y="28" text-anchor="middle" font-family='${FONT}' font-size="21" font-weight="500" fill="${C.grafit}">Scop comun</text>

        <!-- Capăt drept coborât și fragmentat în 3 segmente scurte separate (accent Livrare #D9432F) -->
        <g transform="rotate(-14 612 132)">
          <rect x="588" y="123" width="48" height="18" rx="5" fill="${C.livrare}"/>
        </g>
        <path d="M594 114 L582 104 M582 104 L591 103 M582 104 L584 113" fill="none" stroke="${C.livrareText}" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"/>

        <rect x="656" y="106" width="52" height="18" rx="5" fill="${C.livrare}" opacity=".85"/>
        <path d="M682 98 L682 82 M682 82 L676 88 M682 82 L688 88" fill="none" stroke="${C.livrareText}" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"/>

        <g transform="rotate(15 742 142)">
          <rect x="718" y="133" width="48" height="18" rx="5" fill="${C.livrareText}"/>
        </g>
        <path d="M764 134 L778 128 M778 128 L769 124 M778 128 L774 137" fill="none" stroke="${C.livrareText}" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"/>

        <text x="682" y="214" text-anchor="middle" font-family='${FONT}' font-size="22" font-weight="700" fill="${C.livrareText}">Obiective individuale</text>
      </svg>
    </div>

    <p class="corp-text">${s.corp}</p>
  </div>

  <div class="nota-card">
    <span class="nota-bara" style="background:${C.livrare}" aria-hidden="true"></span>
    <p class="nota-et" style="color:${C.livrareText}">${s.notaEticheta}</p>
    <p class="nota-txt">${s.nota}</p>
  </div>

  ${footerHtml(3)}
</div>`;
};

// ─── SLIDE 4 · 03 Echilibrul în mișcare ──────────────────────────────────────
const slide4 = () => {
  const s = CONTINUT.s4;
  return `<style>${CSS_BAZA}</style>
${topBandHtml()}
<div class="wrap">
  ${antetHtml(s, { tint: C.fluxTint, text: C.fluxText, border: 'rgb(26 140 143 / .24)' })}

  <div class="corp">
    <div class="diagrama-card">
      <svg class="diagrama-svg" viewBox="0 0 856 232" role="img" aria-label="Balanță orizontală în echilibru între Putere și Conexiune">
        <line x1="96" y1="120" x2="760" y2="120" stroke="${C.linie}" stroke-width="2" stroke-dasharray="6 7"/>
        <line x1="380" y1="178" x2="476" y2="178" stroke="${C.linieFin}" stroke-width="2.5" stroke-linecap="round"/>
        <polygon points="428,120 408,178 448,178" fill="${C.nisip}" stroke="${C.ink}" stroke-width="2.2" stroke-linejoin="round"/>

        <!-- Arc discret de reglaj bidirecțional între poluri -->
        <path d="M274 70 Q428 24 582 70" fill="none" stroke="${C.linieFin}" stroke-width="2.2" stroke-dasharray="6 6"/>
        <path d="M284 61 L272 70 L286 74" fill="none" stroke="${C.grafit}" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"/>
        <path d="M572 61 L584 70 L570 74" fill="none" stroke="${C.grafit}" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"/>

        <!-- Brațul perfect orizontal -->
        <line x1="156" y1="120" x2="700" y2="120" stroke="${C.ink}" stroke-width="4.5" stroke-linecap="round"/>

        <!-- Pol stâng egal: Putere (Anticipare #F4A024) -->
        <line x1="176" y1="108" x2="176" y2="120" stroke="${C.anticipare}" stroke-width="3"/>
        <rect x="104" y="82" width="144" height="26" rx="7" fill="${C.anticipare}"/>
        <text x="176" y="168" text-anchor="middle" font-family='${FONT}' font-size="24" font-weight="700" fill="${C.anticipareText}">Putere</text>
        <text x="176" y="198" text-anchor="middle" font-family='${FONT}' font-size="19" font-weight="400" fill="${C.grafit}">impulsul de a crește</text>

        <!-- Pol drept egal: Conexiune (Flux #1A8C8F) -->
        <line x1="680" y1="108" x2="680" y2="120" stroke="${C.flux}" stroke-width="3"/>
        <rect x="608" y="82" width="144" height="26" rx="7" fill="${C.flux}"/>
        <text x="680" y="168" text-anchor="middle" font-family='${FONT}' font-size="24" font-weight="700" fill="${C.fluxText}">Conexiune</text>
        <text x="680" y="198" text-anchor="middle" font-family='${FONT}' font-size="19" font-weight="400" fill="${C.grafit}">grija pentru întreg</text>
      </svg>
    </div>

    <p class="corp-text">${s.corp}</p>
  </div>

  <div class="nota-card">
    <span class="nota-bara" style="background:${C.flux}" aria-hidden="true"></span>
    <p class="nota-et" style="color:${C.fluxText}">${s.notaEticheta}</p>
    <p class="nota-txt">${s.nota}</p>
  </div>

  ${footerHtml(4)}
</div>`;
};

// ─── SLIDE 5 · 04 Metodologia Wise Teams ─────────────────────────────────────
const slide5 = () => {
  const s = CONTINUT.s5;
  return `<style>${CSS_BAZA}
.corp{gap:26px;padding:18px 0 22px}
.s5-intro{font:500 32px/1.34 ${FONT};color:${C.ink};letter-spacing:-.01em}
.cap-grid{
  display:grid;grid-template-columns:1fr 1fr;gap:20px;
}
.cap-card{
  background:${C.hartie};
  border-radius:18px;
  padding:24px 28px 26px;
  border:1px solid rgb(31 29 26 / .06);
  border-top:6px solid var(--k);
  display:flex;flex-direction:column;gap:8px;
}
.cap-nume{
  font:700 32px/1.1 ${FONT};
  letter-spacing:-.02em;
  color:var(--kt);
}
.cap-desc{
  font:400 24px/1.34 ${FONT};
  color:${C.grafit};
}
.nota-bara-4{
  position:absolute;left:18px;top:24px;bottom:24px;width:6px;
  display:grid;grid-template-rows:repeat(4,1fr);gap:3px;
}
.nota-bara-4 i{display:block;border-radius:3px}
.nota-card{padding:26px 34px 28px 44px;margin-bottom:26px}
.nota-txt{font-size:29px;line-height:1.34}
</style>
${topBandHtml()}
<div class="wrap">
  ${antetHtml(s, { tint: C.nisip, text: C.ink, border: C.linieFin })}

  <div class="corp">
    <p class="s5-intro">${s.corp}</p>
    <div class="cap-grid">
      ${s.capabilitati.map(c => `<div class="cap-card" style="--k:${c.col};--kt:${c.text}">
        <p class="cap-nume">${c.nume}</p>
        <p class="cap-desc">${c.desc}</p>
      </div>`).join('')}
    </div>
  </div>

  <div class="nota-card">
    <span class="nota-bara-4" aria-hidden="true">
      <i style="background:${C.flux}"></i>
      <i style="background:${C.incredere}"></i>
      <i style="background:${C.livrare}"></i>
      <i style="background:${C.anticipare}"></i>
    </span>
    <p class="nota-et" style="color:${C.grafit}">${s.notaEticheta}</p>
    <p class="nota-txt">${s.nota}</p>
  </div>

  ${footerHtml(5)}
</div>`;
};

// ─── SLIDE 6 · Invitație și închidere ────────────────────────────────────────
const slide6 = () => {
  const s = CONTINUT.s6;
  return `<style>${CSS_BAZA}
.wrap{padding:72px 80px 52px}
.s6-eb{
  font:600 20px/1 ${FONT};letter-spacing:.18em;text-transform:uppercase;color:${C.fluxText};
}
.s6-h1{
  margin-top:20px;
  font:700 72px/1.06 ${FONT};letter-spacing:-.035em;color:${C.ink};
  text-wrap:balance;
}
.s6-corp{
  flex:1;display:flex;flex-direction:column;justify-content:center;gap:28px;
  padding:20px 0 22px;
}
.invitatie-card{
  position:relative;
  background:${C.hartie};
  border-radius:22px;
  padding:40px 44px 42px 50px;
  border:1px solid rgb(31 29 26 / .06);
}
.invitatie-bara{
  position:absolute;left:20px;top:36px;bottom:36px;width:6px;border-radius:4px;
  background:${C.flux};
}
.invitatie-txt{
  font:400 33px/1.38 ${FONT};color:${C.ink};text-wrap:pretty;
}
.invitatie-txt b{font-weight:700;color:${C.ink}}
.cta-row{
  margin-top:32px;
  display:flex;align-items:center;gap:20px;flex-wrap:wrap;
}
.cta-pill{
  display:inline-flex;align-items:center;gap:16px;
  padding:20px 36px;border-radius:999px;
  background:${C.ink};color:#FFFFFF;
  font:700 28px/1 ${FONT};letter-spacing:-.01em;
}
.intrebare-card{
  position:relative;
  background:${C.nisip};
  border-radius:20px;
  padding:30px 38px 32px 46px;
}
.intrebare-bara{
  position:absolute;left:18px;top:26px;bottom:26px;width:6px;border-radius:4px;
  background:${C.anticipare};
}
.intrebare-txt{
  font:600 34px/1.28 ${FONT};letter-spacing:-.018em;color:${C.ink};
  text-wrap:balance;
}
.semnatura-row{
  flex:none;margin-bottom:24px;
  font:500 23px/1.3 ${FONT};color:${C.grafit};
}
.semnatura-row b{font-weight:600;color:${C.ink}}
</style>
${topBandHtml()}
<div class="wrap">
  <header class="antet">
    <p class="s6-eb">${s.eyebrow}</p>
    <h1 class="s6-h1">${s.titlu}</h1>
  </header>

  <div class="s6-corp">
    <div class="invitatie-card">
      <span class="invitatie-bara" aria-hidden="true"></span>
      <p class="invitatie-txt">${s.invitatie}</p>
      <div class="cta-row">
        <span class="cta-pill">
          <span>${CONTINUT.site}</span>
          <svg width="24" height="24" viewBox="0 0 24 24" fill="none" aria-hidden="true">
            <path d="M4 12h15m-5-5 5 5-5 5" stroke="${C.anticipare}" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round"/>
          </svg>
        </span>
      </div>
    </div>

    <div class="intrebare-card">
      <span class="intrebare-bara" aria-hidden="true"></span>
      <p class="intrebare-txt">${s.intrebare}</p>
    </div>
  </div>

  <p class="semnatura-row"><b>${CONTINUT.cofondatori}</b>, ${CONTINUT.cofondatoriRol}</p>

  ${footerHtml(6)}
</div>`;
};

const SLIDES = [
  ['slide-01-coperta', '01 / Copertă', slide1],
  ['slide-02-scop-comun', '02 / Scopul comun', slide2],
  ['slide-03-obiectiv-individual', '03 / Obiective individuale', slide3],
  ['slide-04-echilibrul', '04 / Echilibrul în mișcare', slide4],
  ['slide-05-metodologia-wise', '05 / Metodologia Wise Teams', slide5],
  ['slide-06-invitatie', '06 / Invitație', slide6],
];

// Verificări DOM automate pe fiecare slide: font, diacritice, reguli canonice Wise (0 interpuncte, 0 liniuțe lungi, 0 bile în afara siglei), overflow, margini, suprapuneri.
const VERIF_JS = `(() => {
  const out = [];
  const txt = document.body.textContent || '';
  const fontOk = document.fonts.check('700 40px Poppins')
    || document.fonts.check('700 40px "Avenir Next"')
    || /Poppins|Avenir/i.test(getComputedStyle(document.body).fontFamily);
  if (!fontOk) out.push('font Poppins/Avenir Next neîncărcat');
  if (/[\\u015E\\u015F\\u0162\\u0163]/.test(txt)) out.push('diacritică cu sedilă');
  if (/\\u00B7/.test(txt)) out.push('interpunct interzis (·)');
  if (/[\\u2014\\u2013]/.test(txt)) out.push('liniuță lungă interzisă (—/–)');
  if (/bemore|alexandrumolea/i.test(txt)) out.push('brand greșit în text');
  const bile = document.querySelectorAll('svg:not(.wm) circle, svg:not(.wm) ellipse');
  if (bile.length) out.push('bile decorative interzise: ' + bile.length);

  const wrap = document.querySelector('.wrap');
  const wr = wrap.getBoundingClientRect();
  if (wrap.scrollHeight > wrap.clientHeight + 2) out.push('overflow vertical: ' + wrap.scrollHeight + '>' + wrap.clientHeight);
  if (wrap.scrollWidth > wrap.clientWidth + 2) out.push('overflow orizontal');

  const els = [...document.querySelectorAll('h1,p,footer,.diagrama-card,.nota-card,.cap-card,.invitatie-card,.intrebare-card')].filter(e => {
    const cs = getComputedStyle(e);
    return cs.display !== 'none' && e.getBoundingClientRect().width > 0;
  });
  for (const el of els) {
    const r = el.getBoundingClientRect();
    if (r.left < wr.left + 40 || r.right > wr.right - 40 || r.top < wr.top + 24 || r.bottom > wr.bottom - 20) {
      out.push('aproape de margine: ' + el.textContent.trim().slice(0, 32));
    }
    if (el.tagName === 'P' || el.tagName === 'H1') {
      if (el.scrollWidth > el.clientWidth + 2) out.push('text tăiat orizontal: ' + el.textContent.trim().slice(0, 32));
    }
  }
  const kids = [...wrap.children].map(c => [c.className || c.tagName, c.getBoundingClientRect()]);
  for (let i = 0; i < kids.length; i++) {
    for (let j = i + 1; j < kids.length; j++) {
      const [na, a] = kids[i], [nb, b] = kids[j];
      if (a.bottom > b.top + 1 && b.bottom > a.top + 1 && a.right > b.left + 1 && b.right > a.left + 1) {
        out.push('suprapunere blocuri: ' + na + ' / ' + nb);
      }
    }
  }
  return out;
})()`;

const tmp = mkdtempSync(join(tmpdir(), 'carusel-wise-'));
const br = await launch({ port: 9373 });

try {
  // 1. Randarea celor 6 PNG-uri 1080×1350
  for (const [nume, , fn] of SLIDES) {
    const f = join(tmp, `${nume}.html`);
    writeFileSync(f, `<!doctype html><html lang="ro"><head><meta charset="utf-8"><meta name="color-scheme" content="light"></head><body>${fn()}</body></html>`);
    const p = await br.open(pathToFileURL(f).href);
    await br.send('Emulation.setEmulatedMedia', { features: [{ name: 'prefers-color-scheme', value: 'light' }] }, p.sessionId);
    await br.send('Emulation.setDeviceMetricsOverride', { width: W, height: H, deviceScaleFactor: 1, mobile: false }, p.sessionId);
    await br.evaluate(p, 'document.fonts.ready.then(()=>new Promise(r=>setTimeout(r,450)))');
    const errs = await br.evaluate(p, VERIF_JS);
    const outPng = join(HERE, `${nume}.png`);
    await br.screenshot(p, outPng);
    console.log(nume.padEnd(32), errs.length ? errs : 'OK', Math.round(statSync(outPng).size / 1024) + ' KB');
  }

  // 2. PDF multi-pagină (6 pagini exact 1080×1350 = 4:5, fără margini albe sau pagini goale)
  const pagini = SLIDES.map(([n]) => join(HERE, `${n}.png`));
  const fPdf = join(tmp, 'carusel.html');
  writeFileSync(fPdf, `<!doctype html><html><head><meta charset="utf-8"><style>
    @page{margin:0;size:${W / 96}in ${H / 96}in}
    *{margin:0;padding:0;box-sizing:border-box}
    html,body{width:100%;height:100%;background:${C.cream}}
    img{display:block;width:100vw;height:100vh;object-fit:cover;break-after:page;page-break-after:always}
    img:last-child{break-after:auto;page-break-after:auto}
  </style></head><body>${pagini.map(s => `<img src="${pathToFileURL(s).href}" alt="">`).join('')}</body></html>`);
  const pPdf = await br.open(pathToFileURL(fPdf).href);
  await br.evaluate(pPdf, 'Promise.all([...document.images].map(i=>i.decode()))');
  const { data } = await br.send('Page.printToPDF', {
    paperWidth: W / 96,
    paperHeight: H / 96,
    printBackground: true,
    preferCSSPageSize: true,
    marginTop: 0, marginBottom: 0, marginLeft: 0, marginRight: 0,
  }, pPdf.sessionId);
  const outPdf = join(HERE, 'carusel-wise-obiective-2026-12.pdf');
  writeFileSync(outPdf, Buffer.from(data, 'base64'));
  console.log('carusel-wise-obiective-2026-12.pdf'.padEnd(36), pagini.length + ' pagini', (statSync(outPdf).size / 1048576).toFixed(2) + ' MB');

  // 3. Planșa de ansamblu (previzualizare-grid.png: 3 sus + 3 jos pe fundal neutru cald)
  const GW = 1800, GH = 1620;
  const fGrid = join(tmp, 'grid.html');
  const item = ([n, lbl]) => `<figure class="tile">
    <img src="${pathToFileURL(join(HERE, `${n}.png`)).href}" alt="${lbl}">
    <figcaption>${lbl}</figcaption>
  </figure>`;
  writeFileSync(fGrid, `<!doctype html><html lang="ro"><head><meta charset="utf-8"><meta name="color-scheme" content="light"><style>
    :root{color-scheme:light}
    *{box-sizing:border-box;margin:0;padding:0}
    html,body{width:${GW}px;height:${GH}px;overflow:hidden;background:#EAE5DC;color:${C.ink};font-family:${FONT};-webkit-font-smoothing:antialiased}
    body{padding:48px 68px 44px;display:flex;flex-direction:column;justify-content:space-between}
    .cap{display:flex;justify-content:space-between;align-items:baseline;padding-bottom:22px;border-bottom:1.5px solid rgb(31 29 26 / .12)}
    .cap h1{font:700 34px/1 ${FONT};letter-spacing:-.025em;color:${C.ink}}
    .cap p{font:500 21px/1 ${FONT};color:${C.grafit}}
    .rand{display:flex;justify-content:center;gap:44px}
    .tile{width:520px;display:flex;flex-direction:column;align-items:center;gap:14px}
    .tile img{display:block;width:520px;height:650px;border-radius:16px;box-shadow:0 20px 44px -22px rgb(31 29 26 / .28),0 0 0 1px rgb(31 29 26 / .08)}
    .tile figcaption{font:600 20px/1 ${FONT};color:${C.grafit};letter-spacing:.01em}
  </style></head><body>
    <header class="cap">
      <h1>Carousel LinkedIn, Wise Teams: Scopul comun vs. obiectivul individual</h1>
      <p>Wise Teams / 6 slide-uri / 1080×1350 (4:5)</p>
    </header>
    <section class="rand">${SLIDES.slice(0, 3).map(item).join('')}</section>
    <section class="rand">${SLIDES.slice(3).map(item).join('')}</section>
  </body></html>`);
  const pGrid = await br.open(pathToFileURL(fGrid).href);
  await br.send('Emulation.setDeviceMetricsOverride', { width: GW, height: GH, deviceScaleFactor: 1, mobile: false }, pGrid.sessionId);
  await br.evaluate(pGrid, 'Promise.all([document.fonts.ready,...[...document.images].map(i=>i.decode())]).then(()=>new Promise(r=>setTimeout(r,300)))');
  const outGrid = join(HERE, 'previzualizare-grid.png');
  await br.screenshot(pGrid, outGrid);
  console.log('previzualizare-grid.png'.padEnd(36), 'OK', Math.round(statSync(outGrid).size / 1024) + ' KB');

  // 4. Verificare obligatorie cu --force-dark-mode (D-107): Chrome separat, fără fișier rezidual în repo
  const fDark = join(tmp, 'slide-02-scop-comun.html');
  const darkPng = join(tmp, 'dark-test.png');
  await new Promise((res, rej) => {
    const ch = spawn('/Applications/Google Chrome.app/Contents/MacOS/Google Chrome', [
      '--headless=new', '--force-dark-mode', '--no-first-run', '--no-default-browser-check',
      `--user-data-dir=${join(tmp, 'prof-dark')}`,
      `--window-size=${W},${H}`,
      `--screenshot=${darkPng}`,
      pathToFileURL(fDark).href,
    ], { stdio: 'ignore' });
    ch.on('exit', c => (c === 0 ? res() : rej(new Error('Chrome --force-dark-mode exit ' + c))));
  });
  const b64Light = 'data:image/png;base64,' + readFileSync(join(HERE, 'slide-02-scop-comun.png')).toString('base64');
  const b64Dark = 'data:image/png;base64,' + readFileSync(darkPng).toString('base64');
  const pCmp = await br.open('about:blank');
  const darkCheck = await br.evaluate(pCmp, `(async()=>{
    const load = src => new Promise((r,j)=>{const i=new Image();i.onload=()=>r(i);i.onerror=j;i.src=src;});
    const [a, b] = await Promise.all([load(${JSON.stringify(b64Light)}), load(${JSON.stringify(b64Dark)})]);
    const lum = img => {
      const c = document.createElement('canvas'); c.width = img.width; c.height = img.height;
      const g = c.getContext('2d'); g.drawImage(img, 0, 0);
      const px = (x, y) => g.getImageData(x, y, 1, 1).data;
      const fundal = px(40, 200), card = px(540, 560);
      return { fundal: [fundal[0], fundal[1], fundal[2]], card: [card[0], card[1], card[2]] };
    };
    return { light: lum(a), forceDark: lum(b) };
  })()`);
  const diff = Math.abs(darkCheck.light.fundal[0] - darkCheck.forceDark.fundal[0])
    + Math.abs(darkCheck.light.fundal[1] - darkCheck.forceDark.fundal[1])
    + Math.abs(darkCheck.light.fundal[2] - darkCheck.forceDark.fundal[2])
    + Math.abs(darkCheck.light.card[0] - darkCheck.forceDark.card[0])
    + Math.abs(darkCheck.light.card[1] - darkCheck.forceDark.card[1])
    + Math.abs(darkCheck.light.card[2] - darkCheck.forceDark.card[2]);
  console.log('--force-dark-mode check'.padEnd(36), diff < 20 ? 'OK (rămâne Cream/Lumină)' : 'ATENȚIE: S-A ÎNTUNECAT!', JSON.stringify(darkCheck));
} finally {
  br.close();
  rmSync(tmp, { recursive: true, force: true });
}
