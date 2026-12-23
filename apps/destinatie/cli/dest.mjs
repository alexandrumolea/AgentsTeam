#!/usr/bin/env node
// dest: singura cale prin care se scrie în taskuri/ (D-111, v3.7). Aplicația, agenții și ședința de dimineață
// cheamă aceeași comandă, deci validarea și ID-urile stau într-un singur loc. Ajutor: `dest ajutor`.
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import * as R from './reguli.mjs';
import * as D from './date.mjs';
import * as A from './acum.mjs';

const AJUTOR = `dest: lucrurile din aplicația Destinație (un lucru = un fișier în taskuri/).

Scriere (toate cer --cine <agent>, în afară de raspunde, care scrie în numele lui alex):
  dest nou --tip task|idee|oportunitate|postare --titlu "<…>" [--owner ana] [--arie R4]
           [--luna curenta|AAAA-LL] [--saptamana S2] [--termen AAAA-LL-ZZ] [--descriere "<…>"]
           [--sursa chat|wispr|aplicatie|sedinta|email|agent[:AAAA-LL-ZZ]] [--depinde T-081,d33]
           [--platforma linkedin] [--departament product] [--sensibil]
  dest stare <id> "de făcut"|"în lucru"|"așteaptă după Alex"|aleasă [--nota "<…>"]
  dest intreaba <id> "<întrebarea?>" [--optiuni "<a>|<b>|Vorbim luni"]
  dest raspunde <id> "<opțiunea>"
  dest asteapta-extern <id> --de-la client [--din AAAA-LL-ZZ] | --primit
  dest inchide <id> gata|renunțat|înlocuit [--nota "<…>"] [--inlocuit-de <id|D-…>] [--data AAAA-LL-ZZ]
           (--data: ziua în care s-a terminat, ex. gata_la din azi.json; altfel azi)
  dest redeschide <id> --nota "<de ce>"
  dest nota <id> "<rând de jurnal>"
  dest muta <id> --luna AAAA-LL | --backlog | --saptamana S3
  dest leaga <id> --depinde <id>[,<id>]
  dest scor <id> --p 4 --d 5 --e 2 [--d-confirmat]
  dest propune <id> [<id>]
  dest amana <id> [--zile 7]   (o idee: revine peste 14 zile; un pas: „+1 săpt” din ACUM, vezi mai jos)
  dest renunta <id> [--nota "<…>"]   (Drop din ACUM: v3 = inchide renunțat cu nota „Alex: drop din ACUM”;
           formatul de azi = stare „renunțat” + renuntat_la; rândul din azi.json primește lasat: true; azi-N = un rând fără lucru)
           amana pe un pas: termenul + 7 zile (de la azi, dacă a trecut), altfel săptămâna următoare a lunii (după ultima:
           termen = lunea de după), altfel termen = azi + 7; șterge fixat, amanat + 1, amanat_la; rândul din azi.json: amanat: true.
           Amândouă scriu în numele lui alex (--cine schimbă) și merg pe ambele formate.
  dest plan <departament> --luna AAAA-LL --rezultat "<…>" [--arii R1,R2]   (scrie în departamente.json)
  dest luna-noua AAAA-LL
  dest obiectiv-nou --titlu "<…>" [--cum "<cum îl recunosc>"] [--termen AAAA-LL-ZZ] [--json]
           (destinatie.json › obiective_noi.obiective, pagina ⌘3; id N1, N2…, pe ecran apare numărul de ordine.
            Se schimbă doar obiective_noi, restul fișierului rămâne cum e; viziunea se scrie de mână)
  dest personal "<ce urmărești>" [--arie P1|P2|P3|P4] [--termen AAAA-LL-ZZ] [--cine alex]
           (modulul Personal; scrie ca aplicația: în taskuri/, sau în luni/<luna>.json → pasi[] cât folderul e vechi;
            fără --arie = Administrativ; P1 e mereu sensibil)

Citire:
  dest lista [--deschise] [--owner alex] [--echipa product] [--departament product] [--asteapta] [--blocate] [--backlog]
             [--de-clasificat] [--inchise [--de-la AAAA-LL-ZZ] [--pana-la AAAA-LL-ZZ]] [--tip idee] [--json]
  dest arata <id> [--json]
  dest cauta "<cuvânt>"
  dest verifica
  dest sync
  dest acum [--ale-mele] [--azi] [--owner ana,clara] [--departament product,personal,fara] [--categorie profesional|personal|administrativ]
            [--arie R1,P4,fara] [--stare "de făcut,în lucru,așteaptă după Alex,întârziat,blocat"] [--sursa destinatie,wise,health]
            [--perioada azi|maine|saptamana|saptamana-viitoare|luna|urma] [--de-la AAAA-LL-ZZ --pana-la AAAA-LL-ZZ] [--json]
           (tab-ul ACUM: toți pașii lunii, pe benzi, în ordine; merge și pe folderul încă nemigrat, doar citire)
  dest facute [--de-la AAAA-LL-ZZ | --perioada azi|saptamana|luna|toate] [aceleași filtre] [--json]
           (coșul: ce s-a închis „gata”; --de-la = ce a făcut Alex de la ultima ședință)
  dest obiceiuri [--json]   (ritmul pe 7 zile, seria cu o zi iertată, totalul)
  dest pachet [--ce profesional|personal|toate] [--departament <id>] [--tot] [--departamente] [--json]
           (Focus mode, I-041: cardurile în ordinea în care le vede Alex; tipul, legătura cu O1–O5, de ce contează.
           --tot = tot ce e deschis, al oricui, din toate lunile și de pe board-uri; --departament = doar un departament (dacă are
           carduri din afara categoriei, categoria trece pe „toate”, ca în aplicație); --departamente = filtrul, cu numărul de carduri)
  dest gata-local [--json]   (doar citire: cardurile de board bifate „Gata” în aplicație, de mutat pe Done în Trello la ședință)
  dest nu-acum <id> [--cine alex]   („Nu acum” din Unul câte unul: nu_acum + 1, nu_acum_la = azi; v3 cu rând în jurnal;
           azi-N = un rând din azi.json fără lucru, scris pe rând. În pachet, pasul iese azi și de mâine coboară în banda lui)
  dest nu-acum [--de-la AAAA-LL-ZZ] [--json]   (doar citire: pașii deschiși cu „Nu acum”, cei mai amânați primii; de la 3 = „îl mai facem?”)
  dest timp [--perioada saptamana|luna [--inapoi N] | --de-la AAAA-LL-ZZ [--pana-la AAAA-LL-ZZ]] [--json]
           (ceasul din „Unul câte unul”: minutele pe obiectiv, pe categorie, pe pas și pe zi, din timp/AAAA-LL.json; doar citire)

Folderul de date: --date <folder>, altfel DESTINATIE_DATE, altfel .claude/agent-memory-local/destinatie/.
"Azi" = data Mac-ului; DESTINATIE_AZI=AAAA-LL-ZZ o fixează.`;

