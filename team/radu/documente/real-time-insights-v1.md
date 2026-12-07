# Real Time Insights: arhitectura v1 (I-036, D-123)

> Radu, 2026-12-07. Pornește de la decizia lui Alex (D-123) și de la mock-up-urile Ioanei: [mockup-v2.md](../../ioana/documente/ce-invat/mockup-v2.md), [mockup-v2.html](../../ioana/documente/ce-invat/mockup-v2.html), [homepage-v2.html](../../ioana/documente/ce-invat/homepage-v2.html) (varianta B, plus capsula din A).
> Document de arhitectură. Nu schimbă site-ul. Merge la Mike după ce Alex confirmă cele două alegeri din secțiunea 4.

> **Actualizare Mike, 2026-12-07 (construit pe branch-ul `real-time-insights-v1`, decizii Alex din aceeași zi):** folderul e în **iCloud**, nu în Google Drive (`iCloud Drive/Real Time Insights/` cu `1 În lucru`, `2 Gata`, `3 Pe site`; un fișier Markdown pe sursă). O intrare = o sursă, cu o `ideea` principală; fișa arată **toate** ideile sursei (`idei`: titlu, ideea, cum o aplic), fără limita de 3, plus blocurile opționale `esenta` (pași) și `intrebari` (o listă). `merita` e opțional. Coperta: doar JPEG, doar la cărți, făcută cu `site/coperta.mjs`. Filtrele apar doar când există cel puțin 2 tipuri sau 2 teme. Secțiunea are `vizibil: previzualizare` până o aprobă Alex. Instrucțiunile de lucru: `site/README.md`, „Real Time Insights”.

**Intenția vizitatorului:** „Vreau să știu ce merită să învăț, fără să mă îngrop în resurse.” Pagina răspunde cu ce a citit și ce a urmat Alex, pe teme, cu „merită dacă…” la fiecare intrare.
**Legătura cu restul atelierului:** Knowledge Base (ascunsă) e „ce am învățat construind”; Real Time Insights e „ce am învățat citind și urmând cursuri”. Nu se suprapun.

---

## 1. Modelul de conținut

**Regula: o intrare nouă = un fișier nou.** O carte terminată sau un curs = `content/real-time-insights/<slug>.md`, doar cu antet (frontmatter). Coperta, dacă există, stă lângă el, cu același nume.

```
content/
  teme.yml                         lista temelor (o singură dată, rar se schimbă)
  real-time-insights/
    cum-invata-adultii.md          o intrare
    cum-invata-adultii.webp        coperta ei (opțional; .webp sau .jpg)
    coaching-de-echipa.md          un curs: fără copertă
```

**De ce un fișier pe intrare, nu un `.yml` comun:** fiecare insight e o schimbare separată, cu aprobarea ei; două intrări pregătite în paralel (în două aplicații) nu se calcă pe picioare; coperta stă lângă textul ei.
**De ce fără dată în numele fișierului:** „Acum citesc” începe cu data de start și se termină cu data de final. Numele fișierului e și adresa fișei din postări, deci nu are voie să se schimbe.

### Câmpurile unei intrări

```yaml
---
titlu: "Cum învață adulții"
tip: carte                  # carte | curs
autor: "Nume Autor"         # la curs: cine îl ține (omul sau școala)
tema: echipe                # o cheie din content/teme.yml: dă culoarea, eticheta și filtrul
data: 2026-11-20            # ziua în care am terminat; la „acum”, ziua în care am început
acum: 40                    # DOAR la ce citesc/urmez acum: cât am parcurs, în procente. Lipsește = terminat.
ideea: "Un adult învață când poate folosi a doua zi ce a aflat."   # o frază, cel mult două (~120 de caractere)
merita: "conduci o echipă și simți că tu rezolvi tot."            # continuarea lui „Merită dacă…”
# --- opționale ---
cu_mine:                    # „Ce am luat cu mine”, cel mult 3 rânduri
  - "…"
poti_sari: "…"              # continuarea lui „Poți sări dacă…”
intrebare: "…"              # „Întrebarea cu care am rămas”
durata: "≈ 5 ore"           # text liber: „≈ 5 ore”, „6 săptămâni, o seară pe săptămână”
link: "https://…"           # pagina cărții sau a cursului (doar https)
aprobat: 2026-12-10         # ziua în care Alex a spus „da”. Fără acest câmp, intrarea NU se publică.
---
```

