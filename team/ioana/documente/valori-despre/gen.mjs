// Ioana, 2026-12-17: mock-up-ul „Alte valori importante pentru mine” pe pagina Despre.
// Alex (17.12): cele trei cărți (Rezultate, Colaborare, Umanitate) RĂMÂN, cu mișcarea lor: „acela este outcome-ul oricărei intervenții”.
// Lista nouă e un bloc separat, cu titlul „Alte valori importante pentru mine”.
// Pornește de la pagina Despre LIVE (https://alexandrumolea.com/despre/) și schimbă doar secțiunea misiunii.
// Rulare:  node gen.mjs            → mock-v1.html
//          node gen.mjs --capturi  → și capturile din capturi/ (Chrome headless, plus testul --force-dark-mode)
// Mock-ul citește CSS-ul, fonturile și poza de pe site-ul live (are nevoie de internet).
// Variantele: mock-v1.html#a (recomandată) și #b. Cu „-cap” în hash (#a-cap) dispare comutatorul și pachetul stă pe loc.
import { writeFileSync, mkdirSync, mkdtempSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { spawn } from 'node:child_process';
import { tmpdir } from 'node:os';

const AICI = dirname(fileURLToPath(import.meta.url));
const SITE = 'https://alexandrumolea.com';

// Datele, exact cum le propun în content/despre.md (spec-v1.md). Textele sunt ale lui Alex (17.12), doar cu majusculă și punct.
const ALTE = {
  titlu: 'Alte valori importante pentru mine',
  lista: [
    { nume: 'Innovation', text: 'Te poți baza pe faptul că îmi place să găsesc soluții la situații deosebite.' },
    { nume: 'Continuous Learning', text: '' }, // propoziția o cerem de la Alex; gol = nu apare
    { nume: 'Autenticitate', text: 'Spun ce gândesc și încerc să mă păstrez în armonie cu ceilalți.' },
    { nume: 'Încredere & Respect', text: 'Am foarte multă încredere în oameni și în intențiile lor și îmi doresc să transmit asta în lume pentru a ne ajuta să fim mai buni unii cu ceilalți.' },
  ],
};
const LEDE_NOU = 'Coaching pentru echipe, grupuri și oameni.'; // Alex, 17.12 (în locul „Construiesc unelte…”), ca pagina să arate cum va fi

const esc = s => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
const textP = v => (v.text || '').trim() ? `<p>${esc(v.text.trim())}</p>` : '';
const items = ALTE.lista.map(v => `<li><b>${esc(v.nume)}</b>${textP(v)}</li>`).join('');

// A · În cardul misiunii: un rând nou sub misiune și cărți, pe toată lățimea.
const blocA = `<div class="alte"><h3 id="alteH">${esc(ALTE.titlu)}</h3><ul aria-labelledby="alteH">${items}</ul></div>`;
// B · Card propriu, imediat după misiune: titlul în stânga, valorile 2 × 2 în dreapta.
const sectiuneB = `<section class="alte-b w glass-read" aria-labelledby="alteBH">
  <h2 id="alteBH">${esc(ALTE.titlu)}</h2>
  <ul>${items}</ul>
</section>`;

const CSS = `
/* ===== mock: comutatorul de variante (nu intră pe site) ===== */
.mk-sw{position:fixed;left:50%;bottom:18px;z-index:50;transform:translateX(-50%);display:flex;gap:6px;padding:6px;border-radius:999px;background:rgb(255 255 255 / .93);box-shadow:0 0 0 1px rgb(20 22 31 / .12),0 14px 30px -14px rgb(43 68 184 / .5);font:500 16px/1 var(--sans)}
.mk-sw a{display:flex;align-items:center;min-height:44px;padding:0 16px;border-radius:999px;color:var(--text);text-decoration:none;white-space:nowrap}
.mk-sw a[aria-current="true"]{background:var(--pressed-bg);color:var(--pressed-fg)}
.mk-cap .mk-sw{display:none}
html[data-v="a"] .doar-b,html[data-v="b"] .doar-a{display:none!important}

/* ===== comun: un element = semn mic + nume + propoziție. Semnul e același pentru toate (gradientul Sora, ca inelul orbitei),
   ca să nu pară legendă pentru cărți: cărțile sunt outcome-ul, lista e altceva. ===== */
.despre .alte ul,.despre .alte-b ul{list-style:none;margin:0;padding:0;display:grid}
.despre .alte li,.despre .alte-b li{position:relative;padding-left:24px}
.despre .alte li::before,.despre .alte-b li::before{content:"";position:absolute;left:0;width:12px;height:12px;border-radius:50%;background:linear-gradient(135deg,var(--cer),var(--lavanda) 55%,var(--piersica));box-shadow:0 0 0 1px rgb(var(--text-rgb) / .2)}
.despre .alte b,.despre .alte-b b{display:block;font-weight:600;line-height:1.3}

/* ===== A · În cardul misiunii ===== */
.despre .mission .alte{grid-column:1 / -1;padding-top:22px;border-top:1px solid var(--line)}
.despre .alte h3{margin:0 0 16px;font:500 13px/1.35 var(--sans);letter-spacing:.16em;text-transform:uppercase;color:var(--accent)}
.despre .alte ul{grid-template-columns:repeat(4,minmax(0,1fr));gap:20px 32px}
.despre .alte li::before{top:6px}
.despre .alte b{font-size:19px}
.despre .mission .alte p{margin:6px 0 0;font-size:17px;line-height:1.55}
@media (min-width:1100px){.despre .mission:has(.alte){row-gap:26px}}
@media (max-width:1099px){.despre .alte ul{grid-template-columns:repeat(2,minmax(0,1fr))}}
@media (max-width:760px){.despre .mission .alte{margin-top:4px;padding-top:18px}.despre .alte ul{grid-template-columns:1fr;gap:16px}.despre .alte b{font-size:18px}}

/* ===== B · Card propriu ===== */
.despre .alte-b{display:grid;gap:14px;padding:24px 20px}
.despre .alte-b h2{margin:0}
.despre .alte-b ul{grid-template-columns:repeat(2,minmax(0,1fr));gap:0 36px}
.despre .alte-b li{padding:16px 0 16px 24px;border-top:1px solid var(--line)}
.despre .alte-b li::before{top:23px}
.despre .alte-b b{font-size:20px}
.despre .alte-b p{margin:6px 0 0;font-size:17px;line-height:1.55}
@media (min-width:1100px){.despre .alte-b{grid-template-columns:minmax(0,1fr) minmax(0,2fr);gap:48px;align-items:start;padding:36px 40px 32px 56px}.despre .alte-b h2{max-width:12ch}}
@media (min-width:761px) and (max-width:1099px){.despre .alte-b{padding:32px 36px}}
@media (max-width:760px){.despre .alte-b ul{grid-template-columns:1fr}.despre .alte-b b{font-size:18px}}

/* capturi: pachetul stă pe loc, la unghiul de repaus */
.mk-cap .despre .deck{animation:none!important;transform:rotateY(-26deg)}
.mk-cap .despre .comet{display:none}
`;

const JS = `
(() => {
  const h = location.hash.slice(1), root = document.documentElement;
  root.dataset.v = h.startsWith('b') ? 'b' : 'a';
  if (h.includes('cap')) root.classList.add('mk-cap');
  document.querySelectorAll('.mk-sw a').forEach(a => a.setAttribute('aria-current', String(a.dataset.v === root.dataset.v)));
  addEventListener('hashchange', () => location.reload());
})();
`;

const r = await fetch(`${SITE}/despre/`);
if (!r.ok) throw new Error(`Nu pot citi pagina live: ${r.status}`);
let html = await r.text();

html = html
  .replace(/<meta http-equiv="Content-Security-Policy"[^>]*>\n?/, '')
  .replace(/(href|src)="\/(?!\/)/g, `$1="${SITE}/`)
  // datele de contact nu intră în repo-ul public: scot capsula și panoul Contact
  .replace(/<button class="capsula[\s\S]*?<\/button><div class="contact[\s\S]*?\n<\/div>\n/, '')
  .replace(/<button class="btn ghost" type="button" popovertarget="contact">[^<]*<\/button>/, '')
  .replace(/<p class="lede">[^<]*<\/p>/, `<p class="lede">${esc(LEDE_NOU)}</p>`)
  .replace('<title>Despre mine · Alex</title>', '<title>Alte valori pe Despre · mock-up v1 (Ioana)</title>');

const m = html.match(/<section class="mission w glass-read"[\s\S]*?<\/section>/);
if (!m) throw new Error('Nu găsesc secțiunea misiunii în pagina live');
const misiune = m[0];
const A = misiune.replace('<section class="mission w glass-read"', '<section class="mission w glass-read doar-a"').replace(/<\/section>$/, `  ${blocA}\n</section>`);
const B = `${misiune.replace('<section class="mission w glass-read"', '<section class="mission w glass-read doar-b"').replace('id="misiuneH"', 'id="misiuneBH"').replace('aria-labelledby="misiuneH"', 'aria-labelledby="misiuneBH"')}
${sectiuneB.replace('class="alte-b', 'class="alte-b doar-b')}`;
html = html.replace(misiune, `${A}\n${B}`);

const sw = `<nav class="mk-sw" aria-label="Variantele mock-up-ului"><a href="#a" data-v="a">A · În cardul misiunii</a><a href="#b" data-v="b">B · Card propriu</a></nav>`;
html = html
  .replace('</head>', `<style>${CSS}</style>\n</head>`)
  .replace('</main>', `</main>\n${sw}`)
  .replace('</body>', `<script>${JS}</script>\n</body>`);

const OUT = join(AICI, 'mock-v1.html');
writeFileSync(OUT, html);
console.log('scris', OUT);

if (process.argv.includes('--capturi')) {
  const { launch } = await import('../../../../curs/teste/cdp.mjs');
  const dir = join(AICI, 'capturi'); mkdirSync(dir, { recursive: true });
  const c = await launch({ port: 9347 });
  const url = h => `file://${OUT}#${h}`;
  const shot = async (h, w, file, sel) => {
    const p = await c.open('about:blank');
    await c.send('Emulation.setDeviceMetricsOverride', { width: w, height: w < 500 ? 812 : 900, deviceScaleFactor: w < 500 ? 2 : 1, mobile: w < 500 }, p.sessionId);
    await c.send('Page.navigate', { url: url(h) }, p.sessionId);
    await new Promise(r => setTimeout(r, 2500));
    await c.evaluate(p, 'document.fonts.ready.then(() => true)');
    const info = await c.evaluate(p, `(() => {
      const de = document.documentElement, out = [];
      if (de.scrollWidth > de.clientWidth) out.push('overflow orizontal: ' + (de.scrollWidth - de.clientWidth) + 'px');
      document.querySelectorAll('.despre .alte li, .despre .alte-b li').forEach(el => { if (el.offsetParent && el.getBoundingClientRect().right > de.clientWidth) out.push('iese din ecran: ' + el.textContent.slice(0, 30)); });
      return out;
    })()`);
    let clip;
    if (sel) {
      const b = await c.evaluate(p, `(() => { const els = [...document.querySelectorAll(${JSON.stringify(sel)})].filter(e => e.offsetParent); const rs = els.map(e => e.getBoundingClientRect()); const top = Math.min(...rs.map(r => r.top)) + scrollY, bot = Math.max(...rs.map(r => r.bottom)) + scrollY; return { top, bot }; })()`);
      clip = { x: 0, y: Math.max(0, b.top - 16), width: w, height: b.bot - b.top + 32, scale: 1 };
    } else {
      const H = await c.evaluate(p, 'document.documentElement.scrollHeight');
      clip = { x: 0, y: 0, width: w, height: H, scale: 1 };
    }
    const { data } = await c.send('Page.captureScreenshot', { format: 'png', clip, captureBeyondViewport: true }, p.sessionId);
    writeFileSync(join(dir, file), Buffer.from(data, 'base64'));
    console.log(file, info.length ? info.join('; ') : 'ok');
  };
  try {
    await shot('a-cap', 1440, 'a-desktop.png');
    await shot('a-cap', 1440, 'a-desktop-detaliu.png', '.doar-a.mission');
    await shot('a-cap', 375, 'a-375.png');
    await shot('a-cap', 375, 'a-375-detaliu.png', '.doar-a.mission');
    await shot('b-cap', 1440, 'b-desktop.png');
    await shot('b-cap', 1440, 'b-desktop-detaliu.png', '.doar-b');
    await shot('b-cap', 375, 'b-375.png');
    await shot('b-cap', 375, 'b-375-detaliu.png', '.alte-b');
  } finally { c.close(); }
  // testul fără mod întunecat: --force-dark-mode, ca pe Mac-ul lui Alex
  for (const v of ['a', 'b']) {
    await new Promise((res, rej) => {
      const ch = spawn('/Applications/Google Chrome.app/Contents/MacOS/Google Chrome', ['--headless=new', '--force-dark-mode', `--user-data-dir=${mkdtempSync(join(tmpdir(), 'dark-'))}`, '--hide-scrollbars', '--window-size=1440,1400', '--virtual-time-budget=4000', `--screenshot=${join(dir, `${v}-force-dark-mode.png`)}`, url(`${v}-cap`)], { stdio: 'ignore' });
      ch.on('exit', code => code === 0 ? res() : rej(new Error('force-dark-mode ' + code)));
    });
    console.log(`${v}-force-dark-mode.png ok`);
  }
}
