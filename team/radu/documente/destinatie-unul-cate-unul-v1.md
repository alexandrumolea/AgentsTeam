# Destinație: „Unul câte unul” (logica și modelul de date) v1

> Owner: Radu. Data: 2026-12-18. Construiește: Mike. Designul (cardul, ceasul, gesturile, celebrarea) e al Ioanei: `team/ioana/documente/destinatie-unul-cate-unul-v1.md`. Aici e doar ce intră, în ce ordine, ce arată cardul, ce se scrie și unde. Unde numele diferă, câștigă cele de aici (așa a cerut și Ioana); secțiunea 11 face legătura cu presupunerile ei.
> Se sprijină pe `destinatie-acum-v1.md` (benzile, ordinea, bifa, Drop, ⌘Z) și pe `apps/destinatie/README.md`. Exemplele sunt inventate; datele reale stau doar în folderul privat.

## Ce cere Alex, în cuvintele lui (2026-12-18)
„Vreau să mai încercăm o pagină în destinație unde să am un fel de tinder al task-urilor. Aș vrea să văd task-ul, ce e de făcut acolo. Să pornesc un timer să lucrez la el sau să-i dau dismiss. Să mi se spună ce fel de task este: decizie, ceva de făcut și de ce contează: la ce obiective ajută acel task (dacă mai ajută la ceva - dacă se leagă suficient de bine de obiectivele mele).”

**Cum arată „gata”:** Alex deschide pagina și vede un singur card: ce e, ce are de făcut concret, dacă e o decizie sau ceva de făcut și la ce obiectiv ajută. Cu o tastă pornește ceasul, lasă cardul pe mâine sau renunță la el. Ce nu se mai leagă de obiectivele lui îi apare întâi, cu propunerea „Renunț”. Timpul lucrat rămâne scris, iar ședința de a doua zi îl citește.

## Principiile
1. **Pachetul e lista din ACUM, câte un card.** Aceleași elemente (`Store.acum`), aceeași ordine, aceeași bifă, același Drop, același ⌘Z. Nu există o a doua listă de ținut în acord.
2. **Tudor clasifică, aplicația nu ghicește.** Tipul și legătura cu obiectivele sunt o judecată. Le scrie ședința de dimineață, de mână, în câteva câmpuri scurte. Unde lipsesc, aplicația folosește o singură regulă de rezervă (departamentul) și spune deschis „neclasificat”.
3. **Ce se poate calcula nu se scrie.** Legătura cardului se calculează din legăturile pe obiective. Timpul pe pas și pe zi se adună din sesiuni.
4. **Personalul nu e judecat după O1–O5.** Un pas personal se leagă de aria lui (P1–P4) și nu primește niciodată „nu se mai leagă”.

```mermaid
flowchart LR
    T["Ședința (Tudor)<br/>ce_cere · urmatorul_pas<br/>obiective · de_ce · recomandare"] --> P["pașii lunii / taskuri/"]
    P -->|"Store.acum, doar ce e la Alex"| U["Unul câte unul<br/>un card"]
    U -->|"Încep / Pauză / Mai târziu"| TM["timp/AAAA-LL.json<br/>sesiunile"]
    U -->|"Gata / Am decis"| B["bifa din ACUM<br/>(+ decis)"]
    U -->|"Renunț"| D["Drop din ACUM"]
    U -->|"Îl păstrez"| K["pastrat pe pas"]
    U -->|"Nu acum"| N["preferințele aplicației<br/>(revine mâine)"]
    B --> P
    D --> P
    K --> P
    TM -->|"a doua zi"| T
```

---

## 1. Pachetul: ce intră

| Intră | Formatul de azi (`luni/*.json → pasi[]`) | v3 (`taskuri/`) |
|---|---|---|
| Pașii lui Alex | `owner: "Alex"`, deschis | `owner: "alex"`, deschis |
| Pașii agenților care stau după el (Alex are de dat un răspuns, o aprobare, o decizie) | `stare: "așteaptă după Alex"` (citit și ca „la Alex”, fără diacritice), orice owner | la fel, orice tip în afară de idee |

