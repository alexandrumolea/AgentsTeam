// Deck Wise Teams pentru workshopul de team coaching (formula lui Alex din sală, 21.12.2026).
// Generic, refolosibil la orice echipă: fără date de client. 16:9, 1920x1080.
// Sursa textelor: team/daria/documente/sabloane/checklist-workshop-team-coaching.md (ce vede sala, nu notițele facilitatorului).
// Rulare: node "team/ioana/documente/deck-wise-team-coaching/gen.mjs"
//   -> deck-wise-team-coaching.html + deck-wise-team-coaching.pdf (aici); PNG-uri de verificare în argumentul 1 (implicit în tmp, nu în repo).
import { writeFileSync, mkdirSync, rmSync, mkdtempSync } from 'node:fs';
import { join, dirname } from 'node:path';
import { tmpdir } from 'node:os';
import { fileURLToPath } from 'node:url';
import { execFileSync } from 'node:child_process';

const HERE = dirname(fileURLToPath(import.meta.url));
const OUT_PNG = process.argv[2] || join(tmpdir(), 'deck-wise-png');
const CHROME = '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome';
const FONT = '"Poppins","Avenir Next",Avenir,"Helvetica Neue",Arial,sans-serif';
const NUME = 'deck-wise-team-coaching';

// Paleta Wise Teams + variante de text AA.
const C = {
  cream: '#F7F5F0', hartie: '#FFFFFF', linie: '#E4DDD2', ink: '#1F1D1A', grafit: '#5E5A55',
  flux: ['#1A8C8F', '#147275'], incredere: ['#3B4FC4', '#3345B0'],
  livrare: ['#D9432F', '#B83220'], anticipare: ['#F4A024', '#8F5500'],
};
// O culoare pe capitol, ca sala să simtă unde e în zi.
const CAP = {
  start: { k: C.anticipare, nume: 'Începutul' },
  cunoastere: { k: C.flux, nume: 'Ne cunoaștem' },
  triggeri: { k: C.livrare, nume: 'Triggerii' },
  principii: { k: C.incredere, nume: 'Principiile noastre' },
  final: { k: C.anticipare, nume: 'Închiderea' },
};

const wm = (h) => `<svg class="wm" width="${Math.round(h * 620 / 265)}" height="${h}" viewBox="30 10 620 265" role="img" aria-label="wise">
<text x="38" y="262" font-family='${FONT}' font-size="222" font-weight="700" letter-spacing="-4" textLength="487" lengthAdjust="spacing" fill="${C.anticipare[0]}">wise</text>
<path d="M424 91 L540 36 L617 151" fill="none" stroke="${C.ink}" stroke-width="12" stroke-linecap="round" stroke-linejoin="round"/>
<circle cx="424" cy="91" r="20" fill="${C.ink}"/><circle cx="540" cy="36" r="22" fill="${C.ink}"/><circle cx="617" cy="151" r="28" fill="${C.ink}"/></svg>`;

// ---------- Tipuri de slide ----------
const intrebare = ({ cap, eb, q, sau, nota }) => ({ cap, html: `
  <p class="eb">${eb}</p>
  <h2 class="q">${q}</h2>
  ${sau ? `<p class="sau">sau</p><h2 class="q q2">${sau}</h2>` : ''}
  ${nota ? `<p class="nota">${nota}</p>` : ''}` });

const carduri = ({ cap, eb, titlu, lead, items, col = items.length, nota, mic }) => ({ cap, html: `
  <p class="eb">${eb}</p>
  <h2 class="t">${titlu}</h2>
  ${lead ? `<p class="lead">${lead}</p>` : ''}
  <div class="cards${mic ? ' mic' : ''}" style="grid-template-columns:repeat(${col},1fr)">
    ${items.map(([n, t]) => `<div class="card"><h3>${n}</h3>${t ? `<p>${t}</p>` : ''}</div>`).join('')}
  </div>
  ${nota ? `<p class="nota">${nota}</p>` : ''}` });

const lista = ({ cap, eb, titlu, items, nota }) => ({ cap, html: `
  <p class="eb">${eb}</p>
  <h2 class="t">${titlu}</h2>
  <ol class="lst">${items.map((t, i) => `<li><span class="n">${i + 1}</span><p>${t}</p></li>`).join('')}</ol>
  ${nota ? `<p class="nota">${nota}</p>` : ''}` });

