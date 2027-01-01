// 5라운드 보스의 몸 빚기: 좀비 모델의 정점을 잘게 나누고 근육 모양대로 부풀림
window.giantBody = function (THREE, source, toWorld) {
  const V3 = THREE.Vector3;
  // [가운데, 뻗은 방향, 긴 반지름, 짧은 반지름, 부푸는 양]. x가 +면 오른쪽. 거울처럼 양쪽에 똑같이 놓음
  const arm = [0.72, -0.69, 0], up = [0, 1, 0], PAIR = [
    [[0.085, 1.345, -0.09], [0.96, 0.22, 0], 0.15, 0.1, 0.085], // 가슴
    [[0.042, 1.225, -0.11], up, 0.05, 0.05, 0.03], [[0.042, 1.135, -0.11], up, 0.05, 0.05, 0.032], [[0.042, 1.045, -0.11], up, 0.05, 0.05, 0.03], // 배
    [[0.14, 1.2, -0.06], [0.75, -0.6, 0], 0.075, 0.035, 0.03], [[0.145, 1.14, -0.05], [0.75, -0.6, 0], 0.075, 0.035, 0.026], [[0.14, 1.07, -0.04], [0.75, -0.6, 0], 0.075, 0.035, 0.022], // 옆구리
    [[0.17, 1.27, 0.06], [0.3, 0.95, 0], 0.2, 0.12, 0.09], // 넓은 등
    [[0.09, 1.475, 0.03], [0.88, -0.35, 0], 0.17, 0.1, 0.1], // 목 옆
    [[0.08, 1.34, 0.12], up, 0.16, 0.09, 0.06], [[0.05, 1.1, 0.1], up, 0.15, 0.06, 0.035],
    [[0.235, 1.43, -0.05], arm, 0.12, 0.09, 0.085], [[0.245, 1.435, 0.05], arm, 0.12, 0.09, 0.08], // 어깨
    [[0.24, 1.42, 0], arm, 0.1, 0.05, 0.095], [[0.33, 1.315, -0.045], arm, 0.12, 0.075, 0.07], [[0.325, 1.32, 0.075], arm, 0.125, 0.085, 0.078], // 팔뚝 앞, 뒤
    [[0.49, 1.165, -0.07], arm, 0.15, 0.06, 0.05], [[0.47, 1.19, -0.01], arm, 0.17, 0.045, 0.052], [[0.48, 1.17, 0.045], arm, 0.15, 0.06, 0.05], // 아래팔
    [[0.135, 0.66, -0.06], up, 0.2, 0.075, 0.075], [[0.07, 0.68, -0.06], up, 0.2, 0.06, 0.065], [[0.1, 0.66, 0.08], up, 0.2, 0.09, 0.06], // 허벅지
    [[0.125, 0.37, 0.06], up, 0.17, 0.08, 0.07], [[0.1, 0.93, 0.1], up, 0.1, 0.09, 0.02],
  ];
  const LUMPS = []; // 실제로 쓰는 덩어리들
  for (const [c, d, L, R, a] of PAIR) for (const s of [1, -1]) {
    const big = s > 0 && c[0] > 0.2 ? 1.5 : 1; // 오른팔은 훨씬 더 부풀어 있음
    LUMPS.push({ c: new V3(c[0] * s, c[1], c[2]), d: new V3(d[0] * s, d[1], d[2]).normalize(), L: L * (big > 1 ? 1.12 : 1), R: R * (big > 1 ? 1.15 : 1), a: a * big });
  }
  for (const [x, y, z, r, a] of [[-0.1, 1.44, 0.12, 0.2, 0.16], [0.07, 1.4, 0.14, 0.13, 0.09], [-0.16, 1.3, 0.12, 0.11, 0.07], [0.3, 1.45, 0.06, 0.09, 0.06], [0.42, 1.27, 0.07, 0.07, 0.05]]) LUMPS.push({ c: new V3(x, y, z), d: new V3(0, 1, 0), L: r, R: r, a }); // 혹
  const maw = (p) => Math.hypot(p.x / 0.075, (p.y - 1.13) / 0.15) + (p.z > -0.02 ? 9 : 0); // 배에 벌어진 입: 1보다 작으면 안쪽

  const A = source.attributes, order = ['position', 'normal', 'uv'], sizes = { position: 3, normal: 3, uv: 2 };
  const vert = (i) => ({ position: [A.position.getX(i), A.position.getY(i), A.position.getZ(i)], normal: [A.normal.getX(i), A.normal.getY(i), A.normal.getZ(i)], uv: [A.uv.getX(i), A.uv.getY(i)], skin: [0, 1, 2, 3].map((k) => [A.skinIndex.getComponent(i, k), A.skinWeight.getComponent(i, k)]).filter((x) => x[1] > 0) });
  const half = (a, b) => {
    const o = {}; for (const k of order) o[k] = a[k].map((v, i) => (v + b[k][i]) / 2);
    const m = new Map(); for (const v of [a, b]) for (const [i, w] of v.skin) m.set(i, (m.get(i) || 0) + w / 2);
    o.skin = [...m].sort((p, q) => q[1] - p[1] || p[0] - q[0]).slice(0, 4); const sum = o.skin.reduce((s, x) => s + x[1], 0); o.skin = o.skin.map(([i, w]) => [i, w / sum]);
    return o;
  };
  const list = [], groups = [];
  const cut = (a, b, c, n) => { if (!n) { list.push(a, b, c); return; } const ab = half(a, b), bc = half(b, c), ca = half(c, a); cut(a, ab, ca, n - 1); cut(ab, b, bc, n - 1); cut(ca, bc, c, n - 1); cut(ab, bc, ca, n - 1); };
  for (const g of source.groups) {
    const start = list.length;
    for (let i = g.start; i < g.start + g.count; i += 3) cut(vert(i), vert(i + 1), vert(i + 2), g.materialIndex === 0 ? 2 : 0);
    groups.push([start, list.length - start, g.materialIndex]);
  }
  const n = list.length, P = new Float32Array(n * 3), N = new Float32Array(n * 3), U = new Float32Array(n * 2), I = new Uint16Array(n * 4), W = new Float32Array(n * 4), REST = new Float32Array(n * 3), BULK = new Float32Array(n);
  const back = toWorld.clone().invert(), nm = new THREE.Matrix3().getNormalMatrix(toWorld), nb = new THREE.Matrix3().getNormalMatrix(back), body = new Uint8Array(n);
  for (const [s, c, m] of groups) if (m === 0) body.fill(1, s, s + c);
  const key = (p) => `${Math.round(p.x * 4000)},${Math.round(p.y * 4000)},${Math.round(p.z * 4000)}`;
  const at = list.map((v) => new V3(...v.position).applyMatrix4(toWorld)), keys = at.map(key), smooth = new Map();
  list.forEach((v, i) => { const q = new V3(...v.normal).applyMatrix3(nm).normalize(), s = smooth.get(keys[i]); if (s) s.add(q); else smooth.set(keys[i], q); });
  const moved = new Map(), to = new V3();
  for (let i = 0; i < n; i++) {
    let m = moved.get(keys[i]);
    if (!m) {
      const p = at[i], normal = smooth.get(keys[i]).normalize(); let sum = 0, top = 0;
      if (body[i]) for (const l of LUMPS) {
        to.copy(p).sub(l.c); const along = to.dot(l.d), across = to.lengthSq() - along * along, r = (along / l.L) ** 2 + across / (l.R * l.R);
        if (r < 1) { const w = (1 - r) ** 0.85; sum += (l.a * w) ** 4; top = Math.max(top, w); }
      }
      let push = Math.sqrt(Math.sqrt(sum));
      push *= 0.3 + 0.7 * THREE.MathUtils.smoothstep(Math.hypot(Math.abs(p.x) - 0.2, p.y - 1.315), 0.02, 0.085); // 겨드랑이는 살이 엉키지 않게 덜 부풀림
      const hand = Math.abs(p.x) > 0.56 && p.y < 1.12 && p.y > 0.8;
      if (body[i] && p.y > 0.2 && !hand) push += 0.014;
      if (!body[i] && p.y < 1.6) push = p.y < 1.5 ? -0.012 : 0.03 * Math.min(1, (1.6 - p.y) / 0.06) * Math.min(1, (p.y - 1.49) / 0.03); // 목은 굵게, 옷깃 아래 살은 안으로
      const inMouth = body[i] ? maw(p) : 9;
      if (inMouth < 1.5) { const k = 1 - THREE.MathUtils.smoothstep(inMouth, 0.55, 1.05); push = push * (1 - k) - 0.1 * k + 0.028 * Math.max(0, 1 - Math.abs(inMouth - 1.18) / 0.3); }
      m = { p: p.clone().addScaledVector(normal, push), top, n: new V3() }; moved.set(keys[i], m);
    }
  }
  const e1 = new V3(), e2 = new V3();
  for (let i = 0; i < n; i += 3) { const a = moved.get(keys[i]), b = moved.get(keys[i + 1]), c = moved.get(keys[i + 2]); e1.copy(b.p).sub(a.p); e2.copy(c.p).sub(a.p); e1.cross(e2); a.n.add(e1); b.n.add(e1); c.n.add(e1); }
  const flip = toWorld.determinant() < 0 ? -1 : 1, q = new V3();
  for (let i = 0; i < n; i++) {
    const m = moved.get(keys[i]), v = list[i];
    q.copy(m.p).applyMatrix4(back).toArray(P, i * 3);
    const own = body[i] || at[i].y < 1.58;
    if (own) q.copy(m.n).multiplyScalar(flip).normalize(); else q.copy(smooth.get(keys[i]));
    if (own) q.applyMatrix3(nb).normalize().toArray(N, i * 3); else N.set(v.normal, i * 3);
    U.set(v.uv, i * 2); at[i].toArray(REST, i * 3); BULK[i] = m.top;
    v.skin.forEach(([b, w], k) => { I[i * 4 + k] = b; W[i * 4 + k] = w; });
  }
  const g = new THREE.BufferGeometry();
  for (const [k, a, s] of [['position', P, 3], ['normal', N, 3], ['uv', U, 2], ['skinWeight', W, 4], ['rest', REST, 3], ['bulk', BULK, 1]]) g.setAttribute(k, new THREE.BufferAttribute(a, s));
  g.setAttribute('skinIndex', new THREE.Uint16BufferAttribute(I, 4));
  for (const [s, c, m] of groups) g.addGroup(s, c, m);
  return g;
};
