// Drop și „+1 săpt” din ACUM (D-126, completarea din 2026-12-08): `dest renunta`, `dest amana` și aceleași scrieri din aplicație
// (`--drop-acum`, `--amana-acum`), pe ambele formate: v3 (taskuri/) și cel de azi (luni/*.json → pasi[]).

import { test } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import * as A from '../acum.mjs';
import * as D from '../date.mjs';
import * as R from '../reguli.mjs';
import { pasInLucru } from '../migreaza.mjs';
import { APP, EXEMPLU, Z, copie, date, copieV2, dest, aplicatia, ultimaLinie, fisiere } from './acum-exemplu.mjs';

const lucru = (f, id) => D.citesteJson(D.caleLucru(f, id));
const aziJson = (f) => D.citesteJson(path.join(f, 'azi.json'));
const pasV2 = (f, id) => D.citesteJson(path.join(f, 'luni', '2026-12.json')).pasi.find((x) => x.id === id);
const inLista = (f) => A.acum(date(f)).benzi.flatMap((b) => b.elemente.map((e) => e.id));
const bandaLui = (f, id) => A.acum(date(f)).benzi.find((b) => b.elemente.some((e) => e.id === id))?.id ?? null;
const SAPT = D.citesteJson(path.join(EXEMPLU, 'luni', '2026-12.json')).saptamani;

// ---------- regula „+1 săpt” ----------

test('amanare: termenul + 7 (de la azi, dacă a trecut); săptămâna următoare; după ultima, lunea de după; altfel azi + 7', () => {
  // S1 30.11–6.12, S2 7–13, S3 14–20, S4 21–31 (ultima are 11 zile)
  assert.deepEqual(R.amanare({ termen: Z, saptamana: 'S1' }, SAPT, Z), { termen: '2026-12-10', saptamana: 'S2' });
  assert.deepEqual(R.amanare({ termen: '2026-12-01', saptamana: 'S1' }, SAPT, Z), { termen: '2026-12-10', saptamana: 'S2' }, 'întârziat: de la azi');
  assert.deepEqual(R.amanare({ termen: '2026-12-16', saptamana: 'S3' }, SAPT, Z), { termen: '2026-12-23', saptamana: 'S4' });
  assert.deepEqual(R.amanare({ termen: '2026-12-28', saptamana: 'S4' }, SAPT, Z), { termen: '2027-01-04', saptamana: 'S4' }, 'luna următoare: săptămâna rămâne');
  assert.deepEqual(R.amanare({ saptamana: 'S1' }, SAPT, Z), { termen: null, saptamana: 'S2' });
  assert.deepEqual(R.amanare({ saptamana: 'S3' }, SAPT, Z), { termen: null, saptamana: 'S4' });
  assert.deepEqual(R.amanare({ saptamana: 'S4' }, SAPT, Z), { termen: '2027-01-04', saptamana: 'S4' }, 'după ultima: lunea de după, nu 28.12');
  assert.deepEqual(R.amanare({ saptamana: 'S1' }, SAPT, '2026-12-15'), { termen: null, saptamana: 'S4' }, 'săptămâna pasului a trecut: de la cea curentă');
  assert.deepEqual(R.amanare({ saptamana: 'S2' }, SAPT, '2027-01-05'), { termen: '2027-01-12', saptamana: 'S2' }, 'lună trecută: azi + 7');
  assert.deepEqual(R.amanare({}, SAPT, Z), { termen: '2026-12-10', saptamana: 'S2' });
  assert.deepEqual(R.amanare({ saptamana: 'S1' }, SAPT, Z, 14), { termen: null, saptamana: 'S3' });
  assert.equal(R.textAmanare(7, 'alex', { termen: '2026-12-10' }), 'amânat +7 zile de Alex: termen 10.12');
  assert.equal(R.textAmanare(7, 'alex', { termen: null, saptamana: 'S3' }), 'amânat +7 zile de Alex: în S3');
});

