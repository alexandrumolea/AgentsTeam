# Destinație (aplicație de Mac)

O aplicație SwiftUI pentru macOS 26+ care arată, dintr-o privire, unde vrea să ajungă Alex și dacă ziua de azi îl duce acolo. Se deschide pe **Acum** (D-126: ședința de dimineață și toți pașii lunii, în ordine, cu filtre, bifă și coș) și **Obiceiuri**; apoi **Destinație** (fraza, cele 2 inele, cele 8 arii), **Anul** (13 luni, fiecare se umple; clic pe luna curentă duce în Acum), **Departamente** (D-152: obiectivul și principiile de lucru ale fiecărui departament; planul și oamenii, la cerere) și **Echipa** (organigrama, D-109: Alex, Tudor, departamentele, cu livrările fiecărui agent). Structura: `team/radu/documente/aplicatie-destinatie-v0.md`, decizia D-105.

Codul de aici are doar **date de exemplu fictive** (`date-exemplu/`). Datele reale stau local, în `.claude/agent-memory-local/destinatie/`, care nu intră în git.

## Livrarea (o singură comandă)

```sh
apps/destinatie/instaleaza.sh            # sau: instaleaza.sh inainte-de-ceva (eticheta merge în numele din arhivă)
```

Scriptul face build Release cu versiunea = data și ora (`CFBundleVersion` `AAAAMMZZHHMMSS`), mută bundle-ul instalat în `arhiva/` (`Destinatie-AAAA-LL-ZZ-HHMMSS-v<versiunea veche>.app`) și pune bundle-ul nou pe calea fixă: `.claude/agent-memory-local/tudor/aplicatie-destinatie/v1/Destinatie.app`. Copia nouă se pregătește lângă calea fixă și se mută dintr-o bucată, deci aplicația nu vede niciodată un bundle pe jumătate.

**Unde stă de fapt** (2026-12-26): aplicația e în `~/Applications/Destinatie.app`, iar pe calea fixă e o legătură către ea. Spotlight nu caută în foldere ascunse (`.claude`), așa că Alex deschidea fără să știe un build vechi din `apps/destinatie/build/`. Din același motiv, `apps/destinatie/build` e o legătură către `build.noindex/`, pe care Spotlight îl sare. Pe un Mac nou: `mkdir build.noindex && ln -s build.noindex build`, apoi legătura de pe calea fixă.

**Aplicația pornită de pe calea fixă se repornește singură** (`Actualizare.swift`): la 2 secunde citește versiunea din Info.plist-ul de pe calea fixă și, dacă e alta decât a ei:

- **repornește direct** dacă nu e în prim-plan sau n-a fost atinsă de 20 de secunde;
- **așteaptă** cât Alex lucrează în ea, cât e deschis un toast cu „Anulează”, cât se scrie un text („+ Adaugă”) sau e deschisă o foaie. Între timp arată toast-ul **„Versiune nouă · Repornește”** (clic = repornește acum);
- după repornire revine pe același ecran (inclusiv departamentul ales), cu același filtru ACUM și aceeași poziție a ferestrei. În fundal, repornirea nu fură focusul.

Nu se pierde nimic: scrierile aplicației sunt atomice și sincrone, iar verificarea rulează pe același fir, deci nu repornește niciodată în mijlocul unei scrieri. Se pierde doar lista ⌘Z a sesiunii (anulările mai vechi de toast-ul de 6 s).

Un build pornit din `apps/destinatie/build/` (sau din Xcode) nu urmărește nimic. Proba, pe o copie: `DESTINATIE_INSTALAT=<folder>/Destinatie.app DESTINATIE_BUILD=<folder>/build ./instaleaza.sh`, apoi aplicația pornită de acolo cu `DESTINATIE_PROBA=actualizare` (sau `actualizare-toast`), `DESTINATIE_JURNAL=<fișier>` și `DESTINATIE_DATE=<copia datelor>`; a doua instalare o repornește, iar jurnalul arată ce a reluat. Regula repornirii e testată în `cli/teste/actualizare.test.mjs`.

**Datele nu cer repornire:** ce scriu ședința, `dest` sau agenții apare singur în 1,5 secunde (vezi „Unde caută datele”).

## Cum se construiește (pentru lucru, fără instalare)

```sh
cd apps/destinatie
xcodebuild -project Destinatie.xcodeproj -scheme Destinatie -configuration Release \
  -derivedDataPath build build
open build/Build/Products/Release/Destinatie.app
```

Iconița (sigla C · Vasul, Ioana, aleasă de Alex pe 2026-12-03) stă în `Destinatie/Assets.xcassets/AppIcon.appiconset`. Fișierele @2x se numesc `-2x.png`, pentru că verificarea de dinainte de push ar lua numele clasic al mărimii duble drept adresă de email (numele cu „@” urmat de „2x.png”).

Sau deschide `Destinatie.xcodeproj` în Xcode și apasă Run. Aplicația nu e în sandbox (e doar pentru Mac-ul lui Alex, nu merge în App Store), deci citește direct folderul de date.

## Unde caută datele

1. folderul ales din meniu: **Fișier → Alege folderul de date…** (se ține minte);
2. variabila `DESTINATIE_DATE=<folder>`;
3. implicit: `~/My Website/.claude/agent-memory-local/destinatie/`.

Pentru o probă: `DESTINATIE_DATE=$PWD/date-exemplu open build/Build/Products/Release/Destinatie.app`.

Aplicația verifică discul la 1,5 secunde și se reîncarcă singură când se schimbă un fișier. Ce scriu agenții apare fără refresh. **Fișier → Reîncarcă datele** (⌘R) forțează reîncărcarea.

Taste (D-126): ⌘1 = Acum (și Esc), ⇧⌘1 = Focus mode („Unul câte unul”, I-041; buton propriu în bara de sus, după Acum), ⌘2 = Obiceiuri, ⌘3 = Destinație, ⌘4 = Anul, ⌘5 = Departamente (și ⇧⌘6, scurtătura veche; acolo ↑ ↓ schimbă departamentul, → / ← deschide / închide „Planul și oamenii”), ⌘6 = Echipa, ⌘7 = Personal, ⌘B = Coșul (Esc îl închide), ⌘Z = anulează ultima bifă din Acum.

## Fișierele

```
destinatie/
  destinatie.json     fraza, direcția (opțional), termenul, cele 8 arii (R1–R4, P1–P4) și obiective_noi (pagina ⌘3, opțional)
  an.json             cele 13 luni, câte un rezultat pe fiecare fir
  luni/AAAA-LL.json   luna în detaliu: rezultatul final, săptămânile, pașii
  azi.json            ziua: rândurile din ședința de dimineață
  semnale.json        semnalele lui Tudor
  castiguri.json      câștigurile
  departamente.json   departamentele: obiectivul, principiile de lucru, planul pe luni, pașii lui Alex pe departament; modulul Personal (opțional)
  externe/            board-urile Trello citite (WISE, Health) și planul de social media (social.json): instantanee scrise de cli/importa-board.mjs (opțional)
  sedinte/AAAA-LL-ZZ-HHMM.md   agenda fiecărei rulări a ședinței (D-126), în panoul din stânga al ecranului Acum (opțional)
  obiceiuri/AAAA-LL.json       bifele obiceiurilor pe zile și pauzele (le scrie aplicația; D-126, opțional)
  timp/AAAA-LL.json            sesiunile ceasului din „Unul câte unul” (le scrie aplicația; I-041, opțional)
  nutritie/zile/AAAA-LL-ZZ.json   alimentația unei zile (Simona; doar citit, opțional), în Personal: „Pe farfurie”
  nutritie/alimente.json          lista „Ce îmi face bine”, pe rafturi (Simona; doar citit, opțional)
  nutritie/img/*.jpg              pozele listei (calea e în `poza`, relativă la nutritie/)
  sala/antrenamente.json          istoricul antrenamentelor (Vlad; doar citit, opțional), în Personal: „La sală”
  export/             exportul „Cum mă organizez” (îl scrie aplicația)
```

Toate câmpurile sunt descrise în `Destinatie/Model.swift`. Câteva reguli:

- **Stările pașilor:** `gata`, `în lucru`, `așteaptă după Alex`, `de făcut`. Se citesc și fără diacritice. „Întârziat” nu se scrie: aplicația îl calculează (pas negata cu termenul trecut).
- **Progresul nu se scrie:** o arie = pași gata / pași planificați, în toate lunile. Inelul unui fir = media celor 4 arii. Excepție: o arie cu `procent` (0–100) arată procentul. **Suma nu stă niciodată aici**; cifra rămâne în notele private ale lui Tudor.
- **`confirmat: false`** = formularea ariei e încă „de definit cu Alex” (bara apare punctată).
- **`stare` pe arie** (`pe drum`, `atenție`, `deviat`, `atins`, `de definit`) o pune Tudor; e o judecată, nu un calcul.
- **`public`** (D-105): fiecare element are `"public": false`. Doar ce e marcat `true` intră în export.
- **`directie`** (opțional, imediat după `fraza`): `profesional` și `personal`, fiecare cu `fac_bine` și `sunt`, plus `strategie`, `actualizat` și `public`. Pe ecranul Destinație, rândurile stau sub inelul firului, iar strategia sub frază. Fără `directie`, ecranul arată ca înainte. Textul e al lui Alex: se scrie exact cum l-a spus. Intră în export doar cu `"public": true`.

## Ecranul Echipa (de unde vin datele)

Echipa nu are fișier propriu și nu se copiază nimic: aplicația citește direct repo-ul, la fiecare schimbare (aceeași verificare la 1,5 s).

- **Repo-ul:** `DESTINATIE_REPO=<repo>`, altfel primul folder de deasupra folderului de date care are `ECHIPA.md` (datele reale stau în `<repo>/.claude/agent-memory-local/destinatie/`, cele de exemplu în `<repo>/apps/destinatie/date-exemplu/`, deci merge în ambele cazuri).
- **Cine, ce rol, ce departament:** tabelul de sub `## Roluri` din `ECHIPA.md` (coloanele Agent, Categorie, Rol, Scop, Status, căutate după nume). Departamentul = Categoria, în ordinea din tabel. Status-ul se vede doar dacă nu începe cu „Activ” (ex. „probă 30 zile”). Scopul și descrierea agentului apar când ții mouse-ul pe card.
- **Agenți lipsă din tabel:** se iau din `.claude/agents/*.md` (`name`, `description`) și apar în grupul „Alții”.
- **Cine stă lângă Alex:** cei legați direct de `ALEX` în organigrama mermaid din `ECHIPA.md` (în afară de Tudor). Dacă tot departamentul e legat direct, stă lângă Alex (primul grup la stânga, restul la dreapta); restul departamentelor stau pe șina de sub Tudor.
- **Șeful unui departament:** cel care are săgeată plină (`-->`) spre toți ceilalți din departament, dacă sunt cel puțin doi (Andrei → Daria, Matei, Irina). O săgeată între departamente nu face pe nimeni șef; colaborările se scriu punctat (`-. lucrează cu .->`).
- **Cheia departamentului** = slug(Categorie): „Delivery – Learning Studio” → `delivery-learning-studio`. Culoarea lui e legată de cheie (`C.departament`), aceeași în organigramă și în tabul Departamente.
- **Livrările:** rândurile din `team/<nume>/scorecard.md` care încep cu o dată (`| 2026-12-04 | …`). Cifra mare = câte rânduri; dedesubt, data și sarcina ultimului rând. „În liniște” = nicio livrare de peste 14 zile.
- **Sesiunile private** (Scop conține „sesiune separată”, ex. Vlad și Simona): cardul arată doar cifra și data, nu ce s-a lucrat.
- Dacă un fișier lipsește sau nu se poate citi, ecranul arată ce are și scrie eroarea jos.

