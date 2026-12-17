// Sportul zilei în „Pe farfurie” (spec-punctaj-nutritie.md, secțiunea 8; 2026-12-17).
// Ținta de calorii = tinte.kcal + suma kcal din sport; ținta de saturate nu se schimbă. Zilele sunt inventate.
// Cele două bare pe zi din săptămână (secțiunea 9; 2026-12-17): calorii fără plafon și saturate, în puncte.
// Rulează aplicația construită (`--nutritie-cifre`; alt build: DESTINATIE_APP=<…/Contents/MacOS/Destinatie>); dacă nu e construită, testele se sar.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { execFileSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';

const AICI = path.dirname(fileURLToPath(import.meta.url));
const EXEMPLU = path.resolve(AICI, '../../date-exemplu');
const APP = process.env.DESTINATIE_APP || path.resolve(AICI, '../../build/Build/Products/Release/Destinatie.app/Contents/MacOS/Destinatie');
const ENV = { ...process.env, DESTINATIE_AZI: '2027-01-10', DEST_FARA_PANOURI: '1', DEST_FARA_GIT: '' };

const mese = (kcal, saturate) => [{ nume: 'Prânz', alimente: [{ nume: 'Ceva inventat', kcal, saturate }] }];
const ZILE = {
  '2027-01-04': { tinte: { kcal: 2300, saturate: 16 }, mese: mese(2025, 10) },
  '2027-01-05': { tinte: { kcal: 2300, saturate: 16 }, sport: [{ nume: 'alergare', kcal: 400 }], mese: mese(2025, 10) },
  '2027-01-06': {
    tinte: { kcal: 2300, saturate: 16 },
    sport: [{ nume: 'alergare', kcal: 400 }, { nume: 'sală', kcal: 300 }, { nume: 'bicicletă', kcal: 200 }],
    mese: mese(2500, 12),
  },
  '2027-01-07': {
    tinte: { kcal: 2300, saturate: 16 },
    sport: [{ nume: 'fără kcal' }, { nume: 'zero', kcal: 0 }, { nume: 'negativ', kcal: -50 }],
    mese: mese(2025, 10),
  },
  '2027-01-08': { tinte: { kcal: 2300, saturate: 16 }, sport: [{ nume: 'alergare', kcal: 400 }], mese: mese(2900, 18) },
  '2027-01-09': { tinte: { saturate: 16 }, sport: [{ nume: 'alergare', kcal: 400 }], mese: mese(2025, 10) },
};
// Spec 9, separat de zilele de mai sus. 2027-01-10 e „azi” (DESTINATIE_AZI).
const ZILE_BARE = {
  '2027-01-01': { tinte: { kcal: 2300, saturate: 16 }, mese: mese(1500, 13.5) },                                   // sub ambele
  '2027-01-02': { tinte: { kcal: 2300, saturate: 16 }, mese: mese(2900, 18) },                                     // peste ambele
  '2027-01-03': { tinte: { kcal: 2300, saturate: 16 }, sport: [{ nume: 'alergare', kcal: 400 }], mese: mese(1900, 18) }, // exemplul din spec
  '2027-01-10': { tinte: { kcal: 2300, saturate: 16 }, mese: mese(1096, 4) },                                      // azi, până acum
  '2026-12-29': { tinte: { kcal: 2300, saturate: 16 }, mese: mese(2300, 16) },                                     // exact la țintă
  '2026-12-30': { tinte: { kcal: 2300, saturate: 16 }, mese: [{ nume: 'Prânz', alimente: [] }] },                   // fără date
  '2026-12-31': { mese: mese(1800, 10) },                                                                           // fără ținte
};

