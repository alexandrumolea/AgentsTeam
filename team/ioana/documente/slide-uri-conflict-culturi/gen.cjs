#!/usr/bin/env node
/*
  Conflictul la serviciu în culturi diferite: 7 slide-uri BEMORE (Ioana, 2026-12-29; v2: Danemarca scoasă, România ca profil hibrid).
  Stilul slide-urilor de curs din noiembrie (kicker, titlu Sora subțire, plăci albe, card de accent), pe Lumină, fără bleumarin.
  O singură sursă: SVG 1280x720 pe slide -> HTML/PDF (Chrome headless) și PPTX nativ editabil (svg-pptx.cjs), cu notițe.
  Notițele = textul lui Alex, cuvânt cu cuvânt (verificat la final). Harta e redesenată nativ, fără ilustrații.
  Rulare: PPTX_MODULES=<folder cu node_modules/pptxgenjs> node gen.cjs [--previzualizare=<folder>]
*/
const fs = require("fs");
const path = require("path");
const os = require("os");
const { execFileSync } = require("child_process");
const { construieste } = require("./svg-pptx.cjs");

const HERE = __dirname;
const NUME = "conflict-culturi";
const CHROME = "/Applications/Google Chrome.app/Contents/MacOS/Google Chrome";
const args = process.argv.slice(2);
const PREV = (args.find((a) => a.startsWith("--previzualizare=")) || "").split("=")[1];

// BEMORE pe Lumină (brand-bemore, D-107): text #14161F, accent #2B44B8, fără bleumarin.
const C = { bg: "#F6F4FA", ink: "#14161F", grafit: "#4A4E5E", accent: "#2B44B8", tint: "#E9EDFB", gri: "#F1F0F5", linie: "#C9CCDA", axa: "#8A8FA3" };

// ---------- piese SVG (ce știe convertorul: rect, line, text, tspan) ----------
const esc = (t) => t.replace(/&/g, "&amp;").replace(/</g, "&lt;");
const T = (x, y, size, txt, o = {}) =>
  `<text x="${x}" y="${y}" font-size="${size}" data-w="${o.w || 900}" fill="${o.fill || C.ink}"` +
  `${o.ls ? ` letter-spacing="${o.ls}"` : ""}${o.anchor ? ` text-anchor="${o.anchor}"` : ""}` +
  `${o.titlu ? ` class="s-titlu" font-family="Sora" font-weight="300"` : ""}` +
  `${o.bold ? ` style="font-weight:700"` : ""}>${esc(txt)}</text>`;
const L = (x, y, size, lh, lines, o) => lines.map((t, i) => T(x, y + i * lh, size, t, o)).join("");
const R = (x, y, w, h, fill, o = {}) => `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="${o.rx ?? 24}" fill="${fill}"${o.fo ? ` fill-opacity="${o.fo}"` : ""}${o.stroke ? ` stroke="${o.stroke}" stroke-width="${o.sw || 2}"` : ""}${o.umbra ? ' filter="url(#u)"' : ""}/>`;
const placa = (x, y, w, h) => R(x, y, w, h, "#FFFFFF", { fo: 0.9, umbra: true });
const ln = (x1, y1, x2, y2, c = C.axa, w = 2) => `<line x1="${x1}" y1="${y1}" x2="${x2}" y2="${y2}" stroke="${c}" stroke-width="${w}" stroke-linecap="round"/>`;
// săgeată dublă pe o axă (vârfurile din două linii scurte)
const axa = (x1, y1, x2, y2, v = 9) => {
  const h = y1 === y2;
  return ln(x1, y1, x2, y2) + (h
    ? ln(x1, y1, x1 + v, y1 - v) + ln(x1, y1, x1 + v, y1 + v) + ln(x2, y2, x2 - v, y2 - v) + ln(x2, y2, x2 - v, y2 + v)
    : ln(x1, y1, x1 - v, y1 + v) + ln(x1, y1, x1 + v, y1 + v) + ln(x2, y2, x2 - v, y2 - v) + ln(x2, y2, x2 + v, y2 - v));
};
const kicker = (t) => T(80, 62, 14, t.toUpperCase(), { bold: true, ls: 2.6, fill: C.accent, w: 1100 });
const titlu = (t) => T(78, 128, 48, t, { titlu: true, w: 1120 });
const nr = (x, y, n) => T(x, y, 24, String(n), { fill: C.grafit, w: 40 });

