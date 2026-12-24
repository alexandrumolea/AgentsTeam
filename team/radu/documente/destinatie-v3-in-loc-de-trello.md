# Destinația în locul lui Trello: o bază de date comună (v3)

> **Autor:** Radu. **Data:** 2026-12-20. **Status:** propunere, așteaptă „da”-ul lui Alex pe cele 4 decizii de la final.
> **Pornește de la:** D-142 (ne mutăm în Destinație), D-141 (Azi e doar un filtru), D-140 (personalul pe nume în aplicație), D-111 (un lucru = un fișier, repo privat pentru date) și [spatiu-comun-v0.md](spatiu-comun-v0.md) (I-037, două depozite).
> **Actualizare 2026-12-24 (D-145):** secțiunile 2, 4 și 5 sunt înlocuite de [destinatie-v4-firebase.md](destinatie-v4-firebase.md) (Firebase în loc de două repo-uri git, plus aplicația de iPhone). Secțiunile 1 și 3 rămân valabile ca idee.
> **Repo public:** aici stau doar structura și cifrele. Fără titluri de carduri, clienți, sume sau date personale.

## Ce cere Alex, în cuvintele lui (2026-12-20)
„Scopul nostru este să ne mutăm în destinație. Deci pune totul și aici. Vreau ca destinație să funcționeze ca trello și să-i pot da acces și Roxanei la el.” Apoi a precizat: „Când zic ca trello, mă refer, că este o bază de date comună.” Și: „nu vreu să arate sau să funcționeze ca trello.”

**Ce luăm de la Trello:** un singur principiu. Datele sunt comune: Alex, Roxana și agenții văd și schimbă aceleași lucruri, sincronizate. **Ce nu luăm:** nimic din felul în care arată sau funcționează Trello. Aplicația rămâne cum e (Destinația, Acum, Focus mode, Departamentele, Personal). Regula „fără coloane kanban” din arhitectura v2 rămâne în picioare.

**Cum arată „gata”:** Roxana deschide Destinația pe Mac-ul ei și vede tot ce e business, cu starea la zi. Ce scrie ea, ce scrie Alex și ce scriu agenții ajung la toți în cel mult un minut. Partea personală a lui Alex nu ajunge niciodată pe Mac-ul ei. Trello Planning nu mai e deschis pentru muncă.

---

## 1. Baza de date comună (miezul)

### 1.1 Două depozite, nu unul
Tot ce stă azi în `.claude/agent-memory-local/destinatie/` se împarte în două depozite, fiecare un repo GitHub privat, doar pentru date:

| Depozit | Cine are acces | Ce conține |
|---|---|---|
| **`destinatie-echipa`** | Alex, Roxana, agenții | lucrurile de business (`taskuri/`: pași, idei, oportunități, postări, deschise și închise), `departamente.json` fără partea personală, `externe/wise.json` |
| **`destinatie-alex`** | doar Alex și agenții de pe Mac-ul lui | `destinatie.json` și `an.json` (direcția și cifra), `luni/`, `azi.json`, `sedinte/`, `semnale.json`, `castiguri.json`, `obiceiuri/`, `timp/`, `nutritie/`, `sala/`, lucrurile personale și de sănătate, coaching-ul 1:1 |

**De ce două și nu unul:** pe un repo GitHub personal, un colaborator primește citire și scriere pe tot repo-ul. Accesul nu se poate limita la un folder (sursa 1). Singurul mod sigur de a ține ceva departe de Roxana e să nu existe pe Mac-ul ei.

**Regula de împărțire, una singură:** câmpul `sensibil` (există deja în v3) capătă un sens clar: **un lucru `sensibil` stă în depozitul lui Alex**. `dest` îl pune automat `true` pentru ariile P1–P4 și pentru coaching-ul 1:1. Alex sau Tudor îl pot pune pe orice alt lucru. Nu apare niciun câmp nou.

**Ce trebuie despărțit din fișierele de azi** (din harta zonelor, I-037): `departamente.json` (cheile `personal` și `pasi_alex` trec la Alex), `azi.json` și `sedinte/` (rămân întregi la Alex, fiindcă amestecă personal, coaching și business). Restul fișierelor au deja un singur stăpân.

