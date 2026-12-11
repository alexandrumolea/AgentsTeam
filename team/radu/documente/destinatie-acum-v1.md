# Destinație: tab-ul ACUM și tab-ul Obiceiuri (logica și modelul de date) v1

> Owner: Radu. Data: 2026-12-08. Decizia: D-126. Taskul: T-076 (Radu logica, Ioana designul, Mike construcția).
> Designul (cum arată timeline-ul, celebrarea, coșul) e al Ioanei: `team/ioana/documente/destinatie-acum-v1.md`. Aici e doar ce se calculează, ce se scrie și unde.
> Exemplele din document sunt anonimizate („client A”). Datele reale stau doar în folderul privat.

## Ce cere Alex, în cuvintele lui (2026-12-08)
„Mi-aș dori în aplicația destinație, să am constant toți pașii de făcuți, puși în ordinea cea mai logică posibil, în funcție de urgență, relevanță în scopuri, planul săptămânii, alte lucruri din backlog. Asta e prima ordine la care mă gândesc, o putem chestiona cu elena când facem evaluarea lunară.”
„Aș vrea să am un tab suplimentar care se numește ACUM. Acel tab aș vrea să-mi aducă ședința de dimineață completă, lista de task-uri pusă ca un timeline […] Posibilitatea de a bifa acolo ce am făcut, iar tu să primești acel feedback. Când bifez acolo, să existe o animație de celebrare, să intre într-un coș cu lucruri făcute, pe care să-l pot revizita și care să-mi dea cumva vizual sentimentul de progres. Să văd câte am făcut personal, câte profesional etc.”
Și, tot azi, despre obiceiuri: „Aș vrea un tab și cu asta în app destinație.”

**Cum arată „gata” pentru Alex:** deschide aplicația dimineața și vede, într-un singur loc, ședința de azi, apoi tot ce are de făcut, în ordine, pe o axă a timpului. Bifează, vede că lucrul a intrat în coș, iar a doua zi ședința îi spune ce a primit de la el. Obiceiurile au tab-ul lor, cu bifa zilei și ritmul, fără să-l certe pentru o zi ratată.

## Principiile (de ce arată așa)
1. **Nimic nou de ținut de mână.** Ordinea, benzile, coșul și ritmul obiceiurilor se calculează din câmpurile care există deja. Câmpuri noi: patru, toate opționale (`fixat`, `alex_facut`, `obiectiv` pe rândurile din `azi.json`, `obiceiuri` în `azi.json`), plus un fișier nou pe lună pentru bifele obiceiurilor și un folder pentru agendele ședinței.
2. **Un singur coș, mai multe vederi** (D-109). Coșul ACUM, rândul „Făcute” din Harta lunii, „N făcute în <lună>” de la Departamente, panoul „făcute” din Personal și „Închise” (C4) din v3 sunt aceeași colecție, filtrată altfel. O singură funcție o calculează.
3. **Merge pe datele de azi și pe v3.** Fiecare regulă de mai jos are două coloane: formatul de azi (`luni/AAAA-LL.json → pasi[]`) și v3 (`taskuri/<id>.json`). Lucrul văzut ca pas (`Lucru.caPas`) face ca regula de ordonare să fie una singură.
4. **Regula e una, în două limbaje, testată una față de alta** (ca la departamente): `reguli.mjs` și `Store`.

```mermaid
flowchart LR
    S["sedinte/AAAA-LL-ZZ-HHMM.md<br/>agenda completă (Tudor)"] --> ACUM
    AZI["azi.json<br/>checklistul + momentele obiceiurilor"] --> ACUM
    P["pașii lunii / taskuri/"] -->|regula de ordonare| ACUM["Tab-ul ACUM<br/>ședința · timeline · coșul"]
    ACUM -->|bifa| W["închide pasul<br/>(sau „partea mea”)"]
    W --> P
    P -->|închise, motiv gata| COS["Coșul = Închise<br/>(o colecție, mai multe vederi)"]
    W -->|ședința următoare citește| T["Tudor: Trello Done,<br/>„ieri ai făcut…”, anunță owner-ul"]
    AZI --> OB["Tab-ul Obiceiuri"]
    OB -->|bifa zilei| OF["obiceiuri/AAAA-LL.json"]
    OF -->|ritmul de ieri| T
```

---

## 1. Regula de ordonare

### Ce intră în lista lui Alex
Lista principală din ACUM are **doar ce are Alex de făcut**: lucrurile deschise pentru care următorul pas e al lui.

| Intră | Formatul de azi | v3 |
|---|---|---|
| Ale lui | `owner: "Alex"`, stare ≠ gata | `owner: "alex"`, deschis |
| Te așteaptă (un agent stă după el) | `stare: "așteaptă după Alex"`, orice owner | `stare: "așteaptă după Alex"`, orice tip în afară de idee (`teAsteapta`) |
| Rândurile din checklistul zilei | toate rândurile din `azi.json`, cu sau fără `pas` | la fel, cu `task` |

E aceeași regulă ca `laAlex` din `reguli.mjs` (`owner = alex` sau „așteaptă după Alex”). Ideile nu intră (au panoul lor, C1).

> **Înlocuit de v1.1** (Alex, 2026-12-08): ACUM arată implicit toți pașii lunii, cu filtre; banda de mai jos dispare.

**Al doilea strat, mai discret: „Echipa lucrează la”.** Lucrurile deschise ale agenților care nu așteaptă după Alex, din luna curentă, în aceleași benzi și în aceeași ordine. Nu se bifează din ACUM (le închide owner-ul). Fără pașii sensibili ai altora și fără sesiunile separate (Vlad, Simona). Pe datele reale de azi: 18 lucruri.

**Board-urile citite (WISE, Health)** stau într-un grup separat, la final, „De pe board-uri”, în ordinea de pe board. Motivul: termenele și ordinea lor le țin Alex și Andreea pe Trello, nu ședința, deci nu le putem replanifica; dacă le-am pune în ordinea comună, 5 carduri WISE cu termene din noiembrie ar umple banda „Rămase din urmă” pentru totdeauna. Intră doar cardurile din action plan cu owner `alex` sau `alex+andreea`; cele de pe Health apar „Pas de sănătate” (regula D-111 de acoperire, aceeași ca în Harta lunii).

### Benzile (axa timeline-ului)
Urgența și planul săptămânii dau **banda** în care stă un lucru. Relevanța dă **ordinea în bandă**. Backlog-ul e ultima bandă. Așa se respectă toate cele patru criterii ale lui Alex și lista rămâne o axă a timpului.

„Data” unui lucru = `termen`; fără termen, începutul săptămânii planificate (`saptamana`); fără amândouă, „fără dată”.

| # | Banda | Ce intră | Ordinea în bandă |
|---|---|---|---|
| 1 | **Azi** | rândurile din `azi.json` (alegerea lui Tudor), apoi orice alt lucru al lui Alex cu termenul azi | întâi rândurile din `azi.json`, **exact în ordinea lor**; apoi regula de mai jos |
| 2 | **Rămase din urmă** | termen < azi (întârziate) | regula de mai jos |
| 3 | **Mâine** | termen = mâine | regula de mai jos |
| 4 | **Săptămâna asta** | data în săptămâna curentă, după mâine | regula de mai jos |
| 5 | **Săptămânile următoare** | data în lună, după săptămâna curentă; o sub-bandă pe săptămână, cu titlul și tema din `saptamani[]` | regula de mai jos, în fiecare săptămână |
| 6 | **Fără dată, luna asta** | lucruri cu `luna` = luna curentă, fără termen și fără săptămână (doar v3) | regula de mai jos |
| 7 | **Mai târziu** | luni viitoare și Backlog (`luna: null`, doar v3), restrânsă, cu cifra | termenul, apoi id-ul |
| 8 | **De pe board-uri** | cardurile WISE și Health din action plan ale lui Alex, restrânsă | ordinea de pe board |

