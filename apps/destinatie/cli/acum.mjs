// Tab-urile ACUM și Obiceiuri (D-126): toți pașii lunii în ordine, filtrele, coșul cu lucruri făcute și ritmul obiceiurilor.
// Specificația: team/radu/documente/destinatie-acum-v1.md (secțiunile 1, 4, 5, 7 și v1.1). Aceleași reguli sunt în aplicație
// (Destinatie/Acum.swift); testul din cli/teste/acum.test.mjs le compară pe aceleași date. Nimic de aici nu scrie pe disc.
// Merge pe ambele formate: v3 (taskuri/) și cel de azi (luni/*.json → pasi[]), citit în memorie.
import fs from 'node:fs';
import path from 'node:path';
import * as R from './reguli.mjs';
import * as D from './date.mjs';

export const ASTEAPTA = R.ASTEAPTA;
const STARI = ['de făcut', 'în lucru', ASTEAPTA];

/** Starea unui pas scris de mână, ca StarePas.din din aplicație: gata, în lucru, așteaptă după Alex, altfel de făcut. */
export function stareDin(s) {
  const n = R.norm(s);
  if (n.startsWith('gata') || n === 'atins' || n === 'facut' || n === 'inchis') return 'gata';
  if (n.includes('lucru')) return 'în lucru';
  if (n.includes('asteapta') || n === 'alex') return ASTEAPTA;
  return 'de făcut';
}

// ---------- datele, din folder (ambele formate) ----------

const citesteOpt = (p) => { try { return D.citesteJson(p); } catch { return null; } };

/** Tot ce trebuie pentru ACUM, citit dintr-un folder de date. */
export function citeste(f, env = process.env) {
  const obiceiuri = {};
  const dOb = path.join(f, 'obiceiuri');
  if (fs.existsSync(dOb)) for (const n of fs.readdirSync(dOb).filter((x) => /^\d{4}-\d{2}\.json$/.test(x)).sort()) {
    const o = citesteOpt(path.join(dOb, n)); if (o) obiceiuri[o.luna ?? n.slice(0, 7)] = o;
  }
  return {
    lucruri: D.citesteLucruri(f).lucruri, luni: D.citesteLuni(f), echipa: D.citesteEchipa(env),
    departamente: D.citesteDepartamente(f), externe: D.citesteExterne(f),
    azi: citesteOpt(path.join(f, 'azi.json')), an: citesteOpt(path.join(f, 'an.json')),
    destinatie: citesteOpt(path.join(f, 'destinatie.json')), obiceiuri, timp: citesteTimp(f), z: R.azi(env),
  };
}

// ---------- zilele și săptămânile ----------

export function zileAcum(date, z = date.z) {
  const luna = R.luniDin(z);
  const sapt = date.luni?.[luna]?.saptamani ?? [];
  const c = sapt.find((s) => s.de_la <= z && z <= s.pana_la);
  const sapt0 = c ? { de_la: c.de_la, pana_la: c.pana_la } : { de_la: R.luni(z), pana_la: R.adaugaZile(R.luni(z), 6) };
  const urm = c ? sapt[sapt.indexOf(c) + 1] : null;
  const sapt1 = urm ? { de_la: urm.de_la, pana_la: urm.pana_la } : { de_la: R.adaugaZile(sapt0.pana_la, 1), pana_la: R.adaugaZile(sapt0.pana_la, 7) };
  return { azi: z, maine: R.adaugaZile(z, 1), luna, saptamani: sapt, sapt: sapt0, urmatoare: sapt1, curenta: c?.id ?? null };
}

// ---------- elementele (un pas, un lucru, un rând din azi.json sau un card de pe board) ----------

function relevanta(arie, date, luna) {
  if (!arie) return -1;
  const l = (date.an?.luni ?? []).find((x) => x.luna === luna);
  let s = 0;
  if ([l?.profesional?.arie, l?.personal?.arie].includes(arie)) s += 1;
  const a = (date.destinatie?.arii ?? []).find((x) => x.id === arie);
  if (a && ['atentie', 'deviat'].includes(R.norm(a.stare))) s += 1;
  return s;
}

/** Departamentul (filtrul): al departamentului, „personal” (modulul Personal), altfel „fara”. */
function depSiCategorie(l, ctx) {
  const dep = l.extern ? l.departament : R.departamentDe(l, ctx);
  const ap = R.ariePersonal(l, ctx);
  const categorie = ap === null ? 'profesional' : ap === 'ADMIN' ? 'administrativ' : 'personal';
  return { departament: dep ?? (ap !== null ? 'personal' : 'fara'), categorie };
}

/** Cheia „e” din ordine (Unul câte unul, secțiunea 2): legătura calculată, când pasul profesional are `obiective`. */
const RELEVANTA = { 'puternică': 2, 'slabă': 0, deloc: -1 };

/** Câmpurile „Unul câte unul” (I-041) de pe un pas sau un lucru, la fel în ambele formate (le scrie Tudor; pastrat și decis, aplicația). */
function campuriUnul(l) {
  const q = l.intrebare;
  return {
    ce_cere: R.ceCereCanonic(l.ce_cere) ?? (q?.text && !q.raspuns ? 'decizie' : null),
    ce_cere_scris: R.ceCereCanonic(l.ce_cere),
    urmatorul_pas: l.urmatorul_pas ?? null, recomandare: l.recomandare ?? null, de_ce: l.de_ce ?? null,
    obiective: R.obiectiveCanonice(l.obiective), pastrat: l.pastrat ?? null, decis: l.decis ?? null,
    nu_acum: Number(l.nu_acum) || 0, nu_acum_la: l.nu_acum_la ?? null,
    intrebare: q?.text && !q.raspuns ? q.text : null, optiuni: q?.text && !q.raspuns ? (q.optiuni ?? []) : [],
  };
}

