# Registon Jizzax — o‘quv markazi vebsayti

Jizzax shahridagi **Registon** o‘quv markazi uchun bir sahifali (one-page) veb-sayt.
Hero qismida **Three.js** yordamida yaratilgan haqiqiy 3D sahna bor: markaz logotipi
hajmli shaklda, atrofida aylanuvchi halqalar, suzuvchi geometrik figuralar va
“qirovli” qor zarralari — barchasi logotipdagi apelsin + oq uslubda.

Yo‘nalishlar: **ingliz tili, matematika, nemis tili, ona tili**.

Sayt **uch tilda**: o‘zbek, rus va ingliz. Til brauzer sozlamasidan avtomatik
aniqlanadi va tanlov `localStorage`da saqlanadi.

**Bo‘limlar:** hero (3D) · kurslar · narxlar · dars jadvali · biz haqimizda ·
afzalliklar · ustozlar · galereya · o‘quvchilar fikri · FAQ · aloqa + xarita.

Saytda **admin panel** bor (`/admin.html`): narx, jadval, ustozlar, aloqa
ma’lumotlari va galereyani kod bilan ishlamasdan tahrirlash mumkin.

Alohida **davomat tizimi** ham bor (`/davomat.html`): o‘quvchi kameraga
qaraganda tizim uni tanib, “keldi” deb belgilaydi.

---

## Tez ishga tushirish

Sayt ES-modullardan foydalanadi, shuning uchun faylni to‘g‘ridan-to‘g‘ri
`file://` orqali ochish ishlamaydi — kichik lokal server kerak:

```bash
# Python bilan
python3 -m http.server 8123
# yoki Node bilan
npx serve .
```

So‘ng brauzerda: <http://localhost:8123>

## Loyiha tuzilishi

```
├── index.html                     # saytning o‘zi
├── admin.html                     # ADMIN PANEL
├── davomat.html                   # DAVOMAT (yuzni tanish)
├── content.json                   # sayt ma'lumotlari (panel shu faylni tahrirlaydi)
├── docs/apps-script.gs            # arizalar + davomat uchun Google Apps Script kodi
└── assets/
    ├── css/style.css              # sayt dizayni
    ├── css/admin.css              # admin panel dizayni
    ├── css/davomat.css            # davomat sahifasi dizayni
    ├── js/davomat.js              # davomat mantiqi + yuzni tanish
    ├── models/                    # yuzni tanish modellari (~7 MB)
    ├── vendor/face-api/           # face-api.js kutubxonasi
    ├── js/scene.js                # Three.js 3D hero sahnasi
    ├── js/i18n.js                 # uz / ru / en lug'ati — statik matnlar
    ├── js/content.js              # content.json'ni yuklab, bo‘limlarni to‘ldiradi
    ├── js/main.js                 # til, menyu, jadval filtri, galereya, forma
    ├── js/admin.js                # admin panel mantiqi
    ├── img/favicon.svg            # logotip belgisi (SVG)
    ├── img/logo-original.jpg      # asl logotip rasmi
    ├── img/gallery/               # galereya suratlari
    └── vendor/three.module.min.js # Three.js r169 (loyiha ichida, CDN talab qilinmaydi)
```

### Matn qayerda saqlanadi

| Turi | Fayl | Qanday o‘zgartiriladi |
|---|---|---|
| Narx, jadval, ustozlar, aloqa, galereya, statistika | `content.json` | **Admin panel orqali** |
| Sarlavhalar, tugmalar, FAQ, kurs tavsiflari | `assets/js/i18n.js` | Kodni qo‘lda tahrirlash |

Tashqi kutubxona, shrift yoki CDN’ga bog‘liqlik **yo‘q** — sayt internetsiz ham
to‘liq ishlaydi va istalgan statik hostingga qo‘yiladi.

## Nimalarni o‘zgartirish kerak (muhim)

Quyidagi ma’lumotlar **namuna** sifatida yozilgan, ularni haqiqiysi bilan almashtiring:

