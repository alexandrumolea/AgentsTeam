# Aplicația Destinație v2: taskurile se mută din Trello (arhitectura)

> **Autor:** Radu. **Data:** 2026-12-03. **Status:** propunere pentru D-106, așteaptă 3 decizii de la Alex (la final). Abia după aceea merge la Ioana (UI) și la Mike (cod).
> **Pornește de la:** [aplicatie-destinatie-v0.md](aplicatie-destinatie-v0.md) (structura v1, D-105), `apps/destinatie/README.md` și raportul lui Mike (`team/mike/documente/aplicatie-destinatie-v1.md`).
> **Repo public:** aici stau doar structura și numerele. Fără titluri de carduri, clienți, sume, date de sănătate sau linkuri Trello.

## Ce cere Alex, în cuvintele lui (2026-12-03)
„Ce ar presupune să mutăm tot trello acolo și să avem totul în timp real în aplicația noastră, nu în trello?” și „Aș vrea să mutăm și Health, că ele țin de personal. Trebuie să avem foarte multă grijă ca aplicația pe care o facem să poată fi accesată și de pe telefon ulterior, să puteți avea acces și voi la ea și să lucrăm în ea. Și neapărat să rămână o variantă foarte, foarte bine structurată.”

**Cum arată „gata”:** Alex deschide aplicația și vede întâi destinația, apoi tot ce se mișcă, în timp real. Agenții scriu în același loc. Trello „Planning” și „Health” nu mai sunt deschise pentru muncă. Fiecare task există într-un singur loc.

**Pe scurt, propunerea:**
1. **Un task = un fișier JSON** (`taskuri/<id>.json`). Pașii lunii devin taskuri cu `luna` completată. Backlog, In Delivery și Done nu mai sunt coloane, ci se calculează din două câmpuri.
2. **Datele stau într-un repo GitHub privat separat**, clonat exact unde stau acum (`.claude/agent-memory-local/destinatie/`). Pe Mac nu se schimbă nimic, iar istoricul, backup-ul, rutinele din cloud și telefonul devin posibile.
3. **Agenții scriu printr-o comandă mică** (`dest`), nu de mână: validează, dă ID-ul, scrie atomic și face commit.
4. **Fără coloane kanban.** Destinația rămâne primul ecran. Backlog-ul e un panou lateral, nu un ecran principal.

---

## 1. Inventarul (citit pe 2026-12-03, doar citire, nimic modificat)

### Board-ul „Planning”: 125 de carduri deschise pe 8 liste

| Listă | Carduri | Cu termen | Etichete | Prefix în titlu | Cu descriere | Cine o ține (azi) |
|---|---|---|---|---|---|---|
| My Strategy | 2 | 0 | – | fără | 1 | Alex; neatinse din august |
| Opportunities | 21 | 1 | – | 16 cu scor în titlu (`64 · …`), 5 fără | 19 | Tudor (D-100) |
| Design Needed | 0 | – | – | – | – | Alex; goală |
| Backlog | 34 | 7 | 5 albastre, 3 portocalii | 14 🤖 agent, 3 👤 Alex, 17 💡 idee | 34 | Tudor |
| In Delivery | 25 | 3 | 6 albastre, 13 portocalii | 7 🤖, 14 👤, 4 fără | 24 | Tudor |
| Done | 38 | 12 | 15 albastre, 4 portocalii | amestecat (18 fără prefix) | 26 | Tudor |
| Gave Up Opportunities | 4 | 2 | 2 portocalii | amestecat | 3 | Alex |
| Nutrition | 1 | 0 | – | fără (🍽 săptămâna) | 1 | Simona (meniul săptămânii) |

