// 폐가의 오싹한 볼거리: 저절로 흔들리는 의자와 인형, 멈추지 않는 괘종시계, 혼자 켜지는 텔레비전, 촛불, 벽 낙서, 허수아비
// 모두 직접 그리고 만든 것. 몸에 걸리는 것은 시계, 의자, 텔레비전, 허수아비뿐이고 모두 벽 쪽이나 길 밖에 있음
window.createHaunt = function (THREE, { solid, bake, surface, wood, dark, cloth, rust }) {
  const V3 = THREE.Vector3, group = new THREE.Group(), clamp = THREE.MathUtils.clamp;
  let seed = 613; const q = (a = 0, b = 1) => { seed = (seed * 48271) % 2147483647; return a + seed / 2147483647 * (b - a); };
  const flat = (color, extra) => new THREE.MeshStandardMaterial({ color, roughness: 0.8, ...extra });
  const paint = (w, h, draw) => { const c = document.createElement('canvas'); c.width = w; c.height = h; draw(c.getContext('2d'), w, h); const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 4; return t; };
  const brass = flat(0x8a6a2c, { metalness: 0.7, roughness: 0.42 }), wax = flat(0xb7a988, { roughness: 0.6 }), china = flat(0xc9bda9, { roughness: 0.35 }), ink = flat(0x0d0b0a, { roughness: 0.5 }), yarn = flat(0x2a1a12, { roughness: 1 }), lace = new THREE.MeshStandardMaterial({ map: cloth.map, color: 0x7e2f30, roughness: 1 }), sack = new THREE.MeshStandardMaterial({ map: cloth.map, color: 0xa58d62, roughness: 1 });
  // 움직이지 않는 조각은 재질마다 하나로 합침
  const make = (parts, x = 0, y = 0, z = 0, turn = 0) => {
    const g = new THREE.Group();
    for (const [m, geo, px, py, pz, rx = 0, ry = 0, rz = 0, s] of parts) { const o = new THREE.Mesh(geo, m); o.position.set(px, py, pz); o.rotation.set(rx, ry, rz); if (s) o.scale.set(...s); o.castShadow = true; o.userData.still = true; g.add(o); }
    bake(g); g.position.set(x, y, z); g.rotation.y = turn; group.add(g); return g;
  };
  const box = (w, h, d) => { const g = new THREE.BoxGeometry(w, h, d), uv = g.attributes.uv, S = [[d, h], [d, h], [w, d], [w, d], [w, h], [w, h]]; for (let i = 0; i < uv.count; i++) { const [a, b] = S[Math.floor(i / 4)]; uv.setXY(i, uv.getX(i) * a, uv.getY(i) * b); } return g; };
  const cyl = (a, b, h, n = 12) => new THREE.CylinderGeometry(a, b, h, n), ball = (r, n = 16) => new THREE.SphereGeometry(r, n, Math.ceil(n * 0.7));

  // ----- 괘종시계: 3시 7분에 멈췄는데 추는 계속 흔들림 -----
  const CLOCK = new V3(5.6, 1.7, -2.3);
  solid(CLOCK.x, CLOCK.z, 0.44, 2.2, 0.6);
  const face = new THREE.MeshStandardMaterial({ roughness: 0.6, map: paint(256, 256, (g) => {
    g.fillStyle = '#b9a981'; g.fillRect(0, 0, 256, 256); const r = g.createRadialGradient(128, 128, 30, 128, 128, 150); r.addColorStop(0, 'rgba(60,40,15,0)'); r.addColorStop(1, 'rgba(40,24,8,.85)'); g.fillStyle = r; g.fillRect(0, 0, 256, 256);
    g.fillStyle = '#1d140c'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.font = 'bold 26px serif'; ['XII', 'I', 'II', 'III', 'IV', 'V', 'VI', 'VII', 'VIII', 'IX', 'X', 'XI'].forEach((t, i) => { const a = i * Math.PI / 6; g.save(); g.translate(128 + Math.sin(a) * 98, 128 - Math.cos(a) * 98); g.rotate(a); g.fillText(t, 0, 0); g.restore(); });
    g.strokeStyle = '#120c07'; g.lineCap = 'round'; for (const [a, l, w] of [[3.117 / 12, 56, 8], [7 / 60, 86, 5]]) { g.lineWidth = w; g.beginPath(); g.moveTo(128, 128); g.lineTo(128 + Math.sin(a * 6.283) * l, 128 - Math.cos(a * 6.283) * l); g.stroke(); }
    g.strokeStyle = 'rgba(235,235,220,.5)'; g.lineWidth = 1.2; for (const [x, y] of [[20, 40], [60, 10], [8, 120], [96, 60], [120, 4]]) { g.beginPath(); g.moveTo(40, 78); g.lineTo(x, y); g.stroke(); } // 금 간 유리
  }) });
  const clock = make([[dark, box(0.56, 0.36, 0.42), 0, 0.18, 0], [dark, box(0.46, 0.92, 0.05), 0, 0.82, -0.15], [dark, box(0.07, 0.92, 0.32), -0.2, 0.82, 0], [dark, box(0.07, 0.92, 0.32), 0.2, 0.82, 0], [dark, box(0.56, 0.08, 0.4), 0, 1.31, 0], [dark, box(0.54, 0.56, 0.38), 0, 1.62, 0], [dark, box(0.64, 0.07, 0.46), 0, 1.93, 0], [dark, box(0.4, 0.14, 0.36), 0, 2.03, 0], [dark, ball(0.05, 10), 0, 2.14, 0.08],
    [brass, new THREE.TorusGeometry(0.215, 0.016, 8, 32), 0, 1.62, 0.2], [face, new THREE.CircleGeometry(0.21, 32), 0, 1.62, 0.198], [brass, cyl(0.022, 0.022, 0.26, 10), -0.09, 1.02, -0.06], [brass, cyl(0.022, 0.022, 0.26, 10), 0.09, 0.9, -0.06]], CLOCK.x, 0, CLOCK.z, -Math.PI / 2);
  const bob = make([[brass, cyl(0.007, 0.007, 0.66, 6), 0, -0.33, 0], [brass, cyl(0.075, 0.075, 0.018, 24), 0, -0.68, 0, Math.PI / 2]]); group.remove(bob); bob.position.set(0, 1.26, 0.04); clock.add(bob);

  // ----- 저절로 흔들리는 의자와 거기 앉은 인형. 가까이 가면 뚝 멈춤 -----
  const CHAIR = new V3(-7.35, 0.6, 0.75);
  solid(CHAIR.x, CHAIR.z, 0.7, 1.05, 0.8);
  const arc = new THREE.TorusGeometry(0.95, 0.022, 6, 20, 1.05).rotateZ(-Math.PI / 2 - 0.525).rotateY(Math.PI / 2), rod = (x, y0, z0, y1, z1, r = 0.018) => { const l = Math.hypot(y1 - y0, z1 - z0); return [dark, cyl(r, r, l, 8), x, (y0 + y1) / 2, (z0 + z1) / 2, Math.atan2(z1 - z0, y1 - y0)]; };
  const sides = [-0.25, 0.25].flatMap((x) => [[dark, arc.clone(), x, 0.97, 0], rod(x, 0.05, 0.22, 0.44, 0.2), rod(x, 0.05, -0.2, 1.12, -0.36), rod(x, 0.42, 0.18, 0.66, 0.2), [dark, box(0.06, 0.03, 0.46), x, 0.67, 0]]);
  const chair = make([...sides, [dark, box(0.5, 0.035, 0.46), 0, 0.44, 0], ...[0.62, 0.78, 0.94, 1.1].map((y) => [dark, box(0.5, 0.07, 0.022), 0, y, -0.245 - (y - 0.44) * 0.17, -0.17])], CHAIR.x, 0, CHAIR.z, -0.95);
  {
    const limb = (m, x0, y0, z0, x1, y1, z1, r) => { const d = new V3(x1 - x0, y1 - y0, z1 - z0), e = new THREE.Euler().setFromQuaternion(new THREE.Quaternion().setFromUnitVectors(new V3(0, 1, 0), d.clone().normalize())); return [m, cyl(r * 0.8, r, d.length(), 8), (x0 + x1) / 2, (y0 + y1) / 2, (z0 + z1) / 2, e.x, e.y, e.z]; };
    const hair = []; for (let i = 0; i < 16; i++) { const a = Math.PI * (0.02 + i / 15 * 0.96); hair.push([yarn, cyl(0.013, 0.006, 0.17 + (i * 7 % 5) * 0.012, 5), Math.cos(a) * 0.076, 0.845, -0.055 - Math.sin(a) * 0.068, 0.1, 0, -Math.cos(a) * 0.12]); }
    const doll = make([[lace, cyl(0.055, 0.15, 0.24, 14), 0, 0.59, -0.05], [lace, ball(0.062, 12), 0, 0.71, -0.05], limb(lace, 0.05, 0.71, -0.05, 0.15, 0.6, 0.02, 0.026), limb(lace, -0.05, 0.71, -0.05, -0.15, 0.6, 0.02, 0.026), [china, ball(0.02, 8), 0.155, 0.59, 0.025], [china, ball(0.02, 8), -0.155, 0.59, 0.025],
      limb(china, 0.05, 0.5, 0.05, 0.065, 0.44, 0.25, 0.022), limb(china, -0.05, 0.5, 0.05, -0.065, 0.44, 0.25, 0.022), [ink, ball(0.028, 8), 0.066, 0.44, 0.265], [ink, ball(0.028, 8), -0.066, 0.44, 0.265],
      [china, ball(0.082, 20), 0, 0.84, -0.045, 0, 0, 0, [0.94, 1.08, 0.95]], [yarn, ball(0.09, 16), 0, 0.875, -0.068, 0, 0, 0, [0.98, 0.86, 0.92]], ...hair,
      [ink, ball(0.0165, 10), 0.03, 0.848, 0.026, 0, 0, 0, [1, 1.15, 0.6]], [ink, ball(0.0165, 10), -0.03, 0.848, 0.026, 0, 0, 0, [1, 1.15, 0.6]], [lace, box(0.03, 0.005, 0.006), 0, 0.797, 0.029], [ink, box(0.003, 0.05, 0.004), 0.03, 0.81, 0.0285, 0.1], [china, ball(0.009, 6), 0, 0.822, 0.034]]);
    group.remove(doll); doll.position.set(0.02, 0, -0.02); doll.rotation.z = -0.06; chair.add(doll);
  }

  // ----- 혼자 켜지는 텔레비전 -----
  const TV = new V3(-14.3, 1.02, -0.45);
  solid(TV.x, TV.z, 0.9, 1.32, 0.6);
  make([[wood, box(0.86, 0.05, 0.52), 0, 0.6, 0], [wood, box(0.86, 0.05, 0.5), 0, 0.14, 0], ...[-0.4, 0.4].flatMap((x) => [-0.22, 0.22].map((z) => [wood, box(0.05, 0.6, 0.05), x, 0.3, z])), [dark, box(0.8, 0.6, 0.06), 0, 0.94, -0.18], [dark, box(0.8, 0.07, 0.42), 0, 1.24, 0], [dark, box(0.8, 0.07, 0.42), 0, 0.68, 0], [dark, box(0.07, 0.6, 0.42), -0.365, 0.96, 0], [dark, box(0.2, 0.6, 0.42), 0.3, 0.96, 0], [ink, box(0.56, 0.5, 0.02), -0.06, 0.96, 0.15],
    [brass, cyl(0.032, 0.036, 0.03, 16), 0.3, 1.12, 0.22, Math.PI / 2], [brass, cyl(0.032, 0.036, 0.03, 16), 0.3, 1.02, 0.22, Math.PI / 2], ...[0.86, 0.83, 0.8, 0.77].map((y) => [ink, box(0.12, 0.012, 0.01), 0.3, y, 0.212]), [brass, cyl(0.004, 0.005, 0.5, 6), -0.12, 1.5, -0.05, 0, 0, 0.5], [brass, cyl(0.004, 0.005, 0.42, 6), 0.1, 1.46, -0.05, 0.15, 0, -0.7]], TV.x, 0, TV.z);
  const snow = (who) => { const t = paint(160, 128, (g, W, H) => { const d = g.createImageData(W, H); for (let i = 0; i < W * H; i++) { const x = i % W, y = i / W | 0, body = who && (((x - 80) / 15) ** 2 + ((y - 48) / 19) ** 2 < 1 || ((x - 80) / 34) ** 2 + ((y - 116) / 50) ** 2 < 1), v = (body ? 18 : 95) + q(-1, 1) * (body ? 30 : 95) + Math.sin(y * 0.5) * 10; d.data.set([v * 0.82, v * 0.95, v, 255], i * 4); } g.putImageData(d, 0, 0); }); t.wrapS = t.wrapT = THREE.RepeatWrapping; t.magFilter = THREE.NearestFilter; return t; };
  const plain = snow(false), shadow = snow(true), screen = new THREE.MeshBasicMaterial({ map: plain, color: 0x0a0c0d }), glass = new THREE.Mesh(new THREE.PlaneGeometry(0.52, 0.46), screen); glass.position.set(TV.x - 0.06, 0.96, TV.z + 0.166); group.add(glass);
  const blob = paint(128, 128, (g) => { const r = g.createRadialGradient(64, 64, 0, 64, 64, 64); r.addColorStop(0, 'rgba(255,255,255,1)'); r.addColorStop(0.35, 'rgba(255,255,255,.42)'); r.addColorStop(1, 'rgba(255,255,255,0)'); g.fillStyle = r; g.fillRect(0, 0, 128, 128); });
  const shine = (color, w, d, x, y, z, rx) => { const m = new THREE.Mesh(new THREE.PlaneGeometry(w, d), new THREE.MeshBasicMaterial({ map: blob, color, transparent: true, blending: THREE.AdditiveBlending, depthWrite: false, fog: false })); m.rotation.x = rx; m.position.set(x, y, z); group.add(m); return m; };
  const tvLight = shine(0, 3.4, 2.6, TV.x, 0.045, TV.z + 1.35, -Math.PI / 2);

  // ----- 창고 바닥의 촛불과 분필 동그라미 -----
  const RING = new V3(0, 0, -7.6), wicks = [], waxes = [];
  const candle = (x, y, z, h) => { waxes.push([wax, cyl(0.026, 0.03, h, 10), x, y + h / 2, z], [wax, cyl(0.055, 0.07, 0.014, 12), x, y + 0.007, z], [ink, cyl(0.003, 0.003, 0.02, 4), x, y + h + 0.008, z]); wicks.push([x, y + h + 0.045, z, q(0, 9)]); };
  for (let i = 0; i < 7; i++) { const a = i / 7 * Math.PI * 2 + 0.2; candle(RING.x + Math.cos(a) * 1.22, 0.03, RING.z + Math.sin(a) * 1.22, q(0.07, 0.19)); }
  for (const [x, z, h] of [[0.3, 1.5, 0.16], [0.42, 1.68, 0.09], [-0.35, 3.9, 0.13]]) candle(x, 0.82, z, h); // 현관 홀의 긴 식탁
  for (const [x, h] of [[-14.75, 0.14], [-14.6, 0.08]]) candle(x, 2, -9.85, h); // 서재 벽난로 위
  make(waxes);
  const flameMap = paint(64, 128, (g) => { for (const [ry, rx, y, c0, c1] of [[60, 24, 66, 'rgba(255,120,20,.9)', 'rgba(255,60,0,0)'], [44, 14, 78, 'rgba(255,225,130,1)', 'rgba(255,170,40,0)'], [20, 8, 94, 'rgba(255,255,235,1)', 'rgba(255,230,150,0)']]) { g.save(); g.translate(32, y); g.scale(rx / 32, ry / 32); const r = g.createRadialGradient(0, 0, 0, 0, 0, 32); r.addColorStop(0, c0); r.addColorStop(1, c1); g.fillStyle = r; g.fillRect(-32, -32, 64, 64); g.restore(); } });
  const flames = new THREE.InstancedMesh(new THREE.PlaneGeometry(0.075, 0.15), new THREE.MeshBasicMaterial({ map: flameMap, transparent: true, blending: THREE.AdditiveBlending, depthWrite: false, fog: false, toneMapped: false }), wicks.length); flames.frustumCulled = false; group.add(flames);
  const ringLight = shine(0x6a3410, 4.6, 4.6, RING.x, 0.047, RING.z, -Math.PI / 2), tableLight = shine(0x5a2d10, 1.7, 3.6, 0.05, 0.828, 2.5, -Math.PI / 2);

  // ----- 벽 낙서와 자국: 그림 한 장에 모아 한 번에 그림 -----
  {
    const map = paint(1024, 1024, (g) => {
      const smear = (t, x, y, size, color) => { g.save(); g.translate(x, y); g.rotate(-0.05); g.font = `900 ${size}px "Malgun Gothic", sans-serif`; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillStyle = color; g.strokeStyle = color; g.lineJoin = 'round'; g.lineWidth = size * 0.05; g.fillText(t, 0, 0); g.strokeText(t, 0, 0); g.restore(); };
      const drips = (x0, x1, y, n, color) => { g.strokeStyle = color; g.lineCap = 'round'; for (let i = 0; i < n; i++) { const x = q(x0, x1), l = q(20, 105); g.lineWidth = q(2, 6); g.beginPath(); g.moveTo(x, y + q(-30, 0)); g.lineTo(x + q(-2, 2), y + l); g.stroke(); } };
      const worn = (x, y, w, h, n) => { g.globalCompositeOperation = 'destination-out'; for (let i = 0; i < n; i++) { g.globalAlpha = q(0.15, 0.7); g.beginPath(); g.ellipse(x + q(0, w), y + q(0, h), q(1, 9), q(1, 5), q(0, 3), 0, 7); g.fill(); } g.globalAlpha = 1; g.globalCompositeOperation = 'source-over'; };
      smear('나가', 256, 118, 190, '#3a0b08'); drips(110, 400, 200, 9, '#3a0b08'); worn(0, 0, 512, 320, 420);
      smear('뒤를 봐', 768, 118, 128, '#17120e'); drips(560, 970, 175, 6, '#17120e'); worn(512, 0, 512, 320, 420);
      g.strokeStyle = '#14100c'; g.lineCap = 'round'; for (let r = 0; r < 3; r++) for (let k = 0; k < 5; k++) { const x = 40 + k * 92, y = 370 + r * 96; if (r === 2 && k > 3) break; for (let i = 0; i < 4; i++) { g.lineWidth = q(4, 6); g.beginPath(); g.moveTo(x + i * 16 + q(-2, 2), y + q(-4, 4)); g.lineTo(x + i * 16 + q(-4, 4), y + 62 + q(-5, 5)); g.stroke(); } if (r < 2 || k < 3) { g.beginPath(); g.moveTo(x - 10, y + 52); g.lineTo(x + 60, y + 10); g.stroke(); } } worn(0, 350, 512, 300, 260);
      for (const [x, y, s, a, m] of [[610, 470, 1, -0.2, 1], [760, 430, 0.95, 0.15, -1], [900, 520, 0.9, 0.35, 1]]) { g.save(); g.translate(x, y); g.rotate(a); g.scale(s * m, s); g.fillStyle = '#350a07'; g.beginPath(); g.ellipse(0, 20, 31, 36, 0, 0, 7); g.fill(); for (const [fx, fy, l, r] of [[-26, -16, 52, -0.22], [-9, -24, 62, -0.06], [9, -23, 58, 0.08], [25, -14, 46, 0.24]]) { g.save(); g.translate(fx, fy); g.rotate(r); g.beginPath(); g.roundRect(-7, -l, 14, l + 8, 7); g.fill(); g.restore(); } g.save(); g.translate(-30, 24); g.rotate(-0.95); g.beginPath(); g.roundRect(-7, -44, 15, 50, 7); g.fill(); g.restore(); g.restore(); const f = g.createLinearGradient(0, y + 40, 0, y + 170); f.addColorStop(0, 'rgba(53,10,7,.8)'); f.addColorStop(1, 'rgba(53,10,7,0)'); g.fillStyle = f; g.fillRect(x - 26, y + 40, 50, 130); } worn(520, 340, 500, 330, 520);
      for (let i = 0; i < 4; i++) { // 손톱자국: 가운데가 굵고 끝이 가늘게, 회벽이 파여 밝은 속이 보임
        const x = 70 + i * 62 + q(-6, 6), y0 = 690 + [40, 0, 14, 60][i], y1 = 985 - [60, 0, 20, 90][i], at = (t) => [x + 95 * (1 - t) ** 1.6 + Math.sin(t * 9 + i) * 3, y0 + (y1 - y0) * t];
        for (const [w, c, o] of [[8, 'rgba(28,21,14,.75)', 0], [4, 'rgba(176,160,130,.75)', 2.5]]) { g.fillStyle = c; for (let t = 0; t <= 1; t += 0.004) { const [a, b] = at(t), k = w * Math.sin(Math.PI * t ** 0.7) * q(0.55, 1); g.fillRect(a - k / 2 + o, b, k, 2); } }
      } worn(0, 670, 512, 354, 60);
      g.translate(768, 848); g.strokeStyle = 'rgba(205,200,185,.75)'; g.fillStyle = 'rgba(205,200,185,.75)'; g.lineWidth = 5; for (const r of [164, 148, 70]) { g.beginPath(); g.arc(0, 0, r, 0, 7); g.stroke(); } g.beginPath(); for (let i = 0; i <= 7; i++) { const a = i * 3 / 7 * Math.PI * 2; g.lineTo(Math.cos(a) * 148, Math.sin(a) * 148); } g.stroke(); g.beginPath(); g.ellipse(0, 0, 44, 22, 0, 0, 7); g.stroke(); g.beginPath(); g.arc(0, 0, 12, 0, 7); g.fill(); g.setTransform(1, 0, 0, 1, 0, 0); worn(596, 680, 344, 340, 420);
    });
    const mat = new THREE.MeshStandardMaterial({ map, transparent: true, roughness: 0.9, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -3 }), list = [];
    const mark = (u, v, w, h, x, y, z, turn, wide, floor) => { const g = new THREE.PlaneGeometry(wide, wide * h / w), a = g.attributes.uv; for (let i = 0; i < a.count; i++) a.setXY(i, (u + a.getX(i) * w) / 1024, 1 - (v + (1 - a.getY(i)) * h) / 1024); if (floor) g.rotateX(-Math.PI / 2); const m = new THREE.Mesh(g, mat); m.position.set(x, y, z); m.rotation.y = turn; m.userData.still = true; list.push(m); };
    mark(0, 0, 512, 320, -3.3, 1.75, -3.815, 0, 1.9); mark(512, 0, 512, 320, -3.35, 1.8, -4.185, Math.PI, 1.6); mark(0, 350, 512, 300, 6.185, 1.45, -5.05, Math.PI / 2, 1);
    mark(530, 330, 490, 340, -6.185, 1.35, -3.2, -Math.PI / 2, 1.05); mark(0, 672, 420, 350, 14.7, 1.5, 0.185, 0, 1.05); mark(596, 676, 344, 344, RING.x, 0.043, RING.z, 0, 2.5, true);
    const g = new THREE.Group(); g.add(...list); bake(g); for (const m of g.children) m.receiveShadow = true; group.add(g);
  }

  // ----- 마당의 허수아비 -----
  {
    const x = -12.2, z = 19.4, straw = flat(0xb8954f, { roughness: 1 }), tufts = [];
    solid(x, z, 0.4, 1.9, 0.4);
    for (const [px, py, s] of [[-0.86, 1.42, -1], [0.86, 1.36, 1]]) for (let i = 0; i < 9; i++) tufts.push([straw, cyl(0.004, 0.008, q(0.16, 0.28), 4), px + s * 0.06, py + q(-0.05, 0.03), q(-0.04, 0.04), q(-0.4, 0.4), 0, s * -1.5 + q(-0.45, 0.45)]);
    for (let i = 0; i < 16; i++) tufts.push([straw, cyl(0.004, 0.009, q(0.18, 0.32), 4), q(-0.16, 0.16), 0.72, q(-0.08, 0.08), q(-0.35, 0.35), 0, q(-0.35, 0.35)]);
    make([[dark, cyl(0.045, 0.06, 2, 8), 0, 0.98, -0.02], [dark, cyl(0.03, 0.035, 1.76, 8), 0, 1.4, -0.02, 0, 0, Math.PI / 2 + 0.035], [cloth, cyl(0.17, 0.23, 0.66, 14), 0, 1.13, 0, 0, 0, 0, [1.1, 1, 0.66]], [cloth, cyl(0.085, 0.12, 0.72, 10), -0.5, 1.42, 0, 0, 0, Math.PI / 2 + 0.035], [cloth, cyl(0.12, 0.085, 0.72, 10), 0.5, 1.385, 0, 0, 0, Math.PI / 2 + 0.035], [rust, cyl(0.232, 0.232, 0.03, 14), 0, 0.88, 0, 0, 0, 0, [1.08, 1, 0.68]],
      [sack, ball(0.145, 18), 0.02, 1.68, 0.02, 0.1, 0, -0.16, [0.95, 1.12, 0.95]], [sack, cyl(0.05, 0.11, 0.1, 10), 0, 1.51, 0], [ink, ball(0.026, 8), -0.035, 1.71, 0.15, 0, 0, 0, [1, 1.2, 0.5]], [ink, ball(0.026, 8), 0.07, 1.695, 0.146, 0, 0, 0, [1, 1.2, 0.5]], ...[-2, -1, 0, 1, 2].map((i) => [ink, box(0.005, 0.034, 0.008), 0.022 + i * 0.022, 1.622 + Math.abs(i) * 0.005, 0.148 - Math.abs(i) * 0.006]), [ink, box(0.115, 0.005, 0.008), 0.022, 1.624, 0.147],
      [dark, cyl(0.3, 0.31, 0.02, 20), 0.035, 1.79, 0, -0.08, 0, -0.16], [dark, cyl(0.1, 0.16, 0.2, 16), 0.052, 1.89, -0.01, -0.08, 0, -0.16], ...tufts], x, 0, z, 0.5);
  }

  // ----- 움직임 -----
  const m4 = new THREE.Matrix4(), quat = new THREE.Quaternion(), pos = new V3(), size = new V3(), eul = new THREE.Euler();
  let rock = 0.1, phase = 0, side = 1, tvOn = 0, tvWait = 4, hum = 0, jump = 0, tock = 1;
  // say(이름, 자리, 설정): 소리 내기. 1:1 대전에서는 발소리와 헷갈리지 않게 소리를 내지 않고 텔레비전도 켜지지 않음
  function update(dt, time, camera, player, say) {
    const p = player.pos, near = Math.hypot(p.x - CHAIR.x, p.z - CHAIR.z), living = p.x < -6 && p.z > -1;
    rock += ((near < 2.6 ? 0 : 0.1) - rock) * (1 - Math.exp(-(near < 2.6 ? 9 : 0.7) * dt)); phase += dt * 2.3;
    const swing = Math.sin(phase); chair.rotation.x = swing * rock; chair.rotation.order = 'YXZ'; if (swing * side < -0.9) { side = -side; if (say && rock > 0.05 && near < 11) say('creak', CHAIR, { vol: 0.2, rate: side > 0 ? 1.25 : 1.4, vary: 0.03, most: 1 }); }
    if (say && bells > 0 && (bellWait -= dt) <= 0) { bells--; bellWait = 1.15; say('clockbell', CLOCK, { vol: 0.5, vary: 0, most: 5, near: 12 }); } // 종은 멀리서도 들림
    const beat = Math.sin(time * Math.PI); bob.rotation.z = beat * 0.12; if (beat * tock < -0.6) { tock = -tock; if (say && p.distanceTo(CLOCK) < 11) say('clocktick', CLOCK, { vol: 0.3, rate: tock > 0 ? 1 : 0.88, vary: 0, most: 2 }); }
    tvWait -= dt; if (tvOn > 0) { if ((tvOn -= dt) <= 0) tvWait = 18; } else if (say && living && tvWait <= 0) { tvOn = 7.5; hum = 0; }
    if (tvOn > 0) {
      if ((jump -= dt) <= 0) { jump = 0.045; plain.offset.set(Math.random(), Math.random()); shadow.offset.set((Math.random() - 0.5) * 0.04, (Math.random() - 0.5) * 0.05); }
      screen.map = tvOn < 2.6 && tvOn > 1.1 || tvOn < 4.3 && tvOn > 4.15 ? shadow : plain; const v = (tvOn > 7.3 ? 0.3 : 0.75 + Math.random() * 0.25) * Math.min(1, tvOn * 6); screen.color.setRGB(v * 0.9, v, v * 1.05); tvLight.material.color.setRGB(v * 0.05, v * 0.075, v * 0.095);
      if (say && (hum -= dt) <= 0) { hum = 1.4; say('static', TV, { vol: 0.22, vary: 0.02, most: 2 }); }
    } else { screen.color.setHex(0x0a0c0d); tvLight.material.color.setHex(0); }
    const turn = Math.atan2(camera.position.x, camera.position.z); quat.setFromEuler(eul.set(0, turn, 0));
    wicks.forEach(([x, y, z, k], i) => { const f = 0.82 + Math.sin(time * 9 + k * 5) * 0.09 + Math.sin(time * 23 + k * 11) * 0.07; quat.setFromEuler(eul.set(0, Math.atan2(camera.position.x - x, camera.position.z - z), Math.sin(time * 3.1 + k) * 0.09)); flames.setMatrixAt(i, m4.compose(pos.set(x, y, z), quat, size.set(0.9 + f * 0.15, f * 1.05, 1))); });
    flames.instanceMatrix.needsUpdate = true;
    const g = 0.86 + Math.sin(time * 7.3) * 0.07 + Math.sin(time * 17.1) * 0.05; ringLight.material.color.setRGB(0.145 * g, 0.056 * g, 0.012 * g); tableLight.material.color.setRGB(0.11 * g, 0.043 * g, 0.01 * g);
  }
  let bells = 0, bellWait = 0;
  const ring = (n) => { bells = n; bellWait = 0.7; }, quiet = () => { bells = tvOn = 0; tvWait = 4; }; // quiet: 새 판을 시작하거나 나갈 때
  return { group, update, ring, quiet };
};