### 1.2 Cine scrie
| Cine | Unde | Cum |
|---|---|---|
| **Alex** | aplicația de pe Mac-ul lui | aplicația scrie în ambele depozite, după `sensibil` |
| **Roxana** | aplicația de pe Mac-ul ei | doar în `destinatie-echipa` (pe Mac-ul ei nu există celălalt) |
| **Agenții de pe Mac-ul lui Alex** (Claude Code, Antigravity, ședința de dimineață) | comanda `dest` | `dest` alege depozitul după `sensibil` |
| **Agenții Roxanei**, dacă lucrează cu ei | comanda `dest`, pe Mac-ul ei | doar în `destinatie-echipa` |
| **Rutinele din cloud**, mai târziu | clonează `destinatie-echipa` | doar business |

**Regula de aur rămâne:** nimeni nu editează de mână fișierele din `taskuri/`. Totul trece prin `dest` sau prin aplicație, care fac aceeași validare. Fiecare scriere poartă numele celui care scrie (`cine: roxana`, `cine: ana`, `cine: alex`), în jurnal și în commit.

**Roxana ca owner:** azi `owner` acceptă doar `alex` și agenții din `ECHIPA.md`. În pașii din decembrie există deja un pas pe numele Roxanei. Lista se lărgește cu oamenii echipei (Roxana acum, alții mai târziu), ca filtrul „Ale mele” să meargă și pentru ea.

### 1.3 Cum se sincronizează
- **La scriere:** aplicația sau `dest` scrie fișierul local, face commit și push imediat.
- **La citire:** aplicația face `pull` la pornire și apoi la fiecare minut cât e deschisă. `dest` face `pull` înainte de fiecare scriere.
- **Pe Mac-ul lui Alex:** ce scrie un agent local apare în aplicație imediat (același folder, ca azi). La Roxana ajunge după push și următorul pull: **sub un minut**.
- **Fără internet:** totul merge local, iar sincronizarea se face la reconectare.

**Ce înseamnă „timp real” aici, spus cinstit:** cel mult un minut întârziere între două Mac-uri, nu secunde. Pentru doi oameni și o echipă de agenți e suficient. Dacă Alex vrea secunde, asta e varianta C din secțiunea 2.

### 1.4 Ce se întâmplă la conflict
Mecanismul e deja construit în v3 (`dest`, `versiune`, jurnalul doar cu adăugare). Cu Roxana în joc, el devine important, nu doar teoretic:
1. **Un lucru = un fișier.** Alex și Roxana se ciocnesc doar dacă schimbă **același lucru** între două sincronizări. Pe ~200 de lucruri deschise, e rar.
2. **Jurnalul se unește.** Două rânduri scrise în același timp se păstrează amândouă, ordonate după dată.
3. **Câmpurile se împacă unul câte unul:** câștigă valoarea scrisă mai târziu (`actualizat`), iar `dest` adaugă în jurnal „conflict rezolvat automat: <câmpul>, păstrat <valoarea>”. Nimic nu se pierde în tăcere.
4. **ID-uri:** dacă Roxana și un agent dau același `T-NNN` în același minut, cel de-al doilea e renumerotat automat, cu un rând în jurnal (regula există în v3).
5. **Un lucru personal scris din greșeală în depozitul echipei:** `dest` și aplicația refuză să scrie un lucru `sensibil` în `destinatie-echipa`, iar un hook în acel repo blochează commit-ul (ca `verifica-public.sh` la AgentsTeam). E important, pentru că git ține istoricul: ce a intrat o dată rămâne acolo.

### 1.5 Istoric și backup
- **Istoricul:** fiecare schimbare e un commit cu numele celui care a scris („roxana: T-214 → gata”). „Ce s-a întâmplat cu lucrul ăsta?” = istoricul fișierului lui.
- **Backup:** GitHub, plus fiecare Mac care are o clonă, plus Time Machine. Depozitul echipei există în cel puțin trei locuri.
- **Nimic nu se șterge** (D-111): un lucru se închide (gata, renunțat, înlocuit) și rămâne la „Închise”.