| Câmp | Obligatoriu | Ce face build-ul cu el |
|---|---|---|
| `titlu`, `tip`, `autor`, `tema`, `data` | da | titlul, eticheta „Carte/Curs”, rândul din dreapta, culoarea, ordinea pe fir și gruparea pe ani |
| `ideea` | da (la „acum”: „ideea de până acum”, poate lipsi) | fraza mare de pe fir și din fișă |
| `merita` | da, la intrările terminate | „Merită dacă…” pe fir și în fișă |
| `acum` | la cel mult o intrare | capsula de pe prima pagină, panglica de pe copertă, „% citit”; intrarea stă prima pe fir |
| `aprobat` | da, ca să apară pe site | fără el: ciornă (vezi mai jos) |
| restul | nu | doar în fișă; un câmp gol nu apare |

**Calculate, nu scrise de nimeni:** adresa (din numele fișierului), anul și numărătoarea de sus („3 cărți · 2 cursuri · 1 pe drum”), ordinea (intrarea `acum` prima, apoi după `data`, cea mai nouă sus), „Mai nou / Mai vechi”, tonul temei.

### Temele: `content/teme.yml`
Lista închisă a temelor, în ordinea chipurilor din filtrul „Ce vrei să crești?”. Culorile sunt nume de roluri din `content/tema.yml` (perechile din mock-up), deci codurile hex rămân într-un singur loc.

```yaml
teme:
  - { slug: echipe,     nume: "Echipe",     culori: [cer, cer-deschis] }
  - { slug: leadership, nume: "Leadership", culori: [lavanda, cer] }
  - { slug: schimbare,  nume: "Schimbare",  culori: [piersica, portocaliu] }
  - { slug: obiceiuri,  nume: "Obiceiuri",  culori: [cer-deschis, lavanda] }
  - { slug: ai,         nume: "AI",         culori: [lavanda, piersica] }
```
Lista e provizorie până o închide Maria cu Alex. Fișier separat, nu în `categorii.yml`, pentru că temele vor folosi mai târziu și la workshopuri („Ai citit despre Schimbare? Uite Change Agility”). Propunere de curățenie: `teme.yml` înlocuiește `content/nevoi.yml` (gol, ipoteze din v1), ca să nu avem două taxonomii.

### Coperta
- **Unde:** `content/real-time-insights/<slug>.webp` (sau `.jpg`), lângă intrare. Fără câmp: build-ul o găsește după nume.
- **Format (Ioana):** 2:3, 400 × 600 px, sub ~60 KB. O face un script (`site/coperta.mjs`, vezi lista lui Mike) din poza pe care o pune Alex în folderul din iCloud: taie la 2:3, micșorează, salvează. Fără hotlink la Goodreads/Amazon (CSP-ul permite doar imagini de pe site).
- **Pe site:** la `/real-time-insights/<slug>/coperta.webp`, cu `alt=""` (titlul și autorul sunt scrise lângă).
- **Fără copertă:** pagina desenează una simplă din titlu, autor și tonul temei (ca în mock-up). O intrare nu așteaptă niciodată după o poză.
- **Cursurile** nu au copertă: discul cu inelul, în tonul temei, generat.

### „Acum citesc”
- Se marchează cu un singur câmp, `acum: <procent>`, în intrarea cărții (sau a cursului) în curs. **Cel mult o intrare** îl are; două opresc build-ul.
- Prima pagină și pagina îl iau de acolo, fără altă editare. Procentul nou = o cifră schimbată în același fișier.
- Când Alex termină: în același fișier se scoate `acum`, `data` devine ziua terminării și se completează `merita` (și ce mai vrea). Adresa rămâne aceeași.
- La un curs, eticheta capsulei devine „Acum urmez” (textul îl dă Maria).
- Fără nicio intrare `acum`, capsula arată ultima intrare terminată: „Ultima: <titlu>”.

