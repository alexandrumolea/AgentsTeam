# Destinație, ecranul Echipa: departamentele (v1)

Adăugat: 2026-12-06. Autor: Ioana. Pentru: Mike (construiește în `EchipaView.swift`, un fișier nou `DepartamenteView.swift`, plus `DestinatieApp.swift` pentru `Nav` și meniu).

> 2026-12-29: așezarea e înlocuită de `destinatie-departamente-v2.md` (tab separat). De aici rămân valabile doar §4, §5, §8, §9.2 până la §9.6, culorile din §9.8 și §10.

**Ce vrea Alex:** pentru fiecare dintre cele 5 departamente, să vadă obiectivul, planul pe luni și action planul (tot ce urmează).

**Ideea vizuală (una singură):** aceleași 5 coloane ca șina din organigramă, cu aceleași culori, dar citite de sus în jos: cine, obiectivul, luna asta, lunile următoare, ce urmează. Benzile se aliniază între coloane, deci primul ecran arată, dintr-o privire, toate cele 5 obiective și toate cele 5 rezultate ale lunii curente.

## 1. Unde stă
**Pe ecranul Echipa, ca a doua față a lui, nu tab nou.** Departamentele sunt deja acolo, pe șina organigramei; planul lor e aceeași echipă văzută după ce are de făcut. Comutatorul de sus rămâne cu 4 butoane, iar ⌘4 nu se mută.
- `Nav` primește `var echipa: VedereEchipa = .oameni` (`enum VedereEchipa { case oameni, departamente }`). Ține minte ultima față cât rulează aplicația; la pornire, `.oameni`.
- În antetul ecranului Echipa, rândul de sus devine `HStack { Lab(...); Spacer(); Schimbator }`. `Schimbator` = două capsule „Oamenii” / „Departamentele”, exact stilul din `Comutator` (`F.inter(16, on ? 600 : 450)`, padding 18/7, capsula albă cu umbră pe cea activă, fundal `C.text.opacity(0.05)` în jurul perechii, `padding(4)`).
- Meniul „Mergi”: „Departamentele” cu ⌘5 (`nav.ecran = .echipa; nav.echipa = .departamente`).
- În organigramă, numele unui departament de pe șină devine buton: deschide fața „Departamentele”.
- Schimbarea feței: `.transition(.opacity)`, 0,2 s `easeInOut`; cu Reduce Motion, fără animație. Fișa agentului (`FisaStrat`) rămâne peste ambele fețe, neschimbată.

## 2. Antetul feței
- `Lab("Echipa · <ziua>")` (ca acum) și titlul `F.sora(46, 300)`: „Ce urmează, pe departamente.”
- În dreapta, 4 cifre ca la oameni (`stat(...)`): **pași deschiși** (unici, din toate departamentele), **la tine** (stare `.alex`), **întârziați** (`.late`, cifra în `C.stare(.late)`, 5,8:1 pe fundal, doar dacă > 0), **de confirmat** (obiective cu `confirmat == false`, cifra în `C.text`: nu e o eroare).

## 3. Așezarea: un `Grid` cu 5 coloane și 5 benzi
`Grid(alignment: .topLeading, horizontalSpacing: 12, verticalSpacing: 0)`, coloane egale (`.frame(maxWidth: .infinity)`), sub antet, cu `padding(.horizontal, 40)` ca restul ecranului. La 1440 o coloană are ~262 pt; la 1100 (minimul ferestrei), ~196 pt, iar textul doar se rupe pe mai multe rânduri. Ordinea coloanelor = ordinea din `departamente.json`.

**Culoarea departamentului se leagă de id, nu de poziție**, și o folosesc ambele fețe (șina trece pe aceeași funcție): `product` → `C.pro`, `strategy` → `C.lavanda`, `social-media` → `C.per`, `business-development` → `C.portocaliu`, `learning-studio` → `C.cer`; un id necunoscut → `C.text.opacity(0.3)`.

**Suprafața:** fiecare celulă are fundal **alb plin** (conținut, fără sticlă), cu linia `C.linie` între benzi (`Rectangle().fill(C.linie).frame(height: 1)` sus, de la a doua bandă). Coloana arată ca un singur card: prima celulă are colțurile de sus 22, ultima colțurile de jos 22, iar întreaga coloană are chenar `C.linie` 1 pt și umbră `.black.opacity(0.04), radius 10, y 3`. `padding(.horizontal, 16).padding(.vertical, 14)` în fiecare celulă.