### 1.6 Ce vede fiecare
**Aceeași aplicație, alte date.** Aplicația arată ce găsește pe disc. Fără folderul `destinatie-alex`, ecranele care depind de el nu apar. Nu e nevoie de roluri, parole sau setări de acces în aplicație.

| Ecran | Alex | Roxana |
|---|---|---|
| Acum (toate filtrele, D-141) | tot | tot ce e business; filtrul Personal lipsește |
| Focus mode | tot | lucrurile ei și cele de business |
| Departamentele | toate | toate, inclusiv The Wise (instantaneul) |
| Coșul (Închise) | tot | business |
| Destinație, Anul, Obiceiuri, Personal, Timp | da | nu apar |
| Agenda ședinței de dimineață | da | nu (amestecă personal și coaching) |

```mermaid
flowchart LR
  subgraph E["destinatie-echipa (GitHub privat)"]
    TE["taskuri/ business"]
    DE["departamente.json, externe/wise.json"]
  end
  subgraph A["destinatie-alex (GitHub privat, doar Alex)"]
    TA["taskuri/ sensibil: personal, sănătate, coaching 1:1"]
    DA["destinatie, an, luni, azi, sedinte, obiceiuri, timp, nutriție, sport"]
  end
  MA["Mac-ul lui Alex: aplicația + agenții (dest)"] <-->|push imediat, pull la 1 min| E
  MA <--> A
  MR["Mac-ul Roxanei: aceeași aplicație (+ agenții ei)"] <-->|push imediat, pull la 1 min| E
```

### 1.7 Ce trebuie să existe ca să închidem Trello Planning (minimul)
Nu copiem funcții din Trello. Verific doar ce face azi Planning pentru echipă și nu are încă loc în aplicație:

| Ce face azi Planning | Unde merge, în stilul aplicației | Există? |
|---|---|---|
| Pașii în lucru și cei care așteaptă după Alex | Acum + Focus mode | da |
| Backlog-ul, ideile, oportunitățile (cu scor), postările planificate | în Acum, la „Tot”, cu un filtru pe tip (pași, idei, oportunități, postări); oportunitățile ordonate după scor | **adăugare mică** (Mike lucrează deja la „Tot”) |
| Descrierea cardului și comentariile (jurnalul real al echipei) | fișa lucrului, deschisă cu un clic din Acum sau Focus: descrierea, jurnalul și un rând nou de jurnal | **adăugare** (fișa C2 e deja desenată de Ioana în v3) |
| Un card nou pus de oricine | „+ Adaugă” peste tot (azi e doar în Personal): un rând, restul îl completează echipa | **adăugare mică** |
| Social Media Plan | lucruri de tip `postare`; instantaneul din D-141 se oprește la trecere | da, după import |

Atât. Fără tragere între coloane, etichete colorate, membri pe card sau notificări. Dacă la probă Roxana caută ceva ce nu e aici, notăm lipsa și o rezolvăm în stilul aplicației.

---

## 2. Accesul Roxanei: variantele

Roxana lucrează pe Mac (Alex, 20.12), deci o aplicație de Mac pentru ea e realistă. Varianta web nu mai e necesară pentru device; rămâne doar ca notă, pentru telefon, mai târziu.

