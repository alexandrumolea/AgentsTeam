# Destinație: viziunea și obiectivele, pagina de la zero (spec v1)

Ioana, 19.12.2026, pentru Mike. Cererea lui Alex (19.12): „Astăzi îmi revizuiesc obiectivele, așa că aș vrea să facem o pagină de la zero cu ele cu tot ceea ce îți spun eu că rămâne valid.” și „această pagină vreau să o construim direct în destinație, să am ceva vizual.”

Schița: [schita.html](schita.html) (stări `#gol`, `#patru`, `#sase`), capturi 1440×900: [0 obiective](captura-gol.png), [4 obiective de PROBĂ](captura-patru.png), [6 obiective de PROBĂ](captura-sase.png). Variantele `-dark` sunt randate cu `--force-dark-mode` și ies identice (aceeași sumă md5), deci pagina nu se întunecă.

## 1. Pe scurt

- Pagina **înlocuiește ecranul „Destinație” (⌘3)**. Ecranul vechi (inelele, procentele, ariile R1–P4, semnalul lui Tudor) se mută pe **⇧⌘3**, ca a doua față, până decide Alex ce păstrează din el.
- Sus, **viziunea**: o singură „fereastră de lumină” cu cele trei propoziții ale lui Alex, mari, fiecare cu lumina ei. E piesa principală și ocupă cel puțin jumătate din ecran.
- Dedesubt, **obiectivele**, carduri albe solide pe un rând (1–4) sau pe două rânduri de câte trei (5–6). Cu 0 obiective, viziunea stă singură în mijlocul ecranului.
- Fără butoane de editare. Ce scrie Tudor în `destinatie.json` apare singur în cel mult 1,5 s, cu o intrare scurtă.

## 2. Unde stă pagina: înlocuiește ⌘3 (recomandarea mea)

| | Ecran nou (⌘8) | Înlocuiește ⌘3 (recomandat) |
|---|---|---|
| Ce vede Alex | Două „destinații” una lângă alta: cea veche, cu procente, și cea nouă | O singură destinație, cea revizuită azi |
| Cererea lui | „De la zero”, „doar ce rămâne valid”: ecranul vechi rămâne la vedere fără să fi fost revalidat | Se respectă: pe ⌘3 stă doar ce a confirmat Alex |
| Dubluri (D-109) | Viziunea ar sta și în `fraza` de pe ⌘3, și pe ⌘8 | Niciuna |
| Navigare | A opta pastilă în bara de sus, deja plină (7) | Nimic nou de învățat; banda de sus („Spre…”) duce deja la ⌘3 |

**De ce:** Alex a spus „de la zero”. Dacă lăsăm ecranul vechi pe ⌘3 și punem pagina nouă alături, inelele și procentele ariilor rămân la vedere ca și cum ar fi încă valide. Le mutăm, nu le ștergem: ariile R1–P4 hrănesc în continuare Anul, Luna și Personal.

Concret:
- `Ecran.destinatie` arată pagina nouă, `ObiectiveView` (numele e al lui Mike), când `destinatie.json` are cheia `obiective_noi`. Dacă cheia lipsește, ⌘3 arată ecranul vechi, ca azi.
- Ecranul vechi (`DestinatieView`) rămâne neatins, accesibil din meniu cu **⇧⌘3, „Ariile și procentele”**, după modelul „Departamentele” (⇧⌘6). Pe pagina nouă nu pun niciun link spre el: Alex nu l-a revalidat.
- Pastila din bară rămâne „Destinație”. Esc duce acasă, ca peste tot.

## 3. Datele

Din `destinatie.json`, cheia `obiective_noi` (există deja, scrisă de Tudor pe 19.12):

```json
"obiective_noi": {
  "revizuit": "2026-12-19",
  "viziune": ["…", "…", "…"],
  "obiective": [
    { "id": "O1", "titlu": "…", "cum_il_recunosc": "…", "termen": "2027-03-31" }
  ],
  "nota": "…"
}
```

