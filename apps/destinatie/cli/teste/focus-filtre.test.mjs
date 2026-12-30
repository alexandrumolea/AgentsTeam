// Focus mode: filtrele Azi / Tot × categoria × departamentul (Alex, 2026-12-20), planul de social media citit (externe/social.json)
// și „Gata” local pe un card de board (`gata_local`). Aplicația și JS dau aceleași carduri; pe copii din date-exemplu.
// Titlurile planului de social media de aici sunt inventate.

import { test } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import * as A from '../acum.mjs';
import * as D from '../date.mjs';
import * as R from '../reguli.mjs';
import { BOARDURI, dinTitluSocial, instantaneuLista, pastreazaGataLocal } from '../importa-board.mjs';
import { APP, Z, aplicatia, copie, copieV2, date, dest } from './acum-exemplu.mjs';

const ARE_APP = fs.existsSync(APP);

/** O listă citită de pe Planning, ca `trelloReadList get` (id și nume). */
function listaSocial() {
  const d = fs.mkdtempSync(path.join(os.tmpdir(), 'dest-social-'));
  fs.writeFileSync(path.join(d, 'lista-2026-12-03.json'), JSON.stringify({
    lista: 'Social Media Plan', citit_la: Z, carduri: [
      { id: 'c00000000000000000000001', name: '01.12 · 👤 Alex · Postarea despre echipe' },
      { id: 'c00000000000000000000002', name: 'De ales · 👤 Alex · Carusel pentru comunitate' },
      { id: 'c00000000000000000000003', name: '22.12 – 05.01 · Pauză de sărbători' },
      { id: 'c00000000000000000000004', name: '12.01 · 🤖 Clara · Articolul de ianuarie' },
      { id: 'c00000000000000000000005', name: 'Februarie · 💡 Idee de serie, raportul de piață' },
    ],
  }, null, 2));
  return d;
}

/** O copie cu planul de social media importat (formatul de azi sau v3). */
function cuSocial(f) {
  const { v } = instantaneuLista(BOARDURI.social, listaSocial(), { acum: `${Z}T07:30:00+02:00` });
  D.scrieExtern(f, 'social.json', v);
  return f;
}
const SOC = (n) => `social-media-plan-c0000000000000000000000${n}`;

// ---------- titlurile planului de social media ----------

test('planul de social media: data din titlu (cu anul dedus), owner-ul din 👤/🤖, luna fără zi, ideea fără owner, pauza sărită', () => {
  assert.deepEqual(dinTitluSocial('15.12 · 👤 Alex · Postare', '2026-12-20'), { termen: '2026-12-15', luna: null, owner: 'alex', titlu: 'Postare', pauza: false });
  assert.equal(dinTitluSocial('12.01 · 🤖 Clara · Articol', '2026-12-20').termen, '2027-01-12');
  assert.equal(dinTitluSocial('12.01 · 🤖 Clara · Articol', '2026-12-20').owner, 'clara');
  assert.deepEqual(dinTitluSocial('Februarie · 💡 O idee, cu virgulă', '2026-12-20'), { termen: null, luna: '2027-02', owner: null, titlu: 'O idee, cu virgulă', pauza: false });
  assert.deepEqual(dinTitluSocial('De ales · 👤 Alex · Carusel', '2026-12-20'), { termen: null, luna: null, owner: 'alex', titlu: 'Carusel', pauza: false });
  assert.equal(dinTitluSocial('21.12 – 11.01 · Pauză de sărbători', '2026-12-20').pauza, true);
  assert.equal(dinTitluSocial('21.12 – 11.01 · 👤 Alex · Campanie', '2026-12-20').pauza, false, 'o perioadă cu owner e o sarcină');
});

test('importul listei: action plan la Social media, fără pauză, fără erori de validare; luna fără zi pune cardul în februarie', () => {
  const { v, note } = instantaneuLista(BOARDURI.social, listaSocial());
  assert.equal(v.carduri.length, 4);
  assert.ok(note.some((n) => /Pauză/.test(n)));
  assert.ok(v.carduri.every((c) => c.stare === 'action plan' && c.lista === 'Social Media Plan'));
  assert.equal(v.departament, 'social-media');
  assert.deepEqual(R.valideazaExterne([v], { departamente: D.citesteJson(path.join(copie(), 'departamente.json')) }), []);
  const l = R.lucruriExterne([v], Z);
  assert.equal(l.find((x) => x.titlu.startsWith('Idee')).luna, '2027-02');
  assert.equal(l.find((x) => x.titlu.startsWith('Articolul')).luna, '2027-01');
  assert.equal(l.find((x) => x.titlu.startsWith('Carusel')).luna, '2026-12');
});

