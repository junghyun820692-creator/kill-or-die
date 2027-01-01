// 쏘면 일이 벌어지는 물건: 터지는 기름통(폐가, 항구)과 하얀 연기가 퍼지는 소화기(병원, 학교). 모두 계산으로 만든 모양
window.createToys = function (THREE, { fire, sound, heard, canSee, player }) {
  const V3 = THREE.Vector3, FOAM_TIME = 7, FOAM_R = 3.1;
  // 자리: 벽 옆이라 길을 막지 않고, 시작 자리와 떨어진 곳
  const PLACES = {
    house: ['fuel', [[-21.5, 23.71], [17.5, 5.16], [22.89, -7.5], [-21.73, -10.5], [17.5, -19.73], [-15.94, 7.5]]],
    port: ['fuel', [[-15.18, 15.5], [15.18, -15.5], [4.5, 13.81], [-4.5, -13.81], [24.5, -11.82], [-24.5, 11.82], [11.18, -2.5], [-11.18, 2.5]]],
    hospital: ['foam', [[-22.5, 1.99], [-15.5, -3.01], [14.5, 23.99], [16.06, 13.5], [3.5, 6.2], [-3.01, -11.5], [23.74, -17.5], [-21.5, -15.06]]],
    school: ['foam', [[-20.16, 22.5], [-17.5, -16.86], [8.28, -1.5], [17.5, -16.86], [25.5, -22.23], [22.74, -9.5], [-2.69, -12.5], [-7.16, 21.5]]],
    desert: ['fuel', [[5.55, 10.2], [-5.55, -10.2], [19.55, 11.5], [-19.55, -11.5], [-17.2, 20.9], [17.2, -20.9], [16.45, 16.4], [-16.45, -16.4]]],
  };
  const lathe = (pts, n) => new THREE.LatheGeometry(pts.map(([a, b]) => new THREE.Vector2(a, b)), n);
  let kit = null;
  function shapes() {
    if (kit) return kit;
    const paint = (w, h, draw) => { const c = document.createElement('canvas'); c.width = w; c.height = h; draw(c.getContext('2d'), w, h); const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8; return t; };
    let seed = 99; const r = (a = 0, b = 1) => { seed = (seed * 16807) % 2147483647; return a + seed / 2147483647 * (b - a); };
    const worn = (g, w, h, n, k = 1) => { // 때, 벗겨진 칠, 긁힌 자국, 흘러내린 녹물
      for (let i = 0; i < n / 8; i++) { const x = r(0, w), y = r(0, h), q = r(20, 110) * k, c = g.createRadialGradient(x, y, 0, x, y, q); c.addColorStop(0, `rgba(38,20,12,${r(0.12, 0.42)})`); c.addColorStop(1, 'rgba(38,20,12,0)'); g.fillStyle = c; g.fillRect(x - q, y - q, q * 2, q * 2); }
      for (let i = 0; i < n / 4; i++) { const x = r(0, w), y = r() < 0.6 ? h * [0.02, 0.33, 0.66, 0.97][i % 4] + r(-9, 9) : r(0, h), q = r(3, 17) * k; g.fillStyle = `rgba(${['74,38,20', '104,58,30', '46,30,24'][i % 3]},${r(0.5, 0.95)})`; g.beginPath(); for (let j = 0; j < 8; j++) g.lineTo(x + Math.cos(j * 0.785) * q * r(0.6, 1.7), y + Math.sin(j * 0.785) * q * r(0.4, 0.9)); g.fill(); if (i % 3 === 0) { const l = r(20, 110) * k, c = g.createLinearGradient(0, y, 0, y + l); c.addColorStop(0, 'rgba(92,46,22,.6)'); c.addColorStop(1, 'rgba(92,46,22,0)'); g.fillStyle = c; g.fillRect(x, y, r(2, 7) * k, l); } }
      for (let i = 0; i < n / 5; i++) { const x = r(0, w), y = r(0, h), l = r(10, 70) * k, a = r(-0.7, 0.7); g.strokeStyle = `rgba(${i % 2 ? '216,150,134' : '40,20,16'},${r(0.2, 0.55)})`; g.lineWidth = r(0.8, 2); g.beginPath(); g.moveTo(x, y); g.lineTo(x + Math.cos(a) * l, y + Math.sin(a) * l); g.stroke(); }
      { const c = g.createLinearGradient(0, h, 0, h * 0.72); c.addColorStop(0, 'rgba(44,32,22,.7)'); c.addColorStop(1, 'rgba(44,32,22,0)'); g.fillStyle = c; g.fillRect(0, h * 0.7, w, h * 0.3); }
    };
    const fuel = paint(1024, 512, (g, w, h) => {
      g.fillStyle = '#9c241b'; g.fillRect(0, 0, w, h);
      for (let k = 0; k < 2; k++) { const x = 256 + k * 512; g.fillStyle = '#e8b62c'; g.fillRect(x - 130, 185, 260, 142); g.strokeStyle = '#1c1512'; g.lineWidth = 7; g.strokeRect(x - 122, 193, 244, 126);
        g.fillStyle = '#1c1512'; g.beginPath(); g.moveTo(x - 72, 212); g.bezierCurveTo(x - 60, 240, x - 34, 250, x - 40, 284); g.bezierCurveTo(x - 46, 306, x - 98, 306, x - 104, 284); g.bezierCurveTo(x - 108, 262, x - 86, 256, x - 72, 212); g.fill();
        g.font = '900 58px "Malgun Gothic", sans-serif'; g.textAlign = 'center'; g.fillText('위험', x + 44, 276); }
      worn(g, w, h, 520); });
    const red = paint(256, 256, (g, w, h) => { g.fillStyle = '#c01d17'; g.fillRect(0, 0, w, h); for (const x of [64, 192]) { g.fillStyle = '#f1ece0'; g.fillRect(x - 44, 84, 88, 96); g.fillStyle = '#c01d17'; g.font = '900 30px "Malgun Gothic", sans-serif'; g.textAlign = 'center'; g.fillText('소화기', x, 124); g.fillStyle = '#3a3a3a'; for (let i = 0; i < 3; i++) g.fillRect(x - 32, 138 + i * 11, 64, 5); } worn(g, w, h, 60, 0.35); });
    const skin = (map, light) => new THREE.MeshStandardMaterial({ map, roughness: 0.55, metalness: 0.25, emissive: 0xffffff, emissiveMap: map, emissiveIntensity: light }); // 어두운 맵에서도 눈에 띄게 조금 밝힘
    const burnt = new THREE.MeshStandardMaterial({ color: 0x1b1816, roughness: 0.85, metalness: 0.4 }), steel = new THREE.MeshStandardMaterial({ color: 0x9aa0a3, roughness: 0.35, metalness: 0.85 });
    return kit = { burnt, steel, fuelMat: skin(fuel, 0.1), foamMat: skin(red, 0.2),
      drum: lathe([[0.27, 0], [0.29, 0], [0.29, 0.025], [0.276, 0.045], [0.276, 0.28], [0.293, 0.3], [0.276, 0.32], [0.276, 0.58], [0.293, 0.6], [0.276, 0.62], [0.276, 0.86], [0.29, 0.88], [0.29, 0.9], [0.262, 0.9]], 28), lid: lathe([[0, 0.878], [0.262, 0.878]], 28), cap: new THREE.CylinderGeometry(0.035, 0.035, 0.03, 12),
      can: lathe([[0, 0], [0.085, 0], [0.095, 0.02], [0.095, 0.4], [0.085, 0.45], [0.05, 0.49], [0.03, 0.5]], 22), neck: new THREE.CylinderGeometry(0.028, 0.032, 0.07, 12), lever: new THREE.BoxGeometry(0.035, 0.018, 0.17), hose: new THREE.TubeGeometry(new THREE.CatmullRomCurve3([[0, 0.53, 0.03], [0.09, 0.56, 0.06], [0.14, 0.42, 0.07], [0.12, 0.2, 0.06], [0.1, 0.12, 0.05]].map((p) => new V3(...p))), 20, 0.013, 8), stand: new THREE.CylinderGeometry(0.15, 0.17, 0.04, 20) };
  }
  function fill(map, id) { // 맵을 처음 부를 때 한 번
    const [kind, at] = PLACES[id], K = shapes(), hang = (g, geo, m, x = 0, y = 0, z = 0) => { const o = new THREE.Mesh(geo, m); o.position.set(x, y, z); o.castShadow = o.receiveShadow = true; g.add(o); return o; };
    map.toys = at.map(([x, z], i) => {
      const g = new THREE.Group(), t = { kind, x, z, g, on: true, fuse: 0, foam: 0, box: null }; g.position.set(x, 0, z); g.rotation.y = i * 1.7;
      if (kind === 'fuel') { hang(g, K.drum, K.fuelMat); hang(g, K.lid, K.burnt).castShadow = false; hang(g, K.cap, K.steel, 0.15, 0.89, 0); t.box = { x0: x - 0.28, x1: x + 0.28, z0: z - 0.28, z1: z + 0.28, y0: 0, h: 0.9 }; map.boxes.push(t.box); }
      else { t.body = new THREE.Group(); hang(t.body, K.can, K.foamMat); hang(t.body, K.neck, K.steel, 0, 0.52, 0); hang(t.body, K.lever, K.burnt, 0, 0.565, -0.04); hang(t.body, K.lever, K.burnt, 0, 0.6, -0.03).rotation.x = 0.2; hang(t.body, K.hose, K.burnt); t.body.position.y = 0.04; g.add(t.body); hang(g, K.stand, K.burnt, 0, 0.02, 0); }
      map.group.add(g); return t;
    });
  }
  const show = (t) => { t.on = true; t.fuse = t.foam = 0; if (t.box) { t.box.h = 0.9; t.g.scale.set(1, 1, 1); t.g.children[0].material = kit.fuelMat; } else { t.body.rotation.set(0, 0, 0); t.body.position.set(0, 0.04, 0); } };
  const reset = (map) => { for (const t of map.toys || []) show(t); };
  // 총알이 지나간 줄(from에서 dir로 reach만큼)에 닿는 물건을 찾음
  function shot(map, from, dir, reach) {
    let best = null, near = reach + 0.12; const a = dir.x * dir.x + dir.z * dir.z; if (a < 1e-6) return false;
    for (const t of map.toys || []) {
      if (!t.on) continue; const r = t.box ? 0.33 : 0.2, x = from.x - t.x, z = from.z - t.z, b = x * dir.x + z * dir.z, q = b * b - a * (x * x + z * z - r * r); if (q < 0) continue;
      const s = Math.max(0, (-b - Math.sqrt(q)) / a), y = from.y + dir.y * s; if (b < 0 && s < near && y > -0.05 && y < (t.box ? 1 : 0.72)) { near = s; best = t; }
    }
    if (best) best.fuse = best.fuse || 0.02; return !!(best && best.box); // 통에 맞았으면 총알 자국을 남기지 않음 (터진 뒤 자국만 공중에 남아서)
  }
  function blast(map, p, r) { for (const t of map.toys || []) if (t.on && !t.fuse && Math.hypot(t.x - p.x, t.z - p.z) < r * 0.85 && canSee(p, new V3(t.x, 1.05, t.z))) t.fuse = 0.16 + Math.random() * 0.12; } // 옆의 것도 이어서 터짐
  // 불을 뿜는 쪽에 있으면 불이 붙음
  function heat(map, from, dir, reach) { for (const t of map.toys || []) { const x = t.x - from.x, z = t.z - from.z, d = Math.hypot(x, z) || 1; if (t.on && !t.fuse && t.box && d < reach && (x * dir.x + z * dir.z) / d > 0.93 && canSee(from, new V3(t.x, 1, t.z))) t.fuse = 0.3; } }
  const told = {}, at = new V3();
  function update(map, dt, enemies, act) { // act: { burst(p), hint(text), quiet(): 다른 글이 안 떠 있는지 }
    for (const t of map.toys || []) {
      if (t.on && !told[t.kind] && act.quiet() && Math.hypot(t.x - player.pos.x, t.z - player.pos.z) < 6 && canSee(at.set(player.pos.x, player.pos.y + 1.5, player.pos.z), new V3(t.x, 1, t.z))) { told[t.kind] = true; act.hint(t.box ? '빨간 기름통을 쏘면 터져요!' : '소화기를 쏘면 연기가 퍼져요!'); }
      if (t.fuse > 0 && (t.fuse -= dt) <= 0) {
        t.on = false; t.fuse = 0;
        if (t.box) { t.box.h = 0.3; t.g.scale.set(1.12, 0.32, 1.05); t.g.children[0].material = kit.burnt; act.burst(new V3(t.x, 0.9, t.z)); sound.play('drumburst', { vol: 0.85, vary: 0.09, most: 3, delay: 0.03, from: heard(new V3(t.x, 0.9, t.z)) }); } // 찌그러진 통만 남음
        else { t.foam = FOAM_TIME; t.body.rotation.set(0, 0, 1.5); t.body.position.set(0.24, 0.1, 0); const from = heard(new V3(t.x, 0.6, t.z)); sound.play('hitmetal', { vol: 0.7, most: 2, from }); sound.play('hiss', { vol: 0.75, most: 2, from }); }
      }
      if (t.foam > 0) {
        t.foam -= dt; const age = FOAM_TIME - t.foam;
        if (t.foam > 1.6) fire.foam(at.set(t.x, 0.45, t.z), dt, age < 1.1 ? 1 : 0.32, FOAM_R);
        if (age > 0.3) for (const e of enemies) if (e.pos.y < 2 && Math.hypot(e.pos.x - t.x, e.pos.z - t.z) < FOAM_R) e.slow = Math.max(e.slow || 0, 0.25); // 연기 속에서는 앞이 안 보여 느려짐
      }
    }
  }
  // 두 자리 사이에 연기가 끼어 있으면 안 보임
  function hides(map, a, b) {
    for (const t of map.toys || []) {
      if (t.foam < 0.8 || t.foam > FOAM_TIME - 0.5) continue;
      const x = b.x - a.x, z = b.z - a.z, l = x * x + z * z || 1, k = Math.min(1, Math.max(0, ((t.x - a.x) * x + (t.z - a.z) * z) / l));
      if (Math.hypot(a.x + x * k - t.x, a.z + z * k - t.z) < FOAM_R * 0.8) return true;
    }
    return false;
  }
  return { PLACES, fill, reset, shot, blast, heat, update, hides };
};
