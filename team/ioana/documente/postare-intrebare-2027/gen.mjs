// Postare LinkedIn: Întrebare de final de an (2026 → 2027) — 2 variante 1080×1350 (4:5) + comparatie.png + verificare --force-dark-mode.
// Autor vizual: Ioana (2026-12-13). Text exact: Alex.
// Brand: BEMORE Learning Studio (D-057, D-098, D-107) — linia Lumină, Sora + Inter Tight, fără bleumarin închis, color-scheme: light.
// Rulare din rădăcina repo-ului:  node team/ioana/documente/postare-intrebare-2027/gen.mjs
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
  human: '#8A4A14',
  warmBg: '#FDF3EC',
  hartieCalda: '#FDF6F0',
  hartieMargine: '#F3E9E2',
  aiBg: '#EEF3FD',
};

// Cuvintele exacte ale lui Alex — nu se rescriu și nu se scurtează.
const TEXT_ALEX = {
  lead: 'Poate o întrebare utilă la final de an ar fi de data asta:',
  q1: 'Ce a mers deja bine pentru tine în 2026?',
  q2: 'Din ce ai vrea să faci mai mult în 2027?',
};

const MARCA = {
  autor: 'Alexandru Molea',
  studio: 'BEMORE',
  sub: 'Learning Studio',
  site: 'alexandrumolea.com',
};

const FONTS_CSS = `
@font-face{font-family:Sora;src:url(${F('sora/files/sora-latin-wght-normal.woff2')}) format('woff2');font-weight:100 800}
@font-face{font-family:Sora;src:url(${F('sora/files/sora-latin-ext-wght-normal.woff2')}) format('woff2');font-weight:100 800;unicode-range:U+0100-024F,U+0259,U+1E00-1EFF}
@font-face{font-family:"Inter Tight";src:url(${F('inter-tight/files/inter-tight-latin-wght-normal.woff2')}) format('woff2');font-weight:100 900}
@font-face{font-family:"Inter Tight";src:url(${F('inter-tight/files/inter-tight-latin-ext-wght-normal.woff2')}) format('woff2');font-weight:100 900;unicode-range:U+0100-024F,U+0259,U+1E00-1EFF}
`;

const CSS_COMUN = `
${FONTS_CSS}
:root{color-scheme:light}
*{box-sizing:border-box;margin:0;padding:0}
html,body{width:${W}px;height:${H}px;overflow:hidden;color-scheme:light;background:${C.baza}}
body{
  position:relative;
  color:${C.text};
  font-family:"Inter Tight",-apple-system,sans-serif;
  -webkit-font-smoothing:antialiased;
  font-feature-settings:"ss01" 0;
}
body::after{
  content:"";position:absolute;inset:0;
  background:${GRAIN};opacity:.24;mix-blend-mode:overlay;
  pointer-events:none;z-index:20;
}
.footer{
  flex:none;
  padding-top:24px;
  display:flex;align-items:center;justify-content:space-between;gap:20px;
}
.marca{display:flex;align-items:center;gap:14px;white-space:nowrap}
.punct{
  width:15px;height:15px;border-radius:50%;flex:none;
  background:${C.portocaliu};box-shadow:0 0 0 2px ${C.punctInel};
}
.marca-txt{display:flex;align-items:baseline;gap:9px;font:500 20px/1 "Inter Tight",sans-serif;color:${C.muted}}
.marca-txt .autor{color:${C.text};font-weight:500}
.marca-txt .sep{color:rgb(20 22 31 / .26)}
.marca-txt .bm{font:400 17px/1 Sora,sans-serif;letter-spacing:.14em;color:${C.text}}
.marca-txt .ls{font:500 19px/1 "Inter Tight",sans-serif;color:${C.muted}}
.site-url{font:500 20px/1 "Inter Tight",sans-serif;color:${C.accent};white-space:nowrap}
`;

