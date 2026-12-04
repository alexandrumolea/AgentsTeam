# Fișa agentului în aplicația Destinație, ecranul Echipa (v1)

Ioana, 2026-12-04. Specificație pentru Mike. Cererea lui Alex: „Aș vrea în dashboard-ul meu, la echipă, să pot vedea rolurile, lecțiile, memoria, acțiunile fiecărui agent.”
Ce vrea de fapt: să deschidă oricând un agent și să vadă că nimic nu se pierde.

Planșele au date reale, deci stau privat, în `.claude/agent-memory-local/tudor/aplicatie-destinatie/v3-fara-trello/`:
- `D1-fisa-agentului.png`: fișa obișnuită;
- `D2-fisa-sesiune-separata.png`: Vlad și Simona;
- `D3-fisa-lectiile-toate.png`: vederea „Toate”.

Implementarea de referință a regulilor de citire e în `fisa-agentului-sursa/parse.mjs` (Node, ~140 de rânduri), în același folder. Am rulat-o pe toți cei 16 agenți. Dacă textul de aici și scriptul nu spun același lucru, are dreptate scriptul.

## 1. Cum se deschide

- Click pe orice card din organigramă (inclusiv Tudor, Elena, Vlad, Simona) deschide fișa. Enter pe cardul cu focus face același lucru.
- Fișa e un panou, la fel ca „Închise” (⌘J) din mock-up-ul v3:
  - stă în dreapta, la 12 pt de margini;
  - are lățimea de 1010 pt (la o fereastră de 1440) și colțuri de 26;
  - fundalul e alb 95 %, cu umbra panoului „Închise”.
- Organigrama rămâne în spate, estompată (blur 6, voal `C.bg` 35 %).
- Se închide cu Esc, cu × sau cu un click în afara panoului.
- ‹ › (și săgețile ← →) trec la agentul anterior sau următor, în ordinea din organigramă: Tudor, departamentele de pe șină de la stânga la dreapta, apoi grupurile de lângă Alex.
- Fișa se actualizează singură când se schimbă un fișier sursă. La `EchipaLoader.fisiere` se adaugă:
  - `team/*/profil.md`;
  - `.claude/agent-memory/*/MEMORY.md` și `feedback_*.md`;
  - `docs/taskuri.md`;
  - `team/elena/documente/lectii.md`.
  - Lunile sunt deja urmărite de Store.

## 2. Structura (5 grupuri)

```
┌ ANTET: CATEGORIE · RAPORTEAZĂ LUI X                      ‹  ›  × ┐
│ Nume  Rol  [status]                [6 deschise][20 făcute][29 lecții][10 în memorie] │
├──────────────────────────────┬────────────────────────────────────┤
│ ROLUL                        │ LECȚIILE · N              Toate ›  │
│                              │ (ultimele 3)                       │
├──────────────────────────────┼────────────────────────────────────┤
│ ÎN LUCRU ȘI DE FĂCUT · N  Toate › │ MEMORIA · N  fapte, proiecte…  Toate › │
│ (primele 5, „încă N ›”)      │ (ultimele 3)                       │
│ FĂCUTE · N           Toate › │                                    │
│ (ultimele 4)                 │                                    │
└──────────────────────────────┴────────────────────────────────────┘
```

- Două coloane, 1,06 fr / 1 fr, cu un spațiu de 16 între ele. În stânga stau Rolul (cât îi trebuie) și Acțiunile (restul). În dreapta stau Lecțiile și Memoria.
- Cardurile sunt albe, cu chenar `C.linie`, raza 20 și padding de 16/20.
- **Antetul:**
  - Rândul 1 are `Lab` cu categoria și „raportează lui X” (din profil), iar în dreapta butoanele ‹ › ×, cercuri de 34 pt.
  - Rândul 2 are numele în `F.sora(46, 300)`, rolul din ECHIPA.md în `F.inter(18, 500)` și `C.muted`, plus `statusVizibil` ca pastilă cu chenar `C.atentie`. În dreapta stau 4 cifre `F.sora(34, 250)` cu eticheta în `F.inter(14, 500)`.
  - Cifrele sunt butoane și deschid vederea „Toate” a secțiunii lor. „Deschise” primește fundal portocaliu 12 % când are ceva „la tine”.
- Textul de citit are cel puțin 16 pt. La 13–15 pt merg doar etichetele (date, ID-uri, pastile). Nimic nu coboară sub 13.

## 3. Cele 4 secțiuni: de unde vin datele

### 3.1 Rolul (din `team/<slug>/profil.md`)

