# Destinație, tabul Departamente (v2)

Adăugat: 2026-12-29. Autor: Ioana. Pentru: Mike. Completat 2026-12-30: categoriile de principii, secțiunea 9; business-urile și textele lungi, secțiunea 10.

**Ce vrea Alex:** un tab separat, nu în Echipa. Fiecare departament își arată obiectivul și principiile de lucru, adică ce știm deja că funcționează.

**Ideea:** un singur departament pe ecran, citit ca o pagină. Obiectivul e cel mai mare text, principiile vin imediat sub el, iar planul și oamenii se deschid la cerere.

**De ce listă în stânga și unul deschis în dreapta:** 7 obiective cu câte 4 sau 5 principii, puse alături, ar fi iar un perete de text. Așa, tot ce contează la un departament încape pe un ecran, iar ↑ ↓ trece prin toate.

## 1. Ce înlocuiește v2 și ce rămâne din v1

| Din `destinatie-departamente-v1.md` | Acum |
|---|---|
| §1 locul, §2 antetul cu 4 cifre, §3 grila pe benzi, §9.1 și lățimile din §9.8 | înlocuite; `GrilaDepartamente` și `SchimbatorEchipa` se șterg |
| §6 chenarul punctat din jurul obiectivului | înlocuit: rămâne doar pastila |
| §7 capturile, §9.7 subsolul | înlocuite de secțiunile 6 și 8 de aici |
| §4 oamenii, §5 regula action planului, §8 „Făcute” | rămân, mutate în „Planul și oamenii” |
| §9.2 până la §9.6 The Wise, culorile din §9.8 | rămân |
| §10 Personal | rămâne neatins; folosește `Tabel`, `CelulaColoana`, `Flux`, `OmCapsula`, `RandFacute`, deci ele nu se șterg |

## 2. Date
- `DepartamentPlan` primește `principii: [Principiu]?`, cu `titlu`, `cum`, `exemplu`, `sursa`, `data`, `confirmat`, toate opționale la citire. Un principiu greșit sau fără `titlu` se sare și nu strică restul fișierului.
- Ordinea e cea din fișier. Aplicația doar citește.
- Doar `confirmat == false` înseamnă propunere. Câmpul lipsă nu primește semn.
- Principiile nu intră în exportul „Cum mă organizez”, indiferent de `public`.
- `date-exemplu/departamente.json` primește principii inventate la câteva departamente, cu un `exemplu` și un `confirmat: false`. Unul rămâne fără `principii`, pentru starea goală.

## 3. Pe Mac: navigarea
- `Ecran` primește `.departamente`. Butonul „Departamente” stă între „Anul” și „Echipa”.
- Meniul „Mergi”: „Departamente”, ⌘5, între Anul și Echipa. ⇧⌘6 duce tot aici, printr-un buton ascuns în `RootView`, ca meniul să nu aibă două rânduri la fel.
- Echipa rămâne doar cu oamenii, fără comutator. `VedereEchipa` și `nav.echipa` dispar.
- În organigramă, click pe numele unui departament deschide tabul nou direct pe el.

**Bara cu 8 butoane** (lățimi măsurate cu Inter Tight 16):

| | Bara | Cu pastila ceasului |
|---|---|---|
| Marginea de azi, 18 pt | 808 pt | până la 1082 pt: nu încape la 1100 |
| **Marginea nouă, 12 pt** | **712 pt** | 986 pt cu titlu, 834 pt doar cu ceasul |

- În `Comutator.eticheta`, `padding(.horizontal, 12)` la orice lățime. Textul rămâne 16 pt și numele rămân întregi.
- Sub 1280 pt lățime de fereastră, `PastilaCeas` arată doar punctul și ceasul. Titlul pasului rămâne în `.help` și în eticheta VoiceOver. Lățimea se măsoară pe `RootView` și se ține în `Nav`, nu în bară.

## 4. Pe Mac: așezarea