Concret: elementele din `Store.acum` cu `areCasuta == true` (sursa Destinație, nebifate, fără `alex_facut`), din toate benzile, inclusiv „Mai târziu”. E regula `laAlex` din `reguli.mjs`.

**Nu intră în v1:** cardurile de pe board-uri (WISE, Health: nu se pot închide din aplicație), rândurile din `azi.json` fără pas (rămân în ACUM), ideile, pașii pe care Alex și-a făcut deja partea (`alex_facut`), stările necunoscute (de exemplu „așteaptă răspuns” de la un client: nu e la Alex).

**Comutatorul pachetului**, sus, cu trei valori, ținut minte în preferințele aplicației:

| Valoarea | Ce intră (`categorie` din `Store.acum`, regula `ariePersonal`) |
|---|---|
| **Profesional** (implicit) | `profesional` |
| **Personal** | `personal` și `administrativ` |
| **Toate** | toate |

Filtrele din ACUM nu se aplică aici; pachetul are doar comutatorul ăsta. Așa, după o ședință (când ACUM e pe „Azi”), pachetul are tot ce e la Alex, cu rândurile de azi primele. (Ioana a presupus că pachetul ia filtrul activ din ACUM; am ales altfel pentru că „Azi” ar lăsa pachetul cu 3–5 carduri, iar Tudor a cerut profesionalul separat de personal.)

Pe datele reale de azi: 49 de pași la Alex (38 ai lui, 11 ai agenților care stau după el); 30 profesionali, 14 personali, 5 administrativi.

## 2. Ordinea

**Recomandarea mea (decizia 1 pentru Alex):**

0. **Întâi „curățenia”:** pașii profesionali care nu se mai leagă de obiective (secțiunea 4) și n-au `pastrat`. Se rezolvă în două secunde fiecare (Renunț sau Îl păstrez); după aceea nu mai apar primii.
1. **Apoi ordinea din ACUM, pe benzi:** Azi (rândurile din ședință, în ordinea lor), Rămase din urmă, Mâine, Săptămâna asta, Săptămânile următoare, Fără dată, Mai târziu.
2. **În fiecare bandă, cheile din ACUM v1.1, cu două schimbări** care se aplică și listei ACUM (o singură regulă, două vederi):

| # | Cheia | Ce se schimbă |
|---|---|---|
| a | fixat de Tudor | – |
| b | se poate face acum | – |
| c | deblochează echipa | – |
| **c2** | **decizie înaintea lui „de făcut”** | nou: `ce_cere: "decizie"` urcă (deciziile sunt scurte și deblochează) |
| d | al lui Alex înaintea agenților | – |
| **e** | **relevanța** | când pasul are `obiective`, legătura calculată decide: puternică = 2, slabă = 0, deloc = −1 (pe personal se ignoră). Fără `obiective`, regula de azi (aria lunii, aria în atenție, fără arie). |
| f–h | termenul, „în lucru” înainte, id-ul | – |

Varianta B (propunerea inițială a lui Tudor): toate deciziile întâi, peste benzi, apoi legătura, apoi termenul. Nu o recomand: o decizie cu termen peste trei săptămâni ar sta înaintea livrării de azi, iar pachetul ar avea altă ordine decât ACUM.

**Ordinea nu sare sub ochii lui Alex.** Datele se reîncarcă la 1,5 s. Cardul de pe ecran rămâne până la o acțiune; ordinea se recalculează doar după acțiune. Dacă pasul de pe ecran s-a închis între timp (l-a închis un agent), apare următorul, cu un rând mic: „S-a închis între timp”.

**Fără poziție de ținut minte.** Cardul curent = primul card din pachet care nu e lăsat „Nu acum” azi. Excepție: dacă merge ceasul, pagina se deschide pe cardul lui.

**„Nu acum” nu se întoarce în aceeași trecere.** Cardul trece la final și iese din pachet până mâine. La sfârșitul pachetului, „Reia cele N pentru mai târziu” le aduce înapoi (șterge „Nu acum” de azi).

