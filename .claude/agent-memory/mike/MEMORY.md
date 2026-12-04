# Memoria lui Mike (Developer)

> **Regula datelor (de la 2026-11-15):** fiecare intrare nouă începe cu data adăugării, `AAAA-LL-ZZ:`. Intrările de mai jos fără dată au fost adăugate pe 2026-11-15.

Păstrează sub 150 de rânduri. Comprimă când crește. Fapte, nu povești.

## Despre Alex
- Coach, fondator, implicat în BEMORE, Wise Teams, LIFT, Innersis.
- Vrea: site personal ușor de navigat și de actualizat, carte, tool-uri de dezvoltare personală, rezervare de sesiuni de coaching.
- Lucrează în română. Vrea navigare pe limba utilizatorului: „Ai nevoie de X? Mergi aici.”
- Detalii de profil și voce: skill-ul `vocea-alex`.

## Preferințe confirmate
- (încă niciuna; adaugă după feedbackul lui Alex)

## Ce a mers / ce nu
- 2026-11-15: verificarea prețurilor pe surse oficiale a schimbat recomandarea (Vercel Hobby e necomercial). Merită făcută mereu.
- 2026-11-15: T-017 site v1: commit-urile lui Tudor (`git add -A` + push automat) pot lua fișiere neterminate din arborele comun și le fac publice. Scrie din prima doar conținut sigur de public, chiar și în lucru.
- 2026-11-15: Browserul integrat randează 3D la câteva cadre/s; screenshot-urile rămân în urmă. Verifică starea cu JS (clase, opacitate, dreptunghiuri), nu doar din imagine. `qlmanage -t` + `sips` fac PNG din SVG (imaginea OG), fără dependențe.
- 2026-11-15: pagina oficială a prețurilor tace despre uz comercial; textul decisiv e în acordurile de abonare (Netlify = PDF ilegibil prin WebFetch). Marchează „neverificat”, nu presupune. Verificarea generatorului propusă ca modul separat, testat pe copie în /tmp (scripts/ interzis în rutină).

- 2026-11-17: când un coleg lucrează în paralel la nume (Ioana, culori-v1.md), verifică-i fișierul înainte de primul nume ales; altfel redenumești de două ori.
- 2026-11-17: în file:// fiecare încărcare are altă origine (Chrome). Testează mereu și refresh-ul, nu doar drumul fericit. Chrome se poate comanda prin DevTools cu Node 24 (WebSocket global), fără dependențe: `curs/teste/cdp.mjs`.
- 2026-11-17: T-024: capturile WebGL din browserul integrat sunt nesigure; Chrome headless prin `curs/teste/cdp.mjs` (Emulation.setDeviceMetricsOverride, setScriptExecutionDisabled, setEmulatedMedia) dă capturi și verificări corecte la orice lățime. Pe fundal luminos: fără AdditiveBlending, fără transmission, NoToneMapping (ACES spală pastelurile).
- 2026-11-17: Obiecte 3D pe fundal luminos: culoarea se pierde din lumină și mediu prea puternice și din ceață fixă (pe telefon camera e mai departe). Verifică cu testul din manualul BEMORE §7: contur, culoare proprie, umbră. Chrome headless pe Mac randează pe GPU-ul real (ANGLE Metal), deci capturile sunt fidele; panoul browserului integrat nu prinde canvasul WebGL.
- 2026-11-17: Alex extinde cerințele în timpul lucrului (D-056, D-057, D-058 în aceeași sarcină). Fă configurabil ce e probabil să se schimbe (vizibil, fonturi, semnătură), nu valori fixe.
- 2026-11-17: panoul de control: cere „mapează statusurile, nu inventa” → clasific doar după coloana Status, iar ce scrie în textul taskului („după ce Alex…”) îl raportez lui Tudor, nu-l parsez.
- 2026-11-17: formele scenei (planșa Ioanei, design-v3 `SH`) stau în DOUĂ locuri care trebuie ținute la fel: `build` în site/src/scena.js și `SHAPES` în site/build.mjs. Testează cu toate secțiunile vizibile într-o copie (rsync în scratchpad + sed vizibil:true), nu doar cu ce e live: abia acolo apar suprapunerile. Ioana poate trimite specificații în timpul lucrului (lentila): lasă loc unei forme provizorii ușor de înlocuit.
- 2026-11-17: poza de pe Despre: forma se alege din content/despre.md (`poza_forma: lentila` + `poza`). Decupajele le fac ca fișiere noi cu sips (`-c H W --cropOffset Y X`). sips păstrează un EXIF mic: îl scot cu un script Python care lasă doar profilul ICC (APP2).

