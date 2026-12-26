// Pagina ⌘3 de la zero (Alex, 2026-12-19): destinatie.json › obiective_noi = viziunea (trei idei, „Viziune și misiune”)
// și obiectivele confirmate. Aici: validarea din `dest verifica`, scrierea `dest obiectiv-nou` (sub lacăt, restul fișierului
// neatins) și citirea tolerantă din aplicație. Textele sunt inventate și neutre.

import { test } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import * as R from '../reguli.mjs';
import * as D from '../date.mjs';
import { APP, copie, dest, aplicatia, ultimaLinie } from './acum-exemplu.mjs';

const VIZIUNE = ['Fac ceramică încet, cu mâinile.', 'Fac un atelier mic.', 'Fac loc oamenilor să învețe.'];

/** Copia exemplului, cu obiective_noi scris de mână la final (cum l-a scris Tudor în datele reale). */
function cuObiective(obiective = [], strategii = undefined) {
  const f = copie();
  const p = path.join(f, 'destinatie.json');
  const d = D.citesteJson(p);
  d.obiective_noi = { revizuit: '2026-12-19', viziune: VIZIUNE, obiective, ...(strategii === undefined ? {} : { strategii }), nota: 'pentru echipă' };
  fs.writeFileSync(p, JSON.stringify(d, null, 2) + '\n');
  return f;
}

test('valideazaObiectiveNoi: forma bună trece; câmpurile greșite sunt erori, restul atenționări', () => {
  assert.deepEqual(R.valideazaObiectiveNoi(undefined), { erori: [], avertismente: [] });
  const bun = { revizuit: '2026-12-19', viziune: VIZIUNE, obiective: [{ id: 'N1', titlu: 'Un titlu', cum_il_recunosc: 'O propoziție.', termen: '2027-03-31' }, { titlu: 'Fără restul' }] };
  assert.deepEqual(R.valideazaObiectiveNoi(bun), { erori: [], avertismente: [] });

  const r = R.valideazaObiectiveNoi({
    revizuit: '19.12.2026', viziune: VIZIUNE,
    obiective: [{ id: 'N1', titlu: '' }, { id: 'N1', titlu: 'Doi', termen: '2027-3-31' }, 'text', { titlu: 'Trei', culoare: 'roșu' }],
  });
  assert.equal(r.erori.length, 5, r.erori.join('\n'));
  assert.ok(r.erori.some((x) => /revizuit/.test(x)));
  assert.ok(r.erori.some((x) => /\[1\]: lipsește titlul/.test(x)));
  assert.ok(r.erori.some((x) => /id dublat N1/.test(x)));
  assert.ok(r.erori.some((x) => /termenul „2027-3-31”/.test(x)));
  assert.ok(r.erori.some((x) => /\[3\]: trebuie să fie un obiect/.test(x)));
  assert.ok(r.avertismente.some((x) => /culoare: câmp necunoscut/.test(x)));

  assert.match(R.valideazaObiectiveNoi({ viziune: 'o propoziție' }).erori[0], /listă de propoziții/);
  assert.match(R.valideazaObiectiveNoi([]).erori[0], /obiect/);
  const a = R.valideazaObiectiveNoi({ viziune: ['Una — cu em-dash', 'b', 'c', 'd', 'e'], obiective: [] }).avertismente;
  assert.ok(a.some((x) => /em-dash/.test(x)) && a.some((x) => /5 propoziții/.test(x)));
});

test('idObiectivNou: N1, N2… după cel mai mare N, fără să se uite la alte id-uri', () => {
  assert.equal(R.idObiectivNou([]), 'N1');
  assert.equal(R.idObiectivNou([{ id: 'N1' }, { id: 'O3' }, { titlu: 'fără id' }, { id: 'N7' }]), 'N8');
});

