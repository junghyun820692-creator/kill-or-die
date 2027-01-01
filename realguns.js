// 실제로 있는 총을 치수에 맞춰 직접 만든 모델이에요. 단위는 mm이고, f는 앞(총구 쪽), y는 위, x는 오른쪽이에요.
// 방아쇠가 f = 0, 총열 가운데가 y = 0 이에요.
window.createRealGuns = (THREE, RoundedBoxGeometry, mergeGeometries, metal) => {
  const V2 = THREE.Vector2, K = 0.001;
  function paint(size, draw) {
    const c = document.createElement('canvas'); c.width = c.height = size; draw(c.getContext('2d'), size);
    const t = new THREE.CanvasTexture(c); t.wrapS = t.wrapT = THREE.RepeatWrapping; t.anisotropy = 4; return t;
  }
  let seed = 7; const rnd = () => (seed = seed * 16807 % 2147483647) / 2147483647;
  const rough = paint(512, (g, n) => { // 손때와 긁힌 자국
    g.fillStyle = '#bdbdbd'; g.fillRect(0, 0, n, n);
    for (let i = 0; i < 60; i++) { const x = rnd() * n, y = rnd() * n, r = 20 + rnd() * 90, v = rnd() < 0.5 ? 90 : 230, q = g.createRadialGradient(x, y, 0, x, y, r); q.addColorStop(0, `rgba(${v},${v},${v},.22)`); q.addColorStop(1, `rgba(${v},${v},${v},0)`); g.fillStyle = q; g.fillRect(x - r, y - r, r * 2, r * 2); }
    for (let i = 0; i < 1100; i++) { const v = 80 + rnd() * 170 | 0; g.strokeStyle = `rgba(${v},${v},${v},.4)`; g.lineWidth = 0.6 + rnd(); const x = rnd() * n, y = rnd() * n; g.beginPath(); g.moveTo(x, y); g.lineTo(x + rnd() * 50 - 25, y + rnd() * 12 - 6); g.stroke(); }
  });
  const shade = paint(512, (g, n) => { // 색이 아주 조금씩 다르게
    g.fillStyle = '#e6e6e6'; g.fillRect(0, 0, n, n);
    for (let i = 0; i < 90; i++) { const x = rnd() * n, y = rnd() * n, r = 15 + rnd() * 80, v = rnd() < 0.5 ? 150 : 255, q = g.createRadialGradient(x, y, 0, x, y, r); q.addColorStop(0, `rgba(${v},${v},${v},.1)`); q.addColorStop(1, `rgba(${v},${v},${v},0)`); g.fillStyle = q; g.fillRect(x - r, y - r, r * 2, r * 2); }
    for (let i = 0; i < 260; i++) { g.strokeStyle = `rgba(255,255,255,${rnd() * 0.5})`; g.lineWidth = 0.5 + rnd() * 0.8; const x = rnd() * n, y = rnd() * n; g.beginPath(); g.moveTo(x, y); g.lineTo(x + rnd() * 30 - 15, y + rnd() * 6 - 3); g.stroke(); }
  });
  shade.colorSpace = THREE.SRGBColorSpace;
  const grain = paint(256, (g, n) => { g.fillStyle = '#808080'; g.fillRect(0, 0, n, n); for (let i = 0; i < 9000; i++) { const v = rnd() * 255 | 0; g.fillStyle = `rgba(${v},${v},${v},.5)`; g.fillRect(rnd() * n, rnd() * n, 2, 2); } }); // 플라스틱 겉면
  const check = paint(128, (g, n) => { g.fillStyle = '#404040'; g.fillRect(0, 0, n, n); for (let y = 0; y < 8; y++) for (let x = 0; x < 8; x++) { const X = x * 16 + 8, Y = y * 16 + 8, q = g.createRadialGradient(X, Y, 0, X, Y, 9); q.addColorStop(0, '#fff'); q.addColorStop(1, '#303030'); g.fillStyle = q; g.beginPath(); g.moveTo(X, Y - 8); g.lineTo(X + 8, Y); g.lineTo(X, Y + 8); g.lineTo(X - 8, Y); g.fill(); } });
  const wood = paint(512, (g, n) => { // 호두나무
    g.fillStyle = '#4a2916'; g.fillRect(0, 0, n, n);
    for (let i = 0; i < 260; i++) { const y = rnd() * n, a = rnd() * 14, p = rnd() * 6; g.strokeStyle = rnd() < 0.5 ? `rgba(40,20,8,${0.1 + rnd() * 0.35})` : `rgba(140,84,44,${0.08 + rnd() * 0.18})`; g.lineWidth = 0.7 + rnd() * 3; g.beginPath(); for (let x = 0; x <= n; x += 16) g.lineTo(x, y + Math.sin(x / n * Math.PI * 2 + p) * a); g.stroke(); }
  });
  wood.colorSpace = THREE.SRGBColorSpace;
  const M = {
    blue: metal({ color: 0x3a3d42, map: shade, metalness: 0.92, roughness: 0.6, roughnessMap: rough }),     // 검게 처리한 쇠
    dark: metal({ color: 0x222427, map: shade, metalness: 0.75, roughness: 0.72, roughnessMap: rough }),
    poly: metal({ color: 0x26282b, map: shade, metalness: 0, roughness: 0.82, roughnessMap: rough, bumpMap: grain, bumpScale: 0.5 }), // 단단한 플라스틱
    steel: metal({ color: 0xb2b5b8, map: shade, metalness: 1, roughness: 0.42, roughnessMap: rough }),
    grip: metal({ color: 0x1c1d1f, metalness: 0, roughness: 0.85, bumpMap: check, bumpScale: 1.4 }),
    walnut: metal({ color: 0xffffff, map: wood, metalness: 0, roughness: 0.62, roughnessMap: rough }),
    tan: metal({ color: 0xa88f68, map: shade, metalness: 0.05, roughness: 0.8, roughnessMap: rough, bumpMap: grain, bumpScale: 0.4 }),
    green: metal({ color: 0x4c5638, map: shade, metalness: 0.02, roughness: 0.8, roughnessMap: rough, bumpMap: grain, bumpScale: 0.5 }),
    hole: metal({ color: 0x060607, metalness: 0.2, roughness: 1 }),
    brass: metal({ color: 0xb98a3c, metalness: 1, roughness: 0.35 }),
    glass: metal({ color: 0x16283c, metalness: 1, roughness: 0.06 }),
    smoke: metal({ color: 0x5b4a35, metalness: 0.1, roughness: 0.22, transparent: true, opacity: 0.72 }),
    white: metal({ color: 0xe9ece6, metalness: 0, roughness: 0.5 }), red: metal({ color: 0xc42318, metalness: 0, roughness: 0.5 }),
  };

  function kit() {
    const bin = new Map();
    const put = (geo, m) => {
      const g = geo.index ? geo.toNonIndexed() : geo;
      for (const k of Object.keys(g.attributes)) if (!['position', 'normal', 'uv'].includes(k)) g.deleteAttribute(k);
      if (!bin.has(m)) bin.set(m, []);
      bin.get(m).push(g);
    };
    const tone = (w) => { const a = w.attributes.uv; for (let i = 0; i < a.count; i++) a.setXY(i, a.getX(i) * 7, a.getY(i) * 7); return w; };
    const line = (pts, o) => { // 점마다 [f, y, 둥글기]
      const n = pts.length, at = (i) => new V2(pts[(i + n) % n][0] * K, pts[(i + n) % n][1] * K);
      for (let i = 0; i < n; i++) {
        const p = at(i), r = (pts[i][2] || 0) * K, a = at(i - 1).sub(p), b = at(i + 1).sub(p);
        if (!r) { i ? o.lineTo(p.x, p.y) : o.moveTo(p.x, p.y); continue; }
        const A = a.clone().setLength(Math.min(r, a.length() * 0.49)).add(p), B = b.clone().setLength(Math.min(r, b.length() * 0.49)).add(p);
        i ? o.lineTo(A.x, A.y) : o.moveTo(A.x, A.y); o.quadraticCurveTo(p.x, p.y, B.x, B.y);
      }
      o.closePath(); return o;
    };
    const T = {
      // 옆모습을 그려서 두께 w로 만듦. b: 모서리 깎기
      prof(pts, w, m, { x = 0, b = 1.5, holes = [], seg = 2 } = {}) {
        const s = line(pts, new THREE.Shape()); for (const h of holes) s.holes.push(line(h, new THREE.Path()));
        const d = Math.max(0.2, w - b * 2) * K, g = new THREE.ExtrudeGeometry(s, { depth: d, bevelEnabled: b > 0, bevelSize: b * K, bevelOffset: -b * K, bevelThickness: b * K, bevelSegments: seg, curveSegments: 5 });
        put(tone(g.translate(0, 0, -d / 2).rotateY(Math.PI / 2).translate(x * K, 0, 0)), m);
      },
      box(f, y, x, L, H, W, m, r = 0.8, rot = 0) { put(tone(new RoundedBoxGeometry(W * K, H * K, L * K, 1, Math.min(r, L / 2.1, H / 2.1, W / 2.1) * K).rotateX(-rot).translate(x * K, y * K, -f * K)), m); },
      tube(f, y, x, len, r, m, r2 = r, seg = 28) { put(new THREE.CylinderGeometry(r2 * K, r * K, len * K, seg).rotateX(-Math.PI / 2).translate(x * K, y * K, -(f + len / 2) * K), m); }, // 앞으로 뻗은 대롱
      pin(f, y, x, w, r, m, seg = 20) { put(new THREE.CylinderGeometry(r * K, r * K, w * K, seg).rotateZ(Math.PI / 2).translate(x * K, y * K, -f * K), m); }, // 옆으로 박힌 핀
      pole(f, y, x, h, r, m, rot = 0) { put(new THREE.CylinderGeometry(r * K, r * K, h * K, 18).rotateX(rot).translate(x * K, y * K, -f * K), m); },
      shell(f, y, len, r, r2, m) { put(new THREE.LatheGeometry([[r, 0], [r, len], [r2, len], [r2, 0], [r, 0]].map(([a, b]) => new V2(a * K, b * K)), 32).rotateX(-Math.PI / 2).translate(0, y * K, -f * K), m); }, // 속이 빈 대롱
      bore(f, r) { T.tube(f - 3, 0, 0, 3.3, r, M.hole); },
      ring(f, y, R, r, m) { put(new THREE.TorusGeometry(R * K, r * K, 10, 32).translate(0, y * K, -f * K), m); },
      rail(f0, f1, y, m = M.dark, w = 21, x = 0, side = 0) { // 위쪽 레일
        const L = f1 - f0; if (side) T.box((f0 + f1) / 2, y, x, L, w - 5, 4, m, 0.6); else T.box((f0 + f1) / 2, y, x, L, 4, w - 5, m, 0.6);
        for (let f = f0 + 4; f < f1 - 3; f += 10) if (side) T.box(f, y, x + side * 3.2, 5.6, w, 3.6, m, 0.6); else T.box(f, y + 3.2, x, 5.6, 3.6, w, m, 0.6);
      },
      guard(f0, f1, y0, y1, w = 8, m = M.dark) { T.prof([[f0, y0], [f1, y0], [f1, y1 + 8, 4], [f1 - 7, y1, 6], [f0 + 7, y1, 8], [f0, y1 + 10, 5]], w, m, { b: 1, holes: [[[f0 + 2.4, y0 - 2], [f1 - 2.4, y0 - 2], [f1 - 2.6, y1 + 9, 4], [f1 - 8, y1 + 2.6, 5], [f0 + 8, y1 + 2.6, 7], [f0 + 2.6, y1 + 11, 4]]] }); }, // 방아쇠울
      trigger(m = M.dark, y = -20, w = 6) { T.prof([[4, y + 4], [-3, y + 4], [-1.5, y - 7, 5], [1.5, y - 17, 3], [6, y - 17, 2], [3.5, y - 7, 6]], w, m, { b: 0.8 }); },
      mag(f, y, len, deep, bend, w, m, ribs = 3) { // 휘어진 탄창
        const N = 12, a = [], c = []; let px = f, py = y, ang = 0;
        for (let i = 0; i <= N; i++) { a.push([px + Math.cos(ang) * deep / 2, py + Math.sin(ang) * deep / 2]); c.unshift([px - Math.cos(ang) * deep / 2, py - Math.sin(ang) * deep / 2]); ang += bend / N; px += Math.sin(ang) * len / N; py -= Math.cos(ang) * len / N; }
        T.prof([...a, ...c], w, m, { b: 1.6 });
        for (let k = 1; k <= ribs; k++) { const e = (d) => a.map((p, i) => [p[0] + (c[N - i][0] - p[0]) * d, p[1] + (c[N - i][1] - p[1]) * d]).slice(1, N); const d = k / (ribs + 1); T.prof([...e(d - 0.035), ...e(d + 0.035).reverse()], w + 2, m, { b: 0.7 }); }
        T.box(px + Math.sin(ang) * 1, py, 0, deep + 5, 6, w + 3, m, 1.5, -ang);
      },
      scope(f0, f1, y, r = 15, m = M.dark) { // 조준경
        const mid = (f0 + f1) / 2;
        T.tube(f0 + 40, y, 0, f1 - f0 - 80, r, m); T.tube(f0, y, 0, 45, r + 6, m, r + 6); T.tube(f0 + 45, y, 0, 14, r + 6, m, r); T.tube(f1 - 62, y, 0, 22, r, m, r + 10); T.tube(f1 - 40, y, 0, 40, r + 10, m);
        T.tube(f1 - 0.5, y, 0, 1, r + 7.5, M.glass); T.tube(f0 - 0.5, y, 0, 1, r + 3.5, M.glass);
        T.tube(f0 + 8, y, 0, 16, r + 7.2, M.grip); T.pole(mid, y + r + 7, 0, 18, 11, m); T.pole(mid, y + r + 13, 0, 6, 12, M.grip); T.pin(mid, y, r + 7, 18, 11, m); T.pin(mid, y, r + 14, 5, 12, M.grip);
        for (const f of [f0 + 72, f1 - 78]) { T.tube(f - 9, y, 0, 18, r + 3, m); T.box(f, y - r - 5, 0, 18, 14, 22, m); for (const s of [-1, 1]) T.pin(f, y, s * (r + 3), 4, 3, M.steel, 6); }
      },
      done() { return [...bin].map(([mat, list]) => ({ geo: mergeGeometries(list), mat })); },
    };
    return T;
  }
  const slots = (T, f, n, step, y, h, w, m = M.hole, x = 0, L = 2.2, rot = 0) => { for (let i = 0; i < n; i++) T.box(f + i * step, y, x, L, h, w, m, 0.3, rot); };

  const BUILD = {
    m1911(T) { // 콜트 M1911
      T.prof([[-76, -10], [-76, 11, 5], [-70, 13, 2], [124, 13, 3], [126, 9, 2], [126, -9, 2]], 23, M.blue, { b: 3 });
      slots(T, -69, 9, 3.6, 3, 17, 23.6);
      T.box(8, 9, 6, 42, 9, 13, M.steel, 1); T.box(8, 9.4, 11.4, 43, 9, 0.8, M.hole, 0.2); // 탄피가 나오는 곳
      T.tube(110, 0, 0, 18, 8.6, M.steel); T.prof([[96, -8], [126, -8], [126, -19, 4], [96, -19, 2]], 17, M.blue, { b: 2.5 }); T.bore(128.2, 5.7);
      T.prof([[-68, -9], [96, -9], [96, -19, 6], [30, -21, 3], [30, -26], [-20, -26], [-32, -62, 20], [-46, -110, 2], [-79, -103, 3], [-64, -52, 20], [-70, -34, 8], [-92, -20, 6], [-90, -14, 3]], 19, M.blue, { b: 2 });
      T.guard(-14, 34, -24, -53, 10, M.blue); T.trigger(M.steel, -22, 7);
      for (const s of [-1, 1]) { T.prof([[-25, -33, 3], [-60, -33, 6], [-60, -52, 14], [-73, -98, 3], [-47, -104, 3], [-34, -66, 14]], 6, M.walnut, { x: s * 11.5, b: 2.4 }); for (const [f, y] of [[-34, -44], [-56, -92]]) { T.pin(f, y, s * 14.2, 1.6, 4, M.steel); T.box(f, y, s * 15, 6, 0.9, 0.4, M.hole, 0.1); } }
      T.prof([[-78, 6, 3], [-86, 12, 3], [-94, 12, 2], [-88, -2, 4], [-80, -14], [-72, -8]], 8, M.blue, { b: 1 }); // 공이치기
      T.box(-61, -109, 0, 34, 4, 17, M.blue, 1, 0.23); T.box(-3, -12.5, -11.4, 36, 5, 3, M.blue, 1); T.prof([[-46, -6, 2], [-72, -5, 2], [-74, -12, 2], [-50, -14, 2]], 4, M.blue, { x: -12, b: 0.8 });
      T.box(-68, 15.6, 0, 9, 5, 14, M.dark); T.box(-72, 16.4, 0, 3, 3, 3, M.hole, 0.2); T.box(118, 15.6, 0, 8, 5, 3, M.dark);
      T.pin(-20, -14, 11.6, 1.5, 3, M.steel); T.pin(-2, -24, 9.8, 1, 2, M.steel); T.pin(-56, -26, 9.8, 1, 2.2, M.steel);
    },
    deagle(T) { // 데저트 이글
      T.prof([[-80, -12], [-80, 12, 6], [-72, 17, 3], [24, 17], [30, 12], [162, 12, 2], [166, 8, 2], [166, -14, 3], [40, -14]], 32, M.steel, { b: 4 });
      T.prof([[24, 8], [24, 20, 2], [160, 20, 3], [160, 8]], 19, M.steel, { b: 2 }); T.rail(34, 150, 19, M.steel, 15);
      slots(T, -73, 8, 4.4, 1, 20, 32.6); T.box(2, 12, 9, 50, 13, 16, M.dark, 1); T.box(2, 12.4, 15.8, 52, 13, 1, M.hole, 0.2);
      T.tube(150, 0, 0, 17, 9.5, M.steel); T.bore(167.2, 6.4);
      T.prof([[-78, -11], [120, -13], [120, -24, 8], [40, -29, 4], [38, -32], [-22, -34], [-34, -72, 20], [-50, -124, 3], [-88, -116, 4], [-72, -62, 22], [-74, -40, 8], [-102, -22, 7], [-98, -14, 3]], 27, M.steel, { b: 3 });
      T.guard(-14, 42, -30, -64, 12, M.steel); T.trigger(M.dark, -27, 8);
      T.prof([[-22, -44, 4], [-64, -42, 8], [-65, -60, 18], [-82, -112, 4], [-50, -121, 4], [-36, -76, 16]], 36, M.grip, { b: 5 });
      T.prof([[-82, 8, 3], [-92, 15, 3], [-101, 14, 2], [-94, -4, 4], [-84, -14], [-76, -8]], 9, M.dark, { b: 1 });
      T.box(-70, -122, 0, 40, 5, 25, M.dark, 1.5, 0.2); T.prof([[-52, 3, 4], [-70, 6, 4], [-74, -2, 3], [-56, -6, 3]], 38, M.dark, { b: 1.5 });
      T.box(-68, 20.5, 0, 9, 6, 16, M.dark); T.box(-72.5, 21.5, 0, 2, 3.4, 3.4, M.hole, 0.2); T.box(152, 26, 0, 9, 6, 3.4, M.dark);
      T.pin(-4, -23, 13.8, 1.4, 3, M.dark); T.pin(52, -20, 13.8, 1.4, 4.5, M.dark); T.box(8, -18, -14, 40, 6, 2.6, M.dark);
    },
    glock(T) { // 글록 18
      T.prof([[-68, -9], [-68, 11, 3], [-64, 14, 2], [111, 14, 3], [114, 10, 2], [114, -9, 2]], 25.5, M.dark, { b: 2.6 });
      slots(T, -62, 7, 4.4, 2, 19, 26.1); T.box(8, 9, 6.6, 36, 10, 13.4, M.blue, 1); T.box(8, 9.4, 12.6, 37, 10, 0.8, M.hole, 0.2);
      T.tube(98, 0, 0, 17.5, 6.8, M.blue); T.bore(115.7, 4.6); T.tube(100, -14, 0, 13, 4.6, M.blue);
      T.prof([[-66, -8.5], [110, -8.5], [110, -21, 3], [34, -24, 3], [30, -27], [-18, -27], [-26, -52, 14], [-30, -58, 4], [-29, -72, 4], [-34, -78, 4], [-33, -92, 4], [-40, -108, 3], [-72, -100, 3], [-58, -56, 18], [-60, -36, 10], [-80, -20, 7], [-78, -12, 3]], 28, M.poly, { b: 4 });
      T.guard(-14, 34, -25, -53, 11, M.poly); T.trigger(M.poly, -22, 7); T.box(1.5, -31, 0, 2, 12, 2.4, M.dark, 0.5, -0.1);
      for (const s of [-1, 1]) T.prof([[-24, -58, 5], [-56, -54, 6], [-68, -96, 4], [-42, -103, 4]], 2.4, M.grip, { x: s * 13.6, b: 0.8 });
      T.prof([[-39, -106], [-71, -98], [-82, -146, 2], [-50, -154, 2]], 21, M.dark, { b: 1.5 }); T.box(-66.5, -152, 0, 37, 7, 25, M.poly, 1.5, 0.24); // 긴 탄창
      T.box(66, -23, 0, 60, 4, 20, M.poly, 0.8); for (const f of [48, 62, 76]) T.box(f, -26, 0, 5, 3, 20, M.poly, 0.4);
      T.box(-61, 16.2, 0, 7, 4.6, 15, M.dark); T.box(-65, 17, 0, 0.8, 3, 5, M.white, 0.2); T.box(104, 16.2, 0, 5, 4.6, 3.4, M.dark); T.pin(-54, 5, -13.4, 2.4, 4.6, M.dark);
      T.box(-4, -12.5, -14, 30, 4, 2, M.dark, 0.6); for (const [f, y] of [[14, -15], [-8, -19], [-52, -22]]) T.pin(f, y, 14, 0.8, 2, M.blue);
    },
    mp5(T) { // MP5
      T.tube(-196, 0, 0, 330, 17, M.blue); T.prof([[-196, 4], [128, 4], [128, -26, 3], [66, -28], [-196, -28, 3]], 30, M.blue, { b: 4 });
      T.tube(120, 27, 0, 128, 9, M.blue); T.tube(-196, 0, 0, 4, 19, M.dark);
      T.prof([[128, 18, 6], [300, 18, 8], [304, 6, 4], [304, -22, 10], [286, -30, 8], [140, -34, 10], [128, -28, 4]], 45, M.poly, { b: 9, seg: 3 });
      for (const s of [-1, 1]) for (let i = 0; i < 6; i++) T.box(156 + i * 22, -6, s * 22.4, 12, 25, 1.6, M.hole, 0.7);
      T.tube(300, 0, 0, 72, 8, M.blue); T.tube(356, 0, 0, 20, 10, M.blue); T.bore(376.3, 5); for (const a of [0, 1, 2]) T.box(352, Math.sin(a * 2.1) * 10, Math.cos(a * 2.1) * 10, 9, 4, 4, M.blue);
      T.prof([[300, 6], [338, 6], [332, 28, 3], [306, 28, 3]], 15, M.blue, { b: 2 }); T.ring(318, 43, 14, 2.4, M.blue); T.ring(324, 43, 14, 2.4, M.blue); T.box(321, 40, 0, 4, 20, 2.4, M.dark, 0.5);
      T.box(180, 30, -13, 32, 7, 18, M.dark, 2, 0.3); // 장전 손잡이
      T.box(-158, 24, 0, 40, 14, 18, M.blue, 2); T.pin(-158, 30, 0, 22, 10, M.dark, 24); T.pin(-158, 30, 0, 24, 5, M.hole);
      T.prof([[66, -24], [-128, -24], [-128, -42, 6], [-86, -50, 8], [-92, -84, 14], [-108, -126, 6], [-72, -134, 6], [-54, -84, 14], [-40, -48, 10], [66, -46]], 32, M.poly, { b: 5, seg: 3 });
      T.guard(-34, 34, -44, -76, 11, M.poly); T.trigger(M.dark, -42, 7); for (const s of [-1, 1]) T.prof([[-52, -72, 6], [-84, -70, 6], [-102, -122, 5], [-74, -128, 5]], 3, M.grip, { x: s * 15.4, b: 1 });
      T.pin(-46, -36, -17, 3, 7, M.dark); T.box(-40, -34, -18.6, 20, 4, 2, M.dark, 0.8, 0.4); [M.white, M.red, M.red].forEach((m, i) => T.box(-32 + i * 7, -30, -16.3, 3, 3, 0.6, m, 0.2));
      T.box(72, -40, 0, 44, 36, 26, M.blue, 2); T.mag(72, -56, 150, 34, 0.42, 21, M.blue, 2);
      T.box(26, 4, 15.8, 60, 17, 3, M.hole, 1); T.box(26, 4, 15.4, 58, 14, 3.4, M.steel, 1);
      T.prof([[-196, 14, 4], [-196, -30, 4], [-222, -28, 10], [-300, -40, 10], [-326, -112, 12], [-350, -108, 5], [-350, 18, 6], [-270, 14, 14]], 30, M.poly, { b: 6, seg: 3 }); T.box(-352, -44, 0, 8, 122, 32, M.grip, 3);
    },
    uzi(T) { // 우지
      T.prof([[-150, -28], [-150, 24, 3], [112, 24, 3], [112, -28, 3]], 44, M.blue, { b: 2.5 }); T.box(-18, 26, 0, 246, 5, 42, M.dark, 1.5);
      for (const s of [-1, 1]) for (const y of [-16, 2]) T.box(-60, y, s * 22, 150, 5, 2.4, M.blue, 1);
      T.box(-24, 28.6, 0, 96, 3, 9, M.hole, 0.5); T.pole(28, 36, 0, 18, 8, M.dark); T.pole(28, 45, 0, 5, 11, M.dark);
      T.tube(110, 0, 0, 26, 17, M.dark); for (let i = 0; i < 14; i++) { const a = i / 14 * Math.PI * 2; T.box(122, Math.sin(a) * 17, Math.cos(a) * 17, 20, 2, 2, M.blue, 0.5); } T.tube(130, 0, 0, 72, 8.5, M.blue); T.bore(202.2, 5);
      T.prof([[36, -26], [112, -26], [112, -48, 8], [96, -54, 6], [36, -46]], 40, M.poly, { b: 6 }); for (let i = 0; i < 5; i++) T.box(50 + i * 12, -38, 0, 3, 16, 41, M.hole, 0.5);
      T.prof([[-74, -26], [30, -26], [28, -38], [-22, -40], [-26, -132, 3], [-66, -132, 3], [-68, -48, 10]], 36, M.poly, { b: 5 }); for (const s of [-1, 1]) T.prof([[-28, -56, 3], [-64, -56, 3], [-63, -126, 3], [-29, -126, 3]], 3, M.grip, { x: s * 17.4, b: 1 });
      T.guard(-26, 34, -36, -72, 11, M.dark); T.trigger(M.dark, -34, 7); T.box(-70, -78, 0, 7, 58, 14, M.dark, 2);
      T.prof([[-30, -130], [-62, -130], [-62, -196, 2], [-30, -196, 2]], 25, M.blue, { b: 1.5 }); T.box(-46, -198, 0, 38, 6, 29, M.dark, 1.5); for (const y of [-150, -165, -180]) T.pin(-46, y, 0, 25.8, 2.4, M.hole);
      for (const [f, h] of [[-138, 20], [92, 20]]) for (const s of [-1, 1]) T.prof([[f - 11, 24], [f + 11, 24], [f + 7, 24 + h, 5], [f - 7, 24 + h, 5]], 3, M.dark, { x: s * 11, b: 0.6 }); T.box(92, 34, 0, 4, 18, 2.4, M.dark, 0.4); T.box(-138, 32, 0, 4, 12, 18, M.dark, 0.6); T.pin(-138, 38, 0, 3, 3, M.hole);
      T.box(12, 6, 22.2, 56, 22, 1, M.hole, 0.4); T.box(12, 6, 21.6, 54, 19, 1.6, M.steel, 0.4); T.box(-40, -32, -19, 18, 8, 5, M.dark, 1);
      for (const s of [-1, 1]) { T.box(-60, -10, s * 26, 170, 11, 4, M.dark, 1.5); T.box(-150, -20, s * 22, 12, 30, 5, M.dark, 1.5); } T.box(22, -14, 0, 12, 40, 56, M.dark, 3); // 접은 개머리판
    },
    p90(T) { // P90
      T.prof([[-250, 26, 8], [-256, -30, 10], [-250, -92, 12], [-226, -98, 10], [-150, -84, 26], [-92, -92, 14], [-72, -104, 12], [-30, -106, 14], [-20, -84, 12], [-22, -58, 14], [24, -58, 14], [34, -84, 14], [44, -100, 12], [86, -98, 14], [98, -70, 14], [104, -40, 14], [152, -28, 10], [152, 10, 6], [130, 24, 8]], 46, M.poly, { b: 9, seg: 3, holes: [[[-14, -36, 8], [22, -36, 8], [18, -52, 8], [-12, -52, 8]], [[-150, -34, 12], [-52, -34, 14], [-60, -64, 14], [-90, -72, 12], [-140, -62, 12]]] });
      T.trigger(M.dark, -30, 9); T.guard(-18, 30, -52, -60, 14, M.poly);
      T.prof([[-218, 25], [96, 25], [96, 44, 4], [-206, 44, 5], [-218, 36, 5]], 34, M.smoke, { b: 4 }); // 위에 얹은 탄창
      for (let i = 0; i < 40; i++) { T.pin(-192 + i * 7, 34, 0, 20, 2.7, M.brass, 10); T.pin(-192 + i * 7, 34, 12, 5, 1.3, M.steel, 8); }
      T.box(98, 34, 0, 10, 22, 36, M.dark, 2); T.prof([[104, 22], [150, 22], [150, 50, 3], [118, 58, 5], [104, 52, 3]], 26, M.blue, { b: 3 });
      T.prof([[-26, 50], [146, 50], [140, 62, 4], [-18, 62, 4]], 18, M.blue, { b: 2 }); T.rail(-20, 138, 60); 
      T.shell(40, 86, 70, 19, 16, M.dark); T.box(75, 68, 0, 54, 12, 20, M.dark, 2); // 조준기
      T.tube(150, 0, 0, 62, 9, M.blue); T.tube(180, 0, 0, 40, 12, M.dark); for (let i = 0; i < 4; i++) T.box(190 + i * 8, 0, 0, 3.4, 25, 9, M.hole, 0.4); T.bore(220.2, 5);
      for (const s of [-1, 1]) { T.box(120, 14, s * 24, 34, 9, 7, M.dark, 2); T.box(-196, -10, s * 23.2, 70, 3, 1.4, M.hole, 0.4); } T.box(-256, -34, 0, 9, 108, 42, M.grip, 4); T.pin(4, -60, 0, 12, 7, M.dark);
    },
    famas(T) { // 파마스
      T.prof([[-330, 28, 8], [-336, -46, 6], [-326, -58, 6], [-190, -54, 10], [-182, -34], [-60, -34], [-60, -20], [150, -18, 6], [160, 2, 6], [150, 22, 8], [-120, 26, 6], [-240, 34, 12]], 48, M.poly, { b: 8, seg: 3 });
      T.box(-338, -10, 0, 10, 84, 46, M.grip, 4);
      T.prof([[-128, 24], [118, 24], [124, 58, 6], [110, 92, 8], [-112, 92, 8], [-134, 58, 8]], 22, M.poly, { b: 4, holes: [[[-104, 36, 5], [94, 36, 5], [98, 58, 5], [88, 78, 6], [-94, 78, 6], [-108, 58, 5]]] }); // 손잡이 겸 가늠자
      T.box(-4, 92, 0, 210, 6, 26, M.poly, 2); slots(T, -90, 18, 10, 95, 4, 27, M.dark, 0, 5); T.box(98, 90, 0, 6, 22, 3, M.dark, 0.5); T.box(-104, 88, 0, 5, 16, 16, M.dark, 1);
      T.tube(150, 0, 0, 210, 9.5, M.blue); T.tube(150, 0, 0, 62, 13, M.dark); for (let i = 0; i < 9; i++) T.ring(236 + i * 8, 0, 11, 2, M.blue); T.tube(330, 0, 0, 58, 11, M.dark); for (const f of [344, 356, 368]) T.box(f, 0, 0, 5, 23.5, 8, M.hole, 0.5); T.bore(388.3, 5.4);
      T.prof([[-54, -30], [20, -30], [16, -40], [-28, -42, 6], [-44, -84, 16], [-54, -124, 6], [-88, -116, 6], [-76, -76, 16], [-70, -44, 8]], 32, M.poly, { b: 5, seg: 3 }); T.guard(-32, 44, -32, -84, 12, M.poly); T.trigger(M.dark, -30, 8);
      for (const s of [-1, 1]) T.prof([[-44, -70, 5], [-72, -66, 5], [-84, -112, 5], [-56, -118, 5]], 3, M.grip, { x: s * 15.4, b: 1 });
      T.box(-160, -48, 0, 58, 26, 28, M.dark, 2); T.mag(-160, -58, 104, 50, -0.12, 23, M.blue, 3);
      for (const s of [-1, 1]) { T.box(40, 30, s * 20, 210, 7, 6, M.dark, 2); T.pin(-58, 28, s * 21, 6, 8, M.dark); T.box(-196, 8, s * 24.4, 58, 22, 1.6, s > 0 ? M.hole : M.dark, 1); for (let i = 0; i < 5; i++) T.box(20 + i * 24, 2, s * 23.8, 12, 5, 2, M.hole, 0.8); } T.box(-196, 8, 24, 52, 16, 2, M.steel, 0.6);
    },
    scar(T) { // SCAR-L
      T.prof([[-190, -22], [-190, 24, 3], [250, 24, 3], [250, -20, 3]], 38, M.tan, { b: 3.5 }); T.rail(-186, 246, 27);
      for (const s of [-1, 1]) { T.rail(130, 244, -2, M.dark, 20, s * 19.5, s); for (let i = 0; i < 6; i++) T.box(-6 + i * 20, 12, s * 18.9, 11, 6, 1.4, M.hole, 0.6); T.box(60, -10, s * 19, 130, 3, 1.4, M.dark, 0.4); } T.rail(130, 244, -27);
      T.prof([[-186, -18], [104, -18], [104, -54, 3], [54, -56, 3], [46, -46], [-28, -46, 6], [-44, -88, 16], [-54, -132, 6], [-88, -124, 6], [-76, -82, 16], [-72, -48, 8], [-186, -40, 6]], 30, M.tan, { b: 4 }); T.guard(-32, 48, -42, -76, 11, M.tan); T.trigger(M.dark, -40, 7);
      for (const s of [-1, 1]) T.prof([[-46, -72, 5], [-74, -70, 5], [-84, -120, 5], [-58, -126, 5]], 3, M.grip, { x: s * 14.6, b: 1 });
      T.mag(80, -52, 132, 60, 0.2, 23, M.dark, 3); T.box(40, 2, 19, 66, 17, 1.6, M.hole, 0.6); T.box(40, 2, 18.6, 62, 14, 2, M.steel, 0.6); T.box(110, 12, -24, 14, 12, 16, M.dark, 3);
      T.tube(248, 0, 0, 130, 8.5, M.blue); T.box(272, 12, 0, 40, 26, 20, M.dark, 3); T.tube(250, 20, 0, 34, 7, M.dark); T.tube(372, 0, 0, 52, 11, M.dark); for (let i = 0; i < 4; i++) T.box(384 + i * 10, 0, 0, 5, 23.4, 6, M.hole, 0.5); T.bore(424.3, 5.4);
      T.box(270, 44, 0, 12, 30, 14, M.dark, 2); T.box(270, 62, 0, 5, 14, 2.6, M.dark, 0.5); for (const s of [-1, 1]) T.box(270, 60, s * 8, 10, 18, 2.6, M.dark, 1); T.box(-150, 44, 0, 14, 26, 16, M.dark, 2); T.ring(-150, 62, 8, 2, M.dark);
      T.prof([[-190, 24, 4], [-190, -30, 4], [-236, -34, 8], [-330, -58, 8], [-398, -96, 8], [-412, -92, 4], [-412, 26, 6], [-380, 40, 8], [-240, 38, 8]], 32, M.tan, { b: 5, holes: [[[-262, -16, 6], [-360, -18, 8], [-372, -62, 8], [-340, -52, 6]]] }); T.box(-416, -34, 0, 10, 128, 34, M.grip, 4); T.pin(-196, -4, 0, 34, 8, M.dark); T.pin(-54, -34, -16, 3, 6, M.dark); T.box(-48, -32, -17.6, 18, 4, 2, M.dark, 0.8);
    },
    awm(T) { // AWM
      T.prof([[-420, 14, 8], [-424, -96, 10], [-404, -106, 8], [-300, -84, 10], [-250, -70, 20], [-128, -128, 14], [-92, -138, 12], [-70, -126, 10], [-48, -70, 18], [-30, -44, 10], [150, -46, 6], [380, -38, 12], [392, -26, 8], [388, -10, 4], [-110, -8, 4], [-190, -14, 16], [-250, 6, 14]], 50, M.green, { b: 9, seg: 3, holes: [[[-240, -30, 14], [-122, -38, 12], [-96, -56, 12], [-112, -98, 14], [-190, -66, 20]]] });
      T.box(-426, -44, 0, 14, 112, 46, M.grip, 5); T.box(-320, 18, 0, 116, 18, 34, M.green, 7); for (const f of [-350, -290]) T.pin(f, 8, 20, 4, 6, M.dark);
      T.guard(-30, 46, -42, -78, 11, M.dark); T.trigger(M.steel, -40, 7); T.box(94, -58, 0, 84, 46, 32, M.dark, 3); T.box(94, -82, 0, 88, 6, 36, M.dark, 2);
      T.tube(-130, 0, 0, 330, 17.5, M.blue); T.box(60, 4, 15, 90, 20, 8, M.hole, 2); T.tube(30, 1, 5, 90, 8, M.steel);
      T.tube(-168, 0, 0, 40, 13, M.steel); T.prof([[-92, 6, 4], [-104, 6, 4], [-104, -10, 4], [-92, -10, 4]], 34, M.steel, { x: 26, b: 3 }); T.pin(-98, -4, 50, 24, 5, M.steel); T.pin(-98, -4, 66, 22, 10, M.dark);
      T.tube(198, 0, 0, 470, 14, M.blue, 11.5); for (let i = 0; i < 6; i++) { const a = i / 6 * Math.PI * 2 + 0.5; T.box(410, Math.sin(a) * 12.6, Math.cos(a) * 12.6, 330, 2.6, 2.6, M.hole, 1); }
      T.tube(664, 0, 0, 78, 17, M.dark); for (const f of [682, 702, 722]) T.box(f, 0, 0, 9, 20, 36, M.hole, 1); T.bore(742.3, 7);
      T.rail(-96, 170, 20, M.dark); T.scope(-130, 210, 54, 15);
      for (const s of [-1, 1]) { T.tube(200, -50, s * 16, 170, 6, M.dark, 7); T.tube(362, -50, s * 16, 14, 9, M.grip); } T.box(196, -46, 0, 26, 18, 50, M.dark, 3); // 접은 두 다리
    },
    kar98k(T) { // Kar98k
      T.prof([[-345, -36, 8], [-350, -148, 8], [-336, -154, 6], [-150, -92, 20], [-96, -84, 16], [-58, -62, 14], [-20, -46, 10], [96, -47, 10], [330, -36, 12], [566, -30, 8], [572, -14, 6], [566, -2], [-66, -4, 6], [-96, -24, 14], [-190, -26, 20]], 42, M.walnut, { b: 9, seg: 3 });
      T.box(-350, -94, 0, 7, 112, 41, M.blue, 2); T.pin(-250, -90, 0, 43, 11, M.steel); T.pin(-250, -90, 0, 44, 5, M.hole);
      T.tube(120, 4, 0, 360, 15, M.walnut, 13); T.tube(100, 0, 0, 642, 10.5, M.blue, 8.5); T.bore(742.3, 4.4); T.tube(-96, 0, 0, 216, 15.5, M.blue); T.box(20, -4, 0, 190, 20, 29, M.blue, 4);
      T.box(36, 10, 0, 76, 12, 20, M.hole, 2); T.tube(-10, 1, 0, 96, 9, M.steel);
      T.tube(-146, 0, 0, 52, 11, M.steel, 13); T.box(-150, 11, 0, 20, 14, 4, M.steel, 1.5); T.prof([[-66, 8, 4], [-80, 8, 4], [-82, -10, 4], [-68, -10, 4]], 30, M.steel, { x: 20, b: 3 }); T.pin(-74, -8, 42, 22, 4.6, M.steel); T.pole(-74, -20, 53, 24, 4.6, M.steel); T.pin(-74, -34, 53, 15, 9, M.steel);
      for (const [f, w, h] of [[322, 41, 48], [520, 37, 42]]) T.box(f, -12, 0, 14, h, w, M.blue, 7);
      T.box(556, -24, 0, 16, 10, 12, M.steel, 2); T.tube(566, -20, 0, 60, 3.4, M.steel); T.box(722, 12, 0, 22, 9, 10, M.blue, 2); T.ring(724, 20, 9, 1.8, M.blue); T.box(724, 18, 0, 3, 12, 2, M.blue, 0.4);
      T.box(170, 18, 0, 54, 9, 18, M.blue, 2); T.guard(-28, 40, -42, -74, 11, M.blue); T.trigger(M.steel, -40, 7); T.box(72, -48, 0, 82, 5, 22, M.blue, 2);
      T.scope(-120, 150, 54, 13, M.blue); for (const f of [-42, 66]) T.box(f, 26, 0, 16, 22, 15, M.blue, 2);
    },
    svd(T) { // 드라구노프 SVD
      T.prof([[-52, 14, 6], [-52, -34], [-30, -40, 6], [-48, -88, 16], [-60, -134, 10], [-96, -128, 10], [-150, -112, 16], [-398, -160, 10], [-404, -26, 12], [-250, -8, 20]], 36, M.walnut, { b: 8, seg: 3, holes: [[[-92, -30, 12], [-210, -30, 14], [-236, -58, 14], [-222, -104, 12], [-112, -88, 14], [-84, -62, 12]], [[-262, -40, 10], [-374, -48, 10], [-372, -126, 10], [-262, -104, 10]]] });
      T.box(-404, -92, 0, 9, 130, 37, M.dark, 4); T.box(-300, -10, 0, 120, 24, 34, M.dark, 8, 0.12);
      T.prof([[-58, 18, 4], [-58, -38], [206, -38], [206, 18]], 33, M.blue, { b: 2.5 }); T.prof([[-56, 16], [-52, 36, 12], [20, 38, 6], [176, 34, 6], [182, 16]], 30, M.blue, { b: 6, seg: 3 }); for (let i = 0; i < 4; i++) T.box(20 + i * 34, 29, 0, 18, 3, 31, M.dark, 1);
      T.box(60, 18, 15.6, 92, 14, 2.4, M.hole, 0.6); T.box(80, 20, 15.5, 60, 11, 3, M.steel, 0.6); T.pin(116, 20, 27, 24, 5, M.steel); T.prof([[-40, 8, 3], [60, 12, 3], [64, 4, 3], [-20, -4, 3], [-40, -10, 3]], 3, M.blue, { x: 18.4, b: 0.8 });
      T.prof([[206, 32, 6], [424, 26, 6], [424, -26, 8], [206, -34, 8]], 40, M.walnut, { b: 9, seg: 3 }); for (const s of [-1, 1]) for (let i = 0; i < 6; i++) T.box(236 + i * 30, 6, s * 19.6, 18, 7, 2, M.hole, 0.9);
      T.tube(420, 24, 0, 62, 9, M.blue); T.box(484, 12, 0, 34, 40, 20, M.blue, 4); T.box(426, 2, 0, 12, 50, 42, M.blue, 5);
      T.tube(200, 0, 0, 540, 10, M.blue, 9); T.tube(738, 0, 0, 84, 12.5, M.blue); for (let i = 0; i < 5; i++) T.box(786, Math.sin(i * 1.2566) * 11, Math.cos(i * 1.2566) * 11, 46, 4, 4, M.hole, 1); T.bore(822.3, 5);
      T.box(716, 8, 0, 28, 26, 16, M.blue, 3); T.ring(716, 32, 10, 2, M.blue); T.box(716, 28, 0, 4, 16, 2.4, M.blue, 0.5); T.box(222, 38, 0, 40, 8, 14, M.blue, 2);
      T.mag(92, -36, 88, 72, 0.16, 25, M.blue, 3); T.guard(-28, 40, -36, -72, 10, M.blue); T.trigger(M.blue, -36, 7);
      T.scope(-112, 128, 68, 13, M.dark); T.box(10, 30, -20, 150, 26, 5, M.dark, 2); T.box(10, 48, -10, 60, 12, 24, M.dark, 3); T.box(26, 72, -17, 26, 20, 14, M.dark, 4);
    },
    barrett(T) { // 바렛 M82A1
      T.prof([[-330, 40, 6], [-330, -20, 4], [316, -20, 4], [316, 40, 6]], 46, M.dark, { b: 4, seg: 3 }); T.prof([[-330, -18], [180, -18], [180, -58, 6], [40, -62, 4], [-250, -62, 10], [-330, -52, 8]], 38, M.dark, { b: 4 });
      T.rail(-150, 250, 42, M.dark); for (const s of [-1, 1]) { for (let i = 0; i < 6; i++) T.box(196 + i * 19, 14, s * 22.6, 12, 12, 2.4, M.hole, 1); for (const f of [-300, -190, 10, 160]) T.pin(f, -36, s * 19, 3, 5, M.steel); T.box(-120, -20, s * 23, 330, 3, 1.4, M.hole, 0.4); }
      T.box(40, 14, 23, 116, 26, 1.6, M.hole, 0.6); T.box(24, 14, 22.6, 84, 21, 2, M.steel, 0.6); T.pin(60, 14, 36, 26, 7, M.dark);
      T.box(-342, -8, 0, 20, 132, 46, M.grip, 6); T.box(-210, 48, 0, 116, 18, 38, M.poly, 7);
      T.prof([[-36, -56], [-6, -56], [-34, -96, 16], [-46, -146, 8], [-84, -138, 8], [-68, -90, 16]], 33, M.poly, { b: 6, seg: 3 }); for (const s of [-1, 1]) T.prof([[-40, -80, 5], [-66, -78, 5], [-78, -132, 5], [-50, -138, 5]], 3, M.grip, { x: s * 16, b: 1 }); T.guard(-20, 48, -58, -92, 11, M.dark); T.trigger(M.dark, -56, 8);
      T.prof([[66, -58], [160, -58], [160, -162, 6], [66, -162, 6]], 31, M.blue, { b: 2 }); for (const f of [90, 113, 136]) T.box(f, -112, 0, 6, 84, 33, M.blue, 1.5); T.box(113, -163, 0, 100, 7, 35, M.dark, 2);
      T.tube(300, 0, 0, 30, 21, M.dark); T.tube(326, 0, 0, 400, 16.5, M.blue, 14.5); for (let i = 0; i < 6; i++) { const a = i / 6 * Math.PI * 2; T.box(520, Math.sin(a) * 15, Math.cos(a) * 15, 280, 3.4, 3.4, M.hole, 1.2); }
      T.tube(712, 0, 0, 122, 19, M.dark); for (const f of [742, 786]) for (const s of [-1, 1]) { T.box(f, 0, s * 20, 13, 38, 44, M.dark, 3); T.box(f + 12, 0, s * 22, 14, 24, 32, M.hole, 2); } T.box(826, 0, 0, 14, 40, 66, M.dark, 4); T.bore(834.2, 8);
      for (const s of [-1, 1]) { T.tube(60, -72, s * 27, 232, 7, M.dark, 8); T.box(48, -72, s * 27, 26, 12, 20, M.dark, 3); } T.box(292, -48, 0, 34, 46, 60, M.dark, 4);
      T.prof([[196, 40], [214, 40], [206, 82, 6], [120, 86, 6], [120, 74, 5], [190, 68, 6]], 12, M.dark, { x: 18, b: 2 }); T.tube(104, 80, 18, 82, 9, M.poly);
      T.scope(-170, 170, 82, 17); T.box(300, 50, 0, 12, 18, 14, M.dark, 2);
    },
    m200(T) { // 체이탁 M200
      T.prof([[-120, 24, 6], [-120, -30, 6], [212, -30, 4], [212, 24, 6]], 42, M.tan, { b: 5, seg: 3 }); T.box(56, 8, 20.6, 116, 20, 2, M.hole, 1); T.tube(-6, 8, 9, 112, 10.5, M.steel);
      T.prof([[-94, 14, 4], [-108, 14, 4], [-110, -6, 4], [-96, -6, 4]], 32, M.steel, { x: 26, b: 3 }); T.pin(-102, 0, 52, 26, 5.5, M.steel); T.pin(-102, 0, 72, 24, 11, M.dark); T.tube(-176, 6, 0, 60, 13.5, M.steel);
      T.tube(-330, 8, 0, 214, 13, M.dark); T.tube(-300, -32, 0, 184, 9, M.dark); T.prof([[-318, 34, 8], [-318, -52, 8], [-346, -96, 10], [-372, -100, 8], [-372, 32, 8]], 38, M.tan, { b: 6, seg: 3 }); T.box(-378, -34, 0, 12, 134, 42, M.grip, 5); T.box(-250, 27, 0, 120, 16, 36, M.poly, 6); T.box(-190, -12, 0, 22, 58, 30, M.tan, 5); T.pole(-346, -118, 0, 44, 8, M.dark); T.pole(-346, -140, 0, 8, 14, M.grip);
      T.prof([[-46, -28], [-4, -28], [-32, -72, 16], [-44, -126, 8], [-82, -118, 8], [-66, -66, 16]], 34, M.poly, { b: 6, seg: 3 }); for (const s of [-1, 1]) T.prof([[-38, -58, 5], [-64, -56, 5], [-76, -112, 5], [-48, -118, 5]], 3, M.grip, { x: s * 16.4, b: 1 }); T.guard(-20, 48, -28, -64, 11, M.dark); T.trigger(M.steel, -28, 7);
      T.prof([[66, -28], [162, -28], [162, -108, 6], [66, -108, 6]], 30, M.dark, { b: 2 }); for (const f of [90, 114, 138]) T.box(f, -70, 0, 6, 64, 32, M.dark, 1.5);
      T.shell(210, 0, 250, 29, 17, M.tan); for (const s of [-1, 1]) for (let i = 0; i < 6; i++) T.box(244 + i * 34, 0, s * 28, 22, 9, 4, M.hole, 1.4); for (const f of [214, 450]) T.tube(f, 0, 0, 12, 30.5, M.dark);
      T.tube(208, 0, 0, 590, 15, M.blue, 12.5); for (let i = 0; i < 8; i++) { const a = i / 8 * Math.PI * 2; T.box(620, Math.sin(a) * 13, Math.cos(a) * 13, 270, 2.8, 2.8, M.hole, 1); }
      T.tube(790, 0, 0, 92, 20, M.dark); for (const f of [812, 834, 856]) T.box(f, 0, 0, 10, 24, 42, M.hole, 1.2); T.bore(882.3, 7);
      T.prof([[190, 24], [212, 24], [212, 66, 6], [338, 66, 6], [338, 28], [356, 28], [356, 82, 8], [190, 82, 8]], 14, M.dark, { b: 2.5 }); // 들고 다니는 손잡이
      T.rail(-110, 184, 28); T.scope(-180, 172, 68, 17);
      for (const s of [-1, 1]) { T.tube(236, -46, s * 20, 210, 6.5, M.dark, 7.5); T.tube(226, -46, s * 20, 16, 10, M.grip); } T.box(446, -36, 0, 26, 30, 56, M.dark, 4);
    },
    vss(T) { // VSS 빈토레즈
      T.prof([[-54, 14, 6], [-54, -34], [-32, -40, 6], [-46, -86, 16], [-56, -128, 10], [-92, -124, 10], [-134, -100, 16], [-340, -140, 10], [-346, -14, 12], [-220, -2, 20]], 35, M.walnut, { b: 8, seg: 3, holes: [[[-90, -30, 12], [-306, -34, 14], [-308, -108, 14], [-140, -78, 20], [-86, -72, 14]]] });
      T.box(-346, -76, 0, 9, 124, 36, M.grip, 4);
      T.prof([[-58, 16, 4], [-58, -36], [168, -36], [168, 16]], 34, M.blue, { b: 2.5 }); T.prof([[-56, 14], [-50, 34, 12], [140, 34, 8], [150, 14]], 31, M.blue, { b: 6, seg: 3 }); T.box(54, 14, 16, 80, 13, 2.4, M.hole, 0.6); T.box(70, 15, 16, 48, 10, 3, M.steel, 0.6); T.pin(98, 15, 28, 24, 5, M.steel);
      T.prof([[-40, 6, 3], [50, 10, 3], [54, 2, 3], [-20, -6, 3], [-40, -12, 3]], 3, M.blue, { x: 18.6, b: 0.8 });
      T.prof([[168, 14, 6], [300, 12, 8], [300, -34, 12], [168, -38, 6]], 44, M.poly, { b: 9, seg: 3 }); for (const s of [-1, 1]) for (let i = 0; i < 5; i++) T.box(190 + i * 22, -14, s * 21.6, 8, 26, 2, M.hole, 0.8);
      T.tube(290, 0, 0, 250, 20, M.dark); T.tube(282, 0, 0, 14, 22, M.blue); T.tube(532, 0, 0, 12, 20.5, M.blue, 17); T.bore(544.3, 6); T.tube(410, 0, 0, 3, 20.4, M.hole);
      T.box(440, 24, 0, 60, 7, 13, M.blue, 2); T.box(518, 27, 0, 12, 16, 12, M.blue, 2); T.box(518, 38, 0, 4, 12, 2.4, M.blue, 0.4); for (const s of [-1, 1]) T.box(518, 36, s * 7, 12, 16, 2.4, M.blue, 0.8);
      T.mag(98, -34, 84, 48, 0.2, 24, M.dark, 2); T.guard(-30, 42, -34, -70, 10, M.blue); T.trigger(M.blue, -34, 7);
      T.scope(-104, 126, 66, 13); T.box(10, 28, -20, 140, 26, 5, M.dark, 2); T.box(10, 46, -10, 60, 12, 24, M.dark, 3);
    },
    wa2000(T) { // 발터 WA2000
      T.box(-20, 27, 0, 760, 15, 26, M.dark, 2); T.box(-40, -36, 0, 640, 14, 26, M.dark, 2); T.box(330, -4, 0, 22, 74, 34, M.dark, 4); T.box(-120, -4, 0, 210, 52, 34, M.blue, 3); // 위아래 뼈대
      T.prof([[-196, 22, 6], [-196, -28], [-206, -92, 10], [-240, -112, 14], [-440, -132, 10], [-446, 40, 10], [-330, 46, 10], [-230, 36, 14]], 44, M.walnut, { b: 9, seg: 3 }); T.box(-450, -46, 0, 12, 168, 44, M.grip, 5); T.box(-338, -30, 0, 150, 6, 45, M.hole, 2);
      T.prof([[60, 14, 8], [316, 14, 8], [316, -40, 12], [290, -58, 14], [90, -58, 14], [60, -44, 8]], 46, M.walnut, { b: 10, seg: 3 }); for (const s of [-1, 1]) for (let i = 0; i < 7; i++) T.box(104 + i * 28, -4, s * 22.6, 16, 6, 2, M.hole, 0.9);
      T.prof([[-44, -40], [-4, -40], [-26, -82, 16], [-32, -140, 10], [-86, -140, 10], [-78, -80, 16]], 38, M.walnut, { b: 8, seg: 3 }); T.guard(-20, 50, -42, -78, 12, M.dark); T.trigger(M.steel, -40, 7);
      T.prof([[-186, -40], [-104, -40], [-108, -112, 6], [-190, -112, 6]], 26, M.blue, { b: 2 }); T.box(-149, -114, 0, 88, 7, 30, M.dark, 2);
      T.tube(-40, 0, 0, 480, 13, M.blue, 11.5); for (let i = 0; i < 6; i++) { const a = i / 6 * Math.PI * 2; T.box(386, Math.sin(a) * 12, Math.cos(a) * 12, 80, 3, 3, M.hole, 1); } T.tube(430, 0, 0, 62, 15, M.dark); for (const f of [446, 460, 474]) T.box(f, 0, 0, 6, 31, 9, M.hole, 0.8); T.bore(492.3, 5.5);
      T.box(-130, 8, 17, 88, 20, 2, M.hole, 0.8); T.box(-142, 8, 16.8, 60, 15, 2.4, M.steel, 0.6); T.pin(-96, 8, 28, 22, 5, M.dark); slots(T, 90, 9, 26, 27, 7, 26.8, M.hole, 0, 14);
      for (const s of [-1, 1]) T.tube(130, 44, s * 13, 200, 5.5, M.dark, 6.5); T.box(338, 42, 0, 22, 18, 40, M.dark, 4); // 위로 접은 두 다리
      T.rail(-160, 90, 36); T.scope(-190, 130, 74, 16);
    },
    m249(T) { // M249
      T.prof([[-190, -34], [-190, 22, 4], [130, 22, 4], [130, -34, 4]], 44, M.dark, { b: 3 }); T.prof([[-150, 20], [96, 20], [96, 44, 8], [60, 52, 8], [-130, 48, 8], [-150, 36, 6]], 48, M.blue, { b: 4 }); for (let i = 0; i < 6; i++) T.box(-100 + i * 30, 50, 0, 14, 3, 30, M.hole, 0.8);
      T.prof([[-60, -30], [40, -30], [20, -44], [-30, -46, 6], [-46, -90, 16], [-56, -134, 6], [-90, -126, 6], [-78, -84, 16], [-74, -48, 8]], 31, M.poly, { b: 5 }); T.guard(-32, 46, -40, -76, 11, M.dark); T.trigger(M.dark, -40, 7); for (const s of [-1, 1]) T.prof([[-48, -74, 5], [-76, -72, 5], [-86, -122, 5], [-60, -128, 5]], 3, M.grip, { x: s * 15, b: 1 });
      T.prof([[130, 12, 6], [330, 12, 6], [330, -36, 8], [150, -44, 8], [130, -36]], 50, M.poly, { b: 8, seg: 3 }); for (const s of [-1, 1]) for (let i = 0; i < 7; i++) T.box(156 + i * 24, -8, s * 24.6, 14, 6, 2, M.hole, 0.8);
      T.tube(128, 0, 0, 440, 11, M.blue, 9.5); T.tube(320, -20, 0, 120, 8, M.dark); T.box(438, -8, 0, 26, 34, 22, M.dark, 3); T.box(330, 20, 0, 200, 4, 26, M.dark, 1.5); for (let i = 0; i < 9; i++) T.pin(250 + i * 20, 22.4, 0, 14, 3, M.hole); T.tube(560, 0, 0, 50, 13, M.dark); for (let i = 0; i < 4; i++) T.box(572 + i * 9, 0, 0, 4, 27, 7, M.hole, 0.5); T.bore(610.3, 5.4);
      T.prof([[470, 6], [496, 6], [490, 50, 3], [478, 50, 3]], 12, M.dark, { b: 1.5 }); T.box(484, 56, 0, 5, 16, 2.6, M.dark, 0.5); for (const s of [-1, 1]) T.box(484, 54, s * 8, 10, 18, 2.6, M.dark, 1); T.box(-126, 58, 0, 16, 18, 24, M.dark, 2); T.box(-132, 68, 0, 3, 12, 16, M.dark, 1);
      T.prof([[176, 22], [196, 22], [150, 70, 5], [60, 74, 5], [60, 62, 5], [142, 58, 5]], 10, M.dark, { x: 12, b: 2 }); T.tube(58, 68, 12, 92, 9, M.poly); // 총열 손잡이
      T.prof([[-24, -40], [110, -40], [110, -150, 10], [-10, -150, 10], [-24, -140, 6]], 78, M.green, { x: -16, b: 6 }); T.box(44, -38, -16, 128, 7, 82, M.green, 2); T.box(44, -100, -56, 90, 60, 2, M.dark, 1); // 탄약통
      for (let i = 0; i < 13; i++) { const a = i / 12, f = 16, x = -26 - Math.sin(a * Math.PI) * 26, y = 24 - a * 60; T.tube(f - 26, y, x, 44, 4.6, M.brass, 4.6, 12); T.tube(f + 18, y, x, 16, 3.8, M.brass, 0.8, 12); T.box(f, y, x, 12, 7, 11, M.dark, 1); }
      for (const s of [-1, 1]) { T.tube(196, -50, s * 14, 220, 6, M.dark); T.tube(410, -50, s * 14, 18, 10, M.dark); } T.box(430, -34, 0, 20, 22, 44, M.dark, 3);
      T.prof([[-190, 18, 6], [-190, -30, 6], [-232, -34, 14], [-330, -64, 14], [-404, -94, 8], [-414, -90, 4], [-414, 20, 8], [-300, 24, 12]], 38, M.poly, { b: 7, seg: 3 }); T.box(-418, -36, 0, 9, 116, 38, M.grip, 4); T.box(80, 6, 25, 60, 12, 4, M.steel, 1); T.box(120, 0, 30, 16, 10, 20, M.dark, 3);
    },
    gravity(T) { // 중력총 몸통 (상상한 무기)
      T.prof([[-70, -20, 6], [-78, 14, 8], [-40, 26, 8], [60, 22, 6], [84, 10, 6], [84, -16, 6], [40, -26, 6]], 34, M.white, { b: 6, seg: 3 });
      T.prof([[-72, -14], [-28, -14], [-36, -60, 14], [-44, -104, 5], [-80, -96, 5], [-68, -56, 14]], 28, M.dark, { b: 5 }); T.guard(-24, 36, -22, -54, 10, M.dark); T.trigger(M.dark, -22, 7);
      for (const s of [-1, 1]) { T.prof([[-60, -6, 5], [-60, 12, 5], [46, 10, 5], [60, -2, 5], [40, -12, 5]], 3, M.dark, { x: s * 17, b: 1 }); T.pin(-46, 2, s * 19, 3, 6, M.steel); T.box(66, -6, s * 14, 60, 9, 7, M.dark, 2); }
      T.tube(80, 0, 0, 14, 15, M.dark, 20); T.shell(92, 0, 16, 22, 15, M.steel); for (let i = 0; i < 4; i++) T.box(-30 + i * 22, 25, 0, 8, 5, 18, M.dark, 1.5); T.box(-52, 31, 0, 7, 9, 12, M.dark, 1); T.box(56, 27, 0, 6, 9, 3, M.dark, 0.6);
    },
  };
  const made = {};
  return { build: (id) => made[id] ??= (() => { const T = kit(); BUILD[id](T); return T.done(); })(), list: Object.keys(BUILD) };
};
