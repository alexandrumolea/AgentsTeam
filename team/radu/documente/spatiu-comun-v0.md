# Spațiul comun al echipei (I-037), v0

**Autor:** Radu · **Data:** 2026-12-08 · **Stare:** propunere (nivel 2, decide Alex) · **Nu construiește nimic.**

> **Pe scurt:** locul comun online există deja: repo-ul privat `destinatie-date` (D-111, creat pe 04.12). Nu-l înlocuim cu Firebase, cu o pagină pe claude.ai sau cu Trello. Îl împărțim în două (echipa / doar Alex), pentru că pe GitHub drepturile sunt pe tot repo-ul, nu pe foldere. Ușa pentru om și mesajele lui merg prin Issues în repo-ul echipei. Agenții se trezesc la fiecare Issue nou (cloud), nu la 15 minute.

## Ce cere Alex
„Flow-ul nostru de lucru aș vrea să fie construit în așa fel încât să pot da acces la această aplicație și altcuiva și să comunicăm cu echipa de agenți într-o echipă și să voi să vă luați informații în timp real de aici și să scrieți în timp real informații noi de aici.” (I-037, 2026-12-08)

Patru nevoi: **(1)** încă un om are acces, **(2)** oamenii și agenții vorbesc în același loc, **(3)** agenții citesc în timp real, **(4)** agenții scriu în timp real.

## 1. Ce avem deja (și se uită ușor)
- **Locul comun online:** `destinatie-date`, repo GitHub privat, doar pentru date (D-111). Planul: folderul de date de pe Mac devine clona lui (T-073, pasul 3), `dest sync` face pull și push, iar aplicația sincronizează la 5 minute. Azi repo-ul conține copia de probă. Folderul real încă nu e clonă.
- **Scrierea:** tot prin `dest`: validare, lacăt, `versiune`, jurnal, commit cu numele celui care scrie. Merge la fel în Claude Code și în Antigravity (D-115), pentru că sunt doar fișiere și git.
- **Conversația pe un lucru:** v3 are deja jurnalul pe fiecare lucru și perechea `dest intreaba` / `dest raspunde`. Firul de mesaje există, doar că e legat de lucru, nu e un chat general.
- **Calendarul:** proba pe 18.12, trecerea pe 04.01.2027. După trecere, Trello Planning iese și dubla evidență dispare. Nu trebuie o soluție nouă ca s-o închidem.

## 2. Variantele, cântărite
| | (a) Pagină pe claude.ai cu bază de date | (b) Firebase / Supabase | (c) Trello sursă unică | **(d) Repo privat, în două (recomand)** |
|---|---|---|---|---|
| Încă un om | da, dacă îi dăm pagina | da, cu cont și reguli | da, azi | da, colaborator pe repo-ul echipei |
| Drepturi pe zone | pe pagină | da, fine | pe board | pe repo: echipa / doar Alex |
| Agenți locali (Claude Code + Antigravity) | doar prin unealta claude.ai, nu și în Antigravity | prin SDK sau server nou, în ambele | prin conector | `dest` + git, deja construit |
| Agenți în cloud | da | da, cu cheie | da, cu conector | da: clonează repo-ul |
| Aplicația de Mac | trebuie rescrisă pe API | trebuie rescrisă pe SDK | devine vedere peste Trello | **nimic nou** |
| Ce se aruncă din T-073 | stratul de date | `dest`, stratul de date, proba 18.12 | D-106 și D-111 | nimic |
| Unde stau datele de sănătate | la încă un terț | la încă un terț | la Trello (ca azi) | doar în repo-ul lui Alex |
| Cost | abonament existent | plan gratuit + mult cod | zero | zero |

**De ce (d):** e singura variantă care nu aruncă munca din ultimele 4 zile și nu redeschide o decizie de acum 4 zile (D-111). Păstrează și „simplu bate complicat”: un singur loc, aceleași fișiere, aceeași comandă. Firebase devine alegerea bună abia când un om lucrează zilnic în aplicație de pe telefon sau de pe web. Atunci mutăm doar repo-ul echipei, iar `dest` rămâne interfața. Așa răspundeam și pe 04.12.

**Ce câștigă (c) și trebuie spus cinstit:** Trello are azi tot ce cere I-037: alt om, telefon, comentarii, drepturi pe board. Dacă „altcineva” e Andreea, spațiul comun pentru Wise există deja: board-ul WISE, care rămâne în Trello (D-106). Atunci I-037 e mai mic decât pare.

## 3. Cum arată (d)

