# Destinație: tab-urile ACUM și Obiceiuri, design v1

Adăugat: 2026-12-08 · Autor: Ioana · Pentru: Mike (construcție), Radu (logică) · Decizie: D-126, task T-076

Logica (sortarea, benzile, motivele, fișierele, bifa în date) e în documentul lui Radu: `team/radu/documente/destinatie-acum-v1.md`. Aici e doar cum arată și cum se mișcă. Exemplele de mai jos sunt inventate; mock-up-ul cu date reale e privat.

## 0. Ce vrea Alex, într-o propoziție
„Să am constant toți pașii de făcut, în ordinea cea mai logică, să bifez acolo și să simt progresul.” Tot ce urmează servește trei întrebări: ce fac acum, ce urmează, cât am făcut.

## 1. Locul în aplicație
- Tab-uri noi în Comutator: **Acum** și **Obiceiuri**, înaintea celor existente.
- Propunere (decide Alex): Acum = ⌘1 și ecranul de pornire; Obiceiuri = ⌘2; restul se mută cu doi (Destinație ⌘3 … Personal ⌘7). Dacă Alex păstrează Destinație ca prim ecran (alegerea lui din 04.12), Acum = ⌘6 și Obiceiuri = ⌘7, fără alte mutări.
- Banda Orizont rămâne sus, neschimbată.

## 2. Ecranul Acum (fereastra de referință 1440 × 900)

```
┌ Comutator ──────────────────────────────────────────────┐
├ Orizont ────────────────────────────────────────────────┤
│ Antet: eticheta zilei + propoziția zilei   │ Cardul Vas │
│ Rândul Obiceiuri azi                       │            │
├──────────────────┬──────────────────────────────────────┤
│ Ședința          │ Lista lunii (filtre + timeline)      │
│ (468 pt, sticlă) │ (restul, suprafață albă solidă)      │
└──────────────────┴──────────────────────────────────────┘
```

### 2.1 Antet
- Etichetă `Lab`: „ACUM · MARȚI, 8 DECEMBRIE”.
- Propoziția zilei, Sora 44 pt, `C.text`, generată din azi.json: „Ai N pași din ședință azi. Primul: <titlu scurt>, la <ora>.” Când lista e goală: „Azi e liber în listă. Ce alegi?”. Seara, după ultima bifă: „Ai făcut N azi. Restul are loc mâine.”
- Fără butoane în antet. Antetul nu se derulează.

### 2.2 Rândul „Obiceiuri azi”
- Etichetă `Lab` + 3 capsule (una pe obicei): bifă rotundă 26 pt + nume (Inter 16) + momentul propus de ședință (cifre tabulare). Dacă e bifat: bifa plină `C.per` cu ✓ alb, ora în `C.perText`.
- La final: „1 din 3 ›” (deschide tab-ul Obiceiuri).
- Bifa de aici e aceeași cu cea din tab-ul Obiceiuri (aceleași date).

### 2.3 Cardul Vas (dreapta sus, 384 pt, sticlă `.read`)
- Vasul (84 pt), apoi cifra mare (Sora 64, `C.pro`) + „făcute în <lună>”.
- Dedesubt: trei puncte colorate, „N prof. · N pers. · N admin.”, apoi „azi: N · tu: N · Coșul ›”.
- Clic oriunde pe card = panoul Coșul (§6).

