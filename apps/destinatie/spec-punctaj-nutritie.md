# Punctajul zilei în „Azi pe farfurie” (Destinație, `Nutritie.swift`)

Spec: Ioana, 2026-12-16. Fără date personale; cifrele de mai jos sunt doar exemple.
Referință vizuală: generatorul PNG `genereaza.mjs` (același comportament, alt format): `scorecard-<data>.png` pentru zi, `luna-<AAAA-LL>.png` pentru lună.

## Ce se schimbă, pe scurt
Alex vrea să vadă dintr-o privire dacă ziua a fost pe plus sau pe minus: **albastru când e bine, roșu când e mai rău.**
Regula veche din comentariul de sus („peste țintă inelul se închide, fără roșu de alarmă”) se înlocuiește cu asta. Actualizează și comentariul.

## 1. Regula punctajului (calcul)
- 1 punct = 1 g de grăsimi saturate sau 100 kcal.
- `bilantSat = tinte.saturate − totalSaturate`
- `bilantKcal = min((tinte.kcal − totalKcal) / 100, 3)` (plusul din calorii e plafonat la +3)
- `punctaj = round(bilantSat + bilantKcal)`, întreg; fără „−0”.
- Zi fără niciun aliment notat: `punctaj = nil` (nu „+19”): „–”, nu intră în sume, bulină goală.
- **Ziua de azi e provizorie:** își arată punctajul cu eticheta „Până acum”, și **intră cu el în suma săptămânii și a lunii** (Alex, 2026-12-16; înainte intra abia de a doua zi). („Azi” = data calendaristică curentă, nu ziua afișată.)
- **Săptămâna** = luni–duminică (calendaristică). Suma săptămânii = suma zilelor finale din ea, chiar dacă săptămâna trece peste granița lunii.
- **Suma lunii** = suma zilelor finale din luna respectivă.
- Țintele vin din fișierul zilei (`tinte`), nu din cod.
- Propunere: `extension NutritieZi { var punctaj: Int? }` și în `Store` o funcție `suma(zile:) -> Int?` (doar zilele finale; `nil` dacă nu e niciuna), folosită de săptămână și de lună.

Exemple: 12 g și 2.100 kcal → +6; 16 g și 2.300 kcal → 0; 14 g și 2.700 kcal → −2; 10 g și 1.500 kcal → +9 (caloriile dau doar +3).

## 2. Culori (noi în `Theme.swift`)
| Token | Hex | Rol |
|---|---|---|
| `C.pro` (există) | `#2B44B8` | bine: cifre, bare, text |
| `C.rosu` (nou) | `#C62F3B` | mai rău: cifre, text, capătul închis al gradientului. Contrast 5,4:1 pe alb, 5,0:1 pe `#F6F4FA` (AA pentru text) |
| `C.coral` (nou) | `#F2877B` | capătul deschis al gradientului roșu (rudă cu piersica din BEMORE) |
| pista roșie | `C.rosu.opacity(0.12)` | fundalul inelului și al barei când e peste |

Nu folosi `C.stare(.late)` (`#A63D2A`, cărămiziu): e alt sens, „întârziat”.
Gradientele: albastru = `cer #4FA3F0 → C.pro` (ca acum); roșu = `C.coral → C.rosu`, aceeași direcție.

**Fiecare element după propria țintă:**
| Element | Albastru când | Roșu când |
|---|---|---|
| Punctajul zilei (cifra mare) | ≥ 0 | < 0 |
| Inelul de saturate + cifra din el | total ≤ țintă | total > țintă (inelul plin, gradient roșu, pista roșie, cifra roșie) |
| Bara de calorii + cifra kcal | total ≤ țintă | total > țintă (bara plină roșie, cifra roșie) |
| „Mai rămân azi” / „Au rămas” | rămâne ceva: text normal, ca acum | peste: rândul devine roșu, „4,5 g peste țintă” / „650 kcal peste țintă” (cifra bold) |
| Un aliment din listă | are < ¼ din ținta de saturate: valoarea „g” în `C.pro`, bara albastră | are singur ≥ ¼ din țintă (≥ 4 g la 16 g): numele, valoarea „g” și bara mică în roșu |
| O zi în săptămână / o bulină a lunii | punctaj ≥ 0 | punctaj < 0 |
| Suma săptămânii / a lunii | ≥ 0 | < 0 |

