// 버려진 정신병원 맵. 재료는 models/hospital-tex.js, hospital-props.js 에 있고 출처는 models/HOSPITAL-LICENSE.md 에 있어요.
window.createHospital = async function (THREE) {
  const kit = await window.createLobbyKit(THREE, { name: 'HOSPITAL' }), { surface } = kit, V3 = THREE.Vector3;
  let seed = 11;
  const rnd = (a = 0, b = 1) => { seed = (seed * 16807) % 2147483647; return a + seed / 2147483647 * (b - a); }, any = (l) => l[Math.floor(rnd(0, l.length))];
  const X = 26, Z = 26, H = 3.5, T = 0.3, DOOR = 2.6; // 병원 크기: 가운데에서 바깥벽까지, 천장 높이, 벽 두께, 문 높이
  const flat = (color, o) => new THREE.MeshStandardMaterial({ color, roughness: 0.7, ...o });

  // ----- 재질 -----
  const plaster = surface('worn_plaster_wall', 2.6, { color: 0xb9beb2 }), blue = surface('blue_plaster_weathered', 2.4, { color: 0xc3cdc6 }), tile = surface('long_white_tiles', 1.7, { color: 0xc2c8bc, roughness: 0.75 });
  const calm = (m, k, color) => { m.onBeforeCompile = (s) => { s.fragmentShader = s.fragmentShader.replace('#include <map_fragment>', `#include <map_fragment>\n  diffuseColor.rgb = mix(diffuseColor.rgb, vec3(${color}), ${k});`); }; m.customProgramCacheKey = () => 'calm' + k + color; return m; }; // 사진 재질의 얼룩을 옅게
  calm(plaster, '0.55', '0.27, 0.285, 0.255');
  const floorA = surface('floor_tiles_06', 2.8, { color: 0xb4b3a8 }), floorB = surface('worn_tile_floor', 2.4, { color: 0xb0b2a6 }), padded = surface('leather_white', 0.9, { color: 0xc4b89c });
  const rack2 = surface('worn_plaster_wall', 1.1, { color: 0xc9a067, roughness: 0.85 });
  const steel = flat(0x8d9490, { metalness: 0.75, roughness: 0.42 }), dark = flat(0x23282a, { metalness: 0.4, roughness: 0.55 }), rust = surface('worn_plaster_wall', 1.2, { color: 0x6e4630, metalness: 0.3 }), paint = flat(0x5d7a72, { roughness: 0.55, metalness: 0.2 }), cream = flat(0xa8a48e, { roughness: 0.6 });
  const pane = new THREE.MeshStandardMaterial({ color: 0x1a2a38, emissive: 0x7fa6cc, emissiveIntensity: 0.42, roughness: 0.25 }), glass = new THREE.MeshStandardMaterial({ color: 0xc8f0d4, transparent: true, opacity: 0.2, roughness: 0.05, metalness: 0.1, depthWrite: false, side: THREE.DoubleSide });
  const slime = new THREE.MeshStandardMaterial({ color: 0x0c3a14, emissive: 0x3cff4a, emissiveIntensity: 0.55, roughness: 0.3, transparent: true, opacity: 0.72 }), black = flat(0x07090a, { roughness: 0.2, metalness: 0.3 });
  const tubes = [0, 1, 2].map(() => new THREE.MeshStandardMaterial({ color: 0x222222, emissive: 0xe6f6ff, emissiveIntensity: 3 })), dead = flat(0x50585a, { roughness: 0.4 }), red = new THREE.MeshStandardMaterial({ color: 0x300000, emissive: 0xff2a18, emissiveIntensity: 3 });
  const snow = (() => { const c = document.createElement('canvas'); c.width = c.height = 128; const g = c.getContext('2d'), p = g.createImageData(128, 128); for (let i = 0; i < 16384; i++) { const v = Math.random() * 255; p.data.set([v, v, v * 1.1, 255], i * 4); } g.putImageData(p, 0, 0); const t = new THREE.CanvasTexture(c); t.wrapS = t.wrapT = THREE.RepeatWrapping; return new THREE.MeshBasicMaterial({ map: t, color: 0xaabbcc }); })();

  // 벽과 바닥에 묻은 얼룩, 핏자국, 낙서
  function mark(w, h, draw, opacity = 1) {
    const c = document.createElement('canvas'); c.width = w; c.height = h; draw(c.getContext('2d'), w, h);
    const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 4;
    return new THREE.MeshStandardMaterial({ map: t, transparent: true, opacity, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -2, roughness: 0.62, envMapIntensity: 0.25 });
  }
  const blot = (g, x, y, r, n, color) => { g.fillStyle = color; for (let i = 0; i < n; i++) { const a = rnd(0, 6.3), d = r * Math.pow(rnd(), 0.7), s = r * rnd(0.05, 0.4) * (1 - d / r * 0.7); g.beginPath(); g.ellipse(x + Math.cos(a) * d, y + Math.sin(a) * d, s, s * rnd(0.6, 1), rnd(0, 3), 0, 7); g.fill(); } };
  const BLOOD = '#2c0705', marks = {
    pool: mark(256, 256, (g) => { blot(g, 128, 128, 90, 90, '#3a0402ee'); blot(g, 128, 128, 118, 40, '#4406025a'); }),
    drag: mark(512, 128, (g) => { for (let i = 0; i < 70; i++) { g.strokeStyle = `rgba(66,7,3,${rnd(0.08, 0.5)})`; g.lineWidth = rnd(2, 12); const y = rnd(34, 94); g.beginPath(); g.moveTo(rnd(0, 120), y); g.bezierCurveTo(170, y + rnd(-14, 14), 330, y + rnd(-14, 14), rnd(300, 512), y + rnd(-18, 18)); g.stroke(); } blot(g, 70, 64, 46, 40, '#2c0705dd'); }),
    splash: mark(256, 256, (g) => { blot(g, 128, 90, 56, 46, '#2c0705e0'); for (let i = 0; i < 16; i++) { const x = rnd(50, 206), y = rnd(70, 130); g.strokeStyle = '#2c0705d0'; g.lineWidth = rnd(1.5, 5); g.beginPath(); g.moveTo(x, y); g.lineTo(x + rnd(-2, 2), y + rnd(20, 120)); g.stroke(); } blot(g, 128, 110, 124, 26, '#2c070588'); }),
    hands: mark(256, 256, (g) => { for (const [x, y, a, k] of [[80, 78, -0.3, 1], [172, 108, 0.25, 0.95], [112, 192, -0.1, 1.05]]) { // 사람 손: 손바닥, 엄지 두덩, 마디가 나뉜 손가락
      g.save(); g.translate(x, y); g.rotate(a); g.scale(k * (a > 0 ? -0.86 : 0.86), k * 0.86); g.fillStyle = '#2c0705d0'; g.beginPath(); g.moveTo(-17, -4); g.quadraticCurveTo(0, -10, 18, -3); g.quadraticCurveTo(21, 16, 13, 31); g.quadraticCurveTo(0, 38, -12, 31); g.quadraticCurveTo(-21, 14, -17, -4); g.fill();
      for (const [fx, fy, fr, l, w] of [[-14, -7, -0.17, 33, 7.4], [-4.5, -10, -0.04, 38, 7.8], [5.5, -9, 0.07, 35, 7.4], [15, -5, 0.22, 26, 6.2], [-18, 17, -0.92, 27, 8]]) { g.save(); g.translate(fx, fy); g.rotate(fr); for (const [t, u, v] of [[0.02, 0.36, 1], [0.41, 0.3, 0.95], [0.74, 0.27, 0.9]]) { g.globalAlpha = 0.75 + 0.25 * u; g.beginPath(); g.ellipse(0, -(t + u / 2) * l, w * 0.66 * v, u * l * 0.62, 0, 0, 7); g.fill(); } g.globalAlpha = 1; g.restore(); }
      g.globalCompositeOperation = 'destination-out'; g.strokeStyle = 'rgba(0,0,0,0.55)'; g.lineWidth = 1.4; for (const q of [[-14, 4, 0, 10, 15, 3], [-15, 12, -2, 15, 8, 26]]) { g.beginPath(); g.moveTo(q[0], q[1]); g.quadraticCurveTo(q[2], q[3], q[4], q[5]); g.stroke(); } g.globalCompositeOperation = 'source-over';
      const drop = rnd(24, 60), f = g.createLinearGradient(0, 24, 0, 30 + drop); f.addColorStop(0, '#2c0705b0'); f.addColorStop(1, '#2c070500'); g.fillStyle = f; for (const [q, w] of [[-9, 3], [-2, 5], [7, 2.5]]) g.fillRect(q, 26, w, drop); g.restore(); } }),
    dirt: mark(256, 256, (g) => { for (let i = 0; i < 26; i++) { const x = rnd(50, 206), y = rnd(50, 206), r = rnd(20, 62), f = g.createRadialGradient(x, y, 0, x, y, r); f.addColorStop(0, `rgba(26,24,16,${rnd(0.08, 0.3)})`); f.addColorStop(1, 'rgba(26,24,16,0)'); g.fillStyle = f; g.fillRect(0, 0, 256, 256); } }),
    leak: mark(256, 512, (g) => { for (let i = 0; i < 26; i++) { const x = rnd(24, 232), l = rnd(120, 480), f = g.createLinearGradient(0, 0, 0, l); f.addColorStop(0, `rgba(40,34,20,${rnd(0.15, 0.5)})`); f.addColorStop(1, 'rgba(40,34,20,0)'); g.fillStyle = f; g.fillRect(x, 0, rnd(3, 26), l); } }),
    tally: mark(512, 256, (g) => { g.strokeStyle = '#1a1c1a'; g.lineCap = 'round'; for (let r = 0; r < 3; r++) for (let k = 0; k < 7; k++) { const x = 26 + k * 68, y = 26 + r * 76; g.lineWidth = 3; for (let i = 0; i < 4; i++) { g.beginPath(); g.moveTo(x + i * 11 + rnd(-2, 2), y + rnd(-4, 4)); g.lineTo(x + i * 11 + rnd(-3, 3), y + 46 + rnd(-5, 5)); g.stroke(); } if (rnd() > 0.2) { g.beginPath(); g.moveTo(x - 7, y + 40); g.lineTo(x + 42, y + 8); g.stroke(); } } }, 0.85),
    out: mark(512, 256, (g) => { g.font = '900 96px "Malgun Gothic", sans-serif'; g.fillStyle = BLOOD; g.textAlign = 'center'; [...'나가고싶어'].forEach((s, i) => { g.save(); g.translate(66 + i * 95, 118 + rnd(-14, 14)); g.rotate(rnd(-0.16, 0.16)); g.fillText(s, 0, 0); g.restore(); if (i % 2) g.fillRect(56 + i * 95, 110, 5, rnd(40, 110)); }); }, 0.92),
    eyes: mark(256, 256, (g) => { g.strokeStyle = '#16181a'; g.lineCap = 'round'; for (let i = 0; i < 9; i++) { const x = 44 + (i % 3) * 84, y = 44 + Math.floor(i / 3) * 82; g.lineWidth = 3; for (let k = 0; k < 3; k++) { g.beginPath(); g.ellipse(x + rnd(-3, 3), y + rnd(-3, 3), rnd(26, 34), rnd(12, 18), rnd(-0.15, 0.15), 0, 7); g.stroke(); } g.fillStyle = '#16181a'; g.beginPath(); g.arc(x, y, 8, 0, 7); g.fill(); } }, 0.8),
  };

  const fixtures = [], tanks = []; // 켜져 있는 등: { x, y, z, color, power, bulb }
  let doorPic = null;

  function build(g) { // g: game.js 의 맵 만드는 도구
    const { building, solid, decor, decorKit, sign, label } = g, group = building.group, put = {}, prop = (n, ...at) => (put[n] ??= []).push(at);
    building.house = { X: X + 4, Z: Z + 4, H: H + 1, R: 99 };
    const shape = (x, y, z, geo, m, turn = 0, tip = 0) => { const o = new THREE.Mesh(geo, m); o.position.set(x, y, z); o.rotation.set(0, turn, tip); o.castShadow = o.receiveShadow = true; group.add(o); return o; };
    const rod = (a, b, r, m, seg = 8) => { const d = b.clone().sub(a), o = new THREE.Mesh(new THREE.CylinderGeometry(r, r, d.length(), seg), m); o.position.copy(a).addScaledVector(d, 0.5); o.quaternion.setFromUnitVectors(new V3(0, 1, 0), d.normalize()); o.castShadow = o.receiveShadow = true; group.add(o); return o; }, v = (x, y, z) => new V3(x, y, z);
    const onFloor = (n, x, z, w, d = w, turn = rnd(0, 6.3)) => { const o = new THREE.Mesh(new THREE.PlaneGeometry(w, d), marks[n]); o.position.set(x, 0.022 + rnd(0, 0.008), z); o.rotation.set(-Math.PI / 2, 0, turn); o.receiveShadow = true; group.add(o); };
    const onWall = (n, x, y, z, w, h, turn) => { const o = new THREE.Mesh(new THREE.PlaneGeometry(w, h), marks[n]); o.position.set(x, y, z); o.rotation.y = turn; o.receiveShadow = true; group.add(o); }; // turn: 0 = 남쪽(+z)을 봄, 90도 = 동쪽(+x)

    // ----- 바닥과 천장 -----
    g.addFloor(floorA);
    const area = (x0, x1, z0, z1, m) => { const o = decor((x0 + x1) / 2, 0.002, (z0 + z1) / 2, x1 - x0, 0.02, z1 - z0, m); o.castShadow = false; };
    area(-2.5, 2.5, -14, 14, floorB); area(-26, -2.5, -2.5, 2.5, floorB); area(2.5, 26, -2.5, 2.5, floorB); area(8.4, 26, 2.5, 14, padded); area(8, 26, -26, -14, tile); area(8, 26, 14, 26, tile);
    // 휴게실(서쪽 가운데)은 두 층 높이로 트여 있어서 천장을 네 조각으로 나눔
    const HALL = { x0: -25.85, x1: -12.15, z0: 2.65, z1: 13.85, H: 7 }, plate = surface('worn_plaster_wall', 3.4, { color: 0x8e9188 }), EX = X + 0.3, EZ = Z + 0.3;
    for (const [x0, x1, z0, z1] of [[-EX, EX, -EZ, HALL.z0], [-EX, EX, HALL.z1, EZ], [HALL.x1, EX, HALL.z0, HALL.z1], [-EX, HALL.x0, HALL.z0, HALL.z1]]) { const o = decor((x0 + x1) / 2, H + 0.044, (z0 + z1) / 2, x1 - x0, 0.1, z1 - z0, plate); o.castShadow = false; solid((x0 + x1) / 2, (z0 + z1) / 2, x1 - x0, HALL.H + 0.4, z1 - z0, H); }
    for (const [x, z, w, d] of [[0, 27.9, 60, 3.6], [0, -27.9, 60, 3.6], [27.9, 0, 3.6, 60], [-27.9, 0, 3.6, 60]]) solid(x, z, w, 9, d, 0, { edge: true }); // 병원 밖은 없음

    // ----- 벽 -----
    const runs = [], holesAt = []; // 벽이 이어진 곳과 창문 자리. 나중에 게시물을 붙일 때 씀
    function wall(along, fixed, a, b, holes = [], low = blue) {
      const box = (p, q, y0, y1, m, thick = T) => { if (q - p > 0.01 && y1 - y0 > 0.01) return decor(along === 'x' ? (p + q) / 2 : fixed, (y0 + y1) / 2, along === 'x' ? fixed : (p + q) / 2, along === 'x' ? q - p : thick, y1 - y0, along === 'x' ? thick : q - p, m); };
      const piece = (p, q, y0) => {
        if (q - p < 0.01) return;
        solid(along === 'x' ? (p + q) / 2 : fixed, along === 'x' ? fixed : (p + q) / 2, along === 'x' ? q - p : T, H, along === 'x' ? T : q - p, y0);
        if (y0 > 0) { box(p, q, y0, H, plaster); return; } runs.push([along, fixed, p, q]);
        box(p, q, 0, 1.35, low); box(p, q, 1.35, H, plaster); box(p, q, 0, 0.13, dark, T + 0.03); box(p, q, 1.33, 1.39, paint, T + 0.03);
      };
      let at = a;
      for (const [type, c, w, leaf = 1] of holes) {
        const p = c - w / 2, q = c + w / 2;
        if (type === 'window') { holesAt.push([along, fixed, p, q]); // 쇠창살이 달린 창문. 밖으로는 못 나감
          const yes = (u, y, ww, h, m, thick) => decor(along === 'x' ? u : fixed, y, along === 'x' ? fixed : u, along === 'x' ? ww : thick, h, along === 'x' ? thick : ww, m), inn = -Math.sign(fixed) * T / 2;
          const set = (o, k) => { if (along === 'x') o.position.z += k; else o.position.x += k; o.castShadow = false; return o; };
          set(yes(c, 2.05, w, 1.5, pane, 0.04), inn * 1.15);
          for (const s of [-1, 1]) { set(yes(c, 2.05 + s * 0.79, w + 0.2, 0.1, cream, 0.14), inn * 1.2); set(yes(c + s * (w / 2 + 0.04), 2.05, 0.1, 1.6, cream, 0.14), inn * 1.2); }
          for (let k = 1; k < 3; k++) set(yes(p + w * k / 3, 2.05, 0.05, 1.5, cream, 0.06), inn * 1.3);
          for (let u = p + 0.12; u < q; u += 0.17) set(yes(u, 2.05, 0.022, 1.5, dark, 0.022), inn * 1.75);
          for (const y of [1.55, 2.5]) set(yes(c, y, w, 0.035, dark, 0.03), inn * 1.8);
          continue;
        }
        piece(at, p, 0); at = q;
        if (type === 'open') { const o = box(p, q, H - 0.35, H, plaster, T + 0.06); if (o) solid(o.position.x, o.position.z, along === 'x' ? w : T, H, along === 'x' ? T : w, H - 0.35); continue; }
        if (type === 'gap') { // 부서진 벽
          for (const [e, s] of [[p, 1], [q, -1]]) for (let i = 0; i < 6; i++) { const l = 0.5 - i * 0.07 + rnd(-0.1, 0.1), y = H - 0.25 - i * 0.5; box(Math.min(e, e + s * l), Math.max(e, e + s * l), y - 0.27, y + 0.27, plaster, T - 0.02); }
          for (let i = 0; i < 26; i++) { const u = c + rnd(-w / 2, w / 2), o = fixed + rnd(-1.4, 1.4), m = decor(along === 'x' ? u : o, rnd(0.04, 0.12), along === 'x' ? o : u, rnd(0.1, 0.4), rnd(0.08, 0.22), rnd(0.1, 0.35), any([plaster, blue, plaster])); m.rotation.set(rnd(0, 1), rnd(0, 3), rnd(0, 1)); }
          continue;
        }
        piece(p, q, DOOR);
        for (const e of [p + 0.04, q - 0.04]) box(e - 0.05, e + 0.05, 0, DOOR, paint, T + 0.1); box(p, q, DOOR - 0.1, DOOR, paint, T + 0.1);
        if (leaf) for (const [e, s] of leaf === 2 ? [[p, -1], [q, 1]] : [[leaf > 0 ? q : p, leaf > 0 ? 1 : -1]]) { // 벽 쪽으로 활짝 열린 문짝
          const G = new THREE.Group(), L = Math.min(1.2, w / 2), side = fixed > 0 ? 1 : -1, add = (x, y, ww, h, d, m) => { const o = decor(x, y, 0, ww, h, d, m); G.add(o); return o; };
          add(L / 2, 1.27, L, 2.44, 0.05, paint); add(L / 2, 1.78, 0.34, 0.5, 0.06, black); add(L / 2, 0.3, L - 0.1, 0.36, 0.06, steel); add(L - 0.1, 1.08, 0.05, 0.2, 0.12, steel);
          G.position.set(along === 'x' ? e : fixed + side * (T / 2 + 0.06), 0, along === 'x' ? fixed + side * (T / 2 + 0.06) : e);
          G.rotation.y = (along === 'x' ? (s > 0 ? 0 : Math.PI) : (s > 0 ? -Math.PI / 2 : Math.PI / 2)) + rnd(0.05, 0.16) * (along === 'x' ? -side * s : side * s);
          group.add(G); G.updateMatrixWorld(true); for (const m of [...G.children]) group.attach(m); group.remove(G);
        }
      }
      piece(at, b, 0);
    }
    const W = (list) => list.map((c) => ['window', c, 1.9]);
    wall('x', Z, -X, X, W([-21, -15, -11, 12, 17, 22]), tile); wall('x', -Z, -X, X, W([-22, -17, -12, -4, 4]), tile);
    wall('z', X, -Z, Z, W([-9.5, -5.5, 17, 21])); wall('z', -X, -Z, Z, W([-22, -17, -11, -5.5, 6, 10.5, 17, 22]));
    // 방을 나누는 벽
    wall('x', 14, -X, X, [['door', -17, 2.4], ['open', 0, 4], ['gap', 17, 2.6]], tile);
    wall('x', -14, -X, X, [['door', -18, 2.4, -1], ['open', 0, 4], ['door', 18, 2.4]], tile);
    wall('x', 2.5, -X, -2.5, [['door', -19.5, 2.8, 2], ['door', -6.5, 2.4]]); wall('x', 2.5, 2.5, X, [['door', 5.5, 2.4], ['door', 11.5, 2.4], ['door', 17.5, 2.4, -1], ['door', 23, 2.4, -1]]);
    wall('x', -2.5, -X, -2.5, [['door', -18.5, 2.8, 2], ['door', -6.5, 2.4]]); wall('x', -2.5, 2.5, X, [['door', 6.5, 2.4], ['door', 17.5, 2.8, 2]]);
    wall('z', -2.5, 2.5, 14, [['door', 9.5, 2.4]]); wall('z', -2.5, -14, -2.5, [['door', -8.5, 2.4]]); wall('z', 2.5, 2.5, 14, [['door', 8.5, 2.4]]); wall('z', 2.5, -14, -2.5, [['door', -8.5, 2.4]]);
    wall('z', -12, 2.5, 14, [['door', 8.5, 2.4]]); wall('z', -10, -14, -2.5, [['door', -9.5, 2.4]], tile); wall('z', 10, -14, -2.5, [['door', -6.5, 2.4]], tile);
    wall('z', 8.4, 2.5, 14, [], padded); wall('z', 14.4, 2.5, 14, [['gap', 9.5, 2.6]], padded); wall('z', 20.4, 2.5, 14, [], padded);
    wall('z', -8, 14, Z, [['door', 18.5, 2.4]]); wall('z', 8, 14, Z, [['door', 18.5, 2.4]], tile); wall('z', -8, -Z, -14, [['door', -20.5, 2.4]]); wall('z', 8, -Z, -14, [['door', -20.5, 2.4]], tile);

    // ----- 등 -----
    const tube = (x, z, along = 'x', on = 1, color = 0xdcefff, power = 13, H = 3.5) => { // on: 0 꺼짐, 1 켜짐, 2 깜빡임, 3 떨어질 듯 매달림
      const w = along === 'x', y = on === 3 ? H - 0.62 : H - 0.08, m = on ? tubes[on === 1 ? 0 : on - 1] : dead, tip = on === 3 ? 0.26 : 0;
      for (const [dy, a, b, c, mm] of [[0, 1.5, 0.09, 0.3, cream], [-0.06, 1.36, 0.04, 0.06, m], [-0.06, 1.36, 0.04, 0.06, m]]) { const o = decor(x, y + dy, z, w ? a : c, b, w ? c : a, mm); if (mm === m) o.position[w ? 'z' : 'x'] += dy && o.id % 2 ? 0.07 : -0.07; o.rotation[w ? 'z' : 'x'] = tip; o.castShadow = false; }
      if (on === 3) for (const s of [-0.6, 0.6]) rod(v(x + (w ? s : 0), H, z + (w ? 0 : s)), v(x + (w ? s : 0), y + s * tip * (w ? 1 : -1), z + (w ? 0 : s)), 0.008, dark, 5);
      if (on) fixtures.push({ x, y: y - 0.35, z, color: new THREE.Color(color), power, bulb: on - 1 });
    };
    for (const z of [11, 6, -6, -11]) tube(0, z, 'z', z === 6 ? 2 : z === -11 ? 0 : 1); tube(0, 0, 'z', 1);
    for (const x of [-22, -15, -8, 8, 15, 22]) tube(x, 0, 'x', { '-15': 3, '8': 2, '22': 0 }[x] ?? 1);
    tube(-4, 20, 'z', 1); tube(4, 20, 'z', 2); tube(-17, 20, 'x', 1); tube(17, 20, 'x', 2); tube(-19, 6, 'x', 1, 0xdcefff, 30, 6.2); tube(-19, 11, 'x', 2, 0xdcefff, 22, 6.2); tube(-7.2, 8.5, 'z', 2); tube(-18, -8, 'x', 2); tube(-6.2, -8, 'z', 1); tube(6.2, -8, 'z', 2); tube(-17, -20, 'x', 3); tube(5.5, 8.5, 'z', 1);
    const lampAt = (x, z, color, power, y = 2.4) => fixtures.push({ x, y, z, color: new THREE.Color(color), power, bulb: -1 });
    for (const x of [11.4, 17.4, 23.2]) { prop('ceillamp', x, H, 8.5, 0, 0.7); const o = shape(x, H - 0.42, 8.5, new THREE.SphereGeometry(0.06, 12, 8), tubes[x > 17 && x < 18 ? 1 : 0]); o.castShadow = false; lampAt(x, 8.5, 0xffd9a0, 10); }
    // 비상등
    for (const [x, z, t] of [[0, -25.8, 0], [25.8, 0, -Math.PI / 2], [-25.8, 0, Math.PI / 2]]) { const o = shape(x, 3.05, z, new THREE.BoxGeometry(0.5, 0.16, 0.12), red, t); o.castShadow = false; } lampAt(0, -23.5, 0xff3a22, 12, 2.8);

    // ----- 천장 배관과 늘어진 전선 -----
    for (const [y, x, r, m] of [[H - 0.14, 2.05, 0.09, rust], [H - 0.12, 1.8, 0.05, steel], [H - 0.13, -2.1, 0.06, rust]]) rod(v(x, y, -13.8), v(x, y, 13.8), r, m, 10);
    for (const s of [-1, 1]) { rod(v(s * 2.7, H - 0.14, 2.05), v(s * 25.8, H - 0.14, 2.05), 0.09, rust, 10); rod(v(s * 2.7, H - 0.12, 1.8), v(s * 25.8, H - 0.12, 1.8), 0.045, steel, 8); }
    for (const [x, z, l] of [[-1, 4, 1.1], [1.2, -4, 0.8], [-12, 1, 1.2], [12, -1.2, 0.9], [-5, 17, 1], [18, -17, 1.2], [-20, -17, 0.9]]) for (let k = 0; k < 3; k++) { const c = new THREE.CatmullRomCurve3([v(x, H, z), v(x + rnd(-0.1, 0.1), H - l * 0.5, z + rnd(-0.1, 0.1)), v(x + rnd(-0.25, 0.25), H - l * rnd(0.7, 1), z + rnd(-0.25, 0.25))]); shape(0, 0, 0, new THREE.TubeGeometry(c, 10, 0.009, 5), dark); }

    // ----- 가구 -----
    const sheet = decorKit.fabric(0x9aa294), brown = decorKit.fabric(0x6b5a42), pillow = decorKit.fabric(0xb4b2a0), green = decorKit.fabric(0x5f7d70);
    const turned = (turn, w, d) => Math.abs(Math.sin(turn)) > 0.7 ? [d, w] : [w, d];
    const curtain = (x0, z0, x1, z1, open = 1, m = green) => { // 천장 레일에 걸린 커튼. 총알은 지나가고 몸도 지나감
      const L = Math.hypot(x1 - x0, z1 - z0), l = L * open, n = Math.max(12, Math.round(l * 16)), geo = new THREE.PlaneGeometry(l, 1.85, n, 5), p = geo.attributes.position;
      for (let i = 0; i < p.count; i++) { const u = p.getX(i), low = 0.5 - p.getY(i) / 1.85; p.setZ(i, Math.sin(u * 17 + Math.sin(u * 3) * 2) * (0.035 + low * 0.045) + Math.sin(u * 2.2) * low * 0.06); p.setX(i, u * (1 - low * 0.05)); } geo.computeVertexNormals();
      const a = Math.atan2(-(z1 - z0), x1 - x0), k = open / 2, o = shape(x0 + (x1 - x0) * k, 1.27, z0 + (z1 - z0) * k, geo, m, a); o.material.side = THREE.DoubleSide;
      rod(v(x0, 2.24, z0), v(x1, 2.24, z1), 0.014, steel, 6); for (const [x, z] of [[x0, z0], [x1, z1]]) rod(v(x, 2.24, z), v(x, H, z), 0.01, steel, 6);
    };
    const bed = (x, z, turn = 0, dirty = 0) => {
      prop('bed', x, 0, z, turn, 1); const [w, d] = turned(turn, 0.95, 2.05); solid(x, z, w, 0.66, d, 0, { feel: 'c' });
      shape(x, 0.6, z, decorKit.soft(0.84, 0.16, 1.86, 0.06, 0.03), dirty ? brown : sheet, turn); const s = Math.sin(turn), c = Math.cos(turn);
      if (dirty !== 2) shape(x - s * 0.72, 0.72, z - c * 0.72, decorKit.soft(0.56, 0.12, 0.34, 0.055, 0.02), pillow, turn + rnd(-0.2, 0.2));
      if (rnd() > 0.35) shape(x + s * 0.4, 0.66, z + c * 0.4, decorKit.soft(0.92, 0.1, 0.95, 0.045, 0.03, 0.03), any([sheet, green, brown]), turn + rnd(-0.12, 0.12));
      if (dirty) { const o = new THREE.Mesh(new THREE.PlaneGeometry(0.7, 0.9), marks.pool); o.position.set(x, 0.697, z); o.rotation.set(-Math.PI / 2, 0, turn); group.add(o); }
    };
    const drip = (x, z) => { // 링거대
      rod(v(x, 0.05, z), v(x, 1.95, z), 0.013, steel); for (let i = 0; i < 4; i++) { const a = i * Math.PI / 2 + 0.4; rod(v(x, 0.06, z), v(x + Math.cos(a) * 0.26, 0.04, z + Math.sin(a) * 0.26), 0.014, steel, 6); }
      rod(v(x - 0.14, 1.93, z), v(x + 0.14, 1.93, z), 0.009, steel, 6); shape(x + 0.13, 1.77, z, decorKit.soft(0.12, 0.22, 0.05, 0.022), any([glass, slime])); const c = new THREE.CatmullRomCurve3([v(x + 0.13, 1.66, z), v(x + 0.16, 1.2, z + 0.05), v(x + 0.1, 0.6, z + 0.12), v(x + 0.24, 0.3, z + 0.2)]); shape(0, 0, 0, new THREE.TubeGeometry(c, 14, 0.005, 5), pillow);
    };
    const chair = (x, z, turn, fallen) => { prop('wheelchair', x, fallen ? 0.42 : 0, z, turn, 1, 0, fallen ? 1.45 : 0); solid(x, z, 0.75, fallen ? 0.7 : 0.8, 0.75); };
    const seat = (x, z, turn, fallen) => { prop('schoolchair', x, fallen ? 0.26 : 0, z, turn, 0.92, fallen ? -1.5 : 0); seats.push({ x0: x, z0: z, turn, down: !!fallen }); };
    const locker = (x, z, turn, n = 3) => { const c = Math.cos(turn), s = Math.sin(turn), [w, d] = turned(turn, n * 0.42, 0.5); solid(x, z, w, 1.95, d); for (let i = 0; i < n; i++) { const u = (i - (n - 1) / 2) * 0.42, a = decor(x + c * u, 0.98, z - s * u, 0.41, 1.95, 0.48, paint); a.rotation.y = turn; const open = rnd() > 0.7, f = decor(x + c * u + s * 0.245, 0.98, z - s * u + c * 0.245, 0.38, 1.86, 0.02, cream); f.rotation.y = turn; if (open) { f.position.x += s * 0.17 - c * 0.17; f.position.z += c * 0.17 + s * 0.17; f.rotation.y += 1.35; const o = decor(x + c * u + s * 0.243, 0.98, z - s * u + c * 0.243, 0.36, 1.84, 0.012, black); o.rotation.y = turn; } } };
    const rack = (x, z, turn) => { prop('rack', x, 0, z, turn, 1.05); const [w, d] = turned(turn, 0.98, 0.6); solid(x, z, w, 2, d); for (let i = 0; i < 3; i++) prop(any(['carton', 'medbox', 'medbox']), x + rnd(-0.14, 0.14), [0.42, 0.92, 1.42][i], z + rnd(-0.1, 0.1), turn + rnd(-0.3, 0.3), 0.85); };
    const desk = (x, z, turn) => { prop('desk', x, 0, z, turn, 1); const [w, d] = turned(turn, 2, 0.95); solid(x, z, w, 0.8, d); };
    const cart = (x, z, turn, chem) => { prop('cart', x, 0, z, turn, 0.95); const [w, d] = turned(turn, 1.15, 0.7); solid(x, z, w, 0.9, d); if (chem) prop('chem', x, 0.9, z, turn, 0.8); };
    const box = (x, z, w, h, d, m) => { solid(x, z, w, h, d); return decor(x, h / 2, z, w, h, d, m); };
    const table = (x, z, w, d, tray) => { // 다리가 있는 식탁. 밑으로는 총알이 지나감
      solid(x, z, w, 0.77, d, 0.66); decor(x, 0.74, z, w, 0.045, d, cream); decor(x, 0.71, z, w - 0.02, 0.03, d + 0.02, steel); for (const s of [-1, 1]) { for (const k of [-1, 1]) decor(x + s * (w / 2 - 0.14), 0.35, z + k * (d / 2 - 0.12), 0.05, 0.7, 0.05, steel); decor(x + s * (w / 2 - 0.14), 0.12, z, 0.035, 0.035, d - 0.24, steel); } decor(x, 0.12, z, w - 0.28, 0.035, 0.035, steel);
      if (tray) [[-0.8, -0.22, 0.1], [0.15, 0.24, -0.2], [0.85, -0.2, 0.5]].forEach(([a, b, t], i) => { if (i === tray % 3) return; const o = decor(x + a, 0.775, z + b, 0.42, 0.02, 0.3, steel); o.rotation.y = t; shape(x + a - 0.08, 0.8, z + b, new THREE.CylinderGeometry(0.075, 0.05, 0.05, 14), i ? brown : pillow); shape(x + a + 0.12, 0.82, z + b + 0.04, new THREE.CylinderGeometry(0.035, 0.03, 0.09, 12), i % 2 ? steel : paint, 0, tray === 2 ? 1.5 : 0); });
    };
    const papers = (x, z, r, n) => { for (let i = 0; i < n; i++) { const o = new THREE.Mesh(new THREE.PlaneGeometry(0.21, 0.29), decorKit.pages); o.position.set(x + rnd(-r, r), 0.02 + i * 0.0006, z + rnd(-r, r)); o.rotation.set(-Math.PI / 2, 0, rnd(0, 6)); o.receiveShadow = true; group.add(o); } };

    // 접수실: 접수대, 대기 의자, 쇠사슬로 잠긴 현관
    box(3.9, 21.5, 0.8, 1.1, 5.4, cream); decor(3.9, 1.13, 21.5, 1, 0.06, 5.6, dark); box(4.4, 18.95, 1.8, 1.1, 0.7, cream); decor(4.4, 1.13, 18.95, 1.9, 0.06, 0.9, dark); decor(3.48, 0.6, 21.5, 0.04, 0.5, 5.2, paint);
    prop('tv', 3.9, 1.16, 23, -1.9, 1); prop('medbox', 3.95, 1.16, 21, 1.2, 1); desk(6.2, 24.6, Math.PI); seat(6.1, 23.6, 0.4); rack(7.5, 21.4, -Math.PI / 2); papers(4.6, 21, 1.6, 16); papers(-1, 19, 3, 14);
    for (const z of [17, 22.6]) { for (let i = 0; i < 3; i++) seat(-7.3, z + i * 0.68 - 0.6, Math.PI / 2); } seat(-3.6, 19.8, 2.3, true); chair(-4.6, 23.3, 0.6); prop('crutches', -7.55, 0, 20.2, 1.4, 1);
    for (const s of [-1, 1]) { decor(s * 0.78, 1.3, 25.8, 1.5, 2.6, 0.08, paint); decor(s * 0.78, 1.75, 25.75, 0.6, 0.9, 0.06, pane); decor(s * 0.14, 1.1, 25.7, 0.05, 0.4, 0.1, steel); decor(s * 1.6, 1.32, 25.8, 0.14, 2.7, 0.2, dark); } decor(0, 2.66, 25.8, 3.3, 0.14, 0.2, dark);
    for (let i = 0; i < 9; i++) shape(-0.3 + i * 0.075, 1.12 + Math.sin(i * 0.8) * 0.05, 25.64, new THREE.TorusGeometry(0.035, 0.01, 6, 12), steel, i % 2 ? 1.2 : 0.2); decor(0, 1, 25.62, 0.1, 0.13, 0.05, dark);
    onWall('out', -7.83, 1.95, 19.6 + 2.6, 2.6, 1.3, Math.PI / 2); onFloor('drag', 0.4, 15.6, 5, 1.3, 1.5); onFloor('pool', -2, 21, 1.8);
    // 가운데 복도
    chair(-1.5, 5.4, 2.6); bed(1.75, -1.2 - 4.4, 0, 1); prop('clock', -4.6, 2.75, 14.155, 0, 1.3); prop('bag', -2, 0, 12.8, 1, 1.1); prop('bag', -1.6, 0, 13.2, 2.4, 0.9); cart(1.7, 3.2, Math.PI / 2); prop('camera', 2.2, 3.2, -13.6, 0.6, 1); papers(0, -8, 2, 12);
    onFloor('drag', 0.2, -9.6, 6, 1.6, 1.62); onFloor('pool', 0.3, -6.2, 2); onWall('hands', -2.33, 1.5, 6.4, 1.1, 1.1, Math.PI / 2); onWall('splash', 2.33, 1.7, -4.4, 1.5, 1.5, -Math.PI / 2);
    // 가로 복도
    locker(-13.6, 2.05, Math.PI, 5); bed(-24.6, 1.4, Math.PI / 2); chair(-10.6, -1.5, 1.2, true); cart(14.2, -1.95, 0, true); locker(20.6, -2.05, 0, 4); prop('bag', 9, 0, -1.9, 0.4, 1.2); prop('bag', 9.5, 0, -1.6, 1.8, 1); bed(25, -1.4, 0, 1); drip(-23.2, 1.9); papers(-6, 0, 2.6, 14); papers(12, 0, 2.4, 10);
    onFloor('drag', 16.4, 0.6, 6, 1.5, 0.1); onWall('splash', 15.2, 1.8, 2.33, 1.4, 1.4, Math.PI); onWall('hands', -4.4, 1.5, -2.33, 1.2, 1.2, 0);
    // 휴게실 (앞 왼쪽 안쪽): 지직거리는 텔레비전과 둥글게 놓은 의자
    box(-25.3, 8.3, 0.6, 0.75, 1.6, cream); prop('tv', -25.25, 0.75, 8.3, Math.PI / 2, 1.5); const scr = new THREE.Mesh(new THREE.PlaneGeometry(0.4, 0.34), snow); scr.position.set(-24.975, 1.08, 8.36); scr.rotation.y = Math.PI / 2; group.add(scr); lampAt(-24, 8.4, 0x9cc4ff, 6, 1.2);
    for (const [x, z, t, f] of [[-22, 6.6, 1.2], [-21.6, 8.3, 1.57], [-22, 10, 1.95], [-20, 7.2, 1.4], [-19.8, 9.4, 0.4, true], [-15.4, 5, 0.3], [-14, 11.6, 2, true]]) seat(x, z, t + Math.PI, f);
    table(-15, 11, 1.5, 1.5); seat(-15, 12.2, 0.1); seat(-16.2, 11, 1.7); chair(-23.8, 12.4, 2.3); box(-12.6, 4.6, 0.7, 1.9, 2.4, cream); for (let i = 0; i < 3; i++) { const z = 3.8 + i * 0.8; decor(-12.965, 1.02, z, 0.03, 1.66, 0.74, pillow); decor(-12.995, 1.05, z + 0.28, 0.04, 0.22, 0.03, steel); for (const y of [1.6, 1.66, 1.72]) decor(-12.985, y, z, 0.015, 0.02, 0.4, dark); } decor(-12.97, 0.08, 4.6, 0.02, 0.14, 2.36, dark); prop('carton', -18, 0, 13.2, 0.4, 1.2); prop('carton', -18.5, 0, 13.3, 1.4, 1);
    onWall('eyes', -20.6 + 9 - 0.55, 1.9, 12, 1.7, 1.7, -Math.PI / 2); onFloor('dirt', -20, 8, 7); papers(-17, 8, 3, 12);
    // 병실 나 (휴게실 옆)
    bed(-11.2, 4.8, 0); bed(-11.2, 12.3, Math.PI, 1); bed(-3.4, 5, 0); bed(-3.4, 12.7, Math.PI); curtain(-10.2, 3, -10.2, 6.4, 0.75); curtain(-4.4, 11.3, -4.4, 13.6, 0.9, sheet); drip(-10.5, 5.7); drip(-4.2, 6.2); chair(-7.2, 12.6, 0.3); onWall('tally', -7.4, 1.95, 13.83, 1.8, 0.9, Math.PI); onFloor('pool', -8, 10, 1.6);
    // 넓은 병실 (뒤 왼쪽)
    for (const [i, x] of [-24.6, -21.8, -15.4, -12.6].entries()) { bed(x, -12.7, 0, i === 2 ? 1 : 0); if (i < 3) curtain(x + 1.2, -13.8, x + 1.2, -11.2, 0.5 + (i % 2) * 0.45, i % 2 ? sheet : green); } for (const [i, z] of [-9, -6].entries()) bed(-24.7, z, Math.PI / 2, i);
    bed(-13.4, -4, -Math.PI / 2); drip(-23.4, -12.4); drip(-14.2, -12.2); chair(-19.5, -6.2, 0.9); cart(-11, -4.9, Math.PI / 2, true); prop('crutches', -10.35, 0, -12, -1.5, 1); onFloor('drag', -18.4, -8.4, 5, 1.4, 1.5); onWall('splash', -21, 1.9, -13.83 + 11.2, 1.5, 1.5, Math.PI);
    // 치료실
    desk(-4, -13.2, 0); seat(-4, -12, 3.3); rack(-9.4, -12.9, Math.PI / 2); rack(-9.4, -4.4, Math.PI / 2); cart(-6.4, -11, 0.0, true); box(-6.3, -7.9, 0.9, 0.7, 2, dark); shape(-6.3, 0.77, -7.9, decorKit.soft(0.92, 0.16, 2.05, 0.06), green); for (const z of [-8.5, -7.6, -7]) decor(-6.3, 0.86, z, 0.96, 0.02, 0.07, brown); drip(-5.4, -8.8); onFloor('pool', -5.6, -7, 1.7);
    // 창고
    rack(3.1, -12, Math.PI / 2); rack(3.1, -4.4, Math.PI / 2); rack(5.2, -13.4, 0); rack(6.6, -13.4, 0); rack(9.4, -10.4, -Math.PI / 2); rack(9.4, -11.8, -Math.PI / 2); for (const [x, z, k] of [[7.6, -4, 1.7], [8.3, -3.7, 1.4], [7.8, -3.2, 1.2], [4.4, -9.9, 1.4]]) prop('carton', x, 0, z, x, k); prop('carton', 7.9, 0.56, -3.8, 0.9, 1.3); solid(7.9, -3.7, 1.3, 0.9, 1.1); prop('bag', 8.8, 0, -5, 2, 1.2);
    // 실험실: 초록 약이 든 큰 유리통, 묶는 의자, 실험대
    for (const [i, x] of [12.4, 15, 20.8, 23.4].entries()) {
      const z = -12.7; solid(x, z, 1.35, H, 1.35); shape(x, 0.22, z, new THREE.CylinderGeometry(0.72, 0.78, 0.44, 28), dark); shape(x, H - 0.4, z, new THREE.CylinderGeometry(0.74, 0.68, 0.8, 28), dark); for (const y of [0.5, 2.68]) shape(x, y, z, new THREE.CylinderGeometry(0.7, 0.7, 0.1, 28), steel);
      if (i !== 2) { const full = shape(x, 1.55, z, new THREE.CylinderGeometry(0.56, 0.56, 2, 24), slime); full.castShadow = false; tanks.push(full); const o = shape(x, 1.6, z, new THREE.CylinderGeometry(0.62, 0.62, 2.1, 28, 1, true), glass); o.castShadow = false; }
      else { for (let k = 0; k < 9; k++) { const a = k / 9 * 6.28, h = rnd(0.2, 0.75), o = shape(x + Math.sin(a) * 0.6, 0.52 + h / 2, z + Math.cos(a) * 0.6, new THREE.PlaneGeometry(0.4, h), glass, a); o.castShadow = false; } onFloor('drag', x, z + 2.4, 3.6, 1.6, 1.4); } // 깨져서 빈 유리통
      rod(v(x + 0.4, H - 0.7, z + 0.4), v(x + 0.4, H, z + 0.4), 0.05, rust);
    }
    lampAt(13.7, -11.4, 0x7dffa0, 6.5, 1.8); lampAt(23, -11.2, 0x7dffa0, 5.5, 1.8); tube(18, -6.5, 'x', 2);
    box(24.9, -7.4, 1, 0.92, 4.4, cream); decor(24.9, 0.95, -7.4, 1.1, 0.06, 4.5, steel); prop('chem', 24.9, 0.98, -8.6, Math.PI / 2, 1); prop('chem', 24.9, 0.98, -6.4, -Math.PI / 2, 1); prop('medbox', 24.8, 0.98, -7.5, 0.4, 1); cart(12.2, -4.2, 0, true); rack(10.7, -9.2, Math.PI / 2);
    { const x = 17.6, z = -8.6; solid(x, z, 1, 1.1, 1.3); decor(x, 0.28, z, 0.5, 0.56, 0.6, dark); decor(x, 0.6, z, 0.72, 0.12, 0.8, brown); const b = decor(x, 1.12, z - 0.5, 0.7, 1.1, 0.12, brown); b.rotation.x = -0.22; decor(x, 0.42, z + 0.6, 0.6, 0.08, 0.5, brown).rotation.x = 0.8; for (const s of [-1, 1]) { decor(x + s * 0.44, 0.82, z, 0.12, 0.07, 0.7, dark); for (const q of [0.15]) decor(x + s * 0.44, 0.87, z + q, 0.15, 0.05, 0.08, brown); } decor(x, 1.42, z - 0.5, 0.74, 0.07, 0.17, dark); onFloor('pool', x, z + 1.2, 2.2); drip(x + 0.9, z - 0.6); }
    // 유리창이 있는 감시실
    desk(5.4, 13.1, 0); seat(5.4, 11.9, 3); prop('tv', 4.9, 0.8, 13.2, Math.PI, 0.95); prop('tv', 5.7, 0.8, 13.25, Math.PI - 0.2, 0.95); locker(3, 5, Math.PI / 2, 4); rack(7.85, 11.6, -Math.PI / 2); locker(7.95, 5, -Math.PI / 2, 3); papers(5.4, 9, 1.6, 12);
    // 독방 셋: 벽에 두툼한 솜을 댄 방
    for (const [x0, x1] of [[8.55, 14.25], [14.55, 20.25], [20.55, 25.85]]) {
      const pad = (x, y, z, w, h, d) => { const o = shape(x, y, z, decorKit.soft(w, h, d, 0.045, 0, 0.02), padded); o.castShadow = false; };
      for (let y = 0.45; y < 2.7; y += 0.86) {
        for (let x = x0 + 0.45; x < x1 - 0.3; x += 0.88) if (!(x > 15.4 && x < 18.7) || x0 < 14 || x0 > 20) pad(x, y, 13.8, 0.86, 0.84, 0.1);
        for (let z = 3.2; z < 13.7; z += 0.9) for (const [x, s] of [[x0 + 0.03, 1], [x1 - 0.03, -1]]) if (!((Math.abs(x - 14.4) < 0.5) && z > 7.7 && z < 11.3)) pad(x, y, z, 0.1, 0.84, 0.88);
      }
    }
    bed(10, 12.4, Math.PI, 2); onWall('tally', 11.6, 1.9, 13.7, 2, 1, Math.PI); onWall('eyes', 8.72, 1.7, 7, 1.7, 1.7, Math.PI / 2); bed(24.9, 12.3, Math.PI, 1); onWall('out', 23.2, 2, 13.7, 2.3, 1.15, Math.PI); chair(22, 6.2, 0.8); onFloor('pool', 17, 6.6, 2); onFloor('drag', 23, 5.6, 4, 1.2, 1.5); onWall('hands', 20.52 - 0.33, 1.4, 5.4, 1.2, 1.2, -Math.PI / 2);
    // 식당
    for (const [x, z] of [[-21.5, 18], [-21.5, 22], [-14.4, 18], [-14.4, 22]]) { table(x, z, 2.6, 0.95, 1 + (x > -18 ? 1 : 0) + (z > 20 ? 2 : 0)); for (const s of [-1, 1]) for (const k of [-0.7, 0.6]) if (rnd() > 0.22) seat(x + k + rnd(-0.15, 0.15), z + s * 0.85, (s > 0 ? Math.PI : 0) + rnd(-0.5, 0.5) + Math.PI, rnd() > 0.75); }
    box(-17.5, 25.3, 7, 1, 0.8, steel); decor(-17.5, 1.02, 25.3, 7.1, 0.05, 0.9, cream); decor(-17.5, 0.5, 24.88, 6.8, 0.7, 0.03, paint); for (let i = 0; i < 6; i++) decor(-20.4 + i * 1.16, 0.5, 24.86, 0.03, 0.7, 0.03, steel); decor(-17.5, 0.3, 24.72, 7, 0.03, 0.22, steel);
    [-20.2, -19.2, -18.2, -16.6, -15.4].forEach((x, i) => { shape(x, 1.05 + (i % 2 ? 0.14 : 0.2), 25.36, new THREE.CylinderGeometry(0.26, 0.24, i % 2 ? 0.28 : 0.4, 22), steel); shape(x + (i === 3 ? 0.2 : 0), 1.07 + (i % 2 ? 0.29 : 0.41), 25.36, new THREE.CylinderGeometry(0.1, 0.27, 0.04, 22), dark, 0, i === 3 ? 0.5 : 0); }); for (const x of [-20.8, -14.2]) decor(x, 1.6, 25.1, 0.04, 1.1, 0.04, steel); decor(-17.5, 1.75, 25.1, 6.7, 0.04, 0.4, steel); decor(-17.5, 1.5, 24.95, 6.6, 0.42, 0.015, glass).castShadow = false; for (let i = 0; i < 5; i++) { rod(v(-19.6 + i * 0.9, 2.55, 25.7), v(-19.6 + i * 0.9, 2.15, 25.7), 0.012, steel, 6); shape(-19.6 + i * 0.9, 2.12, 25.68, new THREE.SphereGeometry(0.07, 12, 8, 0, 7, 1.5, 1.7), steel); } decor(-17.8, 2.56, 25.72, 4.4, 0.05, 0.05, steel);
    box(-9, 24.6, 1.4, 1.9, 1.2, cream); decor(-9.72, 1.22, 24.6, 0.03, 1.24, 1.12, pillow); decor(-9.72, 0.3, 24.6, 0.03, 0.5, 1.12, pillow); for (const [y, h] of [[1.15, 0.5], [0.45, 0.16]]) decor(-9.77, y, 24.15, 0.05, h, 0.04, steel); decor(-9.74, 1.7, 24.85, 0.02, 0.2, 0.16, dark); prop('bag', -9.3, 0, 22.9, 1, 1.3); prop('bag', -9, 0, 22.2, 2.6, 1.1); onFloor('dirt', -18, 20, 8); papers(-17, 20, 3, 8);
    // 물 치료실: 욕조와 샤워
    const tub = (x, z, full) => { solid(x, z, 1, 0.68, 2); const o = decor(x, 0.32, z, 0.92, 0.6, 1.94, cream); for (const [a, b, w, d] of [[0.47, 0, 0.1, 2.05], [-0.47, 0, 0.1, 2.05], [0, 0.98, 1.02, 0.1], [0, -0.98, 1.02, 0.1]]) decor(x + a, 0.65, z + b, w, 0.08, d, pillow); decor(x, 0.623, z, 0.82, 0.01, 1.84, full ? slime : dark); rod(v(x, 0.6, z - 1.1), v(x, 1.15, z - 1.1), 0.025, steel); rod(v(x, 1.15, z - 1.1), v(x, 1.12, z - 0.8), 0.022, steel); };
    tub(11.5, 17.4); tub(14, 17.4, true); tub(20.6, 17.4); tub(23.3, 17.4, false); lampAt(14, 17.6, 0x58ff6a, 5, 1.1); for (const x of [10.4, 13, 15.6]) { rod(v(x, 0.4, 25.825), v(x, 2.4, 25.825), 0.02, steel); rod(v(x, 2.4, 25.825), v(x, 2.35, 25.35), 0.018, steel); shape(x, 2.32, 25.33, new THREE.CylinderGeometry(0.03, 0.09, 0.06, 14), steel); }
    for (const x of [11.7, 14.3]) { decor(x, 1.05, 25.1, 0.08, 2.1, 1.5, tile); solid(x, 25.1, 0.12, 2.1, 1.5); } curtain(16.4, 16, 19, 16, 0.6, sheet); chair(18.6, 22.8, 2); bed(24.9, 24.4, 0, 1); cart(21.5, 25.2, 0); onFloor('drag', 17, 20.5, 5, 1.5, 0.4); onFloor('dirt', 13, 21, 6); onWall('splash', 25.8, 1.8, 19, 1.6, 1.6, -Math.PI / 2);
    // 가장 오래된 병실 (뒤 왼쪽 끝)
    for (const [x, z, t, d] of [[-24.7, -24.7, 0, 1], [-21.6, -24.7, 0, 0], [-15, -24.7, 0, 2], [-11.4, -24.7, 0, 0], [-24.8, -17.4, Math.PI / 2, 0], [-12.4, -15.6, -Math.PI / 2, 1]]) bed(x, z, t, d); bed(-18.4, -20.6, 0.5, 1); curtain(-23.1, -25.8, -23.1, -23, 0.9); curtain(-13.2, -25.8, -13.2, -23, 0.7, sheet); drip(-22.6, -24.4); drip(-17.5, -21.4); chair(-14.4, -20.6, 1.8, true); locker(-22.6, -14.45, Math.PI, 4); onWall('tally', -9 + 0.83, 1.9, -17, 2, 1, -Math.PI / 2); onFloor('pool', -18.3, -19, 2.4); onFloor('dirt', -18, -21, 8);
    // 뒷문 앞: 무너진 계단과 쌓아 올린 가구
    for (let i = 0; i < 9; i++) { decor(-5.6, 0.17 * (i + 1) - 0.09, -19.2 - i * 0.32, 3.6, 0.18, 0.34, plaster); } solid(-5.6, -20.6, 3.6, 0.95, 3.2); solid(-5.6, -23.8, 3.8, H, 3.6); decor(-5.6, 1.75, -23.9, 3.7, 3.5, 3.6, plaster); for (let i = 0; i < 22; i++) decor(-5.6 + rnd(-1.8, 1.8), rnd(0.9, 2.1) - i * 0.02, -21.6 + rnd(-0.5, 0.9), rnd(0.3, 0.9), rnd(0.15, 0.4), rnd(0.3, 0.8), any([plaster, blue])).rotation.set(rnd(0, 1), rnd(0, 3), rnd(0, 1));
    desk(1.2, -24.8, 0.0); prop('desk', 1.3, 0.8, -24.9, 0.12, 0.98); solid(1.2, -24.8, 2, 1.6, 0.95); bed(3.4, -24.4, 0); locker(5.6, -25.4, 0, 3); seat(0.6, -23.6, 1, true); prop('bag', 6.8, 0, -24.9, 1, 1.3); chair(5.8, -17, 2.2); onFloor('drag', 0.6, -18.6, 6, 1.7, 1.5); onWall('out', 3.9, 1.9, -14.17, 2.4, 1.2, Math.PI);
    // 수술실: 수술대와 큰 수술등, 시체 보관함
    { const x = 17, z = -20.4; solid(x, z, 0.95, 0.95, 2.1); decor(x, 0.4, z, 0.4, 0.8, 0.6, steel); decor(x, 0.86, z, 0.86, 0.09, 2.05, steel); shape(x, 0.94, z, decorKit.soft(0.8, 0.09, 1.95, 0.04), sheet); const o = new THREE.Mesh(new THREE.PlaneGeometry(0.75, 1.3), marks.pool); o.position.set(x, 0.99, z); o.rotation.x = -Math.PI / 2; group.add(o); for (const q of [-0.5, 0.5]) decor(x, 0.99, z + q, 0.9, 0.025, 0.08, brown);
      rod(v(x, H, z), v(x, 2.75, z), 0.04, steel); shape(x, 2.62, z, new THREE.CylinderGeometry(0.2, 0.62, 0.2, 28), cream); shape(x, 2.51, z, new THREE.CylinderGeometry(0.58, 0.58, 0.03, 28), tubes[0]).castShadow = false; lampAt(x, z, 0xf2fbff, 20, 2.3); drip(x - 0.9, z - 0.9); cart(x + 1.5, z + 0.3, Math.PI / 2, true); onFloor('pool', x + 0.6, z + 1.2, 2.6); onFloor('drag', x + 0.6, z + 3.8, 5, 1.5, 1.5); }
    solid(24.9, -20, 1.6, 2.4, 8.4); decor(24.95, 1.2, -20, 1.5, 2.4, 8.3, steel); for (let r = 0; r < 3; r++) for (let k = 0; k < 7; k++) { decor(24.17, 0.42 + r * 0.78, -23.5 + k * 1.17, 0.05, 0.72, 1.1, cream); decor(24.12, 0.42 + r * 0.78, -23.5 + k * 1.17, 0.05, 0.05, 0.3, dark); } decor(23.4, 0.82, -21.16, 1.7, 0.05, 1, steel); solid(23.4, -21.16, 1.6, 0.86, 1); shape(23.35, 0.93, -21.16, decorKit.soft(1.6, 0.2, 0.62, 0.09, 0, 0.05), sheet);
    cart(11.4, -25.2, 0, true); rack(8.7, -16, Math.PI / 2); cart(20.6, -25.2, 0); box(13.8, -25.3, 1.6, 0.92, 0.8, steel); prop('medbox', 13.8, 0.93, -25.3, 0.3, 1); chair(10.2, -22.4, 1.1); onWall('splash', 14.4, 1.8, -14.17, 1.6, 1.6, Math.PI); onWall('leak', 20, 2.5, -25.83, 1.6, 2, 0);
    // 벽을 타고 흐른 물 얼룩
    for (const [x, z, t] of [[-2.33, 11.4, 1.57], [2.33, 4.2, -1.57], [-2.33, -5, 1.57], [2.33, -12.6, -1.57], [-16, 2.33, 3.14], [21.5, 2.33, 3.14], [-22, -2.33, 0], [12.5, -2.33, 0], [-7.83, 16, 1.57], [7.83, 24, -1.57], [-25.83, 14.8, 1.57], [-9, 25.83, 3.14], [-7.83, -16.5, 1.57]]) onWall('leak', x, 2.6, z, 1.5, 1.8, t);
    for (let i = 0; i < 24; i++) onFloor('dirt', rnd(-24, 24), rnd(-24, 24), rnd(2.5, 5));

    // ----- 큰 방 가운데: 서서 숨을 기둥, 엎어 놓은 식탁, 올라가는 작업대 -----
    const pillar = (x, z, low = blue, w = 0.72) => {
      solid(x, z, w, H, w); decor(x, 0.675, z, w, 1.35, w, low); decor(x, (1.35 + H) / 2, z, w, H - 1.35, w, plaster); decor(x, 0.065, z, w + 0.05, 0.13, w + 0.05, dark); decor(x, 1.36, z, w + 0.03, 0.06, w + 0.03, paint); decor(x, H - 0.11, z, w + 0.24, 0.22, w + 0.24, plaster);
      for (const a of [-1, 1]) for (const b of [-1, 1]) decor(x + a * w / 2, 0.75, z + b * w / 2, 0.045, 1.2, 0.045, steel); // 모서리를 감싼 쇠
    };
    pillar(-18, 20, tile); pillar(-2.5, 17.3, tile); pillar(-2.5, 21.9, tile); pillar(12.3, 21.4, tile); pillar(-17, 8.4); pillar(-17.4, -9.6); pillar(-21.2, -6); pillar(-20.8, -19.2); pillar(-15.2, -18); pillar(-2, -18); pillar(13.4, -19.4, tile);
    onWall('leak', -18, 2.55, 20.37, 0.7, 1.7, 0); onWall('hands', -2.5, 1.45, 21.53, 0.66, 0.66, Math.PI); onWall('leak', -17.4, 2.55, -9.23, 0.7, 1.7, 0); onWall('hands', -20.43, 1.5, -19.2, 0.66, 0.66, Math.PI / 2);
    const fallen = (x, z, along, s) => { // 옆으로 엎어 놓은 식탁. s: 다리가 있는 쪽
      const L = 2.5, h = 0.95, X = along === 'x', b = (u, y, o, w, hh, d, m) => decor(X ? x + u : x + o, y, X ? z + o : z + u, X ? w : d, hh, X ? d : w, m);
      solid(x, z, X ? L : 0.22, h, X ? 0.22 : L); b(0, h / 2, 0, L, h, 0.045, cream); b(0, h / 2, s * 0.03, L - 0.04, h - 0.03, 0.03, steel);
      for (const u of [-1, 1]) { for (const y of [0.13, h - 0.13]) b(u * (L / 2 - 0.14), y, s * 0.38, 0.05, 0.05, 0.7, steel); b(u * (L / 2 - 0.14), h / 2, s * 0.6, 0.035, h - 0.26, 0.035, steel); }
    };
    fallen(-11.2, 20.3, 'z', 1); fallen(-22, -21.4, 'x', -1); fallen(5.6, -19, 'z', 1);
    { // 물 치료실의 작업대: 상자를 밟고 올라감. 아래는 천으로 가림
      const x = 17.9, z = 20.1, w = 3, d = 1.5, h = 1.6; solid(x, z, w, h, d);
      for (let i = 0; i < 6; i++) decor(x, h - 0.03, z - d / 2 + 0.125 + i * 0.25, w + (i % 2 ? 0.16 : 0.04), 0.05, 0.235, rack2);
      for (const a of [-1, 1]) for (const b of [-1, 1]) rod(v(x + a * (w / 2 - 0.05), 0, z + b * (d / 2 - 0.05)), v(x + a * (w / 2 - 0.05), h - 0.05, z + b * (d / 2 - 0.05)), 0.028, steel, 10);
      for (const b of [-1, 1]) { rod(v(x - w / 2 + 0.05, 0.2, z + b * (d / 2 + 0.01)), v(x + w / 2 - 0.05, h - 0.2, z + b * (d / 2 + 0.01)), 0.018, steel, 8); rod(v(x + w / 2 - 0.05, 0.2, z + b * (d / 2 + 0.01)), v(x - w / 2 + 0.05, h - 0.2, z + b * (d / 2 + 0.01)), 0.018, steel, 8); }
      const drape = (cx, cz, l, turn) => { const geo = new THREE.PlaneGeometry(l, h - 0.1, Math.round(l * 14), 4), p = geo.attributes.position; for (let i = 0; i < p.count; i++) { const u = p.getX(i), low = 0.5 - p.getY(i) / (h - 0.1); p.setZ(i, Math.sin(u * 11 + Math.sin(u * 4) * 1.5) * (0.012 + low * 0.03)); } geo.computeVertexNormals(); shape(cx, h / 2 - 0.02, cz, geo, sheet, turn).material.side = THREE.DoubleSide; };
      drape(x, z - d / 2 + 0.07, w - 0.1, 0); drape(x, z + d / 2 - 0.07, w - 0.1, 0); drape(x - w / 2 + 0.07, z, d - 0.1, Math.PI / 2); drape(x + w / 2 - 0.07, z, d - 0.1, Math.PI / 2);
      box(x - w / 2 - 0.42, z + 0.2, 0.8, 0.8, 0.9, rack2); for (const y of [0.04, 0.4, 0.76]) for (const s of [-1, 1]) decor(x - w / 2 - 0.42, y, z + 0.2 + s * 0.455, 0.82, 0.07, 0.02, rust); // 밟고 올라가는 상자
      prop('carton', x + 1.05, h, z + 0.3, 0.4, 1.1); solid(x + 1.05, z + 0.3, 0.55, h + 0.4, 0.5, h); prop('medbox', x + 0.95, h, z - 0.4, 1.1, 0.9);
    }

    { // 휴게실 위층: 높은 벽과 깨진 천창, 벽을 따라 도는 쇠 난간 복도, 사다리
      const { x0, x1, z0, z1, H: top } = HALL, C = window.createClimbs(THREE, { building, solid }), { ladder, deck, brace, mats: Q } = C, cx = (x0 + x1) / 2, cz = (z0 + z1) / 2, wx = x1 - x0, wz = z1 - z0;
      for (const [x, z, w, d] of [[cx, z0 - 0.15, wx + 0.6, 0.3], [cx, z1 + 0.15, wx + 0.6, 0.3], [x0 - 0.15, cz, 0.3, wz], [x1 + 0.15, cz, 0.3, wz]]) { decor(x, (H + top) / 2, z, w, top - H, d, plaster); const inX = x + (w < 1 ? Math.sign(cx - x) * 0.16 : 0), inZ = z + (d < 1 ? Math.sign(cz - z) * 0.16 : 0); decor(inX, H + 0.1, inZ, w < 1 ? 0.06 : wx, 0.22, d < 1 ? 0.06 : wz, paint).castShadow = false; decor(inX, top - 0.12, inZ, w < 1 ? 0.06 : wx, 0.24, d < 1 ? 0.06 : wz, dark).castShadow = false; }
      // 천창: 쇠살 사이로 밤하늘이 보이고, 몇 장은 깨짐
      const sx = 7.2, sz = 4.6, sky = new THREE.Mesh(new THREE.PlaneGeometry(sx, sz).rotateX(Math.PI / 2), new THREE.MeshStandardMaterial({ color: 0x0b1622, emissive: 0x6f93b8, emissiveIntensity: 0.3, roughness: 0.2 })); sky.position.set(cx, top + 0.34, cz); group.add(sky);
      for (const [a, b, c, d] of [[x0, x1, z0, cz - sz / 2], [x0, x1, cz + sz / 2, z1], [x0, cx - sx / 2, cz - sz / 2, cz + sz / 2], [cx + sx / 2, x1, cz - sz / 2, cz + sz / 2]]) decor((a + b) / 2, top + 0.05, (c + d) / 2, b - a, 0.1, d - c, plate).castShadow = false;
      solid(cx, cz, wx + 0.6, top + 1, wz + 0.6, top); for (const s of [-1, 1]) { decor(cx + s * sx / 2, top + 0.18, cz, 0.12, 0.4, sz, dark); decor(cx, top + 0.18, cz + s * sz / 2, sx, 0.4, 0.12, dark); } for (let k = 1; k < 6; k++) decor(cx - sx / 2 + sx * k / 6, top + 0.24, cz, 0.05, 0.1, sz, steel); for (let k = 1; k < 3; k++) decor(cx, top + 0.24, cz - sz / 2 + sz * k / 3, sx, 0.08, 0.05, steel);
      for (const z of [cz - 3.9, cz + 3.9]) { decor(cx, top - 0.18, z, wx, 0.3, 0.16, rust); } for (const z of [6, 11]) for (const e of [-0.6, 0.6]) rod(v(-19 + e, 6.2, z), v(-19 + e, top, z), 0.012, dark, 5);
      decor(-17, (H + top) / 2, 8.4, 0.72, top - H, 0.72, plaster); solid(-17, 8.4, 0.72, top, 0.72, H);
      // 난간 복도: 서쪽과 남쪽 벽을 따라 돎
      deck(x0, -24, z0 + 0.02, 12.1, 3.5, { mat: Q.green, open: [['e', 3.9, 4.7], ['s'], ['w'], ['n']] }); deck(x0, x1, 12.1, z1, 3.5, { mat: Q.green, open: [['n', x0, -24], ['n', -13.4, -12.6], ['s'], ['w'], ['e']] });
      for (const z of [3.2, 5.8, 8.2, 10.6]) brace(Q.dark, [x0, 2.55, z], [-24.1, 3.36, z], 0.035); for (let x = -23; x < -12; x += 2.6) brace(Q.dark, [x, 2.75, z1], [x, 3.36, 12.2], 0.035);
      ladder(-24, 4.3, 'w', 3.5, { mat: Q.green, land: 0.85 }); ladder(-13, 12.1, 's', 3.5, { mat: Q.green, land: 0.8 });
      // 위층에 있던 것: 닫힌 문 둘, 넘어진 의자 대신 상자와 이불 더미, 창살 창문
      for (const [x, z, t] of [[x0 + 0.04, 7.6, Math.PI / 2], [-18.4, z1 - 0.04, Math.PI]]) { const side = t === Math.PI; decor(x, 4.75, z, side ? 1.3 : 0.08, 2.5, side ? 0.08 : 1.3, paint); decor(x, 4.7, z, side ? 1.08 : 0.12, 2.34, side ? 0.12 : 1.08, steel); decor(x, 5.3, z, side ? 0.34 : 0.14, 0.46, side ? 0.14 : 0.34, black); }
      for (const x of [-22.4, -15.2]) { decor(x, 5.2, z0 + 0.03, 1.7, 1.5, 0.05, pane); for (let u = -0.8; u < 0.85; u += 0.2) decor(x + u, 5.2, z0 + 0.09, 0.025, 1.5, 0.025, dark); for (const s of [-1, 1]) { decor(x, 5.2 + s * 0.79, z0 + 0.07, 1.9, 0.1, 0.14, cream); decor(x + s * 0.9, 5.2, z0 + 0.07, 0.1, 1.6, 0.14, cream); } }
      prop('carton', -25.3, 3.5, 11.2, 0.3, 1.2); prop('medbox', -14.6, 3.5, 13.4, 0.8, 1); prop('bag', -21.2, 3.5, 13.3, 1.2, 1.1); onWall('leak', -20.6, 5.7, z1 - 0.02, 2, 2.4, Math.PI); onWall('leak', x0 + 0.02, 5.6, 4.6, 1.8, 2.4, Math.PI / 2); onWall('leak', -18.6, 5.8, z0 + 0.02, 2.4, 2.2, 0); onWall('hands', -16.2, 4.9, z1 - 0.02, 0.8, 0.8, Math.PI);
      C.finish();
    }

    // 반쯤 내려오다 멈춘 셔터. 밑으로 미끄러지거나 앉아서 지나감
    for (const [x, z] of [[17.5, 7.5], [-8, 7.5]]) {
      const w = 2.9, y0 = 1.25, n = Math.round((H - 0.42 - y0) / 0.115), s = (H - 0.42 - y0) / n;
      for (const e of [-1, 1]) { const c = z + e * (w / 2 + 0.35); solid(x, c, 0.34, H, 0.7); decor(x, 0.675, c, 0.34, 1.35, 0.7, blue); decor(x, (1.35 + H) / 2, c, 0.34, H - 1.35, 0.7, plaster); decor(x, 0.065, c, 0.39, 0.13, 0.75, dark); decor(x, H / 2 - 0.1, z + e * (w / 2 - 0.02), 0.16, H - 0.2, 0.09, steel); }
      solid(x, z, 0.3, H, w, y0, { low: true });
      for (let k = 0; k < n; k++) decor(x + (k % 2 ? 0.008 : -0.008), y0 + 0.05 + s * (k + 0.5), z, 0.05, s * 0.9, w - 0.1, k % 5 === 3 ? rust : steel);
      decor(x, y0 + 0.04, z, 0.09, 0.09, w - 0.08, dark); decor(x, H - 0.21, z, 0.42, 0.42, w + 0.1, paint);
    }

    const chairs = put.schoolchair; delete put.schoolchair;
    kit.place(group, put); const old = new Set(group.children); kit.place(group, { schoolchair: chairs }); chairMesh = group.children.filter((m) => !old.has(m));
    for (const m of chairMesh) { m.boundingSphere.radius += 6; m.instanceMatrix.setUsage(THREE.DynamicDrawUsage); } tidy();
    // 방 이름표
    for (const [text, x, z, t] of [['휴게실', -17.4, 2.33, Math.PI], ['3 병실', -4.6, 2.33, Math.PI], ['1 병실', -16.4, -2.33, 0], ['치료실', -8.4, -2.33, 0], ['창고', 8.4, -2.33, 0], ['실험실 · 출입 금지', 19.7, -2.33, 0], ['감시실', 7.3, 2.33, Math.PI], ['독방 1', 13.3, 2.33, Math.PI], ['독방 2', 15.7, 2.33, Math.PI], ['독방 3', 21.2, 2.33, Math.PI]])
      sign(x, 2.2, z, text.length > 6 ? 1.1 : 0.7, 0.26, t, label([[text, text.length > 6 ? 74 : 100]], text.length > 6 ? '#5a1614' : '#1d3b3a', '#dfe6da'), 0.35);
    sign(0, H - 0.52, 13.8, 2.8, 0.4, 0, label([['←  병실      진료 · 수술  ↑      실험실  →', 25]], '#17302f', '#cfdad2'), 0.4);
    // ----- 길 안내: 바닥 안내선, 가운데 네거리 표시, 복도마다 다른 색 띠, 벽 게시물 -----
    {
      let s2 = 77; const r2 = (a = 0, b = 1) => { s2 = (s2 * 16807) % 2147483647; return a + s2 / 2147483647 * (b - a); };
      const RED = '#8a2f28', BLUE = '#34566f', GOLD = '#94743a', GREEN = '#3b6b52', FONT = '"Malgun Gothic", sans-serif';
      const worn = (c, w, h, n) => { c.globalCompositeOperation = 'destination-out'; for (let i = 0; i < n; i++) { c.fillStyle = `rgba(0,0,0,${r2(0.25, 0.9)})`; c.beginPath(); c.ellipse(r2(0, w), r2(0, h), r2(1, 13), r2(1, 6), r2(0, 3), 0, 7); c.fill(); } c.globalCompositeOperation = 'source-over'; };
      const lane = Object.fromEntries([['red', RED], ['blue', BLUE], ['gold', GOLD], ['green', GREEN]].map(([k, color]) => [k, mark(512, 64, (c) => { c.fillStyle = color; c.fillRect(0, 0, 512, 64); worn(c, 512, 64, 150); }, 0.85)]));
      for (const m of Object.values(lane)) m.map.wrapS = THREE.RepeatWrapping;
      const strip = (m, w, h) => { const o = new THREE.Mesh(new THREE.PlaneGeometry(w, h), m), uv = o.geometry.attributes.uv, k = r2(); for (let i = 0; i < 4; i++) uv.setX(i, uv.getX(i) * w / 2.2 + k); o.receiveShadow = true; group.add(o); return o; };
      const line = (m, x0, z0, x1, z1) => { const flat = Math.abs(x1 - x0) > Math.abs(z1 - z0), o = strip(m, Math.hypot(x1 - x0, z1 - z0) + 0.11, 0.11); o.position.set((x0 + x1) / 2, 0.017, (z0 + z1) / 2); o.rotation.set(-Math.PI / 2, 0, flat ? 0 : Math.PI / 2); };
      const path = (m, ...p) => { for (let i = 2; i < p.length; i += 2) line(m, p[i - 2], p[i - 1], p[i], p[i + 1]); };
      path(lane.blue, -0.4, 24.6, -0.4, 1.95); path(lane.blue, -1.95, 0.2, -24, 0.2); // 병실 쪽(서쪽)
      path(lane.red, 0, 24.6, 0, 1.95); path(lane.red, 0, -1.95, 0, -20.5, 9.5, -20.5); // 수술실 쪽(북쪽)
      path(lane.gold, 0.4, 24.6, 0.4, 1.95); path(lane.gold, 1.95, 0.2, 24, 0.2); // 독방과 실험실 쪽(동쪽)
      // 가운데 네거리: 어느 쪽에 무엇이 있는지 바닥에 크게
      const cross = mark(1024, 1024, (c) => {
        c.translate(512, 512); c.fillStyle = 'rgba(205,204,186,0.9)'; c.beginPath(); c.arc(0, 0, 500, 0, 7); c.fill();
        [['수술실', RED], ['독방 · 실험실', GOLD], ['현관', GREEN], ['병실 · 휴게실', BLUE]].forEach(([text, color], i) => { c.save(); c.rotate(i * Math.PI / 2); c.fillStyle = color; c.beginPath(); c.arc(0, 0, 484, -Math.PI * 0.75 + 0.02, -Math.PI * 0.25 - 0.02); c.arc(0, 0, 170, -Math.PI * 0.25 - 0.05, -Math.PI * 0.75 + 0.05, true); c.fill(); c.fillStyle = '#e6e3d2'; c.font = `900 ${text.length > 4 ? 72 : 100}px ${FONT}`; c.textAlign = 'center'; c.fillText(text, 0, -262); c.beginPath(); c.moveTo(0, -462); c.lineTo(66, -372); c.lineTo(-66, -372); c.fill(); c.restore(); });
        c.fillStyle = '#7c1f1a'; c.fillRect(-34, -110, 68, 220); c.fillRect(-110, -34, 220, 68); c.setTransform(1, 0, 0, 1, 0, 0); worn(c, 1024, 1024, 900);
      }, 0.92);
      { const o = new THREE.Mesh(new THREE.PlaneGeometry(3.8, 3.8), cross); o.position.set(0, 0.018, 0); o.rotation.x = -Math.PI / 2; o.receiveShadow = true; group.add(o); }
      // 게시물 그림 여덟 장 (가로 4, 세로 2)
      const sheetMat = mark(1024, 640, (c) => {
        const page = (i, color, draw) => { c.save(); c.translate((i % 4) * 256, Math.floor(i / 4) * 320); c.beginPath(); c.moveTo(12, 10); for (const [x, y] of [[244, 12], [246, 270 + r2(0, 30)], [200 + r2(-20, 20), 306], [120, 300 + r2(-12, 8)], [14, 308]]) c.lineTo(x, y); c.closePath(); c.fillStyle = color; c.fill(); c.clip(); draw(); for (let k = 0; k < 7; k++) { const x = r2(0, 256), y = r2(0, 320), r = r2(30, 90), f = c.createRadialGradient(x, y, 0, x, y, r); f.addColorStop(0, 'rgba(70,52,22,0.3)'); f.addColorStop(1, 'rgba(70,52,22,0)'); c.fillStyle = f; c.fillRect(0, 0, 256, 320); } c.restore(); };
        const say = (t, y, size, color = '#23282a') => { c.fillStyle = color; c.font = `800 ${size}px ${FONT}`; c.textAlign = 'center'; c.fillText(t, 128, y); };
        const lines = (y, n, gap = 22) => { c.fillStyle = 'rgba(40,44,46,0.55)'; for (let k = 0; k < n; k++) c.fillRect(32, y + k * gap, r2(120, 192), 5); };
        page(0, '#c9c4a8', () => { say('환자 규칙', 58, 38, '#7c1f1a'); say('1. 뛰지 않기', 112, 25); say('2. 소리 내지 않기', 150, 25); say('3. 문 열지 않기', 188, 25); lines(216, 3); });
        page(1, '#b9c6c2', () => { say('조용히', 270, 50, '#1f4a5c'); c.fillStyle = '#1f4a5c'; c.beginPath(); c.arc(128, 120, 78, 0, 7); c.fill(); c.fillStyle = '#c8b79a'; c.beginPath(); c.ellipse(128, 122, 42, 52, 0, 0, 7); c.fill(); c.fillStyle = '#1b1e20'; c.fillRect(103, 108, 14, 6); c.fillRect(139, 108, 14, 6); c.fillRect(112, 146, 32, 5); c.fillStyle = '#d9c9ab'; c.fillRect(122, 126, 12, 62); });
        page(2, '#cfcab4', () => { say('찾습니다', 52, 42, '#7c1f1a'); c.fillStyle = '#77766a'; c.fillRect(62, 72, 132, 138); c.fillStyle = '#2b2c2a'; c.beginPath(); c.ellipse(128, 128, 30, 38, 0, 0, 7); c.fill(); c.beginPath(); c.ellipse(128, 214, 60, 46, 0, Math.PI, 0); c.fill(); lines(228, 3, 20); });
        page(3, '#c6c8b6', () => { say('하루 일과', 52, 36, '#1f4a5c'); c.strokeStyle = '#3a4042'; c.lineWidth = 3; for (let k = 0; k < 7; k++) { c.beginPath(); c.moveTo(26, 78 + k * 34); c.lineTo(230, 78 + k * 34); c.stroke(); } c.beginPath(); c.moveTo(96, 78); c.lineTo(96, 282); c.stroke(); ['일어나기', '약 먹기', '치료', '점심', '약 먹기', '잠자기'].forEach((t, k) => { c.font = `700 20px ${FONT}`; c.fillStyle = '#2b3032'; c.textAlign = 'left'; c.fillText(t, 108, 102 + k * 34); c.fillText([7, 8, 10, 12, 18, 20][k] + '시', 38, 102 + k * 34); }); });
        page(4, '#d2cdb8', () => { say('12월', 48, 38, '#7c1f1a'); for (let k = 0; k < 31; k++) { const x = 34 + (k % 7) * 31, y = 92 + Math.floor(k / 7) * 42; c.font = `700 19px ${FONT}`; c.fillStyle = '#33383a'; c.textAlign = 'center'; c.fillText(k + 1, x, y); if (k < 19) { c.strokeStyle = '#7c1f1acc'; c.lineWidth = 4; c.beginPath(); c.moveTo(x - 11, y - 18); c.lineTo(x + 11, y + 4); c.stroke(); } } });
        page(5, '#d6d0bb', () => { c.lineCap = 'round'; c.lineWidth = 6; c.strokeStyle = '#2a4f7a'; c.strokeRect(50, 130, 110, 110); c.beginPath(); c.moveTo(40, 134); c.lineTo(105, 70); c.lineTo(170, 134); c.stroke(); c.strokeStyle = '#1c1c1c'; for (const [x, h] of [[196, 60], [222, 44]]) { c.beginPath(); c.arc(x, 236 - h, 12, 0, 7); c.moveTo(x, 248 - h); c.lineTo(x, 262 - h / 3); c.moveTo(x - 14, 226 - h / 4); c.lineTo(x + 14, 226 - h / 4); c.stroke(); } c.strokeStyle = '#a02a22'; c.beginPath(); for (let a = 0; a < 40; a++) c.lineTo(205 + Math.cos(a) * a * 0.7, 60 + Math.sin(a) * a * 0.7); c.stroke(); });
        page(6, '#b7c3a9', () => { say('손을', 80, 60, '#255238'); say('씻으세요', 140, 50, '#255238'); c.fillStyle = '#3f7f9c'; for (const [x, y] of [[80, 200], [128, 220], [176, 200]]) { c.beginPath(); c.moveTo(x, y - 34); c.quadraticCurveTo(x + 26, y + 10, x, y + 24); c.quadraticCurveTo(x - 26, y + 10, x, y - 34); c.fill(); } });
        page(7, '#cbbf9e', () => { say('출입 금지', 70, 44, '#7c1f1a'); c.strokeStyle = '#7c1f1a'; c.lineWidth = 20; c.beginPath(); c.arc(128, 180, 66, 0, 7); c.moveTo(82, 134); c.lineTo(174, 226); c.stroke(); });
      }, 1);
      sheetMat.transparent = false; sheetMat.alphaTest = 0.5; sheetMat.depthWrite = true;
      const cork = flat(0x4f4030, { roughness: 0.95 });
      const at = (p, side, y, off, o) => { const w = p.fixed + side * (T / 2 + off); o.position.set(p.along === 'x' ? p.c : w, y, p.along === 'x' ? w : p.c); return p.along === 'x' ? (side > 0 ? 0 : Math.PI) : side * Math.PI / 2; };
      const poster = (p, side, y, i, size, off = 0.012) => { const o = new THREE.Mesh(new THREE.PlaneGeometry(size * 0.8, size), sheetMat), uv = o.geometry.attributes.uv; for (let k = 0; k < 4; k++) uv.setXY(k, ((i % 4) + uv.getX(k)) / 4, 1 - (Math.floor(i / 4) + 1 - uv.getY(k)) / 2); o.rotation.set(0, at(p, side, y, off, o), r2(-0.05, 0.05), 'YXZ'); o.receiveShadow = true; group.add(o); };
      const busy = [...group.children].filter((m) => m.isMesh && m.geometry.type === 'PlaneGeometry' && Object.values(marks).includes(m.material)).map((m) => m.position);
      const open = (p, side, w) => { // 가구와 낙서가 없는 벽만
        const a = p.fixed + side * 0.2, b = p.fixed + side * 0.75, lo = Math.min(a, b), hi = Math.max(a, b), x0 = p.along === 'x' ? p.c - w / 2 : lo, x1 = p.along === 'x' ? p.c + w / 2 : hi, z0 = p.along === 'x' ? lo : p.c - w / 2, z1 = p.along === 'x' ? hi : p.c + w / 2;
        return !building.boxes.some((q) => !q.cameraOnly && q.h > 1.15 && q.y0 < 2.4 && q.x0 < x1 && q.x1 > x0 && q.z0 < z1 && q.z1 > z0) && !busy.some((q) => Math.abs(q.x - (p.along === 'x' ? p.c : p.fixed)) < (p.along === 'x' ? w / 2 + 0.7 : 0.6) && Math.abs(q.z - (p.along === 'x' ? p.fixed : p.c)) < (p.along === 'x' ? 0.6 : w / 2 + 0.7));
      };
      let n = 0;
      for (const [along, fixed, a, b] of runs) {
        // 복도 벽의 색 띠
        if (Math.abs(fixed) === 2.5) { const m = along === 'x' ? (a < 0 ? lane.blue : lane.gold) : a < 0 ? lane.red : lane.green, side = -Math.sign(fixed), p = { along, fixed, c: (a + b) / 2 }, o = strip(m, b - a, 0.16); o.rotation.y = at(p, side, 1.52, 0.006, o); }
        if (Math.abs(fixed) < 20.5 && Math.abs(fixed) > 8.3 && a >= 2.5 && b <= 14 && along === 'z' && fixed > 0) continue; // 솜을 댄 독방
        for (const side of Math.abs(fixed) === X ? [-Math.sign(fixed)] : [1, -1]) {
          if (along === 'x' && fixed === 14 && a > 8 && side < 0) continue; if (along === 'x' && fixed === 2.5 && a > 8 && side > 0) continue;
          for (let c = a + 1.5 + r2(0, 1); c < b - 1.4; c += r2(3.4, 5.4)) {
            const p = { along, fixed, c }; if (holesAt.some(([w, f, q, r]) => w === along && f === fixed && c + 1.15 > q && c - 1.15 < r) || !open(p, side, 1.7)) continue;
            if (n++ % 3 || c - a < 2.2 || b - c < 2.2) { poster(p, side, 1.95 + r2(-0.08, 0.1), n * 5 % 8, r2(0.62, 0.8)); if (r2() > 0.55) { p.c += 0.72; poster(p, side, 1.9 + r2(-0.1, 0.1), (n * 5 + 3) % 8, 0.5); } }
            else { // 게시판
              const o = decor(0, 0, 0, 1.62, 1.02, 0.05, cork); o.rotation.y = at(p, side, 2, 0.026, o); o.castShadow = false;
              for (const [y, h, x, w] of [[0.52, 0.05, 0, 1.7], [-0.52, 0.05, 0, 1.7], [0, 1.02, -0.83, 0.05], [0, 1.02, 0.83, 0.05]]) { const f = decor(0, 0, 0, w, h, 0.08, steel); f.rotation.y = at({ ...p, c: p.c + x }, side, 2 + y, 0.04, f); f.castShadow = false; }
              for (const k of [-0.52, 0, 0.5]) poster({ ...p, c: c + k + r2(-0.04, 0.04) }, side, 2 + r2(-0.1, 0.1), Math.floor(r2(0, 8)), r2(0.46, 0.62), 0.06);
            }
          }
        }
      }
      // 이름표가 없던 방
      for (const [text, x, z, t] of [['식당', -7.82, 16.6, Math.PI / 2], ['물 치료실', 7.82, 16.6, -Math.PI / 2], ['2 병실', -7.82, -18.7, Math.PI / 2], ['수술실', 7.82, -18.7, -Math.PI / 2]]) sign(x, 2.2, z, 0.9, 0.3, t, label([[text, 90]], '#1d3b3a', '#dfe6da'), 0.35);
    }
    for (const m of group.children) if (m.isMesh && !m.isInstancedMesh && m.geometry.index && m.geometry.attributes.uv) m.userData.still = true;
    for (const m of tanks) m.userData.still = false; scr.userData.still = false;
    kit.bake(group);
    group.traverse((m) => { if (m.isMesh && m.material.transparent) m.castShadow = false; });

    // 가까운 등만 실제로 비춤. 불빛 수가 늘 같아서 화면이 멈칫하지 않음
    for (let i = 0; i < 5; i++) { const l = new THREE.PointLight(0xffffff, 0, 13, 1.35); l.position.set(0, 2, i); group.add(l); pool.push({ l, at: null, k: 0 }); }
    // 떠다니는 먼지
    const n = 260, pos = new Float32Array(n * 3); for (let i = 0; i < n; i++) pos.set([rnd(-7, 7), rnd(0.1, H), rnd(-7, 7)], i * 3);
    const dg = new THREE.BufferGeometry(); dg.setAttribute('position', new THREE.BufferAttribute(pos, 3)); motes = new THREE.Points(dg, new THREE.PointsMaterial({ color: 0xcfe0dc, size: 0.013, transparent: true, opacity: 0.4, depthWrite: false })); motes.frustumCulled = false; group.add(motes);
  }

  // ----- 밀리고 넘어지는 의자 -----
  const seats = [], M = new THREE.Matrix4(), Q = new THREE.Quaternion(), Q2 = new THREE.Quaternion(), AX = new V3(), UPV = new V3(0, 1, 0), LEFT = new V3(1, 0, 0), PV = new V3(), SV = new V3(0.92, 0.92, 0.92); let chairMesh = [];
  const link = { push: null, sound: null }; // game.js가 벽에서 밀어내기와 소리를 넣어 줌
  function setSeat(s, i) {
    Q.setFromAxisAngle(UPV, s.turn); let y = 0;
    if (s.down) { Q.multiply(Q2.setFromAxisAngle(LEFT, -1.5)); y = 0.26; }
    else if (s.tip > 0) { Q.premultiply(Q2.setFromAxisAngle(AX.set(s.az, 0, -s.ax), s.tip)); y = Math.sin(s.tip) * 0.25; }
    M.compose(PV.set(s.x, y, s.z), Q, SV); for (const m of chairMesh) { m.setMatrixAt(i, M); m.instanceMatrix.needsUpdate = true; }
  }
  function tidy() { seats.forEach((s, i) => { Object.assign(s, { x: s.x0, z: s.z0, vx: 0, vz: 0, spin: 0, tip: 0, tipV: 0, ax: 0, az: 1, busy: false, quiet: 0 }); s.turn = s.turn0 ??= s.turn; setSeat(s, i); }); }
  function knock(s, vx, vz, over) { // over: 넘어질 만큼 세게
    const l = Math.hypot(vx, vz) || 1; s.vx = vx; s.vz = vz; s.spin = (Math.random() - 0.5) * l * 1.4; s.busy = true;
    if (over && !s.down && !s.tip) { s.ax = vx / l; s.az = vz / l; s.tip = 0.01; s.tipV = 2.2 + l * 0.25; }
    if (link.sound && s.quiet <= 0) { s.quiet = 0.35; link.sound(s, Math.min(1, l / 7), false); }
  }
  function moveSeats(dt, bodies) {
    seats.forEach((s, i) => {
      s.quiet -= dt;
      for (const b of bodies) {
        if (b.y > 0.7) continue;
        const dx = s.x - b.x, dz = s.z - b.z, d2 = dx * dx + dz * dz, r = 0.5;
        if (d2 >= r * r || d2 < 1e-6) continue;
        const d = Math.sqrt(d2), nx = dx / d, nz = dz / d, into = b.vx * nx + b.vz * nz, fast = Math.hypot(b.vx, b.vz);
        s.x += nx * (r - d); s.z += nz * (r - d); s.busy = true;
        if (into > 0.4 && s.vx * nx + s.vz * nz < into) knock(s, nx * into * 0.95 + b.vx * 0.15, nz * into * 0.95 + b.vz * 0.15, fast > 6.5 || b.big);
      }
      if (!s.busy) return;
      const v = Math.hypot(s.vx, s.vz), slow = Math.max(0, v - 9 * dt) / (v || 1); s.vx *= slow; s.vz *= slow; s.x += s.vx * dt; s.z += s.vz * dt; s.turn += s.spin * dt; s.spin *= Math.exp(-5 * dt);
      if (s.tip > 0 && s.tip < 1.5) { s.tipV += Math.sin(s.tip) * 14 * dt; s.tip = Math.min(1.5, s.tip + s.tipV * dt); if (s.tip === 1.5 && link.sound) link.sound(s, 0.8, true); }
      PV.set(s.x, 0, s.z); link.push?.(PV, 0.24); if (Math.abs(PV.x - s.x) + Math.abs(PV.z - s.z) > 0.001) { s.x = PV.x; s.z = PV.z; s.vx *= 0.5; s.vz *= 0.5; }
      setSeat(s, i); s.busy = v > 0.05 || Math.abs(s.spin) > 0.05 || (s.tip > 0 && s.tip < 1.5);
    });
  }
  function shotSeats(from, dir, reach) { // 총알이 지나간 의자가 튕김
    for (const s of seats) { const x = s.x - from.x, y = 0.45 - from.y, z = s.z - from.z, t = x * dir.x + y * dir.y + z * dir.z; if (t < 0.3 || t > reach + 0.3) continue; const ex = x - dir.x * t, ey = y - dir.y * t, ez = z - dir.z * t; if (ex * ex + ez * ez < 0.07 && Math.abs(ey) < 0.42) knock(s, dir.x * 2.6, dir.z * 2.6, true); }
  }
  function blastSeats(p, r) { for (const s of seats) { const x = s.x - p.x, z = s.z - p.z, d = Math.hypot(x, z) || 0.1; if (d < r) { const k = 9 * (1 - d / r) + 1.5; knock(s, x / d * k, z / d * k, true); } } }

  const pool = []; let motes = null, sortWait = 0;
  const blink = (t, k) => { const a = Math.sin(t * 23 + k * 9) * Math.sin(t * 7.3 + k * 4) * Math.sin(t * 1.7 + k * 3); return a > 0.12 ? 0.12 : a > 0.05 ? 0.55 : 1; }; // 깜빡이는 형광등
  function update(dt, time, at) {
    const on = [1, blink(time, 1), blink(time * 0.8, 5)];
    tubes.forEach((m, i) => { m.emissiveIntensity = 3.2 * on[i]; });
    slime.emissiveIntensity = 0.55 + Math.sin(time * 1.7) * 0.12; snow.map.offset.set(Math.random(), Math.random());
    if ((sortWait -= dt) <= 0) {
      sortWait = 0.2;
      for (const f of fixtures) f.d = Math.hypot(f.x - at.x, f.z - at.z);
      fixtures.sort((a, b) => a.d - b.d); const near = fixtures.slice(0, pool.length);
      for (const p of pool) if (p.at && !near.includes(p.at)) p.off = true;
      for (const f of near) if (!pool.some((p) => p.at === f)) { const p = pool.find((q) => !q.at); if (p) { p.at = f; p.k = 0; p.off = false; p.l.position.set(f.x, f.y, f.z); p.l.color.copy(f.color); } } else pool.find((p) => p.at === f).off = false;
    }
    for (const p of pool) { p.k = Math.max(0, Math.min(1, p.k + dt * (p.off ? -5 : 5))); p.l.intensity = p.at ? p.at.power * p.k * (p.at.bulb > 0 ? on[p.at.bulb] : 1) : 0; if (p.off && !p.k) p.at = null; }
    if (motes) { motes.position.set(at.x, 0, at.z); motes.rotation.y = time * 0.02; motes.position.y = Math.sin(time * 0.3) * 0.12; }
  }
  return { seats, link, tidy, moveSeats, shotSeats, blastSeats, kit, build, update, fixtures, H, X, Z };
};