| Nima | Qayerda |
|---|---|
| Telefon raqam (`+998 (00) 000-00-00`) | `index.html` — `#aloqa` bo‘limi va footer |
| Manzil (`Sharof Rashidov ko‘chasi, 1-uy`) | `index.html` — `#aloqa` |
| Telegram havolasi (`https://t.me/`) | `index.html` — `#aloqa` va footer |
| Ustozlar ismi, tajribasi, bosh harflari (`data-initials`) | `index.html` — `#ustozlar` |
| Statistika: 1200+ o‘quvchi, 25+ ustoz, 8 yil, 95% | `index.html` — `.hero__stats` (`data-to` atributi) |
| O‘quvchilar fikrlari | `index.html` — `#natijalar` |
| Kurs davomiyligi va guruh hajmi | `index.html` — `#kurslar`, `.course__meta` |
| **Narxlar** (450 000 / 600 000 / 400 000 / 350 000) va chegirmalar | `index.html` — `#narxlar` |
| **Dars jadvali**: guruhlar, kunlar, vaqt, bo‘sh joy | `index.html` — `#jadval` |
| Xarita joylashuvi (hozir umumiy “Jizzax”) | `index.html` — `.map` bo‘limidagi `iframe src` va havola |

### Matnni tarjimasi bilan birga o‘zgartirish

Sahifadagi deyarli barcha matn `assets/js/i18n.js` faylidagi lug‘atdan olinadi.
Masalan telefon yonidagi “Manzil” so‘zini o‘zgartirmoqchi bo‘lsangiz, HTML’ni emas,
lug‘atdagi `contact.addrV` kalitini uchala tilda tahrirlaysiz:

```js
uz: { "contact.addrV": "Jizzax shahri, ... ko‘chasi, 12-uy" },
ru: { "contact.addrV": "г. Джизак, ул. ..., 12" },
en: { "contact.addrV": "Jizzax, ... street 12" }
```

HTML’dagi matn faqat zaxira (JavaScript o‘chirilgan holat) uchun qoladi.

### Galereyaga surat qo‘shish

1. Suratlarni `assets/img/gallery/` papkasiga soling (masalan `1.jpg`)
2. `index.html` dagi galereya elementini shunday o‘zgartiring:

```html
<figure class="gallery__item" data-full="assets/img/gallery/1.jpg">
  <img src="assets/img/gallery/1.jpg" alt="Ingliz tili darsi">
  <figcaption data-i18n="gal.1">Ingliz tili darsi</figcaption>
</figure>
```

`data-full` qo‘shilgan surat bosilganda kattalashib ochiladi (lightbox).
Surat qo‘shilmagan elementlar shunchaki rangli plashka bo‘lib turadi.

### Dars jadvalini yangilash

`#jadval` bo‘limidagi `<tr>` qatorlari. Har bir qatorda:
`data-course="en|math|de|uz"` (filtr uchun) va bo‘sh joy uchun
`seats--free` (yashil), `seats--low` (sariq), `seats--none` (qizil, “To‘lgan”).

### Saytni faqat o‘zbek tilida ochish

`assets/js/main.js` ichidagi `detectLang()` funksiyasining birinchi qatoriga
`return 'uz';` yozsangiz, sayt doim o‘zbek tilida ochiladi (foydalanuvchi
baribir qo‘lda almashtira oladi).

## Admin panel

Manzil: **`<sayt>/admin.html`** (masalan `mrxcaly.github.io/Romchi/admin.html`).

Panel serversiz ishlaydi: o‘zgarishlar to‘g‘ridan-to‘g‘ri GitHub’dagi
`content.json` fayliga yoziladi, sayt esa har ochilganda shu fayldan
ma’lumot oladi. Saqlaganingizdan 1–2 daqiqa keyin sayt yangilanadi.

### Kirish uchun token olish

Panelga kirish paroli — GitHub tokeni. U faqat sizning brauzeringizda saqlanadi.

1. <https://github.com/settings/personal-access-tokens/new>
2. **Repository access** → *Only select repositories* → `Romchi`
3. **Permissions** → *Repository permissions* → **Contents: Read and write**
4. **Generate token** → chiqqan matnni nusxalab panelga kiriting

Token yo‘qolsa yoki begona qo‘lga tushsa — o‘sha sahifadan **Revoke** qiling
va yangisini yarating.

> `admin.html` sahifasini hamma ocha oladi (sayt ochiq), lekin **tokensiz
> hech narsa qilib bo‘lmaydi**. Himoya — tokenning o‘zi.

### Panelda nima bor