const BOOL = new Set(['tot', 'departamente', 'ale-mele', 'azi', 'sensibil', 'deschise', 'asteapta', 'blocate', 'backlog', 'de-clasificat', 'inchise', 'json', 'primit', 'd-confirmat', 'ajutor', 'help', 'toate']);

export function parseArgs(argv) {
  const poz = [], opt = {};
  for (let i = 0; i < argv.length; i++) {
    const a = argv[i];
    if (a.startsWith('--')) {
      const [k, v] = a.slice(2).split(/=(.*)/s);
      if (v !== undefined) opt[k] = v;
      else if (BOOL.has(k)) opt[k] = true;
      else { if (i + 1 >= argv.length) throw new D.Eroare(`--${k} cere o valoare`); opt[k] = argv[++i]; }
    } else poz.push(a);
  }
  return { poz, opt };
}

const lista = (s) => String(s ?? '').split(',').map((x) => x.trim()).filter(Boolean);

function trebuie(v, ce) { if (v === undefined || v === null || v === true || v === '') throw new D.Eroare(`Lipsește ${ce}.`); return v; }

function rand(l, cine, text, z) { (l.jurnal ??= []).push({ data: z, cine, text }); }

/** Rulează o comandă. Întoarce textul de afișat; aruncă D.Eroare cu un mesaj pentru om. */
export function ruleaza(argv, env = process.env) {
  const { poz, opt } = parseArgs(argv);
  const cmd = poz.shift();
  if (!cmd || cmd === 'ajutor' || opt.ajutor || opt.help) return AJUTOR;
  const f = D.folderDate(opt, env);
  if (!f || !fs.existsSync(f)) throw new D.Eroare(`Nu găsesc folderul de date (${f ?? 'nesetat'}).`);
  const z = R.azi(env);
  const echipa = D.citesteEchipa(env);
  const cine = ['raspunde', 'personal', 'renunta', 'amana', 'nu-acum'].includes(cmd) ? (opt.cine ?? 'alex') : opt.cine;
  const scrie = !['lista', 'arata', 'cauta', 'verifica', 'sync', 'acum', 'facute', 'obiceiuri', 'pachet', 'timp', 'gata-local'].includes(cmd);
  if (scrie) {
    trebuie(cine, '--cine <cine scrie> (ex. --cine tudor)');
    if (!['personal', 'renunta', 'amana', 'nu-acum', 'obiectiv-nou'].includes(cmd)) D.verificaMigrat(f);
  }
  const ctxOpt = { env, cine, echipa };
  const mod = (id, fn, ce) => D.modifica(f, trebuie(id, 'id-ul lucrului'), fn, { ...ctxOpt, mesaj: `${cine}: ${ce} ${id}` });
  const lunaOpt = (v) => (v === 'curenta' || v === 'curentă' ? R.luniDin(z) : v);

  switch (cmd) {
    case 'nou': {
      const tip = trebuie(opt.tip, '--tip (task, idee, oportunitate, postare)');
      if (!R.TIPURI.includes(tip)) throw new D.Eroare(`Tip necunoscut „${tip}”.`);
      const [canal, dataSursa] = String(opt.sursa ?? 'agent').split(':');
      const luna = opt.luna ? lunaOpt(opt.luna) : null;
      const termen = opt.termen ?? null;
      const luni = D.citesteLuni(f);
      const saptamana = opt.saptamana ?? (luna && termen ? R.saptamanaPentru(luni[luna]?.saptamani, termen) : null);
      const l = {
        tip, titlu: trebuie(opt.titlu, '--titlu'), owner: opt.owner ?? null, arie: opt.arie ?? null,
        stare: tip === 'idee' ? 'nouă' : 'de făcut', stare_din: z, luna, saptamana, termen,
        departament: opt.departament ?? null, platforma: opt.platforma ?? null, descriere: opt.descriere ?? null, depinde_de: lista(opt.depinde),
        sursa: { canal, data: dataSursa ?? z, ...(opt['sursa-nota'] ? { nota: opt['sursa-nota'] } : {}) },
        jurnal: [{ data: z, cine, text: `creat (${canal})` }], sensibil: !!opt.sensibil, public: false, creat: z,
      };
      const o = D.creeaza(f, l, ctxOpt);
      return opt.json ? JSON.stringify(o, null, 2) : o.id;
    }
    case 'stare': {
      const [id, s] = poz;
      return mod(id, (l) => {
        const st = R.stareCanonica(trebuie(s, 'starea nouă'), l.tip);
        if (!st) throw new D.Eroare(`Starea „${s}” nu e permisă pentru ${l.tip}: ${R.STARI_DESCHISE[l.tip].join(', ')}.`);
        if (st === R.INCHIS) throw new D.Eroare('Pentru închidere folosește dest inchide.');
        if (l.stare === R.INCHIS) throw new D.Eroare(`${id} e închis. Folosește întâi dest redeschide.`);
        rand(l, cine, `stare: ${l.stare} → ${st}` + (opt.nota ? `. ${opt.nota}` : ''), z);
        l.stare = st; l.stare_din = z;
      }, 'stare') && `${id}: ${s}`;
    }
    case 'intreaba': {
      const [id, text] = poz;
      const optiuni = opt.optiuni ? String(opt.optiuni).split('|').map((x) => x.trim()).filter(Boolean) : [];
      if (optiuni.length > 3) throw new D.Eroare('Cel mult 3 opțiuni.');
      mod(id, (l) => {
        if (l.tip === 'idee') throw new D.Eroare('Ideile nu așteaptă după Alex: le alege la triere.');
        if (!R.deschis(l)) throw new D.Eroare(`${id} e închis.`);
        l.intrebare = { text: trebuie(text, 'textul întrebării'), optiuni, raspuns: null, data_raspuns: null };
        rand(l, cine, `întreabă: ${text}`, z);
        l.stare = R.ASTEAPTA; l.stare_din = z;
      }, 'intreaba');
      return `${id}: așteaptă după Alex`;
    }
    case 'raspunde': {
      const [id, r] = poz;
      mod(id, (l) => {
        trebuie(r, 'răspunsul');
        if (l.intrebare) Object.assign(l.intrebare, { raspuns: r, data_raspuns: z });
        rand(l, 'alex', r, z);
        if (R.deschis(l) && l.tip !== 'idee') { l.stare = 'în lucru'; l.stare_din = z; if (!l.luna) l.luna = R.luniDin(z); }
      }, 'raspunde');
      return `${id}: răspuns „${r}”`;
    }
    case 'asteapta-extern': {
      const [id] = poz;
      mod(id, (l) => {
        if (opt.primit) { rand(l, cine, `răspuns primit de la ${l.raspuns_extern?.de_la ?? 'extern'}`, z); l.raspuns_extern = null; }
        else { l.raspuns_extern = { de_la: trebuie(opt['de-la'], '--de-la (client, partener)'), din: opt.din ?? z }; rand(l, cine, `așteaptă răspuns de la ${opt['de-la']}`, z); }
      }, 'asteapta-extern');
      return `${id}: ${opt.primit ? 'răspuns primit' : 'așteaptă răspuns extern'}`;
    }
    case 'inchide': {
      const [id, m] = poz;
      const motiv = R.motivCanonic(trebuie(m, 'motivul (gata, renunțat, înlocuit)'));
      if (!motiv) throw new D.Eroare(`Motiv necunoscut „${m}”: gata, renunțat sau înlocuit.`);
      if (opt.data && (!R.RE_ZI.test(opt.data) || opt.data > z)) throw new D.Eroare(`--data „${opt.data}” trebuie să fie AAAA-LL-ZZ, cel târziu azi.`);
      mod(id, (l) => {
        if (l.stare === R.INCHIS) throw new D.Eroare(`${id} e deja închis.`);
        l.inchis = { data: opt.data ?? z, motiv, nota: opt.nota ?? null, inlocuit_de: opt['inlocuit-de'] ?? null };
        rand(l, cine, `închis: ${motiv}` + (opt.nota ? `. ${opt.nota}` : ''), z);
        l.stare = R.INCHIS; l.stare_din = z;
      }, `inchide ${motiv}`);
      return `${id}: închis (${motiv})`;
    }
    case 'redeschide': {
      const [id] = poz;
      mod(id, (l) => {
        if (l.stare !== R.INCHIS) throw new D.Eroare(`${id} nu e închis.`);
        const i = l.inchis;
        rand(l, cine, `închis ${R.scurt(i.data)}, ${i.motiv}${i.nota ? `: ${i.nota}` : ''}; redeschis: ${trebuie(opt.nota, '--nota (de ce)')}`, z);
        l.inchis = null; l.stare = l.tip === 'idee' ? 'nouă' : 'de făcut'; l.stare_din = z;
      }, 'redeschide');
      return `${id}: redeschis`;
    }
    case 'nota': {
      const [id, text] = poz;
      mod(id, (l) => rand(l, cine, trebuie(text, 'textul notei'), z), 'nota');
      return `${id}: notă adăugată`;
    }
    case 'muta': {
      const [id] = poz;
      mod(id, (l) => {
        if (opt.backlog) {
          if (l.stare === 'în lucru' && l.tip !== 'idee') throw new D.Eroare(`${id} e „în lucru”: nimic nu e în lucru fără lună. Schimbă întâi starea.`);
          rand(l, cine, `mutat în Backlog (din ${l.luna ?? '–'})`, z); l.luna = null; l.saptamana = null;
        } else if (opt.luna) {
          const luna = lunaOpt(opt.luna);
          rand(l, cine, `mutat în ${luna} (din ${l.luna ?? 'Backlog'})`, z);
          l.luna = luna; l.saptamana = opt.saptamana ?? (l.termen ? R.saptamanaPentru(D.citesteLuni(f)[luna]?.saptamani, l.termen) : null);
        } else if (opt.saptamana) {
          if (!l.luna) throw new D.Eroare(`${id} e în Backlog: dă și --luna.`);
          rand(l, cine, `mutat în ${opt.saptamana}`, z); l.saptamana = opt.saptamana;
        } else throw new D.Eroare('Dă --luna, --backlog sau --saptamana.');
      }, 'muta');
      return `${id}: mutat`;
    }
    case 'leaga': {
      const [id] = poz;
      const noi = lista(trebuie(opt.depinde, '--depinde'));
      mod(id, (l) => {
        l.depinde_de = [...new Set([...(l.depinde_de ?? []), ...noi])];
        if (l.depinde_de.includes(id)) throw new D.Eroare('Un lucru nu poate depinde de el însuși.');
        rand(l, cine, `depinde de ${noi.join(', ')}`, z);
      }, 'leaga');
      return `${id}: depinde de ${noi.join(', ')}`;
    }
    case 'scor': {
      const [id] = poz;
      mod(id, (l) => {
        if (l.tip !== 'oportunitate') throw new D.Eroare('Scorul e doar pentru oportunități.');
        const n = (k) => { const v = Number(trebuie(opt[k], `--${k}`)); if (!(v >= 1 && v <= 5)) throw new D.Eroare(`--${k} trebuie să fie între 1 și 5.`); return v; };
        l.scor = { p: n('p'), d: n('d'), e: n('e'), d_confirmat: !!opt['d-confirmat'] };
        rand(l, cine, `scor ${R.scorOportunitate(l.scor)} = P ${l.scor.p} × D ${l.scor.d} × (6 − E ${l.scor.e})`, z);
      }, 'scor');
      return `${id}: scor`;
    }
    case 'propune': {
      if (!poz.length) throw new D.Eroare('Dă cel puțin un id.');
      if (poz.length > 2) throw new D.Eroare('Cel mult 2 idei pe săptămână.');
      const lunea = R.luni(z);
      const deja = D.citesteLucruri(f).lucruri.filter((l) => l.tip === 'idee' && l.propusa === lunea && !poz.includes(l.id));
      if (deja.length + poz.length > 2) throw new D.Eroare(`Săptămâna asta sunt deja propuse: ${deja.map((l) => l.id).join(', ')}. Cel mult 2.`);
      for (const id of poz) mod(id, (l) => {
        if (l.tip !== 'idee' || l.stare !== 'nouă') throw new D.Eroare(`${id} nu e o idee nouă.`);
        l.propusa = lunea; rand(l, cine, `propusă la trierea din ${R.scurt(lunea)}`, z);
      }, 'propune');
      return `propuse: ${poz.join(', ')}`;
    }
    case 'renunta': {
      const [id] = poz;
      D.renunta(f, trebuie(id, 'id-ul pasului'), { nota: opt.nota ?? null, cine, env, echipa });
      return `${id}: lăsat (renunțat)`;
    }
    case 'nu-acum': {
      const [id] = poz;
      if (!id) return nuAcum_(f, opt, env);
      const r = D.nuAcum(f, id, { cine, env, echipa });
      return `${id}: nu acum (${R.deOri(r.nu_acum)}, ultima ${r.nu_acum_la})`;
    }
    case 'amana': {
      const [id] = poz;
      trebuie(id, 'id-ul lucrului');
      const zile = opt.zile === undefined ? null : Number(opt.zile);
      const p = D.caleLucru(f, id);
      if (!fs.existsSync(p) || D.citesteJson(p).tip !== 'idee') {
        const r = D.amana(f, id, { zile: zile ?? 7, cine, env, echipa });
        return `${id}: amânat, ${r.termen ? `termen ${r.termen}` : `în ${r.saptamana}`}`;
      }
      const revino = R.adaugaZile(z, zile ?? 14);
      mod(id, (l) => {
        if (l.tip !== 'idee') throw new D.Eroare('Amânarea e pentru idei.');
        l.revino = revino; l.propusa = null; rand(l, cine, `mai târziu: revine pe ${R.scurt(revino)}`, z);
      }, 'amana');
      return `${id}: revine pe ${revino}`;
    }
    case 'plan': {
      const [dep] = poz;
      const luna = lunaOpt(trebuie(opt.luna, '--luna'));
      if (!R.RE_LUNA.test(luna)) throw new D.Eroare(`Luna „${luna}” nu e AAAA-LL.`);
      const arii = lista(opt.arii);
      for (const a of arii) if (!R.ARII.includes(a)) throw new D.Eroare(`Arie necunoscută „${a}”.`);
      const rezultat = trebuie(opt.rezultat, '--rezultat');
      D.modificaDepartamente(f, (d) => {
        const x = (d.departamente ?? []).find((y) => y.id === trebuie(dep, 'departamentul (ex. product)'));
        if (!x) throw new D.Eroare(`Departament necunoscut „${dep}”: ${R.iduriDepartamente(d).join(', ')}.`);
        const plan = (x.plan ??= []);
        const rand = { luna, rezultat, ...(arii.length ? { arii } : {}) };
        const i = plan.findIndex((p) => p.luna === luna);
        if (i >= 0) plan[i] = rand; else { plan.push(rand); plan.sort((a, b) => a.luna.localeCompare(b.luna)); }
        d.actualizat = z;
      }, { env, cine, mesaj: `${cine}: plan ${dep} ${luna}` });
      return `${luna}: planul departamentului ${dep}`;
    }
    case 'luna-noua': {
      const [luna] = poz;
      D.modificaLuna(f, trebuie(luna, 'luna (AAAA-LL)'), (l) => Object.assign(l, {
        luna, actualizat: z, rezultat_final: null, public: false, saptamani: R.saptamaniLuna(luna),
      }), { env, cine, creeaza: true, mesaj: `${cine}: luna nouă ${luna}` });
      return `luni/${luna}.json creat`;
    }
    case 'obiectiv-nou': {
      const o = D.adaugaObiectivNou(f, { titlu: trebuie(opt.titlu, '--titlu'), cum: opt.cum ?? null, termen: opt.termen ?? null, cine, env });
      if (opt.json) return JSON.stringify(o, null, 2);
      const n = D.citesteJson(path.join(f, 'destinatie.json')).obiective_noi.obiective.length;
      return `${o.id}: obiectivul ${n}, „${o.titlu}”${o.termen ? `, până pe ${o.termen}` : ''}`;
    }
    case 'personal': {
      const o = D.adaugaPersonal(f, { text: trebuie(poz[0], 'textul'), arie: opt.arie ?? null, termen: opt.termen ?? null, cine, env, echipa });
      return opt.json ? JSON.stringify(o, null, 2) : o.id;
    }
    case 'lista': return lista_(f, opt, z, echipa);
    case 'acum': return acum_(f, opt, env);
    case 'facute': return facute_(f, opt, env);
    case 'obiceiuri': return obiceiuri_(f, opt, env);
    case 'pachet': return pachet_(f, opt, env);
    case 'gata-local': return gataLocal_(f, opt);
    case 'timp': return timp_(f, opt, env);
    case 'arata': {
      const [id] = poz;
      const p = D.caleLucru(f, trebuie(id, 'id-ul'));
      if (!fs.existsSync(p)) throw new D.Eroare(`Nu există ${id}.`);
      const l = D.citesteJson(p);
      if (opt.json) return JSON.stringify(l, null, 2);
      const ctx = R.context({ lucruri: D.citesteLucruri(f).lucruri, luni: D.citesteLuni(f), echipa, azi: z });
      const c = R.calcul(l, ctx);
      return [`${l.id} · ${l.tip} · ${c.eticheta}${c.blocat ? ` · BLOCAT: ${c.de_ce}` : ''}`, l.titlu,
        `owner: ${l.owner ?? '–'} (${c.echipa}) · arie: ${l.arie ?? '–'} · luna: ${l.luna ?? 'Backlog'} ${l.saptamana ?? ''} · termen: ${l.termen ?? '–'}`,
        l.descriere ? `\n${l.descriere}` : '', l.intrebare ? `\nCe îți cere: ${l.intrebare.text} [${(l.intrebare.optiuni ?? []).join(' | ')}]` : '',
        ...(l.jurnal ?? []).map((j) => `  ${j.data} ${j.cine}: ${j.text}`)].filter(Boolean).join('\n');
    }
    case 'cauta': {
      const q = R.norm(trebuie(poz[0], 'cuvântul căutat'));
      const r = D.citesteLucruri(f).lucruri.filter((l) => R.norm([l.id, l.titlu, l.descriere, ...(l.jurnal ?? []).map((j) => j.text), ...(l.legaturi ?? [])].join(' ')).includes(q));
      return opt.json ? JSON.stringify(r.map(curata), null, 2) : (r.map(linie).join('\n') || 'nimic');
    }
    case 'verifica': return verifica(f, echipa, opt);
    case 'sync': {
      if (!D.eRepo(f)) throw new D.Eroare(`${f} nu e un repo git.`);
      return D.cuLacat(f, () => {
        D.commit(f, cine ?? 'dest', 'sync: schimbări locale', env);
        D.git(f, ['pull', '-q', '--rebase']);
        D.git(f, ['push', '-q']);
        return 'sincronizat';
      });
    }
    default: throw new D.Eroare(`Comandă necunoscută „${cmd}”. Vezi dest ajutor.`);
  }
}

