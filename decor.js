// 폐가의 천, 양탄자, 책, 병, 등불과 도움 상자. 무늬는 모두 여기서 직접 그림
window.createDecorKit = (THREE, RoundedBoxGeometry) => {
  let seed = 4321;
  const rnd = (a = 0, b = 1) => { seed = (seed * 16807) % 2147483647; return a + seed / 2147483647 * (b - a); };
  const canvas = (w, h, draw) => { const c = document.createElement('canvas'); c.width = w; c.height = h; draw(c.getContext('2d'), w, h); return c; };
  const texture = (c, color, wrap) => { const t = new THREE.CanvasTexture(c); if (color) t.colorSpace = THREE.SRGBColorSpace; if (wrap) t.wrapS = t.wrapT = THREE.RepeatWrapping; t.anisotropy = 8; return t; };
  const blot = (g, x, y, r, color, W, H) => { // 가장자리가 이어지는 얼룩
    for (const dx of [-W, 0, W]) for (const dy of [-H, 0, H]) {
      if (x + dx + r < 0 || x + dx - r > W || y + dy + r < 0 || y + dy - r > H) continue;
      const q = g.createRadialGradient(x + dx, y + dy, 0, x + dx, y + dy, r); q.addColorStop(0, color); q.addColorStop(0.6, color.replace(/[\d.]+\)$/, (n) => parseFloat(n) * 0.6 + ')')); q.addColorStop(1, color.replace(/[\d.]+\)$/, '0)'));
      g.fillStyle = q; g.fillRect(x + dx - r, y + dy - r, r * 2, r * 2);
    }
  };
  // ---------- 낡은 천 ----------
  const weave = canvas(256, 256, (g, W) => {
    const d = g.createImageData(W, W);
    for (let y = 0; y < W; y++) for (let x = 0; x < W; x++) {
      const over = (Math.floor(x / 4) + Math.floor(y / 4)) % 2, a = Math.abs((over ? y : x) % 4 - 1.5) / 1.5, v = 170 - a * 80 + rnd(-26, 26), i = (y * W + x) * 4;
      d.data[i] = d.data[i + 1] = d.data[i + 2] = v; d.data[i + 3] = 255;
    }
    g.putImageData(d, 0, 0);
  });
  const cloth = canvas(512, 512, (g, W) => {
    g.fillStyle = '#c9c5bf'; g.fillRect(0, 0, W, W);
    for (let i = 0; i < 60; i++) blot(g, rnd(0, W), rnd(0, W), rnd(30, 120), rnd() < 0.5 ? 'rgba(255,250,240,0.12)' : 'rgba(40,30,22,0.13)', W, W);
    for (let i = 0; i < 9; i++) { const x = rnd(0, W), y = rnd(0, W), r = rnd(18, 60); blot(g, x, y, r, 'rgba(50,34,20,0.2)', W, W); blot(g, x + 4, y + 3, r * 0.7, 'rgba(160,140,110,0.16)', W, W); }
    for (let i = 0; i < 260; i++) blot(g, rnd(0, W), rnd(0, W), rnd(1, 4), 'rgba(28,20,12,0.4)', W, W);
    g.globalCompositeOperation = 'multiply'; g.globalAlpha = 0.6; for (const x of [0, 256]) for (const y of [0, 256]) g.drawImage(weave, x, y); // 올
    g.globalAlpha = 1; g.globalCompositeOperation = 'source-over';
    for (let i = 0; i < 40; i++) { g.strokeStyle = `rgba(230,220,200,${rnd(0.08, 0.3)})`; g.lineWidth = rnd(0.6, 1.4); g.beginPath(); const x = rnd(0, W), y = rnd(0, W); g.moveTo(x, y); g.quadraticCurveTo(x + rnd(-20, 20), y + rnd(-20, 20), x + rnd(-30, 30), y + rnd(-30, 30)); g.stroke(); } // 풀린 실
  });
  const clothMap = texture(cloth, true, true), weaveMap = texture(weave, false, true); weaveMap.repeat.set(2, 2);
  const fabric = (color) => new THREE.MeshStandardMaterial({ color, map: clothMap, bumpMap: weaveMap, bumpScale: 1.4, roughness: 1, envMapIntensity: 0.7 });

  // ---------- 폭신한 모양: 모서리가 둥글고 가운데가 눌림 ----------
  function soft(w, h, d, r = 0.08, sag = 0, puff = 0) {
    r = Math.min(r, w / 2, h / 2, d / 2);
    const g = new THREE.BoxGeometry(w, h, d, Math.min(12, 4 + Math.round(w * 4)), 5, Math.min(10, 4 + Math.round(d * 4))), P = g.attributes.position, uv = g.attributes.uv, N = g.attributes.normal, v = new THREE.Vector3(), c = new THREE.Vector3();
    const half = new THREE.Vector3(w / 2 - r, h / 2 - r, d / 2 - r), off = rnd(0, 9);
    for (let i = 0; i < P.count; i++) {
      v.fromBufferAttribute(P, i);
      const ax = Math.abs(N.getX(i)) > 0.5, ay = Math.abs(N.getY(i)) > 0.5;
      uv.setXY(i, (ax ? v.z : v.x) + off, (ay ? v.z : v.y) + off * 0.7);
      c.copy(v).clamp(half.clone().negate(), half); v.sub(c); if (v.lengthSq() > 1e-9) v.normalize();
      v.multiplyScalar(r).add(c);
      const u = v.x / w * 2, q = v.z / d * 2, mid = (1 - u * u) * (1 - q * q);
      if (v.y > 0) v.y += (puff - sag) * mid + Math.sin(v.x * 9 + off) * Math.sin(v.z * 11 + off * 2) * 0.006;
      P.setXYZ(i, v.x, v.y, v.z);
    }
    g.computeVertexNormals();
    // 면이 만나는 곳의 법선을 이어서 모서리가 각져 보이지 않게
    const seen = new Map(), key = (i) => `${P.getX(i).toFixed(3)},${P.getY(i).toFixed(3)},${P.getZ(i).toFixed(3)}`;
    for (let i = 0; i < P.count; i++) { const k = key(i), s = seen.get(k) || new THREE.Vector3(); s.x += N.getX(i); s.y += N.getY(i); s.z += N.getZ(i); seen.set(k, s); }
    for (let i = 0; i < P.count; i++) { v.copy(seen.get(key(i))).normalize(); N.setXYZ(i, v.x, v.y, v.z); }
    return g;
  }

  // ---------- 낡은 양탄자 ----------
  const rugCanvas = (base, line, gold, dark) => canvas(512, 768, (g, W, H) => {
    g.clearRect(0, 0, W, H);
    g.strokeStyle = '#b5a68a'; for (let x = 14; x < W - 14; x += 5) for (const y of [0, H - 24]) { g.lineWidth = 2; g.globalAlpha = rnd() < 0.8 ? 1 : 0; g.beginPath(); g.moveTo(x, y ? y : 24); g.lineTo(x + rnd(-4, 4), y ? H - rnd(0, 8) : rnd(0, 8)); g.stroke(); } // 술
    g.globalAlpha = 1; g.fillStyle = base; g.fillRect(8, 20, W - 16, H - 40);
    const frame = (m, w, c) => { g.strokeStyle = c; g.lineWidth = w; g.strokeRect(8 + m, 20 + m, W - 16 - m * 2, H - 40 - m * 2); };
    frame(8, 10, dark); frame(18, 3, gold); frame(40, 34, line); frame(60, 3, gold); frame(68, 6, dark);
    const flower = (x, y, r, c1, c2) => { g.fillStyle = c1; for (let k = 0; k < 8; k++) { const a = k * Math.PI / 4; g.beginPath(); g.ellipse(x + Math.cos(a) * r * 0.55, y + Math.sin(a) * r * 0.55, r * 0.42, r * 0.2, a, 0, 7); g.fill(); } g.fillStyle = c2; g.beginPath(); g.arc(x, y, r * 0.26, 0, 7); g.fill(); };
    for (let x = 48; x < W - 30; x += 52) for (const y of [60, H - 60]) flower(x, y, 15, gold, dark);
    for (let y = 112; y < H - 90; y += 54) for (const x of [48, W - 48]) flower(x, y, 15, gold, dark);
    const diamond = (x, y, w, h, c) => { g.fillStyle = c; g.beginPath(); g.moveTo(x, y - h); for (const [sx, sy] of [[1, -1], [1, 1], [-1, 1], [-1, -1]]) for (let k = 0; k <= 6; k++) { const t = k / 6, u = (sx * sy < 0) === (sx > 0 === sy < 0) ? t : t, px = sy * sx < 0 ? u : 1 - u; g.lineTo(x + sx * w * px + (k % 2) * 5 * sx, y + sy * h * (1 - px)); } g.fill(); };
    diamond(W / 2, H / 2, 150, 235, dark); diamond(W / 2, H / 2, 138, 220, line); diamond(W / 2, H / 2, 100, 165, gold); diamond(W / 2, H / 2, 92, 154, base);
    flower(W / 2, H / 2, 62, gold, dark); flower(W / 2, H / 2, 34, line, gold);
    for (const sy of [-1, 1]) { flower(W / 2, H / 2 + sy * 105, 26, line, gold); for (const sx of [-1, 1]) { flower(W / 2 + sx * 130, H / 2 + sy * 215, 40, gold, dark); flower(W / 2 + sx * 130, H / 2 + sy * 215, 20, line, gold); flower(W / 2 + sx * 128, H / 2 + sy * 130, 18, line, gold); } }
    // 빛바램, 흙, 얼룩, 닳은 자리
    for (let i = 0; i < 60; i++) blot(g, rnd(0, W), rnd(40, H - 40), rnd(30, 130), rnd() < 0.55 ? 'rgba(120,105,85,0.17)' : 'rgba(20,12,8,0.2)', W * 9, H * 9);
    for (let i = 0; i < 8; i++) blot(g, rnd(60, W - 60), rnd(80, H - 80), rnd(20, 60), 'rgba(18,10,6,0.55)', W * 9, H * 9);
    g.globalCompositeOperation = 'source-atop'; g.globalAlpha = 0.2; g.fillStyle = '#6d6154'; g.fillRect(0, 0, W, H); g.globalAlpha = 0.4; g.globalCompositeOperation = 'multiply'; // 올 무늬가 투명한 곳에는 칠해지지 않게 아래에서 다시 지움
    g.globalCompositeOperation = 'source-atop'; g.globalAlpha = 0.22; for (let y = 0; y < H; y += 256) for (let x = 0; x < W; x += 256) g.drawImage(weave, x, y);
    g.globalCompositeOperation = 'destination-out'; g.globalAlpha = 1; // 찢긴 가장자리와 구멍
    for (let i = 0; i < 26; i++) { const side = rnd() < 0.5, x = side ? (rnd() < 0.5 ? 6 : W - 6) : rnd(0, W), y = side ? rnd(0, H) : rnd() < 0.5 ? 18 : H - 18; g.beginPath(); for (let k = 0; k < 7; k++) g.lineTo(x + Math.cos(k) * rnd(3, 15), y + Math.sin(k) * rnd(3, 15)); g.fill(); }
    g.beginPath(); for (let k = 0; k < 9; k++) g.lineTo(150 + Math.cos(k * 0.7) * rnd(8, 22), 560 + Math.sin(k * 0.7) * rnd(8, 26)); g.fill();
  });
  const rugMats = [['#5d2222', '#2b2f45', '#a08754', '#241416'], ['#5b5a4a', '#3d2f2a', '#8f8260', '#22201a']].map((c) => new THREE.MeshStandardMaterial({ map: texture(rugCanvas(...c), true), bumpMap: weaveMap, bumpScale: 1, roughness: 1, alphaTest: 0.5, envMapIntensity: 0.6 }));
  function rug(w, d) { // 살짝 울고 가장자리가 들린 천
    const flip = w > d, g = new THREE.PlaneGeometry(w, d, 16, 18).rotateX(-Math.PI / 2), P = g.attributes.position, uv = g.attributes.uv, o = rnd(0, 9);
    for (let i = 0; i < P.count; i++) {
      const x = P.getX(i), z = P.getZ(i), edge = Math.max(Math.abs(x) / w, Math.abs(z) / d) * 2;
      P.setY(i, 0.008 + Math.max(0, Math.sin(x * 1.9 + z * 1.1 + o)) ** 4 * 0.022 + (edge > 0.99 ? Math.max(0, Math.sin(x * 3 + z * 2.3 + o)) * 0.02 : 0));
      if (flip) uv.setXY(i, z / d + 0.5, x / w + 0.5);
    }
    g.computeVertexNormals();
    return g;
  }

  // ---------- 선반 물건 ----------
  const bookMats = [0x5b2a26, 0x2c3f36, 0x34405a, 0x8a7a58, 0x3a2c22].map((c) => fabric(c)), pages = new THREE.MeshStandardMaterial({ color: 0xb8aa88, roughness: 1 });
  const glass = new THREE.MeshStandardMaterial({ color: 0x31483a, roughness: 0.18, metalness: 0.1 }), brown = new THREE.MeshStandardMaterial({ color: 0x4a2a14, roughness: 0.2, metalness: 0.1 }), jar = new THREE.MeshStandardMaterial({ color: 0x8d9a8e, roughness: 0.25 });
  const bottle = (r, h) => new THREE.LatheGeometry([[0, 0], [r * 0.92, 0], [r, h * 0.03], [r, h * 0.55], [r * 0.85, h * 0.66], [r * 0.36, h * 0.78], [r * 0.34, h * 0.96], [r * 0.42, h * 0.97], [r * 0.42, h], [0, h]].map(([x, y]) => new THREE.Vector2(x, y)), 14);
  const can = (r, h) => new THREE.LatheGeometry([[0, 0], [r, 0], [r, h * 0.05], [r * 0.95, h * 0.07], [r * 0.95, h * 0.93], [r, h * 0.95], [r, h], [r * 0.9, h * 0.98], [0, h * 0.98]].map(([x, y]) => new THREE.Vector2(x, y)), 16);

  // ---------- 도움 상자 ----------
  const packMap = texture(canvas(256, 256, (g, W) => {
    g.fillStyle = '#d9d6cb'; g.fillRect(0, 0, W, W);
    for (let i = 0; i < 40; i++) blot(g, rnd(0, W), rnd(0, W), rnd(10, 60), rnd() < 0.5 ? 'rgba(255,255,250,0.25)' : 'rgba(90,75,50,0.12)', W, W);
    g.fillStyle = '#1f9a4c'; g.beginPath(); g.arc(128, 128, 78, 0, 7); g.fill();
    g.fillStyle = '#f2f0e6'; g.fillRect(110, 78, 36, 100); g.fillRect(78, 110, 100, 36);
    for (let i = 0; i < 70; i++) { g.strokeStyle = `rgba(${rnd() < 0.5 ? '70,60,45' : '245,243,235'},${rnd(0.1, 0.5)})`; g.lineWidth = rnd(0.5, 2); const x = rnd(0, W), y = rnd(0, W); g.beginPath(); g.moveTo(x, y); g.lineTo(x + rnd(-24, 24), y + rnd(-10, 10)); g.stroke(); }
    g.strokeStyle = 'rgba(70,55,35,.55)'; g.lineWidth = 7; g.strokeRect(2, 2, W - 4, W - 4);
  }), true);
  const packMat = new THREE.MeshStandardMaterial({ map: packMap, roughness: 0.5, metalness: 0.15, emissive: 0x9fd8b0, emissiveMap: packMap, emissiveIntensity: 0.16 }), steel = new THREE.MeshStandardMaterial({ color: 0x8b9094, roughness: 0.35, metalness: 0.9 }), seam = new THREE.MeshStandardMaterial({ color: 0x3b3a34, roughness: 0.8 });
  const packGeo = new RoundedBoxGeometry(0.52, 0.36, 0.26, 3, 0.035), seamGeo = new THREE.BoxGeometry(0.523, 0.008, 0.263), handleGeo = new THREE.TorusGeometry(0.075, 0.012, 8, 16, Math.PI), latchGeo = new RoundedBoxGeometry(0.045, 0.06, 0.02, 2, 0.006);
  function pack() {
    const g = new THREE.Group(), add = (geo, m, x, y, z) => { const o = new THREE.Mesh(geo, m); o.position.set(x, y, z); o.castShadow = true; g.add(o); return o; };
    add(packGeo, packMat, 0, 0, 0); add(seamGeo, seam, 0, 0.09, 0); add(handleGeo, steel, 0, 0.175, 0);
    for (const x of [-0.17, 0.17]) for (const z of [-0.135, 0.135]) add(latchGeo, steel, x, 0.09, z);
    return g;
  }

  // ---------- 총알 상자: 뚜껑이 열린 국방색 철 상자 ----------
  const canMap = texture(canvas(256, 128, (g, W, H) => {
    g.fillStyle = '#4d5638'; g.fillRect(0, 0, W, H); for (let i = 0; i < 500; i++) { g.fillStyle = `rgba(${i % 2 ? '20,24,12' : '150,155,120'},${(i * 7 % 10) / 90})`; g.fillRect(i * 73 % W, i * 41 % H, 2 + i % 9, 1 + i % 3); }
    for (let i = 0; i < 26; i++) { g.fillStyle = `rgba(112,62,30,${0.2 + i % 4 * 0.12})`; g.fillRect(i * 97 % W, i % 2 ? H - 5 : 0, 5 + i % 7, 3 + i % 4); }
    g.fillStyle = '#e7d58a'; g.textAlign = 'center'; g.font = '900 54px "Malgun Gothic", sans-serif'; g.fillText('탄약', W / 2, 66); g.font = 'bold 21px "Malgun Gothic", sans-serif'; g.fillText('총알 가득', W / 2, 98); g.fillRect(20, 14, W - 40, 3); g.fillRect(20, 110, W - 40, 3);
  }), true);
  const canMat = new THREE.MeshStandardMaterial({ map: canMap, roughness: 0.55, metalness: 0.35, emissive: 0xd8cf9a, emissiveMap: canMap, emissiveIntensity: 0.22 }), brass = new THREE.MeshStandardMaterial({ color: 0xc8963c, roughness: 0.28, metalness: 0.85, emissive: 0x5a3a0c, emissiveIntensity: 0.5 }), copper = new THREE.MeshStandardMaterial({ color: 0xa8623a, roughness: 0.35, metalness: 0.8 });
  const canGeo = new RoundedBoxGeometry(0.54, 0.32, 0.28, 3, 0.02), lidGeo = new RoundedBoxGeometry(0.55, 0.035, 0.29, 2, 0.012), wellGeo = new THREE.BoxGeometry(0.48, 0.004, 0.22), caseGeo = new THREE.CylinderGeometry(0.017, 0.017, 0.09, 10), tipGeo = new THREE.LatheGeometry([[0.0145, 0], [0.0135, 0.018], [0.007, 0.04], [0.0001, 0.05]].map(([x, y]) => new THREE.Vector2(x, y)), 10);
  function ammo() {
    const g = new THREE.Group(), add = (geo, m, x, y, z) => { const o = new THREE.Mesh(geo, m); o.position.set(x, y, z); o.castShadow = true; g.add(o); return o; };
    add(canGeo, canMat, 0, -0.02, 0); add(wellGeo, seam, 0, 0.142, 0); const lid = add(lidGeo, canMat, 0, 0.27, -0.185); lid.rotation.x = 1.25;
    const cases = new THREE.InstancedMesh(caseGeo, brass, 33), tips = new THREE.InstancedMesh(tipGeo, copper, 33), m = new THREE.Matrix4();
    for (let i = 0; i < 33; i++) { const x = (i % 11 - 5) * 0.041, z = (Math.floor(i / 11) - 1) * 0.06, y = (i * 7 % 5) * 0.004; cases.setMatrixAt(i, m.makeTranslation(x, 0.165 + y, z)); tips.setMatrixAt(i, m.makeTranslation(x, 0.21 + y, z)); }
    cases.castShadow = true; g.add(cases, tips); for (const x of [-0.17, 0.17]) add(latchGeo, steel, x, 0.11, 0.142);
    const bar = add(handleGeo, steel, 0.27, 0.03, 0); bar.rotation.y = Math.PI / 2; return g;
  }

  // ---------- 등불 갓 ----------
  const shade = () => new THREE.LatheGeometry([[0.03, 0.2], [0.05, 0.19], [0.07, 0.12], [0.24, 0], [0.25, -0.012], [0.235, -0.004], [0.06, 0.1], [0.03, 0.12]].map(([x, y]) => new THREE.Vector2(x, y)), 24);
  // ---------- 버려진 냉장고: 앞은 +z. 문 둘, 손잡이, 녹과 때 ----------
  function fridge() {
    let s = 77; const r = (a = 0, b = 1) => { s = (s * 16807) % 2147483647; return a + s / 2147483647 * (b - a); }; // rnd()의 차례를 바꾸지 않게 따로
    const skin = (w, h, edge) => { const c = canvas(w, h, (g) => {
      g.fillStyle = '#b9b8a8'; g.fillRect(0, 0, w, h);
      for (let i = 0; i < 34; i++) { const x = r(0, w), y = r(0, h), q = r(30, 130), k = g.createRadialGradient(x, y, 0, x, y, q), a = r(0.06, 0.2), t = i % 3 ? '92,84,58' : '214,212,200'; k.addColorStop(0, `rgba(${t},${a})`); k.addColorStop(1, `rgba(${t},0)`); g.fillStyle = k; g.fillRect(x - q, y - q, q * 2, q * 2); }
      { const k = g.createLinearGradient(0, h, 0, h * 0.55); k.addColorStop(0, 'rgba(58,44,28,.75)'); k.addColorStop(1, 'rgba(58,44,28,0)'); g.fillStyle = k; g.fillRect(0, 0, w, h); }
      const rust = (x, y, q) => { for (let i = 0; i < 26; i++) { const a = r(0, 6.3), d = q * Math.sqrt(r()), u = q * r(0.12, 0.42); g.fillStyle = `rgba(${['96,50,24', '128,70,32', '58,32,20'][i % 3]},${r(0.25, 0.65)})`; g.beginPath(); g.ellipse(x + Math.cos(a) * d, y + Math.sin(a) * d * 0.7, u, u * r(0.5, 1), r(0, 3), 0, 7); g.fill(); } for (let i = 0; i < 5; i++) { const px = x + r(-q, q), len = r(40, 190), k = g.createLinearGradient(0, y, 0, y + len); k.addColorStop(0, 'rgba(112,60,28,.55)'); k.addColorStop(1, 'rgba(112,60,28,0)'); g.fillStyle = k; g.fillRect(px, y, r(2, 8), len); } };
      for (let i = 0; i < edge; i++) rust(i % 2 ? r(0, w * 0.12) : w - r(0, w * 0.12), r(0.05, 1) * h, r(10, 34)); for (let i = 0; i < edge; i++) rust(r(0, w), i % 3 ? h - r(0, 26) : r(0, 14), r(10, 40)); rust(w * 0.62, h * 0.36, 26);
      for (let i = 0; i < 46; i++) { const x = r(0, w), y = r(0, h), a = r(-0.6, 0.6), l = r(14, 80); g.strokeStyle = `rgba(${i % 2 ? '70,66,54' : '225,224,214'},${r(0.15, 0.45)})`; g.lineWidth = r(0.8, 2); g.beginPath(); g.moveTo(x, y); g.lineTo(x + Math.cos(a) * l, y + Math.sin(a) * l); g.stroke(); }
    }); return new THREE.MeshStandardMaterial({ map: texture(c, true), color: 0xc4c4bc, roughness: 0.55, metalness: 0.12 }); };
    const G = new THREE.Group(), side = skin(512, 1024, 7), low = skin(512, 768, 6), up = skin(512, 384, 4), dark = new THREE.MeshStandardMaterial({ color: 0x14130f, roughness: 0.95 }), steel = new THREE.MeshStandardMaterial({ color: 0x8c8a80, roughness: 0.4, metalness: 0.8 });
    const put = (x, y, z, geo, m) => { const o = new THREE.Mesh(geo, m); o.position.set(x, y, z); o.castShadow = o.receiveShadow = true; G.add(o); return o; };
    put(0, 1.03, -0.04, new RoundedBoxGeometry(0.93, 1.9, 0.8, 3, 0.035), side); put(0, 0.05, -0.05, new THREE.BoxGeometry(0.86, 0.1, 0.72), dark); put(0, 1.03, 0.365, new THREE.BoxGeometry(0.88, 1.84, 0.02), dark);
    const door = (y, h, m, turn) => { const P = new THREE.Group(); P.position.set(0.455, y, 0.375); P.rotation.y = turn; const add = (x, yy, z, geo, mm) => { const o = new THREE.Mesh(geo, mm); o.position.set(x, yy, z); o.castShadow = o.receiveShadow = true; P.add(o); return o; }; add(-0.455, 0, 0.035, new RoundedBoxGeometry(0.91, h, 0.07, 4, 0.028), m); add(-0.455, 0, -0.005, new THREE.BoxGeometry(0.86, h - 0.05, 0.02), dark);
      const H = Math.min(0.42, h * 0.5), at = h > 0.8 ? h / 2 - H / 2 - 0.1 : -h / 2 + H / 2 + 0.07; add(-0.84, at, 0.105, new RoundedBoxGeometry(0.034, H, 0.026, 3, 0.012), steel); for (const e of [-1, 1]) add(-0.84, at + e * (H / 2 - 0.03), 0.085, new THREE.BoxGeometry(0.03, 0.03, 0.05), steel); G.add(P); return P; };
    door(0.71, 1.17, low, 0.05); const top = door(1.63, 0.62, up, 0); { const o = new THREE.Mesh(new RoundedBoxGeometry(0.2, 0.045, 0.012, 2, 0.005), steel); o.position.set(-0.24, 0.2, 0.074); top.add(o); }
    for (const y of [0.12, 1.31, 1.95]) put(0.44, y, 0.4, new THREE.BoxGeometry(0.05, 0.02, 0.06), dark); // 경첩
    return G;
  }
  return { rnd, fridge, fabric, soft, rug, rugMats, bookMats, pages, glass, brown, jar, bottle, can, pack, ammo, shade };
};
