// Carousel LinkedIn v5: Comunitatea „Echipe Înalt Performante”: 9 idei despre munca și echipele în era AI (10 slide-uri 1080×1350 + PDF + grid 5×2).
// Autor vizual: Ioana (2026-12-18). Texte exacte v5 (zero em-dash, titluri și subtitluri cu sens, carduri paralele soft pe Slide 4 și 8, fără CTA, fără branding BEMORE).
// Estetică: Lumină (Sora + Inter Tight, fără bleumarin închis, color-scheme: light). Zero emblemă/wordmark BEMORE și zero „Alexandru Molea” pe slide-uri.
// Rulare din rădăcina repo-ului:  node team/ioana/documente/carusel-comunitate-echipe-performante-2026-12/gen.mjs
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
const TOTAL = 10;

// Paletă luminoasă curată (D-107). Zero bleumarin închis.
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

// Texte exacte v5 aprobate de Alex (9 idei, zero em-dash, subtitluri cu sens, prenume + „eu”, zero nume de familie/companii, zero branding personal).
const CONTINUT = {
  copertaFooter: 'Decembrie 2026',
  comunitatePrefix: 'Comunitatea',
  comunitateNume: '„Echipe Înalt Performante”',

  s1: {
    eyebrow: 'COMUNITATEA „ECHIPE ÎNALT PERFORMANTE”',
    titlu1: 'Cum se schimbă munca și echipele',
    titlu2: 'în era AI',
    subtitlu: '9 idei și perspective care m-au inspirat după conversația noastră din decembrie.',
    invitatie: '9 idei',
  },
  s2: {
    numar: '01',
    eticheta: 'MUNCA EMERGENTĂ',
    titlu: 'Nu ne mai întoarcem la vechiul normal',
    p1: '<strong class="voce">Sorina</strong> observă în proiecte mari de AI că echipele nu mai lucrează după framework-uri rigide, RACI sau planificări pe luni: se formează organic, iar rolurile se așază din mers, ca niște inițiative antreprenoriale în interiorul companiilor.',
    p2: '<strong class="voce">Rodica</strong> a confirmat asta ca trend global și a pus un nume: <em class="term">emergent way of working</em>. Metafora ei mi-a rămas în minte: nu mai mergem cu 100 km/h pe autostradă după reguli clare, ci cu 200 km/h și construim mașina din mers.',
  },
  s3: {
    numar: '02',
    eticheta: 'PARADOXUL AI',
    titlu: 'AI-ul nu eliberează timpul. Îl umple.',
    sub1: 'Entuziasm și confort cu incertitudinea',
    p1: '<strong class="voce">Sorina</strong> și cu <strong class="voce">mine</strong> observăm partea faină: oamenii sunt mai <em class="term">empowered</em>, creativi, văd impactul muncii lor și stau surprinzător de bine cu incertitudinea, lucru pe care l-am văzut și <strong class="voce">eu</strong> la un curs recent de Change Agility.',
    sub2: 'Oboseala de după un an de viteză',
    p2: '<strong class="voce-cald">Florentina</strong>, <strong class="voce-cald">Rodica</strong> și <strong class="voce-cald">Sorina</strong> au descris și costul: AI-ul nu eliberează timpul, ci îl umple. Paralelizăm agenți și proiecte în zile de <strong class="ore">10-12 ore</strong> și apare o oboseală intelectuală reală, iar ulterior apare gândul: <span class="citat-ecou">„Anul viitor, vreau să am și eu o viață”</span>.',
  },
  s4: {
    numar: '03',
    eticheta: 'RITM ȘI GRIJĂ DE OAMENI',
    titlu: 'Să prinzi valul, fără să pierzi oamenii',
    sub1: 'Soluțiile apar când oamenii simt problema',
    p1: '<strong class="voce">Eu</strong> simt că e un val pe care îl așteptam: nu vreau să mă opresc, ci să pun bariere mai bune ca să „aterizez bine pe partea cealaltă”. Nu cred că va fi inevitabil rău. Ca după pandemie, când munca hibridă a apărut abia după ce a început să doară, soluțiile vin abia când oamenii simt problema.',
    sub2: 'Grija proactivă față de energia echipei',
    p2: '<strong class="voce-cald">Sorina</strong> a adus perspectiva din rol de manager: nu poți privi pasiv zile de 12 ore un an întreg. Chiar când oamenii sunt entuziasmați de impact, rămâne responsabilitatea să le protejezi proactiv energia și sănătatea, înainte să ajungă în burnout.',
    punte: 'Cum păstrăm rezultatele și avem și grijă de noi? Suntem totuși oameni, nu <em class="term-warm">AI machines</em>.',
  },
  s5: {
    numar: '04',
    eticheta: 'DECALAJUL DE ADAPTARE',
    titlu: 'Tehnologia accelerează mai repede decât noi',
    p1: '<strong class="voce">Rodica</strong> a punctat diferența care doare: modelele de AI și abilitățile tehnice de a lucra cu ele cresc de la o lună la alta, dar abilitățile umane (să navighezi incertitudinea, să pui limite și să rămâi lucid și sănătos în viteză) au rămas mult în urmă.',
    p2: '<strong class="voce-cald">Florentina</strong> a vorbit despre „latența” reală dintre cât de repede vrea leadership-ul să meargă organizația și cât pot duce, de fapt, oamenii. E un decalaj în care mulți ajung să intre în protecție și conservare.',
  },
  s6: {
    numar: '05',
    eticheta: 'FORMA ECHIPELOR',
    titlu: 'Celule mici de generaliști, cu agenți AI',
    p1: '<strong class="voce">Florentina</strong> a descris o schimbare profundă pe care o confirmă și <strong class="voce">Rodica</strong>: tranziția de la echipe mari, cu roluri hiper-separate (PM, business analyst, developer, QA), la celule mici de <strong class="hi">2-3 oameni versatili</strong>.',
    p2: 'Echipe mici, înconjurate de mulți agenți AI, care acoperă cap-coadă analiza, organizarea proiectului și livrarea, sub presiunea clienților de a primi mai multă valoare mai repede.',
  },
  s7: {
    numar: '06',
    eticheta: 'OAMENII TEHNICI',
    titlu: 'Capabilitățile soft pentru oamenii tehnici',
    p1: '<strong class="voce">Florentina</strong> a subliniat că devine tot mai puțin relevant ce tehnologie sau limbaj de programare folosești: diferența o face dacă înțelegi valoarea reală pe care o produce munca ta în business-ul clientului.',
    p2: '<strong class="voce-cald">Rodica</strong> a spus-o tranșant, iar <strong class="voce-cald">Florentina</strong> a confirmat: oamenii tehnici au nevoie să vorbească direct cu clientul și chiar să participe la vânzare. Fără aceste capabilități soft și de relație, riscă să devină irelevanți.',
  },
  s8: {
    numar: '07',
    eticheta: 'ROLUL MANAGERULUI',
    titlu: 'Cum se redefinește rolul managerului',
    sub1: 'Revenirea la managerul <em class="sub-it">hands-on</em>',
    p1: '<strong class="voce">Florentina</strong> și <strong class="voce">Rodica</strong> au adus o tendință tot mai des auzită: revenirea la managerul <em class="term-muted">hands-on</em>, care își suflecă mânecile, folosește agenți ca să își optimizeze munca sau revine spre control când nu vede altă opțiune.',
    sub2: 'Delegare mai mare și munca între organizații',
    p2: '<strong class="voce">Sorina</strong> vede în paralel un alt curent: delegare tot mai mare, pentru că nimeni nu mai poate cuprinde complexitatea atâtor proiecte. Munca managerului se mută din detaliul tehnic în <em class="term">big picture</em>: dinamica dintre organizații, alianțe, influență și a-i ajuta pe oameni să aleagă bătăliile pe care le pot câștiga.',
  },
  s9: {
    numar: '08',
    eticheta: 'RITM GLOBAL & REINVENTARE',
    titlu: 'Ritm global alert și nevoia de reinventare',
    p1: 'Proaspăt întoarsă din Asia (China, Hong Kong), <strong class="voce">Rodica</strong> a adus perspectiva globală, alături de ritmul din Silicon Valley: viteza ultra-alertă e peste tot, dar acolo vine și cu o grijă serioasă pentru longevitate, mișcare și nutriție. Cum am remarcat și <strong class="voce">eu</strong>, avem de unde învăța cum să facem față noului stil.',
    p2a: 'Concluzia rămasă în aer de la <strong class="voce">Rodica</strong> și <strong class="voce">Sorina</strong>: avem cu toții nevoie să ne reinventăm ca să rămânem ',
    p2b: 'prezenți în realitate',
    p2c: ', nu în fanteziile noastre despre ea.',
  },
  s10: {
    numar: '09',
    eticheta: 'ÎNVĂȚARE & COACHING',
    titlu: 'Mai puțin training clasic. Mai mult suport uman.',
    sub1: 'Trainingurile clasice pierd teren',
    p1: '<strong class="voce">Sorina</strong> și <strong class="voce">Rodica</strong> observă că oamenii sunt sătui de trainingurile clasice: prezența scade drastic, iar unele organizații au trecut complet la <em class="term">learning by doing</em>, direct pe cazuistica reală.',
    sub2: 'Coaching în intervenții scurte și suport uman',
    p2: '<strong class="voce-cald">Rodica</strong> vede coachingul și mai relevant, dar în alt format: intervenții scurte (<strong class="ore-warm">1-2 ore</strong>), recurente pe obiectivele reale ale echipei, plus companii globale care angajează coachi interni full-time. <strong class="voce-cald">Sorina</strong> a rezumat nevoia reală: <strong class="ecou-uman">suport uman</strong>, un spațiu să îți calibrezi gândirea, ambiguitatea, presiunea, <em class="term-warm">manage up</em>-ul, influența și limitele.',
  },
};