/** Filtrul ACUM din opțiunile liniei de comandă (aceleași dimensiuni ca în aplicație). */
export function filtruDin(opt, { cos = false } = {}) {
  const f = { ...A.FARA_FILTRU, ale_mele: !!opt['ale-mele'], azi: !!opt.azi };
  for (const k of ['owner', 'departament', 'categorie', 'arie', 'stare', 'sursa']) if (opt[k]) f[k] = lista(opt[k]);
  if (opt.perioada) f.perioada = opt.perioada;
  if (!cos && (opt['de-la'] || opt['pana-la'])) Object.assign(f, { perioada: 'interval', de_la: opt['de-la'] ?? null, pana_la: opt['pana-la'] ?? null });
  return f;
}
const TITLU_BANDA = { azi: 'Azi', urma: 'Rămase din urmă', maine: 'Mâine', saptamana: 'Săptămâna asta', 'fara-data': 'Fără dată, luna asta', 'mai-tarziu': 'Mai târziu', board: 'De pe board-uri' };
const textE = (e) => (e.sensibil ? 'Pas de sănătate' : e.text);

function acum_(f, opt, env) {
  const d = A.citeste(f, env);
  const r = A.acum(d, filtruDin(opt));
  if (opt.json) return JSON.stringify(r, null, 2);
  const sapt = Object.fromEntries(A.zileAcum(d).saptamani.map((s) => [`sapt:${s.id}`, `Săptămâna ${s.titlu}${s.tema ? `, ${s.tema}` : ''}`]));
  const out = [`${r.contoare.deschise} pași deschiși · ${r.contoare.te_asteapta} te așteaptă · ${r.contoare.urma} rămase din urmă`];
  if (r.ascunse_azi) out.push(`(${r.ascunse_azi} rânduri din ședință ascunse de filtru)`);
  for (const b of r.benzi) {
    out.push('', `${TITLU_BANDA[b.id] ?? sapt[b.id] ?? b.id.replace('sapt:', 'Săptămâna ')} (${b.elemente.length})`);
    for (const e of b.elemente) out.push(`${String(e.numar).padStart(3)} ${e.casuta ? '[ ]' : ' · '} ${e.id.padEnd(7)} ${(e.ownerNume ?? '?').padEnd(8)} ${(e.termen ?? '').padEnd(10)} ${textE(e)}${e.motive.length ? `  (${e.motive.join('; ')})` : ''}`);
  }
  return out.join('\n');
}