### 2.4 Panoul Ședința (stânga)
- Sticlă `.read` (93 %), colțuri 28, padding 32.
- Antet: `Lab` „ȘEDINȚA DE DIMINEAȚĂ” + navigare „‹ marți, 07:42 ›” între ședințele anterioare (doar citire).
- Chip-uri de secțiune (index, clic = derulează la secțiune): Important N, Întâlniri N, Coaching <ora>, Personal N, Drafturi N, Decizii N, Propun N. Chip-ul secțiunii vizibile e plin (`C.text`, text alb).
- Linia „Ieri:” (fundal `C.pro` 6 %): „nimic închis de tine, echipa a închis 3. Obiceiuri: 2 din 3.” Ton neutru, niciodată reproș.
- „Ce contează cel mai mult azi”: nu se repetă pașii; o propoziție care trimite la rândurile 1–N din listă și la filtrul „Azi, din ședință”.
- În secțiuni, orice `{id}` din Markdown devine o **insignă cu numărul rândului** din listă (cerc 22 pt, `C.pro` 10 %, cifră `C.pro`). Clic = derulează lista la rând și îl luminează 1 s. Când pasul e făcut, insigna devine ✓. Nu punem a doua bifă în ședință: bifa stă doar în listă, ca să nu existe două surse.
- Brief-ul de coaching stă strâns (titlu + „deschide ›”). `{sensibil}` = text estompat până la clic.
- Decizii: fiecare decizie are recomandarea echipei în `C.pro` („Recomandăm: …”).
- Se derulează independent de listă.

### 2.5 Lista lunii (dreapta)
Suprafață **albă solidă** (conținutul nu stă pe sticlă), colțuri 28.

**Capul listei:** `Lab` „DECEMBRIE · TOȚI PAȘII, ÎN ORDINE” stânga; contorul dreapta: „**55** pași deschiși” sau, cu filtre, „**24** din 55 pași”. Contorul se actualizează la fiecare schimbare de filtru.

**Bara de filtre** (§3) imediat sub cap.

**Șina (timeline):** linie verticală 2 pt `C.muted` 25 % în stânga; un nod pe fiecare bandă. Nodul benzii Azi e plin `C.portocaliu` cu halou; celelalte sunt cercuri goale.

**Benzile** (ordinea și conținutul: Radu): Azi · Rămase din urmă · Mâine · Săptămâna asta · săptămânile următoare (cu tema săptămânii) · Mai târziu.
- Antetul benzii: nume (Sora 26) + data sau subtitlul („ședința le dă o dată nouă” la Rămase din urmă, în `C.muted`, nu roșu) + dreapta „N, M ale tale” + punctele de progres ale benzii (un cerc pe pas, plin când e gata).
- Azi, Rămase din urmă, Mâine: toate rândurile. Săptămâna curentă: primele 5. Celelalte: primele 2. Restul: „încă N ›” (se desface pe loc).

**Rândul** (grilă 30 · 34 · 1fr · auto · 56 · 112 pt, înălțime min. 64):
1. **Numărul de ordine** (Sora 26, `C.pro`): ordinea se vede ca ordine. Numerotarea e continuă pe toată lista filtrată.
2. **Bifa:** pătrat rotunjit 24 pt (cel existent), doar pe rândurile lui Alex și pe cele care „te așteaptă” (acolo, bifa = „Am făcut partea mea”, cu tooltip). Rândurile echipei nu au bifă: un punct mic `C.muted` (le închide owner-ul).
3. **Titlul** (Inter 18, `C.text`, o linie, trunchiat) și **motivul** dedesubt (Inter 16): „din ședință” (bold `C.text`), „termen azi” (`C.atentie`), „<Nume> te așteaptă” (`C.atentie`), „aria lunii” / „aria în atenție” (`C.pro`), „în lucru”, „la 9:30”. Cel mult două motive.
4. **Aria** (chip `Chip`: R1–R4 pe `C.pro` 10 %, P1–P4 pe `C.per` 12 % cu text `C.perText`).
5. **Termenul** („azi”, „mâine”, „joi”, „05.12”) în `C.atentie` doar dacă e azi sau trecut.
6. **Owner-ul:** avatar 24 pt (inițiala pe culoarea departamentului, `C.departament(id)`) + prenumele + punctul de stare (portocaliu = te așteaptă, gri = de făcut, `C.pro` = în lucru). Alex are culoarea lui proprie (maro cald `#8A4A14`). Inițiala e albă doar pe fundalurile închise (`C.pro`, maro); pe culorile deschise e `C.text`.
- Rândurile din Rămase din urmă au opacitate 0,7 (nu alarmă).
- Hover: fundal `C.pro` 4 %. Clic pe rând = fișa pasului (cea existentă din Luna).

