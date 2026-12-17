# Site-ul după discuția din 17.12: structura v0

2026-12-17 · Radu (structură și navigare) · În paralel: Maria (poziționare și texte) · **Status: propunere. Nu s-a schimbat nimic în `content/` sau `site/`.**

Întrebarea lui Alex: „Având în vedere această ultimă discuție cu Roxana, ce propuneri aveți pentru schimbare pe site?”

Sursa: `docs/intalniri-roxana.md`, secțiunea 17.12. Concluziile **încă nu sunt confirmate de Alex**. Pe scurt:
- brandul Alexandru Molea = coach sistemic care vinde pachete de team coaching și group coaching, cu inteligența socială la bază;
- renunțăm la „innovator în learning”;
- ordinea pe venituri: 1. team și group coaching, 2. coaching;
- The Wise are brand separat (thewise.team, pagină LinkedIn proprie);
- Real Time Insights rămâne sursă de conținut (site → LinkedIn/Instagram);
- principiul: un mesaj simplu pe brand, ca omul să știe când să vină.

Legături: D-134 (cele două proiecte mari: Coaching & Team Coaching, cu The Wise; Social Intelligence), D-130 (RTI), D-109 (fără dubluri), `arhitectura-v2.md`, `real-time-insights-v1.md`, `team/maria/documente/arhitectura-branduri-v0.md` (I-038, decizia d77).

---

## Pe scurt

1. **Azi, prima pagină vorbește despre un inventator.** Titlul, semnătura și propoziția de sus spun „Construiesc unelte…”, „inventator în domeniul educației”, „Atelier de învățare”, iar a treia ușă e Innovations. Team coaching-ul nu apare nicăieri cu numele lui.
2. **Propunerea:** o singură ușă principală, Coaching, în care team și group coaching vin primele și coaching-ul 1:1 după. Innovations iese din meniu. Alignment se mută în Coaching, The Wise devine un link spre thewise.team. Real Time Insights rămâne unde e. Social Intelligence nu primește încă o secțiune.
3. **Cea mai mică variantă (azi, după un „da” pe concluziile din 17.12):** 3 fișiere de conținut, câteva câmpuri în fiecare, plus o mică schimbare de cod la Mike, ca adresele vechi să nu se rupă. Restul (numele site-ului, workshop-urile, BEMORE) așteaptă d77.

---

## 1. Harta de azi și ce nu mai e aliniat

### Ce vede vizitatorul azi (verificat pe alexandrumolea.com, 17.12)

```mermaid
flowchart LR
  H["Prima pagină<br/>Alex · Atelier de învățare<br/>„Construiesc unelte pentru oameni care vor să crească.”<br/>„coach, fondator și inventator în domeniul educației”"]
  H --> F1["De ce ai nevoie?"]
  H --> F2["Intră în atelier"]
  F1 --> C1["1 Coaching<br/>singur sau cu echipa mea<br/>· Pregătește-te pentru prima sesiune"]
  F1 --> C2["2 Latest Workshops<br/>Change Agility · Building Trust<br/>Listening & Leading · Teamship"]
  F2 --> C3["3 Innovations<br/>Alignment · Wise Teams · Procesul de training design cu AI"]
  F2 --> C4["4 Real Time Insights<br/>(se deschide direct)"]
  H --> C5["5 Despre mine<br/>(se deschide direct)"]
```

Meniul și scena 3D au aceeași ordine: Coaching, Latest Workshops, Innovations, Real Time Insights, Despre mine. Ascunse (`vizibil: false`): Compania mea, Live, My Journey, Knowledge Base.

### Ce nu mai e aliniat cu 17.12

