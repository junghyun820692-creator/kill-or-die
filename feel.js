// 쏘고 맞는 느낌을 살리는 도구: 피해 숫자, 물리친 기록, 맞은 방향, 조준점, 작은 지도, 총알 자국, 탄피
window.createFeel = function (THREE, scene, camera) {
  const V3 = THREE.Vector3, $ = (id) => document.getElementById(id), rand = (a, b) => a + Math.random() * (b - a);

  // ---------- 피해 숫자 ----------
  const numbers = Array.from({ length: 24 }, () => { const el = document.createElement('span'); $('numbers').append(el); return { el, life: 0, at: new V3(), sum: 0, of: null }; });
  let nextNumber = 0;
  const spot = new V3();
  // 산탄이나 불처럼 이어지는 피해는 한 숫자에 더함
  function number(of, at, amount, head) {
    let n = numbers.find((x) => x.of === of && x.life > 0.62);
    if (!n) {
      n = numbers[nextNumber]; nextNumber = (nextNumber + 1) % numbers.length;
      Object.assign(n, { of, sum: 0, head: false, side: rand(-26, 26) });
      n.at.copy(at);
    }
    n.sum += amount; n.life = 0.8; n.head ||= head;
    n.el.textContent = Math.max(1, Math.round(n.sum));
    n.el.className = n.head ? 'head' : '';
  }
  function moveNumbers(dt) {
    for (const n of numbers) {
      if (n.life <= 0) continue;
      n.life -= dt;
      spot.copy(n.at).project(camera);
      const show = n.life > 0 && spot.z < 1, up = 0.8 - n.life;
      n.el.style.opacity = show ? Math.min(1, n.life * 3) : 0;
      if (show) n.el.style.transform = `translate(${(spot.x + 1) / 2 * innerWidth + n.side + up * n.side}px, ${(1 - spot.y) / 2 * innerHeight - 24 - up * 70}px) translate(-50%, -50%) scale(${1 + Math.max(0, 0.12 - up) * 5})`;
    }
  }

  // ---------- 물리친 기록과 이어서 물리치기 ----------
  function feed(how, name, head) {
    const row = document.createElement('div'), a = document.createElement('b');
    a.textContent = how; row.append(a, head ? ' 헤드샷 ▸ ' : ' ▸ ', name);
    if (head) row.className = 'head';
    $('feed').append(row);
    while ($('feed').children.length > 5) $('feed').firstChild.remove();
    setTimeout(() => row.classList.add('old'), 3500);
    setTimeout(() => row.remove(), 4000);
  }
  let bannerTime = 0;
  function banner(big, small) {
    const b = $('streak'); b.replaceChildren();
    if (big) { const t = document.createElement('b'); t.textContent = big; b.append(t); }
    const s = document.createElement('span'); s.textContent = small; b.append(s);
    b.style.animation = 'none'; void b.offsetWidth; b.style.animation = '';
    bannerTime = 1.4;
  }

  // ---------- 맞은 방향 ----------
  const arcs = Array.from({ length: 4 }, () => { const el = document.createElement('i'); $('dirs').append(el); return { el, life: 0, x: 0, z: 0 }; });
  function warn(p) { // 안 보이는 곳에서 때리려고 함: 노란 표시
    const a = arcs.find((x) => x.life > 0 && Math.hypot(x.x - p.x, x.z - p.z) < 1.2) || arcs.reduce((m, x) => x.life < m.life ? x : m); // 같은 쪽의 붉은 표시가 남아 있으면 그 자리를 씀
    a.life = 0.75; a.x = p.x; a.z = p.z; a.el.className = 'soon'; a.el.style.setProperty('--w', 0.8);
  }
  function hurtFrom(p, amount) {
    const a = arcs.reduce((m, x) => x.life < m.life ? x : m);
    a.el.className = ''; a.life = 1.3; a.x = p.x; a.z = p.z; a.el.style.setProperty('--w', Math.min(1.7, 0.8 + amount / 40));
  }

  // ---------- 조준점 ----------
  let kick = 0, gap = 8, drawn = -1;
  function cross(dt, spread, target) { // spread: 총알이 퍼지는 각도. 조준점 틈이 실제로 퍼지는 넓이와 같음
    kick *= Math.exp(-12 * dt);
    const want = Math.min(130, 4 + Math.tan(spread) / Math.tan(camera.fov * Math.PI / 360) * innerHeight / 2);
    gap += (want - gap) * (1 - Math.exp(-18 * dt));
    const g = Math.round((gap + kick) * 2) / 2;
    if (g !== drawn) { drawn = g; $('cross').style.setProperty('--gap', g + 'px'); }
    $('cross').classList.toggle('on', target);
  }

  // ---------- 작은 지도 ----------
  const SIZE = 156, RANGE = 26, pic = $('radar'), sharp = Math.min(2, devicePixelRatio || 1), g = pic.getContext('2d');
  pic.width = pic.height = SIZE * sharp;
  const plans = new Map();
  function plan(boxes) {
    const c = document.createElement('canvas'), k = 8; c.width = c.height = 60 * k;
    const d = c.getContext('2d'); d.scale(k, k); d.translate(30, 30);
    d.fillStyle = '#ffffff14'; d.fillRect(-30, -30, 60, 60);
    for (const b of boxes) if (!b.cameraOnly && b.y0 < 1.5 && b.h > 0.5) { d.fillStyle = b.h > 2 ? '#dbe7f2' : '#8fa6ba'; d.fillRect(b.x0, b.z0, b.x1 - b.x0, b.z1 - b.z0); }
    return c;
  }
  let radarWait = 0;
  function radar(dt, key, boxes, player, enemies, packs, boss) {
    if ((radarWait -= dt) > 0) return;
    radarWait = 1 / 30;
    if (!plans.has(key)) plans.set(key, plan(boxes));
    const k = SIZE / 2 / RANGE;
    g.setTransform(sharp, 0, 0, sharp, 0, 0);
    g.clearRect(0, 0, SIZE, SIZE);
    g.save();
    g.beginPath(); g.arc(SIZE / 2, SIZE / 2, SIZE / 2 - 1, 0, 7); g.fillStyle = '#0b1622b8'; g.fill(); g.clip();
    g.translate(SIZE / 2, SIZE / 2); g.rotate(player.yaw); g.scale(k, k); g.translate(-player.pos.x, -player.pos.z);
    g.globalAlpha = 0.6; g.drawImage(plans.get(key), -30, -30, 60, 60); g.globalAlpha = 1;
    const dot = (p, r, color, stay) => {
      let dx = p.x - player.pos.x, dz = p.z - player.pos.z; const d = Math.hypot(dx, dz);
      if (d > RANGE - 1.4) { if (!stay) return; dx *= (RANGE - 1.6) / d; dz *= (RANGE - 1.6) / d; } // 먼 적은 가장자리에 표시
      g.beginPath(); g.arc(player.pos.x + dx, player.pos.z + dz, r, 0, 7); g.fillStyle = color; g.fill();
    };
    for (const p of packs) dot(p.mesh.position, 0.85, '#4ade80');
    for (const e of enemies) dot(e.pos, e === boss ? 1.9 : e.type === 'runner' ? 1.05 : 0.9, e.type === 'runner' ? '#ff9f43' : '#ff4d4d', true);
    g.restore();
    g.beginPath(); g.moveTo(SIZE / 2, SIZE / 2 - 8); g.lineTo(SIZE / 2 + 6, SIZE / 2 + 6); g.lineTo(SIZE / 2, SIZE / 2 + 3); g.lineTo(SIZE / 2 - 6, SIZE / 2 + 6); g.fillStyle = '#ffd45e'; g.fill();
    g.beginPath(); g.arc(SIZE / 2, SIZE / 2, SIZE / 2 - 1, 0, 7); g.strokeStyle = '#ffffff55'; g.lineWidth = 2; g.stroke();
  }

  // ---------- 총알 자국 ----------
  const M = new THREE.Matrix4(), Q = new THREE.Quaternion(), S = new V3(), GONE = new THREE.Matrix4().makeScale(0, 0, 0), FRONT = new V3(0, 0, 1);
  const many = (geo, material, count) => {
    const m = new THREE.InstancedMesh(geo, material, count);
    m.frustumCulled = false; for (let i = 0; i < count; i++) m.setMatrixAt(i, GONE);
    scene.add(m); return m;
  };
  const HOLES = 80, holes = (() => {
    const c = document.createElement('canvas'); c.width = c.height = 64;
    const d = c.getContext('2d');
    let f = d.createRadialGradient(32, 32, 3, 32, 32, 30); f.addColorStop(0, '#000000ff'); f.addColorStop(0.24, '#080706f0'); f.addColorStop(0.34, '#2a2622a0'); f.addColorStop(1, '#2a262200');
    d.fillStyle = f; d.fillRect(0, 0, 64, 64);
    d.strokeStyle = '#0d0b0ac0'; d.lineWidth = 1.4;
    for (let i = 0; i < 7; i++) { const a = i * 0.9 + 0.3, r = 15 + (i * 7) % 12; d.beginPath(); d.moveTo(32 + Math.cos(a) * 6, 32 + Math.sin(a) * 6); d.lineTo(32 + Math.cos(a + 0.12) * r, 32 + Math.sin(a + 0.12) * r); d.stroke(); }
    return many(new THREE.PlaneGeometry(1, 1), new THREE.MeshBasicMaterial({ map: new THREE.CanvasTexture(c), transparent: true, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -4, polygonOffsetUnits: -4, fog: true }), HOLES);
  })();
  let nextHole = 0;
  function hole(p, n, size = 0.13) {
    Q.setFromUnitVectors(FRONT, n); S.setScalar(size * rand(0.85, 1.2));
    holes.setMatrixAt(nextHole, M.compose(spot.copy(p).addScaledVector(n, 0.006), Q, S));
    holes.instanceMatrix.needsUpdate = true;
    nextHole = (nextHole + 1) % HOLES;
  }

  // 폭발이 바닥에 남긴 그을음
  const BURNS = 8, burns = (() => {
    const c = document.createElement('canvas'); c.width = c.height = 256; const d = c.getContext('2d'); d.translate(128, 128);
    const soft = (x, y, r, a) => { const f = d.createRadialGradient(x, y, 0, x, y, r); f.addColorStop(0, `rgba(9,7,6,${a})`); f.addColorStop(0.45, `rgba(14,11,9,${a * 0.6})`); f.addColorStop(1, 'rgba(18,14,11,0)'); d.fillStyle = f; d.fillRect(x - r, y - r, r * 2, r * 2); };
    soft(0, 0, 84, 0.9);
    for (let i = 0; i < 46; i++) { const a = rand(0, 6.283), l = rand(55, 122), w = rand(2, 8); d.save(); d.rotate(a); const f = d.createLinearGradient(18, 0, l, 0); f.addColorStop(0, 'rgba(10,8,7,.55)'); f.addColorStop(1, 'rgba(10,8,7,0)'); d.fillStyle = f; d.beginPath(); d.moveTo(12, -w * 0.4); d.lineTo(l, -w); d.lineTo(l, w); d.lineTo(12, w * 0.4); d.fill(); d.restore(); }
    for (let i = 0; i < 40; i++) { const a = rand(0, 6.283), r = rand(20, 90); soft(Math.cos(a) * r, Math.sin(a) * r, rand(5, 18), 0.4); }
    return many(new THREE.PlaneGeometry(1, 1).rotateX(-Math.PI / 2), new THREE.MeshBasicMaterial({ map: new THREE.CanvasTexture(c), transparent: true, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -3, polygonOffsetUnits: -3, fog: true }), BURNS);
  })();
  let nextBurn = 0;
  function burn(x, y, z, size) {
    burns.setMatrixAt(nextBurn, M.makeRotationY(rand(0, 6.283)).scale(S.set(size, 1, size)).setPosition(x, y + 0.012 + nextBurn * 0.0008, z)); burns.instanceMatrix.needsUpdate = true; nextBurn = (nextBurn + 1) % BURNS;
  }

  // ---------- 탄피 ----------
  const SHELLS = 36, brass = many(new THREE.CylinderGeometry(0.0055, 0.0055, 0.026, 7), new THREE.MeshStandardMaterial({ color: 0xd8a23c, metalness: 0.9, roughness: 0.3 }), SHELLS);
  const red = many(new THREE.CylinderGeometry(0.0105, 0.0105, 0.058, 8), new THREE.MeshStandardMaterial({ color: 0xb3241c, roughness: 0.55 }), SHELLS);
  const cases = Array.from({ length: SHELLS }, (_, i) => ({ i, life: 0, pos: new V3(), vel: new V3(), turn: new THREE.Euler(), spin: new V3(), floor: 0, mesh: brass }));
  let nextCase = 0;
  function eject(pos, look, floor, shotgun) {
    const c = cases[nextCase]; nextCase = (nextCase + 1) % SHELLS;
    if (c.life > 0) { c.mesh.setMatrixAt(c.i, GONE); c.mesh.instanceMatrix.needsUpdate = true; }
    c.mesh = shotgun ? red : brass; c.life = 4; c.floor = floor + 0.012; c.rang = false; c.pos.copy(pos);
    c.vel.set(rand(1.3, 2.1), rand(1.4, 2.2), rand(-0.1, 0.5)).applyQuaternion(look);
    c.spin.set(rand(-22, 22), rand(-14, 14), rand(-22, 22)); c.turn.set(rand(0, 6), rand(0, 6), Math.PI / 2);
  }
  function moveCases(dt, ring) {
    for (const c of cases) {
      if (c.life <= 0) continue;
      c.life -= dt;
      if (c.vel.lengthSq() > 0.0001 || c.life <= 0) {
        c.vel.y -= 12 * dt; c.pos.addScaledVector(c.vel, dt);
        c.turn.x += c.spin.x * dt; c.turn.y += c.spin.y * dt; c.turn.z += c.spin.z * dt;
        if (c.pos.y < c.floor) {
          c.pos.y = c.floor;
          if (!c.rang) { c.rang = true; ring(c.mesh === red); }
          if (Math.abs(c.vel.y) < 0.8) { c.vel.set(0, 0, 0); c.turn.set(0, c.turn.y, Math.PI / 2); }
          else { c.vel.y *= -0.35; c.vel.x *= 0.5; c.vel.z *= 0.5; c.spin.multiplyScalar(0.5); }
        }
        c.mesh.setMatrixAt(c.i, c.life <= 0 ? GONE : M.compose(c.pos, Q.setFromEuler(c.turn), S.setScalar(1)));
        c.mesh.instanceMatrix.needsUpdate = true;
      }
    }
  }

  function clear() {
    for (const n of numbers) { n.life = 0; n.of = null; n.el.style.opacity = 0; }
    for (const a of arcs) { a.life = 0; a.el.style.opacity = 0; }
    for (const c of cases) c.life = 0;
    for (const m of [holes, burns, brass, red]) { for (let i = 0; i < m.count; i++) m.setMatrixAt(i, GONE); m.instanceMatrix.needsUpdate = true; }
    $('feed').replaceChildren(); bannerTime = 0; kick = 0;
  }
  function update(dt, player, ring) {
    moveNumbers(dt); moveCases(dt, ring);
    for (const a of arcs) {
      if (a.life <= 0) continue;
      a.life -= dt;
      const dx = a.x - player.pos.x, dz = a.z - player.pos.z, c = Math.cos(player.yaw), s = Math.sin(player.yaw);
      a.el.style.opacity = Math.max(0, Math.min(1, a.life * 1.6));
      a.el.style.transform = `rotate(${Math.atan2(dx * c - dz * s, -(dx * s + dz * c))}rad)`;
    }
    bannerTime -= dt; $('streak').style.opacity = bannerTime > 0 ? Math.min(1, bannerTime * 4) : 0;
  }
  return { number, feed, banner, warn, hurtFrom, cross, radar, hole, burn, eject, clear, update, kick: (n) => { kick = Math.min(26, kick + n); }, numbers, arcs, cases, holes, get gap() { return gap + kick; } };
};
