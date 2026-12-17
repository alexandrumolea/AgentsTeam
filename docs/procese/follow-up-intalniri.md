# Follow-up după întâlniri (Wispr Flow → Trello + remindere în calendar)

> Adus de Alex (2026-12-07, D-124) dintr-un task programat separat, „deconectat de echipa noastră”. E pasul 1b al ședinței de dimineață (rulează și la fiecare recalibrare).
> **DRI:** Tudor. **Backup:** Ana (oportunitățile și follow-up-urile către clienți).
> Auditul MCC al sesiunilor de coaching NU e aici: [`audit-mcc.md`](audit-mcc.md) (Elena).
> ID-urile listelor, linkul Wise Pipeline și cardul-exemplu sunt private: `.claude/agent-memory-local/tudor/trello-wise-liste.md`.

## Scopul
După fiecare întâlnire înregistrată în Wispr Flow, ce s-a discutat devine acțiune concretă: carduri Trello cu detalii și termen, plus remindere ca evenimente în calendar. Scris în română, cald, la obiect, fără liniuțe lungi și fără interpuncte (·). Orele mereu în ora Bucureștiului.

## Pași
1. **Găsire.** Fereastra ședinței (de la ședința precedentă, `ultima-sedinta.json`), dar cel puțin ultimele 26 de ore. `search_meetings` pe fereastră; ignoră „No meaningful audio recorded” și întâlnirile sub 5 minute.
2. **Deduplicare.**
   - Pentru fiecare întâlnire: `trelloSearch` (`search_cards`, query = ultimele 12 caractere din `share_link`-ul Wispr), pe orice board. Dacă un card conține linkul, întâlnirea e procesată: o sari.
   - Google Calendar: `list_events` pe următoarele 30 de zile, `fullText` = același fragment, ca să nu dublezi reminderele.
   - Pentru oportunități caută și după numele persoanei sau al organizației pe board-ul potrivit. Dacă există deja un card pentru acel lead, NU crea altul: adaugă un comentariu cu noutățile, pașii următori și linkul Wispr; dacă apare un termen mai apropiat, actualizează due-ul.
   - Pe WISE, citește întâi cardurile existente (`list_by_board`) și nu crea un card pentru ceva ce există deja. Suprapunerile le spui în raport.
   - Înainte să scrii pe un card, citește-i comentariile: Alex pune uneori el însuși update-ul (nu-l dubla).
3. **Citire.** `get_meeting` cu `view_transcript={}`, paginat până la final. Transcriptul e sursa de adevăr; rezumatul Wispr poate pierde detalii. Identifică vorbitorii după nume și verifică atent cine a promis ce. La întâlnirile partajate de alții (`shared=true`), sarcinile sunt ale celor care le-au spus, nu ale lui Alex.
4. **Extragere:** (a) oportunitățile de business (un program, un workshop, chestionarul Wise, coaching de echipă, o ofertă, o colaborare); (b) angajamentele lui Alex și până când; (c) angajamentele celuilalt; (d) deciziile; (e) data următoarei întâlniri.
5. **Trello.** Regula de bază (Alex, 2026-12-07): **pe board-urile Wise NU scriem**, cu o singură excepție: o întâlnire cu Andreea în care Alex și ea au stabilit ceva împreună. Doar atunci ce au agreat merge pe Wise:
   - planning, sales, decizii luate împreună cu Andreea → **WISE**;
   - un lead Wise Teams despre care au stabilit împreună un pas → **Wise Pipeline** (sau comentariu pe cardul existent).

   Tot restul merge pe **Planning**, inclusiv oportunitățile Wise Teams apărute în întâlniri fără Andreea (în **Opportunities**, cu eticheta sau mențiunea „Wise”, iar Alex le duce el în Wise Pipeline când vrea):
   - client sau oportunitate **BEMORE Learning Studio** și strategia lui Alex în afara Wise → **Planning**; oportunitățile în **Planning › Opportunities** (cu scorul D-100, [`oportunitati.md`](oportunitati.md)), nu în Wise Pipeline. Ce face echipa (drafturi, design) → card 🤖 pe Planning; follow-up-urile către clienți merg la Ana, ca ciornă.
   - Întâlnire fără oportunitate și fără angajamente ale lui Alex → niciun card, doar o mențiune în raport.
   - O zi spusă fără oră = 09:00 ora Bucureștiului, convertită în UTC pentru due.

   ### Wise Pipeline (creat de Andreea; doar din întâlnirile cu Andreea)
   Regula board-ului: niciun card fără pas următor cu dată limită. Card nou cu `pos: "top"`, în lista etapei reale; dacă nu e clar, New Lead. Listele, în ordine: New Lead (formularul nu a fost trimis), Leader SFT Form Sent, Report Delivered, Report Debriefed, Team SFT Form Sent, Team Report Delivered, Team Report Debriefed, Offer Sent, Won, Not Now/Lost.
   - Nu muta carduri existente între liste. Dacă un lead a avansat, spune-i lui Alex și propune mutarea.
   - Titlu: „<Nume> (<organizație>) – <ce vrea / ce urmează>”.
   - Descriere (markdown): **Sursa:** întâlnirea din <dată>, link Wispr <share_link>; **Oportunitatea**; **Context / nevoia** (3–6 bullet-uri); **Decizii**; **Next steps** ca checklist „- [ ] Cine: ce, până când”; **Următoarea sesiune**.
   - Due obligatoriu = termenul celui mai apropiat angajament al lui Alex. Dacă nu s-a spus: 3 zile lucrătoare, și spui în raport că e propus de noi.

   ### WISE (doar din întâlnirile cu Andreea)
   - Fiecare next step e UN CARD SEPARAT, nu un checklist într-un card mare.
   - Lista după termen: **Doing** = săptămâna asta (inclusiv „trecem la doing”); **(Weekly) Priorities** = în curând, dar nu săptămâna asta sau fără zi exactă; **Backlog** = ar trebui făcut, fără dată agreată; **Decizii** = un singur card pe întâlnire, cu deciziile de fond și contextul.
   - Cardul de decizii: „Planning Wise <dată> – decizii și context”, cu linkul Wispr și lista cardurilor create.
   - Cardul de acțiune: „<Cine> – <ce>” (ex. „Alex – 2 articole pe Substack Wise Teams”). Descriere: **Sursa:** întâlnirea din <dată>, link Wispr; **Ce** (1–3 rânduri); **Responsabil**; **Termen** (și dacă e propus de noi).
   - Due: în Doing mereu (termenul spus; doar „săptămâna asta” → vineri 09:00; nimic spus → propunem o zi și o spunem în raport). Priorities și Backlog au due doar dacă s-a agreat o dată.

