# Destinație: pagina „Unul câte unul”, design v1

Adăugat: 2026-12-18 · Autor: Ioana · Pentru: Mike (construcție), Radu (logică), Tudor · Cererea lui Alex: 18.12

Logica (ce intră în pachet, în ce ordine, cum se calculează legătura cu obiectivele, ce se scrie în fișiere) e în documentul lui Radu: `team/radu/documente/destinatie-unul-cate-unul-v1.md`. Aici e doar cum arată, cum se mișcă și cum se folosește. **Unde numele lui Radu diferă de ale mele, numele lui câștigă**; secțiunea 12 spune ce date presupun. Exemplele de mai jos sunt inventate.

## 0. Ce vrea Alex, într-o propoziție
„Un fel de tinder al task-urilor”: văd un pas, ce e de făcut, ce fel de pas e și de ce contează (la ce obiective ajută, dacă mai ajută). Pornesc un timer sau îl las.

Pagina răspunde la o singură întrebare: **„Pe ăsta îl fac acum?”** Totul pe ecran servește alegerea asta. Nu e o listă (lista e în Acum); e o masă cu un singur card.

## 1. Locul în aplicație
- Tab nou în Comutator, imediat după **Acum**: eticheta „Unul câte unul”.
- Scurtătura: **⌘8**, ca să nu mutăm ⌘1–⌘7 (memoria mușchilor lui Alex). Dacă Alex îl vrea lângă Acum și ca număr, varianta e ⌘2 și restul se mută cu unu: decizia lui (secțiunea 11).
- Din Acum se ajunge și cu un link discret în antetul ACUM, după propoziția zilei: „Unul câte unul ›” (Inter 16, `C.pro`).
- Banda **Orizont** rămâne sus, neschimbată: destinația e contextul fiecărei alegeri.
- `.preferredColorScheme(.light)`, ca tot restul (D-107).

## 2. Compoziția ecranului (fereastra de referință 1440 × 900; verificat și la 1280 × 800)

```
┌ Comutator ─────────────────────────────────────────────────────────┐
├ Orizont ───────────────────────────────────────────────────────────┤
│ UNUL CÂTE UNUL · VINERI, 18 DECEMBRIE              ( vas 56 ) 2 gata│
│ 12 pași așteaptă o alegere. Începe cu unul.        4 din 12 ●●●○○○ │
│                                                                     │
│          ┌───────────────────────────────────────────────┐         │
│    ‹     │ ▌ DECIZIE   R2   din ședință        termen azi │    ›    │
│ Nu acum  │ ▌                                              │  Încep  │
│    ←     │ ▌ Titlul pasului, Sora 34          DE CE CONTEAZĂ│   →     │
│          │ ▌                                  O1 O2 O3 O4 O5│         │
│          │ ▌ CE E DE FĂCUT                     O3 ▮▮▮ puternic│        │
│          │ ▌ 2–3 rânduri, Inter 19             motiv…       │         │
│          │ ▌                                   O5 ▮▯▯ slab   │         │
│          │ ▌ Recomandăm: … (doar la decizii)   motiv…       │         │
│          └───────────────────────────────────────────────┘ ┐┐      │
│                                                     (pachetul în spate)
│        [ ← Nu acum ]   [ ▶ Încep   spațiu ]   [ ↓ Renunț ]          │
└─────────────────────────────────────────────────────────────────────┘
```

Ordinea pe verticală (de sus în jos), cu spațierea măsurată, nu „simțită”:
- Comutator + Orizont: neschimbate (ca pe Obiceiuri: `VStack(spacing: 0) { Orizont(); UnulView() }`).
- **Antetul** (padding orizontal 28, sus 18): stânga eticheta și propoziția, dreapta contorul pachetului.
- **Masa** (spațiu 18 sub antet): pachetul centrat, lățime `min(1040, lățimea − 2 × 140)`, minim 860. Cele 140 pt din fiecare parte țin indiciile laterale „‹ Nu acum” și „Încep ›”.
- **Bara de acțiuni** (spațiu 22 sub card): trei butoane centrate.
- Tot ecranul încape fără derulare la 1440 × 900 și la 1280 × 800. Dacă fereastra e mai joasă de 780 pt, cardul își scade înălțimea (vezi 3.1) înainte să apară derularea.

