#!/usr/bin/env node
/*
  Deck Wise Teams: workshop de team coaching (formula lui Alex din sală, 21.12.2026). Ioana, v2 (2026-12-21).
  Generic, refolosibil la orice echipă, fără date de client. 18 slide-uri, 16:9.
  Stilul: layout-ul slide-urilor de curs BEMORE din noiembrie (kicker, titlu mare subțire, pastila de timp,
  plăci albe rotunjite, întrebări numerotate discret, carduri de roluri, cardul de accent), în culorile Wise.
  O singură sursă: SVG 1280x720 pe slide -> HTML/PDF (Chrome headless) și PPTX nativ (svg-pptx.cjs), cu notițe.
  Notițele = textul lui Alex din textul-lui-alex.md, cuvânt cu cuvânt, pe slide-ul unde se folosește (verificat la final).
  Rulare: PPTX_MODULES=<folder cu node_modules/pptxgenjs> node gen.cjs [--previzualizare=<folder>]
*/
const fs = require("fs");
const path = require("path");
const os = require("os");
const { execFileSync } = require("child_process");
const { construieste } = require("./svg-pptx.cjs");

const HERE = __dirname;
const NUME = "deck-wise-team-coaching";
const CHROME = "/Applications/Google Chrome.app/Contents/MacOS/Google Chrome";
const FONT = "Avenir Next, Poppins, Avenir, Helvetica Neue, Arial, sans-serif";
const args = process.argv.slice(2);
const PREV = (args.find((a) => a.startsWith("--previzualizare=")) || "").split("=")[1];

// Paleta Wise (manual-wise-v1 + instrucțiunile Wise), variantele de text AA. Fără bleumarin.
const C = {
  cream: "#F7F5F0", ink: "#1F1D1A", grafit: "#5E5A55", linie: "#E4DDD2",
  flux: "#147275", incredere: "#3345B0", livrare: "#B83220", anticipare: "#8F5500",
};
const CAP = { start: C.anticipare, cunoastere: C.flux, triggeri: C.livrare, principii: C.incredere, final: C.anticipare };

// ---------- piese SVG (doar ce știe convertorul: rect, line, text, tspan) ----------
const esc = (t) => t.replace(/&/g, "&amp;").replace(/</g, "&lt;");
const T = (x, y, size, txt, o = {}) =>
  `<text x="${x}" y="${y}" font-size="${size}" data-w="${o.w || 900}" fill="${o.fill || C.ink}"` +
  `${o.ls ? ` letter-spacing="${o.ls}"` : ""}${o.anchor ? ` text-anchor="${o.anchor}"` : ""}` +
  `${o.bold ? ` style="font-weight:700"` : ""}>${esc(txt)}</text>`;
const L = (x, y, size, lh, lines, o) => lines.map((t, i) => T(x, y + i * lh, size, t, o)).join("");
const placa = (x, y, w, h) => `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="24" fill="#FFFFFF" fill-opacity="0.92" filter="url(#u)"/>`;
const accent = (x, y, w, h, k) => `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="24" fill="${k}"/>`;
const kicker = (t, k) => T(80, 62, 14, t.toUpperCase(), { bold: true, ls: 2.6, fill: k, w: 1000 });
const titlu = (t) => T(78, 128, 50, t, { w: 1120 });
const pastila = (t) => `<rect x="960" y="88" width="240" height="46" rx="23" fill="${C.ink}"/>` + T(1080, 119, 21, t, { bold: true, fill: "#FFFFFF", anchor: "middle", w: 220 });
const nr = (x, y, n, size = 26) => T(x, y, size, String(n), { fill: C.grafit, w: 40 });
const linie = (x1, x2, y) => `<line x1="${x1}" y1="${y}" x2="${x2}" y2="${y}" stroke="${C.linie}" stroke-width="1.5"/>`;
// card de rol: litera, numele, propoziția
const rol = (x, y, w, h, lit, nume, lines, k) => placa(x, y, w, h) + T(x + 34, y + 78, 54, lit, { fill: k, w: 60 }) +
  T(x + 34, y + 128, 28, nume, { bold: true, w: w - 60 }) + L(x + 34, y + 176, 23, 33, lines, { w: w - 60 });

