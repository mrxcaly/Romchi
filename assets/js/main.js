/* =========================================================
   Registon Jizzax — interfeys logikasi
   Til almashtirish, menyu, scroll animatsiyalari, sanoqchilar,
   3D tilt, jadval filtri, galereya, fikrlar va ariza formasi
   ========================================================= */
(function () {
  'use strict';

  function boot() {

  var reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  var DICT = window.I18N || {};
  var lang = 'uz';

  /* ============ TIL ============ */

  function t(key) {
    var d = DICT[lang] || {};
    return Object.prototype.hasOwnProperty.call(d, key) ? d[key] : key;
  }

  function detectLang() {
    var saved = null;
    try { saved = localStorage.getItem('registon-lang'); } catch (e) {}
    if (saved && DICT[saved]) return saved;

    var nav = (navigator.language || 'uz').slice(0, 2).toLowerCase();
    if (nav === 'ru') return 'ru';
    if (nav === 'en') return 'en';
    return 'uz';
  }

  function applyLang(next) {
    if (!DICT[next]) next = 'uz';
    lang = next;
    document.documentElement.lang = next === 'uz' ? 'uz' : next;

    try { localStorage.setItem('registon-lang', next); } catch (e) {}

    document.querySelectorAll('[data-i18n]').forEach(function (el) {
      el.textContent = t(el.dataset.i18n);
    });
    document.querySelectorAll('[data-i18n-html]').forEach(function (el) {
      el.innerHTML = t(el.dataset.i18nHtml);
    });
    document.querySelectorAll('[data-i18n-ph]').forEach(function (el) {
      el.placeholder = t(el.dataset.i18nPh);
    });
    document.querySelectorAll('[data-i18n-alt]').forEach(function (el) {
      el.alt = t(el.dataset.i18nAlt);
    });
    document.querySelectorAll('[data-i18n-content]').forEach(function (el) {
      el.setAttribute('content', t(el.dataset.i18nContent));
    });
    /* Jadvalning mobil ko'rinishidagi ustun nomlari */
    document.querySelectorAll('[data-th]').forEach(function (el) {
      el.setAttribute('data-label', t(el.dataset.th));
    });
    /* Sanoqchi qo'shimchasi (masalan " yil" / " лет" / " years") */
    document.querySelectorAll('[data-suffix-i18n]').forEach(function (el) {
      el.dataset.suffix = t(el.dataset.suffixI18n);
    });

    document.querySelectorAll('.lang__btn').forEach(function (b) {
      var on = b.dataset.lang === next;
      b.classList.toggle('is-active', on);
      b.setAttribute('aria-pressed', on ? 'true' : 'false');
    });

    /* Til o'zgarganda sanoqchilarni qayta chizish */
    document.querySelectorAll('.count').forEach(function (el) {
      if (el.dataset.done === '1') {
        el.textContent = el.dataset.to + (el.dataset.suffix || '');
      }
    });

    /* Formadagi ochiq xatoliklarni yangi tilda ko'rsatish */
    document.querySelectorAll('.field.is-invalid').forEach(function (f) {
      var input = f.querySelector('input,select');
      var slot = f.querySelector('.field__error');
      if (input && slot && input.dataset.errKey) slot.textContent = t(input.dataset.errKey);
    });
  }

  document.querySelectorAll('.lang__btn').forEach(function (b) {
    b.addEventListener('click', function () { applyLang(b.dataset.lang); });
  });

  applyLang(detectLang());

  /* ============ YIL ============ */
  var year = document.getElementById('year');
  if (year) year.textContent = new Date().getFullYear();

  /* ============ HEADER HOLATI ============ */
  var header = document.getElementById('siteHeader');
  function onScroll() {
    if (header) header.classList.toggle('is-stuck', window.scrollY > 40);
  }
  window.addEventListener('scroll', onScroll, { passive: true });
  onScroll();

  /* ============ MOBIL MENYU ============ */
  var burger = document.getElementById('burger');
  var nav = document.getElementById('nav');

  function closeNav() {
    if (!nav) return;
    nav.classList.remove('is-open');
    document.body.classList.remove('nav-open');
    if (burger) burger.setAttribute('aria-expanded', 'false');
  }

  if (burger && nav) {
    burger.addEventListener('click', function () {
      var open = nav.classList.toggle('is-open');
      document.body.classList.toggle('nav-open', open);
      burger.setAttribute('aria-expanded', open ? 'true' : 'false');
    });
    nav.addEventListener('click', function (e) {
      if (e.target.closest('a')) closeNav();
    });
    document.addEventListener('keydown', function (e) {
      if (e.key === 'Escape') closeNav();
    });
  }

  /* ============ SCROLL BILAN PAYDO BO'LISH ============ */
  var revealables = document.querySelectorAll('.reveal');

  if (reduced || !('IntersectionObserver' in window)) {
    revealables.forEach(function (el) { el.classList.add('is-visible'); });
  } else {
    var revealObserver = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        if (!entry.isIntersecting) return;
        entry.target.classList.add('is-visible');
        revealObserver.unobserve(entry.target);
      });
    }, { threshold: 0.12, rootMargin: '0px 0px -60px 0px' });
    revealables.forEach(function (el) { revealObserver.observe(el); });
  }

  /* ============ RAQAMLI SANOQCHILAR ============ */
  var counters = document.querySelectorAll('.count');

  function runCounter(el) {
    var target = parseInt(el.dataset.to, 10) || 0;
    var suffix = function () { return el.dataset.suffix || ''; };
    el.dataset.done = '1';

    if (reduced) { el.textContent = target + suffix(); return; }

    var duration = 1600, start = null;
    function step(ts) {
      if (start === null) start = ts;
      var p = Math.min((ts - start) / duration, 1);
      var eased = 1 - Math.pow(1 - p, 3);
      el.textContent = Math.round(target * eased) + suffix();
      if (p < 1) requestAnimationFrame(step);
    }
    requestAnimationFrame(step);
  }

  if ('IntersectionObserver' in window) {
    var countObserver = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        if (!entry.isIntersecting) return;
        runCounter(entry.target);
        countObserver.unobserve(entry.target);
      });
    }, { threshold: 0.5 });
    counters.forEach(function (el) { countObserver.observe(el); });
  } else {
    counters.forEach(runCounter);
  }

  /* ============ KARTALAR UCHUN 3D TILT ============ */
  var canHover = window.matchMedia('(hover:hover) and (pointer:fine)').matches;

  if (canHover && !reduced) {
    document.querySelectorAll('.tilt').forEach(function (card) {
      var inner = card.firstElementChild;
      if (!inner) return;
      var raf = null;

      card.addEventListener('pointermove', function (e) {
        if (raf) return;
        raf = requestAnimationFrame(function () {
          raf = null;
          var r = card.getBoundingClientRect();
          var x = (e.clientX - r.left) / r.width - 0.5;
          var y = (e.clientY - r.top) / r.height - 0.5;
          inner.style.transform =
            'rotateY(' + (x * 12).toFixed(2) + 'deg) rotateX(' + (-y * 12).toFixed(2) + 'deg) translateZ(14px)';
        });
      });
      card.addEventListener('pointerleave', function () { inner.style.transform = ''; });
    });
  }

  /* ============ DARS JADVALI FILTRI ============ */
  var filters = document.getElementById('filters');
  var scheduleBody = document.getElementById('scheduleBody');
  var scheduleEmpty = document.getElementById('scheduleEmpty');

  if (filters && scheduleBody) {
    filters.addEventListener('click', function (e) {
      var btn = e.target.closest('.filter');
      if (!btn) return;

      filters.querySelectorAll('.filter').forEach(function (b) {
        b.classList.toggle('is-active', b === btn);
      });

      var value = btn.dataset.filter;
      var shown = 0;

      Array.prototype.forEach.call(scheduleBody.rows, function (row) {
        var ok = value === 'all' || row.dataset.course === value;
        row.hidden = !ok;
        if (ok) shown++;
      });

      if (scheduleEmpty) scheduleEmpty.hidden = shown > 0;
    });
  }

  /* ============ GALEREYA + LIGHTBOX ============ */
  var lightbox = document.getElementById('lightbox');
  var lightboxImg = document.getElementById('lightboxImg');
  var lightboxClose = document.getElementById('lightboxClose');
  var lastFocused = null;

  function openLightbox(src, alt) {
    if (!lightbox || !lightboxImg) return;
    lastFocused = document.activeElement;
    lightboxImg.src = src;
    lightboxImg.alt = alt || '';
    lightbox.hidden = false;
    document.body.classList.add('nav-open');
    if (lightboxClose) lightboxClose.focus();
  }

  function closeLightbox() {
    if (!lightbox) return;
    lightbox.hidden = true;
    lightboxImg.src = '';
    document.body.classList.remove('nav-open');
    if (lastFocused) lastFocused.focus();
  }

  var gallery = document.getElementById('gallery');
  if (gallery) {
    /* Surat qo'shilgan elementlargina bosiladi */
    gallery.querySelectorAll('.gallery__item').forEach(function (item) {
      var img = item.querySelector('img');
      var full = item.dataset.full || (img && img.src);
      if (!full) return;

      item.classList.add('is-clickable');
      item.tabIndex = 0;
      item.setAttribute('role', 'button');

      function open() {
        openLightbox(full, img ? img.alt : '');
      }
      item.addEventListener('click', open);
      item.addEventListener('keydown', function (e) {
        if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); open(); }
      });
    });
  }

  if (lightbox) {
    lightbox.addEventListener('click', function (e) {
      if (e.target === lightbox || e.target === lightboxClose) closeLightbox();
    });
    document.addEventListener('keydown', function (e) {
      if (e.key === 'Escape' && !lightbox.hidden) closeLightbox();
    });
  }

  /* ============ FIKRLAR KARUSELI ============ */
  var quotes = Array.prototype.slice.call(document.querySelectorAll('#quotes .quote'));
  var dotsBox = document.getElementById('quoteDots');

  if (quotes.length && dotsBox) {
    var current = 0, timer = null;

    quotes.forEach(function (_, i) {
      var b = document.createElement('button');
      b.type = 'button';
      b.setAttribute('role', 'tab');
      b.setAttribute('aria-label', String(i + 1));
      b.setAttribute('aria-selected', i === 0 ? 'true' : 'false');
      b.addEventListener('click', function () { show(i); restart(); });
      dotsBox.appendChild(b);
    });

    var dots = Array.prototype.slice.call(dotsBox.children);

    function show(i) {
      current = (i + quotes.length) % quotes.length;
      quotes.forEach(function (q, n) { q.classList.toggle('is-active', n === current); });
      dots.forEach(function (d, n) { d.setAttribute('aria-selected', n === current ? 'true' : 'false'); });
    }

    function restart() {
      clearInterval(timer);
      if (!reduced) timer = setInterval(function () { show(current + 1); }, 6500);
    }

    restart();
    var quotesBox = document.getElementById('quotes');
    quotesBox.addEventListener('pointerenter', function () { clearInterval(timer); });
    quotesBox.addEventListener('pointerleave', restart);
  }

  /* ============ FAOL MENYU HAVOLASI ============ */
  var sections = document.querySelectorAll('main section[id]');
  var navLinks = document.querySelectorAll('.nav__list a');

  if (sections.length && 'IntersectionObserver' in window) {
    var navObserver = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        if (!entry.isIntersecting) return;
        var id = entry.target.id;
        navLinks.forEach(function (a) {
          a.classList.toggle('is-active', a.getAttribute('href') === '#' + id);
        });
      });
    }, { rootMargin: '-45% 0px -50% 0px' });
    sections.forEach(function (s) { navObserver.observe(s); });
  }

  /* ============ ARIZA FORMASI ============ */
  var form = document.getElementById('leadForm');

  if (form) {
    var success = document.getElementById('formSuccess');

    function setError(input, key) {
      var field = input.closest('.field');
      var slot = form.querySelector('.field__error[data-for="' + input.id + '"]');
      field.classList.toggle('is-invalid', !!key);
      if (key) { input.dataset.errKey = key; } else { delete input.dataset.errKey; }
      if (slot) slot.textContent = key ? t(key) : '';
      input.setAttribute('aria-invalid', key ? 'true' : 'false');
      return !key;
    }

    function validate() {
      var ok = true;

      var name = form.querySelector('#name');
      ok = setError(name, name.value.trim().length < 3 ? 'form.err.name' : '') && ok;

      var phone = form.querySelector('#phone');
      var digits = phone.value.replace(/\D/g, '');
      ok = setError(phone, digits.length < 9 ? 'form.err.phone' : '') && ok;

      var course = form.querySelector('#course');
      ok = setError(course, course.value ? '' : 'form.err.course') && ok;

      return ok;
    }

    form.addEventListener('submit', function (e) {
      e.preventDefault();
      if (!validate()) {
        var bad = form.querySelector('.field.is-invalid input, .field.is-invalid select');
        if (bad) bad.focus();
        return;
      }

      var payload = {
        name: form.querySelector('#name').value.trim(),
        phone: form.querySelector('#phone').value.trim(),
        course: form.querySelector('#course').value,
        note: form.querySelector('#note').value.trim(),
        lang: lang,
        page: location.href
      };

      var btn = form.querySelector('button[type="submit"]');
      var endpoint = window.LEAD_ENDPOINT || '';

      function finish() {
        if (btn) { btn.disabled = false; btn.style.opacity = ''; }
        if (success) {
          success.hidden = false;
          success.scrollIntoView({ block: 'nearest', behavior: reduced ? 'auto' : 'smooth' });
        }
        form.reset();
        setTimeout(function () { if (success) success.hidden = true; }, 8000);
      }

      if (!endpoint) { finish(); return; }

      if (btn) { btn.disabled = true; btn.style.opacity = '.6'; }

      /* Apps Script CORS'siz qabul qilishi uchun text/plain bilan yuboriladi */
      fetch(endpoint, {
        method: 'POST',
        mode: 'no-cors',
        headers: { 'Content-Type': 'text/plain;charset=utf-8' },
        body: JSON.stringify(payload)
      }).then(finish, finish);
    });

    form.addEventListener('input', function (e) {
      var field = e.target.closest('.field');
      if (field && field.classList.contains('is-invalid')) {
        field.classList.remove('is-invalid');
        delete e.target.dataset.errKey;
        var slot = form.querySelector('.field__error[data-for="' + e.target.id + '"]');
        if (slot) slot.textContent = '';
      }
    });

    /* Telefon raqamni formatlash: +998 90 123 45 67 */
    var phoneInput = form.querySelector('#phone');
    if (phoneInput) {
      phoneInput.addEventListener('input', function () {
        var d = phoneInput.value.replace(/\D/g, '').slice(0, 12);
        if (d.indexOf('998') === 0) d = d.slice(3);
        var parts = ['+998'];
        if (d.length) parts.push(d.slice(0, 2));
        if (d.length > 2) parts.push(d.slice(2, 5));
        if (d.length > 5) parts.push(d.slice(5, 7));
        if (d.length > 7) parts.push(d.slice(7, 9));
        phoneInput.value = parts.join(' ');
      });
      phoneInput.addEventListener('focus', function () {
        if (!phoneInput.value) phoneInput.value = '+998 ';
      });
    }
  }

  /* ============ KURS HAVOLASI FORMANI TO'LDIRADI ============ */
  document.querySelectorAll('.course__link').forEach(function (link) {
    link.addEventListener('click', function () {
      var card = link.closest('.course');
      var key = card.querySelector('.course__title').dataset.i18n;
      var select = document.getElementById('course');
      if (!select || !key) return;
      Array.prototype.forEach.call(select.options, function (opt) {
        if (opt.dataset.i18n === key) select.value = opt.value;
      });
    });
  });

  /* Narx kartasidagi "Tanlash" tugmasi ham formani to'ldiradi */
  document.querySelectorAll('.price').forEach(function (card) {
    var btn = card.querySelector('a.btn');
    var nameEl = card.querySelector('.price__name');
    if (!btn || !nameEl) return;
    btn.addEventListener('click', function () {
      var key = nameEl.dataset.i18n;
      var select = document.getElementById('course');
      if (!select) return;
      if (key === 'prices.ielts') key = 'course.en.name';
      if (key === 'prices.langs') key = 'course.de.name';
      Array.prototype.forEach.call(select.options, function (opt) {
        if (opt.dataset.i18n === key) select.value = opt.value;
      });
    });
  });

  } /* boot() tugadi */

  /* content.json yuklanguncha kutamiz, so'ng ishga tushamiz */
  window.RegistonBoot = boot;
  if (!window.__CONTENT_PENDING__) boot();

})();