| Banda | Ce conține |
|---|---|
| A. Cine | Banda de culoare 5 pt sus (`UnevenRoundedRectangle(topLeadingRadius: 22, topTrailingRadius: 22)`), fundal culoare 10 % peste alb. Numele `F.sora(22, 400)`, `C.text`, `lineLimit(2)`. Apoi oamenii (vezi 4). Apoi ariile și obiectivele: `Chip(id:)` pentru R1–R4; pentru O1–O4 `Chip` neutru (în `Chip`, `neutru` include și `id.hasPrefix("O")`), cu `.help` titlul ariei sau al obiectivului. |
| B. Obiectivul | `Lab("Obiectivul")`, apoi textul `F.sora(19, 350)`, `C.text`, `lineSpacing(2)`. Spațiu 12, apoi `HStack { Lab("Gata înseamnă"); Spacer(); Text("31.03") }` (data `F.inter(14, 650)`, `C.muted`), apoi textul `F.inter(16)`, `C.text`. |
| C. Luna curentă | Fundal `C.portocaliu.opacity(0.08)` peste alb (`#FEF6EF`) și o linie de 2 pt `C.portocaliu` sus: e același semn „acum” ca în Harta lunii. `HStack { Lab("Decembrie"); Spacer(); pastila „acum” }`, pastila `F.inter(13, 650)`, text `#7A3A0C` pe portocaliu 18 % (7,0:1), `padding(.horizontal, 8).padding(.vertical, 2)`, `Capsule`. Rezultatul lunii `F.inter(17, 500)`, `C.text`. Dedesubt `BaraStari(stari: pașii departamentului din luna asta, inclusiv gata, umplere: 1, inaltime: 6)` și „3 din 7 pași gata”, `F.inter(14)`, `C.muted` (8,2:1). |
| D. Apoi | Lunile de după cea curentă, până la martie: pentru fiecare, `Text("Ianuarie")` `F.inter(14, 650)`, `C.muted`, și rezultatul `F.inter(16)`, `C.text`; între ele `C.linie`, spațiu 10. Lunile trecute nu se mai arată aici (istoria e în Anul). În martie banda arată „Ultima lună din plan.” |
| E. Action plan | `HStack { Lab("Action plan"); Spacer(); Text("9 pași") }` (`F.inter(14)`, `C.muted`). Pașii sunt `CardPas(pas:, cuArie: true, stins: false)`, cel existent (bara și fundalul pe stare, „întârziat” calculat de `store.stare`), `VStack(spacing: 6)`. Lista nu se taie pe lună, dar unde se schimbă luna termenului apare un separator `Lab("Ianuarie")` cu 8 pt deasupra. |

Benzile A–D se aliniază între coloane (o bandă = un `GridRow`); banda E are lungimi diferite, deci coloanele se termină la înălțimi diferite: e normal, ultima celulă își închide singură colțurile.

## 4. Oamenii (banda A)
- Șeful întâi, apoi membrii în ordinea din date, fără să-l repeți pe șef (în date, `membri` îl conține și pe șef).
- Fiecare om e un buton-capsulă: `F.inter(16, 550)`, `C.text`, `padding(.horizontal, 10).padding(.vertical, 5)`, fundal alb, chenar `C.linie`. Șeful: chenar 1,8 pt în culoarea departamentului (același semn ca pe șină) și `.help("Conduce departamentul")`. Hover: fundal `C.text.opacity(0.04)`.
- Click (sau Enter) pe un om: `nav.fisa = slug` (fișa existentă).
- Capsulele se rup pe rânduri: un `Layout` simplu de tip flow (`spacing: 6`, rânduri la 6).
- VoiceOver: „Andrei, șeful departamentului”, hint „Deschide fișa lui Andrei”.

