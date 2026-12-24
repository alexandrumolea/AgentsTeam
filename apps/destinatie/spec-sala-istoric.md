# „La sală”: istoricul antrenamentelor în Personal (Destinație)

> 2026-12-17: Alex a ales titlul „Sport” în loc de „La sală” (istoricul cuprinde orice sport, nu doar sala). Restul spec-ului rămâne valabil.
>
> 2026-12-24: lunile vechi (Alex: „istoricul acestei aplicații, vreau să-l ținem dacă se poate ani de acum încolo”; Ioana, construit de Mike). În antet, la dreapta: „Azi” ‹ ›, care sar prin lunile cu antrenamente. O lună veche se vede întreagă, cu săptămânile tăiate la lună și fără „încă N ›”; vederea de la deschidere rămâne cea de mai jos. Detaliile: README, secțiunea „Sport”.

Spec: Ioana, 2026-12-16. Pentru Mike. Exemplele de mai jos sunt fictive.
Cererea lui Alex (2026-12-16): „La sală, aș vrea să păstrăm un istoric ca să văd mereu ce antrenamente am făcut în trecut.”

## Ce vrea Alex aici și cât de repede ajunge
Deschide Personal (⌘7) și vede, fără niciun clic, ultimele antrenamente și ritmul lunii. Tot istoricul e la un clic („încă N ›”).
Secțiunea e un jurnal, nu un tablou de bord: fără grafice, fără roșu, fără „ai ratat”. Același ton ca Obiceiuri: contează ritmul, nu perfecțiunea.

## 1. Locul
- În `PersonalContinut` (`PersonalView.swift`), imediat după `Farfurie()`: `Sala().padding(.top, 16)`. Grila P1–P4 vine după ea, ca acum.
- De ce aici: alimentația și mișcarea stau împreună, sus, ca două carduri din aceeași familie. În Obiceiuri (⌘2) nu: acolo e ritmul bifelor, nu conținutul antrenamentelor.
- Un fișier nou, `Sala.swift` (vederea + calculele). `CardSticla` din `Nutritie.swift` devine `internal` (scoate `private` sau mut-o în `Theme.swift`), ca ambele carduri să folosească același finisaj.

## 2. Datele (doar citite)
- Fișierul: `<folderul de date>/sala/antrenamente.json`, scris de Vlad. Aplicația nu scrie în el și nu-l pune în export (ca `nutritie/`, D-111).
- Model:
  ```swift
  struct SalaFile: Codable {
      struct Antrenament: Codable {
          var data: String            // AAAA-LL-ZZ
          var ce: String?
          var grupe: [String]?
          var intensitate: String?    // „ușor” | „mediu” | „greu”; altceva = nu se arată
          var nota: String?
      }
      var antrenamente: [Antrenament]
  }
  ```
- `Store`: `private(set) var sala: SalaFile?`, citit cu `citeste("sala/antrenamente.json", SalaFile.self, optional: true)` lângă `alimente`. Adaugă fișierul în lista `fisiere`, ca aplicația să se reîncarce când îl scrie Vlad.
- **Ordinea o face aplicația**, nu fișierul: sortează descrescător după `data` (la aceeași dată, păstrează ordinea din fișier). Ignoră intrările cu `data` invalidă sau din viitor (`data > aziText`).
- Ca id în `ForEach`, folosește indexul după sortare (două antrenamente pot avea aceeași dată).

## 3. Structura cardului

```
┌──────────────────────────────────────────────────────────────────────────┐
│ LA SALĂ                                                                  │
│ 3 antrenamente în decembrie.   ultimul acum 2 zile                       │
│                                                                          │
│ SĂPTĂMÂNA ASTA · 14 – 20 DECEMBRIE                       2 antrenamente  │
│ ──────────────────────────────────────────────────────────────────────── │
│  Mi 16   Spate și umeri           [spate] [umeri]            ▮▮▯ mediu   │
│  L 14    Picioare și abdomen      [picioare] [abdomen]       ▮▯▯ ușor    │
│                                                                          │
│ SĂPTĂMÂNA TRECUTĂ · 7 – 13 DECEMBRIE                       1 antrenament │
│ ──────────────────────────────────────────────────────────────────────── │
│  J 10    Picioare                 [picioare] [abdomen]       ▮▮▮ greu    │
│          Pauze scurte, ritm bun.                                   │
│                                                                          │
│  încă 4 ›                                                                │
└──────────────────────────────────────────────────────────────────────────┘
```

Cardul: același ca „Azi pe farfurie”: `.padding(.horizontal, 30).padding(.top, 24).padding(.bottom, 20)` + `.modifier(CardSticla())` (alb 93 % peste `.ultraThinMaterial`, colțuri 28). Textul stă pe alb aproape opac, deci contrastul nu depinde de fundal.

### 3a. Antetul
- `Lab(text: "La sală")`.
- Dedesubt, pe un rând `HStack(alignment: .firstTextBaseline, spacing: 18)` (exact ca în „Ce îmi face bine”):
  - propoziția lunii, `F.sora(34, 250)`, `C.text`;
  - ultimul antrenament, `F.inter(17)`, `C.muted`.
