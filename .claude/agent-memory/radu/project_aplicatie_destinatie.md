---
name: project-aplicatie-destinatie
description: Aplicația de Mac „Destinație”: v0 (ecrane, JSON privat) și v2 (D-106: taskurile din Trello și Health intră în aplicație, un task = un fișier, repo GitHub privat pentru date)
metadata:
  type: project
---
Adăugat: 2026-12-03

2026-12-03: Alex vrea o aplicație de Mac proprie pentru planul spre destinație; Trello nu-l inspiră. Vrea destinația „cât de mare se poate”, ca să se uite des. Spec v0: `team/radu/documente/aplicatie-destinatie-v0.md`.
- Lanț: Destinație (ecran plin, la pornire) → Reper → Lună (rezultat final de lună, owneri, unde suntem) → Azi (checklistul ședinței). Semnalele lui Tudor (max 3) și câștigurile stau în ecrane, nu separat.
- Date: 5 fișiere JSON (destinatie, luni/AAAA-LL, azi, semnale, castiguri); progresul se calculează, `stare` o pune Tudor. Aplicația scrie doar bifa, răspunsul la semnal, câștigul.
- Recomandare: totul local în `.claude/agent-memory-local/destinatie/` (varianta B); Trello rămâne separat, legat prin ID T-/I-.

**Why:** destinația conține o decizie de carieră și o cifră financiară: private, repo-ul e public. Nu scrie textul reperelor în documente publice.
**How to apply:** deschise: relația repere ↔ O1–O4, unde stau datele, Trello. T-064 (Mike) verifică sandbox/widget. Vezi [[project-curs-o-sursa]].

2026-12-03 (v2, D-106): Alex vrea Trello „Planning” + Health mutate în aplicație, cu telefon și agenți mai târziu, „foarte bine structurat”. Spec: `team/radu/documente/aplicatie-destinatie-v1-trello.md`.
- Un task = un fișier `taskuri/<id>.json`; Backlog/În lucru/Gata se calculează din `luna` (null = Backlog) + `stare`; pasul lunii = task cu lună (dispare `pasi[]`); jurnal doar adăugare în loc de comentarii; `sensibil` pentru sănătate; `versiune` pentru scrieri simultane.
- Recomandare date: repo GitHub privat separat, clonat în folderul de acum; agenții scriu doar prin comanda `dest`. Trecerea: probă în paralel, apoi o luni (țintă: prima din ian. 2027).
- Inventarul Trello: comentariile sunt jurnalul real; checklisturile aproape nefolosite; owner = prefix în titlu. Detalii private: `.claude/agent-memory-local/radu/inventar-trello-2026-12-03.md`.

**Why (v2):** v0 recomanda „Trello separat”; Alex a ales opusul în aceeași zi. Riscul pe care îl păzesc: aplicația devine un Trello mai frumos.
**How to apply:** Destinația rămâne primul ecran, fără kanban; orice adăugare la modelul de taskuri trece prin regula „un task, un loc, un fișier”.

2026-12-04 (v3, D-111, varianta A aleasă de Alex): secțiunea „v3” din același document e specificația finală pentru Mike (T-073, probă gata pe 18.12, trecerea pe 04.01.2027).
- Un lucru = un fișier `taskuri/<id>.json` pentru task, idee, oportunitate, postare, deschise ȘI închise (fără arhivă; „Închise” e un filtru). `inchis{data, motiv gata|renunțat|înlocuit, nota, inlocuit_de}` ⇔ `stare: închis`.
- Câmpuri noi: `depinde_de`, `intrebare{text, optiuni, raspuns}` (caseta „Ce îți cere”), `raspuns_extern{de_la, din}`, `sursa{canal, data}`, `stare_din`; în luna: `echipe{<categorie>: {rezultat, arii}}`, `pasi[]` dispare. Echipa se deduce din owner + ECHIPA.md.
- Blocat/întârziat/te așteaptă/intersecții/nimic pierdut: doar calculate (v3.5). ID-uri: I-NNN și T-NNN continuă, dNN rămân. Aplicația scrie tot prin `dest`.
- Implicit (Alex poate schimba): idei.md și taskuri.md se îngheață la trecere (ies din repo-ul public); Health în al doilea val.

**Why (v3):** Alex pierde evidența ideilor; vrea „unde suntem” dintr-o privire și o colecție a celor închise pentru review.
**How to apply:** orice cerere nouă pe aplicație: întâi verific dacă se poate calcula din câmpurile existente, abia apoi adaug un câmp.