| # | Unde | Ce spune azi | De ce nu mai merge | Fișierul, câmpul |
|---|---|---|---|---|
| 1 | Semnătura, tab-ul, colțul paginii | „Alex · Atelier de învățare” | „atelier” e limbajul inventatorului; Maria a semnalat și că traduce „Learning Studio” (BEMORE) | `content/site.yml`: `titlu`, `intro.marca`, `intro.marca_scurta` |
| 2 | Propoziția mare de pe prima pagină | „Construiesc unelte pentru oameni care vor să crească.” | vorbește despre unelte, nu despre coaching | `content/site.yml`: `intro.titlu`, `intro.titlu_accent`; `content/despre.md`: prima propoziție din corp |
| 3 | Cine e Alex | „coach, fondator și inventator în domeniul educației” | exact ce am lăsat pe 17.12 („innovator în learning”) | `content/site.yml`: `descriere`, `intro.cine`; `content/despre.md`: `cine` |
| 4 | Cum citești site-ul | „oglindă… a creierului meu. Ce inovez, la ce lucrez…” | promite inovație; mesajul nou e „când vii la mine” | `content/site.yml`: `intro.cum` |
| 5 | Secțiunea 3 | Innovations, cu fraza „perspectivele pe care le explorez…” | e camera inventatorului, iar azi ține un serviciu (Alignment), un business (Wise) și un proces intern | `content/categorii.yml`: `inventii` |
| 6 | The Wise | rând în Innovations, „Parteneriat”, cu pagină proprie pe site | 17.12: brand separat, cu casa lui pe thewise.team; D-134: The Wise ține de Team Coaching | `content/categorii.yml`: `inventii.elemente`; `content/innovations/wise-teams.html` |
| 7 | Team și group coaching | nu apar cu numele lor; Coaching spune „singur sau cu echipa mea”, iar singurul rând e ghidul pentru prima sesiune 1:1 | sunt produsul nr. 1 pe venituri | `content/categorii.yml`: `coaching` |
| 8 | Grupul „Intră în atelier” | titlul celei de-a doua familii | după ce iese Innovations, în familie rămâne doar RTI, sub un nume de atelier | `content/categorii.yml`: `familii[atelier].titlu` |
| 9 | Despre, cardul de final | „…pentru a le fi de folos altor oameni pasionați de educație” | publicul nou sunt liderii și echipele, nu comunitatea de educație | `content/despre.md`: `atelier` |

Ce **e** deja aliniat și rămâne: titlul de pe Despre, „Systemic Coach & Team Coach” (`content/despre.md`: `rol`); rolul „Coach & Team Coach” din parcurs; Real Time Insights cu fluxul D-130; capsula Contact cu „Prima conversație e gratuită”.

---

## 2. Structura propusă

### Drumurile, pe intenții

| Cine vine | Ce caută | Unde ajunge | Click-uri |
|---|---|---|---|
| Un lider sau un om de HR, pentru echipa lui | „Echipa mea nu merge cum ar trebui.” | Coaching → primul rând, Team coaching | 2 |
| Un lider pentru un grup de oameni (de exemplu managerii dintr-o companie) | „Vreau ca managerii mei să crească împreună.” | Coaching → Group coaching | 2 |
| Un om, pentru el | „Vreau un coach pentru mine.” | Coaching → Coaching 1:1 (ghidul primei sesiuni) | 2 |
| Cineva care vrea diagnosticul de echipă | „Vreau să văd cum lucrează, de fapt, echipa mea.” | Coaching → The Wise ↗ thewise.team | 2 |
| Un cumpărător de training | „Vreau un workshop pentru oamenii mei.” | Latest Workshops | 1–2 |
| Un cititor, din LinkedIn sau Instagram | „Ce a învățat Alex din cursul ăsta?” | Real Time Insights (linkul din postare duce direct la fișă) | 0–1 |
| Oricine vrea să-l cunoască pe Alex | „Cine e omul ăsta?” | Despre mine | 1 |

### Harta propusă

```mermaid
flowchart LR
  H["Prima pagină<br/>un mesaj: coach sistemic pentru echipe și oameni<br/>(textele: Maria)"]
  H --> F1["De ce ai nevoie?"]
  F1 --> C1["1 Coaching"]
  C1 --> E1["Team coaching<br/>(pagină nouă)"]
  C1 --> E2["Group coaching<br/>(pagină nouă)"]
  C1 --> E3["Alignment<br/>(mutat din Innovations)"]
  C1 --> E4["Coaching 1:1<br/>Pregătește-te pentru prima sesiune"]
  C1 --> E5["The Wise ↗<br/>thewise.team"]
  F1 --> C2["2 Latest Workshops<br/>(rămâne; soarta lui: d77)"]
  H --> F2["al doilea grup<br/>(nume nou: Maria)"]
  F2 --> C4["3 Real Time Insights<br/>(rămâne, se deschide direct)"]
  H --> C5["4 Despre mine"]
  X["Innovations"] -. "iese din meniu<br/>(vizibil: false)" .-> H
```

Patru uși în loc de cinci. Ordinea pe venituri (team și group, apoi 1:1) se vede **în interiorul** ușii Coaching, prin ordinea rândurilor și prin detalii.

### Secțiune cu secțiune

