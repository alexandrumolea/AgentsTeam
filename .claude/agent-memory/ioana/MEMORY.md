# Memoria lui Ioana (Designer UI/UX)

> **Regula datelor (de la 2026-11-15):** fiecare intrare nouă începe cu data adăugării, `AAAA-LL-ZZ:`. Intrările de mai jos fără dată au fost adăugate pe 2026-11-15.

Păstrează sub 150 de rânduri. Comprimă când crește. Fapte, nu povești.

## Despre Alex
- Coach, fondator, inventator. Implicat în BEMORE, Wise Teams, LIFT, Innersis. Construiește tool-uri, aplicații, cursuri; conduce o echipă de agenți AI.
- Vrea: site ușor de navigat și de actualizat, carte, tool-uri, rezervare de sesiuni de coaching.
- Lucrează în română. Navigare pe limba utilizatorului: „Ai nevoie de X? Mergi aici.”
- Detalii de profil și voce: skill-ul `vocea-alex`.
- 2026-11-15: Misiunea lui (D-026) e fundația: „Necunoscutul creează monștri. Educația creează poduri.” Nu o ilustra la propriu, nu o reformula pe site (formulările sunt ale Mariei).

## Preferințe confirmate
- [Scrisul mic](feedback_scris-mic.md) — 2026-11-17: sub 16 px doar etichete; ce se apasă ≥16 px; Alex observă
- [Element în pagina întreagă](feedback_element-in-pagina.md) — 2026-11-18: element în povestea paginii; densitate 16/12 px, primul ecran plin, un strat
- [Inovație, nu calm](feedback_inovatie-nu-calm.md) — „prea banale” (2026-11-15); vrea viitor, un wow clar; a11y și viteza sunt limite
- 2026-11-15: Alex a ales **Spațiu** (D-023): „Ioana a făcut treabă bună acum.”
- 2026-11-17: Îi place **Planșa** (luminos, desen tehnic, aerisit). Întrebările le vrea ca să descopăr un stil nou pentru el, nu ca să aleagă între variantele mele.
- 2026-11-17: Spațiile care îi plac: atelier de arhitect schițat, birouri minimaliste ușor industriale cu lemn și multă lumină, Apple Park, plante, balcon în NY la ultimul etaj, munte. Vrea ca vizitatorul să simtă „wellness al minții”, „pe mâini bune”, ca într-o bibliotecă modernă sau un showroom.
- 2026-11-17: Site-ul e „foarte închis”, neplăcut pentru cursuri online; vrea pagini de citit luminoase. Îi plac: compact, interactiv, dinamic (nu le pierde).
- 2026-11-15: I-au plăcut: feed-ul cu taskurile dintre agenți (din Sistem viu), introducerea scrisă din mock (păstreaz-o exact), metafora „acces în atelierul meu de inovație, work & living”.

## Ce a mers / ce nu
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
- 2026-11-17: Alex iubește elementele dinamice; prima verificare a oricărei prime pagini: obiectele se văd imediat peste fundal (contur, culoare proprie, umbră)?
- 2026-11-17: Alex vrea esența locurilor, nu obiectele lor („prea literar”). Metafora (obiectele-simbol) da; mobilier desenat nu.
- 2026-11-17: Alex cere acum Liquid Glass clar, cu gradient mesh granulat. Regula mea rămâne: textul doar pe sticlă opacă (80 % sau 93 %) și contrastul calculat peste cel mai rău punct.
- 2026-11-17: Brief-urile de la Tudor se pot schimba de două ori într-o sarcină (D-055, D-057). Scrie regulile neutre la nume și ține valorile într-un singur loc, ca schimbarea să fie de câteva rânduri.
- 2026-11-17: Sesiunea mea de lucru nu are voie să pornească un server local (refuzat); pentru capturi folosesc `curs/teste/cdp.mjs` dintr-un script în scratchpad.
- 2026-11-17: Întrebările deschise despre locuri care îi plac (nu despre site-uri) au dat cel mai mult material de design.
- 2026-11-17: În mock-urile cu variante pun `#varianta` în URL: capturile headless pe fiecare variantă ies dintr-o comandă.
- 2026-11-17: Alex: „mai aerisit”. Înseamnă mai puține lucruri vizibile deodată, nu mai puține drumuri; compactul și interactivitatea rămân.

