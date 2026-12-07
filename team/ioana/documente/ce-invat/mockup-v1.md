# „Ce învăț”: mock-up v1 (I-036)

> Ioana, 2026-12-07. Mock-up: [mockup-v1.html](mockup-v1.html) (un singur fișier, fără cereri externe; fonturile site-ului sunt încorporate). Capturi: [capturi/](capturi/).
> Toate intrările din mock-up sunt **exemple**: titluri generice, „Autor exemplu”, insight-uri scrise de mine ca să se vadă forma. Textele adevărate le scrie Alex.

## Ce vrea vizitatorul aici
„Merită să citesc cartea asta / să fac cursul ăsta? Pentru mine?” Răspunsul trebuie să vină din 5 secunde: **ideea principală** (o frază) și **„Merită dacă…”** (pentru cine). Restul stă în fișă, la un clic.

## Ce am ales (în toate cele trei direcții)
- **Ideea lui Alex rămâne baza:** data, ideea principală, sursa (carte sau curs), clic pentru detalii.
- **Fișa** (se deschide peste pagină, din dreapta; pe telefon, de jos): ideea principală, „Ce am luat cu mine” (3 puncte), **Merită dacă / Poți sări dacă**, „Întrebarea cu care am rămas”, apoi „‹ Mai nou / Mai vechi ›”, ca să treci prin fișe ca prin povești.
- **„Acum citesc”**, cu cât am citit (40 %): motivul pentru care revii pe pagină.
- **Ritmul anului**, scurt: „2026: 3 cărți · 2 cursuri · 1 pe drum”.
- **La final:** unde scrie Alex despre ce termină (LinkedIn, Instagram). Asta leagă pagina de stream-ul Clarei.
- Stilul e cel de pe site (v3.1): sticlă peste lumina Sora, Sora la titluri, Inter Tight la text, textul doar pe sticlă de 93 % sau pe alb, culorile temelor doar ca decor. Pagina rămâne luminoasă și pe un Mac în mod întunecat (verificat cu `--force-dark-mode`, iese identic).

## Trei direcții pentru „entertaining”
Comutatorul din capul mock-up-ului (sau `?v=a`, `?v=b`, `?v=c` în adresă).

| | Ce e | Ce te face să revii | Capturi |
|---|---|---|---|
| **A · Firul** | Ideea lui Alex, curată: un fir vertical, cel mai nou sus, „Acum citesc” primul. Firul se colorează pe măsură ce derulezi. Filtre: toate / cărți / cursuri. | Ce s-a mai adăugat pe fir. | `a-firul-1440*.png`, `a-firul-390-intreg.png` |
| **B · Raftul** (recomandat) | Anul ca un raft de cotoare de sticlă, pe luni. Cotorul e cartea (drept) sau cursul (rotunjit sus), înălțimea arată cât a durat, culoarea arată tema. Treci cu mouse-ul peste un cotor: iese puțin din raft și ideea lui apare dedesubt. Cartea de acum stă la capăt, umplută cât am citit. Sub raft, lista completă, cu rândurile de pe site. | Raftul crește. Se vede dintr-o privire ritmul învățării. | `b-raftul-1440*.png` (cu `-hover`), `b-raftul-390*.png` |
| **C · Busola** | „Ce vrei să crești acum?”: alegi o temă (Echipe, Leadership, Schimbare, Obiceiuri, AI) și primești **o singură** recomandare, cu „Merită dacă”. Dedesubt, cardurile filtrate. | Un răspuns personal la „de unde încep?”. | `c-busola-1440*.png`, `c-busola-390-intreg.png` |

**Recomandarea mea: B · Raftul**, cu „Merită dacă / Poți sări dacă” pe fiecare fișă.
- Raftul păstrează firul cerut de Alex: e tot o linie în timp, doar că e pusă orizontal și se vede ca un obiect. Pe pagină, raftul e obiectul din primul ecran, la fel cum foaia cu întrebări e obiectul paginii „Prima sesiune”.
- E elementul viu, cu un „wow” liniștit: cotoarele cresc la încărcare, se ridică la hover, iar cartea de acum se umple. Un template n-ar avea așa ceva.
- E „bibliotecă modernă” prin esență, fără mobilier desenat: nu există scândură, doar cotoarele pe linia lunilor.
- Pe telefon, raftul pornește de la luna curentă (cele mai noi sunt la dreapta), iar mai vechile se văd derulând spre stânga. Lunile goale nu apar.
- Din C aș păstra mai târziu filtrul pe teme, când sunt peste 15 intrări. Acum ar arăta goale temele.

