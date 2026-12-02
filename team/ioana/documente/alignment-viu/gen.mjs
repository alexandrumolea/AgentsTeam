// Generatorul elementului viu de pe pagina Alignment (Ioana, 2026-12-02).
// Scrie SVG-urile între marcajele <!-- unda:… --> din content/innovations/alignment.html.
// Rulare, din rădăcina repo-ului: node team/ioana/documente/alignment-viu/gen.mjs
// Fără JavaScript pe pagină: mișcarea e SMIL (unda) + CSS (respirația, pulsurile de pe drum).
import { readFileSync, writeFileSync } from 'node:fs';

const r = n => Math.round(n);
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

// cadrele: încâlcit (3) → se limpezește → aceeași lungime de undă
const A = [[[34,3.2,.3],[14,7.4,1.1]], [[31,3.5,1.4],[16,6.8,2.6]], [[36,3,2.2],[12,7.9,.2]], [[30,2.3,.6],[5,4.5,1]], [[32,2,0]]];
const B = [[[31,4.6,2],[13,9.1,.5]], [[35,4.2,.8],[15,8.5,1.9]], [[29,5,3.1],[12,9.6,1.2]], [[28,2.6,2.4],[4,5,0]], [[32,2,.38]]];
const Z1 = [[[22,7.5,.5]], [[24,8.5,2]], [[20,7,1]], [[5,5,0]], [[0,1,0]]];
const Z2 = [[[19,8.2,2.4]], [[16,6.5,.3]], [[23,7.8,1.7]], [[4,4,2]], [[0,1,0]]];
const inv = c => c.map(([a, f, ph]) => [-a, f, ph]);
const T = '0;.22;.44;.72;1', S = '.45 0 .55 1;.45 0 .55 1;.4 0 .2 1;.3 0 .2 1';
const morf = (cadre, dy = 0) => `<animate attributeName="d" begin="0s" dur="6.4s" fill="freeze" calcMode="spline" keyTimes="${T}" keySplines="${S}" values="${cadre.map(c => unda(c, dy)).join(';')}"/>`;
const respira = (c, dy = 0) => `<animate attributeName="d" begin="6.4s" dur="5.2s" repeatCount="indefinite" calcMode="spline" keyTimes="0;.5;1" keySplines=".45 0 .55 1;.45 0 .55 1" values="${unda(c, dy)};${unda(inv(c), dy)};${unda(c, dy)}"/>`;
const zgomot = (cadre, id) => `<path id="${id}" fill="none" d="${unda(cadre[0])}">${morf(cadre)}</path>`;

const prezenta = (cx, cls, id) => `<g class="prez ${cls}"><circle class="halo" cx="${cx}" cy="${CY}" r="46"/><circle class="corp" cx="${cx}" cy="${CY}" r="28" fill="url(#${id})"/><circle class="miez" cx="${cx}" cy="${CY}" r="7"/></g>`;
const bariere = [[206, 70, -18], [280, 124, 22], [352, 76, -26]].map(([x, y, a]) =>
  `<rect class="bariera" x="${x - 5}" y="${y - 17}" width="10" height="34" rx="5" transform="rotate(${a} ${x} ${y})"><animate attributeName="opacity" begin="3.4s" dur="2s" fill="freeze" values="1;0"/></rect>`).join('');

const defs = `<defs>
<radialGradient id="al-g-a" cx=".35" cy=".3" r=".8"><stop offset="0" stop-color="#C9E9FB"/><stop offset=".55" stop-color="#8FD3F7"/><stop offset="1" stop-color="#4FA3F0"/></radialGradient>
<radialGradient id="al-g-b" cx=".35" cy=".3" r=".8"><stop offset="0" stop-color="#FFE2D2"/><stop offset=".55" stop-color="#F7B79A"/><stop offset="1" stop-color="#F28C3B"/></radialGradient>
</defs>`;

