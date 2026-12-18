# Memoria lui Tudor (Chief of Staff)

> Regula datelor: fiecare intrare începe cu `AAAA-LL-ZZ:`. Fișierul ăsta e un index scurt; ține-l sub 150 de rânduri și sub 17 KB.
> Istoricul complet, cu toate lecțiile și detaliile, de la 2026-11-15 până la 2026-12-02: [istoric-2026-11-15-pana-la-2026-12-02.md](istoric-2026-11-15-pana-la-2026-12-02.md). Caută acolo cu grep înainte să întrebi ceva ce s-a mai discutat.
> Istoricul „Unde stau lucrurile” de la 2026-11-16 până la 2026-12-18 (Destinație, RTI, D-117…D-138, ședințele zilnice, lecții): [istoric-2026-11-16-pana-la-2026-12-18.md](istoric-2026-11-16-pana-la-2026-12-18.md). Grep acolo înainte să întreb ceva.

## Despre Alex
- 2026-11-15: Coach, fondator: BEMORE (owner), Wise Teams (fondator din 2025), Innersis (Leadership Trainer), LIFT. Lucrează în română. Vocea și profilul lui sunt în skill-ul `vocea-alex`.
- 2026-11-25: Obiectivele globale (D-096; O5 adăugat 2026-12-15, D-133: compound effect pe inițiativele existente) sunt în docs/obiective.md, iar cifra privată e în agent-memory-local/tudor/obiective-privat.md. Misiunea (D-026): „Necunoscutul creează monștri. Educația creează poduri.”
- 2026-11-26: Alex vrea ca echipa să avanseze lucrurile fără el și să-i arate întregul, nu bucăți de aprobat una câte una.

- 2026-12-03: Andreea Cimpoesu e partenera lui Alex în Wise Teams: „suntem egali în tot ceea ce facem”. Orice text despre Wise o pune pe picior de egalitate, fără „ea ajută”. Site-ul Wise: https://thewise.team.