// ---------- Tot ----------

test('Tot: și pașii altora, din toate lunile, de pe board-uri (și din afara action planului) și din planul de social media', () => {
  const f = cuSocial(copieV2());
  const azi = A.pachet(date(f), { ce: 'toate' }).map((e) => e.id);
  const tot = A.pachet(date(f), { ce: 'toate', tot: true });
  const id = tot.map((e) => e.id);
  for (const x of azi) assert.ok(id.includes(x), `${x} din Azi e și în Tot`);
  assert.ok(id.includes('d04') && id.includes('d11'), 'pașii agenților, și din ianuarie');
  assert.ok(id.includes('wise-a00000000000000000000004'), 'backlogul de pe board');
  assert.ok(id.includes(SOC(1)) && id.includes(SOC(5)));
  assert.ok(!id.includes(SOC(3)), 'pauza nu e o sarcină');
  // întâi ce e la Alex, apoi după termen
  const prim = tot.findIndex((e) => !A.alMeu(e));
  assert.ok(prim > 0 && tot.slice(prim).every((e) => !A.alMeu(e)), 'cele la Alex sunt primele');
  const termene = tot.slice(0, prim).map((e) => e.termen ?? '9999');
  assert.deepEqual(termene, [...termene].sort(), 'la Alex: după termen, fără termen la final');
  // de unde vine
  const du = Object.fromEntries(tot.map((e) => [e.id, e.de_unde]));
  assert.equal(du.d04, 'Decembrie');
  assert.equal(du.d11, 'Decembrie', 'pasul stă în luna din fișier (decembrie), cu termen în ianuarie');
  assert.equal(du['wise-a00000000000000000000004'], 'WISE › Backlog');
  assert.equal(du[SOC(1)], 'Social Media Plan');
  assert.equal(du['azi-3'], 'Azi');
});

test('departamentul: doar cele cu carduri, cu numărul lor; cu carduri din altă categorie, categoria trece pe „toate”', () => {
  const f = cuSocial(copieV2());
  const d = date(f);
  const deps = A.departamenteUnul(d, { tot: true });
  const soc = deps.find((x) => x.id === 'social-media');
  assert.ok(soc && soc.n === A.pachet(d, { ce: 'toate', departament: 'social-media', tot: true }).length);
  assert.ok(deps.every((x) => x.n > 0));
  assert.equal(deps.at(-1).id, 'personal', 'Personal la final');
  assert.ok(!A.departamenteUnul(d, { tot: true, ce: 'profesional' }).some((x) => x.id === 'personal'), 'pe Profesional, Personal nu apare');
  assert.equal(deps.reduce((s, x) => s + x.n, 0), A.pachet(d, { ce: 'toate', tot: true }).length);
  assert.equal(A.ceCuDepartament(d, 'profesional', 'personal'), 'toate');
  assert.equal(A.ceCuDepartament(d, 'profesional', 'social-media', { tot: true }), 'profesional');
  assert.match(dest(f, 'pachet', '--departament', 'personal'), /\(toate · Personal\)/);
  assert.match(dest(f, 'pachet', '--tot', '--departamente'), /Social Media/);
  // ordinea rămâne cea din pachet
  const tot = A.pachet(d, { ce: 'toate', tot: true }).map((e) => e.id);
  const dep = A.pachet(d, { ce: 'toate', departament: 'social-media', tot: true }).map((e) => e.id);
  assert.deepEqual(dep, tot.filter((x) => dep.includes(x)));
});

test('filtrul: departamente, business-uri, Coordonare, Personal, oriunde ar fi business-ul în fișier; aplicația = JS', () => {
  const f = cuSocial(copieV2());
  const u = path.join(f, 'departamente.json');
  const j = JSON.parse(fs.readFileSync(u, 'utf8'));
  j.departamente.sort((a, b) => (b.id === 'the-wise') - (a.id === 'the-wise'));   // The Wise primul în fișier
  fs.writeFileSync(u, JSON.stringify(j));
  const deps = A.departamenteUnul(date(f), { tot: true });
  const ids = deps.map((x) => x.id), business = j.departamente.filter((d) => d.tip === 'business').map((d) => d.id);
  const rang = (id) => (id === 'personal' ? 3 : id === 'fara' ? 2 : business.includes(id) ? 1 : 0);
  assert.ok(ids.includes('the-wise') && rang(ids[0]) === 0);
  assert.deepEqual(ids.map(rang), ids.map(rang).sort());
  if (ARE_APP) assert.deepEqual(JSON.parse(aplicatia(f, '--departamente-unul-cifre', '--ce', 'toate', '--tot')), deps);
});