## Ce scrie Alex pentru o intrare (documentul din Google Drive)
Obligatoriu (asta face pagina să funcționeze):
1. **Data** la care am terminat (sau „am început” pentru ce citesc acum).
2. **Tip:** carte sau curs.
3. **Titlul** și **autorul / cine ține cursul** (sursa). Link, dacă vrea.
4. **Ideea principală:** o frază, cel mult două (în jur de 120 de caractere). Asta apare pe raft și pe fir.
5. **Merită dacă…:** pentru cine e, într-o frază.
6. **Tema:** una din listă (propunere: Echipe, Leadership, Schimbare, Obiceiuri, AI; lista o închide Maria cu Alex).

Opțional (fișa e mai bogată cu ele):
7. **Ce am luat cu mine:** 3 puncte scurte.
8. **Poți sări dacă…:** pentru cine nu e. Pentru vizitator e cel mai util, dar Alex decide dacă vrea să-l scrie.
9. **Întrebarea cu care am rămas:** o întrebare pentru cititor (se potrivește cu felul în care își încheie postările, D-113).
10. **Cât durează:** ore de citit / săptămâni de curs.
11. Pentru ce citesc acum: **cât am citit** (procent sau capitol).

Un exemplu de completare, ca în mock-up: Data 22.09.2026 · Carte · „Schimbarea în organizații”, Autor exemplu · Ideea: „Oamenii nu se opun schimbării. Se opun pierderii pe care nu le-a numit-o nimeni.” · Merită dacă pregătești o reorganizare · Tema: Schimbare · 3 puncte · Poți sări dacă vrei un plan pas cu pas · Întrebarea · ≈ 9 ore.

## Pentru Radu și Mike (după ce alege Alex)
- **Un singur fișier de conținut** (de ex. `content/ce-invat.yml`), cu câte o intrare cu câmpurile de mai sus. Adăugarea unei cărți = un bloc nou, fără cod (regula 7).
- **Fiecare fișă are adresa ei** (`/ce-invat/#slug`). Așa, postarea Clarei despre o carte poate trimite direct la fișa ei.
- Fără script, mock-up-ul merge cu `popover` și chipuri radio + `:has()`. Pe site trebuie doar un fișier mic în `assets` (CSP `script-src 'self'`) pentru două lucruri: să deschidă fișa din adresă și „Mai nou / Mai vechi”, care închide fișa curentă înainte s-o deschidă pe următoarea.
- Ideea de sub raft se schimbă doar din CSS. Cotorul se ridică din `margin`, nu din `transform`, ca ideea să rămână poziționată față de raft. Pe telefon nu există hover, deci acolo ideea fixă e a celei mai noi intrări, iar atingerea deschide fișa.
- Locul din meniu (în mock-up e lângă Innovations) e decizia lui Radu și a lui Alex.
- Copy-ul din mock-up (titlul, fraza de sub el, rândul de la final) e text de lucru. Îl scrie Maria.

## Verificat
- 1440 × 900 și 390 × 844 (emulat, fără depășire laterală); fișa deschisă pe ambele.
- Nicio cerere externă și nicio eroare JS (CDP). Ce se apasă are cel puțin 44 px, iar textul de cel puțin 16 px (sub 16 doar etichetele cu litere mari).
- Textul stă doar pe sticlă de 93 % sau pe alb; contrastul e cel din `content/tema.yml`. Fără `light-dark()`, `color-scheme: light`.
- `prefers-reduced-motion`: fără mișcare. `prefers-reduced-transparency` și browserele fără `backdrop-filter`: suprafețe pline.
- Ce rămâne de văzut pe telefon real: viteza animațiilor de la raft (browserul integrat nu e un test bun).
