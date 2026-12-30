// Testele pentru board-urile citite (externe/, importa-board.mjs), The Wise, modulul Personal și discreția (D-111, D-118).
// Rulare: node --test apps/destinatie/cli/teste/
// Datele: apps/destinatie/date-exemplu/ (inventate), copiate într-un folder temporar; „azi” = 2026-12-03.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { execFileSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';
import * as R from '../reguli.mjs';
import * as D from '../date.mjs';
import { ruleaza } from '../dest.mjs';
import { BOARDURI, instantaneu, ownerDinTitlu } from '../importa-board.mjs';

const AICI = path.dirname(fileURLToPath(import.meta.url));
const EXEMPLU = path.resolve(AICI, '../../date-exemplu');
const APP = process.env.DESTINATIE_APP || path.resolve(AICI, '../../build/Build/Products/Release/Destinatie.app/Contents/MacOS/Destinatie');
const ENV = { ...process.env, DESTINATIE_AZI: '2026-12-03', DEST_FARA_PANOURI: '1', DEST_FARA_GIT: '' };
const Z = '2026-12-03';

function copie({ vechi = false } = {}) {
  const d = fs.mkdtempSync(path.join(os.tmpdir(), 'dest-ext-'));
  fs.cpSync(EXEMPLU, d, { recursive: true, filter: (s) => !s.includes(`${path.sep}export`) });
  if (vechi) fs.rmSync(path.join(d, 'taskuri'), { recursive: true }); // formatul vechi: doar luni/*.json → pasi[]
  return d;
}
const dest = (f, ...a) => ruleaza([...a, '--date', f], { ...ENV });
function ctx(f = EXEMPLU) {
  return R.context({ lucruri: D.citesteLucruri(f).lucruri, luni: D.citesteLuni(f), echipa: D.citesteEchipa(ENV),
    departamente: D.citesteDepartamente(f), externe: D.citesteExterne(f), azi: Z });
}
const ids = (l) => l.map((x) => x.id);
const W = (n) => `wise-a${String(n).padStart(23, '0')}`;
const H = (n) => `health-b${String(n).padStart(23, '0')}`;

// ---------- instantaneele externe/ → lucruri doar citite ----------

test('lucruriExterne: id-ul, luna din action plan, data închiderii, Health e sensibil', () => {
  const c = ctx();
  const x = (id) => c.externe.find((l) => l.id === id);
  assert.equal(x(W(1)).luna, '2026-12', 'termen în decembrie');
  assert.equal(x(W(2)).luna, '2026-12', 'fără termen: luna curentă');
  assert.equal(x(W(4)).luna, null, 'mai târziu: fără lună, deci nu intră în action plan');
  assert.equal(x(W(7)).inchis.data.slice(0, 7), '2026-12');
  assert.equal(x(H(1)).sensibil, true);
  assert.equal(x(H(1)).modul, 'personal');
  assert.equal(R.esteSensibil(x(H(1))), true);
  assert.equal(R.esteSensibil(x(W(1))), false);
  for (const l of c.externe) assert.equal(l.public, false, 'un card de pe board nu e niciodată public');
});

test('lucruriExterne: un card cu termen trecut stă în luna curentă, unul cu termen viitor în luna lui', () => {
  const l = R.lucruriExterne([{ board: 'WISE', departament: 'the-wise', carduri: [
    { id: 'x1', titlu: 'a', stare: 'action plan', termen: '2026-10-02' },
    { id: 'x2', titlu: 'b', stare: 'action plan', termen: '2027-02-10' },
    { id: 'x3', titlu: 'c', stare: 'închis', ultima_activitate: '2026-11-20', inchis_aprox: true },
  ] }], Z);
  assert.deepEqual(l.map((x) => x.luna), ['2026-12', '2027-02', null]);
  assert.deepEqual(l[2].inchis, { data: '2026-11-20', motiv: 'gata' });
  assert.equal(l[2].extern.aproximativ, true);
});

