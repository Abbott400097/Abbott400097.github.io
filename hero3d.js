// WebGL hero: lit Shadow Hand with glass block, mirror floor, light beam, dust and bloom
(async function () {
  'use strict';

  const sim = window.handSim;
  const host = document.getElementById('sim3d');
  if (!sim || !host || /[?&]flat\b/.test(location.search)) return;
  if (!document.createElement('canvas').getContext('webgl2')) return;

  let THREE, EffectComposer, RenderPass, ShaderPass, UnrealBloomPass, OutputPass, RoomEnvironment, Reflector, RoundedBoxGeometry;
  try {
    THREE = await import('three');
    [{ EffectComposer }, { RenderPass }, { ShaderPass }, { UnrealBloomPass }, { OutputPass }, { RoomEnvironment }, { Reflector }, { RoundedBoxGeometry }] = await Promise.all([
      import('three/addons/postprocessing/EffectComposer.js'),
      import('three/addons/postprocessing/RenderPass.js'),
      import('three/addons/postprocessing/ShaderPass.js'),
      import('three/addons/postprocessing/UnrealBloomPass.js'),
      import('three/addons/postprocessing/OutputPass.js'),
      import('three/addons/environments/RoomEnvironment.js'),
      import('three/addons/objects/Reflector.js'),
      import('three/addons/geometries/RoundedBoxGeometry.js'),
    ]);
  } catch (err) {
    console.info('3D hero unavailable, keeping 2D', err);
    return;
  }

  const D = Math.PI / 180;
  const FLOOR = -100;
  const { PALM, CUBE, PIVOT } = sim.geom;
  const lite = matchMedia('(pointer: coarse)').matches || innerWidth < 860;
  const hdr = (r, g, b) => new THREE.Color(r, g, b);

  // ---------- Renderer and post ----------
  const renderer = new THREE.WebGLRenderer({ canvas: host, antialias: true, powerPreference: 'high-performance' });
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 0.98;
  renderer.shadowMap.enabled = true;
  renderer.shadowMap.type = THREE.PCFSoftShadowMap;

  const scene = new THREE.Scene();
  const BG = new THREE.Color('#0A1A29');
  scene.background = BG;
  scene.fog = new THREE.Fog(BG, 760, 1850);
  const pmrem = new THREE.PMREMGenerator(renderer);
  scene.environment = pmrem.fromScene(new RoomEnvironment(), 0.04).texture;
  scene.environmentIntensity = 0.45;

  const camera = new THREE.PerspectiveCamera(30, 1, 5, 6000);
  const composer = new EffectComposer(renderer);
  composer.addPass(new RenderPass(scene, camera));
  // Clear NaN or Inf pixels so bloom cannot smear them
  composer.addPass(new ShaderPass({
    uniforms: { tDiffuse: { value: null } },
    vertexShader: 'varying vec2 vUv; void main(){ vUv = uv; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }',
    fragmentShader: 'uniform sampler2D tDiffuse; varying vec2 vUv; bool bad(float x){ return (floatBitsToUint(x) & 0x7fffffffu) >= 0x7f800000u; } void main(){ vec4 c = texture2D(tDiffuse, vUv); if (bad(c.r) || bad(c.g) || bad(c.b) || bad(c.a)) c = vec4(0.0, 0.0, 0.0, 1.0); gl_FragColor = clamp(c, 0.0, 48.0); }',
  }));
  const bloom = new UnrealBloomPass(new THREE.Vector2(512, 512), 0.6, 0.5, 1.0);
  composer.addPass(bloom);
  composer.addPass(new OutputPass());

  // ---------- Lights ----------
  scene.add(new THREE.HemisphereLight('#8FC3EA', '#0A1A29', 0.55));
  const key = new THREE.DirectionalLight('#FFFFFF', 1.75);
  key.position.set(280, 560, 380);
  key.target.position.set(0, 60, 0);
  key.castShadow = true;
  key.shadow.mapSize.set(lite ? 1024 : 2048, lite ? 1024 : 2048);
  Object.assign(key.shadow.camera, { left: -520, right: 520, top: 560, bottom: -520, near: 100, far: 1800 });
  key.shadow.bias = -0.0005;
  key.shadow.radius = 5;
  scene.add(key, key.target);
  const rim = new THREE.DirectionalLight('#4B9CD3', 3.4);
  rim.position.set(-320, 220, -460);
  scene.add(rim);
  const warm = new THREE.PointLight('#FFB04A', 26000, 0, 2);
  scene.add(warm);
  const mouseLight = new THREE.PointLight('#D6ECFF', 0, 0, 2);
  scene.add(mouseLight);
  let mouseTarget = 0;

  // ---------- Soft textures ----------
  const radialTex = (inner, outer) => {
    const c = document.createElement('canvas');
    c.width = c.height = 128;
    const g = c.getContext('2d');
    const r = g.createRadialGradient(64, 64, 0, 64, 64, 64);
    r.addColorStop(0, inner); r.addColorStop(1, outer);
    g.fillStyle = r; g.fillRect(0, 0, 128, 128);
    const t = new THREE.CanvasTexture(c);
    t.colorSpace = THREE.SRGBColorSpace;
    t.generateMipmaps = false;
    t.minFilter = THREE.LinearFilter;
    return t;
  };
  const softDot = radialTex('rgba(255,255,255,1)', 'rgba(255,255,255,0)');

  // ---------- Backdrop glow, beam, dust ----------
  const glow = new THREE.Sprite(new THREE.SpriteMaterial({ map: softDot, color: '#2E6FA3', transparent: true, opacity: 0.22, depthWrite: false, fog: false }));
  glow.scale.set(1700, 1200, 1);
  glow.position.set(0, 120, -520);
  scene.add(glow);

  const beam = new THREE.Mesh(
    new THREE.ConeGeometry(240, 1, 64, 1, true),
    new THREE.ShaderMaterial({
      transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, side: THREE.DoubleSide,
      uniforms: { color: { value: new THREE.Color('#6FBCF0') } },
      vertexShader: 'varying float vY; varying vec3 vN; varying vec3 vV; void main(){ vY = uv.y; vec4 mv = modelViewMatrix * vec4(position, 1.0); vN = normalMatrix * normal; vV = -mv.xyz; gl_Position = projectionMatrix * mv; }',
      fragmentShader: 'uniform vec3 color; varying float vY; varying vec3 vN; varying vec3 vV; void main(){ float ln = length(vN), lv = length(vV); float d = (ln > 1e-5 && lv > 1e-5) ? abs(dot(vN / ln, vV / lv)) : 0.0; float edge = pow(clamp(d, 0.0, 1.0), 2.2); float a = pow(clamp(vY, 0.0, 1.0), 1.5) * edge * 0.2; gl_FragColor = vec4(color * a, a); }',
    })
  );
  {
    const apex = new THREE.Vector3(260, 820, -120), base = new THREE.Vector3(0, FLOOR, 20);
    const dir = base.clone().sub(apex);
    beam.scale.set(1, dir.length(), 1);
    beam.position.copy(apex).addScaledVector(dir, 0.5);
    beam.quaternion.setFromUnitVectors(new THREE.Vector3(0, -1, 0), dir.normalize());
  }
  scene.add(beam);

  const DUST = lite ? 260 : 520;
  const dustPos = new Float32Array(DUST * 3), dustCol = new Float32Array(DUST * 3);
  const cBlue = new THREE.Color('#8FD0FA'), cAmber = new THREE.Color('#FFC46B');
  for (let i = 0; i < DUST; i++) {
    dustPos[i * 3] = (Math.random() - 0.5) * 1100;
    dustPos[i * 3 + 1] = FLOOR + Math.random() * 700;
    dustPos[i * 3 + 2] = (Math.random() - 0.6) * 900;
    const c = Math.random() < 0.18 ? cAmber : cBlue;
    dustCol[i * 3] = c.r; dustCol[i * 3 + 1] = c.g; dustCol[i * 3 + 2] = c.b;
  }
  const dustGeo = new THREE.BufferGeometry();
  dustGeo.setAttribute('position', new THREE.BufferAttribute(dustPos, 3));
  dustGeo.setAttribute('color', new THREE.BufferAttribute(dustCol, 3));
  const dust = new THREE.Points(dustGeo, new THREE.PointsMaterial({ size: 4.5, map: softDot, vertexColors: true, transparent: true, opacity: 0.55, depthWrite: false, blending: THREE.AdditiveBlending }));
  scene.add(dust);

  const ripplePool = [];

  // ---------- Contact sparks ----------
  const SPK = 200;
  const spkPos = new Float32Array(SPK * 3).fill(-1e4), spkCol = new Float32Array(SPK * 3);
  const spkVel = new Float32Array(SPK * 3), spkLife = new Float32Array(SPK);
  const spkGeo = new THREE.BufferGeometry();
  spkGeo.setAttribute('position', new THREE.BufferAttribute(spkPos, 3));
  spkGeo.setAttribute('color', new THREE.BufferAttribute(spkCol, 3));
  const sparks = new THREE.Points(spkGeo, new THREE.PointsMaterial({ size: 7.5, map: softDot, vertexColors: true, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending }));
  sparks.frustumCulled = false;
  scene.add(sparks);
  let spkNext = 0, spkLast = 0, spkAlive = false;
  function spawnSparks(tips) {
    tips.forEach((tp) => {
      for (let k = 0; k < 26; k++) {
        const i = spkNext; spkNext = (spkNext + 1) % SPK;
        const a = Math.random() * Math.PI * 2, b = Math.acos(2 * Math.random() - 1), v = 90 + Math.random() * 220;
        spkPos[i * 3] = tp[0]; spkPos[i * 3 + 1] = tp[1]; spkPos[i * 3 + 2] = tp[2];
        spkVel[i * 3] = Math.sin(b) * Math.cos(a) * v;
        spkVel[i * 3 + 1] = Math.cos(b) * v + 60;
        spkVel[i * 3 + 2] = Math.sin(b) * Math.sin(a) * v;
        spkLife[i] = 0.45 + Math.random() * 0.4;
      }
    });
    spkAlive = true;
  }
  function stepSparks(now) {
    const dt = spkLast ? Math.min(0.05, (now - spkLast) / 1000) : 0;
    spkLast = now;
    if (!spkAlive) return;
    let any = false;
    for (let i = 0; i < SPK; i++) {
      if (spkLife[i] <= 0) continue;
      spkLife[i] -= dt;
      if (spkLife[i] <= 0) { spkPos[i * 3 + 1] = -1e4; continue; }
      any = true;
      const f = Math.exp(-3.2 * dt);
      spkVel[i * 3] *= f; spkVel[i * 3 + 1] = spkVel[i * 3 + 1] * f - 260 * dt; spkVel[i * 3 + 2] *= f;
      spkPos[i * 3] += spkVel[i * 3] * dt; spkPos[i * 3 + 1] += spkVel[i * 3 + 1] * dt; spkPos[i * 3 + 2] += spkVel[i * 3 + 2] * dt;
      const k = Math.min(1, spkLife[i] * 2.2);
      spkCol[i * 3] = 3.2 * k; spkCol[i * 3 + 1] = 1.9 * k; spkCol[i * 3 + 2] = 0.6 * k;
    }
    spkAlive = any;
    spkGeo.attributes.position.needsUpdate = true;
    spkGeo.attributes.color.needsUpdate = true;
  }

  // ---------- Floor: mirror, tint, shadow, grid ----------
  let mirror = null;
  if (!lite) {
    mirror = new Reflector(new THREE.CircleGeometry(820, 96), { textureWidth: 1024, textureHeight: 1024, color: 0x6f879d, clipBias: 0.003 });
    mirror.rotation.x = -Math.PI / 2;
    mirror.position.y = FLOOR - 0.6;
    scene.add(mirror);
  }
  const tint = new THREE.Mesh(new THREE.PlaneGeometry(9000, 9000), new THREE.MeshStandardMaterial({ color: '#06111C', roughness: 0.85, metalness: 0.1, transparent: true, opacity: lite ? 1 : 0.84, depthWrite: false }));
  tint.rotation.x = -Math.PI / 2;
  tint.position.y = FLOOR - 0.3;
  tint.renderOrder = 1;
  scene.add(tint);
  const shadowPlane = new THREE.Mesh(new THREE.CircleGeometry(360, 72), new THREE.ShadowMaterial({ opacity: 0.5, depthWrite: false }));
  shadowPlane.rotation.x = -Math.PI / 2;
  shadowPlane.position.y = FLOOR;
  shadowPlane.receiveShadow = true;
  shadowPlane.renderOrder = 2;
  scene.add(shadowPlane);
  const grid = new THREE.GridHelper(6400, 160, new THREE.Color('#3D7FB5'), new THREE.Color('#1F4A6E'));
  grid.position.y = FLOOR + 0.4;
  grid.material.transparent = true;
  grid.material.opacity = 0.55;
  grid.material.depthWrite = false;
  grid.renderOrder = 3;
  scene.add(grid);
  // Keep floor layers out of the mirror pass
  if (mirror) {
    const reflect = mirror.onBeforeRender;
    mirror.onBeforeRender = function (...args) {
      const keep = [tint.visible, shadowPlane.visible, grid.visible, beam.visible];
      tint.visible = shadowPlane.visible = grid.visible = beam.visible = false;
      ripplePool.forEach((m) => { m.userData.v = m.visible; m.visible = false; });
      reflect.apply(this, args);
      [tint.visible, shadowPlane.visible, grid.visible, beam.visible] = keep;
      ripplePool.forEach((m) => { m.visible = m.userData.v; });
    };
  }

  // ---------- Materials ----------
  const matLink = new THREE.MeshPhysicalMaterial({ color: '#D9E5EF', metalness: 0.15, roughness: 0.32, clearcoat: 1, clearcoatRoughness: 0.16 });
  const matDark = new THREE.MeshPhysicalMaterial({ color: '#173452', metalness: 0.88, roughness: 0.3, clearcoat: 0.6, clearcoatRoughness: 0.2 });
  const matPalm = new THREE.MeshPhysicalMaterial({ color: '#1E4A73', metalness: 0.55, roughness: 0.3, clearcoat: 0.9, clearcoatRoughness: 0.18 });
  const matGlow = new THREE.MeshBasicMaterial({ color: hdr(0.4, 1.0, 2.0) });
  const matTip = new THREE.MeshStandardMaterial({ color: '#FFB347', emissive: new THREE.Color('#FF9A2E'), emissiveIntensity: 2.4, roughness: 0.35 });
  const matEdge = new THREE.LineBasicMaterial({ color: hdr(0.45, 0.95, 1.8), transparent: true, opacity: 0.85 });

  // ---------- Pedestal, forearm, wrist ----------
  const ped = new THREE.Mesh(new THREE.CylinderGeometry(58, 66, 8, 72), matDark);
  ped.position.y = FLOOR + 4;
  ped.receiveShadow = true;
  scene.add(ped);
  const ring = (r, tube) => new THREE.Mesh(new THREE.TorusGeometry(r, tube, 12, 96), matGlow);
  const pedRing = new THREE.Mesh(new THREE.TorusGeometry(62, 1.3, 12, 96), new THREE.MeshBasicMaterial({ color: hdr(0.28, 0.7, 1.4) }));
  pedRing.rotation.x = Math.PI / 2;
  pedRing.position.y = FLOOR + 8.6;
  scene.add(pedRing);
  const arm = new THREE.Mesh(new THREE.CylinderGeometry(20, 24, 92, 56), matDark);
  arm.position.y = -50;
  arm.castShadow = true;
  scene.add(arm);
  [-24, -72].forEach((y) => {
    const b = ring(22.4, 0.9);
    b.rotation.x = Math.PI / 2;
    b.position.y = y;
    scene.add(b);
  });
  const wristBall = new THREE.Mesh(new THREE.SphereGeometry(16, 40, 24), matDark);
  wristBall.castShadow = true;
  scene.add(wristBall);

  // ---------- Hand root: palm and block follow the wrist ----------
  const handRoot = new THREE.Group();
  scene.add(handRoot);
  const shape = new THREE.Shape(PALM.map(([x, y]) => new THREE.Vector2(x, y)));
  const palmGeo = new THREE.ExtrudeGeometry(shape, { depth: 12, bevelEnabled: true, bevelThickness: 3, bevelSize: 3, bevelSegments: 4 });
  palmGeo.translate(0, 0, -9);
  const palm = new THREE.Mesh(palmGeo, matPalm);
  palm.castShadow = true;
  palm.receiveShadow = true;
  handRoot.add(palm);
  handRoot.add(new THREE.LineSegments(new THREE.EdgesGeometry(palmGeo, 35), matEdge));

  const cubeGroup = new THREE.Group();
  cubeGroup.position.set(CUBE.c[0], CUBE.c[1], CUBE.c[2]);
  handRoot.add(cubeGroup);
  const side = CUBE.h * 2;
  const glass = new THREE.MeshPhysicalMaterial(lite
    ? { color: '#BFE3FA', roughness: 0.15, metalness: 0, transparent: true, opacity: 0.55, clearcoat: 1 }
    : { color: '#D8F0FF', roughness: 0.06, metalness: 0, transmission: 1, thickness: 26, ior: 1.5, clearcoat: 1, clearcoatRoughness: 0.05, attenuationColor: new THREE.Color('#5FB0E6'), attenuationDistance: 70 });
  const cube = new THREE.Mesh(new RoundedBoxGeometry(side, side, side, 4, 3.5), glass);
  cube.castShadow = true;
  cubeGroup.add(cube);
  const face = new THREE.Mesh(new THREE.PlaneGeometry(side - 7, side - 7), new THREE.MeshBasicMaterial({ color: hdr(1.9, 1.05, 0.3), transparent: true, opacity: 0.85 }));
  face.position.z = CUBE.h + 0.4;
  cubeGroup.add(face);
  cubeGroup.add(new THREE.LineSegments(new THREE.EdgesGeometry(new THREE.BoxGeometry(side + 0.6, side + 0.6, side + 0.6)), new THREE.LineBasicMaterial({ color: '#CFE6F7', transparent: true, opacity: 0.35 })));

  // ---------- Fingers ----------
  const cylGeo = new THREE.CylinderGeometry(1, 1, 1, 28, 1);
  const sphGeo = new THREE.SphereGeometry(1, 32, 18);
  const torGeo = new THREE.TorusGeometry(1, 0.11, 10, 48);
  const RADII = [[7, 6.3, 5.6], [7, 6.3, 5.6], [7, 6.3, 5.6], [6.6, 5.9, 5.3], [8, 6.9, 6.1]];
  const links = [], joints = [], collars = [], tips = [];
  const mk = (geo, mat, list, shadow) => {
    const m = new THREE.Mesh(geo, mat);
    m.castShadow = !!shadow;
    scene.add(m);
    list.push(m);
    return m;
  };
  for (let c = 0; c < 5; c++) {
    for (let k = 0; k < 3; k++) {
      mk(cylGeo, matLink, links, true);
      mk(sphGeo, matDark, joints, true);
      mk(torGeo, matGlow, collars, false);
    }
    mk(sphGeo, matTip, tips, false);
  }

  // Ripples
  for (let i = 0; i < 6; i++) {
    const m = new THREE.Mesh(new THREE.RingGeometry(0.965, 1, 160), new THREE.MeshBasicMaterial({ color: hdr(0.6, 1.3, 2.4), transparent: true, opacity: 0, blending: THREE.AdditiveBlending, depthWrite: false, side: THREE.DoubleSide }));
    m.rotation.x = -Math.PI / 2;
    m.position.y = FLOOR + 1;
    m.renderOrder = 4;
    m.visible = false;
    scene.add(m);
    ripplePool.push(m);
  }

  // ---------- Per-frame update ----------
  const UP = new THREE.Vector3(0, 1, 0), ZA = new THREE.Vector3(0, 0, 1);
  const va = new THREE.Vector3(), vb = new THREE.Vector3(), dir = new THREE.Vector3();
  const pivot = new THREE.Vector3(PIVOT[0], PIVOT[1], PIVOT[2]);
  const euler = new THREE.Euler(0, 0, 0, 'YXZ');
  const tmpQ = new THREE.Quaternion();
  let W = 1, H = 1, pr = 1, quality = lite ? 1 : 2;
  const times = [];
  let lastBusy = 0;

  function placeCamera(S) {
    const F = S.s * S.cam.dist;
    camera.fov = (2 * Math.atan(H / (2 * F))) / D;
    camera.aspect = W / H;
    camera.setViewOffset(W, H, W / 2 - S.ax, H / 2 - S.ay, W, H);
    camera.updateProjectionMatrix();
    euler.set(-S.cam.pitch, -S.cam.yaw, 0, 'YXZ');
    camera.quaternion.setFromEuler(euler);
    camera.position.set(0, 0, S.cam.dist).applyQuaternion(camera.quaternion).add(pivot);
  }

  function placeHand(S) {
    const q = S.q;
    handRoot.rotation.set(q[1] * D, 0, q[0] * D, 'ZYX');
    cubeGroup.rotation.set(-10 * D, S.cubeA * D, 0, 'XYZ');
    let li = 0, ji = 0;
    S.st.chains.forEach((chain, c) => {
      const start = c === 3 ? 1 : 0;
      for (let k = start; k < chain.length - 1; k++) {
        const a = chain[k], b = chain[k + 1], r = RADII[c][k - start];
        va.set(a[0], a[1], a[2]); vb.set(b[0], b[1], b[2]);
        dir.subVectors(vb, va);
        const len = dir.length();
        dir.normalize();
        tmpQ.setFromUnitVectors(UP, dir);
        const L = links[li++];
        L.position.addVectors(va, vb).multiplyScalar(0.5);
        L.quaternion.copy(tmpQ);
        L.scale.set(r, len, r);
        const J = joints[ji], C = collars[ji];
        J.position.copy(va);
        J.scale.setScalar(r * 1.22);
        C.position.copy(va);
        C.quaternion.setFromUnitVectors(ZA, dir);
        C.scale.setScalar(r * 1.32);
        ji++;
      }
      const t = chain[chain.length - 1];
      tips[c].position.set(t[0], t[1], t[2]);
      tips[c].scale.setScalar(RADII[c][2] * 1.05);
    });
    // Warm light rides with the block
    va.set(CUBE.c[0], CUBE.c[1] + 40, CUBE.c[2] + 120).applyEuler(handRoot.rotation);
    warm.position.copy(va);
  }

  function placeRipples(S) {
    ripplePool.forEach((m) => { m.visible = false; });
    S.ripples.slice(-ripplePool.length).forEach((r, i) => {
      const age = (S.now - r.t0) / 1500;
      if (age >= 1) return;
      const m = ripplePool[i];
      const R = 30 + (W < 860 ? 150 : 210) * (1 - Math.pow(1 - age, 3));
      const [cr, cg, cb] = r.c.split(',').map((v) => (+v / 255) * 1.1);
      m.material.color.setRGB(cr, cg, cb);
      m.material.opacity = 0.45 * (1 - age) * (1 - age);
      m.scale.setScalar(R);
      m.position.x = r.x || 0;
      m.position.z = r.z || 0;
      m.visible = true;
    });
  }

  function applyQuality() {
    const dpr = Math.min(devicePixelRatio || 1, quality === 2 ? 1.5 : 1);
    pr = dpr;
    renderer.setPixelRatio(pr);
    renderer.setSize(W, H, false);
    composer.setPixelRatio(pr);
    composer.setSize(W, H);
    if (mirror) {
      mirror.visible = quality === 2;
      mirror.getRenderTarget().setSize(Math.round(W * pr * 0.5), Math.round(H * pr * 0.5));
    }
    tint.material.opacity = mirror && mirror.visible ? 0.84 : 1;
  }

  const api = {
    blend2D: true,
    resize(w, h) { W = Math.max(1, w); H = Math.max(1, h); applyQuality(); },
    render(S) {
      placeCamera(S);
      placeHand(S);
      placeRipples(S);
      if (S.contact) spawnSparks(S.st.tips);
      stepSparks(S.now);
      dust.rotation.y = S.now * 0.000018;
      dust.position.y = Math.sin(S.now * 0.0004) * 6;
      mouseLight.intensity += (mouseTarget - mouseLight.intensity) * 0.15;
      if (quality > 0) composer.render(); else renderer.render(scene, camera);
      // Step quality down when animated frames arrive slowly
      if (!S.idle && lastBusy && S.now - lastBusy < 200) times.push(S.now - lastBusy);
      lastBusy = S.idle ? 0 : S.now;
      if (times.length >= 60 && quality > 0) {
        const med = times.slice().sort((a, b) => a - b)[30];
        times.length = 0;
        if (med > 28) {
          quality--;
          if (quality === 0) { key.castShadow = false; bloom.enabled = false; }
          applyQuality();
        }
      }
    },
  };

  // Light that follows the mouse
  const ray = new THREE.Raycaster(), ndc = new THREE.Vector2();
  sim.hero.addEventListener('pointermove', (e) => {
    if (e.pointerType !== 'mouse') return;
    const r = host.getBoundingClientRect();
    ndc.set(((e.clientX - r.left) / r.width) * 2 - 1, -((e.clientY - r.top) / r.height) * 2 + 1);
    ray.setFromCamera(ndc, camera);
    mouseLight.position.copy(ray.ray.origin).addScaledVector(ray.ray.direction, camera.position.distanceTo(pivot) - 230);
    mouseTarget = 70000;
    sim.redraw();
  });
  sim.hero.addEventListener('pointerleave', () => { mouseTarget = 0; sim.redraw(); });

  host.addEventListener('webglcontextlost', (e) => { e.preventDefault(); sim.detach(); });

  // Crossfade from the 2D sketch
  sim.attach(api);
  document.dispatchEvent(new Event('hand3d'));
  requestAnimationFrame(() => {
    sim.hero.classList.add('gl-in');
    setTimeout(() => {
      api.blend2D = false;
      sim.hero.classList.remove('gl-in');
      sim.redraw();
    }, 750);
  });
})();
