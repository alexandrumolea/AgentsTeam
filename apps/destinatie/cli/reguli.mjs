// Regulile aplicației Destinație (v3, D-111): schema unui lucru și tot ce se calculează la citire.
// Aceleași reguli le folosesc `dest lista`, `dest verifica` și, mai târziu, ecranele din Swift
// (testate pe aceleași fișiere din date-exemplu/taskuri/). Nimic din ce e aici nu scrie pe disc.
// Specificația: team/radu/documente/aplicatie-destinatie-v1-trello.md, secțiunile v3.2–v3.5.

export const TIPURI = ['task', 'idee', 'oportunitate', 'postare'];
export const STARI_DESCHISE = {
  task: ['de făcut', 'în lucru', 'așteaptă după Alex'],
  oportunitate: ['de făcut', 'în lucru', 'așteaptă după Alex'],
  postare: ['de făcut', 'în lucru', 'așteaptă după Alex'],
  idee: ['nouă', 'aleasă', 'în lucru'],
};
export const INCHIS = 'închis';
export const MOTIVE = ['gata', 'renunțat', 'înlocuit'];
export const ARII = ['R1', 'R2', 'R3', 'R4', 'P1', 'P2', 'P3', 'P4'];
export const CANALE = ['chat', 'wispr', 'aplicatie', 'sedinta', 'email', 'agent', 'istoric'];
export const ASTEAPTA = 'așteaptă după Alex';

/** Ordinea cheilor în fișier: aceeași mereu, ca diferențele din git să rămână mici. */
export const ORDINE = ['id', 'tip', 'titlu', 'owner', 'arie', 'departament', 'stare', 'stare_din', 'luna', 'saptamana', 'termen',
  'platforma', 'scor', 'propusa', 'revino', 'descriere', 'ce_cere', 'urmatorul_pas', 'recomandare', 'obiective', 'de_ce',
  'pastrat', 'decis', 'intrebare', 'depinde_de', 'raspuns_extern', 'sursa',
  'checklist', 'jurnal', 'legaturi', 'inchis', 'sensibil', 'public', 'import', 'creat', 'actualizat', 'versiune'];

// ---------- „Unul câte unul” (I-041): ce cere pasul și legătura cu obiectivele ----------
// Specificația: team/radu/documente/destinatie-unul-cate-unul-v1.md, secțiunea 4. Aceleași reguli în aplicație (Store.legatura).

/** Obiectivele vechi (docs/obiective.md, D-096). Se folosesc doar când destinatie.json nu are `obiective_noi`. */
export const OBIECTIVE = ['O1', 'O2', 'O3', 'O4', 'O5'];

/**
 * Obiectivele pe care se clasifică pașii (Alex, 2026-12-22: „reclasifică task-urile după noile obiective”):
 * `destinatie.json › obiective_noi.obiective`, în ordinea din listă (doar cele cu `id`). `noi: true` = se leagă orice categorie
 * (N2 e un obiectiv personal); fără `obiective_noi`, cele vechi O1–O5, doar pe profesional. La fel în aplicație (Store.obiectiveActive).
 */
export function obiectiveActive(destinatie) {
  const o = destinatie?.obiective_noi;
  if (o && typeof o === 'object' && !Array.isArray(o)) {
    return { noi: true, ids: (Array.isArray(o.obiective) ? o.obiective : []).filter((x) => x && typeof x.id === 'string' && x.id).map((x) => x.id) };
  }
  return { noi: false, ids: OBIECTIVE };
}
export const LEGATURI = ['puternică', 'slabă', 'deloc'];
export const MAX_TEXT_UNUL = 140;

/** `ce_cere` scris de Tudor → „decizie” / „de făcut”; altceva sau lipsă → null. */
export function ceCereCanonic(s) {
  const n = norm(s);
  if (n === 'decizie') return 'decizie';
  if (n === 'de facut' || n === 'de-facut') return 'de făcut';
  return null;
}

/** O legătură (puternică / slabă / deloc), citită și fără diacritice; altceva → null. */
export function legaturaCanonica(s) {
  const n = norm(s);
  return n === 'puternica' ? 'puternică' : n === 'slaba' ? 'slabă' : n === 'deloc' ? 'deloc' : null;
}

/** `obiective` de pe pas → { O1: 'puternică', … }, doar valorile cunoscute, în ordinea O1…O5. null dacă lipsește sau e gol. */
export function obiectiveCanonice(o) {
  if (!o || typeof o !== 'object' || Array.isArray(o)) return null;
  const out = {};
  for (const k of Object.keys(o).sort()) { const v = legaturaCanonica(o[k]); if (v) out[k] = v; }
  return Object.keys(out).length ? out : null;
}

/** Legătura cardului (secțiunea 4): cel puțin una puternică → puternică; altfel o slabă → slabă; toate „deloc” → deloc
 *  (cu `pastrat` → slabă); fără obiective → null (neclasificat). */
export function legatura(obiective, pastrat = null) {
  const v = Object.values(obiectiveCanonice(obiective) ?? {});
  if (!v.length) return null;
  if (v.includes('puternică')) return 'puternică';
  if (v.includes('slabă')) return 'slabă';
  return pastrat ? 'slabă' : 'deloc';
}

/** Obiectivul principal: cel mai puternic; la egalitate, primul după număr. */
export function obiectivPrincipal(obiective) {
  const o = obiectiveCanonice(obiective) ?? {};
  for (const l of ['puternică', 'slabă', 'deloc']) { const k = Object.keys(o).find((x) => o[x] === l); if (k) return k; }
  return null;
}

/** Avertismentele „Unul câte unul” pentru un pas (v2) sau un lucru (v3); `profesional` și `laAlex` le dă cel care cheamă. */
export function avertismenteUnul(l, { profesional = true, laAlex: la = false, obiective = { noi: false, ids: OBIECTIVE } } = {}) {
  const a = [];
  if (l.ce_cere != null && !ceCereCanonic(l.ce_cere)) a.push(`ce_cere „${l.ce_cere}” nu e „decizie” sau „de făcut”`);
  if (l.obiective != null) {
    if (typeof l.obiective !== 'object' || Array.isArray(l.obiective)) a.push('„obiective” trebuie să fie un obiect ({"O1": "puternică"})');
    else for (const [k, v] of Object.entries(l.obiective)) {
      if (!obiective.ids.includes(k)) a.push(`obiectivul „${k}” nu e în ${obiective.noi ? 'destinatie.json › obiective_noi' : 'docs/obiective.md'}`);
      if (!legaturaCanonica(v)) a.push(`legătura „${v}” la ${k} nu e puternică / slabă / deloc`);
    }
    if (!profesional && !obiective.noi) a.push('„obiective” pe un pas personal (se ignoră)');
  }
  for (const k of ['urmatorul_pas', 'de_ce', 'recomandare']) if (typeof l[k] === 'string' && l[k].length > MAX_TEXT_UNUL) a.push(`„${k}” are ${l[k].length} de caractere (cel mult ${MAX_TEXT_UNUL})`);
  if (la && (profesional || obiective.noi) && (!l.ce_cere || !l.obiective)) a.push('de clasificat la ședință (lipsește ' + [!l.ce_cere && 'ce_cere', !l.obiective && 'obiective'].filter(Boolean).join(' și ') + ')');
  return a;
}

