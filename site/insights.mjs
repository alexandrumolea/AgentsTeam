// Real Time Insights (D-123). Arhitectura: team/radu/documente/real-time-insights-v1.md; mock-up: team/ioana/documente/ce-invat/mockup-v2.html.
// O intrare = o sursă (o carte, un curs sau o conversație) = un fișier content/real-time-insights/<slug>.md, doar cu antet.
// Formatul notițelor lui Alex (2026-12-07): pentru fiecare idee, titlul, ideea și „cum o aplic”. Toate ideile apar în fișă.
// Coperta (doar la cărți): content/real-time-insights/<slug>.jpg, făcută cu site/coperta.mjs. Fără ea, pagina desenează una.
import { readdirSync, readFileSync, existsSync } from 'node:fs';
import { join } from 'node:path';

const TIPURI = ['carte', 'curs', 'conversatie'];
// conversație (Alex, 2026-12-18): o întâlnire (ex.: comunitatea lunară), pe fișa unui curs fără module (reflecție, despre, insights)
// id-ul filtrului de tip, pe pagina Real Time Insights (#t-carti, #t-cursuri, #t-conversatii)
const TIP_ID = { carte: 'carti', curs: 'cursuri', conversatie: 'conversatii' };
const ZI = /^\d{4}-\d{2}-\d{2}$/;
const LUNI = ['ian', 'feb', 'mar', 'apr', 'mai', 'iun', 'iul', 'aug', 'sep', 'oct', 'nov', 'dec'];
const LUNI_LUNG = ['ianuarie', 'februarie', 'martie', 'aprilie', 'mai', 'iunie', 'iulie', 'august', 'septembrie', 'octombrie', 'noiembrie', 'decembrie'];
const zi = d => { const [y, m, z] = d.split('-').map(Number); return { y, m, z }; };
const ziLunga = d => { const { y, m, z } = zi(d); return `${z} ${LUNI_LUNG[m - 1]} ${y}`; };
// „1 curs”, „2 cursuri”, „20 de cursuri” (româna cere „de” de la 20 în sus, cu excepția lui 1–19 din fiecare sută)
const cate = (n, unu, multe) => n === 1 ? `1 ${unu}` : `${n} ${n % 100 >= 20 || (n >= 100 && n % 100 === 0) ? 'de ' : ''}${multe}`;

