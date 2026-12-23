#!/usr/bin/env node
// Importul unui board Trello citit (WISE, Health) sau al unei liste (Social Media Plan, de pe Planning) într-un instantaneu:
// externe/<board>.json din folderul de date.
// Din Trello doar se citește: scriptul primește JSON-ul exportat prin conector (același format ca importul D-111),
// nu are acces la Trello. Fiecare rulare rescrie instantaneul întreg, deci nu apar dubluri.
// Aplicația și reguli.mjs (lucruriExterne) citesc instantaneul în action plan, în „închise în lună” și în Personal.
//
// Folosire:
//   node importa-board.mjs --board wise|health --trello <folder cu board-*.json [și activ-*.json]> [--date <folder>] [--proba]
//   node importa-board.mjs --board social --trello <folder cu lista-AAAA-LL-ZZ.json> [--date <folder>] [--proba]
// --proba: arată ce ar scrie, fără să scrie.
// „Gata” apăsat în aplicație pe un card de board se scrie doar local (`gata_local` pe card); importul îl păstrează până când
// cardul vine din Done (ședința îl mută pe Trello: `dest gata-local` arată ce e de mutat).
// `obiective` la nivelul fișierului (ex. Health → ["N2"], scris de mână) se păstrează la fel: e rezerva cardurilor fără obiective.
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
  // Planul de social media: coloana „Social Media Plan” de pe Planning, citită ca listă (id + nume); data e în titlu
  // („15.12 · 👤 Alex · …”, „Februarie · 💡 …”, „De ales · …”). Totul e action plan, la departamentul Social media.
  social: {
    board: 'Social Media Plan', fisier: 'social.json', departament: 'social-media', modul: null, arie: null, sensibil: false,
    ownerImplicit: null, lista: true, liste: {},
  },
  health: {
    board: 'Health', fisier: 'health.json', departament: null, modul: 'personal', arie: 'P1', sensibil: true, ownerImplicit: 'alex',
    liste: { 'Insights 2026': ['action plan', 'de făcut', 1], 'Objectives': ['action plan', 'de făcut', 1], 'Done': ['închis', null, 4] },
  },
};

const objId = (ari) => String(ari ?? '').split('/').pop();

/** Descrierea unui card, ca text simplu pentru Focus mode: fără markdown și fără niciun link, rândurile goale strânse,
 *  cel mult 800 de caractere. Goală → null (câmpul lipsește din instantaneu). */