- `viziune`: listă de propoziții, exact în cuvintele lui Alex. Pagina merge cu 1–4 propoziții (azi sunt 3).
- `obiective[]`: `titlu` obligatoriu; `cum_il_recunosc` și `termen` (AAAA-LL-ZZ) opționale; `id` opțional (dacă lipsește, afișez O1, O2… după poziție). Numele câmpurilor le confirmă Radu și Tudor; dacă aleg altele, se schimbă doar aici.
- `nota` nu apare pe ecran (e pentru echipă).
- Citire tolerantă, ca în restul `Model.swift`: un câmp lipsă sau gol înseamnă „nu apare”, nu eroare.

## 4. Ierarhia și cele trei așezări

Planșa e 1440 × 848 (sub bara ferestrei) și se scalează cu fereastra, ca `DestinatieView` (`s = min(w/1440, h/848)`). Marginile: stânga 100, dreapta 90, sus 26, jos 34.

Ordinea, de sus în jos:
1. Eticheta `Lab`: „Viziunea · revizuită pe **19 decembrie 2026**” (data din `revizuit`, cu `Zile.lung`; data în `C.text`, restul `C.muted`).
2. Fereastra de lumină cu viziunea (secțiunea 5).
3. Eticheta „Cum ajung acolo · **4 obiective**” și grila de carduri (secțiunea 6).

| Obiective | Viziunea | Obiectivele |
|---|---|---|
| **0** | Fereastra centrată vertical în spațiul liber; Sora 48, interlinia 1,24, spațiu între propoziții 40, padding 72 | O singură linie liniștită sub fereastră, Inter 17 `C.muted`: „Obiectivele apar aici pe rând, pe măsură ce le confirmi.” Fără casete goale, fără „+”, fără contur punctat |
| **1–4** | Sus; Sora 40, interlinia 1,25, spațiu 30, padding 56 | Un rând, n coloane; la 1–3 fiecare card are cel mult 400 pt lățime și grila stă aliniată la stânga; la 4 coloanele împart toată lățimea |
| **5–6** | Sus, mai compactă; Sora 33, spațiu 20, padding 40 | 3 coloane × 2 rânduri, carduri compacte (secțiunea 6) |
| **7+** | Ca la 5–6 | Ca la 5–6; doar aici pagina devine `ScrollView` |

Fereastra își ia înălțimea din conținut (fără înălțime fixă); în schiță, cu 6 obiective, totul încape în 848.

Trecerea dintre așezări (de exemplu de la 4 la 5 obiective): crossfade 0,35 s; fontul nu se animă.

## 5. Viziunea: fereastra de lumină

Ideea: **fundalul aplicației își are sursa aici.** Cele trei lumini din colțurile oricărui ecran (`Fundal`: cer, piersică, lavandă) devin luminile celor trei propoziții. Nu ilustrez cuvintele (nu desenez campus, bani sau oameni); dau fiecărei propoziții o lumină, iar repetiția lui „Fac” (structura lui Alex, nu a mea) ține ritmul.

- **Forma:** dreptunghi cu colțuri de 36, lățimea toată (1250), umbră `C.pro` 10 %, rază 60, y 24, plus o umbră fină de 4 %. Marginea de sticlă: contur interior alb 85 %, 1,5 pt.
- **Straturi, de jos în sus:**
  1. alb 62 % (fereastra se vede peste `Fundal`);
  2. trei lumini, `RadialGradient` circulare: `C.cer`, `C.piersica`, `C.lavanda` (100 % în centru, 80 % la 30 %, 0 la 70 % din rază). Centrul luminii i: x = 70 % + 9 % × i din lățimea ferestrei, y = mijlocul rândului propoziției i. Raza: 280 (0 obiective), 235 (1–4), 200 (5–6);
  3. voalul: `LinearGradient` orizontal, alb 78 % la stânga, 55 % la 52 %, 0 la 82 %. Ține textul mereu pe partea cea mai deschisă;
  4. granulație fină: o textură de zgomot de 180 px (asset), în mozaic, opacitate 7 %, `.blendMode(.multiply)`. Opțională: dacă e scumpă, renunțăm la ea primii;
  5. textul.
