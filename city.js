// 로비 건물 아래의 도시. 사다리를 타고 내려가서 돌아다니는 곳
// 재질은 models/city-tex.js, 시민은 models/folk1~8.js. 출처는 models/CITY-LICENSE.md 와 models/PEOPLE-LICENSE.md
// 길: 가운데 로비 건물(±22)을 둘러싼 네 거리. 거리의 가운데는 ±29, 차도는 25~33, 보도는 22~25 와 33~36
window.createCity = async function (THREE, { kit, lobbyKit, houseKit }) {
  const B0 = window.createBuilder(THREE, { lobbyKit, houseKit, photo: await window.cityPhotos(THREE), seed: 11 });
  const { rnd, pick, surface, flat, canvas, picture, FONT, windowArt, face, box, add, wallFrame, cyl, soften, instanced, flatRect, scaleUV } = B0;
  const V3 = THREE.Vector3, clamp = THREE.MathUtils.clamp;
  const HALF = 76, B = 22, R0 = 25, R1 = 33, S1 = 36, ROOF = 13, LOW = -0.12; // LOW: 차도의 높이
  const LADDER = { x: -B - 0.32, z: 5, stand: -B - 0.86 };

  // ---------- 재질 ----------

  // 가게 안이 보이는 유리창은 shops.js
  // 간판: 가게 종류마다 여러 이름
  const NAMES = [
    [0, '24시 편의점', '#0f7a4d', '#ffffff'], [1, '오늘 구운 빵', '#5a3216', '#ffe3b0'], [2, '골목 카페', '#2b2420', '#f3d9b0'], [3, '하늘 서점', '#1f3f63', '#eef4fb'],
    [4, '들꽃 꽃집', '#e9e2cf', '#7b3352'], [5, '옷장 속 여행', '#23262c', '#f4f1ea'], [6, '튼튼 약국', '#f2f6f5', '#12814f'], [7, '달빛 분식', '#b5321f', '#ffe9a8'],
    [7, '한그릇 국수', '#6d1f18', '#ffe0a0'], [2, '느린 오후 커피', '#d9cdb6', '#46301f'], [3, '무지개 문구', '#f0b429', '#3a2300'], [1, '동네 도넛', '#f2a7b5', '#6b1c34'],
    [5, '새신발 가게', '#1b4b7a', '#ffffff'], [0, '우리 슈퍼', '#c22b25', '#fff3cf'], [7, '바삭 치킨', '#e0861a', '#3a1500'], [6, '행복 안경', '#274a8a', '#ffffff'],
  ];
  const TALL = [['노래방', '#8d1f4f', '#ffe1f0'], ['치과', '#e9f4f7', '#1a6e8e'], ['미용실', '#2f2a4d', '#ffd6ef'], ['당구장', '#175236', '#fff1b0'], ['피아노', '#f0ead9', '#3a2b20'], ['태권도', '#1d3f86', '#ffffff'], ['PC방', '#15181d', '#7de3ff'], ['세탁소', '#e7eef5', '#23537f']];
  function signArt() {
    const [c, g] = canvas(2048, 1280);
    g.textAlign = 'center'; g.textBaseline = 'middle';
    NAMES.forEach(([, text, bg, fg], i) => { const x = (i % 2) * 1024, y = Math.floor(i / 2) * 128; g.fillStyle = bg; g.fillRect(x, y, 1024, 128); g.fillStyle = 'rgba(255,255,255,.1)'; g.fillRect(x, y, 1024, 40); g.strokeStyle = fg; g.globalAlpha = 0.4; g.lineWidth = 5; g.strokeRect(x + 10, y + 10, 1004, 108); g.globalAlpha = 1; g.fillStyle = fg; g.font = `900 84px ${FONT}`; g.fillText(text, x + 512, y + 68, 940); });
    TALL.forEach(([text, bg, fg], i) => { const x = i * 256, y = 1024; g.fillStyle = bg; g.fillRect(x, y, 256, 256); g.save(); g.translate(x + 128, y + 128); g.rotate(-Math.PI / 2); g.scale(256 / 640, 256 / 150); g.fillStyle = fg; const n = [...text]; g.font = `900 118px ${FONT}`; n.forEach((ch, k) => { g.save(); g.translate(-0 - 320 + 640 * (n.length - 1 - k + 0.5) / n.length + 0, 0); g.rotate(Math.PI / 2); g.fillText(ch, 0, 6); g.restore(); }); g.restore(); });
    const t = picture(c); return new THREE.MeshStandardMaterial({ map: t, emissiveMap: t, emissive: 0xffffff, emissiveIntensity: 0.85, color: 0x777777, roughness: 0.5 });
  }

  function shopGlass() { for (let i = 0; i < 8270; i++) rnd(); return window.createShopGlass(THREE, canvas, picture, FONT); } // 예전 그림이 쓰던 만큼 무작위 수를 넘겨서 거리의 모양이 바뀌지 않게 함
  const fronts = [], stains = [], feet = []; // 거리를 꾸밀 때 쓰는 자리 (street.js)
  const entries = []; let rooms = [], inner = null; // entries: 들어갈 수 있는 문, rooms: 가게 안 (rooms.js)
  let setClock = () => {}; // 시계탑의 바늘 (rooftop.js)
  const doors = []; // 가게 문의 자리. 가끔 문 위의 종이 울림
  const M = {
    brickA: surface('brick_wall_006', 2.2, { color: 0x8f8a88 }), brickB: surface('brick_wall_04', 1.7, { color: 0xc7b3a0 }), stucco: surface('clay_plaster', 3.5, { color: 0xdcc39b }), stuccoB: surface('clay_plaster', 3.5, { color: 0xa9bccb }), stuccoC: surface('clay_plaster', 3.5, { color: 0xc98672 }),
    concrete: surface('concrete_wall_006', 3, { color: 0xc8c8c4 }), trim: surface('concrete_wall_006', 2, { color: 0xe4e2da }), walk: surface('concrete_tiles_02', 2.4, { color: 0xb6bcc2 }), road: surface('asphalt_02', 5, { color: 0xb0b3b8 }), cobble: surface('cobblestone_floor_08', 2.6, { color: 0xc9c2b8 }),
    curb: surface('granite_tile', 1.6, { color: 0xb4b6ba }), grass: houseKit.surface('leafy_grass', 2.2, { color: 0x628a45 }), bark: houseKit.surface('bark_brown_02', 1), wood: surface('wooden_planks', 2), metal: surface('box_profile_metal_sheet', 1.5, { color: 0x9aa4ad, metalness: 0.3 }),
    steel: flat(0x2b2f34, { metalness: 0.7, roughness: 0.45 }), pale: flat(0xb9bdc0, { metalness: 0.5, roughness: 0.4 }), paint: flat(0xd8d6cd, { roughness: 0.8, polygonOffset: true, polygonOffsetFactor: -2 }), yellow: flat(0xd9a52a, { roughness: 0.75, polygonOffset: true, polygonOffsetFactor: -2 }),
    red: flat(0xa8322a), teal: flat(0x2f6f6c), navy: flat(0x2a3a56), cream: flat(0xd9cfb8), mustard: flat(0xc58f2e), warm: lobbyKit.light(0xffd9a0, 4.5), rust: surface('rusty_painted_metal', 2, { metalness: 0.3 }),
    win: windowArt(), shop: shopGlass(), sign: signArt(),
  };

  // ---------- 거리의 높이 ----------
  const onRoad = (x, z) => { const a = Math.abs(x), b = Math.abs(z); return (a > R0 && a < R1) || (b > R0 && b < R1); };
  const floorAt = (p) => (onRoad(p.x, p.z) ? LOW : 0);

  let G, solid; // 지금 짓는 맵
  const lamps = [], trees = [], props = {}, prop = (name, ...at) => (props[name] ??= []).push(at);

  let signTurn = 0, tallTurn = 0, wallTurn = 0;
  const WALLS = ['stucco', 'brickA', 'concrete', 'brickB', 'stuccoB', 'brickA', 'stuccoC', 'concrete', 'stucco', 'brickB', 'stuccoB'];
  // 건물 하나. floors: 층수, sides: 거리에서 보이는 면, shops: 1층에 가게를 넣을지
  function house(x0, x1, z0, z1, floors, sides, { wall = WALLS[wallTurn++ % WALLS.length], shops = true, plain = '' } = {}) {
    const b = { x0, x1, z0, z1 }, mine = { h: 0 }, F = 3.15, base = 3.9, h = base + (floors - 1) * F + 0.5 + (!shops && 'ew'.includes(sides) ? 0.05 : 0), trim = wall === 'concrete' ? 'steel' : 'trim', style = Math.floor(rnd(0, 4)), lit = rnd(0.25, 0.6), off = trim === 'steel' ? 0.008 : 0; // off: 옆 건물의 테두리와 면이 겹쳐 깜빡이지 않게
    solid((x0 + x1) / 2, (z0 + z1) / 2, x1 - x0, h, z1 - z0); if (Math.max(Math.abs(x0 + x1), Math.abs(z0 + z1)) < 160) feet.push(b);
    box(wall, (x0 + x1) / 2, h / 2, (z0 + z1) / 2, x1 - x0, h, z1 - z0, 0, 'b');
    box(trim, (x0 + x1) / 2, h + 0.12, (z0 + z1) / 2, x1 - x0 + 0.5 + off * 2, 0.26 + off * 2, z1 - z0 + 0.5 + off * 2); box(wall, (x0 + x1) / 2, h + 0.5, (z0 + z1) / 2, x1 - x0 - 0.1, 0.6, z1 - z0 - 0.1);
    for (const s of sides) {
      const f = wallFrame(b, s), n = Math.max(1, Math.round((f.len - 0.6) / 2.75)), step = (f.len - 0.6) / n;
      f.bar(trim, 0, 0.22, f.len, 0.44, 0, 0.07);
      for (let k = 1; k < floors; k++) {
        const y = base + (k - 1) * F + 1.62;
        if (style === 1 || k === 1) f.bar(trim, 0, base + (k - 1) * F - 0.02, f.len + 0.1, 0.2, 0, 0.12);
        for (let i = 0; i < n; i++) {
          const u = -f.len / 2 + 0.3 + step * (i + 0.5), w = style === 2 ? Math.min(2.1, step - 0.5) : 1.45, H = style === 3 ? 2 : 1.7, on = rnd() < lit, c = on ? 9 + Math.floor(rnd() * 7) : Math.floor(rnd() * 9);
          if (rnd() < 0.03) continue;
          f.quad('win', u, y, w, H, 0.02, [(c % 4 + 0.02) / 4, 1 - (Math.floor(c / 4) + 0.98) / 4, (c % 4 + 0.98) / 4, 1 - (Math.floor(c / 4) + 0.02) / 4]);
          f.bar(trim, u, y - H / 2 - 0.05, w + 0.24, 0.1, 0, 0.16); f.bar(trim, u, y + H / 2 + 0.07, w + 0.2, 0.14, 0, 0.09);
          for (const e of [-1, 1]) f.bar(trim, u + e * (w / 2 + 0.05), y, 0.1, H, 0, 0.07);
          if (shops && k < 4) stains.push([f, u, y - H / 2 - 0.1, w + 0.2, 1.1]);
          const q = rnd();
          if (q < 0.09) { const p = f.at(u + 0.1, 0, 0.24); prop('aircon', p[0], y - H / 2 - 0.52, p[2], f.turn, 0.95); }
          else if (q < 0.16 && style !== 2) { f.bar('steel', u, y - H / 2 - 0.02, w + 0.5, 0.06, 0, 0.75); for (let r = 0; r <= 8; r++) f.bar('steel', u - w / 2 - 0.22 + r * (w + 0.44) / 8, y - H / 2 + 0.4, 0.03, 0.84, 0.7, 0.03); f.bar('steel', u, y - H / 2 + 0.82, w + 0.5, 0.05, 0.68, 0.06); for (let r = 0; r < 3; r++) { const p = f.at(u - 0.5 + r * 0.5, 0, 0.42); prop(r % 2 ? 'shruba' : 'shrubb', p[0], y - H / 2 + 0.02, p[2], r * 2, 1.3); } }
        }
      }
      if (!shops) continue;
      if (plain.includes(s)) { for (let i = 0; i < n; i++) if (i % 2) { const u = -f.len / 2 + 0.3 + step * (i + 0.5), c = Math.floor(rnd() * 9); f.quad('win', u, 1.9, 1.3, 1.4, 0.02, [(c % 4) / 4, 1 - (Math.floor(c / 4) + 1) / 4, (c % 4 + 1) / 4, 1 - Math.floor(c / 4) / 4]); f.bar(trim, u, 1.15, 1.6, 0.1, 0, 0.14); } continue; }
      const m = Math.max(1, Math.round(f.len / 6.8)), wide = f.len / m;
      for (let i = 0; i < m; i++) { // 1층 가게
        const u = -f.len / 2 + wide * (i + 0.5), w = Math.min(wide - 0.9, 6), k = signTurn++ % NAMES.length, kind = NAMES[k][0], sx = kind % 2, sy = Math.floor(kind / 2);
        doors.push(new V3(...f.at(u + w * 0.35, 1.8, 0.2))); { const p = f.at(u + w * 0.35, 0, 0.75); mine.open = true; entries.push({ x: p[0], z: p[2], yaw: Math.atan2(-f.nx, -f.nz), kind, name: NAMES[k][1], roof: mine }); const o = f.at(u, 0, 0); fronts.push({ x: o[0], z: o[2], nx: f.nx, nz: f.nz, w, kind, wall: true }); } f.quad('shop', u, 1.56, w, 2.72, 0.03, [sx / 2, 1 - (sy + 1) / 4, (sx + 1) / 2, 1 - sy / 4]);
        for (const e of [-1, 1]) f.bar(trim, u + e * (w / 2 + 0.13), 1.6, 0.26, 3.2, 0, 0.14);
        f.bar('steel', u, 3.38, w + 0.5, 0.78, 0, 0.16); f.quad('sign', u, 3.38, w + 0.36, 0.66, 0.175, [(k % 2) / 2, 1 - (Math.floor(k / 2) + 1) / 10, (k % 2 + 1) / 2, 1 - Math.floor(k / 2) / 10]);
        for (const e of [-0.3, 0.3]) f.bar('warm', u + e * w, 3.84, 0.5, 0.05, 0.3, 0.08);
        if (k % 3 !== 1) { // 천막: 줄무늬
          const cols = [['red', 'cream'], ['teal', 'cream'], ['navy', 'cream'], ['mustard', 'cream']][k % 4], parts = Math.round(w / 0.42);
          for (let r = 0; r < parts; r++) { const a = u - w / 2 + r * w / parts, c = a + w / parts, mt = cols[r % 2]; face(mt, [f.at(a, 2.62, 1.15), f.at(c, 2.62, 1.15), f.at(c, 2.98, 0.14), f.at(a, 2.98, 0.14)]); face(mt, [f.at(c, 2.61, 1.15), f.at(a, 2.61, 1.15), f.at(a, 2.97, 0.14), f.at(c, 2.97, 0.14)]); face(mt, [f.at(a, 2.42, 1.16), f.at(c, 2.42, 1.16), f.at(c, 2.63, 1.15), f.at(a, 2.63, 1.15)]); face(mt, [f.at(c, 2.42, 1.15), f.at(a, 2.42, 1.15), f.at(a, 2.63, 1.14), f.at(c, 2.63, 1.14)]); }
        }
      }
      if (floors > 2 && f.len > 9) { // 옆으로 튀어나온 세로 간판
        const t = tallTurn++ % TALL.length, u = f.len / 2 - 0.7, y = base + F * 0.95, p = f.at(u, y, 0.68), r = [f.nz, -f.nx];
        box('steel', p[0], y, p[2], 0.2, 2.5, 0.96, f.turn); for (const e of [-1, 1]) { const o = 0.115 * e, q = (out, yy) => [f.at(u, 0, out)[0] + r[0] * o, yy, f.at(u, 0, out)[2] + r[1] * o], uv = [t / 8, 0, (t + 1) / 8, 0.2]; face('sign', e < 0 ? [q(0.24, y - 1.18), q(1.12, y - 1.18), q(1.12, y + 1.18), q(0.24, y + 1.18)] : [q(1.12, y - 1.18), q(0.24, y - 1.18), q(0.24, y + 1.18), q(1.12, y + 1.18)], uv); }
      }
    }
    // 옥상: 물탱크, 실외기, 안테나
    const mx = (x0 + x1) / 2, mz = (z0 + z1) / 2;
    const top = h + 0.8; if (shops) { solid(mx, mz, x1 - x0, top, z1 - z0, h - 0.5); // 옥상에도 올라설 수 있음
      for (const [x, z, w, d] of [[mx, z0 + 0.15, x1 - x0, 0.3], [mx, z1 - 0.15, x1 - x0, 0.3], [x0 + 0.15, mz, 0.3, z1 - z0], [x1 - 0.15, mz, 0.3, z1 - z0]]) { box(wall, x, top + 0.25, z, w, 0.5, d); box(trim, x, top + 0.53, z, w + 0.08 + off * 2, 0.06 + off * 2, d + 0.08 + off * 2); solid(x, z, w, top + 0.56, d, top - 0.2); }
      if (mine.open) { const x = mx - 2.6, z = mz + 2.6; box('concrete', x, top + 1.15, z, 1.7, 2.3, 1.7); box('steel', x, top + 2.33, z, 1.9, 0.08, 1.9); box('pale', x, top + 1, z + 0.86, 0.9, 1.95, 0.05); box('steel', x + 0.33, top + 1, z + 0.91, 0.05, 0.16, 0.05); solid(x, z, 1.7, top + 2.3, 1.7, top - 0.2); Object.assign(mine, { h: top, x, z: z + 1.45 }); } }
    if (rnd() < 0.6) { const tx = mx + rnd(-2, 2), tz = mz + rnd(-2, 2) - (mine.open ? 1.6 : 0); add('teal', cyl(1.1, 1.1, 1.7), tx, h + 1.6, tz); if (shops) solid(tx, tz, 1.9, h + 2.4, 1.9, h); } else { box('concrete', mx + (mine.open ? 0.9 : 0), h + 1.7, mz - (mine.open ? 1.6 : 0), 3, 2.4, 3); if (shops) solid(mx + (mine.open ? 0.9 : 0), mz - (mine.open ? 1.6 : 0), 3, h + 2.9, 3, h); }
    box('steel', mx + 2.6, h + 2.4, mz - 1, 0.06, 3.6, 0.06);
  }

  // 줄지어 선 건물들. axis: 'x' 면 x를 따라 늘어섬
  function row(axis, from, to, back, front, side, endSides, opt = {}) {
    const len = to - from, n = Math.max(1, Math.round(len / 13)), cuts = [from]; for (let i = 1; i < n; i++) cuts.push(from + len * i / n + rnd(-1.6, 1.6)); cuts.push(to);
    for (let i = 0; i < n; i++) {
      let s = side; if (i === 0 && endSides[0]) s += endSides[0]; if (i === n - 1 && endSides[1]) s += endSides[1];
      const [p, q] = [Math.min(back, front), Math.max(back, front)], floors = opt.floors || Math.floor(rnd(3, 7.9));
      if (axis === 'x') house(cuts[i], cuts[i + 1], p, q, floors, s, opt); else house(p, q, cuts[i], cuts[i + 1], floors, s, opt);
    }
  }

  // ---------- 자동차 ----------
  const garage = window.createCars(THREE, { lobbyKit, canvas, picture, FONT, flat, soften });
  const PAINT = [0xc9ccd0, 0x22262b, 0x8f1f1c, 0x1f3f6d, 0xe6e4dd, 0x6b7378, 0x3c5a4a, 0xb98a35];
  const drivers = [], parked = [];

  // ---------- 짓기 ----------
  const water = []; let drops, lights = [], glowDots;

  function build(ctx) {
    const { building, sign, label } = ctx; G = building.group; solid = ctx.solid; B0.into(G, M);
    building.half = HALF; building.floorAt = floorAt;
    // 땅: 차도, 보도, 길가의 돌
    flatRect('road', -140, 140, -140, 140, LOW);
    const lines = [-S1, -B, B, S1];
    for (const [x0, x1] of [[-140, -R1], [-R0, R0], [R1, 140]]) for (const [z0, z1] of [[-140, -R1], [-R0, R0], [R1, 140]]) {
      flatRect('walk', x0, x1, z0, z1, 0);
      const X0 = Math.max(x0, -90), X1 = Math.min(x1, 90), Z0 = Math.max(z0, -90), Z1 = Math.min(z1, 90);
      for (const [z, e] of [[Z0, z0 > -139], [Z1, z1 < 139]]) if (e) box('curb', (X0 + X1) / 2, LOW / 2 + 0.005, z + (z === Z0 ? 0.09 : -0.09), X1 - X0, -LOW + 0.012, 0.2, 0, 'b');
      for (const [x, e] of [[X0, x0 > -139], [X1, x1 < 139]]) if (e) box('curb', x + (x === X0 ? 0.09 : -0.09), LOW / 2 + 0.005, (Z0 + Z1) / 2, 0.2, -LOW + 0.012, Z1 - Z0, 0, 'b');
    }
    // 길에 그은 줄: 가운데 노란 줄, 횡단보도, 정지선
    const y = LOW + 0.012, stripe = (mat, x, z, w, d) => face(mat, [[x - w / 2, y, z + d / 2], [x + w / 2, y, z + d / 2], [x + w / 2, y, z - d / 2], [x - w / 2, y, z - d / 2]]);
    for (const s of [-29, 29]) for (const [a, b] of [[-88, -38.5], [-19.5, 19.5], [38.5, 88]]) for (let t = a; t < b - 1; t += 5.2) { stripe('yellow', s, t + 1.6, 0.14, 3.1); stripe('yellow', t + 1.6, s, 3.1, 0.14); }
    for (const sx of [-29, 29]) for (const sz of [-29, 29]) for (const e of [-1, 1]) {
      for (let k = 0; k < 8; k++) { stripe('paint', sx - 3.5 + k, sz + e * 5.6, 0.52, 2.3); stripe('paint', sx + e * 5.6, sz - 3.5 + k, 2.3, 0.52); }
      stripe('paint', sx + e * 2, sz + e * 7.6, 3.6, 0.3); stripe('paint', sx + e * 7.6, sz - e * 2, 0.3, 3.6);
    }
    for (const [x, z] of [[-29, 8], [29, -12], [3, 27], [-12, -31], [30, 52], [-54, 30]]) add('steel', cyl(0.42, 0.42, 0.012, 24), x + 1, LOW + 0.008, z); // 맨홀

    // 로비 건물 (가운데). 지붕이 로비
    {
      const b = { x0: -B, x1: B, z0: -B, z1: B }; feet.push(b);
      solid(0, 0, B * 2, ROOF, B * 2); box('brickA', 0, ROOF / 2, 0, B * 2, ROOF, B * 2, 0, 'b'); box('trim', 0, ROOF + 0.1, 0, B * 2 + 0.5, 0.24, B * 2 + 0.5);
      for (const s of [-1, 1]) { box('brickA', 0, ROOF + 0.72, s * (B - 0.2), B * 2, 1, 0.4); box('brickA', s * (B - 0.2), ROOF + 0.72, 0, 0.4, 1, B * 2 - 0.8); box('trim', 0, ROOF + 1.27, s * (B - 0.2), B * 2 + 0.2, 0.12, 0.6); box('trim', s * (B - 0.2), ROOF + 1.27, 0, 0.6, 0.12, B * 2 - 0.4); }
      for (const s of ['s', 'n', 'e', 'w']) {
        const f = wallFrame(b, s), n = 13, step = (f.len - 1) / n, gap = (u) => s === 'w' && Math.abs(u - LADDER.z) < 2.1; // w쪽 벽은 오른쪽이 +z
        f.bar('trim', 0, 0.3, f.len, 0.6, 0, 0.1); f.bar('trim', 0, 4.35, f.len + 0.1, 0.3, 0, 0.16); f.bar('trim', 0, 8.75, f.len + 0.1, 0.18, 0, 0.1);
        for (let i = 0; i < n; i++) {
          const u = -f.len / 2 + 0.5 + step * (i + 0.5);
          for (const yy of [6.5, 10.7]) { if (gap(u)) continue; const c = rnd() < 0.4 ? 9 + Math.floor(rnd() * 7) : Math.floor(rnd() * 9); for (const o of [-0.55, 0.55]) f.quad('win', u + o, yy, 1.1, 2.4, 0.02, [(c % 4 + 0.02) / 4, 1 - (Math.floor(c / 4) + 0.98) / 4, (c % 4 + 0.98) / 4, 1 - (Math.floor(c / 4) + 0.02) / 4]); f.bar('trim', u, yy - 1.26, 2.5, 0.13, 0, 0.18); f.bar('trim', u, yy + 1.3, 2.5, 0.2, 0, 0.12); for (const e of [-1.16, 0, 1.16]) f.bar('trim', u + e, yy, 0.11, 2.4, 0, 0.09); }
          if (i % 2) f.bar('brickA', u, ROOF / 2 + 2.2, 0.01, 0.01, 0, 0.01);
        }
        const m = 6, wide = f.len / m;
        for (let i = 0; i < m; i++) {
          const u = -f.len / 2 + wide * (i + 0.5); if (s === 'w' && Math.abs(u - LADDER.z) < wide * 0.62) continue;
          const k = signTurn++ % NAMES.length, kind = NAMES[k][0], w = 6; { const p = f.at(u + w * 0.35, 0, 0.75), o = f.at(u, 0, 0); entries.push({ x: p[0], z: p[2], yaw: Math.atan2(-f.nx, -f.nz), kind, name: NAMES[k][1], roof: { h: -99, lobby: true } }); fronts.push({ x: o[0], z: o[2], nx: f.nx, nz: f.nz, w, kind }); } f.quad('shop', u, 1.7, w, 2.9, 0.03, [(kind % 2) / 2, 1 - (Math.floor(kind / 2) + 1) / 4, (kind % 2 + 1) / 2, 1 - Math.floor(kind / 2) / 4]);
          for (const e of [-1, 1]) f.bar('trim', u + e * (w / 2 + 0.2), 2.1, 0.4, 4.2, 0, 0.2); f.bar('steel', u, 3.72, w + 0.3, 0.8, 0, 0.16); f.quad('sign', u, 3.72, w + 0.16, 0.68, 0.175, [(k % 2) / 2, 1 - (Math.floor(k / 2) + 1) / 10, (k % 2 + 1) / 2, 1 - Math.floor(k / 2) / 10]);
        }
      }
      // 사다리
      const lx = LADDER.x, z = LADDER.z;
      for (const e of [-0.28, 0.28]) { box('pale', lx, ROOF / 2 + 0.85, z + e, 0.06, ROOF + 1.6, 0.06); for (let k = 0.8; k < ROOF; k += 2.4) box('pale', lx + 0.17, k, z + e, 0.3, 0.05, 0.05); }
      for (let k = 0.3; k < ROOF + 1.2; k += 0.31) box('pale', lx, k, z, 0.035, 0.035, 0.54);
      box('steel', -B - 0.02, 1.7, z, 0.05, 3.4, 3.4);
      sign(-B - 0.12, 3.75, z, 3.4, 0.8, -Math.PI / 2, label([['로비로 올라가는 사다리', 46]], '#143a5a', '#ffe08a'), 1); box('steel', -B - 0.05, 3.75, z, 0.1, 0.96, 3.56);
      for (const e of [-1.5, 1.5]) box('warm', -B - 0.3, 4.32, z + e * 0.7, 0.1, 0.06, 0.6);
      building.spots.push({ x: LADDER.stand, z, r: 1.7, ladder: true, text: '로비로 올라가는 사다리', button: '사다리 타기' });
    }

    // 북쪽, 남쪽, 동쪽 구역과 네 모퉁이
    const D = 13, E = 75.5;
    row('x', -B, B, -S1 - D, -S1, 's', ['w', 'e']); row('z', -E, -S1 - D, -B, -B + D, 'w', []); row('z', -E, -S1 - D, B - D, B, 'e', []);
    row('x', -B, B, S1, S1 + D, 'n', ['w', 'e']); row('z', S1 + D, E, -B, -B + D, 'w', []); row('z', S1 + D, E, B - D, B, 'e', []);
    for (const sx of [-1, 1]) for (const sz of [-1, 1]) {
      const xs = sx < 0 ? 'e' : 'w', zs = sz < 0 ? 's' : 'n', x0 = sx * S1, x1 = sx * (S1 + D);
      if (sz < 0) row('z', -E, -S1, Math.min(x0, x1), Math.max(x0, x1), xs, ['', zs]); else row('z', S1, E, Math.min(x0, x1), Math.max(x0, x1), xs, [zs, '']);
      row('x', Math.min(sx * (S1 + D), sx * E), Math.max(sx * (S1 + D), sx * E), Math.min(sz * S1, sz * (S1 + D)), Math.max(sz * S1, sz * (S1 + D)), zs, []);
    }
    // 멀리 보이는 건물들
    for (const s of [-1, 1]) for (let k = 0; k < 7; k++) for (const [x, z, f] of [[-84 + k * 28 + rnd(-3, 3), s * 104, s < 0 ? 's' : 'n'], [s * 104, -84 + k * 28 + rnd(-3, 3), s < 0 ? 'e' : 'w']]) { const w = rnd(9, 13); if (Math.abs(Math.abs(f === 's' || f === 'n' ? x : z) - 29) < 0) continue; house(x - w, x + w, z - 10, z + 10, Math.floor(rnd(6, 13)), f, { shops: false }); }

    // 거리의 끝: 공사 중
    for (const s of [-1, 1]) for (const t of [-29, 29]) for (const [x, z, turn] of [[t, s * 73.2, 0], [s * 73.2, t, Math.PI / 2]]) {
      for (let k = -3; k <= 3; k++) { const px = turn ? x : x + k * 1.75, pz = turn ? z + k * 1.75 : z; prop('barrier', px, Math.abs(k) > 2 ? 0 : LOW, pz, turn, 1.1); }
      if (turn) solid(x, z, 0.8, 3, 14); else solid(x, z, 14, 3, 0.8);
      box('steel', x + (turn ? 0 : -1.7), 1.3, z + (turn ? -1.7 : 0), 0.08, 2.7, 0.08); box('steel', x + (turn ? 0 : 1.7), 1.3, z + (turn ? 1.7 : 0), 0.08, 2.7, 0.08);
      const out = turn ? [-s * 0.09, 0] : [0, -s * 0.09], face2 = turn ? (s > 0 ? -Math.PI / 2 : Math.PI / 2) : s > 0 ? Math.PI : 0; box('steel', x, 2.15, z, turn ? 0.08 : 3.7, 1.05, turn ? 3.7 : 0.08); sign(x + out[0], 2.15, z + out[1], 3.5, 0.9, face2, label([['공사 중 · 돌아가세요', 50]], '#e2a51d', '#1d1a12'), 0.7);
    }

    // 서쪽 공원: 사다리에서 내려오면 바로 보임
    {
      row('z', -B, B, -E, -E + 9, 'e', [], { floors: 4 }); flatRect('grass', -E + 9, -S1, -B, B, 0.015); // 뒤쪽 건물
      const path = (x0, x1, z0, z1) => flatRect('cobble', x0, x1, z0, z1, 0.03); path(-E + 9, -S1, -2.4, 6.4); path(-53.4, -48.6, -B, B);
      add('cobble', scaleUV(cyl(7.6, 7.6, 0.02, 48), 15.2), -51, 0.034, 2); add('curb', scaleUV(cyl(3.5, 3.6, 0.5, 40), 6), -51, 0.25, 2); add('curb', scaleUV(cyl(0.55, 0.8, 1.5, 24), 2), -51, 0.75, 2); add('curb', scaleUV(cyl(1.35, 0.4, 0.34, 28), 2), -51, 1.55, 2); solid(-51, 2, 6.2, 0.5, 6.2); solid(-51, 2, 1.4, 1.7, 1.4);
      const wm = new THREE.MeshStandardMaterial({ color: 0x24505c, roughness: 0.08, metalness: 0.1, transparent: true, opacity: 0.88, normalMap: rippleMap(), normalScale: new THREE.Vector2(0.16, 0.16) }); water.push(wm.normalMap);
      for (const [r, h] of [[3.25, 0.515], [1.22, 1.725]]) { const m = new THREE.Mesh(new THREE.CircleGeometry(r, 40).rotateX(-Math.PI / 2), wm); m.position.set(-51, h, 2); G.add(m); }
      const P = new Float32Array(700 * 3); drops = new THREE.Points(new THREE.BufferGeometry().setAttribute('position', new THREE.BufferAttribute(P, 3)), new THREE.PointsMaterial({ map: dropArt(), color: 0xdcefff, size: 0.085, transparent: true, opacity: 0.8, depthWrite: false })); drops.frustumCulled = false; G.add(drops);
      for (const [x, z, t] of [[-51, 10.8, Math.PI], [-51, -6.8, 0], [-42.4, -3.4, 0], [-42.4, 7.4, Math.PI], [-60, -3.4, 0], [-60, 7.4, Math.PI], [-39.5, 15, Math.PI / 2]]) { prop('bench', x, 0.02, z, t); solid(x, z, t % Math.PI ? 0.7 : 2.4, 0.45, t % Math.PI ? 2.4 : 0.7); }
      for (const [x, z] of [[-40, -9], [-40, -17], [-45.5, -13], [-57, -9], [-62.5, -15], [-57.5, -19], [-40.5, 12], [-45, 18.6], [-57, 12.5], [-62.5, 18], [-63, 10.4], [-46, -19.5]]) trees.push([x, 0, z, rnd(0, 6), rnd(0.95, 1.3), 1]);
      for (let i = 0; i < 230; i++) { const x = rnd(-E + 10, -S1 - 0.6), z = rnd(-B + 0.5, B - 0.5); if ((z > -3 && z < 7) || Math.abs(x + 51) < 3 || Math.hypot(x + 51, z - 2) < 8) continue; prop(i % 2 ? 'shruba' : 'shrubb', x, 0, z, rnd(0, 6), rnd(0.7, 1.5)); }
      for (let k = -B; k < B; k += 1.6) if (Math.abs(k - 2) > 4.8) box('steel', -S1 - 0.25, 0.42, k, 0.05, 0.84, 0.05); for (const [a, b] of [[-B, -2.8], [6.8, B]]) for (const yy of [0.35, 0.8]) box('steel', -S1 - 0.25, yy, (a + b) / 2, 0.04, 0.05, b - a);
      for (const [a, b] of [[-B, -2.8], [6.8, B]]) solid(-S1 - 0.25, (a + b) / 2, 0.1, 0.84, b - a);
      for (const [x, z] of [[-44, -3.4], [-44, 7.4], [-58, -3.4], [-58, 7.4], [-48.2, 16], [-48.2, -15]]) lamp(x, z, null, 0.03);
      sign(-S1 + 0.02, 2.75, 2, 5.4, 0.8, Math.PI / 2, label([['햇살 공원', 74]], '#27452c', '#f2edd0'), 0.75); box('wood', -S1 - 0.06, 2.75, 2, 0.12, 0.96, 5.6); for (const e of [-2.9, 2.9]) { box('wood', -S1 - 0.06, 1.65, 2 + e, 0.22, 3.3, 0.22); solid(-S1 - 0.06, 2 + e, 0.22, 3.3, 0.22); }
    }
    // 동쪽 시장
    {
      row('z', -B, B, E - 9, E, 'w', [], { floors: 5 }); flatRect('cobble', S1, E - 9, -B, B, 0.02);
      const cloth = [['red', 'cream'], ['teal', 'cream'], ['mustard', 'cream'], ['navy', 'cream']], ball = new THREE.SphereGeometry(0.075, 10, 8), goods = [];
      const NAMES2 = ['과일', '꽃', '호떡', '떡볶이', '장난감', '어묵', '양말', '풀빵']; let k = 0;
      for (const x of [43, 57]) for (const z of [-15.5, -5.5, 5.5, 15.5]) {
        const c = cloth[k % 4], face1 = x < 50 ? 1 : -1, W = 4.2, dp = 2.4;
        for (const a of [-dp / 2, dp / 2]) for (const b of [-W / 2, W / 2]) box('steel', x + a, 1.3, z + b, 0.06, 2.6, 0.06);
        const n = 12; for (let i = 0; i < n; i++) { const a = z - W / 2 - 0.2 + i * (W + 0.4) / n, b = a + (W + 0.4) / n, m = c[i % 2], xa = x - dp / 2 - 0.3, xb = x + dp / 2 + 0.3; for (const [p, q] of [[xa, x], [x, xb]]) { const yp = p === x ? 3.15 : 2.5, yq = q === x ? 3.15 : 2.5; face(m, [[p, yp, b], [q, yq, b], [q, yq, a], [p, yp, a]]); face(m, [[p, yp - 0.01, a], [q, yq - 0.01, a], [q, yq - 0.01, b], [p, yp - 0.01, b]]); } for (const [px, o] of [[xa, -1], [xb, 1]]) { const q = [[px, 2.28, o > 0 ? b : a], [px, 2.28, o > 0 ? a : b], [px, 2.5, o > 0 ? a : b], [px, 2.5, o > 0 ? b : a]]; face(m, q); face(m, [q[1], q[0], q[3], q[2]]); } }
        const cx = x + face1 * 0.75; box('wood', cx, 0.45, z, 0.9, 0.9, W - 0.2); box('cream', cx, 0.92, z, 1.0, 0.05, W - 0.1); solid(cx, z, 0.95, 0.94, W);
        for (let i = 0; i < 6; i++) { const bz = z - W / 2 + 0.45 + i * 0.66; box('wood', cx, 1.0, bz, 0.7, 0.12, 0.56, 0, 'b'); const col = new THREE.Color().setHSL([0.02, 0.09, 0.13, 0.28, 0.95, 0.6][(i + k) % 6], 0.85, 0.26); for (let q = 0; q < 14; q++) goods.push([cx + rnd(-0.28, 0.28), 1.1 + rnd(0, 0.07), bz + rnd(-0.2, 0.2), col]); }
        box('warm', x, 2.42, z, 0.12, 0.1, 1.4); sign(x + face1 * (dp / 2 + 0.36), 2.72, z, 1.9, 0.44, face1 * Math.PI / 2, label([[NAMES2[k], 84]], '#2a1a10', '#ffe2a6'), 0.9);
        k++;
      }
      const g = new THREE.InstancedMesh(ball, flat(0xffffff, { roughness: 0.45 }), goods.length), m4 = new THREE.Matrix4(); goods.forEach(([x, yy, z, c], i) => { g.setMatrixAt(i, m4.makeTranslation(x, yy, z)); g.setColorAt(i, c); }); g.computeBoundingSphere(); G.add(g);
      const bulbs = []; for (const z of [-20, -10.5, 0, 10.5, 20]) for (let i = 0; i <= 26; i++) { const u = i / 26, x = 38 + u * 27; bulbs.push([x, 4.6 - Math.sin(u * Math.PI * 2 % Math.PI) * 0.75, z]); } // 줄에 매단 전구
      for (const z of [-20, -10.5, 0, 10.5, 20]) for (const x of [38, 51.5, 65]) { box('steel', x, 2.35, z, 0.08, 4.7, 0.08); solid(x, z, 0.1, 4.7, 0.1); }
      const bm = instanced(new THREE.SphereGeometry(0.055, 8, 6), new THREE.MeshBasicMaterial({ color: 0xffdca0, toneMapped: false }), bulbs, false); bm.receiveShadow = false;
      for (const b of bulbs) if (b[0] % 3 < 1.1) lamps.push([b[0], b[1], b[2], 0.7]); lamps.push([50, 3.4, 0, 0, true], [50, 3.4, -13, 0, true], [50, 3.4, 13, 0, true]);
      sign(S1 - 0.04, 4.6, 0, 7, 1, -Math.PI / 2, label([['별빛 시장', 70]], '#5a1512', '#ffe3a0'), 1); box('steel', S1 + 0.06, 4.6, 0, 0.14, 1.16, 7.2); for (const e of [-3.7, 3.7]) { box('steel', S1 + 0.06, 2.6, e, 0.16, 5.2, 0.16); solid(S1 + 0.06, e, 0.16, 5, 0.16); }
      setClock = window.townClock(THREE, { G, solid, box, add, cyl, canvas, FONT, scaleUV, prop, lamps, x: 47.4, z: -1.5 }); // 시장 한가운데의 시계탑
      prop('trashcan', 37.5, 0, 9, 1); prop('trashcan', 64, 0, -20, 1); for (const [x, z] of [[50.5, -19.5], [50.5, 19.5]]) { prop('table', x, 0.02, z, Math.PI / 2, 0.95); solid(x, z, 2.8, 0.75, 2.1); }
    }

    // 가로등과 길가의 나무
    for (const s of [-1, 1]) for (const [edge, dir] of [[R0 - 0.45, 1], [R1 + 0.45, -1]]) for (let t = -66; t <= 66; t += 16.5) {
      const near = Math.abs(Math.abs(t) - 29) < 7.5; if (!near) { lamp(s * edge, t, [s * dir, 0]); lamp(t, s * edge, [0, s * dir]); }
      const u = t + 8.2; if (Math.abs(Math.abs(u) - 29) < 8 || u > 66) continue;
      for (const [x, z] of [[s * edge, u], [u, s * edge]]) { if (Math.abs(x - LADDER.stand) < 5 && Math.abs(z - LADDER.z) < 5) continue; if (rnd() < 0.72) { trees.push([x, 0, z, rnd(0, 6), rnd(0.85, 1.1), 0]); solid(x, z, 0.3, 2.4, 0.3); box('steel', x, 0.02, z, 1.1, 0.03, 1.1); } else { prop('trashcan', x, 0, z, rnd(0, 6), 0.95); solid(x, z, 0.5, 0.8, 0.5); } }
    }
    for (const t of trees) if (t[5]) solid(t[0], t[2], 0.45, 2.7, 0.45);
    for (const [x, z, t] of [[-23.0, -14, Math.PI / 2], [22.9, 12, -Math.PI / 2], [-9.5, 35.2, Math.PI], [10.5, -35.2, 0], [35.2, -47, -Math.PI / 2]]) { prop('bench', x, 0, z, t); const v = Math.abs(Math.sin(t)) > 0.5; solid(x, z, v ? 0.7 : 2.4, 0.45, v ? 2.4 : 0.7); }
    // 신호등
    for (const sx of [-29, 29]) for (const sz of [-29, 29]) for (const e of [-1, 1]) { const x = sx + e * 4.6, z = sz - e * 4.6; box('steel', x, 1.9, z, 0.12, 3.8, 0.12); solid(x, z, 0.16, 3.8, 0.16); box('steel', x - e * 1.4, 3.72, z, 2.8, 0.08, 0.08); box('steel', x - e * 2.5, 3.55, z, 0.95, 0.34, 0.26); for (let k = 0; k < 3; k++) signals.push([x - e * 2.5 + (k - 1) * 0.29, 3.55, z, k, e]); }
    const sg = new THREE.CircleGeometry(0.1, 16), SM = [0xff3a28, 0xffb52a, 0x3dff8a].map((c) => [new THREE.MeshBasicMaterial({ color: c, toneMapped: false }), new THREE.MeshBasicMaterial({ color: new THREE.Color(c).multiplyScalar(0.12) })]);
    for (let k = 0; k < 3; k++) { const l = signals.filter((q) => q[3] === k), both = []; for (const [x, yy, z] of l) both.push([x, yy, z + 0.135, 0], [x, yy, z - 0.135, Math.PI]); const m = instanced(sg, SM[k][1], both, false); lightsOn.push([m, ...SM[k]]); }

    // 서 있는 차와 다니는 차
    const spots = [[-25.96, 14, 0], [-25.96, -8, 0], [-32.04, -14, 1], [-32.04, 19, 1], [25.96, -15, 1], [25.96, -2.5, 1], [32.04, 17, 0], [-9, 25.96, 2], [6, 25.96, 2], [15, 32.04, 3], [-15, 32.04, 3], [-4, -25.96, 3], [12, -32.04, 2], [-13, -25.96, 3], [32.04, 50, 0], [-32.04, 55, 1], [-25.96, -52, 0], [25.96, -58, 1], [50, 32.04, 3], [58, -25.96, 2], [-52, 25.96, 2], [-60, -32.04, 3]];
    const kinds = [garage.sedan, garage.suv, garage.van], byKind = [[], [], []];
    spots.forEach(([x, z, d], i) => { byKind[i % 5 === 4 ? 2 : i % 2].push([x, LOW, z, [0, Math.PI, Math.PI / 2, -Math.PI / 2][d], 1, PAINT[(i * 5 + 1) % 8]]); if (d < 2) solid(x, z, 1.86, 1.5, 4.5); else solid(x, z, 4.5, 1.5, 1.86);
      parked.push({ kind: i % 5 === 4 ? 2 : i % 2, j: byKind[i % 5 === 4 ? 2 : i % 2].length - 1, x, z, yaw: [0, Math.PI, Math.PI / 2, -Math.PI / 2][d], color: PAINT[(i * 5 + 1) % 8], box: building.boxes[building.boxes.length - 1], meshes: [] }); });
    byKind.forEach((l, i) => { for (const [g, m, dz, dy] of garage.list(kinds[i])) { // 서 있는 차는 등을 꺼 둠
      const mesh = instanced(g, garage.mats[m === 'front' ? 'lens' : m === 'rear' ? 'tail' : m], l.map(([x, y, z, t]) => [x + Math.sin(t) * dz, y + dy, z + Math.cos(t) * dz, t]), m === 'paint' || m === 'glass' || m === 'rubber'); for (const p of parked) if (p.kind === i) p.meshes.push([mesh, mesh.instanceMatrix.array.slice(p.j * 16, p.j * 16 + 16)]); if (m === 'paint') l.forEach((q, j) => mesh.setColorAt(j, new THREE.Color(q[5]))); } });
    for (let i = 0; i < 5; i++) { // 네 거리를 도는 차
      const { group: g, axes, r, k } = garage.moving(kinds[[0, 1, 2, 0, 1][i]], [0xd8d9d6, 0xa32a20, 0x24507c, 0xe0a52a, 0x25282c][i], i === 3);
      G.add(g); const s = { x0: 0, x1: 0, z0: 0, z1: 0, y0: 0, h: 1.5 }; building.boxes.push(s);
      g.rotation.order = 'YXZ'; drivers.push({ group: g, axes, r, k, box: s, way: i % 2, at: i * 47, speed: 6, max: rnd(6, 8), turn: null });
    }

    makeCar = (p) => { const { group, axes, r, k } = garage.moving(kinds[p.kind], p.color); group.rotation.order = 'YXZ'; G.add(group); return { group, axes, r, k, box: p.box, way: -1, at: 0, speed: 0, max: 7, turn: null, park: p }; };
    // 모은 모양을 그림으로
    inner = window.createRooms(THREE, { B0, M, canvas, picture, FONT, surface, flat, light: lobbyKit.light }); rooms = inner.build(solid); lamps.push(...inner.lamps);
    window.dressStreet(THREE, { B0, M, canvas, picture, FONT, flat, light: lobbyKit.light, G, solid, boxes: building.boxes, fronts, stains, feet, entries, R0, R1, S1, B, LOW, onRoad, LADDER });
    B0.flush(); B0.plant(trees);
    lobbyKit.place(G, props);
    glowDots = B0.glow(lamps); { let n = 0; for (const q of lamps) if (q[3]) q.dot = n++; }
    for (let i = 0; i < 6; i++) { const l = new THREE.PointLight(0xffbf7d, 0, 15, 1.5); G.add(l); lights.push({ l, spot: null }); }
    G.add(window.createNight(THREE, { haze: 0x17151c, moon: [-38, 20, -14], tint: [1, 0.42, 0.34], cloud: [0.34, 0.24, 0.25], high: [0.016, 0.016, 0.03], hills: [] }));
    lawn(); people();
  }
  const signals = [], lightsOn = [];
  function lamp(x, z, lean, base = 0) { // lean: 차도 쪽으로 팔을 뻗는 방향. 없으면 공원의 둥근 등
    solid(x, z, 0.2, 3, 0.2);
    if (!lean) { add('steel', cyl(0.05, 0.08, 3.1, 10), x, 1.55 + base, z); add('steel', cyl(0.14, 0.18, 0.3, 12), x, 0.15 + base, z); add('warm', new THREE.SphereGeometry(0.17, 16, 12), x, 3.24 + base, z); add('steel', cyl(0.05, 0.22, 0.08, 14), x, 3.42 + base, z); lamps.push([x, 3.24, z, 2.2, true]); return; }
    const [a, b] = lean, t = Math.atan2(a, b);
    add('steel', cyl(0.06, 0.1, 5.4, 10), x, 2.7, z); add('steel', cyl(0.15, 0.19, 0.5, 12), x, 0.25, z); box('steel', x + a * 0.75, 5.36, z + b * 0.75, 0.07, 0.07, 1.6, t); box('steel', x + a * 1.55, 5.36, z + b * 1.55, 0.26, 0.09, 0.62, t); box('warm', x + a * 1.55, 5.3, z + b * 1.55, 0.2, 0.05, 0.5, t);
    lamps.push([x + a * 1.55, 5.2, z + b * 1.55, 2.8, true]);
  }
  function rippleMap() { const [c, g] = canvas(128, 128), d = g.createImageData(128, 128), h = (x, y) => { let s = 0; for (let k = 1; k < 5; k++) s += Math.sin((x * k + y * (5 - k)) / 128 * 6.283 * 2 + k * 2) / k + Math.sin((x * (4 - k) - y * k) / 128 * 6.283 * 3 + k) / 4; return s; }; for (let y = 0; y < 128; y++) for (let x = 0; x < 128; x++) { const i = (y * 128 + x) * 4, a = h(x + 1, y) - h(x - 1, y), b = h(x, y + 1) - h(x, y - 1); d.data[i] = 128 + a * 60; d.data[i + 1] = 128 + b * 60; d.data[i + 2] = 230; d.data[i + 3] = 255; } g.putImageData(d, 0, 0); const t = picture(c, false); t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(3, 3); return t; }

  function dropArt() { const [c, g] = canvas(32, 32), q = g.createRadialGradient(16, 16, 0, 16, 16, 15); q.addColorStop(0, '#fff'); q.addColorStop(0.5, 'rgba(255,255,255,.6)'); q.addColorStop(1, 'rgba(255,255,255,0)'); g.fillStyle = q; g.fillRect(0, 0, 32, 32); return picture(c); }

  // ---------- 시민 ----------
  const folks = [], LINES = {
    walk: ['안녕하세요. 이렇게 어두운데 혼자 다녀요?', '오늘따라 달이 빨개요. 빨리 집에 가야겠어요.', '어, 옥상에서 내려왔어요?', '저녁 뭐 먹을까 고민이에요.', '분수 봤어요? 공원에 있어요.', '시장에 가면 호떡이 맛있어요!', '차 조심해요!', '요즘 정신병원에서 이상한 소리가 난대요...', '그 옷 멋지네요!', '사다리 높던데, 안 무서웠어요?'],
    talk: ['우리 지금 이야기 중이었어요.', '어제 폐가 앞에서 좀비를 봤대요!', '너도 같이 놀래?', '이 동네는 밤이 예뻐요.'],
    sell: ['어서 오세요! 싱싱해요!', '하나 사 가세요!', '오늘 만든 거예요, 맛있어요!', '구경만 해도 괜찮아요!'],
    rest: ['분수 소리가 참 시원하죠?', '여기서 잠깐 쉬고 있어요.', '오늘 공원에 사람이 많네요.'],
  };
  // 걸어 다니는 길: 보도의 모퉁이들을 이은 그물
  const LINE = [-73 + 3.4, -34.7, -23.4, 23.4, 34.7, 73 - 3.4], node = (i, j) => [LINE[i], LINE[j]], ends = (i) => i === 0 || i === 5;
  const next = (i, j) => { const l = []; for (const [a, b] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) { const p = i + a, q = j + b; if (p < 0 || q < 0 || p > 5 || q > 5 || (ends(p) && ends(q))) continue; if ((ends(p) && b === 0 && ends(i) === false) || (ends(q) && a === 0 && ends(j) === false) || (!ends(p) && !ends(q)) ) l.push([p, q]); } return l; };
  const tints = [null, [0.75, 0.9, 1.25], [1.25, 0.85, 0.75], [0.85, 1.15, 0.85], [1.2, 1.1, 0.7], [1.05, 0.8, 1.15]];
  function dress(rig, tint) { // 살갗은 그대로 두고 옷 색만 바꿈
    if (!tint) return;
    for (const m of rig.materials) if (m.normalMap || m.map) { m.onBeforeCompile = (s) => { s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nvarying float vTall;').replace('#include <begin_vertex>', '#include <begin_vertex>\nvTall = position.y;'); s.fragmentShader = s.fragmentShader.replace('#include <common>', '#include <common>\nvarying float vTall;').replace('#include <map_fragment>', `#include <map_fragment>\n{ vec3 c = diffuseColor.rgb; float skin = smoothstep(1.35, 1.7, c.r / max(c.b, 0.004)) * smoothstep(0.02, 0.05, c.r); float body = (1.0 - smoothstep(1.36, 1.42, vTall)) * smoothstep(0.9, 0.97, vTall); diffuseColor.rgb = mix(c, c * vec3(${tint.map((v) => v.toFixed(2)).join(',')}) + vec3(${tint.map((v) => ((v - 0.7) * 0.03).toFixed(4)).join(',')}), body * (1.0 - skin)); }`); }; m.customProgramCacheKey = () => 'dress' + tint; }
  }
  function people() {
    const make = (n, x, z, turn, job) => { const rig = kit.create('folk' + (n % 8 + 1)); dress(rig, tints[Math.floor(n / 8 + n * 3) % 6]); rig.group.rotation.order = 'YXZ'; rig.group.position.set(x, floorAt({ x, z }), z); rig.group.rotation.y = turn; rig.group.traverse((m) => { if (m.isMesh) m.frustumCulled = false; }); G.add(rig.group); const f = { rig, n, job, pos: rig.group.position, yaw: turn, home: turn, v: 0, vel: new V3(), time: n * 1.7, wait: 0, hail: 0, pace: rnd(1.15, 1.65), lane: rnd(-0.55, 0.5), step: 0, seed: rnd() }; folks.push(f); return f; };
    let n = 0;
    for (let k = 0; k < 15; k++) { let i, j, l; do { i = Math.floor(rnd(0, 6)); j = Math.floor(rnd(0, 6)); } while (ends(i) && ends(j)); l = pick(next(i, j)); const [ax, az] = node(i, j), [bx, bz] = node(...l), u = rnd(0.15, 0.85); const f = make(n++, ax + (bx - ax) * u, az + (bz - az) * u, 0, 'walk'); f.from = [i, j]; f.to = l; }
    for (const [x, z, t] of [[-43.5, 1.2, 0.4], [-34.9, 14.5, 1.2], [39.4, -1.5, 2.2], [9, 35, 0.2], [51, 1.4, 1]]) for (const s of [-1, 1]) { const a = make(n++, x + Math.sin(t) * 0.55 * s, z + Math.cos(t) * 0.55 * s, 0, 'talk'); a.yaw = a.home = Math.atan2(Math.sin(t) * s, Math.cos(t) * s); a.turnAt = s > 0 ? 0 : 1; } // 서로 마주 봄
    for (const [x, z, t] of [[42.3, -15.5, -1], [57.7, -5.5, 1], [42.3, 5.5, -1], [57.7, 15.5, 1]]) make(n++, x, z, t < 0 ? -Math.PI / 2 : Math.PI / 2, 'sell');
    make(6, -51, 13.8, 0, 'rest'); // 분수를 바라보며 쉬는 사람
    rooms.forEach((r, i) => { const k = make([1, 0, 4, 3, 6, 2, 5, 7][i] + 40, ...r.keep, Math.PI, 'keep'); k.lines = r.talk; r.guests.forEach(([x, z, t, job], j) => { const g = make(48 + i * 3 + j, x, z, t, job); g.lines = inner.GUEST; g.turnAt = j; }); }); // 가게 주인과 손님
    for (let i = 0; i < 2; i++) { const f = make(33 + i * 3, 999, 999, 0, 'driver'); f.pos.y = -50; f.rig.group.visible = false; exDrivers.push(f); } // 차를 빼앗기면 내려서 도망가는 운전자
  }
  const pose = { climb: 0, climbPhase: 0, mantle: 0, weapon: 'none', toss: 0, turn: 0, hurt: 0, knife: 0, slash: null, pitch: 0, vel: { x: 0, z: 0 }, dt: 0, crouch: 0, slide: 0, air: false, vy: 0, bob: 0, lag: 0, dip: 0, recoil: 0, punch: 0, time: 0, gun: null };
  const near = (a, b) => Math.atan2(Math.sin(a - b), Math.cos(a - b)), up = new V3(0, 1, 0), tmp = new V3();
  // ---------- 주먹에 맞은 사람: 깜짝 놀랐다가 도망가고, 잠잠해지면 지나온 길을 되밟아 돌아옴. 다치지는 않음 ----------
  const SHOCK = 0.6, RUN = 4.9, exDrivers = [];
  function startle(f, from) {
    const x = f.pos.x - from.x, z = f.pos.z - from.z, l = Math.hypot(x, z) || 1;
    f.fear = f.fear > 0 ? Math.max(f.fear, SHOCK * 0.5) : 1e-6; f.flee = 5 + Math.random() * 1.5; f.hail = 0; f.trail ??= [f.pos.clone()]; f.shoveX = x / l * 3.2; f.shoveZ = z / l * 3.2; f.steer = 0; f.way = Math.atan2(-x, -z); f.lost = 0;
    for (const o of folks) if (o !== f && !o.trail && Math.hypot(o.pos.x - f.pos.x, o.pos.z - f.pos.z) < 5) { o.gasp = 1.6; o.gaspAt = f; o.hail = 0; } // 옆에 있던 사람도 놀라서 쳐다봄
  }
  function escape(f, dt, player, open) { // 돌려주는 값: [바라볼 쪽, 빠르기]
    const px = player.pos.x - f.pos.x, pz = player.pos.z - f.pos.z, d = Math.hypot(px, pz) || 1, k = Math.exp(-7 * dt), can = (x, z) => open(x, z) && (!onRoad(x, z) || onRoad(f.pos.x, f.pos.z));
    const sx = f.pos.x + f.shoveX * dt, sz = f.pos.z + f.shoveZ * dt; if (open(sx, sz)) { f.pos.x = sx; f.pos.z = sz; } f.shoveX *= k; f.shoveZ *= k;
    if ((f.fear += dt) < SHOCK) return [Math.atan2(-px, -pz), 0];
    const last = f.trail[f.trail.length - 1];
    if ((f.flee -= dt) > 0) {
      if (Math.hypot(f.pos.x - last.x, f.pos.z - last.z) > 0.5) { const i = f.trail.findIndex((p) => Math.hypot(p.x - f.pos.x, p.z - f.pos.z) < 0.45); if (i >= 0) f.trail.length = i + 1; else f.trail.push(f.pos.clone()); }
      if ((f.steer -= dt) <= 0) { // 나에게서 멀어지면서 트인 쪽 고르기
        f.steer = 0.22; let top = -9; f.stuck = true;
        for (let i = 0; i < 20; i++) {
          const a = i / 20 * Math.PI * 2, ux = -Math.sin(a), uz = -Math.cos(a); let far = 0; while (far < 3.2 && can(f.pos.x + ux * (far + 0.4), f.pos.z + uz * (far + 0.4))) far += 0.4;
          if (far < 0.8) continue; let s = -(ux * px + uz * pz) / d * 1.1 + Math.cos(near(a, f.way)) * 0.7 + far * 0.28;
          for (const o of folks) if (o !== f) { const x = o.pos.x - f.pos.x, z = o.pos.z - f.pos.z, l = Math.hypot(x, z); if (l < 2.4 && (x * ux + z * uz) / l > 0.6) s -= 0.8; }
          if (s > top) { top = s; f.next = a; f.stuck = false; }
        }
        if (!f.stuck) f.way = f.next;
      }
      if (f.stuck) return [Math.atan2(-px, -pz), 0]; // 막다른 곳이면 웅크림
      const v = clamp(d < 14 ? RUN : RUN * 0.6, 0, f.tired ? 2 : RUN), x = f.pos.x - Math.sin(f.yaw) * 0.45, z = f.pos.z - Math.cos(f.yaw) * 0.45; if (!open(x, z)) { f.steer = 0; f.v *= 0.5; return [f.way, 0.6]; } return [f.way, v];
    }
    if (f.flee > -1.4 || (d < 4 && f.flee > -9)) return [Math.atan2(-px, -pz), 0]; // 멈춰서 이쪽을 살핌
    const to = last, tx = to.x - f.pos.x, tz = to.z - f.pos.z, l = Math.hypot(tx, tz); f.lost += dt;
    if (l < 0.3 || f.lost > 3) { f.lost = 0; if (f.trail.length > 1) f.trail.pop(); else { f.trail = null; f.fear = 0; f.pos.x = l < 0.3 ? f.pos.x : to.x; f.pos.z = l < 0.3 ? f.pos.z : to.z; } }
    const wait = drivers.some((c) => onRoad(to.x, to.z) && !onRoad(f.pos.x, f.pos.z) && Math.hypot(c.group.position.x - f.pos.x, c.group.position.z - f.pos.z) < 10); if (wait || (d < 1.1 && (tx * px + tz * pz) > 0)) { f.lost = 0; return [Math.atan2(-tx, -tz), 0]; }
    return [Math.atan2(-tx, -tz), l < 0.6 ? 1 : f.pace];
  }
  function updateFolk(f, dt, player, time, k, open) {
    if (f.job === 'driver') { // 도망간 운전자는 멀어지면 사라짐
      if (f.pos.y < -9) return;
      if (f.flee < 0.2) { f.flee = 2; f.tired = true; }
      if (Math.hypot(player.pos.x - f.pos.x, player.pos.z - f.pos.z) > 45) { f.pos.set(999, -50, 999); f.trail = null; f.v = 0; f.rig.group.visible = false; return; }
    }
    const px = player.pos.x - f.pos.x, pz = player.pos.z - f.pos.z, d = Math.hypot(px, pz), shown = d < 95; f.rig.group.visible = shown;
    let want = f.home, go = 0; f.hail -= dt; f.wait -= dt; f.gasp = Math.max(0, (f.gasp || 0) - dt);
    if (f.trail) [want, go] = escape(f, dt, player, open);
    else if (f.gasp > 0) want = Math.atan2(f.pos.x - f.gaspAt.pos.x, f.pos.z - f.gaspAt.pos.z);
    else if (f.job === 'walk') {
      const [ax, az] = node(...f.from), [bx, bz] = node(...f.to), dx = bx - ax, dz = bz - az, L = Math.hypot(dx, dz), ux = dx / L, uz = dz / L; // 오른쪽으로 조금 비켜서 걸음
      const along = (f.pos.x - ax) * ux + (f.pos.z - az) * uz, off = (f.pos.x - ax) * -uz + (f.pos.z - az) * ux, goal = 0.35 + f.lane * 0.6;
      if (along > L - 0.7) { const l = next(...f.to).filter((q) => q[0] !== f.from[0] || q[1] !== f.from[1]); const to = l.length ? l[Math.floor(Math.random() * l.length)] : f.from; f.from = f.to; f.to = to; if (Math.random() < 0.15) f.wait = 1 + Math.random() * 3; }
      let side = clamp((goal - off) * 0.6, -0.5, 0.5); go = f.wait > 0 || f.hail > 0 ? 0 : f.pace;
      const block = (qx, qz, r) => { const a = qx * ux + qz * uz, b = qx * -uz + qz * ux; if (a > -0.2 && a < r + 1.2 && Math.abs(b) < 0.75) { side += (b >= 0 ? -1 : 1) * 0.8 * (1 - Math.max(0, a) / (r + 1.4)); if (a < 0.85 && Math.abs(b) < 0.5) go *= 0.15; } };
      block(px, pz, 1.4); for (const o of folks) if (o !== f && Math.abs(o.pos.x - f.pos.x) < 2.6 && Math.abs(o.pos.z - f.pos.z) < 2.6) block(o.pos.x - f.pos.x, o.pos.z - f.pos.z, 1.2);
      for (const c of drivers) { const cx = c.group.position.x - f.pos.x, cz = c.group.position.z - f.pos.z, a = cx * ux + cz * uz; if (!onRoad(f.pos.x, f.pos.z) && a > 0 && a < 9 && Math.hypot(cx, cz) < 11 && onRoad(f.pos.x + ux * 1.3, f.pos.z + uz * 1.3)) go = 0; } // 차가 오면 기다렸다가 건넘
      want = Math.atan2(-(ux - uz * side), -(uz + ux * side)); if (f.hail > 0) want = Math.atan2(-px, -pz);
    } else if (f.hail > 0) want = Math.atan2(-px, -pz);
    f.yaw += near(want, f.yaw) * (1 - Math.exp(-(f.trail && f.flee > 0 ? 11 : 5) * dt)); f.v += (go - f.v) * (1 - Math.exp(-6 * dt)); if (f.v < 0.02) f.v = 0;
    f.pos.x -= Math.sin(f.yaw) * f.v * dt; f.pos.z -= Math.cos(f.yaw) * f.v * dt; const y = floorAt(f.pos); f.pos.y += (y - f.pos.y) * (1 - Math.exp(-14 * dt)); f.rig.group.rotation.y = f.yaw; f.time += dt; f.late = (f.late || 0) + dt;
    if (!shown || (d > 42 && (k + f.n) % 3) || (d > 22 && (k + f.n) % 2)) return;
    const shade = d < 26; if (f.shade !== shade) { f.shade = shade; f.rig.group.traverse((m) => { if (m.isMesh) m.castShadow = shade; }); }
    pose.dt = f.late; f.late = 0; pose.time = f.time; pose.turn = f.yaw; pose.vel.x = 0; pose.vel.z = -f.v; pose.pitch = f.v ? 0 : Math.sin(f.time * 0.5) * 0.04; pose.hurt = f.trail && f.fear < SHOCK ? 1 - f.fear / SHOCK : 0; pose.bob = f.trail ? f.fear < 0.3 ? Math.sin(f.fear / 0.3 * Math.PI) * 0.09 : 0 : 0;
    f.rig.hero(pose);
    gesture(f, d);
  }
  function gesture(f, d) { // 이야기할 때의 손짓, 손님 부르기, 인사
    const t = f.time, r = f.rig, hello = f.hail > 0, talk = f.job === 'talk' && !hello ? clamp(Math.sin(t * 0.55 + (f.turnAt ? 0 : Math.PI)) * 3, 0, 1) : 0;
    const arm = (s, x, yy, z, k) => { if (k < 0.01) return; const h = r.pos(s + '_Hand').clone(), S = s === 'L' ? -1 : 1, c = r.pos('Spine2'); h.lerp(tmp.set(c.x + S * x, c.y + yy, c.z - z), k); r.reach(s, 'arm', h, new V3(S * 0.7, -0.6, 0.4)); };
    const guard = f.trail && f.v < 1.2 && (f.fear < SHOCK + 0.15 || f.stuck && f.flee > 0) ? 1 : f.gasp > 0.3 ? 0.8 : 0; f.guard = (f.guard || 0) + (guard - (f.guard || 0)) * 0.25; // 놀라서 두 손으로 얼굴을 가림
    if (f.guard > 0.02) { arm('R', 0.13, 0.3, 0.3, f.guard); arm('L', 0.13, 0.27, 0.32, f.guard); r.apply(); return; }
    if (f.trail) return;
    f.wave = (f.wave || 0) + ((hello ? 1 : 0) - (f.wave || 0)) * 0.12; f.chat = (f.chat || 0) + (talk - (f.chat || 0)) * 0.08;
    if (f.wave > 0.02) { arm('R', 0.36 + Math.sin(t * 9) * 0.09, 0.44, 0.14, f.wave); r.apply(); return; }
    if (f.chat > 0.02) { arm('R', 0.2 + Math.sin(t * 2.3) * 0.08, -0.04 + Math.sin(t * 3.4) * 0.07, 0.34, f.chat); arm('L', 0.18 + Math.sin(t * 1.9 + 1) * 0.07, -0.1 + Math.sin(t * 2.8 + 2) * 0.06, 0.32, f.chat * (f.seed > 0.4 ? 1 : 0.4)); r.apply(); return; }
    if (f.job === 'sell') { const k = clamp(Math.sin(t * 0.8 + f.n) * 2, 0, 1); arm('R', 0.26, 0.02 + Math.sin(t * 5) * 0.05, 0.4, k); arm('L', 0.15, -0.28, 0.3, 0.9); r.apply(); }
  }
  // 가장 가까운 사람
  function nearby(pos) { let best = null, m = 1.9; for (const f of folks) { const d = Math.hypot(f.pos.x - pos.x, f.pos.z - pos.z); if (d < m && !f.trail && Math.abs(f.pos.y - pos.y) < 1.5) { m = d; best = f; } } return best; }
  function hail(f) { const l = f.lines || LINES[f.job], i = f.said = f.said === undefined ? Math.floor(f.seed * l.length) : (f.said + 1) % l.length; f.hail = 3.4; return l[i]; }
  function push(p, r = 0.62) { for (const f of folks) { const x = p.x - f.pos.x, z = p.z - f.pos.z, d = Math.hypot(x, z); if (d < r && d > 0.001 && p.y < f.pos.y + 1.6) { p.x += x / d * (r - d); p.z += z / d * (r - d); } } }

  // ---------- 차 몰기: 바깥 차선과 안쪽 차선을 서로 반대로 돎 ----------
  const TURN = 3.4; // 모퉁이를 도는 둥근 정도
  function track(way, s) { // 네모난 길을 따라 s 미터 간 자리
    const h = way ? 30.15 : 27.85, side = h * 2 - TURN * 2, arc = Math.PI / 2 * TURN, loop = (side + arc) * 4; let u = ((s % loop) + loop) % loop, k = Math.floor(u / (side + arc)); u -= k * (side + arc);
    let x, z, a; if (u < side) { x = h; z = h - TURN - u; a = 0; } else { const q = (u - side) / TURN; x = h - TURN + Math.cos(q) * TURN; z = -h + TURN - Math.sin(q) * TURN; a = q; } // 오른쪽 변을 위로
    for (let i = 0; i < k; i++) [x, z, a] = [z, -x, a + Math.PI / 2];
    if (way) { x = -x; a = -a; } return [x, z, a, loop];
  }
  function updateCars(dt, player) {
    for (const c of drivers) {
      if (c.own) continue;
      const [x, z, a] = track(c.way, c.at), fx = -Math.sin(a), fz = -Math.cos(a); let go = c.max;
      const look = (qx, qz, wide, len) => { const p = (qx - x) * fx + (qz - z) * fz, q = Math.abs((qx - x) * -fz + (qz - z) * fx); if (p > -1 && p < len + 9 && q < wide) go = Math.min(go, Math.max(0, (p - len) * 1.1)); };
      for (const o of drivers) if (o.own && o.group.visible) for (const e of [-1.5, 0, 1.5]) { const p = o.group.position, t = o.group.rotation.y; if (Math.hypot(p.x - x, p.z - z) < 18) look(p.x - Math.sin(t) * e, p.z - Math.cos(t) * e, 2, 4.4); }
      const free = go; if (player.pos.y < 1.6) look(player.pos.x, player.pos.z, 2, 4.2);
      c.block = go < 0.6 && go < free && c.speed < 0.5 ? (c.block || 0) + dt : Math.min(0, (c.block || 0) + dt); // 내가 막고 있는 시간
      for (const f of folks) if (Math.abs(f.pos.x - x) < 15 && Math.abs(f.pos.z - z) < 15 && onRoad(f.pos.x, f.pos.z)) look(f.pos.x, f.pos.z, 1.9, 4);
      for (const o of drivers) if (o !== c && !o.own && o.way === c.way) { const loop = track(c.way, 0)[3], gap = ((o.at - c.at) % loop + loop) % loop; if (gap < 16) go = Math.min(go, Math.max(0, gap - 7)); }
      c.speed += clamp(go - c.speed, -14 * dt, 3 * dt); if (c.speed < 0.03) c.speed = 0; c.at += c.speed * dt;
      c.group.position.set(x, LOW, z); c.group.rotation.y = a; for (const w of c.axes) w.rotation.x = -c.at / c.r % 6.2832; // 간 만큼 바퀴가 구름
     
      const w = Math.abs(fx) * 2.15 + Math.abs(fz) * 0.92, d = Math.abs(fz) * 2.15 + Math.abs(fx) * 0.92; Object.assign(c.box, { x0: x - w, x1: x + w, z0: z - d, z1: z + d });
    }
  }

  // ---------- 내가 모는 차 ----------
  let makeCar;
  const place = (c) => { const p = c.group.position, a = c.group.rotation.y, s = Math.abs(Math.sin(a)), k = Math.abs(Math.cos(a)), w = s * 2.15 + k * 0.92, d = k * 2.15 + s * 0.92; Object.assign(c.box, { x0: p.x - w, x1: p.x + w, z0: p.z - d, z1: p.z + d }); };
  const showParked = (p, on) => { for (const [m, base] of p.meshes) { if (on) m.instanceMatrix.array.set(base, p.j * 16); else m.instanceMatrix.array.fill(0, p.j * 16, p.j * 16 + 15); m.instanceMatrix.needsUpdate = true; } };
  const beside = (p, x, z, yaw) => { const dx = p.x - x, dz = p.z - z, s = Math.sin(yaw), k = Math.cos(yaw), along = -dx * s - dz * k, side = dx * k - dz * s; return Math.hypot(Math.max(0, Math.abs(along) - 2.2), Math.max(0, Math.abs(side) - 0.93)); }; // 차 겉면까지의 거리
  function carNear(pos, reach = 1.5) { // 탈 수 있는 가장 가까운 차
    if (pos.y > 1) return null; let best = null, m = reach;
    for (const c of drivers) if (c.group.visible) { const p = c.group.position, d = beside(pos, p.x, p.z, c.group.rotation.y); if (d < m) { m = d; best = c; } }
    for (const p of parked) if (!p.taken) { const d = beside(pos, p.x, p.z, p.yaw); if (d < m) { m = d; best = p; } }
    return best;
  }
  function takeCar(c, open) { // 빼앗아 타기. 운전자가 있던 차면 내려서 도망감
    let driver = null;
    if (c.meshes) { // 서 있던 차
      const p = c; p.taken = true; showParked(p, false); c = p.car ??= makeCar(p); if (!drivers.includes(c)) drivers.push(c);
      c.group.visible = true; c.group.position.set(p.x, floorAt(p), p.z); c.group.rotation.set(0, p.yaw, 0); c.speed = 0;
    } else if (!c.own) {
      const p = c.group.position, a = c.group.rotation.y; driver = exDrivers.reduce((q, f) => (f.pos.y < -9 || Math.hypot(f.pos.x - p.x, f.pos.z - p.z) > Math.hypot(q.pos.x - p.x, q.pos.z - p.z) ? f : q));
      const s = [-1, 1].find((e) => open(p.x + Math.cos(a) * 1.5 * e, p.z - Math.sin(a) * 1.5 * e)) || -1; driver.pos.set(p.x + Math.cos(a) * 1.5 * s, LOW, p.z - Math.sin(a) * 1.5 * s); driver.yaw = a; driver.trail = null; driver.fear = 0; driver.tired = false; driver.rig.group.visible = true; startle(driver, p);
    }
    Object.assign(c, { own: true, v: c.speed, steer: 0, block: 0, left: 0, tilt: 0, roll: 0 }); Object.assign(c.box, { x0: 999, x1: 999, z0: 999, z1: 999 }); return { car: c, driver };
  }
  function leaveCar(c) { c.v = c.speed = 0; c.left = 1e-6; place(c); }
  function giveBack(c) { // 원래 자리나 다니던 길로 돌려놓음
    c.group.rotation.set(0, 0, 0); c.speed = 0; c.left = 0;
    if (c.park) { c.park.taken = false; showParked(c.park, true); c.group.visible = false; const p = c.park, side = Math.abs(Math.sin(p.yaw)) > 0.5; Object.assign(p.box, { x0: p.x - (side ? 2.25 : 0.93), x1: p.x + (side ? 2.25 : 0.93), z0: p.z - (side ? 0.93 : 2.25), z1: p.z + (side ? 0.93 : 2.25) }); return; }
    c.own = false; for (let i = 0; i < 9; i++) { const [x, z, , loop] = track(c.way, c.at); if (!drivers.some((o) => o !== c && !o.own && o.way === c.way && Math.abs(((o.at - c.at) % loop + loop * 1.5) % loop - loop / 2) < 14)) break; c.at += 17; }
  }
  const tidyCars = () => { for (const c of drivers) if (c.own && c.group.visible) giveBack(c); for (const f of exDrivers) { f.pos.set(999, -50, 999); f.trail = null; f.v = 0; f.rig.group.visible = false; } };
  // key: { go: 앞뒤, turn: 왼쪽이 +, brake }. 부딪힌 세기와 놀란 사람을 돌려줌
  function drive(c, dt, key, boxes, open) {
    const p = c.group.position, TOP = 15, BACK = 5, out = { crash: 0, scared: null }, was = c.v; let a = c.group.rotation.y;
    if (key.brake) c.v -= Math.sign(c.v) * Math.min(Math.abs(c.v), 13 * dt);
    else if (key.go > 0) c.v += (c.v < 0 ? 14 : 7.5 * (1 - c.v / TOP)) * dt; else if (key.go < 0) c.v -= (c.v > 0 ? 14 : 5 * (1 + c.v / BACK)) * dt;
    else c.v -= Math.sign(c.v) * Math.min(Math.abs(c.v), (1.2 + Math.abs(c.v) * 0.12) * dt);
    const lock = 0.58 / (1 + (c.v / 6.5) ** 2 * (key.brake ? 0.45 : 1)); c.steer += clamp(key.turn * lock - c.steer, -2.6 * dt, 2.6 * dt);
    const steps = Math.max(1, Math.ceil(Math.abs(c.v) * dt / 0.3)), h = dt / steps;
    for (let i = 0; i < steps; i++) {
      a += c.v * Math.tan(c.steer) / 2.76 * h; p.x -= Math.sin(a) * c.v * h; p.z -= Math.cos(a) * c.v * h;
      const hit = (x, z, nx, nz, deep) => { p.x += nx * deep; p.z += nz * deep; const ox = x - p.x, oz = z - p.z; a += (nx * oz - nz * ox) * deep * 0.22; const n = -(Math.sin(a) * nx + Math.cos(a) * nz), into = -c.v * n; if (into > 0) { out.crash = Math.max(out.crash, into); c.v += into * n * (1 + (into > 3 ? 0.18 : 0)); c.v *= 1 - 0.8 * h; } };
      for (const e of [1.33, 0, -1.33]) for (const b of boxes) {
        if (b.cameraOnly || b.h < 0.35 || b.y0 > 1.4) continue; const x = p.x - Math.sin(a) * e, z = p.z - Math.cos(a) * e, qx = clamp(x, b.x0, b.x1), qz = clamp(z, b.z0, b.z1), dx = x - qx, dz = z - qz, d = Math.hypot(dx, dz); if (d >= 0.93) continue;
        if (d > 1e-4) hit(x, z, dx / d, dz / d, 0.93 - d); else { const l = [x - b.x0, b.x1 - x, z - b.z0, b.z1 - z], k = l.indexOf(Math.min(...l)); hit(x, z, [-1, 1, 0, 0][k], [0, 0, -1, 1][k], l[k] + 0.93); }
      }
      const E = HALF - 2.4; if (Math.abs(p.x) > E) hit(p.x, p.z, -Math.sign(p.x), 0, Math.abs(p.x) - E); if (Math.abs(p.z) > E) hit(p.x, p.z, 0, -Math.sign(p.z), Math.abs(p.z) - E);
    }
    const s = Math.sin(a), k = Math.cos(a), dir = c.v < 0 ? -1 : 1, fast = Math.abs(c.v);
    for (const f of folks) { // 사람은 차에 치이지 않고 놀라서 옆으로 비킴
      const dx = f.pos.x - p.x, dz = f.pos.z - p.z; if (Math.abs(dx) > 14 || Math.abs(dz) > 14 || f.pos.y > 1) continue;
      const along = -dx * s - dz * k, side = dx * k - dz * s, e = side < 0 ? -1 : 1, ahead = along * dir;
      if (fast > 2 && ahead > 0 && ahead < 3.5 + fast * 0.75 && Math.abs(side) < 1.9 && !(f.trail && f.flee > 0 && f.fear < 2)) { startle(f, { x: f.pos.x - k * e + s * dir * 0.3, z: f.pos.z + s * e + k * dir * 0.3 }); f.shoveX *= 1.5; f.shoveZ *= 1.5; out.scared ??= f; }
      if (Math.abs(along) < 2.62 && Math.abs(side) < 1.3) { let ok = false; for (const q of [e, -e]) { const x = p.x + k * 1.32 * q - s * along, z = p.z - s * 1.32 * q - k * along; if (open(x, z)) { f.pos.x = x; f.pos.z = z; ok = true; break; } } if (!ok) { p.x += s * c.v * dt; p.z += k * c.v * dt; c.v = 0; } }
    }
    const yf = floorAt({ x: p.x - s * 1.38, z: p.z - k * 1.38 }), yr = floorAt({ x: p.x + s * 1.38, z: p.z + k * 1.38 }), q = 1 - Math.exp(-13 * dt), push = clamp((c.v - was) / Math.max(dt, 0.004), -14, 9);
    p.y += ((yf + yr) / 2 - p.y) * q; c.tilt += (Math.atan2(yf - yr, 2.76) + push * 0.0028 - c.tilt) * q * 0.7; c.roll += (clamp(c.v * c.v * Math.tan(c.steer) / 2.76, -9, 9) * -0.0042 - c.roll) * q * 0.6;
    const turned = a - c.group.rotation.y; c.group.rotation.set(c.tilt, a, c.roll); c.speed = Math.abs(c.v); c.at2 = (c.at2 || 0) + c.v * dt; for (const w of c.axes) w.rotation.x = -c.at2 / c.r % 6.2832;
    return { ...out, turned };
  }
  function minding(dt, player) { if (player.pos.x > 200) return; // 두고 온 차는 멀리 가서 안 볼 때 제자리로 돌아감
    for (const c of drivers) if (c.own && c.left > 0 && c.group.visible) { c.left += dt; const p = c.group.position, x = p.x - player.pos.x, z = p.z - player.pos.z, d = Math.hypot(x, z); if (c.left > 20 && d > 40 && (x * -Math.sin(player.yaw) + z * -Math.cos(player.yaw)) < 0) giveBack(c); }
  }
  let tick = 0, phase = -1, lastX = 0;
  const spray = Array.from({ length: 700 }, (_, i) => ({ a: Math.random() * 6.28, v: 0.55 + Math.random() * 0.45, t: Math.random(), k: i % 3 }));
  // 공원의 짧게 깎은 잔디. 가까운 곳은 촘촘하게, 먼 곳은 성기게 그림
  const lawns = [];
  function lawn() {
    let s0 = 977; const r = (a = 0, b = 1) => { s0 = (s0 * 16807) % 2147483647; return a + s0 / 2147483647 * (b - a); };
    const mat = houseKit.sway(new THREE.MeshStandardMaterial({ color: 0xffffff, roughness: 0.8, side: THREE.DoubleSide }), 0.35, 0.13), shapes = [houseKit.tuft(r, 26, 0.24, 0.13), houseKit.tuft(r, 22, 0.26, 0.17)];
    const m = new THREE.Matrix4(), q = new THREE.Quaternion(), e = new THREE.Euler(), p = new V3(), s = new V3(), c = new THREE.Color(), x0 = -66.3, z0 = -21.8, SX = 7.5, SZ = 7.27;
    for (let i = 0; i < 4; i++) for (let j = 0; j < 6; j++) for (const shape of shapes) {
      const list = []; for (let k = 0; k < 560; k++) { const x = x0 + (i + r()) * SX, z = z0 + (j + r()) * SZ, f = Math.abs(x + 51); if ((z > -2.5 && z < 6.5) || f < 2.5 || Math.hypot(x + 51, z - 2) < 7.7 || x > -S1 - 0.35) continue; list.push([x, z]); }
      if (!list.length) continue;
      const o = new THREE.InstancedMesh(shape, mat, list.length);
      list.forEach(([x, z], k) => { const dry = Math.sin(x * 0.5 + 1) * Math.cos(z * 0.43) * 0.5 + 0.5, h = r(0.7, 1.25); o.setMatrixAt(k, m.compose(p.set(x, 0.015, z), q.setFromEuler(e.set(0, r(0, 6.28), 0)), s.set(r(0.9, 1.3), h, r(0.9, 1.3)))); o.setColorAt(k, c.setHSL(r(0.245, 0.3) - dry * 0.03, r(0.38, 0.55), r(0.13, 0.21) + dry * 0.03)); });
      o.receiveShadow = true; o.computeBoundingSphere(); G.add(o); lawns.push({ o, all: list.length, x: x0 + (i + 0.5) * SX, z: z0 + (j + 0.5) * SZ });
    }
  }
  function update(dt, time, player, open = () => true) {
    houseKit.wind.time.value = time;
    for (const l of lawns) { const d = Math.hypot(l.x - player.pos.x, l.z - player.pos.z); l.o.visible = d < 44; l.o.count = Math.ceil(l.all * (d < 10 ? 1 : d < 18 ? 0.45 : d < 30 ? 0.22 : 0.1)); }
    if (tick % 60 === 0) setClock();
    tick++; updateCars(dt, player); minding(dt, player);
    for (const f of folks) updateFolk(f, dt, player, time, tick, open);
    if (Math.hypot(player.pos.x + 51, player.pos.z - 2) < 60) { const P = drops.geometry.attributes.position; spray.forEach((s, i) => { s.t = (s.t + dt * 0.95) % 1; const t = s.t, far = s.k ? 1.6 * s.v : 2.6 * s.v, r = 0.05 + t * far, y = s.k ? 1.72 + (2.6 * t - 4.4 * t * t) * 1.0 : 1.72 + (3.6 * t - 5.2 * t * t); P.setXYZ(i, -51 + Math.cos(s.a) * r, Math.max(0.52, y), 2 + Math.sin(s.a) * r); }); P.needsUpdate = true; for (const t of water) t.offset.set(time * 0.03, time * 0.045); }
    // 가까운 가로등 여섯 개만 진짜로 비춤
    const jumped = Math.abs(player.pos.x - lastX) > 60; lastX = player.pos.x; if (jumped) for (const o of lights) { o.off = true; o.l.intensity = o.base = 0; } // 가게를 드나들 때는 등을 바로 바꿈
    if (tick % 12 === 1 || jumped) { const l = lamps.filter((q) => q[4]).map((q) => [q, Math.hypot(q[0] - player.pos.x, q[2] - player.pos.z)]).sort((a, b) => a[1] - b[1]).slice(0, 6).map((q) => q[0]); for (const o of lights) if (o.spot && !l.includes(o.spot)) o.off = true; for (const q of l) if (!lights.some((o) => o.spot === q && !o.off)) { const o = lights.find((v) => !v.spot || (v.off && ((v.base || 0) < 1 || jumped))); if (o) { o.spot = q; o.off = false; o.l.position.set(q[0], q[1] - 0.15, q[2]); o.l.color.setHex(q[6] || 0xffbf7d); } } }
    { const sz = glowDots.geometry.attributes.size; let moved = false; // 거리의 가로등은 낡아서 가끔 깜빡임
      lamps.forEach((q, i) => { if (q[3] !== 2.8) return; const k = window.oldLamp(i, time), was = q.k ?? 1; q.k = k; if (k !== was) { sz.array[q.dot] = 2.8 * (0.25 + 0.75 * k); moved = true; } }); if (moved) sz.needsUpdate = true; }
    for (const o of lights) { const g = o.spot && !o.off ? 26 * (o.spot[5] || 1) : 0; o.base = (o.base || 0) + (g - (o.base || 0)) * (jumped ? 1 : 1 - Math.exp(-6 * dt)); o.l.intensity = o.base * (o.spot ? o.spot.k ?? 1 : 1); }
    const p = Math.floor(time / 6) % 2 ? 2 : Math.floor(time / 1.5) % 4 === 3 ? 1 : 0; if (p !== phase) { phase = p; lightsOn.forEach(([m, on, off], i) => { m.material = i === p ? on : off; }); }
  }
  return { build, update, push, entries, get rooms() { return rooms; }, get view() { return inner.view; }, nearby, hail, startle, carNear, takeCar, leaveCar, tidyCars, drive, floorAt, folks, drivers, doors, LADDER, ROOF, HALF, start: [LADDER.stand, ROOF - 2.3, LADDER.z] };
};
