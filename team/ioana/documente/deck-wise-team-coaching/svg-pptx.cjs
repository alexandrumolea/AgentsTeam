/*
  svg-pptx.cjs: copie a convertorului lui Matei (2026-11-25), adaptată de Ioana (2026-12-21) pentru deckul Wise:
  fontul Avenir Next (fallback-ul din manualul Wise, Poppins nu e instalat), fundalul Wise din acest folder, wordmark ca imagine (opt.extra).
  Originalul: svg-pptx.js (Matei, 2026-11-25): convertorul comun pentru slide-urile v2, citite direct din mock-up-ul Ioanei
  (design/v2-foresight-strategie-mockup.html, SVG 1280x720; IN = px/96 pe LAYOUT_WIDE).
  Pornește de la convertorul din atelier-2026-11-23/strategie-skilluri.js și adaugă:
    - <path> cu C (Bézier cubic) sau A (arc de cerc), plin sau punctat (stroke-dasharray), cu vârf de săgeată (marker-end);
    - <text> cu <tspan> (rulări cu greutate, culoare și mărime proprii);
    - liniile de scris pe navy (stroke alb cu opacitate) amestecate cu navy, nu cu albul.
  Quick Look ignoră custDash, tailEnd pe custGeom și alpha pe text: liniuțele sunt subtrasee, vârfurile triunghiuri separate,
  iar opacitatea textului și a liniilor e amestec de culoare. Fiecare formă cu umbră primește o copie a UMBRA.
*/
const path = require("path");
const fs = require("fs");
const { createRequire } = require("module");
const req = createRequire(path.join(process.env.PPTX_MODULES || __dirname, "x.js"));
const PptxGenJS = req("pptxgenjs");

const MOCKUP = null;
const IN = (px) => px / 96, PT = (px) => px * 0.75;
const UMBRA = { type: "outer", color: "1B2550", opacity: 0.12, blur: 16, offset: 4.5, angle: 90 };
const NAVY = "0D1333";
const MARKERE = { sI: "14161F", sB: "1767A8", sL: "A9C4FF", sD: "14161F" };
const col = (v) => (v || "").replace("#", "").toUpperCase();
const num = (v, d = 0) => (v === undefined ? d : +v);
// culoarea c cu opacitatea a, peste fondul f (amestec, nu alpha)
const amesteca = (c, a, f = "FFFFFF") => c.match(/../g).map((x, i) => {
  const b = parseInt(f.substr(i * 2, 2), 16);
  return Math.round(b + a * (parseInt(x, 16) - b)).toString(16).padStart(2, "0");
}).join("").toUpperCase();

