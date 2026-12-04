#!/usr/bin/env node
// Importul în Destinație (D-111, v3.9): Trello „Planning” (citit înainte, prin conector, într-un folder privat),
// docs/idei.md și docs/taskuri.md → un fișier pe lucru în taskuri/. Se rulează pe o COPIE a datelor.
// Din Trello doar se citește: scriptul primește fișierele JSON exportate, nu are acces la Trello.
//
// Folosire:
//   node importa.mjs --date <copie> --trello <folder cu board-*.json și activ-*.json> [--repo <AgentsTeam>]
//                    [--raport <fișier.md>] [--proba] [--zi AAAA-LL-ZZ]
// Importul e repetabil: o nouă rulare refolosește ID-urile date cardurilor și rescrie doar ce a creat importul.
import fs from 'node:fs';
import path from 'node:path';
import { execFileSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';
import * as R from './reguli.mjs';
import * as D from './date.mjs';

// ---------- text ----------

const RE_LINK = /\[([^\]]*)\]\(\s*https?:\/\/[^)\s]*(?:trello\.com|wispr)[^)\s]*\s*\)|https?:\/\/[^\s)"'>]*(?:trello\.com|wispr)[^\s)"'>]*|\S*trello\.com\/\S*/gi;
export const faraLinkuri = (s) => String(s ?? '').replace(RE_LINK, (m, t) => (t ? `${t} [link scos]` : '[link scos]'));
const ID_RE = /\b([TID])-(\d{3})\b/g;
export function iduri(s) { return [...String(s ?? '').matchAll(ID_RE)].map((m) => `${m[1]}-${m[2]}`); }
const faraMd = (s) => String(s ?? '').replace(/\*\*/g, '').replace(/\[([^\]]+)\]\(([^)]+)\)/g, '$1').replace(/`/g, '').trim();
/** Linkurile markdown din panouri → căi din repo („../team/x.md” din docs/ → „team/x.md”). */
const caiMd = (s) => [...String(s ?? '').matchAll(/\]\(([^)]+)\)/g)].map((m) => m[1]).filter((u) => !/^(https?|claude):/.test(u))
  .map((u) => path.posix.normalize(path.posix.join('docs', u)));

/** Un titlu scurt dintr-un text lung: până la primul „:”, „.” sau „ (”, cel mult 110 caractere. */
export function titluScurt(s) {
  const t = faraMd(s).replace(/\s+/g, ' ');
  if (t.length <= 110) return t;
  const m = t.slice(0, 110).match(/^(.{25,}?)(?::|\.\s| \(| — | – )/);
  return m ? m[1].trim() : t.slice(0, 107).replace(/\s+\S*$/, '') + '…';
}

const zi = (iso) => (iso ? R.zi(new Date(iso)) : null);

// ---------- panourile din repo ----------

function randuriTabel(md, prefix) {
  return md.split('\n').filter((l) => l.startsWith(`| ${prefix}-`)).map((l) => l.split('|').slice(1, -1).map((c) => c.trim()));
}

function gitPrimaData(repo, fis, regex) {
  try {
    const o = execFileSync('git', ['-C', repo, 'log', '--reverse', '--format=%as', '-G', regex, '--', fis], { encoding: 'utf8', stdio: ['ignore', 'pipe', 'ignore'] });
    return o.split('\n')[0] || null;
  } catch { return null; }
}

function ownerDin(text, echipa) {
  const n = R.norm(text);
  if (/^alex\b/.test(n)) return 'alex';
  let best = null, poz = Infinity;
  for (const s of Object.keys(echipa)) { const i = n.search(new RegExp(`\\b${s}\\b`)); if (i >= 0 && i < poz) { poz = i; best = s; } }
  if (best) return best;
  if (/\balex\b/.test(n)) return 'alex';
  return null;
}

const STARE_IDEE = [[/^noua/, { stare: 'nouă' }], [/^aprobata/, { stare: 'aleasă' }], [/^(in analiza|in lucru)/, { stare: 'în lucru' }],
  [/^(gata|live)/, { motiv: 'gata' }], [/^(parcata|in asteptare|respinsa)/, { motiv: 'renunțat' }]];
const STARE_TASK = [[/^(nou|de facut)/, { stare: 'de făcut' }], [/^(in lucru|blocat)/, { stare: 'în lucru' }], [/^la alex/, { stare: R.ASTEAPTA }],
  [/^gata/, { motiv: 'gata' }], [/^anulat/, { motiv: 'renunțat' }], [/^inlocuit de/, { motiv: 'înlocuit' }]];
const mapeaza = (tabel, s) => tabel.find(([re]) => re.test(R.norm(s)))?.[1] ?? null;

export function ideiDinPanou(repo, echipa, raport, { gitDate = true } = {}) {
  const fis = 'docs/idei.md';
  const md = fs.readFileSync(path.join(repo, fis), 'utf8');
  const out = [];
  for (const c of randuriTabel(md, 'I')) {
    const [id, idee, deCe, dri, status, urm, doc] = c;
    const creat = (gitDate && gitPrimaData(repo, fis, `^[|] ${id} [|]`)) || '2026-11-15';
    const m = mapeaza(STARE_IDEE, status);
    if (!m) raport.note.push(`${id}: status necunoscut „${status}” → nouă`);
    const owner = ownerDin(dri, echipa);
    const desc = [faraMd(idee), deCe && `De ce: ${faraMd(deCe)}`, urm && urm !== '–' && `Următorul pas: ${faraMd(urm)}`,
      caiMd(doc).length && `Document: ${caiMd(doc).join(', ')}`].filter(Boolean).join('\n');
    const l = { id, tip: 'idee', titlu: titluScurt(idee.match(/\*\*(.+?)\*\*/)?.[1]?.replace(/[:.]$/, '') || idee), owner, stare: m?.stare ?? 'nouă',
      stare_din: creat, descriere: faraLinkuri(desc), sursa: { canal: 'istoric', data: creat, nota: fis },
      legaturi: [...new Set(iduri(c.join(' ')).filter((x) => x !== id))], jurnal: [{ data: creat, cine: 'tudor', text: `din docs/idei.md (status „${status}”)` }],
      creat, import: { din: fis } };
    if (m?.motiv) {
      const data = (gitDate && gitPrimaData(repo, fis, `^[|] ${id} [|].*[|] (${status.split(/[ (]/)[0]})`)) || creat;
      l.stare = R.INCHIS;
      l.inchis = { data, motiv: m.motiv, nota: m.motiv === 'renunțat' ? `${status}: ${faraMd(urm) || '–'}` : null, inlocuit_de: null };
    }
    out.push(l);
  }
  return out;
}

export function taskuriDinPanou(repo, echipa, raport, { gitDate = true, lunaCurenta } = {}) {
  const fis = 'docs/taskuri.md';
  const md = fs.readFileSync(path.join(repo, fis), 'utf8');
  const out = [];
  for (const c of randuriTabel(md, 'T')) {
    const [id, data, deLa, pentru, task, deCe, nivel, status, rezultat] = c;
    const m = mapeaza(STARE_TASK, status);
    if (!m) raport.note.push(`${id}: status necunoscut „${status}” → de făcut`);
    const owner = ownerDin(pentru, echipa);
    if (!owner) raport.fara_owner.push(`${id} (Pentru: ${pentru})`);
    const creat = R.RE_ZI.test(data) ? data : '2026-11-15';
    const desc = [faraMd(task), deCe && `De ce: ${faraMd(deCe)}`, rezultat && rezultat !== '–' && `Rezultat: ${faraMd(rezultat)}`,
      caiMd(rezultat).length && `Document: ${caiMd(rezultat).join(', ')}`, `Nivel ${nivel}; de la ${deLa}.`].filter(Boolean).join('\n');
    const stare = m?.stare ?? 'de făcut';
    const l = { id, tip: 'task', titlu: titluScurt(task), owner, stare, stare_din: creat,
      luna: stare === 'în lucru' ? lunaCurenta : null, descriere: faraLinkuri(desc),
      sursa: { canal: 'istoric', data: creat, nota: fis }, legaturi: [...new Set(iduri(c.slice(0, 9).join(' ')).filter((x) => x !== id))],
      jurnal: [{ data: creat, cine: R.slug(deLa.split(/[ ,]/)[0]) || 'tudor', text: `din docs/taskuri.md (status „${status}”)` }],
      creat, import: { din: fis } };
    if (m?.motiv) {
      const dataI = (gitDate && gitPrimaData(repo, fis, `^[|] ${id} [|].*[|] ${R.norm(status).split(/[ (:]/)[0] === 'gata' ? 'gata' : status.split(/[ (:]/)[0]}`)) || creat;
      l.stare = R.INCHIS; l.luna = null;
      l.inchis = { data: dataI < creat ? creat : dataI, motiv: m.motiv, nota: m.motiv === 'renunțat' ? (faraMd(rezultat) && faraMd(rezultat) !== '–' ? faraMd(rezultat) : 'anulat în docs/taskuri.md') : m.motiv === 'înlocuit' ? status : null,
        inlocuit_de: m.motiv === 'înlocuit' ? iduri(status)[0] ?? null : null };
      if (m.motiv === 'înlocuit' && !l.inchis.inlocuit_de) { l.inchis.motiv = 'renunțat'; l.inchis.nota = status; }
    }
    out.push(l);
  }
  return out;
}

// ---------- Trello ----------

const objId = (ari) => String(ari ?? '').split('/').pop();

export function citesteTrello(dir) {
  const fis = fs.readdirSync(dir);
  const carduri = fis.filter((f) => /^board.*\.json$/.test(f)).flatMap((f) => {
    const j = D.citesteJson(path.join(dir, f));
    return j.cards?.nodes ?? j.lists?.flatMap((l) => l.cards) ?? [];
  });
  const activ = fis.filter((f) => /^activ.*\.json$/.test(f)).flatMap((f) => D.citesteJson(path.join(dir, f)).activities ?? []);
  const comentarii = {}, laDone = {}, dinSocial = new Set();
  for (const a of activ) {
    const c = objId(a.card?.id);
    if (a.type === 'commentCard') (comentarii[c] ??= []).push({ data: a.date, text: a.commentText ?? '' });
    if (a.listAfter?.name === 'Done') laDone[c] = laDone[c] && laDone[c] > a.date ? laDone[c] : a.date;
    if (a.listBefore?.name === 'Social Media Plan') dinSocial.add(c);
  }
  for (const k of Object.keys(comentarii)) comentarii[k].sort((a, b) => a.data.localeCompare(b.data));
  return { carduri, comentarii, laDone, dinSocial };
}

/** Cine a scris un comentariu: agenții scriu cu data în față sau cu „Tudor” în primele rânduri. Regula e euristică. */
export function cineComentariu(t) {
  const s = String(t).replace(/^\*\*/, '');
  if (/tudor/i.test(s.slice(0, 45))) return 'tudor';
  if (/^\d{4}-\d{2}-\d{2}\s*·\s*Alex\b/.test(s)) return 'alex';
  if (/^(\d{4}-\d{2}-\d{2}|\d{1,2}\.\d{1,2})\b/.test(s)) return 'tudor';
  return 'alex';
}

const LUNI_RO = 'ianuarie|februarie|martie|aprilie|mai|iunie|iulie|august|septembrie|octombrie|noiembrie|decembrie';

/** Desface titlul unui card: prefixul de dată sau de scor, emoji-ul (🤖, 👤, 💡, ✅), owner-ul din prefix și restul. */
export function desfaTitlu(nume) {
  let t = String(nume).trim(), data = null, scor = null;
  let m = t.match(/^(\d{1,2})\.(\d{1,2})(?:\s*[–-]\s*\d{1,2}\.\d{1,2})?\s*·\s*/);
  if (m) { data = [Number(m[1]), Number(m[2])]; t = t.slice(m[0].length); }
  m = t.match(new RegExp(`^(${LUNI_RO})\\s*·\\s*`, 'i')); if (m) t = t.slice(m[0].length);
  m = t.match(/^(\d{1,3}|\?)\s*·\s*/); if (m) { scor = m[1]; t = t.slice(m[0].length); }
  let emoji = null, prefix = null;
  m = t.match(/^(🤖|👤|💡|✅|🍽)️?\s*/u);
  if (m) {
    emoji = m[1]; t = t.slice(m[0].length);
    const p = t.match(/^([^·]{1,60}?)\s*·\s*/);
    if (p && emoji !== '✅') { prefix = p[1].trim(); t = t.slice(p[0].length); }
  }
  if (emoji === '💡' && /^idee$/i.test(prefix ?? '')) prefix = null;
  if (emoji === '💡' && prefix && /^I-\d{3}/.test(prefix)) { t = `${prefix} · ${t}`; prefix = null; }
  return { titlu: t.replace(/^I-\d{3}(\s*\+\s*I-\d{3})*\s*·\s*/, (x) => x.replace(/\s*·\s*$/, ' ')).trim(), emoji, prefix, data, scor };
}

/** Owner-ul din prefixul cardului („Ioana, Mike” → ioana; „Learning Studio” → andrei; „Echipa” → null). */
function ownerPrefix(prefix, titlu, echipa) {
  if (prefix) {
    const n = R.norm(prefix);
    if (/learning studio/.test(n) && !Object.keys(echipa).some((s) => new RegExp(`\\b${s}\\b`).test(n))) return 'andrei';
    return ownerDin(prefix, echipa);
  }
  return ownerDin(titlu, echipa);
}

/** DRI-ul unui card 👤 din In Delivery: primul agent pomenit în paranteză sau „X e DRI” în descriere. */
function ownerDinDescriere(desc, echipa) {
  const s = String(desc ?? '').slice(0, 600);
  const r = s.match(/Responsabil:\**\s*([A-ZĂÎÂȘȚ][a-zăîâșț]+)/);
  if (r && (R.slug(r[1]) === 'alex' || echipa[R.slug(r[1])])) return R.slug(r[1]);
  const m = s.match(/([A-ZĂÎÂȘȚ][a-zăîâșț]+) e DRI|DRI:\s*([A-ZĂÎÂȘȚ][a-zăîâșț]+)/);
  if (m && echipa[R.slug(m[1] ?? m[2])]) return R.slug(m[1] ?? m[2]);
  for (const p of s.matchAll(/\(([^)]{1,40})\)/g)) { const o = ownerDin(p[1], echipa); if (o && o !== 'alex') return o; }
  return null;
}

function termenDin(card, data, zi0) {
  if (card.due) return zi(card.due);
  if (!data) return null;
  const [d, m] = data; const an = Number(zi0.slice(0, 4)); const lunaAzi = Number(zi0.slice(5, 7));
  const y = m < lunaAzi - 2 ? an + 1 : an;
  return `${y}-${String(m).padStart(2, '0')}-${String(d).padStart(2, '0')}`;
}

/** Scorul D-100 din blocul de la începutul descrierii: „**Scor 80** = P 5 × D 4 × (6 − E 2)”. */
export function scorDin(desc) {
  const m = String(desc ?? '').match(/P\s*(\d)\s*×\s*D\s*(\d)\s*×\s*\(\s*6\s*[−-]\s*E\s*(\d)\s*\)/);
  if (!m || /^\*\*Fără scor/.test(String(desc))) return null;
  return { p: +m[1], d: +m[2], e: +m[3], d_confirmat: !/propus de Tudor/i.test(String(desc)) };
}

// ---------- potrivirea pas ↔ card ----------

const STOP = new Set(['pentru', 'despre', 'dintre', 'după', 'dupa', 'până', 'pana', 'care', 'cele', 'este', 'sunt', 'acum', 'încă', 'inca', 'gata', 'alex', 'luna', 'asta']);
// Rădăcina grosieră (primele 5 litere) prinde formele aceluiași cuvânt: „reînnoire” / „reînnoirea”, „domeniul” / „domeniului”.
const cuvinte = (s) => new Set(R.norm(s).replace(/[^a-z0-9.\s]/g, ' ').split(/\s+/).filter((w) => (w.length >= 4 || /^\d/.test(w)) && !STOP.has(w)).map((w) => (/^\d/.test(w) ? w : w.slice(0, 5))));
export function asemanare(a, b) {
  const x = cuvinte(a), y = cuvinte(b);
  if (!x.size || !y.size) return 0;
  let n = 0; for (const w of x) if (y.has(w)) n++;
  return n / Math.min(x.size, y.size) * 0.5 + n / (x.size + y.size - n) * 0.5;
}

// ---------- importul ----------

const LISTE = ['My Strategy', 'Opportunities', 'Design Needed', 'Backlog', 'In Delivery', 'Social Media Plan', 'Done', 'Gave Up Opportunities', 'Nutrition'];

export function importa({ date: f, trello, repo, proba = false, ziImport = R.azi(), gitDate = true }) {
  const echipa = R.parseEchipa(fs.readFileSync(path.join(repo, 'ECHIPA.md'), 'utf8'));
  const lunaCurenta = R.luniDin(ziImport);
  const luni = D.citesteLuni(f);
  const raport = { note: [], fara_owner: [], de_verificat_owner: [], potriviri_sigure: [], potriviri_nesigure: [], conflicte: [], sarite: [], pe_lista: {}, strategie: [] };

  // 0. Ce a lăsat o rulare anterioară: ID-urile date cardurilor se păstrează; fișierele create de import se refac.
  const { lucruri: existente } = D.citesteLucruri(f);
  const idCard = {};
  const pastrate = new Map();
  for (const l of existente) {
    if (l.import?.din === 'trello' && l.import.card) { idCard[l.import.card] = l.id; fs.rmSync(D.caleLucru(f, l.id)); continue; }
    if (l.import?.din?.startsWith('docs/')) { fs.rmSync(D.caleLucru(f, l.id)); continue; }
    const { __fisier, ...c } = l;
    c.jurnal = (c.jurnal ?? []).filter((j) => !j.importat);
    if (c.import?.unit_din) delete c.import;
    pastrate.set(c.id, c);
  }

  // 1. Panourile din repo.
  const toate = new Map(pastrate);
  for (const l of [...ideiDinPanou(repo, echipa, raport, { gitDate }), ...taskuriDinPanou(repo, echipa, raport, { gitDate, lunaCurenta })]) {
    if (toate.has(l.id)) { raport.note.push(`${l.id} există deja în taskuri/; panoul nu-l suprascrie`); continue; }
    toate.set(l.id, l);
  }
  const din_panouri = toate.size - pastrate.size;
  const pasi = [...pastrate.values()].filter((l) => /^[a-z]\d{2,}$/.test(l.id));

  // 2. Cardurile.
  const { carduri, comentarii, laDone, dinSocial } = citesteTrello(trello);
  const ordine = (c) => (c.closed ? 100 : 0) + LISTE.indexOf(c.list?.name);
  const sortate = [...carduri].sort((a, b) => ordine(a) - ordine(b));
  let urmT = Math.max(0, ...[...toate.keys()].filter((k) => k.startsWith('T-')).map((k) => +k.slice(2)), ...Object.values(idCard).filter((k) => k.startsWith('T-')).map((k) => +k.slice(2)));
  const folosite = new Set([...toate.keys()]);
  const idNou = (card) => {
    const vechi = idCard[card];
    if (vechi && !folosite.has(vechi)) return vechi;
    if (vechi) raport.note.push(`${vechi} (card ${card}) e acum folosit de alt lucru: renumerotat`);
    do { urmT++; } while (folosite.has(`T-${String(urmT).padStart(3, '0')}`));
    return `T-${String(urmT).padStart(3, '0')}`;
  };

  const jurnalCard = (c, lista) => [
    { data: zi(c.lastActivityAt) ?? ziImport, cine: 'tudor', text: `din Trello Planning, lista „${lista}”${c.closed ? ' (arhivat)' : ''}: ${faraLinkuri(c.name)}`, importat: true },
    ...(comentarii[objId(c.id)] ?? []).map((k) => ({ data: zi(k.data), cine: cineComentariu(k.text), text: faraLinkuri(k.text), importat: true })),
  ];
  const contor = (lista) => (raport.pe_lista[lista] ??= { carduri: 0, deschise: 0, arhivate: 0, noi: 0, unite_pas: 0, unite_id: 0, sarite: 0 });

  for (const c of sortate) {
    const lista = c.list?.name ?? '?';
    const k = contor(lista); k.carduri++; c.closed ? k.arhivate++ : k.deschise++;
    const card = objId(c.id);
    const t = desfaTitlu(c.name);
    const desc = faraLinkuri(c.desc ?? '');
    const termen = termenDin(c, t.data, ziImport);

    if (lista === 'My Strategy') { k.sarite++; raport.strategie.push(c.name); continue; }
    if (lista === 'Nutrition') { k.sarite++; raport.sarite.push(`Nutrition: „${c.name}” (al doilea val, cu Health)`); continue; }

    const ids = iduri(c.name);
    const idT = ids.find((x) => x.startsWith('T-')), idI = ids.find((x) => x.startsWith('I-'));

    // a) Cardul unei idei (💡 cu I-): se unește cu ideea din docs/idei.md.
    // b) Un card cu T- în titlu: se unește cu taskul din docs/taskuri.md; Trello dă starea (D-091, sursa unică).
    const tinta = (t.emoji === '💡' && idI) ? idI : (idT && lista !== 'Opportunities' && lista !== 'Gave Up Opportunities' ? idT : null);
    if (tinta) {
      let l = toate.get(tinta);
      if (!l) {
        l = { id: tinta, tip: tinta.startsWith('I-') ? 'idee' : 'task', titlu: t.titlu.replace(/^I-\d{3}(\s*\+\s*I-\d{3})*\s*/, ''), owner: null, stare: tinta.startsWith('I-') ? 'nouă' : 'de făcut',
          stare_din: zi(c.lastActivityAt), sursa: { canal: 'istoric', data: zi(c.lastActivityAt) }, creat: zi(c.lastActivityAt), jurnal: [] };
        raport.note.push(`${tinta}: nu era în panou; creat din cardul „${c.name}”`);
        toate.set(tinta, l); folosite.add(tinta);
      }
      l.jurnal = [...(l.jurnal ?? []), ...jurnalCard(c, lista)];
      l.legaturi = [...new Set([...(l.legaturi ?? []), ...ids.filter((x) => x !== tinta)])];
      l.import = { ...(l.import ?? {}), carduri: [...(l.import?.carduri ?? []), { card, lista, arhivat: !!c.closed }] };
      if (!c.closed && l.tip === 'task') {
        const inainte = l.stare + (l.inchis ? `/${l.inchis.motiv}` : '');
        aplicaStareLista(l, c, t, lista, termen, laDone, lunaCurenta, luni, echipa, raport);
        const dupa = l.stare + (l.inchis ? `/${l.inchis.motiv}` : '');
        if (inainte !== dupa) raport.conflicte.push(`${tinta}: panoul spunea „${inainte}”, Trello („${lista}”) spune „${dupa}” → rămâne Trello`);
      }
      k.unite_id++;
      continue;
    }

    // c) Pașii lunii: ce e sigur se unește cu pasul.
    if (['Backlog', 'In Delivery', 'Social Media Plan', 'Done'].includes(lista) || c.closed) {
      const scoruri = pasi.map((p) => ({ p, s: asemanare(t.titlu, p.titlu) + (termen && p.termen === termen ? 0.15 : 0) })).sort((a, b) => b.s - a.s);
      const [b1, b2] = scoruri;
      // Se unește doar dacă e sigur: asemănare mare, departe de al doilea și aceeași situație (deschis/închis).
      const cardInchis = lista === 'Done' || !!c.closed;
      if (b1 && b1.s >= 0.5 && b1.s - (b2?.s ?? 0) >= 0.15 && cardInchis === (b1.p.stare === R.INCHIS)) {
        const p = toate.get(b1.p.id);
        p.jurnal = [...(p.jurnal ?? []), ...jurnalCard(c, lista)];
        p.legaturi = [...new Set([...(p.legaturi ?? []), ...ids])];
        p.import = { ...(p.import ?? {}), unit_din: true, carduri: [...(p.import?.carduri ?? []), { card, lista, arhivat: !!c.closed }] };
        raport.potriviri_sigure.push(`${p.id} „${p.titlu}” ← „${c.name}” (${lista}${c.closed ? ', arhivat' : ''}; ${b1.s.toFixed(2)})`);
        k.unite_pas++;
        continue;
      }
      if (b1 && b1.s >= 0.3) raport.potriviri_nesigure.push({ card: c.name, lista, pas: `${b1.p.id} „${b1.p.titlu}”${cardInchis !== (b1.p.stare === R.INCHIS) ? ` (pasul e ${b1.p.stare}, cardul e ${cardInchis ? 'închis' : 'deschis'})` : ''}`, s: b1.s });
    }

    // d) Un lucru nou.
    const id = idNou(card); folosite.add(id);
    const l = {
      id, tip: 'task', titlu: t.titlu, owner: null, stare: 'de făcut', stare_din: zi(c.lastActivityAt), luna: null, termen,
      descriere: desc || null, sursa: { canal: 'istoric', data: zi(c.lastActivityAt), nota: `Trello Planning, ${lista}` },
      jurnal: jurnalCard(c, lista), legaturi: ids, creat: zi(c.lastActivityAt),
      import: { din: 'trello', card, lista, ...(c.closed ? { arhivat: true } : {}), ...(proba ? { proba: true } : {}) },
    };
    if (lista === 'Opportunities' || lista === 'Gave Up Opportunities') {
      l.tip = 'oportunitate'; l.owner = 'tudor'; l.scor = scorDin(c.desc);
      if (!l.scor && t.scor && t.scor !== '?') raport.note.push(`${id}: scorul ${t.scor} din titlu nu are blocul P × D × E în descriere`);
    } else if (lista === 'Social Media Plan' || dinSocial.has(card)) {
      l.tip = 'postare'; l.owner = 'sofia';
    } else {
      // ✅ = un lucru închis de Tudor la ședință; 👤 = al lui Alex; fără prefix = cardurile vechi ale lui Alex.
      l.owner = t.emoji === '👤' ? 'alex' : t.emoji === '✅' ? 'tudor' : t.emoji ? ownerPrefix(t.prefix, t.titlu, echipa) : 'alex';
      if (!t.emoji && !c.closed && lista !== 'Done') raport.de_verificat_owner.push(`${id} „${t.titlu}” (${lista}): card fără prefix → owner alex`);
      if (!l.owner) raport.fara_owner.push(`${id} „${t.titlu}” (${lista})`);
      if (R.norm(t.prefix ?? '').includes('vlad') || R.norm(t.prefix ?? '').includes('simona')) l.sensibil = true;
    }
    aplicaStareLista(l, c, t, lista, termen, laDone, lunaCurenta, luni, echipa, raport);
    toate.set(id, l);
    k.noi++;
  }

  // 3. Scrierea: totul trece prin aceeași validare ca `dest`.
  const erori = [];
  fs.mkdirSync(D.dirTaskuri(f), { recursive: true });
  for (const l of toate.values()) {
    l.versiune = (l.versiune ?? 0) + 1; l.actualizat = R.acum();
    l.stare_din ??= l.creat ?? ziImport; l.creat ??= ziImport;
    try { D.scrieJsonAtomic(D.caleLucru(f, l.id), D.pregateste(l, { echipa, luni })); }
    catch (e) { erori.push(e.message); }
  }
  return { raport, erori, din_panouri, total: toate.size, carduri: carduri.length, idCard };
}

/** Starea după lista din Trello (v3.9). */
function aplicaStareLista(l, c, t, lista, termen, laDone, lunaCurenta, luni, echipa, raport) {
  const card = objId(c.id);
  const inchide = (motiv, nota, data) => { l.stare = R.INCHIS; l.luna = null; l.saptamana = null; l.inchis = { data, motiv, nota: nota ?? null, inlocuit_de: null }; };
  if (termen && !l.termen) l.termen = termen;
  if (c.closed) {
    const text = [c.desc, ...(l.jurnal ?? []).map((j) => j.text)].join('\n');
    const m = text.match(/(?:unit|unită|înlocuit|mutat|dublură|duplicat)[^.\n]{0,40}?\b((?:[TID])-\d{3})\b/i);
    if (l.stare !== R.INCHIS) {
      if (m) { inchide('înlocuit', 'arhivat în Trello', zi(c.lastActivityAt)); l.inchis.inlocuit_de = m[1]; }
      else inchide('renunțat', 'arhivat în Trello, fără motiv scris', zi(c.lastActivityAt));
    }
    raport.note.push(`${l.id}: card arhivat „${c.name}” → ${l.inchis?.motiv}`);
    return;
  }
  switch (lista) {
    case 'Opportunities': l.stare = 'de făcut'; l.luna = null; break;
    case 'Gave Up Opportunities': inchide('renunțat', faraLinkuri(String(c.desc ?? '').split('\n').find((x) => x.trim()) ?? '').slice(0, 300) || 'renunțat (Gave Up în Trello)', zi(laDone[card] ?? c.lastActivityAt)); break;
    case 'Backlog':
      l.luna = null; l.saptamana = null; l.inchis = null;
      l.stare = l.tip === 'idee' ? (l.stare === R.INCHIS ? 'nouă' : l.stare) : (t.emoji === '👤' ? 'de făcut' : 'de făcut');
      break;
    case 'In Delivery':
      l.inchis = null; l.luna = lunaCurenta;
      if (t.emoji === '👤') {
        l.stare = R.ASTEAPTA;
        if (l.owner === 'alex' || !l.owner) {
          const o = ownerDinDescriere(c.desc, echipa);
          l.owner = o ?? 'tudor';
          if (o === 'alex') raport.note.push(`${l.id}: descrierea spune „Responsabil: Alex” → owner alex`);
          if (!o) raport.de_verificat_owner.push(`${l.id} „${l.titlu}” (In Delivery, 👤): DRI-ul nu reiese din descriere → tudor`);
        }
      } else l.stare = 'în lucru';
      break;
    case 'Social Media Plan':
      l.inchis = null;
      l.stare = t.emoji === '🤖' ? 'în lucru' : t.emoji === '👤' ? R.ASTEAPTA : 'de făcut';
      l.luna = l.termen ? R.luniDin(l.termen) : null;
      if (!l.luna && l.stare === 'în lucru') l.stare = 'de făcut';
      break;
    case 'Done': inchide('gata', null, zi(laDone[card] ?? c.lastActivityAt)); break;
    default: raport.note.push(`${l.id}: listă necunoscută „${lista}”`);
  }
  if (l.luna && l.termen && !l.saptamana) l.saptamana = R.saptamanaPentru(luni[l.luna]?.saptamani, l.termen);
  if (l.luna && !luni[l.luna] && l.stare !== R.INCHIS) {
    if (l.stare === 'în lucru') l.stare = 'de făcut';
    l.luna = null; l.saptamana = null;
  }
}

// ---------- raportul ----------

export function scrieRaport(rez, f, { trello, ziImport }) {
  const { lucruri } = D.citesteLucruri(f);
  const r = rez.raport;
  const lin = [];
  lin.push(`# Raportul importului în Destinație (${ziImport})`, '',
    `Privat. Folderul: \`${f}\`. Trello citit din \`${trello}\` (doar citire).`, '',
    '## 1. Cardurile din Trello Planning, pe listă', '',
    '| Lista | Carduri (deschise + arhivate) | Lucruri noi | Unite cu un pas | Unite cu un T-/I- din panouri | Sărite | Verificare |', '|---|---|---|---|---|---|---|');
  let tot = { c: 0, n: 0, p: 0, i: 0, s: 0 };
  for (const [lista, k] of Object.entries(r.pe_lista)) {
    const suma = k.noi + k.unite_pas + k.unite_id + k.sarite;
    tot = { c: tot.c + k.carduri, n: tot.n + k.noi, p: tot.p + k.unite_pas, i: tot.i + k.unite_id, s: tot.s + k.sarite };
    const fis = lucruri.filter((l) => l.import?.din === 'trello' && l.import.lista === lista).length;
    lin.push(`| ${lista} | ${k.carduri} (${k.deschise} + ${k.arhivate}) | ${k.noi} | ${k.unite_pas} | ${k.unite_id} | ${k.sarite} | ${suma === k.carduri && fis === k.noi ? '✓' : `✗ (${suma} / fișiere ${fis})`} |`);
  }
  lin.push(`| **Total** | **${tot.c}** | **${tot.n}** | **${tot.p}** | **${tot.i}** | **${tot.s}** | ${tot.n + tot.p + tot.i + tot.s === tot.c ? '✓' : '✗'} |`, '',
    `Din panourile repo-ului (docs/idei.md, docs/taskuri.md): ${rez.din_panouri} lucruri. Total în taskuri/: ${lucruri.length}.`, '');

  lin.push('## 2. Lucrurile, pe tip și stare', '', '| Tip | ' + [...R.STARI_DESCHISE.task, 'nouă', 'aleasă', 'închis'].join(' | ') + ' | Total |', '|---|---|---|---|---|---|---|---|');
  for (const tip of R.TIPURI) {
    const ale = lucruri.filter((l) => l.tip === tip);
    lin.push(`| ${tip} | ` + [...R.STARI_DESCHISE.task, 'nouă', 'aleasă', 'închis'].map((s) => ale.filter((l) => l.stare === s).length).join(' | ') + ` | ${ale.length} |`);
  }
  lin.push('', '## 3. Închise, pe motiv', '');
  for (const m of R.MOTIVE) lin.push(`- **${m}:** ${lucruri.filter((l) => l.inchis?.motiv === m).length}`);
  lin.push(`- închise în ${R.luniDin(ziImport)} ca „gata”: ${lucruri.filter((l) => l.inchis?.motiv === 'gata' && l.inchis.data.startsWith(R.luniDin(ziImport))).length}`);

  lin.push('', `## 4. Pași ↔ carduri (dubla evidență)`, '', `**Sigure, unite (${r.potriviri_sigure.length}):**`, '', ...r.potriviri_sigure.map((x) => `- ${x}`), '',
    `**De verificat (${r.potriviri_nesigure.length}):** cardul a devenit lucru separat; dacă e același lucru cu pasul, Tudor le unește (\`dest inchide <card> înlocuit --inlocuit-de <pas>\`).`, '',
    ...r.potriviri_nesigure.sort((a, b) => b.s - a.s).map((x) => `- „${x.card}” (${x.lista}) ~ ${x.pas} (${x.s.toFixed(2)})`));
  const pasiFaraCard = lucruri.filter((l) => /^[a-z]\d{2}$/.test(l.id) && !l.import?.carduri);
  lin.push('', `**Pași fără card geamăn (${pasiFaraCard.length}):** ${pasiFaraCard.map((l) => l.id).join(', ')}`);

  lin.push('', '## 5. De verificat de Tudor', '', `**DRI neclar (${r.de_verificat_owner.length}):**`, '', ...r.de_verificat_owner.map((x) => `- ${x}`), '',
    `**Fără owner, deci „de clasificat” (${r.fara_owner.length}):**`, '', ...r.fara_owner.map((x) => `- ${x}`), '',
    `**Stare diferită între panou și Trello (${r.conflicte.length}):**`, '', ...r.conflicte.map((x) => `- ${x}`));
  const deschiseFaraArie = lucruri.filter((l) => R.deschis(l) && !l.arie && l.tip !== 'idee');
  lin.push('', `**Deschise fără arie (${deschiseFaraArie.length}, fără idei):** ${deschiseFaraArie.map((l) => l.id).join(', ')}`, '',
    `**My Strategy (${r.strategie.length}), nu sunt lucruri:** ${r.strategie.map((x) => `„${x}”`).join(', ')} → Tudor decide dacă devin \`nota\` pe o arie din destinatie.json.`, '',
    `**Sărite:** ${r.sarite.join('; ') || '–'}`, '', '## 6. Note', '', ...r.note.map((x) => `- ${x}`), '');
  return lin.join('\n');
}

if (process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  const a = process.argv.slice(2), opt = (k) => { const i = a.indexOf(`--${k}`); return i >= 0 ? a[i + 1] : null; };
  const f = opt('date'), trello = opt('trello');
  if (!f || !trello) { console.error('Folosire: node importa.mjs --date <copie> --trello <folder> [--repo <AgentsTeam>] [--raport <md>] [--proba] [--zi AAAA-LL-ZZ]'); process.exit(1); }
  const repo = opt('repo') ?? D.repo();
  const ziImport = opt('zi') ?? R.azi();
  D.verificaMigrat(f);
  const rez = importa({ date: path.resolve(f), trello: path.resolve(trello), repo, proba: a.includes('--proba'), ziImport });
  const md = scrieRaport(rez, path.resolve(f), { trello, ziImport });
  if (opt('raport')) fs.writeFileSync(opt('raport'), md);
  console.log(`${rez.total} lucruri scrise, ${rez.erori.length} erori. Carduri citite: ${rez.carduri}.`);
  for (const e of rez.erori) console.log('EROARE', e);
  if (!opt('raport')) console.log(md);
}
