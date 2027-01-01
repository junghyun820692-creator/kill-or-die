// 그림 파일을 뒤에서 여러 개씩 미리 풀어 두는 도구. 그래픽 카드로 보낼 때 하나씩 풀면 게임이 켜지는 시간이 길어짐
window.PICTURES = (() => {
  const open = []; // 아직 그래픽 카드로 보내지 않은, 풀어 둔 그림
  // url: 'data:...' 그림, flip: 위아래를 뒤집어 쓰는 그림인지 (텍스처의 flipY와 같아야 함)
  async function texture(THREE, url, flip = true) {
    const img = new Image(), loaded = new Promise((ok, no) => { img.onload = ok; img.onerror = () => no(new Error('그림을 읽지 못했어요')); }); img.src = url;
    let bitmap = null;
    try {
      const at = url.indexOf(','), raw = atob(url.slice(at + 1)), b = new Uint8Array(raw.length); for (let i = 0; i < raw.length; i++) b[i] = raw.charCodeAt(i);
      bitmap = await createImageBitmap(new Blob([b], { type: url.slice(5, url.indexOf(';')) }), { imageOrientation: flip ? 'flipY' : 'none', premultiplyAlpha: 'none', colorSpaceConversion: 'none' });
    } catch { /* 이 방법이 안 되는 브라우저에서는 그림을 그대로 씀 */ }
    await loaded;
    const t = new THREE.Texture(bitmap || img); t.flipY = flip;
    if (bitmap) open.push([t.source, img, bitmap]);
    return t;
  }
  // 다 보낸 뒤에는 풀어 둔 것을 버려서 메모리를 아낌. 다시 보낼 일이 생기면 원래 그림을 씀
  function release() { for (const [source, img, bitmap] of open.splice(0)) { source.data = img; bitmap.close(); } }
  return { texture, release };
})();