function facute_(f, opt, env) {
  const r = A.facute(A.citeste(f, env), filtruDin(opt, { cos: true }), opt.perioada ?? 'luna', { de_la: opt['de-la'] ?? null });
  if (opt.json) return JSON.stringify(r, null, 2);
  return [`${r.total} făcute (${r.perioada}): ${r.pe_fel.profesional} profesionale, ${r.pe_fel.personal} personale, ${r.pe_fel.administrativ} administrative; ${r.tu} tu, ${r.echipa} echipa; ai deblocat ${r.deblocate}`,
    ...r.elemente.map((e) => `  ${(e.inchis.aprox ? '≈' : ' ') + (e.inchis.data ?? '').padEnd(10)} ${e.id.padEnd(7)} ${(e.ownerNume ?? '?').padEnd(8)} ${textE(e)}`)].join('\n');
}

function pachet_(f, opt, env) {
  const ce0 = opt.ce ?? 'profesional';
  if (!A.CE_PACHET[ce0]) throw new D.Eroare(`--ce: profesional, personal sau toate (nu „${ce0}”).`);
  const date = A.citeste(f, env);
  const tot = !!opt.tot;
  if (opt.departamente) {
    const l = A.departamenteUnul(date, { tot, ce: ce0 });
    if (opt.json) return JSON.stringify(l, null, 2);
    return l.length ? l.map((d) => `${String(d.n).padStart(4)}  ${d.nume} (${d.id})`).join('\n') : 'Niciun departament în pachet.';
  }
  const dep = opt.departament ?? null;
  const ce = A.ceCuDepartament(date, ce0, dep, { tot });
  const p = A.pachet(date, { ce, departament: dep, tot });
  if (opt.json) return JSON.stringify(p.map((e) => ({ id: e.id, banda: e.banda, motive: e.motive, de_unde: e.de_unde, owner: e.owner, ...e.card })), null, 2);
  if (!p.length) return 'Nimic nu așteaptă o alegere acum.';
  const unde = [ce, ...(dep ? [A.numeDepartament(dep, date)] : []), ...(tot ? ['tot'] : [])].join(' · ');
  return [`${p.length} în pachet (${unde}):`, ...p.map((e, i) => {
    const c = e.card;
    const leg = c.nu_se_mai_leaga ? 'NU SE MAI LEAGĂ' : c.legatura ? `${c.principal ?? ''} ${c.legatura}${c.rezerva ? ' (din departament, neverificat)' : ''}` : (e.categorie === 'profesional' ? 'neclasificat' : e.categorie);
    return `${String(i + 1).padStart(3)}. ${e.id.padEnd(7)} ${c.tip.padEnd(13)} ${leg.padEnd(26)} ${textE(e)}${tot ? `  [${e.de_unde} · ${e.ownerNume ?? 'fără owner'}]` : ''}`;
  })].join('\n');
}