// ---------- cele 18 slide-uri ----------
const S = [];
const add = (cap, svg, note, cover) => S.push({ cap, svg, note, cover });

add("start", (k) =>
  T(80, 300, 15, "WORKSHOP DE TEAM COACHING", { bold: true, ls: 3, fill: k }) +
  L(76, 392, 72, 84, ["Ce ne ajută să lucrăm", "bine împreună"], { w: 1100 }) +
  L(80, 540, 25, 38, ["Triggerii fiecăruia, resursele pe care le vedem unii în alții", "și principiile pe care ni le asumăm ca echipă."], { fill: C.grafit, w: 1000 }),
  [3], true);

add("start", (k) => kicker("Intro din partea sponsorului", k) + titlu("De ce suntem aici astăzi") +
  placa(80, 170, 1120, 490) +
  nr(150, 300, 1) + L(210, 300, 38, 50, ["Ce te-a motivat să organizezi această", "întâlnire astăzi?"]) +
  linie(150, 1130, 400) +
  nr(150, 490, 2) + L(210, 490, 38, 50, ["Care este speranța ta cea mai mare", "pentru ziua de astăzi?"]),
  [4, 6, 7]);

add("start", (k) => kicker("Câteva principii utile", k) + titlu("Cum lucrăm astăzi") +
  placa(80, 170, 550, 490) + T(120, 250, 32, "Echipă", { bold: true, fill: k }) +
  L(120, 310, 25, 38, ["Când spunem echipă, ne referim la voi,", "cei din sală. Nu luăm în considerare", "oameni care nu sunt prezenți sau", "nivelurile de sub voi."], { w: 480 }) +
  placa(650, 170, 550, 490) + T(690, 250, 32, "Flexibilitate", { bold: true, fill: k }) +
  L(690, 310, 25, 38, ["Am un plan și îl adaptez pe parcurs,", "din dorința de a vă fi cât mai folositor.", "Asta poate crea uneori momente", "de confuzie."], { w: 480 }),
  [9, 11, 12]);

add("start", (k) => {
  const c = (x, y, h, lines) => placa(x, y, 550, 235) + T(x + 36, y + 58, 27, h, { bold: true, fill: k, w: 480 }) + L(x + 36, y + 104, 22, 31, lines, { w: 480 });
  return kicker("Principii de care vă invit să ținem cont", k) + titlu("Cum vorbim unii cu alții") +
    c(80, 170, "Ascultare", ["Îi las pe ceilalți să-și ducă ideea", "până la capăt."]) +
    c(650, 170, "Afirmăm și întrebăm", ["Afirmăm când avem ceva de spus.", "Întrebăm când avem ceva de întrebat.", "Nu invers."]) +
    c(80, 425, "Asumare și argumentare", ["Vorbește despre tine: „Eu am nevoie de…”.", "Nu vorbi la plural, despre ce crezi că", "i-ar ajuta pe ceilalți: „Cred că avem nevoie de…”."]) +
    c(650, 425, "Circularitate", ["Să vă așteptați să vă numesc.", "Am un contor în minte care încearcă", "să se asigure că discuția e echitabilă."]);
}, [14, 16, 17, 18, 19]);

add("cunoastere", (k) => kicker("Exercițiul 1: ne cunoaștem", k) + titlu("Ce ne leagă de această echipă") +
  accent(80, 170, 330, 490, k) + L(118, 250, 32, 42, ["Alege o", "întrebare."], { bold: true, fill: "#FFFFFF", w: 280 }) +
  placa(430, 170, 770, 490) +
  nr(480, 290, 1) + L(530, 290, 33, 45, ["Ce te motivează să faci parte", "din această echipă?"], { w: 640 }) +
  T(530, 420, 15, "SAU", { bold: true, ls: 2.6, fill: C.grafit, w: 100 }) +
  nr(480, 500, 2) + L(530, 500, 33, 45, ["Care este o reușită de echipă de care", "ești cel mai bucuros anul acesta?"], { w: 640 }),
  [21, 23, 24, 26, 27, 28, 29]);

