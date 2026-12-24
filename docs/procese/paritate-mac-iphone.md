# Paritatea Mac / iPhone în aplicația Destinație

> Alex, 2026-12-24 (D-145, D-147): „tot ceea ce noi dezvoltăm, când vom modifica ulterior, să modificăm și aplicația de mobil și cea de desktop în paralel ca funcționalități.” Owner: Mike (construcție) și Ioana (design). Planul: `team/radu/documente/destinatie-v4-firebase.md`.

Destinația e o singură aplicație, cu două ținte (macOS și iOS) și un pachet comun, `DestinatieKit`.

1. **O specificație, două ecrane.** Orice funcționalitate nouă sau schimbată are o singură specificație, cu o secțiune „Pe Mac” și una „Pe iPhone”. Ioana desenează ambele așezări în același document.
2. **Logica stă o singură dată, în Kit.** Nicio regulă (ordine, filtru, calcul) nu se scrie într-un ecran. Dacă o regulă există și în `reguli.mjs`, testul de paritate o compară cu Kit-ul.
3. **Livrat înseamnă livrat pe amândouă.** Mike nu raportează „gata” până nu merge pe Mac și pe iPhone: ambele ținte se compilează, testele trec, iar Ioana confirmă câte o captură pe fiecare (Mac din `--captura`, iPhone din Simulator).
4. **Excepțiile se scriu, nu se presupun.** Dacă ceva n-are sens pe una dintre platforme, intră în lista „doar pe Mac” sau „doar pe iPhone” din `apps/destinatie/paritate.md`, cu motivul, iar Alex dă „da”. Ce lipsește încă pe telefon stă tot acolo; lista nu are voie să crească.
5. **Testele de paritate se extind.** Comparația `reguli.mjs` ↔ aplicație (`--acum-cifre`, `--pachet-cifre`, `--facute-cifre` și celelalte) rulează pe programul `destinatie-cifre` din Kit, deci acoperă ambele ținte. Testele regulilor de acces Firestore rulează pe emulator, la fiecare livrare.

**Când intră în vigoare:** de la pasul 5 din plan (DestinatieKit, 04–12.01.2027). Până atunci, orice schimbare în aplicația de Mac se scrie din start cu secțiunea „Pe iPhone” în specificație.

**Setul 1 pe telefon** (Alex, 24.12): Ședința de dimineață, Focus mode, Obiceiuri, Destinație. Restul (lista Acum, Personal, Echipa, Anul) stă în `apps/destinatie/paritate.md` ca „încă doar pe Mac”.
