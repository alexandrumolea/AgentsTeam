# Biblioteca de exerciții cu care Alex e confortabil

- **Autor:** Andrei (cu Daria) · **Data:** 2026-12-07 · **Stare:** propunere, de bifat de Alex
- **Cererea (Alex, 2026-12-07):** „mai trebuie să facem o bibliotecă de exerciții în echipa Learning Studio, cu care sunt eu confortabil să le refolosesc.”
- **Public:** aici e doar forma și ce are de decis Alex. Lista cu exercițiile, cursurile și clienții stă în repo-ul privat: `privat/biblioteca/candidati.md`.

## Pe scurt

1. **O singură bibliotecă**, cea care există deja: `privat/biblioteca/` (biblioteca core, spec-ul lui Radu, `team/radu/documente/biblioteca-de-baza.md`). Nu facem alt folder.
2. **O singură etichetă nouă, confortul:** *confortabil* (l-a facilitat și îl reia fără să se gândească), *de rafinat* (l-a facilitat și a spus ce schimbă), *nefolosit* (încă nu l-a facilitat). Până răspunde Alex, restul stă pe *de confirmat*.
3. **I-032 intră aici, nu separat.** Tool-urile pe care Alex le întâlnește pe drum sunt exerciții *nefolosite*. Când le facilitează, trec pe *confortabil* sau *de rafinat*. Aceeași listă, același drum: găsit → încercat → păstrat. Două biblioteci ar însemna aceleași exerciții în două locuri.

## Ce am găsit

Inventarul acoperă cursurile din repo-ul privat (Change Agility, programul pentru directori, workshopul strategic Wise) și deck-urile lui Alex din afara repo-ului (Nu o lua personal, Feedback SBIA, Difficult Conversations, Collaboration Studio, Trust & Collaboration, Built to Grow, CliftonStrengths pentru profesori, modulele de leadership din 2026). Doar exercițiile, fără teorie și fără pauze.

| Grupa | Rânduri | Ce înseamnă |
|---|---|---|
| Deja în core | 7 | Trimise de Alex în core: confortabil, doar confirmă |
| Propuse confortabil | 14 | Au dovadă: Alex a spus că a prins, sau le-a refolosit deja în cel puțin două cursuri, livrări ori versiuni, sau au fișă de mecanică separată |
| De rafinat | 3 | Alex a spus după livrare ce n-a mers (lucrul în echipe mari, foresight-ul cu research) |
| De confirmat | 66 | Facilitate probabil o dată, fără un semn de la Alex |
| Nefolosite | 20 | Proiectate pentru livrările din decembrie, scrise după lecțiile din noiembrie, sau aduse de Alex ca idei care îi plac |

Unele rânduri strâng 2–3 exerciții înrudite, deci exercițiile individuale sunt ceva mai multe (în jur de 130).

**Regula pentru „confortabil”:** am pre-completat doar cu o dovadă scrisă în listă. Nu am dat verdicte de calitate. Repetarea (același exercițiu în mai multe cursuri ale lui) e cea mai puternică dovadă: dacă îl ia singur din curs în curs, e deja confortabil.

**Ce se repetă cel mai des la Alex** (fără clienți): check-in-ul cu întrebarea zilei la care revii seara; închiderea în care fiecare alege un singur lucru, cu cine și când; ascultarea fără să intervii; reformularea până celălalt se simte înțeles; practica în triade cu observator. Sunt coloana vertebrală a felului în care facilitează.

**De unit** (același exercițiu, cu nume diferite): mai multe închideri în 3–4 întrebări (cu închiderea din core), check-in-urile și contractul zilei, coaching-ul în perechi (cel puțin 5 variante).

## Schimbarea propusă în spec (n-am făcut-o în generator)

**Varianta A, recomandată, zero cod:** confortul e o etichetă în câmpul `etichete` care există deja (`Confortabil`, `De rafinat`, `Nefolosit`). Editorul are deja filtre-buton pe etichete în „Adaugă din bibliotecă”, deci Alex poate alege din start doar exercițiile confortabile.

**Varianta B, dacă vrem verificare:** un câmp nou pe rândul din `biblioteca.yml`:

```yaml
    confort: confortabil      # confortabil / de rafinat / nefolosit
    folosit: [change-agility 2026-11]   # opțional: unde a fost facilitat
```

Build-ul ar avertiza la o valoare necunoscută. Costă o zi a lui Mike, după ce Radu actualizează spec-ul. Propun B doar dacă A se strică în practică (etichete scrise diferit).

**O excepție de la regula „piesele intră doar din editor”:** exercițiile din deck-uri nu sunt în niciun curs din editor, deci nu pot fi trimise de acolo. După „da”-ul lui Alex, Daria le scrie o fișă scurtă (formatul D-086: inputul lui Alex, mecanica pe scurt, întrebările de debriefing) direct în `privat/biblioteca/harvest/`.

## Ce trebuie să decidă Alex

1. **Eticheta:** confortabil / de rafinat / nefolosit îi sună bine? (Sau alte cuvinte, ale lui.)
2. **Bifa:** cele 14 propuse confortabil (5 minute) și cele 7 din core. Restul, când are timp, pe grupuri; două întrebări deblochează multe rânduri: ce versiune din „Nu o lua personal” a livrat și dacă Trust & Collaboration a fost livrat.
3. **I-032 unit cu biblioteca**, ca *nefolosit*: da sau nu.
4. **Excepția pentru piesele din deck-uri:** Daria le scrie fișa direct în bibliotecă, după „da”.
5. **Varianta A (etichetă) sau B (câmp nou)** pentru spec.

## Cum se ține vie

- După fiecare livrare, la feedbackul trainerului, o singură întrebare în plus: „Ce exercițiu ai lua oricând din nou? Ce ai schimba?” Andrei mută eticheta.
- La revizia trimestrială a hărții cursurilor, Andrei se uită și la bibliotecă: ce exerciții confortabile n-au mai fost folosite, ce nefolosite merită încercate.
- Primele confirmări vin repede: programul pentru directori pe 08.12 și workshopul Wise pe 21.12 folosesc 9 exerciții noi.
