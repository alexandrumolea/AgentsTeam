# Site-ul (alexandrumolea.com)

Build static, fără framework: `build.mjs` citește `content/`, `docs/taskuri.md` și istoricul git și scrie site-ul în `site/dist`.

```
cd site
npm ci            # o singură dată
npm run build     # construiește site/dist
npm run serve     # http://localhost:4321/
```

Conținutul (texte, categorii, business-uri) se schimbă în `content/`, nu aici.

## Cum faci o secțiune vizibilă

`vizibil: true` în `content/categorii.yml`. O singură linie de schimbat (D-056).
A treia valoare, `vizibil: previzualizare`, arată secțiunea doar în previzualizare (`PREVIZUALIZARE=1`); la publicare se comportă ca `false`. Așa a stat Real Time Insights până la aprobarea lui Alex (2026-12-11); acum e `true`.
O secțiune cu `vizibil: false` nu apare nicăieri: meniu, legendă, scena 3D, pagină, sitemap, `api/continut.json`, linkurile din alte pagini. Adresa ei duce la prima pagină. Cât timp Live e ascuns, nici luminițele echipei și nici `api/live.json` nu se publică; `live/echipa/` rămâne generată, nelegată din meniu.
Scena se adaptează singură: cu cel mult 3 obiecte, orbita se strânge și obiectele cresc. „Desfă inovația” (obiectul din centru, `in_centru` din `content/site.yml`) apare doar când Innovations e vizibil; altfel, în centru stă punctul paletei. Cu `in_centru.vizibil: false` rămâne ascuns și când Innovations e vizibil (așa e din 2026-11-18).

## Cum pui un element într-o secțiune (ex.: Innovations)

În `content/categorii.yml`, la secțiune, lista `elemente`: `titlu`, `fraza` și fie `link: https://…`, fie `pagina` + `slug`.
Fiecare element apare ca un **rând-drum** (varianta B din `team/ioana/documente/elemente-sectiune-v1.html`, aleasă de Alex pe 2026-11-25): tot rândul e un singur link, pe pagina secțiunii și în panoul de pe prima pagină. Două câmpuri opționale:
- `tip`: eticheta din fața frazei (ex.: `"Workshop · 4 sau 6 ore"`, `"Ghid"`, `"Proces"`). Fără ea, rândul arată doar fraza.
- `simbol`: desenul din stânga: `workshop` (inel), `ghid` (foaie), `proces` (puncte pe linie), `aplicatie` (telefon), `atelier`. Fără el, rândul începe cu titlul. Un nume necunoscut oprește build-ul. Desenele noi se adaugă în `SIMBOL` din `site/build.mjs`.
În panoul de pe prima pagină, o secțiune cu elemente nu mai are butonul „Deschide pagina →” (rândul duce deja acolo); fără elemente, butonul rămâne.
Cu `pagina` (un fișier `.html` din repo, ca `docs/procese/curs-nou-vizual.html`), build-ul publică pagina la `<secțiune>/<slug>/`, cu antetul și subsolul site-ului. **Sursa e una singură:** editezi fișierul din repo, iar site-ul îl preia la următorul build.
Ce face build-ul cu pagina (`site/pagina-html.mjs`): scoate `<title>`, `<meta>` și `<link>` (fonturile de pe Google Fonts; site-ul are Sora și Inter Tight locale), prefixează clasele cu `pr-`, închide stilul sub `main.proces` și transformă `style="…"` în clase (CSP-ul are `style-src 'self'`). Stilul ajunge în `assets/pagini/<slug>.css`.
Build-ul se oprește dacă pagina are `<script>` (chiar și scris într-un comentariu), `@import` sau resurse de pe alt site. `@keyframes` sunt permise și primesc și ele prefixul `pr-`.
`<title>` din fișier devine titlul din tab-ul browserului, iar `<meta name="description">` descrierea paginii; `titlu` din `categorii.yml` rămâne textul din listă. `cadru: false` (în `categorii.yml`) scoate cardul de sticlă al site-ului din jurul paginii, pentru paginile care își aduc singure sticla.
Butonul WhatsApp: `<a href="#whatsapp" data-whatsapp="mesajul pregătit">…</a>`. Build-ul pune linkul `https://wa.me/<număr>?text=<mesaj>` din secretul `CONTACT_WHATSAPP`, același ca în capsula Contact; numărul nu se scrie în repo. Fără secret (build local), butonul lipsește, cu un avertisment.

