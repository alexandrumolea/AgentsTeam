# Research: curs despre ownership, sistem și agenți (rezumat public)

2026-12-06 · Irina · Rezumat fără date private. Versiunea completă, cu toate sursele, piesele și limitele, stă în repo-ul privat al cursului (`research.md`, lângă viziunea lui Andrei).

**Cererea lui Alex (2026-12-06):** un curs despre ownership care să includă systemic thinking / orchestrating, process auditing și agentic working.

**Etichete:** [Studiu] cercetare publicată · [Date] sondaj sau date de industrie · [Practică] metodă de practician · [Opinie] interpretare, de discutat.

## 1. Numele skill-ului de „process auditing”
Gestul descris de Alex are două mișcări: **să vezi** procesul (process mapping) și **să-l simplifici** (întâi elimini, apoi combini, reordonezi, simplifici: ECRS). A treia, mai matură, e **să-i întrebi ipotezele** (double-loop learning, Argyris 1977).

| Nume propus | Ce înseamnă | De unde vine | În titlu |
|---|---|---|---|
| **Workflow redesign** (recomandat) | Regândești fluxul de lucru înainte să pui AI sau agenți în el | Hammer, HBR 1990 ([PDF](https://folk.idi.ntnu.no/thomasos/paper/hammer_reengineering.pdf)); McKinsey State of AI 2025–2026 ([McKinsey](https://www.mckinsey.com/capabilities/quantumblack/our-insights/the-state-of-ai)) | „Simplifică înainte să accelerezi” |
| **Process ownership** | Cine răspunde de un proces cap-coadă, cu dreptul să-l schimbe | Hammer, *Beyond Reengineering*, 1996 ([MIT OCW, PDF](https://ocw.mit.edu/courses/15-769-operations-strategy-spring-2003/ac3eaddb611f3d3789c8707c36bb2050_methodology.pdf)) | „De la task owner la process owner” |
| **Continuous improvement (Kaizen)** | Îmbunătățire constantă, în pași mici, de către cei din proces | Toyota, mișcarea calității; VSM: Rother & Shook 1999 ([LEI](https://www.lean.org/learningToSee)) | Cunoscut în RO, dar industrial |

Nu recomand pentru titlu: *value stream mapping* (tehnic), *process debt* (nișă software: Martini et al. 2020, 2025, [Chalmers](https://research.chalmers.se/en/publication/546226)), *process thinking* (vag). Cât de cunoscute sunt în România și pe LinkedIn: estimare [Opinie], fără date de volum.

## 2. Cele trei idei cele mai puternice
1. **Agenții fac ownership-ul mai ușor de pierdut, nu mai puțin necesar.** [Studiu] Cine deleagă unei mașini scapă mai ușor de vină (Feier et al. 2022, [PMC](https://pmc.ncbi.nlm.nih.gov/articles/PMC8979930/)); obiectivele vagi date unui AI cresc necinstea, iar mașinile execută mai des (Köbis et al., *Nature* 2025, [Max Planck](https://www.mpib-berlin.mpg.de/press-releases/delegation)); vina cade pe omul cel mai apropiat (Elish 2019, [DOAJ](https://doaj.org/article/97ff6743ea7a44a5ade2a04fd2c57a3c)); oamenii nu simt textul scris de AI ca al lor (Draxler et al. 2024, [arXiv](https://arxiv.org/abs/2303.03283)).
2. **Simplifici înainte să accelerezi.** [Studiu] Oamenii ratează sistematic soluțiile care scot ceva, dar le găsesc când sunt întrebați explicit (Adams et al., *Nature* 2021, [Nature](https://www.nature.com/articles/s41586-021-03380-y)). [Date] Companiile cu rezultate din AI redesenează fluxurile în loc să lipească AI pe cele vechi (McKinsey 2025–2026). [Studiu] Sub presiune, muncim mai mult în loc să reparăm procesul (Repenning & Sterman 2001, [CMR](https://cmr.berkeley.edu/2001/08/43-4-nobody-ever-gets-credit-for-fixing-problems-that-never-happened-creating-and-sustaining-process-improvement)).
3. **„E pe mine” și „e în sistem”, amândouă.** [Practică] Extreme Ownership (Willink & Babin 2015) spune că liderul își asumă tot; Deming spune că cele mai multe probleme vin din sistem ([Deming Institute](https://deming.org/lessons-from-the-red-bead-experiment-with-dr-deming)). [Studiu] Nu vedem cum deciziile noastre se întorc la noi prin sistem (Sterman 1989, Beer Game, [DOI](https://doi.org/10.1287/mnsc.35.3.321)). Ownership-ul matur: îmi asum rezultatul, iar asumarea înseamnă să repar sistemul, nu să caut vinovatul.

## 3. Agentic working: ce știm (2025–2026)
- [Date] Inginerii unei firme de AI folosesc AI în ~59% din muncă, dar pot delega complet doar 0–20%; deleagă ce e ușor de verificat; „paradoxul supravegherii” (Anthropic, dec. 2025, [link](https://www.anthropic.com/research/how-ai-is-transforming-work-at-anthropic)).
- [Studiu] Om + AI e în medie mai slab decât cel mai bun dintre cei doi singuri, mai ales la decizii (Vaccaro et al., *Nature Human Behaviour* 2024, [PMC](https://pmc.ncbi.nlm.nih.gov/articles/PMC11659167/)).
- [Studiu] Supravegherea umană e grea: ironiile automatizării (Bainbridge 1983, [PDF](https://gwern.net/doc/sociology/technology/1983-bainbridge.pdf)), automation bias (Parasuraman & Manzey 2010, [PubMed](https://pubmed.ncbi.nlm.nih.gov/21077562/)), politicile de „human oversight” promit mai mult decât pot oamenii (Green 2022, [arXiv](https://arxiv.org/abs/2109.05067)).
- [Studiu] Senzația de viteză poate minți: dezvoltatori cu 19% mai lenți cu AI, deși se credeau mai rapizi (METR 2025, [arXiv](https://arxiv.org/abs/2507.09089)).
- [Date] Orchestrarea ca rol: „agent boss” (Microsoft WTI 2025, [link](https://www.microsoft.com/en-us/worklab/work-trend-index/2025-the-year-the-frontier-firm-is-born)); peste 40% din proiectele de agentic AI anulate până în 2027, prognoză (Gartner, iun. 2025, [link](https://www.gartner.com/en/newsroom/press-releases/2025-06-25-gartner-predicts-over-40-percent-of-agentic-ai-projects-will-be-canceled-by-end-of-2027)). [Opinie] Discursul despre „manager orchestrator” vine mai ales de la consultanți și furnizori.

## 4. Piața, pe scurt
Afară: ownership și accountability (Echelon Front, CCL, Simon Sinek) și agentic AI pentru lideri (MIT Sloan, Kellogg, Berkeley, St. Gallen, Cambridge Judge) se vând separat. În România: AI pentru productivitate (unelte) și Lean/Kaizen (operațiuni). N-am găsit un curs care să le lege prin ownership (căutare limitată). [Opinie] Unghiul: ownership-ul ca rădăcină, practicianul care chiar conduce agenți, simplificarea înaintea automatizării, partea umană a delegării.

## 5. Piese candidate (titlu · tip · sursa)
1. „E pe mine” sau „e în sistem”? · knowledge bite · Willink & Babin; Deming
2. Ce scoatem? (ECRS în perechi) · exercițiu · Adams et al. 2021
3. Harta unui proces pe care l-ai gândit tu · exercițiu · process mapping; Argyris
4. Capcana pompierului · knowledge bite · Repenning & Sterman 2001
5. Iceberg-ul unei probleme care se repetă · exercițiu · iceberg (autor incert); Sterman 1989
6. Unde intervii: la cifre sau la reguli? · knowledge bite · Meadows 1999
7. Ascunși în spatele mașinii · knowledge bite · Feier 2022; Köbis 2025; Elish 2019
8. Ce deleg, ce păstrez · exercițiu · Anthropic 2025; Vaccaro 2024
9. Brief-ul care te ține owner · challenge · Köbis 2025; Buçinca 2021
10. Paradoxul supravegherii · knowledge bite · Bainbridge 1983; Anthropic 2025
11. O echipă de agenți, din interior · experience · practica trainerului
12. After-action review pe ziua de azi · exercițiu · Tannenbaum & Cerasoli 2013