### Ciornă și aprobare
- O intrare fără `aprobat` nu apare nicăieri pe site (fir, fișă, capsulă, sitemap, `api/continut.json`), cu un avertisment la build. Cu `PREVIZUALIZARE=1` apare, marcată „Ciornă”, ca Alex s-o vadă înainte.
- `aprobat` îl scrie Tudor, cu data, după „da”-ul lui Alex în chat. Același tipar ca `[DE CONFIRMAT` la paginile din subsol.
- Repo-ul e public: și ciorna se vede pe GitHub. E textul lui Alex despre o carte publică, deci e în regulă; în fișier nu intră notițele brute, căi spre folderul din iCloud sau nume de oameni din viața lui.

### Ce verifică build-ul (o greșeală oprește build-ul, cu mesaj clar)
Câmpurile obligatorii; `tip` din listă; `tema` din `teme.yml`; `data` și `aprobat` ca dată; `acum` între 1 și 99 și la cel mult o intrare; `cu_mine` cel mult 3; `link` doar `https://`; numele fișierului doar `a-z`, `0-9`, `-`; coperta 2:3 (±2 %), cel puțin 400 × 600, sub 100 KB. `ideea` peste 160 de caractere: doar avertisment. Secțiunea vizibilă fără nicio intrare aprobată: build-ul se oprește (nu publicăm o pagină goală).

---

## 2. Adresa, meniul, prima pagină

### Adresele
| Ce | Adresa | Pentru ce |
|---|---|---|
| Pagina (Firul) | `/real-time-insights/` | meniu, drumul de pe prima pagină, linkul din bio pe Instagram |
| Fișa unei intrări | `/real-time-insights/<slug>/` (ex.: `/real-time-insights/cum-invata-adultii/`) | **linkul din postările Clarei**; capsula „Acum citesc” |
| Fișa, pe fir | `/real-time-insights/#<slug>` | ce apare în bara de adrese când deschizi fișa cu click pe fir (scriptul Ioanei) |

**De ce o pagină reală pe fișă, nu doar `#slug`:** LinkedIn și WhatsApp nu citesc ce e după `#`. Cu o pagină proprie, previzualizarea linkului arată titlul cărții și ideea principală (`og:title`, `og:description`), iar fișa merge și fără JavaScript. O face build-ul din același fișier: nimeni nu editează nimic în plus. În v1, imaginea previzualizării e `og.png` al site-ului (vezi „Mai târziu”).
**Slug:** din titlu, fără diacritice, cu cratime. **Nu se schimbă după publicare** (postările trimit la el). O carte recitită: `<slug>-2`.

### Secțiunea în `content/categorii.yml`
```yaml
  - cheie: insights               # nu se schimbă niciodată
    vizibil: false                # true în ziua lansării, după „da”-ul lui Alex
    eticheta: "Real Time Insights"
    fraza: "Să te ghideze prin resursele de învățare disponibile. Să te ajute să trăiești mai puțin FOMO în dezvoltarea ta personală."   # cuvintele lui Alex, intacte
    url: real-time-insights
    familie: atelier              # „cameră din atelier”, ca în panoul din mock-up
    dimensiune: distilat
    ordine: 2                     # imediat după Innovations (Live, My Journey, Knowledge Base, ascunse, se mută cu unu)
    pe_orbita: true
    stare: deschis
    buton: "Deschide Real Time Insights"
    pod: ""
```
Cu `vizibil: false`, Mike poate construi tot în `main` fără să apară nimic pe site (D-056). Capsula „Acum citesc” ține de aceeași linie: secțiunea ascunsă = capsulă ascunsă.

### Ordinea și numărul drumului (de confirmat cu Alex)
Azi, meniul de sus și „De ce ai nevoie?” au aceeași ordine, iar Despre (familia „titlu”) e mereu ultimul. Cele două mock-up-uri aprobate se contrazic aici: pagina pune Real Time Insights **înainte** de Despre în meniu, prima pagină îl numerotează **5**, după Despre.