### 2.1 Antetul
- `Lab`: „UNUL CÂTE UNUL · <ZIUA>” (`Zile.ziua(store.aziText)`).
- Propoziția, Sora 40 / 300, `C.text`, o linie (`minimumScaleFactor(0.8)`):
  - la început: „N pași așteaptă o alegere. Începe cu unul.”
  - pe parcurs: „Mai sunt N. Unul câte unul.”
  - cu timerul pornit: „Lucrezi la unul. Restul așteaptă.”
  - pachet gol de la început: „Nimic nu așteaptă o alegere acum.”
- **Contorul** (dreapta, aliniat pe linia propoziției):
  - **Vasul mic**: `Vas` cu diametru 56, aceleași fracții ca în cardul Vas din ACUM (`CardVas.fractii`). E ținta picăturii la „Gata” (secțiunea 6.4). Lângă el: cifra „2” (Sora 32 / 250, `C.pro`, `.numericText`) + „gata azi” (Inter 16, `C.muted`).
  - Sub ele: „4 din 12” (Inter 16, `C.text`, cifre tabulare) + **punctele pachetului**: un punct de 10 pt pe card, spațiere 5. Starea punctului: de văzut = contur `C.pro` 35 %; cel curent = plin `C.pro` cu inel `C.pro` 30 % la 3 pt; început sau gata = plin `C.pro`; „nu acum” = plin `C.muted` 35 %; renunțat = liniuță orizontală `C.muted` 50 %. Peste 24 de carduri, punctele devin o bară subțire segmentată (înălțime 6, ca `BaraStari`).
  - Clic pe contor: nimic (nu e navigare; pachetul se parcurge doar cu gesturile).

## 3. Cardul

### 3.1 Suprafața și pachetul
- Cardul e **conținut**, deci stă pe suprafață **solidă**: alb 97 % (`.white.opacity(0.97)`) peste `.ultraThinMaterial`, colțuri 32, contur `.white.opacity(0.8)`, umbră `C.pro.opacity(0.10)`, raza 28, y 12. E aceeași rețetă ca `CardSticla`, doar mai opacă și cu umbra mai adâncă: cardul trebuie să plutească deasupra mesei.
- Înălțime: 500 pt la 900 pt de fereastră; între 440 și 540, după înălțimea disponibilă. Padding 36.
- **Pachetul din spate:** încă două carduri vizibile, doar ca forme (fără text): al doilea la `scale 0.96`, `y +14`, opacitate 0,75; al treilea la `scale 0.92`, `y +28`, opacitate 0,45. Același alb, fără umbră proprie (umbra o face doar cel din față). Ultimul card din pachet nu mai are nimic în spate; penultimul are un singur card în spate. Așa se vede cât a mai rămas fără să numeri.
- **Banda tipului:** pe marginea stângă, o bandă de 6 pt pe toată înălțimea, în culoarea tipului (secțiunea 3.2), tăiată de colțurile cardului (`clipShape` pe card).

### 3.2 Tipul: Decizie sau De făcut (foarte vizibil)
Primul lucru din card, sus-stânga: o **capsulă de 40 pt înălțime**, cu iconiță și cuvânt.

| Tip | Capsula | Iconița (SF Symbols) | Banda din stânga | Butonul principal |
|---|---|---|---|---|
| **Decizie** | fundal `C.portocaliu`, text `C.text` (7,4 : 1) | `arrow.triangle.branch` | `C.portocaliu` | „Decid acum” |
| **De făcut** | fundal `C.pro`, text alb (8,0 : 1) | `hammer` | `C.pro` | „Încep” |

