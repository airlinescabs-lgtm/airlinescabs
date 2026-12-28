/**
 * AIRLINES CABS — Booking, Quick Enquiry & Contact Forms (js/booking.js)
 *
 * Features:
 * - Required field validation
 * - Indian mobile number validation (exact 10 digits)
 * - Email format validation
 * - Prevents past pickup dates
 * - Clear field-level error messages and accessible feedback
 * - Duplicate submission guard
 * - Properly formatted, URL-encoded WhatsApp enquiry message generator
 * - Never displays a false booking confirmation or pretends a booking was saved
 */
(function (global) {
  'use strict';

  var EMAIL_REGEX = /^[a-zA-Z0-9.!#$%&'*+/=?^_`{|}~-]+@[a-zA-Z0-9-]+(?:\.[a-zA-Z0-9-]+)+$/;
  var lastSubmissionSignature = '';
  var lastSubmissionTime = 0;

  function getTodayISO() {
    var now = new Date();
    var y = now.getFullYear();
    var m = String(now.getMonth() + 1).padStart(2, '0');
    var d = String(now.getDate()).padStart(2, '0');
    return y + '-' + m + '-' + d;
  }

  function formatReadableDate(isoDate) {
    if (!isoDate) return '';
    var parts = isoDate.split('-');
    if (parts.length !== 3) return isoDate;
    var months = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
    var monthIdx = parseInt(parts[1], 10) - 1;
    return parts[2] + ' ' + (months[monthIdx] || parts[1]) + ' ' + parts[0];
  }

  function escapeHtml(str) {
    return String(str || '')
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;')
      .replace(/'/g, '&#39;');
  }

  function getQueryParams() {
    if (typeof URLSearchParams !== 'function') {
      return { get: function () { return null; } };
    }
    // Prefer hash query string when present (single-file preview), falling back to window.location.search
    var hash = global.location.hash || '';
    if (hash.indexOf('?') !== -1) {
      return new URLSearchParams(hash.slice(hash.indexOf('?')));
    }
    return new URLSearchParams(global.location.search || '');
  }

  function navigateTo(url) {
    if (typeof global.__acNavigate === 'function') {
      global.__acNavigate(url);
    } else {
      global.location.href = url;
    }
  }

  function setFieldError(field, message) {
    if (!field) return;
    var group = field.closest('.input-group');
    var errEl;
    if (group) {
      group.classList.add('has-invalid');
      errEl = group.nextElementSibling;
    } else {
      errEl = field.nextElementSibling;
    }
    field.classList.add('is-invalid');
    field.setAttribute('aria-invalid', 'true');
    if (errEl && errEl.classList.contains('ac-field-error')) {
      errEl.textContent = message;
    }
  }

  function clearFieldError(field) {
    if (!field) return;
    var group = field.closest('.input-group');
    if (group) {
      group.classList.remove('has-invalid');
    }
    field.classList.remove('is-invalid');
    field.removeAttribute('aria-invalid');
  }

  function buildGoogleMapsUrl(lat, lng) {
    return 'https://www.google.com/maps?q=' + encodeURIComponent(lat + ',' + lng);
  }

  function parseCoordsParam(raw) {
    if (!raw || typeof raw !== 'string') return null;
    var parts = raw.split(',');
    if (parts.length !== 2) return null;
    var lat = parseFloat(parts[0]);
    var lng = parseFloat(parts[1]);
    if (!isFinite(lat) || !isFinite(lng) || lat < -90 || lat > 90 || lng < -180 || lng > 180) {
      return null;
    }
    return { lat: lat.toFixed(6), lng: lng.toFixed(6) };
  }

  function getLocationCoords(input) {
    if (!input || !input.dataset) return null;
    var lat = input.dataset.acLat;
    var lng = input.dataset.acLng;
    if (!lat || !lng) return null;
    return {
      lat: lat,
      lng: lng,
      source: input.dataset.acCoordSource || 'gps'
    };
  }

  function getLocationEls(input) {
    var wrapper = input ? input.closest('.ac-location-field') : null;
    if (!wrapper) return {};
    return {
      wrapper: wrapper,
      btn: wrapper.querySelector('.ac-locate-btn'),
      status: wrapper.querySelector('.ac-location-status'),
      suggestions: wrapper.querySelector('.ac-location-suggestions')
    };
  }

  function clearLocationPin(input) {
    if (!input || !input.dataset) return;
    delete input.dataset.acLat;
    delete input.dataset.acLng;
    delete input.dataset.acCoordSource;
    delete input.dataset.acCoordLabel;
    var els = getLocationEls(input);
    if (els.btn) {
      els.btn.classList.remove('is-pinned');
    }
    if (els.status) {
      els.status.className = 'ac-location-status';
      els.status.innerHTML = '';
    }
  }

  function setLocationStatusError(input, message) {
    clearLocationPin(input);
    var els = getLocationEls(input);
    if (els.status) {
      els.status.className = 'ac-location-status is-error';
      els.status.innerHTML = '<i class="bi bi-exclamation-circle" aria-hidden="true"></i><span>' + escapeHtml(message) + '</span>';
    }
  }

  function setLocationPin(input, lat, lng, source, accuracy) {
    if (!input) return;
    input.dataset.acLat = String(lat);
    input.dataset.acLng = String(lng);
    input.dataset.acCoordSource = source || 'gps';
    input.dataset.acCoordLabel = input.value.trim();

    var els = getLocationEls(input);
    if (els.btn) {
      els.btn.classList.add('is-pinned');
    }
    if (els.status) {
      var label = source === 'search' ? 'Location selected' : 'Live GPS pinned';
      if (source !== 'search' && typeof accuracy === 'number' && isFinite(accuracy) && accuracy > 0) {
        label += ' (\u00b1' + Math.round(accuracy) + 'm)';
      }
      var icon = source === 'search' ? 'bi-pin-map-fill' : 'bi-geo-alt-fill';
      var mapUrl = buildGoogleMapsUrl(lat, lng);
      els.status.className = 'ac-location-status is-pinned';
      els.status.innerHTML =
        '<i class="bi ' + icon + '" aria-hidden="true"></i>' +
        '<span>' + escapeHtml(label) + '</span>' +
        '<span aria-hidden="true">&middot;</span>' +
        '<a href="' + escapeHtml(mapUrl) + '" target="_blank" rel="noopener noreferrer">View on Map</a>' +
        '<span aria-hidden="true">&middot;</span>' +
        '<button type="button" class="ac-location-clear">Clear pin</button>';

      var clearBtn = els.status.querySelector('.ac-location-clear');
      if (clearBtn) {
        clearBtn.addEventListener('click', function () {
          clearLocationPin(input);
        });
      }
    }
  }

  function formatNominatimPlace(item) {
    var addr = (item && item.address) || {};
    var primary = addr.aeroway || addr.amenity || addr.building || addr.road || addr.pedestrian || addr.neighbourhood || addr.suburb || addr.residential || '';
    var area = addr.suburb || addr.neighbourhood || addr.village || addr.town || addr.city_district || '';
    var city = addr.city || addr.town || addr.state_district || addr.county || '';
    var state = addr.state || '';
    var parts = [];
    [primary, area, city, state].forEach(function (part) {
      if (part && parts.indexOf(part) === -1) {
        parts.push(part);
      }
    });
    if (parts.length > 0) {
      if (addr.postcode && parts.indexOf(addr.postcode) === -1) {
        parts.push(addr.postcode);
      }
      return parts.join(', ');
    }
    return (item && item.display_name) ? item.display_name : '';
  }

  function fetchWithTimeout(url, timeoutMs, externalSignal) {
    if (typeof global.fetch !== 'function') {
      return Promise.reject(new Error('Fetch unavailable'));
    }
    var controller = typeof AbortController === 'function' ? new AbortController() : null;
    var timer = controller ? setTimeout(function () { controller.abort(); }, timeoutMs) : null;
    if (controller && externalSignal) {
      externalSignal.addEventListener('abort', function () { controller.abort(); });
    }
    return global.fetch(url, {
      signal: controller ? controller.signal : externalSignal,
      headers: { 'Accept': 'application/json' }
    }).then(function (res) {
      if (timer) clearTimeout(timer);
      if (!res.ok) throw new Error('HTTP ' + res.status);
      return res.json();
    }, function (err) {
      if (timer) clearTimeout(timer);
      throw err;
    });
  }

  function reverseGeocodeCoords(lat, lng) {
    var url = 'https://nominatim.openstreetmap.org/reverse?format=jsonv2&lat=' +
      encodeURIComponent(lat) + '&lon=' + encodeURIComponent(lng) + '&zoom=18&addressdetails=1';
    return fetchWithTimeout(url, 6000).then(function (data) {
      return formatNominatimPlace(data);
    }).catch(function () {
      return '';
    });
  }

  function searchLocations(query, signal) {
    var url = 'https://nominatim.openstreetmap.org/search?format=jsonv2&countrycodes=in&addressdetails=1&limit=5&q=' +
      encodeURIComponent(query);
    return fetchWithTimeout(url, 5500, signal).then(function (items) {
      if (!Array.isArray(items)) return [];
      return items.map(function (item) {
        var formatted = formatNominatimPlace(item);
        var parts = formatted.split(', ');
        return {
          title: parts[0] || item.display_name,
          subtitle: parts.slice(1).join(', ') || item.display_name,
          fullLabel: formatted || item.display_name,
          lat: parseFloat(item.lat).toFixed(6),
          lng: parseFloat(item.lon).toFixed(6)
        };
      });
    });
  }

  function hideSuggestions(listEl) {
    if (!listEl) return;
    listEl.hidden = true;
    listEl.innerHTML = '';
  }

  function initLiveLocationField(input) {
    var els = getLocationEls(input);
    var btn = els.btn;
    var listEl = els.suggestions;
    var debounceTimer = null;
    var activeController = null;
    var activeIndex = -1;
    var currentResults = [];

    function selectSuggestion(item) {
      if (!item) return;
      input.value = item.fullLabel;
      clearFieldError(input);
      setLocationPin(input, item.lat, item.lng, 'search');
      hideSuggestions(listEl);
    }

    function updateActiveOption(nextIndex) {
      if (!listEl || listEl.hidden) return;
      var options = listEl.querySelectorAll('.ac-location-option');
      if (!options.length) return;
      if (nextIndex < 0) nextIndex = options.length - 1;
      if (nextIndex >= options.length) nextIndex = 0;
      activeIndex = nextIndex;
      for (var i = 0; i < options.length; i++) {
        options[i].classList.toggle('is-active', i === activeIndex);
        options[i].setAttribute('aria-selected', i === activeIndex ? 'true' : 'false');
      }
    }

    function renderSuggestions(results) {
      if (!listEl) return;
      currentResults = results || [];
      activeIndex = -1;
      if (!currentResults.length) {
        hideSuggestions(listEl);
        return;
      }
      var html = '';
      for (var i = 0; i < currentResults.length; i++) {
        var item = currentResults[i];
        html +=
          '<button type="button" class="ac-location-option" role="option" aria-selected="false" data-ac-option-index="' + i + '">' +
            '<i class="bi bi-geo-alt" aria-hidden="true"></i>' +
            '<span>' +
              '<span class="ac-location-option-title">' + escapeHtml(item.title) + '</span>' +
              (item.subtitle ? '<span class="ac-location-option-sub">' + escapeHtml(item.subtitle) + '</span>' : '') +
            '</span>' +
          '</button>';
      }
      listEl.innerHTML = html;
      listEl.hidden = false;

      var optButtons = listEl.querySelectorAll('.ac-location-option');
      for (var j = 0; j < optButtons.length; j++) {
        optButtons[j].addEventListener('mousedown', function (e) {
          e.preventDefault();
          var idx = parseInt(this.getAttribute('data-ac-option-index'), 10);
          selectSuggestion(currentResults[idx]);
        });
      }
    }

    if (btn) {
      var defaultBtnHtml = btn.innerHTML;
      btn.addEventListener('click', function () {
        hideSuggestions(listEl);
        if (!navigator.geolocation) {
          setLocationStatusError(input, 'Live GPS is not supported by this browser. Please type your location.');
          return;
        }
        var isLocalhost = global.location.hostname === 'localhost' || global.location.hostname === '127.0.0.1';
        if (global.isSecureContext === false && !isLocalhost) {
          setLocationStatusError(input, 'Live GPS requires HTTPS. Please type your location or open the live HTTPS site.');
          return;
        }

        btn.disabled = true;
        btn.innerHTML = '<i class="bi bi-arrow-repeat ac-spin" aria-hidden="true"></i><span class="ac-locate-label">Locating...</span>';
        if (els.status) {
          els.status.className = 'ac-location-status';
          els.status.innerHTML = '<i class="bi bi-crosshair" aria-hidden="true"></i><span>Detecting your current GPS location...</span>';
        }

        navigator.geolocation.getCurrentPosition(
          function (position) {
            var lat = position.coords.latitude.toFixed(6);
            var lng = position.coords.longitude.toFixed(6);
            var accuracy = position.coords.accuracy;

            reverseGeocodeCoords(lat, lng).then(function (address) {
              btn.disabled = false;
              btn.innerHTML = defaultBtnHtml;
              input.value = address || ('Current Location (' + Number(lat).toFixed(5) + ', ' + Number(lng).toFixed(5) + ')');
              clearFieldError(input);
              setLocationPin(input, lat, lng, 'gps', accuracy);
            });
          },
          function (err) {
            btn.disabled = false;
            btn.innerHTML = defaultBtnHtml;
            var msg = 'Unable to detect your live location. Please type your address manually.';
            if (err && err.code === 1) {
              msg = 'Location access was denied. Allow location permission in browser settings or type your address.';
            } else if (err && err.code === 2) {
              msg = 'Location signal unavailable. Check GPS/Wi-Fi or type your address manually.';
            } else if (err && err.code === 3) {
              msg = 'Location request timed out. Please try again or type your address.';
            }
            setLocationStatusError(input, msg);
          },
          { enableHighAccuracy: true, timeout: 12000, maximumAge: 30000 }
        );
      });
    }

    input.addEventListener('input', function () {
      var val = input.value.trim();
      var coordSource = input.dataset.acCoordSource;
      var coordLabel = input.dataset.acCoordLabel || '';

      if (!val) {
        clearLocationPin(input);
        hideSuggestions(listEl);
        return;
      }

      if (coordSource === 'search' && val !== coordLabel) {
        clearLocationPin(input);
      }

      if (!listEl) return;
      if (debounceTimer) clearTimeout(debounceTimer);
      if (activeController) {
        activeController.abort();
        activeController = null;
      }

      if (val.length < 3 || val === coordLabel || val.indexOf('Current Location (') === 0) {
        hideSuggestions(listEl);
        return;
      }

      debounceTimer = setTimeout(function () {
        activeController = typeof AbortController === 'function' ? new AbortController() : null;
        var signal = activeController ? activeController.signal : undefined;
        searchLocations(val, signal).then(function (results) {
          if (document.activeElement === input) {
            renderSuggestions(results);
          }
        }).catch(function () {
          hideSuggestions(listEl);
        });
      }, 500);
    });

    input.addEventListener('keydown', function (e) {
      if (!listEl || listEl.hidden) return;
      if (e.key === 'ArrowDown') {
        e.preventDefault();
        updateActiveOption(activeIndex + 1);
      } else if (e.key === 'ArrowUp') {
        e.preventDefault();
        updateActiveOption(activeIndex - 1);
      } else if (e.key === 'Enter' && activeIndex >= 0 && currentResults[activeIndex]) {
        e.preventDefault();
        selectSuggestion(currentResults[activeIndex]);
      } else if (e.key === 'Escape') {
        hideSuggestions(listEl);
      }
    });

    input.addEventListener('blur', function () {
      setTimeout(function () {
        hideSuggestions(listEl);
      }, 150);
    });
  }

  function initLiveLocations() {
    var inputs = document.querySelectorAll('[data-ac-location-input]');
    for (var i = 0; i < inputs.length; i++) {
      initLiveLocationField(inputs[i]);
    }
  }

  function applyMinDates() {
    var today = getTodayISO();
    var dateInputs = document.querySelectorAll('input[type="date"][data-min-today="true"]');
    for (var i = 0; i < dateInputs.length; i++) {
      dateInputs[i].setAttribute('min', today);
    }
  }

  function copyToClipboard(text, buttonEl) {
    if (!text) return;
    if (global.AirlinesCabsComponents && typeof global.AirlinesCabsComponents.copyToClipboard === 'function') {
      global.AirlinesCabsComponents.copyToClipboard(text, buttonEl, 'Copied to Clipboard');
      return;
    }
    var original = buttonEl ? buttonEl.innerHTML : '';
    function showCopied() {
      if (!buttonEl) return;
      buttonEl.innerHTML = '<i class="bi bi-check2" aria-hidden="true"></i><span>Copied to Clipboard</span>';
      setTimeout(function () {
        buttonEl.innerHTML = original;
      }, 2200);
    }

    if (navigator.clipboard && typeof navigator.clipboard.writeText === 'function') {
      navigator.clipboard.writeText(text).then(showCopied).catch(function () {
        fallbackCopy(text);
        showCopied();
      });
    } else {
      fallbackCopy(text);
      showCopied();
    }
  }

  function fallbackCopy(text) {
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
      // Clipboard blocked by browser security policy
    }
    document.body.removeChild(ta);
  }

  function enforceNumericMobile(input) {
    if (!input) return;
    input.addEventListener('input', function () {
      var raw = input.value.replace(/\D/g, '');
      if (raw.length === 12 && raw.indexOf('91') === 0) {
        raw = raw.slice(2);
      } else if (raw.length === 11 && raw.indexOf('0') === 0) {
        raw = raw.slice(1);
      }
      var digitsOnly = raw.slice(0, 10);
      if (input.value !== digitsOnly) {
        input.value = digitsOnly;
      }
      clearFieldError(input);
    });
  }

  function initQuickBookingForm() {
    var form = document.getElementById('acQuickBookingForm');
    if (!form) return;

    var root = (document.body && document.body.getAttribute('data-root')) || '';
    if (root && root.charAt(root.length - 1) !== '/') root += '/';

    form.addEventListener('submit', function (e) {
      e.preventDefault();
      var pickup = form.querySelector('[name="pickup"]');
      var drop = form.querySelector('[name="drop"]');
      var date = form.querySelector('[name="date"]');
      var tripType = form.querySelector('[name="tripType"]');
      var vehicle = form.querySelector('[name="vehicle"]');

      var valid = true;
      var firstInvalid = null;

      [pickup, drop, date].forEach(clearFieldError);

      if (!pickup.value.trim() || pickup.value.trim().length < 2) {
        setFieldError(pickup, 'Please enter your pickup location.');
        valid = false;
        firstInvalid = firstInvalid || pickup;
      }
      if (!drop.value.trim() || drop.value.trim().length < 2) {
        setFieldError(drop, 'Please enter your drop location.');
        valid = false;
        firstInvalid = firstInvalid || drop;
      }
      if (date.value && date.value < getTodayISO()) {
        setFieldError(date, 'Pickup date cannot be in the past.');
        valid = false;
        firstInvalid = firstInvalid || date;
      }

      if (!valid) {
        if (firstInvalid) firstInvalid.focus();
        return;
      }

      var pickupCoords = getLocationCoords(pickup);
      var dropCoords = getLocationCoords(drop);
      var time = form.querySelector('[name="time"]');
      var passengers = form.querySelector('[name="passengers"]');

      var params = [];
      params.push('pickup=' + encodeURIComponent(pickup.value.trim()));
      params.push('drop=' + encodeURIComponent(drop.value.trim()));
      if (pickupCoords) {
        params.push('pickupCoords=' + encodeURIComponent(pickupCoords.lat + ',' + pickupCoords.lng));
        params.push('pickupCoordSrc=' + encodeURIComponent(pickupCoords.source));
      }
      if (dropCoords) {
        params.push('dropCoords=' + encodeURIComponent(dropCoords.lat + ',' + dropCoords.lng));
        params.push('dropCoordSrc=' + encodeURIComponent(dropCoords.source));
      }
      if (date && date.value) params.push('date=' + encodeURIComponent(date.value));
      if (time && time.value) params.push('time=' + encodeURIComponent(time.value));
      if (tripType && tripType.value) params.push('tripType=' + encodeURIComponent(tripType.value));
      if (vehicle && vehicle.value) params.push('vehicle=' + encodeURIComponent(vehicle.value));
      if (passengers && passengers.value) params.push('passengers=' + encodeURIComponent(passengers.value));

      navigateTo(root + 'contact-us/?' + params.join('&') + '#booking-form');
    });

    var inputs = form.querySelectorAll('input, select');
    for (var i = 0; i < inputs.length; i++) {
      inputs[i].addEventListener('input', function () { clearFieldError(this); });
      inputs[i].addEventListener('change', function () { clearFieldError(this); });
    }
  }

  function initFullBookingForm() {
    var form = document.getElementById('acBookingForm');
    if (!form) return;

    var fields = {
      pickup: form.querySelector('#bkPickup'),
      drop: form.querySelector('#bkDrop'),
      date: form.querySelector('#bkDate'),
      time: form.querySelector('#bkTime'),
      tripType: form.querySelector('#bkTripType'),
      vehicle: form.querySelector('#bkVehicle'),
      passengers: form.querySelector('#bkPassengers'),
      name: form.querySelector('#bkName'),
      mobile: form.querySelector('#bkMobile'),
      email: form.querySelector('#bkEmail'),
      notes: form.querySelector('#bkNotes')
    };

    var feedbackEl = document.getElementById('acBookingFeedback');
    var submitBtn = form.querySelector('button[type="submit"]');
    var stepPanes = form.querySelectorAll('[data-ac-step-pane]');
    var stepPills = document.querySelectorAll('[data-ac-step-pill]');
    var summaryHost = document.getElementById('acBookingSummary');
    var isMultiStep = stepPanes.length === 3;
    var currentStep = 1;

    // Pre-fill from query string
    var qs = getQueryParams();
    var map = {
      pickup: 'pickup',
      drop: 'drop',
      date: 'date',
      time: 'time',
      tripType: 'tripType',
      vehicle: 'vehicle',
      passengers: 'passengers'
    };
    Object.keys(map).forEach(function (key) {
      var val = qs.get(map[key]);
      if (val && fields[key]) {
        if (fields[key].tagName === 'SELECT') {
          for (var o = 0; o < fields[key].options.length; o++) {
            var opt = fields[key].options[o];
            if (opt.value.toLowerCase() === val.toLowerCase() ||
                opt.text.toLowerCase() === val.toLowerCase() ||
                opt.value.toLowerCase().indexOf(val.toLowerCase()) !== -1) {
              fields[key].selectedIndex = o;
              break;
            }
          }
        } else {
          if (key === 'date' && val < getTodayISO()) return;
          fields[key].value = val;
        }
      }
    });

    var pickupCoordsParam = parseCoordsParam(qs.get('pickupCoords'));
    if (pickupCoordsParam && fields.pickup && fields.pickup.value.trim()) {
      setLocationPin(fields.pickup, pickupCoordsParam.lat, pickupCoordsParam.lng, qs.get('pickupCoordSrc') === 'search' ? 'search' : 'gps');
    }
    var dropCoordsParam = parseCoordsParam(qs.get('dropCoords'));
    if (dropCoordsParam && fields.drop && fields.drop.value.trim()) {
      setLocationPin(fields.drop, dropCoordsParam.lat, dropCoordsParam.lng, qs.get('dropCoordSrc') === 'search' ? 'search' : 'gps');
    }

    enforceNumericMobile(fields.mobile);

    Object.keys(fields).forEach(function (key) {
      var f = fields[key];
      if (!f) return;
      f.addEventListener('input', function () { clearFieldError(f); });
      f.addEventListener('change', function () { clearFieldError(f); });
    });

    function validateStep1() {
      var valid = true;
      var firstInvalid = null;
      var errorCount = 0;
      [fields.tripType, fields.pickup, fields.drop, fields.date, fields.time].forEach(clearFieldError);

      function fail(field, msg) {
        if (!field) return;
        setFieldError(field, msg);
        valid = false;
        errorCount++;
        if (!firstInvalid) firstInvalid = field;
      }

      if (fields.tripType && !fields.tripType.value) {
        fail(fields.tripType, 'Please select a journey type.');
      }
      if (fields.pickup && fields.pickup.value.trim().length < 3) {
        fail(fields.pickup, 'Please enter a valid pickup location (at least 3 characters).');
      }
      if (fields.drop && fields.drop.value.trim().length < 3) {
        fail(fields.drop, 'Please enter a valid drop location (at least 3 characters).');
      }
      if (fields.date) {
        if (!fields.date.value) {
          fail(fields.date, 'Please select a travel date.');
        } else if (fields.date.value < getTodayISO()) {
          fail(fields.date, 'Travel date cannot be in the past.');
        }
      }
      if (fields.time && !fields.time.value) {
        fail(fields.time, 'Please select a preferred travel time.');
      }
      return { valid: valid, firstInvalid: firstInvalid, errorCount: errorCount };
    }

    function validateStep2() {
      var valid = true;
      var firstInvalid = null;
      var errorCount = 0;
      [fields.vehicle, fields.passengers, fields.name, fields.mobile, fields.email].forEach(clearFieldError);

      function fail(field, msg) {
        if (!field) return;
        setFieldError(field, msg);
        valid = false;
        errorCount++;
        if (!firstInvalid) firstInvalid = field;
      }

      if (fields.vehicle && !fields.vehicle.value) {
        fail(fields.vehicle, 'Please select a vehicle.');
      }
      if (fields.passengers) {
        var paxVal = parseInt(fields.passengers.value, 10);
        if (!fields.passengers.value || isNaN(paxVal) || paxVal < 1 || paxVal > 30) {
          fail(fields.passengers, 'Please enter passenger count (1 to 30).');
        }
      }
      if (fields.name && fields.name.value.trim().length < 2) {
        fail(fields.name, 'Please enter the customer full name.');
      }
      if (fields.mobile) {
        var mobileVal = fields.mobile.value.replace(/\D/g, '');
        if (!/^\d{10}$/.test(mobileVal)) {
          fail(fields.mobile, 'Please enter a valid 10-digit Indian mobile number.');
        }
      }
      if (fields.email) {
        var emailVal = fields.email.value.trim();
        var isEmailRequired = fields.email.hasAttribute('required');
        if ((isEmailRequired && !emailVal) || (emailVal && !EMAIL_REGEX.test(emailVal))) {
          fail(fields.email, 'Please enter a valid email address.');
        }
      }
      return { valid: valid, firstInvalid: firstInvalid, errorCount: errorCount };
    }

    function renderSummary() {
      if (!summaryHost) return;
      var cfg = global.AIRLINES_CABS_CONFIG;
      var rootPrefix = (document.body && document.body.getAttribute('data-root')) || '';
      if (rootPrefix && rootPrefix.charAt(rootPrefix.length - 1) !== '/') rootPrefix += '/';
      var selectedVehicle = (cfg && typeof cfg.findVehicle === 'function' && fields.vehicle)
        ? cfg.findVehicle(fields.vehicle.value)
        : null;
      var pickupCoords = getLocationCoords(fields.pickup);
      var dropCoords = getLocationCoords(fields.drop);
      var rows = [
        { label: 'Journey Type', value: fields.tripType ? fields.tripType.value : '' },
        { label: 'Vehicle Selection', value: fields.vehicle ? fields.vehicle.value : '' },
        { label: 'Pickup Location', value: fields.pickup ? fields.pickup.value.trim() : '', map: pickupCoords ? buildGoogleMapsUrl(pickupCoords.lat, pickupCoords.lng) : '' },
        { label: 'Drop Location', value: fields.drop ? fields.drop.value.trim() : '', map: dropCoords ? buildGoogleMapsUrl(dropCoords.lat, dropCoords.lng) : '' },
        { label: 'Travel Date', value: fields.date ? formatReadableDate(fields.date.value) : '' },
        { label: 'Travel Time', value: fields.time ? fields.time.value : '' },
        { label: 'Passenger Count', value: fields.passengers ? fields.passengers.value + ' Passenger(s)' : '' },
        { label: 'Customer Name', value: fields.name ? fields.name.value.trim() : '' },
        { label: 'Mobile Number', value: fields.mobile ? '+91 ' + fields.mobile.value.replace(/\D/g, '') : '' }
      ];
      if (fields.email && fields.email.value.trim()) {
        rows.push({ label: 'Email', value: fields.email.value.trim() });
      }
      if (fields.notes && fields.notes.value.trim()) {
        rows.push({ label: 'Additional Requirements', value: fields.notes.value.trim() });
      }

      var html = selectedVehicle
        ? '<div class="mb-3 ac-summary-vehicle-card">' + buildSelectedVehicleBannerHtml(selectedVehicle, rootPrefix, 'summary') + '</div>'
        : '';
      html += '<div class="ac-summary-grid">';
      for (var i = 0; i < rows.length; i++) {
        var r = rows[i];
        html +=
          '<div>' +
            '<span class="ac-summary-item-label">' + escapeHtml(r.label) + '</span>' +
            '<span class="ac-summary-item-val">' + escapeHtml(r.value) +
              (r.map ? ' <a class="small fw-semibold ms-1" href="' + escapeHtml(r.map) + '" target="_blank" rel="noopener noreferrer">(Map Pin)</a>' : '') +
            '</span>' +
          '</div>';
      }
      html += '</div>';
      summaryHost.innerHTML = html;
    }

    function showStep(stepNumber) {
      if (!isMultiStep) return;
      currentStep = stepNumber;
      for (var i = 0; i < stepPanes.length; i++) {
        var paneStep = parseInt(stepPanes[i].getAttribute('data-ac-step-pane'), 10);
        stepPanes[i].hidden = paneStep !== currentStep;
      }
      for (var j = 0; j < stepPills.length; j++) {
        var pillStep = parseInt(stepPills[j].getAttribute('data-ac-step-pill'), 10);
        stepPills[j].classList.toggle('is-active', pillStep === currentStep);
        stepPills[j].classList.toggle('is-complete', pillStep < currentStep);
      }
      if (currentStep === 3) {
        renderSummary();
      }
      if (feedbackEl) {
        feedbackEl.innerHTML = '';
      }
    }

    if (isMultiStep) {
      showStep(1);
      var nextBtns = form.querySelectorAll('[data-ac-next-step]');
      for (var nb = 0; nb < nextBtns.length; nb++) {
        nextBtns[nb].addEventListener('click', function () {
          var targetStep = parseInt(this.getAttribute('data-ac-next-step'), 10);
          var check = currentStep === 1 ? validateStep1() : validateStep2();
          if (!check.valid) {
            if (feedbackEl) {
              feedbackEl.innerHTML =
                '<div class="ac-alert ac-alert-error" role="alert">' +
                  '<strong>Please complete Step ' + currentStep + ':</strong> ' + check.errorCount + ' field' + (check.errorCount > 1 ? 's need' : ' needs') + ' attention before continuing.' +
                '</div>';
            }
            if (check.firstInvalid) {
              check.firstInvalid.focus();
            }
            return;
          }
          showStep(targetStep);
          form.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
        });
      }

      var prevBtns = form.querySelectorAll('[data-ac-prev-step]');
      for (var pb = 0; pb < prevBtns.length; pb++) {
        prevBtns[pb].addEventListener('click', function () {
          var targetStep = parseInt(this.getAttribute('data-ac-prev-step'), 10);
          showStep(targetStep);
          form.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
        });
      }
    }

    form.addEventListener('reset', function () {
      Object.keys(fields).forEach(function (key) { clearFieldError(fields[key]); });
      clearLocationPin(fields.pickup);
      clearLocationPin(fields.drop);
      if (feedbackEl) {
        feedbackEl.innerHTML = '';
      }
      lastSubmissionSignature = '';
      lastSubmissionTime = 0;
      if (isMultiStep) {
        showStep(1);
      }
    });

    form.addEventListener('submit', function (e) {
      e.preventDefault();

      Object.keys(fields).forEach(function (key) { clearFieldError(fields[key]); });
      if (feedbackEl) {
        feedbackEl.innerHTML = '';
        feedbackEl.className = 'mt-4';
      }

      var s1 = validateStep1();
      if (!s1.valid) {
        if (isMultiStep) showStep(1);
        if (feedbackEl) {
          feedbackEl.innerHTML =
            '<div class="ac-alert ac-alert-error" role="alert">' +
              '<strong>Please review Journey Details:</strong> ' + s1.errorCount + ' required field' + (s1.errorCount > 1 ? 's need' : ' needs') + ' attention.' +
            '</div>';
        }
        if (s1.firstInvalid) {
          s1.firstInvalid.focus();
          s1.firstInvalid.scrollIntoView({ behavior: 'smooth', block: 'center' });
        }
        return;
      }

      var s2 = validateStep2();
      if (!s2.valid) {
        if (isMultiStep) showStep(2);
        if (feedbackEl) {
          feedbackEl.innerHTML =
            '<div class="ac-alert ac-alert-error" role="alert">' +
              '<strong>Please review Vehicle &amp; Passenger Details:</strong> ' + s2.errorCount + ' required field' + (s2.errorCount > 1 ? 's need' : ' needs') + ' attention.' +
            '</div>';
        }
        if (s2.firstInvalid) {
          s2.firstInvalid.focus();
          s2.firstInvalid.scrollIntoView({ behavior: 'smooth', block: 'center' });
        }
        return;
      }

      var pickupVal = fields.pickup.value.trim();
      var dropVal = fields.drop.value.trim();
      var dateVal = fields.date.value;
      var timeVal = fields.time.value;
      var tripVal = fields.tripType.value;
      var vehicleVal = fields.vehicle.value;
      var paxVal = fields.passengers ? fields.passengers.value : '';
      var nameVal = fields.name.value.trim();
      var mobileVal = fields.mobile.value.replace(/\D/g, '');
      var emailVal = fields.email ? fields.email.value.trim() : '';
      var notesVal = fields.notes ? fields.notes.value.trim() : '';

      var pickupCoords = getLocationCoords(fields.pickup);
      var dropCoords = getLocationCoords(fields.drop);
      var pickupMapUrl = pickupCoords ? buildGoogleMapsUrl(pickupCoords.lat, pickupCoords.lng) : '';
      var dropMapUrl = dropCoords ? buildGoogleMapsUrl(dropCoords.lat, dropCoords.lng) : '';

      // Duplicate submission prevention (same payload within 15 seconds)
      var signature = [pickupVal, pickupMapUrl, dropVal, dropMapUrl, dateVal, timeVal, tripVal, vehicleVal, paxVal, nameVal, mobileVal, emailVal, notesVal].join('|');
      var now = Date.now();
      if (signature === lastSubmissionSignature && now - lastSubmissionTime < 15000) {
        if (feedbackEl) {
          feedbackEl.innerHTML =
            '<div class="ac-alert ac-alert-notice" role="status">' +
              '<strong>Duplicate submission prevented.</strong> This exact enquiry was just prepared. Please update any detail before submitting again, or wait a few seconds.' +
            '</div>';
        }
        return;
      }
      lastSubmissionSignature = signature;
      lastSubmissionTime = now;

      // Format clean WhatsApp enquiry message
      var refId = 'AC-' + getTodayISO().replace(/-/g, '') + '-' + String(Math.floor(1000 + Math.random() * 9000));
      var lines = [
        'Hello AIRLINES CABS, I would like to submit a cab booking enquiry:',
        '- Enquiry Reference: ' + refId,
        '',
        'Trip Details',
        '- Journey Type: ' + tripVal,
        '- Vehicle Selection: ' + vehicleVal
      ];
      if (paxVal) {
        lines.push('- Passenger Count: ' + paxVal);
      }
      lines.push('- Pickup Location: ' + pickupVal);
      if (pickupMapUrl) {
        lines.push('- Pickup Map Pin: ' + pickupMapUrl);
      }
      lines.push('- Drop Location: ' + dropVal);
      if (dropMapUrl) {
        lines.push('- Drop Map Pin: ' + dropMapUrl);
      }
      lines.push('- Travel Date: ' + formatReadableDate(dateVal));
      lines.push('- Travel Time: ' + timeVal);
      lines.push('');
      lines.push('Passenger Details');
      lines.push('- Name: ' + nameVal);
      lines.push('- Mobile: +91 ' + mobileVal);
      if (emailVal) {
        lines.push('- Email: ' + emailVal);
      }
      if (notesVal) {
        lines.push('- Additional Requirements: ' + notesVal);
      }
      lines.push('');
      lines.push('Please confirm vehicle availability, applicable fare, and booking terms. Thank you.');

      var formattedMessage = lines.join('\n');
      var cfg = global.AIRLINES_CABS_CONFIG;
      var rootPrefix = (document.body && document.body.getAttribute('data-root')) || '';
      if (rootPrefix && rootPrefix.charAt(rootPrefix.length - 1) !== '/') rootPrefix += '/';
      var selectedVehicle = (cfg && typeof cfg.findVehicle === 'function') ? cfg.findVehicle(vehicleVal) : null;
      var callCardHtml = (global.AirlinesCabsComponents && typeof global.AirlinesCabsComponents.buildCallCardHtml === 'function')
        ? global.AirlinesCabsComponents.buildCallCardHtml({ compact: true, includeWhatsApp: false, vehicleName: vehicleVal })
        : '';

      // Brief submit button lock to prevent accidental double-clicks
      if (submitBtn) {
        submitBtn.disabled = true;
        setTimeout(function () {
          submitBtn.disabled = false;
        }, 2500);
      }

      if (cfg.hasWhatsApp()) {
        var waUrl = cfg.buildWhatsAppUrl(formattedMessage);
        if (feedbackEl) {
          var vehicleBannerHtml = selectedVehicle
            ? '<div class="mb-3">' + buildSelectedVehicleBannerHtml(selectedVehicle, rootPrefix, 'confirmation') + '</div>'
            : '';
          feedbackEl.innerHTML =
            '<div class="ac-confirmation-card" role="status" aria-live="polite">' +
              '<div class="ac-confirmation-head">' +
                '<div class="ac-confirmation-status">' +
                  '<span class="ac-confirmation-icon"><i class="bi bi-check-lg" aria-hidden="true"></i></span>' +
                  '<div>' +
                    '<h3>Booking Enquiry Ready to Confirm</h3>' +
                    '<p class="ac-confirmation-sub">Send via WhatsApp or call our 24/7 dispatch desk below for final fare &amp; cab confirmation.</p>' +
                  '</div>' +
                '</div>' +
                '<span class="ac-confirmation-ref">Ref: ' + escapeHtml(refId) + '</span>' +
              '</div>' +
              '<div class="ac-confirmation-body">' +
                vehicleBannerHtml +
                '<p class="small text-muted mb-3"><strong>Please note:</strong> This is a booking enquiry prepared for WhatsApp/phone confirmation — it is not stored in a database or billed online until AIRLINES CABS confirms availability and fare.</p>' +
                '<div class="ac-confirmation-actions">' +
                  '<a class="btn-ac btn-ac-whatsapp btn-ac-sm" href="' + escapeHtml(waUrl) + '" target="_blank" rel="noopener noreferrer">' +
                    '<i class="bi bi-whatsapp" aria-hidden="true"></i><span>Confirm &amp; Send on WhatsApp</span>' +
                  '</a>' +
                  '<button type="button" class="btn-ac btn-ac-outline btn-ac-sm" id="acCopyEnquiryBtn">' +
                    '<i class="bi bi-clipboard" aria-hidden="true"></i><span>Copy Enquiry Details</span>' +
                  '</button>' +
                '</div>' +
                '<div class="ac-enquiry-preview">' + escapeHtml(formattedMessage) + '</div>' +
                (callCardHtml
                  ? '<div class="ac-confirmation-call-wrap">' +
                      '<div class="ac-confirmation-call-heading"><i class="bi bi-telephone-fill me-1" aria-hidden="true"></i>Need Immediate Dispatch Confirmation? Call Directly</div>' +
                      callCardHtml +
                    '</div>'
                  : '') +
              '</div>' +
            '</div>';
        }
        // Open verified WhatsApp number in new tab safely
        try {
          global.open(waUrl, '_blank', 'noopener,noreferrer');
        } catch (err) {
          // Popup blocked; user can click the Confirm & Send on WhatsApp button
        }
      } else {
        var encodedPreview = encodeURIComponent(formattedMessage);
        if (feedbackEl) {
          feedbackEl.innerHTML =
            '<div class="ac-alert ac-alert-notice" role="status" aria-live="polite">' +
              '<h3 class="h6 mb-1"><i class="bi bi-info-circle me-1" aria-hidden="true"></i> Enquiry Validated — WhatsApp Number Pending Configuration</h3>' +
              '<p class="mb-2">All booking details passed validation and your formatted WhatsApp enquiry message is ready below. <strong>Please note:</strong> This enquiry has <strong>not</strong> been submitted to a server or stored in a database, and is <strong>not</strong> a confirmed booking.</p>' +
              '<p class="mb-2 small">Because no verified AIRLINES CABS WhatsApp number is configured yet (no number was invented), enter <code>whatsappDigits</code> in <code>js/config.js</code> to enable direct redirection to <code>https://wa.me/</code>.</p>' +
              '<div class="ac-enquiry-preview">' + escapeHtml(formattedMessage) + '</div>' +
              '<div class="d-flex flex-wrap gap-2 align-items-center">' +
                '<button type="button" class="btn-ac btn-ac-primary btn-ac-sm" id="acCopyEnquiryBtn">' +
                  '<i class="bi bi-clipboard" aria-hidden="true"></i><span>Copy Enquiry Message</span>' +
                '</button>' +
                '<span class="small text-muted">URL-encoded payload length: ' + encodedPreview.length + ' chars (ready for <code>wa.me</code>)</span>' +
              '</div>' +
            '</div>';
        }
      }

      var copyBtn = document.getElementById('acCopyEnquiryBtn');
      if (copyBtn) {
        copyBtn.addEventListener('click', function () {
          copyToClipboard(formattedMessage, copyBtn);
        });
      }

      if (feedbackEl) {
        feedbackEl.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
      }
    });
  }

  function initContactForm() {
    var form = document.getElementById('acContactForm');
    if (!form) return;

    var fields = {
      name: form.querySelector('#ctName'),
      mobile: form.querySelector('#ctMobile'),
      email: form.querySelector('#ctEmail'),
      subject: form.querySelector('#ctSubject'),
      message: form.querySelector('#ctMessage')
    };
    var feedbackEl = document.getElementById('acContactFeedback');
    var submitBtn = form.querySelector('button[type="submit"]');

    enforceNumericMobile(fields.mobile);

    Object.keys(fields).forEach(function (k) {
      if (!fields[k]) return;
      fields[k].addEventListener('input', function () { clearFieldError(fields[k]); });
      fields[k].addEventListener('change', function () { clearFieldError(fields[k]); });
    });

    form.addEventListener('submit', function (e) {
      e.preventDefault();
      Object.keys(fields).forEach(function (k) { clearFieldError(fields[k]); });
      if (feedbackEl) feedbackEl.innerHTML = '';

      var valid = true;
      var firstInvalid = null;

      function fail(field, msg) {
        setFieldError(field, msg);
        valid = false;
        if (!firstInvalid) firstInvalid = field;
      }

      var nameVal = fields.name.value.trim();
      var mobileVal = fields.mobile.value.replace(/\D/g, '');
      var emailVal = fields.email.value.trim();
      var subjectVal = fields.subject.value.trim();
      var msgVal = fields.message.value.trim();

      if (nameVal.length < 2) fail(fields.name, 'Please enter your full name.');
      if (!/^\d{10}$/.test(mobileVal)) fail(fields.mobile, 'Please enter a valid 10-digit Indian mobile number.');
      if (!EMAIL_REGEX.test(emailVal)) fail(fields.email, 'Please enter a valid email address.');
      if (!subjectVal) fail(fields.subject, 'Please select an enquiry subject.');
      if (msgVal.length < 10) fail(fields.message, 'Please enter your message (at least 10 characters).');

      if (!valid) {
        if (firstInvalid) firstInvalid.focus();
        return;
      }

      var text = [
        'Hello AIRLINES CABS,',
        '',
        'General Enquiry: ' + subjectVal,
        '- Name: ' + nameVal,
        '- Mobile: +91 ' + mobileVal,
        '- Email: ' + emailVal,
        '',
        'Message:',
        msgVal
      ].join('\n');

      if (submitBtn) {
        submitBtn.disabled = true;
        setTimeout(function () { submitBtn.disabled = false; }, 2000);
      }

      var cfg = global.AIRLINES_CABS_CONFIG;
      if (cfg.hasWhatsApp()) {
        var waUrl = cfg.buildWhatsAppUrl(text);
        feedbackEl.innerHTML =
          '<div class="ac-alert ac-alert-success mt-3" role="status">' +
            '<p class="mb-2"><strong>Message prepared for WhatsApp.</strong> Note: messages are not stored on this website.</p>' +
            '<div class="ac-enquiry-preview">' + escapeHtml(text) + '</div>' +
            '<div class="d-flex flex-wrap gap-2">' +
              '<a class="btn-ac btn-ac-whatsapp btn-ac-sm" href="' + escapeHtml(waUrl) + '" target="_blank" rel="noopener noreferrer"><i class="bi bi-whatsapp" aria-hidden="true"></i><span>Send via WhatsApp</span></a>' +
              '<button type="button" class="btn-ac btn-ac-outline btn-ac-sm" id="acCopyContactBtn"><i class="bi bi-clipboard" aria-hidden="true"></i><span>Copy Message</span></button>' +
            '</div>' +
          '</div>';
        global.open(waUrl, '_blank', 'noopener,noreferrer');
      } else if (cfg.hasEmail()) {
        var mailto = 'mailto:' + cfg.email + '?subject=' + encodeURIComponent('AIRLINES CABS Enquiry: ' + subjectVal) + '&body=' + encodeURIComponent(text);
        feedbackEl.innerHTML =
          '<div class="ac-alert ac-alert-success mt-3" role="status">' +
            '<p class="mb-2"><strong>Message prepared for Email.</strong> Note: messages are not stored on this website.</p>' +
            '<div class="ac-enquiry-preview">' + escapeHtml(text) + '</div>' +
            '<a class="btn-ac btn-ac-primary btn-ac-sm" href="' + escapeHtml(mailto) + '"><i class="bi bi-envelope" aria-hidden="true"></i><span>Open Email Client</span></a>' +
          '</div>';
      } else {
        feedbackEl.innerHTML =
          '<div class="ac-alert ac-alert-notice mt-3" role="status">' +
            '<p class="mb-2"><strong>Enquiry validated — direct contact pending setup.</strong> This website does not invent company contact details or store form submissions in a database. Add the verified WhatsApp number or email in <code>js/config.js</code> to send directly, or copy your formatted enquiry below.</p>' +
            '<div class="ac-enquiry-preview">' + escapeHtml(text) + '</div>' +
            '<button type="button" class="btn-ac btn-ac-primary btn-ac-sm" id="acCopyContactBtn"><i class="bi bi-clipboard" aria-hidden="true"></i><span>Copy Message</span></button>' +
          '</div>';
      }

      var copyBtn = document.getElementById('acCopyContactBtn');
      if (copyBtn) {
        copyBtn.addEventListener('click', function () {
          copyToClipboard(text, copyBtn);
        });
      }
    });
  }

  function initRouteEnquiryForm() {
    var form = document.getElementById('acRouteEnquiryForm');
    if (!form) return;

    var root = (document.body && document.body.getAttribute('data-root')) || '';
    if (root && root.charAt(root.length - 1) !== '/') root += '/';

    form.addEventListener('submit', function (e) {
      e.preventDefault();
      var from = form.querySelector('[name="from"]');
      var to = form.querySelector('[name="to"]');
      var tripType = form.querySelector('[name="tripType"]');
      clearFieldError(from);
      clearFieldError(to);

      if (!from.value.trim()) {
        setFieldError(from, 'Please enter the departure city or pickup point.');
        from.focus();
        return;
      }
      if (!to.value.trim()) {
        setFieldError(to, 'Please enter the destination city or drop point.');
        to.focus();
        return;
      }

      var qs = 'pickup=' + encodeURIComponent(from.value.trim()) +
        '&drop=' + encodeURIComponent(to.value.trim()) +
        (tripType && tripType.value ? '&tripType=' + encodeURIComponent(tripType.value) : '');
      navigateTo(root + 'contact-us/?' + qs + '#booking-form');
    });
  }

  function initFleetFilter() {
    var bar = document.querySelector('.ac-filter-bar');
    if (!bar) return;

    var buttons = bar.querySelectorAll('[data-fleet-filter]');
    var cards = document.querySelectorAll('[data-fleet-group]');

    for (var i = 0; i < buttons.length; i++) {
      buttons[i].addEventListener('click', function () {
        var filter = this.getAttribute('data-fleet-filter');
        for (var b = 0; b < buttons.length; b++) {
          var isActive = buttons[b] === this;
          buttons[b].classList.toggle('is-active', isActive);
          buttons[b].classList.toggle('active', isActive);
          buttons[b].setAttribute('aria-pressed', isActive ? 'true' : 'false');
        }
        for (var c = 0; c < cards.length; c++) {
          var group = cards[c].getAttribute('data-fleet-group');
          if (filter === 'all' || group === filter) {
            cards[c].classList.remove('d-none');
          } else {
            cards[c].classList.add('d-none');
          }
        }
      });
    }
  }

  function bindGallery(galleryEl) {
    if (!galleryEl || galleryEl.getAttribute('data-ac-gallery-bound') === '1') return;
    galleryEl.setAttribute('data-ac-gallery-bound', '1');

    var mainImg = galleryEl.querySelector('[data-ac-gallery-main]');
    var viewEl = galleryEl.querySelector('[data-ac-gallery-view]');
    var capEl = galleryEl.querySelector('[data-ac-gallery-caption]');
    var countEl = galleryEl.querySelector('[data-ac-gallery-counter]');
    var thumbs = galleryEl.querySelectorAll('[data-ac-gallery-thumb]');
    var prevBtn = galleryEl.querySelector('[data-ac-gallery-prev]');
    var nextBtn = galleryEl.querySelector('[data-ac-gallery-next]');
    if (!mainImg || !thumbs.length) return;

    var current = 0;
    function showIndex(idx) {
      var total = thumbs.length;
      if (!total) return;
      current = ((idx % total) + total) % total;
      var activeThumb = thumbs[current];
      var src = activeThumb.getAttribute('data-src');
      var view = activeThumb.getAttribute('data-view') || '';
      var caption = activeThumb.getAttribute('data-caption') || '';
      if (src) {
        mainImg.src = src;
        mainImg.alt = caption || view || 'Vehicle image';
      }
      if (viewEl) viewEl.textContent = view;
      if (capEl) capEl.textContent = caption;
      if (countEl) countEl.textContent = (current + 1) + ' / ' + total;

      for (var t = 0; t < thumbs.length; t++) {
        var on = t === current;
        thumbs[t].classList.toggle('is-active', on);
        thumbs[t].setAttribute('aria-pressed', on ? 'true' : 'false');
      }
    }

    for (var i = 0; i < thumbs.length; i++) {
      (function (index) {
        thumbs[index].addEventListener('click', function () {
          showIndex(index);
        });
      })(i);
    }

    if (prevBtn) {
      prevBtn.addEventListener('click', function () {
        showIndex(current - 1);
      });
    }
    if (nextBtn) {
      nextBtn.addEventListener('click', function () {
        showIndex(current + 1);
      });
    }

    galleryEl.addEventListener('keydown', function (e) {
      if (e.key === 'ArrowLeft') {
        e.preventDefault();
        showIndex(current - 1);
      } else if (e.key === 'ArrowRight') {
        e.preventDefault();
        showIndex(current + 1);
      }
    });
  }

  function initGalleries(container) {
    var scope = container || document;
    var galleries = scope.querySelectorAll('[data-ac-gallery]');
    for (var i = 0; i < galleries.length; i++) {
      bindGallery(galleries[i]);
    }
  }

  function buildVehiclePreviewHtml(vehicle, root, isCompact) {
    if (!vehicle) {
      return (
        '<div class="ac-booking-preview">' +
          '<div class="d-flex align-items-center gap-2 text-muted small">' +
            '<i class="bi bi-car-front text-primary fs-5" aria-hidden="true"></i>' +
            '<span>Select a vehicle to inspect its actual exterior, interior, and seating photos before confirming your booking.</span>' +
          '</div>' +
        '</div>'
      );
    }

    var gallery = vehicle.gallery || [];
    var galleryHtml = '';
    if (gallery.length > 0) {
      var first = gallery[0];
      var thumbsHtml = '';
      for (var i = 0; i < gallery.length; i++) {
        var item = gallery[i];
        var fullSrc = escapeHtml(root + item.src);
        thumbsHtml +=
          '<button type="button" class="ac-gallery-thumb' + (i === 0 ? ' is-active' : '') + '"' +
            ' data-ac-gallery-thumb' +
            ' data-src="' + fullSrc + '"' +
            ' data-view="' + escapeHtml(item.view) + '"' +
            ' data-caption="' + escapeHtml(item.caption) + '"' +
            ' aria-pressed="' + (i === 0 ? 'true' : 'false') + '"' +
            ' aria-label="View ' + escapeHtml(item.view) + '">' +
            '<span class="ac-gallery-thumb-img">' +
              '<img src="' + fullSrc + '" alt="' + escapeHtml(item.caption) + '" loading="lazy" decoding="async">' +
            '</span>' +
            '<span class="ac-gallery-thumb-label">' + escapeHtml(item.view) + '</span>' +
          '</button>';
      }

      galleryHtml =
        '<div class="ac-gallery" data-ac-gallery tabindex="0" aria-label="' + escapeHtml(vehicle.name) + ' photo gallery">' +
          '<div class="ac-gallery-stage">' +
            '<img src="' + escapeHtml(root + first.src) + '" alt="' + escapeHtml(first.caption) + '" data-ac-gallery-main>' +
            (gallery.length > 1
              ? '<button type="button" class="ac-gallery-nav is-prev" data-ac-gallery-prev aria-label="Previous vehicle photo"><i class="bi bi-chevron-left" aria-hidden="true"></i></button>' +
                '<button type="button" class="ac-gallery-nav is-next" data-ac-gallery-next aria-label="Next vehicle photo"><i class="bi bi-chevron-right" aria-hidden="true"></i></button>'
              : '') +
          '</div>' +
          '<div class="ac-gallery-meta">' +
            '<span class="ac-gallery-view-badge" data-ac-gallery-view>' + escapeHtml(first.view) + '</span>' +
            '<span class="ac-gallery-caption" data-ac-gallery-caption>' + escapeHtml(first.caption) + '</span>' +
            '<span class="ac-gallery-counter" data-ac-gallery-counter>1 / ' + gallery.length + '</span>' +
          '</div>' +
          '<div class="ac-gallery-thumbs">' + thumbsHtml + '</div>' +
        '</div>';
    } else {
      galleryHtml =
        '<div class="ac-gallery-empty">' +
          '<i class="bi bi-car-front" aria-hidden="true"></i>' +
          '<h4 class="h6 mb-1">' + escapeHtml(vehicle.name) + ' Photos Updating Soon</h4>' +
          '<p class="small text-muted mb-0">Genuine interior and exterior photos for this model are not yet uploaded. Request live photos on WhatsApp before confirming your trip.</p>' +
        '</div>';
    }

    var specsHtml = '';
    var specs = vehicle.specs || [];
    for (var s = 0; s < specs.length; s++) {
      specsHtml += '<li><i class="bi bi-check2-circle" aria-hidden="true"></i><span>' + escapeHtml(specs[s]) + '</span></li>';
    }

    return (
      '<div class="ac-booking-preview' + (isCompact ? ' ac-booking-preview--compact' : '') + '">' +
        '<div class="ac-booking-preview-header">' +
          '<div>' +
            '<span class="ac-card-kicker">' + escapeHtml(vehicle.category || 'Selected Vehicle') + '</span>' +
            '<h3 class="h5 mb-1">' + escapeHtml(vehicle.name) + '</h3>' +
            '<div class="d-flex flex-wrap gap-1">' +
              '<span class="ac-badge"><i class="bi bi-people-fill" aria-hidden="true"></i> ' + escapeHtml(vehicle.seats) + '</span>' +
              '<span class="ac-badge"><i class="bi bi-luggage-fill" aria-hidden="true"></i> ' + escapeHtml(vehicle.luggage) + '</span>' +
            '</div>' +
          '</div>' +
          '<a class="btn-ac-link" href="' + escapeHtml(root + vehicle.slug) + '">Full Details <i class="bi bi-arrow-right" aria-hidden="true"></i></a>' +
        '</div>' +
        galleryHtml +
        (specsHtml ? '<ul class="ac-booking-preview-specs">' + specsHtml + '</ul>' : '') +
      '</div>'
    );
  }

  function buildSelectedVehicleBannerHtml(vehicle, root, mode) {
    if (!vehicle) return '';
    var gallery = vehicle.gallery || [];
    var first = gallery.length ? gallery[0] : null;
    var thumbHtml = first
      ? '<img src="' + escapeHtml(root + first.src) + '" alt="' + escapeHtml(first.caption) + '">'
      : '<i class="bi bi-car-front" aria-hidden="true"></i>';
    var kickerLabel = mode === 'summary'
      ? 'Vehicle in Summary'
      : (mode === 'confirmation' ? 'Vehicle Requested' : 'Selected Vehicle');
    var sideNote = mode === 'step1'
      ? '<span class="small text-muted">Adjust anytime in Step 2</span>'
      : '';

    return (
      '<div class="ac-selected-vehicle-card">' +
        '<div class="ac-selected-vehicle-thumb">' + thumbHtml + '</div>' +
        '<div class="ac-selected-vehicle-info">' +
          '<span class="ac-selected-vehicle-kicker"><i class="bi bi-check-circle-fill" aria-hidden="true"></i> ' + escapeHtml(kickerLabel) + '</span>' +
          '<h4 class="ac-selected-vehicle-title">' + escapeHtml(vehicle.name) + '</h4>' +
          '<div class="ac-selected-vehicle-meta">' +
            '<span class="ac-badge"><i class="bi bi-people-fill" aria-hidden="true"></i> ' + escapeHtml(vehicle.seats) + '</span>' +
            '<span class="ac-badge"><i class="bi bi-luggage-fill" aria-hidden="true"></i> ' + escapeHtml(vehicle.luggage) + '</span>' +
          '</div>' +
        '</div>' +
        '<div class="ac-selected-vehicle-side">' +
          '<a class="btn-ac-link" href="' + escapeHtml(root + vehicle.slug) + '">View Gallery <i class="bi bi-arrow-right" aria-hidden="true"></i></a>' +
          sideNote +
        '</div>' +
      '</div>'
    );
  }

  function initBookingVehiclePreview() {
    var cfg = global.AIRLINES_CABS_CONFIG;
    if (!cfg || typeof cfg.findVehicle !== 'function') return;

    var root = '';
    if (document.body) {
      root = document.body.getAttribute('data-root') || '';
      if (root && root.charAt(root.length - 1) !== '/') root += '/';
    }

    var bkVehicle = document.getElementById('bkVehicle');
    var step1Host = document.getElementById('acStep1VehicleBanner');
    var sidebarHost = document.getElementById('acBookingSidebarVehiclePreview');
    var inlineHost = document.getElementById('acBookingInlineVehiclePreview');

    function updateFullPreview() {
      var val = bkVehicle ? bkVehicle.value : '';
      var vehicle = cfg.findVehicle(val);
      if (step1Host) {
        step1Host.innerHTML = vehicle ? buildSelectedVehicleBannerHtml(vehicle, root, 'step1') : '';
      }
      if (sidebarHost) {
        sidebarHost.innerHTML = buildVehiclePreviewHtml(vehicle, root, true);
        initGalleries(sidebarHost);
      }
      if (inlineHost) {
        inlineHost.innerHTML = vehicle ? buildVehiclePreviewHtml(vehicle, root, false) : '';
        initGalleries(inlineHost);
      }
    }

    if (bkVehicle && (step1Host || sidebarHost || inlineHost)) {
      bkVehicle.addEventListener('change', updateFullPreview);
      var bookingForm = document.getElementById('acBookingForm');
      if (bookingForm) {
        bookingForm.addEventListener('reset', function () {
          setTimeout(updateFullPreview, 0);
        });
      }
      updateFullPreview();
    }

    // Also update compact preview on Home Quick Enquiry select
    var qbVehicle = document.getElementById('qbVehicle');
    var qbHost = document.getElementById('acQuickVehiclePreview');
    function updateQuickPreview() {
      if (!qbVehicle || !qbHost) return;
      var vehicle = cfg.findVehicle(qbVehicle.value);
      if (!vehicle) {
        qbHost.innerHTML = '';
        return;
      }
      var first = (vehicle.gallery && vehicle.gallery.length) ? vehicle.gallery[0] : null;
      var thumbHtml = first
        ? '<img src="' + escapeHtml(root + first.src) + '" alt="' + escapeHtml(first.caption) + '">'
        : '<i class="bi bi-car-front text-info" aria-hidden="true"></i>';
      qbHost.innerHTML =
        '<div class="ac-quick-vehicle-preview">' +
          '<div class="ac-quick-vehicle-thumb">' + thumbHtml + '</div>' +
          '<div class="ac-quick-vehicle-info">' +
            '<strong>' + escapeHtml(vehicle.name) + ' &middot; ' + escapeHtml(vehicle.seats) + '</strong>' +
            '<span>' + escapeHtml(vehicle.luggage) + (vehicle.gallery.length ? ' &middot; ' + vehicle.gallery.length + ' real photos' : '') + '</span>' +
          '</div>' +
          '<a class="btn-ac-link flex-shrink-0" href="' + escapeHtml(root + vehicle.slug) + '">Photos <i class="bi bi-arrow-right" aria-hidden="true"></i></a>' +
        '</div>';
    }

    if (qbVehicle && qbHost) {
      qbVehicle.addEventListener('change', updateQuickPreview);
      updateQuickPreview();
    }
  }

  function initBooking() {
    applyMinDates();
    initLiveLocations();
    initQuickBookingForm();
    initFullBookingForm();
    initContactForm();
    initRouteEnquiryForm();
    initFleetFilter();
    initGalleries(document);
    initBookingVehiclePreview();
  }

  global.AirlinesCabsBooking = {
    init: initBooking
  };
})(window);