**Întârziatele** stau în banda 2, imediat după Azi, nu deasupra ei: checklistul ales de Tudor rămâne primul lucru pe care îl vede Alex. Banda 2 trebuie să fie **goală după fiecare ședință**: Tudor dă fiecărui lucru întârziat o soartă (intră în checklistul de azi, primește un termen nou cu un rând în `unde_suntem`/jurnal, se închide ca renunțat sau trece la un agent). Dacă banda nu e goală la 10:00, e un semnal pentru Tudor, nu pentru Alex. Un lucru nu stă întârziat mai mult de o zi fără o dată nouă.

### Ordinea în bandă (aceeași în fiecare bandă)
Cheile, în ordine; prima care diferă decide:

| # | Cheia | Regula | De unde vine |
|---|---|---|---|
| a | **Fixat de Tudor** | lucrurile cu `fixat` ≥ azi primele | câmp nou, opțional (mai jos) |
| b | **Se poate face acum** | lucrurile pe care Alex nu le poate mișca acum coboară la finalul benzii, cu motivul scris: v3, blocat de un lucru care nu e al lui (motivul (c) din v3.5) sau `raspuns_extern` (motivul (b)) | `motiveBlocare` din `reguli.mjs`; pe datele de azi nu există (nu avem `depinde_de`) |
| c | **Deblochează echipa** | lucrurile unui agent care stă după Alex („așteaptă după Alex”, owner ≠ Alex) și, în v3, lucrurile de care depinde un alt lucru deschis (`depinde_de`) | starea și `depinde_de` |
| d | **Relevanța pentru obiective** | un scor de la −1 la 2: +1 dacă aria e aria rezultatului lunii (`an.json`, `profesional.arie` sau `personal.arie` din luna curentă); +1 dacă aria are `stare` „atenție” sau „deviat” în `destinatie.json`; −1 dacă lucrul n-are arie („în afara drumului”). Mai mare = mai sus | `an.json`, `destinatie.json` |
| e | **Termenul** | mai devreme primul; fără termen la final | `termen` |
| f | **Ce ai început** | „în lucru” înaintea lui „de făcut” | `stare` |
| g | **ID-ul** | ca ordinea să fie stabilă | `id` |

Cheia (c) e propunerea mea, nu a lui Alex: pune întâi lucrurile care țin echipa pe loc (O2: „nu mă îngrop în livrare”, echipa avansează fără el). E prima candidată la chestionat cu Elena.

**Fiecare rând își arată motivul**, într-un cuvânt sau două, calculat din cheia care l-a pus acolo: „din ședință”, „termen azi”, „Ana te așteaptă din 05.12”, „aria lunii”, „aria în atenție”, „în lucru”. Alex vede de ce stă un lucru acolo, iar Elena are ce chestiona.

### Cum forțează Tudor ordinea
1. **Zilnic: `azi.json`.** Rândurile din checklist urcă primele, în ordinea scrisă de Tudor. E forțarea principală și expiră singură a doua zi.
2. **Pe mai multe zile: câmpul `fixat`** (opțional, pe pas sau pe lucru): `"fixat": "AAAA-LL-ZZ"`, ziua până la care lucrul stă primul în banda lui. Un lucru fixat de mai târziu urcă cel mult în „Săptămâna asta”. Motivul se scrie în `unde_suntem` (azi) sau în jurnal (v3). Formatul de azi: Tudor îl scrie de mână; v3: `dest fixeaza <id> --pana-la AAAA-LL-ZZ --nota "<de ce>"` și `dest fixeaza <id> --scoate`. După data din `fixat`, câmpul nu mai are efect (nu trebuie șters).

Nimic altceva nu se scrie: banda, scorul și motivul se calculează la fiecare citire.

### Cum ar ordona azi (08.12, marți) pașii reali din decembrie
Pe datele reale: 35 de lucruri ale lui Alex deschise (9 dintre ele țin un agent pe loc), plus 18 ale echipei și 12 carduri WISE ale lui Alex. Aria rezultatului lunii: R1 (profesional) și P4 (personal); aria în atenție: R2.

| # | Banda | Lucrul (anonimizat) | Arie | Motivul afișat |
|---|---|---|---|---|
| 1 | Azi | Livrarea de azi la client A (modulul de 4 ore) | R4 | din ședință, rândul 1 |
| 2 | Azi | Pregătirea sesiunii de coaching de la 15:00 (rând fără pas) | P4 | din ședință, rândul 2 |
| 3 | Azi | Trimiți ciorna Anei către client A (datele întâlnirilor rămase) | R4 | din ședință; Ana te așteaptă |
| 4 | Azi | Aprobi postarea de mâine (raportul de piață) | R1 | din ședință; Clara te așteaptă |
| 5 | Azi | Wise: cele două întâlniri care cad peste curs | R4 | din ședință, rândul 5 |
| 6 | Azi | Întâlnirile din 14–18.12 cu doi clienți (ciorna Anei) | R3 | termen azi; Ana te așteaptă |
| 7 | Rămase din urmă | Pagina Alignment (te așteaptă din 05.12) | R1 | Ioana te așteaptă; aria lunii |
| 8 | Rămase din urmă | Emailul cu instrucțiunile pentru un om nou în echipa de agenți | R4 | Tudor te așteaptă din 07.12 |
| 9 | Rămase din urmă | Postările colaborative de la întâlnirea comunității | R1 | aria lunii; termen 07.12 |
| 10 | Rămase din urmă | Discuția cu client B despre buget | R4 | termen 04.12 |

Urmează: două lucruri administrative întârziate (fără arie, deci ultimele în bandă), apoi **Mâine** (propunerea pentru client C, Ana te așteaptă; o cină de mulțumire), apoi **Săptămâna asta** (primele trei: biblioteca de exerciții și o oportunitate nouă, ambele cu un agent care așteaptă; pasul spre PCC, P4 = aria lunii).

**Ce arată simularea** (scriptul a rulat doar în citire, pe o copie):
- **Banda „Rămase din urmă” are azi 6 lucruri.** Regula de golire de la ședință e esențială; altfel lista începe în fiecare dimineață cu ce n-a mers.
- **Rândul 5 e legat de alt pas decât textul lui** (rândul din `azi.json` vorbește despre întâlnirile Wise de mâine și joi, pasul legat e feedbackul pentru un articol, cu termen 14.12). Bifa lui ar închide pasul greșit. De aici regula pentru ședință: `pas` se pune doar când rândul *este* acel pas; altfel rândul rămâne fără pas.
- **Rândul 2 n-are pas.** Îl tratăm separat (secțiunea 4).
- Relevanța mută puțin în benzile scurte (Azi, Mâine), mult în „Săptămâna asta” și în săptămânile următoare. E corect: urgența întâi, cum a cerut Alex.

### Întrebările pentru evaluarea lunară cu Elena (T-077)
1. Un lucru din aria lunii, cu termen săptămâna viitoare, ar trebui să stea **deasupra** unui lucru administrativ cu termen săptămâna asta? (Azi: nu; săptămâna e banda.)
2. „Deblochează echipa” înaintea relevanței: ajută sau doar împinge cererile agenților în fața lucrurilor lui Alex?
3. Câte zile a fost goală banda „Rămase din urmă” la 10:00? Câte termene a mutat Tudor de mai multe ori (în v3 se numără din jurnal)?
4. De câte ori a folosit Tudor `fixat`? Dacă des, regula greșește ceva sistematic.
5. Câte rânduri din checklist s-au bifat, din câte?

