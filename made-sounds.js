// 녹음 없이 계산으로 만든 소리들: 종소리(보상, 임무, 시작), 가게 문 종, 수류탄 쇳소리, 의자 끌리는 소리, 바위가 떨어지는 울림, 시작 화면의 묵직한 한 번, 벽 차기, 미끄러지기, 탄약 상자, 큰 보스를 때리는 소리, 자동차 경적과 멈추는 소리, 차 문과 부딪히는 소리
// 게임을 불러오는 동안 한 번만 만들어 두고 녹음한 소리와 똑같이 들려줌 (sound.play)
window.MADE_SOUNDS = (() => {
  let seed = 9001; const rnd = () => { seed = (seed * 16807) % 2147483647; return seed / 2147483647 * 2 - 1; };
  const TAU = Math.PI * 2;
  // 종 하나: 배음마다 줄어드는 빠르기가 다름. soft: 처음 부딪는 소리를 부드럽게
  function bell(d, R, at, f, vol, long, soft = 0.004, parts = [[1, 1, 1], [2, 0.42, 0.6], [3.01, 0.2, 0.36], [4.17, 0.12, 0.22], [5.43, 0.06, 0.13]]) {
    const s = Math.floor(at * R), n = Math.min(d.length - s, Math.floor(long * 5 * R));
    for (const [k, a, l] of parts) { const w = TAU * f * k / R, dec = 1 / (long * l * R); if (f * k > R * 0.42) continue; for (let i = 0; i < n; i++) { const e = i * dec; if (e > 7) break; d[s + i] += Math.sin(i * w) * a * vol * Math.exp(-e) * Math.min(1, i / (soft * R)); } }
  }
  function boomy(d, R, at, from, to, vol, long) { let ph = 0; const s = Math.floor(at * R); for (let i = 0; s + i < d.length; i++) { const t = i / R, e = Math.exp(-t / long); if (e < 0.001) break; ph += TAU * (to + (from - to) * Math.exp(-t * 22)) / R; d[s + i] += Math.sin(ph) * vol * e * Math.min(1, i / (0.002 * R)); } }
  function dusty(d, R, at, vol, long, cut, low = 0) { let a = 0, b = 0; const s = Math.floor(at * R), k = 1 - Math.exp(-TAU * cut / R), h = 1 - Math.exp(-TAU * low / R); for (let i = 0; s + i < d.length; i++) { const e = Math.exp(-i / R / long); if (e < 0.001) break; a += (rnd() - a) * k; b += (a - b) * h; d[s + i] += (low ? a - b : a) * vol * e * Math.min(1, i / (0.0015 * R)); } }
  function saw(d, R, time) {
    const n = d.length, beats = Math.round(time * 92); let a = 0;
    for (let c = 0; c < beats; c++) { const s = Math.floor(c / beats * n), v = 0.75 + 0.25 * Math.sin(c * 2.4) * Math.cos(c * 0.7 * TAU / 7), f = 148 + 14 * Math.sin(c / beats * TAU * 3), L = Math.floor(0.03 * R); a = 0;
      for (let i = 0; i < L; i++) { const t = i / R; a += (rnd() - a) * 0.42; d[(s + i) % n] += (Math.sin(TAU * f * t) * Math.exp(-t * 95) + a * 1.5 * Math.exp(-t * 120)) * v * Math.min(1, i / 14); } }
    for (const [f, v] of [[810, 0.05], [1215, 0.04], [1830, 0.03], [2460, 0.02]]) { const k = Math.round(f * time) * TAU / n, w = Math.round(time * 46) * TAU / n; for (let i = 0; i < n; i++) d[i] += Math.sin(i * k) * v * (0.7 + 0.3 * Math.sin(i * w)); }
  }
  const TIN = [[1, 1, 1], [1.61, 0.7, 0.8], [2.43, 0.55, 0.6], [3.87, 0.35, 0.35]];
  const N = { G4: 392, C5: 523.25, D5: 587.33, E5: 659.26, G5: 783.99, A5: 880, C6: 1046.5, E6: 1318.5, G6: 1568 };
  return {
    gift: [2.4, (d, R) => { [N.C5, N.E5, N.G5, N.C6, N.E6].forEach((f, i) => bell(d, R, i * 0.085, f, 0.34, 0.42)); bell(d, R, 0.46, N.C6, 0.3, 0.6); bell(d, R, 0.46, N.G5, 0.26, 0.6); bell(d, R, 0.46, N.G6, 0.12, 0.5); boomy(d, R, 0.46, 170, 98, 0.35, 0.16); for (let k = 0; k < 9; k++) bell(d, R, 0.62 + k * 0.07, 2093 * (1 + (k * 5 % 7) * 0.12), 0.035, 0.12); }],
    level: [1.7, (d, R) => { [N.G4, N.C5, N.E5, N.G5].forEach((f, i) => bell(d, R, i * 0.09, f, 0.36, 0.34)); bell(d, R, 0.36, N.C6, 0.32, 0.45); boomy(d, R, 0.36, 150, 98, 0.3, 0.12); }],
    done: [1.1, (d, R) => { bell(d, R, 0, N.G5, 0.36, 0.22); bell(d, R, 0.11, N.C6, 0.4, 0.34); }],
    lose: [1.5, (d, R) => { [[0, N.E5 / 2], [0.17, N.D5 / 2], [0.36, 130.8]].forEach(([t, f]) => bell(d, R, t, f, 0.5, 0.34, 0.01)); boomy(d, R, 0.36, 110, 65, 0.4, 0.22); }],
    tick: [0.3, (d, R) => { bell(d, R, 0, 940, 0.42, 0.028, 0.001); boomy(d, R, 0, 420, 210, 0.36, 0.022); dusty(d, R, 0, 0.5, 0.004, 5200, 900); }],
    clocktick: [0.16, (d, R) => { bell(d, R, 0, 1650, 0.2, 0.012, 0.0006); boomy(d, R, 0, 620, 340, 0.6, 0.016); dusty(d, R, 0, 0.5, 0.005, 4200, 700); }],
    clockbell: [3.4, (d, R) => { bell(d, R, 0, 174, 0.5, 0.75, 0.003, [[1, 1, 1], [2.02, 0.6, 0.7], [2.41, 0.42, 0.6], [3.02, 0.3, 0.45], [4.53, 0.2, 0.25], [6.1, 0.1, 0.14]]); boomy(d, R, 0, 240, 120, 0.4, 0.05); dusty(d, R, 0, 0.4, 0.012, 3000, 300); }],
    static: [1.6, (d, R) => { let a = 0, b = 0; const k = 1 - Math.exp(-TAU * 5200 / R), h = 1 - Math.exp(-TAU * 700 / R); for (let i = 0; i < d.length; i++) { const t = i / d.length; a += (rnd() - a) * k; b += (a - b) * h; d[i] = ((a - b) * (0.8 + 0.2 * Math.sin(t * 40)) + Math.sin(i * TAU * 60 / R) * 0.05 + (Math.abs(rnd()) > 0.9996 ? 0.6 : 0)) * Math.min(1, t * 12, (1 - t) * 12); } }],
    go: [1.6, (d, R) => { boomy(d, R, 0, 190, 58, 0.75, 0.3); dusty(d, R, 0, 1.4, 0.09, 1500); bell(d, R, 0, N.G4 / 2, 0.22, 0.4, 0.008); bell(d, R, 0, N.G4, 0.14, 0.35, 0.008); }],
    pick: [0.6, (d, R) => { dusty(d, R, 0, 0.7, 0.035, 3200, 500); bell(d, R, 0.03, N.E5, 0.26, 0.09); bell(d, R, 0.1, N.A5, 0.28, 0.13); }],
    doorbell: [1.9, (d, R) => { const P = [[1, 1, 1], [2.76, 0.5, 0.5], [5.4, 0.24, 0.26], [8.9, 0.1, 0.12]]; [[0, 1980, 0.3], [0.09, 2210, 0.2], [0.21, 1980, 0.22], [0.34, 2210, 0.12], [0.5, 1980, 0.08]].forEach(([t, f, v]) => bell(d, R, t, f, v, 0.3, 0.001, P)); }],
    parry: [1.3, (d, R) => { const P = [[1, 1, 1], [1.47, 0.8, 0.9], [2.09, 0.65, 0.75], [2.83, 0.5, 0.6], [3.91, 0.36, 0.45], [5.3, 0.22, 0.3]]; dusty(d, R, 0, 1.7, 0.008, 6500, 700); boomy(d, R, 0, 420, 170, 0.5, 0.02); bell(d, R, 0, 1870, 0.24, 0.2, 0.0005, P); bell(d, R, 0.003, 2790, 0.13, 0.13, 0.0005, P); }], // 칼이 총알을 튕겨 내는 소리
    // 전기톱: 엔진이 1초에 92번 터지는 소리와 사슬이 도는 소리. 끝과 처음이 이어짐. sawburst는 다른 사람이 쓸 때 짧게
    sawrun: [2, (d, R) => saw(d, R, 2), true], sawburst: [0.55, (d, R) => { saw(d, R, 0.55); const n = d.length; for (let i = 0; i < n; i++) d[i] *= Math.min(1, i / (0.05 * R)) * Math.min(1, (n - i) / (0.16 * R)); }],
    batcrack: [0.5, (d, R) => { const P = [[1, 1, 1], [2.3, 0.6, 0.6], [3.7, 0.35, 0.4]]; dusty(d, R, 0, 1.5, 0.007, 5200, 300); boomy(d, R, 0, 240, 92, 1, 0.05); bell(d, R, 0, 640, 0.34, 0.03, 0.0006, P); }], // 나무 방망이에 맞는 소리
    shieldhit: [0.6, (d, R) => { const P = [[1, 1, 1], [1.37, 0.8, 0.8], [1.93, 0.6, 0.6], [2.71, 0.4, 0.4]]; dusty(d, R, 0, 1.4, 0.012, 4200, 250); boomy(d, R, 0, 210, 105, 0.9, 0.05); bell(d, R, 0, 410, 0.3, 0.07, 0.0006, P); }], // 방패에 총알이 부딪히는 소리
    shieldbreak: [1.1, (d, R) => { const P = [[1, 1, 1], [1.53, 0.7, 0.7], [2.41, 0.5, 0.5]]; dusty(d, R, 0, 1.8, 0.06, 6000, 500); boomy(d, R, 0, 190, 70, 1, 0.09); [[0, 1900], [0.05, 2600], [0.11, 2250], [0.19, 3100], [0.3, 2750], [0.46, 3400]].forEach(([t, f]) => bell(d, R, t, f, 0.16, 0.05, 0.0005, P)); }], // 방패의 창이 깨지는 소리
    clink: [0.5, (d, R) => { const P = [[1, 1, 1], [1.61, 0.7, 0.8], [2.43, 0.55, 0.6], [3.87, 0.4, 0.35], [5.1, 0.25, 0.25]]; bell(d, R, 0, 1430, 0.24, 0.05, 0.0006, P); bell(d, R, 0.045, 1530, 0.1, 0.035, 0.0006, P); boomy(d, R, 0, 330, 130, 0.5, 0.03); dusty(d, R, 0, 1.1, 0.012, 4200, 300); }],
    drag1: [0.5, (d, R) => drag(d, R, 1)], drag2: [0.55, (d, R) => drag(d, R, 1.17)], drag3: [0.45, (d, R) => drag(d, R, 0.88)],
    quake: [1.6, (d, R) => { boomy(d, R, 0, 120, 38, 0.8, 0.24); dusty(d, R, 0, 2.2, 0.14, 420); for (let k = 0; k < 11; k++) dusty(d, R, 0.12 + k * 0.055 + Math.abs(rnd()) * 0.04, 0.55 * Math.exp(-k * 0.2), 0.014, 1900, 250); }],
    sting: [3.4, (d, R) => { boomy(d, R, 0, 150, 34, 0.85, 0.62); dusty(d, R, 0, 2.2, 0.35, 520); bell(d, R, 0, 73.4, 0.2, 0.7, 0.02, [[1, 1, 1], [1.5, 0.6, 0.9], [2.02, 0.5, 0.7], [2.99, 0.35, 0.45], [4.03, 0.2, 0.3]]); dusty(d, R, 0, 0.35, 0.9, 5200, 1500); }],
    // 벽을 차는 소리, 바닥마다 다른 미끄러지는 소리(풀, 나무, 딱딱한 바닥), 낮은 틈을 스치는 소리
    wallkick: [0.4, (d, R) => { boomy(d, R, 0, 210, 72, 0.9, 0.05); dusty(d, R, 0, 1.5, 0.012, 2600, 200); dusty(d, R, 0.025, 0.7, 0.07, 3400, 700); for (let k = 0; k < 5; k++) dusty(d, R, 0.1 + k * 0.045, 0.22, 0.008, 4200, 900); }],
    slidegrass: [0.85, (d, R) => { slip(d, R, 2600, 700, 0.5, 26); boomy(d, R, 0, 130, 62, 0.5, 0.05); }],
    slidewood: [0.85, (d, R) => { slip(d, R, 1500, 260, 0.7, 41); boomy(d, R, 0, 180, 88, 0.7, 0.06); boomy(d, R, 0.3, 160, 92, 0.16, 0.05); }],
    slidehard: [0.85, (d, R) => { slip(d, R, 3800, 480, 0.9, 63); boomy(d, R, 0, 160, 75, 0.5, 0.04); }],
    duck: [0.5, (d, R) => { let a = 0, b = 0; for (let i = 0; i < d.length; i++) { const t = i / d.length, w = Math.sin(Math.PI * t) ** 2, k = 1 - Math.exp(-TAU * (300 + 1500 * w) / R); a += (rnd() - a) * k; b += (a - b) * 0.02; d[i] = (a - b) * w * 1.6; } }],
    // 탄약 상자: 쇠 상자가 쿵 떨어지며 총알이 잘그락, 주울 때는 총알을 한 움큼 쥐는 소리
    ammodrop: [1, (d, R) => { boomy(d, R, 0, 190, 68, 0.9, 0.09); dusty(d, R, 0, 1.4, 0.02, 2400, 150); bell(d, R, 0, 410, 0.26, 0.07, 0.001, TIN); bell(d, R, 0.13, 455, 0.12, 0.05, 0.001, TIN); boomy(d, R, 0.13, 150, 80, 0.35, 0.05); for (let k = 0; k < 9; k++) bell(d, R, 0.04 + k * 0.042 + Math.abs(rnd()) * 0.025, 2500 + Math.abs(rnd()) * 1700, 0.075 * Math.exp(-k * 0.16), 0.03, 0.0006, TIN); }],
    ammoget: [0.8, (d, R) => { for (let k = 0; k < 12; k++) bell(d, R, k * 0.026 + Math.abs(rnd()) * 0.018, 2300 + Math.abs(rnd()) * 1900, 0.16 * (0.5 + Math.abs(rnd()) * 0.5), 0.028, 0.0006, TIN); dusty(d, R, 0, 0.5, 0.1, 3000, 600); boomy(d, R, 0.36, 300, 120, 0.7, 0.025); dusty(d, R, 0.36, 1.2, 0.01, 4200, 400); bell(d, R, 0.36, 980, 0.18, 0.04, 0.0008, TIN); }],
    // 커다란 몸을 때리는 묵직한 소리
    thump: [0.5, (d, R) => { boomy(d, R, 0, 150, 46, 1, 0.1); dusty(d, R, 0, 1.6, 0.03, 620); dusty(d, R, 0.012, 0.7, 0.06, 1300, 250); }],
    // 푹신한 매트와 공, 쇠판을 밟는 소리와 그 위에서 미끄러지는 소리, 총알이 푹신한 것에 박히는 소리
    ...Object.fromEntries([1, 0.88, 1.13].flatMap((k, i) => [
      [`stepsoft${i + 1}`, [0.34, (d, R) => { boomy(d, R, 0, 128 * k, 62 * k, 0.85, 0.045); dusty(d, R, 0, 1.3, 0.03, 700 * k, 60); dusty(d, R, 0.05, 0.32, 0.07, 1900 * k, 500); }]],
      [`stepmetal${i + 1}`, [0.5, (d, R) => { boomy(d, R, 0, 175 * k, 92 * k, 0.7, 0.05); dusty(d, R, 0, 0.9, 0.012, 2600, 200); bell(d, R, 0, 236 * k, 0.24, 0.075, 0.002, TIN); bell(d, R, 0.004, 389 * k, 0.12, 0.05, 0.002, TIN); }]],
      [`hitsoft${i + 1}`, [0.4, (d, R) => { boomy(d, R, 0, 240 * k, 84 * k, 1, 0.04); dusty(d, R, 0, 1.8, 0.014, 1700 * k, 120); dusty(d, R, 0.03, 0.4, 0.06, 2600 * k, 900); }]],
    ])),
    // 사다리 가로대를 잡고 디디는 소리(쇠, 나무), 모래를 밟는 소리와 모래 위에서 미끄러지는 소리
    ...Object.fromEntries([1, 0.91, 1.1].flatMap((k, i) => [
      [`rungmetal${i + 1}`, [0.55, (d, R) => { const P = [[1, 1, 1], [2.76, 0.42, 0.6], [5.4, 0.16, 0.3]]; dusty(d, R, 0, 0.9, 0.01, 2200, 250); boomy(d, R, 0, 190 * k, 105 * k, 0.5, 0.035); bell(d, R, 0.002, 412 * k, 0.26, 0.075, 0.0015, P); bell(d, R, 0.05 + i * 0.012, 505 * k, 0.12, 0.05, 0.0015, P); dusty(d, R, 0.05 + i * 0.012, 0.4, 0.012, 1600, 200); }]],
      [`rungwood${i + 1}`, [0.5, (d, R) => { boomy(d, R, 0, 265 * k, 148 * k, 0.75, 0.028); dusty(d, R, 0, 1.1, 0.012, 1500 * k, 150); boomy(d, R, 0.06 + i * 0.014, 215 * k, 128 * k, 0.45, 0.03); dusty(d, R, 0.06 + i * 0.014, 0.6, 0.014, 1100, 120); let ph = 0; const s = Math.floor(0.12 * R), n = Math.floor(0.2 * R); for (let j = 0; j < n; j++) { const t = j / n; ph += (46 + 30 * t) * k * (1 + rnd() * 0.1) / R; const u = ph % 1; d[s + j] += Math.exp(-u * 26) * Math.sin(TAU * 720 * k * j / R) * 0.075 * Math.sin(Math.PI * t); } }]],
      [`stepsand${i + 1}`, [0.42, (d, R) => { boomy(d, R, 0, 105 * k, 58 * k, 0.4, 0.035); for (const [at, v, long] of [[0, 1, 0.13], [0.11 + i * 0.012, 0.62, 0.15]]) { let a = 0, b = 0, q = 0, g = 1; const s = Math.floor(at * R), n = Math.floor(long * 1.5 * R); for (let j = 0; j < n && s + j < d.length; j++) { const t = j / n, c = 1 - Math.exp(-TAU * (2300 - 1300 * t) * k / R); a += (rnd() - a) * c; q += (a - q) * c; b += (q - b) * 0.04; if (j % 90 === 0) g = 0.45 + Math.abs(rnd()) * 0.75; d[s + j] += (q - b) * 2.4 * v * g * Math.min(1, t * 9) * (1 - t) ** 1.7; } } }]],
    ])),
    slidesand: [0.85, (d, R) => { slip(d, R, 1500, 420, 0.35, 90); boomy(d, R, 0, 110, 58, 0.45, 0.05); }],
    // 한낮의 사막 마을: 야자나무 잎이 서걱이는 소리(이어짐), 천막이 펄럭이는 소리, 멀리 염소 목에 단 방울, 우물 도르래가 삐걱이는 소리
    palms: [8, (d, R) => { let a = 0, b = 0, q = 0, g = 1; for (let i = 0; i < d.length; i++) { const u = i / d.length, e = Math.sin(Math.PI * u) ** 0.6 * (0.4 + 0.6 * Math.abs(Math.sin(TAU * u * 1.5 + 0.6)) ** 1.5), k = 1 - Math.exp(-TAU * (1500 + 1500 * e) / R); a += (rnd() - a) * k; q += (a - q) * k; b += (q - b) * 0.07; if (i % 700 === 0) g = 0.55 + Math.abs(rnd()) * 0.6; d[i] = (q - b) * e * (0.7 + 0.3 * g); } }],
    flap: [1.3, (d, R) => { [[0, 1, 1], [0.13, 0.55, 1.2], [0.24, 0.75, 0.9], [0.41, 0.35, 1.3], [0.55, 0.5, 1.05], [0.8, 0.22, 1.2]].forEach(([t, v, k]) => { boomy(d, R, t, 120 * k, 62 * k, 0.5 * v, 0.03); let a = 0, b = 0; const s = Math.floor(t * R), n = Math.floor(0.12 * R); for (let j = 0; j < n && s + j < d.length; j++) { const u = j / n, c = 1 - Math.exp(-TAU * (1300 - 900 * u) * k / R); a += (rnd() - a) * c; b += (a - b) * 0.02; d[s + j] += (a - b) * 2 * v * Math.min(1, u * 7) * (1 - u) ** 2; } }); }],
    goatbell: [2.2, (d, R) => { const P = [[1, 1, 1], [1.52, 0.6, 0.7], [2.21, 0.45, 0.5], [3.3, 0.25, 0.3]]; [[0, 1], [0.27, 0.6], [0.43, 0.8], [0.98, 0.45], [1.2, 0.7]].forEach(([t, v]) => { bell(d, R, t, 640, 0.3 * v, 0.1, 0.002, P); dusty(d, R, t, 0.2 * v, 0.006, 2400, 500); }); }],
    pulley: [1.5, (d, R) => { let ph = 0; for (let i = 0; i < d.length; i++) { const t = i / R, u = t < 0.62 ? t / 0.62 : t < 0.75 ? -1 : (t - 0.75) / 0.72; if (u < 0 || u > 1) continue; const f = (t < 0.7 ? 88 + 34 * Math.sin(u * 3) : 74 + 22 * u); ph += f * (1 + rnd() * 0.05) / R; const x = ph % 1; d[i] = Math.exp(-x * 9) * (Math.sin(TAU * 610 * x / f) + 0.6 * Math.sin(TAU * 1270 * x / f)) * Math.sin(Math.PI * u) * (t < 0.7 ? 1 : 0.7); } }],
    // 밤의 학교: 바람에 깃대를 때리는 줄, 혼자 흔들리는 그네의 쇠사슬, 낡은 스피커에서 느리게 나오는 종소리
    halyard: [1.5, (d, R) => { const P = [[1, 1, 1], [2.76, 0.5, 0.6], [5.4, 0.2, 0.3]]; [[0, 1], [0.17, 0.5], [0.52, 0.75], [0.66, 0.35]].forEach(([t, v], i) => { bell(d, R, t, 655 + i * 3, 0.3 * v, 0.13, 0.001, P); dusty(d, R, t, 0.4 * v, 0.006, 4200, 900); }); }],
    swing: [2.6, (d, R) => { let ph = 0, a = 0; for (let i = 0; i < d.length; i++) { const t = i / R; for (const [at, long, f, v] of [[0.05, 0.62, 610, 1], [1.4, 0.7, 520, 0.75]]) { const u = (t - at) / long; if (u < 0 || u > 1) continue; const q = f * (1 + 0.22 * Math.sin(u * 2.6)) + 16 * Math.sin(TAU * 21 * t); ph += q * TAU / R; a += (rnd() - a) * 0.2; const e = Math.sin(Math.PI * u) ** 1.3 * v; d[i] += (Math.sin(ph) * 0.4 + Math.sin(ph * 2.02) * 0.22 + Math.sin(ph * 3.05) * 0.1) * e * (0.75 + 0.25 * Math.sin(TAU * 34 * t)) + a * e * 0.12; } } }],
    chime: [8.5, (d, R) => { [[0, 329.6], [0.95, 261.6], [1.9, 293.7], [2.85, 196], [4.7, 196], [5.65, 293.7], [6.6, 329.6], [7.55, 261.6]].forEach(([t, f]) => bell(d, R, t, f * 2, 0.4, t > 7 ? 0.24 : 0.5, 0.006, [[1, 1, 1], [2.01, 0.3, 0.6], [3.98, 0.14, 0.3]]));
      let x = 0, y = 0, z = 0; for (let i = 0; i < d.length; i++) { const v = d[i] * (0.86 + 0.14 * Math.sin(TAU * 3.1 * i / R)) + rnd() * 0.012; x += (v - x) * 0.24; y += (x - y) * 0.05; d[i] = Math.tanh((x - y) * 2.6); } }],
    slidesoft: [0.85, (d, R) => { slip(d, R, 1300, 240, 0.35, 19); boomy(d, R, 0, 120, 62, 0.6, 0.07); }],
    slidemetal: [0.85, (d, R) => { slip(d, R, 3400, 420, 0.8, 52); boomy(d, R, 0, 190, 96, 0.5, 0.07); bell(d, R, 0, 251, 0.14, 0.16, 0.004, TIN); }],
    // 기름통이 터질 때: 쇠가 찢어지고, 기름에 불이 붙고, 조각이 떨어져 구르는 소리
    drumburst: [2.6, (d, R) => { const P = [[1, 1, 1], [1.48, 0.8, 0.8], [2.09, 0.6, 0.7], [2.9, 0.5, 0.5], [4.3, 0.3, 0.35]]; bell(d, R, 0, 143, 0.4, 0.26, 0.001, P); bell(d, R, 0.012, 311, 0.3, 0.17, 0.001, P); dusty(d, R, 0, 1.6, 0.05, 3400, 300);
      let a = 0, b = 0; for (let i = 0; i < d.length; i++) { const t = i / R, e = Math.min(1, t * 9) * Math.exp(-t * 2.1), k = 1 - Math.exp(-TAU * (500 + 1300 * e) / R); a += (rnd() - a) * k; b += (a - b) * 0.012; d[i] += (a - b) * e * 1.5; }
      for (const [at, f, v] of [[0.62, 720, 0.24], [0.81, 1130, 0.13], [0.95, 690, 0.15], [1.22, 1490, 0.09], [1.34, 1420, 0.07], [1.43, 1450, 0.05]]) { bell(d, R, at, f, v, 0.07, 0.0008, TIN); dusty(d, R, at, v, 0.012, 2600, 300); } }],
    // 등 뒤에서 덮치려고 할 때: 짧게 들이마시는 숨과 스치는 옷자락
    behind: [0.55, (d, R) => { let a = 0, b = 0; for (let i = 0; i < d.length; i++) { const t = i / d.length, w = t < 0.62 ? (t / 0.62) ** 1.7 : Math.exp(-(t - 0.62) * 17), k = 1 - Math.exp(-TAU * (700 + 2300 * w) / R); a += (rnd() - a) * k; b += (a - b) * 0.09; d[i] += (a - b) * w * (0.8 + 0.2 * Math.sin(i / R * TAU * 31)); } boomy(d, R, 0.34, 140, 74, 0.35, 0.06); }],
    // 라운드가 올라갈수록 커지는 낮은 울림. 두 번 부풀었다 가라앉고, 처음과 끝이 조용해서 이어 붙여도 매끄러움
    dread: [9, (d, R) => { const L = d.length, W = [[55, 0.26], [58.27, 0.18], [110, 0.38], [116.5, 0.28], [164.8, 0.28], [174.6, 0.22], [233.1, 0.18], [349.2, 0.1], [370, 0.06]].map(([f, v]) => [TAU * f / R, v]); let a = 0, b = 0; for (let i = 0; i < L; i++) { const u = i / L, e = Math.sin(Math.PI * u) ** 0.7 * (0.62 + 0.38 * Math.sin(TAU * 2 * u - 1.57)); a += (rnd() - a) * 0.03; b += (a - b) * 0.004; let v = (a - b) * 1.5; for (const [w, g] of W) v += Math.sin(i * w + 0.6 * Math.sin(i / R * 1.9)) * g; d[i] = v * e; } }],
    // 소화기가 뿜는 소리
    hiss: [2.6, (d, R) => { let a = 0, b = 0; for (let i = 0; i < d.length; i++) { const t = i / d.length, k = 1 - Math.exp(-TAU * (5200 - 3000 * t) / R); a += (rnd() - a) * k; b += (a - b) * 0.09; d[i] = (a - b) * Math.min(1, t * 30) * (t < 0.35 ? 1 : (1 - (t - 0.35) / 0.65) ** 1.8) * (1 + 0.18 * Math.sin(t * 260)); } boomy(d, R, 0, 300, 120, 0.4, 0.04); }],
    // 자동차 경적 두 번과 멈추는 소리
    honk: [0.75, (d, R) => { for (const [at, long] of [[0, 0.13], [0.24, 0.26]]) { const s = Math.floor(at * R), n = Math.floor(long * R); let low = 0; for (let i = 0; i < n + 900 && s + i < d.length; i++) { const t = i / R; let v = 0; for (const f of [415, 523]) for (let h = 1; h < 9; h++) v += Math.sin(TAU * f * h * t + h) / h ** 0.9; low += (v - low) * 0.42; d[s + i] += low * 0.2 * Math.min(1, i / 260) * (i > n ? 1 - (i - n) / 900 : 1); } } }],
    brake: [1.1, (d, R) => { let a = 0, b = 0, ph = 0; for (let i = 0; i < d.length; i++) { const t = i / d.length, e = Math.min(1, t * 12) * (1 - t) ** 1.4, k = 1 - Math.exp(-TAU * (1500 - 1000 * t) / R); a += (rnd() - a) * k; b += (a - b) * 0.03; ph += TAU * (1720 - 260 * t + rnd() * 60) / R; d[i] = (a - b) * e * 0.9 + (Math.sin(ph) + 0.4 * Math.sin(ph * 2.01)) * 0.035 * e * Math.min(1, t * 4); } }],    // 차 문, 차가 부딪히는 소리
    cardoor: [0.7, (d, R) => { dusty(d, R, 0, 0.5, 0.012, 3800, 500); bell(d, R, 0.004, 930, 0.05, 0.02, 0.001, TIN); boomy(d, R, 0.16, 150, 62, 0.75, 0.07); dusty(d, R, 0.16, 1.5, 0.05, 900); dusty(d, R, 0.185, 0.5, 0.02, 3000, 600); bell(d, R, 0.165, 410, 0.05, 0.03, 0.001, TIN); }],
    carcrash: [1.3, (d, R) => { boomy(d, R, 0, 170, 52, 0.8, 0.1); dusty(d, R, 0, 1.9, 0.07, 1500); dusty(d, R, 0.01, 0.55, 0.13, 5200, 900); bell(d, R, 0.003, 233, 0.16, 0.07, 0.001, TIN); bell(d, R, 0.03, 387, 0.1, 0.09, 0.001, TIN); for (const [t, f] of [[0.09, 2100], [0.15, 2870], [0.24, 1730], [0.38, 2440]]) bell(d, R, t, f, 0.035, 0.03, 0.001, TIN); dusty(d, R, 0.12, 0.3, 0.1, 6000, 2000); }],
  };
  // 몸이 바닥에 쓸리는 소리: 높은 쪽(from)에서 낮은 쪽(to)으로 가라앉고, 바닥의 결(grain)만큼 떨림
  function slip(d, R, from, to, rough, grain) {
    let a = 0, b = 0, ph = 0, g = 1; const n = d.length;
    for (let i = 0; i < n; i++) { const t = i / n, c = to + (from - to) * (1 - t) ** 1.6, k = 1 - Math.exp(-TAU * c / R), h = 1 - Math.exp(-TAU * c * 0.16 / R); a += (rnd() - a) * k; b += (a - b) * h; ph += grain * (1.2 - t) / R; if (ph > 1) { ph -= 1; g = 1 - rough * Math.abs(rnd()); } d[i] = (a - b) * g * Math.min(1, i / (0.02 * R)) * (1 - t) ** 1.2 * 1.5; }
  }
  // 쇠다리가 바닥에 끌리며 드르륵 떨리는 소리
  function drag(d, R, k) {
    const F = [310 * k, 720 * k, 1480 * k, 2650 * k].map((f) => { const r = Math.exp(-Math.PI * f * 0.05 / R); return { a: 2 * r * Math.cos(TAU * f / R), b: -r * r, y: 0, z: 0, g: 1 - r }; }), n = d.length; let ph = 0, hit = 0;
    for (let i = 0; i < n; i++) { const t = i / n; ph += (74 - 34 * t) * k * (1 + rnd() * 0.25) / R; if (ph > 1) { ph -= 1; hit = 0.6 + Math.abs(rnd()) * 0.6; } hit *= 0.985; const x = rnd() * (hit + 0.1); let o = 0; F.forEach((q, j) => { const y = x * q.g * [5, 6, 5, 4][j] + q.a * q.y + q.b * q.z; q.z = q.y; q.y = y; o += y; }); d[i] = o * Math.min(1, i / (0.01 * R)) * (1 - t) ** 1.3; }
  }
})();
