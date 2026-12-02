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

// ---------- 2 · drumul: două fire încâlcite la 01 care devin unul până la 05 ----------
// Alex, 2026-12-02: „Mi-ar plăcea să se miște și liniile de la punctele 1-5.” Aceeași regulă ca sus: nimic nu călătorește.
// Fiecare punct urcă și coboară pe loc (x fix): amplitudinea respiră, iar cele două fire respiră în contratimp.
// Partea unită (de la 80 % încolo) are amplitudinea 0, deci rămâne liniștită.
const M = 48;
function fir(f, ph, vert, k = 1, capat = .8, len = 1000){
  return curba(Array.from({ length: M + 1 }, (_, i) => {
    const t = i / M, env = Math.pow(Math.max(0, 1 - t / capat), 1.3);
    const o = 20 + 13 * k * env * Math.sin(2 * Math.PI * f * t + ph);
    return vert ? [o, len * t] : [len * t, o];
  }));
}
// respirația unui fir: amplitudine plină → 45 % → plină (sau invers, pentru celălalt fir), 6 s, la nesfârșit
const respiraFir = (f, ph, vert, invers, capat, len) => {
  const v = invers ? [.45, 1, .45] : [1, .45, 1];
  return `<animate attributeName="d" dur="6s" repeatCount="indefinite" calcMode="spline" keyTimes="0;.5;1" keySplines=".45 0 .55 1;.45 0 .55 1" values="${v.map(k => fir(f, ph, vert, k, capat, len)).join(';')}"/>`;
};
const gradient = (id, vert, len, stops) => `<linearGradient id="${id}" gradientUnits="userSpaceOnUse" x1="0" y1="0" x2="${vert ? 0 : len}" y2="${vert ? len : 0}">${stops.map(([o, c]) => `<stop offset="${o}" stop-color="${c}"/>`).join('')}</linearGradient>`;
// un set de fire (viu + rezerva statică); `capat` = unde devin unul
function fire({ cls, vert, prefix, capat, fa, fb, stA, stB, len = 1000 }){
  const [w, h] = vert ? [40, len] : [len, 40];
  const pa = [fa, .4], pb = [fb, 2.3];
  const cale = (id, [f, ph], viu, invers) => `<path class="dr dr-${id}" fill="none" stroke="url(#${prefix}${id})" vector-effect="non-scaling-stroke" d="${fir(f, ph, vert, invers ? .45 : 1, capat, len)}">${viu ? respiraFir(f, ph, vert, invers, capat, len) : ''}</path>`;
  const svg = viu => `<svg class="fire ${cls} ${viu ? 'viu' : 'static'}" viewBox="0 0 ${w} ${h}" preserveAspectRatio="none" aria-hidden="true" focusable="false"><defs>${gradient(`${prefix}a`, vert, len, stA)}${gradient(`${prefix}b`, vert, len, stB)}</defs>
${cale('b', pb, viu, true)}${cale('a', pa, viu, false)}</svg>`;
  // rezerva statică are alte id-uri de gradient, ca să nu se dubleze în pagină
  return svg(true) + '\n' + svg(false).replace(new RegExp(prefix, 'g'), prefix + 's');
}
const stDrumA = [[0, '#4FA3F0'], [.5, '#9C8FE0'], [.85, '#F7A27A'], [1, '#F28C3B']];
const stDrumB = [[0, '#B7A6EA'], [.5, '#F7B79A'], [.85, '#F28C3B'], [1, '#F28C3B']];
const drum = vert => fire({ cls: `fire-${vert ? 'vert' : 'lat'}`, vert, prefix: `al-d${vert ? 'v' : 'l'}`, capat: .8, fa: 5.5, fb: 4.2, stA: stDrumA, stB: stDrumB });

// ---------- 3 · efectul: firul unit care rămâne după drum ----------
// Alex, 2026-12-02: textul despre efect „mai structurat și să se vadă că este efectul metodologiei și vizual”.
// Firul începe cu cele două fire care se unesc (metoda, pe scurt, deasupra titlului) și continuă unul singur, liniștit, prin cele trei efecte.
const stEfA = [[0, '#4FA3F0'], [.12, '#9C8FE0'], [.24, '#F28C3B'], [1, '#F28C3B']];
const stEfB = [[0, '#F7B79A'], [.2, '#F28C3B'], [1, '#F28C3B']];
const efect = vert => fire({ cls: `fire-ef fire-ef-${vert ? 'vert' : 'lat'}`, vert, prefix: `al-e${vert ? 'v' : 'l'}`, capat: vert ? .2 : .22, fa: 7, fb: 5.4, stA: stEfA, stB: stEfB });

const FILE = 'content/innovations/alignment.html';
let html = readFileSync(FILE, 'utf8');
const pune = (nume, svg) => {
  const re = new RegExp(`(<!-- ${nume}:start -->)[\\s\\S]*?(<!-- ${nume}:end -->)`);
  if (!re.test(html)) throw new Error(`lipsește marcajul ${nume}`);
  html = html.replace(re, `$1\n${svg}\n$2`);
};
pune('unda', heroViu + '\n' + heroStatic);
pune('fire', drum(false) + '\n' + drum(true));
pune('efect', efect(false) + '\n' + efect(true));
writeFileSync(FILE, html);
console.log('ok', html.length);
