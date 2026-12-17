# Site-ul după discuția cu Roxana din 17.12: poziționare și mesaje (v0)

2026-12-17 · Maria (brand) · **Status: propuneri. Nimic nu e schimbat în `content/` sau `site/`.**
Structura și navigarea (ordinea ușilor, adrese, redirecționări) le propune Radu, în paralel. Aici sunt cuvintele și locul fiecărui lucru în poziționare.

Surse: `docs/intalniri-roxana.md` (17.12, concluzii încă neconfirmate de Alex), D-134 (cele două proiecte mari), D-102 (Alignment), D-108 (Wise, co-fondatori), D-130 (Real Time Insights), `arhitectura-branduri-v0.md` (I-038, d77 la Alex), site-ul live citit pe 17.12.

---

## Pe scurt

1. **Prima pagină spune azi „inventator în domeniul educației” și „Atelier de învățare”.** E chiar „innovator în learning”, la care renunțăm. Un om care intră nu află în 5 secunde că ești coach și că lucrezi cu echipe.
2. **Propun ca prima pagină să spună un singur lucru:** coach sistemic, care face team coaching, group coaching și coaching individual, cu relațiile dintre oameni la bază.
3. **Innovations dispare ca secțiune.** Alignment și Wise Teams trec la Coaching (amândouă sunt coaching, D-134), iar procesul de training design cu AI iese de pe site.
4. **Două mutări pot porni oricum** (Wise Teams și Alignment la Coaching, pe D-134). Restul așteaptă „da”-ul tău pe poziționare. Textele aprobate de tine (intro, Despre) nu le rescriem fără tine.

---

## 1. Ce nu mai e aliniat pe site acum

| # | Unde | Textul de azi | De ce nu mai merge |
|---|---|---|---|
| 1 | Semnătura de pe toate paginile, tab-ul primei pagini, imaginea de previzualizare (`og.png`) | „Alex · Atelier de învățare” (pe telefon „Alex · Atelier”) | „Atelier de învățare” e „Learning Studio” tradus. Spune „learning”, nu „coach”, și amestecă omul cu firma. |
| 2 | Prima pagină, titlul (și în `og.png`) | „Construiesc unelte pentru oameni care **vor să crească.**” | Vorbește despre unelte, adică despre inventator. Nu spune nimic despre coaching sau despre echipe. |
| 3 | Prima pagină și Despre, propoziția „cine” | „Sunt Alex: coach, fondator și inventator în domeniul educației.” | Trei roluri într-o propoziție. „Inventator în domeniul educației” e exact ce lăsăm. Pe Despre, deasupra ei scrie deja „Systemic Coach & Team Coach”: două titluri pe aceeași pagină. |
| 4 | Prima pagină, sub „cine” | „Acest site își propune să poți vedea o oglindă aproape în timp real a creierului meu. Ce inovez, la ce lucrez, la ce mă gândesc, cum au mai evoluat convingerile mele.” | Promite inovație și „creierul meu”. Nu-i spune omului când să vină la tine. |
| 5 | Descrierea pentru Google și pentru linkurile de pe LinkedIn și WhatsApp (`descriere`) | „Construiesc unelte pentru oameni care vor să crească. Sunt Alex: coach, fondator și inventator în domeniul educației.” | Același mesaj ca la 2 și 3, în locul în care te găsesc oamenii care încă nu te cunosc. |
| 6 | Coaching, fraza și detaliile | „Vreau să lucrez cu tine, singur sau cu echipa mea.” · „Pentru cine: oameni și echipe” | Echipa apare a doua, iar group coaching-ul lipsește, deși pe venituri team și group coaching sunt primele. |
| 7 | Innovations, fraza secțiunii | „Aici găsești perspectivele pe care le explorez în acest moment. Metode, stil de lucru, cursuri experimentale, care n-au devenit încă servicii sau produse stabile.” | E camera „innovator în learning”. Din ce e în ea, Alignment e coaching pe o relație de lucru (miezul sistemic și relațional), Wise Teams e team coaching (D-134) și un business cu doi co-fondatori, nu un experiment. Doar procesul de training design cu AI e „inovație în learning”. |
| 8 | Pagina Alignment, eticheta de sus | „Innovations · Un serviciu nou” | Pagina e coaching pe relația dintre oameni, dar e prezentată ca experiment. |
| 9 | Despre, prima propoziție din corp | „Construiesc unelte pentru oameni care vor să crească.” | La fel ca la 2. |
| 10 | Despre, ultimul card („Atelierul, la vedere”) | „…pentru a le fi de folos altor oameni pasionați de educație.” | Se adresează comunității de learning, nu omului care caută un coach. Sunt cuvintele tale, deci e doar un semnal, nu o urgență. |