Butonul de email (T-058, varianta A a Ioanei): `<a href="#email" data-email="primul rând al mesajului" data-subiect="subiectul">Trimite-mi un email</a>`. Fără rândul „Sau scrie direct la” (Alex, 2026-12-04: „nu are sens, pentru că ai buton de e-mail”); build-ul încă știe `data-email-adresa`, dar nu-l mai folosim. Linkul devine `mailto:<adresă>?subject=…&body=…` (spațiile ca `%20`), din secretul `CONTACT_EMAIL`, același ca în capsula Contact; adresa nu se scrie în repo. Fără secret, butonul lipsește, cu un avertisment. Pe paginile de curs, WhatsApp e butonul plin (principal), iar emailul butonul gol, secundar (Alex, 2026-11-27).

## Cum pui un workshop în Latest Workshops

Șablonul e pagina Change Agility (`content/workshops/change-agility.html`, mock-up-ul Ioanei, T-052). Pentru un workshop nou: copiezi fișierul în `content/workshops/<slug>.html`, schimbi textul, rândurile planului și numele cursului din butoanele de email (`data-email`, `data-subiect`) și WhatsApp, apoi adaugi un rând în `content/categorii.yml` → `speaking` → `elemente` (`titlu`, `fraza`, `slug`, `pagina`, `cadru: false`). Pagina apare la `workshops/<slug>/`. Pentru previzualizarea linkului pe LinkedIn, pune o imagine de 1200×630 (PNG sau JPEG, sub 5 MB) în `site/static/previzualizari/<slug>.png` și adaugă la element `imagine_linkedin: previzualizari/<slug>.png` (opțional `imagine_linkedin_alt`). Build-ul verifică fișierul și dimensiunea; fără câmp, pagina folosește `og.png`.
Imaginea se face dintr-o comandă, din textele paginii (titlul, subtitlul și „Pleci acasă cu”), în stilul variantei A a Ioanei: `cd site && npm run build && node previzualizare.mjs <slug>` (opțional `--titlu "…"` sau `--sub "…"`, doar pentru imagine, când titlul e prea lung). Schimbi subtitlul în pagină, rulezi din nou comanda, iar imaginea e la zi. Randarea e în Chrome headless, fără ferestre.

Un serviciu de coaching (ex. Alignment, D-102) folosește același șablon, cu fișierul în `content/coaching/<slug>.html` și rândul în `categorii.yml` → `coaching` → `elemente`.

**Când muți o pagină în altă secțiune** (adresa ei se schimbă), adaugă la rând `adresa_veche: <secțiunea-veche>/<slug>` (ex. `innovations/alignment`). Build-ul scrie acolo o pagină care trimite mai departe spre adresa nouă (meta refresh + canonical), ca linkurile vechi de pe LinkedIn să nu se rupă. Alignment și Wise Teams au trecut așa din Innovations în Coaching (2026-12-17).

## Paginile din subsol (ex. Confidențialitate)

Un fișier Markdown în `content/pagini/<slug>.md` devine pagina `/<slug>/`. În antet: `titlu`, `descriere`, `subsol: "textul linkului din subsol"` și, opțional, `in_contact: "text"` (un link mic în panoul Contact, care apare și pe prima pagină, unde nu e subsol). Ce trebuie completat stă într-un singur loc, `completari`, iar textul le folosește ca `{{nume}}`.
O pagină în care a rămas `[DE CONFIRMAT` nu se publică (nici linkurile spre ea), cu un avertisment. Ca s-o vezi totuși local: `PREVIZUALIZARE=1 npm run build`.

## Real Time Insights (D-123): cum adaugi o carte sau un curs

Un fișier nou pe sursă: `content/real-time-insights/<slug>.md` (doar antet YAML). Slug-ul devine adresa fișei: `/real-time-insights/<slug>/`. Exemplul complet, cu comentarii: `perform-under-pressure.md`.

