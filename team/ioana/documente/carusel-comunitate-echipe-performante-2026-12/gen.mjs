// Carousel LinkedIn: Comunitatea „Echipe performante” — 8 idei despre munca și echipele în era AI (10 slide-uri 1080×1350 + PDF + grid 5×2).
// Autor vizual: Ioana (2026-12-18). Texte exacte: Clara (`team/clara/documente/drafts/linkedin-comunitate-echipe-performante-2026-12-18.md`).
// Brand: BEMORE Learning Studio (D-057, D-098, D-107) — exclusiv Lumină, Sora + Inter Tight, fără bleumarin închis, color-scheme: light.
// Rulare din rădăcina repo-ului:  node team/ioana/documente/carusel-comunitate-echipe-performante-2026-12/gen.mjs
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
const TOTAL = 10;

// Paleta oficială BEMORE pe Lumină (D-057 / D-107). Zero bleumarin închis.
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

// Texte exacte din draftul Clarei (fără modificări, fără nume de companii sau persoane).
const CONTINUT = {
  marcaAutor: 'Alexandru Molea',
  marcaStudio: 'BEMORE',
  marcaSub: 'Learning Studio',
  site: 'alexandrumolea.com',

  s1: {
    eyebrow: 'DIN CONVERSAȚIILE DE FINAL DE AN',
    titlu1: 'Cum se schimbă munca și echipele',
    titlu2: 'în era AI',
    subtitlu: '8 idei care mi-au rămas în minte după o întâlnire cu oamenii din comunitatea „Echipe performante”.',
    invitatie: '8 idei',
  },
  s2: {
    numar: '01',
    eticheta: 'MUNCA EMERGENTĂ',
    titlu: 'Nu ne mai întoarcem la vechiul normal',
    p1: 'Echipele se formează organic, din mers — fără planificări lungi și roluri fixe. Așa arată <em class="term">emergent way of working</em>: nu e o fază, e noul normal.',
    p2: 'Nu mai mergem cu 100 km/h pe autostradă. Mergem cu 200 km/h și construim mașina din mers.',
  },
  s3: {
    numar: '02',
    eticheta: 'PARADOXUL AI',
    titlu: 'AI-ul nu eliberează timpul. Îl umple.',
    p1: 'La început e entuziasm: autonomie, creativitate și impact real. Dar timpul câștigat cu AI nu devine timp liber.',
    p2: 'Paralelizăm agenți și proiecte deodată. Apar zile de <strong class="ore">10–12 ore</strong>, oboseală mentală și, după un an, un gând sincer: <span class="citat-ecou">„la anul vreau și o viață”</span>.',
  },
  s4: {
    numar: '03',
    eticheta: 'VALUL ȘI GRIJA',
    titlu: 'Două perspective care coexistă',
    valTitlu: 'Valul',
    valText: 'Ca în pandemie, mulți nu vor să se oprească, ci să pună bariere mai bune ca să „aterizeze bine pe partea cealaltă”.',
    grijaTitlu: 'Grija',
    grijaText: 'Din rol de lider, rămâne responsabilitatea reală față de oameni. Oricât de mare e miza, suntem totuși oameni, nu <em class="term-warm">AI machines</em>.',
  },
  s5: {
    numar: '04',
    eticheta: 'DECALAJUL',
    titlu: 'Tehnologia accelerează mai repede decât noi',
    p1: 'Abilitățile de AI cresc de la o lună la alta, odată cu tehnologia.',
    p2: 'Abilitățile umane — să pui limite, să rămâi lucid, să navighezi incertitudinea — cresc mult mai greu. Aici apare latența dintre ritmul cerut de organizații și cât pot duce, real, oamenii.',
  },
  s6: {
    numar: '05',
    eticheta: 'FORMA ECHIPELOR',
    titlu: 'Celule mici de generaliști, cu agenți AI',
    p1: 'În locul rolurilor hiper-separate, apar tot mai des celule de <strong class="hi">2–3 generaliști</strong> sprijiniți de agenți AI.',
    p2: 'Pentru oamenii tehnici, nu mai ajunge execuția izolată: se apropie de business, de client și chiar de vânzare — acolo unde se vede impactul real al muncii lor.',
  },
  s7: {
    numar: '06',
    eticheta: 'ROLUL MANAGERULUI',
    titlu: 'Între <em class="t-it">hands-on</em> și <em class="t-it">big picture</em>',
    p1: 'Am auzit două direcții opuse: unii văd o întoarcere la managerul <em class="term-muted">hands-on</em>, alții observă delegare tot mai mare, pentru că nimeni nu mai poate cuprinde tot.',
    p2: 'Munca managerului se mută tot mai clar în <em class="term">big picture</em>: dinamica dintre echipe, relații cu decidenții, alianțe și influență.',
  },
  s8: {
    numar: '07',
    eticheta: 'RITM GLOBAL & REINVENTARE',
    titlu: 'Să rămânem prezenți în realitate',
    p1: 'Ritmul alert e peste tot, din Asia până în Silicon Valley — însoțit uneori de o grijă serioasă pentru energie și longevitate.',
    p2a: 'Ca să ținem pasul fără să ne pierdem, avem nevoie să ne reinventăm și să rămânem ',
    p2b: 'prezenți în realitate',
    p2c: ', nu în fanteziile noastre despre ea.',
  },
  s9: {
    numar: '08',
    eticheta: 'ÎNVĂȚARE & COACHING',
    titlu: 'Mai puțin training clasic. Mai mult suport uman.',
    p1: 'Echipele rapide au obosit de cursuri lungi, rupte de realitate. Prinde <em class="term">learning by doing</em>, direct pe cazuistica lor.',
    p2: 'Iar coachingul devine și mai relevant: intervenții scurte, de <strong class="ore-warm">1–2 ore</strong>, recurente — <span class="ecou-uman">un spațiu uman autentic</span> în care să-ți calibrezi gândirea sub presiune.',
  },
  s10: {
    eyebrow: 'MULȚUMESC',
    concluzie: 'Îmi prind tare bine conversațiile din comunitatea „Echipe performante” — locuri în care perspective diferite stau la aceeași masă și pleci mai limpede, cu întrebări mai bune.',
    intrebare: 'Care dintre ideile acestea o simți cel mai aproape de ce trăiești acum în echipa ta?',
  },
};

// În Inter Tight, „I” și „l” arată identic; adăugăm serife fine pe „I” din „AI” (soluția confirmată BEMORE).
const aiIT = s => s.replace(/\bAI\b/g, 'A<span class="ai-i">I</span>');

