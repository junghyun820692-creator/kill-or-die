// 진짜 사람끼리 하는 대전: 방 만들기, 방 번호로 들어오기, 판 진행.
// 화면이나 three.js를 전혀 쓰지 않아서 이 파일만 따로 시험할 수 있음.
// createRoom: 방을 만든 사람의 컴퓨터에서 도는 심판. 체력, 점수, 판의 시작과 끝은 모두 여기서만 정함
// open: 방을 열거나 들어감. 모든 컴퓨터는 심판에게만 말하고, 심판이 다른 사람에게 전해 줌
// createTrack: 1초에 20번 오는 다른 사람의 자리를 부드럽게 이어 줌
(() => {
  const VERSION = 1, RULES = { wins: 5, hp: 150, ready: 3.2, over: 2.8, guard: 1.05, guardWait: 3.6, shield: 500, pick: 20, load: 90, quiet: 15 };
  const SOLID = ['grenade', 'rpg', 'burn', 'flame', 'fuel', 'fist', 'karambit', 'balisong', 'katana', 'scythe', 'chainsaw', 'axe', 'bat', 'shield', 'flashbang', 'freeze']; // 카타나로 튕기거나 방패로 막을 수 없는 것
  const num = (v, a, b, d = 0) => Number.isFinite(v) ? Math.min(b, Math.max(a, v)) : d;
  const point = (p) => Array.isArray(p) && p.length === 3 && p.every((v) => Number.isFinite(v) && Math.abs(v) < 500);
  const nick = (s, d) => String(s ?? '').replace(/[^\p{L}\p{N} _-]/gu, '').trim().slice(0, 8) || d;

  function createRoom({ n, map, maps, send, now = () => performance.now() / 1000, roll = Math.random }) {
    const people = new Map();
    let phase = 'gather', opening = false, until = 0, round = 0, score = [0, 0], fresh = false, order = 0, hostId = null, build;
    const all = (m, but) => { for (const id of people.keys()) if (id !== but) send(id, m); };
    const team = (t) => [...people.values()].filter((p) => p.team === t).sort((a, b) => a.order - b.order);
    const show = () => all({ t: 'room', n, map, host: hostId, phase, people: [...people.values()].map((p) => ({ id: p.id, name: p.name, who: p.who, team: p.team })) });
    const full = () => team(0).length === n && team(1).length === n;

    function join(id, hello) {
      const why = !hello || hello.v !== VERSION || (build ??= hello.build) !== hello.build ? 'old' : people.size >= n * 2 ? 'full' : phase !== 'gather' ? 'busy' : null;
      if (why) { send(id, { t: 'no', why }); return false; }
      const t = team(0).length <= team(1).length ? 0 : 1;
      hostId ??= id; order++;
      people.set(id, { id, order, name: nick(hello.name, `${order}번 사람`), who: ['man', 'woman', 'girl', 'boy', 'hurt', 'varsity'].includes(hello.who) ? hello.who : 'man', team: t, hp: RULES.hp, loaded: false, ready: false, seen: now(), state: null, count: 0, since: 0 });
      send(id, { t: 'you', id }); show();
      return true;
    }
    function move(by, id) { // 팀 바꾸기. 자리가 다 찼으면 방을 만든 사람만 맞바꿀 수 있음
      const p = people.get(id); if (!p || phase !== 'gather' || (by !== id && by !== hostId)) return;
      const other = team(1 - p.team);
      if (other.length >= n) { if (by !== hostId) return; other.at(-1).team = p.team; }
      p.team = 1 - p.team; show();
    }
    function start() {
      phase = 'load'; until = now() + RULES.load; round = 0; score = [0, 0];
      for (const p of people.values()) p.loaded = false;
      all({ t: 'load', map, n });
    }
    function nextRound(first) { // first: 첫 판은 자리를 잡고 무기부터 고른 다음 시작
      round++; opening = !!first; phase = first ? 'pick' : 'ready'; until = now() + (first ? RULES.pick : RULES.ready);
      const slots = {}; for (const t of [0, 1]) team(t).forEach((p, i) => { slots[p.id] = i; });
      for (const p of people.values()) { p.hp = RULES.hp; p.guard = p.again = 0; p.shield = false; p.shieldHp = RULES.shield; p.ready = false; p.state = null; }
      all({ t: 'round', round, pair: round - 1, flip: roll() < 0.5, score, slots, wait: RULES.ready, first: opening });
    }
    function begin() { opening = false; phase = 'ready'; until = now() + RULES.ready; for (const p of people.values()) p.ready = false; all({ t: 'begin', wait: RULES.ready }); }
    function finish(win, why) {
      phase = 'gather'; all({ t: 'end', win, score, why }); show();
    }
    function judge() { // 한 팀이 모두 쓰러지면 그 판이 끝남
      if (phase !== 'fight') return;
      const left = [0, 1].map((t) => team(t).filter((p) => p.hp > 0).length);
      if (left[0] && left[1]) return;
      const win = left[0] ? 0 : 1; score[win]++;
      phase = 'done'; until = now() + RULES.over; all({ t: 'over', round, win, score, last: score[win] >= RULES.wins });
    }
    function hurt(p, amount, by, m) {
      p.hp = Math.max(0, p.hp - amount);
      const at = point(m.at) ? m.at : null;
      all({ t: 'hp', id: p.id, hp: p.hp, by, amount: Math.round(amount), how: String(m.how || '').slice(0, 16), head: !!m.head, at });
      if (p.hp > 0) return;
      all({ t: 'down', id: p.id, by, how: String(m.how || '').slice(0, 16), head: !!m.head });
      judge();
    }
    function receive(id, m) {
      const p = people.get(id); if (!p || !m || typeof m !== 'object') return;
      const t = now(); p.seen = t;
      if (t - p.since > 1) { p.since = t; p.count = 0; }
      if (++p.count > 240) return; // 너무 많이 보내면 그만 들음
      if (['shot', 'throw', 'boom', 'fx', 'hit'].includes(m.t) && JSON.stringify(m).length > 3000) return;
      const live = phase === 'fight' && m.r === round && p.hp > 0;
      switch (m.t) {
        case 'move': move(id, m.id); break;
        case 'map': if (id === hostId && phase === 'gather' && maps.includes(m.map)) { map = m.map; show(); } break;
        case 'start': if (id === hostId && phase === 'gather' && full()) start(); break; // 사람이 다 모여야만 시작함. 빈자리를 AI로 채우지 않음
        case 'loaded': p.loaded = true; break;
        case 'ready': if (phase === 'pick' && !p.ready) { p.ready = true; all({ t: 'wait', left: [...people.values()].filter((q) => !q.ready).length }); } break;
        case 's': if (Array.isArray(m.s) && m.s.length < 40 && m.r === round) { p.state = m.s; fresh = true; } break;
        case 'hit': { const q = people.get(m.id), flying = ['grenade', 'rpg', 'burn'].includes(m.how); if ((live || flying && phase === 'fight' && m.r === round) && q && q.team !== p.team && q.hp > 0 && m.amount > 0) {
          const amount = num(m.amount, 0, 400);
          const a = q.state, b = p.state, x = a && b ? b[1] - a[1] : 0, z = a && b ? b[3] - a[3] : 0; // 방패는 들고 있는 사람의 앞쪽만 막음
          if (q.shield && q.shieldHp > 0 && live && a && b && !SOLID.includes(String(m.how)) && (-Math.sin(a[4]) * x - Math.cos(a[4]) * z) / (Math.hypot(x, z) || 1) > 0.5) { q.shieldHp = Math.max(0, q.shieldHp - amount); all({ t: 'block', id: q.id, by: id, left: q.shieldHp }); }
          else if (q.guard > t && live && !SOLID.includes(String(m.how))) { all({ t: 'parry', id: q.id, by: id, hp: q.hp }); hurt(p, amount, q.id, { how: 'katana' }); } else hurt(q, amount, id, m); // 카타나로 튕기는 중이면 쏜 사람이 맞음
        } break; }
        case 'guard': if (m.k === 'shield') { if (m.r === round) p.shield = !!m.on; } else if (m.off) p.guard = 0; else if (live && t >= (p.again || 0)) { p.guard = t + RULES.guard; p.again = t + RULES.guardWait; } break;
        case 'self': if (live && m.amount > 0) hurt(p, num(m.amount, 0, 400), null, m); break;
        case 'fx': { const q = people.get(m.id); if (live && q && q.team !== p.team && q.hp > 0 && !(m.k === 'lift' && q.guard > t)) send(q.id, { ...m, from: id }); break; }
        case 'shot': case 'throw': if (live) all({ ...m, from: id }, id); break;
        case 'boom': if (phase === 'fight' && m.r === round) all({ ...m, from: id }, id); break; // 던진 사람이 먼저 쓰러져도 수류탄은 터짐
      }
    }
    function leave(id) {
      const p = people.get(id); if (!p) return;
      people.delete(id); all({ t: 'left', id, name: p.name });
      if (phase === 'gather') { show(); return; }
      if (phase === 'load') { phase = 'gather'; all({ t: 'back' }); show(); return; } // 시작하기 전에 누가 나가면 다시 모임
      if (!team(0).length || !team(1).length) { if (people.size) finish(team(0).length ? 0 : 1, 'left'); return; }
      judge();
    }
    function tick() {
      const t = now();
      for (const p of [...people.values()]) if (p.id !== hostId && t - p.seen > RULES.quiet) { send(p.id, { t: 'no', why: 'quiet' }); leave(p.id); }
      if (phase === 'load' && ([...people.values()].every((p) => p.loaded))) nextRound(true);
      else if (phase === 'load' && t > until) { for (const p of [...people.values()]) if (!p.loaded) { send(p.id, { t: 'no', why: 'slow' }); leave(p.id); } }
      else if (phase === 'ready' && t > until) { phase = 'fight'; all({ t: 'go', round }); }
      else if (phase === 'done' && t > until) {
        if (Math.max(...score) >= RULES.wins) finish(score[0] > score[1] ? 0 : 1);
        else { phase = 'pick'; until = t + RULES.pick; all({ t: 'pick', score, wait: RULES.pick }); }
      } else if (phase === 'pick' && (t > until || [...people.values()].every((p) => p.ready))) { if (opening) begin(); else nextRound(); }
      if (fresh) { fresh = false; const s = {}; for (const p of people.values()) if (p.state) s[p.id] = p.state; all({ t: 'all', r: round, s }); }
    }
    return { join, receive, leave, tick, get phase() { return phase; }, get score() { return score; }, get round() { return round; }, people, size: () => people.size };
  }

  // 상태 배열의 앞 여섯 칸은 이어 붙이는 값: [보낸 쪽 시계, x, y, z, 좌우, 위아래, ...나머지는 가장 가까운 값을 그대로]
  function createTrack(delay = 0.11) {
    const list = []; let skew = null;
    const turn = (a, b, k) => a + Math.atan2(Math.sin(b - a), Math.cos(b - a)) * k;
    return {
      push(s, now) {
        if (!Array.isArray(s) || !s.slice(0, 6).every(Number.isFinite) || (list.length && s[0] <= list.at(-1)[0])) return;
        const d = now - s[0]; skew = skew === null || d < skew ? d : skew + (d - skew) * 0.02; // 가장 빨리 온 것에 맞추고, 길이 느려지면 천천히 따라감
        list.push(s); if (list.length > 40) list.shift();
      },
      clear() { list.length = 0; skew = null; },
      at(now) {
        if (!list.length) return null;
        const t = now - skew - delay; while (list.length > 2 && list[1][0] <= t) list.shift();
        const a = list[0], b = list[1]; if (!b || t <= a[0]) return a;
        const k = Math.min(1, (t - a[0]) / (b[0] - a[0])), far = Math.hypot(b[1] - a[1], b[2] - a[2], b[3] - a[3]) > 6; if (far) return k < 1 ? a : b; // 새 자리로 옮긴 것
        const o = (k < 0.5 ? a : b).slice(); for (const i of [1, 2, 3]) o[i] = a[i] + (b[i] - a[i]) * k; o[4] = turn(a[4], b[4], k); o[5] = a[5] + (b[5] - a[5]) * k;
        return o;
      },
      get last() { return list.at(-1); },
    };
  }

  // ---------- 컴퓨터끼리 잇기 (PeerJS). 게임 내용은 컴퓨터끼리 바로 오가고, 서로 찾을 때만 공짜 안내 서버를 씀 ----------
  const WHY = {
    old: '게임의 고친 때가 서로 달라요. 둘 다 새로고침(F5)해 주세요.', full: '방이 벌써 꽉 찼어요.', busy: '벌써 싸우고 있는 방이에요. 끝나면 다시 들어와 보세요.',
    quiet: '연결이 끊어졌어요.', slow: '맵을 준비하는 데 너무 오래 걸려서 방에서 나왔어요.', none: '그 번호의 방이 없어요. 번호를 다시 확인해 주세요.',
    net: '사람을 이어 주는 곳에 닿지 못했어요. 인터넷을 확인하고 다시 해 보세요.', wall: '친구 컴퓨터와 이어지지 않아요. 집 인터넷이 막고 있을 수 있어요.', gone: '방을 만든 사람이 나가서 방이 닫혔어요.', block: '여기에서는 다른 컴퓨터와 이을 수 없어요.',
  };
  const PREFIX = 'junigame-kd1-', LIB = 'https://cdn.jsdelivr.net/npm/peerjs@1.5.5/dist/peerjs.min.js';
  const newCode = () => String(100000 + crypto.getRandomValues(new Uint32Array(1))[0] % 900000);
  let loading = null;
  function library() {
    if (window.Peer) return Promise.resolve(window.Peer);
    if (typeof RTCPeerConnection === 'undefined') return Promise.reject(Object.assign(new Error('block'), { why: 'block' }));
    return loading ??= new Promise((ok, no) => {
      const s = document.createElement('script'); s.src = LIB; s.onload = () => ok(window.Peer); s.onerror = () => { loading = null; s.remove(); no(Object.assign(new Error('net'), { why: 'net' })); }; document.head.append(s);
    });
  }
  const say = (e) => ({ 'peer-unavailable': 'none', 'browser-incompatible': 'block', webrtc: 'wall' })[e && e.type] || e?.why || 'net';

  // me: { name, who }, on(message): 심판이 보낸 말, closed(까닭): 방이 닫히거나 끊겼을 때 한 번
  async function open({ host, code, n, map, maps, me, on, closed }) {
    const Peer = await library(), hello = { t: 'hi', v: VERSION, name: me.name, who: me.who, build: me.build };
    let over = false, peer = null, timers = [];
    const shut = (why) => { if (over) return; over = true; timers.forEach(clearInterval); setTimeout(() => { try { peer?.destroy(); } catch { /* 벌써 닫힘 */ } }, 150); if (why) closed(WHY[why] || WHY.net); };
    const later = (f) => queueMicrotask(() => { if (!over) f(); });

    if (host) {
      for (let tries = 0; ; tries++) {
        code = newCode();
        try { peer = await new Promise((ok, no) => { const p = new Peer(PREFIX + code), t = setTimeout(() => { p.destroy(); no({ why: 'net' }); }, 15000); p.once('open', () => { clearTimeout(t); ok(p); }); p.once('error', (e) => { clearTimeout(t); p.destroy(); no(e); }); }); break; } catch (e) { if (e.type !== 'unavailable-id' || tries > 3) throw { why: say(e) }; }
      }
      const wires = new Map(); let count = 0;
      const room = createRoom({ n, map, maps, send: (id, m) => { if (id === 'h') later(() => on(m)); else { const w = wires.get(id); if (w?.open) w.send(m); } } });
      room.join('h', hello);
      peer.on('connection', (w) => {
        if (wires.size >= 12) { w.close(); return; }
        const id = 'p' + ++count; wires.set(id, w); let inside = false;
        const bye = () => { wires.delete(id); if (inside) { inside = false; room.leave(id); } };
        w.on('data', (m) => {
          if (over || !m || typeof m !== 'object') return;
          if (m.t === 'hi') { if (!inside) { inside = room.join(id, m); if (!inside) setTimeout(() => w.close(), 600); } }
          else if (m.t === 'bye') { bye(); w.close(); }
          else if (inside) room.receive(id, m);
        });
        w.on('close', bye); w.on('error', bye);
        setTimeout(() => { if (!inside) { wires.delete(id); w.close(); } }, 20000);
      });
      peer.on('disconnected', () => { if (!over) setTimeout(() => { if (!over && !peer.destroyed) try { peer.reconnect(); } catch { /* 다음에 다시 */ } }, 2000); }); // 안내 서버와 끊겨도 싸우던 사람끼리는 그대로 이어져 있음
      peer.on('error', () => { /* 한 사람과 잇지 못한 것. 방은 그대로 둠 */ });
      timers.push(setInterval(() => room.tick(), 50), setInterval(() => { for (const w of wires.values()) if (w.open) w.send({ t: 'ping' }); }, 2000));
      return { code, host: true, room, send: (m) => { if (!over) room.receive('h', m); }, leave() { for (const w of wires.values()) if (w.open) w.send({ t: 'no', why: 'gone' }); shut(null); } };
    }

    const wire = await new Promise((ok, no) => {
      peer = new Peer(); let w = null;
      const t = setTimeout(() => { const met = !!w; peer.destroy(); no({ why: met ? 'wall' : 'net' }); }, 20000), fail = (e) => { clearTimeout(t); peer.destroy(); no({ why: say(e) }); };
      peer.once('open', () => { w = peer.connect(PREFIX + code, { reliable: true, serialization: 'json' }); w.once('open', () => { clearTimeout(t); ok(w); }); w.once('error', fail); });
      peer.on('error', (e) => { if (!w?.open) fail(e); });
    });
    let heard = Date.now();
    wire.on('data', (m) => { if (over || !m || typeof m !== 'object') return; heard = Date.now(); if (m.t === 'ping') return; if (m.t === 'no') { shut(WHY[m.why] ? m.why : 'net'); return; } on(m); });
    wire.on('close', () => shut('gone')); wire.on('error', () => shut('quiet'));
    timers.push(setInterval(() => { if (wire.open) wire.send({ t: 'ping' }); if (Date.now() - heard > RULES.quiet * 1000) shut('quiet'); }, 2000));
    wire.send(hello);
    return { code, host: false, send: (m) => { if (!over && wire.open) wire.send(m); }, leave() { if (wire.open) wire.send({ t: 'bye' }); shut(null); } };
  }

  window.Together = { VERSION, RULES, WHY, nick, createRoom, createTrack, open };
})();