Ce se schimbă după evaluare se schimbă într-un singur loc (tabelul de chei de mai sus, `reguli.mjs` și `Store`), cu testul de paritate.

---

## 2. Ședința de dimineață completă în aplicație

### Fișierul
`sedinte/AAAA-LL-ZZ-HHMM.md`, în folderul de date (privat; în v3, în repo-ul privat `destinatie-date`). Un fișier pe rulare: ședința de dimineață și fiecare recalibrare au fișierul lor, cu ora de început. Nu se șterge nimic; sunt istoricul pe care îl citește Elena la evaluarea lunară.

**De ce Markdown, nu JSON:** agenda e text și Tudor o scrie deja în Markdown, în sesiune. O scrie o dată, o pune în chat și în fișier. JSON pe secțiuni ar cere ca Tudor să-și spargă proza în câmpuri, cu mai multe erori și nimic câștigat: aplicația doar o afișează.

### Formatul
Exemplul complet, inventat: `apps/destinatie/date-exemplu/sedinte/2026-12-03-0730.md`.

```markdown
---
data: 2026-12-08
ora: "07:42"
tip: sedinta            # sau recalibrare
---

## Obiectivele noastre
…

## Ce contează cel mai mult astăzi
                         ← gol: aplicația pune aici rândurile din azi.json
## Important azi
- Postarea de mâine: o aprobi azi sau o mutăm {d37}

## Personal (Suzy)
- … {sensibil}

### Obiceiuri azi
- Focus training: 20 min, 13:00 (între …) {o1}
```

Regulile (puține, ca aplicația să le poată citi cu un parser mic):
- **Front matter:** `data`, `ora`, `tip`. Atât.
- **Secțiunile:** titlurile `##` sunt secțiunile agendei, exact cele din pasul 3 al procesului (din 2026-12-11, D-131: Obiective, Ce contează, Recalibrare, Top 3 pe departamente, Din întâlniri, Top 3 din auditul MCC, Brief de coaching, Decizii, Concluzia pentru ziua de azi). `###` e o sub-secțiune. Aplicația afișează orice secțiune găsește, în ordinea din fișier; o secțiune nouă nu cere cod.
- **Ce înțelege aplicația:** paragrafe, liste `-` și `1.`, **bold**, *italic*, linkuri. Atât.
- **Legătura cu un lucru:** `{d37}`, `{T-081}`, `{I-034}` la finalul unui rând. Aplicația scoate jetonul din text și face rândul clicabil (deschide fișa lucrului sau îl arată în timeline). Dacă lucrul e al lui Alex și deschis, rândul primește căsuța: aceeași bifă ca în timeline (o singură stare, a lucrului).
- **Legătura cu un obicei:** `{o1}` (secțiunea 7).
- **Discreția:** `{sensibil}` la finalul unui rând acoperă rândul; la finalul unui titlu `##` acoperă toată secțiunea. Se descoperă cu același comutator ca P1 în Personal și se acoperă la loc când pleci de pe ecran (D-111). Suzy marchează rândurile de sănătate.
- **Checklistul nu se scrie în Markdown.** Sursa lui rămâne `azi.json` (are bifa, pasul, aria). Secțiunea „Ce contează cel mai mult astăzi” rămâne goală în fișier, iar aplicația pune rândurile din `azi.json` sub titlu. Așa checklistul nu stă în două locuri.
- **Fără sume.** Linkurile (Gmail, Trello, Wispr) sunt permise, pentru că fișierul e privat, dar exportul D-105 nu citește niciodată `sedinte/`.
- Fișierul îl scrie doar Tudor. Aplicația doar îl citește.

### Ce arată ACUM
Ședința cea mai nouă din ziua de azi. Dacă azi n-a rulat încă (weekend, Mac-ul închis), ultima ședință, cu data ei la vedere („Ședința de vineri, 07:30”). Săgețile ‹ › trec prin ședințele anterioare. Cât de mult din agendă stă deschis implicit (doar checklistul, sau tot) e decizia Ioanei.

### `azi.json`: două câmpuri noi, opționale
```json
{
  "data": "2026-12-08",
  "randuri": [
    { "pas": "d37", "text": "…", "arie": "R1", "obiectiv": "O1", "termen": "2026-12-08", "bifat": false }
  ],
  "obiceiuri": [
    { "id": "o1", "moment": "13:00", "durata_min": 20, "nota": "între … și …" }
  ]
}
```
- `obiectiv` pe rând (O1–O4): ce obiectiv avansează rândul, ca în agendă.
- `obiceiuri`: momentul propus azi pentru fiecare obicei (secțiunea 7). Se rescrie zilnic, odată cu restul fișierului.

### Diff-ul pentru `docs/procese/sedinta-dimineata.md` (îl aplică Tudor după ce construiește Mike)

**Pasul 3**, după primul paragraf, se adaugă:
> Agenda se scrie și în aplicație: `sedinte/AAAA-LL-ZZ-HHMM.md` în folderul de date, cu ora de început a rulării (formatul: `team/radu/documente/destinatie-acum-v1.md`, secțiunea 2). Același text ca în sesiune, cu trei diferențe: secțiunea „Ce contează” rămâne goală (aplicația o ia din `azi.json`), rândurile legate de un lucru se termină cu `{id}`, iar rândurile de sănătate cu `{sensibil}`.

**Pasul 3**, la începutul agendei, după obiective, se adaugă:
> **Ieri:** un rând, din bifele de la ultima ședință: „Ai închis N lucruri (x profesionale, y personale, z administrative); ai deblocat M; obiceiuri: a din b.” E feedbackul bifelor (Alex: „tu să primești acel feedback”).

**Pasul 5** se înlocuiește cu:
> 5. **Închiderea.** Commit și push; Trello și pașii lunii din Destinație la zi (D-109). Ordinea:
>    a. **Bifele de la ultima ședință** (citite cu `dest facute --de-la <ultima ședință>`, sau din fișiere pe formatul de azi): pașii închiși din aplicație (`gata_la` scris de aplicație) → cardul lor pe Trello trece în Done; pașii cu `alex_facut` → owner-ul află că mingea e iar la el, iar cardul 👤 devine 🤖; rândurile bifate din `azi.json` fără pas → câte un lucru închis (gata), owner Alex, cu `gata_la` din rând și `sursa: "sedinta"`; un pas redeschis din aplicație al cărui card e în Done → cardul se întoarce.
>    b. **Întârziatele:** fiecare lucru al lui Alex cu termenul trecut primește o soartă (checklistul de azi, termen nou cu motivul, renunțat, alt owner). După ședință, banda „Rămase din urmă” e goală.
>    c. `azi.json`, rescris: rândurile cu `pas` doar dacă rândul *este* acel pas; `obiectiv` pe rând; `obiceiuri` cu momentele propuse de Suzy.
>    d. Agenda în `sedinte/`.

**Pasul 1c** (Suzy), la „Obiceiuri azi”, se adaugă:
> Suzy citește ritmul din `obiceiuri/AAAA-LL.json` (ce s-a bifat ieri și în ultimele 7 zile). Dacă un obicei a rămas nebifat două zile la rând, propune azi un moment mai scurt sau mai ușor, nu un reproș. Momentele propuse intră în `azi.json → obiceiuri`.

### Diff-ul pentru `~/.claude/scheduled-tasks/sedinta-de-dimineata/SKILL.md`

