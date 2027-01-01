// 로비에 쓰는 실제 사진 재질, 하늘, 소품. 재료는 models/lobby-*.js 에 있고 출처는 models/LOBBY-LICENSE.md 에 있어요.
// 낡은 등의 깜빡임: i번 등이 t초에 얼마나 밝은지(0.12~1). 밝기는 0.25초마다 한 번만 바뀌어서 가장 빨라도 1초에 2번 깜빡임 (3번보다 빠르면 눈과 몸에 나쁨)
window.oldLamp = (i, t) => {
  const h = (n) => { const v = Math.sin(n * 12.9898 + i * 78.233) * 43758.5453; return v - Math.floor(v); }, s = t / 0.25 + i * 0.61, k = Math.floor(s);
  const at = (n) => h(Math.floor(n / 16) + 5000) < 0.42 && h(n) < 0.45 ? 0.12 : 1, f = Math.min(1, (s - k) * 2.2), a = at(k - 1); // 3초쯤씩 묶어서 잠잠한 때와 깜빡이는 때가 번갈아 옴
  return a + (at(k) - a) * f * f * (3 - 2 * f);
};
window.createLobbyKit = async function (THREE, { name: NAME = 'LOBBY', turn: TURN = -0.555, cover = 1.5, dark = 1, mist = 0 } = {}) { // TURN: 하늘을 돌리는 정도 (1 = 한 바퀴), cover: 하늘 사진이 담은 높이, mist: 지평선 안개 색
  const SKY = window[NAME + '_SKY'], TEX = window[NAME + '_TEX'], DATA = window[NAME + '_PROPS'];
  if (!TEX || !DATA) throw new Error('models/lobby-*.js 나 house-*.js 파일이 없어요');

  const bytes = (s) => { const raw = atob(s), b = new Uint8Array(raw.length); for (let i = 0; i < raw.length; i++) b[i] = raw.charCodeAt(i); return b; };
  const texture = async (url, color, flip = true) => {
    const t = await PICTURES.texture(THREE, url, flip);
    t.wrapS = t.wrapT = THREE.RepeatWrapping; t.anisotropy = 8;
    if (color) t.colorSpace = THREE.SRGBColorSpace;
    t.needsUpdate = true;
    return t;
  };

  // ---------- 바닥과 벽 재질 ----------
  const maps = {};
  const loadingSurfaces = Promise.all(Object.entries(TEX).map(async ([id, t]) => { const [map, normalMap, roughnessMap] = await Promise.all([texture(t.c, true), texture(t.n), texture(t.r)]); maps[id] = { map, normalMap, roughnessMap }; }));
  // meters: 사진 한 장이 덮는 크기
  function surface(id, meters, extra) {
    const out = {};
    for (const [k, t] of Object.entries(maps[id])) { out[k] = t.clone(); out[k].repeat.set(1 / meters, 1 / meters); }
    return new THREE.MeshStandardMaterial({ name: id, ...out, roughness: 1, ...extra });
  }

  // ---------- 소품 ----------
  function geometry(d) {
    const q = new Uint16Array(bytes(d.p).buffer), u = new Uint16Array(bytes(d.u).buffer), n = new Int8Array(bytes(d.v).buffer), pos = new Float32Array(d.n * 3), uv = new Float32Array(d.n * 2);
    for (let i = 0; i < d.n; i++) {
      for (let k = 0; k < 3; k++) pos[i * 3 + k] = d.min[k] + q[i * 3 + k] / 65535 * d.size[k];
      for (let k = 0; k < 2; k++) uv[i * 2 + k] = d.uvb[k] + u[i * 2 + k] / 65535 * (d.uvb[k + 2] - d.uvb[k]);
    }
    const g = new THREE.BufferGeometry();
    g.setAttribute('position', new THREE.BufferAttribute(pos, 3));
    g.setAttribute('normal', new THREE.BufferAttribute(n, 3, true));
    g.setAttribute('uv', new THREE.BufferAttribute(uv, 2));
    g.setIndex(new THREE.BufferAttribute(d.big ? new Uint32Array(bytes(d.i).buffer) : new Uint16Array(bytes(d.i).buffer), 1));
    return g;
  }
  const propMats = {};
  const light = (color, power) => new THREE.MeshStandardMaterial({ color: 0x222222, emissive: color, emissiveIntensity: power, roughness: 0.4 });
  const special = {
    glass: new THREE.MeshStandardMaterial({ color: 0xffe2b0, transparent: true, opacity: 0.28, roughness: 0.1, emissive: 0xffb45e, emissiveIntensity: 0.6, depthWrite: false }),
    bulb: light(0xffc47a, 9), glow: light(0xffb866, 2.6), tube: light(0xfff3dc, 5),
  };
  const loadingProps = Promise.all(Object.entries(DATA.tex).map(async ([id, t]) => {
    const [map, normalMap, orm] = await Promise.all([texture(t.c, true, false), texture(t.n, false, false), texture(t.o, false, false)]);
    const leaf = /leaves|shrub|grass|weed|fern/.test(id), cut = /shrub|grass|weed|fern/.test(id);
    propMats[id] = new THREE.MeshStandardMaterial({ name: id, map, normalMap, aoMap: orm, roughnessMap: orm, metalnessMap: leaf ? null : orm, metalness: leaf ? 0 : 1, roughness: 1, side: leaf ? THREE.DoubleSide : THREE.FrontSide, alphaTest: cut ? 0.4 : 0 });
  }));
  await Promise.all([loadingSurfaces, loadingProps]);
  const props = {};
  for (const [name, parts] of Object.entries(DATA.props)) props[name] = parts.map((p) => ({ geo: geometry(p.g), mat: p.t ? propMats[p.t] : special[p.k], kind: p.k }));

  // 같은 소품은 한꺼번에 그려서 빠르게. list: { 이름: [[x, y, z, 돌리기, 크기], ...] }
  function place(group, list) {
    const m = new THREE.Matrix4(), q = new THREE.Quaternion(), e = new THREE.Euler(0, 0, 0, 'YXZ'), p = new THREE.Vector3(), s = new THREE.Vector3();
    for (const [name, spots] of Object.entries(list)) for (const part of props[name]) {
      const mesh = new THREE.InstancedMesh(part.geo, part.mat, spots.length);
      spots.forEach(([x, y, z, turn = 0, size = 1, tilt = 0, roll = 0], i) => mesh.setMatrixAt(i, m.compose(p.set(x, y, z), q.setFromEuler(e.set(tilt, turn, roll)), s.setScalar(size))));
      mesh.castShadow = !part.kind || part.kind === 'alpha';
      mesh.receiveShadow = mesh.castShadow; mesh.userData.kind = part.kind;
      mesh.computeBoundingSphere();
      group.add(mesh);
    }
  }

  // ---------- 하늘과 주변 빛 ----------
  if (!SKY) { delete window[NAME + '_TEX']; delete window[NAME + '_PROPS']; return { surface, place, props, light, bake }; } // 하늘이 없는 실내 맵
  const skyMap = await texture(SKY.sky, true);
  skyMap.wrapT = THREE.ClampToEdgeWrapping;
  const sky = new THREE.Mesh(new THREE.SphereGeometry(150, 64, 40), new THREE.ShaderMaterial({
    uniforms: { map: { value: skyMap }, turn: { value: TURN }, dark: { value: dark }, mist: { value: new THREE.Color(mist) }, misty: { value: mist ? 1 : 0 } }, side: THREE.DoubleSide, depthWrite: false,
    vertexShader: 'varying vec3 d; void main() { d = position; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }',
    fragmentShader: `uniform sampler2D map; uniform float turn, dark, misty; uniform vec3 mist; varying vec3 d;
      void main() {
        vec3 n = normalize(d);
        float a = atan(n.z, n.x) / 6.2831853 + 0.5, v = acos(clamp(n.y, -1.0, 1.0)) / 3.14159265 * ${cover.toFixed(2)}; // 사진은 하늘 위쪽만 담고 있음
        vec2 st = vec2(a - turn, 1.0 - min(v, 0.999));
        vec2 dx = dFdx(st), dy = dFdy(st); dx.x = fract(dx.x + 0.5) - 0.5; dy.x = fract(dy.x + 0.5) - 0.5; // 이음매 없애기
        gl_FragColor = vec4(mix(textureGrad(map, st, dx, dy).rgb * dark, mist, misty * (1.0 - smoothstep(0.02, 0.34, n.y))), 1.0);
        #include <colorspace_fragment>
      }`,
  }));
  sky.frustumCulled = false;
  sky.renderOrder = -10;
  sky.onBeforeRender = (r, s, camera) => { sky.matrixWorld.setPosition(camera.matrixWorld.elements[12], camera.matrixWorld.elements[13], camera.matrixWorld.elements[14]); };

  function environment(renderer) { // 진짜 하늘 사진의 빛으로 비추기
    const { w, h } = SKY, raw = bytes(SKY.hdr), data = new Float32Array(w * h * 4), shift = ((Math.round(TURN * w) % w) + w) % w;
    for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) {
      const a = (y * w + x) * 4, b = ((h - 1 - y) * w + (x + shift) % w) * 4, f = 2 ** (raw[a + 3] - 128) / 255;
      for (let k = 0; k < 3; k++) data[b + k] = raw[a + k] * f;
      data[b + 3] = 1;
    }
    const t = new THREE.DataTexture(data, w, h, THREE.RGBAFormat, THREE.FloatType);
    t.mapping = THREE.EquirectangularReflectionMapping; t.minFilter = t.magFilter = THREE.LinearFilter; t.needsUpdate = true;
    const maker = new THREE.PMREMGenerator(renderer), out = maker.fromEquirectangular(t).texture;
    t.dispose(); maker.dispose();
    return out;
  }

  // ---------- 바닥: 얼룩과 젖은 자리 ----------
  // shade: 물건 밑이 어두워지는 그림
  function groundLook(material, shade) {
    const c = document.createElement('canvas'); c.width = c.height = 256;
    const g = c.getContext('2d'), px = g.createImageData(256, 256), grid = {};
    const at = (x, y, n, s) => { const k = `${s},${(x + n) % n},${(y + n) % n}`; return grid[k] ??= Math.random(); };
    const noise = (x, y, n, s) => { const u = x / 256 * n, v = y / 256 * n, i = Math.floor(u), j = Math.floor(v), f = (t) => t * t * (3 - 2 * t), a = f(u - i), b = f(v - j); return (at(i, j, n, s) * (1 - a) + at(i + 1, j, n, s) * a) * (1 - b) + (at(i, j + 1, n, s) * (1 - a) + at(i + 1, j + 1, n, s) * a) * b; };
    for (let y = 0; y < 256; y++) for (let x = 0; x < 256; x++) {
      const i = (y * 256 + x) * 4;
      px.data[i] = 255 * (noise(x, y, 5, 1) * 0.55 + noise(x, y, 13, 2) * 0.3 + noise(x, y, 40, 3) * 0.15);
      px.data[i + 1] = 255 * (noise(x, y, 4, 4) * 0.6 + noise(x, y, 11, 5) * 0.28 + noise(x, y, 34, 6) * 0.12);
      px.data[i + 3] = 255;
    }
    g.putImageData(px, 0, 0);
    const spots = new THREE.CanvasTexture(c); spots.wrapS = spots.wrapT = THREE.RepeatWrapping;
    material.aoMap = shade;
    material.onBeforeCompile = (s) => {
      s.uniforms.spots = { value: spots };
      s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nvarying vec2 vGround;').replace('#include <begin_vertex>', '#include <begin_vertex>\nvGround = (modelMatrix * vec4(position, 1.0)).xz;');
      s.fragmentShader = s.fragmentShader.replace('#include <common>', '#include <common>\nvarying vec2 vGround; uniform sampler2D spots; float wet;')
        .replace('#include <map_fragment>', '#include <map_fragment>\nvec2 stain = texture2D(spots, vGround / 31.0).rg; float fine = texture2D(spots, vGround.yx / 7.3).r;\nwet = smoothstep(0.66, 0.78, stain.g + (fine - 0.5) * 0.08); diffuseColor.rgb *= (0.72 + stain.r * 0.5) * (0.88 + fine * 0.24) * mix(1.0, 0.5, wet);')
        .replace('#include <roughnessmap_fragment>', '#include <roughnessmap_fragment>\nroughnessFactor = mix(roughnessFactor, 0.2, wet);')
        .replace('#include <normal_fragment_maps>', 'vec3 flatNormal = normal;\n#include <normal_fragment_maps>\nnormal = normalize(mix(normal, flatNormal, wet * 0.9));');
    };
    return material;
  }

  // 등 둘레에 번지는 빛
  const haloMap = (() => {
    const c = document.createElement('canvas'); c.width = c.height = 128;
    const g = c.getContext('2d'), q = g.createRadialGradient(64, 64, 0, 64, 64, 64);
    q.addColorStop(0, 'rgba(255,214,150,.75)'); q.addColorStop(0.15, 'rgba(255,190,110,.28)'); q.addColorStop(0.5, 'rgba(255,170,90,.07)'); q.addColorStop(1, 'rgba(255,160,80,0)');
    g.fillStyle = q; g.fillRect(0, 0, 128, 128);
    return new THREE.CanvasTexture(c);
  })();
  const haloMat = new THREE.SpriteMaterial({ map: haloMap, blending: THREE.AdditiveBlending, depthWrite: false, toneMapped: false });
  function halo(group, x, y, z, size) { const s = new THREE.Sprite(haloMat); s.position.set(x, y, z); s.scale.setScalar(size); group.add(s); }

  // 움직이지 않는 것들을 재질별로 하나로 합쳐서 빠르게 그리기
  function bake(group) {
    group.updateMatrixWorld(true);
    const sets = new Map();
    for (const m of [...group.children]) {
      if (!m.userData.still) continue;
      const key = `${m.material.uuid}${m.castShadow}`;
      if (!sets.has(key)) sets.set(key, []);
      sets.get(key).push(m);
    }
    for (const list of sets.values()) {
      const pos = [], nor = [], uv = [], index = [], v = new THREE.Vector3(), n = new THREE.Matrix3();
      for (const m of list) {
        const g = m.geometry, a = g.attributes, from = pos.length / 3;
        n.getNormalMatrix(m.matrixWorld);
        for (let i = 0; i < a.position.count; i++) {
          v.fromBufferAttribute(a.position, i).applyMatrix4(m.matrixWorld); pos.push(v.x, v.y, v.z);
          v.fromBufferAttribute(a.normal, i).applyMatrix3(n).normalize(); nor.push(v.x, v.y, v.z);
          uv.push(a.uv.getX(i), a.uv.getY(i));
        }
        for (let i = 0; i < g.index.count; i++) index.push(from + g.index.getX(i));
        group.remove(m); g.dispose();
      }
      const g = new THREE.BufferGeometry();
      g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute('normal', new THREE.Float32BufferAttribute(nor, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2)); g.setIndex(index);
      const mesh = new THREE.Mesh(g, list[0].material);
      mesh.castShadow = list[0].castShadow; mesh.receiveShadow = true;
      group.add(mesh);
    }
  }

  delete window[NAME + '_SKY']; delete window[NAME + '_TEX']; delete window[NAME + '_PROPS'];
  return { surface, place, props, sky, environment, groundLook, halo, bake, light };
};