| | **A. Git: două repo-uri private + aplicația pe Mac-ul ei** | **B. CloudKit (iCloud) cu partajare** | **C. Supabase (bază de date în cloud)** |
|---|---|---|---|
| Ce se construiește | împărțirea datelor, sincronizarea din aplicație, identitatea („cine sunt”) | stratul de date al aplicației, rescris pe CloudKit | stratul de date al aplicației și `dest`, rescrise pe Supabase; conturi și reguli de acces |
| Ce aruncăm din ce există | nimic (`dest`, `migreaza`, `importa`, regulile v3 rămân) | `dest` și fișierele | fișierele și istoricul git (trebuie refăcut ca tabel de audit) |
| Agenții | `dest` + git, deja construit, merge și în Antigravity | **greu:** CloudKit nu e făcut pentru scripturi și rutine din cloud; agenții ar trece printr-o punte pe Mac-ul lui Alex | prin API, cu o cheie; merge peste tot |
| Separarea personalului | două repo-uri; pe Mac-ul Roxanei nu există partea lui Alex | două zone; zona personală nu se partajează | reguli pe rânduri (RLS); datele personale ar sta tot la un terț, sau doar local |
| Viteza sincronizării | sub un minut | secunde | secunde |
| Istoric și backup | complet, pe fiecare lucru | backup da, istoric nu | backup da, istoric doar dacă îl construim |
| Telefon, mai târziu | aplicația iOS prin API-ul GitHub | nativ | nativ, și web gratis |
| Cost | zero (GitHub îl avem) | cont Apple Developer (~99 USD/an) și cod mult | plan gratuit (cu limite) sau abonament lunar, plus cod mult |
| Complexitate | **mică–medie** | mare | mare |

**Recomandarea mea: A.** E singura variantă care nu aruncă munca din decembrie, ține agenții în același loc cu oamenii și păstrează partea personală doar pe Mac-ul lui Alex. Reconsiderăm C doar dacă apare una dintre trei situații: Alex vrea sincronizare în secunde, Roxana lucrează zilnic de pe telefon sau conflictele apar săptămânal. Atunci mutăm doar `destinatie-echipa`, iar `dest` rămâne interfața. **Web:** vine aproape gratis cu C. Cu A, rămâne o idee pentru telefon, nu un pas acum.

**Ce înseamnă A pe Mac-ul Roxanei** (o sesiune de 30 de minute, la una dintre întâlnirile lor de luni sau joi):
1. Alex o invită ca colaborator pe `destinatie-echipa` (doar el poate face asta).
2. Pe Mac-ul ei: clona `destinatie-echipa` și clona AgentsTeam (o are; aplicația citește echipa din `ECHIPA.md`). Git și autentificarea GitHub le verifică Mike înainte.
3. Aplicația: vezi decizia 4 (semnarea). Fără semnare, macOS cere „Deschide oricum” la fiecare versiune nouă.

**De știut:** pe un repo personal, un colaborator nu poate avea doar citire, are citire și scriere (sursa 1). Ce poate face Roxana în aplicație se stabilește deci prin aplicație și `dest`, nu prin GitHub. Pentru citire strictă ar trebui o organizație GitHub (sursa 2). Nu recomand asta acum.

---

## 3. Cine mai intră (inventar citit pe 2026-12-20, doar citire, nimic modificat)

| Board | Ce e pe el azi | Ultima mișcare | Ce propun |
|---|---|---|---|
| **Planning** | Backlog, In Delivery, Opportunities: fiecare cel puțin 25 deschise (conectorul arată primele 25; cifra exactă o dă raportul de import). Social Media Plan: 14. Gave Up: 4. My Strategy: 2. Nutrition: 1 (o săptămână veche de meniu). Design Needed: goală. Done: istoric. | 19.12 | **Intră tot** în `destinatie-echipa`. Done și Gave Up intră ca închise (D-111). My Strategy intră ca notă pe arii, la Alex (unul dintre carduri e o cifră). Nutrition nu se mută: alimentația e deja în aplicație (Simona); cardul se închide. |
| **Health** | 7 deschise, 2 gata (programări și planuri medicale) | octombrie | **Intră** în `destinatie-alex`, ca lucruri `sensibil` pe P1, în aceeași zi cu Planning: sunt puține și nu mai lucrează nimeni altcineva pe board. Instantaneul `externe/health.json` se oprește. |
| **WISE** | 69 de carduri (21 în action plan, 19 mai târziu, 19 închise, 9 decizii) | 08.12 | **Rămâne în Trello** cât timp Andreea lucrează acolo. Destinația îl citește ca azi (instantaneu, departamentul The Wise). Atenție: instantaneul e din 10.12; ședința trebuie să-l reîmprospăteze. |
| **Wise Pipeline** | pipeline-ul de vânzări Wise, în spațiul de lucru al Andreei | 03.12 | **Rămâne.** Nu e al nostru de mutat. |
| **Două board-uri de client și un board de echipă Wise** | proiecte din toamnă | septembrie–octombrie | **Rămân în Trello ca arhivă.** Întrebare pentru Alex: mai e vreunul activ? |
| **Board-ul implicit Trello** | gol de conținut util | august | Nimic. |

