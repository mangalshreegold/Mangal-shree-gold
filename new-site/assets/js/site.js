(function () {
  const $ = (s, el = document) => el.querySelector(s);
  const $$ = (s, el = document) => Array.from(el.querySelectorAll(s));

  // Mobile drawer
  const drawer = $('#drawer');
  $$('[data-drawer-open]').forEach((b) => b.addEventListener('click', () => { drawer.classList.add('open'); drawer.setAttribute('aria-hidden', 'false'); }));
  $$('[data-drawer-close]').forEach((b) => b.addEventListener('click', () => { drawer.classList.remove('open'); drawer.setAttribute('aria-hidden', 'true'); }));

  // Search
  const sb = $('#searchBar');
  $$('[data-search-toggle]').forEach((b) => b.addEventListener('click', () => { sb.classList.toggle('open'); if (sb.classList.contains('open')) $('input', sb).focus(); }));

  // Hero slider
  const slides = $$('.slide');
  if (slides.length > 1) {
    const dots = $$('.slide-dots button');
    let i = 0; let timer;
    const go = (n) => { slides[i].classList.remove('active'); dots[i] && dots[i].classList.remove('active'); i = (n + slides.length) % slides.length; slides[i].classList.add('active'); dots[i] && dots[i].classList.add('active'); };
    const start = () => { clearInterval(timer); timer = setInterval(() => go(i + 1), 6000); };
    dots.forEach((d, n) => d.addEventListener('click', () => { go(n); start(); }));
    start();
  }

  // Tabs
  $$('[data-tabs]').forEach((wrap) => {
    const btns = $$('[data-tab]', wrap);
    btns.forEach((b) => b.addEventListener('click', () => {
      btns.forEach((x) => x.classList.toggle('active', x === b));
      $$('.tab-panel', wrap).forEach((p) => p.classList.toggle('active', p.id === b.dataset.tab));
    }));
  });

  // Product gallery
  const main = $('.pd-main img');
  $$('.pd-thumbs button').forEach((b) => b.addEventListener('click', () => {
    $$('.pd-thumbs button').forEach((x) => x.classList.remove('on'));
    b.classList.add('on');
    main.src = b.dataset.src;
  }));
  const pm = $('.pd-main');
  if (pm) {
    pm.addEventListener('mousemove', (e) => { const r = pm.getBoundingClientRect(); main.style.transformOrigin = `${((e.clientX - r.left) / r.width) * 100}% ${((e.clientY - r.top) / r.height) * 100}%`; main.style.transform = 'scale(1.8)'; });
    pm.addEventListener('mouseleave', () => { main.style.transform = ''; });
  }

  // Lightbox
  const lb = $('#lightbox');
  const groups = $$('[data-lightbox]');
  if (lb && groups.length) {
    let idx = 0;
    const img = $('img', lb); const cap = $('.lb-cap', lb);
    const show = (n) => { idx = (n + groups.length) % groups.length; img.src = groups[idx].getAttribute('href'); cap.textContent = groups[idx].dataset.caption || ''; };
    groups.forEach((a, n) => a.addEventListener('click', (e) => { e.preventDefault(); show(n); lb.classList.add('open'); }));
    $('.lb-close', lb).addEventListener('click', () => lb.classList.remove('open'));
    $('.lb-prev', lb).addEventListener('click', () => show(idx - 1));
    $('.lb-next', lb).addEventListener('click', () => show(idx + 1));
    lb.addEventListener('click', (e) => { if (e.target === lb) lb.classList.remove('open'); });
    document.addEventListener('keydown', (e) => { if (!lb.classList.contains('open')) return; if (e.key === 'Escape') lb.classList.remove('open'); if (e.key === 'ArrowLeft') show(idx - 1); if (e.key === 'ArrowRight') show(idx + 1); });
  }

  // Shop filters (mobile)
  const filters = $('.filters');
  $$('[data-filter-toggle]').forEach((b) => b.addEventListener('click', () => filters && filters.classList.toggle('open')));
  const sortSel = $('#sortSelect');
  if (sortSel) sortSel.addEventListener('change', () => { const u = new URL(location.href); u.searchParams.set('sort', sortSel.value); u.searchParams.delete('page'); location.href = u; });

  // Reveal on scroll
  if ('IntersectionObserver' in window) {
    const io = new IntersectionObserver((entries) => entries.forEach((en) => { if (en.isIntersecting) { en.target.classList.add('in'); io.unobserve(en.target); } }), { threshold: 0.12 });
    $$('.reveal').forEach((el) => io.observe(el));
  } else { $$('.reveal').forEach((el) => el.classList.add('in')); }
})();
