// 예전 주소에서 쓰던 포인트, 산 무기, 레벨을 이 주소로 옮겨 옴. game.js보다 먼저 불러서 저장해 둠
// 주소 뒤의 #save=... 에 들어 있고, 읽고 나면 주소창에서 지움. 지금 가진 것보다 줄어들지는 않음
(() => {
  const MAKER = 'ef978e628853bc42c32941cc0205630465b74237047532129c4e6d4cda53d53e'; // 만든 사람 열쇠를 알아보는 값. 열쇠 자체는 여기에 없음
  const get = (k) => { try { return localStorage.getItem('junigame.' + k); } catch { return null; } };
  const put = (k, v) => { try { localStorage.setItem('junigame.' + k, v); return true; } catch { return false; } };
  const read = (s) => { try { return JSON.parse(s); } catch { return null; } };
  const whole = (v) => Math.min(1e15, Math.max(0, Math.floor(Number(v) || 0)));
  const plain = (o) => o && typeof o === 'object' && !Array.isArray(o) ? o : {};
  let note = '';
  function take() {
    const all = new URLSearchParams(location.hash.slice(1)), code = all.get('save'), key = all.get('maker');
    if (!code && !key) return false;
    history.replaceState(null, '', location.pathname + location.search);
    if (key && /^[\w-]{10,80}$/.test(key)) { put('maker', key); note = '만든 사람으로 들어왔어요!'; }
    const d = code && read((() => { try { return decodeURIComponent(atob(code.replace(/-/g, '+').replace(/_/g, '/'))); } catch { return ''; } })());
    if (d && typeof d === 'object') {
      for (const k of ['points', 'best', 'levelgift']) put(k, Math.max(whole(get(k)), whole(d[k])));
      const ids = [].concat(read(get('owned')) || [], read(d.owned) || []).filter((id) => typeof id === 'string' && /^\w{1,20}$/.test(id));
      put('owned', JSON.stringify([...new Set(ids)]));
      const mine = plain(read(get('missions'))), came = plain(read(d.missions)), rank = (o) => whole(o.set) * 1000 + Object.keys(o).length, best = rank(came) >= rank(mine) ? came : mine, out = {};
      for (const k of Object.keys(best)) if (/^\w{1,20}$/.test(k)) out[k] = whole(best[k]);
      put('missions', JSON.stringify(out));
      for (const k of ['loadout', 'duel', 'daily', 'character', 'map', 'view', 'sens', 'aimsens', 'fov', 'volume', 'rawmouse', 'quality', 'weapon']) if (typeof d[k] === 'string' && d[k].length < 600) put(k, d[k]);
      note = '포인트와 무기를 옮겨 왔어요!';
    } else if (code) note = '옮기는 주소가 잘려 있어요. 예전 게임에서 다시 복사해 주세요.';
    return true;
  }
  take();
  addEventListener('hashchange', () => { if (take()) location.reload(); });
  async function maker() { // 열쇠를 가진 브라우저인지
    const key = get('maker'); if (!key || !window.crypto || !crypto.subtle) return false;
    const h = new Uint8Array(await crypto.subtle.digest('SHA-256', new TextEncoder().encode(key)));
    return [...h].map((b) => b.toString(16).padStart(2, '0')).join('') === MAKER;
  }
  window.Carry = { maker, get note() { return note; } };
})();
