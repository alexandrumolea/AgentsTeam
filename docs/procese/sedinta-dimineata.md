# Ședința de dimineață

> Cerut de Alex (2026-11-25): „în fiecare dimineață, voi să faceți o ședință și să vă uitați peste ce este important, să fiți proactivi, să-mi pregătiți niște drafturi și să luăm deciziile împreună.”
> Status: aprobată de Alex (D-090, 2026-11-25). Rulează ca task programat `sedinta-de-dimineata` (luni–vineri, ~7:30; aplicația pornește taskurile cu câteva minute de decalaj). Înlocuiește rutina de pe GitHub (`rutina-dimineata.md`), care nu vede emailul, calendarul și Trello.

| Element | Ce scrie |
|---|---|
| **Când** | luni–vineri, 7:30 ora României. Echipa se pregătește singură; Alex intră când ajunge la calculator (10–15 min) |
| **Unde** | un task programat în aplicația Claude, care deschide o sesiune nouă „Ședința de dimineață · data”. Merge doar cu aplicația deschisă și Mac-ul treaz |
| **Owner** | Tudor (backup Elena) |
| **Ce citește** | Gmail (ultimele 24 h, plus firele care așteaptă răspuns), Google Calendar (azi și mâine), Trello „Planning”, board-urile Wise („WISE”, „Wise Pipeline”, „WISE TEAM”) și „Health” (doar citire; sănătatea rămâne doar în agenda din sesiune, Alex, 2026-11-25), `docs/taskuri.md`, `docs/decizii.md`, `docs/intrebari-pentru-alex.md`, follow-up-urile Anei (evidența privată) și lista ei „agreat, fără dată” (D-122), ritmurile din `docs/ritmuri.md`, întâlnirile înregistrate în Wispr Flow în ziua precedentă (lunea: vineri–duminică; Alex, 2026-11-27) |
| **Ce poate face singur** | citește, pregătește drafturi (ciorne în Gmail, texte, fișiere), mută carduri în Trello, notează în repo |
| **Ce nu face niciodată** | nu trimite emailuri sau mesaje, nu publică, nu acceptă invitații, nu răspunde în numele lui Alex. Tot ce pleacă în lume pleacă după „da” în chat |

## Pașii
0. **Ședința e și momentul de recalibrare** (Alex, 2026-12-07, D-120: „Oricând zic să rulați o nouă ședință este de fapt un moment de recalibrare și aș vrea să iei toate înregistrările din wispr flow de la acel moment. Nu doar pe cele din ziua precedentă. Ședința o veți face voi dimineața proactiv, dar ea va servi și drept agile meeting să ne recalibrăm direcția oricând o cer eu.”).
   - **Fereastra Wispr:** de la începutul ședinței precedente până acum. Ora ei e în `.claude/agent-memory-local/tudor/ultima-sedinta.json`, iar fiecare ședință o rescrie la final cu propria oră de început. Dacă fișierul lipsește, fereastra e ziua precedentă (lunea: vineri–duminică).
   - **Recalibrare:** e ședința pornită la cererea lui Alex, adică a doua din aceeași zi sau oricând o cere el. Agenda începe, după obiective, cu „Recalibrare”, în 3–5 rânduri: ce s-a schimbat de la ultima ședință (înregistrări, emailuri, decizii), dacă direcția spre destinație mai ține și ce schimbăm în plan (pe Trello și în Destinație). Ciornele făcute deja de la ultima ședință nu se refac, doar se amintesc.
