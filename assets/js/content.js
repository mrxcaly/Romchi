/* =========================================================
   content.json faylini yuklab, sayt bo'limlarini to'ldiradi.
   Admin panel (admin.html) shu faylni tahrirlaydi.
   Fayl yuklanmasa — HTML'dagi dastlabki matn o'z holicha qoladi.
   ========================================================= */
(function () {
  'use strict';

  window.__CONTENT_PENDING__ = true;

  var LANGS = ['uz', 'ru', 'en'];
  var I18N = window.I18N || (window.I18N = { uz: {}, ru: {}, en: {} });

  /* Tarjimali qiymatni lug'atga yozib, kalitini qaytaradi */
  function reg(key, value) {
    LANGS.forEach(function (l) {
      if (!I18N[l]) I18N[l] = {};
      I18N[l][key] = (value && typeof value === 'object') ? (value[l] || value.uz || '') : (value || '');
    });
    return key;
  }

  function el(tag, cls, html) {
    var n = document.createElement(tag);
    if (cls) n.className = cls;
    if (html != null) n.innerHTML = html;
    return n;
  }

  function esc(s) {
    return String(s == null ? '' : s).replace(/[&<>"]/g, function (c) {
      return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c];
    });
  }

  /* ---------- STATISTIKA ---------- */
  function renderStats(list) {
    var box = document.querySelector('.hero__stats');
    if (!box || !list || !list.length) return;
    box.innerHTML = '';

    list.forEach(function (s, i) {
      var sufKey = reg('c.stat.' + i + '.suffix', s.suffix);
      var labKey = reg('c.stat.' + i + '.label', s.label);
      var li = el('li');
      li.innerHTML =
        '<b class="count" data-to="' + (parseInt(s.to, 10) || 0) + '" data-suffix-i18n="' + sufKey + '">0</b>' +
        '<span data-i18n="' + labKey + '"></span>';
      box.appendChild(li);
    });
  }

  /* ---------- NARXLAR ---------- */
  function renderPrices(list) {
    var box = document.querySelector('.prices');
    if (!box || !list || !list.length) return;
    box.innerHTML = '';

    list.forEach(function (p, i) {
      var nameKey = reg('c.price.' + i + '.name', p.name);
      var art = el('article', 'price reveal' + (p.featured ? ' price--featured' : ''));

      var html = '';
      if (p.featured) html += '<span class="price__badge" data-i18n="prices.popular"></span>';
      html += '<h3 class="price__name" data-i18n="' + nameKey + '"></h3>';
      html += '<p class="price__sum"><b>' + esc(p.sum) + '</b> <span data-i18n="prices.perMonth"></span></p>';
      html += '<ul class="price__list">';
      (p.items || []).forEach(function (it, n) {
        html += '<li data-i18n="' + reg('c.price.' + i + '.item.' + n, it) + '"></li>';
      });
      html += '</ul>';
      html += '<a class="btn ' + (p.featured ? 'btn--primary' : 'btn--outline') +
              ' btn--block" href="#aloqa" data-i18n="prices.choose"></a>';

      art.innerHTML = html;
      box.appendChild(art);
    });
  }

  /* ---------- CHEGIRMALAR ---------- */
  function renderDiscounts(list) {
    var box = document.querySelector('.discounts ul');
    if (!box || !list || !list.length) return;
    box.innerHTML = '';

    list.forEach(function (d, i) {
      var li = el('li');
      li.innerHTML = '<b>' + esc(d.value) + '</b> <span data-i18n="' +
        reg('c.disc.' + i, d.text) + '"></span>';
      box.appendChild(li);
    });
  }

  /* ---------- DARS JADVALI ---------- */
  function renderSchedule(list) {
    var body = document.getElementById('scheduleBody');
    if (!body || !list || !list.length) return;
    body.innerHTML = '';

    var courseKey = { en: 'course.en.name', math: 'course.math.name', de: 'course.de.name', uz: 'course.uz.name' };
    var daysKey = { mwf: 'sch.d.mwf', tts: 'sch.d.tts' };

    list.forEach(function (row, i) {
      var seats = parseInt(row.seats, 10);
      if (isNaN(seats)) seats = 0;

      var seatCls = seats === 0 ? 'seats--none' : (seats <= 3 ? 'seats--low' : 'seats--free');
      var seatHtml = seats === 0
        ? '<span class="seats seats--none" data-i18n="sch.full"></span>'
        : '<span class="seats ' + seatCls + '">' + seats + '</span>';

      var tr = el('tr');
      tr.dataset.course = row.course || 'en';
      tr.innerHTML =
        '<td data-th="sch.h.course"><span data-i18n="' + (courseKey[row.course] || courseKey.en) + '"></span></td>' +
        '<td data-th="sch.h.level"><span data-i18n="' + reg('c.sch.' + i + '.level', row.level) + '"></span></td>' +
        '<td data-th="sch.h.days"><span data-i18n="' + (daysKey[row.days] || daysKey.mwf) + '"></span></td>' +
        '<td data-th="sch.h.time">' + esc(row.time) + '</td>' +
        '<td data-th="sch.h.teacher">' + esc(row.teacher) + '</td>' +
        '<td data-th="sch.h.seats">' + seatHtml + '</td>';
      body.appendChild(tr);
    });
  }

  /* ---------- USTOZLAR ---------- */
  function renderTeachers(list) {
    var box = document.querySelector('.teachers');
    if (!box || !list || !list.length) return;
    box.innerHTML = '';

    list.forEach(function (tch, i) {
      var art = el('article', 'teacher tilt reveal');
      art.innerHTML =
        '<div class="teacher__inner">' +
          '<div class="teacher__avatar" data-initials="' + esc(tch.initials || '') + '" aria-hidden="true"></div>' +
          '<h3>' + esc(tch.name) + '</h3>' +
          '<p class="teacher__role" data-i18n="' + reg('c.teacher.' + i + '.role', tch.role) + '"></p>' +
          '<p class="teacher__bio" data-i18n="' + reg('c.teacher.' + i + '.bio', tch.bio) + '"></p>' +
        '</div>';
      box.appendChild(art);
    });
  }

  /* ---------- GALEREYA ---------- */
  function renderGallery(list) {
    var box = document.getElementById('gallery');
    if (!box || !list || !list.length) return;
    box.innerHTML = '';

    list.forEach(function (g, i) {
      var capKey = reg('c.gal.' + i, g.caption);
      var fig = el('figure', 'gallery__item');

      if (g.src) {
        fig.dataset.full = g.src;
        fig.innerHTML = '<img src="' + esc(g.src) + '" alt="" loading="lazy">' +
                        '<figcaption data-i18n="' + capKey + '"></figcaption>';
        /* alt matni til qo'llanganda to'ldiriladi */
        fig.querySelector('img').dataset.i18nAlt = capKey;
      } else {
        fig.innerHTML = '<div class="gallery__ph" data-n="' + ('0' + (i + 1)).slice(-2) + '"></div>' +
                        '<figcaption data-i18n="' + capKey + '"></figcaption>';
      }
      box.appendChild(fig);
    });
  }

  /* ---------- ALOQA ---------- */
  function renderContact(c) {
    if (!c) return;

    if (c.address) reg('contact.addrV', c.address);
    if (c.hours) reg('contact.hoursV', c.hours);

    var telHref = 'tel:' + String(c.phone || '').replace(/[^\d+]/g, '');
    document.querySelectorAll('a[href^="tel:"]').forEach(function (a) {
      a.href = telHref;
      a.textContent = c.phone || '';
    });

    document.querySelectorAll('a[href^="https://t.me"], a[href^="https://telegram"]').forEach(function (a) {
      a.href = c.telegramUrl || 'https://t.me/';
      if (a.textContent.trim().charAt(0) === '@') a.textContent = c.telegram || '';
    });

    if (c.mapQuery) {
      var q = encodeURIComponent(c.mapQuery);
      var frame = document.querySelector('.map__frame iframe');
      var link = document.querySelector('.map__link');
      if (frame) frame.src = 'https://www.google.com/maps?q=' + q + '&hl=uz&z=16&output=embed';
      if (link) link.href = 'https://www.google.com/maps/search/?api=1&query=' + q;
    }
  }

  /* ---------- QO'LLASH ---------- */
  function apply(data) {
    try {
      if (data.form && data.form.endpoint) window.LEAD_ENDPOINT = data.form.endpoint;
      renderStats(data.stats);
      renderPrices(data.prices);
      renderDiscounts(data.discounts);
      renderSchedule(data.schedule);
      renderTeachers(data.teachers);
      renderGallery(data.gallery);
      renderContact(data.contact);
    } catch (e) {
      /* Ma'lumotda xato bo'lsa sayt baribir ishlashi kerak */
      if (window.console) console.warn('content.json qo‘llanmadi:', e);
    }
  }

  function done() {
    window.__CONTENT_PENDING__ = false;
    if (typeof window.RegistonBoot === 'function') window.RegistonBoot();
  }

  fetch('content.json', { cache: 'no-cache' })
    .then(function (r) { return r.ok ? r.json() : null; })
    .then(function (data) { if (data) apply(data); })
    .catch(function () { /* fayl yo'q — HTML'dagi matn qoladi */ })
    .then(done, done);

})();
