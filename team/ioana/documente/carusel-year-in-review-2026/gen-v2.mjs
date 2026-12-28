// Carusel LinkedIn: My Year in Review 2026, v2 (8 slide-uri 1080×1350 + PDF + planșă).
// Ioana, 2026-12-28. Textele: Clara, team/clara/documente/drafts/linkedin-year-in-review-2026.md, secțiunea 5.
// v1 (gen.mjs, PNG-urile din folder, carusel-year-in-review-2026.pdf) nu e atinsă: totul iese în v2/.
// Rulare din rădăcina repo-ului:  node team/ioana/documente/carusel-year-in-review-2026/gen-v2.mjs
// Coperțile: pune imaginile în coperte/ cu numele din CARTI (jpg, png sau webp) și rulează din nou.
//   Cât lipsește una, slide-ul 8 arată locul gol, iar PDF-ul se numește „…-v2-draft-fara-coperte.pdf”.
// Pentru teste: COPERTE=<folder> OUT=<folder> node …/gen-v2.mjs
import { readFileSync, writeFileSync, mkdtempSync, mkdirSync, existsSync, statSync, rmSync } from 'node:fs';
import { join, dirname, resolve } from 'node:path';
import { tmpdir } from 'node:os';
import { fileURLToPath, pathToFileURL } from 'node:url';
import { spawnSync } from 'node:child_process';
import { launch } from '../../../../curs/teste/cdp.mjs';

const HERE = dirname(fileURLToPath(import.meta.url));
const ROOT = resolve(HERE, '../../../..');
const OUT = process.env.OUT || join(HERE, 'v2');
const COPERTE = process.env.COPERTE || join(HERE, 'coperte');
const CHROME = '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome';
const url = p => pathToFileURL(p).href;
const F = p => url(join(ROOT, 'site/node_modules/@fontsource-variable', p));
const W = 1080, H = 1350, TOTAL = 8;

const C = {
  baza: '#F3EEF6', text: '#14161F', muted: '#474A58', accent: '#2B44B8',
  cer: '#4FA3F0', cerDeschis: '#8FD3F7', lavanda: '#B7A6EA', piersica: '#F7B79A', portocaliu: '#F28C3B',
  cald: '#8A4A14', caldBg: '#FDEFE5', rece: '#E9EFFD',
};

const CARTI = [
  { id: 'fruit-fly', titlu: 'Fruit Fly', autor: 'Josh Silver' },
  { id: 'lost-lambs', titlu: 'Lost Lambs', autor: 'Madeline Cash', winner: true },
  { id: 'the-will-of-the-many', titlu: 'The Will of the Many', autor: 'James Islington' },
  { id: 'intermezzo', titlu: 'Intermezzo', autor: 'Sally Rooney' },
  { id: 'a-world-appears', titlu: 'A World Appears', autor: 'Michael Pollan' },
];
for (const c of CARTI) c.img = ['jpg', 'jpeg', 'png', 'webp'].map(e => join(COPERTE, `${c.id}.${e}`)).find(existsSync);
const lipsa = CARTI.filter(c => !c.img).length;

const FONTURI = `
@font-face{font-family:Sora;src:url(${F('sora/files/sora-latin-wght-normal.woff2')}) format('woff2');font-weight:100 800}
@font-face{font-family:Sora;src:url(${F('sora/files/sora-latin-ext-wght-normal.woff2')}) format('woff2');font-weight:100 800;unicode-range:U+0100-024F,U+0259,U+1E00-1EFF}
@font-face{font-family:"Inter Tight";src:url(${F('inter-tight/files/inter-tight-latin-wght-normal.woff2')}) format('woff2');font-weight:100 900}
@font-face{font-family:"Inter Tight";src:url(${F('inter-tight/files/inter-tight-latin-ext-wght-normal.woff2')}) format('woff2');font-weight:100 900;unicode-range:U+0100-024F,U+0259,U+1E00-1EFF}
@font-face{font-family:"Inter Tight";font-style:italic;src:url(${F('inter-tight/files/inter-tight-latin-wght-italic.woff2')}) format('woff2');font-weight:100 900}
@font-face{font-family:"Inter Tight";font-style:italic;src:url(${F('inter-tight/files/inter-tight-latin-ext-wght-italic.woff2')}) format('woff2');font-weight:100 900;unicode-range:U+0100-024F,U+0259,U+1E00-1EFF}
:root{color-scheme:light}*{box-sizing:border-box;margin:0;padding:0}`;