function cifre() {
  const d = fs.mkdtempSync(path.join(os.tmpdir(), 'dest-nutritie-'));
  fs.cpSync(EXEMPLU, d, { recursive: true, filter: (s) => !s.includes(`${path.sep}export`) });
  for (const [data, z] of Object.entries({ ...ZILE, ...ZILE_BARE })) {
    fs.writeFileSync(path.join(d, 'nutritie', 'zile', `${data}.json`), JSON.stringify({ data, ...z }, null, 2));
  }
  const out = execFileSync(APP, ['--nutritie-cifre'], { encoding: 'utf8', env: { ...ENV, DESTINATIE_DATE: d }, timeout: 60000 });
  return Object.fromEntries(JSON.parse(out.trim().split('\n').at(-1)).map((z) => [z.data, z]));
}
// Regula Simonei (2026-12-16), ca în genereaza.mjs: rotunjit ca Math.round.
const punctaj = (ts, s, tk, k) => Math.round((ts - s) + Math.min((tk - k) / 100, 3));

let R;
const pregatit = (t) => {
  if (!fs.existsSync(APP)) { t.skip('aplicația nu e construită (xcodebuild … build)'); return false; }
  R ??= cifre();
  return true;
};

test('zi fără sport: ținta și punctajul rămân ca înainte, fără rând nou', (t) => {
  if (!pregatit(t)) return;
  const z = R['2027-01-04'];
  assert.equal(z.tinta_kcal, 2300);
  assert.equal(z.kcal_sport, 0);
  assert.equal(z.punctaj, punctaj(16, 10, 2300, 2025));
  assert.equal(z.rand_sport, undefined);
  assert.equal(z.accesibilitate, undefined);
});

test('zilele din date-exemplu (fără sport, în afară de una) au ținta din fișier', (t) => {
  if (!pregatit(t)) return;
  for (const f of fs.readdirSync(path.join(EXEMPLU, 'nutritie', 'zile'))) {
    const j = JSON.parse(fs.readFileSync(path.join(EXEMPLU, 'nutritie', 'zile', f), 'utf8'));
    const sport = (j.sport ?? []).filter((x) => x.kcal > 0).reduce((a, x) => a + x.kcal, 0);
    assert.equal(R[j.data].tinta_kcal, (j.tinte?.kcal ?? 0) + (j.tinte?.kcal ? sport : 0), j.data);
  }
});

test('zi cu un sport: ținta mărită, punctajul cu ea, rândul „2.300 + 400 alergare”', (t) => {
  if (!pregatit(t)) return;
  const z = R['2027-01-05'];
  assert.equal(z.tinta_kcal_baza, 2300);
  assert.equal(z.kcal_sport, 400);
  assert.equal(z.tinta_kcal, 2700);
  assert.equal(z.punctaj, punctaj(16, 10, 2700, 2025));
  assert.equal(z.rand_sport, '2.300 + 400 alergare');
  assert.equal(z.accesibilitate, 'Calorii: 2.025 din 2.700. Ținta de bază 2.300, plus 400 din alergare.');
});

test('zi cu 3 sporturi: „+ 900 sport”, iar VoiceOver le citește pe toate', (t) => {
  if (!pregatit(t)) return;
  const z = R['2027-01-06'];
  assert.equal(z.tinta_kcal, 3200);
  assert.equal(z.punctaj, punctaj(16, 12, 3200, 2500));
  assert.equal(z.rand_sport, '2.300 + 900 sport');
  assert.equal(z.accesibilitate, 'Calorii: 2.500 din 3.200. Ținta de bază 2.300, plus 400 din alergare, 300 din sală și 200 din bicicletă.');
});

test('intrările fără kcal sau cu kcal ≤ 0 se ignoră: totul ca fără sport', (t) => {
  if (!pregatit(t)) return;
  const z = R['2027-01-07'], fara = R['2027-01-04'];
  assert.equal(z.tinta_kcal, 2300);
  assert.equal(z.kcal_sport, 0);
  assert.equal(z.punctaj, fara.punctaj);
  assert.equal(z.rand_sport, undefined);
  assert.equal(z.accesibilitate, undefined);
});

test('peste ținta mărită: punctajul socotit față de ea', (t) => {
  if (!pregatit(t)) return;
  const z = R['2027-01-08'];
  assert.equal(z.tinta_kcal, 2700);
  assert.equal(z.punctaj, punctaj(16, 18, 2700, 2900));
});

