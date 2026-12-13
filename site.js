// Switchr: dynamic release feed hydration and interactive utilities.
// Fetches https://raw.githubusercontent.com/sansaks-jpg/switchr-update/main/release-windows.json
// and release.json with graceful fallback to Switchr v0.01 (First Release).
(function () {
  'use strict';

  var RELEASES_LATEST = 'https://github.com/sansaks-jpg/switchr-update/releases/latest';
  var FEED_BASE = 'https://raw.githubusercontent.com/sansaks-jpg/switchr-update/main/';

  var FALLBACK = {
    windows: {
      version: '0.01',
      url: RELEASES_LATEST,
      size_mb: null,
      min_windows: '10.0.19041',
      notes: [
        'Rilis pertama Switchr untuk produksi siaran langsung multi-kamera.',
        'Preview & Program bus dengan transisi Cut, Fade, Wipe, Slide, Stinger, dan T-Bar.',
        'Audio Mixer multi-bus (Master, Bus A–G), EQ, compressor, dan dukungan plugin.',
        'Streaming multi-tujuan (RTMP/SRT), rekaman lokal, MultiCorder, NDI®, dan Kamera Virtual.',
        'Switchr Call untuk tamu jarak jauh, Web Controller ponsel, dan Tally Light.'
      ],
      notes_en: [
        'First release of Switchr for multi-camera live broadcast production.',
        'Preview & Program buses with Cut, Fade, Wipe, Slide, Stinger, and T-Bar transitions.',
        'Multi-bus Audio Mixer (Master, Bus A–G), EQ, compressor, and plugin support.',
        'Multi-destination streaming (RTMP/SRT), local recording, MultiCorder, NDI®, and Virtual Camera.',
        'Switchr Call for remote guests, mobile Web Controller, and Tally Light.'
      ]
    },
    macos: {
      version: '0.01',
      url: RELEASES_LATEST,
      size_mb: null,
      min_macos: '14',
      notes: [
        'Rilis pertama Switchr untuk macOS (Apple Silicon) dan Linux x64.',
        'Komposisi GPU dengan Preview/Program bus, 8 kanal overlay, dan MultiView.',
        'Audio Mixer lengkap, streaming RTMP/SRT, rekaman, NDI®, dan Web Controller.'
      ],
      notes_en: [
        'First release of Switchr for macOS (Apple Silicon) and Linux x64 workflows.',
        'GPU-accelerated compositing with Preview/Program buses, 8 overlay channels, and MultiView.',
        'Full Audio Mixer, RTMP/SRT streaming, recording, NDI®, and Web Controller.'
      ]
    },
    linux: {
      version: '0.01',
      url: RELEASES_LATEST,
      size_mb: null,
      notes: [
        'Rilis pertama Switchr untuk Linux x64 (arsip .tar.gz) dengan akselerasi Vulkan/OpenGL.',
        'Preview & Program bus dengan transisi Cut, Fade, Wipe, Stinger, dan T-Bar.',
        'Audio Mixer 48 kHz Stereo (PipeWire / PulseAudio), streaming RTMP/SRT, dan rekaman lokal.'
      ],
      notes_en: [
        'First release of Switchr for Linux x64 (.tar.gz archive) with Vulkan/OpenGL acceleration.',
        'Preview & Program buses with Cut, Fade, Wipe, Stinger, and T-Bar transitions.',
        '48 kHz Stereo Audio Mixer (PipeWire / PulseAudio), RTMP/SRT streaming, and local recording.'
      ]
    }
  };

  var all = function (sel, root) {
    return Array.prototype.slice.call((root || document).querySelectorAll(sel));
  };
  var en = (document.documentElement.lang || '').indexOf('en') === 0;
  var T = function (id, eng) { return en ? eng : id; };

  all('[data-year]').forEach(function (el) {
    el.textContent = String(new Date().getFullYear());
  });

  // Docs sidebar: collapse by default on mobile viewports
  var side = document.querySelector('.doc-side details');
  if (side && window.matchMedia && window.matchMedia('(max-width: 820px)').matches) {
    side.removeAttribute('open');
  }

  var feeds = {};
  function fetchFeed(url) {
    if (!feeds[url]) {
      feeds[url] = fetch(url, { cache: 'no-cache' })
        .then(function (r) { return r.ok ? r.json() : null; })
        .catch(function () { return null; });
    }
    return feeds[url];
  }

  function windowsReq(min) {
    var build = Number(String(min || '10.0.19041').split('.')[2] || 19041);
    if (build >= 22000) return T('Windows 11 atau lebih baru, 64-bit', 'Windows 11 or later, 64-bit');
    if (build === 19041) return T('Windows 10 versi 2004 atau lebih baru, 64-bit', 'Windows 10 version 2004 or later, 64-bit');
    return T('Windows 10 build ' + build + ' atau lebih baru, 64-bit', 'Windows 10 build ' + build + ' or later, 64-bit');
  }

  function applyRelease(card, rel, kind, includesLinux) {
    var pick = function (sel) {
      return Array.prototype.filter.call(card.querySelectorAll(sel), function (el) {
        return el.closest('[data-release]') === card;
      })[0] || null;
    };

    var isWin = kind === 'windows';
    var isLinux = kind === 'linux';

    var link = pick('[data-release-link]');
    if (link) {
      link.href = (rel && rel.url) ? rel.url : RELEASES_LATEST;
      link.removeAttribute('aria-disabled');
    }

    var label = pick('[data-release-label]');
    if (label) {
      label.textContent = label.getAttribute('data-ready') ||
        (isWin ? T('Download untuk Windows (.exe)', 'Download for Windows (.exe)')
               : isLinux ? T('Download untuk Linux (.tar.gz)', 'Download for Linux (.tar.gz)')
               : T('Download untuk macOS (.dmg)', 'Download for macOS (.dmg)'));
    }

    var meta = pick('[data-release-meta]');
    var req;
    if (isWin) {
      req = windowsReq(rel && rel.min_windows);
    } else if (isLinux) {
      req = T('Linux x64 (.tar.gz · Vulkan / PipeWire)', 'Linux x64 (.tar.gz · Vulkan / PipeWire)');
    } else if (includesLinux) {
      req = 'macOS ' + ((rel && rel.min_macos) || '14') + '+ (Apple Silicon) & Linux x64';
    } else {
      req = 'macOS ' + ((rel && rel.min_macos) || '14') + T('+, Apple Silicon', '+, Apple Silicon');
    }

    if (meta && rel && rel.version) {
      var parts = [T('Versi ', 'Version ') + rel.version];
      if (rel.size_mb) parts.push(rel.size_mb + ' MB');
      parts.push(req);
      meta.textContent = parts.join(' · ');
    }

    all('[data-release-show]', card).forEach(function (el) {
      if (el.closest('[data-release]') === card) el.hidden = false;
    });

    var notes = pick('[data-release-notes]');
    var list = rel && (en && Array.isArray(rel.notes_en) && rel.notes_en.length ? rel.notes_en : rel.notes);
    if (notes && Array.isArray(list) && list.length) {
      notes.textContent = '';
      list.slice(0, 6).forEach(function (n) {
        var li = document.createElement('li');
        li.textContent = String(n);
        notes.appendChild(li);
      });
      notes.hidden = false;
      var box = pick('[data-release-notes-box]');
      if (box) box.hidden = false;
    }
  }

  function fillRelease(card) {
    if (card.__switchrRelease) return;
    card.__switchrRelease = true;
    var kind = card.getAttribute('data-release') || 'macos';
    var isWin = kind === 'windows';
    var isLinux = kind === 'linux';
    var initialMeta = card.querySelector('[data-release-meta]');
    var includesLinux = kind === 'macos-linux' || (
      !isWin && !isLinux && initialMeta && /linux/i.test(initialMeta.textContent || '')
    );
    var feedUrl = FEED_BASE + (isWin ? 'release-windows.json' : 'release.json');
    var fallback = isWin ? FALLBACK.windows : (isLinux ? FALLBACK.linux : FALLBACK.macos);

    // Immediately hydrate with v0.01 fallback so buttons are active right away
    applyRelease(card, fallback, kind, includesLinux);

    fetchFeed(feedUrl).then(function (rel) {
      if (rel && rel.version) {
        var merged = {
          version: rel.version,
          url: rel.url || RELEASES_LATEST,
          size_mb: rel.size_mb || null,
          min_windows: rel.min_windows || fallback.min_windows,
          min_macos: rel.min_macos || fallback.min_macos,
          notes: (Array.isArray(rel.notes) && rel.notes.length) ? rel.notes : fallback.notes,
          notes_en: (Array.isArray(rel.notes_en) && rel.notes_en.length) ? rel.notes_en : fallback.notes_en
        };
        applyRelease(card, merged, kind, includesLinux);
      }
    });
  }

  window.SwitchrSite = { fillRelease: fillRelease, fetchFeed: fetchFeed };
  all('[data-release]').forEach(fillRelease);

  // Contact form helper: reads ?topic=&v=&os=&gpu= from Switchr desktop app links
  var form = document.getElementById('contact');
  if (form) {
    var params = new URLSearchParams(window.location.search || '');
    var topicParam = params.get('topic');
    var selTopic = form.querySelector('select[name="topic"]');
    if (topicParam && selTopic) {
      for (var i = 0; i < selTopic.options.length; i++) {
        if (selTopic.options[i].value === topicParam) {
          selTopic.value = topicParam;
          break;
        }
      }
    }
    var sysParts = [];
    if (params.get('v')) sysParts.push('Switchr ' + params.get('v'));
    if (params.get('os')) sysParts.push(params.get('os'));
    if (params.get('gpu')) sysParts.push(params.get('gpu'));
    var sysWrap = document.getElementById('sys');
    var sysText = document.getElementById('sys-text');
    if (sysParts.length && sysWrap && sysText) {
      sysText.textContent = sysParts.join(' · ');
      sysWrap.hidden = false;
    }

    var doneBox = document.getElementById('done');
    var doneText = document.getElementById('done-text');
    var errBox = document.getElementById('err');
    var againBtn = document.getElementById('again');

    form.addEventListener('submit', function (e) {
      e.preventDefault();
      if (errBox) errBox.hidden = true;
      var subject = (form.querySelector('[name="subject"]').value || '').trim();
      var message = (form.querySelector('[name="message"]').value || '').trim();
      var name = (form.querySelector('[name="name"]').value || '').trim();
      var topic = selTopic ? selTopic.value : 'question';

      if (!subject || !message) {
        if (errBox) {
          errBox.textContent = T('Mohon lengkapi judul dan pesan terlebih dahulu.', 'Please fill in both the subject and message.');
          errBox.hidden = false;
        }
        return;
      }

      var lines = [];
      if (name) lines.push('**From:** ' + name);
      lines.push('**Topic:** ' + topic);
      var includeSys = form.querySelector('[name="sys"]');
      if (sysParts.length && includeSys && includeSys.checked) {
        lines.push('**System:** ' + sysParts.join(' · '));
      }
      lines.push('', message);

      var issueUrl = 'https://github.com/sansaks-jpg/switchr-update/issues/new?title=' +
        encodeURIComponent('[' + topic + '] ' + subject) +
        '&body=' + encodeURIComponent(lines.join('\n'));

      window.open(issueUrl, '_blank', 'noopener,noreferrer');
      if (doneBox && doneText) {
        form.hidden = true;
        doneText.textContent = T(
          'Formulir laporan Anda telah disiapkan di tab GitHub Issues baru. Anda dapat meninjau lalu menekan "Submit new issue".',
          'Your report has been pre-filled in a new GitHub Issues tab. Review the details and click "Submit new issue".'
        );
        doneBox.hidden = false;
      }
    });

    if (againBtn && doneBox) {
      againBtn.addEventListener('click', function () {
        doneBox.hidden = true;
        form.hidden = false;
        form.reset();
      });
    }
  }
})();