test('action planul The Wise: pașii din Destinație înaintea cardurilor de pe board, la același termen', () => {
  const c = R.context({ azi: Z, departamente: { departamente: [{ id: 'the-wise', oameni: 'A și B' }], pasi_alex: {} },
    lucruri: [
      { id: 'T-1', tip: 'task', titlu: 'Pas', owner: 'alex', departament: 'the-wise', arie: 'R2', stare: 'de făcut', luna: '2026-12', termen: '2026-12-10' },
      { id: 'T-2', tip: 'task', titlu: 'Fără termen', owner: 'alex', departament: 'the-wise', stare: 'de făcut', luna: '2026-12' },
    ],
    externe: [{ board: 'WISE', departament: 'the-wise', carduri: [
      { id: 'c2', titlu: 'Card 2', stare: 'action plan', ordine: 1002, termen: null },
      { id: 'c1', titlu: 'Card 1', stare: 'action plan', ordine: 1, termen: '2026-12-10' },
      { id: 'c3', titlu: 'Card 3', stare: 'action plan', ordine: 2, termen: null },
      { id: 'c4', titlu: 'Mai târziu', stare: 'mai târziu', ordine: 2001 },
    ] }] });
  assert.deepEqual(ids(R.actionPlan(c, 'the-wise')), ['T-1', 'wise-c1', 'T-2', 'wise-c3', 'wise-c2']);
  assert.deepEqual(ids(R.externeLista(c, 'the-wise', 'mai târziu')), ['wise-c4']);
});

test('pe datele de exemplu: The Wise, Personal, „mai târziu” și „în așteptare”', () => {
  const c = ctx();
  assert.deepEqual(ids(R.actionPlan(c, 'the-wise')), [W(1), W(2), W(3)]);
  assert.deepEqual(ids(R.inchiseDepartament(c, 'the-wise', '2026-12').gata), [W(7)]);
  assert.deepEqual(ids(R.externeLista(c, 'the-wise', 'mai târziu')), [W(4), W(5)]);
  assert.deepEqual(ids(R.externeLista(c, 'the-wise', 'în așteptare')), [W(6)]);
  assert.deepEqual(ids(R.actionPlanPersonal(c, 'P1')), ['e08', 'T-112', H(1)]);
  assert.deepEqual(ids(R.inchisePersonal(c, 'P1', '2026-12').gata), [H(2)]);
  // un card de pe board nu ajunge în alt departament și nici în Personal, dacă nu e de pe Health
  for (const d of ['social-media', 'delivery-learning-studio', 'business-development', 'strategy', 'product']) {
    assert.ok(!R.actionPlan(c, d).some((l) => l.extern), d);
  }
  assert.ok(!R.actionPlanPersonal(c, 'ADMIN').some((l) => l.extern));
});

test('aria personală: P1–P4, Administrativ pentru cei fără arie, nimic pentru profesionale și departamente', () => {
  const c = ctx();
  const a = (l) => R.ariePersonal(l, c);
  assert.equal(a({ id: 'x', arie: 'P3', owner: 'alex' }), 'P3');
  assert.equal(a({ id: 'x', owner: 'alex' }), 'ADMIN');
  assert.equal(a({ id: 'x', arie: 'R1', owner: 'alex' }), null);
  assert.equal(a(c.dupaId.get('e04')), null, 'ține de Delivery (după owner)');
  assert.equal(a({ id: 'x', extern: {}, modul: 'personal', arie: 'P1' }), 'P1');
  assert.equal(a({ id: 'x', extern: {}, departament: 'the-wise' }), null);
});

test('valideazaExterne: public, link Trello, stare și departament necunoscute', () => {
  const e = R.valideazaExterne([
    { board: 'WISE', departament: 'nicaieri', public: true, carduri: [{ id: '1', titlu: 'vezi https://trello.com/c/abc', stare: 'ciudat' }] },
    { board: 'Health', modul: 'altceva', carduri: [] },
    { carduri: 3 },
  ], { departamente: D.citesteDepartamente(EXEMPLU) });
  const t = e.join('\n');
  assert.match(t, /departament necunoscut „nicaieri”/);
  assert.match(t, /un board citit nu e public/);
  assert.match(t, /starea necunoscută „ciudat”/);
  assert.match(t, /link Trello sau Wispr/);
  assert.match(t, /modul necunoscut „altceva”/);
  assert.match(t, /lipsește „board” sau „carduri”/);
  assert.deepEqual(R.valideazaExterne(D.citesteExterne(EXEMPLU), { departamente: D.citesteDepartamente(EXEMPLU) }), []);
});