add("cunoastere", (k) => kicker("Succesul zilei", k) + titlu("Cum arată ziua de care avea nevoie echipa") +
  placa(80, 170, 1120, 360) +
  L(140, 285, 40, 56, ["Să presupunem că ziua de astăzi ar fi exact", "de ce avea nevoie echipa. Cum ați recunoaște", "asta la finalul zilei?"], { w: 1000 }) +
  accent(80, 550, 1120, 110, k) + T(124, 615, 26, "Scriem pe flipchart și ne întoarcem la el la final.", { bold: true, fill: "#FFFFFF", w: 1000 }),
  [31, 32, 34]);

add("triggeri", (k) => kicker("Self Awareness Talk: fiecare pentru sine", k) + titlu("Triggerii tăi în această echipă") + pastila("3 minute") +
  accent(80, 170, 330, 490, k) + L(118, 250, 32, 42, ["Foarte specific", "și foarte mic."], { bold: true, fill: "#FFFFFF", w: 280 }) +
  L(118, 360, 22, 32, ["Un comportament,", "o replică, o situație."], { fill: "#FFFFFF", w: 280 }) +
  placa(430, 170, 770, 490) +
  nr(480, 240, 1, 22) + T(530, 240, 25, "Care este un trigger?", { w: 640 }) +
  nr(480, 315, 2, 22) + L(530, 315, 25, 34, ["Cum se vede în exterior?", "Care sunt primele semnale?"], { w: 640 }) +
  nr(480, 424, 3, 22) + L(530, 424, 25, 34, ["Cum se simte în interior? Ce gânduri apar?", "Cum acționezi în relație cu ceilalți?"], { w: 640 }) +
  nr(480, 533, 4, 22) + T(530, 533, 25, "Ce impact crezi că are asupra celorlalți?", { w: 640 }) +
  nr(480, 608, 5, 22) + T(530, 608, 25, "Ce ți-e util în momentele respective? Ce altceva?", { w: 640 }),
  [36, 38, 39, 40, 41, 42, 43, 44]);

add("triggeri", (k) => kicker("Self Awareness Talk: etapa 1, în grupuri de câte 3", k) + titlu("Unul povestește, doi ascultă") +
  rol(80, 170, 360, 490, "A", "Povestitorul", ["Spune triggerul lui", "și ce se întâmplă atunci."], k) +
  rol(460, 170, 360, 490, "B", "Observatorul", ["Ascultă și observă,", "fără să intervină."], k) +
  rol(840, 170, 360, 490, "C", "Detectivul de resurse", ["La final, îi spune", "povestitorului ce resurse", "a observat în el", "cât povestea."], k),
  [45, 46]);

add("triggeri", (k) => kicker("Self Awareness Talk: etapa 2, în cerc", k) + titlu("Trei scaune, în triunghi") + pastila("20 de minute") +
  `<rect x="80" y="166" width="1120" height="62" rx="31" fill="#FFFFFF" fill-opacity="0.92" filter="url(#u)"/>` +
  `<text x="114" y="206" font-size="22" data-w="1060" fill="${C.ink}"><tspan>Fiecare spune, către toată echipa:</tspan><tspan dx="6" style="font-weight:700">Care este triggerul? Cum se simte în interiorul tău?</tspan></text>` +
  rol(80, 246, 360, 278, "A", "Împărtășesc", ["Spun triggerul meu", "și cum îl simt în interior."], k) +
  rol(460, 246, 360, 278, "B", "Empatizez", ["Spun ce aud, ce observ,", "ce îmi imaginez."], k) +
  rol(840, 246, 360, 278, "C", "Întreb", ["Pun întrebări care ajută", "la mai mult self awareness."], k) +
  accent(80, 542, 1120, 118, k) +
  T(124, 592, 25, "Ne rotim pe scaune: fiecare trece prin toate cele 3 roluri.", { bold: true, fill: "#FFFFFF", w: 1000 }) +
  T(124, 630, 21, "Pare mult, dar să ajungi la ceva concret nu e ușor.", { fill: "#FFFFFF", w: 1000 }),
  [48, 49, 50, 51, 52, 55, 57]);