2026-12-08 (D-126, T-076): tab-ul ACUM + tab-ul Obiceiuri. Spec: `team/radu/documente/destinatie-acum-v1.md`.
- Lista lui Alex = `laAlex` (owner alex sau „așteaptă după Alex”); benzi pe timp (Azi din azi.json în ordinea lui, Rămase din urmă, Mâine, Săptămâna, săptămânile următoare, Mai târziu, De pe board-uri); în bandă: fixat, se poate acum, deblochează echipa, relevanța (aria lunii din an.json +1, arie în atenție +1, fără arie −1), termen, în lucru, id.
- Forțare: azi.json zilnic + `fixat: "AAAA-LL-ZZ"`. Bifa: owner Alex → gata (generalizează bifaPersonal); agent care așteaptă → `alex_facut` / `dest raspunde`. Coșul = Închise (gata), 3 feluri după `ariePersonal`. Agenda: `sedinte/AAAA-LL-ZZ-HHMM.md`, checklistul rămâne în azi.json.
- Obiceiuri: `obiceiuri/AAAA-LL.json` (zile → id-uri, pauze), momentul propus în `azi.json → obiceiuri`, ritm 7 zile + serie cu o zi iertată, în afara coșului.
**Why:** Alex: „nu mă ajută perfect să mă organizez”; vrea un loc pentru acum și sentimentul de progres. Simularea pe date reale a arătat 6 întârziate și un rând azi.json legat de alt pas.
**How to apply:** deschise: ce deschide aplicația (ACUM vs Destinație), ordinea pe 18.12, cheia „deblochează” (Elena, T-077). A1 „Te așteaptă” ar trebui să trimită la ACUM, nu să fie a doua listă.
2026-12-08 (v1.1, Alex): ACUM arată implicit TOȚI pașii lunii (și ai agenților), cu filtre combinabile (owner, departament, dată, categorie, arie, stare, sursa) și filtre rapide „Ale mele” (`laAlex`) și „Azi” (azi.json + pașii legați + termen azi). „Azi” e vederea după fiecare ședință nouă (câmpul `sedinta` în azi.json); altfel se ține minte ultimul filtru (UserDefaults). Același predicat pentru timeline, contoare și coș. Board-urile rămân jos, separat, dar filtrabile.
**Why:** Alex vrea să vadă tot și să filtreze singur; lista doar a lui era prea îngustă.
**How to apply:** la orice listă nouă din aplicație, întâi întreb dacă Alex vrea tot cu filtre sau o vedere fixă; filtrul trebuie să meargă pe câmpuri care există peste tot.
2026-12-08 (I-037, spațiu comun, v0: `team/radu/documente/spatiu-comun-v0.md`): Alex vrea încă un om în aplicație + agenți care citesc/scriu în timp real. Recomandarea mea: rămânem pe D-111, dar `destinatie-date` se împarte în două repo-uri (echipa / doar Alex), fiindcă GitHub dă drepturi pe tot repo-ul; ușa pentru om = Issues în repo-ul echipei, agentul din cloud se trezește pe `issues.opened`, transformă mesajul în `dest nou/nota` și închide Issue-ul. Fișiere amestecate de despărțit: `departamente.json` (cheia `personal`), `azi.json`, `sedinte/`. Cloud: minimum 1 oră pe program, `/fire` 30/oră, totul apare ca Alex, fără memoria privată.
**Why:** Tudor propunea Firebase / pagină claude.ai / Trello și verificare la 15 minute; D-111 avea deja locul comun, iar 15 minute = ~50 de sesiuni goale pe zi.
**How to apply:** așteaptă răspunsul lui Alex la „cine e altcineva”; până atunci nu proiectez ecrane web. Dacă omul e Andreea, board-ul WISE e deja spațiul comun.
2026-12-18 („Unul câte unul”, tinder-ul pașilor): spec `team/radu/documente/destinatie-unul-cate-unul-v1.md`, design Ioana cu același nume. Pachetul = `Store.acum` ∩ `areCasuta`, comutator Profesional (implicit) / Personal / Toate; ordinea ACUM + „curățenia” (legătura deloc) întâi + cheia c2 decizie înainte (și în lista ACUM). Câmpuri de mână (Tudor): `ce_cere` (nu `tip`: ocupat în v3), `urmatorul_pas`, `obiective: {"O1": "puternică"}` (legătura cardului se calculează), `de_ce`, `recomandare`; aplicația scrie `pastrat`, `decis`. Timpul: `timp/AAAA-LL.json`, sesiuni start/stop (pauza = două sesiuni), ceasul supraviețuiește repornirii. „Nu acum” doar în UserDefaults. Personalul se leagă de aria lui, niciodată „nu se mai leagă”.
**Why:** Alex vrea să aleagă repede ce lucrează și să renunțe la ce nu mai servește destinația; Tudor scrie clasificarea de mână, deci formatul trebuie să fie scurt.
**How to apply:** deschise la Alex: ordinea (curățenia + decizii în bandă vs. decizii peste tot) și locul (fața a doua ACUM ⇧⌘1 vs. tab ⌘8, varianta Ioanei). Când lucrez în paralel cu Ioana, verific dacă documentul ei a apărut înainte să închid formatul.

