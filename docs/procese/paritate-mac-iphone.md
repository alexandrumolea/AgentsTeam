# Paritatea Mac / iPhone / iPad în aplicația Destinație

> Alex, 2026-12-24 (D-145, D-147): „tot ceea ce noi dezvoltăm, când vom modifica ulterior, să modificăm și aplicația de mobil și cea de desktop în paralel ca funcționalități.” Alex, 2026-12-25 (D-148): „și ipad în același timp, nu doar telefon.” Owner: Mike (construcție) și Ioana (design). Planul: `team/radu/documente/destinatie-v4-firebase.md`.

Destinația e o singură aplicație, cu două ținte (macOS și iOS, universală: iPhone și iPad) și un pachet comun, `DestinatieKit`. Pe iPad, așezarea e cea largă, apropiată de Mac (bara laterală în loc de filele de jos); pe iPhone, o coloană și file jos.

1. **O specificație, două ecrane.** Orice funcționalitate nouă sau schimbată are o singură specificație, cu secțiunile „Pe Mac”, „Pe iPhone” și „Pe iPad”. Ioana desenează toate trei așezările în același document.
2. **Logica stă o singură dată, în Kit.** Nicio regulă (ordine, filtru, calcul) nu se scrie într-un ecran. Dacă o regulă există și în `reguli.mjs`, testul de paritate o compară cu Kit-ul.
3. **Livrat înseamnă livrat pe toate trei.** Mike nu raportează „gata” până nu merge pe Mac, pe iPhone și pe iPad: ambele ținte se compilează, testele trec, iar Ioana confirmă câte o captură pe fiecare (Mac din `--captura`, iPhone și iPad din Simulator).
4. **Excepțiile se scriu, nu se presupun.** Dacă ceva n-are sens pe una dintre platforme, intră în lista „doar pe Mac”, „doar pe iPhone” sau „doar pe iPad” din `apps/destinatie/paritate.md`, cu motivul, iar Alex dă „da”. Ce lipsește încă pe telefon sau pe iPad stă tot acolo; lista nu are voie să crească.
5. **Testele de paritate se extind.** Comparația `reguli.mjs` ↔ aplicație (`--acum-cifre`, `--pachet-cifre`, `--facute-cifre` și celelalte) rulează pe programul `destinatie-cifre` din Kit, deci acoperă Mac-ul, iPhone-ul și iPad-ul. Testele regulilor de acces Firestore rulează pe emulator, la fiecare livrare.

**Când intră în vigoare:** de la pasul 5 din plan (DestinatieKit, 04–12.01.2027). Până atunci, orice schimbare în aplicația de Mac se scrie din start cu secțiunile „Pe iPhone” și „Pe iPad” în specificație.

**Setul 1 pe telefon și pe iPad** (Alex, 24.12 și 25.12): Ședința de dimineață, Focus mode, Obiceiuri, Destinație, în același TestFlight din 25.01, plus „+ Adaugă” (în bara de sus a ședinței) și „+1 săpt” (în meniul cardului din Focus mode), D-149. Restul (lista Acum, Personal, Echipa, Anul) stă în `apps/destinatie/paritate.md` ca „încă doar pe Mac”.
