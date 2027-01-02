// 실제로 녹음한 소리를 들려주는 도구. 소리 파일은 models/sounds.js 에 있고 출처는 models/SOUNDS-LICENSE.md 에 있어요.
window.createSoundKit = function () {
  const DATA = window.SOUNDS || {}, buffers = {}, playing = {};
  let ready = null, ctx = null, master = null, limiter = null, room = null, volume = 1;
  let far = null, farOut = null, farLevel = 0, place = null; const places = {}; // 총소리가 멀리 퍼졌다가 돌아오는 메아리
  // 녹음마다 크기가 달라서 맞춰 주는 값. 적의 목소리가 총소리에 묻히지 않게 함
  const EVEN = { die1: 1.78, die2: 1.88, die3: 1.88, growl1: 1.88, growl2: 1.88, growl3: 1.88, growl4: 1.88, grunt1: 1.06, grunt2: 2.11, grunt3: 2.11, laugh1: 1.88, laugh2: 1.5, laugh3: 1.88, moan1: 1.26, moan2: 1.58, moan3: 1.78, moan4: 1.12, moan6: 1.26, moan7: 2.0, pant1: 1.78, scream1: 2.0, scream2: 1.78, shriek1: 1.41, shriek2: 3.2, shriek3: 2.82, shriek4: 3.16, shriek5: 1.26, sob2: 1.58, sob3: 1.58, stepsoft1: 1.9, stepsoft2: 1.9, stepsoft3: 1.9, hitsoft1: 1.7, hitsoft2: 1.7, hitsoft3: 1.7 };
  const rand = (a, b) => a + Math.random() * (b - a);

  // 소리 장치는 켜는 데 잠깐 걸려서 게임을 불러오는 동안 미리 준비해 둠
  function prepare() {
    const AC = window.AudioContext || window.webkitAudioContext;
    if (ready || !AC) return;
    ready = new AC({ latencyHint: 'interactive' });
    build(ready);
    load(ready); make(ready);
  }
  // 브라우저는 처음 누른 뒤에만 소리를 낼 수 있음
  function start() {
    if (!ctx) {
      prepare();
      if (!ready) return null;
      ctx = ready;
    }
    ctx.resume();
    return ctx;
  }
  // 잠깐 멈추거나 창을 내렸을 때 소리를 멈췄다가 그 자리부터 다시 들려줌
  function hush(on) { if (ctx) on ? ctx.suspend() : ctx.resume(); }
  // 여러 소리가 겹쳐도 찢어지지 않게 마지막에 눌러 주는 장치
  function build(c) {
    master = c.createGain(); master.gain.value = volume;
    limiter = c.createDynamicsCompressor();
    limiter.threshold.value = -9; limiter.knee.value = 6; limiter.ratio.value = 14; limiter.attack.value = 0.002; limiter.release.value = 0.14;
    const out = c.createGain(); out.gain.value = 0.72;
    // 방 안의 울림: 벽에 부딪혀 돌아오는 짧은 소리. 크기는 room 으로 정함
    const n = Math.floor(c.sampleRate * 0.75), echo = c.createBuffer(2, n, c.sampleRate), conv = c.createConvolver();
    for (let k = 0; k < 2; k++) { const d = echo.getChannelData(k); let low = 0; for (let i = 0; i < n; i++) { const t = i / n; low += (Math.random() * 2 - 1 - low) * (0.55 - 0.42 * t); d[i] = low * Math.exp(-6.5 * t) * Math.min(1, i / (c.sampleRate * 0.006)); } }
    conv.buffer = echo; room = c.createGain(); room.gain.value = 0;
    master.connect(room).connect(conv).connect(limiter);
    far = c.createConvolver(); farOut = c.createGain(); farOut.gain.value = 0; far.connect(farOut).connect(limiter);
    master.connect(limiter).connect(out).connect(c.destination);
  }
  // 곳마다 다른 메아리. back: [돌아오는 시간, 크기]들, tail: 남는 울림의 길이, soft: 울림의 크기, high/low: 처음과 끝의 맑기
  const SPACES = {
    house: { back: [[0.13, 0.35], [0.24, 0.3]], tail: 0.5, soft: 1, high: 1900, low: 380, level: 0.85 }, // 숲: 부드럽게 멀리 퍼짐
    port: { back: [[0.07, 1], [0.12, 0.8], [0.19, 0.65], [0.31, 0.45], [0.47, 0.3]], tail: 0.36, soft: 0.6, high: 3800, low: 800, level: 1 }, // 쇠 컨테이너: 또렷하게 여러 번
    school: { back: [[0.11, 0.9], [0.2, 0.55], [0.36, 0.4]], tail: 0.38, soft: 0.65, high: 2800, low: 600, level: 0.88 },
    desert: { back: [[0.05, 0.8], [0.09, 0.55], [0.17, 0.3]], tail: 0.2, soft: 0.5, high: 2600, low: 700, level: 0.75 }, // 흙벽: 짧고 메마르게
    ward: { back: [[0.05, 0.8], [0.11, 0.7], [0.18, 0.55], [0.26, 0.4]], tail: 0.34, soft: 0.8, high: 2200, low: 500, level: 0.65 }, // 긴 복도
    roof: { back: [[0.16, 0.7], [0.3, 0.55], [0.52, 0.4], [0.78, 0.22]], tail: 0.42, soft: 0.6, high: 2300, low: 450, level: 0.75 }, // 높은 건물 사이
  };
  function space(name) {
    const S = SPACES[name]; if (!ctx || place === name) return; place = name;
    if (!S) { farLevel = 0; farOut.gain.setTargetAtTime(0, ctx.currentTime, 0.1); return; }
    if (!places[name]) {
      const R = ctx.sampleRate, n = Math.floor(R * Math.min(1.9, S.tail * 4.5)), b = places[name] = ctx.createBuffer(2, n, R), start = S.back[0][0] * 0.6;
      for (let c = 0; c < 2; c++) {
        const d = b.getChannelData(c); let low = 0;
        for (let i = Math.floor(start * R); i < n; i++) { const t = i / R, e = Math.min(1, (t - start) / 0.05) * Math.exp(-(t - start) / S.tail); d[i] = (Math.random() * 2 - 1) * S.soft * 0.16 * e; }
        for (const [at, v] of S.back) { const s = Math.floor((at * (1 + (c ? 0.07 : -0.05))) * R), m = Math.floor(R * 0.022); for (let i = 0; i < m && s + i < n; i++) d[s + i] += (Math.random() * 2 - 1) * v * Math.exp(-i / m * 4); } // 벽에 부딪혀 돌아온 한 번 한 번
        for (let i = 0; i < n; i++) { const cut = S.low + (S.high - S.low) * Math.exp(-i / R * 5); low += (d[i] - low) * (1 - Math.exp(-6.283 * cut / R)); d[i] = low * Math.min(1, (n - i) / (R * 0.1)); }
      }
    }
    far.buffer = places[name]; farLevel = S.level; open(1);
  }
  let shut = 1; // 밖에서는 1, 방 안에서는 작게
  function open(v = shut) { shut = v; if (farOut) farOut.gain.setTargetAtTime(farLevel * shut * volume, ctx ? ctx.currentTime : 0, 0.15); }

  // 계속 되풀이되는 소리는 끝과 처음의 높이가 달라서 이을 때마다 틱 할 수 있음. 끝 0.02초를 처음 높이로 천천히 맞춤
  const ROUND = ['wind', 'hum', 'fountain', 'city', 'car', 'waves', 'cricket', 'flame'];
  function seam(b) {
    for (let k = 0; k < b.numberOfChannels; k++) { const d = b.getChannelData(k), n = d.length, m = Math.min(n, Math.floor(b.sampleRate * 0.02)), gap = d[0] - d[n - 1]; for (let i = 0; i < m; i++) d[n - 1 - i] += gap * (0.5 + 0.5 * Math.cos(Math.PI * i / m)); }
  }
  const load = (c) => Promise.all(Object.entries(DATA).map(async ([name, text], n) => {
    await new Promise((r) => setTimeout(r, n * 6)); // 한꺼번에 풀면 처음 누를 때 멈칫해서 조금씩
    const raw = atob(text), b = new Uint8Array(raw.length);
    for (let i = 0; i < raw.length; i++) b[i] = raw.charCodeAt(i);
    try { const d = await c.decodeAudioData(b.buffer); if (ROUND.includes(name)) seam(d); buffers[name] = d; } catch (err) { console.warn('소리를 읽지 못했어요', name, err); }
  }));

  // 계산으로 만드는 소리 (made-sounds.js). 하나씩 나눠서 만들어 화면이 멈칫하지 않게 함
  async function make(c) {
    for (const [name, [time, draw, round]] of Object.entries(window.MADE_SOUNDS || {})) {
      await new Promise((r) => setTimeout(r, 25));
      const b = c.createBuffer(1, Math.floor(c.sampleRate * time), c.sampleRate), d = b.getChannelData(0), n = d.length, end = Math.min(n, Math.floor(c.sampleRate * 0.05)); let top = 0;
      draw(d, c.sampleRate); if (!round) for (let i = 0; i < end; i++) d[n - 1 - i] *= i / end; // round: 이어서 되풀이하는 소리는 끝을 줄이지 않음
      for (let i = 0; i < n; i++) top = Math.max(top, Math.abs(d[i])); if (top > 0) for (let i = 0; i < n; i++) d[i] *= 0.8 / top;
      buffers[name] = b;
    }
  }

  // 이름 뒤에 번호가 붙은 것들(ak1, ak2 …)은 번갈아 들려줌
  const last = {};
  function pick(name) {
    if (buffers[name]) return name;
    const all = Object.keys(buffers).filter((k) => k.startsWith(name) && /^\d+$/.test(k.slice(name.length)));
    if (!all.length) return null;
    const rest = all.length > 1 ? all.filter((k) => k !== last[name]) : all;
    return last[name] = rest[Math.floor(Math.random() * rest.length)];
  }

  // vol: 크기, rate: 높낮이, vary: 조금씩 다르게, delay: 기다리는 시간, most: 한꺼번에 겹치는 수, from: { wall: 벽에 막힌 정도 0 ~ 1, far: 거리, side: 왼쪽 -1 ~ 오른쪽 1 }
  function play(name, { vol = 1, rate = 1, vary = 0.03, delay = 0, most = 4, from = null, loop = false, echo = 0 } = {}) {
    if (!ctx) return null;
    const id = pick(name);
    if (!id) return null;
    const now = ctx.currentTime + delay, source = ctx.createBufferSource(), g = ctx.createGain();
    source.buffer = buffers[id]; source.loop = loop;
    source.playbackRate.value = rate * rand(1 - vary, 1 + vary);
    let level = vol * (EVEN[id] || 1) * rand(0.92, 1), node = source, side = null, send = null;
    if (echo && farLevel) { send = ctx.createGain(); send.gain.value = level * echo / (1 + (from ? from.far / 45 : 0)); source.connect(send).connect(far); } // 메아리는 멀어도 덜 작아져서, 먼 총소리는 울림이 더 크게 들림
    if (from) { // 멀수록 작고 먹먹하게
      const wall = from.wall || 0; level *= (1 - 0.32 * wall) / (1 + from.far / 14); // 벽 너머의 소리는 조금 작고 많이 먹먹함
      const low = ctx.createBiquadFilter(); low.type = 'lowpass'; low.frequency.value = Math.max(650, 20000 / (1 + from.far / 7) / (1 + (from.back || 0) * 1.6) / (1 + wall * 5));
      node = node.connect(low);
      if (ctx.createStereoPanner) { const pan = ctx.createStereoPanner(); side = pan.pan; side.value = from.side * 0.7; node = node.connect(pan); }
    }
    g.gain.value = level;
    node.connect(g).connect(master);
    source.start(now);
    const voice = { source, g, side, stop(time = 0.05) { const t = ctx.currentTime; if (send) { send.gain.setValueAtTime(send.gain.value, t); send.gain.linearRampToValueAtTime(0, t + time); } g.gain.cancelScheduledValues(t); g.gain.setValueAtTime(g.gain.value, t); g.gain.linearRampToValueAtTime(0, t + time); try { source.stop(t + time + 0.02); } catch { /* 이미 끝남 */ } } };
    const list = playing[name] ??= [];
    list.push(voice);
    while (list.length > most) list.shift().stop(0.06); // 연달아 쏘면 오래된 울림부터 줄임
    source.onended = () => { const i = list.indexOf(voice); if (i >= 0) list.splice(i, 1); g.disconnect(); send?.disconnect(); };
    return voice;
  }

  // 판을 나가거나 새로 시작할 때, 아직 나고 있거나 곧 나올 소리를 부드럽게 줄임. 바람처럼 이어지는 소리는 그대로 둠
  function clear(time = 0.15) { for (const list of Object.values(playing)) for (const v of [...list]) if (!v.source.loop) v.stop(time); }

  return { prepare, clear,
    start, hush, play, load, make, build, buffers, playing,
    get ctx() { return ctx; }, get out() { return master; },
    set ctx(c) { ctx = c; }, // 시험할 때만 씀
    set room(v) { if (room) room.gain.setTargetAtTime(v, ctx.currentTime, 0.15); },
    set volume(v) { volume = v; if (master) master.gain.value = v; open(); },
    space, open,
  };
};
