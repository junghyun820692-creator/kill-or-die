// 진짜 같은 불: 불길, 연기, 불티를 한 번에 그림 (그리는 횟수 1번)
// 알갱이마다 구름 무늬로 모양을 만들고, 나이가 들수록 노란색에서 주황, 검붉은색으로 식으면서 찢어지듯 사라짐
window.createFireKit = (THREE) => {
  const MAX = 800, FIRE = 0, SMOKE = 1, EMBER = 2, WIND = 3, DUST = 4, FOAM = 5, PUFF = 10, CHIP = 20; // PUFF, CHIP: 총알이 맞은 자리의 먼지와 부스러기. 뒤에 색 번호를 더함
  const TINT = { s: 0, w: 1, m: 2, d: 3, c: 4, sand: 5, glass: 6, blood: 7 };
  const V3 = THREE.Vector3, rand = (a, b) => a + Math.random() * (b - a);

  // ---------- 이어지는 구름 무늬 ----------
  const noise = (() => {
    const N = 256, out = new Uint8Array(N * N * 4);
    for (let c = 0; c < 2; c++) {
      const sum = new Float32Array(N * N);
      for (let cells = 5, amp = 1; cells <= 80; cells *= 2, amp *= 0.55) {
        const g = Float32Array.from({ length: cells * cells }, Math.random), s = (t) => t * t * (3 - 2 * t);
        for (let y = 0; y < N; y++) {
          const v = y / N * cells, j = Math.floor(v), fy = s(v - j), j0 = j * cells, j1 = (j + 1) % cells * cells;
          for (let x = 0; x < N; x++) {
            const u = x / N * cells, i = Math.floor(u), fx = s(u - i), i1 = (i + 1) % cells;
            sum[y * N + x] += amp * ((g[j0 + i] * (1 - fx) + g[j0 + i1] * fx) * (1 - fy) + (g[j1 + i] * (1 - fx) + g[j1 + i1] * fx) * fy);
          }
        }
      }
      let lo = Infinity, hi = -Infinity;
      for (const v of sum) { lo = Math.min(lo, v); hi = Math.max(hi, v); }
      for (let i = 0; i < sum.length; i++) out[i * 4 + c] = (sum[i] - lo) / (hi - lo) * 255;
    }
    const t = new THREE.DataTexture(out, N, N);
    t.wrapS = t.wrapT = THREE.RepeatWrapping; t.magFilter = THREE.LinearFilter; t.minFilter = THREE.LinearMipmapLinearFilter; t.generateMipmaps = true; t.needsUpdate = true;
    return t;
  })();

  const geo = new THREE.InstancedBufferGeometry();
  geo.setAttribute('position', new THREE.Float32BufferAttribute([-1, -1, 0, 1, -1, 0, 1, 1, 0, -1, 1, 0], 3));
  geo.setIndex([0, 1, 2, 0, 2, 3]);
  const attr = ['iPlace', 'iMove', 'iState'].map((n) => { const a = new THREE.InstancedBufferAttribute(new Float32Array(MAX * 4), 4); a.setUsage(THREE.DynamicDrawUsage); geo.setAttribute(n, a); return a; });
  geo.instanceCount = 0;
  const material = new THREE.ShaderMaterial({
    uniforms: { cloud: { value: noise }, day: { value: 1 } }, transparent: true, depthWrite: false, side: THREE.DoubleSide,
    blending: THREE.CustomBlending, blendSrc: THREE.OneFactor, blendDst: THREE.OneMinusSrcAlphaFactor, blendEquation: THREE.AddEquation,
    vertexShader: `
      attribute vec4 iPlace, iMove, iState; // 자리와 크기, 움직임과 늘어남, (나이 0~1, 씨앗, 종류, 진하기)
      varying vec2 vP; varying vec4 vS;
      void main() {
        vP = position.xy; vS = iState;
        vec4 c = viewMatrix * vec4(iPlace.xyz, 1.0);
        vec2 m = (viewMatrix * vec4(iMove.xyz, 0.0)).xy;
        float l = length(m);
        vec2 up = l > 0.001 ? m / l : vec2(0.0, 1.0);
        c.xy += (vec2(up.y, -up.x) * position.x + up * position.y * (1.0 + l * iMove.w)) * iPlace.w;
        gl_Position = projectionMatrix * c;
      }`,
    fragmentShader: `
      uniform sampler2D cloud; uniform float day; varying vec2 vP; varying vec4 vS;
      vec3 tint(float k) { // 돌, 나무, 쇠, 흙, 천, 모래, 유리, 피
        return k < 0.5 ? vec3(0.21, 0.2, 0.185) : k < 1.5 ? vec3(0.2, 0.125, 0.065) : k < 2.5 ? vec3(0.13, 0.13, 0.135) : k < 3.5 ? vec3(0.1, 0.075, 0.045) : k < 4.5 ? vec3(0.17, 0.155, 0.135) : k < 5.5 ? vec3(0.3, 0.22, 0.135) : k < 6.5 ? vec3(0.3, 0.42, 0.36) : vec3(0.1, 0.006, 0.004);
      }
      vec3 puff(float k) { vec3 c = tint(k); return k > 6.5 ? c : mix(c, vec3(dot(c, vec3(0.33))), 0.45) * 0.52; } // 먼지는 부스러기보다 어둡고 흐린 색
      vec3 heat(float t) { // 온도에 따른 불빛 색
        vec3 c = mix(vec3(0.10, 0.008, 0.001), vec3(1.0, 0.13, 0.012), smoothstep(0.0, 0.35, t));
        c = mix(c, vec3(2.3, 0.72, 0.09), smoothstep(0.3, 0.68, t));
        return mix(c, vec3(4.2, 2.5, 0.85), smoothstep(0.66, 1.0, t));
      }
      void main() {
        float r = length(vP), age = vS.x, seed = vS.y;
        if (r > 1.0) discard;
        vec3 col; float a;
        if (vS.z > 19.5) { // 부스러기: 울퉁불퉁한 조각. 피는 둥근 방울
          float k = vS.z - 20.0, g = atan(vP.y, vP.x), wet = step(6.5, k), edge = mix(0.66 + 0.2 * sin(g * 3.0 + seed * 40.0) + 0.12 * sin(g * 5.0 - seed * 70.0), 0.85, wet);
          a = (1.0 - smoothstep(edge - 0.16, edge, r)) * smoothstep(1.0, 0.75, age);
          col = tint(k) * (0.55 + 0.75 * smoothstep(-0.7, 0.8, vP.y + vP.x * 0.5) + wet * 1.6 * smoothstep(0.35, 0.0, length(vP - vec2(-0.25, 0.35)))) * mix(day, 1.0, wet * 0.6) * a;
        } else if (vS.z > 1.5 && vS.z < 2.5) { // 불티
          a = pow(1.0 - r, 1.6); col = vec3(7.0, 2.4, 0.4) * a * (1.0 - age); a = 0.0;
        } else {
          float s = sin(seed * 6.283), k = cos(seed * 6.283);
          vec2 q = mat2(k, -s, s, k) * vP * 0.17, o = vec2(seed * 7.13, seed * 3.71);
          vec2 w = texture2D(cloud, q * 0.8 + o.yx + vec2(0.0, age * 0.12)).rg - 0.5;
          float n = texture2D(cloud, q * 1.15 + o + w * 0.22).r;
          float body = 1.0 - smoothstep(0.1, 1.0, r);
          if (vS.z < 0.5) {
            float d = body * 1.3 + (n - 0.5) * 1.9 - mix(0.12, 1.15, age * age);
            a = smoothstep(0.02, 0.4, d) * smoothstep(1.0, 0.82, age) * vS.w;
            float t = clamp(d * 0.62 + (1.0 - age) * 0.42 - 0.12 - (1.0 - vS.w) * 0.9, 0.0, 1.0);
            col = heat(t) * a;
            col += vec3(0.02, 0.09, 0.4) * a * smoothstep(0.07, 0.0, age) * step(0.95, vS.w); // 총구 바로 앞의 파란 불
            a *= 0.62;
          } else {
            float d = body * 1.2 + (n - 0.5) * 1.5 - 0.2 - age * 0.35;
            a = smoothstep(0.0, 0.7, d) * smoothstep(0.0, 0.15, age) * (1.0 - age) * vS.w;
            col = (vS.z > 9.5 ? puff(vS.z - 10.0) * day : vS.z > 4.5 ? vec3(0.22, 0.235, 0.245) : vS.z > 3.5 ? vec3(0.105, 0.09, 0.068) : vS.z > 2.5 ? vec3(0.26, 0.29, 0.32) : mix(vec3(0.16, 0.05, 0.015), vec3(0.028), smoothstep(0.0, 0.35, age))) * a;
          }
        }
        gl_FragColor = vec4(col, a);
        #include <tonemapping_fragment>
        #include <colorspace_fragment>
      }`,
  });
  const mesh = new THREE.Mesh(geo, material);
  mesh.frustumCulled = false; mesh.renderOrder = 6;
  const light = new THREE.PointLight(0xff7a2c, 0, 15, 1.5); // 하나만, 늘 켜 둠 (불빛 수가 바뀌면 화면이 멈칫함)
  const group = new THREE.Group(); group.add(mesh, light);

  // ---------- 알갱이 ----------
  const live = [], free = Array.from({ length: MAX }, () => ({ p: new V3(), v: new V3() })), pools = [];
  let much = 1;
  function put(kind, p, v, life, size, grow, o = {}) {
    const q = free.pop();
    if (!q) return null;
    q.p.copy(p); q.v.copy(v);
    Object.assign(q, { kind, life, age: 0, size, grow, seed: Math.random(), drag: 1.5, rise: 0, alpha: 1, stretch: 0, stop: Infinity, gone: 0, turb: 0, cool: 0 }, o);
    live.push(q);
    return q;
  }
  const v = new V3(), p = new V3(), often = (rate, dt) => { const n = rate * much * dt; return Math.floor(n) + (Math.random() < n % 1 ? 1 : 0); };

  // 총구에서 뿜는 불. dir: 방향, reach: 닿는 거리, stop: 벽까지의 거리
  function jet(from, dir, reach, stop, dt, carry) {
    const speed = reach * 3;
    for (let i = often(120, dt); i > 0; i--) {
      v.set(rand(-1, 1), rand(-1, 1), rand(-1, 1)).multiplyScalar(0.055).add(dir).normalize().multiplyScalar(speed * rand(0.85, 1.08)).add(carry);
      const q = put(FIRE, from, v, rand(0.5, 0.72), 0.035, rand(0.62, 0.95), { drag: 2.2, rise: 3.4, stretch: 0.05, stop, turb: 7, seat: true });
      if (q) { const t = Math.random() * dt; q.p.addScaledVector(v, t); q.age = t; q.gone = v.length() * t; }
    }
    for (let i = often(16, dt); i > 0; i--) { p.copy(from).addScaledVector(dir, Math.min(stop, reach) * rand(0.5, 0.95)); p.y += 0.35; put(SMOKE, p, v.set(rand(-0.5, 0.5), rand(1, 1.8), rand(-0.5, 0.5)).addScaledVector(dir, 2), rand(1, 1.7), 0.3, rand(0.9, 1.4), { rise: 0.8, alpha: 0.4, turb: 1 }); }
    for (let i = often(26, dt); i > 0; i--) put(EMBER, from, v.set(rand(-0.16, 0.16), rand(-0.1, 0.2), rand(-0.16, 0.16)).add(dir).multiplyScalar(speed * rand(0.4, 0.85)), rand(0.5, 1.1), rand(0.01, 0.02), 0, { drag: 1.3, rise: -2.5, stretch: 0.25, stop, turb: 9 });
  }
  const pilot = (at) => { if (Math.random() < 0.5) put(FIRE, at, v.set(rand(-0.05, 0.05), 0.3, rand(-0.05, 0.05)), 0.13, 0.012, 0.022, { rise: 2 }); }; // 총구의 작은 불씨
  // 몸이나 바닥에 붙은 불
  function burn(at, dt, rate, size, carry) {
    for (let i = often(rate, dt); i > 0; i--) {
      p.set(rand(-1, 1), rand(-0.6, 0.6), rand(-1, 1)).multiplyScalar(size * 0.45).add(at);
      v.set(rand(-0.25, 0.25), rand(0.7, 1.5), rand(-0.25, 0.25)); if (carry) v.addScaledVector(carry, 0.6);
      put(FIRE, p, v, rand(0.36, 0.7), size * 0.3, size * rand(0.22, 0.48), { drag: 0.7, rise: 2.8, stretch: 0.75, turb: 3, cool: 0.2 });
    }
    for (let i = often(rate * 0.09, dt); i > 0; i--) put(SMOKE, p.copy(at).setY(at.y + size * 1.6), v.set(rand(-0.2, 0.2), rand(0.9, 1.4), rand(-0.2, 0.2)), rand(1.1, 1.8), size * 0.5, size * 1.7, { rise: 0.6, alpha: 0.34, turb: 1 });
    for (let i = often(rate * 0.12, dt); i > 0; i--) put(EMBER, at, v.set(rand(-0.7, 0.7), rand(1.2, 2.8), rand(-0.7, 0.7)), rand(0.6, 1.3), rand(0.007, 0.014), 0, { rise: 0.8, stretch: 0.3, turb: 6 });
  }
  function pool(at, time) { // 불길이 닿은 곳에 잠깐 남는 불 (모습만, 아프지 않음)
    const near = pools.find((q) => q.p.distanceTo(at) < 0.7);
    if (near) { near.time = Math.max(near.time, time); return; }
    if (pools.length >= 10) pools.shift();
    pools.push({ p: at.clone(), time });
  }
  function wind(from, dir, speed) {
    for (let i = 0; i < 26; i++) put(WIND, from, v.set(rand(-0.4, 0.4), rand(-0.4, 0.4), rand(-0.4, 0.4)).add(dir).multiplyScalar(speed * rand(0.4, 1)), rand(0.35, 0.7), 0.08, rand(0.7, 1.2), { drag: 3, alpha: 0.3, stretch: 0.06 });
  }

  function dust(at, radius, count) { // 땅을 칠 때 사방으로 퍼지는 흙먼지
    for (let i = 0; i < count; i++) {
      const a = Math.random() * Math.PI * 2, s = Math.sin(a), c = Math.cos(a), r = Math.random() * radius * 0.35;
      put(DUST, p.set(at.x + s * r, 0.2, at.z + c * r), v.set(s, rand(0.1, 0.45), c).multiplyScalar(radius * rand(1, 2.6)), rand(0.6, 1.3), 0.25, rand(0.8, 1.7), { drag: 3.2, alpha: 0.5, rise: 0.4 });
    }
  }
  const side = new V3(), UP = new V3(0, 1, 0);
  // 총알이 벽이나 바닥에 맞은 자리. n: 벽이 바라보는 쪽, kind: 재질, power: 세기
  function hit(at, n, kind, power = 1) {
    const t = TINT[kind] ?? 0, k = power * (0.4 + 0.6 * much); n ||= UP;
    const out = (spread, lo, hi) => v.set(rand(-1, 1), rand(-1, 1), rand(-1, 1)).multiplyScalar(spread).add(n).multiplyScalar(rand(lo, hi));
    if (kind !== 'm') for (let i = Math.round(3 * k); i > 0; i--) put(PUFF + t, p.copy(at).addScaledVector(n, 0.03), out(0.45, 0.5, 2.6), rand(0.45, 1), 0.03, rand(0.16, 0.36) * (0.7 + power * 0.3), { drag: 5, rise: 0.12, alpha: kind === 'c' ? 0.4 : 0.62, turb: 0.5 });
    for (let i = Math.round((kind === 'm' ? 2 : kind === 'c' ? 2 : 7) * k); i > 0; i--) put(CHIP + t, p.copy(at).addScaledVector(n, 0.02), out(0.75, 1.2, 4.2).addScaledVector(UP, rand(0, 1.4)), rand(0.3, 0.65), rand(0.004, 0.014) * (kind === 'w' ? 1.15 : 1), 0, { drag: 0.6, rise: -9.8, stretch: kind === 'w' ? 0.35 : 0.06 });
    if (kind === 'm' || kind === 's' && Math.random() < 0.35) for (let i = Math.round((kind === 'm' ? 9 : 3) * k); i > 0; i--) put(EMBER, p.copy(at).addScaledVector(n, 0.02), out(0.8, 2, 7.5), rand(0.1, 0.32), rand(0.004, 0.009), 0, { drag: 2, rise: -8, stretch: 0.32 });
  }
  // 적이 맞은 자리: 옅은 안개와 작은 방울. dir: 총알이 날아간 쪽
  function blood(at, dir, power = 1) {
    const k = power * (0.4 + 0.6 * much), t = TINT.blood;
    for (let i = Math.round(2.4 * k); i > 0; i--) put(PUFF + t, at, v.set(rand(-0.5, 0.5), rand(-0.2, 0.5), rand(-0.5, 0.5)).addScaledVector(dir, i % 2 ? -0.5 : 1.2), rand(0.25, 0.5), 0.04, rand(0.12, 0.26), { drag: 4, alpha: 0.7, turb: 0.4 });
    for (let i = Math.round(8 * k); i > 0; i--) put(CHIP + t, at, side.set(rand(-1, 1), rand(-0.3, 1.2), rand(-1, 1)).multiplyScalar(1.3).addScaledVector(dir, i % 3 ? rand(0.4, 3) : -rand(0.4, 1.6)), rand(0.3, 0.6), rand(0.005, 0.014), 0, { drag: 0.7, rise: -9.8, stretch: 0.22 });
  }
  function foam(at, dt, power, radius) { // 소화기에서 뿜어져 나와 뭉게뭉게 머무는 하얀 연기
    for (let i = often(46 * power, dt); i > 0; i--) { const a = Math.random() * 6.283, s = Math.sqrt(Math.random()) * radius * (power > 0.9 ? 1.9 : 0.5); if (power <= 0.9) p.set(at.x + Math.sin(a) * radius * 0.6 * Math.random(), rand(0.3, 1.5), at.z + Math.cos(a) * radius * 0.6 * Math.random()); else p.copy(at); put(FOAM, p, v.set(Math.sin(a) * s, rand(0.2, 1.5), Math.cos(a) * s), rand(2.4, 4), 0.35, rand(1.2, 1.9), { drag: 1.9, rise: 0.05, alpha: 1, turb: 0.25 }); }
  }
  function blast(at, radius) { // 폭발: 하얗게 터지는 불덩이가 검은 연기로 바뀌며 솟음
    const k = radius / 5;
    for (let i = 0; i < 34; i++) { v.set(rand(-1, 1), rand(-0.25, 1), rand(-1, 1)).normalize().multiplyScalar(radius * rand(0.5, 3.2)); put(FIRE, p.copy(at).addScaledVector(v, 0.02), v, rand(0.32, 0.75), 0.5 * k, rand(1, 2.1) * k, { drag: 6.5, rise: 5, turb: 4, seat: true }); }
    for (let i = 0; i < 20; i++) { v.set(rand(-1, 1), rand(0, 1.1), rand(-1, 1)).multiplyScalar(radius * rand(0.5, 1.5)); put(SMOKE, p.copy(at).addScaledVector(v, 0.05), v, rand(1.3, 2.8), 0.5 * k, rand(1.6, 3) * k, { drag: 3.2, rise: 1.5, alpha: 0.62, turb: 1.2 }); }
    for (let i = 0; i < 46; i++) { v.set(rand(-1, 1), rand(-0.1, 1.3), rand(-1, 1)).normalize().multiplyScalar(rand(5, 17)); put(EMBER, at, v, rand(0.4, 1.3), rand(0.014, 0.034), 0, { drag: 1.4, rise: -9, stretch: 0.22, turb: 3 }); }
    for (let i = 0; i < 9; i++) { v.set(rand(-1, 1), rand(0.1, 0.8), rand(-1, 1)).multiplyScalar(radius * rand(0.2, 0.7)); put(DUST, p.copy(at).addScaledVector(v, 0.12), v, rand(3, 5.5), 0.6 * k, rand(1.8, 3) * k, { drag: 2.6, rise: 0.42, alpha: 0.34, turb: 0.35 }); } // 터진 뒤에도 천천히 피어오르는 연기
    if (at.y < 1.6) dust(at, radius * 0.8, 22);
    flare.p.copy(at); flare.power = 90; lit = 90; light.position.copy(at);
  }
  // 총을 쏜 순간: 불빛이 손과 벽을 번쩍 비추고, 옅은 연기와 불티가 남음. size: 총의 세기
  const snap = { p: new V3(), power: 0 };
  function muzzle(at, dir, size, bright = 1) {
    snap.p.copy(at).addScaledVector(dir, 0.3); snap.power = 5.5 * size * bright;
    if (Math.random() < 0.35 + size * 0.4) put(SMOKE, p.copy(at).addScaledVector(dir, 0.06), v.copy(dir).multiplyScalar(rand(0.8, 1.6)).add(new V3(0, 0.25, 0)), rand(0.45, 0.8), 0.03, rand(0.16, 0.3) * size, { drag: 3, rise: 0.5, alpha: 0.3, turb: 0.6 });
    for (let i = Math.floor(size * 2 * Math.random() + 0.4); i > 0; i--) put(EMBER, at, v.set(rand(-0.3, 0.3), rand(-0.2, 0.3), rand(-0.3, 0.3)).add(dir).multiplyScalar(rand(3, 7)), rand(0.08, 0.2), rand(0.003, 0.006), 0, { drag: 4, rise: -3, stretch: 0.3 });
  }
  const flare = { p: new V3(), power: 0 };
  const glow = { p: new V3(), power: 0 }; let lit = 0;
  const shine = (at, power) => { if (power > glow.power) { glow.power = power; glow.p.copy(at); } }; // 가장 밝은 불 하나가 주변을 비춤
  function update(dt, time, amount) {
    much = amount;
    for (let i = pools.length - 1; i >= 0; i--) {
      const q = pools[i];
      if ((q.time -= dt) <= 0) { pools.splice(i, 1); continue; }
      burn(q.p, dt, 22, 0.42 * Math.min(1, q.time + 0.25)); shine(q.p, 7 * Math.min(1, q.time));
    }
    const now = time * 3;
    for (let i = live.length - 1; i >= 0; i--) {
      const q = live[i];
      if ((q.age += dt) >= q.life) { free.push(q); live[i] = live[live.length - 1]; live.pop(); continue; }
      const t = q.age / q.life, k = Math.exp(-q.drag * dt);
      q.v.multiplyScalar(k); q.v.y += q.rise * (q.kind === FIRE ? t : 1) * dt;
      if (q.turb) { const a = q.turb * t * dt * 2; q.v.x += Math.sin(q.p.y * 3.1 + now + q.seed * 9) * a; q.v.y += Math.sin(q.p.x * 2.7 + q.p.z * 2.3 + now * 1.3) * a * 0.6; q.v.z += Math.cos(q.p.y * 2.9 - now + q.seed * 9) * a; }
      const go = q.v.length() * dt;
      if (q.gone + go > q.stop - 0.12) { // 벽이나 바닥에 부딪히면 옆과 위로 번짐
        q.stop = Infinity;
        const s = Math.min(q.v.length() * 0.3, 4); q.v.set(rand(-1, 1), rand(0.1, 0.9), rand(-1, 1)).multiplyScalar(s);
      } else { q.p.addScaledVector(q.v, dt); q.gone += go; }
      if (q.kind !== EMBER && q.seat) q.p.y = Math.max(q.p.y, (q.size + q.grow * Math.sqrt(t)) * 0.35);
      else if (q.p.y < 0.02) { q.p.y = 0.02; q.v.y = Math.abs(q.v.y) * 0.3; }
    }
    // 연기를 먼저, 불을 그 위에
    let n = 0; const [A, B, C] = attr.map((x) => x.array);
    for (let pass = 0; pass < 2; pass++) for (const q of live) {
      if ((q.kind === SMOKE || q.kind === WIND || q.kind === DUST || q.kind === FOAM || q.kind >= PUFF) !== (pass === 0)) continue;
      const t = q.age / q.life, j = n++ * 4;
      A[j] = q.p.x; A[j + 1] = q.p.y; A[j + 2] = q.p.z; A[j + 3] = q.kind === EMBER ? q.size : q.size + q.grow * (q.kind === FIRE ? Math.pow(t, 0.75) : Math.sqrt(t));
      B[j] = q.v.x; B[j + 1] = q.v.y; B[j + 2] = q.v.z; B[j + 3] = q.stretch;
      C[j] = t; C[j + 1] = q.seed; C[j + 2] = q.kind; C[j + 3] = q.alpha - q.cool;
    }
    geo.instanceCount = n;
    for (const a of attr) { a.clearUpdateRanges(); if (n) { a.addUpdateRange(0, n * 4); a.needsUpdate = true; } }
    if (flare.power > 1) { flare.power *= Math.exp(-7 * dt); shine(flare.p, flare.power); }
    lit += (glow.power - lit) * (1 - Math.exp(-(glow.power > lit ? 20 : 7) * dt));
    if (glow.power) { if (light.intensity < 0.5) light.position.copy(glow.p); else light.position.lerp(glow.p, 1 - Math.exp(-14 * dt)); }
    light.intensity = lit < 0.05 ? 0 : lit * (1 + Math.sin(time * 31) * 0.12 + Math.sin(time * 47 + 1) * 0.1 + Math.sin(time * 13) * 0.08);
    light.color.setHex(snap.power > lit ? 0xffb878 : 0xff7a2c); // 총구 불빛은 노르스름하게
    if (snap.power > 0.05) { if (lit < 3) light.position.copy(snap.p); light.intensity += snap.power; snap.power *= Math.exp(-34 * dt); }
    glow.power = 0;
  }
  function clear() { free.push(...live); live.length = pools.length = 0; geo.instanceCount = 0; light.intensity = lit = glow.power = flare.power = snap.power = 0; }
  return { group, light, hit, blood, day: (k) => { material.uniforms.day.value = k; }, dust, blast, foam, muzzle, jet, pilot, burn, pool, wind, shine, update, clear, get count() { return live.length; } };
};