## Ce scrie aplicația

| Fișier | Câmp | Când |
|---|---|---|
| `azi.json` | `bifat`, `gata_la` | Alex bifează un rând (`gata_la` = ziua de azi; la debifare se șterge); în oglindă, când bifează în Acum pasul legat de rând |
| `luni/AAAA-LL.json → pasi[]` | `stare: "gata"`, `gata_la` | bifa în Acum pe un pas al lui Alex (D-126) |
| `luni/AAAA-LL.json → pasi[]` | `stare: "în lucru"`, `alex_facut` | bifa în Acum pe un pas care „te așteaptă” = „am făcut partea mea” (pasul rămâne al agentului) |
| `taskuri/<id>.json` (v3) | ca `dest inchide <id> gata` / `dest raspunde <id> "Făcut"` | aceleași două bife, în formatul v3 |
| aceleași fișiere | starea de dinainte | „Anulează” (⌘Z) și „Redeschide” din coș (v3: ca `dest redeschide --nota "bifat din greșeală"`) |
| `luni/AAAA-LL.json → pasi[]` | `stare: "renunțat"`, `renuntat_la` | **Drop** în Acum (v3: ca `dest renunta <id>` = `dest inchide <id> renunțat --nota "Alex: drop din ACUM"`) |
| `luni/AAAA-LL.json → pasi[]` | `termen`, `saptamana`, `amanat`, `amanat_la`, fără `fixat` | **+1 săpt** în Acum (v3: ca `dest amana <id>`, cu un rând în jurnal) |
| `azi.json` | `lasat: true` / `amanat: true` pe rând | Drop / +1 săpt pe un pas legat de rând (rândul nu mai e în „Azi”); Drop pe un rând fără pas îl marchează doar acolo |
| `timp/AAAA-LL.json` | `sesiuni[]`: `{ id, start, stop }` | **Încep** / Pauză / Gata în „Unul câte unul” (un singur ceas deschis; sub 60 s se șterge; fișierul lunii se creează la prima sesiune) |
| `luni/AAAA-LL.json → pasi[]` | `stare: "în lucru"` | prima pornire a ceasului pe un pas al lui Alex în „de făcut” (v3: ca `dest stare <id> "în lucru"`) |
| `luni/AAAA-LL.json → pasi[]` | `decis` | **Am decis**, cu textul scris în „Ce ai decis?” (v3: ca `dest raspunde <id> "<text>"`) |
| `luni/AAAA-LL.json → pasi[]` | `pastrat: "AAAA-LL-ZZ"` | **Îl păstrez** pe un card care nu se mai leagă de obiective |
| `luni/AAAA-LL.json → pasi[]` | ca Drop, cu nota „Alex: renunț din Unul câte unul” | **Renunț** în „Unul câte unul” |
| `obiceiuri/AAAA-LL.json` | `zile["AAAA-LL-ZZ"]` | bifa unui obicei (Acum sau Obiceiuri); fișierul lunii se creează la prima bifă |
| `semnale.json` | `raspuns_alex`, `data_raspuns`, `stare: "închis"` | „Ok, ajustăm” sau „E ok așa” |
| `castiguri.json` | un element nou | nimic din aplicație de la 2026-12-19 („+ Câștig” stătea pe ecranul lunii, scos; fișierul se citește în continuare) |
| `luni/AAAA-LL.json → pasi[]` sau `taskuri/<id>.json` | un lucru nou | „+ Adaugă” în Personal (ca `dest personal`, în formatul folderului) |
| același fișier | `stare`, `gata_la` (vechi) / `inchis` (v3) | căsuța de pe un lucru personal (închide sau redeschide) |

Scrierile din Personal (`Scrieri.swift`) și din Acum (`ScrieriAcum.swift`) folosesc lacătul lui `dest` (`.dest.lock`) și scriu atomic, octet cu octet ca `dest` (testat în `cli/teste/externe.test.mjs`). Aplicația nu face commit: în repo-ul privat de date, următoarea scriere cu `dest` (sau `dest sync`) le ia în commit.

Înainte să scrie, aplicația recitește fișierul de pe disc, ca să nu șteargă ce a scris un agent între timp. Cheile ies în ordine alfabetică.

Un rând bifat în `azi.json` care are `pas` (id-ul unui pas din luna curentă) face pasul să apară „gata” imediat. Ședința de dimineață îl trece apoi și în fișierul lunii, cu `gata_la` copiat din rând.

## Cum scrie ședința de dimineață în date

Taskul de dimineață (Tudor) actualizează trei fișiere, în ordinea asta:

1. **`luni/AAAA-LL.json` → `pasi[]`**: pentru fiecare pas care s-a mișcat, `stare` și `unde_suntem` (o propoziție la zi). Pașii bifați ieri în `azi.json` devin `"stare": "gata"`. Orice pas trecut pe gata primește și `"gata_la": "AAAA-LL-ZZ"`: cel din rândul din `azi.json` (îl scrie aplicația la bifă), altfel ziua în care ședința află că s-a făcut. Pașii vechi, fără `gata_la`, rămân în săptămâna planificată. Pași noi: un element cu `id` unic (ex. `d32`), `arie`, `saptamana` (id-ul din `saptamani[]`), `text`, `owner`, `termen` (AAAA-LL-ZZ), `stare`, `"public": false`. Actualizează și `actualizat`.
2. **`azi.json`**: rescris complet, cu `data` de azi și 3–5 `randuri`. Fiecare rând: `pas` (id-ul pasului, sau `null` pentru un rând fără pas), `text`, `arie` (sau `null` = „în afara drumului”), `termen`, `"bifat": false`.
3. **`semnale.json`**: un semnal nou se adaugă la final cu `id` (`S-002`…), `data`, `arie`, `text`, `"stare": "deschis"`, `"raspuns_alex": null`, `"public": false`. În `text`, `{asteapta}` devine „1 lucru” / „6 lucruri” (pașii lunii care așteaptă după Alex), deci cifra rămâne corectă și după bife. Cel mult 3 semnale deschise; aplicația îl arată pe cel mai nou. Răspunsurile lui Alex (`raspuns_alex`) se citesc a doua zi.

4. **D-126, pentru ecranul Acum:**
   - **`sedinte/AAAA-LL-ZZ-HHMM.md`**: agenda rulării, cu front matter (`data`, `ora`, `tip: sedinta` sau `recalibrare`), secțiuni `##` (Obiectivele noastre, Ce contează cel mai mult astăzi, Important azi, Din întâlniri, Personal (Suzy) cu `### Obiceiuri azi`, Drafturi, Decizii de luat, Propun azi, brief-ul de coaching), liste `-` și `1.`, **bold**, linkuri. Secțiunea „Ce contează” rămâne goală: aplicația scrie acolo trimiterea la rândurile din listă. La finalul unui rând, `{d37}` / `{T-111}` / `{o1}` leagă rândul de un pas sau de un obicei (în aplicație devine insigna cu numărul rândului), iar `{sensibil}` se scoate din text și nu mai acoperă nimic (Alex, 2026-12-18). Un rând „**Ieri:** …” apare evidențiat; fără el, aplicația îl calculează din bifele de ieri. Exemplu: `date-exemplu/sedinte/`.
   - **`azi.json`**: `"sedinta": "AAAA-LL-ZZ-HHMM"` (numele fișierului de mai sus; o valoare nouă pune Acum pe filtrul „Azi, din ședință”), `obiceiuri: [{ "id": "o1", "moment": "08:00", "durata_min": 20, "nota": "…" }]` (momentul propus azi) și, pe rânduri, `pas` / `task` doar când rândul chiar e acel pas. Ordinea rândurilor = ordinea din banda „Azi”.
   - **Opțional, pe un pas:** `"fixat": "AAAA-LL-ZZ"` îl ține primul în banda lui până în ziua aceea.
   - **Pașii bifați ca „partea mea”** (`alex_facut`) rămân la agent; ședința îi mută mai departe și poate șterge `alex_facut` după ce agentul a preluat.
   - **Drop și +1 săpt** (2026-12-08): un pas cu `"stare": "renunțat"` (și `renuntat_la`) e lăsat de Alex: nu mai apare nicăieri în afară de „Închise” la departamente; ședința nu-l mai planifică. Un pas cu `amanat` (de câte ori) și `amanat_la` a fost amânat cu „+1 săpt”: de la `amanat: 2` în sus, ședința întreabă dacă pasul mai are sens. Rândurile din `azi.json` cu `lasat` sau `amanat` nu mai sunt în „Azi”; azi.json se rescrie oricum a doua zi. Un termen mutat în luna următoare rămâne în fișierul lunii (banda „Mai târziu”) până îl mută ședința la schimbarea lunii.

Luna nouă: în ultima săptămână a lunii, Tudor creează `luni/AAAA-LL.json` (cu `saptamani` și primii pași) și completează luna în `an.json`.

Scrie JSON valid (2 spații, ghilimele duble). Dacă un fișier nu se poate citi, aplicația păstrează restul și arată eroarea doar dacă lipsește `destinatie.json`.

## Exportul „Cum mă organizez” (D-105)

**Fișier → Exportă „Cum mă organizez”…** (⌘E) scrie `export/cum-ma-organizez.json` și `.html` în folderul de date, doar din elementele cu `"public": true`. Procentul ariilor cu măsură nu iese niciodată, iar orice text care pare o sumă (EUR, lei, €, $) rămâne pe dinafară chiar dacă e marcat public. **Personalul nu iese niciodată (D-111), nici marcat public:** ariile P1–P4, rezultatele personale ale lunilor, pașii sensibili sau din modulul Personal (inclusiv Administrativ), câștigurile din P. Board-urile citite (`externe/`), alimentația (`nutritie/`) și antrenamentele (`sala/`) nu se citesc deloc la export. `directie.personal` (rândurile lui Alex de pe ecranul Destinație) rămâne cum era: iese doar cu `"public": true` pe `directie`. Fără fereastră: `Destinatie.app/Contents/MacOS/Destinatie --exporta`.

Exportul rămâne local. Ajunge pe site doar după „da”-ul lui Alex.

## Captura fără ecran

`Destinatie.app/Contents/MacOS/Destinatie --captura <fisier.png>` desenează ecranul Destinație (1440 × 860, @2x) și închide aplicația. Cu `--ecran echipa` desenează ecranul Echipa (lățime 1440 sau `--latime`, înălțimea cât conținutul, minim 860); cu `--ecran departamente`, tabul Departamente, cu bara de sus (vezi „Departamentele”). Merge și când Mac-ul e blocat sau captura de ecran nu e permisă. Capturile cu datele reale stau doar în `.claude/agent-memory-local/`.

