// Real Time Insights: fișa ca panou pe pagină (popover), peste filtrele CSS. Fără script, fiecare link duce la pagina fișei.
// - un clic pe o intrare (sau pe „Mai nou / Mai vechi”) deschide fișa pe loc, iar adresa devine /real-time-insights/#<slug>;
// - /real-time-insights/#<slug> deschide fișa la încărcare (linkul se poate trimite);
// - „Mai nou / Mai vechi” merg doar prin intrările care se văd după filtre.
(() => {
  const fisa = slug => slug && document.getElementById('f-' + slug);
  const vizibile = () => [...document.querySelectorAll('.fir .pas')].filter(li => li.offsetParent !== null).map(li => li.id);
  const deschide = (slug, din) => {
    const f = fisa(slug); if (!f || !f.showPopover) return false;
    if (din && din !== f && din.matches(':popover-open')) din.hidePopover();
    f.showPopover();
    history.replaceState(null, '', '#' + slug);
    return true;
  };
  document.addEventListener('click', e => {
    const a = e.target.closest('a[data-f]');
    if (!a || e.metaKey || e.ctrlKey || e.shiftKey || e.button) return;
    if (deschide(a.dataset.f, a.closest('[popover]'))) e.preventDefault();
  });
  document.querySelectorAll('.fisa').forEach(f => {
    f.addEventListener('beforetoggle', e => {
      if (e.newState !== 'open') return;
      const v = vizibile(), i = v.indexOf(f.id.slice(2));
      f.querySelectorAll('.f-nav a[data-dir]').forEach(a => {
        const t = i < 0 ? null : v[i + Number(a.dataset.dir)];
        a.hidden = !t;
        if (t){ a.dataset.f = t; a.href = location.pathname.replace(/[^/]*$/, '') + t + '/'; }
      });
    });
    f.addEventListener('toggle', e => {
      if (e.newState === 'closed' && location.hash === '#' + f.id.slice(2) && !document.querySelector('.fisa:popover-open')) history.replaceState(null, '', location.pathname + location.search);
    });
  });
  // reperul de an se ascunde când filtrele nu lasă nicio intrare din anul lui (fără script rămâne, e doar un reper)
  const ani = () => document.querySelectorAll('.fir .an').forEach(an => {
    let x = an.nextElementSibling, are = false;
    for (; x && !x.classList.contains('an'); x = x.nextElementSibling) if (x.offsetParent !== null) { are = true; break; }
    an.hidden = !are;
  });
  document.addEventListener('change', e => { if (e.target.matches('input[type=radio]')) ani(); });
  ani();
  const h = decodeURIComponent(location.hash.slice(1));
  if (h) deschide(h);
})();

// Fișa unui curs pe module: săgețile pachetului „Întrebările cu care plec” (fără script, cardurile se derulează cu degetul
// sau cu trackpad-ul, iar săgețile nu apar) și rândul de module, centrat pe modulul curent când nu încape pe ecran.
(() => {
  const lin = matchMedia('(prefers-reduced-motion: reduce)');
  document.querySelectorAll('.modul .pachet').forEach(p => {
    const c = p.querySelector('.carti'), nr = p.querySelector('.nr'), nav = p.querySelector('.p-nav'), n = c.children.length;
    // săgețile știu un singur rând de cărți; cu mai multe grupuri (fișa pe capitole) cărțile se derulează doar cu degetul
    if (n < 2 || p.querySelectorAll('.carti').length > 1) return;
    nav.hidden = false;
    const pas = () => c.children[1].offsetLeft - c.children[0].offsetLeft;
    const muta = d => c.scrollBy({ left: d * pas(), behavior: lin.matches ? 'auto' : 'smooth' });
    p.querySelector('.nx').addEventListener('click', () => muta(1));
    p.querySelector('.pv').addEventListener('click', () => muta(-1));
    const arata = () => { const capat = c.scrollLeft + c.clientWidth >= c.scrollWidth - 2;
      nr.textContent = (capat ? n : Math.min(n, Math.round(c.scrollLeft / pas()) + 1)) + ' / ' + n; };
    c.addEventListener('scroll', arata, { passive: true });
  });
  const r = document.querySelector('.modul .mod-rand ol'), on = r && r.querySelector('.on');
  if (r && on && r.scrollWidth > r.clientWidth) r.scrollLeft = on.parentElement.offsetLeft - (r.clientWidth - on.offsetWidth) / 2;
  // pe laptop, reflecția rămâne lipită doar dacă încape întreagă pe ecran (altfel finalul ei ar rămâne ascuns cât citești).
  // Măsoară conținutul coloanei, nu coloana: cu .lung, CSS-ul o întinde pe toată înălțimea (recomandarea rămâne lipită în ea).
  const rf = document.querySelector('.modul .lat > .col-r');
  if (rf){ const kids = [...rf.children];
    const v = () => rf.classList.toggle('lung', kids.reduce((h, k) => h + k.offsetHeight + parseFloat(getComputedStyle(k).marginTop || 0), 0) > innerHeight - 128);
    const ro = new ResizeObserver(v); kids.forEach(k => ro.observe(k)); addEventListener('resize', v, { passive: true }); }
})();

// Fișa pe capitole (v2 a Ioanei): capitolele se comută fără script (radio + :has în CSS). Scriptul doar readuce capitolul în ecran
// când îl schimbi de mai jos („Mai departe”, butonul de la întrebări), ca să începi să-l citești de sus.
(() => {
  const g = document.querySelector('.modul .cs-capitole'); if (!g) return;
  const nav = g.querySelector('.cs-nav'), bara = document.querySelector('.top');
  const lin = matchMedia('(prefers-reduced-motion: reduce)');
  g.closest('.modul').addEventListener('change', e => {
    if (!e.target.matches('input[name=capitol]')) return;
    const p = document.getElementById('p-' + e.target.value); if (!p) return;
    const sub = (bara ? bara.getBoundingClientRect().bottom : 0) + 12;
    // pe laptop butoanele stau lipite sus: capitolul începe sub ele; pe telefon arăt din nou și butoanele.
    // Ținta se socotește din locul în care se lipesc butoanele (top din CSS), nu din locul lor de acum: după un capitol lung,
    // unul scurt poate lăsa butoanele deasupra ecranului, nelipite.
    const cs = getComputedStyle(nav), lipit = cs.position === 'sticky';
    const varf = lipit ? p.getBoundingClientRect().top : nav.getBoundingClientRect().top;
    const tinta = lipit ? parseFloat(cs.top) + nav.offsetHeight + 16 : sub;
    if (varf < tinta - 2) scrollTo({ top: scrollY + varf - tinta, behavior: lin.matches ? 'auto' : 'smooth' });
  });
})();