// Modelele, cu textele de pe harta lui Alex
const M = {
  est: { nume: "Modelul Est-Asiatic", tari: "Japonia, Coreea de Sud", r: ["Tăcere și deferență formală /", "Presiune ierarhică severă"], q: [0, 0] },
  ier: { nume: "Modelul Ierarhic-Expresiv", tari: "Franța", r: ["Dezacord emoțional și autoritate /", "Tensiuni mocnite sau bisericuțe"], q: [1, 0] },
  nor: { nume: "Modelul Nordic", tari: "Suedia, Norvegia", r: ["Consens și egalitarism", "Risc de pasiv-agresivitate"], q: [0, 1] },
  ger: { nume: "Modelul Germanic", tari: "Germania, Olanda", r: ["Critică directă pe idei /", "Reguli clare, fără atac personal"], q: [1, 1] },
};

// ---------- harta mare ----------
function harta() {
  const X0 = 300, X1 = 980, Y0 = 200, Y1 = 628, CX = 640, CY = 414, g = 10;
  let s = placa(80, 160, 1120, 510);
  [[X0, Y0], [CX + g, Y0], [X0, CY + g], [CX + g, CY + g]].forEach(([x, y]) => { s += R(x, y, CX - g - X0, CY - g - Y0, C.tint, { rx: 18 }); });
  s += axa(CX, Y0 - 6, CX, Y1 + 6) + axa(X0 - 6, CY, X1 + 6, CY);
  s += T(CX, 188, 15, "IERARHIE RIGIDĂ", { bold: true, ls: 2, anchor: "middle", fill: C.grafit, w: 300 });
  s += T(CX, 656, 15, "IERARHIE PLATĂ", { bold: true, ls: 2, anchor: "middle", fill: C.grafit, w: 300 });
  s += L(282, CY - 4, 15, 22, ["EVITAREA", "CONFRUNTĂRII"], { bold: true, ls: 2, anchor: "end", fill: C.grafit, w: 190 });
  s += L(998, CY - 4, 15, 22, ["CONFRUNTARE", "DIRECTĂ"], { bold: true, ls: 2, fill: C.grafit, w: 190 });
  Object.values(M).forEach((m) => {
    const cx = m.q[0] ? (CX + g + X1) / 2 : (X0 + CX - g) / 2, y = m.q[1] ? CY + g + 58 : Y0 + 46;
    s += T(cx, y, 21, m.nume, { bold: true, anchor: "middle", w: 320 });
    s += T(cx, y + 28, 16, m.tari, { anchor: "middle", fill: C.grafit, w: 320 });
    s += L(cx, y + 80, 17, 25, m.r, { anchor: "middle", w: 320 });
  });
  // România: profil hibrid, sus (ierarhie rigidă), între evitare și confruntare; peste axă, sub textele cadranelor
  s += R(CX - 150, 372, 300, 28, "#FFFFFF", { rx: 15, stroke: C.accent, sw: 2 });
  s += T(CX, 391, 13, "ROMÂNIA: PROFIL HIBRID", { bold: true, ls: 1.6, anchor: "middle", fill: C.accent, w: 280 });
  return s;
}

