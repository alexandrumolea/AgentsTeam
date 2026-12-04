// Testele pentru import (v3.9): titlurile cardurilor, scorul, linkurile, autorul comentariilor, potrivirea pas ↔ card.
// Toate exemplele sunt inventate. Rulare: node --test apps/destinatie/cli/teste/*.test.mjs
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { desfaTitlu, scorDin, faraLinkuri, cineComentariu, asemanare, titluScurt, iduri } from '../importa.mjs';

test('titlul cardului: prefixul de dată, scorul, emoji-ul și owner-ul', () => {
  assert.deepEqual(desfaTitlu('09.12 · 👤 Alex · T-069 Postarea despre lut'), { titlu: 'T-069 Postarea despre lut', emoji: '👤', prefix: 'Alex', data: [9, 12], scor: null });
  assert.deepEqual(desfaTitlu('80 · Atelier la o școală'), { titlu: 'Atelier la o școală', emoji: null, prefix: null, data: null, scor: '80' });
  const r = desfaTitlu('🤖 Ioana, Mike · D-112 Fișa atelierului');
  assert.equal(r.prefix, 'Ioana, Mike');
  assert.equal(r.titlu, 'D-112 Fișa atelierului');
  assert.equal(desfaTitlu('💡 Idee · I-016 Seri deschise').titlu, 'I-016 Seri deschise');
  assert.equal(desfaTitlu('💡 I-030 · Cursuri pentru copii').titlu, 'I-030 Cursuri pentru copii');
  assert.equal(desfaTitlu('Februarie · 💡 Teme pentru februarie').emoji, '💡');
  assert.equal(desfaTitlu('✅ Vizita la spațiu (închis, 04.12)').prefix, null);
});

test('scorul D-100 din descriere; „Fără scor” rămâne fără', () => {
  assert.deepEqual(scorDin('**Scor 80** = P 5 × D 4 × (6 − E 2)\n- D 4: (propus de Tudor, confirmă Alex)'), { p: 5, d: 4, e: 2, d_confirmat: false });
  assert.deepEqual(scorDin('**Scor 36** = P 3 × D 3 × (6 − E 2)'), { p: 3, d: 3, e: 2, d_confirmat: true });
  assert.equal(scorDin('**Fără scor încă.** Ce aș propune: P 2 × D 4 × (6 − E 4) = 16.'), null);
});

test('linkurile Trello și Wispr se scot, restul textului rămâne', () => {
  assert.equal(faraLinkuri('vezi https://trello.com/c/abc/12-x și atât'), 'vezi [link scos] și atât');
  assert.equal(faraLinkuri('[cardul](https://trello.com/c/abc) e gata'), 'cardul [link scos] e gata');
  assert.equal(faraLinkuri('notițe: https://notes.wisprflow.ai/shared/xyz.'), 'notițe: [link scos]');
  assert.equal(faraLinkuri('repo: https://github.com/a/b'), 'repo: https://github.com/a/b');
});

test('autorul comentariului (euristic): agenții scriu cu data în față', () => {
  assert.equal(cineComentariu('03.12 (Tudor): ciorna e gata'), 'tudor');
  assert.equal(cineComentariu('2026-12-04 · Tudor (planul Sofiei): slotul e marți'), 'tudor');
  assert.equal(cineComentariu('2026-12-04 · Alex: „Da, confirm.”'), 'alex');
  assert.equal(cineComentariu('2026-11-25: oferta a plecat'), 'tudor');
  assert.equal(cineComentariu('Mi-ar plăcea varianta a doua'), 'alex');
});

test('potrivirea pas ↔ card prinde formele aceluiași cuvânt', () => {
  assert.ok(asemanare('Reînnoirea domeniului atelier.ro', 'Domeniul atelier.ro expiră: reînnoire') >= 0.5);
  assert.ok(asemanare('Vizita la spațiul din centru', 'Bugetul de pornire') < 0.3);
});

test('titlul scurt și ID-urile din text', () => {
  assert.equal(titluScurt('**Pagina „Acum”**: la ce lucrez'), 'Pagina „Acum”: la ce lucrez');
  const lung = 'Aplicația atelierului: construiește pașii 1–7 din planul v3 (stratul de date, comanda, repo-ul privat, importul pe o copie, ecranele), cu proba gata pe 18.12';
  assert.equal(titluScurt(lung), 'Aplicația atelierului: construiește pașii 1–7 din planul v3');
  assert.deepEqual(iduri('T-026 + T-027 și I-018, D-101'), ['T-026', 'T-027', 'I-018', 'D-101']);
});
