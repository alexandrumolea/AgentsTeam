// „Pe farfurie” (spec-punctaj-nutritie.md). Zilele sunt inventate.
// Secțiunea 10 (Alex, 2026-12-17), care înlocuiește regulile din 1, 8 și 9: semnul arată direcția față de țintă
// (+ = peste = roșu, − sau 0 = sub / la țintă = albastru); sportul scade din ce s-a mâncat, ținta rămâne cea din fișier;
// punctaj = round(bilanț saturate + max(bilanț kcal / 100, −3)). Două bare pe zi în săptămână (calorii, saturate), în puncte.
// Vederea lunii: comutatorul Punctaj | Calorii | Saturate, cu sumele pe săptămână și pe lună (`--nutritie-luna-cifre`).
// Rulează aplicația construită (`--nutritie-cifre`; alt build: DESTINATIE_APP=<…/Contents/MacOS/Destinatie>); dacă nu e construită, testele se sar.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { execFileSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';

const aprox = (a, b, m) => assert.ok(Math.abs(a - b) < 1e-9, `${m}: ${a} ≠ ${b}`);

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

// Spec 10: exemplele din spec (doar în februarie, ca zilele de mai sus să rămână neatinse).
const ZILE_SEMN = {
  '2027-02-01': { tinte: { kcal: 2300, saturate: 16 }, mese: mese(2100, 12) },                                    // −6
  '2027-02-02': { tinte: { kcal: 2300, saturate: 16 }, mese: mese(2300, 16) },                                    // 0
  '2027-02-03': { tinte: { kcal: 2300, saturate: 16 }, mese: mese(2700, 14) },                                    // +2
  '2027-02-04': { tinte: { kcal: 2300, saturate: 16 }, mese: mese(1500, 10) },                                    // −9
  '2027-02-05': { tinte: { kcal: 2300, saturate: 16 }, sport: [{ nume: 'alergare', kcal: 400 }], mese: mese(2000, 20) }, // +1
};

let folder;
function date() {
  if (folder) return folder;
  folder = fs.mkdtempSync(path.join(os.tmpdir(), 'dest-nutritie-'));
  fs.cpSync(EXEMPLU, folder, { recursive: true, filter: (s) => !s.includes(`${path.sep}export`) });
  for (const [data, z] of Object.entries({ ...ZILE, ...ZILE_BARE, ...ZILE_SEMN })) {
    fs.writeFileSync(path.join(folder, 'nutritie', 'zile', `${data}.json`), JSON.stringify({ data, ...z }, null, 2));
  }
  return folder;
}
const ruleaza = (args) => {
  const out = execFileSync(APP, args, { encoding: 'utf8', env: { ...ENV, DESTINATIE_DATE: date() }, timeout: 60000 });
  return JSON.parse(out.trim().split('\n').at(-1));
};
const cifre = () => Object.fromEntries(ruleaza(['--nutritie-cifre']).map((z) => [z.data, z]));
const luna = (l) => Object.fromEntries(ruleaza(['--nutritie-luna-cifre', '--luna-nutritie', l]).map((m) => [m.masura, m]));
// Regula Simonei, spec 10, ca în genereaza.mjs: rotunjit ca Math.round. + = peste țintă.
const punctaj = (ts, s, tk, k, sport = 0) => Math.round((s - ts) + Math.max((k - sport - tk) / 100, -3));

let R;
const pregatit = (t) => {
  if (!fs.existsSync(APP)) { t.skip('aplicația nu e construită (xcodebuild … build)'); return false; }
  R ??= cifre();
  return true;
};

test('zi fără sport: ținta din fișier, bilanțul = mâncat − țintă, un singur rând mic', (t) => {
  if (!pregatit(t)) return;
  const z = R['2027-01-04'];
  assert.equal(z.tinta_kcal, 2300);
  assert.equal(z.kcal_sport, 0);
  assert.equal(z.kcal_nete, 2025);
  assert.equal(z.bilant_kcal, -275);
  assert.equal(z.bilant_sat, -6);
  assert.equal(z.punctaj, punctaj(16, 10, 2300, 2025));
  assert.deepEqual(z.randuri_calorii, ['2.025 mâncat · ținta 2.300']);
  assert.equal(z.calorii_text, '275 sub țintă');
  assert.equal(z.accesibilitate_calorii, 'Calorii: 275 sub țintă. Mâncat 2.025, ținta 2.300.');
});

