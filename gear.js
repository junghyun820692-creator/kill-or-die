// 헬멧, 방탄조끼, 탄창 주머니, 배낭, 무릎 보호대. 모두 코드로 직접 만든 모양이고, 그물 하나로 합쳐서 한 번에 그림
window.createGear = (THREE, bones, meshes) => {
  const V = THREE.Vector3, id = Object.fromEntries(bones.map((b, i) => [b.name.replace('Bip01_', ''), i])), at = (n) => bones[id[n]].getWorldPosition(new V());
  const pos = [], nor = [], uv = [], col = [], si = [], sw = [], index = [], C = new THREE.Color();
  const TAN = 0x776b50, DARK = 0x4a4636, OLIVE = 0x5d5f45, BLACK = 0x1c1d1e, SHELL = 0x57543f;
  const vert = (p, n, u, v, c, w) => { pos.push(p.x, p.y, p.z); nor.push(n.x, n.y, n.z); uv.push(u, v); col.push(c.r, c.g, c.b); for (let k = 0; k < 4; k++) { si.push(w[k] ? w[k][0] : 0); sw.push(w[k] ? w[k][1] : 0); } return pos.length / 3 - 1; };
  const add = (g, m, color, bone) => { // 뼈 하나에 딱 붙는 물건
    const P = g.attributes.position, N = g.attributes.normal, U = g.attributes.uv, nm = new THREE.Matrix3().getNormalMatrix(m), from = pos.length / 3; C.setHex(color);
    for (let i = 0; i < P.count; i++) vert(new V().fromBufferAttribute(P, i).applyMatrix4(m), new V().fromBufferAttribute(N, i).applyMatrix3(nm).normalize(), U.getX(i), U.getY(i), C, typeof bone === 'function' ? bone(new V().fromBufferAttribute(P, i).applyMatrix4(m)) : [[id[bone], 1]]);
    const I = g.index.array; for (const i of I) index.push(from + i);
  };
  const rbox = (w, h, d, r, n = 5) => { // 모서리가 둥근 상자
    const g = new THREE.BoxGeometry(w, h, d, n, n, n), P = g.attributes.position, N = g.attributes.normal, U = g.attributes.uv, p = new V(), q = new V(), e = new V(w / 2 - r, h / 2 - r, d / 2 - r);
    for (let i = 0; i < P.count; i++) { p.fromBufferAttribute(P, i); const a = Math.abs(N.getX(i)) > .5, b = Math.abs(N.getY(i)) > .5; q.copy(p).clamp(e.clone().negate(), e); const o = p.clone().sub(q); if (o.lengthSq() < 1e-9) o.fromBufferAttribute(N, i); o.normalize(); p.copy(q).addScaledVector(o, r); P.setXYZ(i, p.x, p.y, p.z); N.setXYZ(i, o.x, o.y, o.z); U.setXY(i, a ? p.z : p.x, b ? p.z : p.y); }
    return g;
  };
  const M = (x, y, z, rx = 0, ry = 0, rz = 0, s = 1) => new THREE.Matrix4().compose(new V(x, y, z), new THREE.Quaternion().setFromEuler(new THREE.Euler(rx, ry, rz, 'YXZ')), typeof s === 'number' ? new V(s, s, s) : s);

  // 몸통의 굵기 재기 (팔은 빼고)
  const body = meshes.find((m) => m.userData.kinds[0] === 'body').geometry, BP = body.attributes.position, SI = body.attributes.skinIndex, SW = body.attributes.skinWeight, arms = new Set(bones.map((b, i) => (/Arm|Forearm|Hand|Finger|Head/.test(b.name) ? i : -1)));
  const S2 = at('Spine2'), up = at('L_UpperArm').y, low = at('Spine1').y - .035, top = up + .02, A = 48, H = 14, cz = S2.z - .075, R = Array.from({ length: H + 1 }, () => new Float32Array(A)), p = new V();
  for (let i = 0; i < BP.count; i++) {
    let w = 0; for (let k = 0; k < 4; k++) if (arms.has(SI.getComponent(i, k))) w += SW.getComponent(i, k);
    p.fromBufferAttribute(BP, i); if (w > .25 || p.y < low - .03 || p.y > top + .03) continue;
    const a = Math.atan2(p.x, -(p.z - cz)), r = Math.hypot(p.x, p.z - cz), j = Math.round((p.y - low) / (top - low) * H), k = Math.round(a / Math.PI / 2 * A);
    for (let y = -1; y <= 1; y++) for (let x = -1; x <= 1; x++) { const row = R[j + y]; if (row) row[(k + x + A * 2) % A] = Math.max(row[(k + x + A * 2) % A], r); }
  }
  for (let t = 0; t < 3; t++) for (let j = 0; j <= H; j++) { const o = R[j].slice(); for (let k = 0; k < A; k++) R[j][k] = Math.max(o[k] * .98, (o[(k + A - 1) % A] + o[k] * 2 + o[(k + 1) % A]) / 4); }
  const surf = (a, y, off) => { // 조끼 겉면의 한 점. a: 앞이 0
    const j = Math.min(H - .001, Math.max(0, (y - low) / (top - low) * H)), k = ((a / Math.PI / 2 * A) % A + A) % A, j0 = Math.floor(j), k0 = Math.floor(k), f = j - j0, g = k - k0, q = (J, K) => R[J][K % A];
    const r = (q(j0, k0) * (1 - g) + q(j0, k0 + 1) * g) * (1 - f) + (q(j0 + 1, k0) * (1 - g) + q(j0 + 1, k0 + 1) * g) * f + off;
    return new V(Math.sin(a) * r, y, cz - Math.cos(a) * r);
  };
  const spine = (q) => { const t = Math.min(1, Math.max(0, (q.y - low) / .16)); return [[id.Spine2, t], [id.Spine1, 1 - t]]; };
  const sheet = (a0, a1, y0, y1, off, color, nx, ny, thick = .012, arc = 0) => { // 몸을 감싸는 두꺼운 천
    C.setHex(color); const from = pos.length / 3, P = (i, j, o) => { const s = i / nx * 2 - 1, a = a0 + (a1 - a0) * i / nx, y = y0 + (y1 - arc * s * s - y0) * j / ny; return surf(a, y, o); };
    const cols = nx + 3, rows = ny + 3;
    for (let j = -1; j <= ny + 1; j++) for (let i = -1; i <= nx + 1; i++) {
      const ii = Math.min(nx, Math.max(0, i)), jj = Math.min(ny, Math.max(0, j)), edge = ii !== i || jj !== j, q = P(ii, jj, edge ? off - thick : off), e = .4, d1 = P(Math.min(nx, ii + e), jj, off).sub(P(Math.max(0, ii - e), jj, off)), d2 = P(ii, Math.min(ny, jj + e), off).sub(P(ii, Math.max(0, jj - e), off)), n = new V().crossVectors(d2, d1).normalize(); if (n.dot(new V(q.x, 0, q.z - cz)) < 0) n.negate();
      const rim = (i <= 0 ? -1 : i >= nx ? 1 : 0) * .8, rj = (j <= 0 ? -1 : j >= ny ? 1 : 0) * .8; n.addScaledVector(d1.normalize(), rim).addScaledVector(d2.normalize(), rj).normalize();
      vert(q, n, (a0 + (a1 - a0) * ii / nx) * .16, q.y, C, spine(q));
    }
    for (let j = 0; j < rows - 1; j++) for (let i = 0; i < cols - 1; i++) { const a = from + j * cols + i, b = a + 1, c = a + cols, d = c + 1; index.push(a, c, b, b, c, d); }
  };
  const on = (a, y, off, tilt = 0) => { const q = surf(a, y, off); return M(q.x, q.y, q.z, tilt, -a, 0); };

  // 방탄조끼: 앞판, 뒤판, 옆띠, 어깨끈, 가로로 박은 띠
  sheet(-.95, .95, low + .03, top - .035, .034, DARK, 18, 10, .03, .05); sheet(Math.PI - .95, Math.PI + .95, low + .03, top - .01, .034, DARK, 18, 10, .03, .05);
  for (const s of [-1, 1]) { sheet(s * 1.57 - .75, s * 1.57 + .75, low + .05, low + .16, .026, OLIVE, 10, 4, .02);
    const y1 = top - .06, path = [surf(s * .5, y1, .04), surf(s * .66, top - .012, .014), new V(s * .102, top + .05, cz + .01), new V(s * .1, top + .032, cz + .08), surf(Math.PI - s * .5, y1 + .02, .04)], curve = new THREE.CatmullRomCurve3(path), n = 14, from = pos.length / 3; C.setHex(TAN);
    for (let i = 0; i <= n; i++) { const q = curve.getPoint(i / n), t = curve.getTangent(i / n), nn = new V(0, t.z, -t.y).normalize(); if (nn.y < 0 && i > 2 && i < n - 2) nn.negate(); const out = q.clone().sub(new V(q.x, top - .1, cz)); if (nn.dot(out) < 0) nn.negate(); for (const [x, o] of [[-.031, -.012], [-.028, .004], [.028, .004], [.031, -.012]]) vert(q.clone().add(new V(x, 0, 0)).addScaledVector(nn, o), nn.clone().add(new V(Math.sign(x) * (o < 0 ? 1 : .3), 0, 0)).normalize(), x, i * .03, C, spine(q)); }
    for (let i = 0; i < n; i++) for (let k = 0; k < 3; k++) { const a = from + i * 4 + k; index.push(a, a + 4, a + 1, a + 1, a + 4, a + 5); } }
  for (let y = low + .06; y < top - .1; y += .04) { sheet(-.82, .82, y, y + .025, .04, TAN, 16, 1, .005); if (y < low + .1) sheet(Math.PI - .82, Math.PI + .82, y, y + .025, .04, TAN, 16, 1, .005); }
  // 탄창 주머니 셋, 무전기, 응급 주머니
  for (const [i, a] of [-.4, 0, .4].entries()) { const y = low + .105; add(rbox(.078, .135, .042, .012), on(a, y, .062), i === 1 ? OLIVE : TAN, spine); add(rbox(.07, .05, .036, .008), on(a, y + .082, .06), BLACK, spine); add(rbox(.084, .045, .05, .01), on(a, y + .055, .062), OLIVE, spine); add(rbox(.02, .06, .006, .002, 2), on(a, y + .035, .09), DARK, spine); }
  add(rbox(.062, .12, .04, .01), on(-.78, top - .125, .055), DARK, 'Spine2'); add(rbox(.045, .05, .03, .008), on(-.78, top - .055, .055), BLACK, 'Spine2'); add(new THREE.CylinderGeometry(.004, .005, .16, 8), on(-.86, top + .02, .06), BLACK, 'Spine2');
  add(rbox(.1, .075, .035, .012), on(.62, top - .115, .056), OLIVE, 'Spine2'); add(rbox(.1, .12, .06, .02), on(-1.45, low + .1, .055), OLIVE, spine); add(rbox(.1, .12, .06, .02), on(1.45, low + .1, .055), TAN, spine);
  // 배낭
  const bz = surf(Math.PI, S2.y + .06, .03).z, by = S2.y + .06;
  add(rbox(.28, .35, .12, .045, 8), M(0, by, bz + .055), OLIVE, 'Spine2'); add(rbox(.22, .17, .05, .022, 6), M(0, by - .065, bz + .128), TAN, 'Spine2'); add(rbox(.285, .085, .13, .036, 6), M(0, by + .15, bz + .058), DARK, 'Spine2');
  for (const s of [-1, 1]) { add(rbox(.055, .18, .085, .024, 6), M(s * .15, by - .05, bz + .05), TAN, 'Spine2'); add(rbox(.022, .3, .008, .003, 3), M(s * .085, by + .02, bz + .117), BLACK, 'Spine2'); add(rbox(.032, .02, .01, .003, 2), M(s * .085, by + .06, bz + .124), BLACK, 'Spine2'); }
  for (const y of [-.13, -.07, -.01]) add(rbox(.18, .02, .005, .002, 3), M(0, by + y + .002, bz + .1545), DARK, 'Spine2');
  const roll = new THREE.CylinderGeometry(.042, .042, .3, 20, 1).rotateZ(Math.PI / 2); add(roll, M(0, by - .2, bz + .05), DARK, 'Spine2');

  // 헬멧: 머리와 머리카락의 크기를 재서 씌움. 밖으로 나온 머리카락은 안으로 밀어 넣음
  const hp = at('Head'), box = new THREE.Box3(), ear = hp.y + .058;
  for (const m of meshes) { const P = m.geometry.attributes.position; for (let i = 0; i < P.count; i++) { p.fromBufferAttribute(P, i); if (p.y > ear + .035) box.expandByPoint(p); } }
  const hc = new V(0, ear + .02, (box.min.z + box.max.z) / 2 + .004), rx = Math.max(.096, Math.min(.106, (box.max.x - box.min.x) / 2 + .003)), ry = Math.min(.15, box.max.y - hc.y + .004), rz = Math.min(.128, (box.max.z - box.min.z) / 2 + .006);
  const brim = (a) => -.012 - .05 * Math.max(0, -Math.cos(a)) ** .7 - .045 * Math.abs(Math.sin(a)) ** 3 + .034 * Math.max(0, Math.cos(a)); // 앞은 높고 옆과 뒤는 낮게
  for (const m of meshes) { const P = m.geometry.attributes.position; for (let i = 0; i < P.count; i++) { p.fromBufferAttribute(P, i).sub(hc); const a = Math.atan2(p.x, -p.z); if (p.y < brim(a) - .004) continue; const k = Math.hypot(p.x / (rx - .004), p.y / (ry - .004), p.z / (rz - .004)); if (k > 1) { p.divideScalar(k).add(hc); P.setXYZ(i, p.x, p.y, p.z); } } }
  const shellFrom = pos.length / 3;
  { const n = 40, m = 14, from = pos.length / 3, ex = .012; C.setHex(SHELL);
    for (let j = 0; j <= m + 1; j++) for (let i = 0; i <= n; i++) { const a = i / n * Math.PI * 2, inner = j > m, t = Math.min(j, m) / m, b = brim(a), e = inner ? 0 : ex, y = b + (ry + ex - b) * Math.cos(t * Math.PI / 2), r = Math.sqrt(Math.max(0, 1 - Math.max(0, y / (ry + ex)) ** 2)), q = new V(Math.sin(a) * (rx + e) * r, y, -Math.cos(a) * (rz + e) * r), nn = new V(q.x / rx ** 2, Math.max(0, q.y) / ry ** 2, q.z / rz ** 2).normalize(); if (inner) nn.set(0, -1, 0); vert(q.add(hc), nn, a * .1, y, C, [[id.Head, 1]]); }
    for (let j = 0; j <= m; j++) for (let i = 0; i < n; i++) { const a = from + j * (n + 1) + i, b = a + 1, c = a + n + 1, d = c + 1; index.push(a, c, b, b, c, d); } }
  const camo = [shellFrom, pos.length / 3]; // 헬멧 덮개는 군복과 같은 무늬
  for (const [lo, hi, out, hex] of [[-.001, .007, .0155, 0x3b3a2c], [.022, .043, .0165, 0x35352a]]) { // 덮개 끝단과 고무 띠
    const n = 48, rows = [[lo, .008], [lo, out - .001], [lo + .002, out], [hi - .002, out], [hi, out - .001], [hi, .008]], from = pos.length / 3; C.setHex(hex);
    rows.forEach(([dy, e], j) => { for (let i = 0; i <= n; i++) { const a = i / n * Math.PI * 2, y = brim(a) + dy, r = Math.sqrt(Math.max(0, 1 - Math.max(0, y / (ry + e)) ** 2)), q = new V(Math.sin(a) * (rx + e) * r, y, -Math.cos(a) * (rz + e) * r), nn = new V(q.x / rx ** 2, 0, q.z / rz ** 2).normalize(); nn.y = j < 2 ? -.8 : j > 3 ? .8 : 0; vert(q.add(hc), nn.normalize(), a * .1, y, C, [[id.Head, 1]]); } });
    for (let j = 0; j < rows.length - 1; j++) for (let i = 0; i < n; i++) { const a = from + j * (n + 1) + i, b = a + 1, c = a + n + 1, d = c + 1; index.push(a, c, b, b, c, d); }
  }
  const hm = (x, y, z, ...r) => M(hc.x + x, hc.y + y, hc.z + z, ...r);
  add(rbox(.042, .046, .016, .005, 3), hm(0, .075, -rz - .012, .35), BLACK, 'Head'); add(rbox(.024, .024, .02, .004, 3), hm(0, .08, -rz - .02, .35), DARK, 'Head');
  for (const s of [-1, 1]) { add(rbox(.01, .02, .085, .004, 3), hm(s * (rx + .008), .012, .008), BLACK, 'Head'); add(rbox(.03, .078, .062, .014, 6), hm(s * (rx - .008), -.052, .012), DARK, 'Head'); add(rbox(.012, .055, .042, .006, 4), hm(s * (rx + .01), -.052, .012), BLACK, 'Head');
    // 턱끈
    const c = new THREE.CatmullRomCurve3([hc.clone().add(new V(s * (rx - .01), -.06, -.03)), hp.clone().add(new V(s * .066, -.035, -.065)), hp.clone().add(new V(0, -.066, -.098))]); add(new THREE.TubeGeometry(c, 14, .0045, 6), new THREE.Matrix4(), BLACK, 'Head'); }

  // 무릎 보호대, 허벅지 권총집, 허리띠
  for (const s of ['L', 'R']) { const k = at(s + '_Calf'); add(rbox(.105, .15, .05, .024, 7), M(k.x, k.y - .012, k.z - .058, .05), DARK, () => [[id[s + '_Calf'], .5], [id[s + '_Thigh'], .5]]); add(rbox(.08, .085, .02, .009, 5), M(k.x, k.y, k.z - .086, .05), BLACK, () => [[id[s + '_Calf'], .5], [id[s + '_Thigh'], .5]]);
    for (const y of [-.035, -.07]) add(new THREE.TorusGeometry(.066, .007, 6, 28).rotateX(Math.PI / 2), M(k.x, k.y + y - .012, k.z + .002, 0, 0, 0, new V(.95, 1.8, 1.05)), BLACK, s + '_Calf'); }
  const th = at('R_Thigh'); add(rbox(.04, .17, .095, .014, 5), M(th.x + .098, th.y - .13, th.z, 0, 0, -.03), BLACK, 'R_Thigh'); add(rbox(.03, .07, .034, .008, 4), M(th.x + .104, th.y - .035, th.z + .03, .35), BLACK, 'R_Thigh');
  for (const s of [-1, 1]) add(rbox(.09, .105, .05, .016, 5), M(s * .1, low - .075, surf(0, low, .02).z + .02, 0, -s * .5), s < 0 ? TAN : OLIVE, 'Spine1');
  sheet(-Math.PI, Math.PI, low - .075, low - .03, .022, BLACK, 48, 2, .012);

  { const hand = new Float32Array(BP.count), hs = new Set(bones.map((b, i) => (/Hand|Finger/.test(b.name) ? i : -1))); for (let i = 0; i < BP.count; i++) for (let k = 0; k < 4; k++) if (hs.has(SI.getComponent(i, k))) hand[i] += SW.getComponent(i, k); body.setAttribute('aHand', new THREE.BufferAttribute(hand, 1));
    // 장갑 위의 자리: x 손가락 번호(0 검지 ~ 3 새끼, -1.6 엄지)와 옆으로 비낀 정도, y 손목 -1 · 손가락 뿌리 0 · 마디 1, 2 · 끝 3, z 손등 1 · 손바닥 -1
    const glove = new Float32Array(BP.count * 3).fill(-9), v = new V(), names = bones.map((b) => b.name);
    for (const s of ['L', 'R']) {
      const F = [1, 2, 3, 4, 0].map((n) => [at(s + '_Finger' + n), at(s + '_Finger' + n + '1'), at(s + '_Finger' + n + '2')]), H = at(s + '_Hand');
      for (const f of F) f.push(f[2].clone().addScaledVector(f[2].clone().sub(f[1]).normalize(), .03));
      const mid = F[1][0].clone().add(F[2][0]).multiplyScalar(.5), ax = mid.clone().sub(H), long = ax.length(); ax.normalize();
      const across = F[3][0].clone().sub(F[0][0]), wide = across.length() / 3; across.addScaledVector(ax, -across.dot(ax)).normalize();
      const back = new V().crossVectors(across, ax).normalize(); if (F[1][2].clone().sub(F[1][0]).dot(back) > 0) back.negate(); // 손가락은 손바닥 쪽으로 굽음
      for (let i = 0; i < BP.count; i++) {
        let best = 0, w = 0; for (let k = 0; k < 4; k++) if (SW.getComponent(i, k) > w) { w = SW.getComponent(i, k); best = SI.getComponent(i, k); }
        const m = names[best].match(new RegExp(s + '_(Hand|Forearm|Finger(\\d))')); if (!m) continue; v.fromBufferAttribute(BP, i);
        if (m[2] === undefined) { const o = v.clone().sub(H), a = o.dot(ax) / long - 1, q = v.clone().sub(mid); glove.set([1.5 + q.dot(across) / wide, a, Math.max(-1, Math.min(1, q.dot(back) / .022))], i * 3); continue; }
        const n = +m[2] || 5, f = F[n - 1]; let near = 9, y = 0, off = null, dir = null;
        for (let k = 0; k < 3; k++) { const d = f[k + 1].clone().sub(f[k]), l = d.length(); d.divideScalar(l); const t = v.clone().sub(f[k]).dot(d) / l, c = Math.max(k ? 0 : -.6, Math.min(1.2, t)), e = v.clone().sub(f[k]).addScaledVector(d, -c * l), g = e.length(); if (g < near) { near = g; y = k + c; off = e; dir = d; } }
        const up = n === 5 ? new V().crossVectors(dir, new V().crossVectors(back.clone().addScaledVector(across, -.9), dir)).normalize() : back.clone().addScaledVector(dir, -back.dot(dir)).normalize(), side = new V().crossVectors(dir, up), len = off.length() || 1;
        let x = off.dot(side) / len; if (n < 5 && side.dot(across) < 0) x = -x;
        glove.set([(n === 5 ? -1.6 : n - 1) + x * .45, y, off.dot(up) / len], i * 3);
      }
    }
    body.setAttribute('aGlove', new THREE.BufferAttribute(glove, 3)); }
  const g = new THREE.BufferGeometry(), F = THREE.Float32BufferAttribute;
  g.setAttribute('position', new F(pos, 3)); g.setAttribute('normal', new F(nor, 3)); g.setAttribute('uv', new F(uv, 2)); g.setAttribute('color', new F(col, 3)); g.setAttribute('skinIndex', new THREE.Uint8BufferAttribute(si, 4)); g.setAttribute('skinWeight', new F(sw, 4)); g.setIndex(index);
  { const a = new Float32Array(pos.length / 3); a.fill(1, ...camo); g.setAttribute('aCamo', new THREE.BufferAttribute(a, 1)); }
  g.userData = { neck: at('Neck').y, hand: Math.abs(at('L_Hand').x), brimY: hc.y };
  console.log('gear tris', index.length / 3);
  return g;
};
// 천의 짜임 그림
window.gearWeave = (THREE) => {
  const n = 128, h = new Float32Array(n * n), d = new Uint8Array(n * n * 4); for (let y = 0; y < n; y++) for (let x = 0; x < n; x++) { const a = (x >> 2) + (y >> 2) & 1; h[y * n + x] = (a ? Math.sin((x & 3) / 4 * Math.PI) : Math.sin((y & 3) / 4 * Math.PI)) + Math.random() * .35; }
  const q = (x, y) => h[((y + n) % n) * n + (x + n) % n]; for (let y = 0; y < n; y++) for (let x = 0; x < n; x++) { const dx = q(x - 1, y) - q(x + 1, y), dy = q(x, y - 1) - q(x, y + 1), l = Math.hypot(dx, dy, 2.2), i = (y * n + x) * 4; d[i] = (dx / l * .5 + .5) * 255; d[i + 1] = (dy / l * .5 + .5) * 255; d[i + 2] = (2.2 / l * .5 + .5) * 255; d[i + 3] = 255; }
  const t = new THREE.DataTexture(d, n, n); t.wrapS = t.wrapT = THREE.RepeatWrapping; t.magFilter = THREE.LinearFilter; t.minFilter = THREE.LinearMipmapLinearFilter; t.generateMipmaps = true; t.anisotropy = 8; t.needsUpdate = true; return t;
};
// 살갗(빛이 살짝 스며드는 느낌), 장갑, 천의 결과 주름, 흙먼지
window.realPerson = (THREE, m, i, weave) => {
  m.onBeforeCompile = (s) => {
    s.uniforms.weave = { value: weave }; s.uniforms.info = { value: new THREE.Vector2(i.neck, i.hand) };
    s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nvarying vec3 vRest, vGlove; varying float vHand; attribute float aHand; attribute vec3 aGlove;').replace('#include <begin_vertex>', '#include <begin_vertex>\nvRest = position; vHand = aHand; vGlove = aGlove;');
    s.fragmentShader = s.fragmentShader.replace('#include <common>', `#include <common>
      varying vec3 vRest, vGlove; varying float vHand; uniform sampler2D weave; uniform vec2 info; float skinK, clothK, gloveK, bumpK, gloveRough = 0.8, padK = 0.0;
      float h3(vec3 p) { return fract(sin(dot(p, vec3(12.99, 78.23, 37.72))) * 43758.55); }
      float n3(vec3 p) { vec3 i = floor(p), f = fract(p); f = f * f * (3.0 - 2.0 * f); return mix(mix(mix(h3(i), h3(i + vec3(1,0,0)), f.x), mix(h3(i + vec3(0,1,0)), h3(i + vec3(1,1,0)), f.x), f.y), mix(mix(h3(i + vec3(0,0,1)), h3(i + vec3(1,0,1)), f.x), mix(h3(i + vec3(0,1,1)), h3(i + vec3(1,1,1)), f.x), f.y), f.z); }
      float band(float a, float b, float e, float x) { return smoothstep(a, a + e, x) * (1.0 - smoothstep(b - e, b, x)); }
      // 전투 장갑: 천 바탕, 손바닥 가죽, 손등 보호대와 손가락 덧댐, 바느질, 손목 조임띠. 돌려주는 것은 색, 높이는 bumpK
      vec3 gloveLook(float fine, float n) {
        float y = vGlove.y, z = vGlove.z, id = floor(vGlove.x + 0.5), side = abs(vGlove.x - id) * 2.2; bool thumb = vGlove.x < -1.0;
        if (thumb) side = abs(vGlove.x + 1.6) * 2.2;
        float per = length(fwidth(vRest)) + 1e-6, ok = (1.0 - smoothstep(45.0, 90.0, fwidth(vGlove.y) / per)) * (1.0 - smoothstep(90.0, 160.0, fwidth(vGlove.x) / per)); // 엄지와 손바닥이 만나는 곳처럼 자리가 갑자기 바뀌는 데서는 무늬를 뺌
        vec3 cloth = vec3(0.088, 0.083, 0.064) * (0.72 + fine * 0.35 + n * 0.45), hide = vec3(0.05, 0.037, 0.026) * (0.75 + n * 0.6), hard = vec3(0.021, 0.021, 0.022) * (0.9 + fine * 0.25), thread = vec3(0.17, 0.155, 0.115);
        float palm = 1.0 - smoothstep(-0.34, -0.26, z); if (y > 2.25) palm = max(palm, smoothstep(2.3, 2.36, y)); // 손바닥과 손끝은 가죽
        vec3 c = mix(cloth, hide, palm); float h = palm * 0.0005, r = mix(0.92, 0.56, palm);
        // 손가락 마디 덧댐과 마디 주름
        float f = smoothstep(0.0, 0.12, y), up = smoothstep(0.42, 0.56, z), pad = f * up * max(band(0.24, 0.86, 0.09, y), band(1.2, 1.84, 0.1, y));
        float rib = f * max(band(0.86, 1.2, 0.05, y), band(1.84, 2.2, 0.05, y)); h -= rib * 0.0005 * (0.5 + 0.5 * cos(y * 62.0)); c *= 1.0 - rib * 0.28 * (0.5 + 0.5 * cos(y * 62.0));
        // 손등 보호대: 너클마다 볼록한 덩어리와 그 뒤의 판
        float k = band(-0.3, 0.14, 0.07, y) * smoothstep(0.3, 0.5, z) * step(-0.5, vGlove.x) * (1.0 - smoothstep(3.36, 3.46, vGlove.x)) * (1.0 - smoothstep(0.62, 0.86, side) * 0.9);
        float plate = band(-0.78, -0.36, 0.05, y) * smoothstep(0.3, 0.42, z) * band(0.15, 2.85, 0.12, vGlove.x), slots = band(-0.7, -0.44, 0.04, y) * smoothstep(0.55, 0.8, cos(vGlove.x * 7.0 + 0.7));
        padK = max(max(pad, k), plate); c = mix(c, hard, padK); r = mix(r, 0.44, padK); h += pad * 0.0011 + k * 0.0026 + plate * (0.0013 - slots * 0.0009); c *= 1.0 - plate * slots * 0.55;
        // 가죽이 끝나는 줄의 바느질
        float seam = smoothstep(0.075, 0.045, abs(z + 0.2)) * smoothstep(0.1, 0.3, y - (thumb ? 0.15 : 0.0)) * (1.0 - band(-1.22, -0.55, 0.04, vGlove.x)) * ok * (1.0 - smoothstep(2.2, 2.3, y)), dash = smoothstep(-0.2, 0.15, sin(y * (y > 0.0 ? 60.0 : 118.0))); c = mix(c, thread, seam * dash * 0.6); h += seam * (dash * 0.0005 - 0.0002);
        float edge = smoothstep(0.03, 0.0, abs(z + 0.3)) * step(-0.9, y) * ok; c *= 1.0 - edge * 0.4;
        // 손바닥 가죽의 결과 주름, 두 줄로 박은 덧댐 가죽
        float inner = palm * (1.0 - f) * ok, crease = n3(vec3(vGlove.x * 2.4, y * 7.0, z * 1.5)) * 0.65 + n3(vec3(vGlove.x * 5.0, y * 19.0, z * 3.0)) * 0.35, grain = n3(vRest * 620.0);
        h += inner * (crease * 0.0022 + grain * 0.00022); c *= 1.0 - inner * (0.42 * smoothstep(0.52, 0.3, crease) - 0.22 * smoothstep(0.55, 0.75, crease)); r -= inner * 0.1 * smoothstep(0.5, 0.75, crease);
        float row = y + 0.52 + 0.05 * sin(vGlove.x * 1.7), sew = max(smoothstep(0.016, 0.007, abs(row)), smoothstep(0.016, 0.007, abs(row - 0.055))) * inner * smoothstep(0.35, 0.6, vGlove.x), gap = smoothstep(-0.1, 0.2, sin(vGlove.x * 26.0));
        c = mix(c, thread, sew * gap * 0.6); h += sew * (gap * 0.0004 - 0.0004); c *= 1.0 - inner * smoothstep(0.35, 0.6, vGlove.x) * 0.35 * smoothstep(0.02, 0.0, abs(row - 0.028));
        // 손목 조임띠
        float strap = band(-1.24, -0.9, 0.025, y); c = mix(c, vec3(0.03, 0.03, 0.028) * (0.8 + 0.5 * fine), strap); h += strap * 0.0014; r = mix(r, 0.86, strap);
        float tabX = band(-1.7, 1.1, 0.04, vGlove.x), tab = strap * tabX * band(-1.2, -0.94, 0.02, y), hem = tab * (1.0 - band(-1.6, 1.0, 0.03, vGlove.x) * band(-1.175, -0.965, 0.012, y)); // 띠 끝의 벨크로 조각
        c = mix(c, vec3(0.1, 0.09, 0.062) * (0.75 + fine * 0.4), tab); c = mix(c, thread, hem * 0.35); h += tab * 0.0011;
        float grit = smoothstep(0.52, 0.8, n) * (1.0 - padK * 0.5); c = mix(c, vec3(0.115, 0.092, 0.06), grit * 0.3); // 쓰던 흙먼지
        bumpK += h * gloveK * ok; gloveRough = r; return c;
      }`)
      .replace('#include <map_fragment>', `#include <map_fragment>
      { vec3 c = diffuseColor.rgb; float l = dot(c, vec3(0.3, 0.6, 0.1)), warm = smoothstep(1.15, 1.45, c.r / max(c.b, 0.001));
        float head = smoothstep(info.x - 0.08, info.x - 0.05, vRest.y) * max(warm, smoothstep(info.x + 0.02, info.x + 0.04, vRest.y)); gloveK = max(smoothstep(0.45, 0.55, vHand), step(info.y - 0.1, abs(vRest.x)) * step(0.6, vRest.y)) * smoothstep(1.12, 1.2, c.r / max(c.b, 0.001)); // 소매 밖으로 나온 손목까지 장갑
        skinK = max(head * warm * smoothstep(0.02, 0.06, l), 0.0) * (1.0 - gloveK); clothK = (1.0 - max(head, gloveK));
        float n = n3(vRest * 9.0) * 0.6 + n3(vRest * 27.0) * 0.4, fine = n3(vRest * 160.0);
        float boot = 1.0 - smoothstep(0.2, 0.22, vRest.y);
        vec3 cloth = pow(c, vec3(1.18)) * mix(vec3(0.86, 0.78, 0.56), vec3(0.27, 0.225, 0.175), boot) * 0.8;                       // 색을 가라앉힘
        float dirt = smoothstep(0.45, 0.75, n) * 0.45 + (1.0 - smoothstep(0.0, 0.5, vRest.y)) * 0.35; cloth = mix(cloth, vec3(0.13, 0.1, 0.065) * (0.6 + n * 0.6), dirt * 0.6);
        c = mix(c, cloth * (0.92 + fine * 0.16), clothK);
        c = mix(c, c * vec3(0.72, 0.65, 0.61) * (0.95 + fine * 0.07), skinK);
        diffuseColor.rgb = c;
        float big = dot(textureLod(map, vMapUv, 3.0).rgb, vec3(0.33)), small = dot(texture2D(map, vMapUv).rgb, vec3(0.33));
        bumpK = clothK * big * 0.028 * clamp(vViewPosition.z * 0.8, 0.25, 1.0) + skinK * (small * 0.006 + fine * 0.0004);
        if (gloveK > 0.0) diffuseColor.rgb = mix(diffuseColor.rgb, gloveLook(fine, n), gloveK); }`)
      .replace('#include <roughnessmap_fragment>', '#include <roughnessmap_fragment>\nroughnessFactor = mix(mix(0.88, 0.5, skinK), gloveRough, gloveK);')
      .replace('#include <normal_fragment_maps>', `#include <normal_fragment_maps>
      { vec3 px = dFdx(-vViewPosition), py = dFdy(-vViewPosition), r1 = cross(py, normal), r2 = cross(normal, px); float det = dot(px, r1) * faceDirection, near = 1.0 - smoothstep(2.0, 9.0, vViewPosition.z);
        vec3 w = texture2D(weave, vMapUv * 26.0).xyz * 2.0 - 1.0; vec2 dh = vec2(dFdx(bumpK), dFdy(bumpK));
        vec3 t = abs(det) * normal - sign(det) * (dh.x * r1 + dh.y * r2); normal = normalize(normalize(t) + (w.x * normalize(px) + w.y * normalize(py)) * 0.32 * near * max(clothK, gloveK * (1.0 - padK))); }`)
      .replace('#include <lights_fragment_end>', `#include <lights_fragment_end>
      #if NUM_DIR_LIGHTS > 0
      { float d = dot(normal, directionalLights[0].direction), wrap = max(0.0, (d + 0.45) / 1.45) - max(0.0, d); reflectedLight.directDiffuse += skinK * wrap * directionalLights[0].color * diffuseColor.rgb * vec3(0.2, 0.06, 0.035); }
      #endif`);
  };
  m.customProgramCacheKey = () => 'person'; return m;
};