test('dest obiectiv-nou: scrie sub lacăt doar în obiective_noi; restul fișierului rămâne octet cu octet', () => {
  const f = cuObiective();
  const p = path.join(f, 'destinatie.json');
  const inainte = fs.readFileSync(p, 'utf8');
  assert.equal(dest(f, 'obiectiv-nou', '--cine', 'tudor', '--titlu', 'Primul obiectiv', '--cum', 'Îl recunosc așa.', '--termen', '2027-03-31'),
    'N1: obiectivul 1, „Primul obiectiv”, până pe 2027-03-31');
  const j = JSON.parse(dest(f, 'obiectiv-nou', '--cine', 'tudor', '--titlu', '  Al doilea  ', '--json'));
  assert.deepEqual(j, { id: 'N2', titlu: 'Al doilea' });
  const dupa = fs.readFileSync(p, 'utf8');
  const d = JSON.parse(dupa);
  assert.deepEqual(d.obiective_noi.obiective, [
    { id: 'N1', titlu: 'Primul obiectiv', cum_il_recunosc: 'Îl recunosc așa.', termen: '2027-03-31' }, { id: 'N2', titlu: 'Al doilea' }]);
  assert.deepEqual(d.obiective_noi.viziune, VIZIUNE);
  assert.equal(d.obiective_noi.nota, 'pentru echipă');
  // tot ce e înainte de obiective_noi e neatins (fraza, ariile, formatarea)
  const k = inainte.indexOf('"obiective_noi"');
  assert.equal(dupa.slice(0, k), inainte.slice(0, k));
  assert.ok(!fs.existsSync(path.join(f, '.dest.lock')), 'lacătul s-a eliberat');
  assert.match(dest(f, 'verifica'), /, 0 erori/);
});

test('dest obiectiv-nou: refuză fără titlu, cu termen greșit sau fără obiective_noi, fără să scrie', () => {
  const f = cuObiective();
  const p = path.join(f, 'destinatie.json');
  const inainte = fs.readFileSync(p, 'utf8');
  assert.throws(() => dest(f, 'obiectiv-nou', '--cine', 'tudor'), /--titlu/);
  assert.throws(() => dest(f, 'obiectiv-nou', '--cine', 'tudor', '--titlu', 'x', '--termen', '31.03.2027'), /AAAA-LL-ZZ/);
  assert.throws(() => dest(f, 'obiectiv-nou', '--titlu', 'x'), /--cine/);
  assert.equal(fs.readFileSync(p, 'utf8'), inainte);
  const g = copie();
  assert.throws(() => dest(g, 'obiectiv-nou', '--cine', 'tudor', '--titlu', 'x'), /nu are obiective_noi/);
});

test('intervalCheie: găsește valoarea doar la primul nivel, și cu ghilimele, acolade și „obiective_noi” în texte', () => {
  const t = '{\n  "a": { "obiective_noi": 1 },\n  "b": "text cu } și \\" și \\"obiective_noi\\"",\n  "obiective_noi": { "x": [1, {"y": "}"}] },\n  "c": 2\n}\n';
  const r = D.intervalCheie(t, 'obiective_noi');
  assert.equal(t.slice(r[0], r[1]), '{ "x": [1, {"y": "}"}] }');
  assert.equal(D.intervalCheie(t, 'lipsa'), null);
  const u = '{ "c": 2, "obiective_noi": null }';
  assert.equal(u.slice(...D.intervalCheie(u, 'obiective_noi')), 'null');
});

test('dest verifica: erorile din obiective_noi apar la verificare', () => {
  const f = cuObiective([{ titlu: 'Bun' }, { titlu: '', termen: 'mâine' }]);
  assert.throws(() => dest(f, 'verifica'), (e) => /destinatie\.json: obiective_noi\.obiective\[2\]: lipsește titlul/.test(e.message)
    && /termenul „mâine”/.test(e.message));
});