Cu `--ecran echipa --fisa <slug>` desenează fișa agentului peste organigramă (1440 × 860); `--fisa-vedere lectii|memorie|actiuni` deschide vederea „Toate”. `Destinatie --fise-cifre` scrie cifrele de control ale fișelor (lecții, memorie, făcute, deschise), ca să le compari cu parserul de probă al Ioanei.

## Destinație (⌘3): viziune și misiune, obiectivele (Alex, 2026-12-19)

Pagina de la zero, pe care stă doar ce a confirmat Alex în revizuirea din 19.12. Designul: propunerea 2 a Ioanei, **„Orizontul”**, aleasă de Alex pe 19.12: planșa unui munte în zori, desenată cu linii fine, ca un desen tehnic (creasta e un șir de puncte fixe, scalat cu fereastra). Fiecare idee din „Viziune și misiune” stă pe o **placă albă**, legată printr-o linie de cotă punctată de vârful ei; „Fac” în albastru. Plăcile urmează **ordinea din date**: prima la stânga, a doua în mijloc, pe vârful cel mai înalt, a treia la dreapta (cu 1 idee: doar mijlocul; cu 2: stânga și dreapta). Lățimea și înălțimea plăcilor vin din text (placa din mijloc până la 470 pt, celelalte până la 420), deci orice propoziție încape; cuvintele cu cratimă nu se rup la capăt de rând. Dedesubt, pe drumul care urcă spre orizont, „Cum ajung acolo”: obiectivele, carduri albe, pe un rând (1–4) sau câte trei (5+); când nu încap, pagina se derulează. Cu 0 obiective stă o singură linie liniștită. Codul: `ObiectiveView.swift`.

- ⌘3 arată pagina când `destinatie.json` are cheia `obiective_noi`; fără cheie, ecranul vechi, ca înainte. Ecranul vechi (inelele, procentele, ariile, semnalul lui Tudor) rămâne neatins pe **⌥⌘3, „Ariile și procentele”** (meniul Mergi). Nu ⇧⌘3: aceea e captura de ecran a macOS și nu ajunge la aplicație.
- Formatul (citire tolerantă: un câmp greșit nu apare, restul fișierului se citește mai departe; `dest verifica` îl validează strict):

```json
"obiective_noi": {
  "revizuit": "2026-12-19",
  "viziune": ["Fac …", "Fac …", "Fac …"],
  "obiective": [ { "id": "N1", "titlu": "…", "cum_il_recunosc": "…", "termen": "2027-03-31" } ],
  "strategii": [ { "id": "ST1", "titlu": "…", "luna": "2027-01" } ],
  "nota": "pentru echipă, nu apare pe ecran"
}
```

- `titlu` e obligatoriu; `cum_il_recunosc` și `termen` (AAAA-LL-ZZ) sunt opționale. Pe card apare **numărul de ordine** (1, 2, 3…), nu `id`-ul, ca să nu se confunde cu O1–O5 vechi de pe pași. `id`-ul (N1, N2…) e cheia internă.
- **Strategiile** (Alex, 2026-12-26; opțional): `titlu` e obligatoriu, `id` unic, `luna` (AAAA-LL) înseamnă că e și direcția lunii aceleia: „Direcția lunii ianuarie”, cu numele lunii din date. Se scriu de mână. Stau jos, într-o bandă fixă pe toată lățimea (`BandaStrategii`): se văd mereu, iar viziunea și obiectivele se derulează deasupra ei. Când există, peisajul se strânge pe verticală (`Plansa.strans`), textul nu. Fără `strategii` (sau cu lista greșită), pagina rămâne fără bandă. La schimbarea lunii se mută `luna` în date.
- **Adăugarea:** `dest obiectiv-nou --titlu "…" [--cum "…"] [--termen AAAA-LL-ZZ] --cine tudor`. Scrie sub lacăt doar valoarea lui `obiective_noi` (restul fișierului rămâne octet cu octet, e scris și de mână) și face commit. Viziunea se scrie de mână. În aplicație, obiectivul apare singur în cel mult 1,5 s, cu conturul albastru 2,5 s.
- Mișcarea: la intrare, lumina zorilor urcă lent din spatele vârfului din mijloc (2,4 s), plăcile apar pe rând, liniile de cotă se desenează în jos, apoi obiectivele. După intrare nu se mai mișcă nimic. Reduce Motion: starea finală direct. Reduce Transparency: plăcile albe pline, fără granulație.
- Fără ecran: `--ecran destinatie --captura <png> [--latime 1440 --inaltime 900]` (fereastra întreagă, cu bara de sus; cerul trece și sub bară, ca în fereastră); `--obiectiv-nou <nr>` desenează conturul de „tocmai adăugat”; `--fara-transparenta` desenează ca sub Reduce Transparency; `DESTINATIE_CADRU=<secunde>` alege un cadru din intrare. `--ecran arii` desenează ecranul vechi. `--obiective-cifre` scrie ce a citit aplicația (testul: `cli/teste/obiective-noi.test.mjs`).

## Ecranele Acum și Obiceiuri (D-126)

Logica: `team/radu/documente/destinatie-acum-v1.md`; designul: `team/ioana/documente/destinatie-acum-v1.md`. Codul: `Acum.swift` (elementele, benzile, ordinea, motivele, filtrul, coșul, ritmul obiceiurilor, parserul ședinței), `AcumView.swift` (antetul, obiceiurile de azi, cardul Vas), `AcumLista.swift` (panoul Ședința, lista lunii, rândul, bara de filtre), `AcumCos.swift` (coșul), `ObiceiuriView.swift`, `Vas.swift` (vasul și celebrarea „În vas”), `ScrieriAcum.swift` (scrierile), `ProbaAcum.swift` (rulările fără ecran). Aceleași reguli sunt scrise și în `cli/acum.mjs` (`dest acum`, `dest facute`, `dest obiceiuri`), iar `cli/teste/acum.test.mjs` verifică pe fiecare filtru că aplicația dă aceleași benzi, aceeași ordine și aceleași motive, în ambele formate (v3 și `luni/*.json → pasi[]`).

- **Filtrele** (Ale mele, Azi din ședință, Cine, Departament, Când, Categorie, Arie, Stare, Sursa) se combină: ȘI între ele, SAU în interiorul unui meniu. Se țin minte în preferințele aplicației, nu în folderul de date; o ședință nouă pune filtrul „Azi”.
- **Bifa** apare doar pe pașii lui Alex și pe cei care îl așteaptă. Celebrarea „În vas” durează ~1,4 s; cu Reduce Motion, rândul doar se stinge.
- **Drop** și **+1 săpt** (Alex, 2026-12-08): apar la hover pe rând (și în meniul de la clic dreapta, și ca acțiuni VoiceOver), pe toți pașii din Destinație, inclusiv pe ai agenților. Pe un rând din ședință fără pas, doar Drop; pe cardurile de pe board-uri, nimic. Drop scoate pasul fără celebrare (nu intră în vas); +1 săpt îl coboară în banda nouă, o desface și îl luminează. Amândouă arată jos toast-ul „Lăsat · Anulează” / „Mutat în … · Anulează” (⌘Z la fel). Regula de amânare: termenul + 7 zile (de la azi, dacă a trecut), altfel săptămâna următoare a lunii (după ultima, termen = lunea de după), altfel azi + 7; `fixat` se șterge, `amanat` crește (`amanare` în `cli/reguli.mjs`, `Scrieri.amanare` în aplicație).
- **Vasul** = făcute în lună / (făcute + deschise), pe arie, în trei straturi (profesional, personal, administrativ). Obiceiurile nu intră în vas.
- **Obiceiurile** vin din `departamente.json → personal.obiceiuri.lista` (`id`, `titlu`, `arie`, `facut_inseamna`, `confirmat`; „de confirmat cu tine” dispare la `confirmat: true`). Ritmul: N din ultimele 7 zile (fără pauze), totalul de la început, seria (de la 3, iartă o zi pe 7). Bifa se pune și pe zilele trecute (Alex, 18.12): clic pe punctul zilei, în cele 7 zile ale cardului sau în calendarul lunii; al doilea clic o scoate. Viitorul și zilele libere nu se bifează.
- **Lunile vechi** (Alex, 2026-12-24; `Luni.swift`): ‹ › din calendarul lunii merg din lună în lună, de la prima lună cu cel puțin o bifă până la luna curentă. Lunile goale dintre ele se văd, ca să se poată completa, iar bifa scrie în fișierul lunii ei. „Azi” te întoarce la luna curentă. Anul apare doar când nu e anul de azi (`Zile.anLaNevoie`). Luna aleasă (`nav.lunaObiceiuri`, nil = azi) se uită când pleci de pe ecran. Cele 7 zile din cardurile de sus nu se schimbă cu luna.

Fără ecran: `--ecran acum` și `--ecran obiceiuri` (cu `--captura <png>`), `--filtru '<json>'` (cheile din `acum.mjs`: `ale_mele`, `azi`, `owner`, `departament`, `perioada`, `de_la`, `pana_la`, `categorie`, `arie`, `stare`, `sursa`), `--cos [--perioada azi|saptamana|luna|toate]`, `--celebrare <id> --t <secunde>` (un cadru din celebrare, fără să scrie). `--luna-obiceiuri AAAA-LL` alege luna din calendar (cu `--ecran obiceiuri`, și cu `--latime <pt>`). Cifrele pentru teste: `--acum-cifre`, `--facute-cifre`, `--obiceiuri-cifre`, `--obiceiuri-luna-cifre` (titlul lunii și săgețile; testele: `cli/teste/luni.test.mjs`). Scrierile: `--bifa-acum <id> [--anuleaza]`, `--bifa-obicei <id> [--zi AAAA-LL-ZZ]`, `--drop-acum <id> [--anuleaza]`, `--amana-acum <id> [--anuleaza]` (cu `--captura`, ecranul de după, cu toast-ul). `--hover <id>` desenează rândul cu Drop și +1 săpt la vedere; `--inaltime <px>` schimbă înălțimea capturii (implicit 900); `--derulat <id>` derulează lista ca aplicația (după `--amana-acum`, singur, la rândul mutat). Proba live (fereastra reală, invizibilă, pe o copie): `DESTINATIE_PROBA=acum-amana:<id>` sau `acum-drop:<id>` notează în stderr banda, cadrul rândului, toast-ul, apoi anulează ca ⌘Z. Pe o copie din afara repo-ului, dă `DESTINATIE_REPO=<repo>`.

## Focus mode: „Unul câte unul” (I-041)

Pe ecran se numește **Focus mode** (Alex, 2026-12-19): un buton propriu în bara de sus, imediat după „Acum”, și ⇧⌘1 (meniul Mergi). ACUM rămâne doar lista; comutatorul „Listă · Unul câte unul” din antet nu mai există. În cod și în date numele rămâne „Unul câte unul” (`UnulView`, `fataAcum = .unul`, rândul de jurnal „„Nu acum” din Unul câte unul”). Un singur card pe masă, din ce are bifă în Acum. Logica: `team/radu/documente/destinatie-unul-cate-unul-v1.md`; designul: `team/ioana/documente/destinatie-unul-cate-unul-v1.md`. Codul: `Unul.swift` (pachetul, cardul, ceasul, scrierile), `UnulView.swift` (masa, antetul, gesturile, tastele), `UnulCard.swift` (cardul, „De ce contează”, ceasul, bara, „Pachet terminat”, captura), `ProbaUnul.swift` (rulările fără ecran). Aceleași reguli în `cli/acum.mjs` (`pachet`, `card`, `timp`) și `cli/reguli.mjs` (`legatura`, `avertismenteUnul`); `cli/teste/unul.test.mjs` le compară cu aplicația.