add("triggeri", (k) => kicker("Self Awareness Talk: etapa 2", k) + titlu("Cum empatizăm") +
  placa(80, 170, 360, 300) + T(260, 342, 52, "Aud…", { bold: true, fill: k, anchor: "middle", w: 330 }) +
  placa(460, 170, 360, 300) + T(640, 342, 52, "Observ…", { bold: true, fill: k, anchor: "middle", w: 330 }) +
  placa(840, 170, 360, 300) + T(1020, 342, 46, "Îmi imaginez…", { bold: true, fill: k, anchor: "middle", w: 330 }) +
  accent(80, 492, 1120, 168, k) +
  T(124, 566, 32, "Nu căutăm soluții pentru ceilalți.", { bold: true, fill: "#FFFFFF", w: 1000 }) +
  T(124, 614, 25, "Mergem spre cât mai mult self awareness.", { fill: "#FFFFFF", w: 1000 }),
  [53, 54]);

add("principii", (k) => kicker("Principiile noastre: în grupuri de câte 4", k) + titlu("3 principii pe care ni le asumăm") +
  placa(80, 170, 750, 490) +
  T(134, 262, 15, "ÎNTREBAREA DE PORNIRE", { bold: true, ls: 2.6, fill: C.grafit, w: 400 }) +
  L(130, 360, 56, 72, ["Ce sunt dispus", "să fac eu diferit?"], { w: 660 }) +
  accent(850, 170, 350, 490, k) +
  L(888, 252, 30, 40, ["Pornește de la", "ceva ce îți poți", "asuma tu."], { bold: true, fill: "#FFFFFF", w: 300 }) +
  L(888, 450, 22, 32, ["Fiecare dintre noi", "poartă o parte", "de responsabilitate."], { fill: "#FFFFFF", w: 300 }),
  [58, 59, 60]);

add("principii", (k) => kicker("Principiile noastre: în plen", k) + titlu("3 sau 4 principii pentru toată echipa") +
  placa(80, 170, 1120, 490) +
  nr(150, 285, 1, 28) + T(210, 285, 34, "Lămurim fiecare principiu.", { w: 940 }) + linie(150, 1130, 345) +
  nr(150, 415, 2, 28) + T(210, 415, 34, "Punem întrebările care mai sunt.", { w: 940 }) + linie(150, 1130, 475) +
  nr(150, 545, 3, 28) + L(210, 545, 34, 46, ["Păstrăm cât mai mult cuvintele voastre,", "ca să le puteți reține."], { w: 940 }),
  [62, 64, 65, 66]);

add("principii", (k) => kicker("Principiile noastre: fist of 5", k) + titlu("Pentru fiecare principiu") +
  placa(80, 170, 1120, 352) +
  L(140, 262, 40, 54, ["În ce măsură simt că voi putea", "respecta acest principiu?"], { w: 1000 }) +
  [0, 1, 2, 3, 4, 5].map((n, i) => `<rect x="${140 + i * 96}" y="376" width="76" height="76" rx="16" fill="#FFFFFF" stroke="${k}" stroke-width="3"/>` +
    T(178 + i * 96, 428, 32, String(n), { bold: true, fill: k, anchor: "middle", w: 60 })).join("") +
  accent(80, 542, 1120, 118, k) +
  T(124, 590, 22, "Pentru notele mai mici:", { bold: true, fill: "#FFFFFF", w: 1000 }) +
  T(124, 628, 24, "Care e riscul pe care îl anticipezi, de n-ai putut da o notă mai mare?", { fill: "#FFFFFF", w: 1000 }),
  [67, 68]);

add("principii", (k) => kicker("Aprofundare", k) + titlu("Cum rămân vii principiile") +
  placa(80, 170, 1120, 490) +
  L(140, 385, 56, 72, ["Cum o să faceți să vă", "amintiți aceste principii?"], { w: 1000 }),
  [70, 72]);

add("final", (k) => kicker("Resursele noastre", k) + titlu("Ce vedem unii în alții") +
  placa(80, 170, 1120, 352) +
  L(140, 330, 48, 62, ["Ce resurse vedem și apreciem", "unii la alții?"], { w: 1000 }) +
  accent(80, 542, 1120, 118, k) +
  T(124, 590, 25, "Pe rând, fiecare stă pe scaunul din față.", { bold: true, fill: "#FFFFFF", w: 1000 }) +
  T(124, 628, 22, "Echipa îi spune ce resurse a observat și apreciază la el.", { fill: "#FFFFFF", w: 1000 }),
  [73]);