// ---------- Conținutul (cuvintele lui Alex) ----------
const S = [
  { cap: 'start', cover: true, html: `
  <div class="banda"><i style="background:${C.flux[0]}"></i><i style="background:${C.incredere[0]}"></i><i style="background:${C.livrare[0]}"></i><i style="background:${C.anticipare[0]}"></i></div>
  <div class="copc">
    <p class="eb">Workshop de team coaching</p>
    <h1>Ce ne ajută să lucrăm bine împreună</h1>
    <p class="lead">Triggerii fiecăruia, resursele pe care le vedem unii în alții și principiile pe care ni le asumăm ca echipă.</p>
  </div>` },

  intrebare({ cap: 'start', eb: 'Intro din partea sponsorului',
    q: 'Ce te-a motivat să organizezi această întâlnire astăzi?',
    sau: 'Care este speranța ta cea mai mare pentru ziua de astăzi?' }),

  carduri({ cap: 'start', eb: 'Câteva principii utile', titlu: 'Cum lucrăm astăzi',
    items: [
      ['Echipă', 'Când spunem echipă, ne referim la voi, cei din sală. Nu luăm în considerare oameni care nu sunt prezenți sau nivelurile de sub voi.'],
      ['Flexibilitate', 'Am un plan și îl adaptez pe parcurs, din dorința de a vă fi cât mai folositor. Asta poate crea uneori momente de confuzie.'],
    ] }),

  carduri({ cap: 'start', eb: 'Principii de care vă invit să ținem cont', titlu: 'Cum vorbim unii cu alții', col: 2, mic: true,
    items: [
      ['Ascultare', 'Îi las pe ceilalți să-și ducă ideea până la capăt.'],
      ['Afirmăm și întrebăm', 'Afirmăm când avem ceva de spus. Întrebăm când avem ceva de întrebat. Nu invers.'],
      ['Asumare și argumentare', 'Vorbește despre tine: „Eu am nevoie de…”, nu la plural, despre ce crezi că i-ar ajuta pe ceilalți: „Cred că avem nevoie de…”.'],
      ['Circularitate', 'Să vă așteptați să vă numesc. Am un contor în minte care încearcă să se asigure că discuția e echitabilă.'],
    ] }),

  intrebare({ cap: 'cunoastere', eb: 'Exercițiul 1: ne cunoaștem',
    q: 'Ce te motivează să faci parte din această echipă?',
    sau: 'Care este o reușită de echipă de care ești cel mai bucuros anul acesta?' }),

  intrebare({ cap: 'cunoastere', eb: 'Succesul zilei',
    q: 'Să presupunem că ziua de astăzi ar fi exact de ce avea nevoie echipa. Cum ați recunoaște asta la finalul zilei?',
    nota: 'Scriem pe flipchart și ne întoarcem la el la final.' }),

  lista({ cap: 'triggeri', eb: 'Self Awareness Talk: 3 minute, fiecare pentru sine', titlu: 'Triggerii tăi personali în această echipă',
    items: [
      '<b>Care este un trigger?</b> Un comportament, o replică, o situație: foarte specific și foarte mic.',
      '<b>Cum se vede în exterior?</b> Care sunt primele semnale?',
      '<b>Cum se simte în interior?</b> Ce gânduri apar? Cum acționezi în relație cu ceilalți?',
      '<b>Ce impact crezi că are</b> asupra celorlalți?',
      '<b>Ce ți-e util</b> în momentele respective? Ce altceva?',
    ] }),

  carduri({ cap: 'triggeri', eb: 'Etapa 1: în grupuri de câte 3', titlu: 'Unul povestește, doi ascultă cu atenție',
    items: [
      ['Povestitorul', 'Spune triggerul lui și ce se întâmplă atunci.'],
      ['Observatorul', 'Ascultă și observă, fără să intervină.'],
      ['Detectivul de resurse', 'La final, îi spune povestitorului ce resurse a observat în el cât povestea.'],
    ] }),

  carduri({ cap: 'triggeri', eb: 'Etapa 2: în cerc, către toată echipa', titlu: 'Trei scaune, în triunghi',
    lead: 'Fiecare spune: <b>Care este triggerul?</b> și <b>Cum se simte în interiorul tău?</b>',
    items: [
      ['Împărtășesc', 'Spun triggerul meu și cum îl simt în interior.'],
      ['Empatizez', 'Spun ce aud, ce observ, ce îmi imaginez.'],
      ['Întreb', 'Pun întrebări care ajută la mai mult self awareness.'],
    ],
    nota: 'Ne rotim pe scaune, ca fiecare să treacă prin toate cele 3 roluri. 20 de minute pe echipă: pare mult, dar să ajungi la ceva concret nu e ușor.' }),

  { cap: 'triggeri', html: `
  <p class="eb">Cum empatizăm</p>
  <div class="trei">
    <div><span>Aud…</span></div><div><span>Observ…</span></div><div><span>Îmi imaginez…</span></div>
  </div>
  <p class="nota mare">Nu căutăm soluții pentru ceilalți. Mergem spre cât mai mult self awareness.</p>` },

  intrebare({ cap: 'principii', eb: 'În grupuri de câte 4: 3 principii pe care ni le asumăm',
    q: 'Ce sunt dispus să fac eu diferit?',
    nota: 'Fiecare dintre noi poartă o parte de responsabilitate. Cine propune pornește de la ceva ce își poate asuma el.' }),

  lista({ cap: 'principii', eb: 'În plen', titlu: '3 sau 4 principii pe care și le asumă toată echipa',
    items: [
      'Lămurim fiecare principiu.',
      'Punem întrebările care mai sunt.',
      'Păstrăm cât mai mult cuvintele voastre, ca să le puteți reține.',
    ] }),

  { cap: 'principii', html: `
  <p class="eb">Fist of 5, pentru fiecare principiu</p>
  <h2 class="q">În ce măsură simt că voi putea respecta acest principiu?</h2>
  <div class="scala">${[0, 1, 2, 3, 4, 5].map((n) => `<span>${n}</span>`).join('')}</div>
  <p class="nota">Pentru notele mai mici: Care e riscul pe care îl anticipezi, de n-ai putut da o notă mai mare?</p>` },

  intrebare({ cap: 'principii', eb: 'Aprofundare',
    q: 'Cum o să faceți să vă amintiți aceste principii?' }),

  intrebare({ cap: 'final', eb: 'Resursele noastre',
    q: 'Ce resurse vedem și apreciem unii la alții?',
    nota: 'Pe rând, fiecare stă pe scaunul din față, iar echipa îi spune ce resurse a observat și apreciază la el.' }),

  intrebare({ cap: 'final', eb: 'Mulțumiri',
    q: 'Care e o contribuție pe care cineva din sală a adus-o astăzi în viața voastră, și în ce fel?',
    nota: 'Îi mulțumești persoanei, pe nume.' }),

  intrebare({ cap: 'final', eb: 'Înapoi la flipchartul de dimineață',
    q: 'Hai să vedem cum suntem față de ce ați spus că vreți să fie succesul.' }),

  intrebare({ cap: 'final', eb: 'Închiderea',
    q: 'Ce luați astăzi cu voi din această întâlnire?' }),
];

