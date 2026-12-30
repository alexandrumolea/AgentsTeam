// Tabul Departamente (D-152): principiile citite tolerant, rândul „Planul și oamenii”, vecinii din listă (↑ ↓) și starea veche
// reluată după repornire. Aplicația construită (DESTINATIE_APP alege alt build) față de departamente.json și reguli.mjs.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { APP, EXEMPLU, aplicatia, copie, ultimaLinie } from './acum-exemplu.mjs';

const skip = !fs.existsSync(APP) && 'aplicația nu e construită';
const cifre = (f) => ultimaLinie(aplicatia(f, '--departamente-ecran-cifre'));
const cuCopie = (schimba, verifica) => {
  const f = copie();
  try {
    const u = path.join(f, 'departamente.json');
    const d = JSON.parse(fs.readFileSync(u, 'utf8'));
    schimba(d);
    fs.writeFileSync(u, JSON.stringify(d, null, 2));
    verifica(cifre(f), d);
  } finally { fs.rmSync(f, { recursive: true, force: true }); }
};

test('principiile: ordinea din fișier, propunere doar la confirmat: false, sursa cu anul doar când nu e cel curent', { skip }, () => {
  const r = cifre(EXEMPLU);
  const json = JSON.parse(fs.readFileSync(path.join(EXEMPLU, 'departamente.json'), 'utf8')).departamente;
  assert.deepEqual(r.departamente.map((d) => [d.id, d.principii.map((p) => p.titlu)]), json.map((d) => [d.id, (d.principii ?? []).map((p) => p.titlu)]));
  const ls = r.departamente.find((d) => d.id === 'delivery-learning-studio').principii;
  assert.equal(ls[0].sursa, 'Tudor, 12.11');
  assert.deepEqual(ls.map((p) => p.propunere), [false, true, false, false, false]);
  assert.equal(ls[0].eticheta, 'Principiul 1: Întâi mâinile, apoi teoria. Lutul ajunge pe masă în primele zece minute. De exemplu: prima seară, un bol mic.');
  assert.match(ls[1].eticheta, /^Principiul 2, propunere: Grupuri mici\. /);
  assert.equal(ls[3].sursa, undefined, 'fără sursă și dată: niciun rând');
  const sm = r.departamente.find((d) => d.id === 'social-media').principii[1];
  assert.equal(sm.sursa, 'Maria, 05.10.2025');
  assert.equal(sm.propunere, false, 'fără `confirmat`: niciun semn');
  assert.deepEqual(r.departamente.find((d) => d.id === 'product').principii, [], 'fără `principii`: starea goală');
});

test('un principiu greșit se sare; restul fișierului se citește întreg', { skip }, () => {
  const bun = { titlu: 'Rămâne' };
  cuCopie((d) => {
    const x = Object.fromEntries(d.departamente.map((y) => [y.id, y]));
    x['social-media'].principii = [null, 'text', 7, [], {}, { cum: 'fără titlu' }, { titlu: '  ' }, { titlu: 5 }, { titlu: 'x', cum: { a: 1 } }, bun];
    x.strategy.principii = 'nu e o listă';
    x.product.principii = null;
    x['the-wise'].principii = {};
  }, (r, d) => {
    assert.deepEqual(r.erori, []);
    assert.deepEqual(r.departamente.map((x) => x.id), d.departamente.map((x) => x.id));
    const p = (id) => r.departamente.find((x) => x.id === id).principii.map((y) => y.titlu);
    assert.deepEqual(p('social-media'), ['Rămâne']);
    for (const id of ['strategy', 'product', 'the-wise']) assert.deepEqual(p(id), []);
    assert.equal(p('delivery-learning-studio').length, 5);
  });
});

test('categoriile: o zonă pe categorie, în ordinea primei apariții, cu numere continue; o categorie greșită nu scoate principiul', { skip }, () => {
  const wise = cifre(EXEMPLU).departamente.find((d) => d.id === 'the-wise').principii;
  assert.deepEqual(wise.map((p) => p.categorie), ['Misiunea atelierului', 'Misiunea atelierului', undefined]);
  assert.match(wise[2].eticheta, /^Principiul 3: Atelierul de echipă/);
  const pune = (lista, asteptat) => cuCopie((d) => { d.departamente.find((x) => x.id === 'product').principii = lista; }, (r) => {
    assert.deepEqual(r.erori, []);
    const p = r.departamente.find((x) => x.id === 'product').principii;
    assert.deepEqual(p.map((x) => [x.titlu, x.categorie]), asteptat);
    p.forEach((x, i) => assert.ok(x.eticheta.startsWith(`Principiul ${i + 1}: `), x.eticheta));
  });
  // repetată mai jos (și cu spații): aceeași zonă; zona fără categorie rămâne prima dacă apare prima
  pune([{ titlu: 'a' }, { titlu: 'b', categorie: 'M' }, { titlu: 'c' }, { titlu: 'd', categorie: 'N' }, { titlu: 'e', categorie: ' M ' }],
    [['a', undefined], ['c', undefined], ['b', 'M'], ['e', 'M'], ['d', 'N']]);
  // goală, spații, null sau alt tip: fără categorie, în ordinea din fișier
  pune(['', '  ', null, 5, true, ['M'], { a: 1 }].map((categorie, i) => ({ titlu: `t${i}`, categorie })), [0, 1, 2, 3, 4, 5, 6].map((i) => [`t${i}`, undefined]));
});