// ---------- importa-board.mjs ----------

test('owner-ul din prefixul titlului', () => {
  assert.deepEqual(ownerDinTitlu('Alex – Pagina nouă'), { owner: 'alex', titlu: 'Pagina nouă' });
  assert.deepEqual(ownerDinTitlu('Andreea: Lista'), { owner: 'andreea', titlu: 'Lista' });
  assert.deepEqual(ownerDinTitlu('Alex + Andreea - Atelier'), { owner: 'alex+andreea', titlu: 'Atelier' });
  assert.deepEqual(ownerDinTitlu('Andreea și Alex: Atelier'), { owner: 'alex+andreea', titlu: 'Atelier' });
  assert.deepEqual(ownerDinTitlu('Alexandru & Andreea — Atelier'), { owner: 'alex+andreea', titlu: 'Atelier' });
  assert.deepEqual(ownerDinTitlu('Alexandra are un card'), { owner: null, titlu: 'Alexandra are un card' });
  assert.deepEqual(ownerDinTitlu('Fără owner'), { owner: null, titlu: 'Fără owner' });
});

function fixtura() {
  const d = fs.mkdtempSync(path.join(os.tmpdir(), 'trello-'));
  const card = (id, name, list, extra = {}) => ({ id: `ari:cloud:trello::card/workspace/w/${id}`, name, list: { name: list }, closed: false,
    due: null, lastActivityAt: '2026-12-01T10:00:00.000Z', members: [], ...extra });
  fs.writeFileSync(path.join(d, 'board-p1.json'), JSON.stringify({ cards: { nodes: [
    card('c01', 'Alex – Ghidul nou', 'Doing', { due: '2026-12-09T09:00:00.000Z' }),
    card('c02', 'Andreea: Lista de invitați', '(Weekly) Priorities'),
    card('c03', 'Idee pentru 2027', 'Backlog', { members: [{ fullName: 'Andreea Test' }, { fullName: 'Alex Test' }] }),
    card('c04', 'Așteaptă răspuns', 'Parked'),
    card('c05', 'Alex + Andreea – Atelierul de test', 'Done'),
    card('c06', 'Raport vechi', 'Done', { lastActivityAt: '2026-11-28T10:00:00.000Z' }),
    card('c07', 'Decizia despre preț', 'Decizii'),
    card('c08', '[DUPLICAT] Ghidul nou', 'Backlog'),
    card('c09', 'Arhivat', 'Doing', { closed: true }),
    card('c10', 'Vezi [schița](https://trello.com/c/xyz) înainte', 'Doing'),
    card('c11', 'Pe o listă nouă', 'Listă nouă'),
  ] } }));
  fs.writeFileSync(path.join(d, 'activ-p1.json'), JSON.stringify({ activities: [
    { type: 'updateCard', date: '2026-12-02T08:00:00.000Z', card: { id: 'ari:cloud:trello::card/workspace/w/c05' }, listAfter: { name: 'Done' } },
    { type: 'updateCard', date: '2026-12-04T08:00:00.000Z', card: { id: 'ari:cloud:trello::card/workspace/w/c05' }, listAfter: { name: 'Done' } },
  ] }));
  return d;
}