**Linia „făcut azi”** la finalul benzii Azi, după prima bifă: „1 făcut azi: <titlu>. Tudor îl primește. **Anulează ⌘Z**”. Rândul bifat dispare din bandă (a plecat în vas); linia rămâne toată ziua și e singurul loc de undo.

## 3. Filtrele
Cerința lui Alex: „toate task-urile din luna respectivă … filtre pe fiecare agent, pe departamente, pe dată, pe categorie personal sau profesional”.

- **Filtre rapide** (capsule, stânga): „Ale mele N” și „Azi, din ședință N”. Clic = activ (fundal `C.text`, text alb, ✓ în față). Se exclud reciproc.
  - Ale mele = owner Alex + cele care așteaptă după Alex.
  - Azi, din ședință = rândurile din azi.json (cu pașii legați) + tot ce are termen azi. Sub ultimul rând: „Restul lunii e ascuns de filtru. **Arată toată luna**”.
- Separator vertical, apoi **șase meniuri** (capsule cu „▾”): Cine · Departament · Când · Categorie · Arie · Stare.
  - Cine: lista oamenilor cu avatar, departament și numărul de pași deschiși; multiselecție cu bife; ⌘-clic = doar acesta; „Gata”.
  - Departament: cele 6 + Coordonare, cu punctul de culoare.
  - Când: Azi · Mâine · Săptămâna asta · Luna · Interval… (două date).
  - Categorie: Profesional · Personal · Administrativ.
  - Arie: R1–R4, P1–P4.
  - Stare: De făcut · În lucru · Așteaptă după Alex · Întârziat.
- Un meniu activ își arată valoarea: „Când: **săptămâna asta** ×” (fundal `C.pro` 8 %, contur `C.pro` 30 %). × șterge doar acel filtru.
- „Resetează” (link `C.pro`) apare doar când e ceva activ.
- Filtrele se combină (ȘI între meniuri, SAU în interiorul unui meniu). Benzile goale dispar. Contorul din cap se actualizează.
- Bara se rupe pe două rânduri când nu încape; nu se taie.
- Aceleași filtre (Ale mele, Cine, Departament, Categorie) apar în panoul Coșul și se aplică acolo.
- Filtrele se păstrează când schimbi tab-ul și se resetează la pornirea aplicației (Acum pornește mereu nefiltrat).

## 4. Bifa și celebrarea
Recomand **A „În vas”**. Variante (planșa 5):

| | Ce se întâmplă | Pentru |
|---|---|---|
| **A În vas** (recomandat) | Rândul devine o picătură și zboară în vas; vasul crește cu un val | Leagă gestul de progres; vasul e iconița aplicației |
| B Pe loc | Bifa se desenează, rândul strălucește cald și se strânge | Cea mai calmă; progresul nu se vede |
| C Scânteile | 5–6 scântei piersică din bifă, apoi rândul se strânge | Vie, dar aproape de confetti |