const CSS = `${FONTURI}
html,body{width:${W}px;height:${H}px;overflow:hidden}
body{position:relative;color:${C.text};font:400 32px/1.36 "Inter Tight",sans-serif;-webkit-font-smoothing:antialiased;
  background:radial-gradient(60% 64% at 6% 8%,${C.cer},transparent 70%),radial-gradient(52% 52% at 76% 3%,${C.cerDeschis},transparent 70%),
  radial-gradient(56% 60% at 22% 86%,${C.lavanda},transparent 70%),radial-gradient(58% 64% at 92% 60%,${C.piersica},transparent 70%),
  radial-gradient(50% 56% at 98% 98%,${C.portocaliu},transparent 72%),${C.baza}}
.card{position:absolute;inset:32px;padding:50px 58px 36px;border-radius:42px;background:rgb(255 255 255 / .94);
  display:flex;flex-direction:column}
.et{font:600 23px/1.2 "Inter Tight",sans-serif;letter-spacing:.1em;color:${C.accent}}
h1{margin-top:20px;font:400 92px/1.04 Sora,sans-serif;letter-spacing:-.045em;margin-left:-4px;white-space:nowrap}
h1 .mic{display:block;font-size:70px;line-height:1.1;margin-top:8px}
.corp{flex:1;min-height:0;display:flex;flex-direction:column;justify-content:space-evenly;padding:14px 0}
p{text-wrap:pretty}
.ctx{color:${C.muted}}
h2{font:600 34px/1.25 "Inter Tight",sans-serif;color:${C.accent};margin-bottom:8px}
.bl{border-radius:28px;padding:28px 34px}
.rece{background:${C.rece}}.cald{background:${C.caldBg}}.cald h2{color:${C.cald}}
.mare{font:400 40px/1.3 Sora,sans-serif;letter-spacing:-.025em}
.citat{font:400 52px/1.16 Sora,sans-serif;letter-spacing:-.035em;color:${C.accent}}
.cald .citat{color:${C.cald}}
footer{display:flex;justify-content:space-between;padding-top:20px;border-top:1px solid rgb(20 22 31 / .12);
  font:500 23px/1.2 "Inter Tight",sans-serif;color:${C.muted}}
`;

// t = eticheta, h = titlul (HTML), corp = conținutul
const slide = (nr, css, t, h, corp) => `<style>${CSS}${css}</style><div class="card"><p class="et">${t}</p><h1>${h}</h1>
<div class="corp">${corp}</div>
<footer><span>${nr === 1 ? 'Alexandru Molea · Decembrie 2026' : 'Alexandru Molea · Year in Review 2026'}</span><span>${nr}/${TOTAL}</span></footer></div>`;

const cuprins = ['Gândul care m-a ajutat', 'Decision Making', 'Refolosește ce ai construit', 'Structură și ordine', 'Greșeala principală', 'Collaboration Intelligence', 'Cărțile anului'];

const coperta = c => `<div class="cop${c.winner ? ' win' : ''}">${c.img
  ? `<img src="${url(c.img)}" alt="${c.titlu}">`
  : `<div class="gol" data-nota>Aici intră<br>coperta</div>`}</div>`;
const carte = c => `<div class="cta"><b>${c.titlu}</b><span>${c.autor}</span>${c.winner ? '<i class="w">Winner</i>' : ''}</div>`;