add("final", (k) => kicker("Mulțumiri", k) + titlu("O contribuție, pe nume") +
  placa(80, 170, 1120, 352) +
  L(140, 322, 40, 56, ["Care e o contribuție pe care cineva din sală", "a adus-o astăzi în viața voastră, și în ce fel?"], { w: 1000 }) +
  accent(80, 542, 1120, 118, k) +
  T(124, 612, 27, "Îi mulțumești persoanei, pe nume.", { bold: true, fill: "#FFFFFF", w: 1000 }),
  [73]);

add("final", (k) => kicker("Închiderea: înapoi la flipchart", k) + titlu("Am ajuns unde ne-am propus?") +
  placa(80, 170, 1120, 490) +
  L(140, 385, 48, 64, ["Hai să vedem cum suntem față de ce ați", "spus că vreți să fie succesul."], { w: 1000 }),
  [75]);

add("final", (k) => kicker("Închiderea", k) + titlu("Ce luați cu voi") +
  placa(80, 170, 1120, 490) +
  L(140, 385, 56, 72, ["Ce luați astăzi cu voi", "din această întâlnire?"], { w: 1000 }),
  [76]);

// ---------- notițele: rândurile exacte din textul lui Alex ----------
const RANDURI = fs.readFileSync(path.join(HERE, "textul-lui-alex.md"), "utf8").split("\n");
const nota = (nrs) => nrs.map((n) => RANDURI[n - 1]).join("\n");

// ---------- fundalul și wordmark-ul (randate cu Chrome) ----------
const tmp = fs.mkdtempSync(path.join(os.tmpdir(), "deck-wise-"));
const chrome = (a) => execFileSync(CHROME, ["--headless=new", "--no-first-run", "--no-default-browser-check", "--hide-scrollbars",
  `--user-data-dir=${path.join(tmp, "prof")}`, ...a], { stdio: "ignore" });
const FUNDAL = path.join(HERE, "fundal-wise.png");
const WM_PNG = path.join(HERE, "wordmark-wise.png");
const WM_SVG = path.join(HERE, "..", "brand-wise", "elemente", "wordmark.svg");
if (!fs.existsSync(FUNDAL)) {
  // Cream, cu lumină caldă (Anticipare) sus-stânga și tinte reci (Flux, Încredere) jos-dreapta.
  fs.writeFileSync(path.join(tmp, "f.html"), `<html><body style="margin:0;width:1920px;height:1080px;background:
    radial-gradient(1200px 900px at 0% 0%, #F9DFAE 0%, rgba(249,223,174,0) 70%),
    radial-gradient(1100px 900px at 100% 100%, #CFE6E4 0%, rgba(207,230,228,0) 70%),
    radial-gradient(900px 700px at 85% 10%, #DDE2F5 0%, rgba(221,226,245,0) 70%), #F7F5F0"></body></html>`);
  chrome(["--window-size=1920,1080", `--screenshot=${FUNDAL}`, "file://" + path.join(tmp, "f.html")]);
}
if (!fs.existsSync(WM_PNG)) {
  fs.writeFileSync(path.join(tmp, "w.html"), `<html><body style="margin:0;background:transparent">${fs.readFileSync(WM_SVG, "utf8").replace('width="620" height="265"', 'width="620" height="265" style="display:block"')}</body></html>`);
  chrome(["--window-size=620,265", "--default-background-color=00000000", "--force-device-scale-factor=2", `--screenshot=${WM_PNG}`, "file://" + path.join(tmp, "w.html")]);
}
const WM_W = (h) => Math.round(h * 620 / 265);

