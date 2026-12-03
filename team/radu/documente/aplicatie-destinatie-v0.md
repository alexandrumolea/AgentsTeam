# Aplicația Destinație: structura (v0)

> **Autor:** Radu. **Data:** 2026-12-03. **Status:** propunere, așteaptă direcția lui Alex. După aprobare: Ioana (look & feel), apoi Mike (cod).
> **Ce e aici:** ecranele, modelul de date, unde stau datele, relația cu Trello și ce intră în v1. Fără cod, fără design vizual.
> **Repo public:** documentul nu conține textul reperelor, cifre sau date private. Exemplele folosesc `<…>` în loc de conținut real.

## De ce
Cuvintele lui Alex (2026-12-03): „un plan care mă inspiră și care mă ajută să mă îndrept către destinație […] rezultatul să fie mai mare. Cât de mare se poate maxim, ca să mă uit mai des la imaginea de ansamblu.” Și pe 2026-12-02: owneri, rezultatul de la final de lună, unde suntem, totul într-o imagine de ansamblu.

**Jobul aplicației:** *Când* deschid Mac-ul, *vreau* să văd dintr-o privire unde vreau să ajung și dacă azi mă duce acolo, *ca să* aleg ce fac cu energia mea și să simt că înaintez.

Trello rămâne locul unde se mișcă munca. Aplicația e locul unde se vede **direcția**. Nu e încă un tracker de taskuri.

## 1. Ecranele (4)

```mermaid
flowchart TD
    D["1 · DESTINAȚIA<br/>ecran plin, se deschide primul<br/>4 repere + semnalul lui Tudor + ultimele câștiguri"]
    R["2 · REPERUL<br/>termen, cum arată gata,<br/>lunile până acolo"]
    L["3 · LUNA<br/>rezultatul de la 31 ale lunii<br/>rezultate, owneri, unde suntem"]
    A["4 · AZI<br/>3–5 lucruri din ședința de dimineață<br/>fiecare legat de un reper"]
    D -->|clic pe un reper| R
    D -->|„Luna asta”| L
    R -->|clic pe o lună| L
    L -->|„Azi”| A
    A -->|fiecare rând arată reperul| D
```

Regula de navigare: din orice ecran ajungi la Destinație cu o tastă (Esc sau ⌘1). Destinația e casa.

### Ecranul 1 · Destinația (principalul)
**Ce arată:**
- **Fraza destinației**, foarte mare, pe tot ecranul. E primul lucru văzut, de fiecare dată.
- **Cele 4 repere**, ca 4 drumuri spre destinație. Fiecare: titlul scurt, termenul, câte zile au rămas, starea (pe drum / atenție / deviat / atins) și progresul calculat (vezi modelul de date).
- **Semnalul lui Tudor**, o singură linie, doar dacă există unul deschis: „R2: în decembrie nu are niciun rezultat planificat.” Clic = detaliul semnalului.
- **Ultimele 3 câștiguri**, mic, jos: ce s-a terminat și a mutat ceva spre destinație.

**De ce:** Alex a cerut mărimea maximă ca să se uite des. Ecranul răspunde la două întrebări, „Unde merg?” și „Sunt pe drum?”, fără niciun clic. Detaliile stau un nivel mai jos.

**Pentru Ioana (nu decid eu forma):** aplicația pornește direct în ecran plin, pe Destinație. Merită gândit și un widget de desktop care arată doar fraza și cele 4 stări (vezi „Mai târziu”).

### Ecranul 2 · Reperul
**Ce arată:**
- Titlul, termenul, **de ce contează** (o frază a lui Alex) și **cum arată „gata”** (2–4 semne concrete).
- **Lunile până la termen**, pe o linie: pentru fiecare lună, rezultatul legat de acest reper și starea lui (atins / ratat / în curs / neplanificat). Golurile se văd.
- Semnalele și câștigurile acestui reper.

**De ce:** leagă reperul de lunile concrete. O lună fără rezultat pentru un reper se vede imediat ca gol, nu se descoperă la termen.

### Ecranul 3 · Luna
**Ce arată:**
- **Rezultatul de la final de lună**, o frază mare: „Pe 31.12 vreau să fie adevărat că…”.
- **Rezultatele lunii** (3–7, nu mai mult), fiecare cu: reperul de care ține, owner-ul (👤 Alex sau 🤖 agentul), starea și **unde suntem**, într-o propoziție la zi.
- Grupare comutabilă: pe repere (implicit) sau pe owneri. E exact vederea cerută pe 2026-12-02.
- Câte zile au rămas din lună.

