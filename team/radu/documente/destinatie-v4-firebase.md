# Destinația pe Firebase: aceleași date pe Mac și pe iPhone (v4)

> **Autor:** Radu. **Data:** 2026-12-24. **Status:** aprobat de Alex pe 2026-12-24 (D-147): cele 4 decizii, cu setul 1 pe telefon ales de el (3.3).
> **Pornește de la:** D-145 (datele trec pe Firebase; regula de paritate Mac / iPhone), D-142, D-111, D-140, D-141.
> **Actualizare 2026-12-25 (D-148, Alex: „și ipad în același timp, nu doar telefon”):** ținta iOS e universală, iPhone și iPad, cu același set 1 și în același TestFlight din 25.01. Pe iPad, așezarea e cea largă, apropiată de Mac (bara laterală în loc de filele de jos), iar „Orizontul” arată planșa întreagă, ca pe Mac. Unde scrie „iPhone” sau „telefon” mai jos, se înțelege și iPad. Pasul 6: Ioana confirmă și randări pe iPad; pasul 10: capturi din Simulator pe iPad.
> **Înlocuiește** secțiunile 2, 4 și 5 din [destinatie-v3-in-loc-de-trello.md](destinatie-v3-in-loc-de-trello.md). **Secțiunea 1 din v3** (baza de date comună, cine scrie, ce vede fiecare, minimul pentru Planning) și **secțiunea 3** (inventarul Trello) rămân valabile ca idee; mai jos spun doar ce se schimbă în ele. Sincronizarea prin git (pașii 3–4 din v3) nu se mai construiește.
> **Repo public:** aici stau doar structura și cifrele. Fără titluri de pași, clienți, sume, adrese de email sau date personale.

## Tot ce am decis până acum (2026-12-25)
Proiectul stă la departamentul **Process Improvement** (D-150). În Destinație, pasul-umbrelă e i12, cu aceeași listă.

| Ce | Decizia | Unde |
|---|---|---|
| Datele | Bază comună în cloud, pe Firebase; sincronizarea prin git nu se mai face | D-142, D-145 |
| Aplicația de Mac | Rămâne cea de acum; se schimbă doar locul datelor | D-145, secțiunea 2 |
| Spațiile | Un singur proiect, cu spațiul echipei și spațiul lui Alex; Roxana nu vede partea personală | D-147 |
| Regiunea și planul | `eur3` (UE), Spark, gratuit, fără card | D-147 |
| Contul Apple Developer | 99 USD pe an, înscriere pe 05.01 | D-147 |
| Agenții | Lucrează tot prin `dest` | D-145, secțiunea 4 |
| Ecranele din v1 | Ședința de dimineață, Focus mode, Obiceiuri, Destinație | D-147 |
| iPad | Odată cu telefonul, în același TestFlight, cu așezarea largă | D-148 |
| Butoanele din v1 | „+ Adaugă” sus în ședință, „+1 săpt” în meniul cardului din Focus mode | D-149 |
| Paritatea | Orice schimbare, în paralel pe Mac, iPhone și iPad | D-145, D-148 |
| Doar pe Mac, deocamdată | Lista Acum, Personal, Echipa, Anul | D-147 |
| Datele calendaristice | Proba 13–15.01, trecerea 18.01, Roxana 21.01, telefonul și iPad-ul 25.01, Planning și Health închise 01.02, review 22.02 | D-147, D-148 |

## Ce cere Alex, în cuvintele lui (2026-12-24)
„Da. Și mi-aș dori ca tot ceea ce noi dezvoltăm, când vom modifica ulterior, să modificăm și aplicația de mobil și cea de desktop în paralel ca funcționalități.”
Apoi: „Când vom avea și aplicația de mobil, tu îmi vei putea face update ca acum? Îți vei putea lua date direct de acolo la fel de ușor?” Și despre Mac: „aplicația de Mac nu poate să fie aceasta?”

**Răspunsul scurt:** da la toate trei. Aplicația de Mac rămâne Destinația de acum. Se schimbă doar locul de unde își ia datele: dintr-un folder de pe Mac, într-o bază de date în cloud (Firestore, de la Google). Telefonul devine a doua țintă a aceluiași proiect, pe același cod. Agenții lucrează tot prin `dest`, cu aceleași comenzi.

**Cum arată „gata”:** Alex bifează un pas pe telefon în tren și îl vede bifat pe Mac în câteva secunde. Tudor îl vede la ședința de dimineață fără să-i spună nimeni. Roxana deschide Destinația pe Mac-ul ei și vede tot ce e business, iar partea personală a lui Alex nu ajunge niciodată la ea. Orice funcționalitate nouă iese o dată, pe ambele ecrane.

```mermaid
flowchart LR
  subgraph FS["Firestore, regiunea UE (eur3)"]
    E["spatii/echipa: lucrurile de business, departamentele, WISE, social"]
    A["spatii/alex: direcția, lunile, zilele, ședințele, obiceiurile, timpul, sănătatea, lucrurile sensibile"]
  end
  MA["Mac-ul lui Alex: aplicația Destinație"] <-->|secunde| E
  MA <-->|secunde| A
  IP["iPhone-ul lui Alex: aceeași aplicație, ținta iOS"] <-->|secunde| E
  IP <-->|secunde| A
  AG["Agenții pe Mac-ul lui Alex: dest (Claude Code, Antigravity, ședința)"] <-->|cheie privată| E
  AG <-->|cheie privată| A
  MR["Mac-ul Roxanei: aceeași aplicație"] <-->|secunde| E
```

---

## 1. Modelul de date în Firestore

### 1.1 Două spații, ca cele două depozite din v3
Firestore ține **documente** (un JSON mic, ca fișierele de azi) grupate în **colecții** (ca folderele de azi). Păstrez ideea din v3, două depozite, dar ca două spații în aceeași bază de date:

