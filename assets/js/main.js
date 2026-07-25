/* =========================================================
   Registon Jizzax — interfeys logikasi
   Menyu, scroll animatsiyalari, sanoqchilar, 3D tilt,
   fikrlar karuseli va ariza formasi
   ========================================================= */
(function () {
  'use strict';

  var reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  /* ---------- Yil ---------- */
  var year = document.getElementById('year');
  if (year) year.textContent = new Date().getFullYear();

  /* ---------- Header holati ---------- */
  var header = document.getElementById('siteHeader');
  function onScroll() {
    if (header) header.classList.toggle('is-stuck', window.scrollY > 40);
  }
  window.addEventListener('scroll', onScroll, { passive: true });
  onScroll();

  /* ---------- Mobil menyu ---------- */
  var burger = document.getElementById('burger');
  var nav    = document.getElementById('nav');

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

  /* ---------- Scroll bilan paydo bo'lish ---------- */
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

  /* ---------- Raqamli sanoqchilar ---------- */
  var counters = document.querySelectorAll('.count');

  function runCounter(el) {
    var target = parseInt(el.dataset.to, 10) || 0;
    var suffix = el.dataset.suffix || '';
    if (reduced) { el.textContent = target + suffix; return; }

    var duration = 1600, start = null;
    function step(ts) {
      if (start === null) start = ts;
      var p = Math.min((ts - start) / duration, 1);
      var eased = 1 - Math.pow(1 - p, 3);
      el.textContent = Math.round(target * eased) + suffix;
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

  /* ---------- Kartalar uchun 3D tilt ---------- */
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

      card.addEventListener('pointerleave', function () {
        inner.style.transform = '';
      });
    });
  }

  /* ---------- Fikrlar karuseli ---------- */
  var quotes = Array.prototype.slice.call(document.querySelectorAll('#quotes .quote'));
  var dotsBox = document.getElementById('quoteDots');

  if (quotes.length && dotsBox) {
    var current = 0, timer = null;

    quotes.forEach(function (_, i) {
      var b = document.createElement('button');
      b.type = 'button';
      b.setAttribute('role', 'tab');
      b.setAttribute('aria-label', (i + 1) + '-fikr');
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

  /* ---------- Faol menyu havolasi ---------- */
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

  /* ---------- Ariza formasi ---------- */
  var form = document.getElementById('leadForm');

  if (form) {
    var success = document.getElementById('formSuccess');

    function setError(input, message) {
      var field = input.closest('.field');
      var slot  = form.querySelector('.field__error[data-for="' + input.id + '"]');
      field.classList.toggle('is-invalid', !!message);
      if (slot) slot.textContent = message || '';
      input.setAttribute('aria-invalid', message ? 'true' : 'false');
      return !message;
    }

    function validate() {
      var ok = true;

      var name = form.querySelector('#name');
      ok = setError(name, name.value.trim().length < 3 ? 'Ism va familiyani to‘liq yozing.' : '') && ok;

      var phone = form.querySelector('#phone');
      var digits = phone.value.replace(/\D/g, '');
      ok = setError(phone, digits.length < 9 ? 'Telefon raqamni to‘g‘ri kiriting.' : '') && ok;

      var course = form.querySelector('#course');
      ok = setError(course, course.value ? '' : 'Yo‘nalishni tanlang.') && ok;

      return ok;
    }

    form.addEventListener('submit', function (e) {
      e.preventDefault();
      if (!validate()) {
        var bad = form.querySelector('.field.is-invalid input, .field.is-invalid select');
        if (bad) bad.focus();
        return;
      }

      /* Bu yerda ariza serverga/Telegram botga yuboriladi.
         Hozircha faqat muvaffaqiyat xabari ko'rsatiladi — README'ga qarang. */
      if (success) {
        success.hidden = false;
        success.scrollIntoView({ block: 'nearest', behavior: reduced ? 'auto' : 'smooth' });
      }
      form.reset();
      setTimeout(function () { if (success) success.hidden = true; }, 8000);
    });

    /* Kiritish paytida xatoni tozalash */
    form.addEventListener('input', function (e) {
      var field = e.target.closest('.field');
      if (field && field.classList.contains('is-invalid')) {
        field.classList.remove('is-invalid');
        var slot = form.querySelector('.field__error[data-for="' + e.target.id + '"]');
        if (slot) slot.textContent = '';
      }
    });

    /* Telefon raqamni avtomatik formatlash: +998 90 123 45 67 */
    var phoneInput = form.querySelector('#phone');
    if (phoneInput) {
      phoneInput.addEventListener('input', function () {
        var d = phoneInput.value.replace(/\D/g, '').slice(0, 12);
        if (d.startsWith('998')) d = d.slice(3);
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

  /* ---------- Kurs kartasidagi havola formadagi tanlovni to'ldiradi ---------- */
  document.querySelectorAll('.course__link').forEach(function (link) {
    link.addEventListener('click', function () {
      var title = link.closest('.course').querySelector('.course__title').textContent.trim();
      var select = document.getElementById('course');
      if (!select) return;
      Array.prototype.slice.call(select.options).forEach(function (opt) {
        if (opt.text === title) select.value = opt.value || opt.text;
      });
    });
  });

})();