**Plus ce nu e în Trello, dar intră în aceeași mutare:** pașii lunii din aplicație (109 în decembrie: 53 deschiși, 52 gata, 4 renunțați; încă nemigrați, `dest verifica` arată 2026-12 și 2027-01 „nemigrat”) și panourile din repo (`docs/idei.md`, `docs/taskuri.md`). Mulți pași au un card geamăn pe Planning (dubla evidență, D-109). Importul le unește, iar ce e nesigur intră în raportul lui Tudor.

**Întrebarea mare, pentru mai târziu:** dacă Andreea intră și ea în Destinație, WISE devine un al treilea depozit (Alex + Andreea), după același model. Recomand să nu facem asta acum, ci după 4 săptămâni de lucru cu Roxana.

---

## 4. Pașii, în ordine

| # | Pasul | Cine | Când | Gata când… |
|---|---|---|---|---|
| 1 | Alex răspunde la cele 4 decizii | Alex | 21–22.12 | deciziile sunt în `docs/decizii.md` (Tudor) |
| 2 | Cele două repo-uri private create; Roxana invitată pe `destinatie-echipa` | Alex (contul lui), cu Mike lângă | 22–23.12 | Mike vede ambele repo-uri; Roxana are invitația |
| 3 | Împărțirea datelor: `dest` și aplicația lucrează cu două foldere; regula `sensibil` → depozitul lui Alex; refuzul și hook-ul din 1.4 | Mike | 22–30.12 | pe o copie: `dest verifica` = 0 erori în ambele; niciun lucru `sensibil` în `destinatie-echipa` |
| 4 | Sincronizarea din aplicație (push imediat, pull la 1 minut), identitatea („cine sunt”), Roxana ca owner | Mike | 28.12–02.01 | două clone pe același Mac, două „persoane”: o schimbare ajunge în cealaltă sub un minut; un conflict de test se rezolvă cu rând în jurnal |
| 5 | Design: fișa lucrului, „+ Adaugă” peste tot, filtrul pe tip în „Tot”, cum arată aplicația fără folderul lui Alex | Ioana | 22–29.12 | randările confirmate de Ioana; nimic din Trello copiat |
| 6 | Construcția lui 5 | Mike | 29.12–05.01 | randări fără ecran pe datele de exemplu, verificate de Ioana |
| 7 | Proba: migrarea pașilor + importul Planning și Health pe o copie (`import.proba`); Alex lucrează în paralel, Trello rămâne sursa | Mike (scripturi), Tudor (raportul de import) | 04–08.01 | Alex nu se întoarce în Trello ca să vadă ceva; lipsurile sunt notate și închise |
| 8 | Roxana pe Mac-ul ei: clonele, aplicația, 30 de minute împreună | Alex + Roxana, Mike pregătește | joi 07.01, la întâlnirea de 8:30 | Roxana mută și închide un lucru, Alex îl vede în aplicația lui |
| 9 | Procesele scrise pe Destinație, gata de aplicat (ședința, `trello.md` → `destinatie-date.md`, `CLAUDE.md`, „Inițiativă” la agenți, D-074, D-091, D-109, D-110 închise) | Tudor (draft de la mine, T-074) | 04–08.01 | drafturile gata, neaplicate |
| **10** | **Trecerea**, după „da”-ul lui Alex: import final, procesele aplicate în aceeași sesiune, Planning și Health pe doar citire | Tudor + Mike | **luni 11.01.2027, dimineața** | pe Planning nu se mai scrie nimic de la data asta |
| 11 | Planning și Health rămân doar de citit, apoi Alex le închide (nu le șterge) | Alex | 25.01 | – |
| 12 | Review: de câte ori s-a întors cineva în Trello, câte conflicte, ce lipsește Roxanei; decizia pentru Andreea și telefon | Radu + Elena, cu Alex | 08.02 | 3 cifre și o recomandare |