## 5. Ce pași intră în action plan
- Pașii deschiși (`stare` ≠ gata) din toate fișierele `luni/*.json`, al căror `owner` (fără majuscule) e în `membri`, plus cei ale căror id-uri sunt în `pasi_alex[<id departament>]` (pașii lui Alex, Tudor, Elena). Pașii cu arie P1–P4 sau fără arie intră doar dacă sunt în lista explicită.
- **Ordinea:** `termen` crescător (întârziații ies singuri primii); fără termen la final; la egalitate după arie, apoi text. Un pas rămas deschis dintr-o lună trecută stă tot aici, roșu: nimic din urmă nu se ascunde.
- **Lungimea:** până la 8 pași, toți. Peste 8: primii 6, apoi butonul „încă N ›”, `F.inter(16, 550)`, `C.pro` (8,0:1), care desface lista pe loc (`withAnimation(.snappy(duration: 0.25))`, fără animație cu Reduce Motion); desfăcută, ultimul rând e „mai puțini ‹”. Starea e pe coloană, nu se ține minte.
- Click pe un pas: nimic. Tooltip-ul din `CardPas` arată „unde suntem” (sau starea).

## 6. „De confirmat”, gol, erori
- **`confirmat == false`:** banda B primește un chenar punctat în interior (`RoundedRectangle(cornerRadius: 14).strokeBorder(C.text.opacity(0.5), style: StrokeStyle(lineWidth: 1.2, dash: [4, 4]))`, 3,4:1, `padding(-8)` în jurul textului), ca P1 „de definit” din Destinație: punctat înseamnă propunere. În rândul cu `Lab("Obiectivul")`, în dreapta: pastila „de confirmat cu tine”, `F.inter(14, 600)`, `C.muted`, fundal alb, același chenar punctat, `Capsule`, `.help("E propunerea echipei. După ce o confirmi cu Tudor, semnul dispare.")`. Textul obiectivului rămâne `C.text`, netăiat, neînclinat: e conținut, nu greșeală. Fără portocaliu sau roșu.
- **Fără pași deschiși:** „Niciun pas deschis.”, `F.inter(16)`, `C.muted`. Dacă luna curentă are rezultat, dar departamentul nu are niciun pas în ea, sub el: „Rezultatul lunii nu are încă pași.”, `F.inter(15)`, `C.muted` (semnal util, nu alarmă).
- **Lună fără rezultat în plan:** „Nimic planificat încă.”, `F.inter(16)`, `C.muted`.
- **Lipsește `departamente.json`:** în locul grid-ului, `F.sora(30)` „Departamentele apar aici când există departamente.json în folderul de date.”; erorile de citire în subsol, ca acum (`C.atentie`).

## 7. Ce mai trebuie
- `Store` urmărește și `departamente.json`. `FaraFereastra`: `--ecran echipa --fata departamente` desenează fața (lățime 1440, înălțimea cât conținutul).
- VoiceOver: fiecare coloană e `accessibilityElement(children: .contain)` cu eticheta numelui departamentului; obiectivul neconfirmat: eticheta „Obiectiv, de confirmat: <text>”.

## 8. Ce s-a închis în lună (adăugat 2026-12-06)
**Ce vrea Alex:** „Vreau să văd și la fiecare departament care sunt task-urile done în luna respectivă. Să pot să dau click și să văd lista cu ce este închis.”

**Am ales:** un rând-buton în banda C (Luna curentă), care deschide un panou în dreapta, la fel ca fișa agentului. Fața „Departamentele” rămâne pe luna curentă, fără alegere de lună. Doar panoul are ‹ ›, ca Alex să vadă la review și ce s-a închis în lunile trecute. Așa, complicația stă într-un singur loc.

**Ce se numără.** Un pas intră în luna M dacă luna lui `store.gataLa(p)` e M. Dacă nu are dată, intră în luna fișierului din care vine. Departamentul se ia cu `store.departament(p)`, aceeași regulă ca la action plan. Cele închise altfel (`Lucru.inchis.motiv` = renunțat sau înlocuit) se iau din `store.lucruri` și se atribuie la fel, prin `caPas`. Luna lor e luna din `inchis.data`, altfel `luna`.

**8.1 Rândul din banda C.** Înlocuiește textul „3 din 7 pași gata”. Bara de stări rămâne, cu `.help("3 din 7 pași planificați în decembrie sunt gata")`.
- Butonul: `HStack(alignment: .firstTextBaseline, spacing: 8)` care conține:
  - `Bifa()` (18 pt, cea din `Facute.swift`);
  - cifra, `F.sora(24, 300)`, `C.pro` (7,6:1 pe `#FEF6EF`), cu `.contentTransition(.numericText(value:))`;
  - textul „făcute în decembrie”, `F.inter(16, 500)`, `C.text`;
  - `Image(systemName: "chevron.right")`, `.system(size: 12, weight: .semibold)`, `C.muted`.