test('zilele din date-exemplu: ținta de calorii e cea din fișier, sportul nu o mai mărește', (t) => {
  if (!pregatit(t)) return;
  for (const f of fs.readdirSync(path.join(EXEMPLU, 'nutritie', 'zile'))) {
    const j = JSON.parse(fs.readFileSync(path.join(EXEMPLU, 'nutritie', 'zile', f), 'utf8'));
    const sport = j.tinte?.kcal ? (j.sport ?? []).filter((x) => x.kcal > 0).reduce((a, x) => a + x.kcal, 0) : 0;
    const z = R[j.data];
    assert.equal(z.tinta_kcal, j.tinte?.kcal ?? 0, j.data);
    assert.equal(z.kcal_sport, sport, j.data);
    assert.equal(z.kcal_nete, z.total_kcal - sport, j.data);
  }
});

test('zi cu un sport: scade din mâncat, ținta rămâne; rândurile „mâncat − alergare” și „net · ținta”', (t) => {
  if (!pregatit(t)) return;
  const z = R['2027-01-05'];
  assert.equal(z.tinta_kcal, 2300);
  assert.equal(z.kcal_sport, 400);
  assert.equal(z.kcal_nete, 1625);
  assert.equal(z.bilant_kcal, -675);
  assert.equal(z.punctaj, punctaj(16, 10, 2300, 2025, 400));
  assert.deepEqual(z.randuri_calorii, ['2.025 mâncat \u2212 400 alergare', '1.625 net · ținta 2.300']);
  assert.equal(z.accesibilitate_calorii, 'Calorii: 675 sub țintă. Mâncat 2.025, minus 400 din alergare, net 1.625, ținta 2.300.');
});

test('zi cu 3 sporturi: „− 900 sport”, iar VoiceOver le citește pe toate', (t) => {
  if (!pregatit(t)) return;
  const z = R['2027-01-06'];
  assert.equal(z.tinta_kcal, 2300);
  assert.equal(z.kcal_nete, 1600);
  assert.equal(z.punctaj, punctaj(16, 12, 2300, 2500, 900));
  assert.deepEqual(z.randuri_calorii, ['2.500 mâncat \u2212 900 sport', '1.600 net · ținta 2.300']);
  assert.equal(z.accesibilitate_calorii,
    'Calorii: 700 sub țintă. Mâncat 2.500, minus 400 din alergare, 300 din sală și 200 din bicicletă, net 1.600, ținta 2.300.');
});

test('intrările fără kcal sau cu kcal ≤ 0 se ignoră: totul ca fără sport', (t) => {
  if (!pregatit(t)) return;
  const z = R['2027-01-07'], fara = R['2027-01-04'];
  assert.equal(z.kcal_sport, 0);
  assert.equal(z.bilant_kcal, fara.bilant_kcal);
  assert.equal(z.punctaj, fara.punctaj);
  assert.deepEqual(z.randuri_calorii, fara.randuri_calorii);
  assert.equal(z.accesibilitate_calorii, fara.accesibilitate_calorii);
});

test('peste țintă chiar și cu sportul scăzut: bilanț pozitiv, punctaj pe plus', (t) => {
  if (!pregatit(t)) return;
  const z = R['2027-01-08'];
  assert.equal(z.bilant_kcal, 200);
  assert.equal(z.bilant_sat, 2);
  assert.equal(z.punctaj, punctaj(16, 18, 2300, 2900, 400));
  assert.equal(z.punctaj, 4);
  assert.equal(z.calorii_text, '200 peste țintă');
});

test('fără tinte.kcal, sportul nu schimbă nimic și nu există bilanț de calorii', (t) => {
  if (!pregatit(t)) return;
  const z = R['2027-01-09'];
  assert.equal(z.tinta_kcal, 0);
  assert.equal(z.kcal_sport, 0);
  assert.equal(z.bilant_kcal, undefined);
  assert.equal(z.bilant_sat, -6);
  assert.equal(z.punctaj, undefined);
  assert.equal(z.randuri_calorii, undefined);
  assert.equal(z.calorii_text, undefined);
});

// ——— Spec 10: exemplele din spec ———
test('semn: exemplele din §1 cu semnul întors (−6, 0, +2, −9)', (t) => {
  if (!pregatit(t)) return;
  assert.deepEqual(['2027-02-01', '2027-02-02', '2027-02-03', '2027-02-04'].map((d) => R[d].punctaj), [-6, 0, 2, -9]);
  assert.equal(R['2027-02-02'].calorii_text, 'la țintă');
});

