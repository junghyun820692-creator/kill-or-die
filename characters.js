// 사다리에서 손이나 발 하나가 지금 있을 자리. up: 발의 높이, reach: 발에서 잡는 곳까지, odd: 0이면 짝수 번째, 1이면 홀수 번째 가로대. y: 발에서 잰 높이, off: 옮기는 동안 벽에서 떨어진 정도
// gap: 가로대 사이의 거리. 한쪽이 옮겨 가는 동안 다른 쪽은 늘 잡고 있음
window.rungAt = (up, reach, odd, gap = 0.3) => { const c = ((up + reach - 0.3) / gap - odd) / 2, n = Math.floor(c), t = Math.max(0, (c - n - 0.52) / 0.48), e = t * t * (3 - 2 * t); return { y: 0.3 + gap * (2 * (n + e) + odd) - up, off: Math.sin(e * Math.PI) * 0.1, e }; };
// 사람 모델(주인공, 좀비)을 불러오고 뼈대를 움직이는 코드
// 사람: VALID Avatar Library (MIT, models/PEOPLE-LICENSE.md), 좀비: Microsoft Rocketbox (MIT, characters-rocketbox/LICENSE.md)
window.createCharacterKit = async function (THREE) {
  const { FBXLoader } = await import('three/addons/loaders/FBXLoader.js');
  const { clone: cloneSkinned } = await import('three/addons/utils/SkeletonUtils.js');
  const V3 = THREE.Vector3, Q = THREE.Quaternion;
  const clamp = THREE.MathUtils.clamp;
  const X = new V3(1, 0, 0), Y = new V3(0, 1, 0), Z = new V3(0, 0, 1);

  // 움직일 뼈 (부모가 항상 먼저 나옴)
  const NAMES = ['Bip01', 'Bip01_Spine1', 'Bip01_Spine2', 'Bip01_Neck', 'Bip01_Head'];
  for (const s of ['L', 'R']) {
    NAMES.push(`Bip01_${s}_Thigh`, `Bip01_${s}_Calf`, `Bip01_${s}_Foot`, `Bip01_${s}_Toe0`, `Bip01_${s}_UpperArm`, `Bip01_${s}_Forearm`, `Bip01_${s}_Hand`);
    for (const f of [0, 1, 2, 3, 4]) NAMES.push(`Bip01_${s}_Finger${f}`, `Bip01_${s}_Finger${f}1`, `Bip01_${s}_Finger${f}2`);
  }

  async function image(url, color) {
    const t = await PICTURES.texture(THREE, url);
    t.wrapS = t.wrapT = THREE.RepeatWrapping;
    if (color) t.colorSpace = THREE.SRGBColorSpace;
    t.anisotropy = 4;
    t.needsUpdate = true;
    return t;
  }

  // 좀비 살갗과 옷: 썩은 얼룩, 핏줄, 상처, 찢어지고 더러워진 옷을 그림 위에 덧칠함
  const ROT = `
    float h2(vec2 p) { p = fract(p * vec2(123.34, 456.21)); p += dot(p, p + 45.32); return fract(p.x * p.y); }
    float ns(vec2 p) { vec2 i = floor(p), f = fract(p); f = f * f * (3.0 - 2.0 * f); return mix(mix(h2(i), h2(i + vec2(1, 0)), f.x), mix(h2(i + vec2(0, 1)), h2(i + vec2(1, 1)), f.x), f.y); }
    float fb(vec2 p) { return ns(p) * 0.5 + ns(p * 2.1 + 3.7) * 0.27 + ns(p * 4.3 + 9.1) * 0.15 + ns(p * 9.1) * 0.08; }
    float rotHeight = 0.0, rotWet = 0.0;`;
  function rotten(material, kind, seed) {
    material.onBeforeCompile = (s) => {
      s.fragmentShader = s.fragmentShader.replace('#include <common>', '#include <common>' + ROT).replace('#include <map_fragment>', `#include <map_fragment>
        {
          vec2 u = vMapUv, w = u + (vec2(ns(u * 14.0), ns(u * 14.0 + 7.0)) - 0.5) * 0.05; float seed = ${seed.toFixed(1)};
          vec3 c = diffuseColor.rgb; float lum = dot(c, vec3(0.3, 0.6, 0.1));
          float skin = smoothstep(0.1, 0.24, lum) * (1.0 - smoothstep(0.1, 0.22, c.r - c.g));
          ${kind === 'head' ? `
          vec2 eyeAt = (u - vec2(0.262, 0.066)) / 0.05; float eye = 1.0 - smoothstep(0.9, 1.05, length(eyeAt)), inside = step(u.y, 0.38) * step(u.x, 0.34);
          skin *= 1.0 - inside; // 입속과 눈알은 따로
          float mouth = length((u - vec2(0.5, 0.565)) / vec2(0.085, 0.05));
          ` : `vec2 eyeAt = vec2(9.0); float eye = 0.0, inside = 0.0, mouth = 9.0; skin *= ${seed > 1.5 && seed < 2.5 ? 'step(u.y, 0.2)' : '1.0'};`}
          float big = fb(w * 5.0 + seed), fine = fb(w * 24.0 + seed), tiny = ns(u * 260.0);
          // 살갗: 잿빛, 멍, 썩은 갈색
          vec3 flesh = c * mix(vec3(0.66, 0.6, 0.5), vec3(0.3, 0.27, 0.25), smoothstep(0.42, 0.68, big));
          flesh = mix(flesh, flesh * vec3(0.72, 0.5, 0.62), smoothstep(0.5, 0.72, fb(w * 8.0 + 20.0 + seed)));
          flesh *= 0.62 + fine * 0.62; flesh *= 0.86 + tiny * 0.28;
          float vein = 1.0 - smoothstep(0.0, 0.035, abs(ns(w * 17.0 + seed) - 0.5)) ; flesh = mix(flesh, vec3(0.035, 0.03, 0.045), vein * 0.5 * smoothstep(0.4, 0.6, ns(u * 6.0 + 2.0)));
          // 상처: 벗겨진 살
          float sore = fb(w * 9.0 + seed * 3.1 + 40.0) + fine * 0.12, open = smoothstep(0.665, 0.7, sore), rim = smoothstep(0.6, 0.67, sore) * (1.0 - open);
          vec3 meat = mix(vec3(0.045, 0.008, 0.006), vec3(0.1, 0.022, 0.014), ns(u * vec2(150.0, 60.0)));
          flesh = mix(flesh * (1.0 - rim * 0.7), meat, open);
          // 입가에 마른 피
          float gore = (1.0 - smoothstep(0.5, 1.5, mouth + (fine - 0.5) * 1.6)); flesh = mix(flesh, vec3(0.05, 0.006, 0.004) * (0.6 + fine), gore * 0.85);
          // 옷: 흙과 곰팡이, 찢어진 자국, 말라붙은 피
          vec3 cloth = c * mix(1.0, 0.38, smoothstep(0.38, 0.66, big)); cloth = mix(cloth, vec3(0.05, 0.038, 0.024), smoothstep(0.5, 0.8, fb(w * 11.0 + 5.0)) * 0.7); cloth *= 0.7 + fine * 0.5;
          float slit = ns(w * vec2(30.0, 7.0) + seed * 5.0) + ns(u * 90.0) * 0.16, torn = smoothstep(0.83, 0.87, slit) * ${kind === 'body' ? '1.0' : '0.0'};
          cloth = mix(cloth * (1.0 + smoothstep(0.77, 0.83, slit) * (1.0 - torn) * 0.7), meat * 0.5, torn);
          cloth = mix(cloth, vec3(0.026, 0.008, 0.005), smoothstep(0.6, 0.74, fb(w * 6.5 + seed * 9.0 + 60.0)) * 0.8);
          c = mix(mix(cloth, flesh, skin), c * vec3(0.75, 0.5, 0.42), inside);
          // 눈: 뿌옇고 핏발이 섬
          float far = length(eyeAt), red = smoothstep(0.5, 0.75, ns(vec2(atan(eyeAt.y, eyeAt.x) * 6.0, far * 3.0)));
          vec3 ball = mix(vec3(0.34, 0.27, 0.14), vec3(0.2, 0.025, 0.015), red * smoothstep(0.25, 0.7, far));
          ball = mix(ball, vec3(0.42, 0.45, 0.34), 1.0 - smoothstep(0.24, 0.3, far)); ball *= 1.0 - 0.8 * smoothstep(0.05, 0.0, abs(far - 0.29)); ball = mix(ball, vec3(0.01), 1.0 - smoothstep(0.07, 0.1, far));
          diffuseColor.rgb = mix(c, ball, eye);
          rotWet = max(max(open, gore) * skin, max(eye, inside * 0.7)); rotHeight = (fine * 0.5 + tiny * 0.12 - open * 0.5 + rim * 0.35 - vein * 0.05) * skin - torn * 0.6 * (1.0 - skin);
        }`)
        .replace('#include <roughnessmap_fragment>', '#include <roughnessmap_fragment>\nroughnessFactor = mix(roughnessFactor, 0.45, rotWet);')
        .replace('#include <normal_fragment_maps>', `#include <normal_fragment_maps>
        { vec3 px = dFdx(-vViewPosition), py = dFdy(-vViewPosition), r1 = cross(py, normal), r2 = cross(normal, px); float det = dot(px, r1) * faceDirection;
          vec2 dh = vec2(dFdx(rotHeight), dFdy(rotHeight)) * 0.005; dh *= 1.0 - smoothstep(4.0, 12.0, vViewPosition.z); normal = normalize(abs(det) * normal - sign(det) * (dh.x * r1 + dh.y * r2)); }`);
    };
    material.customProgramCacheKey = () => 'rot' + kind + seed;
    return material;
  }

  // 미리 정리해 둔 모델(정점과 뼈만 담긴 숫자들)을 바로 조립. FBX를 읽는 것보다 훨씬 빠름
  function assemble(data) {
    const bytes = (t) => { const raw = atob(t), u = new Uint8Array(raw.length); for (let i = 0; i < raw.length; i++) u[i] = raw.charCodeAt(i); return u.buffer; };
    const inner = new THREE.Group(), bones = [];
    for (const b of data.bones) {
      const bone = new THREE.Bone(), up = data.bones[b.p];
      bone.name = b.n; bone.position.fromArray(b.at); if (up) bone.position.sub(new V3(...up.at));
      (up ? bones[b.p] : inner).add(bone); bones.push(bone);
    }
    inner.updateMatrixWorld(true);
    const skeleton = new THREE.Skeleton(bones);
    for (const p of data.parts) {
      const g = new THREE.BufferGeometry(), pos = new Uint16Array(bytes(p.pos)), uv = new Uint16Array(bytes(p.uv)), P = new Float32Array(p.n * 3), U = new Float32Array(p.n * 2);
      for (let i = 0; i < P.length; i++) P[i] = p.min[i % 3] + pos[i] / 65535 * p.size[i % 3];
      for (let i = 0; i < U.length; i++) U[i] = p.umin[i % 2] + uv[i] / 65535 * p.usize[i % 2];
      g.setAttribute('position', new THREE.BufferAttribute(P, 3)); g.setAttribute('uv', new THREE.BufferAttribute(U, 2));
      g.setAttribute('normal', new THREE.BufferAttribute(new Float32Array(new Int8Array(bytes(p.nor))).map((v) => v / 127), 3));
      g.setAttribute('skinIndex', new THREE.BufferAttribute(new Uint8Array(bytes(p.si)), 4)); g.setAttribute('skinWeight', new THREE.BufferAttribute(new Uint8Array(bytes(p.sw)), 4, true));
      if (p.col) g.setAttribute('color', new THREE.BufferAttribute(new Float32Array(new Uint8Array(bytes(p.col))).map((v) => (v / 255) ** 2), 3)); // 가방 같은 물건의 색
      g.setIndex(new THREE.BufferAttribute(new (p.n > 65535 ? Uint32Array : Uint16Array)(bytes(p.idx)), 1));
      if (p.mo) { // 표정 (비명, 웃음)
        g.morphTargetsRelative = true;
        g.morphAttributes.position = p.mo.map((t) => new THREE.BufferAttribute(new Float32Array(new Int16Array(bytes(t))).map((v) => v / 200000), 3));
      }
      const m = new THREE.SkinnedMesh(g, new THREE.MeshStandardMaterial());
      m.userData.kinds = [p.kind]; m.userData.many = false;
      inner.add(m); m.bind(skeleton, new THREE.Matrix4());
    }
    if (window.createGear && !data.plain) {
      const list = []; inner.traverse((m) => { if (m.isSkinnedMesh) list.push(m); });
      const m = new THREE.SkinnedMesh(window.createGear(THREE, bones, list), new THREE.MeshStandardMaterial());
      m.userData.kinds = ['gear']; m.userData.many = false; inner.add(m); m.bind(skeleton, new THREE.Matrix4()); data.gearInfo = m.geometry.userData; m.geometry.userData = {};
    }
    return inner;
  }

  const templates = {};
  async function load(name) {
    const data = window.MODELS && window.MODELS[name];
    if (!data) throw new Error(`models/${name}.js 파일이 없어요`);
    const ready = data.parts ? assemble(data) : null;
    const raw = ready ? '' : atob(data.fbx), bytes = new Uint8Array(raw.length);
    for (let i = 0; i < raw.length; i++) bytes[i] = raw.charCodeAt(i);
    // 모델 파일에 적힌 옛날 그림 주소는 무시하고 우리가 준비한 그림을 씀
    const manager = new THREE.LoadingManager();
    manager.setURLModifier(() => 'data:image/gif;base64,R0lGODlhAQABAAAAACw=');
    const inner = ready || new FBXLoader(manager).parse(bytes.buffer, '');
    const lamps = []; inner.traverse((o) => { if (o.isLight) lamps.push(o); }); for (const l of lamps) l.removeFromParent(); // 모델 파일에 딸려 온 불빛. 그냥 두면 좀비 수만큼 맵 전체가 밝아졌다 어두워짐
    const [body, headMap, bodyNormal, headNormal, opacity] = await Promise.all([
      image(data.body, true), data.head && image(data.head, true), data.bodyNormal && image(data.bodyNormal), data.headNormal && image(data.headNormal), data.opacity && image(data.opacity, true)]);
    const make = {
      body: () => new THREE.MeshStandardMaterial({ map: body, normalMap: bodyNormal || null, roughness: 0.85 }),
      head: () => new THREE.MeshStandardMaterial({ map: headMap, normalMap: headNormal || null, roughness: 0.7 }),
      opacity: () => new THREE.MeshStandardMaterial({ map: opacity || headMap, roughness: 0.8, alphaTest: 0.35, side: THREE.DoubleSide }),
    };
    if (data.tint) { const o = make.opacity; make.opacity = () => { const m = o(); m.color.setRGB(...data.tint); return m; }; } // 머리카락 색
    if (data.plain) make.gear = () => new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.7, side: THREE.DoubleSide });
    if (data.gearInfo) {
      const weave = window.gearWeave(THREE), b = make.body, o = make.opacity, w2 = weave.clone(); w2.repeat.set(17, 17); w2.needsUpdate = true;
      make.body = () => window.realPerson(THREE, b(), data.gearInfo, weave);
      make.opacity = () => { const m = o(); m.roughness = 0.66; m.color.setHex(0xb9aca2); return m; };
      make.gear = () => window.realGear(THREE, new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.86, normalMap: w2, normalScale: new THREE.Vector2(0.3, 0.3), side: THREE.DoubleSide }));
    }
    if (data.plain && !data.folk) {
      const b = make.body, o = make.opacity, doctor = name === 'doctor'; (window.PATIENT_EYES ??= {})[name] = data.eyes;
      make.body = () => people.skin(b(), data.eyes, doctor ? 'doctor' : 'patient', doctor ? 4 : Number(name.slice(4)));
      make.opacity = () => { const m = o(); m.color.setHex(0x9a9088); return m; };
    }
    if (name.startsWith('zombie')) {
      const n = Number(name.slice(6)), { body: b, head: h } = make;
      make.body = () => rotten(b(), 'body', n); make.head = () => rotten(h(), 'head', n);
    }
    if (!ready) inner.traverse((m) => {
      if (!m.isMesh) return;
      const kind = (x) => (/opacity/i.test(x.name) ? 'opacity' : /head/i.test(x.name) ? 'head' : 'body');
      m.userData.kinds = [].concat(m.material).map(kind);
      m.userData.many = Array.isArray(m.material);
    });
    // 센티미터를 미터로, 앞쪽을 -Z로 맞춤
    if (!ready) { inner.scale.multiplyScalar(0.01); inner.rotation.y += Math.PI; }
    const holder = new THREE.Group();
    holder.add(inner);
    holder.updateMatrixWorld(true);

    const rest = NAMES.map((n) => {
      const bone = inner.getObjectByName(n);
      if (!bone) throw new Error(`뼈가 없어요: ${n}`);
      let up = bone.parent;
      while (up && !NAMES.includes(up.name)) up = up.parent;
      return {
        name: n, anc: up ? NAMES.indexOf(up.name) : -1,
        q: bone.getWorldQuaternion(new Q()), pq: bone.parent.getWorldQuaternion(new Q()),
        p: bone.getWorldPosition(new V3()), parentInv: bone.parent.matrixWorld.clone().invert(),
      };
    });
    const rootParentInv = inner.getObjectByName('Bip01').parent.matrixWorld.clone().invert();
    holder.remove(inner);
    templates[name] = { inner, rest, make, rootParentInv, ache: !!data.ache, gait: data.gait };
  }

  const idx = Object.fromEntries(NAMES.map((n, i) => [n.replace('Bip01_', ''), i]));

  // 두 방향(뻗는 쪽, 굽는 쪽)으로 회전 만들기
  const mA = new THREE.Matrix4(), mB = new THREE.Matrix4();
  function basis(m, dir, pole) {
    const n = new V3().crossVectors(dir, pole).normalize();
    return m.makeBasis(dir, new V3().crossVectors(n, dir), n);
  }
  function turn(d0, p0, d1, p1) {
    basis(mA, d0, p0); basis(mB, d1, p1);
    return new Q().setFromRotationMatrix(mB.multiply(mA.transpose()));
  }

  // ----- 저장해 둔 동작 (models/moves.js) -----
  const MOVES = window.MOVES, clips = {};
  for (const [k, c] of Object.entries(MOVES.clips)) { const un = (s) => { const raw = atob(s), b = new Uint8Array(raw.length); for (let i = 0; i < raw.length; i++) b[i] = raw.charCodeAt(i); return new Int16Array(b.buffer); }; clips[k] = { ...c, q: un(c.q), p: un(c.p) }; }
  const moveBones = MOVES.bones.map((n) => idx[n] ?? 0), UPPER = MOVES.bones.map((n, i) => (/Spine|Neck|Head|Arm|Hand|Forearm/.test(n) ? i : -1)).filter((i) => i >= 0), LOWER = MOVES.bones.map((n, i) => i).filter((i) => !UPPER.includes(i));
  const ALL = MOVES.bones.map((n, i) => i), mq = new Q(), mq2 = new Q();

  const TOSS = { go: 0.3, end: 1 }; // 던지기: 손에서 떠나는 때, 끝나는 때(초)
  // 여자의 뛰는 동작 다듬기: 왼쪽과 오른쪽 걸음을 똑같이 맞추고, 윗몸이 비틀리고 기우는 것과 발을 엉덩이까지 차올리는 것을 줄임. 처음 한 번만 함
  function neatRun(M) {
    const n = M.n, N = M.bones.length, h = n / 2, at = (b) => M.bones.indexOf(b), swap = M.bones.map((b) => at(b.replace(/^[LR]_/, (x) => (x === 'L_' ? 'R_' : 'L_')))), e = new THREE.Euler(), a = new Q(), b2 = new Q();
    for (const k of ['run', 'fast']) {
      const c = M.woman[k], q = c.q.slice(), p = c.p.slice();
      for (let i = 0; i < n; i++) {
        const j = (i + h) % n;
        for (let b = 0; b < N; b++) { // 반 바퀴 뒤의 반대쪽을 거울처럼 뒤집어 반씩 섞음
          const m = (j * N + swap[b]) * 4; a.fromArray(c.q, (i * N + b) * 4).normalize().slerp(b2.set(c.q[m], -c.q[m + 1], -c.q[m + 2], c.q[m + 3]).normalize(), 0.5);
          const cut = { Bip01: [0.9, 0.5], Spine1: [0.6, 0.4], Spine2: [0.55, 0.35] }[M.bones[b]]; // [비틀림, 옆 기울기]
          if (cut) { e.setFromQuaternion(a, 'YXZ'); e.y *= cut[0]; e.z *= cut[1]; a.setFromEuler(e); }
          a.toArray(q, (i * N + b) * 4);
        }
        for (const [b, o] of [[0, 0], [1, 2], [2, 1]]) { const u = (i * 3 + b) * 3, m = (j * 3 + o) * 3; p[u] = (c.p[u] - c.p[m]) / 2; p[u + 1] = (c.p[u + 1] + c.p[m + 1]) / 2; p[u + 2] = (c.p[u + 2] + c.p[m + 2]) / 2; if (b) { p[u] *= 0.6; const y = p[u + 1]; if (y > 0.1) p[u + 1] = 0.1 + (y - 0.1) * 0.72; } }
      }
      c.q = q; c.p = p;
    }
    let x = 0, y = 0; for (let i = 0; i < n; i++) { const d = M.woman.fast.p[(i * 3 + 2) * 3 + 2] - M.woman.fast.p[(i * 3 + 1) * 3 + 2], t = i / n * Math.PI * 2; x += d * Math.cos(t); y += d * Math.sin(t); } // 왼발이 가장 앞에 있는 때
    M.woman.neat = Math.atan2(y, x) / Math.PI / 2 + 1;
  }
  class Rig {
    constructor(name) {
      const t = templates[name];
      this.t = t;
      this.name = name;
      this.group = new THREE.Group();
      this.inner = cloneSkinned(t.inner);
      this.materials = [];
      this.inner.traverse((m) => {
        if (!m.isMesh) return;
        const list = m.userData.kinds.map((k) => t.make[k]());
        this.materials.push(...list);
        m.material = m.userData.many ? list : list[0];
        m.castShadow = m.receiveShadow = true;
        m.frustumCulled = false; if (m.isSkinnedMesh) m.boundingSphere ??= new THREE.Sphere(new THREE.Vector3(0, 1, 0), 2); // 늘 그리므로 크기를 재지 않아도 됨. 재면 적이 나올 때마다 잠깐 멈칫함
      });
      this.group.add(this.inner);
      this.bones = NAMES.map((n) => this.inner.getObjectByName(n));
      this.D = NAMES.map(() => new Q());
      this.P = t.rest.map((r) => r.p.clone());
      this.root = new V3(); // 몸 전체를 옮기는 양
      // 손에 드는 물건을 붙이는 곳. 어깨 높이에 있음
      this.aim = new THREE.Group();
      this.group.add(this.aim);
    }
    pos(name) { return this.P[idx[name]]; }
    // 뼈의 위치 계산 (부모부터)
    place(i) {
      const r = this.t.rest[i];
      if (r.anc < 0) this.P[i].copy(r.p).add(this.root);
      else this.P[i].copy(r.p).sub(this.t.rest[r.anc].p).applyQuaternion(this.D[r.anc]).add(this.P[r.anc]);
      return this.P[i];
    }
    bend(name, x, y, z) { // 처음 자세에서 얼마나 돌릴지 (몸 기준)
      const i = idx[name] ?? 0;
      this.D[i].setFromEuler(new THREE.Euler(x, y, z, 'YXZ'));
      this.place(i);
      return this.D[i];
    }
    // 팔이나 다리 끝을 target에 닿게 굽히기
    reach(side, kind, target, pole, tipTurn, from) { // from: 어깨를 옮길 곳 (1인칭 팔만)
      const [a, b, c] = (kind === 'arm' ? ['UpperArm', 'Forearm', 'Hand'] : ['Thigh', 'Calf', 'Foot']).map((n) => idx[`${side}_${n}`]);
      const rest = this.t.rest, S = from ? this.P[a].copy(from) : this.place(a);
      if (from) this.bones[a].position.copy(from).applyMatrix4(rest[a].parentInv);
      const u0 = rest[b].p.clone().sub(rest[a].p), l0 = rest[c].p.clone().sub(rest[b].p);
      const la = u0.length(), lb = l0.length();
      const v = target.clone().sub(S), d = clamp(v.length(), Math.abs(la - lb) + 0.02, la + lb - 0.002);
      v.normalize();
      const p = pole.clone().addScaledVector(v, -pole.dot(v)).normalize();
      const cos = clamp((la * la + d * d - lb * lb) / (2 * la * d), -1, 1);
      const joint = v.clone().multiplyScalar(la * cos).addScaledVector(p, la * Math.sqrt(1 - cos * cos));
      const end = v.clone().multiplyScalar(d);
      const pole0 = kind === 'arm' ? Z : Z.clone().negate();
      this.D[a].copy(turn(u0.normalize(), pole0, joint.clone().normalize(), p));
      this.place(b);
      this.D[b].copy(turn(l0.normalize(), pole0, end.sub(joint).normalize(), p));
      this.place(c);
      if (tipTurn && kind === 'arm') { // 손목이 비틀린 만큼 팔뚝도 반쯤 같이 돌림
        const t = this.D[b].clone().invert().multiply(tipTurn), k = t.x * l0.x + t.y * l0.y + t.z * l0.z;
        t.set(l0.x * k, l0.y * k, l0.z * k, t.w).normalize();
        if (t.w < 0) t.set(-t.x, -t.y, -t.z, -t.w);
        this.D[b].multiply(new Q().slerp(t, from ? 0.8 : 0.6));
        if (from) { // 1인칭: 비틀림이 팔꿈치에 몰려 소매가 접히지 않게 위팔도 같이 돌림
          const line = new Q().setFromUnitVectors(end.clone().normalize(), joint.clone().normalize());
          this.D[a].copy(line).multiply(this.D[b]).multiply(new Q().setFromUnitVectors(u0, l0));
        }
      }
      this.D[c].copy(tipTurn || this.D[b]);
      if (kind !== 'arm') this.D[idx[`${side}_Toe0`]].copy(this.D[c]);
    }
    curl(side, amount, thumb = 0.3, point = 0) { // point: 검지를 방아쇠 쪽으로 내리는 정도. // 손가락 쥐기. amount: 하나 또는 [검지, 중지, 약지, 새끼]
      const s = side === 'L' ? 1 : -1, hand = this.D[idx[`${side}_Hand`]];
      const set = (f, k, turn) => this.D[idx[`${side}_Finger${f}${k || ''}`]].copy(hand).multiply(turn);
      for (const f of [1, 2, 3, 4]) {
        const a = Array.isArray(amount) ? amount[f - 1] : amount;
        for (const [k, m] of [[0, 1], [1, 2.35], [2, 3.1]]) { const t = new Q().setFromAxisAngle(Z, s * a * m); if (f === 1 && point) t.premultiply(new Q().setFromAxisAngle(Y, s * point)); set(f, k, t); }
      }
      for (const [k, m] of [[0, 1], [1, 1.5], [2, 2.1]]) set(0, k, new Q().setFromAxisAngle(X, -0.45 * thumb * m).premultiply(new Q().setFromAxisAngle(Y, s * 0.75 * thumb * m)));
    }
    // 카람빗의 자리: 고리는 검지에 끼우고, 손잡이는 새끼손가락 쪽으로. spin: 돌아간 각도, free: 1이면 손가락에 걸고 돌리는 중, 0이면 꽉 쥠
    knife(spin, free, out) {
      const P = (f) => this.place(idx['R_Finger' + f]), a = P('1'), b = P('11'), c = P('12'), d = P('4').clone();
      P('41'); d.lerp(P('42').clone().sub(c).add(a), 1 - free); // 쥐었을 때는 굽힌 손가락을 따라 손잡이가 놓임
      const x = b.clone().sub(c).normalize(), down = d.clone().sub(a).addScaledVector(x, -d.clone().sub(a).dot(x)).normalize();
      const y = down.negate(), z = new V3().crossVectors(x, y), p = b.clone().lerp(c, 0.45 + 0.4 * free).lerp(a, 0.5 * (1 - free));
      return out.makeBasis(x, y, z).setPosition(p).multiply(new THREE.Matrix4().makeRotationX(spin));
    }
    // 손으로 잡기. h: { p 잡는 곳, dir 손가락 쪽, palm 손바닥 쪽, curl, thumb, out }, m: h가 적힌 좌표를 몸 좌표로 바꾸는 행렬
    // 손목이 꺾여 보이지 않게 팔뚝을 손과 나란히 둠. free: 1인칭이라 어깨를 화면 밖의 편한 곳에 둘 수 있음
    hold(side, h, m, pole, free) {
      const s = side === 'L' ? -1 : 1, rest = this.t.rest, [ia, ib, ic] = ['UpperArm', 'Forearm', 'Hand'].map((n) => idx[`${side}_${n}`]);
      const f0 = rest[idx[`${side}_Finger2`]].p.clone().sub(rest[ic].p), len = f0.length(), la = rest[ib].p.distanceTo(rest[ia].p), lb = rest[ic].p.distanceTo(rest[ib].p);
      const dir0 = h.dir.clone().transformDirection(m), palm0 = h.palm.clone().transformDirection(m), grip = h.p.clone().applyMatrix4(m);
      palm0.addScaledVector(dir0, -palm0.dot(dir0)).normalize();
      const dir = dir0.clone(), palm = palm0.clone(), wrist = new V3();
      const put = () => wrist.copy(grip).addScaledVector(dir, -len * (h.along ?? 0.98)).addScaledVector(palm, -(h.out ?? 0.03));
      put();
      let from = null, bend = pole;
      if (free) {
        // 팔은 화면 아래쪽 구석에서 올라오고, 손목은 30도 넘게 꺾이지 않음
        const f = dir.clone().multiplyScalar(0.25).addScaledVector(new V3(-s * 0.22, 0.62, -1).normalize(), 0.75).normalize(), over = dir.angleTo(f) - 0.52;
        if (over > 0) f.applyAxisAngle(new V3().crossVectors(f, dir).normalize(), over);
        const elbow = wrist.clone().addScaledVector(f, -lb);
        from = elbow.clone().add(new V3(s * 0.12, 0.05, 1).normalize().multiplyScalar(0.25).addScaledVector(f, -0.75).normalize().multiplyScalar(la));
        bend = elbow.sub(from);
      } else {
        const S = this.place(ia).clone(), far = wrist.distanceTo(S) - (la + lb) * 0.95;
        if (far > 0 && side === 'L') { grip.add(new V3(0, 0, Math.min(far * 1.2, 0.1)).transformDirection(m).multiplyScalar(Math.min(far * 1.2, 0.1))); put(); } // 너무 멀면 조금 앞쪽을 잡음
        for (let k = 0; k < 4; k++) {
          const v = wrist.clone().sub(S), d = clamp(v.length(), Math.abs(la - lb) + 0.02, la + lb - 0.002);
          v.normalize();
          bend = wrist.clone().addScaledVector(dir, -lb).sub(S).normalize().multiplyScalar(0.8).addScaledVector(pole.clone().normalize(), 0.45);
          const p = bend.clone().addScaledVector(v, -bend.dot(v)).normalize(), cos = clamp((la * la + d * d - lb * lb) / (2 * la * d), -1, 1);
          const elbow = S.clone().addScaledVector(v, la * cos).addScaledVector(p, la * Math.sqrt(1 - cos * cos)), f = wrist.clone().sub(elbow).normalize();
          const ang = dir0.angleTo(f), give = clamp(ang - 0.4, 0, 0.45);
          const q = new Q().setFromAxisAngle(new V3().crossVectors(dir0, f).normalize(), give);
          dir.copy(dir0).applyQuaternion(q); palm.copy(palm0).applyQuaternion(q);
          put();
        }
      }
      this.reach(side, 'arm', wrist, bend, turn(f0.normalize(), new V3(0, -1, 0), dir, palm), from);
      this.curl(side, h.curl, h.thumb, h.point);
    }
    // 1인칭용: 팔만 남기고 나머지는 지움
    armsOnly() {
      this.inner.traverse((m) => {
        if (!m.isSkinnedMesh) return;
        const g = m.geometry, B = m.skeleton.bones.map((b) => /UpperArm|Forearm|Hand|Finger/.test(b.name)), si = g.attributes.skinIndex, sw = g.attributes.skinWeight;
        const arm = (v) => { let w = 0; for (let k = 0; k < 4; k++) if (B[si.getComponent(v, k)]) w += sw.getComponent(v, k); return w > 0.5; };
        const all = g.index ? g.index.array : null, n = all ? all.length : g.attributes.position.count, list = [], groups = [];
        for (const q of g.groups.length ? g.groups : [{ start: 0, count: n, materialIndex: 0 }]) {
          const from = list.length;
          for (let t = q.start; t < Math.min(q.start + q.count, n); t += 3) {
            const v = [0, 1, 2].map((k) => (all ? all[t + k] : t + k));
            if (v.every(arm)) list.push(...v);
          }
          groups.push([from, list.length - from, q.materialIndex]);
        }
        const h = new THREE.BufferGeometry();
        for (const k in g.attributes) h.setAttribute(k, g.attributes[k]);
        h.setIndex(list);
        for (const q of groups) h.addGroup(...q);
        m.geometry = h;
        m.castShadow = m.receiveShadow = false;
        m.visible = list.length > 0;
      });
    }
    // 1인칭 팔. right와 left: 잡을 곳 (없으면 화면 밖으로 내림), m: 무기의 자리
    view(right, left, m) {
      this.root.set(0, 0, 0);
      for (const n of ['Bip01', 'Spine1', 'Spine2', 'Neck', 'Head']) this.bend(n, 0, 0, 0);
      for (const [side, s, h] of [['R', 1, right], ['L', -1, left]]) {
        if (h) this.hold(side, h, m, null, true);
        else { const S = this.t.rest[idx[`${side}_UpperArm`]].p; this.reach(side, 'arm', S.clone().add(new V3(s * 0.1, -0.5, 0.1)), new V3(s, 0, 1), null, S); this.curl(side, 0.3); }
      }
      this.apply();
    }
    // 이모트: emotes.js에서 계산한 자세대로 몸을 움직임
    dance(o) {
      const spin = new Q().setFromAxisAngle(Y, o.turn || 0), v = (a) => new V3(...a), Z0 = [0, 0, 0];
      this.root.fromArray(o.root || Z0);
      for (const [n, k] of [['Bip01', 'hips'], ['Spine1', 'spine'], ['Spine2', 'chest'], ['Neck', 'neck'], ['Head', 'head']]) this.bend(n, ...(o[k] || Z0));
      for (const [side, s] of [['L', -1], ['R', 1]]) {
        const F = o[side + 'F'] || {}, foot = this.t.rest[idx[`${side}_Foot`]].p.clone().add(v(F.at || Z0)), tip = F.tip || Z0, H = o[side];
        const toe = new Q().setFromEuler(new THREE.Euler(tip[0], tip[1] - s * 0.14, tip[2], 'YXZ'));
        if (tip[0] < 0) foot.y += Math.sin(-tip[0]) * 0.13; // 뒤꿈치를 들면 발목도 올라감
        this.reach(side, 'leg', foot, v(F.knee || [s * 0.15, 0, -1]), toe);
        const S = H.near ? this.pos(H.near).clone() : this.place(idx[`${side}_UpperArm`]).clone();
        let hand = null;
        if (H.dir) {
          const f0 = this.t.rest[idx[`${side}_Finger2`]].p.clone().sub(this.t.rest[idx[`${side}_Hand`]].p).normalize(), d = v(H.dir).normalize(), p = v(H.palm); p.addScaledVector(d, -p.dot(d)).normalize();
          hand = turn(f0, new V3(0, -1, 0), d, p);
        }
        this.reach(side, 'arm', S.add(v(H.at)), v(H.pole), hand);
        this.curl(side, H.curl ?? 0.3, H.thumb ?? 0.3);
      }
      this.inner.quaternion.copy(spin).multiply(this.t.inner.quaternion);
      this.apply();
    }
    // 지금 자세를 기억해 두고, 다음 자세로 부드럽게 넘어감
    keep() { this.mix = { k: 0, root: this.root.clone(), D: this.D.map((q) => q.clone()), turn: this.inner.quaternion.clone() }; }
    apply() {
      const q = new Q(), M = this.mix;
      if (M) {
        const k = M.k * M.k * (3 - 2 * M.k);
        if (M.k >= 1) this.mix = null;
        else { this.D.forEach((d, i) => d.copy(q.copy(M.D[i]).slerp(d, k))); this.root.lerp(M.root, 1 - k); this.inner.quaternion.copy(q.copy(M.turn).slerp(this.inner.quaternion, k)); }
      }
      this.bones.forEach((bone, i) => {
        const r = this.t.rest[i];
        q.copy(r.pq);
        if (r.anc >= 0) q.premultiply(this.D[r.anc]);
        bone.quaternion.copy(q.invert()).multiply(this.D[i]).multiply(r.q);
      });
      this.bones[0].position.copy(this.t.rest[0].p).add(this.root).applyMatrix4(this.t.rootParentInv);
    }
    legs(o) { // 걷기: phase 걸음, stride 보폭, dir 가는 방향, lift 발 드는 높이
      for (const [side, s, k] of [['L', -1, 0], ['R', 1, Math.PI]]) {
        const foot = this.t.rest[idx[`${side}_Foot`]].p, a = o.phase + k, up = Math.max(0, -Math.sin(a));
        const drag = o.drag && side === 'R' ? 0.35 : 1;
        const t = new V3(foot.x + s * (o.wide || 0) + o.dir.x * Math.cos(a) * o.stride, foot.y + up * o.lift * drag, foot.z + o.dir.z * Math.cos(a) * o.stride * drag);
        if (o.tuck) { t.y += o.tuck * (side === 'L' ? 1 : 0.6); t.z += side === 'L' ? -0.12 : 0.16; }
        if (o.slide) { t.z -= o.slide * (side === 'L' ? 0.75 : 0.35); t.y += side === 'L' ? 0.06 : 0; }
        this.reach(side, 'leg', t, new V3(s * 0.12, 0, -1), new Q().setFromAxisAngle(X, -up * 0.5 * Math.sign(o.stride) * (o.dir.z <= 0 ? 1 : -1) + (o.slide ? 0.7 : 0)));
      }
    }
    dispose() { for (const m of this.materials) m.dispose(); this.group.traverse((m) => { if (m.isSkinnedMesh) m.skeleton.dispose(); }); } // 뼈 그림도 지워서 오래 해도 쌓이지 않게
    glow(hex) { for (const m of this.materials) m.emissive.setHex(hex); }

    // 저장해 둔 동작의 한 순간을 지금 자세에 k만큼 섞음. at: 초 또는 바퀴(loop), bones: 섞을 뼈, move: 골반 위치까지 섞을지
    clip(name, at, k = 1, bones = ALL, move = true) {
      const c = clips[name], N = moveBones.length, x = c.loop ? (at - Math.floor(at)) * c.n : clamp(at / c.time, 0, 1) * (c.n - 1), i = Math.min(Math.floor(x), c.n - 1), j = c.loop ? (i + 1) % c.n : Math.min(i + 1, c.n - 1), t = x - i;
      if (!this.fit) { // 사람마다 다른 팔다리 방향을 맞춤
        const rest = this.t.rest, next = { UpperArm: 'Forearm', Forearm: 'Hand', Thigh: 'Calf', Calf: 'Foot' };
        this.leg = rest[0].p.y - rest[idx.L_Foot].p.y;
        this.fit = MOVES.bones.map((n) => { const d = MOVES.rest[n]; return d ? new Q().setFromUnitVectors(rest[idx[n.slice(0, 2) + next[n.slice(2)]]].p.clone().sub(rest[idx[n]].p).normalize(), new V3(...d).normalize()) : /Hand/.test(n) ? n[0] : null; });
        this.fit = this.fit.map((f, i) => (f === 'L' || f === 'R' ? this.fit[MOVES.bones.indexOf(f + '_Forearm')] : f));
      }
      if (move && k > 0) { const o = new V3(); for (const [f, w] of [[i, 1 - t], [j, t]]) o.add(new V3(c.p[f * 3], c.p[f * 3 + 1], c.p[f * 3 + 2]).multiplyScalar(w * this.leg / 8192)); this.root.lerp(o, k); }
      for (const b of bones) {
        mq.fromArray(c.q, (i * N + b) * 4).slerp(mq2.fromArray(c.q, (j * N + b) * 4), t).normalize();
        if (this.fit[b]) mq.multiply(this.fit[b]);
        if (k >= 1) this.D[moveBones[b]].copy(mq); else this.D[moveBones[b]].slerp(mq, k);
      }
    }
    chain() { for (const b of moveBones) this.place(b); } // 뼈의 위치를 다시 계산
    // 쓰러지기. o: { fall 쓰러진 뒤 시간(초), how 모양, rate 빠르기 }
    drop(o) {
      const c = clips[o.how], was = this.last || (this.last = this.D.map((q) => q.clone()));
      if (!this.lastRoot) this.lastRoot = this.root.clone();
      const into = clamp(o.fall / 0.18, 0, 1);
      this.mix = null; this.inner.quaternion.copy(this.t.inner.quaternion);
      this.root.set(0, 0, 0); this.clip(o.how, Math.min(Math.max(0, o.fall) * (o.rate || 1), c.time));
      if (into < 1) { this.D.forEach((q, i) => { mq.copy(q); q.copy(was[i]).slerp(mq, into); }); this.root.lerp(this.lastRoot, 1 - into); }
      this.chain(); for (const s of ['L', 'R']) this.curl(s, 0.4);
      this.apply();
    }
    // 손바닥 안의 자리 (수류탄을 쥐는 곳). out: 행렬
    palm(side, out) {
      const rest = this.t.rest, h = idx[side + '_Hand'], D = this.D[h], f0 = rest[idx[side + '_Finger2']].p.clone().sub(rest[h].p), len = f0.length();
      const dir = f0.normalize().applyQuaternion(D), down = new V3(0, -1, 0).applyQuaternion(D); down.addScaledVector(dir, -down.dot(dir)).normalize();
      const y = new V3().crossVectors(dir, down).multiplyScalar(side === 'R' ? 1 : -1), x = down.clone().negate();
      return out.makeBasis(x, y, new V3().crossVectors(x, y)).setPosition(this.pos(side + '_Hand').clone().addScaledVector(dir, len * 0.98).addScaledVector(down, 0.034));
    }
    crown(out) { return out.set(0, 0.12, 0).applyQuaternion(this.D[idx.Head]).add(this.pos('Head')); } // 머리 가운데

    // 발이 땅에 닿는 순간이면 true. 들렸던 발이 내려왔을 때 한 번만
    stepped() {
      const s = this.feet || (this.feet = { L: false, R: false }); let hit = false;
      for (const side of ['L', 'R']) {
        const n = side + '_Foot', up = this.pos(n).y - this.t.rest[idx[n]].p.y;
        if (up > 0.055) s[side] = true; else if (s[side] && up < 0.03) { s[side] = false; hit = true; }
      }
      return hit;
    }

    // 걸음 계산. 실제로 움직인 속도만큼만 발을 옮겨서 발이 바닥에서 미끄러지지 않게 함
    // o.vel: 몸 기준 속도 { x 오른쪽, z 뒤쪽 }, o.dt: 지난 시간
    gait(o) {
      const M = window.MOTION, C = M[this.t.gait || this.name] || M.man; if (M.woman && !M.woman.neat) neatRun(M);
      const g = this.g || (this.g = { u: 0, v: 0, yaw: 0, w: 0, air: 0, push: 0, fall: 0, lead: 'L', slide: 0, back: false, reach: 1, q: Object.fromEntries(M.bones.map((n) => [n, new Q()])), p: [new V3(), new V3(), new V3()] });
      const dt = o.dt || 0, vel = o.vel || { x: 0, z: 0 }, speed = Math.hypot(vel.x, vel.z), ease = (k) => 1 - Math.exp(-k * dt);
      if (o.air && !g.jump) g.lead = g.p[1].z <= g.p[2].z ? 'L' : 'R'; // 앞에 있던 다리가 먼저 올라감
      g.jump = !!o.air;
      if (o.air) { // 박차기(push), 꼭대기, 착지 준비(fall)
        const u = (o.vy || 0) / 8, push = clamp(u * 1.9 - 0.8, 0, 1), fall = clamp(-u * 1.5 - 0.15, 0, 1), k = 1 - Math.exp(-20 * dt);
        g.push += (push - g.push) * (g.air < 0.1 ? 1 : k); g.fall += (fall - g.fall) * (g.air < 0.1 ? 1 : k);
      }
      g.air += ((o.air ? 1 : 0) - g.air) * ease(o.air ? 20 : 26);
      g.slide += ((o.slide ? 1 : 0) - g.slide) * ease(16);
      if (speed > 0.3 && !o.slide) {
        let a = Math.atan2(-vel.x, -vel.z);
        const back = Math.abs(a) > (g.back ? 1.45 : 1.75);
        if (back) a -= Math.sign(a) * Math.PI; // 뒤로 갈 때는 몸을 돌리지 않고 뒷걸음질
        if (back !== g.back) { g.back = back; g.v = -g.v; }
        g.yaw = g.w < 0.1 ? a : g.yaw + (a - g.yaw) * ease(11);
      }
      const moving = o.slide ? 0 : speed;
      g.v += ((g.back ? -moving : moving) - g.v) * ease(moving ? 25 : 14);
      const v = Math.abs(g.v), mix = (a, b) => clamp((v - a) / (b - a), 0, 1);
      g.w += (clamp(v / 1.1, 0, 1) - g.w) * ease(18);
      const run = mix(1.5, 2.7), fast = g.back ? 0 : mix(3.4, 5.2), W = [['walk', 1 - run], ['run', run * (1 - fast)], ['fast', run * fast]].filter((x) => x[1] > 0);
      const cycle = W.reduce((s, [n, k]) => s + C[n].cycle * k, 0), rate = W.reduce((s, [n, k]) => s + k / C[n].time, 0);
      g.reach = clamp(Math.sqrt(v / (cycle * rate)), 0.55, 1.3) * (1 - 0.1 * (C.neat ? run : 0)); g.neat = (g.neat || 0) + ((C.neat && !g.back ? run : 0) - (g.neat || 0)) * ease(12); g.fast = fast; // 빨라지면 보폭과 걸음 수가 함께 늘어남
      g.low = clamp(o.crouch || 0, 0, 1) * (1 - g.slide) * (1 - g.air); // 앉은 정도. 앉아서 걸을 때는 발을 낮고 짧게 옮김
      const short = 0.7 + 0.2 * v; g.stride = short * 0.53;
      if (C.hit === undefined) { let m = 9; C.hit = 0; for (let k = 0; k < M.n; k++) { const z = C.run.p[(k * 3 + 1) * 3 + 2]; if (z < m) { m = z; C.hit = k / M.n; } } } // 왼발이 가장 앞에 있는 때
      if (!o.air) g.u += g.v / (cycle * g.reach * (1 - g.low) + short * g.low) * dt;
      g.u -= Math.floor(g.u);
      const x = g.u * M.n, i = Math.floor(x) % M.n, j = (i + 1) % M.n, t = x - Math.floor(x), q = new Q(), q2 = new Q(), a = new V3(), N = M.bones.length;
      for (const p of g.p) p.set(0, 0, 0);
      let sum = 0;
      for (const [n, k] of W) {
        const c = C[n];
        sum += k;
        M.bones.forEach((name, b) => {
          q.fromArray(c.q, (i * N + b) * 4).slerp(q2.fromArray(c.q, (j * N + b) * 4), t).normalize();
          if (sum === k) g.q[name].copy(q); else g.q[name].slerp(q, k / sum);
        });
        g.p.forEach((p, b) => p.addScaledVector(a.fromArray(c.p, (i * 3 + b) * 3).multiplyScalar(1 - t).addScaledVector(new V3().fromArray(c.p, (j * 3 + b) * 3), t), k));
      }
      return g;
    }

    // ----- 주인공 자세 -----
    // o: { weapon, pitch, vel, dt, crouch(0~1), slide, air, dip, recoil, punch, time }
    hero(o) {
      this.inner.quaternion.copy(this.t.inner.quaternion);
      const breath = Math.sin(o.time * 1.8) * 0.006;
      const armed = o.weapon !== 'none', bomb = o.weapon === 'grenade', one = o.weapon === 'pistol' && !!o.gun && !!o.gun.userData.hold.help; // one: 한 손 권총
      const g = this.gait(o), twist = !armed || bomb ? 0 : o.weapon === 'rifle' ? -0.75 : one ? 0.42 * (1 - 0.45 * g.w) : -0.2;
      this.last = this.lastRoot = null;
      // 제자리에서 돌 때: 발은 그 자리에 두고 몸부터 돌다가, 많이 돌면 발을 옮겨 디딤
      const calm = clamp(1 - g.w - g.air - g.slide - (o.climb > 0 ? 1 : 0), 0, 1);
      if (o.turn !== undefined) {
        const d = g.turn === undefined ? 0 : Math.atan2(Math.sin(o.turn - g.turn), Math.cos(o.turn - g.turn)), dt = o.dt || 0;
        g.turn = o.turn; g.off = clamp((g.off || 0) - d, -1.15, 1.15) * (calm > 0.9 ? 1 : Math.exp(-14 * dt));
        g.idle = Math.abs(d) > 0.002 ? 0 : (g.idle || 0) + dt;
        if (Math.abs(g.off) > 0.7 || (g.idle > 0.35 && Math.abs(g.off) > 0.12)) g.step = true;
        if (Math.abs(g.off) < 0.04) g.step = false;
        const gone = g.step ? g.off * (1 - Math.exp(-9 * dt)) : 0; g.off -= gone;
        g.lift = (g.lift || 0) + ((g.step ? Math.min(1, Math.abs(gone) / (dt || 1) / 2.2) : 0) - (g.lift || 0)) * (1 - Math.exp(-20 * dt));
        g.pace = (g.pace || 0) + (g.step ? dt * 11 : 0);
      }
      const off = (g.off || 0) * calm, ouch = o.hurt || 0;
      const w = g.w * (1 - g.air) * (1 - g.slide), wb = w * (1 - 0.85 * g.low), hips = g.yaw * (armed ? 0.62 : 0.85), chest = armed ? 0 : hips * 0.6;
      const yaw = (a) => new Q().setFromAxisAngle(Y, a), move = (n, k) => new Q().slerp(g.q[n], k);
      const tilt = (x, y) => new Q().setFromEuler(new THREE.Euler(x, y, 0, 'YXZ'));
      const set = (n, q) => { const i = idx[n] ?? 0; this.D[i].copy(q); this.place(i); };
      const body = armed ? (g.back ? 0.15 : 0.45) : g.back ? 0.35 : 1; // 무기를 들면 윗몸은 덜 흔들림
      this.root.set((one ? 0.015 : 0) * (1 - w) + Math.sin(o.time * 0.7) * 0.006 * calm, -0.025 - (one || o.weapon === 'rifle' ? 0.022 * (1 - w) : 0) - ouch * 0.03 + (o.bob || 0) - o.crouch * (0.4 + g.slide * 0.22 - 0.11 * w) + Math.cos(g.u * Math.PI * 4) * 0.01 * g.low * w + breath, g.slide * 0.1 + (1 - g.slide) * o.crouch * 0.06)
        .add(g.p[0].clone().multiplyScalar(wb).applyAxisAngle(Y, hips));
      set('Bip01', yaw(hips * w + twist * 0.3 * (1 - w) + off * 0.45).multiply(move('Bip01', wb)));
      const lean = (one ? -0.05 : o.weapon === 'rifle' ? -0.06 : 0) - ouch * 0.22 + g.slide * 0.45 - o.crouch * (0.25 + 0.2 * w) * (1 - g.slide) + (o.bob || 0) * 0.9 + g.air * (g.push * 0.05 - (1 - g.push - g.fall) * 0.12 - g.fall * 0.07);
      set('Spine1', tilt(lean + o.pitch * 0.2, (hips * 0.5 * w) + twist * 0.6 + chest * 0.4 * w + off * 0.2 + ouch * 0.12).multiply(move('Spine1', wb * body)));
      set('Spine2', tilt(lean + o.pitch * 0.4, twist + chest * w).multiply(move('Spine2', wb * body)));
      this.bend('Neck', o.pitch * 0.5 - (armed ? 0 : 0.1 * w), twist * 0.4 + chest * 0.4 * w, 0);
      this.bend('Head', o.pitch * 0.75 - ouch * 0.3, chest * 0.2 * w + ouch * 0.15, one ? -0.05 : o.weapon === 'rifle' ? 0.07 : 0);
      // 다리: 발을 실제 사람 동작대로 놓고 무릎을 맞춤
      const C0 = window.MOTION[this.t.gait || this.name] || window.MOTION.man;
      for (const [side, s, k] of [['L', -1, 1], ['R', 1, 2]]) {
        const foot = this.t.rest[idx[`${side}_Foot`]].p, f = g.p[k], stance = one ? (side === 'L' ? 0.13 : -0.12) : bomb ? (side === 'L' ? -0.13 : 0.12) : armed ? (side === 'L' ? -0.11 : 0.1) : (side === 'L' ? -0.02 : 0.03);
        const t = new V3(foot.x + s * (0.02 + o.crouch * 0.05), foot.y, foot.z + stance);
        const step = new V3(f.x, 0, 0).applyAxisAngle(Y, hips).add(new V3(0, 0, f.z * g.reach).applyAxisAngle(Y, g.yaw));
        step.setY(foot.y + f.y); let toe = 0;
        if (g.low > 0) { // 앉아서 걷기: 디딘 발은 바닥에 붙어 있고, 옮기는 발은 낮게 스치듯 앞으로
          const ph = (g.u - C0.hit + (side === 'L' ? 0 : 0.5) + 2) % 1, D = 0.53, r = (ph - D) / (1 - D), e = r * r * (3 - 2 * r), up = r > 0 ? Math.sin(r * Math.PI) : 0;
          toe = (r > 0 ? -0.42 * (1 - e) + 0.1 * up : -0.42 * clamp((ph / D - 0.68) / 0.32, 0, 1) ** 2) * (g.back ? 0.3 : 1);
          const side2 = new V3(s * (0.085 + 0.03 * o.crouch), 0, 0.02).applyAxisAngle(Y, hips), go = new V3(0, 0, (r > 0 ? 0.5 - e : ph / D - 0.5) * g.stride).applyAxisAngle(Y, g.yaw);
          step.lerp(side2.add(go).setY(foot.y + up * 0.075 - toe * 0.11), g.low);
        }
        t.lerp(step, g.w);
        if (off || g.lift > 0.01) { t.applyAxisAngle(Y, off); t.y += Math.max(0, Math.sin((g.pace || 0) + (s > 0 ? Math.PI : 0))) * 0.09 * (g.lift || 0) * calm; }
        // 점프: [발 높이, 앞뒤, 발끝 각도]를 박차기, 꼭대기, 착지 준비 순서로 섞음
        const jog = clamp(Math.abs(g.v) / 5, 0, 1), first = side === g.lead, J = [0, 1, 2].map((i) => {
          const mix = (stand, runs) => stand[i] + (runs[i] - stand[i]) * jog;
          const P = first ? mix([-0.05, 0.04, -0.75], [0.3, -0.26, -0.15]) : mix([-0.05, 0.07, -0.8], [-0.05, 0.34, -0.95]);
          const A = first ? mix([0.27, -0.06, -0.45], [0.3, -0.34, -0.2]) : mix([0.2, 0.12, -0.6], [0.32, 0.36, -1.05]);
          const F = first ? mix([0.02, -0.08, -0.2], [0.03, -0.3, 0.12]) : mix([0.05, 0.05, -0.35], [0.17, 0.2, -0.6]);
          return P * g.push + F * g.fall + A * Math.max(0, 1 - g.push - g.fall);
        });
        if (g.air > 0) t.lerp(new V3(foot.x + s * 0.03, foot.y + J[0], foot.z).add(new V3(0, 0, J[1] * (g.back ? -1 : 1)).applyAxisAngle(Y, g.yaw)), g.air);
        t.lerp(new V3(foot.x + s * 0.07, foot.y + (side === 'L' ? 0.06 : 0), foot.z - (side === 'L' ? 0.75 : 0.35)), g.slide);
        const flat = yaw(s * (one ? -0.24 : -0.16) + twist * 0.2 + off).slerp(yaw(hips).multiply(g.q[`${side}_Foot`]), w * (1 - g.low)).slerp(yaw(hips * 0.9 + s * -0.12).multiply(tilt(toe, 0)), w * g.low);
        if (g.air > 0) flat.slerp(yaw(g.yaw * 0.6 * jog).multiply(tilt(J[2], s * -0.1)), g.air);
        if (g.slide > 0) flat.slerp(tilt(0.7, 0), g.slide);
        this.reach(side, 'leg', t, new V3(s * 0.12, 0, -1).applyAxisAngle(Y, hips * w), flat);
        this.D[idx[`${side}_Toe0`]].copy(flat).slerp(yaw(hips).multiply(g.q[`${side}_Toe0`]), w * (1 - g.low)).slerp(yaw(hips * 0.9 + s * -0.12).multiply(tilt(Math.max(toe, 0), 0)), w * g.low);
      }

      this.aim.position.copy(this.pos('Neck')).add(new V3(0, -0.05 - (o.lag || 0) * 0.045 + (o.bob || 0) * 0.35, 0.02)); // 무기는 몸보다 조금 늦게 따라옴
      this.aim.rotation.set(o.pitch - (o.lag || 0) * 0.07 + (o.bob || 0) * 0.5 - o.dip * 0.5 + o.recoil * 0.04, 0, 0);
      const at = (x, y, z) => new V3(x, y, z).applyQuaternion(this.aim.quaternion).add(this.aim.position);
      const down = (s) => new V3(s * 0.6, -1, 0.15);
      const restArm = (side, s) => { // 편하게 내린 팔. 걸을 때 앞뒤로 흔들림
        const S = this.place(idx[`${side}_UpperArm`]);
        const top = Math.max(0, 1 - g.push - g.fall), lead = side === g.lead ? 1 : -1, jog = clamp(Math.abs(g.v) / 5, 0, 1);
        // 공중에서는 팔로 균형을 잡음
        const fly = new V3(s * (0.16 * g.push + 0.33 * top + 0.38 * g.fall), -0.3 * g.push - 0.27 * top - 0.17 * g.fall, -0.32 * g.push - 0.16 * top - 0.12 * g.fall + lead * jog * 0.14);
        this.reach(side, 'arm', S.clone().add(new V3(s * (0.13 + 0.03 * g.low), -0.5 + 0.1 * g.low, -0.04 - 0.16 * g.low).lerp(fly, g.air)), new V3(s * (0.2 + 0.5 * g.air), -0.5 * g.air, 1));
        if (one) { // 권총을 든 왼팔: 배 앞에 살짝 굽혀 두고, 걸으면 조금만 흔들림
          const k = (1 - g.air) * (1 - 0.35 * w), sway = Math.sin(o.time * 1.3) * 0.008;
          const t = this.pos('L_Hand').clone().lerp(this.pos('Spine1').clone().add(new V3(-0.1, 0.06 + sway + o.crouch * 0.05, -0.235)), k);
          const f = new V3(0.72, -0.1, -0.62).normalize(), p = new V3(0.5, -0.25, 0.8), f0 = this.t.rest[idx.L_Finger2].p.clone().sub(this.t.rest[idx.L_Hand].p).normalize();
          p.addScaledVector(f, -p.dot(f)).normalize();
          this.reach('L', 'arm', t, new V3(-0.75, -0.6, 0.45), k > 0.5 ? turn(f0, new V3(0, -1, 0), f, p) : null);
          for (const n of ['UpperArm', 'Forearm', 'Hand']) this.D[idx['L_' + n]].slerp(yaw(chest).multiply(g.q['L_' + n]), w * 0.3);
          this.curl('L', 0.42 + 0.12 * w);
          return;
        }
        if (g.neat > 0 && w > 0) { // 여자가 뛸 때: 팔꿈치를 직각쯤 굽혀 몸 옆에 붙이고, 반대쪽 다리와 함께 앞뒤로 곧게 흔듦
          const list = ['UpperArm', 'Forearm', 'Hand'].map((n) => idx[`${side}_${n}`]), was = list.map((i) => this.D[i].clone()), rest = this.t.rest, size = (rest[list[1]].p.distanceTo(rest[list[0]].p) + rest[list[2]].p.distanceTo(rest[list[1]].p)) / 0.53;
          const c = 0.5 + 0.5 * s * Math.cos((g.u - window.MOTION.woman.neat) * Math.PI * 2) * (0.72 + 0.28 * g.fast), t = new V3(s * 0.07, -0.37, 0.05).lerp(new V3(s * 0.005, -0.17, -0.32), c);
          this.reach(side, 'arm', S.clone().add(t.multiplyScalar(size).applyAxisAngle(Y, chest)), new V3(s * 0.3, -0.15, 1).applyAxisAngle(Y, chest));
          const k = wb * g.neat; list.forEach((i, n) => { mq.copy(this.D[i]); this.D[i].copy(was[n]).slerp(yaw(chest).multiply(g.q[`${side}_${['UpperArm', 'Forearm', 'Hand'][n]}`]), wb).slerp(mq, k); });
        } else for (const n of ['UpperArm', 'Forearm', 'Hand']) this.D[idx[`${side}_${n}`]].slerp(yaw(chest).multiply(g.q[`${side}_${n}`]), (w * 0.3 + wb * 0.7) * (g.back ? 0.6 : 1));
        this.curl(side, 0.35 + 0.25 * w * clamp(Math.abs(g.v) / 5, 0, 1));
      };
      if (o.weapon === 'none') {
        for (const [side, s] of [['L', -1], ['R', 1]]) restArm(side, s);
        const k = calm * (1 - o.crouch) * 0.85 * (o.pitch > 0.3 ? 0 : 1); // 편하게 서서 숨 쉬는 동작
        if (k > 0.01 && !off) { this.clip('relax', o.time / 2.6, k); this.chain(); this.D[idx.Head].premultiply(tilt(o.pitch * 0.75, Math.sin(o.time * 0.31) * 0.12 * k)); }
      } else if (bomb) { // 수류탄: 두 손으로 가슴 앞에 쥐고 있다가, 핀을 뽑고, 팔을 뒤로 젖혔다가 던짐
        const x = o.toss > 0 ? o.toss : 0, at = !x ? 0 : x < TOSS.go ? 0.06 + x / TOSS.go * 0.86 : x < 0.52 ? 0.92 + (x - TOSS.go) / (0.52 - TOSS.go) * 0.3 : 1.22 + (x - 0.52) / (TOSS.end - 0.52) * 0.7;
        const stand = calm * (1 - o.crouch), hipsNow = this.D[0].clone(), rootNow = this.root.clone(), tiltBy = tilt(o.pitch * 0.75, 0);
        this.clip('toss', at, 1, UPPER, false);
        for (const n of UPPER) { const i = moveBones[n]; if (i !== idx.Spine1) this.D[i].premultiply(tiltBy); }
        if (stand > 0.01 && x) this.clip('toss', at, stand, LOWER); // 서 있을 때는 다리도 함께 힘을 씀
        if (!x) { this.D[0].copy(hipsNow); this.root.copy(rootNow); }
        this.chain();
        const ready = !x ? 1 : x < 0.1 ? 1 - x / 0.1 : x > 0.85 ? clamp((x - 0.85) / (TOSS.end - 0.85), 0, 1) : 0;
        if (ready > 0) { // 들고 있을 때: 오른손은 가슴 앞에 세워 쥐고, 왼손 손가락은 핀 고리에
          const k = ready * ready * (3 - 2 * ready), C = this.pos('Neck').clone(), turnBy = (v) => v.applyQuaternion(tiltBy), list = NAMES.map((n, i) => (/(UpperArm|Forearm|Hand)$/.test(n) ? i : -1)).filter((i) => i >= 0), was = list.map((i) => this.D[i].clone());
          const put = (side, at, dir, palm, pole) => { const f0 = this.t.rest[idx[side + '_Finger2']].p.clone().sub(this.t.rest[idx[side + '_Hand']].p).normalize(), d = turnBy(new V3(...dir).normalize()), p = turnBy(new V3(...palm)); p.addScaledVector(d, -p.dot(d)).normalize(); this.reach(side, 'arm', turnBy(new V3(...at)).add(C), new V3(...pole), turn(f0, new V3(0, -1, 0), d, p)); };
          const breathe = Math.sin(o.time * 1.8) * 0.004;
          put('R', [0.115, -0.2 + breathe, -0.29], [-0.6, 0.22, -0.78], [-0.8, -0.05, 0.6], [0.7, -1, 0.35]);
          put('L', [-0.125, -0.125 + breathe, -0.3], [0.88, 0.1, -0.35], [0.1, -0.55, 0.8], [-0.8, -0.8, 0.3]);
          if (k < 1) list.forEach((i, n) => { mq.copy(this.D[i]); this.D[i].copy(was[n]).slerp(mq, k); });
          this.chain();
        }
        this.curl('R', x > TOSS.go && x < 0.7 ? 0.2 : [0.62, 0.72, 0.78, 0.8], 0.45); this.curl('L', x > 0.05 && x < 0.4 ? 0.85 : [0.45, 0.85, 1, 1.05], 0.6);
      } else if (o.gun) { // 무기의 손잡이에 손을 맞춤
        this.aim.updateMatrix(); o.gun.updateMatrix();
        const m = new THREE.Matrix4().multiplyMatrices(this.aim.matrix, o.gun.matrix), { right, left, help } = o.gun.userData.hold;
        this.hold('R', right, m, down(1));
        if (left) this.hold('L', { ...left, p: left.p.clone().add(new V3(0, -o.dip * 0.1, o.dip * 0.12)) }, m, down(-1));
        else if (help) { // 권총: 왼팔은 내리고 있다가 재장전할 때만 탄창 쪽으로 올림
          restArm('L', -1);
          const w = clamp(o.dip * 1.6, 0, 1), k = w * w * (3 - 2 * w), list = NAMES.map((n, i) => (/_L_(UpperArm|Forearm|Hand|Finger)/.test(n) ? i : -1)).filter((i) => i >= 0);
          if (k > 0) { const was = list.map((i) => this.D[i].clone()); this.hold('L', { ...help, p: help.p.clone().add(new V3(-0.01, -0.09, 0.02)) }, m, down(-1)); list.forEach((i, n) => { const d = this.D[i].clone(); this.D[i].copy(was[n]).slerp(d, k); }); }
        } else { this.reach('L', 'arm', at(-0.16, -0.16, -0.3), down(-1)); this.curl('L', 0.5); }
      } else if (o.weapon === 'rifle') {
        this.reach('R', 'arm', at(0.115, -0.13, -0.1 + o.recoil * 0.04), down(1));
        this.reach('L', 'arm', at(0.045, -0.12 - o.dip * 0.08, -0.42 + o.dip * 0.2 + o.recoil * 0.04), down(-1));
        this.curl('R', 0.75); this.curl('L', 0.6);
      } else if (o.weapon === 'pistol') {
        this.reach('R', 'arm', at(0.07, -0.09, -0.42 + o.recoil * 0.05), down(1));
        this.reach('L', 'arm', at(0.005, -0.12 - o.dip * 0.15, -0.4 + o.dip * 0.15 + o.recoil * 0.05), down(-1));
        this.curl('R', 0.75); this.curl('L', 0.7);
      } else if (o.weapon === 'karambit' || o.weapon === 'balisong') {
        this.aim.updateMatrix();
        this.hold('R', o.knife, new THREE.Matrix4().multiplyMatrices(this.aim.matrix, new THREE.Matrix4().makeTranslation(0.17 - o.slash.x, -0.1 + o.slash.y, -0.33 - o.slash.z).multiply(new THREE.Matrix4().makeRotationFromEuler(o.lean || new THREE.Euler()))), down(1));
        this.reach('L', 'arm', at(-0.1, -0.03, -0.32), down(-1));
        this.curl('L', 0.85);
      } else if (o.weapon === 'fist') {
        const r = o.hand === -1 ? 0 : o.punch, l = o.hand === -1 ? o.punch : 0; // 왼손과 오른손을 번갈아 뻗음
        this.reach('R', 'arm', at(0.13 - r * 0.1, 0.02, -0.26 - r * 0.36 + l * 0.05), down(1));
        this.reach('L', 'arm', at(-0.1 + l * 0.09, 0.02, -0.34 - l * 0.28 + r * 0.1), down(-1));
        this.curl('R', 0.85); this.curl('L', 0.85);
      } else {
        this.reach('R', 'arm', at(0.24 - o.punch * 0.1, 0.06, -0.12 - o.punch * 0.45), new V3(0.6, -1, 0.2));
        this.reach('L', 'arm', at(-0.18, -0.12, -0.38), down(-1));
        this.curl('R', 0.6); this.curl('L', 0.4);
      }
      if (this.t.ache) this.nurse(o, g);
      if (o.climb > 0 && o.rungs && !(o.mantle > 0)) this.rungs(o.climb, ...o.rungs); else if (o.climb > 0) this.climbing(o.climb, o.climbPhase, o.mantle || 0);
      this.apply();
    }
    // 다친 팔(왼팔)을 오른손으로 잡고 서 있기. 모델 자료에 ache가 있는 사람만 함. 무기를 들거나 뛰거나 점프하면 풀고 다른 사람과 똑같은 자세로 부드럽게 넘어감
    nurse(o, g) {
      const free = o.weapon === 'none' && !(o.climb > 0) && g.air < 0.02 && g.slide < 0.02 ? clamp((3.6 - Math.abs(g.v || 0)) / 1.2, 0, 1) : 0;
      g.ache = o.dt === undefined || g.ache === undefined ? free : g.ache + (free - g.ache) * (1 - Math.exp(-(o.weapon === 'none' ? 7 : 16) * o.dt));
      const k = g.ache * g.ache * (3 - 2 * g.ache); if (k < 0.002) return;
      const beat = Math.sin(o.time * 1.8), list = NAMES.map((n, i) => (/(UpperArm|Forearm|Hand|Finger)/.test(n) ? i : -1)).filter((i) => i >= 0);
      this.bend('Spine1', (-0.07 + beat * 0.006) * k, 0, 0.03 * k); this.bend('Spine2', -0.05 * k, 0.05 * k, 0.03 * k); this.bend('Neck', -0.05 * k, 0, 0); this.bend('Head', -0.05 * k, 0.1 * k, 0.04 * k); this.chain();
      const was = list.map((i) => this.D[i].clone()), turned = this.D[idx.Spine2].clone(), v = (x, y, z) => new V3(x, y, z).applyQuaternion(turned);
      const rest = this.t.rest, size = (rest[idx.L_Forearm].p.distanceTo(rest[idx.L_UpperArm].p) + rest[idx.L_Hand].p.distanceTo(rest[idx.L_Forearm].p)) / 0.53;
      const put = (side, at, dir, palm, pole) => { const f0 = rest[idx[side + '_Finger2']].p.clone().sub(rest[idx[side + '_Hand']].p).normalize(), d = dir.normalize(); palm.addScaledVector(d, -palm.dot(d)).normalize(); this.reach(side, 'arm', at, pole, turn(f0, new V3(0, -1, 0), d, palm)); };
      const S = this.place(idx.L_UpperArm).clone();
      put('L', S.clone().add(v(0.13, -0.37, -0.31).multiplyScalar(size)), v(0.62, -0.42, -0.66), v(0.5, -0.1, 0.86), v(-0.6, -0.5, 0.75)); this.curl('L', 0.55, 0.4);
      const grip = this.pos('L_Forearm').clone().lerp(this.pos('L_Hand'), 0.3); // 팔꿈치 바로 아래를 위에서 감싸 쥠
      put('R', grip.add(v(0.07, 0.035 + beat * 0.002, -0.075).multiplyScalar(size)), v(-0.9, -0.12, 0.3), v(-0.2, -0.45, 0.85), v(0.75, -0.8, -0.35)); this.curl('R', [0.5, 0.52, 0.56, 0.6], 0.35);
      if (k < 1) list.forEach((i, n) => { mq.copy(this.D[i]); this.D[i].copy(was[n]).slerp(mq, k); });
      this.chain();
    }
    // 벽타기: 손을 번갈아 위로 뻗고 발로 벽을 밀며 올라감. over: 꼭대기를 짚고 몸을 넘기는 정도(0~1)
    // 사다리: 손과 발이 진짜 가로대(0.3미터마다)를 하나씩 번갈아 잡고 디딤. up: 사다리 아래에서 발까지의 높이, far: 몸에서 가로대까지
    rungs(k, up, far, gap) {
      const R = (a, b, c) => window.rungAt(a, b, c, gap), sway = R(up, 1.8, 0).e * (R(up, 1.8, 0).e < 1 ? 1 : 0) - R(up, 1.8, 1).e * (R(up, 1.8, 1).e < 1 ? 1 : 0);
      this.bend('Spine1', -0.16 * k, 0, sway * 0.05 * k); this.bend('Spine2', -0.06 * k, sway * 0.07 * k, 0); this.bend('Neck', 0.2 * k, 0, 0); this.bend('Head', 0.25 * k, 0, 0);
      for (const [side, s] of [['L', -1], ['R', 1]]) {
        const h = R(up, 1.8, side === 'R' ? 0 : 1), g = R(up, 0.46, side === 'R' ? 1 : 0), f0 = this.t.rest[idx[`${side}_Finger2`]].p.clone().sub(this.t.rest[idx[`${side}_Hand`]].p).normalize();
        const d = new V3(-s * 0.1, 0.94, -0.34).normalize(), p = new V3(0, -0.34, -0.94); p.addScaledVector(d, -p.dot(d)).normalize();
        this.reach(side, 'arm', this.pos(`${side}_Hand`).clone().lerp(new V3(s * 0.15, h.y - 0.085, -far + 0.065 + h.off), k), new V3(s * 0.75, -0.8, 0.5), k > 0.5 ? turn(f0, new V3(0, -1, 0), d, p) : null); this.curl(side, 0.3 + 0.32 * k * (1 - h.off * 7), 0.6);
        this.reach(side, 'leg', this.pos(`${side}_Foot`).clone().lerp(new V3(s * 0.12, g.y + 0.105, -far + 0.13 + g.off), k), new V3(s * 0.35, 0.1, -1), new Q().setFromAxisAngle(X, 0.12 * k));
      }
    }
    climbing(k, phase, over) {
      const m = Math.sin(phase), up = over > 0 ? Math.max(0, 1 - over * 1.6) : 1, fold = Math.sin(Math.min(1, over * 1.2) * Math.PI) * k;
      this.bend('Spine1', (-0.12 - fold * 0.5) * k, 0, m * 0.07 * k); this.bend('Spine2', (-0.05 - fold * 0.3) * k, m * 0.1 * k, m * 0.06 * k);
      this.bend('Neck', 0.2 * k * up, 0, 0); this.bend('Head', 0.25 * k * up, 0, 0);
      for (const [side, s] of [['L', -1], ['R', 1]]) {
        const a = m * s, S = this.place(idx[`${side}_UpperArm`]).clone(), foot = this.t.rest[idx[`${side}_Foot`]].p;
        const hand = new V3(s * 0.05, 0.3 + a * 0.17, -0.27).lerp(new V3(s * 0.07, -0.42, -0.2), 1 - up);
        this.reach(side, 'arm', this.pos(`${side}_Hand`).clone().lerp(hand.add(S), k), new V3(s * 0.8, -0.8, 0.5));
        this.curl(side, 0.3);
        const step = new V3(foot.x + s * 0.06, foot.y + 0.27 - a * 0.19, foot.z - 0.17);
        if (over > 0) step.lerp(new V3(foot.x + s * 0.03, foot.y + (side === 'R' ? 0.62 : 0.1) * fold, foot.z + (side === 'R' ? -0.3 : 0.2) * fold), Math.min(1, over * 3));
        this.reach(side, 'leg', this.pos(`${side}_Foot`).clone().lerp(step, k), new V3(s * 0.5, 0, -1), new Q().setFromAxisAngle(X, 0.55 * k * up));
      }
    }

    // ----- 좀비 얼굴: 푹 꺼진 볼, 찌푸린 눈썹, 벌어지는 턱 -----
    face(open, seed) {
      if (!this.skull) {
        const b = (n) => this.inner.getObjectByName('Bip01_' + n), keep = (n) => ({ b: b(n), p: b(n).position.clone(), q: b(n).quaternion.clone() });
        this.skull = Object.fromEntries(['MJaw', 'LCheek', 'RCheek', 'LMasseter', 'RMasseter', 'LInnerEyebrow', 'RInnerEyebrow', 'MMiddleEyebrow', 'LOuterEyebrow', 'ROuterEyebrow', 'LUpperlip', 'RUpperlip', 'MUpperLip', 'LMouthCorner', 'RMouthCorner', 'LEyeBlinkBottom', 'REyeBlinkBottom'].map((n) => [n, keep(n)]));
        const move = (n, x, y, z = 0) => this.skull[n].b.position.add(new V3(x, y, z)); // x: 위, y: 앞, z: 왼쪽
        for (const [s, k] of [['L', 1], ['R', -1]]) {
          move(s + 'Cheek', 0.1, -0.9, -0.5 * k); move(s + 'Masseter', 0.2, -0.5, -1.1 * k); move(s + 'InnerEyebrow', -0.75, 0.25, -0.2 * k); move(s + 'OuterEyebrow', 0.35, 0.1);
          move(s + 'Upperlip', 0.45 + seed * 0.25, 0); move(s + 'MouthCorner', -0.2, -0.3, 0.25 * k); move(s + 'EyeBlinkBottom', -0.3, -0.1);
        }
        move('MMiddleEyebrow', -0.6, 0.2); move('MUpperLip', 0.4, 0);
      }
      const j = this.skull.MJaw;
      j.b.quaternion.copy(j.q).multiply(new Q().setFromAxisAngle(Z, open));
    }

    // 다리를 맞아 한쪽 무릎이 꺾임. 발은 땅에 그대로 두고 몸만 그쪽으로 내려앉음
    buckle(o) {
      if (!(o.trip > 0)) return;
      const s = Math.sin(Math.PI * Math.min(1, o.trip / 0.7) ** 1.6), side = o.tripSide === 'R' ? 1 : -1, foot = {};
      for (const n of ['L', 'R']) { const f = n + '_Foot', hip = this.pos(n + '_Thigh'); foot[n] = { p: this.pos(f).clone(), knee: this.pos(n + '_Calf').clone().sub(hip), D: this.D[idx[f]].clone(), toe: this.D[idx[n + '_Toe0']].clone() }; }
      this.root.y -= 0.24 * s; this.root.x += side * 0.07 * s; this.chain();
      for (const n of ['L', 'R']) { const f = foot[n]; this.reach(n, 'leg', f.p, f.knee.add(new V3(0, 0, -0.45)), f.D); this.D[idx[n + '_Toe0']].copy(f.toe); }
      const q = new Q().setFromEuler(new THREE.Euler(-0.22 * s, 0, -side * 0.2 * s)); for (let i = 1; i < NAMES.length; i++) if (!/Thigh|Calf|Foot|Toe/.test(NAMES[i])) this.D[i].premultiply(q);
      this.chain();
    }
    limpArm(o) { // 팔에 맞으면 그 팔이 뒤로 튕겼다가 힘없이 덜렁거림. o.numb: 남은 시간(1.1 ~ 0초), o.numbSide: 'L' 'R'
      if (!(o.numb > 0) || o.climb) return;
      const t = 1.1 - o.numb, side = o.numbSide, s = side === 'R' ? 1 : -1, w = clamp(t / 0.07, 0, 1) * THREE.MathUtils.smoothstep(o.numb, 0, 0.4), back = Math.exp(-t * 7), sway = Math.sin(t * 13) * Math.exp(-t * 3) * 0.12;
      const S = this.place(idx[side + '_UpperArm']).clone(), hand = this.pos(side + '_Hand').clone();
      this.reach(side, 'arm', hand.lerp(new V3(s * (0.1 + back * 0.2), -0.5 + back * 0.22, 0.02 + back * 0.36 + sway).add(S), w), new V3(s * 0.5, -0.2, 0.8));
    }
    // ----- 좀비 자세 -----
    // 걷기, 달리기, 할퀴기, 쓰러지기는 저장해 둔 동작을 섞어 씀
    // o: { far 걸은 거리(미터), speed 빠르기, strike 할퀴기 진행(0~1), fall 쓰러진 뒤 시간(초), how 쓰러지는 모양, look, jolt, stagger, cry, seed, time, still 얼어 있음 }
    undead(o) {
      const k = o.seed, run = o.runner, kind = Math.floor(k * 3) % 3, U = UPPER;
      if (o.fall !== undefined) { this.face(0.4, k); this.drop(o); return; }
      const go = run ? 'rush' : 'shamble', C = clips[go], pace = o.speed || 0, natural = C.go * (this.leg || 0.82) / C.time;
      const reach = clamp(Math.sqrt(pace / natural), 0.7, 1.4), m = this.pace = (this.pace ?? 1) + ((pace > 0.15 ? 1 : 0) - (this.pace ?? 1)) * 0.12;
      if (this.at === undefined) { this.at = k * 7; this.farWas = o.far || 0; }
      this.at += ((o.far || 0) - this.farWas) / (C.go * (this.leg || 0.82) * reach); this.farWas = o.far || 0;
      const u = this.at, slow = o.time * 0.55 + k * 5;
      this.root.set(0, 0, 0);
      this.clip(go, u);
      if (!run && kind) this.clip(kind === 1 ? 'drag' : 'hunch', u * 0.5 + k, 0.8, U, false); // 윗몸은 좀비마다 다르게
      if (m < 0.99) this.clip('stand', slow, 1 - m);
      this.chain();
      if (o.still) { /* 얼어 있으면 그대로 */ } else if (m > 0.05 && reach !== 1) for (const [side, s] of [['L', -1], ['R', 1]]) { // 빠르기에 맞춰 보폭을 늘림
        const foot = this.pos(side + '_Foot').clone(), knee = this.pos(side + '_Calf').clone().sub(this.pos(side + '_Thigh')), hip = this.pos(side + '_Thigh'), D = this.D[idx[side + '_Foot']].clone(), toe = this.D[idx[side + '_Toe0']].clone();
        foot.z += (foot.z - hip.z) * (reach - 1) * m;
        this.reach(side, 'leg', foot, knee.add(new V3(s * 0.05, 0, -0.35)), D); this.D[idx[side + '_Toe0']].copy(toe);
      }
      if (o.strike > 0) { const x = o.strike, w = clamp(x / 0.18, 0, 1) * clamp((1 - x) / 0.3, 0, 1); this.clip('claw', x < 0.42 ? 0.2 + x / 0.42 * 0.42 : 0.62 + (x - 0.42) / 0.58 * 0.75, w, U, false); this.chain(); }
      if (o.toss > 0) { const x = o.toss; this.clip('toss', x < 0.5 ? 0.06 + x / 0.5 * 0.86 : 0.92 + (x - 0.5) / 0.7, clamp(x / 0.15, 0, 1) * clamp((1.2 - x) / 0.3, 0, 1), U, false); this.chain(); } // 돌 던지기
      if (o.leap > 0) { const smooth = THREE.MathUtils.smoothstep; // 덮치기: 0~0.4초 몸을 낮춰 웅크림, 0.85초까지 날아듦, 그 뒤 땅을 짚고 일어섬
        const x = o.leap, C = clips.leap, u = x < 0.4 ? 0.13 * smooth(x, 0, 0.3) : x < 0.85 ? 0.13 + (x - 0.4) / 0.45 * 0.37 : 0.5 + (x - 0.85) / 0.3 * 0.12, w = smooth(x, 0, 0.14) * (1 - smooth(x, 0.95, 1.15)), low = smooth(x, 0, 0.25) * (1 - smooth(x, 0.38, 0.5));
        this.clip('leap', u * C.time, w); this.root.y -= low * 0.06; this.chain();
      }
      this.buckle(o);
      // 노려보기, 가끔 목이 홱 꺾임, 맞은 쪽 어깨가 돌아감
      const add = (n, x, y, z) => { const i = idx[n]; this.D[i].premultiply(mq.setFromEuler(new THREE.Euler(x, y, z, 'YXZ'))); };
      const snap = Math.max(0, Math.sin(o.time * 1.7 + k * 20) - 0.86) * 7, tw = Math.sin(o.time * 13 + k * 9) * Math.sin(o.time * 2.3 + k * 5) * 0.05 + snap * Math.sin(o.time * 31) * 0.14, hurt = o.stagger || 0, j = (o.jolt || 0) * hurt, look = o.look || 0;
      const tip = new V3(0, 0, -1).applyQuaternion(this.D[idx.Head]), up = clamp(Math.asin(clamp(tip.y, -1, 1)) + 0.12, -1.2, 0.3); // 땅만 보지 않게 고개를 듦
      const twist = (list, x, y, z) => { const q = new Q().setFromEuler(new THREE.Euler(x, y, z, 'YXZ')); for (const i of list) this.D[i].premultiply(q); };
      const body = NAMES.map((n, i) => i).filter((i) => i > 0 && !/Thigh|Calf|Foot|Toe/.test(NAMES[i]) && i !== idx.Spine1), head = [idx.Head];
      if (hurt > 0.02 || look) twist(body, hurt * (o.tilt ?? 0.35), look * 0.18 + j * 0.6, j * 0.14);
      add('Neck', -up * 0.35 + hurt * 0.15, look * 0.35, tw); twist(head, -up * 0.75 + tw + hurt * (o.nod ?? 0.2), look * 0.5 - j * 0.3, tw * 1.5 + j * 0.25);
      this.chain(); if (!(o.strike > 0 || o.toss > 0 || o.leap > 0)) this.limpArm(o);
      for (const s of ['L', 'R']) this.curl(s, 0.4 + (k * 7 % 1) * 0.2);
      this.face(0.14 + k * 0.16 + Math.sin(o.time * 2.1 + k * 9) * 0.05 + Math.abs(tw) * 0.6 + Math.max(o.strike > 0 ? Math.sin(o.strike * Math.PI) : 0, o.cry || 0) * 0.42 + (run ? 0.12 : 0), k);
      this.apply();
    }
    // 땅에서 기어 나올 때의 자세
    // o: { phase, runner, attack(0~1), seed, time, dead(0~1), stagger }
    zombie(o) {
      const k = o.seed, run = o.runner, dead = o.dead || 0, live = 1 - dead, hit = o.attack, look = (o.look || 0) * live, jolt = (o.jolt || 0) * (o.stagger || 0), drop = o.front === undefined ? 0 : Math.sin(Math.PI * Math.min(1, dead * 1.15)); // look: 노려보는 쪽, jolt: 맞은 어깨, drop: 무릎이 꺾임
      const ph = o.phase + Math.sin(o.phase) * (run ? 0.12 : 0.38), sway = Math.sin(ph); // 한 발은 끌고 한 발은 덜컥 내디딤
      const limp = Math.max(0, Math.sin(ph - 0.6)) * (run ? 0.03 : 0.09);
      const snap = Math.max(0, Math.sin(o.time * 1.7 + k * 20) - 0.86) * 7 * live; // 가끔 목이 홱 꺾임
      const twitch = (Math.sin(o.time * 13 + k * 9) * Math.sin(o.time * 2.3 + k * 5) * 0.07 + snap * Math.sin(o.time * 31) * 0.16) * live;
      const hunch = (o.climb ? -0.12 : run ? -0.62 : -0.4 - k * 0.14) * live - hit * 0.3 + (o.stagger || 0) * 0.6;
      const lean = Math.sin(k * 11) * 0.16;
      this.root.set(sway * (run ? 0.03 : 0.06), -0.09 - Math.abs(Math.cos(ph)) * 0.03 - limp * 0.5 - drop * 0.3, -hit * 0.28);
      this.bend('Bip01', hunch * 0.3, sway * 0.08, sway * (run ? 0.04 : 0.1) + limp);
      this.bend('Spine1', hunch * 0.75, Math.sin(k * 7) * 0.14 - sway * 0.06, -sway * 0.06 + lean * 0.5);
      this.bend('Spine2', hunch * 1.05, Math.sin(k * 7) * 0.25 + sway * 0.14 + jolt * 0.65 + look * 0.15, lean + limp * 0.8 + jolt * 0.15);
      this.bend('Neck', hunch * 0.75, Math.sin(k * 5) * 0.18 * (1 - Math.min(1, Math.abs(look))) + look * 0.4, Math.sin(k * 13) * 0.22 + twitch);
      this.bend('Head', -0.16 * live + twitch + hit * 0.12, Math.sin(k * 5) * 0.14 + twitch + look * 0.45 - jolt * 0.3, Math.sin(k * 13) * 0.46 * (1 - hit * 0.7) + twitch * 1.6 + jolt * 0.25);
      this.legs({ phase: ph, stride: run ? 0.4 : 0.2, dir: { x: 0, z: -1 }, lift: run ? 0.18 : 0.06, wide: 0.035, drag: !run });
      for (const [side, s] of [['L', -1], ['R', 1]]) {
        const S = this.place(idx[`${side}_UpperArm`]), low = Math.sin(k * 17 + s) * 0.5 + 0.5, shake = Math.sin(o.time * 9 + s + k * 7) * 0.012 * live;
        const t = new V3(s * (0.06 - hit * 0.02), 0.1 - low * 0.42 + sway * s * 0.05 + shake, -0.46 + low * 0.16);
        if (run) t.set(s * 0.16, -0.12 + sway * s * 0.2, -0.38 - sway * s * 0.14);
        t.lerp(new V3(s * (0.2 - hit * 0.22), 0.36 - hit * 0.44, -0.3 - hit * 0.22), Math.min(1, hit * 1.6)); // 두 팔을 들었다가 내리꽂음
        if (o.climb) t.set(s * 0.02, 0.36 + s * Math.sin(ph) * 0.17, -0.42); // 사다리를 번갈아 잡음
        t.lerp(o.front ? new V3(s * 0.34, 0.3 - low * 0.35, -0.12) : new V3(s * (0.3 + low * 0.2), -0.25 + low * 0.35, 0.05), dead);
        this.reach(side, 'arm', t.add(S), new V3(s * 0.9, -0.5, 0.35));
        this.curl(side, 0.42 + low * 0.2 - hit * 0.15);
      }
      this.face(dead ? 0.4 : 0.14 + k * 0.16 + Math.sin(o.time * 2.1 + k * 9) * 0.05 + Math.abs(twitch) * 0.6 + Math.max(hit, o.cry || 0) * 0.42 + (run ? 0.12 : 0), k);
      this.apply();
    }
  }

  // ----- 거대 좀비 (보스) -----
  // o: phase 걸음, run 돌진, raise 두 팔 치켜들기, smash 내리치기, roar 포효, swipe 휘두르기(-1 뒤로 젖힘 ~ 1 끝까지), duck 낮은 문 지나기, stun 어지러움, dead 쓰러짐
  Rig.prototype.boss = function (o) {
    const live = 1 - (o.dead || 0), ph = o.phase + Math.sin(o.phase) * 0.2, sway = Math.sin(ph) * live, t = o.time, breath = Math.sin(t * 2.2) * 0.03 * live;
    const { run = 0, raise = 0, smash = 0, roar = 0, swipe = 0, duck = 0, stun = 0, wince = 0, side = 0, nod = 0 } = o, dizzy = Math.sin(t * 5) * 0.22 * stun;
    const hunch = (-0.42 - run * 0.5 - duck * 0.85 + raise * 0.55 - smash * 0.75 + roar * 0.5 + stun * -0.25 + breath) * live;
    this.root.set(sway * 0.07, -0.1 - Math.abs(Math.cos(ph)) * 0.035 - duck * 0.34 - smash * 0.24, raise * 0.04 - smash * 0.18 - run * 0.08);
    this.bend('Bip01', hunch * 0.35, sway * 0.12 - swipe * 0.25, sway * 0.07 + dizzy * 0.4);
    this.bend('Spine1', hunch * 0.8, -sway * 0.08 - swipe * 0.35, -sway * 0.05 + dizzy * 0.6);
    this.bend('Spine2', hunch * 1.1 + wince * 0.24, sway * 0.16 - swipe * 0.55 + side * wince * 0.55, dizzy + side * wince * 0.1); // wince: 총에 맞아 움찔함. side: 돌아가는 쪽, nod: 머리를 맞아 고개가 젖혀짐
    this.bend('Neck', hunch * 0.35 + roar * 0.25 + nod * 0.3, -swipe * 0.2 - side * wince * 0.12, dizzy);
    this.bend('Head', 0.2 * live * (1 - roar) + duck * 0.3 + roar * 0.3 + nod * 0.6 + Math.sin(t * 27) * 0.05 * roar, Math.sin(t * 0.9) * 0.1 * live + side * nod * 0.25, dizzy + Math.sin(t * 1.3) * 0.08 * live);
    this.legs({ phase: ph, stride: 0.26 + run * 0.22, dir: { x: 0, z: -1 }, lift: 0.1 + run * 0.1, wide: 0.09 + smash * 0.05 });
    for (const [side, s] of [['L', -1], ['R', 1]]) {
      const S = this.place(idx[`${side}_UpperArm`]), v = new V3(s * 0.2, -0.46, -0.16 + sway * s * 0.17); // 늘어뜨린 팔
      v.lerp(new V3(s * 0.26, -0.3, 0.1 - sway * s * 0.25), run);
      v.lerp(new V3(s * 0.42, -0.02, -0.26), roar);
      v.lerp(new V3(-s * 0.02, 0.5, -0.08), raise);
      v.lerp(new V3(-s * 0.08, -0.34, -0.44), smash);
      if (s > 0 && swipe) v.lerp(new V3(0.42, 0.12, 0.16).lerp(new V3(-0.36, -0.12, -0.44), swipe * 0.5 + 0.5), Math.min(1, Math.abs(swipe) * 3));
      v.lerp(new V3(s * 0.25, -0.44, 0.05), stun); v.lerp(new V3(s * 0.45, -0.2, 0.05), o.dead || 0);
      v.x *= 1 - duck * 0.4; v.y += duck * 0.2; // 문을 지날 때는 팔을 오므림
      this.reach(side, 'arm', v.add(S), new V3(s * 0.9, -0.4, 0.5));
      this.curl(side, 0.35 + Math.max(raise, smash) * 0.5 - roar * 0.15);
    }
    if (this.calm) { this.mood(Math.max(roar, smash * 0.7, stun * 0.5), 1); this.juice.forEach((m, i) => { m.emissiveIntensity = (i ? 1.5 : 0.8) * (0.8 + Math.sin(t * 3 + i) * 0.2 + roar * 0.8) * live + 0.05; }); }
    else this.face(0.2 + Math.max(roar, run * 0.6, smash * 0.7, Math.abs(swipe) * 0.6) * 0.5 + stun * 0.15, 0.3);
    this.apply();
    this.inner.updateMatrixWorld(true);
    // 배의 입이 벌어졌다 다물리고, 붙어 있는 머리들이 제멋대로 꿈틀거림
    const gape = clamp(0.25 + roar * 0.9 + raise * 0.5 + run * 0.4 + Math.sin(t * 1.9) * 0.18, 0, 1.2) * live;
    for (const [f, s, k] of this.fangs) f.quaternion.copy(k).multiply(mq.setFromAxisAngle(Y, -s * gape * 0.75));
    this.others.forEach(([m, k], i) => m.quaternion.copy(k).multiply(mq.setFromEuler(new THREE.Euler(Math.sin(t * 2.3 + i * 2) * 0.1 + roar * 0.2, Math.sin(t * 1.1 + i * 3) * 0.25, Math.sin(t * 1.7 + i) * 0.12 + Math.sin(t * 23) * 0.05 * roar))));
    const world = this.group.getWorldQuaternion(new Q()), q = new Q(), swing = new Q().setFromAxisAngle(X, sway * 0.35 + Math.sin(t * 3) * 0.08);
    for (const c of this.chains) c.quaternion.copy(c.parent.getWorldQuaternion(q).invert()).multiply(world).multiply(swing);
  };
  // ----- 보스 만들기: 부풀어 오른 근육, 큰 오른팔, 등의 혹, 어깨에 돋은 다른 머리들, 배에 벌어진 입 -----
  // 옷이 터져 나간 맨살: 근육 결, 굵은 핏줄, 갈라진 살, 배의 입속
  function giantSkin(material) {
    const before = material.onBeforeCompile;
    material.onBeforeCompile = (s, r) => {
      before(s, r);
      s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nattribute vec3 rest; attribute float bulk; varying vec3 vRest; varying float vBulk;').replace('#include <begin_vertex>', '#include <begin_vertex>\nvRest = rest; vBulk = bulk;');
      s.fragmentShader = s.fragmentShader.replace('#include <common>', '#include <common>\nvarying vec3 vRest; varying float vBulk;').replace('#include <color_fragment>', `#include <color_fragment>
        {
          vec3 p = vRest; vec2 u = vec2(p.x + p.z * 0.8, p.y - p.z * 0.35);
          float side = abs(p.x), edge = 0.955 + (ns(u * vec2(34.0, 5.0)) - 0.5) * 0.09, bare = max(smoothstep(edge, edge + 0.008, p.y), step(0.3, side)) * (1.0 - smoothstep(0.55, 0.585, side));
          float big = fb(u * 5.0 + 3.0), fine = fb(u * 26.0), tiny = ns(u * 420.0), groove = smoothstep(0.02, 0.5, vBulk);
          vec2 along = side > 0.21 ? vec2((p.y + side) * 120.0, (side - p.y) * 9.0) : vec2(p.y * 95.0 + side * 40.0, side * 9.0); float grain = ns(along) * 0.6 + ns(along * 2.1) * 0.4;
          vec3 flesh = mix(vec3(0.115, 0.098, 0.062), vec3(0.042, 0.034, 0.032), smoothstep(0.36, 0.66, big));
          flesh = mix(flesh, vec3(0.068, 0.024, 0.024), smoothstep(0.5, 0.72, fb(u * 8.0 + 31.0)) * 0.6);
          flesh *= (0.6 + fine * 0.65) * (0.9 + tiny * 0.2) * mix(0.22, 1.2, groove) * (0.62 + grain * 0.7);
          flesh *= mix(0.12, 1.0, smoothstep(0.015, 0.1, length(vec2(side - 0.2, p.y - 1.315)))); // 겨드랑이 그늘
          float vein = 1.0 - smoothstep(0.0, 0.05, abs(ns(u * 13.0 + ns(u * 31.0) * 0.5) - 0.5)); vein *= smoothstep(0.35, 0.55, ns(u * 5.0 + 9.0)); flesh = mix(flesh, vec3(0.018, 0.01, 0.022), vein * 0.7);
          float split = fb(u * vec2(10.0, 7.0) + 50.0) + fine * 0.14 + vBulk * 0.035, open = smoothstep(0.725, 0.75, split), rim = smoothstep(0.66, 0.72, split) * (1.0 - open);
          vec3 meat = mix(vec3(0.03, 0.004, 0.003), vec3(0.085, 0.014, 0.009), grain); flesh = mix(mix(flesh, flesh * 1.25, rim), meat, open);
          float m = length(vec2(p.x / 0.075, (p.y - 1.13) / 0.15)) + step(-0.02, p.z) * 9.0, lip = 1.0 - smoothstep(1.0, 1.45, m), inside = 1.0 - smoothstep(0.72, 0.98, m);
          flesh = mix(flesh, vec3(0.075, 0.009, 0.007) * (0.6 + grain * 0.7), lip); flesh = mix(flesh, vec3(0.012, 0.001, 0.0015), inside);
          diffuseColor.rgb = mix(diffuseColor.rgb, flesh, bare); rotWet = mix(rotWet, max(open, lip) * 0.6 * (1.0 - inside), bare);
          rotHeight = mix(rotHeight, (fine * 0.6 + grain * 0.6 + vein * 0.6 - smoothstep(0.68, 0.79, split) * 0.9 + tiny * 0.08) * 1.7, bare);
        }`);
    };
    material.customProgramCacheKey = () => 'giantbody';
    return material;
  }
  function burningEyes(material, key) { // 어두운 데서도 보이는 붉은 눈
    const before = material.onBeforeCompile;
    material.onBeforeCompile = (s, r) => { before(s, r); s.fragmentShader = s.fragmentShader.replace('#include <emissivemap_fragment>', '#include <emissivemap_fragment>\n{ float e = length((vMapUv - vec2(0.262, 0.066)) / 0.05); totalEmissiveRadiance += vec3(2.6, 0.16, 0.01) * (1.0 - smoothstep(0.2, 0.85, e)) * smoothstep(0.05, 0.12, e); }'); };
    material.customProgramCacheKey = () => key;
    return material;
  }
  const spareHeads = {};
  function spareHead(name, open) { // 다른 좀비의 머리만 떼어 낸 것
    if (spareHeads[name]) return spareHeads[name];
    const r = new Rig(name), v = new V3(), P = [], N = [], U = [], groups = []; let mesh = null;
    r.inner.traverse((m) => { if (m.isSkinnedMesh) mesh = m; });
    r.face(open, 0.6); r.group.updateMatrixWorld(true); mesh.skeleton.update();
    const A = mesh.geometry.attributes, nm = new THREE.Matrix3().getNormalMatrix(mesh.matrixWorld), c = r.t.rest[idx.Head].p, cutY = c.y - 0.075;
    for (const g of mesh.geometry.groups) {
      if (mesh.userData.kinds[g.materialIndex] === 'body') continue;
      const start = P.length / 3;
      for (let i = g.start; i < g.start + g.count; i += 3) {
        const tri = [0, 1, 2].map((k) => mesh.applyBoneTransform(i + k, new V3().fromBufferAttribute(A.position, i + k)).applyMatrix4(mesh.matrixWorld));
        if (tri.some((t) => t.y < cutY || Math.abs(t.x) > 0.17)) continue;
        tri.forEach((t, k) => { t.sub(c); P.push(t.x, t.y, t.z); v.fromBufferAttribute(A.normal, i + k).applyMatrix3(nm).normalize(); N.push(v.x, v.y, v.z); U.push(A.uv.getX(i + k), A.uv.getY(i + k)); });
      }
      groups.push([start, P.length / 3 - start, mesh.userData.kinds[g.materialIndex]]);
    }
    const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); g.setAttribute('normal', new THREE.Float32BufferAttribute(N, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(U, 2));
    groups.forEach(([a, b, k]) => g.addGroup(a, b, k === 'head' ? 0 : 1)); r.dispose();
    return spareHeads[name] = g;
  }
  let giantGeo = null;
  function monster(look = 'zombie2') {
    const r = new Rig(look), bone = new THREE.MeshStandardMaterial({ color: 0x8d7a58, roughness: 0.6 }), iron = new THREE.MeshStandardMaterial({ color: 0x3a2f28, metalness: 0.7, roughness: 0.6 });
    r.group.updateMatrixWorld(true);
    let skinMesh = null; r.inner.traverse((m) => { if (m.isSkinnedMesh) skinMesh = m; });
    if (!giantGeo) { const m = skinMesh, k = m.skeleton; giantGeo = window.giantBody(THREE, m.geometry, m.matrixWorld.clone().multiply(m.bindMatrixInverse).multiply(k.bones[0].matrixWorld).multiply(k.boneInverses[0]).multiply(m.bindMatrix)); }
    skinMesh.geometry = giantGeo;
    skinMesh.userData.kinds.forEach((k, i) => { const m = r.materials[i]; if (k === 'body') giantSkin(m); else if (k === 'head') burningEyes(m, 'gianthead'); });
    for (const m of r.materials) m.color.setRGB(1.1, 0.95, 0.86);
    const at = (n) => r.t.rest[idx[n]].p, stick = (n, mesh) => { mesh.traverse((m) => { m.castShadow = true; }); r.group.add(mesh); mesh.updateMatrixWorld(true); r.bones[idx[n]].attach(mesh); return mesh; };
    // 뼈 가시: 휘고 울퉁불퉁하게
    const spike = new THREE.ConeGeometry(0.032, 0.3, 9, 6).translate(0, 0.13, 0), P = spike.attributes.position;
    for (let i = 0; i < P.count; i++) { const h = Math.max(0, P.getY(i)); P.setZ(i, P.getZ(i) - h * h * 1.6); P.setX(i, P.getX(i) + Math.sin(i * 7.7) * 0.005); }
    spike.computeVertexNormals();
    const thorn = (n, p, turn, size, fat = 1) => { const m = new THREE.Mesh(spike, bone); m.position.set(...p); m.rotation.set(...turn); m.scale.set(size * fat, size, size * fat); return stick(n, m); };
    for (const [n, x, y, z, size, out] of [['Spine2', 0.0, 1.5, 0.16, 1.2, 0.9], ['Spine2', 0.02, 1.41, 0.2, 1.35, 1.15], ['Spine2', 0.01, 1.31, 0.18, 1.15, 1.35], ['Spine1', 0, 1.21, 0.15, 0.95, 1.5], ['Spine1', 0, 1.12, 0.13, 0.75, 1.6], ['Spine2', -0.17, 1.52, 0.2, 0.9, 0.9], ['Spine2', -0.23, 1.42, 0.2, 0.7, 1.2]]) thorn(n, [x, y, z], [out, 0, -x * 2.5], size, 1.25);
    for (const [x, y, z, a, b, size] of [[0.27, 1.5, 0.05, 0.3, -0.35, 0.6], [0.33, 1.45, 0.08, 0.6, -0.7, 0.75], [0.39, 1.38, 0.09, 0.8, -0.9, 0.55]]) thorn('R_UpperArm', [x, y, z], [a, 0, b], size, 1.2);
    thorn('R_Forearm', [0.44, 1.25, 0.1], [1.0, 0, -0.7], 0.8, 1.5); thorn('L_Forearm', [-0.43, 1.24, 0.07], [1.0, 0, 0.7], 0.7, 1.2);
    // 배의 입: 갈비뼈 같은 이빨이 양쪽에서 맞물림
    r.fangs = [];
    for (const s of [-1, 1]) for (let i = 0; i < 7; i++) {
      const v = (i - 3) / 3.4, y = 1.13 + v * 0.14, x = s * 0.075 * Math.sqrt(1 - v * v * 0.8), hold = new THREE.Group(), m = new THREE.Mesh(spike, bone);
      hold.position.set(x * 1.06, y + (s > 0 ? 0.01 : 0), -0.15 - 0.015 * (1 - v * v)); m.rotation.set(-0.35, 0, s * (1.45 + v * s * 0.0)); m.scale.set(0.42, 0.3 + 0.08 * ((i * 5) % 3), 0.42); hold.add(m); stick('Spine1', hold); r.fangs.push([hold, s, hold.quaternion.clone()]);
    }
    // 혹에 잡힌 고름 물집: 어둠 속에서 흐릿하게 빛남
    const pus = new THREE.MeshStandardMaterial({ color: 0x7a5a1c, emissive: 0x8a4a08, emissiveIntensity: 0.5, roughness: 0.25 }), ball = new THREE.SphereGeometry(1, 14, 10);
    for (const [x, y, z, k] of [[-0.12, 1.58, 0.13, 0.04], [-0.2, 1.55, 0.09, 0.028], [-0.06, 1.55, 0.2, 0.026], [-0.2, 1.47, 0.22, 0.036], [-0.1, 1.46, 0.27, 0.034], [-0.25, 1.38, 0.17, 0.026], [0.09, 1.45, 0.22, 0.032], [0.13, 1.38, 0.2, 0.022]]) { const m = new THREE.Mesh(ball, pus); m.position.set(x, y, z); m.scale.set(k, k * 0.85, k); stick('Spine2', m); }
    // 다른 사람들의 머리
    r.others = [];
    for (const [name, p, turn, size] of [['zombie1', [-0.225, 1.525, -0.03], [-0.15, 0.4, 0.62], 0.86], ['zombie3', [0.17, 1.33, 0.2], [0.35, 2.5, -0.5], 0.72]]) {
      const make = r0(name), head = burningEyes(make.head(), 'spare' + name), hair = make.opacity(), m = new THREE.Mesh(spareHead(name, 0.95), [head, hair]);
      head.color.setRGB(1, 0.86, 0.78); r.materials.push(head, hair); m.position.set(...p); m.rotation.set(...turn, 'YXZ'); m.scale.setScalar(size); m.receiveShadow = true; stick('Spine2', m); r.others.push([m, m.quaternion.clone()]);
    }
    // 손톱
    for (const side of ['L', 'R']) for (const f of [0, 1, 2, 3, 4]) {
      const a = at(`${side}_Finger${f}1`), b = at(`${side}_Finger${f}2`), d = b.clone().sub(a).normalize(), m = new THREE.Mesh(spike, bone);
      m.position.copy(b).addScaledVector(d, 0.012); m.quaternion.setFromUnitVectors(Y, d); m.scale.set(0.4, side === 'R' ? 0.4 : 0.28, 0.4); stick(`${side}_Finger${f}2`, m);
    }
    // 끊어진 쇠사슬
    r.chains = [];
    const cuff = new THREE.TorusGeometry(0.058, 0.014, 8, 20), link = new THREE.TorusGeometry(0.02, 0.0055, 6, 12);
    for (const side of ['L', 'R']) {
      const a = at(side + '_Forearm'), b = at(side + '_Hand'), d = b.clone().sub(a).normalize(), p = a.clone().lerp(b, 0.88);
      const m = new THREE.Mesh(cuff, iron); m.position.copy(p); m.quaternion.setFromUnitVectors(Z, d); stick(side + '_Forearm', m);
      const chain = new THREE.Group(); chain.position.copy(p); r.group.add(chain); r.chains.push(chain); // 늘 아래로 늘어짐
      for (let i = 0; i < 6; i++) { const l = new THREE.Mesh(link, iron); l.castShadow = true; l.position.y = -0.08 - i * 0.03; l.rotation.y = i % 2 * Math.PI / 2; l.scale.y = 1.25; chain.add(l); }
      chain.updateMatrixWorld(true); r.bones[idx[side + '_Forearm']].attach(chain);
    }
    r.bones[idx.L_UpperArm].scale.setScalar(1.18); r.bones[idx.R_UpperArm].scale.setScalar(1.34);
    for (const side of ['L', 'R']) r.bones[idx[side + '_Hand']].scale.setScalar(1.25);
    { const h = r.bones[idx.Head], q = h.parent.getWorldPosition(new V3()).add(new V3(0, -0.05, -0.055)); h.scale.setScalar(0.92); h.position.add(h.parent.worldToLocal(q)); } // 목이 없이 앞으로 파묻힌 머리
    return r;
  }
  const r0 = (name) => templates[name].make;

  const people = window.addPatients(THREE, Rig, { idx, clips, UPPER, moveBones, X, Y, Z });
  await Promise.all(['man', 'woman', 'girl', 'boy', 'hurt', 'varsity', 'zombie1', 'zombie2', 'zombie3', 'ward1', 'ward2', 'ward3', 'doctor'].map(load));
  return { load, create: (name) => new Rig(name), monster, surgeon: people.surgeon };
};