**Cum se folosesc câmpurile pe „Planning”:**
- **Owner:** doar prin prefixul din titlu (🤖 agent / 👤 Alex / 💡 idee) și culoarea etichetei (albastru = agent, portocaliu = Alex). Câmpul „Members” nu e folosit (0 carduri). Etichetele nu au nume; restul culorilor au 0 utilizări.
- **Termen:** 23 de carduri cu termen în total, 0 întârziate pe listele active.
- **Câmpuri personalizate:** niciunul.
- **Descrierea:** pe aproape toate cardurile active, cu mediana de ~380 de caractere (ce e, ce urmează, sursa).
- **Comentariile sunt jurnalul real:** ~40 de comentarii pe ~20 de carduri, aproape toate din ultimele 3 săptămâni, în formatul `ZZ.LL (Tudor): …`. Conțin starea la zi, rezumatele întâlnirilor (cu liste de pași `- [ ]`) și ce așteaptă după Alex. Toate sunt scrise din contul lui Alex (agenții scriu prin conectorul lui).
- **Checklisturi:** unul singur (lista de cumpărături din Nutrition). **Atașamente:** unul singur (din septembrie).
- **ID-uri din repo:** 43 de carduri au T- sau I- în titlu (25 în Backlog, 11 în In Delivery, 7 în Done).
- **Activitate:** toate cardurile de pe Backlog, In Delivery și Opportunities au fost atinse în ultimele 30 de zile. Board-ul e viu.

### Board-ul „Health”: 9 carduri deschise pe 3 liste

| Listă | Carduri | Ce sunt (doar tipul) |
|---|---|---|
| Insights 2026 | 7 | note și programări; 3 au dată de început (programări), 1 are o listă recurentă |
| Objectives | 0 | goală |
| Done | 2 | ambele bifate ca terminate |

- 2 etichete cu nume (categorii de sănătate), 6 culori nefolosite. Fără câmpuri personalizate, fără comentarii, cu 1 checklist și 1 card cu descriere.
- **Board-ul e adormit:** ultima activitate e din octombrie 2026. Munca vie de sănătate stă azi în notele private ale lui Vlad și Simona și în lista Nutrition de pe „Planning”.

### Ce rămâne în Trello (D-106)
Board-urile Wise („WISE”, „Wise Pipeline”, „WISE TEAM”, „Workshop The WISE”) rămân în Trello, doar de citit pentru noi. Tot ce face echipa pentru Wise e deja pe „Planning” și se mută odată cu el.

### Ce înseamnă inventarul pentru model
1. **Trebuie migrate cu adevărat ~90 de lucruri:** 34 + 25 + 21 + 1 de pe Planning și 7 de pe Health. Done (38) și Gave Up (4) sunt istoric.
2. **Comentariile sunt mai importante decât checklisturile.** Taskul are nevoie de un **jurnal** datat, nu de un sistem de comentarii.
3. **Owner-ul e azi un prefix scris de mână**, iar „al cui e rândul” e amestecat cu „cine răspunde”. În aplicație le despărțim (`owner` + starea `așteaptă după Alex`).
4. **Trello amestecă trei tipuri:** taskuri, idei (💡) și oportunități (scor). Le păstrăm într-un singur loc, cu un câmp `tip`.

---

## 2. Modelul de taskuri

### Principiul
**Un task = un fișier.** `taskuri/<id>.json`. Regula 7 („o schimbare = un fișier editat”) devine literală. Doi oameni care lucrează la două taskuri diferite nu se calcă niciodată pe picioare. Istoricul git arată fiecare task separat.

### Câmpurile

```json
{
  "id": "t-261203-k4f2",
  "tip": "task",
  "titlu": "<ce e, scurt>",
  "arie": "R2",
  "owner": "mike",
  "stare": "în lucru",
  "luna": "2026-12",
  "saptamana": "S2",
  "termen": "2026-12-11",
  "descriere": "<2–4 rânduri: ce e, ce urmează, de la cine se așteaptă>",
  "checklist": [ { "text": "<…>", "bifat": false } ],
  "jurnal": [ { "data": "2026-12-03", "cine": "tudor", "text": "<starea la zi>" } ],
  "legaturi": ["T-063", "D-106"],
  "scor": null,
  "sensibil": false,
  "public": false,
  "creat": "2026-12-03",
  "actualizat": "2026-12-03T09:41:00+02:00",
  "versiune": 4
}
```