- Cuvântul urmează regula din „Făcute”: 1 „făcut”, 2–19 „făcute”, 20+ „de făcute”.
- Ținta: toată lățimea celulei, minim 44 pt înălțime. Pe hover primește fundal `C.pro.opacity(0.06)`, `RoundedRectangle(cornerRadius: 10)`, `padding(.horizontal, 8)` (cu `padding(-8)` în afară, ca textul să rămână aliniat).
- **Zero făcute:** cercul punctat din „Făcute” (18 pt, `C.pro.opacity(0.45)`, dash 3/3) și „Încă nimic făcut luna asta”, `F.inter(16)`, `C.muted`. Rândul rămâne buton numai dacă luna are ceva închis altfel; altfel e text simplu. Înălțimea rămâne aceeași, ca benzile să stea aliniate.
- VoiceOver: eticheta „7 făcute în decembrie”, hint „Deschide lista”.

**8.2 Panoul.** `Nav` primește `var facute: (dep: String, luna: String)?`; panoul e un strat ca `FisaStrat`, cu aceeași intrare ca fișa.
- Așezare: în dreapta, la 12 pt de margini, lățime `min(600, lățime − 24)`, toată înălțimea. Colțuri 26, fundal alb 95 %, umbra fișei. Restul ecranului e estompat: blur 6, voal `C.bg` 35 %.
- Se închide cu Esc (înaintea fișei), cu × sau cu click în afară.
- Doar pe panou, ← → schimbă luna.
- Click pe un om dintr-un card nu face nimic: panoul e pentru citit.
- **Antetul,** cu `padding(24)`:
  - Rândul 1: `Lab(<numele departamentului>)`, cu un punct de 8 pt în culoarea departamentului în față. În dreapta, butoanele ‹ › × (cercuri de 34 pt, ca la fișă). ‹ merge până la prima lună din `plan`, iar › până la luna curentă; la capete sunt dezactivate (opacitate 0,3).
  - Rândul 2: cifra `F.sora(46, 300)` în `C.pro`, apoi „făcute în decembrie” în `F.sora(28, 300)`, `C.text`.
  - Rândul 3: „din 9 pași planificați în decembrie”, `F.inter(16)`, `C.muted`. Se arată numai dacă luna are fișier.
- **Lista,** cu `padding(.horizontal, 24)`:
  - Ordinea e cronologică, pe săptămânile lunii (`store.saptamanaFacut`). Deasupra fiecărei săptămâni stă `Lab("7–11 dec")` (titlul săptămânii), cu 14 pt deasupra.
  - Cardurile sunt `CardFacut`, cu `VStack(spacing: 6)`: bifa rotundă, text netăiat, arie, owner, dată. `CardFacut` primește un parametru nou, `data: String?`, cu valoarea `gataLa ?? termen`.
  - **Data aproximativă** (fără `gata_la`): „≈ 08.12”, cu `.help("Ziua în care s-a terminat nu e notată; e termenul planificat.")`. Fără termen: „≈ 7–11 dec”. Data exactă apare fără semn. Același `C.muted`, nicio altă diferență.
  - VoiceOver: valoarea devine „<owner>, terminat pe 8 decembrie” sau „<owner>, cam pe 8 decembrie”.
- **Închise altfel,** sub listă, discret: un buton „2 închise altfel ›”, `F.inter(16, 550)`, `C.muted`, închis la deschiderea panoului.
  - Desfăcut, arată rânduri simple, fără card și fără bifă.
  - Semnul e `Image(systemName: "xmark")` pentru renunțat și `"arrow.turn.down.right"` pentru înlocuit, `.system(size: 13)`, `C.muted`.
  - Textul e `F.inter(15)`, `C.muted`. Dedesubt, `F.inter(14)`, `C.muted`: „renunțat” sau „înlocuit de T-071”, plus data. Nota din `inchis.nota` apare în `.help`.
- **Lună goală:** cercul punctat și „Încă nimic închis în decembrie.” (luna curentă) sau „Nimic închis în noiembrie.” (lună trecută), `F.inter(17)`, `C.muted`.
- **Mișcarea:**
  - La schimbarea lunii, cifra urcă sau coboară cu `numericText`, iar lista se schimbă cu `.opacity`, 0,2 s.
  - Cu Reduce Motion, nimic nu se mișcă; schimbarea e pe loc.
  - Fără pop și fără licăr aici: ele sunt ale momentului în care un pas coboară pe Harta lunii, nu ale citirii.