- Textul capsulei: Inter 16 / 700, majuscule, tracking 1,4; iconița 17 pt semibold; padding orizontal 16.
- De ce portocaliul la decizie: în aplicație, portocaliul înseamnă deja „așteaptă după tine” (`C.stare(.alex)`), iar o decizie e exact lucrul pe care doar Alex îl poate face. Albastrul BEMORE e munca.
- Lângă capsulă, pe același rând, la 10 pt: chip-ul ariei (`Chip`, existent) și **motivul „de ce acum”** din ACUM, în același stil ca în rând (Inter 16: „din ședință” bold `C.text`, „Ana te așteaptă” `C.atentie`, „aria lunii” `C.pro`). Cel mult un motiv aici.
- Dreapta, pe același rând: **termenul**: „termen azi” / „termen ieri” în `C.atentie` (Inter 16 / 600); „termen joi, 18.12” în `C.muted`; fără termen: nimic (nu scriem „fără termen”).
- Dacă pasul a mai fost lucrat: sub termen, „▶ 25 min până acum” (Inter 15, `C.muted`).

### 3.3 Coloana stângă: titlul și ce e de făcut (≈ 58 % din lățimea interioară)
- **Titlul:** Sora 34 / 300, `C.text`, cel mult 2 rânduri, apoi „…”. Spațiu 18 sub rândul tipului. Pasul sensibil (sănătate): „Pas de sănătate”, iar textul apare la clic, ca în ACUM.
- **Ce e de făcut:** `Lab` „CE E DE FĂCUT”, apoi textul în Inter 19, `C.text`, interlinie 1,35, **cel mult 3 rânduri**. Dacă e mai lung: „Tot textul ↑” (Inter 16 / 600, `C.pro`) deschide popover-ul existent `DetaliuElement`.
  - Fără descriere: o singură linie `C.muted`, „Fără detalii. Primul pas e să-l descrii.” (nu lăsăm gol).
- **Doar la decizii**, sub text: chenar `C.pro` 6 % (colțuri 14, padding 14): „**Recomandăm:** …” (Inter 17, `C.pro` pe „Recomandăm”, restul `C.text`). E aceeași formă ca la Decizii, în ședință. Dacă există variantele („A sau B”), ele apar ca 2–3 capsule albe cu contur `C.linie`, Inter 16, doar de citit (alegerea se face după „Decid acum”).
- Jos, aliniat la baza cardului: owner-ul doar dacă nu e Alex (`Avatar` 24 + prenumele, Inter 16): „Ana · te așteaptă”.

### 3.4 Coloana dreaptă: „De ce contează”
Separată de stânga printr-o linie verticală `C.linie` și 28 pt de spațiu.

1. `Lab` „DE CE CONTEAZĂ”.
2. **Rândul celor cinci obiective**: cinci chip-uri O1–O5 (componenta `Chip`, deja neutră pentru „O…”), la 6 pt. Starea fiecăruia:
   - **puternic**: fundal `C.pro`, text alb;
   - **slab**: fundal `C.pro` 12 %, text `C.pro`;
   - **nelegat**: fără fundal, contur punctat `C.text` 20 % (`StrokeStyle(dash: [3,3])`), text `C.muted`.
   Dintr-o privire: „se leagă de două din cinci, una tare”. Tooltip pe fiecare chip: numele scurt al obiectivului.
3. **Rândurile legăturilor** (doar obiectivele legate, cele puternice întâi, cel mult 3; restul: „+1 legătură slabă” în `C.muted`). Fiecare rând:
   - sus: chip-ul O (ca mai sus) + numele scurt (Inter 17 / 600, `C.text`) + dreapta **contorul legăturii**: trei bare de 5 × 14 pt, colțuri 2, spațiere 3 (plină = `C.pro`, goală = `C.pro` 15 %) și cuvântul alături: „puternic” (3 bare) sau „slab” (1 bară). Inter 15 / 600 pentru cuvânt. **Cuvântul e mereu scris**, culoarea nu e singurul semnal.
   - dedesubt: **motivul**, un rând (cel mult 2), Inter 16, `C.muted`: „Alignment e oferta care se vinde de mai multe ori.”
   - Spațiu 14 între rânduri.