- **Un rând = o propoziție:** în stânga, „lentila” (34 pt, cerc umplut cu lumina propoziției, cu reflex alb sus-stânga și contur alb 1,5 pt, umbră `C.pro` 18 %), aceeași materie ca `Vas`. Lentila e aliniată la mijlocul primului rând de text. Apoi textul, la 26 pt de lentilă, lățime maximă 1130 (1220 când nu sunt obiective).
- **Textul:** Sora 300, `C.text`. Primul cuvânt, „Fac”, în Sora 500, `C.pro`. Doar dacă propoziția începe cu „Fac”; altfel rămâne tot în `C.text`. Nu evidențiez alte cuvinte: ce contează mai mult în fiecare propoziție e alegerea lui Alex.
- Viziunea nu se apasă. Nimic nu se suprapune peste ea.

## 6. Cardul unui obiectiv

Suprafață **solidă** (conținutul nu stă pe sticlă): alb, colțuri 24, contur `C.linie` 1 pt, umbră 5 %, rază 24, y 8. Padding 22 / 24 (compact: 18 / 22). Cardurile de pe un rând au aceeași înălțime.

- **Capul:** `Chip(id: "O1")` (varianta neutră, există deja) și, în dreapta, termenul: „până pe” Inter 16/450 `C.muted` + data Inter 16/600 `C.text` („31 martie 2027”, cu `Zile.lung`). Fără termen, nu apare nimic în dreapta.
- **Titlul:** Sora 400, `C.text`, 24 (compact 21), interlinia 1,28, cel mult 3 rânduri.
- **„Cum îl recunosc”** (doar dacă există): linie fină `C.linie`, apoi `Lab` „Cum îl recunosc” (13/650, singurul text sub 16) și propoziția în Inter 17 (compact 16), `C.muted`, cel mult 3 rânduri (compact 2).
- Fără bifă, fără procent, fără bară de progres, fără stare: obiectivele sunt direcția, nu sarcini. Cardul nu se apasă (deocamdată nu are unde duce).

## 7. Tipografie

| Element | Font | Mărime | Greutate | Culoare |
|---|---|---|---|---|
| Etichetele (`Lab`) | Inter Tight | 13 | 650, tracking 1,8, majuscule | `C.muted` (partea importantă `C.text`) |
| Viziunea | Sora | 48 / 40 / 33 | 300 („Fac” 500) | `C.text` („Fac” `C.pro`) |
| Titlul obiectivului | Sora | 24 / 21 | 400 | `C.text` |
| „Cum îl recunosc”, termenul, linia liniștită | Inter Tight | 16–17 | 400–600 | `C.muted` / `C.text` |
| Chip O1… | Inter Tight | 15 | 700 | `C.text` pe `C.text` 6 % |

## 8. Culori și contrast (D-107: pe Lumină, fără bleumarin închis, fără mod întunecat)

Doar culori din `C`: `bg`, `text`, `muted`, `linie`, `pro`, `cer`, `piersica`, `lavanda`. Nicio culoare nouă. Nicio culoare de stare (portocaliu, roșu, cărămiziu): nimic de pe pagină nu e „de făcut” sau „întârziat”.

Contrast calculat pe cel mai rău punct (lumina pură, fără voal):

| Text | Fundal | Raport | Prag |
|---|---|---|---|
| Viziunea, `C.text` | lavandă pură | 8,3:1 | AA |
| „Fac”, `C.pro`, ≥ 33 pt | lavandă pură | 3,7:1 | AA text mare (3:1); în practică stă pe voal, 6,4–8,0:1 |
| `C.muted` pe card | alb | 8,8:1 | AA |
| `C.muted` (linia liniștită) | colțul piersică al fundalului | 7,3:1 | AA |

