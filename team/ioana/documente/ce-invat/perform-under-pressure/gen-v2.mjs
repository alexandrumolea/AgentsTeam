// Perform Under Pressure, fișa de curs v2 (Ioana, 2026-12-11): conținutul pe cele patru capitole.
// Alex, 11.12: „Mi-ar plăcea să structurăm și insight-urile pe cele patru capitole. Când dai click pe body, să fie informațiile
// despre body. Momentan, informațiile despre corp sunt în insight-ul principal și nu prea are sens pentru mine așa.”
// Sursa: iCloud, Real Time Insights/1 În lucru/Perform Under Pressure – Insights master.md (tot fișierul, inclusiv „Alte insights”).
//
// Rulare (din acest folder, fără argumente): node gen-v2.mjs
// Pornește de la v1.html (markup-ul real al site-ului: bara de sus, fișa, subsolul, contactul) și înlocuiește conținutul fișei.
// Stilurile noi: assets/pup-v2.css (peste assets/site-live.css). Comutarea: radio + :has(), fără script; assets/pup-v2.js doar
// readuce capitolul în ecran când îl schimbi de jos (de pe „Mai departe” sau din Esență).
//
// Textul lui Alex: așezat, nu rescris. Fiecare text stă o singură dată aici.
//
// Alex, 11.12 seara (secțiunea „Adăugiri Alex (2026-12-11, seara)” din master): ordinea e una singură, 1 Body, 2 Mind,
// 3 Imagination, 4 Attention control; banda „Esența cursului: toată înțelepciunea în 4 pași” se scoate („bucata asta o scoatem”),
// deci și etichetele „pasul N din 4”. Pașii rămân în capitolele lor, fără număr; „Take the smallest action.” stă la Attention control.
// Nou la Attention control: un paragraf și un key insight. Nou la întrebări: trigger, spirala, mantra.
import { readFileSync, writeFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
const AICI = dirname(fileURLToPath(import.meta.url));

const schimba = (s, din, la) => { if (!s.includes(din)) throw new Error('Nu găsesc: ' + din.slice(0, 70)); return s.replace(din, la); };
const intre = (s, inceput, sfarsit, la) => {
  const i = s.indexOf(inceput), j = s.indexOf(sfarsit, i);
  if (i < 0 || j < 0) throw new Error('Nu găsesc intervalul: ' + inceput.slice(0, 50));
  return s.slice(0, i) + la + s.slice(j + sfarsit.length);
};
const en = t => `<span lang="en">${t}</span>`;

// ================= textul lui Alex =================
// Self Reflection, sus și scurtă: titlul (Navy SEAL) și finalul cu mintea ca „the master”
const REFL_TITLU = `M-a bucurat să descopăr că unele tehnici simple<span class="pup-par">, pe care le folosesc și eu uneori,</span> fac parte din antrenamentul Navy SEAL.`;
const REFL_FINAL = `Dar poate și mai interesantă a fost perspectiva lui Mark Divine asupra relației cu propria minte. M-a surprins autoritatea cu care vorbește despre ea: el este cel care conduce, iar mintea este cea care trebuie să-l urmeze.</p>
  <p>Mi-am dat seama că eu am avut mai degrabă tendința să privesc mintea ca pe un partener cu care trebuie să colaborez mereu, nu ca pe ceva ce pot învăța să și conduc.</p>
  <p>Cred că aici am descoperit un <i lang="en">blindspot</i>: am respins atât de mult zona de <i lang="en">affirmations</i> și <i lang="en">positive thinking</i>, încât am ajuns să resping, poate fără să-mi dau seama, și ideea că pot avea o influență mai puternică asupra propriei minți. <span class="ev">Că uneori, eu pot fi comandantul și ea executantul.</span>`;

// Body: paragraful lui Alex despre corp (din reflecție), despărțit în trei fără să schimb vreun cuvânt
const CORP_P = [
  `Am mai auzit în trecut că a lucra cu corpul este valoros. Am auzit despre abordări somatice. Până acum, abordările somatice mi se păreau mai degrabă ușor exagerate. Poate că n-am întâlnit eu neapărat niște explicații pragmatice sau nu le-am dat suficientă importanță.`,
  `Cu toate astea datorită autorității cu care povestește Mark Divine, de data asta, s-a lipit de mine informația.`,
  `El insistă pe faptul că, asupra fiziologiei, ai control direct. Și dacă ești agitat, de exemplu, este foarte greu să te conectezi cu creativitatea și să sari direct în acea stare. Susține că este mai ușor să-ți schimbi starea interioară prin intermediul corpului, iar apoi va fi mai ușor să-ți schimbi starea mentală. Ca și cum corpul este un „container” pentru mentalitatea pe care ți-o dorești. Este greu să te comporți cu relaxare, dacă nu o creezi mai întâi în corp.`,
  `În concluzie, <span class="ev">corpul ar putea fi privit ca un instrument pe care îl am la îndemână</span>.`,
];
const INS = {
  body: { titlu: 'The body is the soil in which you plant',
    ideea: 'Unde merge corpul, mintea urmează. Pui mai întâi corpul în ordine, ca să ai condițiile să-ți pui apoi mintea în ordine, astfel încât să poată susține o gândire eficientă.',
    aplic: 'Înainte de un moment cu miză, încep cu corpul (respirație, postură, mișcare) și abia apoi trec la gânduri și decizii.' },
  slow: { titlu: 'Slow is smooth and smooth is fast',
    ideea: 'Ritmul lent duce la fluiditate, iar fluiditatea te face de fapt rapid.',
    aplic: 'Când simt presiunea să mă grăbesc, încetinesc conștient ca să fac pașii curat, știind că așa ajung mai repede.' },
  // Alex, 11.12 seara: key insight-ul de la Attention control (doar titlul, exact cum l-a scris)
  rezultate: { titlu: 'What brings results? Focusing on the right things for the right reason. That is what working smart means.' },
  training: { titlu: 'You fall back to the level of your training',
    ideea: 'Sub presiune nu te ridici la nivelul așteptărilor, ci cobori la nivelul antrenamentului tău.',
    aplic: 'Exersez dinainte, în condiții cât mai apropiate de realitate, lucrurile pe care vreau să le fac bine când e presiune.' },
};

// Mind
const MINTE = `La minte, este despre capacitatea de a-ți antrena dialogul interior pentru a se prinde când ajunge într-o zonă distructivă, apoi a pune stop și a înlocui cu convingeri utile.`;
const WIR = [
  ['w', 'Witness', 'înseamnă să fii foarte conștient de pattern-urile tale.'],
  ['i', 'Intercept', 'înseamnă să te prinzi când intri în acel pattern.'],
  ['r', 'Redirect', 'înseamnă să ai un răspuns care funcționează, prin care să redirecționezi atenția minții tale. Trebuie să-ți oferi un alt adevăr despre tine, mai valoros.'],
];
const EXEMPLE = [
  { intro: 'De exemplu, la mine:', pasi: [
    'observ că sunt foarte multe lucruri care încep să mă copleșească.',
    'Observ că încep să mă agit în interior și că gândurile mele nu se mai așează.',
    'Îmi amintesc zicala: <span class="ev da" lang="en">„Slow is smooth, and smooth is fast.”</span>',
  ] },
  { intro: 'Alt exemplu pe care mi l-am creat datorită cursului:', pasi: [
    'observ că mă simt inconfortabil într-un context sau chiar în relație cu o persoană',
    'mă surprind în timp ce îmi vine să îmi iau telefonul sau să simt o tensiune în interior',
    'în loc să gândesc: <span class="ev nu">„Oare cât mai durează situația?” asta sau „ce neplăcută este”.</span><br>îmi spun: <span class="ev da">„Există doar acest moment și nimic altceva, așa că mai bine aș prelua răspunderea asupra lui”</span>',
  ] },
];
const CONCLUZIE = 'Este pur și simplu o rescriere a circuitelor tale neuronale, un antrenament al gândurilor, până când devin naturale. La triggeri existenți, adaugi convingeri utile care te ajută să faci reframing în diverse situații.';

// Pașii din esența de la 07.12 (pasul „Redirect” în loc de „Rewrite”, ca în v1), fiecare în capitolul lui, fără număr
// (banda Esenței e scoasă, Alex 11.12 seara). „Pe scurt” nu mai apare: îl spune acum key insight-ul de la Attention control.
const PAS = {
  att: `${en('Train your focus through meditation')}, ca să-ți stăpânești fiziologia.`,
  img: en('Visualize who you want to be.'),
  mind: `${en('Witness / Intercept / Redirect')}: îți observi starea, o intercepți și o rescrii (${en('change your state')}).`,
  mic: en('Take the smallest action.'),
};
// Attention control, Alex 11.12 seara (exact): stă imediat după meditație, apoi pasul mic
const ATENTIE_PAS_MIC = 'Attention control mai înseamnă nu doar să-ți antrenezi focusul, ci și să-ți duci atenția pe primul pas mic și să ai încredere că următorul pas mic apare după ce l-ai făcut pe primul.';

// Attention control: „Alte insights” (Alex, 11.12)
const RITUAL_MIEZ = 'Pentru a-ți antrena skill-ul de a reacționa bine sub presiune, trebuie să te antrenezi în afara momentelor de presiune, iar pentru asta sunt utile ritualuri.';
// „Recomandare: 20 minute de meditație dimineața, apoi o recalibrare la prânz și apoi 20 minute seara.” așezată pe cele trei momente
const ZI = [['Dimineața', '20 minute de meditație'], ['La prânz', 'o recalibrare'], ['Seara', '20 minute']];
const RITUAL_TREI = '3 ritualuri în momentele cheie ale zilei pentru a te regenera constant.';

// „Întrebările cu care plec”
const PLEC_INTRO = 'Ritualul de seară mi-a plăcut că include și întrebarea: „La ce trebuie să renunț.”';
// Alex, 11.12 seara: trei întrebări noi, care merg împreună (trigger → spirala → mantra). Le așez ca al doilea grup,
// „Când apare presiunea”, fiecare legată de pasul ei din Witness – Intercept – Redirect (capitolul Mind).
const PRESIUNE = [
  ['What is the trigger?', 'Witness'],
  ['What is the downward spiral?', 'Intercept'],
  ['What is your mantra to get out of it?', 'Redirect'],
];

// ================= capitolele =================
const CAP = [
  { k: 'body', nume: 'Body' },
  { k: 'mind', nume: 'Mind' },
  { k: 'img', nume: 'Imagination' },
  { k: 'att', nume: 'Attention control' },
];
const pas = (k, cls = '') => `<div class="cs-es${cls}"><p class="cs-es-t">${PAS[k]}</p></div>`;
const insight = x => `<li><p class="cs-ins-t" lang="en">${x.titlu}</p>${x.ideea ? `<p>${x.ideea}</p>` : ''}${x.aplic ? `<p class="aplic"><b>Cum o aplic:</b> ${x.aplic}</p>` : ''}</li>`;
const insights = l => `<div class="cs-ins"><p class="cs-et">Key Insights · ${l.length}</p><ol>${l.map(insight).join('')}</ol></div>`;
const pill = t => `<span class="pup-p" lang="en">${t}</span>`;

const CONTINUT = {
  body: `<div class="cs-refl-c">
      <p class="cap">Self Reflection</p>
      ${CORP_P.map(p => `<p>${p}</p>`).join('\n      ')}
    </div>
    ${insights([INS.body, INS.slow])}`,
  mind: `<p class="cs-lead">${MINTE}</p>
    ${pas('mind')}
    <div class="pup-s pup-wir" role="group" aria-labelledby="wirH">
      <p class="pup-et" id="wirH" lang="en">Witness – Intercept – Redirect</p>
      <dl class="pup-trei">
        ${WIR.map(([k, n, d]) => `<div class="${k}"><dt>${pill(n)}</dt><dd>${d}</dd></div>`).join('\n        ')}
      </dl>
      ${EXEMPLE.map(e => `<div class="pup-ex">
        <p class="pup-ex-t">${e.intro}</p>
        <ol class="pup-traseu">${e.pasi.map((p, i) => `<li class="${WIR[i][0]}"><span class="pup-m" lang="en">${WIR[i][1]}</span><p>${p}</p></li>`).join('')}</ol>
      </div>`).join('\n      ')}
      <p class="pup-concl">${CONCLUZIE}</p>
    </div>`,
  img: `${pas('img', ' mare')}
    <p class="cs-lead cs-lead-mic"><strong>Vizualizare</strong> = A practica în mintea ta cum ar fi, cum se simte să fii persoana care obține un anumit lucru.</p>
    <div class="cs-zi cs-img-echipa" role="group" aria-labelledby="imgEH">
      <p class="cs-et" id="imgEH">Pentru echipe</p>
      <p class="cs-miez">Dar mai are o aplicare interesantă, o misiune de echipă, poate fi transformată într-un exercițiu de vizualizare de grup, în care toată echipa trece prin pașii pe care îi au de făcut și cum ajung mai exact la succes.</p>
      <p class="cs-zi-n">Foarte potrivit pentru coaching de echipă.</p>
    </div>`,   // Alex, 11.12 seara (exact)
  att: `${pas('att')}
    <p class="cs-lead cs-lead-mic">${ATENTIE_PAS_MIC}</p>
    ${pas('mic', ' cs-es-mic')}
    <div class="cs-zi" role="group" aria-labelledby="ziH">
      <p class="cs-miez" id="ziH">${RITUAL_MIEZ}</p>
      <p class="cs-et">Recomandare</p>
      <ol class="cs-zi-l">${ZI.map(([cand, ce], i) => `<li class="z${i + 1}"><span class="cs-zi-c">${cand}</span><span class="cs-zi-t">${ce}</span>${i === 2 ? '<a class="cs-zi-a" href="#pH">Ritualul de seară <span aria-hidden="true">↓</span></a>' : ''}</li>`).join('')}</ol>
      <p class="cs-zi-n">${RITUAL_TREI}</p>
    </div>
    ${insights([INS.rezultate, INS.training])}`,
};

const nav = `<fieldset class="cs-nav">
    <legend class="cs-et">Schema cursului <span class="cs-hint">· alege un capitol</span></legend>
    <ol>${CAP.map((c, i) => `<li><input type="radio" name="capitol" id="c-${c.k}" value="${c.k}"${i ? '' : ' checked'}><label for="c-${c.k}"><span class="nr" aria-hidden="true">${i + 1}</span><span lang="en">${c.nume}</span></label></li>`).join('')}</ol>
  </fieldset>`;

const panou = (c, i) => {
  const urm = CAP[i + 1];
  const jos = urm
    ? `<label class="cs-urm" for="c-${urm.k}">Mai departe: <span class="nr" aria-hidden="true">${i + 2}</span> <span lang="en">${urm.nume}</span> <span aria-hidden="true">›</span></label>`
    : `<a class="cs-urm" href="#pH">Mai departe: Întrebările cu care plec <span aria-hidden="true">↓</span></a>`;
  return `<section class="cs-pan" id="p-${c.k}" aria-labelledby="pt-${c.k}">
    <h4 class="cs-pan-t" id="pt-${c.k}"><span class="nr" aria-hidden="true">${i + 1}</span><span lang="en">${c.nume}</span><small>capitolul ${i + 1} din 4</small></h4>
    ${CONTINUT[c.k]}
    <div class="cs-jos">${jos}</div>
  </section>`;
};

const refl = `<section class="refl pup-refl cs-refl-s" aria-labelledby="reflH">
  <p class="cap">Self Reflection</p>
  <h3 class="titlu-r" id="reflH">${REFL_TITLU}</h3>
  <p>${REFL_FINAL}</p>
</section>`;

const capitole = `<section class="bloc cs-capitole" aria-labelledby="modH">
  <h3 class="cap" id="modH">Despre ce a fost cursul?</h3>
  ${nav}
  <div class="cs-panouri">
  ${CAP.map(panou).join('\n  ')}
  </div>
</section>`;

// ================= pagina =================
let h = readFileSync(join(AICI, 'v1.html'), 'utf8')
  .replace('<title>Perform Under Pressure · fișa de curs · mock-up v1</title>', '<title>Perform Under Pressure · fișa de curs · mock-up v2</title>')
  .replace('<link rel="stylesheet" href="assets/pup-v1.css">', '<link rel="stylesheet" href="assets/pup-v2.css">')
  .replace('<body class="page rti-pag rti-una pup-v1">', '<body class="page rti-pag rti-una pup-v2">')
  .replace('<script src="assets/rti-live.js" defer></script>', '<script src="assets/rti-live.js" defer></script>\n<script src="assets/pup-v2.js" defer></script>');

// coloanele: stânga reflecția scurtă, dreapta capitolele (fără banda Esenței dedesubt)
h = intre(h, '<div class="lat"><div class="col-r">', '</div></div><section class="pachet"',
  `<div class="lat"><div class="col-r">${refl}</div><div class="col-c">${capitole}</div></div>\n<section class="pachet"`);
// întrebările: fraza lui Alex deasupra, iar cardul „let go” e cel care i-a plăcut
h = schimba(h, '</div></div>\n  <ol class="carti">', `</div></div>\n  <p class="cs-plec-intro">${PLEC_INTRO}</p>\n  <ol class="carti">`);
h = schimba(h, '<li class="eu"><span class="qm" aria-hidden="true">?</span><p lang="en">„What do I need to let go of?”', '<li class="eu cs-a-placut"><span class="qm" aria-hidden="true">?</span><p lang="en">„What do I need to let go of?”');
// al doilea grup de întrebări, după cele 3 din ritualul de seară (neschimbate)
const presiune = `<div class="cs-plec-g"><p class="cs-et" id="prH">Când apare presiunea</p><label class="cs-plec-l" for="c-mind"><span><span lang="en">Witness – Intercept – Redirect</span>, în <span lang="en">Mind</span>&nbsp;<span aria-hidden="true">›</span></span></label></div>
  <ol class="carti cs-presiune" aria-labelledby="prH">${PRESIUNE.map(([q, w], i) => `<li class="${WIR[i][0]}"><span class="qm" aria-hidden="true">?</span><p lang="en">„${q}”</p><small lang="en">${w}</small></li>`).join('')}</ol>`;
h = schimba(h, '<small>Ritual de seară</small></li></ol>\n</section>', `<small>Ritual de seară</small></li></ol>\n  ${presiune}\n</section>`);
if (/Key Insights · 3|pup-esenta|APLIC|cs-esenta|Esența cursului|din 4<\/p>|pasul \d/.test(h)) throw new Error('A rămas ceva vechi în pagină.');
writeFileSync(join(AICI, 'v2.html'), h);
console.log('v2.html');