4. Numele scurte ale obiectivelor (propunere; le aprobă Alex, iar sursa rămâne `docs/obiective.md`):

| | Numele scurt pe card |
|---|---|
| O1 | Coach extraordinar |
| O2 | Mai valoros, fără să mă îngrop |
| O3 | Sisteme de educație care aduc bani |
| O4 | Echipă vie și smart |
| O5 | Compound effect |

### 3.5 Starea „nu se mai leagă de obiective”
Când niciun obiectiv nu e legat (sau toate legăturile au fost marcate „nu se mai leagă”), cardul spune asta deschis, dar fără alarmă. Nu e o greșeală a lui Alex; e o informație care îl eliberează.

- **Banda din stânga** devine punctată: linie de 6 pt, `C.muted` 35 %, liniuțe 8/6 (în loc de culoarea tipului). Capsula tipului rămâne colorată: tipul nu se schimbă.
- **Rândul O1–O5:** toate cinci punctate, palide.
- **Coloana dreaptă** se înlocuiește cu un bloc liniștit, aliniat sus:
  - iconița `circle.dashed` (28 pt, `C.muted`);
  - Sora 24 / 300, `C.text`: „Nu se mai leagă de obiectivele tale.”
  - Inter 16, `C.muted`, cel mult 2 rânduri, istoria legăturii dacă o avem: „Când l-am pus (12.11), ajuta la O3. Între timp oferta s-a mutat în Alignment.” Fără istorie: „Poate a fost important altădată. Acum nu împinge nimic din destinație.”
  - Inter 16 / 600, `C.text`: „Îl poți lăsa liniștit. ↓”
- **Bara de acțiuni** își mută accentul (secțiunea 5): „Renunț” devine butonul plin (`C.text`, text alb), „Încep” devine capsula albă. Ambele rămân la fel de ușor de apăsat: îl ajutăm să lase, nu îl împiedicăm să lucreze.
- Fără roșu, fără „irelevant”, fără „pierdere de timp”.

Starea intermediară, **doar legături slabe** (niciuna puternică): cardul arată normal, iar sub rândurile legăturilor apare o linie `C.muted`, Inter 16: „Legătură slabă. Merită acum?” Nimic altceva nu se schimbă.

## 4. Indiciile laterale și ștampilele de gest
- În stânga și în dreapta cardului, centrate vertical, în cele 140 pt libere: „‹” (Sora 40 / 200, `C.muted` 50 %) cu „Nu acum” dedesubt (Inter 16, `C.muted`) și tasta „←” (Inter 15, `C.muted` 70 %, în capsulă `C.text` 6 %). Dreapta: „›”, „Încep” (sau „Decid acum”), „→”. Sunt butoane (clic = aceeași acțiune), cu țintă de 120 × 160 pt.
- **Ștampilele** apar doar cât tragi cardul: capsule de sticlă (`.thinMaterial` + alb 85 %, contur alb, text Inter 18 / 700 majuscule), în colțul de sus al cardului opus direcției:
  - spre dreapta: „ÎNCEP” (sau „DECID ACUM”), text `C.pro`, ștampila în stânga-sus, rotită −8°;
  - spre stânga: „NU ACUM”, text `C.text`, în dreapta-sus, rotită +8°;
  - în jos: „RENUNȚ”, text `C.text`, centrată sus, fără rotație.
  - Opacitatea ștampilei = `min(1, distanța / prag)`. Textul stă pe capsula aproape opacă, deci contrastul nu depinde de ce e dedesubt.

## 5. Bara de acțiuni
Trei butoane centrate, la 14 pt unul de altul, înălțime 52, colțuri capsulă, text Inter 18 / 600, tasta afișată după text (Inter 15, `C.muted` sau alb 75 % pe butonul plin):

