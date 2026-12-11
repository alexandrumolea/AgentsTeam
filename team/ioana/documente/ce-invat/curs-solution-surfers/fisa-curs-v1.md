# Real Time Insights: fișa de curs, mock-up v1 (Solution Surfers, modulul 3)

> Ioana, 2026-12-11. Prima intrare de tip curs cu reflecție personală (D-123). Doar mock-up-urile paginii; mesajele și carouselul vin după ce Alex agreează pagina și conținutul.
> Pagini: [a-reflectia-intai.html](a-reflectia-intai.html), [b-caietul.html](b-caietul.html), [c-harta-pliata.html](c-harta-pliata.html) (comutator jos în dreapta). Capturi: [capturi/](capturi/) (`*-1440.jpg` și `*-390.jpg` = pagina întreagă; `*-ecran.png` = primul ecran; `*-force-dark.png`). Generator: `node gen.mjs` (textul stă într-un singur loc).
> Stilul e cel construit de Mike pe branch-ul `real-time-insights-v1`: `assets/site.css` e copia build-ului, iar `assets/curs.css` adaugă doar piesele noi.

## Textul
Textul lui Alex e copiat exact, cu ortografia lui. Am făcut doar trei lucruri peste el:
1. L-am împărțit în blocuri: Self Reflection, Despre ce a fost modulul?, Key Insights.
2. În fiecare insight am pus în **bold** o propoziție a lui (miezul) și am evidențiat pe loc întrebările și frazele citate. „Te înțeleg perfect” e tăiat cu o linie, iar înlocuirile lui sunt pe albastru deschis.
3. Întrebarea mare „Din ce vrei să faci mai mult? Ce vrei să continui?” e scoasă în evidență și e propunerea mea pentru `ideea`, fraza de pe fir.

Ce lipsește și trebuie dat de Alex sau propus de Clara: `merita` („Merită dacă…”), obligatoriu la intrările terminate. Tema „Coaching” e o propunere: azi există doar „Performanță”, iar temele le alege Tudor. Titlul „Cursul de coaching PURE” vine din nota lui Alex, „Solution Surfers (PURE)”; trebuie confirmat.

## Cele trei direcții

| | A · Reflecția întâi | B · Caietul (recomandat) | C · Harta pliată |
|---|---|---|---|
| Forma | o coloană, ca fișa de carte de azi | două coloane pe desktop: în stânga cursul și reflecția (lipite sus când derulezi), în dreapta modulul și ideile | o coloană; reflecția deschisă, ideile pliate |
| Reflecția (Î2) | sus, pe o suprafață caldă plină, înaintea ideilor | sus în stânga; rămâne pe ecran cât citești ideile | sus, deschisă; ideile vin imediat sub ea, iar „despre modul” stă la final |
| Întrebările (Î3) | evidențiate pe loc, în text | evidențiate pe loc + pachetul **„Ia întrebările cu tine”**: câte o întrebare pe card, ‹ › sau swipe, 1 / 7 | fiecare idee arată doar miezul și „? 2 întrebări”; textul complet se deschide la click |
| Modulele (Î4) | **o intrare care crește**: „Modulele mele: 3 · 4”, o secțiune pe modul, modulul nou intră deasupra | **o intrare pe modul, legate în serie**: „Seria Solution Surfers: 3 → 4”, „Modulul 4 · februarie 2027” la final | **o intrare care crește**, cu module ca taburi: „Modulul 3 / Modulul 4” |
| Cost pentru Mike | mic: blocuri noi în fișa de azi | mediu: grila pe două coloane, pachetul (scroll-snap + un script mic), câmpul `serie` | mediu: `details` fără script, taburi pentru module |

### Ce deosebește o fișă de curs de una de carte (Î1), în toate trei
- **Discul cu numărul modulului** ia locul copertei: același disc de sticlă al cursurilor, cu „3” în Sora și inelul subțire. O carte are copertă, un curs are un număr, iar numărul crește.
- **Self Reflection** există doar la cursuri (și la cărțile la care Alex vrea): suprafață caldă, plină (`--warm-bg`), cu linia portocalie a punctului „acum”. E singurul bloc cald din pagină, deci e primul pe care îl vede ochiul.
- **Tetralema** e singura schemă: un romb cu A, B, amândouă, niciuna. Are un rol, nu decorează: arată că o dilemă are patru ieșiri, nu două. Celelalte instrumente stau ca etichete.

