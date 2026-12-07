---
name: oferte-sablon
description: Șablonul vizual de oferte v1/v2: regulile lui Alex (pagini pline, pachet bogat)
metadata:
  type: project
---

Adăugat: 2026-12-07 (mutat din MEMORY.md la compactare; datele intrărilor rămân)

- 2026-11-18: Oferte (D-073): șablonul `team/ioana/documente/oferta-sablon-v1.html`, 2 foi A4 (povestea / înțelegerea), Ana îl umple prin comentariile ANA. Brand implicit BEMORE LS, fundalul site-ului, lentila la final. Alex (v3b): fără „Pe scurt” în primul card și fără bandă neagră la total (acum sticlă deschisă cu margine Sora); v3d: materialele nu mai stau într-un card separat, ci în tabelul Investiția, ca rânduri „inclus · 0 EUR” sub rândul de care țin (Alex: „pachetul să pară cât mai bogat”); foaia 1 umplută cu componente mai mari la tipar, nu cu goluri.
- 2026-12-06: Oferte v2 (`oferta-sablon-v2.html`; v1 rămâne pentru ofertele vechi). Alex: „cam mult spațiu gol pe paginile din ofertă”. Regula: pagini PLINE, nu goale jos: litera 10.4 pt, foaia „plina” (strânsă) când are ≥4 blocuri, iar pe foile cu puțin conținut cardurile cresc (flex-grow, text la mijloc), nu golul de sub ultimul card. Piese: `.drum` (pași numerotați 2×2), `.variante` (formate cu preț alăturate). Generatorul Change Agility încearcă ARANJAMENTE în ordine și verifică numărul de pagini. Change Agility: cu costuri 3→2 pagini, fără costuri 2 pline.
