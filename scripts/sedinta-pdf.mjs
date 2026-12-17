// Fișa unei ședințe (întâlnire care nu e sesiune de coaching) în PDF A4, BEMORE pe Lumină (D-138).
// Folosire: node scripts/sedinta-pdf.mjs <rezumat.md> <transcript.txt> <iesire.pdf>
// rezumat.md: scris de Tudor în ședința de dimineață (titlu „# …”, apoi secțiunile din docs/procese/sedinte-icloud.md).
// transcript.txt: transcriptul Wispr, cum vine (câte o replică pe rând, „Vorbitor: text”). Se pune la final, întreg.
// Fișierele de intrare și PDF-ul nu intră în repo: conțin nume și detalii private. Scriptul e generic.
import { readFileSync, writeFileSync, mkdtempSync } from 'node:fs';
import { execFileSync } from 'node:child_process';
import { tmpdir, homedir } from 'node:os';
import path from 'node:path';

const [, , mdArg, trArg, outArg] = process.argv;
if (!mdArg || !trArg || !outArg) { console.error('Folosire: node scripts/sedinta-pdf.mjs <rezumat.md> <transcript.txt> <iesire.pdf>'); process.exit(1); }
const root = path.resolve(path.dirname(new URL(import.meta.url).pathname), '..');
let marked;
try { ({ marked } = await import(path.join(root, 'site/node_modules/marked/lib/marked.esm.js'))); }
catch { console.error('Nu găsesc biblioteca marked (cd site && npm install).'); process.exit(1); }

const esc = s => s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
const md = readFileSync(path.resolve(mdArg), 'utf8');
const title = (md.match(/^#\s+(.+)$/m) || [, 'Ședință'])[1];
const body = marked.parse(md);
const tr = readFileSync(path.resolve(trArg), 'utf8')
  .replace(/<<<[^>]*>>>/g, '').split('\n').map(l => l.trim()).filter(Boolean)
  .map(l => { const m = l.match(/^([^:]{1,60}):\s*(.*)$/); return m ? `<p><b>${esc(m[1])}:</b> ${esc(m[2])}</p>` : `<p>${esc(l)}</p>`; })
  .join('\n');

const f = path.join(homedir(), 'Library/Fonts');
const html = `<!DOCTYPE html><html lang="ro"><head><meta charset="utf-8"><title>${esc(title)}</title><style>
@font-face{font-family:"Sora";src:local("Sora"),url("file://${f}/Sora-VariableFont_wght.ttf");font-weight:100 800}
@font-face{font-family:"Inter Tight";src:local("Inter Tight"),url("file://${f}/InterTight-VariableFont_wght.ttf");font-weight:100 900}
:root{color-scheme:light}
@page{size:A4;margin:18mm 18mm 18mm 18mm}
body{font:10pt/1.5 "Inter Tight","Helvetica Neue",sans-serif;color:#14161F;margin:0;-webkit-print-color-adjust:exact;print-color-adjust:exact}
.band{height:5mm;border-radius:2mm;background:linear-gradient(90deg,#4FA3F0,#8FD3F7 35%,#B7A6EA 65%,#F7B79A 85%,#F28C3B);margin-bottom:8mm}
.eb{font-size:7.5pt;font-weight:500;letter-spacing:.16em;text-transform:uppercase;color:#2B44B8;margin:0 0 3mm}
.eb i{display:inline-block;width:7px;height:7px;border-radius:50%;background:#F28C3B;margin-right:7px;vertical-align:1px}
h1{font:200 26pt/1.08 Sora,sans-serif;letter-spacing:-.03em;margin:0 0 3mm}
h2{font:300 15pt/1.2 Sora,sans-serif;letter-spacing:-.02em;margin:8mm 0 3mm;break-after:avoid}
h3{font:500 10.5pt "Inter Tight",sans-serif;margin:5mm 0 1.5mm;break-after:avoid}
p{margin:0 0 2mm}
a{color:#2B44B8;text-decoration:none;word-break:break-word}
ul,ol{margin:0 0 3mm;padding-left:5mm}li{margin-bottom:1.3mm}li::marker{color:#2B44B8}
table{width:100%;border-collapse:collapse;font-size:9pt;margin:2mm 0 4mm}
th,td{text-align:left;vertical-align:top;padding:1.8mm 3mm 1.8mm 0;border-bottom:1px solid #DCD6E6}
th{font-size:7pt;font-weight:500;letter-spacing:.14em;text-transform:uppercase;color:#474A58}tr{break-inside:avoid}
blockquote{margin:3mm 0;padding:3mm 5mm;background:#F3EEF6;border-radius:4mm;color:#14161F}
hr{border:0;border-top:1px solid #DCD6E6;margin:6mm 0}
.tr{break-before:page}
.tr p{font-size:8.6pt;line-height:1.45;margin:0 0 1.2mm;color:#2a2c36}
.tr b{font-weight:500;color:#2B44B8}
</style></head><body>
<div class="band"></div>
<p class="eb"><i></i>BEMORE&nbsp;&nbsp;&nbsp;Ședință</p>
${body}
<section class="tr"><p class="eb"><i></i>Transcriptul</p><h2 style="margin-top:0">Transcriptul întreg (Wispr Flow)</h2>
<p style="color:#474A58;font-size:8.6pt;margin-bottom:4mm">Așa cum l-a înregistrat Wispr: poate avea erori de recunoaștere, iar vorbitorii pot fi atribuiți greșit.</p>
${tr}</section>
</body></html>`;

const dir = mkdtempSync(path.join(tmpdir(), 'sedinta-'));
const htmlPath = path.join(dir, 'sedinta.html');
writeFileSync(htmlPath, html);
if (process.env.SEDINTA_HTML) writeFileSync(process.env.SEDINTA_HTML, html);
const out = path.resolve(outArg);
execFileSync('/Applications/Google Chrome.app/Contents/MacOS/Google Chrome', ['--headless=new', '--disable-gpu', '--no-pdf-header-footer',
  '--allow-file-access-from-files', '--run-all-compositor-stages-before-draw', '--virtual-time-budget=4000', `--print-to-pdf=${out}`, `file://${htmlPath}`], { stdio: 'ignore' });
console.log(out);
