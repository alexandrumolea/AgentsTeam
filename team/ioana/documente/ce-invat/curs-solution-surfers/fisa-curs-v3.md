# Real Time Insights: fișa de curs, v3 (Solution Surfers)

> Ioana, 2026-12-11, după răspunsul lui Alex pe [v2](fisa-curs-v2.md). Pagini: [index.html](index.html) (deschide v3), [v3-modulul-3.html](v3-modulul-3.html), [v3-modulul-2.html](v3-modulul-2.html). Generator: `node gen-v3.mjs`. v1 și v2 au rămas neatinse. Căi relative, fără resurse externe.

## Ce a cerut Alex
„Îmi place că este un timeline, dar faptul că numerele modulelor sunt în cercuri nu este intuitiv că poți da click pe ele.” Și un insight nou, ultimul, cu întrebarea pentru mesele de Crăciun.

## Ce s-a schimbat față de v2
1. **Timeline-ul rămâne, iar modulul apăsabil are buton.** Sub cercul lui apare „Vezi modulul 2 ›”: contur albastru, umbră, 16 px. Pe telefon scrie doar „Vezi ›”, iar numele complet rămâne pentru cititorul de ecran. Butonul se vede fără hover. La hover (desktop), butonul se umple albastru, iar cercul urcă 2 px. Toată stația e linkul, nu doar butonul.
   - **Modulul curent:** cerc plin închis + „ești aici”, fără buton.
   - **Modulul viitor (4):** cerc punctat, estompat, „urmează”, fără buton.
   - **Modulul apăsabil:** cerc alb cu contur albastru + buton. Trei stări, trei forme, deci diferența nu se sprijină doar pe culoare.
   - Pe pagina modulului 2, butonul trece pe modulul 3 („Vezi modulul 3 ›”).
2. **Varianta „fără bilă”** e baza. Discul și comutatorul au ieșit.
3. **Insight-ul 8**, ultimul, cu textul lui Alex neschimbat, inclusiv „(sună și mai bine în engleză)” și 🙂.
   - Pliat, arată prima propoziție, cu întrebarea în română evidențiată. Deschis, arată întrebarea în engleză (tot evidențiată) și fraza cu mesele de Crăciun.
4. **„Întrebările cu care plec”** are 8 carduri. Cel nou are întrebarea în română mare și, sub ea, varianta în engleză, cursiv, cu `lang="en"`. Stă înaintea lui „Ce te fascinează…”, care rămâne ultimul.
5. „Key Insights · 8” se numără singur.

## Rămân de confirmat (din v1, v2)
Textele de interfață „ești aici”, „vin curând”, „urmează”, „Vezi modulul N” și golul modulului 2 (Maria); subtitlul „Cursul de coaching PURE”; tema „Coaching”; „Merită dacă…”.

## Verificat
- Modulul 3 și modulul 2, la 1440 și la 390: fără depășire laterală, fără erori JS, fără cereri externe.
- `--force-dark-mode` + `WebContentsForceDark`: paginile rămân luminoase.
- Ce se apasă are cel puțin 44 px (stația întreagă e linkul).
- `prefers-reduced-motion`: fără ridicarea cercului.

## Capturi (`capturi/`)
- Primul ecran: `v3-m3-1440-ecran.png`, `v3-m3-390-ecran.png`, `v3-m2-1440-ecran.png`, `v3-m2-390-ecran.png`.
- Pagina întreagă: `v3-m3-1440.jpg`, `v3-m3-390.jpg`, `v3-m2-*.jpg`.
- Cardul în două limbi: `v3-m3-1440-intrebarea-8.png`. Force dark: `v3-m3-1440-force-dark.png`.
