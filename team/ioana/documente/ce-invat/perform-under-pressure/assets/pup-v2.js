// Perform Under Pressure v2 (Ioana, 2026-12-11): capitolele se comută fără script (radio + :has în pup-v2.css).
// Scriptul doar readuce capitolul în ecran când îl schimbi de mai jos (de pe „Mai departe” sau de la întrebări, spre Mind),
// ca să începi să-l citești de sus. Pentru Mike: locul lui e în rti.js.
(() => {
  const g = document.querySelector('.modul .cs-capitole'); if (!g) return;
  const nav = g.querySelector('.cs-nav'), bara = document.querySelector('.top');
  const lin = matchMedia('(prefers-reduced-motion: reduce)');
  g.closest('.modul').addEventListener('change', e => {
    if (!e.target.matches('input[name=capitol]')) return;
    const p = document.getElementById('p-' + e.target.value); if (!p) return;
    const sub = (bara ? bara.getBoundingClientRect().bottom : 0) + 12;
    // pe laptop butoanele stau lipite sus: capitolul începe sub ele; pe telefon arăt din nou și butoanele
    const lipit = getComputedStyle(nav).position === 'sticky';
    const varf = lipit ? p.getBoundingClientRect().top : nav.getBoundingClientRect().top;
    const tinta = lipit ? nav.getBoundingClientRect().bottom + 16 : sub;
    if (varf < tinta - 2) scrollTo({ top: scrollY + varf - tinta, behavior: lin.matches ? 'auto' : 'smooth' });
  });
})();