/**
 * Toate elementele: deschise și închise, din Destinație (v3 și formatul de azi), rândurile din azi.json fără lucru și
 * cardurile de pe board-uri. Fiecare: { id, text, owner, ownerNume, arie, stare, termen, saptamana, luna, data,
 * departament, categorie, sursa, ordine, fixat, alex_facut, sedinta (rândul din azi.json, 0…), deblocheaza, blocat,
 * inchis: { data, aprox } | null, sensibil, relevanta, de_unde }. `tot` (Focus mode › Tot): și cardurile deschise de pe board-uri
 * care nu sunt în action plan (mai târziu, în așteptare, decizie); ACUM și restul aplicației nu le văd.
 */
export function elemente(date, { tot = false } = {}) {
  const z = date.z, Z = zileAcum(date, z);
  const OA = R.obiectiveActive(date.destinatie);
  const ctx = R.context({ lucruri: date.lucruri, luni: date.luni, echipa: date.echipa, departamente: date.departamente, externe: date.externe, azi: z });
  const randuri = date.azi?.randuri ?? [];
  const aziOk = date.azi?.data === z;
  // un rând lăsat (Drop) sau amânat (+1 săpt) nu mai e „din ședință”
  const rand = (id) => (aziOk ? randuri.findIndex((r) => (r.pas ?? r.task) === id && !r.lasat && !r.amanat) : -1);
  const dupaSapt = (luna, s) => date.luni?.[luna]?.saptamani?.find((x) => x.id === s)?.de_la ?? null;
  const out = [];
  const depinde = new Set(date.lucruri.filter((l) => R.deschis(l)).flatMap((l) => l.depinde_de ?? []));
  const adauga = (e) => {
    const dc = depSiCategorie(e._l, ctx);
    const i = rand(e.id);
    const r = i >= 0 ? randuri[i] : null;
    // un rând bifat în azi.json face lucrul „gata” (ca Store.stare), afară de „partea mea” (alex_facut)
    if (r?.bifat && e.stare !== 'gata' && !e.alex_facut) e.inchis = { data: r.gata_la ?? z, aprox: false, pe_zi: true };
    if (e.inchis) e.stare = 'gata';
    const leg = dc.categorie === 'profesional' || OA.noi ? R.legatura(e.obiective, e.pastrat) : null;
    out.push({ ...e, ...dc, sedinta: i >= 0 ? i : null, data: e.termen ?? dupaSapt(e.luna, e.saptamana),
      legatura: leg, relevanta: leg ? RELEVANTA[leg] : relevanta(e.arie, date, Z.luna), de_unde: deUnde(e, z), _l: undefined });
  };
  // v3
  const v3 = new Set();
  for (const l of date.lucruri) {
    if (!['task', 'postare', 'oportunitate'].includes(l.tip ?? 'task')) continue;
    v3.add(l.id); // și cele renunțate / înlocuite: rândul lor din azi.json nu devine un rând fără lucru
    if (!R.deschis(l) && l.inchis?.motiv !== 'gata') continue;
    const mb = R.motiveBlocare(l, ctx).filter((m) => m.tip !== 'a');
    adauga({ id: l.id, text: l.titlu, owner: l.owner ?? null, ownerNume: l.owner ? l.owner[0].toUpperCase() + l.owner.slice(1) : null,
      arie: l.arie ?? null, stare: R.deschis(l) ? stareDin(l.stare) : 'gata', termen: l.termen ?? null, saptamana: l.saptamana ?? null,
      luna: l.luna ?? null, sursa: 'destinatie', ordine: 0, fixat: l.fixat ?? null,
      alex_facut: l.stare !== ASTEAPTA ? (l.jurnal ?? []).filter((j) => j.cine === 'alex' && j.text === 'Făcut').at(-1)?.data ?? null : null,
      deblocheaza: R.deschis(l) && ((l.stare === ASTEAPTA && l.owner !== 'alex') || depinde.has(l.id)),
      blocat: mb[0]?.text ?? null, inchis: R.deschis(l) ? null : { data: l.inchis.data, aprox: false, pe_zi: true },
      sensibil: R.esteSensibil(l), unde_suntem: l.jurnal?.at(-1)?.text ?? null, ...campuriUnul(l), _l: l });
  }
  // formatul de azi: luni/*.json → pasi[]
  for (const luna of Object.keys(date.luni).sort()) {
    for (const p of date.luni[luna].pasi ?? []) {
      if (v3.has(p.id)) continue;
      v3.add(p.id);
      if (R.esteRenuntat(p.stare)) continue; // Drop: iese din ACUM, din coș și din numărătoare
      const st = stareDin(p.stare);
      const owner = p.owner ? R.slug(p.owner) : null;
      adauga({ id: p.id, text: p.text, owner, ownerNume: p.owner ?? null, arie: p.arie ?? null, stare: st, termen: p.termen ?? null,
        saptamana: p.saptamana ?? null, luna, sursa: 'destinatie', ordine: 0, fixat: p.fixat ?? null, alex_facut: p.alex_facut ?? null,
        deblocheaza: st === ASTEAPTA && owner !== 'alex', blocat: null,
        inchis: st === 'gata' ? (p.gata_la ? { data: p.gata_la, aprox: false, pe_zi: true } : { data: p.termen ?? null, aprox: true, pe_zi: false }) : null,
        sensibil: !!p.sensibil || p.arie === 'P1', unde_suntem: p.unde_suntem ?? null, ...campuriUnul(p),
        _l: { id: p.id, owner: p.owner, arie: p.arie ?? null, departament: p.departament ?? null } });
    }
  }
  // rândurile din azi.json fără lucru (sau cu un lucru care nu există)
  if (aziOk) randuri.forEach((r, i) => {
    const id = r.pas ?? r.task;
    if ((id && v3.has(id)) || r.lasat || r.amanat) return;
    const z0 = r.bifat ? (r.gata_la ?? z) : null;
    adauga({ id: `azi-${i + 1}`, text: r.text, owner: 'alex', ownerNume: 'Alex', arie: r.arie ?? null, stare: r.bifat ? 'gata' : 'de făcut',
      termen: r.termen ?? null, saptamana: null, luna: Z.luna, sursa: 'destinatie', ordine: 0, fixat: null, alex_facut: null,
      deblocheaza: false, blocat: null, inchis: z0 ? { data: z0, aprox: false, pe_zi: true } : null, sensibil: r.arie === 'P1',
      nu_acum: Number(r.nu_acum) || 0, nu_acum_la: r.nu_acum_la ?? null,
      _l: { id: `azi-${i + 1}`, owner: 'alex', arie: r.arie ?? null } });
    out.at(-1).sedinta = i;
  });
  // board-urile (doar action plan deschis și Done; cu `tot`, toate cele deschise)
  for (const l of ctx.externe) {
    if (l.extern.stare !== 'action plan' && l.extern.stare !== 'închis' && !tot) continue;
    const inchis = l.extern.stare === 'închis';
    adauga({ id: l.id, text: l.titlu, owner: l.owner, ownerNume: l.owner, arie: l.arie, stare: inchis ? 'gata' : stareDin(l.stare),
      termen: l.termen, saptamana: null, luna: l.luna, sursa: R.slug(l.extern.board), ordine: l.extern.ordine, fixat: null, alex_facut: null,
      deblocheaza: false, blocat: null, inchis: inchis ? { data: l.inchis.data, aprox: l.extern.aproximativ, pe_zi: true } : null,
      sensibil: R.esteSensibil(l), nu_acum: 0, nu_acum_la: null, ...(l.descriere ? { descriere: l.descriere } : {}),
      ...(l.obiective_board ? { obiective_board: l.obiective_board } : {}), _l: l });
  }
  for (const e of out) delete e._l;
  return out;
}