**De ce:** luna e unitatea la care Alex poate judeca „suntem pe drum?”. Săptămâna e prea scurtă pentru direcție, trimestrul prea lung pentru acțiune.

### Ecranul 4 · Azi
**Ce arată:**
- **Checklistul din ședința de dimineață** (3–5 rânduri, `docs/obiective.md`), cu reperul de care ține fiecare rând. Alex bifează aici.
- **Săptămâna**, ca o bandă mică: ce rezultate ale lunii trebuie să se miște săptămâna asta.
- Un rând care nu ține de niciun reper e marcat discret „în afara drumului”. Nu e interzis, doar e vizibil.

**De ce:** închide lanțul destinație → reper → lună → azi. Fiecare lucru de azi își arată motivul.

### Semnalele lui Tudor și câștigurile (în ecrane, nu ecrane separate)
- **Semnal** = Tudor spune că o schimbare din execuție îl îndepărtează pe Alex de destinație. Apare pe Destinație (o linie), pe Reper și pe Lună. Are: ce s-a schimbat, de ce contează pentru reper, ce propune Tudor. Alex îl închide cu „ok, ajustăm” sau „e ok așa”. **Cel mult 3 deschise**, altfel devin zgomot.
- Când ridică Tudor un semnal (în ședința de dimineață sau după o livrare):
  1. un reper nu are niciun rezultat planificat în luna curentă;
  2. un rezultat al lunii e blocat de peste 7 zile;
  3. mai sunt X zile până la termenul reperului și rezultatele rămase nu încap;
  4. o săptămână în care aproape tot timpul lui Alex a mers pe lucruri fără reper (legat de O2: „nu mă îngrop în livrare”);
  5. o decizie nouă schimbă un reper (termen, formulare).
- **Câștig** = ceva terminat care a mutat un reper. Îl adaugă agentul care a livrat sau Alex, cu un clic din ecranul Azi/Lună. Câștigurile se adună pe Reper; ultimele 3 stau pe Destinație. Ele țin motivația: progresul se vede ca lucruri făcute, nu ca procente.

## 2. Modelul de date

Principiu: **o schimbare = un fișier editat** (regula 7). Fișiere JSON mici, pe care le citesc și le scriu și agenții, și aplicația. JSON pentru că aplicația îl citește nativ și agenții îl editează sigur; Markdown ar cere un parser în plus.

```
destinatie/
  destinatie.json      destinația + cele 4 repere (se schimbă rar)
  luni/2026-12.json    luna: rezultatul de final de lună + rezultatele ei (un fișier pe lună)
  azi.json             checklistul de azi (rescris în fiecare dimineață)
  semnale.json         semnalele lui Tudor (deschise și închise)
  castiguri.json       câștigurile, cele noi la final
```

### `destinatie.json`
```json
{
  "fraza": "<fraza destinației, în cuvintele lui Alex>",
  "actualizat": "2026-12-03",
  "repere": [
    {
      "id": "R1",
      "titlu": "<titlu scurt>",
      "termen": "2027-03-31",
      "de_ce": "<o frază a lui Alex>",
      "gata_inseamna": ["<semn concret 1>", "<semn concret 2>"],
      "stare": "pe drum",
      "masura": null
    },
    {
      "id": "R4",
      "titlu": "Ținta financiară",
      "termen": "2027-12-31",
      "stare": "pe drum",
      "masura": { "tinta": "<valoare privată>", "acum": "<valoare privată>", "unitate": "<…>" }
    }
  ]
}
```
- `stare`: `pe drum` | `atenție` | `deviat` | `atins`. O pune Tudor, nu se calculează, pentru că e o judecată.
- `masura`: doar la reperele cu cifră. Restul au `null`.
- **Progresul** nu se scrie, se calculează de aplicație: rezultate atinse / rezultate planificate pe acel reper, în toate lunile. La reperele cu `masura`: `acum / tinta`. Așa nu inventează nimeni procente.

