# Arii de responsabilitate (AoR)

> Inspirat din Mochary Method: fiecare arie are **un singur responsabil (DRI)** și un backup. Dacă o arie nu are DRI, nu o deține nimeni.
> **DRI pe document:** Tudor. Revizuit lunar, la review-ul echipei. Alex aprobă orice schimbare de DRI.

| Arie | DRI | Backup | Documente | Ritm | Cum știm că merge |
|---|---|---|---|---|---|
| Obiective și priorități de business (toate business-urile) | Tudor (propune), Alex (decide) | Elena | `docs/obiective.md` (de creat după răspunsurile lui Alex) | săptămânal | Alex știe oricând unde e fiecare business |
| Site-ul ca oglindă a business-ului | Radu | Maria | site + `content/` | săptămânal | ce se schimbă în business apare pe site în aceeași săptămână |
| Coordonare și raportare către Alex | Tudor | Elena | `team/tudor/rapoarte/` | săptămânal | scor de mulțumire 4+ |
| Panoul de taskuri și ritmurile echipei | Tudor | Elena | `docs/taskuri.md`, `docs/ritmuri.md` | zilnic | nimic blocat peste o săptămână fără motiv |
| Închiderea buclelor: tot ce spune Alex (D-112) | Tudor | Elena | aplicația Destinație (pași, Închise), Trello Planning până la trecere, `docs/idei.md` | în fiecare sesiune, verificat la review | nimic spus de Alex fără owner și stare; nimic deschis peste termen fără motiv |
| Lista de idei | Tudor | Radu | `docs/idei.md` | la fiecare idee, triere săptămânală | nicio idee fără DRI sau status |
| Decizii | Tudor | Elena | `docs/decizii.md` | la fiecare decizie | fiecare decizie are motiv și status |
| Componența echipei | Tudor (propune), Alex (decide) | Elena | `ECHIPA.md`, `team/*/scorecard.md` | lunar | niciun agent nefolosit o lună întreagă |
| Procesele documentate | Tudor | Elena | `docs/procese/` | când se schimbă ceva | procesul scris = procesul real |
| Arhitectura site-ului și modelul de conținut | Radu | Mike | `team/radu/documente/` | la cerere | orice intenție în cel mult 2 click-uri |
| Design și UX | Ioana | Radu | `team/ioana/documente/` | trimestrial (trenduri) | contrast AA, Alex aprobă din 2 iterații |
| Cod, build, deploy | Mike | Radu | `team/mike/documente/`, codul site-ului | la cerere | Lighthouse 90+, zero buguri după „gata” |
| Brand, voce și cuvinte cheie | Maria | Clara | `team/maria/documente/`, skill-ul `vocea-alex` | lunar (research) | Alex se recunoaște în texte |
| Lansări (Atelier): textele și coerența | Maria | Clara | `content/lansari/` (când există) | la fiecare lansare | lansarea apare în aceeași zi |
| Social media | Clara | Maria | `team/clara/documente/` | săptămânal | calendarul e respectat |
| Oportunități, speaking, strategia cărții | Victor | Maria | `team/victor/documente/` | lunar | oportunități calificate pe lună |
| Oportunitățile (coloana Opportunities din Trello „Planning”): scor și prioritate (D-100) | Tudor | Ana | `docs/procese/oportunitati.md`; detaliile doar pe Trello și în evidența privată a Anei | la fiecare card nou și la ședința de dimineață; Alex confirmă D la review | fiecare card are scor și pas următor; coloana e ordonată după scor |
| Oferte și relația comercială cu clienții | Ana | Tudor | `.claude/agent-memory-local/ana/` (privat), metoda în `.claude/skills/oferte/` | la fiecare cerere | timpul până la draft, oferte fără corecturi de fond |
| Produse digitale de learning (simulări, ateliere interactive, tool-uri) | Luca | Andrei | `privat/produse/`, `team/luca/documente/` | la fiecare produs | Alex aprobă planul din prima sau a doua iterație |
| Task-uri personale (programări la analize, medici, dentist; reînnoiri, documente, termene) | Suzy | Tudor | doar privat: `.claude/agent-memory-local/suzy/`, Trello „Health”, modulul Personal din Destinație | săptămânal și la fiecare programare | nicio programare deschisă fără pas următor cu dată |
| Sănătate personală (mișcare, nutriție, energie, somn) | Vlad | Simona | doar privat: `.claude/agent-memory-local/vlad/`, `.claude/agent-memory-local/simona/`, Trello „Health” | săptămânal, în sesiunea separată | Alex spune că planul încape în săptămâna lui |
| Calitatea sistemului și lecțiile | Elena | Tudor | `team/elena/documente/` | lunar (retro) | îmbunătățiri adoptate |
| Auditul MCC al sesiunilor de coaching (D-124) | Elena | Tudor | iCloud `Coaching Tools/Analiză Sesiuni/` (privat), `docs/procese/audit-mcc.md` | după fiecare sesiune, în ședința de dimineață | fiecare sesiune de coaching are auditul până la ședința următoare |
| Follow-up după întâlniri: Trello (Planning; Wise doar din întâlnirile cu Andreea) și remindere în calendar (D-124) | Tudor | Ana | `docs/procese/follow-up-intalniri.md` | în fiecare ședință | nicio întâlnire fără pașii ei pe Trello; niciun angajament al lui Alex fără reminder |
| Facturarea: emiterea facturilor către clienți (Alex, 2026-12-18: „Roxana emite facturile, nu e responsabilitatea mea.”) | Roxana | Ana | privat: `.claude/agent-memory-local/` (sume și clienți nu intră în git) | la fiecare livrare și la final de an | nicio factură nu apare ca task al lui Alex; Alex decide doar onorariul |
| Contractele și anexele cu clienții (D-143, Alex, 2026-12-18: „a preluat”) | Roxana | Ana | privat: `.claude/agent-memory-local/` | la fiecare client nou sau prelungire | niciun contract nu așteaptă după Alex, în afară de semnătură și de decizia de onorariu |
