/* Najah Pressing — carte cliquable vers la fiche Google Maps officielle */
(function () {
  var PLACE_URL = 'https://maps.app.goo.gl/q5WbuizxLEfnehub7?g_st=awb';
  var EMBED =
    'https://maps.google.com/maps?q=Pressing%20NAJAH%2C%20dour%20marjan%2C%20Marrakech%2040000&ll=31.6721418,-8.0118697&z=17&output=embed';

  var LABEL = {
    fr: 'Ouvrir dans Google Maps',
    en: 'Open in Google Maps',
    ar: 'افتح في خرائط جوجل',
  };

  function lang() {
    var l = null;
    try { l = window.localStorage.getItem('casa-pressing-lang'); } catch (e) {}
    if (l === 'fr' || l === 'en' || l === 'ar') return l;
    var n = (navigator.language || 'fr').toLowerCase();
    if (n.indexOf('ar') === 0) return 'ar';
    if (n.indexOf('en') === 0) return 'en';
    return 'fr';
  }

  function upgrade() {
    var frames = document.querySelectorAll('iframe[src*="maps.google.com"], iframe[src*="google.com/maps"]');
    for (var i = 0; i < frames.length; i++) {
      var f = frames[i];
      if (f.getAttribute('src') !== EMBED) f.setAttribute('src', EMBED);
      f.style.pointerEvents = 'none';

      var box = f.parentNode;
      if (!box || box.getAttribute('data-najah-map') === '1') continue;
      box.setAttribute('data-najah-map', '1');
      if (getComputedStyle(box).position === 'static') box.style.position = 'relative';

      var a = document.createElement('a');
      a.href = PLACE_URL;
      a.target = '_blank';
      a.rel = 'noopener';
      a.setAttribute('data-najah-map-link', '1');
      a.setAttribute('aria-label', LABEL[lang()]);
      a.title = LABEL[lang()];
      a.setAttribute(
        'style',
        'position:absolute;inset:0;z-index:5;display:block;cursor:pointer;background:transparent'
      );
      box.appendChild(a);
    }
  }

  function retitle() {
    var l = lang();
    var links = document.querySelectorAll('a[data-najah-map-link="1"]');
    for (var i = 0; i < links.length; i++) {
      links[i].setAttribute('aria-label', LABEL[l]);
      links[i].title = LABEL[l];
    }
  }

  function init() {
    upgrade();
    retitle();
    new MutationObserver(function () { upgrade(); retitle(); })
      .observe(document.documentElement, { childList: true, subtree: true });
    window.addEventListener('storage', retitle);
    setInterval(retitle, 1500);
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', init);
  } else { init(); }
})();