- **Captura:** `--ecran echipa --fata departamente --facute <dep>` desenează panoul pe luna curentă.

## 9. The Wise, al 6-lea departament (adăugat 2026-12-06)
**Ce vrea Alex:** „Ne mai lipsește un departament, The Wise - aș vrea să tratăm și tot ce este acolo, tot așa.”

**Am ales:** The Wise este a 6-a coloană, cu aceleași benzi (Cine, Obiectivul, Luna curentă cu „N făcute ›”, Apoi, Action plan). Se deosebește în trei locuri:
- oamenii: doi co-fondatori egali, nu un șef-agent;
- sursele: pașii din Destinație plus board-ul WISE, citit doar;
- banda E are două rânduri în plus, „mai târziu” și „în așteptare”.

**9.1 Așezarea cu 6 coloane**
- Coloanele sunt egale, cu lățimea minimă de 200 pt. La 1440, o coloană are ~213 pt.
- Între Product și The Wise spațiul e de 24 pt (în loc de 12): alt business, aceeași logică. The Wise stă ultima, ca să nu se schimbe locul celorlalte cinci.
- Dacă lățimea conținutului scade sub 1284 pt (6 × 200 + 4 × 12 + 24 + marja), grila intră într-un `ScrollView(.horizontal)` cu indicatori. Coloanele nu coboară sub 200: textul rupt pe 9 rânduri e mai greu de citit decât o derulare.
- Cu 6 coloane, numele departamentului trece la `F.sora(20, 400)` (în loc de 22), iar obiectivul la `F.sora(18, 350)` (în loc de 19). Restul valorilor rămân.

**9.2 Culoarea.** Rămâne în paleta aplicației: `the-wise` → `C.piersica`. Fără accent din manualul Wise, pentru că aplicația e un material BEMORE, cu un singur brand (regula 9, D-107).
- Antetul primește piersică 14 % peste alb (`#FEF5F1`). Pe el, textul gri are 8,2:1.
- Banda de 5 pt e piersică. E decorativă; numele coloanei poartă sensul.

**9.3 Oamenii (banda A)**
- Rândul 1: `Text("Alex și Andreea")`, `F.inter(17, 600)`, `C.text`. Dedesubt, `Text("co-fondatori")`, `F.inter(14)`, `C.muted`.
- Nu sunt butoane: niciunul nu are fișă de agent. Nu au chenar de șef și stau în ordinea din date, în același stil.
- Rândul 2, la 8 pt sub rândul 1: `Text("ajută")`, `F.inter(14)`, `C.muted`, urmat de capsulele Ana, Daria, Matei. Capsulele sunt cele din §4 (click → fișa), dar fără chenar și pe fundal `C.text.opacity(0.04)`: se văd ca sprijin, nu ca membri.
- Datele: `oameni` (co-fondatorii) și `ajuta` (slug-urile agenților).

**9.4 Ce intră în action plan (banda E).** Se citesc două surse, puse într-o singură listă și ordonate după aceeași regulă ca în §5.
- **Pașii din Destinație** cu `departament == "the-wise"` sau din lista explicită. Arată ca acum (`CardPas`).
- **Cardurile de pe board-ul WISE**, citite dintr-un snapshot importat. Aplicația nu scrie nimic pe board.
  - Listele *(Weekly) Priorities* și *Doing* intră în action plan.
  - Starea: *Doing* = „în lucru”; *Priorities* = „de făcut”; un card cu `due` trecut = „întârziat” (calculat ca acum).
  - Termenul = `due`, dacă există.
  - Owner-ul se ia din prefixul titlului: „Alex:”, „Andreea:”, „Alex + Andreea:”, cu sau fără diacritice, cu „+”, „și” sau „&”. Prefixul se scoate din text. „Alex + Andreea” se afișează „Alex și Andreea”. Fără prefix, cardul nu are owner afișat.
- **Ordinea:** întâi cele cu termen, crescător. Apoi cele fără termen: *Doing*, apoi *Priorities*, în ordinea de pe board.
- **Proveniența, discret:** pe cardurile de pe board, la finalul rândului de metadate, stă `Image(systemName: "rectangle.split.3x1")`, `.system(size: 12)`, `C.muted`, cu `.help("De pe board-ul WISE, doar citit")`.
  - Click pe card deschide cardul în Trello (`NSWorkspace.open(url)`).
  - Click pe un pas din Destinație nu face nimic, ca în §5.
  - VoiceOver: valoarea primește „de pe board”.
