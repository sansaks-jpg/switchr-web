// Switchr: direct binary download hydration, OS auto-detection, and interactive utilities.
// Fetches https://raw.githubusercontent.com/sansaks-jpg/switchr-update/main/release-windows.json
// and release.json with direct binary fallback URLs (never Releases HTML pages).
(function () {
  'use strict';

  var FEED_BASE = 'https://raw.githubusercontent.com/sansaks-jpg/switchr-update/main/';

  var DIRECT_URLS = {
    windows: 'https://github.com/sansaks-jpg/switchr-update/releases/download/v0.03/Switchr-Setup-win-x64.exe',
    'windows-portable': 'https://github.com/sansaks-jpg/switchr-update/releases/download/v0.03/Switchr-Portable-win-x64.zip',
    macos: 'https://github.com/sansaks-jpg/switchr-update/releases/download/v0.03/Switchr-macos-arm64.dmg',
    linux: 'https://github.com/sansaks-jpg/switchr-update/releases/download/v0.03/Switchr-linux-x64.tar.gz'
  };

  var FALLBACK = {
    windows: {
      version: '0.03',
      url: DIRECT_URLS.windows,
      portable_url: DIRECT_URLS['windows-portable'],
      size_mb: null,
      min_windows: '10.0.039041',
      notes: [
        'Dukungan native vMix Virtual Set (UV-map 16-bit, shader D3D11, animasi kamera F/M/S/C) + 5 template bawaan.',
        'Integrasi Zoom setara vMix: satu rapat multi-video, parser tautan undangan, anggaran resolusi 34-unit, grup Auto Mix-Minus, dan Zoom Manager.',
        'Switchr Call bermigrasi ke native CEF dengan video zero-copy D3D11/OSR, audio PCM langsung, dan fallback WebView2 otomatis.',
        'Perbaikan akurasi latensi render & telemetri (timer GPU sebelum Present/audio mix, ambang FPS-aware, CPU pohon proses, GPU LUID, dan throughput NIC).'
      ],
      notes_en: [
        'Native vMix Virtual Set support (16-bit UV-map, D3D11 shader, smooth F/M/S/C camera zoom/pan) + 5 built-in templates.',
        'vMix-parity Zoom integration: single-meeting multi-video, invite link parser, 34-unit resolution budget, group Auto Mix-Minus, and Zoom Manager.',
        'Switchr Call migrated to native CEF with zero-copy D3D11/OSR video, direct PCM audio capture, and automatic WebView2 fallback.',
        'Render latency & telemetry fixes (GPU timer before Present/audio mix, FPS-aware frame budgets, process-tree CPU, LUID GPU counters, and NIC throughput).'
      ]
    },
    'windows-portable': {
      version: '0.03',
      url: DIRECT_URLS['windows-portable'],
      size_mb: null,
      min_windows: '10.0.039041',
      notes: [],
      notes_en: []
    },
    macos: {
      version: '0.03',
      url: DIRECT_URLS.macos,
      size_mb: null,
      min_macos: '14',
      notes: [
        'Dukungan native vMix Virtual Set dengan software renderer lintas platform, UI Avalonia, dan 5 template bawaan.',
        'Integrasi Zoom multi-video dengan Zoom Manager, anggaran resolusi 34-unit, dan grup Auto Mix-Minus.',
        'Perbaikan akurasi latensi render, ambang batas frame-budget berbasis FPS, dan telemetri sistem.'
      ],
      notes_en: [
        'Native vMix Virtual Set support with cross-platform software renderer, Avalonia UI, and 5 built-in templates.',
        'Multi-video Zoom integration with Zoom Manager, 34-unit resolution budget, and group Auto Mix-Minus.',
        'Improved render latency accuracy, FPS-aware frame-budget thresholds, and system telemetry.'
      ]
    },
    linux: {
      version: '0.03',
      url: DIRECT_URLS.linux,
      size_mb: null,
      notes: [
        'Dukungan native vMix Virtual Set dengan software renderer lintas platform, UI Avalonia, dan 5 template bawaan.',
        'Integrasi Zoom multi-video dengan Zoom Manager, anggaran resolusi 34-unit, dan grup Auto Mix-Minus.',
        'Perbaikan akurasi latensi render, ambang batas frame-budget berbasis FPS, dan telemetri sistem.'
      ],
      notes_en: [
        'Native vMix Virtual Set support with cross-platform software renderer, Avalonia UI, and 5 built-in templates.',
        'Multi-video Zoom integration with Zoom Manager, 34-unit resolution budget, and group Auto Mix-Minus.',
        'Improved render latency accuracy, FPS-aware frame-budget thresholds, and system telemetry.'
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
    var build = Number(String(min || '10.0.039041').split('.')[2] || 19041);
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