// Câmpul luminos Sora glisează discret de-a lungul celor 10 slide-uri (rece sus-stânga → cald jos-dreapta).
const MESH = [
  // 1 Copertă: luminos, cald-primitor
  `radial-gradient(64% 66% at 6% 8%, ${C.cer} 0%, transparent 70%),
   radial-gradient(54% 52% at 76% 4%, ${C.cerDeschis} 0%, transparent 70%),
   radial-gradient(56% 58% at 24% 86%, ${C.lavanda} 0%, transparent 70%),
   radial-gradient(58% 64% at 90% 60%, ${C.piersica} 0%, transparent 70%),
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
   radial-gradient(60% 62% at 30% 88%, ${C.lavanda} 0%, transparent 70%),
   radial-gradient(56% 62% at 94% 54%, ${C.piersica} 0%, transparent 70%),
   radial-gradient(48% 56% at 96% 96%, ${C.portocaliu} 0%, transparent 72%), ${C.baza}`,
  // 4 Slide 03 (Valul stânga rece / Grija dreapta cald)
  `radial-gradient(64% 68% at 6% 18%, ${C.cer} 0%, transparent 70%),
   radial-gradient(54% 54% at 22% 84%, ${C.lavanda} 0%, transparent 70%),
   radial-gradient(52% 54% at 68% 4%, ${C.cerDeschis} 0%, transparent 70%),
   radial-gradient(62% 66% at 94% 56%, ${C.piersica} 0%, transparent 70%),
   radial-gradient(50% 56% at 98% 96%, ${C.portocaliu} 0%, transparent 72%), ${C.baza}`,
  // 5 Slide 04
  `radial-gradient(62% 66% at 10% 4%, ${C.cer} 0%, transparent 70%),
   radial-gradient(56% 54% at 78% 8%, ${C.cerDeschis} 0%, transparent 70%),
   radial-gradient(56% 60% at 24% 86%, ${C.lavanda} 0%, transparent 70%),
   radial-gradient(52% 58% at 90% 66%, ${C.piersica} 0%, transparent 70%),
   radial-gradient(46% 54% at 100% 98%, ${C.portocaliu} 0%, transparent 72%), ${C.baza}`,
  // 6 Slide 05
  `radial-gradient(60% 66% at 6% 10%, ${C.cer} 0%, transparent 70%),
   radial-gradient(52% 56% at 72% 2%, ${C.cerDeschis} 0%, transparent 70%),
   radial-gradient(58% 62% at 28% 84%, ${C.lavanda} 0%, transparent 70%),
   radial-gradient(54% 60% at 88% 62%, ${C.piersica} 0%, transparent 70%),
   radial-gradient(46% 56% at 98% 100%, ${C.portocaliu} 0%, transparent 72%), ${C.baza}`,
  // 7 Slide 06
  `radial-gradient(62% 64% at 12% 8%, ${C.cer} 0%, transparent 70%),
   radial-gradient(54% 54% at 82% 6%, ${C.cerDeschis} 0%, transparent 70%),
   radial-gradient(56% 58% at 20% 82%, ${C.lavanda} 0%, transparent 70%),
   radial-gradient(56% 62% at 90% 68%, ${C.piersica} 0%, transparent 70%),
   radial-gradient(48% 54% at 98% 96%, ${C.portocaliu} 0%, transparent 72%), ${C.baza}`,
  // 8 Slide 07
  `radial-gradient(58% 62% at 6% 12%, ${C.cer} 0%, transparent 70%),
   radial-gradient(52% 52% at 66% 2%, ${C.cerDeschis} 0%, transparent 70%),
   radial-gradient(56% 58% at 26% 86%, ${C.lavanda} 0%, transparent 70%),
   radial-gradient(60% 64% at 88% 58%, ${C.piersica} 0%, transparent 70%),
   radial-gradient(50% 56% at 98% 98%, ${C.portocaliu} 0%, transparent 72%), ${C.baza}`,
  // 9 Slide 08
  `radial-gradient(58% 62% at 8% 6%, ${C.cer} 0%, transparent 70%),
   radial-gradient(50% 52% at 74% 4%, ${C.cerDeschis} 0%, transparent 70%),
   radial-gradient(54% 56% at 20% 84%, ${C.lavanda} 0%, transparent 70%),
   radial-gradient(62% 66% at 88% 62%, ${C.piersica} 0%, transparent 70%),
   radial-gradient(52% 58% at 98% 98%, ${C.portocaliu} 0%, transparent 72%), ${C.baza}`,
  // 10 Închidere: cald și senin
  `radial-gradient(54% 60% at 6% 6%, ${C.cer} 0%, transparent 70%),
   radial-gradient(50% 50% at 70% 0%, ${C.cerDeschis} 0%, transparent 70%),
   radial-gradient(52% 56% at 24% 88%, ${C.lavanda} 0%, transparent 70%),
   radial-gradient(64% 68% at 88% 56%, ${C.piersica} 0%, transparent 70%),
   radial-gradient(54% 60% at 98% 98%, ${C.portocaliu} 0%, transparent 72%), ${C.baza}`,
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
  padding:58px 66px 44px;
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

/* Antet consistent pentru slide-urile 01–08 */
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
  font:600 21px/1 "Inter Tight",sans-serif;
  letter-spacing:.18em;text-transform:uppercase;color:${C.accent};
}
.titlu{
  margin-top:22px;
  font:300 56px/1.10 Sora,sans-serif;
  letter-spacing:-.03em;color:${C.text};
  text-wrap:balance;
}
.titlu .t-it{font-style:italic;color:${C.accent}}

/* Corp central */
.corp{
  flex:1;min-height:0;
  display:flex;flex-direction:column;justify-content:center;gap:30px;
  padding:28px 0 24px;
}

/* Paragraf principal curat */
.lead{
  font:400 32px/1.40 "Inter Tight",sans-serif;
  color:${C.text};
  text-wrap:pretty;
}
.lead em.term{font-style:italic;color:${C.accent};font-weight:500}
.lead em.term-muted{font-style:italic;color:${C.muted};font-weight:500}
.lead strong.hi{font-weight:600;color:${C.accent}}

/* Panou neutru curat (fără sticlă-în-sticlă) */
.panou{
  background:${C.panou};
  border:1px solid rgb(20 22 31 / .07);
  border-radius:28px;
  padding:34px 38px;
}

/* Bloc de concluzie / al doilea bloc cu bară verticală */
.miez{
  flex:none;
  padding:24px 0 24px 28px;
  border-top:1px solid rgb(20 22 31 / .09);
  position:relative;
}
.miez::before{
  content:"";position:absolute;left:0;top:26px;bottom:26px;width:4px;border-radius:99px;
  background:linear-gradient(180deg,${C.accent} 0%,${C.cer} 100%);
}
.miez.cald::before{
  background:linear-gradient(180deg,${C.portocaliu} 0%,${C.human} 100%);
}
.miez p{
  font:300 32px/1.34 Sora,sans-serif;
  letter-spacing:-.015em;color:${C.text};
  text-wrap:pretty;
}
.miez p.corp-inter{
  font:400 31px/1.38 "Inter Tight",sans-serif;
  letter-spacing:-.005em;color:${C.text};
}
.miez em.term{font-style:italic;color:${C.accent};font-weight:500}

/* Footer discret și consistent pe toate cele 10 slide-uri */
.footer{
  flex:none;
  padding-top:22px;
  border-top:1px solid rgb(20 22 31 / .09);
  display:flex;align-items:center;justify-content:space-between;gap:18px;
}
.marca{display:flex;align-items:center;gap:13px;white-space:nowrap}
.punct{
  width:14px;height:14px;border-radius:50%;flex:none;
  background:${C.portocaliu};box-shadow:0 0 0 2px ${C.punctInel};
}
.marca-txt{display:flex;align-items:baseline;gap:9px;font:500 21px/1 "Inter Tight",sans-serif;color:${C.muted}}
.marca-txt .autor{color:${C.text};font-weight:500}
.marca-txt .sep{color:rgb(20 22 31 / .26)}
.marca-txt .bm{font:400 18px/1 Sora,sans-serif;letter-spacing:.14em;color:${C.text}}
.marca-txt .ls{font:500 20px/1 "Inter Tight",sans-serif;color:${C.muted}}
.marca-txt .url{color:${C.accent};font-weight:500}

