# Ședința de dimineață

> Cerut de Alex (2026-11-25): „în fiecare dimineață, voi să faceți o ședință și să vă uitați peste ce este important, să fiți proactivi, să-mi pregătiți niște drafturi și să luăm deciziile împreună.”
> Status: aprobată de Alex (D-090, 2026-11-25). Rulează ca task programat `sedinta-de-dimineata` (luni–vineri, ~7:30; aplicația pornește taskurile cu câteva minute de decalaj). Înlocuiește rutina de pe GitHub (`rutina-dimineata.md`), care nu vede emailul, calendarul și Trello.

| Element | Ce scrie |
|---|---|
| **Când** | luni–vineri, 7:30 ora României. Echipa se pregătește singură; Alex intră când ajunge la calculator (10–15 min) |
| **Unde** | un task programat în aplicația Claude, care deschide o sesiune nouă „Ședința de dimineață · data”. Merge doar cu aplicația deschisă și Mac-ul treaz |
| **Owner** | Tudor (backup Elena) |
| **Ce citește** | Gmail (ultimele 24 h, plus firele care așteaptă răspuns), Google Calendar (azi și mâine), Trello „Planning”, board-urile Wise („WISE”, „Wise Pipeline”, „WISE TEAM”) și „Health” (doar citire; sănătatea rămâne doar în agenda din sesiune, Alex, 2026-11-25), `docs/taskuri.md`, `docs/decizii.md`, `docs/intrebari-pentru-alex.md`, follow-up-urile Anei (evidența privată) și lista ei „agreat, fără dată” (D-122), ritmurile din `docs/ritmuri.md`, întâlnirile înregistrate în Wispr Flow de la ședința precedentă (D-120) |
| **Ce poate face singur** | citește, pregătește drafturi (ciorne în Gmail, texte, fișiere), mută carduri în Trello, notează în repo; după o întâlnire cu Andreea creează pe WISE / Wise Pipeline cardurile pentru ce au stabilit împreună, și remindere-eveniment fără invitați în calendarul lui Alex (D-124) |
| **Ce nu face niciodată** | nu trimite emailuri sau mesaje, nu publică, nu acceptă invitații, nu răspunde în numele lui Alex. Tot ce pleacă în lume pleacă după „da” în chat |

## Pașii
0. **Ședința e și momentul de recalibrare** (Alex, 2026-12-07, D-120: „Oricând zic să rulați o nouă ședință este de fapt un moment de recalibrare și aș vrea să iei toate înregistrările din wispr flow de la acel moment. Nu doar pe cele din ziua precedentă. Ședința o veți face voi dimineața proactiv, dar ea va servi și drept agile meeting să ne recalibrăm direcția oricând o cer eu.”).
   - **Fereastra Wispr:** de la începutul ședinței precedente până acum. Ora ei e în `.claude/agent-memory-local/tudor/ultima-sedinta.json`, iar fiecare ședință o rescrie la final cu propria oră de început. Dacă fișierul lipsește, fereastra e ziua precedentă (lunea: vineri–duminică).
   - **Recalibrare:** e ședința pornită la cererea lui Alex, adică a doua din aceeași zi sau oricând o cere el. Agenda începe, după obiective, cu „Recalibrare”, în 3–5 rânduri: ce s-a schimbat de la ultima ședință (înregistrări, emailuri, decizii), dacă direcția spre destinație mai ține și ce schimbăm în plan (pe Trello și în Destinație). Ciornele făcute deja de la ultima ședință nu se refac, doar se amintesc.