- Propoziția lunii (luna curentă, `store.lunaCurenta`):
  - 1: „1 antrenament în decembrie.”
  - 2–19: „3 antrenamente în decembrie.”; 20+: „21 de antrenamente în decembrie.”
  - 0 în luna asta, dar există istoric: „Primul din decembrie urmează.” (fără zero, fără reproș)
- Ultimul antrenament: „ultimul azi” / „ultimul ieri” / „ultimul acum N zile” (2–13) / „ultimul pe 28 noiembrie” (14+ zile; anul doar dacă e alt an). Mereu `C.muted`, niciodată roșu sau portocaliu, oricât de mult a trecut.

### 3b. Săptămânile
- Antrenamentele se grupează pe săptămâni calendaristice L–D (refolosește `Nutritie.saptamana` / `Nutritie.indexZi`).
- Săptămânile fără antrenamente **nu apar** (golul se vede din date, fără rânduri „nimic”).
- Antetul săptămânii, `padding(.top, 18)` (primul: `16` sub antetul cardului):
  - stânga: `Lab` cu „Săptămâna asta · 14 – 20 decembrie”, „Săptămâna trecută · 7 – 13 decembrie”, apoi doar intervalul: „30 noiembrie – 6 decembrie”. Luna se scrie o dată dacă e aceeași („14 – 20 decembrie”), de două ori dacă săptămâna trece granița. Anul apare doar când nu e anul curent („29 decembrie 2025 – 4 ianuarie 2026”).
  - dreapta: „2 antrenamente”, `F.inter(15)`, `C.muted`.
  - dedesubt, o linie `C.linie`, 1 pt, `padding(.top, 8)`.

### 3c. Rândul unui antrenament
Lățimea listei: `maxWidth: 960`, aliniată la stânga (pe ecran lat, coloanele nu se depărtează prea mult).
Pe lat, un `HStack(alignment: .firstTextBaseline, spacing: 20)`, rând de minimum 48 pt, `padding(.vertical, 10)`, fără separatoare între rânduri:

| Coloana | Lățime | Conținut |
|---|---|---|
| Ziua | 64 pt, fixă | „Mi 16” (`Nutritie.scurte` + numărul zilei), `F.inter(16, 650)`, `C.text`. Azi: „Azi”, în `C.pro`. |
| Ce | flexibilă, min 200 | `ce`, `F.inter(17, 500)`, `C.text`, până la 2 rânduri. Gol: „Antrenament”, `C.muted`. |
| Grupe | flexibilă | etichetele din `grupe` (`Flux(spatiu: 6)`), vezi 3d. |
| Intensitatea | 110 pt, fixă | contorul + cuvântul, vezi 3e. Lipsă sau valoare necunoscută: coloana rămâne goală. |

- `nota` (dacă nu e goală): rând nou sub „Ce”, aliniat cu coloana „Ce”, `F.inter(15)`, `C.muted`, fără limită de rânduri.
- Fereastră îngustă (cardul sub ~760 pt): `ViewThatFits` trece pe două rânduri: (ziua · ce) sus, (grupe · intensitatea) jos, aliniate cu „ce”.

### 3d. Etichetele de grupe
- `F.inter(14, 600)`, `C.text`, `padding(.horizontal, 8).padding(.vertical, 3)`, fundal `RoundedRectangle(cornerRadius: 7).fill(C.text.opacity(0.06))` (forma lui `Chip`, varianta neutră).
- Neutre, fără culori pe grupe: o culoare pe grupă ar cere o legendă și ar încărca rândul. Textul exact din fișier (ex. „picioare”), fără majuscule forțate.
- Nu se apasă (fără filtru acum; vezi „Nu acum”).

### 3e. Intensitatea
- Trei bare verticale mici, `3 × 4 pt` lățime, `12 pt` înălțime, spațiu 2 pt, colțuri 1,5: pline `C.pro` după nivel (ușor 1, mediu 2, greu 3), restul `C.text.opacity(0.10)`.
- Lângă ele, cuvântul („ușor”, „mediu”, „greu”), `F.inter(15)`, `C.muted`. Cuvântul e obligatoriu: culoarea și numărul de bare nu sunt singurul semnal.
- „Greu” nu e roșu: în alimentație roșul înseamnă „mai rău”; aici efortul mare nu e rău.

### 3f. „încă N ›”
- Implicit se văd **ultimele 5 antrenamente** (≈ două săptămâni, cu 1–3 pe săptămână), grupate ca mai sus.
- Dacă sunt mai multe: sub listă, butonul „încă N ›” / „mai puține ‹”, exact ca în action planul din `GrilaPersonal` (`F.inter(16, 550)`, `C.pro`, `buttonStyle(.plain)`, `padding(.top, 4)`), dar cu `.frame(minHeight: 44)` și `contentShape(Rectangle())`.
- Deschis: toată lista, în aceleași grupe pe săptămâni (fără paginare; ~150 de rânduri pe an încap în `ScrollView`-ul paginii).
- Starea deschis/închis e `@State` în `Sala` (se închide la loc când pleci de pe ecran). Animația: `.snappy(duration: 0.25)`, `nil` cu `accessibilityReduceMotion`.