test('instantaneul WISE: listele, owner-ul, Done cu data mutării sau ≈, duplicate și arhivate sărite, fără linkuri', () => {
  const { v, note } = instantaneu(BOARDURI.wise, fixtura(), { acum: '2026-12-03T07:31:00+02:00' });
  const c = Object.fromEntries(v.carduri.map((x) => [x.id, x]));
  assert.equal(v.board, 'WISE');
  assert.equal(v.departament, 'the-wise');
  assert.equal(v.public, false);
  assert.equal(v.importat, '2026-12-03T07:31:00+02:00');
  assert.deepEqual([c.c01.stare, c.c01.lucru, c.c01.owner, c.c01.titlu, c.c01.termen], ['action plan', 'în lucru', 'alex', 'Ghidul nou', '2026-12-09']);
  assert.deepEqual([c.c02.stare, c.c02.lucru, c.c02.owner], ['action plan', 'de făcut', 'andreea']);
  assert.deepEqual([c.c03.stare, c.c03.owner], ['mai târziu', 'alex+andreea'], 'owner din membri');
  assert.equal(c.c04.stare, 'în așteptare');
  assert.deepEqual([c.c05.stare, c.c05.owner, c.c05.inchis_la, c.c05.inchis_aprox], ['închis', 'alex+andreea', '2026-12-04', false], 'ultima mutare în Done');
  assert.deepEqual([c.c06.inchis_la, c.c06.inchis_aprox], ['2026-11-28', true], 'fără istoric: ultima activitate, cu ≈');
  assert.equal(c.c07.stare, 'decizie');
  assert.ok(!c.c08 && !c.c09, 'duplicatul și arhivatul nu intră');
  assert.doesNotMatch(c.c10.titlu, /trello\.com/);
  assert.equal(c.c11.stare, 'mai târziu');
  assert.ok(note.some((n) => /lista necunoscută „Listă nouă”/.test(n)));
  assert.ok(note.some((n) => /duplicat/.test(n)));
  // ordinea: Doing, Priorities, Backlog, Parked, Done, Decizii, apoi listele necunoscute; în listă, ordinea de pe board
  assert.deepEqual(v.carduri.map((x) => x.id), ['c01', 'c10', 'c02', 'c03', 'c04', 'c05', 'c06', 'c07', 'c11']);
  assert.ok(!('lucru' in c.c03) && !('inchis_la' in c.c01));
  assert.deepEqual(R.valideazaExterne([v], { departamente: D.citesteDepartamente(EXEMPLU) }), []);
});

test('instantaneul Health: modul personal, P1, sensibil, owner Alex implicit', () => {
  const d = fs.mkdtempSync(path.join(os.tmpdir(), 'trello-h-'));
  fs.writeFileSync(path.join(d, 'board-p1.json'), JSON.stringify({ cards: { nodes: [
    { id: 'h1', name: 'Un obiectiv', list: { name: 'Objectives' }, closed: false, lastActivityAt: '2026-12-01T10:00:00Z' },
    { id: 'h2', name: 'Ceva făcut', list: { name: 'Done' }, closed: false, lastActivityAt: '2026-12-01T10:00:00Z' },
  ] } }));
  const { v } = instantaneu(BOARDURI.health, d, { acum: '2026-12-03T07:31:00+02:00' });
  assert.deepEqual([v.modul, v.arie, v.sensibil, v.departament], ['personal', 'P1', true, undefined]);
  assert.deepEqual(v.carduri.map((x) => [x.stare, x.owner]), [['action plan', 'alex'], ['închis', 'alex']]);
});

test('importa-board scrie instantaneul întreg; --proba nu scrie nimic', () => {
  const f = copie(), tr = fixtura();
  const cli = path.resolve(AICI, '../importa-board.mjs');
  const o = execFileSync('node', [cli, '--board', 'wise', '--trello', tr, '--date', f, '--proba'], { encoding: 'utf8', env: ENV });
  assert.match(o, /WISE: 9 carduri/);
  assert.match(o, /probă: nimic scris/);
  assert.equal(D.citesteJson(path.join(f, 'externe', 'wise.json')).carduri.length, 9, 'exemplul rămâne neatins');
  execFileSync('node', [cli, '--board', 'wise', '--trello', tr, '--date', f], { encoding: 'utf8', env: ENV });
  execFileSync('node', [cli, '--board', 'wise', '--trello', tr, '--date', f], { encoding: 'utf8', env: ENV });
  const w = D.citesteJson(path.join(f, 'externe', 'wise.json'));
  assert.equal(w.carduri.length, 9, 'a doua rulare rescrie, nu adaugă');
  assert.ok(w.carduri.every((c) => c.id.startsWith('c')));
  assert.match(ruleaza(['verifica', '--date', f], ENV), /0 erori/);
});