1. **Tudor se uită peste zi.** Ce e în calendar azi și mâine (pregătire, drum, materiale), ce emailuri cer răspuns, ce follow-up-uri sunt datorate, ce carduri stau, ce decizii așteaptă. Cu o zi înainte de un training: amintirea cerută de Alex (coaching și conversații autentice, nu informație).
1b. **Tudor citește întâlnirile din Wispr Flow, de la ședința precedentă încoace** (fereastra de la pasul 0) (Alex, 2026-11-27: „în ședința de dimineață, aș vrea să verificați și întâlnirile pe care le-am înregistrat în wispr flow în ziua precedentă”). Din transcript, nu doar din rezumat: ce s-a decis, ce și-a asumat Alex și până când, ce au promis ceilalți, follow-up-urile, oportunitățile noi. Înainte de a scrie pe un card, Tudor îi citește comentariile: dacă Alex a pus deja update-ul din Wispr, nu îl dublează, ci doar reface scorul și pasul următor. Ce cere un pas devine card pe „Planning” sau actualizează un card din Opportunities (cu scorul refăcut, D-100); follow-up-urile către clienți merg la Ana, ca draft. Detaliile întâlnirilor stau doar în sesiune, pe Trello și în evidența privată, niciodată în repo. Sesiunile de coaching 1:1 sunt confidențiale: din ele luăm doar logistica (următoarea sesiune, ce a promis Alex să trimită), fără conținutul discuției.
1c. **Zona personală, cu Suzy** (Alex, 2026-12-07, D-119: „de acum încolo, să includă și zona asta personală”). Tudor o cheamă pe Suzy (asistenta pentru task-urile personale). Ea citește:
   - modulul Personal din Destinație: pașii cu arie P1–P4 sau fără arie și fără departament din `luni/<luna>.json`, plus `externe/health.json`;
   - evidența ei locală (`.claude/agent-memory-local/suzy/`);
   - board-ul „Health”;
   - evenimentele personale din calendar, pe următoarele 7 zile.

   Îi dă lui Tudor: ce e azi și mâine (ora, adresa, ce trebuie să aibă Alex la el), ce e întârziat sau fără termen, ce așteaptă un răspuns de la Alex și ce a pregătit ea (ciorne, liste de apeluri). Pregătirile ei nu intră în limita de 3 drafturi. Suzy nu trimite, nu sună și nu schimbă calendarul fără „da”-ul lui Alex. Zona personală stă doar în agenda din sesiune, în Destinație (privat) și în evidența lui Suzy: nimic în repo și nimic pe Planning.

   **Obiceiuri azi:** pentru fiecare obicei zilnic al lui Alex, Suzy propune în agendă un moment concret, ales din golurile din calendar (Alex, 2026-12-07). Lista e privată, în datele Destinației (`personal.obiceiuri`).

   **Mesajele care pleacă azi** (Alex, 2026-12-07): ce trebuie trimis într-o anumită zi (de exemplu un mesaj de WhatsApp către un client din lista Anei „agreat, fără dată”) nu se scrie dinainte. Ședința din ziua aceea îl scrie în agendă, la „Drafturi gata de văzut”, cu sloturi verificate atunci în calendar, ca Alex să nu uite de el.
1d. **Brief de coaching înainte de fiecare sesiune** (Alex, 2026-12-07, D-121: „Când urmează o sesiune de coaching, te rog să alegi câteva insight-uri din recomandările MCC pe care le-am primit la ultimele 3 evaluări ale sesiunilor de coaching și să-mi faci un brief de pregătire.” și „Asta să se întâmple tot în cadrul ședințelor de dimineață sau spontane.”). Dacă azi sau mâine e o sesiune de coaching 1:1, Tudor citește ultimele 3 evaluări din iCloud (`Coaching Tools/Analiză Sesiuni/`, după dată, PDF-urile „Audit MCC”) și scrie un brief de cel mult o pagină:
   - **3 tipare de urmărit**, cu o propoziție pe fiecare: cele care se repetă în evaluări (de exemplu contractul sesiunii, completarea cuvintelor clientului, explicațiile lungi, trecerea rapidă peste insight-uri, închiderea fără recoltă);
   - **2–3 întrebări de încercat**, luate din „Puteai” (contract, insight, închidere);
   - **exercițiul** din ultimul audit al aceluiași client, dacă există (de exemplu „regula celor trei propoziții”);
   - **ce funcționează deja**, ca să-l păstreze.

   Brief-ul ține de felul în care lucrează Alex, nu de conținutul sesiunilor. Din sesiunea clientului ia doar ce trebuie pentru pregătire (tema anunțată, ce și-a propus clientul data trecută). Stă în agendă, la „Brief de coaching”, și ca fișier privat în `.claude/agent-memory-local/tudor/coaching-brief/AAAA-LL-ZZ-<ora>.md`. Nu intră în repo și nici pe Trello.