| Ce | Propunerea | Fișierul afectat | Cât de mare |
|---|---|---|---|
| **Coaching** (urcă: team și group primele) | Rămâne o singură ușă, prima. Fraza secțiunii și detaliile pun echipele primele (ex. „Pentru cine: echipe, grupuri de lideri și oameni”; textul exact, Maria). Rândurile, în ordinea veniturilor: Team coaching, Group coaching, Alignment, Coaching 1:1, The Wise ↗. | `content/categorii.yml`, secțiunea `coaching`: `fraza`, `detalii`, `elemente` | mică pentru fraze și ordine; **medie** pentru cele două pagini noi (vezi mai jos) |
| **Team coaching și Group coaching, paginile** | Câte o pagină la `coaching/team-coaching/` și `coaching/group-coaching/`, pe șablonul paginii de workshop (ca `content/workshops/change-agility.html`): pentru cine, ce se schimbă, cum arată un pachet, cum începem. Textul vine de la Alex și Maria; Ioana adaptează șablonul. Până există paginile, rândurile nu apar (fără pagini goale). | 2 fișiere noi în `content/coaching/` + 2 rânduri în `categorii.yml` | medie (conținut), zero cod |
| **Alignment** (se mută) | Din Innovations în Coaching: e o conversație facilitată despre relația dintre oameni care lucrează împreună, adică chiar inteligența socială aplicată. Fișierul se mută în `content/coaching/alignment.html`; adresa devine `coaching/alignment/`. | `content/categorii.yml` (rândul trece dintr-o secțiune în alta), mutarea fișierului | mică, plus redirecționarea (cod, mai jos) |
| **The Wise** (se leagă în afară) | Un rând în Coaching cu `link: https://thewise.team`, simbolul `parteneriat`, fără pagină pe site. Pagina de azi (`content/innovations/wise-teams.html`) nu se mai publică, dar rămâne în repo; adresa veche trimite la thewise.team. Numele afișat („The Wise” sau „Wise Teams”) îl închid Maria și Alex cu Andreea; regula de egalitate dintre co-fondatori rămâne. | `content/categorii.yml`; opțional `content/business/wise-teams.md`: `link: "https://thewise.team"` | mică |
| **Innovations** (iese) | `vizibil: false`. Dispare din meniu, din scenă și din sitemap; `/innovations/` duce la prima pagină (deja așa în build). „Procesul de training design cu AI” iese odată cu ea; pagina rămâne în repo (`docs/procese/curs-nou-vizual.html`), vizibilă pe GitHub. Secțiunea nu se șterge: poate reveni când un produs nou are nevoie de un loc de probă. | `content/categorii.yml`: `inventii.vizibil` | un câmp |
| **„Innovator în learning”** (iese din texte) | Câmpurile din tabelul de la secțiunea 1, rândurile 1–4 și 9. Textele noi le scrie Maria, le aprobă Alex. | `content/site.yml`, `content/despre.md` | câteva câmpuri text; zero cod |
| **Al doilea grup de pe prima pagină** | Fără Innovations, grupul „Intră în atelier” ține doar RTI. Două variante: (a) un nume nou pentru grup (Maria), (b) RTI trece în primul grup, după Workshops, și rămâne un singur grup. Recomand (a) acum: e un câmp; (b) schimbă compoziția primei pagini și cere Ioana. | `content/categorii.yml`: `familii` | un câmp (a) / Ioana (b) |
| **Real Time Insights** | Rămâne cum e (D-130): sursa de conținut, legată de postări. Numărul de pe scenă devine 3. Un singur pas de legătură, mai târziu: pe pagina Team coaching, un rând „Ce învăț despre coaching” spre RTI, tema Coaching. | niciunul acum | – |
| **Latest Workshops** | Rămâne pe 2, neschimbat. Sunt programe de training (BEMORE Learning Studio), nu coaching: unde stau pe termen lung (pe site-ul lui Alex, marcate „un program BEMORE”, sau pe bemore.ro) e exact întrebarea d77 / I-028. | niciunul acum | – |
| **Social Intelligence** | **Nicio secțiune încă**: nu are produs, iar Alex caută parteneri cu care să-i definească scopul. Apare ca temelie, în cuvinte: o propoziție pe pagina Team coaching și pe Despre („la baza lucrului meu stă inteligența socială”, textul Maria). Când Alex vrea să cheme parteneri public, devine un rând în Coaching sau o pagină proprie (I-023); asta e nivelul 3, doar Alex. | `content/despre.md` (o propoziție), pagina Team coaching | mică |
| **Despre** | Rămâne ultima. Se schimbă doar textele din rândurile 2, 3 și 9 de mai sus. Titlul „Systemic Coach & Team Coach” rămâne. | `content/despre.md` | câteva câmpuri |

### Ce trebuie construit în cod (Mike, mic)

**Adresele vechi nu trebuie să se rupă.** Azi, o secțiune ascunsă trimite la prima pagină, dar paginile din interiorul ei (`/innovations/alignment/`, `/innovations/wise-teams/`) ar da 404, iar Alignment a avut imagine de previzualizare pentru LinkedIn, deci probabil linkul circulă.

Propun un câmp nou, opțional, pe un rând din `elemente`:

```yaml
adresa_veche: innovations/alignment     # build-ul scrie o redirecționare de aici spre adresa nouă a rândului
```

