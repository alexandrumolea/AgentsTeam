// Carousel LinkedIn Wise Teams (v2, 7 slide-uri de sine stătătoare): Scopul comun vs. obiectivul individual — 1080×1350 + PDF 4:5 + grid 4×3.
// Autor vizual: Ioana (2026-12-18). Texte: Clara (`team/clara/documente/drafts/linkedin-obiective-comune-vs-individuale-2026-12-18.md`).
// Brand: exclusiv Wise Teams (manual-wise-v1.html + iCloud The-Wise-proiect/00-Instructiuni-proiect-The-Wise.md).
// Reguli canonice: Cream #F7F5F0, Ink #1F1D1A, cele 4 capabilități, zero interpuncte, zero liniuțe lungi, zero bile/rețele decorative (exceptând sigla oficială wise), color-scheme: light.
// Rulare din rădăcina repo-ului:  node team/ioana/documente/carusel-wise-obiective-2026-12/gen.mjs
import { readFileSync, writeFileSync, readdirSync, unlinkSync, mkdtempSync, statSync, rmSync } from 'node:fs';
import { join, dirname } from 'node:path';
import { tmpdir } from 'node:os';
import { fileURLToPath, pathToFileURL } from 'node:url';
import { spawn } from 'node:child_process';
import { launch } from '../../../../curs/teste/cdp.mjs';

const HERE = dirname(fileURLToPath(import.meta.url));
const W = 1080;
const H = 1350;
const FONT = '"Poppins","Avenir Next",Avenir,"Helvetica Neue",Arial,sans-serif';

// Paleta canonică Wise Teams (00-Instructiuni-proiect-The-Wise.md) + variante de text WCAG AA (≥ 5:1 pe Cream/Alb/Tint).
const C = {
  cream: '#F7F5F0',
  hartie: '#FFFFFF',
  nisip: '#EFEAE0',
  linie: '#E4DDD2',
  linieFin: '#D5CEC2',
  ink: '#1F1D1A',
  grafit: '#5E5A55',
  // Cele 4 capabilități oficiale (forme / accente) + text AA + tinte calme pentru badge-uri și carduri de concluzie
  flux: '#1A8C8F',
  fluxText: '#147275',
  fluxTint: '#ECF5F5',
  incredere: '#3B4FC4',
  incredereText: '#3345B0',
  incredereTint: '#EFF2FB',
  livrare: '#D9432F',
  livrareText: '#B83220',
  livrareTint: '#FBF0EE',
  anticipare: '#F4A024',
  anticipareText: '#8F5500',
  anticipareTint: '#FBF3E6',
};