// ---------- aplicația = JS ----------

const forma = (e) => ({ id: e.id, tip: e.card.tip, legatura: e.card.legatura, rezerva: e.card.rezerva, principal: e.card.principal,
  ce_e_de_facut: e.card.ce_e_de_facut, recomandare: e.card.recomandare, obiective: e.card.obiective, nu_se_mai_leaga: e.card.nu_se_mai_leaga,
  nu_acum: e.card.nu_acum, motive: e.motive, banda: e.banda, de_unde: e.de_unde, owner: e.owner });
const fara = (o) => JSON.parse(JSON.stringify(o, (k, v) => (v === null ? undefined : v)));

for (const [nume, fa] of [['formatul de azi', () => cuSocial(copieV2())], ['v3', () => cuSocial(copie())]]) {
  test(`aplicația și JS dau aceleași carduri pe Azi/Tot × categorie × departament (${nume})`, { skip: !ARE_APP && 'aplicația nu e construită' }, () => {
    const f = fa();
    const d = date(f);
    for (const tot of [false, true]) {
      const deps = A.departamenteUnul(d, { tot });
      for (const ce of ['profesional', 'personal', 'toate']) {
        assert.deepEqual(JSON.parse(aplicatia(f, '--departamente-unul-cifre', '--ce', ce, ...(tot ? ['--tot'] : []))), A.departamenteUnul(d, { tot, ce }), `departamentele, ${ce}, tot=${tot}`);
        for (const dep of [null, ...deps.map((x) => x.id)]) {
          const js = A.pachet(d, { ce: A.ceCuDepartament(d, ce, dep, { tot }), departament: dep, tot }).map(forma);
          const ap = JSON.parse(aplicatia(f, '--pachet-cifre', '--ce', ce, ...(dep ? ['--departament', dep] : []), ...(tot ? ['--tot'] : [])));
          assert.deepEqual(fara(ap), fara(js), `${ce} ${dep ?? '-'} tot=${tot}`);
        }
      }
    }
  });
}

// ---------- Gata pe un card de board ----------

test('Gata pe un card de board: doar local (gata_local), închis în ziua aceea; importul îl păstrează; ⌘Z îl scoate', { skip: !ARE_APP && 'aplicația nu e construită' }, () => {
  const f = cuSocial(copieV2());
  const u = path.join(f, 'externe', 'social.json');
  const inainte = fs.readFileSync(u, 'utf8');
  assert.equal(aplicatia(f, '--gata-unul', SOC(1), '--anuleaza'), `${SOC(1)} gata anulat`);
  assert.equal(fs.readFileSync(u, 'utf8'), inainte, 'anularea lasă fișierul exact cum era');
  assert.equal(aplicatia(f, '--gata-unul', SOC(1)), `${SOC(1)} gata`);
  const v = D.citesteJson(u);
  assert.equal(v.carduri.find((c) => c.id === 'c00000000000000000000001').gata_local, Z);
  assert.ok(!A.pachet(date(f), { ce: 'toate', tot: true }).some((e) => e.id === SOC(1)));
  const el = A.elemente(date(f)).find((e) => e.id === SOC(1));
  assert.equal(el.stare, 'gata');
  assert.equal(el.inchis.data, Z);
  assert.match(dest(f, 'gata-local'), /1 de mutat pe Done/);
  assert.match(dest(f, 'gata-local'), /Postarea despre echipe/);
  // importul de mâine: cardul încă nu e în Done → rămâne bifat
  const { v: nou } = instantaneuLista(BOARDURI.social, listaSocial());
  assert.equal(pastreazaGataLocal(nou, v), 1);
  assert.equal(nou.carduri.find((c) => c.id === 'c00000000000000000000001').gata_local, Z);
  // după ce ședința l-a mutat pe Done, nu mai e nevoie de bifa locală
  const done = { ...nou, carduri: nou.carduri.map((c) => ({ ...c, stare: 'închis', gata_local: undefined })) };
  assert.equal(pastreazaGataLocal(done, v), 0);
});