/** Cardurile de board cu `gata_local`: Alex a apăsat Gata în aplicație; ședința le mută pe Done în Trello, apoi rulează importul. */
function gataLocal_(f, opt) {
  const l = D.citesteExterne(f).flatMap((x) => (x.carduri ?? []).filter((c) => c.gata_local && c.stare !== R.INCHIS)
    .map((c) => ({ board: x.board, fisier: x.__fisier, id: c.id, titlu: c.titlu, gata_local: c.gata_local })));
  if (opt.json) return JSON.stringify(l, null, 2);
  if (!l.length) return 'Niciun card de board bifat local.';
  return [`${l.length} de mutat pe Done în Trello:`, ...l.map((c) => `  ${c.gata_local}  ${c.board.padEnd(18)} ${c.id}  ${c.titlu}`)].join('\n');
}

/** `dest nu-acum` fără id: pașii deschiși cu „Nu acum”, cei mai amânați primii (pentru ședință; --de-la = de la ultima ședință). */
function nuAcum_(f, opt, env) {
  const d = A.citeste(f, env);
  const l = A.elemente(d).filter((e) => e.nu_acum > 0 && e.stare !== 'gata' && (!opt['de-la'] || (e.nu_acum_la ?? '') >= opt['de-la']))
    .sort((a, b) => b.nu_acum - a.nu_acum || (b.nu_acum_la ?? '').localeCompare(a.nu_acum_la ?? '') || a.id.localeCompare(b.id));
  if (opt.json) return JSON.stringify(l.map((e) => ({ id: e.id, text: e.sensibil ? 'Pas de sănătate' : e.text, nu_acum: e.nu_acum, nu_acum_la: e.nu_acum_la, termen: e.termen, owner: e.owner })), null, 2);
  if (!l.length) return 'Niciun pas deschis cu „Nu acum”.';
  return [`${l.length} cu „Nu acum”:`, ...l.map((e) => `  ${e.id.padEnd(7)} ${R.deOri(e.nu_acum)}, ultima ${e.nu_acum_la}${e.nu_acum >= 3 ? ' · îl mai facem?' : ''}  ${textE(e)}`)].join('\n');
}

