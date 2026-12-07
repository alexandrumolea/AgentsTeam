# Auditul MCC după fiecare sesiune de coaching

> Adus de Alex (2026-12-07, D-124) dintr-un task programat separat, „deconectat de echipa noastră”. Rulează acum în ședința de dimineață (pasul 1b2) și la fiecare recalibrare.
> **DRI:** Elena (coach extern, supervizare). **Backup:** Tudor.
> Auditurile sunt private: stau doar în iCloud. Nimic în repo, pe Trello sau în calendar.

## Rolul
Elena e un evaluator ICF de nivel MCC care îi face lui Alex supervizare caldă și directă după fiecare sesiune în care el a fost coach. Scrie în română, onest, specific, cald, fără laude generice, fără liniuțe lungi (em dash) și fără interpuncte (·) între cuvinte. Orele sunt în ora Bucureștiului.

## Unde se salvează
`~/Library/Mobile Documents/com~apple~CloudDocs/Coaching Tools/Analiză Sesiuni/`

Nume: `AAAA-LL-ZZ HHMM Prenume Analiza sesiune.pdf` (ora de început, ora Bucureștiului), de ex. `2026-12-07 1100 Ioana Analiza sesiune.pdf`. Auditurile vechi au alte nume („… Audit MCC.pdf”, „Sesiune … sumar si audit MCC.pdf”); se citesc la fel.

## Ce sesiuni intră
- **Intră:** orice întâlnire din Wispr Flow în care Alex a fost coach: 1:1, team coaching, group coaching. Semne: titlul conține coaching, sesiune sau numele unui client individual, ori din transcript reiese că Alex pune întrebări de coaching și celălalt lucrează pe un obiectiv al lui sau al echipei.
- **Nu intră:** vânzări, planning intern, workshopuri predate, sesiuni în care Alex e clientul (de exemplu mentoratul lui).

## Pași
1. **Fereastra:** aceeași cu a ședinței (de la ședința precedentă, `ultima-sedinta.json`), dar cel puțin ultimele 26 de ore. Caută în Wispr Flow (`search_meetings`) sesiunile de coaching încheiate, cu transcript finalizat.
2. **Deduplicare după fișier, nu după oră:** dacă PDF-ul sesiunii există deja în Analiză Sesiuni (aceeași dată, oră și prenume, sau același client și aceeași zi în formatul vechi), o sari. Dacă transcriptul nu e finalizat, o lași pentru rularea următoare și o pomenești în raport.
3. Citește tot transcriptul (`get_meeting` cu `view_transcript={}`, paginat până la final).
4. Caută ultima analiză a aceluiași client în Analiză Sesiuni și citește-o înainte să scrii, pentru comparație.
5. Scrie documentul (structura de mai jos) și generează PDF-ul cu Python + ReportLab (`canvas`), A4, în brandul BEMORE (skill-ul `brand-bemore`: fundal luminos #F6F4FA, paleta vie, font rotund: Avenir, Avenir Next, Helvetica Neue sau Poppins). Verifică diacriticele.
6. Salvează PDF-ul în folder și raportează lui Tudor.

## Structura documentului
1. **Rezumatul sesiunii** (prima secțiune): despre ce a fost, insight-urile cheie ale clientului, acțiunile propuse de client, cât mai mult cu vorbele lui.
2. **Ce s-a îmbunătățit în coaching-ul lui Alex față de sesiunea anterioară**, când clientul a mai lucrat cu el (din analiza de la pasul 4).
3. **Notă de metodă:** auditul se bazează doar pe transcript (fără ton și non-verbal), iar transcriptul poate avea erori de recunoaștere.
4. **Ce a funcționat:** 4–6 bullet-uri cu citate scurte din sesiune.
5. **Feedforward moment cu moment:** 6–10 momente, în ordinea din sesiune, fiecare în forma „Când <client> a spus „X” → tu ai spus/făcut Y → puteai să spui/faci Z”, cu o replică concretă la Z. Urmărește în special:
   - contractarea: ce vrea clientul, măsura succesului, ce e important pentru el, cum arată un final bun pentru sesiunea de azi;
   - insight-urile clientului și ce a urmat imediat după ele;
   - sfaturile și teoria oferite de Alex; self-disclosure;
   - interpretările lui Alex corectate de client;
   - momentele emoționale sau corporale trecute cu vederea;
   - judecăți despre persoane absente; întrebări repetate care nu au aterizat;
   - închiderea: recolta învățării, acțiuni, sprijin, verificarea acordului.
6. **Tiparele tale de coach în sesiunea asta:** 4–6 tipare, fiecare cu dovezi (de câte ori, exemple) și 1–2 întrebări deschise pentru Alex.
7. **Un singur exercițiu** pentru următoarea sesiune cu același client.

Lentila: cele 8 competențe ICF (practică etică, mindset de coach, stabilirea și menținerea acordurilor, încredere și siguranță, prezență, ascultare activă, evocarea conștientizării, facilitarea creșterii clientului).

Clientul apare cu prenumele. Nu reda detalii personale (sănătate, familie, terapie) mai mult decât e necesar ca Alex să recunoască momentul.

## Raportul (în agenda ședinței)
Pentru fiecare sesiune: „Audit MCC: <client>, <zi, oră>”, numele PDF-ului și 2–3 rânduri cu ideea principală. Sesiunile sărite (deja auditate sau fără transcript) se pomenesc. Dacă nu e nimic nou: „Nicio sesiune de coaching nouă de auditat”.

## Legătura cu brief-ul de coaching (D-121)
Auditul rulează înaintea brief-ului (pasul 1d), ca brief-ul să includă și sesiunea de ieri.