- 2026-11-18: când o funcție nouă schimbă exemplul comun al testelor, multe așteptări vechi se mută (totaluri, id-uri). Pune funcția nouă în teste separate (copie modificată) și lasă exemplul cât mai stabil.

- 2026-11-18: Alex gândește în fluxuri (Masa → Biblioteca → Agenda). Înainte să construiesc o vedere nouă, întreb unde stă ea în flux și ce e „panoul de control”; altfel reconstruiesc aceeași zi.

- 2026-11-18: D-063 Despre (Orbita drumului): pe paginile interioare CSP-ul are style-src 'self', deci fără atribute style=. Pozițiile calculate la build (orbita) merg ca CSS generat, lipit la finalul site.css. Clasele noi le scopez sub clasa paginii (.despre): `.who` și `.lead` existau deja pe prima pagină cu alt sens și îmi stricau capul paginii.
- 2026-11-18: compar cu mostra Ioanei randând template-ul ei separat (lățimea fixă, Chrome headless, animațiile oprite în același moment cu getAnimations), apoi măsor în pixeli (zgomot, înălțimi) în loc să judec după ochi. Fără PIL pe Mac: canvas în Chrome.

- 2026-11-18: review Ioana pe Despre, WCAG 2.2.2 e blocant: nimic decorativ nu se mișcă singur la nesfârșit (lumina orbitei = o trecere de 4,5 s, pornită când intră în ecran; haloul respiră doar la hover). Întreabă din prima: „se oprește singur în 5 s?”.
- 2026-11-18: Despre v2 (orbita în jurul lentilei): pe site clasele globale `.hero`, `.st`, `.lead` sunt nescopate (prima pagină, Live); în pagini noi folosesc alte nume (`.prim`, `.pt`). Valorile per element (unghi, culoare, întârziere) merg ca CSS generat pe clase, nu style=. checkUsage din tema.mjs trebuie să vadă și CSS-ul generat. Testez etichetele cu dreptunghiuri (getBoundingClientRect) la 320/360/375/761/1440, inclusiv cu fiecare punct apăsat: starea apăsată lărgește eticheta și abia acolo ieșea din card.
- 2026-11-18: Alex vrea mișcare continuă (cărțile, lumina orbitei) și NU vrea butonul „Oprește mișcarea” (scos în aceeași zi). Doar prefers-reduced-motion oprește mișcarea; riscul WCAG 2.2.2 îl raportez, decizia e a lui. Fundalurile decorative: pete radial `closest-side` care se sting înainte de marginea zonei, altfel se văd dungi tăiate („ca nuca în perete”).

- 2026-11-18: o pagină HTML din repo (fragment cu <style>, ca un artifact) devine pagină de site fără copie: site/pagina-html.mjs prefixează clasele (pr-), închide stilul sub main.proces, transformă style= în clase !important. Elementele unei secțiuni: `elemente` în categorii.yml. A face Innovations vizibil pornea „Desfă inovația” din centru: l-am oprit cu in_centru.vizibil: false (efect secundar ascuns, verifică-l mereu). Portul 4399 e ocupat local; folosesc 4517.
- 2026-11-18: Contactul (capsula, propunerea A): popover nativ + `autofocus` pe „Închide” dau focus în panou și înapoi pe capsulă fără JS. Datele private (email, WhatsApp) vin doar din variabile de mediu cu nume fixe în cod (CONTACT_EMAIL, CONTACT_WHATSAPP), niciodată din numele scrise în content: altfel site.yml ar putea publica orice secret. Valorile de exemplu din repo trebuie să treacă hook-ul: `@example.com` e permis, `@exemplu.ro` nu. `body.page > :not(.bg)` pune position:relative pe orice copil direct al body: elementele fixe noi au nevoie de regulă proprie.

