// „Unul câte unul” (I-041): câmpurile noi ale pasului (ce_cere, urmatorul_pas, recomandare, obiective, de_ce, pastrat, decis),
// legătura cu obiectivele, pachetul (JS ↔ aplicație), ceasul (timp/AAAA-LL.json) și scrierile paginii, pe copii din date-exemplu.
// Specificația: team/radu/documente/destinatie-unul-cate-unul-v1.md. Pașii și textele de aici sunt inventate.

import { test } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { execFileSync } from 'node:child_process';
import * as A from '../acum.mjs';
import * as D from '../date.mjs';
import * as R from '../reguli.mjs';
import { APP, ENV, REPO, Z, copie, copieV2, date, dest } from './acum-exemplu.mjs';

const pasV2 = (f, id) => D.citesteJson(path.join(f, 'luni', '2026-12.json')).pasi.find((x) => x.id === id);
const app = (f, acum, ...a) => execFileSync(APP, a, {
  encoding: 'utf8', timeout: 60000,
  env: { ...ENV, DESTINATIE_DATE: f, DESTINATIE_REPO: REPO, ...(acum ? { DESTINATIE_ACUM: acum } : {}) },
}).trim();
const timpLuna = (f) => D.citesteJson(path.join(f, 'timp', '2026-12.json'));

/** Formatul de azi, cu pașii clasificați ca de Tudor la ședință (toate cazurile cardului). */
function copieUnul() {
  const f = copieV2();
  const u = path.join(f, 'luni', '2026-12.json');
  const l = D.citesteJson(u);
  const pune = (id, c) => Object.assign(l.pasi.find((p) => p.id === id), c);
  pune('d01', { ce_cere: 'decizie', urmatorul_pas: 'Alegi între cele două variante de program.', recomandare: 'Varianta scurtă.',
    obiective: { O3: 'puternică', O1: 'slabă' }, de_ce: 'Un program care se vinde din nou.' });
  pune('d02', { ce_cere: 'de făcut', urmatorul_pas: 'Scrii schița de o pagină.', obiective: { O1: 'slabă' }, de_ce: 'Exersezi formatul.' });
  pune('d05', { ce_cere: 'de făcut', obiective: { O5: 'deloc' }, de_ce: 'A fost pentru un eveniment care a trecut.' });
  pune('d12', { ce_cere: 'decizie', obiective: { O2: 'deloc' }, pastrat: '2026-12-02' });
  pune('d10', { ce_cere: 'de făcut', urmatorul_pas: 'Suni la cabinet.' });
  fs.writeFileSync(u, JSON.stringify(l, null, 2) + '\n');
  return f;
}

// ---------- regulile ----------

test('legătura cardului: o puternică → puternică; altfel o slabă → slabă; toate „deloc” → deloc (păstrat → slabă); fără → null', () => {
  assert.equal(R.legatura({ O1: 'slabă', O3: 'puternică' }), 'puternică');
  assert.equal(R.legatura({ O1: 'slabă', O5: 'deloc' }), 'slabă');
  assert.equal(R.legatura({ O5: 'deloc' }), 'deloc');
  assert.equal(R.legatura({ O5: 'deloc' }, '2026-12-02'), 'slabă');
  assert.equal(R.legatura(null), null);
  assert.equal(R.obiectivPrincipal({ O1: 'slabă', O3: 'puternică', O4: 'puternică' }), 'O3');
  assert.equal(R.ceCereCanonic('De facut'), 'de făcut');
  assert.equal(R.ceCereCanonic('Decizie'), 'decizie');
  assert.equal(R.ceCereCanonic('poate'), null);
  assert.deepEqual(R.obiectiveCanonice({ O3: 'Puternica', O1: 'slaba', O9: 'xx' }), { O1: 'slabă', O3: 'puternică' });
  assert.equal(R.obiectiveCanonice({ O1: 'mult' }), null);
});

test('avertismentele de clasificare: valori greșite, texte lungi, pas profesional neclasificat', () => {
  const a = R.avertismenteUnul({ ce_cere: 'poate', obiective: { O7: 'puternică', O1: 'mult' }, de_ce: 'x'.repeat(141) }, { profesional: true, laAlex: true });
  assert.ok(a.some((x) => /ce_cere/.test(x)));
  assert.ok(a.some((x) => /O7/.test(x)));
  assert.ok(a.some((x) => /mult/.test(x)));
  assert.ok(a.some((x) => /140/.test(x)));
  assert.ok(R.avertismenteUnul({}, { profesional: true, laAlex: true }).some((x) => /de clasificat la ședință/.test(x)));
  assert.deepEqual(R.avertismenteUnul({}, { profesional: false, laAlex: true }), []);
});