// ---------- departamente.json: The Wise și Personal ----------

test('valideazaDepartamente: The Wise cu „oameni”, Personal ca modul', () => {
  const echipa = D.citesteEchipa(ENV);
  const dep = D.citesteDepartamente(EXEMPLU);
  const ok = R.valideazaDepartamente(dep, { echipa, iduriPasi: new Set(['e01', 'e02', 'e03', 'e09']) });
  assert.deepEqual(ok.erori, []);
  const rau = structuredClone(dep);
  rau.departamente.push({ id: 'cantina' }, { id: 'personal', oameni: 'Alex' });
  rau.departamente.find((d) => d.id === 'the-wise').ajuta.push('nimeni');
  rau.personal.arii.push({ id: 'P9' }, { id: 'P2' });
  rau.personal.ajuta.push('fantoma');
  const e = R.valideazaDepartamente(rau, { echipa, iduriPasi: new Set(['e01', 'e02', 'e03', 'e09']) }).erori.join('\n');
  assert.match(e, /departamentul cantina nu e o Categorie din ECHIPA\.md .* și nu are „oameni”/);
  assert.match(e, /„ajuta” are un agent necunoscut „nimeni”/);
  assert.match(e, /personal: arie necunoscută „P9”/);
  assert.match(e, /personal: o arie apare de două ori/);
  assert.match(e, /personal: „ajuta” are un agent necunoscut „fantoma”/);
  assert.match(e, /„personal” e un modul, nu un departament/);
  // business-urile și principiile fără număr: atenționări, nu erori
  const b = structuredClone(dep);
  b.departamente.push({ id: 'cuptorul', tip: 'business' });
  b.departamente.find((d) => d.id === 'product').tip = 'firma';
  b.departamente.find((d) => d.id === 'strategy').principii = [{ titlu: 'a', fara_numar: 'da' }, { titlu: 'b', categorie: 3 }, null, { titlu: 'c', fara_numar: false }];
  const v = R.valideazaDepartamente(b, { echipa, iduriPasi: new Set(['e01', 'e02', 'e03', 'e09']) });
  assert.deepEqual(v.erori, []);
  assert.deepEqual(v.avertismente.filter((x) => !ok.avertismente.includes(x)).map((x) => x.replace(/;.*/, '')), [
    'departamentul strategy, principiul 1 din fișier: „fara_numar” trebuie să fie true sau false',
    'departamentul strategy, principiul 2 din fișier: „categorie” trebuie să fie text',
    'departamentul product: „tip” necunoscut ("firma")',
    'departamentul cuptorul: business fără „oameni”',
  ]);
});

// ---------- dest personal: în formatul folderului ----------

test('dest personal, v3 (taskuri/): ca `dest nou`, owner Alex, sensibil pe P1', () => {
  const f = copie();
  assert.match(dest(f, 'personal', 'Programare la control', '--arie', 'P1', '--termen', '2026-12-16'), /T-113/);
  const t = D.citesteJson(D.caleLucru(f, 'T-113'));
  assert.deepEqual([t.tip, t.owner, t.arie, t.stare, t.luna, t.saptamana, t.termen, t.sensibil, t.sursa.canal],
    ['task', 'alex', 'P1', 'de făcut', '2026-12', 'S3', '2026-12-16', true, 'aplicatie']);
  assert.ok(!t.public);
  dest(f, 'personal', 'Fără termen');
  const u = D.citesteJson(D.caleLucru(f, 'T-114'));
  assert.deepEqual([u.arie ?? null, u.luna, u.saptamana, u.termen ?? null, u.sensibil ?? false], [null, '2026-12', 'S1', null, false], 'Administrativ, luna și săptămâna de azi');
  assert.throws(() => dest(f, 'personal', 'x', '--arie', 'R1'), /nu e personală/);
  assert.throws(() => dest(f, 'personal', 'x', '--termen', '16.12'), /AAAA-LL-ZZ/);
  assert.deepEqual(ids(R.actionPlanPersonal(ctx(f), 'ADMIN')), ['T-114']);
});