| Ce | Unde | Cum se arată |
|---|---|---|
| Scop | `## Scop`, primul paragraf | `F.inter(18, 500)`, text plin |
| Responsabilități | `## Responsabilități`, rândurile `- ` | primele 4, pe 2 coloane, liniuță `C.pro`; textul se taie la primul `:` și fără paranteze |
| Jobs to be done | `## Jobs to be done`, rândurile `- ` | ascunse sub linkul „N lucruri pe care le aștepți de la <Nume> ›”, care le desface pe loc (bară `C.cer` în stânga) |
| Raportează | linia `**Raportează către:**` | în antet: „raportează lui Tudor”. Dacă începe cu „Alex”: „lucrează direct cu tine” |
| Rol, categorie, status | rândul din ECHIPA.md (deja citit) | în antet |

Markdown-ul se curăță cu `curata()`, ca acum.

### 3.2 Acțiunile

**În lucru și de făcut.** Strângi două surse și le pui într-o singură listă:
1. Pașii din toate fișierele `luni/*.json` (luna curentă și următoarele), cu `owner == <Nume>` și `stare != "gata"`.
   - Stările se afișează așa: `așteaptă după Alex` = **la tine**, `în lucru` = **în lucru**, `de făcut` = **de făcut**.
   - Termenul e în dreapta (`04.12`). Dacă termenul a trecut, scrie-l în `C.atentie` 650.
   - ID-ul pasului (`d37`) stă în dreapta, ca etichetă mică.
2. Taskurile din `docs/taskuri.md` (rândurile `| T-NNN |`), unde coloana *Pentru* conține numele.
   - Le iei după coloana *Status*:
     - `gata…`, `anulat…`, `înlocuit…` nu intră;
     - `în lucru…` = în lucru;
     - `la Alex…` sau `așteaptă…` = la tine;
     - restul (`nou`, `de făcut`, `amânat`) = de făcut.
   - Textul e coloana *Task*, până la primul `. `, `: ` sau `; `.
   - Când numele nu e primul din *Pentru* (de exemplu „Ioana (cu Sofia)”), adaugi „cu Ioana”, cu greutate normală.
   - Fără duplicate: un task al cărui ID apare într-un pas nu se mai arată separat.
- **Ordinea:** întâi „la tine”, apoi în lucru, apoi de făcut. În fiecare grup, după termen; cele fără termen la final.
- **Pastilele de stare.** Toate au contrast AA.
  - la tine: portocaliu 18 %, cu text #7A3A0C;
  - în lucru: `C.cer` 35 %, cu text #123E63;
  - de făcut: doar chenar, cu text `C.muted`.
- Arăți primele 5, apoi „încă N ›”. Dacă lista e goală: „Nimic deschis.”

**Făcute.** Vin din `team/<slug>/scorecard.md`, din rândurile tabelului care încep cu o dată.
- Ai deja parserul în `livrari()`: întoarce rândurile, nu doar numărul.
- Arăți cele mai noi întâi, cu bifă `C.pro`, data și coloana *Sarcină* pe un rând. Sunt ultimele 4.
- Pașii lunii cu `stare == "gata"` nu se adaugă aici: scorecard-ul e jurnalul agentului.

### 3.3 Lecțiile și 3.4 Memoria (din aceleași intrări)

Lecțiile și memoria nu se dublează: o intrare apare într-un singur loc. Lecțiile răspund la „ce a învățat”, iar memoria la „ce ține minte” (fapte, proiecte, ce e deschis).

**O intrare** e un rând de nivel 0 care începe cu `- ` în `.claude/agent-memory/<slug>/MEMORY.md`.
- Rândurile următoare, indentate, se lipesc la ea.
- Un rând gol, un titlu `#` sau `##` ori un `>` o închid.
- Titlul `## …` de deasupra e *secțiunea* intrării.

**Data intrării:**
- `- AAAA-LL-ZZ: text`, data de la început;
- `- [Titlu](fisier.md) — AAAA-LL-ZZ: text`, data de după link (textul devine „Titlu: text”);
- fără dată: data din fraza „fără dată au fost adăugate pe AAAA-LL-ZZ” din antetul fișierului, cu un asterisc mic după dată. Dacă fraza lipsește, intrarea merge la final, cu „fără dată”.

**E lecție** dacă e îndeplinită oricare dintre condiții:
1. linkul intrării duce la un fișier `feedback_*.md`;
2. secțiunea conține `Preferin`, `Lecți`, `Regul` sau `Ce a mers` („Preferințe confirmate”, „Lecții din oferte”, „Reguli de lucru”, „Ce a mers / ce nu”);
3. textul începe cu `LECȚIE`, `FEEDBACK`, `REGULĂ`, `Regula`, `Lecți`, `CAPCAN` sau conține `LECȚIE`, `FEEDBACK ALEX`, `REGULĂ ALEX`.

