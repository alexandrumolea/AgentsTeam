// v7 (Ioana, 2026-12-11): recomandarea spre Solution Surfers, mai vizibilă.
// Alex: „Aș vrea să fie puțin mai bine evidențiat pe pagină, află mai multe despre cursurile de coaching aici.
// Acum este prea discret. Vreau să se resimtă ca o recomandare și ca o legătură relevantă.”
// Pornește de la pagina LIVE (v6, construită de site/build.mjs), nu de la generatoarele vechi: textul lui Alex rămâne exact cel de pe site.
// Rulare: OUT=<folder> node site/build.mjs, apoi: node gen-v7.mjs <folder>/real-time-insights/solution-surfers-modulul-3/index.html <folder>/assets
// Scrie v7-a-modulul-3.html, v7-b-modulul-3.html și copiază în assets/ CSS-ul și scriptul live (instantaneu), plus portretul.
import { readFileSync, writeFileSync, copyFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
const AICI = dirname(fileURLToPath(import.meta.url));
const RADACINA = join(AICI, '../../../../..');
const [PAG = join(RADACINA, 'site/dist/real-time-insights/solution-surfers-modulul-3/index.html'), ASSETS = join(RADACINA, 'site/dist/assets')] = process.argv.slice(2);

copyFileSync(join(ASSETS, 'site.css'), join(AICI, 'assets/site-live-v6.css'));
copyFileSync(join(ASSETS, 'rti.js'), join(AICI, 'assets/rti-live-v6.js'));
copyFileSync(join(ASSETS, '../alex-cerc.jpg'), join(AICI, 'assets/alex-cerc.jpg'));

// ---------- textul recomandării ----------
// Butonul = propoziția lui Alex, neschimbată. Restul spune doar ce știm sigur (îl validează Maria).
const R = {
  link: 'https://solutionsurfers.ro/pure-brief-coaching-training/',
  eticheta: 'Recomandarea mea',
  scoala: 'Solution Surfers&nbsp;· cursul PURE',
  fraza: 'Școala la care îmi fac formarea în coaching.',
  buton: 'Află mai multe despre cursurile de coaching aici', // Alex, 11.12, exact
};
const card = (cls, id) => `<aside class="reco ${cls}" aria-labelledby="${id}">
  <div class="r-cap"><img src="assets/alex-cerc.jpg" alt="" width="52" height="52"><div><p class="cap" id="${id}">${R.eticheta}</p><p class="r-sc">${R.scoala}</p></div></div>
  <p class="r-txt">${R.fraza}</p>
  <a class="btn r-btn" href="${R.link}" target="_blank" rel="noopener"><span>${R.buton}</span><span class="r-sag" aria-hidden="true">↗</span></a>
</aside>`;

const baza = readFileSync(PAG, 'utf8')
  .replace(/<link rel="preload"[^>]*>\n?/g, '')
  .replace(/<link rel="stylesheet" href="\/assets\/site\.css[^"]*">/, '<link rel="stylesheet" href="assets/site-live-v6.css">\n<link rel="stylesheet" href="assets/curs-v7.css">')
  .replace(/src="\/assets\/rti\.js[^"]*"/, 'src="assets/rti-live-v6.js"');

const schimba = (s, din, la) => { if (!s.includes(din)) throw new Error('Nu găsesc: ' + din.slice(0, 60)); return s.replace(din, la); };
const comutator = (v) => `<nav class="v7-com" aria-label="Variantele v7"><span>v7</span><a href="v7-a-modulul-3.html"${v === 'a' ? ' aria-current="page"' : ''}>A · Lângă reflecție</a><a href="v7-b-modulul-3.html"${v === 'b' ? ' aria-current="page"' : ''}>B · În antet</a></nav>
<i id="cap" hidden></i>`;
const titlu = (v, t) => (s) => s.replace(/<title>[^<]*<\/title>/, `<title>Solution Surfers, modulul 3 · mock-up v7 ${v.toUpperCase()} · ${t}</title>`)
  .replace('<body class="page rti-pag rti-una">', `<body class="page rti-pag rti-una v7${v}">`)
  .replace('</body>', comutator(v) + '\n</body>');

// A: pe laptop, sub Self Reflection, în coloana care rămâne pe ecran cât citești;
//    pe telefon (și sub 1100px), după Key Insights, înainte de „Întrebările cu care plec”.
let a = baza;
a = schimba(a, '</section></div><div class="col-c">', `</section>\n${card('lat-c', 'recoH')}</div><div class="col-c">`);
a = schimba(a, '</ol></section></div></div><section class="pachet"', `</ol></section>\n${card('tel-c', 'recoH2')}</div></div><section class="pachet"`);
writeFileSync(join(AICI, 'v7-a-modulul-3.html'), titlu('a', 'lângă reflecție')(a));

// B: în antet, lângă titlu (pe telefon, sub subtitlu, înainte de rândul modulelor).
let b = baza;
b = schimba(b, '</p>\n  </div></div>\n  <nav class="mod-rand"', `</p>\n  </div>${card('antet', 'recoH')}</div>\n  <nav class="mod-rand"`);
writeFileSync(join(AICI, 'v7-b-modulul-3.html'), titlu('b', 'în antet')(b));
console.log('v7-a-modulul-3.html, v7-b-modulul-3.html');