// ---------- citirea mock-up-ului ----------
// toate SVG-urile slide-urilor, cu aria-label-ul fiecăruia (le alegem după începutul etichetei, nu după poziție)
function slideuri(fisier = MOCKUP) {
  const h = fs.readFileSync(fisier, "utf8");
  return h.match(/<svg class="slide"[\s\S]*?<\/svg>/g).map((svg) => ({ svg, eticheta: svg.match(/aria-label="([^"]*)"/)[1] }));
}
function gaseste(inceput, fisier) {
  const g = slideuri(fisier).filter((s) => s.eticheta.startsWith(inceput));
  if (g.length !== 1) throw new Error(`mock-up: ${g.length} slide-uri pentru „${inceput}”`);
  return g[0].svg;
}
const atribute = (s) => { const a = {}; for (const [, k, v] of s.matchAll(/([\w-]+)="([^"]*)"/g)) a[k] = v; return a; };
function elemente(svg) {
  const out = [];
  // <g opacity="x">: opacitatea grupului se înmulțește în fill-opacity (culori ne-albe) și stroke-opacity (amestec, nu alpha)
  const re = /<g opacity="([\d.]+)">|<\/g>|<text\b([^>]*)>([\s\S]*?)<\/text>|<(rect|circle|line|path)\b([^>]*?)\/?>/g;
  let m, gop = 1;
  const grup = (a) => {
    if (gop === 1) return a;
    if (a.fill && a.fill !== "none" && col(a.fill) !== "FFFFFF") a["fill-opacity"] = String(num(a["fill-opacity"], 1) * gop);
    if (a.stroke) a["stroke-opacity"] = String(num(a["stroke-opacity"], 1) * gop);
    return a;
  };
  while ((m = re.exec(svg))) {
    if (m[1] !== undefined) { gop = +m[1]; continue; }
    if (m[0] === "</g>") { gop = 1; continue; }
    m = [m[0], m[2], m[3], m[4], m[5]];
    if (m[1] !== undefined) {
      const a = atribute(m[1]), interior = m[2];
      const tspans = [...interior.matchAll(/<tspan\b([^>]*)>([^<]*)<\/tspan>/g)].map((t) => ({ a: atribute(t[1]), txt: t[2] }));
      out.push({ tag: "text", a: grup(a), txt: tspans.length ? null : interior, tspans });
    } else out.push({ tag: m[3], a: grup(atribute(m[4])) });
  }
  return out;
}

// ---------- geometrie ----------
// eșantionează un <path d> (M + C sau M + A) în puncte [x, y]
function esantioane(d, n = 64) {
  const t = d.replace(/([A-Za-z])/g, " $1 ").trim().split(/[\s,]+/);
  if (t[0] !== "M") throw new Error("path: aștept M la început: " + d);
  const p0 = [+t[1], +t[2]];
  if (t[3] === "C") {
    // unul sau mai multe segmente cubice la rând (M … C … C …), câte n eșantioane pe segment
    const out = [];
    let st = p0;
    for (let j = 3; j < t.length; j += 7) {
      if (t[j] !== "C") throw new Error("path: după C aștept doar C: " + d);
      const [c1, c2, p3] = [[+t[j + 1], +t[j + 2]], [+t[j + 3], +t[j + 4]], [+t[j + 5], +t[j + 6]]], a0 = st;
      for (let i = out.length ? 1 : 0; i <= n; i++) {
        const u = i / n, v = 1 - u;
        out.push([0, 1].map((k) => v * v * v * a0[k] + 3 * v * v * u * c1[k] + 3 * v * u * u * c2[k] + u * u * u * p3[k]));
      }
      st = p3;
    }
    return out;
  }
  if (t[3] === "A") {
    const r = +t[4], mare = +t[7], sens = +t[8], p1 = [+t[9], +t[10]];
    if (+t[4] !== +t[5]) throw new Error("path: doar arce de cerc");
    // centrul din capete (fără rotație): mijlocul coardei ± h pe normală
    const mx = (p0[0] + p1[0]) / 2, my = (p0[1] + p1[1]) / 2, dx = p1[0] - p0[0], dy = p1[1] - p0[1], c = Math.hypot(dx, dy);
    const h = Math.sqrt(Math.max(0, r * r - (c / 2) ** 2)), s = mare !== sens ? 1 : -1;
    const cx = mx - s * h * dy / c, cy = my + s * h * dx / c;
    let a0 = Math.atan2(p0[1] - cy, p0[0] - cx), a1 = Math.atan2(p1[1] - cy, p1[0] - cx);
    if (sens && a1 < a0) a1 += 2 * Math.PI;
    if (!sens && a1 > a0) a1 -= 2 * Math.PI;
    return Array.from({ length: n + 1 }, (_, i) => { const a = a0 + (a1 - a0) * i / n; return [cx + r * Math.cos(a), cy + r * Math.sin(a)]; });
  }
  throw new Error("path: doar C sau A: " + d);
}
// taie o polilinie în liniuțe (lungime d, pauză g), ca subtrasee
function liniute(pts, d, g) {
  const out = [];
  let cur = null, poz = 0; // poz = distanța în ciclul liniuță+pauză
  for (let i = 1; i < pts.length; i++) {
    const [x0, y0] = pts[i - 1], [x1, y1] = pts[i], L = Math.hypot(x1 - x0, y1 - y0);
    let f = 0;
    while (f < L - 1e-9) {
      const inLiniuta = poz < d, rest = (inLiniuta ? d : d + g) - poz, pas = Math.min(rest, L - f);
      const a = [x0 + (x1 - x0) * f / L, y0 + (y1 - y0) * f / L], b = [x0 + (x1 - x0) * (f + pas) / L, y0 + (y1 - y0) * (f + pas) / L];
      if (inLiniuta) { if (!cur) { cur = [a]; out.push(cur); } cur.push(b); } else cur = null;
      f += pas; poz += pas;
      if (poz >= d && inLiniuta) cur = null;
      if (poz >= d + g - 1e-9) poz = 0;
    }
  }
  return out;
}

// ---------- desenarea ----------
function forma(s, trasee, o) {
  const all = trasee.flat(), xs = all.map((p) => p[0]), ys = all.map((p) => p[1]);
  const x0 = Math.min(...xs), y0 = Math.min(...ys), w = Math.max(0.01, Math.max(...xs) - x0), h = Math.max(0.01, Math.max(...ys) - y0);
  const pts = [];
  trasee.forEach((tr) => {
    tr.forEach((p, i) => pts.push({ x: IN(p[0] - x0), y: IN(p[1] - y0), ...(i === 0 ? { moveTo: true } : {}) }));
    if (o.inchis) pts.push({ close: true });
  });
  s.addShape("custGeom", { x: IN(x0), y: IN(y0), w: IN(w), h: IN(h), points: pts, objectName: o.nume,
    fill: o.fill ? { color: o.fill } : { type: "none" },
    line: o.line ? { color: o.line, width: PT(o.lw), cap: o.cap || "flat" } : { type: "none" } });
}
// vârful de săgeată al markerelor (viewBox 10, refX 8, mărime = markerWidth × grosimea liniei), în direcția (dx, dy)
function varf(s, x, y, dx, dy, l, culoare, nume) {
  const L = Math.hypot(dx, dy), ux = dx / L, uy = dy / L;
  const tip = [x + ux * 0.2 * l, y + uy * 0.2 * l], b = [x - ux * 0.8 * l, y - uy * 0.8 * l];
  forma(s, [[tip, [b[0] - uy * l / 2, b[1] + ux * l / 2], [b[0] + uy * l / 2, b[1] - ux * l / 2]]], { inchis: true, fill: culoare, nume });
}
function marcaj(a) {
  const m = (a["marker-end"] || "").match(/#(\w+)/);
  return m ? { culoare: MARKERE[m[1]], l: (m[1] === "sD" ? 4 : 5) * num(a["stroke-width"], 1) } : null;
}
// culoarea conturului cu opacitate: alb pe navy se amestecă cu navy, restul cu albul sticlei
// FOND: fondul slide-ului, dacă e dat (ex. Noapte); altfel regula veche
let FOND = null;
const contur = (a) => { const c = col(a.stroke), op = num(a["stroke-opacity"], 1); return op < 1 ? amesteca(c, op, FOND || (c === "FFFFFF" ? NAVY : "FFFFFF")) : c; };

function deseneaza(s, el, modificari = {}) {
  let nr = 0;
  el.forEach((e) => {
    const a = e.a;
    nr++;
    if (e.tag === "rect") {
      if (+a.width === 1280 && +a.height === 720) return; // fundalul e pe layout
      const fo = num(a["fill-opacity"], 1), alb = col(a.fill) === "FFFFFF";
      const o = { x: IN(+a.x), y: IN(+a.y), w: IN(+a.width), h: IN(+a.height), rectRadius: IN(num(a.rx)),
        // sticla albă păstrează transparența; capsulele colorate (14 %) stau pe plăci albe: amestec cu albul
        fill: a.fill && a.fill !== "none" ? (alb ? { color: "FFFFFF", transparency: Math.round((1 - fo) * 100) } : { color: amesteca(col(a.fill), fo) }) : { type: "none" },
        line: a.stroke ? { color: contur(a), width: PT(num(a["stroke-width"], 1)) } : { type: "none" },
        objectName: `Placa ${nr}` };
      if (a.filter) { o.shadow = { ...UMBRA }; o.objectName = `Sticla ${nr}`; }
      s.addShape(num(a.rx) ? "roundRect" : "rect", o);
    } else if (e.tag === "circle") {
      const r = +a.r, fo = num(a["fill-opacity"], 1);
      s.addShape("ellipse", { x: IN(+a.cx - r), y: IN(+a.cy - r), w: IN(2 * r), h: IN(2 * r),
        fill: a.fill && a.fill !== "none" ? { color: col(a.fill), transparency: Math.round((1 - fo) * 100) } : { type: "none" },
        // inel punctat: prstDash „dash” (Quick Look îl redă)
        line: a.stroke ? { color: contur(a), width: PT(num(a["stroke-width"], 1)), ...(a["stroke-dasharray"] ? { dashType: "dash" } : {}) } : { type: "none" },
        objectName: `Cerc ${nr}` });
    } else if (e.tag === "path" && a.class) {
      return; // căile cu clasă (ex. „lumina”, animația de pe web) le face generatorul slide-ului
    } else if (e.tag === "line" || e.tag === "path") {
      const pts = e.tag === "line" ? [[+a.x1, +a.y1], [+a.x2, +a.y2]] : esantioane(a.d);
      const lw = num(a["stroke-width"], 1), c = contur(a), cap = a["stroke-linecap"] === "round" ? "rnd" : "flat";
      const dash = a["stroke-dasharray"] ? a["stroke-dasharray"].split(/\s+/).map(Number) : null;
      const trasee = dash ? liniute(pts, dash[0], dash[1]) : [pts];
      forma(s, trasee, { line: c, lw, cap, nume: `${dash ? "Linie punctata" : "Linie"} ${nr}` });
      const mk = marcaj(a);
      if (mk) {
        const [x, y] = pts[pts.length - 1], [px, py] = pts[pts.length - 2];
        varf(s, x, y, x - px, y - py, mk.l, mk.culoare, `Varf ${nr}`);
      }
    } else if (e.tag === "text") text(s, e, modificari, nr);
  });
}

function text(s, e, modificari, nr) {
  const a = e.a;
  if (e.txt !== null && e.txt.trim() === "[nr]") return;
  const size = +a["font-size"], x = +a.x, base = +a.y, wpx = num(a["data-w"], 300);
  const font = FONT_TEXT.f;
  const culoare = (b) => (b["fill-opacity"] ? amesteca(col(b.fill), +b["fill-opacity"]) : col(b.fill));
  const bold = (b) => /font-weight:(600|700)/.test(b.style || "");
  const align = { end: "right", middle: "center" }[a["text-anchor"]] || "left";
  let continut, nume;
  if (e.txt !== null) {
    let txt = e.txt;
    if (modificari[txt] !== undefined) txt = modificari[txt];
    continut = txt; nume = txt;
  } else {
    continut = e.tspans.map((t, i) => ({ text: (i && t.a.dx ? " " : "") + t.txt, options: {
      bold: bold(t.a), color: t.a.fill ? col(t.a.fill) : col(a.fill), fontSize: PT(+(t.a["font-size"] || size)) } }));
    nume = e.tspans.map((t) => t.txt).join(" ");
  }
  const h = IN(size * 1.4), w = IN(wpx + 24);
  let left = IN(x);
  if (align === "right") left = IN(x) - w;
  if (align === "center") left = IN(x) - w / 2;
  s.addText(continut, { x: left, y: IN(base + size * 0.3) - h, w, h, margin: 0, isTextBox: true, valign: "bottom", fit: "none", wrap: false,
    align, fontFace: font, fontSize: PT(size), bold: e.txt !== null ? bold(a) : false, color: culoare(a),
    charSpacing: a["letter-spacing"] ? PT(+a["letter-spacing"]) : undefined, objectName: `Text ${nr} · ${nume.slice(0, 40)}` });
}

const FONT_TEXT = { f: "Avenir Next" };
const MASTER = () => "Wise fundal";
function deck(titlu, args, fundal = "cer-viu.jpg") {
  if (args.includes("--helvetica")) FONT_TEXT.f = "Helvetica Neue";
  const pres = new PptxGenJS();
  pres.layout = "LAYOUT_WIDE";
  pres.theme = { headFontFace: FONT_TEXT.f, bodyFontFace: FONT_TEXT.f };
  pres.title = titlu;
  pres.defineSlideMaster({ title: MASTER(fundal), background: { path: fundal } });
  return pres;
}
// construiește deck-ul: lista de { svg, note }; --doar=N scrie doar slide-ul N (pentru previzualizarea cu qlmanage -t)
// opt: { fundal: imaginea din fundaluri/, fond: culoarea peste care se amestecă liniile cu opacitate }
function construieste(titlu, lista, iesire, args, opt = {}) {
  const doar = +((args.find((x) => x.startsWith("--doar=")) || "").split("=")[1] || 0);
  const pres = deck(titlu, args, opt.fundal);
  FOND = opt.fond || null;
  lista.forEach((d, i) => {
    if (doar && doar !== i + 1) return;
    const s = pres.addSlide({ masterName: MASTER(opt.fundal) });
    deseneaza(s, elemente(d.svg), d.mod);
    if (d.extra) d.extra(s); // forme adăugate de generatorul slide-ului (ex. punctul animat), după cele din SVG
    s.addNotes(d.note);
  });
  const out = args[0] && !args[0].startsWith("--") ? path.resolve(args[0]) : iesire;
  return pres.writeFile({ fileName: out }).then(() => { console.log(out); return out; });
}

module.exports = { gaseste, construieste, esantioane, elemente };