- **Trebuie:** `titlu`, `tip` (`carte`, `curs` sau `conversatie`), `autor` (sau cine ține cursul), `tema` (un `slug` din `content/teme.yml`), `data` (`AAAA-LL-ZZ`, când ai terminat; pentru „acum”, când ai început), `ideea` (ideea principală, o frază, până la ~120 de caractere; la o intrare `acum` poate lipsi).
- **Opțional:** `idei` (toate ideile sursei, fiecare cu `titlu`, `ideea`, `cum_aplic`; fără limită), `esenta` (`titlu`, `pasi`, `pe_scurt`), `intrebari` (`titlu`, `lista`), `merita`, `poti_sari`, `durata`, `link` (https), `descriere` (o propoziție scurtă, sub fraza de pe fir, cu text mic și gri; dacă există, e și descrierea paginii fișei), `link_fir` (textul scurt al linkului de pe fir, în locul titlului; util când `ideea` e chiar titlul).
- **`acum: 40`** (procentul, 1–99) marchează cartea sau cursul în lucru: urcă primul pe fir și apare în capsula „Acum citesc” de pe prima pagină. Cel mult o intrare are `acum`. Când termini, scoți `acum` și pui `data` de final. Fără nicio intrare `acum`, capsula arată „Ultima: …”.
- **`aprobat: 2026-12-07`** (data aprobării lui Alex) e ce o publică. Fără `aprobat`, intrarea apare doar în previzualizare, marcată „Ciornă”. Build-ul se oprește dacă secțiunea e vizibilă și nu are nicio intrare aprobată.
- **Temă nouă:** o linie în `content/teme.yml` (`slug`, `nume`, două culori din paletă). Temele apar pe pagină doar dacă au intrări; filtrele apar de la 2 teme (sau 2 tipuri) în sus.
- **Coperta (doar la cărți):** `node coperta.mjs <poza> <slug>` (din `site/`) face `content/real-time-insights/<slug>.jpg`: 2:3, 400 × 600, sub 60 KB, fără metadate (EXIF). Fără copertă, se desenează una din titlu și autor. Imagini de pe alte site-uri nu se încarcă (CSP).
- **Textele fixe** (etichete, butoane, mesajul de final) sunt în `content/categorii.yml`, la secțiunea `insights`, sub `texte`.
- **Un curs pe module** (D-130; fișa v4 a Ioanei, aprobată de Alex pe 2026-12-11). Fiecare modul e un fișier, cu aceleași câmpuri de bază plus `serie` (numele scurt al cursului, același în toate modulele), `modul` (numărul), `perioada` (textul din antet, ex. „9–11 decembrie 2026”) și, cât timp cursul continuă, `urmeaza: "AAAA-LL"` (luna modulului următor). Exemplul complet: `solution-surfers-modulul-3.md`. Secțiunile, în ordinea fixă de pe pagină: `reflectie` (`titlu`, `intrebare`, `text`), `despre` (`intro`, `instrumente` cu `nume`, `text`, `schema: tetralema | conflict`, `lista`; `altele`), `insights` (obligatoriu) și `intrebari_plec` (cardurile). În insight-uri: `**miezul**` devine titlul pliat, `==întrebare==` se evidențiază, `~~…~~` e tăiat, `++…++` e evidențiat în albastru; paragrafele se despart cu un rând gol, iar rândurile „- …” fac o listă. Badge-ul „? N întrebări” numără cardurile din `intrebari_plec` cu `din:` acel insight. Rândul de butoane de sus se face din modulele publicate ale seriei, plus cel din `urmeaza` (punctat, nu se apasă). Pe fir apare „În curs” în locul tipului. `merita` stă doar pe ultimul modul, după ce scoți `urmeaza`; altfel build-ul se oprește. Fără `ideea`, fraza de pe fir e titlul reflecției. `link` (pagina cursului) face din subtitlu un link care se deschide în tab nou. Opțional, `recomandare` (`titlu`, `text`, `buton`, `link`; fără `link`, duce la linkul de sus) adaugă cardul „Recomandarea mea” (v7 A a Ioanei): portretul de pe Despre (`content/despre.md` › `poza`), eticheta din `categorii.yml` › `insights` › `texte` › `recomandare`, iar butonul se deschide în tab nou. Pe laptop stă sub reflecție (lipit sub bară cât citești), sub 1100px după Key Insights.
- **Un curs fără module, pe capitole** (fișa v2 a Ioanei, aprobată de Alex pe 2026-12-11; exemplul: `perform-under-pressure.md`). Fără `serie`/`modul`; câmpurile de bază (plus, opțional, `platforma`, ex. „MasterClass”, care apare sub titlu după autor), `reflectie` (sus, în stânga pe laptop), `capitole` și întrebările. Fiecare capitol are `nume`, `id` (opțional; din el se fac adresele `#p-<id>`) și conținutul lui, **afișat în ordinea în care îl scrii**: `reflectie` (paragrafe, pe cald), `text` (o frază mare), `pas` / `pas_mare` / `pas_mic` (pasul din esența cursului), `instrumente` (`schema: model`, `zi` cu `miez`, `eticheta`, `momente` și `nota`, sau `chenar` cu `eticheta`, `text`, `nota`) și `idei` (Key Insights deschise; `ideea` și `cum_aplic` sunt opționale). „Despre ce a fost cursul?” devine un buton pe capitol (primul e deschis; comutarea merge fără script, iar fără `:has` se văd toate). Cu `capitole`, `despre`, `idei`, `insights` și `esenta` nu mai stau separat. La întrebări: `accent: true` pe un card îi dă conturul portocaliu; `intrebari_grupuri` (`eticheta`, `spre` = id-ul capitolului cu modelul, `carti` cu `intrebare` și `pas`) adaugă un al doilea rând de cărți, colorate după pașii modelului, cu un buton spre acel capitol. Marcajul `((…))` face textul mai mic și discret (fără paranteze adăugate).
- **O conversație** (`tip: conversatie`, Alex, 2026-12-18; exemplul: `comunitatea-echipe-inalt-performante-decembrie-2026.md`): o întâlnire, pe fișa unui curs fără module (`reflectie`, `despre`, `insights`, `intrebari_plec`; fără `serie`/`modul`), cu „Conversație” pe fir și în capul fișei, data ca „pe 4 decembrie 2026” și „Despre ce a fost conversația?”; filtrul „Conversații” apare doar când există una.
- **Un modul fără insight-uri** (ciot, ex. `solution-surfers-modulul-2.md`): câmpurile de bază, `serie`, `modul`, `aprobat` și `ciot` (`titlu`, `text`). Are pagina lui și butonul lui în serie, cu un singur drum, „Citește modulul N →”, spre cel mai apropiat modul scris; nu apare pe fir, pe prima pagină și nici în sitemap. Când scrii modulul, scoți `ciot` și adaugi secțiunile.
- Desenele schemelor (rombul, sistemul) sunt în `site/insights.mjs` (`SCHEMA`); stilul fișei e în `src/site.css`, sub `.modul`; săgețile cardurilor și centrarea rândului de module, în `src/rti.js`.
- **Sursa textelor:** folderul din iCloud `Real Time Insights/` (`1 În lucru`, `2 Gata`, `3 Pe site`). Ideile lui Alex se copiază exact, fără rescriere.

