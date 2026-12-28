/**
 * AIRLINES CABS — Navigation Controller (js/navigation.js)
 * Desktop hover & click dropdowns, mobile tap dropdowns, hamburger drawer,
 * keyboard accessibility (Escape, Arrow keys, outside click), sticky shadow.
 */
(function (global) {
  'use strict';

  var boundGlobalEvents = false;

  function isDesktop() {
    return global.innerWidth >= 1200;
  }

  function closeAllDropdowns(exceptItem) {
    var items = document.querySelectorAll('.ac-nav-item-dropdown.is-open');
    for (var i = 0; i < items.length; i++) {
      if (exceptItem && items[i] === exceptItem) continue;
      items[i].classList.remove('is-open');
      var btn = items[i].querySelector('.ac-dropdown-toggle-btn');
      if (btn) btn.setAttribute('aria-expanded', 'false');
    }
  }

  function closeMobileMenu() {
    var nav = document.getElementById('acPrimaryNav');
    var toggle = document.getElementById('acMobileToggle');
    if (nav) nav.classList.remove('is-open');
    if (toggle) {
      toggle.setAttribute('aria-expanded', 'false');
      var icon = toggle.querySelector('i');
      if (icon) {
        icon.className = 'bi bi-list';
      }
    }
    closeAllDropdowns();
  }

  function toggleMobileMenu() {
    var nav = document.getElementById('acPrimaryNav');
    var toggle = document.getElementById('acMobileToggle');
    if (!nav || !toggle) return;

    var willOpen = !nav.classList.contains('is-open');
    nav.classList.toggle('is-open', willOpen);
    toggle.setAttribute('aria-expanded', willOpen ? 'true' : 'false');

    var icon = toggle.querySelector('i');
    if (icon) {
      icon.className = willOpen ? 'bi bi-x-lg' : 'bi bi-list';
    }

    if (!willOpen) {
      closeAllDropdowns();
    }
  }

  function updateHeaderScroll() {
    var header = document.getElementById('acHeader');
    if (!header) return;
    if (global.scrollY > 12) {
      header.classList.add('is-scrolled');
    } else {
      header.classList.remove('is-scrolled');
    }
  }

  function initNavigation() {
    var toggle = document.getElementById('acMobileToggle');
    var nav = document.getElementById('acPrimaryNav');
    if (!toggle || !nav) return;

    // Mobile hamburger toggle
    toggle.addEventListener('click', function (e) {
      e.preventDefault();
      e.stopPropagation();
      toggleMobileMenu();
    });

    // Dropdown toggle buttons (click on desktop & tap on mobile)
    var isHomeOnlyDemo = Boolean(global.AIRLINES_CABS_CONFIG && global.AIRLINES_CABS_CONFIG.homeOnlyDemo);
    var dropdownItems = isHomeOnlyDemo ? [] : nav.querySelectorAll('.ac-nav-item-dropdown');
    for (var i = 0; i < dropdownItems.length; i++) {
      (function (item) {
        var btn = item.querySelector('.ac-dropdown-toggle-btn');
        var menu = item.querySelector('.ac-dropdown-menu');
        if (!btn || !menu) return;

        btn.addEventListener('click', function (e) {
          e.preventDefault();
          e.stopPropagation();
          var isOpen = item.classList.contains('is-open');
          closeAllDropdowns(item);
          item.classList.toggle('is-open', !isOpen);
          btn.setAttribute('aria-expanded', !isOpen ? 'true' : 'false');
        });

        // Keyboard navigation inside dropdowns
        btn.addEventListener('keydown', function (e) {
          if (e.key === 'ArrowDown') {
            e.preventDefault();
            closeAllDropdowns(item);
            item.classList.add('is-open');
            btn.setAttribute('aria-expanded', 'true');
            var firstLink = menu.querySelector('a');
            if (firstLink) firstLink.focus();
          }
        });

        menu.addEventListener('keydown', function (e) {
          var links = Array.prototype.slice.call(menu.querySelectorAll('a'));
          var idx = links.indexOf(document.activeElement);
          if (e.key === 'ArrowDown') {
            e.preventDefault();
            if (links.length) links[(idx + 1) % links.length].focus();
          } else if (e.key === 'ArrowUp') {
            e.preventDefault();
            if (links.length) links[(idx - 1 + links.length) % links.length].focus();
          } else if (e.key === 'Escape') {
            e.preventDefault();
            item.classList.remove('is-open');
            btn.setAttribute('aria-expanded', 'false');
            btn.focus();
          }
        });

        // Desktop hover sync with aria-expanded
        item.addEventListener('mouseenter', function () {
          if (isDesktop()) {
            btn.setAttribute('aria-expanded', 'true');
          }
        });

        item.addEventListener('mouseleave', function () {
          if (isDesktop() && !item.classList.contains('is-open')) {
            btn.setAttribute('aria-expanded', 'false');
          }
        });
      })(dropdownItems[i]);
    }

    // Close mobile navigation after selecting any link
    var allLinks = nav.querySelectorAll('a[href]');
    for (var j = 0; j < allLinks.length; j++) {
      allLinks[j].addEventListener('click', function () {
        if (!isDesktop()) {
          closeMobileMenu();
        } else {
          closeAllDropdowns();
        }
      });
    }

    // Bind document-level handlers only once
    if (!boundGlobalEvents) {
      boundGlobalEvents = true;

      document.addEventListener('click', function (e) {
        var header = document.getElementById('acHeader');
        if (header && !header.contains(e.target)) {
          closeAllDropdowns();
          if (!isDesktop()) {
            closeMobileMenu();
          }
        }
      });

      document.addEventListener('keydown', function (e) {
        if (e.key === 'Escape') {
          closeAllDropdowns();
          if (!isDesktop()) {
            closeMobileMenu();
          }
        }
      });

      global.addEventListener('scroll', updateHeaderScroll, { passive: true });

      global.addEventListener('resize', function () {
        if (isDesktop()) {
          var navEl = document.getElementById('acPrimaryNav');
          if (navEl) navEl.classList.remove('is-open');
          closeAllDropdowns();
        }
      });
    }

    updateHeaderScroll();
  }

  global.AirlinesCabsNavigation = {
    init: initNavigation,
    closeMobileMenu: closeMobileMenu,
    closeAllDropdowns: closeAllDropdowns
  };
})(window);
