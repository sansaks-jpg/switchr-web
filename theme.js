// Runs in <head> before first paint: marks JS active and restores saved light theme.
// Dark theme (#0F1218) is default. Toggle persisted by ui.js.
(function () {
  var d = document.documentElement;
  d.classList.add('js');
  try {
    if (localStorage.getItem('switchr.theme') === 'light') {
      d.setAttribute('data-theme', 'light');
    }
  } catch (e) { /* private mode */ }
})();
