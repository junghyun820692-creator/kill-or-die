// 맵을 짓는 도구: 재질, 상자 모으기, 창문 그림, 나무, 불빛 번짐. 도시(city.js)와 대전 맵(arenas.js)이 같이 씀
window.cityPhotos = (THREE) => window.cityPhotosDone ??= (async () => {
  const TEX = window.CITY_TEX; if (!TEX) throw new Error('models/city-tex.js 파일이 없어요');
  const photo = {};
  await Promise.all(Object.entries(TEX).map(async ([id, t]) => {
    photo[id] = {};
    for (const [k, name] of [['c', 'map'], ['n', 'normalMap'], ['r', 'roughnessMap']]) { const x = photo[id][name] = await PICTURES.texture(THREE, t[k]); x.wrapS = x.wrapT = THREE.RepeatWrapping; x.anisotropy = 8; if (k === 'c') x.colorSpace = THREE.SRGBColorSpace; x.needsUpdate = true; }
  }));
  delete window.CITY_TEX; return photo;
})();
window.createBuilder = function (THREE, { lobbyKit, houseKit, photo, seed }) {
  const V3 = THREE.Vector3;
  let G, M;
  const rnd = (a = 0, b = 1) => { seed = (seed * 16807) % 2147483647; return a + seed / 2147483647 * (b - a); };
  const pick = (l) => l[Math.floor(rnd() * l.length)];
  const surface = (id, meters, extra) => {
    if (!photo[id]) return lobbyKit.surface(id, meters, extra);
    const o = {}; for (const [k, t] of Object.entries(photo[id])) { o[k] = t.clone(); o[k].repeat.set(1 / meters, 1 / meters); }
    return new THREE.MeshStandardMaterial({ name: id, ...o, roughness: 1, ...extra });
  };
  const flat = (color, extra) => new THREE.MeshStandardMaterial({ color, roughness: 0.75, ...extra });
  const canvas = (w, h) => { const c = document.createElement('canvas'); c.width = w; c.height = h; return [c, c.getContext('2d')]; };
  const picture = (c, color = true) => { const t = new THREE.CanvasTexture(c); if (color) t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8; return t; };
  const FONT = '"Malgun Gothic", "Apple SD Gothic Neo", sans-serif';

  // 창문 그림 16가지: 앞의 9개는 꺼진 창, 뒤의 7개는 불 켜진 창
  function windowArt() {
    const [c, g] = canvas(1024, 1024), [e, l] = canvas(1024, 1024); l.fillStyle = '#000'; l.fillRect(0, 0, 1024, 1024);
    for (let i = 0; i < 16; i++) {
      const x = (i % 4) * 256, y = Math.floor(i / 4) * 256, lit = i >= 9, q = g.createLinearGradient(x, y, x + 120, y + 256);
      g.save(); g.beginPath(); g.rect(x, y, 256, 256); g.clip();
      if (lit) {
        const [a, b] = [['#ffd79a', '#e8a35a'], ['#fff0cf', '#e9c98a'], ['#ffc678', '#c97f3a'], ['#eaf3ff', '#b9cbe0']][i % 4];
        q.addColorStop(0, a); q.addColorStop(1, b); g.fillStyle = q; g.fillRect(x, y, 256, 256);
        g.fillStyle = 'rgba(70,40,20,.35)'; g.fillRect(x, y + 196, 256, 60); // 방 안의 가구
        if (i % 3 === 0) { g.fillRect(x + 150, y + 110, 70, 90); g.fillStyle = 'rgba(255,255,255,.5)'; g.fillRect(x + 160, y + 120, 50, 34); }
        if (i % 3 === 1) { g.beginPath(); g.ellipse(x + 90, y + 170, 34, 44, 0, 0, 7); g.fill(); g.fillRect(x + 84, y + 180, 12, 40); g.fillStyle = 'rgba(255,240,200,.9)'; g.beginPath(); g.moveTo(x + 150, y + 60); g.lineTo(x + 206, y + 60); g.lineTo(x + 190, y + 26); g.lineTo(x + 166, y + 26); g.fill(); }
        if (i % 3 === 2) { g.fillStyle = 'rgba(40,25,20,.75)'; g.beginPath(); g.arc(x + 128, y + 116, 20, 0, 7); g.fill(); g.beginPath(); g.ellipse(x + 128, y + 192, 42, 58, 0, 0, 7); g.fill(); } // 창가에 선 사람
        g.fillStyle = 'rgba(200,120,70,.55)'; const w = 26 + (i * 13) % 40; g.fillRect(x, y, w, 256); g.fillRect(x + 256 - w, y, w, 256);
        g.fillStyle = 'rgba(90,45,20,.18)'; for (let k = 0; k < w; k += 8) { g.fillRect(x + k, y, 3, 256); g.fillRect(x + 253 - k, y, 3, 256); }
      } else {
        q.addColorStop(0, '#4c5d72'); q.addColorStop(0.45, '#28323f'); q.addColorStop(1, '#151b23'); g.fillStyle = q; g.fillRect(x, y, 256, 256);
        g.fillStyle = 'rgba(225,190,165,.17)'; g.beginPath(); g.moveTo(x + 20 + i * 13, y); g.lineTo(x + 110 + i * 13, y); g.lineTo(x + 20 + i * 4, y + 256); g.lineTo(x - 60 + i * 4, y + 256); g.fill();
        if (i % 3 === 0) { g.fillStyle = 'rgba(190,186,176,.5)'; for (let k = 0; k < 90 + i * 14; k += 11) g.fillRect(x, y + k, 256, 8); } // 블라인드
        if (i % 3 === 1) { g.fillStyle = 'rgba(150,140,130,.42)'; g.fillRect(x, y, 66, 256); g.fillRect(x + 190, y, 66, 256); }
      }
      g.restore();
      if (lit) { l.drawImage(c, x, y, 256, 256, x, y, 256, 256); }
      for (const o of [g, l]) { // 창틀
        o.strokeStyle = o === l ? '#000' : ['#d9d6cd', '#3a3f45', '#6b5442', '#b9bfc4'][i % 4]; o.lineWidth = 20; o.strokeRect(x + 8, y + 8, 240, 240); o.lineWidth = 9;
        o.beginPath(); o.moveTo(x + 128, y); o.lineTo(x + 128, y + 256); if (i % 2) { o.moveTo(x, y + 88); o.lineTo(x + 256, y + 88); } o.stroke();
      }
    }
    return new THREE.MeshStandardMaterial({ map: picture(c), emissiveMap: picture(e), emissive: 0xffffff, emissiveIntensity: 1.25, roughness: 0.18, metalness: 0.1 });
  }
  // ---------- 오래 쓴 흔적: 한 장이 2미터. 색은 재질의 색과 곱해짐. rnd()의 차례가 바뀌지 않게 따로 뽑음 ----------
  const worn = {};
  function wear(kind) { // vinyl: 체조 매트, paint: 칠한 쇠, canvas: 천막 천
    if (worn[kind]) return worn[kind];
    const W = 1024, [c, g] = canvas(W, W), [d, b] = canvas(W, W); let s = kind.length * 7919 + 11; const r = (lo = 0, hi = 1) => { s = (s * 16807) % 2147483647; return lo + s / 2147483647 * (hi - lo); };
    g.fillStyle = '#ececec'; g.fillRect(0, 0, W, W); b.fillStyle = '#808080'; b.fillRect(0, 0, W, W);
    const round = (x, y, q, f) => { for (const dx of [-W, 0, W]) for (const dy of [-W, 0, W]) if (x + dx + q > 0 && x + dx - q < W && y + dy + q > 0 && y + dy - q < W) f(x + dx, y + dy); };
    const blot = (h, x, y, q, color, a) => round(x, y, q, (X, Y) => { const k = h.createRadialGradient(X, Y, 0, X, Y, q); k.addColorStop(0, `rgba(${color},${a})`); k.addColorStop(0.55, `rgba(${color},${a * 0.55})`); k.addColorStop(1, `rgba(${color},0)`); h.fillStyle = k; h.fillRect(X - q, Y - q, q * 2, q * 2); });
    const line = (h, x, y, len, turn, width, color) => round(x, y, len, (X, Y) => { h.strokeStyle = color; h.lineWidth = width; h.beginPath(); h.moveTo(X, Y); h.quadraticCurveTo(X + Math.cos(turn) * len / 2 + r(-5, 5), Y + Math.sin(turn) * len / 2 + r(-5, 5), X + Math.cos(turn) * len, Y + Math.sin(turn) * len); h.stroke(); });
    for (let i = 0; i < 60; i++) blot(g, r(0, W), r(0, W), r(60, 210), i % 3 ? '96,84,70' : '255,255,255', r(0.05, 0.17));
    if (kind === 'paint') {
      for (let i = 0; i < 150; i++) line(g, r(0, W), r(0, W), r(12, 90), r(0, 6.3), r(0.8, 2.2), `rgba(${i % 2 ? '60,52,46' : '255,255,255'},${r(0.12, 0.4)})`);
      for (let i = 0; i < 110; i++) { const x = r(0, W), y = r(0, W), q = r(2, 10), n = 7, a = Array.from({ length: n }, () => r(0.5, 1.1)); round(x, y, q * 2, (X, Y) => { for (const [h, color, k] of [[g, 'rgba(70,42,28,.85)', 1], [b, '#4a4a4a', 1]]) { h.fillStyle = color; h.beginPath(); a.forEach((v, j) => h.lineTo(X + Math.cos(j / n * 6.283) * q * v * k, Y + Math.sin(j / n * 6.283) * q * v * k * 0.8)); h.fill(); } }); if (i % 3 === 0) { const k = g.createLinearGradient(0, y, 0, y + q * 9); k.addColorStop(0, 'rgba(104,58,30,.4)'); k.addColorStop(1, 'rgba(104,58,30,0)'); g.fillStyle = k; g.fillRect(x - q * 0.4, y, q * 0.8, q * 9); } } // 칠이 벗겨진 곳과 흘러내린 녹물
    } else if (kind === 'vinyl') {
      for (let i = 0; i < 70; i++) blot(b, r(0, W), r(0, W), r(30, 120), i % 2 ? '30,30,30' : '225,225,225', r(0.12, 0.34)); for (let i = 0; i < 34; i++) { const x = i % 2 ? r(0, W) : (i % 4 ? W / 2 : 0) + r(-30, 40), y = r(0, W), t = r(-0.35, 0.35), len = r(50, 130); for (const w of [22, 14, 7]) line(b, x, y, len, t, w, 'rgba(40,40,40,.07)'); } // 푹 꺼진 곳과 부드러운 주름
      for (let i = 0; i < 80; i++) line(g, r(0, W), r(0, W), r(14, 80), r(-0.4, 0.4), r(2, 7), `rgba(${i % 3 ? '40,36,34' : '235,235,235'},${r(0.07, 0.24)})`); // 신발에 쓸린 자국
      for (const x of [0, W / 2]) for (const [h, a, e] of [[g, 'rgba(20,20,24,.5)', 'rgba(255,255,255,.28)'], [b, '#303030', '#b8b8b8']]) { h.fillStyle = a; h.fillRect(x + 6, 0, 5, W); h.fillStyle = e; h.fillRect(x + 12, 0, 3, W); for (let y = 0; y < W; y += 16) { h.fillStyle = 'rgba(235,235,225,.6)'; h.fillRect(x + 19, y, 2, 9); } } // 1미터마다 박음질
      { const k = g.createLinearGradient(0, W, 0, W - 190); k.addColorStop(0, 'rgba(92,72,50,.75)'); k.addColorStop(0.35, 'rgba(92,72,50,.32)'); k.addColorStop(1, 'rgba(92,72,50,0)'); g.fillStyle = k; g.fillRect(0, W - 190, W, 190); for (let i = 0; i < 90; i++) blot(g, r(0, W), W - r(4, 120), r(5, 22), '88,68,46', r(0.2, 0.5)); } // 바닥에서 튄 흙
    } else {
      for (let y = 0; y < W; y += 4) { b.fillStyle = `rgba(${y % 8 ? 0 : 255},${y % 8 ? 0 : 255},${y % 8 ? 0 : 255},.12)`; b.fillRect(0, y, W, 2); b.fillRect(y, 0, 2, W); }
      for (let i = 0; i < 26; i++) { const x = r(0, W), t = 1.57 + r(-0.25, 0.25), len = r(200, 500); line(b, x, r(0, W), len, t, r(10, 26), `rgba(${i % 2 ? '30,30,30' : '230,230,230'},.16)`); line(g, x, r(0, W), len, t, r(8, 24), `rgba(${i % 2 ? '50,46,42' : '255,255,255'},.07)`); }
      for (let i = 0; i < 24; i++) blot(g, r(0, W), r(0, W), r(12, 60), '84,76,60', r(0.1, 0.3));
    }
    const o = { map: picture(c), bumpMap: picture(d, false), bumpScale: { paint: 1.2, vinyl: 2.2, canvas: 1.6 }[kind] };
    for (const t of [o.map, o.bumpMap]) { t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(0.5, 0.5); }
    return worn[kind] = o;
  }
  // ---------- 모양 모으기: 같은 재질끼리, 구역마다 하나로 ----------
  const piles = new Map();
  const pile = (mat, x, z) => { const k = `${mat}|${Math.floor((x + 78) / 39)}|${Math.floor((z + 78) / 39)}`; let p = piles.get(k); if (!p) piles.set(k, p = { mat, pos: [], nor: [], uv: [], idx: [] }); return p; };
  const n0 = new V3(), a0 = new V3(), b0 = new V3();
  // 네 점으로 된 면 (왼쪽 아래, 오른쪽 아래, 오른쪽 위, 왼쪽 위). uv: [u0, v0, u1, v1], 없으면 1미터가 1칸
  function face(mat, p, uv) {
    const cx = (p[0][0] + p[2][0]) / 2, cz = (p[0][2] + p[2][2]) / 2, o = pile(mat, cx, cz), i = o.pos.length / 3;
    a0.set(p[1][0] - p[0][0], p[1][1] - p[0][1], p[1][2] - p[0][2]); b0.set(p[3][0] - p[0][0], p[3][1] - p[0][1], p[3][2] - p[0][2]); n0.crossVectors(a0, b0).normalize();
    const w = a0.length(), h = b0.length(), at = Math.abs(n0.y) > 0.9 ? [p[0][0], -p[0][2]] : [Math.abs(n0.x) > 0.7 ? -p[0][2] * Math.sign(n0.x) : p[0][0] * Math.sign(n0.z || 1), p[0][1]];
    const [u0, v0, u1, v1] = uv || [at[0], at[1], at[0] + w, at[1] + h];
    for (const q of p) { o.pos.push(...q); o.nor.push(n0.x, n0.y, n0.z); } o.uv.push(u0, v0, u1, v0, u1, v1, u0, v1); o.idx.push(i, i + 1, i + 2, i, i + 2, i + 3);
  }
  function box(mat, x, y, z, w, h, d, turn = 0, skip = '') { // y: 가운데 높이. skip: 안 보이는 면 (t 위, b 아래)
    const c = Math.cos(turn), s = Math.sin(turn), q = (a, b, e) => [x + (a * c + e * s) * 1, y + b, z + (-a * s + e * c)];
    const X = w / 2, Y = h / 2, Z = d / 2;
    face(mat, [q(-X, -Y, Z), q(X, -Y, Z), q(X, Y, Z), q(-X, Y, Z)]); face(mat, [q(X, -Y, -Z), q(-X, -Y, -Z), q(-X, Y, -Z), q(X, Y, -Z)]);
    face(mat, [q(X, -Y, Z), q(X, -Y, -Z), q(X, Y, -Z), q(X, Y, Z)]); face(mat, [q(-X, -Y, -Z), q(-X, -Y, Z), q(-X, Y, Z), q(-X, Y, -Z)]);
    if (!skip.includes('t')) face(mat, [q(-X, Y, Z), q(X, Y, Z), q(X, Y, -Z), q(-X, Y, -Z)]); if (!skip.includes('b')) face(mat, [q(-X, -Y, -Z), q(X, -Y, -Z), q(X, -Y, Z), q(-X, -Y, Z)]);
  }
  function add(mat, geo, x, y, z, ry = 0, scale = 1, rx = 0) { // 둥근 모양 넣기
    const m = new THREE.Matrix4().compose(new V3(x, y, z), new THREE.Quaternion().setFromEuler(new THREE.Euler(rx, ry, 0, 'YXZ')), typeof scale === 'number' ? new V3(scale, scale, scale) : scale), nm = new THREE.Matrix3().getNormalMatrix(m), o = pile(mat, x, z), from = o.pos.length / 3, P = geo.attributes, v = new V3();
    for (let i = 0; i < P.position.count; i++) { v.fromBufferAttribute(P.position, i).applyMatrix4(m); o.pos.push(v.x, v.y, v.z); v.fromBufferAttribute(P.normal, i).applyMatrix3(nm).normalize(); o.nor.push(v.x, v.y, v.z); o.uv.push(P.uv.getX(i), P.uv.getY(i)); }
    if (geo.index) for (const i of geo.index.array) o.idx.push(from + i); else for (let i = 0; i < P.position.count; i++) o.idx.push(from + i);
  }

  // 벽 한 면. side: 'n' 'e' 's' 'w' 는 바라보는 쪽. from~to: 벽을 따라간 자리 (밖에서 볼 때 왼쪽에서 오른쪽)
  const SIDES = { s: [0, 1], n: [0, -1], e: [1, 0], w: [-1, 0] };
  function wallFrame(b, side) {
    const [nx, nz] = SIDES[side], len = nx ? b.z1 - b.z0 : b.x1 - b.x0, rx = nz, rz = -nx; // 오른쪽 방향
    const cx = nx > 0 ? b.x1 : nx < 0 ? b.x0 : (b.x0 + b.x1) / 2, cz = nz > 0 ? b.z1 : nz < 0 ? b.z0 : (b.z0 + b.z1) / 2;
    const at = (u, y, out) => [cx + rx * u + nx * out, y, cz + rz * u + nz * out], turn = Math.atan2(nx, nz);
    return {
      len, nx, nz, at, turn,
      quad: (mat, u, y, w, h, out, uv) => face(mat, [at(u - w / 2, y - h / 2, out), at(u + w / 2, y - h / 2, out), at(u + w / 2, y + h / 2, out), at(u - w / 2, y + h / 2, out)], uv),
      bar: (mat, u, y, w, h, out, thick) => { const p = at(u, y, out + thick / 2); box(mat, p[0], y, p[2], w, h, thick, turn); },
    };
  }
  const cyl = (a, b, h, n = 18) => new THREE.CylinderGeometry(a, b, h, n);

  function soften(g) { // 완만하게 이어진 면은 둥글게, 꺾인 면은 또렷하게 보이는 법선
    g.computeVertexNormals(); const P = g.attributes.position, N = g.attributes.normal, at = new Map(), key = (i) => `${Math.round(P.getX(i) * 500)},${Math.round(P.getY(i) * 500)},${Math.round(P.getZ(i) * 500)}`, own = Float32Array.from(N.array);
    for (let i = 0; i < P.count; i++) { const k = key(i); if (!at.has(k)) at.set(k, []); at.get(k).push(i); }
    for (const l of at.values()) for (const i of l) { let x = 0, y = 0, z = 0; for (const j of l) if (own[i * 3] * own[j * 3] + own[i * 3 + 1] * own[j * 3 + 1] + own[i * 3 + 2] * own[j * 3 + 2] > 0.72) { x += own[j * 3]; y += own[j * 3 + 1]; z += own[j * 3 + 2]; } const n = Math.hypot(x, y, z) || 1; N.setXYZ(i, x / n, y / n, z / n); }
  }
  // ---------- 나무 ----------
  function leafArt() {
    const [c, g] = canvas(256, 256);
    for (let i = 0; i < 90; i++) { const a = rnd(0, 6.28), r = Math.sqrt(rnd()) * 104, x = 128 + Math.cos(a) * r, y = 128 + Math.sin(a) * r; g.save(); g.translate(x, y); g.rotate(rnd(0, 6.28)); g.fillStyle = `hsl(${rnd(78, 108)} ${rnd(28, 46)}% ${rnd(18, 36)}%)`; g.beginPath(); g.moveTo(-15, 0); g.quadraticCurveTo(0, -11, 15, 0); g.quadraticCurveTo(0, 11, -15, 0); g.fill(); g.strokeStyle = 'rgba(210,225,160,.25)'; g.lineWidth = 1; g.beginPath(); g.moveTo(-13, 0); g.lineTo(13, 0); g.stroke(); g.restore(); }
    return new THREE.MeshStandardMaterial({ map: picture(c), alphaTest: 0.35, side: THREE.DoubleSide, roughness: 0.85 });
  }
  function treeGeo(big) {
    const wood = [], leaf = { pos: [], nor: [], uv: [], idx: [] }, limb = (from, to, a, b) => { const d = to.clone().sub(from), g = cyl(b, a, d.length(), 7).toNonIndexed(); g.translate(0, d.length() / 2, 0); g.applyQuaternion(new THREE.Quaternion().setFromUnitVectors(new V3(0, 1, 0), d.normalize())); g.translate(from.x, from.y, from.z); wood.push(g); };
    const h = big ? 2.7 : 2.3, top = new V3(rnd(-0.15, 0.15), h, rnd(-0.15, 0.15)), heart = new V3(top.x, h + (big ? 1.7 : 1.2), top.z), R = big ? 2.3 : 1.55;
    limb(new V3(0, -0.1, 0), top, big ? 0.24 : 0.14, big ? 0.16 : 0.09);
    for (let i = 0; i < 6; i++) { const a = i * 1.05 + rnd(0, 0.5), e = new V3(top.x + Math.cos(a) * R * 0.62, h + rnd(0.7, 1.9) * (big ? 1.2 : 0.9), top.z + Math.sin(a) * R * 0.62); limb(top.clone().setY(h - rnd(0, 0.6)), e, big ? 0.1 : 0.06, 0.025); }
    for (let i = 0; i < (big ? 150 : 95); i++) {
      const d = new V3(rnd(-1, 1), rnd(-0.75, 1), rnd(-1, 1)); if (d.lengthSq() > 1) { i--; continue; } d.normalize().multiplyScalar(R * (0.45 + 0.55 * Math.sqrt(rnd()))); d.y *= 0.78;
      const p = heart.clone().add(d), q = new THREE.Quaternion().setFromEuler(new THREE.Euler(rnd(-1.2, 1.2), rnd(0, 6.28), rnd(-0.6, 0.6))), s = rnd(0.5, 0.85) * (big ? 1.15 : 0.85), k = leaf.pos.length / 3, n = d.clone().normalize();
      for (const [a, b] of [[-1, -1], [1, -1], [1, 1], [-1, 1]]) { const v = new V3(a * s, b * s, 0).applyQuaternion(q).add(p); leaf.pos.push(v.x, v.y, v.z); leaf.nor.push(n.x, n.y * 0.7 + 0.3, n.z); leaf.uv.push((a + 1) / 2, (b + 1) / 2); } leaf.idx.push(k, k + 1, k + 2, k, k + 2, k + 3);
    }
    const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(leaf.pos, 3)); g.setAttribute('normal', new THREE.Float32BufferAttribute(leaf.nor, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(leaf.uv, 2)); g.setIndex(leaf.idx);
    const w = new THREE.BufferGeometry(); for (const [k, n] of [['position', 3], ['normal', 3], ['uv', 2]]) { const a = new Float32Array(wood.reduce((s, q) => s + q.attributes.position.count * n, 0)); let o = 0; for (const q of wood) { a.set(q.attributes[k].array, o); o += q.attributes[k].array.length; } w.setAttribute(k, new THREE.BufferAttribute(a, n)); }
    return [w, g];
  }

  function instanced(geo, mat, list, shadow = true) { // list: [x, y, z, turn, scale]
    const m = new THREE.InstancedMesh(geo, mat, list.length), M4 = new THREE.Matrix4(), q = new THREE.Quaternion(), e = new THREE.Euler();
    list.forEach(([x, y, z, t = 0, s = 1], i) => m.setMatrixAt(i, M4.compose(new V3(x, y, z), q.setFromEuler(e.set(0, t, 0)), new V3(s, s, s)))); m.castShadow = shadow; m.receiveShadow = true; m.computeBoundingSphere(); G.add(m); return m;
  }
  const flatRect = (mat, x0, x1, z0, z1, y) => { for (let x = x0; x < x1 - 0.01; x += 39) for (let z = z0; z < z1 - 0.01; z += 39) { const a = Math.min(x1, x + 39), b = Math.min(z1, z + 39); face(mat, [[x, y, b], [a, y, b], [a, y, z], [x, y, z]]); } };
  function scaleUV(g, k) { const u = g.attributes.uv; for (let i = 0; i < u.count; i++) u.setXY(i, u.getX(i) * k, u.getY(i) * k); return g; }

  let leaf = null;
  function plant(trees) { // trees: [x, y, z, 돌리기, 크기, 큰 나무면 1]
    if (!leaf) leaf = leafArt(); for (const big of [0, 1]) { const l = trees.filter((t) => t[5] === big), [w, f] = treeGeo(big); for (const half of [0, 1]) { const q = l.filter((t, i) => (t[0] > 0 ? 1 : 0) === half); if (q.length) { instanced(w, M.bark, q); instanced(f, leaf, q); } } }
  }
  function flush(bare = []) { // bare: 그림자를 만들지 않을 재질
    for (const o of piles.values()) { const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(o.pos, 3)); g.setAttribute('normal', new THREE.Float32BufferAttribute(o.nor, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(o.uv, 2)); g.setIndex(o.idx); const m = new THREE.Mesh(g, M[o.mat]); m.castShadow = !['road', 'walk', 'grass', 'cobble', 'paint', 'yellow', 'win', 'shop', 'sign', 'warm', 'decal', 'spill', 'puddle', 'glassy', 'shade', 'view', 'pane', 'wire', ...bare].includes(o.mat); m.receiveShadow = true; G.add(m); }
    piles.clear();
  }
  let dots;
  function glow(lamps) { // lamps: [x, y, z, 크기]
    { const g = new THREE.BufferGeometry(), a = [], s = []; for (const [x, yy, z, size] of lamps) if (size) { a.push(x, yy, z); s.push(size); } g.setAttribute('position', new THREE.Float32BufferAttribute(a, 3)); g.setAttribute('size', new THREE.Float32BufferAttribute(s, 1));
      dots = new THREE.Points(g, new THREE.ShaderMaterial({ transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, uniforms: { tall: { value: 700 } }, vertexShader: 'attribute float size; uniform float tall; varying float far; void main() { vec4 p = modelViewMatrix * vec4(position, 1.0); gl_Position = projectionMatrix * p; gl_PointSize = min(size * tall / -p.z, 400.0); far = 1.0 - smoothstep(60.0, 130.0, -p.z); }', fragmentShader: 'varying float far; void main() { float d = length(gl_PointCoord - 0.5) * 2.0; float a = pow(max(0.0, 1.0 - d), 2.6) * 0.5 * far; gl_FragColor = vec4(vec3(1.0, 0.72, 0.4) * a, a); }' })); dots.frustumCulled = false; dots.onBeforeRender = (r, sc, cam) => { dots.material.uniforms.tall.value = r.domElement.height / (2 * Math.tan(cam.fov * Math.PI / 360)); }; G.add(dots); }
    return dots;
  }
  return { rnd, pick, surface, flat, canvas, picture, FONT, windowArt, wear, face, box, add, wallFrame, cyl, soften, instanced, flatRect, scaleUV, plant, flush, glow, into: (group, mats) => { G = group; M = mats; } };
};