| Câmp | Valori | Regula |
|---|---|---|
| `id` | `t-AAMMZZ-xxxx` (data + 4 caractere aleatorii) | Îl dă comanda `dest`, nu omul. Sesiunile paralele nu se mai ciocnesc (lecția cu D-, T- luate de alte sesiuni). Pașii existenți din decembrie își păstrează ID-ul (`e01`…), ca `azi.json` să meargă mai departe. |
| `tip` | `task` · `idee` · `oportunitate` | Ideile (💡) și oportunitățile (Opportunities) stau în același folder. Oportunitățile au `scor` (`{p, d, e}`, D-100); scorul nu mai stă în titlu, aplicația îl calculează și sortează după el. |
| `arie` | `R1`–`R4`, `P1`–`P4` sau `null` | `null` = **„în afara drumului”**. E permis, dar se vede (vezi riscul de produs). Un task nou fără arie primește eticheta „de clasificat”, iar Tudor o pune la ședința de dimineață. |
| `owner` | `alex` sau numele agentului din `ECHIPA.md` | **Cine răspunde de task** (DRI). Nu se schimbă când mingea trece la Alex pentru un „da”. |
| `stare` | `de făcut` · `în lucru` · `așteaptă după Alex` · `gata` · `renunțat` | Primele patru sunt deja în aplicație. Se adaugă `renunțat` (fostul „Gave Up” sau arhivat cu motiv). `așteaptă după Alex` = mingea e la Alex, oricine ar fi owner-ul. **„Întârziat” nu se scrie,** se calculează (ca acum). |
| `luna` | `AAAA-LL` sau `null` | `null` = **Backlog**. O lună = taskul e planificat în luna aceea. |
| `saptamana` | id-ul din `saptamani[]` al lunii sau `null` | Pune taskul pe harta arii × săptămâni. Dacă lipsește, `dest` îl deduce din `termen`. |
| `termen` | `AAAA-LL-ZZ` sau `null` | La programări (Health), termenul e ziua programării. |
| `checklist` | listă de `{text, bifat}` | Opțional. Pentru meniul săptămânii, pași mici, liste de cumpărături. |
| `jurnal` | listă de `{data, cine, text}`, doar adăugare | Înlocuiește comentariile din Trello. Cel mai nou la final. Nu se rescrie, doar se adaugă. |
| `legaturi` | ID-uri din repo (T-, I-, D-) și căi private (`privat:ana/oferte/…`) | **Fără linkuri Trello, fără URL-uri Wispr** în câmpurile care pot ajunge publice. Legătura spre un card Wise: doar numele board-ului, fără link. |
| `sensibil` | `true` / `false` | `true` pentru tot ce vine din Health și din Nutrition. Nu iese niciodată în export, nu apare cu text în ședința de dimineață sau în rapoarte (vezi regulile de sănătate). |
| `public` | implicit `false` | D-105, neschimbat. |
| `versiune` | întreg, crește la fiecare scriere | Pentru scrierile simultane (secțiunea 3). |

### Backlog, In Delivery, Done: se calculează, nu se mută

Nu mai există coloane în care se mută un card. Locul taskului reiese din **două câmpuri**:

| Vederea | Regula | Echivalentul Trello |
|---|---|---|
| **Backlog** | `luna = null` și starea nu e `gata`/`renunțat` | Backlog (+ ideile 💡, + Opportunities, ca secțiuni) |
| **În lucru luna asta** (In Delivery) | `luna` = luna curentă și starea nu e `gata`/`renunțat` | In Delivery |
| **Gata** (Done) | `stare = gata` | Done |
| **Renunțat** | `stare = renunțat` | Gave Up / arhivat |

Reguli de mișcare, ca să nu existe stări ciudate:
- Când un task din Backlog trece în `în lucru`, `dest` (și aplicația) îi pune automat luna curentă. **Nimic nu e „în lucru” fără lună.**
- **Închiderea lunii** (ultima zi lucrătoare, Tudor): fiecare task deschis din luna care se încheie se mută explicit în luna următoare sau înapoi în Backlog, cu un rând în jurnal („mutat din 2026-12”). Un task mutat de 2 ori ridică un semnal (regula 2 din v0: blocat).
- Taskurile `gata` de peste 2 luni se mută la închiderea lunii în `taskuri/arhiva/AAAA-LL/`, ca folderul viu să rămână mic.