## 3. Cardul: ce arată și de unde

| Locul pe card (numele Ioanei) | Ce scrie | De unde (azi / v3) | Când lipsește |
|---|---|---|---|
| Capsula tipului | **Decizie** / **De făcut** | `ce_cere` | v3 cu `intrebare` deschisă → Decizie; altfel **„De clasificat”** (capsulă neutră, fără culoare). În ordine contează ca „de făcut”. |
| Motivul „de ce acum” | același text ca în ACUM: „din ședință”, „Ana te așteaptă din 05.12”, „termen trecut din 12.12” | regula motivului din ACUM | – |
| Termenul | „termen azi”, „termen joi, 18.12”; nimic fără termen | `termen` | – |
| „▶ N min până acum” | timpul lucrat deja | adunat din `timp/*.json` (secțiunea 6) | nu apare |
| Titlul | ce e | `text` / `titlu` | – |
| **Ce e de făcut** | ce face Alex concret, la persoana a doua | `urmatorul_pas` (nou) | `intrebare.text` (v3), altfel `unde_suntem` / ultimul rând din jurnal (v3), altfel „Fără detalii. Primul pas e să-l descrii.” |
| **Recomandăm** (doar la decizii) | propunerea echipei, o propoziție | `recomandare` (nou) | nu apare |
| Variantele (doar la decizii) | 2–3 capsule | `intrebare.optiuni` (v3) | nu apar |
| Owner-ul | doar pe pașii agenților: „Ana · te așteaptă” | `owner`, `stare` | – |
| **De ce contează** | chip-urile O1–O5, fiecare cu legătura lui (puternică / slabă / nelegat), numele scurt din `docs/obiective.md` (`Echipa.obiective`) și motivul `de_ce` sub obiectivul principal | `obiective`, `de_ce` | **Rezervă:** obiectivele departamentului pasului (`departamente.json → obiective`, departamentul din `Store.departament`), arătate ca „slabă”, cu motivul „prin departamentul <nume>, neverificat”. Fără departament: „Neclasificat: Tudor îl leagă la ședință”. Rezerva nu dă niciodată „nu se mai leagă”. |
| **De ce contează, personal** | „Personal · P3 <titlul ariei>” și `de_ce`, dacă există; fără chip-urile O1–O5 | `arie`; titlul din `destinatie.json → arii` | Administrativ (fără arie): „Administrativ”. Niciodată „nu se mai leagă”. |
| Contorul | „4 din 31” | poziția în pachet | – |

**Ioana are un motiv pe fiecare obiectiv; aici e un singur motiv pe card** (`de_ce`), sub obiectivul principal, ca Tudor să scrie o propoziție, nu trei. Celelalte obiective legate apar doar cu numele și legătura.

**„Nu se mai leagă”** (legătura calculată = deloc, doar pe profesional, fără `pastrat`): starea 3.5 din designul Ioanei. Textul de istorie („Când l-am pus, ajuta la O3”) vine din obiectivele marcate `deloc` (secțiunea 4), iar `de_ce` spune ce s-a schimbat. Butoanele principale devin **Renunț** și **Îl păstrez**.

**Pașii sensibili** (P1, `sensibil`): pe Personal sau Toate, cardul e acoperit („Pas de sănătate”) până la clic, cu același comutator ca P1 din Personal; se acoperă la loc când pleci de pe pagină (D-111).

## 4. Câmpurile noi pe pas (le scrie Tudor, de mână)

Toate sunt opționale. Aceleași nume în ambele formate (pe pas în `luni/*.json` și pe lucru în `taskuri/`). Valorile se citesc și fără diacritice.