test('dest personal, formatul vechi (luni/*.json → pasi[]): pNN, săptămâna din termen, sensibil pe P1', () => {
  const f = copie({ vechi: true });
  assert.match(dest(f, 'personal', 'Programare la control', '--arie', 'P1', '--termen', '2026-12-16'), /p01/);
  assert.match(dest(f, 'personal', 'Fără termen'), /p02/);
  const p = D.citesteJson(path.join(f, 'luni', '2026-12.json')).pasi;
  assert.deepEqual(p.at(-2), { id: 'p01', arie: 'P1', saptamana: 'S3', text: 'Programare la control', owner: 'Alex', termen: '2026-12-16',
    stare: 'de făcut', public: false, sensibil: true, sursa: 'aplicatie', adaugat: Z });
  assert.deepEqual([p.at(-1).arie, p.at(-1).saptamana, p.at(-1).termen], [null, 'S1', null]);
});

// ---------- aplicația (dacă e construită): aceleași scrieri, aceleași cifre, exportul fără Personal ----------

const aplicatia = (f, ...a) => execFileSync(APP, a, { encoding: 'utf8', env: { ...ENV, DESTINATIE_DATE: f }, timeout: 60000 }).trim();
function fisiere(d) {
  const out = {};
  for (const x of fs.readdirSync(d, { recursive: true })) {
    const p = path.join(d, x);
    if (fs.statSync(p).isFile()) out[x] = fs.readFileSync(p, 'utf8').replace(/"actualizat": "[^"]*"/g, '"actualizat": "…"');
  }
  return out;
}

test('aplicația scrie la fel ca `dest personal`, în ambele formate (dacă e construită)', (t) => {
  if (!fs.existsSync(APP)) { t.skip('aplicația nu e construită (xcodebuild … build)'); return; }
  for (const vechi of [false, true]) {
    const a = copie({ vechi }), b = copie({ vechi });
    for (const [text, arie, termen] of [['Bilete la concert', 'P3', '2026-12-19'], ['Programare la control', 'P1', null], ['Reînnoit buletinul', null, '2027-01-12']]) {
      dest(a, 'personal', text, ...(arie ? ['--arie', arie] : []), ...(termen ? ['--termen', termen] : []));
      aplicatia(b, '--adauga-personal', text, ...(arie ? ['--arie', arie] : []), ...(termen ? ['--termen', termen] : []));
    }
    assert.deepEqual(fisiere(b), fisiere(a), vechi ? 'formatul vechi' : 'v3');
  }
});

test('bifa din aplicație: v3 ca `dest inchide`; în formatul vechi schimbă doar pasul ei (dacă e construită)', (t) => {
  if (!fs.existsSync(APP)) { t.skip('aplicația nu e construită'); return; }
  const a = copie(), b = copie();
  for (const f of [a, b]) dest(f, 'personal', 'Bilete', '--arie', 'P3');
  dest(a, 'inchide', 'T-113', 'gata', '--cine', 'alex');
  aplicatia(b, '--bifa-personal', 'T-113');
  assert.deepEqual(fisiere(b), fisiere(a));
  dest(a, 'redeschide', 'T-113', '--nota', 'din aplicație', '--cine', 'alex');
  aplicatia(b, '--bifa-personal', 'T-113', '--redeschide');
  assert.deepEqual(fisiere(b), fisiere(a), 'redeschis');

  const v = copie({ vechi: true });
  dest(v, 'personal', 'Bilete', '--arie', 'P3');
  const luna = path.join(v, 'luni', '2026-12.json');
  const inainte = D.citesteJson(luna);
  aplicatia(v, '--bifa-personal', 'p01');
  const dupa = D.citesteJson(luna);
  assert.deepEqual({ ...dupa, pasi: dupa.pasi.slice(0, -1) }, { ...inainte, pasi: inainte.pasi.slice(0, -1) }, 'restul fișierului neatins');
  assert.deepEqual(dupa.pasi.at(-1), { ...inainte.pasi.at(-1), stare: 'gata', gata_la: Z });
  aplicatia(v, '--bifa-personal', 'p01', '--redeschide');
  assert.equal(fs.readFileSync(luna, 'utf8'), JSON.stringify(inainte, null, 2) + '\n', 'redeschis: ca înainte, byte cu byte');
});