// ---------- mini-harta, cu cadranul evidențiat ----------
function mini(m) {
  const x = 120, y = 238, q = 116, g = 8;
  let s = placa(80, 170, 330, 490);
  s += T(245, 222, 13, "IERARHIE RIGIDĂ", { bold: true, ls: 1.6, anchor: "middle", fill: C.grafit, w: 240 });
  [[0, 0], [1, 0], [0, 1], [1, 1]].forEach(([i, j]) => {
    const on = (m.qs || [m.q]).some(([a, b]) => a === i && b === j);
    s += R(x + 5 + i * (q + g), y + j * (q + g), q, q, on ? C.accent : C.gri, { rx: 14 });
  });
  s += T(245, y + 2 * q + g + 28, 13, "IERARHIE PLATĂ", { bold: true, ls: 1.6, anchor: "middle", fill: C.grafit, w: 240 });
  s += T(125, y + 2 * q + g + 62, 13, "EVITARE", { bold: true, ls: 1.6, fill: C.grafit, w: 120 });
  s += T(370, y + 2 * q + g + 62, 13, "CONFRUNTARE", { bold: true, ls: 1.6, anchor: "end", fill: C.grafit, w: 160 });
  s += ln(125, y + 2 * q + g + 76, 370, y + 2 * q + g + 76, C.linie, 2);
  s += L(120, 586, 17, 25, m.r.map((r) => r.replace(/ \/$/, "")), { w: 280 });
  return s;
}

// slide de model: mini-hartă + idei (doar din textul lui Alex)
const model = (m, kickerTxt, titluTxt, idei) => {
  let s = kicker(kickerTxt) + titlu(titluTxt) + mini(m) + placa(430, 170, 770, 490);
  let y = 250;
  idei.forEach((lines, i) => {
    s += nr(480, y, i + 1) + L(530, y, 26, 36, lines, { w: 640 });
    y += lines.length * 36 + 54;
  });
  return s;
};