## Recomandarea mea: B · Caietul, cu o intrare pe modul
**Pagina.** Pe desktop, B ține reflecția pe ecran tot timpul: partea cea mai valoroasă nu se pierde sus când citești insight 4. Pachetul de întrebări răspunde la „zidul de text” fără să taie nimic din text și e o piesă interactivă și compactă, cum îi plac lui Alex. Cardurile din pachet sunt deja forma carouselului de Instagram și LinkedIn: Clara și Maria pornesc de la ele.

**Modulele (Î4): o intrare pe modul, legate printr-un câmp `serie`.**
- „Real time” înseamnă momentul: fiecare modul are data lui, reflecția lui și postarea lui. Pe fir apar trei puncte, în decembrie, februarie și mai, nu unul care se tot mută sus.
- Fiecare postare duce la o adresă care rămâne neschimbată, cu previzualizarea ei (`og:title` „Solution Surfers, modulul 3”). La o intrare care crește, linkul din decembrie ar deschide în februarie o pagină cu alt conținut sus.
- Aprobarea rămâne una pe intrare (Radu: „o intrare nouă = un fișier nou”). O pagină deja aprobată nu se rescrie.
- Ce cere: un câmp opțional `serie: solution-surfers` (+ `modul: 3`). Build-ul desenează din el rândul seriei și numără cursul o singură dată la „2026 · 1 curs”. Pe fir, intrarea arată „Curs · Coaching · Modulul 3” și discul cu „3”.

Varianta A sau C (o intrare care crește) e mai bună doar dacă Alex vrea să citească tot cursul într-un singur loc la final. Se poate adăuga mai târziu o pagină „toată seria”, făcută din aceleași fișiere.

**Ce se poate combina** (Alex alege des piese din mai multe direcții): pachetul de întrebări din B merge și în A sau C. Ideile pliate din C merg și în coloana din dreapta a lui B, dacă pagina i se pare prea lungă.

## Linia de final (Î5)
Stă în banda „urmărește” de sub fișă, în locul frazei de azi („Când termin o carte sau un curs…”), ca să nu avem două fraze de final. Pe mock-up e un placeholder marcat „Linia de final · text: Maria / Clara”: ideea că Alex își postează consecvent, pe propriul site, insight-urile din drumul lui de creștere. Butoanele LinkedIn și Instagram rămân.

## Pe telefon (390)
- A și C: aceeași ordine ca pe desktop. În C, taburile arată doar „Modulul 3 / Modulul 4”.
- B: o coloană, iar reflecția urcă înaintea seriei, ca întrebarea mare să intre în primul ecran. Pachetul se trage cu degetul (82 % din lățime, cardul următor se vede pe margine).
- Ideile scurte (6, 7) trec din Sora 26 în Inter 18 semibold: pe 390 erau prea înalte.
- Discul pierde eticheta „modulul” și păstrează doar cifra.

## Verificat
- 1440 × 900 și 390 × 844 (dpr 2, mobil emulat): fără depășire laterală pe nicio direcție. Nicio cerere externă, nicio eroare JS (CDP).
- `--force-dark-mode` + `WebContentsForceDark`, plus Mac-ul în mod întunecat: paginile rămân luminoase (`color-scheme: only light`, ca site-ul). Capturile: `capturi/*-1440-force-dark.png`.
- Text doar pe alb 93 % sau pe suprafețe pline (`--warm-bg`, alb); evidențierile sunt fundaluri deschise sub text `#14161F`. Sora doar de la 26 px; sub 16 px doar etichete cu litere mari (și cifrele din cercurile ideilor, 14 px, ca în fișa de azi). Ce se apasă are cel puțin 44 px.
- `prefers-reduced-motion`: fără tranziții. `prefers-reduced-transparency` și browserele fără `backdrop-filter`: le acoperă `site.css`.
- Capcană notată: `site.css` are deja clase globale `.lead` și `.st`, cu alt sens. Am folosit `.intro` și `.c-st`; la construcție, Mike prefixează sub `.rti-pag`.

## Pentru Mike (după alegerea lui Alex)
- Câmpuri noi, toate opționale: `reflectie` (`intro`, `intrebare`, `text`), `modul_despre` (`intro`, `tetralema`, `unelte[]`), `serie` + `modul`. Ideile fără titlu: `idei[].titlu` devine opțional, iar miezul îl marchează Clara în text (de ex. `**…**`).
- Pachetul (B): îl generează build-ul din întrebările marcate în text, fără o listă separată de întrebat. Ordinea: întâi reflecția, apoi ideile.
- Rombul Tetralemei e o piesă specifică acestui curs. Propun să nu devină component: la alte cursuri, „Despre modul” e o listă.