- **`spatii/echipa/…`**: ce văd și scriu Alex, Roxana și agenții.
- **`spatii/alex/…`**: ce vede și scrie doar Alex (și agenții de pe Mac-ul lui).

**Regula de împărțire rămâne una singură** (v3, 1.1): un lucru cu `sensibil: true` stă în spațiul lui Alex. `dest` pune `sensibil` automat pe ariile P1–P4 și pe coaching-ul 1:1.

### 1.2 Fișier cu fișier
Regula de tăiere: **tot ce se schimbă independent devine un document separat.** Așa, doi oameni care scriu în același timp ating rar același document.

| Azi, în folderul de date | În Firestore | Spațiul |
|---|---|---|
| `taskuri/<id>.json` (v3) și pașii din `luni/AAAA-LL.json → pasi[]` | `lucruri/<id>`: un document pe lucru, aceleași câmpuri ca în v3 (id, tip, titlu, stare, owner, termen, jurnal, versiune…) | echipa, sau alex dacă e `sensibil` |
| `luni/AAAA-LL.json` (rezultatul, săptămânile) | `luni/<AAAA-LL>` | alex |
| `destinatie.json`, `an.json` | `config/destinatie`, `config/an` | alex |
| `azi.json` (rescris în fiecare zi) | `zile/<AAAA-LL-ZZ>`: un document pe zi. **Câștig:** ziua de ieri nu se mai pierde | alex |
| `sedinte/AAAA-LL-ZZ-HHMM.md` | `sedinte/<AAAA-LL-ZZ-HHMM>`: textul markdown într-un câmp, plus data, ora, tipul | alex |
| `semnale.json`, `castiguri.json` | `semnale/<S-NNN>`, `castiguri/<id>` | alex |
| `departamente.json` | `departamente/<id>` (unul pe departament); cheia `personal` → `config/personal`; `pasi_alex` → `config/pasi_alex` | echipa; personalul la alex |
| `externe/wise.json`, `externe/social.json` | `externe/wise`, `externe/social` | echipa |
| `externe/health.json` | `externe/health` | alex |
| `obiceiuri/AAAA-LL.json`, `timp/AAAA-LL.json` | `obiceiuri/<AAAA-LL>`, `timp/<AAAA-LL>` | alex |
| `nutritie/zile/AAAA-LL-ZZ.json`, `nutritie/alimente.json` | `nutritie_zile/<AAAA-LL-ZZ>`, `config/alimente` | alex |
| `nutritie/img/*.jpg` (46 de poze, ~3 MB) | `imagini/<nume>`: poza micșorată, într-un document (sub 1 MiB fiecare; vezi decizia 2) | alex |
| `sala/antrenamente.json` (o listă) | `sala/<AAAA-LL-ZZ-N>`: un document pe antrenament, ca Vlad să nu rescrie lista | alex |
| **nou:** echipa din `ECHIPA.md` (cine e în ce departament) | `config/echipa`: copia pe care o scrie `dest` din `ECHIPA.md`, ca telefonul și Mac-ul Roxanei să știe departamentele fără repo | echipa |
| **nou:** ID-ul următor (`T-NNN`, `I-NNN`) | `contoare/lucruri`, crescut într-o tranzacție | echipa |
| **nou:** istoricul | `istoric/<auto>`, vezi secțiunea 6 | în spațiul lucrului |

### 1.3 Ce rămâne local
- **Preferințele aplicației** (ultimul filtru, vederea aleasă, folderul de export): pe fiecare device, ca azi.
- **Exportul „Cum mă organizez”** și **capturile**: se generează pe Mac, ca azi.
- **Echipa, fișele agenților, scorecard-urile, memoriile**: rămân în repo-ul AgentsTeam (git, public). Aplicația de pe Mac-ul lui Alex le citește din repo, ca azi.
- **Oglinda lui `dest`**: o copie locală a datelor, pentru citit repede (secțiunea 4.3), în `.claude/agent-memory-local/` (nu intră în git).
- **Folderul de date de azi** devine arhivă de doar citit în ziua trecerii: `destinatie-pana-la-AAAA-LL-ZZ/`.

**Câștig secundar:** folderul de azi încă nu e migrat la v3 (pașii sunt în `luni/*.json → pasi[]`). Nu mai trecem prin formatul v3 pe disc: migrarea duce pașii direct în `lucruri/`, o singură dată.

---

## 2. Aplicația de Mac: rămâne aceasta

**Da, e aceeași aplicație** (`apps/destinatie/`): același proiect, aceleași ecrane, același design, aceleași taste, aceeași livrare prin `instaleaza.sh`. Se schimbă doar stratul care citește și scrie datele.

| Ce se rescrie | Cum |
|---|---|
| **Citirea** (`Store.incarca`, verificarea discului la 1,5 s, `semnatura`) | ascultători Firestore: aplicația primește schimbările în câteva secunde, fără să mai verifice discul. Ce scrie un agent apare ca azi, fără refresh |
| **Scrierile** (`Scrieri.swift`, `ScrieriAcum.swift`, scrierile din `Store`: bifa, semnalele, obiceiurile, ceasul, Personal) | fiecare scriere devine un **lot** (batch): câmpurile schimbate în document plus rândul din istoric. Loturile merg și fără internet (sursa 7). Lacătul `.dest.lock`, scrierea atomică și parserul JSON propriu nu mai sunt necesare |
| **Alegerea datelor** (folderul din meniu, `DESTINATIE_DATE`) | autentificarea: Alex intră o dată cu contul lui pe fiecare device. Pentru teste și capturi rămâne folderul `date-exemplu/`, citit ca azi |

| Ce rămâne neatins |
|---|
| Toate ecranele: Acum, Unul câte unul, Obiceiuri, Destinație, Anul, Echipa, Departamentele, Personal (Pe farfurie, Sport), coșul, fișa, ceasul din bara de meniu |
| `Model.swift` (structurile rămân; Firestore le citește direct, cu `Codable`) |
| Toate calculele: ordinea ACUM, pachetul „Unul câte unul”, blocat, întârziat, punctajul zilei, progresul ariilor |
| Livrarea și repornirea singură (`Actualizare.swift`), exportul, capturile fără ecran |