Semnul (+ / −) e mereu scris lângă cifră, deci culoarea nu e singurul semnal (daltonism). Folosește minusul tipografic U+2212 „−” și `.monospacedDigit()`.

## 3. Unde stă punctajul (ecranul lat)
Între rândul de sus (eticheta + data + ‹ ›) și rândul cu inelul / cifrele / lista intră un **rând nou, „Punctajul zilei”**, cu o linie subțire `C.linie` dedesubt.

```
Azi pe farfurie                                   [Zi | Lună]  [Azi] ‹ ›
Miercuri, 16 decembrie
┌──────────────┬───────────────────────────────────────────────────┐
│PÂNĂ ACUM     │ SĂPTĂMÂNA            săpt. −12 · decembrie −12 ›   │
│   +5        │  ·    ▮    ▯                                        │
│              │      −12  +5                                       │
│              │ L 14 Ma 15 [Mi 16] J 17  V 18  S 19  D 20           │
├──────────────┴───────────────────────────────────────────────────┤  linie
│ (inel) Saturate …   │ Calorii …        │ Pe ce s-au dus …          │  (ca acum)
```

- **Coloana stângă (220 pt, aliniată cu inelul):** `Lab` „Punctajul zilei” (azi, cu alimente: „Până acum”); dedesubt cifra cu semn, `F.sora(84, 250)`, culoarea după regulă. Zi goală: „–” în `C.text.opacity(0.28)` și „nimic notat încă” `F.inter(16)` `C.muted`.
- **Restul rândului:** săptămâna (secțiunea 4), de la începutul coloanei „Calorii” până la marginea cardului, dar nu mai lată de ~620 pt.
- Rândul are ~120 pt înălțime; restul cardului rămâne cum e.

## 4. Săptămâna (în ziua afișată)
- **Fereastra:** săptămâna calendaristică (L–D) a zilei afișate; se mută cu ‹ ›.
- **Antet:** `Lab` „Săptămâna” la stânga; la dreapta `F.inter(16)` `C.muted`: „săpt.” + suma săptămânii, apoi „·”, apoi numele lunii + suma lunii, fiecare sumă cu semn în `F.sora(22, 400)`, albastră sau roșie (fără zile finale: „–”). **Tot antetul din dreapta e un buton** care deschide vederea lunii (secțiunea 5), cu un „›” mic la capăt.
- **7 coloane egale** (`minWidth` 56 pt), fiecare:
  - o zonă de 48 pt cu linia zero la mijloc (`C.linie`, 1 pt);
  - bara: capsulă de 14 pt lățime, **în sus** de la linia zero când e ≥ 0 (gradient albastru), **în jos** când e < 0 (gradient coral → roșu). Înălțimea = `|punctaj| / scală × 22 pt`, minimum 4 pt (ca 0 să se vadă), unde `scală = max(8, cel mai mare |punctaj| din săptămână)`;
  - punctajul cu semn, `F.inter(17, 650)`, colorat; zi trecută fără date: „·” în `C.text.opacity(0.3)`; zi viitoare: nimic;
  - ziua: „Ma 15”, `F.inter(14)` `C.muted` (etichetă); zilele viitoare la opacitate 0.55.
- **Azi (provizoriu):** bara la opacitate 0.45 și cifra la 0.7, ca să se vadă că nu e încă socotită.
- **Ziua afișată:** fundal `C.pro.opacity(0.07)`, colțuri 12, eticheta în `C.text`, 650.
- **Clic pe o coloană** cu date = te duce la ziua aceea (`nav.ziNutritie = data`), țintă de cel puțin 44 × 44 pt, `.help("Mergi la <ziua>")`.

## 5. Vederea lunii (cerința lui Alex: „bulinuțe roșii sau albastre” și un scor adunat pe săptămână și lună)
**Cum se deschide, dintr-un clic:**
- un control `Zi | Lună` (segmented, `.controlSize(.large)`, ≥ 44 pt înălțime) în dreapta rândului de sus, înaintea butonului „Azi” și a săgeților;
- sau clic pe „săpt. … · decembrie … ›” din antetul săptămânii;
- `nav.vedereNutritie = .luna` (nou), ținut cât e aplicația deschisă. Când ești pe Lună, ‹ › mută luna, iar „Azi” te duce în luna curentă.
- Clic pe o bulină cu date = treci pe `Zi`, pe ziua aceea.