**Câmpurile noi ale unui pas** (le scrie Tudor la ședință; toate opționale, aceleași în `pasi[]` și în `taskuri/<id>.json`):

```json
{ "id": "d01", "text": "Programul pentru clientul X", "owner": "Alex", "stare": "de făcut",
  "ce_cere": "decizie",
  "urmatorul_pas": "Alegi între varianta scurtă și cea lungă.",
  "recomandare": "Varianta scurtă.",
  "obiective": { "O3": "puternică", "O1": "slabă" },
  "de_ce": "Un program care se poate vinde din nou." }
```

- `ce_cere`: `decizie` sau `de făcut`; fără el, cardul e „De clasificat” (o întrebare v3 deschisă îl face „Decizie”). În Acum, la aceeași cheie de ordine, o decizie scrisă vine înaintea lui „de făcut”.
- `obiective`: cheile obiectivelor active → `puternică` / `slabă` / `deloc`. **Obiectivele active** (Alex, 2026-12-22): `destinatie.json › obiective_noi.obiective`, după `id` (N1, N2…, în ordinea din listă; `obiectiveActive` în reguli.mjs ↔ `Store.obiectiveActive`); cu `obiective_noi` se leagă orice categorie (un obiectiv poate fi personal). Fără `obiective_noi`, cele vechi O1–O5, doar pe profesional. Legătura cardului: o puternică → puternică; altfel o slabă → slabă; toate „deloc” → **nu se leagă de obiectivele tale** (pe profesional cardul vine primul, cu Renunț ca buton principal; pe personal doar o spune, fiindcă o reînnoire tot trebuie făcută); `pastrat` o face slabă. Fără `obiective`, cardul ia obiectivele departamentului (profesional) sau ale board-ului (`obiective` în `externe/<board>.json`, ex. Health; importul le păstrează), ca „slabă”, scris „neverificat”. `dest verifica` verifică cheile față de obiectivele active; cheile vechi pe pașii închiși nu sunt greșeli. Relevanța din Acum vine din legătură (puternică 2, slabă 0, deloc −1).
- `urmatorul_pas`, `de_ce`, `recomandare`: cel mult 140 de caractere (`dest verifica` avertizează).
- Pe card, chip-ul arată cheia (N1, N2), iar numele scurt e titlul până la prima explicație („ pentru că”, „, care”, „, ”; `Obiective.scurtDin`); titlul întreg e în tooltip. Numele vechi (`Obiective.scurtVechi`) rămân pentru O1–O5.

**„Nu acum”** (Alex, 2026-12-18: „înregistrează-l, dar reprioritizează-l”). ← (sau tras la stânga) scrie pe pas, sub lacătul `dest`, la fel ca `dest nu-acum <id>`:
- `nu_acum` = de câte ori, `nu_acum_la` = ultima zi. Pe un lucru v3 se adaugă și un rând în jurnal („„Nu acum” din Unul câte unul”, apoi „… (a 2-a oară)”). Pe un rând din `azi.json` fără lucru (`azi-N`), câmpurile se scriu pe rând. Cardurile de pe board-uri (Wise, Health) nu se scriu: acolo „Nu acum” rămâne doar pentru azi, în preferințele aplicației. ⌘Z pune la loc ce era (pe v3, câmpurile și jurnalul, cu versiunea crescută, ca orice scriere).
- **Ordinea în pachet** (`pachet` din `cli/acum.mjs` și `Store.pachet`, aceeași regulă: `penalizareNuAcum`): în ziua în care ai spus „Nu acum”, pasul iese din pachet. De mâine revine, dar în banda lui (Azi, De urmărit, săptămâna, Mai târziu) vine după pașii fără „Nu acum”, cu atât mai jos cu cât are mai multe. Nu coboară: un termen azi sau depășit, un pas fixat. Lista din ACUM rămâne în ordinea de dinainte.
- **Pe card:** sub termen, discret, „„Nu acum” o dată” / „de 2 ori”; de la 3, „Îl mai facem?”, iar Renunț devine butonul plin (ca la „nu se mai leagă”, fără „Îl păstrez”).
- **Pentru ședință:** `dest nu-acum [--de-la AAAA-LL-ZZ] [--json]` listează pașii deschiși cu „Nu acum”, cei mai amânați primii (de la 3: „îl mai facem?”). `dest pachet --json` are și `nu_acum` pe fiecare card.
- „Mai târziu” (Esc cu ceasul pornit, după ce ai lucrat) nu se scrie: rămâne doar pentru azi, în preferințe.

**Filtrele** (Alex, 2026-12-20), pe al doilea rând al antetului, fiecare cu numărul de carduri (fără cele lăsate „Nu acum” azi); se combină între ele:
- **Azi · Tot** (implicit Azi, nu se ține minte). Azi = pachetul de mai sus: ce stă la tine, cu ordinea și benzile de acum. **Tot** (Alex: „vreau să am acces la tot ceea ce am gândit vreodată”) = tot ce e deschis, al oricui: pașii din toate lunile (inclusiv ai agenților), cardurile de pe board-uri, și cele din afara action planului (WISE: Backlog, Parked, Decizii), și planul de social media (`externe/social.json`). Ordinea în Tot: întâi ce e la tine (`alMeu`), apoi după termen (fără termen la final), apoi după bandă. Pe card, lângă tip, scrie de unde vine („Decembrie”, „Ianuarie 2027”, „WISE › Backlog”, „Social Media Plan”, „Azi” pentru un rând din ședință), jos, după al cui e: „Alex și Andreea · WISE › Doing”, „La Clara · Decembrie”, „Fără owner · Social Media Plan” (Inter 15, gri, tăiat la mijloc, cu textul întreg la hover). Propoziția din antet e mai mică pe Tot: „N pași deschiși. Alege unul.” Ideile din `docs/idei.md` și listele Backlog / Opportunities de pe Planning nu sunt încă în datele aplicației, deci nu apar.
- **Profesional · Personal · Toate** (ținut minte în preferințe).
- **Departamentul** (Alex, 2026-12-20: „Dacă vreau să lucrez doar la task-uri dintr-un anumit domeniu”): butonul „Departament ▾” deschide lista (prima linie: „Toate”) cu departamentele care au carduri acum în Azi sau Tot și în categoria aleasă (pe Profesional, Personal nu apare), cu numărul lor, întâi departamentele, apoi business-urile (între două linii), în ordinea din `departamente.json`, apoi Coordonare (pașii fără departament) și Personal. Regula departamentului e cea din Acum (`depSiCategorie`); numele vin din `departamente.json`, apoi Categoria din ECHIPA.md. Ales, se ține minte (`departamentUnul` în preferințe); ordinea rămâne a pachetului. Dacă departamentul are carduri din altă categorie, comutatorul trece singur pe Toate; dacă schimbi categoria sau Azi/Tot și departamentul nu mai are carduri acolo, revine pe toate departamentele (la fel la deschidere, dacă azi nu mai are). Cardul de final spune „Ai terminat <departament>.” și are butonul „Toate departamentele”. Antetul (Ioana, 2026-12-20): rândul 1 = Azi/Tot, categoria, departamentul și Timp (toate de 36 pt), rândul 2 = propoziția; data („duminică, 20.12”) stă sub „1 din N”. Când fereastra e îngustă, rândul pierde întâi numerele celor nealese, apoi pe toate. Peste 24 de pași, punctele devin o bară de 160 pt umplută cât e gata.
- **Cardul** (Alex, 2026-12-22): titlul se vede mereu întreg (`TitluUnul`: 34, în fereastra joasă 28, scade în pași de 2 până încape în 3 rânduri, cel puțin 22, apoi se rupe pe câte rânduri trebuie; `--titlu-cifre "<text>" --latime --inaltime` arată mărimea). Un card de board are sub titlu de unde vine, al cui e și ultima mișcare („WISE › Doing · Alex · ultima mișcare 16.11”), iar „Ce e de făcut” e descrierea lui (rândul „Ce: …” dacă există; tot textul la „Tot textul ↑”). Un termen de mai mult de o zi în urmă: „termen depășit”, cu ziua și „acum N zile”.
- **Pe un card care nu e la tine** (doar în Tot): Gata îl închide ca făcut de tine (pe un pas al unui agent, `stare: gata`, ca bifa din Acum), Nu acum și Renunț merg ca pe pașii tăi. **Pe un card de board** (WISE, Health, planul de social media) nu se scrie nimic pe Trello: Gata pune doar `gata_local: "<azi>"` pe card, în `externe/<board>.json` (⌘Z îl scoate), iar cardul se citește de atunci ca închis în ziua aceea (`cardCitit` / `Card.citit`); Nu acum rămâne pentru azi, în preferințe; Renunț și +1 săpt nu există (butonul Renunț e înlocuit de Gata). Ședința mută cardul pe Trello (vezi „Board-urile citite”).
- `dest pachet [--ce …] [--departament <id>] [--tot] [--departamente] [--json]` dă aceleași carduri (cu departament, aceeași potrivire a categoriei); `cli/teste/focus-filtre.test.mjs` compară aplicația cu JS pe Azi/Tot × categorie × fiecare departament, în ambele formate.

**Pe ecran:** Profesional · Personal · Toate (ținut minte în preferințe). Spațiu = Încep / Decid acum și apoi Pauză / Continuă (pornește ceasul, crește în sus; inelul = blocul de 15 / 25 / 50 min), ← = Nu acum (se scrie în date și revine mâine, mai jos; vezi „Nu acum” mai jos), → (sau ↩) = Gata / Am decis („Ce ai decis? (opțional)”) / Am făcut partea mea, cu ceasul oprit sau pornit (dacă merge pe card, se oprește și sesiunea se salvează, cu regula ceasului uitat; Alex, 2026-12-18: „stânga = Nu acum, dreapta = done”), ↓ = Renunț, ↑ = tot textul, P = Îl păstrez, Esc = Mai târziu (cu ceasul pornit) sau înapoi la Listă, ⌘Z = anulează. Cardul se poate și trage: dreapta = Gata, stânga = Nu acum, jos = Renunț. Pe trackpad merge și cu **două degete**, fără apăsare (vezi „Glisarea cu două degete” mai jos). Cu ceasul pornit, pe orice alt ecran, o pastilă în bara ferestrei arată timpul. Ceasul uitat (peste 3 h sau din altă zi) întreabă „Cât ai lucrat de fapt?”.

**„gata azi” din antet** (Alex, 2026-12-18: „Cică gata 15 sau gata 9”). Numără doar ce ai făcut tu azi, pe toate categoriile (nu depinde de Profesional · Personal · Toate; Alex, 2026-12-19: „Da, pe toată ziua”): pașii tăi închiși azi (owner Alex sau Alex + Andreea) plus cei la care ți-ai făcut partea azi (`alex_facut`), fiecare o dată. Pașii închiși azi de agenți nu intră. Cifra e `ale_tale` din `facute(…, 'azi')` în `cli/acum.mjs` și `Facute.aleTale` în aplicație (`--facute-cifre`; testul: `cli/teste/gata-azi.test.mjs`). Cardul de final numără ce ai terminat în trecerea asta: când cifra diferă de „gata azi” (ai mai închis ceva din Listă), scrie „Ai terminat 9 aici.” și „Gata aici: 9”. Vasul din Acum („azi: N” lângă „tu: N”) rămâne coșul întreg, cu echipa.

