/* Najah Pressing — geofencing + notification (100 m) */
(function () {
  var GEO = { lat: 31.6721418, lng: -8.0118697, radius: 100 };
  var COOLDOWN = 6 * 60 * 60 * 1000;
  var KEY = 'najah_geo_consent';
  var LAST = 'najah_geo_last';
  var reg = null;

  var T = {
    fr: {
      title: 'Bonjour \ud83d\udc4b Vous \u00eates \u00e0 c\u00f4t\u00e9 de Najah Pressing',
      body: 'Le meilleur des pressings \u00e0 Marrakech. Venez profiter de nos offres exclusives !',
      bTitle: 'Offres \u00e0 proximit\u00e9',
      bText: 'Autorisez la localisation et les notifications pour recevoir nos offres exclusives lorsque vous passez \u00e0 moins de 100 m de Najah Pressing.',
      no: 'Plus tard',
      yes: "J'accepte",
    },
    en: {
      title: 'Hello \ud83d\udc4b You are right next to Najah Pressing',
      body: 'The best dry cleaner in Marrakech. Come and enjoy our exclusive offers!',
      bTitle: 'Offers nearby',
      bText: 'Allow location and notifications to receive our exclusive offers when you come within 100 m of Najah Pressing.',
      no: 'Later',
      yes: 'I agree',
    },
    ar: {
      title: '\u0645\u0631\u062d\u0628\u0627\u064b \ud83d\udc4b \u0623\u0646\u062a \u0628\u062c\u0627\u0646\u0628 Najah Pressing',
      body: '\u0623\u0641\u0636\u0644 \u0645\u0635\u0628\u0646\u0629 \u0641\u064a \u0645\u0631\u0627\u0643\u0634. \u062a\u0641\u0636\u0644\u0648\u0627 \u0644\u0644\u0627\u0633\u062a\u0641\u0627\u062f\u0629 \u0645\u0646 \u0639\u0631\u0648\u0636\u0646\u0627 \u0627\u0644\u062d\u0635\u0631\u064a\u0629!',
      bTitle: '\u0639\u0631\u0648\u0636 \u0642\u0631\u064a\u0628\u0629 \u0645\u0646\u0643',
      bText: '\u0627\u0633\u0645\u062d \u0628\u0627\u0644\u0645\u0648\u0642\u0639 \u0648\u0627\u0644\u0625\u0634\u0639\u0627\u0631\u0627\u062a \u0644\u062a\u0644\u0642\u064a \u0639\u0631\u0648\u0636\u0646\u0627 \u0627\u0644\u062d\u0635\u0631\u064a\u0629 \u0639\u0646\u062f \u0645\u0631\u0648\u0631\u0643 \u0639\u0644\u0649 \u0628\u0639\u062f \u0623\u0642\u0644 \u0645\u0646 100 \u0645\u062a\u0631 \u0645\u0646 Najah Pressing.',
      no: '\u0644\u0627\u062d\u0642\u0627\u064b',
      yes: '\u0623\u0648\u0627\u0641\u0642',
    },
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

  function t() { return T[lang()]; }

  function dist(a, b, c, d) {
    var R = 6371000, r = Math.PI / 180;
    var dLat = (c - a) * r, dLng = (d - b) * r;
    var x = Math.sin(dLat / 2) * Math.sin(dLat / 2) +
      Math.cos(a * r) * Math.cos(c * r) * Math.sin(dLng / 2) * Math.sin(dLng / 2);
    return 2 * R * Math.atan2(Math.sqrt(x), Math.sqrt(1 - x));
  }

  function fire() {
    // Pas de notification possible sans autorisation : on ne consomme pas le délai.
    if (!('Notification' in window) || Notification.permission !== 'granted') return;
    var last = parseInt(localStorage.getItem(LAST) || '0', 10);
    if (Date.now() - last < COOLDOWN) return;
    localStorage.setItem(LAST, String(Date.now()));
    if (reg && reg.active) {
      reg.active.postMessage({ type: 'NAJAH_GEOFENCE_ENTER' });
    } else if ('Notification' in window && Notification.permission === 'granted') {
      new Notification('Bonjour 👋 Vous êtes à côté de Najah Pressing', {
        body: 'Le meilleur des pressings à Marrakech. Venez profiter de nos offres exclusives !',
      });
    }
  }

  function check(pos) {
    var d = dist(pos.coords.latitude, pos.coords.longitude, GEO.lat, GEO.lng);
    if (d <= GEO.radius) fire();
  }

  function startWatch() {
    if (!navigator.geolocation) return;
    navigator.geolocation.getCurrentPosition(check, function () {}, {
      enableHighAccuracy: true, maximumAge: 30000, timeout: 20000,
    });
    navigator.geolocation.watchPosition(check, function () {}, {
      enableHighAccuracy: true, maximumAge: 15000, timeout: 30000,
    });
    setInterval(function () {
      navigator.geolocation.getCurrentPosition(check, function () {}, {
        enableHighAccuracy: false, maximumAge: 60000, timeout: 20000,
      });
    }, 60000);
  }

  async function enable() {
    try {
      if ('serviceWorker' in navigator) {
        reg = await navigator.serviceWorker.register('sw.js');
        await navigator.serviceWorker.ready;
        navigator.serviceWorker.addEventListener('message', function (e) {
          if (e.data && e.data.type === 'NAJAH_CHECK_POSITION') {
            navigator.geolocation.getCurrentPosition(check, function () {}, { maximumAge: 60000 });
          }
        });
      }
      if ('Notification' in window && Notification.permission !== 'granted') {
        await Notification.requestPermission();
      }
      // Autorisation en arrière-plan (Chrome Android / PWA installée)
      try {
        if (reg && 'periodicSync' in reg) {
          var st = await navigator.permissions.query({ name: 'periodic-background-sync' });
          if (st.state === 'granted') {
            await reg.periodicSync.register('najah-geofence', { minInterval: 15 * 60 * 1000 });
          }
        }
        if (reg && 'sync' in reg) await reg.sync.register('najah-geofence');
      } catch (_) {}
      startWatch();
      localStorage.setItem(KEY, '1');
    } catch (_) {}
  }

  function banner() {
    var w = document.createElement('div');
    w.setAttribute('style', 'position:fixed;left:12px;right:12px;bottom:12px;z-index:2147483647;max-width:520px;margin:0 auto;background:#fff;color:#111;border-radius:16px;box-shadow:0 12px 40px rgba(0,0,0,.25);padding:16px 18px;font-family:system-ui,-apple-system,Segoe UI,Roboto,sans-serif;line-height:1.45');
    var tr = t();
    if (lang() === 'ar') w.setAttribute('dir', 'rtl');
    w.innerHTML =
      '<div style="font-weight:700;font-size:15px;margin-bottom:6px"></div>' +
      '<div style="font-size:13px;color:#444;margin-bottom:12px"></div>' +
      '<div style="display:flex;gap:8px;justify-content:flex-end">' +
      '<button id="najah-geo-no" style="border:0;background:#f1f1f1;color:#333;padding:9px 14px;border-radius:10px;font-size:13px;cursor:pointer"></button>' +
      '<button id="najah-geo-yes" style="border:0;background:#111;color:#fff;padding:9px 16px;border-radius:10px;font-size:13px;font-weight:600;cursor:pointer"></button>' +
      '</div>';
    w.children[0].textContent = tr.bTitle;
    w.children[1].textContent = tr.bText;
    w.querySelector('#najah-geo-no').textContent = tr.no;
    w.querySelector('#najah-geo-yes').textContent = tr.yes;
    var sync = setInterval(function () {
      if (!w.isConnected) { clearInterval(sync); return; }
      var n = t();
      w.setAttribute('dir', lang() === 'ar' ? 'rtl' : 'ltr');
      w.children[0].textContent = n.bTitle;
      w.children[1].textContent = n.bText;
      w.querySelector('#najah-geo-no').textContent = n.no;
      w.querySelector('#najah-geo-yes').textContent = n.yes;
    }, 1000);
    document.body.appendChild(w);
    w.querySelector('#najah-geo-no').onclick = function () { w.remove(); };
    w.querySelector('#najah-geo-yes').onclick = function () { w.remove(); enable(); };
  }

  function init() {
    if (localStorage.getItem(KEY) === '1') { enable(); return; }
    setTimeout(banner, 2500);
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', init);
  } else { init(); }
})();
