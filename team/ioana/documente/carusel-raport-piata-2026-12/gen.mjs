// Carousel LinkedIn: Raportul lunar de piață (decembrie 2026) — 7 slide-uri 1080×1350 + PDF + grid de previzualizare.
// Autor vizual: Ioana (2026-12-08). Texte: Clara (`team/clara/documente/drafts/linkedin-raport-piata-carousel-2026-12-08.md`).
// Brand: BEMORE Learning Studio (D-057, D-098, D-107) — linia Lumină, Sora + Inter Tight, fără bleumarin închis, color-scheme: light.
// Rulare din rădăcina repo-ului:  node team/ioana/documente/carusel-raport-piata-2026-12/gen.mjs
import { readFileSync, writeFileSync, mkdtempSync, existsSync, statSync, rmSync } from 'node:fs';
import { join, dirname, resolve } from 'node:path';
import { tmpdir } from 'node:os';
import { fileURLToPath, pathToFileURL } from 'node:url';
import { spawn } from 'node:child_process';
import { launch } from '../../../../curs/teste/cdp.mjs';

const HERE = dirname(fileURLToPath(import.meta.url));
const ROOT = resolve(HERE, '../../../..');
const F = p => pathToFileURL(join(ROOT, 'site/node_modules/@fontsource-variable', p)).href;
const grainFile = join(ROOT, 'site/dist/assets/grain.png');
const GRAIN = existsSync(grainFile) ? `url(${pathToFileURL(grainFile).href})` : 'none';

const W = 1080;
const H = 1350;

// Paleta oficială BEMORE (content/tema.yml + manual-brand-v1.md, D-057 / D-107). Fără bleumarin închis niciodată.
const C = {
  baza: '#F3EEF6',
  panou: '#F6F4FA',
  text: '#14161F',
  muted: '#474A58',
  accent: '#2B44B8',
  cer: '#4FA3F0',
  cerDeschis: '#8FD3F7',
  lavanda: '#B7A6EA',
  piersica: '#F7B79A',
  portocaliu: '#F28C3B',
  punctInel: '#C96A1E',
  alerta: '#A63D2A',
  human: '#8A4A14',
  warmBg: '#FDF3EC',
  aiBg: '#EEF3FD',
};

// Toate textele într-un singur loc — ușor de ajustat dacă Alex schimbă un cuvânt.
const CONTINUT = {
  marcaAutor: 'Alexandru Molea',
  marcaStudio: 'BEMORE',
  marcaSub: 'Learning Studio',
  site: 'alexandrumolea.com',

  s1: {
    eyebrow: 'RAPORT DE PIAȚĂ · DECEMBRIE 2026',
    titlu1: 'Informația e gratis.',
    titlu2: 'Ce mai contează în 2027?',
    subtitlu: '5 semnale din studiile recente despre echipe, manageri, AI și învățare — global și în România.',
    invitatie: '5 semnale',
  },
  s2: {
    numar: '01',
    eticheta: 'OBOSEALA DE SCHIMBARE',
    titlu: 'Schimbări dese, fără timp de așezare',
    cifra: '15+',
    cifraLinie1: 'schimbări majore într-un an',
    cifraLinie2: 'pentru <b>1 din 3</b> angajați',
    sursa1: 'Deloitte, 2026',
    roTitlu: 'ÎN ROMÂNIA · DELOITTE RO, 2025',
    roBara1Label: 'Angajatori care vor echilibru agilitate–stabilitate',
    roBara1Val: 66,
    roBara2Label: 'Au progresat',
    roBara2Val: 28,
    miez: 'Oamenii nu resping schimbarea. Le lipsește spațiul să o ducă fără să se epuizeze.',
    miezCoaching: 'Coaching-ul contează pentru că aduce acel spațiu de asimilare a ceea ce ți se întâmplă.',
  },
  s3: {
    numar: '02',
    eticheta: 'MANAGERII DE MIJLOC',
    titlu: 'Managerii de mijloc duc greul',
    deLa: '31%',
    la: '22%',
    anStart: '2022',
    anFinal: '2025',
    explicatie: 'Implicarea managerilor, în scădere din 2022 până în 2025.',
    sursa1: 'Gallup, 2026',
    contextCifra: '67%',
    contextText: 'dintre directorii de HR văd presiune mai mare pe productivitate, în timp ce se elimină niveluri de management.',
    sursa2: 'Gartner, 2026',
    miez: 'Când managerii obosesc primii, scade energia întregii echipe.',
  },
  s4: {
    numar: '03',
    eticheta: 'AI ÎN ECHIPE',
    titlu: 'AI-ul e despre oameni, nu despre unelte',
    comparatieTitlu: 'FOLOSIREA AI LA MUNCĂ · PWC RO, 2025',
    roLabel: 'România',
    roVal: 44,
    globalLabel: 'Media globală',
    globalVal: 57,
    semnalEyebrow: 'SEMNAL ÎN ECHIPE · GARTNER, 2026',
    termen: '„workslop”',
    semnalText: 'Conținut AI slab pe care colegii trebuie să-l repare.',
    miez: 'Un tool nou nu repară colaborarea. Doar accelerează felul în care lucrăm deja.',
  },
  s5: {
    numar: '04',
    eticheta: 'LIMITA CURSULUI IZOLAT',
    titlu: 'O zi de training nu mai ajunge',
    cifra: '1 din 3',
    explicatie: 'angajați români spun că training-urile nu îi ajută în munca curentă.',
    sursa1: 'EY RO, 2024',
    globalEyebrow: 'ÎNVĂȚARE CONTINUĂ · GLOBAL · DELOITTE, 2026',
    globalCifra: '8%',
    globalText: 'simt că firma le acoperă nevoia de învățare continuă.',
    miez: 'Conținutul e gratis. Diferența o fac practica în grup și conversațiile reale.',
  },
  s6: {
    numar: '05',
    eticheta: 'COACHING: OM ȘI AI',
    titlu: 'AI la scară. Om pentru profunzime.',
    cifra: '+17%',
    subCifra: 'creștere globală',
    valoare: '5,34 mld. USD',
    sursa1: 'piața globală de coaching · ICF, 2025',
    aiEyebrow: 'LA SCARĂ',
    aiTitlu: 'AI',
    aiText: 'Intră în exersarea de&nbsp;zi&nbsp;cu&nbsp;zi.',
    omEyebrow: 'PENTRU PROFUNZIME',
    omTitlu: 'Om',
    omText: 'Rămâne pentru decizii grele și echipe.',
    miez: 'Tehnologia poate antrena o conversație. Încrederea se construiește tot între oameni.',
  },
  s7: {
    eyebrow: 'SPRE 2027',
    concluzie1: 'Informația nu mai este un avantaj.',
    concluzie2a: 'Ce rămâne provocator și valoros este să schimbăm ',
    concluzie2b: 'felul în care lucrăm, împreună.',
    intrebare: 'În organizația ta, ce ar face cea mai mare diferență în 2027?',
  },
};