```
 DEPARTAMENTE          ┌ bandă 5 pt, culoarea departamentului ──────────┐
 ┃ Social Media        │ Learning Studio                                │
[┃ Learning Studio  ]  │ OBIECTIVUL  (de confirmat cu tine)             │
 ┃ Business Dev.       │ Obiectivul, mare, pe 2 sau 3 rânduri           │
 ┃ Strategy            ├────────────────────────────────────────────────┤
 ┃ Product             │ PRINCIPII DE LUCRU  ce știm deja...  Arată sursele
 ┃ Process Impr.       │ 1  Titlul principiului                         │
                       │    Cum, într-o frază                           │
 ┃ The Wise            │ 2  ...                                         │
                       └────────────────────────────────────────────────┘
                       ┌ Planul și oamenii        9 pași deschiși ...  ›┐
```

- Conținutul: `padding(.horizontal, 40)`, sus 22, jos 24, lățime maximă 1440 cu tot cu margini, centrat când fereastra e mai lată.
- Lista are 256 pt, fix. Între listă și pagină, 24 pt. Pagina ia restul: 740 pt la 1100, 1080 pt la 1440.
- Lista stă pe loc; se derulează doar pagina. La schimbarea departamentului, pagina revine sus.
- Fără titlu mare de ecran și fără cifre în antet: obiectivul e titlul.
- Suprafețele sunt albe și pline. Nu punem sticlă sub text.

### Lista

| Element | Valori |
|---|---|
| Titlu | `Lab("Departamente")` la 14 pt, `padding(.horizontal, 14)`, 10 pt sub el |
| Rând | buton de 48 pt înălțime, 4 pt între rânduri, `padding(.horizontal, 14)`, pe toată lățimea |
| Semn | bară verticală 4 × 22 pt, raza 2, `C.departament(id)`, 12 pt până la text |
| Nume | `F.inter(17, 500)`, `C.text`, un rând; numele din ECHIPA.md, altfel `nume`, altfel `id` |
| Ales | `F.inter(17, 600)`, fundal alb, raza 14, chenar `C.linie`, umbra `.black.opacity(0.04)`, radius 10, y 3 |
| Hover | fundal `.white.opacity(0.5)`, raza 14 |
| The Wise | la „Business-uri”, vezi secțiunea 10 |

`Lab` primește un parametru `marime`, implicit 13, ca restul aplicației să nu se schimbe. Pe acest ecran e mereu 14.

### Pagina: obiectivul
Un singur card pentru obiectiv și principii: raza 22, chenar `C.linie`, umbra ca mai sus.
- **Zona de sus:** banda de 5 pt în `C.departament(id)`, fundal aceeași culoare 10 % peste alb (The Wise: `#FEF5F1`, ca azi), margini 32, sus 22, jos 26.
- **Numele:** `F.sora(22, 400)`, `C.text`.
- **La 18 pt sub el:** `Lab("Obiectivul")` și, la 12 pt în dreapta, pastila existentă „de confirmat cu tine”. Fără chenar punctat în jurul textului.
- **La 8 pt sub etichetă:** obiectivul, `F.sora(28, 300)`, `C.text`, `lineSpacing(4)`, pe toată lățimea (secțiunea 10), netăiat. Când pagina are sub 860 pt, `F.sora(24, 300)`.

### Pagina: principiile
Margini 32, sus 24, jos 14, pe alb.
- **Antetul secțiunii:** `Lab("Principii de lucru")`, la 12 pt „ce știm deja că funcționează”, `F.inter(16)`, `C.muted`. În dreapta, butonul „Arată sursele” / „Ascunde sursele”, `F.inter(14, 550)`, `C.muted`, ținta de minim 32 pt înălțime. Butonul lipsește dacă niciun principiu nu are sursă sau dată.
- **Un principiu:** `HStack(alignment: .top)`, `padding(.vertical, 14)`, linie `C.linie` între ele.

