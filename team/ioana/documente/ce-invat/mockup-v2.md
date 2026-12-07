# Real Time Insights (fostă „Ce învăț”): mock-up v2 (I-036)

> Ioana, 2026-12-07. Pagina: [mockup-v2.html](mockup-v2.html). Prima pagină cu Real Time Insights: [homepage-v2.html](homepage-v2.html). Capturi: [capturi/](capturi/) (`v2-*`, `homepage-*`). Istoric: [mockup-v1.md](mockup-v1.md).
> Toate intrările și copertele sunt **exemple** desenate de mine: titluri generice, „Autor exemplu”, idei scrise ca să se vadă forma. Textele adevărate le scrie Alex.

> **Actualizare Mike, 2026-12-07 (construit pe branch-ul `real-time-insights-v1`, decizii Alex din aceeași zi):** folderul e în **iCloud**, nu în Google Drive (`iCloud Drive/Real Time Insights/` cu `1 În lucru`, `2 Gata`, `3 Pe site`; un fișier Markdown pe sursă). O intrare = o sursă, cu o `ideea` principală; fișa arată **toate** ideile sursei (`idei`: titlu, ideea, cum o aplic), fără limita de 3, plus blocurile opționale `esenta` (pași) și `intrebari` (o listă). `merita` e opțional. Coperta: doar JPEG, doar la cărți, făcută cu `site/coperta.mjs`. Filtrele apar doar când există cel puțin 2 tipuri sau 2 teme. Secțiunea are `vizibil: previzualizare` până o aprobă Alex. Instrucțiunile de lucru: `site/README.md`, „Real Time Insights”.

## Ce a ales Alex (2026-12-07)
- „Hai să păstrăm firul, dar cu culorile și etichetele de la busola. Îmi place cum se sortau acolo. Păstrăm și cărți și cursuri, dar și subiectele de sub.”
- „La cărți, mi-ar plăcea să am coperta cărții și autorul undeva în dreapta.”
- Intenția paginii, sus: „Să te ghideze prin resursele de învățare disponibile. Să te ajute să trăiești mai puțin FOMO în dezvoltarea ta personală.”
- Numele: **Real Time Insights** („să sune mai cool”).
- Pagina trebuie să apară și pe prima pagină.

## Ce s-a schimbat față de v1
| | v1 | v2 |
|---|---|---|
| Direcția | trei (Firul / Raftul / Busola), cu comutator | una: **Firul**, fără comutator |
| Numele | Ce învăț | **Real Time Insights** (titlu, meniu, eticheta de pe prima pagină). Eticheta mică de deasupra titlului rămâne în română („Ce învăț, pe măsură ce învăț”), text de lucru. |
| Sub titlu | o frază despre ce găsești | **intenția lui Alex**, exact în cuvintele lui, cu eticheta „Cuvintele lui Alex · formularea: Maria” |
| Filtre | toate / cărți / cursuri | **Arată:** Toate / Cărți / Cursuri, plus **Ce vrei să crești?** Orice / Echipe / Leadership / Schimbare / Obiceiuri / AI (chipurile din Busolă, cu punctul colorat). Cele două se combină. Când o combinație nu are nimic, apare „Încă nimic aici” cu două butoane de revenire. |
| Tema pe fir | doar punctul de pe linie | punctul + **eticheta temei** (punct colorat + nume, ca în Busolă) pe fiecare intrare; la hover, intrarea se colorează ușor în tonul temei |
| Dreapta intrării | săgeata | **cartea:** coperta (2:3) și autorul sub ea; **cursul:** un disc de sticlă cu inelul (același semn ca workshop-urile de pe site), în tonul temei, și cine ține cursul. Săgeata „Deschide” stă pe colțul copertei. „Acum citesc” are o panglică portocalie pe copertă. |
| Fișa | la fel | la fel, doar coperta (sau discul cursului) stă acum în dreapta titlului. „Mai nou / Mai vechi” merge pe ce se vede: cu filtrul Echipe activ, treci doar prin fișele de Echipe. |

Pe telefon: chipurile stau pe câte un rând care derulează în lateral (capul paginii rămâne scurt), coperta e mică în dreapta (68 px), iar autorul trece în rândul cu titlul.

## Câmpurile finale ale unei intrări (documentul din iCloud)
Obligatoriu:
1. **Data** (terminat; pentru „Acum citesc”, data la care am început).
2. **Tip:** carte sau curs.
3. **Titlul.**
4. **Autorul** (carte) / **cine ține cursul** (curs). Apare în dreapta, sub copertă sau sub semnul cursului.
5. **Ideea principală:** o frază, cel mult două (~120 de caractere).
6. **Merită dacă…:** pentru cine e, o frază.
7. **Tema:** una din listă (Echipe, Leadership, Schimbare, Obiceiuri, AI; lista o închide Maria cu Alex). Dă culoarea și filtrul.
8. **Coperta** (doar la cărți): vezi mai jos.

Opțional: ce am luat cu mine (3 puncte), poți sări dacă…, întrebarea cu care am rămas, cât durează, cât am citit (pentru „Acum citesc”), link.

