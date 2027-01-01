// 도시의 자동차. 세단, SUV, 승합차를 모두 직접 계산해서 만듦 (실제 회사의 차나 상표를 따라 하지 않음)
// 앞이 -z, 바퀴가 닿는 바닥이 y 0. 몸통은 위에서 본 둥근 테두리를 따라 세운 면이고, 유리와 등은 그 면에 붙인 얇은 조각
window.createCars = (THREE, { lobbyKit, canvas, picture, FONT, flat, soften }) => {
  const mix = (a, b, t) => a + (b - a) * t, clamp = (v, a, b) => Math.min(b, Math.max(a, v)), ease = (t) => t * t * (3 - 2 * t);
  const curve = (pts, x) => { if (x <= pts[0][0]) return pts[0][1]; for (let i = 1; i < pts.length; i++) if (x <= pts[i][0]) { const [a, p] = pts[i - 1], [b, q] = pts[i]; return mix(p, q, ease((x - a) / (b - a))); } return pts.at(-1)[1]; };
  // front: 앞바퀴 자리, rear: 뒷바퀴 자리, belt: 창문 밑 높이, cab: [앞유리 밑, 지붕 앞, 지붕 뒤, 뒷유리 밑], roof: 지붕 높이, win: 옆 창문 [기둥에서 앞, 가운데 기둥, 뒤]
  const KINDS = {
    sedan: { L: 2.27, W: 0.92, sill: 0.25, wheel: 0.33, front: -1.4, rear: 1.36, belt: [[-2.3, 0.7], [-2.1, 0.77], [-1.05, 0.93], [0.4, 0.95], [1.6, 0.99], [2.3, 0.96]], cab: [-1.12, -0.28, 0.72, 1.62], roof: 1.45, in: 0.66, split: [0.24, 1.06] },
    suv: { L: 2.25, W: 0.95, sill: 0.33, wheel: 0.37, front: -1.36, rear: 1.36, belt: [[-2.3, 0.88], [-2.1, 0.95], [-1.1, 1.06], [0.4, 1.06], [2.3, 1.12]], cab: [-1.12, -0.42, 1.62, 2.03], roof: 1.72, in: 0.7, split: [0.2, 1.08, 1.7], rails: true },
    van: { L: 2.34, W: 0.95, sill: 0.28, wheel: 0.34, front: -1.5, rear: 1.4, belt: [[-2.4, 0.8], [-2.15, 0.9], [-1.5, 1.04], [2.3, 1.05]], cab: [-1.72, -0.82, 1.98, 2.14], roof: 1.93, in: 0.79, split: [-0.12, 1.02, 1.92] },
  };
  const plateArt = (() => { // 번호판과 택시 표시등
    const [c, g] = canvas(512, 256); g.fillStyle = '#eef0ee'; g.fillRect(0, 0, 512, 128); g.strokeStyle = '#1b1d20'; g.lineWidth = 5; g.strokeRect(6, 6, 500, 116); g.fillStyle = '#14161a'; g.textAlign = 'center'; g.font = `bold 92px ${FONT}`; g.fillText('준2 2026', 256, 98);
    g.fillStyle = '#fff3cf'; g.fillRect(0, 128, 512, 128); g.fillStyle = '#1c2a52'; g.font = `900 104px ${FONT}`; g.fillText('택시', 256, 230); return picture(c);
  })();
  const mats = {
    paint: new THREE.MeshPhysicalMaterial({ color: 0xffffff, roughness: 0.38, metalness: 0.3, clearcoat: 1, clearcoatRoughness: 0.06 }), glass: flat(0x0c1216, { roughness: 0.05, metalness: 0.55 }), dark: flat(0x0e0f11, { roughness: 0.62 }), rubber: flat(0x141416, { roughness: 0.88 }),
    hub: flat(0xb4b9be, { metalness: 0.85, roughness: 0.3 }), lens: flat(0xd3dbe0, { roughness: 0.12, metalness: 0.35 }), tail: flat(0x6e0f0d, { roughness: 0.18 }), front: lobbyKit.light(0xfff2dc, 7), rear: lobbyKit.light(0xff0a04, 1.1), plate: new THREE.MeshStandardMaterial({ map: plateArt, roughness: 0.5 }),
    lamp: new THREE.MeshStandardMaterial({ map: plateArt, emissive: 0xffffff, emissiveMap: plateArt, emissiveIntensity: 0.3, roughness: 0.6 }),
    under: (() => { const [c, g] = canvas(128, 256); g.filter = 'blur(13px)'; g.fillStyle = 'rgba(0,0,0,.95)'; g.fillRect(26, 28, 76, 200); return new THREE.MeshBasicMaterial({ map: picture(c), transparent: true, opacity: 0.72, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -3 }); })(), // 차 밑의 그늘
    beam: (() => { const [c, g] = canvas(128, 256), d = g.createImageData(128, 256); for (let y = 0; y < 256; y++) for (let x = 0; x < 128; x++) { const v = 1 - y / 255, side = (cx) => Math.exp(-(((x / 127 - cx) / (0.1 + v * 0.17)) ** 2)), i = (y * 128 + x) * 4, k = (side(0.32) + side(0.68)) * Math.min(1, v * 7) * (1 - v) ** 1.6; d.data.set([255, 236, 200, 255 * Math.min(1, k * 0.75)], i); } g.putImageData(d, 0, 0); return new THREE.MeshBasicMaterial({ map: picture(c), transparent: true, opacity: 0.42, blending: THREE.AdditiveBlending, depthWrite: false }); })(),
  };

  function parts(name) {
    const k = KINDS[name], { L, W } = k, N = 7, R = k.wheel + 0.065, piles = {}, belt = (z) => curve(k.belt, z);
    const into = (m) => piles[m] ??= { p: [], uv: [] };
    const tri = (m, a, b, c, ua = [0, 0], ub = [0, 0], uc = [0, 0]) => { const o = into(m); o.p.push(...a, ...b, ...c); o.uv.push(...ua, ...ub, ...uc); };
    // f(u, v) 로 된 면. 바깥에서 볼 때 u는 오른쪽, v는 위쪽
    const grid = (m, f, nu, nv, uv) => { for (let i = 0; i < nu; i++) for (let j = 0; j < nv; j++) { const u0 = i / nu, u1 = (i + 1) / nu, v0 = j / nv, v1 = (j + 1) / nv, a = f(u0, v0), b = f(u1, v0), c = f(u1, v1), d = f(u0, v1), t = uv || ((u, v) => [u, v]); tri(m, a, b, c, t(u0, v0), t(u1, v0), t(u1, v1)); tri(m, a, c, d, t(u0, v0), t(u1, v1), t(u0, v1)); } };
    const both = (m, f, nu, nv) => { grid(m, f, nu, nv); grid(m, (u, v) => { const p = f(1 - u, v); return [-p[0], p[1], p[2]]; }, nu, nv); }; // 왼쪽도 똑같이. f는 오른쪽(+x)
    // 위에서 본 테두리. x로 앞뒤 자리를, z로 옆 자리를 구함
    const outX = (z) => W * Math.pow(Math.max(0, 1 - Math.pow(Math.abs(z) / L, N)), 1 / N), outZ = (x) => L * Math.pow(Math.max(0, 1 - Math.pow(Math.min(1, Math.abs(x) / W), N * 0.55)), 1 / (N * 0.8));
    // 높이에 따라 배가 부르고, 문 가운데에 선이 하나 지나감
    const belly = (y, z) => { const t = (y - k.sill) / (belt(z) - k.sill); return 1 - 0.05 * (1 - t) ** 3 - 0.055 * Math.max(0, t - 0.62) ** 1.3 * 2.6 - 0.012 * Math.exp(-(((t - 0.56) / 0.07) ** 2)); };
    const nose = (y, e) => { const t = clamp((y - k.sill) / (belt(e * L) - k.sill), 0, 1); return e < 0 ? 1 - 0.022 * (1 - t) ** 2 - 0.05 * Math.max(0, t - 0.5) ** 1.5 * 2 + 0.008 * Math.exp(-(((t - 0.3) / 0.14) ** 2)) : 1 - 0.03 * (1 - t) ** 2 - 0.028 * Math.max(0, t - 0.75) * 4 + 0.012 * Math.exp(-(((t - 0.36) / 0.12) ** 2)); };
    // 테두리의 점들: 앞 가운데(x 0)에서 옆을 지나 뒤 가운데까지
    const line = []; { for (const x of [0, 0.2, 0.4, 0.55, 0.65, 0.72, 0.78, 0.84, 0.89]) line.push([x * W, -outZ(x * W)]); const zs = new Set(), z0 = outZ(0.93 * W); for (let i = 0; i <= 26; i++) zs.add(mix(-z0, z0, i / 26)); let l = [...zs].filter((z) => Math.abs(z - k.front) > R + 0.03 && Math.abs(z - k.rear) > R + 0.03); for (const w of [k.front, k.rear]) for (let i = 0; i <= 12; i++) l.push(w - Math.cos(i / 12 * Math.PI) * R); l.sort((a, b) => a - b); for (const z of l) line.push([Math.min(W, Math.max(0.93 * W, outX(z))), z]); for (const x of [0.89, 0.84, 0.78, 0.72, 0.65, 0.55, 0.4, 0.2, 0]) line.push([x * W, outZ(x * W)]); }
    const low = (x, z) => { let y = k.sill; if (x > W * 0.8) for (const w of [k.front, k.rear]) if (Math.abs(z - w) <= R + 1e-4) y = Math.max(y, k.wheel + Math.sqrt(Math.max(0, R * R - (z - w) ** 2))); return y; };
    const body = (x, z, y, out = 0) => { const e = z < 0 ? -1 : 1, far = clamp((Math.abs(z) / L - 0.8) / 0.2, 0, 1); return [x * belly(y, z) + out * clamp((x / W - 0.6) / 0.35, 0, 1), y, z * mix(1, nose(y, e), far) + e * out * (x < W * 0.93 ? 1 : 0)]; };
    const rows = 9; { const f = (u, v) => { const [x, z] = line[Math.round(u * (line.length - 1))], a = low(x, z); return body(x, z, mix(a, belt(z), v)); }; // 오른쪽 옆은 앞에서 뒤로 갈 때 바깥에서 보면 왼쪽으로 감
      both('paint', (u, v) => f(1 - u, v), line.length - 1, rows); }
    // 후드와 트렁크: 테두리를 잇는 뚜껑. 가운데가 조금 솟고, 후드에는 주름 두 줄
    grid('paint', (u, v) => { const [x, z] = line[Math.round((1 - v) * (line.length - 1))], p = body(x, z, belt(z)), s = u * 2 - 1; return [p[0] * s, belt(z) + 0.055 * (1 - s * s) * clamp((L - Math.abs(z)) * 3, 0, 1) + (z < k.cab[0] ? 0.012 * Math.exp(-(((Math.abs(s) - 0.62) / 0.06) ** 2)) * clamp((L - 0.12 + z) * 4, 0, 1) : 0), p[2]]; }, 16, line.length - 1);
    // 바퀴 집의 두께와 몸 아래의 어두운 곳
    for (const w of [k.front, k.rear]) both('dark', (u, v) => { const a = (1 - u) * Math.PI, z = w - Math.cos(a) * R, y = k.wheel + Math.sin(a) * R, x = body(W, z, Math.max(k.sill, y))[0]; return [x - v * 0.4, Math.max(k.sill - 0.02, y), z]; }, 14, 1);
    const slab = (m, x, y, z, w, h, d) => { const g = new THREE.BoxGeometry(w, h, d).toNonIndexed(), P = g.attributes.position, U = g.attributes.uv, o = into(m); for (let i = 0; i < P.count; i++) { o.p.push(P.getX(i) + x, P.getY(i) + y, P.getZ(i) + z); o.uv.push(U.getX(i), U.getY(i)); } };
    slab('dark', 0, 0.44, 0, (W - 0.27) * 2, 0.4, L * 1.7); slab('dark', 0, k.sill + 0.02, (k.front + k.rear) / 2, W * 1.84, 0.1, k.rear - k.front - R * 2 - 0.02);

    // ----- 지붕과 창문 -----
    const [c0, c1, c2, c3] = k.cab, top = (z) => z < c1 ? mix(belt(c0) - 0.02, k.roof - 0.02, Math.pow((z - c0) / (c1 - c0), 0.92)) : z > c2 ? mix(k.roof - 0.03, belt(c3) - 0.02, Math.pow((z - c2) / (c3 - c2), name === 'sedan' ? 1.25 : 1.5)) : k.roof - 0.03 + 0.03 * Math.sin((z - c1) / (c2 - c1) * Math.PI) - 0.01;
    const wide = (y, z) => { const b = body(outX(z), z, belt(z))[0] - 0.035, t = clamp((y - belt(z)) / (k.roof - belt(z)), 0, 1); return mix(b, k.in, Math.pow(t, 1.25)); };
    const bow = (z, s) => (z < c1 ? -0.1 * clamp((c1 - z) / (c1 - c0) * 1.5, 0, 1) : z > c2 ? (name === 'sedan' ? 0.08 : 0.04) * clamp((z - c2) / (c3 - c2) * 1.5, 0, 1) : 0) * (1 - s * s);
    const roofAt = (z, s, out = 0) => { const y = top(z), x = wide(y, z), q = Math.abs(s), d = 0.05 * (1 - q * q); const e = z < c1 ? (c1 - z) / (c1 - c0) : z > c2 ? -(z - c2) / (c3 - c2) : 0; return [x * s, y + d - (q > 0.9 ? (q - 0.9) ** 2 * 3 : 0) + out, z + bow(z, s) - Math.sign(e) * out * 0.8]; };
    const sideAt = (z, y, out = 0) => [wide(y, z) + out, y, z];
    const zs = []; for (let i = 0; i <= 8; i++) zs.push(mix(c0, c1, i / 8)); for (let i = 1; i <= 8; i++) zs.push(mix(c1, c2, i / 8)); for (let i = 1; i <= 8; i++) zs.push(mix(c2, c3, i / 8)); const zi = (u) => zs[Math.round(u * 24)];
    grid('paint', (u, v) => roofAt(zi(1 - v), u * 2 - 1), 20, 24);
    both('paint', (u, v) => { const z = zi(1 - u), b = belt(z) - 0.03, h = roofAt(z, 1)[1]; return sideAt(z, mix(b, h, v)); }, 24, 6);
    const pane = (za, zb, wide0, out = 0.006, m = 'glass') => grid(m, (u, v) => { const z = mix(zb, za, v), s = (u * 2 - 1) * wide0; return roofAt(z, za < c1 ? s : s, out); }, 12, 8);
    pane(mix(c0, c1, 0.04), mix(c0, c1, 0.95), 0.9, 0.007); // 앞유리 (아래 → 위로 가는 방향은 아래에서 맞춤)
    // 뒷유리는 뒤에서 봄
    grid('glass', (u, v) => roofAt(mix(mix(c2, c3, 0.86), mix(c2, c3, 0.08), v), (1 - u * 2) * -0.86, 0.007), 12, 8);
    // 옆 창문: 앞기둥과 뒷기둥의 기울기를 따라감
    const y0 = (z) => belt(z) + 0.035, y1 = k.roof - 0.115, slant = (y, a, b, up) => { let p = a, q = b; for (let i = 0; i < 18; i++) { const m = (p + q) / 2; if ((top(m) < y) === up) p = m; else q = m; } return p; };
    const cuts = [null, ...k.split.map((z) => z)], end = (y) => slant(y + 0.05, c2 - 0.02, c3, false) - 0.1;
    for (let i = 0; i < cuts.length; i++) { const last = i === cuts.length - 1, a = (y) => i ? cuts[i] + 0.035 : slant(y + 0.05, c0, c1, true) + 0.1, b = (y) => last ? Math.max(cuts[i] + 0.06, end(y)) : Math.min(cuts[i + 1] - 0.035, end(y)); if (i && a(0) > end(y1) + 0.2) continue;
      both('glass', (u, v) => { const base = y0(0.4), y = mix(base, y1, v), z = mix(b(y), a(y), u); return sideAt(z, Math.max(y, y0(z)), 0.007); }, 6, 5); }
    both('dark', (u, v) => { const z = mix(end(y0(0.4)) + 0.04, slant(y0(0.4) + 0.02, c0, c1, true) + 0.05, u); return sideAt(z, y0(z) - 0.02 + v * 0.022, 0.012); }, 14, 1); // 창문 밑의 검은 고무
    for (const z of k.split.slice(0, name === 'sedan' ? 1 : 2)) both('dark', (u, v) => sideAt(z + 0.036 - u * 0.072, mix(y0(z), y1, v), 0.008), 1, 5);
    if (k.rails) for (const s of [-1, 1]) { slab('hub', s * (k.in - 0.04), k.roof + 0.055, 0.65, 0.035, 0.03, 1.9); for (const z of [-0.25, 0.65, 1.55]) slab('dark', s * (k.in - 0.04), k.roof + 0.025, z, 0.035, 0.05, 0.08); }

    // ----- 몸통에 붙은 것들 -----
    const skin = (z, y, out = 0.006) => { const p = body(outX(z), z, y); return [p[0] + out, y, p[2]]; };
    const face = (e, x, y, out = 0.012) => { const p = body(Math.abs(x), e * outZ(x), y); return [p[0] * Math.sign(x || 1), y, p[2] + e * out]; };
    const end2 = (m, e, x0, x1, ya, yb, out, nu = 16, nv = 2, uv) => grid(m, (u, v) => face(e, e < 0 ? mix(x1, x0, u) : mix(x0, x1, u), mix(ya, yb, v), out), nu, nv, uv);
    // 모서리를 감싸는 등. a, b: 가운데에서 바깥으로 간 만큼 (0.93 뒤로는 옆면을 따라감)
    const wrap = (e, t, y, out) => { if (t <= 0.9) return face(e, t * W, y, out); const z = e * mix(outZ(0.9 * W), L * 0.8, (t - 0.9) / 0.35), p = skin(z, y, out); return p; };
    const lamp = (m, e, a, b, lo, hi, out, nu = 10, nv = 3) => both(m, (u, v) => { const t = e < 0 ? mix(b, a, u) : mix(a, b, u); const p = wrap(e, t, mix(lo(t), hi(t), v), out); return p; }, nu, nv);
    const fy = belt(-L), ry = belt(L), H = (a, y) => k.sill + (y - k.sill) * a;
    lamp('glass', -1, 0.56, 1.18, (t) => H(0.6 + (t - 0.56) * 0.16, fy), (t) => H(0.88 + (t - 0.56) * 0.1, fy), 0.014); // 앞등 유리
    lamp('front', -1, 0.6, 1.1, (t) => H(0.84 + (t - 0.56) * 0.1, fy), (t) => H(0.87 + (t - 0.56) * 0.1, fy), 0.02, 10, 1); // 낮에도 켜지는 가는 등
    for (const x of [0.64, 0.79]) for (const s of [-1, 1]) { const p = face(-1, x * W, H(0.73, fy), 0.024), g = new THREE.CircleGeometry(0.048, 14).rotateY(Math.PI).toNonIndexed(), P = g.attributes.position, o = into('front'); for (let i = 0; i < P.count; i++) { o.p.push(s * p[0] + P.getX(i), p[1] + P.getY(i), p[2]); o.uv.push(0, 0); } }
    end2('dark', -1, -0.5 * W, 0.5 * W, H(0.52, fy), H(0.86, fy), 0.012); for (let i = 0; i < 4; i++) { const y = H(0.57 + i * 0.075, fy); end2('hub', -1, -0.47 * W, 0.47 * W, y, y + 0.012, 0.022, 8, 1); }
    end2('dark', -1, -0.78 * W, 0.78 * W, H(0.06, fy), H(0.3, fy), 0.02); end2('hub', -1, -0.5 * W, 0.5 * W, H(0.03, fy), H(0.07, fy), 0.024, 8, 1);
    const plate = (e, y) => { const z = face(e, 0, y, 0.035)[2]; grid('plate', (u, v) => [(e < 0 ? 0.26 - u * 0.52 : u * 0.52 - 0.26), y - 0.055 + v * 0.11, z], 1, 1, (u, v) => [u, 0.5 + v * 0.5]); slab('dark', 0, y, z - e * 0.014, 0.55, 0.14, 0.02); };
    plate(-1, H(0.36, fy)); plate(1, H(name === 'sedan' ? 0.62 : 0.56, ry));
    // 뒷등: 어두운 붉은 유리 안에 밝은 줄
    if (name === 'van') { lamp('tail', 1, 0.8, 1.02, () => H(0.52, ry), () => H(0.97, ry), 0.012, 6); lamp('rear', 1, 0.84, 0.99, () => H(0.78, ry), () => H(0.93, ry), 0.02, 6, 1); lamp('lens', 1, 0.84, 0.99, () => H(0.67, ry), () => H(0.74, ry), 0.02, 6, 1); lamp('rear', 1, 0.84, 0.99, () => H(0.56, ry), () => H(0.63, ry), 0.02, 6, 1); }
    else { const hi = (t) => H(0.92 - Math.max(0, t - 0.9) * 0.2, ry); lamp('tail', 1, 0.52, 1.2, () => H(0.7, ry), hi, 0.012); lamp('rear', 1, 0.55, 1.15, (t) => hi(t) - 0.035, (t) => hi(t) - 0.012, 0.02, 10, 1); lamp('rear', 1, 0.86, 1.12, () => H(0.73, ry), () => H(0.79, ry), 0.02, 8, 1); lamp('lens', 1, 0.6, 0.78, () => H(0.73, ry), () => H(0.78, ry), 0.02, 4, 1); end2('tail', 1, -0.54 * W, 0.54 * W, H(0.83, ry), H(0.89, ry), 0.012, 16, 1); }
    end2('dark', 1, -0.84 * W, 0.84 * W, H(0.02, ry), H(0.26, ry), 0.02); for (const s of [-1, 1]) end2('hub', 1, Math.min(s * 0.45, s * 0.68) * W, Math.max(s * 0.45, s * 0.68) * W, H(0.08, ry), H(0.16, ry), 0.032, 4, 1);
    // 트렁크와 뒷문의 틈, 문의 틈, 손잡이
    end2('dark', 1, -0.8 * W, 0.8 * W, H(0.45, ry), H(0.46, ry), 0.004, 8, 1);
    const seam = (zf, ya, yb) => both('dark', (u, v) => { const y = mix(ya, yb, v), z = zf(v); return skin(z + 0.005 - u * 0.01, y, 0.004); }, 1, 6), sill = k.sill + 0.09;
    const da = k.front + R + 0.16, db = k.split[0], dc = k.rear - R * 0.55; seam((v) => da - 0.03 * v, sill, belt(da) - 0.01); seam(() => db, sill, belt(db) - 0.01); seam((v) => mix(k.rear - R - 0.05, dc + 0.1, ease(clamp(v * 1.4, 0, 1))), sill, belt(dc) - 0.01);
    both('dark', (u, v) => { const z = mix(k.rear - R - 0.05, da, u); return skin(z, sill - 0.012 + v * 0.01, 0.004); }, 8, 1);
    for (const z of [db - 0.2, dc - 0.02]) { const y = mix(k.sill, belt(z), 0.8), p = skin(z, y, 0.012); for (const s of [-1, 1]) { slab('hub', s * p[0], y, z, 0.022, 0.028, 0.17); slab('dark', s * (p[0] - 0.01), y - 0.004, z, 0.012, 0.05, 0.13); } }
    // 거울
    for (const s of [-1, 1]) { const z = c0 + (name === 'van' ? 0.62 : 0.4), y = belt(z) + 0.1, x = body(W, z, belt(z))[0] + 0.1, g = new THREE.SphereGeometry(1, 14, 10).toNonIndexed(), P = g.attributes.position, o = into('paint'); for (let i = 0; i < P.count; i++) { const a = P.getX(i), b = P.getY(i), c = P.getZ(i); o.p.push(s * x + Math.sign(a) * Math.abs(a) ** 0.7 * 0.115, y + Math.sign(b) * Math.abs(b) ** 0.7 * 0.075, z + (c > 0 ? c * 0.02 : c * 0.085)); o.uv.push(0, 0); } slab('lens', s * x, y, z + 0.022, 0.18, 0.105, 0.006); slab('dark', s * (x - 0.1), y - 0.075, z - 0.01, 0.12, 0.03, 0.05); }
    // 와이퍼와 안테나
    for (const x of [-0.42, 0.1]) { const a = roofAt(mix(c0, c1, 0.06), x / W, 0.02), b = roofAt(mix(c0, c1, 0.26), (x + 0.42) / W, 0.02), n = 0.012; grid('dark', (u, v) => { const p = a.map((q, i) => mix(q, b[i], 1 - u)); return [p[0], p[1] + (v - 0.5) * n * 2, p[2] + (v - 0.5) * n]; }, 1, 1); }
    if (name !== 'van') { slab('paint', 0, k.roof + 0.05, c2 - 0.12, 0.05, 0.07, 0.15); }

    grid('under', (u, v) => [(u * 2 - 1) * (W + 0.35), 0.016, (1 - v * 2) * (L + 0.35)], 1, 1);

    const done = {}; for (const [m, o] of Object.entries(piles)) { const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(o.p, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(o.uv, 2)); soften(g); done[m] = g; }
    return { name, k, geo: done, wheels: [k.front, k.rear].map((z) => ({ z, y: k.wheel, geo: axle(k) })) };
  }
  const axles = {};
  function axle(k) { // 바퀴 두 개. 가운데가 0
    if (axles[k.wheel]) return axles[k.wheel];
    const r = k.wheel, rim = r * 0.68, X = k.W - 0.115, out = { rubber: [], hub: [], dark: [] };
    for (const s of [-1, 1]) {
      const put = (m, g, x = 0) => { g = g.index ? g.toNonIndexed() : g; g.translate(x, 0, 0); if (s < 0) g.rotateY(Math.PI); g.translate(s * X, 0, 0); out[m].push(g); }, round = (pts, n = 28) => new THREE.LatheGeometry(pts.map(([a, b]) => new THREE.Vector2(a, b)), n).rotateZ(-Math.PI / 2);
      put('rubber', round([[rim, -0.1], [r * 0.93, -0.105], [r, -0.07], [r, 0.07], [r * 0.93, 0.105], [rim + 0.01, 0.1], [rim, 0.085]]));
      put('hub', round([[rim * 0.9, 0.03], [rim * 0.93, 0.08], [rim + 0.012, 0.102], [rim + 0.012, 0.09]])); put('dark', new THREE.CircleGeometry(rim, 24).rotateY(Math.PI / 2), 0.02);
      put('hub', new THREE.CylinderGeometry(rim * 0.62, rim * 0.62, 0.015, 20).rotateZ(Math.PI / 2), 0.03); // 브레이크 원판
      for (let i = 0; i < 5; i++) for (const e of [-0.13, 0.13]) { const g = new THREE.BoxGeometry(0.03, rim * 0.86, r * 0.075).toNonIndexed(); g.translate(0, rim * 0.5, 0); g.rotateX(e * 0.55); g.translate(0, 0, e * r * 0.2); g.rotateX(i * Math.PI * 0.4); put('hub', g, 0.074); }
      put('hub', round([[0.0001, 0.1], [r * 0.13, 0.098], [r * 0.17, 0.08], [r * 0.18, 0.05]], 16));
    }
    const join = (l) => { const g = new THREE.BufferGeometry(); for (const [n, c] of [['position', 3], ['normal', 3], ['uv', 2]]) { const a = new Float32Array(l.reduce((q, o) => q + o.attributes.position.count * c, 0)); let i = 0; for (const o of l) { a.set(o.attributes[n].array, i); i += o.attributes[n].array.length; } g.setAttribute(n, new THREE.BufferAttribute(a, c)); } return g; };
    return axles[k.wheel] = Object.fromEntries(Object.entries(out).map(([m, l]) => [m, join(l)]));
  }
  // 서 있는 차에 쓸 모양 [모양, 재질 이름, 앞뒤 자리, 높이]
  const list = (c) => [...Object.entries(c.geo).map(([m, g]) => [g, m, 0, 0]), ...c.wheels.flatMap((w) => Object.entries(w.geo).map(([m, g]) => [g, m, w.z, w.y]))];
  // 다니는 차 한 대. 바퀴는 따로 있어서 굴러감
  function moving(c, color, taxi) {
    const g = new THREE.Group(), paint = mats.paint.clone(), axes = []; paint.color.setHex(color);
    const add = (to, geo, m) => { const o = new THREE.Mesh(geo, m === 'paint' ? paint : mats[m]); o.castShadow = m === 'paint' || m === 'glass' || m === 'rubber'; o.receiveShadow = true; to.add(o); return o; };
    for (const [m, geo] of Object.entries(c.geo)) add(g, geo, m);
    for (const w of c.wheels) { const a = new THREE.Group(); a.position.set(0, w.y, w.z); for (const [m, geo] of Object.entries(w.geo)) add(a, geo, m); g.add(a); axes.push(a); }
    if (taxi) { const geo = new THREE.BoxGeometry(0.5, 0.15, 0.17), U = geo.attributes.uv; for (let i = 0; i < U.count; i++) { const f = Math.floor(i / 4); U.setXY(i, f < 4 ? 0.02 : U.getX(i), f < 4 ? 0.03 : U.getY(i) * 0.5); } const o = new THREE.Mesh(geo, mats.lamp); o.position.set(0, c.k.roof + 0.11, 0.1); g.add(o); }
    const beam = new THREE.Mesh(new THREE.PlaneGeometry(3.4, 7).rotateX(-Math.PI / 2), mats.beam); beam.position.set(0, 0.025, -c.k.L - 3.4); g.add(beam); // 앞길을 비추는 빛
    return { group: g, axes, r: c.k.wheel, k: c.k };
  }
  return { sedan: parts('sedan'), suv: parts('suv'), van: parts('van'), mats, list, moving };
};