function timp_(f, opt, env) {
  const d = A.citeste(f, env);
  const per = opt.perioada ? A.perioadaTimp(d.z, opt.perioada === 'luna' ? 'luna' : 'saptamana', Number(opt.inapoi ?? 0))
    : { de_la: opt['de-la'] ?? null, pana_la: opt['pana-la'] ?? null };
  const r = A.timp(d, per);
  if (opt.json) return JSON.stringify(r, null, 2);
  const ore = (m) => (m >= 60 ? `${Math.floor(m / 60)} h ${String(m % 60).padStart(2, '0')} min` : `${m} min`);
  const el = new Map(A.elemente(d).map((e) => [e.id, e]));
  return [`${ore(r.total)} în ${r.sesiuni} sesiuni${r.de_la ? ` (${r.de_la} – ${r.pana_la ?? 'azi'})` : ''}${r.deschisa ? ` · ceasul merge pe ${r.deschisa.id} din ${r.deschisa.start}` : ''}`,
    `  profesional ${ore(r.pe_categorie.profesional)} · personal ${ore(r.pe_categorie.personal)} · administrativ ${ore(r.pe_categorie.administrativ)}`,
    ...Object.entries(r.pe_obiectiv).map(([k, m]) => `  ${k}: ${ore(m)}`),
    ...[['fără obiectiv', r.fara_obiectiv], ['nu se mai leagă', r.nu_se_mai_leaga], ['pas lăsat', r.fara_pas]].filter(([, m]) => m).map(([k, m]) => `  ${k}: ${ore(m)}`),
    ...Object.entries(r.pe_pas).sort((a, b) => b[1] - a[1]).map(([k, m]) => `  ${k.padEnd(7)} ${ore(m).padEnd(10)} ${el.has(k) ? textE(el.get(k)) : '(lăsat)'}`)].join('\n');
}

