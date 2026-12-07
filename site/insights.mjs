// Real Time Insights (D-123). Arhitectura: team/radu/documente/real-time-insights-v1.md; mock-up: team/ioana/documente/ce-invat/mockup-v2.html.
// O intrare = o sursă (o carte sau un curs) = un fișier content/real-time-insights/<slug>.md, doar cu antet.
// Formatul notițelor lui Alex (2026-12-07): pentru fiecare idee, titlul, ideea și „cum o aplic”. Toate ideile apar în fișă.
// Coperta (doar la cărți): content/real-time-insights/<slug>.jpg, făcută cu site/coperta.mjs. Fără ea, pagina desenează una.
import { readdirSync, readFileSync, existsSync } from 'node:fs';
import { join } from 'node:path';

const TIPURI = ['carte', 'curs'];
const ZI = /^\d{4}-\d{2}-\d{2}$/;
const LUNI = ['ian', 'feb', 'mar', 'apr', 'mai', 'iun', 'iul', 'aug', 'sep', 'oct', 'nov', 'dec'];
const LUNI_LUNG = ['ianuarie', 'februarie', 'martie', 'aprilie', 'mai', 'iunie', 'iulie', 'august', 'septembrie', 'octombrie', 'noiembrie', 'decembrie'];
const zi = d => { const [y, m, z] = d.split('-').map(Number); return { y, m, z }; };
const ziLunga = d => { const { y, m, z } = zi(d); return `${z} ${LUNI_LUNG[m - 1]} ${y}`; };
// „1 curs”, „2 cursuri”, „20 de cursuri” (româna cere „de” de la 20 în sus, cu excepția lui 1–19 din fiecare sută)
const cate = (n, unu, multe) => n === 1 ? `1 ${unu}` : `${n} ${n % 100 >= 20 || (n >= 100 && n % 100 === 0) ? 'de ' : ''}${multe}`;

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
    if (!TIPURI.includes(e.tip)) fail(`${F}: „tip” e ${TIPURI.join(' sau ')}.`);
    if (!T[e.tema]) fail(`${F}: tema „${e.tema}” nu e în ${TF}. Temele: ${teme.map(t => t.slug).join(', ') || '(niciuna)'}.`);
    if (!ZI.test(e.data) || isNaN(Date.parse(e.data))) fail(`${F}: „data” se scrie AAAA-LL-ZZ (ex.: 2026-12-07).`);
    if (d.acum !== undefined){
      if (!Number.isInteger(d.acum) || d.acum < 1 || d.acum > 99) fail(`${F}: „acum” e cât ai parcurs, în procente, între 1 și 99. Când termini, scoate câmpul.`);
      e.acum = d.acum;
    }
    e.ideea = txt('ideea', e.acum === undefined);
    if (e.ideea.length > 160) warn(`${F}: „ideea” are ${e.ideea.length} caractere; pe fir arată bine până la ~120.`);
    for (const k of ['merita', 'poti_sari', 'durata']) e[k] = txt(k, false);
    e.link = txt('link', false);
    if (e.link && !/^https:\/\//.test(e.link)) fail(`${F}: „link” trebuie să înceapă cu https://.`);
    // ideile, în formatul lui Alex: titlu, ideea, cum o aplic (fără limită de număr)
    if (d.idei !== undefined && !Array.isArray(d.idei)) fail(`${F}: „idei” e o listă (titlu, ideea, cum_aplic).`);
    e.idei = (d.idei || []).map((x, i) => {
      if (!x || !x.titlu || !x.ideea) fail(`${F}: ideea ${i + 1} are nevoie de „titlu” și „ideea” („cum_aplic” e opțional).`);
      return { titlu: String(x.titlu).trim(), ideea: String(x.ideea).trim(), cum_aplic: String(x.cum_aplic || '').trim() };
    });
    // opționale: esența (pași numerotați, plus „pe scurt”) și întrebările (de ex. un ritual)
    if (d.esenta !== undefined){
      if (!d.esenta || !Array.isArray(d.esenta.pasi) || !d.esenta.pasi.length) fail(`${F}: „esenta” are nevoie de „pasi” (o listă); „titlu” și „pe_scurt” sunt opționale.`);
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
    const necunoscute = Object.keys(d).filter(k => !['titlu', 'tip', 'autor', 'tema', 'data', 'acum', 'ideea', 'idei', 'esenta', 'intrebari', 'merita', 'poti_sari', 'durata', 'link', 'aprobat'].includes(k));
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
  if (toate.filter(e => e.acum !== undefined).length > 1) fail(`${DIR}: „acum” poate sta la o singură intrare (${toate.filter(e => e.acum !== undefined).map(e => e.slug).join(', ')}).`);
  // ordinea pe fir: ce citesc acum primul, apoi după dată, cea mai nouă sus
  toate.sort((a, b) => (b.acum !== undefined) - (a.acum !== undefined) || b.data.localeCompare(a.data) || a.titlu.localeCompare(b.titlu, 'ro'));
  return { teme, T, intrari: toate, acum: toate.find(e => e.acum !== undefined) || null, ultima: toate.find(e => e.acum === undefined) || null };
}

// Desenul și textele: aceeași intrare pe fir, în fișă (popover pe pagină și pagină proprie), în panoul și capsula de pe prima pagină.
export function randareInsights({ I, c, esc, u, inel, social }){
  const X = { ...(c.texte || {}) };
  const t = (k, dflt) => esc(X[k] || dflt);
  const base = u(c.url + '/');
  const fisaUrl = e => u(`${c.url}/${e.slug}/`);
  const copUrl = e => u(`${c.url}/${e.slug}/coperta.jpg`);
  const temaNume = e => esc(I.T[e.tema].nume);
  const tipNume = e => e.tip === 'carte' ? 'Carte' : 'Curs';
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

  // un rând de pe fir; tot rândul e un link spre fișă (scriptul o deschide pe loc, fără script duce la pagina ei)
  const pas = e => {
    const { z, m } = zi(e.data);
    const sub = [e.acum !== undefined ? `<span class="puls" aria-hidden="true"></span>${acumEt(e)}` : '', tipNume(e), e.durata ? esc(e.durata) : ''].filter(Boolean).join(' · ');
    return `<li class="pas ${e.tip} t-${esc(e.tema)}${e.acum !== undefined ? ' acum' : ''}" id="${esc(e.slug)}">
  <span class="zi"><b>${z}</b><span>${LUNI[m - 1]}</span></span>
  <span class="corp">
    <span class="tip">${sub} ${tema(e)}${ciorna(e)}</span>
    ${e.ideea ? `<span class="idee">${esc(e.ideea)}</span>` : ''}
    <span class="sursa"><a class="deschide" href="${fisaUrl(e)}" data-f="${esc(e.slug)}">${esc(e.titlu)}</a><span class="autor-m"> · ${esc(e.autor)}</span></span>
    ${e.merita ? `<span class="merita"><span><b>${t('merita', 'Merită dacă')}</b> ${esc(e.merita)}</span></span>` : ''}
    ${progres(e)}
  </span>
  <span class="dr"><span class="obiect">${semn(e)}<span class="go" aria-hidden="true"></span></span><span class="cine">${esc(e.autor)}</span></span>
</li>`;
  };

  // conținutul fișei: același în popover (pe pagină) și pe pagina proprie a intrării
  const fisaCorp = (e, idT) => {
    const cand = e.acum !== undefined ? `am început pe ${ziLunga(e.data)}` : `${e.tip === 'carte' ? 'terminată' : 'terminat'} pe ${ziLunga(e.data)}`;
    const idei = e.idei.length ? `<h3 class="cap">${t('idei', 'Ce am luat cu mine')}</h3>
  <ol class="ins">${e.idei.map(x => `<li><div><p class="it">${esc(x.titlu)}</p><p>${esc(x.ideea)}</p>${x.cum_aplic ? `<p class="aplic"><b>${t('cum_aplic', 'Cum o aplic')}:</b> ${esc(x.cum_aplic)}</p>` : ''}</div></li>`).join('')}</ol>` : '';
    const esenta = e.esenta ? `<div class="esenta">${e.esenta.titlu ? `<h3 class="cap">${esc(e.esenta.titlu)}</h3>` : ''}<ol>${e.esenta.pasi.map(p => `<li>${esc(p)}</li>`).join('')}</ol>${e.esenta.pe_scurt ? `<p class="pe-scurt"><b>${t('pe_scurt', 'Pe scurt')}:</b> ${esc(e.esenta.pe_scurt)}</p>` : ''}</div>` : '';
    const verdict = e.merita || e.poti_sari ? `<div class="verdict">${e.merita ? `<div class="da"><p class="cap">${t('merita', 'Merită dacă')}</p>${esc(e.merita)}</div>` : ''}${e.poti_sari ? `<div class="nu"><p class="cap">${t('poti_sari', 'Poți sări dacă')}</p>${esc(e.poti_sari)}</div>` : ''}</div>` : '';
    const intrebari = e.intrebari ? `<div class="f-intrebare">${e.intrebari.titlu ? `<p class="cap">${esc(e.intrebari.titlu)}</p>` : ''}<ul>${e.intrebari.lista.map(q => `<li>${esc(q)}</li>`).join('')}</ul></div>` : '';
    return `<div class="f-cap">
    <div>
      <p class="eyebrow">${e.acum !== undefined ? `<span class="puls" aria-hidden="true"></span>${acumEt(e)} · ` : ''}${tipNume(e)} · ${temaNume(e)} · ${cand}${ciorna(e)}</p>
      <h2 id="${idT}">${esc(e.titlu)}</h2>
      <p class="sursa">${esc(e.autor)}${e.durata ? ` · ${esc(e.durata)}` : ''}</p>
      ${progres(e, ' f-prog')}
    </div>
    ${semn(e, ' mare')}
  </div>
  ${e.ideea ? `<div class="f-idee"><p class="cap">${e.acum !== undefined ? t('ideea_acum', 'Ideea de până acum') : t('ideea', 'Ideea principală')}</p><q>${esc(e.ideea)}</q></div>` : ''}
  ${idei}${esenta}${verdict}${intrebari}
  ${e.link ? `<p class="f-link"><a href="${esc(e.link)}" rel="noopener">${e.tip === 'carte' ? 'Pagina cărții' : 'Pagina cursului'} <span aria-hidden="true">↗</span></a></p>` : ''}`;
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
      ${tipuri.length > 1 ? `<fieldset class="chips"><legend class="cap">${t('arata', 'Arată')}</legend><div class="sir">${chip('tip', 't-toate', t('toate', 'Toate'), true)}${chip('tip', 't-carti', t('carti', 'Cărți'), false)}${chip('tip', 't-cursuri', t('cursuri', 'Cursuri'), false)}</div></fieldset>` : ''}
      ${temeFol.length > 1 ? `<fieldset class="chips"><legend class="cap">${t('ce_cresti', 'Ce vrei să crești?')}</legend><div class="sir">${chip('sub', 's-orice', t('orice', 'Orice'), true)}${temeFol.map(x => chip('sub', `s-${esc(x.slug)}`, esc(x.nume), false, `t-${esc(x.slug)}`)).join('')}</div></fieldset>` : ''}
    </div>` : '';
  // numărătoarea de sus: anii și „1 carte · 2 cursuri · 1 pe drum”
  const ani = [...new Set(I.intrari.map(e => zi(e.data).y))].sort();
  const nC = I.intrari.filter(e => e.tip === 'carte' && e.acum === undefined).length, nK = I.intrari.filter(e => e.tip === 'curs' && e.acum === undefined).length;
  const ritm = `<p class="ritm"><b>${ani.length > 1 ? `${ani[0]}–${ani.at(-1)}` : ani[0]}</b> ${[nC ? cate(nC, 'carte', 'cărți') : '', nK ? cate(nK, 'curs', 'cursuri') : '', I.acum ? '1 pe drum' : ''].filter(Boolean).join(' · ')}</p>`;
  // firul, cu un reper de an când se schimbă anul
  const fir = I.intrari.map((e, i) => { const y = zi(e.data).y, prev = i && zi(I.intrari[i - 1].data).y;
    return `${i && y !== prev ? `<li class="an" aria-hidden="true"><span>${y}</span></li>` : ''}${pas(e)}`; }).join('\n');
  const urmareste = X.final && social.length ? `<section class="urmareste glass-read" aria-label="Cum afli de următoarea">
  <p>${esc(X.final)}</p>
  <div class="act">${social.map((s, i) => `<a class="btn${i ? ' ghost' : ''}" href="${esc(s.link)}" rel="me noopener">${esc(s.scurt)}${i ? '' : ' <span aria-hidden="true">→</span>'}</a>`).join('')}</div>
</section>` : '';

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
${I.intrari.map(fisaPopover).join('\n')}`;

  const paginaFisei = e => `<article class="fisa-p glass-read t-${esc(e.tema)}" aria-labelledby="fisaH">
  <div class="f-sus"><a class="inapoi" href="${base}#${esc(e.slug)}">‹ ${t('inapoi', 'Toate insight-urile')}</a></div>
  ${fisaCorp(e, 'fisaH')}
  ${nav(e)}
</article>
${urmareste}`;

  // pe prima pagină: rândurile din panou (ce citesc acum, apoi ultimele terminate, cel mult două rânduri)
  const randPanou = e => `<li><a class="rb rti-r" href="${fisaUrl(e)}">${e.tip === 'carte' ? `<span class="sim cop">${coperta(e, ' mini')}</span>` : `<span class="sim"><svg viewBox="0 0 28 28" width="28" height="28" aria-hidden="true" focusable="false">${inel}</svg></span>`}<span class="tx"><span class="t">${esc(e.titlu)}</span><span class="f"><b>${e.acum !== undefined ? `${acumEt(e)} · ${e.acum} %` : `${tipNume(e)} · ${temaNume(e)}`}</b>${e.ideea ? ` · ${esc(e.ideea)}` : ''}</span></span><span class="go" aria-hidden="true"></span></a></li>`;
  const panou = () => { const l = [I.acum, ...I.intrari.filter(e => e !== I.acum)].filter(Boolean).slice(0, 2);
    return l.length ? `<ul class="rows">${l.map(randPanou).join('')}</ul>` : ''; };
  // capsula „Acum citesc” (varianta A a Ioanei): ce citesc acum sau, fără, ultima intrare. Tot cardul e un link spre fișă.
  const capsula = cls => { const e = I.acum || I.ultima; if (!e) return '';
    const et = I.acum ? acumEt(e) : t('ultima', 'Ultima');
    const aria = `${c.eticheta}. ${X[I.acum ? (e.tip === 'carte' ? 'acum_carte' : 'acum_curs') : 'ultima'] || et}: ${e.titlu}${I.acum ? `, ${e.acum} la sută` : ''}. Deschide fișa`;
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
    if (tipuri.length > 1) r.push(`${G}:has(#t-carti:checked) .pas.curs,${G}:has(#t-cursuri:checked) .pas.carte{display:none}`);
    if (temeFol.length > 1) r.push(temeFol.map(x => `${G}:has(#s-${x.slug}:checked) .pas:not(.t-${x.slug})`).join(',') + '{display:none}');
    // „Încă nimic aici”: pentru fiecare combinație tip × temă fără nicio intrare
    const gol = [];
    const T2 = tipuri.length > 1 ? [['carti', 'carte'], ['cursuri', 'curs'], [null, null]] : [[null, null]];
    const S2 = temeFol.length > 1 ? [...temeFol.map(x => x.slug), null] : [null];
    for (const [tid, tcls] of T2) for (const s of S2){
      if (!tid && !s) continue;
      gol.push(`${G}${tid ? `:has(#t-${tid}:checked)` : ''}${s ? `:has(#s-${s}:checked)` : ''}:not(:has(.pas${tcls ? '.' + tcls : ''}${s ? '.t-' + s : ''})) .gol`);
    }
    if (gol.length) r.push(gol.join(',\n') + '{display:block}');
    return r.join('\n') + '\n';
  };
  return { pagina, paginaFisei, panou, capsula, css, fisaUrl };
}
