// 사실적인 무기 모양. 모델 파일은 models/gun-*.js 에 있고 출처는 models/WEAPONS-LICENSE.md 에 있어요.
// 모든 무기의 원점은 오른손으로 잡는 곳이고, 총구는 -Z, 위는 +Y 방향이에요. 크기는 실제 미터예요.
// 아래의 카타나 움직임은 그림 없이 따로 시험할 수 있게 나눠 둠
// 카타나를 든 두 손의 움직임. 1인칭, 3인칭, 다른 사람이 모두 같은 것을 씀
// 자세 한 줄: [오른손 자리], [칼끝 쪽], [날이 선 쪽]. cut: 벤 뒤 지난 시간, guard: 총알을 튕기는 자세
window.createKatanaMoves = function (THREE) {
  const V3 = THREE.Vector3, M = new THREE.Matrix4();
  const key = (p, b, e) => { const z = new V3(...b).normalize().negate(), y = new V3(...e).negate(); y.addScaledVector(z, -y.dot(z)).normalize(); return { p: new V3(...p), q: new THREE.Quaternion().setFromRotationMatrix(M.makeBasis(new V3().crossVectors(y, z), y, z)) }; };
  const IDLE = key([0.085, -0.25, -0.41], [-0.3, 0.64, -0.71], [-0.62, -0.5, -0.6]), GUARD = key([0.14, -0.17, -0.4], [-0.55, 0.82, -0.16], [-0.6, -0.3, -0.74]);
  const CUTS = [
    [key([0.19, -0.07, -0.33], [0.4, 0.86, 0.06], [-0.5, 0, -0.85]), key([0.06, -0.13, -0.5], [0.05, 0.3, -0.95], [-0.7, -0.7, -0.2]), key([-0.08, -0.33, -0.43], [-0.8, -0.04, -0.6], [-0.5, -0.6, 0.65])], // 오른쪽 위에서 왼쪽 아래로
    [key([-0.07, -0.24, -0.4], [-0.86, 0.02, -0.5], [0.5, 0.1, -0.86]), key([0.05, -0.2, -0.51], [-0.02, 0.1, -0.99], [1, 0.25, 0]), key([0.19, -0.12, -0.42], [0.8, 0.34, -0.48], [0.5, 0.3, 0.8])], // 왼쪽에서 오른쪽으로 올려 베기
    [key([0.05, 0.04, -0.34], [0.1, 0.92, 0.36], [0, 0.36, -0.92]), key([0.035, -0.1, -0.53], [0.02, 0.36, -0.93], [0, -0.93, -0.36]), key([0.03, -0.35, -0.47], [-0.06, -0.06, -0.99], [0, -0.98, 0.1])], // 위에서 아래로
  ];
  const T = { up: 0.055, end: 0.18, stay: 0.27, back: 0.52 }, soft = (a, b, t) => THREE.MathUtils.smoothstep(t, a, b), from = { p: new V3(), q: new THREE.Quaternion() };
  const grip = (side) => ({ p: new V3(0, 0, side > 0 ? -0.006 : 0.13), dir: new V3(), palm: new V3(-side, 0.1, 0).normalize(), curl: [0.66, 0.76, 0.82, 0.86], thumb: 0.62, out: 0.026, along: 0.9 }), arm = new V3(), inv = new THREE.Quaternion();
  const create = () => wrists({ hold: { right: grip(1), left: grip(-1) }, last: 9, style: -1, guard: 0, clash: 9, p: IDLE.p.clone(), q: IDLE.q.clone(), p0: IDLE.p.clone(), q0: IDLE.q.clone() });
  function wrists(s) { // 칼의 방향이 바뀌어도 팔뚝이 아래에서 올라오도록 손목을 꺾음
    inv.copy(s.q).invert();
    for (const [h, side] of [[s.hold.right, 1], [s.hold.left, -1]]) { arm.set(-side * 0.25, 0.35, -0.9).applyQuaternion(inv); const a = THREE.MathUtils.clamp(Math.atan2(-arm.y, -arm.z) + 0.4, 0.5, 1.05); h.dir.set(-side * 0.1, -Math.sin(a), -Math.cos(a)).normalize(); }
    return s;
  }
  function move(s, cut, guard, dt) {
    if (cut < s.last) { s.style = (s.style + 1) % CUTS.length; s.p0.copy(s.p); s.q0.copy(s.q); } s.last = cut; s.clash += dt;
    s.guard += ((guard ? 1 : 0) - s.guard) * (1 - Math.exp(-(guard ? 26 : 11) * dt));
    from.p.copy(IDLE.p).lerp(GUARD.p, s.guard); from.q.copy(IDLE.q).slerp(GUARD.q, s.guard);
    if (cut < T.back && s.style >= 0) {
      const [a, b, c] = CUTS[s.style];
      if (cut < T.up) { const k = soft(0, T.up, cut); s.p.copy(s.p0).lerp(a.p, k); s.q.copy(s.q0).slerp(a.q, k); } else {
        const u = THREE.MathUtils.clamp((cut - T.up) / (T.end - T.up), 0, 1), k = u * (1.5 - 0.5 * u); // 처음에 가장 빠르고 끝에서 멈춤
        if (k < 0.5) { s.p.copy(a.p).lerp(b.p, k * 2); s.q.copy(a.q).slerp(b.q, k * 2); } else { s.p.copy(b.p).lerp(c.p, k * 2 - 1); s.q.copy(b.q).slerp(c.q, k * 2 - 1); }
        const r = soft(T.stay, T.back, cut); s.p.lerp(from.p, r); s.q.slerp(from.q, r);
      }
    } else { s.p.copy(from.p); s.q.copy(from.q); }
    if (s.clash < 0.25) { const k = Math.exp(-s.clash * 16) * s.guard; s.p.z += 0.05 * k; s.p.x += Math.sin(s.clash * 70) * 0.012 * k; s.q.multiply(from.q.setFromAxisAngle(from.p.set(1, 0, 0.5).normalize(), 0.16 * k)); } // 총알이 부딪힌 순간 칼이 밀렸다 돌아옴
    wrists(s);
  }
  return { create, move, swing: (cut) => cut > T.up && cut < T.stay };
};
window.createGunKit = async function (THREE) {
  const { RoundedBoxGeometry } = await import('three/addons/geometries/RoundedBoxGeometry.js');
  const { RoomEnvironment } = await import('three/addons/environments/RoomEnvironment.js');
  const { mergeGeometries } = await import('three/addons/utils/BufferGeometryUtils.js');
  const V3 = THREE.Vector3, materials = [];

  // model: 모델 파일, real: realguns.js에서 직접 만든 총, grip: 오른손 자리, fore: 왼손 자리, hold: 왼손 잡는 방법, muzzle: 총구, sight: 가늠자 높이 (모두 모델 좌표)
  const DATA = {
    rifle: { model: 'ak47', grip: [0, -0.01, 0.182], tilt: 0.35, fore: [0, 0.042, -0.13], hold: 'under', muzzle: [0, 0.078, -0.445], sight: 0.126 },
    pistol: { real: 'm1911', grip: [0, -0.066, 0.052], tilt: 0.3, hold: 'wrap', muzzle: [0, 0, -0.13], sight: 0.019 },
    burst: { real: 'famas', grip: [0, -0.078, 0.06], tilt: 0.3, fore: [0, -0.02, -0.095], hold: 'under', muzzle: [0, 0, -0.39], sight: 0.101 },
    sniper: { model: 'rifle762', grip: [0, 0.015, 0.262], tilt: -0.3, fore: [0, 0.036, -0.06], hold: 'under', muzzle: [0, 0.055, -0.585], sight: 0.09 },
    shotgun: { model: 'shotgun', grip: [0, 0.03, 0.25], tilt: -0.3, fore: [0, 0.026, -0.17], hold: 'under', muzzle: [0, 0.085, -0.51], sight: 0.125 },
    revolver: { model: 'revolver', point: 0.62, up: -0.006, grip: [0, -0.015, 0.108], tilt: 0.35, hold: 'wrap', muzzle: [0, 0.058, -0.16], sight: 0.082 },
    rpg: { model: 'rpg', grip: [0, -0.055, -0.07], tilt: 0.1, fore: [0, 0.008, -0.2], hold: 'under', muzzle: [0, 0.04, -0.58], sight: 0.1 },
    flame: { model: 'flame', grip: [0, -0.02, 0.28], tilt: 0.6, fore: [0, 0.03, -0.1], hold: 'under', muzzle: [0, 0.1, -0.59], sight: 0.16 },
    laser: { model: 'm4', grip: [0, -0.03, 0.188], tilt: 0.4, fore: [0, 0.028, -0.12], hold: 'under', muzzle: [0, 0.055, -0.45], sight: 0.12 },
    gravity: { real: 'gravity', thick: true, grip: [0, -0.06, 0.054], tilt: 0.3, hold: 'wrap', muzzle: [0, 0, -0.15], sight: 0.032 },
    m4a1: { model: 'm4', grip: [0, -0.03, 0.188], tilt: 0.4, fore: [0, 0.028, -0.12], hold: 'under', muzzle: [0, 0.055, -0.41], sight: 0.12 },
    m3: { model: 'grease', grip: [0, 0.012, 0.236], tilt: 0.25, fore: [0, 0.025, -0.078], hold: 'post', muzzle: [0, 0.137, -0.378], sight: 0.184 },
    suomi: { model: 'suomi', grip: [0, 0.0, 0.16], tilt: -0.3, fore: [0, 0.012, -0.012], hold: 'under', muzzle: [0, 0.068, -0.437], sight: 0.1 },
    m700: { model: 'm700', grip: [0, -0.03, 0.262], tilt: -0.1, fore: [0, -0.006, -0.1], hold: 'under', muzzle: [0, 0.034, -0.562], sight: 0.078 },
    luger: { model: 'luger', grip: [0, -0.014, 0.062], tilt: 0.4, hold: 'wrap', muzzle: [0, 0.055, -0.113], sight: 0.068 },
    makarov: { model: 'makarov', grip: [0, -0.02, 0.048], tilt: 0.25, hold: 'wrap', muzzle: [0, 0.046, -0.083], sight: 0.06 },
    deagle: { real: 'deagle', thick: true, grip: [0, -0.074, 0.056], tilt: 0.3, hold: 'wrap', muzzle: [0, 0, -0.168], sight: 0.029 },
    glock: { real: 'glock', grip: [0, -0.066, 0.046], tilt: 0.3, hold: 'wrap', muzzle: [0, 0, -0.117], sight: 0.019 },
    mp5: { real: 'mp5', grip: [0, -0.085, 0.074], tilt: 0.35, fore: [0, -0.034, -0.215], hold: 'under', muzzle: [0, 0, -0.378], sight: 0.043 },
    uzi: { real: 'uzi', grip: [0, -0.076, 0.046], tilt: 0.05, fore: [0, -0.052, -0.074], hold: 'under', muzzle: [0, 0, -0.204], sight: 0.045 },
    p90: { real: 'p90', grip: [0, -0.066, 0.036], tilt: 0.1, fore: [0, -0.066, -0.068], hold: 'post', muzzle: [0, 0, -0.222], sight: 0.086 },
    scar: { real: 'scar', grip: [0, -0.085, 0.062], tilt: 0.3, fore: [0, -0.033, -0.185], hold: 'under', muzzle: [0, 0, -0.426], sight: 0.062 },
    awm: { real: 'awm', grip: [0, -0.072, 0.066], tilt: 0.3, fore: [0, -0.052, -0.19], hold: 'under', muzzle: [0, 0, -0.744], sight: 0.054 },
    kar98k: { real: 'kar98k', grip: [0, -0.052, 0.082], tilt: -0.25, fore: [0, -0.044, -0.19], hold: 'under', muzzle: [0, 0, -0.744], sight: 0.054 },
    svd: { real: 'svd', grip: [0, -0.082, 0.066], tilt: 0.25, fore: [0, -0.03, -0.29], hold: 'under', muzzle: [0, 0, -0.824], sight: 0.068 },
    barrett: { real: 'barrett', grip: [0, -0.096, 0.056], tilt: 0.25, fore: [0, -0.024, -0.25], hold: 'under', muzzle: [0, 0, -0.836], sight: 0.082 },
    m200: { real: 'm200', grip: [0, -0.075, 0.054], tilt: 0.25, fore: [0, -0.034, -0.21], hold: 'under', muzzle: [0, 0, -0.884], sight: 0.068 },
    vss: { real: 'vss', grip: [0, -0.08, 0.062], tilt: 0.25, fore: [0, -0.036, -0.23], hold: 'under', muzzle: [0, 0, -0.546], sight: 0.066 },
    wa2000: { real: 'wa2000', grip: [0, -0.088, 0.05], tilt: 0.15, fore: [0, -0.058, -0.19], hold: 'under', muzzle: [0, 0, -0.494], sight: 0.074 },
    m249: { real: 'm249', grip: [0, -0.085, 0.066], tilt: 0.3, fore: [0, -0.048, -0.23], hold: 'under', muzzle: [0, 0, -0.612], sight: 0.077 },
    freeze: { model: 'p38', grip: [0, -0.022, 0.068], tilt: 0.2, hold: 'wrap', muzzle: [0, 0.045, -0.15], sight: 0.064 },
    minigun: { fore: [0, 0.2, -0.16], hold: 'top', tilt: 0.1, muzzle: [0, 0.06, -0.78], sight: 0.26 },
    karambit: { muzzle: [0, -0.18, -0.05], sight: 0.1 },
    balisong: { muzzle: [0, 0.1, 0], sight: 0.1 },
    katana: { muzzle: [0, 0.02, -0.74], sight: 0.1 },
    grenade: { model: 'frag', grip: [0, -0.008, 0], muzzle: [0, 0, 0], sight: 0.1 },
    flashbang: { model: 'flashbang', grip: [0, -0.005, 0], muzzle: [0, 0, 0], sight: 0.1 },
  };

  // ---------- 모델 파일 풀기 ----------
  const bytes = (s) => { const raw = atob(s), b = new Uint8Array(raw.length); for (let i = 0; i < raw.length; i++) b[i] = raw.charCodeAt(i); return b.buffer; };
  function geometry(d) {
    const q = new Uint16Array(bytes(d.p)), u = new Uint16Array(bytes(d.u)), n = new Int8Array(bytes(d.v)), pos = new Float32Array(d.n * 3), uv = new Float32Array(d.n * 2);
    for (let i = 0; i < d.n; i++) {
      for (let k = 0; k < 3; k++) pos[i * 3 + k] = d.min[k] + q[i * 3 + k] / 65535 * d.size[k];
      for (let k = 0; k < 2; k++) uv[i * 2 + k] = d.uvb[k] + u[i * 2 + k] / 65535 * (d.uvb[k + 2] - d.uvb[k]);
    }
    const g = new THREE.BufferGeometry();
    g.setAttribute('position', new THREE.BufferAttribute(pos, 3));
    g.setAttribute('normal', new THREE.BufferAttribute(n, 3, true));
    g.setAttribute('uv', new THREE.BufferAttribute(uv, 2));
    g.setIndex(new THREE.BufferAttribute(d.big ? new Uint32Array(bytes(d.i)) : new Uint16Array(bytes(d.i)), 1));
    return g;
  }
  const texture = async (url, color) => {
    if (!url) return url;
    const t = await PICTURES.texture(THREE, url);
    t.wrapS = t.wrapT = THREE.RepeatWrapping;
    if (color) t.colorSpace = THREE.SRGBColorSpace;
    t.anisotropy = 4; t.needsUpdate = true;
    return t;
  };
  const metal = (o) => { const m = new THREE.MeshStandardMaterial(o); materials.push(m); return m; };
  const models = {};
  await Promise.all([...new Set(Object.values(DATA).map((d) => d.model).filter(Boolean))].map(async (name) => {
    const data = window.GUNS && window.GUNS[name];
    if (!data) throw new Error(`models/gun-${name}.js 파일이 없어요`);
    const mats = await Promise.all(data.tex.map(async (t) => {
      const [map, normalMap, orm] = await Promise.all([texture(t.c, true), texture(t.n), texture(t.o)]);
      return metal({ map, normalMap: normalMap || null, roughnessMap: orm || null, metalnessMap: orm || null, metalness: orm ? 1 : 0.15, roughness: orm ? 1 : 0.55 });
    }));
    models[name] = data.parts.map((p) => ({ geo: geometry(p.g), mat: mats[p.t] }));
    delete window.GUNS[name];
  }));

  const real = window.createRealGuns(THREE, RoundedBoxGeometry, mergeGeometries, metal);

  // ---------- 직접 만드는 무기의 재질 ----------
  function noise(draw, repeat = 1) {
    const c = document.createElement('canvas'); c.width = c.height = 256;
    draw(c.getContext('2d'));
    const t = new THREE.CanvasTexture(c); t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(repeat, repeat);
    return t;
  }
  const scratches = noise((g) => { // 긁힌 자국: 거칠기를 조금씩 다르게
    g.fillStyle = '#b4b4b4'; g.fillRect(0, 0, 256, 256);
    for (let i = 0; i < 1500; i++) { const v = 120 + Math.random() * 135 | 0; g.strokeStyle = `rgba(${v},${v},${v},.35)`; g.beginPath(); const x = Math.random() * 256, y = Math.random() * 256; g.moveTo(x, y); g.lineTo(x + Math.random() * 34 - 17, y + Math.random() * 5 - 2.5); g.stroke(); }
  });
  const weave = noise((g) => { // 미끄럼 방지 무늬
    g.fillStyle = '#808080'; g.fillRect(0, 0, 256, 256);
    for (let y = 0; y < 32; y++) for (let x = 0; x < 32; x++) { g.fillStyle = (x + y) % 2 ? '#b0b0b0' : '#505050'; g.fillRect(x * 8, y * 8, 7, 7); }
  });
  const steel = metal({ color: 0x33363a, metalness: 1, roughness: 0.55, roughnessMap: scratches });
  const black = metal({ color: 0x17181a, metalness: 0.7, roughness: 0.62, roughnessMap: scratches });
  const bright = metal({ color: 0xaeb4ba, metalness: 1, roughness: 0.36, roughnessMap: scratches });
  const olive = metal({ color: 0x3d4329, metalness: 0.25, roughness: 0.8, roughnessMap: scratches });
  const brass = metal({ color: 0xb98a3c, metalness: 1, roughness: 0.35 });
  const copper = metal({ color: 0xa65f38, metalness: 1, roughness: 0.4 });
  const rubber = metal({ color: 0x141414, metalness: 0, roughness: 0.85, bumpMap: weave, bumpScale: 1.2 });
  const redMetal = metal({ color: 0x8d1a14, metalness: 0.6, roughness: 0.42, roughnessMap: scratches });
  const ice = metal({ color: 0xa9e4ff, metalness: 0.1, roughness: 0.08, transparent: true, opacity: 0.62, emissive: 0x1c6f9c, emissiveIntensity: 0.35 });
  const glow = (color) => new THREE.MeshBasicMaterial({ color, toneMapped: false });
  const cyan = glow(0x39f5e4), violet = glow(0xa78bfa), green = glow(0x5dff9a), pink = glow(0xff6fc8);
  const flashMat = (() => {
    // 총구 불꽃: 크기가 제각각인 불길 몇 갈래가 겹친 모양. 가운데만 하얗고 끝은 주황색으로 흩어짐
    const c = document.createElement('canvas'); c.width = c.height = 256;
    const g = c.getContext('2d'); let r = 7; const rnd = () => (r = (r * 16807) % 2147483647) / 2147483647;
    g.translate(128, 128); g.globalCompositeOperation = 'lighter';
    const puff = (x, y, s, a, tint) => { const f = g.createRadialGradient(x, y, 0, x, y, s); f.addColorStop(0, `rgba(${tint},${a})`); f.addColorStop(0.5, `rgba(${tint},${a * 0.35})`); f.addColorStop(1, `rgba(${tint},0)`); g.fillStyle = f; g.fillRect(x - s, y - s, s * 2, s * 2); };
    for (const [a, len, wide] of [[0.2, 108, 15], [1.45, 66, 12], [2.3, 96, 14], [3.5, 74, 13], [4.45, 112, 15], [5.5, 60, 11]]) for (let k = 0; k < 15; k++) { const t = k / 14, b = a + (rnd() - 0.5) * 0.2, d = t * len; puff(Math.cos(b) * d, Math.sin(b) * d, wide * (1.35 - t) + rnd() * 5, 0.42 * (1 - t * 0.8), t < 0.4 ? '255,205,120' : '255,128,36'); }
    puff(0, 0, 62, 0.55, '255,150,50'); puff(0, 0, 40, 0.9, '255,214,140'); puff(0, 0, 22, 1, '255,252,236');
    return new THREE.SpriteMaterial({ map: new THREE.CanvasTexture(c), blending: THREE.AdditiveBlending, depthWrite: false, toneMapped: false });
  })();

  // ---------- 모양 만드는 도구 ----------
  const cache = {};
  const once = (key, make) => (cache[key] ??= make());
  const box = (w, h, d, r = 0.006) => once(`b${w},${h},${d},${r}`, () => new RoundedBoxGeometry(w, h, d, 3, r));
  const tube = (r, len, r2 = r, seg = 28) => once(`t${r},${len},${r2},${seg}`, () => new THREE.CylinderGeometry(r2, r, len, seg).rotateX(-Math.PI / 2)); // r: 뒤쪽, r2: 앞쪽
  const ring = (r, t) => once(`r${r},${t}`, () => new THREE.TorusGeometry(r, t, 10, 36));
  const add = (g, geo, m, x = 0, y = 0, z = 0) => { const o = new THREE.Mesh(geo, m); o.position.set(x, y, z); g.add(o); return o; };

  function buildMinigun(g) { // 총열 여섯 개, 모터, 탄띠, 탄약 상자
    const spin = new THREE.Group(); spin.position.set(0, 0.06, -0.47); g.add(spin);
    for (let i = 0; i < 6; i++) {
      const a = i / 6 * Math.PI * 2, x = Math.cos(a) * 0.034, y = Math.sin(a) * 0.034;
      add(spin, tube(0.0115, 0.56), steel, x, y, 0);
      add(spin, tube(0.0135, 0.03), black, x, y, -0.285);
      add(spin, tube(0.0065, 0.004), rubber, x, y, -0.302);
    }
    for (const [z, d] of [[-0.24, 0.022], [-0.05, 0.016], [0.14, 0.03]]) { add(spin, tube(0.053, d), black, 0, 0, z); add(spin, ring(0.053, 0.0035), bright, 0, 0, z); }
    add(spin, tube(0.008, 0.5), bright);
    add(g, tube(0.066, 0.1, 0.058), steel, 0, 0.06, -0.24);
    add(g, tube(0.072, 0.05), black, 0, 0.06, -0.175);
    for (let i = 0; i < 8; i++) { const a = i / 8 * Math.PI * 2; add(g, tube(0.0045, 0.012, 0.0045, 6), bright, Math.cos(a) * 0.062, 0.06 + Math.sin(a) * 0.062, -0.205); }
    add(g, box(0.112, 0.118, 0.2, 0.012), olive, 0, 0.06, -0.06);
    add(g, box(0.118, 0.02, 0.17, 0.004), black, 0, 0.09, -0.06);
    for (const z of [-0.13, 0.01]) for (const y of [0.025, 0.115]) for (const x of [-0.0575, 0.0575]) add(g, once('bolt', () => new THREE.CylinderGeometry(0.0055, 0.0055, 0.006, 6).rotateZ(Math.PI / 2)), bright, x, y, z);
    add(g, tube(0.03, 0.15), steel, 0.05, 0.135, -0.1); // 전기 모터
    add(g, tube(0.032, 0.014), bright, 0.05, 0.135, -0.17); add(g, tube(0.026, 0.02), black, 0.05, 0.135, -0.018);
    for (let i = 0; i < 5; i++) add(g, ring(0.0305, 0.0016), black, 0.05, 0.135, -0.05 - i * 0.022);
    add(g, box(0.05, 0.125, 0.045, 0.012), rubber, 0, -0.03, 0.002).rotation.x = 0.1; // 손잡이
    add(g, box(0.012, 0.03, 0.01, 0.003), bright, 0, 0.004, -0.038).rotation.x = -0.3;
    add(g, box(0.014, 0.006, 0.06, 0.002), steel, 0, -0.026, -0.055);
    add(g, box(0.09, 0.09, 0.05, 0.012), black, 0, 0.055, 0.06);
    for (const z of [-0.24, -0.08]) add(g, box(0.014, 0.07, 0.014, 0.004), steel, 0, 0.165, z); // 위쪽 손잡이
    add(g, tube(0.0145, 0.19), rubber, 0, 0.2, -0.16);
    add(g, box(0.1, 0.17, 0.2, 0.008), olive, -0.13, -0.09, -0.06); // 탄약 상자
    add(g, box(0.106, 0.014, 0.206, 0.004), olive, -0.13, -0.008, -0.06);
    add(g, box(0.004, 0.05, 0.03, 0.001), bright, -0.182, -0.02, -0.06);
    for (const z of [-0.12, 0]) add(g, box(0.004, 0.15, 0.008, 0.001), olive, -0.181, -0.095, z);
    const path = new THREE.CatmullRomCurve3([[-0.13, 0, -0.06], [-0.13, 0.05, -0.06], [-0.1, 0.085, -0.06], [-0.05, 0.075, -0.06]].map((p) => new V3(...p)));
    for (let i = 0; i <= 10; i++) { // 탄띠
      const p = path.getPoint(i / 10);
      add(g, tube(0.0058, 0.05), brass, p.x, p.y, p.z + 0.01); add(g, tube(0.0045, 0.018, 0.0008, 14), copper, p.x, p.y, p.z - 0.024); add(g, box(0.012, 0.012, 0.012, 0.002), black, p.x, p.y, p.z + 0.012);
    }
    g.userData.barrels = spin;
  }

  // 발리송(나비칼): 날과 손잡이 두 개가 핀 두 개로 이어져 따로 돌아감. 펼친 모습으로 만듦
  // 손에 쥐는 손잡이의 핀이 (0, 0)이고 손잡이는 아래로, 날은 위로 향함. 앞(-Z)이 날이 선 쪽
  function buildBalisong(g) {
    const GAP = 0.013, L = 0.116, mid = -GAP / 2; // 두 핀 사이, 손잡이 길이
    const blade = new THREE.Group(), bite = new THREE.Group(); bite.position.z = -GAP; blade.add(bite); g.add(blade);
    const flat = (at, shape, depth, m, x = 0, bevel = 0) => add(at, new THREE.ExtrudeGeometry(shape, { depth: depth - bevel * 2, bevelEnabled: bevel > 0, bevelSize: bevel, bevelOffset: -bevel, bevelThickness: bevel, bevelSegments: 3, curveSegments: 20 }).translate(0, 0, bevel - depth / 2).rotateY(Math.PI / 2), m, x); // 그림의 x가 앞(-Z)
    const pin = (at, r, w, y, z, m) => add(at, once(`pin${r},${w}`, () => new THREE.CylinderGeometry(r, r, w, 20).rotateZ(Math.PI / 2)), m, 0, y, z);
    // 손잡이: 가운데가 비어 있고 구멍이 뚫린 금속판 두 장. 그 사이로 날이 들어감
    const side = () => {
      const s = new THREE.Shape(), w = 0.0058;
      s.moveTo(-w, 0.001); s.absarc(0, 0.001, w, Math.PI, 0, true); s.lineTo(w * 0.92, -0.03); s.quadraticCurveTo(w * 0.8, -0.058, w, -0.09);
      s.lineTo(w * 1.05, -L + 0.004); s.quadraticCurveTo(w, -L, w - 0.004, -L); s.lineTo(-w + 0.004, -L); s.quadraticCurveTo(-w, -L, -w * 1.05, -L + 0.004);
      s.lineTo(-w, -0.09); s.quadraticCurveTo(-w * 0.8, -0.058, -w * 0.92, -0.03); s.closePath();
      for (const [y, r] of [[-0.021, 0.0027], [-0.037, 0.0031], [-0.0535, 0.0032], [-0.07, 0.0032], [-0.0865, 0.0031]]) { const h = new THREE.Path(); h.absarc(0, y, r, 0, Math.PI * 2); s.holes.push(h); }
      return s;
    };
    const handle = (at, latch) => {
      for (const s of [-1, 1]) {
        flat(at, side(), 0.0034, s > 0 ? gunmetal : gunmetal, s * 0.0038, 0.0007);
        pin(at, 0.0031, 0.0005, 0, 0, honed).position.x = s * 0.0057; pin(at, 0.0013, 0.0007, 0, 0, black).position.x = s * 0.0059;
        pin(at, 0.0017, 0.0005, -L + 0.0085, 0, honed).position.x = s * 0.0057;
      }
      pin(at, 0.0022, 0.0098, 0, 0, satin);
      add(at, box(0.0042, 0.012, 0.0085, 0.0008), satin, 0, -L + 0.009, 0); // 끝을 잇는 쇠
      if (latch) { add(at, box(0.0034, 0.013, 0.0036, 0.0012), honed, 0, -L - 0.004, 0.001).rotation.x = 0.16; pin(at, 0.0024, 0.006, -L - 0.0095, 0.0022, honed); }
    };
    handle(g, false); handle(bite, true);
    // 날: 앞으로 갈수록 좁아지고 끝이 뾰족함
    const V2 = (x, y) => new THREE.Vector2(x, y), c = -mid; // 그림에서 날의 가운데
    const back = new THREE.CubicBezierCurve(V2(c - 0.0082, 0.017), V2(c - 0.0084, 0.06), V2(c - 0.0072, 0.088), V2(c + 0.0012, 0.118));
    const edge = new THREE.CubicBezierCurve(V2(c + 0.0088, 0.017), V2(c + 0.0098, 0.065), V2(c + 0.0092, 0.098), V2(c + 0.0012, 0.118));
    const N = 40, rows = Array.from({ length: N + 1 }, (_, k) => {
      const t = k / N, a = back.getPoint(t), b = edge.getPoint(t), thin = 1 - 0.7 * t ** 3;
      return [[a, 0.0006], [a.clone().lerp(b, 0.16 * Math.min(1, t * 4)), 0.0016 * thin], [a.clone().lerp(b, 0.44), 0.0016 * thin], [a.clone().lerp(b, 0.87), 0.0006 * thin], [b, 0.00004]];
    });
    [satin, satin, bright, honed].forEach((m, col) => {
      const v = [], P = (k, q, s) => { const [p, w] = rows[k][q]; return [s * w, p.y, -p.x]; };
      for (let k = 0; k < N; k++) for (const s of [1, -1]) {
        const A = P(k, col, s), B = P(k + 1, col, s), C = P(k + 1, col + 1, s), D = P(k, col + 1, s);
        v.push(...(s < 0 ? [A, B, C, A, C, D] : [A, C, B, A, D, C]).flat());
      }
      if (!col) for (let k = 0; k < N; k++) { const A = P(k, 0, 1), B = P(k, 0, -1), C = P(k + 1, 0, 1), D = P(k + 1, 0, -1); v.push(...[A, C, B, B, C, D].flat()); } // 칼등
      const geo = new THREE.BufferGeometry().setAttribute('position', new THREE.Float32BufferAttribute(v, 3));
      geo.setAttribute('uv', new THREE.Float32BufferAttribute(Array.from({ length: v.length / 3 }, (_, q) => [v[q * 3 + 2] * 9, v[q * 3 + 1] * 9]).flat(), 2));
      geo.computeVertexNormals(); add(blade, geo, m);
    });
    // 날의 뿌리: 핀 두 개가 지나가는 두꺼운 쇠
    const root = new THREE.Shape(); root.moveTo(c - 0.0082, 0.0175); root.lineTo(c - 0.0104, 0.004); root.absarc(0, 0, 0.0042, Math.PI * 0.9, Math.PI * 1.6); root.lineTo(GAP, -0.0042); root.absarc(GAP, 0, 0.0042, -Math.PI * 0.5, Math.PI * 0.1); root.lineTo(c + 0.0088, 0.0175); root.closePath();
    flat(blade, root, 0.0034, satin, 0, 0.0004);
    for (const z of [mid - 0.0035, mid + 0.0035]) pin(blade, 0.0014, 0.009, 0.0092, z, honed); // 손잡이가 멈추는 핀
    return { blade, bite };
  }

  // 카람빗: 검지를 고리에 끼우고 거꾸로 쥐는 칼. 고리의 가운데가 (0, 0)이고 손잡이와 날은 아래로, 날 끝은 앞으로 휘어짐
  // 옆모습은 (앞, 위) 좌표로 그림
  const satin = metal({ color: 0x8d9298, metalness: 1, roughness: 0.42, roughnessMap: scratches });
  const honed = metal({ color: 0xe3e8ec, metalness: 1, roughness: 0.2 });
  const gunmetal = metal({ color: 0x4a5058, metalness: 1, roughness: 0.38, roughnessMap: scratches });
  const g10 = metal({ color: 0x1b1c1e, metalness: 0, roughness: 0.78, bumpScale: 1.6, bumpMap: noise((g) => { // 유리섬유를 겹쳐 깎은 결
    g.fillStyle = '#777'; g.fillRect(0, 0, 256, 256);
    for (let y = -256; y < 512; y += 10) { g.strokeStyle = y % 20 ? '#a8a8a8' : '#444'; g.lineWidth = 5; g.beginPath(); g.moveTo(0, y); g.lineTo(256, y + 128); g.stroke(); }
    for (let i = 0; i < 5000; i++) { const v = Math.random() * 255 | 0; g.fillStyle = `rgba(${v},${v},${v},.25)`; g.fillRect(Math.random() * 256, Math.random() * 256, 2, 2); }
  }, 28) });
  function buildKatana(g) { // 칼날은 -Z 쪽, 날이 선 쪽은 아래(-Y). 원점은 코등이 바로 뒤, 오른손으로 잡는 곳
    const L = 0.7, N = 64, ray = metal({ color: 0xcfc6ae, metalness: 0, roughness: 0.7, bumpMap: scratches, bumpScale: 0.6 }), cloth = metal({ color: 0x15171d, metalness: 0, roughness: 0.92, side: THREE.DoubleSide }), iron = metal({ color: 0x1d1c1b, metalness: 0.85, roughness: 0.6, roughnessMap: scratches });
    const rows = Array.from({ length: N + 1 }, (_, k) => { // 칼등, 칼등 옆, 능선, 물결무늬, 날
      const t = k / N, h = 0.031 - 0.009 * t, mid = 0.024 * t * t, tip = Math.max(0, (t - 0.94) / 0.06), top = mid + h / 2, low = mid - h / 2 + h * 0.97 * tip ** 1.8, H = top - low, thin = (1 - 0.3 * t) * (1 - 0.85 * tip ** 2), wave = (Math.sin(t * 92) * 0.35 + Math.sin(t * 57 + 1) * 0.3) * 0.0016 * (1 - tip);
      const z = -0.056 - L * t; return [[0, top + 0.0011 * thin, z], [0.0031 * thin, top, z], [0.0036 * thin, low + H * 0.66, z], [0.0017 * thin, low + H * 0.27 + wave, z], [0.00004, low, z]];
    });
    [satin, satin, bright, honed].forEach((m, c) => {
      const v = [];
      for (let k = 0; k < N; k++) for (const s of [1, -1]) { const P = (i, j) => { const q = rows[i][j]; return [q[0] * s, q[1], q[2]]; }, A = P(k, c), B = P(k + 1, c), C = P(k + 1, c + 1), D = P(k, c + 1); v.push(...(s > 0 ? [A, C, B, A, D, C] : [A, B, C, A, C, D]).flat()); }
      const geo = new THREE.BufferGeometry().setAttribute('position', new THREE.Float32BufferAttribute(v, 3));
      geo.setAttribute('uv', new THREE.Float32BufferAttribute(Array.from({ length: v.length / 3 }, (_, q) => [v[q * 3 + 1] * 9, v[q * 3 + 2] * 3]).flat(), 2)); geo.computeVertexNormals(); add(g, geo, m);
    });
    add(g, box(0.0098, 0.0345, 0.026, 0.002), brass, 0, 0, -0.066); // 날 뿌리를 감싼 쇠
    const disc = new THREE.Shape(), ears = (x, y, r) => { const h = new THREE.Path(); h.absellipse(x, y, r * 0.55, r, 0, Math.PI * 2); disc.holes.push(h); }; disc.absellipse(0, 0, 0.036, 0.039, 0, Math.PI * 2);
    for (const s of [-1, 1]) { ears(s * 0.0165, 0, 0.0115); ears(s * 0.0255, 0.013, 0.005); ears(s * 0.0255, -0.013, 0.005); }
    add(g, new THREE.ExtrudeGeometry(disc, { depth: 0.0028, bevelEnabled: true, bevelSize: 0.0012, bevelOffset: -0.0012, bevelThickness: 0.0011, bevelSegments: 3, curveSegments: 40 }), iron, 0, 0, -0.0515);
    const oval = (r, len, r2 = r) => tube(r, len, r2, 32).clone().scale(0.78, 1.12, 1);
    for (const z of [-0.0535, -0.0465]) add(g, oval(0.0205, 0.0022), brass, 0, 0, z);
    add(g, oval(0.0175, 0.018, 0.0182), iron, 0, 0, -0.037); add(g, oval(0.0152, 0.222, 0.0162), ray, 0, 0, 0.082);
    add(g, oval(0.0172, 0.02, 0.0176), iron, 0, 0, 0.202); add(g, oval(0.0135, 0.004, 0.0172), iron, 0, 0, 0.214); add(g, oval(0.0178, 0.002), brass, 0, 0, 0.1925);
    for (const s of [-1, 1]) { add(g, box(0.005, 0.008, 0.03, 0.002), brass, s * 0.0118, 0.001 * s, 0.03 + s * 0.022); add(g, once('kpeg', () => new THREE.CylinderGeometry(0.0022, 0.0022, 0.002, 14).rotateZ(Math.PI / 2)), brass, s * 0.0126, 0, -0.018); }
    const v = [], idx = []; // 손잡이를 엇갈려 감은 끈
    for (const turn of [1, -1]) for (const start of [0, Math.PI]) {
      const n = 150, first = v.length / 3;
      for (let i = 0; i <= n; i++) { const u = i / n, a = start + turn * u * Math.PI * 7, r = 0.0163 - 0.0009 * u + 0.0013 * (0.5 + 0.5 * turn * Math.cos(a * 2)), x = Math.sin(a) * r * 0.78, y = Math.cos(a) * r * 1.12, z = -0.026 + u * 0.216; for (const w of [-1, -0.5, 0.5, 1]) { const k = Math.abs(w) === 1 ? 0.95 : 1.03; v.push(x * k, y * k, z + w * 0.0062); } }
      for (let i = 0; i < n; i++) for (let j = 0; j < 3; j++) { const a = first + i * 4 + j; idx.push(a, a + 4, a + 1, a + 1, a + 4, a + 5); }
    }
    const wrap = new THREE.BufferGeometry().setAttribute('position', new THREE.Float32BufferAttribute(v, 3)); wrap.setAttribute('uv', new THREE.Float32BufferAttribute(new Array(v.length / 3 * 2).fill(0), 2)); wrap.setIndex(idx); wrap.computeVertexNormals();
    { const n = wrap.attributes.normal, p = wrap.attributes.position; for (let i = 0; i < n.count; i++) if (n.getX(i) * p.getX(i) + n.getY(i) * p.getY(i) < 0) n.setXYZ(i, -n.getX(i), -n.getY(i), -n.getZ(i)); } add(g, wrap, cloth);
  }
  function buildKarambit(g) {
    const side = (geo) => geo.rotateY(Math.PI / 2); // 그림의 x가 앞(-Z)이 됨
    const slab = (shape, depth, bevel, thick, m, x = 0) => add(g, side(new THREE.ExtrudeGeometry(shape, { depth, bevelEnabled: bevel > 0, bevelSize: bevel, bevelOffset: -bevel, bevelThickness: thick, bevelSegments: 4, curveSegments: 32 }).translate(0, 0, -depth / 2)), m, x);
    const curve = (...p) => new THREE.CubicBezierCurve(...p.map(([x, y]) => new THREE.Vector2(x, y)));
    // 날: 등은 두껍고 안쪽 날로 갈수록 얇아짐. 등, 갈아낸 면, 날 세운 면을 따로 만들어 빛이 다르게 비침
    const back = curve([-0.013, -0.1], [-0.026, -0.158], [0.006, -0.212], [0.078, -0.2]), edge = curve([0.015, -0.1], [0.012, -0.142], [0.03, -0.18], [0.078, -0.2]);
    const N = 40, rows = Array.from({ length: N + 1 }, (_, k) => {
      const t = k / N, a = back.getPoint(t), b = edge.getPoint(t), thin = 1 - 0.75 * t * t, grind = 0.42 + 0.1 * t;
      return [[a, 0.0021 * thin], [a.clone().lerp(b, 0.05), 0.0025 * thin], [a.clone().lerp(b, grind), 0.0025 * thin], [a.clone().lerp(b, 0.88), 0.0009 * thin], [b, 0.00005]];
    });
    const strip = (c, m) => {
      const v = [], P = (k, c2, s) => { const [p, w] = rows[k][c2]; return [s * w, p.y, -p.x]; };
      for (let k = 0; k < N; k++) for (const s of [1, -1]) {
        const A = P(k, c, s), B = P(k + 1, c, s), C = P(k + 1, c + 1, s), D = P(k, c + 1, s);
        v.push(...(s > 0 ? [A, B, C, A, C, D] : [A, C, B, A, D, C]).flat());
      }
      let geo = new THREE.BufferGeometry().setAttribute('position', new THREE.Float32BufferAttribute(v, 3));
      geo.setAttribute('uv', new THREE.Float32BufferAttribute(Array.from({ length: v.length / 3 }, (_, q) => [v[q * 3 + 2] * 9, v[q * 3 + 1] * 9]).flat(), 2));
      geo.computeVertexNormals();
      add(g, geo, m);
    };
    strip(0, satin); strip(1, satin); strip(2, bright); strip(3, honed);
    { // 칼등
      const v = [];
      for (let k = 0; k < N; k++) { const q = (n, s) => { const [p, w] = rows[n][0]; return [s * w, p.y, -p.x]; }; v.push(...[q(k, 1), q(k, -1), q(k + 1, 1), q(k, -1), q(k + 1, -1), q(k + 1, 1)].flat()); }
      const geo = new THREE.BufferGeometry().setAttribute('position', new THREE.Float32BufferAttribute(v, 3)); geo.computeVertexNormals(); geo.setAttribute('uv', new THREE.Float32BufferAttribute(new Array(v.length / 3 * 2).fill(0), 2));
      const m = satin.clone(); m.side = THREE.DoubleSide; materials.push(m); add(g, geo, m);
    }
    for (let k = 1; k < 7; k++) { const p = back.getPoint(k * 0.028); add(g, box(0.0046, 0.0013, 0.004, 0.0004), black, 0, p.y, -p.x - 0.0004).rotation.x = 0.2; } // 엄지가 걸리는 홈
    // 손잡이: 손가락 자리가 파인 모양
    const grip = (o) => { // o: 안쪽으로 줄이는 정도
      const s = new THREE.Shape(), f = 0.0135 - o, b = -0.0135 + o;
      s.moveTo(b + 0.003, -0.02 - o); s.bezierCurveTo(b - 0.004, -0.045, b - 0.0035, -0.08, b + 0.0005, -0.113 + o);
      s.lineTo(f + 0.003, -0.113 + o); s.quadraticCurveTo(f + 0.004, -0.104, f, -0.099); s.quadraticCurveTo(f - 0.006, -0.088, f, -0.077); s.quadraticCurveTo(f + 0.002, -0.0735, f, -0.07);
      s.quadraticCurveTo(f - 0.006, -0.059, f, -0.048); s.quadraticCurveTo(f + 0.002, -0.0445, f, -0.041); s.quadraticCurveTo(f - 0.005, -0.031, f - 0.001, -0.02 - o); s.closePath();
      return s;
    };
    slab(grip(0), 0.0046, 0, 0, satin);
    for (const s of [-1, 1]) {
      slab(grip(0.0004), 0.0009, 0, 0, redMetal, s * 0.0027);
      slab(grip(0.0004), 0.0012, 0.0034, 0.0032, g10, s * 0.0062);
      for (const y of [-0.034, -0.066, -0.1]) { // 나사
        add(g, once('kbolt', () => new THREE.CylinderGeometry(0.0033, 0.0036, 0.0014, 20).rotateZ(Math.PI / 2)), satin, s * 0.0099, y, 0.0015);
        add(g, once('khex', () => new THREE.CylinderGeometry(0.0016, 0.0016, 0.0004, 6).rotateZ(Math.PI / 2)), black, s * 0.0107, y, 0.0015);
      }
    }
    const loop = new THREE.Shape(); loop.absarc(0, 0, 0.0205, 0, Math.PI * 2); const hole = new THREE.Path(); hole.absarc(0, 0, 0.0128, 0, Math.PI * 2); loop.holes.push(hole);
    slab(loop, 0.0016, 0.0022, 0.0021, satin);
  }

  const EXTRA = { // 우리가 생각한 무기에 붙는 빛나는 부품
    laser(g) {
      add(g, tube(0.0125, 0.26), cyan, 0, 0.055, -0.27);
      for (let i = 0; i < 4; i++) add(g, ring(0.021, 0.0045), steel, 0, 0.055, -0.31 - i * 0.03);
      add(g, tube(0.026, 0.05, 0.02), black, 0, 0.055, -0.43); add(g, tube(0.0165, 0.004), cyan, 0, 0.055, -0.457);
      for (const x of [-0.0125, 0.0125]) add(g, box(0.003, 0.075, 0.016, 0.001), cyan, x, -0.05, 0.045).rotation.x = -0.12;
    },
    gravity(g) {
      add(g, once('orb', () => new THREE.SphereGeometry(0.0165, 24, 16)), violet, 0, 0, -0.132);
      for (const a of [0, Math.PI / 2]) add(g, ring(0.027, 0.003), bright, 0, 0, -0.132).rotation.set(0, a, 0);
      for (const x of [-0.0195, 0.0195]) add(g, box(0.003, 0.006, 0.08, 0.001), violet, x, 0.004, -0.004);
      for (let i = 0; i < 3; i++) add(g, ring(0.0195, 0.0025), violet, 0, 0, -0.084 - i * 0.006);
    },
    freeze(g) {
      const spike = once('spike', () => new THREE.ConeGeometry(0.008, 0.05, 6).translate(0, 0.025, 0));
      for (let i = 0; i < 13; i++) { const a = i * 2.4, z = -0.04 - i * 0.006, c = add(g, spike, ice, Math.cos(a) * 0.009, 0.045 + Math.sin(a) * 0.009, z); c.rotation.set(-1.1, 0, -a + Math.PI / 2, 'ZXY'); c.scale.setScalar(0.5 + (i * 7 % 5) * 0.14); }
      for (const [x, y, s] of [[0, 0.045, 1.3], [0.008, 0.055, 0.8], [-0.008, 0.052, 0.9]]) { const c = add(g, spike, ice, x, y, -0.1); c.rotation.x = -Math.PI / 2; c.scale.setScalar(s); }
      for (let i = 0; i < 7; i++) { const c = add(g, spike, ice, (i % 2 ? 1 : -1) * 0.006, 0.035, 0.03 - i * 0.018); c.rotation.x = Math.PI; c.scale.setScalar(0.28 + (i % 3) * 0.1); }
    },
  };

  // ---------- 손 자리. dir: 손목에서 손가락 쪽, palm: 손바닥이 보는 쪽 ----------
  const L = (x, y, z) => new V3(x, y, z).normalize();
  function handles(d, grip) {
    const t = d.hold === 'wrap' ? -0.16 : d.tilt > 0 ? d.tilt * 0.25 : d.tilt || 0, right = { p: new V3(), dir: L(-0.22, -t, -1), palm: L(-1, 0, 0.22), curl: [0.55, 0.95, 1, 1], thumb: 0.5, out: 0.03 };
    if (!d.hold) return { right, left: null };
    const at = (p) => new V3(...p).sub(grip);
    const left = {
      under: () => ({ p: at(d.fore), dir: L(0.8, 0.1, -1), palm: L(0.15, 1, 0.05), curl: [0.62, 0.66, 0.7, 0.75], thumb: 0.35, out: 0.024, along: 0.8 }),
      wrap: () => ({ p: new V3(-0.012, -0.022, -0.022), dir: L(0.4, -t - 0.02, -1), palm: L(1, 0, 0.4), curl: [0.85, 0.9, 0.95, 1], thumb: 0.3, out: 0.034 }),
      post: () => ({ p: at(d.fore), dir: L(0.3, 0.05, -1), palm: L(1, 0, 0.3), curl: [0.9, 0.95, 1, 1], thumb: 0.5, out: 0.032 }),
      top: () => ({ p: at(d.fore), dir: L(1, -0.1, -0.35), palm: L(-0.05, -1, 0), curl: [0.95, 1, 1, 1], thumb: 0.5, out: 0.03 }),
    }[d.hold]();
    if (d.hold === 'wrap') Object.assign(right, { p: new V3(0.002, 0.002 + (d.up || 0), 0), dir: L(-0.14, 0.05, -1), palm: L(-1, 0, 0.16), curl: d.thick ? [0.12, 0.86, 0.9, 0.92] : [0.12, 1, 1.06, 1.06], thumb: 0.32, point: d.point || 0.38, out: 0.03 }); // 검지는 방아쇠에, 나머지는 손잡이를 감쌈
    if (d.hold === 'wrap') return { right, left: null, help: left }; // 권총은 한 손으로 듦. 왼손은 재장전할 때만 올라옴(help)
    return { right, left };
  }

  const rocketParts = () => models.rpg[1];
  function make(id, shadow = false) {
    const d = DATA[id], g = new THREE.Group(), inner = new THREE.Group(), grip = new V3(...(d.grip || [0, 0, 0]));
    g.add(inner);
    if (d.model) models[d.model].forEach((p, i) => { const m = add(inner, p.geo, p.mat); if (id === 'rpg' && i === 1) g.userData.rocket = m; });
    if (d.real) for (const p of real.build(d.real)) add(inner, p.geo, p.mat);
    if (id === 'minigun') buildMinigun(inner);
    if (id === 'karambit') buildKarambit(inner); if (id === 'katana') buildKatana(inner);
    if (id === 'balisong') g.userData.flip = buildBalisong(inner);
    if (EXTRA[id]) EXTRA[id](inner);
    if (g.userData.barrels === undefined && inner.userData.barrels) g.userData.barrels = inner.userData.barrels;
    inner.position.copy(grip).negate();
    inner.traverse((m) => { if (m.isMesh) m.castShadow = shadow; });
    const muzzle = new THREE.Object3D(), flash = new THREE.Sprite(flashMat);
    muzzle.position.set(...d.muzzle).sub(grip);
    flash.scale.setScalar(0.34); flash.visible = false;
    muzzle.add(flash); g.add(muzzle);
    Object.assign(g.userData, { muzzle, flash, sight: d.sight - grip.y, hold: handles(d, grip) });
    if (id === 'katana') g.userData.hold = window.createKatanaMoves(THREE).create().hold; // 두 손을 앞뒤로 나란히 잡음
    return g;
  }
  function display(id, size) { // 진열용: 가운데를 맞추고 size 길이로 키움
    const g = new THREE.Group(), gun = make(id, true); gun.userData.muzzle.clear(); // 불꽃은 크기에 넣지 않음
    const b = new THREE.Box3().setFromObject(gun), s = b.getSize(new V3());
    gun.position.copy(b.getCenter(new V3())).negate();
    g.add(gun);
    g.scale.setScalar(size / Math.max(s.y, s.z));
    return g;
  }
  function rocket() { const p = rocketParts(), m = new THREE.Mesh(p.geo, p.mat), g = new THREE.Group(); p.geo.computeBoundingBox(); m.position.copy(p.geo.boundingBox.getCenter(new V3())).negate(); m.castShadow = true; g.add(m); return g; }
  function light(renderer) { // 금속에 비치는 주변 빛
    const pm = new THREE.PMREMGenerator(renderer), env = pm.fromScene(new RoomEnvironment(), 0.04).texture;
    for (const m of materials) { m.envMap = env; m.envMapIntensity = 0.45; }
    pm.dispose();
  }
  return { make, display, rocket, light };
};