// ---------- text și date ----------

/** Fără diacritice, litere mici: „Așteaptă după Alex” → „asteapta dupa alex”. */
export function norm(s) {
  return String(s ?? '').normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase().trim();
}

/** Citește o stare scrisă cu sau fără diacritice și o întoarce în forma canonică (sau null). */
export function stareCanonica(s, tip) {
  const n = norm(s);
  if (n === 'inchis') return INCHIS;
  const permise = STARI_DESCHISE[tip] ?? STARI_DESCHISE.task;
  for (const p of permise) if (norm(p) === n) return p;
  if (n === 'asteapta' || n === 'la alex') return permise.includes(ASTEAPTA) ? ASTEAPTA : null;
  return null;
}

export function motivCanonic(s) {
  const n = norm(s);
  return MOTIVE.find((m) => norm(m) === n) ?? null;
}

/** Formatul de azi (luni/*.json → pasi[]): stările unui pas. „renunțat” = Alex l-a lăsat (Drop din ACUM, `dest renunta`):
 *  pasul iese din ACUM, din Luna și din numărătoarea pașilor; la migrare devine `inchis.motiv: renunțat`. */
export const STARI_V2 = ['de făcut', 'în lucru', ASTEAPTA, 'gata', 'renunțat'];
export const esteRenuntat = (s) => norm(s).startsWith('renunt');
/** Nota de la Drop (v3 cere notă la „renunțat”). */
export const NOTA_DROP = 'Alex: drop din ACUM';

/**
 * „+1 săpt” din ACUM (`dest amana`): unde ajunge un pas amânat cu `zile` zile. Aceeași regulă în aplicație (Scrieri.amanare).
 * - cu termen: termenul + zile, socotit de la azi dacă termenul a trecut (un pas întârziat ajunge săptămâna viitoare,
 *   nu tot în urmă); săptămâna devine cea a termenului nou, dacă e în luna pasului;
 * - fără termen, cu săptămână: săptămâna următoare a lunii (de la săptămâna curentă, dacă a pasului a trecut; ultima
 *   săptămână a lunii poate avea 11 zile, deci se merge după ordinea săptămânilor, nu după dată); după ultima, termen =
 *   lunea săptămânii următoare. Peste 7 zile = atâtea săptămâni câte încap (cel puțin una);
 * - fără amândouă (sau o lună trecută): termen = azi + zile.
 * `saptamani` = săptămânile lunii pasului. Întoarce { termen (nou sau null = neschimbat), saptamana }.
 */
export function amanare({ termen = null, saptamana = null } = {}, saptamani = [], z, zile = 7) {
  const sapt = (d) => saptamani.find((s) => s.de_la <= d && d <= s.pana_la)?.id ?? null;
  const n = saptamani.length;
  const idx = !termen && saptamana ? saptamani.findIndex((s) => s.id === saptamana) : -1;
  const cur = saptamani.findIndex((s) => s.de_la <= z && z <= s.pana_la);
  if (idx >= 0 && !(cur < 0 && z > saptamani[n - 1].pana_la)) {
    const b = Math.max(idx, cur), k = Math.max(1, Math.round(zile / 7));
    if (b + k < n) return { termen: null, saptamana: saptamani[b + k].id };
    return { termen: adaugaZile(luni(saptamani[n - 1].pana_la), 7 * (b + k - (n - 1))), saptamana };
  }
  const t = adaugaZile(termen && termen > z ? termen : z, zile);
  return { termen: t, saptamana: sapt(t) ?? saptamana };
}

/** Rândul de jurnal al amânării: „amânat +7 zile de Alex: termen 15.12” / „…: în S3”. */
/** Rândul de jurnal al lui „Nu acum” din „Unul câte unul” (Alex, 2026-12-18: „înregistrează-l, dar reprioritizează-l”). */
export const textNuAcum = (n) => (n === 1 ? "„Nu acum” din Unul câte unul" : `„Nu acum” din Unul câte unul (a ${n}-a oară)`);

export const deOri = (n) => (n === 1 ? 'o dată' : `de ${n} ori`);

/** Ordinea în pachet (Unul câte unul): un pas cu „Nu acum” coboară în banda lui, cu atât mai jos cu cât are mai multe;
 *  termenul de azi sau depășit și un pas fixat nu coboară. Aceeași regulă în aplicație (Store.penalizareNuAcum). */
export const penalizareNuAcum = (e, z) => ((e.termen && e.termen <= z) || (e.fixat && e.fixat >= z) ? 0 : Number(e.nu_acum) || 0);

export function textAmanare(zile, cine, rez) {
  const cn = cine === 'alex' ? 'Alex' : `${cine[0].toUpperCase()}${cine.slice(1)}`;
  return `amânat +${zile} zile de ${cn}: ${rez.termen ? `termen ${scurt(rez.termen)}` : `în ${rez.saptamana}`}`;
}

