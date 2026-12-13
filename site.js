// Switchr: direct binary download hydration, OS auto-detection, and interactive utilities.
// Fetches https://raw.githubusercontent.com/sansaks-jpg/switchr-update/main/release-windows.json
// and release.json with direct binary fallback URLs (never Releases HTML pages).
(function () {
  'use strict';

  var FEED_BASE = 'https://raw.githubusercontent.com/sansaks-jpg/switchr-update/main/';

  var DIRECT_URLS = {
    windows: 'https://github.com/sansaks-jpg/switchr-update/releases/download/v0.01/Switchr-Setup-win-x64.exe',
    'windows-portable': 'https://github.com/sansaks-jpg/switchr-update/releases/download/v0.01/Switchr-Portable-win-x64.zip',
    macos: 'https://github.com/sansaks-jpg/switchr-update/releases/download/v0.01/Switchr-macos-arm64.dmg',
    linux: 'https://github.com/sansaks-jpg/switchr-update/releases/download/v0.01/Switchr-linux-x64.tar.gz'
  };

  var FALLBACK = {
    windows: {
      version: '0.01',
      url: DIRECT_URLS.windows,
      portable_url: DIRECT_URLS['windows-portable'],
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
    'windows-portable': {
      version: '0.01',
      url: DIRECT_URLS['windows-portable'],
      size_mb: null,
      min_windows: '10.0.19041',
      notes: [],
      notes_en: []
    },
    macos: {
      version: '0.01',
      url: DIRECT_URLS.macos,
      size_mb: null,
      min_macos: '14',
      notes: [
        'Rilis pertama Switchr untuk macOS (Apple Silicon) dengan akselerasi GPU.',
        'Komposisi GPU dengan Preview/Program bus, 8 kanal overlay, dan MultiView.',
        'Audio Mixer lengkap, streaming RTMP/SRT, rekaman, NDI®, dan Web Controller.'
      ],
      notes_en: [
        'First release of Switchr for macOS (Apple Silicon) with GPU acceleration.',
        'GPU-accelerated compositing with Preview/Program buses, 8 overlay channels, and MultiView.',
        'Full Audio Mixer, RTMP/SRT streaming, recording, NDI®, and Web Controller.'
      ]
    },
    linux: {
      version: '0.01',
      url: DIRECT_URLS.linux,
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

  // Validate that a feed URL is a direct binary download (never a Releases HTML page)
  function isDirectBinaryUrl(url) {
    if (typeof url !== 'string' || !/^https?:\/\//i.test(url)) return false;
    if (/\/releases\/(latest|tag\/|$)/i.test(url)) return false;
    return /\/releases\/download\//i.test(url) || /\.(exe|zip|dmg|tar\.gz|tgz|appimage|deb|rpm|pkg|msi)(\?.*)?$/i.test(url);
  }

  function safeBinaryUrl(candidate, kind) {
    if (isDirectBinaryUrl(candidate)) return candidate;
    return DIRECT_URLS[kind] || DIRECT_URLS.windows;
  }

  function detectOS() {
    var ua = (navigator.userAgent || '').toLowerCase();
    var plat = ((navigator.userAgentData && navigator.userAgentData.platform) || navigator.platform || '').toLowerCase();
    if (/mac/i.test(plat) || (/macintosh|mac os x/i.test(ua) && !/iphone|ipad|ipod/i.test(ua))) {
      return 'macos';
    }
    if ((/linux|x11/i.test(plat) || /linux/i.test(ua)) && !/android/i.test(ua)) {
      return 'linux';
    }
    return 'windows';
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
    if (build === 19041) return T('Windows 10 (2004+) / 11, 64-bit', 'Windows 10 (2004+) / 11, 64-bit');
    return T('Windows 10 build ' + build + '+, 64-bit', 'Windows 10 build ' + build + '+, 64-bit');
  }

  function osReqText(kind, rel) {
    if (kind === 'windows') return windowsReq(rel && rel.min_windows);
    if (kind === 'windows-portable') return T('Windows 10/11 64-bit (Portable ZIP)', 'Windows 10/11 64-bit (Portable ZIP)');
    if (kind === 'linux') return T('Linux x64 (.tar.gz · Vulkan / PipeWire)', 'Linux x64 (.tar.gz · Vulkan / PipeWire)');
    return 'macOS ' + ((rel && rel.min_macos) || '14') + T('+ (Apple Silicon)', '+ (Apple Silicon)');
  }

  function defaultLabel(kind) {
    if (kind === 'windows') return T('Download untuk Windows (.exe)', 'Download for Windows (.exe)');
    if (kind === 'windows-portable') return T('Windows Portable (.zip)', 'Windows Portable (.zip)');
    if (kind === 'linux') return T('Download untuk Linux (.tar.gz)', 'Download for Linux (.tar.gz)');
    return T('Download untuk macOS (.dmg)', 'Download for macOS (.dmg)');
  }

  function applyRelease(card, rel, kind) {
    var pick = function (sel) {
      return Array.prototype.filter.call(card.querySelectorAll(sel), function (el) {
        return el.closest('[data-release]') === card;
      })[0] || null;
    };

    var link = pick('[data-release-link]');
    if (link) {
      link.href = safeBinaryUrl(rel && rel.url, kind);
      link.removeAttribute('aria-disabled');
    }

    var portableLink = pick('[data-portable-link]');
    if (portableLink) {
      portableLink.href = safeBinaryUrl(rel && rel.portable_url, 'windows-portable');
    }

    var label = pick('[data-release-label]');
    if (label) {
      label.textContent = label.getAttribute('data-ready') || defaultLabel(kind);
    }

    var meta = pick('[data-release-meta]');
    if (meta && rel && rel.version) {
      var parts = ['v' + rel.version];
      if (rel.size_mb) parts.push(rel.size_mb + ' MB');
      parts.push(osReqText(kind, rel));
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
    var kind = card.getAttribute('data-release') || 'windows';
    if (!FALLBACK[kind]) kind = 'windows';
    var isWin = kind === 'windows' || kind === 'windows-portable';
    var feedUrl = FEED_BASE + (isWin ? 'release-windows.json' : 'release.json');
    var fallback = FALLBACK[kind];

    applyRelease(card, fallback, kind);

    fetchFeed(feedUrl).then(function (rel) {
      if (rel && rel.version) {
        var feedCandidateUrl = kind === 'windows-portable' ? rel.portable_url : rel.url;
        var merged = {
          version: rel.version,
          url: safeBinaryUrl(feedCandidateUrl, kind),
          portable_url: safeBinaryUrl(rel.portable_url, 'windows-portable'),
          size_mb: rel.size_mb || null,
          min_windows: rel.min_windows || fallback.min_windows,
          min_macos: rel.min_macos || fallback.min_macos,
          notes: (Array.isArray(rel.notes) && rel.notes.length) ? rel.notes : fallback.notes,
          notes_en: (Array.isArray(rel.notes_en) && rel.notes_en.length) ? rel.notes_en : fallback.notes_en
        };
        applyRelease(card, merged, kind);
      }
    });
  }

  // Auto-detect OS on primary hero download button ([data-hero-dl])
  function initHeroDownload() {
    var os = detectOS();
    var heroNodes = all('[data-hero-dl]');
    heroNodes.forEach(function (node) {
      var fallback = FALLBACK[os] || FALLBACK.windows;
      var isAnchor = node.tagName === 'A';
      var link = isAnchor ? node : (node.querySelector('[data-release-link]') || node.querySelector('a'));
      var label = node.querySelector('[data-release-label]');
      var meta = node.querySelector('[data-release-meta]');

      var applyHero = function (rel) {
        if (link) {
          link.href = safeBinaryUrl(rel && rel.url, os);
          link.removeAttribute('aria-disabled');
        }
        if (label) {
          if (os === 'macos') {
            label.textContent = T('Download untuk macOS', 'Download for macOS');
          } else if (os === 'linux') {
            label.textContent = T('Download untuk Linux', 'Download for Linux');
          } else {
            label.textContent = T('Download untuk Windows', 'Download for Windows');
          }
        }
        if (meta && rel && rel.version) {
          var parts = ['v' + rel.version];
          if (rel.size_mb) parts.push(rel.size_mb + ' MB');
          parts.push(osReqText(os, rel));
          meta.textContent = parts.join(' · ');
        }
      };

      applyHero(fallback);

      var feedUrl = FEED_BASE + (os === 'windows' ? 'release-windows.json' : 'release.json');
      fetchFeed(feedUrl).then(function (rel) {
        if (rel && rel.version) {
          applyHero({
            version: rel.version,
            url: safeBinaryUrl(rel.url, os),
            size_mb: rel.size_mb || null,
            min_windows: rel.min_windows || fallback.min_windows,
            min_macos: rel.min_macos || fallback.min_macos
          });
        }
      });
    });

    // Hydrate direct binary links marked with [data-os-link]
    all('[data-os-link]').forEach(function (a) {
      var kind = a.getAttribute('data-os-link');
      if (DIRECT_URLS[kind]) {
        a.href = DIRECT_URLS[kind];
      }
      if (a.hasAttribute('data-hide-current-os') && kind === os) {
        a.hidden = true;
      }
    });
  }

  window.SwitchrSite = {
    fillRelease: fillRelease,
    fetchFeed: fetchFeed,
    detectOS: detectOS,
    DIRECT_URLS: DIRECT_URLS
  };

  all('[data-release]').forEach(fillRelease);
  initHeroDownload();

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
      if (name) lines.push('From: ' + name);
      lines.push('Topic: ' + topic);
      var includeSys = form.querySelector('[name="sys"]');
      if (sysParts.length && includeSys && includeSys.checked) {
        lines.push('System: ' + sysParts.join(' · '));
      }
      lines.push('', message);

      var mailtoUrl = 'mailto:support@switchr.eu.org?subject=' +
        encodeURIComponent('[Switchr · ' + topic + '] ' + subject) +
        '&body=' + encodeURIComponent(lines.join('\n'));

      window.location.href = mailtoUrl;
      if (doneBox && doneText) {
        form.hidden = true;
        doneText.textContent = T(
          'Draf pesan Anda telah dibuka di aplikasi email. Kirim pesan tersebut untuk meneruskannya ke tim Switchr.',
          'Your message draft has been opened in your email app. Send it to reach the Switchr team.'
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