test('aplicația dă aceleași cifre ca reguli.mjs pentru The Wise și Personal (dacă e construită)', (t) => {
  if (!fs.existsSync(APP)) { t.skip('aplicația nu e construită'); return; }
  const r = JSON.parse(aplicatia(EXEMPLU, '--departamente-cifre').split('\n').at(-1));
  const c = ctx();
  const g = (o) => Object.fromEntries(Object.entries(o).filter(([, v]) => v.length).map(([m, v]) => [m, ids(v)]));
  for (const a of R.ARII_PERSONAL) {
    assert.deepEqual(r.personal[a], ids(R.actionPlanPersonal(c, a)), a);
    assert.deepEqual(r.inchise_personal[a], g(R.inchisePersonal(c, a, '2026-12')), a);
  }
  for (const d of [...D.citesteDepartamente(EXEMPLU).departamente.map((x) => x.id), 'personal']) {
    assert.deepEqual(r.mai_tarziu[d], ids(R.externeLista(c, d, 'mai târziu')), d);
    assert.deepEqual(r.in_asteptare[d], ids(R.externeLista(c, d, 'în așteptare')), d);
  }
});

test('exportul nu ia nimic personal, nici marcat public (dacă aplicația e construită)', (t) => {
  if (!fs.existsSync(APP)) { t.skip('aplicația nu e construită'); return; }
  const f = copie({ vechi: true });
  const luna = path.join(f, 'luni', '2026-12.json');
  const l = D.citesteJson(luna);
  (l.pasi ??= []).push(
    { id: 'x1', arie: 'P1', saptamana: 'S1', text: 'Pas de sănătate inventat', owner: 'Alex', termen: null, stare: 'de făcut', public: true },
    { id: 'x2', arie: 'P3', saptamana: 'S1', text: 'Pas personal inventat', owner: 'Alex', termen: null, stare: 'de făcut', public: true },
    { id: 'x3', arie: 'R1', saptamana: 'S1', text: 'Pas sensibil inventat', owner: 'Alex', termen: null, stare: 'de făcut', public: true, sensibil: true },
    { id: 'x4', arie: 'R1', saptamana: 'S1', text: 'Pas profesional inventat', owner: 'Alex', termen: null, stare: 'de făcut', public: true },
  );
  D.scrieJsonAtomic(luna, l);
  const cs = D.citesteJson(path.join(f, 'castiguri.json'));
  cs.push({ data: '2026-12-02', arie: 'P2', ce: 'Câștig personal inventat', cine: 'alex', public: true });
  D.scrieJsonAtomic(path.join(f, 'castiguri.json'), cs);
  aplicatia(f, '--exporta');
  const s = fs.readFileSync(path.join(f, 'export', 'cum-ma-organizez.json'), 'utf8');
  const j = JSON.parse(s);
  assert.match(s, /Pas profesional inventat/);
  for (const x of ['Pas de sănătate inventat', 'Pas personal inventat', 'Pas sensibil inventat', 'Câștig personal inventat', 'Mers pe jos']) assert.ok(!s.includes(x), x);
  assert.ok(j.arii.every((a) => !a.id.startsWith('P')));
  assert.ok(j.an.every((a) => !a.personal));
  for (const x of ['Controlul anual', 'Analizele de sânge', 'Pagina de prezentare']) assert.ok(!s.includes(x), `${x}: board-urile nu intră`);
});
