// 정신병원 맵의 사람들: 실험으로 변해 버린 사람 셋과 의사 (보스)
// 좀비와 달리 살아 있는 사람. 눈을 부릅뜨고, 웃다가 비명을 지르고, 갑자기 멈췄다가 전력으로 뛰어옴
window.addPatients = (THREE, Rig, tools) => {
  const V3 = THREE.Vector3, Q = THREE.Quaternion, { idx, clips, UPPER, X, Y, Z } = tools, clamp = THREE.MathUtils.clamp, smooth = THREE.MathUtils.smoothstep, tq = new Q();

  // ----- 살갗과 환자복 -----
  const NOISE = `
    float ph(vec2 p) { p = fract(p * vec2(123.34, 456.21)); p += dot(p, p + 45.32); return fract(p.x * p.y); }
    float pn(vec2 p) { vec2 i = floor(p), f = fract(p); f = f * f * (3.0 - 2.0 * f); return mix(mix(ph(i), ph(i + vec2(1, 0)), f.x), mix(ph(i + vec2(0, 1)), ph(i + vec2(1, 1)), f.x), f.y); }
    float pf(vec2 p) { return pn(p) * 0.5 + pn(p * 2.1) * 0.3 + pn(p * 4.3) * 0.2; }`;
  function skin(material, eyes, kind, seed) { // kind: 'patient' 줄무늬 환자복, 'doctor' 피 묻은 흰 가운
    const L = eyes.L.map((v) => v.toFixed(4)).join(','), R = eyes.R.map((v) => v.toFixed(4)).join(',');
    material.onBeforeCompile = (s) => {
      s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nvarying vec3 vRest;').replace('#include <begin_vertex>', '#include <begin_vertex>\nvRest = position;');
      s.fragmentShader = s.fragmentShader.replace('#include <common>', '#include <common>\nvarying vec3 vRest; float wetSkin = 0.0;' + NOISE).replace('#include <map_fragment>', `#include <map_fragment>
        {
          vec3 c = diffuseColor.rgb, p = vRest; float lum = dot(c, vec3(0.3, 0.6, 0.1)), seed = ${seed.toFixed(1)};
          float blue = smoothstep(1.05, 1.35, c.b / max(c.r, 0.004)), warm = smoothstep(1.22, 1.6, c.r / max(c.b, 0.004));
          vec2 u = vec2(p.x + p.z * 0.7, p.y - p.z * 0.4); float big = pf(u * 6.0 + seed), fine = pf(u * 40.0 + seed), side = abs(p.x);
          float isSkin = warm * smoothstep(0.03, 0.07, lum);
          // 살갗: 핏기가 없고 푸르스름함
          vec3 flesh = mix(c, vec3(lum) * vec3(1.0, 0.95, 0.9), 0.56) * mix(vec3(1.04, 1.02, 0.98), vec3(0.72, 0.72, 0.78), smoothstep(0.42, 0.7, big));
          float vein = (1.0 - smoothstep(0.0, 0.045, abs(pn(u * 19.0 + seed) - 0.5))) * smoothstep(0.4, 0.62, pn(u * 6.0 + 4.0)); flesh = mix(flesh, flesh * vec3(0.62, 0.6, 0.86), vein * 0.55);
          float dl = min(length((p - vec3(${L})) * vec3(0.85, 1.0, 0.6) + vec3(0.0, 0.007, 0.0)), length((p - vec3(${R})) * vec3(0.85, 1.0, 0.6) + vec3(0.0, 0.007, 0.0)));
          flesh = mix(flesh, flesh * vec3(0.27, 0.2, 0.25), (1.0 - smoothstep(0.012, 0.036, dl)) * 0.9); // 퀭한 눈가
          float ball = min(length(p - vec3(${L})), length(p - vec3(${R}))), white = (1.0 - warm) * (1.0 - smoothstep(0.013, 0.0155, ball)); // 핏발 선 눈
          vec3 look = mix(c, vec3(0.62, 0.05, 0.03) * (0.4 + lum), smoothstep(0.45, 0.7, pn(p.xy * 900.0)) * 0.6 * smoothstep(0.12, 0.3, lum));
          c = mix(mix(c, flesh, isSkin * step(0.001, p.y)), look, white * step(1.3, p.y));
          ${kind === 'patient' ? `
          // 줄무늬 환자복: 빨아도 지지 않은 얼룩과 때
          float fold = clamp(lum / 0.105, 0.25, 1.75), line = smoothstep(0.34, 0.42, abs(fract(p.x * 21.0 + 0.5) - 0.5) * 2.0) ;
          vec3 cloth = mix(vec3(0.13, 0.2, 0.24), vec3(0.47, 0.47, 0.42), line) * fold; cloth *= 0.78 + pn(u * 900.0) * 0.2;
          cloth = mix(cloth, cloth * vec3(0.62, 0.5, 0.3), smoothstep(0.46, 0.7, pf(u * 7.0 + seed * 3.0)) * 0.85);
          cloth = mix(cloth, vec3(0.055, 0.012, 0.008), smoothstep(0.62, 0.7, pf(u * vec2(8.0, 5.0) + seed * 5.0 + 41.0)) * 0.9 * step(0.12, abs(p.y - 0.9)));
          cloth *= mix(0.45, 1.0, smoothstep(0.05, 0.55, p.y + fine * 0.2));
          c = mix(c, cloth, blue);` : `
          float coat = (1.0 - warm) * smoothstep(0.09, 0.2, lum) * step(0.62, p.y) * step(p.y, 1.6);
          vec3 cloth = c * vec3(0.72, 0.7, 0.6) * (0.75 + fine * 0.35); cloth = mix(cloth, cloth * vec3(0.6, 0.5, 0.32), smoothstep(0.42, 0.7, big) * 0.8);
          float splash = pf(u * vec2(9.0, 5.5) + 11.0) + (1.0 - smoothstep(0.0, 0.42, abs(p.y - 1.05))) * 0.12 + smoothstep(0.3, 0.7, side) * 0.14, blood = smoothstep(0.6, 0.66, splash);
          cloth = mix(cloth, vec3(0.1, 0.012, 0.008) * (0.5 + fine), blood); c = mix(c, cloth, coat); wetSkin = blood * coat * 0.5;`}
          float shoe = (1.0 - warm) * (1.0 - blue) * (1.0 - smoothstep(0.1, 0.13, p.y)); c = mix(c, c * vec3(0.3, 0.26, 0.2) * (0.5 + big), shoe); // 더러워진 신발
          wetSkin = max(wetSkin, isSkin * smoothstep(1.35, 1.5, p.y) * 0.55); // 식은땀
          diffuseColor.rgb = c;
        }`).replace('#include <roughnessmap_fragment>', '#include <roughnessmap_fragment>\nroughnessFactor = mix(roughnessFactor, 0.36, wetSkin);');
    };
    material.customProgramCacheKey = () => 'patient' + kind + seed + L;
    return material;
  }

  // ----- 움직임 -----
  // o: { kind 걷는 모양, far 걸은 거리, speed, act: { name, t }, look, jolt, stagger, scream, grin, fall, how, rate, seed, time, still }
  Rig.prototype.mood = function (scream, grin) {
    this.sour = (this.sour || 0) + (scream - (this.sour || 0)) * 0.25; this.smile = (this.smile || 0) + (grin - (this.smile || 0)) * 0.12;
    for (const m of this.faces ??= (() => { const l = []; this.inner.traverse((x) => { if (x.isMesh && x.morphTargetInfluences) l.push(x); }); return l; })()) { m.morphTargetInfluences[0] = this.sour; m.morphTargetInfluences[1] = this.smile * (1 - this.sour); }
  };
  const PLAY = { leap: [0.62, 0, 0.62], stab: [0.9, 0.05, 0.75], hurl: [1.0, 0, 0.9], yell: [1.7, 0.1, 0.62], getup: [1.5, 0, 1], slam: [1.0, 0.05, 0.8] }; // [걸리는 시간, 동작의 처음, 끝]
  Rig.prototype.patient = function (o) {
    const k = o.seed;
    if (o.fall !== undefined) { this.mood(0.55, 0); this.drop(o); return; }
    const go = o.kind, C = clips[go], leg = this.leg || 0.82, pace = o.speed || 0, natural = C.go * leg / C.time, wide = clamp(Math.sqrt(pace / natural), 0.75, 1.45);
    const m = this.pace = (this.pace ?? 1) + ((pace > 0.15 ? 1 : 0) - (this.pace ?? 1)) * 0.16;
    if (this.at === undefined) { this.at = k * 7; this.farWas = o.far || 0; }
    this.at += ((o.far || 0) - this.farWas) / (C.go * leg * wide); this.farWas = o.far || 0;
    this.root.set(0, 0, 0); this.clip(go, this.at);
    if (go !== 'crawl') {
      if (m < 0.99) this.clip(k > 0.5 ? 'shiver' : 'mutter', o.time * (k > 0.5 ? 2.4 : 0.3) + k * 5, 1 - m);
      this.chain();
      if (!o.still && m > 0.05 && Math.abs(wide - 1) > 0.02) for (const [side, s] of [['L', -1], ['R', 1]]) { // 빠르기에 맞춰 보폭을 늘림
        const foot = this.pos(side + '_Foot').clone(), hip = this.pos(side + '_Thigh'), knee = this.pos(side + '_Calf').clone().sub(hip), D = this.D[idx[side + '_Foot']].clone(), toe = this.D[idx[side + '_Toe0']].clone();
        foot.z += (foot.z - hip.z) * (wide - 1) * m; this.reach(side, 'leg', foot, knee.add(new V3(s * 0.05, 0, -0.35)), D); this.D[idx[side + '_Toe0']].copy(toe);
      }
    }
    const act = o.act;
    if (act) {
      const [, a, b] = PLAY[act.name], c = clips[act.name], u = clamp(act.t, 0, 1), w = act.name === 'getup' ? 1 - smooth(u, 0.86, 1) : smooth(u, 0, 0.12) * (1 - smooth(u, 0.78, 1));
      this.clip(act.name, (a + (b - a) * u) * c.time, w, act.name === 'stab' || (act.name === 'hurl' && m > 0.4) ? UPPER : undefined, act.name !== 'stab');
    }
    if (go !== 'crawl' && !act && o.trip > 0) { this.chain(); this.buckle(o); }
    // 온몸을 떨고, 고개를 홱홱 꺾고, 나를 똑바로 쳐다봄
    const t = o.time, live = o.still ? 0 : 1, hurt = o.stagger || 0, j = (o.jolt || 0) * hurt, look = o.look || 0, jerk = Math.max(0, Math.sin(t * 2.3 + k * 20) - 0.8) * 5 * live, shake = (Math.sin(t * 34 + k * 9) * 0.018 + jerk * Math.sin(t * 27) * 0.11) * live, tilt = Math.sin(k * 23) * 0.32 + Math.sin(t * 0.6 + k * 6) * 0.12 * live;
    const turn = (n, x, y, z) => this.D[idx[n]].premultiply(tq.setFromEuler(new THREE.Euler(x, y, z, 'YXZ')));
    const twist = (x, y, z) => { tq.setFromEuler(new THREE.Euler(x, y, z, 'YXZ')); for (const i of UPPER) this.D[i < 0 ? 0 : tools.moveBones[i]].premultiply(tq); };
    if (!(act && act.name === 'getup')) {
      if (hurt > 0.02 || look) twist(hurt * (o.tilt ?? 0.3), look * 0.15 + j * 0.6, j * 0.14 + shake * 0.4);
      const tip = new V3(0, 0, -1).applyQuaternion(this.D[idx.Head]), up = clamp(Math.asin(clamp(tip.y, -1, 1)) + 0.05, -1.2, 0.4); // 고개를 들고 앞을 봄
      turn('Neck', -up * 0.4, look * 0.35, tilt * 0.4 + shake); turn('Head', -up * 0.85 + shake + hurt * (o.nod ?? 0), look * 0.85 - j * 0.3, tilt + shake * 1.5 + j * 0.25);
    }
    this.chain(); if (go !== 'crawl' && !act) this.limpArm(o);
    if (o.climb) for (const [side, s] of [['L', -1], ['R', 1]]) { const up = s * Math.sin(o.climb), S = this.place(idx[side + '_UpperArm']), T = this.pos(side + '_Thigh').clone(); this.reach(side, 'arm', new V3(s * 0.02, 0.36 + up * 0.17, -0.42).add(S), new V3(s * 0.9, -0.5, 0.35)); T.y -= 0.56 + up * 0.16; T.z -= 0.24; this.reach(side, 'leg', T, new V3(s * 0.3, 0.2, -1)); } // 사다리를 번갈아 잡음
    for (const s of ['L', 'R']) this.curl(s, go === 'crawl' ? 0.25 : 0.42 + Math.sin(t * 11 + (s === 'L' ? 0 : 2) + k * 9) * 0.12 * live);
    this.mood(o.scream || 0, o.grin || 0);
    this.apply();
  };
  Rig.prototype.playTime = (n) => PLAY[n][0];

  // ----- 의사 (보스) -----
  // 몸이 2.7미터로 자란 의사: 초록 약이 흐르는 등짐, 두꺼운 고무 호스, 오른팔에 박아 넣은 커다란 주사기, 빛나는 수술용 고글
  function surgeon() {
    const r = new Rig('doctor'), at = (n) => r.t.rest[idx[n]].p, eyes = window.PATIENT_EYES.doctor;
    const steel = new THREE.MeshStandardMaterial({ color: 0x8b8f8c, metalness: 0.85, roughness: 0.38 }), rust = new THREE.MeshStandardMaterial({ color: 0x4d3a2c, metalness: 0.5, roughness: 0.75 }), rubber = new THREE.MeshStandardMaterial({ color: 0x16181a, roughness: 0.55 }), leather = new THREE.MeshStandardMaterial({ color: 0x3a2416, roughness: 0.7 });
    const juice = new THREE.MeshStandardMaterial({ color: 0x1d6b22, emissive: 0x49ff3a, emissiveIntensity: 0.9, roughness: 0.2 }), glass = new THREE.MeshStandardMaterial({ color: 0xbfe8c8, transparent: true, opacity: 0.25, roughness: 0.05, metalness: 0.1, depthWrite: false }), lens = new THREE.MeshStandardMaterial({ color: 0x0c2a10, emissive: 0x7dff5a, emissiveIntensity: 1.6, roughness: 0.1 });
    r.group.updateMatrixWorld(true); r.extra = [steel, rust, rubber, leather, juice, glass, lens]; r.juice = [juice, lens];
    const old = r.dispose.bind(r); r.dispose = () => { old(); for (const m of r.extra) m.dispose(); };
    const stick = (n, mesh) => { mesh.traverse((m) => { if (m.isMesh) m.castShadow = m.material !== glass; }); r.group.add(mesh); mesh.updateMatrixWorld(true); r.bones[idx[n]].attach(mesh); return mesh; };
    const cyl = (a, b, m, r0, r1 = r0, seg = 16) => { const d = b.clone().sub(a), o = new THREE.Mesh(new THREE.CylinderGeometry(r1, r0, d.length(), seg), m); o.position.copy(a).addScaledVector(d, 0.5); o.quaternion.setFromUnitVectors(Y, d.normalize()); return o; };
    const v = (x, y, z) => new V3(x, y, z), tube = (pts, rad, m) => new THREE.Mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts), 24, rad, 8), m);
    // 등짐: 약통 세 개
    const pack = new THREE.Group(); pack.add(new THREE.Mesh(new THREE.BoxGeometry(0.4, 0.44, 0.05), rust)); pack.children[0].position.set(0, 1.28, 0.19);
    for (const x of [-0.13, 0, 0.13]) { const top = x ? 1.5 : 1.58; pack.add(cyl(v(x, 1.08, 0.27), v(x, top, 0.27), glass, 0.058), cyl(v(x, 1.09, 0.27), v(x, top - (x ? 0.1 : 0.05) - Math.abs(x) * 0.3, 0.27), juice, 0.047), cyl(v(x, 1.05, 0.27), v(x, 1.1, 0.27), steel, 0.064), cyl(v(x, top - 0.02, 0.27), v(x, top + 0.04, 0.27), steel, 0.064, 0.04)); }
    for (const y of [1.18, 1.4]) { const band = new THREE.Mesh(new THREE.BoxGeometry(0.42, 0.025, 0.15), steel); band.position.set(0, y, 0.255); pack.add(band); }
    stick('Spine2', pack);
    for (const s of [-1, 1]) stick('Spine2', tube([v(s * 0.13, 1.5, 0.2), v(s * 0.15, 1.56, 0.06), v(s * 0.14, 1.5, -0.1), v(s * 0.13, 1.3, -0.15), v(s * 0.17, 1.12, -0.06), v(s * 0.16, 1.1, 0.17)], 0.02, leather)); // 멜빵
    // 고글과 마스크
    const mid = v((eyes.L[0] + eyes.R[0]) / 2, (eyes.L[1] + eyes.R[1]) / 2, (eyes.L[2] + eyes.R[2]) / 2), gear = new THREE.Group();
    for (const e of [eyes.L, eyes.R]) { const a = v(e[0], e[1], e[2] - 0.004), b = v(e[0] * 1.03, e[1], e[2] - 0.05); gear.add(cyl(a, b, rubber, 0.031, 0.027, 20), cyl(b, v(e[0] * 1.03, e[1], e[2] - 0.056), lens, 0.022, 0.022, 20)); const rim = new THREE.Mesh(new THREE.TorusGeometry(0.0245, 0.004, 8, 24), steel); rim.position.copy(b); gear.add(rim); }
    const strap = new THREE.Mesh(new THREE.TorusGeometry(0.098, 0.011, 6, 28), leather); strap.scale.set(0.86, 1.08, 1.6); strap.rotation.x = Math.PI / 2; strap.position.copy(mid).add(v(0, 0.004, 0.078)); gear.add(strap);
    stick('Head', gear);
    // 오른팔: 쇠테로 조여 놓은 큰 주사기
    const arm = at('R_Forearm'), hand = at('R_Hand'), d = hand.clone().sub(arm).normalize(), out = v(0.8, 0.2, 0.55).addScaledVector(d, -v(0.8, 0.2, 0.55).dot(d)).normalize(), P = (t, h) => arm.clone().addScaledVector(d, t).addScaledVector(out, h), rig = new THREE.Group();
    rig.add(cyl(P(-0.02, 0.085), P(0.3, 0.085), glass, 0.044, 0.044, 20), cyl(P(0.06, 0.085), P(0.29, 0.085), juice, 0.036, 0.036, 20), cyl(P(-0.16, 0.085), P(0.06, 0.085), steel, 0.01), cyl(P(-0.17, 0.085), P(-0.155, 0.085), steel, 0.04), cyl(P(0.02, 0.085), P(0.065, 0.085), rubber, 0.038), cyl(P(0.3, 0.085), P(0.36, 0.085), steel, 0.046, 0.016), cyl(P(0.36, 0.085), P(0.72, 0.085), steel, 0.009, 0.0015, 10));
    for (const t of [0.05, 0.2]) { const ring = new THREE.Mesh(new THREE.TorusGeometry(0.062, 0.011, 8, 24), rust); ring.position.copy(P(t, 0.025)); ring.quaternion.setFromUnitVectors(Z, d); ring.scale.set(1.15, 1.25, 1); rig.add(ring); }
    stick('R_Forearm', rig);
    // 호스: 등짐에서 팔까지 (어깨와 팔꿈치에 나눠 붙임)
    const sh = at('R_UpperArm'); stick('Spine2', tube([v(0.13, 1.54, 0.28), v(0.2, 1.68, 0.22), sh.clone().add(v(0.02, 0.15, 0.1)), sh.clone().add(v(0.03, 0.05, 0.1))], 0.017, rubber));
    stick('R_UpperArm', tube([sh.clone().add(v(0.03, 0.06, 0.1)), sh.clone().lerp(arm, 0.45).add(v(0.08, 0, 0.1)), P(-0.05, 0.12), P(-0.02, 0.085)], 0.017, rubber));
    // 허리에 찬 약병
    for (let i = 0; i < 5; i++) { const x = -0.16 + i * 0.08, a = v(x, 0.985, -0.145 + x * x * 1.6), b = v(x, 1.07, -0.145 + x * x * 1.6); stick('Bip01', new THREE.Group().add(cyl(a, b, i % 2 ? juice : glass, 0.017), cyl(b, v(b.x, b.y + 0.015, b.z), rubber, 0.012))); }
    r.fangs = []; r.others = []; r.chains = []; r.calm = true; // 거대 좀비에게만 있는 것
    r.bones[idx.R_UpperArm].scale.setScalar(1.22); r.bones[idx.L_UpperArm].scale.setScalar(1.1); for (const s of ['L', 'R']) r.bones[idx[s + '_Hand']].scale.setScalar(1.3); r.bones[idx.Head].scale.setScalar(0.94);
    return r;
  }
  return { skin, surgeon };
};
