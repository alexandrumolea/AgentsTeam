# Aplicația Destinație v2: taskurile se mută din Trello (arhitectura)

> **Autor:** Radu. **Data:** 2026-12-03, completat pe 2026-12-04. **Status:** direcție aprobată (D-106, D-111; varianta A a ecranelor, 04.12). **Pentru Mike, citește întâi secțiunea [v3](#v3-după-alegerea-lui-alex-2026-12-04)**: ea e modelul final și planul de construcție. Secțiunile 1–6 rămân ca istoric și ca justificare.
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

---

## v3 (după alegerea lui Alex, 2026-12-04)

> **Pentru Mike:** asta e specificația de construit. Tot ce contrazice secțiunile 1–6 de mai sus se citește de aici.
> **Ecranele:** mock-up-ul Ioanei, varianta A (planșele A1, A2, C1–C4). E privat (are date reale), deci îl deschizi din folderul privat al lui Tudor, `aplicatie-destinatie/v3-fara-trello/`. Aici nu copiem nimic din el.
> **Exemplele de mai jos sunt inventate.** În repo nu intră nume de clienți, sume sau linkuri Trello.

### Ce vrea Alex, în cuvintele lui
„Eu dau către tine toate ideile care îmi trec prin cap și, la un moment dat, le pierd evidența. Îmi trebuie o cale în dashboard […] prin care să văd foarte ușor pe unde suntem, să putem orchestra lucrurile.” Și: „Aș vrea să avem o colecție și cu tot ceea ce a fost închis, ca să putem vedea la review.” De azi, Tudor închide tot ce spune Alex (D-112).

**Cum arată „gata” pentru Alex:** deschide aplicația, vede destinația și, în dreapta, „unde suntem”: ce îl așteaptă, ce s-a blocat și de ce. Tot ce a spus în chat, în Wispr sau în aplicație are un loc și o stare. Nimic închis nu dispare.

### v3.0 Ce a ales Alex și ce am luat implicit
**Ales de Alex (04.12):**
1. **Varianta A.** Destinația rămâne primul ecran, cu panoul „Unde suntem” în dreapta (A1). Mai sunt ecranul **Echipele** (A2), panoul **Ideile** (C1, ⌘I), **fișa** unui lucru (C2), **adăugarea rapidă** (C3, ⌘N) și panoul **Închise** (C4, ⌘J).
2. **Ideile au 5 stări:** nouă, aleasă, în lucru, gata, lăsată. Stările vechi se mapează așa: „în analiză” devine „în lucru”; „parcată”, „în așteptare” și „respinsă” devin „lăsată”, cu motivul în notă.
3. **Motivele de închidere:** gata, renunțat, înlocuit. O postare publicată se închide ca „gata” și apare cu eticheta „postare publicată”.
4. **Pașii lui Alex** stau în luna curentă (Decembrie). La Echipele apare doar ce îi cer echipele.
5. **Datele** stau fizic în folderul aplicației de pe Mac. În spate e un repo GitHub privat, doar pentru date (D-111).

**Luat implicit** (Alex poate schimba oricând; fiecare punct se schimbă într-un singur loc):
6. **Un singur șir de ID-uri.** Ideile continuă `I-NNN` (de la I-034). Tot restul (taskuri, oportunități, postări) continuă `T-NNN` (de la T-073). Pașii de acum își păstrează ID-ul (`d01`…`d42`). Alex și agenții știu deja aceste prefixe.
7. **`docs/idei.md` și `docs/taskuri.md` se mută în aplicație la trecere** (D-109: fără dubluri). În repo-ul public rămân ca arhivă, cu un rând care trimite la aplicație. **Consecința:** ideile și taskurile nu mai sunt la vedere în repo-ul public. Pot reapărea prin exportul D-105, doar ce e marcat `public: true`.
8. **„Gata” de pe A1** numără ce s-a închis ca „gata” în luna curentă. Clicul deschide Închise pe fila lunii. Review-ul la 2 săptămâni folosește fila lui.
9. **Health intră în al doilea val** (pasul 6 din v2), în ianuarie, în sesiunea cu Vlad și Simona. Planning se mută primul.
10. **Aplicația nu scrie singură în fișierele de lucruri:** cheamă comanda `dest`, la fel ca agenții. Validarea și ID-urile se scriu într-un singur loc (v3.6).

### v3.1 Fișierele

```
destinatie/                       = .claude/agent-memory-local/destinatie/  (repo privat „destinatie-date”)
  README.md                       schema pe scurt (copia din apps/destinatie/README.md)
  .gitignore                      export/
  destinatie.json                 neschimbat; ariile primesc câmpul opțional `nota` (cele 2 carduri din „My Strategy”)
  an.json                         neschimbat
  luni/AAAA-LL.json               rezultat_final, saptamani, echipe{}   ← `pasi[]` dispare, apare `echipe`
  taskuri/<id>.json               UN LUCRU = UN FIȘIER: task, idee, oportunitate, postare, deschise sau închise
  azi.json                        neschimbat; câmpul `pas` se cheamă acum `task` (aplicația le citește pe amândouă)
  semnale.json, castiguri.json    neschimbate
  export/                         neschimbat (D-105); nu intră în repo-ul privat
```

**Ce se schimbă față de v2:**
- Nu mai există `taskuri/arhiva/`: lucrurile închise rămân în `taskuri/`. Așa colecția „Închise” e doar un filtru. Câteva mii de fișiere mici se citesc fără probleme dacă aplicația urmărește folderul cu FSEvents.
- Folderul se cheamă tot `taskuri/` (așa apare și în fișa Ioanei), deși conține și idei, oportunități și postări.

```mermaid
flowchart LR
    D["destinatie.json<br/>fraza, direcția, 8 arii"] --> L["luni/AAAA-LL.json<br/>rezultatul lunii, săptămâni,<br/>echipe{rezultat, arii}"]
    L --> T["taskuri/&lt;id&gt;.json<br/>task · idee · oportunitate · postare<br/>(deschise și închise)"]
    E["ECHIPA.md<br/>(repo public)"] -.->|„echipa” se deduce<br/>din owner| T
    T -->|depinde_de| T
    T --> AZI["azi.json<br/>3–5 rânduri cu id de task"]
    T --> C["castiguri.json<br/>(ales, nu automat)"]
```

### v3.2 Un lucru = un fișier: câmpurile

```json
{
  "id": "T-081",
  "tip": "task",
  "titlu": "<oferta pentru un client, în două formate>",
  "owner": "ana",
  "arie": "R4",
  "stare": "așteaptă după Alex",
  "stare_din": "2026-12-04",
  "luna": "2026-12",
  "saptamana": "S1",
  "termen": "2026-12-07",
  "descriere": "<2–4 rânduri: ce e, ce urmează>",
  "intrebare": {
    "text": "<o întrebare cu răspuns scurt?>",
    "optiuni": ["<da, rămâne>", "<nu, doar varianta mare>", "Vorbim luni"],
    "raspuns": null,
    "data_raspuns": null
  },
  "depinde_de": [],
  "raspuns_extern": null,
  "sursa": { "canal": "wispr", "data": "2026-12-02", "nota": "<ședința cu Tudor>" },
  "checklist": [],
  "jurnal": [
    { "data": "2026-12-02", "cine": "tudor", "text": "<din Wispr: ce s-a cerut>" },
    { "data": "2026-12-03", "cine": "ana", "text": "<draftul e gata, după grila de tarife>" }
  ],
  "legaturi": ["D-111", "privat:ana/oferte/<…>"],
  "inchis": null,
  "sensibil": false,
  "public": false,
  "creat": "2026-12-02",
  "actualizat": "2026-12-04T09:41:00+02:00",
  "versiune": 5
}
```

**Regula generală:** câmpurile goale pot lipsi din fișier, iar aplicația le citește ca `null` sau listă goală. `dest` scrie mereu `id`, `tip`, `titlu`, `stare`, `creat`, `actualizat` și `versiune`.

| Câmp | Valori | Regula |
|---|---|---|
| `id` | `T-NNN`, `I-NNN` (idei), `dNN` (pașii vechi) | Îl dă `dest`: face `pull`, ia maximul +1 și blochează local cât scrie. Dacă la `push` se ciocnește cu un ID dat între timp în cloud, `dest` renumerotează lucrul nou (are câteva minute) și notează în jurnal „renumerotat din T-…”. Numele fișierului e mereu `<id>.json`. |
| `tip` | `task` · `idee` · `oportunitate` · `postare` | Fixează ce stări sunt permise și ce câmpuri în plus are lucrul (mai jos). |
| `owner` | `alex` sau un agent din `ECHIPA.md` (slug: `ana`, `mike`…) | **DRI-ul**, un singur om. Nu se schimbă când mingea trece la Alex. Dacă lipsește (adăugat de Alex din aplicație), lucrul apare la „de clasificat” până îl pune Tudor. |
| `arie` | `R1`–`R4`, `P1`–`P4` sau `null` | `null` înseamnă „în afara drumului”. E permis, dar se numără (A1). Ideile pot rămâne fără arie. |
| `stare` | vezi tabelul de stări | „Blocat” și „întârziat” **nu se scriu niciodată**: se calculează (v3.5). |
| `stare_din` | `AAAA-LL-ZZ` | O pune `dest` la fiecare schimbare de stare. Din el ies „te așteaptă din 04.12” și „stau de peste 14 zile”. |
| `luna`, `saptamana` | `AAAA-LL` / `S1`… sau `null` | Ca în v2: `luna: null` înseamnă Backlog. **Nimic nu e „în lucru” fără lună** (cu excepția ideilor). Dacă `saptamana` lipsește, `dest` o deduce din `termen`. |
| `termen` | `AAAA-LL-ZZ` sau `null` | La postări: data publicării. La programări: ziua programării. |
| `intrebare` | `{text, optiuni[≤3], raspuns, data_raspuns}` | Opțional. E caseta „Ce îți cere” din fișă (C2). O scrie owner-ul când trece lucrul în „așteaptă după Alex”. Fără întrebare, fișa arată două butoane: „Da” și „Vorbim”. |
| `depinde_de` | listă de ID-uri | Ce trebuie să existe înainte. Din câmpul ăsta ies intersecțiile dintre echipe și o parte din „blocat”. Se scrie la taskul care **așteaptă**, nu la cel care dă. |
| `raspuns_extern` | `{de_la, din}` sau `null` | Un răspuns așteptat din afara echipei (de la un client sau un partener). `de_la` e un cuvânt generic (`client`, `partener`), iar numele real stă în descriere, adică în datele private. Se șterge când vine răspunsul, cu un rând în jurnal. |
| `sursa` | `{canal, data, nota}` | `canal`: `chat` · `wispr` · `aplicatie` · `sedinta` · `email` · `agent` · `istoric` (importat, sursa necunoscută). **Obligatoriu pentru tot ce vine de la Alex** (D-112). Din el se face „Nimic pierdut”. |
| `jurnal` | `[{data, cine, text}]`, doar adăugare | Ca în v2. Răspunsurile lui Alex din aplicație intră aici automat (`cine: "alex"`). |
| `legaturi` | ID-uri (D-, T-, I-, d), căi private `privat:…` | Fără linkuri Trello și fără URL-uri Wispr. |
| `inchis` | `null` sau `{data, motiv, nota, inlocuit_de}` | Vezi mai jos. **Nimic nu se șterge** (D-111). |
| `sensibil` | `true`/`false` | Ca în v2. Lucrurile sensibile nu apar niciodată în export, iar în agenda de dimineață apar fără text. Nu apar la Echipele. |
| `public` | implicit `false` | D-105. |
| `import` | `{din: "trello", card, lista, proba}` sau lipsă | Doar pentru lucrurile importate (v3.7). Face importul repetabil. Nu iese niciodată în export. |
| `versiune`, `actualizat` | | Ca în v2 (scrieri simultane). |

**Câmpuri în plus, pe tip:**
- `oportunitate`: `scor: {p, d, e, d_confirmat}`, fiecare de la 1 la 5 (D-100). Scorul = P × D × (6 − E) **se calculează**, nu se scrie, iar lista se ordonează după el. `d_confirmat: false` înseamnă că dezirabilitatea e propunerea lui Tudor și Alex încă n-a confirmat-o.
- `postare`: `platforma` (`linkedin`, `substack`, `instagram`…). Data publicării stă în `termen`. Textul postării rămâne în calendarul Sofiei, iar în `legaturi` stă calea spre el. Aplicația ține doar data, starea și owner-ul.
- `idee`: `propusa` (data ședinței de luni în care Tudor o propune, C1) și `revino` (după „Mai târziu”: nu se mai propune înainte de data asta).

**Stările, pe tip:**

| Tip | Stări deschise | Cum se închide |
|---|---|---|
| `task`, `oportunitate`, `postare` | `de făcut` · `în lucru` · `așteaptă după Alex` | `stare: "închis"` + `inchis{}` |
| `idee` | `nouă` · `aleasă` · `în lucru` | `stare: "închis"` + `inchis{}` |

**Închiderea:** `inchis = {data, motiv: "gata" | "renunțat" | "înlocuit", nota, inlocuit_de}`. Regula e strictă: `stare: "închis"` dacă și numai dacă `inchis` nu e gol. `dest` nu scrie altfel.
- La `înlocuit`, `inlocuit_de` e obligatoriu (un ID sau o decizie: `D-099`, `T-090`).
- La `renunțat`, `nota` e obligatorie (motivul, într-o propoziție).
- **Cum se afișează:** o idee închisă cu `renunțat` sau `înlocuit` apare ca „lăsată”, iar una cu `gata` apare ca „gata”. O postare cu `gata` apare cu eticheta „postare publicată”. Etichetele nu se scriu, se deduc din `tip` și `motiv`.
- **Redeschiderea** (`dest redeschide <id>`): `inchis` intră în jurnal ca rând („închis 04.12, renunțat: …; redeschis”), apoi se golește. Starea revine la `de făcut`, respectiv `nouă`.

### v3.3 Fișierul lunii: `echipe`

```json
{
  "luna": "2027-01",
  "actualizat": "2026-12-28",
  "rezultat_final": "<ce e adevărat pe 31.01>",
  "public": false,
  "saptamani": [ { "id": "S1", "de_la": "2027-01-04", "pana_la": "2027-01-10", "titlu": "4–8 ian", "tema": "<…>" } ],
  "echipe": {
    "produs":          { "rezultat": "<ce livrează echipa până la final de lună>", "arii": ["R1", "R2"] },
    "business":        { "rezultat": "<…>", "arii": ["R4"] },
    "learning-studio": { "rezultat": "<…>", "arii": ["R4", "R2"] }
  }
}
```
- **Cheia** e categoria din `ECHIPA.md`, scrisă cu litere mici, fără diacritice, cu `-` în loc de spații: `produs`, `strategie`, `comunicare`, `business`, `learning-studio`, `coordonare`, `calitate`.
- **Cine scrie planul:** fiecare echipă își scrie rândul (șeful ei sau, dacă nu are șef, agentul principal), cu `dest plan`. Tudor și Elena le adună până pe 28 ale lunii pentru luna următoare (nota de sub A2). O echipă fără plan apare totuși la Echipele, cu rezultatul „de scris”, dacă are lucruri în luna respectivă.
- **Pașii lunii nu mai stau aici.** Un pas e un lucru cu `luna` completată (ca în v2).

### v3.4 Echipa se deduce, nu se scrie
- `owner` → categoria agentului din tabelul „Roluri” din `ECHIPA.md` (același parser ca ecranul Echipa de azi).
- `owner: "alex"` → echipa „Tu”.
- Un owner necunoscut → „de clasificat”.
- **Excepții la Echipele:** „Tu” nu apare ca rând (punctul 4 al lui Alex), iar „Sănătate personală” nu apare niciodată (lucruri sensibile). Coordonare (Tudor) și Calitate (Elena) apar doar dacă au lucruri în lună.
- **Un agent schimbat de echipă** în `ECHIPA.md` își mută automat toate lucrurile. Nu se rescrie niciun fișier.

### v3.5 Regulile de calcul

Toate se calculează la citire. Nimic din tabelul de mai jos nu se scrie în fișiere. „Azi” înseamnă data locală a Mac-ului.

| Ce | Regula |
|---|---|
| **Deschis** | `stare ≠ închis`. |
| **Întârziat** | deschis, `termen < azi`. |
| **Blocat** | deschis și cel puțin una dintre: **(a)** întârziat; **(b)** `raspuns_extern.din` e la 5 zile sau mai mult în urmă; **(c)** are în `depinde_de` un lucru care fie e închis ca `renunțat` sau `înlocuit` (trebuie replanificat), fie e deschis și se află într-una din situațiile: așteaptă după Alex, e el însuși blocat, are termenul după termenul taskului care așteaptă, sau săptămâna acestui task a început deja. |
| **De ce e blocat** (textul roșu din A1) | (a) „termen trecut din <data>”; (b) „niciun răspuns din <data> (<n> zile)”; (c) „stă după <titlul dependenței>”. Dacă ce deblochează e la Alex (owner `alex` sau stare „așteaptă după Alex”), se adaugă „pasul e al tău”. Dacă sunt mai multe motive, se arată primul în ordinea (c), (b), (a). |
| **Te așteaptă** | deschis, `stare = așteaptă după Alex`, orice tip în afară de idee, din orice lună sau din Backlog. **Ordinea:** după termen (cele fără termen la final), apoi după `stare_din`, cel mai vechi primul. Pe rând se văd echipa owner-ului și „din <stare_din>” sau termenul. |
| **Ale tale** („doar ale mele →”) | `owner = alex`, deschis, în luna curentă. Stau în Decembrie, nu la Echipele. |
| **În mișcare** | deschis, `stare = în lucru`, luna curentă, neblocat. |
| **Gata** (A1) | închis cu `motiv = gata` și `inchis.data` în luna curentă. |
| **„Unde suntem”** (fraza de sus din A1) | O scrie Tudor, nu aplicația. E un semnal (`semnale.json`), ca acum. Dacă nu există un semnal deschis, aplicația arată doar cifrele. |
| **În afara drumului** | lucruri din luna curentă cu `arie = null`, din totalul lucrurilor lunii. |
| **Progresul ariilor** (inele și bare) | neschimbat din v2: lucrurile cu `luna` și `arie`, de tip `task` sau `postare`, închise ca „gata” din cele planificate. Cele închise cu `renunțat` sau `înlocuit` **ies din numărătoare** (nu trag procentul în jos). Ideile și oportunitățile nu intră. |
| **Rândul unei echipe** (A2) | lucrurile lunii cu owner din echipă. Cele gata se strâng în „N gata”, restul apar ca pastile cu starea. Bara de progres e „gata din total” și are segmente pe stări. Sub numele echipei apare „<agent>: niciun pas luna asta” pentru fiecare membru fără lucruri în lună, cu excepția sesiunilor separate. |
| **Intersecțiile** („Ce îi trebuie · ce dă”) | Pentru fiecare lucru A al echipei X cu `depinde_de` pe un lucru B al echipei Y (Y ≠ X): pe rândul X apare „← de la Y: <B>” (cu ✓ dacă B e gata, cu roșu dacă B îl blochează pe A); pe rândul Y apare „→ X: <B>, <termenul lui B>”. Dacă B e al lui Alex, pe rândul X scrie „← de la tine: <B>”. Plus: fiecare lucru al echipei care așteaptă după Alex apare ca „← de la tine: <textul întrebării sau titlul>”. |
| **Ideile** (C1) | Cifrele sunt pe cele 5 stări afișate. **„Tudor îți propune”**: idei `nouă` cu `propusa` = ședința de luni din săptămâna asta, cel mult 2. **„Noi, săptămâna asta”**: `sursa.data` în ultimele 7 zile. **„Stau de peste 14 zile”**: idei `nouă` cu `stare_din` mai vechi de 14 zile. Bara cu 4 trepte: nouă = 1, aleasă = 2, în lucru = 3, gata = 4. Pe A1: „<n> noi azi” (`creat = azi`) și „<n> așteaptă să alegi” (toate ideile `nouă`). |
| **Nimic pierdut** (A1, C3) | Lucrurile cu `sursa.canal` ∈ {chat, wispr, aplicatie} și `sursa.data` ieri sau azi (lunea: de vineri până azi). „Au un loc” = au owner și stare. Lângă fiecare se vede unde a ajuns: tipul, ID-ul, starea și decizia din `legaturi`, dacă există. **Limita, spusă cinstit:** aplicația numără doar ce a scris Tudor. Faptul că fiecare lucru spus de Alex chiar a fost scris îl verifică Tudor la ședința de dimineață, din Wispr și din chat (D-112). |
| **Închise** (C4) | Filtrul e pe `inchis.data`, cu trei file: Review (cele 2 săptămâni ale review-ului), luna curentă, Tot. Grila e echipe × arii (R1–R4 și „fără arie”), cu un punct pe fiecare lucru închis, colorat după motiv. Lista din dreapta e grupată pe motiv și ordonată după dată, cea mai nouă prima. „Tot” cuprinde și istoricul importat. |

### v3.6 Ce scrie Alex din aplicație (și ce face aplicația în spate)

Alex nu completează câmpuri (regula 4 din v2). Fiecare buton are o singură comandă `dest` în spate. Aplicația o rulează ca proces (nu e în sandbox), deci validarea e una singură pentru aplicație și pentru agenți.

| Unde | Ce apasă Alex | Ce se scrie |
|---|---|---|
| Adaugă (C3, ⌘N) | scrie un rând, alege „Idee” (implicit), „De făcut”, „Oportunitate” sau „Postare”, apoi Enter | `dest nou --tip … --titlu … --sursa aplicatie` → ID nou, `owner` gol, deci intră la „de clasificat”. Tudor pune aria și owner-ul la ședință. |
| Fișa (C2) | unul dintre butoanele din „Ce îți cere” | `dest raspunde <id> "<opțiunea>"` → completează `intrebare.raspuns` și `data_raspuns`, adaugă în jurnal „alex: <opțiunea>”, iar starea devine `în lucru` (mingea se întoarce la owner). |
| Fișa unui lucru al lui Alex | „Gata” | `dest inchide <id> gata` |
| Ideile (C1) | Alege / Mai târziu / Las-o | `dest stare <id> aleasă` / `dest amana <id>` (`revino` = azi + 14 zile, plus un rând în jurnal) / `dest inchide <id> renunțat --nota "lăsată de Alex"` |
| Azi (ecranul lunii) | bifa | ca acum în `azi.json`; dacă rândul are `task`, se adaugă și `dest inchide <task> gata`. Ședința nu mai trebuie să mute bifa în fișierul lunii. |
| Semnale, câștiguri | ca acum | neschimbat |

Mutarea prin tragere pe săptămâni (din v2) **nu intră acum**: nu e în varianta A. O adăugăm doar dacă Alex o cere.

### v3.7 Cum scriu agenții și sesiunile

**Regula:** nimeni nu editează de mână fișierele din `taskuri/`. Se scrie doar prin `dest` (Node, `apps/destinatie/cli/dest.mjs`, cu scurtătura `scripts/dest`). La fiecare scriere, `dest` validează, scrie atomic, crește `versiune`, adaugă rândul în jurnal și face commit în repo-ul privat, cu numele celui care scrie (`--cine tudor`).

```
dest nou --tip task|idee|oportunitate|postare --titlu "<…>" [--owner ana] [--arie R4] [--luna curenta|2027-01]
         [--saptamana S2] [--termen 2026-12-11] [--sursa chat|wispr|aplicatie|sedinta|email|agent[:AAAA-LL-ZZ]]
         [--depinde T-081,d33] [--platforma linkedin] [--sensibil] --cine <agent>
dest stare <id> "de făcut"|"în lucru"|"așteaptă după Alex"|aleasă [--nota "<…>"]
dest intreaba <id> "<întrebarea?>" [--optiuni "<a>|<b>|Vorbim luni"]     (stare → așteaptă după Alex)
dest raspunde <id> "<opțiunea>"                                          (aplicația, în numele lui Alex)
dest asteapta-extern <id> --de-la client [--din 2026-11-27] | --primit
dest inchide <id> gata|renunțat|înlocuit [--nota "<…>"] [--inlocuit-de <id|D-…>]
dest redeschide <id> --nota "<de ce>"
dest nota <id> "<rând de jurnal>"
dest muta <id> --luna 2027-01 | --backlog | --saptamana S3
dest leaga <id> --depinde <id>[,<id>]
dest scor <id> --p 4 --d 5 --e 2 [--d-confirmat]
dest propune <id> [<id>]                                                 (Tudor, la trierea de luni)
dest amana <id>                                                          (idei: revino = +14 zile)
dest plan <echipa> --luna 2027-01 --rezultat "<…>" --arii R1,R2
dest luna-noua 2027-01                                                    (săptămânile, din calendar)
dest lista [--deschise] [--owner alex] [--echipa produs] [--asteapta] [--blocate] [--backlog]
           [--de-clasificat] [--inchise --de-la 2026-11-23 --pana-la 2026-12-04] [--json]
dest cauta "<cuvânt>"
dest verifica          (schema, stări, `inchis` ↔ `stare`, ID-uri dublate, linkuri interzise, owner-i necunoscuți)
dest sync              (pull --rebase + push; îl rulează aplicația la 5 minute și după fiecare scriere a lui Alex)
```
`dest lista` și `dest verifica` folosesc aceleași reguli din v3.5 ca aplicația. Mike le scrie o singură dată, într-un modul comun (`cli/reguli.mjs`), și le testează pe aceleași fișiere de probă (`date-exemplu/taskuri/`) ca partea din Swift.

**Cine scrie ce, de la începutul probei (18.12):**
- **Ședința de dimineață (Tudor):** citește cu `dest lista --deschise --json` și `dest verifica`. Pentru fiecare lucru spus de Alex ieri în Wispr sau în chat: întâi `dest cauta`, apoi `dest nota` pe lucrul existent sau `dest nou --sursa wispr:<data>`. Clasifică ce e „de clasificat”. Scrie `azi.json` cu `task`. Lunea, la triere: `dest propune` (cel mult 2 idei).
- **Tudor, în orice sesiune (D-112):** tot ce spune Alex primește în aceeași sesiune un lucru, cu `sursa`, owner, termen și stare. Când o decizie îl închide, folosește `dest inchide … gata --nota "D-1xx"`.
- **Agenții:** își mișcă propriile lucruri (`stare`, `nota`, `intreaba`, `inchide`). Un lucru nou pentru alt agent se scrie cu `dest nou --owner <altul> --cine <eu>`, ajunge în Backlog, iar Tudor îl triază. Asta înlocuiește, la trecere, rândurile noi din `docs/taskuri.md`.
- **Sofia:** o postare = `dest nou --tip postare --termen <data> --platforma …`. După publicare: `dest inchide <id> gata`.
- **Ultima zi lucrătoare a lunii (Tudor):** `dest luna-noua`, apoi pentru fiecare lucru deschis din luna care se încheie, `dest muta` în luna următoare sau înapoi în Backlog. Echipele își scriu `dest plan` până pe 28.
- **Rutinele din cloud** (mai târziu): clonează repo-ul privat, rulează același `dest`, fac `dest sync`.

### v3.8 Planul de construcție pentru Mike

Pași mici; fiecare se termină cu o verificare pe care o poate face oricine. **Data-limită: proba gata pe 18.12**, ca proba în paralel să ruleze în săptămâna 21–23.12, înainte de pauza de sărbători. Ioana vede randările la pașii 5 și 6 (orice schimbare vizuală trece pe la ea).

| # | Pasul | Ce face | Verificarea („gata” când…) | Până pe |
|---|---|---|---|---|
| 1 | **Stratul de date** | Modelul din v3.2 în `Model.swift`. Citirea `taskuri/` cu FSEvents. Migrarea `pasi[]` → `taskuri/dNN.json` (script, rulat o dată, pe o copie). `azi.json`: `pas` sau `task`. Fișa agentului (D-112) și ecranul lunii citesc pașii din `taskuri/`. `date-exemplu/` primește `taskuri/` cu 15–20 de lucruri inventate, care acoperă fiecare regulă din v3.5. | Captura ecranului lunii pe datele reale e **identică** înainte și după migrare; `--fise-cifre` dă aceleași cifre. | 08.12 |
| 2 | **`dest` + regulile** | Comenzile din v3.7, modulul `reguli.mjs`, testele: două scrieri simultane pe același lucru (nu se pierde nimic), ID dublat, `inchis` fără `stare`, link Trello în descriere (refuzat). | `node --test` trece; `dest verifica` pe datele migrate dă 0 erori. | 09.12 |
| 3 | **Repo-ul privat** | Repo `destinatie-date`, privat, în contul lui Alex (aprobat prin D-111). Folderul de date devine clona lui, iar `export/` e ignorat. `dest sync` și sincronizarea din aplicație la 5 minute. | `git -C <AgentsTeam> status` nu vede nimic din folderul de date; `scripts/verifica-public.sh` trece; o clonă într-un folder gol, deschisă în aplicație cu `DESTINATIE_DATE`, arată aceleași ecrane. | 10.12 |
| 4 | **Importul** | Scriptul din v3.9, rulat pe o **copie** a folderului de date. Tudor citește Trello prin conector (doar citire) într-un fișier JSON privat; scriptul îl transformă. Plus `docs/idei.md` și `docs/taskuri.md`. | Numărul de lucruri pe fiecare listă din Trello = numărul de fișiere importate cu `import.lista` respectivă. `grep -ri trello.com taskuri/` = 0. Raportul de potrivire (pași ↔ carduri) e scris, iar Tudor l-a citit. | 11.12 |
| 5 | **Ecranele 1:** Destinația cu „Unde suntem” (A1), fișa (C2), Adaugă (C3) | După planșele Ioanei. Toate scrierile trec prin `dest`. | Randarea fără ecran (`--captura`) a lui A1 pe datele de exemplu se suprapune cu planșa (Ioana confirmă). Un clic pe „Da” în fișă apare în fișier și în jurnal în sub 2 s. | 15.12 |
| 6 | **Ecranele 2:** Echipele (A2, cu fila „Cine e în echipă” = ecranul Echipa de azi), Ideile (C1), Închise (C4) | Tastele ⌘1–⌘4, ⌘I, ⌘J, ⌘N. | Ioana confirmă randările. Cifrele din A1, A2, C1 și C4 se potrivesc cu `dest lista` pe aceleași date. | 17.12 |
| 7 | **Proba pornește** | Tudor rulează importul pe datele reale (`import.proba: true`), iar ședința de dimineață trece pe `dest` pentru pașii lunii (v3.10). README-ul aplicației e la zi. | Alex deschide aplicația și găsește în ea tot ce e azi pe Planning. | **18.12** |
| 8 | **Proba în paralel** | 21–23.12. Trello rămâne sursa pentru Planning. Ce face Alex în aplicație, Tudor duce și în Trello, în aceeași zi. | Alex nu se întoarce în Trello ca să vadă ceva. Dacă se întoarce, lipsa se notează și se rezolvă până pe 04.01. | 23.12 |
| 9 | **Trecerea** | Luni, **04.01.2027**, după „da”-ul lui Alex: lucrurile `import.proba` se refac din Trello (import final), procesele se schimbă (v3.10), iar Planning trece pe doar citire. | `dest verifica` = 0 erori; pe Planning nu se mai scrie nimic de la data asta. | 04.01 |

```mermaid
gantt
    dateFormat YYYY-MM-DD
    axisFormat %d.%m
    section Mike
    1 Stratul de date         :m1, 2026-12-07, 2d
    2 dest + regulile         :m2, after m1, 1d
    3 Repo privat + sync      :m3, after m2, 1d
    4 Importul (pe copie)     :m4, after m3, 1d
    5 A1 + C2 + C3            :m5, 2026-12-14, 2d
    6 A2 + C1 + C4            :m6, after m5, 2d
    7 Proba pornește          :milestone, m7, 2026-12-18, 0d
    section Alex + Tudor
    Proba în paralel          :p, 2026-12-21, 3d
    Trecerea                  :milestone, x, 2027-01-04, 0d
    Health, al doilea val     :h, 2027-01-11, 5d
```

### v3.9 Importul: ce devine fiecare listă

**Reguli comune pentru fiecare card importat:**
- titlul se curăță (fără prefixul `🤖 … ·`, `👤 Alex ·`, `💡 Idee ·` și fără scorul `64 ·`);
- descrierea se păstrează, fără URL-uri Trello sau Wispr;
- comentariile devin jurnal (`ZZ.LL (Tudor): …` → `cine: tudor`, altfel `cine: alex`);
- checklistul și termenul se păstrează;
- T- și I- din titlu ajung în `legaturi`;
- `import = {din: "trello", card: <id>, lista: <listă>}`;
- `sursa.canal = "istoric"`.

| Sursa | Devine | Stare | Note |
|---|---|---|---|
| Planning · **My Strategy** (2) | `nota` pe ariile din `destinatie.json` | – | Nu sunt lucruri (decizia 2 din v2). |
| Planning · **Opportunities** | `oportunitate`, `luna: null` | `de făcut`, sau `în lucru` dacă descrierea are un pas următor pornit | Scorul se citește din blocul de la începutul descrierii (D-100), iar `d_confirmat` din „(propus de Tudor)”. Ce nu are scor rămâne fără `scor`. |
| Planning · **Design Needed** | – | – | Goală. |
| Planning · **Backlog** | 🤖 → `task` cu owner-ul din prefix · 👤 → `task`, `owner: alex` · 💡 → `idee` | `de făcut` / `nouă` | `luna: null`. 💡 cu I- în titlu se unește cu ideea din `docs/idei.md`, iar comentariile intră în jurnalul ei. |
| Planning · **In Delivery** | `task` | 🤖 → `în lucru` · 👤 → `așteaptă după Alex` | `luna: 2026-12`. Cardurile 👤 nu spun cine e DRI-ul: owner-ul vine din descriere, altfel `tudor`, și intră în raport ca „de verificat”. |
| Planning · **Social Media Plan** | `postare`, `owner: sofia` | după prefix | Data din titlu (`09.12 ·`) → `termen`; „Fără dată” → `termen: null`. |
| Planning · **Done** | tipul după prefix; cardurile de postare → `postare` | `închis`, `motiv: gata` | `inchis.data` = data la care s-a terminat (bifa de pe card), altfel ultima activitate. |
| Planning · **Gave Up Opportunities** | `oportunitate` | `închis`, `motiv: renunțat` | `nota` = motivul din descriere. |
| Planning · **carduri arhivate**, dacă le dă conectorul | tipul după prefix | `închis`, `motiv: înlocuit` dacă descrierea sau comentariile spun cu ce s-a unit, altfel `renunțat` | Raportul le arată separat, ca Tudor să le verifice. |
| Planning · **Nutrition** (1) | `task`, `owner: simona`, `sensibil` | `în lucru` | Intră în al doilea val, cu Health. |
| **Health** (9) | `task`, `sensibil`, aria P o pun Vlad și Simona | deschise → `de făcut`; Done → `închis/gata` | **Al doilea val** (ianuarie, în sesiunea separată). |
| `docs/idei.md` (33) | `idee`, ID-ul `I-NNN` păstrat | nouă → `nouă`; aprobată → `aleasă`; în analiză, în lucru → `în lucru`; gata, live → `închis/gata`; parcată, în așteptare, respinsă → `închis/renunțat` (`nota` = motivul din tabel) | `owner` = DRI-ul; `sursa.data` = data ideii. |
| `docs/taskuri.md` (72) | `task`, ID-ul `T-NNN` păstrat | nou, de făcut → `de făcut` (Backlog); în lucru, blocat → `în lucru`; la Alex → `așteaptă după Alex`; gata → `închis/gata` | Un card cu același T- în titlu nu se dublează: comentariile lui intră în jurnalul taskului. |
| **Pașii lunii** (`d01`…) | există deja (pasul 1) | – | Mulți au un card geamăn pe Planning (dubla evidență). Potrivirea se face după T-/I- și după titlu. Ce e sigur se unește (jurnalul cardului intră în pas, iar cardul nu mai devine fișier separat); ce e nesigur intră în raport. |

**Raportul de import** (privat, lângă date): câte lucruri pe listă, potrivirile pas ↔ card (sigure și de verificat), cardurile 👤 fără DRI clar și lucrurile fără arie. Tudor îl închide înainte de proba din 18.12 și din nou la trecere.

**Importul e repetabil:** la o nouă rulare, `import.card` găsește fișierul existent. La proba din 18.12, lucrurile se marchează `import.proba: true`. La trecere, Trello încă e sursa, deci fișierele `proba` se refac din Trello. Lucrurile create direct în aplicație (fără `import`) rămân neatinse.

### v3.10 Ce se schimbă în procese, și când

**Două momente, ca să nu se rupă nimic:**
1. **18.12 (proba):** doar pașii lunii trec pe `dest`, pentru că deja stau doar în aplicație. Trello Planning rămâne sursa pentru tot restul. Dubla evidență (D-109) continuă până pe 04.01.
2. **04.01.2027 (trecerea), într-o singură sesiune, după „da”-ul lui Alex:** tot ce e mai jos.

| Unde | Ce se schimbă | Când |
|---|---|---|
| `docs/procese/sedinta-dimineata.md` | **Ce citește:** scoatem Trello „Planning” și „Health”; adăugăm `dest lista --deschise` și `dest verifica`. Board-urile Wise rămân, doar citire. **Ce poate face singur:** „mută carduri în Trello” devine „scrie în Destinație cu `dest`”. **Pasul 1b:** „devine card pe Planning” devine `dest cauta`, apoi `dest nota` sau `dest nou --sursa wispr:<data>`; oportunitățile primesc `dest scor`. **Pasul 2b:** „cardurile din Backlog” devine `dest lista --backlog`, fără cele care așteaptă după Alex. **Pasul 4:** „mută cardurile” devine `dest`. **Pasul 5:** „Trello și pașii lunii la zi” devine „commit în repo-ul public + `dest sync`”. Lunea adaugă trierea ideilor (`dest propune`); ultima zi lucrătoare, închiderea lunii. | pasul 5 pentru pașii lunii: 18.12; restul: 04.01 |
| `docs/procese/trello.md` | Se mută în `docs/procese/arhiva/`. Îl înlocuiește `docs/procese/destinatie-date.md`: cum arată un lucru, cine îl mișcă, `dest`, „după o livrare, toate lucrurile pe aceeași temă” (`dest cauta`), închiderea lunii, ce e sensibil. Board-urile Wise rămân doar de citit în Trello. Draftul îl scriu eu (T-074). | 04.01 |
| `docs/decizii.md` | **D-074** și **D-091**: „înlocuită de D-106/D-111 din 04.01.2027”. **D-100**: scorul stă în câmpul `scor`, nu în titlu. **D-110**: coloana „Social Media Plan” devine lucruri de tip `postare`; calendarul Sofiei rămâne locul textelor. **D-109**: dubla evidență se încheie. | 04.01 |
| `CLAUDE.md` | Paragraful „Trello Planning” devine „Aplicația Destinație e locul tuturor lucrurilor (D-111); se scrie doar cu `dest`”. Paragraful „Fără dubluri” rămâne fără Trello. Paragraful „Inițiativă”: taskurile noi pentru alți agenți se scriu cu `dest nou`. | 04.01 |
| `docs/procese/oportunitati.md` | „Unde stau” și „Cum arată pe card” devin câmpul `scor` și lista sortată din aplicație. | 04.01 |
| `docs/idei.md`, `docs/taskuri.md`, `docs/procese/idee-noua.md`, `docs/procese/initiativa.md` | Primele două se îngheață ca arhivă, cu un rând în cap: „Din 04.01.2027, ideile și taskurile stau în aplicația Destinație (D-111).” Procesele se rescriu pe `dest`. | 04.01 |
| `.claude/agents/*.md` (secțiunea „Inițiativă”) | „Adaugă cel mult 2 taskuri în `docs/taskuri.md`” devine „`dest nou --owner <agent> --cine <tu>`, cel mult 2”. | 04.01 |
| `docs/aor.md` | Rândul „Lista de idei” trimite la aplicație, iar rândul Opportunities la `scor`. | 04.01 |
| `apps/destinatie/README.md` | Fișierele, regulile și „ce scrie aplicația”, din v3. | o face Mike, la pasul 7 |
| Memoria lui Tudor și definițiile care pomenesc Trello Planning | O trecere prin toate, în ziua trecerii. | 04.01 |
| `.claude/agents/vlad.md`, `simona.md` | Health intră în aplicație (`sensibil`, ariile P). | al doilea val, ianuarie |

### v3.11 Întrebări pentru Alex
**Niciuna care să oprească construcția.** Punctele 6–10 din v3.0 sunt implicite și le poate schimba oricând. Singurul cu efect vizibil în afară e punctul 7: ideile și taskurile ies din repo-ul public la trecere. Dacă Alex vrea să rămână la vedere, rezolvarea e exportul D-105 pentru lucrurile marcate `public: true`. Nu e nevoie de o a doua listă.
