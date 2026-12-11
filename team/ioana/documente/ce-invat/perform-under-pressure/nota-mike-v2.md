# Perform Under Pressure: fișa de curs, v2 pe capitole (notă pentru Mike)

> Ioana, 2026-12-11. Mock-up: [v2.html](v2.html), generat de `gen-v2.mjs` (`node gen-v2.mjs`, fără argumente: pornește de la `v1.html`, care are markup-ul real al site-ului). Stilurile noi sunt în `assets/pup-v2.css`, peste `assets/site-live.css`. Scriptul mic e `assets/pup-v2.js`. Codul site-ului nu l-am atins. Nu am făcut commit.
> Capturi în `capturi/`: `v2-1440.png` și `v2-390.png` (pagina întreagă), `v2-{1440,390}-{body,mind,imagination,attention-control}.png` (câte un capitol deschis), `v2-{1440,390}-ecran.png` (primul ecran), `v2-{1440,390}-ecran-force-dark.png`.

## Ce s-a schimbat față de v1 (Alex, 11.12)
Alex a cerut ca insight-urile să stea pe cele patru capitole: „Când dai click pe body, să fie informațiile despre body.” Așa că schema Body – Mind – Imagination – Attention control devine navigarea fișei.

1. **Self Reflection** e scurtă: titlul cu Navy SEAL (cu paranteza) și un singur paragraf, cel cu mintea ca „the master”. Pe laptop rămâne lipită în stânga (încape pe ecran, deci `.lung` nu se mai aplică).
2. **Despre ce a fost cursul?** are acum patru butoane de capitol (eticheta: „Schema cursului · alege un capitol”), iar sub ele capitolul deschis. Body e deschis implicit.
   - Butoanele sunt dreptunghiuri rotunjite, cu contur și umbră, ca butoanele din v4. Starea selectată e albastru accent (`--pressed-bg`) cu text alb, cu un vârf spre capitol. Pe laptop sunt pe un rând, legate cu firul punctat al schemei. Pe telefon sunt 2×2.
   - Pe laptop (≥1100px), bara de butoane rămâne lipită sus (`sticky`, `top:92px`) cât citești un capitol lung, pe sticlă (`--glass-read` la 78 % + blur). Când browserul nu are `backdrop-filter` sau omul cere `prefers-reduced-transparency`, fundalul e alb plin. Textul stă oricum pe butoane albe sau albastre, nu direct pe sticlă.
   - Fiecare capitol are titlul mare („2 Mind”, „capitolul 2 din 4”) și, jos, butonul „Mai departe: 3 Imagination ›”. Ultimul capitol duce la Esență.
3. **Esența cursului** stă sub capitole, pe toată lățimea. Pașii 1–3 trăiesc în capitolele lor (cu eticheta „Esența cursului · pasul N din 4”), deci aici nu se repetă textul: e doar ordinea, cu „Îl găsești în Attention control ›”, care deschide capitolul. Pasul 4 („Take the smallest action.”) și „Pe scurt” stau aici, întregi.
4. **Key Insights** nu mai e o secțiune separată: fiecare insight e în capitolul lui, deschis (sunt 1–2 pe capitol, deci nu le mai pliez).
5. **Întrebările cu care plec**: fraza lui Alex („Ritualul de seară mi-a plăcut că include și întrebarea: „La ce trebuie să renunț.””) deasupra, iar cardul „What do I need to let go of?” are contur portocaliu (e întrebarea care i-a plăcut).

