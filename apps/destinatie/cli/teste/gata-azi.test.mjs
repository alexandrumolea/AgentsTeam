// „gata azi” din antetul „Unul câte unul” numără doar ce a făcut Alex (Alex, 2026-12-18: „Cică gata 15 sau gata 9. Pare că ceva
// nu se calculează corect.”): pașii lui închiși azi și cei la care și-a făcut partea azi (alex_facut), fiecare o dată.
// Pașii închiși azi de agenți rămân în coș (total, echipa), dar nu în contorul lui Alex. Exemplele sunt inventate.

import { test } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import * as A from '../acum.mjs';
import * as D from '../date.mjs';
import { APP, Z, copieV2, date, aplicatia, ultimaLinie } from './acum-exemplu.mjs';

function pregateste() {
  const f = copieV2();
  const u = path.join(f, 'luni', '2026-12.json');
  const l = D.citesteJson(u);
  const pas = (id) => l.pasi.find((p) => p.id === id);
  Object.assign(pas('d01'), { stare: 'gata', gata_la: Z });                          // al lui Alex, închis azi
  Object.assign(pas('d02'), { stare: 'gata', gata_la: Z, owner: 'Tudor' });          // al unui agent, închis azi
  Object.assign(pas('d05'), { stare: 'gata', gata_la: Z, owner: 'Clara' });          // al unui agent, închis azi
  Object.assign(pas('d03'), { alex_facut: Z });                                      // Alex și-a făcut partea azi
  Object.assign(pas('d12'), { stare: 'gata', gata_la: Z, alex_facut: Z });           // partea lui azi, apoi închis de agent azi: o dată
  fs.writeFileSync(u, JSON.stringify(l, null, 2) + '\n');
  return f;
}

test('gata azi (ale_tale): doar ce a făcut Alex, fără pașii închiși de agenți; aceeași cifră în aplicație', (t) => {
  const f = pregateste();
  const r = A.facute(date(f), A.FARA_FILTRU, 'azi');
  const inchise = r.elemente.map((e) => e.id).sort();
  assert.ok(['d01', 'd02', 'd05'].every((id) => inchise.includes(id)), 'coșul are tot ce s-a închis azi');
  assert.equal(r.ale_tale, r.tu + 2, 'al lui Alex închise azi + partea lui pe d03 și d12 (d12 o singură dată)');
  assert.ok(r.ale_tale < r.total + r.deblocate, 'pașii agenților nu intră');
  const ids = new Set([...r.elemente.filter((e) => e.owner === 'alex').map((e) => e.id), 'd03', 'd12']);
  assert.equal(r.ale_tale, ids.size);
  if (!fs.existsSync(APP)) { t.skip('aplicația nu e construită'); return; }
  const sw = ultimaLinie(aplicatia(f, '--facute-cifre', '--perioada', 'azi'));
  assert.equal(sw.ale_tale, r.ale_tale);
});

test('cardul de final: „aici” doar când cifra trecerii diferă de „gata azi”', (t) => {
  if (!fs.existsSync(APP)) { t.skip('aplicația nu e construită'); return; }
  const f = copieV2();
  assert.equal(aplicatia(f, '--terminat-texte', '9,9').split('\n').at(-1), 'Ai trecut prin tot. Ai terminat 9.|Gata: 9');
  assert.equal(aplicatia(f, '--terminat-texte', '9,11').split('\n').at(-1), 'Ai trecut prin tot. Ai terminat 9 aici.|Gata aici: 9');
});