// ---------- pachetul ----------

test('pachetul: întâi ce nu se mai leagă (fără „pastrat”), apoi ordinea din ACUM; cardul are tipul, legătura și rezerva', () => {
  const f = copieUnul();
  const p = A.pachet(date(f), { ce: 'profesional' });
  assert.equal(p[0].id, 'd05', 'nu se mai leagă: primul');
  assert.equal(p[0].card.nu_se_mai_leaga, true);
  const card = (id) => p.find((e) => e.id === id)?.card;
  assert.deepEqual([card('d01').tip, card('d01').legatura, card('d01').principal, card('d01').recomandare], ['decizie', 'puternică', 'O3', 'Varianta scurtă.']);
  assert.equal(card('d01').ce_e_de_facut, 'Alegi între cele două variante de program.');
  assert.deepEqual([card('d02').tip, card('d02').legatura, card('d02').recomandare], ['de făcut', 'slabă', null]);
  assert.deepEqual([card('d12').legatura, card('d12').nu_se_mai_leaga], ['slabă', false], 'păstrat: nu mai e „nu se mai leagă”');
  assert.ok(p.findIndex((e) => e.id === 'd12') > 0);
  // fără clasificare: obiectivele departamentului, ca „slabă”, neverificat
  assert.deepEqual([card('d03').rezerva, card('d03').legatura, card('d03').obiective], ['business-development', 'slabă', { O1: 'slabă', O4: 'slabă' }]);
  assert.deepEqual([card('d03').tip, card('d03').ce_e_de_facut], ['de clasificat', null]);
  assert.ok(p.every((e) => e.categorie === 'profesional' && e.casuta));
  const pers = A.pachet(date(f), { ce: 'personal' });
  assert.ok(pers.some((e) => e.id === 'd10'));
  assert.ok(pers.every((e) => e.card.legatura === null && e.card.nu_se_mai_leaga === false), 'personal: fără obiective');
  assert.equal(A.pachet(date(f), { ce: 'toate' }).length, p.length + pers.length);
});

test('ACUM: la aceeași cheie, decizia scrisă de Tudor vine înaintea lui „de făcut”; relevanța vine din legătură', () => {
  const f = copieUnul();
  const el = A.elemente(date(f));
  const e = (id) => el.find((x) => x.id === id);
  assert.deepEqual([e('d01').legatura, e('d01').relevanta], ['puternică', 2]);
  assert.deepEqual([e('d02').legatura, e('d02').relevanta], ['slabă', 0]);
  assert.deepEqual([e('d05').legatura, e('d05').relevanta], ['deloc', -1]);
  assert.equal(e('d10').legatura, null, 'personal: fără legătură');
});

const forma = (e) => ({ id: e.id, tip: e.card.tip, legatura: e.card.legatura, rezerva: e.card.rezerva, principal: e.card.principal,
  ce_e_de_facut: e.card.ce_e_de_facut, recomandare: e.card.recomandare, obiective: e.card.obiective, nu_se_mai_leaga: e.card.nu_se_mai_leaga,
  nu_acum: e.card.nu_acum, motive: e.motive, banda: e.banda, de_unde: e.de_unde, owner: e.owner });
const fara = (o) => JSON.parse(JSON.stringify(o, (k, v) => (v === null ? undefined : v)));

for (const [nume, fa] of [['formatul de azi (pasi[])', copieUnul], ['v3 (taskuri/)', () => copie()]]) {
  test(`pachetul e la fel în aplicație și în JS, pe ${nume}, pe cele trei valori ale comutatorului`, { skip: !fs.existsSync(APP) && 'aplicația nu e construită' }, () => {
    const f = fa();
    for (const ce of ['profesional', 'personal', 'toate']) {
      const js = A.pachet(date(f), { ce }).map(forma);
      const ap = JSON.parse(app(f, null, '--pachet-cifre', '--ce', ce));
      assert.deepEqual(fara(ap), fara(js), ce);
    }
  });
}

// ---------- ceasul și scrierile ----------