/** Numele lunilor, pentru „de unde vine” un card din Focus mode › Tot. */
export const LUNI = ['Ianuarie', 'Februarie', 'Martie', 'Aprilie', 'Mai', 'Iunie', 'Iulie', 'August', 'Septembrie', 'Octombrie', 'Noiembrie', 'Decembrie'];

/** De unde vine un element (Focus mode › Tot; la fel în aplicație, Store.deUnde): rândul din ședință „Azi”; un pas, luna lui
 *  („Decembrie”, cu anul dacă nu e cel de azi); un lucru v3 fără lună „Backlog”; un card de pe board, board-ul și lista. */
export function deUnde(e, z) {
  if (e.sursa === 'destinatie') {
    if (e.id.startsWith('azi-')) return 'Azi';
    if (!e.luna) return 'Backlog';
    const n = LUNI[Number(e.luna.slice(5, 7)) - 1] ?? e.luna;
    return e.luna.slice(0, 4) === z.slice(0, 4) ? n : `${n} ${e.luna.slice(0, 4)}`;
  }
  const b = e._l?.extern?.board ?? e.sursa, li = e._l?.extern?.lista;
  return li && li !== b ? `${b} › ${li}` : b;
}

// ---------- benzile și ordinea ----------

export const BENZI = ['azi', 'urma', 'maine', 'saptamana', 'sapt', 'fara-data', 'mai-tarziu', 'board'];

/** Banda unui element deschis. Săptămânile următoare: „sapt:S3”. */
export function banda(e, Z) {
  if (e.sedinta !== null) return 'azi';
  if (e.sursa !== 'destinatie') return 'board';
  const fix = !!e.fixat && e.fixat >= Z.azi;
  let b;
  if (e.termen) {
    if (e.termen === Z.azi) b = 'azi';
    else if (e.termen < Z.azi) b = 'urma';
    else if (e.termen === Z.maine) b = 'maine';
    else if (e.termen <= Z.sapt.pana_la) b = 'saptamana';
    else if (R.luniDin(e.termen) === Z.luna) b = Z.saptamani.find((s) => s.de_la <= e.termen && e.termen <= s.pana_la)?.id.replace(/^/, 'sapt:') ?? 'fara-data';
    else b = 'mai-tarziu';
  } else if (!e.luna || e.luna > Z.luna) b = 'mai-tarziu';
  else if (e.luna < Z.luna) b = 'urma';
  else if (e.saptamana) {
    const s = Z.saptamani.find((x) => x.id === e.saptamana);
    b = !s || s.de_la <= Z.sapt.pana_la ? 'saptamana' : `sapt:${s.id}`;
  } else b = 'fara-data';
  // un lucru fixat de mai târziu urcă cel mult în „Săptămâna asta”
  if (fix && (b.startsWith('sapt:') || b === 'fara-data' || b === 'mai-tarziu')) b = 'saptamana';
  return b;
}

