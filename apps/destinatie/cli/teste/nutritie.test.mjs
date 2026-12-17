// Sportul zilei în „Pe farfurie” (spec-punctaj-nutritie.md, secțiunea 8; 2026-12-17).
// Ținta de calorii = tinte.kcal + suma kcal din sport; ținta de saturate nu se schimbă. Zilele sunt inventate.
// Rulează aplicația construită (`--nutritie-cifre`); dacă nu e construită, testele se sar.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { execFileSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';

const AICI = path.dirname(fileURLToPath(import.meta.url));
const EXEMPLU = path.resolve(AICI, '../../date-exemplu');
const APP = path.resolve(AICI, '../../build/Build/Products/Release/Destinatie.app/Contents/MacOS/Destinatie');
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

function cifre() {
  const d = fs.mkdtempSync(path.join(os.tmpdir(), 'dest-nutritie-'));
  fs.cpSync(EXEMPLU, d, { recursive: true, filter: (s) => !s.includes(`${path.sep}export`) });
  for (const [data, z] of Object.entries(ZILE)) {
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