// În Inter Tight, „I” și „l” arată identic; punem serife fine pe „I” din „AI” (soluția confirmată din Change Agility).
const aiIT = s => s.replace(/\bAI\b/g, 'A<span class="ai-i">I</span>');

// Câmpul luminos BEMORE glisează discret de la un slide la altul (rece sus-stânga → cald jos-dreapta).
const MESH = [
  // 1 Copertă: luminos, cald-deschis
  `radial-gradient(64% 66% at 6% 8%, ${C.cer} 0%, transparent 70%),
   radial-gradient(54% 52% at 76% 4%, ${C.cerDeschis} 0%, transparent 70%),
   radial-gradient(56% 58% at 24% 86%, ${C.lavanda} 0%, transparent 70%),
   radial-gradient(56% 62% at 90% 62%, ${C.piersica} 0%, transparent 70%),
   radial-gradient(48% 54% at 98% 98%, ${C.portocaliu} 0%, transparent 72%), ${C.baza}`,
  // 2 Slide 01
  `radial-gradient(62% 68% at 14% 6%, ${C.cer} 0%, transparent 70%),
   radial-gradient(50% 54% at 84% 12%, ${C.cerDeschis} 0%, transparent 70%),
   radial-gradient(58% 60% at 18% 82%, ${C.lavanda} 0%, transparent 70%),
   radial-gradient(52% 58% at 88% 72%, ${C.piersica} 0%, transparent 70%),
   radial-gradient(44% 52% at 100% 100%, ${C.portocaliu} 0%, transparent 72%), ${C.baza}`,
  // 3 Slide 02
  `radial-gradient(58% 64% at 4% 14%, ${C.cer} 0%, transparent 70%),
   radial-gradient(52% 52% at 68% 0%, ${C.cerDeschis} 0%, transparent 70%),
   radial-gradient(60% 62% at 32% 88%, ${C.lavanda} 0%, transparent 70%),
   radial-gradient(54% 60% at 94% 54%, ${C.piersica} 0%, transparent 70%),
   radial-gradient(46% 54% at 96% 96%, ${C.portocaliu} 0%, transparent 72%), ${C.baza}`,
  // 4 Slide 03
  `radial-gradient(60% 66% at 10% 4%, ${C.cer} 0%, transparent 70%),
   radial-gradient(56% 54% at 78% 8%, ${C.cerDeschis} 0%, transparent 70%),
   radial-gradient(55% 60% at 22% 84%, ${C.lavanda} 0%, transparent 70%),
   radial-gradient(52% 58% at 88% 66%, ${C.piersica} 0%, transparent 70%),
   radial-gradient(48% 54% at 100% 98%, ${C.portocaliu} 0%, transparent 72%), ${C.baza}`,
  // 5 Slide 04
  `radial-gradient(62% 66% at 6% 10%, ${C.cer} 0%, transparent 70%),
   radial-gradient(50% 56% at 72% 2%, ${C.cerDeschis} 0%, transparent 70%),
   radial-gradient(58% 62% at 28% 86%, ${C.lavanda} 0%, transparent 70%),
   radial-gradient(54% 60% at 90% 60%, ${C.piersica} 0%, transparent 70%),
   radial-gradient(46% 56% at 98% 100%, ${C.portocaliu} 0%, transparent 72%), ${C.baza}`,
  // 6 Slide 05
  `radial-gradient(60% 64% at 8% 6%, ${C.cer} 0%, transparent 70%),
   radial-gradient(54% 54% at 64% 4%, ${C.cerDeschis} 0%, transparent 70%),
   radial-gradient(54% 58% at 20% 82%, ${C.lavanda} 0%, transparent 70%),
   radial-gradient(60% 64% at 86% 64%, ${C.piersica} 0%, transparent 70%),
   radial-gradient(50% 56% at 98% 96%, ${C.portocaliu} 0%, transparent 72%), ${C.baza}`,
  // 7 Închidere: cald și senin
  `radial-gradient(56% 62% at 6% 6%, ${C.cer} 0%, transparent 70%),
   radial-gradient(52% 50% at 72% 0%, ${C.cerDeschis} 0%, transparent 70%),
   radial-gradient(54% 56% at 24% 88%, ${C.lavanda} 0%, transparent 70%),
   radial-gradient(62% 66% at 88% 56%, ${C.piersica} 0%, transparent 70%),
   radial-gradient(52% 58% at 98% 98%, ${C.portocaliu} 0%, transparent 72%), ${C.baza}`,
];

