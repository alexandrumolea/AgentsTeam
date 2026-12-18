// Carousel LinkedIn v2: Comunitatea „Echipe Înalt Performante” — 8 idei despre munca și echipele în era AI (9 slide-uri 1080×1350 + PDF + grid 3×3).
// Autor vizual: Ioana (2026-12-18). Texte exacte v2: Clara (`team/clara/documente/drafts/linkedin-comunitate-echipe-performante-2026-12-18.md`), fără slide de închidere/CTA (decizie Alex).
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
const TOTAL = 9;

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

// Texte exacte din draftul v2 al Clarei (doar prenume + „Perspectiva mea”, zero nume de familie sau companii).
const CONTINUT = {
  marcaAutor: 'Alexandru Molea',
  marcaStudio: 'BEMORE',
  marcaSub: 'Learning Studio',
  site: 'alexandrumolea.com',

  s1: {
    eyebrow: 'COMUNITATEA „ECHIPE ÎNALT PERFORMANTE”',
    titlu1: 'Cum se schimbă munca și echipele',
    titlu2: 'în era AI',
    subtitlu: '8 idei și perspective care m-au inspirat după conversația noastră din decembrie.',
    invitatie: '8 idei',
  },
  s2: {
    numar: '01',
    eticheta: 'MUNCA EMERGENTĂ',
    titlu: 'Nu ne mai întoarcem la vechiul normal',
    p1: '<strong class="voce">Sorina</strong> observă în proiecte mari de AI echipe care se formează organic, fără RACI și planificări lungi.',
    p2: '<strong class="voce">Rodica</strong> a numit asta <em class="term">emergent way of working</em>: nu mai mergem cu 100 km/h pe autostradă, ci cu 200 km/h și construim mașina din mers.',
  },
  s3: {
    numar: '02',
    eticheta: 'PARADOXUL AI',
    titlu: 'AI-ul nu eliberează timpul. Îl umple.',
    p1: '<strong class="eticheta-poz">Partea faină</strong> (observată de <strong class="voce">Sorina</strong> și de <strong class="voce">mine</strong>): oamenii sunt <em class="term">empowered</em>, creativi și stau bine cu incertitudinea.',
    p2: '<strong class="eticheta-cost">Costul</strong> (<strong class="voce-cald">Florentina</strong>, <strong class="voce-cald">Rodica</strong>, <strong class="voce-cald">Sorina</strong>): paralelizăm agenți și proiecte în zile de <strong class="ore">10–12 ore</strong>, până apare după un an gândul <span class="citat-ecou">„la anul vreau și o viață”</span>.',
  },
  s4: {
    numar: '03',
    eticheta: 'VALUL ȘI GRIJA',
    titlu: 'Două perspective care coexistă',
    valEyebrow: 'VALUL',
    valTitlu: 'Perspectiva mea',
    valText: 'Ca în pandemie, nu vreau să mă opresc, ci să pun bariere mai bune ca să „aterizez bine pe partea cealaltă” — soluțiile apar când începe să doară.',
    grijaEyebrow: 'GRIJA',
    grijaTitlu: 'Perspectiva Sorinei',
    grijaText: 'Ca manager, vrei să protejezi proactiv oamenii, nu să privești zile de 12 ore.',
    punte: 'Cum ținem și rezultatele, și grija? Nu suntem <em class="term-warm">AI machines</em>.',
  },
  s5: {
    numar: '04',
    eticheta: 'DECALAJUL',
    titlu: 'Tehnologia accelerează mai repede decât noi',
    p1: '<strong class="voce">Rodica</strong> a punctat diferența care doare: abilitățile de AI cresc de la o lună la alta, dar cele umane — limite, luciditate, agilitate — rămân în urmă.',
    p2: '<strong class="voce-cald">Florentina</strong> a vorbit despre „latența” dintre ritmul cerut de leadership și cât pot duce oamenii — un decalaj care îi împinge uneori în protecție.',
  },
  s6: {
    numar: '05',
    eticheta: 'FORMA ECHIPELOR',
    titlu: 'Celule mici de generaliști, cu agenți AI',
    p1: '<strong class="voce">Florentina</strong> a descris o schimbare pe care o vede și <strong class="voce">Rodica</strong>: în locul rolurilor hiper-separate apar celule mici de <strong class="hi">2–3 generaliști</strong>, sprijiniți de agenți AI.',
    p2: 'Amândouă au subliniat aceeași direcție pentru oamenii tehnici: nu mai ajunge doar execuția — se apropie tot mai mult de business, de client și chiar de vânzare.',
  },
  s7: {
    numar: '06',
    eticheta: 'ROLUL MANAGERULUI',
    titlu: 'Între <em class="t-it">hands-on</em> și <em class="t-it">big picture</em>',
    p1: '<strong class="voce">Florentina</strong> și <strong class="voce">Rodica</strong> au adus un curent tot mai des auzit: întoarcerea la managerul <em class="term-muted">hands-on</em>, care își optimizează munca cu agenți.',
    p2: '<strong class="voce">Sorina</strong> vede exact invers: delegare tot mai mare, pentru că nimeni nu mai poate cuprinde tot. Munca managerului se mută în <em class="term">big picture</em> — dinamica dintre organizații, alianțe și influență.',
  },
  s8: {
    numar: '07',
    eticheta: 'RITM GLOBAL & REINVENTARE',
    titlu: 'Să rămânem prezenți în realitate',
    p1: 'Întoarsă din Asia, <strong class="voce">Rodica</strong> a adus perspectiva globală: din Asia până în Silicon Valley ritmul e ultra-alert, dar însoțit uneori de o grijă serioasă pentru energie și longevitate.',
    p2a: 'Concluzia adusă de <strong class="voce">Rodica</strong> și <strong class="voce">Sorina</strong>: avem nevoie să ne reinventăm ca să rămânem ',
    p2b: 'prezenți în realitate',
    p2c: ', nu în fanteziile noastre despre ea.',
  },
  s9: {
    numar: '08',
    eticheta: 'ÎNVĂȚARE & COACHING',
    titlu: 'Mai puțin training clasic. Mai mult suport uman.',
    p1: '<strong class="voce">Sorina</strong> și <strong class="voce">Rodica</strong> observă oboseala față de trainingurile clasice — acum prinde <em class="term">learning by doing</em>, pe cazuistica reală.',
    p2: '<strong class="voce-cald">Rodica</strong> vede coachingul în format nou: intervenții scurte (<strong class="ore-warm">1–2 ore</strong>), recurente, și coachi interni full-time. <strong class="voce-cald">Sorina</strong> a rezumat nevoia de bază: <strong class="ecou-uman">suport uman</strong> ca să-ți calibrezi gândirea sub presiune.',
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
  // 9 Slide 08 (cald și senin — ultimul slide al deck-ului)
  `radial-gradient(54% 60% at 6% 6%, ${C.cer} 0%, transparent 70%),
   radial-gradient(50% 50% at 72% 2%, ${C.cerDeschis} 0%, transparent 70%),
   radial-gradient(52% 56% at 22% 86%, ${C.lavanda} 0%, transparent 70%),
   radial-gradient(64% 68% at 88% 58%, ${C.piersica} 0%, transparent 70%),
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
  padding:56px 66px 44px;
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

/* Voci reale din comunitate (accent discret, cald, lizibil) */
.voce{font-weight:600;color:${C.accent}}
.voce-cald{font-weight:600;color:${C.human}}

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
  margin-top:20px;
  font:300 56px/1.10 Sora,sans-serif;
  letter-spacing:-.03em;color:${C.text};
  text-wrap:balance;
}
.titlu .t-it{font-style:italic;color:${C.accent}}

/* Corp central */
.corp{
  flex:1;min-height:0;
  display:flex;flex-direction:column;justify-content:center;gap:28px;
  padding:24px 0 22px;
}

/* Paragraf principal curat */
.lead{
  font:400 30px/1.38 "Inter Tight",sans-serif;
  color:${C.text};
  text-wrap:pretty;
}
.lead em.term{font-style:italic;color:${C.accent};font-weight:500}
.lead em.term-muted{font-style:italic;color:${C.muted};font-weight:500}
.lead strong.hi{font-weight:600;color:${C.text}}

/* Panou neutru curat (fără sticlă-în-sticlă) */
.panou{
  background:${C.panou};
  border:1px solid rgb(20 22 31 / .07);
  border-radius:28px;
  padding:32px 36px;
}

/* Bloc de concluzie / al doilea bloc cu bară verticală */
.miez{
  flex:none;
  padding:22px 0 22px 28px;
  border-top:1px solid rgb(20 22 31 / .09);
  position:relative;
}
.miez::before{
  content:"";position:absolute;left:0;top:24px;bottom:24px;width:4px;border-radius:99px;
  background:linear-gradient(180deg,${C.accent} 0%,${C.cer} 100%);
}
.miez.cald::before{
  background:linear-gradient(180deg,${C.portocaliu} 0%,${C.human} 100%);
}
.miez p{
  font:300 29px/1.34 Sora,sans-serif;
  letter-spacing:-.015em;color:${C.text};
  text-wrap:pretty;
}
.miez p .voce{font-weight:500}
.miez p.corp-inter{
  font:400 29.5px/1.38 "Inter Tight",sans-serif;
  letter-spacing:-.005em;color:${C.text};
}
.miez p.corp-inter .voce{font-weight:600}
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
.sus{display:flex;justify-content:space-between;align-items:flex-start;gap:20px}
.badge-top{
  display:inline-flex;align-items:center;
  padding:13px 22px;border-radius:999px;
  background:${C.aiBg};border:1px solid rgb(43 68 184 / .16);
  font:600 18px/1 "Inter Tight",sans-serif;letter-spacing:.14em;text-transform:uppercase;color:${C.accent};
  white-space:nowrap;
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
  max-width:780px;
  font:400 37px/1.40 "Inter Tight",sans-serif;
  color:${C.muted};text-wrap:pretty;
}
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
    <svg class="lentila" width="136" height="136" viewBox="0 0 138 138" aria-hidden="true">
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
    <p class="coperta-sub">${CONTINUT.s1.subtitlu}</p>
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
.lead{font-size:32px;line-height:1.40}
.viteza-panou{
  background:${C.panou};
  border:1px solid rgb(20 22 31 / .07);
  border-radius:30px;
  padding:40px 42px 36px;
  display:flex;flex-direction:column;gap:22px;
}
.viteza-row{
  display:grid;grid-template-columns:1fr auto 1fr;align-items:center;gap:24px;
}
.v-col{display:flex;flex-direction:column;gap:8px}
.v-col.nou{align-items:flex-end;text-align:right}
.v-val{
  font:200 100px/.94 Sora,sans-serif;letter-spacing:-.045em;
  font-variant-numeric:tabular-nums;
}
.v-val.vechi{color:${C.muted}}
.v-val.nou{color:${C.accent}}
.v-unit{
  font:500 23px/1 "Inter Tight",sans-serif;letter-spacing:.08em;
  text-transform:uppercase;color:${C.muted};
}
.v-col.nou .v-unit{color:${C.accent}}
.v-arrow{display:flex;align-items:center;justify-content:center;padding-top:6px}
.pista-viteza{display:block;width:100%;height:50px}
.miez p{font-size:29px;line-height:1.34}
.miez em.term{font-style:italic;color:${C.accent};font-weight:400}
</style>
<div class="card">
  ${antetHtml(s)}
  <div class="corp">
    <p class="lead">${aiIT(s.p1)}</p>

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

      <svg class="pista-viteza" viewBox="0 0 780 50" fill="none">
        <defs>
          <linearGradient id="g-pista" x1="0" y1="25" x2="780" y2="25" gradientUnits="userSpaceOnUse">
            <stop offset="0%" stop-color="${C.muted}" stop-opacity=".28"/>
            <stop offset="48%" stop-color="${C.cer}" stop-opacity=".85"/>
            <stop offset="100%" stop-color="${C.accent}"/>
          </linearGradient>
          <linearGradient id="g-pista2" x1="360" y1="10" x2="780" y2="10" gradientUnits="userSpaceOnUse">
            <stop offset="0%" stop-color="${C.lavanda}" stop-opacity="0"/>
            <stop offset="100%" stop-color="${C.portocaliu}" stop-opacity=".85"/>
          </linearGradient>
        </defs>
        <line x1="0" y1="25" x2="360" y2="25" stroke="rgb(20 22 31 / .18)" stroke-width="2.5" stroke-dasharray="10 10"/>
        <path d="M360 25 C 490 25, 560 25, 770 25" stroke="url(#g-pista)" stroke-width="4.5" stroke-linecap="round"/>
        <path d="M440 10 C 560 10, 650 10, 756 10" stroke="url(#g-pista2)" stroke-width="2.5" stroke-linecap="round"/>
        <path d="M500 40 C 600 40, 680 40, 744 40" stroke="url(#g-pista)" stroke-width="2.5" stroke-linecap="round" opacity=".5"/>
        <circle cx="8" cy="25" r="6" fill="#FFFFFF" stroke="${C.muted}" stroke-width="2.5"/>
        <circle cx="770" cy="25" r="7" fill="${C.accent}" stroke="#FFFFFF" stroke-width="2.5"/>
      </svg>
    </div>
  </div>

  <div class="miez">
    <p>${s.p2}</p>
  </div>
  ${footerHtml(2)}
</div>`;
};

// ─── SLIDE 3 · 02 Paradoxul AI (Partea faină vs. Costul + 10–12 ore) ─────────
const slide3 = () => {
  const s = CONTINUT.s3;
  return `<style>${CSS_BAZA(2)}
.corp{gap:26px}
.poz-card{
  background:${C.aiBg};
  border:1.5px solid rgb(43 68 184 / .16);
  border-radius:26px;
  padding:28px 34px;
}
.poz-card p{
  font:400 30px/1.38 "Inter Tight",sans-serif;color:${C.text};text-wrap:pretty;
}
.eticheta-poz{font-weight:600;color:${C.accent}}
.poz-card em.term{font-style:italic;color:${C.accent};font-weight:500}

.paradox-bloc{
  display:grid;grid-template-columns:auto 1fr;gap:36px;align-items:center;
  background:${C.panou};
  border:1px solid rgb(20 22 31 / .07);
  border-radius:28px;
  padding:32px 38px;
}
.ore-stat{display:flex;flex-direction:column;gap:6px;padding-right:32px;border-right:1.5px solid rgb(20 22 31 / .09)}
.ore-num{
  font:200 96px/.92 Sora,sans-serif;letter-spacing:-.045em;color:${C.alerta};
  font-variant-numeric:tabular-nums;white-space:nowrap;
}
.ore-lbl{
  font:600 19px/1 "Inter Tight",sans-serif;letter-spacing:.16em;
  text-transform:uppercase;color:${C.human};
}
.benzi{display:flex;flex-direction:column;gap:13px}
.banda-pista{
  position:relative;height:17px;border-radius:999px;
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
  padding:30px 38px 32px 44px;
}
.ecou-card::before{
  content:"";position:absolute;left:20px;top:30px;bottom:30px;width:4.5px;border-radius:99px;
  background:${C.portocaliu};
}
.ecou-card p{
  font:400 29.5px/1.38 "Inter Tight",sans-serif;color:${C.text};text-wrap:pretty;
}
.eticheta-cost{font-weight:600;color:${C.alerta}}
.ecou-card .ore{font-weight:600;color:${C.alerta}}
.ecou-card .citat-ecou{
  display:inline;
  font:400 31px/1.35 Sora,sans-serif;
  color:${C.human};
  border-bottom:2.5px solid rgb(242 140 59 / .55);
  padding-bottom:1px;
}
</style>
<div class="card">
  ${antetHtml(s)}
  <div class="corp">
    <div class="poz-card">
      <p>${s.p1}</p>
    </div>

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

// ─── SLIDE 4 · 03 Valul și grija (Perspectiva mea vs. Perspectiva Sorinei + punte comună) ─
const slide4 = () => {
  const s = CONTINUT.s4;
  return `<style>${CSS_BAZA(3)}
.corp{padding:24px 0 22px;gap:24px}
.split{
  display:grid;grid-template-columns:1fr 1fr;gap:22px;align-items:stretch;
}
.zona{
  border-radius:28px;
  padding:34px 34px 36px;
  display:flex;flex-direction:column;gap:18px;
}
.zona.z-val{background:${C.aiBg};border:1.5px solid rgb(43 68 184 / .18)}
.zona.z-grija{background:${C.warmBg};border:1.5px solid rgb(201 106 30 / .24)}
.z-top{display:flex;align-items:center;justify-content:space-between;gap:10px}
.z-ey{font:600 18px/1 "Inter Tight",sans-serif;letter-spacing:.18em;text-transform:uppercase}
.z-val .z-ey{color:${C.accent}}
.z-grija .z-ey{color:${C.human}}
.z-titlu{font:300 34px/1.12 Sora,sans-serif;letter-spacing:-.025em}
.z-val .z-titlu{color:${C.accent}}
.z-grija .z-titlu{color:${C.human}}
.z-lin{width:46px;height:3.5px;border-radius:99px}
.z-val .z-lin{background:${C.cer}}
.z-grija .z-lin{background:${C.portocaliu}}
.z-text{
  font:400 28.5px/1.42 "Inter Tight",sans-serif;
  color:${C.text};text-wrap:pretty;
}

.punte-card{
  position:relative;
  background:${C.panou};
  border:1.5px solid rgb(20 22 31 / .08);
  border-radius:26px;
  padding:28px 38px 30px 46px;
}
.punte-card::before{
  content:"";position:absolute;left:22px;top:28px;bottom:28px;width:4.5px;border-radius:99px;
  background:linear-gradient(180deg,${C.accent} 0%,${C.portocaliu} 100%);
}
.punte-card p{
  font:300 32px/1.30 Sora,sans-serif;letter-spacing:-.018em;color:${C.text};
  text-wrap:balance;
}
.punte-card .term-warm{font-style:italic;color:${C.human};font-weight:400}
</style>
<div class="card">
  ${antetHtml(s)}
  <div class="corp">
    <div class="split">
      <div class="zona z-val">
        <div class="z-top">
          <span class="z-ey">${s.valEyebrow}</span>
          <svg width="48" height="36" viewBox="0 0 56 44" fill="none" aria-hidden="true">
            <path d="M4 30 C 14 10, 26 10, 34 22 C 40 30, 48 26, 52 14" stroke="${C.accent}" stroke-width="3" stroke-linecap="round"/>
            <path d="M8 38 C 18 22, 30 22, 38 31 C 43 36, 49 34, 52 26" stroke="${C.cer}" stroke-width="2" stroke-linecap="round" opacity=".75"/>
          </svg>
        </div>
        <p class="z-titlu">${s.valTitlu}</p>
        <i class="z-lin" aria-hidden="true"></i>
        <p class="z-text">${s.valText}</p>
      </div>

      <div class="zona z-grija">
        <div class="z-top">
          <span class="z-ey">${s.grijaEyebrow}</span>
          <svg width="48" height="36" viewBox="0 0 56 44" fill="none" aria-hidden="true">
            <circle cx="28" cy="18" r="8" stroke="${C.human}" stroke-width="2.6"/>
            <path d="M10 38 C 14 28, 22 25, 28 25 C 34 25, 42 28, 46 38" stroke="${C.portocaliu}" stroke-width="3" stroke-linecap="round"/>
          </svg>
        </div>
        <p class="z-titlu">${s.grijaTitlu}</p>
        <i class="z-lin" aria-hidden="true"></i>
        <p class="z-text">${s.grijaText}</p>
      </div>
    </div>

    <div class="punte-card">
      <p>${s.punte}</p>
    </div>
  </div>
  ${footerHtml(4)}
</div>`;
};

// ─── SLIDE 5 · 04 Decalajul (două curbe care se despart: AI lunar vs. abilități umane) ─
const slide5 = () => {
  const s = CONTINUT.s5;
  return `<style>${CSS_BAZA(4)}
.grafic-panou{
  background:${C.panou};
  border:1px solid rgb(20 22 31 / .07);
  border-radius:30px;
  padding:22px 32px 18px;
}
.grafic-svg{display:block;width:100%;height:294px}
.corp{gap:24px;padding:20px 0 18px}
.miez p.corp-inter{font-size:29.5px;line-height:1.38}
</style>
<div class="card">
  ${antetHtml(s)}
  <div class="corp">
    <p class="lead">${aiIT(s.p1)}</p>

    <div class="grafic-panou">
      <svg class="grafic-svg" viewBox="0 0 800 326" fill="none" aria-hidden="true">
        <defs>
          <linearGradient id="g-ai-curve" x1="44" y1="264" x2="554" y2="52" gradientUnits="userSpaceOnUse">
            <stop offset="0%" stop-color="${C.cer}"/>
            <stop offset="100%" stop-color="${C.accent}"/>
          </linearGradient>
          <linearGradient id="g-um-curve" x1="44" y1="264" x2="554" y2="216" gradientUnits="userSpaceOnUse">
            <stop offset="0%" stop-color="${C.piersica}"/>
            <stop offset="100%" stop-color="${C.human}"/>
          </linearGradient>
          <linearGradient id="g-gap" x1="340" y1="52" x2="340" y2="252" gradientUnits="userSpaceOnUse">
            <stop offset="0%" stop-color="${C.cerDeschis}" stop-opacity=".22"/>
            <stop offset="55%" stop-color="${C.lavanda}" stop-opacity=".18"/>
            <stop offset="100%" stop-color="${C.piersica}" stop-opacity=".22"/>
          </linearGradient>
        </defs>

        <!-- Linii fine de ghidaj -->
        <line x1="44" y1="282" x2="764" y2="282" stroke="rgb(20 22 31 / .12)" stroke-width="1.5"/>
        <line x1="44" y1="204" x2="764" y2="204" stroke="rgb(20 22 31 / .06)" stroke-width="1.2" stroke-dasharray="5 8"/>
        <line x1="44" y1="126" x2="764" y2="126" stroke="rgb(20 22 31 / .06)" stroke-width="1.2" stroke-dasharray="5 8"/>
        <line x1="44" y1="48"  x2="764" y2="48"  stroke="rgb(20 22 31 / .06)" stroke-width="1.2" stroke-dasharray="5 8"/>

        <!-- Zona de latență dintre cele două curbe -->
        <path d="M52 264 C 235 246, 395 160, 554 52 L 554 216 C 395 230, 235 252, 52 264 Z" fill="url(#g-gap)"/>

        <!-- Curba AI (accelerează rapid) -->
        <path d="M52 264 C 235 246, 395 160, 554 52" stroke="url(#g-ai-curve)" stroke-width="5" stroke-linecap="round"/>

        <!-- Curba umană (crește lin, gradual) -->
        <path d="M52 264 C 235 252, 395 230, 554 216" stroke="url(#g-um-curve)" stroke-width="5" stroke-linecap="round"/>

        <!-- Punct origine + capete -->
        <circle cx="52" cy="264" r="7" fill="#FFFFFF" stroke="${C.muted}" stroke-width="3"/>
        <circle cx="554" cy="52" r="9" fill="${C.accent}" stroke="#FFFFFF" stroke-width="3"/>
        <circle cx="554" cy="216" r="9" fill="${C.human}" stroke="#FFFFFF" stroke-width="3"/>

        <!-- Săgeata latenței între cele două puncte -->
        <line x1="554" y1="72" x2="554" y2="196" stroke="${C.alerta}" stroke-width="2" stroke-dasharray="5 5"/>
        <path d="M548 80 L554 70 L560 80" stroke="${C.alerta}" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/>
        <path d="M548 188 L554 198 L560 188" stroke="${C.alerta}" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/>

        <!-- Etichete clare, încadrate sigur în viewBox -->
        <text x="578" y="59" fill="${C.accent}" font-family="Sora,sans-serif" font-weight="400" font-size="22" letter-spacing="-0.02em">Abilități de AI</text>
        <text x="578" y="141" fill="${C.alerta}" font-family="Inter Tight,sans-serif" font-weight="600" font-size="19" letter-spacing="0.14em">LATENȚA</text>
        <text x="578" y="223" fill="${C.human}" font-family="Sora,sans-serif" font-weight="400" font-size="22" letter-spacing="-0.02em">Abilități umane</text>

        <text x="52" y="310" fill="${C.muted}" font-family="Inter Tight,sans-serif" font-weight="500" font-size="18">timp →</text>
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
  padding:22px 32px;
  display:grid;grid-template-columns:1.15fr auto .85fr;align-items:center;gap:20px;
}
.celula-svg{display:block;width:100%;height:262px}
.celula-arrow{display:flex;align-items:center;justify-content:center}
.impact-col{display:flex;flex-direction:column;gap:12px}
.impact-item{
  display:flex;align-items:center;gap:14px;
  padding:15px 20px;border-radius:18px;
  background:#FFFFFF;border:1px solid rgb(20 22 31 / .08);
  font:500 25px/1.1 "Inter Tight",sans-serif;color:${C.text};
}
.impact-dot{width:10px;height:10px;border-radius:50%;flex:none}
.impact-dot.d1{background:${C.accent}}
.impact-dot.d2{background:${C.cer}}
.impact-dot.d3{background:${C.portocaliu}}
.corp{gap:24px;padding:20px 0 18px}
.miez p.corp-inter{font-size:29.5px;line-height:1.38}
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

        <!-- Halo celulă + orbită agenți -->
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

        <!-- Sateliți agenți AI -->
        <rect x="194" y="14"  width="24" height="24" rx="7" fill="${C.aiBg}" stroke="${C.accent}" stroke-width="2.2"/>
        <rect x="284" y="63"  width="24" height="24" rx="7" fill="${C.aiBg}" stroke="${C.accent}" stroke-width="2.2"/>
        <rect x="284" y="166" width="24" height="24" rx="7" fill="${C.aiBg}" stroke="${C.accent}" stroke-width="2.2"/>
        <rect x="104" y="63"  width="24" height="24" rx="7" fill="${C.aiBg}" stroke="${C.accent}" stroke-width="2.2"/>
        <rect x="104" y="166" width="24" height="24" rx="7" fill="${C.aiBg}" stroke="${C.accent}" stroke-width="2.2"/>

        <!-- Legendă minimă jos -->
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
  display:grid;grid-template-columns:.84fr auto 1.16fr;align-items:stretch;gap:18px;
}
.shift-card{
  border-radius:26px;padding:28px 30px;
  display:flex;flex-direction:column;justify-content:space-between;gap:16px;
}
.shift-card.ho{
  background:${C.panou};border:1px solid rgb(20 22 31 / .08);
}
.shift-card.bp{
  background:${C.aiBg};border:1.5px solid rgb(43 68 184 / .22);
}
.shift-top{display:flex;align-items:flex-start;justify-content:space-between;gap:12px}
.shift-who{
  font:600 16px/1.25 "Inter Tight",sans-serif;letter-spacing:.14em;text-transform:uppercase;
  text-align:right;
}
.ho .shift-who{color:${C.muted}}
.bp .shift-who{color:${C.accent}}
.shift-tag{
  font:300 34px/1.05 Sora,sans-serif;font-style:italic;letter-spacing:-.02em;
}
.ho .shift-tag{color:${C.muted}}
.bp .shift-tag{font-size:42px;color:${C.accent}}
.shift-arrow{display:flex;align-items:center;justify-content:center}
.bp-pills{
  display:flex;flex-wrap:wrap;gap:9px;
}
.bp-pills span{
  padding:8px 15px;border-radius:999px;
  background:#FFFFFF;border:1px solid rgb(43 68 184 / .16);
  font:500 19px/1 "Inter Tight",sans-serif;color:${C.text};
}
.corp{gap:24px;padding:20px 0 18px}
.miez p.corp-inter{font-size:29px;line-height:1.36}
</style>
<div class="card">
  ${antetHtml(s)}
  <div class="corp">
    <p class="lead">${s.p1}</p>

    <div class="shift-wrap" aria-hidden="true">
      <div class="shift-card ho">
        <div class="shift-top">
          <svg width="56" height="56" viewBox="0 0 64 64" fill="none">
            <rect x="6"  y="6"  width="22" height="22" rx="6" fill="#FFFFFF" stroke="rgb(71 74 88 / .35)" stroke-width="2"/>
            <rect x="36" y="6"  width="22" height="22" rx="6" fill="#FFFFFF" stroke="rgb(71 74 88 / .20)" stroke-width="2"/>
            <rect x="6"  y="36" width="22" height="22" rx="6" fill="#FFFFFF" stroke="rgb(71 74 88 / .20)" stroke-width="2"/>
            <rect x="36" y="36" width="22" height="22" rx="6" fill="rgb(71 74 88 / .12)" stroke="${C.muted}" stroke-width="2.2"/>
          </svg>
          <span class="shift-who">Florentina<br>Rodica</span>
        </div>
        <p class="shift-tag">hands-on</p>
      </div>

      <div class="shift-arrow">
        <svg width="56" height="34" viewBox="0 0 62 36" fill="none">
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
        <div class="shift-top">
          <svg width="106" height="58" viewBox="0 0 116 64" fill="none">
            <circle cx="24" cy="34" r="16" fill="#FFFFFF" stroke="${C.cer}" stroke-width="2.2"/>
            <circle cx="60" cy="22" r="18" fill="#FFFFFF" stroke="${C.accent}" stroke-width="2.5"/>
            <circle cx="94" cy="38" r="15" fill="#FFFFFF" stroke="${C.portocaliu}" stroke-width="2.2"/>
            <line x1="38" y1="29" x2="44" y2="26" stroke="${C.accent}" stroke-width="2"/>
            <line x1="76" y1="28" x2="81" y2="31" stroke="${C.accent}" stroke-width="2"/>
            <path d="M38 42 Q 60 54 80 44" stroke="rgb(43 68 184 / .35)" stroke-width="1.8" stroke-dasharray="4 4"/>
          </svg>
          <span class="shift-who">Sorina</span>
        </div>
        <p class="shift-tag">big picture</p>
        <div class="bp-pills">
          <span>dinamica dintre organizații</span>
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
.corp{gap:32px;padding:22px 0 22px}
.meridian-wrap{padding:6px 0 2px}
.meridian-svg{display:block;width:100%;height:104px}
.lead-global{
  font:400 31px/1.42 "Inter Tight",sans-serif;color:${C.muted};
  text-wrap:pretty;
}
.editorial-card{
  position:relative;
  background:linear-gradient(135deg, ${C.panou} 0%, ${C.warmBg} 100%);
  border:1.5px solid rgb(43 68 184 / .14);
  border-radius:32px;
  padding:38px 44px 40px 50px;
}
.editorial-card::before{
  content:"";position:absolute;left:24px;top:38px;bottom:38px;width:5px;border-radius:99px;
  background:linear-gradient(180deg,${C.accent} 0%,${C.cer} 52%,${C.portocaliu} 100%);
}
.editorial-card p{
  font:300 37px/1.32 Sora,sans-serif;
  letter-spacing:-.022em;color:${C.text};
  text-wrap:pretty;
}
.editorial-card .voce{font-weight:500;color:${C.accent}}
.editorial-card .accent-real{
  color:${C.accent};
  font-weight:400;
  background:linear-gradient(180deg, transparent 66%, rgb(79 163 240 / .24) 66%, rgb(247 183 154 / .36) 100%);
  padding:0 4px;border-radius:4px;
}
.editorial-card .contrast-fant{color:${C.muted}}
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

