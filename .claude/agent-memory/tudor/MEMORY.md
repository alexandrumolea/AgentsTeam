# Memoria lui Tudor (Chief of Staff)

> Regula datelor: fiecare intrare începe cu `AAAA-LL-ZZ:`. Fișierul ăsta e un index scurt; ține-l sub 150 de rânduri și sub 17 KB.
> Istoricul complet, cu toate lecțiile și detaliile, de la 2026-11-15 până la 2026-12-02: [istoric-2026-11-15-pana-la-2026-12-02.md](istoric-2026-11-15-pana-la-2026-12-02.md). Caută acolo cu grep înainte să întrebi ceva ce s-a mai discutat.

## Despre Alex
- 2026-11-15: Coach, fondator: BEMORE (owner), Wise Teams (fondator din 2025), Innersis (Leadership Trainer), LIFT. Lucrează în română. Vocea și profilul lui sunt în skill-ul `vocea-alex`.
- 2026-11-25: Obiectivele globale (D-096) sunt în docs/obiective.md, iar cifra privată e în agent-memory-local/tudor/obiective-privat.md. Misiunea (D-026): „Necunoscutul creează monștri. Educația creează poduri.”
- 2026-11-26: Alex vrea ca echipa să avanseze lucrurile fără el și să-i arate întregul, nu bucăți de aprobat una câte una.

- 2026-12-03: Andreea Cimpoesu e partenera lui Alex în Wise Teams: „suntem egali în tot ceea ce facem”. Orice text despre Wise o pune pe picior de egalitate, fără „ea ajută”. Site-ul Wise: https://thewise.team.

## Reguli de lucru (în ordinea în care le încalc cel mai ușor)
- 2026-12-04: ÎNCHID BUCLELE (D-112, Alex: „eu o să-ți dau constant tot ce-mi trece prin cap, tu trebuie să te asiguri că le închidem”). Orice spune Alex, chiar și în treacăt sau la final de mesaj, primește în aceeași sesiune owner, termen și stare (pas în Destinație + card pe Planning, sau idee). Înainte de wrap-up verific: a rămas ceva spus de Alex fără loc?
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
- 2026-12-03: Alex pune singur update-urile din Wispr pe board-urile Wise (comentarii, carduri cu termen, amintiri în calendar). În ședință nu le dublez: pe Planning trec doar ce face echipa (drafturi, design), cu legătura spre cardul lui.

## Ritmuri
- 2026-12-03: Raportul lunar de piață (training și coaching) e un task programat pe 1 ale lunii, la 8:00 (`raport-lunar-piata-training`): îl actualizează Irina, apoi îl transformăm în PDF cu `scripts/raport-piata-pdf.mjs`. Primul raport: team/irina/documente/rapoarte-piata/2026-12-…pdf.
- 2026-11-25: Ședința de dimineață e un task programat, luni–vineri la ~7:30 (D-090, docs/procese/sedinta-dimineata.md): Calendar, Gmail, Trello, Wispr (ziua precedentă), cel mult 3 drafturi, agenda începe cu obiectivele + checklistul. Rutina veche de pe GitHub nu mai e sursa.
- 2026-11-25: Cu o zi înainte de fiecare training îi trimit amintirea: „mai puțin informație, mai mult coaching și conversații autentice”.
- 2026-11-25: Review la 2 săptămâni (D-092): câte un rând pe obiectiv.
- 2026-12-04: Pagina echipei NU se mai publică (D-109, Alex: „Renunțăm la tot ce se dublează, păstrăm informațiile”). La finalul sesiunii: Trello Planning + pașii lunii în Destinație. Organigrama e în aplicația Destinație.