## Previzualizarea pentru Alex, înainte de publicare

`cd site && PREVIZUALIZARE=1 CONTACT_EMAIL=nume@example.com CONTACT_WHATSAPP=40700000000 npm run build && npm run serve` → http://localhost:4321/. Valorile de contact sunt de exemplu (butoanele apar, dar nu duc la Alex); cele reale vin doar din secretele GitHub, la publicare.

## Pagina Despre

**Un singur loc: `content/despre.md`** (compoziția v2 a Ioanei, varianta A „Orbita în jurul lentilei”, aprobată pe 2026-11-18; mostra: `team/ioana/documente/despre-compozitie-v2.html?solo=a`).
- Corpul: prima propoziție, apoi `## Misiunea mea` cu citatul (titlul în bold, apoi textul).
- Antetul: `rol` (eticheta de sus), `acum` (pe primul card), `poza` + `poza_alt` (în lentila din centrul orbitei), `valori` (cele trei cărți), `parcurs.roluri` (rol, organizatie, de_la, pana_la sau „prezent”, descriere, `scurt` = numele de pe orbită) și `formare.lista` (titlu, unde).
- Din roluri, `site/orbita.mjs` face la build orbita din primul card (un punct pe anul de început, unghiurile și culorile calculate din ani, rolurile din același an pe un punct cu inel dublu, etichetele depărtate ca să nu se suprapună) și lista parcursului, cel mai nou rol primul.
- Un rol fără `de_la`, un an greșit sau un rol care se termină înainte să înceapă opresc build-ul, cu mesaj clar.
- Mișcarea (lumina de pe inel, punctele, cărțile) e doar CSS și e continuă (Alex, 2026-11-18: fără buton de oprire). O oprește doar „reduce motion” din sistem; fără JavaScript, pagina stă pe loc. `site/src/despre.js` arată rolul sub orbită.