| Buton | Stil implicit | Tasta |
|---|---|---|
| ← Nu acum | capsulă albă 96 % + contur `C.linie` | ← |
| ▶ Încep / ▶ Decid acum | plin, `C.pro` (decizie: `C.portocaliu` cu text `C.text`), lățime minimă 220 | spațiu sau → |
| ↓ Renunț | capsulă albă, text `C.muted` (discret, ca „Drop” în ACUM), devine `C.text` la hover | ↓ |

- La „nu se mai leagă” (3.5): Renunț = plin `C.text` cu text alb; Încep = capsulă albă cu text `C.pro`.
- Bara de acțiuni e pe sticlă (e navigare): un singur suport `.ultraThinMaterial` în formă de capsulă, padding 6, care ține toate trei butoanele, ca Comutatorul. Butoanele în sine sunt opace.

## 6. Mișcarea

### 6.1 Tragerea cardului (mouse sau trackpad, clic și tras)
- `DragGesture(minimumDistance: 6)` pe card.
- În timpul tragerii: `offset = translation`; rotație `= clamp(dx / 22, −8°, +8°)`, ancorată jos-centru (ca o carte ținută de jos); pe verticală, doar în jos (în sus, rezistență: `dy × 0,2`).
- Cardul din spate urcă proporțional: `scale 0.96 → 1` și `y +14 → 0` pe măsură ce `|dx|` crește spre prag. Așa se simte că următorul e gata.
- **Pragurile:** orizontal 140 pt sau viteza estimată peste 700 pt/s; în jos 130 pt (doar dacă `|dy| > 1,4 × |dx|`).
- Sub prag, la eliberare: revine cu `spring(response: 0.35, dampingFraction: 0.72)` (un mic recul, fără să sară).
- Opțional (dacă e simplu pentru Mike): swipe cu două degete pe trackpad prin `scrollWheel` cu `phase`; aceleași praguri. Dacă nu e simplu, rămânem la tras + taste.

### 6.2 Ieșirile
- **Nu acum (←):** cardul pleacă spre stânga (`x = −1,3 × lățimea`, rotație −12°, `easeIn` 0,30 s) și se așază la **finalul pachetului** (Radu: se întoarce sau nu în aceeași trecere). Următorul urcă: `spring(response: 0.42, dampingFraction: 0.86)`, din `scale 0.96, y +14`.
- **Renunț (↓):** cardul cade puțin (`y + 160`), se micșorează la 0,92 și se stinge (opacitate 0, `easeIn` 0,28 s). Același Drop ca în ACUM (`ActiuniAcum.lasa`), cu toast-ul existent `ToastCapsula`: „Lăsat · Anulează ⌘Z”. Pasul ajunge în **„Închise”**, nu în Coș (Coșul arată doar ce e gata, D-126). Haptic: nimic.
- **Anulează (⌘Z):** ultimul card scos se întoarce pe masă din direcția din care a plecat (aceeași animație, inversată, `spring(response: 0.4, dampingFraction: 0.88)`), iar punctul lui din contor redevine „de văzut”. ⌘Z merge înapoi oricâte gesturi din sesiunea asta.