// În Inter Tight, „I” și „l” arată identic; adăugăm serife fine pe „I” din „AI”.
const aiIT = s => s.replace(/\bAI\b/g, 'A<span class="ai-i">I</span>');

// Câmpul luminos glisează discret de-a lungul celor 10 slide-uri (rece sus-stânga → cald jos-dreapta).
const MESH = [
  // 1 Copertă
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
  // 4 Slide 03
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
  // 7 Slide 06 (Oamenii tehnici)
  `radial-gradient(58% 64% at 10% 8%, ${C.cer} 0%, transparent 70%),
   radial-gradient(54% 54% at 78% 4%, ${C.cerDeschis} 0%, transparent 70%),
   radial-gradient(56% 58% at 22% 84%, ${C.lavanda} 0%, transparent 70%),
   radial-gradient(58% 62% at 90% 64%, ${C.piersica} 0%, transparent 70%),
   radial-gradient(48% 54% at 98% 98%, ${C.portocaliu} 0%, transparent 72%), ${C.baza}`,
  // 8 Slide 07
  `radial-gradient(62% 64% at 12% 8%, ${C.cer} 0%, transparent 70%),
   radial-gradient(54% 54% at 82% 6%, ${C.cerDeschis} 0%, transparent 70%),
   radial-gradient(56% 58% at 20% 82%, ${C.lavanda} 0%, transparent 70%),
   radial-gradient(56% 62% at 90% 68%, ${C.piersica} 0%, transparent 70%),
   radial-gradient(48% 54% at 98% 96%, ${C.portocaliu} 0%, transparent 72%), ${C.baza}`,
  // 9 Slide 08
  `radial-gradient(58% 62% at 6% 12%, ${C.cer} 0%, transparent 70%),
   radial-gradient(52% 52% at 66% 2%, ${C.cerDeschis} 0%, transparent 70%),
   radial-gradient(56% 58% at 26% 86%, ${C.lavanda} 0%, transparent 70%),
   radial-gradient(60% 64% at 88% 58%, ${C.piersica} 0%, transparent 70%),
   radial-gradient(50% 56% at 98% 98%, ${C.portocaliu} 0%, transparent 72%), ${C.baza}`,
  // 10 Slide 09 (cald și senin, ultimul slide al deck-ului)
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
  padding:52px 62px 40px;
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

/* Antet consistent pentru slide-urile 01–09 */
.antet{flex:none}
.eyebrow-row{display:flex;align-items:center;gap:14px}
.eyebrow-num{
  display:inline-flex;align-items:center;justify-content:center;
  min-width:48px;height:38px;padding:0 13px;border-radius:999px;
  background:${C.aiBg};border:1px solid rgb(43 68 184 / .18);
  font:600 21px/1 "Inter Tight",sans-serif;letter-spacing:.08em;color:${C.accent};
  font-variant-numeric:tabular-nums;
}
.eyebrow{
  font:600 22px/1 "Inter Tight",sans-serif;
  letter-spacing:.18em;text-transform:uppercase;color:${C.accent};
}
.titlu{
  margin-top:16px;
  font:300 62px/1.08 Sora,sans-serif;
  letter-spacing:-.03em;color:${C.text};
  text-wrap:balance;
}
.titlu .t-it{font-style:italic;color:${C.accent}}

/* Corp central: distribuție armonioasă fără goluri mari sus/jos */
.corp{
  flex:1;min-height:0;
  display:flex;flex-direction:column;justify-content:space-evenly;gap:20px;
  padding:14px 0 14px;
}

/* Paragraf principal mare, ușor de citit pe mobil */
.lead{
  font:400 30px/1.36 "Inter Tight",sans-serif;
  color:${C.text};
  text-wrap:pretty;
}
.lead em.term{font-style:italic;color:${C.accent};font-weight:500}
.lead em.term-muted{font-style:italic;color:${C.muted};font-weight:500}
.lead strong.hi{font-weight:600;color:${C.text}}

/* Bloc de concluzie / al doilea bloc cu bară verticală */
.miez{
  flex:none;
  padding:20px 0 20px 26px;
  border-top:1px solid rgb(20 22 31 / .09);
  position:relative;
}
.miez::before{
  content:"";position:absolute;left:0;top:22px;bottom:22px;width:4.5px;border-radius:99px;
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
  font:400 29.5px/1.36 "Inter Tight",sans-serif;
  letter-spacing:-.005em;color:${C.text};
}
.miez p.corp-inter .voce{font-weight:600}
.miez em.term{font-style:italic;color:${C.accent};font-weight:500}

/* Footer discret și consistent pe toate cele 10 slide-uri (neutru, dedicat comunității) */
.footer{
  flex:none;
  padding-top:20px;
  border-top:1px solid rgb(20 22 31 / .09);
  display:flex;align-items:center;justify-content:space-between;gap:18px;
}
.marca{display:flex;align-items:baseline;gap:8px;white-space:nowrap;font:500 21px/1 "Inter Tight",sans-serif;color:${C.muted}}
.marca .com-nume{color:${C.text};font-weight:500}

.progres{display:flex;align-items:center;gap:14px;flex:none}
.segmente{display:flex;align-items:center;gap:5px}
.seg{height:6px;width:10px;border-radius:99px;background:rgb(20 22 31 / .12)}
.seg.trecut{background:rgb(43 68 184 / .32)}
.seg.activ{width:26px;background:${C.accent}}
.pagina{font:600 20px/1 "Inter Tight",sans-serif;color:${C.muted};font-variant-numeric:tabular-nums;white-space:nowrap}
`;

const footerHtml = (nr) => {
  const segs = Array.from({ length: TOTAL }, (_, i) => {
    const cls = i + 1 === nr ? 'seg activ' : i + 1 < nr ? 'seg trecut' : 'seg';
    return `<i class="${cls}"></i>`;
  }).join('');
  const stanga = nr === 1
    ? `<span>${CONTINUT.copertaFooter}</span>`
    : `<span>${CONTINUT.comunitatePrefix}</span><span class="com-nume">${CONTINUT.comunitateNume}</span>`;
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
  <h1 class="titlu">${s.titlu}</h1>
</header>`;

// ─── SLIDE 1 · Copertă (fără emblemă de brand, scris mare) ───────────────────
const slide1 = () => `<style>${CSS_BAZA(0)}
.card{padding:68px 68px 42px}
.sus{display:flex;justify-content:flex-start;align-items:center}
.badge-top{
  display:inline-flex;align-items:center;
  padding:14px 24px;border-radius:999px;
  background:${C.aiBg};border:1px solid rgb(43 68 184 / .16);
  font:600 20px/1 "Inter Tight",sans-serif;letter-spacing:.14em;text-transform:uppercase;color:${C.accent};
  white-space:nowrap;
}
.eroina-coperta{
  flex:1;display:flex;flex-direction:column;justify-content:center;
  padding:18px 0 18px;
}
.coperta-h1{
  font:200 88px/1.07 Sora,sans-serif;
  letter-spacing:-.035em;color:${C.text};
  text-wrap:balance;
}
.coperta-h1 .lin2{
  display:block;margin-top:12px;
  color:${C.accent};
}
.linie-sora{
  width:132px;height:4.5px;border-radius:99px;margin:48px 0 40px;
  background:linear-gradient(90deg,${C.accent} 0%,${C.cer} 52%,${C.portocaliu} 100%);
}
.coperta-sub{
  max-width:810px;
  font:400 38px/1.38 "Inter Tight",sans-serif;
  color:${C.muted};text-wrap:pretty;
}
.swipe-row{
  flex:none;margin-bottom:26px;
  display:flex;align-items:center;justify-content:space-between;gap:20px;
}
.idei-dots{display:flex;align-items:center;gap:8px}
.idei-dots span{
  display:inline-flex;align-items:center;justify-content:center;
  width:40px;height:40px;border-radius:50%;
  background:${C.panou};border:1px solid rgb(20 22 31 / .08);
  font:600 17px/1 "Inter Tight",sans-serif;color:${C.muted};font-variant-numeric:tabular-nums;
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
      <span>01</span><span>02</span><span>03</span><span>04</span><span>05</span><span>06</span><span>07</span><span>08</span><span>09</span>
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

// ─── SLIDE 2 · 01 Munca emergentă (contrast 100 km/h → 200 km/h) ─────────────
const slide2 = () => {
  const s = CONTINUT.s2;
  return `<style>${CSS_BAZA(1)}
.lead{font-size:30.5px;line-height:1.36}
.viteza-panou{
  background:${C.panou};
  border:1px solid rgb(20 22 31 / .07);
  border-radius:28px;
  padding:32px 40px 28px;
  display:flex;flex-direction:column;gap:20px;
}
.viteza-row{
  display:grid;grid-template-columns:1fr auto 1fr;align-items:center;gap:24px;
}
.v-col{display:flex;flex-direction:column;gap:6px}
.v-col.nou{align-items:flex-end;text-align:right}
.v-val{
  font:200 94px/.94 Sora,sans-serif;letter-spacing:-.045em;
  font-variant-numeric:tabular-nums;
}
.v-val.vechi{color:${C.muted}}
.v-val.nou{color:${C.accent}}
.v-unit{
  font:500 22px/1 "Inter Tight",sans-serif;letter-spacing:.08em;
  text-transform:uppercase;color:${C.muted};
}
.v-col.nou .v-unit{color:${C.accent}}
.v-arrow{display:flex;align-items:center;justify-content:center;padding-top:4px}
.pista-viteza{display:block;width:100%;height:48px}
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

// ─── SLIDE 3 · 02 Paradoxul AI (subtitluri cu sens + 10-12 ore) ──────────────
const slide3 = () => {
  const s = CONTINUT.s3;
  return `<style>${CSS_BAZA(2)}
.titlu{font-size:62px}
.corp{gap:18px}
.card-sub{
  font:400 24px/1.2 Sora,sans-serif;letter-spacing:-.015em;margin-bottom:10px;
}
.poz-card{
  background:${C.aiBg};
  border:1.5px solid rgb(43 68 184 / .16);
  border-radius:26px;
  padding:24px 32px 26px;
}
.poz-card .card-sub{color:${C.accent}}
.poz-card p.txt{
  font:400 27px/1.36 "Inter Tight",sans-serif;color:${C.text};text-wrap:pretty;
}
.poz-card em.term{font-style:italic;color:${C.accent};font-weight:500}

.paradox-bloc{
  display:grid;grid-template-columns:auto 1fr;gap:32px;align-items:center;
  background:${C.panou};
  border:1px solid rgb(20 22 31 / .07);
  border-radius:26px;
  padding:22px 34px;
}
.ore-stat{display:flex;flex-direction:column;gap:5px;padding-right:30px;border-right:1.5px solid rgb(20 22 31 / .09)}
.ore-num{
  font:200 84px/.92 Sora,sans-serif;letter-spacing:-.045em;color:${C.alerta};
  font-variant-numeric:tabular-nums;white-space:nowrap;
}
.ore-lbl{
  font:600 18px/1 "Inter Tight",sans-serif;letter-spacing:.16em;
  text-transform:uppercase;color:${C.human};
}
.benzi{display:flex;flex-direction:column;gap:10px}
.banda-pista{
  position:relative;height:15px;border-radius:999px;
  background:rgb(20 22 31 / .07);overflow:hidden;
}
.banda-fill{position:absolute;top:0;bottom:0;border-radius:999px}
.b1{left:0;width:96%;background:linear-gradient(90deg,${C.cer} 0%,${C.accent} 100%)}
.b2{left:8%;width:92%;background:linear-gradient(90deg,${C.cerDeschis} 0%,${C.lavanda} 100%)}
.b3{left:14%;width:86%;background:linear-gradient(90deg,${C.piersica} 0%,${C.portocaliu} 100%)}
.b4{left:22%;width:78%;background:linear-gradient(90deg,${C.portocaliu} 0%,${C.alerta} 100%)}
.benzi-leg{
  display:flex;justify-content:space-between;
  font:500 17px/1 "Inter Tight",sans-serif;color:${C.muted};
  margin-top:2px;
}

.ecou-card{
  position:relative;
  background:${C.warmBg};
  border:1.5px solid rgb(201 106 30 / .24);
  border-radius:26px;
  padding:24px 34px 26px 42px;
}
.ecou-card::before{
  content:"";position:absolute;left:19px;top:24px;bottom:24px;width:4.5px;border-radius:99px;
  background:${C.portocaliu};
}
.ecou-card .card-sub{color:${C.human}}
.ecou-card p.txt{
  font:400 26.5px/1.36 "Inter Tight",sans-serif;color:${C.text};text-wrap:pretty;
}
.ecou-card .ore{font-weight:600;color:${C.alerta}}
.ecou-card .citat-ecou{
  display:inline;
  font:400 27px/1.38 Sora,sans-serif;
  color:${C.human};
  border-bottom:2.5px solid rgb(242 140 59 / .55);
  padding-bottom:1px;
}
</style>
<div class="card">
  ${antetHtml(s)}
  <div class="corp">
    <div class="poz-card">
      <p class="card-sub">${s.sub1}</p>
      <p class="txt">${s.p1}</p>
    </div>

    <div class="paradox-bloc" aria-hidden="true">
      <div class="ore-stat">
        <span class="ore-num">10-12</span>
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
      <p class="card-sub">${s.sub2}</p>
      <p class="txt">${aiIT(s.p2)}</p>
    </div>
  </div>
  ${footerHtml(3)}
</div>`;
};

// ─── SLIDE 4 · 03 Ritm și grijă de oameni (2 carduri paralele stivuite vertical, soft) ─
const slide4 = () => {
  const s = CONTINUT.s4;
  return `<style>${CSS_BAZA(3)}
.titlu{font-size:60px}
.corp{padding:14px 0 14px;gap:20px}
.stack-card{
  border-radius:26px;
  padding:26px 34px 28px;
  display:flex;flex-direction:column;gap:12px;
}
.stack-card.sc-rece{background:${C.aiBg};border:1.5px solid rgb(43 68 184 / .16)}
.stack-card.sc-cald{background:${C.warmBg};border:1.5px solid rgb(201 106 30 / .22)}
.sc-sub{
  font:400 26px/1.2 Sora,sans-serif;letter-spacing:-.018em;
}
.sc-rece .sc-sub{color:${C.accent}}
.sc-cald .sc-sub{color:${C.human}}
.sc-text{
  font:400 27.5px/1.38 "Inter Tight",sans-serif;color:${C.text};text-wrap:pretty;
}

.punte-card{
  position:relative;
  background:${C.panou};
  border:1.5px solid rgb(20 22 31 / .08);
  border-radius:24px;
  padding:24px 36px 26px 44px;
}
.punte-card::before{
  content:"";position:absolute;left:20px;top:24px;bottom:24px;width:4.5px;border-radius:99px;
  background:linear-gradient(180deg,${C.accent} 0%,${C.portocaliu} 100%);
}
.punte-card p{
  font:300 31px/1.28 Sora,sans-serif;letter-spacing:-.018em;color:${C.text};
  text-wrap:balance;
}
.punte-card .term-warm{font-style:italic;color:${C.human};font-weight:400}
</style>
<div class="card">
  ${antetHtml(s)}
  <div class="corp">
    <div class="stack-card sc-rece">
      <p class="sc-sub">${s.sub1}</p>
      <p class="sc-text">${s.p1}</p>
    </div>

    <div class="stack-card sc-cald">
      <p class="sc-sub">${s.sub2}</p>
      <p class="sc-text">${s.p2}</p>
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
.lead{font-size:29.5px;line-height:1.36}
.grafic-panou{
  background:${C.panou};
  border:1px solid rgb(20 22 31 / .07);
  border-radius:28px;
  padding:20px 30px 16px;
}
.grafic-svg{display:block;width:100%;height:280px}
.miez p.corp-inter{font-size:29.5px;line-height:1.36}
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

        <line x1="44" y1="282" x2="764" y2="282" stroke="rgb(20 22 31 / .12)" stroke-width="1.5"/>
        <line x1="44" y1="204" x2="764" y2="204" stroke="rgb(20 22 31 / .06)" stroke-width="1.2" stroke-dasharray="5 8"/>
        <line x1="44" y1="126" x2="764" y2="126" stroke="rgb(20 22 31 / .06)" stroke-width="1.2" stroke-dasharray="5 8"/>
        <line x1="44" y1="48"  x2="764" y2="48"  stroke="rgb(20 22 31 / .06)" stroke-width="1.2" stroke-dasharray="5 8"/>

        <path d="M52 264 C 235 246, 395 160, 554 52 L 554 216 C 395 230, 235 252, 52 264 Z" fill="url(#g-gap)"/>
        <path d="M52 264 C 235 246, 395 160, 554 52" stroke="url(#g-ai-curve)" stroke-width="5" stroke-linecap="round"/>
        <path d="M52 264 C 235 252, 395 230, 554 216" stroke="url(#g-um-curve)" stroke-width="5" stroke-linecap="round"/>

        <circle cx="52" cy="264" r="7" fill="#FFFFFF" stroke="${C.muted}" stroke-width="3"/>
        <circle cx="554" cy="52" r="9" fill="${C.accent}" stroke="#FFFFFF" stroke-width="3"/>
        <circle cx="554" cy="216" r="9" fill="${C.human}" stroke="#FFFFFF" stroke-width="3"/>

        <line x1="554" y1="72" x2="554" y2="196" stroke="${C.alerta}" stroke-width="2" stroke-dasharray="5 5"/>
        <path d="M548 80 L554 70 L560 80" stroke="${C.alerta}" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/>
        <path d="M548 188 L554 198 L560 188" stroke="${C.alerta}" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/>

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

// ─── SLIDE 6 · 05 Forma echipelor (echipe mari cu roluri separate → celulă 2–3 + agenți AI) ─
const slide6 = () => {
  const s = CONTINUT.s6;
  return `<style>${CSS_BAZA(5)}
.lead{font-size:30px;line-height:1.36}
.celula-panou{
  background:${C.panou};
  border:1px solid rgb(20 22 31 / .07);
  border-radius:28px;
  padding:22px 30px;
  display:grid;grid-template-columns:.88fr auto 1.12fr;align-items:center;gap:20px;
}
.roluri-box{
  display:flex;flex-direction:column;gap:14px;align-items:center;
}
.roluri-grid{
  display:grid;grid-template-columns:1fr 1fr;gap:12px;width:100%;
}
.rol-chip{
  display:flex;align-items:center;justify-content:center;
  padding:20px 14px;border-radius:16px;
  background:#FFFFFF;border:1.5px dashed rgb(71 74 88 / .26);
  font:500 22px/1 "Inter Tight",sans-serif;color:${C.muted};
}
.roluri-cap{
  font:500 18px/1.2 "Inter Tight",sans-serif;color:${C.muted};text-align:center;
}
.celula-arrow{display:flex;align-items:center;justify-content:center}
.celula-svg{display:block;width:100%;height:262px}
.miez p.corp-inter{font-size:30px;line-height:1.36}
</style>
<div class="card">
  ${antetHtml(s)}
  <div class="corp">
    <p class="lead">${s.p1}</p>

    <div class="celula-panou" aria-hidden="true">
      <div class="roluri-box">
        <div class="roluri-grid">
          <div class="rol-chip">PM</div>
          <div class="rol-chip">BA</div>
          <div class="rol-chip">Dev</div>
          <div class="rol-chip">QA</div>
        </div>
        <span class="roluri-cap">echipe mari · roluri separate</span>
      </div>

      <div class="celula-arrow">
        <svg width="56" height="36" viewBox="0 0 58 36" fill="none">
          <defs>
            <linearGradient id="g-c-arr" x1="4" y1="18" x2="54" y2="18" gradientUnits="userSpaceOnUse">
              <stop offset="0%" stop-color="${C.muted}" stop-opacity=".45"/>
              <stop offset="100%" stop-color="${C.accent}"/>
            </linearGradient>
          </defs>
          <path d="M4 18h46m-11-10 13 10-13 10" stroke="url(#g-c-arr)" stroke-width="3.2" stroke-linecap="round" stroke-linejoin="round"/>
        </svg>
      </div>

      <svg class="celula-svg" viewBox="0 0 430 286" fill="none">
        <defs>
          <radialGradient id="g-celula" cx="50%" cy="50%" r="50%">
            <stop offset="0%" stop-color="${C.piersica}" stop-opacity=".28"/>
            <stop offset="65%" stop-color="${C.lavanda}" stop-opacity=".14"/>
            <stop offset="100%" stop-color="${C.cerDeschis}" stop-opacity="0"/>
          </radialGradient>
        </defs>

        <circle cx="215" cy="124" r="112" fill="url(#g-celula)"/>
        <circle cx="215" cy="124" r="98" stroke="rgb(43 68 184 / .18)" stroke-width="1.5" stroke-dasharray="5 7"/>
        <circle cx="215" cy="124" r="58" fill="#FFFFFF" fill-opacity=".90" stroke="rgb(201 106 30 / .30)" stroke-width="2"/>

        <line x1="215" y1="66"  x2="215" y2="26" stroke="rgb(43 68 184 / .28)" stroke-width="1.6"/>
        <line x1="265" y1="95"  x2="303" y2="73" stroke="rgb(43 68 184 / .28)" stroke-width="1.6"/>
        <line x1="265" y1="153" x2="303" y2="175" stroke="rgb(43 68 184 / .28)" stroke-width="1.6"/>
        <line x1="165" y1="95"  x2="127" y2="73" stroke="rgb(43 68 184 / .28)" stroke-width="1.6"/>
        <line x1="165" y1="153" x2="127" y2="175" stroke="rgb(43 68 184 / .28)" stroke-width="1.6"/>

        <circle cx="215" cy="100" r="15" fill="${C.portocaliu}" stroke="#FFFFFF" stroke-width="3"/>
        <circle cx="191" cy="141" r="15" fill="${C.human}" stroke="#FFFFFF" stroke-width="3"/>
        <circle cx="239" cy="141" r="15" fill="${C.piersica}" stroke="${C.human}" stroke-width="2.5"/>

        <rect x="203" y="12"  width="24" height="24" rx="7" fill="${C.aiBg}" stroke="${C.accent}" stroke-width="2.2"/>
        <rect x="293" y="61"  width="24" height="24" rx="7" fill="${C.aiBg}" stroke="${C.accent}" stroke-width="2.2"/>
        <rect x="293" y="164" width="24" height="24" rx="7" fill="${C.aiBg}" stroke="${C.accent}" stroke-width="2.2"/>
        <rect x="113" y="61"  width="24" height="24" rx="7" fill="${C.aiBg}" stroke="${C.accent}" stroke-width="2.2"/>
        <rect x="113" y="164" width="24" height="24" rx="7" fill="${C.aiBg}" stroke="${C.accent}" stroke-width="2.2"/>

        <circle cx="54" cy="268" r="6" fill="${C.portocaliu}"/>
        <text x="68" y="274" fill="${C.muted}" font-family="Inter Tight,sans-serif" font-weight="500" font-size="18">2-3 oameni versatili</text>
        <rect x="258" y="261" width="13" height="13" rx="4" fill="${C.aiBg}" stroke="${C.accent}" stroke-width="2"/>
        <text x="279" y="274" fill="${C.muted}" font-family="Inter Tight,sans-serif" font-weight="500" font-size="18">agenți AI</text>
      </svg>
    </div>
  </div>

  <div class="miez">
    <p class="corp-inter">${aiIT(s.p2)}</p>
  </div>
  ${footerHtml(6)}
</div>`;
};

// ─── SLIDE 7 · 06 Oamenii tehnici (doar execuție tehnică → 3 direcții soft) ──
const slide7 = () => {
  const s = CONTINUT.s7;
  return `<style>${CSS_BAZA(6)}
.lead{font-size:30px;line-height:1.36}
.soft-wrap{
  display:grid;grid-template-columns:.78fr auto 1.22fr;align-items:stretch;gap:20px;
}
.exec-card{
  background:${C.panou};
  border:1.5px dashed rgb(71 74 88 / .24);
  border-radius:26px;
  padding:30px 28px;
  display:flex;flex-direction:column;justify-content:center;align-items:flex-start;gap:18px;
}
.exec-label{
  font:400 26px/1.28 "Inter Tight",sans-serif;color:${C.muted};
}
.soft-arrow{display:flex;align-items:center;justify-content:center}
.dir-col{
  display:flex;flex-direction:column;justify-content:space-between;gap:14px;
}
.dir-item{
  display:flex;align-items:center;gap:16px;
  padding:20px 26px;border-radius:20px;
  font:500 26px/1.2 "Inter Tight",sans-serif;color:${C.text};
}
.dir-item.di1{background:${C.aiBg};border:1.5px solid rgb(43 68 184 / .18)}
.dir-item.di2{background:${C.panou};border:1.5px solid rgb(79 163 240 / .30)}
.dir-item.di3{background:${C.warmBg};border:1.5px solid rgb(201 106 30 / .24)}
.dir-bar{width:5px;height:30px;border-radius:99px;flex:none}
.di1 .dir-bar{background:${C.accent}}
.di2 .dir-bar{background:${C.cer}}
.di3 .dir-bar{background:${C.portocaliu}}
.miez p.corp-inter{font-size:29.5px;line-height:1.36}
</style>
<div class="card">
  ${antetHtml(s)}
  <div class="corp">
    <p class="lead">${s.p1}</p>

    <div class="soft-wrap" aria-hidden="true">
      <div class="exec-card">
        <svg width="64" height="44" viewBox="0 0 64 44" fill="none">
          <path d="M22 10 L8 22 L22 34" stroke="${C.muted}" stroke-width="3" stroke-linecap="round" stroke-linejoin="round" opacity=".65"/>
          <path d="M42 10 L56 22 L42 34" stroke="${C.muted}" stroke-width="3" stroke-linecap="round" stroke-linejoin="round" opacity=".65"/>
          <line x1="36" y1="6" x2="28" y2="38" stroke="${C.muted}" stroke-width="2.5" stroke-linecap="round" opacity=".45"/>
        </svg>
        <p class="exec-label">doar execuție<br>tehnică</p>
      </div>

      <div class="soft-arrow">
        <svg width="56" height="36" viewBox="0 0 58 36" fill="none">
          <defs>
            <linearGradient id="g-s-arr" x1="4" y1="18" x2="54" y2="18" gradientUnits="userSpaceOnUse">
              <stop offset="0%" stop-color="${C.muted}" stop-opacity=".45"/>
              <stop offset="55%" stop-color="${C.accent}"/>
              <stop offset="100%" stop-color="${C.portocaliu}"/>
            </linearGradient>
          </defs>
          <path d="M4 18h46m-11-10 13 10-13 10" stroke="url(#g-s-arr)" stroke-width="3.2" stroke-linecap="round" stroke-linejoin="round"/>
        </svg>
      </div>

      <div class="dir-col">
        <div class="dir-item di1"><i class="dir-bar"></i><span>înțelegerea business-ului</span></div>
        <div class="dir-item di2"><i class="dir-bar"></i><span>dialog direct cu clientul</span></div>
        <div class="dir-item di3"><i class="dir-bar"></i><span>participare la vânzare</span></div>
      </div>
    </div>
  </div>

  <div class="miez cald">
    <p class="corp-inter">${s.p2}</p>
  </div>
  ${footerHtml(7)}
</div>`;
};

// ─── SLIDE 8 · 07 Rolul managerului (2 carduri paralele stivuite vertical, soft) ─
const slide8 = () => {
  const s = CONTINUT.s8;
  return `<style>${CSS_BAZA(7)}
.titlu{font-size:62px}
.corp{padding:16px 0 16px;gap:24px}
.mgr-card{
  border-radius:28px;
  padding:32px 36px 34px;
  display:flex;flex-direction:column;gap:14px;
}
.mgr-card.mc-neutru{background:${C.panou};border:1.5px solid rgb(20 22 31 / .08)}
.mgr-card.mc-rece{background:${C.aiBg};border:1.5px solid rgb(43 68 184 / .18)}
.mc-sub{
  font:400 27px/1.2 Sora,sans-serif;letter-spacing:-.018em;color:${C.text};
}
.mc-rece .mc-sub{color:${C.accent}}
.mc-sub .sub-it{font-style:italic;color:${C.accent}}
.mc-text{
  font:400 28px/1.38 "Inter Tight",sans-serif;color:${C.text};text-wrap:pretty;
}
.mc-text em.term{font-style:italic;color:${C.accent};font-weight:500}
.mc-text em.term-muted{font-style:italic;color:${C.muted};font-weight:500}
.bp-pills{
  display:flex;flex-wrap:wrap;gap:10px;margin-top:6px;
}
.bp-pills span{
  padding:9px 16px;border-radius:999px;
  background:#FFFFFF;border:1px solid rgb(43 68 184 / .16);
  font:500 20px/1 "Inter Tight",sans-serif;color:${C.text};
}
</style>
<div class="card">
  ${antetHtml(s)}
  <div class="corp">
    <div class="mgr-card mc-neutru">
      <p class="mc-sub">${s.sub1}</p>
      <p class="mc-text">${s.p1}</p>
    </div>

    <div class="mgr-card mc-rece">
      <p class="mc-sub">${s.sub2}</p>
      <p class="mc-text">${s.p2}</p>
      <div class="bp-pills" aria-hidden="true">
        <span>dinamica dintre organizații</span>
        <span>alianțe</span>
        <span>influență</span>
      </div>
    </div>
  </div>
  ${footerHtml(8)}
</div>`;
};

// ─── SLIDE 9 · 08 Ritm global & reinventare (editorial aerisit + accent final) ─
const slide9 = () => {
  const s = CONTINUT.s9;
  return `<style>${CSS_BAZA(8)}
.titlu{font-size:64px}
.corp{gap:24px;padding:16px 0 16px}
.meridian-wrap{padding:4px 0 0}
.meridian-svg{display:block;width:100%;height:106px}
.lead-global{
  font:400 29.5px/1.38 "Inter Tight",sans-serif;color:${C.text};
  text-wrap:pretty;
}
.editorial-card{
  position:relative;
  background:linear-gradient(135deg, ${C.panou} 0%, ${C.warmBg} 100%);
  border:1.5px solid rgb(43 68 184 / .14);
  border-radius:30px;
  padding:38px 44px 40px 50px;
}
.editorial-card::before{
  content:"";position:absolute;left:22px;top:38px;bottom:38px;width:5px;border-radius:99px;
  background:linear-gradient(180deg,${C.accent} 0%,${C.cer} 52%,${C.portocaliu} 100%);
}
.editorial-card p{
  font:300 38px/1.30 Sora,sans-serif;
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
  ${footerHtml(9)}
</div>`;
};

// ─── SLIDE 10 · 09 Învățare & coaching (subtitluri cu sens + 1-2 ore) ────────
const slide10 = () => {
  const s = CONTINUT.s10;
  return `<style>${CSS_BAZA(9)}
.corp{gap:22px;padding:16px 0 16px}
.banda-lbd{
  background:${C.aiBg};
  border:1.5px solid rgb(43 68 184 / .18);
  border-radius:28px;
  padding:28px 34px;
  display:flex;flex-direction:column;gap:12px;
}
.banda-sub{
  font:400 25px/1.2 Sora,sans-serif;letter-spacing:-.018em;
}
.banda-lbd .banda-sub{color:${C.accent}}
.banda-lbd p.txt{font:400 28.5px/1.36 "Inter Tight",sans-serif;color:${C.text};text-wrap:pretty}
.banda-lbd em.term{font-style:italic;color:${C.accent};font-weight:500}

.banda-coach{
  background:${C.warmBg};
  border:1.5px solid rgb(201 106 30 / .24);
  border-radius:30px;
  padding:32px 34px 32px;
  display:grid;grid-template-columns:192px 1fr;gap:26px;align-items:center;
}
.coach-ritm{
  display:flex;flex-direction:column;gap:12px;
  padding-right:22px;border-right:1.5px solid rgb(201 106 30 / .22);
}
.coach-num{
  font:200 88px/.92 Sora,sans-serif;letter-spacing:-.045em;color:${C.human};
  font-variant-numeric:tabular-nums;
}
.coach-unit{
  font:600 18px/1.25 "Inter Tight",sans-serif;letter-spacing:.14em;
  text-transform:uppercase;color:${C.human};
}
.puls-svg{display:block;width:100%;height:26px;margin-top:2px}
.coach-txt{display:flex;flex-direction:column;gap:12px}
.coach-txt .banda-sub{color:${C.human};font-size:24px}
.coach-txt p.txt{
  font:400 26.5px/1.36 "Inter Tight",sans-serif;color:${C.text};text-wrap:pretty;
}
.coach-txt .ore-warm{font-weight:600;color:${C.human}}
.coach-txt .term-warm{font-style:italic;color:${C.human};font-weight:500}
.coach-txt .ecou-uman{
  font:500 27px/1.36 Sora,sans-serif;color:${C.human};
  border-bottom:2px solid rgb(242 140 59 / .48);
  padding-bottom:1px;
}
</style>
<div class="card">
  ${antetHtml(s)}
  <div class="corp">
    <div class="banda-lbd">
      <p class="banda-sub">${s.sub1}</p>
      <p class="txt">${s.p1}</p>
    </div>

    <div class="banda-coach">
      <div class="coach-ritm" aria-hidden="true">
        <span class="coach-num">1-2</span>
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
        <p class="banda-sub">${s.sub2}</p>
        <p class="txt">${s.p2}</p>
      </div>
    </div>
  </div>
  ${footerHtml(10)}
</div>`;
};

const SLIDES = [
  ['slide-01-coperta', '01 · Copertă', slide1],
  ['slide-02-munca-emergenta', '02 · Munca emergentă', slide2],
  ['slide-03-paradoxul-ai', '03 · Paradoxul AI', slide3],
  ['slide-04-valul-si-grija', '04 · Ritm și grijă de oameni', slide4],
  ['slide-05-decalajul', '05 · Decalajul de adaptare', slide5],
  ['slide-06-forma-echipelor', '06 · Forma echipelor', slide6],
  ['slide-07-capabilitati-soft', '07 · Oamenii tehnici', slide7],
  ['slide-08-rolul-managerului', '08 · Rolul managerului', slide8],
  ['slide-09-ritm-global', '09 · Ritm global & reinventare', slide9],
  ['slide-10-invatare-coaching', '10 · Învățare & coaching', slide10],
];

// Verificări automate pe fiecare slide: fonturi, diacritice, zero em-dash, zero branding, overflow, margini, coliziuni blocuri și footer.
const VERIF_JS = `(() => {
  const out = [];
  if (!document.fonts.check('200 40px Sora') || !document.fonts.check('500 22px "Inter Tight"')) out.push('font lipsă');
  if (/[\\u015E\\u015F\\u0162\\u0163]/.test(document.body.textContent)) out.push('diacritică cu sedilă');
  if (/—/.test(document.body.textContent)) out.push('em-dash (—) interzis');
  if (/bemore|learning studio|alexandru molea/i.test(document.body.textContent)) out.push('branding interzis în slide');
  const card = document.querySelector('.card');
  const cr = card.getBoundingClientRect();
  if (card.scrollHeight > card.clientHeight + 2) out.push('card overflow vertical: ' + card.scrollHeight + '>' + card.clientHeight);
  if (card.scrollWidth > card.clientWidth + 2) out.push('card overflow orizontal');
  const els = [...document.querySelectorAll('h1,p,span,footer,.stack-card,.mgr-card,.ecou-card,.poz-card,.punte-card,.editorial-card,.viteza-panou,.paradox-bloc,.grafic-panou,.celula-panou,.soft-wrap,.banda-lbd,.banda-coach')].filter(e => {
    const cs = getComputedStyle(e);
    return cs.display !== 'none' && e.getBoundingClientRect().width > 0;
  });
  for (const el of els) {
    if (el.classList.contains('ai-i') || el.classList.contains('seg')) continue;
    const r = el.getBoundingClientRect();
    if (r.left < cr.left + 24 || r.right > cr.right - 24 || r.top < cr.top + 22 || r.bottom > cr.bottom - 18) {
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

// Verificare statică internă la pornire (v5: zero em-dash, subtitluri cu sens, zero sedile, zero branding BEMORE sau Alexandru Molea).
const GRID_HEADER_TITLE = 'Carousel LinkedIn · Comunitatea „Echipe Înalt Performante”: 9 idei în era AI';
const GRID_HEADER_RIGHT = '10 slide-uri · 1080×1350 (4:5)';
(() => {
  const flat = JSON.stringify(CONTINUT);
  if (/—/.test(flat) || /—/.test(GRID_HEADER_TITLE)) throw new Error('Em-dash (—) interzis!');
  const obligatorii = [
    'Decembrie 2026',
    '„Echipe Înalt Performante”',
    'COMUNITATEA „ECHIPE ÎNALT PERFORMANTE”',
    '9 idei și perspective care m-au inspirat după conversația noastră din decembrie.',
    'iar rolurile se așază din mers, ca niște inițiative antreprenoriale în interiorul companiilor.',
    'Entuziasm și confort cu incertitudinea',
    'Oboseala de după un an de viteză',
    '10-12 ore',
    '„Anul viitor, vreau să am și eu o viață”',
    'RITM ȘI GRIJĂ DE OAMENI',
    'Să prinzi valul, fără să pierzi oamenii',
    'Soluțiile apar când oamenii simt problema',
    'Grija proactivă față de energia echipei',
    'Suntem totuși oameni, nu',
    'DECALAJUL DE ADAPTARE',
    '(PM, business analyst, developer, QA)',
    '2-3 oameni versatili',
    'Capabilitățile soft pentru oamenii tehnici',
    'Cum se redefinește rolul managerului',
    'Revenirea la managerul',
    'Delegare mai mare și munca între organizații',
    'Ritm global alert și nevoia de reinventare',
    'Trainingurile clasice pierd teren',
    'Coaching în intervenții scurte și suport uman',
    '1-2 ore',
    'manage up',
  ];
  const interzise = ['la anul vreau și o viață', 'Cum ținem și rezultatele', 'Echipe performante', 'limpede', '8 idei', 'Două perspective care coexistă', 'Perspectiva Sorinei', 'ÎNVĂȚARE ÎN PRACTICĂ'];
  for (const s of obligatorii) if (!flat.includes(s)) throw new Error('Lipsă text obligatoriu v5 în CONTINUT: ' + s);
  for (const s of interzise) if (flat.includes(s)) throw new Error('Text vechi/interzis în CONTINUT: ' + s);
  if (/[\u015E\u015F\u0162\u0163]/.test(flat)) throw new Error('Diacritică cu sedilă în CONTINUT');
  for (const [nume, , fn] of SLIDES) {
    const html = fn();
    if (/—/.test(html)) throw new Error('Em-dash (—) interzis în HTML: ' + nume);
    if (/bemore|learning studio|alexandru molea/i.test(html)) throw new Error('Branding interzis în HTML: ' + nume);
    if (/class="lentila"/i.test(html)) throw new Error('Emblemă BEMORE rămasă în: ' + nume);
  }
  if (/bemore|learning studio|alexandru molea/i.test(GRID_HEADER_TITLE + GRID_HEADER_RIGHT)) throw new Error('Branding interzis în headerul grilei');
})();

const tmp = mkdtempSync(join(tmpdir(), 'carusel-comunitate-'));
const br = await launch({ port: 9371 });

try {
  // 1. Curățăm orice slide-*.png vechi din folder ca să nu rămână fișiere orfane de la vechea numerotare
  for (const f of readdirSync(HERE)) {
    if (/^slide-.*\.png$/.test(f)) rmSync(join(HERE, f), { force: true });
  }

  // 2. Randarea celor 10 PNG-uri 1080×1350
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
    await br.send('Target.closeTarget', { targetId: p.targetId });
  }

  // 3. PDF multi-pagină (10 pagini exact 1080×1350 = 4:5)
  const pagini = SLIDES.map(([n]) => join(HERE, `${n}.png`));
  const fPdf = join(tmp, 'carusel.html');
  writeFileSync(fPdf, `<!doctype html><html><head><meta charset="utf-8"><style>
    @page{margin:0;size:${W / 96}in ${H / 96}in}
    *{margin:0;padding:0;box-sizing:border-box}
    html,body{width:100%;height:100%;background:#FFFFFF}
    img{display:block;width:100vw;height:100vh;object-fit:cover;break-after:page;page-break-after:always}
    img:last-child{break-after:auto;page-break-after:auto}
  </style></head><body>${pagini.map(s => `<img src="${pathToFileURL(s).href}" alt="">`).join('')}</body></html>`);
  const outPdf = join(HERE, 'carusel-comunitate-echipe-performante-2026-12.pdf');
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
  console.log('PDF'.padEnd(32), pagini.length + ' pagini', (statSync(outPdf).size / 1048576).toFixed(2) + ' MB');

  // 4. Planșa de ansamblu 5×2 (previzualizare-grid.png)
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
    .cap{display:flex;justify-content:space-between;align-items:baseline;gap:20px;padding-bottom:22px;border-bottom:1.5px solid rgb(20 22 31 / .10)}
    .cap h1{font:300 32px/1 Sora,sans-serif;letter-spacing:-.025em;color:${C.text};white-space:nowrap}
    .cap p{font:500 21px/1 "Inter Tight",sans-serif;color:${C.muted};white-space:nowrap}
    .rand{display:grid;grid-template-columns:repeat(5, 412px);justify-content:space-between}
    .tile{width:412px;display:flex;flex-direction:column;align-items:center;gap:12px}
    .tile img{display:block;width:412px;height:515px;border-radius:14px;box-shadow:0 18px 40px -20px rgb(20 22 31 / .28),0 0 0 1px rgb(20 22 31 / .08)}
    .tile figcaption{font:500 19px/1 "Inter Tight",sans-serif;color:${C.muted};letter-spacing:.015em}
  </style></head><body>
    <header class="cap">
      <h1>${GRID_HEADER_TITLE}</h1>
      <p>${GRID_HEADER_RIGHT}</p>
    </header>
    <section class="rand">${SLIDES.slice(0, 5).map(item).join('')}</section>
    <section class="rand">${SLIDES.slice(5, 10).map(item).join('')}</section>
  </body></html>`);
  const pGrid = await br.open(pathToFileURL(fGrid).href);
  await br.send('Emulation.setDeviceMetricsOverride', { width: GW, height: GH, deviceScaleFactor: 1, mobile: false }, pGrid.sessionId);
  await br.evaluate(pGrid, 'Promise.all([document.fonts.ready,...[...document.images].map(i => i.complete ? Promise.resolve() : new Promise(r => { i.onload = i.onerror = r; }))]).then(()=>new Promise(r=>setTimeout(r,300)))');
  const outGrid = join(HERE, 'previzualizare-grid.png');
  await br.screenshot(pGrid, outGrid);
  console.log('previzualizare-grid.png'.padEnd(32), 'OK', Math.round(statSync(outGrid).size / 1024) + ' KB');
  await br.send('Target.closeTarget', { targetId: pGrid.targetId });

  // 5. Verificare obligatorie cu --force-dark-mode (D-107): Chrome separat, fără fișiere reziduale în repo
  for (const testSlide of ['slide-01-coperta', 'slide-07-capabilitati-soft']) {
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
