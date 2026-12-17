# Fișa fiecărei ședințe, în iCloud (D-138)

**Ce:** pentru fiecare întâlnire înregistrată în Wispr Flow care NU e sesiune de coaching (1:1 sau de grup), Tudor face un PDF și îl pune în iCloud, în folderul `Sedinte`.
**De ce:** Alex vrea să aibă la un loc, pe fiecare ședință, ce s-a spus, ce am înțeles noi, ce a rezultat și ce a făcut echipa cu ea. Alex: „Aș vrea să avem la fiecare ședință: transcriptul, concluziile tale, task-urile care au reieșit, de ce s-a ocupat echipa.”
**Cine:** Tudor, în ședința de dimineață (pasul 1b), după follow-up-ul din `follow-up-intalniri.md`. DRI: Tudor; backup: Elena.
**Când:** la prima ședință de după întâlnire.

## Ce NU intră
- Sesiunile de coaching 1:1 și de group coaching: au deja auditul MCC în `Coaching Tools/Analiză Sesiuni` (`audit-mcc.md`) și jurnalul de coaching.
- Întâlnirile partajate de alții în care Alex n-a fost prezent.
- O întâlnire care are deja fișa în `Sedinte` (deduplici după dată, oră și titlu).

## Forma
Numele fișierului: `AAAA-LL-ZZ HHMM Cu cine Tema.pdf` (ora Bucureștiului, fără diacritice în nume), de exemplu `2026-12-17 1012 Roxana Social media si branduri.pdf`.

Conținutul, în ordinea asta:
1. **Titlul și antetul:** cu cine, tema, ziua, ora (Bucureștiului), cât a durat.
2. **Pe scurt:** 3–4 propoziții, ce s-a întâmplat de fapt.
3. **Concluziile mele:** ce s-a lămurit, ce s-a decis, ce rămâne de confirmat (spus explicit), plus ce observ eu (energie, angajamente prea multe, legătura cu obiectivele și cu cele două proiecte mari din D-134).
4. **Ce am învățat:** lecțiile, tiparele, ce merită dus mai departe.
5. **Taskurile care au reieșit:** tabel cu Ce · Cine · Termen · Stare (cu numărul pasului din Destinație sau cardul de pe Planning).
6. **De ce s-a ocupat echipa:** ce au făcut agenții pornind de la întâlnire (commituri, drafturi, carduri, publicări), pe agent. Dacă încă nimic, spui ce urmează și cine.
7. **Transcriptul întreg**, la final, așa cum l-a dat Wispr. Unde e sigur cine e „Speaker N”, îi pui numele.

Stilul: română, cald și direct, fără liniuțe lungi, fără „·” între cuvinte. Brand BEMORE pe Lumină (D-107).

## Cum se face
1. Sursele stau privat, în `.claude/agent-memory-local/tudor/sedinte/AAAA-LL-ZZ-HHMM-<cine>/`: `rezumat.md` (punctele 1–6, cu titlul pe primul rând `# …`) și `transcript.txt` (transcriptul din `get_meeting` cu `view_transcript`, paginat până la final; dacă rezultatul a fost salvat într-un fișier tool-results, îl iei de acolo).
2. `node scripts/sedinta-pdf.mjs <rezumat.md> <transcript.txt> "~/Library/Mobile Documents/com~apple~CloudDocs/Sedinte/<nume>.pdf"`
3. Verifici că PDF-ul există și are diacriticele corecte. În agendă, la punctul 4, un rând cu numele fișierului.

## Confidențialitate
Fișa conține nume, clienți și transcriptul întreg: stă doar în iCloud și în `agent-memory-local`, niciodată în repo. În repo e doar scriptul (generic) și procesul ăsta.