- **Fără dubluri:** un card al cărui URL sau shortLink apare în `legaturi` la un pas din Destinație nu se mai arată. Pasul din Destinație rămâne.
- **Pragul „încă N”** rămâne cel din §5 (peste 8 pași: primii 6).

**9.5 Backlog, Parked, Decizii**
- Sub action plan, la 10 pt, stau două butoane-text pe același rând, numai dacă au ceva:
  - „12 mai târziu ›” (*Backlog*);
  - „3 în așteptare ›” (*Parked*).
  - Stilul: `F.inter(16, 500)`, `C.muted`, minim 44 pt înălțime.
- Fiecare deschide panoul din §8.2, cu titlul „12 mai târziu” sau „3 în așteptare”, fără ‹ › pe luni.
- În panou, cardurile sunt `CardPas` cu starea „de făcut” (gri), cu proveniența și click spre Trello. Ordinea e cea de pe board.
- **Decizii: deloc în v1.** Nu sunt pași; locul lor e pe board și în `docs/decizii.md`. Un rând în plus ar cere atenție fără să ceară acțiune.

**9.6 Ce s-a închis (§8), pentru The Wise**
- Se adaugă cardurile din *Done*.
- Data e cea a mutării în *Done*, din istoricul board-ului (acțiunea de mutare cu lista de după = Done). Asta e exactă, fără „≈”.
- Fără istoric, data e ultima activitate a cardului, cu „≈” și tooltip-ul din §8.2.
- Luna se ia din această dată.

**9.7 Subsol.** „Board-ul WISE citit la 07:31”, `F.inter(15)`, `C.muted`, cu ora snapshot-ului. Dacă snapshot-ul e mai vechi de 24 de ore: același text în `C.atentie`, 650.

**9.8 Process Improvement, al 7-lea departament (adăugat 2026-12-25, D-150)**
- **Culoarea:** `process-improvement` → `C.cerPlin`, `#4FA3F0` (rolul `cer` din `content/tema.yml`). Banda e culoarea plină, antetul e 10 % peste alb (`#EDF6FE`, textul gri are 8,0:1). E doar semn, niciodată text.
- **De ce nu sage:** e rezervat lecțiilor (D-054), iar lângă piersică devine gri-murdar și se confundă ușor cu griul implicit.
- **Lățimea:** cu 7 coloane, minimul e 180 pt (200 rămâne până la 6). Grila cere 1344 pt, deci toate 7 se văd de la o fereastră de 1424 pt; la 1440 o coloană are ~182 pt. Sub 1424, derularea pe orizontală rămâne.
- **Ca textul să încapă, doar cu 7 coloane:** marginea celulei e 12 (în loc de 16), numele `F.sora(19, 400)` (în loc de 20). Restul fonturilor rămân.
- „ACTION PLAN” și numărul de pași stau mereu pe un rând. Rândul „N făcute în decembrie” rămâne „N făcute” când nu încape: luna e deja scrisă în capul benzii, iar VoiceOver citește textul întreg.

## 10. Modulul Personal (adăugat 2026-12-06)
**Ce vrea Alex:** „Ne mai lipsește un modul, cel personal, să pot să pun tot acolo ceea ce urmărim.”

**Unde stă: tab nou, „Personal”, al 5-lea buton din comutator, ⌘5.** Personalul nu e o echipă, ci viața lui Alex. Un loc al lui se ține ușor departe de ecranele pe care le arăți altora: Echipa poate fi deschisă într-un apel, Personal nu. Fața „Departamentele” trece de pe ⌘5 pe ⇧⌘4 (familia Echipa); a fost construită azi, deci nimeni nu s-a obișnuit încă cu scurtătura.

**10.1 Așezarea.** Aceeași gramatică a departamentelor, ca Alex să citească ecranul fără să-l învețe.
- Antetul:
  - `Lab("Personal · <ziua>")`;
  - titlul `F.sora(46, 300)`: „Ce urmărești pentru tine.”;
  - în dreapta, 3 cifre (`stat`): **deschise**, **făcute în <lună>**, **de confirmat**.
