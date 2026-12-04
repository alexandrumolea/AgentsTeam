// Testele pentru `dest`, regulile din v3.5 și migrarea. Rulare: node --test apps/destinatie/cli/teste/
// Datele: apps/destinatie/date-exemplu/ (inventate), copiate într-un folder temporar; „azi” = 2026-12-03.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { spawn, execFileSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';
import * as R from '../reguli.mjs';
import * as D from '../date.mjs';
import { ruleaza } from '../dest.mjs';
import { migreaza } from '../migreaza.mjs';

const AICI = path.dirname(fileURLToPath(import.meta.url));
const EXEMPLU = path.resolve(AICI, '../../date-exemplu');
const DEST = path.resolve(AICI, '../dest.mjs');
const ENV = { ...process.env, DESTINATIE_AZI: '2026-12-03', DEST_FARA_PANOURI: '1', DEST_FARA_GIT: '' };

function copie() {
  const d = fs.mkdtempSync(path.join(os.tmpdir(), 'dest-'));
  fs.cpSync(EXEMPLU, d, { recursive: true, filter: (s) => !s.includes(`${path.sep}export`) });
  return d;
}
const dest = (f, ...a) => ruleaza([...a, '--date', f], { ...ENV });
const citeste = (f, id) => D.citesteJson(D.caleLucru(f, id));
function ctxExemplu() {
  return R.context({ lucruri: D.citesteLucruri(EXEMPLU).lucruri, luni: D.citesteLuni(EXEMPLU), echipa: D.citesteEchipa(ENV), azi: '2026-12-03' });
}
const ids = (l) => l.map((x) => x.id).sort();

// ---------- regulile (v3.5), pe datele de exemplu ----------

test('datele de exemplu trec verificarea', () => {
  const r = ruleaza(['verifica', '--date', EXEMPLU], ENV);
  assert.match(r, /0 erori/);
});

test('blocat: dependență la Alex, răspuns extern, termen trecut, dependență cu termen după', () => {
  const ctx = ctxExemplu(), b = (id) => R.deCeBlocat(ctx.dupaId.get(id), ctx);
  assert.equal(b('T-101'), 'stă după Programarea primelor două vizite, pasul e al tău');
  assert.equal(b('T-102'), 'niciun răspuns din 26.11 (7 zile)');
  assert.equal(b('T-103'), 'termen trecut din 01.12');
  assert.equal(b('T-104'), 'stă după Schița primului curs, în 4 întâlniri');
  assert.equal(b('e03'), null);
  assert.deepEqual(ids(R.blocate(ctx)), ['T-101', 'T-102', 'T-103', 'T-104']);
});

test('ordinea motivelor: (c) înaintea lui (a)', () => {
  const ctx = R.context({ azi: '2026-12-10', lucruri: [
    { id: 'T-1', tip: 'task', titlu: 'A', stare: 'de făcut', termen: '2026-12-05', depinde_de: ['T-2'] },
    { id: 'T-2', tip: 'task', titlu: 'B', stare: 'închis', inchis: { data: '2026-12-01', motiv: 'renunțat', nota: 'x' } },
  ] });
  assert.deepEqual(R.motiveBlocare(ctx.dupaId.get('T-1'), ctx).map((m) => m.tip), ['c', 'a']);
});

test('te așteaptă, ale tale, în mișcare, gata în lună', () => {
  const ctx = ctxExemplu();
  assert.deepEqual(R.teAsteapta(ctx).map((x) => x.id), ['e02', 'T-111']);
  assert.deepEqual(ids(R.aleTale(ctx)), ['e02', 'e03', 'e08', 'e09']);
  assert.deepEqual(ids(R.inMiscare(ctx)), ['e04', 'e08']);
  assert.deepEqual(ids(R.gataInLuna(ctx)), ['T-107', 'e01', 'e05']);
  assert.deepEqual(R.inAfaraDrumului(ctx), { fara_arie: 1, total: 17 });
});

test('progresul ariei scoate ce s-a închis ca renunțat sau înlocuit', () => {
  const ctx = ctxExemplu();
  assert.deepEqual(R.progresArie(ctx, 'R2'), { gata: 0, total: 2 }); // e04, T-104; T-110 (înlocuit) iese
  assert.deepEqual(R.progresArie(ctx, 'R1'), { gata: 2, total: 6 }); // e01 și postarea T-107
});