const SLIDES = [
  ['slide-01-coperta', slide(1, `
h1{font-size:136px;line-height:1;letter-spacing:-.055em;margin-top:26px;margin-left:-8px}h1 em{font-style:normal;color:${C.accent}}
.sub{font-size:37px;line-height:1.3;color:${C.muted};text-wrap:balance}
ol{list-style:none}li{display:flex;gap:30px;align-items:baseline;padding:14px 0;border-top:1px solid rgb(20 22 31 / .12);font:500 37px/1.2 "Inter Tight",sans-serif}
li b{font:400 30px/1 Sora,sans-serif;color:${C.accent};width:52px}`,
    'YEAR IN REVIEW · 2026', 'My Year in<br>Review <em>2026</em>',
    `<p class="sub">7 repere reale din anul ăsta: gânduri, lecții, greșeli și cărți care mi-au rămas.</p>
    <ol>${cuprins.map((c, i) => `<li><b>0${i + 1}</b><span>${c}</span></li>`).join('')}</ol>`)],

  ['slide-02-gandul-constructiv', slide(2, `.leg{font:600 32px/1.2 "Inter Tight",sans-serif}.doi{display:grid;gap:18px}.bl{padding:24px 32px}`,
    '01 · GÂNDUL CONSTRUCTIV CARE M-A AJUTAT', 'Gândul constructiv<br>care m-a ajutat',
    `<p class="ctx">În momentele grele sau tensionate, când primul impuls este să aștepți să treacă sau să te blochezi în ce nu merge, am revenit mereu la un gând simplu:</p>
    <p class="citat">„There is nothing else<br>other than this moment.”</p>
    <p class="leg">Ce mi-a adus, concret:</p>
    <div class="doi"><div class="bl rece"><h2>Accountability și putere</h2><p>În loc să aștepți să scapi dintr-o situație, te aduce la ce poți face chiar acum în privința ei. Pe mine m-a ajutat să îmi asum răspunderea.</p></div>
    <div class="bl cald"><h2>Fără judecată peste experiențele neplăcute</h2><p>Când apare ceva neplăcut, te ajută să treci mai ușor peste acel moment, fără să îl mai judeci.</p></div></div>`)],

  ['slide-03-decision-making', slide(3, `h1{font-size:102px}.p2{margin-top:18px}.nota{color:${C.cald};font-size:30px;margin-top:10px}`,
    '02 · UN SKILL DEZVOLTAT ÎN 2026', 'Decision Making:<span class="mic">orice decizie e progres</span>',
    `<p class="ctx">Mulți rămânem blocați căutând decizia „perfectă” sau pe cea mai deșteaptă. Anul acesta am exersat luarea deciziilor ca pe un mușchi și am descoperit altceva:</p>
    <div><p>Nu contează dacă o decizie este bună sau rea. Orice decizie este un progres, iar progresul este viață.</p>
    <p class="p2">N-am nevoie să iau cele mai bune sau cele mai deștepte decizii. Am nevoie să nu-mi blochez experiențele și să îmi dau seama ce decizii îmi fac mie bine.</p></div>
    <div class="bl cald"><p class="citat">„Acum știu ceva în plus!<br>Love it!”</p><p class="nota">(Replica mea antrenată după decizii cu impact pozitiv sau negativ.)</p></div>
    <div class="bl rece"><p>Privit așa, trăiesc într-un laborator de învățare zilnic, doar datorită nevoii de a lua decizii.</p></div>`)],

  ['slide-04-refoloseste', slide(4, `h1{font-size:104px;line-height:1.08}`,
    '03 · O SCHIMBARE DE PERSPECTIVĂ', 'Refolosește ce<br>ai construit deja',
    `<div><h2>Curiozitatea m-a dus spre prea multe începuturi</h2><p>Din curiozitate și dorința de a învăța, m-am concentrat prea mult pe inovație. Asta m-a făcut să pornesc prea multe lucruri de la zero.</p></div>
    <div><h2>Ce merită să păstrezi și să crești</h2><p>Anul acesta mi-am dat seama că ce ai făcut tu sau ce au făcut alții înaintea ta este deja energie investită și timp salvat. Merită să construiești mai departe pe asta, nu să o iei mereu de la capăt.</p></div>
    <div class="bl cald"><h2>Metafora care mi-a rămas</h2><p class="mare" style="font-size:36px">Dacă vrei să construiești ceva trainic, pune apă, nutrienți și resurse în ceva ce ai construit deja. Apoi, sigur, tunde-l din când în când să nu se dezvolte în prea multe direcții.</p></div>`)],

  ['slide-05-structura-ordine', slide(5, `h1{font-size:108px}.ctx{font-size:36px}`,
    '04 · PERSPECTIVĂ BONUS SCHIMBATĂ', 'Există frumusețe<br>și în structură<br>și ordine',
    `<p class="ctx">În trecut supraevaluam valoarea emergenței: credeam că în proiecte și între oameni lucrurile bune se nasc de la sine, organic. Mergeam pe ce apare natural pe moment și îmi imaginam că așa trăiești în <em>flow</em>.</p>
    <svg viewBox="0 0 900 74" fill="none" stroke-width="5" stroke-linecap="round" aria-hidden="true"><path d="M4 37C78 4 144 70 224 37C304 4 364 64 440 37L520 37" stroke="${C.cer}"/><path d="M556 37H656M692 37H792" stroke="${C.accent}"/><path d="M828 37H896" stroke="${C.portocaliu}"/></svg>
    <div class="bl cald"><h2>Ce am descoperit</h2><p class="mare">Anul acesta am descoperit că există frumusețe și în structură și ordine. Fără structură, lucrurile nu se leagă așa cum obișnuiam eu să cred.</p></div>`)],

  ['slide-06-greseala-principala', slide(6, `h1{font-size:98px}`,
    '05 · GREȘEALA PRINCIPALĂ DIN 2026', 'Graba de a<br>progresa fără o<br>strategie clară',
    `<div><h2>De unde a pornit</h2><p>Din dorința de a progresa repede, am început prea multe lucruri fără să îmi gândesc strategia până la capăt.</p></div>
    <div><h2>Ce m-a costat și ce am înțeles</h2><p>Când sari direct în acțiune fără direcție clară, consumi timp și energie pe drumuri care nu ți se potrivesc. Un pic mai multă răbdare și strategie la început salvează mult timp pe termen mediu și lung.</p></div>
    <div class="bl cald"><h2>Ce am descoperit</h2><p class="mare" style="font-size:36px">Nu contează să faci mult. Cel mai mult contează să faci puțin, dar pentru motivele potrivite. Iar motivele potrivite sunt cele care se aliniază bine cu tine.</p></div>`)],

  ['slide-07-collaboration-intelligence', slide(7, `h1{font-size:126px;line-height:1;margin-left:-7px}
ol{list-style:none;counter-reset:p;display:grid;grid-template-columns:1fr 1fr;column-gap:40px}
li{counter-increment:p;display:flex;gap:22px;align-items:baseline;padding:15px 0;border-top:1px solid rgb(20 22 31 / .14);font:400 38px/1.2 Sora,sans-serif;letter-spacing:-.025em}
li::before{content:counter(p);color:${C.accent};width:26px}li:last-child{grid-column:1/-1}`,
    '06 · CEL MAI SOLICITAT CURS ÎN 2026', 'Collaboration<br>Intelligence',
    `<p class="ctx">Din toate programele pe care le-am lucrat anul acesta cu echipele, acesta a fost cel mai cerut, pentru că a lucra cu adevărat bine împreună e mai greu decât pare.</p>
    <div class="bl rece"><h2>Ce înseamnă:</h2><p class="mare" style="font-size:36px">Capacitatea oamenilor de a se accepta, respecta, de a asculta, de a se alinia și de a-și negocia nevoile pentru a lua decizii mai bune și a acționa eficient împreună.</p></div>
    <ol>${['Acceptare', 'Respect', 'Ascultare', 'Aliniere', 'Negocierea nevoilor'].map(x => `<li>${x}</li>`).join('')}</ol>`)],

  ['slide-08-cartile-anului', slide(8, `h1{font-size:94px}h2{margin-bottom:12px}
.r{display:grid;grid-template-columns:repeat(4,1fr);gap:0 24px}
.cop{height:282px;display:flex;align-items:flex-end}
.cop img{display:block;max-width:100%;max-height:100%;border-radius:6px;box-shadow:0 14px 26px -12px rgb(20 22 31 / .45),0 0 0 1px rgb(20 22 31 / .08)}
.gol{width:188px;height:282px;border:3px dashed rgb(71 74 88 / .55);border-radius:10px;display:grid;place-content:center;text-align:center;font:500 25px/1.3 "Inter Tight",sans-serif;color:${C.muted};background:#fff}
.cta{padding-top:16px;font-size:27px;line-height:1.22}.cta b{display:block;font-weight:600;font-size:29px}.cta span{display:block;color:${C.muted};margin-top:4px}
.w{display:inline-block;margin-top:10px;font:600 25px/1 "Inter Tight",sans-serif;color:${C.cald};background:${C.caldBg};padding:9px 16px;border-radius:99px}
.nf{display:flex;gap:36px;align-items:center}.nf .cta{padding:0;font-size:34px}.nf .cta b{font:400 46px/1.15 Sora,sans-serif;letter-spacing:-.03em}.nf em{display:block;margin-top:10px;font-size:32px;color:${C.muted}}
.draft{position:absolute;top:44px;right:52px;font:600 23px/1 "Inter Tight",sans-serif;color:${C.cald};background:${C.caldBg};padding:12px 20px;border-radius:99px}`,
    '07 · CĂRȚILE ANULUI 2026', 'Cărțile care mi-au<br>rămas din 2026',
    `${lipsa ? `<div class="draft" data-nota>Draft: lipsesc ${lipsa} coperte</div>` : ''}
    <div><h2>Fiction</h2><div class="r">${CARTI.slice(0, 4).map(coperta).join('')}${CARTI.slice(0, 4).map(carte).join('')}</div></div>
    <div><h2>Non-fiction</h2><div class="nf">${coperta(CARTI[4])}<div>${carte(CARTI[4])}<em>(despre știința conștiinței)</em></div></div></div>`)],
];

