# Aplicația Destinație, v1: cum e construită (răspunsul la T-064)

> **Autor:** Mike. **Data:** 2026-12-03. **Status:** v1 construită, rulează local pe Mac-ul lui Alex. Nimic publicat.
> Codul: `apps/destinatie/` (doar date de exemplu fictive). Datele reale: `.claude/agent-memory-local/destinatie/` (privat, D-105).

## T-064: se poate? Da, în varianta cea mai simplă

| Întrebarea | Răspunsul |
|---|---|
| Poate o aplicație SwiftUI să citească un folder local de JSON din afara containerului ei? | Da, dacă nu e în sandbox. Aplicația e doar pentru Mac-ul lui Alex și nu merge în App Store, deci am scos sandbox-ul (`ENABLE_APP_SANDBOX = NO`). Citește direct `.claude/agent-memory-local/destinatie/`. |
| Se reîncarcă singură când agenții scriu în fișiere? | Da. Verifică discul la 1,5 s (data și mărimea fiecărui fișier). E mai simplu decât FSEvents pentru șase fișiere mici și prinde și scrierile atomice, și editările pe loc. Testat: am schimbat un pas pe disc și a apărut tăiat fără refresh. |
| Widget de desktop (App Group)? | Nu mai e nevoie: Alex a scos widget-ul din v1. Dacă revine, drumul simplu e o copie a datelor în containerul unui App Group, scrisă de aplicație la fiecare reîncărcare (widget-ul e mereu în sandbox). |

## Ce scrie fiecare

- **Agenții** (ședința de dimineață, Tudor, owner-ii pașilor) scriu JSON de mână. Formatul și pașii ședinței: `apps/destinatie/README.md`, secțiunea „Cum scrie ședința de dimineață în date”.
- **Aplicația** scrie doar trei lucruri: bifa de azi, răspunsul la un semnal și un câștig nou. Recitește fișierul de pe disc înainte să scrie.

## Ce n-am putut face exact ca în mock-up

- **Liquid Glass:** sticla de sistem stă pe bara de sus (comutatorul Destinație / Anul / Luna). Banda cu fraza folosește un material de sistem gros, iar semnalul lui Tudor stă pe alb 93 %, ca în rațiunea Ioanei („textul de pe sticlă stă pe 93 % alb”). Cu sticla transparentă, cardul semnalului ieșea gri.
- **Fonturile** (Sora, Inter Tight) vin în două subseturi (latin și latin-ext). Le-am legat prin lista de rezervă din CoreText, ca ă, ș, ț să rămână în același font.
- **Aplicația e doar în modul luminos**, ca mock-up-ul.

## Riscuri

- Fără istoric git pentru date (varianta B): backup doar prin Time Machine.
- Calea implicită presupune proiectul în `~/My Website`. Altfel: Fișier → Alege folderul de date.