**Pasul 4**, după „Începe ÎNTOTDEAUNA cu: Obiectivele noastre …”, se adaugă imediat după listă:
> **Ieri** (un rând): ce a închis Alex de la ultima ședință, pe profesional / personal / administrativ, câte a deblocat și obiceiurile (a din b). Sursa: pasul 5a.

**Pasul 5** se înlocuiește cu:
> 5. Aplicația „Destinație” (D-105, D-126): actualizează datele private din `.claude/agent-memory-local/destinatie/` după `apps/destinatie/README.md`, în ordinea asta:
>    (a) **bifele lui Alex de la ultima ședință**: pașii cu `gata_la` ≥ ziua ultimei ședințe (închiși din aplicație) → Trello Done; pașii cu `alex_facut` → anunți owner-ul, cardul 👤 devine 🤖; rândurile bifate din `azi.json` fără pas → câte un pas nou închis (`stare: gata`, `gata_la` din rând, owner Alex, `sursa: "sedinta"`); un pas redeschis al cărui card e în Done → cardul se întoarce. Din (a) iese rândul „Ieri” din agendă.
>    (b) în `luni/AAAA-LL.json`, `stare` și `unde_suntem` pentru pașii care s-au mișcat, și `actualizat`. **Niciun lucru al lui Alex nu rămâne cu termenul trecut:** îl pui în checklist, îi dai un termen nou (cu motivul în `unde_suntem`), îl închizi sau îl dai unui agent. `fixat: "AAAA-LL-ZZ"` doar când un lucru trebuie să stea sus mai multe zile, cu motivul în `unde_suntem`.
>    (c) rescrie `azi.json`: 3–5 rânduri, fiecare cu `arie` și `obiectiv` (O1–O4); `pas` DOAR dacă rândul este chiar acel pas (altfel fără `pas`); plus `obiceiuri` (momentele propuse de Suzy: `id`, `moment`, `durata_min`, `nota`).
>    (d) scrie agenda completă în `sedinte/AAAA-LL-ZZ-HHMM.md` (ora de început a rulării): front matter `data`, `ora`, `tip` (sedinta / recalibrare); secțiunile agendei ca titluri `##`; „Ce contează” goală (o ia aplicația din `azi.json`); `{id}` la finalul rândurilor legate de un lucru sau un obicei; `{sensibil}` pe rândurile de sănătate. Fără sume.
>    (e) semnalele, ca până acum.
>    În agendă, un rând: „Luna: X din Y pași gata; așteaptă după tine: …”.

**Pasul 2**, la zona personală (Suzy), se adaugă:
> Suzy citește și `obiceiuri/AAAA-LL.json` (ritmul pe ultimele 7 zile) și propune momentele de azi; dacă un obicei a rămas nebifat două zile, propune ceva mai scurt, fără reproș.

**De la trecere (04.01.2027),** în 5a, `dest facute --de-la` înlocuiește citirea fișierelor, iar mutarea în Done dispare odată cu Trello Planning (v3.10).

---

## 3. Timeline-ul lunii
Benzile sunt cele din secțiunea 1. Câteva reguli în plus:
- **Ce acoperă:** tot ce are Alex deschis din luna curentă și din urmă, plus banda „Mai târziu” (restrânsă). Pe formatul de azi, „Mai târziu” = pașii din lunile viitoare (`luni/2027-01.json`); în v3 se adaugă Backlog-ul (`luna: null`).
- **Săptămânile** vin din `saptamani[]` (titlul și tema: „14–18 dec · Săptămâna conversațiilor”). Tema arată planul săptămânii fără niciun câmp nou.
- **Zilele:** în benzile Mâine și Săptămâna asta, rândul își arată ziua („joi 10”). Dacă Ioana vrea marcaje pe zile în bandă, ziua vine din `termen`.
- **Întârziatele:** banda 2, cu „din <data>” pe fiecare rând. Nu se colorează alarmant: banda trebuie să fie goală după ședință, iar dacă nu e, e treaba lui Tudor.
- **Un lucru bifat** iese din timeline (cu celebrarea) și intră în coș. Rămâne în timeline, tăiat, până la următoarea reîncărcare a ecranului, ca Alex să-l poată anula (secțiunea 4).
- **Echipa lucrează la** stă în aceleași benzi, după lista lui Alex (sau ca strat separat; decizia Ioanei). Pe fiecare rând: agentul și starea.

---

## 4. Bifa și feedbackul către Tudor

### Ce înseamnă bifa (depinde de al cui e pasul următor)
| Lucrul | Ce înseamnă bifa | Formatul de azi (aplicația scrie, sub lacăt, pe fișierul recitit) | v3 |
|---|---|---|---|
| Al lui Alex (`owner` Alex) | „gata” | `stare: "gata"`, `gata_la: azi` în `luni/<luna>.json` (exact ce face azi bifa din Personal, `Scrieri.bifaPersonal`, extinsă la orice arie) | `dest inchide <id> gata` |
| Al unui agent, „așteaptă după Alex” | „am făcut partea mea” (am aprobat, am trimis, am răspuns); mingea se întoarce la owner | `stare: "în lucru"`, `alex_facut: azi` (câmp nou, opțional) | `dest raspunde <id> "Făcut"` (starea devine „în lucru”, rândul intră în jurnal) |
| Rând din `azi.json` cu `pas`/`task` | bifa rândului **și** a lucrului (una dintre cele de mai sus) | `bifat`, `gata_la` în `azi.json` + scrierea de mai sus | ca acum în `azi.json` + comanda de mai sus (v3.6) |
| Rând din `azi.json` fără pas | bifa rândului | `bifat`, `gata_la` în `azi.json` | la fel |
| Card de pe board | nu se bifează din aplicație | – | – |

**Da: bifa unui rând legat de un pas închide și pasul.** E deja regula din v3.6 („dacă rândul are `task`, se adaugă și `dest inchide`”). Pe formatul de azi aplicația scrie direct în fișierul lunii (ca în Personal), deci ședința nu mai trebuie să copieze bifa. Condiția: rândul să fie chiar acel pas (regula nouă pentru ședință, secțiunea 2).

**Rândul fără pas** intră în coș imediat (provizoriu, din `azi.json`), iar ședința următoare îl transformă într-un lucru închis, cu `gata_la` din rând, ca să rămână în coș și după ce `azi.json` se rescrie. Nu creăm pași dinainte pentru rânduri mici (de exemplu „citești brief-ul”): devin lucruri doar dacă s-au făcut. În v3 asta e o comandă nouă, scurtă: `dest facut "<titlu>" --data AAAA-LL-ZZ --arie P4 --cine tudor` (creează lucrul direct închis).

### Debifarea
- **Imediat** (bifa greșită): rândul rămâne tăiat în timeline, cu „Anulează”. Anularea pune la loc **starea de dinainte** (aplicația o ține minte cât e deschis ecranul) și șterge `gata_la` / `alex_facut`. v3: `dest redeschide <id> --nota "bifat din greșeală"`, apoi `dest stare <id> "<starea de dinainte>"`.
- **Mai târziu, din coș:** „Redeschide” (ca în panoul „făcute” din Personal). Starea revine la „de făcut” (formatul de azi) sau prin `dest redeschide` (v3, cu jurnalul).
- Rândul din `azi.json` legat se debifează odată cu lucrul.
- Fără celebrare la debifare.