### Legătura cu pașii lunii
**Pasul lunii și taskul devin același lucru.** Azi, `luni/AAAA-LL.json` are `pasi[]`. În v2:
- `luni/AAAA-LL.json` păstrează doar `rezultat_final`, `saptamani` și `actualizat`. Lista `pasi[]` dispare.
- Un pas = un task cu `luna` completată. Harta arii × săptămâni, „Azi” și progresul citesc din `taskuri/`.
- **Progresul unei arii** rămâne „gata / planificate”, dar numără doar taskurile cu `luna` și `arie` (nu Backlog-ul, nu ideile, nu oportunitățile). Așa, 20 de idei noi nu fac să scadă inelul.
- `azi.json` nu se schimbă: rândul are `pas` = id-ul taskului (îl redenumim `task`, iar aplicația citește ambele nume o vreme).
- `castiguri.json` rămâne separat și explicit: un câștig nu e orice task terminat, ci ce a mutat o arie.

```mermaid
flowchart LR
    I["Idee / task nou<br/>(Alex, agent, ședința)"] --> B["BACKLOG<br/>luna = null"]
    B -->|„îl planificăm”<br/>primește lună + săptămână| L["LUNA<br/>harta arii × săptămâni"]
    B -->|pornește direct| L
    L -->|în fiecare dimineață<br/>3–5 rânduri| A["AZI"]
    A -->|bifa lui Alex| G["GATA"]
    L --> G
    G -->|dacă a mutat o arie| C["CÂȘTIG<br/>pe Destinație"]
    L -->|final de lună, nefăcut| N["luna următoare<br/>sau înapoi în Backlog"]
    B --> R["RENUNȚAT<br/>cu motiv în jurnal"]
```

### Fișierele, la final

```
destinatie/                  repo GitHub privat „destinatie-date” (vezi secțiunea 3)
  README.md                  schema, scurt (copiată din apps/destinatie/README.md)
  destinatie.json            neschimbat
  an.json                    neschimbat
  luni/AAAA-LL.json          rezultat_final + saptamani (fără pasi)
  taskuri/<id>.json          un task = un fișier  ← NOU
  taskuri/arhiva/AAAA-LL/    taskurile gata, vechi  ← NOU
  azi.json                   neschimbat (pas → task)
  semnale.json, castiguri.json   neschimbate
  export/                    neschimbat (D-105); taskurile sensibile nu intră niciodată
```

---

## 3. Unde stau datele

### Ce trebuie să meargă
- **(a) Timp real pe Mac:** aplicația vede imediat ce scrie un agent și invers.
- **(b) Agenții:** sesiunile Claude Code de pe Mac (azi), ședința de dimineață (task programat local, azi) și, eventual, rutinele din cloud. Toți citesc și scriu.
- **(c) Telefonul, mai târziu:** o aplicație iOS sau altă cale.
- **Mereu:** datele rămân private (D-105) și nu intră niciodată în repo-ul public AgentsTeam. Scrierile simultane nu pierd nimic. Avem istoric și backup.

### Comparația

| | (a) Mac în timp real | (b) agenți locali | (b) rutine cloud | (c) telefon | Scrieri simultane | Istoric + backup | Cost / complexitate |
|---|---|---|---|---|---|---|---|
| **1. Folderul local de acum** | da | da | **nu** | **nu** | slab (doar „recitește înainte să scrii”) | **nu** (doar Time Machine) | zero |
| **2. Repo GitHub privat separat, clonat în folderul de acum** | da (e tot un folder local) | da | **da** (clonează repo-ul) | da, prin API-ul GitHub (aplicația iOS) | bine: un fișier pe task + `versiune` + git | **da**, complet, pe fiecare task | mic: un repo, un pas de sincronizare |
| **3. iCloud Drive** | da | da (dacă fișierele stau descărcate) | **nu** (cloud-ul nu vede iCloud) | da, nativ | slab: iCloud face „copii de conflict” în tăcere | backup da, istoric nu | mic, dar cu capcane (fișiere „evacuate” de pe disc; git în iCloud se strică) |
| **4. Bază de date în cloud** (Supabase, CloudKit) | da | prin API/MCP | da | da, nativ | foarte bine | da | **mare:** serviciu extern, date de sănătate la un terț, cod mult, abonament |

### Recomandarea: varianta 2, repo GitHub privat separat, doar pentru date