| | Ordinea (meniu și drumuri) | Cost |
|---|---|---|
| **A (recomand)** | 1 Coaching · 2 Latest Workshops · 3 Innovations · **4 Real Time Insights** · 5 Despre mine | zero cod pentru ordine; Despre rămâne ultimul peste tot, ca semnătură; se potrivește cu meniul din mock-up-ul paginii |
| B | 1 Coaching · 2 Latest Workshops · 3 Innovations · 4 Despre mine · **5 Real Time Insights** | o regulă nouă în build: `ordine` devine ordinea globală (Despre nu mai e forțat ultimul); meniul de sus arată la fel, cu Despre pe 4 |

„Al 5-lea drum” rămâne adevărat în ambele: e drumul nou, al cincilea ca număr de drumuri.

### Ce se schimbă pe prima pagină
1. **„De ce ai nevoie?” rămâne o singură listă de 5** (ca în mock-up-ul B). Azi, peste 4 drumuri build-ul le împarte în două coloane, iar pe telefon ascunde drumurile din atelier sub „Toate cele N drumuri”. Pragul trece de la 4 la 5 (`split = CATS.length > 5`).
2. **Scena:** al 5-lea obiect, teanc de cărți, după desenul Ioanei din `homepage-v2.html`, în trei locuri care trebuie să rămână la fel: `obj-insights` în `content/tema.yml` → `scena`, `SHAPES.insights` în `build.mjs` (fără WebGL) și `build` din `src/scena.js` (3D). Orbita se reașază singură la 5 obiecte.
3. **Panoul drumului** (ca la celelalte): eticheta „Real Time Insights · cameră din atelier”, intenția lui Alex, „Acum citesc” cu coperta, ultima intrare terminată și butonul „Deschide Real Time Insights”. Totul calculat din fișierele intrărilor.
4. **Capsula „Acum citesc”** (din varianta A): jos în dreapta, în `.br`, deasupra inscripției și lângă Contact; pe telefon, în rândul de jos, la stânga lui Contact. Tot cardul e un link spre fișa cărții (`/real-time-insights/<slug>/`).

### Meniul de sus
Real Time Insights intră în grupul atelierului, lângă Innovations (`Coaching · Latest Workshops | Innovations · Real Time Insights | Despre`, în varianta A). Cu 5 linkuri, meniul în rând trece pe „Meniu” sub 1240 px (clasa `few` e pentru cel mult 4). Mike verifică dacă 5 încap până la 760 px, ca azi; dacă da, ridică pragul la 5.

---

## 3. Flow-ul cap-coadă

```mermaid
flowchart TD
  A["Alex citește / urmează cursul"] --> B["iCloud: un fișier pe carte<br/>în '1 În lucru' (titlu, autor, %, poza copertei)"]
  B -->|a terminat| C["Alex mută documentul în '2 Gata'"]
  C --> D["Clara: intrarea .md + coperta (script)<br/>+ 2 drafturi: LinkedIn, Instagram"]
  D --> E["Tudor: îi arată lui Alex fișa (previzualizare)<br/>și postările, într-un singur mesaj"]
  E -->|„da”| F["Tudor: aprobat: <data>, commit, push"]
  E -->|corecturi| D
  F --> G["Site-ul se publică singur (câteva minute)<br/>Tudor verifică adresa fișei"]
  G --> H["Postările, cu linkul fișei:<br/>Roxana publică (Trello, Social Media Plan)"]
  H --> I["Documentul trece în '3 Pe site'<br/>cardul pe Done"]
```