| Bo‘lim | Nima qilinadi |
|---|---|
| **Aloqa** | Telefon, Telegram, manzil, ish vaqti, xarita nuqtasi |
| **Statistika** | Bosh sahifadagi 4 ta raqam |
| **Narxlar** | Tariflar, bandlar, chegirmalar |
| **Dars jadvali** | Guruh qo‘shish/o‘chirish, vaqt, ustoz, bo‘sh joy |
| **Ustozlar** | Ism, yo‘nalish, qisqacha ma’lumot |
| **Galereya** | Kompyuterdan surat yuklash, izoh yozish |
| **Arizalar** | Saytdan kelgan arizalar ro‘yxati |
| **Sozlamalar** | Arizalar havolasi |

Har bir matn **uch tilda** kiritiladi (UZ / RU / EN maydonlari yonma-yon turadi).

## Arizalarni qabul qilish (bepul)

Arizalar Google Sheets jadvaliga tushadi va istasangiz Telegram’ga xabar keladi.
Server yoki to‘lov kerak emas.

1. <https://sheets.new> — yangi jadval yarating
2. **Kengaytmalar → Apps Script**
3. Kodni o‘chirib, `docs/apps-script.gs` faylidagi kodni qo‘ying
4. `SECRET` ni o‘zingizning maxfiy so‘zingizga almashtiring
5. Telegram xabari kerak bo‘lsa `TELEGRAM_TOKEN` va `TELEGRAM_CHAT_ID` ni to‘ldiring
6. **Deploy → New deployment → Web app**: *Execute as* = **Me**, *Who has access* = **Anyone**
7. Chiqqan **Web app URL** ni admin paneldagi **Sozlamalar → Arizalar havolasi** ga qo‘ying va saqlang

Shundan keyin **Arizalar** bo‘limida maxfiy so‘zni kiritib ro‘yxatni ko‘rasiz.

> Bot tokeni Apps Script ichida qoladi — saytda ko‘rinmaydi, shuning uchun xavfsiz.

## Davomat tizimi (yuzni tanish)

Manzil: **`<sayt>/davomat.html`**

O‘quvchi kameraga qaraydi — tizim uni tanib, o‘sha kun uchun **“keldi”**
deb belgilaydi. Ustozlar bittalab tekshirib chiqmaydi.

### Ma’lumotlar qayerda saqlanadi

| Nima | Qayerda | Kim ko‘radi |
|---|---|---|
| O‘quvchi ismi, surati, yuz belgilari, davomat | **Yopiq Google Sheets** jadvalingiz | Faqat siz va maxfiy kalitni bilganlar |
| Sayt matnlari, narxlar, jadval | `content.json` (GitHub) | Hamma |

**O‘quvchilarning surati va ismi GitHub’ga hech qachon yozilmaydi.**
Repozitoriya ochiq bo‘lgani uchun bu qat’iy qoida — kodga o‘quvchi
ma’lumotini qo‘lda qo‘shmang.

Yuzni tanish **brauzerning o‘zida** bajariladi: surat hech qanday
uchinchi tomon xizmatiga yuborilmaydi. Jadvalda suratning kichik nusxasi
va 128 ta raqamdan iborat “yuz belgisi” saqlanadi.

### Ishga tushirish

1. Yuqoridagi Apps Script’ni o‘rnating (u ham arizalar, ham davomat uchun ishlaydi).
   Kodni yangilagan bo‘lsangiz: **Deploy → Manage deployments → Edit → Deploy**
2. `davomat.html` sahifasini oching
3. **Tizim havolasi** — Apps Script Web app URL, **Maxfiy kalit** — koddagi `SECRET`
4. **O‘quvchilar** bo‘limidan har bir o‘quvchini qo‘shing:
   ism, guruh, ota-ona telefoni va surat (kameradan yoki fayldan)
5. Har kuni **Kamera** bo‘limini ochib, guruhni tanlab, kamerani yoqing

### Nimalarga e’tibor berish kerak

- **Kamera faqat HTTPS’da ishlaydi.** GitHub Pages HTTPS beradi, muammo yo‘q.
  Kompyuterda sinash uchun `http://localhost` ham yaraydi.
- **Birinchi ochilishda ~7 MB model yuklanadi.** Keyin brauzer keshidan olinadi.
- **Surat sifati muhim.** Yorug‘ joyda, yuz to‘liq ko‘rinadigan holda oling.
  Yuz topilmasa tizim ogohlantiradi va saqlashga ruxsat bermaydi.
- **Kamera xato qilishi mumkin** — bir xil qiyofadagi bolalar, ko‘zoynak,
  niqob, qorong‘i xona. Shuning uchun **qo‘lda belgilash** har doim ochiq
  turadi: guruh ro‘yxatidagi ismni bosish kifoya.