- Sub titlu, oamenii, o singură dată pentru tot ecranul: `Text("cu")`, `F.inter(16)`, `C.muted`, urmat de capsulele Bianca, Vlad, Simona (din §4, click → fișa).
- Grila are 5 coloane: **P1 Sănătate și energie, P2 Familie și relații, P3 Timp liber și bucurie, P4 Creștere personală, Administrativ**. Ordinea e fixă, coloanele egale, cu spațiu de 12. Sub 1100 pt lățime, se aplică aceeași regulă de derulare ca în §9.1.
- Benzile sunt patru:
  - **A. Aria:** `Chip(id:)`, apoi titlul `F.sora(22, 400)`. Administrativ are un `Chip` neutru, „Adm”.
  - **B. Obiectivul:** ca în §3 și §6, cu „de confirmat cu tine” cât timp e draft. Fără „Gata înseamnă”, dacă lipsește.
  - **C. Acum:** fundalul „acum” din §3, textul `acum` al ariei `F.inter(17, 500)`, apoi rândul „N făcute în decembrie ›” din §8.1.
  - **E. Action plan:** ca în §3 și §5, cu „+ Adaugă” la final (10.3).
- Banda D (Apoi) lipsește: personalul nu are plan pe luni. Dacă apare în date, se adaugă ca la departamente.
- **Culoarea:** firul personal, aceeași familie pe toate cele 4 arii.
  - P1–P4: bandă de 5 pt `C.per`; antetul `C.per` 10 % peste alb; textul în `C.perText` are 5,2:1.
  - Administrativ: bandă `C.text.opacity(0.3)` și antet alb.
  - Ariile se deosebesc prin chip și nume, nu prin 5 culori.

**10.2 Ce intră**
- Pașii din luni cu arie P1–P4 intră în coloana lor; cei fără arie intră în Administrativ.
- Pașii cu owner `bianca` (programările) intră în coloana ariei lor, altfel în Administrativ. Owner-ul se afișează „Bianca”.
- Board-ul Health, citit doar, intră în P1: listele deschise în action plan, *Done* în „făcute” (datele ca în §9.6), cu aceeași proveniență și același click spre Trello ca în §9.4.
- Fără dubluri, după regula din §9.4.

**10.3 Locul unde Alex adaugă ce urmărește: inline, în coloana ariei.** Aria se deduce din locul unde dai click, deci rămâne de scris doar textul. E mai rapid decât un sheet cu trei câmpuri.
- **Butonul.** Ultimul rând din banda E e „+ Adaugă”, `F.inter(16, 550)`, `C.perText` (5,7:1 pe alb). Ținta are toată lățimea și 44 pt înălțime; pe hover, fundal `C.per.opacity(0.08)`, `RoundedRectangle(cornerRadius: 9)`.
- **Ce se întâmplă la click:** rândul devine un card de editare în locul lui, cu `padding(.horizontal, 9).padding(.vertical, 7)`, fundal alb și chenar `C.per.opacity(0.5)`, 1,2 pt, cu raza 9.
  - Înăuntru: `TextField("Ce urmărești?", axis: .vertical)`, `F.inter(16)`, `lineLimit(1...3)`, fără chenar propriu, cu focus pe loc.
  - Dedesubt, `HStack(spacing: 8)`:
    - butonul de termen „fără termen”, `F.inter(14, 500)`, `C.muted`, cu semnul `calendar`. La click se deschide un popover cu `DatePicker(.graphical)` și cu scurtăturile „Azi”, „Mâine”, „Peste o săptămână”, „Fără termen”. După alegere, butonul arată „08.12”.
    - `Spacer()`;
    - „Renunță” (Esc) și „Adaugă” (Enter, `.borderedProminent`, tint `C.pro`). „Adaugă” e dezactivat cât textul e gol.
- **Valori implicite:**
  - aria e coloana;
  - owner `alex`, stare „de făcut”, fără termen;
  - `luna` = luna termenului, altfel luna curentă;
  - `public: false`; `sensibil: true` dacă aria e P1;
  - `sursa: { canal: "aplicatie", data: azi }`.
- **Unde scrie:** un fișier nou în `taskuri/`, în formatul și cu regula de id ale comenzii `dest`. Mike folosește aceeași funcție, ca aplicația și `dest` să nu ajungă la două formate.
- **După salvare:**
  - cardul apare la locul lui în ordine, cu licărul piersică din „Făcute” (0,8 s; cu Reduce Motion, 0,5 s, fără mișcare);
  - cifra „deschise” urcă cu `numericText`;
  - câmpul rămâne deschis și gol, ca Alex să poată scrie încă unul. Esc sau click în afară îl închide.
  - VoiceOver anunță „Adăugat în <arie>”.