test('fără tinte.kcal, sportul nu schimbă nimic', (t) => {
  if (!pregatit(t)) return;
  const z = R['2027-01-09'];
  assert.equal(z.tinta_kcal, 0);
  assert.equal(z.kcal_sport, 0);
  assert.equal(z.punctaj, undefined);
  assert.equal(z.rand_sport, undefined);
});

// ——— Spec 9: două bare pe zi ———
const aprox = (a, b, m) => assert.ok(Math.abs(a - b) < 1e-9, `${m}: ${a} ≠ ${b}`);

test('bare: zi sub ambele ținte, ambele pozitive (în sus, albastre)', (t) => {
  if (!pregatit(t)) return;
  const z = R['2027-01-01'];
  aprox(z.bara_kcal, 8, 'kcal');
  aprox(z.bara_sat, 2.5, 'sat');
  assert.equal(z.bare_help, 'Calorii: 800 sub țintă · Saturate: 2,5 g sub țintă');
});

test('bare: zi peste ambele ținte, ambele negative (în jos, roșii)', (t) => {
  if (!pregatit(t)) return;
  const z = R['2027-01-02'];
  aprox(z.bara_kcal, -6, 'kcal');
  aprox(z.bara_sat, -2, 'sat');
  assert.equal(z.punctaj, -8);
  assert.equal(z.bare_help, 'Calorii: 600 peste țintă · Saturate: 2 g peste țintă');
});

test('bare: zi cu sport, caloriile fără plafon față de ținta mărită; partea plină adunată = punctajul', (t) => {
  if (!pregatit(t)) return;
  const z = R['2027-01-03'];
  assert.equal(z.tinta_kcal, 2700);
  aprox(z.bara_kcal, 8, 'kcal (3 plin + 5 stins)');
  aprox(z.bara_sat, -2, 'sat');
  assert.equal(z.punctaj, 1);
  assert.equal(Math.round(Math.min(z.bara_kcal, 3) + z.bara_sat), z.punctaj);
  assert.equal(z.bare_help, 'Calorii: 800 sub țintă · Saturate: 2 g peste țintă');
});

test('bare: ziua de azi are bare cu ce e notat până acum; kcal rotunjite la 10', (t) => {
  if (!pregatit(t)) return;
  const z = R['2027-01-10'];
  assert.equal(z.punctaj, punctaj(16, 4, 2300, 1096));
  aprox(z.bara_kcal, 12.04, 'kcal');
  aprox(z.bara_sat, 12, 'sat');
  assert.equal(z.bare_help, 'Calorii: 1.200 sub țintă · Saturate: 12 g sub țintă');
});

test('bare: exact la țintă = „la țintă”, valori 0', (t) => {
  if (!pregatit(t)) return;
  const z = R['2026-12-29'];
  assert.equal(z.punctaj, 0);
  aprox(z.bara_kcal, 0, 'kcal');
  aprox(z.bara_sat, 0, 'sat');
  assert.equal(z.bare_help, 'Calorii: la țintă · Saturate: la țintă');
});

test('bare: zi fără date sau fără ținte = fără bare (doar „·”)', (t) => {
  if (!pregatit(t)) return;
  for (const d of ['2026-12-30', '2026-12-31']) {
    const z = R[d];
    assert.equal(z.punctaj, undefined, d);
    assert.equal(z.bara_kcal, undefined, d);
    assert.equal(z.bara_sat, undefined, d);
    assert.equal(z.bare_help, undefined, d);
  }
  assert.equal(R['2027-01-11'], undefined);
});

test('bare: regula pe toate zilele din test, ca în spec (kcal fără plafon, sat = ținta − total)', (t) => {
  if (!pregatit(t)) return;
  for (const z of Object.values(R)) {
    if (z.punctaj === undefined) { assert.equal(z.bara_kcal, undefined, z.data); continue; }
    aprox(z.bara_kcal, (z.tinta_kcal - z.total_kcal) / 100, z.data);
  }
});