test('etichetele se deduc: idee lăsată, postare publicată', () => {
  const ctx = ctxExemplu(), e = (id) => R.eticheta(ctx.dupaId.get(id));
  assert.equal(e('I-006'), 'lăsată');
  assert.equal(e('I-005'), 'gata');
  assert.equal(e('T-107'), 'postare publicată');
  assert.equal(e('T-110'), 'înlocuit');
});

test('ideile: cifrele pe 5 stări, propunerile, cele noi și cele vechi', () => {
  const i = R.ideile(ctxExemplu());
  assert.deepEqual(i.cifre, { 'nouă': 2, 'aleasă': 1, 'în lucru': 1, gata: 1, 'lăsată': 1 });
  assert.deepEqual(ids(i.propuse), ['I-001']);
  assert.deepEqual(ids(i.noi_saptamana), ['I-001']);
  assert.deepEqual(ids(i.vechi), ['I-002']);
  assert.equal(i.de_ales, 2);
});

test('nimic pierdut: ce a spus Alex ieri și azi, cu locul lui', () => {
  const n = R.nimicPierdut(ctxExemplu());
  assert.deepEqual(n.map((x) => x.lucru.id).sort(), ['I-001', 'T-106']);
  assert.equal(n.find((x) => x.lucru.id === 'T-106').are_loc, false);
});

test('echipa se deduce din owner, iar intersecțiile ies din depinde_de', () => {
  const ctx = ctxExemplu();
  assert.equal(R.echipaDe('mike', ctx.echipa), 'produs');
  assert.equal(R.echipaDe('alex', ctx.echipa), 'tu');
  assert.equal(R.echipaDe(null, ctx.echipa), 'de-clasificat');
  assert.equal(R.echipaDe('cineva', ctx.echipa), 'de-clasificat');
  const x = R.intersectii(ctx);
  assert.ok(x.produs.primeste.some((p) => p.de_la === 'tine' && p.lucru === 'e02'));
  assert.ok(x.produs.primeste.some((p) => p.de_la === 'learning-studio' && p.lucru === 'e04' && p.blocheaza));
  assert.ok(x['learning-studio'].da.some((d) => d.catre === 'produs' && d.lucru === 'e04'));
  assert.ok(!Object.values(x).some((r) => r.primeste.some((p) => p.lucru === 'T-112')), 'lucrurile sensibile nu apar');
});

test('scorul oportunității se calculează: P × D × (6 − E)', () => {
  assert.equal(R.scorOportunitate({ p: 4, d: 5, e: 2 }), 80);
  assert.equal(R.calcul(ctxExemplu().dupaId.get('T-108'), ctxExemplu()).scor, 80);
});

test('săptămânile unei luni, ca în fișierele reale', () => {
  const ian = R.saptamaniLuna('2027-01');
  assert.deepEqual(ian[0], { id: 'S1', de_la: '2027-01-01', pana_la: '2027-01-10', titlu: '4–8 ian', tema: null });
  assert.equal(ian.at(-1).pana_la, '2027-01-31');
  const dec = R.saptamaniLuna('2026-12');
  assert.equal(dec[0].de_la, '2026-11-30');
  assert.deepEqual([dec.at(-1).de_la, dec.at(-1).pana_la, dec.at(-1).titlu], ['2026-12-28', '2026-12-31', '28–31 dec']);
});

// ---------- comenzile ----------

test('nou: ID-ul următor, sursa, săptămâna dedusă din termen', () => {
  const f = copie();
  assert.equal(dest(f, 'nou', '--tip', 'task', '--titlu', 'Lista de lut', '--owner', 'ana', '--luna', 'curenta', '--termen', '2026-12-15', '--cine', 'tudor', '--sursa', 'wispr:2026-12-02'), 'T-113');
  const l = citeste(f, 'T-113');
  assert.equal(l.saptamana, 'S3');
  assert.deepEqual(l.sursa, { canal: 'wispr', data: '2026-12-02' });
  assert.equal(l.versiune, 1);
  assert.equal(dest(f, 'nou', '--tip', 'idee', '--titlu', 'Glazuri naturale', '--cine', 'tudor'), 'I-007');
  assert.equal(citeste(f, 'I-007').stare, 'nouă');
  assert.throws(() => dest(f, 'nou', '--tip', 'task', '--titlu', 'fără cine'), /--cine/);
});