const TOTAL = S.length;
const section = (s, i) => {
  const c = CAP[s.cap];
  return `<section class="s${s.cover ? ' cop' : ''}" style="--k:${c.k[0]};--kt:${c.k[1]}">
  ${s.cover ? '' : '<div class="bara"></div>'}
  ${s.html}
  <footer>${wm(38)}<span class="f">Workshop de team coaching</span><span class="f cap">${s.cover ? '' : c.nume}</span><span class="f nr">${i + 1} / ${TOTAL}</span></footer>
</section>`;
};

const css = `
@page{size:1920px 1080px;margin:0}
:root{color-scheme:light}
*{box-sizing:border-box}
html,body{margin:0;background:${C.cream};color:${C.ink};font-family:${FONT};-webkit-font-smoothing:antialiased;-webkit-print-color-adjust:exact;print-color-adjust:exact}
.s{width:1920px;height:1080px;position:relative;overflow:hidden;background:${C.cream};padding:110px 150px 150px;display:flex;flex-direction:column;justify-content:center;break-after:page}
.s:last-child{break-after:auto}
.bara{position:absolute;left:0;top:0;width:100%;height:14px;background:var(--k)}
footer{position:absolute;left:150px;right:150px;bottom:54px;display:flex;align-items:center;gap:30px;border-top:2px solid ${C.linie};padding-top:24px}
footer .f{font-size:22px;color:${C.grafit};font-weight:500}
footer .cap{color:var(--kt);font-weight:600}
footer .nr{margin-left:auto}
.wm{display:block}
.eb{margin:0;font-size:24px;font-weight:600;letter-spacing:.16em;text-transform:uppercase;color:var(--kt)}
h1,h2,h3{margin:0;font-weight:700;text-wrap:balance}
h1{font-size:132px;line-height:1.02;letter-spacing:-.045em;margin-top:30px;max-width:1500px}
.q{font-size:96px;line-height:1.12;letter-spacing:-.03em;margin-top:34px;max-width:1560px}
.q2{margin-top:0}
.sau{margin:26px 0 22px;font-size:30px;font-weight:600;color:${C.grafit};text-transform:uppercase;letter-spacing:.16em}
.t{font-size:68px;line-height:1.1;letter-spacing:-.03em;margin-top:24px;max-width:1560px}
.lead{font-size:36px;line-height:1.4;color:${C.grafit};margin:30px 0 0;max-width:1450px}
.lead b{color:${C.ink};font-weight:600}
.nota{margin:64px 0 0;padding:6px 0 6px 26px;border-left:8px solid var(--k);font-size:32px;line-height:1.4;color:${C.grafit};max-width:1500px}
.nota.mare{font-size:40px;color:${C.ink};font-weight:500}
.cop{padding-top:0;justify-content:flex-start}
.banda{display:flex;height:18px;margin:0 -150px}
.banda i{flex:1}
.copc{margin-top:190px}
.cop .eb{color:${C.anticipare[1]}}
.cop .lead{font-size:40px;margin-top:44px;max-width:1300px}
.cards{display:grid;gap:30px;margin-top:56px}
.card{background:${C.hartie};border-radius:28px;border-top:14px solid var(--k);padding:42px 46px}
.card h3{font-size:46px;letter-spacing:-.02em;color:var(--kt)}
.card p{margin:18px 0 0;font-size:34px;line-height:1.38}
.cards.mic{gap:24px;margin-top:40px}
.cards.mic .card{padding:30px 40px}
.cards.mic .card h3{font-size:38px}
.cards.mic .card p{font-size:30px;margin-top:12px}
.lead + .cards{margin-top:44px}
.cards + .nota{margin-top:56px}
.lst{list-style:none;margin:44px 0 0;padding:0;display:flex;flex-direction:column;gap:18px}
.lst li{display:grid;grid-template-columns:64px 1fr;gap:28px;align-items:center;background:${C.hartie};border-radius:22px;padding:22px 34px}
.lst .n{width:60px;height:60px;border-radius:14px;background:var(--k);color:#fff;font-size:32px;font-weight:700;display:grid;place-items:center}
.lst p{margin:0;font-size:36px;line-height:1.3}
.lst b{font-weight:700}
.trei{display:grid;grid-template-columns:repeat(3,1fr);gap:30px;margin-top:70px}
.trei div{background:${C.hartie};border-radius:28px;border-top:14px solid var(--k);height:300px;display:flex;align-items:center;justify-content:center}
.trei span{font-size:64px;white-space:nowrap;font-weight:700;letter-spacing:-.03em;color:var(--kt)}
.scala{display:flex;gap:22px;margin-top:56px}
.scala span{width:120px;height:120px;border-radius:24px;background:${C.hartie};border:4px solid var(--k);color:var(--kt);font-size:56px;font-weight:700;display:grid;place-items:center}
`;