## Contactul (capsula „Contact”)

**Un singur loc: `content/site.yml` → `contact`** (propunerea A a Ioanei, aleasă de Alex pe 2026-11-18).
- Capsula stă în același colț pe toate paginile; panoul e un popover nativ (Esc și clicul în afară îl închid, merge și fără JavaScript). Butoanele de pe Coaching și din cardul de final de pe Despre deschid același panou.
- Pe pagină se văd doar iconițele (SVG în linie, în `build.mjs`). Fiecare are numele accesibil din `nume`.
- LinkedIn, Instagram și Substack au linkul în `site.yml` (doar `https://`). WhatsApp și emailul nu intră în repo: build-ul le ia din variabilele de mediu `CONTACT_WHATSAPP` (doar cifre, format internațional, fără „+”) și `CONTACT_EMAIL`, puse în workflow din secretele GitHub. Local, fără variabile, cele două iconițe lipsesc, fără eroare. O valoare greșită oprește build-ul (fără să o afișeze).
- Test local cu valori de exemplu: `CONTACT_EMAIL=nume@example.com CONTACT_WHATSAPP=40700000000 npm run build`.
- Dacă `rezervare` are link, primul rând din panou e „Rezervă o sesiune”.

## Cum schimbi culorile și fonturile

**Un singur loc: `content/tema.yml`.** De acolo pleacă tot: CSS-ul, gradientul de fundal, fonturile, scena 3D, culoarea barei de adrese pe telefon (`theme-color`), favicon-ul și imaginea de previzualizare. Din D-057 e brandingul BEMORE: aceiași tokeni îi folosește și tema cursurilor.

1. Deschide `content/tema.yml` și schimbă codurile hex (de exemplu `accent: "#2B44B8"`).
2. `npm run build`. Build-ul verifică și contrastul (secțiunea `contrast`): dacă un text nu mai trece AA în cel mai rău punct al gradientului, se oprește și îți spune care.
3. Verifică local (`npm run serve`).
4. Dacă ai schimbat paleta, refă imaginile PNG: `npm run imagini` (doar pe macOS). Altfel, previzualizarea pe rețele, iconița de pe ecranul iPhone-ului și rezerva PNG a iconiței din tab (`favicon-32.png`) rămân în culorile vechi. La fel după o schimbare în `src/favicon.svg`.

### Secțiunile din `tema.yml`

| Secțiune | Ce face |
|---|---|
| `fonturi` | `titluri` (Sora: titluri la 200, marca, numerele mari, inscripția) și `text` (Inter Tight: text, meniu, legendă, etichete, butoane). Devin `--font-titluri` și `--font-text`. |
| `culori` | rolurile (tabelul de mai jos). Fiecare devine `--rol` și `--rol-rgb` în CSS. |
| `mesh` | gradientul de fundal: `pagini` (paginile interioare), `prima-pagina` (fundalul liniștit din spatele scenei), `journey` (prima pagină cu My Journey deschis). Fiecare pată: `[culoare, "x% y%", "lățime% înălțime%"]`. Devin `--mesh-pagini` etc. |
| `contrast` | perechile `[text, fundal, prag]` verificate la build, cu sticla pusă peste fiecare culoare din fiecare gradient, fără blur. |
| `scena` | luminile și materialele scenei 3D. O pereche `[sus, jos]` e gradientul unui obiect (`obj-coaching`, `obj-despre`…). |