const footerHtml = () => `<footer class="footer">
  <div class="marca">
    <span class="punct" aria-hidden="true"></span>
    <span class="marca-txt">
      <span class="autor">${MARCA.autor}</span>
      <span class="sep">·</span>
      <span class="bm">${MARCA.studio}</span>
      <span class="ls">${MARCA.sub}</span>
    </span>
  </div>
  <span class="site-url">${MARCA.site}</span>
</footer>`;

// ─── VARIANTA A · Afișul / Întrebarea (recomandată) ──────────────────────────
// Câmp de lumină BEMORE + card Liquid Glass alb + puntea grafică 2026 → 2027.
const variantaA = () => `<style>${CSS_COMUN}
body{
  background:
    radial-gradient(62% 66% at 6% 8%, ${C.cer} 0%, transparent 70%),
    radial-gradient(54% 52% at 74% 2%, ${C.cerDeschis} 0%, transparent 70%),
    radial-gradient(56% 58% at 22% 86%, ${C.lavanda} 0%, transparent 70%),
    radial-gradient(58% 62% at 90% 60%, ${C.piersica} 0%, transparent 70%),
    radial-gradient(48% 54% at 98% 98%, ${C.portocaliu} 0%, transparent 72%),
    ${C.baza};
}
.card{
  position:absolute;inset:44px;z-index:2;
  padding:64px 72px 48px;
  border-radius:42px;
  background:rgb(255 255 255 / .92);
  -webkit-backdrop-filter:blur(28px) saturate(1.4);
  backdrop-filter:blur(28px) saturate(1.4);
  border:1.5px solid rgb(255 255 255 / .90);
  box-shadow:
    inset 0 1.5px 0 #FFFFFF,
    inset 0 -1px 0 rgb(255 255 255 / .45),
    0 32px 72px -36px rgb(43 68 184 / .24);
  display:flex;flex-direction:column;
}
.antet{flex:none;display:flex;align-items:center;justify-content:space-between;gap:20px}
.eyebrow-pill{
  display:inline-flex;align-items:center;gap:12px;
  padding:12px 22px;border-radius:999px;
  background:${C.aiBg};border:1px solid rgb(43 68 184 / .16);
  font:600 19px/1 "Inter Tight",sans-serif;letter-spacing:.17em;text-transform:uppercase;
  color:${C.accent};font-variant-numeric:tabular-nums;
}
.corp{
  flex:1;min-height:0;
  display:flex;flex-direction:column;justify-content:center;
  padding:24px 0 28px;
}
.lead{
  max-width:740px;
  font:400 34px/1.38 "Inter Tight",sans-serif;
  color:${C.muted};
  text-wrap:balance;
}
.q1{
  margin-top:42px;
  font:300 56px/1.18 Sora,sans-serif;
  letter-spacing:-.025em;color:${C.text};
  text-wrap:balance;
}
.q1 .hl-2026{
  white-space:nowrap;
  background-image:linear-gradient(transparent 78%, rgb(242 140 59 / .38) 78%, rgb(242 140 59 / .38) 95%, transparent 95%);
  padding:0 2px;
}

.punte-wrap{
  margin:46px 0 46px;
  width:100%;
}
.punte-svg{display:block;width:100%;height:102px;overflow:visible}

.q2{
  font:300 66px/1.12 Sora,sans-serif;
  letter-spacing:-.03em;color:${C.text};
  text-wrap:balance;
}
.q2 .hl-2027{color:${C.accent}}
.footer{border-top:1px solid rgb(20 22 31 / .09)}
</style>
<div class="card">
  <header class="antet">
    <span class="eyebrow-pill">FINAL DE AN · 2026 → 2027</span>
  </header>

  <main class="corp">
    <p class="lead">${TEXT_ALEX.lead}</p>

    <p class="q1">Ce <span class="hl-2026">a mers deja bine</span> pentru tine în 2026?</p>

    <div class="punte-wrap" aria-hidden="true">
      <svg class="punte-svg" viewBox="0 0 848 102" fill="none">
        <defs>
          <linearGradient id="punte-linie" x1="36" y1="54" x2="812" y2="34" gradientUnits="userSpaceOnUse">
            <stop offset="0%" stop-color="${C.portocaliu}"/>
            <stop offset="36%" stop-color="${C.piersica}"/>
            <stop offset="62%" stop-color="${C.lavanda}"/>
            <stop offset="82%" stop-color="${C.cer}"/>
            <stop offset="100%" stop-color="${C.accent}"/>
          </linearGradient>
          <linearGradient id="punte-ecou" x1="120" y1="54" x2="812" y2="20" gradientUnits="userSpaceOnUse">
            <stop offset="0%" stop-color="${C.portocaliu}" stop-opacity="0"/>
            <stop offset="48%" stop-color="${C.cer}" stop-opacity=".42"/>
            <stop offset="100%" stop-color="${C.accent}" stop-opacity=".62"/>
          </linearGradient>
        </defs>
        <!-- Linie de reper discretă -->
        <line x1="36" y1="54" x2="812" y2="54" stroke="rgb(20 22 31 / .09)" stroke-width="1.5" stroke-dasharray="5 8"/>
        <!-- Ecouri fine de expansiune spre 2027 („mai mult”) -->
        <path d="M 48 54 C 290 52, 540 16, 800 18" stroke="url(#punte-ecou)" stroke-width="1.6" stroke-linecap="round"/>
        <path d="M 48 54 C 310 54, 560 44, 800 50" stroke="url(#punte-ecou)" stroke-width="1.3" stroke-linecap="round" opacity=".6"/>
        <!-- Firul principal: de la ce a mers bine în 2026 spre mai mult în 2027 -->
        <path d="M 48 54 C 280 54, 520 34, 800 34" stroke="url(#punte-linie)" stroke-width="4" stroke-linecap="round"/>
        <!-- Nod 2026 (cald, trăit deja) -->
        <circle cx="36" cy="54" r="22" fill="${C.warmBg}"/>
        <circle cx="36" cy="54" r="10" fill="${C.portocaliu}" stroke="${C.punctInel}" stroke-width="2.4"/>
        <text x="36" y="96" text-anchor="middle" fill="${C.human}" font-family="'Inter Tight', sans-serif" font-size="19" font-weight="600" letter-spacing="1.6">2026</text>
        <!-- Nod 2027 (deschis, luminos) -->
        <circle cx="812" cy="34" r="24" fill="${C.aiBg}"/>
        <circle cx="812" cy="34" r="14" fill="#FFFFFF" stroke="${C.cer}" stroke-width="2.6"/>
        <circle cx="812" cy="34" r="6.5" fill="${C.accent}"/>
        <text x="812" y="96" text-anchor="middle" fill="${C.accent}" font-family="'Inter Tight', sans-serif" font-size="19" font-weight="600" letter-spacing="1.6">2027</text>
      </svg>
    </div>

    <h1 class="q2">Din ce ai vrea să faci <span class="hl-2027">mai mult în 2027</span>?</h1>
  </main>

  ${footerHtml()}
</div>`;