1. **Tudor se uită peste zi.** Ce e în calendar azi și mâine (pregătire, drum, materiale), ce emailuri cer răspuns, ce follow-up-uri sunt datorate, ce carduri stau, ce decizii așteaptă. Cu o zi înainte de un training: amintirea cerută de Alex (coaching și conversații autentice, nu informație).
1b. **Follow-up după întâlniri** (Alex, 2026-11-27 și 2026-12-07, D-124). Tudor citește toate întâlnirile din Wispr Flow de la ședința precedentă încoace (fereastra de la pasul 0, cel puțin 26 de ore), din transcript, și le transformă în carduri (pe Planning; pe WISE sau Wise Pipeline doar ce a stabilit Alex împreună cu Andreea într-o întâlnire cu ea) și în remindere-eveniment în calendar pentru angajamentele lui Alex. Regulile complete, cu alegerea board-ului, deduplicarea după linkul Wispr și confidențialitatea: [`follow-up-intalniri.md`](follow-up-intalniri.md). Follow-up-urile către clienți merg la Ana, ca ciornă. Detaliile întâlnirilor nu intră niciodată în repo.
1b2. **Auditul MCC al sesiunilor de coaching** (D-124). Tudor o cheamă pe Elena pentru sesiunile din fereastră în care Alex a fost coach; ea scrie PDF-ul în iCloud (`Coaching Tools/Analiză Sesiuni/`) și îi dă lui Tudor 2–3 rânduri pe sesiune pentru agendă. Regulile: [`audit-mcc.md`](audit-mcc.md). Rulează înaintea brief-ului de coaching (1d).
1c. **Zona personală, cu Suzy** (Alex, 2026-12-07, D-119: „de acum încolo, să includă și zona asta personală”). Tudor o cheamă pe Suzy (asistenta pentru task-urile personale). Ea citește:
   - modulul Personal din Destinație: pașii cu arie P1–P4 sau fără arie și fără departament din `luni/<luna>.json`, plus `externe/health.json`;
   - evidența ei locală (`.claude/agent-memory-local/suzy/`);
   - board-ul „Health”;
   - evenimentele personale din calendar, pe următoarele 7 zile.

   Îi dă lui Tudor: ce e azi și mâine (ora, adresa, ce trebuie să aibă Alex la el), ce e întârziat sau fără termen, ce așteaptă un răspuns de la Alex și ce a pregătit ea (ciorne, liste de apeluri). Pregătirile ei nu intră în limita de 3 drafturi. Suzy nu trimite, nu sună și nu schimbă calendarul fără „da”-ul lui Alex. Zona personală stă doar în agenda din sesiune, în Destinație (privat) și în evidența lui Suzy: nimic în repo și nimic pe Planning.

   **Obiceiuri azi:** pentru fiecare obicei zilnic al lui Alex, Suzy propune în agendă un moment concret, ales din golurile din calendar (Alex, 2026-12-07). Lista e privată, în datele Destinației (`personal.obiceiuri`). Suzy citește ritmul din `obiceiuri/AAAA-LL.json` (ce s-a bifat ieri și în ultimele 7 zile). Dacă un obicei a rămas nebifat două zile la rând, propune azi un moment mai scurt sau mai ușor, nu un reproș. Momentele propuse intră în `azi.json → obiceiuri` (D-126).

   **Mesajele care pleacă azi** (Alex, 2026-12-07): ce trebuie trimis într-o anumită zi (de exemplu un mesaj de WhatsApp către un client din lista Anei „agreat, fără dată”) nu se scrie dinainte. Ședința din ziua aceea îl scrie în agendă, la „Drafturi gata de văzut”, cu sloturi verificate atunci în calendar, ca Alex să nu uite de el.