### Rolurile (`culori`)

| Rol | Ce colorează |
|---|---|
| `cer`, `cer-deschis`, `lavanda`, `piersica`, `portocaliu` | paleta Sora; restul rolurilor trimit la ele |
| `bg` | fundalul primei pagini; și `theme-color` |
| `mesh-baza` | culoarea de sub gradientul paginilor interioare |
| `sticla`, `glass`, `glass-read`, `glass-edge`, `surface` | sticla: baza, 80 % (navigare, panouri, legendă), 93 % (text lung), marginea luminoasă, rezerva plină |
| `line` | liniile subțiri dintre rânduri |
| `text`, `muted` | textul principal; explicații, date, etichete mici |
| `accent`, `on-accent` | linkuri, focus, numerele obiectelor, agenții AI; textul de pe accent |
| `buton`, `pe-buton` | butonul principal și textul lui |
| `buton-hover` | butonul principal și starea selectată, la hover |
| `punct`, `punct-inel` | semnul paletei (marca, centrul scenei, Live): doar decor |
| `umbra` | umbrele colorate ale sticlei și ale obiectelor |
| `human`, `alert` | Live: oamenii și „așteaptă decizia lui Alex”; „blocat” |
| `pressed-bg`, `pressed-fg` | starea selectată: meniul deschis, filtrele alese, „în lucru”, butoanele apăsate (urmează `buton`) |
| `warm-*` | hârtia din panoul My Journey |
| `masa`, `masa-sage`, `sage`, `sage-ink` | lecțiile (pregătit; site-ul nu are încă lecții). Sage doar în lecții (D-054) |

Live are un singur sens pe culoare: albastru = agent AI, maro = om, roșu = blocat, plin închis = în lucru acum, ✓ = gata.

O valoare poate fi un cod hex, numele altui rol (`buton: accent`) sau oricare dintre ele cu transparență (`glass: sticla / .80`).

### Cum funcționează (pentru developer)

- `tema.mjs` citește `content/tema.yml`, rezolvă trimiterile, construiește gradientul și verifică totul, inclusiv contrastul. O greșeală (cod invalid, rol lipsă, trimiteri în cerc, contrast sub prag, font negăzduit) oprește build-ul cu un mesaj clar.
- În CSS, fiecare rol devine două variabile: `--accent:#2B44B8` și `--accent-rgb:43 68 184`. Alte transparențe se scriu `rgb(var(--accent-rgb) / .45)`.
- Fonturile: build-ul copiază din `node_modules/@fontsource-variable/<font>` doar `latin` și `latin-ext` (cu ș și ț), plus licența (`assets/fonts/LICENSE-*.txt`), și scrie `@font-face`-urile. Un font nou cere pachetul lui (`npm install --save-exact @fontsource-variable/<font>`) și o linie în `FONTURI` din `tema.mjs`.
- Granulația fundalului e `assets/grain.png` (128 × 128 px, ~6 KB), generat de build, determinist.
- Scena 3D primește culorile prin datele din pagină: `COL.accent` pentru roluri, `SC['obj-live']` pentru scenă. Dacă scena cere un rol care nu există, build-ul se oprește. Canvasul e transparent, peste gradientul CSS.
- `src/favicon.svg` și `src/og.svg` sunt șabloane cu `{{accent}}`, `{{scena.orbit}}` sau `{{scena.obj-coaching.0}}` (prima culoare a perechii).
- Semnătura din colț și din tab („Alex · Coach sistemic”) și titlul mare stau într-un singur fișier, `content/site.yml` (`intro.marca` pentru colț și imaginea de previzualizare, `titlu` pentru tab, `intro.titlu` + `intro.titlu_accent` pentru titlul de pe prima pagină și din imaginea de previzualizare, cel mult 3 rânduri de 18 litere). După o schimbare: `npm run imagini`.
- Excepții, intenționate: albul marginilor de sticlă și al conturului obiectelor (`#fff`, lumină, nu paletă).
- Formele obiectelor (planșa Ioanei) sunt în două locuri care trebuie să rămână la fel: `build` din `src/scena.js` (3D) și `SHAPES` din `build.mjs` (desenul fără WebGL). Același număr = aceeași formă peste tot.