- **Pe Mac nu se schimbă nimic.** Repo-ul `destinatie-date` (privat) se clonează exact în `.claude/agent-memory-local/destinatie/`, care e deja ignorat de repo-ul public. Aplicația citește același folder. Un repo git în interiorul unui folder ignorat nu intră niciodată în AgentsTeam. Mike verifică asta cu `scripts/verifica-public.sh`.
- **Agenții locali** scriu cu `dest` (mai jos), iar `dest` face și commit-ul. **Rutinele din cloud** clonează repo-ul privat, scriu cu același `dest` și fac push.
- **Sincronizarea:** aplicația face `pull --rebase` + `push` la câteva minute și imediat după o scriere a lui Alex. Folosește aceeași buclă care verifică azi discul la 1,5 s. Fără cont nou, fără serviciu nou: GitHub îl avem deja.
- **Telefonul (mai târziu):** aplicația iOS (același cod SwiftUI, țintă iPhone) citește și scrie prin API-ul GitHub, cu un token doar pentru acest repo, păstrat în Keychain. API-ul cere versiunea fișierului la fiecare scriere, deci o scriere peste o versiune mai nouă e refuzată, nu pierdută.
- **Istoric și backup:** fiecare schimbare e un commit („tudor: t-261203-k4f2 → gata”). „Ce s-a întâmplat cu taskul ăsta?” = istoricul fișierului. Backup: GitHub + Mac + Time Machine.

**De ce nu iCloud:** rutinele din cloud nu îl văd, git-ul în iCloud se strică, iar conflictele devin fișiere duplicate pe care nu le observă nimeni. iCloud ar fi alegerea bună doar dacă telefonul ar fi mai important decât agenții. **De ce nu o bază de date:** ar pune datele de sănătate la încă un terț și ar cere de 5 ori mai mult cod pentru același rezultat.

### Scrierile simultane (Alex în aplicație + un agent în același timp)

1. **Un fișier pe task.** Alex și un agent se ciocnesc doar dacă ating **același task în aceeași clipă**. Pe ~90 de taskuri vii, e rar.
2. **`versiune` (verifică, apoi scrie):** oricine scrie citește `versiune`, își face schimbarea, recitește fișierul chiar înainte de scriere și scrie doar dacă `versiune` e aceeași, cu `versiune + 1`, atomic (fișier temporar + redenumire). Dacă s-a schimbat între timp: recitește și reaplică **doar câmpul pe care l-a schimbat** (aplicația știe ce a atins Alex; `dest` știe ce a cerut agentul).
3. **Jurnalul e doar adăugare.** Două intrări scrise simultan se păstrează amândouă (reuniune, ordonată după dată).
4. **Conflict git după sincronizare** (rar: același task schimbat pe Mac și în cloud între două sincronizări): câștigă câmp cu câmp versiunea cu `actualizat` mai nou, jurnalele se unesc, iar `dest` scrie în jurnal „conflict rezolvat automat”. Nimic nu se pierde în tăcere.
5. **Fișierele comune** (`azi.json`, `semnale.json`, `castiguri.json`) rămân cum sunt azi: aplicația scrie doar câmpurile ei și recitește înainte. Le scrie un singur agent (Tudor), deci riscul e mic.

### Cum scriu agenții: comanda `dest`
Un script mic (Node, în `apps/destinatie/cli/`, fără date în repo-ul public), pe care îl folosesc toți agenții și rutinele. **Agenții nu editează JSON-ul taskurilor de mână.**

```
dest nou --titlu "<…>" --arie R2 --owner mike [--luna curenta] [--termen 2026-12-11] [--tip idee]
dest stare <id> "în lucru" | "așteaptă după Alex" | gata | renunțat  [--nota "<…>"]
dest nota <id> "<rând de jurnal>"
dest muta <id> --luna 2027-01 | --backlog | --saptamana S3
dest lista [--owner alex] [--arie R2] [--backlog] [--luna curenta] [--asteapta]
dest cauta "<cuvânt>"          (pentru regula „după o livrare: toate taskurile pe aceeași temă”)
```
Ce face `dest` la fiecare scriere: validează câmpurile (arie, owner și stare din liste fixe), dă ID-ul, completează `actualizat` și `versiune`, scrie atomic, adaugă rândul de jurnal și face commit cu numele agentului. O greșeală de format nu mai ajunge niciodată în aplicație.