| Câmpul | Valorile | Ce înseamnă |
|---|---|---|
| `ce_cere` | `"decizie"` sau `"de făcut"` | Decizie = Alex alege, aprobă sau spune da/nu (inclusiv răspunsurile la un agent). De făcut = Alex lucrează ceva (scrie, trimite, pregătește, merge). (Nu `tip`: în v3, `tip` e deja task / idee / oportunitate / postare.) |
| `urmatorul_pas` | o propoziție, ≤ 140 de caractere | Ce face Alex concret, acum: „Citești draftul și îi spui Clarei da sau ce schimbi.” |
| `obiective` | `{ "O1": "puternică", "O5": "slabă" }` | La ce obiective ajută și cât de bine, pe fiecare. `"deloc"` = obiectivul de care se lega și nu se mai leagă. Doar pe profesional. |
| `de_ce` | o propoziție, ≤ 140 de caractere | De ce contează, în cuvintele lui Alex. Când nu se mai leagă: ce s-a schimbat. |
| `recomandare` | o propoziție, ≤ 140 de caractere | Doar la decizii: ce propune echipa. |
| `pastrat` | `"AAAA-LL-ZZ"` | **Îl scrie aplicația**: ziua în care Alex a apăsat „Îl păstrez” pe un card care nu se mai leagă. |
| `decis` | text scurt | **Îl scrie aplicația**: ce a scris Alex la „Ce ai decis?” (secțiunea 5). |

**Legătura cardului se calculează, nu se scrie:**

| `obiective` | Legătura cardului |
|---|---|
| cel puțin un `puternică` | puternică |
| niciun `puternică`, cel puțin un `slabă` | slabă |
| toate `deloc` | deloc („nu se mai leagă”) |
| lipsește | neclasificat (regula de rezervă din secțiunea 3) |
| orice, cu `pastrat` și legătura deloc | slabă (Alex a decis că rămâne) |

Obiectivul principal = cel mai puternic; la egalitate, primul după număr (O1 înaintea lui O3). Atenție: în `departamente.json`, `obiective` e o listă; pe pas e un obiect cu legătura pe fiecare.

Exemplul (formatul de azi, inventat):

```json
{ "id": "d44", "arie": "R1", "saptamana": "S3", "text": "Titlul paginii de coaching", "owner": "Alex",
  "termen": "2026-12-19", "stare": "de făcut", "unde_suntem": "Clara a propus două titluri.",
  "ce_cere": "decizie",
  "urmatorul_pas": "Alegi unul din cele două titluri și îi spui Clarei.",
  "recomandare": "Primul: spune exact ce primește omul.",
  "obiective": { "O1": "puternică", "O5": "slabă" },
  "de_ce": "Pagina de coaching aduce clienți noi pe drumul deja pornit.",
  "public": false }
```

Un pas care nu se mai leagă: `"obiective": { "O3": "deloc" }, "de_ce": "Clientul a amânat proiectul; nu mai duce spre O3."`
Un pas personal are nevoie cel mult de `ce_cere` și `urmatorul_pas`; aria o are deja.

**v3:** nimeni nu editează `taskuri/` de mână, deci o comandă nouă: `dest clasifica <id> [--ce-cere decizie|"de făcut"] [--urmatorul-pas "<…>"] [--obiective O1=puternica,O5=slaba] [--de-ce "<…>"] [--recomandare "<…>"] [--pastrat] --cine tudor` (un rând în jurnal: „clasificat: decizie, O1 puternică, O5 slabă”). Cheile intră în `ORDINE` din `reguli.mjs`, după `descriere`. `migreaza.mjs` le copiază neschimbate (id-ul rămâne același).

**`dest verifica`** (avertismente, nu erori): `ce_cere` sau o legătură cu altă valoare; un id din `obiective` care nu e în `docs/obiective.md`; un text de peste 140 de caractere; `obiective` pe un pas personal; un pas profesional deschis la Alex fără `ce_cere` sau fără `obiective` („de clasificat la ședință”).

## 5. Acțiunile și tastele

Tastele și gesturile sunt cele din designul Ioanei (secțiunea 8 a ei); aici e ce face fiecare în date.

