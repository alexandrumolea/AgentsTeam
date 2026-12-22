// Focus mode: titlul se vede întreg și cardul de board își arată contextul (Alex, 2026-12-22: „în unele task-uri nu pot vedea
// tot titlul și nu înțeleg bine background-ul”). Descrierea cardului din Trello intră în instantaneu (`descriere`, opțional) și
// devine „Ce e de făcut” (JS ↔ aplicație). Titlurile și descrierile de aici sunt inventate.

import { test } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import * as A from '../acum.mjs';
import * as D from '../date.mjs';
import * as R from '../reguli.mjs';
import { BOARDURI, descriereCard, instantaneu } from '../importa-board.mjs';
import { APP, Z, aplicatia, copieV2, date } from './acum-exemplu.mjs';

const areApp = fs.existsSync(APP);
const LUNG = 'Un titlu inventat foarte lung pentru proba cardului: adunăm într-un singur loc toate întrebările de la atelierul de test, '
  + 'le grupăm pe teme și le trimitem colegilor înainte de sesiunea următoare, ca fiecare să vină pregătit';
const MEDIU = 'pornim grupul de lucru: căutăm oameni interesați de subiectul atelierului și îi notăm în listă';

/** O copie a exemplului în care primul card WISE are un titlu lung și o descriere pe mai multe rânduri. */
function copieBoard() {
  const f = copieV2();
  const u = path.join(f, 'externe', 'wise.json');
  const w = D.citesteJson(u);
  Object.assign(w.carduri[0], { titlu: LUNG, descriere: 'Sursa: o discuție inventată\nCe: scriem lista de întrebări și o trimitem.\nTermen: vineri' });
  fs.writeFileSync(u, JSON.stringify(w, null, 2) + '\n');
  return { f, id: `wise-${w.carduri[0].id}`, fara: `wise-${w.carduri[1].id}` };
}

test('descrierea din Trello: fără markdown, fără linkuri, fără rânduri goale; goală → null', () => {
  const d = descriereCard('**Sursa:** o întâlnire inventată, link Wispr https://notes.example.com/x\n\n**Ce:** facem [lista](https://example.com/a) de test.\n\n');
  assert.equal(d, 'Sursa: o întâlnire inventată\nCe: facem lista de test.');
  assert.equal(descriereCard('   \n\n'), null);
  assert.equal(descriereCard(null), null);
  assert.ok(descriereCard('x'.repeat(2000)).length <= 800);
});

test('importul de board pune `descriere` doar când cardul are una; formatul vechi rămâne valid', () => {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'dest-titlu-'));
  const card = (id, desc) => ({ id: `ari:cloud:trello::card/w/${id}`, name: `Alex – un card inventat ${id}`, desc, list: { name: 'Doing' },
    members: [], due: null, lastActivityAt: '2026-11-16T10:00:00.000Z', closed: false });
  fs.writeFileSync(path.join(dir, 'board-p1.json'), JSON.stringify({ cards: { nodes: [card('c1', '**Ce:** ceva de făcut'), card('c2', '')] } }));
  const { v } = instantaneu(BOARDURI.wise, dir, { acum: `${Z}T08:00:00+02:00` });
  assert.equal(v.carduri.find((c) => c.id === 'c1').descriere, 'Ce: ceva de făcut');
  assert.ok(!('descriere' in v.carduri.find((c) => c.id === 'c2')));
  assert.equal(v.carduri[0].ultima_activitate, '2026-11-16');
  assert.deepEqual(R.valideazaExterne([v], { departamente: D.citesteDepartamente(copieV2()) }), []);
});

test('„Ce e de făcut” pe un card de board = descrierea; fără descriere rămâne gol', () => {
  const { f, id, fara } = copieBoard();
  const p = A.pachet(date(f), { ce: 'toate', tot: true });
  const c = p.find((x) => x.id === id), g = p.find((x) => x.id === fara);
  assert.ok(c && g, 'cardurile de board sunt în Tot');
  assert.match(c.card.ce_e_de_facut, /^Sursa: o discuție inventată\nCe: scriem lista/);
  assert.equal(g.card.ce_e_de_facut, null);
});

test('aplicația: același „Ce e de făcut” pe cardurile de board (paritate cu acum.mjs)', { skip: !areApp && 'aplicația nu e construită' }, () => {
  const { f, id, fara } = copieBoard();
  const js = Object.fromEntries(A.pachet(date(f), { ce: 'toate', tot: true }).map((e) => [e.id, e.card.ce_e_de_facut]));
  const ap = Object.fromEntries(JSON.parse(aplicatia(f, '--pachet-cifre', '--ce', 'toate', '--tot')).map((e) => [e.id, e.ce_e_de_facut ?? null]));
  assert.equal(ap[id], js[id]);
  assert.equal(ap[fara], null);
  assert.deepEqual(ap, js);
});

test('titlul: încape fără „…” la orice fereastră; se micșorează doar cât trebuie', { skip: !areApp && 'aplicația nu e construită' }, () => {
  const f = copieV2();
  const t = (text, w, h) => JSON.parse(aplicatia(f, '--titlu-cifre', text, '--latime', String(w), '--inaltime', String(h)));
  // scurt: mărimea de bază (34; 28 în fereastra joasă)
  assert.equal(t('Pasul scurt', 1440, 900).marime, 34);
  assert.equal(t('Pasul scurt', 1100, 668).marime, 28);
  // mediu (cazul din captura lui Alex): în cel mult 3 rânduri la fereastra minimă, la cel puțin 22
  for (const [w, h] of [[1100, 668], [1280, 748], [1440, 900]]) {
    const r = t(MEDIU, w, h);
    assert.ok(r.randuri <= 3 && r.marime >= 22 && r.marime <= (r.strans ? 28 : 34), `${w}×${h}: ${JSON.stringify(r)}`);
  }
  // foarte lung: cea mai mică mărime, pe câte rânduri are nevoie (niciodată tăiat)
  const l = t(LUNG, 1100, 668);
  assert.equal(l.marime, 22);
  assert.ok(l.randuri > 3);
  assert.equal(l.trunchiat, false);
});

test('captura cardului cu titlul lung și descrierea se desenează fără erori', { skip: !areApp && 'aplicația nu e construită' }, () => {
  const { f, id } = copieBoard();
  const png = path.join(f, 'titlu.png');
  const out = aplicatia(f, '--ecran', 'unul', '--tot', '--ce', 'toate', '--card', id, '--latime', '1100', '--inaltime', '668', '--captura', png);
  assert.doesNotMatch(out, /Fatal/);
  assert.ok(fs.statSync(png).size > 10000);
});
