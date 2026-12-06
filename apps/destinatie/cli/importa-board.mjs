#!/usr/bin/env node
// Importul unui board Trello citit (WISE, Health) într-un instantaneu: externe/<board>.json din folderul de date.
// Din Trello doar se citește: scriptul primește JSON-ul exportat prin conector (același format ca importul D-111),
// nu are acces la Trello. Fiecare rulare rescrie instantaneul întreg, deci nu apar dubluri.
// Aplicația și reguli.mjs (lucruriExterne) citesc instantaneul în action plan, în „închise în lună” și în Personal.
//
// Folosire:
//   node importa-board.mjs --board wise|health --trello <folder cu board-*.json [și activ-*.json]> [--date <folder>] [--proba]
// --proba: arată ce ar scrie, fără să scrie.
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import * as R from './reguli.mjs';
import * as D from './date.mjs';
import { citesteTrello, faraLinkuri } from './importa.mjs';

/** Cum se citește fiecare board: lista → starea, unde intră cardurile, cine e owner-ul implicit. */
export const BOARDURI = {
  wise: {
    board: 'WISE', fisier: 'wise.json', departament: 'the-wise', modul: null, arie: null, sensibil: false, ownerImplicit: null,
    liste: { 'Doing': ['action plan', 'în lucru', 0], '(Weekly) Priorities': ['action plan', 'de făcut', 1], 'Backlog': ['mai târziu', null, 2],
      'Parked': ['în așteptare', null, 3], 'Done': ['închis', null, 4], 'Decizii': ['decizie', null, 5] },
  },
  health: {
    board: 'Health', fisier: 'health.json', departament: null, modul: 'personal', arie: 'P1', sensibil: true, ownerImplicit: 'alex',
    liste: { 'Insights 2026': ['action plan', 'de făcut', 1], 'Objectives': ['action plan', 'de făcut', 1], 'Done': ['închis', null, 4] },
  },
};

const objId = (ari) => String(ari ?? '').split('/').pop();

/** Owner-ul din prefixul titlului: „Alex – …”, „Andreea: …”, „Alex + Andreea – …” (și „și”, „&”). Întoarce și titlul fără prefix. */
export function ownerDinTitlu(nume) {
  const t = String(nume ?? '').trim();
  const m = t.match(/^(alex(?:andru)?|andreea)(?:\s*(?:\+|&|și|si)\s*(alex(?:andru)?|andreea))?\s*(?:[–—:-]|\(wise teams\)\s*[–—:-])\s*/i);
  if (!m) return { owner: null, titlu: t };
  const a = (s) => (R.norm(s).startsWith('alex') ? 'alex' : 'andreea');
  const o = m[2] ? [...new Set([a(m[1]), a(m[2])])].sort().join('+') : a(m[1]);
  return { owner: o, titlu: t.slice(m[0].length).trim() || t };
}

/** Owner-ul din membrii cardului, dacă titlul nu-l spune. */
function ownerDinMembri(c) {
  const n = (c.members ?? []).map((m) => R.norm(m.fullName ?? m.username ?? ''));
  const alex = n.some((x) => x.startsWith('alex')), andreea = n.some((x) => x.startsWith('andreea'));
  return alex && andreea ? 'alex+andreea' : alex ? 'alex' : andreea ? 'andreea' : null;
}

export function instantaneu(cfg, dir, { acum = R.acum() } = {}) {
  const { carduri, laDone } = citesteTrello(dir);
  const note = [], out = [];
  const index = {};
  for (const c of carduri) {
    if (c.closed) continue; // arhivatele nu intră
    const lista = c.list?.name ?? '?';
    const [stare, lucru, rang] = cfg.liste[lista] ?? ['mai târziu', null, 9];
    if (!cfg.liste[lista]) note.push(`lista necunoscută „${lista}” → mai târziu`);
    if (/^\[duplicat/i.test(c.name ?? '')) { note.push(`sărit (duplicat): „${faraLinkuri(c.name).slice(0, 60)}”`); continue; }
    const t = ownerDinTitlu(c.name);
    const id = objId(c.id);
    const mutatLaDone = laDone[id] ? R.zi(new Date(laDone[id])) : null;
    const ultima = c.lastActivityAt ? R.zi(new Date(c.lastActivityAt)) : null;
    index[rang] = (index[rang] ?? 0) + 1;
    const card = {
      id, titlu: faraLinkuri(t.titlu), owner: t.owner ?? ownerDinMembri(c) ?? cfg.ownerImplicit, lista, stare, lucru,
      ordine: rang * 1000 + index[rang], termen: c.due ? R.zi(new Date(c.due)) : null,
      inchis_la: stare === 'închis' ? (mutatLaDone ?? ultima) : null, inchis_aprox: stare === 'închis' && !mutatLaDone,
      ultima_activitate: ultima, public: false,
    };
    if (!card.lucru) delete card.lucru;
    if (stare !== 'închis') { delete card.inchis_la; delete card.inchis_aprox; }
    out.push(card);
  }
  out.sort((a, b) => a.ordine - b.ordine);
  return {
    v: {
      board: cfg.board, sursa: 'Trello, doar citit (exportat prin conector)', importat: acum,
      ...(cfg.departament ? { departament: cfg.departament } : {}), ...(cfg.modul ? { modul: cfg.modul } : {}),
      ...(cfg.arie ? { arie: cfg.arie } : {}), sensibil: cfg.sensibil, public: false, carduri: out,
    },
    note,
  };
}

if (process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  const a = process.argv.slice(2), opt = (k) => { const i = a.indexOf(`--${k}`); return i >= 0 ? a[i + 1] : null; };
  const cfg = BOARDURI[opt('board') ?? ''];
  const dir = opt('trello');
  if (!cfg || !dir) { console.error('Folosire: node importa-board.mjs --board wise|health --trello <folder> [--date <folder>] [--proba]'); process.exit(1); }
  const f = D.folderDate({ date: opt('date') });
  const { v, note } = instantaneu(cfg, path.resolve(dir));
  const erori = R.valideazaExterne([v], { departamente: D.citesteDepartamente(f) });
  const pe = {}; for (const c of v.carduri) pe[c.stare] = (pe[c.stare] ?? 0) + 1;
  console.log(`${cfg.board}: ${v.carduri.length} carduri (${Object.entries(pe).map(([k, n]) => `${n} ${k}`).join(', ')}).`);
  for (const n of note) console.log('notă:', n);
  if (erori.length) { for (const e of erori) console.error('EROARE', e); process.exit(1); }
  if (a.includes('--proba')) { console.log('(probă: nimic scris)'); process.exit(0); }
  D.scrieExtern(f, cfg.fisier, v);
  console.log(`Scris: ${path.join(f, 'externe', cfg.fisier)}`);
}