**Ce e deja aliniat și rămâne:** rolul de pe Despre („Systemic Coach & Team Coach”); parcursul („Coach & Team Coach: … armonizarea echipelor în direcția unui scop comun”); formarea (Metasysteme, Solution Surfers), care susține titlul de coach; misiunea, a cărei a doua frază („a micșora distanța dintre oameni”) e chiar inteligența relațională; Real Time Insights, care rămâne sursă de conținut („coachul care învață”), cu fraza ta; „Prima conversație e gratuită.”

---

## 2. Schimbările propuse, în ordinea impactului

### 2.1 Prima pagină: cine ești, în 5 secunde

Introducerea e textul tău aprobat („Nu se rescrie fără el.”), deci aici sunt doar propuneri. Formulările sunt ale mele, nu citate.

| Câmp (`content/site.yml`) | Azi | V1, cea mai scurtă | V2, recomandată |
|---|---|---|---|
| `intro.titlu` + `titlu_accent` | „Construiesc unelte pentru oameni care **vor să crească.**” | „Coaching pentru echipe, **grupuri și oameni.**” | „Echipele merg atât de bine **cât se înțeleg oamenii din ele.**” |
| `intro.cine` | „Sunt Alex: coach, fondator și inventator în domeniul educației.” | „Sunt Alex, coach sistemic.” | „Sunt Alex, coach sistemic. Fac team coaching, group coaching și coaching individual.” |
| `intro.cum` | „Acest site își propune să poți vedea o oglindă…” | scos | scos |
| `intro.inscriptie` | „Învățarea ca sursă a binelui.” | rămâne (misiunea ta) | rămâne |
| `descriere` (Google, linkuri) | „Construiesc unelte… inventator în domeniul educației.” | „Alex Molea, coach sistemic: team coaching, group coaching și coaching individual.” | la fel |

**De ce V2:** V1 trece testul de 5 secunde, dar sună ca un anunț. V2 pune relațiile dintre oameni (inteligența socială, treapta de mijloc) în prima frază fără s-o numească, ca observație, nu ca promisiune, iar propoziția de dedesubt spune exact ce cumpără omul, în ordinea veniturilor. Am trecut-o prin testul traducerii înapoi în engleză: nu iese cuvânt cu cuvânt. Dacă ai deja o frază a ta despre asta, a ta bate oricare variantă.

**Ordinea în „Fac…”:** team coaching, group coaching, apoi coaching individual, ca în concluzia din 17.12 (ordinea pe venituri). Termenii rămân în engleză, așa cum se spun în birou.

### 2.2 Coaching devine ușa principală: echipe, grupuri, oameni

