# „Alte valori importante pentru mine” pe pagina Despre, spec v1

Ioana, 2026-12-17.

**Ce a decis Alex (17.12):**
- Cele trei cărți de sticlă, „Rezultate”, „Colaborare” și „Umanitate”, **rămân exact cum sunt**, cu rotația lor. În cuvintele lui: „acela este outcome-ul oricărei intervenții”.
- Lista nouă, cu cele 4 valori și propozițiile lui, e un bloc separat, cu titlul „Alte valori importante pentru mine”.

**Fișierele:**
- Mock-up: `mock-v1.html`, cu variantele `#a` și `#b` (comutatorul e jos pe pagină).
- Generator: `gen.mjs`. Pornește de la pagina Despre live și adaugă doar blocul nou. Cu `node gen.mjs --capturi` scoate și capturile.
- Capturi, în `capturi/`: `a-desktop`, `a-375`, `b-desktop`, `b-375`, câte un detaliu pentru fiecare și testul `--force-dark-mode` pentru A și B.

În mock am pus deja propoziția nouă de sus („Coaching pentru echipe, grupuri și oameni.”, Alex, 17.12), ca să se vadă pagina așa cum va fi. Restul paginii e cel de pe site.

## 1. Datele (`content/despre.md`)

`valori` (cărțile) **nu se schimbă**. Adăugăm un câmp nou, în același format ca `parcurs` și `formare` (titlu + listă):

```yaml
# Alte valori, sub cărți (Alex, 2026-12-17, cuvintele lui). Pentru fiecare: nume (obligatoriu) și text (poate lipsi; fără text apare doar numele).
alte_valori:
  titlu: "Alte valori importante pentru mine"
  lista:
    - nume: "Innovation"
      text: "Te poți baza pe faptul că îmi place să găsesc soluții la situații deosebite."
    - nume: "Continuous Learning"
      text: ""            # o cerem de la Alex
    - nume: "Autenticitate"
      text: "Spun ce gândesc și încerc să mă păstrez în armonie cu ceilalți."
    - nume: "Încredere & Respect"
      text: "Am foarte multă încredere în oameni și în intențiile lor și îmi doresc să transmit asta în lume pentru a ne ajuta să fim mai buni unii cu ceilalți."
```

Textele sunt ale lui Alex. Am făcut doar două ajustări de formă: majusculă la început și punct la final. Din „Innovation este una dintre ele - te poți baza…” a rămas propoziția de după cratimă.

Reguli pentru build (Mike):
- `text` gol sau lipsă: nu apare niciun `<p>` și nu rămâne spațiu gol.
- `nume` lipsă: avertisment (`warn`), iar valoarea respectivă sare.
- `lista` goală sau lipsă: blocul nu apare deloc.
- `titlu` lipsă: titlul implicit e „Alte valori importante pentru mine”.
- Fără `style=""` inline, pentru că CSP-ul site-ului îl blochează. Semnul din fața fiecărei valori e un pseudo-element din CSS.

## 2. A · În cardul misiunii (recomandarea mea)

**Ideea:** misiunea și cărțile rămân neatinse, în primul rând al cardului. Sub ele, după o linie subțire, vine un rând nou pe toată lățimea, cu titlul mic „Alte valori importante pentru mine” (același stil ca „Misiunea mea”) și cele 4 valori.

Așa, cărțile rămân obiectul vizual al cardului, iar lista e text de citit, subordonat lor.

**Layout**
- **Desktop (≥ 1100 px):** 4 coloane egale, cu 32 px între ele, și 26 px între rândul misiunii și blocul nou.
- **Tabletă (761–1099 px):** misiunea, cărțile, apoi lista pe 2 coloane.
- **Telefon (≤ 760 px):** misiunea, cărțile, apoi lista pe o coloană, cu 16 px între valori.
- **O valoare:** un semn de 12 px, apoi numele în Inter Tight 600 (19 px pe desktop, 18 px pe telefon), apoi propoziția la 17 px / 1,55, în `--text`.
- **De ce Inter Tight la nume:** Sora nu coboară sub 26 px, iar numele aici sunt mici.

**Semnul e același la toate valorile** (gradientul Sora: cer → lavandă → piersică, ca inelul orbitei). L-am vrut intenționat fără culori diferite. Altfel ar fi părut o legendă pentru cărți, iar cărțile (outcome-ul) și lista (alte valori) sunt lucruri diferite.

**Fără mișcare nouă.** Singura mișcare din card rămâne rotația cărților.

## 3. A doua direcție · B · Card propriu

**Ideea:** cardul misiunii rămâne exact ca azi. Imediat după el vine un card nou:
- **Desktop:** titlul mare în stânga (Sora 200, ca „Parcursul meu profesional”) și valorile pe 2 × 2 în dreapta, despărțite prin linii, ca lista de formare.
- **Tabletă:** titlul deasupra, valorile pe 2 coloane.
- **Telefon:** titlul deasupra, valorile pe o coloană.

**Când e mai bună:** dacă Alex vrea ca valorile să se vadă ca o secțiune în sine. Prețul e o pagină cu un card în plus. Lista cântărește și mai mult lângă cărți: un titlu mare pe trei rânduri concurează mai mult cu ele decât eticheta mică din A.

## 4. De ce recomand A
- Cărțile rămân singurul obiect al cardului, iar blocul nou e text care nu se mișcă. Nu concurează cu ele.
- Misiunea, outcome-ul și valorile stau împreună, într-un singur card. Pagina rămâne compactă, iar Alex vrea compact.
- Pentru Mike e cea mai mică schimbare: un `<div class="alte">` în plus în secțiunea `.mission` și câteva reguli CSS. Cărțile nu se ating.

## 5. De întrebat pe Alex (prin Tudor)
1. A sau B?
2. Propoziția pentru Continuous Learning.
3. Două nume sunt în engleză (Innovation, Continuous Learning) și două în română. Le lăsăm cum le-a scris el? Eu nu le schimb fără el.

## 6. Ce am verificat
- **Chrome headless, la 1440 și 375 px:** fără depășire orizontală, niciun element ieșit din ecran, fără erori JS.
- **`--force-dark-mode`:** pagina rămâne pe Lumină (`color-scheme: only light`, ca site-ul).
- **Contrastul:** textul stă pe sticla de citit de 93 % (`glass-read`), deci peste 15:1.
- **Mock-ul:** am scos capsula și panoul Contact, ca datele de contact să nu ajungă în repo.
- **Observație în afara temei, pentru Mike:** în capturi, căciula lui „ă” din „sursă” (Sora 200, titlul misiunii) pare deplasată. Merită verificat pe site, pe Mac și pe iPhone.