const cmpS = (a, b) => (a < b ? -1 : a > b ? 1 : 0);

/** Ordinea în bandă (cheile a–h din v1.1, plus c2 = decizia scrisă de Tudor înaintea lui „de făcut” și e = legătura cu obiectivele,
 *  din „Unul câte unul”, secțiunea 2). Banda Azi: întâi rândurile din azi.json, în ordinea lor. */
export function compara(a, b, Z, bandaId) {
  if (bandaId === 'board') return (a.ordine - b.ordine) || cmpS(a.id, b.id);
  if (bandaId === 'mai-tarziu') return cmpS(a.termen ?? '9999', b.termen ?? '9999') || cmpS(a.id, b.id);
  const sa = a.sedinta ?? 999, sb = b.sedinta ?? 999;
  if (sa !== sb) return sa - sb;
  const fa = a.fixat && a.fixat >= Z.azi ? 0 : 1, fb = b.fixat && b.fixat >= Z.azi ? 0 : 1;
  return (fa - fb)
    || ((a.blocat ? 1 : 0) - (b.blocat ? 1 : 0))
    || ((a.deblocheaza ? 0 : 1) - (b.deblocheaza ? 0 : 1))
    || ((a.ce_cere_scris === 'decizie' ? 0 : 1) - (b.ce_cere_scris === 'decizie' ? 0 : 1))
    || ((a.owner === 'alex' ? 0 : 1) - (b.owner === 'alex' ? 0 : 1))
    || (b.relevanta - a.relevanta)
    || cmpS(a.termen ?? '9999', b.termen ?? '9999')
    || ((a.stare === 'în lucru' ? 0 : 1) - (b.stare === 'în lucru' ? 0 : 1))
    || cmpS(a.id, b.id);
}

/** Motivele afișate sub titlu (cel mult două). */
export function motive(e, Z) {
  const m = [];
  if (e.sedinta !== null) m.push('din ședință');
  if (e.alex_facut && e.stare !== 'gata') m.push('ai făcut partea ta');
  else if (e.stare === ASTEAPTA && e.owner !== 'alex' && e.sursa === 'destinatie') m.push(`${e.ownerNume ?? '?'} te așteaptă`);
  if (e.blocat) m.push(e.blocat);
  if (e.termen === Z.azi && e.sedinta === null) m.push('termen azi');
  else if (e.termen && e.termen < Z.azi) m.push(`din ${R.scurt(e.termen)}`);
  if (e.fixat && e.fixat >= Z.azi) m.push('fixat de Tudor');
  if (Z._aria?.has(e.arie)) m.push('aria lunii');
  else if (Z._atentie?.has(e.arie)) m.push('aria în atenție');
  if (e.stare === 'în lucru' && !e.alex_facut) m.push('în lucru');
  return m.slice(0, 2);
}

/** Căsuța: doar pe ce are Alex de făcut (al lui sau „așteaptă după Alex”), doar din Destinație. */
export const areCasuta = (e) => e.sursa === 'destinatie' && e.stare !== 'gata' && (e.owner === 'alex' || e.stare === ASTEAPTA) && !e.alex_facut;
export const alMeu = (e) => e.owner === 'alex' || e.owner === 'alex+andreea' || (e.stare === ASTEAPTA && !e.alex_facut);

// ---------- filtrul (un singur predicat, pentru listă, contoare și coș) ----------

/** Filtrul gol. Între dimensiuni „și”, într-o dimensiune „sau”. */
export const FARA_FILTRU = { ale_mele: false, azi: false, owner: [], departament: [], perioada: null, de_la: null, pana_la: null, categorie: [], arie: [], stare: [], sursa: [] };

export function owneri(e) { return e.owner ? e.owner.split('+') : ['de-clasificat']; }

/** `cos`: în coș, data e ziua închiderii, iar starea nu se aplică. */
export function filtreaza(e, f, Z, { cos = false } = {}) {
  const fl = { ...FARA_FILTRU, ...f };
  const data = cos ? (e.inchis?.pe_zi ? e.inchis.data : null) : e.data;
  if (fl.ale_mele && !(cos ? (e.owner === 'alex' || e.owner === 'alex+andreea') : alMeu(e))) return false;
  if (fl.azi && !(cos ? data === Z.azi : e.sedinta !== null || e.termen === Z.azi)) return false;
  if (fl.owner.length && !owneri(e).some((o) => fl.owner.includes(o))) return false;
  if (fl.departament.length && !fl.departament.includes(e.departament)) return false;
  if (fl.categorie.length && !fl.categorie.includes(e.categorie)) return false;
  if (fl.arie.length && !fl.arie.includes(e.arie ?? 'fara')) return false;
  if (fl.sursa.length && !fl.sursa.includes(e.sursa)) return false;
  if (!cos && fl.stare.length) {
    const s = [e.stare];
    if (e.termen && e.termen < Z.azi) s.push('întârziat');
    if (e.blocat) s.push('blocat');
    if (!s.some((x) => fl.stare.includes(x))) return false;
  }
  if (fl.perioada) {
    const p = fl.perioada;
    const luna = cos ? (e.inchis?.pe_zi ? data.slice(0, 7) : e.luna) : (data?.slice(0, 7) ?? e.luna);
    const ok = p === 'azi' ? data === Z.azi
      : p === 'maine' ? data === Z.maine
      : p === 'saptamana' ? !!data && data >= Z.sapt.de_la && data <= Z.sapt.pana_la
      : p === 'saptamana-viitoare' ? !!data && data >= Z.urmatoare.de_la && data <= Z.urmatoare.pana_la
      : p === 'luna' ? luna === Z.luna
      : p === 'urma' ? !cos && !!e.termen && e.termen < Z.azi
      : p === 'interval' ? !!data && (!fl.de_la || data >= fl.de_la) && (!fl.pana_la || data <= fl.pana_la)
      : true;
    if (!ok) return false;
  }
  return true;
}