const CSS_BAZA = (idx) => `
@font-face{font-family:Sora;src:url(${F('sora/files/sora-latin-wght-normal.woff2')}) format('woff2');font-weight:100 800}
@font-face{font-family:Sora;src:url(${F('sora/files/sora-latin-ext-wght-normal.woff2')}) format('woff2');font-weight:100 800;unicode-range:U+0100-024F,U+0259,U+1E00-1EFF}
@font-face{font-family:"Inter Tight";src:url(${F('inter-tight/files/inter-tight-latin-wght-normal.woff2')}) format('woff2');font-weight:100 900}
@font-face{font-family:"Inter Tight";src:url(${F('inter-tight/files/inter-tight-latin-ext-wght-normal.woff2')}) format('woff2');font-weight:100 900;unicode-range:U+0100-024F,U+0259,U+1E00-1EFF}
:root{color-scheme:light}
*{box-sizing:border-box;margin:0;padding:0}
html,body{width:${W}px;height:${H}px;overflow:hidden;color-scheme:light;background:${C.baza}}
body{
  position:relative;
  background:${MESH[idx]};
  color:${C.text};
  font-family:"Inter Tight",-apple-system,sans-serif;
  -webkit-font-smoothing:antialiased;
  font-feature-settings:"ss01" 0;
}
body::after{
  content:"";position:absolute;inset:0;
  background:${GRAIN};opacity:.26;mix-blend-mode:overlay;
  pointer-events:none;z-index:20;
}
.card{
  position:absolute;inset:42px;z-index:2;
  padding:60px 66px 46px;
  border-radius:42px;
  background:rgb(255 255 255 / .91);
  -webkit-backdrop-filter:blur(28px) saturate(1.4);
  backdrop-filter:blur(28px) saturate(1.4);
  border:1.5px solid rgb(255 255 255 / .88);
  box-shadow:inset 0 1.5px 0 #FFFFFF,inset 0 -1px 0 rgb(255 255 255 / .4),0 32px 72px -36px rgb(43 68 184 / .24);
  display:flex;flex-direction:column;
}
.ai-i{display:inline-block;position:relative;line-height:1;letter-spacing:0}
.ai-i::before,.ai-i::after{content:"";position:absolute;left:50%;transform:translateX(-50%);width:.34em;height:.075em;background:currentColor;border-radius:.01em}
.ai-i::before{top:.132em}
.ai-i::after{top:.79em}
.eyebrow .ai-i{margin-right:.18em}
.panou-eyebrow .ai-i{margin-right:.16em}

/* Antet standard pentru slide-urile 01–05 */
.antet{flex:none}
.eyebrow-row{display:flex;align-items:center;gap:14px}
.eyebrow-num{
  display:inline-flex;align-items:center;justify-content:center;
  min-width:46px;height:36px;padding:0 12px;border-radius:999px;
  background:${C.aiBg};border:1px solid rgb(43 68 184 / .18);
  font:600 20px/1 "Inter Tight",sans-serif;letter-spacing:.08em;color:${C.accent};
  font-variant-numeric:tabular-nums;
}
.eyebrow{
  font:600 22px/1 "Inter Tight",sans-serif;
  letter-spacing:.18em;text-transform:uppercase;color:${C.accent};
}
.titlu{
  margin-top:22px;
  font:300 58px/1.08 Sora,sans-serif;
  letter-spacing:-.03em;color:${C.text};
  text-wrap:balance;
}

/* Corp central */
.corp{
  flex:1;min-height:0;
  display:flex;flex-direction:column;justify-content:center;gap:28px;
  padding:28px 0 24px;
}

/* Panou neutru curat (fără sticlă-în-sticlă) */
.panou{
  background:${C.panou};
  border:1px solid rgb(20 22 31 / .07);
  border-radius:28px;
  padding:34px 38px;
}
.panou-eyebrow{
  font:600 19px/1 "Inter Tight",sans-serif;
  letter-spacing:.16em;text-transform:uppercase;color:${C.muted};
}
.sursa{
  font:500 22px/1.2 "Inter Tight",sans-serif;
  color:${C.muted};
}

/* Miez (concluzia de pe fiecare slide de date) */
.miez{
  flex:none;
  padding:24px 0 26px 26px;
  border-top:1px solid rgb(20 22 31 / .09);
  position:relative;
}
.miez::before{
  content:"";position:absolute;left:0;top:26px;bottom:28px;width:4px;border-radius:99px;
  background:linear-gradient(180deg,${C.accent} 0%,${C.cer} 100%);
}
.miez p{
  font:300 34px/1.26 Sora,sans-serif;
  letter-spacing:-.015em;color:${C.text};
  text-wrap:pretty;
}

/* Footer discret și consistent pe toate cele 7 slide-uri */
.footer{
  flex:none;
  padding-top:24px;
  border-top:1px solid rgb(20 22 31 / .09);
  display:flex;align-items:center;justify-content:space-between;gap:20px;
}
.marca{display:flex;align-items:center;gap:14px;white-space:nowrap}
.punct{
  width:15px;height:15px;border-radius:50%;flex:none;
  background:${C.portocaliu};box-shadow:0 0 0 2px ${C.punctInel};
}
.marca-txt{display:flex;align-items:baseline;gap:10px;font:500 22px/1 "Inter Tight",sans-serif;color:${C.muted}}
.marca-txt .autor{color:${C.text};font-weight:500}
.marca-txt .sep{color:rgb(20 22 31 / .26)}
.marca-txt .bm{font:400 19px/1 Sora,sans-serif;letter-spacing:.14em;color:${C.text}}
.marca-txt .ls{font:500 21px/1 "Inter Tight",sans-serif;color:${C.muted}}
.marca-txt .url{color:${C.accent};font-weight:500}

.progres{display:flex;align-items:center;gap:16px;flex:none}
.segmente{display:flex;align-items:center;gap:6px}
.seg{height:6px;width:13px;border-radius:99px;background:rgb(20 22 31 / .12)}
.seg.trecut{background:rgb(43 68 184 / .32)}
.seg.activ{width:34px;background:${C.accent}}
.pagina{font:600 21px/1 "Inter Tight",sans-serif;color:${C.muted};font-variant-numeric:tabular-nums;white-space:nowrap}
`;

const footerHtml = (nr, cuUrl = false) => {
  const segs = Array.from({ length: 7 }, (_, i) => {
    const cls = i + 1 === nr ? 'seg activ' : i + 1 < nr ? 'seg trecut' : 'seg';
    return `<i class="${cls}"></i>`;
  }).join('');
  return `<footer class="footer">
    <div class="marca">
      <span class="punct" aria-hidden="true"></span>
      <span class="marca-txt" style="${cuUrl ? 'font-size:20px;gap:8px' : ''}">
        <span class="autor">${CONTINUT.marcaAutor}</span>
        <span class="sep">·</span>
        <span class="bm" style="${cuUrl ? 'font-size:17px' : ''}">${CONTINUT.marcaStudio}</span>
        <span class="ls" style="${cuUrl ? 'font-size:19px' : ''}">${CONTINUT.marcaSub}</span>
        ${cuUrl ? `<span class="sep">·</span><span class="url">${CONTINUT.site}</span>` : ''}
      </span>
    </div>
    <div class="progres">
      <div class="segmente" aria-hidden="true">${segs}</div>
      <span class="pagina">${nr} / 7</span>
    </div>
  </footer>`;
};

const antetHtml = (s) => `<header class="antet">
  <div class="eyebrow-row">
    <span class="eyebrow-num">${s.numar}</span>
    <span class="eyebrow">${aiIT(s.eticheta)}</span>
  </div>
  <h1 class="titlu">${s.titlu}</h1>
</header>`;

