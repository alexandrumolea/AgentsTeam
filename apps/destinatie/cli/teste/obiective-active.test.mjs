// Obiectivele active (Alex, 2026-12-22: „reclasifică task-urile după noile obiective”): lista vine din
// destinatie.json › obiective_noi.obiective, nu din O1–O5 scrise în cod. Cu obiective_noi se leagă orice categorie (un obiectiv
// poate fi personal); „deloc” pe toate = „nu se leagă”; lipsa câmpului = de clasificat. Cardurile de board moștenesc din
// departament sau din `obiective` al board-ului (Health → un obiectiv personal). Obiectivele și pașii de aici sunt inventați.

import { test } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { execFileSync } from 'node:child_process';
import * as A from '../acum.mjs';
import * as D from '../date.mjs';
import * as R from '../reguli.mjs';
import { AICI, APP, Z, aplicatia, copieV2, date, dest } from './acum-exemplu.mjs';

const areApp = fs.existsSync(APP);

/** O copie cu două obiective noi inventate (N1 profesional, N2 personal), pașii clasificați pe ele și Health → N2. */
function copieNoi() {
  const f = copieV2();
  const dj = path.join(f, 'destinatie.json');
  const d = D.citesteJson(dj);
  d.obiective_noi = { revizuit: Z, viziune: ['O propoziție inventată.'], obiective: [
    { id: 'N1', titlu: 'Un obiectiv profesional inventat pentru proba de clasificare, pentru că așa testăm numele scurt' },
    { id: 'N2', titlu: 'Un obiectiv personal inventat, cu mișcare și somn' },
  ] };
  fs.writeFileSync(dj, JSON.stringify(d, null, 2) + '\n');
  const lj = path.join(f, 'luni', '2026-12.json');
  const l = D.citesteJson(lj);
  const pune = (id, c) => Object.assign(l.pasi.find((p) => p.id === id), c);
  pune('d01', { ce_cere: 'de făcut', obiective: { N1: 'puternică', N2: 'deloc' }, de_ce: 'Un motiv inventat.' });
  pune('d02', { ce_cere: 'de făcut', obiective: { N1: 'deloc', N2: 'deloc' } });            // profesional, nu se leagă
  pune('d10', { ce_cere: 'de făcut', obiective: { N1: 'deloc', N2: 'deloc' } });            // personal, nu se leagă (rămâne de făcut)
  pune('d05', { ce_cere: 'de făcut', obiective: { N2: 'puternică' }, arie: 'P3' });         // personal, legat de N2
  pune('d07', { obiective: { O1: 'puternică' } });                                            // închis, cheie veche: nu e greșeală
  fs.writeFileSync(lj, JSON.stringify(l, null, 2) + '\n');
  const dp = path.join(f, 'departamente.json');
  const dep = D.citesteJson(dp);
  for (const x of dep.departamente) x.obiective = ['N1'];
  fs.writeFileSync(dp, JSON.stringify(dep, null, 2) + '\n');
  const hj = path.join(f, 'externe', 'health.json');
  const h = D.citesteJson(hj);
  h.obiective = ['N2'];
  fs.writeFileSync(hj, JSON.stringify(h, null, 2) + '\n');
  return f;
}

test('obiectiveActive: din obiective_noi (doar cu id, în ordine); fără cheie, O1–O5 doar pe profesional', () => {
  assert.deepEqual(R.obiectiveActive({ obiective_noi: { obiective: [{ id: 'N2', titlu: 'b' }, { titlu: 'fără id' }, { id: 'N1', titlu: 'a' }] } }),
    { noi: true, ids: ['N2', 'N1'] });
  assert.deepEqual(R.obiectiveActive({ obiective_noi: { viziune: [] } }), { noi: true, ids: [] });
  assert.deepEqual(R.obiectiveActive({}), { noi: false, ids: R.OBIECTIVE });
  assert.deepEqual(R.obiectiveActive(null), { noi: false, ids: R.OBIECTIVE });
});

