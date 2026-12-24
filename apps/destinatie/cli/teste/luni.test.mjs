// Lunile vechi (Alex, 2026-12-24): ‹ › din calendarul Obiceiurilor și din „Sport”, anul la nevoie, bifa într-o lună veche.
// Datele sunt inventate, pe copii temporare ale lui date-exemplu. Regulile stau în Destinatie/Luni.swift și Sala.swift (`vedere`);
// aplicația le scrie ca JSON: `--obiceiuri-luna-cifre [--luna-obiceiuri AAAA-LL]`, `--sala-luna-cifre [--luna-sala AAAA-LL]`.
// Alt build: DESTINATIE_APP=<…/Contents/MacOS/Destinatie>. Dacă aplicația nu e construită, testele se sar.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { execFileSync } from 'node:child_process';
import { APP, ENV, REPO, copie, fisiere } from './acum-exemplu.mjs';

const skip = fs.existsSync(APP) ? false : 'aplicația nu e construită';
const AZI = '2026-12-24';
const ruleaza = (f, azi, ...a) => execFileSync(APP, a, { encoding: 'utf8', timeout: 60000,
  env: { ...ENV, DESTINATIE_DATE: f, DESTINATIE_REPO: REPO, DESTINATIE_AZI: azi } }).trim();
const json = (...a) => JSON.parse(ruleaza(...a).split('\n').at(-1));

/** Obiceiurile: `luni` = { 'AAAA-LL': zile }; fișierul din exemplu (2026-12) se scoate. */
function cuObiceiuri(luni) {
  const f = copie();
  const d = path.join(f, 'obiceiuri');
  fs.rmSync(d, { recursive: true });
  fs.mkdirSync(d);
  for (const [luna, zile] of Object.entries(luni)) {
    fs.writeFileSync(path.join(d, `${luna}.json`), JSON.stringify({ luna, public: false, zile, pauze: [] }, null, 2) + '\n');
  }
  return f;
}
const obiceiuri = (f, luna, azi = AZI) => json(f, azi, '--obiceiuri-luna-cifre', ...(luna ? ['--luna-obiceiuri', luna] : []));

function cuSala(zile) {
  const f = copie();
  fs.writeFileSync(path.join(f, 'sala', 'antrenamente.json'), JSON.stringify({ antrenamente: zile.map((data) => ({ data, ce: 'Ceva inventat' })) }));
  return f;
}
const sala = (f, luna, azi = AZI, ...a) => json(f, azi, '--sala-luna-cifre', ...(luna ? ['--luna-sala', luna] : []), ...a);

const LUNI = { // 2025-09: fișier fără bife (zile goale și o zi cu lista goală); 2025-12 și 2026-01 lipsesc
  '2025-09': {}, '2025-10': { '2025-10-05': [] }, '2025-11': { '2025-11-03': ['o1'], '2025-11-12': ['o2'] },
  '2026-02': { '2026-02-10': ['o1'] }, '2026-12': { '2026-12-01': ['o1'] },
};

test('Obiceiuri: capetele. Prima lună = prima cu o bifă (fișierele goale nu se numără), ultima = luna curentă', { skip }, () => {
  const f = cuObiceiuri(LUNI);
  const acum = obiceiuri(f);
  assert.equal(acum.luna, '2026-12');
  assert.equal(acum.titlu, 'Decembrie');
  assert.deepEqual([acum.navigare.prima, acum.navigare.ultima], ['2025-11', '2026-12']);
  assert.equal(acum.navigare.inainte.help, 'Luna de dinainte: Noiembrie');
  assert.equal(acum.navigare.dupa.help, undefined, 'dreapta e stinsă');
  assert.equal(acum.navigare.dupa.capat, 'Ești la luna curentă');
  assert.equal(acum.navigare.azi, undefined, '„Azi” nu apare pe luna curentă');
  const prima = obiceiuri(f, '2025-11');
  assert.equal(prima.navigare.inainte.help, undefined, 'stânga e stinsă');
  assert.equal(prima.navigare.inainte.capat, 'Aici încep bifele');
  assert.equal(prima.navigare.azi, 'Înapoi la luna curentă');
  assert.deepEqual([prima.navigare.inainte.eticheta, prima.navigare.dupa.eticheta], ['Luna de dinainte', 'Luna următoare']);
});