test('semn: exemplul din §10 (2.000 mâncat, 400 alergare, 20 g) → −700 kcal, +4 g, punctaj +1', (t) => {
  if (!pregatit(t)) return;
  const z = R['2027-02-05'];
  assert.equal(z.bilant_kcal, -700);
  assert.equal(z.bilant_sat, 4);
  assert.equal(z.punctaj, 1);
  assert.equal(z.calorii_text, '700 sub țintă');
  assert.deepEqual(z.randuri_calorii, ['2.000 mâncat \u2212 400 alergare', '1.600 net · ținta 2.300']);
  assert.equal(z.accesibilitate_calorii, 'Calorii: 700 sub țintă. Mâncat 2.000, minus 400 din alergare, net 1.600, ținta 2.300.');
  aprox(z.bara_kcal, -7, 'kcal (3 plin + 4 stins)');
  aprox(z.bara_sat, 4, 'sat');
});

test('semn: punctajul = round(sat + max(kcal / 100, −3)) pe toate zilele din test', (t) => {
  if (!pregatit(t)) return;
  for (const z of Object.values(R)) {
    if (z.punctaj === undefined) continue;
    assert.equal(z.punctaj, Math.round(z.bilant_sat + Math.max(z.bilant_kcal / 100, -3)), z.data);
    assert.equal(z.bilant_kcal, z.kcal_nete - z.tinta_kcal, z.data);
  }
});

// ——— Spec 9 + 10: două bare pe zi, + = peste țintă (în sus) ———

test('bare: zi sub ambele ținte, ambele negative (în jos, albastre)', (t) => {
  if (!pregatit(t)) return;
  const z = R['2027-01-01'];
  aprox(z.bara_kcal, -8, 'kcal');
  aprox(z.bara_sat, -2.5, 'sat');
  assert.equal(z.punctaj, -5);   // round(−2,5 − 3) = round(−5,5) = −5, ca Math.round
  assert.equal(z.bare_help, 'Calorii: 800 sub țintă · Saturate: 2,5 g sub țintă');
});

test('bare: zi peste ambele ținte, ambele pozitive (în sus, roșii)', (t) => {
  if (!pregatit(t)) return;
  const z = R['2027-01-02'];
  aprox(z.bara_kcal, 6, 'kcal');
  aprox(z.bara_sat, 2, 'sat');
  assert.equal(z.punctaj, 8);
  assert.equal(z.bare_help, 'Calorii: 600 peste țintă · Saturate: 2 g peste țintă');
});

test('bare: zi cu sport, caloriile nete fără plafon; partea plină adunată = punctajul', (t) => {
  if (!pregatit(t)) return;
  const z = R['2027-01-03'];
  assert.equal(z.tinta_kcal, 2300);
  assert.equal(z.kcal_nete, 1500);
  aprox(z.bara_kcal, -8, 'kcal (3 plin + 5 stins)');
  aprox(z.bara_sat, 2, 'sat');
  assert.equal(z.punctaj, -1);
  assert.equal(Math.round(Math.max(z.bara_kcal, -3) + z.bara_sat), z.punctaj);
  assert.equal(z.bare_help, 'Calorii: 800 sub țintă · Saturate: 2 g peste țintă');
});