### 6.3 Încep: starea „timer pornit”
Cardul nu pleacă: **se așază**.
1. 0–0,35 s: pachetul din spate coboară 30 pt și se stinge; indiciile laterale se sting; cardul crește la lățimea maximă (1040) cu `spring(response: 0.45, dampingFraction: 0.88)`.
2. Coloana dreaptă se schimbă (crossfade 0,25 s): **ceasul** sus, „De ce contează” strâns dedesubt la un singur rând (chip-urile O1–O5 și primul motiv), ca Alex să vadă în continuare **de ce** lucrează.
3. **Ceasul:** inel de 200 pt, linie 10 pt, capete rotunde; pista `C.pro` 10 %, umplerea `C.pro` (la decizie: `C.portocaliu`). În centru, timpul care **crește** (nu numărătoare inversă): Sora 56 / 250, `C.text`, cifre tabulare, „12:40”; dedesubt, Inter 16, `C.muted`: „din blocul de 25 min”. Inelul se umple în blocul ales (implicit 25 min; Radu poate da o estimare pe pas). Când blocul e plin, inelul are un halou `C.piersica` 35 % timp de 1,2 s, o vibrație `.levelChange` și textul devine „bloc complet · continui cât vrei”. Timpul continuă să crească; inelul începe a doua tură, mai subțire (4 pt). **Fără alarmă, fără roșu, fără „timpul a expirat”.** Dacă aplicația e în fundal, o notificare locală: „25 de minute pe <titlu scurt>. Continui sau Gata?”
4. Sub ceas: capsule mici pentru bloc, doar înainte de primul minut: „15 · 25 · 50 min” (Inter 16; cea aleasă plină `C.text`, text alb). După primul minut dispar (nu mai negociem cu ceasul).
5. **Fundalul respiră:** cât merge timerul, petele de lumină din `Fundal` își schimbă opacitatea foarte lent (±6 %, perioadă 8 s, `easeInOut`, repetat). E singurul semn ambiental că se lucrează. Oprit la Reduce Motion.
6. Bara de acțiuni devine:

| Buton | Stil | Tasta |
|---|---|---|
| ⏸ Pauză / ▶ Continuă | capsulă albă | spațiu |
| ✓ Gata / ✓ Am decis | plin `C.pro` (decizie: `C.portocaliu`, text `C.text`) | ↩ |
| Mai târziu | capsulă albă, text `C.muted` | ← sau Esc |

- „Mai târziu” oprește timerul, păstrează minutele pe pas („▶ 25 min până acum” la următoarea apariție) și trimite cardul la finalul pachetului, cu ieșirea de la „Nu acum”.
- În pauză: cifrele devin `C.muted`, inelul rămâne pe loc, sub cifre apare „în pauză”.
- **Timerul nu se pierde dacă schimbi tab-ul:** în Comutator, la dreapta, apare o capsulă de sticlă: punct `C.pro` 8 pt (pulsează încet, 2 s; static la Reduce Motion) + „12:40” (Inter 16 / 600, cifre tabulare) + titlul scurt (Inter 16, `C.muted`, max. 24 de caractere). Clic = înapoi la Unul câte unul. Dacă aplicația se închide, timerul se reia de unde era (Radu: unde se păstrează).
- Un singur timer odată. Pe celelalte carduri, „Încep” e înlocuit cu „Termină întâi <titlu scurt>” până se oprește timerul. (Nu se poate ajunge aici din gesturi, pentru că masa arată doar cardul pornit; e pentru clic din ACUM, dacă îl adăugăm acolo.)

### 6.4 Gata: celebrarea „În vas” (aceeași ca în ACUM)
1. 0–0,3 s: butonul Gata se umple, ✓ se desenează (trim pe path); halou piersică în jurul cardului.
2. 0,3–0,9 s: cardul se strânge într-o **picătură** de 14 pt (`C.pro`; personal `C.per`; administrativ `C.lavanda`) care zboară pe un arc (vârful la 120 pt deasupra liniei drepte) spre **vasul mic din antet**.
3. 0,9–1,4 s: vasul mic face valul (amplitudine 3 pt), cifra „gata azi” se rotește (`.numericText`), punctul cardului din contor se umple.
4. Toast: „Gata: <titlu scurt> · 32 min · Anulează ⌘Z”. Apoi următorul card urcă din pachet.
- La decizii, „Am decis” deschide întâi, pe card, un singur câmp: „Ce ai decis? (opțional)” (Inter 18, ↩ salvează, Esc sare peste). Apoi celebrarea. Radu decide unde ajunge textul (propun: nota pasului, iar Tudor îl trece în `docs/decizii.md` la ședință).
- La pașii echipei care îl așteaptă: „Am făcut partea mea” (ca în ACUM), fără vas; motivul devine „ai făcut partea ta”.