test('Obiceiuri: din lună în lună, inclusiv prin lunile goale și peste decembrie–ianuarie; anul doar când nu e cel de azi', { skip }, () => {
  const f = cuObiceiuri(LUNI);
  const drum = [];
  let l;
  for (let i = 0; i < 20; i++) {
    const r = obiceiuri(f, l, '2026-03-15');
    drum.push(r);
    if (!r.navigare.inainte.luna) break;
    l = r.navigare.inainte.luna;
  }
  assert.deepEqual(drum.map((r) => r.luna), ['2026-03', '2026-02', '2026-01', '2025-12', '2025-11']);
  assert.deepEqual(drum.slice(-3).map((r) => r.titlu), ['Ianuarie', 'Decembrie 2025', 'Noiembrie 2025']);
  assert.equal(drum.at(-3).navigare.inainte.help, 'Luna de dinainte: Decembrie 2025');
  assert.equal(drum.at(-2).navigare.dupa.help, 'Luna următoare: Ianuarie');
  assert.equal(drum.at(-2).bife, 0, 'luna goală se vede');
  // și înapoi: fiecare săgeată din dreapta duce la luna de unde am venit
  for (let i = 1; i < drum.length; i++) assert.equal(drum[i].navigare.dupa.luna, drum[i - 1].luna);
});

test('Obiceiuri: fără nicio bifă, ambele săgeți sunt stinse; la schimbarea lunii, nil = luna nouă', { skip }, () => {
  const gol = obiceiuri(cuObiceiuri({ '2026-10': {}, '2026-12': {} }));
  assert.equal(gol.navigare.prima, undefined);
  assert.equal(gol.navigare.inainte.help, undefined);
  assert.equal(gol.navigare.dupa.help, undefined);
  const ianuarie = obiceiuri(cuObiceiuri(LUNI), undefined, '2027-01-01');
  assert.equal(ianuarie.titlu, 'Ianuarie');
  assert.equal(ianuarie.navigare.inainte.help, 'Luna de dinainte: Decembrie 2026');
  assert.equal(ianuarie.navigare.azi, undefined);
});

test('bifa într-o lună dintr-un an trecut scrie doar în fișierul acelei luni; a doua bifă o scoate', { skip }, () => {
  const f = cuObiceiuri(LUNI);
  const u = path.join('obiceiuri', '2025-11.json');
  const inainte = fisiere(f);
  ruleaza(f, AZI, '--bifa-obicei', 'o3', '--zi', '2025-11-12');
  const dupa = fisiere(f);
  assert.deepEqual(JSON.parse(dupa[u]).zile, { '2025-11-03': ['o1'], '2025-11-12': ['o2', 'o3'] });
  assert.deepEqual({ ...dupa, [u]: 0 }, { ...inainte, [u]: 0 }, 'restul: aceleași fișiere, octet cu octet');
  ruleaza(f, AZI, '--bifa-obicei', 'o3', '--zi', '2025-11-12');
  const scos = fisiere(f);
  assert.deepEqual(JSON.parse(scos[u]), JSON.parse(inainte[u]));
  assert.deepEqual({ ...scos, [u]: 0 }, { ...inainte, [u]: 0 });
  // o lună goală dintre ele: i se creează fișierul, iar celelalte rămân
  ruleaza(f, AZI, '--bifa-obicei', 'o1', '--zi', '2025-12-31');
  const nou = fisiere(f), c = path.join('obiceiuri', '2025-12.json');
  assert.deepEqual(JSON.parse(nou[c]), { luna: '2025-12', public: false, zile: { '2025-12-31': ['o1'] }, pauze: [] });
  delete nou[c];
  assert.deepEqual(nou, scos);
});

// 2025-08, 2025-10, 2025-12 și 2026-02 … 2026-10: fără antrenamente. 2025-09-29 (luni) e în săptămâna 29.09 – 05.10; 2026-11-30 e luni.
const SALA = ['2025-07-31', '2025-09-01', '2025-09-28', '2025-09-29', '2025-09-30', '2025-11-02', '2026-01-01', '2026-01-04',
  '2026-11-02', '2026-11-28', '2026-11-29', '2026-11-30', '2026-12-01', '2026-12-22', '2026-12-31'];