// ---------- SVG-ul complet al unui slide ----------
const svg = (s, i) => {
  const k = CAP[s.cap];
  const wm = s.cover ? { x: 80, y: 150, h: 64 } : { x: 80, y: 678, h: 24 };
  return `<svg class="slide" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1280 720" font-family="${FONT}" aria-label="Slide ${i + 1}">
<defs><filter id="u" x="-10%" y="-10%" width="120%" height="130%"><feDropShadow dx="0" dy="4" stdDeviation="10" flood-color="#5E4A2A" flood-opacity="0.12"/></filter></defs>
<image href="fundal-wise.png" x="0" y="0" width="1280" height="720" preserveAspectRatio="none"/>
${s.svg(k)}
<image href="wordmark-wise.png" x="${wm.x}" y="${wm.y}" width="${WM_W(wm.h)}" height="${wm.h}"/>
</svg>`;
};
// ---------- două slide-uri extra, în fișier separat (Alex, 21.12): intenția și introducerea raportului ----------
const CAPAB = [
  ["Flux", "#1A8C8F", "#147275", ["Cum circulă munca", "și deciziile."]],
  ["Încredere", "#3B4FC4", "#3345B0", ["Cât de ușor se poate", "spune adevărul."]],
  ["Livrare", "#D9432F", "#B83220", ["Aliniere la început,", "consecvență după."]],
  ["Anticipare", "#F4A024", "#8F5500", ["Loc pentru", "ce urmează."]],
];
const X = [];
X.push({ cap: "start", svg: (k) => kicker("Intenția mea", k) + titlu("Ce înseamnă pentru mine un workshop bun") +
  placa(80, 170, 1120, 490) +
  nr(140, 252, 1) + L(200, 252, 29, 40, ["Să avem o imagine mai aliniată despre cum arată", "această echipă prin ochii celorlalți"], { w: 950 }) + linie(140, 1140, 318) +
  nr(140, 375, 2) + T(200, 375, 29, "Să definim o viziune comună", { w: 950 }) + linie(140, 1140, 415) +
  nr(140, 472, 3) + T(200, 472, 29, "Să ne fie clar ce facem deja bine", { w: 950 }) + linie(140, 1140, 512) +
  nr(140, 569, 4) + L(200, 569, 29, 40, ["Să avem un plan despre cum putem lucra mai departe / sau să rezolvăm", "ceva astăzi care să vă ducă mai aproape de acea viziune."], { w: 950 }),
  note: [
    "Locul în zi: dimineața, după principiile de lucru (după slide-ul 4 din deck, „Cum vorbim unii cu alții”).",
    "",
    "Ce înseamnă un workshop bun după standardele mele:",
    "",
    "Să avem o imagine mai aliniată despre cum arată această echipă prin ochii celorlalți",
    "Să definim o viziune comună",
    "Să ne fie clar ce facem deja bine",
    "Să avem un plan despre cum putem lucra mai departe / sau să rezolvăm ceva astăzi care să vă ducă mai aproape de acea viziune.",
  ] });
X.push({ cap: "cunoastere", svg: (k) => kicker("Raportul echipei: Strategic Focus Tool", k) + titlu("O primă hartă a echipei, prin ochii voștri") +
  `<rect x="80" y="166" width="1120" height="62" rx="31" fill="#FFFFFF" fill-opacity="0.92" filter="url(#u)"/>` +
  `<text x="114" y="206" font-size="22" data-w="1060" fill="${C.ink}"><tspan style="font-weight:700">16 comportamente, 4 capabilități.</tspan><tspan dx="6">Raportul arată drumul critic, punctele forte și zonele de pârghie.</tspan></text>` +
  CAPAB.map(([n, c, t, d], i) => { const x = 80 + i * 285;
    return placa(x, 246, 265, 254) + `<rect x="${x}" y="246" width="265" height="12" rx="6" fill="${c}"/>` +
      T(x + 30, 318, 30, n, { bold: true, fill: t, w: 220 }) + L(x + 30, 372, 22, 32, d, { w: 220 }); }).join("") +
  accent(80, 520, 1120, 140, C.ink) +
  T(124, 578, 32, "O oglindă, nu o notă.", { bold: true, fill: "#FFFFFF", w: 1000 }) +
  T(124, 622, 23, "Ne uităm împreună: ce recunoașteți, ce vă surprinde, ce ați vrea să lămurim?", { fill: "#FFFFFF", w: 1000 }),
  note: [
    "Locul în zi: după succesul zilei (după slide-ul 6 din deck).",
    "",
    RANDURI[34 - 1],
    "",
    "Propus de Ioana (ghid pentru prezentare, de validat de Alex):",
    "Propus de Ioana: Prezintă raportul ca pe o primă hartă, din perspectiva lor, nu ca pe un verdict; scorurile sunt un punct de plecare pentru conversație.",
    "Propus de Ioana: Pornește de la ce fac deja bine (punctele forte), apoi drumul critic și una sau două zone de pârghie, nu toate cele 16 repere.",
    "Propus de Ioana: Întreabă după fiecare pagină: Ce recunoașteți? Ce vă surprinde? De aici puteți coborî spre un Coordination Protocol, dacă echipa simte nevoia.",
  ] });

