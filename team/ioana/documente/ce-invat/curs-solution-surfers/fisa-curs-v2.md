# Real Time Insights: fișa de curs, v2 (Solution Surfers)

> Ioana, 2026-12-11, după răspunsul lui Alex pe [v1](fisa-curs-v1.md). Baza: C · Harta pliată.
> Pagini: [index.html](index.html) (deschide v2), [v2-modulul-3.html](v2-modulul-3.html), [v2-modulul-2.html](v2-modulul-2.html). Comutatorul de jos („Numărul modulului”) schimbă între cele două variante ale bilei: `?bila=1` = disc fără text, `?bila=2` = fără bilă (implicit). Generator: `node gen-v2.mjs`. v1 a rămas neatinsă.
> Toate căile sunt relative, fără resurse externe: folderul merge publicat ca pagină statică.

## Ce a cerut Alex
„Ordinea este self-reflection. Apoi, despre ce a fost modulul, apoi key insights, apoi, la final, întrebările cu care plec. Pagina de bază care îmi place cel mai mult este pagina 3. Îmi place că insight-urile pot fi pliate. Nu-mi place cum scrie modulul trei în acea bilă din dreapta. Îmi place că se face legătura cu modulul patru și că voi putea ulterior să navighez ușor între ele. Aș vrea să adăugăm și modulul doi, care a avut loc în octombrie.”

## Ce s-a schimbat față de C (v1)
1. **Ordinea:** Self Reflection → Despre ce a fost modulul? → Key Insights (pliate; primul e deschis, ca să se vadă că se deschid) → **Întrebările cu care plec**.
2. **Întrebările cu care plec:** pachetul de carduri din B, la finalul fișei, pe toată lățimea ei. Cele 7 întrebări sunt copiate exact din text, în ordine: întâi cele din reflecție, apoi cele din ideile 1 și 3, la final „Ce te fascinează…”. Cele pe care și le pune Alex sieși au semnul portocaliu, iar cele pentru client semnul albastru. Pe telefon, cardurile se trag cu degetul.
   **De ce rămân evidențiate și în insight-uri:** acolo stau pliate, deci nu se văd de două ori decât dacă deschizi ideea, iar în idee întrebarea are nevoie de contextul ei („O întrebare de genul…”). Finalul le adună fără context, ca să le iei cu tine.
3. **Bila**, două variante în comutator:
   - **Disc fără text:** discul cursurilor de pe fir (sticlă, inelul), fără cifră și fără „modulul”. Numărul stă în eticheta de sus („Modulul 3”) și în taburi.
   - **Fără bilă (recomand):** nu mai e nimic în dreapta titlului. Numărul modulului devine stația din drumul dintre module, mare și subțire (Sora): 2 ── 3 ── 4. Numărul stă exact acolo unde navighezi, deci nu-l mai spunem de două ori.
4. **Seria are trei module:** 2 (oct 2026), 3 (dec 2026, pagina curentă), 4 (feb 2027, urmează).
   - **Modulul 2 nu are încă fișă**, dar se poate naviga spre el. În drum are cercul alb cu „vin curând”, iar în taburi un punct gol. Duce la o pagină proprie, cu golul desenat („Insight-urile din modulul 2 vin curând.”) și cu drumul spre modulul 3.
   - **Modulul 4** e punctat și nu se poate apăsa: e „urmează”.
   - Jos, în fișă: „‹ Modulul 2 · octombrie 2026” și „Modulul 4 · februarie 2027 · urmează”.

## Ce rămâne la fel
Textul lui Alex, neschimbat (aceleași date ca în v1); BEMORE Lumină; linia de final ca placeholder pentru Maria și Clara; modelul de module din recomandarea v1: o intrare pe modul, legate prin `serie` + `modul`.

## Texte de confirmat (Maria)
„Insight-urile din modulul 2 vin curând.”, „vin curând”, „urmează”, „Citește modulul 3”. Pe pagina modulului 2 sunt marcate ca text de interfață. Rămân deschise și din v1: subtitlul „Cursul de coaching PURE”, tema „Coaching” și `merita`.

## Pentru Mike (după „da”)
- Rândul seriei se face din intrările care au același `serie`, ordonate după `modul`. Un modul anunțat fără fișă are nevoie de o intrare-ciot (`serie`, `modul`, `data`, fără idei); build-ul desenează golul. Un modul viitor: același ciot, cu `data` în viitor, iar build-ul îl face nenavigabil.
- Pachetul: build-ul îl face din întrebările marcate în text, în ordinea de mai sus.
- Capcane în `site.css`: clasele globale `.gol`, `.lead`, `.st` au alt sens (le-am evitat). Grila `main.cont` are nevoie de `grid-template-columns:minmax(0,1fr)`, altfel pachetul lățește pagina. Spațiile de la marginea unui `span` dintr-un element flex dispar, de aceea am pus `&nbsp;`.

## Verificat
- Modulul 3 și modulul 2, în ambele variante, la 1440 și la 390: fără depășire laterală, fără erori JS, fără cereri externe.
- `--force-dark-mode` + `WebContentsForceDark`: paginile rămân luminoase.
- Ce se apasă are cel puțin 44 px. Sora doar de la 26 px (stațiile 26–30, titlul pachetului 26–30).

## Capturi (`capturi/`)
- `v2-m3-fara-bila-1440.jpg`, `v2-m3-disc-1440.jpg`: modulul 3, pagina întreagă pe desktop. `*-ecran.png` = primul ecran.
- `v2-m3-*-390.jpg`: telefon, pagina întreagă.
- `v2-m2-*`: modulul 2, gol.
- `v2-m3-*-1440-force-dark.png`
