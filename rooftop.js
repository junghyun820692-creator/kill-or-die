// 로비 옥상의 볼거리: 올라갈 수 있는 물탱크 탑, 전구를 단 쉼터. 도시 시장의 시계탑 (진짜 시각을 가리킴)
// 새 그림 파일 없이 모두 직접 만든 모양. 무작위 수는 쓰지 않음
window.dressRoof = (THREE, { building, solid, block, round, still, board, label, prop, halo, wood, dark, slab, steel, bright, rust, warm }) => {
  const C = window.createClimbs(THREE, { building, solid }), Q = C.mats, put = (geo, m, x, y, z, ry = 0, shadow = true) => { const o = new THREE.Mesh(geo.index ? geo : (geo.setIndex([...Array(geo.attributes.position.count).keys()]), geo), m); o.position.set(x, y, z); o.rotation.y = ry; o.receiveShadow = true; building.group.add(o); return still(o, shadow); };
  { // 물탱크 탑. 동쪽 사다리로 올라가서 로비와 도시를 내려다봄
    const x = -22.5, z = -19.5, W = 3.1, Y = 3.6, R = 1.72, T = 3.1, x0 = x - W, x1 = x + W, z0 = z - W, z1 = z + W;
    C.deck(x0, x1, z0, z1, Y, { mat: Q.dark, planks: wood, open: [['e', z - 0.45, z + 0.45]] });
    for (const a of [-1, 1]) for (const b of [-1, 1]) { const px = x + a * 2.6, pz = z + b * 2.6; C.box(Q.dark, px, Y / 2 - 0.08, pz, 0.24, Y - 0.16, 0.24); C.box(Q.dark, px, 0.03, pz, 0.6, 0.06, 0.6); block(px, 0.1, pz, 0.8, 0.2, 0.8, slab); solid(px, pz, 0.34, Y - 0.15, 0.34); solid(px, pz, 0.8, 0.2, 0.8); }
    for (const s of [-1, 1]) for (const [a, b] of [[-2.6, 2.6], [2.6, -2.6]]) if (s < 0) { C.rod(Q.dark, [x + a, 0.4, z - 2.6], [x + b, 3.3, z - 2.6], 0.03); C.rod(Q.dark, [x - 2.6, 0.4, z + a], [x - 2.6, 3.3, z + b], 0.03); } // 뒤쪽과 바깥쪽만 엇갈린 버팀대
    for (const e of [-1.2, 0, 1.2]) C.box(Q.dark, x + e, Y - 0.26, z, 0.16, 0.22, 5.4);
    const n = 40, body = new THREE.CylinderGeometry(R, R * 1.03, T, n, 1, true), uv = body.attributes.uv; for (let i = 0; i < uv.count; i++) uv.setXY(i, uv.getX(i) * Math.PI * 2 * R, uv.getY(i) * T); put(body, wood, x, Y + 0.12 + T / 2, z); round(x, Y + 0.06, z, R * 1.05, 0.12, steel, R * 1.05, n);
    for (const y of [0.35, 0.85, 1.4, 2.0, 2.65]) { const g = new THREE.TorusGeometry(R * (1.03 - 0.03 * y / T) + 0.008, 0.022, 6, n).rotateX(Math.PI / 2); put(g, steel, x, Y + 0.12 + y, z); for (const a of [0.5, 2.6, 4.7]) C.box(Q.dark, x + Math.cos(a) * (R + 0.05), Y + 0.12 + y, z + Math.sin(a) * (R + 0.05), 0.1, 0.09, 0.1, -a); }
    const cone = new THREE.ConeGeometry(R + 0.32, 1.1, n, 1, true), cu = cone.attributes.uv; for (let i = 0; i < cu.count; i++) cu.setXY(i, cu.getX(i) * 12, cu.getY(i) * 2); put(cone, rust, x, Y + 0.12 + T + 0.5, z); round(x, Y + T + 0.1, z, R + 0.3, 0.05, rust, R + 0.3, n); round(x, Y + T + 1.2, z, 0.13, 0.22, bright, 0.13, 16);
    solid(x, z, R * 1.86, Y + T + 0.2, R * 1.86, Y); // 통
    C.rod(Q.steel, [x + 0.5, 0, z - 0.4], [x + 0.5, Y, z - 0.4], 0.09, 14); C.rod(Q.steel, [x - 0.4, 0, z + 0.3], [x - 0.4, Y, z + 0.3], 0.06, 12); solid(x, z, 1.3, Y - 0.3, 1.1); for (const y of [1.1, 2.4]) C.box(Q.dark, x + 0.5, y, z - 0.4, 0.26, 0.09, 0.26); C.box(Q.yellow, x + 0.5, 1.35, z - 0.18, 0.05, 0.05, 0.22); { const g = new THREE.TorusGeometry(0.15, 0.022, 8, 20); put(g, rust, x + 0.5, 1.35, z - 0.05); }
    block(x, 0.32, z, 1.25, 0.64, 1.05, slab);
    C.ladder(x1, z, 'w', Y, { mat: Q.yellow, land: 0.66 });
    { // 통에 둘러 쓴 글씨
      const c = document.createElement('canvas'); c.width = 1024; c.height = 300; const g = c.getContext('2d'); g.fillStyle = '#efe9da'; g.font = '900 210px "Malgun Gothic", sans-serif'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText('준이 게임', 512, 158, 980); g.globalCompositeOperation = 'destination-out'; for (let i = 0; i < 900; i++) { g.globalAlpha = 0.25 + (i * 37 % 60) / 100; g.fillRect((i * 7919) % 1024, (i * 5147) % 300, 2 + i % 5, 3 + (i * 13) % 22); } // 오래되어 벗겨진 페인트
      const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8; const wide = 2.05, at = 0.6, o = new THREE.Mesh(new THREE.CylinderGeometry(R + 0.036, R + 0.045, 1.02, 32, 1, true, at - wide / 2, wide), new THREE.MeshStandardMaterial({ map: t, transparent: true, roughness: 0.8, polygonOffset: true, polygonOffsetFactor: -2, emissive: 0xffffff, emissiveMap: t, emissiveIntensity: 0.16 })); o.position.set(x, Y + 1.86, z); o.receiveShadow = true; building.group.add(o);
    }
    for (const [a, b] of [[x1 - 0.15, z1 - 0.15], [x1 - 0.15, z0 + 0.15], [x0 + 0.15, z1 - 0.15]]) { put(new THREE.SphereGeometry(0.09, 14, 10), warm, a, Y + 1.2, b, 0, false); C.box(Q.dark, a, Y + 1.09, b, 0.09, 0.05, 0.09); halo(a, Y + 1.2, b, 0.9); }
    board(x1 - 0.12, 2.75, z + 1.75, 1.9, 0.5, Math.PI / 2, label([['전망대', 88]], '#143a5a', '#ffe08a'), 0.8, steel, 0.05); C.box(Q.dark, x1 - 0.12, 3.25, z + 1.75, 0.05, 0.6, 0.05);
    for (const [dx, dz, h, r] of [[-1.5, 2.2, 0, 0.1], [-1.5, 2.2, 0.35, -0.08], [-0.8, 2.25, 0, -0.15]]) prop('crate', x + dx, h, z + dz, r, 1.2); solid(x - 1.15, z + 2.2, 1.5, 0.7, 0.65);
  }
  { // 전구를 단 나무 쉼터: 앉는 자리와 낮은 상
    const x = -21.6, z = 0.6, W = 6, D = 4.4, H = 2.75; block(x, 0.05, z, W, 0.1, D, wood); block(x, 0.05, z + D / 2 + 0.02, W, 0.12, 0.05, dark); block(x, 0.05, z - D / 2 - 0.02, W, 0.12, 0.05, dark); block(x + W / 2 + 0.02, 0.05, z, 0.05, 0.12, D, dark); solid(x, z, W, 0.1, D);
    const px = [x - W / 2 + 0.15, x + W / 2 - 0.15], pz = [z - D / 2 + 0.15, z + D / 2 - 0.15];
    for (const a of px) for (const b of pz) { block(a, H / 2, b, 0.17, H, 0.17, dark); block(a, 0.16, b, 0.25, 0.12, 0.25, steel); solid(a, b, 0.2, H, 0.2); for (const s of [1]) C.rod(Q.dark, [a, H - 0.55, b], [a + (a < x ? 0.55 : -0.55), H, b], 0.035); }
    for (const b of pz) block(x, H + 0.08, b, W + 0.7, 0.2, 0.1, dark); for (let k = 0; k < 13; k++) block(x - W / 2 + 0.1 + k * (W - 0.2) / 12, H + 0.24, z, 0.07, 0.14, D + 0.7, wood); solid(x, z, W + 0.4, H + 0.31, D + 0.5, H);
    const bulb = new THREE.SphereGeometry(0.05, 10, 8), path = (a, b, n, sag) => { let last = null; for (let i = 0; i <= n; i++) { const u = i / n, p = [a[0] + (b[0] - a[0]) * u, a[1] - Math.sin(u * Math.PI) * sag, a[2] + (b[2] - a[2]) * u]; if (last) C.rod(Q.dark, last, p, 0.008, 4); last = p; if (i % 2) { put(bulb.clone(), warm, p[0], p[1] - 0.09, p[2], 0, false); C.rod(Q.dark, [p[0], p[1] - 0.05, p[2]], p, 0.018, 6); } } };
    path([px[0], H - 0.06, pz[1]], [px[1], H - 0.06, pz[1]], 16, 0.32); path([px[0], H - 0.06, pz[0]], [px[1], H - 0.06, pz[0]], 16, 0.32); path([px[1], H - 0.06, pz[0]], [px[1], H - 0.06, pz[1]], 12, 0.26); path([px[0], H - 0.06, pz[0]], [px[1], H - 0.06, pz[1]], 18, 0.4); for (const a of [-1.7, 1.7]) halo(x + a, H - 0.35, z, 2.4);
    const cloth = (color) => new THREE.MeshStandardMaterial({ color, roughness: 0.95 }), navy = cloth(0x35506a), sand = cloth(0xb79f79), red = cloth(0x8f3f34);
    const pillow = (m, px, py, pz, w, h, d, ry = 0, tip = 0) => { const g = new THREE.BoxGeometry(1, 1, 1, 8, 3, 8), p = g.attributes.position; for (let i = 0; i < p.count; i++) { const a = p.getX(i) * 2, b = p.getY(i) * 2, c = p.getZ(i) * 2, e = Math.max(Math.abs(a), Math.abs(c)) ** 5; p.setXYZ(i, a * (1 - 0.05 * b * b) * w / 2, b * (1 - 0.36 * e) * h / 2, c * (1 - 0.05 * b * b) * d / 2); } g.computeVertexNormals(); if (tip) g.rotateX(tip); put(g, m, px, py, pz, ry); };
    const sofa = (sx, sz, len, ry) => { const c = Math.cos(ry), s = Math.sin(ry), at = (a, b) => [sx + a * c + b * s, sz - a * s + b * c], bar = (a, y, b, w, h, d, m) => { const [u, v] = at(a, b); block(u, y, v, w, h, d, m).rotation.y = ry; }; // 화물 받침대로 만든 긴 의자
      for (const b of [-0.32, 0, 0.32]) bar(0, 0.17, b, len, 0.12, 0.1, dark); for (let k = -3; k <= 3; k++) bar(k * (len - 0.12) / 6, 0.26, 0, 0.12, 0.05, 0.84, wood); bar(0, 0.55, -0.4, len, 0.09, 0.05, wood); bar(0, 0.72, -0.42, len, 0.09, 0.05, wood); for (const e of [-1, 1]) bar(e * (len / 2 - 0.05), 0.5, -0.45, 0.08, 0.6, 0.06, dark);
      const n = Math.round(len / 0.85); for (let k = 0; k < n; k++) { const a = (k + 0.5 - n / 2) * len / n, [u, v] = at(a, 0.05); pillow(navy, u, 0.38, v, len / n - 0.02, 0.2, 0.78, ry); const [q, w] = at(a, -0.29); pillow(k % 2 ? sand : red, q, 0.66, w, 0.46, 0.44, 0.17, ry + (k - 1) * 0.12, -0.24); }
      const t = Math.abs(s) > 0.5; solid(sx, sz, t ? 0.9 : len, 0.46, t ? len : 0.9, 0, { feel: 'c' }); };
    sofa(x - 0.3, z - 1.45, 3.4, 0); sofa(x - 2.2, z + 0.75, 2.4, Math.PI / 2);
    block(x + 0.1, 0.42, z + 0.35, 1.5, 0.05, 0.85, wood); for (const a of [-0.62, 0.62]) block(x + 0.1 + a, 0.25, z + 0.35, 0.07, 0.3, 0.75, dark); solid(x + 0.1, z + 0.35, 1.5, 0.45, 0.85); // 낮은 상
    for (const [a, b, m] of [[-0.35, 0.2, red], [0.3, 0.5, bright]]) round(x + 0.1 + a, 0.5, z + 0.25 + b * 0.4, 0.04, 0.1, m, 0.034, 16); round(x + 0.15, 0.51, z + 0.3, 0.07, 0.12, warm, 0.07, 16).castShadow = false;
    halo(x + 0.15, 0.55, z + 0.3, 0.7);
  }
  C.finish();
};
// 시장 한가운데의 시계탑과 둥근 나무 의자. 돌려주는 것: 바늘을 지금 시각에 맞추는 함수
window.townClock = (THREE, { G, solid, box, add, cyl, canvas, FONT, scaleUV, prop, lamps, x, z }) => {
  const Y = 4.35, S = 1.05; add('curb', scaleUV(cyl(1.05, 1.15, 0.5, 32), 4), x, 0.25, z); solid(x, z, 1.9, 0.5, 1.9);
  add('curb', scaleUV(cyl(0.42, 0.55, 0.7, 24), 2), x, 0.85, z); add('steel', cyl(0.11, 0.17, 2.6, 18), x, 2.45, z); for (const y of [1.25, 2.4, 3.62]) add('steel', cyl(0.2, 0.2, 0.09, 18), x, y, z); solid(x, z, 0.7, 5, 0.7);
  box('steel', x, Y, z, S, S, S); box('steel', x, Y + S / 2 + 0.05, z, S + 0.2, 0.1, S + 0.2); box('steel', x, Y - S / 2 - 0.05, z, S + 0.14, 0.1, S + 0.14); add('steel', new THREE.ConeGeometry(0.78, 0.5, 4).rotateY(Math.PI / 4), x, Y + S / 2 + 0.34, z); add('steel', cyl(0.02, 0.03, 0.5, 8), x, Y + S / 2 + 0.75, z);
  for (let k = 0; k < 8; k++) { const a = k / 8 * Math.PI * 2 + Math.PI / 8; for (const [r, w] of [[1.42, 1.13], [1.62, 1.29], [1.82, 1.45]]) box('wood', x + Math.sin(a) * r, 0.45, z + Math.cos(a) * r, w, 0.05, 0.17, a); const b = a + Math.PI / 8; box('steel', x + Math.sin(b) * 1.62, 0.21, z + Math.cos(b) * 1.62, 0.06, 0.42, 0.5, b); }
  solid(x, z, 3.7, 0.48, 2.5); solid(x, z, 2.5, 0.48, 3.7);
  for (let k = 0; k < 14; k++) { const a = k * 2.4; prop(k % 2 ? 'shruba' : 'shrubb', x + Math.sin(a) * 0.76, 0.46, z + Math.cos(a) * 0.76, a, 0.75 + k % 4 * 0.12); }
  const [c, g] = canvas(512, 512); g.fillStyle = '#f6ecd2'; g.beginPath(); g.arc(256, 256, 250, 0, 7); g.fill(); g.strokeStyle = '#20242a'; g.lineWidth = 14; g.beginPath(); g.arc(256, 256, 240, 0, 7); g.stroke(); g.fillStyle = '#20242a'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.font = `800 58px ${FONT}`;
  for (let i = 0; i < 60; i++) { const a = i / 30 * Math.PI, s = Math.sin(a), k = -Math.cos(a), big = i % 5 === 0; g.lineWidth = big ? 9 : 3; g.beginPath(); g.moveTo(256 + s * 226, 256 + k * 226); g.lineTo(256 + s * (big ? 204 : 214), 256 + k * (big ? 204 : 214)); g.stroke(); if (big) g.fillText(i / 5 || 12, 256 + s * 168, 256 + k * 168); }
  g.font = `700 26px ${FONT}`; g.fillText('별빛 시장', 256, 330);
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8;
  const m4 = new THREE.Matrix4(), q = new THREE.Quaternion(), e = new THREE.Euler(0, 0, 0, 'YXZ'), one = new THREE.Vector3(1, 1, 1), v = new THREE.Vector3(), set = (o, i, ry, out, rz) => { v.set(x + Math.sin(ry) * out, Y, z + Math.cos(ry) * out); o.setMatrixAt(i, m4.compose(v, q.setFromEuler(e.set(0, ry, rz)), one)); };
  const face = new THREE.InstancedMesh(new THREE.CircleGeometry(0.47, 40), new THREE.MeshStandardMaterial({ map: t, emissiveMap: t, emissive: 0xffffff, emissiveIntensity: 0.75, color: 0x888888, roughness: 0.4 }), 4); for (let i = 0; i < 4; i++) set(face, i, i * Math.PI / 2, S / 2 + 0.012, 0); G.add(face);
  const ink = new THREE.MeshStandardMaterial({ color: 0x15181c, roughness: 0.5 }), hands = [[0.045, 0.25, 0.022], [0.03, 0.37, 0.03]].map(([w, l, out]) => { const o = new THREE.InstancedMesh(new THREE.BoxGeometry(w, l, 0.008).translate(0, l / 2 - 0.05, 0), ink, 4); o.userData.out = out; G.add(o); return o; });
  for (const o of [face, ...hands]) { o.frustumCulled = false; o.userData.moves = true; } lamps.push([x, Y - 0.7, z, 0.5]);
  let shown = -1; const tick = () => { const d = new Date(), m = d.getHours() * 60 + d.getMinutes(); if (m === shown) return; shown = m; const turn = [-(m % 720) / 720 * Math.PI * 2, -(m % 60) / 60 * Math.PI * 2]; hands.forEach((o, k) => { for (let i = 0; i < 4; i++) set(o, i, i * Math.PI / 2, S / 2 + o.userData.out, turn[k]); o.instanceMatrix.needsUpdate = true; }); };
  tick(); return tick;
};