// ---------- textul lui Alex (notițe) ----------
const MESAJ = "Modul în care se manifestă tensiunile la serviciu depinde de intersecția dintre distanța față de putere și toleranța la dezacord deschis. Absența certurilor vocale în modelele nordic sau est-asiatic nu înseamnă lipsa presiunii, ci mutarea conflictului în registre pasive, procedurale sau tăcute.";
const GER = "În Germania sau Olanda, colegii sunt percepuți ca puțin expresivi emoțional, dar extrem de direcți în dezacord: critica frontală a unei idei nu este considerată un atac la persoană. Pentru un angajat venit dintr-o cultură în care dezacordul direct este resimțit frecvent ca ostilitate personală, stilul german poate părea tăios la început, dar pe termen lung lasă mai puțin loc ambiguităților și jocurilor de culise.";
const FR = "În Franța, dezacordul deschis și dezbaterea intelectuală aprinsă sunt mult mai tolerate decât în SUA, dar au loc în interiorul unor structuri puternic ierarhice (distanță față de putere ridicată).";
const NOR = "La polul opus, în țările nordice (Suedia, Norvegia, Danemarca), egalitarismul pronunțat și norma culturală informală cunoscută drept Janteloven („să nu crezi că ești mai special decât ceilalți”) descurajează certurile deschise și comportamentul autoritar, dar pot produce forme subtile de presiune a grupului, conformism („tirania majorității”) și ezitare în a exprima opinii divergente.";
const EA = "În Asia de Est, dezacordul public față de un superior este profund evitat: tăcerea dintr-o ședință nu semnalează acord, iar conflictul nu dispare, ci se mută în tăcere, detașare pasivă sau demisii bruște.";
const DK = "Danemarca împarte modelul instituțional și egalitar nordic (PDI 18, stres 19%), dar ca stil de dezacord Erin Meyer o plasează lângă Olanda și Germania (confruntare directă, calmă), nu lângă Suedia.";
const RO = [
  "Cum ar fi descrisă cel mai bine România în acea grilă",
  "În comparație cu celelalte modele, România nu intră curat într-un singur cadran, ci prezintă un profil hibrid și asimetric, care depinde de direcția ierarhiei și de relația personală dintre interlocutori.",
  "Pe scurt, literatura interculturală (Hofstede și The Culture Map a lui Erin Meyer) arată o combinație aparte: ierarhie pronunțată (distanță mare față de putere, scor 90, și stil de conducere ierarhic, top-down), comunicare de context înalt (multe mesaje subînțelese), încredere bazată pe relații personale (relationship-based, nu pe funcție sau strict pe livrabile) și neîncredere interpersonală ridicată față de persoanele din afara cercului apropiat. De aceea apar și interpretări aparent contradictorii chiar pe scala Disagreeing a lui Erin Meyer: unele mapări plasează România spre zona de feedback și dezacord direct (inclusiv perceput uneori drept tăios de culturi mai diplomatice), în timp ce alte analize aplicate pieței locale o plasează în zona de toleranță redusă la conflict deschis.",
  "Explicația practică a acestei contradicții este chiar esența atmosferei din birourile românești:",
  "* Pe verticală (de jos în sus, față de șef în public): ierarhia puternică descurajează contrazicerea directă; tăcerea din ședință ascunde adesea dezacordul, care se mută în culise sub formă de zvonuri, detașare pasivă sau „bisericuțe”.",
  "* De sus în jos sau între egali: feedbackul negativ este frecvent livrat direct și neîndulcit, dar, spre deosebire de obiectivitatea rece din modelul german (Sachlichkeit), într-o cultură relațională și cu încredere scăzută critica este mult mai greu separată de persoană, generând reacții defensive și fricțiuni personale.",
  "În cultura organizațională, ierarhia rămâne abruptă: studiul empiric GLOBE plasează România pe locul 6 din 62 de țări la distanța față de putere în practicile reale (5,63/7, față de media mondială de 5,17 și 3,89 în Danemarca), chiar dacă la nivel declarativ românii își doresc relații mult mai egalitare (2,78/7), ceea ce explică și de ce sondajul Interact/Gallup din 2005 a scos un scor declarativ aparent mic (33), interpretat de autori drept «complex al distanței față de putere».",
];
const ROM = { nume: "România", r: ["Profil hibrid și asimetric", "(ierarhie rigidă)"], qs: [[0, 0], [1, 0]] };
const harta4 = (m) => `Pe hartă: ${m.nume} (${m.tari}): ${m.r.join(" ").replace(" / ", " / ")}`;

