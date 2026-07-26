/* =========================================================
   Admin panel — content.json faylini GitHub orqali tahrirlaydi.
   Token faqat shu brauzerning localStorage'ida saqlanadi.
   ========================================================= */
(function () {
  'use strict';

  var API = 'https://api.github.com';
  var FILE = 'content.json';
  var GALLERY_DIR = 'assets/img/gallery';

  var cfg = { token: '', owner: 'mrxcaly', repo: 'Romchi', branch: 'main' };
  var data = null;
  var sha = null;
  var dirty = false;

  var $ = function (id) { return document.getElementById(id); };

  /* ---------------- Yordamchilar ---------------- */

  function toast(msg, kind) {
    var t = $('toast');
    t.textContent = msg;
    t.className = 'toast' + (kind ? ' is-' + kind : '');
    t.hidden = false;
    clearTimeout(toast._id);
    toast._id = setTimeout(function () { t.hidden = true; }, 3800);
  }

  function setDirty(on) {
    dirty = on;
    var s = $('status');
    s.textContent = on ? '● Saqlanmagan o‘zgarishlar bor' : 'Hammasi saqlangan';
    s.classList.toggle('is-dirty', on);
  }

  function saveCfg() {
    try { localStorage.setItem('registon-admin', JSON.stringify(cfg)); } catch (e) {}
  }

  function loadCfg() {
    try {
      var raw = localStorage.getItem('registon-admin');
      if (raw) Object.assign(cfg, JSON.parse(raw));
    } catch (e) {}
  }

  /* UTF-8 xavfsiz base64 (kirill va o'zbek harflari uchun) */
  function toB64(str) {
    var bytes = new TextEncoder().encode(str);
    var bin = '';
    bytes.forEach(function (b) { bin += String.fromCharCode(b); });
    return btoa(bin);
  }

  function fromB64(b64) {
    var bin = atob(b64.replace(/\s/g, ''));
    var bytes = new Uint8Array(bin.length);
    for (var i = 0; i < bin.length; i++) bytes[i] = bin.charCodeAt(i);
    return new TextDecoder('utf-8').decode(bytes);
  }

  function api(path, options) {
    options = options || {};
    options.headers = Object.assign({
      'Authorization': 'Bearer ' + cfg.token,
      'Accept': 'application/vnd.github+json',
      'X-GitHub-Api-Version': '2022-11-28'
    }, options.headers || {});

    return fetch(API + path, options).then(function (r) {
      if (!r.ok) {
        return r.json().catch(function () { return {}; }).then(function (body) {
          var msg = body.message || ('HTTP ' + r.status);
          if (r.status === 401) msg = 'Token noto‘g‘ri yoki muddati tugagan.';
          if (r.status === 403) msg = 'Ruxsat yo‘q. Token’da Contents = Read and write bo‘lishi kerak.';
          if (r.status === 404) msg = 'Repozitoriya yoki fayl topilmadi.';
          if (r.status === 409) msg = 'Fayl boshqa joyda o‘zgargan — sahifani yangilang.';
          throw new Error(msg);
        });
      }
      return r.status === 204 ? null : r.json();
    });
  }

  function repoPath(file) {
    return '/repos/' + cfg.owner + '/' + cfg.repo + '/contents/' + file;
  }

  /* ---------------- Maydon yasovchilar ---------------- */

  function langField(labelText, obj, multiline) {
    var wrap = document.createElement('div');
    wrap.className = 'lang-field';

    var lab = document.createElement('label');
    lab.textContent = labelText;
    wrap.appendChild(lab);

    var grid = document.createElement('div');
    grid.className = 'lang-field__grid';

    ['uz', 'ru', 'en'].forEach(function (l) {
      var cell = document.createElement('div');
      var input = document.createElement(multiline ? 'textarea' : 'input');
      if (multiline) input.rows = 3;
      input.value = obj[l] || '';
      input.addEventListener('input', function () { obj[l] = input.value; setDirty(true); });

      var tag = document.createElement('span');
      tag.className = 'lang-field__tag';
      tag.textContent = l.toUpperCase();

      cell.appendChild(input);
      cell.appendChild(tag);
      grid.appendChild(cell);
    });

    wrap.appendChild(grid);
    return wrap;
  }

  function textField(labelText, obj, key, type) {
    var wrap = document.createElement('div');
    var lab = document.createElement('label');
    lab.textContent = labelText;

    var input = document.createElement('input');
    input.type = type || 'text';
    input.value = obj[key] == null ? '' : obj[key];
    input.addEventListener('input', function () {
      obj[key] = (type === 'number') ? (parseInt(input.value, 10) || 0) : input.value;
      setDirty(true);
    });

    wrap.appendChild(lab);
    wrap.appendChild(input);
    return wrap;
  }

  function selectField(labelText, obj, key, options) {
    var wrap = document.createElement('div');
    var lab = document.createElement('label');
    lab.textContent = labelText;

    var sel = document.createElement('select');
    options.forEach(function (o) {
      var opt = document.createElement('option');
      opt.value = o.value;
      opt.textContent = o.text;
      sel.appendChild(opt);
    });
    sel.value = obj[key];
    sel.addEventListener('change', function () { obj[key] = sel.value; setDirty(true); });

    wrap.appendChild(lab);
    wrap.appendChild(sel);
    return wrap;
  }

  function card(title, index, onDelete) {
    var c = document.createElement('div');
    c.className = 'card';

    var head = document.createElement('div');
    head.className = 'card__head';

    var h = document.createElement('h3');
    if (index != null) {
      var num = document.createElement('span');
      num.className = 'card__num';
      num.textContent = index + 1;
      h.appendChild(num);
    }
    h.appendChild(document.createTextNode(title));
    head.appendChild(h);

    if (onDelete) {
      var del = document.createElement('button');
      del.type = 'button';
      del.className = 'btn btn--danger btn--sm';
      del.textContent = 'O‘chirish';
      del.addEventListener('click', function () {
        if (confirm('Ishonchingiz komilmi? Bu element o‘chiriladi.')) onDelete();
      });
      head.appendChild(del);
    }

    c.appendChild(head);
    return c;
  }

  function row(cls) {
    var r = document.createElement('div');
    r.className = 'row ' + (cls || 'row--2');
    return r;
  }

  function addBtn(text, onClick) {
    var wrap = document.createElement('div');
    wrap.className = 'list-actions';
    var b = document.createElement('button');
    b.type = 'button';
    b.className = 'btn btn--ghost';
    b.textContent = '+ ' + text;
    b.addEventListener('click', onClick);
    wrap.appendChild(b);
    return wrap;
  }

  function hint(html) {
    var p = document.createElement('p');
    p.className = 'hint';
    p.innerHTML = html;
    return p;
  }

  function emptyLang() { return { uz: '', ru: '', en: '' }; }

  /* ---------------- Bo'limlar ---------------- */

  function renderContact() {
    var pane = $('pane-contact');
    pane.innerHTML = '';
    var c = data.contact;

    pane.appendChild(hint('Bu yerdagi ma’lumotlar saytning <b>Aloqa</b> bo‘limida va pastki qismida ko‘rinadi.'));

    var box = card('Aloqa ma’lumotlari');
    var r1 = row('row--2');
    r1.appendChild(textField('Telefon raqam', c, 'phone'));
    r1.appendChild(textField('Telegram (@nom)', c, 'telegram'));
    box.appendChild(r1);

    var r2 = row('row--2');
    r2.appendChild(textField('Telegram havolasi', c, 'telegramUrl'));
    r2.appendChild(textField('Xarita qidiruvi (manzil yoki koordinata)', c, 'mapQuery'));
    box.appendChild(r2);

    box.appendChild(langField('Manzil', c.address));
    box.appendChild(langField('Ish vaqti', c.hours));
    pane.appendChild(box);
  }

  function renderStats() {
    var pane = $('pane-stats');
    pane.innerHTML = '';
    pane.appendChild(hint('Bosh sahifadagi to‘rtta raqam. <b>Faqat haqiqiy raqamlarni yozing.</b>'));

    data.stats.forEach(function (s, i) {
      var box = card('Ko‘rsatkich', i, function () {
        data.stats.splice(i, 1); setDirty(true); renderStats();
      });
      var r = row('row--2');
      r.appendChild(textField('Raqam', s, 'to', 'number'));
      box.appendChild(r);
      box.appendChild(langField('Qo‘shimcha belgi (+, %, " yil")', s.suffix));
      box.appendChild(langField('Izoh (o‘quvchi, ustoz...)', s.label));
      pane.appendChild(box);
    });

    pane.appendChild(addBtn('Ko‘rsatkich qo‘shish', function () {
      data.stats.push({ to: 0, suffix: emptyLang(), label: emptyLang() });
      setDirty(true); renderStats();
    }));
  }

  function renderPrices() {
    var pane = $('pane-prices');
    pane.innerHTML = '';
    pane.appendChild(hint('Tariflar va chegirmalar. “Ajratib ko‘rsatish” belgilangan tarif to‘q rangda, “Eng ko‘p tanlanadi” yorlig‘i bilan chiqadi.'));

    data.prices.forEach(function (p, i) {
      var box = card('Tarif', i, function () {
        data.prices.splice(i, 1); setDirty(true); renderPrices();
      });

      box.appendChild(langField('Nomi', p.name));

      var r = row('row--2');
      r.appendChild(textField('Narxi (masalan 450 000)', p, 'sum'));

      var fWrap = document.createElement('div');
      var fLab = document.createElement('label');
      fLab.textContent = 'Ajratib ko‘rsatish';
      var fSel = document.createElement('select');
      [{ v: 'no', t: 'Yo‘q' }, { v: 'yes', t: 'Ha' }].forEach(function (o) {
        var opt = document.createElement('option');
        opt.value = o.v; opt.textContent = o.t; fSel.appendChild(opt);
      });
      fSel.value = p.featured ? 'yes' : 'no';
      fSel.addEventListener('change', function () { p.featured = fSel.value === 'yes'; setDirty(true); });
      fWrap.appendChild(fLab); fWrap.appendChild(fSel);
      r.appendChild(fWrap);
      box.appendChild(r);

      (p.items || []).forEach(function (it, n) {
        var line = document.createElement('div');
        line.style.display = 'flex';
        line.style.gap = '10px';
        line.style.alignItems = 'flex-end';

        var lf = langField((n + 1) + '-band', it);
        lf.style.flex = '1';
        line.appendChild(lf);

        var del = document.createElement('button');
        del.type = 'button';
        del.className = 'btn btn--danger btn--sm';
        del.textContent = '×';
        del.style.marginBottom = '14px';
        del.addEventListener('click', function () {
          p.items.splice(n, 1); setDirty(true); renderPrices();
        });
        line.appendChild(del);
        box.appendChild(line);
      });

      box.appendChild(addBtn('Band qo‘shish', function () {
        if (!p.items) p.items = [];
        p.items.push(emptyLang());
        setDirty(true); renderPrices();
      }));

      pane.appendChild(box);
    });

    pane.appendChild(addBtn('Tarif qo‘shish', function () {
      data.prices.push({ featured: false, sum: '', name: emptyLang(), items: [emptyLang()] });
      setDirty(true); renderPrices();
    }));

    /* Chegirmalar */
    var dBox = card('Chegirmalar');
    (data.discounts || []).forEach(function (d, i) {
      var line = document.createElement('div');
      line.style.display = 'flex';
      line.style.gap = '10px';
      line.style.alignItems = 'flex-end';

      var v = textField('Foiz', d, 'value');
      v.style.width = '110px';
      line.appendChild(v);

      var lf = langField('Sharti', d.text);
      lf.style.flex = '1';
      line.appendChild(lf);

      var del = document.createElement('button');
      del.type = 'button';
      del.className = 'btn btn--danger btn--sm';
      del.textContent = '×';
      del.style.marginBottom = '14px';
      del.addEventListener('click', function () {
        data.discounts.splice(i, 1); setDirty(true); renderPrices();
      });
      line.appendChild(del);
      dBox.appendChild(line);
    });
    dBox.appendChild(addBtn('Chegirma qo‘shish', function () {
      if (!data.discounts) data.discounts = [];
      data.discounts.push({ value: '', text: emptyLang() });
      setDirty(true); renderPrices();
    }));
    pane.appendChild(dBox);
  }

  function renderSchedule() {
    var pane = $('pane-schedule');
    pane.innerHTML = '';
    pane.appendChild(hint('Ochiq guruhlar. <b>Bo‘sh joy 0</b> bo‘lsa sayt “To‘lgan” deb ko‘rsatadi, 1–3 bo‘lsa sariq, 4 va undan ko‘p bo‘lsa yashil rangda chiqadi.'));

    data.schedule.forEach(function (row_, i) {
      var box = card('Guruh', i, function () {
        data.schedule.splice(i, 1); setDirty(true); renderSchedule();
      });

      var r = row('row--4');
      r.appendChild(selectField('Kurs', row_, 'course', [
        { value: 'en', text: 'Ingliz tili' },
        { value: 'math', text: 'Matematika' },
        { value: 'de', text: 'Nemis tili' },
        { value: 'uz', text: 'Ona tili' }
      ]));
      r.appendChild(selectField('Kunlar', row_, 'days', [
        { value: 'mwf', text: 'Du · Chor · Ju' },
        { value: 'tts', text: 'Se · Pay · Sha' }
      ]));
      r.appendChild(textField('Vaqt (09:00–10:30)', row_, 'time'));
      r.appendChild(textField('Bo‘sh joy', row_, 'seats', 'number'));
      box.appendChild(r);

      var r2 = row('row--2');
      r2.appendChild(textField('Ustoz', row_, 'teacher'));
      box.appendChild(r2);

      box.appendChild(langField('Daraja', row_.level));
      pane.appendChild(box);
    });

    pane.appendChild(addBtn('Guruh qo‘shish', function () {
      data.schedule.push({ course: 'en', days: 'mwf', time: '', teacher: '', seats: 0, level: emptyLang() });
      setDirty(true); renderSchedule();
    }));
  }

  function renderTeachers() {
    var pane = $('pane-teachers');
    pane.innerHTML = '';
    pane.appendChild(hint('“Bosh harflar” — surat o‘rnida ko‘rinadigan qisqartma, masalan <b>A.K</b>.'));

    data.teachers.forEach(function (t, i) {
      var box = card('Ustoz', i, function () {
        data.teachers.splice(i, 1); setDirty(true); renderTeachers();
      });

      var r = row('row--2');
      r.appendChild(textField('Ism familiya', t, 'name'));
      r.appendChild(textField('Bosh harflar', t, 'initials'));
      box.appendChild(r);

      box.appendChild(langField('Yo‘nalishi', t.role));
      box.appendChild(langField('Qisqacha ma’lumot', t.bio, true));
      pane.appendChild(box);
    });

    pane.appendChild(addBtn('Ustoz qo‘shish', function () {
      data.teachers.push({ name: '', initials: '', role: emptyLang(), bio: emptyLang() });
      setDirty(true); renderTeachers();
    }));
  }

  function renderGallery() {
    var pane = $('pane-gallery');
    pane.innerHTML = '';
    pane.appendChild(hint('Surat yuklanganda darrov GitHub’ga saqlanadi. Izohlarni yozib bo‘lgach yuqoridagi <b>Saqlash</b> tugmasini bosing.'));

    var grid = document.createElement('div');
    grid.className = 'gal-grid';

    data.gallery.forEach(function (g, i) {
      var c = document.createElement('div');
      c.className = 'gal-card';

      var imgBox = document.createElement('div');
      imgBox.className = 'gal-card__img';
      if (g.src) {
        var im = document.createElement('img');
        im.onerror = function () { im.remove(); imgBox.textContent = ('0' + (i + 1)).slice(-2); };
        im.src = g.src;
        imgBox.appendChild(im);
      } else {
        imgBox.textContent = ('0' + (i + 1)).slice(-2);
      }
      c.appendChild(imgBox);

      var body = document.createElement('div');
      body.className = 'gal-card__body';
      body.appendChild(langField('Izoh', g.caption));

      var file = document.createElement('input');
      file.type = 'file';
      file.accept = 'image/*';
      file.style.marginBottom = '10px';
      file.addEventListener('change', function () {
        if (file.files && file.files[0]) uploadImage(file.files[0], g, renderGallery);
      });
      body.appendChild(file);

      var del = document.createElement('button');
      del.type = 'button';
      del.className = 'btn btn--danger btn--sm';
      del.textContent = 'O‘chirish';
      del.addEventListener('click', function () {
        if (confirm('Bu element galereyadan o‘chiriladi.')) {
          data.gallery.splice(i, 1); setDirty(true); renderGallery();
        }
      });
      body.appendChild(del);

      c.appendChild(body);
      grid.appendChild(c);
    });

    pane.appendChild(grid);
    pane.appendChild(addBtn('Yangi o‘rin qo‘shish', function () {
      data.gallery.push({ src: '', caption: emptyLang() });
      setDirty(true); renderGallery();
    }));
  }

  function uploadImage(file, item, after) {
    if (file.size > 4 * 1024 * 1024) {
      toast('Surat 4 MB dan katta. Kichraytirib yuklang.', 'err');
      return;
    }

    toast('Surat yuklanmoqda…');
    var reader = new FileReader();

    reader.onload = function () {
      var b64 = String(reader.result).split(',')[1];
      var safe = file.name.toLowerCase().replace(/[^a-z0-9.]+/g, '-').replace(/^-+|-+$/g, '');
      var path = GALLERY_DIR + '/' + Date.now() + '-' + safe;

      api(repoPath(path), {
        method: 'PUT',
        body: JSON.stringify({
          message: 'Galereyaga surat qo‘shildi: ' + safe,
          content: b64,
          branch: cfg.branch
        })
      }).then(function () {
        item.src = path;
        setDirty(true);
        toast('Surat yuklandi', 'ok');
        if (after) after();
      }).catch(function (e) {
        toast('Yuklanmadi: ' + e.message, 'err');
      });
    };

    reader.readAsDataURL(file);
  }

  /* ---------------- Arizalar ---------------- */

  function renderLeads() {
    var pane = $('pane-leads');
    pane.innerHTML = '';

    var endpoint = (data.form && data.form.endpoint) || '';
    if (!endpoint) {
      pane.appendChild(setupGuide());
      return;
    }

    var key = '';
    try { key = localStorage.getItem('registon-leadkey') || ''; } catch (e) {}

    var bar = document.createElement('div');
    bar.className = 'card';
    var r = row('row--2');
    var keyWrap = document.createElement('div');
    var keyLab = document.createElement('label');
    keyLab.textContent = 'Maxfiy kalit (Apps Script’dagi SECRET)';
    var keyInput = document.createElement('input');
    keyInput.type = 'password';
    keyInput.value = key;
    keyWrap.appendChild(keyLab); keyWrap.appendChild(keyInput);
    r.appendChild(keyWrap);

    var btnWrap = document.createElement('div');
    btnWrap.style.display = 'flex';
    btnWrap.style.alignItems = 'flex-end';
    var load = document.createElement('button');
    load.type = 'button';
    load.className = 'btn btn--primary';
    load.textContent = 'Arizalarni yuklash';
    btnWrap.appendChild(load);
    r.appendChild(btnWrap);
    bar.appendChild(r);
    pane.appendChild(bar);

    var out = document.createElement('div');
    pane.appendChild(out);

    load.addEventListener('click', function () {
      try { localStorage.setItem('registon-leadkey', keyInput.value); } catch (e) {}
      out.innerHTML = '<div class="leads-empty">Yuklanmoqda…</div>';

      fetch(endpoint + (endpoint.indexOf('?') > -1 ? '&' : '?') + 'key=' + encodeURIComponent(keyInput.value))
        .then(function (r) { return r.json(); })
        .then(function (list) {
          if (!Array.isArray(list) || !list.length) {
            out.innerHTML = '<div class="leads-empty">Hozircha ariza yo‘q.</div>';
            return;
          }
          var html = '<table class="leads-table"><thead><tr>' +
            '<th>Sana</th><th>Ism</th><th>Telefon</th><th>Kurs</th><th>Izoh</th>' +
            '</tr></thead><tbody>';
          list.slice().reverse().forEach(function (x) {
            html += '<tr>' +
              '<td>' + escapeHtml(x.date || '') + '</td>' +
              '<td>' + escapeHtml(x.name || '') + '</td>' +
              '<td><a href="tel:' + escapeHtml(String(x.phone || '').replace(/[^\d+]/g, '')) + '">' + escapeHtml(x.phone || '') + '</a></td>' +
              '<td>' + escapeHtml(x.course || '') + '</td>' +
              '<td>' + escapeHtml(x.note || '') + '</td>' +
            '</tr>';
          });
          html += '</tbody></table>';
          out.innerHTML = html;
        })
        .catch(function () {
          out.innerHTML = '<div class="leads-empty">Yuklab bo‘lmadi. Havola yoki maxfiy kalitni tekshiring.</div>';
        });
    });
  }

  function escapeHtml(s) {
    return String(s).replace(/[&<>"]/g, function (c) {
      return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c];
    });
  }

  function setupGuide() {
    var d = document.createElement('div');
    d.className = 'setup';
    d.innerHTML =
      '<h3>Arizalarni qabul qilishni yoqish</h3>' +
      '<p>Sayt formasidan kelgan arizalar Google Sheets jadvaliga tushadi va shu yerda ro‘yxat bo‘lib ko‘rinadi. Bepul, server kerak emas.</p>' +
      '<ol>' +
        '<li><a href="https://sheets.new" target="_blank" rel="noopener">sheets.new</a> — yangi Google jadval yarating</li>' +
        '<li>Menyudan <b>Kengaytmalar → Apps Script</b> ni oching</li>' +
        '<li>Ochilgan oynadagi kodni o‘chirib, loyihadagi <code>docs/apps-script.gs</code> faylidagi kodni nusxalab qo‘ying</li>' +
        '<li>Kod boshidagi <code>SECRET</code> ni o‘zingizning maxfiy so‘zingizga almashtiring</li>' +
        '<li>Telegram’ga xabar kelishini xohlasangiz <code>TELEGRAM_TOKEN</code> va <code>TELEGRAM_CHAT_ID</code> ni ham to‘ldiring</li>' +
        '<li><b>Deploy → New deployment → Web app</b>: <i>Execute as</i> = <b>Me</b>, <i>Who has access</i> = <b>Anyone</b> → <b>Deploy</b></li>' +
        '<li>Chiqqan <b>Web app URL</b> ni nusxalab, <b>Sozlamalar</b> bo‘limidagi “Arizalar havolasi” maydoniga qo‘ying va <b>Saqlash</b>ni bosing</li>' +
      '</ol>' +
      '<p>Shundan keyin shu sahifada maxfiy kalitni kiritib, arizalarni ko‘rasiz.</p>';
    return d;
  }

  function renderSettings() {
    var pane = $('pane-settings');
    pane.innerHTML = '';
    pane.appendChild(hint('Arizalar havolasi — Google Apps Script’ning <b>Web app URL</b> manzili. Bo‘sh qoldirilsa forma faqat “qabul qilindi” deb ko‘rsatadi, hech qayerga yubormaydi.'));

    if (!data.form) data.form = { endpoint: '' };

    var box = card('Ariza formasi');
    box.appendChild(textField('Arizalar havolasi (Apps Script Web app URL)', data.form, 'endpoint'));
    pane.appendChild(box);

    var info = card('Ulanish');
    var p = document.createElement('p');
    p.style.margin = '0';
    p.style.fontSize = '.92rem';
    p.innerHTML = 'Repozitoriya: <b>' + escapeHtml(cfg.owner + '/' + cfg.repo) + '</b><br>' +
                  'Branch: <b>' + escapeHtml(cfg.branch) + '</b><br>' +
                  'Fayl: <b>content.json</b>';
    info.appendChild(p);
    pane.appendChild(info);

    pane.appendChild(setupGuide());
  }

  function renderAll() {
    renderContact();
    renderStats();
    renderPrices();
    renderSchedule();
    renderTeachers();
    renderGallery();
    renderLeads();
    renderSettings();
    setDirty(false);
  }

  /* ---------------- Yuklash / saqlash ---------------- */

  function loadContent() {
    return api(repoPath(FILE) + '?ref=' + encodeURIComponent(cfg.branch)).then(function (res) {
      sha = res.sha;
      data = JSON.parse(fromB64(res.content));
      /* Kutilgan bo'limlar mavjudligiga ishonch hosil qilamiz */
      ['stats', 'prices', 'discounts', 'schedule', 'teachers', 'gallery'].forEach(function (k) {
        if (!Array.isArray(data[k])) data[k] = [];
      });
      if (!data.contact) data.contact = { address: emptyLang(), hours: emptyLang() };
      if (!data.contact.address) data.contact.address = emptyLang();
      if (!data.contact.hours) data.contact.hours = emptyLang();
      if (!data.form) data.form = { endpoint: '' };
    });
  }

  function save() {
    var btn = $('saveBtn');
    btn.disabled = true;
    btn.textContent = 'Saqlanmoqda…';

    api(repoPath(FILE), {
      method: 'PUT',
      body: JSON.stringify({
        message: 'Sayt ma’lumotlari admin panel orqali yangilandi',
        content: toB64(JSON.stringify(data, null, 2)),
        sha: sha,
        branch: cfg.branch
      })
    }).then(function (res) {
      sha = res.content.sha;
      setDirty(false);
      toast('Saqlandi. Sayt 1–2 daqiqada yangilanadi.', 'ok');
    }).catch(function (e) {
      toast(e.message, 'err');
    }).then(function () {
      btn.disabled = false;
      btn.textContent = 'Saqlash';
    });
  }

  /* ---------------- Kirish ---------------- */

  function showApp() {
    $('login').hidden = true;
    $('app').hidden = false;
  }

  function showLogin(msg) {
    $('login').hidden = false;
    $('app').hidden = true;
    var e = $('loginError');
    if (msg) { e.textContent = msg; e.hidden = false; } else { e.hidden = true; }
  }

  $('loginForm').addEventListener('submit', function (e) {
    e.preventDefault();
    cfg.token = $('token').value.trim();
    cfg.owner = $('owner').value.trim();
    cfg.repo = $('repo').value.trim();
    cfg.branch = $('branch').value.trim() || 'main';

    var btn = $('loginForm').querySelector('button[type="submit"]');
    btn.disabled = true;
    btn.textContent = 'Tekshirilmoqda…';

    loadContent().then(function () {
      saveCfg();
      showApp();
      renderAll();
    }).catch(function (err) {
      showLogin(err.message);
    }).then(function () {
      btn.disabled = false;
      btn.textContent = 'Kirish';
    });
  });

  $('logoutBtn').addEventListener('click', function () {
    if (dirty && !confirm('Saqlanmagan o‘zgarishlar bor. Baribir chiqasizmi?')) return;
    try { localStorage.removeItem('registon-admin'); } catch (e) {}
    cfg.token = '';
    location.reload();
  });

  $('saveBtn').addEventListener('click', save);

  $('tabs').addEventListener('click', function (e) {
    var btn = e.target.closest('.tab');
    if (!btn) return;
    document.querySelectorAll('.tab').forEach(function (b) { b.classList.toggle('is-active', b === btn); });
    document.querySelectorAll('.pane').forEach(function (p) {
      p.classList.toggle('is-active', p.id === 'pane-' + btn.dataset.tab);
    });
  });

  window.addEventListener('beforeunload', function (e) {
    if (dirty) { e.preventDefault(); e.returnValue = ''; }
  });

  /* Avtomatik kirish (token saqlangan bo'lsa) */
  loadCfg();
  if (cfg.owner) $('owner').value = cfg.owner;
  if (cfg.repo) $('repo').value = cfg.repo;
  if (cfg.branch) $('branch').value = cfg.branch;

  if (cfg.token) {
    loadContent().then(function () {
      showApp();
      renderAll();
    }).catch(function () {
      showLogin('');
    });
  }

})();