---

## 4. Ce se schimbă în procese (doar lista; le schimbă Tudor după aprobare)

| Unde | Ce se schimbă |
|---|---|
| `docs/procese/sedinta-dimineata.md` | Citește taskurile din aplicație (`dest lista`), nu din Trello „Planning” și „Health”. Board-urile Wise rămân de citit în Trello. Mișcă taskurile cu `dest` (stare, notă). Scrie `azi.json` cu id-uri de task. Pașii „mută carduri în Trello” dispar. Taskurile `sensibil` apar în agendă fără text („1 programare P1 azi”). Adaugă închiderea lunii (ultima zi lucrătoare). |
| `docs/procese/trello.md` | Se arhivează. În locul lui: `docs/procese/taskuri.md` (cum arată un task, cine îl mișcă, regula „după o livrare, toate taskurile pe aceeași temă” cu `dest cauta`, închiderea lunii, ce e sensibil). |
| `docs/procese/oportunitati.md` | Scorul stă în câmpul `scor`, nu în titlu. Ordinea o face aplicația. |
| `CLAUDE.md` | Paragraful „Trello Planning” (D-074) devine „Aplicația Destinație e locul taskurilor (D-106)”. Board-urile Wise rămân de citit în Trello. Plus regula „taskurile se scriu doar cu `dest`”. |
| `docs/decizii.md` | D-074 și D-091: „înlocuită de D-106” la trecere. D-100 se actualizează (scorul e în câmp). |
| `docs/aor.md` | Rândul Opportunities și rândul de sănătate (Trello „Health” → aplicația, cu `sensibil`). |
| `docs/obiective.md` | Review-ul la 2 săptămâni citește din aplicație, nu din Trello. |
| `.claude/agents/vlad.md`, `simona.md` | Locul lor de lucru devine aria P1 din aplicație, cu `sensibil: true`. Cardul de meniu „🍽 Săptămâna” devine un task săptămânal cu checklist. Regula lor „nu creezi fără da-ul lui Alex” rămâne (în afară de meniu). |
| `docs/taskuri.md`, `docs/idei.md`, `scripts/build-echipa.mjs` | D-091 a lăsat mutarea lor neterminată. Propunerea: după trecere devin arhivă, iar pagina echipei arată din aplicație doar ce e `public: true` (prin exportul D-105). Asta e o decizie separată (transparența repo-ului public), nu pentru acum. |
| Memoria lui Tudor + definițiile agenților care menționează Trello | O trecere prin toate, în ziua trecerii. |
| **Cum scrie un agent un task nou** | `dest nou …` cu arie, owner și, dacă știe, lună sau termen. Fără arie → „de clasificat”, iar Tudor o pune dimineața. Starea la zi = `dest nota`, nu un comentariu. Gata = `dest stare <id> gata --nota "<ce s-a livrat, unde>"`. |

---

## 5. Ce adaugă Ioana (UI) și Mike (cod)

### Ioana (UI, înainte de cod)
1. **Panoul Backlog:** se deschide lateral din Luna (și cu ⌘B), nu e ecran principal. Grupat pe arii (R, P, „în afara drumului”, „de clasificat”). Secțiunile Idei și Oportunități sunt închise implicit, iar oportunitățile sunt sortate după scor.
2. **Fișa unui task** (clic pe orice task, oriunde): titlu, arie, owner, stare, lună/săptămână, termen, descriere, checklist, jurnal. Editabilă de Alex.
3. **Adăugarea rapidă:** un singur rând („+ ” sau ⌘N), cu arie opțională. Taskul ajunge în Backlog sau în săptămâna pe care e Alex. Tot restul îl completează echipa.
4. **Mutarea:** tragi un task pe o săptămână din hartă sau în Backlog; schimbi starea din fișă. Fără coloane kanban.
5. **Firul personal (P1–P4) cu Health:** taskurile sensibile se văd normal pentru Alex, dar ies blurate în capturi și export. De gândit dacă au un marcaj discret.
6. **„Așteaptă după tine”:** pe Luna, un filtru dintr-un clic (există deja filtrul pe owneri), ca Alex să vadă doar ce cere un „da”.
7. **Semnul „în afara drumului”** pe Destinație: câte taskuri în lucru nu țin de nicio arie (vezi riscul).