- 2026-11-19: bug „Prezintă” din Bibliotecă: rândul grid avea 5 copii și 4 coloane, iar butonul cădea în coloana de 1.2rem. Când adaug un copil într-un rând grid, verific numărul de coloane și în media query-uri; testez cu getBoundingClientRect la 320–1440.
- 2026-11-19: Alex lucrează în editor în timp ce agenții scriu fișiere pe disc. Orice vedere din editor trebuie să citească starea de pe disc (rebuild la refresh, fișa recitită), nu doar ce a scris editorul.

- 2026-11-20: în editor-client.js, orice buton cu clasa `.ed-btn` e prins de handler-ul global (capture + stopPropagation) și deschide editorul de ecran. Butoanele noi primesc clasă proprie. Esc în dialog: preventDefault pe keydown (al doilea Esc fără activare nu mai e anulabil în Chrome). Textul `editor-client` nu are voie să apară în masa.js (testul offline îl caută).

- 2026-11-20: biblioteca core: testele cu două cursuri au nevoie de forma reală (`<tmp>/cursuri/a`, `<tmp>/biblioteca`), iar detectarea automată a core-ului merge doar sub `cursuri/`: altfel `../../biblioteca` dintr-un tmp ar ieși în foldere străine. Numele variabilelor din editor.mjs se ciocnesc ușor cu importurile (amprenta): aliasuri.

- 2026-11-20: harvest de obiective: un fixture comun importat dintr-un `*.test.mjs` rulează testele acelui fișier (node:test). Fixture-urile comune stau în module separate (`teste/obiective-exemplu.mjs`). Când migrez date ale colegilor (harvest.yml), verific mtime-ul chiar atunci, fac copie în .editor-istoric și compar YAML-ul înainte/după fără câmpul schimbat.
- 2026-11-20: un element nou deasupra unei liste împinge ținte de tragere din fereastra testelor Chrome (chrome-fisa, 1200 px). Rulez toate suitele Chrome, nu doar pe a mea. Tabul de terminal al lui Alex (c1) nu îl pot opri; repornirea editorului o cer lui Tudor.
- 2026-11-20: o țintă de tragere care apare abia la începutul tragerii mută layout-ul sub cursor (și coordonatele testelor). Țintă fără mutare: contur/outline pe zona existentă. Testele de tragere au nevoie de ambele capete în fereastră: mărește înălțimea emulată.

- 2026-11-25: favicon: qlmanage -t pune fundal alb (fără transparență); `sips -s format png -z 32 32 x.svg` randează SVG-ul cu colțuri transparente. Pe macOS nou, qlmanage refă og.png cu alți octeți (doar textul): dacă intrările nu s-au schimbat, restaurez og.png din git.
- 2026-11-25: pagini din repo (T-052, Change Agility): citestePagina respinge `<script>` chiar și în comentariile CSS; `<title>` din fișier suprascria în tăcere `titlu` din categorii.yml (acum e doar titlul din tab). Butonul global „Oprește mișcarea” nu mai există (D-071): o cerere care îl pomenește o verific în decizii înainte să construiesc.
- 2026-11-25: pagina prima sesiune (Coaching): un buton de contact într-o pagină din repo ia textul din site.yml prin `data-contact="<cheie>"` (contactButtons în build.mjs). În cdp.mjs, `key(p,'Enter')` nu trimite text și nu deschide <summary>: trimit keyDown cu text '\r'. Verific portul cu lsof înainte de serve.mjs.
- 2026-11-25: rândul-drum (elementele secțiunilor): mock-up-ul Ioanei are o singură treaptă (760 px); la 320 px coloana textului rămâne ~110 px, deci testez întâi cel mai îngust ecran. Clasa `.lead` globală (scena) ascunde `<p class="lead">` din panoul de pe prima pagină de la T-024: nu o refolosi. Pe pagini `.wrap a:not(.btn)` colorează orice link: rândurile-link au nevoie de `ul.rows a.rb` (specificitate mai mare).

