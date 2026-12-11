# Real Time Insights: fișa de curs, v6 (lată pe laptop)

> Ioana, 2026-12-11. Am pornit de la v4 (pagina publicată), cu textul lui Alex neschimbat.
> Pagini: [v6-modulul-3.html](v6-modulul-3.html), [v6-modulul-2.html](v6-modulul-2.html). Le generează `node gen-v6.mjs`, cu stilurile din `assets/curs-v6.css`, care se adaugă peste v4. Fișierul `index.html` nu l-am atins.

## De ce
Alex: „Nu-i puțin cam îngustă pagina în browser-ul de pe laptop? Înțeleg să se îngusteze pentru mobil, dar am 60% spațiu gol pe laptop.”

## Ce se schimbă de la 1100px în sus (sub 1100px, nimic)
1. **Fișa ocupă lățimea site-ului, 1200px**, ca bara de sus și ca paginile de workshop.
2. **Două coloane.** În stânga stă Self Reflection, care rămâne pe ecran cât citești (sticky, la 112px de sus, sub bară). În dreapta sunt „Despre ce a fost modulul?” și Key Insights. Ordinea lui Alex e păstrată, atât la citire, cât și în cod.
3. **Coloana din dreapta are cel mult 600px.** Un rând de insight are cel mult 75 de caractere, măsurate pe textul randat, cu toate insight-urile deschise, la 1440 și la 1280.
4. **Schema conflictului stă deasupra textului ei.** Lângă ea, textul ar fi avut ~25 de caractere pe rând.
5. **„Întrebările cu care plec” ocupă toată lățimea.** Se văd trei carduri întregi și marginea celui următor. Săgețile au rămas.
6. Insight-urile nu sunt în două coloane: când deschizi unul, cel de alături ar rămâne cu un gol, iar rândurile s-ar scurta prea mult.

## Verificare
- Sub 1100px, geometria fiecărui element e identică cu v4. Am comparat pozițiile tuturor elementelor la 390 și la 1000, pentru modulul 3 și modulul 2.
- La 1440, 1280 și 390, pagina nu iese din ecran, nu apar erori și nu se încarcă nimic din afară.
- Butoanele apăsabile au cel puțin 44px. Cu `--force-dark-mode`, pagina rămâne luminoasă.
- Capturi: `capturi/v6-m3-1440-ecran.png`, `capturi/v6-m3-1280-ecran.png`, `capturi/v6-m3-1440-derulat.png` (reflecția rămâne lipită în timp ce citești), `capturi/v6-m3-1440.jpg`, `capturi/v6-m3-1280.jpg`, `capturi/v6-m3-390.jpg`, `capturi/v6-m2-*`, `capturi/v6-m3-1440-force-dark.png`.

## Pentru Mike, după „da”-ul lui Alex
Pe site e nevoie de un singur element care să grupeze, `.lat6`, cu cele două coloane. Pe mobil, grupul dispare din layout (`display: contents`), iar regulile pentru desktop se scriu într-un singur `@media (min-width:1100px)`. Toate regulile sunt în `assets/curs-v6.css`, cam 25 de rânduri.
