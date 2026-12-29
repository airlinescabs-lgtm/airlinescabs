/**
 * AIRLINES CABS — Reusable Shared Components (js/components.js)
 * Renders the shared Header (Home, About, Services dropdown, Fleet dropdown,
 * Contact, Call Now, Book Now), Footer, Floating WhatsApp Button,
 * Mobile Contact Bar, Cookie Consent, and Contact Configuration Modal.
 */
(function (global) {
  'use strict';

  var COOKIE_CONSENT_KEY = 'airlines-cabs-cookie-consent';

  function getRootPrefix() {
    var body = document.body;
    if (!body) return '';
    var root = body.getAttribute('data-root') || '';
    if (root && root.charAt(root.length - 1) !== '/') {
      root += '/';
    }
    return root;
  }

  function getHomeHref(root) {
    return root || './';
  }

  function getCurrentPageKey() {
    return (document.body && document.body.getAttribute('data-page')) || 'home';
  }

  function getParentNavKey() {
    return (document.body && document.body.getAttribute('data-parent')) || '';
  }

  function escapeHtml(str) {
    return String(str || '')
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;')
      .replace(/'/g, '&#39;');
  }

  function buildLogoMarkup(variant, root) {
    var cfg = global.AIRLINES_CABS_CONFIG;
    var customPath = variant === 'light' ? cfg.logoLightPath : cfg.logoDarkPath;
    if (customPath && customPath.trim()) {
      return '<img class="ac-logo-img" src="' + escapeHtml(root + customPath.trim()) + '" alt="' + escapeHtml(cfg.companyName) + '" width="1600" height="663">';
    }

    var boxFill = variant === 'light' ? '#FFFFFF' : '#111827';
    var aFill = variant === 'light' ? '#111827' : '#FFFFFF';
    var titleFill = variant === 'light' ? '#FFFFFF' : '#111827';
    var subFill = variant === 'light' ? '#CBD5E1' : '#64748B';

    return (
      '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 242 46" width="220" height="42" aria-hidden="true" focusable="false">' +
        '<rect x="1" y="4" width="38" height="38" rx="6" fill="' + boxFill + '"/>' +
        '<path d="M9 30L20 12L31 30H26.4L20 19.2L13.6 30H9Z" fill="' + aFill + '"/>' +
        '<path d="M14.5 27.5H25.5L27 30.5H13L14.5 27.5Z" fill="#254BFF"/>' +
        '<rect x="19" y="22.5" width="2" height="3.2" fill="#254BFF"/>' +
        '<text x="50" y="23" font-family="Plus Jakarta Sans, Segoe UI, Arial, sans-serif" font-size="16" font-weight="700" letter-spacing="1.4" fill="' + titleFill + '">AIRLINES CABS</text>' +
        '<text x="50" y="36.5" font-family="Inter, Segoe UI, Arial, sans-serif" font-size="8.8" font-weight="600" letter-spacing="1.55" fill="' + subFill + '">AIRPORT &amp; TRAVEL SERVICES</text>' +
      '</svg>'
    );
  }

  var NAV_SERVICES = [
    { key: 'airport-pickup-drop', label: 'Airport Pickup & Drop', href: 'services/airport-pickup-drop/' },
    { key: 'local-cab-services', label: 'Local Cab Services', href: 'services/local-cab-services/' },
    { key: 'outstation-cab-services', label: 'Outstation Cab Services', href: 'services/outstation-cab-services/' },
    { key: 'tempo-traveller', label: 'Tempo Traveller Rental', href: 'fleet/tempo-traveller/' },
    { key: 'corporate-cab-services', label: 'Corporate Cab Services', href: 'services/corporate-cab-services/' }
  ];

  var NAV_FLEET_MODELS = [
    { key: 'innova-crysta', label: 'Toyota Innova Crysta', href: 'fleet/innova-crysta/' },
    { key: 'innova-hybrid', label: 'Toyota Innova Hybrid', href: 'fleet/innova-hybrid/' },
    { key: 'ertiga', label: 'Maruti Suzuki Ertiga', href: 'fleet/ertiga/' },
    { key: 'etios', label: 'Toyota Etios', href: 'fleet/etios/' },
    { key: 'swift-dzire', label: 'Maruti Suzuki Swift Dzire', href: 'fleet/swift-dzire/' },
    { key: 'tempo-traveller', label: 'Tempo Traveller', href: 'fleet/tempo-traveller/' }
  ];

  function renderSimpleDropdown(items, root, currentKey) {
    var html = '';
    for (var i = 0; i < items.length; i++) {
      var item = items[i];
      var isActive = item.key === currentKey;
      html +=
        '<li>' +
          '<a class="ac-dropdown-item' + (isActive ? ' active' : '') + '"' +
            ' href="' + escapeHtml(root + item.href) + '"' +
            (isActive ? ' aria-current="page"' : '') + '>' +
            escapeHtml(item.label) +
          '</a>' +
        '</li>';
    }
    return html;
  }

  function renderHeader() {
    var host = document.getElementById('ac-site-header');
    if (!host) return;

    var cfg = global.AIRLINES_CABS_CONFIG;
    var root = getRootPrefix();
    var homeHref = getHomeHref(root);
    var pageKey = getCurrentPageKey();
    var parentKey = getParentNavKey();

    var servicesActive = pageKey === 'services' || parentKey === 'services' ||
      ['airport-pickup-drop', 'local-cab-services', 'outstation-cab-services', 'corporate-cab-services'].indexOf(pageKey) !== -1;
    var fleetActive = pageKey === 'fleet' || pageKey === 'our-fleet' || parentKey === 'fleet' ||
      ['innova-crysta', 'innova-hybrid', 'ertiga', 'etios', 'swift-dzire', 'tempo-traveller'].indexOf(pageKey) !== -1;

    var callHref = cfg.hasPhone() ? 'tel:+' + cfg.getCleanPhone() : root + 'contact-us/';
    var callAria = cfg.hasPhone() ? 'Call ' + cfg.companyName + ' at ' + cfg.phoneDisplay : 'Call ' + cfg.companyName;
    var callActionAttr = ' data-ac-action="call"';

    var topbarPhone = cfg.hasPhone()
      ? '<a class="ac-topbar-item" href="tel:+' + escapeHtml(cfg.getCleanPhone()) + '"><i class="bi bi-telephone" aria-hidden="true"></i><span>' + escapeHtml(cfg.phoneDisplay) + '</span></a>'
      : '<a class="ac-topbar-item" href="' + escapeHtml(root + 'contact-us/') + '" data-ac-action="call"><i class="bi bi-telephone" aria-hidden="true"></i><span>Call Desk</span></a>';

    var topbarEmail = cfg.hasEmail()
      ? '<a class="ac-topbar-item" href="mailto:' + escapeHtml(cfg.email) + '"><i class="bi bi-envelope" aria-hidden="true"></i><span>' + escapeHtml(cfg.email) + '</span></a>'
      : '<a class="ac-topbar-item" href="' + escapeHtml(root + 'contact-us/') + '"><i class="bi bi-envelope" aria-hidden="true"></i><span>Contact Us</span></a>';

    var topbarContactItems = topbarPhone +
      '<span class="opacity-50" aria-hidden="true">|</span>' +
      topbarEmail;

    var html =
      '<a class="skip-link" href="#main-content">Skip to main content</a>' +
      '<div class="ac-topbar">' +
        '<div class="container">' +
          '<div class="ac-topbar-row d-flex align-items-center justify-content-between gap-3">' +
            '<div class="ac-topbar-marquee">' +
              '<div class="ac-topbar-track">' +
                '<div class="ac-topbar-contact-set">' + topbarContactItems + '</div>' +
                '<div class="ac-topbar-contact-set" aria-hidden="true" inert>' + topbarContactItems + '</div>' +
              '</div>' +
            '</div>' +
            '<div class="ac-topbar-links d-flex align-items-center gap-3">' +
              '<a class="ac-topbar-item" href="' + escapeHtml(root + 'services/airport-pickup-drop/') + '"><i class="bi bi-airplane" aria-hidden="true"></i><span>Airport Taxi</span></a>' +
              '<a class="ac-topbar-item" href="' + escapeHtml(root + 'services/corporate-cab-services/') + '"><i class="bi bi-building" aria-hidden="true"></i><span>Corporate Travel</span></a>' +
            '</div>' +
          '</div>' +
        '</div>' +
      '</div>' +
      '<header class="ac-header" id="acHeader" role="banner">' +
        '<nav class="navbar ac-navbar" aria-label="Primary Navigation">' +
          '<div class="container position-relative">' +
            '<a class="ac-brand-link" href="' + escapeHtml(homeHref) + '" aria-label="' + escapeHtml(cfg.companyName) + ' — Home">' +
              buildLogoMarkup('dark', root) +
            '</a>' +

            '<button type="button" class="ac-navbar-toggler" id="acMobileToggle"' +
              ' aria-controls="acPrimaryNav" aria-expanded="false" aria-label="Toggle navigation menu">' +
              '<i class="bi bi-list" aria-hidden="true"></i>' +
            '</button>' +

            '<div class="ac-navbar-collapse" id="acPrimaryNav">' +
              '<ul class="navbar-nav ac-nav-list flex-xl-row align-items-xl-center">' +
                '<li class="nav-item">' +
                  '<a class="nav-link' + (pageKey === 'home' ? ' active' : '') + '" href="' + escapeHtml(homeHref) + '"' + (pageKey === 'home' ? ' aria-current="page"' : '') + '>HOME</a>' +
                '</li>' +

                '<li class="nav-item">' +
                  '<a class="nav-link' + (pageKey === 'about-us' ? ' active' : '') + '" href="' + escapeHtml(root + 'about-us/') + '"' + (pageKey === 'about-us' ? ' aria-current="page"' : '') + '>ABOUT</a>' +
                '</li>' +

                '<li class="nav-item ac-nav-item-dropdown' + (servicesActive ? ' is-parent-active' : '') + '">' +
                  '<div class="ac-dropdown-split">' +
                    '<a class="nav-link' + (servicesActive ? ' active' : '') + '" href="' + escapeHtml(root + 'services/') + '"' + (pageKey === 'services' ? ' aria-current="page"' : '') + '>SERVICES</a>' +
                    '<button type="button" class="ac-dropdown-toggle-btn" aria-expanded="false" aria-haspopup="true" aria-label="Toggle Services submenu" aria-controls="acMenuServices">' +
                      '<i class="bi bi-chevron-down" aria-hidden="true"></i>' +
                    '</button>' +
                  '</div>' +
                  '<ul class="ac-dropdown-menu" id="acMenuServices" aria-label="Services submenu">' +
                    renderSimpleDropdown(NAV_SERVICES, root, pageKey) +
                    '<li><a class="ac-dropdown-footer-link" href="' + escapeHtml(root + 'services/') + '">View All Services &rarr;</a></li>' +
                  '</ul>' +
                '</li>' +

                '<li class="nav-item ac-nav-item-dropdown' + (fleetActive ? ' is-parent-active' : '') + '">' +
                  '<div class="ac-dropdown-split">' +
                    '<a class="nav-link' + (pageKey === 'our-fleet' ? ' active' : '') + '" href="' + escapeHtml(root + 'our-fleet/') + '"' + (pageKey === 'our-fleet' ? ' aria-current="page"' : '') + '>FLEET</a>' +
                    '<button type="button" class="ac-dropdown-toggle-btn" aria-expanded="false" aria-haspopup="true" aria-label="Toggle Fleet submenu" aria-controls="acMenuFleet">' +
                      '<i class="bi bi-chevron-down" aria-hidden="true"></i>' +
                    '</button>' +
                  '</div>' +
                  '<ul class="ac-dropdown-menu" id="acMenuFleet" aria-label="Fleet submenu">' +
                    renderSimpleDropdown(NAV_FLEET_MODELS, root, pageKey) +
                    '<li><a class="ac-dropdown-footer-link" href="' + escapeHtml(root + 'fleet/') + '">Fleet Models Directory &rarr;</a></li>' +
                    '<li><a class="ac-dropdown-footer-link" href="' + escapeHtml(root + 'our-fleet/') + '">View All Vehicles &rarr;</a></li>' +
                  '</ul>' +
                '</li>' +

                '<li class="nav-item">' +
                  '<a class="nav-link' + (pageKey === 'contact-us' ? ' active' : '') + '" href="' + escapeHtml(root + 'contact-us/') + '"' + (pageKey === 'contact-us' ? ' aria-current="page"' : '') + '>CONTACT</a>' +
                '</li>' +
              '</ul>' +

              '<div class="ac-header-actions">' +
                '<a class="btn-ac btn-ac-outline btn-ac-sm" href="' + escapeHtml(callHref) + '" aria-label="' + escapeHtml(callAria) + '"' + callActionAttr + '>' +
                  '<i class="bi bi-telephone-fill" aria-hidden="true"></i><span>Call Now</span>' +
                '</a>' +
                '<a class="btn-ac btn-ac-accent btn-ac-sm" href="' + escapeHtml(root + 'contact-us/#booking-form') + '">' +
                  '<i class="bi bi-calendar2-check" aria-hidden="true"></i><span>Book Now</span>' +
                '</a>' +
              '</div>' +
            '</div>' +
          '</div>' +
        '</nav>' +
      '</header>';

    host.innerHTML = html;
  }

  function renderSocialLinks(cfg) {
    var platforms = [
      { key: 'facebook', label: 'Facebook', icon: 'bi-facebook' },
      { key: 'instagram', label: 'Instagram', icon: 'bi-instagram' },
      { key: 'linkedin', label: 'LinkedIn', icon: 'bi-linkedin' },
      { key: 'youtube', label: 'YouTube', icon: 'bi-youtube' },
      { key: 'x', label: 'X', icon: 'bi-twitter-x' }
    ];

    var items = '';
    for (var i = 0; i < platforms.length; i++) {
      var p = platforms[i];
      var url = cfg.socialLinks && cfg.socialLinks[p.key] ? String(cfg.socialLinks[p.key]).trim() : '';
      if (url && /^https?:\/\//i.test(url)) {
        items +=
          '<a class="ac-social-btn" href="' + escapeHtml(url) + '" target="_blank" rel="noopener noreferrer" aria-label="' + escapeHtml(cfg.companyName + ' on ' + p.label) + '">' +
            '<i class="bi ' + p.icon + '" aria-hidden="true"></i>' +
          '</a>';
      }
    }

    if (!items) {
      return '<p class="ac-social-note">Serving Bengaluru airport, local &amp; outstation travellers.</p>';
    }
    return '<div class="ac-social-links" aria-label="Social media links">' + items + '</div>';
  }

  function renderFooter() {
    var host = document.getElementById('ac-site-footer');
    if (!host) return;

    var cfg = global.AIRLINES_CABS_CONFIG;
    var root = getRootPrefix();
    var homeHref = getHomeHref(root);
    var year = new Date().getFullYear();

    var phoneItem = cfg.hasPhone()
      ? '<a href="tel:+' + escapeHtml(cfg.getCleanPhone()) + '">' + escapeHtml(cfg.phoneDisplay) + '</a>'
      : '<span>Contact desk</span>';

    var emailItem = cfg.hasEmail()
      ? '<a href="mailto:' + escapeHtml(cfg.email) + '">' + escapeHtml(cfg.email) + '</a>'
      : '<span>Email via contact form</span>';

    var addressItem = cfg.hasAddress()
      ? '<span>' + escapeHtml(cfg.officeAddress) + '</span>'
      : '<span>Bengaluru, Karnataka</span>';

    var waItem = cfg.hasWhatsApp()
      ? '<a href="' + escapeHtml(cfg.buildWhatsAppUrl('Hello AIRLINES CABS, I would like to enquire about a cab service.')) + '" target="_blank" rel="noopener noreferrer">' + escapeHtml(cfg.whatsappDisplay || cfg.whatsappDigits) + ' (WhatsApp)</a>'
      : '<a href="' + escapeHtml(root + 'contact-us/#booking-form') + '" data-ac-action="whatsapp">WhatsApp Enquiry</a>';

    var html =
      '<footer class="ac-footer" role="contentinfo">' +
        '<div class="ac-footer-main">' +
          '<div class="container">' +
            '<div class="row g-4">' +
              '<div class="col-lg-3 col-md-6">' +
                '<div class="ac-footer-brand">' +
                  '<a class="ac-footer-logo" href="' + escapeHtml(homeHref) + '" aria-label="' + escapeHtml(cfg.companyName) + ' — Home">' +
                    buildLogoMarkup('light', root) +
                  '</a>' +
                  '<p>AIRLINES CABS provides reliable airport pickups and drops, local city cab services, outstation taxis, Tempo Traveller rentals, and corporate transportation across Bengaluru.</p>' +
                  renderSocialLinks(cfg) +
                '</div>' +
              '</div>' +

              '<div class="col-lg-2 col-md-6 col-sm-6">' +
                '<h2 class="ac-footer-heading">Quick Links</h2>' +
                '<ul class="ac-footer-links">' +
                  '<li><a href="' + escapeHtml(homeHref) + '">Home</a></li>' +
                  '<li><a href="' + escapeHtml(root + 'about-us/') + '">About Us</a></li>' +
                  '<li><a href="' + escapeHtml(root + 'services/') + '">All Services</a></li>' +
                  '<li><a href="' + escapeHtml(root + 'our-fleet/') + '">Our Fleet</a></li>' +
                  '<li><a href="' + escapeHtml(root + 'fleet/') + '">Fleet Models</a></li>' +
                  '<li><a href="' + escapeHtml(root + 'contact-us/') + '">Contact &amp; Booking</a></li>' +
                  '<li><a href="' + escapeHtml(root + 'sitemap/') + '">Sitemap</a></li>' +
                '</ul>' +
              '</div>' +

              '<div class="col-lg-2 col-md-6 col-sm-6">' +
                '<h2 class="ac-footer-heading">Cab Services</h2>' +
                '<ul class="ac-footer-links">' +
                  '<li><a href="' + escapeHtml(root + 'services/airport-pickup-drop/') + '">Airport Pickup &amp; Drop</a></li>' +
                  '<li><a href="' + escapeHtml(root + 'services/local-cab-services/') + '">Local Cab Services</a></li>' +
                  '<li><a href="' + escapeHtml(root + 'services/outstation-cab-services/') + '">Outstation Cab Services</a></li>' +
                  '<li><a href="' + escapeHtml(root + 'fleet/tempo-traveller/') + '">Tempo Traveller Rental</a></li>' +
                  '<li><a href="' + escapeHtml(root + 'services/corporate-cab-services/') + '">Corporate Cab Services</a></li>' +
                '</ul>' +
              '</div>' +

              '<div class="col-lg-2 col-md-6 col-sm-6">' +
                '<h2 class="ac-footer-heading">Our Fleet</h2>' +
                '<ul class="ac-footer-links">' +
                  '<li><a href="' + escapeHtml(root + 'fleet/innova-crysta/') + '">Innova Crysta</a></li>' +
                  '<li><a href="' + escapeHtml(root + 'fleet/innova-hybrid/') + '">Innova Hybrid</a></li>' +
                  '<li><a href="' + escapeHtml(root + 'fleet/ertiga/') + '">Maruti Ertiga</a></li>' +
                  '<li><a href="' + escapeHtml(root + 'fleet/etios/') + '">Toyota Etios</a></li>' +
                  '<li><a href="' + escapeHtml(root + 'fleet/swift-dzire/') + '">Swift Dzire</a></li>' +
                  '<li><a href="' + escapeHtml(root + 'fleet/tempo-traveller/') + '">Tempo Traveller</a></li>' +
                '</ul>' +
              '</div>' +

              '<div class="col-lg-3 col-md-6">' +
                '<h2 class="ac-footer-heading">Contact Details</h2>' +
                '<ul class="ac-footer-contact-list">' +
                  '<li><i class="bi bi-telephone-fill" aria-hidden="true"></i><div>' + phoneItem + '</div></li>' +
                  '<li><i class="bi bi-whatsapp" aria-hidden="true"></i><div>' + waItem + '</div></li>' +
                  '<li><i class="bi bi-envelope-fill" aria-hidden="true"></i><div>' + emailItem + '</div></li>' +
                  '<li><i class="bi bi-geo-alt-fill" aria-hidden="true"></i><div>' + addressItem + '</div></li>' +
                '</ul>' +
              '</div>' +
            '</div>' +
          '</div>' +
        '</div>' +

        '<div class="ac-footer-bottom">' +
          '<div class="container">' +
            '<div class="d-flex flex-column flex-lg-row align-items-start align-items-lg-center justify-content-between gap-2">' +
              '<p class="mb-0 ac-footer-credit">&copy; All Copyright ' + year + ' by ' + escapeHtml(cfg.companyName) + '. Designed by <a href="https://faasadotdigital.com/" target="_blank" rel="noopener noreferrer">faasadotdigital.com</a></p>' +
              '<ul class="ac-footer-legal">' +
                '<li><a href="' + escapeHtml(root + 'legal/privacy-policy/') + '">Privacy Policy</a></li>' +
                '<li><a href="' + escapeHtml(root + 'legal/terms/') + '">Terms &amp; Conditions</a></li>' +
                '<li><a href="' + escapeHtml(root + 'legal/cancellation-policy/') + '">Cancellation Policy</a></li>' +
              '</ul>' +
            '</div>' +
          '</div>' +
        '</div>' +
      '</footer>';

    host.innerHTML = html;
  }

  function renderFloatingWhatsApp() {
    var existing = document.getElementById('acWhatsAppFloat');
    if (existing) existing.remove();

    var cfg = global.AIRLINES_CABS_CONFIG;
    var root = getRootPrefix();
    var el = document.createElement('a');
    el.id = 'acWhatsAppFloat';
    el.className = 'ac-whatsapp-float';
    el.setAttribute('aria-label', 'Enquire on WhatsApp');

    if (cfg.hasWhatsApp()) {
      el.href = cfg.buildWhatsAppUrl('Hello AIRLINES CABS, I would like to request a cab booking enquiry.');
      el.target = '_blank';
      el.rel = 'noopener noreferrer';
    } else {
      el.href = root + 'contact-us/#booking-form';
      el.setAttribute('data-ac-action', 'whatsapp');
    }

    el.innerHTML = '<i class="bi bi-whatsapp" aria-hidden="true"></i><span>WhatsApp Enquiry</span>';
    document.body.appendChild(el);
  }

  function renderMobileContactBar() {
    var existing = document.getElementById('acMobileContactBar');
    if (existing) existing.remove();

    var cfg = global.AIRLINES_CABS_CONFIG;
    var root = getRootPrefix();
    var callHref = cfg.hasPhone() ? 'tel:+' + cfg.getCleanPhone() : root + 'contact-us/';
    var whatsappHref = cfg.hasWhatsApp()
      ? cfg.buildWhatsAppUrl('Hello AIRLINES CABS, I would like to request a cab booking enquiry.')
      : root + 'contact-us/#booking-form';
    var smsHref = cfg.hasPhone() ? 'sms:+' + cfg.getCleanPhone() : root + 'contact-us/';
    var bar = document.createElement('nav');
    bar.id = 'acMobileContactBar';
    bar.className = 'ac-mobile-contact-bar';
    bar.setAttribute('aria-label', 'Quick contact actions');
    bar.innerHTML =
      '<a class="ac-mobile-contact-action" href="' + escapeHtml(callHref) + '"' +
        (cfg.hasPhone() ? '' : ' data-ac-action="call"') + '>' +
        '<i class="bi bi-telephone-fill" aria-hidden="true"></i><span>Call</span>' +
      '</a>' +
      '<a class="ac-mobile-contact-action is-whatsapp" href="' + escapeHtml(whatsappHref) + '"' +
        (cfg.hasWhatsApp() ? ' target="_blank" rel="noopener noreferrer"' : ' data-ac-action="whatsapp"') + '>' +
        '<i class="bi bi-whatsapp" aria-hidden="true"></i><span>WhatsApp</span>' +
      '</a>' +
      '<a class="ac-mobile-contact-action is-sms" href="' + escapeHtml(smsHref) + '"' +
        (cfg.hasPhone() ? '' : ' data-ac-action="call"') + '>' +
        '<i class="bi bi-chat-left-text-fill" aria-hidden="true"></i><span>SMS</span>' +
      '</a>';
    document.body.appendChild(bar);
  }

  function renderCookieConsent() {
    if (document.getElementById('acCookieConsent')) return;

    try {
      if (global.localStorage.getItem(COOKIE_CONSENT_KEY)) return;
    } catch (error) {
      // Storage blocked
    }

    var root = getRootPrefix();
    var banner = document.createElement('section');
    banner.id = 'acCookieConsent';
    banner.className = 'ac-cookie-consent';
    banner.setAttribute('role', 'region');
    banner.setAttribute('aria-label', 'Cookie consent');
    banner.innerHTML =
      '<div class="ac-cookie-consent-copy">' +
        '<h2>Cookie Preferences</h2>' +
        '<p>We use essential browser storage to support site navigation and booking preferences. ' +
          '<a href="' + escapeHtml(root + 'legal/privacy-policy/') + '">Privacy Policy</a></p>' +
      '</div>' +
      '<div class="ac-cookie-consent-actions">' +
        '<button type="button" class="btn-ac btn-ac-outline btn-ac-sm" data-ac-cookie-consent="accepted">Accept</button>' +
        '<button type="button" class="btn-ac btn-ac-primary btn-ac-sm" data-ac-cookie-consent="accepted-all">Accept All</button>' +
      '</div>';

    banner.addEventListener('click', function (event) {
      var button = event.target.closest('[data-ac-cookie-consent]');
      if (!button) return;

      try {
        global.localStorage.setItem(COOKIE_CONSENT_KEY, JSON.stringify({
          status: button.getAttribute('data-ac-cookie-consent'),
          savedAt: new Date().toISOString()
        }));
      } catch (error) {
        // Storage blocked
      }

      banner.remove();
    });

    document.body.appendChild(banner);
  }

  function renderModal() {
    if (document.getElementById('acContactModal')) return;
    var wrap = document.createElement('div');
    wrap.id = 'acContactModal';
    wrap.className = 'ac-modal-backdrop';
    wrap.setAttribute('role', 'dialog');
    wrap.setAttribute('aria-modal', 'true');
    wrap.setAttribute('aria-labelledby', 'acModalTitle');
    wrap.innerHTML =
      '<div class="ac-modal-dialog">' +
        '<div class="ac-modal-header">' +
          '<h3 id="acModalTitle">Contact Information</h3>' +
          '<button type="button" class="ac-modal-close" data-ac-modal-close aria-label="Close dialog">' +
            '<i class="bi bi-x-lg" aria-hidden="true"></i>' +
          '</button>' +
        '</div>' +
        '<div class="ac-modal-body" id="acModalBody"></div>' +
        '<div class="ac-modal-footer" id="acModalFooter"></div>' +
      '</div>';

    document.body.appendChild(wrap);

    wrap.addEventListener('click', function (e) {
      if (e.target === wrap || e.target.closest('[data-ac-modal-close]')) {
        closeModal();
      }
    });
  }

  function openModal(title, bodyHtml, footerHtml) {
    renderModal();
    var modal = document.getElementById('acContactModal');
    document.getElementById('acModalTitle').textContent = title;
    document.getElementById('acModalBody').innerHTML = bodyHtml;
    document.getElementById('acModalFooter').innerHTML = footerHtml ||
      '<button type="button" class="btn-ac btn-ac-primary btn-ac-sm" data-ac-modal-close>Close</button>';
    modal.classList.add('is-open');
    var closeBtn = modal.querySelector('.ac-modal-close');
    if (closeBtn) closeBtn.focus();
  }

  function closeModal() {
    var modal = document.getElementById('acContactModal');
    if (modal) modal.classList.remove('is-open');
  }

  function formatIndianPhoneDisplay(tenDigits) {
    var d = String(tenDigits || '').replace(/\D/g, '');
    if (d.length === 12 && d.indexOf('91') === 0) d = d.slice(2);
    if (d.length === 10) {
      return '+91 ' + d.slice(0, 5) + ' ' + d.slice(5);
    }
    return tenDigits;
  }

  function getDispatchContacts(cfg) {
    var list = [];
    var seen = {};
    var rawDisplay = String(cfg.phoneDisplay || '');
    var segments = rawDisplay.split('|');

    for (var i = 0; i < segments.length; i++) {
      var seg = segments[i].trim();
      if (!seg) continue;
      var colonIdx = seg.indexOf(':');
      var roleName = colonIdx !== -1 ? seg.slice(0, colonIdx).trim() : 'Dispatch Desk';
      var numbersPart = colonIdx !== -1 ? seg.slice(colonIdx + 1) : seg;
      var matches = numbersPart.match(/\d{10}/g) || [];
      for (var m = 0; m < matches.length; m++) {
        var num = matches[m];
        if (seen[num]) continue;
        seen[num] = true;
        var cleanWa = cfg.getCleanWhatsApp ? cfg.getCleanWhatsApp() : '';
        var isWa = Boolean(cleanWa && (cleanWa === '91' + num || cleanWa === num));
        list.push({
          label: roleName,
          role: isWa ? '24/7 Dispatch & WhatsApp' : '24/7 Primary Dispatch',
          digits: '91' + num,
          rawTen: num,
          formatted: formatIndianPhoneDisplay(num),
          hasWhatsApp: isWa
        });
      }
    }

    if (!list.length && cfg.hasPhone && cfg.hasPhone()) {
      var primary = cfg.getCleanPhone();
      var ten = primary.length === 12 && primary.indexOf('91') === 0 ? primary.slice(2) : primary;
      list.push({
        label: cfg.companyName || 'AIRLINES CABS',
        role: '24/7 Dispatch Desk',
        digits: primary,
        rawTen: ten,
        formatted: formatIndianPhoneDisplay(ten),
        hasWhatsApp: cfg.hasWhatsApp && cfg.hasWhatsApp()
      });
    }

    return list;
  }

  function copyToClipboard(text, buttonEl, copiedText) {
    var original = buttonEl ? buttonEl.innerHTML : '';
    var doneLabel = copiedText || 'Copied to Clipboard';
    function showCopied() {
      if (!buttonEl) return;
      buttonEl.innerHTML = '<i class="bi bi-check2" aria-hidden="true"></i><span>' + escapeHtml(doneLabel) + '</span>';
      setTimeout(function () {
        buttonEl.innerHTML = original;
      }, 2200);
    }

    if (navigator.clipboard && typeof navigator.clipboard.writeText === 'function') {
      navigator.clipboard.writeText(text).then(showCopied).catch(function () {
        fallbackCopyText(text);
        showCopied();
      });
    } else {
      fallbackCopyText(text);
      showCopied();
    }
  }

  function fallbackCopyText(text) {
    var ta = document.createElement('textarea');
    ta.value = text;
    ta.setAttribute('readonly', '');
    ta.style.position = 'fixed';
    ta.style.opacity = '0';
    document.body.appendChild(ta);
    ta.select();
    try {
      document.execCommand('copy');
    } catch (err) {
      // Clipboard blocked by browser policy
    }
    document.body.removeChild(ta);
  }

  function buildCallCardHtml(options) {
    var opts = options || {};
    var cfg = global.AIRLINES_CABS_CONFIG;
    if (!cfg || !cfg.hasPhone()) {
      return '<p class="small text-muted mb-0">Dispatch phone details are updating.</p>';
    }

    var contacts = getDispatchContacts(cfg);
    var rowsHtml = '';
    for (var i = 0; i < contacts.length; i++) {
      var c = contacts[i];
      rowsHtml +=
        '<div class="ac-call-card-row">' +
          '<div class="ac-call-card-person">' +
            '<span class="ac-call-card-name">' + escapeHtml(c.label) + '</span>' +
            '<span class="ac-call-card-role">' + escapeHtml(c.role) + '</span>' +
            '<a class="ac-call-card-number" href="tel:+' + escapeHtml(c.digits) + '">' + escapeHtml(c.formatted) + '</a>' +
          '</div>' +
          '<div class="ac-call-card-actions">' +
            '<a class="btn-ac btn-ac-primary btn-ac-sm" href="tel:+' + escapeHtml(c.digits) + '" aria-label="Call ' + escapeHtml(c.label) + ' at ' + escapeHtml(c.formatted) + '">' +
              '<i class="bi bi-telephone-fill" aria-hidden="true"></i><span>Call</span>' +
            '</a>' +
            '<button type="button" class="btn-ac btn-ac-outline btn-ac-sm" data-ac-copy-phone="' + escapeHtml(c.rawTen) + '" aria-label="Copy ' + escapeHtml(c.formatted) + '">' +
              '<i class="bi bi-clipboard" aria-hidden="true"></i><span>Copy</span>' +
            '</button>' +
          '</div>' +
        '</div>';
    }

    var waHtml = '';
    if (opts.includeWhatsApp && cfg.hasWhatsApp()) {
      var waMsg = opts.vehicleName
        ? 'Hello AIRLINES CABS, I would like to book ' + opts.vehicleName + ' and confirm the fare.'
        : 'Hello AIRLINES CABS, I would like to confirm cab availability and fare.';
      waHtml =
        '<div class="ac-call-card-footer-cta">' +
          '<a class="btn-ac btn-ac-whatsapp btn-ac-sm w-100" href="' + escapeHtml(cfg.buildWhatsAppUrl(waMsg)) + '" target="_blank" rel="noopener noreferrer">' +
            '<i class="bi bi-whatsapp" aria-hidden="true"></i><span>WhatsApp Dispatch (' + escapeHtml(formatIndianPhoneDisplay(cfg.whatsappDigits)) + ')</span>' +
          '</a>' +
        '</div>';
    }

    var addrHtml = (opts.showAddress && cfg.hasAddress())
      ? '<div class="ac-call-card-address"><i class="bi bi-geo-alt-fill" aria-hidden="true"></i><span>' + escapeHtml(cfg.officeAddress) + '</span></div>'
      : '';

    return (
      '<div class="ac-call-card' + (opts.compact ? ' ac-call-card--compact' : '') + '">' +
        '<div class="ac-call-card-head">' +
          '<div class="ac-call-card-badge"><i class="bi bi-headset" aria-hidden="true"></i><span>24/7 Dispatch Desk</span></div>' +
          '<span class="ac-call-card-city">Bengaluru</span>' +
        '</div>' +
        '<div class="ac-call-card-list">' + rowsHtml + '</div>' +
        addrHtml +
        waHtml +
      '</div>'
    );
  }

  function openCallCardModal() {
    var root = getRootPrefix();
    openModal(
      'Call AIRLINES CABS — 24/7 Dispatch',
      '<p class="small text-muted mb-3">Tap a number below to dial directly, or copy a dispatch number to call from your phone.</p>' +
        buildCallCardHtml({ includeWhatsApp: true, showAddress: true }),
      '<a class="btn-ac btn-ac-outline btn-ac-sm" href="' + escapeHtml(root + 'contact-us/#booking-form') + '" data-ac-modal-close>Open Booking Form</a>' +
      '<button type="button" class="btn-ac btn-ac-primary btn-ac-sm" data-ac-modal-close>Close</button>'
    );
  }

  function hydrateContactElements() {
    var cfg = global.AIRLINES_CABS_CONFIG;

    var slots = document.querySelectorAll('[data-ac-slot]');
    for (var i = 0; i < slots.length; i++) {
      var el = slots[i];
      var type = el.getAttribute('data-ac-slot');
      if (type === 'phone') {
        el.innerHTML = cfg.hasPhone()
          ? '<a href="tel:+' + escapeHtml(cfg.getCleanPhone()) + '">' + escapeHtml(cfg.phoneDisplay) + '</a>'
          : '<span class="text-muted">Update verified phone number in <code>js/config.js</code></span>';
      } else if (type === 'call-card') {
        el.innerHTML = buildCallCardHtml({
          compact: el.getAttribute('data-ac-compact') === 'true',
          includeWhatsApp: el.getAttribute('data-ac-include-wa') === 'true',
          showAddress: el.getAttribute('data-ac-show-address') === 'true'
        });
      } else if (type === 'whatsapp') {
        el.innerHTML = cfg.hasWhatsApp()
          ? '<a href="' + escapeHtml(cfg.buildWhatsAppUrl('Hello AIRLINES CABS, I would like to enquire about a cab service.')) + '" target="_blank" rel="noopener noreferrer">' + escapeHtml(cfg.whatsappDisplay || cfg.whatsappDigits) + '</a>'
          : '<span class="text-muted">Update verified WhatsApp number in <code>js/config.js</code></span>';
      } else if (type === 'email') {
        el.innerHTML = cfg.hasEmail()
          ? '<a href="mailto:' + escapeHtml(cfg.email) + '">' + escapeHtml(cfg.email) + '</a>'
          : '<span class="text-muted">Update verified email in <code>js/config.js</code></span>';
      } else if (type === 'address') {
        el.innerHTML = cfg.hasAddress()
          ? escapeHtml(cfg.officeAddress)
          : '<span class="text-muted">Bengaluru, Karnataka</span>';
      } else if (type === 'hours') {
        el.innerHTML = (cfg.operatingHours && cfg.operatingHours.trim())
          ? escapeHtml(cfg.operatingHours)
          : '<span class="text-muted">Confirm pickup timing &amp; availability directly on enquiry.</span>';
      } else if (type === 'service-area') {
        el.innerHTML = (cfg.serviceArea && cfg.serviceArea.trim())
          ? escapeHtml(cfg.serviceArea)
          : '<span class="text-muted">Bengaluru &amp; Regional Outstation Corridors</span>';
      } else if (type === 'social') {
        el.innerHTML = renderSocialLinks(cfg);
      }
    }

    var actions = document.querySelectorAll('[data-ac-action]');
    for (var j = 0; j < actions.length; j++) {
      var btn = actions[j];
      var action = btn.getAttribute('data-ac-action');
      if (action === 'call' && cfg.hasPhone()) {
        btn.setAttribute('href', 'tel:+' + cfg.getCleanPhone());
        btn.removeAttribute('data-ac-unconfigured');
      } else if (action === 'call') {
        btn.setAttribute('data-ac-unconfigured', 'call');
      } else if (action === 'whatsapp' && cfg.hasWhatsApp()) {
        var customMsg = btn.getAttribute('data-ac-message') || 'Hello AIRLINES CABS, I would like to enquire about a cab service.';
        btn.setAttribute('href', cfg.buildWhatsAppUrl(customMsg));
        btn.setAttribute('target', '_blank');
        btn.setAttribute('rel', 'noopener noreferrer');
        btn.removeAttribute('data-ac-unconfigured');
      } else if (action === 'whatsapp') {
        btn.setAttribute('data-ac-unconfigured', 'whatsapp');
      } else if (action === 'email' && cfg.hasEmail()) {
        btn.setAttribute('href', 'mailto:' + cfg.email);
        btn.removeAttribute('data-ac-unconfigured');
      } else if (action === 'email') {
        btn.setAttribute('data-ac-unconfigured', 'email');
      }
    }
  }

  function handleUnconfiguredClicks() {
    if (document.body.getAttribute('data-ac-action-bound') === '1') return;
    document.body.setAttribute('data-ac-action-bound', '1');

    document.addEventListener('click', function (e) {
      var copyPhoneBtn = e.target.closest('[data-ac-copy-phone]');
      if (copyPhoneBtn) {
        e.preventDefault();
        copyToClipboard(copyPhoneBtn.getAttribute('data-ac-copy-phone'), copyPhoneBtn, 'Copied');
        return;
      }

      var callBtn = e.target.closest('[data-ac-action="call"]');
      if (callBtn && !callBtn.hasAttribute('data-ac-unconfigured')) {
        if (global.innerWidth >= 768) {
          e.preventDefault();
          openCallCardModal();
        }
        return;
      }

      var target = e.target.closest('[data-ac-unconfigured]');
      if (!target) return;

      e.preventDefault();
      var kind = target.getAttribute('data-ac-unconfigured');
      var root = getRootPrefix();

      if (kind === 'call') {
        openModal(
          'Phone Desk',
          '<p>Direct calling activates once the verified phone number is set in <code>js/config.js</code>.</p>',
          '<a class="btn-ac btn-ac-outline btn-ac-sm" href="' + escapeHtml(root + 'contact-us/') + '" data-ac-modal-close>Open Contact Page</a>' +
          '<button type="button" class="btn-ac btn-ac-primary btn-ac-sm" data-ac-modal-close>Close</button>'
        );
      } else if (kind === 'whatsapp') {
        openModal(
          'WhatsApp Enquiry',
          '<p>You can prepare your complete booking enquiry on the Contact &amp; Booking page.</p>',
          '<a class="btn-ac btn-ac-whatsapp btn-ac-sm" href="' + escapeHtml(root + 'contact-us/#booking-form') + '" data-ac-modal-close>Open Booking Form</a>' +
          '<button type="button" class="btn-ac btn-ac-primary btn-ac-sm" data-ac-modal-close>Close</button>'
        );
      }
    });

    document.addEventListener('keydown', function (e) {
      if (e.key === 'Escape') {
        closeModal();
      }
    });
  }

  function initComponents() {
    renderHeader();
    renderFooter();
    renderFloatingWhatsApp();
    renderMobileContactBar();
    renderCookieConsent();
    renderModal();
    hydrateContactElements();
    handleUnconfiguredClicks();
  }

  global.AirlinesCabsComponents = {
    init: initComponents,
    openModal: openModal,
    closeModal: closeModal,
    openCallCardModal: openCallCardModal,
    buildCallCardHtml: buildCallCardHtml,
    copyToClipboard: copyToClipboard,
    escapeHtml: escapeHtml
  };
})(window);