**„Ce ai decis?”** (la → / Gata pe o decizie). Starea ferestrei și textul stau în `Nav.decis` (`FereastraDecis` în `Unul.swift`), deci nu se pierd la re-randări, la ticul ceasului sau când datele se reîncarcă. Câmpul primește focusul singur. ↩ / „Am decis” scrie textul (`decis`), Esc / „Sari peste” bifează fără text, clicul în afara panoului îl închide fără să scrie nimic. Bugul din 2026-12-18 („Scriu decizia și se resetează câmpul și nu mai pot ieși de aici”): ieșirea trecea iar prin „Gata”, care la o decizie redeschidea fereastra goală, deci nu se scria nimic și nu se mai putea ieși. Proba live `DESTINATIE_PROBA=unul-decis` (cli/teste/decis.test.mjs) rulează vederea reală pe o copie și verifică textul, închiderea și ce ajunge în date.

**Glisarea cu două degete** (Alex, 2026-12-18; `GlisareUnul.swift`). Pe trackpad, glisarea orizontală cu două degete mută cardul ca tragerea cu mouse-ul (rotația, ștampila). La ridicarea degetelor, peste 120 pt (sau o glisare scurtă și rapidă: cel puțin 40 pt la 800 pt/s), dreapta = Gata și stânga = Nu acum, prin același drum ca → și ←: la o decizie apare „Ce ai decis?”, iar cu ceasul pornit dreapta = Gata, stânga = Mai târziu (ca săgețile; tragerea cu mouse-ul rămâne oprită cu ceasul pornit). Sub prag, cardul revine.
- Doar mișcarea predominant orizontală (după primele 8 pt, |x| > 1,2 × |y|). Derularea verticală trece mai departe, deci „Tot textul” și vederea „Timp” se derulează ca înainte. Inerția de după ridicarea degetelor e ignorată (nu declanșează a doua oară). Rotița unui mouse nu face nimic.
- Direcția e a degetelor, cu sau fără „natural scrolling” (`isDirectionInvertedFromDevice`).
- Nu face nimic cât e deschisă „Ce ai decis?”, „Cât ai lucrat de fapt?”, „Timp” sau „Tot textul”, nici pe alt ecran. Monitorul (`NSEvent.addLocalMonitorForEvents(.scrollWheel)`) ține doar de fereastra principală, chiar dacă Destinație nu e în față (derularea ajunge la fereastra de sub cursor).
- „Swipe between pages” din System Settings nu intră în conflict: e un gest pe care îl primesc doar vederile care îl cer (browsere, Finder), iar monitorul nostru vede evenimentele înaintea vederilor. Cu setarea pe „două sau trei degete”, glisarea cu două degete rămâne derulare, deci ajunge la noi. (Raționament din AppKit; de confirmat de Alex pe trackpadul real.)
- Regulile (pragul, direcția, faza) sunt o funcție pură (`GlisareDouaDegete`), verificată pe secvențe sintetice prin `--glisare-cifre`; proba live `DESTINATIE_PROBA=unul-glisare` trimite evenimente `scrollWheel` sintetice prin monitorul real (cli/teste/glisare.test.mjs).

**Ceasul în bara de meniu a Mac-ului** (Alex, 2026-12-18; `CeasBara.swift`): cât merge ceasul, sus în dreapta apare „▶ 12:34” (în pauză „⏸ 12:34”; peste o oră „▶ 1:14:45”), cu cifre și lățime fixe: eticheta are o lățime pentru mm:ss și una pentru h:mm:ss (până la 99 h), deci nu sare la fiecare secundă. Pe card, timpul din inel stă pe un rând la orice durată (peste o oră, cifre mai mici), iar eticheta de sub el („din blocul de 30 min”, „bloc complet”, „în pauză”) încape în cerc la orice mărime a inelului (120–200 pt). La clic: titlul pasului, minutele de până acum, Pauză / Continuă, Gata (la o decizie „Am decis…”, care deschide cardul cu „Ce ai decis?”; la pașii care te așteaptă „Am făcut partea mea”) și „Deschide Destinație”. Merge și cu fereastra închisă sau minimizată, cât timp aplicația rulează; dispare când ceasul se oprește. Timpul e același ca pe card (din `timp/`), iar comenzile scriu prin aceleași funcții, sub lacăt. Pauza ține cât rulează aplicația (după repornire, ceasul e pur și simplu oprit).

**Mărimea cardului:** cardul ia înălțimea care rămâne după antet și bară (între 330 și 540 pt) și lățimea `min(1040, lățimea − 280)`; cu ceasul pornit indiciile laterale ies și cardul crește până la 1040, cât încape. Sub ~470 pt (fereastră joasă) cardul se strânge: margini și titlu mai mici, texte pe mai puține rânduri (cu „…”, tot textul la ↑). Inelul ceasului se micșorează (200 → cel puțin 120 pt), iar „De ce contează” stă strâns dedesubt (chip-urile și o propoziție) pe orice tip de card. Verificat la 1100 × 720 (fereastra minimă), 1280 × 800 și 1440 × 900.

**Istoricul timpului** (Alex, 2026-12-18; `TimpView.swift`). Pe pas: la „Tot textul ↑”, sub text, sesiunile pasului (ziua, ora de început–sfârșit, durata; cele mai noi primele; sesiunea deschisă ca „merge”) și totalul; fără sesiuni nu apare nimic. Pe perioadă: butonul **Timp** din antetul „Unul câte unul” deschide vederea „Timp” (Esc sau clic alături o închide): Săptămâna asta / Săptămâna trecută / Luna asta, cu ‹ › pentru perioadele dinainte; totalul, pe obiectivele active (și, separat, „Obiective vechi”: minutele de pe pași închiși încă legați de O1–O5), pe task-uri (sortate după timp) și, separat, personal și administrativ. Se citesc toate lunile din `timp/`.

- O sesiune intră în perioada zilei în care a început; sesiunea deschisă nu intră în totaluri (apare doar ca „ceasul merge acum pe …”). Săptămâna e luni–duminică. Un pas lăsat între timp (nu mai e în date) se numără la profesional, ca profesional + personal + administrativ să dea totalul; pe ecran apare cu titlul găsit în lucruri, în pașii lăsați sau în lunile trecute, altfel ca „Pas lăsat între timp” (niciodată cu id-ul).
- **Împărțirea pe obiective:** minutele unei sesiuni pe un pas profesional (cu `obiective_noi`, pe orice pas) se împart între obiectivele cardului după legătură: puternică cântărește 2, slabă 1, „deloc” 0 (un pas cu O3 puternică și O1 slabă: 30 min → O3 20, O1 10). Fără obiective scrise se iau cele ale departamentului, ca „slabă” (ca pe card). Un pas care nu se mai leagă intră la „nu se mai leagă”, unul fără niciun obiectiv la „fără obiectiv”, iar o sesiune al cărei pas nu mai e în date (lăsat) la „pași lăsați între timp”. Fiecare obiectiv se rotunjește la minut la final, deci suma lor poate diferi cu un minut de total.
- Aceeași calculare în `cli/acum.mjs` (`timp`, `perioadaTimp`, `PONDERE`) și în aplicație (`Store.timpCifre`, `Store.perioadaTimp`); `cli/teste/unul.test.mjs` le compară.

`dest pachet [--ce profesional|personal|toate] [--departament <id>] [--tot] [--departamente] [--json]` arată cardurile în ordine; `dest timp [--perioada saptamana|luna [--inapoi N] | --de-la AAAA-LL-ZZ [--pana-la AAAA-LL-ZZ]] [--json]` arată minutele pe categorie, pe obiectiv, pe pas și pe zi.

Fără ecran: `--ecran unul --captura <png>` (cu `--cu-bara`, și bara de sus a ferestrei, cu „Focus mode” aprins), cu `--card <id>` (cardul de pe masă), `--ce profesional|personal|toate`, `--tot`, `--departament <id>`, `--departamente-deschis` (lista departamentelor, desenată sub buton), `--ceas <id> --t <secunde> [--pauza]` (ceasul pornit, fără să scrie), `--terminat` (pachetul trecut), `--trage dx,dy`, `--decide`, `--timp saptamana|luna [--inapoi N]` (vederea „Timp” deschisă), `--istoric <id>` (panoul „Tot textul” cu sesiunile pasului, desenat peste pagină, fiindcă popover-ul nu se desenează fără ecran), `--latime`, `--inaltime` (implicit 1440 × 900). Cifrele: `--pachet-cifre [--ce …] [--departament <id>] [--tot]`, `--departamente-unul-cifre [--tot]`, `--timp-cifre [--perioada saptamana|luna [--inapoi N] | --de-la … --pana-la …]`, `--ceas-bara [--pauza-pe <id>] [--captura-bara <png>]` (textul din bara de meniu și, cu `--captura-bara`, o imitație a barei și a meniului; meniul real se vede doar în aplicația pornită). Scrierile (cu `DESTINATIE_ACUM=<ISO>` pentru ora): `--incep <id> [--anuleaza]`, `--opreste [--minute N] [--scurt]`, `--continua <id>`, `--gata-unul <id> [--decis "<text>"] [--anuleaza]`, `--pastreaza <id> [--anuleaza]`, `--renunt <id>`. Un câmp de text (`--decide`) nu se desenează în captură (ImageRenderer nu desenează controalele AppKit).

## Rândul „Făcute” din Harta lunii

**Ecranul lunii (tab-ul „Decembrie”) a fost scos pe 2026-12-19** (Alex: „Aș vrea să ștergem tab-ul Decembrie, cel separat, din destinație”). Pașii lunii stau în Acum, la „<Luna> · toți pașii, în ordine”; acolo duc acum „Vezi pașii lunii” (semnalul lui Tudor, ⌥⌘3) și luna curentă din Anul. Fără intrare în meniul Mergi, fără `--ecran luna`. Harta de mai jos rămâne doar pentru proba `--zbor` și pentru `DESTINATIE_PROBA=1`; datele lunii (`luni/AAAA-LL.json`) nu s-au schimbat.

Pașii gata (și cei bifați azi în „Azi”) stau în ultimul rând al hărții, „Făcute”, în coloana săptămânii în care s-au terminat: săptămâna din `saptamani` care conține `gata_la` (v3: `inchis.data`; pentru o bifă de azi, `gata_la` din `azi.json`). O dată dinaintea lunii îl pune în prima săptămână, una de după, în ultima; fără dată, pasul stă în săptămâna planificată (`saptamana`). Regula e în `Store.saptamanaFacut`; când un pas trece pe gata cu aplicația deschisă, cardul coboară acolo (bifa se desenează, cardul zboară cu un arc, aterizează cu un pop și un licăr), doar când rândul „Făcute” e pe ecran. La deschidere nimic nu zboară; cu Reduce Motion pasul doar apare. Specificația: `team/ioana/documente/destinatie-facute-v1.md`; codul: `Facute.swift` și `Harta` din `LunaView.swift`.