// ---------- ACUM ----------

export function zileCuAria(date) {
  const Z = zileAcum(date);
  const l = (date.an?.luni ?? []).find((x) => x.luna === Z.luna);
  Z._aria = new Set([l?.profesional?.arie, l?.personal?.arie].filter(Boolean));
  Z._atentie = new Set((date.destinatie?.arii ?? []).filter((a) => ['atentie', 'deviat'].includes(R.norm(a.stare))).map((a) => a.id));
  return Z;
}

/**
 * Lista din ACUM: benzile, în ordine, cu elementele care trec de filtru.
 * Contoarele: pașii deschiși (fără „Mai târziu” și board-uri), câți te așteaptă, câte rămase din urmă; `ascunse_azi` = rânduri din
 * ședință ascunse de filtru.
 */
export function acum(date, filtru = FARA_FILTRU, { tot = false } = {}) {
  const Z = zileCuAria(date);
  const toate = elemente(date, { tot }).filter((e) => e.stare !== 'gata');
  const pe = new Map();
  for (const e of toate) {
    const b = banda(e, Z);
    if (!pe.has(b)) pe.set(b, []);
    pe.get(b).push(e);
  }
  const ordine = ['azi', 'urma', 'maine', 'saptamana', ...Z.saptamani.map((s) => `sapt:${s.id}`), 'fara-data', 'mai-tarziu', 'board'];
  const benzi = [];
  let numar = 0;
  const cont = { deschise: 0, toate: 0, te_asteapta: 0, urma: 0, ale_mele: 0, azi: 0 };
  for (const b of ordine) {
    const l = (pe.get(b) ?? []).sort((x, y) => compara(x, y, Z, b));
    const vazute = l.filter((e) => filtreaza(e, filtru, Z));
    for (const e of l) if (b !== 'mai-tarziu' && b !== 'board') {
      cont.toate++;
      if (alMeu(e)) cont.ale_mele++;
      if (e.sedinta !== null || e.termen === Z.azi) cont.azi++;
    }
    for (const e of vazute) if (b !== 'mai-tarziu' && b !== 'board') {
      cont.deschise++;
      if (e.stare === ASTEAPTA) cont.te_asteapta++;
      if (b === 'urma') cont.urma++;
    }
    if (!vazute.length) continue;
    benzi.push({ id: b, elemente: vazute.map((e) => ({ ...e, numar: ++numar, motive: motive(e, Z), casuta: areCasuta(e) })) });
  }
  const ascunse_azi = (pe.get('azi') ?? []).filter((e) => e.sedinta !== null && !filtreaza(e, filtru, Z)).length;
  const urma_toate = (pe.get('urma') ?? []).length;
  return { azi: Z.azi, benzi, contoare: cont, ascunse_azi, urma_toate };
}

// ---------- coșul ----------

/**
 * Coșul = lucrurile închise „gata” (aceeași colecție ca „Închise”), plus bifele de azi încă neajunse în fișiere și cardurile din
 * Done ale lui Alex. `perioada`: azi | saptamana | luna | toate. Filtrul e același ca în listă (data = ziua închiderii).
 * Cifre: pe fel (profesional, personal, administrativ), tu / echipa, ai deblocat (alex_facut în perioadă).
 */
export function facute(date, filtru = FARA_FILTRU, perioada = 'luna', { de_la = null } = {}) {
  const Z = zileAcum(date);
  const toate = elemente(date).filter((e) => e.stare === 'gata' && e.inchis
    && (e.sursa === 'destinatie' || e.owner === 'alex' || e.owner === 'alex+andreea'));
  const inPerioada = (e) => {
    const d = e.inchis.pe_zi ? e.inchis.data : null;
    if (de_la) return !!d && d >= de_la;
    if (perioada === 'azi') return d === Z.azi;
    if (perioada === 'saptamana') return !!d && d >= Z.sapt.de_la && d <= Z.sapt.pana_la;
    if (perioada === 'luna') return (d ? d.slice(0, 7) : e.luna) === Z.luna;
    return true;
  };
  const l = toate.filter((e) => inPerioada(e) && filtreaza(e, filtru, Z, { cos: true }))
    .sort((a, b) => cmpS(b.inchis.data ?? '', a.inchis.data ?? '') || cmpS(a.id, b.id));
  // perioada „azi” e și filtrul rapid „Azi” din coș: nu se cer amândouă
  const pe_fel = { profesional: 0, personal: 0, administrativ: 0 };
  for (const e of l) pe_fel[e.categorie]++;
  const aleTu = l.filter((e) => e.owner === 'alex' || e.owner === 'alex+andreea');
  const tu = aleTu.length;
  const deb = elemente(date).filter((e) => e.alex_facut && (de_la ? e.alex_facut >= de_la
    : perioada === 'azi' ? e.alex_facut === Z.azi
    : perioada === 'saptamana' ? e.alex_facut >= Z.sapt.de_la && e.alex_facut <= Z.sapt.pana_la
    : perioada === 'luna' ? e.alex_facut.startsWith(Z.luna) : true) && filtreaza(e, { ...filtru, azi: false, perioada: null }, Z, { cos: true }));
  // ce a făcut Alex: pașii lui închiși în perioadă și cei la care și-a făcut partea (alex_facut), fiecare o dată;
  // fără pașii închiși de agenți (Alex, 2026-12-18: „Cică gata 15 sau gata 9”). Contorul „gata azi” din Unul câte unul.
  const ale_tale = new Set([...aleTu, ...deb].map((e) => e.id)).size;
  return { perioada: de_la ? `de la ${de_la}` : perioada, elemente: l, total: l.length, pe_fel, tu, echipa: l.length - tu, deblocate: deb.length, ale_tale };
}

