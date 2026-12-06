---
name: project-destinatie-v3
description: Mock-up v3 al aplicației Destinație fără Trello (I-033, D-106): unde suntem, ideile, planurile echipelor; A recomandat, aștept alegerea lui Alex
metadata:
  type: project
---
Adăugat: 2026-12-04

2026-12-04: Mock-up-ul e PRIVAT, în `.claude/agent-memory-local/tudor/aplicatie-destinatie/v3-fara-trello/` (mockup-v3.html + 7 PNG). A1 Destinația cu panoul „Unde suntem” în dreapta (te așteaptă / blocate / în mișcare / gata) + 3 carduri (Ideile tale, Nimic pierdut, În afara drumului); A2 planul fiecărei echipe pe rânduri (rezultatul lunii + R + pași + ce îi trebuie/ce dă). B1 fraza mare + o bandă cu 5 numere; B2 benzi echipe × săptămâni, cu banda „Mingea e la tine” și fire. Comune: panoul Idei (⌘I), fișa, ⌘N + „Nimic pierdut”, panoul Închise (⌘J, D-111: gata / renunțat / înlocuit, cu data și motivul; la review: perioada + matricea echipe × repere + lista). Am recomandat A.

**Why:** Alex (04.12): „încă am impresia că ne scapă chestii”; vrea să vadă unde suntem, ideile lui cu stare și planul fiecărei echipe, orchestrat cu Tudor.

**How to apply:** Fapte de ținut minte: 22 din 41 de pași ai lunii sunt ai lui Alex, deci un „plan al echipelor” fără el lasă jumătate din lună pe dinafară. Ambele blocaje reale pornesc de la un răspuns al lui Alex. Ideile „nouă” (19 din 33) stau de până la 3 săptămâni: Tudor scoate în față cea mai veche. Ce am propus la model: `depinde_de`, `echipe{}` în luna, `sursa` pe idei, „blocat” calculat. Firele pe hartă: pe culoare libere, în unghi drept, nu curbe peste carduri. Vezi [[project-destinatie-v2]] (memoria din MEMORY.md, 2026-12-03).

2026-12-04: Capcană: o clasă scurtă de stare (`.x`) a moștenit stilul butonului de închidere (absolut, sus-dreapta). Numele claselor mici trebuie verificate față de componentele existente.
2026-12-04: Alex a aprobat planul lui Radu: Trello dispare din prima luni din ianuarie (04.01.2027).

2026-12-04: Fișa agentului (cererea lui Alex: „rolurile, lecțiile, memoria, acțiunile fiecărui agent”): panou ca „Închise”, 5 grupuri (antet cu 4 cifre, Rol, Acțiuni deschise+făcute, Lecții, Memorie), fără dubluri între lecții și memorie. Spec: team/ioana/documente/destinatie-fisa-agentului-v1.md; planșe D1–D3 + parse.mjs în v3-fara-trello/. LECȚIE: memoriile agenților au formate foarte diferite (Ana doar lecții, Daria aproape doar fapte, „Ce a mers / ce nu” amestecă). Clasificarea urmează secțiunea scrisă de agent + marcajele LECȚIE/FEEDBACK/REGULĂ; corectura se face în memorie (T-072, Elena), nu în aplicație. Când specific un parser pentru Mike, îl scriu și îl rulez pe toată echipa: cifrele de control intră în spec.

2026-12-06: Departamentele (cererea lui Alex: obiectivul, planul și action planul pentru cele 5 departamente). Spec: team/ioana/documente/destinatie-departamente-v1.md. Decis: a doua față a ecranului Echipa („Oamenii” / „Departamentele”, ⌘5), nu tab nou; aceleași 5 coloane și culori ca șina, culoarea legată de id; benzi aliniate (Cine, Obiectivul, Luna curentă cu semnul „acum”, Apoi, Action plan), ca primul ecran să arate toate obiectivele și toate lunile curente. „De confirmat” = punctat, ca „de definit”, fără portocaliu/roșu. Action plan: până la 8 toți, peste 8 primii 6 + „încă N”. Aștept reacția lui Alex după build.
2026-12-06: Adăugare (Alex: „să văd task-urile done în luna respectivă… click și lista”): §8 în aceeași spec. Rândul-buton „✓ 7 făcute în decembrie ›” în banda Luna curentă, care deschide un panou în dreapta (ca fișa, 600 pt) cu ‹ › pe luni; fața rămâne pe luna curentă. Lista: CardFacut pe săptămâni, data exactă din gata_la, altfel „≈ termen”; renunțate/înlocuite strânse sub „2 închise altfel ›”. Mike construia deja v1 (DepartamenteView.swift) când a venit adăugarea.