test('ceasul: Încep pornește o sesiune și pune „în lucru”; Pauza o închide; timpul e la fel în aplicație și în JS', { skip: !fs.existsSync(APP) && 'aplicația nu e construită' }, () => {
  const f = copieUnul();
  assert.equal(app(f, '2026-12-03T10:00:00+02:00', '--incep', 'd02'), 'd02 incep în-lucru');
  assert.equal(pasV2(f, 'd02').stare, 'în lucru');
  assert.deepEqual(timpLuna(f).sesiuni, [{ id: 'd02', start: '2026-12-03T10:00:00+02:00', stop: null }]);
  app(f, '2026-12-03T10:25:20+02:00', '--opreste');
  assert.equal(timpLuna(f).sesiuni[0].stop, '2026-12-03T10:25:20+02:00');
  // o sesiune nouă pe alt pas închide automat orice ceas pornit
  app(f, '2026-12-03T11:00:00+02:00', '--continua', 'd02');
  app(f, '2026-12-03T11:10:00+02:00', '--incep', 'd01');
  const s = timpLuna(f).sesiuni;
  assert.deepEqual(s.map((x) => [x.id, x.stop]), [['d02', '2026-12-03T10:25:20+02:00'], ['d02', '2026-12-03T11:10:00+02:00'], ['d01', null]]);
  const js = A.timp(date(f));
  assert.deepEqual([js.total, js.pe_pas.d02, js.pe_obiectiv.O1, js.deschisa.id], [35, 35, 35, 'd01']);
  assert.deepEqual(fara(JSON.parse(app(f, null, '--timp-cifre'))), fara(js));
  assert.equal(pasV2(f, 'd01').stare, 'în lucru', 'orice pas al lui Alex în „de făcut” (și o decizie) trece „în lucru” la prima pornire');
});

test('ceasul: sub un minut sesiunea se șterge (pornire din greșeală), în afară de o decizie terminată (1 minut); corectura scrie minutele', { skip: !fs.existsSync(APP) && 'aplicația nu e construită' }, () => {
  const f = copieUnul();
  app(f, '2026-12-03T10:00:00+02:00', '--incep', 'd02');
  app(f, '2026-12-03T10:00:30+02:00', '--opreste');
  assert.deepEqual(timpLuna(f).sesiuni, []);
  app(f, '2026-12-03T10:01:00+02:00', '--continua', 'd01');
  app(f, '2026-12-03T10:01:20+02:00', '--opreste', '--scurt');
  assert.equal(timpLuna(f).sesiuni[0].stop, '2026-12-03T10:02:00+02:00');
  app(f, '2026-12-03T10:05:00+02:00', '--continua', 'd02');
  app(f, '2026-12-03T18:05:00+02:00', '--opreste', '--minute', '40');
  assert.equal(timpLuna(f).sesiuni[1].stop, '2026-12-03T10:45:00+02:00');
});

test('bara de meniu: „▶ 12:34” cât merge ceasul, „⏸” în pauză, nimic când e oprit; același timp ca în timp/', { skip: !fs.existsSync(APP) && 'aplicația nu e construită' }, () => {
  const f = copieUnul();
  assert.equal(app(f, null, '--ceas-bara'), '', 'fără ceas: nu apare');
  app(f, '2026-12-03T10:00:00+02:00', '--incep', 'd02');
  assert.equal(app(f, '2026-12-03T10:12:34+02:00', '--ceas-bara'), '▶ 12:34');
  app(f, '2026-12-03T10:20:00+02:00', '--opreste');
  assert.equal(app(f, '2026-12-03T10:30:00+02:00', '--ceas-bara', '--pauza-pe', 'd02'), '⏸ 20:00', 'în pauză: timpul de azi, oprit');
  app(f, '2026-12-03T10:30:00+02:00', '--continua', 'd02');
  assert.equal(app(f, '2026-12-03T10:31:05+02:00', '--ceas-bara'), '▶ 21:05', 'continuă de unde a rămas');
});