// ---------- obiceiurile ----------

/** Bifele unui obicei, din toate fișierele obiceiuri/AAAA-LL.json: zi → true; plus pauzele. */
export function bifeObicei(obiceiuri, id) {
  const zile = new Set(), pauze = new Set();
  for (const o of Object.values(obiceiuri ?? {})) {
    for (const [z, l] of Object.entries(o.zile ?? {})) if ((l ?? []).includes(id)) zile.add(z);
    for (const p of o.pauze ?? []) pauze.add(p);
  }
  return { zile, pauze };
}

/** Prima zi care contează: `de_la` al obiceiului, altfel prima zi din fișiere (prima lună care are fișier). */
function primaZi(obiceiuri, ob) {
  if (ob.de_la) return ob.de_la;
  const luni = Object.keys(obiceiuri ?? {}).sort();
  return luni.length ? `${luni[0]}-01` : null;
}

/**
 * Ritmul (blând): fereastra de 7 zile se termină azi dacă azi e bifat, altfel ieri. „N din M”: M = zilele care contează în fereastră
 * (fără pauze și fără zilele dinaintea primei zile). Seria: zile făcute la rând, cu o zi iertată pe fereastră de 7 zile.
 * „De la început”: totalul bifelor, doar crește.
 */
export function ritm(obiceiuri, ob, z) {
  const { zile, pauze } = bifeObicei(obiceiuri, ob.id);
  const prima = primaZi(obiceiuri, ob);
  const conteaza = (d) => !pauze.has(d) && (!prima || d >= prima);
  const azi = zile.has(z);
  const sf = azi ? z : R.adaugaZile(z, -1);
  let n = 0, m = 0;
  for (let i = 0; i < 7; i++) { const d = R.adaugaZile(sf, -i); if (!conteaza(d)) continue; m++; if (zile.has(d)) n++; }
  // seria
  let serie = 0;
  const ratate = [];
  for (let d = sf; prima && d >= prima; d = R.adaugaZile(d, -1)) {
    if (pauze.has(d)) continue;
    if (zile.has(d)) { serie++; continue; }
    if (ratate.some((x) => R.zileIntre(d, x) < 7)) break;
    ratate.push(d);
  }
  const ultimele7 = [];
  for (let i = 6; i >= 0; i--) { const d = R.adaugaZile(z, -i); ultimele7.push({ zi: d, facut: zile.has(d), pauza: pauze.has(d) }); }
  return { id: ob.id, azi, din: n, zile: m, serie, total: [...zile].filter((d) => d <= z).length, ultimele7 };
}

/** Bifele din luna dată (pentru rândul din coș: „Obiceiuri: N bife luna asta”). */
export function bifeLuna(obiceiuri, luna) {
  return Object.values(obiceiuri?.[luna]?.zile ?? {}).reduce((n, l) => n + (l?.length ?? 0), 0);
}

// ---------- „Unul câte unul” (I-041): pachetul și ceasul ----------
// Specificația: team/radu/documente/destinatie-unul-cate-unul-v1.md (secțiunile 1–4 și 6). Aceleași reguli în aplicație
// (Unul.swift: Store.pachet, Store.timp); testul cli/teste/unul.test.mjs le compară prin `Destinatie --pachet-cifre`, `--timp-cifre`.

/** Comutatorul pachetului: ce categorii intră. */
export const CE_PACHET = { profesional: ['profesional'], personal: ['personal', 'administrativ'], toate: ['profesional', 'personal', 'administrativ'] };

/**
 * Cardul unui element: tipul (decizie / de făcut / de clasificat), ce e de făcut (cu rezervele), legăturile cu obiectivele
 * (pe profesional; rezerva = obiectivele departamentului, ca „slabă”, neverificat), legătura cardului și „nu se mai leagă”.
 */
export function obiectiveCard(e, date) {
  const OA = R.obiectiveActive(date.destinatie);
  const leaga = e.categorie === 'profesional' || OA.noi;
  let obiective = leaga ? e.obiective : null, rezerva = null;
  if (leaga && !obiective) {
    // rezerva: obiectivele departamentului (profesional), altfel ale board-ului (`obiective` din externe/<board>.json, ex. Health → N2)
    const dep = e.categorie === 'profesional' ? ((date.departamente?.departamente ?? []).find((d) => d.id === e.departament)?.obiective ?? []) : [];
    const ok = (l) => (l ?? []).filter((o) => OA.ids.includes(o));
    const [ob, sursa] = ok(dep).length ? [ok(dep), e.departament] : [ok(e.obiective_board), e.sursa];
    if (ob.length) { rezerva = sursa; obiective = Object.fromEntries([...ob].sort().map((o) => [o, 'slabă'])); }
  }
  return { obiective, rezerva };
}