2026-12-20 (D-142, v3 „în locul lui Trello”): spec `team/radu/documente/destinatie-v3-in-loc-de-trello.md`. „Ca Trello” = **bază de date comună** (Alex: „nu vreu să arate sau să funcționeze ca trello”); ecranele rămân, regula fără kanban rămâne. Două repo-uri private: `destinatie-echipa` (Alex, Roxana, agenți) și `destinatie-alex` (direcția, cifra, luni, azi, ședințe, personal, sănătate, coaching 1:1); `sensibil` = stă la Alex. Sync: push imediat, pull la 1 min. Roxana pe Mac, aceeași aplicație, vede ce e pe disc (fără roluri). Minimul pentru Planning: fișa (C2), „+ Adaugă” peste tot, filtru pe tip în „Tot”. Trecerea propusă: luni 11.01.2027 (proba 04–08.01, Roxana 07.01), Health în aceeași zi, WISE/Pipeline rămân cu Andreea, review 08.02. 4 decizii la Alex (a 4-a: cont Apple Developer pentru semnare).
**Why:** Alex a corectat de două ori în aceeași sesiune ce înseamnă „ca Trello”; prima mea lectură (coloane, carduri) era greșită.
**How to apply:** pe repo personal GitHub colaboratorul are mereu scriere; ce poate face Roxana se impune din aplicație/`dest`. Owner trebuie să accepte și oameni (Roxana), nu doar agenți.

2026-12-24 (D-145, v4 Firebase): spec `team/radu/documente/destinatie-v4-firebase.md`, înlocuiește secțiunile 2, 4, 5 din v3 (git nu se mai construiește). Un proiect Firebase, două spații (`spatii/echipa`, `spatii/alex`), `sensibil` = la Alex; un document pe lucru/zi/lună/antrenament; `azi.json` devine `zile/<zi>`. Mac = ACEEAȘI aplicație (Alex: „aplicația de Mac nu poate să fie aceasta?”), se rescrie doar stratul de date (loturi offline, câmp cu câmp; tranzacțiile doar online, deci ID-ul nou se dă online). iPhone = țintă iOS în același proiect + pachetul `DestinatieKit`; paritatea: o specificație, două ecrane, `paritate.md`, testele `--*-cifre` mutate pe `destinatie-cifre`. `dest` cu Admin SDK, cheia în `~/.config/destinatie/`, oglindă locală cu citire pe schimbări. Propus: eur3, Spark, Apple Developer, trecerea 18.01, Roxana 21.01, telefon 25.01.
**Why:** Alex vrea telefon pe aceleași date și „tot ce dezvoltăm… în paralel” pe Mac și iPhone.
**How to apply:** orice spec nou de Destinație are secțiunile „Pe Mac” și „Pe iPhone”; cota de citiri (50k/zi, resetare la 10:00 ora RO) e singurul risc de cost de urmărit.
2026-12-24 (D-147): Alex a aprobat cele 4 decizii v4 și a ales setul 1 pe telefon, în ordinea lui: Ședința de dimineață, Focus mode, Obiceiuri, Destinație (lista Acum și Personal ies din v1). Focus mode pe telefon = același calcul ACUM din Kit, fără listă. „Orizontul” (Canvas 1440 × 848) pe telefon în portret: bandă decupată sus + plăci + obiective verticale, din același `ScenaOrizont`. Deschis: „+ Adaugă” și „+1 săpt” pe telefon în v1 (recomandat da).
**Why:** Alex alege după ce folosește departe de birou, nu după ce e mai ușor de portat.
**How to apply:** la orice ecran desenat pe planșă fixă, verific cum arată la ~390 pt lățime înainte să-l promit pe telefon.