| Unde (`content/categorii.yml` → `coaching`) | Azi | Propus |
|---|---|---|
| `fraza` | „Vreau să lucrez cu tine, singur sau cu echipa mea.” | „Vreau coaching pentru echipa mea, pentru un grup sau pentru mine.” |
| `detalii` → „Pentru cine” | „oameni și echipe” | „echipe, grupuri și oameni” |
| `elemente`, ordinea | doar „Pregătește-te pentru prima ta sesiune” | 1. Wise Teams · 2. Alignment · 3. Pregătește-te pentru prima ta sesiune |
| Wise Teams, `tip` | „Parteneriat” | „Team coaching” (fraza rămâne: „Cum lucrează, de fapt, echipa ta. Metoda construită împreună cu Andreea Cimpoesu.”) |
| Alignment, `fraza` | „Un serviciu nou: conversația facilitată pe relația dintre doi sau mai mulți oameni care lucrează împreună.” | „Pentru doi sau mai mulți oameni care lucrează împreună și nu mai ajung pe aceeași lungime de undă.” (`tip` rămâne „Serviciu nou”, D-102) |
| `content/innovations/alignment.html`, eticheta de sus | „Innovations · Un serviciu nou” | „Coaching · Un serviciu nou” |

**De ce:** pe venituri, team și group coaching vin primele, iar D-134 spune deja că The Wise intră la Team Coaching. Alignment e coaching pe o relație, adică exact baza relațională din 17.12. Fraza nouă a lui Alignment folosește cuvintele de pe pagina ta („nu mai ajung pe aceeași lungime de undă”) și scoate „pe relația”, care e calc („lucrăm pe”).

**Group coaching** nu are încă pagină. Nu pun un rând gol: rândul apare când există textul (T-081, după „da”-ul tău).

**Wise Teams are branding separat** (17.12): pagina de la tine rămâne semnul parteneriatului, iar casa brandului e thewise.team și, după ce vorbești cu Andreea, pagina de LinkedIn a The Wise. Când există, butonul paginii trimite acolo. Misiunea Wise („echipele bune să devină un standard, nu un accident”) stă pe canalele Wise, nu pe prima ta pagină: un material, un brand.

### 2.3 Innovations iese din navigare

| Element | Azi | Propus |
|---|---|---|
| Alignment | în Innovations | la Coaching (2.2) |
| Wise Teams | în Innovations, „Parteneriat” | la Coaching, „Team coaching” (2.2) |
| Procesul de training design cu AI | în Innovations, „Proces” | scos de pe site; fișierul rămâne în repo (`docs/procese/curs-nou-vizual.html`), ca material pentru I-035, dacă revine |
| Secțiunea Innovations | vizibilă, pe 3 | ascunsă (`vizibil: false`), cu fraza păstrată în fișier |

**De ce:** din concluzia din 17.12, „innovator în learning” consumă și împrăștie. Un vizitator vede azi cinci uși, iar două (Innovations și Real Time Insights) vorbesc despre învățare și inovație. Rămân patru: Coaching, Latest Workshops, Real Time Insights, Despre. Ordinea, adresele (de exemplu `/innovations/alignment/`, folosită poate în postări) și redirecționările sunt ale lui Radu.

### 2.4 Semnătura: „Alex · Atelier de învățare” devine „Alex Molea”

| Câmp (`content/site.yml`) | Azi | Propus |
|---|---|---|
| `titlu` (tab-ul primei pagini) | „Alex · Atelier de învățare” | „Alex Molea · Systemic Coach & Team Coach” |
| `titlu_scurt` (tab-ul celorlalte pagini) | „Alex” | „Alex Molea” |
| `intro.marca` / `marca_scurta` | „Alex · Atelier de învățare” / „Alex · Atelier” | „Alex Molea” / „Alex Molea” |
| `in_pregatire` | „În pregătire. Atelierul e deschis, camera asta se construiește acum.” | „În pregătire.” |
| `site/static/og.png` (imaginea din linkuri) | semnătura veche, „Construiesc unelte…” și misiunea | refăcută de Ioana după textul ales la 2.1 |

**De ce:** e numele pe care îl caută oamenii și același pe LinkedIn. Titlul din tab e cel de pe Despre, deci un singur titlu în ambele locuri (era varianta 4 din `manual-brand-pozitionare-v1.md`). În toate cele trei variante din d77, site-ul ăsta e al omului, deci semnătura nu depinde de alegerea acolo.

### 2.5 Despre: același om ca pe prima pagină