### 6.5 Reduce Motion (`accessibilityReduceMotion`)
- Fără rotație, fără zbor, fără ștampile, fără respirația fundalului, fără pulsul punctului din Comutator.
- Tragerea cardului rămâne posibilă, dar cardul se mișcă doar orizontal/vertical, fără rotație; la eliberare peste prag, schimbarea e un **crossfade de 0,2 s** între carduri.
- Încep: layout-ul se schimbă direct (fără creștere); inelul se actualizează o dată pe secundă, fără animație între valori.
- Gata: fără picătură; cifra din antet se schimbă direct, iar cardul dispare prin opacitate (0,25 s).

### 6.6 Reduce Transparency (`accessibilityReduceTransparency`)
- Tot ce e `.ultraThinMaterial` sau `.thinMaterial` (bara de acțiuni, ștampilele, capsula timerului) devine `C.bg` opac, cu contur `C.linie` de 1 pt. Cardul e deja aproape opac; își păstrează forma.

## 7. „Pachet terminat”
Când toate cardurile au fost văzute (fiecare are un rezultat: început, gata, nu acum, renunțat), pe masă rămâne un singur card de sticlă `.read` (alb 93 % + material, colțuri 32, lățimea cardului, înălțime liberă), fără pachet în spate.

- **Vasul** mare (120 pt), cu valul static, centrat sus. E aceeași imagine ca iconița aplicației: progresul se adună în același loc.
- Sora 40 / 300, `C.text`, centrat. Propoziția depinde de ce s-a întâmplat, mereu caldă:
  - cu cel puțin un „gata”: „Ai trecut prin tot. Ai terminat N.”
  - fără „gata”, dar cu timp lucrat: „Ai trecut prin tot. Ai lucrat 1 h 05 min.”
  - doar „nu acum” și „renunț”: „Ai trecut prin tot. Și a alege ce nu e acum e o alegere.”
- Inter 18, `C.muted`, centrat: „Contează ritmul, nu perfecțiunea.”
- **Rezumatul**, patru rânduri scurte (Inter 18, `C.text`, cu punctul de stare din contor în față): „Gata: 2 · 57 min”, „Începute, de continuat: 1”, „Pentru mai târziu: 6”, „Lăsate: 2 (în „Închise”, se pot readuce)”. Rândurile cu zero nu apar.
- Acțiuni (bara de acțiuni, același suport de sticlă):
  - plin `C.pro`: „Reia cele 6 pentru mai târziu” (dispare dacă sunt zero);
  - capsulă albă: „Mergi la Acum ⌘1”.
- Fără confetti. Mișcare: vasul intră cu `scale 0.9 → 1` și opacitate, 0,4 s; la Reduce Motion, doar opacitate.

**Pachet gol de la început:** același card, fără vas plin (vasul arată luna), cu „Nimic nu așteaptă o alegere acum.” și butonul „Mergi la Acum ⌘1”.

## 8. Tastele
| Tasta | Ce face |
|---|---|
| → sau spațiu | Încep / Decid acum (cu timerul pornit: spațiu = Pauză / Continuă) |
| ← | Nu acum (cu timerul pornit: Mai târziu) |
| ↓ | Renunț (doar fără timer pornit) |
| ↩ | Gata / Am decis (doar cu timerul pornit) |
| ↑ | Tot textul (popover-ul `DetaliuElement`) |
| ⌘Z | Anulează ultimul gest |
| Esc | Închide popover-ul; cu timerul pornit, = Mai târziu |
| ⌘8 | Ecranul Unul câte unul |

- Tastele merg cât timp ecranul are focusul (`.focusable()` + `.onKeyPress`), nu și când un câmp de text e activ.
- Meniul „Mergi” primește „Unul câte unul ⌘8”. Meniul contextual pe card: Încep, Nu acum, Renunț, „Marchează ca făcut” (pentru ce e deja făcut fără timer), „Tot textul”.

