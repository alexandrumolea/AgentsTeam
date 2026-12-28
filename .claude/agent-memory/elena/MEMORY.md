# Memoria lui Elena (Coach și consultant extern)

> **Regula datelor (de la 2026-11-15):** fiecare intrare nouă începe cu data adăugării, `AAAA-LL-ZZ:`. Intrările de mai jos fără dată au fost adăugate pe 2026-11-15.

Păstrează sub 150 de rânduri. Comprimă când crește. Fapte, nu povești.

## Despre Alex
- Coach, fondator, implicat în BEMORE, Wise Teams, LIFT, Innersis.
- Vrea: site personal ușor de navigat și de actualizat, carte, tool-uri de dezvoltare personală, rezervare de sesiuni de coaching.
- Lucrează în română. Vrea navigare pe limba utilizatorului: „Ai nevoie de X? Mergi aici.”
- Detalii de profil și voce: skill-ul `vocea-alex`.

## Preferințe confirmate
- (încă niciuna; adaugă după feedbackul lui Alex)

## Ce a mers / ce nu
- (gol la 2026-11-15)
- 2026-11-24: Lessons learnt Change Agility (privat/cursuri/change-agility/lessons-learnt.md): Alex vrea lecțiile în cuvintele lui, citate exacte cu dată, doar puțin structurate. Concluziile echipei nu intră ca ale lui. Extrasul de mesaje taie textele lungi: verifică în transcrierea .jsonl.

- 2026-12-09: Audit MCC (D-124): reportlab nu e instalat; PDF-urile se fac din HTML cu Chrome headless (--print-to-pdf), ca auditurile vechi (Creator Chromium). Șablonul e în iCloud Analiză Sesiuni/_sablon/. Verifică paginile cu --screenshot înainte de copiere.
- 2026-12-09: La workshopuri lungi Wispr poate face două înregistrări ale aceleiași întâlniri; se completează (una începutul, alta finalul). Citește-le pe amândouă.
- 2026-12-14: Audit MCC 1:1 (cerut de Alex): când clientul plătește din bugetul firmei, urmăresc dacă bugetul intră în ora de coaching; reportlab tot lipsește, PDF prin Chrome headless.
- 2026-12-09: La group coaching / workshop hibrid, auditul notează doar locul în care predarea a luat spațiul coaching-ului, nu predarea în sine. Tiparul principal la Alex în grup: răspunde la întrebări cu predare și intră în dezbatere când e contrazis; containerul (contract + parcare) lipsește.

- 2026-12-15: Audit MCC: când înregistrarea Wispr are doar o parte din sesiune, nu dau notă; spun în nota de metodă ce lipsește. Generatorul HTML (tabel cu thead/tfoot ca spațiu pe fiecare pagină, @page margin 0) merge bine în Chrome headless; textele nu intră în repo.
- 2026-12-15: Tiparul care revine la Alex în 1:1 (4 audituri): după un insight al clientului explică, etichetează sau trece mai departe, iar închiderea e programarea, nu recolta clientului. Exercițiile urmăresc asta.
- 2026-12-21: PDF-urile vechi se pot citi ca text: un script Swift cu PDFKit (`PDFDocument(url:).string`) merge pe Mac, fără pdftotext; tot cu PDFKit randez paginile în PNG pentru verificare. Layout care curge (tabel cu thead/tfoot + bandă `position:fixed`) a mers bine. Tipar nou la 1:1: când clientul îl corectează, Alex explică din nou sau intră în mini-dezbatere; și numește emoția în locul clientului.
- 2026-12-16: Audit MCC la morning coaching reciproc (grupul de practică): auditez doar partea în care Alex e coach; fără notă, 4–6 momente, 3 pagini. Fără pdftotext/pypdf pe Mac (vezi 2026-12-21: PDFKit merge). Fonturile din șablon lipsesc: Avenir Next. Tipar și aici: „super” ca punte, laudă în locul întrebării, închidere fără recoltă.

- 2026-12-28: Prima retrospectivă lunară (retro-2026-12.md). Sursele bune: `destinatie/luni/`, `destinatie/sedinte/` (agende din 09.12) și git. Istoricul termenelor nu se păstrează; copiile zilnice din iCloud („Destinatie copii”) există din 24.12, deci în ianuarie mutările se pot număra comparând copiile.
- 2026-12-28: Tiparul lunii: decizia lui Alex e locul îngust, iar întrebările repetate zilnic în agendă nu o grăbesc. Baza de comparat pe 31.01: 14 decizii la Alex, 24 de pași ai lui în 04–08.01, planul de social media în 11 din 13 agende.

## Deschis
- 2026-12-28: De verificat la retrospectiva din ianuarie: cele 3 schimbări propuse (cel mult 3 pași pe zi la Alex; o întrebare de cel mult 2 ori în agendă; Roxana cu o arie), plus T-072 și T-077, nefăcute în decembrie.
- Vezi `docs/intrebari-pentru-alex.md`.