### Cum află Tudor
```mermaid
sequenceDiagram
    participant A as Alex (ACUM)
    participant F as Fișierele de date
    participant T as Ședința (Tudor)
    participant O as Owner-ul (agent)
    A->>F: bifează (gata / partea mea)
    Note over F: azi: gata_la, alex_facut, azi.json<br/>v3: dest inchide / dest raspunde (jurnal)
    T->>F: dimineața: ce s-a mișcat de la ultima ședință
    T->>T: Trello Done (cât timp Trello e sursa)<br/>rândurile fără pas → lucruri închise
    T->>O: „Alex a făcut partea lui la <lucru>”
    T->>A: agenda: „Ieri ai închis N, ai deblocat M”
```
- **Formatul de azi:** Tudor caută pașii cu `gata_la` ≥ ziua ultimei ședințe (din `ultima-sedinta.json`) și pașii cu `alex_facut`. Comanda de citire `dest facute --de-la AAAA-LL-ZZ [--json]` face asta pe ambele formate (citirea vechiului format se convertește în memorie, cu aceeași mapare ca `migreaza.mjs`; `dest` tot nu scrie într-un folder nemigrat).
- **v3:** același `dest facute --de-la`, din `inchis.data` și din rândurile de jurnal ale lui Alex.
- **Scrieri simultane:** pe formatul de azi, ședința scrie fișierul lunii de mână, iar aplicația sub lacăt și pe fișierul recitit; fereastra de risc e mică (ca azi, la Personal) și dispare în v3.

---

## 5. Coșul cu lucruri făcute

### Ce e o intrare în coș
Coșul **este** colecția „Închise” din v3, filtrată pe motivul „gata”. Nu are fișier propriu și nu se scrie nimic în el. Calculul e o singură funcție (extinderea lui `Store.inchise` / `inchiseDepartament` la toate lunile, fără filtru de departament):

| Intră | Formatul de azi | v3 |
|---|---|---|
| Pașii și lucrurile închise ca „gata” | `stare: gata` | `inchis.motiv: gata`; tip task, postare, oportunitate (ideile nu, ca să nu numărăm de două ori același lucru) |
| Bifele de azi încă neajunse în fișiere | rândurile bifate din `azi.json` (cu pas sau fără), deduplicate după `pas` | la fel |
| Cardurile de pe board, din Done | owner `alex` sau `alex+andreea` | la fel |
| **Nu intră** | renunțat, înlocuit (rămân în „Închise”, C4) | idem |

**Fiecare intrare păstrează** (toate există deja): `id`, textul, ziua (`gata_la` / `inchis.data` / `inchis_la`; pașii vechi fără dată: termenul, cu „≈”, numărați în lună, dar nu în zi sau săptămână), aria, owner-ul, tipul (postare publicată, oportunitate câștigată), departamentul, `sensibil`.

### Ce numără (vederile)
| Dimensiunea | Valorile | Regula |
|---|---|---|
| **Perioada** | azi · săptămâna asta · luna asta · de la început | după ziua intrării; „de la început” e contorul care doar crește (`pasiFacuti` de azi) |
| **Felul** | Profesional · Personal · Administrativ | exact `ariePersonal` (aceeași regulă ca modulul Personal): nil → Profesional (arie R sau departament), P1–P4 → Personal, ADMIN → Administrativ. Trei cifre, nu două: lucrurile fără arie (reînnoiri, acte, taxe) nu sunt nici drum profesional, nici personal, iar Alex a zis „etc.” |
| **Al cui** | Tu · Echipa | Tu = owner Alex (și cardurile `alex+andreea`); Echipa = restul. Implicit: **Tu** |
| **Aria** | R1–R4, P1–P4, fără arie | aria intrării |
| **Săptămânile lunii** | S1…S5 | ca rândul „Făcute” din Harta lunii (`saptamanaFacut`); de aici „săptămâna asta față de săptămâna trecută” |

**Ai deblocat:** o cifră separată, lângă coș, nu în el: de câte ori a făcut Alex „partea lui” la un lucru al unui agent (formatul de azi: `alex_facut` în perioadă; v3: rândurile de jurnal scrise de `dest raspunde`). Lucrul intră în coș abia când îl închide owner-ul, la „Echipa”. Așa coșul nu numără același lucru de două ori, iar munca de deblocare a lui Alex (O2) se vede.

**Câștigurile** (`castiguri.json`) rămân separate: un câștig e ales, nu automat. Mai târziu, „+ Câștig” poate porni dintr-o intrare din coș.

### Legătura cu ce există
| Ecranul | Ce vede din coș |
|---|---|
| ACUM, coșul | tot, cu vederile de mai sus |
| Harta lunii, rândul „Făcute” | luna, pe săptămâni (neschimbat) |
| Departamente, „N făcute în <lună> ›” | luna, pe departament (neschimbat) |
| Personal, „făcute” pe arie | luna, pe aria personală (neschimbat) |
| Închise (C4, v3) | toate motivele, nu doar „gata” |
| Obiceiuri | nu intră (secțiunea 7) |

**Zborul în coș:** aceeași mișcare ca rândul „Făcute” (`Facute.swift`): când un lucru trece pe gata cu ecranul deschis, aplicația știe sursa (rândul din timeline) și ținta (coșul). Celebrarea și forma coșului sunt ale Ioanei. Ce îi dau eu: după bifă se știu, fără calcul nou, cifra nouă pe azi, pe săptămână și pe fel („+1 · 4 azi · 3 profesionale”), deci celebrarea poate spune ce s-a schimbat. Celebrarea e la închidere și, mai mică, la „partea mea”; niciuna la debifare; cu Reduce Motion, lucrul doar apare în coș.

---

## 6. Locul în aplicație

**Recomandarea:** ACUM devine primul tab și ecranul de la pornire. Obiceiurile stau imediat după, pentru că sunt tot de fiecare zi. Comutatorul se citește de la ziua de azi spre drumul lung:

| Tasta | Ecranul |
|---|---|
| ⌘1 | **ACUM** (la pornire; Esc duce aici) |
| ⌘2 | **Obiceiuri** |
| ⌘3 | Destinație |
| ⌘4 | Anul |
| ⌘5 | Luna curentă |
| ⌘6 | Echipa (⇧⌘6 fața „Departamentele”) |
| ⌘7 | Personal |

**De ce:** ACUM e ce deschide Alex ca să se organizeze; destinația rămâne la vedere ca bandă sus (`Orizont`, ca pe Anul și pe Lună), deci „containerul” nu dispare din ziua lui. Tastele se mută acum, cât aplicația are o săptămână și obișnuința nu s-a format.

**Ce schimbă:** pe 04.12 Alex a ales ca Destinația (A1, cu „Unde suntem”) să rămână primul ecran. De aceea e o decizie pentru el. Varianta care păstrează alegerea de atunci: Destinația rămâne ⌘1 și ecranul de pornire, ACUM devine ⌘2, Obiceiurile ⌘3, iar restul se mută cu două poziții.

**Suprapunerea cu A1 („Unde suntem”, T-073, pasul 5):** lista „Te așteaptă” din A1 și lista din ACUM sunt același calcul. Propun ca A1 să păstreze doar cifrele, iar clicul pe „te așteaptă” să deschidă ACUM. Mike construiește o singură listă, iar Alex nu vede aceleași lucruri în două locuri.

---

## 7. Tab-ul Obiceiuri

### Ce sunt și unde stau
Lista rămâne unde e: `departamente.json → personal.obiceiuri.lista` (`id`, `titlu`, `arie`). Două câmpuri opționale, pentru mai târziu: `zile` (implicit „zilnic”; altfel, de exemplu, `"lu-vi"`) și `de_la` (ziua de la care se numără un obicei nou). Un obicei nou = un rând nou în listă; niciun cod.

**Obiceiurile nu sunt lucruri.** Nu au termen, nu se închid, nu intră în `taskuri/`, nici în v3. Au fișierul lor.