// ─── VARIANTA B · Caietul / Reflecția ────────────────────────────────────────
// Suprafață caldă BEMORE (#FDF6F0), bandă subțire de lumină sus, pereche editorială 2027 / 2026 cu linii de jurnal.
const variantaB = () => `<style>${CSS_COMUN}
body{
  background:
    radial-gradient(56% 58% at 6% 10%, rgb(143 211 247 / .52) 0%, transparent 68%),
    radial-gradient(52% 54% at 18% 92%, rgb(183 166 234 / .42) 0%, transparent 68%),
    radial-gradient(64% 64% at 92% 48%, rgb(247 183 154 / .64) 0%, transparent 70%),
    radial-gradient(50% 54% at 98% 98%, rgb(242 140 59 / .44) 0%, transparent 72%),
    ${C.hartieMargine};
}
.card{
  position:absolute;inset:36px;z-index:2;
  padding:66px 70px 46px;
  border-radius:34px;
  overflow:hidden;
  background:${C.hartieCalda};
  border:1.5px solid rgb(201 106 30 / .18);
  box-shadow:
    inset 0 1px 0 #FFFFFF,
    0 30px 70px -36px rgb(138 74 20 / .24);
  display:flex;flex-direction:column;
}
.card::before{
  content:"";position:absolute;top:0;left:0;right:0;height:10px;
  background:linear-gradient(90deg, ${C.cer} 0%, ${C.lavanda} 44%, ${C.piersica} 74%, ${C.portocaliu} 100%);
}
.antet-b{
  flex:none;
  display:flex;align-items:baseline;justify-content:space-between;gap:20px;
  padding-bottom:24px;
  border-bottom:1px solid rgb(138 74 20 / .18);
}
.eyebrow-b{
  font:600 18px/1 "Inter Tight",sans-serif;
  letter-spacing:.2em;text-transform:uppercase;
  color:${C.human};
}
.an-sus{
  font:500 19px/1 "Inter Tight",sans-serif;
  letter-spacing:.12em;color:${C.muted};
  font-variant-numeric:tabular-nums;
}
.corp-b{
  flex:1;min-height:0;
  display:flex;flex-direction:column;justify-content:center;gap:38px;
  padding:22px 0 20px;
}
.lead-b{
  max-width:740px;
  font:400 33px/1.38 "Inter Tight",sans-serif;
  color:${C.muted};
  text-wrap:balance;
}
.pereche{
  display:flex;flex-direction:column;
}
.bloc-q{
  display:grid;
  grid-template-columns:152px 1fr;
  column-gap:32px;
  align-items:start;
  padding:34px 0;
  border-top:1px solid rgb(138 74 20 / .18);
}
.bloc-q.q-2027{
  border-bottom:1px solid rgb(138 74 20 / .18);
}
.an-col{
  display:flex;flex-direction:column;gap:14px;
  padding-top:6px;
}
.an-num{
  font:200 46px/1 Sora,sans-serif;
  letter-spacing:-.035em;
  font-variant-numeric:tabular-nums;
}
.q-2027 .an-num{color:${C.accent}}
.q-2026 .an-num{color:${C.human}}
.an-linie{
  width:42px;height:3.5px;border-radius:99px;
}
.q-2027 .an-linie{background:linear-gradient(90deg, ${C.accent} 0%, ${C.cer} 100%)}
.q-2026 .an-linie{background:linear-gradient(90deg, ${C.portocaliu} 0%, ${C.piersica} 100%)}

.q-txt{
  font:300 54px/1.15 Sora,sans-serif;
  letter-spacing:-.025em;color:${C.text};
  text-wrap:balance;
}
.q-txt .acc-albastru{color:${C.accent}}
.q-txt .acc-cald{color:${C.human}}

.linii-caiet{
  margin-left:184px;
  display:flex;flex-direction:column;gap:42px;
  padding-top:10px;
}
.linie-scris{
  position:relative;
  height:1px;
  background:rgb(138 74 20 / .16);
}
.linie-scris.prima::before{
  content:"";position:absolute;left:-26px;top:-4px;
  width:9px;height:9px;border-radius:50%;
  background:${C.portocaliu};box-shadow:0 0 0 1.5px ${C.punctInel};
}
.footer{border-top:1px solid rgb(138 74 20 / .18)}
.site-url{color:${C.human}}
</style>
<div class="card">
  <header class="antet-b">
    <span class="eyebrow-b">REFLECȚIE DE FINAL DE AN</span>
    <span class="an-sus">2026 → 2027</span>
  </header>

  <main class="corp-b">
    <p class="lead-b">${TEXT_ALEX.lead}</p>

    <div class="pereche">
      <section class="bloc-q q-2026">
        <div class="an-col" aria-hidden="true">
          <span class="an-num">2026</span>
          <i class="an-linie"></i>
        </div>
        <p class="q-txt">Ce <span class="acc-cald">a mers deja bine</span> pentru tine în 2026?</p>
      </section>

      <section class="bloc-q q-2027">
        <div class="an-col" aria-hidden="true">
          <span class="an-num">2027</span>
          <i class="an-linie"></i>
        </div>
        <h1 class="q-txt">Din ce ai vrea să faci <span class="acc-albastru">mai mult</span> în 2027?</h1>
      </section>
    </div>

    <div class="linii-caiet" aria-hidden="true">
      <div class="linie-scris prima"></div>
      <div class="linie-scris"></div>
      <div class="linie-scris"></div>
    </div>
  </main>

  ${footerHtml()}
</div>`;

