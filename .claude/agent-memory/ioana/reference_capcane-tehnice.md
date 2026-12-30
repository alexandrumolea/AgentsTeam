---
name: capcane-tehnice
description: Capcane tehnice și metode de verificare pentru mock-uri, capturi headless, tipar Chrome→PDF, CSS/SVG
metadata:
  type: reference
---

Adăugat: 2026-12-07 (mutat din MEMORY.md la compactare; datele intrărilor rămân)

- Mock HTML cu comutator între direcții = mod bun de a-l lăsa pe Alex să aleagă.
- Capcană în mock-uri: `.hero{padding:X 0}` suprascrie padding-ul lateral din `.wrap`. Folosește padding-top/bottom.
- Browserul integrat ascuns încetinește rAF, tranzițiile și WAAPI aproape până la zero. Pentru animații: `show_pane preview`, `dt` limitat generos (0,2–0,25 s) și o plasă `setTimeout` care termină animațiile critice.
- 2026-11-15: WebGL în browserul integrat rulează ~3–4 cadre/s chiar și vizibil (fără GPU real, la fel și v1). Nu măsura performanța 3D acolo; cere test pe telefon real.
- 2026-11-15: `element.focus()` din JS nu declanșează `focusin` dacă documentul nu are focus. Testează focusul cu click real + Tab.
- 2026-11-15: Elementele ascunse cu `opacity:0` rămân în ordinea de Tab. Adaugă `visibility:hidden` cu tranziție întârziată.
- 2026-11-15: Pe mobil, cu panou deschis, ascunde titlul și ridică obiectul ales deasupra panoului (altfel scena dispare sub panou).
- 2026-11-15: Brief-ul s-a schimbat de 5 ori în timpul sarcinii (colegii lucrează în paralel). Construiește în straturi, iar ID-urile din `docs/taskuri.md` le verifici chiar înainte de scriere.
- 2026-11-17: Browserul integrat nu deschide file://; pentru capturi locale merge Chrome headless (`--screenshot`), dar fereastra are minim 500px lățime: verifică overflow-ul cu JS, nu din captură.
- Tranziția CSS a `clip-path` cu `var()` nu s-a desenat în Chromium; WAAPI cu valori explicite merge.
- 2026-11-17: Mock-uri la proporții reale: o lățime fixă (1440 / 390) scalată cu `transform`, plus `@container` pe rădăcina mock-ului, ca telefonul să fie același markup. Chrome headless cu `--user-data-dir` nou la fiecare rulare (altfel se blochează); viewport-ul de telefon îl testezi în browserul integrat cu `resize_window mobile` + meta viewport adăugat din JS.
- 2026-11-17: Brief-urile de la Tudor se pot schimba de două ori într-o sarcină (D-055, D-057). Scrie regulile neutre la nume și ține valorile într-un singur loc, ca schimbarea să fie de câteva rânduri.
- 2026-11-17: Sesiunea mea de lucru nu are voie să pornească un server local (refuzat); pentru capturi folosesc `curs/teste/cdp.mjs` dintr-un script în scratchpad.
- 2026-11-17: În mock-urile cu variante pun `#varianta` în URL: capturile headless pe fiecare variantă ies dintr-o comandă.
- 2026-11-18: Un element care plutește (capsulă, raft) îl verific cu un script: coliziuni între straturi, text acoperit (Range.getClientRects), ținte < 44 px, nume accesibile. Clasele „doar în A” + „doar în B” pe același element îl ascund în ambele: folosește o clasă „nu în C”.
- 2026-11-18: Tipar din Chrome: umbrele cu blur mare ies ca dreptunghiuri închise (fără box-shadow la print); marginile @page taie fundalul, deci foi explicite de 210×297 mm cu @page margin 0 și fundal pe fiecare foaie. PDF → PNG: un script Swift cu PDFKit (fără pdftoppm pe Mac).
- 2026-12-06: CAPCANĂ Chrome→PDF: fundalul dublu (`padding-box` + gradient `border-box`) cu colțuri rotunde iese uneori cu o linie peste conținut (totalul ofertei). La tipar: un singur fundal Sora + `::before` deschis, inset .6mm. Verific zoom 3× pe fiecare total. În zsh, `rm a-* b-*` fără potriviri nu șterge nimic: capturi vechi rămân în montaj.
- 2026-11-17: Pentru capturi cu clicuri și viewport de tabletă/telefon din file://: `curs/teste/cdp.mjs` + `Emulation.setDeviceMetricsOverride`. Enter pe `<summary>` nu se simulează cu CDP fără `text`; testează cu click.
- 2026-11-17: Tokenii temei (`curs/tema/*.css`) nu se ating din stil; folosesc doar `--t-*` existente.
- 2026-11-17: Capcană: o clasă de fel pusă și pe ecran, și pe semnele mici (`fel-x`) cere selectori legați de `.ecran.fel-x`, altfel decorurile (::before/::after, padding) se scurg în UI.
- 2026-11-17: Înainte de capturi, verific cu un script coliziunile unui element fix pe TOATE ecranele cursului real (bounding boxes); ecranele prea pline (>30 cuvinte) ies din padding.
- 2026-11-25: Capcană CSS: `.fraza .f` (0,2,0) bate `button.f{all:unset;padding}` (0,1,1); la `all:unset` verifică specificitatea regulilor vechi.
- 2026-11-26: Capcană SVG: gradient pe o linie orizontală cu objectBoundingBox (înălțime 0) nu se desenează deloc; folosește gradientUnits="userSpaceOnUse".
- 2026-12-03: Capcane: (1) granulația SVG (feTurbulence + blend) pe un ecran întreg, neacoperit, blochează Page.captureScreenshot; pun `perl -e 'alarm 60; exec @ARGV'` pe node (pe Mac nu există `timeout`). (2) O clasă pe `body` cu același nume ca o componentă (`.sim{display:none}`) ascunde toată pagina: numele de stare pe body trebuie să fie unice.
- 2026-12-08: În generatoarele JS de HTML: `'<i>' + x + '</i>'.repeat(n)` repetă doar ultimul șir; pune paranteze. Un `<i>` neînchis face italic tot ce urmează. Clasele generice (`.rec`) se ciocnesc între planșe: prefixează-le pe secțiune. Datele live (azi.json) se pot schimba în timpul lucrului: leagă rândurile de index, nu de id-ul pasului.
- 2026-12-13: Verificarea „fără mod întunecat” se face DOAR cu `--force-dark-mode`. `--enable-features=WebContentsForceDark` (Auto Dark Mode) întunecă pagina chiar cu `color-scheme: light`, deci nu e testul nostru. În SVG, un segment gol cu `stroke-linecap: round` și dashoffset complet lasă un punct: ascunde-l cu opacity.
- 2026-12-30: Într-o coloană îngustă, rândul se poate rupe la cratima din „a-i”, „să-i”. O leg cu U+2060 pe ambele părți, doar la afișare. Verific mereu cu cel mai lung text real, nu cu cel mediu.