### `luni/AAAA-LL.json`
```json
{
  "luna": "2026-12",
  "rezultat_final": "<Pe 31.12 vreau să fie adevărat că…>",
  "rezultate": [
    {
      "id": "2026-12-a",
      "reper": "R3",
      "rezultat": "<ce e adevărat la final de lună>",
      "owner": "maria",
      "stare": "în lucru",
      "unde_suntem": "<o propoziție, la zi>",
      "actualizat": "2026-12-03",
      "legaturi": ["T-063"]
    }
  ],
  "saptamani": { "2026-W49": ["2026-12-a"] }
}
```
- `owner`: `alex` sau numele agentului (din `ECHIPA.md`).
- `stare`: `nepornit` | `în lucru` | `blocat` | `gata` | `ratat`. La final de lună, ce nu e `gata` devine `ratat` sau se mută explicit în luna următoare (cu aceeași legătură).
- `legaturi`: ID-uri T-/I-/D- din repo. Fără linkuri Trello în fișiere care ar putea ajunge publice.

### `azi.json`
```json
{ "data": "2026-12-03",
  "randuri": [ { "text": "<…>", "reper": "R2", "obiectiv": "O1", "bifat": false } ] }
```
`obiectiv` rămâne cât timp O1–O4 coexistă cu reperele (vezi „Am nevoie de la Alex”).

### `semnale.json` și `castiguri.json`
```json
[ { "id": "S-001", "data": "2026-12-03", "reper": "R2",
    "ce_s_a_schimbat": "<…>", "de_ce_conteaza": "<…>", "propunere": "<…>",
    "stare": "deschis", "raspuns_alex": null } ]
```
```json
[ { "data": "2026-12-03", "reper": "R3", "ce": "<…>", "cine": "sofia" } ]
```

### Cine scrie ce
| Fișier | Cine îl actualizează | Când |
|---|---|---|
| `destinatie.json` | Tudor, doar la cererea lui Alex | când se schimbă destinația sau un reper; `stare` la ședința de dimineață |
| `luni/AAAA-LL.json` | Tudor creează luna (cu Alex, în ultima săptămână a lunii precedente); owner-ul fiecărui rezultat îi actualizează `stare` și `unde_suntem` | la livrare; Tudor verifică zilnic |
| `azi.json` | Tudor, din ședința de dimineață; aplicația scrie doar `bifat` | zilnic, luni–vineri |
| `semnale.json` | Tudor ridică; aplicația scrie răspunsul lui Alex | după regulile de mai sus |
| `castiguri.json` | agentul care a livrat sau Alex, din aplicație | la livrare |

**Aplicația scrie doar 3 lucruri:** bifa de azi, răspunsul la un semnal și un câștig nou. Restul îl scriu agenții. Aplicația urmărește folderul și se reîncarcă când un fișier se schimbă, ca munca agenților să apară fără refresh.

## 3. Unde stau datele

Constrângerea: repo-ul AgentsTeam e public. Ținta financiară nu are voie să ajungă acolo. **În plus:** reperul 1 (o decizie de carieră încă deschisă) și formularea destinației sunt, după mine, la fel de private ca cifra. Le tratez ca private până spune Alex altfel.

| Varianta | Unde | Pentru | Contra |
|---|---|---|---|
| **A. Împărțit** | scheletul (repere fără cifre, luni) în repo, în `destinatie/`; cifrele într-un fișier-pereche în `.claude/agent-memory-local/` | istoric în git, agenții lucrează ca acum | fiecare câmp trebuie judecat „public sau nu”; o greșeală = scurgere publică; două fișiere pentru o schimbare (încalcă regula 7) |
| **B. Totul local, privat** | `.claude/agent-memory-local/destinatie/` (deja gitignored) | zero risc public, zero infrastructură nouă, agenții îl citesc din orice sesiune locală, ședința de dimineață (task local, D-090) ajunge la el | fără istoric git; backup doar prin Time Machine/iCloud; doar pe Mac-ul ăsta |
| **C. Repo privat separat** | un repo GitHub privat nou, clonat într-un folder gitignored din proiect | istoric, backup, sincronizare ulterioară pe iPhone | încă un repo de întreținut; încă un pas la fiecare actualizare (commit/push privat) |

**Recomandarea mea: B pentru v1**, cu drum spre C dacă Alex vrea istoric sau iPhone. Motiv: datele sunt personale aproape în întregime, iar A ne obligă să judecăm câmp cu câmp, la fiecare actualizare, ce e public. B nu cere nimic nou. Ce intră în repo public: doar acest document (structura) și, mai târziu, codul aplicației, fără date.

Nu recomand `privat/` (BEMORE-STUDIO): e repo-ul de conținut al cursurilor; planul personal al lui Alex nu ține de el.

Pentru „unde eram acum o lună” fără git (varianta B): lunile trecute rămân fișiere separate (`luni/2026-12.json` nu se mai schimbă după 31.12), deci istoricul lunar există oricum.