- **Bifa pe lucrurile lui.** Pe cardurile din Personal care nu vin de pe board, în stânga textului stă căsuța pătrată din „Azi” (butonul pe care îl apeși).
  - La click se scriu `stare: gata` și `gata_la: azi`. Cardul iese din listă cu `.opacity` (0,25 s), iar „N făcute ›” urcă.
  - Ce ai închis greșit se redeschide din panoul „făcute”, prin aceeași căsuță.
  - Cardurile de pe board nu au căsuță: se închid în Trello.

**10.4 Discreția (D-111)**
- **P1 e acoperit implicit.** În banda B, P1 arată doar „Obiectivul e acoperit”. Benzile C și E arată numai cifrele („3 deschise, 2 făcute în decembrie”) și un buton „Arată”, cu semnul `eye`, `F.inter(16, 550)`, `C.text`.
  - La click, textele apar. Rămân vizibile până pleci de pe ecran sau până aplicația trece în fundal; apoi se acoperă la loc.
  - Butonul devine „Ascunde” (`eye.slash`).
  - P2–P4 și Administrativ rămân la vedere.
- **În afara ecranului Personal,** un pas `sensibil` (P1, programările lui Bianca de sănătate, board-ul Health) nu-și arată textul nicăieri: nici pe Harta lunii, nici în „Azi”, nici în panourile „făcute”, nici în fișa lui Bianca, Vlad sau Simona. Apare „Pas de sănătate”, cu chip-ul P1, owner-ul, data și starea, ca să se poată bifa. Textul întreg îl vezi în Personal.
- **Exportul** („Cum mă organizez”) nu ia niciodată un pas `sensibil` și nici obiectivul P1, chiar dacă sunt marcați `public: true`.
- **Captura** (`--ecran personal`) desenează P1 acoperit. Nu există opțiune de captură care să-l descopere.

## Exemplu (inventat)
The Wise: „Alex și Andreea, co-fondatori”, ajută Ana, Daria, Matei. Action plan: „Pagina de prezentare revăzută” (Alex și Andreea, 10.12, R2, de pe board), „Ghidul de facilitare tradus” (Daria, 14.12, R4). „4 mai târziu ›”, „1 în așteptare ›”.
Personal, P3: obiectivul „O după-amiază pe săptămână fără ecrane” (de confirmat). Acum: „Două ieșiri la munte până în martie”. Action plan: „Bilete la concert” (Alex, 19.12), „+ Adaugă”.

## Exemplu (inventat), departamentele
Coloana „Product”: Luca (șef), Radu, Ioana, Mike; R2 O2. Obiectivul „Aplicația ține tot planul la zi, fără muncă în plus” (de confirmat). Decembrie „Ecranul departamentelor construit”, 2 din 5 gata. Apoi: Ianuarie „Primul test cu un client”. Action plan: „Spec departamente” (Ioana, 06.12, R2), „Build” (Mike, 09.12, R2).

## Riscuri / de verificat la build
- `Grid` cu celule de înălțimi foarte diferite în banda E: dacă albul celulelor scurte se întinde până jos (rândul ia înălțimea celei mai lungi), e acceptabil (coloana arată egală); dacă vrem coloane care se termină la lungimea lor, banda E iese din `Grid` într-un `HStack(alignment: .top, spacing: 12)` cu aceleași lățimi.
- Termenul 31.03 vine din date (`termen`, implicit sfârșitul ultimei luni din `plan`), nu e scris în cod.
- După ce Alex vede ecranul cu datele reale: dacă un departament are constant 15+ pași, poate merită „încă N” de la 5.
- The Wise: un rezultat lunar lung (peste ~120 de caractere) face banda C prea înaltă în coloana de 213 pt. Tudor îl scurtează în date; detaliul rămâne în action plan.
- Board-urile WISE și Health intră printr-un snapshot importat (ora lui apare în subsol). Dacă importul nu rulează, ecranul arată date vechi, iar textul din subsol devine portocaliu-închis după 24 de ore.
- Personal: aplicația scrie pentru prima dată în `taskuri/`. Formatul și id-ul trebuie să fie exact ale lui `dest`, altfel ședința de dimineață nu le citește.
