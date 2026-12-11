// Perform Under Pressure, fișa de curs v1 (Ioana, 2026-12-11).
// Alex, 11.12: „hai să mai lucrăm puțin la ea”, apoi textul nou din iCloud
// (Real Time Insights/1 În lucru/Perform Under Pressure – Insights master.md, secțiunea „Adăugat de Alex, 2026-12-11”).
// Structura aprobată pentru cursuri (D-130): Self Reflection → Despre ce a fost cursul (schemele) → Key Insights pliate → Întrebările cu care plec.
// Fără module și fără „Recomandarea mea”.
//
// Pornește de la pagina construită de site/build.mjs cu formatul fișei de curs (v6, live pe Solution Surfers),
// ca markup-ul să fie cel real. Rulare (dintr-o copie a repo-ului în care perform-under-pressure.md e scris ca modul):
//   OUT=<folder> PREVIZUALIZARE=1 node site/build.mjs
//   node gen-v1.mjs <folder>/real-time-insights/perform-under-pressure/index.html <folder>/assets
// Scrie v1.html și copiază în assets/ CSS-ul și scriptul live (instantaneu), fonturile și granulația.
//
// Textul lui Alex: așezat, nu rescris. Singurele corecturi: de tastare (lista e în nota-mike-v1.md).
import { readFileSync, writeFileSync, copyFileSync, mkdirSync, readdirSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
const AICI = dirname(fileURLToPath(import.meta.url));
const [PAG, ASSETS] = process.argv.slice(2);
if (!PAG || !ASSETS) { console.error('Folosire: node gen-v1.mjs <pagina.html> <assets>'); process.exit(1); }

mkdirSync(join(AICI, 'assets/fonts'), { recursive: true });
copyFileSync(join(ASSETS, 'site.css'), join(AICI, 'assets/site-live.css'));
copyFileSync(join(ASSETS, 'rti.js'), join(AICI, 'assets/rti-live.js'));
copyFileSync(join(ASSETS, 'grain.png'), join(AICI, 'assets/grain.png'));
for (const f of readdirSync(join(ASSETS, 'fonts'))) copyFileSync(join(ASSETS, 'fonts', f), join(AICI, 'assets/fonts', f));

const schimba = (s, din, la) => { if (!s.includes(din)) throw new Error('Nu găsesc: ' + din.slice(0, 70)); return s.replace(din, la); };
const intre = (s, inceput, sfarsit, la) => {
  const i = s.indexOf(inceput), j = s.indexOf(sfarsit, i);
  if (i < 0 || j < 0) throw new Error('Nu găsesc intervalul: ' + inceput.slice(0, 50));
  return s.slice(0, i) + la + s.slice(j + sfarsit.length);
};

// ---------------- textul lui Alex ----------------
// Self Reflection: primul paragraf e titlul (ca la Solution Surfers). Paranteza rămâne, mai discretă.
const REFL_TITLU = `M-a bucurat să descopăr că niște tehnici simple <span class="pup-par">(pe care eu le-aș fi considerat poate prea banale, datorită faptului că m-am lovit de mai multe ori de ele)</span> sunt, de fapt, tehnici folosite în antrenamentul Navy SEAL.`;
// Paragraful despre corp e unul singur la Alex; propun să-l despart în trei, fără să schimb vreun cuvânt.
const REFL_P = [
  `Am descoperit de foarte multe ori că să lucrezi cu corpul este ceva valoros, pentru că am auzit despre abordările somatice. Cu toate astea datorită autorității cu care povestește Mark Divine, de data asta, s-a lipit de mine informația.`,
  `El insistă destul de mult pe faptul că, asupra fiziologiei, ai control direct. Și dacă ești agitat, de exemplu, este foarte greu să te conectezi cu creativitatea. Și susține că este mai ușor să-ți schimbi starea interioară prin intermediul corpului, iar asta te va ajuta să îți schimbi starea mentală.`,
  `Practic, m-a ajutat să văd <span class="ev">corpul ca pe un instrument pe care îl am foarte la îndemână</span>. Până acum, abordările somatice mi se păreau mai degrabă mistice. N-am întâlnit eu neapărat niște explicații pragmatice.`,
];
// finalul textului lui Alex: mintea ca „the master”
const REFL_FINAL = `Aici a fost fascinant pentru mine cu câtă autoritate vorbește cu mintea lui. Eu din asta am rămas surprins cum el se comportă cu mintea lui ca și cum el este <i lang="en">the master</i> și mintea îl servește și mi-am dat seama că <span class="ev">uneori eu văd mintea ca fiind „the master”</span>.`;

const MINTE = `La minte, este despre capacitatea de a-ți antrena dialogul interior pentru a se prinde când ajunge într-o zonă distructivă, apoi a pune stop și a înlocui cu convingeri utile.`;
const WIR = [
  ['w', 'Witness', 'înseamnă să fii foarte conștient de pattern-urile tale.'],
  ['i', 'Intercept', 'înseamnă să te prinzi când intri în acel pattern.'],
  ['r', 'Redirect', 'înseamnă să ai un răspuns care funcționează, prin care să redirecționezi atenția minții tale. Trebuie să-ți oferi un alt adevăr despre tine, mai valoros.'],
];
// cele două exemple ale lui Alex, cu propozițiile lui așezate pe cei trei pași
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
const CONCLUZIE = 'Este pur și simplu o rescriere a circuitelor tale neuronale, până când devin naturale. La triggeri existenți, adaugi convingeri utile care te ajută să faci reframing.';
// Esența din 07.12, cu „Redirect” în loc de „Rewrite” la pasul 3
const ESENTA = {
  titlu: 'Esența cursului: toată înțelepciunea în 4 pași',
  pasi: [
    '<span lang="en">Train your focus through meditation</span>, ca să-ți stăpânești fiziologia.',
    '<span lang="en">Visualize who you want to be.</span>',
    '<a href="#wirH">Witness / Intercept / Redirect</a>: îți observi starea, o intercepți și o rescrii (<span lang="en">change your state</span>).',
    '<span lang="en">Take the smallest action.</span>',
  ],
  pe_scurt: 'focusing on the right things for the right reasons.',
};

// ---------------- markup ----------------
const pill = (t, cls = '') => `<span class="pup-p${cls ? ' ' + cls : ''}" lang="en">${t}</span>`;
const refl = `<section class="refl pup-refl" aria-labelledby="reflH">
  <p class="cap">Self Reflection</p>
  <h3 class="titlu-r" id="reflH">${REFL_TITLU}</h3>
  ${REFL_P.map(p => `<p>${p}</p>`).join('\n  ')}
  <p class="pup-final">${REFL_FINAL}</p>
</section>`;

const despre = `<section class="bloc" aria-labelledby="modH">
  <h3 class="cap" id="modH">Despre ce a fost cursul?</h3>
  <div class="pup-s pup-bmia" role="group" aria-labelledby="bmiaH">
    <p class="pup-et" id="bmiaH">Schema cursului</p>
    <ol class="pup-patru" aria-label="Body, Mind, Imagination, Attention control">
      <li>${pill('Body')}</li><li class="on">${pill('Mind')}</li><li>${pill('Imagination')}</li><li>${pill('Attention control')}</li>
    </ol>
    <p class="pup-def"><b lang="en">Mind.</b> ${MINTE}</p>
  </div>
  <div class="pup-s pup-wir" role="group" aria-labelledby="wirH">
    <p class="pup-et" id="wirH" lang="en">Witness – Intercept – Redirect</p>
    <dl class="pup-trei">
      ${WIR.map(([k, n, d]) => `<div class="${k}"><dt>${pill(n)}</dt><dd>${d}</dd></div>`).join('\n      ')}
    </dl>
    ${EXEMPLE.map((e, k) => `<div class="pup-ex">
      <p class="pup-ex-t">${e.intro}</p>
      <ol class="pup-traseu">${e.pasi.map((p, i) => `<li class="${WIR[i][0]}"><span class="pup-m" lang="en">${WIR[i][1]}</span><p>${p}</p></li>`).join('')}</ol>
    </div>`).join('\n    ')}
    <p class="pup-concl">${CONCLUZIE}</p>
  </div>
  <div class="esenta pup-esenta">
    <h4 class="cap">${ESENTA.titlu}</h4>
    <ol>${ESENTA.pasi.map(p => `<li>${p}</li>`).join('')}</ol>
    <p class="pe-scurt"><b>Pe scurt:</b> <span lang="en">${ESENTA.pe_scurt}</span></p>
  </div>
</section>`;

let h = readFileSync(PAG, 'utf8')
  .replace(/<link rel="preload"[^>]*>\n?/g, '')
  .replace(/<link rel="icon"[^>]*>\n?/g, '').replace(/<link rel="apple-touch-icon"[^>]*>\n?/g, '')
  .replace(/<link rel="stylesheet" href="\/assets\/site\.css[^"]*">/, '<link rel="stylesheet" href="assets/site-live.css">\n<link rel="stylesheet" href="assets/pup-v1.css">')
  .replace(/src="\/assets\/rti\.js[^"]*"/, 'src="assets/rti-live.js"')
  .replace(/<title>[^<]*<\/title>/, '<title>Perform Under Pressure · fișa de curs · mock-up v1</title>')
  .replace('<body class="page rti-pag rti-una">', '<body class="page rti-pag rti-una pup-v1">');

// antetul: fără module (eticheta de sus ca la fișele simple)
h = schimba(h, 'Curs · Self Leadership · Modulul 1 <span class="ciorna">', 'Curs · Self Leadership · terminat pe 7 decembrie 2026 <span class="ciorna">');
h = h.replace(/\s*<nav class="mod-rand"[\s\S]*?<\/nav>/, '');
// reflecția
h = intre(h, '<section class="refl"', '</section>', refl);
// despre ce a fost cursul
h = intre(h, '<section class="bloc" aria-labelledby="modH">', '</section>', despre);
// Key Insights: „Cum o aplic” ca la fișele simple; titlurile în engleză
h = h.replace(/<p>APLIC ([^<]*)<\/p>/g, '<p class="aplic"><b>Cum o aplic:</b> $1</p>');
h = h.replace(/<span><b>([^<]*)<\/b><\/span><\/summary>/g, '<span><b lang="en">$1</b></span></summary>');
// întrebările: ritualul de seară, în engleză
h = h.replace(/<p>„(What [^<]*)”<\/p><small>Self Reflection<\/small>/g, '<p lang="en">„$1”</p><small>Ritual de seară</small>');
// jos: navigarea dintre intrări, ca acum (fără module)
h = schimba(h, '<nav class="f-nav" aria-label="Celelalte module"><span></span></nav>', '<nav class="f-nav" aria-label="Alte intrări"><a class="fn" data-dir="-1" href="https://alexandrumolea.com/real-time-insights/solution-surfers-modulul-3/">‹ Mai nou</a><span></span></nav>');
if (/APLIC|TITLU|PLACEHOLDER|Modulul 1/.test(h)) throw new Error('A rămas un marcaj de lucru în pagină.');
writeFileSync(join(AICI, 'v1.html'), h);
console.log('v1.html');