// ─── SLIDE 1 · Copertă ───────────────────────────────────────────────────────
const slide1 = () => `<style>${CSS_BAZA(0)}
.card{padding:72px 72px 46px}
.sus{display:flex;justify-content:space-between;align-items:flex-start;gap:24px}
.badge-top{
  display:inline-flex;align-items:center;gap:12px;
  padding:12px 22px;border-radius:999px;
  background:${C.aiBg};border:1px solid rgb(43 68 184 / .16);
  font:600 20px/1 "Inter Tight",sans-serif;letter-spacing:.18em;text-transform:uppercase;color:${C.accent};
}
.lentila{flex:none;margin-top:-8px;margin-right:-6px}
.eroina-coperta{
  flex:1;display:flex;flex-direction:column;justify-content:center;
  padding:20px 0 18px;
}
.coperta-h1{
  font:200 82px/1.08 Sora,sans-serif;
  letter-spacing:-.035em;color:${C.text};
  text-wrap:balance;
}
.coperta-h1 .lin2{
  display:block;margin-top:14px;
  color:${C.accent};
}
.linie-sora{
  width:116px;height:4px;border-radius:99px;margin:46px 0 38px;
  background:linear-gradient(90deg,${C.accent} 0%,${C.cer} 52%,${C.portocaliu} 100%);
}
.coperta-sub{
  max-width:790px;
  font:400 38px/1.38 "Inter Tight",sans-serif;
  color:${C.muted};text-wrap:pretty;
}
.swipe-row{
  flex:none;margin-bottom:26px;
  display:flex;align-items:center;justify-content:space-between;
}
.semnale-dots{display:flex;align-items:center;gap:10px}
.semnale-dots span{
  display:inline-flex;align-items:center;justify-content:center;
  width:42px;height:42px;border-radius:50%;
  background:${C.panou};border:1px solid rgb(20 22 31 / .08);
  font:600 18px/1 "Inter Tight",sans-serif;color:${C.muted};font-variant-numeric:tabular-nums;
}
.swipe-cta{
  display:inline-flex;align-items:center;gap:12px;
  font:500 25px/1 "Inter Tight",sans-serif;color:${C.accent};
}
</style>
<div class="card">
  <div class="sus">
    <span class="badge-top">${CONTINUT.s1.eyebrow}</span>
    <svg class="lentila" width="136" height="136" viewBox="0 0 136 136" aria-hidden="true">
      <defs>
        <linearGradient id="lg-lentila" x1="12" y1="12" x2="124" y2="124" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stop-color="${C.cerDeschis}" stop-opacity=".92"/>
          <stop offset="52%" stop-color="${C.lavanda}" stop-opacity=".82"/>
          <stop offset="100%" stop-color="${C.piersica}" stop-opacity=".88"/>
        </linearGradient>
      </defs>
      <circle cx="68" cy="68" r="62" fill="none" stroke="rgb(43 68 184 / .13)" stroke-width="1.5" stroke-dasharray="4 7"/>
      <ellipse cx="72" cy="68" rx="38" ry="48" fill="url(#lg-lentila)" opacity=".35"/>
      <ellipse cx="64" cy="68" rx="38" ry="48" fill="url(#lg-lentila)" stroke="#FFFFFF" stroke-width="2.5"/>
      <ellipse cx="64" cy="68" rx="28" ry="37" fill="none" stroke="rgb(255 255 255 / .7)" stroke-width="1.5"/>
      <circle cx="96" cy="96" r="8" fill="${C.portocaliu}" stroke="${C.punctInel}" stroke-width="2"/>
    </svg>
  </div>

  <div class="eroina-coperta">
    <h1 class="coperta-h1">
      <span>${CONTINUT.s1.titlu1}</span>
      <span class="lin2">${CONTINUT.s1.titlu2}</span>
    </h1>
    <div class="linie-sora" aria-hidden="true"></div>
    <p class="coperta-sub">${aiIT(CONTINUT.s1.subtitlu)}</p>
  </div>

  <div class="swipe-row">
    <div class="semnale-dots" aria-hidden="true">
      <span>01</span><span>02</span><span>03</span><span>04</span><span>05</span>
    </div>
    <span class="swipe-cta">
      <span>${CONTINUT.s1.invitatie}</span>
      <svg width="26" height="26" viewBox="0 0 24 24" fill="none" aria-hidden="true">
        <path d="M5 12h14m-5-5 5 5-5 5" stroke="${C.accent}" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"/>
      </svg>
    </span>
  </div>

  ${footerHtml(1)}
</div>`;

// ─── SLIDE 2 · 01 Oboseala de schimbare ──────────────────────────────────────
const slide2 = () => {
  const s = CONTINUT.s2;
  return `<style>${CSS_BAZA(1)}
.hero-stat{
  display:flex;align-items:center;gap:42px;
  padding:8px 0 4px;
}
.hero-num{
  font:200 162px/.92 Sora,sans-serif;
  letter-spacing:-.045em;color:${C.accent};
  font-variant-numeric:tabular-nums;flex:none;
}
.hero-desc{display:flex;flex-direction:column;gap:12px}
.hero-desc .l1{font:500 38px/1.16 "Inter Tight",sans-serif;color:${C.text}}
.hero-desc .l2{font:400 32px/1.25 "Inter Tight",sans-serif;color:${C.muted}}
.hero-desc .l2 b{font-weight:600;color:${C.text}}
.hero-desc .sursa{margin-top:4px}

.bare{margin-top:26px;display:flex;flex-direction:column;gap:28px}
.bara-item{display:flex;flex-direction:column;gap:12px}
.bara-head{display:flex;justify-content:space-between;align-items:baseline;gap:20px}
.bara-label{font:500 28px/1.2 "Inter Tight",sans-serif;color:${C.text}}
.bara-val{font:300 46px/1 Sora,sans-serif;letter-spacing:-.03em;font-variant-numeric:tabular-nums;flex:none}
.bara-val.v1{color:${C.accent}}
.bara-val.v2{color:${C.human}}
.pista{
  position:relative;height:20px;border-radius:999px;
  background:rgb(20 22 31 / .08);overflow:hidden;
}
.umplere{position:absolute;left:0;top:0;bottom:0;border-radius:999px}
.u1{background:linear-gradient(90deg,${C.cer} 0%,${C.accent} 100%)}
.u2{background:linear-gradient(90deg,${C.piersica} 0%,${C.portocaliu} 100%)}
.corp{padding:18px 0 18px;gap:24px}
.miez{padding:22px 0 24px 26px;display:flex;flex-direction:column;gap:12px}
.miez p{font-size:31px;line-height:1.25;text-wrap:balance}
.miez p.coaching{color:${C.accent}}
</style>
<div class="card">
  ${antetHtml(s)}
  <div class="corp">
    <div class="hero-stat">
      <p class="hero-num">${s.cifra}</p>
      <div class="hero-desc">
        <p class="l1">${s.cifraLinie1}</p>
        <p class="l2">${s.cifraLinie2}</p>
        <p class="sursa">${s.sursa1}</p>
      </div>
    </div>

    <div class="panou">
      <p class="panou-eyebrow">${s.roTitlu}</p>
      <div class="bare">
        <div class="bara-item">
          <div class="bara-head">
            <span class="bara-label">${s.roBara1Label}</span>
            <span class="bara-val v1">${s.roBara1Val}%</span>
          </div>
          <div class="pista"><div class="umplere u1" style="width:${s.roBara1Val}%"></div></div>
        </div>
        <div class="bara-item">
          <div class="bara-head">
            <span class="bara-label">${s.roBara2Label}</span>
            <span class="bara-val v2">${s.roBara2Val}%</span>
          </div>
          <div class="pista"><div class="umplere u2" style="width:${s.roBara2Val}%"></div></div>
        </div>
      </div>
    </div>
  </div>
  <div class="miez">
    <p>${s.miez}</p>
    <p class="coaching">${s.miezCoaching}</p>
  </div>
  ${footerHtml(2)}
</div>`;
};