| Pas | Cine | Ce | Unde |
|---|---|---|---|
| 1. Începe o carte | Alex | Document nou din șablon, în `1 În lucru`: titlu, autor, tip, poza copertei (opțional), „Cât am citit: x %”, notițe libere | iCloud: `Real Time Insights/1 În lucru/` |
| 2. „Acum citesc” | Clara | Intrarea cu `acum: x` și coperta; trece prin pașii 5–6 o singură dată, la început | repo |
| 3. Termină | Alex | Completează ce vrea din șablon (ideea, ce am luat cu mine, merită dacă…); poate lăsa doar notițe brute. Mută documentul în `2 Gata` | iCloud |
| 4. Intrarea și postările | Clara | Din document: actualizează fișierul `.md` (scoate `acum`, data terminării), rulează scriptul de copertă, scrie draftul LinkedIn și pe cel de Instagram. Ideea principală rămâne în cuvintele lui Alex (pe ce spune el nu rescriem sensul); ce a dedus ea (tema, „merită dacă”) marchează ca propunere | `content/real-time-insights/`, `team/clara/documente/drafts/` |
| 5. Aprobarea | Tudor → Alex | Un singur mesaj: previzualizarea fișei și cele două postări. Alex spune „da” sau corectează | chat |
| 6. Publicarea | Tudor | `aprobat: <data>`, commit, push. Verifică `/real-time-insights/<slug>/` live | repo → site |
| 7. Postările | Clara, Roxana | Clara pune cele două carduri în coloana Social Media Plan (D-110), cu data în titlu și linkul fișei. Roxana publică: pe LinkedIn cu linkul fișei, pe Instagram cu „link în bio” (`/real-time-insights/`) | Trello Planning |
| 8. Închiderea | Clara | Documentul din iCloud trece în `3 Pe site`; cardurile pe Done după publicare | iCloud, Trello |

**Documentul din iCloud.** Un folder `Real Time Insights` cu trei subfoldere (`1 În lucru`, `2 Gata`, `3 Pe site`) și un document-șablon. Un fișier Markdown pe carte sau curs, cu numele `Titlu – Autor`. Șablonul are titlurile câmpurilor din secțiunea 1, în ordinea în care gândește Alex, nu a fișierului: Titlu, Autor (sau cine ține cursul), Carte sau curs, Cât am citit, Ideea principală, Ce am luat cu mine, Merită dacă…, Poți sări dacă…, Întrebarea cu care am rămas, Tema (dacă știu), Poza copertei, Notițe (liber). Doar Titlu și Ideea sunt „trebuie”; restul îl completează Clara și îl propune. Folderul în care se află documentul e starea lui: Alex vede dintr-o privire ce e în lucru, ce așteaptă și ce e publicat. Agenții citesc folderul direct de pe Mac (iCloud Drive); căile spre el nu intră în repo.

**Reguli pe drum:**
- Nimic nu intră pe site și nimic nu se postează fără „da”-ul lui Alex (pasul 5). Postarea pleacă **după** ce fișa e live, ca linkul să meargă.
- Citatele din carte: scurte, cu autorul. Textul de pe site e ce a luat Alex cu el, nu un rezumat al cărții.
- Coperta: poza lui Alex cu cartea, sau coperta oficială, după cum decide Alex (secțiunea 4).

### Unde se poate automatiza mai târziu (`docs/procese/automatizare.md`; nu construim acum)
După ce flow-ul a mers de mână de 2–3 ori:
1. **Ședința de dimineață** vede un document nou în `2 Gata` și pornește pasul 4 pentru Clara (trigger: fișier nou în folderul din iCloud). Tot ea poate copia procentul din documentele din `1 În lucru` în `acum`, dacă Alex acceptă ca schimbarea procentului să nu mai ceară aprobare separată.
2. **Previzualizarea pe telefon:** un workflow publică ciornele pe o adresă de previzualizare, ca Alex să aprobe fișa de oriunde.
3. **Imaginea de previzualizare pe fișă:** o variantă a `previzualizare.mjs` face 1200 × 630 din copertă, titlu și ideea principală, la build.
4. **După publicare:** un workflow pune singur cardurile postărilor pe Trello când apare o intrare cu `aprobat` nou.
5. **Un flux RSS** al paginii (`/real-time-insights/feed.xml`), dacă vom programa postările dintr-o unealtă.

---

