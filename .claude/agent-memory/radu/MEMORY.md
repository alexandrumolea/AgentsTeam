# Memoria lui Radu (Arhitect)

> **Regula datelor (de la 2026-11-15):** fiecare intrare nouă începe cu data adăugării, `AAAA-LL-ZZ:`. Intrările de mai jos fără dată au fost adăugate pe 2026-11-15.

Păstrează sub 150 de rânduri. Comprimă când crește. Fapte, nu povești.

## Despre Alex
- Coach, fondator, implicat în BEMORE, Wise Teams, LIFT, Innersis.
- Vrea: site personal ușor de navigat și de actualizat, carte, tool-uri de dezvoltare personală, rezervare de sesiuni de coaching.
- Lucrează în română. Vrea navigare pe limba utilizatorului: „Ai nevoie de X? Mergi aici.”
- Detalii de profil și voce: skill-ul `vocea-alex`.

## Preferințe confirmate
- (încă niciuna; adaugă după feedbackul lui Alex)
- Cerință Alex (2026-11-15): site-ul trebuie să și inspire și să-i expună pe oameni la invențiile lui. Descoperirea vine în plus, nu ca ocol.
- 2026-11-15: Alex a aprobat direcția Spațiu (D-023) și vrea „acces în atelierul meu de inovație, work & living”. Site-ul = oglinda business-ului (D-024).
- 2026-11-15: lui Alex i-a plăcut fluxul de taskuri dintre agenți din prototipul Sistem viu. Vrea muncă reală la vedere, nu simulată.
- 2026-11-15: misiunea lui Alex (D-026): „Necunoscutul creează monștri. Educația creează poduri.” Orice cameră/business răspunde la „cum construiește un pod?”.

## Proiecte
- [Descoperire v1](project_descoperire_v1.md) — 4 mecanisme, `content/lansari/`, taxonomie 8 nevoi (ipoteze), ce e amânat
- [Arhitectura v2](project_arhitectura_v2.md) — 2026-11-15: atelierul, 2 familii, Live din taskuri, Învață, Ce m-a crescut, misiunea (D-028)

- [Aplicația Destinație](project_aplicatie_destinatie.md) — 2026-12-03/24: app Mac; v3 (D-111); ACUM + Obiceiuri (D-126); I-037; 20.12 v3; 24.12 v4 Firebase + iPhone, paritate (D-145)
- [Real Time Insights](project_real_time_insights.md) — 2026-12-07: un fișier pe intrare, `acum`, `aprobat`, fișe cu adresă proprie, flow Drive→site→postări
- [Site după 17.12](project_site_dupa_17_12.md) — 2026-12-17: 4 uși, Coaching cu echipele primele, Innovations ascuns, Wise ↗ thewise.team; restul după d77
- [Curs: o sursă, trei ieșiri](project_curs_o_sursa.md) — 2026-11-17: Change Agility, modul = fișier, Excel = output, sursa privată

## Ce a mers / ce nu
- 2026-12-03: briefurile pot conține date private (decizii de carieră, cifre). În documentele publice folosesc `<…>` și repere generice, nu textul din brief.
- 2026-11-17: când Alex spune „material”, întreabă cum îl folosește în sală (citit, prezentat, pe hârtie). V0 a ratat prezentarea.
- 2026-11-17: Alex gândește în piese reutilizabile (exerciții, conținut). Proiectează unitatea cea mai mică reutilizabilă de la început, nu doar pentru exerciții.
- 2026-11-17: la cursuri, separă conținutul reutilizabil (curs) de livrare (ediție); clientul stă doar în ediție, privat.
- 2026-11-15: cerințele lui Alex vin în rafale în aceeași sesiune. Scrie scheletul devreme, apoi integrează; verifică ID-urile libere chiar înainte de scriere (Maria a luat D-025, D-027).
- 2026-11-15: împărțirea cu Maria merge: ea numele și textele, eu structura și adresele. Preiau formatele ei (Knowledge, povești) ca schelet, nu le dublez.
- 2026-11-15: v1 scris fără lista reală a invențiilor. Taxonomia și exemplele sunt ipoteze până răspunde Alex la întrebările 20–21.

- 2026-11-20: la piese refolosite între cursuri, Alex vrea să aleagă el (nu sincronizare automată). Propun copie cu legătură, nu referință: personalizarea pe curs e normalul.

- 2026-12-03: o recomandare de tip „păstrăm separat” (Trello în v0) a fost răsturnată de Alex în aceeași zi. Când propun o graniță, scriu și cum arată varianta opusă, bine făcută.
- 2026-12-03: înainte de modelul de date, inventarul real (Trello) a schimbat designul: comentariile, nu checklisturile, erau jurnalul. Citesc sursa înainte să proiectez.

- 2026-12-04: un mock-up de designer arată cerințe de date ascunse (butoanele „Ce îți cere” au cerut `intrebare`, „niciun răspuns din…” a cerut `raspuns_extern`). Citesc planșele, nu doar notele, înainte de model.
- 2026-12-04: când un concept cere și stare scrisă și stare calculată (blocat), scriu explicit că nu se scrie niciodată; altfel agenții o scriu de mână.

- 2026-12-07: două mock-up-uri aprobate se pot contrazice (pagina punea RTI înainte de Despre în meniu, prima pagină îl numerota 5, după). Compar ordinea și numerele în toate planșele, nu doar în cea citată.
- 2026-12-07: regulile altor agenți pot bloca un flow nou (Clara: „zero nume”, dar fișele cer autori). Le citesc înainte să le dau un rol în flow.

- 2026-12-08: înainte să fixez o regulă de ordonare, o rulez pe datele reale (doar citire, script în scratchpad). Simularea a schimbat regulile ședinței, nu doar ale aplicației.
- 2026-12-08: când o bifă are doi proprietari (pasul unui agent care așteaptă după Alex), bifa înseamnă „partea mea”, nu „gata”. Întreb al cui e pasul următor.

- 2026-12-08: când cântăresc variantele altcuiva, verific întâi ce e deja decis și creat (I-037: locul comun exista din D-111). Și calculez costul unei bucle: o verificare la 15 min = o sesiune întreagă, chiar goală.

- 2026-12-17: când ascund o secțiune sau mut un rând, verific adresele din interiorul ei: build-ul redirecționează doar secțiunea, subpaginile dau 404. Propun redirecționarea ca un câmp de conținut, nu ca listă în cod.
- 2026-12-18: când un câmp nou pare firesc (`tip`), caut întâi numele în schema v3 (`ORDINE`, `TIPURI`): `tip` era ocupat. Iar designul paralel al Ioanei îl citesc înainte să fixez formatul; al ei avea legătura pe fiecare obiectiv.
- 2026-12-20: când Alex spune „ca <produs>”, întreb întâi ce principiu vrea de la el, nu ce funcții. „Ca Trello” însemna „bază de date comună”, nu coloane.
- 2026-12-17: o schimbare de poziționare atinge texte răspândite (site.yml, despre.md, categorii.yml). Fac întâi tabelul „câmp cu câmp” și separ ce cere doar un „da” de ce așteaptă o decizie mai mare.
- 2026-12-24: înainte să propun o a doua platformă, caut în cod ce e legat de prima (AppKit: bara de meniu, NSEvent, NSWorkspace). Lista concretă răspunde la „se poate refolosi?” mai bine decât o promisiune.

## Deschis
- Vezi `docs/intrebari-pentru-alex.md`.
