// Folderul de date al Destinației: unde e, cum se citește, cum se scrie un lucru fără să se piardă nimic.
// Scrierea: lacăt pe folder (mkdir atomic) → recitește fișierul de pe disc → schimbă → versiune + 1 →
// fișier temporar + rename (atomic) → commit în repo-ul privat (dacă folderul e un repo git) → eliberează lacătul.
import fs from 'node:fs';
import path from 'node:path';
import { execFileSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';
import { ordoneaza, valideaza, parseEchipa, acum, azi, luniDin, saptamanaPentru, RE_LUNA, RE_ZI, ARII_PERSONAL,
  INCHIS, NOTA_DROP, esteRenuntat, amanare, textAmanare, textNuAcum, valideazaObiectiveNoi, idObiectivNou } from './reguli.mjs';

const AICI = path.dirname(fileURLToPath(import.meta.url));

/** Repo-ul AgentsTeam: DESTINATIE_REPO, altfel primul folder de deasupra care are ECHIPA.md. */
export function repo(env = process.env, start = AICI) {
  if (env.DESTINATIE_REPO) return env.DESTINATIE_REPO;
  let d = start;
  for (;;) {
    if (fs.existsSync(path.join(d, 'ECHIPA.md'))) return d;
    const p = path.dirname(d);
    if (p === d) return null;
    d = p;
  }
}

/** Folderul de date: --date, apoi DESTINATIE_DATE, apoi folderul privat din repo (ca aplicația). */
export function folderDate(opt = {}, env = process.env) {
  if (opt.date) return path.resolve(opt.date);
  if (env.DESTINATIE_DATE) return path.resolve(env.DESTINATIE_DATE.replace(/^~/, process.env.HOME));
  const r = repo(env);
  return r ? path.join(r, '.claude/agent-memory-local/destinatie') : null;
}

export const dirTaskuri = (f) => path.join(f, 'taskuri');
export const caleLucru = (f, id) => path.join(dirTaskuri(f), `${id}.json`);

export function citesteJson(p) { return JSON.parse(fs.readFileSync(p, 'utf8')); }

/** JSON cu 2 spații și rând nou la final, scris atomic (temporar + rename). */
export function scrieJsonAtomic(p, v) {
  const tmp = `${p}.${process.pid}.${Date.now()}.tmp`;
  fs.writeFileSync(tmp, JSON.stringify(v, null, 2) + '\n');
  fs.renameSync(tmp, p);
}

/** JSON pentru fișierele scrise și de mână (departamente.json): listele de valori simple și obiectele
 *  simple dintr-o listă stau pe un rând, ca `{ "luna": "2027-01", "rezultat": "…" }`; restul, cu 2 spații. */
export function jsonCompact(v, ind = '') {
  const simplu = (x) => x === null || typeof x !== 'object';
  const lista = (x) => Array.isArray(x) && x.every(simplu);
  if (simplu(v)) return JSON.stringify(v);
  if (lista(v)) return `[${v.map((x) => JSON.stringify(x)).join(', ')}]`;
  const i2 = ind + '  ';
  if (Array.isArray(v)) {
    const r = v.map((x) => (!simplu(x) && !Array.isArray(x) && Object.values(x).every((y) => simplu(y) || lista(y))
      ? `{ ${Object.entries(x).map(([k, y]) => `${JSON.stringify(k)}: ${jsonCompact(y)}`).join(', ')} }` : jsonCompact(x, i2)));
    return `[\n${r.map((x) => i2 + x).join(',\n')}\n${ind}]`;
  }
  const e = Object.entries(v);
  if (!e.length) return '{}';
  return `{\n${e.map(([k, y]) => `${i2}${JSON.stringify(k)}: ${jsonCompact(y, i2)}`).join(',\n')}\n${ind}}`;
}

/** Toate lucrurile din taskuri/. Un fișier care nu se poate citi intră la `erori`, restul merg mai departe. */
export function citesteLucruri(f) {
  const d = dirTaskuri(f), lucruri = [], erori = [];
  if (!fs.existsSync(d)) return { lucruri, erori };
  for (const n of fs.readdirSync(d).filter((x) => x.endsWith('.json')).sort()) {
    try { const l = citesteJson(path.join(d, n)); l.__fisier = n; lucruri.push(l); }
    catch (e) { erori.push(`${n}: JSON invalid (${e.message})`); }
  }
  return { lucruri, erori };
}

export function citesteLuni(f) {
  const d = path.join(f, 'luni'), out = {};
  if (!fs.existsSync(d)) return out;
  for (const n of fs.readdirSync(d).filter((x) => /^\d{4}-\d{2}\.json$/.test(x))) {
    try { const l = citesteJson(path.join(d, n)); out[l.luna ?? n.slice(0, 7)] = l; } catch { /* îl raportează verifica */ }
  }
  return out;
}

/** departamente.json, sau null dacă lipsește. Un JSON invalid aruncă (îl raportează verifica). */
export const caleDepartamente = (f) => path.join(f, 'departamente.json');
export function citesteDepartamente(f) {
  const p = caleDepartamente(f);
  return fs.existsSync(p) ? citesteJson(p) : null;
}

export function citesteEchipa(env = process.env) {
  const r = repo(env);
  try { return r ? parseEchipa(fs.readFileSync(path.join(r, 'ECHIPA.md'), 'utf8')) : {}; } catch { return {}; }
}

/** Un folder încă nemigrat (luni cu `pasi[]`) nu primește scrieri: ar amesteca două formate. */
export function verificaMigrat(f) {
  for (const [luna, l] of Object.entries(citesteLuni(f))) {
    if (Array.isArray(l.pasi) && l.pasi.length) throw new Eroare(`Folderul ${f} nu e migrat: luni/${luna}.json mai are pasi[]. Rulează migreaza.mjs pe o copie sau dă --date <copie>.`);
  }
}

export class Eroare extends Error {}

// ---------- lacătul ----------

const sleep = (ms) => Atomics.wait(new Int32Array(new SharedArrayBuffer(4)), 0, 0, ms);

/** Rulează fn cu folderul blocat. Un lacăt mai vechi de 60 s e considerat abandonat. */
export function cuLacat(f, fn, { asteptare = 20000 } = {}) {
  const l = path.join(f, '.dest.lock');
  const t0 = Date.now();
  for (;;) {
    try { fs.mkdirSync(l); break; }
    catch (e) {
      if (e.code !== 'EEXIST') throw e;
      try { if (Date.now() - fs.statSync(l).mtimeMs > 60000) { fs.rmSync(l, { recursive: true, force: true }); continue; } } catch { continue; }
      if (Date.now() - t0 > asteptare) throw new Eroare('Folderul de date e blocat de altă scriere de peste 20 s. Încearcă din nou.');
      sleep(25 + Math.random() * 50);
    }
  }
  try { return fn(); } finally { fs.rmSync(l, { recursive: true, force: true }); }
}

// ---------- git (repo-ul privat de date) ----------

export const eRepo = (f) => fs.existsSync(path.join(f, '.git'));

export function git(f, args, opt = {}) {
  return execFileSync('git', ['-C', f, ...args], { encoding: 'utf8', stdio: ['ignore', 'pipe', 'pipe'], ...opt }).trim();
}

/** Commit cu numele celui care scrie. Nu face push: îl face `dest sync`. */
export function commit(f, cine, mesaj, env = process.env) {
  if (!eRepo(f) || env.DEST_FARA_GIT) return false;
  git(f, ['add', '-A', '--', '.']);
  try { git(f, ['diff', '--cached', '--quiet']); return false; } catch { /* sunt schimbări */ }
  git(f, ['-c', `user.name=${cine}`, 'commit', '-q', '-m', mesaj]);
  return true;
}

// ---------- scrierea unui lucru ----------

/** Pregătește lucrul pentru disc: versiune, actualizat, validare. Aruncă dacă are erori. */
export function pregateste(l, { echipa, luni } = {}) {
  const { __fisier, ...curat } = l;
  const o = ordoneaza(curat);
  const v = valideaza(o, { echipa, luni });
  if (v.erori.length) throw new Eroare(`${o.id ?? 'lucrul nou'}: ${v.erori.join('; ')}`);
  return o;
}

/**
 * Schimbă un lucru existent: fn(lucru) îl modifică pe loc. Totul se întâmplă sub lacăt, pe fișierul
 * recitit de pe disc, deci două scrieri simultane pe același lucru nu se pierd una pe alta.
 */
export function modifica(f, id, fn, { cine, mesaj, echipa = {}, env = process.env } = {}) {
  return cuLacat(f, () => {
    const r = modificaFaraLacat(f, id, fn, { echipa });
    commit(f, cine, mesaj ?? `${id}`, env);
    return r;
  });
}

/** Ca `modifica`, fără lacăt și fără commit (le ține cel care cheamă). */
function modificaFaraLacat(f, id, fn, { echipa = {} } = {}) {
  const p = caleLucru(f, id);
  if (!fs.existsSync(p)) throw new Eroare(`Nu există ${id} (taskuri/${id}.json).`);
  const l = citesteJson(p);
  const r = fn(l);
  l.versiune = (Number(l.versiune) || 0) + 1;
  l.actualizat = acum();
  const o = pregateste(l, { echipa, luni: citesteLuni(f) });
  scrieJsonAtomic(p, o);
  return r ?? o;
}

/** Cel mai mare număr folosit pentru un prefix (T, I), în taskuri/ și în panourile din repo (în paralel, până la trecere). */
export function maxId(f, prefix, env = process.env) {
  let max = 0;
  const re = new RegExp(`^${prefix}-(\\d+)$`);
  const d = dirTaskuri(f);
  if (fs.existsSync(d)) for (const n of fs.readdirSync(d)) { const m = n.replace(/\.json$/, '').match(re); if (m) max = Math.max(max, +m[1]); }
  const r = repo(env);
  const fis = prefix === 'I' ? 'docs/idei.md' : 'docs/taskuri.md';
  if (r && !env.DEST_FARA_PANOURI) {
    try {
      const t = fs.readFileSync(path.join(r, fis), 'utf8');
      for (const m of t.matchAll(new RegExp(`^\\| ${prefix}-(\\d+) \\|`, 'gm'))) max = Math.max(max, +m[1]);
    } catch { /* fără panou */ }
  }
  return max;
}

/** Creează un lucru nou cu ID-ul următor; ID-ul se ia sub lacăt, deci două `dest nou` simultane nu se ciocnesc. */
export function creeaza(f, l, { cine, echipa = {}, env = process.env } = {}) {
  return cuLacat(f, () => {
    fs.mkdirSync(dirTaskuri(f), { recursive: true });
    const prefix = l.tip === 'idee' ? 'I' : 'T';
    const id = `${prefix}-${String(maxId(f, prefix, env) + 1).padStart(3, '0')}`;
    const o = pregateste({ ...l, id, versiune: 1, actualizat: acum() }, { echipa, luni: citesteLuni(f) });
    scrieJsonAtomic(caleLucru(f, id), o);
    commit(f, cine, `${cine}: nou ${id} ${o.titlu}`.slice(0, 200), env);
    return o;
  });
}

/** departamente.json, schimbat sub lacăt, pe fișierul recitit de pe disc (planul unui departament pe o lună). */
export function modificaDepartamente(f, fn, { cine, mesaj, env = process.env } = {}) {
  return cuLacat(f, () => {
    const p = caleDepartamente(f);
    if (!fs.existsSync(p)) throw new Eroare(`${p} nu există. Departamentele se definesc întâi acolo (id = slug(Categorie) din ECHIPA.md).`);
    const d = citesteJson(p);
    fn(d);
    const tmp = `${p}.${process.pid}.${Date.now()}.tmp`;
    fs.writeFileSync(tmp, jsonCompact(d) + '\n');
    fs.renameSync(tmp, p);
    commit(f, cine, mesaj ?? 'departamente', env);
    return d;
  });
}

/** Fișierul unei luni, schimbat sub lacăt (luna nouă). */
export function modificaLuna(f, luna, fn, { cine, mesaj, creeaza: nou = false, env = process.env } = {}) {
  if (!RE_LUNA.test(luna)) throw new Eroare(`Luna „${luna}” nu e AAAA-LL.`);
  return cuLacat(f, () => {
    const p = path.join(f, 'luni', `${luna}.json`);
    const exista = fs.existsSync(p);
    if (nou && exista) throw new Eroare(`luni/${luna}.json există deja.`);
    if (!nou && !exista) throw new Eroare(`luni/${luna}.json nu există. Rulează întâi dest luna-noua ${luna}.`);
    const l = exista ? citesteJson(p) : {};
    fn(l);
    fs.mkdirSync(path.dirname(p), { recursive: true });
    scrieJsonAtomic(p, l);
    commit(f, cine, mesaj ?? `luna ${luna}`, env);
    return l;
  });
}

// ---------- board-urile citite (externe/) ----------

export const dirExterne = (f) => path.join(f, 'externe');

/** Instantaneele externe/*.json (WISE, Health), fiecare cu `__fisier`. Un fișier invalid aruncă (îl raportează verifica). */
export function citesteExterne(f) {
  const d = dirExterne(f);
  if (!fs.existsSync(d)) return [];
  return fs.readdirSync(d).filter((x) => x.endsWith('.json')).sort().map((n) => ({ ...citesteJson(path.join(d, n)), __fisier: n }));
}

/** Rescrie un instantaneu întreg (importa-board.mjs): fiecare rulare îl înlocuiește, deci nu apar dubluri. */
export function scrieExtern(f, nume, v, { env = process.env } = {}) {
  return cuLacat(f, () => {
    fs.mkdirSync(dirExterne(f), { recursive: true });
    scrieJsonAtomic(path.join(dirExterne(f), nume), v);
    commit(f, 'import', `import ${nume}`, env);
  });
}

// ---------- un lucru personal (aplicația și `dest personal`) ----------

/**
 * Adaugă un lucru personal (modulul Personal). Aceeași regulă în aplicație (Store.adaugaPersonal); testul compară fișierele.
 * - folder v3 (există taskuri/): un fișier nou în taskuri/, exact ca `dest nou` (ID T-NNN, sub lacăt);
 * - folder vechi (luni cu pasi[]): un pas nou în luni/<luna>.json → pasi[], cu ID-ul următor „pNN”.
 * Luna = a termenului (în formatul vechi, dacă luna are fișier), altfel luna curentă; săptămâna = a termenului, altfel a zilei de azi.
 * `arie`: P1–P4 sau null (Administrativ). P1 e mereu `sensibil`.
 */
export function adaugaPersonal(f, { text, arie = null, termen = null, cine = 'alex', env = process.env, echipa = {} } = {}) {
  const titlu = String(text ?? '').trim();
  if (!titlu) throw new Eroare('Lipsește textul.');
  if (arie === 'ADMIN') arie = null;
  if (arie !== null && !ARII_PERSONAL.includes(arie)) throw new Eroare(`Aria „${arie}” nu e personală (P1–P4 sau fără arie).`);
  if (termen !== null && !RE_ZI.test(termen)) throw new Eroare(`Termenul „${termen}” nu e AAAA-LL-ZZ.`);
  const z = azi(env);
  const sensibil = arie === 'P1';
  if (fs.existsSync(dirTaskuri(f))) {
    const luni = citesteLuni(f);
    const luna = termen ? luniDin(termen) : luniDin(z);
    const saptamana = saptamanaPentru(luni[luna]?.saptamani, termen ?? z);
    const l = {
      tip: 'task', titlu, owner: 'alex', arie, stare: 'de făcut', stare_din: z, luna, saptamana, termen,
      sursa: { canal: 'aplicatie', data: z }, jurnal: [{ data: z, cine, text: 'creat (aplicatie)' }],
      sensibil, public: false, creat: z,
    };
    return creeaza(f, l, { cine, echipa, env });
  }
  return cuLacat(f, () => {
    const luni = citesteLuni(f);
    const luna = termen && luni[luniDin(termen)] ? luniDin(termen) : luniDin(z);
    const fis = luni[luna];
    if (!fis) throw new Eroare(`luni/${luna}.json nu există încă: luna curentă trebuie să aibă fișier.`);
    const s = fis.saptamani ?? [];
    const saptamana = saptamanaPentru(s, termen && luniDin(termen) === luna ? termen : z) ?? s.at(-1)?.id ?? 'S1';
    let max = 0;
    for (const x of Object.values(luni)) for (const p of x.pasi ?? []) { const m = /^p(\d+)$/.exec(p.id ?? ''); if (m) max = Math.max(max, +m[1]); }
    const pas = { id: `p${String(max + 1).padStart(2, '0')}`, arie, saptamana, text: titlu, owner: 'Alex', termen, stare: 'de făcut', public: false };
    if (sensibil) pas.sensibil = true;
    pas.sursa = 'aplicatie'; pas.adaugat = z;
    (fis.pasi ??= []).push(pas);
    scrieJsonAtomic(path.join(f, 'luni', `${luna}.json`), fis);
    commit(f, cine, `${cine}: personal ${pas.id}`, env);
    return pas;
  });
}

// ---------- Drop și +1 săpt din ACUM (aplicația și `dest renunta` / `dest amana`) ----------

/** Un pas din luni/*.json → pasi[] (formatul de azi): fn(pas, fișierul lunii) îl schimbă pe loc; restul fișierului rămâne. */
function modificaPasV2(f, id, fn) {
  const d = path.join(f, 'luni');
  for (const n of fs.existsSync(d) ? fs.readdirSync(d).filter((x) => /^\d{4}-\d{2}\.json$/.test(x)).sort() : []) {
    const p = path.join(d, n);
    const l = citesteJson(p);
    const pas = (l.pasi ?? []).find((x) => x.id === id);
    if (!pas) continue;
    const r = fn(pas, l);
    scrieJsonAtomic(p, l);
    return r;
  }
  throw new Eroare(`Nu găsesc ${id} (nici în taskuri/, nici în luni/*.json → pasi[]).`);
}

/** Rândul din azi.json: `azi-N` (un rând fără lucru, al N-lea) sau primul rând legat de lucru (`pas` / `task`).
 *  Drop îl marchează `lasat: true`, +1 săpt `amanat: true` (iese din „Azi”). Fără rând, nu scrie nimic. */
function marcheazaRandAzi(f, id, cheie) {
  const p = path.join(f, 'azi.json');
  if (!fs.existsSync(p)) return false;
  const a = citesteJson(p);
  const m = /^azi-(\d+)$/.exec(id);
  const r = m ? (a.randuri ?? [])[+m[1] - 1] : (a.randuri ?? []).find((x) => (x.pas ?? x.task) === id);
  if (!r || r[cheie] === true) return false;
  r[cheie] = true;
  scrieJsonAtomic(p, a);
  return true;
}

/**
 * Drop (D-126): Alex renunță la un pas. v3: ca `dest inchide <id> renunțat --nota "Alex: drop din ACUM"`;
 * formatul de azi: `stare: "renunțat"`, `renuntat_la` (și `renuntat_nota`, dacă e dată). Rândul legat din azi.json: `lasat: true`.
 * `azi-N` = un rând din azi.json fără lucru: se marchează doar acolo. Aceeași scriere ca aplicația (Scrieri.lasa).
 */
export function renunta(f, id, { nota = null, cine = 'alex', env = process.env, echipa = {} } = {}) {
  const z = azi(env);
  return cuLacat(f, () => {
    if (/^azi-\d+$/.test(id)) {
      if (!marcheazaRandAzi(f, id, 'lasat')) throw new Eroare(`Nu există rândul ${id} în azi.json (sau e deja lăsat).`);
    } else if (fs.existsSync(caleLucru(f, id))) {
      const n = nota ?? NOTA_DROP;
      modificaFaraLacat(f, id, (l) => {
        if (l.stare === INCHIS) throw new Eroare(`${id} e deja închis.`);
        l.inchis = { data: z, motiv: 'renunțat', nota: n, inlocuit_de: null };
        (l.jurnal ??= []).push({ data: z, cine, text: `închis: renunțat. ${n}` });
        l.stare = INCHIS; l.stare_din = z;
      }, { echipa });
      marcheazaRandAzi(f, id, 'lasat');
    } else {
      modificaPasV2(f, id, (p) => {
        if (esteRenuntat(p.stare)) throw new Eroare(`${id} e deja renunțat.`);
        if (/^gata/.test(String(p.stare ?? '').toLowerCase())) throw new Eroare(`${id} e gata.`);
        p.stare = 'renunțat'; p.renuntat_la = z;
        if (nota) p.renuntat_nota = nota;
      });
      marcheazaRandAzi(f, id, 'lasat');
    }
    commit(f, cine, `${cine}: renunță la ${id}`, env);
    return { id, renuntat_la: z };
  });
}

/**
 * +1 săpt (D-126): amână un pas cu `zile` zile (regula: `amanare` din reguli.mjs). Șterge `fixat`, crește `amanat`,
 * scrie `amanat_la`; v3 adaugă un rând în jurnal. Rândul legat din azi.json: `amanat: true`. Ca aplicația (Scrieri.amana).
 */
export function amana(f, id, { zile = 7, cine = 'alex', env = process.env, echipa = {} } = {}) {
  const z = azi(env);
  if (!(Number.isInteger(zile) && zile >= 1 && zile <= 366)) throw new Eroare(`--zile „${zile}” trebuie să fie un număr între 1 și 366.`);
  return cuLacat(f, () => {
    const luni = citesteLuni(f);
    let rez;
    const aplica = (p, saptamani) => {
      rez = amanare(p, saptamani, z, zile);
      if (rez.termen) p.termen = rez.termen;
      if (rez.saptamana && rez.saptamana !== p.saptamana) p.saptamana = rez.saptamana;
      delete p.fixat;
      p.amanat = (Number(p.amanat) || 0) + 1;
      p.amanat_la = z;
    };
    if (fs.existsSync(caleLucru(f, id))) {
      modificaFaraLacat(f, id, (l) => {
        if (l.stare === INCHIS) throw new Eroare(`${id} e închis.`);
        aplica(l, luni[l.luna]?.saptamani ?? []);
        (l.jurnal ??= []).push({ data: z, cine, text: textAmanare(zile, cine, rez) });
      }, { echipa });
    } else {
      modificaPasV2(f, id, (p, fis) => {
        if (esteRenuntat(p.stare) || /^gata/.test(String(p.stare ?? '').toLowerCase())) throw new Eroare(`${id} e închis (${p.stare}).`);
        aplica(p, fis.saptamani ?? []);
      });
    }
    marcheazaRandAzi(f, id, 'amanat');
    commit(f, cine, `${cine}: amână ${id} +${zile} zile`, env);
    return { id, ...rez };
  });
}

/**
 * „Nu acum” din „Unul câte unul” (Alex, 2026-12-18: „înregistrează-l, dar reprioritizează-l”): `nu_acum` + 1 și
 * `nu_acum_la` = azi, pe pas (formatul de azi) sau pe lucru (v3, cu un rând în jurnal). `azi-N` = un rând din azi.json
 * fără lucru: câmpurile se scriu pe rând. Pașii de pe board-uri nu se scriu (sunt doar citiți). Ca aplicația (Scrieri.nuAcum).
 */
export function nuAcum(f, id, { cine = 'alex', env = process.env, echipa = {} } = {}) {
  const z = azi(env);
  return cuLacat(f, () => {
    let n;
    const aplica = (p) => { n = (Number(p.nu_acum) || 0) + 1; p.nu_acum = n; p.nu_acum_la = z; };
    const m = /^azi-(\d+)$/.exec(id);
    if (m) {
      const p = path.join(f, 'azi.json');
      const a = fs.existsSync(p) ? citesteJson(p) : {};
      const r = (a.randuri ?? [])[+m[1] - 1];
      if (!r || r.lasat || r.bifat) throw new Eroare(`Nu există rândul ${id} în azi.json (sau e lăsat / bifat).`);
      aplica(r);
      scrieJsonAtomic(p, a);
    } else if (fs.existsSync(caleLucru(f, id))) {
      modificaFaraLacat(f, id, (l) => {
        if (l.stare === INCHIS) throw new Eroare(`${id} e închis.`);
        aplica(l);
        (l.jurnal ??= []).push({ data: z, cine, text: textNuAcum(n) });
      }, { echipa });
    } else {
      modificaPasV2(f, id, (p) => {
        if (esteRenuntat(p.stare) || /^gata/.test(String(p.stare ?? '').toLowerCase())) throw new Eroare(`${id} e închis (${p.stare}).`);
        aplica(p);
      });
    }
    commit(f, cine, `${cine}: nu acum ${id}`, env);
    return { id, nu_acum: n, nu_acum_la: z };
  });
}

// ---------- destinatie.json › obiective_noi (Alex, 2026-12-19) ----------

/** Unde stă valoarea cheii `cheie` din obiectul de sus al unui JSON (început și sfârșit în text), ca s-o putem înlocui
 *  fără să rescriem restul fișierului (destinatie.json e scris și de mână). null dacă cheia nu e la primul nivel. */
export function intervalCheie(text, cheie) {
  let i = text.indexOf('{'), adanc = 0;
  const sare = (j) => { j++; while (text[j] !== '"') j += text[j] === '\\' ? 2 : 1; return j; }   // j = ghilimeaua de final
  for (; i < text.length; i++) {
    const c = text[i];
    if (c === '"') {
      const sf = sare(i);
      if (adanc === 1 && JSON.parse(text.slice(i, sf + 1)) === cheie && /^\s*:/.test(text.slice(sf + 1))) {
        let j = text.indexOf(':', sf) + 1;
        while (/\s/.test(text[j])) j++;
        const st = j; let d = 0;
        const sfarsit = (k) => { while (k > st && /\s/.test(text[k - 1])) k--; return [st, k]; };   // o valoare simplă, fără spațiile de după
        for (; j < text.length; j++) {
          const x = text[j];
          if (x === '"') { j = sare(j); if (d === 0) return [st, j + 1]; continue; }
          if (x === '{' || x === '[') d++;
          else if (x === '}' || x === ']') { d--; if (d === 0) return [st, j + 1]; if (d < 0) return sfarsit(j); }
          else if (d === 0 && (x === ',' || x === '\n')) return sfarsit(j);
        }
        return null;
      }
      i = sf; continue;
    }
    if (c === '{' || c === '[') adanc++;
    else if (c === '}' || c === ']') adanc--;
  }
  return null;
}

/** Un obiectiv nou în destinatie.json › obiective_noi.obiective, sub lacăt. Se schimbă doar valoarea cheii;
 *  restul fișierului rămâne octet cu octet. Întoarce obiectivul scris (cu id-ul dat). */
export function adaugaObiectivNou(f, { titlu, cum = null, termen = null, cine, env = process.env }) {
  const t = String(titlu ?? '').trim();
  if (!t) throw new Eroare('Lipsește --titlu.');
  if (termen != null && !RE_ZI.test(termen)) throw new Eroare(`Termenul „${termen}” nu e AAAA-LL-ZZ.`);
  return cuLacat(f, () => {
    const p = path.join(f, 'destinatie.json');
    if (!fs.existsSync(p)) throw new Eroare(`${p} nu există.`);
    const text = fs.readFileSync(p, 'utf8');
    const d = JSON.parse(text);
    const o = d.obiective_noi;
    if (!o || typeof o !== 'object' || Array.isArray(o)) throw new Eroare('destinatie.json nu are obiective_noi (viziunea). Scrie-o întâi acolo, apoi adaugă obiectivele.');
    if (o.obiective != null && !Array.isArray(o.obiective)) throw new Eroare('obiective_noi.obiective nu e o listă.');
    const lista = (o.obiective ??= []);
    const ob = { id: idObiectivNou(lista), titlu: t };
    if (cum != null && String(cum).trim()) ob.cum_il_recunosc = String(cum).trim();
    if (termen) ob.termen = termen;
    lista.push(ob);
    const v = valideazaObiectiveNoi(o);
    if (v.erori.length) throw new Eroare(`obiective_noi: ${v.erori.join('; ')}`);
    const r = intervalCheie(text, 'obiective_noi');
    if (!r) throw new Eroare('Nu găsesc obiective_noi la primul nivel din destinatie.json.');
    const ind = (/\n([ \t]*)"obiective_noi"/.exec(text)?.[1]) ?? '  ';
    const nou = text.slice(0, r[0]) + JSON.stringify(o, null, 2).replace(/\n/g, `\n${ind}`) + text.slice(r[1]);
    if (JSON.stringify(JSON.parse(nou)) !== JSON.stringify(d)) throw new Eroare('Scrierea în destinatie.json n-a ieșit cum trebuia; nu am scris nimic.');
    scrieTextAtomic(p, nou);
    commit(f, cine, `${cine}: obiectiv nou ${ob.id}`, env);
    return ob;
  });
}

function scrieTextAtomic(p, s) {
  const tmp = `${p}.${process.pid}.${Date.now()}.tmp`;
  fs.writeFileSync(tmp, s);
  fs.renameSync(tmp, p);
}