// ─── SLIDE 3 · 02 Managerii de mijloc ────────────────────────────────────────
const slide3 = () => {
  const s = CONTINUT.s3;
  return `<style>${CSS_BAZA(2)}
.scadere-bloc{display:flex;flex-direction:column;gap:18px}
.slope-top{display:flex;align-items:baseline;gap:30px}
.st-col{display:flex;flex-direction:column;gap:6px}
.st-an{font:600 21px/1 "Inter Tight",sans-serif;letter-spacing:.14em;color:${C.muted};font-variant-numeric:tabular-nums}
.st-val{font:200 124px/.92 Sora,sans-serif;letter-spacing:-.045em;font-variant-numeric:tabular-nums}
.st-val.vechi{color:${C.muted}}
.st-val.nou{color:${C.alerta}}
.sageata-wrap{align-self:center;margin-top:24px}
.slope-svg{display:block;width:100%;height:96px;margin-top:4px}
.scadere-txt{display:flex;flex-direction:column;gap:8px}
.scadere-txt .exp{font:500 30px/1.26 "Inter Tight",sans-serif;color:${C.text}}

.ctx-panou{
  display:grid;grid-template-columns:auto 1fr;column-gap:34px;align-items:center;
}
.ctx-num{
  font:200 94px/.94 Sora,sans-serif;letter-spacing:-.04em;color:${C.accent};
  font-variant-numeric:tabular-nums;
}
.ctx-body{display:flex;flex-direction:column;gap:10px}
.ctx-body p.t{font:400 29px/1.34 "Inter Tight",sans-serif;color:${C.text};text-wrap:pretty}
</style>
<div class="card">
  ${antetHtml(s)}
  <div class="corp">
    <div class="scadere-bloc">
      <div class="slope-top">
        <div class="st-col">
          <span class="st-an">${s.anStart}</span>
          <span class="st-val vechi">${s.deLa}</span>
        </div>
        <div class="sageata-wrap" aria-hidden="true">
          <svg width="74" height="44" viewBox="0 0 74 44" fill="none">
            <path d="M4 14h58m-12-10 14 10-14 10" stroke="${C.alerta}" stroke-width="3.2" stroke-linecap="round" stroke-linejoin="round" transform="rotate(8 37 22)"/>
          </svg>
        </div>
        <div class="st-col">
          <span class="st-an" style="color:${C.alerta}">${s.anFinal}</span>
          <span class="st-val nou">${s.la}</span>
        </div>
      </div>

      <svg class="slope-svg" viewBox="0 0 860 96" aria-hidden="true">
        <defs>
          <linearGradient id="slope-fill" x1="0" y1="14" x2="0" y2="92" gradientUnits="userSpaceOnUse">
            <stop offset="0%" stop-color="${C.alerta}" stop-opacity=".16"/>
            <stop offset="100%" stop-color="${C.alerta}" stop-opacity="0"/>
          </linearGradient>
          <linearGradient id="slope-stroke" x1="20" y1="0" x2="840" y2="0" gradientUnits="userSpaceOnUse">
            <stop offset="0%" stop-color="${C.muted}"/>
            <stop offset="100%" stop-color="${C.alerta}"/>
          </linearGradient>
        </defs>
        <line x1="20" y1="88" x2="840" y2="88" stroke="rgb(20 22 31 / .10)" stroke-width="1.5"/>
        <line x1="20" y1="18" x2="840" y2="18" stroke="rgb(20 22 31 / .07)" stroke-width="1.5" stroke-dasharray="6 8"/>
        <path d="M24 20 C 260 22, 540 56, 836 70 L 836 88 L 24 88 Z" fill="url(#slope-fill)"/>
        <path d="M24 20 C 260 22, 540 56, 836 70" fill="none" stroke="url(#slope-stroke)" stroke-width="4.5" stroke-linecap="round"/>
        <circle cx="24" cy="20" r="8" fill="#FFFFFF" stroke="${C.muted}" stroke-width="3.5"/>
        <circle cx="836" cy="70" r="9" fill="${C.alerta}" stroke="#FFFFFF" stroke-width="3"/>
      </svg>

      <div class="scadere-txt">
        <p class="exp">${s.explicatie}</p>
        <p class="sursa">${s.sursa1}</p>
      </div>
    </div>

    <div class="panou ctx-panou">
      <p class="ctx-num">${s.contextCifra}</p>
      <div class="ctx-body">
        <p class="t">${s.contextText}</p>
        <p class="sursa">${s.sursa2}</p>
      </div>
    </div>
  </div>
  <div class="miez"><p>${s.miez}</p></div>
  ${footerHtml(3)}
</div>`;
};

// ─── SLIDE 4 · 03 AI în echipe ───────────────────────────────────────────────
const slide4 = () => {
  const s = CONTINUT.s4;
  return `<style>${CSS_BAZA(3)}
.comp-bloc{display:flex;flex-direction:column;gap:22px}
.comp-rows{position:relative;display:flex;flex-direction:column;gap:24px;padding-top:4px}
.comp-item{display:flex;flex-direction:column;gap:12px}
.comp-head{display:flex;justify-content:space-between;align-items:baseline}
.comp-lbl{font:500 32px/1.1 "Inter Tight",sans-serif;color:${C.text}}
.comp-lbl.sec{color:${C.muted}}
.comp-val{font:200 72px/1 Sora,sans-serif;letter-spacing:-.035em;font-variant-numeric:tabular-nums}
.comp-val.ro{color:${C.accent}}
.comp-val.gl{color:${C.muted}}
.pista-ai{position:relative;height:24px;border-radius:999px;background:rgb(20 22 31 / .08);overflow:hidden}
.pista-ai::after{content:"";position:absolute;left:50%;top:0;bottom:0;width:1.5px;background:rgb(20 22 31 / .14)}
.fill-ro{position:absolute;left:0;top:0;bottom:0;border-radius:999px;background:linear-gradient(90deg,${C.cer} 0%,${C.accent} 100%)}
.fill-gl{position:absolute;left:0;top:0;bottom:0;border-radius:999px;background:linear-gradient(90deg,${C.cerDeschis} 0%,${C.lavanda} 100%)}
.scala-50{display:flex;justify-content:space-between;font:500 18px/1 "Inter Tight",sans-serif;color:rgb(71 74 88 / .65);font-variant-numeric:tabular-nums;margin-top:-6px}

.workslop-panou{
  background:${C.warmBg};
  border:1px solid rgb(201 106 30 / .24);
  border-radius:28px;
  padding:32px 38px 34px;
  display:flex;flex-direction:column;gap:18px;
}
.ws-top{display:flex;align-items:center;justify-content:space-between;gap:18px;flex-wrap:wrap}
.ws-tag{
  display:inline-flex;align-items:center;gap:14px;
  padding:12px 26px 14px;border-radius:18px;
  background:#FFFFFF;border:1.5px solid rgb(166 61 42 / .28);
  box-shadow:0 8px 20px -14px rgb(166 61 42 / .35);
}
.ws-dot{width:12px;height:12px;border-radius:50%;background:${C.alerta};flex:none}
.ws-word{font:300 44px/1 Sora,sans-serif;letter-spacing:-.02em;color:${C.alerta}}
.ws-desc{font:400 32px/1.32 "Inter Tight",sans-serif;color:${C.text}}
</style>
<div class="card">
  ${antetHtml(s)}
  <div class="corp">
    <div class="comp-bloc">
      <p class="panou-eyebrow">${aiIT(s.comparatieTitlu)}</p>
      <div class="comp-rows">
        <div class="comp-item">
          <div class="comp-head">
            <span class="comp-lbl">${s.roLabel}</span>
            <span class="comp-val ro">${s.roVal}%</span>
          </div>
          <div class="pista-ai"><div class="fill-ro" style="width:${s.roVal}%"></div></div>
        </div>
        <div class="comp-item">
          <div class="comp-head">
            <span class="comp-lbl sec">${s.globalLabel}</span>
            <span class="comp-val gl">${s.globalVal}%</span>
          </div>
          <div class="pista-ai"><div class="fill-gl" style="width:${s.globalVal}%"></div></div>
        </div>
        <div class="scala-50" aria-hidden="true"><span>0%</span><span>50%</span><span>100%</span></div>
      </div>
    </div>

    <div class="workslop-panou">
      <div class="ws-top">
        <span class="ws-tag"><i class="ws-dot"></i><span class="ws-word">${s.termen}</span></span>
        <span class="panou-eyebrow" style="color:${C.human}">${s.semnalEyebrow}</span>
      </div>
      <p class="ws-desc">${aiIT(s.semnalText)}</p>
    </div>
  </div>
  <div class="miez"><p>${s.miez}</p></div>
  ${footerHtml(4)}
</div>`;
};

