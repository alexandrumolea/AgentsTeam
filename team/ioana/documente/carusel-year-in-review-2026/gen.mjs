// Carousel LinkedIn: My Year in Review 2026 (8 slide-uri 1080×1350 + PDF + grid 4×2).
// Autor vizual: Ioana (2026-12-20). Texte exacte din secțiunea 5 a fișierului Clarei (linkedin-year-in-review-2026.md).
// Reguli: paleta luminoasă BEMORE (D-107, Sora + Inter Tight, color-scheme: light, fără bleumarin închis),
// zero emblemă/wordmark corporativ BEMORE (reflecție personală), zero em-dash (—), zero sedile, fără CTA, fără antiteze agresive.
// Rulare din rădăcina repo-ului:  node team/ioana/documente/carusel-year-in-review-2026/gen.mjs
import { readFileSync, writeFileSync, mkdtempSync, existsSync, statSync, rmSync, readdirSync } from 'node:fs';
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
const TOTAL = 8;

// Paletă luminoasă curată (D-107). Zero bleumarin închis.
const C = {
  baza: '#F3EEF6',
  panou: '#F6F4FA',
  text: '#14161F',
  muted: '#474A58',
  accent: '#2B44B8',
  cer: '#4FA3F0',
  cerText: '#1C5B9E',
  cerDeschis: '#8FD3F7',
  cerBg: '#ECF6FD',
  lavanda: '#B7A6EA',
  lavandaText: '#533E9B',
  lavandaBg: '#F2EFFC',
  piersica: '#F7B79A',
  portocaliu: '#F28C3B',
  punctInel: '#C96A1E',
  human: '#8A4A14',
  warmBg: '#FDF3EC',
  aiBg: '#EEF3FD',
};

// Texte exacte din secțiunea 5 a fișierului Clarei (team/clara/documente/drafts/linkedin-year-in-review-2026.md).
const CONTINUT = {
  footerCoperta: 'Alexandru Molea · Decembrie 2026',
  footerSlide: 'Alexandru Molea · Year in Review 2026',

  s1: {
    eyebrow: 'YEAR IN REVIEW · 2026',
    titlu1: 'My Year in Review',
    titlu2: '2026',
    subtitlu: '7 lecții, schimbări de perspectivă și repere care mi-au rămas după anul acesta.',
    invitatie: '7 repere',
  },
  s2: {
    numar: '01',
    eticheta: 'FRAZA ANULUI',
    titlu: '„There is nothing else other than this moment.”',
    sub1: 'Accountability și putere',
    p1: 'M-a ajutat să îmi asum răspunderea: să nu aștept să scap dintr-o situație, ci să fac ceva în privința ei.',
    sub2: 'Fără judecată peste experiențele neplăcute',
    p2: 'M-a ajutat să trec mai ușor peste experiențele neplăcute, fără să le mai judec.',
  },
  s3: {
    numar: '02',
    eticheta: 'UN SKILL DEZVOLTAT ÎN 2026',
    titlu: 'Decision Making: orice decizie e progres',
    p1: 'Am învățat că nu contează dacă o decizie este bună sau rea. Orice decizie este un progres, iar progresul este viață.',
    p2: 'Am simțit cum abilitatea de a lua decizii este un mușchi care se dezvoltă. N-am nevoie să iau cele mai bune sau cele mai deștepte decizii. Am nevoie să nu-mi blochez experiențele și să-mi dau seama ce decizii îmi fac mie bine.',
    citat: '„Acum știu ceva în plus! Love it!”',
    citatNota: '(Replica mea antrenată după decizii cu impact pozitiv sau negativ.)',
    final: 'Trăiesc într-un laborator de învățare zilnic doar datorită nevoii de a lua decizii.',
  },
  s4: {
    numar: '03',
    eticheta: 'O SCHIMBARE DE PERSPECTIVĂ',
    titlu: 'Refolosește ce ai construit deja',
    sub1: 'Curiozitatea m-a dus spre prea multe începuturi',
    p1: 'M-am concentrat prea mult pe inovație, datorită curiozității și dorinței de a învăța. Am pornit prea multe lucruri de la zero.',
    sub2: 'Ce am învățat să apreciez mai mult',
    p2: 'Ce ai făcut tu sau ce au făcut alții înaintea ta este deja energie investită, timp salvat.',
    metafora: 'Dacă vrei să construiești ceva trainic, pune apă, nutrienți și resurse în ceva ce ai construit deja. Apoi, sigur, tunde-l din când în când să nu se dezvolte în prea multe direcții.',
  },
  s5: {
    numar: '04',
    eticheta: 'PERSPECTIVĂ BONUS SCHIMBATĂ',
    titlu: 'Există frumusețe și în structură și ordine',
    p1: 'Supraevaluam valoarea emergenței, a lucrurilor care se nasc organic.',
    p2: 'Îmi doream să merg pe ce se naște, ce apare la suprafață, ce este natural, ce se leagă organic între oameni. Îmi imaginam că așa trăiești în flow.',
    descoperire: 'Există frumusețe și în structură și ordine. Fără structură, lucrurile nu se leagă așa cum obișnuiam eu să cred.',
  },
  s6: {
    numar: '05',
    eticheta: 'GREȘEALA PRINCIPALĂ DIN 2026',
    titlu: 'Să faci puțin, dar pentru motivele potrivite',
    p1: 'Am început tot felul de lucruri fără să îmi gândesc strategia până la capăt. Am simțit nevoia să progresez și am investit timp în mod ineficient.',
    p2: 'Asta consumă multe resurse pentru a înainta pe drumuri care nu ți se potrivesc. Mai multă răbdare și strategie la început salvează mult timp pe termen mediu și lung.',
    concluzieTitlu: 'Ce am descoperit',
    concluzie: 'Cel mai mult contează să faci puțin, dar pentru motivele potrivite. Motivele potrivite = să se alinieze bine cu tine.',
  },
  s7: {
    numar: '06',
    eticheta: 'CEL MAI SOLICITAT CURS',
    titlu: 'Collaboration Intelligence',
    definitie: 'Capacitatea oamenilor de a se accepta, respecta, de a asculta, de a se alinia și de a-și negocia nevoile pentru a lua decizii mai bune și a acționa eficient împreună.',
    piloniTitlu: 'CEI 5 PILONI',
    piloni: [
      'Acceptare',
      'Respect',
      'Ascultare',
      'Aliniere',
      'Negocierea nevoilor',
    ],
  },
  s8: {
    numar: '07',
    eticheta: 'CĂRȚILE ANULUI 2026',
    titlu: 'Cărțile care mi-au rămas din 2026',
    fictionTitlu: 'Fiction',
    fictionLista: [
      { titlu: 'Fruit Fly', autor: '' },
      { titlu: 'Lost Lambs', autor: '', winner: true },
      { titlu: 'The Will of the Many', autor: '' },
      { titlu: 'Intermezzo', autor: 'Sally Rooney' },
    ],
    winnerPrefix: 'Winner:',
    winnerTitlu: 'Lost Lambs',
    winnerAutor: 'Madeline Cash',
    nonFictionTitlu: 'Non-fiction',
    nonFictionCarte: 'A World Appears',
    nonFictionAutor: 'Michael Pollan',
    nonFictionNota: '(despre știința conștiinței)',
  },
};