Pentru verificare fără ecran: `Destinatie --zbor <idPas> --captura <fisier.gif>` desenează coborârea unui pas deschis, cadru cu cadru, și o pune într-un GIF (fără să scrie în date). `DESTINATIE_PROBA=1` (doar pe o copie a datelor, cu `DESTINATIE_DATE`) pornește aplicația cu fereastra transparentă, fără Dock, deschide Acum, derulează cea mai lungă listă până la capăt după 5 s, se închide după 12 s și scrie în stderr fiecare pas al mișcării; între timp schimbi copia datelor dintr-un script.

## Departamentele (`departamente.json`)

Sursa unică pentru planul departamentelor pe luni (fostul `echipe{}` din fișierele lunilor nu se mai citește): un fișier de lună face luna „planificată” pe ecranul Luna, deci planul pe 4 luni înainte nu stă acolo.

```json
{
  "actualizat": "2026-12-06", "public": false,
  "departamente": [
    { "id": "product", "arii": ["R1", "R2"], "obiective": ["O2"], "obiectiv": "…", "gata_inseamna": "…",
      "termen": "2027-03-31", "confirmat": false,
      "principii": [ { "titlu": "Grupuri mici", "cum": "Cel mult opt oameni la o masă.", "exemplu": "…", "sursa": "Tudor", "data": "2026-11-12", "confirmat": true } ],
      "plan": [ { "luna": "2026-12", "rezultat": "…" }, { "luna": "2027-01", "rezultat": "…", "arii": ["R1"] } ] }
  ],
  "pasi_alex": { "nota": "text liber", "product": ["d44"] }
}
```

- **`id` = slug(Categorie)** din `ECHIPA.md`. Numele, membrii și șeful NU se scriu aici: vin din `ECHIPA.md` (Categoria și săgețile). Ordinea din listă = ordinea din fișier (business-urile, după departamente).
- **`termen`** (opțional) = data de lângă „Gata înseamnă”; implicit, ultima zi a ultimei luni din `plan`. **`confirmat: false`** = obiectivul e propunerea echipei („de confirmat cu tine”).
- **`principii`** (opțional, D-152) = ce știm deja că funcționează, în ordinea din fișier: `titlu` (obligatoriu), `cum` (o frază), `exemplu`, `sursa`, `data` (AAAA-LL-ZZ), `confirmat`. Doar `confirmat: false` pune semnul „propunere”; câmpul lipsă nu pune niciun semn. `categorie` (opțional) = titlul unei zone proprii pe pagină, pe culoarea departamentului (ex. „Misiunea atelierului”): principiile cu aceeași categorie stau împreună, zonele în ordinea primei apariții, iar cele fără categorie rămân sub „Principii de lucru”. Numerele continuă de la o zonă la alta, deci ține în fișier principiile unei categorii unul după altul, ca numărul de pe ecran să fie și cel din fișier. O `categorie` goală sau de alt tip decât text înseamnă fără categorie. Când un titlu dintr-o zonă are peste 120 de caractere, toate titlurile ei scad de la 20 la 18 pt. `fara_numar: true` (opțional) = un paragraf din aceeași zonă, fără număr; următorul principiu continuă numerele. Aplicația doar le citește. Un principiu greșit sau fără titlu se sare, iar restul fișierului se citește; fără `principii`, pagina arată „Încă niciun principiu scris.” Nu intră în exportul „Cum mă organizez”, indiferent de `public`.
- **Al cui e un pas** (aceeași regulă în `Store.departament` și `departamentDe` din `cli/reguli.mjs`, testată una față de alta): 1. `departament` scris explicit pe pas sau pe lucru; 2. `pasi_alex` (pașii lui Alex, Tudor și Elena); 3. pașii personali (P1–P4) și cei fără arie nu intră în niciun departament (îi arată modulul Personal); 4. departamentul owner-ului din `ECHIPA.md`, dacă e în `departamente.json`.
- **Action planul** unui departament = pașii lui deschiși din toate lunile (și lucrurile v3 deschise cu `luna`, chiar dacă luna n-are încă fișier), după termen (fără termen la final), arie (R1…P4) și id. Aplicația scoate și pașii bifați azi.
- Se scrie cu `dest plan <id> --luna AAAA-LL --rezultat "…" [--arii R1,R2]` (sub lacăt, atomic, păstrând forma compactă a fișierului) sau de mână; `dest verifica` validează id-urile, lunile, ariile și pașii din `pasi_alex`.

- **Ce s-a închis într-o lună** (secțiunea 8 din specificație): un pas gata intră în luna lui `gata_la` (v3: `inchis.data`), altfel în luna fișierului din care vine, cu data „≈” (termenul). Lucrurile v3 închise ca renunțat sau înlocuit apar separat („închise altfel”). Aceeași atribuire pe departament ca action planul. Regula: `Store.inchise` și `inchiseDepartament` din `cli/reguli.mjs` (testate una față de alta).

Ecranul: tabul **Departamente** (⌘5; Alex, 2026-12-29: „Vreau un tab separat cu departamente, nu la echipă”). Lista în stânga, un singur departament în dreapta: obiectivul, principiile de lucru (cu „Arată sursele”) și „Planul și oamenii”, închis la pornire: oamenii, „Gata înseamnă”, luna curentă, „Apoi” și action planul (la The Wise, și listele board-ului). Click pe numele unui departament din organigramă deschide tabul direct pe el. Departamentul ales se ține minte între porniri (`departamentAles` în preferințe, altă cheie decât filtrul din Focus mode); planul deschis și sursele, doar cât rulează aplicația. În luna curentă, rândul „N făcute în <lună> ›” deschide panoul „Făcute” (în dreapta, ca fișa; ← → sau ‹ › schimbă luna, de la prima lună din plan până la cea curentă; Esc îl închide). Specificația: `team/ioana/documente/destinatie-departamente-v2.md`; codul: `DepartamenteView.swift` (ecranul), `Departamente.swift` (regulile din afara ecranului), `ProbaDepartamente.swift` (fără ecran).

Bara de sus are 8 butoane și încape la 1100 pt și cu ceasul pornit: sub 1280 pt lățime de fereastră, pastila ceasului arată doar timpul. Un buton nou sau un nume mai lung se verifică întâi cu `DESTINATIE_PROBA=departamente` (pe o copie a datelor): fereastra reală, invizibilă, scrie la 1100, 1279, 1280 și 1440 pt dacă bara a ajuns în meniul „»”, apoi ce face fiecare tastă.

Captura: `Destinatie --captura <png> --ecran departamente` (fereastra întreagă, implicit 1440 × 900; `--latime`, `--inaltime`), cu `--departament <id>`, `--plan-deschis`, `--surse`, `--ceas <id>` (pastila ceasului în bară); `--ecran echipa --fata departamente` face același lucru. `--lista <departament>` desenează panoul „Făcute” deschis pe luna curentă (`DESTINATIE_LUNA` alege alta). Pe o copie a datelor din afara repo-ului, dă și `DESTINATIE_REPO=<repo>`, altfel lipsesc numele și oamenii. `Destinatie --departamente-cifre` scrie action planurile și ce s-a închis în luna curentă, ca JSON (testul din `cli/teste` le compară cu `reguli.mjs`, dacă aplicația e construită); `--departamente-ecran-cifre` scrie grupele și principiile citite, în ordinea, cu numerele și mărimea titlurilor de pe ecran, și rândul „Planul și oamenii”, iar `--reia-cifre '<json>'` ce ecran se reia după repornire (`cli/teste/departamente-ecran.test.mjs`).

### Business-urile (D-118; coloana cu două grupe, Alex, 2026-12-30)

Coloana din tab are două grupe: „Departamente” și „Business-uri”. Un business (The Wise) e un departament cu `"tip": "business"`, scris doar în `departamente.json`; orice altă valoare sau lipsa înseamnă departament. Are de obicei `"oameni": "Alex și Andreea"`, `"oameni_rol": "co-fondatori"`, `"ajuta": ["ana", "daria", "matei"]` (slug-urile agenților care ajută) și nu trebuie să fie o Categorie din `ECHIPA.md`. Ordinea de pe ecran, și la ↑ ↓: întâi departamentele, apoi business-urile, fiecare în ordinea din fișier (`Store.departamenteInOrdine`). O grupă goală nu își arată antetul. În organigramă, business-urile stau pe același rând, după departamente, dar fără șină, pentru că nu sunt sub Tudor; un departament fără agenți, cu `oameni` și fără `tip`, rămâne pe șină. În filtrul din Focus mode stau după departamente, între două linii. Culoarea se alege după id în `C.departament` (`Theme.swift`); un id nou e gri până primește una. `dest verifica` dă atenționare la un `tip` necunoscut și la un business fără `oameni`, și verifică slug-urile din `ajuta`.

Doar The Wise are și un board: action planul lui = pașii din Destinație ai departamentului (`departament` sau `pasi_alex["the-wise"]`) plus cardurile din „Doing” și „(Weekly) Priorities” de pe board-ul WISE (`externe/wise.json`). Sub el, „N mai târziu ›” (Backlog) și „N în așteptare ›” (Parked) deschid lista de pe board; Deciziile nu apar. Done intră în „făcute în lună”.

## Board-urile citite: `externe/` (WISE, Health și planul de social media)

Pe Trello doar citim. `cli/importa-board.mjs` transformă exportul unui board (luat prin conectorul Trello) într-un instantaneu `externe/<board>.json`. Fiecare rulare îl rescrie întreg, deci nu apar dubluri. Linkurile sunt scoase (`faraLinkuri`); nu se păstrează nici URL-ul cardului (de aici: fără click spre Trello; proveniența e doar iconița cu tooltip).