test('Sport: săgețile sar peste lunile fără antrenamente, până la început și înapoi la vederea implicită', { skip }, () => {
  const f = cuSala(SALA);
  const drum = [sala(f)];
  while (drum.at(-1).navigare.inainte.luna && drum.length < 20) drum.push(sala(f, drum.at(-1).navigare.inainte.luna));
  assert.deepEqual(drum.map((r) => r.luna ?? null), [null, '2026-11', '2026-01', '2025-11', '2025-09', '2025-07']);
  for (let i = 1; i < drum.length; i++) assert.equal(drum[i].navigare.dupa.luna, drum[i - 1].luna);
  assert.deepEqual(drum.map((r) => r.navigare.inainte.help ?? null), ['Antrenamentele din noiembrie', 'Antrenamentele din ianuarie',
    'Antrenamentele din noiembrie 2025', 'Antrenamentele din septembrie 2025', 'Antrenamentele din iulie 2025', null]);
  assert.equal(drum.at(-1).navigare.inainte.capat, 'Aici începe istoricul');
  // ultimul pas spre dreapta: vederea implicită
  assert.deepEqual([drum[1].navigare.dupa.help, drum[1].navigare.dupa.eticheta, drum[1].navigare.azi],
    ['Ultimele antrenamente', 'Ultimele antrenamente', 'Ultimele antrenamente']);
  assert.equal(drum[2].navigare.dupa.eticheta, 'Luna următoare cu antrenamente');
  assert.deepEqual([drum[0].navigare.dupa.help, drum[0].navigare.dupa.capat, drum[0].navigare.azi], [undefined, 'Ești la zi', undefined]);
});

test('Sport: vederea implicită rămâne cum era (propoziția, ultimele 5, „încă N”); o lună goală sau curentă = implicit', { skip }, () => {
  const f = cuSala(SALA);
  const r = sala(f);
  assert.equal(r.titlu, '2 antrenamente în decembrie.');
  assert.equal(r.ultimul, 'ultimul acum 2 zile');
  assert.equal(r.buton, true);
  assert.deepEqual(r.saptamani.flatMap((s) => s.zile), ['2026-12-22', '2026-12-01', '2026-11-30', '2026-11-29', '2026-11-28']);
  assert.equal(r.saptamani[0].titlu, 'Săptămâna asta · 21 – 27 decembrie');
  assert.equal(r.saptamani[1].titlu, '30 noiembrie – 6 decembrie');
  for (const l of ['2025-08', '2026-12']) assert.deepEqual(sala(f, l), r);
});

test('Sport, o lună veche: toate antrenamentele, săptămânile tăiate la lună, suma lor = titlul', { skip }, () => {
  const f = cuSala(SALA);
  const sep = sala(f, '2025-09');
  assert.equal(sep.titlu, '4 antrenamente în septembrie 2025.');
  assert.equal(sep.ultimul, undefined);
  assert.equal(sep.buton, false);
  assert.deepEqual(sep.saptamani.map((s) => [s.titlu, s.n]), [['29 – 30 septembrie', 2], ['22 – 28 septembrie', 1], ['1 – 7 septembrie', 1]]);
  const noi = sala(f, '2026-11');
  assert.equal(noi.titlu, '4 antrenamente în noiembrie.');
  assert.deepEqual(noi.saptamani.map((s) => [s.titlu, s.n]), [['30 noiembrie', 1], ['23 – 29 noiembrie', 2], ['2 – 8 noiembrie', 1]]);
  assert.equal(sala(f, '2025-07').titlu, '1 antrenament în iulie 2025.');
  // decembrie–ianuarie: săptămâna 29.12.2025 – 04.01.2026, tăiată la ianuarie
  assert.deepEqual(sala(f, '2026-01').saptamani.map((s) => [s.titlu, s.n]), [['1 – 4 ianuarie', 2]]);
  for (const l of ['2025-07', '2025-09', '2025-11', '2026-01', '2026-11']) {
    const r = sala(f, l);
    const n = SALA.filter((d) => d.startsWith(l)).length;
    assert.equal(r.saptamani.reduce((s, x) => s + x.n, 0), n);
    assert.equal(r.saptamani.flatMap((x) => x.zile).length, n);
    assert.match(r.titlu, new RegExp(`^${n} `));
  }
});