test('avertismentele: cheile se verifică față de obiectivele active; un pas personal nu mai e „ignorat” cu obiective_noi', () => {
  const oa = { noi: true, ids: ['N1', 'N2'] };
  assert.deepEqual(R.avertismenteUnul({ obiective: { N1: 'puternică', N2: 'deloc' } }, { obiective: oa }), []);
  assert.ok(R.avertismenteUnul({ obiective: { O3: 'slabă' } }, { obiective: oa }).some((x) => /O3.*obiective_noi/.test(x)));
  assert.deepEqual(R.avertismenteUnul({ obiective: { N2: 'slabă' } }, { profesional: false, obiective: oa }), []);
  assert.ok(R.avertismenteUnul({ obiective: { O1: 'slabă' } }, { profesional: false }).some((x) => /personal/.test(x)));
});

/** `dest verifica --toate`: textul, și când copia are erori vechi (formatul de azi e „nemigrat” pentru dest). */
const verifica = (f) => { try { return dest(f, 'verifica', '--toate'); } catch (e) { return e.message; } };

test('dest verifica: fără avertismente pe cheile noi, nici pe cheile vechi ale unui pas închis; avertizează o cheie veche pe un pas deschis', () => {
  const f = copieNoi();
  const out = verifica(f);
  assert.doesNotMatch(out, /obiectivul „N[12]”/);
  assert.doesNotMatch(out, /d07: obiectivul/);
  assert.doesNotMatch(out, /pas personal \(se ignoră\)/);
  const lj = path.join(f, 'luni', '2026-12.json');
  const l = D.citesteJson(lj);
  l.pasi.find((p) => p.id === 'd01').obiective = { O4: 'slabă' };
  fs.writeFileSync(lj, JSON.stringify(l, null, 2) + '\n');
  assert.match(verifica(f), /d01: obiectivul „O4” nu e în destinatie.json › obiective_noi/);
});

test('cardul: legătura pe orice categorie; „deloc” pe toate = nu se leagă (doar profesionalul e „îl poți lăsa”); board-ul moștenește', () => {
  const f = copieNoi();
  const p = A.pachet(date(f), { ce: 'toate', tot: true });
  const c = (id) => p.find((x) => x.id === id)?.card;
  assert.equal(c('d01').legatura, 'puternică');
  assert.equal(c('d01').principal, 'N1');
  assert.equal(c('d02').legatura, 'deloc');
  assert.equal(c('d02').nu_se_mai_leaga, true);
  assert.equal(c('d10').legatura, 'deloc', 'un pas personal se leagă și el');
  assert.equal(c('d10').nu_se_mai_leaga, false, 'dar nu e împins spre „lasă-l”');
  assert.deepEqual(c('d05').obiective, { N2: 'puternică' });
  assert.equal(p[0].id, 'd02', 'întâi profesionalul care nu se leagă');
  const h = p.find((x) => x.id.startsWith('health-') && x.card.categorie !== 'profesional');
  assert.ok(h, 'un card Health deschis în Tot');
  assert.deepEqual(h.card.obiective, { N2: 'slabă' });
  assert.equal(h.card.rezerva, 'health');
  const w = p.find((x) => x.id.startsWith('wise-'));
  assert.deepEqual(w.card.obiective, { N1: 'slabă' }, 'board-ul WISE moștenește din departamentul lui');
});