| Acțiunea | Tasta (Ioana) | Ce face | Ce scrie | Anulare |
|---|---|---|---|---|
| **Încep** / **Decid acum** | → sau Spațiu | Pornește ceasul pe card. Un singur ceas odată. | o sesiune deschisă în `timp/` (secțiunea 6). Pe un pas al lui Alex în „de făcut”: `stare: "în lucru"` (v3: ca `dest stare <id> "în lucru"`). Pe pașii agenților starea nu se schimbă. | ⌘Z: sesiunea se șterge, starea revine |
| **Pauză** / **Continuă** | Spațiu (cu ceasul pornit) | Oprește și repornește ceasul; cardul rămâne. | Pauză = `stop` pe sesiune; Continuă = o sesiune nouă. Fișierul nu ține „pauza”: sunt două sesiuni. | – |
| **Gata** / **Am decis** | ↩ (și fără ceas pornit, ca „Marchează ca făcut”) | Exact bifa din ACUM: pe pasul lui Alex = gata; pe al unui agent = „am făcut partea mea”. Oprește întâi ceasul. La decizii, întâi câmpul „Ce ai decis? (opțional)”, cu variantele din `intrebare.optiuni` ca butoane, dacă există. | ca bifa din ACUM (`ScrieriAcum.bifaAcum`, `FelBifa.gata` / `.parteaMea`). Plus, dacă Alex a scris ceva: `decis: "<text>"` (v3: `dest raspunde <id> "<text sau opțiunea>"`). | ⌘Z (timpul rămâne; `decis` se șterge) |
| **Nu acum** | ← | Cardul iese din pachet până mâine. | nimic în date; în preferințele aplicației: `id → ziua de azi` | ⌘Z (cardul revine în față) |
| **Mai târziu** | ← sau Esc (cu ceasul pornit) | Oprește ceasul și face „Nu acum”. | `stop` pe sesiune | ⌘Z (doar „Nu acum”; timpul rămâne) |
| **Renunț** | ↓ (fără ceas pornit) | Exact Drop din ACUM, fără celebrare. | ca Drop (`stare: "renunțat"`, `renuntat_la`; v3: `dest renunta`, cu nota „Alex: renunț din Unul câte unul”, plus „; nu se mai leagă de obiective” când legătura era deloc) | ⌘Z, toast „Lăsat · Anulează” |
| **Îl păstrez** | (doar pe cardurile care nu se mai leagă; tasta o alege Ioana) | Alex nu e de acord cu „nu se mai leagă”: cardul rămâne, la locul lui din ordine. | `pastrat: azi` (v3: `dest clasifica <id> --pastrat`) | ⌘Z (șterge `pastrat`) |
| +1 săpt, Deschide fișa | meniul de la clic dreapta | ca în ACUM | ca în ACUM | ⌘Z |

**De ce „Ce ai decis?”:** o decizie luată pe card trebuie să ajungă la Tudor fără chat. Ședința citește `decis` (v3: jurnalul) și o trece în `docs/decizii.md` sau o duce owner-ului.

**Sfârșitul pachetului** (secțiunea 7 a Ioanei): cifrele trecerii (gata, timp lucrat, începute, pentru mai târziu, lăsate), „Reia cele N pentru mai târziu” și, pe Profesional, „Mai ai M personale ›” (comută pe Personal).

**„Nu acum” nu se scrie în date**, pentru că e o preferință de ecran, ca filtrul din ACUM. Ce rămâne nerezolvat mult timp se vede oricum în ACUM: termenul trece, iar Tudor îi dă o soartă.

## 6. Ceasul și fișierul `timp/`

**Un fișier pe lună, ca la obiceiuri:** `timp/AAAA-LL.json` în folderul de date (luna începutului sesiunii).

```json
{
  "luna": "2026-12",
  "public": false,
  "sesiuni": [
    { "id": "d44", "start": "2026-12-18T10:05:00+02:00", "stop": "2026-12-18T10:31:00+02:00" },
    { "id": "T-081", "start": "2026-12-18T11:02:00+02:00", "stop": null }
  ]
}
```

