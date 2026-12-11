---
name: real-time-insights
description: I-036 Ce învăț → Real Time Insights: v1, alegerea lui Alex, v2 și prima pagină
metadata:
  type: project
---

Adăugat: 2026-12-07 (mutat din MEMORY.md la compactare; datele intrărilor rămân)

- 2026-12-07: „Ce învăț” (I-036) v1: A Firul / B Raftul (recomandat de mine) / C Busola. ALEGEREA LUI ALEX: Firul, cu culorile, etichetele și filtrele Busolei (tip + subiecte), coperta și autorul în dreapta la cărți; pagina se numește acum **Real Time Insights**, cu intenția lui sub titlu („Să te ghideze prin resursele de învățare disponibile. Să te ajute să trăiești mai puțin FOMO…”). LECȚIE: Alex a ales din două direcții elementele care i-au plăcut, nu varianta mea recomandată; în v-uri cu variante, notez ce piese se pot combina.
- 2026-12-07: v2 = `ce-invat/mockup-v2.html` + `.md` (câmpuri finale, copertele: poză în Drive → WebP 400×600 local, fără hotlink, rezervă desenată) + `homepage-v2.html` (prima pagină reală din site/dist + A capsula „Acum citesc” deasupra misiunii, recomandată / B al 5-lea drum cu panou). Aștept alegerea. Tehnică: prima pagină reală o capturez fără server prin Fetch.requestPaused din site/dist (scratchpad ci/shoot.mjs); WebGL merge headless. Capcane: legend într-un fieldset flex nu stă deasupra (pune chipurile într-un div); variabilele temei (--c1) lipsesc în popover dacă nu pui clasa temei și pe fișă (color-mix invalid → alb). Capcane: cratima din „ți-l”/„le-a numit-o” rupe rândul (nowrap pe toată expresia); un rând care derulează să pornească de la capăt pe telefon = `direction:rtl` pe container + `direction:ltr;width:max-content` pe conținut; Mac-ul e în mod întunecat, deci orice captură headless e deja test de dark mode (verifică `matchMedia`).
- 2026-12-11: Fișa de CURS (Solution Surfers, modulul 3, prima cu Self Reflection): `ce-invat/curs-solution-surfers/` (gen.mjs, 3 HTML, fisa-curs-v1.md, capturi). A Reflecția întâi / B Caietul (recomandat: 2 coloane, reflecția sticky, pachetul „Ia întrebările cu tine” = viitorul carousel) / C Harta pliată. Module: recomand o intrare pe modul legată cu `serie` (adresă și aprobare stabile). Aștept alegerea. Tehnic: mock-up pe copia site.css a lui Mike + curs.css; capcane: site.css are clase globale `.lead`, `.st` (nowrap) → prefixează; carduri cu `vw` în scroller lărgesc viewport-ul mobil emulat (folosește % din flex).