test('istoricul timpului: perioada, categoriile și împărțirea pe obiective (puternică 2, slabă 1); la fel în aplicație și în dest timp', () => {
  const f = copieUnul();
  const S = (id, z, a, b) => ({ id, start: `${z}T${a}:00+02:00`, stop: b ? `${z}T${b}:00+02:00` : null });
  fs.mkdirSync(path.join(f, 'timp'));
  fs.writeFileSync(path.join(f, 'timp', '2026-12.json'), JSON.stringify({ luna: '2026-12', public: false, sesiuni: [
    S('d01', '2026-11-30', '09:00', '09:30'),   // săptămâna 30.11–6.12 (cea de azi, Z = 3.12)
    S('d03', '2026-12-01', '10:00', '10:20'),   // fără obiective: ale departamentului (O1, O4), ca „slabă”
    S('d05', '2026-12-02', '11:00', '11:10'),   // nu se mai leagă
    S('d10', '2026-12-02', '12:00', '12:15'),   // personal
    S('x99', '2026-12-03', '08:00', '08:05'),   // pas care nu mai e în date
    S('d01', '2026-12-03', '13:00', null),      // deschisă: nu intră în totaluri
  ] }));
  fs.writeFileSync(path.join(f, 'timp', '2026-11.json'), JSON.stringify({ luna: '2026-11', public: false, sesiuni: [S('d02', '2026-11-25', '09:00', '09:45')] }));
  const d = date(f);
  assert.deepEqual(A.perioadaTimp(Z, 'saptamana', 0), { de_la: '2026-11-30', pana_la: '2026-12-06' });
  assert.deepEqual(A.perioadaTimp(Z, 'saptamana', 1), { de_la: '2026-11-23', pana_la: '2026-11-29' });
  assert.deepEqual(A.perioadaTimp(Z, 'luna', 1), { de_la: '2026-11-01', pana_la: '2026-11-30' });
  const r = A.timp(d, A.perioadaTimp(Z, 'saptamana', 0));
  assert.equal(r.total, 80);
  assert.equal(r.sesiuni, 5);
  assert.deepEqual(r.pe_obiectiv, { O1: 20, O3: 20, O4: 10 }, 'd01: 30 min → O3 20 (puternică), O1 10 (slabă); d03: 20 min → O1 10, O4 10');
  assert.deepEqual(r.pe_categorie, { profesional: 65, personal: 15, administrativ: 0 });
  assert.deepEqual([r.nu_se_mai_leaga, r.fara_obiectiv, r.fara_pas, r.deschisa.id], [10, 0, 5, 'd01']);
  assert.deepEqual(A.timp(d, A.perioadaTimp(Z, 'saptamana', 1)).pe_pas, { d02: 45 }, 'lunile trecute se citesc și ele');
  assert.equal(A.timp(d, A.perioadaTimp(Z, 'luna', 0)).total, 50, 'decembrie: fără 30.11');
  assert.match(dest(f, 'timp', '--perioada', 'saptamana'), /^1 h 20 min în 5 sesiuni \(2026-11-30 – 2026-12-06\)/);
  if (!fs.existsSync(APP)) return;
  for (const [fel, i] of [['saptamana', 0], ['saptamana', 1], ['luna', 0], ['luna', 1]]) {
    const js = A.timp(d, A.perioadaTimp(Z, fel, i));
    assert.deepEqual(fara(JSON.parse(app(f, null, '--timp-cifre', '--perioada', fel, '--inapoi', String(i)))), fara(js), `${fel} ${i}`);
  }
});

test('⌘Z după Încep: sesiunea dispare și starea revine', { skip: !fs.existsSync(APP) && 'aplicația nu e construită' }, () => {
  const f = copieUnul();
  const inainte = fs.readFileSync(path.join(f, 'luni', '2026-12.json'), 'utf8');
  assert.equal(app(f, '2026-12-03T10:00:00+02:00', '--incep', 'd02', '--anuleaza'), 'd02 incep în-lucru anulat');
  assert.deepEqual(timpLuna(f).sesiuni, []);
  assert.equal(fs.readFileSync(path.join(f, 'luni', '2026-12.json'), 'utf8').replace(/"actualizat": "[^"]*"/, ''), inainte.replace(/"actualizat": "[^"]*"/, ''));
});

test('Am decis: scrie „decis” și bifa; ⌘Z le scoate pe amândouă', { skip: !fs.existsSync(APP) && 'aplicația nu e construită' }, () => {
  const f = copieUnul();
  assert.equal(app(f, null, '--gata-unul', 'd01', '--decis', 'Varianta scurtă, o trimit luni.'), 'd01 gata decis');
  assert.deepEqual([pasV2(f, 'd01').stare, pasV2(f, 'd01').decis], ['gata', 'Varianta scurtă, o trimit luni.']);
  const g = copieUnul();
  app(g, null, '--gata-unul', 'd01', '--decis', 'Varianta scurtă.', '--anuleaza');
  assert.deepEqual([pasV2(g, 'd01').stare, pasV2(g, 'd01').decis], ['de făcut', undefined]);
});

test('Îl păstrez: „pastrat” cu data de azi, iar cardul nu mai e „nu se mai leagă”; Renunț închide cu nota paginii', { skip: !fs.existsSync(APP) && 'aplicația nu e construită' }, () => {
  const f = copieUnul();
  assert.equal(app(f, null, '--pastreaza', 'd05'), 'd05 pastrat');
  assert.equal(pasV2(f, 'd05').pastrat, Z);
  const c = A.pachet(date(f)).find((e) => e.id === 'd05').card;
  assert.deepEqual([c.legatura, c.nu_se_mai_leaga], ['slabă', false]);
  const g = copieUnul();
  app(g, null, '--pastreaza', 'd05', '--anuleaza');
  assert.equal(pasV2(g, 'd05').pastrat, undefined);
  const h = copieUnul();
  assert.equal(app(h, null, '--renunt', 'd05'), 'd05 renunt');
  assert.ok(!A.pachet(date(h)).some((e) => e.id === 'd05'));
});