2. **Echipa pregătește drafturile.** Tudor alege cel mult 3 lucruri care merită un draft azi și le dă agentului potrivit: Ana (răspunsuri și follow-up la clienți), Clara (postări), Daria sau Matei (pregătirea unui training), Victor (oportunități). Drafturile de email intră ca ciorne în Gmail; restul în repo sau în folderul privat potrivit.
2b. **Echipa avansează backlog-ul fără Alex** (Alex, 2026-11-26: „Scopul vostru este să avansați cât mai mult lucrurile fără mine.”). În fiecare ședință, Tudor pornește în paralel cardurile din Backlog care nu așteaptă după Alex (schițe, prime versiuni, PR-uri, documente private) și le mută în In Delivery. Echipa decide detaliile; Alex vede întregul, iar întrebările rămân doar cele care schimbă direcția. Agenda nu e o listă de lucruri care așteaptă după Alex: arată întâi ce a pornit echipa.
3. **Tudor scrie agenda ședinței**, scurt, în sesiune:
   - **Ce contează cel mai mult astăzi pentru a avansa lucrurile?** Întâi obiectivele globale pe scurt, ca amintire, apoi checklistul de 3–5 rânduri, fiecare cu obiectivul pe care îl avansează (O1–O4). Regulile sunt în [`../obiective.md`](../obiective.md) (D-096).
   - **Important azi:** 3–5 rânduri (ce, când, de ce contează).
   - **Din întâlnirile de la ultima ședință:** câte un rând pe întâlnire (decizii, ce are Alex de făcut, ce a pus echipa pe Trello).
   - **Brief de coaching:** pentru fiecare sesiune de coaching de azi sau de mâine, brief-ul de la pasul 1d (cel mult o pagină).
   - **Personal (Suzy):** 2–4 rânduri: azi și mâine, ce e întârziat, ce așteaptă un „da” de la Alex. Dacă nu e nimic, un rând care spune asta.
   - **Drafturi gata de văzut:** fiecare cu un rând de context și unde e.
   - **Decizii de luat:** cel mult 3, fiecare cu recomandarea echipei.
   - **Propun azi:** ce lucrează echipa dacă Alex e de acord.
4. **Ședința cu Alex.** Alex bifează sau schimbă checklistul și răspunde scurt („trimite 1”, „la 2 schimbă…”, „da la decizii”). Tudor aplică pe loc: trimite doar ce a aprobat Alex, notează deciziile în `docs/decizii.md`, mută cardurile în Trello.
4b. **Board-urile WISE și Health în aplicația Destinație** (D-118, 2026-12-06). Pe Trello doar citim. Pentru fiecare board:
   1. `trelloReadCard` cu `list_by_board`, cardurile deschise (`limit: 50`, încă o pagină dacă mai sunt) → `.claude/agent-memory-local/destinatie-import/trello-<wise|health>/board-p1.json`;
   2. `trelloReadBoard` cu `list_activity`, doar mutările de card (tipul MOVE_CARD) → `activ-p1.json` în același folder;
   3. `node apps/destinatie/cli/importa-board.mjs --board wise --trello .claude/agent-memory-local/destinatie-import/trello-wise`, apoi la fel cu `--board health` și `trello-health`.
   Scriptul rescrie `externe/wise.json` și `externe/health.json` (instantanee, fără linkuri); nimic altceva nu se schimbă. Datele Health nu intră în repo (exportul brut stă doar în folderul privat). Dacă pasul lipsește, subsolul din aplicație arată ora vechiului import, în portocaliu după 24 de ore. Detaliile: `apps/destinatie/README.md`, „Board-urile citite”.
5. **Închiderea.** Commit și push; Trello și pașii lunii din Destinație la zi (D-109). Un pas trecut pe gata primește și `gata_la` (ziua terminării): cea scrisă de aplicație în `azi.json` la bifă, altfel ziua în care ședința află că s-a făcut. În „Făcute”, pasul stă în săptămâna acelei zile (2026-12-06, `apps/destinatie/README.md`).

## Prima rulare
Prima rulare o pornim împreună, cu Alex de față: aplicația cere o dată acordul pentru Gmail, Calendar și Trello, iar Alex alege „Permite mereu” doar pentru citire și ciorne. Altfel rularea se oprește la primul acord (lecția din 24.11, emailul Laviniei).