test('fluxul unui lucru: întreabă, răspunde, închide, redeschide', () => {
  const f = copie();
  assert.throws(() => dest(f, 'intreaba', 'e03', 'Care?', '--optiuni', 'a|b|c|d', '--cine', 'ana'), /3 opțiuni/);
  dest(f, 'intreaba', 'e03', 'Mergem marți?', '--optiuni', 'Da|Nu|Vorbim luni', '--cine', 'ana');
  assert.equal(citeste(f, 'e03').stare, 'așteaptă după Alex');
  dest(f, 'raspunde', 'e03', 'Da');
  let l = citeste(f, 'e03');
  assert.equal(l.stare, 'în lucru');
  assert.equal(l.intrebare.raspuns, 'Da');
  assert.deepEqual(l.jurnal.at(-1), { data: '2026-12-03', cine: 'alex', text: 'Da' });
  assert.throws(() => dest(f, 'inchide', 'e03', 'renunțat', '--cine', 'tudor'), /nota/);
  assert.throws(() => dest(f, 'inchide', 'e03', 'înlocuit', '--cine', 'tudor'), /inlocuit_de/);
  dest(f, 'inchide', 'e03', 'gata', '--cine', 'tudor');
  l = citeste(f, 'e03');
  assert.equal(l.stare, 'închis');
  assert.deepEqual([l.inchis.data, l.inchis.motiv], ['2026-12-03', 'gata']);
  dest(f, 'redeschide', 'e03', '--nota', 'mai e o vizită', '--cine', 'tudor');
  l = citeste(f, 'e03');
  assert.equal(l.stare, 'de făcut');
  assert.equal(l.inchis, undefined);
  assert.match(l.jurnal.at(-1).text, /^închis 03\.12, gata; redeschis: mai e o vizită/);
  assert.equal(l.versiune, 5); // 1 + întreabă, răspunde, închide, redeschide
});

test('stările permise depind de tip; nimic nu e „în lucru” fără lună', () => {
  const f = copie();
  assert.throws(() => dest(f, 'stare', 'I-001', 'așteaptă după Alex', '--cine', 'tudor'), /nu e permisă/);
  dest(f, 'stare', 'I-001', 'aleasa', '--cine', 'tudor');
  assert.equal(citeste(f, 'I-001').stare, 'aleasă');
  assert.throws(() => dest(f, 'stare', 'T-106', 'în lucru', '--cine', 'tudor'), /fără lună/);
  assert.throws(() => dest(f, 'muta', 'e04', '--backlog', '--cine', 'tudor'), /fără lună/);
  dest(f, 'muta', 'T-106', '--luna', '2026-12', '--cine', 'tudor');
  dest(f, 'stare', 'T-106', 'in lucru', '--cine', 'tudor');
  assert.equal(citeste(f, 'T-106').stare, 'în lucru');
});

test('linkurile Trello și Wispr sunt refuzate', () => {
  const f = copie();
  assert.throws(() => dest(f, 'nou', '--tip', 'task', '--titlu', 'x', '--descriere', 'vezi https://trello.com/c/abc', '--cine', 'tudor'), /Trello sau Wispr/);
  assert.throws(() => dest(f, 'nota', 'e03', 'notițe: https://notes.wisprflow.ai/shared/x', '--cine', 'tudor'), /Trello sau Wispr/);
  assert.equal(citeste(f, 'e03').versiune, 1, 'o scriere refuzată nu schimbă fișierul');
});

