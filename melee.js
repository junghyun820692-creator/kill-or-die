// 두 손으로 쓰는 근접 무기: 카타나, 큰 낫, 전기톱, 도끼, 못 박힌 야구 방망이, 방패. 모양과 움직임을 모두 직접 만듦
// 모든 무기는 -Z 쪽으로 뻗고, 날이 선 쪽은 -Y. 원점은 오른손으로 잡는 곳
(() => {
  // 자세 한 줄: [오른손 자리], [무기가 뻗은 쪽], [날이 선 쪽]
  // up: 들어 올리는 시간, end: 다 벤 때, stay: 멈춰 있는 때, back: 처음 자세로 돌아온 때 (초). style: 오른쪽 클릭 공격에 쓰는 베기
  const KINDS = {
    katana: {
      time: [0.055, 0.18, 0.27, 0.52], left: 0.13, trail: [[0, 0.005, -0.34], [0, 0.024, -0.75]],
      idle: [[0.085, -0.25, -0.41], [-0.3, 0.64, -0.71], [-0.62, -0.5, -0.6]], guard: [[0.14, -0.17, -0.4], [-0.55, 0.82, -0.16], [-0.6, -0.3, -0.74]],
      cuts: [
        [[[0.19, -0.07, -0.33], [0.4, 0.86, 0.06], [-0.5, 0, -0.85]], [[0.06, -0.13, -0.5], [0.05, 0.3, -0.95], [-0.7, -0.7, -0.2]], [[-0.08, -0.33, -0.43], [-0.8, -0.04, -0.6], [-0.5, -0.6, 0.65]]], // 오른쪽 위에서 왼쪽 아래로
        [[[-0.07, -0.24, -0.4], [-0.86, 0.02, -0.5], [0.5, 0.1, -0.86]], [[0.05, -0.2, -0.51], [-0.02, 0.1, -0.99], [1, 0.25, 0]], [[0.19, -0.12, -0.42], [0.8, 0.34, -0.48], [0.5, 0.3, 0.8]]], // 왼쪽에서 오른쪽으로 올려 베기
        [[[0.05, 0.04, -0.34], [0.1, 0.92, 0.36], [0, 0.36, -0.92]], [[0.035, -0.1, -0.53], [0.02, 0.36, -0.93], [0, -0.93, -0.36]], [[0.03, -0.35, -0.47], [-0.06, -0.06, -0.99], [0, -0.98, 0.1]]], // 위에서 아래로
      ],
    },
    scythe: { // 넓게 휘두름
      time: [0.11, 0.27, 0.36, 0.66], left: 0.24, rise: 0.016, trail: [[0, -0.1, -0.74], [0, -0.52, -0.62]],
      idle: [[0.13, -0.24, -0.43], [0.02, 0.8, -0.6], [-0.8, -0.1, -0.6]],
      cuts: [
        [[[0.2, -0.17, -0.38], [0.86, 0.2, -0.47], [-0.47, 0, -0.88]], [[0.08, -0.2, -0.52], [0.12, 0.05, -0.99], [-0.99, -0.1, -0.1]], [[-0.06, -0.25, -0.44], [-0.72, 0, -0.69], [-0.6, -0.1, 0.75]]], // 오른쪽에서 왼쪽으로 크게
        [[[0.13, -0.02, -0.36], [0.4, 0.9, 0.05], [-0.4, 0.1, -0.9]], [[0.07, -0.13, -0.5], [0.12, 0.42, -0.9], [-0.55, -0.75, -0.4]], [[0, -0.28, -0.46], [-0.45, 0, -0.89], [-0.6, -0.75, 0.3]]], // 위에서 비스듬히 아래로
      ],
    },
    axe: { // 느리고 묵직함
      time: [0.26, 0.4, 0.58, 1.08], left: 0.2, trail: [[0, -0.02, -0.4], [0, -0.13, -0.46]],
      idle: [[0.11, -0.27, -0.42], [-0.3, 0.72, -0.62], [-0.45, -0.5, -0.72]],
      cuts: [
        [[[0.13, 0.03, -0.32], [0.28, 0.86, 0.42], [0, 0.42, -0.9]], [[0.06, -0.08, -0.5], [0.05, 0.42, -0.9], [-0.1, -0.9, -0.42]], [[0.01, -0.34, -0.46], [-0.1, -0.06, -0.99], [-0.1, -0.98, 0.06]]], // 머리 위에서 내려찍기
        [[[0.2, -0.05, -0.34], [0.72, 0.68, 0.1], [-0.3, 0, -0.95]], [[0.08, -0.15, -0.51], [0.08, 0.2, -0.98], [-0.9, -0.4, -0.15]], [[-0.07, -0.29, -0.43], [-0.78, 0.02, -0.62], [-0.55, -0.4, 0.72]]], // 옆에서 찍기
        [[[0.22, -0.14, -0.34], [0.93, 0.12, -0.35], [-0.35, 0, -0.94]], [[0.08, -0.17, -0.52], [0.05, 0.04, -1], [-1, 0, -0.05]], [[-0.09, -0.19, -0.42], [-0.93, 0.05, -0.35], [-0.35, 0, 0.94]]], // 한 바퀴 돌려 베기
      ], style: 2,
    },
    bat: { // 세게 휘둘러 날려 보냄
      time: [0.11, 0.23, 0.34, 0.66], left: 0.085, trail: [[0, 0, -0.34], [0, 0, -0.66]],
      idle: [[0.14, -0.24, -0.41], [0.02, 0.88, -0.47], [-0.5, -0.4, -0.8]],
      cuts: [
        [[[0.21, -0.09, -0.34], [0.72, 0.68, 0.16], [-0.5, 0, -0.86]], [[0.08, -0.15, -0.52], [0.1, 0.1, -0.99], [-1, 0, -0.1]], [[-0.08, -0.16, -0.42], [-0.82, 0.24, -0.5], [-0.5, 0, 0.86]]],
        [[[0.08, 0.03, -0.34], [0.2, 0.92, 0.32], [0, 0.32, -0.94]], [[0.05, -0.1, -0.52], [0.04, 0.38, -0.92], [0, -0.92, -0.38]], [[0.02, -0.33, -0.46], [-0.1, -0.04, -0.99], [0, -0.98, 0.05]]],
      ],
    },
    chainsaw: { // 휘두르지 않고 앞으로 내밀어 계속 벰. guard: 톱이 도는 동안의 자세
      time: [0, 0, 0, 0], trail: null, cuts: [],
      idle: [[0.21, -0.3, -0.3], [-0.5, 0.32, -0.8], [0.35, -0.94, 0]], guard: [[0.17, -0.25, -0.38], [-0.36, 0.24, -0.9], [0.45, -0.89, 0]],
    },
    shield: { // 늘 앞을 가리고, 왼쪽 클릭으로 밀침
      time: [0.07, 0.16, 0.24, 0.5], trail: null,
      idle: [[0.02, -0.465, -0.44], [0, 0.04, -1], [0, -1, 0]],
      cuts: [[[[0.03, -0.38, -0.37], [0.06, 0.14, -0.98], [0, -1, 0]], [[0.02, -0.31, -0.6], [0, 0.02, -1], [0, -1, 0]], [[0.02, -0.29, -0.66], [0, 0, -1], [0, -1, 0]]]],
    },
  };

  window.createMeleeMoves = function (THREE, kind) {
    const V3 = THREE.Vector3, M = new THREE.Matrix4(), K = KINDS[kind], unit = (x, y, z) => new V3(x, y, z).normalize(), clamp = THREE.MathUtils.clamp;
    const key = ([p, b, e]) => { const z = new V3(...b).normalize().negate(), y = new V3(...e).negate(); y.addScaledVector(z, -y.dot(z)).normalize(); return { p: new V3(...p), q: new THREE.Quaternion().setFromRotationMatrix(M.makeBasis(new V3().crossVectors(y, z), y, z)) }; };
    const IDLE = key(K.idle), GUARD = key(K.guard || K.idle), CUTS = K.cuts.map((c) => c.map(key)), [UP, END, STAY, BACK] = K.time, LIGHT = CUTS.length - (K.style ? 1 : 0);
    const soft = (a, b, t) => THREE.MathUtils.smoothstep(t, a, b), from = { p: new V3(), q: new THREE.Quaternion() }, arm = new V3(), inv = new THREE.Quaternion();
    const around = (side) => ({ p: new V3(0, side > 0 ? 0 : K.rise || 0, side > 0 ? -0.006 : K.left), dir: new V3(), palm: unit(-side, 0.1, 0), curl: [0.66, 0.76, 0.82, 0.86], thumb: 0.62, out: 0.026, along: 0.9 }); // 막대를 감싸 쥔 손
    const HOLD = {
      chainsaw: () => ({ right: { ...around(1), dir: unit(-0.1, -0.55, -0.83) }, left: { p: new V3(-0.02, 0.085, -0.17), dir: unit(0.15, -0.3, -0.94), palm: unit(0.1, -0.94, 0.3), curl: [0.66, 0.76, 0.82, 0.86], thumb: 0.62, out: 0.026, along: 0.9 } }),
      shield: () => ({ right: { p: new V3(0.1, 0.01, 0), dir: unit(-0.3, 0.1, -0.95), palm: unit(-0.95, 0, 0.3), curl: [0.66, 0.76, 0.82, 0.86], thumb: 0.62, out: 0.026, along: 0.9 }, left: { p: new V3(-0.1, 0.01, 0), dir: unit(0.3, 0.1, -0.95), palm: unit(0.95, 0, 0.3), curl: [0.66, 0.76, 0.82, 0.86], thumb: 0.62, out: 0.026, along: 0.9 } }),
    }[kind];
    const create = () => wrists({ hold: HOLD ? HOLD() : { right: around(1), left: around(-1) }, last: 9, style: -1, guard: 0, clash: 9, time: 0, p: IDLE.p.clone(), q: IDLE.q.clone(), p0: IDLE.p.clone(), q0: IDLE.q.clone() });
    function wrists(s) { // 무기의 방향이 바뀌어도 팔뚝이 아래에서 올라오도록 손목을 꺾음
      if (HOLD) return s;
      inv.copy(s.q).invert();
      for (const [h, side] of [[s.hold.right, 1], [s.hold.left, -1]]) { arm.set(-side * 0.25, 0.35, -0.9).applyQuaternion(inv); const a = clamp(Math.atan2(-arm.y, -arm.z) + 0.4, 0.5, 1.05); h.dir.set(-side * 0.1, -Math.sin(a), -Math.cos(a)).normalize(); }
      return s;
    }
    // cut: 공격한 뒤 지난 시간, guard: 막거나 톱을 돌리는 중인지, heavy: 오른쪽 클릭 공격인지
    function move(s, cut, guard, dt, heavy) {
      if (cut < s.last && CUTS.length) { s.style = heavy && K.style ? K.style : (s.style + 1) % LIGHT; s.p0.copy(s.p); s.q0.copy(s.q); } s.last = cut; s.clash += dt; s.time += dt;
      s.guard += ((guard ? 1 : 0) - s.guard) * (1 - Math.exp(-(guard ? 26 : 11) * dt));
      from.p.copy(IDLE.p).lerp(GUARD.p, s.guard); from.q.copy(IDLE.q).slerp(GUARD.q, s.guard);
      if (cut < BACK && s.style >= 0) {
        const [a, b, c] = CUTS[s.style];
        if (cut < UP) { const k = soft(0, UP, cut); s.p.copy(s.p0).lerp(a.p, k); s.q.copy(s.q0).slerp(a.q, k); } else {
          const u = clamp((cut - UP) / (END - UP), 0, 1), k = u * (1.5 - 0.5 * u); // 처음에 가장 빠르고 끝에서 멈춤
          if (k < 0.5) { s.p.copy(a.p).lerp(b.p, k * 2); s.q.copy(a.q).slerp(b.q, k * 2); } else { s.p.copy(b.p).lerp(c.p, k * 2 - 1); s.q.copy(b.q).slerp(c.q, k * 2 - 1); }
          const r = soft(STAY, BACK, cut); s.p.lerp(from.p, r); s.q.slerp(from.q, r);
        }
      } else { s.p.copy(from.p); s.q.copy(from.q); }
      if (kind === 'chainsaw') { const k = 0.0006 + 0.0024 * s.guard, t = s.time; s.p.x += Math.sin(t * 83) * k; s.p.y += Math.sin(t * 97 + 1) * k; s.p.z += Math.sin(t * 9) * 0.008 * s.guard; } // 엔진의 떨림
      if (s.clash < 0.25) { const k = Math.exp(-s.clash * 16) * (kind === 'shield' ? 1 : s.guard); s.p.z += 0.05 * k; s.p.x += Math.sin(s.clash * 70) * 0.012 * k; s.q.multiply(from.q.setFromAxisAngle(from.p.set(1, 0, 0.5).normalize(), (kind === 'shield' ? 0.06 : 0.16) * k)); } // 총알이 부딪힌 순간 밀렸다 돌아옴
      wrists(s);
    }
    return { create, move, trail: K.trail && K.trail.map((p) => new V3(...p)), swing: (cut) => !!K.trail && cut > UP && cut < STAY };
  };

  // 모양. kit: guns.js의 재료와 도구
  window.createMelee = function (THREE, { metal, scratches, add, box, tube, once, satin, honed, bright, steel, black, brass, rubber, gunmetal, redMetal, merge }) {
    const wood = (color) => metal({ color, metalness: 0, roughness: 0.72, bumpMap: scratches, bumpScale: 0.9 });
    const ash = wood(0x6b4a2c), dark = wood(0x3a2a1e), worn = wood(0x8a6a44), rust = metal({ color: 0x5b3a28, metalness: 0.75, roughness: 0.75, roughnessMap: scratches }), iron = metal({ color: 0x2b2a29, metalness: 0.9, roughness: 0.6, roughnessMap: scratches });
    const tape = metal({ color: 0x1a1a1c, metalness: 0, roughness: 0.95 }), paint = metal({ color: 0x7a2410, metalness: 0.25, roughness: 0.5, roughnessMap: scratches }), clear = metal({ color: 0x9fb4bd, metalness: 0.1, roughness: 0.12, transparent: true, opacity: 0.22, side: THREE.DoubleSide, depthWrite: false });
    // 단면을 길을 따라 이어 붙임. rows: [[x, y, z], ...]의 줄. 닫힌 단면
    function skin(g, rows, m, caps = true) {
      const v = [], uv = [], idx = [], n = rows[0].length;
      rows.forEach((r, i) => { for (let j = 0; j <= n; j++) { v.push(...r[j % n]); uv.push(j / n, i * 0.12); } });
      for (let i = 0; i < rows.length - 1; i++) for (let j = 0; j < n; j++) { const a = i * (n + 1) + j, b = a + n + 1; idx.push(a, a + 1, b, a + 1, b + 1, b); }
      if (caps) for (const i of [0, rows.length - 1]) { const at = v.length / 3; rows[i].forEach((p) => { v.push(...p); uv.push(0.5, 0.5); }); for (let j = 1; j < n - 1; j++) idx.push(...(i ? [at, at + j, at + j + 1] : [at, at + j + 1, at + j])); }
      const geo = new THREE.BufferGeometry().setAttribute('position', new THREE.Float32BufferAttribute(v, 3)).setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2)); geo.setIndex(idx); geo.computeVertexNormals();
      const N = geo.attributes.normal; for (let i = 0; i < rows.length; i++) { const a = i * (n + 1), b = a + n, x = N.getX(a) + N.getX(b), y = N.getY(a) + N.getY(b), z = N.getZ(a) + N.getZ(b), l = Math.hypot(x, y, z) || 1; N.setXYZ(a, x / l, y / l, z / l); N.setXYZ(b, x / l, y / l, z / l); } // 이음매가 안 보이게
      return add(g, geo, m);
    }
    const oval = (x, y, z, rx, ry, n = 18) => Array.from({ length: n }, (_, j) => { const a = j / n * Math.PI * 2; return [x + Math.sin(a) * rx, y + Math.cos(a) * ry, z]; }); // +Z에서 -Z로 이어 가면 겉이 바깥을 봄
    const shaft = (g, list, m, n) => skin(g, list.map(([z, y, rx, ry = rx]) => oval(0, y, z, rx, ry, n)), m);
    // 얇은 날: 등, 가운데, 날의 줄. 왼쪽과 오른쪽 면을 따로 만듦. line(t): [등 y z, 날 y z, 두께]
    function blade(g, line, N, face, sharp, bevel = 0.3) {
      const rows = Array.from({ length: N + 1 }, (_, k) => { const [ay, az, by, bz, w] = line(k / N), at = (u, t) => [w * t, ay + (by - ay) * u, az + (bz - az) * u]; return [at(0, 0.7), at(0.12, 1), at(1 - bevel, 0.8), at(1, 0.02)]; });
      [[0, 1, face], [1, 2, face], [2, 3, sharp]].forEach(([c, d, m]) => { const v = []; for (let k = 0; k < N; k++) for (const s of [1, -1]) { const P = (i, j) => [rows[i][j][0] * s, rows[i][j][1], rows[i][j][2]], A = P(k, c), B = P(k + 1, c), C = P(k + 1, d), D = P(k, d); v.push(...(s > 0 ? [A, C, B, A, D, C] : [A, B, C, A, C, D]).flat()); } flat(g, v, m); });
      const v = []; for (let k = 0; k < N; k++) { const a = rows[k][0], b = rows[k + 1][0]; v.push(-a[0], a[1], a[2], a[0], a[1], a[2], b[0], b[1], b[2], -a[0], a[1], a[2], b[0], b[1], b[2], -b[0], b[1], b[2]); } flat(g, v, face); // 등
    }
    function flat(g, v, m) {
      const geo = new THREE.BufferGeometry().setAttribute('position', new THREE.Float32BufferAttribute(v, 3)); geo.setAttribute('uv', new THREE.Float32BufferAttribute(Array.from({ length: v.length / 3 }, (_, q) => [v[q * 3 + 1] * 6, v[q * 3 + 2] * 4]).flat(), 2)); geo.computeVertexNormals(); return add(g, geo, m);
    }
    const plate = (pts, depth, r = 0.0015, holes = []) => { const s = new THREE.Shape(pts.map(([z, y]) => new THREE.Vector2(z, y))); for (const [x, y, q] of holes) { const h = new THREE.Path(); h.absarc(x, y, q, 0, Math.PI * 2); s.holes.push(h); } return new THREE.ExtrudeGeometry(s, { depth: depth - r * 2, bevelEnabled: true, bevelSize: r, bevelOffset: -r, bevelThickness: r, bevelSegments: 2, curveSegments: 20 }).translate(0, 0, r - depth / 2).rotateY(Math.PI / 2); }; // 옆에서 본 모양. 가로는 앞쪽(-Z)이 +
    const bolt = (g, x, y, z, r = 0.005, m = bright) => { for (const s of [-1, 1]) add(g, once(`mb${r}`, () => new THREE.CylinderGeometry(r, r * 1.15, 0.004, 12).rotateZ(Math.PI / 2)), m, s * x, y, z); };
    const wrap = (g, z0, z1, r, m, pitch = 0.013) => { const n = Math.round((z1 - z0) / pitch); for (let i = 0; i < n; i++) { const o = add(g, tube(r, pitch * 1.1, r * 0.985, 20), m, 0, 0, z0 + (i + 0.5) * pitch); o.rotation.x = 0.1; } }; // 비스듬히 감은 천

    const BUILD = {
      scythe(g) {
        const bend = (z) => 0.03 * Math.sin((z + 0.1) * 3.4); // 살짝 휜 나무 자루
        shaft(g, Array.from({ length: 30 }, (_, i) => { const z = 0.44 - i / 29 * 1.2; return [z, bend(z) - bend(0), 0.0158 - 0.0018 * (i / 29) + 0.0006 * Math.sin(i * 1.9)]; }), ash);
        const y0 = (z) => bend(z) - bend(0); wrap(g, -0.06, 0.055, 0.0178, tape); { const q = new THREE.Group(); q.position.y = y0(0.3); g.add(q); wrap(q, 0.24, 0.36, 0.0178, tape); }
        add(g, tube(0.019, 0.026, 0.018, 20), iron, 0, y0(0.43), 0.43); add(g, tube(0.0205, 0.075, 0.019, 20), iron, 0, y0(-0.73), -0.725); add(g, tube(0.022, 0.01, 0.022, 20), rust, 0, y0(-0.69), -0.69); bolt(g, 0.02, y0(-0.72), -0.735, 0.006); bolt(g, 0.02, y0(-0.7), -0.708, 0.005);
        // 날: 자루 끝에서 아래로 나와 뒤쪽으로 길게 휨
        const Y = y0(-0.73), arc = (t) => { const a = -0.1 + t * 1.32, R = 0.47; return [Y - 0.005 - R * Math.sin(a + 0.1) * 1.16, -0.735 + R * (1 - Math.cos(a + 0.1)) * 0.72 - 0.05 * Math.sin(t * Math.PI)]; };
        blade(g, (t) => { const [y, z] = arc(t), w = 0.066 * Math.pow(1 - t, 0.62) * (0.72 + 0.28 * Math.min(1, t * 6)) + 0.0008, [y2, z2] = arc(Math.min(1, t + 0.01)), [y1, z1] = arc(Math.max(0, t - 0.01)), l = Math.hypot(y2 - y1, z2 - z1), ny = (z2 - z1) / l, nz = -(y2 - y1) / l; return [y, z, y + ny * w, z + nz * w, 0.0042 * (1 - t * 0.75)]; }, 46, iron, honed, 0.34);
        { const o = add(g, box(0.014, 0.085, 0.03, 0.004), iron, 0, Y - 0.03, -0.73); o.rotation.x = 0.1; }
      },
      axe(g) {
        shaft(g, Array.from({ length: 26 }, (_, i) => { const t = i / 25, z = 0.29 - t * 0.82; return [z, 0.012 * Math.sin(t * 5.2 + 0.4) - 0.012 * Math.sin(0.354 * 5.2 + 0.4) - (t < 0.1 ? (0.1 - t) * 0.16 : 0), 0.0125 + 0.002 * (t < 0.1 ? 1 : 0), 0.0185 + (t < 0.1 ? (0.1 - t) * 0.07 : 0)]; }), worn);
        const y = 0.012 * Math.sin(0.93 * 5.2 + 0.4) - 0.012 * Math.sin(0.354 * 5.2 + 0.4);
        // 머리: 자루를 감싼 쇠와 넓게 퍼지는 날, 뒤쪽은 뭉툭함
        add(g, plate([[0.425, 0.03], [0.505, 0.03], [0.507, -0.034], [0.423, -0.034]].map(([a, b]) => [a, b + y]), 0.036, 0.004), paint); add(g, box(0.03, 0.05, 0.062, 0.005), iron, 0, y + 0.05, -0.465); add(g, box(0.034, 0.012, 0.066, 0.004), satin, 0, y + 0.076, -0.465);
        const edge = (t) => { const a = (t - 0.5) * 2; return [0.465 + a * 0.088 + 0.006, -0.158 + 0.026 * a * a]; }; // 둥근 날
        const root = (t) => [0.465 + (t - 0.5) * 0.072, -0.03];
        blade(g, (t) => { const [z1, y1] = root(t), [z2, y2] = edge(t); return [y1 + y, -z1, y2 + y, -z2, 0.0135]; }, 24, paint, honed, 0.26);
        for (const t of [0, 1]) { const [z1, y1] = root(t), [z2, y2] = edge(t), d = [[0.0135 * 0.7, 0], [0.0135, 0.12], [0.0135 * 0.8, 0.74], [0.0003, 1]].map(([w, u]) => [w, y + y1 + (y2 - y1) * u, -(z1 + (z2 - z1) * u)]), v = []; for (let i = 0; i < 3; i++) { const A = d[i], B = d[i + 1], a = [-A[0], A[1], A[2]], b = [-B[0], B[1], B[2]]; v.push(...(t ? [A, a, B, a, b, B] : [A, B, a, a, B, b]).flat()); } flat(g, v, paint); } // 날의 위아래 옆면
        add(g, box(0.02, 0.03, 0.012, 0.003), dark, 0, y, -0.528); add(g, box(0.004, 0.026, 0.006, 0.001), bright, 0, y, -0.5345); bolt(g, 0.0195, y - 0.002, -0.465, 0.006);
        wrap(g, -0.06, 0.05, 0.0155, tape); g.children.slice(-8).forEach((o) => { o.scale.y = 1.32; });
      },
      bat(g) {
        shaft(g, [[0.142, 0, 0.006], [0.14, 0, 0.0205], [0.13, 0, 0.0235], [0.12, 0, 0.0195], [0.108, 0, 0.0145], [0.05, 0, 0.0135], [-0.06, 0, 0.0135], [-0.16, 0, 0.0155], [-0.27, 0, 0.0205], [-0.38, 0, 0.0275], [-0.47, 0, 0.0318], [-0.58, 0, 0.0335], [-0.645, 0, 0.033], [-0.667, 0, 0.0285], [-0.679, 0, 0.018], [-0.682, 0, 0.004]], worn, 26);
        wrap(g, -0.075, 0.105, 0.0153, tape);
        for (const [z, r] of [[-0.345, 0.0268], [-0.352, 0.0273], [-0.5, 0.0336], [-0.508, 0.0338]]) { const o = add(g, once(`bw${r}`, () => new THREE.TorusGeometry(r, 0.0017, 6, 30)), iron, 0, 0, z); o.rotation.y = 0.05; } // 감은 철사
        const spike = once('spk', () => new THREE.ConeGeometry(0.0026, 0.05, 8).translate(0, 0.025, 0)), head = once('sph', () => new THREE.CylinderGeometry(0.0052, 0.0052, 0.002, 10)), up = new THREE.Vector3(0, 1, 0), out = new THREE.Vector3();
        for (let i = 0; i < 22; i++) { const a = i * 2.4, z = -0.39 - (i * 0.0122) % 0.262, r = 0.0278 + 0.005 * Math.min(1, (-z - 0.38) / 0.1), tilt = ((i * 7) % 5 - 2) * 0.09; out.set(Math.sin(a), Math.cos(a), tilt).normalize(); for (const [geo, m, s, d] of [[spike, i % 3 ? iron : rust, 1, r - 0.005], [head, rust, -1, r + 0.0006]]) { const o = add(g, geo, m, out.x * d * s, out.y * d * s, z - tilt * r * s); o.quaternion.setFromUnitVectors(up, out); } } // 한쪽으로 들어가 반대쪽으로 튀어나온 못
      },
      chainsaw(g) {
        // 몸통과 엔진
        add(g, box(0.1, 0.1, 0.19, 0.018), paint, 0.012, -0.012, -0.165); add(g, box(0.086, 0.05, 0.12, 0.016), paint, 0.012, 0.045, -0.15); add(g, box(0.104, 0.03, 0.2, 0.008), black, 0.012, -0.065, -0.165);
        for (let i = 0; i < 7; i++) add(g, box(0.03, 0.062, 0.0042, 0.001), satin, 0.052, 0.012, -0.095 - i * 0.0095); // 식힘판
        add(g, tube(0.039, 0.016, 0.039, 30), black, -0.046, -0.012, -0.15).rotation.y = Math.PI / 2; for (let i = 0; i < 8; i++) { const o = add(g, box(0.003, 0.028, 0.004, 0.001), gunmetal, -0.055, -0.012, -0.15); o.rotation.x = i * Math.PI / 4; o.translateY(0.018); } // 시동 줄 덮개
        add(g, box(0.05, 0.05, 0.034, 0.008), gunmetal, 0.03, -0.01, -0.275); add(g, tube(0.009, 0.03, 0.007, 14), rust, 0.063, -0.012, -0.272).rotation.y = -Math.PI / 2; // 배기관
        add(g, tube(0.014, 0.014, 0.014, 18), black, -0.02, 0.075, -0.12).rotation.x = Math.PI / 2; add(g, tube(0.011, 0.012, 0.011, 18), redMetal, 0.03, 0.075, -0.13).rotation.x = Math.PI / 2;
        // 뒤 손잡이: 오른손으로 쥐는 고리
        shaft(g, [[0.075, -0.004, 0.0165], [0.06, 0, 0.0175], [0, 0, 0.0155, 0.0175], [-0.05, 0.002, 0.0165, 0.019], [-0.085, 0.004, 0.02, 0.024]], rubber, 16);
        { const o = add(g, box(0.026, 0.09, 0.022, 0.008), black, 0, -0.045, 0.07); o.rotation.x = 0.1; } add(g, box(0.032, 0.016, 0.17, 0.006), black, 0, -0.086, -0.01); add(g, box(0.008, 0.02, 0.03, 0.003), steel, 0, -0.024, -0.035).rotation.x = 0.35;
        // 앞 손잡이: 왼손으로 잡는 굽은 관
        { const V = (x, y, z) => new THREE.Vector3(x, y, z), c = new THREE.CatmullRomCurve3([V(-0.058, -0.05, -0.17), V(-0.078, 0.02, -0.17), V(-0.062, 0.078, -0.17), V(-0.02, 0.087, -0.17), V(0.04, 0.086, -0.17), V(0.07, 0.07, -0.17), V(0.066, 0.03, -0.17)]); add(g, new THREE.TubeGeometry(c, 36, 0.0115, 12), rubber); }
        { const o = add(g, box(0.1, 0.062, 0.006, 0.0025), black, 0.0, 0.09, -0.235); o.rotation.x = -0.25; } // 손 가리개
        // 긴 판과 톱날 사슬
        const X = 0.03, len = 0.4, h = 0.031, y = -0.012, bar = []; for (let i = 0; i <= 16; i++) { const a = Math.PI / 2 - i / 16 * Math.PI; bar.push([0.29 + len - h + Math.cos(a) * h, y + Math.sin(a) * h]); } bar.push([0.27, y - h], [0.27, y + h]);
        add(g, plate(bar, 0.0062, 0.0008, [[0.29 + len - h, y, 0.005], [0.36, y, 0.007]]), bright, X);
        const L = len - h, loop = 2 * L + Math.PI * h, n = 40, link = [], at = (d) => { d = (d % loop + loop) % loop; if (d < L) return [0.29 + d, y + h, 0]; d -= L; if (d < Math.PI * h) { const a = Math.PI / 2 - d / h; return [0.29 + L + Math.cos(a) * h, y + Math.sin(a) * h, a - Math.PI / 2]; } d -= Math.PI * h; return [0.29 + L - d, y - h, -Math.PI]; };
        const chains = [0, 1].map((half) => { const v = []; for (let i = 0; i < n; i++) { const [a, b, r] = at((i + half / 2) * loop / n), c = Math.cos(r), s = Math.sin(r), w = loop / n * 0.42, tall = i % 2 ? 0.0115 : 0.0075, side = i % 4 === 1 ? 0.0012 : i % 4 === 3 ? -0.0012 : 0; // 톱니는 하나 걸러 크고 좌우로 벌어짐
          const P = (x, u, k) => [X + x + side, b + s * u + c * k, -(a + c * u - s * k)], q = [P(-0.0035, -w, -0.002), P(0.0035, -w, -0.002), P(0.0035, w, -0.002), P(-0.0035, w, -0.002), P(-0.0032, -w * 0.9, tall * 0.55), P(0.0032, -w * 0.9, tall * 0.55), P(0.0022, w * 0.95, tall), P(-0.0022, w * 0.95, tall)];
          for (const [e, f, k, m] of [[4, 5, 6, 7], [1, 0, 4, 5].reverse(), [2, 1, 5, 6].reverse(), [3, 2, 6, 7].reverse(), [0, 3, 7, 4].reverse()]) v.push(...q[e], ...q[f], ...q[k], ...q[e], ...q[k], ...q[m]); } return flat(g, v, half ? satin : gunmetal); });
        g.userData.chains = chains; chains[1].visible = false;
        add(g, box(0.02, 0.085, 0.075, 0.012), black, 0.052, -0.014, -0.262); for (const z of [-0.245, -0.275]) { const o = add(g, tube(0.0055, 0.006, 0.0055, 6), bright, 0.064, -0.012, z); o.rotation.y = Math.PI / 2; } // 사슬 덮개
        for (let i = 0; i < 4; i++) { const o = add(g, once('cone4', () => new THREE.ConeGeometry(0.006, 0.02, 4).rotateX(-Math.PI / 2)), satin, 0.012, -0.05 + i * 0.02, -0.268); } // 앞쪽 쇠 이빨
      },
      shield(g) {
        // 앞으로 살짝 굽은 판. 위쪽에 투명한 창
        const W = 0.27, H = 0.43, Z = (x) => -0.115 + 0.06 * (x / W) ** 2, hole = { x: 0.17, y0: 0.13, y1: 0.32 }, T = 0.007;
        const panel = (x0, x1, y0, y1, m, t = T, z = 0, nx = 12) => { const rows = [], r = 0; for (const [yy, k] of [[y0, 0], [y1, 1]]) { const row = []; for (let i = 0; i <= nx; i++) { const x = x0 + (x1 - x0) * i / nx; row.push([x, yy, Z(x) + z - t / 2]); } for (let i = nx; i >= 0; i--) { const x = x0 + (x1 - x0) * i / nx; row.push([x, yy, Z(x) + z + t / 2]); } rows.push(row); }
          const v = [], n = rows[0].length; for (let j = 0; j < n; j++) { const a = rows[0][j], b = rows[0][(j + 1) % n], c = rows[1][(j + 1) % n], d = rows[1][j]; v.push(...a, ...c, ...b, ...a, ...d, ...c); } for (const k of [0, 1]) for (let i = 0; i < nx; i++) { const a = rows[k][i], b = rows[k][i + 1], c = rows[k][n - 2 - i], d = rows[k][n - 1 - i]; v.push(...(k ? [a, c, b, a, d, c] : [a, b, c, a, c, d]).flat()); } return flat(g, v, m); };
        panel(-W, W, -H, hole.y0, black); panel(-W, W, hole.y1, H, black); panel(-W, -hole.x, hole.y0, hole.y1, black, T, 0, 4); panel(hole.x, W, hole.y0, hole.y1, black, T, 0, 4);
        panel(-hole.x, hole.x, hole.y0, hole.y1, clear, 0.004); g.userData.pane = g.children.at(-1);
        for (const y of [hole.y0, hole.y1]) panel(-hole.x - 0.014, hole.x + 0.014, y - 0.008, y + 0.008, gunmetal, 0.017); for (const s of [-1, 1]) panel(Math.min(s * hole.x - 0.008, s * hole.x + 0.008), Math.max(s * hole.x - 0.008, s * hole.x + 0.008), hole.y0, hole.y1, gunmetal, 0.017, 0, 1);
        for (const y of [-H, H]) panel(-W - 0.004, W + 0.004, y - 0.007, y + 0.007, rubber, 0.015); for (const s of [-1, 1]) panel(Math.min(s * (W - 0.006), s * (W + 0.006)), Math.max(s * (W - 0.006), s * (W + 0.006)), -H, H, rubber, 0.015, 0, 1);
        panel(-W + 0.03, W - 0.03, -0.3, -0.285, gunmetal, 0.014); panel(-W + 0.03, W - 0.03, 0.045, 0.06, gunmetal, 0.014); panel(-0.13, 0.13, -0.16, -0.08, gunmetal, 0.006, -0.003); // 덧댄 쇠와 이름 없는 쇠판
        for (const x of [-0.22, -0.075, 0.075, 0.22]) for (const y of [-0.36, -0.02, 0.375]) add(g, once('rvt', () => new THREE.SphereGeometry(0.0075, 12, 8).scale(1, 1, 0.5)), bright, x, y, Z(x) - T / 2);
        for (const s of [-1, 1]) { add(g, once('shg', () => new THREE.CylinderGeometry(0.0145, 0.0145, 0.125, 18)), rubber, s * 0.1, 0.01, 0); for (const y of [-0.06, 0.08]) add(g, box(0.022, 0.014, 0.1, 0.004), steel, s * 0.1, y, -0.048); } // 두 손으로 잡는 손잡이
        { const v = [], ray = [0.3, 1.1, 1.9, 2.8, 3.5, 4.4, 5.2, 5.9], cx = 0.03, cy = 0.235; const seg = (x0, y0, x1, y1) => { const l = Math.hypot(x1 - x0, y1 - y0) || 1, a = -(y1 - y0) / l * 0.0011, b = (x1 - x0) / l * 0.0011, q = [[x0 - a, y0 - b], [x1 - a, y1 - b], [x1 + a, y1 + b], [x0 + a, y0 + b]].map(([x, y]) => [x, y, Z(x) + 0.004]); v.push(...q[0], ...q[1], ...q[2], ...q[0], ...q[2], ...q[3]); }; // 부서지면 창에 금이 감
          ray.forEach((a, i) => { let x = cx, y = cy, t = a; for (let k = 0; k < 4; k++) { const d = 0.022 + 0.013 * ((i + k * 3) % 3), nx = Math.max(-hole.x, Math.min(hole.x, x + Math.cos(t) * d)), ny = Math.max(hole.y0, Math.min(hole.y1, y + Math.sin(t) * d * 0.8)); seg(x, y, nx, ny); x = nx; y = ny; t = a + (((i * 5 + k * 7) % 5) - 2) * 0.16; } }); g.userData.cracks = flat(g, v, honed); g.userData.cracks.visible = false; }
      },
    };
    const DATA = { scythe: -0.76, axe: -0.53, bat: -0.68, chainsaw: -0.69, shield: -0.12 };
    // 재료가 같은 조각을 하나로 합쳐 둠. 같은 무기를 여러 번 만들어도 모양은 함께 씀
    const ready = {};
    function build(id, g, own) {
      const t = ready[id] ??= (() => {
        const s = new THREE.Group(); (own || BUILD[id])(s); s.updateMatrixWorld(true);
        const { chains = [], cracks, pane } = s.userData, alone = [...chains, cracks, pane].filter(Boolean), by = new Map();
        s.traverse((m) => { if (!m.isMesh || alone.includes(m)) return; const q = (m.geometry.index ? m.geometry.toNonIndexed() : m.geometry.clone()).applyMatrix4(m.matrixWorld); for (const k of Object.keys(q.attributes)) if (!['position', 'normal', 'uv'].includes(k)) q.deleteAttribute(k); if (by.has(m.material)) by.get(m.material).push(q); else by.set(m.material, [q]); });
        return { parts: [...by].map(([m, list]) => [merge(list), m]), chains: chains.map((m) => [m.geometry, m.material]), cracks: cracks && [cracks.geometry, cracks.material], pane: pane && [pane.geometry, pane.material] };
      })();
      for (const [q, m] of t.parts) add(g, q, m);
      if (t.chains.length) { g.userData.chains = t.chains.map((q) => add(g, ...q)); g.userData.chains[1].visible = false; }
      if (t.pane) add(g, ...t.pane);
      if (t.cracks) { g.userData.cracks = add(g, ...t.cracks); g.userData.cracks.visible = false; }
    }
    return { build, data: Object.fromEntries(Object.entries(DATA).map(([id, z]) => [id, { muzzle: [0, 0, z], sight: 0.1 }])) };
  };
})();