- 2026-11-18: Un element care plutește (capsulă, raft) îl verific cu un script: coliziuni între straturi, text acoperit (Range.getClientRects), ținte < 44 px, nume accesibile. Clasele „doar în A” + „doar în B” pe același element îl ascund în ambele: folosește o clasă „nu în C”.

- 2026-11-18: Tipar din Chrome: umbrele cu blur mare ies ca dreptunghiuri închise (fără box-shadow la print); marginile @page taie fundalul, deci foi explicite de 210×297 mm cu @page margin 0 și fundal pe fiecare foaie. PDF → PNG: un script Swift cu PDFKit (fără pdftoppm pe Mac).

## Proiecte și referințe
- 2026-11-18: Oferte (D-073): șablonul `team/ioana/documente/oferta-sablon-v1.html`, 2 foi A4 (povestea / înțelegerea), Ana îl umple prin comentariile ANA. Brand implicit BEMORE LS, fundalul site-ului, lentila la final. Alex (v3b): fără „Pe scurt” în primul card și fără bandă neagră la total (acum sticlă deschisă cu margine Sora); v3d: materialele nu mai stau într-un card separat, ci în tabelul Investiția, ca rânduri „inclus · 0 EUR” sub rândul de care țin (Alex: „pachetul să pară cât mai bogat”); foaia 1 umplută cu componente mai mari la tipar, nu cu goluri.
- 2026-12-06: Oferte v2 (`oferta-sablon-v2.html`; v1 rămâne pentru ofertele vechi). Alex: „cam mult spațiu gol pe paginile din ofertă”. Regula: pagini PLINE, nu goale jos: litera 10.4 pt, foaia „plina” (strânsă) când are ≥4 blocuri, iar pe foile cu puțin conținut cardurile cresc (flex-grow, text la mijloc), nu golul de sub ultimul card. Piese: `.drum` (pași numerotați 2×2), `.variante` (formate cu preț alăturate). Generatorul Change Agility încearcă ARANJAMENTE în ordine și verifică numărul de pagini. Change Agility: cu costuri 3→2 pagini, fără costuri 2 pline.
- 2026-12-06: CAPCANĂ Chrome→PDF: fundalul dublu (`padding-box` + gradient `border-box`) cu colțuri rotunde iese uneori cu o linie peste conținut (totalul ofertei). La tipar: un singur fundal Sora + `::before` deschis, inset .6mm. Verific zoom 3× pe fiecare total. În zsh, `rm a-* b-*` fără potriviri nu șterge nimic: capturi vechi rămân în montaj.
- [Contact v1](project_contact-v1.md) — 2026-11-18: doar iconițe-link; Alex a ales capsula, numită „Contact” (D-072); review build T-042
- [Manual de brand BEMORE](project_manual-brand.md) — 2026-11-17: D-057 Sora = noul BEMORE; §7 lentila Despre; §8 portretul = lentila (D-060)
- 2026-11-18: Despre: Alex a ales A (orbita). v2.1 în `despre-compozitie-v2.html`: orbita vie, cărțile rotitoare înapoi, „Acum” cu textul lui. Aștept reacția; Mike construiește. v1 rămâne (D-063).
- [Design v2 și v3](project_design-v2.md) — 2026-11-17: D-054 Sora (font + paletă); v3.1 = 3 prime pagini; aștept alegerea
- [Culori v1](project_culori-v1.md) — 2026-11-17: diagnostic + A/B/C; înlocuit de design v2 (regulile de sens rămân)
- [Spațiu v2](project_spatial-v2.md) — prototipul curent; deschise: rândurile din Live, propoziția „pod”, test pe telefon
- [Direcții v1](project_directii-v1.md) — Dialog / Spațiu / Sistem viu; Alex a ales Spațiu
- [Descoperire v0](project_descoperire-v0.md) — logica UX rămâne; stilul A/B respins
- [Suport browsere sticlă](reference_browser-support-glass.md) — Safari nu suportă prefers-reduced-transparency

## Deschis
- Vezi `docs/intrebari-pentru-alex.md`.
- Profilul meu (`team/ioana/profil.md`, „calm”) și estetica din `vocea-alex` trebuie actualizate după feedback (T-006 la Maria; profilul, semnalat lui Tudor).

