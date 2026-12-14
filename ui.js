// Switchr: UI behaviors (mobile menu, theme toggle, scroll reveal, scrollspy, tabs, lightbox).
(function () {
  'use strict';
  var doc = document, root = doc.documentElement;
  var all = function (sel, el) { return Array.prototype.slice.call((el || doc).querySelectorAll(sel)); };
  var reduced = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  // ---- sync sticky header height (--header-h) for jump-bar / side-nav / doc-toc
  var topHeader = doc.querySelector('header[data-top], header.top');
  var syncHeaderHeight = function () {
    if (!topHeader) return;
    var h = topHeader.offsetHeight;
    if (h > 0) root.style.setProperty('--header-h', h + 'px');
  };
  syncHeaderHeight();
  window.addEventListener('resize', syncHeaderHeight);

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

  // ---- light / dark theme toggle (Dark Studio #0F1218 is default)
  all('[data-theme-toggle]').forEach(function (btn) {
    btn.addEventListener('click', function () {
      var light = root.getAttribute('data-theme') !== 'light';
      if (light) root.setAttribute('data-theme', 'light'); else root.removeAttribute('data-theme');
      try { localStorage.setItem('switchr.theme', light ? 'light' : 'dark'); } catch (e) { /* private mode */ }
      var meta = doc.querySelector('meta[name="theme-color"]');
      if (meta) meta.setAttribute('content', light ? '#F7F9FC' : '#0F1218');
    });
  });
  if (root.getAttribute('data-theme') === 'light') {
    var tc = doc.querySelector('meta[name="theme-color"]');
    if (tc) tc.setAttribute('content', '#F7F9FC');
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

  // ---- scrollspy for .side-nav, .doc-toc, and .jump-bar
  all('.side-nav, .doc-toc, .jump-bar').forEach(function (nav) {
    var links = all('a[href^="#"]', nav), targets = [];
    links.forEach(function (a) {
      var id = a.getAttribute('href').slice(1);
      if (!id) return;
      var t = doc.getElementById(decodeURIComponent(id));
      if (t) targets.push({ a: a, t: t });
    });
    if (!targets.length) return;
    var scrollContainer = nav.classList.contains('jump-bar')
      ? (nav.querySelector('.jump-bar-in, .wrap, .in') || nav)
      : nav;
    var current = null, ticking = false;
    var update = function () {
      ticking = false;
      var headerH = parseFloat(getComputedStyle(root).getPropertyValue('--header-h'))
        || parseFloat(getComputedStyle(root).getPropertyValue('--top-h'))
        || 64;
      var line = headerH + (nav.classList.contains('jump-bar') ? 120 : 96);
      var on = targets[0];
      for (var i = 0; i < targets.length; i++) {
        if (targets[i].t.getBoundingClientRect().top <= line) on = targets[i];
      }
      if (window.innerHeight + window.scrollY >= doc.body.scrollHeight - 4) on = targets[targets.length - 1];
      if (on === current) return;
      if (current) current.a.classList.remove('is-on');
      current = on; on.a.classList.add('is-on');
      if (scrollContainer.scrollWidth > scrollContainer.clientWidth + 4) {
        scrollContainer.scrollTo({
          left: on.a.offsetLeft - (scrollContainer.clientWidth - on.a.offsetWidth) / 2,
          behavior: reduced ? 'auto' : 'smooth'
        });
      }
    };
    window.addEventListener('scroll', function () {
      if (!ticking) { ticking = true; requestAnimationFrame(update); }
    }, { passive: true });
    window.addEventListener('resize', update);
    update();
  });

  // ---- accessible tab switching ([data-tab-group])
  all('[data-tab-group]').forEach(function (group) {
    var tabBar = group.querySelector('.tab-bar');
    var tabs = all('[data-tab]', group);
    var panels = all('[data-panel]', group);
    if (!tabs.length || !panels.length) return;

    if (tabBar && !tabBar.hasAttribute('role')) tabBar.setAttribute('role', 'tablist');

    var activate = function (id, moveFocus) {
      tabs.forEach(function (tab) {
        var on = tab.getAttribute('data-tab') === id;
        tab.classList.toggle('is-active', on);
        tab.setAttribute('aria-selected', on ? 'true' : 'false');
        tab.setAttribute('tabindex', on ? '0' : '-1');
        if (on && moveFocus) tab.focus();
      });
      panels.forEach(function (panel) {
        var on = panel.getAttribute('data-panel') === id;
        panel.classList.toggle('is-active', on);
        if (on) panel.removeAttribute('hidden'); else panel.setAttribute('hidden', '');
      });
    };

    var initial = null;
    tabs.forEach(function (tab) {
      if (!tab.hasAttribute('role')) tab.setAttribute('role', 'tab');
      if (tab.classList.contains('is-active') && !initial) initial = tab.getAttribute('data-tab');
    });
    panels.forEach(function (panel) {
      if (!panel.hasAttribute('role')) panel.setAttribute('role', 'tabpanel');
    });
    activate(initial || tabs[0].getAttribute('data-tab'), false);

    tabs.forEach(function (tab, idx) {
      tab.addEventListener('click', function () {
        activate(tab.getAttribute('data-tab'), false);
      });
      tab.addEventListener('keydown', function (e) {
        var next = null;
        if (e.key === 'ArrowRight') next = (idx + 1) % tabs.length;
        else if (e.key === 'ArrowLeft') next = (idx - 1 + tabs.length) % tabs.length;
        else if (e.key === 'Home') next = 0;
        else if (e.key === 'End') next = tabs.length - 1;
        if (next !== null) {
          e.preventDefault();
          activate(tabs[next].getAttribute('data-tab'), true);
        }
      });
    });
  });

  // ---- accessible full-screen screenshot lightbox ([data-lightbox])
  var lbTriggers = all('[data-lightbox]');
  if (lbTriggers.length) {
    var modal = null, lbImg = null, lbCap = null, lbClose = null, lastFocus = null;

    var ensureModal = function () {
      if (modal) return;
      modal = doc.createElement('div');
      modal.className = 'lb';
      modal.setAttribute('role', 'dialog');
      modal.setAttribute('aria-modal', 'true');
      modal.setAttribute('aria-label', doc.documentElement.lang === 'en' ? 'Screenshot preview' : 'Pratinjau tangkapan layar');
      modal.setAttribute('hidden', '');
      modal.innerHTML =
        '<div class="lb-dialog">' +
          '<div class="lb-bar">' +
            '<span class="lb-cap"></span>' +
            '<button class="lb-close" type="button" aria-label="' + (doc.documentElement.lang === 'en' ? 'Close preview' : 'Tutup pratinjau') + '">' +
              '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M6 6l12 12M18 6 6 18"/></svg>' +
            '</button>' +
          '</div>' +
          '<img class="lb-img" src="" alt="">' +
        '</div>';
      doc.body.appendChild(modal);
      lbImg = modal.querySelector('.lb-img');
      lbCap = modal.querySelector('.lb-cap');
      lbClose = modal.querySelector('.lb-close');

      lbClose.addEventListener('click', closeLightbox);
      modal.addEventListener('click', function (e) {
        if (e.target === modal) closeLightbox();
      });
      doc.addEventListener('keydown', function (e) {
        if (e.key === 'Escape' && modal && !modal.hasAttribute('hidden')) closeLightbox();
      });
    };

    var openLightbox = function (trigger) {
      var imgEl = trigger.tagName === 'IMG' ? trigger : trigger.querySelector('img');
      var src = trigger.getAttribute('data-lightbox');
      if (!src && imgEl) src = imgEl.currentSrc || imgEl.getAttribute('src');
      if (!src) return;
      var cap = trigger.getAttribute('data-lightbox-caption')
        || (imgEl && imgEl.getAttribute('alt'))
        || trigger.getAttribute('aria-label')
        || '';
      ensureModal();
      lastFocus = doc.activeElement;
      lbImg.src = src;
      lbImg.alt = cap;
      lbCap.textContent = cap;
      modal.removeAttribute('hidden');
      doc.body.classList.add('lb-open');
      lbClose.focus();
    };

    var closeLightbox = function () {
      if (!modal || modal.hasAttribute('hidden')) return;
      modal.setAttribute('hidden', '');
      doc.body.classList.remove('lb-open');
      lbImg.src = '';
      if (lastFocus && typeof lastFocus.focus === 'function') lastFocus.focus();
      lastFocus = null;
    };

    lbTriggers.forEach(function (el) {
      var tag = el.tagName;
      if (tag !== 'BUTTON' && tag !== 'A') {
        if (!el.hasAttribute('tabindex')) el.setAttribute('tabindex', '0');
        if (!el.hasAttribute('role')) el.setAttribute('role', 'button');
      }
      el.addEventListener('click', function (e) {
        if (tag === 'A') e.preventDefault();
        openLightbox(el);
      });
      el.addEventListener('keydown', function (e) {
        if ((e.key === 'Enter' || e.key === ' ') && tag !== 'BUTTON' && tag !== 'A') {
          e.preventDefault();
          openLightbox(el);
        }
      });
    });
  }
})();