// Toate textele într-un singur loc (verbatim din draftul Clarei v3/v2, cu bold discret doar pe expresiile-ancoră).
const CONTINUT = {
  cofondatori: 'Alex Molea & Andreea Cimpoeșu',
  cofondatoriRol: 'co-fondatori Wise Teams',
  brand: 'Wise Teams',
  site: 'thewise.team',

  s1: {
    eyebrow: 'WISE TEAMS',
    titlu: 'Scopul comun sau obiectivul individual?',
    subtitlu: 'De ce eșuează ambele extreme în echipele de conducere și cum poți ține ambele pe masă.',
    cuprins: [
      { nr: '01', text: 'De ce „lasă-ți agenda la ușă” nu merge', col: C.anticipare, txt: C.anticipareText, tint: C.anticipareTint },
      { nr: '02', text: 'Costul fiecărei extreme în echipă', col: C.livrare, txt: C.livrareText, tint: C.livrareTint },
      { nr: '03', text: 'Echilibrul și Oglinda comună (Wise Teams)', col: C.flux, txt: C.fluxText, tint: C.fluxTint },
    ],
    invitatie: 'Citește mai departe',
  },
  s2: {
    numar: '01',
    eticheta: 'Adevărul pe care îl ignorăm',
    titlu: '„Lasă-ți agenda la ușă” e o cerere nerealistă.',
    sursa: 'Adam Kahane, Facilitating Breakthrough',
    puncte: [
      'În aproape orice grup, doar <b>1 sau 2 oameni</b> (liderul și eventual facilitatorul) au interese identice cu sarcina colectivă.',
      'Restul vin cu propriile <b>nevoi, ambiții și mize de rol</b>, aliniate doar parțial cu grupul.',
      '<b>Obiectivul personal îl simți</b>, iar la cel comun îți asumi să contribui. Nu mereu poți rezona perfect cu el și nu cred că este necesar.',
    ],
    concluzieEt: 'Punct cheie',
    concluzie: 'Problema nu e că avem obiective individuale, ci că ne prefacem că nu există.',
  },
  s3: {
    numar: '02',
    eticheta: 'Extrema 1: Când scopul comun înghite tot',
    titlu: 'Ce pierzi când ignori obiectivele individuale?',
    puncte: [
      'Obiectivul personal ține de o <b>nevoie de bază</b>: să crești, să ai autonomie și control asupra propriului drum.',
      'Când scopul echipei <b>înghite spațiul personal</b>, omul nu mai are loc pentru propria direcție.',
      '<b>Consecințe vizibile:</b> conformare mecanică („fac doar ce mi se cere”), oboseală, rezistență tăcută sau momentul când lași armele pe masă.',
    ],
    concluzieEt: 'Întrebare de oglindă',
    concluzie: 'În echipa ta, oamenii își pot spune deschis obiectivele personale, sau le țin ascunse?',
  },
  s4: {
    numar: '03',
    eticheta: 'Extrema 2: Când fiecare trage doar pentru el',
    titlu: 'Ce pierzi când rămân doar obiectivele individuale?',
    puncte: [
      '<b>Autonomia fără coordonare</b> (abordarea pur orizontală, cum îi spune Kahane) pare la început libertate și inițiativă.',
      'Fără un scop comun care să lege eforturile, inițiativele rămân izolate, au <b>impact mic</b> și duc la <b>fragmentare și blocaj</b>.',
      '<b>Consecința reală:</b> pierzi avantajul unei echipe (perspective diferite, resurse comune și sprijin în provocări mari).',
    ],
    concluzieEt: 'Punct cheie',
    concluzie: 'Când fiecare își vede doar de drumul lui, echipa devine o sumă de oameni ocupați, nu un grup care construiește împreună.',
  },
  s5: {
    numar: '04',
    eticheta: 'Echilibrul în mișcare',
    titlu: 'Putere și conexiune, nu una în locul celeilalte.',
    puncte: [
      'Adam Kahane (după Paul Tillich) le numește <b>putere</b> (impulsul fiecăruia de a crește) și <b>conexiune</b> (grija pentru întreg).',
      '<b>Puterea fără conexiune</b> fragmentează echipa. <b>Conexiunea fără putere</b> sufocă oamenii. Împreună, se susțin reciproc.',
      'Într-o echipă, <b>agreăm explicit</b> că punem efort către obiectivul comun, dar respectăm și obiectivele individuale ale fiecăruia și lăsăm spațiu pentru ele.',
    ],
    concluzieEt: 'Punct cheie',
    concluzie: 'Colaborarea sănătoasă nu cere să renunți la tine, ci să alternezi conștient între unitate și autonomie.',
  },
  s6: {
    numar: '05',
    eticheta: 'Cum lucrăm în Wise Teams',
    titlu: 'Începem cu Oglinda comună, nu cu presupuneri.',
    intro: 'În <b>Wise Teams</b> (Alex Molea și Andreea Cimpoeșu), fiecare membru răspunde întâi <b>individual</b> la <b>Strategic Focus Tool</b> (16 comportamente), ca perspectiva fiecăruia să fie văzută, nu ascunsă la ușă.',
    capabilitatiTitlu: 'Cele 4 capabilități pe care le cartografiem',
    capabilitati: [
      { nume: 'Flux', desc: 'cum circulă munca și deciziile', col: C.flux, text: C.fluxText },
      { nume: 'Încredere', desc: 'cât adevăr poate duce echipa', col: C.incredere, text: C.incredereText },
      { nume: 'Livrare', desc: 'aliniere la început, consecvență după', col: C.livrare, text: C.livrareText },
      { nume: 'Anticipare', desc: 'loc pentru ce urmează', col: C.anticipare, text: C.anticipareText },
    ],
    concluzieEt: 'Oglinda comună',
    concluzie: 'Punem totul împreună, iar echipa vede unde există aliniere, unde sunt tensiuni și ce pași poate alege spre <b>o echipă emergentă</b> (unde interacțiunea depășește suma eforturilor individuale).',
  },
  s7: {
    numar: '06',
    eticheta: 'Invitație pentru managerii de manageri',
    titlu: 'Ești manager de manageri?',
    invitatie: 'Dacă ești curios unde trage balanța în echipa ta și cum arată prima ei hartă din perspectiva ta, poți completa formularul <b>Strategic Focus Tool</b> pe <b>thewise.team</b> (16 comportamente, durează câteva minute).',
    intrebareEt: 'Întrebarea de final',
    intrebare: 'În echipa ta, ce consecință vezi cel mai clar zi de zi: oboseala oamenilor fără spațiu personal, sau fragmentarea dintre obiective?',
  },
};