| Element | Valori |
|---|---|
| Numărul | `F.sora(26, 300)`, `C.pro`, coloană de 48 pt, pe aceeași linie de bază cu titlul |
| Titlul | `F.sora(20, 400)`, `C.text`, netăiat |
| Propunere | după titlu, la 10 pt, pastila cu textul „propunere” (stilul celei de la obiectiv); când nu încape, trece dedesubt (`Flux`) |
| Cum | `F.inter(17)`, `C.text`, la 2 pt sub titlu, lățime maximă 720 |
| Exemplul | „De exemplu: ” și textul, `F.inter(16)`, `C.muted`, la 4 pt; lipsește dacă nu există |
| Sursa | numai cu sursele arătate: „Tudor, 12.11”, `F.inter(14)`, `C.muted`, la 4 pt; data cu `Zile.scurt`, plus anul când nu e cel curent |

Numerele sunt pentru vorbit („schimbă principiul 2”), nu pași obligatorii. De aceea nu le legăm cu linii sau săgeți.

## 5. Pe Mac: „Planul și oamenii”
La 16 pt sub cardul mare, un card separat, închis la pornire.
- **Închis:** un buton pe toată lățimea, 60 pt înălțime, margini 32, raza 22, alb. În stânga „Planul și oamenii”, `F.inter(17, 600)`. În dreapta „9 pași deschiși, 2 la tine, 1 întârziat”, `F.inter(16)`, `C.muted`, apoi `chevron.right` de 12 pt. Bucățile cu zero lipsesc; „1 întârziat” e în `C.stare(.late)`, 600. Fără niciun pas: „niciun pas deschis”.
- **Deschis:** săgeata se rotește în jos, cardul crește pe loc și pagina derulează până la el, `.snappy(duration: 0.25)`.
- **Înăuntru,** margini 32, jos 28. Când pagina are minimum 860 pt, două coloane cu 32 pt între ele: stânga 380 pt, dreapta restul. Sub 860, una sub alta, în ordinea de mai jos.

| Coloana | Conținut, din codul existent |
|---|---|
| Stânga | `bandaCine`, fără nume: oamenii, ariile, obiectivele mari. Apoi „Gata înseamnă”, cu termenul. Apoi luna curentă pe `C.portocaliu.opacity(0.08)`, raza 14, margini 14, cu bara de stări și „N făcute în lună ›”. Apoi `bandaApoi`. Între blocuri, 20 pt. |
| Dreapta | `bandaActiuni`: action planul, „încă N ›”, „N mai târziu ›”, „N în așteptare ›”. La The Wise, sub ele, `SubsolBoard`. |

- Pastila „acum” trece de la 13 la 14 pt.
- „Făcute” și listele de pe board se deschid în același panou din dreapta (`FacuteStrat`), iar un om deschide fișa (`FisaStrat`). Ambele straturi stau și peste tabul nou.

## 6. Stări

| Situația | Ce se vede |
|---|---|
| `principii` lipsește sau e gol | „Încă niciun principiu scris.”, `F.sora(20, 400)`, apoi „Spune-i lui Tudor ce funcționează deja și apare aici.”, `F.inter(17)`, `C.muted`. Antetul secțiunii rămâne, fără butonul surselor. |
| `obiectiv` lipsește | „Nedefinit încă.”, la mărimea obiectivului, `C.muted`, fără pastilă |
| Lipsește `departamente.json` sau lista e goală | mesajele de azi, `F.sora(30)`, fără listă și fără card |
| Eroare de citire | sub ultimul card, `F.inter(15, 600)`, `C.atentie`, ca azi |
| Fereastra 1100 × 720 | obiectivul la 24 pt, planul pe o coloană, pagina se derulează; lista rămâne întreagă |
| Lista mai înaltă decât fereastra | se derulează separat, numai atunci |

