// Switchr: UI behaviors (mobile menu, theme toggle, scroll reveal, pointer spotlight, scrollspy).
(function () {
  'use strict';
  var doc = document, root = doc.documentElement;
  var all = function (sel, el) { return Array.prototype.slice.call((el || doc).querySelectorAll(sel)); };
  var reduced = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  // ---- mobile menu (<details>): close on Esc, outside click, or link click
  var menu = doc.querySelector('.nav-m');
  if (menu) {
    doc.addEventListener('keydown', function (e) {
      if (e.key === 'Escape' && menu.open) { menu.open = false; menu.querySelector('summary').focus(); }
    });
    doc.addEventListener('click', function (e) {
      if (menu.open && !menu.contains(e.target)) menu.open = false;
    });
    menu.addEventListener('click', function (e) {
      if (e.target.closest && e.target.closest('.nav-panel a')) menu.open = false;
    });
  }

  // ---- light / dark theme toggle (dark #0F1218 is default)
  all('[data-theme-toggle]').forEach(function (btn) {
    btn.addEventListener('click', function () {
      var light = root.getAttribute('data-theme') !== 'light';
      if (light) root.setAttribute('data-theme', 'light'); else root.removeAttribute('data-theme');
      try { localStorage.setItem('switchr.theme', light ? 'light' : 'dark'); } catch (e) { /* private mode */ }
      var meta = doc.querySelector('meta[name="theme-color"]');
      if (meta) meta.setAttribute('content', light ? '#ffffff' : '#0F1218');
    });
  });
  if (root.getAttribute('data-theme') === 'light') {
    var tc = doc.querySelector('meta[name="theme-color"]');
    if (tc) tc.setAttribute('content', '#ffffff');
  }

  // ---- scroll reveal ([data-rv])
  var rv = all('[data-rv]');
  if (rv.length && !reduced && 'IntersectionObserver' in window) {
    var vh = window.innerHeight;
    rv.forEach(function (el) { if (el.getBoundingClientRect().top < vh * 0.94) el.classList.add('is-in'); });
    root.classList.add('rv');
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (en) {
        if (en.isIntersecting) { en.target.classList.add('is-in'); io.unobserve(en.target); }
      });
    }, { rootMargin: '0px 0px -8% 0px', threshold: 0.06 });
    rv.forEach(function (el) { if (!el.classList.contains('is-in')) io.observe(el); });
  }

  // ---- cursor-tracked spotlight on bento tiles
  if (window.matchMedia && window.matchMedia('(pointer: fine)').matches) {
    all('.tile').forEach(function (tile) {
      tile.addEventListener('pointermove', function (e) {
        var r = tile.getBoundingClientRect();
        tile.style.setProperty('--mx', (e.clientX - r.left) + 'px');
        tile.style.setProperty('--my', (e.clientY - r.top) + 'px');
      });
    });
  }

  // ---- scrollspy for .side-nav and .doc-toc
  all('.side-nav, .doc-toc').forEach(function (nav) {
    var links = all('a[href^="#"]', nav), targets = [];
    links.forEach(function (a) {
      var t = doc.getElementById(decodeURIComponent(a.getAttribute('href').slice(1)));
      if (t) targets.push({ a: a, t: t });
    });
    if (!targets.length) return;
    var current = null, ticking = false;
    var update = function () {
      ticking = false;
      var line = (parseFloat(getComputedStyle(root).getPropertyValue('--top-h')) || 64) + 96, on = targets[0];
      for (var i = 0; i < targets.length; i++) {
        if (targets[i].t.getBoundingClientRect().top <= line) on = targets[i];
      }
      if (window.innerHeight + window.scrollY >= doc.body.scrollHeight - 4) on = targets[targets.length - 1];
      if (on === current) return;
      if (current) current.a.classList.remove('is-on');
      current = on; on.a.classList.add('is-on');
      if (nav.scrollWidth > nav.clientWidth + 4) {
        nav.scrollTo({ left: on.a.offsetLeft - (nav.clientWidth - on.a.offsetWidth) / 2, behavior: reduced ? 'auto' : 'smooth' });
      }
    };
    window.addEventListener('scroll', function () {
      if (!ticking) { ticking = true; requestAnimationFrame(update); }
    }, { passive: true });
    window.addEventListener('resize', update);
    update();
  });
})();
