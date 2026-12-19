---
name: project-destinatie-acum
description: Tab-urile ACUM și Obiceiuri din aplicația Destinație (D-126, T-076): ce am propus, ce a cerut Alex pe parcurs, ce așteaptă decizie
metadata:
  type: project
---
Adăugat: 2026-12-08

- 2026-12-08: Spec `team/ioana/documente/destinatie-acum-v1.md` (fără date reale); logica e la Radu (`team/radu/documente/destinatie-acum-v1.md`). Planșe private + gen.mjs în `agent-memory-local/tudor/aplicatie-destinatie/acum-v1/`.
- 2026-12-08: Alex a cerut pe parcurs: toți pașii lunii (nu doar ai lui), cu filtre pe agent, departament, dată, categorie; apoi filtrul rapid „Azi, din ședință”. Lista arată owner-ul pe fiecare rând (avatar în culoarea departamentului).
- 2026-12-08: Recomandările mele: celebrarea A „În vas” (picătura zboară în vas, valul crește, ~1,4 s); forma progresului A „Vasul” (iconița aleasă de el), umplut pe ARIE, 3 straturi pro/pers/adm. Rândurile echipei fără bifă; bifa doar în listă, ședința are insigne cu numărul rândului.
- 2026-12-08: Obiceiuri: metrica „N din 7 zile” + „de la început” (nu scade); seria doar de la 3, iartă o zi; fără roșu. Definițiile lui „făcut” sunt ale mele, de confirmat.
- 2026-12-08: Review Drop / „+1 săpt” (T-079, construit de Mike): Drop rămâne NEUTRU, fără roșu (reversibil cu Anulează/⌘Z; roșul nu e BEMORE și trage ochiul spre acțiunea greșită). Capcane găsite: opacitatea 0.7 a benzii „Rămase din urmă” coboară și butoanele (muted ajunge la 3,9:1, sub AA); toast-ul centrat jos poate acoperi rândul mutat (scrollTo la y 0.6); gradientul alb lasă fragmente de literă vizibile dacă e scurt.
- 2026-12-18: Pagina nouă „Unul câte unul” (tinder-ul pașilor, cerut de Alex 18.12): spec `team/ioana/documente/destinatie-unul-cate-unul-v1.md`. Un card pe masă + pachetul în spate; Decizie = `C.portocaliu` (text `C.text`, niciodată alb: 2,4:1), De făcut = `C.pro`; „De ce contează” = chip-uri O1–O5 + 3 bare cu cuvânt; „nu se mai leagă” = bandă punctată, Renunț devine butonul plin, fără roșu; timer care CREȘTE cu bloc de 25 min; Gata = picătura în vasul mic din antet. Fără planșe încă; logica la Radu (numele lui câștigă).
- 2026-12-18: Review „Timp” (istoricul timpului, construit de Mike): coerent cu spec-ul și cu D-107; blocante mici: sumele din subtitlu trebuie să dea totalul (pașii lăsați/fără categorie intră undeva vizibil) și niciun ID intern pe ecran („x99”). Lecție: la orice vedere cu totaluri, adun eu cifrele din captură înainte de verdict.
- Așteaptă de la Alex: ACUM ca ⌘1/start?, celebrare A/B/C, formă A/B/C, definițiile obiceiurilor, Coșul pe „Toți” (eu) sau „Tu” (Radu).

**Why:** Alex: „nu mă ajută perfect să mă organizez”; vrea ordinea logică, bifa cu celebrare și sentimentul de progres.
**How to apply:** la următoarea rundă pornesc din gen.mjs (date live: rândurile din azi.json au id propriu a0…); verific cu Mike că umplerea pe arie și filtrele comune listă/Coș intră în build. Legat de [[project-destinatie-v3]], [[project-destinatie-istoric]].
- 2026-12-19: Pagina „Viziunea și obiectivele” (Alex își revizuiește obiectivele „de la zero”): spec + schiță în `team/ioana/documente/destinatie-obiective-2026-12/` (#gol / #patru / #sase). Recomand să ÎNLOCUIASCĂ ⌘3; ecranul vechi (inele, R1–P4, semnalul) pe ⇧⌘3 până decide Alex. Concept: „fereastra de lumină”, luminile din Fundal (cer, piersică, lavandă) devin câte o lumină pe propoziție; „Fac” în C.pro e structura lui Alex. Obiectivele = carduri albe solide fără stare; 0 obiective = viziunea singură + o linie liniștită. Lecție: blocurile de text mari le fac cu înălțime din conținut, nu fixă (la 0 și 6 obiective textul a ieșit din fereastră în prima randare). Risc semnalat: id-urile O1… noi vs. legăturile O1–O5 vechi de pe pași.