export function card(e, date) {
  const prof = e.categorie === 'profesional' || R.obiectiveActive(date.destinatie).noi;
  const { obiective, rezerva } = obiectiveCard(e, date);
  return {
    id: e.id, tip: e.ce_cere ?? 'de clasificat', categorie: e.categorie, arie: e.arie,
    ce_e_de_facut: e.urmatorul_pas ?? e.intrebare ?? e.unde_suntem ?? e.descriere ?? null,
    recomandare: e.ce_cere === 'decizie' ? e.recomandare : null, optiuni: e.ce_cere === 'decizie' ? e.optiuni : [],
    obiective, rezerva, principal: R.obiectivPrincipal(obiective),
    legatura: prof ? (e.legatura ?? (rezerva ? 'slabă' : null)) : null,
    nu_se_mai_leaga: e.categorie === 'profesional' && e.legatura === 'deloc',   // „îl poți lăsa”: doar pe profesional
    nu_acum: e.nu_acum ?? 0,
    de_ce: e.de_ce,
  };
}

/** Pachetul: elementele din ACUM cu bifă (ale lui Alex și cele care îl așteaptă), pe comutator; întâi cele profesionale
 *  care nu se mai leagă (fără `pastrat`), apoi ordinea din ACUM. „Nu acum” (Alex, 2026-12-18): un pas cu `nu_acum_la` = azi
 *  iese din pachet; de mâine revine, dar în banda lui coboară după pașii fără „Nu acum”, cu atât mai jos cu cât are mai multe
 *  (`R.penalizareNuAcum`; termenul de azi sau depășit și pașii fixați nu coboară). Ordinea din ACUM rămâne cea de dinainte. */
export function pachet(date, { ce = 'profesional', departament = null, tot = false } = {}) {
  const cat = CE_PACHET[ce] ?? CE_PACHET.profesional;
  const z = date.z;
  const toate = acum(date, FARA_FILTRU, { tot }).benzi.flatMap((b, bi) => b.elemente.map((e) => ({ ...e, banda: b.id, _b: bi })))
    .filter((e) => (tot || e.casuta) && cat.includes(e.categorie) && e.nu_acum_la !== z && (!departament || e.departament === departament));
  const ord = (l) => l.map((e, i) => ({ e, i, p: R.penalizareNuAcum(e, z) }))
    .sort((a, b) => a.e._b - b.e._b || a.p - b.p || a.i - b.i).map((x) => x.e);
  let l;
  if (tot) {
    // Tot (Alex, 2026-12-20: „vreau să am acces la tot ceea ce am gândit vreodată”): întâi ce e la Alex, apoi după termen
    // (fără termen la final), apoi după bandă; la egalitate, ordinea din ACUM
    l = toate.map((e, i) => ({ e, i, a: alMeu(e) ? 0 : 1, t: e.termen ?? '9999', p: R.penalizareNuAcum(e, z) }))
      .sort((a, b) => a.a - b.a || cmpS(a.t, b.t) || a.e._b - b.e._b || a.p - b.p || a.i - b.i).map((x) => x.e);
  } else {
    // întâi doar pașii profesionali care nu se leagă: un pas personal fără legătură (o reînnoire, un control) rămâne de făcut
    const nu = toate.filter((e) => e.categorie === 'profesional' && e.legatura === 'deloc');
    l = [...ord(nu), ...ord(toate.filter((e) => !nu.includes(e)))];
  }
  return l.map(({ _b, ...e }) => ({ ...e, card: card(e, date) }));
}

/** Numele unui departament în filtrul din Focus mode (la fel în aplicație, Store.numeDepartamentUnul): departamente.json,
 *  apoi Categoria din ECHIPA.md, apoi id-ul scris frumos; „personal” = Personal, „fara” = Coordonare (pașii fără departament). */
export function numeDepartament(id, date) {
  if (id === 'personal') return 'Personal';
  if (id === 'fara') return 'Coordonare';
  const d = (date.departamente?.departamente ?? []).find((x) => x.id === id);
  if (d?.nume) return d.nume;
  const c = Object.values(date.echipa ?? {}).find((x) => x.echipa === id)?.categorie;
  if (c) return c;
  return id.split('-').map((w) => w.charAt(0).toUpperCase() + w.slice(1)).join(' ');
}

/** Filtrul pe departament din Focus mode: doar departamentele cu cel puțin un card în pachet (Azi sau Tot, pe categoria aleasă:
 *  pe Profesional, Personal nu apare), cu numărul lor; întâi departamentele, apoi business-urile, în ordinea din departamente.json, apoi alte id-uri, apoi Coordonare și Personal. */
export function departamenteUnul(date, { tot = false, ce = 'toate' } = {}) {
  const n = new Map();
  for (const e of pachet(date, { ce, tot })) n.set(e.departament, (n.get(e.departament) ?? 0) + 1);
  const deps = date.departamente?.departamente ?? [];
  const ordine = [...deps.filter((d) => d.tip !== 'business'), ...deps.filter((d) => d.tip === 'business')].map((d) => d.id);
  const rang = (id) => (id === 'fara' ? 1e6 : id === 'personal' ? 1e6 + 1 : ordine.includes(id) ? ordine.indexOf(id) : 1e5);
  return [...n.keys()].sort((a, b) => rang(a) - rang(b) || cmpS(a, b)).map((id) => ({ id, nume: numeDepartament(id, date), n: n.get(id) }));
}