## 4. Stările
| Stare | Ce se vede |
|---|---|
| Fără fișier | Nimic (ca „Azi pe farfurie” fără `nutritie/zile`). |
| Fișier invalid (nu se poate citi) | Nimic în locul cardului; eroarea apare în subsolul paginii, cu celelalte. Extinde filtrul din `subsol` la `$0.hasPrefix("nutritie") \|\| $0.hasPrefix("sala")`. |
| Fișier cu listă goală | Fără card: un singur rând discret, `padding(.horizontal, 14)`: `Lab("La sală")` și, alături, „Niciun antrenament notat încă. Spune-i lui Vlad ce ai lucrat.”, `F.inter(16)`, `C.muted`. |
| Un antrenament | Cardul întreg: antetul, o săptămână, un rând, fără buton. |
| 2–5 antrenamente | Toate, grupate; fără buton. |
| Peste 5 | Ultimele 5 + „încă N ›”. |
| Niciunul în luna curentă | „Primul din decembrie urmează.” + „ultimul pe 28 noiembrie”; lista arată ultimele 5, ca de obicei. |

## 5. Accesibilitate
- Cardul: `.accessibilityElement(children: .contain)`, `accessibilityLabel("La sală")`.
- Antetul (propoziția + ultimul) se citește ca un singur element: `.accessibilityElement(children: .combine)`.
- Fiecare rând, un singur element: „Miercuri 16 decembrie: Spate și umeri. Grupe: spate, umeri. Intensitate: medie. Notă: …”. Contorul de bare are `accessibilityHidden(true)`; se citește cuvântul.
- Antetul săptămânii: `.accessibilityAddTraits(.isHeader)`, cu numărul de antrenamente în etichetă.
- Butonul: „Arată toate cele 12 antrenamente” / „Arată doar ultimele 5”.
- Contraste (pe alb 93 %): `C.text` ~18:1, `C.muted` ~8,9:1, `C.pro` ~8:1. Textul sub 16 pt e doar etichetă (grupele 14, intensitatea și nota 15, `Lab` 13); ce se apasă are 16 pt și ≥ 44 pt înălțime.
- Fără mișcare la deschidere. Nimic nu clipește când Vlad scrie un antrenament nou: cardul doar se reîncarcă.

## 6. Ce nu se schimbă
- Pe Lumină, `color-scheme` deschis, fără mod întunecat, fără bleumarin. Singurul accent e albastrul BEMORE `#2B44B8` (`C.pro`).
- Discreția P1 („Arată” / acoperit) nu se aplică aici, la fel ca la „Azi pe farfurie”: cardul arată ce ai lucrat, nu un obiectiv de sănătate. Confirmat de Alex (2026-12-16): „Rămâne vizibil”.
- Obiceiul „Sala” (o4) din ⌘2 rămâne cum e: bifele de acolo și istoricul de aici sunt două surse separate; nu le unim acum.
- Exportul nu citește `sala/`.

## 7. Nu acum (de propus după ce Alex îl folosește o săptămână)
- Filtru pe grupă (clic pe o etichetă → doar antrenamentele cu „piept”).
- Un rând în cardul „Sala” din Obiceiuri: „ultimul: Mi 16, spate și umeri ›”, care duce aici.
- Vederea pe lună cu buline, ca la alimentație.

## Verificare
- Cu datele fictive de mai jos: antetul spune „3 antrenamente în decembrie.” și „ultimul acum 2 zile” (dacă azi e 2026-12-18); două săptămâni, „Săptămâna asta” și „Săptămâna trecută”.
- Ordinea din fișier amestecată: aplicația tot pe cel mai nou îl pune primul.
- O intrare cu `"intensitate": "foarte greu"`: rândul apare, fără contor.
- O intrare cu data de mâine: nu apare.
- 8 intrări: se văd 5 + „încă 3 ›”; după clic, toate 8; „mai puține ‹” revine.
- Listă goală: un singur rând, fără card. Fișier șters: secțiunea dispare la reîncărcare.
- VoiceOver: un rând se citește dintr-o bucată, cu intensitatea în cuvinte.
- Fereastră îngustă (~900 pt): rândurile trec pe două linii, nimic nu se taie.

Date fictive pentru test (`date-exemplu/sala/antrenamente.json`, dacă Mike vrea un exemplu):
```json
{ "antrenamente": [
  { "data": "2026-12-16", "ce": "Spate și umeri", "grupe": ["spate", "umeri"], "intensitate": "mediu", "nota": "" },
  { "data": "2026-12-14", "ce": "Picioare și abdomen", "grupe": ["picioare", "abdomen"], "intensitate": "ușor", "nota": "" },
  { "data": "2026-12-10", "ce": "Picioare", "grupe": ["picioare", "abdomen"], "intensitate": "greu", "nota": "Pauze scurte, ritm bun." }
] }
```
