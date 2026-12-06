# Destinație (aplicație de Mac)

O aplicație SwiftUI pentru macOS 26+ care arată, dintr-o privire, unde vrea să ajungă Alex și dacă ziua de azi îl duce acolo. Patru ecrane: **Destinație** (fraza, cele 2 inele, cele 8 arii), **Anul** (13 luni, fiecare se umple), **Luna** (rezultatul de la final de lună, harta arii × săptămâni, „Azi” cu bifa) și **Echipa** (organigrama, D-109: Alex, Tudor, departamentele, cu livrările fiecărui agent; a doua față, „Departamentele”, arată obiectivul, planul pe luni și action planul fiecărui departament). Structura: `team/radu/documente/aplicatie-destinatie-v0.md`, decizia D-105.

Codul de aici are doar **date de exemplu fictive** (`date-exemplu/`). Datele reale stau local, în `.claude/agent-memory-local/destinatie/`, care nu intră în git.

## Cum se construiește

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

Taste: Esc sau ⌘1 = Destinație, ⌘2 = Anul, ⌘3 = luna curentă, ⌘4 = Echipa, ⌘5 = Echipa, fața „Departamentele”.

## Fișierele

```
destinatie/
  destinatie.json     fraza, direcția (opțional), termenul și cele 8 arii (R1–R4, P1–P4)
  an.json             cele 13 luni, câte un rezultat pe fiecare fir
  luni/AAAA-LL.json   luna în detaliu: rezultatul final, săptămânile, pașii
  azi.json            ziua: rândurile din ședința de dimineață
  semnale.json        semnalele lui Tudor
  castiguri.json      câștigurile
  departamente.json   departamentele: obiectivul, planul pe luni, pașii lui Alex pe departament (opțional)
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
- **Cheia departamentului** = slug(Categorie): „Delivery – Learning Studio” → `delivery-learning-studio`. Culoarea lui e legată de cheie (`C.departament`), aceeași pe ambele fețe.
- **Livrările:** rândurile din `team/<nume>/scorecard.md` care încep cu o dată (`| 2026-12-04 | …`). Cifra mare = câte rânduri; dedesubt, data și sarcina ultimului rând. „În liniște” = nicio livrare de peste 14 zile.
- **Sesiunile private** (Scop conține „sesiune separată”, ex. Vlad și Simona): cardul arată doar cifra și data, nu ce s-a lucrat.
- Dacă un fișier lipsește sau nu se poate citi, ecranul arată ce are și scrie eroarea jos.

## Ce scrie aplicația (doar 3 lucruri)

| Fișier | Câmp | Când |
|---|---|---|
| `azi.json` | `bifat`, `gata_la` | Alex bifează un rând (`gata_la` = ziua de azi; la debifare se șterge) |
| `semnale.json` | `raspuns_alex`, `data_raspuns`, `stare: "închis"` | „Ok, ajustăm” sau „E ok așa” |
| `castiguri.json` | un element nou | „+ Câștig” pe ecranul lunii |

Înainte să scrie, aplicația recitește fișierul de pe disc, ca să nu șteargă ce a scris un agent între timp. Cheile ies în ordine alfabetică.

Un rând bifat în `azi.json` care are `pas` (id-ul unui pas din luna curentă) face pasul să apară „gata” imediat. Ședința de dimineață îl trece apoi și în fișierul lunii, cu `gata_la` copiat din rând.

## Cum scrie ședința de dimineață în date

Taskul de dimineață (Tudor) actualizează trei fișiere, în ordinea asta:

1. **`luni/AAAA-LL.json` → `pasi[]`**: pentru fiecare pas care s-a mișcat, `stare` și `unde_suntem` (o propoziție la zi). Pașii bifați ieri în `azi.json` devin `"stare": "gata"`. Orice pas trecut pe gata primește și `"gata_la": "AAAA-LL-ZZ"`: cel din rândul din `azi.json` (îl scrie aplicația la bifă), altfel ziua în care ședința află că s-a făcut. Pașii vechi, fără `gata_la`, rămân în săptămâna planificată. Pași noi: un element cu `id` unic (ex. `d32`), `arie`, `saptamana` (id-ul din `saptamani[]`), `text`, `owner`, `termen` (AAAA-LL-ZZ), `stare`, `"public": false`. Actualizează și `actualizat`.
2. **`azi.json`**: rescris complet, cu `data` de azi și 3–5 `randuri`. Fiecare rând: `pas` (id-ul pasului, sau `null` pentru un rând fără pas), `text`, `arie` (sau `null` = „în afara drumului”), `termen`, `"bifat": false`.
3. **`semnale.json`**: un semnal nou se adaugă la final cu `id` (`S-002`…), `data`, `arie`, `text`, `"stare": "deschis"`, `"raspuns_alex": null`, `"public": false`. În `text`, `{asteapta}` devine „1 lucru” / „6 lucruri” (pașii lunii care așteaptă după Alex), deci cifra rămâne corectă și după bife. Cel mult 3 semnale deschise; aplicația îl arată pe cel mai nou. Răspunsurile lui Alex (`raspuns_alex`) se citesc a doua zi.

Luna nouă: în ultima săptămână a lunii, Tudor creează `luni/AAAA-LL.json` (cu `saptamani` și primii pași) și completează luna în `an.json`.

Scrie JSON valid (2 spații, ghilimele duble). Dacă un fișier nu se poate citi, aplicația păstrează restul și arată eroarea doar dacă lipsește `destinatie.json`.

## Exportul „Cum mă organizez” (D-105)

**Fișier → Exportă „Cum mă organizez”…** (⌘E) scrie `export/cum-ma-organizez.json` și `.html` în folderul de date, doar din elementele cu `"public": true`. Procentul ariilor cu măsură nu iese niciodată, iar orice text care pare o sumă (EUR, lei, €, $) rămâne pe dinafară chiar dacă e marcat public. Fără fereastră: `Destinatie.app/Contents/MacOS/Destinatie --exporta`.

Exportul rămâne local. Ajunge pe site doar după „da”-ul lui Alex.

## Captura fără ecran

`Destinatie.app/Contents/MacOS/Destinatie --captura <fisier.png>` desenează ecranul Destinație (1440 × 860, @2x) și închide aplicația. Cu `--ecran echipa` desenează ecranul Echipa (lățime 1440, înălțimea cât conținutul, minim 860); cu `--ecran departamente`, fața „Departamentele”. Merge și când Mac-ul e blocat sau captura de ecran nu e permisă. Capturile cu datele reale stau doar în `.claude/agent-memory-local/`.

Cu `--ecran echipa --fisa <slug>` desenează fișa agentului peste organigramă (1440 × 860); `--fisa-vedere lectii|memorie|actiuni` deschide vederea „Toate”. `Destinatie --fise-cifre` scrie cifrele de control ale fișelor (lecții, memorie, făcute, deschise), ca să le compari cu parserul de probă al Ioanei.

## Rândul „Făcute” din Harta lunii

Pașii gata (și cei bifați azi în „Azi”) stau în ultimul rând al hărții, „Făcute”, în coloana săptămânii în care s-au terminat: săptămâna din `saptamani` care conține `gata_la` (v3: `inchis.data`; pentru o bifă de azi, `gata_la` din `azi.json`). O dată dinaintea lunii îl pune în prima săptămână, una de după, în ultima; fără dată, pasul stă în săptămâna planificată (`saptamana`). Regula e în `Store.saptamanaFacut`; când un pas trece pe gata cu aplicația deschisă, cardul coboară acolo (bifa se desenează, cardul zboară cu un arc, aterizează cu un pop și un licăr), doar când rândul „Făcute” e pe ecran. La deschidere nimic nu zboară; cu Reduce Motion pasul doar apare. Specificația: `team/ioana/documente/destinatie-facute-v1.md`; codul: `Facute.swift` și `Harta` din `LunaView.swift`.

Pentru verificare fără ecran: `Destinatie --zbor <idPas> --captura <fisier.gif>` desenează coborârea unui pas deschis, cadru cu cadru, și o pune într-un GIF (fără să scrie în date). `DESTINATIE_PROBA=1` (doar pe o copie a datelor, cu `DESTINATIE_DATE`) pornește aplicația cu fereastra transparentă, fără Dock, deschide luna, derulează la „Făcute” după 5 s, se închide după 12 s și scrie în stderr fiecare pas al mișcării; între timp schimbi copia datelor dintr-un script.

## Departamentele (`departamente.json`)

Sursa unică pentru planul departamentelor pe luni (fostul `echipe{}` din fișierele lunilor nu se mai citește): un fișier de lună face luna „planificată” pe ecranul Luna, deci planul pe 4 luni înainte nu stă acolo.

```json
{
  "actualizat": "2026-12-06", "public": false,
  "departamente": [
    { "id": "product", "arii": ["R1", "R2"], "obiective": ["O2"], "obiectiv": "…", "gata_inseamna": "…",
      "termen": "2027-03-31", "confirmat": false,
      "plan": [ { "luna": "2026-12", "rezultat": "…" }, { "luna": "2027-01", "rezultat": "…", "arii": ["R1"] } ] }
  ],
  "pasi_alex": { "nota": "text liber", "product": ["d44"] }
}
```

- **`id` = slug(Categorie)** din `ECHIPA.md`. Numele, membrii și șeful NU se scriu aici: vin din `ECHIPA.md` (Categoria și săgețile). Ordinea coloanelor pe ecran = ordinea din fișier.
- **`termen`** (opțional) = data de lângă „Gata înseamnă”; implicit, ultima zi a ultimei luni din `plan`. **`confirmat: false`** = obiectivul e propunerea echipei (chenar punctat, „de confirmat cu tine”).
- **Al cui e un pas** (aceeași regulă în `Store.departament` și `departamentDe` din `cli/reguli.mjs`, testată una față de alta): 1. `departament` scris explicit pe pas sau pe lucru; 2. `pasi_alex` (pașii lui Alex, Tudor și Elena); 3. pașii personali (P1–P4) și cei fără arie nu intră nicăieri; 4. departamentul owner-ului din `ECHIPA.md`, dacă e în `departamente.json`.
- **Action planul** unui departament = pașii lui deschiși din toate lunile (și lucrurile v3 deschise cu `luna`, chiar dacă luna n-are încă fișier), după termen (fără termen la final), arie (R1…P4) și id. Aplicația scoate și pașii bifați azi.
- Se scrie cu `dest plan <id> --luna AAAA-LL --rezultat "…" [--arii R1,R2]` (sub lacăt, atomic, păstrând forma compactă a fișierului) sau de mână; `dest verifica` validează id-urile, lunile, ariile și pașii din `pasi_alex`.

- **Ce s-a închis într-o lună** (secțiunea 8 din specificație): un pas gata intră în luna lui `gata_la` (v3: `inchis.data`), altfel în luna fișierului din care vine, cu data „≈” (termenul). Lucrurile v3 închise ca renunțat sau înlocuit apar separat („închise altfel”). Aceeași atribuire pe departament ca action planul. Regula: `Store.inchise` și `inchiseDepartament` din `cli/reguli.mjs` (testate una față de alta).

Ecranul: Echipa, fața „Departamentele” (comutatorul din antet, ⌘5, sau click pe numele unui departament din organigramă). În banda lunii curente, rândul „N făcute în <lună> ›” deschide panoul „Făcute” (în dreapta, ca fișa; ← → sau ‹ › schimbă luna, de la prima lună din plan până la cea curentă; Esc îl închide). Specificația: `team/ioana/documente/destinatie-departamente-v1.md`; codul: `DepartamenteView.swift`. Captura: `Destinatie --captura <png> --ecran departamente` (sau `--ecran echipa --fata departamente`); `--lista <departament>` desenează panoul „Făcute” deschis pe luna curentă (`DESTINATIE_LUNA` alege alta). Pe o copie a datelor din afara repo-ului, dă și `DESTINATIE_REPO=<repo>`, altfel lipsesc numele și oamenii. `Destinatie --departamente-cifre` scrie action planurile și ce s-a închis în luna curentă, ca JSON (testul din `cli/teste` le compară cu `reguli.mjs`, dacă aplicația e construită).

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
scripts/dest lista --deschise | --asteapta | --blocate | --backlog | --de-clasificat | --inchise --de-la 2026-11-23 [--json]
scripts/dest verifica                                 # schema, stări, ID-uri dublate, linkuri interzise
scripts/dest sync                                     # pull --rebase + push în repo-ul privat
```