## Cum funcționează comutarea
- **Fără script:** patru `input type=radio name=capitol` (vizual ascunse, dar în ordinea de Tab: săgețile schimbă capitolul) + `label`. CSS-ul arată capitolul ales cu `:has()`: `.cs-capitole:has(#c-mind:checked) #p-mind{display:block}`. Regula de ascundere e în `@supports selector(:has(*))`, deci fără `:has` se văd toate capitolele, unul sub altul.
- `Mai departe` și pașii din Esență sunt tot `label for=…`, deci schimbă capitolul fără script.
- **`pup-v2.js` (12 rânduri, locul lui e în `rti.js`):** când schimbi capitolul de mai jos (de pe „Mai departe” sau din Esență), readuce începutul capitolului în ecran: sub butoanele lipite pe laptop, iar pe telefon cu tot cu butoane. Respectă `prefers-reduced-motion`.
- Verificat (Chrome headless, 1440 și 390): clic real pe fiecare buton deschide doar capitolul lui; „Mai departe” aduce capitolul sub butoane; săgeata dreapta din grup trece la capitolul următor; nimic nu iese din ecran; nicio cerere în afară, nicio eroare; toate țintele au ≥44px; sub 16px sunt doar etichetele uppercase și cifrele din cercuri (decorative, `aria-hidden`); cu `--force-dark-mode` fișa rămâne albă.

## Ce refolosești de pe `mike/fisa-pup` (edf251d)
Aproape tot, cu trei piese schimbate:

| Pe branch | În v2 |
|---|---|
| Curs fără module (`citesteModul` fără `serie`/`modul`, `candE` în antet, fără `rand()`) | **rămâne** |
| Marcajele `{{…}}`, `((…))`, `==…==`, `~~…~~`, `++…++`, plus `curat()` și `neinchis()` | **rămân** |
| `schema: model` (`schemaModel`, clasele `cs-wir`, `cs-trei`, `cs-ex`, `cs-traseu`, `cs-concl`) | **rămâne neschimbat**, doar că stă în capitolul Mind (în mock-up se numesc încă `pup-`) |
| `idei` (titlu, ideea, cum_aplic) | **rămân**, dar se randează în capitol, deschise (`.cs-ins`), nu pliate |
| `reflectie.text` ca listă + `reflectie.final` | `text` rămâne; `final` nu mai e nevoie (reflecția are un singur paragraf). Cele trei paragrafe despre corp se mută în capitolul Body |
| `intrebari_intro`, `din: ritual`, etichetele din `categorii.yml` | **rămân**; în plus, un marcaj pe cardul evidențiat (propun `accent: true`) |
| `schema: pasi` (capsulele statice + definiția sub Mind) | **se înlocuiește** cu navigarea capitolelor |
| `esenta` randată ca plăci 2×2 în „Despre” | **se înlocuiește** cu banda de sub capitole |
| Key Insights pliate (secțiunea `acc`) pentru acest curs | **se înlocuiește** cu insight-urile din capitole |
| `[[…]]` (link spre model) | nu mai e folosit aici (pasul 3 stă chiar în Mind); poate rămâne pentru alte fișe |

## Modelul de date nou: `capitole`
Propun un câmp `capitole` pe fișa de curs. Dacă există, „Despre ce a fost cursul?” devine navigarea pe capitole, iar `idei` și `insights` se citesc din capitole. Fișele fără `capitole` (Solution Surfers) rămân exact cum sunt.

```yaml
reflectie:
  titlu: "M-a bucurat să descopăr că niște tehnici simple ((pe care le folosesc și eu uneori)) sunt, de fapt, tehnici folosite în antrenamentul Navy SEAL."
  text: ["Aici a fost fascinant pentru mine … ==uneori eu văd mintea ca fiind „the master”==."]

capitole:                          # ordinea din schemă; primul e deschis
  - nume: "{{Body}}"
    id: body                       # id-ul din HTML (c-body / p-body); opțional: o adresă #body
    reflectie: ["Am descoperit …", "El insistă …", "Practic, m-a ajutat să văd ==corpul ca …==. …"]   # pe cald, eticheta „Self Reflection”
    idei: [ {titlu, ideea, cum_aplic}: „The body is the soil…”, „Slow is smooth…” ]
  - nume: "{{Mind}}"
    id: mind
    text: "La minte, este despre capacitatea …"          # fraza mare de sus
    esenta: 3                                             # pasul din `esenta.pasi` care stă aici
    instrumente: [ { schema: model, … } ]                 # exact blocul de pe branch
  - nume: "{{Imagination}}"
    id: imagination
    esenta: 2                                             # singurul conținut: pasul, mare
  - nume: "{{Attention control}}"
    id: attention-control
    esenta: 1
    instrumente:
      - schema: zi                                        # desen nou: ritmul zilei
        miez: "Pentru a-ți antrena skill-ul de a reacționa bine sub presiune, …, iar pentru asta sunt utile ritualuri."
        eticheta: "Recomandare"
        momente:                                          # propoziția lui Alex, așezată pe trei momente
          - { cand: "Dimineața", ce: "20 minute de meditație" }
          - { cand: "La prânz", ce: "o recalibrare" }
          - { cand: "Seara", ce: "20 minute", spre: plec }  # link „Ritualul de seară ↓” la întrebări
        nota: "3 ritualuri în momentele cheie ale zilei pentru a te regenera constant."
    idei: [ „You fall back to the level of your training” ]

esenta: …           # neschimbat; pașii legați de un capitol apar în bandă doar ca „Îl găsești în …”
intrebari_intro: …  # neschimbat
intrebari_plec: …   # + accent: true pe „What do I need to let go of?”
```