// 장비: 천 주름과 때, 낡은 자리
window.realGear = (THREE, m) => {
  m.onBeforeCompile = (s) => {
    s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nvarying vec3 vRest; varying float vCamo; attribute float aCamo;').replace('#include <begin_vertex>', '#include <begin_vertex>\nvRest = position; vCamo = aCamo;');
    s.fragmentShader = s.fragmentShader.replace('#include <common>', `#include <common>
      varying vec3 vRest; varying float vCamo; float gearH;
      float h3(vec3 p) { return fract(sin(dot(p, vec3(12.99, 78.23, 37.72))) * 43758.55); }
      float n3(vec3 p) { vec3 i = floor(p), f = fract(p); f = f * f * (3.0 - 2.0 * f); return mix(mix(mix(h3(i), h3(i + vec3(1,0,0)), f.x), mix(h3(i + vec3(0,1,0)), h3(i + vec3(1,1,0)), f.x), f.y), mix(mix(h3(i + vec3(0,0,1)), h3(i + vec3(1,0,1)), f.x), mix(h3(i + vec3(0,1,1)), h3(i + vec3(1,1,1)), f.x), f.y), f.z); }`)
      .replace('#include <color_fragment>', `#include <color_fragment>
      if (vCamo > 0.5) { // 군복과 같은 네모난 얼룩무늬
        vec3 p = floor(vRest * 260.0) / 260.0; float a = n3(p * 34.0 + 3.0) * 0.6 + n3(p * 85.0) * 0.4, b = n3(p * 27.0 + 19.0) * 0.55 + n3(p * 96.0 + 7.0) * 0.45;
        diffuseColor.rgb = mix(mix(vec3(0.2, 0.185, 0.125), vec3(0.108, 0.115, 0.078), step(0.5, a)), vec3(0.062, 0.066, 0.046), step(0.6, b)); if (a < 0.36) diffuseColor.rgb = vec3(0.29, 0.26, 0.185); diffuseColor.rgb *= 1.35; }
      { float n = n3(vRest * 14.0) * 0.6 + n3(vRest * 43.0) * 0.4, f = n3(vRest * 210.0), w = n3(vRest * vec3(26.0, 46.0, 26.0) + n * 2.0);
        diffuseColor.rgb = mix(diffuseColor.rgb, vec3(0.12, 0.095, 0.065), smoothstep(0.45, 0.8, n) * 0.4) * (0.66 + n * 0.34 + f * 0.14); gearH = w * 0.0045 + n * 0.004; }`)
      .replace('#include <normal_fragment_maps>', `#include <normal_fragment_maps>
      { vec3 px = dFdx(-vViewPosition), py = dFdy(-vViewPosition), r1 = cross(py, normal), r2 = cross(normal, px); float det = dot(px, r1) * faceDirection; vec2 dh = vec2(dFdx(gearH), dFdy(gearH)); normal = normalize(abs(det) * normal - sign(det) * (dh.x * r1 + dh.y * r2)); }`);
  };
  m.customProgramCacheKey = () => 'gear'; return m;
};