**Ce arată (același card alb, aceeași lățime):**
```
Decembrie 2026                                 [Zi | Lună]  [Azi] ‹ ›
LUNA, FĂRĂ ZIUA DE AZI
  −12                                           0 zile pe plus
                                                1 zi pe minus
──────────────────────────────────────────────────────────────────
  L    Ma   Mi   J    V    S    D        SĂPT.
 (30)  ◌    ◌    ◌    ◌    ◌    ◌          –
  ◌    ◌    ◌    ◌    ◌    ◌    ◌          –
  ◌   (−12) (+5) ○   ○    ○    ○        −12
  ...
──────────────────────────────────────────────────────────────────
 ● pe plus sau 0   ● pe minus   ○ azi, până acum   ◌ nenotată
```
- **Antet:** titlul lunii `F.sora(34, 250)` (ca data din vederea zilei); `Lab` „Luna” (azi intră în sumă cu ce e notat până acum, Alex 2026-12-16); suma lunii `F.sora(84, 250)`, cu semn și culoare; la dreapta „N zile pe plus” / „N zile pe minus”, `F.inter(17)`, cifra bold în albastru, respectiv roșu (zilele notate, inclusiv azi).
- **Grila:** 7 coloane L–D + o coloană „Săpt.” (~90 pt, aliniată la dreapta). Pe ecranul lat, grila nu trece de ~720 pt lățime și stă la stânga; spațiul din dreapta poate rămâne gol sau poate primi, mai târziu, „Pe ce s-au dus” pe lună (nu acum).
- **Celula unei zile:** numărul zilei `F.inter(14)` `C.muted` deasupra, apoi bulina de **48 pt**:
  - zi finală ≥ 0: cerc plin `C.pro`, punctajul cu semn în alb, `F.inter(16, 650)` (alb pe albastru 8:1);
  - zi finală < 0: cerc plin `C.rosu`, punctajul în alb (5,4:1);
  - finisaj: o lumină mică sus-stânga (`RadialGradient` alb 22 % → transparent, centrul la (0.3, 0.18), raza ~40 % din cerc). **Nu** gradient cer/coral pe bulină: albul pe capătul deschis ar cădea sub AA (2,5:1);
  - **azi, cu alimente:** doar **inel** de 3 pt în culoarea punctajului de până acum, fundal alb, punctajul în aceeași culoare; numărul zilei în `C.text`, bold;
  - zi trecută fără date: cerc cu contur punctat `C.text.opacity(0.22)`, gol;
  - zi viitoare: cerc cu contur plin foarte stins `C.text.opacity(0.07)`;
  - zilele din luna vecină (în primul și ultimul rând): opacitate 0.4, la fel desenate;
  - ziua afișată în vederea Zi: fundal `C.pro.opacity(0.07)`, colțuri 14.
- **Coloana „Săpt.”:** suma săptămânii (L–D, doar zilele finale, inclusiv cele din luna vecină), `F.sora(24, 400)`, albastru/roșu; fără zile finale: „–” stins.
- **Legenda** jos, sub o linie: patru bucăți mici, `F.inter(16)` `C.muted`.

## 6. Accesibilitate
- Punctajul: `accessibilityLabel("Punctajul zilei: minus 12")` / „plus 6” / „zero”, scris explicit (VoiceOver nu citește sigur U+2212).
- Fiecare coloană din săptămână și fiecare bulină: „Marți 15: minus 12”, „Miercuri 16, azi, până acum: plus 5”, „Joi 10: nenotată”.
- Sumele: „Săptămâna: minus 12”, „Decembrie: minus 12, cu ziua de azi până acum”.
- Controlul Zi | Lună are etichete text, nu doar iconițe.
- Contraste: textul roșu e `C.rosu` (AA). Coralul `#F2877B` apare doar în gradiente și bare, niciodată ca text.
- Fără animații noi; dacă bara sau inelul se animă la schimbarea zilei, respectă `accessibilityReduceMotion`.

## 7. Ce nu se schimbă
- Cardul rămâne pe Lumină (alb 93 % + material), fără mod întunecat.
- Lista „Pe ce s-au dus”, grupurile „de completat” și nota de jos rămân. Nota poate primi în față „1 punct = 1 g saturate sau 100 kcal · ”.