// ─── SLIDE 5 · 04 Limita cursului izolat ─────────────────────────────────────
const slide5 = () => {
  const s = CONTINUT.s5;
  return `<style>${CSS_BAZA(4)}
.treime-bloc{display:flex;flex-direction:column;gap:20px}
.treime-top{display:flex;align-items:center;justify-content:space-between;gap:32px}
.treime-num{font:200 116px/.94 Sora,sans-serif;letter-spacing:-.04em;color:${C.text};white-space:nowrap}
.treime-num em{font-style:normal;color:${C.alerta}}
.cercuri{display:flex;align-items:center;gap:20px;flex:none}
.cerc{width:82px;height:82px;border-radius:50%}
.cerc.plin{
  background:${C.alerta};
  box-shadow:inset 0 0 0 7px rgb(255 255 255 / .22),0 14px 28px -16px rgb(166 61 42 / .6);
}
.cerc.gol{
  background:${C.panou};
  border:2.5px solid rgb(20 22 31 / .18);
}
.treime-text{font:400 32px/1.3 "Inter Tight",sans-serif;color:${C.text};max-width:780px}

.opt-panou{display:flex;flex-direction:column;gap:20px}
.opt-row{display:flex;align-items:baseline;gap:28px}
.opt-num{font:200 104px/.92 Sora,sans-serif;letter-spacing:-.045em;color:${C.accent};font-variant-numeric:tabular-nums;flex:none}
.opt-txt{font:400 31px/1.3 "Inter Tight",sans-serif;color:${C.text}}
.pista-8{
  position:relative;height:26px;border-radius:999px;
  background:#FFFFFF;border:1.5px solid rgb(20 22 31 / .12);overflow:hidden;
}
.fill-8{
  position:absolute;left:0;top:0;bottom:0;width:8%;border-radius:999px;
  background:linear-gradient(90deg,${C.cer} 0%,${C.accent} 100%);
}
.tick{position:absolute;top:0;bottom:0;width:1px;background:rgb(20 22 31 / .10)}
.opt-scala{display:flex;justify-content:space-between;font:500 18px/1 "Inter Tight",sans-serif;color:rgb(71 74 88 / .7);font-variant-numeric:tabular-nums;margin-top:-10px}
.opt-scala b{color:${C.accent};font-weight:600}
</style>
<div class="card">
  ${antetHtml(s)}
  <div class="corp">
    <div class="treime-bloc">
      <div class="treime-top">
        <p class="treime-num"><em>1</em> din 3</p>
        <div class="cercuri" aria-hidden="true">
          <span class="cerc plin"></span>
          <span class="cerc gol"></span>
          <span class="cerc gol"></span>
        </div>
      </div>
      <p class="treime-text">${s.explicatie}</p>
      <p class="sursa" style="margin-top:-10px">${s.sursa1}</p>
    </div>

    <div class="panou opt-panou">
      <p class="panou-eyebrow">${s.globalEyebrow}</p>
      <div class="opt-row">
        <p class="opt-num">${s.globalCifra}</p>
        <p class="opt-txt">${s.globalText}</p>
      </div>
      <div class="pista-8" aria-hidden="true">
        <div class="fill-8"></div>
        <i class="tick" style="left:25%"></i>
        <i class="tick" style="left:50%"></i>
        <i class="tick" style="left:75%"></i>
      </div>
      <div class="opt-scala" aria-hidden="true"><span><b>8%</b> acoperit</span><span>50%</span><span>100%</span></div>
    </div>
  </div>
  <div class="miez"><p>${s.miez}</p></div>
  ${footerHtml(5)}
</div>`;
};