// Sigla oficială Wise Teams (reconstruită după brand-wise/elemente/wordmark.svg — singurul loc unde apar noduri).
function wordmark({ h = 40, text = C.anticipare, nod = C.ink } = {}) {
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

// Footer unitar pe toate cele 7 slide-uri: sigla wise stânga + segmente progres + paginație dreapta (zero interpuncte).
const footerHtml = (nr) => {
  const segs = Array.from({ length: 7 }, (_, i) => {
    const cls = i + 1 === nr ? 'seg activ' : i + 1 < nr ? 'seg trecut' : 'seg';
    return `<i class="${cls}"></i>`;
  }).join('');
  return `<footer class="footer">
    ${wordmark({ h: 40 })}
    <div class="progres">
      <div class="segmente" aria-hidden="true">${segs}</div>
      <span class="pagina">${nr} / 7</span>
    </div>
  </footer>`;
};

const antetHtml = (s, { col, tint, text, border, bara4 = false }) => `<header class="antet">
  <div class="eyebrow-row">
    <span class="eyebrow-num" style="background:${tint};color:${text};border-color:${border}">${s.numar}</span>
    <span class="eyebrow-sep" aria-hidden="true">/</span>
    <span class="eyebrow" style="color:${text}">${s.eticheta}</span>
  </div>
  <h1 class="titlu">${s.titlu}</h1>
  ${s.sursa ? `<p class="sursa-citat">${s.sursa}</p>` : ''}
  ${bara4
    ? `<div class="antet-bara4" aria-hidden="true"><i style="background:${C.flux}"></i><i style="background:${C.incredere}"></i><i style="background:${C.livrare}"></i><i style="background:${C.anticipare}"></i></div>`
    : `<div class="antet-linie" style="background:${col}" aria-hidden="true"></div>`}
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
  padding:56px 74px 48px;
  display:flex;flex-direction:column;
}

/* Antet standard 01–06 */
.antet{flex:none}
.eyebrow-row{display:flex;align-items:center;gap:12px}
.eyebrow-num{
  display:inline-flex;align-items:center;justify-content:center;
  min-width:46px;height:36px;padding:0 11px;border-radius:9px;
  border:1.5px solid transparent;
  font:700 19px/1 ${FONT};letter-spacing:.05em;font-variant-numeric:tabular-nums;flex:none;
}
.eyebrow-sep{font:500 20px/1 ${FONT};color:${C.linieFin};flex:none}
.eyebrow{
  font:600 18px/1.15 ${FONT};
  letter-spacing:.12em;text-transform:uppercase;
}
.titlu{
  margin-top:20px;
  font:700 47px/1.1 ${FONT};
  letter-spacing:-.03em;color:${C.ink};
  text-wrap:balance;
}
.sursa-citat{
  margin-top:10px;
  font:500 21px/1.25 ${FONT};
  color:${C.grafit};
}
.antet-linie{
  margin-top:20px;width:72px;height:4px;border-radius:2px;
}
.antet-bara4{
  margin-top:20px;display:grid;grid-template-columns:repeat(4,24px);gap:6px;
}
.antet-bara4 i{display:block;height:4px;border-radius:2px}

/* Zona centrală: 3 puncte cheie structurate */
.corp{
  flex:1;min-height:0;
  display:flex;flex-direction:column;justify-content:center;gap:18px;
  padding:20px 0 22px;
}
.punct-card{
  background:${C.hartie};
  border-radius:18px;
  padding:24px 30px;
  border:1px solid rgb(31 29 26 / .06);
  display:grid;grid-template-columns:44px 1fr;gap:22px;align-items:start;
}
.punct-nr{
  width:44px;height:44px;border-radius:11px;
  display:flex;align-items:center;justify-content:center;
  font:700 21px/1 ${FONT};font-variant-numeric:tabular-nums;
  border:1.5px solid transparent;margin-top:2px;
}
.punct-txt{
  font:400 26px/1.38 ${FONT};
  letter-spacing:-.008em;color:${C.ink};
  text-wrap:pretty;
}
.punct-txt b{font-weight:700;color:${C.ink}}

/* Cardul de concluzie jos (distinct vizual de cele 3 carduri albe) */
.concluzie-card{
  flex:none;
  position:relative;
  border-radius:18px;
  padding:24px 32px 26px 42px;
  border:1px solid rgb(31 29 26 / .07);
  margin-bottom:24px;
}
.concluzie-bara{
  position:absolute;left:18px;top:22px;bottom:22px;width:6px;border-radius:4px;
}
.concluzie-et{
  font:700 17px/1 ${FONT};
  letter-spacing:.15em;text-transform:uppercase;
}
.concluzie-txt{
  margin-top:10px;
  font:600 26px/1.36 ${FONT};
  letter-spacing:-.01em;color:${C.ink};
  text-wrap:pretty;
}
.concluzie-txt b{font-weight:700;color:${C.ink}}

/* Footer unitar pe toate cele 7 slide-uri */
.footer{
  flex:none;
  padding-top:22px;
  border-top:1.5px solid ${C.linie};
  display:flex;align-items:center;justify-content:space-between;gap:20px;
}
.wm{display:block;flex:none}
.progres{display:flex;align-items:center;gap:16px;flex:none}
.segmente{display:flex;align-items:center;gap:6px}
.seg{height:5px;width:13px;border-radius:3px;background:${C.linie}}
.seg.trecut{background:rgb(31 29 26 / .32)}
.seg.activ{width:30px;background:${C.ink}}
.pagina{font:600 21px/1 ${FONT};color:${C.grafit};font-variant-numeric:tabular-nums;white-space:nowrap}
`;

// Helper pentru slide-urile 2–5 (01..04): antet + 3 puncte cheie + card de concluzie jos
const slidePuncte = (nrPagina, s, tema) => `<style>${CSS_BAZA}</style>
${topBandHtml()}
<div class="wrap">
  ${antetHtml(s, tema)}

  <div class="corp">
    ${s.puncte.map((txt, idx) => `<div class="punct-card">
      <span class="punct-nr" style="background:${tema.tint};color:${tema.text};border-color:${tema.border}">${idx + 1}</span>
      <p class="punct-txt">${txt}</p>
    </div>`).join('')}
  </div>

  <div class="concluzie-card" style="background:${tema.tint};border-color:${tema.border}">
    <span class="concluzie-bara" style="background:${tema.col}" aria-hidden="true"></span>
    <p class="concluzie-et" style="color:${tema.text}">${s.concluzieEt}</p>
    <p class="concluzie-txt">${s.concluzie}</p>
  </div>

  ${footerHtml(nrPagina)}
</div>`;

// ─── SLIDE 1 · Copertă cu cuprins în 3 repere ────────────────────────────────
const slide1 = () => {
  const s = CONTINUT.s1;
  return `<style>${CSS_BAZA}
.wrap{padding:64px 76px 48px}
.coperta-sus{flex:none;display:flex;align-items:center;justify-content:space-between}
.coperta-eb{font:600 20px/1 ${FONT};letter-spacing:.2em;text-transform:uppercase;color:${C.grafit}}
.hero-coperta{
  flex:1;display:flex;flex-direction:column;justify-content:center;
  padding:18px 0 20px;
}
.coperta-h1{
  font:700 72px/1.06 ${FONT};
  letter-spacing:-.036em;color:${C.ink};
  text-wrap:balance;
}
.bara-4{
  display:grid;grid-template-columns:repeat(4,34px);gap:8px;
  margin:32px 0 28px;
}
.bara-4 i{display:block;height:6px;border-radius:3px}
.coperta-sub{
  max-width:840px;
  font:400 32px/1.38 ${FONT};
  color:${C.grafit};
  text-wrap:pretty;
}
.cuprins{
  margin-top:38px;
  display:flex;flex-direction:column;gap:14px;
}
.cuprins-item{
  background:${C.hartie};
  border-radius:16px;
  padding:18px 24px;
  border:1px solid rgb(31 29 26 / .06);
  display:grid;grid-template-columns:52px 1fr;gap:18px;align-items:center;
}
.cuprins-nr{
  width:52px;height:40px;border-radius:10px;
  display:flex;align-items:center;justify-content:center;
  font:700 19px/1 ${FONT};font-variant-numeric:tabular-nums;
  border:1.5px solid transparent;
}
.cuprins-txt{
  font:600 25px/1.28 ${FONT};letter-spacing:-.01em;color:${C.ink};
}
.coperta-jos{
  flex:none;margin-bottom:24px;
  display:flex;align-items:flex-end;justify-content:space-between;gap:24px;
}
.autori{display:flex;flex-direction:column;gap:5px}
.autori-nume{font:600 24px/1.15 ${FONT};color:${C.ink}}
.autori-brand{font:500 20px/1.15 ${FONT};color:${C.grafit}}
.swipe-cta{
  display:inline-flex;align-items:center;gap:10px;
  font:600 22px/1 ${FONT};color:${C.ink};
}
</style>
${topBandHtml()}
<div class="wrap">
  <div class="coperta-sus">
    <span class="coperta-eb">${s.eyebrow}</span>
  </div>

  <div class="hero-coperta">
    <h1 class="coperta-h1">${s.titlu}</h1>

    <div class="bara-4" aria-hidden="true">
      <i style="background:${C.flux}"></i>
      <i style="background:${C.incredere}"></i>
      <i style="background:${C.livrare}"></i>
      <i style="background:${C.anticipare}"></i>
    </div>

    <p class="coperta-sub">${s.subtitlu}</p>

    <div class="cuprins">
      ${s.cuprins.map(c => `<div class="cuprins-item">
        <span class="cuprins-nr" style="background:${c.tint};color:${c.txt};border-color:${c.col}38">${c.nr}</span>
        <p class="cuprins-txt">${c.text}</p>
      </div>`).join('')}
    </div>
  </div>

  <div class="coperta-jos">
    <div class="autori">
      <span class="autori-nume">${CONTINUT.cofondatori}</span>
      <span class="autori-brand">${CONTINUT.brand}</span>
    </div>
    <span class="swipe-cta">
      <span>${s.invitatie}</span>
      <svg width="22" height="22" viewBox="0 0 24 24" fill="none" aria-hidden="true">
        <path d="M4 12h15m-5-5 5 5-5 5" stroke="${C.ink}" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"/>
      </svg>
    </span>
  </div>

  ${footerHtml(1)}
</div>`;
};

// ─── SLIDE 2 · 01 Adevărul pe care îl ignorăm ────────────────────────────────
const slide2 = () => slidePuncte(2, CONTINUT.s2, {
  col: C.anticipare,
  text: C.anticipareText,
  tint: C.anticipareTint,
  border: 'rgb(244 160 36 / .28)',
});

// ─── SLIDE 3 · 02 Extrema 1: Când scopul comun înghite tot ───────────────────
const slide3 = () => slidePuncte(3, CONTINUT.s3, {
  col: C.incredere,
  text: C.incredereText,
  tint: C.incredereTint,
  border: 'rgb(59 79 196 / .22)',
});

// ─── SLIDE 4 · 03 Extrema 2: Când fiecare trage doar pentru el ───────────────
const slide4 = () => slidePuncte(4, CONTINUT.s4, {
  col: C.livrare,
  text: C.livrareText,
  tint: C.livrareTint,
  border: 'rgb(217 67 47 / .24)',
});

// ─── SLIDE 5 · 04 Echilibrul în mișcare ──────────────────────────────────────
const slide5 = () => slidePuncte(5, CONTINUT.s5, {
  col: C.flux,
  text: C.fluxText,
  tint: C.fluxTint,
  border: 'rgb(26 140 143 / .24)',
});

// ─── SLIDE 6 · 05 Cum lucrăm în Wise Teams ───────────────────────────────────
const slide6 = () => {
  const s = CONTINUT.s6;
  return `<style>${CSS_BAZA}
.corp{gap:22px;padding:18px 0 20px}
.s6-intro{
  font:400 26px/1.38 ${FONT};color:${C.ink};letter-spacing:-.006em;text-wrap:pretty;
}
.s6-intro b{font-weight:700;color:${C.ink}}
.cap-lbl{
  font:600 17px/1 ${FONT};letter-spacing:.14em;text-transform:uppercase;color:${C.grafit};
  margin-bottom:-8px;
}
.cap-grid{display:grid;grid-template-columns:1fr 1fr;gap:18px}
.cap-card{
  background:${C.hartie};
  border-radius:18px;
  padding:22px 26px 24px;
  border:1px solid rgb(31 29 26 / .06);
  border-top:6px solid var(--k);
  display:flex;flex-direction:column;gap:8px;
}
.cap-nume{font:700 30px/1.1 ${FONT};letter-spacing:-.02em;color:var(--kt)}
.cap-desc{font:400 23px/1.34 ${FONT};color:${C.grafit}}
.concluzie-bara-4{
  position:absolute;left:18px;top:22px;bottom:22px;width:6px;
  display:grid;grid-template-rows:repeat(4,1fr);gap:3px;
}
.concluzie-bara-4 i{display:block;border-radius:3px}
.concluzie-card{background:${C.nisip};border-color:${C.linie}}
.concluzie-txt{font-weight:400;font-size:25px;line-height:1.36}
</style>
${topBandHtml()}
<div class="wrap">
  ${antetHtml(s, { col: C.ink, tint: C.nisip, text: C.ink, border: C.linieFin, bara4: true })}

  <div class="corp">
    <p class="s6-intro">${s.intro}</p>
    <p class="cap-lbl">${s.capabilitatiTitlu}</p>
    <div class="cap-grid">
      ${s.capabilitati.map(c => `<div class="cap-card" style="--k:${c.col};--kt:${c.text}">
        <p class="cap-nume">${c.nume}</p>
        <p class="cap-desc">${c.desc}</p>
      </div>`).join('')}
    </div>
  </div>

  <div class="concluzie-card">
    <span class="concluzie-bara-4" aria-hidden="true">
      <i style="background:${C.flux}"></i>
      <i style="background:${C.incredere}"></i>
      <i style="background:${C.livrare}"></i>
      <i style="background:${C.anticipare}"></i>
    </span>
    <p class="concluzie-et" style="color:${C.ink}">${s.concluzieEt}</p>
    <p class="concluzie-txt">${s.concluzie}</p>
  </div>

  ${footerHtml(6)}
</div>`;
};

// ─── SLIDE 7 · 06 Invitație pentru managerii de manageri ─────────────────────
const slide7 = () => {
  const s = CONTINUT.s7;
  return `<style>${CSS_BAZA}
.titlu{font-size:66px;line-height:1.06;letter-spacing:-.035em}
.s7-corp{
  flex:1;display:flex;flex-direction:column;justify-content:center;gap:24px;
  padding:20px 0 22px;
}
.invitatie-card{
  position:relative;
  background:${C.hartie};
  border-radius:20px;
  padding:36px 40px 38px 48px;
  border:1px solid rgb(31 29 26 / .06);
}
.invitatie-bara{
  position:absolute;left:18px;top:32px;bottom:32px;width:6px;border-radius:4px;
  background:${C.flux};
}
.invitatie-txt{
  font:400 29px/1.38 ${FONT};color:${C.ink};text-wrap:pretty;
}
.invitatie-txt b{font-weight:700;color:${C.ink}}
.cta-row{margin-top:30px;display:flex;align-items:center}
.cta-pill{
  display:inline-flex;align-items:center;gap:16px;
  padding:19px 34px;border-radius:999px;
  background:${C.ink};color:#FFFFFF;
  font:700 27px/1 ${FONT};letter-spacing:-.01em;
}
.intrebare-card{
  position:relative;
  background:${C.anticipareTint};
  border-radius:18px;
  padding:28px 34px 30px 44px;
  border:1px solid rgb(244 160 36 / .28);
}
.intrebare-bara{
  position:absolute;left:18px;top:24px;bottom:24px;width:6px;border-radius:4px;
  background:${C.anticipare};
}
.intrebare-et{
  font:700 17px/1 ${FONT};letter-spacing:.15em;text-transform:uppercase;color:${C.anticipareText};
}
.intrebare-txt{
  margin-top:10px;
  font:600 29px/1.34 ${FONT};letter-spacing:-.012em;color:${C.ink};
  text-wrap:pretty;
}
.semnatura-row{
  flex:none;margin-bottom:22px;
  font:500 23px/1.3 ${FONT};color:${C.grafit};
}
.semnatura-row b{font-weight:600;color:${C.ink}}
</style>
${topBandHtml()}
<div class="wrap">
  ${antetHtml(s, { col: C.flux, tint: C.fluxTint, text: C.fluxText, border: 'rgb(26 140 143 / .24)' })}

  <div class="s7-corp">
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
      <p class="intrebare-et">${s.intrebareEt}</p>
      <p class="intrebare-txt">${s.intrebare}</p>
    </div>
  </div>

  <p class="semnatura-row"><b>${CONTINUT.cofondatori}</b>, ${CONTINUT.cofondatoriRol}</p>

  ${footerHtml(7)}
</div>`;
};

const SLIDES = [
  ['slide-01-coperta', '01 / Copertă', slide1],
  ['slide-02-adevarul', '02 / Adevărul', slide2],
  ['slide-03-extrema-scop-comun', '03 / Extrema 1: Scop comun', slide3],
  ['slide-04-extrema-individual', '04 / Extrema 2: Individual', slide4],
  ['slide-05-echilibrul', '05 / Echilibrul în mișcare', slide5],
  ['slide-06-metodologia-wise', '06 / Metodologia Wise Teams', slide6],
  ['slide-07-invitatie', '07 / Invitație', slide7],
];

// Curăță eventualele PNG-uri vechi (ex. din v1) ca să rămână doar setul curat de 7 slide-uri.
const numeValide = new Set(SLIDES.map(([n]) => `${n}.png`));
for (const fisier of readdirSync(HERE)) {
  if (/^slide-.*\.png$/.test(fisier) && !numeValide.has(fisier)) {
    unlinkSync(join(HERE, fisier));
    console.log('curățat vechi'.padEnd(36), fisier);
  }
}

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

  const els = [...document.querySelectorAll('h1,p,footer,.punct-card,.concluzie-card,.cap-card,.cuprins-item,.invitatie-card,.intrebare-card')].filter(e => {
    const cs = getComputedStyle(e);
    return cs.display !== 'none' && e.getBoundingClientRect().width > 0;
  });
  for (const el of els) {
    const r = el.getBoundingClientRect();
    if (r.left < wr.left + 36 || r.right > wr.right - 36 || r.top < wr.top + 20 || r.bottom > wr.bottom - 18) {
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

const tmp = mkdtempSync(join(tmpdir(), 'carusel-wise-v2-'));
const br = await launch({ port: 9374 });

try {
  // 1. Randarea celor 7 PNG-uri 1080×1350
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
    console.log(nume.padEnd(36), errs.length ? errs : 'OK', Math.round(statSync(outPng).size / 1024) + ' KB');
  }

  // 2. PDF multi-pagină (7 pagini exact 1080×1350 = 4:5, fără margini albe sau pagini goale)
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

  // 3. Planșa de ansamblu (previzualizare-grid.png: 4 sus + 3 jos centrate, pe fundal neutru cald)
  const GW = 2280, GH = 1580;
  const fGrid = join(tmp, 'grid.html');
  const item = ([n, lbl]) => `<figure class="tile">
    <img src="${pathToFileURL(join(HERE, `${n}.png`)).href}" alt="${lbl}">
    <figcaption>${lbl}</figcaption>
  </figure>`;
  writeFileSync(fGrid, `<!doctype html><html lang="ro"><head><meta charset="utf-8"><meta name="color-scheme" content="light"><style>
    :root{color-scheme:light}
    *{box-sizing:border-box;margin:0;padding:0}
    html,body{width:${GW}px;height:${GH}px;overflow:hidden;background:#EAE5DC;color:${C.ink};font-family:${FONT};-webkit-font-smoothing:antialiased}
    body{padding:46px 64px 42px;display:flex;flex-direction:column;justify-content:space-between}
    .cap{display:flex;justify-content:space-between;align-items:baseline;padding-bottom:22px;border-bottom:1.5px solid rgb(31 29 26 / .12)}
    .cap h1{font:700 34px/1 ${FONT};letter-spacing:-.025em;color:${C.ink}}
    .cap p{font:500 21px/1 ${FONT};color:${C.grafit}}
    .rand{display:flex;justify-content:center;gap:42px}
    .tile{width:492px;display:flex;flex-direction:column;align-items:center;gap:14px}
    .tile img{display:block;width:492px;height:615px;border-radius:16px;box-shadow:0 20px 44px -22px rgb(31 29 26 / .28),0 0 0 1px rgb(31 29 26 / .08)}
    .tile figcaption{font:600 20px/1 ${FONT};color:${C.grafit};letter-spacing:.01em}
  </style></head><body>
    <header class="cap">
      <h1>Carousel LinkedIn, Wise Teams: Scopul comun vs. obiectivul individual</h1>
      <p>Wise Teams / 7 slide-uri / 1080×1350 (4:5)</p>
    </header>
    <section class="rand">${SLIDES.slice(0, 4).map(item).join('')}</section>
    <section class="rand">${SLIDES.slice(4).map(item).join('')}</section>
  </body></html>`);
  const pGrid = await br.open(pathToFileURL(fGrid).href);
  await br.send('Emulation.setDeviceMetricsOverride', { width: GW, height: GH, deviceScaleFactor: 1, mobile: false }, pGrid.sessionId);
  await br.evaluate(pGrid, 'Promise.all([document.fonts.ready,...[...document.images].map(i=>i.decode())]).then(()=>new Promise(r=>setTimeout(r,300)))');
  const outGrid = join(HERE, 'previzualizare-grid.png');
  await br.screenshot(pGrid, outGrid);
  console.log('previzualizare-grid.png'.padEnd(36), 'OK', Math.round(statSync(outGrid).size / 1024) + ' KB');

  // 4. Verificare obligatorie cu --force-dark-mode (D-107): Chrome separat, fără fișier rezidual în repo
  const fDark = join(tmp, 'slide-02-adevarul.html');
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
  const b64Light = 'data:image/png;base64,' + readFileSync(join(HERE, 'slide-02-adevarul.png')).toString('base64');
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