.progres{display:flex;align-items:center;gap:14px;flex:none}
.segmente{display:flex;align-items:center;gap:5px}
.seg{height:6px;width:10px;border-radius:99px;background:rgb(20 22 31 / .12)}
.seg.trecut{background:rgb(43 68 184 / .32)}
.seg.activ{width:26px;background:${C.accent}}
.progres.compact .seg{width:8px}
.progres.compact .seg.activ{width:22px}
.pagina{font:600 20px/1 "Inter Tight",sans-serif;color:${C.muted};font-variant-numeric:tabular-nums;white-space:nowrap}
`;

const footerHtml = (nr, cuUrl = false) => {
  const segs = Array.from({ length: TOTAL }, (_, i) => {
    const cls = i + 1 === nr ? 'seg activ' : i + 1 < nr ? 'seg trecut' : 'seg';
    return `<i class="${cls}"></i>`;
  }).join('');
  return `<footer class="footer">
    <div class="marca">
      <span class="punct" aria-hidden="true"></span>
      <span class="marca-txt" style="${cuUrl ? 'font-size:18.5px;gap:7px' : ''}">
        <span class="autor">${CONTINUT.marcaAutor}</span>
        <span class="sep">·</span>
        <span class="bm" style="${cuUrl ? 'font-size:16px' : ''}">${CONTINUT.marcaStudio}</span>
        <span class="ls" style="${cuUrl ? 'font-size:18px' : ''}">${CONTINUT.marcaSub}</span>
        ${cuUrl ? `<span class="sep">·</span><span class="url">${CONTINUT.site}</span>` : ''}
      </span>
    </div>
    <div class="progres${cuUrl ? ' compact' : ''}" style="${cuUrl ? 'gap:10px' : ''}">
      <div class="segmente" style="${cuUrl ? 'gap:4px' : ''}" aria-hidden="true">${segs}</div>
      <span class="pagina" style="${cuUrl ? 'font-size:18.5px' : ''}">${nr} / ${TOTAL}</span>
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
.card{padding:72px 72px 44px}
.sus{display:flex;justify-content:space-between;align-items:flex-start;gap:24px}
.badge-top{
  display:inline-flex;align-items:center;gap:12px;
  padding:13px 24px;border-radius:999px;
  background:${C.aiBg};border:1px solid rgb(43 68 184 / .16);
  font:600 19px/1 "Inter Tight",sans-serif;letter-spacing:.18em;text-transform:uppercase;color:${C.accent};
}
.lentila{flex:none;margin-top:-10px;margin-right:-6px}
.eroina-coperta{
  flex:1;display:flex;flex-direction:column;justify-content:center;
  padding:16px 0 18px;
}
.coperta-h1{
  font:200 78px/1.08 Sora,sans-serif;
  letter-spacing:-.035em;color:${C.text};
  text-wrap:balance;
}
.coperta-h1 .lin2{
  display:block;margin-top:12px;
  color:${C.accent};
}
.linie-sora{
  width:118px;height:4px;border-radius:99px;margin:46px 0 38px;
  background:linear-gradient(90deg,${C.accent} 0%,${C.cer} 52%,${C.portocaliu} 100%);
}
.coperta-sub{
  max-width:790px;
  font:400 36px/1.40 "Inter Tight",sans-serif;
  color:${C.muted};text-wrap:pretty;
}
.coperta-sub strong{font-weight:500;color:${C.text}}
.swipe-row{
  flex:none;margin-bottom:26px;
  display:flex;align-items:center;justify-content:space-between;gap:20px;
}
.idei-dots{display:flex;align-items:center;gap:8px}
.idei-dots span{
  display:inline-flex;align-items:center;justify-content:center;
  width:38px;height:38px;border-radius:50%;
  background:${C.panou};border:1px solid rgb(20 22 31 / .08);
  font:600 16px/1 "Inter Tight",sans-serif;color:${C.muted};font-variant-numeric:tabular-nums;
}
.swipe-cta{
  display:inline-flex;align-items:center;gap:10px;
  font:500 24px/1 "Inter Tight",sans-serif;color:${C.accent};
}
</style>
<div class="card">
  <div class="sus">
    <span class="badge-top">${CONTINUT.s1.eyebrow}</span>
    <svg class="lentila" width="138" height="138" viewBox="0 0 138 138" aria-hidden="true">
      <defs>
        <linearGradient id="lg-lentila" x1="12" y1="12" x2="126" y2="126" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stop-color="${C.cerDeschis}" stop-opacity=".92"/>
          <stop offset="52%" stop-color="${C.lavanda}" stop-opacity=".82"/>
          <stop offset="100%" stop-color="${C.piersica}" stop-opacity=".88"/>
        </linearGradient>
      </defs>
      <circle cx="69" cy="69" r="63" fill="none" stroke="rgb(43 68 184 / .13)" stroke-width="1.5" stroke-dasharray="4 7"/>
      <ellipse cx="73" cy="69" rx="38" ry="49" fill="url(#lg-lentila)" opacity=".35"/>
      <ellipse cx="65" cy="69" rx="38" ry="49" fill="url(#lg-lentila)" stroke="#FFFFFF" stroke-width="2.5"/>
      <ellipse cx="65" cy="69" rx="28" ry="38" fill="none" stroke="rgb(255 255 255 / .7)" stroke-width="1.5"/>
      <circle cx="97" cy="97" r="8" fill="${C.portocaliu}" stroke="${C.punctInel}" stroke-width="2"/>
    </svg>
  </div>

  <div class="eroina-coperta">
    <h1 class="coperta-h1">
      <span>${CONTINUT.s1.titlu1}</span>
      <span class="lin2">${CONTINUT.s1.titlu2}</span>
    </h1>
    <div class="linie-sora" aria-hidden="true"></div>
    <p class="coperta-sub">${CONTINUT.s1.subtitlu.replace('„Echipe performante”', '<strong>„Echipe performante”</strong>')}</p>
  </div>

  <div class="swipe-row">
    <div class="idei-dots" aria-hidden="true">
      <span>01</span><span>02</span><span>03</span><span>04</span><span>05</span><span>06</span><span>07</span><span>08</span>
    </div>
    <span class="swipe-cta">
      <span>${CONTINUT.s1.invitatie}</span>
      <svg width="24" height="24" viewBox="0 0 24 24" fill="none" aria-hidden="true">
        <path d="M5 12h14m-5-5 5 5-5 5" stroke="${C.accent}" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"/>
      </svg>
    </span>
  </div>

  ${footerHtml(1)}
</div>`;

// ─── SLIDE 2 · 01 Munca emergentă (contrast 100 km/h → 200 km/h) ─────────────
const slide2 = () => {
  const s = CONTINUT.s2;
  return `<style>${CSS_BAZA(1)}
.viteza-panou{
  background:${C.panou};
  border:1px solid rgb(20 22 31 / .07);
  border-radius:30px;
  padding:42px 42px 38px;
  display:flex;flex-direction:column;gap:24px;
}
.viteza-row{
  display:grid;grid-template-columns:1fr auto 1fr;align-items:center;gap:24px;
}
.v-col{display:flex;flex-direction:column;gap:8px}
.v-col.nou{align-items:flex-end;text-align:right}
.v-val{
  font:200 102px/.94 Sora,sans-serif;letter-spacing:-.045em;
  font-variant-numeric:tabular-nums;
}
.v-val.vechi{color:${C.muted}}
.v-val.nou{color:${C.accent}}
.v-unit{
  font:500 24px/1 "Inter Tight",sans-serif;letter-spacing:.08em;
  text-transform:uppercase;color:${C.muted};
}
.v-col.nou .v-unit{color:${C.accent}}
.v-arrow{display:flex;align-items:center;justify-content:center;padding-top:6px}
.pista-viteza{display:block;width:100%;height:54px}
.miez p{font-size:33px;line-height:1.30}
</style>
<div class="card">
  ${antetHtml(s)}
  <div class="corp">
    <p class="lead">${s.p1}</p>

    <div class="viteza-panou" aria-hidden="true">
      <div class="viteza-row">
        <div class="v-col">
          <span class="v-val vechi">100</span>
          <span class="v-unit">km/h · autostradă</span>
        </div>
        <div class="v-arrow">
          <svg width="96" height="40" viewBox="0 0 96 40" fill="none">
            <defs>
              <linearGradient id="g-arr" x1="6" y1="20" x2="90" y2="20" gradientUnits="userSpaceOnUse">
                <stop offset="0%" stop-color="${C.muted}" stop-opacity=".45"/>
                <stop offset="55%" stop-color="${C.cer}"/>
                <stop offset="100%" stop-color="${C.accent}"/>
              </linearGradient>
            </defs>
            <path d="M6 20h78m-14-12 16 12-16 12" stroke="url(#g-arr)" stroke-width="3.5" stroke-linecap="round" stroke-linejoin="round"/>
          </svg>
        </div>
        <div class="v-col nou">
          <span class="v-val nou">200</span>
          <span class="v-unit">km/h · din mers</span>
        </div>
      </div>

      <svg class="pista-viteza" viewBox="0 0 780 54" fill="none">
        <defs>
          <linearGradient id="g-pista" x1="0" y1="27" x2="780" y2="27" gradientUnits="userSpaceOnUse">
            <stop offset="0%" stop-color="${C.muted}" stop-opacity=".28"/>
            <stop offset="48%" stop-color="${C.cer}" stop-opacity=".85"/>
            <stop offset="100%" stop-color="${C.accent}"/>
          </linearGradient>
          <linearGradient id="g-pista2" x1="360" y1="12" x2="780" y2="12" gradientUnits="userSpaceOnUse">
            <stop offset="0%" stop-color="${C.lavanda}" stop-opacity="0"/>
            <stop offset="100%" stop-color="${C.portocaliu}" stop-opacity=".85"/>
          </linearGradient>
        </defs>
        <line x1="0" y1="27" x2="360" y2="27" stroke="rgb(20 22 31 / .18)" stroke-width="2.5" stroke-dasharray="10 10"/>
        <path d="M360 27 C 490 27, 560 27, 770 27" stroke="url(#g-pista)" stroke-width="4.5" stroke-linecap="round"/>
        <path d="M440 12 C 560 12, 650 12, 756 12" stroke="url(#g-pista2)" stroke-width="2.5" stroke-linecap="round"/>
        <path d="M500 42 C 600 42, 680 42, 744 42" stroke="url(#g-pista)" stroke-width="2.5" stroke-linecap="round" opacity=".5"/>
        <circle cx="8" cy="27" r="6" fill="#FFFFFF" stroke="${C.muted}" stroke-width="2.5"/>
        <circle cx="770" cy="27" r="7" fill="${C.accent}" stroke="#FFFFFF" stroke-width="2.5"/>
      </svg>
    </div>
  </div>

  <div class="miez">
    <p>${s.p2}</p>
  </div>
  ${footerHtml(2)}
