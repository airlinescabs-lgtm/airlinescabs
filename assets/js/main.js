/**
 * AIRLINES CABS — Main Application Entry (js/main.js)
 * Coordinates shared components, navigation, booking forms, scroll reveal,
 * animated factual counters, testimonials slider, interactive mode tabs,
 * and accessible accordion fallbacks.
 */
(function (global) {
  'use strict';

  function prefersReducedMotion() {
    return typeof global.matchMedia === 'function' &&
      global.matchMedia('(prefers-reduced-motion: reduce)').matches;
  }

  function initAccordionsFallback() {
    if (global.bootstrap && global.bootstrap.Collapse) return;

    var buttons = document.querySelectorAll('.ac-accordion .accordion-button');
    for (var i = 0; i < buttons.length; i++) {
      buttons[i].addEventListener('click', function () {
        var targetSelector = this.getAttribute('data-bs-target');
        if (!targetSelector) return;
        var panel = document.querySelector(targetSelector);
        if (!panel) return;
        var isExpanded = this.getAttribute('aria-expanded') === 'true';
        this.setAttribute('aria-expanded', isExpanded ? 'false' : 'true');
        this.classList.toggle('collapsed', isExpanded);
        panel.classList.toggle('show', !isExpanded);
      });
    }
  }

  function initScrollReveal() {
    var targets = document.querySelectorAll(
      'main .ac-section .ac-card, main .ac-section .ac-feature-box, ' +
      'main .ac-section .ac-step-card, main .ac-section .ac-section-header'
    );
    if (!targets.length) return;

    if (prefersReducedMotion() || typeof global.IntersectionObserver !== 'function') {
      return;
    }

    document.documentElement.classList.add('ac-reveal-ready');
    for (var i = 0; i < targets.length; i++) {
      targets[i].setAttribute('data-ac-reveal', '');
    }

    var observer = new global.IntersectionObserver(function (entries) {
      for (var j = 0; j < entries.length; j++) {
        if (entries[j].isIntersecting) {
          entries[j].target.classList.add('is-revealed');
          observer.unobserve(entries[j].target);
        }
      }
    }, { threshold: 0.06, rootMargin: '0px 0px -20px 0px' });

    for (var k = 0; k < targets.length; k++) {
      var rect = targets[k].getBoundingClientRect();
      if (rect.top < global.innerHeight * 0.92) {
        targets[k].classList.add('is-revealed');
      } else {
        observer.observe(targets[k]);
      }
    }
  }

  function animateCounter(el) {
    var target = parseInt(el.getAttribute('data-ac-counter'), 10);
    if (isNaN(target) || target <= 0) return;
    var suffix = el.getAttribute('data-ac-counter-suffix') || '';

    if (prefersReducedMotion()) {
      el.textContent = target + suffix;
      return;
    }

    var duration = 750;
    var start = null;
    function step(ts) {
      if (!start) start = ts;
      var progress = Math.min((ts - start) / duration, 1);
      var eased = 1 - Math.pow(1 - progress, 3);
      var current = Math.round(eased * target);
      el.textContent = current + suffix;
      if (progress < 1) {
        global.requestAnimationFrame(step);
      } else {
        el.textContent = target + suffix;
      }
    }
    global.requestAnimationFrame(step);
  }

  function initCounters() {
    var counters = document.querySelectorAll('[data-ac-counter]');
    if (!counters.length) return;

    if (prefersReducedMotion() || typeof global.IntersectionObserver !== 'function') {
      for (var i = 0; i < counters.length; i++) {
        var t = counters[i].getAttribute('data-ac-counter');
        var s = counters[i].getAttribute('data-ac-counter-suffix') || '';
        counters[i].textContent = t + s;
      }
      return;
    }

    var observer = new global.IntersectionObserver(function (entries) {
      for (var j = 0; j < entries.length; j++) {
        if (entries[j].isIntersecting) {
          animateCounter(entries[j].target);
          observer.unobserve(entries[j].target);
        }
      }
    }, { threshold: 0.25 });

    for (var k = 0; k < counters.length; k++) {
      observer.observe(counters[k]);
    }
  }

  function initTestimonialSlider() {
    var sliders = document.querySelectorAll('[data-ac-slider]');
    for (var i = 0; i < sliders.length; i++) {
      (function (rootEl) {
        var track = rootEl.querySelector('.ac-slider-track');
        var slides = rootEl.querySelectorAll('.ac-slider-slide');
        var prevBtn = rootEl.querySelector('[data-ac-slider-prev]');
        var nextBtn = rootEl.querySelector('[data-ac-slider-next]');
        var dotsHost = rootEl.querySelector('[data-ac-slider-dots]');
        if (!track || !slides.length) return;

        var currentIndex = 0;
        var touchStartX = 0;

        function getVisibleCount() {
          if (global.innerWidth >= 1024) return 3;
          if (global.innerWidth >= 768) return 2;
          return 1;
        }

        function getMaxIndex() {
          return Math.max(0, slides.length - getVisibleCount());
        }

        function renderDots() {
          if (!dotsHost) return;
          var maxIdx = getMaxIndex();
          var html = '';
          for (var d = 0; d <= maxIdx; d++) {
            html +=
              '<button type="button" class="ac-slider-dot' + (d === currentIndex ? ' is-active' : '') + '"' +
                ' aria-label="View testimonial slide ' + (d + 1) + '"' +
                ' aria-pressed="' + (d === currentIndex ? 'true' : 'false') + '"' +
                ' data-ac-dot-index="' + d + '"></button>';
          }
          dotsHost.innerHTML = html;

          var dotBtns = dotsHost.querySelectorAll('.ac-slider-dot');
          for (var b = 0; b < dotBtns.length; b++) {
            dotBtns[b].addEventListener('click', function () {
              goTo(parseInt(this.getAttribute('data-ac-dot-index'), 10));
            });
          }
        }

        function goTo(index) {
          var maxIdx = getMaxIndex();
          if (index < 0) index = maxIdx;
          if (index > maxIdx) index = 0;
          currentIndex = index;

          var visible = getVisibleCount();
          var offsetPct = (100 / visible) * currentIndex;
          track.style.transform = 'translateX(-' + offsetPct + '%)';

          if (dotsHost) {
            var dots = dotsHost.querySelectorAll('.ac-slider-dot');
            for (var k = 0; k < dots.length; k++) {
              var active = k === currentIndex;
              dots[k].classList.toggle('is-active', active);
              dots[k].setAttribute('aria-pressed', active ? 'true' : 'false');
            }
          }
        }

        if (prevBtn) {
          prevBtn.addEventListener('click', function () {
            goTo(currentIndex - 1);
          });
        }
        if (nextBtn) {
          nextBtn.addEventListener('click', function () {
            goTo(currentIndex + 1);
          });
        }

        rootEl.addEventListener('keydown', function (e) {
          if (e.key === 'ArrowLeft') goTo(currentIndex - 1);
          if (e.key === 'ArrowRight') goTo(currentIndex + 1);
        });

        rootEl.addEventListener('touchstart', function (e) {
          if (e.touches && e.touches.length) {
            touchStartX = e.touches[0].clientX;
          }
        }, { passive: true });

        rootEl.addEventListener('touchend', function (e) {
          if (!e.changedTouches || !e.changedTouches.length) return;
          var diff = touchStartX - e.changedTouches[0].clientX;
          if (Math.abs(diff) > 40) {
            goTo(diff > 0 ? currentIndex + 1 : currentIndex - 1);
          }
        }, { passive: true });

        global.addEventListener('resize', function () {
          renderDots();
          goTo(Math.min(currentIndex, getMaxIndex()));
        });

        renderDots();
        goTo(0);
      })(sliders[i]);
    }
  }

  function initModeTabs() {
    var tabGroups = document.querySelectorAll('[data-ac-mode-tabs]');
    for (var i = 0; i < tabGroups.length; i++) {
      (function (group) {
        var tabs = group.querySelectorAll('[data-ac-mode-value]');
        var targetSelector = group.getAttribute('data-ac-mode-target');
        var scope = targetSelector ? document.querySelector(targetSelector) : document;
        var summaryEl = group.parentElement ? group.parentElement.querySelector('[data-ac-mode-summary]') : null;

        function activateTab(tab) {
          var mode = tab.getAttribute('data-ac-mode-value');
          var summaryText = tab.getAttribute('data-ac-mode-desc') || '';
          var tripParam = tab.getAttribute('data-ac-mode-trip') || mode;

          for (var j = 0; j < tabs.length; j++) {
            var isActive = tabs[j] === tab;
            tabs[j].classList.toggle('is-active', isActive);
            tabs[j].setAttribute('aria-selected', isActive ? 'true' : 'false');
          }

          if (summaryEl && summaryText) {
            summaryEl.textContent = summaryText;
          }

          if (scope && tripParam) {
            var bookLinks = scope.querySelectorAll('a[href*="contact-us/"]');
            for (var k = 0; k < bookLinks.length; k++) {
              var href = bookLinks[k].getAttribute('href') || '';
              if (href.indexOf('vehicle=') !== -1) {
                var base = href.split('#')[0];
                var cleanBase = base.replace(/(&|\?)tripType=[^&]*/g, '');
                var sep = cleanBase.indexOf('?') !== -1 ? '&' : '?';
                bookLinks[k].setAttribute('href', cleanBase + sep + 'tripType=' + encodeURIComponent(tripParam) + '#booking-form');
              }
            }
          }
        }

        for (var t = 0; t < tabs.length; t++) {
          tabs[t].addEventListener('click', function () {
            activateTab(this);
          });
        }
      })(tabGroups[i]);
    }
  }

  function initSmoothAnchors() {
    document.addEventListener('click', function (e) {
      var link = e.target.closest('a[href^="#"]');
      if (!link) return;
      var id = link.getAttribute('href');
      if (!id || id.length < 2) return;
      var target = document.querySelector(id);
      if (!target) return;
      e.preventDefault();
      target.scrollIntoView({
        behavior: prefersReducedMotion() ? 'auto' : 'smooth',
        block: 'start'
      });
    });
  }

  function init() {
    if (global.AirlinesCabsComponents) {
      global.AirlinesCabsComponents.init();
    }
    if (global.AirlinesCabsNavigation) {
      global.AirlinesCabsNavigation.init();
    }
    if (global.AirlinesCabsBooking) {
      global.AirlinesCabsBooking.init();
    }
    initAccordionsFallback();
    initScrollReveal();
    initCounters();
    initTestimonialSlider();
    initModeTabs();
    initSmoothAnchors();
  }

  global.AirlinesCabs = {
    init: init
  };

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', init);
  } else if (!global.__AC_MANUAL_BOOT__) {
    init();
  }
})(window);