## 9. Accesibilitate și contrast
- Cardul e un singur element VoiceOver: „Decizie. <titlu>. Termen azi. De ce contează: O3, Sisteme de educație care aduc bani, legătură puternică: <motiv>. O5, legătură slabă. 4 din 12.” Acțiuni personalizate: Încep, Nu acum, Renunț, Tot textul.
- La fiecare card nou: anunț „Următorul: <titlu>. 5 din 12.” La „nu se mai leagă”: „Nu se mai leagă de obiectivele tale.”
- Contrastele (calculate pe alb; cardul e alb 97 %, deci cel mai rău punct e practic alb):
  - `C.text` pe alb 18 : 1; `C.muted` 8,8 : 1; `C.pro` 8,0 : 1; `C.atentie` 5,5 : 1;
  - text alb pe `C.pro` 8,0 : 1; `C.text` pe `C.portocaliu` 7,4 : 1. **Nu se pune text alb pe portocaliu** (2,4 : 1).
- Nimic sub 16 pt în afară de etichetele `Lab` și tastele afișate (15 pt, informație dublată de butoane). Tot ce se apasă ≥ 16 pt, ținta ≥ 44 pt pe înălțime.
- Culoarea nu e niciodată singurul semnal: tipul are cuvânt și iconiță, legătura are cuvânt, banda punctată are textul din coloana dreaptă.

## 10. Ce NU punem pe pagină
- Lista celorlalte carduri (ar transforma alegerea în comparare; lista e în Acum).
- Filtrele (pachetul se face din ele, în Acum; vezi secțiunea 12).
- Roșu, „ai ratat”, „întârziat”, cifre care scad.
- Al doilea timer, statistici de productivitate, grafice.

## 11. Decizii pentru Alex
1. **Numele tab-ului:** „Unul câte unul” (recomandat: spune exact ce face) sau altul scurt, ca „Alege”.
2. **Scurtătura:** ⌘8 (recomandat, nimic nu se mută) sau ⌘2 cu mutarea celorlalte.
3. **Numele scurte ale obiectivelor** de pe card (tabelul din 3.4).
4. **Ceasul:** crește cu un bloc de 25 min (recomandat, fără presiune) sau numărătoare inversă clasică.
5. **„Renunț” sau „Drop”:** în ACUM butonul se numește „Drop”; aici recomand „Renunț”, în română, și aș redenumi și în ACUM, ca să fie un singur cuvânt pentru același gest.

## 12. Ce presupun din logică (de aliniat cu Radu)
Numele de mai jos sunt ale mele; dacă Radu le-a numit altfel, Mike folosește numele lui Radu.
- `tip`: `decizie` | `de-facut` pe fiecare pas al pachetului.
- `ceEDeFacut`: textul de 2–3 rânduri (dacă lipsește, `undeSuntem`).
- `recomandare` și `variante` (opțional, doar la decizii).
- `obiective`: listă de `{ id: "O1"…"O5", motiv, forta: puternic | slab | nu }`, plus opțional `istoric` pentru textul din 3.5.
- `minute`: timpul lucrat deja pe pas; `blocMin`: estimarea (implicit 25).
- Pachetul: ce intră și în ce ordine (propun: pașii lui Alex și cei care îl așteaptă, în ordinea din ACUM, respectând filtrul activ din ACUM, dacă e vreunul), dacă „nu acum” se întoarce în aceeași trecere, unde se păstrează timerul dacă aplicația se închide, unde ajunge „Ce ai decis?”.

## 13. Pentru Mike: componente existente de refolosit
`Lab`, `Chip`, `Avatar`, `Vas`, `CardVas.fractii`, `ToastCapsula`, `ActiuniAcum.lasa`, `DetaliuElement`, `CardSticla` (ca bază pentru cardul de la secțiunea 7), `Fundal` (cu parametrul nou de respirație), `Celebrare` (picătura și valul, cu ținta mutată pe vasul mic). Culori doar din `C.*`, fonturi doar `F.sora` / `F.inter`. Fără culori noi.