const pad = (n) => String(n).padStart(2, '0');
export function zi(d) { return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`; }
export function dinZi(s) { const [y, m, d] = s.split('-').map(Number); return new Date(y, m - 1, d); }
export function adaugaZile(s, n) { const d = dinZi(s); d.setDate(d.getDate() + n); return zi(d); }
export function zileIntre(a, b) { return Math.round((dinZi(b) - dinZi(a)) / 86400000); }
/** „Azi” = data locală a Mac-ului; DESTINATIE_AZI=AAAA-LL-ZZ o fixează (teste, capturi), ca în aplicație. */
export function azi(env = process.env) { return env.DESTINATIE_AZI || zi(new Date()); }
export function luniDin(s) { return s.slice(0, 7); }
/** Lunea săptămânii unei zile. */
export function luni(s) { const d = dinZi(s); const w = (d.getDay() + 6) % 7; d.setDate(d.getDate() - w); return zi(d); }
export function scurt(s) { return s ? `${s.slice(8, 10)}.${s.slice(5, 7)}` : ''; }
export const RE_ZI = /^\d{4}-\d{2}-\d{2}$/;
export const RE_LUNA = /^\d{4}-\d{2}$/;

/** Momentul de acum, cu fusul orar local: 2026-12-04T09:41:00+02:00. */
export function acum(d = new Date()) {
  const o = -d.getTimezoneOffset(), s = o >= 0 ? '+' : '-', a = Math.abs(o);
  return `${zi(d)}T${pad(d.getHours())}:${pad(d.getMinutes())}:${pad(d.getSeconds())}${s}${pad(Math.floor(a / 60))}:${pad(a % 60)}`;
}

// ---------- săptămânile unei luni ----------

const LUNI_SCURT = ['ian', 'feb', 'mar', 'apr', 'mai', 'iun', 'iul', 'aug', 'sep', 'oct', 'nov', 'dec'];

/** Săptămânile unei luni, luni–duminică. Dacă luna începe vineri, sâmbătă sau duminică, zilele acelea
 *  intră în S1 (ca ianuarie 2027). Ultima săptămână se oprește la sfârșitul lunii (ca decembrie 2026).
 *  Titlul = zilele lucrătoare din lună: „4–8 ian”. */
export function saptamaniLuna(luna) {
  const [y, m] = luna.split('-').map(Number);
  const prima = `${luna}-01`, ultima = zi(new Date(y, m, 0));
  const zs = (dinZi(prima).getDay() + 6) % 7; // 0 = luni
  let start = zs >= 4 ? prima : luni(prima);
  const out = [];
  while (start <= ultima) {
    let sf = adaugaZile(luni(start), 6);
    if (start === prima && zs >= 4) sf = adaugaZile(sf, 7);
    if (sf > ultima) sf = ultima;
    // Titlul: zilele lucrătoare ale săptămânii propriu-zise (fără zilele lipite de S1), doar din lună.
    const lucr = [], dela = start === prima && zs >= 4 ? luni(sf) : prima;
    for (let d = start; d <= sf; d = adaugaZile(d, 1)) {
      const w = (dinZi(d).getDay() + 6) % 7;
      if (w < 5 && d >= dela) lucr.push(d);
    }
    const t = lucr.length ? `${Number(lucr[0].slice(8))}–${Number(lucr.at(-1).slice(8))} ${LUNI_SCURT[m - 1]}` : '';
    out.push({ id: `S${out.length + 1}`, de_la: start, pana_la: sf, titlu: t.replace(/^(\d+)–\1 /, '$1 '), tema: null });
    start = adaugaZile(sf, 1);
  }
  return out;
}

/** Săptămâna în care cade o zi, din lista lunii. */
export function saptamanaPentru(saptamani, ziua) {
  return (saptamani ?? []).find((s) => s.de_la <= ziua && ziua <= s.pana_la)?.id ?? null;
}

// ---------- echipa (din ECHIPA.md) ----------

export function slug(nume) { return norm(nume).replace(/[*]/g, '').replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, ''); }

/** Tabelul „## Roluri” din ECHIPA.md → { ana: {nume, categorie, echipa, separat}, … }. Aceleași coloane ca ecranul Echipa. */
export function parseEchipa(md) {
  const out = {};
  const parti = String(md ?? '').split(/^## /m);
  const sec = parti.find((p) => p.startsWith('Roluri'));
  if (!sec) return out;
  const randuri = sec.split('\n').filter((l) => l.startsWith('|'));
  if (randuri.length < 3) return out;
  const cap = randuri[0].split('|').slice(1, -1).map((c) => norm(c));
  const iA = cap.indexOf('agent'), iC = cap.indexOf('categorie');
  const iS = cap.findIndex((c) => c.startsWith('scop'));
  for (const r of randuri.slice(2)) {
    const c = r.split('|').slice(1, -1).map((x) => x.trim());
    const nume = c[iA]?.replace(/\*/g, '').trim();
    if (!nume) continue;
    const categorie = c[iC] ?? '';
    out[slug(nume)] = { nume, categorie, echipa: slug(categorie), separat: norm(c[iS] ?? '').includes('sesiune separata') };
  }
  return out;
}

/** Echipa unui lucru: se deduce din owner (v3.4). „tu” = Alex; „de-clasificat” = fără owner sau necunoscut. */
export function echipaDe(owner, echipa) {
  if (!owner) return 'de-clasificat';
  if (owner === 'alex') return 'tu';
  return echipa?.[owner]?.echipa ?? 'de-clasificat';
}

// ---------- departamentele (departamente.json + ECHIPA.md) ----------

/** Id-urile departamentelor din departamente.json (în ordinea din fișier). */
export const iduriDepartamente = (dep) => (dep?.departamente ?? []).map((d) => d.id);

/**
 * Departamentul unui lucru (sau al unui pas v2). Aceeași regulă ca în aplicație (Store.departament):
 * 1. `departament` scris explicit; 2. `pasi_alex` din departamente.json (pașii lui Alex, Tudor și Elena);
 * 3. pașii personali (P1–P4) și cei fără arie nu intră în niciun departament;
 * 4. departamentul owner-ului din ECHIPA.md (slug(Categorie)), dacă e unul din departamente.json.
 */
export function departamentDe(l, { echipa = {}, departamente = null } = {}) {
  if (l.departament) return l.departament;
  for (const [k, v] of Object.entries(departamente?.pasi_alex ?? {})) if (Array.isArray(v) && v.includes(l.id)) return k;
  if (!l.arie || l.arie.startsWith('P')) return null;
  const d = echipa[slug(l.owner ?? '')]?.echipa;
  return d && iduriDepartamente(departamente).includes(d) ? d : null;
}

const ordineArie = (a) => (ARII.includes(a) ? ARII.indexOf(a) : 99);
const cmpId = (a, b) => (a.id < b.id ? -1 : a.id > b.id ? 1 : 0);

/** Ordinea action planului (aceeași în aplicație, Store.ordine): termenul (fără termen la final); la egalitate, întâi
 *  pașii din Destinație, după arie (R1…P4, fără arie la final), apoi cardurile de pe board, în ordinea de pe board; apoi id-ul. */
export function ordineActionPlan(a, b) {
  return (a.termen ?? '9999').localeCompare(b.termen ?? '9999') || (a.extern ? 1 : 0) - (b.extern ? 1 : 0)
    || ordineArie(a.arie) - ordineArie(b.arie) || (a.extern?.ordine ?? 0) - (b.extern?.ordine ?? 0) || cmpId(a, b);
}

const toate = (ctx) => [...ctx.lucruri, ...(ctx.externe ?? [])];
const inActionPlan = (l) => deschis(l) && !!l.luna && ['task', 'postare'].includes(l.tip ?? 'task') && (!l.extern || l.extern.stare === 'action plan');
const alDepartamentului = (l, ctx, dep) => (l.extern ? l.departament === dep : departamentDe(l, ctx) === dep);

/** Action planul unui departament: lucrurile deschise cu lună (task-uri și postări) și cardurile din action plan de pe
 *  board-ul lui (externe/). Aceeași ordine ca în aplicație (Store.actionPlan). */
export function actionPlan(ctx, dep) {
  return toate(ctx).filter((l) => inActionPlan(l) && alDepartamentului(l, ctx, dep)).sort(ordineActionPlan);
}

function grupeInchise(lista, luna) {
  const out = { gata: [], renuntat: [], inlocuit: [] };
  lista.filter((l) => !deschis(l) && ['task', 'postare'].includes(l.tip ?? 'task') && l.inchis?.data?.startsWith(luna))
    .sort((a, b) => a.inchis.data.localeCompare(b.inchis.data) || cmpId(a, b))
    .forEach((l) => (out[norm(l.inchis.motiv ?? 'gata')] ??= []).push(l));
  return out;
}

/** Ce s-a închis într-o lună pe un departament (aceeași regulă ca în aplicație, Store.inchise): lucrurile închise
 *  (task-uri și postări) și cardurile din Done de pe board, cu data închiderii în lună, pe motiv, în ordine cronologică.
 *  Fișierele v2 (pasi[]) nu intră aici. */
export function inchiseDepartament(ctx, dep, luna) {
  return grupeInchise(toate(ctx).filter((l) => alDepartamentului(l, ctx, dep)), luna);
}

/** Ariile modulului Personal: P1–P4 și Administrativ (pașii fără arie). */
export const ARII_PERSONAL = ['P1', 'P2', 'P3', 'P4', 'ADMIN'];

/** Aria personală a unui lucru: P1–P4, „ADMIN” pentru cele fără arie, null dacă ține de un departament sau e profesional.
 *  Aceeași regulă ca în aplicație (Store.ariePersonal). */
export function ariePersonal(l, ctx) {
  if (l.extern) return l.modul === 'personal' ? (l.arie ?? 'ADMIN') : null;
  if (departamentDe(l, ctx)) return null;
  if (!l.arie) return 'ADMIN';
  return /^P[1-4]$/.test(l.arie) ? l.arie : null;
}

/** Action planul unei arii din modulul Personal și ce s-a închis în ea într-o lună. */
export function actionPlanPersonal(ctx, arie) {
  return toate(ctx).filter((l) => inActionPlan(l) && ariePersonal(l, ctx) === arie).sort(ordineActionPlan);
}
export function inchisePersonal(ctx, arie, luna) {
  return grupeInchise(toate(ctx).filter((l) => ariePersonal(l, ctx) === arie), luna);
}

/** Un lucru sensibil (D-111): marcat, de pe board-ul Health sau din P1. În afara ecranului Personal nu-și arată
 *  textul, iar exportul nu-l ia niciodată. */
export const esteSensibil = (l) => !!l.sensibil || l.arie === 'P1';

// ---------- board-urile citite (externe/*.json: WISE, Health) ----------

/** Stările unui card de pe board, după lista lui (importa-board.mjs). Doar „action plan” intră în action plan. */
export const STARI_EXTERNE = ['action plan', 'mai târziu', 'în așteptare', 'închis', 'decizie'];

/** Luna unui card deschis din action plan: luna termenului, dar nu înainte de luna curentă. */
function lunaExtern(termen, z) { const c = luniDin(z); return termen && luniDin(termen) > c ? luniDin(termen) : c; }

/** Un card cu `gata_local` (Gata apăsat în aplicație, încă nemutat pe Done în Trello) se citește ca închis în ziua aceea.
 *  Aceeași regulă în aplicație (Store.incarca). Ședința mută cardul pe Trello; importul următor îl aduce din Done. */
export function cardCitit(c) {
  return c.gata_local && c.stare !== INCHIS
    ? { ...c, stare: INCHIS, inchis_la: c.gata_local, inchis_aprox: false } : c;
}

/** Instantaneele externe/*.json → lucruri doar citite. Id-ul: `<board>-<id card>` (ex. wise-6a72…). Un card fără zi, doar cu
 *  luna (`luna: "2027-02"`, de pe planul de social media), stă în luna lui. */
export function lucruriExterne(externe = [], z = azi()) {
  const out = [];
  for (const f of externe) {
    const b = slug(f.board ?? 'board');
    for (const c0 of f.carduri ?? []) {
      const c = cardCitit(c0);
      const inchis = c.stare === 'închis';
      out.push({
        id: `${b}-${c.id}`, tip: 'task', titlu: c.titlu, owner: c.owner ?? null, arie: c.arie ?? f.arie ?? null,
        departament: f.departament ?? null, modul: f.modul ?? null,
        stare: inchis ? INCHIS : (c.lucru ?? 'de făcut'), termen: c.termen ?? null,
        luna: c.stare === 'action plan' ? lunaExtern(c.termen ?? (c.luna ? `${c.luna}-01` : null), z) : null,
        inchis: inchis ? { data: c.inchis_la ?? (c.ultima_activitate ?? z).slice(0, 10), motiv: 'gata' } : null,
        extern: { board: f.board, lista: c.lista, stare: c.stare, ordine: c.ordine ?? 0, aproximativ: !!c.inchis_aprox, importat: f.importat ?? null },
        sensibil: !!f.sensibil || !!c.sensibil, public: false,
        ...(c.descriere ? { descriere: c.descriere } : {}),
        ...(Array.isArray(f.obiective) && f.obiective.length ? { obiective_board: f.obiective } : {}),
      });
    }
  }
  return out;
}

/** Cardurile unui departament (sau ale modulului „personal”) cu o stare de board, în ordinea de pe board. */
export function externeLista(ctx, dep, stare) {
  return (ctx.externe ?? []).filter((l) => l.extern.stare === stare && (dep === 'personal' ? l.modul === 'personal' : l.departament === dep))
    .sort((a, b) => a.extern.ordine - b.extern.ordine || cmpId(a, b));
}

/** Erorile din instantaneele externe/*.json (dest verifica). */
export function valideazaExterne(externe, { departamente = null } = {}) {
  const e = [];
  for (const f of externe) {
    const unde = `externe/${f.__fisier ?? f.board}`;
    if (!f.board || !Array.isArray(f.carduri)) { e.push(`${unde}: lipsește „board” sau „carduri”`); continue; }
    if (f.departament && !iduriDepartamente(departamente).includes(f.departament)) e.push(`${unde}: departament necunoscut „${f.departament}”`);
    if (f.modul && f.modul !== 'personal') e.push(`${unde}: modul necunoscut „${f.modul}”`);
    if (f.public) e.push(`${unde}: un board citit nu e public`);
    for (const c of f.carduri) if (!STARI_EXTERNE.includes(c.stare)) e.push(`${unde}: cardul ${c.id} are starea necunoscută „${c.stare}”`);
    const { __fisier, ...rest } = f;
    if (RE_INTERZIS.test(JSON.stringify(rest))) e.push(`${unde}: conține un link Trello sau Wispr`);
  }
  return e;
}

/** Erorile și avertismentele din departamente.json. `iduriPasi` = toți pașii cunoscuți (taskuri/ și luni/*.json).
 *  Un departament e o Categorie din ECHIPA.md, un business (`tip: "business"`, ca The Wise) sau unul fără agenți, cu `oameni` scriși liber. */
export function valideazaDepartamente(dep, { echipa = {}, iduriPasi = new Set() } = {}) {
  const e = [], a = [];
  if (!Array.isArray(dep?.departamente)) { e.push('lipsește lista „departamente”'); return { erori: e, avertismente: a }; }
  const categorii = new Map(Object.values(echipa).map((x) => [x.echipa, x.categorie]));
  const cunoscut = (s) => !Object.keys(echipa).length || !!echipa[s];
  const vazute = new Set();
  for (const d of dep.departamente) {
    const unde = `departamentul ${d.id ?? '?'}`;
    if (!d.id) { e.push('un departament fără „id”'); continue; }
    if (vazute.has(d.id)) e.push(`${unde} apare de două ori`); vazute.add(d.id);
    if (categorii.size && !categorii.has(d.id) && !d.oameni && d.tip !== 'business') e.push(`${unde} nu e o Categorie din ECHIPA.md (${[...categorii.keys()].join(', ')}) și nu are „oameni”`);
    if (d.oameni && categorii.has(d.id)) a.push(`${unde}: are agenți în ECHIPA.md; „oameni” nu se folosește`);
    if (d.tip != null && !['business', 'departament'].includes(d.tip)) a.push(`${unde}: „tip” necunoscut (${JSON.stringify(d.tip)}); se citește ca departament. Singura valoare care contează e „business”`);
    if (d.tip === 'business' && !d.oameni) a.push(`${unde}: business fără „oameni”`);
    for (const [i, p] of (Array.isArray(d.principii) ? d.principii : []).entries()) {
      if (p?.fara_numar != null && typeof p.fara_numar !== 'boolean') a.push(`${unde}, principiul ${i + 1} din fișier: „fara_numar” trebuie să fie true sau false; se citește ca principiu cu număr`);
      if (p?.categorie != null && typeof p.categorie !== 'string') a.push(`${unde}, principiul ${i + 1} din fișier: „categorie” trebuie să fie text; se citește fără categorie`);
    }
    for (const s of d.ajuta ?? []) if (!cunoscut(s)) e.push(`${unde}: „ajuta” are un agent necunoscut „${s}”`);
    for (const k of ['membri', 'sef']) if (k in d) a.push(`${unde}: „${k}” nu se mai scrie aici, vine din ECHIPA.md`);
    for (const x of d.arii ?? []) if (!ARII.includes(x)) e.push(`${unde}: arie necunoscută „${x}”`);
    const luni = new Set();
    for (const p of d.plan ?? []) {
      if (!RE_LUNA.test(p.luna ?? '')) e.push(`${unde}: plan cu luna „${p.luna}” (trebuie AAAA-LL)`);
      else if (luni.has(p.luna)) e.push(`${unde}: luna ${p.luna} apare de două ori în plan`);
      luni.add(p.luna);
      for (const x of p.arii ?? []) if (!ARII.includes(x)) e.push(`${unde}, ${p.luna}: arie necunoscută „${x}”`);
    }
  }
  if (dep.personal) {
    const ids = (dep.personal.arii ?? []).map((x) => x.id);
    for (const id of ids) if (!ARII_PERSONAL.includes(id)) e.push(`personal: arie necunoscută „${id}” (${ARII_PERSONAL.join(', ')})`);
    if (new Set(ids).size !== ids.length) e.push('personal: o arie apare de două ori');
    for (const s of dep.personal.ajuta ?? []) if (!cunoscut(s)) e.push(`personal: „ajuta” are un agent necunoscut „${s}”`);
    if (vazute.has('personal')) e.push('„personal” e un modul, nu un departament: nu-l pune și în „departamente”');
  }
  if (RE_INTERZIS.test(JSON.stringify(dep))) e.push('conține un link Trello sau Wispr');
  const unde = new Map();
  for (const [k, v] of Object.entries(dep.pasi_alex ?? {})) {
    if (!Array.isArray(v)) continue; // „nota”
    if (!vazute.has(k)) e.push(`pasi_alex: departament necunoscut „${k}”`);
    for (const id of v) {
      if (!iduriPasi.has(id)) e.push(`pasi_alex.${k}: pasul ${id} nu există`);
      if (unde.has(id) && unde.get(id) !== k) e.push(`pasi_alex: ${id} e și la ${unde.get(id)}, și la ${k}`);
      unde.set(id, k);
    }
  }
  return { erori: e, avertismente: a };
}

// ---------- calcule (v3.5) ----------

export const deschis = (l) => l.stare !== INCHIS;
export const intarziat = (l, z) => deschis(l) && !!l.termen && l.termen < z;
export const laAlex = (l) => l.owner === 'alex' || l.stare === ASTEAPTA;

/**
 * Contextul calculelor: azi, toate lucrurile după id, săptămânile fiecărei luni și echipa.
 * `luni` = { 'AAAA-LL': fișierul lunii }. `externe` = instantaneele din externe/*.json: stau separat de `lucruri`
 * și intră doar în action plan, în „închise” și în Personal (nu în „ale tale” sau „te așteaptă”).
 */
export function context({ lucruri = [], luni: fisLuni = {}, echipa = {}, departamente = null, externe = [], azi: z = azi() } = {}) {
  const dupaId = new Map(lucruri.map((l) => [l.id, l]));
  return { azi: z, lucruri, externe: lucruriExterne(externe, z), dupaId, luni: fisLuni, echipa, departamente, _blocat: new Map() };
}

function saptamanaInceputa(l, ctx) {
  if (!l.luna || !l.saptamana) return false;
  const s = ctx.luni[l.luna]?.saptamani?.find((x) => x.id === l.saptamana);
  return !!s && s.de_la <= ctx.azi;
}

/** Motivele de blocare, în ordinea (c), (b), (a). Listă goală = neblocat. */
export function motiveBlocare(l, ctx, vizitate = new Set()) {
  if (!deschis(l)) return [];
  if (ctx._blocat.has(l.id) && !vizitate.size) return ctx._blocat.get(l.id);
  if (vizitate.has(l.id)) return [];
  vizitate.add(l.id);
  const m = [];
  for (const id of l.depinde_de ?? []) {
    const d = ctx.dupaId.get(id);
    if (!d) continue; // o decizie (D-…) sau un lucru care nu există: nu blochează
    let blocheaza = false;
    if (!deschis(d)) blocheaza = d.inchis?.motiv === 'renunțat' || d.inchis?.motiv === 'înlocuit';
    else blocheaza = d.stare === ASTEAPTA || motiveBlocare(d, ctx, vizitate).length > 0
      || (!!d.termen && !!l.termen && d.termen > l.termen) || saptamanaInceputa(l, ctx);
    if (blocheaza) m.push({ tip: 'c', text: `stă după ${d.titlu}` + (deschis(d) && laAlex(d) ? ', pasul e al tău' : ''), dupa: d.id });
  }
  const ext = l.raspuns_extern;
  if (ext?.din && zileIntre(ext.din, ctx.azi) >= 5) {
    const n = zileIntre(ext.din, ctx.azi);
    m.push({ tip: 'b', text: `niciun răspuns din ${scurt(ext.din)} (${n} zile)` });
  }
  if (intarziat(l, ctx.azi)) m.push({ tip: 'a', text: `termen trecut din ${scurt(l.termen)}` + (laAlex(l) ? ', pasul e al tău' : '') });
  vizitate.delete(l.id);
  if (!vizitate.size) ctx._blocat.set(l.id, m);
  return m;
}

export const blocat = (l, ctx) => motiveBlocare(l, ctx).length > 0;
export const deCeBlocat = (l, ctx) => motiveBlocare(l, ctx)[0]?.text ?? null;

const dupaTermen = (a, b) => (a.termen ?? '9999') .localeCompare(b.termen ?? '9999') || (a.stare_din ?? '').localeCompare(b.stare_din ?? '');

/** „Te așteaptă”: deschis, așteaptă după Alex, orice tip în afară de idee, din orice lună sau din Backlog. */
export function teAsteapta(ctx) {
  return ctx.lucruri.filter((l) => deschis(l) && l.stare === ASTEAPTA && l.tip !== 'idee').sort(dupaTermen);
}
export function aleTale(ctx, luna = luniDin(ctx.azi)) {
  return ctx.lucruri.filter((l) => l.owner === 'alex' && deschis(l) && l.luna === luna);
}
export function inMiscare(ctx, luna = luniDin(ctx.azi)) {
  return ctx.lucruri.filter((l) => deschis(l) && l.stare === 'în lucru' && l.luna === luna && !blocat(l, ctx));
}
export function blocate(ctx) { return ctx.lucruri.filter((l) => blocat(l, ctx)); }
export function gataInLuna(ctx, luna = luniDin(ctx.azi)) {
  return ctx.lucruri.filter((l) => !deschis(l) && l.inchis?.motiv === 'gata' && l.inchis?.data?.startsWith(luna));
}
export function inAfaraDrumului(ctx, luna = luniDin(ctx.azi)) {
  const ale = ctx.lucruri.filter((l) => l.luna === luna);
  return { fara_arie: ale.filter((l) => !l.arie).length, total: ale.length };
}

/** Progresul unei arii: task-uri și postări cu lună și arie; gata din planificate.
 *  Cele închise cu renunțat sau înlocuit ies din numărătoare. */
export function progresArie(ctx, arie) {
  const ale = ctx.lucruri.filter((l) => l.luna && l.arie === arie && (l.tip === 'task' || l.tip === 'postare')
    && !(l.stare === INCHIS && l.inchis?.motiv !== 'gata'));
  return { gata: ale.filter((l) => l.stare === INCHIS).length, total: ale.length };
}

/** Eticheta afișată (se deduce, nu se scrie): ideile închise sunt „gata” sau „lăsată”; postările gata, „postare publicată”. */
export function eticheta(l) {
  if (deschis(l)) return l.stare;
  const m = l.inchis?.motiv;
  if (l.tip === 'idee') return m === 'gata' ? 'gata' : 'lăsată';
  if (l.tip === 'postare' && m === 'gata') return 'postare publicată';
  return m ?? INCHIS;
}

/** Ideile (C1): cifrele pe cele 5 stări afișate, propunerile lui Tudor, cele noi și cele vechi. */
export function ideile(ctx) {
  const idei = ctx.lucruri.filter((l) => l.tip === 'idee');
  const cifre = { 'nouă': 0, 'aleasă': 0, 'în lucru': 0, gata: 0, 'lăsată': 0 };
  for (const i of idei) cifre[eticheta(i)] = (cifre[eticheta(i)] ?? 0) + 1;
  const lunea = luni(ctx.azi), acum7 = adaugaZile(ctx.azi, -7), acum14 = adaugaZile(ctx.azi, -14);
  return {
    cifre,
    propuse: idei.filter((i) => i.stare === 'nouă' && i.propusa === lunea).slice(0, 2),
    noi_saptamana: idei.filter((i) => i.sursa?.data && i.sursa.data > acum7 && i.sursa.data <= ctx.azi),
    vechi: idei.filter((i) => i.stare === 'nouă' && (i.stare_din ?? i.creat) < acum14),
    noi_azi: idei.filter((i) => i.creat === ctx.azi).length,
    de_ales: idei.filter((i) => i.stare === 'nouă').length,
  };
}
export const treaptaIdee = (i) => ({ 'nouă': 1, 'aleasă': 2, 'în lucru': 3, gata: 4 })[eticheta(i)] ?? 0;

/** „Nimic pierdut”: ce a spus Alex ieri sau azi (lunea: de vineri) și unde a ajuns. */
export function nimicPierdut(ctx) {
  const w = (dinZi(ctx.azi).getDay() + 6) % 7;
  const de_la = adaugaZile(ctx.azi, w === 0 ? -3 : -1);
  return ctx.lucruri
    .filter((l) => ['chat', 'wispr', 'aplicatie'].includes(l.sursa?.canal) && l.sursa?.data >= de_la && l.sursa?.data <= ctx.azi)
    .map((l) => ({ lucru: l, are_loc: !!l.owner && !!l.stare, decizie: (l.legaturi ?? []).find((x) => /^D-\d+/.test(x)) ?? null }));
}

/** Închise (C4): între două date, grupate pe motiv, cele mai noi primele. */
export function inchise(ctx, { de_la = '0000-00-00', pana_la = '9999-99-99' } = {}) {
  const l = ctx.lucruri.filter((x) => !deschis(x) && x.inchis?.data >= de_la && x.inchis?.data <= pana_la)
    .sort((a, b) => b.inchis.data.localeCompare(a.inchis.data));
  const pe = {}; for (const m of MOTIVE) pe[m] = l.filter((x) => x.inchis.motiv === m);
  return { toate: l, pe_motiv: pe };
}

/** Intersecțiile dintre echipe pe o lună (A2): ce îi trebuie fiecărei echipe și ce dă. */
export function intersectii(ctx, luna = luniDin(ctx.azi)) {
  const out = {};
  const rand = (e) => (out[e] ??= { primeste: [], da: [] });
  for (const a of ctx.lucruri.filter((l) => l.luna === luna && !l.sensibil)) {
    const x = echipaDe(a.owner, ctx.echipa);
    for (const id of a.depinde_de ?? []) {
      const b = ctx.dupaId.get(id); if (!b) continue;
      const y = echipaDe(b.owner, ctx.echipa); if (y === x) continue;
      const blocheaza = motiveBlocare(a, ctx).some((m) => m.dupa === b.id);
      rand(x).primeste.push({ de_la: y === 'tu' ? 'tine' : y, lucru: b.id, titlu: b.titlu, gata: b.inchis?.motiv === 'gata', blocheaza });
      if (y !== 'tu') rand(y).da.push({ catre: x, lucru: b.id, titlu: b.titlu, termen: b.termen ?? null });
    }
    if (deschis(a) && a.stare === ASTEAPTA) rand(x).primeste.push({ de_la: 'tine', lucru: a.id, titlu: a.intrebare?.text ?? a.titlu, gata: false, blocheaza: false });
  }
  return out;
}

/** Câmpurile calculate pe un lucru (le arată `dest lista --json`). */
export function calcul(l, ctx) {
  const mb = motiveBlocare(l, ctx);
  return { deschis: deschis(l), intarziat: intarziat(l, ctx.azi), blocat: mb.length > 0, de_ce: mb[0]?.text ?? null,
    echipa: echipaDe(l.owner, ctx.echipa), eticheta: eticheta(l),
    scor: l.tip === 'oportunitate' && l.scor ? scorOportunitate(l.scor) : null };
}

/** D-100: scorul = P × D × (6 − E). Se calculează, nu se scrie. */
export function scorOportunitate(s) { return s && s.p && s.d && s.e ? s.p * s.d * (6 - s.e) : null; }

// ---------- validarea (dest verifica și fiecare scriere) ----------

export const RE_INTERZIS = /trello\.com|https?:\/\/[^\s"')]*wispr|wisprflow\.ai/i;
const RE_ID = { idee: /^I-\d{3,}$/, alt: /^(T-\d{3,}|[a-z]\d{2,})$/ };

/** Erorile (blochează scrierea) și avertismentele (le arată `dest verifica`) pentru un lucru. */
export function valideaza(l, { echipa = null, luni: fisLuni = null, numeFisier = null, departamente = null } = {}) {
  const e = [], a = [];
  const req = ['id', 'tip', 'titlu', 'stare', 'creat', 'actualizat', 'versiune'];
  for (const k of req) if (l[k] === undefined || l[k] === null || l[k] === '') e.push(`lipsește „${k}”`);
  if (l.tip && !TIPURI.includes(l.tip)) e.push(`tip necunoscut „${l.tip}”`);
  if (l.id && l.tip && !(l.tip === 'idee' ? RE_ID.idee : RE_ID.alt).test(l.id)) e.push(`ID-ul „${l.id}” nu se potrivește cu tipul „${l.tip}”`);
  if (numeFisier && l.id && numeFisier !== `${l.id}.json`) e.push(`fișierul se cheamă ${numeFisier}, dar id-ul e ${l.id}`);
  if (l.stare && l.tip && l.stare !== INCHIS && !(STARI_DESCHISE[l.tip] ?? []).includes(l.stare)) e.push(`starea „${l.stare}” nu e permisă pentru ${l.tip}`);
  if ((l.stare === INCHIS) !== !!l.inchis) e.push('„stare: închis” merge doar împreună cu „inchis” completat (și invers)');
  if (l.inchis) {
    if (!MOTIVE.includes(l.inchis.motiv)) e.push(`motiv de închidere necunoscut „${l.inchis.motiv}”`);
    if (!RE_ZI.test(l.inchis.data ?? '')) e.push('inchis.data lipsește sau nu e AAAA-LL-ZZ');
    if (l.inchis.motiv === 'înlocuit' && !l.inchis.inlocuit_de) e.push('la „înlocuit”, „inlocuit_de” e obligatoriu');
    if (l.inchis.motiv === 'renunțat' && !l.inchis.nota) e.push('la „renunțat”, nota (motivul) e obligatorie');
  }
  if (l.arie != null && !ARII.includes(l.arie)) e.push(`arie necunoscută „${l.arie}”`);
  for (const k of ['termen', 'stare_din', 'creat', 'propusa', 'revino']) if (l[k] && !RE_ZI.test(l[k])) e.push(`„${k}” nu e AAAA-LL-ZZ`);
  if (l.luna && !RE_LUNA.test(l.luna)) e.push('„luna” nu e AAAA-LL');
  if (l.stare === 'în lucru' && !l.luna && l.tip !== 'idee') e.push('nimic nu e „în lucru” fără lună (în afară de idei)');
  if (l.saptamana && !l.luna) e.push('are săptămână, dar nu are lună');
  if (l.luna && l.saptamana && fisLuni && fisLuni[l.luna] && !fisLuni[l.luna].saptamani?.some((s) => s.id === l.saptamana)) a.push(`săptămâna ${l.saptamana} nu există în luna ${l.luna}`);
  if (l.luna && fisLuni && !fisLuni[l.luna]) a.push(`luna ${l.luna} nu are fișier în luni/`);
  if (l.intrebare && (l.intrebare.optiuni ?? []).length > 3) e.push('întrebarea are mai mult de 3 opțiuni');
  if (l.sursa?.canal && !CANALE.includes(l.sursa.canal)) e.push(`canal necunoscut „${l.sursa.canal}”`);
  if (l.scor) for (const k of ['p', 'd', 'e']) if (l.scor[k] != null && !(l.scor[k] >= 1 && l.scor[k] <= 5)) e.push(`scor.${k} trebuie să fie între 1 și 5`);
  if (l.jurnal && !Array.isArray(l.jurnal)) e.push('„jurnal” trebuie să fie listă');
  const { import: _i, ...rest } = l;
  if (RE_INTERZIS.test(JSON.stringify(rest))) e.push('conține un link Trello sau Wispr (interzis; pune textul, nu linkul)');
  if (echipa && l.owner && l.owner !== 'alex' && !echipa[l.owner]) a.push(`owner necunoscut „${l.owner}” (apare la „de clasificat”)`);
  if (l.departament && echipa && Object.keys(echipa).length && !Object.values(echipa).some((x) => x.echipa === l.departament) && !iduriDepartamente(departamente).includes(l.departament)) a.push(`departament necunoscut „${l.departament}”`);
  if (!l.owner) a.push('fără owner (de clasificat)');
  if (typeof l.versiune !== 'number') e.push('„versiune” trebuie să fie număr');
  return { erori: e, avertismente: a };
}

/** Cheile în ordinea fixă; câmpurile goale (null, listă goală) nu se scriu, în afară de cele obligatorii. */
export function ordoneaza(l) {
  const out = {};
  const pastreaza = new Set(['id', 'tip', 'titlu', 'stare', 'creat', 'actualizat', 'versiune']);
  const chei = [...ORDINE, ...Object.keys(l).filter((k) => !ORDINE.includes(k)).sort()];
  for (const k of chei) {
    if (!(k in l)) continue;
    const v = l[k];
    const gol = v === null || v === undefined || (Array.isArray(v) && v.length === 0);
    if (gol && !pastreaza.has(k)) continue;
    if ((k === 'sensibil' || k === 'public') && v === false) continue;
    out[k] = v;
  }
  return out;
}

// ---------- viziunea și obiectivele noi (destinatie.json › obiective_noi, Alex 2026-12-19) ----------

const CAMPURI_OBIECTIV = new Set(['id', 'titlu', 'cum_il_recunosc', 'termen']);
const CAMPURI_OBIECTIVE_NOI = new Set(['revizuit', 'viziune', 'obiective', 'strategii', 'nota']);
const CAMPURI_STRATEGIE = new Set(['id', 'titlu', 'luna']);

/** Forma lui `obiective_noi`: viziunea (1–4 propoziții), obiectivele (titlu obligatoriu, termen AAAA-LL-ZZ, id unic),
 *  strategiile (Alex, 2026-12-26; titlu obligatoriu, id unic, `luna` AAAA-LL = direcția lunii aceleia).
 *  Lipsa cheii nu e eroare: atunci ⌘3 arată ecranul vechi. */
export function valideazaObiectiveNoi(o) {
  const erori = [], avertismente = [];
  if (o === undefined) return { erori, avertismente };
  if (!o || typeof o !== 'object' || Array.isArray(o)) return { erori: ['obiective_noi trebuie să fie un obiect'], avertismente };
  for (const k of Object.keys(o)) if (!CAMPURI_OBIECTIVE_NOI.has(k)) avertismente.push(`obiective_noi.${k}: câmp necunoscut (nu apare pe ecran)`);
  if (o.revizuit != null && !RE_ZI.test(o.revizuit)) erori.push(`obiective_noi.revizuit „${o.revizuit}” nu e AAAA-LL-ZZ`);
  const emDash = (t, unde) => { if (typeof t === 'string' && t.includes('\u2014')) avertismente.push(`${unde}: are em-dash (—); pe ecran nu folosim`); };
  if (o.viziune != null) {
    if (!Array.isArray(o.viziune) || o.viziune.some((x) => typeof x !== 'string')) erori.push('obiective_noi.viziune trebuie să fie o listă de propoziții');
    else {
      const pline = o.viziune.filter((x) => x.trim());
      if (!pline.length) avertismente.push('obiective_noi.viziune e goală');
      if (pline.length > 4) avertismente.push(`obiective_noi.viziune are ${pline.length} propoziții; pagina e gândită pentru 1–4`);
      o.viziune.forEach((x, i) => emDash(x, `obiective_noi.viziune[${i + 1}]`));
    }
  } else avertismente.push('obiective_noi.viziune lipsește');
  if (o.obiective != null && !Array.isArray(o.obiective)) erori.push('obiective_noi.obiective trebuie să fie o listă');
  const iduri = new Map();
  (Array.isArray(o.obiective) ? o.obiective : []).forEach((x, i) => {
    const u = `obiective_noi.obiective[${i + 1}]`;
    if (!x || typeof x !== 'object' || Array.isArray(x)) { erori.push(`${u}: trebuie să fie un obiect`); return; }
    if (typeof x.titlu !== 'string' || !x.titlu.trim()) erori.push(`${u}: lipsește titlul`);
    if (x.termen != null && (typeof x.termen !== 'string' || !RE_ZI.test(x.termen))) erori.push(`${u}: termenul „${x.termen}” nu e AAAA-LL-ZZ`);
    if (x.cum_il_recunosc != null && typeof x.cum_il_recunosc !== 'string') erori.push(`${u}: cum_il_recunosc trebuie să fie text`);
    if (x.id != null) {
      if (typeof x.id !== 'string' || !x.id.trim()) erori.push(`${u}: id-ul trebuie să fie text`);
      else if (iduri.has(x.id)) erori.push(`${u}: id dublat ${x.id} (și la [${iduri.get(x.id)}])`);
      else iduri.set(x.id, i + 1);
    }
    for (const k of Object.keys(x)) if (!CAMPURI_OBIECTIV.has(k)) avertismente.push(`${u}.${k}: câmp necunoscut (nu apare pe ecran)`);
    emDash(x.titlu, `${u}.titlu`); emDash(x.cum_il_recunosc, `${u}.cum_il_recunosc`);
  });
  if (o.strategii != null && !Array.isArray(o.strategii)) erori.push('obiective_noi.strategii trebuie să fie o listă');
  const strategii = Array.isArray(o.strategii) ? o.strategii : [];
  if (strategii.length > 4) avertismente.push(`obiective_noi.strategii are ${strategii.length} strategii; banda e gândită pentru 1–4`);
  const idStrategii = new Map();
  strategii.forEach((x, i) => {
    const u = `obiective_noi.strategii[${i + 1}]`;
    if (!x || typeof x !== 'object' || Array.isArray(x)) { erori.push(`${u}: trebuie să fie un obiect`); return; }
    if (typeof x.titlu !== 'string' || !x.titlu.trim()) erori.push(`${u}: lipsește titlul`);
    if (x.luna != null && (typeof x.luna !== 'string' || !/^\d{4}-(0[1-9]|1[0-2])$/.test(x.luna))) erori.push(`${u}: luna „${x.luna}” nu e AAAA-LL`);
    if (x.id != null) {
      if (typeof x.id !== 'string' || !x.id.trim()) erori.push(`${u}: id-ul trebuie să fie text`);
      else if (idStrategii.has(x.id)) erori.push(`${u}: id dublat ${x.id} (și la [${idStrategii.get(x.id)}])`);
      else idStrategii.set(x.id, i + 1);
    }
    for (const k of Object.keys(x)) if (!CAMPURI_STRATEGIE.has(k)) avertismente.push(`${u}.${k}: câmp necunoscut (nu apare pe ecran)`);
    emDash(x.titlu, `${u}.titlu`);
  });
  return { erori, avertismente };
}

/** Id-ul următorului obiectiv nou: N1, N2… (N de la „nou”, ca să nu se confunde cu O1–O5 vechi de pe pași).
 *  Pe ecran apare numărul de ordine (1, 2, 3…), nu id-ul. */
export function idObiectivNou(obiective = []) {
  const n = Math.max(0, ...obiective.map((x) => /^N(\d+)$/.exec(x?.id ?? '')?.[1]).filter(Boolean).map(Number));
  return `N${n + 1}`;
}
