// 싸우는 맵에 올라갈 곳을 만드는 도구: 사다리, 쇠 발판(난간과 받침), 나무 발판
// 사다리는 building.ladders 에 적어 두고, game.js 의 onLadder 가 읽음. 무작위 수는 맵의 것을 쓰지 않음
window.createClimbs = (THREE, { building, solid }) => {
  const V3 = THREE.Vector3, piles = new Map(), ladders = building.ladders ??= [], DIR = { n: [0, -1], s: [0, 1], e: [1, 0], w: [-1, 0] };
  let seed = 733; const rnd = (a = 0, b = 1) => { seed = (seed * 16807) % 2147483647; return a + seed / 2147483647 * (b - a); };
  const S = window.createClimbs.shared ??= (() => { // 그림과 재질은 맵끼리 같이 씀
    const canvas = (w, h) => { const c = document.createElement('canvas'); c.width = w; c.height = h; return [c, c.getContext('2d')]; };
    const tex = (c, k, color = true) => { const t = new THREE.CanvasTexture(c); t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(k, k); t.anisotropy = 8; if (color) t.colorSpace = THREE.SRGBColorSpace; return t; };
    const worn = (base, rust, much) => { // 칠이 벗겨지고 녹이 슨 쇠. 한 장이 1.5미터
      const [c, g] = canvas(512, 512); g.fillStyle = base; g.fillRect(0, 0, 512, 512);
      for (let i = 0; i < 900; i++) { g.fillStyle = `rgba(${i % 2 ? '255,255,255' : '0,0,0'},${rnd(0.01, 0.06)})`; g.fillRect(rnd(0, 512), rnd(0, 512), rnd(2, 60), rnd(1, 4)); }
      for (let i = 0; i < 150 * much; i++) { const x = rnd(0, 512), y = rnd(0, 512), r = 2 + rnd() ** 4 * 34, q = g.createRadialGradient(x, y, 0, x, y, r); q.addColorStop(0, `rgba(${rust},.95)`); q.addColorStop(0.55, `rgba(${rust},.6)`); q.addColorStop(1, `rgba(${rust},0)`); g.fillStyle = q; for (const a of [-512, 0, 512]) for (const b of [-512, 0, 512]) if (x + a > -r && x + a < 512 + r && y + b > -r && y + b < 512 + r) { g.setTransform(1, 0, 0, 1, a, b); g.fillRect(x - r, y - r, r * 2, r * 2.6); } g.setTransform(1, 0, 0, 1, 0, 0); }
      return tex(c, 1 / 1.5);
    };
    const grate = (() => { // 구멍 뚫린 쇠 발판. 한 장이 0.5미터
      const [c, g] = canvas(256, 256); g.clearRect(0, 0, 256, 256); g.fillStyle = '#8b9094'; for (let i = 0; i < 16; i++) g.fillRect(i * 16, 0, 5, 256); for (let i = 0; i < 4; i++) { g.fillStyle = '#70757a'; g.fillRect(0, i * 64, 256, 9); } g.globalCompositeOperation = 'source-atop'; for (let i = 0; i < 60; i++) { g.fillStyle = `rgba(110,58,26,${rnd(0.1, 0.5)})`; g.beginPath(); g.arc(rnd(0, 256), rnd(0, 256), rnd(3, 26), 0, 7); g.fill(); }
      const t = tex(c, 2); return new THREE.MeshStandardMaterial({ map: t, alphaTest: 0.35, side: THREE.DoubleSide, metalness: 0.5, roughness: 0.6 });
    })();
    const steel = (base, much, rust = '104,54,26') => new THREE.MeshStandardMaterial({ map: worn(base, rust, much), metalness: 0.45, roughness: 0.62 });
    return { grate, steel: steel('#7d848a', 0.7), yellow: steel('#c08a22', 1), dark: steel('#3a4046', 1), rusty: steel('#5e4334', 3.4), green: steel('#3f6f66', 1.2) };
  })();
  // ---------- 모양 모으기: 재질마다 한 덩어리로 ----------
  function put(mat, geo, x, y, z, q) { const k = geo.index ? geo.toNonIndexed() : geo.clone(); if (q) k.applyQuaternion(q); k.translate(x, y, z); if (!piles.has(mat)) piles.set(mat, []); piles.get(mat).push(k); }
  const box = (mat, x, y, z, w, h, d, ry = 0) => { const g = new THREE.BoxGeometry(w, h, d), uv = g.attributes.uv, s = [[d, h], [d, h], [w, d], [w, d], [w, h], [w, h]], o = rnd(0, 3); for (let i = 0; i < uv.count; i++) { const [a, b] = s[i >> 2]; uv.setXY(i, uv.getX(i) * a + o, uv.getY(i) * b + o); } put(mat, g, x, y, z, ry ? new THREE.Quaternion().setFromAxisAngle(new V3(0, 1, 0), ry) : null); };
  const rod = (mat, a, b, r = 0.022, seg = 8) => { const p = new V3(...a), d = new V3(...b).sub(p), l = d.length(), g = new THREE.CylinderGeometry(r, r, l, seg), uv = g.attributes.uv, o = rnd(0, 3); for (let i = 0; i < uv.count; i++) uv.setXY(i, uv.getX(i) * 0.2 + o, uv.getY(i) * l + o); p.addScaledVector(d, 0.5); put(mat, g, p.x, p.y, p.z, new THREE.Quaternion().setFromUnitVectors(new V3(0, 1, 0), d.normalize())); };

  // 사다리. x, z: 벽에 닿는 곳, dir: 올라가는 사람이 바라보는 쪽, top: 올라설 높이
  function ladder(x, z, dir, top, { y0 = 0, mat = S.steel, wood = false, draw = true, land = 0.7, out = 0.17, cage = top - y0 > 4.4 } = {}) {
    const [fx, fz] = DIR[dir], rx = -fz, rz = fx, at = (a, y, o) => [x + rx * a - fx * o, y, z + rz * a - fz * o], w = 0.23;
    ladders.push({ x: x - fx * (out + 0.36), z: z - fz * (out + 0.36), fx, fz, yaw: Math.atan2(-fx, -fz), y0, top, land: new V3(x + fx * land, top, z + fz * land), wood });
    if (!draw) return;
    const up = top + 1.0;
    for (const s of [-1, 1]) {
      if (wood) { const [px, , pz] = at(s * w, 0, out); box(mat, px, (y0 + top + 0.7) / 2, pz, 0.075, top + 0.7 - y0, 0.075); } else {
        rod(mat, at(s * w, y0, out), at(s * w, top + 0.05, out), 0.026); rod(mat, at(s * w, top + 0.05, out), at(s * 0.31, top + 0.3, out), 0.026); rod(mat, at(s * 0.31, top + 0.3, out), at(s * 0.31, up, out), 0.026); rod(mat, at(s * 0.31, up, out), at(s * 0.31, up, -0.25), 0.026); rod(mat, at(s * 0.31, up, -0.25), at(s * 0.31, top, -0.25), 0.026); // 위에서 잡는 손잡이
        for (let y = y0 + 0.35; y < top; y += 1.25) { rod(mat, at(s * w, y, out), at(s * w, y, 0), 0.018, 6); const [px, , pz] = at(s * w, 0, 0.012); box(mat, px, y, pz, fx ? 0.02 : 0.1, 0.12, fx ? 0.1 : 0.02); }
        const [bx, , bz] = at(s * w, 0, out); box(mat, bx, y0 + 0.01, bz, 0.13, 0.02, 0.13);
      }
    }
    for (let y = y0 + 0.3; y < top + 0.05; y += 0.3) wood ? box(mat, ...at(0, y + rnd(-0.01, 0.01), out + 0.03), fx ? 0.05 : 0.6, 0.06, fx ? 0.6 : 0.05) : rod(mat, at(-w, y, out), at(w, y, out), 0.016, 7);
    if (cage) { // 높은 사다리의 등받이 테두리
      const ring = (y) => { const n = 10; for (let i = 0; i < n; i++) { const p = (k) => { const a = k / n * Math.PI; return at(Math.cos(a) * 0.4, y, out + 0.05 + Math.sin(a) * 0.74); }; rod(mat, p(i), p(i + 1), 0.014, 5); } for (const s of [-1, 1]) rod(mat, at(s * w, y, out), at(s * 0.4, y, out + 0.05), 0.014, 5); };
      const from = y0 + 2.5; let last = from; for (let y = from; y < top + 0.95; y += 0.85) { ring(y); last = y; }
      for (let i = 1; i < 6; i++) { const a = i / 6 * Math.PI; rod(mat, at(Math.cos(a) * 0.4, from, out + 0.05 + Math.sin(a) * 0.74), at(Math.cos(a) * 0.4, last, out + 0.05 + Math.sin(a) * 0.74), 0.012, 5); }
    }
  }
  // 발판. y: 밟는 높이. open: 난간이 없는 곳 [쪽, 시작, 끝] (시작과 끝이 없으면 그쪽 전부)
  function deck(x0, x1, z0, z1, y, { open = [], mat = S.steel, floor = S.grate, planks = null, legs = [], rails = true, hang = 0 } = {}) {
    const cx = (x0 + x1) / 2, cz = (z0 + z1) / 2, w = x1 - x0, d = z1 - z0; solid(cx, cz, w, y, d, y - 0.14, { stay: true, feel: planks ? 'w' : 'm' });
    if (planks) { const long = w > d, n = Math.ceil((long ? w : d) / 0.24); for (let i = 0; i < n; i++) { const a = (i + 0.5) / n; long ? box(planks, x0 + w * a, y - 0.03 + rnd(-0.008, 0.008), cz + rnd(-0.03, 0.03), w / n - 0.02, 0.05, d + rnd(-0.02, 0.08), rnd(-0.015, 0.015)) : box(planks, cx + rnd(-0.03, 0.03), y - 0.03 + rnd(-0.008, 0.008), z0 + d * a, w + rnd(-0.02, 0.08), 0.05, d / n - 0.02, rnd(-0.015, 0.015)); } } else {
      const g = new THREE.PlaneGeometry(w, d).rotateX(-Math.PI / 2), uv = g.attributes.uv; for (let i = 0; i < uv.count; i++) uv.setXY(i, uv.getX(i) * w, uv.getY(i) * d); put(floor, g, cx, y, cz);
    }
    const t = planks ? 0.12 : 0.08; for (const [a, b, l, e] of [[cx, z0 + t / 2, w, 0], [cx, z1 - t / 2, w, 0], [x0 + t / 2, cz, d, 1], [x1 - t / 2, cz, d, 1]]) box(mat, a, y - 0.12, b, e ? t : l, 0.16, e ? l : t);
    if (!planks) for (let k = 1, n = Math.round(Math.max(w, d) / 1.3); k < n; k++) w > d ? box(mat, x0 + w * k / n, y - 0.1, cz, 0.05, 0.1, d) : box(mat, cx, y - 0.1, z0 + d * k / n, w, 0.1, 0.05);
    for (const [lx, lz, foot = 0] of legs) { box(mat, lx, (y - 0.2 + foot) / 2, lz, 0.12, y - 0.2 - foot, 0.12); solid(lx, lz, 0.16, y - 0.15, 0.16, foot); if (!foot) box(mat, lx, 0.02, lz, 0.28, 0.04, 0.28); }
    if (hang) for (const hx of [x0 + 0.1, x1 - 0.1]) for (const hz of [z0 + 0.1, z1 - 0.1]) rod(mat, [hx, y, hz], [hx, hang, hz], 0.03);
    if (!rails) return;
    for (const [side, a0, a1, fixed] of [['n', x0, x1, z0], ['s', x0, x1, z1], ['w', z0, z1, x0], ['e', z0, z1, x1]]) {
      let parts = [[a0, a1]]; for (const [s, p = -1e9, q = 1e9] of open) if (s === side) parts = parts.flatMap(([a, b]) => [[a, Math.min(b, p)], [Math.max(a, q), b]].filter(([m, n]) => n - m > 0.12));
      const flat = side === 'n' || side === 's', P = (u, h) => flat ? [u, y + h, fixed] : [fixed, y + h, u];
      for (const [a, b] of parts) { const n = Math.max(1, Math.round((b - a) / 1.25)); for (let i = 0; i <= n; i++) { const u = a + (b - a) * i / n; planks ? box(mat, ...P(u, 0.5), 0.08, 1.06, 0.08) : rod(mat, P(u, -0.05), P(u, 1.05), 0.022); }
        for (const h of planks ? [0.5, 1.0] : [0.55, 1.05]) planks ? box(planks, ...P((a + b) / 2, h), flat ? b - a : 0.04, 0.1, flat ? 0.04 : b - a) : rod(mat, P(a, h), P(b, h), h > 1 ? 0.024 : 0.018); if (!planks) box(mat, ...P((a + b) / 2, 0.06), flat ? b - a : 0.012, 0.12, flat ? 0.012 : b - a);
        const m = (a + b) / 2; flat ? solid(m, fixed, b - a, y + 1.06, 0.06, y, { rail: true }) : solid(fixed, m, 0.06, y + 1.06, b - a, y, { rail: true }); }
    }
  }
  const brace = (mat, a, b, r = 0.03) => rod(mat, a, b, r);
  function finish() {
    for (const l of ladders) for (const b of building.boxes) if (Math.abs(b.h - l.top) < 0.09 && l.land.x > b.x0 - 0.05 && l.land.x < b.x1 + 0.05 && l.land.z > b.z0 - 0.05 && l.land.z < b.z1 + 0.05) { b.stay = true; l.land.y = b.h; }
    for (const [mat, list] of piles) {
      const n = list.reduce((a, g) => a + g.attributes.position.count, 0), G = new THREE.BufferGeometry(); for (const [k, s] of [['position', 3], ['normal', 3], ['uv', 2]]) { const a = new Float32Array(n * s); let o = 0; for (const g of list) { a.set(g.attributes[k].array, o); o += g.attributes[k].array.length; } G.setAttribute(k, new THREE.BufferAttribute(a, s)); }
      const ix = new Uint32Array(n); for (let i = 0; i < n; i++) ix[i] = i; G.setIndex(new THREE.BufferAttribute(ix, 1));
      const m = new THREE.Mesh(G, mat); m.castShadow = m.receiveShadow = true; m.userData.still = true; building.group.add(m); for (const g of list) g.dispose();
    }
    piles.clear();
  }
  return { ladder, deck, brace, rod, box, finish, mats: S };
};
// 밤하늘: 달과 천천히 흐르는 구름, 멀리 보이는 산과 숲. haze: 안개 색(맵의 sky 색과 같게), moon: 달이 있는 쪽
window.createNight = (THREE, { haze, moon, tint = [1, 1, 1], town = false, high = [0.02, 0.035, 0.065], cloud = [0.3, 0.36, 0.42], hills = [[118, 26, 0.8], [104, 17, 0.52]], pines = 1 }) => {
  const N = window.createNight.noise ??= (() => { // 이어 붙여도 이음매가 없는 구름 그림
    const n = 512, c = document.createElement('canvas'), g = c.getContext('2d'), out = g.createImageData(n, n), sum = new Float32Array(n * n); c.width = c.height = n; let s = 91; const r = () => (s = (s * 16807) % 2147483647) / 2147483647;
    for (let o = 0, cell = 4, amp = 0.5; o < 6; o++, cell *= 2, amp *= 0.55) { const v = Float32Array.from({ length: cell * cell }, r), k = cell / n; for (let y = 0; y < n; y++) { const fy = y * k, y0 = fy | 0, y1 = (y0 + 1) % cell, ty = fy - y0, sy = ty * ty * (3 - 2 * ty); for (let x = 0; x < n; x++) { const fx = x * k, x0 = fx | 0, x1 = (x0 + 1) % cell, tx = fx - x0, sx = tx * tx * (3 - 2 * tx), a = v[y0 * cell + x0], b = v[y1 * cell + x0]; sum[y * n + x] += amp * ((a + (v[y0 * cell + x1] - a) * sx) * (1 - sy) + (b + (v[y1 * cell + x1] - b) * sx) * sy); } } }
    for (let i = 0; i < n * n; i++) { const v = sum[i] / 1.08 * 255; out.data.set([v, v, v, 255], i * 4); } g.putImageData(out, 0, 0); const t = new THREE.CanvasTexture(c); t.wrapS = t.wrapT = THREE.RepeatWrapping; t.anisotropy = 4; return t;
  })();
  const time = { value: 0 }, V = (a) => new THREE.Vector3(...a), sky = new THREE.Mesh(new THREE.SphereGeometry(150, 48, 32), new THREE.ShaderMaterial({
    side: THREE.BackSide, depthWrite: false, fog: false, uniforms: { noise: { value: N }, time, haze: { value: new THREE.Color(haze) }, high: { value: V(high) }, cloud: { value: V(cloud) }, moon: { value: V(moon).normalize() }, tint: { value: V(tint) } },
    vertexShader: 'varying vec3 d; void main() { d = position; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }',
    fragmentShader: `uniform sampler2D noise; uniform float time; uniform vec3 haze, high, cloud, moon, tint; varying vec3 d;
      float h(vec2 p) { return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453); }
      void main() {
        vec3 v = normalize(d); float y = max(v.y, 0.0), md = max(dot(v, moon), 0.0);
        vec3 c = mix(haze * 0.8, high, pow(y, 0.5));
        vec2 q = v.xz / (y + 0.16); vec2 a = q * 0.11 + vec2(time * 0.0016, time * 0.0007), b = q * 0.31 - vec2(time * 0.0011, -time * 0.002);
        float n = texture2D(noise, a).r * 0.68 + texture2D(noise, b).r * 0.32, cover = smoothstep(0.44, 0.66, n), thick = smoothstep(0.5, 0.8, n);
        vec2 g = vec2(atan(v.x, v.z) * 70.0, v.y * 100.0), id = floor(g); float s = step(0.986, h(id));
        c += vec3(0.8, 0.86, 1.0) * s * smoothstep(0.24, 0.0, length(fract(g) - 0.5)) * smoothstep(0.1, 0.35, y) * h(id + 3.0) * (1.0 - cover);
        vec3 face = tint * vec3(0.95, 0.97, 1.0) * (0.78 + 0.3 * texture2D(noise, (v.xy - moon.xy) * 9.0).r); c = mix(c, face, smoothstep(0.99905, 0.99925, md));
        vec3 lit = cloud * (0.16 + 0.5 * pow(md, 5.0) + 1.5 * pow(md, 60.0)) * (1.25 - 0.75 * thick);
        c = mix(c, lit, cover * (0.9 - 0.25 * smoothstep(0.995, 0.9995, md)));
        c += tint * vec3(0.42, 0.5, 0.6) * (0.35 * pow(md, 220.0) + 0.12 * pow(md, 24.0));
        gl_FragColor = vec4(mix(haze, c, smoothstep(0.03, 0.4, v.y)), 1.0);
        #include <colorspace_fragment>
      }` }));
  sky.frustumCulled = false; sky.renderOrder = -10; const m4 = (o) => { o.onBeforeRender = (r, s, c) => { time.value = performance.now() / 1000; const e = c.matrixWorld.elements; o.matrixWorld.setPosition(e[12], e[13], e[14]); o.modelViewMatrix.multiplyMatrices(c.matrixWorldInverse, o.matrixWorld); }; }; m4(sky);
  const all = new THREE.Group(); all.add(sky); let seed = 57; const rnd = (a, b) => { seed = (seed * 16807) % 2147483647; return a + seed / 2147483647 * (b - a); };
  if (town) { // 불이 거의 꺼진 도시의 검은 모습. 몇 집만 희미하게 켜져 있음
    const w = 4096, hh = 512, c = document.createElement('canvas'), fog = '#' + new THREE.Color(haze).getHexString(); c.width = w; c.height = hh; const g = c.getContext('2d');
    for (const [n, shade, lo, hi] of [[90, '#121118', 150, 330], [120, '#0b0a0f', 90, 230]]) for (let i = 0; i < n; i++) {
      const x = Math.round(rnd(0, w)), bw = Math.round(rnd(26, 84)), bh = Math.round(rnd(lo, hi) * (rnd(0, 1) > 0.9 ? 1.35 : 1)), lit = rnd(0, 1) > 0.72;
      for (const o of [-w, 0, w]) { if (x + o + bw < 0 || x + o > w) continue; g.fillStyle = shade; g.fillRect(x + o, hh - bh, bw, bh); if (bw > 60) g.fillRect(x + o + bw * 0.4, hh - bh - 26, 3, 26); }
      if (lit) for (let k = 0; k < 4; k++) { const wx = x + 5 + Math.floor(rnd(0, bw / 9 - 1)) * 9, wy = hh - bh + 9 + Math.floor(rnd(0, bh / 18)) * 12; g.fillStyle = k % 3 ? '#8a5a26' : '#7a2018'; g.fillRect(wx % w, wy, 4, 6); }
    }
    const q = g.createLinearGradient(0, hh * 0.55, 0, hh); q.addColorStop(0, fog + '00'); q.addColorStop(1, fog); g.globalCompositeOperation = 'source-atop'; g.fillStyle = q; g.fillRect(0, 0, w, hh);
    const t = new THREE.CanvasTexture(c); t.wrapS = THREE.RepeatWrapping; t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8;
    const ring = new THREE.Mesh(new THREE.CylinderGeometry(122, 122, 52, 64, 1, true), new THREE.MeshBasicMaterial({ map: t, alphaTest: 0.5, side: THREE.BackSide, fog: false, toneMapped: false, depthWrite: false })); ring.position.y = 10; ring.frustumCulled = false; ring.renderOrder = -9; all.add(ring);
  }
  hills.forEach(([R, tall, dim], k) => { // 산등성이와 전나무 숲의 검은 모습
    const w = 4096, hh = 256, c = document.createElement('canvas'); c.width = w; c.height = hh; const g = c.getContext('2d'), f = rnd(0, 6), line = (x) => { const a = x / w * Math.PI * 2; return hh * (0.4 + 0.13 * Math.sin(a * 3 + f) + 0.08 * Math.sin(a * 7 + f * 2) + 0.05 * Math.sin(a * 17 + f)); };
    g.fillStyle = '#fff'; g.beginPath(); g.moveTo(0, hh); for (let x = 0; x <= w; x += 4) g.lineTo(x, hh - line(x)); g.lineTo(w, hh); g.fill();
    for (let i = 0; i < 900 * pines; i++) { const x = rnd(0, w), t = rnd(14, 40) * (k ? 1.5 : 0.8), b = t * rnd(0.2, 0.3); for (const o of [-w, 0, w]) { if (x + o < -40 || x + o > w + 40) continue; const X = x + o, y0 = hh - line(x) + 5; g.beginPath(); g.moveTo(X, y0 - t); for (let j = 1; j <= 6; j++) { g.lineTo(X + b * j / 6, y0 - t + t * j / 6); g.lineTo(X + b * j / 6 * 0.55, y0 - t + t * j / 6 - 1); } for (let j = 6; j >= 1; j--) { g.lineTo(X - b * j / 6 * 0.55, y0 - t + t * j / 6 - 1); g.lineTo(X - b * j / 6, y0 - t + t * j / 6); } g.fill(); } }
    const t = new THREE.CanvasTexture(c); t.wrapS = THREE.RepeatWrapping; t.anisotropy = 8;
    const geo = new THREE.CylinderGeometry(R, R, tall, 64, 6, true), at = geo.attributes.uv, col = new Float32Array(at.count * 3); for (let i = 0; i < at.count; i++) { const v = Math.min(1, at.getY(i) * 2.2), q = v * v * (3 - 2 * v), m = 1 / dim * (1 - q) + q; col.set([m, m, m], i * 3); } geo.setAttribute('color', new THREE.BufferAttribute(col, 3)); // 아래쪽은 안개에 잠김
    const ring = new THREE.Mesh(geo, new THREE.MeshBasicMaterial({ map: t, color: new THREE.Color(haze).multiplyScalar(dim), alphaTest: 0.5, vertexColors: true, side: THREE.BackSide, fog: false, toneMapped: false })); ring.position.y = tall / 2 - 1.5; ring.frustumCulled = false; ring.renderOrder = -9 + k; ring.material.depthWrite = false; all.add(ring);
  });
  return all;
};