// ---------- dest renunta ----------

test('dest renunta (v3) = dest inchide renunțat cu nota „Alex: drop din ACUM”; rândul din azi.json primește lasat', () => {
  const a = copie(), b = copie();
  dest(a, 'renunta', 'e02');
  dest(b, 'inchide', 'e02', 'renunțat', '--nota', 'Alex: drop din ACUM', '--cine', 'alex');
  const fa = fisiere(a), fb = fisiere(b);
  assert.deepEqual(fa['taskuri/e02.json'], fb['taskuri/e02.json']);
  const l = lucru(a, 'e02');
  assert.deepEqual([l.stare, l.inchis.motiv, l.inchis.nota, l.inchis.data, l.jurnal.at(-1).cine], ['închis', 'renunțat', R.NOTA_DROP, Z, 'alex']);
  assert.equal(aziJson(a).randuri[0].lasat, true);
  assert.equal(aziJson(b).randuri[0].lasat, undefined);
  assert.ok(!inLista(a).includes('e02'), 'iese din ACUM');
  assert.ok(inLista(a).includes('azi-3'), 'rândul fără lucru rămâne azi-3 (pozițiile nu se mută)');
  assert.ok(!A.facute(date(a), A.FARA_FILTRU, 'toate').elemente.some((e) => e.id === 'e02'), 'nu intră în vas');
  assert.throws(() => dest(a, 'renunta', 'e02'), /deja închis/);
  // rândul din azi.json fără lucru: doar acolo
  dest(a, 'renunta', 'azi-3');
  assert.equal(aziJson(a).randuri[2].lasat, true);
  assert.ok(!inLista(a).includes('azi-3'));
  assert.throws(() => dest(a, 'renunta', 'azi-9'), /Nu există rândul/);
});

test('dest renunta (formatul de azi): stare „renunțat” + renuntat_la; pasul iese din ACUM și din numărătoare', () => {
  const f = copieV2();
  const inainte = A.acum(date(f)).contoare.toate;
  dest(f, 'renunta', 'd01');
  const p = pasV2(f, 'd01');
  assert.deepEqual([p.stare, p.renuntat_la, p.renuntat_nota], ['renunțat', Z, undefined]);
  assert.equal(aziJson(f).randuri[1].lasat, true);
  const r = A.acum(date(f));
  assert.equal(r.contoare.toate, inainte - 1);
  assert.ok(!inLista(f).includes('d01'));
  assert.ok(!inLista(f).some((id) => id === 'azi-2'), 'rândul legat nu devine rând fără lucru');
  dest(f, 'renunta', 'd04', '--nota', 'nu mai e cazul');
  assert.equal(pasV2(f, 'd04').renuntat_nota, 'nu mai e cazul');
  assert.throws(() => dest(f, 'renunta', 'd07'), /e gata/);
  assert.throws(() => dest(f, 'renunta', 'd99'), /Nu găsesc d99/);
});

// ---------- dest amana ----------