const VARIANTE = [
  ['a-afisul', 'A · Afișul / Întrebarea (ales de Alex) — Liquid Glass, puntea 2026 → 2027', variantaA],
  ['b-reflectia', 'B · Caietul / Reflecția — hârtie caldă BEMORE, pereche 2026 / 2027', variantaB],
];

// Verificări automate pe fiecare variantă: fonturi, diacritice, text verbatim, overflow, margini, suprapuneri.
const VERIF_JS = `(() => {
  const out = [];
  if (!document.fonts.check('300 48px Sora') || !document.fonts.check('500 20px "Inter Tight"')) {
    out.push('font lipsă');
  }
  const txt = document.body.textContent.replace(/\\s+/g, ' ').trim();
  if (/[\\u015E\\u015F\\u0162\\u0163]/.test(txt)) out.push('diacritică cu sedilă');

  const necesare = ${JSON.stringify([TEXT_ALEX.lead, TEXT_ALEX.q1, TEXT_ALEX.q2])};
  for (const fraza of necesare) {
    if (!txt.includes(fraza)) out.push('lipsește/modificat textul lui Alex: ' + fraza);
  }
  if (txt.indexOf(necesare[1]) > txt.indexOf(necesare[2])) {
    out.push('ordinea întrebărilor nu e 2026 → 2027');
  }

  const card = document.querySelector('.card');
  const cr = card.getBoundingClientRect();
  if (card.scrollHeight > card.clientHeight + 2) out.push('card overflow vertical: ' + card.scrollHeight + '>' + card.clientHeight);
  if (card.scrollWidth > card.clientWidth + 2) out.push('card overflow orizontal: ' + card.scrollWidth + '>' + card.clientWidth);
  if (document.body.scrollHeight > window.innerHeight + 2) out.push('body overflow vertical');
  if (document.body.scrollWidth > window.innerWidth + 2) out.push('body overflow orizontal');

  const els = [...document.querySelectorAll('h1,p,span,footer,header,section,svg')].filter(e => {
    const cs = getComputedStyle(e);
    return cs.display !== 'none' && e.getBoundingClientRect().width > 0;
  });
  for (const el of els) {
    if (el.classList.contains('punct')) continue;
    const r = el.getBoundingClientRect();
    if (r.left < cr.left + 26 || r.right > cr.right - 26 || r.top < cr.top + 22 || r.bottom > cr.bottom - 20) {
      out.push('aproape de marginea cardului: ' + (el.className || el.tagName) + ' ' + el.textContent.trim().slice(0, 28));
    }
    if (el.tagName === 'P' || el.tagName === 'H1') {
      if (el.scrollWidth > el.clientWidth + 2) out.push('text tăiat orizontal: ' + el.textContent.trim().slice(0, 28));
    }
  }

  // Suprapuneri între copiii direcți ai .card
  const checkOverlap = (list, label) => {
    for (let i = 0; i < list.length; i++) {
      for (let j = i + 1; j < list.length; j++) {
        const [na, a] = list[i], [nb, b] = list[j];
        if (a.bottom > b.top + 1 && b.bottom > a.top + 1 && a.right > b.left + 1 && b.right > a.left + 1) {
          out.push('suprapunere ' + label + ': ' + na + ' / ' + nb);
        }
      }
    }
  };
  checkOverlap([...card.children].map(c => [c.className || c.tagName, c.getBoundingClientRect()]), 'card');
  const main = card.querySelector('main');
  if (main) {
    checkOverlap([...main.children].map(c => [c.className || c.tagName, c.getBoundingClientRect()]), 'main');
  }
  for (const bloc of document.querySelectorAll('.bloc-q')) {
    checkOverlap([...bloc.children].map(c => [c.className || c.tagName, c.getBoundingClientRect()]), 'bloc-q');
  }

  return out;
})()`;