Se mai adaugă:
- fișierele `feedback_*.md` din folderul agentului care nu apar în index: o intrare cu `description` din frontmatter și data din `Adăugat:`;
- rândurile din `team/elena/documente/lectii.md` (tabel, prima coloană o dată) în care numele agentului apare în *Ce s-a întâmplat* sau în *Lecția*. Textul e coloana *Lecția*, iar eticheta e „de la Elena” (lavandă 30 %, text #3D2C7A).

**Eticheta „de la tine”** (portocaliu 18 %, text #7A3A0C) se pune pe lecțiile al căror text conține `FEEDBACK ALEX`, `REGULĂ ALEX`, `(Alex:`, `(Alex,`, `Alex:` sau `Alex a respins / ales / cerut / corectat / rescris`. Alex citește, deci „tine”, nu „Alex”.

**Memoria** = toate celelalte intrări. Pe card, lângă dată, stă secțiunea ca etichetă gri („Deschis”, „Proiecte”).

**Afișarea:**
- ordinea e de la cea mai nouă dată la cea mai veche; la aceeași dată, ultima scrisă în fișier vine prima;
- cardul arată ultimele 3, cu textul tăiat la 2 rânduri;
- majusculele de la începutul textului devin propoziție: „FEEDBACK ALEX pe v4” se scrie „Feedback Alex pe v4”, ca să nu strige.
- Dacă memoria e goală, dar are lecții (la Ana, azi): „Tot ce ține minte Ana e scris ca lecții (55).”

## 4. Vederea „Toate” (D3)

„Toate ›”, cifrele din antet și „încă N ›” înlocuiesc corpul fișei (antetul rămâne) cu:
- „‹ Fișa <Nume>” (sau Esc), care te întoarce;
- un control segmentat Lecții · N / Memorie · N / Acțiuni · N;
- câmpul „Caută în lecțiile …”, care filtrează pe loc;
- filtrele, ca pastile:
  - la Lecții: Toate / De la tine · N / De la Elena · N;
  - la Memorie: Toate + o pastilă pe secțiune;
  - la Acțiuni: Deschise / Făcute.

Lista e grupată pe zile („4 DECEMBRIE”) și are textul întreg, de 16 pt. În dreapta fiecărui rând stau etichetele și ↗, care deschide fișierul sursă în editorul implicit (`NSWorkspace.open`). Pentru MEMORY.md ajunge fișierul; linia exactă e un bonus, nu o cerință.

## 5. Sesiune separată: Vlad, Simona și oricine are `privat` (D2)

- Antetul rămâne la fel, cu pastila „sesiune separată” și cifrele.
- Rolul (stânga) e întreg: scopul, toate responsabilitățile pe o coloană și jobs to be done deschise. Profilul e oricum public.
- În dreapta e un singur card, „ACȚIUNILE, LECȚIILE, MEMORIA”, cu 4 rânduri de cifre: pași deschiși, livrări notate (plus „ultima pe 27 noiembrie”), lecții, intrări în memorie. Jos stă nota:
  - „Sesiune separată, cu date de sănătate. Ce lucrează <Nume> cu tine se vede doar în sesiunea de sănătate. Aici rămân rolul și cifrele.”
- Nu se arată niciun text din memorie, lecții, scorecard sau pași. „Toate ›” și ↗ lipsesc, iar cifrele din antet nu sunt butoane.

## 6. Accesibilitate și verificare

- Panoul e un dialog cu nume („Fișa lui <Nume>”), iar focusul intră pe ×. Tab merge prin: ‹ › ×, cifre, „N lucruri…”, „Toate ›” × 4, rânduri. La închidere, focusul se întoarce pe cardul din organigramă.
- Fiecare rând de acțiune are eticheta VoiceOver: „<stare>, <text>, termen <data>, <id>”.
- Culorile sunt cele din `C`, fără mod întunecat (D-107); contrastul AA l-am verificat pe pastile.
- **Capturi de verificat** cu `--captura` (adăugați `--fisa <slug>` și `--fisa-vedere lectii`):
  - `sofia` (6 deschise, 29 lecții);
  - `ana` (memorie goală);
  - `victor` (nimic deschis);
  - `tudor` (memorie lungă);
  - `vlad` (privat);
  - `ioana` (104 făcute).
- **Cifrele de azi** (2026-12-04, din `parse.mjs`), ca să verifici că parserul Swift dă același rezultat:

| agent | lecții | memorie | făcute | deschise |
|---|---|---|---|---|
| tudor | 27 | 22 | 14 | 4 |
| sofia | 29 | 10 | 20 | 6 |
| ana | 55 | 0 | 25 | 4 |
| mike | 43 | 11 | 49 | 8 |
| daria | 13 | 58 | 59 | 1 |
| vlad | 0 | 5 | 3 | 0 |

## 7. Ce nu face fișa

- Nu scrie nimic în fișiere: e doar de citit.
- Nu inventează altă clasificare decât cea de mai sus. Dacă o intrare stă în locul greșit, se corectează în memoria agentului, nu în aplicație.