- 2026-11-26: Lighthouse (T-034): rulează de 3 ori și ia mediana; prima rulare la rece a dat 75 pe prima pagină, următoarele 100. Pentru A/B local folosește un server cu gzip (serve.mjs nu comprimă, iar three.js necomprimat dă scoruri false). cdp.mjs nu-și închide Chrome-ul: cu `process.exit` fără `b.close()`, următorul `launch` pe același port se leagă de Chrome-ul vechi, cu cache vechi. Schimb portul sau închid.
- 2026-11-26: o țintă de 44 px fără să se miște nimic: `padding:14px 0; margin:-14px 0` (+ `position:relative` dacă un titlu de dedesubt o acoperă). Dovada: capturi PNG identice main/PR (prefers-reduced-motion, ?nogl) și aceleași dimensiuni. `min-height` pe rânduri lipite unul de altul schimbă compoziția: acolo decide Ioana.

- 2026-11-27: verificarea „gata pentru LinkedIn”: crawler pe href/src (nu pe content= din meta, dă 404 false), meta-urile din HTML-ul servit, `openssl x509 -text` pentru SAN-ul certificatului, `gh api repos/…/pages` pentru starea domeniului, Lighthouse cu `npx -y lighthouse@12.8.2` + CHROME_PATH (headless). Fundalul `.bg` e fixed: în capturile full-page (captureBeyondViewport) pare tăiat, nu e bug. Când arborele comun e plin de fișierele colegilor, lucrez într-un `git worktree` în scratchpad, cu `node_modules` legat simbolic, și doar căi absolute (un `cd` eșuat în lanț lasă comenzile în alt folder).