// ---------- cele 7 slide-uri ----------
const S = [
  { svg: kicker("Conflictul la serviciu în culturi diferite") + titlu("Același conflict, patru forme") + harta(),
    note: [MESAJ, "", ...Object.values(M).map(harta4), "Pe hartă: România, profil hibrid în partea de sus (ierarhie rigidă), între evitare și confruntare (detalii pe slide-ul 6).", "", DK] },
  { svg: model(M.ger, "Modelul Germanic: Germania, Olanda", "Critica e despre idee, nu despre om", [
      ["Puțin expresivi emoțional,", "extrem de direcți în dezacord."],
      ["Critica frontală a unei idei", "nu e un atac la persoană."],
      ["Poate părea tăios la început, dar lasă mai", "puțin loc ambiguităților și jocurilor de culise."]]),
    note: [GER] },
  { svg: model(M.ier, "Modelul Ierarhic-Expresiv: Franța", "Dezbatere aprinsă, în structuri ierarhice", [
      ["Dezacordul deschis și dezbaterea intelectuală", "aprinsă sunt mult mai tolerate decât în SUA."],
      ["Au loc în interiorul unor structuri", "puternic ierarhice (distanță față de", "putere ridicată)."]]),
    note: [FR] },
  { svg: model(M.nor, "Modelul Nordic: Suedia, Norvegia", "Fără certuri deschise, cu presiunea grupului", [
      ["Egalitarism pronunțat și Janteloven: „să nu", "crezi că ești mai special decât ceilalți”."],
      ["Descurajează certurile deschise", "și comportamentul autoritar."],
      ["Pot apărea presiunea subtilă a grupului,", "conformismul („tirania majorității”) și ezitarea", "în a exprima opinii divergente."]]),
    note: [NOR, "", DK] },
  { svg: model(M.est, "Modelul Est-Asiatic: Japonia, Coreea de Sud", "Tăcerea nu înseamnă acord", [
      ["Dezacordul public față de un superior", "este profund evitat."],
      ["Tăcerea dintr-o ședință", "nu semnalează acord."],
      ["Conflictul nu dispare: se mută în tăcere,", "detașare pasivă sau demisii bruște."]]),
    note: [EA] },
  { svg: kicker("Un profil hibrid") + titlu("România: depinde în ce direcție vorbești") + mini(ROM) +
      placa(430, 170, 770, 84) +
      T(466, 204, 14, "CONTEXT", { bold: true, ls: 2.2, fill: C.accent, w: 200 }) +
      L(586, 204, 20, 28, ["Ierarhie pronunțată, multe mesaje subînțelese,", "încredere bazată pe relații personale."], { w: 610 }) +
      placa(430, 272, 375, 388) +
      L(466, 318, 14, 20, ["DE JOS ÎN SUS,", "FAȚĂ DE ȘEF, ÎN PUBLIC"], { bold: true, ls: 2, fill: C.accent, w: 320 }) +
      L(466, 392, 22, 32, ["Tăcerea din ședință ascunde", "adesea dezacordul, care se", "mută în culise: zvonuri,", "detașare pasivă, „bisericuțe”."], { w: 320 }) +
      placa(825, 272, 375, 388) +
      L(861, 318, 14, 20, ["DE SUS ÎN JOS", "SAU ÎNTRE EGALI"], { bold: true, ls: 2, fill: C.accent, w: 320 }) +
      L(861, 392, 22, 32, ["Feedbackul vine adesea direct", "și neîndulcit, dar critica poate", "fi mai greu separată de", "persoană: reacții defensive,", "fricțiuni personale."], { w: 320 }),
    note: RO },
  { svg: kicker("Mesajul cheie") + titlu("Liniștea nu înseamnă lipsa conflictului") +
      placa(80, 170, 1120, 250) +
      T(130, 232, 14, "TENSIUNILE DEPIND DE INTERSECȚIA DINTRE", { bold: true, ls: 2.4, fill: C.grafit, w: 800 }) +
      R(130, 262, 500, 120, C.tint, { rx: 18 }) + L(166, 314, 30, 40, ["Distanța față", "de putere"], { titlu: true, w: 440 }) +
      R(650, 262, 500, 120, C.tint, { rx: 18 }) + L(686, 314, 30, 40, ["Toleranța la", "dezacord deschis"], { titlu: true, w: 440 }) +
      R(80, 440, 1120, 220, C.accent) +
      T(130, 520, 34, "Absența certurilor nu înseamnă lipsa presiunii.", { bold: true, fill: "#FFFFFF", w: 1040 }) +
      L(130, 572, 25, 36, ["Conflictul se mută în registre pasive,", "procedurale sau tăcute."], { fill: "#FFFFFF", w: 1040 }),
    note: [MESAJ] },
];

// ---------- fundal Lumină (cer și lavandă, fără piersică) ----------
const tmp = fs.mkdtempSync(path.join(os.tmpdir(), "conflict-"));
const chrome = (a) => execFileSync(CHROME, ["--headless=new", "--no-first-run", "--no-default-browser-check", "--hide-scrollbars",
  `--user-data-dir=${path.join(tmp, "prof")}`, ...a], { stdio: "ignore" });