## 7. Tastatură, memorie, accesibilitate
- **↑ ↓** schimbă departamentul și se opresc la capete. **→** deschide „Planul și oamenii”, **←** îl închide. Tastele sunt active doar pe acest ecran, fără fișă și fără panou deschis; în panoul „Făcute”, ← → rămân ale lunilor.
- **Esc:** panoul, apoi fișa, apoi Acum, ca azi.
- **Se ține minte între porniri:** departamentul ales (`departamentAles` în preferințe, cu garda `Nav.preferinte`). E altă cheie decât filtrul din Focus mode. Dacă id-ul nu mai există, se deschide primul din fișier.
- **Se ține minte doar cât rulează aplicația:** planul deschis și sursele arătate, comune tuturor departamentelor. Cu planul deschis, ↑ ↓ trece prin planurile tuturor.
- **La repornirea pentru versiunea nouă:** `Actualizare` reia tabul și departamentul. O stare veche cu `ecran: "echipa"` și `departamente: true` se citește ca tabul nou.
- **Mișcare:** la schimbarea departamentului, `.opacity` 0,15 s. Cu Reduce Motion, totul se schimbă pe loc.
- **VoiceOver:** rândul ales are `.isSelected`. Un principiu e un singur element: „Principiul 2, propunere: titlul. Cum. De exemplu…”, cu sursa și data ca valoare, chiar când sunt ascunse. Butonul planului spune „deschis” sau „închis”.
- **Contrast:** `C.text` și `C.muted` au peste 8:1 pe alb și pe fundalurile de 10 %, `C.pro` are 8:1 pe alb. Culoarea departamentului e doar semn, niciodată text.

## 8. Capturi și „gata”
- `--ecran departamente` desenează fereastra întreagă cu bara de sus, implicit 1440 × 900, cu `--latime`, `--inaltime`, `--departament <id>`, `--plan-deschis`, `--surse`. `--ecran echipa --fata departamente` rămâne ca alias, iar `--lista <dep>` merge peste tabul nou. În captură, derularea trece prin `Defilare`.
- `--departamente-cifre` nu se schimbă, deci testele de paritate rămân valabile.
- README: ⌘5, ⇧⌘6, câmpul `principii`, capturile.

**E gata când:**
1. la 1440 × 900, un departament cu 5 principii arată obiectivul, toate principiile și rândul „Planul și oamenii” fără derulare;
2. la 1100 × 720, toate cele 8 butoane se văd, și cu ceasul pornit, fără meniul „»”;
3. tot ce era pe fața veche se găsește în „Planul și oamenii”, inclusiv listele board-ului la The Wise;
4. un departament fără `principii` arată starea goală, iar fișierul se citește întreg;
5. Echipa nu mai are comutator, iar Personal arată exact ca înainte;
6. cu macOS pe întunecat, ecranul rămâne pe Lumină.

## 9. Categorii de principii (2026-12-30)

**Ce vrea Alex:** principiile despre misiunea produsului stau primele, într-o categorie a lor.

**Ideea:** o categorie e o zonă proprie a cardului, pe culoarea departamentului, lipită de obiectiv. Sus, pe culoare, stă „de ce”; jos, pe alb, stă „cum lucrăm”.

**Regula, pentru orice departament**
- `Principiu` primește `categorie: String?`. Lipsă, gol sau doar spații înseamnă fără categorie.
- Principiile cu aceeași categorie formează un grup, iar cele fără categorie formează și ele unul. Grupurile stau în ordinea primei apariții din fișier; în grup, ordinea rămâne cea din fișier.
- Dacă niciun principiu nu are categorie, ecranul arată exact ca în secțiunea 4.
- Numerotarea e continuă pe toată pagina, după grupare. „Principiul 6” e unul singur. În fișier ținem categoriile grupate, ca numărul de pe ecran să fie și cel din fișier.
- Gruparea și numerele se calculează în `Departamente.swift`, nu în vedere. `--departamente-ecran-cifre` scrie și `categorie`, în ordinea de pe ecran.