test('aplicația: citire tolerantă; fără cheie, ⌘3 rămâne ecranul vechi; așezarea după numărul de obiective', (t) => {
  if (!fs.existsSync(APP)) { t.skip('aplicația nu e construită'); return; }
  assert.deepEqual(ultimaLinie(aplicatia(copie(), '--obiective-cifre')), { ecran: 'arii' });

  const f = cuObiective([
    { id: 'N1', titlu: ' Primul ', cum_il_recunosc: 'Așa.', termen: '2027-03-31' },
    { id: 'N2', titlu: '' },                          // fără titlu: nu apare
    { titlu: 'Fără id', termen: '31.03.2027' },       // termen greșit: apare fără termen
    'text',                                           // nu e obiect: nu apare
    { id: 'N4', titlu: 'Al patrulea', cum_il_recunosc: '   ' },
  ]);
  const r = ultimaLinie(aplicatia(f, '--obiective-cifre'));
  assert.equal(r.ecran, 'obiective');
  assert.equal(r.asezare, 1);
  assert.deepEqual(r.obiective_noi, {
    revizuit: '2026-12-19', viziune: VIZIUNE,
    obiective: [{ id: 'N1', titlu: 'Primul', cum_il_recunosc: 'Așa.', termen: '2027-03-31' }, { titlu: 'Fără id' }, { id: 'N4', titlu: 'Al patrulea' }],
  });

  // o viziune scrisă greșit nu strică tot fișierul (restul aplicației se citește mai departe)
  const g = cuObiective();
  const p = path.join(g, 'destinatie.json');
  const d = D.citesteJson(p);
  d.obiective_noi = { viziune: 'o singură frază', obiective: 'nimic' };
  fs.writeFileSync(p, JSON.stringify(d, null, 2));
  assert.deepEqual(ultimaLinie(aplicatia(g, '--obiective-cifre')), { ecran: 'obiective', asezare: 0, obiective_noi: { viziune: [], obiective: [] } });

  const sase = cuObiective(Array.from({ length: 6 }, (_, i) => ({ titlu: `Obiectivul ${i + 1}` })));
  assert.equal(ultimaLinie(aplicatia(sase, '--obiective-cifre')).asezare, 2);
});

test('aplicația: pagina se desenează cu 0 și cu 4 obiective (captura nu e goală)', (t) => {
  if (!fs.existsSync(APP)) { t.skip('aplicația nu e construită'); return; }
  for (const n of [0, 4]) {
    const f = cuObiective(Array.from({ length: n }, (_, i) => ({ titlu: `Obiectivul ${i + 1}`, termen: '2027-06-30' })));
    const png = path.join(f, `cap-${n}.png`);
    aplicatia(f, '--ecran', 'destinatie', '--captura', png, '--latime', '1280', '--inaltime', '800');
    const b = fs.readFileSync(png);
    assert.equal(b.readUInt32BE(16), 2560, 'lățimea @2x');
    assert.equal(b.readUInt32BE(20), 1600, 'înălțimea @2x');
    assert.ok(b.length > 100_000, `captura cu ${n} obiective are conținut (${b.length} octeți)`);
  }
});

// ---------- strategiile (Alex, 2026-12-26) ----------

const STRATEGII = [{ id: 'ST1', titlu: 'Deschide atelierul sâmbăta' }, { id: 'ST2', titlu: 'Învață glazura cu cenușă', luna: '2027-03' }];

