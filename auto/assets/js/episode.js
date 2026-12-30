// Koleso po častiach: pneumatika, disk, brzdový kotúč a skrutky sa pri posúvaní rozídu a znova zložia.
const Episode = {
  caps: [
    ['Koleso po častiach', 'Posúvajte a pozrite sa, čo všetko sa točí pri každej jazde.'],
    ['Pneumatika', 'Prezutie, montáž, oprava defektu. Sme autorizovaný predajca Continental a Michelin.'],
    ['Disk', 'Opravíme oceľové aj hliníkové disky. Vaše kolesá si cez sezónu môžete u nás uložiť.'],
    ['A zase spolu', 'Zavolajte a dohodnite si termín. Po–Pia 8:00–17:00.'],
  ],
  html() {
    return `<section class="episode wheel" style="height:520vh"><div class="stage">
      <canvas role="img" aria-label="3D model kolesa, ktoré sa rozkladá na časti"></canvas>
      <div class="caps">${this.caps.map(([h, p], i) => `<div class="cap"><h2>${h}</h2><p>${p}</p>${i === 3 ? '<a class="btn main" href="#/contacts">Dohodnúť termín</a>' : ''}</div>`).join('')}</div>
      <p class="illu">3D model na ukážku</p></div></section>`;
  },
  run(el) {
    const cv = el.querySelector('canvas'), caps = [...el.querySelectorAll('.cap')];
    const captions = p => { const at = p < .16 ? 0 : p < .46 ? 1 : p < .76 ? 2 : 3; caps.forEach((c, i) => c.classList.toggle('on', i === at)); };
    let r;
    try { r = new THREE.WebGLRenderer({ canvas: cv, antialias: true, alpha: true }); } catch (e) { return onProgress(el, captions); }
    const T = THREE, scene = new T.Scene(), cam = new T.PerspectiveCamera(34, 1, .1, 100);
    r.setPixelRatio(Math.min(devicePixelRatio, 2));
    r.toneMapping = T.ACESFilmicToneMapping;
    const pm = new T.PMREMGenerator(r);
    scene.environment = pm.fromScene(new Kit.RoomEnvironment(), .04).texture;
    const key = new T.DirectionalLight('#fff2e0', 2.2); key.position.set(4, 5, 6); scene.add(key);
    const rimL = new T.DirectionalLight('#ff8a1e', 2.5); rimL.position.set(-6, 1, -3); scene.add(rimL);

    const mat = (color, metalness, roughness, extra = {}) => new T.MeshStandardMaterial({ color, metalness, roughness, ...extra });
    const rubber = mat('#141416', 0, .82), alloy = mat('#c9ced6', 1, .24), dark = mat('#33363d', .9, .42), steel = mat('#8d929a', 1, .5), orange = mat('#ff6a13', .35, .35);
    const lathe = (pts, m, seg = 128) => new T.Mesh(new T.LatheGeometry(pts.map(([x, y]) => new T.Vector2(x, y)), seg), m);
    const axisZ = o => { o.rotation.x = Math.PI / 2; const g = new T.Group(); g.add(o); return g; };
    const wheel = new T.Group(); scene.add(wheel);

    // pneumatika: profil rotovaný okolo osi + dezén
    const tyre = new T.Group();
    tyre.add(axisZ(lathe([[2.08, -.62], [2.3, -.74], [2.7, -.76], [2.98, -.62], [3.08, -.42], [3.1, -.2], [3.02, -.17], [3.02, -.12], [3.1, -.09], [3.1, .09], [3.02, .12], [3.02, .17], [3.1, .2], [3.08, .42], [2.98, .62], [2.7, .76], [2.3, .74], [2.08, .62]], rubber)));
    const block = new T.BoxGeometry(.2, .075, .36), tread = new T.InstancedMesh(block, rubber, 144), o = new T.Object3D();
    for (let i = 0; i < 72; i++) for (let s = 0; s < 2; s++) {
      const a = i / 72 * Math.PI * 2 + s * .035, z = s ? .46 : -.46;
      o.position.set(Math.cos(a) * 3.075, Math.sin(a) * 3.075, z);
      o.rotation.set(0, 0, a - Math.PI / 2); o.rotateY(s ? .42 : -.42); o.scale.set(.75, 1, 1); o.updateMatrix(); tread.setMatrixAt(i * 2 + s, o.matrix);
    }
    tyre.add(tread);
    for (const z of [.765, -.765]) for (const rad of [2.42, 2.62]) { const t = new T.Mesh(new T.TorusGeometry(rad, .018, 8, 128), rubber); t.position.z = z * (rad > 2.5 ? .99 : .975); tyre.add(t); }

    // disk: ráfik, lúče, stred
    const rim = new T.Group();
    rim.add(axisZ(lathe([[2.02, -.6], [2.14, -.56], [1.96, -.5], [1.9, -.1], [1.92, .4], [1.98, .52], [2.14, .58], [2.1, .66], [1.94, .62], [1.84, .46], [1.8, -.45], [2.02, -.6]], alloy)));
    const spoke = new T.Shape();
    spoke.moveTo(-.11, .5); spoke.lineTo(.11, .5); spoke.lineTo(.17, 1.9); spoke.lineTo(-.17, 1.9); spoke.closePath();
    const sg = new T.ExtrudeGeometry(spoke, { depth: .14, bevelEnabled: true, bevelThickness: .05, bevelSize: .035, bevelSegments: 3 });
    for (let i = 0; i < 5; i++) for (const d of [-.13, .13]) {
      const s = new T.Mesh(sg, alloy); s.position.z = .3; s.rotation.z = i / 5 * Math.PI * 2 + d; rim.add(s);
    }
    const hub = axisZ(lathe([[0, .68], [.3, .66], [.34, .56], [.72, .5], [.76, .3], [0, .28]], alloy, 64)); rim.add(hub);
    const cap = axisZ(lathe([[0, .76], [.2, .74], [.24, .66], [0, .65]], dark, 48)); rim.add(cap);

    // skrutky
    const bolts = new T.Group();
    for (let i = 0; i < 5; i++) {
      const a = i / 5 * Math.PI * 2 + Math.PI / 5, g = new T.Group();
      const head = new T.Mesh(new T.CylinderGeometry(.11, .11, .14, 6), steel), pin = new T.Mesh(new T.CylinderGeometry(.06, .06, .36, 16), dark);
      head.rotation.x = pin.rotation.x = Math.PI / 2; pin.position.z = -.22; g.add(head, pin);
      g.position.set(Math.cos(a) * .52, Math.sin(a) * .52, .62); bolts.add(g);
    }

    // brzdový kotúč s otvormi a strmeň
    const disc = new T.Group();
    const face = new T.Shape(); face.absarc(0, 0, 1.55, 0, Math.PI * 2);
    const hole = (x, y, rad) => { const h = new T.Path(); h.absarc(x, y, rad, 0, Math.PI * 2, true); face.holes.push(h); };
    hole(0, 0, .28);
    for (let i = 0; i < 30; i++) { const a = i / 30 * Math.PI * 2, rad = i % 2 ? 1.28 : 1.05; hole(Math.cos(a) * rad, Math.sin(a) * rad, .065); }
    const plate = new T.Mesh(new T.ExtrudeGeometry(face, { depth: .16, bevelEnabled: true, bevelThickness: .015, bevelSize: .015, bevelSegments: 1, curveSegments: 64 }), steel);
    plate.position.z = -.3; disc.add(plate);
    disc.add(axisZ(lathe([[0, .08], [.5, .06], [.56, -.14], [0, -.14]], dark, 64)));
    const jaw = new T.Shape(); jaw.absarc(0, 0, 1.72, -.55, .55, false); jaw.absarc(0, 0, 1.02, .55, -.55, true);
    const caliper = new T.Mesh(new T.ExtrudeGeometry(jaw, { depth: .46, bevelEnabled: true, bevelThickness: .07, bevelSize: .06, bevelSegments: 3, curveSegments: 32 }), orange);
    caliper.position.z = -.44; caliper.rotation.z = .25; const cal = new T.Group(); cal.add(caliper);
    wheel.add(tyre, rim, bolts, disc, cal);

    const size = () => { const W = cv.clientWidth, H = cv.clientHeight; r.setSize(W, H, false); cam.aspect = W / H; cam.updateProjectionMatrix(); };
    addEventListener('resize', size); size();
    let drag = 0;
    const move = e => { drag = (e.clientX / innerWidth - .5) * .35; };
    addEventListener('pointermove', move);
    const stop = onProgress(el, (p, t) => {
      captions(p);
      const out = ease(clamp01((p - .12) / .3)), back = ease(clamp01((p - .74) / .2)), k = out * (1 - back);
      tyre.position.z = 4.1 * k; rim.position.z = 1.55 * k; bolts.position.z = 3.4 * k; disc.position.z = -1.5 * k; cal.position.z = -1.5 * k; cal.position.x = 1.0 * k;
      const spin = p * 7 + (calm ? 0 : t / 4000);
      tyre.rotation.z = rim.rotation.z = bolts.rotation.z = spin; disc.rotation.z = spin * .6;
      wheel.rotation.y = -.35 - .78 * k + drag + .35 * back;
      wheel.rotation.x = .08 + .06 * k;
      const wide = cam.aspect > 1;
      const dist = (wide ? 12.5 : 11 / Math.max(.45, cam.aspect)) + k * (wide ? 4.2 : 12);
      cam.position.set(0, 0, dist); cam.lookAt(0, 0, 0);
      wheel.position.set(wide ? 1.7 + 1.1 * k : 0, wide ? 0 : .9, -.9 * k);
      r.render(scene, cam);
    }, true);
    return () => { stop(); removeEventListener('resize', size); removeEventListener('pointermove', move); r.dispose(); pm.dispose(); r.forceContextLoss(); };
  },
};