**Fără internet:** Firestore ține pe Mac o copie a datelor (implicit până la 100 MB) și lucrează din ea (sursa 3). Bifele făcute offline pleacă la reconectare.

**Cum scrie aplicația, ca să nu se piardă nimic:** nu rescrie documentul întreg, ci doar câmpurile schimbate, iar jurnalul primește rânduri noi fără să le atingă pe cele vechi. Asta e exact regula „câmp cu câmp” din v3 (1.4): dacă Alex schimbă termenul pe telefon și Roxana starea pe Mac, rămân amândouă. Doar dacă doi oameni schimbă **același câmp** al aceluiași lucru, câștigă ultima scriere, iar istoricul le arată pe amândouă.

**„+ Adaugă” are nevoie de un număr nou** (`T-215`), care se dă într-o tranzacție, deci doar online. Fără internet, lucrul nou așteaptă în aplicație și primește numărul la reconectare.

---

## 3. Telefonul și regula de paritate

### 3.1 Un singur proiect, două ținte
- **Același proiect Xcode** (`Destinatie.xcodeproj`) primește o a doua țintă, iOS. Nu se face o aplicație nouă.
- **Un pachet Swift comun, `DestinatieKit`**, în `apps/destinatie/Kit/`: modelul, regulile (tot ce e azi „testat una față de alta” cu `reguli.mjs`), stratul Firestore și componentele de ecran care se potrivesc pe ambele (cardul unui pas, rândul din Acum, inelele, bara de calorii, cardul „Unul câte unul”). Ambele aplicații îl folosesc.
- **Ecranele se compun pe platformă:** aceleași componente, așezate altfel. Pe Mac, layout-ul larg de azi; pe iPhone, o coloană și file jos. Ioana desenează așezarea pe iPhone; logica e una.

### 3.2 Ce nu merge pe iPhone așa cum e azi și cum îl rezolvăm
Am căutat în cod tot ce ține doar de Mac (AppKit). Lista e scurtă:

| Pe Mac azi | Pe iPhone |
|---|---|
| Ceasul din bara de meniu (`MenuBarExtra`, `CeasBara`) | ceasul stă sus în „Unul câte unul”; mai târziu, pe ecranul blocat și în Dynamic Island (Live Activity) |
| Repornirea singură la o versiune nouă (`Actualizare.swift`) | nu e nevoie: TestFlight instalează versiunea nouă singur |
| Tastele (⌘1, ⇧⌘1, ⌘Z…) și glisarea cu trackpad-ul (`NSEvent`, `GlisareUnul`) | gesturi: glisare pe card (Gata / Nu acum / Renunț), apăsare lungă pentru meniu; „Anulează” ca buton în toast |
| Pozele din „Ce îmi face bine” (`NSImage`) | un mic adaptor în Kit, aceeași poză pe ambele |
| Deschiderea de fișiere și foldere (`NSWorkspace`: exportul în Finder, fișa) | link-uri și „Partajează”; exportul rămâne doar pe Mac |
| Ferestrele și meniurile (`WindowGroup`, `commands`) | navigare cu file jos și butoane în bara de sus |
| Textele la hover (`.help`) | apăsare lungă sau rândul de sub element |
| Capturile și cifrele fără ecran (`FaraFereastra`, `--*-cifre`) | rămân pe Mac; cifrele se mută într-un mic program din Kit, deci acoperă și telefonul (3.4) |
| Echipa și fișa agentului (citesc repo-ul) | pe telefon, din `config/echipa`; fișele, mai târziu, ca o copie scrisă de `dest` |
| Pagina Destinație, „Orizontul” (`ObiectiveView`): o planșă desenată pe `Canvas`, 1440 × 848, scalată cu fereastra | vezi mai jos: pe telefon, în portret, aceeași planșă nu se poate doar micșora |

### 3.3 Primul set de ecrane pe telefon (ales de Alex, 24.12)
Alex: „Ce-mi doresc imediat în v1 aplicație este: 1. Ședința de dimineață 2. Focus mode 3. Obiceiuri 4. Destinație”. În ordinea lui, care e și ordinea filelor de jos pe telefon:

1. **Ședința de dimineață:** agenda ultimei rulări (azi panoul din stânga al ecranului Acum), cu secțiunile ei. Un rând legat de un pas (`{d37}`, `{T-111}`) se atinge și deschide cardul acelui pas în Focus mode; un rând legat de un obicei (`{o1}`) duce la Obiceiuri.
2. **Focus mode** („Unul câte unul”): cardurile, Gata / Nu acum / Renunț / Am decis, ceasul, comutatorul Profesional / Personal / Toate și filtrul pe departament.
3. **Obiceiuri:** bifa zilei, ritmul pe 7 zile.
4. **Destinație:** viziunea și obiectivele („Orizontul”), cu forma de telefon de mai jos.

**Ies din v1 pe telefon:** lista Acum și Personal (Pe farfurie, Sport). Rămân pe Mac și intră în datoria de paritate.

**Cum merge Focus mode fără ecranul Acum.** Pachetul din Focus mode nu depinde de ecranul Acum, ci de **calculul** din spatele lui: lista ACUM (toți pașii lunii, în ordine, cu benzile) se calculează în Kit, iar pachetul = ce are bifă în ACUM (`areCasuta`), pe categoria aleasă, fără ce ai pus „Nu acum” azi (`Store.pachet`, același în `cli/acum.mjs`, comparat de `unul.test.mjs`). Filtrele lui sunt proprii (comutatorul și departamentul), nu cele ale listei. Pe telefon se folosește exact același calcul; lipsește doar lista, nu pachetul. Ce făceai din listă se face din card: bifa = Gata, Drop = Renunț, iar „Nu acum” scoate cardul pentru azi. „+1 săpt” (amânarea cu o săptămână) și „+ Adaugă” stăteau în listă; pe telefon și iPad intră în v1 ca butoane mici: „+” în bara de sus a ședinței și „+1 săpt” în meniul cardului din Focus mode (D-149, Alex, 25.12: „Da, le punem”). Legătura cu ședința: un rând din agendă deschide pachetul pe cardul lui; altfel pachetul începe, ca pe Mac, cu ce e mai important.