**A, pas cu pas (total ~1,4 s):**
1. 0–0,3 s: bifa se umple (`C.pro`), ✓ se desenează (trim pe path, `easeOut`); halou piersică (`C.piersica` 35 %, blur 12) în jurul rândului.
2. 0,35–0,9 s: rândul se strânge pe înălțime (`spring(response: 0.35, dampingFraction: 0.9)`), din el pleacă o picătură 14 pt (`C.pro`; `C.per` pentru personal; `C.lavanda` pentru administrativ) pe un arc (curbă Bézier, vârful arcului la 120 pt deasupra liniei drepte) până în gura vasului. Rândurile de dedesubt urcă.
3. 0,9–1,4 s: nivelul din vas crește (stratul corect) cu un val (amplitudine 4 pt, se stinge în 0,5 s); cifra se rotește (`contentTransition(.numericText())`); cardul Vas are un halou piersică 0,6 s.
- Haptic pe trackpad: `.levelChange` o dată, la intrarea în vas.
- „Am făcut partea mea” (pas al echipei care te aștepta): doar pasul 1, apoi motivul devine „ai făcut partea ta”, iar cardul Vas arată „+1 deblocat” 2 s. Nu intră în vas (pasul e al owner-ului).
- Obiceiuri: doar bifa + un puls mic al capsulei (scale 1 → 1,06 → 1, 0,4 s). Obiceiurile nu intră în vas.
- **Reduce Motion:** fără zbor și val; rândul dispare prin opacitate (0,25 s), cifra se schimbă direct.
- Dacă bifezi mai multe rapid, picăturile pornesc în paralel, iar valul se declanșează o singură dată.
- Undo: ⌘Z sau „Anulează” din linia „făcut azi” → rândul revine la locul lui, nivelul scade fără animație.

## 5. Vasul (forma progresului)
Recomand **A „Vasul”** (planșa 6). B „Teancul pe săptămâni” și C „Bilele pe arii” trăiesc în panoul Coșul, ca detalii.
- Cerc de sticlă (aceeași formă ca iconița C Vasul), reflex sus-stânga.
- Umplerea = făcute / (făcute + deschise ale lunii), calculată pe **arie**, nu pe înălțime (un cerc pe jumătate plin pe înălțime arată gol). Formula: căutare binară pe înălțimea `h` astfel încât aria segmentului circular = fracția × πr².
- Trei straturi, de jos în sus: profesional `C.pro`, personal `C.per`, administrativ `C.lavanda`; suprafața are un val static de 2 pt.
- Vasul nu se golește niciodată în luna curentă; la lună nouă pornește gol, iar luna trecută rămâne în Coș, la „De la început”.

## 6. Panoul Coșul
- Foaie mare peste Acum (Acum rămâne în spate, estompat), deschisă din cardul Vas sau ⌘B. Esc închide.
- Antet: `Lab` „COȘUL · ACEEAȘI COLECȚIE CA „ÎNCHISE”, DOAR CE E GATA” + titlul „Ce s-a făcut în <perioadă>.” + segmentul perioadei: Azi · Săptămâna asta · <Luna> · De la început. Implicit: luna.
- Filtrele: Ale mele · Cine · Departament · Categorie (cele de la §3).
- Stânga: vasul 150 pt + cifra + „făcute din N pași ai lunii”; liniile pe categorii; „N le-ai făcut tu · N echipa · N deblocate”.
- Pe săptămâni (teancul): o coloană pe săptămână, o bară pe pas făcut, în culoarea categoriei; săptămânile viitoare sunt contururi punctate. Săptămâna curentă e evidențiată în `C.atentie`.
- Pe departamente: bară segmentată + legendă cu cifre.
- Pe oameni: avatar + nume + bară proporțională + cifră, pe două coloane.
- Dreapta: lista celor făcute, grupată pe săptămâni, cea mai nouă sus. Card: pecete rotundă `C.pro` cu ✓ alb (bifa rotundă din „Făcute”), titlul întreg (nu tăiat), chip-ul ariei, avatar, owner, data închiderii („≈ 07.12” când data e dedusă).
- Jos: „Renunțate și înlocuite: în „Închise” ›”. Coșul arată doar ce e gata.
- Recomand implicit „Toți” (coerent cu lista, care arată toată echipa); Radu propune „Tu”. Decide Alex.