export function descriereCard(desc) {
  const t = String(desc ?? '')
    .replace(/\[([^\]]*)\]\(\s*[^)]*\)/g, '$1')       // [text](url) → text
    .replace(/,?[ \t]*\blink(?:[ \t]+\p{L}+)?[ \t]*:?[ \t]*https?:\/\/\S+/giu, '')   // „, link Wispr https://…” → nimic
    .replace(/https?:\/\/\S+/gi, '')                     // orice link rămas
    .replace(/\S*trello\.com\/\S*/gi, '')
    .replace(/\*\*|__|`/g, '')
    .replace(/^#+\s*/gm, '')
    .split('\n').map((r) => r.replace(/[ \t]+/g, ' ').replace(/\s+([,.;:])/g, '$1').trim()).filter(Boolean).join('\n');
  if (!t) return null;
  return t.length > 800 ? `${t.slice(0, 799).trimEnd()}…` : t;
}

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

const LUNI_RO = ['ianuarie', 'februarie', 'martie', 'aprilie', 'mai', 'iunie', 'iulie', 'august', 'septembrie', 'octombrie', 'noiembrie', 'decembrie'];

/** Anul unei zile „ZZ.LL” fără an: cel care o aduce cel mai aproape de ziua citirii (decembrie 2026, ianuarie 2027). */
function cuAn(zz, ll, citit) {
  const y = Number(citit.slice(0, 4));
  const d = (an) => Math.abs(Date.parse(`${an}-${ll}-${zz}`) - Date.parse(citit));
  const an = [y - 1, y, y + 1].sort((a, b) => d(a) - d(b))[0];
  return `${an}-${ll}-${zz}`;
}

/**
 * Un titlu din planul de social media: „<când> · <cine> · <titlu>”. <când>: „15.12” (termen), „21.12 – 11.01” (perioadă: termenul
 * e începutul), „Februarie” (luna, fără zi), „De ales” (fără termen). <cine>: „👤 Alex”, „🤖 Clara” (owner-ul), „💡 …” (o idee,
 * fără owner; restul e titlul). O perioadă fără owner care spune „pauză” nu e o sarcină: `pauza: true` (importul o sare).
 */
export function dinTitluSocial(nume, citit) {
  const parti = String(nume ?? '').split(' · ').map((x) => x.trim());
  let termen = null, luna = null, owner = null, perioada = false;
  const p0 = parti[0] ?? '';
  let m;
  if ((m = p0.match(/^(\d{1,2})\.(\d{1,2})$/))) { termen = cuAn(m[1].padStart(2, '0'), m[2].padStart(2, '0'), citit); parti.shift(); }
  else if ((m = p0.match(/^(\d{1,2})\.(\d{1,2})\s*[–—-]\s*(\d{1,2})\.(\d{1,2})$/))) { termen = cuAn(m[1].padStart(2, '0'), m[2].padStart(2, '0'), citit); perioada = true; parti.shift(); }
  else if (LUNI_RO.includes(R.norm(p0))) {
    const ll = String(LUNI_RO.indexOf(R.norm(p0)) + 1).padStart(2, '0');
    luna = cuAn('15', ll, citit).slice(0, 7); parti.shift();
  } else if (R.norm(p0) === 'de ales') parti.shift();
  const p1 = parti[0] ?? '';
  if ((m = p1.match(/^(?:👤|🤖)\s*(.+)$/u))) { owner = R.slug(m[1]); parti.shift(); }
  else if ((m = p1.match(/^💡\s*(.*)$/u))) { parti[0] = m[1]; }
  const titlu = parti.filter(Boolean).join(' · ') || String(nume ?? '');
  return { termen, luna, owner, titlu, pauza: perioada && !owner && /pauz/i.test(R.norm(titlu)) };
}

/** Instantaneul unei liste citite (doar id și nume, ca `trelloReadList get`): lista-*.json cea mai nouă din folder. */
export function instantaneuLista(cfg, dir, { acum = R.acum() } = {}) {
  const fis = fs.readdirSync(dir).filter((x) => /^lista-.*\.json$/.test(x)).sort().at(-1);
  if (!fis) throw new Error(`niciun lista-*.json în ${dir}`);
  const l = JSON.parse(fs.readFileSync(path.join(dir, fis), 'utf8'));
  const citit = l.citit_la ?? R.zi(new Date(acum));
  const note = [], out = [];
  (l.carduri ?? []).forEach((c, i) => {
    const t = dinTitluSocial(faraLinkuri(c.name), citit);
    if (t.pauza) { note.push(`sărit (perioadă, nu sarcină): „${t.titlu}” de la ${t.termen}`); return; }
    const card = { id: objId(c.id), titlu: t.titlu, owner: t.owner, lista: l.lista ?? cfg.board, stare: 'action plan', lucru: 'de făcut',
      ordine: 1000 + i + 1, termen: t.termen, ...(t.luna ? { luna: t.luna } : {}), public: false };
    out.push(card);
  });
  return {
    v: {
      board: cfg.board, sursa: `Trello, doar citit (lista „${l.lista ?? cfg.board}”, ${fis})`, importat: acum,
      ...(cfg.departament ? { departament: cfg.departament } : {}), sensibil: cfg.sensibil, public: false, carduri: out,
    },
    note,
  };
}

/** Păstrează `gata_local` (Gata din aplicație) din instantaneul vechi, pe cardurile care încă nu au ajuns în Done. */
export function pastreazaGataLocal(nou, vechi) {
  const g = new Map((vechi?.carduri ?? []).filter((c) => c.gata_local).map((c) => [c.id, c.gata_local]));
  let n = 0;
  for (const c of nou.carduri) if (g.has(c.id) && c.stare !== 'închis') { c.gata_local = g.get(c.id); n++; }
  return n;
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
    const desc = descriereCard(c.desc);
    if (desc) card.descriere = desc;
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
  if (!cfg || !dir) { console.error('Folosire: node importa-board.mjs --board wise|health|social --trello <folder> [--date <folder>] [--proba]'); process.exit(1); }
  const f = D.folderDate({ date: opt('date') });
  const { v, note } = (cfg.lista ? instantaneuLista : instantaneu)(cfg, path.resolve(dir));
  const vechi = path.join(f, 'externe', cfg.fisier);
  const v0 = fs.existsSync(vechi) ? D.citesteJson(vechi) : null;
  const pastrate = v0 ? pastreazaGataLocal(v, v0) : 0;
  // obiectivele board-ului (scrise de mână, ex. Health → ["N2"]; rezerva cardurilor fără obiective) rămân de la un import la altul
  if (Array.isArray(v0?.obiective)) v.obiective = v0.obiective;
  if (pastrate) note.push(`${pastrate} carduri bifate local (gata_local) încă nemutate pe Done: rămân bifate`);
  const erori = R.valideazaExterne([v], { departamente: D.citesteDepartamente(f) });
  const pe = {}; for (const c of v.carduri) pe[c.stare] = (pe[c.stare] ?? 0) + 1;
  console.log(`${cfg.board}: ${v.carduri.length} carduri (${Object.entries(pe).map(([k, n]) => `${n} ${k}`).join(', ')}).`);
  for (const n of note) console.log('notă:', n);
  if (erori.length) { for (const e of erori) console.error('EROARE', e); process.exit(1); }
  if (a.includes('--proba')) { console.log('(probă: nimic scris)'); process.exit(0); }
  D.scrieExtern(f, cfg.fisier, v);
  console.log(`Scris: ${path.join(f, 'externe', cfg.fisier)}`);
}