// În Inter Tight, „I” și „l” arată identic; adăugăm serife fine pe „I” din „AI” dacă apare.
const aiIT = s => s.replace(/\bAI\b/g, 'A<span class="ai-i">I</span>');

// Câmpul luminos glisează discret de-a lungul celor 8 slide-uri (senin sus-stânga spre cald jos-dreapta).
const MESH = [
  // 1 Copertă
  `radial-gradient(64% 66% at 6% 8%, ${C.cer} 0%, transparent 70%),
   radial-gradient(54% 52% at 76% 4%, ${C.cerDeschis} 0%, transparent 70%),
   radial-gradient(56% 58% at 24% 86%, ${C.lavanda} 0%, transparent 70%),
   radial-gradient(58% 64% at 90% 60%, ${C.piersica} 0%, transparent 70%),
   radial-gradient(48% 54% at 98% 98%, ${C.portocaliu} 0%, transparent 72%), ${C.baza}`,
  // 2 Slide 01 Fraza anului
  `radial-gradient(62% 68% at 14% 6%, ${C.cer} 0%, transparent 70%),
   radial-gradient(50% 54% at 84% 12%, ${C.cerDeschis} 0%, transparent 70%),
   radial-gradient(58% 60% at 18% 82%, ${C.lavanda} 0%, transparent 70%),
   radial-gradient(54% 58% at 88% 70%, ${C.piersica} 0%, transparent 70%),
   radial-gradient(46% 52% at 100% 100%, ${C.portocaliu} 0%, transparent 72%), ${C.baza}`,
  // 3 Slide 02 Decision Making
  `radial-gradient(58% 64% at 4% 14%, ${C.cer} 0%, transparent 70%),
   radial-gradient(52% 52% at 70% 2%, ${C.cerDeschis} 0%, transparent 70%),
   radial-gradient(58% 62% at 28% 88%, ${C.lavanda} 0%, transparent 70%),
   radial-gradient(58% 64% at 94% 54%, ${C.piersica} 0%, transparent 70%),
   radial-gradient(50% 56% at 96% 96%, ${C.portocaliu} 0%, transparent 72%), ${C.baza}`,
  // 4 Slide 03 Refolosește
  `radial-gradient(62% 66% at 10% 4%, ${C.cer} 0%, transparent 70%),
   radial-gradient(54% 54% at 78% 8%, ${C.cerDeschis} 0%, transparent 70%),
   radial-gradient(56% 60% at 22% 86%, ${C.lavanda} 0%, transparent 70%),
   radial-gradient(58% 60% at 92% 64%, ${C.piersica} 0%, transparent 70%),
   radial-gradient(48% 54% at 100% 98%, ${C.portocaliu} 0%, transparent 72%), ${C.baza}`,
  // 5 Slide 04 Structură și ordine
  `radial-gradient(60% 66% at 6% 10%, ${C.cer} 0%, transparent 70%),
   radial-gradient(52% 56% at 72% 2%, ${C.cerDeschis} 0%, transparent 70%),
   radial-gradient(60% 62% at 28% 84%, ${C.lavanda} 0%, transparent 70%),
   radial-gradient(56% 62% at 88% 60%, ${C.piersica} 0%, transparent 70%),
   radial-gradient(46% 54% at 98% 100%, ${C.portocaliu} 0%, transparent 72%), ${C.baza}`,
  // 6 Slide 05 Greșeala principală
  `radial-gradient(58% 64% at 8% 12%, ${C.cer} 0%, transparent 70%),
   radial-gradient(52% 54% at 78% 4%, ${C.cerDeschis} 0%, transparent 70%),
   radial-gradient(56% 58% at 20% 84%, ${C.lavanda} 0%, transparent 70%),
   radial-gradient(60% 64% at 92% 62%, ${C.piersica} 0%, transparent 70%),
   radial-gradient(50% 56% at 98% 96%, ${C.portocaliu} 0%, transparent 72%), ${C.baza}`,
  // 7 Slide 06 Collaboration Intelligence
  `radial-gradient(62% 64% at 12% 6%, ${C.cer} 0%, transparent 70%),
   radial-gradient(54% 54% at 82% 8%, ${C.cerDeschis} 0%, transparent 70%),
   radial-gradient(56% 58% at 22% 82%, ${C.lavanda} 0%, transparent 70%),
   radial-gradient(56% 60% at 90% 68%, ${C.piersica} 0%, transparent 70%),
   radial-gradient(48% 54% at 98% 96%, ${C.portocaliu} 0%, transparent 72%), ${C.baza}`,
  // 8 Slide 07 Cărțile anului (final cald și luminos)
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
  position:absolute;inset:38px;z-index:2;
  padding:54px 62px 42px;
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

/* Antet consistent pentru slide-urile 01-07 */
.antet{flex:none}
.eyebrow-row{display:flex;align-items:center;gap:14px}
.eyebrow-num{
  display:inline-flex;align-items:center;justify-content:center;
  min-width:50px;height:38px;padding:0 13px;border-radius:999px;
  background:${C.aiBg};border:1px solid rgb(43 68 184 / .18);
  font:600 20px/1 "Inter Tight",sans-serif;letter-spacing:.08em;color:${C.accent};
  font-variant-numeric:tabular-nums;
}
.eyebrow{
  font:600 21px/1 "Inter Tight",sans-serif;
  letter-spacing:.17em;text-transform:uppercase;color:${C.accent};
}
.titlu{
  margin-top:20px;
  font:300 60px/1.10 Sora,sans-serif;
  letter-spacing:-.03em;color:${C.text};
  text-wrap:balance;
}

/* Corp central: distribuție verticală echilibrată fără zone goale mari */
.corp{
  flex:1;min-height:0;
  display:flex;flex-direction:column;justify-content:space-evenly;gap:22px;
  padding:16px 0 18px;
}

/* Footer discret și personal pe toate cele 8 slide-uri */
.footer{
  flex:none;
  padding-top:22px;
  border-top:1px solid rgb(20 22 31 / .09);
  display:flex;align-items:center;justify-content:space-between;gap:18px;
}
.marca{
  white-space:nowrap;
  font:500 21px/1 "Inter Tight",sans-serif;
  color:${C.muted};
  letter-spacing:.01em;
}
.progres{display:flex;align-items:center;gap:14px;flex:none}
.segmente{display:flex;align-items:center;gap:6px}
.seg{height:6px;width:12px;border-radius:99px;background:rgb(20 22 31 / .12)}
.seg.trecut{background:rgb(43 68 184 / .32)}
.seg.activ{width:28px;background:${C.accent}}
.pagina{font:600 20px/1 "Inter Tight",sans-serif;color:${C.muted};font-variant-numeric:tabular-nums;white-space:nowrap}
`;

const footerHtml = (nr) => {
  const segs = Array.from({ length: TOTAL }, (_, i) => {
    const cls = i + 1 === nr ? 'seg activ' : i + 1 < nr ? 'seg trecut' : 'seg';
    return `<i class="${cls}"></i>`;
  }).join('');
  const stanga = nr === 1 ? CONTINUT.footerCoperta : CONTINUT.footerSlide;
  return `<footer class="footer">
    <div class="marca">${stanga}</div>
    <div class="progres">
      <div class="segmente" aria-hidden="true">${segs}</div>
      <span class="pagina">${nr} / ${TOTAL}</span>
    </div>
  </footer>`;
};

const antetHtml = (s) => `<header class="antet">
  <div class="eyebrow-row">
    <span class="eyebrow-num">${s.numar}</span>
    <span class="eyebrow">${aiIT(s.eticheta)}</span>
  </div>
  <h1 class="titlu">${aiIT(s.titlu)}</h1>
</header>`;

// ─── SLIDE 1 · Copertă (luminoasă, personală, fără lentilă BEMORE) ────────────
const slide1 = () => `<style>${CSS_BAZA(0)}
.card{padding:70px 68px 42px}
.sus{display:flex;justify-content:flex-start;align-items:center}
.badge-top{
  display:inline-flex;align-items:center;
  padding:14px 26px;border-radius:999px;
  background:${C.aiBg};border:1px solid rgb(43 68 184 / .16);
  font:600 20px/1 "Inter Tight",sans-serif;letter-spacing:.16em;text-transform:uppercase;color:${C.accent};
  white-space:nowrap;
}
.eroina-coperta{
  flex:1;display:flex;flex-direction:column;justify-content:center;
  padding:18px 0 18px;
}
.coperta-h1{
  font:200 90px/1.06 Sora,sans-serif;
  letter-spacing:-.036em;color:${C.text};
}
.coperta-h1 .lin2{
  display:block;margin-top:10px;
  color:${C.accent};
}
.linie-sora{
  width:142px;height:4.5px;border-radius:99px;margin:48px 0 42px;
  background:linear-gradient(90deg,${C.accent} 0%,${C.cer} 52%,${C.portocaliu} 100%);
}
.coperta-sub{
  max-width:790px;
  font:400 37px/1.38 "Inter Tight",sans-serif;
  color:${C.muted};text-wrap:pretty;
}
.swipe-row{
  flex:none;margin-bottom:28px;
  display:flex;align-items:center;justify-content:space-between;gap:20px;
}
.idei-dots{display:flex;align-items:center;gap:10px}
.idei-dots span{
  display:inline-flex;align-items:center;justify-content:center;
  width:46px;height:46px;border-radius:50%;
  background:${C.panou};border:1px solid rgb(20 22 31 / .09);
  font:600 18px/1 "Inter Tight",sans-serif;color:${C.muted};font-variant-numeric:tabular-nums;
}
.swipe-cta{
  display:inline-flex;align-items:center;gap:10px;
  font:500 26px/1 "Inter Tight",sans-serif;color:${C.accent};
}
</style>
<div class="card">
  <div class="sus">
    <span class="badge-top">${CONTINUT.s1.eyebrow}</span>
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
      <span>01</span><span>02</span><span>03</span><span>04</span><span>05</span><span>06</span><span>07</span>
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

// ─── SLIDE 2 · 01 Fraza anului (titlu-citat + 2 carduri paralele stivuite) ────
const slide2 = () => {
  const s = CONTINUT.s2;
  return `<style>${CSS_BAZA(1)}
.antet-fraza{flex:none}
.citat-eroina{
  margin-top:26px;
  position:relative;
  padding:34px 40px 36px 46px;
  border-radius:30px;
  background:linear-gradient(135deg,${C.panou} 0%,${C.warmBg} 100%);
  border:1.5px solid rgb(43 68 184 / .14);
}
.citat-eroina::before{
  content:"";position:absolute;left:22px;top:32px;bottom:32px;width:5px;border-radius:99px;
  background:linear-gradient(180deg,${C.accent} 0%,${C.cer} 55%,${C.portocaliu} 100%);
}
.citat-eroina .titlu{
  margin-top:0;
  font:300 58px/1.12 Sora,sans-serif;
  letter-spacing:-.028em;color:${C.text};
  text-wrap:balance;
}
.moment-linie{
  display:block;width:100%;height:34px;flex:none;
}
.corp{padding:18px 0 18px;gap:24px}
.stack-card{
  border-radius:28px;
  padding:36px 40px 38px;
  display:flex;flex-direction:column;gap:14px;
}
.stack-card.sc-rece{background:${C.aiBg};border:1.5px solid rgb(43 68 184 / .16)}
.stack-card.sc-cald{background:${C.warmBg};border:1.5px solid rgb(201 106 30 / .22)}
.sc-sub{
  font:400 29px/1.22 Sora,sans-serif;letter-spacing:-.018em;
}
.sc-rece .sc-sub{color:${C.accent}}
.sc-cald .sc-sub{color:${C.human}}
.sc-text{
  font:400 30px/1.38 "Inter Tight",sans-serif;color:${C.text};text-wrap:pretty;
}
</style>
<div class="card">
  <header class="antet-fraza">
    <div class="eyebrow-row">
      <span class="eyebrow-num">${s.numar}</span>
      <span class="eyebrow">${s.eticheta}</span>
    </div>
    <div class="citat-eroina">
      <h1 class="titlu">${s.titlu}</h1>
    </div>
  </header>

  <div class="corp">
    <svg class="moment-linie" viewBox="0 0 880 34" fill="none" aria-hidden="true">
      <defs>
        <linearGradient id="g-mom-st" x1="20" y1="17" x2="430" y2="17" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stop-color="${C.lavanda}" stop-opacity=".12"/>
          <stop offset="100%" stop-color="${C.accent}" stop-opacity=".65"/>
        </linearGradient>
        <linearGradient id="g-mom-dr" x1="450" y1="17" x2="860" y2="17" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stop-color="${C.portocaliu}" stop-opacity=".70"/>
          <stop offset="100%" stop-color="${C.piersica}" stop-opacity=".12"/>
        </linearGradient>
      </defs>
      <line x1="20" y1="17" x2="416" y2="17" stroke="url(#g-mom-st)" stroke-width="2" stroke-linecap="round"/>
      <line x1="464" y1="17" x2="860" y2="17" stroke="url(#g-mom-dr)" stroke-width="2" stroke-linecap="round"/>
      <circle cx="440" cy="17" r="13" fill="${C.aiBg}" stroke="rgb(43 68 184 / .24)" stroke-width="1.5"/>
      <circle cx="440" cy="17" r="6" fill="${C.portocaliu}"/>
    </svg>

    <div class="stack-card sc-rece">
      <p class="sc-sub">${s.sub1}</p>
      <p class="sc-text">${s.p1}</p>
    </div>

    <div class="stack-card sc-cald">
      <p class="sc-sub">${s.sub2}</p>
      <p class="sc-text">${s.p2}</p>
    </div>
  </div>

  ${footerHtml(2)}
</div>`;
};

// ─── SLIDE 3 · 02 Decision Making (bloc text + citat-accent cald + laborator) ─
const slide3 = () => {
  const s = CONTINUT.s3;
  return `<style>${CSS_BAZA(2)}
.titlu{font-size:58px}
.corp{padding:18px 0 18px;gap:22px}
.text-bloc{
  display:flex;flex-direction:column;gap:20px;
  padding:4px 4px 6px;
}
.lead{
  font:400 28.5px/1.38 "Inter Tight",sans-serif;
  color:${C.text};text-wrap:pretty;
}
.citat-card{
  position:relative;
  background:${C.warmBg};
  border:1.5px solid rgb(201 106 30 / .24);
  border-radius:28px;
  padding:32px 38px 32px 48px;
  display:flex;flex-direction:column;gap:12px;
}
.citat-card::before{
  content:"";position:absolute;left:22px;top:30px;bottom:30px;width:5px;border-radius:99px;
  background:${C.portocaliu};
}
.citat-replica{
  font:300 40px/1.22 Sora,sans-serif;letter-spacing:-.024em;
  color:${C.human};
}
.citat-nota{
  font:400 23.5px/1.34 "Inter Tight",sans-serif;color:${C.muted};
}
.lab-card{
  position:relative;
  background:${C.aiBg};
  border:1.5px solid rgb(43 68 184 / .16);
  border-radius:26px;
  padding:28px 38px 30px 48px;
}
.lab-card::before{
  content:"";position:absolute;left:22px;top:28px;bottom:28px;width:5px;border-radius:99px;
  background:linear-gradient(180deg,${C.accent} 0%,${C.cer} 100%);
}
.lab-text{
  font:300 29.5px/1.34 Sora,sans-serif;letter-spacing:-.018em;color:${C.text};
  text-wrap:pretty;
}
</style>
<div class="card">
  ${antetHtml(s)}
  <div class="corp">
    <div class="text-bloc">
      <p class="lead">${s.p1}</p>
      <p class="lead">${s.p2}</p>
    </div>

    <div class="citat-card">
      <p class="citat-replica">${s.citat}</p>
      <p class="citat-nota">${s.citatNota}</p>
    </div>

    <div class="lab-card">
      <p class="lab-text">${s.final}</p>
    </div>
  </div>
  ${footerHtml(3)}
</div>`;
};

// ─── SLIDE 4 · 03 Refolosește ce ai construit deja (2 carduri + metaforă) ─────
const slide4 = () => {
  const s = CONTINUT.s4;
  return `<style>${CSS_BAZA(3)}
.titlu{font-size:62px}
.corp{padding:16px 0 18px;gap:20px}
.stack-card{
  border-radius:26px;
  padding:28px 36px 30px;
  display:flex;flex-direction:column;gap:12px;
}
.stack-card.sc-neutru{background:${C.panou};border:1.5px solid rgb(20 22 31 / .08)}
.stack-card.sc-rece{background:${C.aiBg};border:1.5px solid rgb(43 68 184 / .16)}
.sc-sub{
  font:400 26.5px/1.22 Sora,sans-serif;letter-spacing:-.018em;
}
.sc-neutru .sc-sub{color:${C.muted}}
.sc-rece .sc-sub{color:${C.accent}}
.sc-text{
  font:400 28px/1.38 "Inter Tight",sans-serif;color:${C.text};text-wrap:pretty;
}
.metafora-card{
  position:relative;
  background:${C.warmBg};
  border:1.5px solid rgb(201 106 30 / .24);
  border-radius:28px;
  padding:32px 38px 34px;
  display:grid;grid-template-columns:126px 1fr;gap:30px;align-items:center;
}
.metafora-svg{display:block;width:126px;height:156px}
.metafora-txt{
  font:400 27px/1.44 "Inter Tight",sans-serif;letter-spacing:-.005em;
  color:${C.text};text-wrap:pretty;
}
</style>
<div class="card">
  ${antetHtml(s)}
  <div class="corp">
    <div class="stack-card sc-neutru">
      <p class="sc-sub">${s.sub1}</p>
      <p class="sc-text">${s.p1}</p>
    </div>

    <div class="stack-card sc-rece">
      <p class="sc-sub">${s.sub2}</p>
      <p class="sc-text">${s.p2}</p>
    </div>

    <div class="metafora-card">
      <svg class="metafora-svg" viewBox="0 0 126 156" fill="none" aria-hidden="true">
        <defs>
          <linearGradient id="g-crestere" x1="63" y1="138" x2="63" y2="26" gradientUnits="userSpaceOnUse">
            <stop offset="0%" stop-color="${C.cer}"/>
            <stop offset="56%" stop-color="${C.accent}"/>
            <stop offset="100%" stop-color="${C.portocaliu}"/>
          </linearGradient>
        </defs>
        <rect x="2" y="2" width="122" height="152" rx="22" fill="#FFFFFF" fill-opacity=".78" stroke="rgb(201 106 30 / .16)" stroke-width="1.5"/>
        <ellipse cx="63" cy="128" rx="34" ry="8" fill="${C.cerDeschis}" fill-opacity=".35"/>
        <path d="M36 128 Q63 136 90 128" stroke="${C.cer}" stroke-width="2" stroke-linecap="round"/>
        <path d="M63 128 L63 40" stroke="url(#g-crestere)" stroke-width="4.5" stroke-linecap="round"/>
        <path d="M63 92 C48 88, 36 82, 26 76" stroke="rgb(71 74 88 / .34)" stroke-width="2.2" stroke-linecap="round" stroke-dasharray="4 5"/>
        <path d="M63 82 C78 78, 90 72, 100 66" stroke="rgb(71 74 88 / .34)" stroke-width="2.2" stroke-linecap="round" stroke-dasharray="4 5"/>
        <path d="M63 62 C52 54, 46 46, 46 38 C56 38, 63 46, 63 62 Z" fill="${C.piersica}" fill-opacity=".75" stroke="${C.human}" stroke-width="1.6"/>
        <path d="M63 54 C74 46, 80 38, 80 30 C70 30, 63 38, 63 54 Z" fill="${C.cerDeschis}" fill-opacity=".8" stroke="${C.accent}" stroke-width="1.6"/>
        <circle cx="63" cy="30" r="6" fill="${C.portocaliu}"/>
      </svg>
      <p class="metafora-txt">${s.metafora}</p>
    </div>
  </div>
  ${footerHtml(4)}
</div>`;
};

// ─── SLIDE 5 · 04 Perspectivă bonus (2 benzi soft echilibrate, fără antiteză) ─
const slide5 = () => {
  const s = CONTINUT.s5;
  return `<style>${CSS_BAZA(4)}
.titlu{font-size:58px}
.corp{padding:18px 0 18px;gap:22px}
.emerg-card{
  background:${C.aiBg};
  border:1.5px solid rgb(43 68 184 / .16);
  border-radius:28px;
  padding:36px 42px 38px;
  display:flex;flex-direction:column;gap:18px;
}
.emerg-lead{
  font:500 30px/1.32 "Inter Tight",sans-serif;color:${C.accent};text-wrap:pretty;
}
.emerg-text{
  font:400 28.5px/1.40 "Inter Tight",sans-serif;color:${C.text};text-wrap:pretty;
}
.emerg-text em.flow{font-style:italic;color:${C.accent};font-weight:500}
.punte-svg{display:block;width:100%;height:74px;flex:none}
.descop-card{
  position:relative;
  background:linear-gradient(135deg,${C.panou} 0%,${C.warmBg} 100%);
  border:1.5px solid rgb(201 106 30 / .24);
  border-radius:30px;
  padding:40px 44px 42px 52px;
}
.descop-card::before{
  content:"";position:absolute;left:22px;top:38px;bottom:38px;width:5px;border-radius:99px;
  background:linear-gradient(180deg,${C.accent} 0%,${C.cer} 50%,${C.portocaliu} 100%);
}
.descop-text{
  font:300 34px/1.34 Sora,sans-serif;letter-spacing:-.02em;color:${C.text};
  text-wrap:pretty;
}
</style>
<div class="card">
  ${antetHtml(s)}
  <div class="corp">
    <div class="emerg-card">
      <p class="emerg-lead">${s.p1}</p>
      <p class="emerg-text">${s.p2.replace('flow.', '<em class="flow">flow</em>.')}</p>
    </div>

    <svg class="punte-svg" viewBox="0 0 880 74" fill="none" aria-hidden="true">
      <defs>
        <linearGradient id="g-flow-ord" x1="24" y1="37" x2="856" y2="37" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stop-color="${C.cer}"/>
          <stop offset="46%" stop-color="${C.accent}"/>
          <stop offset="100%" stop-color="${C.portocaliu}"/>
        </linearGradient>
      </defs>
      <path d="M24 37 C90 10, 150 64, 224 37 C298 10, 358 64, 430 37 L546 37" stroke="url(#g-flow-ord)" stroke-width="3.5" stroke-linecap="round"/>
      <line x1="566" y1="37" x2="646" y2="37" stroke="${C.accent}" stroke-width="3.5" stroke-linecap="round"/>
      <line x1="666" y1="37" x2="746" y2="37" stroke="${C.cer}" stroke-width="3.5" stroke-linecap="round"/>
      <line x1="766" y1="37" x2="846" y2="37" stroke="${C.portocaliu}" stroke-width="3.5" stroke-linecap="round"/>
      <line x1="566" y1="22" x2="566" y2="52" stroke="rgb(43 68 184 / .28)" stroke-width="2" stroke-linecap="round"/>
      <line x1="666" y1="22" x2="666" y2="52" stroke="rgb(79 163 240 / .38)" stroke-width="2" stroke-linecap="round"/>
      <line x1="766" y1="22" x2="766" y2="52" stroke="rgb(242 140 59 / .44)" stroke-width="2" stroke-linecap="round"/>
      <circle cx="852" cy="37" r="6" fill="${C.portocaliu}"/>
    </svg>

    <div class="descop-card">
      <p class="descop-text">${s.descoperire}</p>
    </div>
  </div>
  ${footerHtml(5)}
</div>`;
};

// ─── SLIDE 6 · 05 Greșeala principală (bloc text + concluzie aliniere) ───────
const slide6 = () => {
  const s = CONTINUT.s6;
  const concluzieHtml = s.concluzie.replace(
    'să se alinieze bine cu tine.',
    '<span class="accent-aliniere">să se alinieze bine cu tine.</span>'
  );
  return `<style>${CSS_BAZA(5)}
.titlu{font-size:58px}
.corp{padding:18px 0 18px;gap:26px}
.text-bloc{
  display:flex;flex-direction:column;gap:24px;
  padding:8px 4px 10px;
}
.lead{
  font:400 29.5px/1.40 "Inter Tight",sans-serif;
  color:${C.text};text-wrap:pretty;
}
.aliniere-banda{
  display:flex;align-items:center;gap:14px;
  padding:0 4px;
}
.al-seg{height:5px;border-radius:99px;flex:1;background:rgb(20 22 31 / .08)}
.al-seg.s1{background:linear-gradient(90deg,${C.cer} 0%,${C.accent} 100%);flex:1.4}
.al-seg.s2{background:linear-gradient(90deg,${C.lavanda} 0%,${C.piersica} 100%);flex:.9}
.al-seg.s3{background:${C.portocaliu};flex:.6}
.concluzie-card{
  position:relative;
  background:${C.warmBg};
  border:1.5px solid rgb(201 106 30 / .24);
  border-radius:30px;
  padding:36px 42px 38px 50px;
  display:flex;flex-direction:column;gap:16px;
}
.concluzie-card::before{
  content:"";position:absolute;left:22px;top:34px;bottom:34px;width:5px;border-radius:99px;
  background:${C.portocaliu};
}
.concluzie-sub{
  font:500 25px/1.2 Sora,sans-serif;letter-spacing:-.015em;color:${C.human};
}
.concluzie-txt{
  font:300 34px/1.34 Sora,sans-serif;letter-spacing:-.022em;color:${C.text};
  text-wrap:pretty;
}
.accent-aliniere{
  color:${C.human};font-weight:400;
  border-bottom:3px solid rgb(242 140 59 / .58);
  padding-bottom:1px;
}
</style>
<div class="card">
  ${antetHtml(s)}
  <div class="corp">
    <div class="text-bloc">
      <p class="lead">${s.p1}</p>
      <p class="lead">${s.p2}</p>
    </div>

    <div class="aliniere-banda" aria-hidden="true">
      <span class="al-seg s1"></span>
      <span class="al-seg s2"></span>
      <span class="al-seg s3"></span>
    </div>

    <div class="concluzie-card">
      <p class="concluzie-sub">${s.concluzieTitlu}</p>
      <p class="concluzie-txt">${concluzieHtml}</p>
    </div>
  </div>
  ${footerHtml(6)}
</div>`;
};

// ─── SLIDE 7 · 06 Collaboration Intelligence (definiție + 5 piloni aerisiți) ──
const slide7 = () => {
  const s = CONTINUT.s7;
  const stilPiloni = [
    { bg: C.aiBg, bd: 'rgb(43 68 184 / .18)', numBg: C.accent, numTxt: '#FFFFFF', txt: C.text },
    { bg: C.cerBg, bd: 'rgb(28 91 158 / .18)', numBg: C.cerText, numTxt: '#FFFFFF', txt: C.text },
    { bg: C.lavandaBg, bd: 'rgb(83 62 155 / .18)', numBg: C.lavandaText, numTxt: '#FFFFFF', txt: C.text },
    { bg: C.panou, bd: 'rgb(20 22 31 / .11)', numBg: C.punctInel, numTxt: '#FFFFFF', txt: C.text },
    { bg: C.warmBg, bd: 'rgb(201 106 30 / .24)', numBg: C.human, numTxt: '#FFFFFF', txt: C.text },
  ];
  const piloniHtml = s.piloni.map((nume, idx) => {
    const st = stilPiloni[idx];
    return `<div class="pilon-row" style="background:${st.bg};border:1.5px solid ${st.bd}">
      <span class="pilon-num" style="background:${st.numBg};color:${st.numTxt}">0${idx + 1}</span>
      <span class="pilon-nume" style="color:${st.txt}">${nume}</span>
    </div>`;
  }).join('');
  return `<style>${CSS_BAZA(6)}
.titlu{font-size:62px}
.corp{padding:16px 0 16px;gap:22px}
.def-card{
  position:relative;
  background:${C.panou};
  border:1.5px solid rgb(20 22 31 / .08);
  border-radius:26px;
  padding:30px 38px 32px 46px;
}
.def-card::before{
  content:"";position:absolute;left:22px;top:28px;bottom:28px;width:5px;border-radius:99px;
  background:linear-gradient(180deg,${C.accent} 0%,${C.cer} 100%);
}
.def-txt{
  font:400 28.5px/1.38 "Inter Tight",sans-serif;color:${C.text};text-wrap:pretty;
}
.piloni-wrap{
  display:flex;flex-direction:column;gap:14px;
}
.piloni-lbl{
  font:600 18.5px/1 "Inter Tight",sans-serif;
  letter-spacing:.17em;text-transform:uppercase;color:${C.muted};
  padding-left:6px;margin-bottom:2px;
}
.pilon-row{
  display:flex;align-items:center;gap:24px;
  padding:20px 28px;border-radius:22px;
}
.pilon-num{
  display:inline-flex;align-items:center;justify-content:center;
  width:54px;height:46px;border-radius:14px;flex:none;
  font:600 21px/1 "Inter Tight",sans-serif;letter-spacing:.05em;
  font-variant-numeric:tabular-nums;
}
.pilon-nume{
  font:300 34px/1.15 Sora,sans-serif;letter-spacing:-.022em;
}
</style>
<div class="card">
  ${antetHtml(s)}
  <div class="corp">
    <div class="def-card">
      <p class="def-txt">${s.definitie}</p>
    </div>

    <div class="piloni-wrap">
      <p class="piloni-lbl">${s.piloniTitlu}</p>
      ${piloniHtml}
    </div>
  </div>
  ${footerHtml(7)}
</div>`;
};

// ─── SLIDE 8 · 07 Cărțile anului 2026 (2 blocuri paralele stivuite vertical) ──
const slide8 = () => {
  const s = CONTINUT.s8;
  const listaHtml = s.fictionLista.map(c => {
    const cls = c.winner ? 'carte-item win' : 'carte-item';
    const autorHtml = c.autor ? `<span class="carte-autor">, ${c.autor}</span>` : '';
    return `<div class="${cls}">
      <span class="carte-bar" aria-hidden="true"></span>
      <span class="carte-titlu"><em>${c.titlu}</em>${autorHtml}</span>
    </div>`;
  }).join('');
  return `<style>${CSS_BAZA(7)}
.titlu{font-size:58px;line-height:1.2;text-wrap:normal}
.corp{padding:18px 0 18px;gap:26px}
.book-card{
  border-radius:30px;
  padding:34px 40px 36px;
  display:flex;flex-direction:column;gap:20px;
}
.book-card.bc-fic{background:${C.aiBg};border:1.5px solid rgb(43 68 184 / .16)}
.book-card.bc-non{background:${C.warmBg};border:1.5px solid rgb(201 106 30 / .24)}
.bc-head{
  display:flex;align-items:baseline;justify-content:space-between;gap:14px;
  padding-bottom:14px;border-bottom:1px solid rgb(20 22 31 / .09);
}
.bc-sub{
  font:400 30px/1.2 Sora,sans-serif;letter-spacing:-.018em;
}
.bc-fic .bc-sub{color:${C.accent}}
.bc-non .bc-sub{color:${C.human}}
.bc-count{
  font:500 19px/1 "Inter Tight",sans-serif;color:${C.muted};letter-spacing:.04em;
}
.carte-lista{
  display:flex;flex-direction:column;gap:16px;
}
.carte-item{
  display:flex;align-items:center;gap:18px;
}
.carte-bar{
  width:5px;height:28px;border-radius:99px;flex:none;
  background:rgb(43 68 184 / .36);
}
.carte-item.win .carte-bar{
  background:${C.portocaliu};
}
.carte-titlu{
  font:300 32px/1.22 Sora,sans-serif;letter-spacing:-.018em;color:${C.text};
}
.carte-titlu em{font-style:italic}
.carte-autor{
  font:400 26px/1.22 "Inter Tight",sans-serif;color:${C.muted};
}
.winner-badge{
  margin-top:6px;
  display:inline-flex;align-items:center;gap:14px;align-self:flex-start;
  padding:16px 26px;border-radius:20px;
  background:#FFFFFF;border:1.5px solid rgb(201 106 30 / .30);
  box-shadow:0 8px 24px -14px rgb(138 74 20 / .24);
}
.winner-txt{
  font:500 25px/1.2 "Inter Tight",sans-serif;color:${C.human};
}
.winner-txt em{font-style:italic;color:${C.text};font-weight:600}
.non-body{
  display:flex;flex-direction:column;gap:12px;padding:6px 0 4px;
}
.non-titlu{
  font:300 38px/1.22 Sora,sans-serif;letter-spacing:-.022em;color:${C.text};
}
.non-titlu em{font-style:italic}
.non-autor{
  font:400 29px/1.22 "Inter Tight",sans-serif;color:${C.text};
}
.non-nota{
  font:400 26px/1.3 "Inter Tight",sans-serif;color:${C.muted};font-style:italic;
}
</style>
<div class="card">
  ${antetHtml({ ...s, titlu: 'Cărțile care<br>mi-au rămas din 2026' })}
  <div class="corp">
    <div class="book-card bc-fic">
      <div class="bc-head">
        <p class="bc-sub">${s.fictionTitlu}</p>
        <span class="bc-count">4 titluri</span>
      </div>
      <div class="carte-lista">
        ${listaHtml}
      </div>
      <div class="winner-badge">
        <svg width="24" height="24" viewBox="0 0 24 24" fill="none" aria-hidden="true">
          <path d="M12 2.5 L14.6 9.4 L21.5 12 L14.6 14.6 L12 21.5 L9.4 14.6 L2.5 12 L9.4 9.4 Z" fill="${C.portocaliu}"/>
        </svg>
        <span class="winner-txt">${s.winnerPrefix} <em>${s.winnerTitlu}</em>, ${s.winnerAutor}</span>
      </div>
    </div>

    <div class="book-card bc-non">
      <div class="bc-head">
        <p class="bc-sub">${s.nonFictionTitlu}</p>
      </div>
      <div class="non-body">
        <p class="non-titlu"><em>${s.nonFictionCarte}</em><span class="non-autor">, ${s.nonFictionAutor}</span></p>
        <p class="non-nota">${s.nonFictionNota}</p>
      </div>
    </div>
  </div>
  ${footerHtml(8)}
</div>`;
};

const SLIDES = [
  ['slide-01-coperta', '01 · Copertă', slide1],
  ['slide-02-fraza-anului', '02 · Fraza anului', slide2],
  ['slide-03-decision-making', '03 · Decision Making', slide3],
  ['slide-04-refoloseste', '04 · Refolosește ce ai construit', slide4],
  ['slide-05-structura-ordine', '05 · Structură și ordine', slide5],
  ['slide-06-greseala-principala', '06 · Greșeala principală', slide6],
  ['slide-07-collaboration-intelligence', '07 · Collaboration Intelligence', slide7],
  ['slide-08-cartile-anului', '08 · Cărțile anului 2026', slide8],
];

// Verificări automate pe fiecare slide: fonturi, diacritice, zero em-dash, zero branding corporativ BEMORE, overflow, margini, coliziuni blocuri și footer.
const VERIF_JS = `(() => {
  const out = [];
  if (!document.fonts.check('200 40px Sora') || !document.fonts.check('500 22px "Inter Tight"')) out.push('font lipsă');
  if (/[\\u015E\\u015F\\u0162\\u0163]/.test(document.body.textContent)) out.push('diacritică cu sedilă');
  if (/—/.test(document.body.textContent)) out.push('em-dash (—) interzis');
  if (/bemore|learning studio/i.test(document.body.textContent)) out.push('branding BEMORE interzis în slide');
  const card = document.querySelector('.card');
  const cr = card.getBoundingClientRect();
  if (card.scrollHeight > card.clientHeight + 2) out.push('card overflow vertical: ' + card.scrollHeight + '>' + card.clientHeight);
  if (card.scrollWidth > card.clientWidth + 2) out.push('card overflow orizontal');
  const els = [...document.querySelectorAll('h1,p,span,footer,.citat-eroina,.stack-card,.citat-card,.lab-card,.metafora-card,.emerg-card,.descop-card,.concluzie-card,.def-card,.pilon-row,.book-card,.winner-badge')].filter(e => {
    const cs = getComputedStyle(e);
    return cs.display !== 'none' && e.getBoundingClientRect().width > 0;
  });
  for (const el of els) {
    if (el.classList.contains('ai-i') || el.classList.contains('seg') || el.classList.contains('al-seg') || el.classList.contains('carte-bar')) continue;
    const r = el.getBoundingClientRect();
    if (r.left < cr.left + 24 || r.right > cr.right - 24 || r.top < cr.top + 22 || r.bottom > cr.bottom - 18) {
      out.push('aproape de marginea cardului: ' + el.textContent.trim().slice(0, 32));
    }
    if (el.tagName === 'P' || el.tagName === 'H1') {
      if (el.scrollWidth > el.clientWidth + 2) out.push('text tăiat orizontal: ' + el.textContent.trim().slice(0, 32));
    }
  }
  const kids = [...card.children].map(c => [c.className || c.tagName, c.getBoundingClientRect()]);
  for (let i = 0; i < kids.length; i++) {
    for (let j = i + 1; j < kids.length; j++) {
      const [na, a] = kids[i], [nb, b] = kids[j];
      if (a.bottom > b.top + 1 && b.bottom > a.top + 1 && a.right > b.left + 1 && b.right > a.left + 1) {
        out.push('suprapunere blocuri: ' + na + ' / ' + nb);
      }
    }
  }
  const marca = document.querySelector('.marca')?.getBoundingClientRect();
  const prog = document.querySelector('.progres')?.getBoundingClientRect();
  if (marca && prog && prog.left - marca.right < 18) {
    out.push('footer strâns: gap=' + Math.round(prog.left - marca.right) + 'px');
  }
  return out;
})()`;

// Verificare statică internă la pornire (zero em-dash, zero sedile, zero branding corporativ BEMORE, toate textele exacte ale Clarei prezente).
const GRID_HEADER_TITLE = 'My Year in Review 2026 · 7 repere';
const GRID_HEADER_RIGHT = '8 slide-uri · 1080×1350 (4:5)';
(() => {
  const flat = JSON.stringify(CONTINUT);
  if (/—/.test(flat) || /—/.test(GRID_HEADER_TITLE) || /—/.test(GRID_HEADER_RIGHT)) throw new Error('Em-dash (—) interzis!');
  if (/[\u015E\u015F\u0162\u0163]/.test(flat + GRID_HEADER_TITLE + GRID_HEADER_RIGHT)) throw new Error('Diacritică cu sedilă interzisă!');
  if (/bemore|learning studio/i.test(flat + GRID_HEADER_TITLE + GRID_HEADER_RIGHT)) throw new Error('Branding BEMORE interzis!');
  const obligatorii = [
    'Alexandru Molea · Decembrie 2026',
    'Alexandru Molea · Year in Review 2026',
    'YEAR IN REVIEW · 2026',
    'My Year in Review',
    '7 lecții, schimbări de perspectivă și repere care mi-au rămas după anul acesta.',
    '01', 'FRAZA ANULUI',
    '„There is nothing else other than this moment.”',
    'Accountability și putere',
    'M-a ajutat să îmi asum răspunderea: să nu aștept să scap dintr-o situație, ci să fac ceva în privința ei.',
    'Fără judecată peste experiențele neplăcute',
    'M-a ajutat să trec mai ușor peste experiențele neplăcute, fără să le mai judec.',
    '02', 'UN SKILL DEZVOLTAT ÎN 2026',
    'Decision Making: orice decizie e progres',
    'Am învățat că nu contează dacă o decizie este bună sau rea. Orice decizie este un progres, iar progresul este viață.',
    'Am simțit cum abilitatea de a lua decizii este un mușchi care se dezvoltă. N-am nevoie să iau cele mai bune sau cele mai deștepte decizii. Am nevoie să nu-mi blochez experiențele și să-mi dau seama ce decizii îmi fac mie bine.',
    '„Acum știu ceva în plus! Love it!”',
    '(Replica mea antrenată după decizii cu impact pozitiv sau negativ.)',
    'Trăiesc într-un laborator de învățare zilnic doar datorită nevoii de a lua decizii.',
    '03', 'O SCHIMBARE DE PERSPECTIVĂ',
    'Refolosește ce ai construit deja',
    'Curiozitatea m-a dus spre prea multe începuturi',
    'M-am concentrat prea mult pe inovație, datorită curiozității și dorinței de a învăța. Am pornit prea multe lucruri de la zero.',
    'Ce am învățat să apreciez mai mult',
    'Ce ai făcut tu sau ce au făcut alții înaintea ta este deja energie investită, timp salvat.',
    'Dacă vrei să construiești ceva trainic, pune apă, nutrienți și resurse în ceva ce ai construit deja. Apoi, sigur, tunde-l din când în când să nu se dezvolte în prea multe direcții.',
    '04', 'PERSPECTIVĂ BONUS SCHIMBATĂ',
    'Există frumusețe și în structură și ordine',
    'Supraevaluam valoarea emergenței, a lucrurilor care se nasc organic.',
    'Îmi doream să merg pe ce se naște, ce apare la suprafață, ce este natural, ce se leagă organic între oameni. Îmi imaginam că așa trăiești în flow.',
    'Există frumusețe și în structură și ordine. Fără structură, lucrurile nu se leagă așa cum obișnuiam eu să cred.',
    '05', 'GREȘEALA PRINCIPALĂ DIN 2026',
    'Să faci puțin, dar pentru motivele potrivite',
    'Am început tot felul de lucruri fără să îmi gândesc strategia până la capăt. Am simțit nevoia să progresez și am investit timp în mod ineficient.',
    'Asta consumă multe resurse pentru a înainta pe drumuri care nu ți se potrivesc. Mai multă răbdare și strategie la început salvează mult timp pe termen mediu și lung.',
    'Ce am descoperit',
    'Cel mai mult contează să faci puțin, dar pentru motivele potrivite. Motivele potrivite = să se alinieze bine cu tine.',
    '06', 'CEL MAI SOLICITAT CURS',
    'Collaboration Intelligence',
    'Capacitatea oamenilor de a se accepta, respecta, de a asculta, de a se alinia și de a-și negocia nevoile pentru a lua decizii mai bune și a acționa eficient împreună.',
    'Acceptare', 'Respect', 'Ascultare', 'Aliniere', 'Negocierea nevoilor',
    '07', 'CĂRȚILE ANULUI 2026',
    'Cărțile care mi-au rămas din 2026',
    'Fiction', 'Fruit Fly', 'Lost Lambs', 'The Will of the Many', 'Intermezzo', 'Sally Rooney',
    'Winner:', 'Madeline Cash',
    'Non-fiction', 'A World Appears', 'Michael Pollan', '(despre știința conștiinței)',
  ];
  for (const s of obligatorii) if (!flat.includes(s)) throw new Error('Lipsă text obligatoriu în CONTINUT: ' + s);
  for (const [nume, lbl, fn] of SLIDES) {
    const html = fn();
    if (/—/.test(html) || /—/.test(lbl)) throw new Error('Em-dash (—) interzis în HTML: ' + nume);
    if (/[\u015E\u015F\u0162\u0163]/.test(html + lbl)) throw new Error('Diacritică cu sedilă în HTML: ' + nume);
    if (/bemore|learning studio/i.test(html)) throw new Error('Branding BEMORE interzis în HTML: ' + nume);
    if (/class="lentila"/i.test(html)) throw new Error('Emblemă BEMORE rămasă în: ' + nume);
  }
})();

const tmp = mkdtempSync(join(tmpdir(), 'carusel-year-in-review-'));
const br = await launch({ port: 9373 });

try {
  // 1. Curățăm orice slide-*.png vechi din folder
  for (const f of readdirSync(HERE)) {
    if (/^slide-.*\.png$/.test(f)) rmSync(join(HERE, f), { force: true });
  }

  // 2. Randarea celor 8 PNG-uri 1080×1350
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
    await br.send('Target.closeTarget', { targetId: p.targetId });
  }

  // 3. PDF multi-pagină (8 pagini exact 1080×1350 = 4:5)
  const pagini = SLIDES.map(([n]) => join(HERE, `${n}.png`));
  const fPdf = join(tmp, 'carusel.html');
  writeFileSync(fPdf, `<!doctype html><html><head><meta charset="utf-8"><style>
    @page{margin:0;size:${W / 96}in ${H / 96}in}
    *{margin:0;padding:0;box-sizing:border-box}
    html,body{width:100%;height:100%;background:#FFFFFF}
    img{display:block;width:100vw;height:100vh;object-fit:cover;break-after:page;page-break-after:always}
    img:last-child{break-after:auto;page-break-after:auto}
  </style></head><body>${pagini.map(s => `<img src="${pathToFileURL(s).href}" alt="">`).join('')}</body></html>`);
  const outPdf = join(HERE, 'carusel-year-in-review-2026.pdf');
  await new Promise((res, rej) => {
    const ch = spawn('/Applications/Google Chrome.app/Contents/MacOS/Google Chrome', [
      '--headless=new', '--no-first-run', '--no-default-browser-check',
      '--no-pdf-header-footer',
      `--user-data-dir=${join(tmp, 'prof-pdf')}`,
      `--print-to-pdf=${outPdf}`,
      pathToFileURL(fPdf).href,
    ], { stdio: 'ignore' });
    ch.on('exit', c => (c === 0 ? res() : rej(new Error('Chrome --print-to-pdf exit ' + c))));
    ch.on('error', rej);
  });
  console.log('PDF'.padEnd(36), pagini.length + ' pagini', (statSync(outPdf).size / 1048576).toFixed(2) + ' MB');

  // 4. Planșa de ansamblu 4×2 (previzualizare-grid.png)
  const GW = 2000, GH = 1400;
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
    body{padding:44px 60px 44px;display:flex;flex-direction:column;justify-content:space-between}
    .cap{display:flex;justify-content:space-between;align-items:baseline;gap:20px;padding-bottom:22px;border-bottom:1.5px solid rgb(20 22 31 / .10)}
    .cap h1{font:300 32px/1 Sora,sans-serif;letter-spacing:-.025em;color:${C.text};white-space:nowrap}
    .cap p{font:500 21px/1 "Inter Tight",sans-serif;color:${C.muted};white-space:nowrap}
    .rand{display:grid;grid-template-columns:repeat(4, 440px);justify-content:space-between}
    .tile{width:440px;display:flex;flex-direction:column;align-items:center;gap:12px}
    .tile img{display:block;width:440px;height:550px;border-radius:14px;box-shadow:0 18px 40px -20px rgb(20 22 31 / .28),0 0 0 1px rgb(20 22 31 / .08)}
    .tile figcaption{font:500 19px/1 "Inter Tight",sans-serif;color:${C.muted};letter-spacing:.015em}
  </style></head><body>
    <header class="cap">
      <h1>${GRID_HEADER_TITLE}</h1>
      <p>${GRID_HEADER_RIGHT}</p>
    </header>
    <section class="rand">${SLIDES.slice(0, 4).map(item).join('')}</section>
    <section class="rand">${SLIDES.slice(4, 8).map(item).join('')}</section>
  </body></html>`);
  const pGrid = await br.open(pathToFileURL(fGrid).href);
  await br.send('Emulation.setDeviceMetricsOverride', { width: GW, height: GH, deviceScaleFactor: 1, mobile: false }, pGrid.sessionId);
  await br.evaluate(pGrid, 'Promise.all([document.fonts.ready,...[...document.images].map(i => i.complete ? Promise.resolve() : new Promise(r => { i.onload = i.onerror = r; }))]).then(()=>new Promise(r=>setTimeout(r,300)))');
  const outGrid = join(HERE, 'previzualizare-grid.png');
  await br.screenshot(pGrid, outGrid);
  console.log('previzualizare-grid.png'.padEnd(36), 'OK', Math.round(statSync(outGrid).size / 1024) + ' KB');
  await br.send('Target.closeTarget', { targetId: pGrid.targetId });

  // 5. Verificare obligatorie cu --force-dark-mode (D-107): Chrome separat, fără fișiere reziduale în repo
  for (const testSlide of ['slide-01-coperta', 'slide-07-collaboration-intelligence']) {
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
    console.log(`--force-dark-mode (${testSlide})`.padEnd(46), diff < 15 ? 'OK (rămâne Lumină)' : 'ATENȚIE: S-A ÎNTUNECAT!', JSON.stringify(darkCheck));
  }
} finally {
  br.close();
  rmSync(tmp, { recursive: true, force: true });
}