## Verificare
- O zi peste ambele ținte: totul roșu (cifra, inelul, bara, rândurile „peste”), alimentele mari roșii, cele mici albastre.
- O zi amestecată (saturate sub țintă, calorii peste): inel albastru, bară roșie, punctajul după sumă.
- Azi cu un singur mic dejun: „Până acum”, albastru.
- Azi fără nimic notat: „–”, fără punctaj în suma săptămânii.
- Navighează cu ‹ ›: săptămâna se mută cu ziua.
- Azi cu alimente: în săptămână bara e stinsă; în lună bulina e doar inel; sumele o includ cu ce e notat până acum. Mâine, aceeași zi devine plină.
- O săptămână peste granița lunii: suma ei e aceeași în ambele luni; suma lunii ia doar zilele lunii.
- Lună → clic pe o bulină → Zi pe data aceea; Zi → clic pe „săpt. … ›” → Lună.

## 8. Sportul zilei (Ioana, 2026-12-17)
Alex vrea ca ținta de calorii să țină cont de sportul din ziua respectivă. Regula e a Simonei; aici e doar cum se vede. Exemplele sunt fictive.

**Date.** Fișierul zilei primește opțional `sport: [{ "nume": "alergare", "kcal": 400 }]`. Ținta zilei = `tinte.kcal` + suma `kcal` din sport (intrările fără kcal sau ≤ 0 se ignoră). Ținta de saturate nu se schimbă. Fără `sport` (sau fără `tinte.kcal`): totul rămâne exact ca acum.
Propunere de cod: `tintaKcalBaza` = `tinte.kcal`, `kcalSport` = suma, iar `tintaKcal` devine `tintaKcalBaza + kcalSport`. Așa punctajul, bara, „din …” și „Mai rămân azi” folosesc automat ținta mărită, dintr-un singur loc.

**Pe card, doar blocul „Calorii” se schimbă:**
```
CALORII
2.025  din 2.700
▬▬▬▬▬▬▬▬▬▬▬▬▬▬▬▬░░░░░
2.300 + 400 alergare          ← rând nou, doar când există sport
```
- „din 2.700” rămâne pe locul de acum, cu ținta mărită. Bara și culoarea (albastru / roșu) se socotesc față de ea.
- **Rândul nou** stă sub bară, la 8 pt: ținta de bază, apoi „+ N nume” pentru fiecare sport, `F.inter(16)` `C.muted`, iar bucățile „+ 400” în `C.text`, 600. Un singur rând (`lineLimit(1)`). Cu 3 sporturi sau mai multe: „2.300 + 700 sport”, iar detaliul rămâne în textul de accesibilitate și în `.help`.
- Numele se scrie cum e în fișier (recomand litere mici: „alergare”, „sală”).
- „Mai rămân azi” / „Au rămas” și „… kcal peste țintă” se socotesc față de ținta mărită; textul nu se schimbă.
- Inelul de saturate, rândul „Punctajul zilei”, săptămâna și luna nu primesc nimic vizibil în plus: doar cifrele se socotesc cu ținta mărită.

**„Pe ce s-au dus”: sportul NU apare.** Lista spune unde s-au dus caloriile mâncate; sportul mărește ținta, nu e un aliment. Totalurile pe grupuri rămân doar din alimente.

**Accesibilitate.** Rândul cu cifra și rândul nou devin un singur element: „Calorii: 2.025 din 2.700. Ținta de bază 2.300, plus 400 din alergare.” (cu mai multe sporturi: „plus 400 din alergare și 300 din sală”). Rândul nou e `accessibilityHidden`, ca să nu fie citit de două ori. Fără culori noi; textul mic e `C.muted` la 16 pt, ca restul etichetelor (AA pe cardul alb).

**PNG-ul (`genereaza.mjs`):** aceleași texte, în același loc: „din 2.700” lângă cifră și „2.300 + 400 alergare” sub bară, același prag de 3 sporturi.

**Verificare:** zi fără sport = identică cu azi; zi cu un sport (2.300 + 400): „din 2.700”, rândul nou, punctajul calculat cu 2.700; zi cu 3 sporturi: „+ 700 sport”, VoiceOver le citește pe toate; zi cu sport și peste ținta mărită: bara roșie, „N kcal peste țintă” față de 2.700; „Pe ce s-au dus” neschimbat.