### Unde se scrie bifa zilei
`obiceiuri/AAAA-LL.json`, un fișier pe lună, în folderul de date (exemplu inventat: `apps/destinatie/date-exemplu/obiceiuri/2026-12.json`):

```json
{
  "luna": "2026-12",
  "public": false,
  "zile": {
    "2026-12-07": ["o1", "o3"],
    "2026-12-08": ["o1"]
  },
  "pauze": ["2026-12-28", "2026-12-29"]
}
```
- **Bifa** adaugă id-ul obiceiului în ziua de azi; debifarea îl scoate. Aplicația scrie fișierul direct (ca `azi.json`), sub lacăt și pe fișierul recitit; dacă luna n-are încă fișier, îl creează.
- **De ce nu în `azi.json`:** `azi.json` se rescrie în fiecare dimineață, iar ritmul cere istoricul. De ce un fișier pe lună: ca `luni/`, mic și ușor de citit.
- **`pauze`:** zilele care nu se numără (concediu, zile de liniște, boală). Le pune Suzy sau Alex; nu se cere motivul.
- **v3:** neschimbat. Fișierul stă în repo-ul privat, alături de `taskuri/`. Pentru agenți (de exemplu Alex îi spune lui Suzy în chat „am făcut training”), o comandă scurtă, mai târziu: `dest obicei o1 [--zi AAAA-LL-ZZ] [--scoate]`.
- **Momentul propus azi** nu stă aici: stă în `azi.json → obiceiuri` (secțiunea 2), pentru că e planul zilei și se rescrie zilnic.

### Ce citește ședința
Suzy, la pasul 1c: ce s-a bifat ieri, ritmul pe ultimele 7 zile, pauzele. Scrie momentul propus pentru azi în `azi.json → obiceiuri` și rândurile `{o1}` din agendă. Un obicei nebifat două zile la rând primește a doua zi un moment mai scurt sau mai ușor, nu o observație. În rândul „Ieri” din agendă: „obiceiuri: 2 din 3”.

### Continuitatea, blând
Ziua care contează = orice zi (sau ziua din `zile`), mai puțin pauzele, de la `de_la` (implicit prima zi din fișiere) până ieri; azi se numără doar dacă e bifat.

| Cifra | Regula | De ce e blândă |
|---|---|---|
| **Ritmul** (cifra mare) | „5 din ultimele 7 zile” | o zi ratată scade cu una, nu la zero |
| **Seria** | zile la rând în care obiceiul a fost făcut, cu **o zi iertată** pe orice fereastră de 7 zile: o singură zi ratată nu rupe seria; a doua, în aceeași fereastră, o încheie | o zi grea nu șterge o lună |
| **Săptămâna** | zile bifate / zile care contează în săptămâna calendaristică, ca procent | – |
| **Luna** | la fel, pe lună | – |
| **De la început** | totalul bifelor; doar crește | progresul nu dispare niciodată |

Seria încheiată nu se afișează ca pierdere („seria s-a rupt”), ci ca „cea mai lungă serie: 12 zile” lângă cea nouă. Textul exact e al Ioanei.

### Coșul
Bifele obiceiurilor **nu intră în coș**, ca să nu umfle numărătoarea lucrurilor făcute (trei obiceiuri ar aduce peste 60 de intrări pe lună). În coș apare un rând separat, pe Personal / P4: „Obiceiuri: 41 de bife luna asta”. Celebrarea la bifa unui obicei e mai mică decât la un lucru (Ioana).

### Locul
Tab-ul **Obiceiuri**, ⌘2, imediat după ACUM (secțiunea 6). În ACUM, obiceiurile de azi apar și ca o bandă mică, cu momentul propus și căsuța: aceeași bifă, același fișier. Tab-ul arată istoricul: pe fiecare obicei, ritmul, seria, săptămâna și luna, plus o grilă pe zile (forma e a Ioanei).

### Discreția
Totul e zonă personală (D-111): nu intră în export (exportul nu citește `obiceiuri/`), nu ajunge pe Trello și nici în repo-ul public. Obiceiurile de acum sunt în P4, deci nu se acoperă; un obicei din P1 s-ar acoperi ca restul ariei P1.

---

## 8. Pașii pentru Mike

> **Pașii 1, 3 și 4 sunt completați de v1.1** (filtrele și filtrele rapide); tabelul actualizat e la finalul secțiunii v1.1.
Fiecare pas se termină cu o verificare pe care o poate face oricine. Ioana vede randările la pașii 3, 4, 5 și 6. Pe datele reale se lucrează doar pe o copie.

| # | Pasul | Ce face | Verificarea („gata” când…) | Proba 18.12? |
|---|---|---|---|---|
| 1 | **Regula ACUM** | `acum(ctx)` în `reguli.mjs` și `Store.acum`: lista lui Alex, benzile, ordinea (cheile a–g), motivul afișat, stratul „Echipa”, grupul „De pe board-uri”. `dest acum [--json]`, doar citire, pe ambele formate. `Destinatie --acum-cifre` scrie același JSON. Date de probă noi în `date-exemplu/` (cu `DESTINATIE_AZI` fixat) care acoperă fiecare bandă și fiecare cheie. | Testul de paritate (JS față de Swift) trece; pe o copie a datelor reale, cu `DESTINATIE_AZI=2026-12-08`, primele 10 sunt cele din tabelul din secțiunea 1. | da |
| 2 | **Bifa** | O singură cale pentru toate bifele (generalizarea `Scrieri.bifaPersonal`): owner Alex → gata; agent care așteaptă → `alex_facut` (v3: `dest raspunde`); rândul din `azi.json` legat, în oglindă; anularea cu starea de dinainte; redeschiderea. `--bifa <id>` / `--debifa <id>` pentru teste. | Pe o copie, în ambele formate, fiecare caz din tabelul din secțiunea 4 scrie exact câmpurile din tabel (diff pe fișiere); `dest verifica` = 0 erori pe copia v3. | da |
| 3 | **Ecranul ACUM** | Tab-ul, ⌘1, ecranul de la pornire (după decizia lui Alex), benzile, căsuța, celebrarea și zborul în coș după specificația Ioanei. `--captura <png> --ecran acum`. | Ioana confirmă randarea; o bifă cu aplicația deschisă scrie în fișier în sub 2 s, iar lucrul zboară în coș. | da |
| 4 | **Coșul** | Funcția unică (extinderea `inchise` la toate lunile), vederile: perioada × fel × al cui; „ai deblocat”; „Redeschide”. `dest facute --de-la AAAA-LL-ZZ [--json]`. | Cifrele coșului = `dest facute` pe aceleași date; rândul „Făcute” din Harta lunii, Departamentele și Personal dau aceleași cifre ca înainte (capturile identice). | da (perioada × fel × al cui) |
| 5 | **Ședința în aplicație** | Citirea `sedinte/*.md` (cea mai nouă de azi, altfel ultima), parserul mic (front matter, `##`, liste, bold, linkuri, `{id}`, `{sensibil}`), checklistul din `azi.json` sub „Ce contează”, căsuța pe rândurile `{id}` ale lui Alex. | Exemplul `date-exemplu/sedinte/2026-12-03-0730.md` se randează (Ioana confirmă); un rând `{T-111}` deschide fișa; rândul `{sensibil}` e acoperit. | da |
| 6 | **Obiceiuri** | `obiceiuri/AAAA-LL.json` (citire, bifă, debifare, creat la nevoie), tab-ul ⌘2, banda din ACUM cu momentul din `azi.json → obiceiuri`, ritmul pe 7 zile și seria cu ziua iertată. Lista din `date-exemplu/departamente.json → personal.obiceiuri` (de adăugat, inventată). | Bifa scrie în fișier; pe exemplul din `date-exemplu/obiceiuri/2026-12.json`, ritmul și seria ies cum sunt calculate de mână în test. | da (bifa, ritmul, seria) |
| 7 | **Procesele** | Tudor aplică diff-urile din secțiunea 2 în `sedinta-dimineata.md` și `SKILL.md`, după pașii 2 și 5. README-ul aplicației: fișierele noi și „ce scrie aplicația”. | Prima ședință după schimbare scrie `sedinte/…md`, `obiceiuri` în `azi.json` și rândul „Ieri”. | da |