**Momentul de trecere, clar:** până pe 11.01 Trello Planning e sursa, iar Destinația e o copie de probă. Pe 11.01, într-o singură sesiune, sursa devine Destinația. Dacă proba (pasul 7) arată o lipsă care o trimite pe Roxana sau pe Alex înapoi în Trello, trecerea se amână cu o săptămână, pe 18.01, nu mai mult.

**De ce 11.01 și nu 04.01 (ținta din v3):** pe 04.01 ar trebui să trecem fără probă, iar pauza de sărbători (21.12–11.01) e exact timpul în care se pot construi pașii 3–6 fără să rupem munca vie. Pe 11.01 se reia și calendarul de social media, deci Roxana pornește anul direct în Destinație.

---

## 5. Decizii pentru Alex (4)

1. **Două depozite: echipa (tu, Roxana, agenții) și al tău (personal, sănătate, coaching 1:1, destinația și cifra), ambele repo-uri GitHub private?** *Recomand da.* E singura cale prin care partea ta personală nu ajunge niciodată pe Mac-ul Roxanei. Alternativa (Supabase, varianta C) e mai rapidă la sincronizare, dar rescrie tot ce am construit și cere conturi și reguli de acces.
2. **Ce vede și ce face Roxana:** vede tot ce e business, inclusiv numele clienților (le emite facturile); nu vede partea personală și de sănătate, coaching-ul 1:1, destinația cu cifra și agenda ședinței. Poate adăuga, scrie în jurnal, schimba starea și închide lucruri. Nu poate șterge nimic (nu poate nimeni). *Recomand așa.* Dacă vrei ca ea doar să vadă, se poate, dar atunci tot ce face ea trece tot prin tine.
3. **Trecerea pe luni 11.01.2027**, cu proba 04–08.01, Roxana în aplicație joi 07.01 și Health mutat în aceeași zi, în depozitul tău. WISE și Wise Pipeline rămân în Trello cu Andreea; ne uităm la ele pe 08.02. *Recomand da.*
4. **Semnarea aplicației pentru Mac-ul Roxanei:** un cont Apple Developer (~99 USD pe an) face ca aplicația să se instaleze și să se actualizeze la ea fără avertismente. Fără el merge, dar macOS îi cere „Deschide oricum” la fiecare versiune nouă, iar Mike livrează des. *Recomand contul*, dacă Roxana va lucra zilnic în aplicație. Altfel, pornim fără și decidem pe 08.02.

---

## Surse
1. GitHub Docs, „Permission levels for a personal account repository”: pe un repo privat personal, colaboratorul primește citire și scriere, fără acces doar de citire și fără limitare pe foldere. https://docs.github.com/en/account-and-profile/reference/permission-levels-for-a-personal-account-repository (citit pe 2026-12-20)
2. GitHub Docs, „Repository roles for an organization”: într-o organizație există și rolul Read. https://docs.github.com/en/organizations/managing-user-access-to-your-organizations-repositories/managing-repository-roles/repository-roles-for-an-organization (citit pe 2026-12-20; disponibilitatea pe planul gratuit nu e spusă pe pagină)
3. Supabase Docs, „Row Level Security”: reguli pe rânduri, la nivelul bazei de date. https://supabase.com/docs/guides/database/postgres/row-level-security (citit pe 2026-12-20)
4. Apple Developer, „Sharing CloudKit data with other iCloud users” și „Shared records”: partajarea unei zone sau a unei ierarhii de înregistrări, cu participanți pe citire sau citire și scriere, toți cu cont iCloud. https://developer.apple.com/documentation/cloudkit/sharing-cloudkit-data-with-other-icloud-users (pagina se încarcă doar cu JavaScript; rezumatul nu e verificat pe text, Mike îl confirmă dacă alegem B)
5. Interne: D-106, D-109, D-110, D-111, D-140, D-141, D-142; [aplicatie-destinatie-v1-trello.md](aplicatie-destinatie-v1-trello.md) (v3), [spatiu-comun-v0.md](spatiu-comun-v0.md), `apps/destinatie/README.md`.