const tmp = mkdtempSync(join(tmpdir(), 'postare-intrebare-2027-'));
const br = await launch({ port: 9371 });

try {
  // 1. Randarea celor 2 variante 1080×1350
  for (const [nume, , fn] of VARIANTE) {
    const f = join(tmp, `${nume}.html`);
    writeFileSync(
      f,
      `<!doctype html><html lang="ro"><head><meta charset="utf-8"><meta name="color-scheme" content="light"></head><body>${fn()}</body></html>`
    );
    const p = await br.open(pathToFileURL(f).href);
    await br.send('Emulation.setEmulatedMedia', { features: [{ name: 'prefers-color-scheme', value: 'light' }] }, p.sessionId);
    await br.send('Emulation.setDeviceMetricsOverride', { width: W, height: H, deviceScaleFactor: 1, mobile: false }, p.sessionId);
    await br.evaluate(p, 'document.fonts.ready.then(()=>new Promise(r=>setTimeout(r,450)))');
    const errs = await br.evaluate(p, VERIF_JS);
    const outPng = join(HERE, `${nume}.png`);
    await br.screenshot(p, outPng);
    console.log(`${nume}.png`.padEnd(28), errs.length ? errs : 'OK', Math.round(statSync(outPng).size / 1024) + ' KB');
  }

  // 2. Planșa de comparație (comparatie.png — ambele una lângă alta, pe fundal neutru deschis)
  const CW = 2240;
  const CH = 1520;
  const fCmp = join(tmp, 'comparatie.html');
  const tile = ([n, lbl]) => `<figure class="tile">
    <img src="${pathToFileURL(join(HERE, `${n}.png`)).href}" alt="${lbl}">
    <figcaption>${lbl}</figcaption>
  </figure>`;
  writeFileSync(fCmp, `<!doctype html><html lang="ro"><head><meta charset="utf-8"><meta name="color-scheme" content="light"><style>
    ${FONTS_CSS}
    :root{color-scheme:light}
    *{box-sizing:border-box;margin:0;padding:0}
    html,body{width:${CW}px;height:${CH}px;overflow:hidden;background:#ECEAF2;color:${C.text};font-family:"Inter Tight",sans-serif;-webkit-font-smoothing:antialiased}
    body{padding:48px 68px 46px;display:flex;flex-direction:column;justify-content:space-between}
    .cap{display:flex;justify-content:space-between;align-items:baseline;padding-bottom:24px;border-bottom:1.5px solid rgb(20 22 31 / .10)}
    .cap h1{font:300 38px/1 Sora,sans-serif;letter-spacing:-.025em;color:${C.text}}
    .cap p{font:500 22px/1 "Inter Tight",sans-serif;color:${C.muted}}
    .rand{display:flex;justify-content:center;align-items:flex-start;gap:64px;padding-top:12px}
    .tile{width:980px;display:flex;flex-direction:column;align-items:center;gap:20px}
    .tile img{display:block;width:980px;height:1225px;border-radius:20px;box-shadow:0 28px 60px -26px rgb(20 22 31 / .28),0 0 0 1px rgb(20 22 31 / .08)}
    .tile figcaption{font:500 22px/1.2 "Inter Tight",sans-serif;color:${C.text};letter-spacing:.01em;text-align:center}
  </style></head><body>
    <header class="cap">
      <h1>Postare LinkedIn · Întrebare de final de an (2026 → 2027)</h1>
      <p>BEMORE Learning Studio · 2 variante · 1080×1350 (4:5)</p>
    </header>
    <section class="rand">${VARIANTE.map(tile).join('')}</section>
  </body></html>`);
  const pCmpSheet = await br.open(pathToFileURL(fCmp).href);
  await br.send('Emulation.setDeviceMetricsOverride', { width: CW, height: CH, deviceScaleFactor: 1, mobile: false }, pCmpSheet.sessionId);
  await br.evaluate(pCmpSheet, 'Promise.all([document.fonts.ready,...[...document.images].map(i=>i.decode())]).then(()=>new Promise(r=>setTimeout(r,300)))');
  const outCmp = join(HERE, 'comparatie.png');
  await br.screenshot(pCmpSheet, outCmp);
  console.log('comparatie.png'.padEnd(28), 'OK', Math.round(statSync(outCmp).size / 1024) + ' KB');

  // 3. Verificare obligatorie --force-dark-mode (D-107) pe AMBELE variante, via data:image/png;base64,...
  const pCheck = await br.open('about:blank');
  for (const [nume] of VARIANTE) {
    const fDark = join(tmp, `${nume}.html`);
    const darkPng = join(tmp, `dark-${nume}.png`);
    await new Promise((res, rej) => {
      const ch = spawn('/Applications/Google Chrome.app/Contents/MacOS/Google Chrome', [
        '--headless=new', '--force-dark-mode', '--no-first-run', '--no-default-browser-check',
        `--user-data-dir=${join(tmp, `prof-dark-${nume}`)}`,
        `--window-size=${W},${H}`,
        `--screenshot=${darkPng}`,
        pathToFileURL(fDark).href,
      ], { stdio: 'ignore' });
      ch.on('exit', c => (c === 0 ? res() : rej(new Error(`Chrome --force-dark-mode (${nume}) exit ${c}`))));
    });

    const b64Light = 'data:image/png;base64,' + readFileSync(join(HERE, `${nume}.png`)).toString('base64');
    const b64Dark = 'data:image/png;base64,' + readFileSync(darkPng).toString('base64');
    const darkCheck = await br.evaluate(pCheck, `(async()=>{
      const load = src => new Promise((r,j)=>{const i=new Image();i.onload=()=>r(i);i.onerror=j;i.src=src;});
      const [a, b] = await Promise.all([load(${JSON.stringify(b64Light)}), load(${JSON.stringify(b64Dark)})]);
      const sample = img => {
        const c = document.createElement('canvas'); c.width = img.width; c.height = img.height;
        const g = c.getContext('2d'); g.drawImage(img, 0, 0);
        const px = (x, y) => { const d = g.getImageData(x, y, 1, 1).data; return [d[0], d[1], d[2]]; };
        // Eșantionăm zone curate de fundal interior (fără text) + un colț exterior
        const probe = [px(880, 140), px(540, 220), px(900, 1180)];
        probe.sort((u, v) => (v[0] + v[1] + v[2]) - (u[0] + u[1] + u[2]));
        return { card: probe[0], col: px(12, 12) };
      };
      return { light: sample(a), forceDark: sample(b) };
    })()`);

    const diffCard = Math.abs(darkCheck.light.card[0] - darkCheck.forceDark.card[0])
      + Math.abs(darkCheck.light.card[1] - darkCheck.forceDark.card[1])
      + Math.abs(darkCheck.light.card[2] - darkCheck.forceDark.card[2]);
    const lumDark = Math.round((darkCheck.forceDark.card[0] + darkCheck.forceDark.card[1] + darkCheck.forceDark.card[2]) / 3);
    const ok = diffCard < 18 && lumDark > 225;
    console.log(
      (`--force-dark ${nume}`).padEnd(28),
      ok ? 'OK (rămâne Lumină)' : 'ATENȚIE: S-A ÎNTUNECAT!',
      JSON.stringify(darkCheck)
    );
  }
} finally {
  br.close();
  rmSync(tmp, { recursive: true, force: true });
}