- 2026-11-27: paginile de curs (D-101/D-102): Tudor a schimbat brief-ul de 3 ori în aceeași sarcină (imaginea CA pusă pe pauză, partea 2, butoanele inversate). Când 4–5 pagini au același șablon, le generez dintr-un script cu date în scratchpad (nu în repo): o schimbare pe toate devine un regex. PREFERINȚĂ ALEX: pe paginile de curs WhatsApp e butonul plin, emailul cel gol (secundar).
- 2026-11-27: `<title>`/descrierea cu `&amp;` dintr-o pagină din repo se escapau de două ori (pagina-html.mjs le decodează acum). În emulare mobilă, un cuvânt lung dintr-un h1 lărgește tot viewport-ul fără ca vreun dreptunghi să iasă: caut `scrollWidth > clientWidth` pe fiecare element. `sips --cropOffset` pe PNG-uri mari a tăiat din alt loc: capturi de primul ecran direct prin CDP. Pagini cu „[DE CONFIRMAT” nu se publică decât cu PREVIZUALIZARE=1.
- 2026-12-03: aplicația Destinație (apps/destinatie/): proiect Xcode scris de mână cu PBXFileSystemSynchronizedRootGroup (objectVersion 77), fără xcodegen; xcodebuild îl construiește direct. Capturi: `screencapture` n-are voie la ecran, iar `cacheDisplay` pierde textul SwiftUI; merge `app_screenshot` din computer-use (cere acordul o dată). Fonturile woff2 se încarcă cu CoreText; subsetul latin-ext (ă, ș, ț) se leagă prin kCTFontCascadeListAttribute. JSONEncoder nu păstrează ordinea cheilor: `.sortedKeys`. Aplicația forțează modul luminos (altfel sticla iese gri). Când testez scrierea în datele private ale lui Alex, fac copie și restaurez imediat.

- 2026-12-03: iconița aplicației Destinație: Assets.xcassets în folderul sincronizat (PBXFileSystemSynchronizedRootGroup îl ia singur) + ASSETCATALOG_COMPILER_APPICON_NAME. Fișierele `@2x.png` din repo blochează hook-ul de push (regex-ul de email): le redenumesc `-2x.png` în Contents.json. actool pe macOS 26 pune în AppIcon.icns doar mărimile mici; 1024 stă în Assets.car (`xcrun assetutil --info`). `screencapture -l <id>` merge acum; id-ul ferestrei din CGWindowListCopyWindowInfo (swift), Get Info deschis prin osascript.

- 2026-12-04: Destinație, direcția lui Alex: cu Remote Control (Mac blocat) nu merge nicio captură de sistem (screencapture -l, ScreenCaptureKit, computer-use request_access: ecran negru/refuz). Am adăugat `Destinatie --captura <png>` (ImageRenderer, 1440×860 @2x, fonturile reale): merge mereu, fără permisiuni și fără să fure focusul. Pe ecranul Destinație bugetul vertical e strâns (planșa 860): orice rând nou se plătește din spațieri; măsor din captură cât rămâne sub cardul lui Tudor. Textul lui Alex nu intră în date-exemplu (repo public): text fictiv pe aceeași temă.

- 2026-12-04: Destinație, ecranul Echipa (D-109): datele echipei se citesc direct din repo (tabelul „## Roluri” + mermaid din ECHIPA.md, scorecard-urile), repo găsit urcând din folderul de date până la ECHIPA.md. Regulile de așezare le scot din date (legat de ALEX în mermaid = lângă Alex; săgeată spre ≥2 colegi = șef), nu din nume fixe: Victor → Maria făcea din Victor „șef”. SwiftUI în ImageRenderer: `layoutPriority` pe text strivea cifra pe verticală; cifra cu `.fixedSize()`. `--captura … --ecran echipa` ține planșa în 860.

- 2026-12-04: Destinație, fișa agentului (D-112): când Ioana dă un parser de probă (parse.mjs), îl portez 1:1 (NSRegularExpression cu aceleași tipare) și adaug un `--fise-cifre` care se compară cu el în aceeași secundă (fișierele cresc în timpul zilei: Ioana 104 → 105). În ImageRenderer ScrollView și TextField nu se desenează: env `inCaptura` + Color.clear.overlay(...).clipped() în loc. `ViewThatFits` cu ForEach cere id-uri unice (crash „child view IDs must be unique”, iar captura iese fără eroare în exit code: caut „Fatal” în stderr). Randez toți agenții într-un montaj (script Swift cu NSImage), nu doar cazurile din brief.

- 2026-12-04: Destinație v3 (T-073, pașii 1–4): conectorul Trello salvează singur rezultatele mari într-un fișier (tool-results): îl copiez direct în folderul privat și lucrez pe el cu scripturi, nu în context. `list_by_board` cu filter all aduce și arhivatele, dar fără comentarii: comentariile și mutările vin din `trelloReadBoard list_activity` (COMMENT, MOVE_CARD), paginat. Toate comentariile sunt din contul lui Alex, deci autorul e euristic (data în față = agent). Migrarea o dovedesc cu același build pe copia veche și pe cea nouă: capturi identice octet cu octet + `--fise-cifre`. `dest` refuză un folder nemigrat (cu `pasi[]`): așa nu ating din greșeală datele live până la trecere.

## Fișiere de memorie
- [Stack și găzduire](project_stack-hosting.md) — GitHub Pages (D-036–D-038), CNAME ignorat la Actions; fapte Netlify/Cloudflare/Vercel
- [Generatorul paginii echipei](generator-echipa.md) — Mike îl deține; puncte fragile tăcute; 2026-11-17: panoul de control, maparea statusurilor
- [Generatorul de curs](project_generator-curs.md) — 2026-11-17: curs/ v1.2, Prezintă; 2026-11-18: pauze fixe/blocuri, Masa (masa.yml); 2026-11-19: fișa piesei, rebuild la refresh; 2026-11-20: tipul challenge, fișa editabilă, biblioteca core, harvest de obiective, obiectivul blocului
- [Tema: culori, gradient, fonturi](project_tema-culori.md) — 2026-11-17: content/tema.yml → CSS, scenă, OG, contrast la build; branding BEMORE (D-057)

## Deschis
- Vezi `docs/intrebari-pentru-alex.md`.

- 2026-11-24: formatul fișei de piesă se schimbă des (D-077 → D-078 → D-086). Textul șablonului stă în `sablonFisa` (curs/lib/fisa.mjs), dar e repetat în teste (fisa.test.mjs: lista secțiunilor + regex la piesa nouă; chrome-fisa.mjs), editor-client.js (etichete) și README. La o schimbare, `grep -rn "D-0xx"` pe curs/ prinde tot.
- 2026-12-01: T-062: pentru pointer:coarse în Chrome headless, Emulation.setTouchEmulationEnabled({enabled:true,maxTouchPoints:5}); cu mouse trimit doar {enabled:false} (maxTouchPoints 0 dă eroare). Un PR vechi primește memoria/scorecard-ul în raport, nu pe branch (conflicte). Imaginile pentru comentariul de PR le comit pe branch și le leg prin raw.githubusercontent.com/<sha>/… (gh nu poate încărca imagini). Comenzile git le dau simplu, din worktree (lanțurile complexe sunt refuzate de izolare).
