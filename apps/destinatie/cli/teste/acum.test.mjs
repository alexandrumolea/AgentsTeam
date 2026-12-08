// Testele tab-urilor ACUM și Obiceiuri (D-126): ordinea și benzile (Radu, secțiunile 2–3), filtrele, coșul, ritmul obiceiurilor,
// și paritatea cu aplicația (aceleași reguli scrise de două ori: cli/acum.mjs și Destinatie/Acum.swift).

import { test } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { execFileSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';
import * as A from '../acum.mjs';
import * as D from '../date.mjs';
import { ruleaza } from '../dest.mjs';

const AICI = path.dirname(fileURLToPath(import.meta.url));
const EXEMPLU = path.resolve(AICI, '../../date-exemplu');
const APP = path.resolve(AICI, '../../build/Build/Products/Release/Destinatie.app/Contents/MacOS/Destinatie');
const Z = '2026-12-03';
const ENV = { ...process.env, DESTINATIE_AZI: Z, DEST_FARA_PANOURI: '1', DEST_FARA_GIT: '' };

function copie({ vechi = false } = {}) {
  const d = fs.mkdtempSync(path.join(os.tmpdir(), 'dest-acum-'));
  fs.cpSync(EXEMPLU, d, { recursive: true, filter: (s) => !s.includes(`${path.sep}export`) });
  if (vechi) fs.rmSync(path.join(d, 'taskuri'), { recursive: true }); // formatul de azi: luni/*.json → pasi[]
  return d;
}
const date = (f) => A.citeste(f, ENV);

/** Formatul de azi (luni/*.json → pasi[]), cu pași inventați care acoperă benzile, motivele și bifele. */
function copieV2() {
  const f = copie({ vechi: true });
  const u = path.join(f, 'luni', '2026-12.json');
  const l = D.citesteJson(u);
  const p = (id, owner, stare, termen, extra = {}) => ({ id, arie: 'R1', saptamana: 'S1', text: `Pasul ${id}`, owner, termen, stare, ...extra });
  l.pasi = [
    p('d01', 'Alex', 'de făcut', Z),
    p('d02', 'Alex', 'de făcut', '2026-12-01', { arie: 'R2' }),
    p('d03', 'Ana', 'așteaptă după Alex', '2026-12-04', { arie: 'R4' }),
    p('d04', 'Daria', 'în lucru', '2026-12-10', { saptamana: 'S2', arie: 'R2' }),
    p('d05', 'Alex', 'de făcut', '2026-12-16', { saptamana: 'S3', fixat: Z }),
    p('d06', 'Mike', 'în lucru', '2026-12-09', { saptamana: 'S2', alex_facut: '2026-12-02' }),
    p('d07', 'Alex', 'gata', '2026-12-02', { gata_la: '2026-12-02' }),
    p('d08', 'Maria', 'gata', '2026-12-01'),
    p('d09', 'Alex', 'de făcut', null, { arie: null }),
    p('d10', 'Alex', 'de făcut', '2026-12-05', { arie: 'P3' }),
    p('d11', 'Clara', 'de făcut', '2027-01-12', { saptamana: 'S4' }),
    p('d12', 'Tudor', 'așteaptă după Alex', null, { saptamana: 'S4' }),
  ];
  fs.writeFileSync(u, JSON.stringify(l, null, 2) + '\n');
  const a = path.join(f, 'azi.json');
  const azi = D.citesteJson(a);
  azi.randuri = [{ text: 'Pasul d03', arie: 'R4', termen: '2026-12-04', bifat: false, pas: 'd03' },
    { text: 'Pasul d01', arie: 'R1', termen: Z, bifat: false, pas: 'd01' },
    { text: 'Un rând fără pas', arie: null, termen: null, bifat: false, pas: null }];
  fs.writeFileSync(a, JSON.stringify(azi, null, 2) + '\n');
  return f;
}
const dest = (f, ...a) => ruleaza([...a, '--date', f], { ...ENV });
// DESTINATIE_REPO: echipa (ECHIPA.md) vine din repo și pentru copiile din /tmp, ca în dest
const REPO = path.resolve(AICI, '../../../..');
const aplicatia = (f, ...a) => execFileSync(APP, a, { encoding: 'utf8', env: { ...ENV, DESTINATIE_DATE: f, DESTINATIE_REPO: REPO }, timeout: 60000 }).trim();
const ultimaLinie = (s) => JSON.parse(s.split('\n').at(-1));
function fisiere(d) {
  const out = {};
  for (const x of fs.readdirSync(d, { recursive: true })) {
    const p = path.join(d, x);
    if (fs.statSync(p).isFile()) out[x] = fs.readFileSync(p, 'utf8').replace(/"actualizat": "[^"]*"/g, '"actualizat": "…"');
  }
  return out;
}
const benzi = (r) => r.benzi.map((b) => [b.id, b.elemente.map((e) => e.id)]);

// ---------- ordinea și benzile, pe datele de exemplu ----------

test('ACUM: benzile și ordinea pe datele de exemplu (ședința întâi, blocatele la final, mai târziu după termen)', () => {
  const r = A.acum(date(EXEMPLU));
  assert.deepEqual(benzi(r), [
    ['azi', ['e02', 'e08', 'azi-3']],
    ['urma', ['T-103']],
    ['saptamana', ['T-111']],
    ['sapt:S2', ['e04', 'e03', 'e09', 'T-112', 'T-101', 'T-104', 'T-102']],
    ['sapt:S3', ['e06', 'e07']],
    ['mai-tarziu', ['T-106', 'T-108']],
  ].filter(([id]) => r.benzi.some((b) => b.id === id)).concat(r.benzi.filter((b) => b.id === 'board').map((b) => [b.id, b.elemente.map((e) => e.id)])));
  // numerotarea e continuă pe toată lista
  assert.deepEqual(r.benzi.flatMap((b) => b.elemente.map((e) => e.numar)), r.benzi.flatMap((b) => b.elemente).map((_, i) => i + 1));
  // contoarele nu numără „mai târziu” și board-urile
  assert.equal(r.contoare.deschise, 14);
  assert.equal(r.contoare.urma, 1);
});

test('ACUM: motivele (cel mult două) și căsuța doar la Alex și la ce te așteaptă', () => {
  const r = A.acum(date(EXEMPLU));
  const e = Object.fromEntries(r.benzi.flatMap((b) => b.elemente).map((x) => [x.id, x]));
  assert.deepEqual(e.e02.motive, ['din ședință', 'aria lunii']);
  assert.deepEqual(e['T-111'].motive, ['Ana te așteaptă']);
  assert.ok(e['T-103'].motive.includes('din 01.12'));
  assert.ok(Object.values(e).every((x) => x.motive.length <= 2));
  assert.equal(e.e02.casuta, true);
  assert.equal(e['T-111'].casuta, true, 'te așteaptă: bifa = „am făcut partea mea”');
  assert.equal(e['T-103'].casuta, false, 'pasul echipei: doar punctul');
});

test('filtrele: Ale mele, Azi, Cine, Când, Categorie, Arie, Stare; ȘI între meniuri, SAU în interiorul unui meniu', () => {
  const d = date(EXEMPLU);
  const f = (x) => benzi(A.acum(d, { ...A.FARA_FILTRU, ...x })).flatMap(([, l]) => l);
  assert.deepEqual(f({ azi: true }), ['e02', 'e08', 'azi-3']);
  assert.ok(f({ ale_mele: true }).every((id) => !['T-103', 'e04', 'T-112'].includes(id)));
  assert.ok(f({ ale_mele: true }).includes('T-111'), 'ce te așteaptă e „al tău”');
  assert.deepEqual(f({ owner: ['ana'] }).filter((id) => !id.startsWith('wise') && !id.startsWith('health')), ['T-111', 'T-102', 'e06', 'e07']);
  assert.deepEqual(f({ perioada: 'urma' }), ['T-103']);
  assert.deepEqual(f({ arie: ['fara'] }).every((id) => !['e02', 'e03'].includes(id)), true);
  const sau = f({ owner: ['ana', 'maria'] });
  assert.ok(sau.includes('T-103') && sau.includes('T-111'));
  const si = f({ owner: ['ana', 'maria'], stare: ['întârziat'] });
  assert.deepEqual(si, ['T-103']);
  assert.deepEqual(f({ ale_mele: true, azi: true }), ['e02', 'e08', 'azi-3'], 'filtrele rapide se combină (Radu)');
});

test('dest acum --json și `dest facute`, `dest obiceiuri` rulează pe exemplu, doar citire', () => {
  const inainte = fisiere(EXEMPLU);
  const r = JSON.parse(dest(EXEMPLU, 'acum', '--json', '--ale-mele'));
  assert.ok(r.benzi.length > 0);
  assert.match(dest(EXEMPLU, 'facute'), /făcute \(luna\)/);
  assert.match(dest(EXEMPLU, 'obiceiuri'), /o1 Lucru la roată/);
  assert.deepEqual(fisiere(EXEMPLU), inainte);
});

// ---------- coșul ----------

test('coșul: doar ce e gata, pe perioade; board-urile doar cu owner Alex', () => {
  const d = date(EXEMPLU);
  const luna = A.facute(d, A.FARA_FILTRU, 'luna');
  assert.equal(luna.total, luna.elemente.length);
  assert.ok(luna.elemente.every((e) => e.stare === 'gata'));
  assert.ok(luna.elemente.every((e) => e.sursa === 'destinatie' || e.owner === 'alex' || e.owner === 'alex+andreea'));
  assert.equal(luna.pe_fel.profesional + luna.pe_fel.personal + luna.pe_fel.administrativ, luna.total);
  assert.equal(luna.tu + luna.echipa, luna.total);
  const toate = A.facute(d, A.FARA_FILTRU, 'toate');
  assert.ok(toate.total >= luna.total);
  assert.ok(A.facute(d, A.FARA_FILTRU, 'azi').total <= A.facute(d, A.FARA_FILTRU, 'saptamana').total);
});

// ---------- obiceiurile ----------

test('ritmul obiceiurilor pe exemplu: N din zilele numărate, seria, totalul', () => {
  const d = date(EXEMPLU);
  const r = Object.fromEntries((d.departamente.personal.obiceiuri.lista).map((o) => [o.id, A.ritm(d.obiceiuri, o, Z)]));
  const fara = ({ ultimele7, ...x }) => x;
  assert.deepEqual(fara(r.o1), { id: 'o1', azi: true, din: 3, zile: 3, serie: 3, total: 3 });
  assert.deepEqual(fara(r.o2), { id: 'o2', azi: true, din: 2, zile: 3, serie: 2, total: 2 }, 'o zi ratată se iartă');
  assert.deepEqual(fara(r.o3), { id: 'o3', azi: false, din: 0, zile: 2, serie: 0, total: 0 }, 'azi nebifat: fereastra se termină ieri');
});

function cuIstoric(f) {
  // noiembrie: 25–28 și 30 făcute, 29 ratat; decembrie: 01–03 făcute
  fs.writeFileSync(path.join(f, 'obiceiuri', '2026-11.json'), JSON.stringify({ luna: '2026-11', public: false,
    zile: Object.fromEntries(['25', '26', '27', '28', '30'].map((z) => [`2026-11-${z}`, ['o1']])), pauze: [] }, null, 2));
}

test('seria iartă o zi pe fereastră de 7 și se oprește la a doua; pauzele nu se numără', () => {
  const f = copie();
  cuIstoric(f);
  const d = date(f);
  const o1 = d.departamente.personal.obiceiuri.lista.find((o) => o.id === 'o1');
  const { ultimele7, ...r } = A.ritm(d.obiceiuri, o1, Z);
  assert.deepEqual(r, { id: 'o1', azi: true, din: 6, zile: 7, serie: 8, total: 8 });
  assert.deepEqual(ultimele7.map((x) => x.facut), [true, true, false, true, true, true, true]);
  const p = path.join(f, 'obiceiuri', '2026-11.json');
  fs.writeFileSync(p, JSON.stringify({ ...JSON.parse(fs.readFileSync(p, 'utf8')), pauze: ['2026-11-29'] }, null, 2));
  const r2 = A.ritm(date(f).obiceiuri, o1, Z);
  assert.deepEqual([r2.din, r2.zile, r2.serie], [6, 6, 8], 'ziua de pauză iese din numărător și din numitor');
});

// ---------- aplicația (dacă e construită): aceleași cifre ----------

const FILTRE = [
  {}, { ale_mele: true }, { azi: true }, { owner: ['ana'] }, { owner: ['de-clasificat'] }, { departament: ['delivery-learning-studio'] },
  { departament: ['personal', 'fara'] }, { perioada: 'saptamana' }, { perioada: 'saptamana-viitoare' }, { perioada: 'urma' }, { perioada: 'luna' },
  { perioada: 'interval', de_la: '2026-12-05', pana_la: '2026-12-12' }, { categorie: ['personal'] }, { categorie: ['administrativ'] },
  { arie: ['R1'] }, { arie: ['fara'] }, { stare: ['așteaptă după Alex'] }, { stare: ['întârziat', 'în lucru'] }, { stare: ['blocat'] },
  { sursa: ['wise', 'health'] },
  { ale_mele: true, categorie: ['profesional'], perioada: 'saptamana' },
  { owner: ['alex', 'ana'], stare: ['de făcut', 'întârziat'], arie: ['R1', 'R2', 'R3'] },
];

function paritateAcum(t, f, nume) {
  const d = date(f);
  for (const x of FILTRE) {
    const js = A.acum(d, { ...A.FARA_FILTRU, ...x });
    const sw = ultimaLinie(aplicatia(f, '--acum-cifre', '--filtru', JSON.stringify(x)));
    const simplu = (r) => r.benzi.map((b) => ({ id: b.id, elemente: b.elemente.map(({ id, numar, motive, casuta }) => ({ id, numar, motive, casuta })) }));
    assert.deepEqual(sw.benzi, simplu(js), `${nume} ${JSON.stringify(x)}`);
    assert.deepEqual(sw.contoare, js.contoare, `${nume} contoare ${JSON.stringify(x)}`);
    assert.equal(sw.ascunse_azi, js.ascunse_azi, `${nume} ascunse ${JSON.stringify(x)}`);
    assert.equal(sw.urma_toate, js.urma_toate, `${nume} urma ${JSON.stringify(x)}`);
  }
}

test('aplicația dă aceleași benzi, aceeași ordine și aceleași motive ca acum.mjs, pe fiecare filtru (v3)', (t) => {
  if (!fs.existsSync(APP)) { t.skip('aplicația nu e construită (xcodebuild … build)'); return; }
  paritateAcum(t, EXEMPLU, 'v3');
});

test('la fel în formatul de azi (luni/*.json → pasi[]), cu fixat, alex_facut și gata_la', (t) => {
  if (!fs.existsSync(APP)) { t.skip('aplicația nu e construită'); return; }
  const f = copieV2();
  const r = A.acum(date(f));
  assert.deepEqual(benzi(r).filter(([b]) => b !== 'board'), [
    ['azi', ['d03', 'd01', 'azi-3']],
    ['urma', ['d02']],
    ['saptamana', ['d05', 'd10', 'd09']],
    ['sapt:S2', ['d06', 'd04']],
    ['sapt:S4', ['d12']],
    ['mai-tarziu', ['d11']],
  ].filter(([b]) => r.benzi.some((x) => x.id === b)));
  paritateAcum(t, f, 'v2');
  for (const p of ['azi', 'saptamana', 'luna', 'toate']) {
    const js = A.facute(date(f), A.FARA_FILTRU, p);
    const sw = ultimaLinie(aplicatia(f, '--facute-cifre', '--perioada', p));
    assert.deepEqual(sw.elemente.map((e) => e.id), js.elemente.map((e) => e.id), `coș v2 ${p}`);
    assert.deepEqual([sw.total, sw.tu, sw.echipa, sw.deblocate], [js.total, js.tu, js.echipa, js.deblocate], `coș v2 cifre ${p}`);
  }
});

test('coșul și obiceiurile: aceleași cifre în aplicație (v3)', (t) => {
  if (!fs.existsSync(APP)) { t.skip('aplicația nu e construită'); return; }
  const d = date(EXEMPLU);
  for (const p of ['azi', 'saptamana', 'luna', 'toate']) {
    for (const x of [{}, { ale_mele: true }, { categorie: ['personal'] }]) {
      const js = A.facute(d, { ...A.FARA_FILTRU, ...x }, p);
      const sw = ultimaLinie(aplicatia(EXEMPLU, '--facute-cifre', '--perioada', p, '--filtru', JSON.stringify(x)));
      assert.deepEqual(sw.elemente.map((e) => e.id), js.elemente.map((e) => e.id), `${p} ${JSON.stringify(x)}`);
      assert.deepEqual(sw.pe_fel, js.pe_fel);
      assert.deepEqual([sw.total, sw.tu, sw.echipa, sw.deblocate], [js.total, js.tu, js.echipa, js.deblocate]);
    }
  }
  const f = copie();
  cuIstoric(f);
  for (const dir of [EXEMPLU, f]) {
    const dd = date(dir);
    const js = dd.departamente.personal.obiceiuri.lista.map((o) => { const { ultimele7, ...r } = A.ritm(dd.obiceiuri, o, Z); return r; });
    assert.deepEqual(ultimaLinie(aplicatia(dir, '--obiceiuri-cifre')), js);
  }
});

// ---------- aplicația: aceleași scrieri ca `dest` ----------

test('bifa din ACUM: pasul lui Alex ca `dest inchide gata`; „am făcut partea mea” ca `dest raspunde Făcut`; anularea', (t) => {
  if (!fs.existsSync(APP)) { t.skip('aplicația nu e construită'); return; }
  const a = copie(), b = copie();
  dest(a, 'inchide', 'e03', 'gata', '--cine', 'alex');
  assert.match(aplicatia(b, '--bifa-acum', 'e03'), /e03 gata/);
  assert.deepEqual(fisiere(b), fisiere(a), 'gata');

  dest(a, 'raspunde', 'T-111', 'Făcut');
  assert.match(aplicatia(b, '--bifa-acum', 'T-111'), /T-111 partea-mea/);
  assert.deepEqual(fisiere(b), fisiere(a), 'partea mea');

  // anularea: ca `dest redeschide --nota "bifat din greșeală"` (+ `dest stare` dacă starea de dinainte era alta)
  const c = copie(), e = copie();
  const inainte = D.citesteJson(D.caleLucru(c, 'e09')).stare;
  dest(c, 'inchide', 'e09', 'gata', '--cine', 'alex');
  dest(c, 'redeschide', 'e09', '--nota', 'bifat din greșeală', '--cine', 'alex');
  if (inainte !== 'de făcut') dest(c, 'stare', 'e09', inainte, '--cine', 'alex');
  aplicatia(e, '--bifa-acum', 'e09', '--anuleaza');
  assert.deepEqual(fisiere(e), fisiere(c), 'anulat');
});

test('bifa unui pas din ședință pune și rândul din azi.json pe bifat; rândul fără lucru se bifează doar acolo', (t) => {
  if (!fs.existsSync(APP)) { t.skip('aplicația nu e construită'); return; }
  const f = copie();
  aplicatia(f, '--bifa-acum', 'e02');
  aplicatia(f, '--bifa-acum', 'azi-3');
  const azi = D.citesteJson(path.join(f, 'azi.json'));
  assert.deepEqual(azi.randuri.map((r) => [r.bifat, r.gata_la ?? null]), [[true, Z], [false, null], [true, Z]]);
  assert.equal(azi.sedinta, '2026-12-03-0730', 'câmpurile noi din azi.json rămân');
  assert.equal(azi.obiceiuri.length, 3);
  assert.equal(D.citesteJson(D.caleLucru(f, 'e02')).stare, 'închis');
  const r = A.acum(date(f));
  assert.ok(!r.benzi.flatMap((x) => x.elemente).some((x) => ['e02', 'azi-3'].includes(x.id)), 'au plecat în vas');
  assert.ok(A.facute(date(f), A.FARA_FILTRU, 'azi').elemente.some((x) => x.id === 'e02'));
});

test('formatul de azi: bifa scrie stare + gata_la, partea mea stare „în lucru” + alex_facut; anularea le scoate', (t) => {
  if (!fs.existsSync(APP)) { t.skip('aplicația nu e construită'); return; }
  const f = copieV2();
  const u = path.join(f, 'luni', '2026-12.json');
  const luna0 = fs.readFileSync(u, 'utf8'), azi0 = fs.readFileSync(path.join(f, 'azi.json'), 'utf8');
  const pas = (id) => JSON.parse(fs.readFileSync(u, 'utf8')).pasi.find((x) => x.id === id);
  const rand = (i) => JSON.parse(fs.readFileSync(path.join(f, 'azi.json'), 'utf8')).randuri[i];
  assert.match(aplicatia(f, '--bifa-acum', 'd01'), /d01 gata/);
  assert.deepEqual([pas('d01').stare, pas('d01').gata_la], ['gata', Z]);
  assert.deepEqual([rand(1).bifat, rand(1).gata_la], [true, Z], 'rândul legat din azi.json, în oglindă');
  assert.match(aplicatia(f, '--bifa-acum', 'd03'), /d03 partea-mea/);
  assert.deepEqual([pas('d03').stare, pas('d03').alex_facut], ['în lucru', Z]);
  assert.equal(rand(0).bifat, true);
  const r = A.acum(date(f));
  const d03 = r.benzi.flatMap((b) => b.elemente).find((e) => e.id === 'd03');
  assert.equal(d03.casuta, false, 'după partea ta, pasul e al Anei');
  assert.ok(d03.motive.includes('ai făcut partea ta'));
  assert.equal(A.facute(date(f), A.FARA_FILTRU, 'azi').deblocate, 1);

  const g = copieV2();
  aplicatia(g, '--bifa-acum', 'd01', '--anuleaza');
  aplicatia(g, '--bifa-acum', 'd03', '--anuleaza');
  aplicatia(g, '--bifa-acum', 'azi-3', '--anuleaza');
  assert.equal(fs.readFileSync(path.join(g, 'luni', '2026-12.json'), 'utf8'), luna0, 'anulat: luna ca înainte, byte cu byte');
  assert.equal(fs.readFileSync(path.join(g, 'azi.json'), 'utf8'), azi0, 'anulat: azi.json ca înainte, byte cu byte');
});

test('bifa unui obicei: obiceiuri/AAAA-LL.json, compact, fișierul lunii se creează; a doua bifă o scoate', (t) => {
  if (!fs.existsSync(APP)) { t.skip('aplicația nu e construită'); return; }
  const f = copie();
  const u = path.join(f, 'obiceiuri', '2026-12.json');
  const inainte = fs.readFileSync(u, 'utf8');
  aplicatia(f, '--bifa-obicei', 'o3');
  assert.deepEqual(JSON.parse(fs.readFileSync(u, 'utf8')).zile['2026-12-03'], ['o1', 'o2', 'o3']);
  assert.match(fs.readFileSync(u, 'utf8'), /"2026-12-03": \["o1", "o2", "o3"\]/);
  aplicatia(f, '--bifa-obicei', 'o3');
  assert.equal(fs.readFileSync(u, 'utf8'), inainte, 'debifat: ca înainte, byte cu byte');
  aplicatia(f, '--bifa-obicei', 'o1', '--zi', '2026-11-30');
  assert.deepEqual(JSON.parse(fs.readFileSync(path.join(f, 'obiceiuri', '2026-11.json'), 'utf8')),
    { luna: '2026-11', public: false, zile: { '2026-11-30': ['o1'] }, pauze: [] });
});
