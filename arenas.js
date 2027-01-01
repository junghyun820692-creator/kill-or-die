// 대전 맵 두 개: 밤의 항구와 밤의 학교. 처음 고를 때 불러옴
// 맵은 가운데에서 30미터까지. 길찾기가 1미터 칸이라 지나다니는 틈은 2.4미터보다 넓게 둠
window.createArenas = async function (THREE, { lobbyKit, houseKit, hospital }) {
  const V3 = THREE.Vector3, photo = await window.cityPhotos(THREE), HK = hospital.kit;
  const builder = (seed) => window.createBuilder(THREE, { lobbyKit, houseKit, photo, seed });
  const skyFor = (G, sky) => { const m = new THREE.Mesh(sky.geometry, sky.material); m.frustumCulled = false; m.renderOrder = -10; m.onBeforeRender = (r, s, c) => m.matrixWorld.setPosition(c.matrixWorld.elements[12], c.matrixWorld.elements[13], c.matrixWorld.elements[14]); G.add(m); };
  const bulbs = (G, list) => { for (const [x, y, z, color, power, far] of list) { const l = new THREE.PointLight(color, power, far, 1.4); l.position.set(x, y, z); G.add(l); } };

  // ==================== 밤의 항구 ====================
  function port({ building, solid, sign, label, edge }) {
    const G = building.group, B = builder(5), { rnd, pick, surface, flat, canvas, picture, FONT, box, add, cyl, face, flatRect, instanced } = B, props = {}, prop = (n, ...at) => (props[n] ??= []).push(at), glows = [];
    const M = {
      ground: surface('asphalt_02', 5, { color: 0x9da0a6 }), quay: surface('concrete_wall_006', 3, { color: 0x9a9a98, polygonOffset: true, polygonOffsetFactor: -0.5, polygonOffsetUnits: -2 }), yellow: flat(0xc78a1c, { roughness: 0.6, metalness: 0.2 }), line: flat(0xc99a2c, { polygonOffset: true, polygonOffsetFactor: -2 }), white: flat(0xb8b6ae, { polygonOffset: true, polygonOffsetFactor: -2 }),
      steel: flat(0x2c3036, { metalness: 0.6, roughness: 0.5 }), hull: flat(0x18202c, { roughness: 0.6 }), red: flat(0x7d1f1a), bridge: flat(0x8f949c), wall: surface('box_profile_metal_sheet', 1.5, { color: 0x8d99a6, metalness: 0.3 }), brick: surface('brick_wall_006', 2.2, { color: 0x8f8a88 }), wood: surface('wooden_planks', 2), rubber: flat(0x131416, { roughness: 0.9 }),
      puddle: flat(0x1b232d, { roughness: 0.05, metalness: 0.15, transparent: true, opacity: 0.66, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -4 }), damp: flat(0x0d0f12, { roughness: 0.35, transparent: true, opacity: 0.38, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -3 }), rope: surface('wooden_planks', 0.6, { color: 0xc9b48c }), warm: lobbyKit.light(0xffc27a, 7), cold: lobbyKit.light(0xdcecff, 7), window: lobbyKit.light(0xffe0a8, 2.2), alarm: lobbyKit.light(0xff2a1c, 6), blue: flat(0x28507c, { roughness: 0.5, metalness: 0.3 }),
    };
    B.into(G, M);

    // ----- 컨테이너 -----
    const L = 6.06, W = 2.44, H = 2.6;
    function skin() { // 옆면 네 가지, 문, 지붕. 색은 컨테이너마다 따로 곱함
      const [c, g] = canvas(2048, 2048), rust = (x, y, w, h, n) => { for (let i = 0; i < n; i++) { const px = x + rnd(0, w), top = rnd() < 0.6, len = rnd(10, 130), py = top ? y + rnd(0, h * 0.5) : y + h - len, q = g.createLinearGradient(0, py, 0, py + len); q.addColorStop(0, `rgba(92,48,24,${rnd(0.12, 0.6)})`); q.addColorStop(1, 'rgba(80,44,24,0)'); g.fillStyle = q; g.fillRect(px, py, rnd(2, 11), len); } for (let i = 0; i < n * 2; i++) { g.fillStyle = `rgba(${pick(['70,38,20', '30,30,32', '225,225,220'])},${rnd(0.08, 0.3)})`; g.fillRect(x + rnd(0, w), y + rnd(0, h), rnd(3, 30), rnd(1, 4)); } };
      g.fillStyle = '#9a9a9a'; g.fillRect(0, 0, 2048, 2048);
      const names = [['달빛해운', 'MOONLIGHT'], ['고래상선', 'WHALE LINE'], ['한별물류', 'HANBYEOL'], ['', '']];
      for (let k = 0; k < 4; k++) {
        const x = (k % 2) * 1024, y = Math.floor(k / 2) * 440; g.save(); g.beginPath(); g.rect(x, y, 1024, 440); g.clip();
        for (let i = 0; i < 26; i++) { g.fillStyle = `rgba(${i % 2 ? 255 : 0},${i % 2 ? 255 : 0},${i % 2 ? 255 : 0},.05)`; g.fillRect(x + i * 40, y, 20, 440); }
        g.fillStyle = '#ffffff'; g.textAlign = 'center'; g.font = `900 128px ${FONT}`; g.fillText(names[k][0], x + 512, y + 235); g.font = `bold 44px ${FONT}`; g.fillText(names[k][1], x + 512, y + 304);
        g.font = `bold 30px ${FONT}`; g.textAlign = 'right'; if (names[k][0]) g.fillText(`JUNI ${417203 + k * 90817} ${k + 2}`, x + 990, y + 56); g.fillStyle = 'rgba(0,0,0,.4)'; g.fillRect(x, y + 418, 1024, 22);
        rust(x, y, 1024, 440, 70); g.restore();
      }
      { const x = 0, y = 880; g.fillStyle = '#929292'; g.fillRect(x, y, 1024, 1090); g.strokeStyle = 'rgba(0,0,0,.45)'; g.lineWidth = 8; g.strokeRect(x + 30, y + 30, 470, 1030); g.strokeRect(x + 524, y + 30, 470, 1030); g.fillStyle = 'rgba(0,0,0,.12)'; for (let i = 0; i < 6; i++) g.fillRect(x + 36, y + 80 + i * 170, 952, 40); g.fillStyle = '#fff'; g.textAlign = 'left'; g.font = `bold 40px ${FONT}`; ['JUNI 417203 2', '45G1', '최대 30,480 KG', '빈 무게 3,870 KG'].forEach((t, i) => g.fillText(t, x + 570, y + 160 + i * 64)); rust(x, y, 1024, 1090, 60); }
      { const x = 1024, y = 880; g.fillStyle = '#868686'; g.fillRect(x, y, 1024, 700); rust(x, y, 1024, 700, 120); }
      return new THREE.MeshStandardMaterial({ map: picture(c), roughness: 0.55, metalness: 0.25, side: THREE.DoubleSide });
    }
    const skinMat = skin();
    function shell(kind, open) { // kind: 옆면 그림 번호
      const pos = [], uv = [], q = (a, b, c, d, r) => { const [u0, v0, u1, v1] = r; for (const [p, s, t] of [[a, u0, v0], [b, u1, v0], [c, u1, v1], [a, u0, v0], [c, u1, v1], [d, u0, v1]]) { pos.push(...p); uv.push(s, t); } };
      const R = (x, y, w, h) => [x / 2048, 1 - (y + h) / 2048, (x + w) / 2048, 1 - y / 2048], S = R((kind % 2) * 1024, Math.floor(kind / 2) * 440, 1024, 440), D = R(0, 880, 1024, 1090), T = R(1024, 880, 1024, 700), Z = R(1100, 900, 60, 60), hx = L / 2, hz = W / 2, n = 24, a = -hx + 0.14, step = (L - 0.28) / n;
      for (const s of [1, -1]) for (let i = 0; i < n; i++) { // 물결 모양 철판
        const x0 = a + i * step, e = [0, 0.32, 0.5, 0.82, 1].map((t) => x0 + t * step), dep = [0, 0, 0.055, 0.055, 0];
        for (let k = 0; k < 4; k++) { const A = [e[k] * s, 0.14, (hz - 0.03 - dep[k]) * s], C = [e[k + 1] * s, 0.14, (hz - 0.03 - dep[k + 1]) * s], u = (v) => S[0] + (S[2] - S[0]) * (v + hx) / L; q(A, C, [C[0], H - 0.12, C[2]], [A[0], H - 0.12, A[2]], [u(e[k]), S[1], u(e[k + 1]), S[3]]); }
      }
      const bar = (x0, x1, y0, y1, z0, z1) => { for (const [A, b, c, d] of [[[x0, y0, z1], [x1, y0, z1], [x1, y1, z1], [x0, y1, z1]], [[x1, y0, z0], [x0, y0, z0], [x0, y1, z0], [x1, y1, z0]], [[x1, y0, z1], [x1, y0, z0], [x1, y1, z0], [x1, y1, z1]], [[x0, y0, z0], [x0, y0, z1], [x0, y1, z1], [x0, y1, z0]], [[x0, y1, z1], [x1, y1, z1], [x1, y1, z0], [x0, y1, z0]], [[x0, y0, z0], [x1, y0, z0], [x1, y0, z1], [x0, y0, z1]]]) q(A, b, c, d, Z); };
      for (const s of [-1, 1]) { const z = [s * hz, s * (hz - 0.1)].sort((m, o) => m - o); bar(-hx, hx, 0, 0.15, ...z); bar(-hx, hx, H - 0.13, H, ...z); for (const e of [-1, 1]) { const x = [e * hx, e * (hx - 0.15)].sort((m, o) => m - o); bar(...x, 0, H, ...z); } }
      for (const e of [-1, 1]) { const x = [e * hx, e * (hx - 0.1)].sort((m, o) => m - o); bar(...x, H - 0.13, H, -hz, hz); if (!open) bar(...x, 0, 0.13, -hz, hz); }
      q([-hx, H - 0.03, hz], [hx, H - 0.03, hz], [hx, H - 0.03, -hz], [-hx, H - 0.03, -hz], T); q([-hx, open ? 0.03 : 0.12, hz], [hx, open ? 0.03 : 0.12, hz], [hx, open ? 0.03 : 0.12, -hz], [-hx, open ? 0.03 : 0.12, -hz], open ? T : Z);
      for (const e of [1, -1]) if (!open) { q([e * (hx - 0.05), 0.1, e * hz], [e * (hx - 0.05), 0.1, -e * hz], [e * (hx - 0.05), H - 0.1, -e * hz], [e * (hx - 0.05), H - 0.1, e * hz], D); if (e > 0) for (const z of [-0.85, -0.35, 0.35, 0.85]) bar(hx - 0.04, hx + 0.01, 0.12, H - 0.12, z - 0.025, z + 0.025); }
        else for (const s of [-1, 1]) { // 활짝 열린 문: 옆면에 붙어 있음
          const z = s * (hz + 0.05), x1 = e * hx, x0 = e * (hx - 1.18); const f = (e * s > 0 ? [[x0, 0.12, z], [x1, 0.12, z], [x1, H - 0.12, z], [x0, H - 0.12, z]] : [[x1, 0.12, z], [x0, 0.12, z], [x0, H - 0.12, z], [x1, H - 0.12, z]]); q(...f, [D[0], D[1], (D[0] + D[2]) / 2, D[3]]); }
      const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2)); g.computeVertexNormals(); return g;
    }
    const COLORS = [0xb03a2a, 0x2c5f94, 0x3b7a4c, 0xc98a2a, 0xb9b7ac, 0x6e2f3a, 0x2e7f86, 0x8a8f94], stacks = {}, tint = new THREE.Color();
    let turn = 0;
    const put = (x, y, z, along, open) => { const kind = open ? 3 : turn * 7 % 4; // 열린 것은 안에서도 보이니 글자가 없는 옆면을 씀
      (stacks[kind + (open ? 'o' : '')] ??= []).push([x, y, z, along ? Math.PI / 2 : 0, 1, COLORS[(turn * 3 + Math.floor(turn / 7)) % 8]]); turn++; };
    function container(x, z, along, high = 1, open = false) {
      const w = along ? W : L, d = along ? L : W;
      if (open) { for (const s of [-1, 1]) along ? solid(x + s * (W / 2 - 0.05), z, 0.16, H, L) : solid(x, z + s * (W / 2 - 0.05), L, H, 0.16); solid(x, z, w, H * high, d, H - 0.14); } else solid(x, z, w, H * high, d);
      for (let k = 0; k < high; k++) put(x + (k ? rnd(-0.06, 0.06) : 0), k * H, z + (k ? rnd(-0.06, 0.06) : 0), along, open && !k);
    }
    // 가운데를 두고 서로 마주 보게 놓음. 어느 쪽에서 시작해도 똑같음
    const HALFSET = [[-9.6, 4.6, 1, 1], [8.6, 6.4, 0, 2], [-19, 3.2, 0, 2], [-2.6, 11.2, 0, 1, true], [4.6, 17.2, 1, 2], [-13.6, 12.6, 1, 2], [15.8, 14.6, 1, 1], [-22.6, 13.4, 0, 1], [-7.4, 20.6, 0, 2], [11.8, 23.6, 0, 1], [23.4, 21.6, 1, 2], [-19.2, 22.6, 0, 1, true], [21.4, 6.6, 1, 2, true]];
    container(0, 0, 0, 2, true);
    for (const [x, z, a, h, o] of HALFSET) for (const s of [1, -1]) container(x * s, z * s, a, h, o);
    // 둘레: 높이 쌓은 컨테이너가 벽이 됨
    for (const s of [-1, 1]) for (let i = 0; i < 9; i++) { const high = 2 + (i * 7 + (s > 0 ? 3 : 0)) % 3; for (let k = 0; k < high; k++) put(s * 31.35, k * H, -26 + i * 6.45, 1); if (i % 2) for (let k = 0; k < high + 1; k++) put(s * 34.2, k * H, -26 + i * 6.45, 1); }
    edge(3);

    // ----- 바닥과 바다 -----
    flatRect('ground', -70, 70, -33.5, 70, 0); box('quay', 0, -1.6, -33.6, 140, 3.2, 0.6);
    for (const [x0, x1, z0, z1] of [[-29, 29, -29.6, -29.3]]) for (let x = x0; x < x1; x += 1.2) face('line', [[x, 0.012, z1], [x + 0.7, 0.012, z1], [x + 0.9, 0.012, z0], [x + 0.2, 0.012, z0]]);
    for (const z of [-15.2, 15.2]) for (let x = -28; x < 28; x += 4) face('white', [[x, 0.011, z + 0.07], [x + 2.2, 0.011, z + 0.07], [x + 2.2, 0.011, z - 0.07], [x, 0.011, z - 0.07]]);
    { // 물결
      const [c, g] = canvas(128, 128), d = g.createImageData(128, 128), h = (x, y) => { let s = 0; for (let k = 1; k < 6; k++) s += Math.sin((x * k + y * (6 - k)) / 128 * 6.283 + k * 2) / k + Math.sin((x * (5 - k) - y * k) / 128 * 12.566 + k) / 5; return s; };
      for (let y = 0; y < 128; y++) for (let x = 0; x < 128; x++) { const i = (y * 128 + x) * 4; d.data[i] = 128 + (h(x + 1, y) - h(x - 1, y)) * 130; d.data[i + 1] = 128 + (h(x, y + 1) - h(x, y - 1)) * 130; d.data[i + 2] = 225; d.data[i + 3] = 255; } g.putImageData(d, 0, 0);
      const t = picture(c, false); t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(60, 34); building.wave = t;
      const sea = new THREE.Mesh(new THREE.PlaneGeometry(300, 170).rotateX(-Math.PI / 2), new THREE.MeshStandardMaterial({ color: 0x0b1a26, roughness: 0.18, metalness: 0.35, normalMap: t, normalScale: new THREE.Vector2(0.5, 0.5) })); sea.position.set(0, -2.4, -118); G.add(sea);
    }
    for (let x = -27; x <= 27; x += 9) { add('steel', cyl(0.2, 0.26, 0.5, 14), x, 0.25, -30.9); add('steel', cyl(0.34, 0.24, 0.16, 14), x, 0.56, -30.9); }
    for (let x = -30; x <= 30; x += 2.5) box('steel', x, 0.55, -30.15, 0.06, 1.1, 0.06); for (const y of [0.55, 1.08]) box('steel', 0, y, -30.15, 60, 0.05, 0.05);

    // ----- 배 -----
    {
      const z = -47; box('hull', 0, 0.8, z, 92, 7, 17); box('red', 0, -2.4, z, 92.2, 1.2, 17.2); box('white', 0, 4.4, z + 8.52, 92, 0.24, 0.05); box('steel', 0, 5.0, z + 8.4, 92, 0.05, 0.05);
      face('hull', [[46, -3, z + 8.5], [57, -3, z], [61, 5.6, z], [46, 4.3, z + 8.5]]); face('hull', [[57, -3, z], [46, -3, z - 8.5], [46, 4.3, z - 8.5], [61, 5.6, z]]);
      for (let i = 0; i < 11; i++) for (let r = 0; r < 3; r++) { const high = 2 + (i * 5 + r * 3) % 4; for (let k = 0; k < high; k++) put(-23 + i * 6.3, 4.3 + k * H, z + 5.6 - r * 2.7, 0); }
      box('bridge', -36, 10.3, z, 9, 12, 14); box('bridge', -36, 17.4, z, 7, 2.6, 17); for (let k = 0; k < 4; k++) for (let i = 0; i < 6; i++) if ((k * 3 + i * 5) % 4) face('window', [[-31.46, 6.2 + k * 2.6, z + 5.6 - i * 2.1], [-31.46, 6.2 + k * 2.6, z + 4.4 - i * 2.1], [-31.46, 7.2 + k * 2.6, z + 4.4 - i * 2.1], [-31.46, 7.2 + k * 2.6, z + 5.6 - i * 2.1]]);
      for (let k = 0; k < 4; k++) for (let i = 0; i < 4; i++) if ((k + i) % 3) face('window', [[-39.4 + i * 2.1, 6.2 + k * 2.6, z + 7.04], [-38.2 + i * 2.1, 6.2 + k * 2.6, z + 7.04], [-38.2 + i * 2.1, 7.2 + k * 2.6, z + 7.04], [-39.4 + i * 2.1, 7.2 + k * 2.6, z + 7.04]]);
      face('cold', [[-39.3, 17, z + 8.54], [-32.7, 17, z + 8.54], [-32.7, 18.2, z + 8.54], [-39.3, 18.2, z + 8.54]]); add('red', cyl(1, 1.1, 5, 16), -38, 20, z - 4); glows.push([-36, 19.6, z + 8, 5]);
    }
    // ----- 크레인: 두 다리는 맵 안에서 숨을 곳이 됨 -----
    {
      const X = 9, z0 = -26.6, z1 = -35.5;
      for (const x of [-X, X]) { for (const z of [z0, z1]) { box('yellow', x, 11, z, 1.1, 22, 1.1); box('steel', x, 0.5, z, 1.5, 1, 1.9); } solid(x, z0, 1.5, 22, 1.9); box('yellow', x, 8, (z0 + z1) / 2, 0.7, 0.8, 9); box('yellow', x, 20, (z0 + z1) / 2, 0.7, 0.8, 9); }
      for (const z of [z0, z1]) { box('yellow', 0, 21.6, z, X * 2 + 1.2, 1.2, 1.1); box('yellow', 0, 9.4, z, X * 2, 0.7, 0.6); }
      for (const x of [-1.6, 1.6]) box('yellow', x, 23, -42, 0.8, 1.4, 66); for (let z = -72; z < -10; z += 4) box('yellow', 0, 23.4, z, 3.4, 0.25, 0.25); for (const x of [-1.8, 1.8]) box('yellow', x, 29, z1, 0.6, 12, 0.6); box('yellow', 0, 34.6, z1, 4.2, 0.7, 0.7);
      const stay = (x, y0, za, y1, zb) => { const d = Math.hypot(y1 - y0, zb - za), g = cyl(0.07, 0.07, d, 6); add('steel', g, x, (y0 + y1) / 2, (za + zb) / 2, 0, 1, Math.atan2(zb - za, y1 - y0)); };
      for (const x of [-1.6, 1.6]) { stay(x, 34.6, z1, 23.6, -72); stay(x, 34.6, z1, 23.6, -11); stay(x, 34.6, z1, 23.6, -54); }
      box('steel', 2.6, 20.4, -30, 2, 2.2, 2.4); face('cold', [[1.7, 19.7, -28.78], [3.5, 19.7, -28.78], [3.5, 21.2, -28.78], [1.7, 21.2, -28.78]]);
      put(0, 13.4, -30, 0); for (const x of [-2.6, 2.6]) for (const z of [-31, -29]) box('steel', x * 0.6, 19.4, z, 0.05, 6.8, 0.05); box('steel', 0, 16.2, -30, 6, 0.4, 2.3);
      for (const [x, y, z] of [[0, 24.2, -74], [0, 24.2, -10], [0, 35.4, z1]]) { add('alarm', new THREE.SphereGeometry(0.2, 10, 8), x, y, z); glows.push([x, y, z, 1.6]); }
      for (const x of [-7.6, 7.6]) { box('cold', x, 20.7, z0 + 0.7, 1.6, 0.2, 0.7); glows.push([x, 20.6, z0 + 0.9, 5]); }
    }
    // ----- 남쪽 창고 -----
    {
      box('wall', 0, 4.6, 34, 64, 9.2, 7.4); box('steel', 0, 9.3, 34, 64.6, 0.3, 8); box('quay', 0, 0.5, 30.24, 64, 1, 0.14);
      for (const x of [-22, -11, 0, 11, 22]) { for (const e of [-1.62, 1.62]) prop('shutter', x + (e > 0 ? 1.62 : -1.62), 0, 30.1, Math.PI, 1.5); prop('shutter', x, 0, 30.1, Math.PI, 1.5); box('warm', x, 4.6, 30.0, 0.7, 0.14, 0.34); glows.push([x, 4.45, 29.7, 2.4]); sign(x, 5.7, 30.2, 2.4, 1.1, Math.PI, label([[`${(x + 22) / 11 + 1}번 창고`, 84]], '#1d2b3a', '#ffd98a'), 0.7); }
    }
    // ----- 작은 엄폐물 -----
    const drum = [], drumAt = [[-5.6, 7.6], [-5, 8.2], [12.8, 10.2], [-16.6, 18.6], [-15.9, 18.2], [26.6, 13], [1.2, 24.6], [1.9, 25.1], [-26.6, 7.8]];
    for (const [x, z] of drumAt) for (const s of [1, -1]) { drum.push([x * s, 0, z * s, rnd(0, 6)]); solid(x * s, z * s, 0.56, 0.9, 0.56); }
    { const pts = [[0, 0], [0.29, 0], [0.29, 0.02], [0.275, 0.04], [0.275, 0.28], [0.292, 0.3], [0.275, 0.32], [0.275, 0.58], [0.292, 0.6], [0.275, 0.62], [0.275, 0.86], [0.29, 0.88], [0.29, 0.9], [0.25, 0.9], [0.25, 0.875], [0, 0.875]].map(([a, b]) => new THREE.Vector2(a, b)); const m = instanced(new THREE.LatheGeometry(pts, 24), flat(0xffffff, { roughness: 0.55, metalness: 0.35 }), drum); drum.forEach((d, i) => m.setColorAt(i, tint.setHex([0x24507e, 0x9c4a1c, 0x2f6a3c][Math.floor(i / 2) % 3]))); }
    for (const [x, z, t, hi] of [[4.4, 9.6, 0.2, 2], [-8.4, 15.6, 1.4, 1], [18.8, 19.4, 0.5, 2], [-26.4, 18.6, 0.1, 2], [10.2, 12.4, 0.9, 1]]) for (const s of [1, -1]) { // 나무 상자 더미
      const n = 1.15, a = t + (s < 0 ? Math.PI : 0); for (let k = 0; k < hi; k++) { const w = k ? 0.86 : n, y = k ? n + 0.43 : n / 2, cx = x * s, cz = z * s; box('wood', cx, y, cz, w, w, w, a + k * 0.3); for (const e of [-1, 1]) { const c = Math.cos(a + k * 0.3), q = Math.sin(a + k * 0.3); for (const f of [-1, 1]) box('wood', cx + c * e * (w / 2 - 0.05) + q * f * w / 2, y, cz - q * e * (w / 2 - 0.05) + c * f * w / 2, 0.11, w + 0.02, 0.05, a + k * 0.3); } } solid(x * s, z * s, 1.3, hi > 1 ? n + 0.86 : n, 1.3); }
    for (const [x, z, t] of [[-1.2, 5.4, 0], [14.6, 3.4, Math.PI / 2], [-24.6, 0.4, Math.PI / 2], [9, 18.4, 0], [-12.6, 26, 0], [27, 2.4, 0]]) for (const s of [1, -1]) { prop('barrier', x * s, 0, z * s, t, 1.25); solid(x * s, z * s, t ? 0.8 : 1.95, 1.02, t ? 1.95 : 0.8); }
    // 지게차
    for (const s of [1, -1]) { const x = 18.6 * s, z = 25.6 * s, a = s > 0 ? 0 : Math.PI, at = (dx, dz) => [x + dx * s, z + dz * s], b = (m, dx, y, dz, w, h, d) => { const [p, q] = at(dx, dz); box(m, p, y, q, w, h, d, a); }; b('yellow', 0, 0.72, 0.2, 1.15, 0.75, 1.9); b('steel', 0, 1.18, 0.75, 1.1, 0.5, 0.75); for (const e of [-0.5, 0.5]) { b('steel', e, 1.7, 0.95, 0.07, 1.3, 0.07); b('steel', e, 1.7, -0.45, 0.07, 1.3, 0.07); b('steel', e * 0.7, 1.35, -0.95, 0.09, 2.5, 0.14); b('steel', e * 0.7, 0.12, -1.6, 0.12, 0.05, 1.2); for (const dz of [-0.45, 0.85]) { const [p, q] = at(e * 1.1, dz); add('rubber', cyl(0.3, 0.3, 0.22, 18).rotateZ(Math.PI / 2), p, 0.3, q); } } b('steel', 0, 2.36, 0.25, 1.1, 0.06, 1.5); b('rubber', 0, 1.05, 0.35, 0.5, 0.12, 0.5); solid(x, z, 1.25, 2.1, 2.3); }

    // 물웅덩이, 짐받침, 밧줄 더미
    for (const [x, z, r, k] of [[-5.4, 3, 1.5, 0.5], [13.4, 8.6, 1.9, 0.6], [-17.6, 8.4, 1.6, 0.8], [0.8, 14.4, 2, 0.45], [-24.6, 25, 1.4, 0.7], [20.4, 11.2, 1.7, 0.5]]) for (const s of [1, -1]) for (const [mat, wide, y] of [['damp', 1.16, 0.013], ['puddle', 1, 0.016]]) { const n = 56, p = (i) => { const a = i / n * Math.PI * 2, q = r * wide * (1 + 0.16 * Math.sin(a * 3 + x) + 0.1 * Math.sin(a * 5 + z)); return [x * s + Math.cos(a) * q, y, z * s - Math.sin(a) * q * k]; }; for (let i = 0; i < n; i += 2) face(mat, [[x * s, y, z * s], p(i), p(i + 1), p(i + 2)]); }
    for (const [x, z, t, n] of [[16.4, 26.6, 0.1, 4], [-10.4, 9.4, 0.4, 2], [27.2, 16.6, 0, 3]]) for (const s of [1, -1]) { for (let i = 0; i < n; i++) { const y = i * 0.15, a = t + i * 0.05, c = Math.cos(a), q = Math.sin(a); for (let k = -2; k <= 2; k++) box('wood', x * s + c * k * 0.25, y + 0.135, z * s - q * k * 0.25, 0.19, 0.025, 1.1, a); for (const e of [-0.48, 0, 0.48]) box('wood', x * s + q * e, y + 0.06, z * s + c * e, 1.2, 0.12, 0.1, a); } solid(x * s, z * s, 1.25, n * 0.15, 1.2); }
    for (const x of [-22.6, -13.4, 4.6, 22.4]) for (let i = 0; i < 4; i++) add('rope', new THREE.TorusGeometry(0.42 - i * 0.03, 0.05, 8, 26).rotateX(Math.PI / 2), x, 0.05 + i * 0.085, -29.1);

    // ----- 불빛 -----
    const poles = [[-15.6, 7.6], [15.6, -7.6], [2.2, 21.4], [-2.2, -21.4], [27.4, 9.6], [-27.4, -9.6]];
    for (const [x, z] of poles) { const e = -Math.sign(x); add('steel', cyl(0.07, 0.13, 6.4, 10), x, 3.2, z); add('quay', cyl(0.3, 0.36, 0.5, 12), x, 0.25, z); box('steel', x + e * 0.7, 6.36, z, 1.6, 0.09, 0.09); box('steel', x + e * 1.4, 6.34, z, 0.8, 0.12, 0.36); box('warm', x + e * 1.4, 6.27, z, 0.66, 0.05, 0.28); solid(x, z, 0.5, 6.4, 0.5); glows.push([x + e * 1.4, 6.15, z, 4]); }
    bulbs(G, [...poles.map(([x, z]) => [x - Math.sign(x) * 1.4, 5.7, z, 0xffb060, 62, 24]), [0, 11, -20, 0xcfe4ff, 80, 34]]);
    for (const [k, l] of Object.entries(stacks)) { const m = instanced(shell(+k[0], k.length > 1), skinMat, l); l.forEach((q, i) => m.setColorAt(i, tint.setHex(q[5]).multiplyScalar(1.6))); }
    // 받침 위에 올린 큰 쇠관. 밑으로 미끄러지거나 앉아서 지나감
    for (const [x, z] of [[-8.5, -2], [8.5, 2]]) {
      const tube = cyl(0.45, 0.45, 5.6, 28).rotateZ(Math.PI / 2); add('red', tube, x, 1.71, z); solid(x, z, 5.6, 2.16, 0.86, 1.25, { low: true });
      for (const e of [-2.72, 2.72]) { add('steel', cyl(0.54, 0.54, 0.12, 28).rotateZ(Math.PI / 2), x + e, 1.71, z); add('red', cyl(0.42, 0.42, 0.17, 28).rotateZ(Math.PI / 2), x + e, 1.71, z); add('hull', cyl(0.37, 0.37, 0.18, 28).rotateZ(Math.PI / 2), x + e, 1.71, z); for (let k = 0; k < 8; k++) add('white', cyl(0.022, 0.022, 0.15, 6).rotateZ(Math.PI / 2), x + e, 1.71 + Math.sin(k * 0.785) * 0.485, z + Math.cos(k * 0.785) * 0.485); } for (const e of [-0.9, 0.9]) add('yellow', cyl(0.458, 0.458, 0.16, 28).rotateZ(Math.PI / 2), x + e, 1.71, z);
      for (const e of [-2.05, 2.05]) { box('quay', x + e, 0.3, z, 0.8, 0.6, 1.3); box('quay', x + e, 0.9, z, 0.62, 0.7, 0.96); for (const s of [-1, 1]) box('wood', x + e, 1.36, z + s * 0.4, 0.62, 0.3, 0.2); solid(x + e, z, 0.8, 1.3, 1.3); }
    }
    { // 올라갈 곳: 컨테이너 사다리, 컨테이너 사이의 쇠다리, 크레인 정비 발판과 창고 벽 난간 (양쪽이 똑같음)
      const C = window.createClimbs(THREE, { building, solid }), { ladder, deck, brace, mats: Q } = C, flip = (d) => ({ n: 's', s: 'n', e: 'w', w: 'e' })[d];
      const both = (f) => { f((x) => x, (d) => d, (a, b) => [a, b]); f((x) => -x, flip, (a, b) => [-b, -a]); };
      both((k, d, r) => {
        ladder(k(10.4), k(7.64), d('n'), 5.2, { mat: Q.yellow }); ladder(k(-10.84), k(4.6), d('e'), 2.6, { mat: Q.steel }); ladder(k(5.84), k(15.4), d('w'), 5.2, { mat: Q.yellow }); ladder(k(-22.6), k(14.64), d('n'), 2.6, { mat: Q.steel }); ladder(k(14.56), k(14.6), d('e'), 2.6, { mat: Q.steel });
        for (const [x, z, t, hi] of [[-28.1, 22.4, 0.1, 2], [0.2, 27.4, 0.3, 1], [-1.2, 27, 0.05, 2], [-21.4, 27.6, 0.2, 1]]) { for (let n = 0; n < hi; n++) { const w = n ? 0.95 : 1.2, y = n ? 1.675 : 0.6; box('wood', k(x), y, k(z), w, w, w, t + n * 0.3); for (const e of [-1, 1]) box('steel', k(x), y + e * w * 0.3, k(z), w + 0.03, 0.05, w + 0.03, t + n * 0.3); } solid(k(x), k(z), 1.3, hi > 1 ? 2.15 : 1.2, 1.3); } // 비어 있던 부두 구석의 나무 상자
        deck(...r(-4.75, 3.7), ...r(19.42, 20.24), 5.24, { open: [['e'], ['w']] }); for (const x of [-2.6, 1.6]) for (const z of [19.5, 20.16]) brace(Q.steel, [k(x), 4.3, k(z)], [k(x < 0 ? -4.4 : 3.4), 5.12, k(z)], 0.03);
      });
      deck(-8.5, 8.5, -27.3, -25.9, 5, { mat: Q.yellow, open: [['s', 5.55, 6.45], ['s', -6.45, -5.55]] }); for (const x of [-8.3, -2.8, 2.8, 8.3]) for (const z of [-27.2, -26]) C.rod(Q.yellow, [x, 4.95, z], [x, 9.1, -26.6], 0.045); for (const x of [-6, 6]) ladder(x, -25.9, 'n', 5, { mat: Q.yellow });
      deck(-8.5, 8.5, 28.2, 30, 5, { mat: Q.steel, open: [['n', 5.55, 6.45], ['n', -6.45, -5.55], ['s']] }); for (const x of [-8.2, -4.2, 0, 4.2, 8.2]) { brace(Q.steel, [x, 3.6, 30.25], [x, 4.86, 28.3], 0.045); C.box(Q.steel, x, 4.8, 29.2, 0.08, 0.12, 2); } for (const x of [-6, 6]) ladder(x, 28.2, 's', 5, { mat: Q.steel });
      C.finish();
    }
    B.flush(['ground', 'damp', 'puddle', 'line', 'white', 'window', 'cold', 'alarm', 'hull']); lobbyKit.place(G, props); G.add(B.glow(glows));

    // ----- 밤하늘과 건너편 도시 불빛 -----
    const sky = new THREE.Mesh(new THREE.SphereGeometry(150, 32, 24), new THREE.ShaderMaterial({ side: THREE.BackSide, depthWrite: false, fog: false, vertexShader: 'varying vec3 d; void main() { d = position; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }', fragmentShader: `varying vec3 d;
      float h(vec2 p) { return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453); } float n(vec2 p) { vec2 i = floor(p), f = fract(p); f = f * f * (3.0 - 2.0 * f); return mix(mix(h(i), h(i + vec2(1, 0)), f.x), mix(h(i + vec2(0, 1)), h(i + 1.0), f.x), f.y); }
      void main() { vec3 v = normalize(d); float y = max(v.y, 0.0), a = atan(v.x, v.z); vec3 c = mix(vec3(0.05, 0.075, 0.11), vec3(0.006, 0.014, 0.034), pow(y, 0.45));
        c += vec3(0.12, 0.065, 0.025) * exp(-y * 9.0); vec2 q = v.xz / (y + 0.22) * 2.2; float cl = n(q) * 0.5 + n(q * 2.1) * 0.3 + n(q * 4.3) * 0.2; c = mix(c, vec3(0.05, 0.055, 0.07) + vec3(0.04, 0.02, 0.0) * (1.0 - y), smoothstep(0.5, 0.85, cl) * 0.7);
        c *= 0.6; vec2 g = vec2(a * 60.0, v.y * 90.0), id = floor(g); float s = step(0.985, h(id)); c += vec3(0.75, 0.82, 1.0) * s * smoothstep(0.28, 0.0, length(fract(g) - 0.5)) * smoothstep(0.08, 0.3, y) * (1.0 - smoothstep(0.45, 0.6, cl)) * h(id + 3.0);
        vec3 m = normalize(vec3(-0.5, 0.42, -0.75)); float md = dot(v, m); c += vec3(0.85, 0.9, 1.0) * smoothstep(0.9990, 0.9993, md) * (0.75 + 0.25 * n(v.xy * 60.0)) + vec3(0.1, 0.13, 0.19) * pow(max(md, 0.0), 90.0);
        float col = floor(a * 95.0), top = 0.012 + 0.055 * h(vec2(col, 1.0)) * step(0.35, h(vec2(floor(a * 14.0), 5.0))); if (v.y < top && v.y > -0.03) { c = vec3(0.012, 0.016, 0.024); vec2 w = vec2(a * 380.0, v.y * 420.0); c += mix(vec3(1.0, 0.72, 0.36), vec3(0.8, 0.9, 1.0), h(floor(w) + 9.0)) * step(0.7, h(floor(w))) * step(0.25, fract(w.x)) * step(0.35, fract(w.y)) * 0.5; }
        gl_FragColor = vec4(c, 1.0); #include <colorspace_fragment>
      }`.replace(' #include <colorspace_fragment>', '\n#include <colorspace_fragment>') })); skyFor(G, sky);
    building.update = (dt, time) => { building.wave.offset.set(time * 0.012, time * 0.02); };
  }

  // ==================== 밤의 학교 ====================
  // 북쪽(-z)은 1층에 들어갈 수 있는 학교 건물, 남쪽은 운동장
  function school({ building, solid, sign, label, edge }) {
    const G = building.group, B = builder(9), { rnd, pick, surface, flat, canvas, picture, FONT, box, add, cyl, face, flatRect, instanced, windowArt, wear, scaleUV } = B, props = {}, ward = {}, prop = (n, ...at) => (props[n] ??= []).push(at), hprop = (n, ...at) => (ward[n] ??= []).push(at), glows = [], trees = [];
    const M = {
      puddle: flat(0x1b1f24, { roughness: 0.12, metalness: 0, envMapIntensity: 0.4, transparent: true, opacity: 0.68, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -4 }), damp: flat(0x140d07, { roughness: 0.4, transparent: true, opacity: 0.34, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -3 }),
      dirt: surface('coast_sand_01', 3, { color: 0xa8957c }), brick: surface('brick_wall_006', 2.2, { color: 0x9a8c86 }), cream: surface('clay_plaster', 3.5, { color: 0xc9b98f }), trim: surface('concrete_wall_006', 2, { color: 0xd6d4cc, polygonOffset: true, polygonOffsetFactor: -0.5, polygonOffsetUnits: -2 }), concrete: surface('concrete_wall_006', 3, { color: 0xb4b4b0 }),
      upper: surface('clay_plaster', 3.5, { color: 0xd8d2bd }), lower: surface('clay_plaster', 3.5, { color: 0x7fa596 }), ceiling: surface('clay_plaster', 3, { color: 0xd4d4cc }), wood: houseKit.surface('old_wood_floor', 2.4, { color: 0xd9bd9a, roughness: 0.7 }), tile: HK.surface('floor_tiles_06', 2.4, { color: 0xc3c8c2 }), plank: surface('wooden_planks', 2, { color: 0xd8b98f }),
      win: windowArt(), glass: new THREE.MeshStandardMaterial({ color: 0x9fb8c8, transparent: true, opacity: 0.16, roughness: 0.05, metalness: 0.4, depthWrite: false, side: THREE.DoubleSide }), frame: flat(0xb9bdbd, { metalness: 0.4, roughness: 0.5 }), steel: flat(0x2f3439, { metalness: 0.6, roughness: 0.5 }), pipe: flat(0xc4c8ca, { metalness: 0.5, roughness: 0.4 }),
      red: flat(0xc03a2c, { roughness: 0.55, ...wear('paint') }), blue: flat(0x3069b0, { roughness: 0.55, ...wear('paint') }), yellow: flat(0xe0ac2a, { roughness: 0.55, ...wear('paint') }), redMat: flat(0xb23a2e, { roughness: 0.7, ...wear('vinyl') }), blueTent: flat(0x3069b0, { ...wear('canvas'), roughness: 0.85, side: THREE.DoubleSide }), redTent: flat(0xc03a2c, { ...wear('canvas'), roughness: 0.85, side: THREE.DoubleSide }), whiteTent: flat(0xd8d8d0, { ...wear('canvas'), roughness: 0.85, side: THREE.DoubleSide }), line: flat(0xbdb9ae, { roughness: 0.95, transparent: true, opacity: 0.75, polygonOffset: true, polygonOffsetFactor: -2 }), cloth: flat(0x34644c, { roughness: 0.9, ...wear('canvas') }), tube: lobbyKit.light(0xeaf4ff, 5), warm: lobbyKit.light(0xffd9a0, 6), bark: houseKit.surface('bark_brown_02', 1), road: surface('asphalt_02', 5), black: flat(0x101214, { roughness: 0.62 }), bus: flat(0xe0a322, { roughness: 0.45, metalness: 0.15, ...wear('paint') }), mat: flat(0x3568a8, { roughness: 0.7, ...wear('vinyl') }), curtain: flat(0xb39a63, { roughness: 0.95 }), leafy: flat(0x2c4a26, { roughness: 1 }), white: flat(0xe0e0d8, { roughness: 0.55, ...wear('paint') }), exit: lobbyKit.light(0x36e07a, 1.6), rubber: flat(0x1b1c1e, { roughness: 0.95 }), art: null, board: null, locker: null, book: null,
    };
    // 그림: 칠판, 게시판, 사물함, 책
    { const [c, g] = canvas(1024, 1024); // 위: 칠판 셋, 가운데: 게시판, 아래: 사물함과 책
      const chalk = (x, lines, extra) => { g.fillStyle = '#1f4034'; g.fillRect(x, 0, 512, 256); for (let i = 0; i < 40; i++) { g.fillStyle = `rgba(220,235,225,${rnd(0.01, 0.05)})`; g.fillRect(x + rnd(0, 400), rnd(0, 240), rnd(40, 160), rnd(4, 22)); } g.fillStyle = 'rgba(240,245,238,.88)'; g.textAlign = 'left'; lines.forEach(([t, s, px, py]) => { g.font = `${s}px ${FONT}`; g.fillText(t, x + px, py); }); extra?.(x); };
      chalk(0, [['12월 26일 토요일', 24, 20, 38], ['오늘 배울 것', 34, 24, 96], ['1. 분수의 덧셈', 28, 40, 142], ['2. 도형의 넓이', 28, 40, 182], ['오늘 당번: 준이', 22, 330, 236]], (x) => { g.strokeStyle = 'rgba(255,220,120,.9)'; g.lineWidth = 3; g.beginPath(); g.moveTo(x + 320, 170); g.lineTo(x + 390, 70); g.lineTo(x + 470, 170); g.closePath(); g.stroke(); });
      chalk(512, [['과학 실험 규칙', 34, 24, 60], ['뛰지 않기', 28, 40, 112], ['보호 안경 쓰기', 28, 40, 154], ['물 + 소금 = ?', 28, 260, 220]], (x) => { g.strokeStyle = 'rgba(150,210,255,.9)'; g.lineWidth = 3; g.beginPath(); g.arc(x + 400, 110, 46, 0, 7); g.moveTo(x + 400, 64); g.lineTo(x + 400, 30); g.stroke(); });
      g.fillStyle = '#8a6a3f'; g.fillRect(0, 256, 1024, 256); g.fillStyle = '#c39b62'; g.fillRect(10, 266, 1004, 236); for (let i = 0; i < 22; i++) { const x = 24 + (i % 11) * 90, y = 278 + Math.floor(i / 11) * 112 + rnd(-4, 4); g.save(); g.translate(x + 36, y + 46); g.rotate(rnd(-0.08, 0.08)); g.fillStyle = pick(['#fdfbf0', '#fff4c9', '#dff0ff', '#ffe1e1']); g.fillRect(-36, -46, 74, 92); for (let k = 0; k < 4; k++) { g.fillStyle = `hsl(${rnd(0, 360)} 65% 55%)`; g.beginPath(); if (k % 2) g.arc(rnd(-22, 22), rnd(-30, 22), rnd(5, 15), 0, 7); else g.rect(rnd(-28, 10), rnd(-34, 14), rnd(8, 26), rnd(8, 24)); g.fill(); } g.restore(); }
      for (let i = 0; i < 8; i++) for (let k = 0; k < 3; k++) { const x = i * 64, y = 512 + k * 85; g.fillStyle = ['#6f93a8', '#88a6b4', '#5f8398'][(i + k) % 3]; g.fillRect(x, y, 64, 85); g.strokeStyle = '#24343e'; g.lineWidth = 3; g.strokeRect(x + 2, y + 2, 60, 81); g.fillStyle = '#24343e'; for (let q = 0; q < 3; q++) g.fillRect(x + 18, y + 12 + q * 7, 28, 3); g.fillRect(x + 48, y + 42, 7, 12); g.fillStyle = '#f2efe2'; g.fillRect(x + 17, y + 38, 24, 12); }
      for (let k = 0; k < 4; k++) { const y = 512 + k * 64; g.fillStyle = '#1b140e'; g.fillRect(512, y, 512, 64); let x = 514; while (x < 1018) { const w = rnd(7, 16), h = rnd(36, 56); g.fillStyle = `hsl(${rnd(0, 360)} ${rnd(20, 60)}% ${rnd(24, 58)}%)`; g.fillRect(x, y + 60 - h, w, h); g.fillStyle = 'rgba(255,255,255,.35)'; g.fillRect(x + 2, y + 66 - h, w - 4, 4); x += w + 1; } g.fillStyle = '#7a5a38'; g.fillRect(512, y + 58, 512, 6); }
      const sheet = (i, bg, ink, big, small, extra) => { const x = i * 256, y = 768; g.fillStyle = bg; g.fillRect(x, y, 256, 256); g.strokeStyle = ink; g.lineWidth = 6; g.strokeRect(x + 8, y + 8, 240, 240); g.fillStyle = ink; g.textAlign = 'center'; g.font = `900 34px ${FONT}`; g.fillText(big, x + 128, y + 52); g.font = `bold 19px ${FONT}`; g.fillText(small, x + 128, y + 236); extra(x, y); };
      sheet(0, '#f7f1dc', '#28527a', '우리 반 시간표', '점심은 12시 10분', (x, y) => { ['월', '화', '수', '목', '금'].forEach((d, i) => { g.font = `bold 20px ${FONT}`; g.fillStyle = '#28527a'; g.fillText(d, x + 40 + i * 44, y + 86); for (let k = 0; k < 5; k++) { g.fillStyle = `hsl(${(i * 67 + k * 101) % 360} 55% 78%)`; g.fillRect(x + 21 + i * 44, y + 96 + k * 24, 39, 20); g.fillStyle = '#333'; g.font = `14px ${FONT}`; g.fillText(['국어', '수학', '과학', '체육', '음악', '미술'][(i * 2 + k * 5) % 6], x + 40 + i * 44, y + 111 + k * 24); } }); });
      sheet(1, '#fff4c4', '#b8402a', '복도에서는', '뛰지 말고 걸어요', (x, y) => { g.strokeStyle = '#b8402a'; g.lineWidth = 11; g.lineCap = 'round'; g.beginPath(); g.moveTo(x + 128, y + 116); g.lineTo(x + 124, y + 160); g.lineTo(x + 104, y + 204); g.moveTo(x + 124, y + 160); g.lineTo(x + 150, y + 204); g.moveTo(x + 100, y + 150); g.lineTo(x + 126, y + 126); g.lineTo(x + 154, y + 146); g.stroke(); g.beginPath(); g.arc(x + 130, y + 88, 16, 0, 7); g.fillStyle = '#b8402a'; g.fill(); });
      sheet(2, '#dcefe4', '#23563f', '책을 읽자', '한 달에 네 권', (x, y) => { for (let k = 0; k < 6; k++) { g.fillStyle = `hsl(${k * 58} 50% 50%)`; g.fillRect(x + 58 + (k % 3) * 6, y + 186 - k * 21, 132 - (k % 2) * 18, 18); g.fillStyle = '#ffffffb0'; g.fillRect(x + 70 + (k % 3) * 6, y + 192 - k * 21, 40, 5); } });
      sheet(3, '#e7eefb', '#2b3f7a', '태양계', '지구는 세 번째', (x, y) => { g.fillStyle = '#0d1430'; g.fillRect(x + 18, y + 70, 220, 138); g.fillStyle = '#ffcf4a'; g.beginPath(); g.arc(x + 24, y + 139, 34, -1.55, 1.55); g.fill(); [[72, 5, '#b0a79c'], [92, 8, '#e2b36a'], [116, 9, '#4f9be0'], [138, 7, '#d0593a'], [168, 17, '#d8b48a'], [206, 13, '#e6d29a']].forEach(([a, r, col]) => { g.fillStyle = col; g.beginPath(); g.arc(x + a, y + 139, r, 0, 7); g.fill(); }); g.strokeStyle = '#e6d29a'; g.lineWidth = 3; g.beginPath(); g.ellipse(x + 206, y + 139, 23, 5, 0.3, 0, 7); g.stroke(); });
      M.art = new THREE.MeshStandardMaterial({ map: picture(c), roughness: 0.8 }); }
    const ART = { board1: [0, 0.75, 0.5, 1], board2: [0.5, 0.75, 1, 1], news: [0, 0.5, 1, 0.75], locker: [0, 0.25, 0.5, 0.5], book: [0.5, 0.25, 1, 0.5], time: [0, 0, 0.25, 0.25], walk: [0.25, 0, 0.5, 0.25], read: [0.5, 0, 0.75, 0.25], stars: [0.75, 0, 1, 0.25] };
    for (const k of ['upper', 'lower', 'ceiling']) M[k].normalScale.set(0.3, 0.3);
    B.into(G, M);
    // 벽에 붙이는 그림. side: 바라보는 쪽
    const poster = (what, x, y, z, w, h, side) => { const [nx, nz] = { s: [0, 1], n: [0, -1], e: [1, 0], w: [-1, 0] }[side], rx = nz * w / 2, rz = -nx * w / 2; face('art', [[x - rx, y - h / 2, z - rz], [x + rx, y - h / 2, z + rz], [x + rx, y + h / 2, z + rz], [x - rx, y + h / 2, z - rz]], ART[what]); };

    // ----- 건물 1층 -----
    const F = -14.5, P = -17.9, N = -29.7, H = 3.3, T = 0.24; // F: 앞벽, P: 복도와 교실 사이 벽, N: 뒷벽
    const slab = (x, z, w, d, y0, y1, out) => { // 벽 한 토막. 안쪽은 두 가지 색
      solid(x, z, w, y1, d, y0); const cut = 1.15; if (y0 < cut && y1 > cut) { box('lower', x, (y0 + cut) / 2, z, w, cut - y0, d); box('upper', x, (cut + y1) / 2, z, w, y1 - cut, d); } else box(y0 >= cut ? 'upper' : 'lower', x, (y0 + y1) / 2, z, w, y1 - y0, d);
      if (out) { box('brick', x, (y0 + y1) / 2, z + d / 2 + 0.06, w, y1 - y0, 0.12); }
    };
    // 구멍이 있는 벽. axis x: x를 따라 뻗음. holes: [가운데, 너비, 아래, 위]
    function wall(axis, at, from, to, holes, out) {
      let u = from; const piece = (a, b, y0, y1) => { if (b - a < 0.02 || y1 - y0 < 0.02) return; if (axis === 'x') slab((a + b) / 2, at, b - a, T, y0, y1, out); else slab(at, (a + b) / 2, T, b - a, y0, y1); };
      for (const [c, w, y0, y1] of [...holes].sort((a, b) => a[0] - b[0])) {
        piece(u, c - w / 2, 0, H); piece(c - w / 2, c + w / 2, 0, y0); piece(c - w / 2, c + w / 2, y1, H); u = c + w / 2;
        const fr = (a, y, w2, h2, t = 0.34) => axis === 'x' ? box('frame', a, y, at, w2, h2, t) : box('frame', at, y, a, t, h2, w2);
        fr(c - w / 2 + 0.03, (y0 + y1) / 2, 0.07, y1 - y0); fr(c + w / 2 - 0.03, (y0 + y1) / 2, 0.07, y1 - y0); fr(c, y1 - 0.03, w, 0.07); if (y0) { fr(c, y0 + 0.03, w + 0.1, 0.07, 0.42); fr(c, (y0 + y1) / 2 + 0.2, w, 0.05, 0.06); for (let k = 1; k < Math.round(w / 0.9); k++) fr(c - w / 2 + k * w / Math.round(w / 0.9), (y0 + y1) / 2, 0.05, y1 - y0, 0.06); if (axis === 'x') face('glass', [[c - w / 2, y0, at], [c + w / 2, y0, at], [c + w / 2, y1, at], [c - w / 2, y1, at]]); else face('glass', [[at, y0, c - w / 2], [at, y0, c + w / 2], [at, y1, c + w / 2], [at, y1, c - w / 2]]); }
      }
      piece(u, to, 0, H);
    }
    const ROOMS = [[-30, -15.5], [-15.5, 0], [0, 15.5], [15.5, 30]], DOOR = (c) => [c, 2, 0, 2.35], WIN = (c, w = 2.7) => [c, w, 0.95, 2.75];
    wall('x', F, -30, 30, [[0, 4, 0, 2.7], DOOR(-20.5), DOOR(20.5), ...[-27, -23.6, -17.2, -13.6, -10, -6.4, 6.4, 10, 13.6, 17.2, 23.6, 27].map((c) => WIN(c))], true);
    wall('x', P, -30, 30, [DOOR(-27.5), DOOR(-18.5), DOOR(-12.5), DOOR(-3.5), DOOR(3.5), DOOR(12.5), DOOR(18.5), DOOR(27.5), WIN(-23, 4), WIN(-8, 4), WIN(8, 4), WIN(23, 4)]);
    wall('z', -15.5, N, P, [DOOR(-27.5)]); wall('z', 15.5, N, P, [DOOR(-27.5)]); wall('z', 0, N, P, [DOOR(-20.5)]);
    wall('x', N, -30, 30, [-26, -22.8, -19.6, -11, -7.8, -4.6, 4.6, 7.8, 11, 19.6, 22.8, 26].map((c) => WIN(c, 2.4)));
    for (const s of [-1, 1]) slab(s * 30.1, -22, T, 15.6, 0, H);
    solid(0, -22.2, 60.4, 14, 15.7, H); box('ceiling', 0, H + 0.1, -22.2, 60, 0.2, 15.6);
    flatRect('tile', -30, 30, P, F, 0.012); flatRect('wood', -30, 30, N, P, 0.012);
    // 복도: 사물함, 게시판, 형광등
    for (const [x, w] of [[-15.6, 3.4], [15.6, 3.4]]) { box('steel', x, 0.95, P + 0.42, w, 1.9, 0.5); poster('locker', x, 0.95, P + 0.68, w - 0.04, 1.86, 's'); solid(x, P + 0.4, w, 1.9, 0.56); }
    for (const x of [-0, -5.6, 5.6, -25.3, 25.3]) if (x) continue; else poster('news', x, 1.65, P + 0.13, 4.2, 1.15, 's');
    for (let x = -26; x <= 26; x += 6.5) { const on = Math.abs(x) % 13 < 1 || Math.abs(x) > 20; box(on ? 'tube' : 'pipe', x, H - 0.09, -16.2, 1.5, 0.06, 0.16); box('pipe', x, H - 0.04, -16.2, 1.6, 0.05, 0.3); }
    for (const x of [-20.5, 20.5]) hprop('clock', x, 2.85, P + 0.13, 0, 1.2);
    // 복도 꾸미기: 비상구 불빛, 소화기, 안내문
    for (const x of [-20.5, 0, 20.5]) { box('steel', x, 2.98, F - 0.17, 0.62, 0.26, 0.08); box('exit', x, 2.98, F - 0.22, 0.54, 0.18, 0.03); glows.push([x, 2.98, F - 0.3, 1.1]); }
    for (const x of [-29.4, -11.7, 11.7, 29.4]) { add('red', cyl(0.085, 0.085, 0.42, 16), x, 0.3, F - 0.26); add('steel', cyl(0.03, 0.05, 0.12, 10), x, 0.56, F - 0.26); box('steel', x, 0.05, F - 0.26, 0.26, 0.1, 0.26); poster('walk', x, 1.75, F - 0.13, 0.62, 0.62, 'n'); }
    for (const [x, what] of [[-20.4, 'read'], [-10.4, 'stars'], [10.4, 'read'], [20.4, 'time'], [-5.6, 'walk'], [5.6, 'stars']]) poster(what, x, 1.75, P + 0.13, 0.74, 0.74, 's');
    // 창문 양쪽에 묶어 둔 커튼과 창문 밑 난로. 창문 밖에는 울타리와 나무
    for (const c of [-26, -22.8, -19.6, -11, -7.8, -4.6, 4.6, 7.8, 11, 19.6, 22.8, 26]) { box('pipe', c, 2.92, N + 0.24, 2.9, 0.035, 0.035); for (const s of [-1, 1]) for (let k = 0; k < 5; k++) box('curtain', c + s * (1.38 - k * 0.085), 1.86 + k * 0.012, N + 0.22 + (k % 2) * 0.05, 0.085, 2.08 - k * 0.02, 0.05, (k % 2 ? 0.5 : -0.5) * s); }
    for (const c of [-22.8, -7.8, 7.8, 22.8]) { for (let k = 0; k < 12; k++) box('white', c - 0.77 + k * 0.14, 0.5, N + 0.26, 0.1, 0.62, 0.13); box('white', c, 0.24, N + 0.26, 1.66, 0.05, 0.08); box('white', c, 0.78, N + 0.26, 1.66, 0.05, 0.08); }
    flatRect('dirt', -40, 40, -46, -30, 0); box('leafy', 0, 0.55, -33.4, 62, 1.1, 0.9); box('brick', 0, 1.2, -41, 80, 2.4, 0.3); box('trim', 0, 2.45, -41, 80, 0.14, 0.46);
    for (const [x, s] of [[-27, 1.2], [-20.5, 1.4], [-13, 1.1], [-6.4, 1.3], [0.8, 1.2], [8.2, 1.4], [14.6, 1.1], [21.4, 1.3], [28, 1.2]]) trees.push([x, 0, -37.4 + (x * 7 % 3) * 0.4, x, s, 1]);
    // 교실들
    const deskSet = [], chairAt = [];
    ROOMS.forEach(([a, b], r) => {
      const c = (a + b) / 2, science = r === 2, library = r === 3, plaque = ['3학년 1반', '3학년 2반', '과학실', '도서실'][r];
      for (const d of [[-27.5, -18.5], [-12.5, -3.5], [3.5, 12.5], [18.5, 27.5]][r]) sign(d, 2.6, P + 0.15, 1.1, 0.34, 0, label([[plaque, 92]], '#f1ede0', '#26463a'));
      const front = r % 2 ? 'e' : 'w', fx = front === 'w' ? a + 0.14 : b - 0.14, face1 = front === 'w' ? 'e' : 'w'; // 칠판이 있는 벽
      if (!library) { poster(science ? 'board2' : 'board1', fx, 1.75, -22.6, 4.8, 1.5, face1); box('plank', fx, 0.96, -22.6, 0.16, 0.07, 5); for (const e of [-1, 1]) { box('plank', fx, 1.75, -22.6 + e * 2.45, 0.08, 1.6, 0.08); } box('plank', fx, 2.54, -22.6, 0.08, 0.08, 5); hprop('clock', fx, 2.95, -22.6, face1 === 'e' ? Math.PI / 2 : -Math.PI / 2, 1.1); }
      const bx = front === 'w' ? b - 0.14 : a + 0.14; poster('news', bx, 1.75, -22.4, 4.4, 1.2, front);
      { const s = front === 'w' ? -1 : 1, x = bx + s * 0.2; if (!science && !library) { for (const z of [-25.4]) { box('plank', x, 0.62, z, 0.42, 1.24, 3); poster('locker', x + s * 0.22, 0.62, z, 2.9, 1.16, front); solid(x - s * 0.02, z, 0.46, 1.24, 3); } } // 교실 뒤 사물함
        poster(science ? 'stars' : library ? 'read' : 'time', fx, 1.8, -19.6 + (library ? -3 : 0), 0.9, 0.9, face1); poster(science ? 'walk' : 'read', fx, 1.8, -25.9, 0.9, 0.9, face1);
        add('blue', cyl(0.19, 0.15, 0.5, 16), bx + s * 0.35, 0.25, -20.7 + (r === 1 || r === 2 ? -3 : 0)); }
      for (const [x, z] of [[c - 3.5, -21], [c + 3.5, -21], [c - 3.5, -26.4], [c + 3.5, -26.4]]) { const on = r === 1 ? x < c : r === 3 ? x > c : r === 0 || z > -23; box(on ? 'tube' : 'pipe', x, H - 0.09, z, 1.7, 0.06, 0.18); box('pipe', x, H - 0.03, z, 1.8, 0.05, 0.34); }
      if (library) { // 도서실: 책장이 벽처럼 늘어섬
        for (const [x, z, w] of [[c - 3.8, -21.6, 5], [c + 3.8, -21.6, 5], [c - 3.8, -25.2, 5], [c + 3.8, -25.2, 5]]) { box('plank', x, 1.02, z, w, 2.04, 0.5); poster('book', x, 1.06, z + 0.26, w - 0.12, 1.86, 's'); poster('book', x, 1.06, z - 0.26, w - 0.12, 1.86, 'n'); solid(x, z, w, 2.04, 0.54); }
        for (const x of [c]) { box('plank', x, 0.72, -28.4, 3, 0.06, 0.9); for (const e of [-1.3, 1.3]) box('plank', x + e, 0.36, -28.4, 0.08, 0.72, 0.8); solid(x, -28.4, 3, 0.75, 0.9); }
      } else if (science) for (const x of [c - 3.4, c + 0.6, c + 4.2]) for (const z of [-21.4, -25.8]) { box('plank', x, 0.45, z, 1.5, 0.84, 2.2); box('black', x, 0.9, z, 1.6, 0.06, 2.3); solid(x, z, 1.6, 0.93, 2.3); if (rnd() < 0.7) hprop('chem', x, 0.93, z + rnd(-0.6, 0.6), rnd(0, 6), 0.7); }
      else for (let i = 0; i < 4; i++) for (let k = 0; k < 3; k++) { // 책상과 의자
        const s = front === 'w' ? -1 : 1, x = c - s * 1.3 + s * (i - 1.5) * 2.75, z = -20.9 - k * 2.9, t = rnd(-0.06, 0.06); if ((i * 3 + k + r) % 11 === 5) continue;
        for (const e of [-0.36, 0.36]) { box('plank', x, 0.71, z + e, 0.5, 0.045, 0.68, t); box('steel', x, 0.62, z + e, 0.42, 0.13, 0.58, t); for (const p of [-0.2, 0.2]) for (const q of [-0.28, 0.28]) box('pipe', x + p, 0.33, z + e + q, 0.03, 0.66, 0.03); hprop('schoolchair', x - s * 0.52, 0, z + e, (s > 0 ? -Math.PI / 2 : Math.PI / 2) + rnd(-0.25, 0.25), 0.82); }
        solid(x - s * 0.25, z, 1.05, 0.74, 1.45);
      }
      if (!library) { const s = front === 'w' ? 1 : -1, x = fx + s * 2.2; hprop('desk', x, 0, -22.4, Math.PI / 2, 0.85); solid(x, -22.4, 0.85, 0.7, 1.75); }
      if (r === 0) hprop('tv', b - 0.6, 0, -19.2, 2.3, 1.4);
      hprop('carton', a + 0.6, 0, -29, rnd(0, 6), 1.1); hprop('bag', b - 0.6, 0, -29.1, rnd(0, 6), 0.8);
    });
    // 바깥 모습: 2층에서 4층, 시계탑, 현관
    {
      const z = F + 0.24, FL = 3.4, top = H + 0.3 + FL * 3; box('brick', 0, (H + top) / 2 + 0.1, -22.2, 60.4, top - H, 15.1);
      const row = (axis, at, u0, u1, dir) => { for (let k = 0; k < 3; k++) { const y = H + 0.3 + FL * k; for (let u = u0; u < u1; u += 3.6) { const c = u + 1.8; if (axis === 'x' && Math.abs(c) < 4) continue; const lit = (Math.round(c * 7) + k * 5) % 13 === 0, id = lit ? 9 + (k + Math.round(c)) % 3 * 3 % 7 : Math.abs(Math.round(c * 3) + k * 2) % 9, uv = [(id % 4 + 0.02) / 4, 1 - (Math.floor(id / 4) + 0.98) / 4, (id % 4 + 0.98) / 4, 1 - (Math.floor(id / 4) + 0.02) / 4];
        for (const e of [-0.72, 0.72]) { const a = c + e - 0.7, b = c + e + 0.7; if (axis === 'x') face('win', [[a, y + 1, at + 0.02], [b, y + 1, at + 0.02], [b, y + 2.8, at + 0.02], [a, y + 2.8, at + 0.02]], uv); else face('win', dir < 0 ? [[at - 0.02, y + 1, a], [at - 0.02, y + 1, b], [at - 0.02, y + 2.8, b], [at - 0.02, y + 2.8, a]] : [[at + 0.02, y + 1, b], [at + 0.02, y + 1, a], [at + 0.02, y + 2.8, a], [at + 0.02, y + 2.8, b]], uv); }
        if (axis === 'x') { box('cream', c, y + 0.55, at + 0.02, 3, 0.8, 0.08); box('trim', c, y + 0.98, at + 0.08, 3.1, 0.1, 0.24); } else { box('cream', at + dir * 0.02, y + 0.55, c, 0.08, 0.8, 3); box('trim', at + dir * 0.08, y + 0.98, c, 0.24, 0.1, 3.1); } }
        if (axis === 'x') box('trim', 0, y, at + 0.1, 60.6, 0.24, 0.3); else box('trim', at + dir * 0.1, y, (u0 + u1) / 2, 0.3, 0.24, u1 - u0); } };
      row('x', z - 0.1, -30, 30, 1); box('trim', 0, top + 0.2, -22.2, 61, 0.4, 16);
      box('brick', 0, top / 2 + 3.4, F + 0.9, 7.4, top - 1.6, 1.8); box('trim', 0, top + 2.8, F + 0.7, 8, 0.4, 2.8); solid(0, F + 0.9, 7.4, 15, 1.8, 2.75);
      for (const e of [-1, 1]) { box('trim', e * 3.3, 1.4, F + 1.55, 0.5, 2.8, 0.5); solid(e * 3.3, F + 1.55, 0.5, 2.8, 0.5); } box('trim', 0, 2.95, F + 1.5, 8, 0.36, 3.2);
      const [c, g] = canvas(512, 512); g.fillStyle = '#f4efdc'; g.beginPath(); g.arc(256, 256, 250, 0, 7); g.fill(); g.strokeStyle = '#2b2a28'; g.lineWidth = 16; g.stroke(); g.translate(256, 256); for (let i = 0; i < 12; i++) { g.save(); g.rotate(i * Math.PI / 6); g.fillStyle = '#2b2a28'; g.fillRect(-6, -226, 12, i % 3 ? 26 : 48); g.restore(); } for (const [a, w, l] of [[5.24, 18, 130], [0.35, 11, 190]]) { g.save(); g.rotate(a); g.fillRect(-w / 2, -l, w, l + 24); g.restore(); }
      const t = picture(c), face3 = new THREE.Mesh(new THREE.CircleGeometry(1.35, 40), new THREE.MeshStandardMaterial({ map: t, emissiveMap: t, emissive: 0xfff0c8, emissiveIntensity: 0.85, color: 0x777777 })); face3.position.set(0, 11.6, F + 1.84); G.add(face3); glows.push([0, 11.6, F + 2.2, 7]);
      sign(0, 3.75, F + 1.88, 5.6, 0.95, 0, label([['준이초등학교', 78]], '#e9e4d2', '#1d2a33'), 0.55);
      box('warm', 0, 2.7, F + 1.9, 1.2, 0.08, 0.5); glows.push([0, 2.62, F + 2.1, 3]);
      // 동쪽으로 꺾인 건물과 서쪽 체육관은 바깥에만 보임
      box('brick', 36.2, 6.8, 0, 11, 13.6, 29); row('z', 30.7, -13.6, 14, -1); box('trim', 36.2, 13.8, 0, 11.8, 0.4, 30); box('cream', 30.68, 1.8, 0, 0.1, 3.2, 28.6);
      box('concrete', -37, 4.4, -4, 12.4, 8.8, 20); box('trim', -37, 9, -4, 13, 0.4, 20.6); sign(-30.76, 6.9, -4, 5, 1, Math.PI / 2, label([['체육관', 90]], '#24405a', '#eef2f5'), 0.4);
      { // 체육관 벽: 벽돌 밑단, 기둥, 높은 창문, 큰 쇠문
        const X = -30.8; box('brick', X, 0.9, -4, 0.14, 1.8, 20.1); box('trim', X + 0.03, 1.86, -4, 0.2, 0.12, 20.2); for (let z = -14; z <= 6.01; z += 4) box('concrete', X + 0.106, 4.4, z, 0.34, 8.8, 0.5);
        for (const z of [-12, -8, 0, 4]) { box('cream', X, 4.6, z, 0.12, 2.5, 3.1); for (const e of [-0.72, 0.72]) { const id = z === 4 ? 9 : 2, uv = [(id % 4 + 0.02) / 4, 1 - (Math.floor(id / 4) + 0.98) / 4, (id % 4 + 0.98) / 4, 1 - (Math.floor(id / 4) + 0.02) / 4], x = X + 0.08; face('win', [[x, 3.5, z + e + 0.7], [x, 3.5, z + e - 0.7], [x, 5.7, z + e - 0.7], [x, 5.7, z + e + 0.7]], uv); } }
        for (const e of [-1, 1]) { box('blue', X + 0.06, 1.75, -4 + e * 1.06, 0.12, 3.5, 2.06); box('steel', X + 0.14, 1.5, -4 + e * 0.2, 0.06, 0.6, 0.05); } box('trim', X + 0.4, 3.7, -4, 1.2, 0.16, 5); box('warm', X + 0.2, 3.55, -4, 0.2, 0.08, 1); glows.push([X + 0.4, 3.5, -4, 3]); for (const z of [-14.2, 6.2]) box('pipe', X + 0.29, 4.4, z, 0.14, 8.8, 0.14);
      }
      { // 비가 온 뒤의 물웅덩이와 젖은 흙
        const spots = [[-9.5, 14.5, 1.5, 0.5], [6.4, 2.6, 1.7, 0.6], [-20.4, 9.6, 1.6, 0.7], [17.4, 13.4, 1.8, 0.5], [-3.4, 26.6, 1.3, 0.6], [22.8, -1.6, 1.3, 0.8], [-13, -6.4, 1.2, 0.7]];
        for (const [x, z, r, k] of spots) for (const [mat, wide, y] of [['damp', 1.5, 0.008], ['damp', 1.16, 0.013], ['puddle', 1, 0.017]]) { const n = 48, p = (i) => { const a = i / n * Math.PI * 2, q = r * wide * (1 + 0.16 * Math.sin(a * 3 + x) + 0.1 * Math.sin(a * 5 + z)); return [x + Math.cos(a) * q, y, z - Math.sin(a) * q * k]; }; for (let i = 0; i < n; i += 2) face(mat, [[x, y, z], p(i), p(i + 1), p(i + 2)]); }
      }
    }

    // ----- 운동장 -----
    flatRect('dirt', -34, 34, F + 0.2, 34, 0); flatRect('road', -80, 80, 34, 60, -0.02); edge(3);
    { // 흰 줄: 달리기 트랙과 축구장
      const ring = (rx, rz, w) => { const n = 72; for (let i = 0; i < n; i++) { const p = (k, r) => { const a = k / n * Math.PI * 2, c = Math.cos(a), s = Math.sin(a), e = 2.6, q = (Math.abs(c) ** e + Math.abs(s) ** e) ** (-1 / e); return [c * q * (rx + r), 0.012, 8.5 + s * q * (rz + r)]; }; face('line', [p(i, w), p(i, 0), p(i + 1, 0), p(i + 1, w)]); } };
      ring(25.4, 17.6, 0.12); ring(23.6, 15.8, 0.12); ring(4, 4, 0.12); face('line', [[-0.06, 0.012, 24.3], [0.06, 0.012, 24.3], [0.06, 0.012, -7.3], [-0.06, 0.012, -7.3]]);
    }
    { // 조회대
      const x = 0, z = -8.2; box('concrete', x, 0.5, z, 7, 1, 3); solid(x, z, 7, 1, 3); for (const s of [-1, 1]) for (let k = 0; k < 3; k++) { box('concrete', x + s * (3.75 + k * 0.4), 0.375 - k * 0.125, z, 0.42, 0.75 - k * 0.25, 1.8); solid(x + s * (3.75 + k * 0.4), z, 0.42, 0.75 - k * 0.25, 1.8); }
      for (const s of [-1, 1]) for (const e of [-1.3, 1.3]) { box('pipe', x + s * 3.2, 2.3, z + e, 0.1, 2.6, 0.1); solid(x + s * 3.2, z + e, 0.12, 3.6, 0.12); } box('cloth', x, 3.66, z, 7.2, 0.12, 3.4); for (let k = -3.3; k <= 3.3; k += 0.33) box('pipe', x + k, 1.45, z - 1.42, 0.03, 0.9, 0.03); box('pipe', x, 1.92, z - 1.42, 6.7, 0.06, 0.06); solid(x, z - 1.42, 6.7, 1.95, 0.08);
      box('plank', x, 1.55, z + 0.9, 0.8, 1.1, 0.5); solid(x, z + 0.9, 0.8, 2.1, 0.5);
    }
    // 골대
    { const [c, g] = canvas(128, 128); g.strokeStyle = 'rgba(235,235,235,.9)'; g.lineWidth = 3; for (let i = 0; i <= 8; i++) { g.beginPath(); g.moveTo(i * 16, 0); g.lineTo(i * 16, 128); g.moveTo(0, i * 16); g.lineTo(128, i * 16); g.stroke(); } const t = picture(c); t.wrapS = t.wrapT = THREE.RepeatWrapping; M.net = new THREE.MeshStandardMaterial({ map: t, alphaTest: 0.35, side: THREE.DoubleSide, roughness: 0.9 });
      for (const s of [-1, 1]) { const x = s * 24.5, z = 8.5, bx = x + s * 1.6; for (const e of [-2.6, 2.6]) { box('pipe', x, 1.2, z + e, 0.12, 2.4, 0.12); solid(x, z + e, 0.14, 2.4, 0.14); box('pipe', bx, 0.05, z + e, 0.06, 0.1, 0.06); face('net', s * e > 0 ? [[x, 0, z + e], [bx, 0, z + e], [bx, 0.1, z + e], [x, 2.4, z + e]] : [[bx, 0, z + e], [x, 0, z + e], [x, 2.4, z + e], [bx, 0.1, z + e]], [0, 0, 1.6, 2]); } box('pipe', x, 2.4, z, 0.12, 0.12, 5.3); face('net', [[x, 2.4, z - 2.6], [x, 2.4, z + 2.6], [bx, 0.05, z + 2.6], [bx, 0.05, z - 2.6]], [0, 0, 5, 3]); solid(bx - s * 0.5, z, 1.1, 0.7, 5.3); } }
    // 농구대
    for (const s of [-1, 1]) { const x = s * 13, z = -10.6; box('steel', x, 1.7, z, 0.16, 3.4, 0.16); solid(x, z, 0.5, 3.4, 0.5); box('steel', x, 3.2, z + 0.5, 0.1, 0.1, 1); box('trim', x, 3.4, z + 1, 1.8, 1.1, 0.05); box('red', x, 3.2, z + 1.03, 0.6, 0.45, 0.02); add('red', new THREE.TorusGeometry(0.23, 0.018, 8, 24).rotateX(Math.PI / 2), x, 3.02, z + 1.3); box('mat', x, 0.9, z, 0.42, 1.8, 0.42); }
    // 놀이터: 정글짐과 미끄럼틀 (동쪽), 철봉과 뜀틀 (서쪽)
    { const x = 19.5, z = 20.5, n = 3, w = 0.95, cols = ['red', 'yellow', 'blue']; for (let i = 0; i <= n; i++) for (let j = 0; j <= n; j++) box(cols[(i + j) % 3], x + (i - n / 2) * w, 1.3, z + (j - n / 2) * w, 0.05, 2.6, 0.05); for (let k = 1; k <= 3; k++) for (let i = 0; i <= n; i++) { box(cols[k % 3], x + (i - n / 2) * w, k * 0.86, z, 0.045, 0.045, n * w); box(cols[(k + 1) % 3], x, k * 0.86, z + (i - n / 2) * w, n * w, 0.045, 0.045); } solid(x, z, n * w + 0.1, 2.6, n * w + 0.1); }
    { const x = 11.6, z = 24.4; box('blue', x, 1.0, z, 1.5, 2, 1.5); solid(x, z, 1.5, 2, 1.5); for (const e of [-0.7, 0.7]) { box('red', x + e, 2.4, z - 0.7, 0.07, 0.9, 0.07); box('red', x + e, 2.4, z + 0.7, 0.07, 0.9, 0.07); } box('yellow', x, 2.98, z, 1.8, 0.1, 1.8); face('yellow', [[x - 3.6, 0.15, z + 0.45], [x - 0.75, 1.95, z + 0.45], [x - 0.75, 1.95, z - 0.45], [x - 3.6, 0.15, z - 0.45]]); for (const e of [-0.48, 0.48]) for (const d of [1, -1]) { const p = [[x - 3.6, 0.1, z + e], [x - 0.75, 1.9, z + e], [x - 0.75, 2.2, z + e], [x - 3.6, 0.4, z + e]]; face('red', d > 0 ? p : [p[1], p[0], p[3], p[2]]); } for (const [a, h] of [[-1.3, 1.5], [-2.2, 0.95], [-3.1, 0.4]]) solid(x + a, z, 0.95, h, 1); }
    for (const [i, h] of [[0, 1.5], [1, 1.9], [2, 2.3]]) { const x = -26.5 + i * 2.1, z = 25.6; for (const e of [-1, 1]) { box('steel', x + e * 1.02, h / 2, z, 0.09, h, 0.09); solid(x + e * 1.02, z, 0.12, h, 0.12); } box('pipe', x, h, z, 2.05, 0.05, 0.05); }
    for (const [x, z, t] of [[-9.5, 17.5, 0], [9.2, 14.4, 1], [-13.2, 2.2, 1], [13.4, 3.4, 0], [-4.2, 1.4, 0], [4.6, 20.2, 0], [-17.4, 11.2, 0]]) { // 뜀틀
      for (let k = 0; k < 5; k++) { const w = 1.55 - k * 0.09, d = 0.85 - k * 0.09; box(k === 4 ? 'cream' : 'plank', x, 0.12 + k * 0.235, z, t ? d : w, 0.225, t ? w : d); } solid(x, z, t ? 0.85 : 1.55, 1.18, t ? 1.55 : 0.85);
    }
    for (const [x, z, t, w] of [[-7.4, 8.4, 0, 2.4], [7, 7.4, 0, 2.4], [0, 13.2, 0, 3], [-20.6, 3.6, 1, 2.4], [20.2, 13.6, 0, 2.6], [17.4, -4.4, 0, 3], [-17.4, -5.4, 0, 3], [-3.4, 26.4, 1, 2.4]]) { // 세워 둔 매트와 가림판
      for (let k = 0; k < 3; k++) box(k % 2 ? 'redMat' : 'mat', x + (t ? (k - 1) * 0.17 : 0), 0.72 - k * 0.02, z + (t ? 0 : (k - 1) * 0.17), t ? 0.16 : w, 1.44 - k * 0.04, t ? w : 0.16); solid(x, z, t ? 0.52 : w, 1.44, t ? w : 0.52, 0, { feel: 'c' });
    }
    { // 노란 통학 버스
      const x = -15.6, z = 22.4, L = 8.4, W = 2.4; box('bus', x, 1.05, z, L, 1.1, W); box('bus', x, 2.55, z, L, 0.5, W); box('trim', x, 2.86, z, L - 0.5, 0.16, W - 0.4); box('black', x, 1.98, z, L - 0.14, 0.8, W - 0.12); for (let k = -3.6; k <= 3.7; k += 1.2) for (const e of [-1, 1]) box('bus', x + k, 1.98, z + e * (W / 2 - 0.03), 0.12, 0.8, 0.07);
      box('black', x, 0.42, z, L + 0.1, 0.24, W + 0.06); box('black', x, 1.18, z, L + 0.02, 0.07, W + 0.03); for (const kx of [-2.7, 2.5]) for (const e of [-1, 1]) { add('black', cyl(0.46, 0.46, 0.3, 26).rotateX(Math.PI / 2), x + kx, 0.46, z + e * (W / 2 - 0.1)); add('pipe', cyl(0.24, 0.24, 0.32, 18).rotateX(Math.PI / 2), x + kx, 0.46, z + e * (W / 2 - 0.09)); }
      for (const e of [-0.85, 0.85]) { box('tube', x + L / 2 + 0.02, 0.85, z + e, 0.04, 0.2, 0.34); box('red', x - L / 2 - 0.02, 0.85, z + e, 0.04, 0.24, 0.3); } solid(x, z, L, 2.95, W); sign(x, 1.0, z - W / 2 - 0.02, 3.4, 0.5, Math.PI, label([['준이초등학교 통학버스', 44]], '#d99a1c', '#23190a')); sign(x, 1.0, z + W / 2 + 0.02, 3.4, 0.5, 0, label([['준이초등학교 통학버스', 44]], '#d99a1c', '#23190a'));
    }
    { // 체육 창고
      const x = 25.8, z = -8.4; box('cream', x, 1.5, z, 5.4, 3, 4.4); box('trim', x, 3.08, z, 5.9, 0.18, 4.9); solid(x, z, 5.4, 3.2, 4.4); box('blue', x - 2.72, 1.1, z, 0.08, 2.2, 1.8); sign(x - 2.76, 2.55, z, 2, 0.42, -Math.PI / 2, label([['체육 창고', 84]], '#e9e4d2', '#26394a')); box('blue', x - 0.6, 1.1, z + 2.22, 1.7, 2.2, 0.08);
    }
    // 반쯤 묻은 타이어 줄, 그네, 깃대
    for (let k = 0; k < 8; k++) { const z = 0.6 + k * 1.05; add(['red', 'yellow', 'blue', 'white'][k % 4], new THREE.TorusGeometry(0.42, 0.14, 10, 22), -28.4, 0.06, z, Math.PI / 2); } solid(-28.4, 4.3, 0.3, 0.6, 8.4);
    { const x = 24.6, z = -2.6; for (const e of [-2, 2]) for (const s of [-1, 1]) { const g = cyl(0.045, 0.045, 2.75, 10); add('blue', g, x + e, 1.3, z + s * 0.5, 0, 1, -s * 0.38); } for (const e of [-2, 2]) solid(x + e, z, 0.14, 2.6, 0.5); box('blue', x, 2.58, z, 4.1, 0.09, 0.09); for (const [e, t] of [[-0.9, 0], [0.9, 0.35]]) { for (const s of [-0.24, 0.24]) { const g = cyl(0.012, 0.012, 2, 6); add('steel', g, x + e + s, 2.56 - Math.cos(t), z + Math.sin(t), 0, 1, -t); } box('plank', x + e, 2.56 - 2 * Math.cos(t), z + 2 * Math.sin(t), 0.56, 0.05, 0.24); } }
    [['white', -5.6], ['blue', -4.8], ['yellow', -6.4]].forEach(([m, x], i) => { const z = -12.2, h = i ? 7 : 7.8; add('pipe', cyl(0.035, 0.055, h, 10), x, h / 2, z); add('yellow', new THREE.SphereGeometry(0.08, 10, 8), x, h + 0.05, z); for (let k = 0; k < 6; k++) { const a = (q) => Math.sin(q * 1.3 + i) * 0.09 * q / 3, y = (q) => h - 0.3 - q * 0.05, p = [[x + k * 0.22, y(k) - 0.85, z + a(k)], [x + (k + 1) * 0.22, y(k + 1) - 0.85, z + a(k + 1)], [x + (k + 1) * 0.22, y(k + 1), z + a(k + 1)], [x + k * 0.22, y(k), z + a(k)]]; face(m, p); face(m, [p[1], p[0], p[3], p[2]]); } }); box('concrete', -5.6, 0.12, -12.2, 2.4, 0.24, 0.7); solid(-5.6, -12.2, 2.4, 0.24, 0.7);
    // 화단, 나무, 담장, 교문
    for (const [x, w] of [[-9.8, 9], [9.8, 9]]) { box('brick', x, 0.22, F + 1.1, w, 0.44, 0.9); solid(x, F + 1.1, w, 0.9, 0.9); for (let k = -w / 2 + 0.4; k < w / 2; k += 0.36) prop(rnd() < 0.5 ? 'shruba' : 'shrubb', x + k, 0.42, F + 1.1 + rnd(-0.22, 0.22), rnd(0, 6), rnd(1.2, 1.9)); }
    for (const [x, z] of [[-27.6, -9.5], [-27.8, -1.5], [-27.6, 18], [27.8, 1.6], [27.6, 16.4], [27.4, 26.8], [-6, 28.4], [6.4, 28.2]]) { trees.push([x, 0, z, rnd(0, 6), rnd(1, 1.3), 1]); solid(x, z, 0.6, 3, 0.6); }
    for (const [x, z] of [[-36, 16], [-37, 24], [-33.5, 9], [-12, 37], [14, 38], [25, 37.5], [-26, 38]]) trees.push([x, 0, z, rnd(0, 6), rnd(1.1, 1.5), 1]);
    for (const [x, z, t] of [[-28.6, -5.6, Math.PI / 2], [-28.6, 13, Math.PI / 2], [28.7, 6.6, -Math.PI / 2], [28.7, 21.6, -Math.PI / 2]]) { prop('bench', x, 0, z, t); solid(x, z, 0.7, 0.45, 2.4); }
    for (const s of [-1, 1]) { box('brick', s * 17, 1.1, 30.3, 26.6, 2.2, 0.3); box('trim', s * 17, 2.25, 30.3, 26.7, 0.14, 0.46); box('trim', s * 3.3, 1.5, 30.3, 0.9, 3, 0.9); } for (let x = -2.8; x <= 2.81; x += 0.28) box('steel', x, 1.1, 30.2, 0.05, 2, 0.05); for (const y of [0.3, 1.9]) box('steel', 0, y, 30.2, 5.7, 0.07, 0.07);
    for (let z = -14; z <= 30; z += 2.6) box('steel', -30.2, 1.2, z, 0.07, 2.4, 0.07); for (const y of [0.3, 1.3, 2.3]) box('steel', -30.2, y, 8, 0.05, 0.05, 44); box('brick', -30.25, 0.3, 8, 0.3, 0.6, 44.4);
    for (let k = 0; k < 9; k++) { const w = rnd(8, 13), h = rnd(7, 15), x = -56 + k * 14; box(pick(['brick', 'cream', 'concrete']), x, h / 2, 66, w, h, 10); for (let u = 0; u < 3; u++) for (let v = 0; v < Math.floor(h / 3.2); v++) { const id = rnd() < 0.3 ? 9 + Math.floor(rnd(0, 7)) : Math.floor(rnd(0, 9)), a = x - w / 2 + 1 + u * (w - 2) / 3; face('win', [[a + 1.6, 1 + v * 3.1, 60.97], [a, 1 + v * 3.1, 60.97], [a, 2.7 + v * 3.1, 60.97], [a + 1.6, 2.7 + v * 3.1, 60.97]], [(id % 4) / 4, 1 - (Math.floor(id / 4) + 1) / 4, (id % 4 + 1) / 4, 1 - Math.floor(id / 4) / 4]); } }

    // ----- 운동회 준비: 천막, 만국기, 체육 창고, 벽돌 더미, 타이어 -----
    for (const [x, z, c] of [[-11.8, 12.9, 'blue'], [12.6, 9.4, 'red']]) { // 천막. 밑에 책상을 놓아서 숨을 수 있음
      for (const e of [-2.9, 2.9]) for (const d of [-1.9, 1.9]) { box('pipe', x + e, 1.35, z + d, 0.09, 2.7, 0.09); solid(x + e, z + d, 0.14, 2.7, 0.14); }
      const y = 2.68, top = 3.5, a = [x - 3.1, y, z - 2.1], b = [x + 3.1, y, z - 2.1], e = [x + 3.1, y, z + 2.1], f = [x - 3.1, y, z + 2.1], p = [x - 1.7, top, z], q = [x + 1.7, top, z];
      face(c + 'Tent', [f, e, q, p]); face(c + 'Tent', [b, a, p, q]); face('whiteTent', [a, f, p, p]); face('whiteTent', [e, b, q, q]);
      for (const d of [-2.1, 2.1]) for (let k = 0; k < 10; k++) box(k % 2 ? 'white' : c, x - 2.79 + k * 0.62, y - 0.13, z + d, 0.62, 0.28, 0.03); for (const d of [-3.1, 3.1]) for (let k = 0; k < 7; k++) box(k % 2 ? 'white' : c, x + d, y - 0.13, z - 1.8 + k * 0.6, 0.03, 0.28, 0.6);
      solid(x, z, 6.2, 3.1, 4.2, 2.6, { slick: true, feel: 'c' });
      for (const [dx, dz, up] of [[-1.35, 0.5, 0], [1.35, -0.5, 1]]) { // 책상. 하나는 옆으로 눕혀 놓은 것
        if (up) { box('plank', x + dx, 0.45, z + dz, 1.9, 0.86, 0.06); for (const e of [-0.8, 0.8]) for (const h of [0.12, 0.76]) box('pipe', x + dx + e, h, z + dz - 0.32, 0.05, 0.05, 0.6); solid(x + dx, z + dz - 0.15, 1.9, 0.9, 0.6); }
        else { box('plank', x + dx, 0.73, z + dz, 1.9, 0.05, 0.75); for (const e of [-0.85, 0.85]) for (const d of [-0.3, 0.3]) box('pipe', x + dx + e, 0.36, z + dz + d, 0.05, 0.71, 0.05); box('cream', x + dx - 0.4, 0.88, z + dz, 0.5, 0.26, 0.4); box('red', x + dx + 0.45, 0.83, z + dz + 0.1, 0.3, 0.16, 0.3); solid(x + dx, z + dz, 1.9, 0.76, 0.75); }
      }
    }
    { // 체육 창고. 옆의 상자를 딛고 지붕에 올라갈 수 있음
      const x = -4.4, z = 21.4, L = 4.8, W = 2.5; box('steel', x, 0.06, z, L, 0.12, W); box('cloth', x, 1.24, z, L + 0.016, 2.3, W + 0.016); box('trim', x, 2.44, z, L + 0.24, 0.12, W + 0.24); solid(x, z, L, 2.5, W);
      for (let k = 0; k < 16; k++) for (const e of [-1, 1]) box('cloth', x - L / 2 + 0.16 + k * 0.299, 1.24, z + e * (W / 2 + 0.02), 0.13, 2.2, 0.05);
      box('steel', x - 0.6, 1.08, z - W / 2 - 0.05, 1.7, 2.0, 0.04); for (const e of [-0.42, 0.42]) box('trim', x - 0.6 + e, 1.08, z - W / 2 - 0.08, 0.8, 1.92, 0.03); box('steel', x - 0.6, 1.06, z - W / 2 - 0.11, 0.05, 0.3, 0.05); sign(x + 1.35, 1.75, z - W / 2 - 0.07, 1.3, 0.42, Math.PI, label([['체육 창고', 76]], '#24405a', '#eef2f5'), 0.4);
      for (const [dx, dz, w, h] of [[3.2, 0.5, 1.2, 1.2], [3.1, -0.62, 0.95, 0.75]]) { box('plank', x + dx, h / 2, z + dz, w, h, w); for (const y of [0.05, h - 0.044]) for (const e of [-1, 1]) { box('wood', x + dx, y, z + dz + e * w / 2, w + 0.04, 0.1, 0.05); box('wood', x + dx + e * w / 2, y, z + dz, 0.05, 0.1, w + 0.04); } solid(x + dx, z + dz, w, h, w); }
    }
    for (const [x, z, s] of [[5.8, -1.4, 1], [-9.4, -1.2, -1]]) { // 보도블록을 쌓아 둔 짐받침 둘. 낮은 것을 딛고 높은 것에 올라감
      for (const [dx, n] of [[0, 4], [1.45 * s, 7]]) { box('wood', x + dx, 0.07, z, 1.3, 0.14, 1.3); for (let k = 0; k < n; k++) { const t = (k % 3 - 1) * 0.02; box(k % 2 ? 'brick' : 'concrete', x + dx + t, 0.14 + 0.13 + k * 0.265, z - t, 1.22, 0.255, 1.22); } solid(x + dx, z, 1.34, 0.14 + n * 0.265, 1.34); }
      box('cloth', x + 1.45 * s, 0.14 + 7 * 0.265 + 0.015, z, 1.3, 0.03, 1.3);
    }
    [['red', 0], ['yellow', 1], ['blue', 2], ['white', 3], ['red', 4], ['yellow', 5]].forEach(([c, k]) => { for (const [x, z] of [[-24.2 + k * 0.95, 17.4], [21 + k * 0.95, 24.6]]) add(c, new THREE.TorusGeometry(0.38, 0.12, 10, 20, Math.PI), x, 0, z); }); for (const [x, z] of [[-21.8, 17.4], [23.4, 24.6]]) solid(x, z, 5.3, 0.52, 0.8); // 반쯤 묻은 타이어
    for (const [a, b] of [[[-2.6, 7.4, F + 1.9], [-23.4, 5.3, -3.4]], [[2.6, 7.4, F + 1.9], [22.6, 5.3, 5]], [[-1.2, 7.4, F + 1.9], [-12, 5.3, 27.6]]]) { // 만국기: 본관에서 가로등까지
      const n = 44, at = (t) => [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t - Math.sin(t * Math.PI) * 1.5, a[2] + (b[2] - a[2]) * t], turn = Math.atan2(-(b[2] - a[2]), b[0] - a[0]), len = Math.hypot(b[0] - a[0], b[2] - a[2]) / n;
      for (let i = 0; i < n; i++) { const [x, y, z] = at((i + 0.5) / n), slope = Math.atan2(at((i + 1) / n)[1] - at(i / n)[1], len); add('pipe', new THREE.BoxGeometry(len * 1.04, 0.012, 0.012).rotateZ(slope), x, y, z, turn); if (i % 2) continue; const c = ['red', 'white', 'blue', 'yellow'][(i / 2) % 4], d = ['white', 'red', 'yellow', 'blue'][(i / 2 + (i >> 3)) % 4]; box(c, x, y - 0.2, z, 0.46, 0.32, 0.012, turn); box(d, x, y - 0.2, z, 0.18, 0.13, 0.02, turn); }
    }

    // ----- 불빛 -----
    const poles = [[-12, 27.6], [22.6, 5], [-23.4, -3.4]]; for (const [x, z] of poles) { add('steel', cyl(0.06, 0.12, 5.4, 10), x, 2.7, z); for (const e of [-0.45, 0.45]) { box('steel', x + e, 5.4, z, 0.7, 0.34, 0.24); box('warm', x + e, 5.36, z + (z > 10 ? -0.14 : 0.14), 0.6, 0.26, 0.04); } solid(x, z, 0.4, 5.4, 0.4); glows.push([x, 5.3, z + (z > 10 ? -0.3 : 0.3), 5]); }
    bulbs(G, [...poles.map(([x, z]) => [x, 5, z + (z > 10 ? -0.8 : 0.8), 0xffcf90, 46, 26]), [0, 2.5, F + 3, 0xffd9a0, 12, 12], [-20, 2.8, -20.5, 0xdcebff, 13, 17], [20, 2.8, -20.5, 0xdcebff, 13, 17], [-6, 2.8, -21, 0xdcebff, 11, 15], [6, 2.8, -21, 0xdcebff, 11, 15]]);
    // 뜀틀 둘에 걸쳐 놓은 체육 매트. 밑으로 미끄러지거나 앉아서 지나감
    for (const [x, z] of [[1, 6], [18.5, 2]]) {
      for (const [k, c] of [[0, 'mat'], [1, 'redMat'], [2, 'mat']]) box(c, x + (k - 1) * 0.03, 1.345 + k * 0.2, z + (k - 1) * 0.05, 1.1, 0.185, 5.3); solid(x, z, 1.1, 1.84, 5.3, 1.25, { low: true, feel: 'c' });
      for (const e of [-1.7, 0, 1.7]) for (const s of [-1, 1]) box('white', x + s * 0.585, 1.55, z + e, 0.012, 0.56, 0.07);
      for (const e of [-2.05, 2.05]) { for (let k = 0; k < 5; k++) { const w = 1.3 - k * 0.06; box('plank', x, 0.12 + k * 0.235, z + e, w, 0.22, 0.86 - k * 0.03); box('trim', x, 0.12 + k * 0.235, z + e, 0.3, 0.06, 0.875 - k * 0.03); } box('cream', x, 1.215, z + e, 1.06, 0.07, 0.76); solid(x, z + e, 1.3, 1.25, 0.86); }
    }
    // ----- 비어 있던 곳 채우기: 관람석, 점수판, 큰 공, 매트 더미, 급수대 -----
    { // 관람석. 계단처럼 밟고 올라가서 운동장을 내려다봄
      const x = -21.6, z = -9.6, W = 6.4; for (let k = 0; k < 4; k++) { const h = 0.55 * (k + 1), at = z + 1.2 - k * 0.8; box(k % 2 ? 'blue' : 'plank', x, h - 0.04, at, W, 0.08, 0.78); box('trim', x, h - 0.11, at + 0.36, W, 0.07, 0.05); for (let e = -3; e <= 3; e += 1.5) box('steel', x + e, (h - 0.08) / 2, at, 0.07, h - 0.08, 0.07); box('concrete', x, (h - 0.1) / 2, at - 0.32, W - 0.1, h - 0.1, 0.06); solid(x, at, W, h, 0.8, 0, { stair: true }); }
      for (let e = -3.1; e <= 3.11; e += 1.55) box('pipe', x + e, 2.7, z - 1.56, 0.06, 1, 0.06); for (const y of [2.7, 3.18]) box('pipe', x, y, z - 1.56, W, 0.05, 0.05);
    }
    { // 점수판
      const x = 15.6, z = -7.6; box('steel', x, 1.35, z, 3.8, 2.7, 0.22); box('wood', x, 0.1, z, 4, 0.2, 0.9); for (const e of [-1.7, 1.7]) box('steel', x + e, 0.7, z - 0.3, 0.08, 1.4, 0.08); solid(x, z, 4, 2.7, 0.5);
      sign(x, 2.32, z + 0.13, 3.5, 0.56, 0, label([['준이초등학교 운동회', 58]], '#24405a', '#eef2f5'), 0.4); sign(x - 0.9, 1.25, z + 0.13, 1.6, 1.3, 0, label([['청군', 50], ['240', 84]], '#2c62a6', '#ffffff'), 0.4); sign(x + 0.9, 1.25, z + 0.13, 1.6, 1.3, 0, label([['백군', 50], ['230', 84]], '#e9e4d2', '#26394a'), 0.4);
    }
    for (const [x, z, c] of [[8.8, -6.2, 'red'], [-10, -6.4, 'blue'], [-12.4, 7.4, 'red'], [20.4, 8.8, 'blue']]) { // 운동회에서 굴리는 큰 공. 구르지 않게 나무를 받쳐 둠
      add(c === 'red' ? 'redMat' : 'mat', scaleUV(new THREE.SphereGeometry(1.05, 36, 24), 4), x, 1.05, z); add('white', new THREE.TorusGeometry(1.045, 0.035, 8, 48), x, 1.05, z); add('white', new THREE.TorusGeometry(1.045, 0.035, 8, 48), x, 1.05, z, Math.PI / 2); for (const e of [-1, 1]) box('wood', x + e * 0.62, 0.1, z, 0.22, 0.2, 1); solid(x, z, 1.7, 2, 1.7, 0, { feel: 'c' });
    }
    for (const [x, z, t] of [[-21.2, 13.6, 0], [2.6, 17, 1]]) { // 겹쳐 쌓은 매트
      for (let k = 0; k < 6; k++) box(k % 2 ? 'redMat' : 'mat', x + (k % 3 - 1) * 0.04, 0.12 + k * 0.225, z + ((k * 2) % 3 - 1) * 0.04, t ? 1.4 : 2.5, 0.215, t ? 2.5 : 1.4); solid(x, z, t ? 1.45 : 2.55, 1.35, t ? 2.55 : 1.45, 0, { feel: 'c' });
    }
    for (const [x, z, t, c, a, b] of [[-6.6, 5.4, 0, 'blue', '청군', '#2c62a6'], [8.6, 14.8, 0, 'red', '백군', '#8d2f2c'], [-17, 5.6, 1, 'red', '힘내라', '#8d2f2c'], [21.4, 15.6, 1, 'blue', '파이팅', '#2c62a6']]) { // 응원 현수막 틀. 높은 데서 내려다보고 쏠 때 운동장에서 숨을 곳
      const w = 3.4, X = t ? 0.055 : w, Z = t ? w : 0.055; box(c, x, 1.72, z, X, 2.3, Z); for (const y of [0.56, 2.88]) box('pipe', x, y, z, t ? 0.07 : w + 0.1, 0.07, t ? w + 0.1 : 0.07); for (const e of [-1, 1]) { const u = t ? x : x + e * (w / 2 + 0.03), v = t ? z + e * (w / 2 + 0.03) : z; box('pipe', u, 1.46, v, 0.08, 2.92, 0.08); box('concrete', u, 0.14, v, t ? 1 : 0.36, 0.28, t ? 0.36 : 1); }
      for (const e of [-1, 1]) sign(t ? x + e * 0.055 : x, 1.72, t ? z : z + e * 0.055, w - 0.1, 2.2, t ? e * Math.PI / 2 : e > 0 ? 0 : Math.PI, label([[a, 90], [a.endsWith('군') ? '이겨라!' : '우리 반!', 64]], b, '#f4efe0'), 0.35); solid(x, z, t ? 0.24 : w + 0.2, 2.95, t ? w + 0.2 : 0.24);
    }
    for (const [x, z] of [[19.4, 27.4], [-23, 27.2]]) { for (let k = 0; k < 5; k++) box(k % 2 ? 'mat' : 'redMat', x + (k % 3 - 1) * 0.04, 0.12 + k * 0.225, z, 2.5, 0.215, 1.4); solid(x, z, 2.55, 1.13, 1.45, 0, { feel: 'c' }); }
    { // 급수대
      const x = 15.4, z = 17; box('concrete', x, 0.4, z, 3.4, 0.8, 1); box('cream', x, 0.85, z, 3.5, 0.1, 1.1); box('tile', x, 1.2, z, 3.4, 0.7, 0.16); box('trim', x, 1.58, z, 3.5, 0.08, 0.24); for (let k = -1.35; k <= 1.36; k += 0.54) for (const s of [-1, 1]) { box('pipe', x + k, 1.22, z + s * 0.17, 0.04, 0.04, 0.2); box('pipe', x + k, 1.17, z + s * 0.26, 0.035, 0.1, 0.035); } solid(x, z, 3.5, 0.9, 1.1); solid(x, z, 3.5, 1.62, 0.24);
    }
    { // 올라갈 곳: 학교 2층 비상 발판, 체육 창고와 버스 지붕, 운동장의 쇠 비계
      const C = window.createClimbs(THREE, { building, solid }), { ladder, deck, brace, mats: Q } = C, zf = -12.55;
      for (const s of [-1, 1]) { const x = [s * 5.2, s * 20.4].sort((a, b) => a - b), lad = [s * 16.6, s * 17.6].sort((a, b) => a - b); deck(...x, -14.12, zf, 3.75, { mat: Q.green, open: [['n'], ['s', ...lad]] }); for (let u = 6; u < 20.4; u += 2.85) brace(Q.green, [s * u, 2.9, -14.1], [s * u, 3.6, zf - 0.1], 0.04); ladder(s * 17.1, zf, 'n', 3.75, { mat: Q.green }); }
      ladder(24.1, -6.2, 'n', 3.2, { mat: Q.steel }); ladder(-19.82, 22.9, 'e', 2.95, { mat: Q.steel, land: 0.8 });
      const bx = -1.2, bz = 21.8; deck(bx - 1.9, bx + 1.9, bz - 1.2, bz + 1.2, 3.3, { mat: Q.steel, planks: M.plank, open: [['s', bx - 0.45, bx + 0.45]] }); // 운동회 방송 비계
      for (const x of [bx - 1.85, bx + 1.85]) { for (const z of [bz - 1.15, bz + 1.15]) { C.rod(Q.steel, [x, 0, z], [x, 5.7, z], 0.03); C.box(Q.steel, x, 0.02, z, 0.2, 0.04, 0.2); solid(x, z, 0.14, 5.7, 0.14); } for (const y of [0.4, 1.7, 5.65]) C.rod(Q.steel, [x, y, bz - 1.15], [x, y, bz + 1.15], 0.022); brace(Q.steel, [x, 0.4, bz - 1.15], [x, 3.1, bz + 1.15], 0.02); }
      for (const z of [bz - 1.15, bz + 1.15]) for (const y of [2.4, 5.65]) C.rod(Q.steel, [bx - 1.85, y, z], [bx + 1.85, y, z], 0.022); brace(Q.steel, [bx - 1.85, 0.4, bz - 1.15], [bx + 1.85, 3.1, bz - 1.15], 0.02); ladder(bx, bz + 1.2, 'n', 3.3, { mat: Q.steel });
      box('cloth', bx, 5.74, bz, 4.1, 0.05, 2.7); solid(bx, bz, 4.1, 5.8, 2.7, 5.68, { slick: true, feel: 'c' }); for (const e of [-1.3, 1.3]) { box('black', bx + e, 5.2, bz - 1.2, 0.5, 0.7, 0.36); }
      C.finish();
    }
    B.flush(['dirt', 'line', 'win', 'glass', 'art', 'tile', 'wood', 'tube', 'road', 'damp', 'puddle']); B.plant(trees); lobbyKit.place(G, props); HK.place(G, ward); G.add(B.glow(glows)); G.add(window.createNight(THREE, { haze: 0x131a21, moon: [14, 11, 26], hills: [[118, 30, 0.72]], pines: 0.5 }));
    building.ground = (p) => p.z > F || p.y > H ? 'stepsand' : p.z > P ? 'stephard' : 'stepwood'; // 운동장은 흙, 복도는 타일, 교실은 나무
    building.inside = (p) => p.z < F && p.y < H; building.update = () => {};
  }
  return { port, school, spots: { port: [[[-25.6, 25.4], [25.6, -25.4]], [[25.5, 27], [-25.5, -27]], [[-28, 10], [28, -10]], [[8.4, 27.4], [-8.4, -23]]], school: [[[-18.5, -18.5], [-14.5, 27.5]], [[-9.5, -19.5], [22.5, 14.5]], [[16.5, -15.5], [-25.5, -11.5]], [[26.5, -3.5], [-5.5, 24.5]]] } };
};