- **Rozilik.** Bola suratini va yuz belgilarini saqlash uchun ota-onadan
  rozilik olish shart — tizim buni tasdiqlamaguningizcha saqlamaydi.
  Yozma rozilik varaqasini ham yig‘ib borishni tavsiya qilaman.
- Aniqlikni sozlash: `assets/js/davomat.js` dagi `MATCH_THRESHOLD`
  (hozir `0.45`). Kichraytirilsa qattiqroq tekshiradi (kamroq xato tanish,
  ko‘proq “tanimadi”), kattalashtirilsa aksincha.

### Davomat sahifasi bo‘limlari

| Bo‘lim | Nima qilinadi |
|---|---|
| **Kamera** | Guruh + sana tanlanadi, kamera yoqiladi, tanilganlar avtomatik belgilanadi. Pastda guruh ro‘yxati — qo‘lda ham belgilash mumkin |
| **O‘quvchilar** | Yangi o‘quvchi qo‘shish (ism, guruh, telefon, surat), qidirish, o‘chirish |
| **Hisobot** | Sana va guruh bo‘yicha: nechta keldi, nechta kelmadi, kim qachon va qaysi usulda belgilangan |

## Ariza formasini qo‘lda ulash (ixtiyoriy)

Yuqoridagi Apps Script usuli o‘rniga boshqa xizmatdan foydalanmoqchi bo‘lsangiz,
`content.json` dagi `form.endpoint` ga o‘z manzilingizni yozing — forma
o‘sha manzilga JSON yuboradi:
`{ name, phone, course, note, lang, page }`.

To‘g‘ridan-to‘g‘ri Telegram’ga yuborish ham mumkin, lekin bunda bot tokeni
sayt kodida ochiq qoladi:

```js
await fetch('https://api.telegram.org/bot<TOKEN>/sendMessage', {
  method: 'POST',
  headers: { 'Content-Type': 'application/json' },
  body: JSON.stringify({
    chat_id: '<CHAT_ID>',
    text: 'Yangi ariza:\nIsm: ' + name.value + '\nTel: ' + phone.value +
          '\nKurs: ' + course.value
  })
});
```

> Diqqat: bot tokeni brauzer kodida ochiq qoladi. Xavfsizroq variant — arizani
> o‘z serveringizdagi kichik endpoint’ga (yoki Google Forms / Formspree kabi
> xizmatga) yuborish, token esa server tomonida saqlanishi.

## Xarita

Xarita Google Maps embed orqali ishlaydi va **internet talab qiladi**.
Aniq joylashuvni ko‘rsatish uchun `index.html` dagi iframe manzilidagi
`q=Jizzax%2C%20Uzbekistan` qismini o‘z manzilingiz yoki koordinatangiz bilan
almashtiring, masalan: `q=40.1158,67.8422`.

## GitHub Pages’ga joylash

1. Repozitoriya sozlamalarida: **Settings → Pages**
2. **Source**: `Deploy from a branch`
3. **Branch**: kerakli branch va `/ (root)` papkasi → **Save**

Sayt statik bo‘lgani uchun qo‘shimcha build qadamlari kerak emas.

## Texnik jihatlar

- **3D sahna**: logotip SVG konturidan `ExtrudeGeometry` orqali hajmli model quriladi;
  `MeshPhysicalMaterial` (clearcoat + sheen) qirovli oq effektni beradi.
- **Ish unumdorligi**: hero ekrandan chiqsa yoki tab faol bo‘lmasa render to‘xtaydi;
  `devicePixelRatio` 2 bilan cheklangan; mobil qurilmada sahna soddalashtiriladi.
- **Qulaylik (a11y)**: semantik teglar, `skip-link`, ko‘rinadigan fokus, `aria`
  atributlari, `prefers-reduced-motion` qo‘llab-quvvatlanadi.
- **WebGL bo‘lmasa**: sahna yuklanmaydi, o‘rniga CSS gradient fon qoladi — sayt buzilmaydi.
- **Moslashuvchanlik**: 390px kenglikdagi telefondan katta monitorgacha sinovdan o‘tgan.

---

Three.js — MIT litsenziyasi ostida (`assets/vendor/THREE-LICENSE.txt`).
face-api.js — MIT litsenziyasi ostida (`assets/vendor/face-api/FACE-API-LICENSE.txt`).
