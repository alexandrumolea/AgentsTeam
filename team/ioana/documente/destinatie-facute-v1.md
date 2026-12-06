# Destinație, ecranul Luna: rândul „Făcute” (v1)

Adăugat: 2026-12-06. Autor: Ioana. Pentru: Mike (construiește în `LunaView.swift`, `Harta` și `CardPas`).

**Ce vrea Alex:** pașii gata nu mai stau tăiați printre cei deschiși, ci se strâng jos, în săptămâna lor, și se văd ca un câștig. Când un pas trece pe gata, Alex îl vede cum coboară.

**Ideea vizuală (una singură):** sus e ce mai e de făcut; jos se adună ce s-a făcut, în albastrul profesional, cu o bifă rotundă. Pașii coboară, nu dispar.

## 1. Unde stă zona
- Un rând nou, **ultimul din `Grid`**, după „Fără reper”: „Făcute”, cu o celulă pe săptămână (aceleași coloane). Rămân la propunerea lui Tudor: e „jos, în săptămâna respectivă” la propriu, iar fiind ultimul rând, cardul care coboară se desenează peste celelalte rânduri fără trucuri.
- Săptămâna unui pas făcut = `pas.saptamana` (săptămâna din plan). Nu avem data la care s-a făcut; vezi Riscuri.
- În rândurile ariilor rămân doar pașii care nu sunt gata. Dispare `strikethrough` din `CardPas`.
- Separatorul de deasupra rândului: în loc de `Divider`, `Rectangle().fill(C.pro.opacity(0.25)).frame(height: 1)`.
- Fără sticlă: rândul e conținut, stă pe suprafață plină.

## 2. Pasul făcut (`CardFacut`)
- `HStack(alignment: .top, spacing: 8)`: **Bifa** + `VStack(alignment: .leading, spacing: 4)`.
- **Bifa** (componentă nouă, refolosită și în antet): cerc 18 × 18, `C.pro`; înăuntru `Image(systemName: "checkmark")`, `.system(size: 9, weight: .bold)`, alb (8,0:1). Umbră `C.pro.opacity(0.25)`, `radius: 3, y: 1`. Cercul, nu pătratul: pătratul din „Azi” e butonul pe care îl apeși; cercul e pecetea.
- **Textul:** `F.inter(15)`, `C.text`, **netăiat** (e un câștig, nu o ștergere), `lineLimit(3)`, textul întreg în `.help`.
- **Metadate**, `HStack(spacing: 8)`: `Chip(id: arie)` (dacă are arie, inclusiv P1–P4), owner și data scurtă (`Zile.scurt(termen)`), ca două `Text` separate, `F.inter(14)`, `C.muted`. Fără „·” între ele: spațiul desparte.
- **Cardul:** `padding(.horizontal, 9).padding(.vertical, 7)`, fundal alb, `RoundedRectangle(cornerRadius: 9).strokeBorder(C.pro.opacity(0.14), lineWidth: 1)`. Fără bara colorată din stânga: bifa e semnul.

## 3. Celula săptămânii
- `VStack(alignment: .leading, spacing: 6)`, `padding(8)`, aceleași linii verticale `C.linie` ca restul hărții.
- **Fundal:** săptămânile trecute și cea curentă `C.pro.opacity(0.05)` (iese `#F4F6FB`); săptămânile viitoare albe. Rândul „Făcute” nu preia nuanța portocalie a săptămânii curente: săptămâna curentă rămâne marcată în antet.
- **Numărul**, deasupra cardurilor, doar dacă e > 0: `HStack(alignment: .firstTextBaseline, spacing: 6)`, cifra `F.sora(24, 300)` în `C.pro` (7,4:1), `.contentTransition(.numericText(value:))`, apoi cuvântul în `F.inter(14)`, `C.muted`: 1 „făcut”, 2–19 „făcute”, 20+ „de făcute”. Cu filtrul pe un owner, numărul arată doar pașii lui.
- **Ordinea:** după `termen` crescător; la egalitate după arie (R1…R4, P1…P4, fără arie la final), apoi după text. Un pas nou aterizează la locul lui în ordine, ceilalți se dau la o parte cu același arc.
- Înălțimea minimă a rândului: 96.

## 4. Antetul rândului (150 pt)
`VStack(alignment: .leading, spacing: 6)`, `padding(10)`: Bifa (18) și „Făcute”, `F.inter(16, 650)`, `C.text`. Fără subtitlu: totalul lunii e deja sus („13 din 44 pași gata”).