**Etichetele**
- Grupul cu categorie: `Lab(categorie)` la 14 pt, fără text explicativ lângă.
- Grupul fără categorie păstrează antetul de azi: „Principii de lucru”, cu „ce știm deja că funcționează”. Dacă toate principiile au categorie, antetul acesta lipsește.
- „Arată sursele” apare o singură dată, în dreapta primului antet, și le arată pe toate.

| Element | Grup cu categorie | Grup fără categorie |
|---|---|---|
| Fundal | același cu zona obiectivului (culoarea 10 %, The Wise `#FEF5F1`), pe toată lățimea cardului | alb |
| Margini | 32, sus 18, jos 12 | 32, sus 24, jos 14, ca azi |
| Linie deasupra zonei | `C.linie`, 1 pt, pe toată lățimea, când și zona de deasupra e colorată | fără |
| Titlul | `F.sora(20, 300)`, `lineSpacing(2)` | `F.sora(20, 400)`, ca azi |
| Între principii | fără linie, `padding(.vertical, 8)`: se citesc ca un singur text | linie și 14 pt, ca azi |
| Numărul, cum, exemplul, sursa, pastila | ca în secțiunea 4 | ca în secțiunea 4 |

**Titlul lung** rămâne la 20 pt, ca să nu concureze cu obiectivul (peste 120 de caractere: secțiunea 10). Nu se taie, nu se micșorează și nu are lățime maximă: ia tot rândul, apoi trece pe al doilea. Fără `cum`, sub titlu nu rămâne loc gol.

**Ce se vede** (machetă cu 4 principii de misiune, unul cu `cum`, și 4 de lucru):

| Fereastra | Fără derulare |
|---|---|
| 1440 × 900 | obiectivul, toată misiunea (fiecare titlu pe un rând) și primele 3 principii de lucru; al patrulea e sub margine |
| 1100 × 720 | obiectivul, toată misiunea (titluri pe două rânduri) și antetul „Principii de lucru”, la marginea de jos |

Pragul „totul fără derulare” din secțiunea 8 rămâne pentru cel mult 5 principii, fără categorii.

**VoiceOver:** fiecare antet de grup e titlu (`.isHeader`). Eticheta principiului nu se schimbă. **Contrast** pe fundalul colorat, la toate departamentele: `C.pro` minimum 6,8:1, `C.muted` minimum 7,5:1.

- **Pe iPhone:** aceleași zone, una sub alta, pe toată lățimea ecranului; titlul din categorie `F.sora(19, 300)`, „Arată sursele” în primul antet.
- **Pe iPad:** ca pe Mac; pe vertical și în Split View, aceleași zone pe toată lățimea paginii.

**E gata când:** un departament fără categorii dă o captură identică cu cea de dinainte; unul cu categorii arată zonele de mai sus, numerotate continuu; o categorie repetată mai jos în fișier nu face o a doua zonă; un principiu cu `categorie` goală sau de alt tip decât text nu dispare.

Exemplu (inventat), „Atelierul de olărit”: **Misiunea produsului:** 1. „Vrem ca oricine să poată face cu mâna lui un obiect pe care îl folosește în fiecare zi.” **Principii de lucru:** 2. „Întâi mâinile, apoi teoria”. 3. „Grupuri mici”. Pentru `date-exemplu/departamente.json`, categoria se pune la un singur departament.

## 10. Business-uri și texte lungi (2026-12-30)

**Ce vrea Alex:** coloana are două categorii, „Departamente” și „Business-uri”. Social Intelligence și The Wise sunt business-uri.

**Date**
- `DepartamentPlan` primește `tip: String?`. Doar `"business"` înseamnă business; orice altceva sau lipsa înseamnă departament.
- `Principiu` primește `fara_numar: Bool?`. Ambele se citesc tolerant: o valoare greșită se ignoră, restul rămâne.
- Ordinea de pe ecran: întâi departamentele, apoi business-urile, fiecare în ordinea din fișier. ↑ ↓ urmează ordinea aceasta, iar „primul” la pornire e primul de pe ecran.