test('timpul: minutele se împart pe obiectivele noi, inclusiv pe un pas personal; cheile vechi rămân separate', () => {
  const f = copieNoi();
  const S = (id, a, b) => ({ id, start: `2026-12-01T${a}:00+02:00`, stop: `2026-12-01T${b}:00+02:00` });
  fs.mkdirSync(path.join(f, 'timp'));
  fs.writeFileSync(path.join(f, 'timp', '2026-12.json'), JSON.stringify({ luna: '2026-12', public: false, sesiuni: [
    S('d01', '09:00', '09:30'), S('d05', '10:00', '10:20'), S('d10', '11:00', '11:10'), S('d07', '12:00', '12:15'),
  ] }));
  const r = A.timp(date(f), { de_la: '2026-12-01', pana_la: '2026-12-31' });
  assert.deepEqual(r.pe_obiectiv, { N1: 30, N2: 20, O1: 15 });
  assert.equal(r.nu_se_mai_leaga, 10);
});

test('aplicația: același pachet și același timp ca în JS, pe obiectivele noi', { skip: !areApp && 'aplicația nu e construită' }, () => {
  const f = copieNoi();
  fs.mkdirSync(path.join(f, 'timp'));
  fs.writeFileSync(path.join(f, 'timp', '2026-12.json'), JSON.stringify({ luna: '2026-12', public: false, sesiuni: [
    { id: 'd01', start: '2026-12-01T09:00:00+02:00', stop: '2026-12-01T09:30:00+02:00' },
    { id: 'd05', start: '2026-12-01T10:00:00+02:00', stop: '2026-12-01T10:20:00+02:00' },
    { id: 'd07', start: '2026-12-01T12:00:00+02:00', stop: '2026-12-01T12:15:00+02:00' },
  ] }));
  const norm = (o) => JSON.parse(JSON.stringify(o, (k, v) => (v === null ? undefined : v)));
  const chei = ['id', 'tip', 'legatura', 'rezerva', 'principal', 'nu_se_mai_leaga', 'obiective'];
  const alege = (x) => norm(Object.fromEntries(chei.map((k) => [k, x[k]])));
  for (const tot of [false, true]) {
    const js = A.pachet(date(f), { ce: 'toate', tot }).map((e) => alege({ id: e.id, ...e.card }));
    const ap = JSON.parse(aplicatia(f, '--pachet-cifre', '--ce', 'toate', ...(tot ? ['--tot'] : []))).map(alege);
    assert.deepEqual(ap, js);
  }
  const ta = JSON.parse(aplicatia(f, '--timp-cifre', '--de-la', '2026-12-01'));
  assert.deepEqual(ta.pe_obiectiv, { N1: 30, N2: 20, O1: 15 });
});

test('captura Focus și „Timp” cu obiectivele noi se desenează fără erori', { skip: !areApp && 'aplicația nu e construită' }, () => {
  const f = copieNoi();
  for (const a of [['--card', 'd01'], ['--ce', 'personal', '--card', 'd10'], ['--timp', 'luna']]) {
    const png = path.join(f, `ob-${a.join('-')}.png`);
    const out = aplicatia(f, '--ecran', 'unul', ...a, '--latime', '1100', '--inaltime', '668', '--captura', png);
    assert.doesNotMatch(out, /Fatal/);
    assert.ok(fs.statSync(png).size > 10000);
  }
});

test('importul de board păstrează `obiective` scrise de mână în instantaneu (Health → N2)', () => {
  const f = copieNoi();
  const dir = fs.mkdtempSync(path.join(f, 'trello-'));
  fs.writeFileSync(path.join(dir, 'board-p1.json'), JSON.stringify({ cards: { nodes: [{ id: 'ari:x/card/c1', name: 'Un card inventat',
    desc: '', list: { name: 'Objectives' }, members: [], due: null, lastActivityAt: '2026-12-01T10:00:00.000Z', closed: false }] } }));
  execFileSync(process.execPath, [path.resolve(AICI, '../importa-board.mjs'), '--board', 'health', '--trello', dir, '--date', f],
    { encoding: 'utf8', env: { ...process.env, DESTINATIE_AZI: Z } });
  const h = D.citesteJson(path.join(f, 'externe', 'health.json'));
  assert.deepEqual(h.obiective, ['N2']);
  assert.equal(h.carduri.length, 1);
});
