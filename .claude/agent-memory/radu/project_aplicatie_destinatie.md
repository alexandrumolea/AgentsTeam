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
