
document.addEventListener('DOMContentLoaded', () => {
  const toggle = document.querySelector('.nav-toggle');
  const links = document.querySelector('.nav-links');
  if (toggle) toggle.addEventListener('click', () => links.classList.toggle('open'));

  const path = location.pathname.split('/').pop() || 'index.html';
  document.querySelectorAll('.nav-links a[data-page]').forEach(a => {
    if (a.getAttribute('data-page') === path) a.classList.add('active');
  });

  document.querySelectorAll('form[data-demo]').forEach(form => {
    form.addEventListener('submit', e => {
      e.preventDefault();
      alert('Thanks! This demo form is ready to connect to your preferred email/form service.');
      form.reset();
    });
  });
});
// Always start the homepage at the top
if (window.location.pathname.endsWith('/index.html') || window.location.pathname.endsWith('/sgtkd-website/')) {
    window.addEventListener('load', function () {
        window.scrollTo(0, 0);
    });
}


// SG Taekwon-Do — Google Analytics 4 (loads only after analytics consent)
(() => {
  const GA_ID = 'G-T9CP2LXJF5';
  const CONSENT_KEY = 'sgtkd_analytics_consent';

  function loadAnalytics() {
    if (window.sgTkdGaLoaded) return;
    window.sgTkdGaLoaded = true;
    window.dataLayer = window.dataLayer || [];
    window.gtag = function(){ window.dataLayer.push(arguments); };
    window.gtag('consent', 'default', {
      analytics_storage: 'denied',
      ad_storage: 'denied',
      ad_user_data: 'denied',
      ad_personalization: 'denied'
    });
    window.gtag('consent', 'update', { analytics_storage: 'granted' });
    const tag = document.createElement('script');
    tag.async = true;
    tag.src = 'https://www.googletagmanager.com/gtag/js?id=' + GA_ID;
    document.head.appendChild(tag);
    window.gtag('js', new Date());
    window.gtag('config', GA_ID);
    const currentPage = location.pathname.split('/').pop() || 'index.html';
    if (currentPage === 'contact.html') {
      window.gtag('event', 'contact_page_view', { page_location: location.href });
    }
  }

  // Record useful enquiry actions without collecting form contents or personal details.
  document.addEventListener('click', event => {
    if (typeof window.gtag !== 'function') return;
    const link = event.target.closest('a[href]');
    if (!link) return;
    const href = link.getAttribute('href') || '';
    if (href.startsWith('https://m.me/')) {
      window.gtag('event', 'facebook_contact_click', { link_url: href, link_text: (link.textContent || '').trim().slice(0, 80) });
    } else if (href.startsWith('mailto:')) {
      window.gtag('event', 'email_contact_click', { link_url: href.split('?')[0] });
    }
  });

  document.addEventListener('submit', event => {
    const form = event.target;
    if (form.matches('form[action*="formsubmit.co"]') && typeof window.gtag === 'function') {
      window.gtag('event', 'enquiry_form_submit', { form_id: form.id || 'contact-enquiry-form' });
    }
  }, true);

  function saveChoice(choice) {
    try { localStorage.setItem(CONSENT_KEY, choice); } catch (e) {}
    renderConsentUI();
    if (choice === 'accepted') {
      loadAnalytics();
    } else if (window.gtag) {
      window.gtag('consent', 'update', { analytics_storage: 'denied' });
    }
  }

  function renderConsentUI() {
    const existing = document.getElementById('sgtkd-cookie-consent');
    if (existing) existing.remove();
    const settings = document.getElementById('sgtkd-cookie-settings');
    const choice = (() => {
      try { return localStorage.getItem(CONSENT_KEY); } catch (e) { return null; }
    })();
    if (settings) settings.remove();

    if (!choice) {
      const banner = document.createElement('section');
      banner.id = 'sgtkd-cookie-consent';
      banner.setAttribute('role', 'dialog');
      banner.setAttribute('aria-label', 'Cookie and analytics preferences');
      banner.innerHTML = `
        <div class="sgtkd-cookie-copy">
          <strong>Website analytics</strong>
          <p>We use Google Analytics to understand how visitors use our website. Analytics is optional and will only run if you agree. Read our <a href="privacy.html">Privacy Notice</a>.</p>
        </div>
        <div class="sgtkd-cookie-actions">
          <button type="button" data-consent="accepted">Accept analytics</button>
          <button type="button" data-consent="rejected">Reject</button>
        </div>`;
      document.body.appendChild(banner);
      banner.querySelectorAll('button[data-consent]').forEach(button => {
        button.addEventListener('click', () => saveChoice(button.dataset.consent));
      });
    } else {
      const button = document.createElement('button');
      button.id = 'sgtkd-cookie-settings';
      button.type = 'button';
      button.textContent = 'Cookie settings';
      button.setAttribute('aria-label', 'Change cookie and analytics preferences');
      button.addEventListener('click', () => {
        try { localStorage.removeItem(CONSENT_KEY); } catch (e) {}
        renderConsentUI();
      });
      document.body.appendChild(button);
    }
  }

  const style = document.createElement('style');
  style.textContent = `
    #sgtkd-cookie-consent{position:fixed;z-index:2000;left:16px;right:16px;bottom:16px;max-width:980px;margin:0 auto;padding:18px 20px;display:flex;align-items:center;justify-content:space-between;gap:20px;background:#07100d;border:1px solid rgba(255,255,255,.25);border-top:3px solid #10a65a;box-shadow:0 12px 40px rgba(0,0,0,.55);color:#f7f9fb;font:14px/1.5 Arial,sans-serif}
    #sgtkd-cookie-consent p{margin:5px 0 0;color:#d1d8d4}
    #sgtkd-cookie-consent a{color:#8ee0ae;text-decoration:underline}
    .sgtkd-cookie-actions{display:flex;flex-shrink:0;gap:9px}
    .sgtkd-cookie-actions button,#sgtkd-cookie-settings{border:1px solid #10a65a;background:#08783f;color:#fff;padding:10px 14px;font-weight:700;cursor:pointer}
    .sgtkd-cookie-actions button[data-consent="rejected"]{background:transparent;border-color:#aeb5ba}
    #sgtkd-cookie-settings{position:fixed;z-index:1999;bottom:12px;left:12px;font-size:12px;padding:7px 10px}
    @media(max-width:650px){#sgtkd-cookie-consent{left:10px;right:10px;bottom:10px;display:block;padding:15px}.sgtkd-cookie-actions{margin-top:12px;flex-wrap:wrap}.sgtkd-cookie-actions button{flex:1}}
  `;
  document.head.appendChild(style);

  function init() {
    let choice = null;
    try { choice = localStorage.getItem(CONSENT_KEY); } catch (e) {}
    if (choice === 'accepted') loadAnalytics();
    renderConsentUI();
  }
  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', init);
  } else {
    init();
  }
})();