</div>`;
};

// ─── SLIDE 3 · 02 Paradoxul AI (10–12 ore + benzi paralele + citat-ecou) ──────
const slide3 = () => {
  const s = CONTINUT.s3;
  return `<style>${CSS_BAZA(2)}
.paradox-bloc{
  display:grid;grid-template-columns:auto 1fr;gap:38px;align-items:center;
  background:${C.panou};
  border:1px solid rgb(20 22 31 / .07);
  border-radius:30px;
  padding:36px 40px;
}
.ore-stat{display:flex;flex-direction:column;gap:6px;padding-right:34px;border-right:1.5px solid rgb(20 22 31 / .09)}
.ore-num{
  font:200 100px/.92 Sora,sans-serif;letter-spacing:-.045em;color:${C.alerta};
  font-variant-numeric:tabular-nums;white-space:nowrap;
}
.ore-lbl{
  font:600 20px/1 "Inter Tight",sans-serif;letter-spacing:.16em;
  text-transform:uppercase;color:${C.human};
}
.benzi{display:flex;flex-direction:column;gap:14px}
.banda-pista{
  position:relative;height:18px;border-radius:999px;
  background:rgb(20 22 31 / .07);overflow:hidden;
}
.banda-fill{position:absolute;top:0;bottom:0;border-radius:999px}
.b1{left:0;width:96%;background:linear-gradient(90deg,${C.cer} 0%,${C.accent} 100%)}
.b2{left:8%;width:92%;background:linear-gradient(90deg,${C.cerDeschis} 0%,${C.lavanda} 100%)}
.b3{left:14%;width:86%;background:linear-gradient(90deg,${C.piersica} 0%,${C.portocaliu} 100%)}
.b4{left:22%;width:78%;background:linear-gradient(90deg,${C.portocaliu} 0%,${C.alerta} 100%)}
.benzi-leg{
  display:flex;justify-content:space-between;
  font:500 18px/1 "Inter Tight",sans-serif;color:${C.muted};
  margin-top:2px;
}

.ecou-card{
  position:relative;
  background:${C.warmBg};
  border:1.5px solid rgb(201 106 30 / .24);
  border-radius:28px;
  padding:34px 40px 36px 46px;
}
.ecou-card::before{
  content:"";position:absolute;left:22px;top:34px;bottom:34px;width:4.5px;border-radius:99px;
  background:${C.portocaliu};
}
.ecou-card p{
  font:400 31px/1.38 "Inter Tight",sans-serif;color:${C.text};text-wrap:pretty;
}
.ecou-card .ore{font-weight:600;color:${C.alerta}}
.ecou-card .citat-ecou{
  display:inline;
  font:400 33px/1.35 Sora,sans-serif;
  color:${C.human};
  border-bottom:2.5px solid rgb(242 140 59 / .55);
  padding-bottom:1px;
}
</style>
<div class="card">
  ${antetHtml(s)}
  <div class="corp">
    <p class="lead">${aiIT(s.p1)}</p>

    <div class="paradox-bloc" aria-hidden="true">
      <div class="ore-stat">
        <span class="ore-num">10–12</span>
        <span class="ore-lbl">ore · în paralel</span>
      </div>
      <div class="benzi">
        <div class="banda-pista"><div class="banda-fill b1"></div></div>
        <div class="banda-pista"><div class="banda-fill b2"></div></div>
        <div class="banda-pista"><div class="banda-fill b3"></div></div>
        <div class="banda-pista"><div class="banda-fill b4"></div></div>
        <div class="benzi-leg"><span>agenți &amp; proiecte deodată</span><span>plin</span></div>
      </div>
    </div>

    <div class="ecou-card">
      <p>${s.p2}</p>
    </div>
  </div>
  ${footerHtml(3)}
</div>`;
};

// ─── SLIDE 4 · 03 Valul și grija (două blocuri față în față) ─────────────────
const slide4 = () => {
  const s = CONTINUT.s4;
  return `<style>${CSS_BAZA(3)}
.corp{padding:30px 0 26px;gap:24px}
.coexista-bridge{
  display:flex;align-items:center;justify-content:center;gap:18px;
}
.coexista-line{flex:1;height:1.5px;border-radius:99px}
.coexista-line.l{background:linear-gradient(90deg,transparent 0%,rgb(43 68 184 / .28) 100%)}
.coexista-line.r{background:linear-gradient(90deg,rgb(201 106 30 / .32) 0%,transparent 100%)}
.coexista-dot{
  display:inline-flex;align-items:center;gap:10px;
  padding:8px 18px;border-radius:999px;
  background:${C.panou};border:1px solid rgb(20 22 31 / .08);
}

.split{
  display:grid;grid-template-columns:1fr 1fr;gap:24px;align-items:stretch;
}
.zona{
  border-radius:30px;
  padding:46px 38px 48px;
  display:flex;flex-direction:column;gap:24px;
}
.zona.z-val{background:${C.aiBg};border:1.5px solid rgb(43 68 184 / .18)}
.zona.z-grija{background:${C.warmBg};border:1.5px solid rgb(201 106 30 / .24)}
.z-head{display:flex;align-items:center;justify-content:space-between;gap:12px}
.z-titlu{font:300 50px/1 Sora,sans-serif;letter-spacing:-.03em}
.z-val .z-titlu{color:${C.accent}}
.z-grija .z-titlu{color:${C.human}}
.z-lin{width:52px;height:3.5px;border-radius:99px}
.z-val .z-lin{background:${C.cer}}
.z-grija .z-lin{background:${C.portocaliu}}
.z-text{
  font:400 31px/1.44 "Inter Tight",sans-serif;
  color:${C.text};text-wrap:pretty;
}
.z-text .term-warm{font-style:italic;color:${C.human};font-weight:500}
</style>
<div class="card">
  ${antetHtml(s)}
  <div class="corp">
    <div class="split">
      <div class="zona z-val">
        <div class="z-head">
          <p class="z-titlu">${s.valTitlu}</p>
          <svg width="56" height="44" viewBox="0 0 56 44" fill="none" aria-hidden="true">
            <path d="M4 30 C 14 10, 26 10, 34 22 C 40 30, 48 26, 52 14" stroke="${C.accent}" stroke-width="3" stroke-linecap="round"/>
            <path d="M8 38 C 18 22, 30 22, 38 31 C 43 36, 49 34, 52 26" stroke="${C.cer}" stroke-width="2" stroke-linecap="round" opacity=".75"/>
          </svg>
        </div>
        <i class="z-lin" aria-hidden="true"></i>
        <p class="z-text">${s.valText}</p>
      </div>

      <div class="zona z-grija">
        <div class="z-head">
          <p class="z-titlu">${s.grijaTitlu}</p>
          <svg width="56" height="44" viewBox="0 0 56 44" fill="none" aria-hidden="true">
            <circle cx="28" cy="18" r="8" stroke="${C.human}" stroke-width="2.6"/>
            <path d="M10 38 C 14 28, 22 25, 28 25 C 34 25, 42 28, 46 38" stroke="${C.portocaliu}" stroke-width="3" stroke-linecap="round"/>
          </svg>
        </div>
        <i class="z-lin" aria-hidden="true"></i>
        <p class="z-text">${aiIT(s.grijaText)}</p>
      </div>
    </div>

    <div class="coexista-bridge" aria-hidden="true">
      <span class="coexista-line l"></span>
      <span class="coexista-dot">
        <svg width="36" height="18" viewBox="0 0 36 18" fill="none">
          <circle cx="11" cy="9" r="5" fill="${C.cer}" opacity=".75"/>
          <circle cx="25" cy="9" r="5" fill="${C.portocaliu}" opacity=".85"/>
          <line x1="16" y1="9" x2="20" y2="9" stroke="rgb(20 22 31 / .25)" stroke-width="1.8"/>
        </svg>
      </span>
      <span class="coexista-line r"></span>
    </div>
  </div>
  ${footerHtml(4)}
