# Destinație, ecranul Echipa: departamentele (v1)

Adăugat: 2026-12-06. Autor: Ioana. Pentru: Mike (construiește în `EchipaView.swift`, un fișier nou `DepartamenteView.swift`, plus `DestinatieApp.swift` pentru `Nav` și meniu).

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

## Exemplu (inventat)
Coloana „Product”: Luca (șef), Radu, Ioana, Mike; R2 O2. Obiectivul „Aplicația ține tot planul la zi, fără muncă în plus” (de confirmat). Decembrie „Ecranul departamentelor construit”, 2 din 5 gata. Apoi: Ianuarie „Primul test cu un client”. Action plan: „Spec departamente” (Ioana, 06.12, R2), „Build” (Mike, 09.12, R2).

## Riscuri / de verificat la build
- `Grid` cu celule de înălțimi foarte diferite în banda E: dacă albul celulelor scurte se întinde până jos (rândul ia înălțimea celei mai lungi), e acceptabil (coloana arată egală); dacă vrem coloane care se termină la lungimea lor, banda E iese din `Grid` într-un `HStack(alignment: .top, spacing: 12)` cu aceleași lățimi.
- Termenul 31.03 vine din date (`termen`, implicit sfârșitul ultimei luni din `plan`), nu e scris în cod.
- După ce Alex vede ecranul cu datele reale: dacă un departament are constant 15+ pași, poate merită „încă N” de la 5.