## 4. Relația cu Trello „Planning” și cu `docs/taskuri.md`

Trei opțiuni, pentru Alex:

| Opțiune | Ce înseamnă | Cost |
|---|---|---|
| **1. Separat, legat prin ID** (recomandat pentru v1) | Trello și `taskuri.md` rămân locul taskurilor. Rezultatele lunii au `legaturi` spre T-/I-. Tudor actualizează `unde_suntem` în ședința de dimineață, din ce vede în Trello. | zero integrare; Tudor are un pas în plus la ședință |
| **2. Aplicația citește Trello** | Pe ecranul Lună, sub fiecare rezultat, apar cardurile legate (doar citire). | cheie Trello în Keychain, cod de integrare, legătura card ↔ rezultat de întreținut |
| **3. Aplicația înlocuiește Trello** | Taskurile trăiesc în aplicație; Trello se închide. | aplicația devine tracker de taskuri (exact ce a spus Alex că nu-l inspiră la Trello); D-074 se schimbă |

Recomand **1 acum** și o reevaluare după 4 săptămâni de folosire: dacă Alex nu mai deschide Trello deloc, discutăm opțiunea 3. Aplicația rămâne despre direcție; dacă începe să țină toate taskurile, devine încă un Trello.

## 5. Ce intră în v1 și ce lăsăm pentru mai târziu

**v1 (cel mai mic lucru care face ce a cerut Alex):**
- ecranele Destinație (ecran plin, la pornire), Reper, Lună, Azi;
- semnalul lui Tudor (o linie) și ultimele 3 câștiguri pe Destinație;
- citire din folderul local (varianta B), reîncărcare automată la schimbarea fișierelor;
- aplicația scrie doar: bifa de azi, răspunsul la semnal, un câștig nou;
- Tudor completează datele pentru decembrie 2026 și `destinatie.json` după confirmarea lui Alex.

**Mai târziu (în ordinea în care aș propune):**
1. widget de desktop: fraza + cele 4 stări (cel mai bun răspuns la „să mă uit mai des”);
2. vederea „Busola”: toate semnalele și câștigurile, cu istoric;
3. review-ul la 2 săptămâni (D-092) direct în aplicație;
4. citirea cardurilor Trello (opțiunea 2);
5. sincronizare și iPhone (trece pe varianta C);
6. notificări („mâine e termenul unui rezultat”).

**Nu intră deloc:** taskuri mărunte, comentarii, atașamente, calendar. Le au Trello și Calendarul.

## Decizii pentru Alex
1. Direcția: 4 ecrane, Destinația la pornire, aplicația arată direcția, nu taskurile.
2. Unde stau datele: B (totul local, privat) pentru v1?
3. Trello: opțiunea 1 (separat, legat prin ID) acum, reevaluare după 4 săptămâni?
4. Reperele și O1–O4: înlocuiesc reperele obiectivele O1–O4, sau rămân amândouă (O1–O4 = cum lucrez, reperele = unde ajung)? Acum ar fi două liste de câte 4, iar ședința de dimineață ar trebui să le arate pe amândouă.
5. Formularea destinației și a reperelor: rămân private (recomandarea mea) sau unele pot fi publice?

## Decizia lui Alex (2026-12-03, D-105)
Datele: varianta B, adică totul local și privat. În plus, cerința nouă: o vedere „behind the scenes” („Cum mă organizez eu acum”), care poate deveni publică pe site oricând. Fiecare element din JSON primește `"public": false` implicit. Aplicația generează din elementele marcate public un snapshot (JSON/HTML) fără sume și fără detalii personale. Snapshot-ul ajunge pe site doar după „da”-ul lui Alex. Ecranele v0 (Ioana) sunt trei: Destinație (roata R1–R4 + P1–P4), Anul (13 luni), Acum (luna + azi), plus un widget.

## Precizări Alex (2026-12-03, după mock-up-ul v1)
- Widget-ul de desktop iese din v1: „de widget de desktop nu avem neapărat nevoie.”
- Ședința de dimineață scrie direct în aplicație: „Îmi place mult ideea că ședința zilnică returnează lucruri direct în aplicație.” Taskul programat al ședinței (docs/procese/sedinta-dimineata.md) actualizează fișierele de date private, adică ziua (checklistul), starea pașilor din lună și semnalele, iar aplicația le afișează. Procesul se schimbă în același timp cu construcția.