</div>`;
};

// ─── SLIDE 5 · 04 Decalajul (două curbe care se despart: viteza AI vs. ritm uman) ─
const slide5 = () => {
  const s = CONTINUT.s5;
  return `<style>${CSS_BAZA(4)}
.grafic-panou{
  background:${C.panou};
  border:1px solid rgb(20 22 31 / .07);
  border-radius:30px;
  padding:28px 34px 24px;
}
.grafic-svg{display:block;width:100%;height:330px}
.corp{gap:26px;padding:24px 0 22px}
.miez p.corp-inter{font-size:30px;line-height:1.38}
</style>
<div class="card">
  ${antetHtml(s)}
  <div class="corp">
    <p class="lead">${aiIT(s.p1)}</p>

    <div class="grafic-panou">
      <svg class="grafic-svg" viewBox="0 0 800 330" fill="none" aria-hidden="true">
        <defs>
          <linearGradient id="g-ai-curve" x1="44" y1="268" x2="554" y2="54" gradientUnits="userSpaceOnUse">
            <stop offset="0%" stop-color="${C.cer}"/>
            <stop offset="100%" stop-color="${C.accent}"/>
          </linearGradient>
          <linearGradient id="g-um-curve" x1="44" y1="268" x2="554" y2="218" gradientUnits="userSpaceOnUse">
            <stop offset="0%" stop-color="${C.piersica}"/>
            <stop offset="100%" stop-color="${C.human}"/>
          </linearGradient>
          <linearGradient id="g-gap" x1="340" y1="54" x2="340" y2="255" gradientUnits="userSpaceOnUse">
            <stop offset="0%" stop-color="${C.cerDeschis}" stop-opacity=".22"/>
            <stop offset="55%" stop-color="${C.lavanda}" stop-opacity=".18"/>
            <stop offset="100%" stop-color="${C.piersica}" stop-opacity=".22"/>
          </linearGradient>
        </defs>

        <!-- Linii fine de ghidaj -->
        <line x1="44" y1="286" x2="764" y2="286" stroke="rgb(20 22 31 / .12)" stroke-width="1.5"/>
        <line x1="44" y1="208" x2="764" y2="208" stroke="rgb(20 22 31 / .06)" stroke-width="1.2" stroke-dasharray="5 8"/>
        <line x1="44" y1="130" x2="764" y2="130" stroke="rgb(20 22 31 / .06)" stroke-width="1.2" stroke-dasharray="5 8"/>
        <line x1="44" y1="52"  x2="764" y2="52"  stroke="rgb(20 22 31 / .06)" stroke-width="1.2" stroke-dasharray="5 8"/>

        <!-- Zona de latență dintre cele două curbe -->
        <path d="M52 268 C 235 250, 395 164, 554 54 L 554 218 C 395 232, 235 256, 52 268 Z" fill="url(#g-gap)"/>

        <!-- Curba AI (accelerează rapid) -->
        <path d="M52 268 C 235 250, 395 164, 554 54" stroke="url(#g-ai-curve)" stroke-width="5" stroke-linecap="round"/>

        <!-- Curba umană (crește lin, gradual) -->
        <path d="M52 268 C 235 256, 395 232, 554 218" stroke="url(#g-um-curve)" stroke-width="5" stroke-linecap="round"/>

        <!-- Punct origine + capete -->
        <circle cx="52" cy="268" r="7" fill="#FFFFFF" stroke="${C.muted}" stroke-width="3"/>
        <circle cx="554" cy="54" r="9" fill="${C.accent}" stroke="#FFFFFF" stroke-width="3"/>
        <circle cx="554" cy="218" r="9" fill="${C.human}" stroke="#FFFFFF" stroke-width="3"/>

        <!-- Săgeata latenței între cele două puncte -->
        <line x1="554" y1="74" x2="554" y2="198" stroke="${C.alerta}" stroke-width="2" stroke-dasharray="5 5"/>
        <path d="M548 82 L554 72 L560 82" stroke="${C.alerta}" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/>
        <path d="M548 190 L554 200 L560 190" stroke="${C.alerta}" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/>

        <!-- Etichete clare, încadrate sigur în viewBox -->
        <text x="578" y="61" fill="${C.accent}" font-family="Sora,sans-serif" font-weight="400" font-size="22" letter-spacing="-0.02em">Abilități de AI</text>
        <text x="578" y="143" fill="${C.alerta}" font-family="Inter Tight,sans-serif" font-weight="600" font-size="19" letter-spacing="0.14em">LATENȚA</text>
        <text x="578" y="225" fill="${C.human}" font-family="Sora,sans-serif" font-weight="400" font-size="22" letter-spacing="-0.02em">Abilități umane</text>

        <text x="52" y="314" fill="${C.muted}" font-family="Inter Tight,sans-serif" font-weight="500" font-size="18">timp →</text>
      </svg>
    </div>
  </div>

  <div class="miez cald">
    <p class="corp-inter">${s.p2}</p>
  </div>
  ${footerHtml(5)}
</div>`;
};

// ─── SLIDE 6 · 05 Forma echipelor (celulă mică 2–3 generaliști + agenți AI) ──
const slide6 = () => {
  const s = CONTINUT.s6;
  return `<style>${CSS_BAZA(5)}
.celula-panou{
  background:${C.panou};
  border:1px solid rgb(20 22 31 / .07);
  border-radius:30px;
  padding:26px 34px;
  display:grid;grid-template-columns:1.15fr auto .85fr;align-items:center;gap:20px;
}
.celula-svg{display:block;width:100%;height:286px}
.celula-arrow{display:flex;align-items:center;justify-content:center}
.impact-col{display:flex;flex-direction:column;gap:14px}
.impact-item{
  display:flex;align-items:center;gap:14px;
  padding:16px 22px;border-radius:18px;
  background:#FFFFFF;border:1px solid rgb(20 22 31 / .08);
  font:500 26px/1.1 "Inter Tight",sans-serif;color:${C.text};
}
.impact-dot{width:10px;height:10px;border-radius:50%;flex:none}
.impact-dot.d1{background:${C.accent}}
.impact-dot.d2{background:${C.cer}}
.impact-dot.d3{background:${C.portocaliu}}
.corp{gap:28px;padding:24px 0 22px}
.miez p.corp-inter{font-size:30px;line-height:1.38}
</style>
<div class="card">
  ${antetHtml(s)}
  <div class="corp">
    <p class="lead">${aiIT(s.p1)}</p>

    <div class="celula-panou">
      <svg class="celula-svg" viewBox="0 0 430 286" fill="none" aria-hidden="true">
        <defs>
          <radialGradient id="g-celula" cx="50%" cy="50%" r="50%">
            <stop offset="0%" stop-color="${C.piersica}" stop-opacity=".28"/>
            <stop offset="65%" stop-color="${C.lavanda}" stop-opacity=".14"/>
            <stop offset="100%" stop-color="${C.cerDeschis}" stop-opacity="0"/>
          </radialGradient>
        </defs>

        <!-- Halo celulă + orbită agenți (centrat mai sus, aer curat deasupra legendei) -->
        <circle cx="206" cy="126" r="112" fill="url(#g-celula)"/>
        <circle cx="206" cy="126" r="98" stroke="rgb(43 68 184 / .16)" stroke-width="1.5" stroke-dasharray="5 7"/>
        <circle cx="206" cy="126" r="58" fill="#FFFFFF" fill-opacity=".88" stroke="rgb(201 106 30 / .28)" stroke-width="2"/>

        <!-- Legături fine de la celulă la agenți AI -->
        <line x1="206" y1="68"  x2="206" y2="28" stroke="rgb(43 68 184 / .28)" stroke-width="1.6"/>
        <line x1="256" y1="97"  x2="294" y2="75" stroke="rgb(43 68 184 / .28)" stroke-width="1.6"/>
        <line x1="256" y1="155" x2="294" y2="177" stroke="rgb(43 68 184 / .28)" stroke-width="1.6"/>
        <line x1="156" y1="97"  x2="118" y2="75" stroke="rgb(43 68 184 / .28)" stroke-width="1.6"/>
        <line x1="156" y1="155" x2="118" y2="177" stroke="rgb(43 68 184 / .28)" stroke-width="1.6"/>

        <!-- 3 generaliști în miezul celulei -->
        <circle cx="206" cy="102" r="15" fill="${C.portocaliu}" stroke="#FFFFFF" stroke-width="3"/>
        <circle cx="182" cy="143" r="15" fill="${C.human}" stroke="#FFFFFF" stroke-width="3"/>
        <circle cx="230" cy="143" r="15" fill="${C.piersica}" stroke="${C.human}" stroke-width="2.5"/>

        <!-- Sateliți agenți AI (pătrate rotunjite albastre, clar distincte de nodurile umane) -->
        <rect x="194" y="14"  width="24" height="24" rx="7" fill="${C.aiBg}" stroke="${C.accent}" stroke-width="2.2"/>
        <rect x="284" y="63"  width="24" height="24" rx="7" fill="${C.aiBg}" stroke="${C.accent}" stroke-width="2.2"/>
        <rect x="284" y="166" width="24" height="24" rx="7" fill="${C.aiBg}" stroke="${C.accent}" stroke-width="2.2"/>
        <rect x="104" y="63"  width="24" height="24" rx="7" fill="${C.aiBg}" stroke="${C.accent}" stroke-width="2.2"/>
        <rect x="104" y="166" width="24" height="24" rx="7" fill="${C.aiBg}" stroke="${C.accent}" stroke-width="2.2"/>

        <!-- Legendă minimă jos, cu 50px aer față de sateliți -->
        <circle cx="62" cy="268" r="6" fill="${C.portocaliu}"/>
        <text x="76" y="274" fill="${C.muted}" font-family="Inter Tight,sans-serif" font-weight="500" font-size="18">2–3 generaliști</text>
        <rect x="234" y="261" width="13" height="13" rx="4" fill="${C.aiBg}" stroke="${C.accent}" stroke-width="2"/>
        <text x="255" y="274" fill="${C.muted}" font-family="Inter Tight,sans-serif" font-weight="500" font-size="18">agenți AI</text>
      </svg>

      <div class="celula-arrow" aria-hidden="true">
        <svg width="58" height="36" viewBox="0 0 58 36" fill="none">
          <path d="M4 18h46m-11-10 13 10-13 10" stroke="${C.accent}" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"/>
        </svg>
      </div>

      <div class="impact-col" aria-hidden="true">
        <div class="impact-item"><i class="impact-dot d1"></i><span>business</span></div>
        <div class="impact-item"><i class="impact-dot d2"></i><span>client</span></div>
        <div class="impact-item"><i class="impact-dot d3"></i><span>vânzare</span></div>
      </div>
    </div>
  </div>

  <div class="miez">
    <p class="corp-inter">${s.p2}</p>
  </div>
  ${footerHtml(6)}