// Verificare de text: fiecare bucată de text de pe slide există identic în secțiunea ei din fișierul Clarei.
const md = readFileSync(join(ROOT, 'team/clara/documente/drafts/linkedin-year-in-review-2026.md'), 'utf8');
const plat = s => s.replace(/[*`]/g, '').replace(/\s+/g, ' ').trim();
const sectiuni = md.split(/^#### Slide \d.*$/m).slice(1).map(s => plat(s.split(/^### /m)[0]));
if (sectiuni.length !== TOTAL) throw new Error('Nu găsesc cele 8 slide-uri în fișierul Clarei');

const VERIF = `(async () => {
  await document.fonts.ready; await Promise.all([...document.images].map(i => i.decode()));
  const pb = [], card = document.querySelector('.card').getBoundingClientRect(), corp = document.querySelector('.corp');
  for (const f of ['400 40px Sora', '400 32px "Inter Tight"']) if (!document.fonts.check(f)) pb.push('font ' + f);
  for (const el of document.querySelectorAll('.card *')) { const r = el.getBoundingClientRect(); if (r.right > card.right - 44 || r.left < card.left + 44) pb.push('margine: ' + el.textContent.slice(0, 30)); }
  const k = [...corp.children].filter(e => !e.matches('.draft')).map(e => e.getBoundingClientRect()), c = corp.getBoundingClientRect();
  const gap = k.slice(1).map((r, i) => Math.round(r.top - k[i].bottom));
  gap.unshift(Math.round(k[0].top - c.top)); gap.push(Math.round(c.bottom - k.at(-1).bottom));
  if (Math.min(...gap) < 14) pb.push('prea strâns');
  let min = 99; const w = document.createTreeWalker(document.querySelector('.card'), NodeFilter.SHOW_TEXT);
  while (w.nextNode()) if (w.currentNode.data.trim()) min = Math.min(min, parseFloat(getComputedStyle(w.currentNode.parentElement).fontSize));
  const bucati = [...document.querySelectorAll('.et,h1,h2,p,li span,li b,li,.cta b,.cta span,.w,footer span:first-child,.nf em')].filter(e => !e.closest('[data-nota]') && !(e.matches('li') && e.children.length)).map(e => e.innerText.replace(/\\s+/g, ' ').trim());
  return { pb, gap, min, bucati };
})()`;

rmSync(OUT, { recursive: true, force: true }); mkdirSync(OUT, { recursive: true });
const tmp = mkdtempSync(join(tmpdir(), 'yir-v2-'));
const br = await launch({ port: 9374 });
const doc = (corp, css = '') => `<!doctype html><html lang="ro"><head><meta charset="utf-8"><meta name="color-scheme" content="light"><style>${css}</style></head><body>${corp}</body></html>`;
const chrome = args => { const r = spawnSync(CHROME, ['--headless=new', '--no-first-run', '--no-default-browser-check', ...args], { stdio: 'ignore' }); if (r.status !== 0) throw new Error('Chrome exit ' + r.status); };
const foto = async (html, w, h, png) => {
  const p = await br.open(url(html));
  await br.send('Emulation.setDeviceMetricsOverride', { width: w, height: h, deviceScaleFactor: 1, mobile: false }, p.sessionId);
  await br.evaluate(p, 'Promise.all([document.fonts.ready,...[...document.images].map(i=>i.decode())]).then(()=>new Promise(r=>setTimeout(r,300)))');
  await br.screenshot(p, png); return p;
};
let erori = 0;
try {
  for (const [i, [nume, corp]] of SLIDES.entries()) {
    const f = join(tmp, nume + '.html'); writeFileSync(f, doc(corp));
    const p = await foto(f, W, H, join(OUT, nume + '.png'));
    const v = await br.evaluate(p, VERIF);
    for (const b of v.bucati) if (!sectiuni[i].includes(b)) v.pb.push('text diferit de Clara: ' + b);
    if (/[—\u015E\u015F\u0162\u0163]|bemore/i.test(corp.replace(/<style>[\s\S]*?<\/style>/, ''))) v.pb.push('em-dash, sedilă sau BEMORE');
    // --force-dark-mode, pe tot slide-ul: diferența medie pe canal față de randarea normală
    const dark = join(tmp, nume + '-dark.png');
    chrome(['--force-dark-mode', `--user-data-dir=${join(tmp, 'd' + i)}`, `--window-size=${W},${H}`, '--virtual-time-budget=2000', `--screenshot=${dark}`, url(f)]);
    const b64 = x => 'data:image/png;base64,' + readFileSync(x).toString('base64');
    const dif = await br.evaluate(p, `(async()=>{const px=async s=>{const im=new Image();im.src=s;await im.decode();const c=new OffscreenCanvas(${W},${H}).getContext('2d');c.drawImage(im,0,0);return c.getImageData(0,0,${W},${H}).data};
      const a=await px(${JSON.stringify(b64(join(OUT, nume + '.png')))}),b=await px(${JSON.stringify(b64(dark))});let s=0;for(let i=0;i<a.length;i++)s+=Math.abs(a[i]-b[i]);return s/a.length})()`);
    if (dif > 2) v.pb.push('se schimbă în dark mode');
    erori += v.pb.length;
    console.log(nume.padEnd(36), v.pb.length ? v.pb : 'OK', 'spații', v.gap.join('/'), 'text min', v.min, 'dark dif', dif.toFixed(2));
    await br.send('Target.closeTarget', { targetId: p.targetId });
  }
  const img = SLIDES.map(([n]) => url(join(OUT, n + '.png')));
  const fp = join(tmp, 'pdf.html');
  writeFileSync(fp, doc(img.map(s => `<img src="${s}">`).join(''), `@page{margin:0;size:${W / 96}in ${H / 96}in}*{margin:0}img{display:block;width:100vw;height:100vh;break-after:page}img:last-child{break-after:auto}`));
  const pdf = join(OUT, `carusel-year-in-review-2026-v2${lipsa ? '-draft-fara-coperte' : ''}.pdf`);
  chrome(['--no-pdf-header-footer', `--user-data-dir=${join(tmp, 'pdf')}`, `--print-to-pdf=${pdf}`, url(fp)]);
  const fg = join(tmp, 'grid.html');
  writeFileSync(fg, doc(img.map(s => `<img src="${s}">`).join(''), `*{margin:0}body{background:#ECEAF2;padding:40px;display:grid;grid-template-columns:repeat(4,456px);gap:32px}img{width:456px;border-radius:14px}`));
  await foto(fg, 2000, 1252, join(OUT, 'previzualizare-grid-v2.png'));
  console.log(pdf, (statSync(pdf).size / 1048576).toFixed(2) + ' MB', `| coperte: ${5 - lipsa}/5 | probleme: ${erori}`);
} finally { br.close(); rmSync(tmp, { recursive: true, force: true }); }
process.exitCode = erori ? 1 : 0;