test('dest amana (formatul de azi): termen + 7, săptămâna, fixat șters, amanat + 1; rândul iese din „Azi”', () => {
  const f = copieV2();
  dest(f, 'amana', 'd01');
  let p = pasV2(f, 'd01');
  assert.deepEqual([p.termen, p.saptamana, p.amanat, p.amanat_la], ['2026-12-10', 'S2', 1, Z]);
  assert.equal(aziJson(f).randuri[1].amanat, true);
  assert.equal(bandaLui(f, 'd01'), 'sapt:S2', 'a coborât din Azi în săptămâna 7–11 dec');
  dest(f, 'amana', 'd01');
  p = pasV2(f, 'd01');
  assert.deepEqual([p.termen, p.saptamana, p.amanat], ['2026-12-17', 'S3', 2], 'a doua amânare: contorul crește');
  dest(f, 'amana', 'd05'); // fixat
  p = pasV2(f, 'd05');
  assert.deepEqual([p.termen, p.saptamana, p.fixat], ['2026-12-23', 'S4', undefined]);
  dest(f, 'amana', 'd02'); // întârziat
  assert.equal(pasV2(f, 'd02').termen, '2026-12-10');
  assert.equal(bandaLui(f, 'd02'), 'sapt:S2', 'din „Rămase din urmă” în săptămâna viitoare');
  dest(f, 'amana', 'd12'); // fără termen, ultima săptămână
  assert.deepEqual([pasV2(f, 'd12').termen, pasV2(f, 'd12').saptamana], ['2027-01-04', 'S4']);
  assert.equal(bandaLui(f, 'd12'), 'mai-tarziu', 'în fișierul lunii, banda „Mai târziu”');
  dest(f, 'amana', 'd09', '--zile', '14'); // fără termen, S1
  assert.deepEqual([pasV2(f, 'd09').termen, pasV2(f, 'd09').saptamana], [null, 'S3']);
  assert.throws(() => dest(f, 'amana', 'd07'), /e închis/);
  assert.throws(() => dest(f, 'amana', 'd03', '--zile', '0'), /--zile/);
});

test('dest amana (v3): ca în formatul de azi, cu rând în jurnal și versiunea + 1; pe o idee rămâne „revine peste 14 zile”', () => {
  const f = copie();
  const v0 = lucru(f, 'e02').versiune;
  dest(f, 'amana', 'e02');
  const l = lucru(f, 'e02');
  assert.deepEqual([l.termen, l.saptamana, l.amanat, l.amanat_la, l.versiune], ['2026-12-11', 'S2', 1, Z, v0 + 1]);
  assert.deepEqual(l.jurnal.at(-1), { data: Z, cine: 'alex', text: 'amânat +7 zile de Alex: termen 11.12' });
  assert.equal(aziJson(f).randuri[0].amanat, true);
  assert.notEqual(bandaLui(f, 'e02'), 'azi');
  assert.match(dest(f, 'verifica'), /0 erori/);
  dest(f, 'amana', 'I-002', '--cine', 'tudor');
  assert.equal(lucru(f, 'I-002').revino, '2026-12-17');
});

test('migrarea: un pas renunțat devine închis „renunțat” (cu nota Drop), contorul amânărilor rămâne', () => {
  const l = pasInLucru({ id: 'd01', text: 'x', owner: 'Alex', saptamana: 'S1', stare: 'renunțat', renuntat_la: '2026-12-08', amanat: 2, amanat_la: '2026-12-07' },
    { luna: '2026-12', actualizat: '2026-12-08' }, '2026-12-09');
  assert.deepEqual([l.stare, l.inchis.motiv, l.inchis.nota, l.inchis.data, l.amanat, l.amanat_la], ['închis', 'renunțat', R.NOTA_DROP, '2026-12-08', 2, '2026-12-07']);
  assert.deepEqual(R.valideaza({ ...l, actualizat: 'x' }).erori, []);
});

// ---------- aplicația: aceleași scrieri ca `dest` ----------