</div>`;
};

// ─── SLIDE 7 · 06 Rolul managerului (hands-on → big picture) ─────────────────
const slide7 = () => {
  const s = CONTINUT.s7;
  return `<style>${CSS_BAZA(6)}
.shift-wrap{
  display:grid;grid-template-columns:.82fr auto 1.18fr;align-items:stretch;gap:20px;
}
.shift-card{
  border-radius:28px;padding:34px 32px;
  display:flex;flex-direction:column;justify-content:space-between;gap:20px;
}
.shift-card.ho{
  background:${C.panou};border:1px solid rgb(20 22 31 / .08);
}
.shift-card.bp{
  background:${C.aiBg};border:1.5px solid rgb(43 68 184 / .22);
}
.shift-tag{
  font:300 34px/1.05 Sora,sans-serif;font-style:italic;letter-spacing:-.02em;
}
.ho .shift-tag{color:${C.muted}}
.bp .shift-tag{font-size:44px;color:${C.accent}}
.shift-arrow{display:flex;align-items:center;justify-content:center}
.bp-pills{
  display:flex;flex-wrap:wrap;gap:10px;
}
.bp-pills span{
  padding:9px 16px;border-radius:999px;
  background:#FFFFFF;border:1px solid rgb(43 68 184 / .16);
  font:500 20px/1 "Inter Tight",sans-serif;color:${C.text};
}
.corp{gap:28px;padding:24px 0 22px}
.miez p.corp-inter{font-size:31px;line-height:1.38}
</style>
<div class="card">
  ${antetHtml(s)}
  <div class="corp">
    <p class="lead">${s.p1}</p>

    <div class="shift-wrap" aria-hidden="true">
      <div class="shift-card ho">
        <svg width="64" height="64" viewBox="0 0 64 64" fill="none">
          <rect x="6"  y="6"  width="22" height="22" rx="6" fill="#FFFFFF" stroke="rgb(71 74 88 / .35)" stroke-width="2"/>
          <rect x="36" y="6"  width="22" height="22" rx="6" fill="#FFFFFF" stroke="rgb(71 74 88 / .20)" stroke-width="2"/>
          <rect x="6"  y="36" width="22" height="22" rx="6" fill="#FFFFFF" stroke="rgb(71 74 88 / .20)" stroke-width="2"/>
          <rect x="36" y="36" width="22" height="22" rx="6" fill="rgb(71 74 88 / .12)" stroke="${C.muted}" stroke-width="2.2"/>
        </svg>
        <p class="shift-tag">hands-on</p>
      </div>

      <div class="shift-arrow">
        <svg width="62" height="36" viewBox="0 0 62 36" fill="none">
          <defs>
            <linearGradient id="g-sh" x1="4" y1="18" x2="58" y2="18" gradientUnits="userSpaceOnUse">
              <stop offset="0%" stop-color="${C.muted}" stop-opacity=".4"/>
              <stop offset="100%" stop-color="${C.accent}"/>
            </linearGradient>
          </defs>
          <path d="M4 18h48m-11-10 13 10-13 10" stroke="url(#g-sh)" stroke-width="3.2" stroke-linecap="round" stroke-linejoin="round"/>
        </svg>
      </div>

      <div class="shift-card bp">
        <svg width="116" height="64" viewBox="0 0 116 64" fill="none">
          <circle cx="24" cy="34" r="16" fill="#FFFFFF" stroke="${C.cer}" stroke-width="2.2"/>
          <circle cx="60" cy="22" r="18" fill="#FFFFFF" stroke="${C.accent}" stroke-width="2.5"/>
          <circle cx="94" cy="38" r="15" fill="#FFFFFF" stroke="${C.portocaliu}" stroke-width="2.2"/>
          <line x1="38" y1="29" x2="44" y2="26" stroke="${C.accent}" stroke-width="2"/>
          <line x1="76" y1="28" x2="81" y2="31" stroke="${C.accent}" stroke-width="2"/>
          <path d="M38 42 Q 60 54 80 44" stroke="rgb(43 68 184 / .35)" stroke-width="1.8" stroke-dasharray="4 4"/>
        </svg>
        <div>
          <p class="shift-tag">big picture</p>
        </div>
        <div class="bp-pills">
          <span>dinamica dintre echipe</span>
          <span>decidenți</span>
          <span>alianțe</span>
          <span>influență</span>
        </div>
      </div>
    </div>
  </div>

  <div class="miez">
    <p class="corp-inter">${s.p2}</p>
  </div>
  ${footerHtml(7)}
</div>`;
};

// ─── SLIDE 8 · 07 Ritm global & reinventare (editorial aerisit + accent final) ─
const slide8 = () => {
  const s = CONTINUT.s8;
  return `<style>${CSS_BAZA(7)}