`C.muted` nu stă niciodată peste lumini (pe lavandă ar avea 4,2:1).

## 9. Mișcarea

Totul e o funcție de `f` (0 → 1), ca în `DestinatieView`, ca să meargă cadru cu cadru și în capturi (`FaraFereastra.captura`, `DESTINATIE_CADRU`).

- **La intrarea pe ⌘3 (răsăritul):** luminile urcă pe rând: y +40 → 0, opacitate 0 → 1, scară 0,9 → 1, easeOut 1,2 s, decalaj 0,12 s. Propozițiile apar la 0,15 s: opacitate și y 8 → 0, 0,5 s, decalaj 0,1 s; lentilele cresc din 0,6 odată cu ele. Cardurile vin ultimele, de la 0,5 s: 0,45 s, decalaj 0,06 s. Totul se termină sub 1,5 s.
- **Respirația:** cât stă ecranul deschis, fiecare lumină se mișcă foarte lent, ±18 pt pe x și ±10 pt pe y, perioade 23 / 29 / 31 s (nu se sincronizează niciodată), easeInOut, dus-întors. Se vede doar dacă te uiți la ea; textul nu se mișcă niciodată.
- **Reduce Motion:** starea finală direct, fără răsărit și fără respirație.
- **Reduce Transparency:** luminile la 35 %, voalul alb 92 % pe toată lățimea, fără granulație. Lentilele rămân (sunt culoare, nu transparență).

## 10. Când se adaugă un obiectiv

Fără butoane de editare deocamdată. Tudor scrie obiectivul în `destinatie.json` pe măsură ce îl dictează Alex; `Store` verifică discul la 1,5 s, deci apare singur, fără ⌘R.

- Pagina ține minte cheile obiectivelor pe care le-a arătat deja (`id`, altfel `titlu`). La prima afișare, toate sunt „văzute” (fără efect).
- Un obiectiv nou intră cu `spring(response: 0.5, dampingFraction: 0.85)`: scară 0,96 → 1, opacitate, y +12 → 0. Celelalte carduri își fac loc cu același arc.
- Timp de 2,5 s are contur `C.pro` 45 %, 2 pt, și o umbră albastră ușoară, care se sting în 0,6 s (în schiță: cardul O4 din `#patru`). Fără confetti: e un moment de claritate, nu de bifă.
- Un text schimbat la un obiectiv existent se actualizează pe loc, fără efect. Un obiectiv scos dispare în 0,3 s.
- Dacă al cincilea obiectiv schimbă așezarea (secțiunea 4), întâi crossfade-ul, apoi intrarea noului card.

## 11. Ce nu apare pe pagină

- Niciun placeholder care să arate a sarcină: fără carduri goale, fără „Adaugă obiectiv”, fără contururi punctate, fără „de definit”.
- Fără procente, inele, bare sau numărătoare de zile. Termenul destinației din `termen` (2027) nu apare aici până nu-l confirmă Alex în revizuirea de azi; dacă îl confirmă, intră ca etichetă lângă „revizuită pe”.
- Fără em-dash-uri în niciun text de pe ecran.

## 12. Accesibilitate

- Fiecare propoziție a viziunii e un element separat pentru VoiceOver; prima are trăsătura de titlu. Lentilele și luminile sunt decor (ascunse).
- Fiecare card e un singur element: „O1, <titlu>. Până pe <termen>. Cum îl recunosc: <text>.”
- Textele urmăresc Dynamic Type doar prin scara planșei (ca restul aplicației).

## 13. Legături cu restul aplicației (de știut, nu de construit acum)