```mermaid
flowchart LR
  subgraph Echipa["repo privat: destinatie-echipa (Alex + al doilea om)"]
    T["taskuri/ (fără sensibil)"]
    D["departamente, luni, semnale"]
    I["Issues = ușa: un mesaj nou"]
  end
  subgraph Alex["repo privat: destinatie-alex (doar Alex)"]
    P["destinatie, an, obiceiuri, Personal, Health, clienți"]
  end
  Om["Al doilea om (web / GitHub pe telefon)"] -->|scrie un Issue| I
  I -->|eveniment GitHub| C["Agent în cloud (task programat cu declanșator GitHub)"]
  C -->|dest nou / dest nota, apoi închide Issue-ul cu ID-ul| T
  C -->|răspunde semnat: „Ana (agent)”| I
  Mac["Aplicația Destinație + sesiunile de pe Mac"] <-->|dest sync| T
  Mac <--> P
```

**Regulile:**
1. **Două repo-uri, nu unul.** Pe GitHub, un colaborator vede tot repo-ul. Accesul nu se poate limita la foldere (sursa 4). Deci tot ce e „doar Alex” stă în alt repo. Aplicația citește din ambele foldere.
2. **Issue-ul e doar ușa, nu locul.** Agentul care se trezește transformă mesajul într-un lucru (`dest nou` sau `dest nota` pe unul existent) și închide Issue-ul cu ID-ul lui. Adevărul rămâne în `taskuri/`, ca Wispr → ședință azi. Altfel reapare dubla evidență.
3. **Fără chat general la început.** Fiecare mesaj ajunge pe un lucru (D-112: buclele se închid). Un fir general devine util abia când sunt 2–3 oameni.
4. **Nimic nu pleacă fără „da”-ul lui Alex.** Agentul din cloud răspunde doar în Issue și scrie în date. Nu trimite emailuri și nu publică.

### Harta zonelor (draft, din cheile fișierelor de azi, fără conținut)
| Fișier | Zona | Notă |
|---|---|---|
| `destinatie.json`, `an.json` | doar Alex | conține decizia de carieră și cifra |
| `obiceiuri/`, `externe/health.json` | doar Alex | personal, sănătate |
| `taskuri/` (după v3) | echipa | cele cu `sensibil` sau arie P1–P4 trec la Alex |
| `luni/`, `semnale.json`, `castiguri.json` | echipa | de verificat: câștigurile pot fi personale |
| `externe/wise.json` | echipa | dacă omul e din Wise |
| **`departamente.json`** | **amestecat** | are cheia `personal` (modulul Personal, D-118): trebuie scoasă în fișier propriu |
| **`azi.json`, `sedinte/`** | **amestecat** | rânduri personale (Suzy) lângă cele de echipă: se împart în două fișiere |

Concluzia: împărțirea înseamnă trei fișiere de despărțit. Nu e o rescriere.

## 4. Trezirea agenților: ce spune documentația
- **Taskurile din cloud** (fostele „routines”) au trei declanșatoare: program, API și GitHub (sursa 1). **API:** un POST la adresa proprie a taskului, cu token în antet și un câmp opțional `text`. Textul ajunge marcat ca date „untrusted”, iar promptul taskului trebuie să spună explicit că acționează pe el. **GitHub:** pull request, release și **issue** (deschis, editat, închis, etichetat…). E nevoie de aplicația Claude pentru GitHub instalată pe repo.
- **Limite:** taskurile din cloud rulează cel mult o dată pe oră pe program (cron mai des e refuzat). Declanșările prin API și „Run now”: 30 pe oră pe task. Evenimentele GitHub au plafoane pe oră, iar ce trece peste se pierde. Funcția e în „research preview” (sursa 1).
- **Identitatea:** taskul aparține contului lui Alex, consumă din abonamentul lui și **tot ce face pe GitHub sau prin conectori apare ca Alex** (sursa 1). Agentul trebuie să-și semneze răspunsul.
- **Ce vede în cloud:** repo-urile clonate și conectorii din claude.ai. Nu vede fișierele locale: memoria privată (`agent-memory-local/`), iCloud și Wispr, dacă nu e conector (sursele 1, 2).
- **Taskurile locale** (aplicația Desktop): rulează doar cu aplicația deschisă și Mac-ul treaz. Din formular, cel mai des o dată pe oră; Claude poate seta și la minut (sursa 2).

## 5. Primul pas, săptămâna asta: proba de trezire (30–45 de minute, Alex + Tudor)
Nu atinge T-073 și nu cere cod.
1. Alex instalează aplicația Claude pentru GitHub **doar** pe `destinatie-date` (repo-ul privat existent). E pasul lui: contul e al lui.
2. Tudor creează un task în cloud, „cutia-de-intrare”, cu declanșator GitHub `issues.opened` pe acest repo, fără conectori. Promptul: citește Issue-ul, răspunde în comentariu ca agentul numit, semnat, și închide Issue-ul. **În probă nu scrie în date**, pentru că repo-ul are încă copia din 04.12.
3. Alex deschide 3 Issue-uri de pe telefon până vineri (de exemplu „Radu, ce rămâne din T-073?”). Măsurăm: în cât timp vine răspunsul, cât de bun e și cât consumă din abonament.