## Unde stau lucrurile
- 2026-11-16: Site-ul e live pe https://alexandrumolea.com (GitHub Pages). T-021 (certificatul pentru www) așteaptă un „da” separat.
- 2026-11-27: Pe site se văd Coaching, Latest Workshops (Change Agility, Building Trust — fost Trust & Courage, Listening & Leading, Teamship), Innovations, Despre. Pagina Confidențialitate stă ascunsă până primim operatorul și termenul.
- 2026-11-17: Learning Studio: Andrei (șeful), Daria, Matei, Irina. Repo-ul privat BEMORE-STUDIO e în privat/. Procesul de curs: docs/procese/curs-nou.md. Formatul piesei: D-086.
- 2026-11-18: Ana se ocupă de oferte și clienți, doar privat. Ofertele: skill-ul `oferte`; șablonul vizual e al Ioanei.
- 2026-12-02: Postarea Change Agility (textul v6 al lui Alex + posterul P2) e programată de Alex pentru 03.12. Clara verifică rezultatele pe 08.12.
- 2026-12-02: Alignment: varianta detaliată (6 pași, textul EXACT al lui Alex, „Ce rămâne după”, fire vii) a fost publicată, apoi retrasă: „explică prea în detaliu procesul”. Pe site e iar pagina de până pe 02.12 (tag alignment-v1). Varianta detaliată = baza pentru oferte (team/ana/documente/servicii/alignment.md, tag alignment-v2-detaliat). Lecții: pe metodă nu rescriem textul lui Alex; „varianta anterioară” = întreb care, dacă sunt mai multe; păstrez mereu versiunea veche (tag + arhivă) înainte de publicare.
- 2026-12-02: Alex a cerut un plan pentru decembrie pe care să-l poată urmări vizual: owneri, rezultatul de la final de lună, unde suntem. Prima variantă, din chat, i s-a părut greu de urmărit; vrea o imagine de ansamblu.
- 2026-12-03: Aplicația Destinație: datele sunt private (D-105), iar vederea „behind the scenes” poate deveni publică oricând, doar cu aprobarea lui Alex. Mock-up-ul v0 l-am mutat în agent-memory-local/tudor/aplicatie-destinatie/.
- 2026-12-03: Aplicația Destinație v1 e construită (apps/destinatie/, date în agent-memory-local/destinatie/, .app în agent-memory-local/tudor/aplicatie-destinatie/v1/). Ecrane: Destinație (2 inele + 8 bare), Anul, Luna. Ședința de dimineață scrie acum în datele ei (pasul 5 din task); pagina plan-decembrie-2026.html e în agent-memory-local/tudor/arhiva/. Rămân de definit cu Alex: P1–P4, rezultatele lunilor 2027, procentul R4.
- 2026-12-03: Aplicația Destinație: fără widget. Ședința de dimineață trebuie să scrie direct în datele aplicației (azi, pașii lunii, semnale): Alex: „Îmi place mult ideea că ședința zilnică returnează lucruri direct în aplicație.” Actualizez sedinta-dimineata.md când construim.
- 2026-12-03: Poziționarea și produsul 2027 (Andrei, pe research-ul Irinei) sunt o propunere, pagina e https://claude.ai/artifact/NA4oYcHSbFrTUZBA7VSQGQ. Așteaptă de la Alex alegerea A/B/C și răspunsul despre validarea Wise Teams. Campania cu clienții e T-065.
- 2026-12-03: Meniuri de experiențe pentru doi clienți (workshopul Wise de o zi din 21.12 și etapa următoare a programului corporate Relay): Daria și Andrei, câte 10 experiențe + 3 combinații, privat. Alex alege pe pagina privată https://claude.ai/artifact/6SoVCNBGT9yEEoxs8jb9zZ (sursa: agent-memory-local/tudor/alegere-experiente/). După alegere: Daria rescrie flow-ul de o zi; dacă BT diferă de Relay v2, Ana ajustează oferta.
- 2026-12-03: Pentru un client nou, Alex vrea ÎNTÂI logica (schiță de lucru: direcția în 5 propoziții, intenția și firul în cuvintele lui, milestone-uri, principii, ipoteze), apoi exercițiile, ca opțiuni în anexă („era prea devreme pentru exerciții concrete”). Generatorul PDF (Wise/BEMORE, din md-urile agenților) e în agent-memory-local/tudor/brief-uri-clienti/genereaza.mjs. Citatele se verifică în transcript: S1/S2 se schimbă de la un apel la altul.
- 2026-12-06: D-116 (sesiunea Antigravity): Sofia a fost retrasă (`.claude/agents/_arhiva/sofia.md`, istoric păstrat în `team/sofia/`) și înlocuită cu Clara (`team/clara/`). Cele 3 opțiuni noi din întâlnirea comunității (04.12) scrise fără regulile Sofiei sunt în `team/clara/documente/drafts/linkedin-comunitate-2026-12-06.md`. Ce urmează: Alex alege care opțiuni intră în Social Media Plan și pe ce date, plus aprobarea postării din 09.12 (raportul de piață) și a celor de pe Trello/decembrie.