- **Banda de sus** („Spre 31.12…”, pe Acum, Obiceiuri, Anul, Luna) citește `fraza`; Tudor a pus deja viziunea acolo, deci se vede începutul primei propoziții. E în regulă așa.
- **Cardul din „Unul câte unul”** leagă pașii de O1–O5 vechi (`docs/obiective.md`). Dacă obiectivele noi primesc tot O1, O2…, legăturile vechi de pe cei 49 de pași ar arăta alt sens. De decis de Tudor și Radu înainte ca obiectivele noi să înlocuiască tabelul din `docs/obiective.md`: id-uri noi sau o reclasificare a pașilor.
- Fostul O4 („Fac parte dintr-o echipă vibrantă, vie și agilă, smart”) a devenit prima propoziție a viziunii.

## 14. Ce așteaptă decizie

1. **Alex:** ⌘3 înlocuit (recomandat) sau ecran separat? Ce rămâne din ariile R1–P4 și din procente (decide soarta lui ⇧⌘3)?
2. **Alex:** linia liniștită de la 0 obiective rămâne sau pagina stă doar cu viziunea?
3. **Radu / Tudor:** numele câmpurilor (`cum_il_recunosc`, `termen`, `id`) și id-urile noilor obiective față de O1–O5 vechi.

## 15. Strategiile (2026-12-26, D-151)

Cererea lui Alex: strategiile, „tot la tab-ul destinație”; una dintre ele e și direcția lunii. Textele stau doar în date, private. Construit: `ObiectiveView.swift` (`BandaStrategii`), formatul în `apps/destinatie/README.md`.

**Ce am ales.** Pagina se citește de sus în jos: vârfurile (viziunea), drumul (obiectivele), pământul de unde pleci (strategiile). Strategiile stau într-o bandă solidă, fixă, pe toată lățimea, la marginea de jos a ferestrei, cu aceeași linie ca orizontul.

- **De ce fixă:** cu 4 obiective, pagina se derulează la 1440 × 900. Puse sub carduri, strategiile n-ar fi apărut fără derulare. Acum se văd mereu, iar obiectivele trec pe sub linie, tăiate, deci se vede că pagina continuă.
- **De ce bandă, nu carduri:** patru carduri sub patru obiective ar fi părut perechi (strategia 1 pentru obiectivul 1). Eticheta stă în stânga, deci coloanele nu cad sub carduri.
- **Direcția lunii:** placă albă, contur subțire albastru și un rând, „Direcția lunii …”, cu luna din date. Fără portocaliu: acolo înseamnă „așteaptă după Alex”.
- **Loc:** cu strategii, peisajul se strânge pe verticală la 82 %; textul rămâne la mărimea lui. Titlurile obiectivelor se văd întregi pe primul ecran, de la 1100 × 720 în sus.
- **Mărimi:** strategia 17 pt (minim 16), Sora 400; direcția lunii 14 pt (minim 13), Inter 600, `C.pro`. Fundal `C.bg` plin, fără sticlă, deci nimic de schimbat la Reduce Transparency. Intră ultima (1,1 s, doar opacitate); cu Reduce Motion, direct.
- **Limita:** banda e gândită pentru 1–4 strategii; de la a cincea trece pe al doilea rând și `dest verifica` atenționează.

**Pe iPhone** (pentru v1): fără bandă fixă, ar lua prea mult din ecran. Sub peisaj, direcția lunii apare ca un rând mic; strategiile vin după obiective, ca o singură listă numerotată pe aceeași suprafață solidă, cu strategia lunii pe placă albă. Atingerea rândului de sus derulează la listă.

**Pe iPad, culcat:** aceeași compunere ca pe Mac, cu banda jos, deasupra zonei sigure. **În portret** și în ferestre înguste: banda rămâne jos, pe două coloane; dacă fereastra e la lățime de telefon, forma de iPhone.

**Comun, în `DestinatieKit`:** citirea tolerantă a strategiilor și textul „Direcția lunii …” (`Strategie.directia`); diferă doar așezarea.
