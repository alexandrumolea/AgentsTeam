// Generatorul elementului viu de pe pagina Alignment (Ioana, 2026-12-02).
// Scrie SVG-urile între marcajele <!-- unda:… --> din content/innovations/alignment.html.
// Rulare, din rădăcina repo-ului: node team/ioana/documente/alignment-viu/gen.mjs
// Fără JavaScript pe pagină: mișcarea e SMIL (liniile) + CSS (respirația prezențelor).
// Alex, 2026-12-02: „Poate doar să se miște acele linii, fără să vedem cum se transmite mesajul de la o persoană la alta.”
// Deci: nimic nu călătorește pe fir (fără pulsuri, fără zgomot, fără bariere). Liniile doar se ondulează pe loc:
// fiecare punct urcă și coboară pe verticală, x rămâne fix, deci nu apare nicio creastă care avansează.
import { readFileSync, writeFileSync } from 'node:fs';

// 2026-12-02: „liniile de sus se văd puțin pixelat” (Alex). Cauza: rotunjirea la întregi a punctelor de control.
// Pe o undă de amplitudine ~30 cu puncte la 11 unități, eroarea de ±0,5 schimba panta la fiecare segment: mici frânturi pe curbă.
// Acum păstrăm două zecimale (în viewBox-ul de 1000 al drumului, întinderea pe lățime le mărește și mai mult).
const r = n => Math.round(n * 100) / 100;
// Catmull-Rom → cubice; aceeași structură pentru orice cadru (morph-ul SMIL cere asta)
function curba(pts){
  let d = `M${r(pts[0][0])} ${r(pts[0][1])}`;
  for (let i = 0; i < pts.length - 1; i++){
    const p0 = pts[Math.max(0, i - 1)], p1 = pts[i], p2 = pts[i + 1], p3 = pts[Math.min(pts.length - 1, i + 2)];
    d += `C${r(p1[0] + (p2[0] - p0[0]) / 6)} ${r(p1[1] + (p2[1] - p0[1]) / 6)} ${r(p2[0] - (p3[0] - p1[0]) / 6)} ${r(p2[1] - (p3[1] - p1[1]) / 6)} ${r(p2[0])} ${r(p2[1])}`;
  }
  return d;
}

// ---------- 1 · unda din primul ecran: două prezențe și spațiul dintre ele ----------
const X0 = 100, X1 = 460, CY = 100, N = 32;
const unda = (comps, dy = 0) => curba(Array.from({ length: N + 1 }, (_, k) => {
  const t = k / N, env = Math.pow(Math.sin(Math.PI * t), .7);
  return [X0 + (X1 - X0) * t, CY + dy + env * comps.reduce((s, [a, f, ph]) => s + a * Math.sin(2 * Math.PI * f * t + ph), 0)];
}));

// cadrele: puțin încâlcit (3) → se limpezește → aceeași lungime de undă
// pornirea e doar puțin încâlcită: armonice joase (≤ 5,8 cicluri), ca liniile să nu pară nervoase
const A = [[[30,3,.3],[8,5,1.1]], [[30,3.2,1.4],[9,4.6,2.6]], [[32,2.8,2.2],[7,5.2,.2]], [[30,2.3,.6],[3,4,1]], [[32,2,0]]];
const B = [[[30,3.8,2],[8,5.6,.5]], [[32,3.6,.8],[9,5.2,1.9]], [[28,3.4,3.1],[7,5.8,1.2]], [[29,2.5,2.4],[3,4.4,0]], [[32,2,.38]]];
const T = '0;.22;.44;.72;1', S = '.45 0 .55 1;.45 0 .55 1;.4 0 .2 1;.3 0 .2 1';
const morf = (cadre, dy = 0) => `<animate attributeName="d" begin="0s" dur="6.4s" fill="freeze" calcMode="spline" keyTimes="${T}" keySplines="${S}" values="${cadre.map(c => unda(c, dy)).join(';')}"/>`;
// respirația: undă staționară (nodurile stau pe loc); amplitudinea scade la 55 % și revine, în 6 s, ca o respirație.
const scad = (c, k) => c.map(([a, f, ph]) => [a * k, f, ph]);
const respira = (c, dy = 0) => `<animate attributeName="d" begin="6.4s" dur="6s" repeatCount="indefinite" calcMode="spline" keyTimes="0;.5;1" keySplines=".45 0 .55 1;.45 0 .55 1" values="${unda(c, dy)};${unda(scad(c, .55), dy)};${unda(c, dy)}"/>`;

