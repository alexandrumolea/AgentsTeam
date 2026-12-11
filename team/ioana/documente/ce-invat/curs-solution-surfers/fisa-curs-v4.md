# Real Time Insights: fișa de curs, v4 (Solution Surfers)

> Ioana, 2026-12-11, după răspunsul lui Alex pe [v3](fisa-curs-v3.md). Pagini: [index.html](index.html) (deschide v4), [v4-modulul-3.html](v4-modulul-3.html), [v4-modulul-2.html](v4-modulul-2.html). Generator: `node gen-v4.mjs`. v1–v3 au rămas neatinse. Căi relative, fără resurse externe.

## Ce a cerut Alex
- Navigarea: „Este mai clar, dar mai complicat. Voiam ceva simplu. Să arate a butoane. Cercurile nu sugerează butoane.”
- O schemă pentru instrumentul de conflict, „cu mențiunea că trebuie să fie puse elementele ușor diferit, să se vadă că există o persoană din exteriorul sistemului care poate fi, apropo, un expert în domeniu, un înțelept.”

## 1. Modulele ca butoane
- Un singur rând, cu trei butoane obișnuite (dreptunghiuri rotunjite, 44 px, 16 px): „Modulul 2 · oct 2026”, „Modulul 3 · dec 2026”, „Modulul 4 · feb 2027”. Fără cercuri, fără buton dedesubt, fără etichete în plus.
- **Apăsabil:** alb, contur și umbră mică (arată a buton); la hover, conturul devine albastru.
- **Curent:** plin, închis.
- **Viitor:** punctat, gri, nu se apasă.
- Între ele, o linie fină păstrează ideea de timeline: plină până la modulul curent, punctată spre cel viitor.
- **Pe telefon:** cele trei butoane încap pe un rând („Modulul 2 / 3 / 4”, fără dată și fără linii). Dacă un ecran e mai îngust, rândul derulează orizontal și modulul curent rămâne în vedere.

## 2. Schema conflictului
- Stă în „Despre ce a fost modulul?”, imediat sub Tetralema, în aceeași familie vizuală: card lavandă, contur punctat, etichete-pastilă albe cu contur albastru.
- **Granița sistemului** e un cerc punctat, cu eticheta „sistemul vostru”. Înăuntru:
  - „tu”, pastila plină, punctul de plecare;
  - „persoana în conflict”, legată de „tu” printr-o linie portocalie scurtă (tensiunea);
  - „cineva din sistem”.
- **În afara graniței**, jos în dreapta: „din exterior”, cu contur portocaliu, și dedesubt, cursiv, „un expert în domeniu, un înțelept”. Poziția și culoarea diferită spun că perspectiva vine din afară.
- **Textul lui Alex, neschimbat, din sursa actualizată:** „Un instrument pentru conflict management: pentru orice conflict, există cel puțin patru perspective din care poți investiga lucrurile:”, urmat de cele 4 perspective, ca listă.
- Celelalte instrumente rămân etichete sub cele două scheme: team coaching, coaching sistemic, practică. Ordinea din text e ușor schimbată (team coaching trece sub schemă), ca cele două scheme să stea împreună.
- Pe telefon, schema stă deasupra textului, la 88 % (etichetele, ~14 px).

## Rămân ca în v3
Insight-ul 8 și cardul în două limbi, „Întrebările cu care plec”, golul modulului 2 (cu „Citește modulul 3”), navigarea de jos și placeholder-ul liniei de final. Rămân de confirmat: textele de interfață (Maria), subtitlul „Cursul de coaching PURE”, tema „Coaching” și „Merită dacă…”.

## Verificat
- Modulul 3 și modulul 2, la 1440 și la 390: fără depășire laterală, fără erori JS, fără cereri externe.
- Schema: nicio etichetă nu se suprapune și nicio etichetă nu iese din schemă (verificat cu script, pe ambele lățimi).
- `--force-dark-mode` + `WebContentsForceDark`: paginile rămân luminoase.

## Capturi (`capturi/`)
- Primul ecran: `v4-m3-1440-ecran.png`, `v4-m3-390-ecran.png`, `v4-m2-1440-ecran.png`, `v4-m2-390-ecran.png`.
- Schema: `v4-schema-1440.png`, `v4-schema-390.png`.
- Pagina întreagă: `v4-m3-1440.jpg`, `v4-m3-390.jpg`, `v4-m2-*.jpg`. Force dark: `v4-m3-1440-force-dark.png`.

## Completare v4 (2026-12-11): textul îmbunătățit de Alex
- Am aplicat exact cele 5 înlocuiri ale lui Alex, într-un singur loc (datele din `gen-v4.mjs`). Rezumatele pliate ale insight-urilor se generează din aceleași date, deci s-au schimbat și ele. Cardurile cu întrebări nu conțineau frazele.
- Self Reflection: prima frază („Merită să investești în drumurile deja începute / să construiești pe investiția deja făcută.”) e acum titlul secțiunii. E scrisă cu Sora 30px (26px pe mobil), iar eticheta „Self Reflection” rămâne mică, deasupra ei. Întrebarea dintre ghilimele a coborât la 28px (26px pe mobil), ca titlul să rămână primul lucru citit. Bara oblică a rămas exact cum a scris-o Alex.
- Verificare: lățimea paginii e egală cu ecranul la 1440 și la 390, n-au apărut erori și nicio cerere externă. Schema conflictului are 0 coliziuni. Modul forțat întunecat lasă pagina luminoasă. Capturile `v4-*` sunt refăcute.
- 2026-12-11: Alex aprobă v4 („da”), cu o singură schimbare: „nu cu negru ce am selectat”. Modulul curent e acum plin cu albastrul accent #2B44B8 și text alb (contrast de aproximativ 8:1), ca pastila „tu” din schemă. Am respins varianta lavandă deschisă, pentru că s-ar fi confundat cu starea de hover a butonului apăsabil. Pe pagină am schimbat și meniul mobil deschis. Variabila `--pressed-bg` (negru) rămâne în site.css-ul lui Mike și e o decizie pentru tot site-ul.
