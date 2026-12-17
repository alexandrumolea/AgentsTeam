// Refă imaginile PNG din culorile temei (content/tema.yml): static/og.png (previzualizarea
// de pe rețele, 1200×630), static/apple-touch-icon.png (180×180) și static/favicon-32.png
// (rezerva PNG a favicon-ului SVG, pentru browserele care nu citesc SVG).
// Rulează după o schimbare de paletă: npm run imagini (în folderul site/). Doar pe macOS:
// folosește qlmanage și sips, care vin cu sistemul (fără dependențe noi).
// Rezultatul depinde și de versiunea macOS: la aceeași paletă, octeții pot diferi puțin (antialiasing).
import { readFileSync, writeFileSync, mkdtempSync, copyFileSync, rmSync } from 'node:fs';
import { join, dirname, resolve } from 'node:path';
import { tmpdir, platform } from 'node:os';
import { fileURLToPath } from 'node:url';
import { execFileSync } from 'node:child_process';
import { loadTema } from './tema.mjs';
import { parse as parseYaml } from 'yaml';

const HERE = dirname(fileURLToPath(import.meta.url));
if (platform() !== 'darwin'){ console.error('imagini.mjs merge doar pe macOS (qlmanage, sips). Site-ul funcționează și fără: imaginile vechi rămân.'); process.exit(1); }

let tema;
try { tema = loadTema(resolve(HERE, '..')); } catch (e) { console.error(`Eroare: ${e.message}`); process.exit(1); }
// semnătura din colț vine din content/site.yml (intro.marca), ca pe site
const site = parseYaml(readFileSync(resolve(HERE, '../content/site.yml'), 'utf8')) || {};
const marca = String(site.intro?.marca || site.titlu || '').toUpperCase().replace(/[&<>]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;' }[c]));
// titlul mare din content/site.yml (intro.titlu + intro.titlu_accent, ca pe prima pagină), rupt în rânduri de cel mult 18 litere;
// partea colorată începe pe rând nou. Cardul are loc de 3 rânduri.
const esc = s => String(s || '').trim().replace(/[&<>]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;' }[c]));
const randuri = t => t.split(/\s+/).filter(Boolean).reduce((r, w) => { const l = r[r.length - 1]; if (l && (l + ' ' + w).length <= 18) r[r.length - 1] = l + ' ' + w; else r.push(w); return r; }, []);
const titlu = [...randuri(esc(site.intro?.titlu)).map(t => [t, '{{text}}']), ...randuri(esc(site.intro?.titlu_accent)).map(t => [t, '{{accent}}'])];
if (!titlu.length || titlu.length > 3){ console.error(`Eroare: titlul din content/site.yml (intro.titlu + titlu_accent) are ${titlu.length} rânduri în imagine; încap 1–3. Scurtează-l.`); process.exit(1); }
const titluSvg = titlu.map(([t, cul], i) => `<text x="100" y="${250 + 72 * i}" font-family="Sora, Avenir Next, Helvetica Neue, sans-serif" font-weight="200" font-size="60" letter-spacing="-1.5" fill="${cul}">${t}</text>`).join('\n');
const tmp = mkdtempSync(join(tmpdir(), 'imagini-'));
const run = (cmd, ...args) => execFileSync(cmd, args, { stdio: 'ignore' });
try {
  // og.png: SVG-ul e pătrat (pentru qlmanage), apoi tăiem banda din mijloc la 1200×630
  writeFileSync(join(tmp, 'og.svg'), tema.fill(readFileSync(join(HERE, 'src/og.svg'), 'utf8').replace('{{site.marca}}', marca).replace('{{site.titlu}}', titluSvg), 'site/src/og.svg'));
  run('qlmanage', '-t', '-s', '1200', '-o', tmp, join(tmp, 'og.svg'));
  run('sips', '-c', '630', '1200', join(tmp, 'og.svg.png'), '--out', join(HERE, 'static/og.png'));
  // apple-touch-icon.png: favicon-ul fără colțuri rotunjite (iOS le rotunjește singur)
  writeFileSync(join(tmp, 'icon.svg'), tema.fill(readFileSync(join(HERE, 'src/favicon.svg'), 'utf8'), 'site/src/favicon.svg').replace(' rx="14"', ''));
  run('qlmanage', '-t', '-s', '180', '-o', tmp, join(tmp, 'icon.svg'));
  copyFileSync(join(tmp, 'icon.svg.png'), join(HERE, 'static/apple-touch-icon.png'));
  // favicon-32.png: același favicon, cu colțurile rotunjite. sips, nu qlmanage: qlmanage pune alb
  // în colțuri, iar sips păstrează transparența (pe un tab închis la culoare nu se vede un pătrat alb).
  writeFileSync(join(tmp, 'favicon.svg'), tema.fill(readFileSync(join(HERE, 'src/favicon.svg'), 'utf8'), 'site/src/favicon.svg'));
  run('sips', '-s', 'format', 'png', '-z', '32', '32', join(tmp, 'favicon.svg'), '--out', join(HERE, 'static/favicon-32.png'));
  console.log('Gata: site/static/og.png, apple-touch-icon.png și favicon-32.png, din content/tema.yml.');
} finally { rmSync(tmp, { recursive: true, force: true }); }