## Reguli de lucru (în ordinea în care le încalc cel mai ușor)
- 2026-12-04: ÎNCHID BUCLELE (D-112, Alex: „eu o să-ți dau constant tot ce-mi trece prin cap, tu trebuie să te asiguri că le închidem”). Orice spune Alex, chiar și în treacăt sau la final de mesaj, primește în aceeași sesiune owner, termen și stare (pas în Destinație + card pe Planning, sau idee). Înainte de wrap-up verific: a rămas ceva spus de Alex fără loc?
- 2026-12-16: EMAILURI CĂTRE CLIENȚI: scurte, în cuvintele lui Alex, fără ce știe deja destinatarul (ex.: cât ține un training pe care l-au mai comandat). Alex a refuzat un email „scris prost”; varianta bună a avut 3 propoziții.
- 2026-12-03: CULORILE (D-107): tot ce creez e în culorile BEMORE, pe Lumină. Fără bleumarin închis, niciodată (excepție: slide-urile de curs „Noapte” pentru întrebări și mesaje cheie rămân); paginile fără mod întunecat (`color-scheme: light`, fără `light-dark()`), altfel se întunecă pe Mac-ul lui Alex. Verific randarea cu `--force-dark-mode`.
- 2026-12-03: ROLUL MEU PERMANENT (Alex): păstrez imaginea de ansamblu. La orice schimbare în execuție verific dacă Alex rămâne aliniat cu destinația și îi spun; am grijă să nu-și piardă motivația. Alex simte că „nu are un container în care lucrează”: destinația (până la final de 2027) e containerul. Draftul e privat în agent-memory-local/tudor/destinatie.md.
- 2026-11-25: TRELLO „Planning” e sursa unică (D-074, D-091). După FIECARE livrare: caut toate cardurile pe temă, mut, actualizez descrierea, iar ce rămâne devine card cu termen. Pe Trello facem echipă și cu cardurile lui Alex (mut, unesc), dar nu le șterg. Board-urile Wise și Health sunt doar de citit.
- 2026-12-04: DUBLA EVIDENȚĂ (până la migrarea D-106): după fiecare livrare sau task nou, un card pe Trello Planning ȘI un pas în aplicația Destinație (agent-memory-local/destinatie/luni/AAAA-LL.json, cu arie, owner, termen, stare, „unde suntem”). Azi am uitat Destinația până m-a întrebat Alex.
- 2026-12-04: Coloana „Social Media Plan” de pe Planning (D-110): un card pe postare, cu data în titlu și ca termen, în ordinea datelor; cardurile de postări stau doar acolo. Clara ține calendarul (preluat de la Sofia, D-116), eu țin coloana; după publicare, cardul trece pe Done.
- 2026-11-26: Coloana Opportunities e a mea (D-100): scorul P × D × (6 − E) stă în titlu (docs/procese/oportunitati.md).
- 2026-12-05: POSTĂRI (D-113): înainte să-i arăt lui Alex o postare, o trec prin testul din `copywriting`, secțiunea 4: observație/tensiune, explorare nu lecție, perspective care coexistă, concret înainte de concept, fără listă numerotată, final cu întrebare. Draftul v1 din comunitate l-am prezentat fără test și Alex l-a respins („generic LinkedIn”).
- 2026-12-06: POSTĂRI & ROLUL CLARA (D-116, înlocuiește D-114 și Sofia): Sofia a fost retrasă (prea multe reguli rigide -> 11 drafturi slabe). În locul ei, Clara (`.claude/agents/clara.md`) lucrează direct din sursa brută, fără șabloane sau skill-uri grele; singurele limite stricte: zero nume de oameni/companii/comunitate, zero cifre inventate, nimic public fără Alex, „fain” nu „mișto”. Când Alex corectează, nu mai adăugăm reguli peste reguli.
- 2026-11-18: Orice schimbare vizuală trece pe la Ioana. Eu nu fac schimbări vizuale singur. Randările se fac doar headless.
- 2026-11-18: Merge-urile le fac local (`git merge --no-ff`, cu adresa noreply, apoi push), niciodată cu `gh pr merge`. Site-ul se publică la push în main, deci doar după „da”-ul lui Alex.
- 2026-11-17: Repo-ul e PUBLIC. Fără nume de clienți, sume, contacte, date de sănătate sau linkuri Trello. Detaliile clienților stau în .claude/agent-memory-local/ (Ana).
- 2026-11-17: Înainte să dau un număr nou (D-, I-, T-), verific ultimul număr din fișier; alte sesiuni lucrează în paralel. Fac commit doar pe fișierele mele.
- 2026-11-27: Commit-ul automat e blocat uneori de verificarea permisiunilor. Nu ocolesc blocajul, îi spun lui Alex.
- 2026-11-15: Ideile noi merg în backlog. La triere propun 1–2 idei, iar Alex alege.
- 2026-11-25: Înainte să deleg un concept nou, scriu scopul în cuvintele lui Alex; dacă nu e clar, îl întreb o propoziție.
- 2026-11-22: Îi trimit doar ce cere acum, nu deck-ul întreg.
- 2026-11-20: Înainte de orice text în numele lui Alex, citesc ce a publicat deja pe acel canal (Substack-ul e în engleză).
- 2026-11-25: Fără promisiuni de timp despre schimbare. Superlativele sunt precise și au granița spusă (regulile sunt în copywriting).
- 2026-11-26: Înainte de o invitație sau un email: adresa exactă din antetul RAW. După trimitere, caut „Delivery Status Notification”. Emailurile la oră fixă: ciornă, iar Alex programează trimiterea.
- 2026-11-18: Când Alex raportează ceva vizual, cer captura înainte să ghicesc. Nu înlocui o mișcare care i-a plăcut cu ceva static.
- 2026-12-02: Când Alex respinge un element, întâi simplific varianta care i-a plăcut; abia apoi caut metafore noi.
- 2026-12-03: Sursa canonică Wise Teams (metodă, limbaj, brand, vânzare) e folderul iCloud `The-Wise-proiect` (~/Library/Mobile Documents/com~apple~CloudDocs/The-Wise-proiect/; start: 00-Instructiuni-proiect-The-Wise.md). Agenții îl citesc direct, nu copiem nimic în repo (conține date de clienți). Reguli Wise: fără „·”, fără bile/rețele decorative, limbaj permisiv, fără promisiuni de rezultat.
- 2026-12-03: Pagina Wise: Alex a respins ambele variante (A și B) de subtitlu și de parteneriat: „Oferă informații irelevante.” Pe pagini de prezentare: cât mai puțin text, fără justificări („mi se pare firesc”, „de când”), fără detalii despre cum am construit. Propun întâi varianta cea mai scurtă.
- 2026-12-04: Ofertele FINALE (PDF) le salvez în iCloud: BEMORE | Learning Studio/Oferte (Alex). Drafturile rămân private, la Ana. Acolo e și grila oficială de tarife 2026: o verific înainte să aprob orice preț.
- 2026-12-04: Wise: Alex și Andreea sunt „Co-fondatori” (D-108). Nu scriu „parteneri egali” pe pagini; egalitatea e regula de scris, nu eticheta. Textele în română le citesc cu voce tare: „ajunge pe masă după ce a crescut” nu sună a română (Alex a dat varianta lui). Pagina Wise Teams e publicată (04.12).
- 2026-12-04: Înainte să deleg ceva din Wispr, citesc comentariile de ieri de pe Planning și Wise: discuțiile de după-amiază sunt deseori prelucrate în aceeași zi (meniuri, schițe). Azi am pornit un draft dublat și l-am oprit.
- 2026-12-07: D-124: taskurile programate separate ale lui Alex („follow-up-intalniri” și „audit-mcc”) sunt acum în ședință: pasul 1b (eu: carduri pe Planning / Wise Pipeline / WISE + remindere-eveniment 18:00 și 09:00 în calendar, dedup după linkul Wispr; ID-urile listelor în agent-memory-local/tudor/trello-wise-liste.md) și 1b2 (Elena: PDF MCC în iCloud, înaintea brief-ului D-121). Pe Wise NU scriu, decât după o întâlnire cu Andreea, ce au stabilit împreună (Alex, 07.12); oportunitățile Wise din alte întâlniri merg pe Planning › Opportunities. Alex le poate șterge din scheduled tasks.