**După probă (până pe 04.01):** `fixat` și `dest fixeaza`; coșul pe arii și „de la început”; istoricul ședințelor (‹ ›); procentele obiceiurilor pe săptămână și pe lună, `pauze`, `dest obicei`; `dest facut`.

**Riscul de calendar:** Mike are deja pe 15–18.12 ecranele A1, C2, C3, A2, C1, C4 (T-073, pașii 5–7). ACUM și Obiceiurile nu încap toate peste ele până pe 18.12. Propunerea mea: întâi ACUM, coșul și Obiceiurile (ce îl ajută pe Alex zilnic), A1 doar cu cifre (lista e ACUM), iar A2 și C1 după probă, dacă e nevoie. E o alegere pentru Alex (mai jos).

---

## Decizii pentru Alex
1. **Ce deschide aplicația:** ACUM (⌘1, recomandarea mea; destinația rămâne ca bandă sus) sau Destinația, ca pe 04.12?
2. **Ordinea pe 18.12, dacă nu încap toate:** ACUM + coșul + Obiceiurile întâi, iar Echipele (A2) și Ideile (C1) după probă (recomandarea mea)?
3. **„Deblochează echipa” înaintea relevanței** în fiecare bandă (ce ține un agent pe loc urcă deasupra lucrurilor tale din aria lunii)? Recomandarea mea: da, de verificat cu Elena la prima evaluare.

**Luat implicit** (se schimbă într-un singur loc): benzile pe timp și relevanța în bandă; „Rămase din urmă” după Azi și golită la fiecare ședință; coșul pe trei feluri (Profesional, Personal, Administrativ) și implicit pe „Tu”; „ai deblocat” ca cifră separată; obiceiurile în afara coșului, cu ritmul pe 7 zile și o zi iertată în serie; agenda ca Markdown, un fișier pe rulare; checklistul doar în `azi.json`.

---

## v1.1 Toți pașii lunii, cu filtre (Alex, 2026-12-08)

### Ce a cerut Alex, în cuvintele lui
„Aș vrea la Acum să apară toate task-urile din luna respectivă. Și să pot pune filtre - pe fiecare agent, pe departamente, pe dată, pe categorie personal sau profesional etc.” Și: „inclusiv filtru pe azi, cu ce a rezultat din sedinta”.

**Ce se schimbă față de v1:** lista din ACUM nu mai e doar a lui Alex. Arată implicit **toți pașii lunii**: ai lui, ai agenților și ce așteaptă după el. Banda „Echipa lucrează la” dispare: agenții stau în aceeași listă. Lista de v1 devine filtrul rapid „Ale mele”.

### Ce arată ACUM fără niciun filtru
- Toți pașii deschiși din luna curentă (formatul de azi: `luni/<luna curentă>.json → pasi[]`; v3: lucrurile cu `luna` = luna curentă, task și postare), plus cei rămași în urmă din lunile trecute, plus rândurile din `azi.json`.
- Aceleași benzi ca în v1 (Azi, Rămase din urmă, Mâine, Săptămâna asta, săptămânile următoare, Fără dată, Mai târziu restrânsă, De pe board-uri restrânsă).
- Pe datele reale de azi: 53 de pași deschiși în decembrie, dintre care 35 îl privesc pe Alex.
- **Căsuța** apare doar pe pașii unde următorul pas e al lui Alex (owner Alex sau „așteaptă după Alex”), cu sensurile din secțiunea 4. Pașii agenților arată owner-ul și starea, fără căsuță: îi închide owner-ul. Clicul deschide fișa.

### Ordinea pe toată lista
Rămâne regula din secțiunea 1, aplicată pe toată lista, cu o singură cheie nouă (**d**), ca pașii lui Alex să nu se piardă printre ai echipei:

| # | Cheia (în fiecare bandă) |
|---|---|
| a | fixat de Tudor |
| b | se poate face acum (blocații de altcineva coboară) |
| c | deblochează echipa (un agent stă după Alex) |
| **d** | **al lui Alex** (owner Alex) înaintea pașilor agenților |
| e | relevanța pentru obiective (−1…2) |
| f | termenul |
| g | „în lucru” înaintea lui „de făcut” |
| h | id-ul |

Cu filtrul „Ale mele”, ordinea e exact cea din v1. Cheia **d** intră pe lista pentru Elena (T-077): poate Alex vrea pașii echipei amestecați după relevanță.

### Board-urile WISE și Health: rămân jos, separat, dar filtrele se aplică și lor
Nu le amestec în ordinea comună, din același motiv ca în v1: termenele și ordinea lor le țin Alex și Andreea pe Trello, iar 5 carduri cu termene din noiembrie ar umple „Rămase din urmă”. Ca să fie complete, acum intră **toate** cardurile din action plan (și ale Andreei, și cele fără owner), în banda restrânsă „De pe board-uri”, în ordinea de pe board. Filtrele se aplică și benzii ăsteia: cu „Departament = The Wise” vezi pașii Wise din Destinație sus și cardurile de pe board jos, împreună. Un filtru în plus, „Sursa” (Destinație / board WISE / board Health), le arată doar pe ele. Cardurile Health rămân acoperite („Pas de sănătate”, D-111).

### Filtrele
Între dimensiuni, filtrele se combină cu „și”; într-o dimensiune, valorile alese se combină cu „sau” (de exemplu: owner Ana sau Clara, și categoria Profesional, și săptămâna asta).

| Filtrul | Valorile | De unde vine (aceeași regulă ca ecranele existente) |
|---|---|---|
| **Owner** | Alex, fiecare agent din `ECHIPA.md`, „de clasificat” (fără owner sau owner necunoscut); pe board-uri și „Andreea”, „fără owner” | `owner`, normalizat cu `slug` (pe formatul de azi e „Ana”, în v3 `ana`). Lista de agenți vine din tabelul „Roluri” din `ECHIPA.md`, ca la ecranul Echipa |
| **Departament** | departamentele din `departamente.json` (în ordinea lor), „Personal”, „fără departament” | `Store.departament` / `departamentDe` (explicit, `pasi_alex`, owner → Categorie din `ECHIPA.md`); pașii personali → „Personal”; restul → „fără departament” |
| **Dată / perioadă** | azi, mâine, săptămâna asta, săptămâna viitoare, luna asta (implicit), rămase din urmă, interval ales | „data” lucrului din secțiunea 1 (`termen`, altfel săptămâna planificată). În coș, data e ziua închiderii |
| **Categorie** | Profesional, Personal, Administrativ | `ariePersonal` (aceeași regulă ca modulul Personal și coșul) |
| **Arie** | R1–R4, P1–P4, fără arie | `arie` |
| **Stare** | de făcut, în lucru, așteaptă după Alex, întârziat, blocat (v3) | `stare`; „întârziat” și „blocat” se calculează (v3.5), nu se scriu |
| **Sursa** | Destinație, board WISE, board Health | `extern.board` |