// ---------- cursurile pe module (D-130; mock-up-ul v4 al Ioanei, aprobat de Alex pe 2026-12-11) ----------
// Fișa de curs (D-130) poate fi și a unui curs fără module (Perform Under Pressure): fără `serie`/`modul`, cu `reflectie` și
// `despre` sau `capitole`; Key Insights vin din `idei` (titlu, ideea, cum_aplic) și/sau din `insights`.
// `capitole` (v2 a Ioanei, aprobată de Alex pe 2026-12-11): „Despre ce a fost cursul?” devine navigarea pe capitole (radio + :has,
// fără script), iar insight-urile stau în capitolele lor. Câmpurile unui capitol apar pe pagină în ordinea în care sunt scrise.
const CAMPURI_MODUL = ['serie', 'modul', 'perioada', 'urmeaza', 'ciot', 'reflectie', 'despre', 'insights', 'intrebari_plec', 'intrebari_intro', 'capitole', 'intrebari_grupuri'];
const BLOCURI_CAPITOL = ['reflectie', 'text', 'pas', 'pas_mare', 'pas_mic', 'instrumente', 'idei'];
const SLUG = /^[a-z0-9]+(-[a-z0-9]+)*$/;
// tetralema, conflict: desen lângă text; model: pașii unui model, cu exemple pe pași; zi: ritualurile pe momentele zilei; chenar: un text pus deoparte
export const SCHEME = ['tetralema', 'conflict', 'model', 'zi', 'chenar'];
const MARCAJ = /\*\*|==|~~|\+\+|\(\(|\)\)|\{\{|\}\}|\[\[|\]\]/;
// textul fără marcaje (pentru descrieri, căutări și API)
export const curat = s => String(s).replace(/\*\*|==|~~|\+\+|\(\(|\)\)|\{\{|\}\}|\[\[|\]\]/g, '');
// un marcaj neînchis ar ieși pe pagină ca text: oprim build-ul
const PERECHI = /\*\*(.+?)\*\*|==(.+?)==|~~(.+?)~~|\+\+(.+?)\+\+|\(\((.+?)\)\)|\{\{(.+?)\}\}|\[\[(.+?)\]\]/g;
const neinchis = t => { let r = String(t), p; do { p = r; r = r.replace(PERECHI, (a, ...g) => g.slice(0, 7).find(x => x !== undefined)); } while (r !== p); return MARCAJ.test(r); };
// un insight: paragrafe despărțite de un rând gol; rândurile „- …” sunt o listă (rândurile de deasupra lor, eticheta ei).
// Miezul (**…**) e titlul insight-ului pliat; restul, fără miez, e corpul care se deschide.
function citesteInsight(s, w, fail){
  const blocuri = String(s).trim().split(/\n\s*\n/).map(b => {
    const L = b.split('\n').map(x => x.trim()).filter(Boolean), li = L.filter(x => x.startsWith('- '));
    if (li.length){
      if (L.findIndex(x => x.startsWith('- ')) < L.length - li.length) fail(`${w}: într-o listă, eticheta stă deasupra, iar punctele („- …”) unul sub altul, la final.`);
      return { et: L.filter(x => !x.startsWith('- ')).join(' '), li: li.map(x => x.slice(2).trim()) };
    }
    return { p: L.join(' ') };
  });
  const k = blocuri.findIndex(b => b.p && /\*\*(.+?)\*\*/.test(b.p));
  if (k < 0) fail(`${w}: lipsește miezul, scris între ** și ** (devine titlul insight-ului).`);
  const miez = blocuri[k].p.match(/\*\*(.+?)\*\*/)[1];
  const rest = blocuri.map((b, i) => i === k ? { p: b.p.replace(/\*\*(.+?)\*\*/, '').replace(/\s+/g, ' ').trim() } : b).filter(b => b.li || b.p);
  return { miez, rest };
}
function citesteModul(d, F, fail){
  const str = (v, w) => { if (v === undefined || v === null || v === '') fail(`${F}: lipsește ${w}.`); if (typeof v !== 'string' && typeof v !== 'number') fail(`${F}: ${w} e un text.`); return String(v).trim(); };
  const lista = (v, w) => { if (!Array.isArray(v) || !v.length) fail(`${F}: ${w} e o listă.`); return v.map((x, i) => str(x, `${w}, rândul ${i + 1}`)); };
  if (d.tip !== 'curs' && d.tip !== 'conversatie') fail(`${F}: doar un curs sau o conversație are fișa de curs (reflecție, „despre”, module): „tip: curs” sau „tip: conversatie”.`);
  const peModule = d.serie !== undefined || d.modul !== undefined;
  if (peModule && d.tip !== 'curs') fail(`${F}: doar un curs are module („serie”, „modul”); o conversație e o singură fișă.`);
  if (!peModule){
    const doarModule = ['perioada', 'urmeaza', 'ciot'].filter(k => d[k] !== undefined);
    if (doarModule.length) fail(`${F}: ${doarModule.join(', ')} stau doar pe un curs pe module (cu „serie” și „modul”).`);
  }
  if (peModule && typeof d.serie !== 'string' || !/^[a-z0-9]+(-[a-z0-9]+)*$/.test(d.serie)) fail(`${F}: „serie” e numele scurt al cursului, același în toate modulele lui (litere mici, cifre, cratimă; ex.: solution-surfers).`);
  if (peModule && (!Number.isInteger(d.modul) || d.modul < 1)) fail(`${F}: „modul” e numărul modulului (1, 2, 3…).`);
  const m = peModule ? { serie: d.serie, n: d.modul, perioada: d.perioada === undefined ? '' : str(d.perioada, '„perioada”') } : { perioada: '' };
  if (d.urmeaza !== undefined){
    m.urmeaza = String(d.urmeaza);
    if (!/^\d{4}-(0[1-9]|1[0-2])$/.test(m.urmeaza)) fail(`${F}: „urmeaza” e luna modulului următor, AAAA-LL (ex.: "2027-02").`);
  }
  if (d.ciot !== undefined){
    if (CAMPURI_MODUL.slice(5).some(k => d[k] !== undefined)) fail(`${F}: un modul fără insight-uri („ciot”) nu are reflecție, insight-uri sau întrebări. Când scrii modulul, scoate „ciot”.`);
    if (!d.ciot || typeof d.ciot !== 'object') fail(`${F}: „ciot” are „titlu” și, opțional, „text”.`);
    m.ciot = { titlu: str(d.ciot.titlu, '„ciot.titlu”'), text: d.ciot.text ? str(d.ciot.text, '„ciot.text”') : '' };
    return m;
  }
  // Esența (pași numerotați) apare doar pe fișa simplă a unei cărți sau a unui curs; pe fișa de curs pașii stau în capitole
  if (d.esenta !== undefined) fail(`${F}: „esenta” nu apare pe fișa de curs (cu „reflectie”, „despre”, „capitole” sau module). Pune pașii în capitolele lor (\`pas\`).`);
  if (d.reflectie !== undefined){
    const r = d.reflectie || {};
    const q = Array.isArray(r.intrebare) ? lista(r.intrebare, '„reflectie.intrebare”') : r.intrebare ? [str(r.intrebare, '„reflectie.intrebare”')] : [];
    // text: un paragraf sau o listă de paragrafe; final: paragraful de după linie (opțional)
    const tx = Array.isArray(r.text) ? lista(r.text, '„reflectie.text”') : r.text ? [str(r.text, '„reflectie.text”')] : [];
    m.reflectie = { titlu: str(r.titlu, '„reflectie.titlu”'), intrebare: q, text: tx, final: r.final ? str(r.final, '„reflectie.final”') : '' };
  }
  // un instrument (desen + text), în „despre” sau într-un capitol
  const instrument = (t, w) => {
    if (!t || typeof t !== 'object') fail(`${F}: ${w}: un instrument are câmpuri (\`nume\`, \`text\`, \`schema\`…).`);
    if (t.schema !== undefined && !SCHEME.includes(t.schema)) fail(`${F}: ${w}: „schema” e una dintre: ${SCHEME.join(', ')}. Un desen nou se adaugă în site/insights.mjs (SCHEMA).`);
    if (t.schema === 'model'){
      if (!Array.isArray(t.pasi) || t.pasi.length < 2) fail(`${F}: ${w}: „pasi” e o listă de cel puțin doi pași, fiecare cu „nume” și „text”.`);
      const pasi = t.pasi.map((p, k) => ({ nume: str(p?.nume, `${w}: pasul ${k + 1}, „nume”`), text: str(p?.text, `${w}: pasul ${k + 1}, „text”`) }));
      const exemple = (t.exemple || []).map((x, k) => { const l = lista(x?.pasi, `${w}: exemplul ${k + 1}, „pasi”`);
        if (l.length !== pasi.length) fail(`${F}: ${w}: exemplul ${k + 1} are ${l.length} pași; modelul are ${pasi.length}.`);
        return { intro: x.intro ? str(x.intro, `${w}: exemplul ${k + 1}, „intro”`) : '', pasi: l }; });
      return { schema: 'model', nume: str(t.nume, `${w}: „nume”`), pasi, exemple, concluzie: t.concluzie ? str(t.concluzie, `${w}: „concluzie”`) : '' };
    }
    // zi: fraza de sus, eticheta, momentele zilei (`spre: ritual` pune linkul spre întrebările din ritualul de seară), nota de jos
    if (t.schema === 'zi'){
      if (!Array.isArray(t.momente) || !t.momente.length) fail(`${F}: ${w}: „momente” e o listă, fiecare cu „cand” și „ce”.`);
      const momente = t.momente.map((x, k) => { if (x?.spre !== undefined && x.spre !== 'ritual') fail(`${F}: ${w}: momentul ${k + 1}: „spre” poate fi doar „ritual” (linkul spre întrebările din ritualul de seară).`);
        return { cand: str(x?.cand, `${w}: momentul ${k + 1}, „cand”`), ce: str(x?.ce, `${w}: momentul ${k + 1}, „ce”`), spre: x.spre || '' }; });
      return { schema: 'zi', miez: t.miez ? str(t.miez, `${w}: „miez”`) : '', eticheta: t.eticheta ? str(t.eticheta, `${w}: „eticheta”`) : '', momente, nota: t.nota ? str(t.nota, `${w}: „nota”`) : '' };
    }
    // chenar: eticheta (opțional), textul, nota de jos (opțional)
    if (t.schema === 'chenar') return { schema: 'chenar', eticheta: t.eticheta ? str(t.eticheta, `${w}: „eticheta”`) : '', text: str(t.text, `${w}: „text”`), nota: t.nota ? str(t.nota, `${w}: „nota”`) : '' };
    return { nume: str(t.nume, `${w}: „nume”`), text: str(t.text, `${w}: „text”`), schema: t.schema || '', lista: t.lista ? lista(t.lista, `${w}: „lista”`) : [] };
  };
  // o idee în formatul lui Alex: titlu, ideea, cum_aplic (într-un capitol, ideea și cum_aplic sunt opționale)
  const idee = (x, w, cuIdeea) => {
    if (!x || typeof x !== 'object') fail(`${F}: ${w} are „titlu”, „ideea” și, opțional, „cum_aplic”.`);
    return { titlu: str(x.titlu, `${w}: „titlu”`), ideea: x.ideea || cuIdeea ? str(x.ideea, `${w}: „ideea”`) : '', cum_aplic: x.cum_aplic ? str(x.cum_aplic, `${w}: „cum_aplic”`) : '' };
  };
  if (d.despre !== undefined){
    const x = d.despre || {};
    m.despre = {
      intro: x.intro ? str(x.intro, '„despre.intro”') : '',
      instrumente: (x.instrumente || []).map((t, i) => instrument(t, `„despre.instrumente”, ${i + 1}`)),
      altele: x.altele ? lista(x.altele, '„despre.altele”') : [],
    };
  }
  if (d.capitole !== undefined){
    if (!Array.isArray(d.capitole) || d.capitole.length < 2) fail(`${F}: „capitole” e o listă de cel puțin două capitole, fiecare cu „nume”.`);
    const pe = ['despre', 'idei', 'insights'].filter(k => d[k] !== undefined);
    if (pe.length) fail(`${F}: cu „capitole”, ${pe.join(', ')} nu mai stau separat: „instrumente” și „idei” intră în capitolele lor.`);
    m.capitole = d.capitole.map((c, i) => {
      const w = `„capitole”, capitolul ${i + 1}`;
      if (!c || typeof c !== 'object' || Array.isArray(c)) fail(`${F}: ${w} are „nume” și conținutul lui (${BLOCURI_CAPITOL.join(', ')}).`);
      const nume = str(c.nume, `${w}: „nume”`);
      const id = c.id === undefined ? curat(nume).toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '') : String(c.id);
      if (!SLUG.test(id)) fail(`${F}: ${w}: „id” are doar litere mici, cifre și cratimă (ex.: attention-control).`);
      const alte = Object.keys(c).filter(k => k !== 'nume' && k !== 'id' && !BLOCURI_CAPITOL.includes(k));
      if (alte.length) fail(`${F}: ${w}: câmpuri necunoscute: ${alte.join(', ')} (un capitol are ${BLOCURI_CAPITOL.join(', ')}).`);
      // blocurile, în ordinea din fișier
      const blocuri = Object.keys(c).filter(k => BLOCURI_CAPITOL.includes(k)).map(k => {
        const wk = `${w}: „${k}”`;
        if (k === 'reflectie') return { k, l: Array.isArray(c[k]) ? lista(c[k], wk) : [str(c[k], wk)] };
        if (k === 'instrumente'){ if (!Array.isArray(c[k]) || !c[k].length) fail(`${F}: ${wk} e o listă.`); return { k, l: c[k].map((t, j) => instrument(t, `${wk}, ${j + 1}`)) }; }
        if (k === 'idei'){ if (!Array.isArray(c[k]) || !c[k].length) fail(`${F}: ${wk} e o listă.`); return { k, l: c[k].map((x, j) => idee(x, `${wk}, ideea ${j + 1}`, false)) }; }
        return { k, t: str(c[k], wk) };
      });
      if (!blocuri.length) fail(`${F}: ${w} e gol: are cel puțin unul dintre ${BLOCURI_CAPITOL.join(', ')}.`);
      return { nume, id, blocuri };
    });
    const ids = m.capitole.map(c => c.id);
    if (new Set(ids).size !== ids.length) fail(`${F}: două capitole au același „id” (${ids.join(', ')}).`);
  }
  // ideile în formatul lui Alex (titlu, ideea, cum_aplic) devin insight-uri pliate, înaintea celor din „insights”;
  // cu capitole, insight-urile sunt ideile din capitole, în ordine (numerele lor contează pentru „din:” la întrebări)
  const dinIdei = m.capitole ? m.capitole.flatMap(c => c.blocuri.filter(b => b.k === 'idei').flatMap(b => b.l))
    : Array.isArray(d.idei) ? d.idei.map((x, i) => idee(x, `„idei”, ideea ${i + 1}`, true)) : [];
  m.idei = dinIdei;
  if (d.insights !== undefined && !Array.isArray(d.insights)) fail(`${F}: „insights” e o listă.`);
  m.insights = [...dinIdei.map(x => ({ miez: x.titlu, rest: [...(x.ideea ? [{ p: x.ideea }] : []), ...(x.cum_aplic ? [{ aplic: x.cum_aplic }] : [])] })),
    ...(d.insights || []).map((s, i) => citesteInsight(s, `${F}: insight-ul ${dinIdei.length + i + 1}`, fail))];
  if (!m.insights.length && !m.capitole) fail(`${F}: fișa de curs are „insights” sau „idei” (o listă); un modul fără ele e un „ciot”.`);
  m.plecIntro = d.intrebari_intro === undefined ? '' : str(d.intrebari_intro, '„intrebari_intro”');
  m.plec = (d.intrebari_plec || []).map((c, i) => {
    const w = `${F}: „intrebari_plec”, cardul ${i + 1}`;
    if (!(c.din === 'reflectie' && m.reflectie) && c.din !== 'ritual' && !(Number.isInteger(c.din) && c.din >= 1 && c.din <= m.insights.length)) fail(`${w}: „din” e „reflectie”, „ritual” sau numărul unui insight (1–${m.insights.length}).`);
    if (c.accent !== undefined && c.accent !== true) fail(`${w}: „accent” e true (cardul cu contur portocaliu) sau lipsește.`);
    return { q: str(c.intrebare, `${w}: „intrebare”`), en: c.engleza ? str(c.engleza, `${w}: „engleza”`) : '', din: c.din, eu: c.pentru_mine === true, accent: c.accent === true };
  });
  // al doilea grup de cărți (și următoarele), sub cele din „intrebari_plec”: eticheta, opțional capitolul spre care duc, cărțile.
  // Cu `spre`, `pas` e unul dintre pașii modelului din acel capitol și ia culoarea lui.
  if (d.intrebari_grupuri !== undefined && (!Array.isArray(d.intrebari_grupuri) || !d.intrebari_grupuri.length)) fail(`${F}: „intrebari_grupuri” e o listă de grupuri (eticheta, carti).`);
  m.grupuri = (d.intrebari_grupuri || []).map((g, i) => {
    const w = `„intrebari_grupuri”, grupul ${i + 1}`;
    if (!m.plec.length) fail(`${F}: ${w}: grupurile stau sub „intrebari_plec”; fișa nu are cărți acolo.`);
    const cap = g?.spre === undefined ? null : (m.capitole || []).find(c => c.id === g.spre);
    if (g?.spre !== undefined && !cap) fail(`${F}: ${w}: „spre” e id-ul unui capitol (${(m.capitole || []).map(c => c.id).join(', ') || 'fișa nu are capitole'}).`);
    const model = cap && cap.blocuri.filter(b => b.k === 'instrumente').flatMap(b => b.l).find(x => x.schema === 'model');
    if (cap && !model) fail(`${F}: ${w}: capitolul „${cap.id}” nu are un model („schema: model”), deci butonul nu are spre ce duce.`);
    if (!Array.isArray(g.carti) || !g.carti.length) fail(`${F}: ${w}: „carti” e o listă, fiecare cu „intrebare” și, opțional, „pas”.`);
    const carti = g.carti.map((c, k) => {
      const pas = c?.pas === undefined ? '' : str(c.pas, `${w}, cartea ${k + 1}: „pas”`);
      const ip = model && pas ? model.pasi.findIndex(p => curat(p.nume) === curat(pas)) : -1;
      if (model && pas && ip < 0) fail(`${F}: ${w}, cartea ${k + 1}: „pas” e unul dintre pașii modelului (${model.pasi.map(p => curat(p.nume)).join(', ')}).`);
      return { q: str(c?.intrebare, `${w}, cartea ${k + 1}: „intrebare”`), pas, ip, n: model ? model.pasi.length : 0 };
    });
    return { eticheta: str(g.eticheta, `${w}: „eticheta”`), spre: cap ? cap.id : '', capitol: cap ? cap.nume : '', model: model ? model.nume : '', carti };
  });
  // un marcaj neînchis (** == ~~ ++ (( {{ [[) ar ieși pe pagină ca text: oprim build-ul
  const verif = t => { if (t && neinchis(t)) fail(`${F}: un marcaj (**, ==, ~~, ++, ((…)), {{…}} sau [[…]]) nu e închis: „${String(t).slice(0, 60)}…”.`); };
  const frunze = o => typeof o === 'string' ? [o] : o && typeof o === 'object' ? Object.values(o).flatMap(frunze) : [];
  m.insights.forEach(x => { verif(x.miez); x.rest.forEach(b => b.li ? [b.et, ...b.li].forEach(verif) : verif(b.p ?? b.aplic)); });
  if (m.reflectie) [m.reflectie.titlu, ...m.reflectie.text, m.reflectie.final].forEach(verif);
  [m.despre, m.capitole, m.grupuri].forEach(o => frunze(o).forEach(verif));
  m.plec.forEach(c => verif(c.q)); verif(m.plecIntro);
  // [[…]] e un link spre primul model al fișei (din „despre” sau din capitole)
  m.modele = [...(m.despre?.instrumente || []), ...(m.capitole || []).flatMap(c => c.blocuri.filter(b => b.k === 'instrumente').flatMap(b => b.l))].filter(x => x.schema === 'model');
  if (/\[\[/.test(JSON.stringify(d)) && !m.modele.length) fail(`${F}: [[…]] duce la modelul fișei (un instrument cu „schema: model”), dar fișa nu are unul.`);
  return m;
}

// Citește temele și intrările. Întoarce doar ce se publică (sau, în previzualizare, și ciornele, marcate).
export function citesteInsights({ ROOT, PREVIZ, culori, fail, warn, parseYaml, marimeImagine }){
  const DIR = 'content/real-time-insights', TF = 'content/teme.yml';
  let teme = [];
  if (existsSync(join(ROOT, TF))){
    let y; try { y = parseYaml(readFileSync(join(ROOT, TF), 'utf8')) || {}; } catch (e) { fail(`${TF}: YAML invalid (${e.message})`); }
    teme = (y.teme || []).map((t, i) => {
      const w = `${TF}: tema ${i + 1}`;
      if (!t || !/^[a-z0-9]+(-[a-z0-9]+)*$/.test(t.slug || '')) fail(`${w}: „slug” lipsește sau are alte caractere decât litere mici, cifre și cratimă.`);
      if (!t.nume) fail(`${w} („${t.slug}”): lipsește „nume”.`);
      if (!Array.isArray(t.culori) || t.culori.length !== 2 || t.culori.some(c => !Object.hasOwn(culori, c))) fail(`${w} („${t.slug}”): „culori” sunt două roluri din content/tema.yml → culori (ex.: [cer, lavanda]).`);
      return { slug: t.slug, nume: String(t.nume), culori: t.culori };
    });
    if (new Set(teme.map(t => t.slug)).size !== teme.length) fail(`${TF}: o temă apare de două ori.`);
  }
  const T = Object.fromEntries(teme.map(t => [t.slug, t]));
  const files = existsSync(join(ROOT, DIR)) ? readdirSync(join(ROOT, DIR)).filter(f => f.endsWith('.md')).sort() : [];
  const toate = files.map(f => {
    const F = `${DIR}/${f}`, slug = f.replace(/\.md$/, '');
    if (!/^[a-z0-9]+(-[a-z0-9]+)*$/.test(slug)) fail(`${F}: numele fișierului devine adresa fișei: doar litere mici, cifre și cratimă.`);
    const raw = readFileSync(join(ROOT, F), 'utf8');
    const m = raw.match(/^---\r?\n([\s\S]*?)\r?\n---\r?\n?([\s\S]*)$/);
    if (!m) fail(`${F}: intrarea e doar un antet între două linii „---”.`);
    let d; try { d = parseYaml(m[1]) || {}; } catch (e) { fail(`${F}: antet YAML invalid (${e.message})`); }
    const txt = (k, req) => { const v = d[k]; if (v === undefined || v === null || v === '') { if (req) fail(`${F}: lipsește „${k}”.`); return ''; } if (typeof v !== 'string' && typeof v !== 'number') fail(`${F}: „${k}” e un text.`); return String(v).trim(); };
    const e = { slug, fisier: F, titlu: txt('titlu', true), tip: txt('tip', true), autor: txt('autor', true), tema: txt('tema', true), data: String(d.data ?? '') };
    if (!TIPURI.includes(e.tip)) fail(`${F}: „tip” e ${TIPURI.slice(0, -1).join(', ')} sau ${TIPURI.at(-1)}.`);
    if (!T[e.tema]) fail(`${F}: tema „${e.tema}” nu e în ${TF}. Temele: ${teme.map(t => t.slug).join(', ') || '(niciuna)'}.`);
    if (!ZI.test(e.data) || isNaN(Date.parse(e.data))) fail(`${F}: „data” se scrie AAAA-LL-ZZ (ex.: 2026-12-07).`);
    if (d.acum !== undefined){
      if (!Number.isInteger(d.acum) || d.acum < 1 || d.acum > 99) fail(`${F}: „acum” e cât ai parcurs, în procente, între 1 și 99. Când termini, scoate câmpul.`);
      e.acum = d.acum;
    }
    if (d.serie !== undefined || d.modul !== undefined || d.reflectie !== undefined || d.despre !== undefined || d.capitole !== undefined) e.modul = citesteModul(d, F, fail);
    e.ideea = txt('ideea', e.acum === undefined && !e.modul);
    // la un modul, ideea de pe fir (și descrierea paginii) e titlul reflecției, dacă nu scrii alta
    if (e.modul && !e.ideea && e.modul.reflectie) e.ideea = curat(e.modul.reflectie.titlu);
    if (e.modul && !e.ideea && !e.modul.ciot) fail(`${F}: un modul are nevoie de „reflectie” sau de „ideea” (fraza de pe fir).`);
    // o scurtă descriere sub fraza de pe fir (text mic, gri); dacă există, e și descrierea paginii fișei (meta description)
    e.descriere = txt('descriere', false);
    // opțional: textul scurt al linkului de pe fir (altfel titlul); util când `ideea` repetă titlul
    e.link_fir = txt('link_fir', false);
    if (e.descriere.length > 200) warn(`${F}: „descriere” are ${e.descriere.length} caractere; e gândită ca o propoziție scurtă.`);
    if (e.ideea.length > 160) warn(`${F}: „ideea” are ${e.ideea.length} caractere; pe fir arată bine până la ~120.`);
    // platforma: unde e cursul (ex.: MasterClass); apare sub titlu, după autor
    for (const k of ['merita', 'poti_sari', 'durata', 'platforma']) e[k] = txt(k, false);
    e.link = txt('link', false);
    if (e.link && !/^https:\/\//.test(e.link)) fail(`${F}: „link” trebuie să înceapă cu https://.`);
    // recomandarea (D-130, v7 A a Ioanei, aleasă de Alex pe 2026-12-11): cardul cu portretul lui Alex și butonul spre școală/curs.
    // Textele de aici sunt conținut; eticheta („Recomandarea mea”) e text de interfață, în categorii.yml › insights › texte.
    if (d.recomandare !== undefined){
      const r = d.recomandare, w = `${F}: „recomandare”`;
      if (!r || typeof r !== 'object' || Array.isArray(r)) fail(`${w} are \`titlu\`, \`text\`, \`buton\` și, opțional, \`link\` (altfel, linkul de sus).`);
      const rt = k => typeof r[k] === 'string' || typeof r[k] === 'number' ? String(r[k]).trim() : '';
      e.recomandare = { titlu: rt('titlu'), text: rt('text'), buton: rt('buton'), link: rt('link') || e.link };
      if (!e.recomandare.buton) fail(`${w}: lipsește „buton” (textul butonului).`);
      if (!e.recomandare.link) fail(`${w}: lipsește linkul (\`link\` în recomandare sau \`link\` sus, în fișier).`);
      if (!/^https:\/\//.test(e.recomandare.link)) fail(`${w}: „link” trebuie să înceapă cu https://.`);
      const alte = Object.keys(r).filter(k => !['titlu', 'text', 'buton', 'link'].includes(k));
      if (alte.length) fail(`${w}: câmpuri necunoscute: ${alte.join(', ')} (are titlu, text, buton, link).`);
      if (!e.modul) fail(`${w} apare doar pe fișa de curs (cu „reflectie”, „despre” sau module).`);
    }
    // ideile, în formatul lui Alex: titlu, ideea, cum o aplic (fără limită de număr)
    if (d.idei !== undefined && !Array.isArray(d.idei)) fail(`${F}: „idei” e o listă (titlu, ideea, cum_aplic).`);
    e.idei = (d.idei || []).map((x, i) => {
      if (!x || !x.titlu || !x.ideea) fail(`${F}: ideea ${i + 1} are nevoie de „titlu” și „ideea” („cum_aplic” e opțional).`);
      return { titlu: curat(String(x.titlu).trim()), ideea: curat(String(x.ideea).trim()), cum_aplic: curat(String(x.cum_aplic || '').trim()) };
    });
    // cu capitole, ideile stau în capitole; în API ajung tot aici, fără marcaje
    if (e.modul?.capitole) e.idei = e.modul.idei.map(x => ({ titlu: curat(x.titlu), ideea: curat(x.ideea), cum_aplic: curat(x.cum_aplic) }));
    // opționale: esența (pași numerotați, plus „pe scurt”) și întrebările (de ex. un ritual)
    if (d.esenta !== undefined){
      if (!d.esenta || !Array.isArray(d.esenta.pasi) || !d.esenta.pasi.length) fail(`${F}: „esenta” are nevoie de „pasi” (o listă); „titlu” și „pe_scurt” sunt opționale.`);
      // în fișa de curs, pașii păstrează marcajele ({{engleză}}, [[link spre model]]); în API ajung curați (build.mjs)
      e.esenta = { titlu: String(d.esenta.titlu || '').trim(), pasi: d.esenta.pasi.map(p => String(p).trim()), pe_scurt: String(d.esenta.pe_scurt || '').trim() };
    }
    if (d.intrebari !== undefined){
      if (!d.intrebari || !Array.isArray(d.intrebari.lista) || !d.intrebari.lista.length) fail(`${F}: „intrebari” are nevoie de „lista”; „titlu” e opțional.`);
      e.intrebari = { titlu: String(d.intrebari.titlu || '').trim(), lista: d.intrebari.lista.map(p => String(p).trim()) };
    }
    if (d.aprobat !== undefined){
      if (!ZI.test(String(d.aprobat)) || isNaN(Date.parse(String(d.aprobat)))) fail(`${F}: „aprobat” e ziua în care a spus Alex „da”, AAAA-LL-ZZ.`);
      e.aprobat = String(d.aprobat);
    }
    const necunoscute = Object.keys(d).filter(k => !['titlu', 'tip', 'autor', 'tema', 'data', 'acum', 'ideea', 'idei', 'esenta', 'intrebari', 'merita', 'poti_sari', 'durata', 'link', 'aprobat', 'descriere', 'link_fir', 'recomandare', 'platforma', ...CAMPURI_MODUL].includes(k));
    if (necunoscute.length) fail(`${F}: câmpuri necunoscute: ${necunoscute.join(', ')} (o greșeală de scriere?).`);
    // coperta: doar la cărți, lângă intrare, cu același nume
    const cop = join(ROOT, DIR, `${slug}.jpg`);
    if (existsSync(cop)){
      if (e.tip !== 'carte') fail(`${DIR}/${slug}.jpg: doar cărțile au copertă; la un curs pagina desenează semnul cursului.`);
      const buf = readFileSync(cop), mi = marimeImagine(buf);
      if (!mi || buf[0] !== 0xff) fail(`${DIR}/${slug}.jpg: nu e un JPEG valid. Fă coperta cu: cd site && node coperta.mjs <poza> ${slug}`);
      if (Math.abs(mi.w / mi.h - 2 / 3) > 0.02 * 2 / 3 || mi.w < 400 || buf.length > 100 * 1024) fail(`${DIR}/${slug}.jpg: coperta are ${mi.w}×${mi.h}, ${Math.round(buf.length / 1024)} KB; trebuie 2:3, cel puțin 400×600, sub 100 KB. Refă-o cu: cd site && node coperta.mjs <poza> ${slug}`);
      e.coperta = cop;
    }
    if (!e.aprobat){
      if (!PREVIZ){ warn(`${F}: nu are „aprobat”, deci nu se publică (ciornă). Previzualizare: PREVIZUALIZARE=1.`); return null; }
      e.ciorna = true;
    }
    return e;
  }).filter(Boolean);
  // seriile (cursurile pe module): fiecare modul își vede frații publicați; un ciot are doar pagina lui (nu stă pe fir)
  const serii = {};
  for (const e of toate) if (e.modul?.serie) (serii[e.modul.serie] ||= []).push(e);
  for (const [k, l] of Object.entries(serii)){
    l.sort((a, b) => a.modul.n - b.modul.n);
    const dubluri = l.filter((e, i) => i && e.modul.n === l[i - 1].modul.n);
    if (dubluri.length) fail(`${DIR}: în seria „${k}”, modulul ${dubluri[0].modul.n} apare de două ori.`);
    const urm = l.map(e => e.modul.urmeaza).filter(Boolean).sort().at(-1);
    const ultim = l.at(-1);
    for (const e of l){
      e.modul.frati = l;
      e.modul.viitor = urm ? { n: ultim.modul.n + 1, luna: urm } : null;
      // „Merită dacă…” apare doar pe fișa ultimului modul, după ce s-a terminat cursul (Maria, 2026-12-11)
      if (e.merita && (urm || e !== ultim)) fail(`${e.fisier}: „merita” stă doar pe fișa ultimului modul, după ce cursul s-a terminat (fără „urmeaza”).`);
    }
  }
  const cioturi = toate.filter(e => e.modul?.ciot);
  for (let i = toate.length - 1; i >= 0; i--) if (toate[i].modul?.ciot) toate.splice(i, 1);
  if (toate.filter(e => e.acum !== undefined).length > 1) fail(`${DIR}: „acum” poate sta la o singură intrare (${toate.filter(e => e.acum !== undefined).map(e => e.slug).join(', ')}).`);
  // ordinea pe fir: ce citesc acum primul, apoi după dată, cea mai nouă sus
  toate.sort((a, b) => (b.acum !== undefined) - (a.acum !== undefined) || b.data.localeCompare(a.data) || a.titlu.localeCompare(b.titlu, 'ro'));
  return { teme, T, intrari: toate, cioturi, acum: toate.find(e => e.acum !== undefined) || null, ultima: toate.find(e => e.acum === undefined) || null };
}

// Desenul și textele: aceeași intrare pe fir, în fișă (popover pe pagină și pagină proprie), în panoul și capsula de pe prima pagină.
export function randareInsights({ I, c, esc, u, inel, social, portret = '' }){
  const X = { ...(c.texte || {}) };
  const t = (k, dflt) => esc(X[k] || dflt);
  const base = u(c.url + '/');
  const fisaUrl = e => u(`${c.url}/${e.slug}/`);
  const copUrl = e => u(`${c.url}/${e.slug}/coperta.jpg`);
  const temaNume = e => esc(I.T[e.tema].nume);
  const tipNume = e => e.tip === 'carte' ? 'Carte' : e.tip === 'conversatie' ? t('conversatie', 'Conversație') : 'Curs';
  const acumEt = e => e.tip === 'carte' ? t('acum_carte', 'Acum citesc') : t('acum_curs', 'Acum urmez');
  const ciorna = e => e.ciorna ? ' <span class="ciorna">Ciornă</span>' : '';
  const progres = (e, cls = '') => e.acum !== undefined ? `<span class="progres p${e.acum}${cls}"><i></i>${e.acum} % ${t('citit', 'citit')}</span>` : '';
  // coperta: imaginea reală (alt gol: titlul și autorul sunt scrise lângă) sau una desenată din titlu, autor și tonul temei
  const coperta = (e, cls = '') => e.coperta
    ? `<span class="coperta img${cls}" aria-hidden="true">${e.acum !== undefined ? '<span class="panglica"></span>' : ''}<img src="${copUrl(e)}" alt="" width="400" height="600" loading="lazy" decoding="async"></span>`
    : `<span class="coperta des t-${esc(e.tema)}${cls}" aria-hidden="true">${e.acum !== undefined ? '<span class="panglica"></span>' : ''}<span class="ct">${esc(e.titlu)}</span><span class="ca">${esc(e.autor)}</span></span>`;
  const disc = (e, cls = '') => `<span class="disc-curs t-${esc(e.tema)}${cls}" aria-hidden="true"><svg viewBox="0 0 28 28" width="30" height="30" aria-hidden="true" focusable="false">${inel}</svg></span>`;
  const semn = (e, cls = '') => e.tip === 'carte' ? coperta(e, cls) : disc(e, cls);
  const tema = e => `<span class="tema t-${esc(e.tema)}"><i aria-hidden="true"></i>${temaNume(e)}</span>`;
  // un modul dintr-un curs se numește după curs și modul: „Solution Surfers, modulul 3”
  const titluAf = e => e.modul?.n ? `${e.titlu}, ${t('modulul', 'Modulul').toLowerCase()} ${e.modul.n}` : e.titlu;

  // un rând de pe fir; tot rândul e un link spre fișă (scriptul o deschide pe loc, fără script duce la pagina ei)
  const pas = e => {
    const { z, m } = zi(e.data);
    const inCurs = e.modul?.viitor && e.acum === undefined;
    const sub = [e.acum !== undefined ? `<span class="puls" aria-hidden="true"></span>${acumEt(e)}` : '', inCurs ? t('in_curs', 'În curs') : tipNume(e), e.durata ? esc(e.durata) : ''].filter(Boolean).join(' · ');
    return `<li class="pas ${e.tip} t-${esc(e.tema)}${e.acum !== undefined ? ' acum' : ''}" id="${esc(e.slug)}">
  <span class="zi"><b>${z}</b><span>${LUNI[m - 1]}</span></span>
  <span class="corp">
    <span class="tip">${sub} ${tema(e)}${ciorna(e)}</span>
    ${e.ideea ? `<span class="idee">${esc(e.ideea)}</span>` : ''}
    ${e.descriere ? `<span class="idee-d">${esc(e.descriere)}</span>` : ''}
    <span class="sursa"><a class="deschide" href="${fisaUrl(e)}"${e.modul ? '' : ` data-f="${esc(e.slug)}"`}>${esc(e.link_fir || titluAf(e))}</a><span class="autor-m"> · ${esc(e.autor)}</span></span>
    ${e.merita ? `<span class="merita"><span><b>${t('merita', 'Merită dacă')}</b> ${esc(e.merita)}</span></span>` : ''}
    ${progres(e)}
  </span>
  <span class="dr"><span class="obiect">${semn(e)}<span class="go" aria-hidden="true"></span></span><span class="cine">${esc(e.autor)}</span></span>
</li>`;
  };

  // conținutul fișei: același în popover (pe pagină) și pe pagina proprie a intrării
  const candE = e => e.acum !== undefined ? `am început pe ${ziLunga(e.data)}` : `${e.tip === 'conversatie' ? '' : e.tip === 'carte' ? 'terminată ' : 'terminat '}pe ${ziLunga(e.data)}`;
  // „Despre ce a fost cursul?” / „… conversația?”
  const despreEt = e => e.tip === 'conversatie' ? t('despre_conversatie', 'Despre ce a fost conversația?') : t('despre_curs', 'Despre ce a fost cursul?');
  const fisaCorp = (e, idT) => {
    const cand = candE(e);
    const idei = e.idei.length ? `<h3 class="cap">${t('idei', 'Ce am luat cu mine')}</h3>
  <ol class="ins">${e.idei.map(x => `<li><div><p class="it">${esc(x.titlu)}</p><p>${esc(x.ideea)}</p>${x.cum_aplic ? `<p class="aplic"><b>${t('cum_aplic', 'Cum o aplic')}:</b> ${esc(x.cum_aplic)}</p>` : ''}</div></li>`).join('')}</ol>` : '';
    const esenta = e.esenta ? `<div class="esenta">${e.esenta.titlu ? `<h3 class="cap">${esc(e.esenta.titlu)}</h3>` : ''}<ol>${e.esenta.pasi.map(p => `<li>${esc(p)}</li>`).join('')}</ol>${e.esenta.pe_scurt ? `<p class="pe-scurt"><b>${t('pe_scurt', 'Pe scurt')}:</b> ${esc(e.esenta.pe_scurt)}</p>` : ''}</div>` : '';
    const verdict = e.merita || e.poti_sari ? `<div class="verdict">${e.merita ? `<div class="da"><p class="cap">${t('merita', 'Merită dacă')}</p>${esc(e.merita)}</div>` : ''}${e.poti_sari ? `<div class="nu"><p class="cap">${t('poti_sari', 'Poți sări dacă')}</p>${esc(e.poti_sari)}</div>` : ''}</div>` : '';
    const intrebari = e.intrebari ? `<div class="f-intrebare">${e.intrebari.titlu ? `<p class="cap">${esc(e.intrebari.titlu)}</p>` : ''}<ul>${e.intrebari.lista.map(q => `<li>${esc(q)}</li>`).join('')}</ul></div>` : '';
    return `<div class="f-cap">
    <div>
      <p class="eyebrow">${e.acum !== undefined ? `<span class="puls" aria-hidden="true"></span>${acumEt(e)} · ` : ''}${tipNume(e)} · ${temaNume(e)} · ${cand}${ciorna(e)}</p>
      <h2 id="${idT}">${esc(e.titlu)}</h2>
      <p class="sursa">${esc(e.autor)}${e.platforma ? ` · ${esc(e.platforma)}` : ''}${e.durata ? ` · ${esc(e.durata)}` : ''}</p>
      ${progres(e, ' f-prog')}
    </div>
    ${semn(e, ' mare')}
  </div>
  ${e.ideea ? `<div class="f-idee"><p class="cap">${e.acum !== undefined ? t('ideea_acum', 'Ideea de până acum') : t('ideea', 'Ideea principală')}</p><q>${esc(e.ideea)}</q></div>` : ''}
  ${idei}${esenta}${verdict}${intrebari}
  ${e.link ? `<p class="f-link"><a href="${esc(e.link)}" rel="noopener">${e.tip === 'carte' ? 'Pagina cărții' : e.tip === 'conversatie' ? 'Pagina conversației' : 'Pagina cursului'} <span aria-hidden="true">↗</span></a></p>` : ''}`;
  };
  const vecini = e => { const i = I.intrari.indexOf(e); return [I.intrari[i - 1], I.intrari[i + 1]]; };
  // „Mai nou / Mai vechi”: linkuri spre paginile vecinilor; pe pagină, scriptul le reface pe ce se vede după filtre
  // (în popover, ambele linkuri există mereu, ca scriptul să le poată arăta după filtre; fără vecin stau ascunse)
  const nav = (e, pop) => { const [nou, vechi] = vecini(e);
    const l = (x, dir, txt) => x ? `<a class="fn" data-dir="${dir}" href="${fisaUrl(x)}" data-f="${esc(x.slug)}">${txt}</a>` : pop ? `<a class="fn" data-dir="${dir}" href="${base}" hidden>${txt}</a>` : '<span></span>';
    return `<nav class="f-nav" aria-label="Alte intrări">${l(nou, -1, `‹ ${t('mai_nou', 'Mai nou')}`)}${l(vechi, 1, `${t('mai_vechi', 'Mai vechi')} ›`)}</nav>`; };
  const fisaPopover = e => `<div popover id="f-${esc(e.slug)}" class="fisa t-${esc(e.tema)}" role="dialog" aria-labelledby="f-${esc(e.slug)}-t">
  <div class="f-sus"><button class="x" type="button" popovertarget="f-${esc(e.slug)}" popovertargetaction="hide" aria-label="Închide fișa" autofocus>✕</button></div>
  ${fisaCorp(e, `f-${esc(e.slug)}-t`)}
  ${nav(e, true)}
</div>`;

  // filtrele: apar doar când au ce alege (cel puțin două tipuri, cel puțin două teme). Merg fără script (radio + :has()).
  const tipuri = TIPURI.filter(k => I.intrari.some(e => e.tip === k));
  const temeFol = I.teme.filter(x => I.intrari.some(e => e.tema === x.slug));
  const chip = (name, id, label, checked, cls = '') => `<input type="radio" name="${name}" id="${id}"${checked ? ' checked' : ''}><label for="${id}"${cls ? ` class="${cls}"` : ''}>${cls ? '<i aria-hidden="true"></i>' : ''}${label}</label>`;
  const filtre = (tipuri.length > 1 || temeFol.length > 1) ? `<div class="filtre">
      ${tipuri.length > 1 ? `<fieldset class="chips"><legend class="cap">${t('arata', 'Arată')}</legend><div class="sir">${chip('tip', 't-toate', t('toate', 'Toate'), true)}${tipuri.map(k => chip('tip', `t-${TIP_ID[k]}`, t(TIP_ID[k], { carti: 'Cărți', cursuri: 'Cursuri', conversatii: 'Conversații' }[TIP_ID[k]]), false)).join('')}</div></fieldset>` : ''}
      ${temeFol.length > 1 ? `<fieldset class="chips"><legend class="cap">${t('ce_cresti', 'Ce vrei să crești?')}</legend><div class="sir">${chip('sub', 's-orice', t('orice', 'Orice'), true)}${temeFol.map(x => chip('sub', `s-${esc(x.slug)}`, esc(x.nume), false, `t-${esc(x.slug)}`)).join('')}</div></fieldset>` : ''}
    </div>` : '';
  // numărătoarea de sus: anii și „1 carte · 2 cursuri · 1 pe drum”
  const ani = [...new Set(I.intrari.map(e => zi(e.data).y))].sort();
  const nT = k => I.intrari.filter(e => e.tip === k && e.acum === undefined).length, nC = nT('carte'), nK = nT('curs'), nV = nT('conversatie');
  const ritm = `<p class="ritm"><b>${ani.length > 1 ? `${ani[0]}–${ani.at(-1)}` : ani[0]}</b> ${[nC ? cate(nC, 'carte', 'cărți') : '', nK ? cate(nK, 'curs', 'cursuri') : '', nV ? cate(nV, 'conversație', 'conversații') : '', I.acum ? '1 pe drum' : ''].filter(Boolean).join(' · ')}</p>`;
  // firul, cu un reper de an când se schimbă anul
  const fir = I.intrari.map((e, i) => { const y = zi(e.data).y, prev = i && zi(I.intrari[i - 1].data).y;
    return `${i && y !== prev ? `<li class="an" aria-hidden="true"><span>${y}</span></li>` : ''}${pas(e)}`; }).join('\n');
  const urmareste = X.final && social.length ? `<section class="urmareste glass-read" aria-label="Cum afli de următoarea">
  <p>${esc(X.final)}</p>
  <div class="act">${social.map((s, i) => `<a class="btn${i ? ' ghost' : ''}" href="${esc(s.link)}" rel="me noopener">${esc(s.scurt)}${i ? '' : ' <span aria-hidden="true">→</span>'}</a>`).join('')}</div>
</section>` : '';

  // ---------- fișa unui modul (mock-up-ul v4 al Ioanei): reflecția, despre modul, insight-urile pliate, întrebările, seria ----------
  // marcajele din text: **miez**, ==întrebare==, ~~ce nu ajută~~, ++ce ajută++ (după esc, deci textul rămâne text)
  // și: ((text discret, mai mic)), {{text în engleză}}, [[link spre modelul fișei]]
  const inl = s => esc(s).replace(/\*\*(.+?)\*\*/g, '<b class="miez">$1</b>').replace(/~~(.+?)~~/g, '<span class="ev nu">$1</span>')
    .replace(/\+\+(.+?)\+\+/g, '<span class="ev da">$1</span>').replace(/==(.+?)==/g, '<span class="ev">$1</span>')
    .replace(/\(\((.+?)\)\)/g, '<span class="cs-par">$1</span>').replace(/\{\{(.+?)\}\}/g, '<span lang="en">$1</span>')
    .replace(/\[\[(.+?)\]\]/g, '<a href="#modelH">$1</a>');
  const inlBr = s => inl(s).replace(/\n/g, '<br>');
  const lunaScurt = l => { const [y, m] = l.split('-').map(Number); return `${LUNI[m - 1]} ${y}`; };
  const lunaLunga = l => { const [y, m] = l.split('-').map(Number); return `${LUNI_LUNG[m - 1]} ${y}`; };
  const MOD = t('modulul', 'Modulul');
  const nrQ = n => n === 1 ? t('o_intrebare', 'o întrebare') : `${n}${n % 100 >= 20 || (n >= 100 && n % 100 === 0) ? ' de' : ''} ${t('intrebari', 'întrebări')}`;
  // desenele de lângă instrumente; etichetele fac parte din desen (Ioana, v4)
  const SCHEMA = {
    tetralema: `<div class="romb" aria-hidden="true"><svg viewBox="0 0 200 170"><path d="M24 85 L100 15 L176 85 L100 155 Z"/><circle cx="100" cy="85" r="5"/></svg><span class="a">A</span><span class="b">B</span><span class="amb">amândouă</span><span class="nic">niciuna</span></div>`,
    conflict: `<div class="sistem" aria-hidden="true"><svg viewBox="0 0 324 310"><circle class="gr" cx="128" cy="128" r="112"/><path class="tens" d="M99 112 H133"/></svg><span class="et-s">sistemul vostru</span><span class="p tu">tu</span><span class="p cf">persoana<br>în conflict</span><span class="p sis">cineva<br>din sistem</span><span class="p ext">din exterior</span><span class="ext-n">un expert în domeniu,<br>un înțelept</span></div>`,
  };
  // rândul cu modulele: butoane; cel curent plin (albastru), cele publicate se apasă, cel care urmează e punctat
  const rand = e => { const m = e.modul;
    const l = m.frati.map(x => ({ n: x.modul.n, luna: x.data.slice(0, 7), x }));
    if (m.viitor) l.push({ n: m.viitor.n, luna: m.viitor.luna });
    return `<nav class="mod-rand" aria-label="${t('modulele', 'Modulele cursului')}"><ol>${l.map((y, k) => {
      const tx = `${MOD} ${y.n}<span class="an">&nbsp;· ${lunaScurt(y.luna)}</span>`;
      const b = y.x === e ? `<span class="pill on" aria-current="page">${tx}</span>` : y.x ? `<a class="pill" href="${fisaUrl(y.x)}">${tx}</a>` : `<span class="pill off" aria-disabled="true">${tx}</span>`;
      return `${k ? `<li class="ln${y.x ? '' : ' viit'}" aria-hidden="true"></li>` : ''}<li>${b}</li>`; }).join('')}</ol></nav>`; };
  // jos: modulul dinainte și cel de după (sau „urmează”, dacă nu e încă)
  const navModul = e => { const m = e.modul, i = m.frati.indexOf(e), p = m.frati[i - 1], u = m.frati[i + 1];
    const st = p ? `<a href="${fisaUrl(p)}">‹ ${MOD} ${p.modul.n} · ${lunaLunga(p.data.slice(0, 7))}</a>` : '<span></span>';
    const dr = u ? `<a href="${fisaUrl(u)}" data-dir="1">${MOD} ${u.modul.n} · ${lunaLunga(u.data.slice(0, 7))} ›</a>`
      : m.viitor ? `<span class="viitor">${MOD} ${m.viitor.n} · ${lunaLunga(m.viitor.luna)} · ${t('urmeaza', 'urmează')}</span>` : '';
    return `<nav class="f-nav" aria-label="${t('alte_module', 'Celelalte module')}">${st}${dr}</nav>`; };
  const capModul = e => `<div class="f-sus"><a class="inapoi" href="${base}${e.modul.ciot ? '' : '#' + esc(e.slug)}">‹ ${t('inapoi', 'Toate insight-urile')}</a></div>
  <div class="f-cap"><div>
    <p class="eyebrow">${tipNume(e)} · ${temaNume(e)} · ${e.modul.serie ? `${MOD} ${e.modul.n}${e.modul.perioada ? ` · ${esc(e.modul.perioada)}` : ''}` : candE(e)}${ciorna(e)}</p>
    <h2 id="fisaH">${esc(e.titlu)}</h2>
    <p class="sursa">${e.link ? `<a class="ext" href="${esc(e.link)}" target="_blank" rel="noopener">${esc(e.autor)} <span aria-hidden="true">↗</span></a>` : esc(e.autor)}${e.platforma ? ` · ${esc(e.platforma)}` : ''}${e.durata ? ` · ${esc(e.durata)}` : ''}</p>
  </div></div>
  ${e.modul.serie ? rand(e) : ''}`;
  // desenele fișei de curs fără module (Perform Under Pressure, v1 și v2 ale Ioanei): modelul pe pași, ritmul zilei, chenarul
  const capsula2 = s => `<span class="cs-p">${inl(s)}</span>`;
  // clasele pașilor: ultimul e cel în care acționezi (plin), cei din mijloc au tonul lavandă
  const poz = (k, n) => k === n - 1 ? 'ult' : k ? 'mij' : 'prim';
  // id-urile unice ale desenelor de pe o fișă (aria-labelledby); primul model are id-ul modelH: acolo duce [[…]]
  let nrId = 0;
  const schemaModel = (x, primul) => { const id = primul ? 'modelH' : `modelH${++nrId}`;
    return `<div class="cs-s cs-wir" role="group" aria-labelledby="${id}">
    <p class="cs-et" id="${id}">${inl(x.nume)}</p>
    <dl class="cs-trei">
      ${x.pasi.map((p, k) => `<div class="${poz(k, x.pasi.length)}"><dt>${capsula2(p.nume)}</dt><dd>${inl(p.text)}</dd></div>`).join('\n      ')}
    </dl>
    ${x.exemple.map(y => `<div class="cs-ex">
      ${y.intro ? `<p class="cs-ex-t">${inl(y.intro)}</p>` : ''}
      <ol class="cs-traseu">${y.pasi.map((p, k) => `<li class="${poz(k, y.pasi.length)}"><span class="cs-m">${inl(x.pasi[k].nume)}</span><p>${inlBr(p)}</p></li>`).join('')}</ol>
    </div>`).join('\n    ')}
    ${x.concluzie ? `<p class="cs-concl">${inl(x.concluzie)}</p>` : ''}
  </div>`; };
  // ritmul zilei (v2): fraza de sus, eticheta, momentele pe un fir punctat, nota; `spre: ritual` duce la întrebările cu care plec
  const schemaZi = x => { const id = `ziH${++nrId}`;
    return `<div class="cs-zi"${x.miez ? ` role="group" aria-labelledby="${id}"` : ''}>
      ${x.miez ? `<p class="cs-miez" id="${id}">${inl(x.miez)}</p>` : ''}
      ${x.eticheta ? `<p class="cs-et">${inl(x.eticheta)}</p>` : ''}
      <ol class="cs-zi-l">${x.momente.map((y, k) => `<li class="z${k + 1}"><span class="cs-zi-c">${inl(y.cand)}</span><span class="cs-zi-t">${inl(y.ce)}</span>${y.spre ? `<a class="cs-zi-a" href="#pH">${t('spre_ritual', 'Ritualul de seară')} <span aria-hidden="true">↓</span></a>` : ''}</li>`).join('')}</ol>
      ${x.nota ? `<p class="cs-zi-n">${inl(x.nota)}</p>` : ''}
    </div>`; };
  const schemaChenar = x => { const id = `chH${++nrId}`;
    return `<div class="cs-zi cs-chenar"${x.eticheta ? ` role="group" aria-labelledby="${id}"` : ''}>
      ${x.eticheta ? `<p class="cs-et" id="${id}">${inl(x.eticheta)}</p>` : ''}
      <p class="cs-miez">${inl(x.text)}</p>
      ${x.nota ? `<p class="cs-zi-n">${inl(x.nota)}</p>` : ''}
    </div>`; };
  const instrumentHtml = (x, m) => x.schema === 'model' ? schemaModel(x, x === m.modele[0]) : x.schema === 'zi' ? schemaZi(x) : x.schema === 'chenar' ? schemaChenar(x)
    : `<div class="tetra${x.schema ? ` s-${x.schema}` : ' fara'}">${x.schema ? SCHEMA[x.schema] : ''}<div class="t-txt"><p><b>${esc(x.nume)}:</b> ${esc(x.text)}</p>${x.lista.length ? `<ul>${x.lista.map(y => `<li>${esc(y)}</li>`).join('')}</ul>` : ''}</div></div>`;
  // capitolele (v2): butoanele (radio + label, fără script), apoi un panou pe capitol; fără :has se văd toate panourile
  const capitolHtml = (e, c, i) => { const m = e.modul, L = m.capitole, urm = L[i + 1];
    const blocuri = c.blocuri.map((b, k) => b.k === 'reflectie' ? `<div class="cs-refl-c">
      <p class="cap">${t('reflectie', 'Self Reflection')}</p>
      ${b.l.map(p => `<p>${inl(p)}</p>`).join('\n      ')}
    </div>`
      : b.k === 'text' ? `<p class="cs-lead${k ? ' cs-lead-mic' : ''}">${inl(b.t)}</p>`
      : b.k.startsWith('pas') ? `<div class="cs-es${b.k === 'pas_mare' ? ' mare' : b.k === 'pas_mic' ? ' cs-es-mic' : ''}"><p class="cs-es-t">${inl(b.t)}</p></div>`
      : b.k === 'instrumente' ? b.l.map(x => instrumentHtml(x, m)).join('\n    ')
      : `<div class="cs-ins"><p class="cs-et">${t('key_insights', 'Key Insights')} · ${b.l.length}</p><ol>${b.l.map(x => `<li><p class="cs-ins-t">${inl(x.titlu)}</p>${x.ideea ? `<p>${inl(x.ideea)}</p>` : ''}${x.cum_aplic ? `<p class="aplic"><b>${t('cum_aplic', 'Cum o aplic')}:</b> ${inl(x.cum_aplic)}</p>` : ''}</li>`).join('')}</ol></div>`).join('\n    ');
    const jos = urm ? `<label class="cs-urm" for="c-${urm.id}">${t('mai_departe', 'Mai departe:')} <span class="nr" aria-hidden="true">${i + 2}</span> ${inl(urm.nume)} <span aria-hidden="true">›</span></label>`
      : m.plec.length ? `<a class="cs-urm" href="#pH">${t('mai_departe', 'Mai departe:')} ${t('plec', 'Întrebările cu care plec')} <span aria-hidden="true">↓</span></a>` : '';
    const din = esc(String(X.capitolul || 'capitolul {n} din {total}')).replace('{n}', i + 1).replace('{total}', L.length);
    return `<section class="cs-pan" id="p-${c.id}" aria-labelledby="pt-${c.id}">
    <h4 class="cs-pan-t" id="pt-${c.id}"><span class="nr" aria-hidden="true">${i + 1}</span>${inl(c.nume)}<small>${din}</small></h4>
    ${blocuri}
    ${jos ? `<div class="cs-jos">${jos}</div>` : ''}
  </section>`; };
  const capitoleHtml = e => { const L = e.modul.capitole;
    return `<section class="bloc cs-capitole" aria-labelledby="modH">
  <h3 class="cap" id="modH">${despreEt(e)}</h3>
  <fieldset class="cs-nav">
    <legend class="cs-et">${t('schema', 'Schema cursului')} <span class="cs-hint">· ${t('alege_capitol', 'alege un capitol')}</span></legend>
    <ol>${L.map((c, i) => `<li><input type="radio" name="capitol" id="c-${c.id}" value="${c.id}"${i ? '' : ' checked'}><label for="c-${c.id}"><span class="nr" aria-hidden="true">${i + 1}</span>${inl(c.nume)}</label></li>`).join('')}</ol>
  </fieldset>
  <div class="cs-panouri">
  ${L.map((c, i) => capitolHtml(e, c, i)).join('\n  ')}
  </div>
</section>`; };
  const corpModul = e => { const m = e.modul;
    nrId = 0;
    const lungR = m.reflectie && (m.reflectie.text.length > 1 || m.reflectie.final);
    const refl = m.reflectie ? `<section class="refl${lungR ? ' cs-refl' : ''}" aria-labelledby="reflH">
  <p class="cap">${t('reflectie', 'Self Reflection')}</p>
  <h3 class="titlu-r" id="reflH">${inl(m.reflectie.titlu)}</h3>
  ${m.reflectie.intrebare.length ? `<p class="mare">${m.reflectie.intrebare.map((q, i, a) => `<span>${i ? '' : '„'}${esc(q)}${i === a.length - 1 ? '”' : ''}</span>`).join('')}</p>` : ''}
  ${m.reflectie.text.map(p => `<p>${inl(p)}</p>`).join('\n  ')}${m.reflectie.final ? `
  <p class="cs-final">${inl(m.reflectie.final)}</p>` : ''}
</section>` : '';
    const d = m.despre;
    const despre = m.capitole ? capitoleHtml(e) : d ? `<section class="bloc" aria-labelledby="modH">
  <h3 class="cap" id="modH">${m.serie ? t('despre_modul', 'Despre ce a fost modulul?') : despreEt(e)}</h3>
  ${d.intro ? `<p class="intro">${esc(d.intro)}</p>` : ''}
  ${d.instrumente.map(x => instrumentHtml(x, m)).join('\n  ')}
  ${d.altele.length ? `<div class="unelte"><p>${t('include', 'Cursul mai include și:')}</p><ul>${d.altele.map(y => `<li>${esc(y)}</li>`).join('')}</ul></div>` : ''}
</section>` : '';
    const ins = m.insights.map((x, i) => {
      const n = `<span class="n">${i + 1}</span>`;
      const rest = x.rest.map(b => b.li ? `<ul class="sub">${b.et ? `<li class="et">${inl(b.et)}</li>` : ''}${b.li.map(y => `<li>${inl(y)}</li>`).join('')}</ul>`
        : b.aplic ? `<p class="aplic"><b>${t('cum_aplic', 'Cum o aplic')}:</b> ${inl(b.aplic)}</p>` : `<p>${inl(b.p)}</p>`).join('');
      if (!rest) return `<li><div class="plin">${n}<span><b>${inl(x.miez)}</b></span><span></span></div></li>`;
      // badge-ul numără cardurile din „Întrebările cu care plec” care vin din acest insight (Maria, 2026-12-11)
      const q = m.plec.filter(c => c.din === i + 1).length;
      return `<li><details${i ? '' : ' open'}><summary>${n}<span><b>${inl(x.miez)}</b>${q ? `<br><span class="q-nr"><i aria-hidden="true">?</i>${nrQ(q)}</span>` : ''}</span></summary><div class="corp-a">${rest}</div></details></li>`;
    }).join('');
    // cu capitole, insight-urile stau în capitolele lor (v2), deci fără secțiunea Key Insights
    const ki = m.capitole ? '' : `<section class="bloc" aria-labelledby="kiH"><h3 class="cap" id="kiH">${t('key_insights', 'Key Insights')} · ${m.insights.length}</h3><ol class="acc">${ins}</ol></section>`;
    const plec = m.plec.length ? `<section class="pachet" aria-labelledby="pH">
  <div class="p-cap"><h3 class="cap" id="pH">${t('plec', 'Întrebările cu care plec')}</h3><div class="p-nav" hidden><span class="nr">1 / ${m.plec.length}</span><button type="button" class="pv" aria-label="${t('intrebarea_anterioara', 'Întrebarea anterioară')}">‹</button><button type="button" class="nx" aria-label="${t('intrebarea_urmatoare', 'Întrebarea următoare')}">›</button></div></div>${m.plecIntro ? `
  <p class="cs-plec-intro">${inl(m.plecIntro)}</p>` : ''}
  <ol class="carti">${m.plec.map(c => `<li${c.eu || c.accent ? ` class="${[c.eu ? 'eu' : '', c.accent ? 'cs-a-placut' : ''].filter(Boolean).join(' ')}"` : ''}><span class="qm" aria-hidden="true">?</span><p>„${inl(c.q)}”${c.en ? `<span class="en" lang="en">„${esc(c.en)}”</span>` : ''}</p><small>${c.din === 'reflectie' ? t('reflectie', 'Self Reflection') : c.din === 'ritual' ? t('ritual', 'Ritual de seară') : `${t('key_insight', 'Key Insight')} ${c.din}`}</small></li>`).join('')}</ol>${m.grupuri.map((g, i) => `
  <div class="cs-plec-g"><p class="cs-et" id="prH${i + 1}">${inl(g.eticheta)}</p>${g.spre ? `<label class="cs-plec-l" for="c-${g.spre}"><span>${inl(g.model)}, ${t('in_capitol', 'în')} ${inl(g.capitol)}&nbsp;<span aria-hidden="true">›</span></span></label>` : ''}</div>
  <ol class="carti cs-presiune" aria-labelledby="prH${i + 1}">${g.carti.map(c => `<li${c.ip >= 0 ? ` class="${poz(c.ip, c.n)}"` : ''}><span class="qm" aria-hidden="true">?</span><p>„${inl(c.q)}”</p>${c.pas ? `<small>${inl(c.pas)}</small>` : ''}</li>`).join('')}</ol>`).join('')}
</section>` : '';
    // „Merită dacă…”: doar pe ultimul modul, după ce s-a terminat cursul (build-ul verifică)
    const verdict = e.merita ? `<div class="verdict"><div class="da"><p class="cap">${t('merita', 'Merită dacă')}</p>${esc(e.merita)}</div></div>` : '';
    // pe laptop (≥1100px, fișa v6 a Ioanei): reflecția în stânga, lipită; despre modul și insight-urile în dreapta.
    // Sub 1100px ambalajul dispare (display:contents), deci ordinea și pozițiile rămân ca înainte.
    // Recomandarea (v7 A): pe laptop sub reflecție (.lat-c), sub 1100px după Key Insights (.tel-c); CSS-ul arată doar una.
    const sus = refl ? `<div class="lat"><div class="col-r">${refl}${reco(e, 'lat-c', 'recoH')}</div><div class="col-c">${despre}${ki}${reco(e, 'tel-c', 'recoH2')}</div></div>` : despre + ki + reco(e, '', 'recoH');
    return sus + plec + verdict; };
  // cardul „Recomandarea mea”: portretul de pe Despre, eticheta, școala, fraza și butonul (tab nou)
  const reco = (e, cls, id) => { const r = e.recomandare; if (!r) return '';
    return `<aside class="reco${cls ? ' ' + cls : ''}" aria-labelledby="${id}">
  <div class="r-cap">${portret ? `<img src="${esc(portret)}" alt="" width="52" height="52" loading="lazy" decoding="async">` : ''}<div><p class="cap" id="${id}">${t('recomandare', 'Recomandarea mea')}</p>${r.titlu ? `<p class="r-sc">${esc(r.titlu).replace(/ · /g, '&nbsp;· ')}</p>` : ''}</div></div>
  ${r.text ? `<p class="r-txt">${esc(r.text)}</p>` : ''}
  <a class="btn r-btn" href="${esc(r.link)}" target="_blank" rel="noopener"><span>${esc(r.buton)}</span><span class="r-sag" aria-hidden="true">↗</span></a>
</aside>`; };
  // un modul fără insight-uri: textul lui și un singur drum spre modulul scris cel mai apropiat
  const corpCiot = e => { const l = e.modul.frati.filter(x => !x.modul.ciot);
    const tinta = l.find(x => x.modul.n > e.modul.n) || l.at(-1);
    return `<section class="gol-m" aria-labelledby="golH">
  <span class="cerc" aria-hidden="true"></span>
  <p class="mare-g" id="golH">${esc(e.modul.ciot.titlu)}</p>
  ${e.modul.ciot.text ? `<p class="g-txt">${esc(e.modul.ciot.text)}</p>` : ''}
  ${tinta ? `<a class="btn" href="${fisaUrl(tinta)}">${t('citeste_modulul', 'Citește modulul')} ${tinta.modul.n} <span aria-hidden="true">→</span></a>` : ''}
</section>`; };
  // „lata”: pe laptop fișa ia lățimea site-ului; și ciotul, ca rândul de module să nu sară când treci de la un modul la altul
  const paginaModul = e => `<article class="fisa-p glass-read modul${e.modul.ciot || e.modul.reflectie ? ' lata' : ''}${e.modul.capitole ? ' pe-capitole' : ''} t-${esc(e.tema)}" aria-labelledby="fisaH">
  ${capModul(e)}
  ${e.modul.ciot ? corpCiot(e) : corpModul(e) + (e.modul.serie ? navModul(e) : nav(e))}
</article>
${urmareste}`;

  const pagina = () => `<div class="rti-grid">
  <aside class="cap-p glass-read">
    <p class="eyebrow"><span class="dot" aria-hidden="true"></span>${t('eticheta_sus', '')}</p>
    <h1>${esc(c.eticheta)}</h1>
    <p class="intentie">${esc(c.fraza)}</p>
    ${ritm}
    ${filtre}
  </aside>
  <section class="a-fir glass-read" aria-label="Firul, de la cel mai nou">
    <ol class="fir">
${fir}
    </ol>
    <div class="gol" role="status"><p>${t('gol', 'Încă nimic aici pe combinația asta.')}</p><div class="rand">${tipuri.length > 1 ? `<label for="t-toate">${t('gol_tip', 'Toate tipurile')}</label>` : ''}${temeFol.length > 1 ? `<label for="s-orice">${t('gol_tema', 'Orice subiect')}</label>` : ''}</div></div>
  </section>
</div>
${urmareste}
${I.intrari.filter(e => !e.modul).map(fisaPopover).join('\n')}`;

  const paginaFisei = e => e.modul ? paginaModul(e) : `<article class="fisa-p glass-read t-${esc(e.tema)}" aria-labelledby="fisaH">
  <div class="f-sus"><a class="inapoi" href="${base}#${esc(e.slug)}">‹ ${t('inapoi', 'Toate insight-urile')}</a></div>
  ${fisaCorp(e, 'fisaH')}
  ${nav(e)}
</article>
${urmareste}`;

  // pe prima pagină: rândurile din panou (ce citesc acum, apoi ultimele terminate, cel mult două rânduri)
  const randPanou = e => `<li><a class="rb rti-r" href="${fisaUrl(e)}">${e.tip === 'carte' ? `<span class="sim cop">${coperta(e, ' mini')}</span>` : `<span class="sim"><svg viewBox="0 0 28 28" width="28" height="28" aria-hidden="true" focusable="false">${inel}</svg></span>`}<span class="tx"><span class="t">${esc(titluAf(e))}</span><span class="f"><b>${e.acum !== undefined ? `${acumEt(e)} · ${e.acum} %` : `${tipNume(e)} · ${temaNume(e)}`}</b>${e.ideea ? ` · ${esc(e.ideea)}` : ''}</span></span><span class="go" aria-hidden="true"></span></a></li>`;
  const panou = () => { const l = [I.acum, ...I.intrari.filter(e => e !== I.acum)].filter(Boolean).slice(0, 2);
    return l.length ? `<ul class="rows">${l.map(randPanou).join('')}</ul>` : ''; };
  // capsula „Acum citesc” (varianta A a Ioanei): ce citesc acum sau, fără, ultima intrare. Tot cardul e un link spre fișă.
  const capsula = cls => { const e = I.acum || I.ultima; if (!e) return '';
    const et = I.acum ? acumEt(e) : t('ultima', 'Ultima');
    const aria = `${c.eticheta}. ${X[I.acum ? (e.tip === 'carte' ? 'acum_carte' : 'acum_curs') : 'ultima'] || et}: ${titluAf(e)}${I.acum ? `, ${e.acum} la sută` : ''}. Deschide fișa`;
    return `<a class="acum-c ${cls} glass-read" href="${fisaUrl(e)}" aria-label="${esc(aria)}">
  ${e.tip === 'carte' ? coperta(e, ' mini') : disc(e, ' mini')}
  <span class="ac-tx"><span class="ac-et">${I.acum ? '<span class="puls" aria-hidden="true"></span>' : '<span class="dot" aria-hidden="true"></span>'}${esc(c.eticheta)}</span><span class="ac-t"><span class="ac-l">${et}: </span>${esc(e.titlu)}</span>${I.acum ? `<span class="ac-p p${e.acum}"><i></i>${e.acum} %</span>` : ''}</span>
  <span class="go" aria-hidden="true"></span>
</a>`; };

  // CSS generat (CSP: style-src 'self', deci fără style=): tonul fiecărei teme, lățimea barelor de progres, filtrele și „Încă nimic aici”
  const css = () => {
    const r = I.teme.map(x => `.t-${x.slug}{--c1:var(--${x.culori[0]});--c2:var(--${x.culori[1]})}`);
    for (const p of new Set(I.intrari.filter(e => e.acum !== undefined).map(e => e.acum))) r.push(`.p${p}{--p:${p}%}`);
    const G = '.rti-pag .rti-grid';
    // la un tip ales, celelalte tipuri se ascund (cu carte și curs: exact regula de dinainte de conversații)
    if (tipuri.length > 1) r.push(tipuri.flatMap(k => tipuri.filter(x => x !== k).map(x => `${G}:has(#t-${TIP_ID[k]}:checked) .pas.${x}`)).join(',') + '{display:none}');
    if (temeFol.length > 1) r.push(temeFol.map(x => `${G}:has(#s-${x.slug}:checked) .pas:not(.t-${x.slug})`).join(',') + '{display:none}');
    // „Încă nimic aici”: pentru fiecare combinație tip × temă fără nicio intrare
    const gol = [];
    const T2 = tipuri.length > 1 ? [...tipuri.map(k => [TIP_ID[k], k]), [null, null]] : [[null, null]];
    const S2 = temeFol.length > 1 ? [...temeFol.map(x => x.slug), null] : [null];
    for (const [tid, tcls] of T2) for (const s of S2){
      if (!tid && !s) continue;
      gol.push(`${G}${tid ? `:has(#t-${tid}:checked)` : ''}${s ? `:has(#s-${s}:checked)` : ''}:not(:has(.pas${tcls ? '.' + tcls : ''}${s ? '.t-' + s : ''})) .gol`);
    }
    if (gol.length) r.push(gol.join(',\n') + '{display:block}');
    // fișa pe capitole (v2): se vede doar capitolul ales; fără :has, regula nu se aplică și se văd toate, unul sub altul
    const ids = [...new Set(I.intrari.flatMap(e => e.modul?.capitole ? e.modul.capitole.map(c => c.id) : []))];
    if (ids.length) r.push(`@supports selector(:has(*)){${ids.map(id => `.modul .cs-capitole:has(#c-${id}:checked) #p-${id}`).join(',')}{display:block;animation:cs-in .28s var(--ease)}}`);
    return r.join('\n') + '\n';
  };
  return { pagina, paginaFisei, panou, capsula, css, fisaUrl, titluAf };
}