Verificări de build care merită: fiecare `esenta: N` există și apare o singură dată; `id`-urile sunt unice; un capitol are cel puțin unul dintre `text`, `reflectie`, `esenta`, `instrumente`, `idei`.

În conținutul de pe branch, blocul `insights` cu ritualurile (**miez** + Recomandare + 3 ritualuri) devine `schema: zi` în Attention control. Textul e același, cuvânt cu cuvânt.

## Texte de interfață noi (le validează Maria)
„alege un capitol”, „capitolul N din 4”, „Esența cursului · pasul N din 4”, „Îl găsești în …”, „Mai departe:”, „Ritualul de seară ↓”, „Key Insights · N” (în capitol).

## CSS
Tot ce e în `assets/pup-v2.css` (cam 150 de rânduri). Partea de model (`pup-s`, `pup-trei`, `pup-ex`, `pup-traseu`, `pup-concl`) e cea din v1, pe care o ai deja ca `cs-`. Cele noi sunt `cs-nav`, `cs-pan`, `cs-refl-c`, `cs-es`, `cs-lead`, `cs-ins`, `cs-zi`, `cs-urm`, `cs-esenta`, `cs-plec-intro`, `cs-a-placut`.

## Ce am pus unde (de confirmat cu Alex)
- **Sus, Self Reflection:** titlul cu Navy SEAL (cu paranteza „(pe care le folosesc și eu uneori)”) și paragraful cu mintea ca „the master”.
- **Body:** cele trei paragrafe despre corp (somatic, control direct asupra fiziologiei, corpul ca instrument la îndemână), pe cald, ca „Self Reflection”. Apoi insight-urile „The body is the soil in which you plant” și „Slow is smooth and smooth is fast”, fiecare cu „Cum o aplic”. „Slow is smooth” l-am pus aici pentru că la Alex fraza vine imediat după paragraful despre corp; apare și în primul exemplu de la Mind, ca răspuns.
- **Mind:** definiția Mind, pasul 3 din Esență (Witness / Intercept / Redirect), modelul Witness – Intercept – Redirect cu cele două exemple și fraza despre circuitele neuronale.
- **Imagination:** doar pasul 2 din Esență, „Visualize who you want to be.”, arătat mare. Alex nu are alt text aici și nu am inventat nimic. Dacă vrea să adauge ceva, aici e locul.
- **Attention control:** pasul 1 din Esență (meditația), apoi insight-ul nou cu ritualurile: fraza despre antrenamentul în afara presiunii, recomandarea pe trei momente (dimineața 20 de minute de meditație, la prânz o recalibrare, seara 20 de minute) și „3 ritualuri…”. Apoi „You fall back to the level of your training”: l-am pus aici, nu la Mind, pentru că spune același lucru ca ritualurile (te antrenezi dinainte).
- **Sub capitole, Esența:** ordinea celor 4 pași; pașii 1–3 duc la capitolele lor, pasul 4 („Take the smallest action.”) și „Pe scurt” stau aici.
- **Jos, Întrebările cu care plec:** fraza despre „La ce trebuie să renunț.” deasupra, apoi cele 3 întrebări din ritualul de seară; a treia are contur portocaliu.