### Filtrele rapide
Două butoane mereu la vedere, care se pot combina cu restul și între ele:
- **Ale mele** = ce are Alex de făcut: owner Alex sau „așteaptă după Alex” (`laAlex`). E lista din v1. Nu e același lucru cu „Owner = Alex”, care lasă pe dinafară pașii agenților care așteaptă după el.
- **Azi** = ce a rezultat din ședință pentru azi: rândurile din `azi.json` (și cele fără pas), pașii legați de ele (`pas` / `task`) și orice pas cu termenul azi. Deasupra listei filtrate stă agenda ședinței, iar dedesubt un rând „N rămase din urmă ›”, care scoate filtrul de dată, ca întârziatele să nu dispară din vedere. Obiceiurile de azi (momentele din `azi.json → obiceiuri`) apar tot aici.
- **Azi + Ale mele** = checklistul lui Alex și ce are el cu termen azi: cea mai scurtă listă posibilă.

### „Azi” e vederea implicită după fiecare ședință nouă
**Regula:** când o ședință nouă rescrie `azi.json`, prima deschidere a lui ACUM după aceea arată filtrul „Azi”. După ce Alex schimbă filtrul, aplicația îl ține pe al lui până la ședința următoare (inclusiv o recalibrare în aceeași zi, care e tot o ședință nouă).

**De ce nu „până la prima bifă” sau „până la prânz”:** o listă care își schimbă singură forma după o bifă sau la o oră fixă îl ia pe Alex prin surprindere în mijlocul lucrului. Momentul firesc de schimbare e ședința: atunci Tudor a ales ce contează azi, iar o vedere de 53 de pași ar acoperi alegerea asta. Recalibrarea e un plan nou, deci arată iar „Azi”.

**Cum știe aplicația că ședința e nouă:** `azi.json` primește câmpul `sedinta`, numele agendei din `sedinte/` (de exemplu `"2026-12-08-0742"`). E și legătura dintre checklist și agenda din care vine. Aplicația ține minte ultima valoare văzută; o valoare nouă = ședință nouă.

### Filtrul se ține minte
**Da**, cum ai recomandat. Se păstrează în preferințele aplicației de pe Mac (`UserDefaults`, ca folderul de date), nu în folderul de date: e o preferință de ecran, nu o dată, și nu intră în niciun repo. Cu excepția de mai sus: după o ședință nouă, prima vedere e „Azi”.
- Filtrele active stau mereu la vedere, ca etichete deasupra listei, fiecare cu „×”. **„Toate”** le scoate pe toate dintr-un clic.
- Dacă un filtru ascunde rânduri din checklistul de azi, banda Azi spune asta într-un rând („2 rânduri din ședință ascunse de filtru”).

### Filtrele se aplică și coșului și contoarelor
Același filtru, aceeași funcție, peste tot în ACUM:
- **Timeline-ul:** pașii deschiși care trec de filtru.
- **Contoarele** de deasupra listei (de exemplu „53 de pași · 14 te așteaptă · 6 rămase din urmă”) se calculează pe lista filtrată.
- **Coșul:** intrările care trec de filtru. Diferența: la dată/perioadă, coșul folosește ziua închiderii, iar „Stare” nu se aplică (în coș totul e gata). Vederea „Tu / Echipa” din secțiunea 5 dispare: o înlocuiesc filtrul de owner și „Ale mele”.
- **Agenda ședinței** nu se filtrează: e textul lui Tudor.
- **Obiceiurile:** doar filtrul Categorie (Personal) și Arie (P4) le ascund sau le arată.

### În v3: câmpurile pe care se filtrează
| Filtrul | Câmpul în `taskuri/<id>.json` | Există peste tot? |
|---|---|---|
| Owner | `owner` | da, cu o excepție: lucrurile adăugate de Alex din aplicație n-au owner până le clasifică Tudor; apar la „de clasificat” |
| Departament | se calculează din `departament` (explicit) sau din `owner` + `ECHIPA.md` | da, nu se scrie nimic nou |
| Dată | `termen`, `saptamana`, `luna`; în coș `inchis.data` | `luna` și `saptamana` le scrie `dest` (`saptamana` dedusă din `termen`) |
| Categorie | se calculează din `arie` + departament (`ariePersonal`) | da |
| Arie | `arie` | poate lipsi: „fără arie” e o valoare a filtrului |
| Stare | `stare` (+ întârziat, blocat calculate) | da, `dest` o scrie mereu |
| Sursa | lipsă = Destinație; `externe/` = board-ul | da |

**Ce adaug în `dest verifica`:** un avertisment (nu o eroare) pentru lucrurile cu `luna` completată, dar fără `owner` sau fără `arie`, ca ședința să le clasifice. Nu cer câmpuri noi. Pe formatul de azi, fiecare pas are deja `owner`, `saptamana` și `stare`; doar `arie` poate lipsi.

### Pașii pentru Mike, actualizați
Înlocuiesc rândurile 1, 3 și 4 din tabelul din secțiunea 8. Pașii 2, 5, 6 și 7 rămân.

| # | Pasul | Ce face | Verificarea („gata” când…) | Proba 18.12? |
|---|---|---|---|---|
| 1 | **Regula ACUM, pe toată luna** | `acum(ctx)` în `reguli.mjs` și `Store.acum`: toți pașii lunii, benzile, cheile a–h, motivul afișat, banda „De pe board-uri” cu toate cardurile din action plan. Plus **un singur predicat de filtru** (`filtreaza(lucru, filtru)`) pentru toate dimensiunile, cu filtrele rapide „Ale mele” și „Azi”. `dest acum [--ale-mele] [--azi] [--owner ana,clara] [--departament …] [--de-la … --pana-la …] [--categorie …] [--arie …] [--stare …] [--sursa …] [--json]`, doar citire, pe ambele formate. | Testul de paritate (JS față de Swift) trece pentru fiecare dimensiune și pentru două combinații; pe o copie a datelor reale (08.12), „Ale mele” dă primele 10 din secțiunea 1, iar fără filtre lista are 53 de pași. | da |
| 3 | **Ecranul ACUM** | Ca în v1, plus bara de filtre (forma e a Ioanei), filtrele rapide, etichetele active cu „×” și „Toate”, filtrul ținut minte în `UserDefaults`, „Azi” la prima deschidere după o ședință nouă (câmpul `sedinta` din `azi.json`), rândul „N rânduri din ședință ascunse de filtru”. | Ioana confirmă randarea; după o schimbare de `sedinta` în `azi.json` (pe o copie), ACUM se deschide pe „Azi”; un filtru ales rămâne după repornire. | da |
| 4 | **Coșul și contoarele** | Ca în v1, cu același predicat de filtru (data = ziua închiderii). `dest facute` primește aceleași opțiuni ca `dest acum`. | Pe aceleași date și cu același filtru, cifrele din coș și din contoare = `dest facute` / `dest acum`. | da |
| 1b | **`dest verifica`** | Avertismentul pentru lucrurile cu `luna`, fără `owner` sau `arie`. | Un lucru de probă nou în `date-exemplu/taskuri/`, cu `luna` și fără `owner`, dă avertismentul; `T-106` (fără lună, Backlog) nu îl dă. | după |

**Pentru Tudor (diff-ul ședinței, secțiunea 2):** la pasul 5c, `azi.json` primește și `"sedinta": "AAAA-LL-ZZ-HHMM"`, același nume ca agenda scrisă la 5d.

### Ce se schimbă în deciziile pentru Alex
Cele trei decizii din v1 rămân. Luate implicit în v1.1: board-urile rămân jos, separat, dar filtrabile; „Azi” e vederea după fiecare ședință nouă, iar în rest se ține minte ultimul filtru; pașii agenților n-au căsuță; cheia **d** („al lui Alex” înaintea agenților) se verifică cu Elena.