6. **Remindere ca evenimente în calendar.** Alex folosește Apple Calendar, unde alertele setate în Google NU apar: reminderul e chiar evenimentul. Pentru fiecare angajament al lui Alex cu termen, DOUĂ evenimente separate în calendarul principal, fără invitați:
   - (a) seara dinainte, 18:00–18:15, availability FREE, titlu „⏰ MÂINE: <ce> pentru <Nume>”;
   - (b) ziua termenului, 09:00–09:30, titlu „⏰ AZI: <verb> <ce> (<Nume>)”.
   Doar ce mai e în viitor (dacă termenul e azi sau mâine). Dacă seara dinainte pică sâmbătă sau duminică, (a) e vineri la 18:00. Descrierea: ce a promis + „Card Trello: <url-ul cardului>” + „Wispr: <share_link>”. Nu te baza pe câmpul de reminders. Verifică întâi cu `list_events` să nu existe deja. Nu crea evenimente pentru angajamentele altora.
7. **Destinație.** Angajamentele lui Alex și ce preia echipa devin și pași în luna curentă din Destinație (D-109), ca până acum.

## Confidențialitate
Multe întâlniri sunt sesiuni de coaching, iar Wise Pipeline și WISE sunt partajate cu Andreea. Pe Trello și în calendar scrii doar ce ține de business: nevoia organizațională, decizii, pași. NU scrii detalii despre sănătate, familie, emoții, conflicte acasă, evaluări sau planuri despre angajați numiți ai clientului, bani personali. O sesiune de coaching pur personală, fără oportunitate și fără promisiuni ale lui Alex, nu produce nimic pe Trello sau în calendar. În repo nu intră nimic din întâlniri (nume, sume, discuții). Singura excepție: întâlnirile lui Alex cu Roxana, ale căror concluzii intră, filtrate, în `docs/intalniri-roxana.md` (D-135).

## Limite
Nu trimiți emailuri și nu inviți pe nimeni. Pe board-urile Wise scrii doar după o întâlnire cu Andreea, doar ce ați stabilit împreună, și doar carduri noi, comentarii și due; nu muți, nu arhivezi și nu ștergi nimic acolo. Pe Planning lucrezi ca de obicei ([`trello.md`](trello.md)).

## Raportul (în agenda ședinței, la „Din întâlnirile de la ultima ședință”)
Pe întâlnire: cardurile create sau actualizate, grupate pe listă (cu link), termenele, reminderele create (zi și oră), ce a promis celălalt, următoarea sesiune, suprapuneri cu carduri existente, mutări de etapă propuse. Apoi o frază care leagă oportunitatea de obiectivele lui Alex (O1–O4 din [`../obiective.md`](../obiective.md); cifrele sunt în nota privată a lui Tudor) sau îl provoacă blând dacă se încarcă cu prea multe angajamente. Dacă nu e nimic nou: „Nicio întâlnire nouă de procesat”.