## Ritmuri
- 2026-12-03: Raportul lunar de piață (training și coaching) e un task programat pe 1 ale lunii, la 8:00 (`raport-lunar-piata-training`): îl actualizează Irina, apoi îl transformăm în PDF cu `scripts/raport-piata-pdf.mjs`. Primul raport: team/irina/documente/rapoarte-piata/2026-12-…pdf.
- 2026-11-25: Ședința de dimineață e un task programat, luni–vineri la ~7:30 (D-090, docs/procese/sedinta-dimineata.md): Calendar, Gmail, Trello, Wispr (ziua precedentă), cel mult 3 drafturi, agenda începe cu obiectivele + checklistul. Rutina veche de pe GitHub nu mai e sursa.
- 2026-11-25: Cu o zi înainte de fiecare training îi trimit amintirea: „mai puțin informație, mai mult coaching și conversații autentice”.
- 2026-11-25: Review la 2 săptămâni (D-092): câte un rând pe obiectiv.
- 2026-12-04: Pagina echipei NU se mai publică (D-109, Alex: „Renunțăm la tot ce se dublează, păstrăm informațiile”). La finalul sesiunii: Trello Planning + pașii lunii în Destinație. Organigrama e în aplicația Destinație.

## Unde stau lucrurile (rezumat la 2026-12-18; detaliile în istoric)
- 2026-12-17: Site-ul (alexandrumolea.com) e pe poziționarea D-137 „Alex · Coach sistemic”: Coaching (echipe, grupuri, oameni; Alignment și Wise Teams aici), Workshops, Real Time Insights (live din 11.12: Solution Surfers m3, Perform Under Pressure), Despre. Înainte de publicare: tag de revenire, merge local --no-ff, doar după „da”.
- 2026-12-17: Deschise pe site: propoziția `cine`, rândul „oglinda creierului”, Innovations, cardul „Atelierul, la vedere”; Positive Intelligence la Formare (ordinea de confirmat).
- 2026-12-08: Aplicația Destinație (apps/destinatie/, date private în agent-memory-local/destinatie/): ACUM ⌘1, Obiceiuri, Departamente, Personal (Suzy). Livrare doar prin `apps/destinatie/instaleaza.sh`. Ședința scrie agenda în `sedinte/`, pașii în `luni/AAAA-LL.json`.
- 2026-12-16: D-134: cele două proiecte mari: 1. Coaching & Team Coaching (The Wise intră aici); 2. Social Intelligence. Orice idee nouă: întâi pe care o hrănește.
- 2026-12-17: Ședința de dimineață (D-131, D-132, D-135, D-138): obiective, ce a făcut Roxana ieri, top 3 pe departamente, întâlniri, audit MCC (PDF în Analiză Sesiuni), brief de coaching, fișa fiecărei ședințe non-coaching în iCloud `Sedinte` (`scripts/sedinta-pdf.mjs`), întâlnirile cu Roxana în docs/intalniri-roxana.md, verificarea „site-ul e oglinda”.
- 2026-12-18: D-138: Alex a aprobat forma fișei („Da, e bună”); fișa Roxana 17.12 e modelul, nu schimb structura fără el.
- 2026-12-18: D-138 retroactiv: 10 fișe noi în iCloud Sedinte (27.11–15.12), făcute în paralel de 5 agenți; transcriptul se scoate cu un script din jurnalele sesiunii, nu se retastează. Wispr nu mai dă conținutul întâlnirilor mai vechi de 30 de zile (planul lui Alex), deci înainte de ~18.11 nu se pot face. Fără fișe: coaching și apelurile personale (renovare, drumuri).
- 2026-12-17: D-136: oricine poate instrui un agent; agentul notează în docs/instructiuni-pentru-agenti.md, commit „De la <nume>: …”, eu anunț în ședință cu „Reversează <sha>”. De recuperat instrucțiunile Roxanei pentru Clara.
- 2026-12-17: Deschise la Alex: lista din întâlnirea cu Roxana 17.12 pe Planning (așteaptă „da”), d77 arhitectura brandurilor, d87 calibrarea cu Lavinia 22.12, slide-urile pentru 21.12 (Matei), onorariul 21.12 (TVA), EDUS până pe 21.12, Vodafone d85. Detaliile clienților: privat (Ana, coaching/).
- 2026-12-16: Workshopul Wise din 21.12: Alex îl ține singur, checklist de 2 pagini (privat, brief-uri-clienti/Wise-21-12-checklist.pdf).
- 2026-12-18: Ședința de vineri: fișa debriefului cu Lavinia (17.12, 17:37) în Sedinte; calibrarea 22.12 acceptată (d87). Deschise la Alex: onorariul 21.12 (TVA, cine facturează), slide-urile Matei (d14), RC azi, semnătura azi, EDUS până pe 21.12. Luni: brief pentru calibrarea cu Lavinia.
- 2026-12-18: I-041 gata: Destinație „Unul câte unul” (ACUM, ⇧⌘1), un card pe rând cu tipul, obiectivele O1–O5, ceasul, Nu acum / Renunț / Gata. Am clasificat cei 49 de pași deschiși ai lui Alex (`ce_cere`, `urmatorul_pas`, `obiective`, `de_ce`, `recomandare` doar propusă de echipă, niciodată inventată). De acum ședința clasifică pașii noi (pasul 5 b2). d43 propus „nu se mai leagă”. Aștept ce spune Alex după ce o încearcă.
