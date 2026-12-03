// Raportul lunar „Piața de training și coaching” în PDF A4, în brandul BEMORE Learning Studio.
// Folosire: node scripts/raport-piata-pdf.mjs <raport.md> [iesire.pdf]
// Transformă markdown-ul Irinei în HTML (marked), apoi îl tipărește cu Chrome headless.
import { readFileSync, writeFileSync, mkdtempSync } from 'node:fs';
import { execFileSync } from 'node:child_process';
import { createRequire } from 'node:module';
import { tmpdir } from 'node:os';
import path from 'node:path';

const [, , inArg, outArg] = process.argv;
if (!inArg) { console.error('Folosire: node scripts/raport-piata-pdf.mjs <raport.md> [iesire.pdf]'); process.exit(1); }
const root = path.resolve(path.dirname(new URL(import.meta.url).pathname), '..');
const inPath = path.resolve(inArg);
const outPath = path.resolve(outArg || inPath.replace(/\.md$/, '.pdf'));

// marked: din site/node_modules dacă există, altfel din instalarea globală.
const candidates = [path.join(root, 'site/node_modules/marked'), '/usr/local/lib/node_modules/firebase-tools/node_modules/marked'];
let marked;
for (const c of candidates) { try { marked = createRequire(import.meta.url)(c).marked; break; } catch {} }
if (!marked) { console.error('Nu găsesc biblioteca marked. Instaleaz-o în site/: npm i -D marked'); process.exit(1); }

const md = readFileSync(inPath, 'utf8');
const body = marked.parse(md);
const fonts = path.join(root, 'site/dist/assets/fonts');
const font = (fam, file) => `@font-face{font-family:"${fam}";src:url("file://${fonts}/${file}") format("woff2");font-weight:100 900}`;
const title = (md.match(/^#\s+(.+)$/m) || [, 'Piața de training și coaching'])[1];

const html = `<!DOCTYPE html><html lang="ro"><head><meta charset="utf-8"><title>${title}</title><style>
${font('Sora', 'sora-latin-ext-wght-normal.woff2')}${font('Sora', 'sora-latin-wght-normal.woff2')}
${font('Inter Tight', 'inter-tight-latin-ext-wght-normal.woff2')}${font('Inter Tight', 'inter-tight-latin-wght-normal.woff2')}
@page{size:A4;margin:18mm 16mm 18mm 16mm}
body{font:10.5pt/1.5 "Inter Tight",sans-serif;color:#14161F;margin:0}
.cover{background:linear-gradient(120deg,#9fcdf7,#d6cdf3 45%,#fbd7c6 80%,#f8b98a);border-radius:14px;padding:26mm 14mm 14mm;margin-bottom:10mm}
.cover .glass{background:rgba(255,255,255,.93);border-radius:12px;padding:10mm}
.mark{font:500 9pt "Inter Tight";color:#474A58;margin-bottom:4mm}
h1{font:200 26pt/1.1 Sora;margin:0 0 3mm}
h2{font:300 16pt/1.2 Sora;margin:9mm 0 3mm;break-after:avoid;color:#14161F}
h3{font:600 11pt "Inter Tight";margin:6mm 0 2mm;break-after:avoid}
a{color:#2B44B8;text-decoration:none;word-break:break-word}
table{width:100%;border-collapse:collapse;font-size:9pt;margin:3mm 0;break-inside:auto}
th,td{text-align:left;vertical-align:top;padding:2mm 2mm 2mm 0;border-bottom:.5pt solid rgba(20,22,31,.18)}
th{color:#474A58;font-weight:600}tr{break-inside:avoid}
hr{border:0;border-top:.5pt solid rgba(20,22,31,.14);margin:6mm 0}
blockquote{margin:3mm 0;padding-left:4mm;border-left:2pt solid #F28C3B;color:#474A58}
li{margin-bottom:1.5mm}code{font-size:9pt}
</style></head><body>
<div class="cover"><div class="glass"><div class="mark">BEMORE Learning Studio · Raport lunar de piață</div>${body}</div></div>
</body></html>`;
// Coperta ține tot ce e înainte de prima linie orizontală (titlul și introducerea); restul curge după ea.
const finalHtml = html.includes('<hr>') ? html.replace('<hr>', '</div></div><hr>').replace(/<\/div><\/div>\n<\/body>/, '\n</body>') : html;

const dir = mkdtempSync(path.join(tmpdir(), 'raport-piata-'));
const htmlPath = path.join(dir, 'raport.html');
writeFileSync(htmlPath, finalHtml);
const chrome = '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome';
execFileSync(chrome, ['--headless=new', '--disable-gpu', '--no-pdf-header-footer', '--allow-file-access-from-files',
  '--run-all-compositor-stages-before-draw', '--virtual-time-budget=4000', `--print-to-pdf=${outPath}`, `file://${htmlPath}`], { stdio: 'ignore' });
console.log(outPath);