## 4. Lista de lucru

### Mike, în ordine (după ce confirmă Alex ordinea A sau B)
1. `content/teme.yml` și citirea lui în build, cu verificările din secțiunea 1.
2. Citirea intrărilor din `content/real-time-insights/`: validarea, ordinea, ciorna (`aprobat`), `PREVIZUALIZARE=1`. Ca exemple, intrările din mock-up-ul Ioanei, **fără `aprobat`** (nu se publică niciodată; le ștergem la lansare).
3. `site/coperta.mjs <poza> <slug>`: taie la 2:3, 400 × 600, WebP sau JPEG sub ~60 KB, salvează lângă intrare. Fără dependențe noi, dacă se poate (`sips`, ca la `imagini.mjs`). Clara îl rulează, nu Mike.
4. Pagina `/real-time-insights/` după `mockup-v2.html`: Firul, filtrele fără script (radio + `:has()`), „Încă nimic aici” pe combinațiile goale, copertele generate. Scriptul mic din `assets` pentru fișă, `#slug` și „Mai nou / Mai vechi” peste filtre.
5. Fișele ca pagini: `/real-time-insights/<slug>/`, fără JavaScript, cu `og:title` = titlul, `og:description` = ideea principală. Plus sitemap și `api/continut.json`.
6. Secțiunea `insights` în `categorii.yml`, cu `vizibil: false`, și ordinea aleasă de Alex (în B: ordinea globală).
7. Prima pagină: pragul drumurilor la 5, panoul drumului, capsula „Acum citesc” (desktop și telefon).
8. Scena: teancul de cărți în cele trei locuri (`tema.yml`, `SHAPES`, `src/scena.js`). Ioana verifică forma, headless.
9. Meniul de sus cu 5 linkuri (pragul `few`).
10. `site/README.md`: secțiunea „Cum adaugi un insight” (un fișier, coperta, `acum`, `aprobat`).
11. Previzualizarea pentru Alex, cu Ioana pe vizual. La „da”: `vizibil: true` și primele intrări aprobate.

### De la Maria (textele, într-un singur loc, în fișierele de conținut)
- Eticheta de deasupra titlului (azi, text de lucru: „Ce învăț, pe măsură ce învăț”), descrierea paginii pentru Google și LinkedIn.
- Etichetele: „Arată”, „Ce vrei să crești?”, titlurile din fișă („Ideea principală”, „Ce am luat cu mine”, „Merită dacă…”, „Poți sări dacă…”, „Întrebarea cu care am rămas”), „Încă nimic aici”, capsula („Acum citesc”, „Acum urmez”, „Ultima:”), rândul de final despre LinkedIn și Instagram.
- Lista finală a temelor, închisă cu Alex.
- Împreună cu Clara: documentul-șablon din iCloud.

### De la Alex
**Pentru construcție (Mike poate începe cu valorile implicite):**
1. Ordinea: **A** (Real Time Insights pe 4, Despre rămâne ultimul) sau B (Real Time Insights pe 5)?
2. Temele: rămân Echipe, Leadership, Schimbare, Obiceiuri, AI? (le închide cu Maria)

**Pentru lansare:**
3. Folderul din iCloud: îl creezi tu (`Real Time Insights`, cu `1 În lucru`, `2 Gata`, `3 Pe site`) și îmi spui unde e? Echipa are voie să mute documentele în `3 Pe site`?
4. Copertele: poza ta cu cartea (recomandarea Ioanei: cea mai sigură și cea mai personală) sau coperta oficială?
5. Flow-ul: Clara scrie și intrarea pentru site, și postările, din documentul tău; tu aprobi totul într-un singur mesaj. Confirmi? Procentul de la „Acum citesc” se poate actualiza fără aprobare separată?
6. Regula Clarei „zero nume de oameni și companii” (D-116): aici trebuie numiți autorii cărților și cine ține cursurile. Confirmi excepția doar pentru ei?
7. Primele intrări reale: ce citești acum și 3–5 cărți sau cursuri terminate, ca pagina să nu pornească goală.
