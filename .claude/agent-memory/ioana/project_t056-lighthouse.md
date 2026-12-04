---
name: t056-lighthouse
description: T-056 (2026-11-30): tokenul `acum` pentru text pe portocaliu, regula 44 px doar pe pointer:coarse, cum verific un branch fără server (git archive + Fetch.requestPaused)
metadata:
  type: project
---

Adăugat: 2026-11-30 (mutat din MEMORY.md pe 2026-12-03, fără schimbări de conținut)

- 2026-11-30: T-056 (decizii Lighthouse): textul pe portocaliu = token nou `acum` #A4531A (5,15 pe glass-read, 4,57 pe glass), `punct-inel` rămâne decor. Regula 44 px = pentru deget: o aplic cu `@media (pointer:coarse)`, la mouse accept ≥24 px (WCAG 2.5.8) pe rânduri late. Zona de atingere crește fără mișcare cu padding + margine negativă egale. Verific un branch fără să-l schimb: `git archive <branch>` în scratchpad + symlink la site/node_modules + build; servesc dist din cdp.mjs cu `Fetch.requestPaused` (fără server) și `Page.setBypassCSP` (altfel CSP-ul blochează CSS-ul injectat).
