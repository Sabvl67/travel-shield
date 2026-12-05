// Google Analytics loads only after the visitor clicks "Allow analytics".
// Until the owner supplies a real GA4 ID, nothing loads even with consent.
(function () {
  var GA_ID = 'G-XXXXXXXXXX'; // PLACEHOLDER: owner's GA4 measurement ID
  var KEY = 'ts-consent'; // stored in localStorage: "granted" or "denied"
  var banner = document.getElementById('consent');

  function loadGA() {
    if (!/^G-[A-Z0-9]{6,}$/.test(GA_ID) || GA_ID === 'G-XXXXXXXXXX' || window.gtag) return;
    var s = document.createElement('script');
    s.async = true;
    s.src = 'https://www.googletagmanager.com/gtag/js?id=' + GA_ID;
    document.head.appendChild(s);
    window.dataLayer = window.dataLayer || [];
    window.gtag = function () { dataLayer.push(arguments); };
    gtag('js', new Date());
    gtag('config', GA_ID, { anonymize_ip: true });
  }

  function choose(value) {
    localStorage.setItem(KEY, value);
    banner.hidden = true;
    if (value === 'granted') loadGA();
    else {
      // Withdraw: remove GA cookies, then reload without GA.
      document.cookie.split(';').forEach(function (c) {
        var name = c.split('=')[0].trim();
        if (name.indexOf('_ga') === 0) {
          var host = location.hostname.split('.').slice(-2).join('.');
          document.cookie = name + '=; Max-Age=0; path=/; domain=.' + host;
          document.cookie = name + '=; Max-Age=0; path=/';
        }
      });
      if (window.gtag) location.reload();
    }
  }

  var saved = localStorage.getItem(KEY);
  if (saved === 'granted') loadGA();
  if (!saved) banner.hidden = false;

  document.getElementById('consent-allow').addEventListener('click', function () { choose('granted'); });
  document.getElementById('consent-deny').addEventListener('click', function () { choose('denied'); });
  var settings = document.getElementById('cookie-settings');
  if (settings) settings.addEventListener('click', function () {
    banner.hidden = false;
    document.getElementById('consent-deny').focus();
  });
})();