### Coloana
- Rămâne în stânga, 256 pt, cu rândurile de 48 pt neschimbate.
- Al doilea antet: `Lab("Business-uri")` la 14 pt, la fel ca „Departamente”: 28 pt între ultimul rând și antet, 10 pt sub antet. Ambele sunt titluri pentru VoiceOver.
- Regula veche, cu spațiul dinaintea departamentelor cu `oameni`, dispare. O grupă goală nu își arată antetul.
- Tabul se numește în continuare „Departamente”, ca bara de sus să încapă la 1100 pt.
- Cu 6 + 2 rânduri, coloana se termină la aproximativ 565 pt de sus. Încape întreagă și la 720.

### Culoarea pentru Social Intelligence
- **Sage, `#9DB08A`** (`sage` din `content/tema.yml`), în `C.departament("social-intelligence")`. E singurul verde, deci nu se confundă cu celelalte șapte. Fundalul zonei: regula generală de 10 %, adică `#F5F7F3`.
- Contrast pe fundal: `C.text` 16,7:1, `C.muted` 8,2:1, `C.pro` 7,4:1. Sage e doar semn, niciodată text.
- În brand, sage e rezervat lecțiilor și pauzei. Aici e o excepție, doar în Destinație, ca semn de identitate.

### Texte lungi și principii fără număr
- **Pragul:** într-o zonă cu categorie, dacă cel puțin un titlu are peste 120 de caractere, toate titlurile zonei trec de la 20 la `F.sora(18, 300)`, cu `lineSpacing(2)`. Mărimea e aceeași în toată zona. Numărul rămâne la 26. Nimic nu se taie. The Wise rămâne la 20.
- **`fara_numar: true`:** coloana numărului rămâne goală, iar textul stă pe aceeași margine cu celelalte titluri. Numărătoarea nu avansează, deci principiul următor cu număr continuă șirul. Locul e cel din fișier. Primul fără număr de după unul cu număr primește 8 pt în plus deasupra, ca să nu pară continuarea lui.
- VoiceOver nu spune „Principiul N” la ele, doar textul; o propunere începe cu „Propunere:”.
- **Cratima nu rupe rândul:** la afișare, în titlu, `cum` și obiectiv, cratima dintre două litere („a-i”, „să-i”) e legată cu U+2060 pe ambele părți. Datele și eticheta VoiceOver rămân neatinse.
- **Obiectivul** pierde lățimea maximă de 880 și ia tot rândul, la toate departamentele. Un obiectiv lung ajunge astfel pe 2 rânduri în loc de 3 la 1440, fără un ultim cuvânt singur.

| Fereastra | Ce se vede fără derulare (4 principii numerotate și 2 paragrafe, titluri de 80 până la 220 de caractere) |
|---|---|
| 1440 × 900 | obiectivul, toată misiunea și începutul rândului „Planul și oamenii”. La 20 pt, misiunea ar trece de margine. |
| 1100 × 720 | obiectivul și primele 3 principii; restul prin derulare |

### Echipa
- Business-urile rămân pe același rând, după departamente, cu panourile de azi: fără șef, fără fișă.
- Șina se oprește la ultimul departament: coloanele business nu desenează nici linia, nici piciorul. Astfel se vede că nu sunt sub Tudor.
- În locul șinei, deasupra primului business, `Lab("Business-uri")` la 14 pt, aliniat la stânga panoului, la 8 pt de el, fără să coboare panourile.
- `EchipaView` alege după `tip`, nu după `oameni`. Dacă ar fi mai puține departamente decât business-uri, șina ajunge cel puțin până sub Tudor.

