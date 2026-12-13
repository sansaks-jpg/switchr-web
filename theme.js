// Runs in <head> before first paint: marks JS active and restores saved light theme.
// Dark Studio (#0F1218) is the default theme when no saved preference exists.
(function () {
  var d = document.documentElement;
  d.classList.add('js');
  try {
    if (localStorage.getItem('switchr.theme') === 'light') {
      d.setAttribute('data-theme', 'light');
    } else {
      d.removeAttribute('data-theme');
    }
  } catch (e) { /* private mode */ }
})();
