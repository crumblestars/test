/* Najah Pressing — affichage garanti du TikTok officiel de l'entreprise */
(function () {
  var URL_TIKTOK = 'https://www.tiktok.com/@hiham0';
  var HANDLE = '@hiham0';
  var SVG =
    '<svg class="h-4 w-4" fill="currentColor" height="24" viewBox="0 0 24 24" width="24" ' +
    'xmlns="http://www.w3.org/2000/svg" aria-hidden="true"><path d="M16.5 2h-3.1v13.2a2.5 2.5 0 1 1-2.5-2.5c.2 0 .4 0 .6.1V9.6a5.9 5.9 0 0 0-.6 0 5.7 5.7 0 1 0 5.7 5.7V8.9a7 7 0 0 0 4.1 1.3V7.1a4 4 0 0 1-4.2-4z"></path></svg>';

  function injectIcon() {
    var ref =
      document.querySelector('a[aria-label="Facebook"]') ||
      document.querySelector('a[aria-label="Instagram"]');
    if (!ref || !ref.parentNode) return null;

    var existing = document.querySelector('a[aria-label="TikTok"]');
    if (existing) {
      // s'assure que l'icone est bien visible (logo plein)
      if (existing.querySelector('svg[fill="none"]') || !existing.querySelector('svg')) {
        existing.innerHTML = SVG;
      }
      return existing;
    }

    var a = document.createElement('a');
    a.className = ref.className;
    a.href = URL_TIKTOK;
    a.target = '_blank';
    a.rel = 'noopener noreferrer';
    a.setAttribute('aria-label', 'TikTok');
    a.innerHTML = SVG;
    ref.parentNode.insertBefore(a, ref.nextSibling);
    return a;
  }

  function inject() {
    injectIcon();
  }

  inject();
  document.addEventListener('DOMContentLoaded', inject);
  window.addEventListener('load', function () {
    inject();
    setTimeout(inject, 600);
    setTimeout(inject, 1800);
  });
  new MutationObserver(inject).observe(document.documentElement, {
    childList: true,
    subtree: true,
  });
})();