// ─── SLIDE 6 · 05 Coaching: Om și AI ─────────────────────────────────────────
const slide6 = () => {
  const s = CONTINUT.s6;
  return `<style>${CSS_BAZA(5)}
.coach-stat{display:flex;align-items:center;gap:40px;padding:6px 0}
.coach-plus{
  font:200 144px/.92 Sora,sans-serif;letter-spacing:-.045em;color:${C.accent};
  font-variant-numeric:tabular-nums;flex:none;
}
.coach-meta{display:flex;flex-direction:column;gap:8px}
.coach-sub{font:500 28px/1.15 "Inter Tight",sans-serif;color:${C.muted}}
.coach-val{font:300 50px/1.05 Sora,sans-serif;letter-spacing:-.025em;color:${C.text};font-variant-numeric:tabular-nums}

.split{display:grid;grid-template-columns:1fr 1fr;gap:22px}
.zona{
  border-radius:28px;padding:34px 34px 36px;
  display:flex;flex-direction:column;gap:16px;
}
.zona.z-ai{background:${C.aiBg};border:1.5px solid rgb(43 68 184 / .18)}
.zona.z-om{background:${C.warmBg};border:1.5px solid rgb(201 106 30 / .24)}
.zona .z-ey{font:600 19px/1 "Inter Tight",sans-serif;letter-spacing:.18em;text-transform:uppercase}
.zona.z-ai .z-ey{color:${C.accent}}
.zona.z-om .z-ey{color:${C.human}}
.zona .z-t{font:300 56px/1 Sora,sans-serif;letter-spacing:-.03em}
.zona.z-ai .z-t{color:${C.accent}}
.zona.z-om .z-t{color:${C.human}}
.zona .z-lin{width:44px;height:3px;border-radius:99px}
.zona.z-ai .z-lin{background:${C.cer}}
.zona.z-om .z-lin{background:${C.portocaliu}}
.zona .z-p{font:400 31px/1.32 "Inter Tight",sans-serif;color:${C.text};margin-top:4px}
</style>
<div class="card">
  ${antetHtml(s)}
  <div class="corp">
    <div class="coach-stat">
      <p class="coach-plus">${s.cifra}</p>
      <div class="coach-meta">
        <p class="coach-sub">${s.subCifra}</p>
        <p class="coach-val">${s.valoare}</p>
        <p class="sursa">${s.sursa1}</p>
      </div>
    </div>

    <div class="split">
      <div class="zona z-ai">
        <span class="z-ey">${s.aiEyebrow}</span>
        <p class="z-t">${s.aiTitlu}</p>
        <i class="z-lin" aria-hidden="true"></i>
        <p class="z-p">${s.aiText}</p>
      </div>
      <div class="zona z-om">
        <span class="z-ey">${s.omEyebrow}</span>
        <p class="z-t">${s.omTitlu}</p>
        <i class="z-lin" aria-hidden="true"></i>
        <p class="z-p">${s.omText}</p>
      </div>
    </div>
  </div>
  <div class="miez"><p>${s.miez}</p></div>
  ${footerHtml(6)}
</div>`;
};

// ─── SLIDE 7 · Închidere ─────────────────────────────────────────────────────
const slide7 = () => {
  const s = CONTINUT.s7;
  return `<style>${CSS_BAZA(6)}
.card{padding:72px 72px 46px}
.inchidere-corp{
  flex:1;display:flex;flex-direction:column;justify-content:center;gap:52px;
  padding:10px 0 24px;
}
.concluzie-bloc{display:flex;flex-direction:column;gap:26px}
.c1{font:300 44px/1.22 Sora,sans-serif;letter-spacing:-.02em;color:${C.muted}}
.c2{font:200 66px/1.12 Sora,sans-serif;letter-spacing:-.035em;color:${C.text};text-wrap:balance}
.c2 em{font-style:normal;color:${C.accent}}

.intrebare-card{
  position:relative;
  background:${C.warmBg};
  border:1.5px solid rgb(201 106 30 / .24);
  border-radius:32px;
  padding:42px 46px 44px 56px;
}
.intrebare-card::before{
  content:"";position:absolute;left:26px;top:40px;bottom:40px;width:5px;border-radius:99px;
  background:${C.portocaliu};
}
.intrebare-card p{
  font:300 46px/1.22 Sora,sans-serif;letter-spacing:-.02em;color:${C.text};
  text-wrap:balance;
}
.site-row{
  flex:none;margin-bottom:24px;
  display:flex;align-items:center;justify-content:space-between;
}
.site-link{
  font:500 26px/1 "Inter Tight",sans-serif;color:${C.accent};
  border-bottom:1.5px solid rgb(43 68 184 / .32);padding-bottom:6px;
}
</style>
<div class="card">
  <header class="antet">
    <span class="eyebrow">${s.eyebrow}</span>
  </header>
  <div class="inchidere-corp">
    <div class="concluzie-bloc">
      <p class="c1">${s.concluzie1}</p>
      <h1 class="c2">${s.concluzie2a}<em>${s.concluzie2b}</em></h1>
    </div>
    <div class="intrebare-card">
      <p>${s.intrebare}</p>
    </div>
  </div>
  <div class="site-row">
    <span class="site-link">${CONTINUT.site}</span>
  </div>
  ${footerHtml(7)}
</div>`;
};

const SLIDES = [
  ['slide-01-coperta', '01 · Copertă', slide1],
  ['slide-02-oboseala-schimbare', '02 · Oboseala de schimbare', slide2],
  ['slide-03-managerii-mijloc', '03 · Managerii de mijloc', slide3],
  ['slide-04-ai-in-echipe', '04 · AI în echipe', slide4],
  ['slide-05-limita-cursului', '05 · Limita cursului izolat', slide5],
  ['slide-06-coaching-om-ai', '06 · Coaching: Om și AI', slide6],
  ['slide-07-inchidere', '07 · Închidere', slide7],
];

