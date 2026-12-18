// „Nu acum” din „Unul câte unul” (Alex, 2026-12-18: „înregistrează-l, dar reprioritizează-l”): scrierea (`dest nu-acum`,
// la fel în aplicație, cu ⌘Z) și ordinea din pachet (azi iese; de mâine coboară în banda lui). Pașii de aici sunt inventați.

import { test } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import * as A from '../acum.mjs';
import * as D from '../date.mjs';
import * as R from '../reguli.mjs';
import { APP, Z, copie, copieV2, date, dest, aplicatia, fisiere } from './acum-exemplu.mjs';

const IERI = '2026-12-02';
const luna = (f) => path.join(f, 'luni', '2026-12.json');
const pasV2 = (f, id) => D.citesteJson(luna(f)).pasi.find((x) => x.id === id);
const lucru = (f, id) => D.citesteJson(D.caleLucru(f, id));
const aziJson = (f) => D.citesteJson(path.join(f, 'azi.json'));
/** Pune câmpuri pe pașii din fișierul lunii (formatul de azi). */
function pune(f, c) {
  const l = D.citesteJson(luna(f));
  for (const [id, x] of Object.entries(c)) Object.assign(l.pasi.find((p) => p.id === id), x);
  fs.writeFileSync(luna(f), JSON.stringify(l, null, 2) + '\n');
}
const ids = (f, ce = 'profesional') => A.pachet(date(f), { ce }).map((e) => e.id);

test('pachetul: „Nu acum” de azi iese; de mâine coboară în banda lui, cu atât mai jos cu cât are mai multe', () => {
  const f = copieV2();
  assert.deepEqual(ids(f), ['d03', 'd01', 'd02', 'd05', 'd12'], 'fără „Nu acum”: ordinea din ACUM');
  assert.deepEqual(ids(f, 'personal'), ['azi-3', 'd10', 'd09']);
  pune(f, { d03: { nu_acum: 1, nu_acum_la: IERI }, d10: { nu_acum: 1, nu_acum_la: IERI } });
  assert.deepEqual(ids(f), ['d01', 'd03', 'd02', 'd05', 'd12'], 'd03 coboară după d01, dar rămâne în banda „Azi”');
  assert.deepEqual(ids(f, 'personal'), ['azi-3', 'd09', 'd10']);
  pune(f, { d09: { nu_acum: 3, nu_acum_la: IERI } });
  assert.deepEqual(ids(f, 'personal'), ['azi-3', 'd10', 'd09'], 'mai multe „Nu acum” = mai jos');
  pune(f, { d02: { nu_acum: 1, nu_acum_la: Z } });
  assert.ok(!ids(f).includes('d02'), 'azi: iese din pachet');
  // excepțiile: termenul de azi (d01) și pașii fixați (d05) nu coboară
  pune(f, { d01: { nu_acum: 4, nu_acum_la: IERI }, d03: { nu_acum: null, nu_acum_la: null } });
  assert.deepEqual(ids(f).slice(0, 2), ['d03', 'd01'], 'd01 are termen azi: rămâne pe locul lui din ACUM');
  assert.equal(R.penalizareNuAcum({ termen: '2026-12-01', nu_acum: 5 }, Z), 0, 'termen depășit');
  assert.equal(R.penalizareNuAcum({ fixat: '2026-12-05', nu_acum: 5 }, Z), 0, 'fixat');
  assert.equal(R.penalizareNuAcum({ fixat: '2026-12-01', nu_acum: 5 }, Z), 5, 'fixat expirat');
  // ordinea din lista ACUM rămâne cea de dinainte
  const benzi = (g) => A.acum(date(g)).benzi.map((b) => [b.id, b.elemente.map((e) => e.id)]);
  assert.deepEqual(benzi(f), benzi(copieV2()));
  assert.equal(A.pachet(date(f)).find((e) => e.id === 'd01').card.nu_acum, 4, 'cardul știe de câte ori');
});

test('dest nu-acum: contorul și ziua pe pas, pe lucru (cu jurnal) și pe rândul din azi.json; dest verifica le acceptă', () => {
  const f = copieV2();
  assert.match(dest(f, 'nu-acum', 'd02'), /d02: nu acum \(o dată, ultima 2026-12-03\)/);
  dest(f, 'nu-acum', 'd02');
  assert.deepEqual([pasV2(f, 'd02').nu_acum, pasV2(f, 'd02').nu_acum_la], [2, Z]);
  dest(f, 'nu-acum', 'azi-3');
  assert.deepEqual([aziJson(f).randuri[2].nu_acum, aziJson(f).randuri[2].nu_acum_la], [1, Z]);
  assert.throws(() => dest(f, 'nu-acum', 'd07'), /închis/);
  assert.match(dest(f, 'nu-acum'), /d02 +de 2 ori, ultima 2026-12-03/);
  assert.deepEqual(JSON.parse(dest(f, 'nu-acum', '--json')).map((x) => [x.id, x.nu_acum]), [['d02', 2], ['azi-3', 1]]);
  assert.match(dest(f, 'nu-acum', '--de-la', '2026-12-04'), /Niciun pas/);
  const g = copie();
  const v0 = lucru(g, 'e02').versiune;
  dest(g, 'nu-acum', 'e02'); dest(g, 'nu-acum', 'e02');
  const l = lucru(g, 'e02');
  assert.deepEqual([l.nu_acum, l.nu_acum_la, l.versiune], [2, Z, v0 + 2]);
  assert.deepEqual(l.jurnal.slice(-2).map((j) => j.text), ['„Nu acum” din Unul câte unul', '„Nu acum” din Unul câte unul (a 2-a oară)']);
  assert.match(dest(g, 'verifica'), /0 erori/);
});

test('aplicația: „Nu acum” scrie octet cu octet ca `dest nu-acum`, iar ⌘Z pune totul la loc', (t) => {
  if (!fs.existsSync(APP)) { t.skip('aplicația nu e construită'); return; }
  for (const [nume, fac, lista] of [['v3', copie, ['e02', 'e02', 'azi-3']], ['v2', copieV2, ['d02', 'd02', 'd09', 'azi-3']]]) {
    const a = fac(), b = fac();
    for (const id of lista) {
      dest(a, 'nu-acum', id);
      assert.match(aplicatia(b, '--nu-acum-unul', id), new RegExp(`${id} nu-acum`));
      assert.deepEqual(fisiere(b), fisiere(a), `${nume} nu-acum ${id}`);
    }
    // pachetul e la fel în aplicație și în JS după scrieri (azi ies; contorul e pe card)
    const js = A.pachet(date(a), { ce: 'toate' }).map((e) => [e.id, e.card.nu_acum]);
    const ap = JSON.parse(aplicatia(b, '--pachet-cifre', '--ce', 'toate')).map((e) => [e.id, e.nu_acum]);
    assert.deepEqual(ap, js, `${nume} pachet`);
    // ⌘Z
    for (const id of lista.slice(0, 1).concat(lista.at(-1))) {
      const c = fac();
      const inainte = fisiere(c);
      assert.match(aplicatia(c, '--nu-acum-unul', id, '--anuleaza'), / nu-acum anulat/);
      const dupa = fisiere(c);
      // v3: lucrul își păstrează versiunea nouă (ca orice scriere); restul e la loc
      const fara = (x) => Object.fromEntries(Object.entries(x).map(([k, v]) => [k, String(v).replace(/"(versiune|actualizat)": ("[^"]*"|\d+)/g, '')]));
      assert.deepEqual(fara(dupa), fara(inainte), `${nume} anulare ${id}`);
    }
  }
});