1d. **Brief de coaching înainte de fiecare sesiune** (Alex, 2026-12-07, D-121: „Când urmează o sesiune de coaching, te rog să alegi câteva insight-uri din recomandările MCC pe care le-am primit la ultimele 3 evaluări ale sesiunilor de coaching și să-mi faci un brief de pregătire.” și „Asta să se întâmple tot în cadrul ședințelor de dimineață sau spontane.”). Dacă azi sau mâine e o sesiune de coaching 1:1 sau de group coaching, Tudor citește ultimele 3 evaluări din iCloud (`Coaching Tools/Analiză Sesiuni/`, după dată, PDF-urile de audit, oricare ar fi formatul numelui) și scrie un brief de cel mult o pagină:
   - **3 tipare de urmărit**, cu o propoziție pe fiecare: cele care se repetă în evaluări (de exemplu contractul sesiunii, completarea cuvintelor clientului, explicațiile lungi, trecerea rapidă peste insight-uri, închiderea fără recoltă);
   - **2–3 întrebări de încercat**, luate din „Puteai” (contract, insight, închidere);
   - **exercițiul** din ultimul audit al aceluiași client, dacă există (de exemplu „regula celor trei propoziții”);
   - **ce funcționează deja**, ca să-l păstreze.

   **Data trecută și temele** (Alex, 2026-12-08, D-125: „Aș vrea ca, înainte de ele, să îmi amintiți despre ce am discutat ultima dată și să țineți minte tematicile principale.”). Brief-ul începe cu o secțiune din jurnalul privat al clientului (`.claude/agent-memory-local/coaching/`, un fișier pe client sau pe grup): temele principale, ce s-a discutat data trecută, tema de acasă și ce merită deschis acum. Dacă clientul nu are încă jurnal, Tudor îl începe din ultimele 2–3 sesiuni Wispr. **După fiecare sesiune** (1:1 sau group coaching), la prima ședință, Tudor adaugă în jurnal o intrare din transcriptul Wispr și din ce a spus Alex (cuvintele lui au prioritate) și rescrie temele principale dacă s-au mișcat.

   **Group coaching** (D-125). Se pregătește la fel, cu jurnalul grupului, plus un plan pe o pagină făcut de Daria cu o zi înainte: obiectivul, contractul de grup (tema, ce iau cu ei, cum ne întoarcem la temă), 3–4 întrebări, cum readuci discuția când pleacă în altă parte, recolta de la final. Pornește din temele din jurnal. Motivul, Alex despre 08.12: „nu m-am pregătit suficient de bine, și asta a creat un mediu în care discuția a putut să divagheze destul de ușor.”

   Brief-ul ține de felul în care lucrează Alex, nu de conținutul sesiunilor. Din sesiunea clientului ia doar ce trebuie pentru pregătire (tema anunțată, ce și-a propus clientul data trecută). Stă în agendă, la „Brief de coaching”, și ca fișier privat în `.claude/agent-memory-local/tudor/coaching-brief/AAAA-LL-ZZ-<ora>.md`. Nu intră în repo și nici pe Trello.
2. **Echipa pregătește drafturile.** Tudor alege cel mult 3 lucruri care merită un draft azi și le dă agentului potrivit: Ana (răspunsuri și follow-up la clienți), Clara (postări), Daria sau Matei (pregătirea unui training), Victor (oportunități). Drafturile de email intră ca ciorne în Gmail; restul în repo sau în folderul privat potrivit.
2b. **Echipa avansează backlog-ul fără Alex** (Alex, 2026-11-26: „Scopul vostru este să avansați cât mai mult lucrurile fără mine.”). În fiecare ședință, Tudor pornește în paralel cardurile din Backlog care nu așteaptă după Alex (schițe, prime versiuni, PR-uri, documente private) și le mută în In Delivery. Echipa decide detaliile; Alex vede întregul, iar întrebările rămân doar cele care schimbă direcția. Agenda nu e o listă de lucruri care așteaptă după Alex: arată întâi ce a pornit echipa.
3. **Tudor scrie agenda ședinței**, scurt, în sesiune:
   Agenda se scrie și în aplicație (D-126): `sedinte/AAAA-LL-ZZ-HHMM.md` în folderul de date, cu ora de început a rulării (formatul: `team/radu/documente/destinatie-acum-v1.md`, secțiunea 2). Același text ca în sesiune, cu trei diferențe: secțiunea „Ce contează” rămâne goală (aplicația o ia din `azi.json`), rândurile legate de un lucru se termină cu `{id}`, iar rândurile de sănătate cu `{sensibil}`.
   - **Ieri:** un rând, din bifele de la ultima ședință: „Ai închis N lucruri (x profesionale, y personale, z administrative); ai deblocat M; obiceiuri: a din b.” E feedbackul bifelor din ACUM (Alex: „tu să primești acel feedback”).
   - **Ce contează cel mai mult astăzi pentru a avansa lucrurile?** Întâi obiectivele globale pe scurt, ca amintire, apoi checklistul de 3–5 rânduri, fiecare cu obiectivul pe care îl avansează (O1–O4). Regulile sunt în [`../obiective.md`](../obiective.md) (D-096).
   - **Important azi:** 3–5 rânduri (ce, când, de ce contează).
   - **Din întâlnirile de la ultima ședință:** pe întâlnire: decizii, ce are Alex de făcut, cardurile create sau actualizate (cu board și listă), reminderele din calendar, suprapuneri și mutări de etapă propuse (raportul din `follow-up-intalniri.md`).
   - **Audit MCC:** pe sesiune, „Audit MCC: <client>, <zi, oră>”, PDF-ul și 2–3 rânduri (pasul 1b2), sau „Nicio sesiune de coaching nouă de auditat”.
   - **Brief de coaching:** pentru fiecare sesiune de coaching de azi sau de mâine, brief-ul de la pasul 1d (cel mult o pagină).
   - **Personal (Suzy):** 2–4 rânduri: azi și mâine, ce e întârziat, ce așteaptă un „da” de la Alex. Dacă nu e nimic, un rând care spune asta.
   - **Drafturi gata de văzut:** fiecare cu un rând de context și unde e.
   - **Decizii de luat:** cel mult 3, fiecare cu recomandarea echipei.
   - **Propun azi:** ce lucrează echipa dacă Alex e de acord.