const heroViu = `<svg class="scena viu" viewBox="0 0 560 200" aria-hidden="true" focusable="false">${defs}
<defs><path id="al-wa" fill="none" pathLength="100" d="${unda(A[0])}">${morf(A)}${respira(A[4])}</path><path id="al-wb" fill="none" pathLength="100" d="${unda(B[0])}">${morf(B)}${respira(B[4])}</path></defs>
<g class="zgomot">${zgomot(Z1, 'al-z1')}${zgomot(Z2, 'al-z2')}<animate attributeName="opacity" begin="3.6s" dur="2.4s" fill="freeze" values="1;0"/></g>
${bariere}
<use href="#al-wb" class="fir fir-b"/><use href="#al-wa" class="fir fir-a"/>
<use href="#al-wa" class="puls puls-a" stroke-dasharray="7 193" stroke-dashoffset="7"><animate attributeName="stroke-dashoffset" begin="0s" dur="3.2s" repeatCount="indefinite" values="7;-100"/><animate attributeName="opacity" begin="0s" dur="3.2s" repeatCount="2" keyTimes="0;.36;.5;1" values="1;1;0;0"/><set attributeName="opacity" to="1" begin="6.4s"/></use>
<use href="#al-wb" class="puls puls-b" stroke-dasharray="7 193" stroke-dashoffset="-100" opacity="0"><animate attributeName="stroke-dashoffset" begin="1.6s" dur="3.2s" repeatCount="indefinite" values="-100;7"/><animate attributeName="opacity" begin="1.6s" dur="3.2s" repeatCount="2" keyTimes="0;.36;.5;1" values="1;1;0;0"/><set attributeName="opacity" to="1" begin="8s"/></use>
${prezenta(62, 'p-a', 'al-g-a')}${prezenta(498, 'p-b', 'al-g-b')}
</svg>`;

// rezerva statică (reduce motion): aceeași lungime de undă, fără zgomot
const heroStatic = `<svg class="scena static" viewBox="0 0 560 200" aria-hidden="true" focusable="false">${defs.replace(/id="al-g-/g, 'id="al-s-')}
<path class="fir fir-b" fill="none" d="${unda(B[4])}"/><path class="fir fir-a" fill="none" d="${unda(A[4])}"/>
${prezenta(62, 'p-a', 'al-s-a')}${prezenta(498, 'p-b', 'al-s-b')}
</svg>`;

// ---------- 2 · drumul: două fire încâlcite la 01 care devin unul până la 05 ----------
const M = 48;
function fir(f, ph, vert){
  return curba(Array.from({ length: M + 1 }, (_, k) => {
    const t = k / M, env = Math.pow(Math.max(0, 1 - t / .8), 1.3);
    const o = 20 + 13 * env * Math.sin(2 * Math.PI * f * t + ph);
    return vert ? [o, 1000 * t] : [1000 * t, o];
  }));
}
const drum = vert => {
  const [w, h] = vert ? [40, 1000] : [1000, 40];
  const g = (id, a, b, c) => `<linearGradient id="${id}" gradientUnits="userSpaceOnUse" x1="0" y1="0" x2="${vert ? 0 : 1000}" y2="${vert ? 1000 : 0}"><stop offset="0" stop-color="${a}"/><stop offset=".5" stop-color="${b}"/><stop offset=".85" stop-color="${c}"/><stop offset="1" stop-color="#F28C3B"/></linearGradient>`;
  const s = vert ? 'v' : 'l';
  const pa = fir(5.5, .4, vert), pb = fir(4.2, 2.3, vert);
  return `<svg class="fire fire-${vert ? 'vert' : 'lat'}" viewBox="0 0 ${w} ${h}" preserveAspectRatio="none" aria-hidden="true" focusable="false"><defs>${g(`al-d${s}a`, '#4FA3F0', '#9C8FE0', '#F7A27A')}${g(`al-d${s}b`, '#B7A6EA', '#F7B79A', '#F28C3B')}</defs>
<path class="dr dr-b" fill="none" stroke="url(#al-d${s}b)" vector-effect="non-scaling-stroke" d="${pb}"/><path class="dr dr-a" fill="none" stroke="url(#al-d${s}a)" vector-effect="non-scaling-stroke" d="${pa}"/>
<path class="dr-puls dr-puls-a" fill="none" pathLength="100" vector-effect="non-scaling-stroke" d="${pa}"/><path class="dr-puls dr-puls-b" fill="none" pathLength="100" vector-effect="non-scaling-stroke" d="${pb}"/></svg>`;
};

const FILE = 'content/innovations/alignment.html';
let html = readFileSync(FILE, 'utf8');
const pune = (nume, svg) => {
  const re = new RegExp(`(<!-- ${nume}:start -->)[\\s\\S]*?(<!-- ${nume}:end -->)`);
  if (!re.test(html)) throw new Error(`lipsește marcajul ${nume}`);
  html = html.replace(re, `$1\n${svg}\n$2`);
};
pune('unda', heroViu + '\n' + heroStatic);
pune('fire', drum(false) + '\n' + drum(true));
writeFileSync(FILE, html);
console.log('ok', html.length);