Folderul: `--date <folder>`, altfel `DESTINATIE_DATE`, altfel folderul privat implicit (ca aplicația). `DESTINATIE_AZI=AAAA-LL-ZZ` fixează ziua. `dest` refuză să scrie într-un folder încă nemigrat (cu `pasi[]`).

Codul, în `cli/`:

| Fișier | Ce face |
|---|---|
| `reguli.mjs` | schema unui lucru și tot ce se calculează la citire (v3.5): blocat și de ce, „te așteaptă”, „în mișcare”, „gata” pe lună, progresul ariilor, echipa dedusă din `ECHIPA.md`, departamentul și action planul, intersecțiile, ideile, „nimic pierdut”, închisele |
| `date.mjs` | folderul de date, lacătul, scrierea atomică, ID-ul următor, commit-ul în repo-ul privat |
| `dest.mjs` | comanda |
| `migreaza.mjs` | `pasi[]` → `taskuri/`, o singură dată, pe o copie; un pas gata cu `gata_la` se închide în ziua aceea (`inchis.data`), fără el data e estimată (termenul trecut sau ziua migrării) |
| `importa.mjs` | importul din panourile repo-ului și din Trello Planning (citit înainte, prin conector, într-un folder privat); repetabil; scrie un raport privat cu cifrele pe listă |
| `teste/` | `node --test apps/destinatie/cli/teste/*.test.mjs`, pe `date-exemplu/` (inventate) |

`date-exemplu/` e deja în format v3: `taskuri/` are 26 de lucruri inventate, care acoperă fiecare regulă din v3.5.

**Captura lunii:** `Destinatie --captura <png> --ecran luna` (cu `DESTINATIE_LUNA=AAAA-LL` pentru altă lună). Migrarea s-a verificat așa: capturile Destinație, lunii, Echipa și ale fișei, plus `--fise-cifre`, ies identice octet cu octet înainte și după migrare.

## Fonturi

Sora și Inter Tight (SIL Open Font License, licențele în `Destinatie/Fonturi/`), aceleași ca pe site.