Un card: `id`, `titlu` (fără prefixul de owner), `owner` (`alex`, `andreea`, `alex+andreea`, din prefixul „Alex –”, „Andreea:”, „Alex + Andreea –”, apoi din membri; pe Health, implicit `alex`), `lista`, `stare` (`action plan`, `mai târziu`, `în așteptare`, `închis`, `decizie`), `lucru` (`în lucru` / `de făcut`), `ordine` (lista, apoi poziția pe board), `termen`, `inchis_la` (ziua mutării în Done, din istoric; altfel ultima activitate, cu `inchis_aprox: true`, afișat „≈”), `ultima_activitate`, `descriere` (opțional, 2026-12-22: descrierea din Trello fără markdown și fără niciun link, cel mult 800 de caractere; lipsește când cardul n-are descriere), `public: false`. Cardurile arhivate și cele cu „[DUPLICAT” nu intră.

| Board | Unde intră | Listele |
|---|---|---|
| WISE | `departament: the-wise` | Doing → în lucru, (Weekly) Priorities → de făcut (action plan); Backlog → mai târziu; Parked → în așteptare; Done → închis; Decizii → decizie (nu se arată) |
| Health | `modul: personal`, `arie: P1`, `sensibil: true` | Insights 2026 și Objectives → action plan; Done → închis |
| Social Media Plan (`--board social`, `externe/social.json`) | `departament: social-media` | coloana „Social Media Plan” de pe Planning → action plan |

**Planul de social media** (Alex, 2026-12-20: „de ce nu-mi arată tot ce e în plan la social media?”) se citește dintr-o singură listă, nu dintr-un board: `lista-AAAA-LL-ZZ.json` (`{ lista, citit_la, carduri: [{ id, name }] }`, ca `trelloReadList get`; se ia cel mai nou fișier). Data e la începutul titlului: „15.12 · 👤 Alex · …” (termen; anul e cel mai aproape de ziua citirii: decembrie 2026, ianuarie 2027), „21.12 – 11.01 · …” (o perioadă: termenul e începutul), „Februarie · …” (`luna: "2027-02"`, fără termen; cardul stă în februarie), „De ales · …” (fără termen). Owner-ul vine din „👤 Alex” / „🤖 Clara”; „💡 …” e o idee, fără owner. O perioadă fără owner care spune „pauză” („Pauză de sărbători”) nu e o sarcină: importul o sare și o notează. Cardurile intră în action plan (deci și în ACUM, banda board-urilor, și în Departamente › Social Media, ca WISE), cu titlul fără dată și owner.

**„Gata” din aplicație pe un card de board:** `gata_local: "<ziua>"` pe card; aplicația și `dest` îl citesc ca închis în ziua aceea. Importul îl păstrează cât timp cardul nu vine din Done; după ce vine din Done, nu mai e nevoie de el. `dest gata-local` arată ce e de mutat.

Regula de citire e aceeași în `lucruriExterne` (cli/reguli.mjs) și `Store.pasiDin`: id-ul `<board>-<card>`; un card din action plan stă în luna termenului, dar nu înainte de luna curentă; ordinea în action plan: termenul, apoi pașii din Destinație înaintea cardurilor, apoi ordinea de pe board.

**Reîmprospătarea** (în ședința de dimineață, `docs/procese/sedinta-dimineata.md`), pentru fiecare board:

1. Conectorul Trello, `trelloReadCard` cu `action: list_by_board`, board-ul, cardurile deschise (`limit: 50`; dacă răspunsul are pagină următoare, încă o cerere) → salvat ca `.claude/agent-memory-local/destinatie-import/trello-<wise|health>/board-p1.json` (`board-p2.json` pentru a doua pagină).
2. `trelloReadBoard` cu `action: list_activity`, tipul mutărilor de card → `activ-p1.json` în același folder (de aici vine ziua mutării în Done).
3. `node apps/destinatie/cli/importa-board.mjs --board wise --trello .claude/agent-memory-local/destinatie-import/trello-wise` (și `--board health --trello …/trello-health`). `--proba` arată cifrele fără să scrie.
3b. **Planul de social media**, în fiecare dimineață: conectorul Trello, `trelloReadList` cu `action: get` pe lista „Social Media Plan” din Planning (doar id și nume) → rescrii instantaneul `.claude/agent-memory-local/destinatie-import/trello-social/lista-AAAA-LL-ZZ.json` (`{ "lista": "Social Media Plan", "citit_la": "AAAA-LL-ZZ", "carduri": [{ "id", "name" }] }`), apoi `node apps/destinatie/cli/importa-board.mjs --board social --trello .claude/agent-memory-local/destinatie-import/trello-social`.
3c. **Ce a bifat Alex în aplicație pe un card de board:** `node apps/destinatie/cli/dest.mjs gata-local` listează cardurile cu `gata_local`; ședința le mută pe Done în Trello (pe Planning, WISE sau Health), apoi rulează importul (pasul 3 / 3b), care le aduce din Done. Din aplicație nu se scrie nimic pe Trello.
4. Ora importului apare în subsolul ecranelor („Board-ul WISE citit la 07:31”); după 24 de ore, textul devine portocaliu-închis.

**După trecerea la v3 (04.01.2027):** `externe/` rămâne cum e, alături de `taskuri/`. Cardurile de pe board nu devin lucruri `dest` (nu au id `T-`, nu se închid din aplicație, nu au jurnal): sunt o vedere citită a unui board pe care lucrează și alți oameni. Dacă un board se mută cu totul în Destinație, importul lui se oprește și cardurile se trec o singură dată cu `importa.mjs`, ca Planning.

## Modulul Personal (D-118)

Ecranul Personal (⌘7): ce urmărește Alex pentru el. Sursa: cheia `personal` din `departamente.json` (`nume`, `obiectiv`, `confirmat`, `ajuta: ["suzy", "vlad", "simona"]`, `arii`: P1–P4 și `ADMIN`, fiecare cu `titlu`, `obiectiv`, `acum`). Personal e un modul, nu un departament: nu stă în `departamente[]`.

- **Ce intră** (`ariePersonal` în reguli.mjs și Store, testate una față de alta): pașii cu arie P1–P4 în coloana lor; cei fără arie și fără departament în Administrativ; board-ul Health în P1.
- **„+ Adaugă”** scrie în formatul folderului: vechi → `luni/<luna termenului>.json → pasi[]` (id `pNN`, owner Alex, săptămâna din termen, `"public": false`, `"sensibil": true` pe P1, `"sursa": "aplicatie"`); v3 → `taskuri/T-NNN.json`, exact ca `dest personal`. Fără termen: luna și săptămâna de azi. Din linia de comandă: `dest personal "<ce urmărești>" [--arie P1|P2|P3|P4] [--termen AAAA-LL-ZZ]`.
- **Căsuța** de pe lucrurile tale (nu și de pe cardurile de pe board) le închide; ce ai închis greșit se redeschide din panoul „făcute”.
- **Fără acoperire în aplicație** (Alex, 2026-12-18: „n-avem de ce în aplicație să anonimizăm task-urile mele personale. Nu mă ajută, mă încurcă.”; înlocuiește discreția D-111 din aplicație): pașii sensibili (`sensibil`, aria P1, board-ul Health) se văd cu textul lor peste tot (Unul câte unul, ceasul din bara de meniu, ACUM, coșul, Harta lunii, panourile „făcute”, fișele, vederea „Timp”), P1 se vede întreg în Personal (fără „Arată”), iar agenda ședinței nu mai estompează rândurile `{sensibil}`. Captura desenează P1 la vedere (rămâne pe Mac). **Ce pleacă în afară nu se schimbă:** câmpul `sensibil` rămâne în date, iar exportul „Cum mă organizez” lasă pe dinafară pașii sensibili și tot ce e personal. Linia de comandă (`dest lista`, `dest pachet`, `dest nu-acum`) păstrează „Pas de sănătate”, pentru că ieșirea ei ajunge la agenți și în rapoarte.

### Alimentația: „Pe farfurie” și „Ce îmi face bine” (2026-12-15)

Două secțiuni în Personal, din sesiunea de sănătate (Simona scrie fișierele, aplicația doar le citește și le arată în 1,5 s). Codul: `Nutritie.swift`. Fără fișiere, secțiunile nu apar; un fișier stricat apare ca eroare în subsolul ecranului, restul merge.

- **„Pe farfurie”** (sus, sub antet): o zi din `nutritie/zile/`. Implicit azi; dacă azi nu e notat, ultima zi de dinainte. ‹ › trec prin zilele care există, „Azi” te întoarce. Titlul zilei are anul doar când nu e anul de azi („Miercuri, 16 septembrie 2025”). Formatul: `data`, `tinte {kcal, saturate}`, `mese[] {nume, alimente[] {nume, cantitate, kcal, saturate}}`, `nota` (opțional). Un grup poate fi orice („Băuturi”); un grup cu `alimente: []` apare „de completat”. **Totalurile nu se scriu**: aplicația le calculează (ca `genereaza.mjs` al Ioanei, din care vine designul). Grăsimile saturate sunt cifra principală (inelul față de țintă), caloriile pe o bară.
- **Sportul zilei** (2026-12-17; regula din spec 10, `spec-punctaj-nutritie.md`): fișierul zilei poate avea `sport: [{nume, kcal}]`. **Sportul scade din ce s-a mâncat; ținta rămâne `tinte.kcal`**: `kcalNete = mâncat − sport` (intrările fără kcal sau cu kcal ≤ 0 se ignoră; fără `tinte.kcal`, sportul nu contează), într-un singur loc (`NutritieZi`). Blocul Calorii arată bilanțul ca cifră mare („−700 kcal”, „sub țintă”), bara (plin = net, bucata stinsă = sportul, pista = ținta; liniuța = ținta, când mâncatul trece de ea) și rândurile „2.000 mâncat − 400 alergare” / „1.600 net · ținta 2.300” (fără sport: „2.000 mâncat · ținta 2.300”; cu ≥ 3 sporturi: „− N sport”). „Mai rămân azi” nu mai există. Sportul nu intră în „Pe ce s-au dus”. Exemplu fictiv: `date-exemplu/nutritie/zile/2026-12-09.json`; testele: `cli/teste/nutritie.test.mjs` (`Destinatie --nutritie-cifre`, `--nutritie-luna-cifre`).
- **Punctajul zilei (2026-12-16; semnul din spec 10, Alex, 2026-12-17).** **Semnul arată direcția față de țintă, peste tot: + = peste țintă = roșu, − sau 0 = sub / la țintă = albastru** (`C.rosu` #C62F3B, gradient `C.coral` → `C.rosu`; albastrul `C.pro`). Bilanțul: `bilantKcal = net − ținta` (kcal), `bilantSat = total − ținta` (g). 1 punct = 1 g saturate sau 100 kcal: `round(bilantSat + max(bilantKcal / 100, −3))` (câștigul din calorii sub țintă e plafonat la −3), rotunjit ca `Math.round` din `genereaza.mjs`. Țintele vin din fișierul zilei. Zi fără alimente: „–”, nesocotită. În inel, cifra mare e bilanțul cu semn („+4 g”) și „20 din 16 g”; inelul rămâne umplut cu totalul (roșu peste țintă). Sub punctaj: „peste țintă” / „sub țintă” / „la țintă”. Un aliment care are singur ≥ ¼ din ținta de saturate e roșu. `--nutritie-cifre` dă `bilant_kcal`, `bilant_sat`, `kcal_nete` și `punctaj` cu semnul nou.
- **Săptămâna** (rândul de sub dată): L–D calendaristic, clic pe o zi = mergi la ea. **Două bare pe zi** (spec 9 și 10): stânga calorii, dreapta saturate, în puncte (1 g = 100 kcal), cu o singură scală pe săptămână; **în sus roșie = peste țintă, în jos albastră = sub**. Caloriile nu au plafon, dar partea de sub −3 (care nu intră în punctaj) e stinsă. Legenda „kcal · sat. · sus = peste țintă” e în antet; `.help` și VoiceOver spun „Calorii: 800 sub țintă · Saturate: 2 g peste țintă”. Cifrele: `bara_kcal`, `bara_sat` în `--nutritie-cifre`. **Ziua de azi e provizorie**: „Până acum”, bară stinsă, dar intră în sume cu ce e notat până acum (Alex, 2026-12-16). Suma săptămânii = zilele ei notate (și peste granița lunii); suma lunii = zilele notate ale lunii.
- **Luna** (Zi | Lună, spec 5 și 10): o bulină pe zi și comutatorul **Punctaj | Calorii | Saturate** (`nav.masuraLuna`, ținut cât e aplicația deschisă; la repornire, Punctaj). Pe Calorii, bulina arată bilanțul rotunjit la 10 („−750”), pe Saturate bilanțul în grame („+4,5”). Suma lunii (cu unitatea), coloana „Săpt.” și „N zile pe minus / pe plus” se socotesc pe măsura aleasă, din aceleași zile ca punctajul; se adună cifrele de pe buline, ca sumele să se potrivească cu grila. `--nutritie-luna-cifre [--luna-nutritie AAAA-LL]` le scrie pe toate trei, ca JSON.
- **Vederea lunii** (`Zi | Lună`, sau clic pe „săpt. … · decembrie … ›”): câte o bulină pe zi (plină albastră ≥ 0, plină roșie < 0, doar inel = azi, punctată = nenotată), suma pe săptămână în dreapta, suma lunii și câte zile pe plus / pe minus sus. ‹ › mută luna, „Azi” te duce în luna curentă, clic pe o bulină = ziua aceea. Vederea aleasă se ține cât e aplicația deschisă.
- **„Ce îmi face bine”** (jos, după grilă): `rafturi[] {id, nume, culoare, nota, alimente[] {id, nume, de_ce, cum, poza, sursa_poza, licenta}}`. `culoare` e una din `g` (verde), `t` (turcoaz), `s` (somon), `b` (afine), `r` (zmeură), `w` (grâu), ca în pagina originală, plus `m` (prună) pentru raftul `mese` (2026-12-17: mesele întregi care i-au mers bine lui Alex; în titlu se numără separat: „4 mese și 42 de alimente, pe 6 rafturi.”). Capsulele de sus lasă un singur raft (clic din nou = toate). Fără poză, cardul arată inițiala pe culoarea raftului. Sursa și licența pozei: la hover.
- **Nu intră nicăieri altundeva:** nici în export, nici în ACUM, nici în vas.

### Antrenamentele: „Sport” (2026-12-16; până pe 17.12 „La sală”)

Pe 17.12, Alex a cerut ca titlul să fie „Sport”: istoricul cuprinde orice sport (sală, padel), nu doar sala. Alex: „La sală, aș vrea să păstrăm un istoric ca să văd mereu ce antrenamente am făcut în trecut.” Spec-ul Ioanei: `spec-sala-istoric.md`; codul: `Sala.swift`. Cardul stă imediat sub „Pe farfurie”, cu același finisaj (`CardSticla`). E un jurnal, nu un tablou de bord: fără grafice, fără roșu, fără „ai ratat”.

- **Fișierul:** `sala/antrenamente.json`, scris de Vlad; aplicația doar îl citește (se reîncarcă în 1,5 s) și nu-l pune în export. Formatul: `{ "antrenamente": [ { "data": "AAAA-LL-ZZ", "ce": "…", "grupe": ["…"], "intensitate": "ușor|mediu|greu", "nota": "…" } ] }`; în afară de `data`, totul e opțional. Exemplu fictiv: `date-exemplu/sala/antrenamente.json`.
- **Ordinea o face aplicația:** cel mai nou primul (la aceeași dată, ordinea din fișier). Intrările cu data invalidă sau din viitor nu apar. `intensitate` se citește și fără diacritice; altă valoare (ex. „foarte greu”) = rândul apare fără contor.
- **Ce se vede:** propoziția lunii („3 antrenamente în decembrie.”, sau „Primul din decembrie urmează.”) și „ultimul azi / ieri / acum N zile / pe 28 noiembrie”; apoi săptămânile L–D care au antrenamente (cele goale nu apar), cu numărul total al săptămânii în dreapta; pe rând: ziua, ce, grupele (etichete neutre), intensitatea (1–3 bare + cuvântul). Ultimele 5 la vedere, restul la „încă N ›”.
- **Lunile vechi** (Alex, 2026-12-24; `Luni.swift`, `IstoricSala.vedere`): ‹ › sar din lună în lună, doar prin cele cu antrenamente. O lună veche se vede întreagă („4 antrenamente în noiembrie.”), cu săptămânile tăiate la lună („29 – 30 septembrie”), deci suma lor dă titlul. Ultimul pas spre dreapta și „Azi” te întorc la ultimele 5. Luna aleasă (`nav.lunaSala`, nil = ultimele) se uită când pleci de pe ecran.
- **Stările:** fără fișier, nimic; fișier stricat, nimic în locul cardului și eroarea în subsol; listă goală, un singur rând („Niciun antrenament notat încă. Spune-i lui Vlad ce ai lucrat.”).
- **Pe îngust** (lista sub ~760 pt) rândul trece pe două linii: (ziua · ce) sus, (grupe · intensitatea) dedesubt. Cu fereastra la minimul ei (1100 pt) lista are încă 960 pt, deci în aplicație rândul rămâne pe o linie; forma îngustă se vede doar în captură (`--ecran sala --latime 820`).

Captura: `Destinatie --captura <png> --ecran personal`; `--zi-nutritie AAAA-LL-ZZ` alege ziua, `--vedere-nutritie luna [--luna-nutritie AAAA-LL] [--masura-luna calorii|saturate]` deschide vederea lunii (pe măsura aleasă; implicit punctajul) (cu `DESTINATIE_AZI` fixezi „azi”; `date-exemplu/nutritie/zile/` are zile fictive din 30.11–10.12), `--raft <id>` lasă un singur raft; `--sala-toate` deschide toată lista „La sală”; `--luna-sala AAAA-LL` alege o lună veche (și cu `--ecran sala`), iar `--sala-luna-cifre` scrie ca JSON titlul, săgețile și săptămânile; `--latime <pt>` schimbă lățimea capturii (implicit 1440); `--ecran sala [--latime <pt>]` desenează doar cardul „La sală”; `--adauga P3` deschide câmpul de adăugare; `--lista personal:P3` deschide panoul „făcute” al ariei; `--lista the-wise --mod mai-tarziu|in-asteptare` deschide lista de pe board. Pentru teste: `--adauga-personal "<text>" [--arie] [--termen]` și `--bifa-personal <id> [--redeschide]` scriu în folder și închid aplicația; `--departamente-cifre` scrie și action planurile Personal, închisele pe arii, „mai târziu” și „în așteptare”.

## Fișa agentului (D-112)

Click pe un card din organigramă deschide fișa: rolul (`team/<slug>/profil.md`), acțiunile (pașii din `luni/*.json`, `docs/taskuri.md`, `team/<slug>/scorecard.md`), lecțiile și memoria (`.claude/agent-memory/<slug>/MEMORY.md`, `feedback_*.md`, `team/elena/documente/lectii.md`). Regulile sunt în `Destinatie/Fisa.swift`, după specificația Ioanei (`team/ioana/documente/destinatie-fisa-agentului-v1.md`). Agenții din sesiunea separată (Vlad, Simona) au doar rolul și cifrele. Fișa doar citește; se actualizează singură când se schimbă un fișier sursă.

## v3: un lucru = un fișier, comanda `dest` (D-111, în construcție)

Din v3, lucrurile (taskuri, idei, oportunități, postări, deschise sau închise) nu mai stau în `luni/*.json → pasi[]`, ci câte unul în `taskuri/<id>.json`. Fișierul lunii păstrează rezultatul și săptămânile; planurile departamentelor stau în `departamente.json`. Specificația: `team/radu/documente/aplicatie-destinatie-v1-trello.md`, secțiunea v3.

**Până la trecere (04.01.2027), folderul de date al lui Alex rămâne în formatul vechi.** Aplicația le citește pe amândouă: dacă există `taskuri/`, pașii lunii sunt lucrurile cu `luna` completată (task-uri și postări; cele închise ca „renunțat” sau „înlocuit” ies din numărătoare). În `azi.json`, rândurile pot avea `pas` (vechi) sau `task` (nou).

**Regula:** nimeni nu editează de mână fișierele din `taskuri/`. Se scrie doar cu `dest`, care validează, scrie atomic (sub lacăt, pe fișierul recitit de pe disc), crește `versiune`, adaugă rândul în jurnal și, dacă folderul e repo-ul privat de date, face commit cu numele celui care scrie.

```sh
scripts/dest ajutor                                   # toate comenzile
scripts/dest nou --tip task --titlu "…" --owner ana --luna curenta --termen 2026-12-11 --sursa wispr:2026-12-03 --cine tudor
scripts/dest intreaba T-081 "Rămâne varianta mică?" --optiuni "Da|Nu|Vorbim luni" --cine ana
scripts/dest inchide T-081 gata --cine ana            # --data AAAA-LL-ZZ = ziua terminării (gata_la), altfel azi
scripts/dest renunta d43 [--nota "…"]                 # Drop din Acum (ca aplicația; merge și pe formatul de azi)
scripts/dest amana d43 [--zile 7]                     # +1 săpt din Acum (pe o idee: revine peste 14 zile)
scripts/dest lista --deschise | --asteapta | --blocate | --backlog | --de-clasificat | --inchise --de-la 2026-11-23 [--json]
scripts/dest personal "Bilete la concert" --arie P3 --termen 2026-12-19   # Personal: owner Alex, în formatul folderului
scripts/dest verifica                                 # schema, stări, ID-uri dublate, linkuri interzise, externe/
scripts/dest sync                                     # pull --rebase + push în repo-ul privat
```

Folderul: `--date <folder>`, altfel `DESTINATIE_DATE`, altfel folderul privat implicit (ca aplicația). `DESTINATIE_AZI=AAAA-LL-ZZ` fixează ziua. `dest` refuză să scrie într-un folder încă nemigrat (cu `pasi[]`), în afară de `personal`, `renunta` și `amana`, care scriu ca aplicația, în formatul folderului.

Codul, în `cli/`:

| Fișier | Ce face |
|---|---|
| `reguli.mjs` | schema unui lucru și tot ce se calculează la citire (v3.5): blocat și de ce, „te așteaptă”, „în mișcare”, „gata” pe lună, progresul ariilor, echipa dedusă din `ECHIPA.md`, departamentul și action planul, intersecțiile, ideile, „nimic pierdut”, închisele |
| `date.mjs` | folderul de date, lacătul, scrierea atomică, ID-ul următor, commit-ul în repo-ul privat |
| `dest.mjs` | comanda |
| `migreaza.mjs` | `pasi[]` → `taskuri/`, o singură dată, pe o copie; un pas gata cu `gata_la` se închide în ziua aceea (`inchis.data`), fără el data e estimată (termenul trecut sau ziua migrării); un pas „renunțat” (Drop) se închide „renunțat”, cu nota Drop; `amanat` rămâne |
| `importa.mjs` | importul din panourile repo-ului și din Trello Planning (citit înainte, prin conector, într-un folder privat); repetabil; scrie un raport privat cu cifrele pe listă |
| `importa-board.mjs` | instantaneul unui board citit (WISE, Health) sau al planului de social media (`--board social`) în `externe/`; rescris întreg la fiecare rulare, cu `gata_local` păstrat |
| `teste/` | `node --test apps/destinatie/cli/teste/*.test.mjs`, pe `date-exemplu/` (inventate) |

`date-exemplu/` e deja în format v3: `taskuri/` are 26 de lucruri inventate, care acoperă fiecare regulă din v3.5.

**Captura lunii** (`--ecran luna`) nu mai există de la 2026-12-19. Migrarea s-a verificat așa: capturile Destinație, lunii, Echipa și ale fișei, plus `--fise-cifre`, ies identice octet cu octet înainte și după migrare.

## Fonturi

Sora și Inter Tight (SIL Open Font License, licențele în `Destinatie/Fonturi/`), aceleași ca pe site.