test('scor, propune (cel mult 2), amână, extern, leagă', () => {
  const f = copie();
  dest(f, 'scor', 'T-108', '--p', '3', '--d', '5', '--e', '1', '--d-confirmat', '--cine', 'tudor');
  assert.deepEqual(citeste(f, 'T-108').scor, { p: 3, d: 5, e: 1, d_confirmat: true });
  assert.throws(() => dest(f, 'scor', 'T-108', '--p', '7', '--d', '5', '--e', '1', '--cine', 'tudor'), /între 1 și 5/);
  dest(f, 'propune', 'I-002', '--cine', 'tudor'); // I-001 era deja propusă
  assert.throws(() => dest(f, 'propune', 'I-003', '--cine', 'tudor'), /Cel mult 2|nu e o idee nouă/);
  dest(f, 'amana', 'I-002', '--cine', 'tudor');
  assert.equal(citeste(f, 'I-002').revino, '2026-12-17');
  dest(f, 'asteapta-extern', 'e06', '--de-la', 'partener', '--din', '2026-11-20', '--cine', 'ana');
  assert.deepEqual(citeste(f, 'e06').raspuns_extern, { de_la: 'partener', din: '2026-11-20' });
  dest(f, 'asteapta-extern', 'e06', '--primit', '--cine', 'ana');
  assert.equal(citeste(f, 'e06').raspuns_extern, undefined);
  dest(f, 'leaga', 'e06', '--depinde', 'e07', '--cine', 'ana');
  assert.deepEqual(citeste(f, 'e06').depinde_de, ['e07']);
});

test('plan și luna nouă scriu fișierul lunii', () => {
  const f = copie();
  dest(f, 'luna-noua', '2027-01', '--cine', 'tudor');
  assert.throws(() => dest(f, 'luna-noua', '2027-01', '--cine', 'tudor'), /există deja/);
  dest(f, 'plan', 'produs', '--luna', '2027-01', '--rezultat', 'Rezervările merg online', '--arii', 'R1,R4', '--cine', 'radu');
  const l = D.citesteJson(path.join(f, 'luni/2027-01.json'));
  assert.deepEqual(l.echipe.produs, { rezultat: 'Rezervările merg online', arii: ['R1', 'R4'] });
  assert.equal(l.saptamani[0].titlu, '4–8 ian');
  assert.throws(() => dest(f, 'plan', 'bucatarie', '--luna', '2027-01', '--rezultat', 'x', '--cine', 'radu'), /Echipă necunoscută/);
});

test('lista și căutarea folosesc aceleași reguli', () => {
  const f = copie();
  assert.match(dest(f, 'lista', '--blocate'), /T-101[\s\S]*T-104/);
  const j = JSON.parse(dest(f, 'lista', '--asteapta', '--json'));
  assert.deepEqual(j.map((x) => x.id), ['e02', 'T-111']);
  assert.equal(JSON.parse(dest(f, 'lista', '--de-clasificat', '--json'))[0].id, 'T-106');
  const inch = JSON.parse(dest(f, 'lista', '--inchise', '--de-la', '2026-12-01', '--json'));
  assert.deepEqual(ids(inch), ['T-107', 'T-110', 'e01', 'e05']);
  assert.ok(inch.every((x, i) => i === 0 || inch[i - 1].inchis.data >= x.inchis.data), 'cele mai noi primele');
  assert.match(dest(f, 'cauta', 'ROATA'), /I-001/);
  assert.doesNotMatch(dest(f, 'lista', '--deschise'), /Programul de mișcare/, 'sensibil: fără text');
});

test('verifica prinde ID dublat, „închis” fără inchis, owner necunoscut', () => {
  const f = copie();
  const e03 = citeste(f, 'e03');
  D.scrieJsonAtomic(D.caleLucru(f, 'e99'), { ...e03 }); // același id în alt fișier
  D.scrieJsonAtomic(D.caleLucru(f, 'e07'), { ...citeste(f, 'e07'), stare: 'închis' });
  D.scrieJsonAtomic(D.caleLucru(f, 'e06'), { ...citeste(f, 'e06'), owner: 'necunoscut' });
  let msg = '';
  try { dest(f, 'verifica'); } catch (e) { msg = e.message; }
  assert.match(msg, /ID dublat e03/);
  assert.match(msg, /e99\.json: fișierul se cheamă e99\.json, dar id-ul e e03/);
  assert.match(msg, /e07\.json: „stare: închis” merge doar împreună cu „inchis”/);
  assert.match(msg, /atenție e06\.json: owner necunoscut „necunoscut”/);
});

test('un folder nemigrat (cu pasi[]) nu primește scrieri', () => {
  const f = copie();
  const p = path.join(f, 'luni/2026-12.json');
  D.scrieJsonAtomic(p, { ...D.citesteJson(p), pasi: [{ id: 'x01' }] });
  assert.throws(() => dest(f, 'nota', 'e03', 'x', '--cine', 'tudor'), /nu e migrat/);
});

// ---------- scrieri simultane ----------