- **De ce un fișier separat, nu minutele pe pas:** fișierul lunii îl scrie și ședința, de mână; un ceas care scrie acolo de câteva ori pe zi lărgește fereastra de conflict. Din sesiuni se calculează timpul pe pas, pe zi și pe obiectiv (pentru O2: cât din timpul lui Alex merge unde), fără niciun total scris. Formatul nu se schimbă la v3 (id-urile rămân la migrare).
- **Scrierea:** sub lacătul `.dest.lock`, atomic, pe fișierul recitit de pe disc, ca `obiceiuri/`. Fișierul lunii se creează la prima sesiune.
- **O singură sesiune deschisă** (`stop: null`) în tot folderul. Minutele unei sesiuni = (stop − start), rotunjit la minut. O sesiune sub 60 de secunde se șterge la oprire (pornire din greșeală), în afară de cea a unei decizii terminate cu „Am decis” (rămâne, rotunjită la 1 minut).
- **Repornirea aplicației** (versiune nouă, Mac repornit): sesiunea deschisă e în fișier, deci ceasul continuă de la `start`. Aplicația nu trebuie să amâne actualizarea cât merge ceasul.
- **Ceasul uitat:** la oprire, dacă sesiunea are peste 3 ore sau a început într-o zi trecută, apare întrebarea „Cât ai lucrat de fapt?”, cu minutele numărate (cel mult 180) deja scrise; ce confirmă Alex devine `stop = start + minute`.
- **Blocul de 15 / 25 / 50 de minute** din designul Ioanei nu se scrie în date: e o preferință de ecran (ultimul ales, implicit 25). V1 nu are estimare pe pas.
- **Nu iese nicăieri:** exportul nu citește `timp/`; nimic pe Trello sau în repo-ul public.
- **Citire pentru ședință:** `dest timp [--de-la AAAA-LL-ZZ] [--json]`: sesiunile închise, pe pas și pe zi, cu obiectivele pasului. De aici iese, în rândul „Ieri” al agendei: „2 h 40 min lucrate pe 4 lucruri, din care 1 h 30 pe O1”.

## 7. Locul în aplicație (decizia 2 pentru Alex)

**Recomandarea mea: a doua față a lui ACUM**, ca la Echipa / Departamentele. Comutatorul din bara ferestrei rămâne cu 7 butoane, iar ⌘1–⌘7 nu se schimbă.

| Ce | Unde |
|---|---|
| Comutatorul feței | în antetul lui ACUM: „Listă · Unul câte unul” (linkul „Unul câte unul ›” al Ioanei, ca a doua față) |
| Tasta | **⇧⌘1** = Unul câte unul; ⌘1 = ACUM, fața Listă |
| Meniul „Mergi” | „Unul câte unul ⇧⌘1”, imediat sub „Acum” |
| Esc | cu ceasul pornit = Mai târziu (Ioana); altfel → fața Listă |
| ⌘Z | aceeași listă de anulări pe ambele fețe (`nav.anulari`) |
| După repornire | aceeași față (`Actualizare.reiaStarea` ține și fața) |
| Ceasul pornit | pastila din bara ferestrei, pe orice ecran (Ioana, 6.3); clic = pagina, pe cardul lui |

De ce: e tot „ce fac acum”, aceleași elemente și aceeași bifă, deci stă lângă listă, nu ca a 8-a destinație. Varianta Ioanei: un tab propriu în bară, imediat după Acum, cu ⌘8. Amândouă lasă ⌘1–⌘7 neatinse.

## 8. Ce scrie aplicația (rânduri noi în tabelul din README)

| Fișier | Câmp | Când |
|---|---|---|
| `timp/AAAA-LL.json` | o sesiune (`id`, `start`, `stop`) | Încep, Pauză, Continuă, Gata / Mai târziu / Renunț cu ceasul pornit, corectura „Cât ai lucrat” |
| `luni/AAAA-LL.json → pasi[]` / `taskuri/<id>.json` | `stare: "în lucru"` | prima pornire a ceasului pe un pas al lui Alex în „de făcut” |
| aceleași | `pastrat` | Îl păstrez |
| aceleași | `decis` (v3: `dest raspunde`) | Am decis, cu text |
| aceleași | ca bifa, Drop, +1 săpt din ACUM | Gata, Renunț, +1 săpt |