## 9. Două bare pe zi (Ioana, 2026-12-17)
Alex: „Aș vrea să văd două bare în tabel: cum am stat din punct de vedere al caloriilor, dacă am fost pe plus sau pe minus, și cum am stat din punct de vedere al grăsimilor saturate.” „Tabelul” = șirul săptămânii (§4), în card și în PNG. Vederea lunii (§5) rămâne cu buline. Exemplele sunt fictive.

**Valori (în puncte, aceeași unitate ca punctajul: 1 g = 100 kcal = 1 punct).** Doar pentru zilele cu `punctaj != nil`:
- `bara.kcal = (tintaKcal − totalKcal) / 100`, **fără plafon** (ținta include sportul, §8);
- `bara.sat = tintaSaturate − totalSaturate`.
Propunere: `extension NutritieZi { var bare: (kcal: Double, sat: Double)? }`, plus `bara_kcal`, `bara_sat` în `--nutritie-cifre`, ca PNG-ul să ia aceleași cifre.

**Desen, într-o coloană (înlocuiește bara unică din §4):**
```
           kcal sat
  +   ░    ░            ← partea de peste +3 la kcal, stinsă
      ▮    ▮
  ────▮────┼──── 0      linia zero, comună, la mijloc
           ▮            ← saturate peste țintă: în jos, roșu
          +1            ← punctajul zilei, ca acum
        Ma 15
```
- Zona crește de la 48 la **56 pt** (26 pt pe fiecare parte a liniei zero); restul coloanei rămâne.
- Două capsule de **10 pt**, la 4 pt una de alta, centrate: **stânga = calorii, dreapta = saturate**, mereu în ordinea asta.
- Semnul dă direcția și culoarea, la fel pentru ambele: ≥ 0 în sus, gradient albastru; < 0 în jos, gradient coral → roșu (§2). Tipul îl dă poziția, nu culoarea.
- Înălțimea = `|valoare| / scală × 26 pt`, minimum 4 pt. **O singură scală pe săptămână, pentru ambele bare:** `scală = max(8, cel mai mare |kcal| sau |sat| din săptămână)`. Așa 1 g și 100 kcal au aceeași înălțime.
- **Plafonul de +3 se vede:** la calorii, partea de peste +3 e desenată cu opacitate 0.35 (doar partea plină intră în punctaj). Partea plină a celor două bare adunată ≈ cifra de dedesubt. Ex.: țintă 2.300 + 400 sport, mâncat 1.900 → kcal +8 (3 plin, 5 stins); saturate 18 g din 16 → −2; punctaj +1.
- **Legendă:** în antetul săptămânii, după „Săptămâna”, la 12 pt: două capsule mici 6 × 12 pt `C.muted`, cu „kcal” și „sat.” lângă ele, `F.inter(14)` `C.muted` (etichetă, nu se apasă). Aceeași ordine ca barele.
- **Azi (provizoriu):** ambele bare la 0.45 (partea stinsă rămâne 0.35 × 0.45), cifra la 0.7, ca acum.
- **Zi trecută fără date / fără ținte:** fără bare, „·” ca acum. **Zi viitoare:** nimic. Linia zero se desenează în toate coloanele.
- **`.help` pe coloană:** „Calorii: 800 sub țintă · Saturate: 2 g peste țintă”.

**VoiceOver (un element pe coloană):** „Marți 15: plus 1. Calorii: 800 sub țintă. Saturate: 2 g peste țintă.” Azi: „Miercuri 16, azi, până acum: plus 5. Calorii: 1.200 sub țintă. Saturate: 3 g sub țintă.” Zero: „la țintă”. Kcal rotunjite la 10, grame cu `Nutritie.g`. Fără date: „nenotată”, ca acum.

**PNG (`genereaza.mjs`, 1080 lățime):** același desen, aceleași reguli, aceeași legendă „kcal · sat.” în antet. Scalat proporțional cu restul rândului.

**Verificare:** o zi cu ambele sub țintă = două bare albastre în sus; calorii peste și saturate sub = stânga roșie în jos, dreapta albastră în sus; o zi cu kcal +8 = 3 plin + 5 stins, iar suma părților pline = cifra; azi = ambele stinse; zi goală = doar „·”.
