// 도시 가게의 유리창. 유리 안쪽에 진짜 방이 있는 것처럼, 보는 자리에 따라 안이 다르게 보임 (방을 짓지 않고 화면에서 계산해서 빠름)
// 그림은 모두 여기서 직접 그림. 칸: 가로 2, 세로 4 (편의점, 빵집, 카페, 서점, 꽃집, 옷가게, 약국, 분식집)
window.createShopGlass = (THREE, canvas, picture, FONT) => {
  let seed = 4711; const rnd = (a = 0, b = 1) => { seed = (seed * 16807) % 2147483647; return a + seed / 2147483647 * (b - a); }, pick = (l) => l[Math.floor(rnd() * l.length)];
  const W = 1024, H = 512, [back, g0] = canvas(W * 2, H * 4), [mid, g1] = canvas(W * 2, H * 4); let g;
  const grad = (x, w, stops) => { const f = g.createLinearGradient(x, 0, x + w, 0); stops.forEach(([a, c]) => f.addColorStop(a, c)); return f; }, down = (y, h, a, b) => { const f = g.createLinearGradient(0, y, 0, y + h); f.addColorStop(0, a); f.addColorStop(1, b); return f; };
  const hsl = (h, s, l, a = 1) => `hsla(${h} ${s}% ${l}% / ${a})`, rect = (c, x, y, w, h) => { g.fillStyle = c; g.fillRect(x, y, w, h); }, oval = (c, x, y, a, b) => { g.fillStyle = c; g.beginPath(); g.ellipse(x, y, a, b, 0, 0, 7); g.fill(); };
  // 물건 하나. x: 왼쪽, y: 바닥
  const THING = {
    box(x, y, w, h, c) { rect(hsl(c, 48, 42), x, y - h, w, h); rect(hsl(c, 30, 84, 0.9), x + w * 0.12, y - h * 0.62, w * 0.76, h * 0.3); rect(hsl(c, 60, 25), x + w * 0.2, y - h * 0.52, w * 0.55, 2); rect(grad(x, w, [[0, 'rgba(255,255,255,.28)'], [0.2, 'rgba(255,255,255,0)'], [1, 'rgba(0,0,0,.42)']]), x, y - h, w, h); },
    bottle(x, y, w, h, c) { g.fillStyle = hsl(c, 55, 36); g.beginPath(); g.moveTo(x, y); g.lineTo(x, y - h * 0.62); g.quadraticCurveTo(x, y - h * 0.74, x + w * 0.34, y - h * 0.8); g.lineTo(x + w * 0.34, y - h * 0.93); g.lineTo(x + w * 0.66, y - h * 0.93); g.lineTo(x + w * 0.66, y - h * 0.8); g.quadraticCurveTo(x + w, y - h * 0.74, x + w, y - h * 0.62); g.lineTo(x + w, y); g.fill(); rect('#e9e7e0', x + w * 0.3, y - h, w * 0.4, h * 0.08); rect(hsl(c + 20, 25, 86), x, y - h * 0.5, w, h * 0.26); rect(grad(x, w, [[0, 'rgba(0,0,0,.35)'], [0.25, 'rgba(255,255,255,.45)'], [0.45, 'rgba(255,255,255,0)'], [1, 'rgba(0,0,0,.45)']]), x, y - h * 0.66, w, h * 0.66); },
    bag(x, y, w, h, c) { g.fillStyle = hsl(c, 62, 45); g.beginPath(); g.moveTo(x + 1, y); g.quadraticCurveTo(x - 2, y - h * 0.5, x + 2, y - h); g.lineTo(x + w - 2, y - h); g.quadraticCurveTo(x + w + 2, y - h * 0.5, x + w - 1, y); g.fill(); oval(hsl(c + 30, 70, 72), x + w / 2, y - h * 0.5, w * 0.3, h * 0.17); rect(grad(x, w, [[0, 'rgba(255,255,255,.1)'], [0.3, 'rgba(255,255,255,.35)'], [0.5, 'rgba(0,0,0,.05)'], [1, 'rgba(0,0,0,.4)']]), x, y - h, w, h); },
    book(x, y, w, h, c) { rect(hsl(c, rnd(20, 50), rnd(20, 46)), x, y - h, w, h); rect(hsl(45, 50, 70, 0.8), x, y - h * 0.84, w, 2); rect(hsl(45, 50, 70, 0.8), x, y - h * 0.2, w, 2); rect(grad(x, w, [[0, 'rgba(0,0,0,.4)'], [0.4, 'rgba(255,255,255,.2)'], [1, 'rgba(0,0,0,.45)']]), x, y - h, w, h); },
    loaf(x, y, w, h) { const l = rnd(38, 54), f = g.createRadialGradient(x + w * 0.45, y - h * 0.75, 1, x + w / 2, y - h * 0.4, w * 0.62); f.addColorStop(0, hsl(35, 70, l + 20)); f.addColorStop(0.55, hsl(28, 65, l)); f.addColorStop(1, hsl(20, 60, 20)); g.fillStyle = f; g.beginPath(); g.ellipse(x + w / 2, y - h * 0.4, w / 2, h * 0.45, 0, 0, 7); g.fill(); g.strokeStyle = hsl(38, 60, 74, 0.7); g.lineWidth = 2; for (const k of [0.32, 0.5, 0.68]) { g.beginPath(); g.moveTo(x + w * k - 3, y - h * 0.66); g.lineTo(x + w * k + 4, y - h * 0.4); g.stroke(); } },
    cup(x, y, w, h) { rect(grad(x, w, [[0, '#b9b2a6'], [0.3, '#fffdf6'], [1, '#8f877a']]), x, y - h, w, h); oval('#5b3a24', x + w / 2, y - h, w / 2, 3); },
    plant(x, y, w, h, c) { rect(grad(x, w, [[0, '#8a4a2c'], [0.3, '#c97b52'], [1, '#5c2e1a']]), x + w * 0.22, y - h * 0.3, w * 0.56, h * 0.3); for (let q = 0; q < 16; q++) { const a = rnd(-1.3, 1.3), r = rnd(0.3, 0.72) * h; g.strokeStyle = hsl(rnd(90, 130), 38, rnd(18, 38)); g.lineWidth = rnd(3, 6); g.beginPath(); g.moveTo(x + w / 2, y - h * 0.28); g.quadraticCurveTo(x + w / 2 + Math.sin(a) * r * 0.3, y - h * 0.3 - r * 0.6, x + w / 2 + Math.sin(a) * r * 0.7, y - h * 0.28 - Math.cos(a) * r); g.stroke(); } for (let q = 0; q < 13; q++) { const px = x + w * rnd(0.02, 0.98), py = y - h * rnd(0.52, 0.98), r = rnd(5, 9); for (let k = 0; k < 5; k++) oval(hsl(c + rnd(-8, 8), 70, rnd(52, 72)), px + Math.cos(k * 1.26) * r * 0.6, py + Math.sin(k * 1.26) * r * 0.6, r * 0.55, r * 0.5); oval('#f3cf5a', px, py, r * 0.3, r * 0.3); } },
    cloth(x, y, w, h, c) { const s = rnd(8, 45), l = rnd(18, 72); g.fillStyle = hsl(c, s, l); g.beginPath(); g.moveTo(x + w * 0.35, y - h); g.lineTo(x + w * 0.65, y - h); g.lineTo(x + w, y - h * 0.85); g.lineTo(x + w * 0.94, y - h * 0.1); g.lineTo(x + w * 0.06, y); g.lineTo(x, y - h * 0.85); g.fill(); for (let k = 0; k < 5; k++) rect(k % 2 ? 'rgba(0,0,0,.22)' : 'rgba(255,255,255,.12)', x + w * (0.1 + k * 0.17), y - h * 0.86, w * 0.09, h * 0.78); },
  };
  // 같은 물건을 여러 개씩 나란히 놓은 선반 한 줄
  function row(kinds, hues, x0, x1, y, h, wide) { rect(down(y - h, h, 'rgba(0,0,0,.5)', 'rgba(0,0,0,.08)'), x0, y - h, x1 - x0, h); for (let x = x0 + 5; x < x1 - 12;) { const k = pick(kinds), c = pick(hues) + rnd(-8, 8), w = wide * rnd(0.7, 1.3) * (k === 'book' ? 0.42 : 1), t = h * rnd(0.55, 0.9), n = k === 'book' ? 1 : Math.floor(rnd(2, 6)); for (let i = 0; i < n && x + w < x1 - 4; i++, x += w + 1.5) THING[k](x, y, w, t * rnd(0.98, 1.02), k === 'book' ? pick(hues) + rnd(-15, 15) : c); x += rnd(1, 7); } }
  function rack(kinds, hues, x0, x1, top, bottom, rows, board, wide) { const s = (bottom - top) / rows; for (let i = 0; i < rows; i++) { const y = top + s * (i + 1) - 8; row(kinds, hues, x0, x1, y, s - 10, wide); rect(board, x0, y, x1 - x0, 8); rect('rgba(255,255,255,.35)', x0, y, x1 - x0, 2); rect('#f4efe0', x0 + 12, y + 2.5, 26, 5); rect('#e2574a', x0 + (x1 - x0) * 0.5, y + 2.5, 26, 5); } }
  function board(x, y, w, h, bg, fg, lines) { rect('#2a1d14', x - 7, y - 7, w + 14, h + 14); rect(bg, x, y, w, h); g.fillStyle = fg; g.textAlign = 'center'; g.textBaseline = 'middle'; lines.forEach((t, i) => { g.font = `bold ${i ? 19 : 26}px ${FONT}`; g.fillText(t, x + w / 2, y + h * (i + 0.7) / (lines.length + 0.4), w - 20); }); }
  const lamp = (x, y, r) => { rect('#17130f', x - 1.5, 0, 3, y - r); g.fillStyle = '#25201b'; g.beginPath(); g.moveTo(x - r * 1.3, y); g.quadraticCurveTo(x, y - r * 2.2, x + r * 1.3, y); g.fill(); oval('#fff3cf', x, y, r * 0.9, r * 0.32); };
  const table = (x, y, w, top, leg) => { rect(top, x, y, w, 11); rect('rgba(255,255,255,.25)', x, y, w, 3); rect(leg, x + w / 2 - 6, y + 11, 12, H - y - 24); rect(leg, x + w * 0.25, H - 16, w * 0.5, 8); }, chair = (x, c) => { rect(c, x, H - 178, 7, 170); rect(c, x + 58, H - 178, 7, 170); rect(c, x, H - 174, 65, 12); rect(c, x, H - 146, 65, 9); rect(c, x - 3, H - 92, 71, 12); };
  const figure = (x, c, s) => { rect('#3a3632', x - 3, H - 40, 6, 34); oval('#3a3632', x, H - 8, 34, 6); g.save(); g.translate(x, 0); rect('#d9c7b4', -7, 142, 14, 26); oval('#e3d3c2', 0, 124, 17, 24); g.restore(); THING.cloth(x - 46, H - 150, 92, 196, c); if (s) { g.fillStyle = hsl(c + 180, 22, 24); g.beginPath(); g.moveTo(x - 32, H - 172); g.lineTo(x + 32, H - 172); g.lineTo(x + 54, H - 56); g.lineTo(x - 54, H - 56); g.fill(); } else for (const k of [-1, 1]) rect(hsl(c + 200, 18, 22), x + (k < 0 ? -30 : 3), H - 172, 27, 142); };
  const wall = ['#d6dfe2', '#8d6240', '#54392a', '#6b4a32', '#a8b393', '#cfc4b6', '#dbe8e6', '#a4553a'], light = ['#f4fbff', '#ffe0ac', '#ffcf94', '#ffe4b8', '#fff2dc', '#fff2e2', '#f6fdff', '#ffd48c'], floor = ['#a9aeb0', '#7a5030', '#4b3122', '#6a462c', '#8d8c80', '#96785a', '#b4bcbd', '#6f6258'], rim = ['#dfe5e8', '#4a3222', '#2d2622', '#3b2c22', '#e4dfd0', '#20242a', '#dfe9e8', '#5a2a1e'];
  for (let i = 0; i < 8; i++) {
    const cell = (c) => { g = c; g.save(); g.translate((i % 2) * W, Math.floor(i / 2) * H); g.beginPath(); g.rect(0, 0, W, H); g.clip(); };
    cell(g0); rect(wall[i], 0, 0, W, H); rect(down(0, H, 'rgba(255,255,255,.2)', 'rgba(0,0,0,.25)'), 0, 0, W, H);
    if (i === 0) { for (let k = 0; k < 5; k++) { const x = 14 + k * 200; rect('#20262b', x, 74, 194, 424); rack(['bottle'], [5, 45, 110, 200, 28, 340], x + 10, x + 184, 92, 480, 5, '#c9d3d8', 20); rect('rgba(190,225,255,.17)', x + 10, 92, 174, 388); rect('rgba(255,255,255,.75)', x + 5, 92, 4, 388); rect('#8b949a', x + 178, 230, 7, 120); } board(14, 14, 994, 40, '#0f7a4d', '#fff', ['시원한 음료']); }
    if (i === 1) { rack(['loaf'], [30], 40, 640, 60, 440, 4, '#5d3b22', 66); board(690, 70, 280, 190, '#26352c', '#f3ead2', ['오늘의 빵', '소금빵 · 단팥빵', '우유 식빵', '크루아상']); rack(['loaf'], [30], 690, 980, 290, 440, 1, '#5d3b22', 78); }
    if (i === 2) { board(60, 44, 330, 210, '#1f2422', '#efe6d2', ['오늘의 커피', '아메리카노', '카페라테', '따뜻한 코코아']); rack(['cup', 'bottle', 'box'], [25, 30, 15], 440, 980, 50, 300, 3, '#3a2417', 28); rect('#2c1b12', 0, 330, W, 182); rect('#8b6a4d', 0, 322, W, 14); rect(grad(560, 190, [[0, '#6e7478'], [0.3, '#e2e6e8'], [1, '#4c5154']]), 560, 226, 190, 96); rect('#17191a', 580, 262, 150, 50); }
    if (i === 3) rack(['book'], [0, 25, 45, 120, 200, 215, 260], 16, W - 16, 26, 500, 6, '#4a2f1c', 36);
    if (i === 4) rack(['plant'], [330, 350, 45, 280, 15], 20, W - 20, 30, 490, 3, '#7b6a52', 74);
    if (i === 5) { for (const [a, b, y] of [[40, 480, 90], [540, 984, 90]]) { rect('#25231f', a, y, b - a, 7); for (let x = a + 12; x < b - 50; x += rnd(17, 26)) THING.cloth(x, y + 210, 52, 200, pick([200, 340, 30, 0, 230, 210])); } rack(['box'], [30, 210, 0, 340], 40, 984, 330, 490, 1, '#e8ddcc', 62); }
    if (i === 6) { rack(['box', 'box', 'bottle'], [150, 190, 210, 0, 205], 20, W - 20, 78, 500, 6, '#f5f8f8', 26); board(20, 14, 984, 46, '#12814f', '#fff', ['건강하고 밝은 하루']); }
    if (i === 7) { board(50, 36, 924, 116, '#fff4d8', '#a3271a', ['떡볶이 · 순대 · 튀김 · 어묵', '김밥 · 라면 · 쫄면 · 만두']); rack(['cup', 'bottle', 'box'], [5, 20, 40], 60, 964, 180, 310, 1, '#5c2a1a', 34); rect('#7c2f1d', 0, 330, W, 182); rect('#d9c4a0', 0, 322, W, 14); for (let k = 0; k < 4; k++) { rect(grad(120 + k * 220, 130, [[0, '#70767a'], [0.3, '#dfe3e5'], [1, '#54595c']]), 120 + k * 220, 272, 130, 50); oval('#c2411f', 185 + k * 220, 272, 62, 9); } }
    g.restore();
    cell(g1); // 유리 가까이 있는 진열대. 빈 곳은 비침
    if (i === 0) for (const x of [36, 730]) { rect('#d8dde0', x, 236, 250, 276); rack(['bag', 'bag', 'box'], [8, 45, 120, 205, 340, 28], x + 6, x + 244, 250, 500, 4, '#eef1f2', 30); }
    if (i === 1) { for (const x of [30, 380]) { rect(grad(x, 300, [[0, '#6a4528'], [0.3, '#8f6240'], [1, '#4a2e19']]), x, 370, 300, 142); row(['loaf'], [30], x + 6, x + 294, 370, 66, 58); rect('rgba(230,245,255,.16)', x, 288, 300, 82); rect('rgba(255,255,255,.5)', x, 286, 300, 4); } lamp(180, 118, 24); lamp(530, 118, 24); lamp(880, 118, 24); }
    if (i === 2) { for (const x of [70, 420]) { chair(x - 26, '#2b1c13'); chair(x + 158, '#2b1c13'); table(x + 20, 372, 160, '#7d5535', '#1d1916'); THING.cup(x + 62, 372, 24, 26); THING.cup(x + 118, 372, 24, 26); } lamp(170, 130, 26); lamp(520, 130, 26); lamp(860, 130, 26); }
    if (i === 3) { for (const x of [40, 390]) { rect('#6b4529', x, 388, 290, 124); rect('#8c603c', x - 8, 380, 306, 12); for (let k = 0; k < 6; k++) for (let j = 0, n = Math.floor(rnd(2, 6)); j < n; j++) { rect(hsl(pick([0, 25, 45, 200, 215, 130]), 42, rnd(28, 55)), x + 8 + k * 47 + rnd(-2, 2), 370 - j * 11, 42, 10); rect('#efe8d8', x + 10 + k * 47, 376 - j * 11, 38, 2); } } lamp(530, 110, 24); lamp(180, 110, 24); }
    if (i === 4) for (let k = 0; k < 6; k++) { const x = 16 + k * 112 + (k > 4 ? 200 : 0), h = rnd(210, 290); THING.plant(x, 506, 118, h, pick([330, 350, 45, 280, 15, 50])); }
    if (i === 5) { figure(130, 210, false); figure(300, 345, true); figure(540, 28, false); figure(880, 200, true); }
    if (i === 6) { rect(grad(40, 560, [[0, '#cfdcda'], [0.3, '#ffffff'], [1, '#aebdbb']]), 40, 366, 560, 146); rect('#12814f', 40, 392, 560, 12); rect('#eef4f3', 32, 356, 576, 12); for (const x of [70, 380]) row(['box', 'bottle'], [150, 200, 0, 45], x, x + 180, 356, 54, 24); }
    if (i === 7) { for (const x of [60, 410]) { chair(x - 26, '#7a2a1a'); chair(x + 158, '#7a2a1a'); table(x + 10, 372, 180, '#c9ab7c', '#33302d'); rect('#d9d9d4', x + 80, 344, 14, 28); rect('#c03a22', x + 104, 340, 14, 32); } lamp(170, 120, 26); lamp(520, 120, 26); }
    g.restore();
  }
  const map = picture(back), front = picture(mid); const colors = (l) => l.map((c) => new THREE.Color(c));
  const m = new THREE.MeshStandardMaterial({ color: 0x0b0d10, roughness: 0.07, metalness: 0, emissive: 0xffffff, emissiveIntensity: 1, emissiveMap: map, envMapIntensity: 1.15 });
  m.onBeforeCompile = (s) => {
    Object.assign(s.uniforms, { shopFront: { value: front }, shopLight: { value: colors(light) }, shopWall: { value: colors(wall) }, shopFloor: { value: colors(floor) }, shopRim: { value: colors(rim) } });
    s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nvarying vec3 vShopAt, vShopN;').replace('#include <project_vertex>', '#include <project_vertex>\nvShopAt = (modelMatrix * vec4(transformed, 1.0)).xyz; vShopN = mat3(modelMatrix) * objectNormal;');
    s.fragmentShader = s.fragmentShader.replace('#include <emissivemap_pars_fragment>', `#include <emissivemap_pars_fragment>
      varying vec3 vShopAt, vShopN; uniform sampler2D shopFront; uniform vec3 shopLight[8], shopWall[8], shopFloor[8], shopRim[8]; float shopFrame; vec3 shopSeen, shopEdge;
      vec4 shopArt(sampler2D t, vec2 cell, vec2 p, vec2 gx, vec2 gy) { return textureGrad(t, (cell + clamp(p, 0.004, 0.996)) * vec2(0.5, 0.25), gx, gy); }
      void lookInside(vec2 uv) {
        const vec3 R = vec3(5.6, 2.75, 3.4); // 방의 너비, 높이, 깊이
        vec2 big = uv * vec2(2.0, 4.0), cell = min(floor(big), vec2(1.0, 3.0)), f = big - cell; int id = int(cell.x + (3.0 - cell.y) * 2.0 + 0.5);
        vec3 n = normalize(vShopN), v = normalize(vShopAt - cameraPosition), side = normalize(cross(vec3(0.0, 1.0, 0.0), n));
        vec3 d = vec3(dot(v, side), v.y, max(0.02, -dot(v, n))), p = vec3(f * R.xy, 0.0); vec2 gx = dFdx(uv), gy = dFdy(uv);
        vec3 t3 = vec3(((d.x > 0.0 ? R.x : 0.0) - p.x) / (d.x > 0.0 ? max(d.x, 1e-4) : min(d.x, -1e-4)), ((d.y > 0.0 ? R.y : 0.0) - p.y) / (d.y > 0.0 ? max(d.y, 1e-4) : min(d.y, -1e-4)), R.z / d.z);
        float t = min(t3.x, min(t3.y, t3.z)); vec3 h = p + d * t, L = shopLight[id], c;
        if (t == t3.z) c = shopArt(emissiveMap, cell, h.xy / R.xy, gx, gy).rgb * 0.95;
        else if (t == t3.x) c = shopArt(emissiveMap, cell, vec2(d.x > 0.0 ? 0.64 - h.z / R.z * 0.6 : 0.04 + h.z / R.z * 0.6, h.y / R.y), gx, gy).rgb * (0.5 + 0.25 * h.z / R.z);
        else if (d.y > 0.0) { vec2 q = abs(fract(h.xz / vec2(1.87, 1.7)) - 0.5); float lit = smoothstep(0.36, 0.33, q.x) * smoothstep(0.09, 0.07, q.y); c = mix(shopWall[id] * 0.6 + 0.12, vec3(3.2), lit); }
        else { vec2 q = fract(h.xz / 0.6); float line = smoothstep(0.0, 0.03, min(q.x, q.y)); c = shopFloor[id] * (0.62 + 0.38 * line) * (0.75 + 0.35 * mod(floor(h.x / 0.6) + floor(h.z / 0.6), 2.0)); c *= smoothstep(-0.2, 1.3, h.z); }
        c *= mix(0.72, 1.0, smoothstep(0.0, 1.1, h.y));
        for (int k = 1; k >= 0; k--) { // 진열대 두 줄: 뒤쪽은 좌우를 바꾼 그림
          float z = k == 0 ? 0.55 : 1.9, s = z / d.z; if (s > t) continue;
          vec2 q = (p + d * s).xy / R.xy; if (q.x < 0.0 || q.x > 1.0 || q.y < 0.0 || q.y > 1.0) continue;
          if (k == 1) q.x = 1.0 - q.x; vec4 a = shopArt(shopFront, cell, q, gx, gy); c = mix(c * (1.0 - 0.0), a.rgb * (k == 0 ? 0.92 : 0.8), smoothstep(0.3, 0.7, a.a) * 0.98 + a.a * 0.02);
        }
        vec2 m = min(f, 1.0 - f) * R.xy; float w = 0.055, fx = f.x * R.x; // 창틀과 문
        float e = min(m.x, m.y) - w; for (int k = 0; k < 2; k++) e = min(e, abs(fx - (k == 0 ? 1.92 : 3.82)) - w * 0.6); if (fx > 3.82) e = min(e, abs(f.y * R.y - 2.2) - w * 0.5);
        float handle = max(abs(fx - 4.02) - 0.02, abs(f.y * R.y - 1.1) - 0.24), aa = max(length(gx) + length(gy), 1e-4) * 5.0;
        shopFrame = max(1.0 - smoothstep(-aa, aa, e), 1.0 - smoothstep(-aa, aa, handle)); shopEdge = shopRim[id] * (e > -0.012 ? 0.7 : 1.0); if (handle < 0.0) shopEdge = vec3(0.75);
        shopSeen = c * L * (1.0 - smoothstep(0.09, 0.0, e) * 0.35);
      }`)
      .replace('#include <map_fragment>', '#include <map_fragment>\nlookInside(vEmissiveMapUv); diffuseColor.rgb = mix(diffuseColor.rgb, shopEdge * 0.6, shopFrame);')
      .replace('#include <roughnessmap_fragment>', '#include <roughnessmap_fragment>\nroughnessFactor = mix(roughnessFactor, 0.55, shopFrame);')
      .replace('#include <emissivemap_fragment>', 'totalEmissiveRadiance *= shopSeen * (1.0 - shopFrame) * 0.95;');
  };
  return m;
};
