// v8 (Ioana, 2026-12-11): „Cursul mai include și:” în locul capsulelor gri de sub schema conflictului.
// Alex: „Bucata asta aș vrea să o îmbunătățim. Parcă e prea ștearsă. Aș vrea să scriem ceva de genul: Cursul mai include și ...”
// Pornește de la pagina LIVE (construită de site/build.mjs), ca textul să fie exact cel de pe site.
// Rulare: OUT=<folder> node site/build.mjs, apoi: node gen-v8.mjs <folder>/real-time-insights/solution-surfers-modulul-3/index.html <folder>/assets [<fișier „înainte”>]
// Scrie v8-include.html (după) și, dacă primește al treilea argument, pagina „înainte” (aceleași asseturi, fără curs-v8.css).
import { readFileSync, writeFileSync, copyFileSync } from 'node:fs';
import { dirname, join, relative } from 'node:path';
import { fileURLToPath } from 'node:url';
const AICI = dirname(fileURLToPath(import.meta.url));
const [PAG, ASSETS, INAINTE] = process.argv.slice(2);
copyFileSync(join(ASSETS, 'site.css'), join(AICI, 'assets/site-live-v8.css'));
copyFileSync(join(ASSETS, 'rti.js'), join(AICI, 'assets/rti-live-v8.js'));
copyFileSync(join(ASSETS, '../alex-cerc.jpg'), join(AICI, 'assets/alex-cerc.jpg'));

const INTRO = 'Cursul mai include și:'; // Alex, 11.12; în site: categorii.yml › insights › texte › include
const pagina = (cuV8, dir) => { const a = relative(dir, join(AICI, 'assets')) || '.';
  let s = readFileSync(PAG, 'utf8')
    .replace(/<link rel="preload"[^>]*>\n?/g, '')
    .replace(/<link rel="stylesheet" href="\/assets\/site\.css[^"]*">/, `<link rel="stylesheet" href="${a}/site-live-v8.css">` + (cuV8 ? `\n<link rel="stylesheet" href="${a}/curs-v8.css">` : ''))
    .replace(/src="\/assets\/rti\.js[^"]*"/, `src="${a}/rti-live-v8.js"`)
    .replace(/src="\/alex-cerc\.jpg"/g, `src="${a}/alex-cerc.jpg"`);
  if (cuV8) {
    const m = s.match(/<ul class="unelte">(.*?)<\/ul>/);
    if (!m) throw new Error('Nu găsesc <ul class="unelte">');
    s = s.replace(m[0], `<div class="unelte"><p>${INTRO}</p><ul>${m[1]}</ul></div>`)
      .replace(/<title>[^<]*<\/title>/, '<title>Solution Surfers, modulul 3 · mock-up v8 · Cursul mai include și</title>');
  }
  return s; };
writeFileSync(join(AICI, 'v8-include.html'), pagina(true, AICI));
if (INAINTE) writeFileSync(INAINTE, pagina(false, dirname(INAINTE)));
console.log('v8-include.html' + (INAINTE ? ' + ' + INAINTE : ''));