// ---------- construirea unui fișier (HTML + PDF + PPTX) ----------
const extra = (s) => (sl) => {
  const wm = s.cover ? { x: 80, y: 150, h: 64 } : { x: 80, y: 678, h: 24 };
  sl.addImage({ path: WM_PNG, x: wm.x / 96, y: wm.y / 96, w: WM_W(wm.h) / 96, h: wm.h / 96, altText: "wise" });
};
const notaText = (n) => (Array.isArray(n) && typeof n[0] === "number" ? nota(n) : n.join("\n"));
function build(lista0, nume, titluDeck, prev, darkLa) {
  const SVGS = lista0.map(svg);
  const html = `<!DOCTYPE html><html lang="ro"><head><meta charset="utf-8"><meta name="color-scheme" content="light">
<title>${titluDeck}</title><style>
@page{size:1920px 1080px;margin:0}:root{color-scheme:light}html,body{margin:0;background:${C.cream}}
svg.slide{display:block;width:1920px;height:1080px;break-after:page}svg.slide:last-of-type{break-after:auto}
</style></head><body>
${SVGS.join("\n")}
</body></html>`;
  const textVizibil = SVGS.join("").replace(/<[^>]+>/g, " ");
  for (const [re, n] of [[/[—–]/, "em/en-dash"], [/·/, "interpunct"], [/[şţŞŢ]/, "sedilă"]]) if (re.test(textVizibil)) throw new Error("Găsit pe slide: " + n);
  if (/<circle|<ellipse/.test(SVGS.join(""))) throw new Error("Găsit: cerc/bilă");
  fs.writeFileSync(path.join(HERE, `${nume}.html`), html);
  chrome(["--no-pdf-header-footer", `--print-to-pdf=${path.join(HERE, `${nume}.pdf`)}`, "file://" + path.join(HERE, `${nume}.html`)]);
  if (prev) {
    fs.rmSync(prev, { recursive: true, force: true });
    fs.mkdirSync(prev, { recursive: true });
    SVGS.forEach((v, i) => {
      const f = path.join(HERE, `.prev-${i + 1}.html`);
      fs.writeFileSync(f, html.replace(SVGS.join("\n"), v));
      const n = String(i + 1).padStart(2, "0");
      chrome(["--window-size=1920,1080", `--screenshot=${path.join(prev, `slide-${n}.png`)}`, "file://" + f]);
      if (darkLa.includes(i)) chrome(["--force-dark-mode", "--window-size=1920,1080", `--screenshot=${path.join(prev, `dark-${n}.png`)}`, "file://" + f]);
      fs.rmSync(f);
    });
  }
  const lista = lista0.map((s, i) => ({ svg: SVGS[i], note: notaText(s.note), extra: extra(s) }));
  const a = args.filter((x) => !x.startsWith("--previzualizare"));
  return construieste(titluDeck, lista, path.join(HERE, `${nume}.pptx`), a.filter((x) => x.startsWith("--")), { fundal: FUNDAL }).then(() => lista);
}

(async () => {
  const lista = await build(S, NUME, "Workshop de team coaching, Wise Teams", PREV, [0, 8]);
  // verificarea: fiecare rând ne-gol din textul lui Alex apare în notițele deckului
  const toate = lista.map((l) => l.note).join("\n").split("\n");
  const lipsa = RANDURI.slice(2).filter((r) => r.trim() && !toate.includes(r));
  if (lipsa.length) throw new Error("Rânduri lipsă din notițe:\n" + lipsa.join("\n"));
  console.log(`gata: ${S.length} slide-uri, toate cele ${RANDURI.slice(2).filter((r) => r.trim()).length} rânduri ale lui Alex sunt în notițe`);
  await build(X, "slide-uri-extra", "Workshop de team coaching, slide-uri extra", PREV && PREV + "-extra", [0, 1]);
  fs.rmSync(tmp, { recursive: true, force: true });
  console.log("gata: slide-uri-extra (2)");
})();
