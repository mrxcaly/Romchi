/* =========================================================
   Davomat — yuzni tanish orqali o'quvchilarni belgilash.
   Ma'lumotlar Google Sheets'da (yopiq) saqlanadi, bu sahifa
   faqat Apps Script havolasi va maxfiy kalit bilan ishlaydi.

   Yuzni tanish brauzerning o'zida bajariladi: surat va yuz
   belgilari hech qanday uchinchi tomon serveriga yuborilmaydi.
   ========================================================= */
(function () {
  'use strict';

  var MODEL_URL = 'assets/models';
  var MATCH_THRESHOLD = 0.45;   /* kichikroq = qattiqroq tekshiruv */
  var DETECT_EVERY = 350;       /* millisekund */
  var REPEAT_COOLDOWN = 8000;   /* bir odamni qayta belgilamaslik uchun */

  var cfg = { url: '', key: '' };
  var students = [];
  var presentToday = {};        /* { studentId: true } */
  var lastSeen = {};            /* { studentId: timestamp } */
  var modelsReady = false;
  var camStream = null, shootStream = null;
  var loopTimer = null;
  var pending = null;           /* qo'shilayotgan o'quvchi surati va deskriptori */

  var $ = function (id) { return document.getElementById(id); };

  /* ---------------- Yordamchilar ---------------- */

  function toast(msg, kind) {
    var t = $('toast');
    t.textContent = msg;
    t.className = 'toast' + (kind ? ' is-' + kind : '');
    t.hidden = false;
    clearTimeout(toast._id);
    toast._id = setTimeout(function () { t.hidden = true; }, 3500);
  }

  function esc(s) {
    return String(s == null ? '' : s).replace(/[&<>"]/g, function (c) {
      return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c];
    });
  }

  function initials(name) {
    var parts = String(name || '').trim().split(/\s+/);
    return ((parts[0] || '')[0] || '?').toUpperCase() +
           ((parts[1] || '')[0] || '').toUpperCase();
  }

  function todayStr() {
    var d = new Date();
    return d.getFullYear() + '-' +
      ('0' + (d.getMonth() + 1)).slice(-2) + '-' +
      ('0' + d.getDate()).slice(-2);
  }

  /* ---------------- Server bilan aloqa ---------------- */

  function get(params) {
    var q = Object.keys(params).map(function (k) {
      return encodeURIComponent(k) + '=' + encodeURIComponent(params[k]);
    }).join('&');
    return fetch(cfg.url + (cfg.url.indexOf('?') > -1 ? '&' : '?') + 'key=' +
                 encodeURIComponent(cfg.key) + '&' + q)
      .then(function (r) { return r.json(); })
      .then(function (res) {
        if (res && res.error) throw new Error(res.error);
        return res;
      });
  }

  function post(body) {
    body.key = cfg.key;
    return fetch(cfg.url, {
      method: 'POST',
      headers: { 'Content-Type': 'text/plain;charset=utf-8' },
      body: JSON.stringify(body)
    }).then(function (r) { return r.json(); })
      .then(function (res) {
        if (res && res.error) throw new Error(res.error);
        return res;
      });
  }

  /* ---------------- Guruhlar ---------------- */

  function groupList() {
    var seen = {}, out = [];
    students.forEach(function (s) {
      if (s.group && !seen[s.group]) { seen[s.group] = 1; out.push(s.group); }
    });
    return out.sort();
  }

  function fillGroupSelects() {
    ['camGroup', 'repGroup'].forEach(function (id) {
      var sel = $(id);
      var prev = sel.value;
      sel.innerHTML = '<option value="">— barcha guruhlar —</option>';
      groupList().forEach(function (g) {
        var o = document.createElement('option');
        o.value = g; o.textContent = g;
        sel.appendChild(o);
      });
      if (prev) sel.value = prev;
    });
  }

  /* ---------------- Guruh ro'yxati (qo'lda belgilash) ---------------- */

  function currentGroupStudents() {
    var g = $('camGroup').value;
    return students.filter(function (s) { return !g || s.group === g; });
  }

  function renderRoster() {
    var box = $('roster');
    var list = currentGroupStudents();
    box.innerHTML = '';

    if (!list.length) {
      box.innerHTML = '<div class="roster__empty">Bu guruhda o‘quvchi yo‘q. ' +
                      '“O‘quvchilar” bo‘limidan qo‘shing.</div>';
      return;
    }

    list.forEach(function (s) {
      var btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'roster__item' + (presentToday[s.id] ? ' is-present' : '');

      var ava = s.photo
        ? '<img class="roster__ava" src="' + esc(s.photo) + '" alt="">'
        : '<span class="roster__ava">' + esc(initials(s.name)) + '</span>';

      btn.innerHTML = ava +
        '<span class="roster__name">' + esc(s.name) + '</span>' +
        '<span class="roster__mark">✓</span>';

      btn.addEventListener('click', function () {
        toggleManual(s, btn);
      });
      box.appendChild(btn);
    });
  }

  function toggleManual(s, btn) {
    var next = !presentToday[s.id];
    presentToday[s.id] = next;
    btn.classList.toggle('is-present', next);

    post({ action: 'mark', id: s.id, date: $('camDate').value,
           status: next ? 'keldi' : 'yoq', method: 'qo‘lda' })
      .then(function () { toast(s.name + (next ? ' — keldi' : ' — belgilanmadi'), 'ok'); })
      .catch(function (e) {
        presentToday[s.id] = !next;
        btn.classList.toggle('is-present', !next);
        toast('Saqlanmadi: ' + e.message, 'err');
      });
  }

  function loadPresent() {
    var date = $('camDate').value;
    return get({ action: 'attendance', date: date }).then(function (rows) {
      presentToday = {};
      (rows || []).forEach(function (r) {
        if (r.status === 'keldi') presentToday[r.id] = true;
      });
      renderRoster();
    }).catch(function () { renderRoster(); });
  }

  /* ---------------- Yuzni tanish ---------------- */

  function loadModels() {
    if (modelsReady) return Promise.resolve();
    $('camHud').textContent = 'Modellar yuklanmoqda… (birinchi marta ~8 MB)';

    /* Videokarta (webgl) eng tez; bo'lmasa wasm, oxirgi chora — cpu */
    function tryBackend(list) {
      if (!list.length) return Promise.resolve();
      return faceapi.tf.setBackend(list[0])
        .then(function (ok) { return ok === false ? tryBackend(list.slice(1)) : true; })
        .catch(function () { return tryBackend(list.slice(1)); });
    }

    return tryBackend(['webgl', 'wasm', 'cpu'])
      .then(function () { return faceapi.tf.ready(); })
      .then(function () {
        return Promise.all([
          faceapi.nets.tinyFaceDetector.loadFromUri(MODEL_URL),
          faceapi.nets.faceLandmark68Net.loadFromUri(MODEL_URL),
          faceapi.nets.faceRecognitionNet.loadFromUri(MODEL_URL)
        ]);
      })
      .then(function () { modelsReady = true; });
  }

  function detectorOptions() {
    return new faceapi.TinyFaceDetectorOptions({ inputSize: 320, scoreThreshold: 0.5 });
  }

  function bestMatch(descriptor) {
    var best = null, bestDist = Infinity;
    students.forEach(function (s) {
      if (!s.descriptor || !s.descriptor.length) return;
      var d = faceapi.euclideanDistance(descriptor, s.descriptor);
      if (d < bestDist) { bestDist = d; best = s; }
    });
    return (best && bestDist <= MATCH_THRESHOLD) ? { student: best, dist: bestDist } : null;
  }

  function startCamera() {
    return navigator.mediaDevices.getUserMedia({
      video: { facingMode: 'user', width: { ideal: 960 }, height: { ideal: 720 } },
      audio: false
    }).then(function (stream) {
      camStream = stream;
      var v = $('video');
      v.srcObject = stream;
      return v.play();
    });
  }

  function stopCamera() {
    clearTimeout(loopTimer);
    if (camStream) { camStream.getTracks().forEach(function (t) { t.stop(); }); camStream = null; }
    $('camWrap').hidden = true;
    $('camToggle').textContent = 'Kamerani yoqish';
  }

  function detectLoop() {
    var v = $('video');
    var canvas = $('overlay');

    if (!camStream || v.readyState < 2) {
      loopTimer = setTimeout(detectLoop, DETECT_EVERY);
      return;
    }

    if (canvas.width !== v.videoWidth) {
      canvas.width = v.videoWidth;
      canvas.height = v.videoHeight;
    }

    faceapi.detectAllFaces(v, detectorOptions())
      .withFaceLandmarks()
      .withFaceDescriptors()
      .then(function (results) {
        var ctx = canvas.getContext('2d');
        ctx.clearRect(0, 0, canvas.width, canvas.height);

        if (!results.length) {
          $('camHud').textContent = 'Yuz ko‘rinmayapti';
        } else {
          $('camHud').textContent = results.length + ' ta yuz';
        }

        results.forEach(function (res) {
          var box = res.detection.box;
          var m = bestMatch(res.descriptor);
          var known = !!m;

          ctx.lineWidth = 3;
          ctx.strokeStyle = known ? '#2E9E4F' : '#F4652B';
          ctx.strokeRect(box.x, box.y, box.width, box.height);

          if (known) {
            var now = Date.now();
            if (!lastSeen[m.student.id] || now - lastSeen[m.student.id] > REPEAT_COOLDOWN) {
              lastSeen[m.student.id] = now;
              markPresent(m.student);
            }
          }
        });
      })
      .catch(function () { /* kadr o'tkazib yuboriladi */ })
      .then(function () {
        loopTimer = setTimeout(detectLoop, DETECT_EVERY);
      });
  }

  function markPresent(s) {
    showRecognized(s, presentToday[s.id] ? 'allaqachon belgilangan' : 'keldi deb belgilandi');
    if (presentToday[s.id]) return;

    presentToday[s.id] = true;
    renderRoster();

    post({ action: 'mark', id: s.id, date: $('camDate').value,
           status: 'keldi', method: 'kamera' })
      .catch(function (e) {
        presentToday[s.id] = false;
        renderRoster();
        toast('Saqlanmadi: ' + e.message, 'err');
      });
  }

  function showRecognized(s, note) {
    var box = $('recognized');
    $('recPhoto').src = s.photo || '';
    $('recPhoto').style.display = s.photo ? '' : 'none';
    $('recName').textContent = s.name;
    $('recNote').textContent = note;
    box.hidden = false;
    clearTimeout(showRecognized._id);
    showRecognized._id = setTimeout(function () { box.hidden = true; }, 5000);
  }

  $('camToggle').addEventListener('click', function () {
    if (camStream) { stopCamera(); return; }

    $('camWrap').hidden = false;
    $('camToggle').textContent = 'Kamerani o‘chirish';
    $('camHud').textContent = 'Kamera ochilmoqda…';

    loadModels()
      .then(startCamera)
      .then(function () {
        $('camHud').textContent = 'Tayyor';
        detectLoop();
      })
      .catch(function (e) {
        stopCamera();
        toast('Kamera ochilmadi: ' + e.message, 'err');
      });
  });

  $('camGroup').addEventListener('change', renderRoster);
  $('camDate').addEventListener('change', function () { lastSeen = {}; loadPresent(); });

  /* ---------------- O'quvchi qo'shish ---------------- */

  function setShootStatus(text, kind) {
    var el = $('shootStatus');
    el.textContent = text;
    el.className = 'shoot__status' + (kind ? ' is-' + kind : '');
  }

  function stopShootCam() {
    if (shootStream) { shootStream.getTracks().forEach(function (t) { t.stop(); }); shootStream = null; }
    $('stVideo').hidden = true;
    $('stShotBtn').disabled = true;
    $('stCamBtn').textContent = 'Kamerani yoqish';
  }

  $('stCamBtn').addEventListener('click', function () {
    if (shootStream) { stopShootCam(); return; }

    navigator.mediaDevices.getUserMedia({ video: { facingMode: 'user' }, audio: false })
      .then(function (stream) {
        shootStream = stream;
        var v = $('stVideo');
        v.hidden = false;
        $('stPreview').hidden = true;
        $('shootEmpty').hidden = true;
        v.srcObject = stream;
        return v.play();
      })
      .then(function () {
        $('stShotBtn').disabled = false;
        $('stCamBtn').textContent = 'Kamerani o‘chirish';
        setShootStatus('Yuzingizni kadrga to‘g‘rilab, “Surat olish”ni bosing.');
      })
      .catch(function (e) { toast('Kamera ochilmadi: ' + e.message, 'err'); });
  });

  $('stShotBtn').addEventListener('click', function () {
    var v = $('stVideo');
    var c = document.createElement('canvas');
    c.width = v.videoWidth; c.height = v.videoHeight;
    c.getContext('2d').drawImage(v, 0, 0);
    processFaceImage(c);
  });

  $('stFile').addEventListener('change', function (e) {
    var f = e.target.files && e.target.files[0];
    if (!f) return;
    var img = new Image();
    img.onload = function () {
      var c = document.createElement('canvas');
      c.width = img.naturalWidth; c.height = img.naturalHeight;
      c.getContext('2d').drawImage(img, 0, 0);
      processFaceImage(c);
      URL.revokeObjectURL(img.src);
    };
    img.src = URL.createObjectURL(f);
  });

  /* Suratdan yuzni topib, deskriptor va kichik rasm tayyorlaydi */
  function processFaceImage(canvas) {
    setShootStatus('Yuz qidirilmoqda…');

    loadModels().then(function () {
      return faceapi.detectSingleFace(canvas, detectorOptions())
        .withFaceLandmarks()
        .withFaceDescriptor();
    }).then(function (res) {
      if (!res) {
        setShootStatus('Yuz topilmadi. Yorug‘roq va yaqinroq surat oling.', 'err');
        pending = null;
        return;
      }

      /* Yuz atrofidan kvadrat kesib, kichik surat yasaymiz */
      var b = res.detection.box;
      var pad = b.width * 0.45;
      var size = Math.max(b.width, b.height) + pad * 2;
      var sx = Math.max(0, b.x + b.width / 2 - size / 2);
      var sy = Math.max(0, b.y + b.height / 2 - size / 2);
      size = Math.min(size, canvas.width - sx, canvas.height - sy);

      var out = document.createElement('canvas');
      out.width = out.height = 220;
      out.getContext('2d').drawImage(canvas, sx, sy, size, size, 0, 0, 220, 220);

      var dataUrl = out.toDataURL('image/jpeg', 0.75);

      pending = { photo: dataUrl, descriptor: Array.from(res.descriptor) };

      var prev = $('stPreview');
      prev.src = dataUrl;
      prev.hidden = false;
      $('stVideo').hidden = true;
      $('shootEmpty').hidden = true;
      stopShootCam();

      setShootStatus('Yuz aniqlandi — saqlashga tayyor.', 'ok');
    }).catch(function (e) {
      setShootStatus('Xatolik: ' + e.message, 'err');
    });
  }

  $('stSave').addEventListener('click', function () {
    var name = $('stName').value.trim();
    var group = $('stGroup').value.trim();

    if (name.length < 3) { toast('Ism va familiyani to‘liq yozing.', 'err'); return; }
    if (!group) { toast('Guruh nomini yozing.', 'err'); return; }
    if (!$('stConsent').checked) { toast('Ota-onaning roziligini tasdiqlang.', 'err'); return; }
    if (!pending) { toast('Avval surat oling — yuzsiz kamera taniy olmaydi.', 'err'); return; }

    var btn = $('stSave');
    btn.disabled = true; btn.textContent = 'Saqlanmoqda…';

    post({
      action: 'addStudent',
      name: name,
      group: group,
      phone: $('stPhone').value.trim(),
      note: $('stNote').value.trim(),
      photo: pending.photo,
      descriptor: pending.descriptor,
      consent: true
    }).then(function () {
      toast('O‘quvchi qo‘shildi', 'ok');
      $('stName').value = ''; $('stPhone').value = ''; $('stNote').value = '';
      $('stConsent').checked = false;
      $('stPreview').hidden = true; $('shootEmpty').hidden = false;
      pending = null;
      setShootStatus('Yuz aniq ko‘rinadigan surat tanlang.');
      return loadStudents();
    }).catch(function (e) {
      toast('Saqlanmadi: ' + e.message, 'err');
    }).then(function () {
      btn.disabled = false; btn.textContent = 'O‘quvchini saqlash';
    });
  });

  /* ---------------- O'quvchilar ro'yxati ---------------- */

  function renderStudents() {
    var q = $('stSearch').value.trim().toLowerCase();
    var box = $('students');
    var list = students.filter(function (s) {
      return !q || (s.name + ' ' + s.group).toLowerCase().indexOf(q) > -1;
    });

    $('stCount').textContent = students.length;
    box.innerHTML = '';

    if (!list.length) {
      box.innerHTML = '<div class="roster__empty">O‘quvchi topilmadi.</div>';
      return;
    }

    list.forEach(function (s) {
      var d = document.createElement('div');
      d.className = 'student';

      var ava = s.photo
        ? '<img class="student__ava" src="' + esc(s.photo) + '" alt="">'
        : '<span class="student__ava">' + esc(initials(s.name)) + '</span>';

      var faceTag = (s.descriptor && s.descriptor.length)
        ? '<span class="student__face yes">kamera taniydi</span>'
        : '<span class="student__face no">surat yo‘q</span>';

      d.innerHTML = ava +
        '<div class="student__info"><b>' + esc(s.name) + '</b>' +
        '<span>' + esc(s.group) + '</span>' +
        (s.phone ? '<span>' + esc(s.phone) + '</span>' : '') +
        faceTag + '</div>';

      var del = document.createElement('button');
      del.type = 'button';
      del.className = 'btn btn--danger btn--sm';
      del.textContent = '×';
      del.addEventListener('click', function () {
        if (!confirm(s.name + ' ro‘yxatdan o‘chiriladi. Davom etamizmi?')) return;
        post({ action: 'deleteStudent', id: s.id })
          .then(function () { toast('O‘chirildi', 'ok'); return loadStudents(); })
          .catch(function (e) { toast('O‘chirilmadi: ' + e.message, 'err'); });
      });
      d.appendChild(del);

      box.appendChild(d);
    });
  }

  $('stSearch').addEventListener('input', renderStudents);

  function loadStudents() {
    return get({ action: 'students' }).then(function (list) {
      students = (list || []).map(function (s) {
        if (typeof s.descriptor === 'string' && s.descriptor) {
          try { s.descriptor = JSON.parse(s.descriptor); } catch (e) { s.descriptor = null; }
        }
        if (Array.isArray(s.descriptor)) s.descriptor = new Float32Array(s.descriptor);
        return s;
      });
      fillGroupSelects();
      renderStudents();
      renderRoster();
      $('status').textContent = students.length + ' ta o‘quvchi';
    });
  }

  /* ---------------- Hisobot ---------------- */

  $('repLoad').addEventListener('click', function () {
    var out = $('reportOut');
    out.innerHTML = '<div class="roster__empty">Yuklanmoqda…</div>';

    var group = $('repGroup').value;
    var date = $('repDate').value;

    get({ action: 'attendance', date: date }).then(function (rows) {
      var present = {};
      (rows || []).forEach(function (r) { if (r.status === 'keldi') present[r.id] = r; });

      var list = students.filter(function (s) { return !group || s.group === group; });
      if (!list.length) {
        out.innerHTML = '<div class="roster__empty">Bu guruhda o‘quvchi yo‘q.</div>';
        return;
      }

      var came = list.filter(function (s) { return present[s.id]; }).length;

      var html = '<div class="report-sum">' +
        '<div><b>' + list.length + '</b><span>jami</span></div>' +
        '<div class="ok"><b>' + came + '</b><span>keldi</span></div>' +
        '<div class="no"><b>' + (list.length - came) + '</b><span>kelmadi</span></div>' +
        '</div>';

      html += '<table class="leads-table"><thead><tr>' +
        '<th>O‘quvchi</th><th>Guruh</th><th>Holat</th><th>Vaqt</th><th>Usul</th>' +
        '</tr></thead><tbody>';

      list.forEach(function (s) {
        var p = present[s.id];
        html += '<tr>' +
          '<td>' + esc(s.name) + '</td>' +
          '<td>' + esc(s.group) + '</td>' +
          '<td>' + (p ? '<span class="student__face yes">keldi</span>'
                      : '<span class="student__face no">kelmadi</span>') + '</td>' +
          '<td>' + esc(p ? p.time : '—') + '</td>' +
          '<td>' + esc(p ? p.method : '—') + '</td>' +
        '</tr>';
      });

      html += '</tbody></table>';
      out.innerHTML = html;
    }).catch(function (e) {
      out.innerHTML = '<div class="roster__empty">Yuklab bo‘lmadi: ' + esc(e.message) + '</div>';
    });
  });

  /* ---------------- Kirish ---------------- */

  function showApp() { $('login').hidden = true; $('app').hidden = false; }

  function showLogin(msg) {
    $('login').hidden = false;
    $('app').hidden = true;
    var e = $('loginError');
    if (msg) { e.textContent = msg; e.hidden = false; } else { e.hidden = true; }
  }

  function enter() {
    $('camDate').value = todayStr();
    $('repDate').value = todayStr();
    return loadStudents().then(loadPresent).then(showApp);
  }

  $('loginForm').addEventListener('submit', function (e) {
    e.preventDefault();
    cfg.url = $('url').value.trim();
    cfg.key = $('pin').value;

    var btn = $('loginForm').querySelector('button[type="submit"]');
    btn.disabled = true; btn.textContent = 'Tekshirilmoqda…';

    enter().then(function () {
      try { localStorage.setItem('registon-davomat', JSON.stringify(cfg)); } catch (err) {}
    }).catch(function (err) {
      showLogin(err.message === 'Failed to fetch'
        ? 'Havolaga ulanib bo‘lmadi. Apps Script “Anyone” ruxsati bilan joylanganini tekshiring.'
        : err.message);
    }).then(function () {
      btn.disabled = false; btn.textContent = 'Kirish';
    });
  });

  $('logoutBtn').addEventListener('click', function () {
    stopCamera(); stopShootCam();
    try { localStorage.removeItem('registon-davomat'); } catch (e) {}
    location.reload();
  });

  $('tabs').addEventListener('click', function (e) {
    var btn = e.target.closest('.tab');
    if (!btn) return;
    if (btn.dataset.tab !== 'camera') stopCamera();
    if (btn.dataset.tab !== 'students') stopShootCam();

    document.querySelectorAll('.tab').forEach(function (b) { b.classList.toggle('is-active', b === btn); });
    document.querySelectorAll('.pane').forEach(function (p) {
      p.classList.toggle('is-active', p.id === 'pane-' + btn.dataset.tab);
    });
  });

  window.addEventListener('beforeunload', function () { stopCamera(); stopShootCam(); });

  /* Saqlangan sozlama bilan avtomatik kirish */
  try {
    var raw = localStorage.getItem('registon-davomat');
    if (raw) {
      var saved = JSON.parse(raw);
      if (saved.url && saved.key) {
        cfg = saved;
        $('url').value = saved.url;
        enter().catch(function () { showLogin(''); });
      }
    }
  } catch (e) {}

})();