Pentru The Wise, același câmp, iar redirecționarea merge spre `link` (thewise.team). Build-ul are deja funcția `redirect()`; e o buclă de câteva rânduri, lângă cea pentru `REDIRECTS`. Așa, o mutare viitoare se face tot dintr-un singur fișier de conținut, fără să atingem codul.

Nimic altceva nu cere cod: ordinea, vizibilitatea, rândurile și textele sunt toate în fișierele de conținut.

---

## 3. Cea mai mică variantă care aliniază site-ul azi

### Ce cere de la Alex

Un singur „da” pe concluziile din 17.12 (Alex le confirmă oricum, ca să devină decizie). **Nu cere** decizia d77 (A/B/C, BEMORE, bemore.ro).

### Pașii (o singură livrare)

| # | Ce | Fișierul | Cine |
|---|---|---|---|
| 1 | Innovations: `vizibil: false` | `content/categorii.yml` | Mike |
| 2 | Alignment se mută în Coaching (rândul + fișierul), cu `adresa_veche` | `content/categorii.yml`, `content/coaching/alignment.html` | Mike |
| 3 | The Wise: rând în Coaching cu link spre thewise.team, cu `adresa_veche` | `content/categorii.yml` | Mike (textul rândului: Maria) |
| 4 | Câmpul `adresa_veche` în build | `site/build.mjs` | Mike |
| 5 | Coaching: fraza și detaliile cu echipele primele | `content/categorii.yml` | Maria scrie, Mike pune |
| 6 | Fără „inventator”: `descriere`, `intro.cine`, `intro.cum` și `cine` de pe Despre | `content/site.yml`, `content/despre.md` | Maria scrie, Alex aprobă |
| 7 | Numele grupului al doilea (în locul lui „Intră în atelier”) | `content/categorii.yml` | Maria |

Rezultatul: patru uși, coaching-ul cu echipele în față, fără inventator, The Wise acasă la el, nicio adresă ruptă. Pentru publicare, ca de obicei: tag de revenire înainte (ex. `site-inainte-de-17-12`), apoi merge și push doar după „da”-ul lui Alex.

**Ce nu intră în varianta mică, pentru că nu avem încă textul:** paginile Team coaching și Group coaching. Până atunci, team și group coaching apar în fraza și în detaliile secțiunii Coaching, nu ca rânduri fără pagină.

### Ce depinde de d77 (poziționarea și arhitectura brandurilor)

| Ce | De ce așteaptă | Ce schimbă, după decizie |
|---|---|---|
| Semnătura „Alex · Atelier de învățare” și propoziția mare „Construiesc unelte…” | e titlul lui Alex în toate locurile (Maria, I-038, punctul 3) | `content/site.yml`: `titlu`, `intro.marca`, `intro.marca_scurta`, `intro.titlu`, `intro.titlu_accent`; `content/despre.md`, prima propoziție |
| Latest Workshops | în varianta C a Mariei, workshop-urile sunt „un program BEMORE”; poate se mută pe bemore.ro (I-028) | `content/categorii.yml`: `speaking` (eticheta, fraza, poate `tip` pe rânduri); eventual `vizibil: false` + linkuri spre bemore.ro |
| Leadershipul ca a patra direcție | pe 17.12 a rămas „ar putea fi”; nu-i facem loc până nu e o ofertă | – |
| Paginile Team coaching și Group coaching | textul depinde de propoziția de 5 secunde a brandului Alex Molea | 2 fișiere noi în `content/coaching/` |
| Social Intelligence, pagină publică | depinde de parteneri și de decizia lui Alex (nivelul 3) | I-023 |

---

## Întrebări pentru Alex

1. Confirmi concluziile din 17.12, ca să le facem decizie? (Fără asta nu schimbăm nimic.)
2. Alignment rămâne un serviciu separat, sau devine un format de team coaching? (Structura merge în ambele cazuri; se schimbă doar `tip` pe rând.)
3. Pe site scriem „The Wise” sau „Wise Teams”? Îl întrebi și pe Andreea, ca numele să fie același pe thewise.team, pe LinkedIn și la tine.
4. Pentru paginile Team coaching și Group coaching: ne dai 5 propoziții despre fiecare (pentru cine, ce se schimbă, cum arată un pachet)? Restul îl fac Maria și Ioana.

## Pentru Mike (doar după „da”-ul lui Alex)

Pașii 1–5 din varianta mică, pe un branch, cu previzualizare. Verificări: patru uși în meniu și pe scenă; `/innovations/`, `/innovations/alignment/` și `/innovations/wise-teams/` redirecționează corect; `api/continut.json` nu mai conține Innovations; regula de 2 click-uri pentru toate drumurile din tabelul de la secțiunea 2.

---

## Istoric

| Dată | Ce |
|---|---|
| 2026-12-17 | v0, după întâlnirea Alex – Roxana din 17.12. Doar propunere; nimic schimbat pe site. |