**Destinație pe telefon: ce se schimbă la „Orizontul”.** Pe Mac, pagina e o planșă de 1440 × 848, desenată pe `Canvas`: peisajul, plăcile viziunii legate prin linii de cotă de vârfuri și obiectivele jos, pe drum. Desenul se scalează cu fereastra, iar textul cu cel mai mic factor, dar nu sub 0,85. Pe un iPhone în portret (~390 pt lățime), planșa întreagă ar ieși la ~0,27 din mărime: peisajul ar fi o fâșie de ~230 pt sus, iar plăcile și obiectivele, cu textul ținut la 0,85, ar ieși din ecran sau s-ar suprapune. Deci pe telefon, **aceleași date și același desen, compuse vertical**:
- **Sus, peisajul ca bandă:** același `Canvas` (aceleași linii, aceeași lumină a zorilor), desenat doar pe o fereastră din planșă, decupată în jurul vârfului din mijloc, pe toată lățimea ecranului, cam 1/3 din înălțime. Cerul trece sub bara de sus, ca pe Mac.
- **Dedesubt, viziunea:** cele trei plăci una sub alta, în ordinea din date. Fiecare are un semn mic (punctul de cotă) care o leagă de vârful ei din bandă: stânga, mijloc, dreapta.
- **Jos, obiectivele:** cardurile, unul sub altul, pe „drumul” care coboară din bandă, cu „Cum îl recunosc” la vedere.
- Pagina se derulează; banda poate rămâne fixă sus și se micșorează la derulare.
- Intrarea animată (zorii în 2,4 s), Reduce Motion și Reduce Transparency rămân, cu aceleași reguli.
- **În Kit:** datele (`obiective_noi`), desenul peisajului (`ScenaOrizont`) și placa, cardul obiectivului. Pe Mac se compun ca azi (`OrizontLayout`), pe telefon cu o compunere nouă, verticală. Nicio regulă nu se dublează.

**Ce face Ioana:** (1) decupajul benzii (ce parte din planșă, ce înălțime, cum arată pe iPhone SE și pe Pro Max); (2) cum se leagă vizual plăcile de vârfuri când nu mai stau lângă ele; (3) cardul obiectivului pe lățimea telefonului și comportamentul la derulare; (4) intrarea animată pe telefon; (5) dacă pe telefon ținut orizontal arătăm planșa întreagă de pe Mac (recomand da, e gratuită: aceeași compunere ca pe Mac). Livrează în același document cu forma de Mac, după regula de paritate.

**Mai târziu** (după primele două săptămâni de folosire, cu Alex): lista Acum, Personal, Departamentele, coșul, Anul, fișa lucrului. **Rămân doar pe Mac** (lista se schimbă doar cu „da”-ul lui Alex): exportul „Cum mă organizez”, capturile, organigrama Echipa.

**Datoria de paritate:** ce e azi pe Mac și nu e încă pe telefon stă într-un tabel, `apps/destinatie/paritate.md` (funcționalitate × Mac × iPhone × data). Tabelul nu are voie să crească: tot ce e nou intră din prima pe ambele.

### 3.4 Regula de paritate, ca regulă de lucru (pentru Mike și Ioana)
1. **O specificație, două ecrane.** Orice funcționalitate nouă sau schimbată are o singură specificație, cu o secțiune „Pe Mac” și una „Pe iPhone”. Ioana desenează ambele așezări în același document.
2. **Logica stă o singură dată, în Kit.** Nicio regulă (ordine, filtru, calcul) nu se scrie într-un ecran. Dacă o regulă există și în `reguli.mjs`, testul de paritate o compară cu Kit-ul.
3. **Livrat înseamnă livrat pe amândouă.** Mike nu raportează „gata” până nu merge pe Mac și pe iPhone: build-ul ambelor ținte trece, testele trec, iar Ioana confirmă câte o captură pe fiecare (Mac din `--captura`, iPhone din Simulator).
4. **Excepțiile se scriu, nu se presupun.** Dacă ceva n-are sens pe una dintre platforme, intră în lista „doar pe Mac” sau „doar pe iPhone” din `paritate.md`, cu motivul, și Alex dă „da”.
5. **Testele de paritate existente se extind.** Azi, `cli/teste` compară `reguli.mjs` cu aplicația de Mac prin `--acum-cifre`, `--pachet-cifre`, `--facute-cifre` și celelalte. Comparația se mută pe un mic program din Kit (`destinatie-cifre`), fără ecran. Cum iPhone-ul folosește același Kit, aceeași comparație îl acoperă și pe el. Se adaugă testele regulilor de acces (secțiunea 5), rulate pe emulatorul Firebase.

Regula intră în `docs/procese/` (un proces nou, „paritate-mac-iphone.md”) și în definițiile lui Mike și Ioana (aprobată, D-147).

---

## 4. Agenții: Tudor, ședința de dimineață, Mike, sesiunea de sănătate

### 4.1 Răspunsul la întrebarea lui Alex
**„Îmi vei putea face update ca acum?”** Da. Agenții scriu tot cu `dest`, aceleași comenzi (`dest nou`, `dest inchide`, `dest nota`…). Diferența e în bine: ce scrie un agent apare pe telefon în câteva secunde, oriunde ar fi Alex, nu doar pe Mac.

**„Îți vei putea lua date direct de acolo la fel de ușor?”** Da. `dest acum`, `dest lista`, `dest pachet`, `dest facute` citesc din Firestore ce ai bifat pe telefon, inclusiv aseară. Ședința de dimineață vede ce ai făcut fără să-i spui.

