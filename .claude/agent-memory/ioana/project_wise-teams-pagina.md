---
name: wise-teams-pagina
description: T-066, pagina Wise Teams din Innovations (draft pe ramura ioana/wise-teams-pagina, 2026-12-03); marcajele „lipsa”, capcanele build-ului
metadata:
  type: project
---

Adăugat: 2026-12-03

- 2026-12-03: T-066 Wise Teams (ramura ioana/wise-teams-pagina): pagina din Innovations în tema site-ului, pe șablonul Alignment; parteneriatul = două nume legate de un fir (static); simbol nou `parteneriat` (două inele). Golurile din text = `<span class="lipsa">` cu chenar punctat în `--human` („așteaptă decizia lui Alex”). Capcane: pagina-html.mjs oprește build-ul la orice „https://” din pagină, și în comentariile HTML (linkul spre site-ul Wise cere o schimbare la Mike); butoanele de contact apar doar cu CONTACT_WHATSAPP/CONTACT_EMAIL, deci pentru capturi pun valori de test în env; worktree-ul n-are node_modules: symlink, șters înainte de commit.
- 2026-12-03 (runda 2): ALEX: „Andreea este partenerul meu și suntem egali în tot ceea ce facem.” Deci pe orice material Wise: fără „eu aduc / ea aduce”, fără „împreună cu” care face din ea ajutorul; semnul cu cele două nume perfect simetric (aceeași mărime, greutate, culoare), ordine alfabetică după prenume (Alex, Andreea). Site-ul Wise: thewise.team; build-ul are acum LINKURI_PERMISE în site/pagina-html.mjs (de revizuit de Mike).
- 2026-12-03 (runda 3): ALEX a respins A și B („Oferă informații irelevante”) și a aprobat varianta scurtă: fără subtitlu, promisiunea într-o frază, parteneriatul = doar cele două nume + „Parteneri egali.”. LECȚIE: cât mai puțin text; tot ce nu ajută vizitatorul să decidă iese.
- 2026-12-03: SURSA CANONICĂ WISE (a lui Alex și a Andreei, cu aceeași autoritate): iCloud `The-Wise-proiect/00-Instructiuni-proiect-The-Wise.md`, „Reguli de limbaj și design”. O citesc înainte de ORICE text sau vizual Wise: fără interpuncte, fără bile decorative și rețele de puncte și linii (excepții: sigla și drumul punctat din raport), limbaj permisiv, fără promisiuni, fără durate pe drum, vocabularul etapelor (Suntem aliniați, Avansăm eficient, Livrăm consecvent, Construim viitorul; destinația „O echipă emergentă”; „Oglinda comună”). Semnul parteneriatului e acum tipografic: numele simetrice față de o linie fină.
- 2026-12-03: Așteaptă: răspunsurile lui Alex la cele 8 întrebări ale Mariei (team/maria/documente/pagina-wise-teams-v1.md), A/B (subtitlu, parteneriat), linkul Wise, acordul Andreei. Înainte de publicare: zero `class="lipsa"` și imaginea de previzualizare (node previzualizare.mjs wise-teams). Legat de [[alignment-viu]] (același șablon) și [[brand-wise]] (aici NU se folosește).