## Curs (materialul trainerului)
- 2026-11-17: Banca v2 (cerută de Alex: „UX mai bun, s-o navighez mai ușor”): listă compactă `<details>`, chipuri, căutare, „Azi în agendă” sus. Alex o folosește din timp (agenda) și live, în pauză, pe tabletă. Aștept reacția lui.
- 2026-11-17: Pentru capturi cu clicuri și viewport de tabletă/telefon din file://: `curs/teste/cdp.mjs` + `Emulation.setDeviceMetricsOverride`. Enter pe `<summary>` nu se simulează cu CDP fără `text`; testează cu click.
- 2026-11-17: Tokenii temei (`curs/tema/*.css`) nu se ating din stil; folosesc doar `--t-*` existente.
- 2026-11-17: Ecranele din sală au 4 feluri + pauza (`slide-tipuri-v1.md`): teorie ■ hârtie, exercițiu ▶ alb + panou de aur cu cronometru, reflecție ● navy + cerc, mesaj ▬ câmp teal centrat, pauză ‖ salvie. Tema `curs/tema/innersis.css` e a mea; BEMORE LS = copie cu alte valori. Aștept reacția lui Alex la primul Prezintă.
- 2026-11-17: Capcană: o clasă de fel pusă și pe ecran, și pe semnele mici (`fel-x`) cere selectori legați de `.ecran.fel-x`, altfel decorurile (::before/::after, padding) se scurg în UI.
- 2026-11-17: Marca „BEMORE Learning Studio” (D-061): text, jos în stânga pe ecrane (dreapta jos e a cronometrului), mai mare pe titluri/deschidere/închidere; `marca` în curs.yml, doar brand: bemore. Regulile: manual §9. Fără semn lângă: semnele spun felul ecranului.
- 2026-11-17: Înainte de capturi, verific cu un script coliziunile unui element fix pe TOATE ecranele cursului real (bounding boxes); ecranele prea pline (>30 cuvinte) ies din padding.
- 2026-11-17: Slide-urile Ive ale lui Alex: Helvetica Neue subțire, etichetă mică spațiată în teal, punct de aur la reflecție, liste 01/02 cu linii fine. Pe proiector: fără sticlă, fonturi de sistem.
- [Slide-uri Change Agility](project_slideuri-change-agility.md) — 2026-11-18…24: istoricul mock-urilor și capcanele SVG/headless
- 2026-11-22/24: REGULI ALEX pentru slide-uri (rezumat): Noapte DOAR pentru întrebări și mesaje cheie, knowledge pe Lumină; orice slide pe sticlă rotunjită peste gradient; nicio formă fără rol; schema arată MECANISMUL, nu doar rezultatul; „se completează” = infinit/buclă, nu Venn; lavandă = amenințare, albastru = oportunitate; mai puțin text decât propun (deck-ul lui final din `materiale/livrat-2026-11-23/` e modelul).
- 2026-11-24: NICIODATĂ aplicații cu interfață pe ecranul lui Alex (Keynote, open, osascript, `qlmanage -p`). Doar Chrome headless (cdp.mjs) sau `qlmanage -t`, în scratchpad.
- [Iconița Financial Growth](project_iconita-financial-growth.md) — 2026-11-25: final J2b; preferința lui: semn simplu, bold, contur blând, sticla ca MATERIAL al obiectului, nu capac
- 2026-11-25: Proces training (curs-nou-vizual.html): pas nou 7b „Lessons learned și flow-ul următor” (Elena, Daria), numerotat ca în curs-nou.md, fără renumerotare. Viewport 390 în CDP: adaug meta viewport din JS (pagina o primește de la site).
- 2026-11-25: How I Work (cum-lucram-mockup-v1.html + cum-lucram-capturi/): A Poveste (firul unei idei, 5 stații + „În lume”) / B Sistem (board viu: un card trece Backlog→Done și își schimbă stăpânul; flux în 6 noduri; organigramă). Pagina finală fără <script> (pagina-html.mjs), deci comutatorul e :target. Alex a ales C · Vasul; final în sigla/final/ (AppIcon.appiconset + straturi Icon Composer + README). Varianta mică (≤32 px reali): fără granulație, undă amplă, contur albastru 35 %.
- 2026-11-25: Favicon v1 (favicon-v1/, planșa): A Monograma (recomandat), B Lentila, C Orbita pe accent, D Sticlă peste culoare. Un singur rx="14" (în clipPath): imagini.mjs îl scoate o dată pentru touch-icon.
- 2026-11-25: Pagina procesului de training: 9b „Feedback către client” (Ana, Daria) + Ana în echipă. Grila .pasi (auto-fit 220 px) dă 4+2 la 1440 cu 6 carduri; verificat cu cdp.mjs (mobile:false la 390, pagina are meta viewport).
- 2026-11-25: Pagina de curs (T-052, pagina-curs-mockup-v1.html): o compoziție; planul de reinventare = obiectul din primul ecran, drumul zilei cu capsule „în plan”, ușa mini-cursului ca bandă. Capcană: pagina-html.mjs respinge „<script” și în comentarii; background-attachment:fixed dispare în capturile full-page.
- 2026-11-25: Prima sesiune (pagina-prima-sesiune-mockup-v1.html): familia Change Agility; foaia cu 5 întrebări = obiectul paginii, 9 <details> numerotate, butonul popovertarget="contact". Tokenii mock-ului au numele din temă (--text, --glass-read), ca Mike să șteargă doar blocul DOAR MOCK-UP. Capcană: „Pregătește-te” se rupe la cratimă în h1; nowrap pe cuvânt.
- 2026-11-25: FEEDBACK ALEX: „text cu link-uri, nu pare intuitiv” (elementele unei secțiuni). Ce se deschide = card/rând clicabil în întregime, cu semn clar („Deschide →”/săgeată în cerc) și eticheta tipului. elemente-sectiune-v1.html: A Cardul (recomandat), B Rândul-drum (pentru >4–5 elemente); generator scratchpad el/gen.mjs.
- [Mini-curs online](arhiva/project_mini-curs-online.md) — 2026-11-25 (arhivat: D-099 oprește cursul online): prototip Bun venit + Stația 1 (Drumul Danei), tiparul pentru stațiile următoare
- 2026-11-25: Diagrame Substack (schita-4-layers-v1/, gen.mjs): familia lui = fundal deschis, forme pline, sans bold, semnătura „Alexandru Molea”. Pe telefon imaginea de 1456 px se vede la ~358 px (×0,25): text ≥ 46 px în sursă. v2 (schita-4-layers-v2/) e în limbajul Wise Teams: crem, titluri bold, etichete spațiate, culori pe capabilitate (Delivery coral, Anticipation portocaliu, Flow teal, Trust indigo). Font Poppins, care nu e pe Mac: randez în Avenir Next până îl avem. Wordmark-ul „wise” nu-l redesenez. v3 (schita-4-layers-v3/): Drumul / Treptele / Harta pe axe. Alex a ales C · Vasul; final în sigla/final/ (AppIcon.appiconset + straturi Icon Composer + README). Varianta mică (≤32 px reali): fără granulație, undă amplă, contur albastru 35 %.
- 2026-11-25: LECȚIE (Alex a respins stiva și piramida: „contrazice metodologia, care zice că există o ordine”): imaginea unui model Wise urmează ORDINEA din metodologie (Container → Aligned → Flow+Trust → Delivering consistently → Anticipation → echipă emergentă), nu ierarhia din textul articolului. Înainte de schiță citesc metodologia, nu doar articolul.
- [Diagrame 4 Layers](project_diagrame-4-layers.md) — 2026-11-25: imaginea urmează ORDINEA din metodologia Wise, nu textul; ordinea se vede, nu se spune; ales A · Drumul
- 2026-11-25: Materialele clienților (rapoarte Wise Teams etc.) le citesc doar ca imagine, din scratchpad, apoi șterg randările; nici numele clientului, nici datele nu intră în repo sau memorie. Verificarea suprapunerilor: cutia textului din font-size (y−0,74·fs … +0,22·fs), nu getBBox (Avenir dă cutii prea înalte).
- 2026-11-25: Capcană CSS: `.fraza .f` (0,2,0) bate `button.f{all:unset;padding}` (0,1,1); la `all:unset` verifică specificitatea regulilor vechi.
- [Brand Wise Teams v1](project_brand-wise.md) — 2026-11-26: manual + 6 mock-up-uri, gen.mjs; culori aproximative, așteaptă deciziile lui Alex și ale Andreei
- 2026-11-26: Căutările web le fac doar după numele business-ului, nu după numele oamenilor (partenerul, clienții).
- [PDF Wise articol + postare](project_wise-pdf-postare.md) — 2026-11-26: gen-v2.mjs, capcane de tipar (@page, margini negative, aura SVG)
- 2026-11-26: REGULĂ ALEX (D-098): în majoritatea timpului lucrăm în imaginea BEMORE Learning Studio (brand-bemore). Când lucrăm pe Wise Teams: culorile și stilul Wise (team/ioana/documente/brand-wise/manual-wise-v1.html). Un material, un singur brand.
- [Curs online CA + Positive Unknown](project_curs-online-ca.md) — 2026-11-26: scheme culcate pe telefon, seek pentru capturi; aștept alegerea Lumină/Noapte