### 4.2 Cum se leagă `dest` de Firestore
- `dest` folosește **Firebase Admin SDK** (pentru Node.js) cu o **cheie de serviciu** (un fișier JSON). Cheia trece pe lângă regulile de acces din aplicație (sursa 6), deci o păzim ca pe o parolă.
- **Unde stă cheia:** `~/.config/destinatie/cheie-agenti.json`, cu drepturi doar pentru utilizatorul lui Alex (`chmod 600`). **Nu în repo, nu în `.claude/`, nu în iCloud, nu în copia zilnică.** `scripts/dest` o găsește prin `GOOGLE_APPLICATION_CREDENTIALS`. Verificarea de dinainte de push (`verifica-public.sh`) blochează deja orice cheie privată.
- **Ce poate cheia:** doar citire și scriere în Firestore (rolul „Cloud Datastore User”), nimic altceva din contul Google.
- **Dacă se pierde sau scapă:** Alex o șterge din consola Firebase și generează alta, cu Mike lângă, în 5 minute. Nu păstrăm copii.
- **Scrierile lui `dest`** se fac în **tranzacții** (citește, verifică `versiune`, scrie, adaugă rândul în istoric). Lacătul pe folder dispare; Firestore face ordinea.

### 4.3 Citirea rapidă: oglinda locală
Ca agenții să nu citească toată baza de date la fiecare comandă, `dest` ține o **oglindă locală** în `.claude/agent-memory-local/destinatie-oglinda/` și, la fiecare comandă, cere doar ce s-a schimbat de la ultima citire (după `actualizat`; nu se șterge nimic, deci nu se pierde nicio schimbare). Oglinda are aceeași formă ca folderul de azi, deci un agent care citește un fișier găsește ce găsea și ieri. **Se scrie doar prin `dest`**; oglinda nu e sursă, se poate șterge oricând.

### 4.4 Ce scriau agenții de mână și acum trece prin `dest`
Azi, câțiva agenți scriu direct fișiere JSON. După trecere, scriu prin `dest`, care validează înainte:

| Cine | Azi | După trecere |
|---|---|---|
| Ședința de dimineață (Tudor) | `azi.json`, `luni/*.json`, `semnale.json`, `sedinte/*.md` | `dest zi --din <fisier.json>`, `dest sedinta --din <fisier.md>`, `dest semnal …`; pașii, cu comenzile de azi |
| Simona | `nutritie/zile/*.json` | `dest pune nutritie-zi --din <fisier.json>` |
| Vlad | `sala/antrenamente.json` | `dest pune sala --din <fisier.json>` (un antrenament nou = un document) |
| Ședința (board-urile) | `externe/*.json` prin `importa-board.mjs` | același script, care scrie prin `dest` |

Agenții compun în continuare JSON ca azi; doar ultimul pas, „salvează”, trece prin `dest`. Definițiile lui Vlad, Simona și procesul ședinței se actualizează în ziua trecerii.

### 4.5 Unde merg agenții
| Unde | Merge? |
|---|---|
| **Claude Code pe Mac-ul lui Alex** | da, ca azi |
| **Antigravity** | da, identic: același Mac, același `dest`, aceeași cheie. Regula „un task, o aplicație odată” rămâne, dar riscul de suprascriere scade: tranzacțiile nu lasă două scrieri să se calce |
| **Rutinele programate din aplicația Claude** (ședința de la 7:30, copia de la 21:30) | da: rulează pe Mac-ul lui Alex, cu cheia de acolo |
| **Rutinele din cloud** (GitHub, sesiuni la distanță) | nu acum. Ar cere cheia ca secret în cloud și ar putea citi partea personală. Le reluăm doar cu o cheie separată, limitată la spațiul echipei, și doar dacă apare nevoia |
| **Fără internet** | `dest` nu scrie și spune clar asta; citirea merge din oglindă. Aplicația merge oricum |

---

## 5. Accesul Roxanei și partea personală

### 5.1 Regulile de acces
- **Conturi:** Firebase Authentication, cu email și parolă, pe planul gratuit (limitele: sursa 16). Alex și Roxana intră o dată pe fiecare device. Adresele de email nu apar în repo.
- **Roluri:** fiecare cont primește un rol, `alex` sau `echipa`, pus de Mike cu Admin SDK (sursa 13). Un cont fără rol nu vede nimic, chiar dacă cineva își face singur cont.
- **Regulile**, pe scurt (fișierul complet îl scrie Mike, cu teste):

```
spatii/echipa/<colecție>/<document>
  citește, creează:   rol alex sau echipa
  modifică:           rol alex sau echipa; nu în istoric; nu cu sensibil = true
  șterge:             nimeni
spatii/alex/<colecție>/<document>
  citește, creează:   doar rol alex
  modifică:           doar rol alex; nu în istoric
  șterge:             nimeni
```

Ce înseamnă în practică:
- Partea personală, de sănătate, coaching-ul 1:1, direcția, lunile și agenda ședinței **nu pleacă niciodată de la server spre contul Roxanei**. Serverul refuză, nu aplicația.
- Un lucru marcat `sensibil` nu poate fi scris în spațiul echipei (echivalentul refuzului și al hook-ului din v3, 1.4, dar impus de server).
- Nimeni nu șterge nimic (D-111); istoricul nu se poate rescrie.
- **Ce vede și ce face Roxana** rămâne cum era în v3 (decizia 2): tot ce e business; adaugă, scrie în jurnal, schimbă starea, închide.

### 5.2 Același proiect cu reguli sau două proiecte?

