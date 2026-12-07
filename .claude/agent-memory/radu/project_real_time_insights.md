---
name: project-real-time-insights
description: Real Time Insights (I-036, D-123) - modelul de conținut (un fișier pe intrare), adresele, flow-ul Drive → Clara → Alex → site → postări; ce așteaptă de la Alex
metadata:
  type: project
---

Adăugat: 2026-12-07

2026-12-07: Arhitectura v1 în `team/radu/documente/real-time-insights-v1.md`. Pe scurt:
- Intrare = `content/real-time-insights/<slug>.md` (doar frontmatter), coperta lângă ea cu același nume; temele în `content/teme.yml` (culori = roluri din tema.yml). Slug fără dată, pentru că „acum citesc” își schimbă data la terminare și adresa e în postări.
- `acum: <procent>` la cel mult o intrare = capsula de pe prima pagină. `aprobat: <data>` = publicat; fără el, ciornă (vizibilă doar cu PREVIZUALIZARE=1).
- Adrese: `/real-time-insights/` și o pagină reală pe fișă `/real-time-insights/<slug>/` (LinkedIn nu citește `#`). Secțiunea `insights`, familie atelier, `vizibil: false` până la lansare.
- Prima pagină: pragul drumurilor de la 4 la 5 (o singură listă), teanc de cărți în scenă (3 locuri), capsula în `.br`.
- Drive: `Real Time Insights/1 În lucru, 2 Gata, 3 Pe site`; folderul e starea.

**Why:** Alex vrea să fie cunoscut pentru învățare; flow-ul lui: citește → Drive → site → postări.
**How to apply:** de urmărit răspunsurile lui Alex: ordinea A (RTI pe 4, Despre ultimul, recomandat) sau B (RTI pe 5); temele; copertele (poza lui sau oficială); excepția de la regula Clarei „fără nume” pentru autori; dacă procentul se actualizează fără aprobare. Vezi [[project-arhitectura-v2]].