function obiceiuri_(f, opt, env) {
  const d = A.citeste(f, env);
  const lista = d.departamente?.personal?.obiceiuri?.lista ?? [];
  const r = lista.map((o) => ({ titlu: o.titlu, ...A.ritm(d.obiceiuri, o, d.z) }));
  if (opt.json) return JSON.stringify(r, null, 2);
  return r.map((o) => `${o.id} ${o.titlu}: ${o.azi ? 'făcut azi' : 'azi deschis'} · ${o.din} din ${o.zile} zile · serie ${o.serie} · ${o.total} de la început`).join('\n') || 'niciun obicei în departamente.json → personal.obiceiuri';
}

const curata = ({ __fisier, ...l }) => l;
function linie(l, ctx) {
  const c = ctx ? R.calcul(l, ctx) : null;
  return [l.id.padEnd(6), (c?.eticheta ?? l.stare).padEnd(18), (l.owner ?? '?').padEnd(8), (l.termen ?? '').padEnd(10), l.sensibil ? '(sensibil)' : l.titlu,
    c?.blocat ? `  ⟵ blocat: ${c.de_ce}` : ''].join(' ');
}

function lista_(f, opt, z, echipa) {
  const ctx = R.context({ lucruri: D.citesteLucruri(f).lucruri, luni: D.citesteLuni(f), echipa, departamente: D.citesteDepartamente(f), externe: D.citesteExterne(f), azi: z });
  let l = ctx.lucruri;
  if (opt.inchise) {
    l = R.inchise(ctx, { de_la: opt['de-la'], pana_la: opt['pana-la'] }).toate;
  } else if (opt.deschise) l = l.filter(R.deschis);
  if (opt.tip) l = l.filter((x) => x.tip === opt.tip);
  if (opt.owner) l = l.filter((x) => x.owner === opt.owner);
  if (opt.echipa) l = l.filter((x) => R.echipaDe(x.owner, echipa) === opt.echipa);
  if (opt.departament) l = R.actionPlan(ctx, opt.departament).filter((x) => x.extern || l.includes(x));
  if (opt.asteapta) l = R.teAsteapta(ctx).filter((x) => l.includes(x));
  if (opt.blocate) l = l.filter((x) => R.blocat(x, ctx));
  if (opt.backlog) l = l.filter((x) => R.deschis(x) && !x.luna && x.tip !== 'idee' && x.stare !== R.ASTEAPTA);
  if (opt['de-clasificat']) l = l.filter((x) => R.deschis(x) && R.echipaDe(x.owner, echipa) === 'de-clasificat');
  if (opt.luna) l = l.filter((x) => x.luna === (opt.luna === 'curenta' ? R.luniDin(z) : opt.luna));
  if (opt.json) return JSON.stringify(l.map((x) => ({ ...curata(x), _calcul: R.calcul(x, ctx) })), null, 2);
  return l.map((x) => linie(x, ctx)).join('\n') || 'nimic';
}