function ruleazaProces(args) {
  return new Promise((ok, nu) => {
    const p = spawn(process.execPath, [DEST, ...args], { env: ENV });
    let err = ''; p.stderr.on('data', (d) => { err += d; });
    p.on('close', (c) => (c === 0 ? ok() : nu(new Error(err))));
  });
}

test('scrieri simultane pe același lucru: nu se pierde nimic', async () => {
  const f = copie();
  const n = 8;
  await Promise.all(Array.from({ length: n }, (_, i) => ruleazaProces(['nota', 'e04', `nota ${i}`, '--cine', 'tudor', '--date', f])));
  const l = citeste(f, 'e04');
  assert.equal(l.versiune, 1 + n);
  for (let i = 0; i < n; i++) assert.ok(l.jurnal.some((j) => j.text === `nota ${i}`), `lipsește nota ${i}`);
});

test('două „dest nou” simultane primesc ID-uri diferite', async () => {
  const f = copie();
  await Promise.all([1, 2, 3, 4].map((i) => ruleazaProces(['nou', '--tip', 'task', '--titlu', `simultan ${i}`, '--cine', 'tudor', '--date', f])));
  const noi = D.citesteLucruri(f).lucruri.filter((l) => l.titlu.startsWith('simultan'));
  assert.deepEqual(noi.map((l) => l.id).sort(), ['T-113', 'T-114', 'T-115', 'T-116']);
});

// ---------- git ----------

test('în repo-ul de date, fiecare scriere e un commit cu numele celui care scrie', () => {
  const f = copie();
  const g = (...a) => execFileSync('git', ['-C', f, ...a], { encoding: 'utf8' }).trim();
  g('init', '-q'); g('config', 'user.email', 'test@example.com'); g('config', 'user.name', 'test');
  g('add', '-A'); g('commit', '-q', '-m', 'inițial');
  dest(f, 'nota', 'e04', 'merge', '--cine', 'daria');
  assert.equal(g('log', '-1', '--format=%an|%s'), 'daria|daria: nota e04');
  assert.equal(g('status', '--porcelain'), '');
});

// ---------- migrarea ----------

test('migrarea: un pas devine un fișier, luna pierde pasi[], azi.json primește task', () => {
  const f = fs.mkdtempSync(path.join(os.tmpdir(), 'migr-'));
  fs.mkdirSync(path.join(f, 'luni'));
  D.scrieJsonAtomic(path.join(f, 'luni/2026-12.json'), { luna: '2026-12', actualizat: '2026-12-03', public: false, rezultat_final: 'x',
    saptamani: [{ id: 'S1', de_la: '2026-11-30', pana_la: '2026-12-06', titlu: '1–4 dec' }],
    pasi: [
      { id: 'd01', arie: 'R1', saptamana: 'S1', text: 'Gata deja', owner: 'Ana', termen: '2026-12-02', stare: 'gata', unde_suntem: 'trimis', public: false },
      { id: 'd02', arie: null, saptamana: 'S1', text: 'La Alex', owner: 'Alex', termen: '2026-12-05', stare: 'Asteapta dupa Alex', unde_suntem: null, public: false },
    ] });
  D.scrieJsonAtomic(path.join(f, 'azi.json'), { data: '2026-12-03', randuri: [{ pas: 'd02', text: 'La Alex', bifat: false }] });
  const r = migreaza(f, { zi: '2026-12-03' });
  assert.equal(r.pasi, 2);
  const d01 = citeste(f, 'd01'), d02 = citeste(f, 'd02');
  assert.deepEqual([d01.stare, d01.inchis.motiv, d01.inchis.data, d01.owner, d01.jurnal[0].text], ['închis', 'gata', '2026-12-02', 'ana', 'trimis']);
  assert.deepEqual([d02.stare, d02.owner, d02.arie], ['așteaptă după Alex', 'alex', undefined]);
  const luna = D.citesteJson(path.join(f, 'luni/2026-12.json'));
  assert.equal(luna.pasi, undefined);
  assert.deepEqual(luna.echipe, {});
  assert.deepEqual(D.citesteJson(path.join(f, 'azi.json')).randuri[0].task, 'd02');
  assert.match(ruleaza(['verifica', '--date', f], ENV), /0 erori/);
  assert.equal(migreaza(f, { zi: '2026-12-03' }).pasi, 0, 'a doua rulare nu mai face nimic');
});