.corp{gap:36px;padding:26px 0 24px}
.meridian-wrap{
  padding:10px 0 4px;
}
.meridian-svg{display:block;width:100%;height:106px}
.lead-global{
  font:400 33px/1.44 "Inter Tight",sans-serif;color:${C.muted};
  text-wrap:pretty;
}
.editorial-card{
  position:relative;
  background:linear-gradient(135deg, ${C.panou} 0%, ${C.warmBg} 100%);
  border:1.5px solid rgb(43 68 184 / .14);
  border-radius:32px;
  padding:44px 48px 46px 54px;
}
.editorial-card::before{
  content:"";position:absolute;left:24px;top:42px;bottom:42px;width:5px;border-radius:99px;
  background:linear-gradient(180deg,${C.accent} 0%,${C.cer} 52%,${C.portocaliu} 100%);
}
.editorial-card p{
  font:300 40px/1.30 Sora,sans-serif;
  letter-spacing:-.022em;color:${C.text};
  text-wrap:pretty;
}
.editorial-card .accent-real{
  color:${C.accent};
  font-weight:400;
  background:linear-gradient(180deg, transparent 66%, rgb(79 163 240 / .24) 66%, rgb(247 183 154 / .36) 100%);
  padding:0 4px;border-radius:4px;
}
.editorial-card .contrast-fant{
  color:${C.muted};
}
</style>
<div class="card">
  ${antetHtml(s)}
  <div class="corp">
    <div class="meridian-wrap" aria-hidden="true">
      <svg class="meridian-svg" viewBox="0 0 864 106" fill="none">
        <defs>
          <linearGradient id="g-merid" x1="40" y1="48" x2="824" y2="48" gradientUnits="userSpaceOnUse">
            <stop offset="0%" stop-color="${C.cer}"/>
            <stop offset="48%" stop-color="${C.lavanda}"/>
            <stop offset="100%" stop-color="${C.portocaliu}"/>
          </linearGradient>
        </defs>
        <path d="M52 54 Q 432 8 812 54" stroke="url(#g-merid)" stroke-width="3.5" stroke-linecap="round"/>
        <path d="M52 54 Q 432 82 812 54" stroke="rgb(20 22 31 / .10)" stroke-width="1.5" stroke-dasharray="6 8"/>
        <circle cx="52" cy="54" r="8" fill="${C.cer}" stroke="#FFFFFF" stroke-width="3"/>
        <circle cx="432" cy="31" r="7" fill="${C.accent}" stroke="#FFFFFF" stroke-width="3"/>
        <circle cx="812" cy="54" r="8" fill="${C.portocaliu}" stroke="#FFFFFF" stroke-width="3"/>
        <text x="52" y="98" fill="${C.muted}" font-family="Inter Tight,sans-serif" font-weight="600" font-size="19" letter-spacing="0.14em">ASIA</text>
        <text x="812" y="98" text-anchor="end" fill="${C.human}" font-family="Inter Tight,sans-serif" font-weight="600" font-size="19" letter-spacing="0.14em">SILICON VALLEY</text>
      </svg>
    </div>

    <p class="lead-global">${s.p1}</p>

    <div class="editorial-card">
      <p>${s.p2a}<span class="accent-real">${s.p2b}</span><span class="contrast-fant">${s.p2c}</span></p>
    </div>
  </div>
  ${footerHtml(8)}
</div>`;
};

// ─── SLIDE 9 · 08 Învățare & coaching (learning by doing + 1–2 ore recurente) ─
const slide9 = () => {
  const s = CONTINUT.s9;
  return `<style>${CSS_BAZA(8)}
.corp{gap:26px;padding:24px 0 22px}
.banda-lbd{
  background:${C.aiBg};
  border:1.5px solid rgb(43 68 184 / .18);
  border-radius:28px;
  padding:34px 38px;
  display:flex;flex-direction:column;gap:16px;
}
.banda-ey{
  display:inline-flex;align-items:center;gap:10px;
  font:600 18px/1 "Inter Tight",sans-serif;letter-spacing:.16em;text-transform:uppercase;
}
.banda-lbd .banda-ey{color:${C.accent}}
.banda-lbd p{font:400 31px/1.38 "Inter Tight",sans-serif;color:${C.text};text-wrap:pretty}
.banda-lbd em.term{font-style:italic;color:${C.accent};font-weight:500}

.banda-coach{
  background:${C.warmBg};
  border:1.5px solid rgb(201 106 30 / .24);
  border-radius:30px;
  padding:38px 38px 36px;
  display:grid;grid-template-columns:220px 1fr;gap:32px;align-items:center;
}
.coach-ritm{
  display:flex;flex-direction:column;gap:14px;
  padding-right:28px;border-right:1.5px solid rgb(201 106 30 / .22);
}
.coach-num{
  font:200 94px/.92 Sora,sans-serif;letter-spacing:-.045em;color:${C.human};
  font-variant-numeric:tabular-nums;
}
.coach-unit{
  font:600 19px/1.2 "Inter Tight",sans-serif;letter-spacing:.14em;
  text-transform:uppercase;color:${C.human};
}
.puls-svg{display:block;width:100%;height:26px;margin-top:4px}
.coach-txt p{
  font:400 31px/1.40 "Inter Tight",sans-serif;color:${C.text};text-wrap:pretty;
}
.coach-txt .ore-warm{font-weight:600;color:${C.human}}
.coach-txt .ecou-uman{
  font:400 32px/1.36 Sora,sans-serif;color:${C.human};
}
</style>
<div class="card">
  ${antetHtml(s)}
  <div class="corp">
    <div class="banda-lbd">
      <span class="banda-ey">ÎNVĂȚARE ÎN PRACTICĂ</span>
      <p>${s.p1}</p>
    </div>

    <div class="banda-coach">
      <div class="coach-ritm" aria-hidden="true">
        <span class="coach-num">1–2</span>
        <span class="coach-unit">ore · recurente</span>
        <svg class="puls-svg" viewBox="0 0 180 26" fill="none">
          <line x1="6" y1="13" x2="174" y2="13" stroke="rgb(201 106 30 / .28)" stroke-width="2"/>
          <circle cx="24"  cy="13" r="6" fill="${C.portocaliu}"/>
          <circle cx="68"  cy="13" r="6" fill="${C.portocaliu}"/>
          <circle cx="112" cy="13" r="6" fill="${C.portocaliu}"/>
          <circle cx="156" cy="13" r="6" fill="${C.human}"/>
        </svg>
      </div>
      <div class="coach-txt">
        <p>${s.p2}</p>
      </div>
    </div>
  </div>
  ${footerHtml(9)}
</div>`;
};

// ─── SLIDE 10 · Închidere ────────────────────────────────────────────────────
const slide10 = () => {
  const s = CONTINUT.s10;
  return `<style>${CSS_BAZA(9)}
.card{padding:72px 72px 44px}
.sus-end{display:flex;justify-content:space-between;align-items:center}
.badge-end{
  display:inline-flex;align-items:center;
  padding:12px 22px;border-radius:999px;
  background:${C.warmBg};border:1px solid rgb(201 106 30 / .22);
  font:600 19px/1 "Inter Tight",sans-serif;letter-spacing:.18em;text-transform:uppercase;color:${C.human};
}
.inchidere-corp{
  flex:1;display:flex;flex-direction:column;justify-content:center;gap:48px;
  padding:16px 0 22px;
}
.concluzie{
  font:300 41px/1.30 Sora,sans-serif;
  letter-spacing:-.022em;color:${C.text};
  text-wrap:pretty;
}
.concluzie strong{font-weight:400;color:${C.accent}}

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
  font:300 43px/1.24 Sora,sans-serif;letter-spacing:-.02em;color:${C.text};
  text-wrap:balance;
}
</style>
<div class="card">
  <header class="sus-end">
    <span class="badge-end">${s.eyebrow}</span>
    <svg width="54" height="54" viewBox="0 0 54 54" aria-hidden="true">
      <defs>
        <linearGradient id="lg-end" x1="6" y1="6" x2="48" y2="48" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stop-color="${C.cerDeschis}" stop-opacity=".9"/>
          <stop offset="55%" stop-color="${C.lavanda}" stop-opacity=".8"/>
          <stop offset="100%" stop-color="${C.piersica}" stop-opacity=".9"/>
        </linearGradient>
      </defs>
      <ellipse cx="27" cy="27" rx="16" ry="21" fill="url(#lg-end)" stroke="#FFFFFF" stroke-width="2"/>
      <circle cx="40" cy="40" r="5" fill="${C.portocaliu}" stroke="${C.punctInel}" stroke-width="1.5"/>
    </svg>
  </header>

  <div class="inchidere-corp">
    <p class="concluzie">${s.concluzie.replace('„Echipe performante”', '<strong>„Echipe performante”</strong>')}</p>
    <div class="intrebare-card">
      <p>${s.intrebare}</p>
    </div>
  </div>

  ${footerHtml(10, true)}
