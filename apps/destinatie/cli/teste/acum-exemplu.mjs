// Datele comune ale testelor ACUM (D-126): copiile din date-exemplu (v3 și formatul de azi), aplicația construită și `dest`.
// Modul separat (nu *.test.mjs), ca să-l poată importa mai multe fișiere de test fără să le ruleze testele.
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { execFileSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';
import * as A from '../acum.mjs';
import * as D from '../date.mjs';
import { ruleaza } from '../dest.mjs';

export const AICI = path.dirname(fileURLToPath(import.meta.url));
export const EXEMPLU = path.resolve(AICI, '../../date-exemplu');
export const APP = process.env.DESTINATIE_APP || path.resolve(AICI, '../../build/Build/Products/Release/Destinatie.app/Contents/MacOS/Destinatie');
export const Z = '2026-12-03';
export const ENV = { ...process.env, DESTINATIE_AZI: Z, DEST_FARA_PANOURI: '1', DEST_FARA_GIT: '' };

export function copie({ vechi = false } = {}) {
  const d = fs.mkdtempSync(path.join(os.tmpdir(), 'dest-acum-'));
  fs.cpSync(EXEMPLU, d, { recursive: true, filter: (s) => !s.includes(`${path.sep}export`) });
  if (vechi) fs.rmSync(path.join(d, 'taskuri'), { recursive: true }); // formatul de azi: luni/*.json → pasi[]
  return d;
}
export const date = (f) => A.citeste(f, ENV);

/** Formatul de azi (luni/*.json → pasi[]), cu pași inventați care acoperă benzile, motivele și bifele. */
export function copieV2() {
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
export const dest = (f, ...a) => ruleaza([...a, '--date', f], { ...ENV });
// DESTINATIE_REPO: echipa (ECHIPA.md) vine din repo și pentru copiile din /tmp, ca în dest
export const REPO = path.resolve(AICI, '../../../..');
export const aplicatia = (f, ...a) => execFileSync(APP, a, { encoding: 'utf8', env: { ...ENV, DESTINATIE_DATE: f, DESTINATIE_REPO: REPO }, timeout: 60000 }).trim();
export const ultimaLinie = (s) => JSON.parse(s.split('\n').at(-1));
export function fisiere(d) {
  const out = {};
  for (const x of fs.readdirSync(d, { recursive: true })) {
    const p = path.join(d, x);
    if (fs.statSync(p).isFile()) out[x] = fs.readFileSync(p, 'utf8').replace(/"actualizat": "[^"]*"/g, '"actualizat": "…"');
  }
  return out;
}
