// „Ce ai decis?” pe cardul „Unul câte unul” (bugul din 2026-12-18, Alex: „Scriu decizia și se resetează câmpul și nu mai pot
// ieși de aici”). Proba live (DESTINATIE_PROBA=unul-decis) rulează vederea reală într-o fereastră transparentă, pe o copie:
// → deschide fereastra, textul supraviețuiește reîncărcării datelor și ticurilor, „Am decis” închide și scrie textul, Esc închide
// și scrie „partea mea” fără text. Pe codul vechi, după „Am decis” și după Esc fereastra se redeschidea goală și nu se scria nimic.

import { test } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { execFileSync } from 'node:child_process';
import * as D from '../date.mjs';
import { APP, ENV, REPO, copieV2 } from './acum-exemplu.mjs';

const luna = (f) => path.join(f, 'luni', '2026-12.json');
const pas = (f, id) => D.citesteJson(luna(f)).pasi.find((x) => x.id === id);

test('„Ce ai decis?”: textul rămâne la reîncărcare, „Am decis” și Esc închid fereastra și scriu (vederea reală, proba live)', (t) => {
  if (!fs.existsSync(APP)) { t.skip('aplicația nu e construită'); return; }
  const f = copieV2();
  // două decizii la care așteaptă un agent („Am făcut partea mea”), ca pasul din captura lui Alex
  const l = D.citesteJson(luna(f));
  for (const p of l.pasi) if (['d03', 'd12'].includes(p.id)) p.ce_cere = 'decizie';
  fs.writeFileSync(luna(f), JSON.stringify(l, null, 2) + '\n');
  const out = execFileSync(APP, [], {
    encoding: 'utf8', timeout: 60000,
    env: { ...ENV, DESTINATIE_DATE: f, DESTINATIE_REPO: REPO, DESTINATIE_PROBA: 'unul-decis', DESTINATIE_PROBA_CARD: 'd03', DESTINATIE_PROBA_ESC: 'd12' },
  });
  const pasi = Object.fromEntries(out.trim().split('\n').map((r) => JSON.parse(r)).map((r) => [r.pas, r]));
  assert.deepEqual([pasi.deschis.deschisa, pasi.deschis.id], [true, 'd03'], '→ deschide fereastra pe decizie');
  assert.equal(pasi['dupa-reincarcare'].text, 'primul titlu', 'textul supraviețuiește reîncărcării și ticurilor');
  assert.equal(pasi['dupa-am-decis'].deschisa, false, '„Am decis” închide fereastra (nu o redeschide goală)');
  assert.deepEqual([pas(f, 'd03').decis, pas(f, 'd03').alex_facut], ['primul titlu', '2026-12-03'], '„Am decis” scrie textul');
  assert.equal(pasi['dupa-esc'].deschisa, false, 'Esc închide fereastra');
  assert.deepEqual([pas(f, 'd12').decis, pas(f, 'd12').alex_facut], [undefined, '2026-12-03'], 'Esc = partea mea, fără text');
});
