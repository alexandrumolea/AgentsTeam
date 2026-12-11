# Real Time Insights: fișa de curs, v7 (recomandarea spre Solution Surfers)

> Ioana, 2026-12-11. Am pornit de la pagina live (v6), construită din `main`. Textul lui Alex de pe pagină e neschimbat.
> Pagini: [v7-a-modulul-3.html](v7-a-modulul-3.html), [v7-b-modulul-3.html](v7-b-modulul-3.html), cu un comutator jos în stânga. Le generează `gen-v7.mjs` (comanda e în antetul fișierului). Stilurile noi sunt în `assets/curs-v7.css` și se adaugă peste o copie a CSS-ului live (`assets/site-live-v6.css`).

## De ce
Alex, 11.12: „Aș vrea să fie puțin mai bine evidențiat pe pagină, află mai multe despre cursurile de coaching aici. Acum este prea discret. Vreau să se resimtă ca o recomandare și ca o legătură relevantă.”

## Cardul „Recomandarea mea” (același în ambele variante)
- **Portretul lui Alex** (`alex-cerc.jpg`, deja pe site). Cu fața lui, cardul se citește ca o recomandare personală. Fără el, ar arăta ca o reclamă.
- Eticheta „Recomandarea mea”, apoi „Solution Surfers · cursul PURE” și fraza „Școala la care îmi fac formarea în coaching.”. Sunt doar fapte pe care le știm. Fără cifre, fără promisiuni, fără superlative.
- **Butonul are textul lui Alex, neschimbat:** „Află mai multe despre cursurile de coaching aici ↗”. E butonul principal al site-ului (albastru BEMORE #2B44B8, text alb, contrast 8:1). Pe ecran îngust trece pe două rânduri, iar rândurile sunt echilibrate, ca „aici” să nu rămână singur. Linkul se deschide într-o filă nouă, ca subtitlul.
- Cardul stă pe o suprafață albă, solidă, cu banda subțire în culorile temei, sus. Nu e sticlă, pentru că e text de citit.
- Subtitlul „Cursul de coaching PURE ↗” rămâne cum e.

## A · Lângă reflecție (recomandată)
- **Pe laptop** (de la 1100px în sus), cardul stă sub Self Reflection, în coloana din stânga, care rămâne pe ecran cât citești. Golul de sub reflecție se umple, iar recomandarea îl însoțește pe cititor prin tot modulul, lângă vocea lui Alex.
- **Pe ecran scund** (de exemplu 1280×800, unde reflecția și cardul nu încap împreună), reflecția pleacă la derulare, iar recomandarea rămâne lipită sub bară. Vezi `capturi/v7-a-m3-1280-derulat.png`.
- **Pe telefon și tabletă**, cardul vine după Key Insights și înainte de „Întrebările cu care plec”. E momentul în care cititorul tocmai a văzut ce se învață acolo.
- Pe primul ecran al laptopului nu se vede: apare după prima derulare și rămâne.

## B · În antet
- **Pe laptop**, cardul stă în dreapta titlului, pe primul ecran, deasupra rândului cu modulele.
- **Pe telefon**, cardul stă sub subtitlu, înainte de module. Reflecția coboară sub primul ecran.
- Se vede imediat, dar vine înainte ca cititorul să știe despre ce e pagina. De aceea seamănă mai mult a banner și concurează cu navigarea între module.

## De ce recomand A
Recomandarea se simte ca recomandare când vine după valoare, nu înaintea ei. În A, pe laptop, cardul stă lângă reflecția lui Alex tot timpul cât citești. Pe telefon, apare exact după ce ai citit ce a învățat el acolo. B e mai vizibil pe primul ecran, dar se citește mai mult a reclamă.

## Verificare
- La 1440, 1280 și 390: pagina nu iese din ecran, nu apar erori și nu se încarcă nimic din afară.
- Butonul are 69px înălțime pe telefon, iar numele lui accesibil e propoziția lui Alex. Eticheta are 13px (e etichetă), restul textului are cel puțin 16px.
- Capturile sunt făcute pe un Mac în mod întunecat (`prefers-color-scheme: dark`), iar pagina rămâne luminoasă.
- În A, cele două copii ale cardului nu se văd niciodată deodată. `display:none` le scoate și din cititorul de ecran.
- Capturi: `capturi/v7-a-m3-1440-ecran.png`, `v7-a-m3-1440-element.png`, `v7-a-m3-1440-derulat.png`, `v7-a-m3-1280-derulat.png`, `v7-a-m3-1440.jpg`, `v7-a-m3-390-ecran.png`, `v7-a-m3-390-element.png`, `v7-a-m3-390.jpg`, și la fel `v7-b-m3-*`.

## Pentru Mike, după „da”-ul lui Alex
1. **Datele.** Cardul folosește câmpul `link` care există deja. Propunerea mea: un câmp opțional în fișierul de curs, de exemplu `recomandare: "Află mai multe despre cursurile de coaching aici"`. Cardul apare doar când câmpul există. Eticheta „Recomandarea mea” și fraza despre școală trec prin Maria, ca texte de interfață.
2. **Markup (A).** Același card se randează de două ori, cu un singur helper: o dată la finalul lui `.col-r` (clasa `lat-c`) și o dată după secțiunea Key Insights, în `.col-c` (clasa `tel-c`). Media query-ul arată una singură. Am ales asta în loc de `order`, pentru că sub 1100px ambalajele sunt `display:contents`.
3. **CSS.** Ia blocul `.reco` din `assets/curs-v7.css`, cam 30 de rânduri, fără comutatorul de la final (`.v7-com`). Pentru ecranele scunde, regula se sprijină pe clasa `.lung` pe care o pune deja `rti.js`: `.col-r.lung{align-self:stretch}` și `.col-r.lung .reco{position:sticky;top:112px}`.
4. **Varianta B**, dacă o alege Alex: cardul intră în `.f-cap`, după `<div>`-ul cu titlul. Grila `.f-cap` primește a doua coloană de 440px de la 900px în sus (`:has(.reco.antet)` sau o clasă pusă din build).
5. **Fără commit din partea mea.** Codul site-ului nu l-am atins.