const prezenta = (cx, cls, id) => `<g class="prez ${cls}"><circle class="halo" cx="${cx}" cy="${CY}" r="46"/><circle class="corp" cx="${cx}" cy="${CY}" r="28" fill="url(#${id})"/><circle class="miez" cx="${cx}" cy="${CY}" r="7"/></g>`;

const defs = `<defs>
<radialGradient id="al-g-a" cx=".35" cy=".3" r=".8"><stop offset="0" stop-color="#C9E9FB"/><stop offset=".55" stop-color="#8FD3F7"/><stop offset="1" stop-color="#4FA3F0"/></radialGradient>
<radialGradient id="al-g-b" cx=".35" cy=".3" r=".8"><stop offset="0" stop-color="#FFE2D2"/><stop offset=".55" stop-color="#F7B79A"/><stop offset="1" stop-color="#F28C3B"/></radialGradient>
</defs>`;

const heroViu = `<svg class="scena viu" viewBox="0 0 560 200" aria-hidden="true" focusable="false">${defs}
<defs><path id="al-wa" fill="none" pathLength="100" d="${unda(A[0])}">${morf(A)}${respira(A[4])}</path><path id="al-wb" fill="none" pathLength="100" d="${unda(B[0])}">${morf(B)}${respira(B[4])}</path></defs>
<use href="#al-wb" class="fir fir-b"/><use href="#al-wa" class="fir fir-a"/>
${prezenta(62, 'p-a', 'al-g-a')}${prezenta(498, 'p-b', 'al-g-b')}
</svg>`;

// rezerva statică (reduce motion): starea finală, aceeași lungime de undă
const heroStatic = `<svg class="scena static" viewBox="0 0 560 200" aria-hidden="true" focusable="false">${defs.replace(/id="al-g-/g, 'id="al-s-')}
<path class="fir fir-b" fill="none" d="${unda(B[4])}"/><path class="fir fir-a" fill="none" d="${unda(A[4])}"/>
${prezenta(62, 'p-a', 'al-s-a')}${prezenta(498, 'p-b', 'al-s-b')}
</svg>`;