## 7. Tab-ul Obiceiuri (planșa 8)
Obiceiurile vin din `personal.obiceiuri.lista` (toate pe P4); momentul zilei vine din ședință.
- Antet: `Lab` „OBICEIURI · <ZIUA>” + propoziția: „Trei obiceiuri. Contează ritmul, nu perfecțiunea.”
- **Trei carduri** de sticlă `.read`, unul pe obicei:
  - Bifă rotundă mare (44 pt, `C.per`), numele (Sora 26), momentul: „Azi, 15:00, 25 min · propus de ședință”.
  - „Făcut înseamnă”: definiția minimă (o propoziție), în chenar punctat, marcată „de confirmat cu tine” până o confirmă Alex. Exemple de formă: „20 de minute de exercițiu ales dinainte”, „o sesiune ținută sau o înregistrare ascultată cu notițe”.
  - Ultimele 7 zile ca puncte (plin = făcut, gol = nu, hașurat = pauză).
  - Metrica principală: „**N din 7 zile**”, apoi „N de la început” (nu scade niciodată). Seria („N zile la rând”) apare doar de la 3 în sus și iartă o zi pe fereastră de 7.
- **Calendarul lunii:** grilă de puncte, câte un rând pe obicei, coloanele = zilele; azi încercuit; zilele viitoare goale, palide; pauzele (concediu, curs) hașurate. Legendă: „zi liberă (nu se pierde nimic)”.
- Ton: fără roșu, fără „ai ratat”, fără cifre care scad. Dacă un obicei stă 2 zile nebifat, Suzy propune în ședință o variantă mai scurtă (Radu, §obiceiuri).
- Bifa: aceeași ca în rândul din Acum (§4, varianta mică).
- Discreție P1: ce ține de sănătate nu apare aici cu detalii.

## 8. Accesibilitate și contrast
- Text pe sticlă doar pe `.read` (93 %). Contrastul se calculează peste cel mai rău punct al fundalului: `C.text` și `C.muted` trec AA; `C.atentie` (#A4531A) pe alb = 5,5:1; `C.perText` (#A84A33) pe alb = 5,7:1.
- Nimic sub 16 pt în afară de etichetele `Lab`. Ce se apasă are ≥ 16 pt și ținta ≥ 28 pt.
- Ordinea pentru VoiceOver: antet → obiceiuri → listă → ședință → vas. Fiecare rând: „<număr>. <titlu>. <motiv>. <owner>, <termen>”. Bifa are eticheta „Marchează ca făcut” sau „Am făcut partea mea”.
- Tastatură: ↑↓ între rânduri, spațiu = bifează, ⌘Z = anulează, ⌘F = focus pe filtre, ⌘B = Coșul.
- Culoarea nu e singurul semnal: motivul e scris, starea are și tooltip.

## 9. Lumină și sticlă (D-107)
- Doar Lumină: `.preferredColorScheme(.light)` pe ambele tab-uri. Fără bleumarin închis.
- Sticla doar pe: Comutator, Orizont, cardul Vas, panoul Ședința, cardurile Obiceiuri, foaia Coșului. Lista lunii e albă solidă.
- Fallback: cu „Reduce Transparency” activ, sticla devine `C.bg` opac cu contur 1 pt.
- Verificat headless și cu `--force-dark-mode`: pagina rămâne luminoasă.

## 10. Decizii pentru Alex
1. Acum ca prim tab și ecran de pornire (⌘1) sau Destinație rămâne primul?
2. Celebrarea: A În vas (recomandat), B Pe loc sau C Scânteile?
3. Forma progresului: A Vasul (recomandat), B Teancul sau C Bilele?
4. Ce înseamnă „făcut” pentru fiecare obicei (definițiile sunt propunerile mele).
5. Coșul pornește pe „Toți” (recomandarea mea) sau pe „Tu” (Radu)?

## 11. Planșe (private)
În `.claude/agent-memory-local/tudor/aplicatie-destinatie/acum-v1/`: `1-acum.png`, `1b-acum-filtru-azi-din-sedinta.png`, `1c-acum-filtre.png`, `2/3/4-bifa-cadrul-*.png`, `5-celebrare-variante.png`, `6-cos-forme.png`, `7-cos-panou.png`, `8-obiceiuri.png`, `9-lista-intreaga.png`, verificările dark. Generatorul: `gen.mjs` + `stil.css` + `randare.mjs`.
