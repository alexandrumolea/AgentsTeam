// Face PDF-ul BEMORE dintr-un checklist .md: node genereaza.mjs <fisier.md>
// Titlul e rândul cu „# ”, al doilea rând e introducerea, secțiunile încep cu „## ” (opțional cu ore: „0:00–0:05 Titlu”).
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';
import { execFileSync } from 'child_process';
import { createRequire } from 'module';
const require = createRequire(fileURLToPath(new URL('../../../../site/package.json', import.meta.url)));
const { marked } = require('marked');
const src = path.resolve(process.argv[2]);
const md = fs.readFileSync(src, 'utf8');
const [head, ...secs] = md.split(/\n## /);
const titlu = head.split('\n')[0].replace(/^#\s*/, '');
const intro = head.split('\n').slice(1).join(' ').trim();
let body = secs.map(s => { const i = s.indexOf('\n'); const t = s.slice(0, i).trim(); const m = t.match(/^(\d{1,2}:\d{2}(?:–\d{1,2}:\d{2})?)\s+(.*)$/);
  const h = m ? `<h2><span class="ora">${m[1]}</span>${m[2]}</h2>` : `<h2>${t}</h2>`;
  return `<section${/Succesul/.test(t) ? ' class="succes"' : ''}>${h}${marked.parse(s.slice(i + 1).trim())}</section>`; }).join('\n');
body = body.replace(/<input[^>]*type="checkbox"[^>]*>\s*/g, '<span class="cb"></span>');
body = body.replace(/(<span class="cb"><\/span>)(\d+ min|Oricând):\s*/g, '$1<b class="dur">$2</b> ');
const html = `<!DOCTYPE html><html lang="ro"><head><meta charset="utf-8"><meta name="color-scheme" content="light"><title>${titlu}</title>
<link href="https://fonts.googleapis.com/css2?family=Sora:wght@300&family=Inter+Tight:wght@300;400;600&display=swap" rel="stylesheet">
<style>
:root{color-scheme:light;--ink:#14161F;--mute:#585C6B;--acc:#2B44B8;--line:#DADDEB}
@page{size:A4;margin:9mm 14mm}*{box-sizing:border-box}
body{margin:0;font:300 9.2pt/1.33 'Inter Tight',sans-serif;color:var(--ink);background:#fff}
b,strong{font-weight:600}
.hero{background:linear-gradient(120deg,#DCE8FA,#E9E3F8 55%,#FBE7DC);border-radius:14pt;padding:12pt 18pt;margin-bottom:4pt}
.kicker{display:inline-block;font-size:8.5pt;font-weight:600;color:var(--acc);background:#fff;border-radius:20pt;padding:2pt 9pt;margin-bottom:9pt}
h1{margin:0;font:300 21pt/1.15 Sora,sans-serif}.intro{margin:7pt 0 0;color:var(--mute);font-size:9pt}
h2{font:300 13pt/1.2 Sora,sans-serif;margin:7pt 0 3pt;padding-bottom:2pt;border-bottom:1.2pt solid var(--line);break-after:avoid;display:flex;gap:8pt;align-items:baseline}
.dur{font-weight:600;color:var(--acc);font-size:8.6pt;margin-right:3pt;white-space:nowrap}
.ora{white-space:nowrap;font:600 8.8pt 'Inter Tight',sans-serif;color:#fff;background:var(--acc);border-radius:10pt;padding:1.5pt 7pt}
ul{list-style:none;margin:0;padding:0}li{position:relative;padding-left:17pt;margin:0 0 3pt;break-inside:avoid}
li ul{margin-top:3pt}li li{padding-left:13pt;margin-bottom:2pt}
.cb{position:absolute;left:0;top:2.5pt;width:10pt;height:10pt;border:1.2pt solid var(--acc);border-radius:2.5pt;background:#fff}
p{margin:0 0 4pt}
section.succes{background:#F6F4FA;border-radius:10pt;padding:3pt 14pt 7pt;margin-top:7pt;break-inside:avoid}
section.succes h2{border:0}
.foot{margin-top:8pt;font-size:7.5pt;color:var(--mute)}
</style></head><body>
<div class="hero"><span class="kicker">BEMORE Learning Studio</span>
<h1>${titlu}</h1><p class="intro">${intro}</p></div>
${body}
<p class="foot">Șablon BEMORE Learning Studio.</p>
</body></html>`;
const h = src.replace(/\.md$/, '.html'), pdf = src.replace(/\.md$/, '.pdf');
fs.writeFileSync(h, html);
execFileSync('/Applications/Google Chrome.app/Contents/MacOS/Google Chrome', ['--headless=new', '--disable-gpu', '--force-dark-mode', '--no-pdf-header-footer', '--virtual-time-budget=8000', '--print-to-pdf=' + pdf, 'file://' + h], { stdio: 'ignore' });
fs.unlinkSync(h);
console.log(pdf);
