/* =========================================================
   Hero uchun 3D sahna (Three.js)
   - Markaz logotipi 3D hajmda (ExtrudeGeometry)
   - "Muzli" qor zarralari
   - Sichqoncha / qurilma harakatiga javob beruvchi parallaks
   ========================================================= */

import * as THREE from 'three';

const canvas = document.getElementById('heroCanvas');
const hero   = document.getElementById('hero');

const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

/* WebGL mavjudligini tekshirish — bo'lmasa CSS gradient fon qoladi */
function webglOk() {
  try {
    const c = document.createElement('canvas');
    return !!(window.WebGLRenderingContext && (c.getContext('webgl') || c.getContext('experimental-webgl')));
  } catch { return false; }
}

if (canvas && webglOk()) init();

function init() {

  /* ---------- Renderer / sahna / kamera ---------- */
  const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: true, powerPreference: 'high-performance' });
  renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
  renderer.setSize(hero.clientWidth, hero.clientHeight, false);

  const scene  = new THREE.Scene();
  const camera = new THREE.PerspectiveCamera(45, hero.clientWidth / hero.clientHeight, 0.1, 100);
  camera.position.set(0, 0, 9);

  /* ---------- Yoritish ---------- */
  scene.add(new THREE.AmbientLight(0xffffff, 1.15));

  const key = new THREE.DirectionalLight(0xffffff, 2.2);
  key.position.set(4, 6, 7);
  scene.add(key);

  const warm = new THREE.PointLight(0xffb083, 3.2, 40);
  warm.position.set(-6, -2, 5);
  scene.add(warm);

  const rim = new THREE.PointLight(0xfff2e8, 2.4, 40);
  rim.position.set(5, -4, -6);
  scene.add(rim);

  /* ---------- Logotip geometriyasi ----------
     Koordinatalar logotip SVG'sidan olindi (100x100 viewBox),
     markazlashtirilib, 3D fazoga o'tkazildi.                     */
  const S = 0.032, CX = 50, CY = 60;
  const px = x => (x - CX) * S;
  const py = y => (CY - y) * S;

  function wingShape(mirror) {
    const m = mirror ? -1 : 1;
    const X = x => px(50 + m * (x - 50));
    const s = new THREE.Shape();
    s.moveTo(X(50), py(64));
    s.bezierCurveTo(X(44), py(44), X(28), py(28), X(10), py(30));
    s.bezierCurveTo(X(12), py(48), X(26), py(60), X(50), py(64));
    s.closePath();
    return s;
  }

  function barShape() {
    const x0 = px(8), x1 = px(92), y0 = py(92), y1 = py(74), r = 7 * S;
    const s = new THREE.Shape();
    s.moveTo(x0 + r, y0);
    s.lineTo(x1 - r, y0);
    s.quadraticCurveTo(x1, y0, x1, y0 + r);
    s.lineTo(x1, y1 - r);
    s.quadraticCurveTo(x1, y1, x1 - r, y1);
    s.lineTo(x0 + r, y1);
    s.quadraticCurveTo(x0, y1, x0, y1 - r);
    s.lineTo(x0, y0 + r);
    s.quadraticCurveTo(x0, y0, x0 + r, y0);
    return s;
  }

  const extrude = {
    depth: 0.34, curveSegments: 26,
    bevelEnabled: true, bevelThickness: 0.09, bevelSize: 0.07, bevelSegments: 5
  };

  /* "Muzli oq" material — logotipdagi qirov effektiga yaqin */
  const frost = new THREE.MeshPhysicalMaterial({
    color: 0xffffff,
    roughness: 0.42,
    metalness: 0.0,
    clearcoat: 0.75,
    clearcoatRoughness: 0.35,
    sheen: 1.0,
    sheenColor: new THREE.Color(0xffd9c4),
    emissive: new THREE.Color(0xffe6d8),
    emissiveIntensity: 0.12
  });

  const logo = new THREE.Group();

  const leftWing  = new THREE.Mesh(new THREE.ExtrudeGeometry(wingShape(false), extrude), frost);
  const rightWing = new THREE.Mesh(new THREE.ExtrudeGeometry(wingShape(true),  extrude), frost);
  const bar       = new THREE.Mesh(new THREE.ExtrudeGeometry(barShape(),        extrude), frost);

  logo.add(leftWing, rightWing, bar);
  logo.scale.setScalar(1.85);
  scene.add(logo);

  /* ---------- Logotip atrofidagi halqa ---------- */
  const ring = new THREE.Mesh(
    new THREE.TorusGeometry(2.45, 0.035, 12, 140),
    new THREE.MeshBasicMaterial({ color: 0xffffff, transparent: true, opacity: 0.35 })
  );
  ring.rotation.x = Math.PI * 0.42;
  scene.add(ring);

  const ring2 = new THREE.Mesh(
    new THREE.TorusGeometry(3.1, 0.02, 12, 140),
    new THREE.MeshBasicMaterial({ color: 0xffffff, transparent: true, opacity: 0.2 })
  );
  ring2.rotation.set(Math.PI * 0.58, 0.3, 0);
  scene.add(ring2);

  /* ---------- Suzuvchi geometrik shakllar ---------- */
  const shapeMat = new THREE.MeshPhysicalMaterial({
    color: 0xffffff, roughness: 0.5, transparent: true, opacity: 0.5,
    clearcoat: 0.6, sheen: 0.8
  });

  const floaters = [];
  const geos = [
    new THREE.IcosahedronGeometry(0.34, 0),
    new THREE.TorusKnotGeometry(0.24, 0.085, 90, 14),
    new THREE.OctahedronGeometry(0.32, 0),
    new THREE.BoxGeometry(0.42, 0.42, 0.42),
    new THREE.DodecahedronGeometry(0.3, 0)
  ];
  for (let i = 0; i < 9; i++) {
    const mesh = new THREE.Mesh(geos[i % geos.length], shapeMat);
    const a = (i / 9) * Math.PI * 2;
    mesh.position.set(Math.cos(a) * (2.9 + Math.random()), Math.sin(a) * (2.1 + Math.random()), -1.5 + Math.random() * 3);
    mesh.userData = {
      spin: 0.15 + Math.random() * 0.4,
      float: 0.2 + Math.random() * 0.35,
      phase: Math.random() * Math.PI * 2,
      baseY: mesh.position.y
    };
    floaters.push(mesh);
    scene.add(mesh);
  }

  /* ---------- Qor zarralari ---------- */
  function flakeTexture() {
    const c = document.createElement('canvas');
    c.width = c.height = 64;
    const g = c.getContext('2d');
    const grad = g.createRadialGradient(32, 32, 0, 32, 32, 32);
    grad.addColorStop(0,    'rgba(255,255,255,1)');
    grad.addColorStop(0.35, 'rgba(255,255,255,0.85)');
    grad.addColorStop(1,    'rgba(255,255,255,0)');
    g.fillStyle = grad;
    g.fillRect(0, 0, 64, 64);
    return new THREE.CanvasTexture(c);
  }

  const SNOW = 1100;
  const RX = 22, RY = 16, RZ = 14;
  const snowPos   = new Float32Array(SNOW * 3);
  const snowSize  = new Float32Array(SNOW);
  const snowSpeed = new Float32Array(SNOW);
  const snowDrift = new Float32Array(SNOW);

  for (let i = 0; i < SNOW; i++) {
    snowPos[i * 3]     = (Math.random() - 0.5) * RX;
    snowPos[i * 3 + 1] = (Math.random() - 0.5) * RY;
    snowPos[i * 3 + 2] = (Math.random() - 0.5) * RZ - 2;
    snowSize[i]  = 0.04 + Math.random() * 0.14;
    snowSpeed[i] = 0.25 + Math.random() * 0.9;
    snowDrift[i] = Math.random() * Math.PI * 2;
  }

  const snowGeo = new THREE.BufferGeometry();
  snowGeo.setAttribute('position', new THREE.BufferAttribute(snowPos, 3));
  snowGeo.setAttribute('size', new THREE.BufferAttribute(snowSize, 1));

  const snowMat = new THREE.PointsMaterial({
    map: flakeTexture(),
    color: 0xffffff,
    size: 0.13,
    sizeAttenuation: true,
    transparent: true,
    opacity: 0.9,
    depthWrite: false,
    blending: THREE.NormalBlending
  });

  const snow = new THREE.Points(snowGeo, snowMat);
  scene.add(snow);

  /* ---------- Kursor / gyroskop parallaksi ---------- */
  const pointer = { x: 0, y: 0, tx: 0, ty: 0 };

  window.addEventListener('pointermove', e => {
    pointer.tx = (e.clientX / window.innerWidth) * 2 - 1;
    pointer.ty = (e.clientY / window.innerHeight) * 2 - 1;
  }, { passive: true });

  window.addEventListener('deviceorientation', e => {
    if (e.gamma == null || e.beta == null) return;
    pointer.tx = Math.max(-1, Math.min(1, e.gamma / 40));
    pointer.ty = Math.max(-1, Math.min(1, (e.beta - 45) / 40));
  }, { passive: true });

  /* ---------- O'lcham va joylashuv ---------- */
  let mobile = false;

  function layout() {
    const w = hero.clientWidth, h = hero.clientHeight;
    renderer.setSize(w, h, false);
    camera.aspect = w / h;
    camera.updateProjectionMatrix();

    mobile = w < 900;

    if (mobile) {
      /* Kichik ekranda logotip matnga xalaqit bermasligi uchun
         yuqorida, kichik va shaffof "suv belgisi" sifatida turadi */
      logo.position.set(0.6, 2.5, -1.2);
      logo.scale.setScalar(0.85);
      ring.scale.setScalar(0.5);
      ring2.scale.setScalar(0.5);
      frost.transparent = true;
      frost.opacity = 0.42;
      snowMat.opacity = 0.55;
      shapeMat.opacity = 0.22;
    } else {
      const shift = camera.aspect > 1.7 ? 3.5 : 3.0;
      logo.position.set(shift, 0.45, 0);
      logo.scale.setScalar(1.5);
      ring.scale.setScalar(0.82);
      ring2.scale.setScalar(0.82);
      frost.transparent = false;
      frost.opacity = 1;
      snowMat.opacity = 0.9;
      shapeMat.opacity = 0.5;
    }
    frost.needsUpdate = true;
    ring.position.copy(logo.position);
    ring2.position.copy(logo.position);

    floaters.forEach((m, i) => {
      const a = (i / floaters.length) * Math.PI * 2;
      const r = mobile ? 1.6 : 2.7;
      m.position.x = logo.position.x + Math.cos(a) * r * (0.85 + (i % 3) * 0.12);
      m.userData.baseY = logo.position.y + Math.sin(a) * (r * 0.72);
      m.position.y = m.userData.baseY;
    });
  }

  layout();
  window.addEventListener('resize', debounce(layout, 150));

  /* ---------- Animatsiya sikli ---------- */
  const clock = new THREE.Clock();
  let running = true;
  let frame = 0;

  /* Hero ko'rinmayotganda yoki tab faol bo'lmaganda render to'xtaydi */
  if ('IntersectionObserver' in window) {
    new IntersectionObserver(entries => {
      running = entries[0].isIntersecting && !document.hidden;
      if (running) { clock.getDelta(); loop(); }
    }, { threshold: 0.01 }).observe(hero);
  }

  document.addEventListener('visibilitychange', () => {
    running = !document.hidden;
    if (running) { clock.getDelta(); loop(); }
  });

  function loop() {
    if (!running) { cancelAnimationFrame(frame); return; }
    frame = requestAnimationFrame(loop);

    const dt = Math.min(clock.getDelta(), 0.05);
    const t  = clock.elapsedTime;

    /* Parallaksni yumshoq kuzatish */
    pointer.x += (pointer.tx - pointer.x) * 0.05;
    pointer.y += (pointer.ty - pointer.y) * 0.05;

    logo.rotation.y = Math.sin(t * 0.35) * 0.42 + pointer.x * 0.45;
    logo.rotation.x = Math.sin(t * 0.27) * 0.14 - pointer.y * 0.28;
    logo.rotation.z = Math.sin(t * 0.22) * 0.05;
    logo.position.y += Math.sin(t * 0.9) * 0.0012;

    ring.rotation.z  += dt * 0.18;
    ring2.rotation.z -= dt * 0.12;
    ring.rotation.y   = pointer.x * 0.25;
    ring2.rotation.y  = pointer.x * 0.18;

    floaters.forEach(m => {
      m.rotation.x += dt * m.userData.spin;
      m.rotation.y += dt * m.userData.spin * 0.8;
      m.position.y = m.userData.baseY + Math.sin(t * m.userData.float + m.userData.phase) * 0.35;
    });

    /* Qor yog'ishi */
    const p = snowGeo.attributes.position.array;
    for (let i = 0; i < SNOW; i++) {
      const i3 = i * 3;
      p[i3 + 1] -= snowSpeed[i] * dt;
      p[i3]     += Math.sin(t * 0.6 + snowDrift[i]) * dt * 0.22;
      if (p[i3 + 1] < -RY / 2) {
        p[i3 + 1] = RY / 2;
        p[i3]     = (Math.random() - 0.5) * RX;
      }
    }
    snowGeo.attributes.position.needsUpdate = true;
    snow.rotation.y = pointer.x * 0.05;

    camera.position.x = pointer.x * 0.35;
    camera.position.y = -pointer.y * 0.25;
    camera.lookAt(0, 0, 0);

    renderer.render(scene, camera);
  }

  if (reducedMotion) {
    /* Harakat kamaytirilgan rejim: bitta statik kadr */
    logo.rotation.set(-0.08, -0.35, 0.03);
    renderer.render(scene, camera);
  } else {
    loop();
  }

  function debounce(fn, ms) {
    let id;
    return (...a) => { clearTimeout(id); id = setTimeout(() => fn(...a), ms); };
  }
}
