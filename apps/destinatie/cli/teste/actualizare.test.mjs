// Versiunea nouă se preia singură (Tudor, 2026-12-08): regula repornirii din Actualizare.swift (`Actualizare.decide`)
// și scriptul de livrare. Proba cap-coadă (pornire de pe calea instalată, instaleaza.sh, repornire pe același ecran)
// e manuală, pe o copie a datelor: vezi README, „Livrarea”.

import { test } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { execFileSync } from 'node:child_process';
import { APP, EXEMPLU, copie } from './acum-exemplu.mjs';

const lipseste = !fs.existsSync(APP);

test('repornirea: direct în fundal sau după 20 s de liniște; așteaptă după toast, text, foaie sau lucru', { skip: lipseste && 'aplicația nu e construită' }, () => {
  const b = { noua: true, toast: false, text: false, foaie: false, primPlan: true, atinsa: 60 };
  const cazuri = [
    [{ ...b, noua: false }, 'nimic'],
    [{ ...b }, 'reporneste'],                                   // în față, neatinsă de 60 s
    [{ ...b, atinsa: 19 }, 'asteapta: Alex lucrează în ea'],
    [{ ...b, atinsa: 20 }, 'reporneste'],
    [{ ...b, primPlan: false, atinsa: 1 }, 'reporneste'],      // în fundal: nu contează când a fost atinsă
    [{ ...b, primPlan: false, toast: true }, 'asteapta: toast cu Anulează'],
    [{ ...b, primPlan: false, text: true }, 'asteapta: se scrie un text'],
    [{ ...b, primPlan: false, foaie: true }, 'asteapta: e deschisă o foaie'],
  ];
  const f = copie();
  try {
    const out = execFileSync(APP, ['--actualizare-cifre', JSON.stringify(cazuri.map(([c]) => c))],
      { encoding: 'utf8', env: { ...process.env, DESTINATIE_DATE: f }, timeout: 60000 }).trim().split('\n').map((l) => JSON.parse(l));
    assert.deepEqual(out.map((o) => o.decizie), cazuri.map(([, d]) => d));
  } finally { fs.rmSync(f, { recursive: true, force: true }); }
});

test('instaleaza.sh: o singură comandă, citește DESTINATIE_INSTALAT ca aplicația, versiunea = data și ora', () => {
  const s = fs.readFileSync(path.resolve(EXEMPLU, '../instaleaza.sh'), 'utf8');
  assert.match(s, /DESTINATIE_INSTALAT:-\$REPO\/\.claude\/agent-memory-local\/tudor\/aplicatie-destinatie\/v1\/Destinatie\.app/);
  assert.match(s, /CURRENT_PROJECT_VERSION="\$VERSIUNE"/);
  assert.match(s, /mv "\$INSTALAT" "\$LA"/, 'cel vechi în arhivă');
  assert.match(s, /mv "\$PREGATIT" "\$INSTALAT"/, 'cel nou dintr-o bucată, de lângă calea fixă');
  const swift = fs.readFileSync(path.resolve(EXEMPLU, '../Destinatie/Actualizare.swift'), 'utf8');
  assert.match(swift, /DESTINATIE_INSTALAT/);
  assert.match(swift, /My Website\/\.claude\/agent-memory-local\/tudor\/aplicatie-destinatie\/v1\/Destinatie\.app/);
});