Aplicația **nu scrie** niciodată `ce_cere`, `urmatorul_pas`, `obiective`, `de_ce`, `recomandare`: sunt judecata lui Tudor. Nici „Nu acum” și nici blocul ceasului (preferințele aplicației).

## 9. Ce face ședința de dimineață (diff pentru `docs/procese/sedinta-dimineata.md`, îl aplică Tudor după construcție)

La pasul 5b, după „Niciun lucru al lui Alex nu rămâne cu termenul trecut”, se adaugă:
> **Clasificarea pentru „Unul câte unul”.** Fiecare pas deschis la Alex (ai lui și ai agenților care stau după el) are `ce_cere` și `urmatorul_pas`; deciziile pot avea `recomandare`; cei profesionali au `obiective` (`{"O1": "puternică"}`) și `de_ce`. Prima dată, toți (~49); apoi pașii noi și cei al căror `unde_suntem` s-a schimbat. `"deloc"` doar pe profesional, doar când propui renunțarea, cu motivul în `de_ce`. Un pas cu `pastrat` nu mai primește „deloc” decât dacă s-a schimbat ceva după data aceea. `dest verifica` arată ce a rămas neclasificat.
> **Ce a făcut Alex pe card:** pașii cu `decis` (v3: rândul din jurnal) → decizia în `docs/decizii.md` sau la owner; pașii cu `pastrat` de ieri → nu le mai propui renunțarea.

La rândul „Ieri” din agendă se adaugă timpul lucrat (din `dest timp --de-la <ultima ședință>`) și, dacă există, la ce a renunțat Alex și ce a păstrat contra propunerii.

## 10. Pașii pentru Mike

Fiecare pas se termină cu o verificare. Pe datele reale se lucrează doar pe o copie.

| # | Pasul | Ce face | Gata când |
|---|---|---|---|
| 1 | **Câmpurile** | `ce_cere`, `urmatorul_pas`, `obiective` (obiect), `de_ce`, `recomandare`, `pastrat`, `decis` în `Pas` / `Lucru` / `Element` (Swift) și în `ORDINE` (`reguli.mjs`); legătura calculată (tabelul din secțiunea 4) într-un singur loc pe fiecare parte; `migreaza.mjs` le copiază; avertismentele din `dest verifica`; `dest clasifica`. Date de probă inventate în `date-exemplu/`: o decizie cu recomandare, o decizie cu opțiuni (v3), un „deloc”, un „deloc” cu `pastrat`, un neclasificat cu departament, unul fără, un personal, un P1. | `dest verifica` dă exact avertismentele așteptate pe date-exemplu; `dest clasifica` scrie câmpurile și rândul de jurnal. |
| 2 | **Ordinea** | cheile c2 și e (secțiunea 2) în `acum()` / `Store.acum`; `pachet(ctx, {ce})` în `reguli.mjs` și `Store.pachet` (curățenia întâi, apoi `Store.acum` cu `areCasuta`, comutatorul Profesional / Personal / Toate); regula de rezervă pentru tip și obiective în aceeași funcție. `dest pachet [--ce …] [--json]`, `Destinatie --pachet-cifre`. | Testul de paritate JS față de Swift trece pe date-exemplu, pe toate trei valorile comutatorului; testele ACUM existente se schimbă doar unde intră c2 și legătura. |
| 3 | **`timp/`** | citirea, sesiunea deschisă (una singură), Pauză ca două sesiuni, ștergerea sub 60 s, corectura peste 3 h, adunarea pe pas și pe zi; `dest timp`. | Pe o copie: Încep, repornirea aplicației, Pauză, Continuă, Gata dau sesiunile corecte; `dest timp` = cifrele din aplicație. |
| 4 | **Pagina** | fața ACUM, ⇧⌘1 (sau ⌘8, după decizia lui Alex), cardul (secțiunea 3), acțiunile (secțiunea 5), sfârșitul pachetului, pastila ceasului, după designul Ioanei. Captura: `--ecran unul [--card <id>] [--ce profesional|personal|toate] [--ceas <id> --t <secunde>]`. | Ioana confirmă randarea; pe o copie, fiecare acțiune scrie exact ce spune secțiunea 8 (diff pe fișiere), iar ⌘Z le desface. |
| 5 | **Procesul** | Tudor aplică secțiunea 9 și clasifică pașii reali. README: fișierul `timp/`, rândurile din „Ce scrie aplicația”, tasta. | Pe datele reale, `dest verifica` nu mai arată pași profesionali la Alex neclasificați. |

