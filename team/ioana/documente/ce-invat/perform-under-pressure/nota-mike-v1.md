# Perform Under Pressure: fișa de curs, v1 (notă pentru Mike)

> Ioana, 2026-12-11. Mock-up: [v1.html](v1.html), generat de `gen-v1.mjs` (comanda e în antetul fișierului) peste pagina construită de `site/build.mjs`, cu stilurile noi în `assets/pup-v1.css` (peste o copie a CSS-ului live, `assets/site-live.css`). Codul site-ului nu l-am atins. Nu am făcut commit.
> Capturi: `capturi/v1-1440.png`, `v1-1440-ecran.png`, `v1-1280.png`, `v1-1280-ecran.png`, `v1-390.png`, `v1-390-ecran.png`, `v1-1440-ecran-force-dark.png`.

## Structura (cea aprobată pentru cursuri, D-130, fără module și fără „Recomandarea mea”)
1. **Antet**: ca la fișele simple („Curs · Self Leadership · terminat pe 7 decembrie 2026”, Ciornă), fără rândul de module.
2. **Self Reflection** (în stânga pe laptop, ca în v6): titlul e prima frază a lui Alex (Navy SEAL), cu paranteza mai discretă; paragraful despre corp; finalul cu mintea ca „the master”, despărțit printr-o linie.
3. **Despre ce a fost cursul?** (în dreapta, coloana de 600px):
   - *Schema cursului*: Body – Mind – Imagination – Attention control, capsule legate cu fir punctat; Mind e plină, iar sub ea stă definiția lui Alex.
   - *Witness – Intercept – Redirect*: cele trei definiții, apoi cele două exemple ale lui Alex, cu propozițiile lui așezate pe cei trei pași. Gândul vechi e tăiat (`~~`), răspunsul nou e evidențiat în albastru (`++`), adică marcajele care există deja. La final, fraza lui despre „rescrierea circuitelor”.
   - *Esența în 4 pași*: patru plăci (2×2 pe laptop, una sub alta pe telefon) și „Pe scurt” mare. Pasul 3 e link spre model.
4. **Key Insights · 3**, pliate: titlul în engleză e rezumatul; deschis, ideea și „Cum o aplic”.
5. **Întrebările cu care plec**: cele trei din „Ritual de seară”, carduri calde („pentru mine”), cu eticheta „Ritual de seară”. Pe laptop încap toate, deci fără săgeți.
6. Jos: „‹ Mai nou”, ca acum.

## Ce trebuie în cod (după „da”-ul lui Alex)
1. **Curs fără module.** `corpModul` funcționează și fără `serie`/`modul`: un curs cu `reflectie` + `despre` + `insights` + `intrebari_plec` primește fișa de curs, fără `rand()` și cu navigarea obișnuită (`nav(e)`) în loc de `navModul`. Eticheta de sus rămâne cea a fișelor simple.
2. **Reflecția**: `text` poate fi o listă de paragrafe, trecute prin `inl()` (pentru `==…==`), plus un câmp opțional `final` (paragraful de după linie). Titlul poate avea o paranteză mai discretă: propun marcajul `((…))` → `<span class="pup-par">`.
3. **Două desene noi în `despre.instrumente`** (lângă `tetralema` și `conflict`):
   - `schema: pasi` cu `pasi: [Body, Mind, Imagination, Attention control]`, `explicat: Mind` și `text` (definiția) → `.pup-bmia`;
   - `schema: model` cu `pasi: [{nume, text}]` și `exemple: [{intro, pasi: [3 texte]}]`, `concluzie` → `.pup-wir`. Textele trec prin `inl()`.
4. **Esența** (`esenta`, câmpul existent) se randează în „Despre”, după instrumente, ca `.esenta.pup-esenta`.
5. **Ideile** (`idei` cu `titlu`, `ideea`, `cum_aplic`) devin insight-urile pliate: `titlu` în `summary`, `ideea` + `p.aplic` în corp. Așa nu trebuie rescris conținutul vechi.
6. **Întrebările**: `din: ritual` (sau un câmp `eticheta`) pentru eticheta de jos a cardului; `lang="en"` când întrebarea e în engleză.
7. **Texte de interfață noi** (le validează Maria): „Despre ce a fost cursul?”, „Schema cursului”, „Ritual de seară”.
8. **CSS**: tot ce e în `assets/pup-v1.css`, cam 70 de rânduri, cu prefixul `pup-` (sau redenumit). Regula pentru săgeți e mai bună în `rti.js` decât în CSS: săgețile apar doar când cardurile nu încap (`scrollWidth > clientWidth`).

## Verificare
- La 1440, 1280 și 390: pagina nu iese din ecran, fără erori, nimic încărcat din afară.
- Textul de citit are cel puțin 16px, iar sub 16px sunt doar etichete (uppercase). Butoanele și linkurile de navigare au cel puțin 44px.
- Cu `--force-dark-mode` (și pe Mac-ul în mod întunecat) pagina rămâne luminoasă.
- Pe laptop, reflecția e prea lungă ca să rămână lipită (`.lung`, din `rti.js`), deci derulează normal. Sub ea, în stânga, rămâne loc liber cât citești modelul (vezi „Ce decide Alex”).