/** Categoria cu care se arată un departament: dacă are carduri din afara categoriei alese, comutatorul trece pe „toate”. */
export function ceCuDepartament(date, ce, departament, { tot = false } = {}) {
  if (!departament) return ce;
  const cat = CE_PACHET[ce] ?? CE_PACHET.profesional;
  return pachet(date, { ce: 'toate', departament, tot }).some((e) => !cat.includes(e.categorie)) ? 'toate' : ce;
}

/** timp/AAAA-LL.json: sesiunile ceasului, din toate lunile, în ordinea din fișiere. */
export function citesteTimp(f) {
  const d = path.join(f, 'timp');
  if (!fs.existsSync(d)) return [];
  return fs.readdirSync(d).filter((x) => /^\d{4}-\d{2}\.json$/.test(x)).sort()
    .flatMap((n) => citesteOpt(path.join(d, n))?.sesiuni ?? []);
}

/** Minutele unei sesiuni închise: (stop − start), rotunjit la minut. */
export const minuteSesiune = (s) => Math.round((Date.parse(s.stop) - Date.parse(s.start)) / 60000);

/** Ponderea unei legături când minutele unei sesiuni se împart pe obiective: puternică 2, slabă 1, deloc 0. */
export const PONDERE = { 'puternică': 2, 'slabă': 1 };

/**
 * `dest timp` și vederea „Timp” din aplicație: sesiunile închise dintr-o perioadă (de_la … pana_la, după ziua începutului,
 * inclusiv), pe pas, pe zi, pe categorie și pe obiective. Pe obiective, minutele unei sesiuni pe un pas profesional se împart
 * după `PONDERE` între obiectivele cardului (cu rezerva din departament), rotunjit la minut la final; un pas care nu se mai
 * leagă merge la `nu_se_mai_leaga`, unul fără obiective (sau doar „deloc”, dar păstrat) la `fara_obiectiv`, o sesiune al cărei
 * pas nu mai e în date (lăsat) la `fara_pas` (și la profesional, ca subtitlul să adune la total). Sesiunea deschisă e separat și nu intră în totaluri.
 */
export function timp(date, { de_la = null, pana_la = null } = {}) {
  const ziS = (s) => s.start.slice(0, 10);
  const sesiuni = (date.timp ?? []).filter((s) => s.stop && (!de_la || ziS(s) >= de_la) && (!pana_la || ziS(s) <= pana_la));
  const el = new Map(elemente(date).map((e) => [e.id, e]));
  const pe_pas = {}, pe_zi = {}, ob = {}, pe_categorie = { profesional: 0, personal: 0, administrativ: 0 };
  let total = 0, fara_obiectiv = 0, nu_se_mai_leaga = 0, fara_pas = 0;
  const noi = R.obiectiveActive(date.destinatie).noi;   // cu obiective_noi se împart pe obiective toate categoriile
  for (const s of sesiuni) {
    const m = minuteSesiune(s);
    total += m;
    pe_pas[s.id] = (pe_pas[s.id] ?? 0) + m;
    pe_zi[ziS(s)] = (pe_zi[ziS(s)] ?? 0) + m;
    const e = el.get(s.id);
    if (!e) { fara_pas += m; pe_categorie.profesional += m; continue; }  // pasul lăsat: la profesional, ca în listă
    pe_categorie[e.categorie] = (pe_categorie[e.categorie] ?? 0) + m;
    if (e.categorie !== 'profesional' && !noi) continue;
    if (e.legatura === 'deloc') { nu_se_mai_leaga += m; continue; }
    const l = Object.entries(obiectiveCard(e, date).obiective ?? {}).filter(([, v]) => PONDERE[v]);
    const w = l.reduce((a, [, v]) => a + PONDERE[v], 0);
    if (!w) { fara_obiectiv += m; continue; }
    for (const [k, v] of l) ob[k] = (ob[k] ?? 0) + (m * PONDERE[v]) / w;
  }
  const pe_obiectiv = Object.fromEntries(Object.keys(ob).sort().map((k) => [k, Math.round(ob[k])]));
  const deschisa = (date.timp ?? []).find((s) => !s.stop) ?? null;
  return { de_la, pana_la, total, sesiuni: sesiuni.length, pe_pas, pe_zi, pe_categorie, pe_obiectiv, fara_obiectiv, nu_se_mai_leaga, fara_pas, deschisa };
}

/** Perioada vederii „Timp”: săptămâna (luni–duminică) sau luna lui `z`, cu `inapoi` perioade în urmă. */
export function perioadaTimp(z, fel = 'saptamana', inapoi = 0) {
  if (fel === 'luna') {
    const [a, l] = z.slice(0, 7).split('-').map(Number);
    const d = new Date(Date.UTC(a, l - 1 - inapoi, 1));
    const luna = d.toISOString().slice(0, 7);
    const ultima = new Date(Date.UTC(d.getUTCFullYear(), d.getUTCMonth() + 1, 0)).toISOString().slice(0, 10);
    return { de_la: `${luna}-01`, pana_la: ultima };
  }
  const de_la = R.adaugaZile(R.luni(z), -7 * inapoi);
  return { de_la, pana_la: R.adaugaZile(de_la, 6) };
}