test('aplicația: Drop și „+1 săpt” scriu octet cu octet ca `dest renunta` / `dest amana` (v3 și formatul de azi)', (t) => {
  if (!fs.existsSync(APP)) { t.skip('aplicația nu e construită'); return; }
  for (const [nume, fac] of [['v3', copie], ['v2', copieV2]]) {
    const a = fac(), b = fac();
    const ids = nume === 'v3' ? { drop: ['e02', 'T-111', 'azi-3'], amana: ['e08', 'e09', 'T-101', 'e06'] }
      : { drop: ['d03', 'd10', 'azi-3'], amana: ['d01', 'd02', 'd05', 'd12', 'd09', 'd11'] };
    for (const id of ids.drop) {
      dest(a, 'renunta', id);
      assert.match(aplicatia(b, '--drop-acum', id), new RegExp(`${id} lasat`));
      assert.deepEqual(fisiere(b), fisiere(a), `${nume} drop ${id}`);
    }
    for (const id of ids.amana) {
      dest(a, 'amana', id);
      assert.match(aplicatia(b, '--amana-acum', id), new RegExp(`${id} amanat`));
      assert.deepEqual(fisiere(b), fisiere(a), `${nume} amana ${id}`);
    }
    // după scrieri, aplicația și acum.mjs văd aceeași listă
    const sw = ultimaLinie(aplicatia(b, '--acum-cifre'));
    assert.deepEqual(sw.benzi.map((x) => [x.id, x.elemente.map((e) => e.id)]), A.acum(date(a)).benzi.map((x) => [x.id, x.elemente.map((e) => e.id)]), `${nume} lista`);
    assert.deepEqual(sw.contoare, A.acum(date(a)).contoare, `${nume} contoare`);
  }
  // pe board-uri, nimic; „+1 săpt” nu există pe un rând fără lucru
  const c = copie();
  assert.doesNotMatch(aplicatia(c, '--amana-acum', 'azi-3'), /amanat/);
  assert.equal(aziJson(c).randuri[2].amanat, undefined);
});

test('aplicația: anularea pune totul la loc (formatul de azi: octet cu octet; v3: ca `dest redeschide --nota "drop anulat"`)', (t) => {
  if (!fs.existsSync(APP)) { t.skip('aplicația nu e construită'); return; }
  const g = copieV2();
  const luna0 = fs.readFileSync(path.join(g, 'luni', '2026-12.json'), 'utf8'), azi0 = fs.readFileSync(path.join(g, 'azi.json'), 'utf8');
  for (const [k, id] of [['--drop-acum', 'd01'], ['--amana-acum', 'd01'], ['--amana-acum', 'd05'], ['--drop-acum', 'azi-3']]) {
    assert.match(aplicatia(g, k, id, '--anuleaza'), /anulat/);
    assert.equal(fs.readFileSync(path.join(g, 'luni', '2026-12.json'), 'utf8'), luna0, `${k} ${id}: luna ca înainte`);
    assert.equal(fs.readFileSync(path.join(g, 'azi.json'), 'utf8'), azi0, `${k} ${id}: azi.json ca înainte`);
  }
  // v3, Drop: ca dest renunta + dest redeschide --nota "drop anulat" (+ dest stare, dacă starea era alta)
  const a = copie(), b = copie();
  const st = lucru(a, 'e02').stare;
  dest(a, 'renunta', 'e02');
  dest(a, 'redeschide', 'e02', '--nota', 'drop anulat', '--cine', 'alex');
  if (st !== 'de făcut') dest(a, 'stare', 'e02', st, '--cine', 'alex');
  const az = aziJson(a); delete az.randuri[0].lasat; fs.writeFileSync(path.join(a, 'azi.json'), JSON.stringify(az, null, 2) + '\n');
  aplicatia(b, '--drop-acum', 'e02', '--anuleaza');
  assert.deepEqual(fisiere(b), fisiere(a), 'v3 drop anulat');
  // v3, +1 săpt: termenul, săptămâna și contorul de dinainte, cu un rând „amânare anulată”
  const c = copie();
  const l0 = lucru(c, 'e08');
  aplicatia(c, '--amana-acum', 'e08', '--anuleaza');
  const l1 = lucru(c, 'e08');
  assert.deepEqual([l1.termen, l1.saptamana, l1.amanat, l1.amanat_la, l1.fixat], [l0.termen, l0.saptamana, undefined, undefined, l0.fixat]);
  assert.deepEqual(l1.jurnal.slice(-2).map((j) => j.text), ['amânat +7 zile de Alex: termen 13.12', 'amânare anulată']);
  assert.equal(l1.versiune, l0.versiune + 2);
  assert.equal(aziJson(c).randuri[1].amanat, undefined);
});