// ─── SLIDE 9 · 08 Învățare & coaching (learning by doing + 1–2 ore + suport uman) ─
const slide9 = () => {
  const s = CONTINUT.s9;
  return `<style>${CSS_BAZA(8)}
.corp{gap:24px;padding:22px 0 20px}
.banda-lbd{
  background:${C.aiBg};
  border:1.5px solid rgb(43 68 184 / .18);
  border-radius:28px;
  padding:32px 36px;
  display:flex;flex-direction:column;gap:14px;
}
.banda-ey{
  display:inline-flex;align-items:center;gap:10px;
  font:600 18px/1 "Inter Tight",sans-serif;letter-spacing:.16em;text-transform:uppercase;
}
.banda-lbd .banda-ey{color:${C.accent}}
.banda-lbd p{font:400 30px/1.38 "Inter Tight",sans-serif;color:${C.text};text-wrap:pretty}
.banda-lbd em.term{font-style:italic;color:${C.accent};font-weight:500}

.banda-coach{
  background:${C.warmBg};
  border:1.5px solid rgb(201 106 30 / .24);
  border-radius:30px;
  padding:34px 36px 34px;
  display:grid;grid-template-columns:204px 1fr;gap:28px;align-items:center;
}
.coach-ritm{
  display:flex;flex-direction:column;gap:14px;
  padding-right:24px;border-right:1.5px solid rgb(201 106 30 / .22);
}
.coach-num{
  font:200 90px/.92 Sora,sans-serif;letter-spacing:-.045em;color:${C.human};
  font-variant-numeric:tabular-nums;
}
.coach-unit{
  font:600 18px/1.25 "Inter Tight",sans-serif;letter-spacing:.14em;
  text-transform:uppercase;color:${C.human};
}
.puls-svg{display:block;width:100%;height:26px;margin-top:4px}
.coach-txt p{
  font:400 28.5px/1.38 "Inter Tight",sans-serif;color:${C.text};text-wrap:pretty;
}
.coach-txt .ore-warm{font-weight:600;color:${C.human}}
.coach-txt .ecou-uman{
  font:500 29px/1.36 Sora,sans-serif;color:${C.human};
  border-bottom:2px solid rgb(242 140 59 / .48);
  padding-bottom:1px;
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
  const els = [...document.querySelectorAll('h1,p,span,footer,.panou,.zona,.intrebare-card,.ecou-card,.poz-card,.punte-card,.editorial-card,.viteza-panou,.paradox-bloc,.grafic-panou,.celula-panou,.banda-lbd,.banda-coach')].filter(e => {
    const cs = getComputedStyle(e);
    return cs.display !== 'none' && e.getBoundingClientRect().width > 0;
  });
  for (const el of els) {
    if (el.classList.contains('ai-i') || el.classList.contains('seg') || el.classList.contains('punct')) continue;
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
  // 1. Randarea celor 9 PNG-uri 1080×1350 (curățăm eventualul slide-10 orfan din v1)
  const vechi10 = join(HERE, 'slide-10-inchidere.png');
  if (existsSync(vechi10)) rmSync(vechi10, { force: true });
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

  // 2. PDF multi-pagină (9 pagini exact 1080×1350 = 4:5)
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

  // 3. Planșa de ansamblu 3×3 (previzualizare-grid.png)
  const GW = 1560, GH = 2040;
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
    body{padding:44px 56px 42px;display:flex;flex-direction:column;justify-content:space-between}
    .cap{display:flex;justify-content:space-between;align-items:baseline;gap:20px;padding-bottom:22px;border-bottom:1.5px solid rgb(20 22 31 / .10)}
    .cap h1{font:300 30px/1 Sora,sans-serif;letter-spacing:-.025em;color:${C.text}}
    .cap p{font:500 20px/1 "Inter Tight",sans-serif;color:${C.muted};white-space:nowrap}
    .rand{display:grid;grid-template-columns:repeat(3, 452px);justify-content:space-between}
    .tile{width:452px;display:flex;flex-direction:column;align-items:center;gap:12px}
    .tile img{display:block;width:452px;height:565px;border-radius:14px;box-shadow:0 18px 40px -20px rgb(20 22 31 / .28),0 0 0 1px rgb(20 22 31 / .08)}
    .tile figcaption{font:500 19px/1 "Inter Tight",sans-serif;color:${C.muted};letter-spacing:.015em}
  </style></head><body>
    <header class="cap">
      <h1>Carousel LinkedIn · Comunitatea „Echipe Înalt Performante” — 8 idei în era AI</h1>
      <p>BEMORE Learning Studio · 9 slide-uri · 1080×1350 (4:5)</p>
    </header>
    <section class="rand">${SLIDES.slice(0, 3).map(item).join('')}</section>
    <section class="rand">${SLIDES.slice(3, 6).map(item).join('')}</section>
    <section class="rand">${SLIDES.slice(6, 9).map(item).join('')}</section>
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