### Focus mode
- În lista filtrului, o linie (`Divider`) înainte de primul business și una după ultimul, dacă mai urmează ceva. Fără antete: apar doar cele cu carduri, deci lista e scurtă.
- Primul rând devine „Toate”, pentru că lista nu mai are doar departamente. Butonul rămâne „Departament”.
- Ordinea: departamente, business-uri, Coordonare, Personal. Regula e aceeași în `Unul.swift` și `cli/acum.mjs`. Filtrul din Acum nu se schimbă.

- **Pe iPhone:** lista din „Mai mult” are două secțiuni cu aceleași antete; titlurile lungi `F.sora(17, 300)`, cu Dynamic Type.
- **Pe iPad:** aceeași coloană cu două antete; pe vertical, meniul are două secțiuni.

**E gata când:**
1. coloana arată cele două antete, iar ↑ ↓ trece de la ultimul departament la primul business;
2. un fișier fără `tip` nu arată antetul „Business-uri” nicăieri;
3. paragrafele fără număr stau după cele numerotate, fără să schimbe numerele de după ele;
4. zona trece la 18 pt doar când are un titlu de peste 120 de caractere;
5. la 1440 × 900, misiunea Social Intelligence se vede întreagă;
6. în Echipa, șina se oprește la ultimul departament.

Exemplu (inventat), pentru `date-exemplu/departamente.json`: „Târgul de ceramică”, `tip: "business"`, cu misiunea 1. „Vrem ca meșterii din oraș să se cunoască între ei.”, 2. „Aducem cumpărătorii în atelier, nu doar la tarabă.” și un paragraf `fara_numar` de peste 120 de caractere: „Un oraș în care meșterii se știu între ei păstrează meserii care altfel s-ar pierde, iar cine cumpără un vas află și povestea omului care l-a făcut.”

## Pe iPhone
Nu se construiește acum. Când intră:
- „Departamente” stă în „Mai mult”, nu în filele de jos. Primul ecran e lista, cu rânduri de 56 pt; atingerea deschide departamentul (push), cu glisare înapoi.
- Pagina are o coloană, margini 20: numele în bara de sus, obiectivul `F.sora(24, 300)`, numărul principiului în coloană de 36 pt, titlul `F.sora(19, 400)`, cum `F.inter(17)`. Textele cresc cu Dynamic Type.
- „Planul și oamenii” e un rând care deschide un ecran propriu. „Arată sursele” rămâne buton, cu țintă de 44 pt.

## Pe iPad
Nu se construiește acum. Când intră:
- „Departamente” e în bara laterală a aplicației, între Anul și Echipa. Pe orizontală, aceeași așezare ca pe Mac: lista de 256 pt și pagina, cu regula de 860 pt.
- Când rămân sub 720 pt pentru listă și pagină (vertical, Split View), lista devine un meniu cu numele departamentului, deasupra obiectivului.
- Ținte de minimum 44 pt. Cu tastatură, aceleași scurtături ca pe Mac.

**Paritate:** la pasul 5 din planul v4, tabul se scrie în `apps/destinatie/paritate.md` ca „încă doar pe Mac”, în locul feței vechi din Echipa, cu „da”-ul lui Alex. Alegerea departamentului, filtrarea principiilor și cifrele rândului „Planul și oamenii” stau în afara ecranului, ca să treacă ușor în `DestinatieKit`.

## Exemplu (inventat)
„Atelierul de olărit”. Obiectivul: „Fiecare cursant pleacă acasă cu un vas făcut de el.” (de confirmat). Principii:
1. „Întâi mâinile, apoi teoria”: „Lutul ajunge pe masă în primele zece minute.” De exemplu: prima seară, un bol mic. Sursa: Tudor, 12.11.
2. „Grupuri mici” (propunere): „Cel mult opt oameni la o masă, ca fiecare să primească ajutor.”

Exemplul lui Alex pentru Learning Studio, așa cum apare sub principiu: „De exemplu: Social Intelligence → Conflictul în diferite culturi”.