| Unde (`content/despre.md`) | Azi | Propus |
|---|---|---|
| `cine` (sub linie, pe primul card) | „Sunt Alex: coach, fondator și inventator în domeniul educației.” | aceeași propoziție ca pe prima pagină (2.1) |
| prima propoziție din corp | „Construiesc unelte pentru oameni care vor să crească.” | scoasă (rămâne misiunea) |
| `rol` | „Systemic Coach & Team Coach” | rămâne |
| `atelier`, finalul | „…pentru a le fi de folos altor oameni pasionați de educație.” | „…pentru a le fi de folos și altora.” (doar dacă vrei; sunt cuvintele tale) |

**De ce:** omul care trece de pe prima pagină pe Despre trebuie să vadă același titlu, nu trei.

### Cuvintele (pentru Radu, Clara și Roxana)

- **Folosim:** coach sistemic / Systemic Coach, team coaching, group coaching, coaching individual, echipe, relațiile dintre oameni, cum se înțeleg oamenii.
- **Lăsăm pe site:** inventator, unelte (ca promisiune despre tine), atelier, inovez, „pasionați de educație”.
- **„Inteligență socială”** nu apare încă pe site ca produs: cauți întâi partenerii cu care definești scopul (17.12, I-023). Până atunci, ideea se vede prin cuvintele de mai sus. Când apare, alegem un singur termen („socială” sau „relațională”), nu pe amândouă.

---

## 3. Ce depinde de decizia ta și ce poate porni oricum

| Schimbarea | Depinde de | Poate porni |
|---|---|---|
| Wise Teams și Alignment la Coaching, cu etichetele noi (2.2) | D-134, deja decisă („The Wise intră la Team Coaching”) | **oricând**, cu „da”-ul tău pentru publicare |
| „Pentru cine: echipe, grupuri și oameni” și fraza Coaching (2.2) | faptele sunt adevărate (faci group coaching); ordinea vine din 17.12 | **oricând**; ordinea o confirmi odată cu poziționarea |
| Titlul, „cine”, descrierea, semnătura, Despre (2.1, 2.4, 2.5) | confirmarea poziționării din 17.12 și alegerea V1/V2; textul aprobat al intro-ului se schimbă doar cu tine | după „da” |
| Innovations ascunsă și procesul AI scos (2.3) | confirmarea că renunțăm la „innovator în learning” | după „da” |
| `og.png` nou | textul ales la 2.1 | Ioana, după „da” |
| **Latest Workshops** | **d77** (arhitectura brandurilor). Workshop-urile sunt training BEMORE, nu coaching, și nu sunt în ordinea veniturilor din 17.12. Dacă alegi C, primesc mențiunea „un program BEMORE” și, mai târziu, casa lor devine bemore.ro (T1 2027) | nu le atingem până la d77; rămân cum sunt |
| Real Time Insights | nimic: rămâne sursă de conținut, cu fraza ta | nu schimbăm nimic |

**Legătura cu d77:** poziționarea din 17.12 răspunde deja la două întrebări din arhitectura brandurilor: coaching-ul (1:1 și de echipă) stă sub numele tău, iar titlul tău e unul singur, de coach. Propun ca „da”-ul pe 17.12 și d77 să fie o singură decizie. Versiunea v1 a arhitecturii, cu poziționarea de mai sus și fără „innovator în learning”, o fac cu Andrei (sarcina din întâlnirea din 17.12).

---

## Întrebări pentru Alex

1. Confirmi poziționarea din 17.12 (coach sistemic; întâi team și group coaching, apoi coaching; fără „innovator în learning”)?
2. Team coaching-ul îl vinzi sub numele tău, prin The Wise sau în ambele feluri? De asta depinde dacă Wise Teams e singurul rând de team coaching de pe pagina ta.
3. Titlul primei pagini: V1 (cea mai scurtă) sau V2? Sau o frază a ta.

## Istoric
| Dată | Ce |
|---|---|
| 2026-12-17 | v0, la întrebarea lui Alex după întâlnirea cu Roxana din 17.12. Partea de structură: Radu. |