### Mike (cod)
1. **Stratul de date:** `taskuri/` (citire, urmărire), schema din secțiunea 2, citirea `pas`/`task` în `azi.json`, migrarea `pasi[]` → fișiere. Urmărirea discului: cu sute de fișiere, verificarea la 1,5 s pe fiecare fișier devine scumpă; trece pe FSEvents sau pe data folderului.
2. **Scrierea din aplicație:** adăugare, editare, mutare, cu `versiune` și reaplicare pe câmp. Aplicația nu mai scrie „doar 3 lucruri”; README-ul se actualizează.
3. **Comanda `dest`** (secțiunea 3), cu teste pe scrieri simultane: un agent și aplicația pe același task.
4. **Repo-ul privat `destinatie-date`** și sincronizarea (pull/push din aplicație și din `dest`), plus verificarea că nimic din el nu poate ajunge în AgentsTeam.
5. **Scriptul de import** din Trello (rulat de Tudor prin conectorul Trello, doar citire): card → task, comentarii → jurnal, prefix/etichetă → owner și stare, T-/I- din titlu → `legaturi`, scor din titlu → `scor`, linkurile scoase. Aria o propune agentul, iar ce nu e clar rămâne „de clasificat”.
6. **Exportul (D-105):** exclude `sensibil` fără excepție.
7. **Mai târziu:** ținta iOS (aceeași bază SwiftUI, prin API-ul GitHub).

### Pașii migrării, în ordine

```mermaid
flowchart TD
    P0["0 · Alex aprobă v2 + cele 3 decizii"] --> P1["1 · Ioana: fișa taskului, Backlog, adăugare rapidă (mock-up)"]
    P0 --> P2["2 · Mike: date + dest + repo privat; pașii din decembrie devin taskuri"]
    P1 --> P3["3 · Mike: UI de editare"]
    P2 --> P3
    P3 --> P4["4 · Proba: Tudor importă o copie a Planning<br/>Alex se uită 3–5 zile în paralel<br/>TRELLO RĂMÂNE SURSA"]
    P4 --> X{{"5 · TRECEREA (o luni dimineață, după „da”-ul lui Alex)<br/>import final, procesele schimbate în aceeași zi<br/>de acum, aplicația e sursa"}}
    X --> P6["6 · Health: al doilea val (Vlad + Simona, cu Alex)"]
    X --> P7["7 · Trello Planning: doar citire 2 săptămâni, apoi Alex îl închide"]
    P7 --> P8["8 · După 4 săptămâni: review (riscul de produs) și decizia pentru telefon"]
```

**Punctul de trecere, clar:** până la pasul 5, **Trello „Planning” e sursa** (D-074, D-091), iar aplicația e o copie de probă. La pasul 5, într-o singură sesiune: importul final, un card pe Planning („Mutat în aplicația Destinație din <data>”), procesele din secțiunea 4 schimbate și D-074/D-091 închise. Din acel moment nu se mai scrie nimic nou în Trello „Planning”. Dacă proba de la pasul 4 arată că Alex se întoarce în Trello ca să vadă ceva, trecerea se amână până se rezolvă lipsa.

**Ce nu migrăm:** Done (38) și Gave Up (4) rămân în Trello, ca istoric (board-ul se închide, nu se șterge). „Design Needed” e goală. „My Strategy” (2 carduri) nu e task: decide Alex (vezi decizia 2).

### Telefonul, în trepte
- **Acum, fără cod:** Alex vorbește din aplicația Claude de pe telefon cu o sesiune de pe Mac („Tudor, pune în backlog…”), iar sesiunea scrie cu `dest`.
- **După trecere:** ținta iOS, mai întâi doar citire (Destinație, Luna, Azi), apoi bifa și adăugarea rapidă.

---

## 6. Riscul de produs: aplicația nu are voie să devină un Trello mai frumos

Trello l-a obosit pe Alex pentru că arată **munca**, nu **direcția**. Dacă mutăm 90 de carduri fără reguli, mutăm și oboseala. Ce păstrăm, ca reguli de produs:

1. **Destinația e mereu primul ecran.** La pornire, la Esc, la ⌘1. Nicio setare nu o schimbă. Backlog-ul nu e ecran principal, ci un panou care se deschide din Luna.
2. **Fără coloane kanban, niciodată.** Munca se vede pe harta arii × săptămâni, adică legată de destinație. Nu există o vedere „toate taskurile pe 3 coloane”.
3. **Fiecare task își arată motivul.** Fără arie = „în afara drumului”, vizibil. Pe Destinație apare un singur număr: câte taskuri în lucru nu țin de nicio arie. Peste un prag (propun 30 % din taskurile lunii), Tudor ridică un semnal (regula 4 din v0: „nu mă îngrop în livrare”).
4. **Alex nu administrează taskuri.** Alex adaugă un rând, bifează, spune „da” și mută ce vrea. Clasificarea, jurnalul, mutările de la final de lună și curățenia le face echipa. Dacă Alex începe să completeze câmpuri, e un semnal că am greșit UI-ul.
5. **Progresul vine din ce e planificat, nu din volum.** Inelele numără doar taskurile din lună cu arie. Backlog-ul, ideile și oportunitățile nu umflă și nu scad nimic.
6. **Câștigurile rămân alese, nu automate.** Un task gata nu e automat un câștig. Altfel, Destinația se umple de bife mărunte.
7. **Verificarea după 4 săptămâni** (pasul 8): de câte ori a deschis Alex Backlog-ul față de Destinație, câte taskuri „în afara drumului”, dacă s-a întors vreodată în Trello. Dacă Backlog-ul a devenit casa, simplificăm. Nu adăugăm.

---

## Decizii pentru Alex (3)

1. **Unde stau datele: un repo GitHub privat separat, doar pentru date, clonat în folderul de acum?** *Recomandarea mea: da.* E singura variantă care merge pentru Mac, pentru agenți (inclusiv cei din cloud) și, mai târziu, pentru telefon, cu istoric la fiecare task. Întrebarea delicată: **datele de sănătate intră și ele în repo-ul privat?** Recomand da, cu `sensibil: true`. Varianta mai strictă (Health doar local, nesincronizat) e posibilă, dar atunci Health nu se va vedea pe telefon.
2. **Ce mutăm:** taskurile deschise (Backlog, In Delivery), ideile, oportunitățile cu scor, meniul săptămânii și cardurile deschise din Health (~90 în total). Done și Gave Up rămân în Trello ca istoric. *Recomandarea mea: da, așa.* Pentru cele 2 carduri din „My Strategy”: le trec ca note la arii în `destinatie.json`? *Recomand da*, fiindcă sunt despre direcție, nu taskuri.
3. **Trecerea:** o probă de 3–5 zile în paralel (Trello rămâne sursa), apoi trecerea într-o luni dimineață, după „da”-ul tău. Trello „Planning” rămâne doar de citit încă 2 săptămâni, apoi îl închizi tu. *Recomandarea mea: da. Ținta: trecerea în prima luni din ianuarie 2027*, ca decembrie (cu cursurile și Wise) să nu se rupă la jumătate. Pașii 1–4 se pot face în decembrie.

## Decizia lui Alex (2026-12-04, D-111)
Da pe toate trei recomandările: datele în folderul de pe Mac, cu repo GitHub privat în spate (sănătatea inclusă, `sensibil`); mutăm tot ce e deschis; probă în paralel, apoi trecerea în prima luni din ianuarie 2027.
**Schimbare față de decizia 2:** Done și Gave Up **se mută și ele**, într-o colecție „Închise” (Alex: „Aș vrea să avem o colecție și cu tot ceea ce a fost închis, ca să putem vedea la review.”). Fiecare lucru închis păstrează data închiderii și motivul (gata / renunțat / înlocuit). De acum, nimic închis nu se șterge din aplicație. Review-ul la 2 săptămâni citește de aici ce s-a închis în perioada lui.
Alex a întrebat de ce GitHub și nu Firebase; răspunsul (Tudor, în chat): GitHub acum, fiindcă agenții sunt cei care scriu cel mai des și lucrează cu fișiere; Firebase devine alegerea bună dacă telefonul ajunge locul principal de lucru.