4. **Ședința cu Alex.** Alex bifează sau schimbă checklistul și răspunde scurt („trimite 1”, „la 2 schimbă…”, „da la decizii”). Tudor aplică pe loc: trimite doar ce a aprobat Alex, notează deciziile în `docs/decizii.md`, mută cardurile în Trello.
4b. **Board-urile WISE și Health în aplicația Destinație** (D-118, 2026-12-06). Importul doar citește board-urile (pe Wise scriem doar ce s-a stabilit cu Andreea, pasul 1b, D-124). Pentru fiecare board:
   1. `trelloReadCard` cu `list_by_board`, cardurile deschise (`limit: 50`, încă o pagină dacă mai sunt) → `.claude/agent-memory-local/destinatie-import/trello-<wise|health>/board-p1.json`;
   2. `trelloReadBoard` cu `list_activity`, doar mutările de card (tipul MOVE_CARD) → `activ-p1.json` în același folder;
   3. `node apps/destinatie/cli/importa-board.mjs --board wise --trello .claude/agent-memory-local/destinatie-import/trello-wise`, apoi la fel cu `--board health` și `trello-health`.
   Scriptul rescrie `externe/wise.json` și `externe/health.json` (instantanee, fără linkuri); nimic altceva nu se schimbă. Datele Health nu intră în repo (exportul brut stă doar în folderul privat). Dacă pasul lipsește, subsolul din aplicație arată ora vechiului import, în portocaliu după 24 de ore. Detaliile: `apps/destinatie/README.md`, „Board-urile citite”.
5. **Închiderea.** Commit și push; Trello și pașii lunii din Destinație la zi (D-109). Ordinea (D-126):
   a. **Bifele de la ultima ședință** (`dest facute --de-la <ultima ședință>`, sau din fișiere pe formatul de azi): pașii închiși din aplicație (`gata_la` scris de aplicație) → cardul lor pe Trello trece în Done; pașii cu `alex_facut` → owner-ul află că mingea e iar la el, iar cardul 👤 devine 🤖; rândurile bifate din `azi.json` fără pas → câte un lucru închis (gata), owner Alex, cu `gata_la` din rând și `sursa: "sedinta"`; un pas redeschis din aplicație al cărui card e în Done → cardul se întoarce.
   b. **Întârziatele:** fiecare lucru al lui Alex cu termenul trecut primește o soartă (checklistul de azi, termen nou cu motivul, renunțat, alt owner). După ședință, banda „Rămase din urmă” din ACUM e goală.
   c. `azi.json`, rescris: `sedinta` (numele agendei), rândurile cu `pas` doar dacă rândul *este* acel pas; `obiectiv` pe rând; `obiceiuri` cu momentele propuse de Suzy.
   d. Agenda în `sedinte/`.
    Un pas trecut pe gata primește și `gata_la` (ziua terminării): cea scrisă de aplicație în `azi.json` la bifă, altfel ziua în care ședința află că s-a făcut. În „Făcute”, pasul stă în săptămâna acelei zile (2026-12-06, `apps/destinatie/README.md`).

## Prima rulare
Prima rulare o pornim împreună, cu Alex de față: aplicația cere o dată acordul pentru Gmail, Calendar și Trello, iar Alex alege „Permite mereu” doar pentru citire și ciorne. Altfel rularea se oprește la primul acord (lecția din 24.11, emailul Laviniei).