Dacă merge, după trecerea din 04.01: repo-ul se împarte, taskul primește voie să scrie cu `dest`, iar al doilea om e invitat în repo-ul echipei.

## 6. Ce decide Alex (3)
1. **Cine e „altcineva” și ce face în aplicație?** Roxana (de exemplu vede postările aprobate și le bifează publicate), Andreea (Wise: rămâne pe board-ul WISE?) sau un om nou? Și ce **nu** are voie să vadă? De răspuns depinde tot restul.
2. **Rămânem pe D-111 (repo privat), împărțit în două: echipa / doar tu?** Recomand da. Alternativa e să redeschidem decizia pentru Firebase și să mutăm proba din 18.12.
3. **Facem proba de trezire săptămâna asta, cu Issues pe GitHub ca ușă?** Agenții vor răspunde sub numele tău pe GitHub, semnați „(agent)”. Alternativa e să așteptăm un ecran în Destinație, după 04.01.

## 7. Unde văd altfel decât Tudor
1. **„Lipsește un loc comun online”**: nu lipsește. E decis (D-111) și creat (`destinatie-date`, 04.12). Lipsesc legarea lui la folderul real (T-073, pasul 3) și împărțirea pe drepturi.
2. **„Verificare la 15 minute”**: în cloud nu se poate (minimum o oră). Local merge doar cu Mac-ul treaz și aplicația deschisă, deci nu rezolvă „când Alex nu e la calculator”. În plus, fiecare verificare e o sesiune întreagă, chiar și goală: ~50 pe zi din abonamentul lui Alex. Recomand trezirea pe eveniment (Issue nou), plus ședința de dimineață ca plasă.
3. **Pornirea pe eveniment extern**: se poate, cu sursă. API `/fire` sau GitHub (inclusiv Issues). Un webhook oarecare (Trello, de exemplu) are nevoie de un mic intermediar care pune tokenul în antet.
4. **Firebase, „cine ce face rămâne la fel”**: pentru agenți, da, dacă `dest` rămâne interfața. Pentru cod, nu: rescriem stratul de date din aplicație și `dest`, iar proba din 18.12 se mută. Planul gratuit nu e argumentul. Costul real e codul și sănătatea la încă un terț. Nu am verificat limitele planului gratuit.
5. **„Drepturi pe zone”**: corect ca nevoie. Dar pe varianta pe care o avem deja, se rezolvă cu două repo-uri, nu cu reguli în baza de date. Am găsit trei fișiere amestecate (secțiunea 3).
6. **„Variantă web pentru că aplicația nu e semnată”**: prematur. Întâi aflăm cine e omul și ce face. Pentru mesaje și pentru a vedea lucrurile, GitHub pe web și pe telefon ajunge în v0. Un ecran web propriu vine abia când omul lucrează zilnic în el.
7. **„Fir de mesaje comun”**: există pe fiecare lucru (jurnal + `intreaba`/`raspunde`). Lipsește doar ușa din afara Mac-ului. Un chat general ar deveni al treilea loc de adevăr.
8. **Ce lipsea din listă:** agentul din cloud nu are memoria privată a agenților (stă doar pe Mac). Ana sau Suzy nu pot răspunde bine din cloud până nu decidem dacă memoria lor intră în repo-ul „doar Alex”.

## 8. Riscuri
- **Research preview:** declanșatoarele și limitele se pot schimba (sursa 1). Ședința de dimineață rămâne plasa.
- **Identitatea comună:** totul apare ca Alex pe GitHub. Fără semnătura agentului, al doilea om nu știe cu cine vorbește.
- **Injecție prin Issue:** textul unui Issue e date, nu ordine. Promptul taskului spune ce are voie agentul (răspunde, notează, nu trimite nimic), iar al doilea om nu poate cere, printr-un Issue, ce Alex nu a aprobat.

## Surse
1. Claude Code, „Automate work with scheduled tasks” (taskurile din cloud, fostele routines: declanșatoare, `/fire`, evenimente GitHub, limite, identitate, conectori): https://code.claude.com/docs/en/routines (citit pe 2026-12-08)
2. Claude Code, „Schedule recurring tasks in Claude Code Desktop” (local vs. cloud vs. `/loop`, intervalul minim, Mac-ul treaz): https://code.claude.com/docs/en/desktop-scheduled-tasks (citit pe 2026-12-08)
3. Referința API pentru `/fire`, trimisă din sursa 1 (necitită separat): https://platform.claude.com/docs/en/api/claude-code/routines-fire
4. GitHub Docs, „Permission levels for a personal account repository” (colaboratorii au citire și scriere pe tot repo-ul, fără limitare pe foldere): https://docs.github.com/en/account-and-profile/reference/permission-levels-for-a-personal-account-repository (citit pe 2026-12-08)
5. Interne: D-106, D-109, D-111, D-115; `team/radu/documente/aplicatie-destinatie-v1-trello.md` (secțiunile 3 și v3); `apps/destinatie/README.md`.