test('principii fără număr: numerele continuă după ele; titlurile zonei scad la 18 doar peste 120 de caractere', { skip }, () => {
  const p = (r, id) => r.departamente.find((d) => d.id === id).principii;
  const t = p(cifre(EXEMPLU), 'targul-de-ceramica');
  assert.deepEqual(t.map((x) => [x.numar, x.marime_titlu]), [[1, 18], [2, 18], [undefined, 18]]);
  assert.match(t[2].eticheta, /^Un oraș în care/, 'VoiceOver: doar textul');
  assert.deepEqual(p(cifre(EXEMPLU), 'the-wise').map((x) => x.marime_titlu), [20, 20, 20]);
  const lung = 'x'.repeat(121), prag = 'x'.repeat(120);
  cuCopie((d) => {
    d.departamente.find((x) => x.id === 'product').principii = [{ titlu: 'a', categorie: 'M' }, { titlu: 'b', categorie: 'M', fara_numar: true, confirmat: false },
      { titlu: prag, categorie: 'M' }, { titlu: lung, categorie: 'N' }, { titlu: 'c', categorie: 'N', fara_numar: 'da' }, { titlu: lung, fara_numar: 1 }, { titlu: 'd', fara_numar: null }];
  }, (r) => {
    assert.deepEqual(r.erori, []);
    const l = p(r, 'product');
    assert.deepEqual(l.map((x) => x.numar), [1, undefined, 2, 3, 4, 5, 6], 'alt tip decât true/false: cu număr');
    assert.deepEqual(l.map((x) => x.marime_titlu), [20, 20, 20, 18, 18, 20, 20], 'zona fără categorie rămâne la 20');
    assert.equal(l[1].eticheta, 'Propunere: b.');
  });
});

test('cratima dintre două litere e legată doar la afișare', { skip }, () => {
  cuCopie((d) => { d.departamente.find((x) => x.id === 'product').principii = [{ titlu: 'Pentru a-i ajuta, să-i ajutăm: 2027-01, ceva - altceva, într-un an' }]; }, (r) => {
    const [x] = r.departamente.find((d) => d.id === 'product').principii;
    const j = '\u2060-\u2060';
    assert.equal(x.afisat, `Pentru a${j}i ajuta, să${j}i ajutăm: 2027-01, ceva - altceva, într${j}un an`);
    assert.ok(!x.titlu.includes('\u2060') && !x.eticheta.includes('\u2060'), 'datele și VoiceOver: neatinse');
  });
});

test('business-urile: a doua grupă, oriunde ar fi în fișier; un `tip` necunoscut sau lipsă e departament', { skip }, () => {
  cuCopie((d) => {
    const b = d.departamente.splice(d.departamente.findIndex((x) => x.id === 'the-wise'), 1)[0];
    d.departamente.unshift(b);
    d.departamente.find((x) => x.id === 'strategy').tip = 'Business';
    d.departamente.find((x) => x.id === 'product').tip = ['business'];
    d.departamente.find((x) => x.id === 'social-media').tip = null;
  }, (r) => {
    assert.deepEqual(r.erori, []);
    const ids = r.departamente.map((d) => d.id);
    assert.deepEqual(ids.slice(-2), ['the-wise', 'targul-de-ceramica']);
    assert.deepEqual(r.departamente.filter((d) => d.business).map((d) => d.id), ids.slice(-2));
    assert.equal(r.lipsa, ids[0], 'primul la pornire e primul de pe ecran');
    assert.equal(r.departamente.at(-3).jos, 'the-wise', '↓ de la ultimul departament la primul business');
    assert.equal(r.departamente.at(-1).jos, 'targul-de-ceramica');
  });
  cuCopie((d) => { for (const x of d.departamente) delete x.tip; }, (r, d) => {
    assert.ok(r.departamente.every((x) => !x.business));
    assert.deepEqual(r.departamente.map((x) => x.id), d.departamente.map((x) => x.id));
  });
});

test('„Planul și oamenii” numără action planul; ↑ ↓ se opresc la capete; un id dispărut deschide primul', { skip }, () => {
  const r = cifre(EXEMPLU);
  const ap = ultimaLinie(aplicatia(EXEMPLU, '--departamente-cifre')).action_plan;
  for (const d of r.departamente) {
    const n = ap[d.id].length;
    if (n === 0) assert.equal(d.plan, 'niciun pas deschis');
    else assert.match(d.plan, new RegExp(n === 1 ? '^1 pas deschis(,|$)' : `^${n} (de )?pași deschiși(,|$)`));
    assert.doesNotMatch(d.plan, /(^|, )0 /, 'bucățile cu zero lipsesc');
  }
  const ids = r.departamente.map((d) => d.id);
  assert.deepEqual(r.departamente.map((d) => d.sus), [ids[0], ...ids.slice(0, -1)]);
  assert.deepEqual(r.departamente.map((d) => d.jos), [...ids.slice(1), ids.at(-1)]);
  assert.equal(r.lipsa, ids[0]);
});

test('fără departamente: nicio pagină, nicio eroare', { skip }, () => {
  cuCopie((d) => { d.departamente = []; }, (r) => { assert.deepEqual(r.departamente, []); assert.equal(r.lipsa, undefined); });
});

test('repornirea: starea veche „echipa” cu departamente: true e tabul nou; restul rămâne', { skip }, () => {
  const s = (o) => ({ filtru: JSON.parse('{}'), ...o });
  const r = ultimaLinie(aplicatia(EXEMPLU, '--reia-cifre', JSON.stringify([
    s({ ecran: 'echipa', departamente: true }), s({ ecran: 'echipa', departamente: false }), s({ ecran: 'personal', departamente: true }),
    s({ ecran: 'departamente', departament: 'product' }), s({ ecran: 'luna:2026-12', departamente: false }),
  ])));
  assert.deepEqual(r, [{ ecran: 'departamente' }, { ecran: 'echipa' }, { ecran: 'personal' }, { ecran: 'departamente', departament: 'product' }, { ecran: 'acum' }]);
});
