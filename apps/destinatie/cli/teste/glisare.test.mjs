// Glisarea cu două degete în „Unul câte unul” (Alex, 2026-12-18: „să pot da swipe fără să trebuiască să apăs pe touchpad”).
// Trackpadul nu se poate simula fără ecran: regulile (GlisareDouaDegete, GlisareUnul.swift) primesc aici secvențe sintetice
// de evenimente prin `--glisare-cifre` și răspund, pe fiecare eveniment, ce face cardul (r) și dacă evenimentul e consumat (c).

import { test } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { execFileSync } from 'node:child_process';
import * as D from '../date.mjs';
import { APP, ENV, REPO, copieV2, aplicatia } from './acum-exemplu.mjs';

/** O glisare: început, `n` schimbări de câte (dx, dy) la 10 ms, sfârșit; apoi, opțional, inerție. */
function glisare(dx, dy, { n = 10, inversat = true, inertie = 0, precis = true, anulat = false } = {}) {
  const ev = (faza, x, y, t) => ({ faza, dx: x, dy: y, t, precis, inversat });
  const s = [ev('incepe', 0, 0, 0)];
  for (let i = 1; i <= n; i++) s.push(ev('schimba', dx, dy, i * 0.01));
  s.push(ev(anulat ? 'anulat' : 'sfarsit', 0, 0, (n + 1) * 0.01));
  for (let i = 0; i < inertie; i++) s.push(ev('inertie', dx, dy, (n + 2 + i) * 0.01));
  return s;
}

test('două degete: peste prag = Gata / Nu acum, sub prag revine, inerția și derularea verticală nu declanșează nimic', (t) => {
  if (!fs.existsSync(APP)) { t.skip('aplicația nu e construită'); return; }
  const secv = [
    glisare(15, 1),                                  // 0: 150 pt spre dreapta → Gata
    glisare(-15, 2, { inertie: 3 }),                 // 1: spre stânga → Nu acum; inerția de după e consumată, fără al doilea rezultat
    glisare(5, 0),                                   // 2: 50 pt, încet (5 pt / 10 ms = 500 pt/s) → revine
    glisare(1, -12),                                 // 3: vertical → derularea merge mai departe (nimic consumat)
    glisare(-15, 0, { inversat: false }),            // 4: fără „natural scrolling”, deltaX negativ = degetele spre dreapta → Gata
    glisare(15, 0, { precis: false }),               // 5: rotița unui mouse → nimic
    glisare(15, 0, { anulat: true }),                // 6: sistemul anulează gestul → revine
    glisare(30, 0, { n: 2 }),                        // 7: scurt și rapid (60 pt la 3000 pt/s) → Gata
    [{ faza: 'fara', dx: 20, dy: 0, t: 0, precis: true, inversat: true }],   // 8: fără fază → nimic
  ];
  const out = JSON.parse(aplicatia(copieV2(), '--glisare-cifre', JSON.stringify(secv)).split('\n').at(-1));
  const final = (i) => out[i].filter((x) => x.r !== 'nimic' && x.r !== 'urmareste').map((x) => x.r);
  assert.deepEqual(final(0), ['dreapta']);
  assert.deepEqual(final(1), ['stanga'], 'un singur rezultat, inerția nu mai declanșează');
  assert.deepEqual(out[1].slice(-3).map((x) => [x.r, x.c]), [['nimic', true], ['nimic', true], ['nimic', true]], 'inerția e consumată');
  assert.deepEqual(final(2), ['revine']);
  assert.deepEqual(final(3), []);
  assert.ok(out[3].every((x) => !x.c), 'mișcarea verticală nu e consumată: „Tot textul” și „Timp” se derulează ca înainte');
  assert.deepEqual(final(4), ['dreapta'], 'direcția e a degetelor, nu a derulării');
  assert.ok(out[5].every((x) => x.r === 'nimic' && !x.c));
  assert.deepEqual(final(6), ['revine']);
  assert.deepEqual(final(7), ['dreapta']);
  assert.deepEqual(out[8], [{ r: 'nimic', c: false }]);
  // cardul urmărește degetele din momentul în care mișcarea e clar orizontală
  assert.equal(out[0][1].r, 'urmareste');
  assert.ok(out[0].slice(1, -1).every((x) => x.r === 'urmareste' && x.c));
});

test('două degete, pe vederea reală (proba live, evenimente scrollWheel sintetice): dreapta pe o decizie = „Ce ai decis?”, stânga = Nu acum scris', (t) => {
  if (!fs.existsSync(APP)) { t.skip('aplicația nu e construită'); return; }
  const f = copieV2();
  const luna = path.join(f, 'luni', '2026-12.json');
  const l = D.citesteJson(luna);
  for (const p of l.pasi) if (p.id === 'd03') p.ce_cere = 'decizie';
  fs.writeFileSync(luna, JSON.stringify(l, null, 2) + '\n');
  const out = execFileSync(APP, [], {
    encoding: 'utf8', timeout: 60000,
    env: { ...ENV, DESTINATIE_DATE: f, DESTINATIE_REPO: REPO, DESTINATIE_PROBA: 'unul-glisare', DESTINATIE_PROBA_CARD: 'd03', DESTINATIE_PROBA_ESC: 'd01' },
  });
  const pasi = Object.fromEntries(out.trim().split('\n').map((r) => JSON.parse(r)).filter((r) => r.pas).map((r) => [r.pas, r]));
  assert.deepEqual([pasi.dreapta.deschisa, pasi.dreapta.id], [true, 'd03']);
  assert.equal(pasi.stanga.nu_acum, 1);
  assert.equal(D.citesteJson(luna).pasi.find((p) => p.id === 'd01').nu_acum, 1);
});