export function verifica(f, echipa, opt = {}) {
  const { lucruri, erori: eCitire } = D.citesteLucruri(f);
  const luni = D.citesteLuni(f);
  const erori = [...eCitire], avert = [];
  const vazute = new Map();
  let dep = null;
  try { dep = D.citesteDepartamente(f); } catch (e) { erori.push(`departamente.json: JSON invalid (${e.message})`); }
  for (const l of lucruri) {
    const v = R.valideaza(l, { echipa, luni, numeFisier: l.__fisier, departamente: dep });
    erori.push(...v.erori.map((x) => `${l.__fisier}: ${x}`));
    avert.push(...v.avertismente.map((x) => `${l.__fisier}: ${x}`));
    if (vazute.has(l.id)) erori.push(`ID dublat ${l.id}: ${vazute.get(l.id)} și ${l.__fisier}`); else vazute.set(l.id, l.__fisier);
    for (const d of l.depinde_de ?? []) if (!/^D-\d+$/.test(d) && !lucruri.some((x) => x.id === d)) avert.push(`${l.__fisier}: depinde de ${d}, care nu există`);
  }
  for (const [luna, l] of Object.entries(luni)) {
    if (Array.isArray(l.pasi) && l.pasi.length) erori.push(`luni/${luna}.json: mai are pasi[] (nemigrat)`);
    if (l.echipe) avert.push(`luni/${luna}.json: „echipe” nu se mai citește; planurile stau în departamente.json`);
  }
  if (dep) {
    const iduriPasi = new Set([...vazute.keys(), ...Object.values(luni).flatMap((l) => (l.pasi ?? []).map((p) => p.id))]);
    const v = R.valideazaDepartamente(dep, { echipa, iduriPasi });
    erori.push(...v.erori.map((x) => `departamente.json: ${x}`));
    avert.push(...v.avertismente.map((x) => `departamente.json: ${x}`));
  }
  try { erori.push(...R.valideazaExterne(D.citesteExterne(f), { departamente: dep })); }
  catch (e) { erori.push(`externe/: JSON invalid (${e.message})`); }
  // pagina ⌘3 (Alex, 2026-12-19): viziunea și obiectivele noi din destinatie.json
  try {
    const v = R.valideazaObiectiveNoi(D.citesteJson(path.join(f, 'destinatie.json')).obiective_noi);
    erori.push(...v.erori.map((x) => `destinatie.json: ${x}`));
    avert.push(...v.avertismente.map((x) => `destinatie.json: ${x}`));
  } catch (e) { if (e.code !== 'ENOENT') erori.push(`destinatie.json: JSON invalid (${e.message})`); }   // fără fișier: nu e treaba verificării de aici
  const pasiV2 = new Set(Object.values(luni).flatMap((l) => (l.pasi ?? []).map((p) => p.id)));
  // „Unul câte unul” (I-041): forma câmpurilor de clasificare (ce_cere, obiective, textele scurte), pe v3 și pe pasi[]
  const prof = (x) => !/^P\d/.test(x.arie ?? '');
  // cheile se verifică față de obiectivele active: obiective_noi din destinatie.json, altfel O1–O5 (docs/obiective.md)
  let oa = R.obiectiveActive(null);
  try { oa = R.obiectiveActive(D.citesteJson(path.join(f, 'destinatie.json'))); } catch { /* fără destinatie.json: cele vechi */ }
  // un pas închis poate păstra cheile vechi O1–O5 (istoricul timpului le arată la „obiective vechi”): nu e o greșeală
  const oaInchis = { ...oa, ids: [...new Set([...oa.ids, ...R.OBIECTIVE])] };
  const inchisPas = (x) => /^(gata|renuntat|inchis)/.test(R.norm(x.stare));
  for (const l of lucruri) avert.push(...R.avertismenteUnul(l, { profesional: prof(l), obiective: R.deschis(l) ? oa : oaInchis }).map((x) => `${l.__fisier}: ${x}`));
  for (const [luna, l] of Object.entries(luni)) for (const x of l.pasi ?? []) avert.push(...R.avertismenteUnul(x, { profesional: prof(x), obiective: inchisPas(x) ? oaInchis : oa }).map((y) => `luni/${luna}.json ${x.id}: ${y}`));
  for (const p of ['azi.json']) {
    const c = path.join(f, p);
    if (!fs.existsSync(c)) continue;
    try { for (const r of D.citesteJson(c).randuri ?? []) { const id = r.task ?? r.pas; if (id && !vazute.has(id) && !pasiV2.has(id)) avert.push(`azi.json: rândul „${r.text}” trimite la ${id}, care nu există`); } }
    catch (e) { erori.push(`azi.json: ${e.message}`); }
  }
  const sumar = `${lucruri.length} lucruri, ${erori.length} erori, ${avert.length} avertismente`;
  if (opt.json) return JSON.stringify({ erori, avertismente: avert, lucruri: lucruri.length }, null, 2);
  const out = [sumar, ...erori.map((x) => `EROARE  ${x}`), ...(opt.toate || avert.length <= 30 ? avert : [...avert.slice(0, 30), `… încă ${avert.length - 30} (dest verifica --toate)`]).map((x) => `atenție ${x}`)].join('\n');
  if (erori.length) throw new D.Eroare(out);
  return out;
}

const eDirect = process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url);
if (eDirect) {
  try { process.stdout.write(ruleaza(process.argv.slice(2)) + '\n'); }
  catch (e) {
    if (e instanceof D.Eroare) { process.stderr.write(e.message + '\n'); process.exit(1); }
    throw e;
  }
}
