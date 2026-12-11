# Real Time Insights: fișa de curs, v5 (Solution Surfers)

> Ioana, 2026-12-11, pornind de la [v4](fisa-curs-v4.md) (păstrată neatinsă pentru comparație directă).
> Pagini de comparat:
> - **v5 (curent):** [index.html](index.html) → [v5-modulul-3.html](v5-modulul-3.html) · [v5-modulul-2.html](v5-modulul-2.html)
> - **v4 (anterior, neatins):** [v4-modulul-3.html](v4-modulul-3.html) · [v4-modulul-2.html](v4-modulul-2.html)
> Generator: `node gen-v5.mjs`. Căi relative, fără resurse externe, `color-scheme: only light`.

## Ce s-a schimbat față de v4
1. **Textele curățate pentru cursivitate** (în vocea lui Alex, fără bare oblice `/` și fără repetiții):
   - **Self Reflection:** titlu direct („Merită să construiești mai departe pe drumurile deja începute.”), întrebarea neschimbată, paragraful cursiv.
   - **Despre ce a fost modulul?:** formulările pentru Tetralema și instrumentul de conflict management (cu cele 4 perspective concise).
   - **Key Insights (1–8):** toate cele 8 insight-uri aduse la forma cursivă; pe Insight 2 păstrate marcajele `.ev.nu` (`„Te înțeleg perfect”`) și `.ev.da`.
   - **Badge-ul `? N întrebări` 1:1 cu cardurile:** pe Insight 1 afișează `? 3 întrebări` (legat direct de cele 3 carduri `Key Insight 1` din „Întrebările cu care plec”, în loc să numere dublu cele două `?` dintr-un singur card). Insight 3 = `? 2 întrebări`, Insight 8 = `? o întrebare`.
   - **Întrebările cu care plec (8 carduri):** actualizate cu noile formulări din Insight 1 și Insight 3.
2. **Finisaj vizual (`assets/curs-v5.css`, delta peste `curs-v4.css`):**
   - Butonul `LinkedIn →` din `.urmareste .btn` (și butonul `Citește modulul 3 →` de pe modulul 2) trec din negru plin în albastrul BEMORE `#2B44B8` cu text alb (contrast 8,0 : 1 AAA; hover `#22379B`, 10,0 : 1), consecvent cu butonul modulului curent selectat.
   - Butonul secundar `Instagram` (`.btn.ghost`) rămâne neatins.
   - Navigarea între `v5-modulul-3.html` și `v5-modulul-2.html` leagă corect paginile v5 între ele; `index.html` deschide `v5-modulul-3.html`.

## Rămâne ca în v4
Structura paginii, navigarea cu module ca butoane pe un rând, schema Tetralema, schema conflictului cu cele 4 perspective, ordinea cardurilor din „Întrebările cu care plec” și placeholder-ele marcate pentru Maria / Clara.