## Copertele: de unde vin și în ce format
- **Sursa:** Alex pune în documentul din iCloud o poză a copertei: fotografia lui cu cartea (cel mai sigur și cel mai personal) sau imaginea oficială a copertei. Coperta unei cărți despre care scrii e uzanța obișnuită în recenzii, dar drepturile sunt ale editurii; decizia e a lui Alex.
- **Pe site:** Mike o descarcă o dată, o optimizează și o salvează local, lângă pagină (de ex. `site/static/real-time-insights/<slug>.webp`). **Fără hotlink** la Goodreads, Amazon sau alte servicii: CSP-ul site-ului permite doar imagini de pe site, iar un link extern se poate rupe sau poate urmări vizitatorul.
- **Format recomandat:** WebP (sau JPEG), **2:3, 400 × 600 px**, sub ~60 KB. Pe fir se vede la 104 × 156 (68 × 102 pe telefon), în fișă la 118 × 177; 400 × 600 acoperă ecranele retina.
- **În cod:** `<img src="…" alt="" width="400" height="600" loading="lazy">`. `alt` gol, pentru că titlul și autorul sunt deja scrise lângă copertă.
- **Fără copertă:** pagina desenează singură o copertă simplă din titlu, autor și tonul temei (exact ca exemplele din mock-up). Așa, o intrare nu așteaptă niciodată după o poză.
- **Cursurile** nu au copertă: discul cu inelul, în tonul temei, e generat, nu trebuie încărcat nimic.

## Pe prima pagină ([homepage-v2.html](homepage-v2.html))
Pornește de la prima pagină reală (build-ul din `site/dist`, 2026-12-04); restul rămâne neatins. Scena 3D e înlocuită în mock-up cu desenul 2D pe care site-ul îl arată deja fără WebGL, ca fișierul să meargă singur. Două variante, cu comutator sus în dreapta (sau `?v=a`, `?v=b`):

| | Unde | Ce face |
|---|---|---|
| **A · Acum citesc** (recomandat) | o capsulă de sticlă jos în dreapta, deasupra misiunii („Învățarea ca sursă a binelui.”) și a lui Contact; pe telefon, în rândul de jos, la stânga lui Contact | eticheta „Real Time Insights” cu punctul care pulsează, coperta mică, „Acum citesc: Cum învață adulții”, 40 %. Tot cardul e un singur link: duce pe pagină, cu fișa cărții deschisă. |
| **B · Al 5-lea drum** | „5 · Real Time Insights” în „De ce ai nevoie?”, plus al 5-lea obiect în scenă (un teanc de cărți) | se deschide panoul, ca la celelalte drumuri: intenția lui Alex, „Acum citesc” cu coperta, ultima intrare și butonul „Deschide Real Time Insights”. |

**De ce recomand A:**
- Prima pagină promite deja „o oglindă aproape în timp real a creierului meu”. „Acum citesc” e dovada vie a frazei, chiar sub ochii vizitatorului, iar numele „Real Time Insights” se leagă singur de ea.
- Nu atinge drumurile de business (Coaching e primul). Cine vine pentru coaching nu are o opțiune în plus de cântărit.
- Se schimbă singură când Alex începe o carte nouă: un motiv să revii.
- Pe telefon nu adaugă înălțime: stă lângă Contact, în rândul care exista deja.

B e bună dacă Alex vrea ca pagina să fie o destinație egală cu celelalte (intenția „să te ghideze” e o nevoie a vizitatorului). Costă mai mult: un drum și un obiect nou în scena 3D (Mike), iar locul în meniu e decizia lui Radu cu Alex. Cele două se pot combina mai târziu.

## Pentru Radu și Mike (după ce alege Alex)
- Un singur fișier de conținut (de ex. `content/real-time-insights.yml`), o intrare pe bloc, cu câmpurile de mai sus. Coperta: câmpul `coperta: real-time-insights/<slug>.webp`.
- Filtrele merg fără script (radio + `:has()`); regulile pentru „Încă nimic aici” le scrie build-ul pentru fiecare combinație tip × temă (în mock-up le-am generat la fel).
- Scriptul mic din `assets` (CSP `script-src 'self'`): adresa `/real-time-insights/#slug` deschide fișa, iar „Mai nou / Mai vechi” sare peste intrările ascunse de filtru.
- Capsula de pe prima pagină ia „Acum citesc” din același fișier (intrarea cu `acum: true`). Dacă nu citesc nimic acum, arată ultima intrare terminată, cu „Ultima: …”.
- Adresa paginii și locul din meniu: Radu și Alex. Fișierele mock-up-ului păstrează numele vechi (`ce-invat/`).

## Verificat
- 1440 × 900, 1280 × 720 (prima pagină) și 390 × 844 emulat, fără depășire laterală; fișa deschisă pe ambele; filtrul Echipe și combinația goală (Cursuri + Leadership).
- Nicio cerere externă și nicio eroare JS (CDP). Mac-ul e în mod întunecat și am rulat și cu `--force-dark-mode`: paginile rămân luminoase (`color-scheme: light`, fără `light-dark()`).
- Textul stă pe sticlă 93 % sau pe alb; culorile temelor sunt doar decor (punctul, discul, tonul de la hover). Ce se apasă are cel puțin 44 px (titlul din fir întinde clicul pe toată intrarea). Sub 16 px doar etichetele cu litere mari și textul desenat pe copertele de exemplu.
- `prefers-reduced-motion`: fără mișcare; `prefers-reduced-transparency` și browserele fără `backdrop-filter`: suprafețe pline.
