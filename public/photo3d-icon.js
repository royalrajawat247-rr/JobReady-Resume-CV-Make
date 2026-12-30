(function (root) {
  'use strict';

  var VERSION = '15';
  var currentGlowPct = 160;

  var ICON_KEYS = {
    'rr-brand-badge': '/icons/rr-brand-badge.png?v=' + VERSION,
    'create-resume': '/icons/create-resume.png?v=' + VERSION,
    'hd-templates': '/icons/hd-templates.png?v=' + VERSION,
    'trust-free': '/icons/trust-free.png?v=' + VERSION,
    'trust-privacy': '/icons/trust-privacy.png?v=' + VERSION,
    'trust-ats': '/icons/trust-ats.png?v=' + VERSION,
    'action-smart-cv': '/icons/action-smart-cv.png?v=' + VERSION,
    'offline-parser': '/icons/offline-parser.png?v=' + VERSION,
    'action-saved-cvs': '/icons/action-saved-cvs.png?v=' + VERSION,
    'action-cover-letter': '/icons/action-cover-letter.png?v=' + VERSION,
    'action-ats-checker': '/icons/action-ats-checker.png?v=' + VERSION,
    'sec-labs': '/icons/sec-labs.png?v=' + VERSION,
    'sec-storage': '/icons/sec-storage.png?v=' + VERSION,
    'sec-cloud-off': '/icons/sec-cloud-off.png?v=' + VERSION,
    'sec-engine': '/icons/sec-engine.png?v=' + VERSION,
    'hero-hd-pdf': '/icons/hero-hd-pdf.png?v=' + VERSION,
    'hero-templates': '/icons/hero-templates.png?v=' + VERSION,
    'hero-zero-login': '/icons/hero-zero-login.png?v=' + VERSION,
    'hero-local-vault': '/icons/hero-local-vault.png?v=' + VERSION,
    'hero-offline': '/icons/hero-offline.png?v=' + VERSION,
    'set-pdf-quality': '/icons/set-pdf-quality.png?v=' + VERSION,
    'set-pin': '/icons/set-pin.png?v=' + VERSION,
    'set-backup': '/icons/set-backup.png?v=' + VERSION,
    'set-haptic': '/icons/set-haptic.png?v=' + VERSION,
    'set-language': '/icons/set-language.png?v=' + VERSION,
    'set-whatsapp': '/icons/set-whatsapp.png?v=' + VERSION,
    'set-install': '/icons/set-install.png?v=' + VERSION,
    'set-glow': '/icons/set-glow.png?v=' + VERSION,
    'social-instagram': '/icons/social-instagram.png?v=' + VERSION,
    'social-telegram': '/icons/social-telegram.png?v=' + VERSION,
    'social-whatsapp': '/icons/social-whatsapp.png?v=' + VERSION,
    'sup-desk': '/icons/sup-desk.png?v=' + VERSION,
    'eco-purepdf': '/icons/eco-purepdf.png?v=' + VERSION,
    'eco-calculator-vault': '/icons/eco-calculator-vault.png?v=' + VERSION,
    'eco-digital-seva': '/icons/eco-digital-seva.png?v=' + VERSION,
    'eco-stylish-fonts': '/icons/eco-stylish-fonts.png?v=' + VERSION,
    'eco-billbook': '/icons/eco-billbook.png?v=' + VERSION,
    'eco-ludo': '/icons/eco-ludo.png?v=' + VERSION,
    'eco-astrovani': '/icons/eco-astrovani.png?v=' + VERSION,
    'eco-quicktools': '/icons/eco-quicktools.png?v=' + VERSION,
    'eco-royalguard': '/icons/eco-royalguard.png?v=' + VERSION,
    'legal-privacy': '/icons/legal-privacy.png?v=' + VERSION,
    'legal-terms': '/icons/legal-terms.png?v=' + VERSION,
    'legal-disclaimer': '/icons/legal-disclaimer.png?v=' + VERSION,
    'legal-data': '/icons/legal-data.png?v=' + VERSION,
    'legal-about': '/icons/legal-about.png?v=' + VERSION,
    'faq-offline': '/icons/faq-offline.png?v=' + VERSION,
    'hub-whats-new': '/icons/hub-whats-new.png?v=' + VERSION,
    'nav-home': '/icons/nav-home.png?v=' + VERSION,
    'nav-templates': '/icons/nav-templates.png?v=' + VERSION,
    'nav-files': '/icons/nav-files.png?v=' + VERSION,
    'nav-hub': '/icons/nav-hub.png?v=' + VERSION,
    'nav-settings': '/icons/nav-settings.png?v=' + VERSION,
    'social-website': '/icons/social-website.png?v=' + VERSION,
    'website-globe': '/icons/website-globe.png?v=' + VERSION
  };

  function getIconUrl(key) {
    if (key && ICON_KEYS[key]) return ICON_KEYS[key];
    return '/icons/' + (key || 'faq-offline') + '.png?v=' + VERSION;
  }

  function hydrate(scope) {
    var rootEl = scope || document;
    if (!rootEl || !rootEl.querySelectorAll) return;
    var imgs = rootEl.querySelectorAll('img[data-p3d]');
    for (var i = 0; i < imgs.length; i++) {
      var img = imgs[i];
      var key = img.getAttribute('data-p3d');
      if (!key) continue;
      var url = getIconUrl(key);
      if (img.getAttribute('src') !== url) {
        img.setAttribute('src', url);
      }
      if (!img.getAttribute('decoding')) {
        img.setAttribute('decoding', 'async');
      }
    }
  }

  function setGlowIntensity(pct) {
    var n = Number(pct);
    currentGlowPct = isFinite(n) ? Math.max(0, Math.min(200, Math.round(n))) : 160;
    if (typeof document !== 'undefined' && document.documentElement) {
      document.documentElement.style.setProperty('--p3d-glow-ratio', (currentGlowPct / 100).toFixed(2));
    }
  }

  root.Photo3DIcon = {
    getIconUrl: getIconUrl,
    hydrate: hydrate,
    setGlowIntensity: setGlowIntensity,
    ICON_KEYS: ICON_KEYS
  };
})(typeof window !== 'undefined' ? window : globalThis);
