/* Escena 3D (three.js): cámara con dedo o ratón, luz con sombra, selección de piezas y foto para el informe. */
class Escena {
  constructor(div) {
    this.div = div; const T = THREE; let g;
    try { g = this.g = new T.WebGLRenderer({ antialias: true, preserveDrawingBuffer: true }); } catch (e) { div.innerHTML = '<p class="vacio" style="padding:20px">Este navegador no tiene activado el 3D (WebGL). Los cálculos funcionan igual en los paneles.</p>'; this.nulo = true; this.s = new T.Scene(); this.pz = new T.Group(); return; }
    g.setPixelRatio(Math.min(2, devicePixelRatio || 1)); g.shadowMap.enabled = true; g.shadowMap.type = T.PCFSoftShadowMap; div.append(g.domElement);
    const s = this.s = new T.Scene(); s.background = new T.Color(0x000000); s.fog = new T.Fog(0x000000, 120, 420);
    this.cam = new T.PerspectiveCamera(42, 1, .1, 1200); s.add(new T.HemisphereLight(0xcfefff, 0x101418, 1.5));
    const l = this.sol = new T.DirectionalLight(0xffffff, 2.2); l.castShadow = true; l.shadow.mapSize.set(2048, 2048); l.shadow.bias = -.0006; s.add(l, l.target);
    const piso = this.piso = new T.Mesh(new T.PlaneGeometry(900, 900), new T.MeshStandardMaterial({ color: 0x030405, roughness: 1 })); piso.rotation.x = -Math.PI / 2; piso.receiveShadow = true; piso.position.y = -.02; s.add(piso);
    this.malla = new T.GridHelper(300, 60, 0x12262e, 0x12262e); this.malla.position.y = -.01; s.add(this.malla);
    this.pz = new T.Group(); s.add(this.pz); this.o = new T.Vector3(); this.az = .75; this.el = .35; this.di = 40; this.ray = new T.Raycaster();
    const c = g.domElement, pt = new Map(); let mv = 0, d0 = 0, c0;
    c.addEventListener('pointerdown', e => { c.setPointerCapture(e.pointerId); pt.set(e.pointerId, [e.clientX, e.clientY]); mv = 0; d0 = 0; });
    c.addEventListener('pointermove', e => {
      const p = pt.get(e.pointerId); if (!p) return; const dx = e.clientX - p[0], dy = e.clientY - p[1]; mv += Math.abs(dx) + Math.abs(dy); pt.set(e.pointerId, [e.clientX, e.clientY]);
      if (pt.size === 1) { if (e.buttons === 2 || e.shiftKey) this.pan(dx, dy); else { this.az -= dx * .006; this.el = Math.max(-.05, Math.min(1.5, this.el + dy * .006)); } }
      else { const [a, b] = [...pt.values()], d = Math.hypot(a[0] - b[0], a[1] - b[1]), m = [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2]; if (d0) { this.di = Math.max(2, Math.min(400, this.di * d0 / d)); this.pan(m[0] - c0[0], m[1] - c0[1]); } d0 = d; c0 = m; }
      this.pinta();
    });
    const up = e => { if (pt.size === 1 && mv < 6 && e.type === 'pointerup') this.toca(e); pt.delete(e.pointerId); d0 = 0; }; c.addEventListener('pointerup', up); c.addEventListener('pointercancel', up);
    c.addEventListener('wheel', e => { e.preventDefault(); this.di = Math.max(2, Math.min(400, this.di * Math.exp(e.deltaY * .001))); this.pinta(); }, { passive: false }); c.addEventListener('contextmenu', e => e.preventDefault());
    this.ro = new ResizeObserver(() => this.mide()); this.ro.observe(div); this.mide();
  }
  pan(dx, dy) { const k = this.di * .0013, r = new THREE.Vector3().setFromMatrixColumn(this.cam.matrix, 0), u = new THREE.Vector3().setFromMatrixColumn(this.cam.matrix, 1); this.o.addScaledVector(r, -dx * k).addScaledVector(u, dy * k); }
  mide() { const w = this.div.clientWidth || 300, h = this.div.clientHeight || 300; this.g.setSize(w, h, false); this.cam.aspect = w / h; this.cam.updateProjectionMatrix(); this.pinta(); }
  encuadra(cx, cy, cz, r) { this.o.set(cx, cy, cz); const v = this.cam ? this.cam.fov * Math.PI / 360 : .4, a = this.cam ? this.cam.aspect : 1; this.di = Math.max(r / Math.sin(Math.atan(Math.tan(v) * a)), r / Math.sin(v) * .74); }
  sombra(r) { if (this.nulo) return; const l = this.sol, c = l.shadow.camera; l.position.set(this.o.x + r * .8, r * 1.8, this.o.z + r * .7); l.target.position.copy(this.o); c.left = c.bottom = -r * 1.3; c.right = c.top = r * 1.3; c.far = r * 5; c.updateProjectionMatrix(); }
  pinta() { if (this.nulo || this.pend) return; this.pend = requestAnimationFrame(() => { this.pend = 0; this.ya(); }); }
  ya() { if (this.nulo) return; const c = this.cam, e = Math.max(-.02, this.el); c.position.set(this.o.x + this.di * Math.cos(e) * Math.sin(this.az), Math.max(.3, this.o.y + this.di * Math.sin(e)), this.o.z + this.di * Math.cos(e) * Math.cos(this.az)); c.lookAt(this.o); this.antes && this.antes(); this.g.render(this.s, c); }
  toca(e) { if (!this.alTocar) return; const r = this.g.domElement.getBoundingClientRect(); this.ray.setFromCamera(new THREE.Vector2((e.clientX - r.left) / r.width * 2 - 1, 1 - (e.clientY - r.top) / r.height * 2), this.cam); const h = this.ray.intersectObjects(this.pz.children, true).find(h => { let o = h.object; while (o) { if (o.userData.id) return true; o = o.parent; } }); let o = h && h.object; while (o && !o.userData.id) o = o.parent; this.alTocar(o ? o.userData : null, h); }
  vacia() { this.pz.traverse(o => { if (o.geometry && !o.geometry.compartida) o.geometry.dispose(); if (o.material && !o.material.compartido) { o.material.map && o.material.map.dispose(); o.material.dispose(); } }); this.pz.clear(); }
  mat(c, o = {}) { return new THREE.MeshStandardMaterial({ color: c, roughness: .55, metalness: .35, ...o }); }
  caja(w, h, d, m, x, y, z, som = 1) { const q = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), m); q.position.set(x, y, z); q.castShadow = !!som; q.receiveShadow = !!som; this.pz.add(q); return q; }
  /* pieza alargada entre dos puntos con sección [ancho, alto]; up = dirección del alto */
  barra(a, b, w, h, m, up = [0, 1, 0]) { const A = new THREE.Vector3(...a), B = new THREE.Vector3(...b), z = B.clone().sub(A), L = z.length(); z.normalize(); let y = new THREE.Vector3(...up); const x = y.clone().cross(z).normalize(); y = z.clone().cross(x); const q = new THREE.Mesh(new THREE.BoxGeometry(w, h, L), m); q.matrixAutoUpdate = false; q.matrix.makeBasis(x, y, z).setPosition(A.add(B).multiplyScalar(.5)); q.castShadow = true; q.receiveShadow = true; this.pz.add(q); return q; }
  linea(p, c, op = 1) { const q = new THREE.Line(new THREE.BufferGeometry().setFromPoints(p.map(v => new THREE.Vector3(...v))), new THREE.LineBasicMaterial({ color: c, transparent: op < 1, opacity: op })); this.pz.add(q); return q; }
  flecha(a, b, c, r = .06) { const A = new THREE.Vector3(...a), B = new THREE.Vector3(...b), d = B.clone().sub(A), L = d.length(); if (L < 1e-3) return; d.normalize(); const m = new THREE.MeshBasicMaterial({ color: c }), q = new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0, 1, 0), d), k = Math.min(L * .4, r * 6), t = new THREE.Mesh(new THREE.CylinderGeometry(r, r, L - k, 6), m), p = new THREE.Mesh(new THREE.ConeGeometry(r * 2.6, k, 10), m); t.quaternion.copy(q); p.quaternion.copy(q); t.position.copy(A).addScaledVector(d, (L - k) / 2); p.position.copy(A).addScaledVector(d, L - k / 2); this.pz.add(t, p); }
  rotulo(s, x, y, z, alto = .9, col = '#a5e9ff') { const c = document.createElement('canvas'), g = c.getContext('2d'); g.font = '600 44px Saira,sans-serif'; const w = Math.ceil(g.measureText(s).width) + 24; c.width = w; c.height = 60; g.font = '600 44px Saira,sans-serif'; g.fillStyle = 'rgba(0,0,0,.72)'; g.fillRect(0, 0, w, 60); g.fillStyle = col; g.textBaseline = 'middle'; g.fillText(s, 12, 32); const t = new THREE.CanvasTexture(c), q = new THREE.Sprite(new THREE.SpriteMaterial({ map: t, depthTest: false })); q.scale.set(alto * w / 60, alto, 1); q.position.set(x, y, z); q.renderOrder = 5; this.pz.add(q); return q; }
  foto() { this.ya(); return this.nulo ? null : this.g.domElement; }
  fin() { if (this.nulo) return; cancelAnimationFrame(this.pend); this.ro.disconnect(); this.vacia(); this.g.dispose(); this.g.forceContextLoss(); }
}