// ---------- 2 · drumul și efectul: fire pe segmente, de la o bulină la următoarea ----------
// Alex, 2026-12-02 (runda 5): „Liniile nu trec prin mijlocul bulinelor.” + „Mișcarea liniilor este prea discretă la pași și la efecte.”
// De aceea firul nu mai e un singur SVG peste tot traseul, ci câte un segment în fiecare card, care pleacă din centrul bulinei lui
// și ajunge în centrul bulinei următoare. Centrul bulinei și capătul segmentului vin din aceleași variabile CSS (--px, --py),
// deci bulina stă pe fir la orice lățime. Segmentul e o coardă care vibrează: capetele (bulinele) sunt noduri fixe,
// mijlocul urcă și coboară, trecând dincolo de axă. Nimic nu călătorește.
const K = 24;
// o coardă: n bucle între capete, amplitudinea `a` (în px: SVG-ul are exact 40 px pe axa transversală)
const coarda = (n, a, vert) => curba(Array.from({ length: K + 1 }, (_, i) => {
  const t = i / K, o = 20 + a * Math.sin(Math.PI * n * t);
  return vert ? [o, 1000 * t] : [1000 * t, o];
}));
// vibrația: amplitudinea trece prin factorii `fx` (de ex. 1 → -0,7 → 1), 5 s, la nesfârșit
const vibreaza = (n, a, vert, fx, begin) => `<animate attributeName="d" dur="5s" begin="${begin}s" repeatCount="indefinite" calcMode="spline" keyTimes="0;.5;1" keySplines=".45 0 .55 1;.45 0 .55 1" values="${fx.map(k => coarda(n, a * k, vert)).join(';')}"/>`;
const grad = (id, vert, c0, c1) => `<linearGradient id="${id}" gradientUnits="userSpaceOnUse" x1="0" y1="0" x2="${vert ? 0 : 1000}" y2="${vert ? 1000 : 0}"><stop offset="0" stop-color="${c0}"/><stop offset="1" stop-color="${c1}"/></linearGradient>`;
// un segment (viu + static, lat + vertical); fire = [{n, a, fx, c0, c1}]
function segment(id, fire, begin, col = false){
  const svg = (vert, viu) => {
    const p = `${id}${vert ? 'v' : 'l'}${viu ? '' : 's'}`;
    const defs = fire.map((f, i) => grad(`${p}${i}`, vert, f.c0, f.c1)).join('');
    const cai = fire.map((f, i) => `<path class="dr" fill="none" stroke="url(#${p}${i})" vector-effect="non-scaling-stroke" d="${coarda(f.n, f.a * f.fx[0], vert)}">${viu ? vibreaza(f.n, f.a, vert, f.fx, begin) : ''}</path>`).join('');
    return `<svg class="fire seg fire-${col ? 'col' : vert ? 'vert' : 'lat'} ${viu ? 'viu' : 'static'}" viewBox="0 0 ${vert ? 40 : 1000} ${vert ? 1000 : 40}" preserveAspectRatio="none" aria-hidden="true" focusable="false"><defs>${defs}</defs>${cai}</svg>`;
  };
  // col = drumul: vertical la orice lățime (Alex a rescris drumul în 6 pași, 2026-12-02; 6 coloane erau prea înguste)
  return (col ? [svg(true, true), svg(true, false)] : [svg(false, true), svg(false, false), svg(true, true), svg(true, false)]).join('\n');
}
// culorile firelor la fiecare bulină (01 → 06): albastru și lavandă la început, portocaliu la final
const CA = ['#4FA3F0', '#8E8FE6', '#A796DE', '#C99CCB', '#F2A07E', '#F28C3B'];
const CB = ['#B7A6EA', '#CDA8D6', '#DDABBE', '#F4B092', '#F5A070', '#F28C3B'];
// drumul (6 pași): încâlcirea scade de la 01 la 05; între 05 și 06 firele sunt deja unul singur, care vibrează ușor
const AMP = [[12, 10], [11, 9], [9, 7], [6, 4.5]];
const NSEG = 5;
const drumSeg = i => i < 4
  ? segment(`al-s${i}`, [
      { n: 2, a: AMP[i][1], fx: [-1, .8, -1], c0: CB[i], c1: CB[i + 1] },
      { n: 1, a: AMP[i][0], fx: [1, -.8, 1], c0: CA[i], c1: CA[i + 1] }], -.5 * i, true)
  : segment(`al-s${i}`, [{ n: 1, a: 5, fx: [1, -1, 1], c0: CA[4], c1: CA[5] }], -2, true);
// efectul: la început cele două fire se unesc (metoda, pe scurt), apoi un singur fir care vibrează ușor prin cele trei buline
const efSeg = i => i === 0
  ? segment('al-e0', [
      { n: 2, a: 8, fx: [-1, .8, -1], c0: '#F7B79A', c1: '#F28C3B' },
      { n: 1, a: 11, fx: [1, -.8, 1], c0: '#4FA3F0', c1: '#F28C3B' }], 0)
  : segment(`al-e${i}`, [{ n: 1, a: 5, fx: [1, -1, 1], c0: '#F28C3B', c1: '#F28C3B' }], -.6 * i);

const FILE = 'content/innovations/alignment.html';
let html = readFileSync(FILE, 'utf8');
const pune = (nume, svg) => {
  const re = new RegExp(`(<!-- ${nume}:start -->)[\\s\\S]*?(<!-- ${nume}:end -->)`);
  if (!re.test(html)) throw new Error(`lipsește marcajul ${nume}`);
  html = html.replace(re, `$1\n${svg}\n$2`);
};
pune('unda', heroViu + '\n' + heroStatic);
for (let i = 0; i < NSEG; i++) pune(`seg${i + 1}`, drumSeg(i));
for (let i = 0; i < 4; i++) pune(`ef${i}`, efSeg(i));
writeFileSync(FILE, html);
console.log('ok', html.length);