| | **Un proiect, două spații** | **Două proiecte Firebase (echipă / Alex)** |
|---|---|---|
| Separarea | prin regulile de acces, impuse de server, testate automat | fizică: Roxana nu are cont în proiectul lui Alex |
| Riscul | o regulă greșită ar putea expune ceva; îl acoperă testele de reguli, la fiecare livrare | aproape zero la acces |
| Aplicația | o conexiune, un cont | două conexiuni; Alex intră de două ori pe fiecare device |
| Agenții | o cheie | două chei de păzit |
| Legăturile (un rând din ședință care trimite la un pas de business) | simple, aceeași bază de date | trec dintr-un proiect în altul, mai mult cod |
| Cost | o cotă gratuită | două cote gratuite (mai mult loc) |

**Recomand un proiect cu două spații.** Regulile sunt scurte (două blocuri), iar testele lor rulează la fiecare livrare, alături de testele de paritate. Dacă Alex vrea separare fizică, varianta cu două proiecte merge, cu cost de cod și o autentificare în plus.

### 5.3 Unde stau datele și ce înseamnă că stau la Google
- **Regiunea:** recomand **`eur3`**, multi-regiunea Europa: datele se scriu în Belgia și Olanda, cu o a treia copie de control în Finlanda (sursa 4). Alternativa într-o singură țară: Frankfurt (`europe-west3`). **Regiunea nu se mai poate schimba după creare.**
- **Ce înseamnă juridic:** pentru datele din Firebase, Alex e „operatorul”, iar Google e „persoana împuternicită” (procesatorul), care le prelucrează în numele lui, după termenii de prelucrare a datelor Firebase (sursa 10). Google nu folosește datele din Firestore pentru alte scopuri, dar ele stau fizic pe serverele lui.
- **Spus cinstit:** azi, partea personală (sănătate, coaching 1:1, cifra din destinație) stă doar pe Mac-ul lui Alex. După trecere, stă și la Google, în UE, criptată, accesibilă doar contului lui Alex și cheii agenților. E alegerea făcută prin D-145: fără asta, telefonul n-ar avea datele.
- **Ce nu urcă niciodată:** cifra din obiective rămâne în notele private ale lui Tudor (`agent-memory-local/tudor/`), ca azi, nu în Firestore. Detaliile clienților (Ana) rămân și ele locale.

---

## 6. Istoricul și copia de siguranță

### 6.1 Istoricul (în locul lui git)
Git ne dădea „cine a schimbat ce și când” pe fiecare lucru. Îl refacem așa:
- **Colecția `istoric`**, în fiecare spațiu: la fiecare scriere, aplicația sau `dest` adaugă, în același lot sau în aceeași tranzacție, un document: `lucru`, `cine` (alex, roxana, tudor, ana…), `cand`, `ce` („stare: în lucru → gata”), `inainte` și `dupa` (doar câmpurile schimbate), `de_unde` (mac, iphone, dest).
- **Nu se poate rescrie:** regulile permit doar adăugare.
- **Jurnalul lucrului rămâne** (câmpul `jurnal` din v3): e partea scrisă de oameni („am vorbit cu clientul”). Istoricul e partea tehnică.
- **„Ce s-a întâmplat cu T-214?”** → `dest istoric T-214`, iar pe Mac, în fișa lucrului.
- **Câștig față de azi:** `azi.json` se rescria zilnic; acum fiecare zi are documentul ei, deci rămâne și istoricul zilelor.

### 6.2 Copia de siguranță
Copia zilnică în iCloud există deja (`scripts/copie-destinatie.sh`, commit d28e3ab: rulată la ~21:30, păstrează 60 de zile și apoi prima copie din fiecare lună, pentru totdeauna). Se adaptează cu un singur pas:
1. **Pasul nou, la început:** `dest export --in <folder temporar>` scrie tot ce e în Firestore (ambele spații, inclusiv istoricul) **în aceeași formă de foldere ca azi**.
2. Restul scriptului rămâne: arhiva, verificarea fișier cu fișier, iCloud, păstrarea, alarma dacă datele scad brusc.
3. **Restaurarea:** `dest importa-copie <zip>` pune o copie înapoi într-un proiect gol (sau de probă). Mike o încearcă o dată, la probă, pe un proiect de test.

**Copiile automate ale Google** (backup programat, până la 14 săptămâni) cer planul plătit Blaze (sursa 8). Copia noastră din iCloud le ține locul și e gratuită; vezi decizia 2.

---

## 7. Pașii, în ordine

Calendarul: 28.12 e luni; 28–31.12 sunt zilele de liniște ale lui Alex, deci în ele nu cer nimic de la el. Mike poate lucra fără proiectul real, pe **emulatorul Firebase** (rulează local, fără cont).