## 5. Celula goală
- **Săptămână trecută sau curentă, nimic făcut:** un cerc punctat 18 × 18, `strokeBorder(C.pro.opacity(0.45), style: StrokeStyle(lineWidth: 1.2, dash: [3, 3]))` (decorativ, fără informație). Doar în săptămâna curentă, lângă el: „Se strâng aici”, `F.inter(14)`, `C.muted` (8,1:1).
- **Săptămână viitoare:** goală, albă. Nimic de promis.

## 6. Mișcarea
Starea vizuală e locală, ca să controlăm momentul: `@State jos: Set<String>` (id-urile desenate în „Făcute”) și `@Namespace ns`. Un pas apare în rândul ariei dacă nu e în `jos`, în „Făcute” dacă e. Ambele carduri poartă `.matchedGeometryEffect(id: pas.id, in: ns)`.

- **La deschidere** (și la schimbarea lunii): `jos = id-urile gata`, fără animație. Nimic nu zboară la fiecare pornire.
- **La reîncărcare** (`onChange` pe mulțimea id-urilor gata, bifă în „Azi” sau fișier scris de ședință): diferența `noi` / `scoși` se joacă așa:
  1. **Pe loc (0–0,35 s):** pe cardul din rândul ariei apare Bifa (în stânga textului, `spacing: 8`, ca în `CardFacut`), cu `.transition(.symbolEffect(.drawOn))` pe `checkmark` (bifa se desenează singură).
  2. **Coborârea (de la 0,35 s):** `withAnimation(.spring(duration: 0.7, bounce: 0.18)) { jos.insert(id) }`. Cardul coboară în celula săptămânii lui; rândul de sus se strânge cu același arc.
  3. **Aterizarea (≈ 1,0 s):** bifa face un „pop”: `keyframeAnimator` pe `scaleEffect`, 1 → 1,25 în 0,12 s (`easeOut`), apoi înapoi la 1 cu `.spring(duration: 0.3, bounce: 0.4)`. Celula primește un licăr cald: un strat `RoundedRectangle(cornerRadius: 12).fill(C.piersica.opacity(0.35))` peste fundal, care se stinge la 0 în 1,0 s (`easeOut`); textul rămâne peste 6,3:1 și la vârful licărului. Numărul urcă cu `numericText`.
  - Mai mulți pași deodată: pe rând, la 0,15 s unul de altul, în ordinea termenelor.
  - **Debifare:** drumul invers, cu același arc; fără pop și fără licăr.
- **Dacă rândul „Făcute” nu e pe ecran** în momentul schimbării (Alex bifează în „Azi”, sus): `.onScrollVisibilityChange(threshold: 0.3)` pe rândul „Făcute”. Până devine vizibil, pasul rămâne în rândul ariei; când apare pe ecran, după 0,4 s se joacă pașii 1–3. Altfel mișcarea se consumă unde Alex nu se uită.
- **Reduce Motion:** fără coborâre, fără pop, fără desenarea bifei: cardul iese din rând și apare în „Făcute” cu `.opacity`, 0,25 s `easeInOut`. Licărul rămâne (e culoare, nu mișcare), dar se stinge în 0,6 s. Numărul se schimbă fără `numericText`.
- **Captura** (`FaraFereastra.captura`): totul la locul final, fără animații.
- **Filtrul pe owneri:** `CardFacut` primește același `stins` ca `CardPas` (`opacity(0.25)`); un pas stins coboară tot stins.
- **VoiceOver:** cardul e `accessibilityElement(children: .combine)`, eticheta „Făcut: <text>”, valoarea „<owner>, <data>”. La aterizare: `AccessibilityNotification.Announcement("Făcut: <text>").post()`.

## Exemplu (inventat)
Săptămâna 7–11: „3 făcute”, apoi trei carduri: „Pagina de curs publicată” (R1, Mike 08.12), „Oferta trimisă la client” (R4, Alex 09.12), „Plimbarea de duminică” (P3, Alex 10.12).

## Riscuri / de verificat la build
- `matchedGeometryEffect` între celule de `Grid` aflate într-un `ScrollView`: dacă cardul sare în loc să alunece, alternativa e un strat `overlay` peste `Grid` în care desenăm cardul în zbor între cele două `anchorPreference`.
- „Săptămâna respectivă” = săptămâna din plan. Dacă Alex vrea săptămâna în care s-a terminat (un pas din 4 decembrie făcut pe 9), trebuie un câmp `gata_la` scris la bifare și de ședința de dimineață.
- Săptămâna 1 a lunii poate aduna 10+ pași: celula crește. Dacă devine prea lungă, a doua iterație ar putea strânge peste 6 carduri într-un „+N”, dar întâi vedem cum arată cu datele reale.