test('valideazaObiectiveNoi, strategiile: forma bună trece fără atenționări; titlul, id-ul dublat și luna greșită sunt erori', () => {
  const v = (strategii) => R.valideazaObiectiveNoi({ viziune: VIZIUNE, obiective: [{ id: 'ST1', titlu: 'Același id la un obiectiv nu deranjează' }], strategii });
  assert.deepEqual(v(STRATEGII), { erori: [], avertismente: [] });
  assert.deepEqual(v([]), { erori: [], avertismente: [] });

  const r = v([{ id: 'ST1', titlu: ' ' }, { id: 'ST1', titlu: 'Doi', luna: '2027-13' }, 'text', { titlu: 'Trei', luna: 'martie', termen: '2027-03-31' }]);
  assert.equal(r.erori.length, 5, r.erori.join('\n'));
  assert.ok(r.erori.some((x) => /strategii\[1\]: lipsește titlul/.test(x)));
  assert.ok(r.erori.some((x) => /strategii\[2\]: id dublat ST1/.test(x)));
  assert.ok(r.erori.some((x) => /strategii\[2\]: luna „2027-13”/.test(x)));
  assert.ok(r.erori.some((x) => /strategii\[3\]: trebuie să fie un obiect/.test(x)));
  assert.ok(r.erori.some((x) => /strategii\[4\]: luna „martie”/.test(x)));
  assert.ok(r.avertismente.some((x) => /strategii\[4\]\.termen: câmp necunoscut/.test(x)));
  assert.match(v('una').erori[0], /strategii trebuie să fie o listă/);
  assert.ok(v([{ titlu: 'Una — cu em-dash' }, ...'abcd'].map((x) => (typeof x === 'string' ? { titlu: x } : x))).avertismente
    .some((x) => /em-dash/.test(x)));
  assert.ok(v([...'abcde'].map((titlu) => ({ titlu }))).avertismente.some((x) => /5 strategii/.test(x)));
});

test('dest: verifica nu mai dă „câmp necunoscut” la strategii, iar obiectiv-nou le lasă cum sunt', () => {
  const f = cuObiective([], STRATEGII);
  const v = dest(f, 'verifica');
  assert.match(v, /, 0 erori/);
  assert.doesNotMatch(v, /strategii/);
  dest(f, 'obiectiv-nou', '--cine', 'tudor', '--titlu', 'Un obiectiv');
  assert.deepEqual(D.citesteJson(path.join(f, 'destinatie.json')).obiective_noi.strategii, STRATEGII);
});

test('aplicația: strategiile se citesc tolerant, iar numele lunii vine din date', (t) => {
  if (!fs.existsSync(APP)) { t.skip('aplicația nu e construită'); return; }
  const cifre = (strategii) => ultimaLinie(aplicatia(cuObiective([], strategii), '--obiective-cifre'));
  const r = cifre([
    { id: 'ST1', titlu: ' Prima ' }, { id: 'ST2', titlu: 'A doua', luna: '2027-03' },
    { titlu: 'Luna greșită: apare fără lună', luna: '2027-13' }, { titlu: 'Luna nu e text', luna: 3 },
    { id: 'ST5', titlu: '  ' }, 'text', null,          // fără titlu sau fără formă: nu apar
  ]);
  assert.deepEqual(r.obiective_noi.strategii, [{ id: 'ST1', titlu: 'Prima' }, { id: 'ST2', titlu: 'A doua', luna: '2027-03' },
    { titlu: 'Luna greșită: apare fără lună' }, { titlu: 'Luna nu e text' }]);
  assert.deepEqual(r.directia, ['Direcția lunii martie']);

  // fără strategii bune, pagina e cea de dinainte, iar restul se citește mai departe
  for (const rau of ['o frază', [], ['text'], null, { a: 1 }]) {
    const x = cifre(rau);
    assert.equal(x.ecran, 'obiective');
    assert.deepEqual(x.obiective_noi, { revizuit: '2026-12-19', viziune: VIZIUNE, obiective: [] });
  }
});

test('aplicația: pagina cu strategii se desenează, și diferă de cea fără', (t) => {
  if (!fs.existsSync(APP)) { t.skip('aplicația nu e construită'); return; }
  const cap = (strategii) => {
    const f = cuObiective([{ titlu: 'Un obiectiv' }], strategii);
    const png = path.join(f, 'cap.png');
    aplicatia(f, '--ecran', 'destinatie', '--captura', png, '--latime', '1280', '--inaltime', '800');
    return fs.readFileSync(png);
  };
  const cu = cap(STRATEGII), fara = cap(undefined);
  assert.equal(cu.readUInt32BE(16), 2560);
  assert.equal(cu.readUInt32BE(20), 1600);
  assert.ok(cu.length > 100_000);
  assert.ok(!cu.equals(fara));
});