const page = (body, title) => `<!DOCTYPE html><html lang="ro"><head><meta charset="utf-8"><meta name="color-scheme" content="light"><title>${title}</title><style>${css}</style></head><body>${body}</body></html>`;
const all = page(S.map(section).join('\n'), 'Workshop de team coaching, Wise Teams');

// Verificări: zero em/en-dash, zero interpuncte, zero sedile.
const text = all.replace(/<style>[\s\S]*?<\/style>/, '');
for (const [re, nume] of [[/[—–]/, 'em/en-dash'], [/·/, 'interpunct'], [/[şţŞŢ]/, 'sedilă'], [/light-dark\(/, 'light-dark()']]) {
  if (re.test(text)) throw new Error('Găsit: ' + nume);
}
writeFileSync(join(HERE, `${NUME}.html`), all);

const tmp = mkdtempSync(join(tmpdir(), 'deck-wise-'));
const run = (args) => execFileSync(CHROME, ['--headless=new', '--no-first-run', '--no-default-browser-check', '--hide-scrollbars',
  `--user-data-dir=${join(tmp, 'prof')}`, ...args], { stdio: 'ignore' });

rmSync(OUT_PNG, { recursive: true, force: true });
mkdirSync(OUT_PNG, { recursive: true });
S.forEach((s, i) => {
  const f = join(tmp, `s${i + 1}.html`);
  writeFileSync(f, page(section(s, i), 'slide'));
  const nr = String(i + 1).padStart(2, '0');
  run(['--window-size=1920,1080', `--screenshot=${join(OUT_PNG, `slide-${nr}.png`)}`, 'file://' + f]);
  if (i === 0 || i === 9) run(['--force-dark-mode', '--window-size=1920,1080', `--screenshot=${join(OUT_PNG, `dark-${nr}.png`)}`, 'file://' + f]);
});
run(['--no-pdf-header-footer', `--print-to-pdf=${join(HERE, `${NUME}.pdf`)}`, 'file://' + join(HERE, `${NUME}.html`)]);
rmSync(tmp, { recursive: true, force: true });
console.log(`gata: ${TOTAL} slide-uri`);