// Verificări automate pe fiecare slide: fonturi, margini, overflow, diacritice, suprapuneri.
const VERIF_JS = `(() => {
  const out = [];
  if (!document.fonts.check('200 40px Sora') || !document.fonts.check('500 22px "Inter Tight"')) out.push('font lipsă');
  if (/[\\u015E\\u015F\\u0162\\u0163]/.test(document.body.textContent)) out.push('diacritică cu sedilă');
  const card = document.querySelector('.card');
  const cr = card.getBoundingClientRect();
  if (card.scrollHeight > card.clientHeight + 2) out.push('card overflow vertical: ' + card.scrollHeight + '>' + card.clientHeight);
  if (card.scrollWidth > card.clientWidth + 2) out.push('card overflow orizontal');
  const els = [...document.querySelectorAll('h1,p,span,footer,.panou,.zona,.intrebare-card')].filter(e => {
    const cs = getComputedStyle(e);
    return cs.display !== 'none' && e.getBoundingClientRect().width > 0;
  });
  for (const el of els) {
    if (el.classList.contains('ai-i') || el.classList.contains('seg') || el.classList.contains('punct')) continue;
    const r = el.getBoundingClientRect();
    if (r.left < cr.left + 28 || r.right > cr.right - 28 || r.top < cr.top + 24 || r.bottom > cr.bottom - 20) {
      out.push('aproape de marginea cardului: ' + el.textContent.trim().slice(0, 28));
    }
    if (el.tagName === 'P' || el.tagName === 'H1') {
      if (el.scrollWidth > el.clientWidth + 2) out.push('text tăiat orizontal: ' + el.textContent.trim().slice(0, 28));
    }
  }
  // Verificare suprapunere între blocurile principale ale cardului
  const kids = [...card.children].map(c => [c.className || c.tagName, c.getBoundingClientRect()]);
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

const tmp = mkdtempSync(join(tmpdir(), 'carusel-piata-'));
const br = await launch({ port: 9367 });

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
    console.log(nume.padEnd(32), errs.length ? errs : 'OK', Math.round(statSync(outPng).size / 1024) + ' KB');
  }

  // 2. PDF multi-pagină (7 pagini exact 1080×1350 = 4:5, fără margini albe sau pagini goale)
  const pagini = SLIDES.map(([n]) => join(HERE, `${n}.png`));
  const fPdf = join(tmp, 'carusel.html');
  writeFileSync(fPdf, `<!doctype html><html><head><meta charset="utf-8"><style>
    @page{margin:0;size:${W / 96}in ${H / 96}in}
    *{margin:0;padding:0;box-sizing:border-box}
    html,body{width:100%;height:100%;background:#FFFFFF}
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
  const outPdf = join(HERE, 'carusel-raport-piata-2026-12.pdf');
  writeFileSync(outPdf, Buffer.from(data, 'base64'));
  console.log('carusel-raport-piata-2026-12.pdf'.padEnd(32), pagini.length + ' pagini', (statSync(outPdf).size / 1048576).toFixed(2) + ' MB');

  // 3. Planșa de ansamblu (previzualizare-grid.png: 4 sus + 3 jos centrate, pe fundal neutru deschis)
  const GW = 2280, GH = 1580;
  const fGrid = join(tmp, 'grid.html');
  const item = ([n, lbl]) => `<figure class="tile">
    <img src="${pathToFileURL(join(HERE, `${n}.png`)).href}" alt="${lbl}">
    <figcaption>${lbl}</figcaption>
  </figure>`;
  writeFileSync(fGrid, `<!doctype html><html lang="ro"><head><meta charset="utf-8"><meta name="color-scheme" content="light"><style>
    @font-face{font-family:Sora;src:url(${F('sora/files/sora-latin-wght-normal.woff2')}) format('woff2');font-weight:100 800}
    @font-face{font-family:Sora;src:url(${F('sora/files/sora-latin-ext-wght-normal.woff2')}) format('woff2');font-weight:100 800;unicode-range:U+0100-024F,U+0259,U+1E00-1EFF}
    @font-face{font-family:"Inter Tight";src:url(${F('inter-tight/files/inter-tight-latin-wght-normal.woff2')}) format('woff2');font-weight:100 900}
    @font-face{font-family:"Inter Tight";src:url(${F('inter-tight/files/inter-tight-latin-ext-wght-normal.woff2')}) format('woff2');font-weight:100 900;unicode-range:U+0100-024F,U+0259,U+1E00-1EFF}
    :root{color-scheme:light}
    *{box-sizing:border-box;margin:0;padding:0}
    html,body{width:${GW}px;height:${GH}px;overflow:hidden;background:#ECEAF2;color:${C.text};font-family:"Inter Tight",sans-serif;-webkit-font-smoothing:antialiased}
    body{padding:48px 64px 44px;display:flex;flex-direction:column;justify-content:space-between}
    .cap{display:flex;justify-content:space-between;align-items:baseline;padding-bottom:24px;border-bottom:1.5px solid rgb(20 22 31 / .10)}
    .cap h1{font:300 36px/1 Sora,sans-serif;letter-spacing:-.025em;color:${C.text}}
    .cap p{font:500 22px/1 "Inter Tight",sans-serif;color:${C.muted}}
    .rand{display:flex;justify-content:center;gap:42px}
    .tile{width:492px;display:flex;flex-direction:column;align-items:center;gap:14px}
    .tile img{display:block;width:492px;height:615px;border-radius:16px;box-shadow:0 20px 44px -22px rgb(20 22 31 / .28),0 0 0 1px rgb(20 22 31 / .08)}
    .tile figcaption{font:500 20px/1 "Inter Tight",sans-serif;color:${C.muted};letter-spacing:.02em}
  </style></head><body>
    <header class="cap">
      <h1>Carousel LinkedIn · Raport de piață (decembrie 2026)</h1>
      <p>BEMORE Learning Studio · 7 slide-uri · 1080×1350 (4:5)</p>
    </header>
    <section class="rand">${SLIDES.slice(0, 4).map(item).join('')}</section>
    <section class="rand">${SLIDES.slice(4).map(item).join('')}</section>
  </body></html>`);
  const pGrid = await br.open(pathToFileURL(fGrid).href);
  await br.send('Emulation.setDeviceMetricsOverride', { width: GW, height: GH, deviceScaleFactor: 1, mobile: false }, pGrid.sessionId);
  await br.evaluate(pGrid, 'Promise.all([document.fonts.ready,...[...document.images].map(i=>i.decode())]).then(()=>new Promise(r=>setTimeout(r,300)))');
  const outGrid = join(HERE, 'previzualizare-grid.png');
  await br.screenshot(pGrid, outGrid);
  console.log('previzualizare-grid.png'.padEnd(32), 'OK', Math.round(statSync(outGrid).size / 1024) + ' KB');

  // 4. Verificare obligatorie cu --force-dark-mode (D-107): Chrome separat, fără a salva fișier rezidual în repo
  const fDark = join(tmp, 'slide-02-oboseala-schimbare.html');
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
  // Verificăm culoarea din centrul cardului și din colț în dark-test.png via data URLs (evită restricția file:// pe about:blank)
  const b64Light = 'data:image/png;base64,' + readFileSync(join(HERE, 'slide-02-oboseala-schimbare.png')).toString('base64');
  const b64Dark = 'data:image/png;base64,' + readFileSync(darkPng).toString('base64');
  const pCmp = await br.open('about:blank');
  const darkCheck = await br.evaluate(pCmp, `(async()=>{
    const load = src => new Promise((r,j)=>{const i=new Image();i.onload=()=>r(i);i.onerror=j;i.src=src;});
    const [a, b] = await Promise.all([load(${JSON.stringify(b64Light)}), load(${JSON.stringify(b64Dark)})]);
    const lum = img => {
      const c = document.createElement('canvas'); c.width = img.width; c.height = img.height;
      const g = c.getContext('2d'); g.drawImage(img, 0, 0);
      const px = (x, y) => g.getImageData(x, y, 1, 1).data;
      const card = px(540, 675), col = px(10, 10);
      return { card: [card[0], card[1], card[2]], col: [col[0], col[1], col[2]] };
    };
    return { light: lum(a), forceDark: lum(b) };
  })()`);
  const diff = Math.abs(darkCheck.light.card[0] - darkCheck.forceDark.card[0])
    + Math.abs(darkCheck.light.card[1] - darkCheck.forceDark.card[1])
    + Math.abs(darkCheck.light.card[2] - darkCheck.forceDark.card[2]);
  console.log('--force-dark-mode check'.padEnd(32), diff < 15 ? 'OK (rămâne Lumină)' : 'ATENȚIE: S-A ÎNTUNECAT!', JSON.stringify(darkCheck));
} finally {
  br.close();
  rmSync(tmp, { recursive: true, force: true });
}