- 2026-11-26: LECȚIE (Alex: „nu respectă linia de design a slide-urilor”): linia Lumină/Noapte se aplică FIECĂRUI slide nou, chiar dacă subiectul pare „de seară” (meditație). Implicit Lumină ca deck-ul livrat (cer #80CAF1→#BED6F3→#AB9AE3 135°, titlu și capsulă bleumarin #0F1B43 sus, card alb 90 %); Noapte doar pentru mesajul cheie. Înainte de un slide nou mă uit în `materiale/<ultima livrare>/previzualizari/`. Pe alb, o lumină cu margine estompată dispare: margine plină ≥3:1 + halo separat.
- 2026-11-26: Capcană SVG: gradient pe o linie orizontală cu objectBoundingBox (înălțime 0) nu se desenează deloc; folosește gradientUnits="userSpaceOnUse".
- 2026-11-26: D-099 (Alex): renunțăm la cursul online în procesul de curs („nu are sens dacă nu fac video-uri”). După livrare facem doar materialul participantului (PDF, schemele din deck); în Producție intră planșe pentru sală și alte materiale tipărite (Matei, Ioana pe vizual). D-094 e înlocuită.
- [Postarea Change Agility](project_postare-change-agility.md) — 2026-11-27: og A/B; Alex a ales E1 Biletul; caruselul PDF (versoul biletului pe Noapte); capcana 2x în headless; 2026-12-02: W1–W3, apoi afișul P1–P3 (ștampila + incertitudinea; recomand P2)
- 2026-11-27: Butonul de email pe paginile de curs (buton-email-curs-v1.md/.html): A Două drumuri (email plin pentru publicul de organizații + WhatsApp gol + adresa ca text, pentru că mailto nu merge fără program de email) / B panoul Contact. Aștept Alex; T-058 la Mike.
- [T-056 Lighthouse](project_t056-lighthouse.md) — 2026-11-30: token `acum` pe portocaliu; 44 px doar la deget; verific un branch fără server (Fetch.requestPaused)
- [Alignment viu](project_alignment-viu.md) — 2026-12-02: rundele 1–7; lecții: liniile vii pe loc, nimic care călătorește („râma”); Alex a ales B „Ce rămâne după”
- 2026-12-02: Postarea Change Agility: Alex a ales P2 · Întrebarea (afiș în stilul previzualizării de pe site, întrebarea clientului pe Noapte, ștampila „Cel mai căutat subiect de soft skills al anului 2026”). LECȚIE: imaginea unui curs poartă tema (aici incertitudinea), nu doar numele; ștampila face încheierea de an fără trofeu; lui Alex îi place limbajul previzualizării de pe site.
- 2026-12-03: Aplicația Destinație (Mac): PRIVATĂ (D-105), lucrez doar în `.claude/agent-memory-local/tudor/aplicatie-destinatie/` (v0 + `v1-mockup/`). Alex vrea containerul (destinația mereu vizibilă), anul în 13 luni, firele profesional R1–R4 + personal P1–P4, „simplificat și esențializat”, fără sume. v1: roata și contorul „pași făcuți” se încarcă la deschidere; fiecare lună e un vas care se umple cu bifele; ecranul lunii = fosta pagină de decembrie a lui Tudor (harta arii × săptămâni, filtru pe owneri, stări), care îi plăcuse lui Alex pentru detaliu. Aștept reacția.
- 2026-12-03: Capcane: (1) granulația SVG (feTurbulence + blend) pe un ecran întreg, neacoperit, blochează Page.captureScreenshot; pun `perl -e 'alarm 60; exec @ARGV'` pe node (pe Mac nu există `timeout`). (2) O clasă pe `body` cu același nume ca o componentă (`.sim{display:none}`) ascunde toată pagina: numele de stare pe body trebuie să fie unice.
- 2026-12-03: Roata Destinației, runda 2 (Alex: „îmi place ideea că se completează, dar arată cam ciudat”): A roata simplificată (8 segmente subțiri egale, capete drepte, o familie de albastru, centrul doar cu contorul; recomandată), B 8 coloane care cresc, C drumul care urcă spre destinație. LECȚIE: arcele scurte și groase cu capete rotunde și golurile dintre ele se citesc ca bucăți răzlețe, nu ca întreg; maroul pe firul personal e greu. Widget-ul a ieșit (Alex: nu e nevoie).
- 2026-12-03: Drumul (C) cu cele două fire: C2 două benzi paralele / C3 urma pașilor (albastru deasupra, coral dedesubt) + jaloane cu nume (romb = reper profesional, cerc = pas personal); recomand C3. Personalul e acum coral #E9805F (textul #A84A33), nu maro. LECȚIE: un drum pe axa calendarului înghesuie primele luni în porțiunea plată; poziția pe drum = progres, data merge la hover. Etichetele pe drum: verific cu captura coliziunile cu marcajul de calendar.
- 2026-12-03: Destinația v2, ALEGEREA LUI ALEX: fraza + 2 inele care se completează (Profesional albastru, Personal coral #E9805F) + 8 bare mari pe fire (R1–R4, P1–P4), totul pe un ecran, fără drum (C2 abandonat), fără widget. Ce a respins: elementele mici „ca o legendă”; vrea bare/cercuri mari, cu prezență. Mock: folderul privat, `?roata=v2`.
- 2026-12-03: Sigla Destinației (privat, `agent-memory-local/tudor/aplicatie-destinatie/sigla/`, gen.mjs): A Inelele (recomandat) / B Firele (2 tuburi) / C Vasul (lentila care se umple). Squircle macOS 26 = superelipsă n≈5, 824 px în 1024. LECȚIE: două capsule bicolore verticale se citesc ca pastile; la 16 px rămân doar 2 forme și 2 culori, sticla dispare. Alex a ales C · Vasul; final în sigla/final/ (AppIcon.appiconset + straturi Icon Composer + README). Varianta mică (≤32 px reali): fără granulație, undă amplă, contur albastru 35 %.
- 2026-12-03: D-107 (Alex): tot ce creăm e în culorile BEMORE, pe Lumină; fără bleumarin închis, niciodată, cu excepția slide-urilor de curs „Noapte” pentru întrebări și mesaje cheie, care rămân. Paginile nu au mod întunecat (`color-scheme: light`). Regula: brand-bemore, punctul 8.
- [Pagina Wise Teams](project_wise-teams-pagina.md) — 2026-12-03: T-066 varianta scurtă; ÎNAINTE DE ORICE WISE: regulile din iCloud The-Wise-proiect/00-Instructiuni (fără ·, fără bile)
- [Destinația v3 fără Trello](project_destinatie-v3.md) — 2026-12-04: unde suntem, ideile, fișa agentului; 2026-12-06: departamentele = a doua față a ecranului Echipa
- 2026-12-06: Destinație, Luna: rândul „Făcute” (spec `team/ioana/documente/destinatie-facute-v1.md`, Mike construiește). Alex: „să fie puțin mai motivant… să le văd cu un văzut frumos. Să se mute.” Decis: ultimul rând al hărții, bifă rotundă C.pro (pecete) diferită de pătratul-buton din „Azi”, text netăiat, licăr piersică la aterizare; mișcarea se amână până rândul e pe ecran (altfel se consumă unde Alex nu se uită); la deschidere nimic nu zboară. Deschis: săptămâna din plan vs săptămâna în care s-a terminat (`gata_la`).
- 2026-12-07: „Ce învăț” (I-036, `team/ioana/documente/ce-invat/mockup-v1.html` + .md): A Firul / B Raftul (recomandat: cotoare de sticlă pe luni, ideea apare sub raft la hover) / C Busola (o temă → o recomandare). Fișa = popover cu „Merită dacă / Poți sări dacă”. Câmpurile pentru Drive sunt în .md. Aștept alegerea lui Alex. Capcane: cratima din „ți-l”/„le-a numit-o” rupe rândul (nowrap pe toată expresia); un rând care derulează să pornească de la capăt pe telefon = `direction:rtl` pe container + `direction:ltr;width:max-content` pe conținut; Mac-ul e în mod întunecat, deci orice captură headless e deja test de dark mode (verifică `matchMedia`).