test('bare: ziua de azi are bare cu ce e notat până acum; kcal rotunjite la 10', (t) => {
  if (!pregatit(t)) return;
  const z = R['2027-01-10'];
  assert.equal(z.punctaj, punctaj(16, 4, 2300, 1096));
  assert.equal(z.punctaj, -15);
  aprox(z.bara_kcal, -12.04, 'kcal');
  aprox(z.bara_sat, -12, 'sat');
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

test('bare: regula pe toate zilele din test, ca în spec (kcal = (net − țintă) / 100, fără plafon; sat = bilanțul)', (t) => {
  if (!pregatit(t)) return;
  for (const z of Object.values(R)) {
    if (z.punctaj === undefined) { assert.equal(z.bara_kcal, undefined, z.data); continue; }
    aprox(z.bara_kcal, (z.kcal_nete - z.tinta_kcal) / 100, z.data);
    aprox(z.bara_sat, z.bilant_sat, z.data);
  }
});

// ——— Spec 10: vederea lunii, comutatorul Punctaj | Calorii | Saturate ———
// Ianuarie 2027, „azi” = 10.01: intră 01–08 și 10 (09 n-are ținta de calorii; 11–31 sunt în viitor sau goale).
let L;
const lunaGata = (t) => { if (!pregatit(t)) return false; L ??= luna('2027-01'); return true; };

test('luna, Punctaj: suma lunii, zilele pe minus (0 inclus) / pe plus, cifrele pe buline', (t) => {
  if (!lunaGata(t)) return;
  const m = L.punctaj;
  assert.equal(m.eticheta, 'Punctajul lunii');
  assert.equal(m.suma, -43);
  assert.equal(m.suma_text, '\u221243');
  assert.equal(m.zile_minus, 7);
  assert.equal(m.zile_plus, 2);
  const z = Object.fromEntries(m.zile.map((x) => [x.data, x]));
  assert.equal(z['2027-01-02'].text, '+8');
  assert.equal(z['2027-01-10'].text, '\u221215');
  assert.equal(z['2027-01-09'].valoare, undefined);
  assert.equal(z['2027-01-20'].valoare, undefined);
});

test('luna, Calorii: bilanțul pe zi rotunjit la 10, suma în kcal', (t) => {
  if (!lunaGata(t)) return;
  const m = L.calorii;
  assert.equal(m.eticheta, 'Calorii, pe lună');
  const z = Object.fromEntries(m.zile.map((x) => [x.data, x]));
  assert.deepEqual(['01', '02', '03', '04', '05', '06', '07', '08', '10'].map((d) => z[`2027-01-${d}`].valoare),
    [-800, 600, -800, -270, -670, -700, -270, 200, -1200]);
  assert.equal(z['2027-01-02'].text, '+600');
  assert.equal(z['2027-01-10'].text, '\u22121.200');
  assert.equal(m.suma, -3910);
  assert.equal(m.suma_text, '\u22123.910 kcal');
  assert.equal(m.zile_minus, 7);
  assert.equal(m.zile_plus, 2);
});

test('luna, Saturate: bilanțul pe zi cu o zecimală, suma în grame', (t) => {
  if (!lunaGata(t)) return;
  const m = L.saturate;
  assert.equal(m.eticheta, 'Saturate, pe lună');
  const z = Object.fromEntries(m.zile.map((x) => [x.data, x]));
  assert.equal(z['2027-01-01'].text, '\u22122,5');
  assert.equal(z['2027-01-03'].text, '+2');
  assert.equal(m.suma, -30.5);
  assert.equal(m.suma_text, '\u221230,5 g');
  assert.equal(m.zile_minus, 6);
  assert.equal(m.zile_plus, 3);
});

test('luna: sumele pe săptămâni, pe fiecare măsură; săptămâna de peste granița lunii ia și zilele din decembrie', (t) => {
  if (!lunaGata(t)) return;
  const s = (m) => L[m].saptamani.map((x) => [x.de_la, x.suma ?? null]);
  const asteptat = {
    punctaj: [2, -45, null, null, null],      // 29.12 (0) + 1–3.01; 4–10.01
    calorii: [-1000, -2910, null, null, null],
    saturate: [1.5, -32, null, null, null],
  };
  for (const [m, v] of Object.entries(asteptat)) {
    assert.deepEqual(s(m), ['2026-12-28', '2027-01-04', '2027-01-11', '2027-01-18', '2027-01-25'].map((d, i) => [d, v[i]]), m);
  }
  assert.equal(L.calorii.saptamani[0].text, '\u22121.000');
  assert.equal(L.saturate.saptamani[0].text, '+1,5');
  const dec = Object.fromEntries(ruleaza(['--nutritie-luna-cifre', '--luna-nutritie', '2026-12']).map((m) => [m.masura, m]));
  for (const m of ['punctaj', 'calorii', 'saturate']) {
    assert.deepEqual(dec[m].saptamani.at(-1), L[m].saptamani[0], `aceeași săptămână în ambele luni (${m})`);
  }
});

test('luna: suma lunii = suma bulinelor din lună = suma săptămânilor fără zilele lunii vecine', (t) => {
  if (!lunaGata(t)) return;
  for (const m of Object.values(L)) {
    const zile = m.zile.filter((x) => x.data <= '2027-01-10' && x.valoare !== undefined);
    aprox(zile.reduce((a, x) => a + x.valoare, 0), m.suma, m.masura);
    assert.equal(zile.length, m.zile_minus + m.zile_plus, m.masura);
  }
});