| # | Pasul | Cine | Când | Gata când… |
|---|---|---|---|---|
| 1 | Alex răspunde la cele 4 decizii | Alex | **gata pe 24.12** (D-147) | deciziile sunt în `docs/decizii.md` (Tudor) |
| 2 | `dest` pe Firestore, pe emulator: tranzacțiile, contorul, istoricul, oglinda, `dest pune`, `dest zi`, `dest sedinta`, `dest export`, `dest importa-copie`; regulile de acces și testele lor | Mike | 28.12–05.01 | `node --test` trece pe emulator, inclusiv: rolul echipa nu citește nimic din `spatii/alex`, nimeni nu șterge, istoricul nu se rescrie |
| 3 | Migrarea: folderul de azi (cu `pasi[]`) direct în Firestore, plus importul Planning și Health din v3, secțiunea 3 | Mike | 29.12–05.01 | pe emulator: `dest export` după import dă înapoi datele de azi; `dest verifica` = 0 erori |
| 4 | Alex creează proiectul Firebase (`eur3`, planul Spark), contul lui, cheia agenților; se înscrie în Apple Developer Program | Alex, cu Mike lângă, 30 de minute | marți 05.01 | proiectul există; cheia e în `~/.config/destinatie/`; înscrierea e trimisă (aprobarea poate dura 1–2 zile) |
| 5 | `DestinatieKit`: modelul, regulile, stratul Firestore și componentele comune scoase din aplicație; aplicația de Mac lucrează prin Kit, ecranele neschimbate | Mike | 04.01–12.01 | capturile pe `date-exemplu/` ies identice cu cele de azi; toate testele de paritate trec pe `destinatie-cifre` |
| 6 | Design: setul 1 pe iPhone, în ordinea lui Alex (Ședința, Focus mode, Obiceiuri, Destinație), cu „Orizontul” compus vertical (3.3); `paritate.md` cu datoria de azi (lista Acum, Personal și restul) | Ioana | 04.01–11.01 | randările pe iPhone SE și Pro Max confirmate de Ioana și văzute de Alex |
| 7 | Proba: aplicația de Mac și `dest` pe proiectul real, pe o copie a datelor; Alex lucrează în paralel; folderul rămâne sursa | Mike, Tudor | miercuri 13.01–vineri 15.01 | Alex nu observă nicio diferență în aplicație, în afară de viteză; ședința rulează pe Firestore |
| 8 | **Trecerea**: import final, folderul devine arhivă, procesele aplicate în aceeași sesiune (ședința, sesiunea de sănătate, `CLAUDE.md`, „Inițiativă”, D-074, D-091, D-109, D-110, `trello.md`), Planning și Health doar de citit | Tudor + Mike | **luni 18.01.2027, dimineața** | pe Planning nu se mai scrie nimic; agenții scriu doar prin `dest` |
| 9 | Roxana: contul cu rolul echipa, aplicația semnată pe Mac-ul ei, 30 de minute împreună | Alex + Roxana, Mike pregătește | joi 21.01 | Roxana mută și închide un lucru, Alex îl vede pe telefon și pe Mac |
| 10 | Construcția setului 1 pe iPhone: cele 4 file, rândurile din ședință care deschid cardul în Focus mode, banda „Orizontul” din același `ScenaOrizont` | Mike | 11.01–22.01 | build-ul ambelor ținte trece; `--pachet-cifre` dă același pachet pe Mac și pe telefon; capturile din Simulator confirmate de Ioana |
| 11 | Telefonul în mâna lui Alex, prin TestFlight | Alex | luni 25.01 | Alex citește ședința și închide un card în Focus mode pe telefon, apoi îl vede închis pe Mac |
| 12 | Planning și Health închise (nu șterse) | Alex | luni 01.02 | – |
| 13 | Review: de câte ori s-a întors cineva în Trello, câte conflicte, cât din cota gratuită, ce lipsește pe telefon; ce intră mai departe pe telefon (lista Acum, Personal…) | Radu + Elena, cu Alex | luni 22.02 | 4 cifre și o recomandare |

**Mai e realist 11.01?** Nu, spus cinstit. v3 avea 11.01 pentru o mutare mai mică (git, fără rescrierea stratului de date, fără telefon). Acum se rescriu `dest` și stratul de date al aplicației, iar proiectul real poate exista abia după zilele de liniște. Pe 11.01 am putea trece doar fără probă, ceea ce nu recomand: e exact datele de zi cu zi ale lui Alex. **Propun luni 18.01 pentru date și Mac, joi 21.01 pentru Roxana și luni 25.01 pentru telefon.** Dacă proba arată o lipsă, trecerea se amână cu o săptămână (25.01), nu mai mult, iar telefonul vine după ea.

---

## 8. Costuri

| Ce | Cost | De ce ajunge |
|---|---|---|
| **Firebase, planul gratuit Spark** | 0, fără card | cota pe zi: 50.000 de citiri, 20.000 de scrieri, 1 GiB stocat (sursa 1) |
| **Apple Developer Program** | 99 USD pe an | vezi mai jos |
| **Total** | **99 USD pe an** | |

**Volumul nostru, estimat** (datele de azi: ~110 pași pe lună, o ședință pe zi, ~3,5 MB cu tot cu poze):
- **Stocare:** sub 20 MB după un an, din 1 GiB.
- **Scrieri:** câteva sute pe zi (fiecare schimbare = documentul + rândul din istoric), din 20.000.
- **Citiri:** aici e singura cotă de urmărit. Un ascultător plătește o citire pentru fiecare document la prima încărcare și la fiecare schimbare; după mai mult de 30 de minute fără conexiune, plătește din nou tot (sursa 5). De aceea: aplicația ascultă doar **ce e deschis și ce s-a închis în ultimele 60 de zile** (~400 de documente), restul la cerere (coșul, istoricul), iar `dest` citește doar schimbările (oglinda, 4.3). Estimez **10.000–15.000 de citiri pe zi** din 50.000 (repornirile Mac-ului la fiecare livrare a lui Mike, telefonul, Roxana, ședința și copia de seară).
- **Riscul:** dacă o zi trece de cotă, Firestore refuză până la resetare, care se face la miezul nopții ora Pacificului, adică **la 10:00 ora României**. Ședința de la 7:30 ar merge doar din copia locală. Mike pune cifra zilnică în raportul ședinței; dacă trece de 60% două zile la rând, trecem pe Blaze (5 minute, cu card), unde cota gratuită rămâne inclusă (sursa 2).

**Contul Apple Developer** (99 USD pe an, sursa 12) e necesar pentru că:
- fără el, o aplicație pusă pe iPhone din Xcode expiră după **7 zile** și trebuie reinstalată (sursa 11);
- **TestFlight** (instalare și actualizări pe telefon fără cablu) vine doar cu el;
- aplicația de pe Mac-ul Roxanei se instalează fără avertismente doar semnată (decizia 4 din v3, acum necesară).

**Firebase Blaze** (plătești doar ce depășește cota gratuită) ar costa, la volumul nostru, aproape zero, dar cere card și nu are plafon de cheltuieli, doar alerte. Îl țin în rezervă.

---

## 9. Decizii pentru Alex (4): aprobate pe 2026-12-24 (D-147)
Alex: „Da, la decizii, cu mențiunea de mai sus” (mențiunea = setul 1 pe telefon, 3.3).