const FUNDAL = path.join(HERE, "fundal-lumina.png");
if (!fs.existsSync(FUNDAL)) {
  fs.writeFileSync(path.join(tmp, "f.html"), `<html><body style="margin:0;width:1920px;height:1080px;background:
    radial-gradient(1300px 950px at 0% 0%, #C9E4FA 0%, rgba(201,228,250,0) 70%),
    radial-gradient(1200px 950px at 100% 100%, #DCD3F5 0%, rgba(220,211,245,0) 72%), ${C.bg}"></body></html>`);
  chrome(["--window-size=1920,1080", `--screenshot=${FUNDAL}`, "file://" + path.join(tmp, "f.html")]);
}

const svg = (s, i) => `<svg class="slide" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1280 720" font-family="Inter Tight, Helvetica Neue, Arial, sans-serif" aria-label="Slide ${i + 1}">
<defs><filter id="u" x="-10%" y="-10%" width="120%" height="130%"><feDropShadow dx="0" dy="4" stdDeviation="10" flood-color="#1B2550" flood-opacity="0.10"/></filter></defs>
<image href="fundal-lumina.png" x="0" y="0" width="1280" height="720" preserveAspectRatio="none"/>
${s.svg}
${T(80, 702, 14, "BEMORE Learning Studio", { fill: C.ink, w: 300 })}
</svg>`;
const SVGS = S.map(svg);
const html = `<!DOCTYPE html><html lang="ro"><head><meta charset="utf-8"><meta name="color-scheme" content="light">
<title>Conflictul la serviciu în culturi diferite</title><style>
@page{size:1920px 1080px;margin:0}:root{color-scheme:light}html,body{margin:0;background:${C.bg}}
svg.slide{display:block;width:1920px;height:1080px;break-after:page}svg.slide:last-of-type{break-after:auto}
</style></head><body>
${SVGS.join("\n")}
</body></html>`;
const vizibil = SVGS.join("").replace(/<[^>]+>/g, " ");
for (const [re, n] of [[/[—–]/, "em/en-dash"], [/[şţŞŢ]/, "sedilă"]]) if (re.test(vizibil)) throw new Error("Găsit pe slide: " + n);
if (/<circle|<ellipse/.test(SVGS.join(""))) throw new Error("Găsit: cerc");
fs.writeFileSync(path.join(HERE, `${NUME}.html`), html);
chrome(["--no-pdf-header-footer", `--print-to-pdf=${path.join(HERE, `${NUME}.pdf`)}`, "file://" + path.join(HERE, `${NUME}.html`)]);

if (PREV) {
  fs.rmSync(PREV, { recursive: true, force: true });
  fs.mkdirSync(PREV, { recursive: true });
  SVGS.forEach((v, i) => {
    const f = path.join(HERE, `.prev-${i + 1}.html`);
    fs.writeFileSync(f, html.replace(SVGS.join("\n"), v));
    const n = String(i + 1).padStart(2, "0");
    chrome(["--window-size=1920,1080", `--screenshot=${path.join(PREV, `slide-${n}.png`)}`, "file://" + f]);
    if (i === 0 || i === 5 || i === 6) chrome(["--force-dark-mode", "--window-size=1920,1080", `--screenshot=${path.join(PREV, `dark-${n}.png`)}`, "file://" + f]);
    fs.rmSync(f);
  });
}

const lista = S.map((s, i) => ({ svg: SVGS[i], note: s.note.join("\n") }));
const a = args.filter((x) => !x.startsWith("--previzualizare"));
construieste("Conflictul la serviciu în culturi diferite", lista, path.join(HERE, `${NUME}.pptx`), a, { fundal: FUNDAL }).then(() => {
  const toate = lista.map((l) => l.note).join("\n");
  const lipsa = [MESAJ, GER, FR, NOR, EA, DK, ...RO].filter((p) => !toate.includes(p));
  if (lipsa.length) throw new Error("Lipsesc din notițe:\n" + lipsa.join("\n"));
  fs.rmSync(tmp, { recursive: true, force: true });
  console.log(`gata: ${S.length} slide-uri, toate textele lui Alex (5 paragrafe, nota despre Danemarca, textul despre România) sunt în notițe`);
});