</div>`;
};

const SLIDES = [
  ['slide-01-coperta', '01 · Copertă', slide1],
  ['slide-02-munca-emergenta', '02 · Munca emergentă', slide2],
  ['slide-03-paradoxul-ai', '03 · Paradoxul AI', slide3],
  ['slide-04-valul-si-grija', '04 · Valul și grija', slide4],
  ['slide-05-decalajul', '05 · Decalajul', slide5],
  ['slide-06-forma-echipelor', '06 · Forma echipelor', slide6],
  ['slide-07-rolul-managerului', '07 · Rolul managerului', slide7],
  ['slide-08-ritm-global', '08 · Ritm global & reinventare', slide8],
  ['slide-09-invatare-coaching', '09 · Învățare & coaching', slide9],
  ['slide-10-inchidere', '10 · Închidere', slide10],
];

// Verificări automate pe fiecare slide: fonturi, diacritice, overflow, margini, coliziuni blocuri și footer.
const VERIF_JS = `(() => {
  const out = [];
  if (!document.fonts.check('200 40px Sora') || !document.fonts.check('500 22px "Inter Tight"')) out.push('font lipsă');
  if (/[\\u015E\\u015F\\u0162\\u0163]/.test(document.body.textContent)) out.push('diacritică cu sedilă');
  const card = document.querySelector('.card');
  const cr = card.getBoundingClientRect();
  if (card.scrollHeight > card.clientHeight + 2) out.push('card overflow vertical: ' + card.scrollHeight + '>' + card.clientHeight);
  if (card.scrollWidth > card.clientWidth + 2) out.push('card overflow orizontal');
  const els = [...document.querySelectorAll('h1,p,span,footer,.panou,.zona,.intrebare-card,.ecou-card,.editorial-card,.viteza-panou,.paradox-bloc,.grafic-panou,.celula-panou,.banda-lbd,.banda-coach')].filter(e => {
    const cs = getComputedStyle(e);
    return cs.display !== 'none' && e.getBoundingClientRect().width > 0;
  });
  for (const el of els) {
    if (el.classList.contains('ai-i') || el.classList.contains('seg') || el.classList.contains('punct') || el.classList.contains('coexista-line')) continue;
    const r = el.getBoundingClientRect();
    if (r.left < cr.left + 26 || r.right > cr.right - 26 || r.top < cr.top + 24 || r.bottom > cr.bottom - 20) {
      out.push('aproape de marginea cardului: ' + el.textContent.trim().slice(0, 32));
    }
    if (el.tagName === 'P' || el.tagName === 'H1') {
      if (el.scrollWidth > el.clientWidth + 2) out.push('text tăiat orizontal: ' + el.textContent.trim().slice(0, 32));
    }
  }
  // Verificare suprapunere între copiii direcți ai cardului
  const kids = [...card.children].map(c => [c.className || c.tagName, c.getBoundingClientRect()]);
  for (let i = 0; i < kids.length; i++) {
    for (let j = i + 1; j < kids.length; j++) {
      const [na, a] = kids[i], [nb, b] = kids[j];
      if (a.bottom > b.top + 1 && b.bottom > a.top + 1 && a.right > b.left + 1 && b.right > a.left + 1) {
        out.push('suprapunere blocuri: ' + na + ' / ' + nb);
      }
    }
  }
  // Verificare aer în footer între marca și progres
  const marca = document.querySelector('.marca')?.getBoundingClientRect();
  const prog = document.querySelector('.progres')?.getBoundingClientRect();
  if (marca && prog && prog.left - marca.right < 18) {
    out.push('footer strâns: gap=' + Math.round(prog.left - marca.right) + 'px');
  }
  return out;
})()`;

const tmp = mkdtempSync(join(tmpdir(), 'carusel-comunitate-'));
const br = await launch({ port: 9371 });

try {
  // 1. Randarea celor 10 PNG-uri 1080×1350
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

  // 2. PDF multi-pagină (10 pagini exact 1080×1350 = 4:5)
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
  const outPdf = join(HERE, 'carusel-comunitate-echipe-performante-2026-12.pdf');
  writeFileSync(outPdf, Buffer.from(data, 'base64'));
  console.log('PDF'.padEnd(32), pagini.length + ' pagini', (statSync(outPdf).size / 1048576).toFixed(2) + ' MB');

  // 3. Planșa de ansamblu 5×2 (previzualizare-grid.png)
  const GW = 2320, GH = 1360;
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
    body{padding:44px 60px 42px;display:flex;flex-direction:column;justify-content:space-between}
    .cap{display:flex;justify-content:space-between;align-items:baseline;padding-bottom:22px;border-bottom:1.5px solid rgb(20 22 31 / .10)}
    .cap h1{font:300 34px/1 Sora,sans-serif;letter-spacing:-.025em;color:${C.text}}
    .cap p{font:500 21px/1 "Inter Tight",sans-serif;color:${C.muted}}
    .rand{display:grid;grid-template-columns:repeat(5, 412px);justify-content:space-between}
    .tile{width:412px;display:flex;flex-direction:column;align-items:center;gap:12px}
    .tile img{display:block;width:412px;height:515px;border-radius:14px;box-shadow:0 18px 40px -20px rgb(20 22 31 / .28),0 0 0 1px rgb(20 22 31 / .08)}
    .tile figcaption{font:500 19px/1 "Inter Tight",sans-serif;color:${C.muted};letter-spacing:.015em}
  </style></head><body>
    <header class="cap">
      <h1>Carousel LinkedIn · Comunitatea „Echipe performante” — 8 idei în era AI</h1>
      <p>BEMORE Learning Studio · 10 slide-uri · 1080×1350 (4:5)</p>
    </header>
    <section class="rand">${SLIDES.slice(0, 5).map(item).join('')}</section>
    <section class="rand">${SLIDES.slice(5).map(item).join('')}</section>
  </body></html>`);
  const pGrid = await br.open(pathToFileURL(fGrid).href);
  await br.send('Emulation.setDeviceMetricsOverride', { width: GW, height: GH, deviceScaleFactor: 1, mobile: false }, pGrid.sessionId);
  await br.evaluate(pGrid, 'Promise.all([document.fonts.ready,...[...document.images].map(i=>i.decode())]).then(()=>new Promise(r=>setTimeout(r,300)))');
  const outGrid = join(HERE, 'previzualizare-grid.png');
  await br.screenshot(pGrid, outGrid);
  console.log('previzualizare-grid.png'.padEnd(32), 'OK', Math.round(statSync(outGrid).size / 1024) + ' KB');

  // 4. Verificare obligatorie cu --force-dark-mode (D-107): Chrome separat, fără fișiere reziduale în repo
  for (const testSlide of ['slide-01-coperta', 'slide-05-decalajul']) {
    const fDark = join(tmp, `${testSlide}.html`);
    const darkPng = join(tmp, `dark-${testSlide}.png`);
    await new Promise((res, rej) => {
      const ch = spawn('/Applications/Google Chrome.app/Contents/MacOS/Google Chrome', [
        '--headless=new', '--force-dark-mode', '--no-first-run', '--no-default-browser-check',
        `--user-data-dir=${join(tmp, 'prof-dark-' + testSlide)}`,
        `--window-size=${W},${H}`,
        `--screenshot=${darkPng}`,
        pathToFileURL(fDark).href,
      ], { stdio: 'ignore' });
      ch.on('exit', c => (c === 0 ? res() : rej(new Error('Chrome --force-dark-mode exit ' + c))));
    });
    const b64Light = 'data:image/png;base64,' + readFileSync(join(HERE, `${testSlide}.png`)).toString('base64');
    const b64Dark = 'data:image/png;base64,' + readFileSync(darkPng).toString('base64');
    const pCmp = await br.open('about:blank');
    const darkCheck = await br.evaluate(pCmp, `(async()=>{
      const load = src => new Promise((r,j)=>{const i=new Image();i.onload=()=>r(i);i.onerror=j;i.src=src;});
      const [a, b] = await Promise.all([load(${JSON.stringify(b64Light)}), load(${JSON.stringify(b64Dark)})]);
      const lum = img => {
        const c = document.createElement('canvas'); c.width = img.width; c.height = img.height;
        const g = c.getContext('2d'); g.drawImage(img, 0, 0);
        const px = (x, y) => g.getImageData(x, y, 1, 1).data;
        const card = px(540, 220), col = px(10, 10);
        return { card: [card[0], card[1], card[2]], col: [col[0], col[1], col[2]] };
      };
      return { light: lum(a), forceDark: lum(b) };
    })()`);
    const diff = Math.abs(darkCheck.light.card[0] - darkCheck.forceDark.card[0])
      + Math.abs(darkCheck.light.card[1] - darkCheck.forceDark.card[1])
      + Math.abs(darkCheck.light.card[2] - darkCheck.forceDark.card[2]);
    console.log(`--force-dark-mode (${testSlide})`.padEnd(36), diff < 15 ? 'OK (rămâne Lumină)' : 'ATENȚIE: S-A ÎNTUNECAT!', JSON.stringify(darkCheck));
  }
} finally {
  br.close();
  rmSync(tmp, { recursive: true, force: true });
}