1. **Un singur proiect Firebase, cu două spații: echipa (tu, Roxana, agenții) și al tău (personal, sănătate, coaching 1:1, direcția, lunile, ședințele)?** **Aprobat.** *Recomand da.* Serverul refuză contului Roxanei tot ce e în spațiul tău, iar regulile se testează automat la fiecare livrare. Alternativa, două proiecte, separă fizic, dar cere două autentificări pe fiecare device și mai mult cod.
2. **Regiunea `eur3` (Belgia și Olanda) și planul gratuit Spark, fără card?** **Aprobat.** *Recomand da.* Pozele din „Ce îmi face bine” intră micșorate în baza de date (spațiul de fișiere Google cere planul plătit, sursa 9), iar copia de siguranță rămâne cea zilnică din iCloud. Trecem pe Blaze doar dacă apropiem cota de citiri. Regiunea nu se mai poate schimba după creare.
3. **Contul Apple Developer, 99 USD pe an, pe numele tău?** **Aprobat.** *Recomand da*, cu înscrierea pe 05.01. Fără el, aplicația de pe telefon expiră la 7 zile, iar Roxana primește avertismente la fiecare versiune nouă.
4. **Datele noi: trecerea luni 18.01 (proba 13–15.01), Roxana joi 21.01, telefonul luni 25.01, cu setul 1 ales de tine: Ședința de dimineață, Focus mode, Obiceiuri, Destinație?** *Recomand da.* 11.01 ar însemna trecerea fără probă, pe datele tale de zi cu zi. **Aprobat**, cu setul 1 în ordinea ta.

---

**Întrebare nouă (24.12), pentru setul 1:** pe telefon, fără lista Acum, nu mai există „+ Adaugă” (un lucru nou notat din mers) și nici „+1 săpt”. *Recomand* să le punem pe amândouă în v1, ca butoane mici: „+” în bara de sus a ședinței și „+1 săpt” în meniul cardului din Focus mode. Sunt scrieri care există deja în Kit, deci costul e mic. Dacă Alex spune nu, intră în datoria de paritate. **Răspuns (25.12, D-149):** Alex: „Da, le punem.” Intră în v1, pe telefon și pe iPad.

## Surse
Toate citite pe 2026-12-24.
1. Firebase, „Cloud Firestore: Usage and limits”: cota gratuită (1 GiB, 50.000 citiri, 20.000 scrieri, 20.000 ștergeri pe zi, 10 GiB transfer pe lună), document de cel mult 1 MiB, resetare zilnică la miezul nopții ora Pacificului. https://firebase.google.com/docs/firestore/quotas
2. Firebase, „Pricing”: Spark și Blaze; Blaze include cota gratuită din Spark. https://firebase.google.com/pricing
3. Firebase, „Access data offline”: pe platformele Apple, lucrul offline e pornit implicit, cu o copie locală de până la 100 MB; la reconectare, pentru același document câștigă ultima scriere. https://firebase.google.com/docs/firestore/manage-data/enable-offline
4. Firebase, „Cloud Firestore locations”: `eur3` (Belgia, Olanda, martor în Finlanda) și regiunile din UE; regiunea nu se schimbă după creare. https://firebase.google.com/docs/firestore/locations
5. Firebase, „Understand Cloud Firestore billing”: ascultătorii plătesc o citire pe document adăugat sau schimbat; după peste 30 de minute deconectat, se plătește ca o interogare nouă. https://firebase.google.com/docs/firestore/pricing
6. Firebase, „Get started with Cloud Firestore Security Rules”: bibliotecile de server trec pe lângă reguli și se securizează prin IAM. https://firebase.google.com/docs/firestore/security/get-started
7. Firebase, „Transactions and batched writes”: tranzacțiile eșuează offline; loturile de scrieri merg și offline. https://firebase.google.com/docs/firestore/manage-data/transactions
8. Firebase, „Back up and restore data”: copiile programate cer planul Blaze, cu păstrare de până la 14 săptămâni. https://firebase.google.com/docs/firestore/backups
9. Firebase, „FAQs about changes to Cloud Storage for Firebase”: un spațiu de fișiere nou cere planul Blaze; cele vechi, de la 03.02.2026. https://firebase.google.com/docs/storage/faqs-storage-changes-announced-sept-2024
10. Firebase, „Privacy and Security in Firebase”: clientul e de regulă operatorul, Google e procesatorul, după termenii de prelucrare a datelor. https://firebase.google.com/support/privacy
11. Apple Developer, „Choosing a Membership”: fără program, profilurile de pe device expiră după 7 zile, cel mult 3 device-uri. https://developer.apple.com/support/compare-memberships/
12. Apple Developer, „Apple Developer Program”: 99 USD pe an, include TestFlight. https://developer.apple.com/programs/
13. Firebase, „Control access with custom claims”: rolurile se pun doar de pe server, cu Admin SDK; ajung în aplicație la următorul token. https://firebase.google.com/docs/auth/admin/custom-claims
14. Firebase, „Add Firebase to your Apple project”: iOS 15+, macOS 11+, prin Swift Package Manager; pe macOS cere capabilitatea Keychain Sharing, care se adaugă la semnarea aplicației. https://firebase.google.com/docs/ios/setup
15. Firebase, „Admin SDK setup”: cheia de serviciu prin `GOOGLE_APPLICATION_CREDENTIALS`; cheia se păstrează în siguranță, iar una scăpată poate da acces larg. https://firebase.google.com/docs/admin/setup
16. Firebase, „Authentication limits”: limitele de creare de conturi și emailuri pe planul gratuit. https://firebase.google.com/docs/auth/limits
17. Interne: D-111, D-140, D-141, D-142, D-145; [destinatie-v3-in-loc-de-trello.md](destinatie-v3-in-loc-de-trello.md); `apps/destinatie/README.md`; `apps/destinatie/cli/` (`dest.mjs`, `date.mjs`, `reguli.mjs`, `teste/`); `scripts/copie-destinatie.sh`.
