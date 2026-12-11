#!/usr/bin/env node
// Migrarea v2 → v3 (D-111, pasul 1): fiecare pas din luni/*.json → taskuri/<id>.json; fișierul lunii
// pierde `pasi[]`; în azi.json, `pas` devine `task`. Planurile departamentelor stau în departamente.json. Se rulează o dată, pe o COPIE.
// Folosire: node migreaza.mjs <folder-de-date> [--zi AAAA-LL-ZZ]
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import * as R from './reguli.mjs';
import * as D from './date.mjs';

/** Un pas v2 → un lucru v3. `lunaF` e fișierul lunii din care vine. */
export function pasInLucru(p, lunaF, ziMigrare) {
  const z = lunaF.actualizat && R.RE_ZI.test(lunaF.actualizat) ? lunaF.actualizat : ziMigrare;
  const st = R.norm(p.stare);
  const gata = st.startsWith('gata') || st === 'facut' || st === 'atins';
  const renuntat = R.esteRenuntat(p.stare); // Drop din ACUM
  const stare = gata || renuntat ? R.INCHIS : (R.stareCanonica(p.stare, 'task') ?? 'de făcut');
  const owner = p.owner ? R.slug(p.owner) : null;
  const l = {
    id: p.id, tip: 'task', titlu: p.text, owner, arie: p.arie ?? null, stare, stare_din: z,
    luna: lunaF.luna, saptamana: p.saptamana ?? null, termen: p.termen ?? null,
    // un lucru adăugat din aplicație sau cu `dest personal` (modulul Personal) își păstrează sursa și ziua
    sursa: p.sursa && R.CANALE.includes(p.sursa) ? { canal: p.sursa, data: p.adaugat ?? z } : { canal: 'istoric', data: z, nota: `pas din luni/${lunaF.luna}.json` },
    jurnal: p.unde_suntem ? [{ data: z, cine: 'tudor', text: p.unde_suntem }] : [],
    // Data închiderii: `gata_la` (ziua în care s-a terminat), altfel estimată (termenul, dacă a trecut, sau ziua migrării).
    inchis: renuntat ? { data: p.renuntat_la && R.RE_ZI.test(p.renuntat_la) ? p.renuntat_la : z, motiv: 'renunțat', nota: p.renuntat_nota ?? R.NOTA_DROP }
      : !gata ? null : p.gata_la && R.RE_ZI.test(p.gata_la) ? { data: p.gata_la, motiv: 'gata' }
      : { data: p.termen && p.termen <= z ? p.termen : z, motiv: 'gata', nota: 'data închiderii estimată la migrare (termenul sau ziua migrării)' },
    departament: p.departament ?? null, sensibil: !!p.sensibil || p.arie === 'P1',
    public: !!p.public, creat: p.adaugat ?? z, actualizat: R.acum(), versiune: 1,
    // +1 săpt din ACUM: contorul rămâne, ca ședința să vadă amânările repetate
    ...(p.amanat ? { amanat: p.amanat, amanat_la: p.amanat_la ?? null } : {}),
  };
  // „În lucru” fără lună nu există; aici luna e mereu a fișierului, deci regula ține.
  return R.ordoneaza(l);
}

export function migreaza(f, { zi = R.azi() } = {}) {
  const dirLuni = path.join(f, 'luni');
  const raport = { pasi: 0, luni: [], azi: 0, sarite: [] };
  fs.mkdirSync(D.dirTaskuri(f), { recursive: true });
  for (const n of fs.readdirSync(dirLuni).filter((x) => /^\d{4}-\d{2}\.json$/.test(x)).sort()) {
    const p = path.join(dirLuni, n);
    const l = D.citesteJson(p);
    if (!Array.isArray(l.pasi)) continue;
    for (const pas of l.pasi) {
      const c = D.caleLucru(f, pas.id);
      if (fs.existsSync(c)) { raport.sarite.push(pas.id); continue; }
      D.scrieJsonAtomic(c, pasInLucru(pas, l, zi));
      raport.pasi++;
    }
    const { pasi, ...rest } = l;
    D.scrieJsonAtomic(p, rest);
    raport.luni.push(`${l.luna}: ${pasi.length} pași`);
  }
  const a = path.join(f, 'azi.json');
  if (fs.existsSync(a)) {
    const azi = D.citesteJson(a);
    for (const r of azi.randuri ?? []) if ('pas' in r) { r.task = r.pas; delete r.pas; raport.azi++; }
    D.scrieJsonAtomic(a, azi);
  }
  return raport;
}

if (process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  const f = process.argv[2];
  if (!f || !fs.existsSync(path.join(f, 'luni'))) { console.error('Folosire: node migreaza.mjs <folder-de-date> (cu luni/ în el)'); process.exit(1); }
  const i = process.argv.indexOf('--zi');
  console.log(JSON.stringify(migreaza(path.resolve(f), i > 0 ? { zi: process.argv[i + 1] } : {}), null, 2));
}
