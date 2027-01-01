// 폐가 맵의 잔디, 나뭇잎, 바람. 재료는 models/house-*.js 에 있고 출처는 models/HOUSE-LICENSE.md 에 있어요.
window.createHouseKit = async function (THREE) {
  const kit = await window.createLobbyKit(THREE, { name: 'HOUSE', turn: -0.29, cover: 2, dark: 0.62, mist: 0x3f4c57 });
  const wind = { time: { value: 0 }, force: { value: 1 } };

  // 바람: 큰 바람결이 마당을 훑고 지나가면서 풀 끝이 살랑살랑 흔들림
  const GUST = `uniform float windTime, windForce;
    vec2 gust(vec2 p) {
      float wave = sin(p.x * 0.32 + p.y * 0.21 - windTime * 1.15) * 0.5 + 0.5, slow = sin(p.x * 0.09 - p.y * 0.13 - windTime * 0.37) * 0.5 + 0.5;
      float power = (0.25 + wave * (0.35 + slow * 0.6)) * windForce;
      return vec2(power + sin(windTime * 2.6 + p.x * 2.1 + p.y * 1.3) * 0.16 * (0.4 + power), power * 0.35 + sin(windTime * 2.1 + p.y * 2.7 - p.x) * 0.13 * (0.4 + power));
    }`;
  // bend: 1미터 높이에서 기우는 정도, tint: 뿌리 쪽을 어둡게
  function sway(material, bend, tall = 0.5) {
    material.onBeforeCompile = (s) => {
      s.uniforms.windTime = wind.time; s.uniforms.windForce = wind.force;
      s.vertexShader = s.vertexShader.replace('#include <common>', `#include <common>\n${GUST}\nvarying float vUp;`)
        .replace('#include <project_vertex>', `vec4 wp = vec4(transformed, 1.0);
          #ifdef USE_INSTANCING
            wp = instanceMatrix * wp; float baseY = instanceMatrix[3].y; vec2 root = instanceMatrix[3].xz;
          #else
            float baseY = 0.0; vec2 root = wp.xz;
          #endif
          float up = max(0.0, wp.y - baseY); vUp = clamp(up / ${tall.toFixed(2)}, 0.0, 1.0);
          vec2 g = gust(root + transformed.xz * 0.4) * ${bend.toFixed(2)} * up * up / ${tall.toFixed(2)};
          wp.xz += g; wp.y -= dot(g, g) * 0.6;
          vec4 mvPosition = modelViewMatrix * wp;
          gl_Position = projectionMatrix * mvPosition;`);
      s.fragmentShader = s.fragmentShader.replace('#include <common>', '#include <common>\nvarying float vUp;').replace('#include <map_fragment>', '#include <map_fragment>\ndiffuseColor.rgb *= mix(0.32, 1.12, vUp);');
    };
    return material;
  }

  // 휘어진 풀잎 여러 개가 모인 한 포기
  function tuft(rnd, blades, wide, tall) {
    const pos = [], nor = [], index = [], up = [];
    for (let i = 0; i < blades; i++) {
      const a = rnd(0, 6.283), r = Math.sqrt(rnd()) * wide, x = Math.cos(a) * r, z = Math.sin(a) * r, turn = rnd(0, 6.283), lean = rnd(0.1, 0.75), h = tall * rnd(0.45, 1) * (1 - r / wide * 0.35), w = rnd(0.004, 0.009);
      const dx = Math.cos(turn), dz = Math.sin(turn), from = pos.length / 3;
      for (const [t, k] of [[0, 1], [0.35, 0.95], [0.7, 0.62], [1, 0]]) {
        const out = lean * t * t * h * 0.8, y = h * (t - lean * t * t * 0.28);
        for (const s of k ? [-1, 1] : [0]) {
          pos.push(x + dx * out - dz * s * w * k, y, z + dz * out + dx * s * w * k);
          const n = new THREE.Vector3(-dx * 0.35 - dz * s * 0.35, 1, -dz * 0.35 + dx * s * 0.35).normalize(); nor.push(n.x, n.y, n.z);
          up.push(0.5 + s * 0.5, t);
        }
      }
      index.push(from, from + 1, from + 2, from + 1, from + 3, from + 2, from + 2, from + 3, from + 4, from + 3, from + 5, from + 4, from + 4, from + 5, from + 6);
    }
    const g = new THREE.BufferGeometry();
    g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute('normal', new THREE.Float32BufferAttribute(nor, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(up, 2)); g.setIndex(index);
    return g;
  }

  const chunks = []; // 멀리 있는 풀은 성기게 그려서 빠르게
  // free(x, z): 풀이 자랄 수 있는 정도 (0이면 없음)
  function grass(group, rnd, half, free) {
    const blade = sway(new THREE.MeshStandardMaterial({ color: 0xffffff, roughness: 0.75, side: THREE.DoubleSide }), 0.75);
    const shapes = [tuft(rnd, 46, 0.34, 0.5), tuft(rnd, 40, 0.3, 0.38), tuft(rnd, 34, 0.3, 0.62)];
    const real = ['grassd', 'grasse', 'grassa', 'grassb', 'ferna', 'fernb', 'weed'].map((n) => kit.props[n][0]);
    for (const p of real) if (!p.mat.userData.sway) { p.mat.userData.sway = true; p.mat.alphaTest = 0.35; p.mat.color.setScalar(1.9); p.mat.normalMap = null; sway(p.mat, 0.6); }
    const m = new THREE.Matrix4(), q = new THREE.Quaternion(), e = new THREE.Euler(), p = new THREE.Vector3(), s = new THREE.Vector3(), color = new THREE.Color(), size = 10;
    for (let cx = -half; cx < half; cx += size) for (let cz = -half; cz < half; cz += size) {
      const sets = new Map();
      const add = (key, geo, mat, x, z, k, tall, tint) => { if (!sets.has(key)) sets.set(key, { geo, mat, list: [] }); sets.get(key).list.push([x, z, k, tall, tint, rnd(0, 6.283)]); };
      for (let i = 0; i < 1250; i++) {
        const x = cx + rnd(0, size), z = cz + rnd(0, size), f = free(x, z);
        if (rnd() > f) continue;
        const n = Math.floor(rnd(0, 3)), dry = Math.sin(x * 0.4 + 1) * Math.cos(z * 0.33) * 0.5 + 0.5;
        add('t' + n, shapes[n], blade, x, z, rnd(0.75, 1.2), rnd(0.55, 1.05) * (0.5 + f * 0.5), [rnd(0.19, 0.27) - dry * 0.07, rnd(0.3, 0.48), rnd(0.2, 0.32) + dry * 0.07]);
      }
      for (let i = 0; i < 90; i++) {
        const x = cx + rnd(0, size), z = cz + rnd(0, size);
        if (rnd() > free(x, z)) continue;
        const n = Math.floor(rnd(0, 1) ** 1.5 * real.length), big = [1.5, 1.8, 2, 2.1, 0.8, 0.95, 1.8][n] * rnd(0.75, 1.2);
        add('r' + n, real[n].geo, real[n].mat, x, z, big, big, null);
      }
      for (const { geo, mat, list } of sets.values()) {
        const mesh = new THREE.InstancedMesh(geo, mat, list.length);
        list.forEach(([x, z, k, tall, tint, turn], i) => { mesh.setMatrixAt(i, m.compose(p.set(x, 0, z), q.setFromEuler(e.set(0, turn, 0)), s.set(k, tall, k))); if (tint) mesh.setColorAt(i, color.setHSL(...tint)); });
        mesh.receiveShadow = true;
        mesh.computeBoundingSphere(); mesh.boundingSphere.radius += 0.5;
        group.add(mesh);
        chunks.push({ mesh, all: list.length, x: cx + size / 2, z: cz + size / 2 });
      }
    }
  }

  // 나뭇가지 끝에 남은 잎. spots: [Vector3, 크기]
  function leafShape(rnd, count, wide) {
    const pos = [], nor = [], uv = [], index = [], v = new THREE.Vector3(), q = new THREE.Quaternion(), e = new THREE.Euler();
    for (let i = 0; i < count; i++) {
      const c = new THREE.Vector3(rnd(-1, 1), rnd(-1, 1), rnd(-1, 1)).multiplyScalar(wide), l = rnd(0.05, 0.085), from = pos.length / 3;
      q.setFromEuler(e.set(rnd(0, 6), rnd(0, 6), rnd(0, 6)));
      for (const [x, y, z] of [[0, -l, 0], [-l * 0.45, 0, l * 0.12], [l * 0.45, 0, l * 0.12], [0, l, 0]]) { v.set(x, y, z).applyQuaternion(q).add(c); pos.push(v.x, v.y, v.z); v.copy(c).setY(c.y + wide * 0.6).normalize(); nor.push(v.x, v.y, v.z); uv.push(0, 0); }
      index.push(from, from + 1, from + 2, from + 1, from + 3, from + 2);
    }
    const g = new THREE.BufferGeometry();
    g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute('normal', new THREE.Float32BufferAttribute(nor, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2)); g.setIndex(index);
    return g;
  }
  const flutter = (s, move) => { s.uniforms.windTime = wind.time; s.uniforms.windForce = wind.force; s.vertexShader = s.vertexShader.replace('#include <common>', `#include <common>\n${GUST}`).replace('#include <project_vertex>', move); };
  function leaves(group, rnd, spots) {
    const material = new THREE.MeshStandardMaterial({ color: 0xffffff, roughness: 0.8, side: THREE.DoubleSide }), mesh = new THREE.InstancedMesh(leafShape(rnd, 34, 0.42), material, spots.length);
    material.onBeforeCompile = (s) => flutter(s, `vec4 wp = instanceMatrix * vec4(transformed, 1.0);
      vec2 g = gust(instanceMatrix[3].xz); wp.xz += g * 0.13; wp.xyz += sin(windTime * vec3(5.1, 6.3, 4.7) + position.yzx * 40.0 + instanceMatrix[3].x) * 0.014 * (0.4 + g.x);
      vec4 mvPosition = modelViewMatrix * wp; gl_Position = projectionMatrix * mvPosition;`);
    const m = new THREE.Matrix4(), q = new THREE.Quaternion(), e = new THREE.Euler(), s = new THREE.Vector3(), c = new THREE.Color();
    spots.forEach(([p, k], i) => { mesh.setMatrixAt(i, m.compose(p, q.setFromEuler(e.set(rnd(0, 6), rnd(0, 6), 0)), s.setScalar(k))); mesh.setColorAt(i, c.setHSL(rnd(0.09, 0.2), rnd(0.25, 0.4), rnd(0.07, 0.14))); });
    mesh.castShadow = true; mesh.computeBoundingSphere();
    group.add(mesh);
  }
  // 바람에 날려 가는 낙엽
  function drift(group, rnd, half, count = 90) {
    const material = new THREE.MeshStandardMaterial({ color: 0x6b5232, roughness: 0.9, side: THREE.DoubleSide }), mesh = new THREE.InstancedMesh(leafShape(rnd, 1, 0), material, count), m = new THREE.Matrix4();
    material.onBeforeCompile = (s) => flutter(s, `vec3 seed = instanceMatrix[3].xyz; float t = windTime * (0.7 + seed.y * 0.12);
      vec3 at = vec3(mod(seed.x + t * 1.5, ${(half * 2).toFixed(1)}) - ${half.toFixed(1)}, 0.0, mod(seed.z + t * 0.55 + sin(t * 0.7 + seed.x) * 1.2, ${(half * 2).toFixed(1)}) - ${half.toFixed(1)});
      at.y = 0.04 + (6.0 * fract(seed.y * 0.37 - t * 0.045)) + sin(t * 1.9 + seed.z) * 0.12;
      float a = t * 2.4 + seed.x, b = t * 1.7 + seed.z; mat3 ra = mat3(cos(a), 0.0, -sin(a), 0.0, 1.0, 0.0, sin(a), 0.0, cos(a)), rb = mat3(1.0, 0.0, 0.0, 0.0, cos(b), sin(b), 0.0, -sin(b), cos(b));
      vec4 mvPosition = modelViewMatrix * vec4(ra * rb * transformed + at, 1.0); gl_Position = projectionMatrix * mvPosition;`);
    for (let i = 0; i < count; i++) mesh.setMatrixAt(i, m.makeTranslation(rnd(0, half * 2), rnd(0, 6), rnd(0, half * 2)));
    mesh.frustumCulled = false;
    group.add(mesh);
  }

  // 흙과 풀이 섞인 땅
  function ground(half) {
    const material = kit.surface('leafy_grass', 2.6, { color: 0xa2ab98, roughnessMap: null, roughness: 1, envMapIntensity: 0.55, normalScale: new THREE.Vector2(0.55, 0.55) }), mud = kit.surface('brown_mud_leaves_01', 3, { color: 0xffffff });
    material.onBeforeCompile = (s) => {
      s.uniforms.mudMap = { value: mud.map };
      s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nvarying vec2 vGround;').replace('#include <begin_vertex>', '#include <begin_vertex>\nvGround = (modelMatrix * vec4(position, 1.0)).xz;');
      s.fragmentShader = s.fragmentShader.replace('#include <common>', `#include <common>\nvarying vec2 vGround; uniform sampler2D mudMap;
        float h2(vec2 p) { return fract(sin(dot(p, vec2(12.99, 78.23))) * 43758.5); }
        float ns(vec2 p) { vec2 i = floor(p), f = fract(p); f = f * f * (3.0 - 2.0 * f); return mix(mix(h2(i), h2(i + vec2(1, 0)), f.x), mix(h2(i + vec2(0, 1)), h2(i + vec2(1, 1)), f.x), f.y); }`)
        .replace('#include <map_fragment>', `#include <map_fragment>
        float n = ns(vGround * 0.35) * 0.6 + ns(vGround * 1.3) * 0.28 + ns(vGround * 5.0) * 0.12;
        float path = 1.0 - smoothstep(0.7, 2.2, abs(vGround.x + sin(vGround.y * 0.4) * 0.5) + (vGround.y < 8.0 ? 9.0 : 0.0));
        vec3 dirt = texture2D(mudMap, vGround / 3.0).rgb * vec3(0.52, 0.6, 0.62);
        diffuseColor.rgb = mix(diffuseColor.rgb * 0.62, dirt, clamp(smoothstep(0.46, 0.62, n) + path, 0.0, 1.0)) * (0.7 + n * 0.5);`);
    };
    return material;
  }

  // 오래된 벽: 아래쪽은 축축하고, 위에서는 물이 흘러내린 자국이 있고, 군데군데 회벽이 떨어져 속의 돌이 보임
  function aged(material, stone) {
    material.onBeforeCompile = (s) => {
      s.uniforms.stoneMap = { value: stone.map };
      s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nvarying vec3 vWall, vFace;').replace('#include <begin_vertex>', '#include <begin_vertex>\nvWall = (modelMatrix * vec4(position, 1.0)).xyz; vFace = mat3(modelMatrix) * normal;');
      s.fragmentShader = s.fragmentShader.replace('#include <common>', `#include <common>\nvarying vec3 vWall, vFace; uniform sampler2D stoneMap;
        float h2(vec2 p) { return fract(sin(dot(p, vec2(12.99, 78.23))) * 43758.5); }
        float ns(vec2 p) { vec2 i = floor(p), f = fract(p); f = f * f * (3.0 - 2.0 * f); return mix(mix(h2(i), h2(i + vec2(1, 0)), f.x), mix(h2(i + vec2(0, 1)), h2(i + vec2(1, 1)), f.x), f.y); }
        float fallen(vec2 p) { return ns(p * 0.6 + 7.3) * 0.7 + ns(p * 2.6) * 0.2 + ns(p * 9.0) * 0.1 + 0.1 * (1.0 - smoothstep(0.0, 1.6, p.y)); }`)
        .replace('#include <map_fragment>', `#include <map_fragment>
        if (abs(vFace.y) < 0.5) {
          vec2 p = vec2(abs(vFace.x) > abs(vFace.z) ? vWall.z + vWall.x * 0.37 : vWall.x + vWall.z * 0.61, vWall.y);
          float f = fallen(p), above = fallen(p + vec2(0.02, 0.055)), hole = smoothstep(0.665, 0.68, f);
          vec3 inside = texture2D(stoneMap, p / 1.7).rgb * vec3(0.78, 0.72, 0.66) * mix(0.35, 1.0, smoothstep(0.665, 0.7, above));
          diffuseColor.rgb = mix(diffuseColor.rgb * mix(1.0, 1.18, smoothstep(0.64, 0.665, f)), inside, hole);
          float streak = ns(vec2(p.x * 4.2, p.y * 0.3)) * 0.7 + ns(vec2(p.x * 13.0, p.y * 0.5)) * 0.3;
          diffuseColor.rgb *= 1.0 - 0.5 * smoothstep(0.5, 0.82, streak) * smoothstep(0.8, 3.6, p.y);
          diffuseColor.rgb *= mix(vec3(0.34, 0.37, 0.3), vec3(1.0), smoothstep(-0.1, 0.9 + ns(p * 1.4) * 0.9, p.y));
        }`);
    };
    return material;
  }
  // 벽을 타고 오른 담쟁이. vines: [벽 방향('x'|'z'), 벽 위치, 바깥쪽(-1|1), 시작점, 끝점, 높이, 비켜 갈 구멍들[[가운데, 너비, 아래, 위]]]
  function ivy(group, rnd, vines) {
    const g = new THREE.BufferGeometry(), L = [[0, 0, 0], [-0.5, 0.28, 0.1], [-0.3, 0.62, 0.05], [0, 1.05, -0.12], [0.3, 0.62, 0.05], [0.5, 0.28, 0.1], [0, 0.45, -0.03]];
    g.setAttribute('position', new THREE.Float32BufferAttribute(L.flat(), 3)); g.setAttribute('normal', new THREE.Float32BufferAttribute(L.flatMap(([x]) => { const n = new THREE.Vector3(x * 0.9, 0.25, 1).normalize(); return [n.x, n.y, n.z]; }), 3)); g.setIndex([0, 6, 1, 1, 6, 2, 2, 6, 3, 3, 6, 4, 4, 6, 5, 5, 6, 0]);
    const material = new THREE.MeshStandardMaterial({ roughness: 0.7, envMapIntensity: 0.6, side: THREE.DoubleSide });
    material.onBeforeCompile = (s) => flutter(s, `vec4 wp = instanceMatrix * vec4(transformed, 1.0); vec2 g = gust(instanceMatrix[3].xz + instanceMatrix[3].y); wp.xyz += sin(windTime * vec3(4.1, 3.3, 3.7) + instanceMatrix[3].xyz * 5.0) * 0.012 * position.y * (0.3 + g.x);
      vec4 mvPosition = modelViewMatrix * wp; gl_Position = projectionMatrix * mvPosition;`);
    const m = new THREE.Matrix4(), q = new THREE.Quaternion(), e = new THREE.Euler(0, 0, 0, 'YXZ'), p = new THREE.Vector3(), s = new THREE.Vector3(), c = new THREE.Color();
    for (const [along, fixed, out, a, b, high, holes] of vines) {
      const list = [], free = (u, y) => !holes.some(([at, w, y0, y1]) => Math.abs(u - at) < w / 2 + 0.12 && y > y0 - 0.1 && y < y1 + 0.05);
      const grow = (u, y, top, lean, many) => { while (y < top) { y += rnd(0.05, 0.09); u += lean * 0.05 + rnd(-0.05, 0.05); if (u < a - 0.5 || u > b + 0.5 || !free(u, y)) break; const thin = 1 - y / (top + 0.3); for (let i = 0; i < many; i++) { const x = u + rnd(-1, 1) * (0.07 + 0.2 * thin), h = y + rnd(-0.08, 0.08); if (free(x, h) && h > 0.02) list.push([x, h, rnd(0.08, 0.155) * (0.75 + 0.35 * thin)]); } if (many > 2 && rnd() < 0.09) grow(u, y, Math.min(high, y + rnd(0.5, 1.5)), rnd() < 0.5 ? -1.3 : 1.3, 2); } };
      for (let u = a; u < b; u += rnd(0.22, 0.42)) { const t = (u - a) / (b - a); grow(u, 0, high * (0.35 + 0.65 * Math.sin(t * Math.PI)) * rnd(0.6, 1), rnd(-0.6, 0.6), 4); }
      const mesh = new THREE.InstancedMesh(g, material, list.length), face = along === 'x' ? (out > 0 ? 0 : Math.PI) : out * Math.PI / 2;
      list.forEach(([u, y, k], i) => {
        const d = fixed + out * rnd(0.02, 0.09); p.set(along === 'x' ? u : d, y, along === 'x' ? d : u);
        mesh.setMatrixAt(i, m.compose(p, q.setFromEuler(e.set(rnd(-0.75, -0.1), face + rnd(-0.55, 0.55), Math.PI + rnd(-0.9, 0.9))), s.setScalar(k)));
        mesh.setColorAt(i, rnd() < 0.07 ? c.setHSL(rnd(0.04, 0.09), rnd(0.35, 0.5), rnd(0.04, 0.08)) : c.setHSL(rnd(0.2, 0.27), rnd(0.35, 0.5), rnd(0.018, 0.06)));
      });
      mesh.receiveShadow = true; mesh.computeBoundingSphere(); group.add(mesh);
    }
  }
  // 창문에 걸린 찢어진 커튼. spots: [벽 방향, 벽 위치, 안쪽(-1|1), 창문 가운데, 창문 너비]
  function rags(group, rnd, material, spots) {
    const pos = [], uv = [], index = [], W = 9, H = 12;
    for (const [along, fixed, inn, at, w] of spots) for (const side of [-1, 1]) {
      const wide = rnd(0.42, 0.72), long = rnd(0.9, 1.5), from = pos.length / 3, o = rnd(0, 9), cut = Array.from({ length: W + 1 }, () => rnd(0.62, 1));
      for (let i = 0; i <= W; i++) for (let k = 0; k <= H; k++) {
        const t = k / H, u = at + side * (w / 2 + 0.06 - (i / W) * wide * (1 - 0.28 * Math.sin(t * 3))), y = 2.42 - t * long * cut[i], d = fixed + inn * (0.27 + Math.sin(i / W * 15 + o) * (0.025 + 0.03 * t));
        pos.push(along === 'x' ? u : d, y, along === 'x' ? d : u); uv.push(i / W * wide, t);
      }
      for (let i = 0; i < W; i++) for (let k = 0; k < H; k++) { if (k > 4 && rnd() < 0.05) continue; const a = from + i * (H + 1) + k, b = a + H + 1; index.push(a, a + 1, b, a + 1, b + 1, b); }
    }
    const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2)); g.setIndex(index); g.computeVertexNormals();
    material.side = THREE.DoubleSide;
    material.onBeforeCompile = (s) => flutter(s, `vec3 wp = transformed; vec2 g = gust(wp.xz); float hang = clamp((2.42 - wp.y) / 1.4, 0.0, 1.0); wp.xz += (g - 0.3) * 0.2 * hang * hang; wp.x += sin(windTime * 2.3 + wp.y * 4.0 + wp.z) * 0.02 * hang;
      vec4 mvPosition = modelViewMatrix * vec4(wp, 1.0); gl_Position = projectionMatrix * mvPosition;`);
    const mesh = new THREE.Mesh(g, material); mesh.receiveShadow = true; group.add(mesh);
  }
  // 천장 모서리의 거미줄. spots: [x, z, 방 쪽 x(-1|1), 방 쪽 z(-1|1), 크기]
  function webs(group, rnd, spots) {
    const c = document.createElement('canvas'), n = 256; c.width = c.height = n; const x = c.getContext('2d'), ray = Array.from({ length: 9 }, (_, i) => [i / 8 * Math.PI / 2, rnd(0.72, 1)]);
    x.strokeStyle = '#fff'; x.lineCap = 'round';
    for (const [a, l] of ray) { x.globalAlpha = 0.75; x.lineWidth = 2.6; x.beginPath(); x.moveTo(0, 0); x.lineTo(Math.cos(a) * l * n, Math.sin(a) * l * n); x.stroke(); }
    for (let r = 0.09; r < 0.95; r += rnd(0.045, 0.075)) for (let i = 0; i < 8; i++) { if (rnd() < 0.13) continue; const [a, l] = ray[i], [b, k] = ray[i + 1], h = (a + b) / 2; if (r > Math.min(l, k)) continue; x.globalAlpha = rnd(0.3, 0.7); x.lineWidth = 1.9; x.beginPath(); x.moveTo(Math.cos(a) * r * n, Math.sin(a) * r * n); x.quadraticCurveTo(Math.cos(h) * r * 0.86 * n, Math.sin(h) * r * 0.86 * n, Math.cos(b) * r * n, Math.sin(b) * r * n); x.stroke(); }
    const fog = x.createRadialGradient(0, 0, 0, 0, 0, n * 0.7); fog.addColorStop(0, 'rgba(255,255,255,.3)'); fog.addColorStop(1, 'rgba(255,255,255,0)'); x.globalAlpha = 1; x.fillStyle = fog; x.fillRect(0, 0, n, n);
    const map = new THREE.CanvasTexture(c); map.colorSpace = THREE.SRGBColorSpace;
    const sheet = new THREE.PlaneGeometry(1, 1, 6, 6), P = sheet.attributes.position; for (let i = 0; i < P.count; i++) { const u = P.getX(i) + 0.5, v = 0.5 - P.getY(i); P.setXYZ(i, u, -0.85 * (1 - (u + v) / 2) - 0.25 * u * v, v); } sheet.computeVertexNormals();
    const mesh = new THREE.InstancedMesh(sheet, new THREE.MeshBasicMaterial({ map, color: 0xc2c4bd, transparent: true, opacity: 0.62, depthWrite: false, side: THREE.DoubleSide }), spots.length);
    const m = new THREE.Matrix4(), q = new THREE.Quaternion(), p = new THREE.Vector3(), s = new THREE.Vector3();
    spots.forEach(([a, b, dx, dz, k], i) => mesh.setMatrixAt(i, m.compose(p.set(a, 4.14, b), q, s.set(dx * k, k, dz * k))));
    mesh.computeBoundingSphere(); group.add(mesh);
  }

  function update(time, camera, much = 1) { // much: 풀의 양
    wind.time.value = time;
    const { x, z } = camera.position;
    for (const c of chunks) { const d = Math.hypot(c.x - x, c.z - z); c.mesh.count = Math.ceil(c.all * much * (d < 12 ? 1 : d < 20 ? 0.5 : d < 30 ? 0.24 : 0.12)); }
  }
  return { ...kit, wind, sway, tuft, grass, leaves, drift, ground, aged, ivy, rags, webs, update };
};