**Nu intră în v1** (după probă, dacă cere Alex): cardurile de pe board-uri, rândurile din `azi.json` fără pas, estimarea duratei pe pas, un motiv separat pe fiecare obiectiv, numărarea de câte ori a apăsat „Nu acum”.

## 11. Legătura cu presupunerile Ioanei (secțiunea 12 a ei)

| Ioana a presupus | Aici |
|---|---|
| `tip`: decizie / de-facut | `ce_cere`: `"decizie"` / `"de făcut"`; lipsă = „De clasificat” |
| `ceEDeFacut` | `urmatorul_pas`, cu rezerva `unde_suntem` |
| `recomandare`, `variante` | `recomandare`; variantele = `intrebare.optiuni` (doar v3) |
| `obiective: [{id, motiv, forta}]`, `istoric` | `obiective: {"O1": "puternică"}` + un singur `de_ce`; istoria = obiectivele marcate `"deloc"` |
| `minute` pe pas | se adună din `timp/` (nu se scrie pe pas) |
| `blocMin` (implicit 25) | preferință de ecran, nu dată |
| pachetul ia filtrul activ din ACUM | comutatorul propriu Profesional / Personal / Toate (secțiunea 1) |
| „nu acum” se întoarce în aceeași trecere? | nu; revine mâine sau cu „Reia” (secțiunea 2) |
| unde se păstrează ceasul la închidere | sesiunea deschisă din `timp/` (secțiunea 6) |
| unde ajunge „Ce ai decis?” | `decis` pe pas / `dest raspunde` în v3; ședința îl duce în `docs/decizii.md` |
| ↩ doar cu ceasul pornit | ↩ merge și fără ceas (o decizie de 10 secunde nu cere ceas) |
| tab ⌘8 | decizia 2 pentru Alex (recomandarea mea: fața a doua a lui ACUM, ⇧⌘1) |

---

## Decizii pentru Alex
1. **Ordinea pachetului.** Recomandarea mea: întâi ce nu se mai leagă (renunți sau păstrezi), apoi ordinea din ACUM pe benzi (azi, din urmă, mâine…), cu deciziile primele în fiecare bandă și legătura cu obiectivele ca relevanță; schimbarea se vede și în lista ACUM, ca să fie o singură ordine. Varianta: toate deciziile întâi, oricare le-ar fi termenul.
2. **Locul.** Recomandarea mea: a doua față a lui ACUM (⇧⌘1, „Listă · Unul câte unul”). Varianta Ioanei: tab propriu după Acum, ⌘8. Amândouă lasă ⌘1–⌘7 cum sunt.

**Luate implicit** (se schimbă într-un singur loc): pachetul = pașii lui Alex și ai agenților care stau după el, implicit Profesional, cu comutator Personal / Toate; personalul se leagă de aria lui și nu primește niciodată „nu se mai leagă”; două tipuri (un răspuns dat unui agent e tot o decizie); legătura cardului se calculează din legăturile pe obiective; ceasul numără în sus; timpul stă în sesiuni, în `timp/`, nu ca total pe pas; „Nu acum” revine mâine și nu se scrie în date; „Renunț” = Drop din ACUM; „Gata” = bifa din ACUM, plus „Ce ai decis?” la decizii.
