// 준이 게임
// 3D 그리기는 three.js를 인터넷에서 불러와서 씁니다.

// ===== 여기 숫자를 바꾸면 게임이 달라져요! =====
const SETTINGS = {
  rounds: 5,           // 한 판의 라운드 수
  winPoints: 10,       // 마지막 라운드까지 끝내면 받는 포인트
  duelPoints: 10,      // 1:1 대전에서 이기면 받는 포인트
  playerHp: 150,
  walkSpeed: 5.5,
  runSpeed: 9,
  crouchSpeed: 3,
  slideSpeed: 17,      // 미끄러지기 시작 빠르기
  slideTime: 0.95,     // 미끄러지는 시간(초)
  climbSpeed: 3.2,     // 벽을 타고 오르는 빠르기
  climbTime: 2.6,      // 한 번에 벽에 매달려 있을 수 있는 시간(초)
  highTime: 6,         // 좀비가 못 오는 높은 곳에 서 있을 수 있는 시간(초)
  jumpPower: 8,
  gravity: 20,
  fallGravity: 28, // 떨어질 때는 더 무겁게
  punchRange: 2,       // 주먹이 닿는 거리
  grenadeRadius: 4.5,  // 수류탄이 터지는 범위
  thirdPersonDistance: 4.2, // 3인칭 카메라 거리
};
// 숫자키 1~4 순서.
// magazine: 탄창(없으면 총알 무한), reserve: 남은 총알(라운드마다 채워짐), reload: 재장전 시간, emptyReload: 다 쓴 뒤 재장전 시간
// delay: 공격 사이 시간, auto: 누르고 있으면 계속 공격, spread: 퍼짐, aimSpread: 조준할 때 퍼짐, equip: 꺼내는 시간, move: 들고 있을 때 빠르기
// far: 멀면 약해짐(미터), pierce: 뚫는 수(true면 전부), burst: 한 번에 나가는 총알, recharge: 한 개가 다시 채워지는 시간, regen: 1초에 채워지는 양
// 라이벌과 같은 무기는 라이벌의 숫자를 넣었어요. 라이벌의 거리 1칸(stud)은 0.28미터로 계산했어요.
const WEAPONS = [
  { id: 'rifle', name: 'AK-47', magazine: 20, reserve: 100, reload: 1.56, equip: 0.65, delay: 0.1, damage: 12, headDamage: 15, spread: 0.0175, aimSpread: 0, move: 0.9, far: { from: 14, to: 42, damage: 6 }, auto: true },
  { id: 'pistol', name: '콜트 M1911', magazine: 10, reserve: 90, reload: 1, equip: 0.13, delay: 0.13, damage: 12, headDamage: 15, spread: 0.006, aimSpread: 0, far: { from: 14, to: 35, damage: 3 }, auto: false },
  { id: 'fist', name: '주먹', delay: 0.35, damage: 30, move: 1.05, note: '맞은 적을 뒤로 밀어냄', auto: true },
  { id: 'grenade', name: '수류탄', magazine: 1, recharge: 30, fuse: 2, delay: 0.7, damage: 75, note: '30초마다 다시 채워짐', auto: false },
];
// 상점에서 포인트로 사는 무기. 한 줄 추가하면 상점에 바로 나와요.
// price: 가격(포인트), slot: 들어갈 칸(1~4), look: 생김새, note: 상점에 보이는 설명
const MADE = '1월 2일 15:02'; // 마지막으로 고친 때. 화면 오른쪽 위에 작게 보임. 고칠 때마다 바꿀 것
const SHOP_WEAPONS = [
  { id: 'karambit', name: '카람빗', price: 30, slot: 3, look: 'karambit', delay: 0.6, damage: 40, move: 1.1, heavy: { damage: 40, back: 150, delay: 1.25, range: 2.3 }, alt: 'heavy', note: '오른쪽 클릭: 센 공격, 등 뒤에서는 150', auto: true },
  { id: 'balisong', name: '발리송', price: 30, slot: 3, look: 'balisong', delay: 0.6, damage: 40, move: 1.1, heavy: { damage: 40, back: 150, delay: 1.25, range: 2.3 }, alt: 'flip', note: '오른쪽 클릭: 돌리기, 돌리면서 왼쪽 클릭: 센 공격, 등 뒤에서는 150', auto: true },
  { id: 'katana', name: '카타나', price: 200, slot: 3, look: 'katana', delay: 0.7, damage: 45, move: 1, range: 2.7, parry: { time: 1, wait: 4 }, alt: 'parry', note: '칼보다 멀리 벰 · 오른쪽 클릭: 1초 동안 총알 튕겨 내기', auto: true },
  { id: 'scythe', name: '큰 낫', price: 200, slot: 3, look: 'scythe', delay: 0.7, damage: 35, move: 1, range: 2.9, cone: 0.15, sweep: true, windup: 0.13, quick: 0.5, alt: 'dash', skill: { name: '돌진', wait: 4, speed: 19 }, note: '넓게 휘둘러 여러 명을 벰 · 오른쪽 클릭: 앞으로 돌진 (4초마다)', auto: true },
  { id: 'chainsaw', name: '전기톱', price: 250, slot: 3, look: 'chainsaw', delay: 0.1, damage: 10, move: 0.9, range: 2.4, saw: 40, quick: 0.5, alt: 'rev', skill: { name: '질주', wait: 6, time: 1.5, speed: 1.75 }, note: '누르고 있으면 1초에 10번 벰 · 소리가 커서 상대가 알아챔 · 오른쪽 클릭: 잠깐 빨리 달리기 (6초마다)', auto: true },
  { id: 'axe', name: '도끼', price: 150, slot: 3, look: 'axe', delay: 1.2, damage: 95, move: 0.9, range: 2.5, windup: 0.32, quick: 0.66, alt: 'spin', skill: { name: '돌려 베기', wait: 4 }, heavy: { damage: 30, delay: 1.1, range: 3.2, cone: -1.1 }, note: '느리지만 아주 셈 · 오른쪽 클릭: 둘레를 모두 벰 (30, 4초마다)', auto: true },
  { id: 'bat', name: '못 박힌 방망이', price: 100, slot: 3, look: 'bat', delay: 0.8, damage: 35, move: 1, range: 2.5, windup: 0.15, quick: 0.5, push: 15, note: '맞은 상대가 뒤로 날아감', auto: true },
  { id: 'shield', name: '방패', price: 200, slot: 3, look: 'shield', delay: 0.7, damage: 25, move: 0.9, range: 2.5, windup: 0.1, quick: 0.45, push: 10, shield: 500, note: '들고 있으면 앞에서 오는 총알을 막음 (500까지) · 폭발과 불은 못 막음 · 왼쪽 클릭: 밀치기', auto: true },
  { id: 'flashbang', name: '섬광탄', price: 100, slot: 4, look: 'flashbang', magazine: 2, fuse: 1.5, delay: 0.5, damage: 1, blind: 4, reach: 20, note: '4초 동안 앞을 못 보게 함 · 나도 조심', auto: false },
  { id: 'freeze', name: '얼음총', price: 100, slot: 4, look: 'freeze', magazine: 1, delay: 0.5, damage: 0, impact: true, throwSpeed: 15, radius: 2.8, freeze: 4, slow: 2, note: '4초 동안 얼리고 2초 동안 느리게', auto: false },
  { id: 'burst', name: '파마스', price: 150, slot: 1, look: 'burst', magazine: 15, reserve: 60, reload: 2.8, equip: 0.65, delay: 0.6, damage: 20, headDamage: 25, spread: 0.035, aimSpread: 0, move: 0.9, far: { from: 21, to: 56, damage: 5 }, burst: { count: 3, gap: 0.08 }, note: '한 번에 3발', auto: false },
  { id: 'revolver', name: '콜트 파이슨', price: 150, slot: 2, look: 'revolver', magazine: 6, reserve: 36, reload: 1.5, equip: 0.45, delay: 0.4, damage: 30, headDamage: 40, spread: 0.006, move: 0.95, far: { from: 21, to: 56, damage: 15 }, alt: 'fan', fan: { gap: 0.15, spread: 0.09 }, note: '오른쪽 클릭: 남은 총알 한꺼번에 쏘기', auto: false },
  { id: 'rpg', name: 'RPG-7', price: 400, slot: 1, look: 'rpg', magazine: 1, reserve: 14, reload: 1.04, equip: 0.65, delay: 0.25, damage: 100, splash: 50, radius: 4.5, speed: 28, move: 0.85, fire: 'rocket', note: '맞으면 폭발 · 발밑에 쏘면 높이 점프', auto: false },
  { id: 'sniper', name: '모신나강', price: 200, slot: 1, look: 'sniper', magazine: 4, reserve: 12, reload: 1.8, emptyReload: 2.13, equip: 1.15, delay: 1.5, damage: 50, headDamage: 150, spread: 0.26, aimSpread: 0, move: 0.8, pierce: true, scope: 4, note: '4배 조준경 저격총 · 적을 뚫음', auto: false },
  { id: 'shotgun', name: '레밍턴 M870', price: 300, slot: 1, look: 'shotgun', magazine: 7, reserve: 35, reload: 0.77, shell: true, equip: 0.65, delay: 0.7, damage: 8, headDamage: 12, pellets: 10, spread: 0.114, aimSpread: 0.114, far: { from: 2.8, to: 14, damage: 4.5 }, pierce: 2, note: '샷건 · 한 번에 10알 · 가까울수록 셈', auto: false },
  { id: 'minigun', name: 'M134 미니건', price: 900, slot: 1, look: 'minigun', magazine: 300, equip: 0.65, delay: 0.05, damage: 8, headDamage: 10, spread: 0.035, aimSpread: 0.0175, move: 0.75, warm: 0.8, spinMove: 0.5, far: { from: 14, to: 56, damage: 5 }, pierce: 2, note: '아주 빠름 · 적을 뚫음', auto: true },
  { id: 'gravity', name: '중력총', price: 600, slot: 2, look: 'gravity', magazine: 5, reserve: 20, reload: 2, delay: 1, damage: 10, headDamage: 10, spread: 0.004, aimSpread: 0, lift: 3, liftWait: 3, beam: true, note: '맞은 상대가 3초 동안 공중에 뜸', auto: false },
  { id: 'laser', name: '레이저총', price: 1e65, priceText: '99999999999999999999999999999999999999999999999999999999999999999', maker: true, slot: 1, look: 'laser', delay: 0.1, damage: 14, headDamage: 20, spread: 0.004, aimSpread: 0, beam: true, auto: true },
  { id: 'flame', name: '화염방사기', price: 900, slot: 1, look: 'flame', magazine: 100, regen: 12, delay: 0.15, damage: 8.5, move: 0.95, fire: 'flame', range: 7.3, burn: 25, burnTime: 3, alt: 'air', airDelay: 4, note: '불이 붙음 · 오른쪽 클릭: 바람으로 밀기', auto: true },
  // 실제로 있는 총을 더 넣은 것
  { id: 'makarov', name: '마카로프', price: 50, slot: 2, look: 'makarov', magazine: 8, reserve: 64, reload: 1.1, equip: 0.2, delay: 0.16, damage: 16, headDamage: 22, spread: 0.008, aimSpread: 0, far: { from: 14, to: 35, damage: 6 }, note: '작고 빨리 꺼냄', auto: false },
  { id: 'luger', name: '루거 P08', price: 80, slot: 2, look: 'luger', magazine: 8, reserve: 64, reload: 1.2, equip: 0.25, delay: 0.18, damage: 20, headDamage: 28, spread: 0.005, aimSpread: 0, far: { from: 18, to: 45, damage: 9 }, note: '정확한 옛날 권총', auto: false },
  { id: 'glock', name: '글록 18', price: 200, slot: 2, look: 'glock', magazine: 20, reserve: 120, reload: 1.2, equip: 0.2, delay: 0.06, damage: 7, headDamage: 10, spread: 0.035, aimSpread: 0.015, far: { from: 12, to: 32, damage: 3 }, note: '누르고 있으면 계속 나가는 권총', auto: true },
  { id: 'deagle', name: '데저트 이글', price: 300, slot: 2, look: 'deagle', magazine: 7, reserve: 35, reload: 1.5, equip: 0.45, delay: 0.3, damage: 45, headDamage: 70, spread: 0.012, aimSpread: 0, move: 0.95, far: { from: 21, to: 56, damage: 25 }, note: '아주 센 권총', auto: false },
  { id: 'm3', name: 'M3 그리스건', price: 100, slot: 1, look: 'm3', magazine: 30, reserve: 120, reload: 1.9, equip: 0.5, delay: 0.135, damage: 14, headDamage: 18, spread: 0.03, aimSpread: 0.01, move: 0.98, far: { from: 12, to: 35, damage: 6 }, note: '느리지만 묵직함', auto: true },
  { id: 'uzi', name: '우지', price: 150, slot: 1, look: 'uzi', magazine: 32, reserve: 160, reload: 1.6, equip: 0.4, delay: 0.075, damage: 9, headDamage: 12, spread: 0.042, aimSpread: 0.018, move: 1, far: { from: 10, to: 32, damage: 4 }, note: '가까이서 빠르게', auto: true },
  { id: 'mp5', name: 'MP5', price: 200, slot: 1, look: 'mp5', magazine: 30, reserve: 150, reload: 1.6, equip: 0.45, delay: 0.075, damage: 10, headDamage: 14, spread: 0.024, aimSpread: 0.005, move: 1, far: { from: 14, to: 40, damage: 5 }, note: '가볍고 잘 맞음', auto: true },
  { id: 'suomi', name: '수오미 KP-31', price: 250, slot: 1, look: 'suomi', magazine: 71, reserve: 213, reload: 2.6, equip: 0.6, delay: 0.07, damage: 9, headDamage: 12, spread: 0.03, aimSpread: 0.01, move: 0.9, far: { from: 14, to: 40, damage: 5 }, note: '둥근 탄창에 71발', auto: true },
  { id: 'm4a1', name: 'M4A1', price: 250, slot: 1, look: 'm4a1', magazine: 30, reserve: 150, reload: 1.6, equip: 0.6, delay: 0.08, damage: 12, headDamage: 16, spread: 0.015, aimSpread: 0, move: 0.92, far: { from: 18, to: 50, damage: 7 }, note: '빠르고 정확함', auto: true },
  { id: 'p90', name: 'P90', price: 350, slot: 1, look: 'p90', magazine: 50, reserve: 200, reload: 1.9, equip: 0.5, delay: 0.066, damage: 10, headDamage: 13, spread: 0.026, aimSpread: 0.006, move: 1, far: { from: 14, to: 45, damage: 6 }, note: '위에 얹은 탄창 · 아주 빠름', auto: true },
  { id: 'scar', name: 'SCAR-L', price: 350, slot: 1, look: 'scar', magazine: 30, reserve: 120, reload: 1.8, equip: 0.65, delay: 0.11, damage: 18, headDamage: 25, spread: 0.016, aimSpread: 0, move: 0.9, far: { from: 21, to: 60, damage: 11 }, note: '한 발이 센 소총', auto: true },
  { id: 'm700', name: '레밍턴 M700', price: 180, slot: 1, look: 'm700', magazine: 5, reserve: 15, reload: 1.9, equip: 1, delay: 1.2, damage: 45, headDamage: 120, spread: 0.2, aimSpread: 0, move: 0.85, pierce: true, scope: 3, note: '3배 조준경 · 가벼운 저격총', auto: false },
  { id: 'awm', name: 'AWM', price: 450, slot: 1, look: 'awm', magazine: 5, reserve: 20, reload: 2.2, equip: 1.2, delay: 1.6, damage: 90, headDamage: 250, spread: 0.26, aimSpread: 0, move: 0.78, pierce: true, scope: 6, note: '6배 조준경 · 아주 센 저격총', auto: false },
  { id: 'kar98k', name: 'Kar98k', price: 250, slot: 1, look: 'kar98k', magazine: 5, reserve: 20, reload: 2, equip: 1.05, delay: 1.35, damage: 60, headDamage: 170, spread: 0.22, aimSpread: 0, move: 0.84, pierce: true, scope: 4, note: '4배 조준경 · 한 발씩 쏘는 옛날 저격총', auto: false },
  { id: 'vss', name: 'VSS 빈토레즈', price: 300, slot: 1, look: 'vss', magazine: 10, reserve: 50, reload: 1.8, equip: 0.7, delay: 0.12, damage: 24, headDamage: 48, spread: 0.06, aimSpread: 0.002, move: 0.93, pierce: 2, scope: 3, note: '3배 조준경 · 소리가 작고 이어서 쏘는 저격총', auto: true },
  { id: 'svd', name: '드라구노프 SVD', price: 350, slot: 1, look: 'svd', magazine: 10, reserve: 30, reload: 2, equip: 0.95, delay: 0.4, damage: 42, headDamage: 110, spread: 0.18, aimSpread: 0, move: 0.84, pierce: true, scope: 4, note: '4배 조준경 · 빨리 쏘는 저격총', auto: false },
  { id: 'wa2000', name: '발터 WA2000', price: 400, slot: 1, look: 'wa2000', magazine: 6, reserve: 24, reload: 1.9, equip: 0.9, delay: 0.32, damage: 48, headDamage: 130, spread: 0.16, aimSpread: 0, move: 0.86, pierce: true, scope: 5, note: '5배 조준경 · 짧고 빠른 저격총', auto: false },
  { id: 'm200', name: '체이탁 M200', price: 550, slot: 1, look: 'm200', magazine: 7, reserve: 14, reload: 2.4, equip: 1.3, delay: 1.7, damage: 110, headDamage: 300, spread: 0.28, aimSpread: 0, move: 0.74, pierce: true, scope: 8, note: '8배 조준경 · 아주 멀리 보는 저격총', auto: false },
  { id: 'barrett', name: '바렛 M82', price: 650, slot: 1, look: 'barrett', magazine: 10, reserve: 20, reload: 3, equip: 1.4, delay: 0.85, damage: 120, headDamage: 300, spread: 0.3, aimSpread: 0, move: 0.68, pierce: true, scope: 6, note: '6배 조준경 · 가장 세고 무거운 저격총', auto: false },
  { id: 'm249', name: 'M249', price: 550, slot: 1, look: 'm249', magazine: 100, reserve: 200, reload: 4, equip: 0.9, delay: 0.075, damage: 12, headDamage: 16, spread: 0.036, aimSpread: 0.014, move: 0.75, far: { from: 21, to: 60, damage: 8 }, note: '100발을 이어서 쏘는 기관총', auto: true },
];
// 게임에서 뺀 무기. 이미 산 사람은 포인트를 돌려받아요. 되살리려면 생김새(guns.js)를 새로 만들고 SHOP_WEAPONS로 줄을 옮기면 돼요.
const REMOVED_WEAPONS = [
  { id: 'warper', name: '순간이동총', price: 700, slot: 2, look: 'warper', delay: 0.25, damage: 0, fire: 'portal', alt: 'portal', note: '왼쪽과 오른쪽 클릭으로 문 두 개를 열고 오가기', auto: true },
];
WEAPONS.forEach((w, i) => { w.slot = i + 1; w.look = w.id; });
const LONG_GUNS = ['rifle', 'burst', 'sniper', 'laser', 'minigun', 'flame', 'rpg', 'shotgun', 'm3', 'uzi', 'mp5', 'suomi', 'm4a1', 'p90', 'scar', 'm700', 'awm', 'm249', 'kar98k', 'vss', 'svd', 'wa2000', 'm200', 'barrett']; // 두 손으로 드는 총
const HAND_GUNS = ['pistol', 'revolver', 'gravity', 'freeze', 'makarov', 'luger', 'glock', 'deagle']; // 권총처럼 드는 총
const ALL_WEAPONS = [...WEAPONS, ...SHOP_WEAPONS];
const SWINGS = ['katana', 'scythe', 'chainsaw', 'axe', 'bat', 'shield']; // 두 손으로 드는 근접 무기 (melee.js)
const weaponStats = (w) => [w.damage > 1 && `공격력 ${w.damage}${w.pellets ? '×' + w.pellets : ''}`, w.headDamage > w.damage && `머리 ${w.headDamage}`, w.magazine ? `${w.magazine}${w.slot === 4 ? '개' : '발'}` : w.slot === 3 ? '' : '총알 무한', w.note].filter(Boolean).join(' · ');
// 추가 미션 5개. 하나 깰 때마다 레벨이 1 올라요. 다섯 개를 다 깨면 처음부터 다시 할 수 있어서 레벨이 계속 올라요.
const MISSIONS = [
  { id: 'kill', text: '적 15마리 물리치기', goal: 15 },
  { id: 'head', text: '헤드샷으로 5마리 물리치기', goal: 5 },
  { id: 'fist', text: '주먹으로 3마리 물리치기', goal: 3 },
  { id: 'grenade', text: '수류탄으로 5마리 물리치기', goal: 5 },
  { id: 'wave', text: '3라운드 성공하기', goal: 3 },
];
// 오늘의 임무. 날마다 이 중에서 3개가 나오고, 하나 끝낼 때마다 DAILY_POINTS 만큼 포인트를 받아요.
const DAILY_POINTS = 5;
const DAILY = [
  { id: 'kill', text: '적 30마리 물리치기', goal: 30 },
  { id: 'head', text: '헤드샷 10번 하기', goal: 10 },
  { id: 'runner', text: '달려오는 적 6마리 물리치기', goal: 6 },
  { id: 'streak', text: '3마리 이어서 물리치기', goal: 1 },
  { id: 'round', text: '라운드 4번 성공하기', goal: 4 },
  { id: 'boss', text: '보스 쓰러뜨리기', goal: 1 },
  { id: 'melee', text: '주먹이나 칼로 4마리 물리치기', goal: 4 },
  { id: 'pistol', text: '2번 칸 총으로 8마리 물리치기', goal: 8 },
];
// 고를 수 있는 캐릭터. sleeve와 skin은 1인칭에서 보이는 소매와 손 색
const CHARACTERS = [
  { id: 'man', name: '남자', sleeve: 0x1f4aa8, skin: 0xb98a66 },
  { id: 'woman', name: '여자', sleeve: 0xe3a9a4, skin: 0xe2b496 },
  { id: 'girl', name: '여학생' }, { id: 'boy', name: '남학생' }, { id: 'hurt', name: '다친 학생' }, { id: 'varsity', name: '야구 점퍼' },
];
// 레벨이 every만큼 오를 때마다(5, 10, 15...) points를 받아요.
const LEVEL_GIFT = { every: 5, points: 30 };

const ENEMY_TYPES = {
  walker: { color: 0x3b0d0b, hp: 75, speed: 1.9, score: 100, damage: 15 }, // 비틀거리며 걷는 좀비
  runner: { color: 0x3b0d0b, hp: 53, speed: 4.7, score: 150, damage: 10 }, // 달려오는 좀비
  boss: { color: 0x3b0d0b, hp: 2400, speed: 2.3, score: 2000, damage: 20, slam: 30, charge: 25 }, // 5라운드의 거대 좀비. damage: 휘두르기, slam: 땅 내리치기, charge: 돌진
  rival: { color: 0x3b0d0b, hp: 150, speed: 5, score: 0 },                 // 1:1 대전 상대
  target: { color: 0x38bdf8, hp: 100, speed: 0, score: 0 },                // 사격 연습장 표적
};
// 사격 연습장 표적 위치. move: 좌우로 움직이는 거리, speed: 움직이는 빠르기
const TARGETS = [
  { x: 18, z: -9 }, { x: 25.5, z: -9 }, { x: 21.5, z: -14 }, { x: 17.5, z: -20 }, { x: 26, z: -22 },
  { x: 21.5, z: -17.5, move: 4.5, speed: 0.9 }, { x: 21.5, z: -25.5, move: 5, speed: 1.4 },
];

const $ = (id) => document.getElementById(id);

import('three').then(async (THREE) => startApp(THREE, ...await Promise.all([createCharacterKit(THREE), createGunKit(THREE), createLobbyKit(THREE), createHouseKit(THREE), createHospital(THREE), import('three/addons/geometries/RoundedBoxGeometry.js').then((m) => createDecorKit(THREE, m.RoundedBoxGeometry))]))).catch((err) => {
  console.error(err);
  $('intro')?.remove();
  $('title').textContent = '불러오지 못했어요';
  $('sub').textContent = '인터넷 연결을 확인한 다음 F5를 눌러 주세요.\n(' + err.message + ')';
  $('play').textContent = '시작할 수 없음';
});

function startApp(THREE, kit, arsenal, lobbyKit, houseKit, hospital, decorKit) {
  const V3 = THREE.Vector3;
  const HALF = 30; // 맵 크기의 절반
  const clamp = THREE.MathUtils.clamp;
  const rand = (a, b) => a + Math.random() * (b - a);

  // ---------- 화면과 빛 ----------
  { // 안 움직인 물건은 자리를 다시 계산하지 않음. 벽과 가구까지 수천 개를 매번 계산하던 것이 가장 무거웠음
    const O = THREE.Object3D.prototype, { updateMatrix, add, attach } = O, forget = (list) => { for (const o of list) if (o) o.placed = null; };
    O.updateMatrix = function () {
      const p = this.position, q = this.quaternion, s = this.scale, w = this.placed;
      if (w && w[0] === p.x && w[1] === p.y && w[2] === p.z && w[3] === q._x && w[4] === q._y && w[5] === q._z && w[6] === q._w && w[7] === s.x && w[8] === s.y && w[9] === s.z) return;
      const k = w || (this.placed = new Float64Array(10)); k[0] = p.x; k[1] = p.y; k[2] = p.z; k[3] = q._x; k[4] = q._y; k[5] = q._z; k[6] = q._w; k[7] = s.x; k[8] = s.y; k[9] = s.z;
      updateMatrix.call(this);
    };
    O.add = function (...list) { forget(list); return add.apply(this, list); }; // 다른 것에 붙으면 다시 계산
    O.attach = function (o) { const r = attach.call(this, o); forget([o]); return r; };
  }
  const restHidden = (g) => { const all = g.updateMatrixWorld; g.updateMatrixWorld = function (force) { if (this.visible) all.call(this, force); else this.matrixWorldNeedsUpdate = true; }; }; // 손에 안 든 무기는 쉬게 함
  const renderer = new THREE.WebGLRenderer({ antialias: true, powerPreference: 'high-performance' });
  renderer.shadowMap.enabled = true; renderer.debug.checkShaderErrors = false; // 그림 프로그램을 하나씩 검사하며 기다리지 않아서 조금 빨리 켜짐
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  document.body.prepend(renderer.domElement);

  const scene = new THREE.Scene();
  scene.background = new THREE.Color(0x8fc7e8);
  scene.fog = new THREE.Fog(0x8fc7e8, 45, 110);
  const camera = new THREE.PerspectiveCamera(75, 1, 0.05, 320); // 도시 끝에서 끝까지 300미터쯤. 먼 건물이 갑자기 나타나지 않게
  camera.rotation.order = 'YXZ';
  scene.add(camera);
  const skyLight = new THREE.HemisphereLight();
  const evenLight = new THREE.AmbientLight(0x808080, 0); // 어디나 고르게 비추는 빛. 폐가는 어두워서 조금 더 밝힘
  scene.add(skyLight, evenLight);
  const sun = new THREE.DirectionalLight(0xfff1d0, 3);
  sun.castShadow = true;
  sun.shadow.mapSize.set(2048, 2048);
  sun.shadow.bias = -0.0005;
  sun.shadow.normalBias = 0.04;
  Object.assign(sun.shadow.camera, { left: -44, right: 44, top: 44, bottom: -44, far: 100 });
  scene.add(sun);

  function resize() {
    renderer.setSize(innerWidth, innerHeight);
    camera.aspect = innerWidth / Math.max(1, innerHeight);
    camera.updateProjectionMatrix();
  }
  // 그래픽 단계. sharp: 화면 선명도, grass: 풀의 양. 그림자는 늘 장면마다 새로 그림 (건너뛰면 움직이는 사람 몸이 깜빡거려서 끊겨 보임)
  const LEVELS = [{ sharp: 2, grass: 1 }, { sharp: 1, grass: 0.6 }, { sharp: 0.8, grass: 0.4 }, { sharp: 0.62, grass: 0.22 }];
  let quality = 'auto', level = 1, slowTime = 0, frames = 0, frameTime = 0;
  try { quality = localStorage.getItem('junigame.quality') || 'auto'; } catch { /* 자동 */ }
  function setLevel(n) {
    level = n; const map = n > 1 ? 1024 : 2048; if (sun.shadow.mapSize.x !== map) { sun.shadow.mapSize.set(map, map); sun.shadow.map?.dispose(); sun.shadow.map = null; }
    renderer.setPixelRatio(Math.min(devicePixelRatio, 2) * Math.min(1, LEVELS[n].sharp / Math.min(devicePixelRatio, 2)));
    resize();
  }
  function setQuality(q) {
    quality = q; slowTime = frameTime = frames = 0;
    setLevel({ high: 0, normal: 1, low: 3 }[q] ?? 1);
  }
  // 자동: 1초에 51장보다 적게 그려지는 때가 이어지면 한 단계씩 가볍게
  let drawn = 0, drawnFor = 0, perSecond = 0;
  function watchSpeed(ms) {
    if (!(ms > 0)) return;
    if (!document.hidden && ms < 2000) { drawn++; drawnFor += ms; if (drawnFor >= 1000) { perSecond = Math.round(drawn * 1000 / drawnFor); drawn = drawnFor = 0; showMade(); } } // 화면 오른쪽 위에 1초에 몇 장 그리는지 보여 줌
    if (quality !== 'auto' || document.hidden || ms > 400) return;
    frameTime += ms; frames++;
    if (frameTime < 1000) return;
    slowTime = frameTime / frames > 19.5 ? slowTime + 1 : 0;
    frameTime = frames = 0;
    if (slowTime >= 2 && level < LEVELS.length - 1) { slowTime = 0; setLevel(level + 1); }
  }
  const fitUi = () => document.documentElement.style.setProperty('--ui', Math.max(0.5, Math.min(1, innerWidth / 1120, innerHeight / 640)).toFixed(3));
  addEventListener('resize', fitUi); fitUi();
  addEventListener('resize', resize);
  setQuality(quality);

  // ---------- 그림자 가볍게 ----------
  // 그림자는 점 하나가 4센티미터라 자세한 모양이 필요 없음. 가까운 점을 하나로 모은 성긴 모양을 같은 자료 뒤에 붙여 두고 그림자를 그릴 때만 씀
  function thinShadow(mesh) {
    const g = mesh.geometry, P = g.attributes.position; if (g.userData.shade !== undefined || Array.isArray(mesh.material) || mesh.material.alphaTest > 0 || g.drawRange.count !== Infinity) return;
    const full = g.index ? g.index.count : P.count; g.userData.shade = null; if (full < 900) return;
    const size = new THREE.Vector3(); mesh.updateWorldMatrix(true, false); const m = mesh.isInstancedMesh ? new THREE.Matrix4().fromArray(mesh.instanceMatrix.array).premultiply(mesh.matrixWorld) : mesh.matrixWorld; size.setFromMatrixScale(m);
    const cell = 0.036 / Math.max(size.x, size.y, size.z, 1e-6), seen = new Map(), first = new Uint32Array(P.count), at = (v) => Math.floor(v / cell) + 32768;
    for (let i = 0; i < P.count; i++) { const k = (at(P.getX(i)) * 65536 + at(P.getY(i))) * 65536 + at(P.getZ(i)), b = seen.get(k); if (b === undefined) { seen.set(k, i); first[i] = i; } else first[i] = b; }
    const I = g.index, thin = [], used = new Set(); for (let i = 0; i < full; i += 3) { const a = first[I ? I.getX(i) : i], b = first[I ? I.getX(i + 1) : i + 1], c = first[I ? I.getX(i + 2) : i + 2]; if (a === b || b === c || a === c) continue; const k = [a, b, c].sort((x, y) => x - y).join(); if (used.has(k)) continue; used.add(k); thin.push(a, b, c); }
    if (thin.length > full * 0.75 || !thin.length) return;
    const all = new (P.count > 65535 ? Uint32Array : Uint16Array)(full + thin.length); for (let i = 0; i < full; i++) all[i] = I ? I.getX(i) : i; all.set(thin, full);
    g.setIndex(new THREE.BufferAttribute(all, 1)); g.setDrawRange(0, full); g.userData.shade = [full, thin.length];
  }
  const thinShadows = (root) => root.traverse((o) => { if (o.isMesh && o.castShadow) thinShadow(o); });
  THREE.Mesh.prototype.onBeforeShadow = function (r, o, c, sc, g) { const k = g.userData.shade; if (k) g.setDrawRange(k[0], k[1]); };
  THREE.Mesh.prototype.onAfterShadow = function (r, o, c, sc, g) { const k = g.userData.shade; if (k) g.setDrawRange(0, k[0]); };

  // ---------- 맵 ----------
  const unitBox = new THREE.BoxGeometry(1, 1, 1);
  const mat = (color, extra) => new THREE.MeshStandardMaterial({ color, roughness: 0.75, ...extra });
  const boxes = []; // 부딪히는 상자들

  let building; // 지금 만들고 있는 맵

  function makeTexture(size, meters, draw) {
    const c = document.createElement('canvas');
    c.width = c.height = size;
    draw(c.getContext('2d'), size);
    const t = new THREE.CanvasTexture(c);
    t.wrapS = t.wrapT = THREE.RepeatWrapping;
    t.repeat.set(1 / meters, 1 / meters);
    t.colorSpace = THREE.SRGBColorSpace;
    t.anisotropy = 8;
    return t;
  }
  // 무늬가 늘어나지 않게 1칸 = 1미터로 맞춘 상자
  function meterBox(w, h, d) {
    const g = new THREE.BoxGeometry(w, h, d), uv = g.attributes.uv;
    const size = [[d, h], [d, h], [w, d], [w, d], [w, h], [w, h]];
    for (let i = 0; i < uv.count; i++) { const [a, b] = size[Math.floor(i / 4)]; uv.setXY(i, uv.getX(i) * a, uv.getY(i) * b); }
    return g;
  }
  // 부딪히는 것 등록. bottom: 바닥에서 떠 있는 높이
  function solid(x, z, w, top, d, bottom = 0, extra) {
    building.boxes.push({ x0: x - w / 2, x1: x + w / 2, z0: z - d / 2, z1: z + d / 2, y0: bottom, h: top, ...extra });
  }
  // 보이기만 하는 상자
  function decor(x, y, z, w, h, d, material) {
    const m = new THREE.Mesh(meterBox(w, h, d), material);
    m.position.set(x, y, z);
    m.castShadow = m.receiveShadow = true;
    building.group.add(m);
    return m;
  }
  function addBox(x, z, w, h, d, material, extra) {
    solid(x, z, w, h, d, 0, extra);
    return decor(x, h / 2, z, w, h, d, material);
  }
  function addFloor(material) {
    const g = new THREE.PlaneGeometry(HALF * 2, HALF * 2), uv = g.attributes.uv;
    for (let i = 0; i < uv.count; i++) uv.setXY(i, uv.getX(i) * HALF * 2, uv.getY(i) * HALF * 2);
    const floor = new THREE.Mesh(g, material);
    floor.rotation.x = -Math.PI / 2;
    floor.receiveShadow = true;
    building.group.add(floor);
  }
  function addEdge(h, material) {
    addBox(0, -HALF - 0.5, HALF * 2 + 2, h, 1, material, { edge: true });
    addBox(0, HALF + 0.5, HALF * 2 + 2, h, 1, material, { edge: true });
    addBox(-HALF - 0.5, 0, 1, h, HALF * 2, material, { edge: true });
    addBox(HALF + 0.5, 0, 1, h, HALF * 2, material, { edge: true });
  }

  // 글자가 적힌 판
  function sign(x, y, z, w, h, turn, draw, lit) { // lit: 간판 불빛 세기. 없으면 늘 밝음
    const c = document.createElement('canvas');
    c.width = 512; c.height = Math.round(512 * h / w);
    const g = c.getContext('2d'), t = new THREE.CanvasTexture(c);
    t.colorSpace = THREE.SRGBColorSpace;
    t.anisotropy = 8;
    const m = new THREE.Mesh(new THREE.PlaneGeometry(w, h), lit === undefined ? new THREE.MeshBasicMaterial({ map: t, toneMapped: false }) : new THREE.MeshStandardMaterial({ map: t, emissiveMap: t, emissive: 0xffffff, emissiveIntensity: lit, color: 0x777777, roughness: 0.65 }));
    m.position.set(x, y, z);
    m.rotation.y = turn;
    building.group.add(m);
    const redraw = () => { g.clearRect(0, 0, c.width, c.height); draw(g, c.width, c.height); t.needsUpdate = true; };
    redraw();
    return redraw;
  }
  const label = (lines, bg, fg = '#ffffff') => (g, w, h) => {
    g.fillStyle = bg; g.fillRect(0, 0, w, h);
    g.strokeStyle = fg; g.globalAlpha = 0.35; g.lineWidth = 6; g.strokeRect(9, 9, w - 18, h - 18); g.globalAlpha = 1;
    g.fillStyle = fg; g.textAlign = 'center'; g.textBaseline = 'middle';
    let y = h / 2 - lines.reduce((a, l) => a + l[1] * 1.25, 0) / 2;
    for (const [text, size] of lines) { g.font = `bold ${size}px "Malgun Gothic", sans-serif`; y += size * 0.62; g.fillText(text, w / 2, y, w - 40); y += size * 0.63; }
  };

  // 로비: 해 질 무렵 도시의 건물 옥상
  let drawBoard = () => {}, drawShopSign = () => {}, houseView = null, wardView = null;
  const statues = [];
  const MAP_SIGNS = ['오래된 폐가', '정신병원', '밤의 항구', '밤의 학교', '사막 마을']; // 표지판에 적는 맵 이름. MAPS와 같이 고칠 것
  function buildLobby() {
    const { surface, light } = lobbyKit, put = {}; // put: 놓을 소품들
    const prop = (name, ...at) => (put[name] ??= []).push(at);
    const brick = surface('brick_wall_006', 2.2, { color: 0x9d9690 }), concrete = surface('concrete_wall_006', 3), slab = surface('concrete_wall_006', 2, { color: 0xc4c4c0 });
    const sheet = surface('corrugated_iron_02', 2.4, { metalness: 0.75, color: 0x9aa3ab }), rust = surface('rusty_painted_metal', 2, { metalness: 0.4 });
    const plank = surface('wooden_planks', 2.2), oldPlank = surface('weathered_brown_planks', 2.2), worn = surface('concrete_floor_worn_001', 3), panel = surface('concrete_floor_worn_001', 4, { color: 0xffffff });
    const steel = mat(0x2b2f34, { metalness: 0.85, roughness: 0.48 }), bright = mat(0x9da3a8, { metalness: 0.9, roughness: 0.38 }), black = mat(0x15171a, { metalness: 0.3, roughness: 0.6 }), soil = mat(0x2c2119, { roughness: 1 });
    const warm = light(0xffc27a, 5), white = light(0xfff0d8, 4);
    const still = (m, shadow = true) => { m.userData.still = true; m.castShadow = shadow; return m; };
    const block = (x, y, z, w, h, d, material, shadow) => still(decor(x, y, z, w, h, d, material), shadow);
    const wallBox = (x, z, w, h, d, material) => { solid(x, z, w, h, d); return block(x, h / 2, z, w, h, d, material); };
    const round = (x, y, z, r, h, material, r2 = r, seg = 28) => { const m = new THREE.Mesh(new THREE.CylinderGeometry(r, r2, h, seg), material); m.position.set(x, y, z); m.receiveShadow = true; building.group.add(m); return still(m); };
    // 틀이 있는 간판. lit: 속에서 불이 켜지는 정도
    function board(x, y, z, w, h, turn, draw, lit = 0.8, frame = steel, thick = 0.09) {
      const n = new V3(Math.sin(turn), 0, Math.cos(turn)), r = new V3(n.z, 0, -n.x), o = new V3(x, y, z).addScaledVector(n, thick);
      const bar = (a, b, bw, bh, bd, out) => { const p = o.clone().addScaledVector(r, a).addScaledVector(n, out); block(p.x, p.y + b, p.z, bw, bh, bd, frame).rotation.y = turn; };
      const t = Math.min(0.06, h * 0.08);
      bar(0, 0, w, h, thick, -thick / 2 - 0.004);
      bar(0, h / 2 + t / 2, w + t * 2, t, thick + 0.03, -thick / 2 + 0.015); bar(0, -h / 2 - t / 2, w + t * 2, t, thick + 0.03, -thick / 2 + 0.015);
      bar(w / 2 + t / 2, 0, t, h, thick + 0.03, -thick / 2 + 0.015); bar(-w / 2 - t / 2, 0, t, h, thick + 0.03, -thick / 2 + 0.015);
      return sign(o.x, y, o.z, w, h, turn, draw, lit);
    }
    // 바닥에 칠한 페인트. 군데군데 벗겨져 있음
    function paint(x, z, w, d, size, draw, y = 0.012) {
      const c = document.createElement('canvas'); c.width = size; c.height = Math.round(size * d / w);
      const g = c.getContext('2d'); draw(g, c.width, c.height);
      g.globalCompositeOperation = 'destination-out';
      const per = c.width / w; // 1미터가 몇 칸인지
      for (let i = 0; i < w * d * 60; i++) { g.globalAlpha = 0.15 + Math.random() * 0.6; g.beginPath(); g.ellipse(Math.random() * c.width, Math.random() * c.height, per * (0.004 + Math.random() ** 4 * 0.06), per * (0.004 + Math.random() ** 4 * 0.03), Math.random() * 3, 0, 7); g.fill(); }
      const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8;
      const m = new THREE.Mesh(new THREE.PlaneGeometry(w, d), new THREE.MeshStandardMaterial({ map: t, transparent: true, opacity: 0.85, roughness: 0.75, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -2 }));
      m.rotation.x = -Math.PI / 2; m.position.set(x, y, z); m.receiveShadow = true;
      building.group.add(m);
    }
    // 대전 자리의 도로 표지판: 아연 도금한 쇠기둥 둘, 모서리가 둥근 알루미늄 판, 빛을 되돌리는 반사지, 볼트, 위에서 비추는 등
    const galv = mat(0x7d848a, { metalness: 0.55, roughness: 0.55 }), alu = mat(0x6f767c, { metalness: 0.5, roughness: 0.62 });
    const plateShape = (w, h, r) => { const s = new THREE.Shape(), a = w / 2, b = h / 2; s.moveTo(-a + r, -b); s.lineTo(a - r, -b); s.absarc(a - r, -b + r, r, -Math.PI / 2, 0); s.lineTo(a, b - r); s.absarc(a - r, b - r, r, 0, Math.PI / 2); s.lineTo(-a + r, b); s.absarc(-a + r, b - r, r, Math.PI / 2, Math.PI); s.lineTo(-a, -b + r); s.absarc(-a + r, -b + r, r, Math.PI, Math.PI * 1.5); return s; };
    function roadPlate(x, y, z, w, h, r, turn, px, bg, edge, draw) { // 표지판 한 장
      const c = document.createElement('canvas'); c.width = px; c.height = Math.round(px * h / w); const g = c.getContext('2d'), W = c.width, H = c.height, m = px / w;
      g.fillStyle = bg; g.fillRect(0, 0, W, H);
      g.globalAlpha = 0.05; g.strokeStyle = '#fff'; g.lineWidth = 1; for (let v = -H; v < W; v += 9) { g.beginPath(); g.moveTo(v, 0); g.lineTo(v + H, H); g.moveTo(v + H, 0); g.lineTo(v, H); g.stroke(); } g.globalAlpha = 1; // 반사지의 벌집 무늬
      g.strokeStyle = edge; g.lineWidth = 0.035 * m; g.beginPath(); g.roundRect(0.06 * m, 0.06 * m, W - 0.12 * m, H - 0.12 * m, Math.max(2, (r - 0.05) * m)); g.stroke();
      g.textBaseline = 'middle'; draw(g, W, H, m);
      for (let i = 0; i < w * h * 26; i++) { g.fillStyle = `rgba(${i % 3 ? '30,26,20' : '225,222,210'},${0.05 + Math.random() * 0.16})`; g.beginPath(); g.ellipse(Math.random() * W, Math.random() * H, (0.004 + Math.random() ** 5 * 0.05) * m, (0.004 + Math.random() ** 5 * 0.03) * m, Math.random() * 3, 0, 7); g.fill(); } // 먼지와 긁힌 자국
      for (let i = 0; i < w * 9; i++) { const u = Math.random() * W, q = g.createLinearGradient(0, 0, 0, H * (0.25 + Math.random() * 0.6)); q.addColorStop(0, `rgba(28,24,18,${0.05 + Math.random() * 0.16})`); q.addColorStop(1, 'rgba(28,24,18,0)'); g.fillStyle = q; g.fillRect(u, 0, (0.005 + Math.random() * 0.03) * m, H); } // 빗물 자국
      const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 16; t.repeat.set(1 / w, 1 / h); t.offset.set(0.5, 0.5);
      const G = new THREE.Group(), s = plateShape(w, h, r), back = new THREE.Mesh(new THREE.ExtrudeGeometry(s, { depth: 0.035, bevelEnabled: false, curveSegments: 8 }), alu), face = new THREE.Mesh(new THREE.ShapeGeometry(s, 8), new THREE.MeshStandardMaterial({ map: t, emissiveMap: t, emissive: 0xffffff, emissiveIntensity: 0.34, color: 0x8f8f8f, roughness: 0.85, metalness: 0 }));
      face.position.z = 0.038; back.castShadow = back.receiveShadow = face.receiveShadow = true; G.add(back, face); G.position.set(x, y, z); G.rotation.y = turn; building.group.add(G);
    }
    function duelSign(x, z, side, n, bg) {
      const turn = -side * Math.PI / 2, W = 4.5, H = 2.3, Y = 3.2, back = side * 0.09;
      for (const d of [-1.55, 1.55]) {
        round(x + back, 2.24, z + d, 0.075, 4.48, galv); round(x + back, 4.49, z + d, 0.085, 0.03, galv);
        solid(x + back, z + d, 0.24, 4.5, 0.24); block(x + back, 0.03, z + d, 0.62, 0.06, 0.62, slab); block(x + back, 0.075, z + d, 0.36, 0.03, 0.36, bright);
        for (const a of [-0.13, 0.13]) for (const b of [-0.13, 0.13]) round(x + back + a, 0.11, z + d + b, 0.018, 0.05, bright, 0.018, 6);
        for (const a of [0, 1, 2, 3]) { const f = block(x + back + Math.cos(a * Math.PI / 2) * 0.11, 0.18, z + d + Math.sin(a * Math.PI / 2) * 0.11, 0.09, 0.2, 0.014, bright); f.rotation.y = -a * Math.PI / 2; }
      }
      for (const y of [-0.85, -0.28, 0.28, 0.85]) { block(x + side * 0.018, Y + y, z, 0.05, 0.08, W - 0.3, alu); for (const d of [-1.55, 1.55]) { block(x + back, Y + y, z + d, 0.19, 0.06, 0.2, bright); } }
      roadPlate(x, Y, z, W, H, 0.16, turn, 1400, bg, '#f3f4ef', (g, w, h, m) => {
        const font = (k, s) => { g.font = `${k} ${s * m}px "Malgun Gothic", sans-serif`; }; g.fillStyle = '#f3f4ef';
        g.textAlign = 'left'; font(900, 0.98); g.fillText(`${n}:${n}`, 0.26 * m, 0.77 * m);
        const ax = 2.32 * m, ay = 0.72 * m; g.fillRect(ax - 0.012 * m, 0.24 * m, 0.024 * m, 1.02 * m);
        font(900, 0.44); g.fillText(n === 1 ? '일대일 대전' : `${n} 대 ${n} 대전`, ax + 0.18 * m, ay - 0.2 * m, 1.36 * m); font(600, 0.21); g.fillText(n === 1 ? 'One on One' : `Team Battle`, ax + 0.18 * m, ay + 0.25 * m, 1.3 * m);
        const px = w - 0.38 * m; g.lineWidth = 0.1 * m; g.strokeStyle = '#f3f4ef'; g.lineCap = 'butt'; g.lineJoin = 'miter'; g.beginPath(); g.moveTo(px, 0.3 * m); g.lineTo(px, 1.0 * m); g.stroke(); g.beginPath(); g.moveTo(px - 0.23 * m, 0.88 * m); g.lineTo(px, 1.22 * m); g.lineTo(px + 0.23 * m, 0.88 * m); g.lineTo(px, 0.99 * m); g.fill();
        g.fillRect(0.2 * m, 1.42 * m, w - 0.4 * m, 0.022 * m); font(700, 0.235); g.textAlign = 'center'; MAP_SIGNS.forEach((t, i) => { const k = Math.ceil(MAP_SIGNS.length / 2), cw = (w - 0.3 * m) / k; g.fillText(t, 0.15 * m + cw * (i % k + 0.5), (1.65 + Math.floor(i / k) * 0.36) * m, cw - 0.14 * m); });
      });
      const open = true; roadPlate(x, Y + H / 2 + 0.24, z, 2.7, 0.4, 0.07, turn, 760, open ? '#f3f4ef' : '#e88a1a', open ? '#17365c' : '#17181a', (g, w, h, m) => { g.fillStyle = open ? '#17365c' : '#17181a'; g.textAlign = 'center'; g.font = `900 ${0.21 * m}px "Malgun Gothic", sans-serif`; g.fillText(n === 1 ? '먼저 5번 이기면 승리' : '진짜 사람끼리 팀 대전', w / 2, h / 2 + 0.01 * m, w - 0.3 * m); });
      for (const y of [-0.08, 0.08]) block(x + side * 0.03, Y + H / 2 + 0.24 + y, z, 0.05, 0.05, 3.3, alu);
      for (const u of [-1, 1]) for (const v of [-0.85, -0.28, 0.28, 0.85]) { const b = round(x - side * 0.042, Y + v, z + u * 1.55, 0.02, 0.012, alu, 0.02, 10); b.rotation.z = Math.PI / 2; b.castShadow = false; }
      solid(x, z, 0.2, Y + H / 2 + 0.45, W, Y - H / 2);
    }

    // 바닥: 물건 밑과 지붕 밑이 어두워지게 그림자를 미리 그려 둠
    const shade = document.createElement('canvas'); shade.width = shade.height = 1024;
    const shadeMap = new THREE.CanvasTexture(shade); shadeMap.channel = 1;
    const ground = lobbyKit.groundLook(surface('concrete_tiles_02', 3, { color: 0xa9bccb }), shadeMap);
    addFloor(ground);
    const floorMesh = building.group.children.at(-1);
    floorMesh.geometry.setAttribute('uv1', new THREE.Float32BufferAttribute([0, 1, 1, 1, 0, 0, 1, 0], 2));

    // 옥상 난간: 벽돌 담 위에 콘크리트 덮개와 쇠 난간
    addEdge(1.25, brick);
    building.group.children.slice(-4).forEach((m) => still(m));
    for (const s of [-1, 1]) {
      block(0, 1.29, s * 30.45, 62, 0.1, 1.25, slab); block(s * 30.45, 1.29, 0, 1.25, 0.1, 59.7, slab);
      block(0, 1.95, s * 30.4, 61, 0.05, 0.05, steel); block(s * 30.4, 1.95, 0, 0.05, 0.05, 61, steel);
      block(0, 1.64, s * 30.4, 61, 0.03, 0.03, steel); block(s * 30.4, 1.64, 0, 0.03, 0.03, 61, steel);
      for (let v = -30; v <= 30; v += 2.5) { block(v, 1.63, s * 30.4, 0.05, 0.65, 0.05, steel); block(s * 30.4, 1.63, v, 0.05, 0.65, 0.05, steel); }
      block(0, 0.09, s * 29.94, 60, 0.18, 0.12, slab); block(s * 29.94, 0.09, 0, 0.12, 0.18, 60, slab);
    }

    // 가운데 길: 화강암 길, 쇠 테두리, 바닥에 묻은 등
    block(0, 0.004, 3, 6.4, 0.02, 45, surface('granite_tile', 2.4, { color: 0x8d9096 }), false);
    for (const x of [-3.24, 3.24]) {
      block(x, 0.008, 3, 0.09, 0.03, 45, bright, false);
      for (let z = 23; z > -19; z -= 4) { round(x + Math.sign(x) * 0.28, 0.008, z, 0.11, 0.03, bright, 0.11, 20).castShadow = false; round(x + Math.sign(x) * 0.28, 0.012, z, 0.07, 0.032, warm, 0.07, 16).castShadow = false; }
    }
    paint(0, 3, 1.6, 38, 128, (g, w, h) => {
      g.strokeStyle = '#e6b23c'; g.lineWidth = 15; g.lineJoin = 'miter';
      for (let y = 160; y < h; y += 500) { g.beginPath(); g.moveTo(24, y + 44); g.lineTo(w / 2, y); g.lineTo(w - 24, y + 44); g.stroke(); }
    }, 0.02);

    building.group.add(window.createNight(THREE, { haze: 0x17151c, moon: [-38, 20, -14], tint: [1, 0.42, 0.34], cloud: [0.34, 0.24, 0.25], high: [0.016, 0.016, 0.03], hills: [], town: true })); // 붉은 달이 뜬 밤

    // 대전 자리: 첫 줄 왼쪽 1:1, 오른쪽 2:2, 다음 줄 왼쪽 3:3, 오른쪽 4:4
    for (const [x, z, n, color] of [[-8.5, 11, 1, '#1d8a60'], [8.5, 11, 2, '#2b62b8'], [-8.5, 1, 3, '#94583a'], [8.5, 1, 4, '#b3322f']]) {
      const side = Math.sign(x), wx = x + side * 3.4;
      paint(x, z, 5.8, 5.8, 768, (g, w) => {
        const m = w / 5.8, c = w / 2;
        g.fillStyle = 'rgba(28,32,38,.82)'; g.beginPath(); g.arc(c, c, 2.72 * m, 0, 7); g.fill();
        g.strokeStyle = color; g.lineWidth = 0.13 * m; g.beginPath(); g.arc(c, c, 2.6 * m, 0, 7); g.stroke();
        g.strokeStyle = '#e8e4da'; g.lineWidth = 0.05 * m; g.beginPath(); g.moveTo(c, c - 2.3 * m); g.lineTo(c, c + 2.3 * m); g.stroke(); g.beginPath(); g.arc(c, c, 0.42 * m, 0, 7); g.stroke();
        for (let i = 0; i < n; i++) for (const team of [-1, 1]) { // 팀별로 서는 자리
          const px = c + team * 1.25 * m, py = c + (i - (n - 1) / 2) * 0.98 * m;
          g.fillStyle = team < 0 ? '#2f86a6' : '#b8483b'; g.beginPath(); g.arc(px, py, 0.38 * m, 0, 7); g.fill();
          g.fillStyle = '#f0ece2'; for (const f of [-1, 1]) { g.beginPath(); g.ellipse(px + team * -0.02 * m, py + f * 0.11 * m, 0.15 * m, 0.06 * m, 0, 0, 7); g.fill(); }
        }
      });
      duelSign(wx, z, side, n, ['#0c6b48', '#1a4c98', '#6e3f22', '#8e1d22'][n - 1]);
      building.spots.push(n === 1 ? { x, z, r: 2.8, text: '1:1 대전<br>먼저 5번 이기면 승리! 이기면 ' + SETTINGS.duelPoints + '포인트', button: '시작하기', use: () => openFriends(1) } : { x, z, r: 2.8, text: `${n}:${n} 대전 · 진짜 사람 ${n * 2}명<br>먼저 5번 이기면 승리! 이기면 ${SETTINGS.duelPoints}포인트`, button: '방 만들기 · 들어가기', use: () => openFriends(n) });
    }

    // 무기고: 시작 지점 바로 오른쪽. 쇠기둥과 골함석 지붕으로 지은 가게
    wallBox(13.2, 23.5, 0.4, 3.4, 9, sheet); wallBox(9.4, 28.2, 7.2, 3.4, 0.4, sheet);
    block(9.6, 3.5, 23.7, 7.7, 0.1, 9.47, sheet); block(9.6, 3.4, 23.7, 7.4, 0.06, 9.2, oldPlank);
    for (const x of [5.82, 13.38]) block(x, 3.42, 23.7, 0.1, 0.24, 9.6, steel);
    for (const z of [19.0, 28.4]) block(9.6, 3.42, z, 7.6, 0.24, 0.1, steel);
    for (const z of [21.4, 23.7, 26]) block(9.6, 3.32, z, 7.4, 0.12, 0.1, steel, false);
    for (const [x, z] of [[6.1, 28], [6.1, 19.2], [12.9, 19.2]]) { wallBox(x, z, 0.3, 3.4, 0.3, steel); block(x, 0.03, z, 0.46, 0.06, 0.46, bright); }
    block(9.55, 0.004, 23.7, 7, 0.02, 9, surface('wooden_planks', 2.2, { color: 0x8c8078 }), false);
    board(5.72, 2.92, 23.7, 4.4, 0.8, -Math.PI / 2, label([['무기고', 72]], '#24170a', '#ffcf8a'), 1);
    solid(12.35, 23.4, 1, 0.95, 8); // 긴 작업대
    block(12.35, 0.915, 23.4, 1.06, 0.07, 8.06, oldPlank); block(12.45, 0.45, 23.4, 0.8, 0.86, 7.9, plank); block(11.9, 0.86, 23.4, 0.06, 0.06, 8, steel);
    for (let z = 19.6; z <= 27.4; z += 1.94) block(11.95, 0.44, z, 0.07, 0.88, 0.07, steel);
    block(12.96, 1.945, 23.4, 0.06, 1.94, 8, panel); block(9.3, 1.9, 27.98, 6.9, 2.9, 0.05, panel); // 무기를 거는 밝은 판
    for (const y of [1.0, 2.9]) block(12.92, y, 23.4, 0.05, 0.05, 8, steel);
    WEAPONS.forEach((w, i) => {
      const z = 26.4 - i * 1.55, show = w.id === 'fist' ? new THREE.Group() : arsenal.display(w.id, w.id === 'rifle' ? 1.2 : w.id === 'pistol' ? 0.42 : 0.2);
      show.position.set(12.75, 1.95, z);
      if (w.id === 'fist') board(12.88, 1.95, z, 0.62, 0.62, -Math.PI / 2, (g, a, b) => { g.fillStyle = '#1c1f23'; g.fillRect(0, 0, a, b); g.filter = 'grayscale(1) contrast(1.3)'; g.font = '330px "Segoe UI Emoji", "Apple Color Emoji", "Noto Color Emoji", sans-serif'; g.fillStyle = '#f3dfae'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText('✊', a / 2, b / 2 + 20); g.filter = 'none'; }, 0.45, steel, 0.03); // 맨손은 그림판으로
      building.group.add(show);
      board(12.66, 1.25, z, 1.24, 0.36, -Math.PI / 2, label([[`${i + 1} ${w.name}`, 84]], '#1c1f23', '#f3dfae'), 0.45, steel, 0.03);
      building.spots.push({ x: 11.2, z, r: 0.8, text: `${w.name} · ${weaponStats(w)}`, button: '첫 무기로 고르기', use: () => { startWeapon = i; save('weapon', i); equip(w); selectWeapon(i); message(`이제 ${w.name}부터 들고 시작해요`, 1.8); } });
    });
    drawShopSign = board(9.4, 2.98, 27.95, 5, 0.56, Math.PI, (g, w, h) => label([[`무기 상점 · 내 포인트 ${comma(points)}`, points > 999999 ? 27 : 36]], '#143a24', '#dff2c4')(g, w, h), 0.85, steel, 0.04);
    SHOP_WEAPONS.filter((w) => w.slot === 3).forEach((w, i) => { // 긴 벽 위쪽: 근접 무기
      const z = 26.85 - i * 0.94, show = arsenal.display(w.look, { karambit: 0.28, balisong: 0.4, katana: 0.86, scythe: 0.84, chainsaw: 0.74, axe: 0.74, bat: 0.8, shield: 0.48 }[w.look] || 0.5);
      show.traverse((m) => { m.castShadow = false; });
      show.position.set(12.76, 2.68, z); if (w.look === 'shield') show.rotation.y = Math.PI / 2; building.group.add(show);
      sign(12.9, 2.375, z, 0.9, 0.118, -Math.PI / 2, label([[`${w.name} · ${w.price}포인트`, 60]], '#1c1f23', '#f3dfae'), 0.45);
    });
    SHOP_WEAPONS.filter((w) => w.slot !== 3).slice(0, 35).forEach((w, i) => { // 벽에 걸린 파는 무기
      const row = Math.floor(i / 7), x = 12.15 - (row === 4 ? i % 7 + 2 : i % 7) * 0.91, y = 2.46 - row * 0.5, show = arsenal.display(w.look, LONG_GUNS.includes(w.look) ? 0.8 : w.look === 'flashbang' ? 0.2 : 0.34);
      show.traverse((m) => { m.castShadow = false; }); // 벽에 붙어 있어서 그림자가 안 보임
      show.position.set(x, y, 27.8); show.rotation.y = Math.PI / 2; building.group.add(show);
      sign(x, y - 0.235, 27.94, 0.88, 0.115, Math.PI, label([[`${w.name} · ${w.soon ? '준비 중' : w.maker ? '만든 사람 전용' : w.price + '포인트'}`, 60]], '#1c1f23', '#f3dfae'), 0.45);
    });
    building.spots.push({ x: 8.8, z: 26.4, r: 1.6, text: '무기 상점', button: '열기', use: () => openShop() });
    for (const x of [8, 10.9]) for (const z of [21.4, 23.7, 26]) prop('tube', x, 3.25, z, 0, 1.5);
    prop('toolchest', 12.35, 0.95, 20.2, -Math.PI / 2, 0.9); prop('ammobox', 12.2, 0.95, 21.25, 0.4, 1.2); prop('ammobox', 12.5, 0.95, 21.0, 1.2, 1.2);
    prop('crate', 6.75, 0.02, 27.35, 0, 1.1); prop('crate', 6.72, 0.34, 27.33, 0.08, 1.1); prop('cratefull', 6.75, 0.65, 27.35, -0.06, 1.1); solid(6.75, 27.4, 0.95, 0.95, 0.65);
    prop('crate', 14, 0, 26.6, Math.PI / 2, 1.2); prop('crate', 14, 0.35, 26.55, Math.PI / 2 + 0.1, 1.2); prop('crate', 14, 0, 25.2, Math.PI / 2 - 0.1, 1.2); solid(14, 26, 0.7, 0.7, 2.6);

    // 캐릭터 바꾸는 자리
    wallBox(-13.2, -9, 0.4, 3.4, 13.6, concrete);
    block(-12.96, 1.75, -9, 0.08, 2.9, 13.2, plank); block(-13.2, 3.45, -9, 0.56, 0.1, 13.76, slab);
    board(-12.92, 2.95, -9, 4.4, 0.7, Math.PI / 2, label([['캐릭터 고르기', 60]], '#2c2436', '#efe4ff'), 0.9);
    for (const z of [-4.7, -9, -13.3]) prop('walllamp', -12.92, 2.2, z, Math.PI / 2, 1.1);
    CHARACTERS.forEach((c, i) => {
      const z = -3.6 - i * 2.16;
      round(-11, 0.13, z, 0.88, 0.26, concrete, 0.94, 40); round(-11, 0.28, z, 0.9, 0.04, bright, 0.9, 40); round(-11, 0.29, z, 0.84, 0.024, worn, 0.84, 40);
      round(-11, 0.02, z, 0.99, 0.04, warm, 0.99, 40).castShadow = false;
      solid(-11, z, 1.4, 1.9, 1.4);
      const rig = kit.create(c.id);
      rig.group.position.set(-11, 0.3, z);
      rig.group.rotation.y = -Math.PI / 2;
      building.group.add(rig.group); rig.inner.traverse((m) => { if (m.isMesh) m.frustumCulled = true; }); // 안 보이는 쪽에 있으면 그리지 않음
      statues.push(rig);
      board(-10.02, 0.6, z, 0.9, 0.3, Math.PI / 2, label([[c.name, 110]], '#1c1f23', '#f3dfae'), 0.6, steel, 0.03);
      block(-9.99, 0.22, z, 0.04, 0.44, 0.04, steel);
      building.spots.push({ x: -9.1, z, r: 1.07, text: `${c.name} 캐릭터`, button: '이 캐릭터로 하기', use: () => { choose(c.id); message(`${c.name} 캐릭터로 바꿨어요`, 1.5); } });
    });

    // 레벨과 미션 게시판
    wallBox(12.2, -9, 0.3, 3.9, 6.4, concrete);
    block(12.2, 3.95, -9, 0.46, 0.1, 6.6, slab);
    drawBoard = board(12.05, 2.05, -9, 5.9, 3.4, -Math.PI / 2, (g, w, h) => {
      g.fillStyle = '#10161d'; g.fillRect(0, 0, w, h);
      g.textBaseline = 'middle'; g.textAlign = 'left';
      g.fillStyle = '#ffd45e'; g.font = 'bold 34px "Malgun Gothic", sans-serif'; g.fillText(`레벨 ${getLevel()}`, 24, 36);
      g.fillStyle = '#bcd3e6'; g.font = '20px "Malgun Gothic", sans-serif'; g.textAlign = 'right'; g.fillText(`최고 기록 ${best}점`, w - 24, 38);
      g.font = 'bold 20px "Malgun Gothic", sans-serif';
      MISSIONS.forEach((m, i) => {
        const n = Math.min(progress[m.id] || 0, m.goal), y = 88 + i * 41;
        g.fillStyle = '#ffffff18'; g.fillRect(20, y - 17, w - 40, 34);
        g.fillStyle = n >= m.goal ? '#2f9e5a88' : '#3b82a666'; g.fillRect(20, y - 17, (w - 40) * n / m.goal, 34);
        g.fillStyle = '#fff'; g.textAlign = 'left'; g.fillText(m.text, 32, y);
        g.textAlign = 'right'; g.fillText(n >= m.goal ? '완료' : `${n}/${m.goal}`, w - 32, y);
      });
    }, 0.95);

    // 정면의 폐가 입구
    wallBox(-3.2, -20, 2.6, 4.6, 1, brick); wallBox(3.2, -20, 2.6, 4.6, 1, brick); wallBox(0, -20.4, 4, 4.6, 0.3, concrete);
    block(0, 4.78, -20, 9.7, 0.45, 1.5, oldPlank).rotation.z = 0.02; block(0, 5.06, -20, 9.9, 0.1, 1.8, rust).rotation.z = 0.02;
    for (const x of [-4.55, -1.85, 1.85, 4.55]) block(x, 2.3, -19.5, 0.24, 4.6, 0.2, oldPlank);
    block(0, 3.52, -19.55, 3.8, 0.22, 0.3, oldPlank);
    for (const x of [-3.2, 3.2]) { prop('walllamp', x, 2.7, -19.49, 0, 1.5); lobbyKit.halo(building.group, x, 2.7, -19.25, 1.8); }
    board(0, 4.05, -19.42, 4.4, 0.8, 0, label([['연습 · 오래된 폐가', 60]], '#2a100d', '#ffcf9a'), 0.9, oldPlank);
    houseView = new THREE.Mesh(new THREE.PlaneGeometry(3.6, 3.5), new THREE.MeshBasicMaterial({ color: 0x15191c })); // 문 너머로 보이는 폐가
    houseView.position.set(0, 1.75, -20.23); building.group.add(houseView);
    building.spots.push({ x: 0, z: -18.2, r: 2.2, text: '연습: 폐가에서 좀비와 싸우기', button: '들어가기', use: () => enterGame() });
    // 정신병원 입구: 문이 열린 하얀 병원 벽
    {
      const x = -8.6, pale = mat(0xa9aca2, { roughness: 0.85 }), teal = mat(0x4f746d, { roughness: 0.5, metalness: 0.2 });
      wallBox(x - 1.8, -20, 1.4, 4.3, 0.8, concrete); wallBox(x + 1.8, -20, 1.4, 4.3, 0.8, concrete); wallBox(x, -20.3, 2.4, 4.3, 0.2, concrete); block(x, 3.55, -19.98, 2.4, 1.5, 0.76, concrete); block(x, 4.36, -20, 5.2, 0.14, 1.1, slab);
      for (const s of [-1, 1]) { block(x + s * 1.8, 0.7, -19.58, 1.42, 1.4, 0.05, pale); block(x + s * 1.16, 1.42, -19.58, 0.1, 2.84, 0.12, teal); const d = block(x + s * 1.62, 1.4, -19.34, 0.06, 2.7, 1.05, teal); d.rotation.y = s * 1.05; prop('walllamp', x + s * 1.85, 2.75, -19.59, 0, 1.3); lobbyKit.halo(building.group, x + s * 1.85, 2.75, -19.35, 1.5); }
      block(x, 2.86, -19.58, 2.42, 0.1, 0.12, teal);
      board(x, 3.62, -19.5, 3.9, 0.78, 0, label([['연습 · 정신병원', 62]], '#e4e8e0', '#8c1f1b'), 0.8);
      wardView = new THREE.Mesh(new THREE.PlaneGeometry(2.3, 2.82), new THREE.MeshBasicMaterial({ color: 0x10181a })); wardView.position.set(x, 1.41, -20.18); building.group.add(wardView);
      building.spots.push({ x, z: -18, r: 2.1, text: '연습: 버려진 정신병원에서 살아남기', button: '들어가기', use: () => enterGame('hospital') });
    }

    // 도시로 내려가는 사다리: 왼쪽 담 너머
    {
      const z = ROOF_LADDER, yellow = mat(0xe0a526, { metalness: 0.4, roughness: 0.45 });
      for (const e of [-0.32, 0.32]) { block(-29.62, 0.95, z + e, 0.07, 1.9, 0.07, yellow); block(-30.75, 0.95, z + e, 0.07, 1.9, 0.07, yellow); block(-30.18, 1.88, z + e, 1.2, 0.07, 0.07, yellow); }
      for (let y = 0.28; y < 1.3; y += 0.31) block(-29.62, y, z, 0.045, 0.045, 0.62, yellow);
      for (const e of [-2.05, 2.05]) block(-29.75, 1.75, z + e, 0.12, 3.5, 0.12, steel);
      board(-29.72, 3.0, z, 3.9, 0.95, Math.PI / 2, label([['도시로 내려가는 사다리', 48]], '#143a5a', '#ffe08a'), 0.95);
      for (const e of [-1.3, 1.3]) { prop('walllamp', -29.68, 2.2, z + e * 1.58, Math.PI / 2, 1.2); lobbyKit.halo(building.group, -29.4, 2.2, z + e * 1.58, 1.4); }
      paint(-26.6, z, 4.6, 2.2, 512, (g, w, h) => { g.fillStyle = '#e0a526'; for (let i = 0; i < 3; i++) { const x = w * (0.86 - i * 0.3); g.beginPath(); g.moveTo(x, h * 0.12); g.lineTo(x - w * 0.2, h / 2); g.lineTo(x, h * 0.88); g.lineTo(x - w * 0.08, h * 0.88); g.lineTo(x - w * 0.28, h / 2); g.lineTo(x - w * 0.08, h * 0.12); g.fill(); } });
      building.spots.push({ x: -28.7, z, r: 2, text: '도시로 내려가는 사다리', button: '내려가기', use: () => goCity() });
    }

    // 사격 연습장: 로비 오른쪽 끝
    wallBox(14.2, -15.5, 0.4, 3, 28, concrete); block(14.2, 3.05, -15.5, 0.56, 0.1, 28.1, slab);
    for (const x of [14.4, 29]) wallBox(x, 4.6, 0.35, 4.2, 0.35, steel);
    block(21.7, 4.1, 4.6, 14.9, 0.3, 0.4, steel);
    board(21.7, 3.4, 4.8, 6, 0.9, 0, label([['사격 연습장', 68]], '#2c4310', '#eef7d8'), 0.95);
    solid(21.7, -4, 9.5, 1, 0.7); block(21.7, 0.97, -4, 9.6, 0.07, 0.8, oldPlank); block(21.7, 0.47, -4, 9.4, 0.94, 0.55, plank);
    prop('ammobox', 18.2, 1, -4, 1.4, 1.2); prop('ammobox', 24.9, 1, -4.05, 0.3, 1.2);
    paint(21.7, -15, 14.4, 22, 640, (g, w, h) => {
      const m = w / 14.4;
      g.strokeStyle = '#d9d4c6'; g.lineWidth = 0.09 * m; g.font = `900 ${m * 0.9}px "Malgun Gothic", sans-serif`; g.textBaseline = 'bottom'; g.fillStyle = '#d9d4c6';
      for (const [z, d] of [[-9, 5], [-14, 10], [-20, 16], [-25.5, 22]]) { const y = (z + 26) * m; g.beginPath(); g.moveTo(0.2 * m, y); g.lineTo(w - 0.2 * m, y); g.stroke(); g.fillText(`${d}m`, 0.5 * m, y - 0.1 * m); }
    });
    for (const [z, m] of [[-9, 5], [-14, 10], [-20, 16], [-25.5, 22]]) { block(29.85, 1.05, z, 0.1, 2.1, 0.1, steel); board(29.75, 1.85, z, 1.1, 0.55, -Math.PI / 2, label([[`${m}m`, 130]], '#1c1f23', '#f3f0e6'), 0.5); }
    wallBox(21.7, -29.3, 15, 3.4, 0.5, brick); block(21.7, 3.44, -29.3, 15.2, 0.1, 0.7, slab);
    for (let r = 0; r < 3; r++) for (let i = 0; i < 23; i++) prop('tyre', 14.9 + i * 0.615 + (r % 2) * 0.05, 0.3 + r * 0.585, -28.95 + (i * 7 + r * 3) % 5 * 0.012, 0, 1, 0, (i * 5 + r) % 7);
    for (const x of [15.6, 27.8]) { prop('barrier', x, 0, -4, 0, 1); solid(x, -4, 1.55, 0.8, 0.6); }
    { // 무기 통: 기름통에 총을 꽂아 둔 것. 연습장 안에서만 모든 무기를 써 볼 수 있음
      const x = 15.25, z = -2.1; solid(x, z, 0.72, 0.9, 0.72);
      round(x, 0.44, z, 0.34, 0.86, rust, 0.34, 28); for (const y of [0.03, 0.3, 0.58, 0.86]) round(x, y, z, 0.355, 0.035, steel, 0.355, 28); round(x, 0.872, z, 0.315, 0.012, oldPlank, 0.315, 28);
      [['rifle', -0.14, 0.06, 0.1, 0.5], ['m4a1', 0.1, 0.13, -0.12, 2.1], ['shotgun', 0.03, -0.15, 0.06, 3.6], ['kar98k', -0.04, 0.0, -0.03, 5.1]].forEach(([look, dx, dz, lean, turn]) => {
        const gun = new THREE.Group(), show = arsenal.display(look, 0.95); show.rotation.x = Math.PI / 2; gun.add(show); gun.position.set(x + dx, 0.98, z + dz); gun.rotation.set(lean, turn, lean * 0.7, 'YXZ'); building.group.add(gun);
      });
      board(14.46, 2.0, z, 1.9, 0.62, Math.PI / 2, label([['무기 통', 92]], '#2c4310', '#eef7d8'), 0.7);
      building.spots.push({ x, z, r: 1.65, text: '무기 통 · 안 산 무기도 써 볼 수 있어요', button: '무기 바꾸기', use: () => openBin() });
    }

    // 화분: 콘크리트 통에 심은 나무와 풀
    [[-13, 26], [-13, 17], [-13.5, 6], [16.5, 14], [20, 24], [27, 12], [-24, -12], [-22, 20], [-25, 5], [5.5, -14], [-5.5, -14]].forEach(([x, z], i) => {
      solid(x, z, 1.3, 0.6, 1.3);
      for (const s of [-1, 1]) { block(x + s * 0.6, 0.31, z, 0.1, 0.62, 1.3, slab); block(x, 0.31, z + s * 0.6, 1.1, 0.62, 0.1, slab); }
      block(x, 0.27, z, 1.1, 0.54, 1.1, soil, false);
      const a = i * 2.4;
      if (i % 3 === 2) { prop('treeb', x - 0.15, 0.5, z, a, 1.35); prop('treeb', x + 0.2, 0.5, z + 0.1, a + 2.6, 1.1); } else prop('treea', x, 0.5, z, a, 1.35 + (i % 4) * 0.12);
      for (let k = 0; k < 9; k++) prop(k % 2 ? 'shruba' : 'shrubb', x + Math.sin(k * 2.4 + a) * 0.42, 0.52, z + Math.cos(k * 2.4 + a) * 0.42, k * 1.7, 1 + (k * 7 % 5) * 0.16);
    });
    for (const [x, z, t] of [[-6, 26.5, Math.PI], [-10, 21, Math.PI], [19, 18, 0], [-20, -4, 0]]) { solid(x, z, 2.4, 0.45, 0.7); prop('bench', x, 0, z, t); }
    for (const [x, z, t] of [[-20, 12, 0.12], [24.5, 18.5, 1.5]]) { prop('table', x, 0, z, t, 0.95); if (t < 1) solid(x, z, 2.1, 0.75, 2.8); else solid(x, z, 2.8, 0.75, 2.1); }
    prop('trashcan', -8.2, 0, 26.8, 0.6, 0.9); prop('trashcan', 17, 0, 18.1, 2, 0.9); solid(-8.2, 26.8, 0.5, 0.8, 0.5); solid(17, 18.1, 0.5, 0.8, 0.5);

    // 옥상으로 올라오는 계단실과 실외기
    wallBox(-26.6, 26.6, 6, 3.2, 6, brick); block(-26.6, 3.27, 26.6, 6.5, 0.18, 6.5, slab); block(-26.6, 3.42, 23.45, 6.5, 0.14, 0.12, steel);
    prop('shutter', -26, 0, 23.6, Math.PI); prop('walllamp', -27.2, 2.3, 23.58, Math.PI, 1.3); lobbyKit.halo(building.group, -27.2, 2.3, 23.35, 1.5);
    prop('utilitybox', -23.3, 0, 25.2, Math.PI / 2, 1.1); solid(-23.3, 25.2, 0.55, 1.2, 0.6);
    for (const y of [1, 2.1]) prop('aircon', -23.4, y, 27.6, Math.PI / 2, 1.1);
    wallBox(-23.5, -26.5, 9, 0.22, 2.2, slab);
    for (let i = 0; i < 5; i++) prop('aircon', -26.9 + i * 1.7, 0.6, -26.5, 0, 1.15);
    solid(-23.5, -26.5, 8, 1.3, 0.6);
    for (const y of [1.55, 1.68]) block(-23.5, y, -27.1, 9.6, 0.07, 0.07, bright);
    for (let x = -28; x < -18; x += 2.3) block(x, 0.85, -27.1, 0.05, 1.7, 0.05, steel);
    // 환기구
    for (const [x, z] of [[-27, -4], [-18, 27.5], [27, 27]]) { wallBox(x, z, 1.4, 1, 1.4, slab); round(x, 1.3, z, 0.4, 0.6, bright, 0.4); round(x, 1.68, z, 0.62, 0.2, bright, 0.7); }

    // 가로등
    for (const x of [-4.7, 4.7]) for (const z of [16.4, 6, -5]) { prop('lamp', x, 0, z, 0, 0.95); solid(x, z, 0.26, 3, 0.26); lobbyKit.halo(building.group, x, 3.12, z, 2.2); }
    for (const [x, y, z, c, power, far] of [[9.4, 2.7, 24.2, 0xffeed6, 50, 13], [0, 3.2, 16.4, 0xffb469, 24, 15], [0, 3.2, 1, 0xffb469, 24, 16], [0, 2.9, -17.6, 0xff9a4e, 18, 12], [-9.4, 2.9, -9, 0xffd9ac, 18, 11], [21.7, 3.2, 0, 0xfff0d0, 22, 15]]) {
      const l = new THREE.PointLight(c, power, far, 1.6);
      l.position.set(x, y, z);
      building.group.add(l);
    }

    window.dressRoof(THREE, { building, solid, block, round, still, board, label, prop, halo: (x, y, z, s) => lobbyKit.halo(building.group, x, y, z, s), wood: plank, dark: oldPlank, slab, steel, bright, rust, warm }); // 물탱크 탑과 쉼터
    lobbyKit.place(building.group, put);
    lobbyKit.bake(building.group);
    { // 닿는 곳이 어두워지는 그림
      const g = shade.getContext('2d'), k = 1024 / 60;
      g.fillStyle = '#fff'; g.fillRect(0, 0, 1024, 1024);
      for (const [blur, alpha, grow] of [[14, 0.55, 0.25], [5, 0.6, 0.06]]) {
        g.filter = `blur(${blur}px)`; g.fillStyle = `rgba(0,0,0,${alpha})`;
        for (const b of building.boxes) if (b.y0 < 0.3) g.fillRect((b.x0 - grow + 30) * k, (b.z0 - grow + 30) * k, (b.x1 - b.x0 + grow * 2) * k, (b.z1 - b.z0 + grow * 2) * k);
      }
      g.filter = 'blur(12px)'; g.fillStyle = 'rgba(0,0,0,.6)'; g.fillRect((5.9 + 30) * k, (19 + 30) * k, 7.4 * k, 9.3 * k);
      g.filter = 'none'; shadeMap.needsUpdate = true;
    }
  }

  // 1번 맵: 오래된 폐가
  let haunt = null; // 폐가의 오싹한 볼거리 (haunt.js)
  const hauntSay = (name, p, { near = 99, ...o }) => { const from = heard(p); sound.play(name, { ...o, from: { ...from, far: Math.min(near, from.far) } }); }; // near: 아무리 멀어도 이만큼 떨어진 것처럼 들림
  function buildHouse() {
    let seed = 7; // 같은 모양으로 낡게 만들기 위한 고정된 무작위 수
    const rnd = (a = 0, b = 1) => { seed = (seed * 16807) % 2147483647; return a + seed / 2147483647 * (b - a); };
    const { surface } = houseKit;
    const shape = (x, y, z, geo, m, turn = 0, tip = 0) => { const o = new THREE.Mesh(geo, m); o.position.set(x, y, z); o.rotation.set(0, turn, tip); o.castShadow = o.receiveShadow = true; building.group.add(o); return o; };
    const turned = (m) => { for (const k of ['map', 'normalMap', 'roughnessMap']) m[k].rotation = Math.PI / 2; return m; }; // 나뭇결을 눕힘
    const plasterMat = surface('worn_mossy_plasterwall', 3.2, { color: 0xb9b2a2 }), stoneMat = surface('mossy_stone_wall', 2.2, { color: 0xb4bab4 });
    const woodMat = turned(surface('weathered_planks', 1.7, { color: 0xc9beb0 })), floorMat = surface('old_wood_floor', 2.4, { color: 0xd8c8b8 });
    const oldWoodMat = turned(surface('weathered_planks', 1.7, { color: 0x857868 })), barkMat = surface('bark_brown_02', 1, { color: 0x9a938a });
    const { soft, rug } = decorKit, sofaMat = decorKit.fabric(0x8a4a46), clothMat = decorKit.fabric(0xa8a48e), pillowMat = decorKit.fabric(0xc9c7b8), rustMat = surface('rusty_metal_02', 1.6, { color: 0x8a7a70, metalness: 0.35 });
    const glassMat = mat(0x22303a, { roughness: 0.2 });
    houseKit.aged(plasterMat, stoneMat);

    addFloor(houseKit.ground(HALF));
    addEdge(3, stoneMat);

    // 벽 세우기. along: 벽이 뻗는 방향, holes: 문(door), 창문(window), 무너진 곳(gap)
    const T = 0.35, { H } = building.house = { X: 17, Z: 11, H: 4.2, R: 8.85 }; // 집 크기: 가운데에서 벽까지, 천장 높이, 지붕 꼭대기 높이
    const { X, Z, R } = building.house;
    const props = {}, prop = (name, ...at) => (props[name] ??= []).push(at); // 놓을 소품들
    function wall(along, fixed, a, b, holes) {
      const piece = (p, q, y0, y1) => {
        if (q - p < 0.01) return;
        const x = along === 'x' ? (p + q) / 2 : fixed, z = along === 'x' ? fixed : (p + q) / 2;
        const w = along === 'x' ? q - p : T, d = along === 'x' ? T : q - p;
        solid(x, z, w, y1, d, y0);
        decor(x, (y0 + y1) / 2, z, w, y1 - y0, d, plasterMat);
      };
      const place = (p, y, w, h, material, thick = 0.08) => decor(along === 'x' ? p : fixed, y, along === 'x' ? fixed : p, along === 'x' ? w : T + thick, h, along === 'x' ? T + thick : w, material);
      let at = a;
      for (const [type, c, w] of holes) {
        piece(at, c - w / 2, 0, H);
        at = c + w / 2;
        if (type === 'door') {
          piece(c - w / 2, at, 2.5, H);
          place(c - w / 2 + 0.05, 1.25, 0.1, 2.5, oldWoodMat); place(at - 0.05, 1.25, 0.1, 2.5, oldWoodMat); place(c, 2.46, w, 0.1, oldWoodMat);
        } else if (type === 'window') {
          piece(c - w / 2, at, 0, 1); piece(c - w / 2, at, 2.3, H);
          place(c, 1.02, w + 0.2, 0.08, oldWoodMat, 0.2);
          const board = place(c, 2.05, w + 0.3, 0.18, woodMat, 0.1); // 비스듬히 박아 둔 판자
          board.rotation[along === 'x' ? 'z' : 'x'] = rnd(-0.16, 0.16);
        } else { // 무너진 곳: 울퉁불퉁한 가장자리와 돌무더기
          for (const side of [-1, 1]) for (let i = 0; i < 4; i++) place(c + side * (w / 2 + 0.02 - i * 0.05), H - 0.3 - i * 0.45, 0.35 - i * 0.05, 0.4, plasterMat, -0.03);
          for (let i = 0; i < 16; i++) {
            const m = decor(0, rnd(0.05, 0.14), 0, rnd(0.15, 0.4), rnd(0.1, 0.25), rnd(0.15, 0.4), rnd() > 0.5 ? plasterMat : stoneMat);
            const p = c + rnd(-w / 2, w / 2), q = fixed + rnd(-1.3, 1.3);
            m.position.x = along === 'x' ? p : q; m.position.z = along === 'x' ? q : p;
            m.rotation.set(rnd(0, 1), rnd(0, 3), rnd(0, 1));
          }
        }
      }
      piece(at, b, 0, H);
    }
    decor(0, -0.02, 0, X * 2 + 0.4, 0.1, Z * 2 + 0.4, floorMat);
    // 바깥벽
    wall('x', Z, -X - 0.17, X + 0.17, [['window', -13.5, 2.4], ['window', -9, 2.4], ['door', 0, 3], ['window', 9, 2.4], ['window', 13.5, 2.4]]);
    wall('x', -Z, -X - 0.17, X + 0.17, [['window', -13, 2.4], ['gap', -1, 3], ['door', 10, 2.4]]);
    wall('z', -X, -Z + 0.17, Z - 0.17, [['gap', -6, 3], ['window', 5, 2.4]]);
    wall('z', X, -Z + 0.17, Z - 0.17, [['window', -5, 2.4], ['door', 6, 2.4]]);
    // 방을 나누는 벽
    wall('z', -6, -Z + 0.17, Z - 0.17, [['door', -6, 2.4], ['door', 5, 2.4]]);
    wall('z', 6, -Z + 0.17, Z - 0.17, [['door', -7, 2.4], ['door', 6, 2.4]]);
    wall('x', -1, -X + 0.17, -6.17, [['door', -11, 2.4]]);
    wall('x', 0, 6.17, X - 0.17, [['door', 12, 2.4]]);
    wall('x', -4, -5.83, 5.83, [['door', 0, 2.4]]);

    // 구멍 난 천장과 지붕
    solid(0, 0, X * 2 + 0.4, H + 0.2, Z * 2 + 0.4, H, { cameraOnly: true });
    for (let z = -Z + 0.2; z < Z; z += 0.52) for (const x of [-14.1, -8.5, -2.8, 2.8, 8.5, 14.1]) if (rnd() > 0.36) decor(x, H + 0.05, z, 5.62, 0.07, 0.46, woodMat).rotation.x = rnd(-0.04, 0.04);
    for (let x = -X; x <= X; x += 3.4) for (const side of [-1, 1]) decor(x, R - 0.07 - 5.95 * 0.376, side * 5.95, 0.17, 0.22, 12.8, oldWoodMat).rotation.x = side * 0.36;
    decor(0, R - 0.05, 0, X * 2 + 0.8, 0.28, 0.28, oldWoodMat);
    for (const side of [-1, 1]) for (let q = 0; q < 16; q++) for (const x of [-14.6, -8.76, -2.92, 2.92, 8.76, 14.6]) {
      const hole = Math.hypot(x - 6 * side, (q - 8) * 0.8) < 4.4;
      if (rnd() < (hole ? 0.8 : 0.12)) continue;
      const out = 0.4 + q * 0.74;
      const p = decor(x, R - 0.05 - out * 0.376, side * out, 5.8, 0.07, 0.82, woodMat);
      (building.slopes ??= []).push({ x0: x - 2.92, x1: x + 2.92, near: out - 0.42, far: out + 0.42, side }); // 밟고 설 수 있는 지붕 조각
      p.rotation.set(side * 0.36, 0, rnd(-0.015, 0.015));
    }
    // 양쪽 옆의 세모난 벽
    for (const side of [-1, 1]) for (let z = -Z + 0.3; z < Z; z += 0.62) { const h = R - 0.25 - Math.abs(z) * 0.376 - H; if (h > 0.1 && rnd() > 0.1) decor(side * X, H + h / 2, z, 0.09, h, 0.58, rnd() > 0.3 ? woodMat : oldWoodMat); }
    // 현관 지붕과 계단, 바깥에 뻗은 마루
    for (const x of [-4, -1.9, 1.9, 4]) addBox(x, 13.9, 0.26, 3.2, 0.26, oldWoodMat);
    decor(0, 3.34, 12.7, 9.2, 0.12, 3.2, woodMat).rotation.set(0.1, 0, 0.02);
    solid(0, 12.7, 9.2, 3.4, 3.2, 3.2);
    decor(0, 0.02, 12.6, 8.6, 0.08, 3, oldWoodMat);

    // ----- 가구 -----
    function shelf(x, z, w, d, h = 2.3) { // 물건이 남은 선반
      const thing = (a, y, l, hh, dd, kind, bit, long) => { // 책, 병, 깡통, 나무 상자
        const q = decorKit.rnd, at = (geo, m, off, tip = 0) => shape(long ? x + a + off : x, y, long ? z : z + a + off, geo, m, q(0, 6), tip);
        if (kind < 2) for (let o = -l / 2; o < l / 2;) { const t = q(0.028, 0.055), k = hh * q(0.8, 1), m = decorKit.bookMats[Math.floor(q(0, 5))], b = bit(a + o + t / 2, y + k / 2, t * 0.94, k, dd, m); if (q() < 0.15) b.rotation[long ? 'z' : 'x'] = q(-0.16, 0.16); o += t; }
        else if (kind === 2) at(decorKit.can(Math.min(0.05, l / 2), hh * 0.55), rustMat, 0);
        else if (kind === 3) bit(a, y + hh * 0.35, l, hh * 0.7, dd, woodMat);
        else at(decorKit.bottle(Math.min(0.045, l / 2), hh), [decorKit.glass, decorKit.brown, decorKit.jar][Math.floor(q(0, 3))], 0);
      };
      solid(x, z, w, h, d);
      const long = w > d, len = long ? w : d, deep = long ? d : w;
      const bit = (along, y, l, hh, dd, m) => decor(long ? x + along : x, y, long ? z : z + along, long ? l : dd, hh, long ? dd : l, m);
      for (const e of [-1, 1]) bit(e * (len / 2 - 0.04), h / 2, 0.08, h, deep, oldWoodMat);
      for (let y = 0.12; y < h; y += 0.54) {
        bit(0, y, len - 0.1, 0.06, deep, oldWoodMat);
        if (y > h - 0.4) continue;
        for (let a = -len / 2 + 0.2; a < len / 2 - 0.2; a += rnd(0.12, 0.5)) if (rnd() > 0.4) { const hh = rnd(0.14, 0.34), l = rnd(0.07, 0.2), dd = deep * rnd(0.4, 0.75), kind = Math.floor(rnd(0, 5)); thing(a, y + 0.03, l, hh, dd, kind, bit, long); }
      }
    }
    function table(x, z, w, d, m = oldWoodMat) {
      solid(x, z, w, 0.82, d); decor(x, 0.78, z, w, 0.08, d, m);
      for (const a of [-1, 1]) for (const b of [-1, 1]) decor(x + a * (w / 2 - 0.1), 0.37, z + b * (d / 2 - 0.1), 0.1, 0.74, 0.1, m);
    }
    function chair(x, z, turn, fallen) {
      const g = new THREE.Group(); g.position.set(x, fallen ? 0.24 : 0, z); g.rotation.set(fallen ? Math.PI / 2 : 0, turn, 0, 'YXZ');
      building.group.add(g);
      for (const [px, py, pz, w, h, d] of [[0, 0.46, 0, 0.46, 0.05, 0.46], [0, 0.98, -0.21, 0.46, 0.14, 0.04], [0, 0.74, -0.21, 0.46, 0.08, 0.04], [-0.2, 0.52, -0.21, 0.05, 1.04, 0.05], [0.2, 0.52, -0.21, 0.05, 1.04, 0.05], [-0.2, 0.22, 0.2, 0.05, 0.45, 0.05], [0.2, 0.22, 0.2, 0.05, 0.45, 0.05]]) {
        const m = decor(px, py, pz, w, h, d, oldWoodMat); g.add(m); m.userData.loose = true;
      }
      g.updateMatrixWorld(true); for (const m of [...g.children]) building.group.attach(m); building.group.remove(g);
    }
    function bed(x, z, turn) { // turn 1: 머리가 오른쪽
      solid(x, z, 2.3, 0.62, 1.7); decor(x, 0.3, z, 2.3, 0.22, 1.7, oldWoodMat); shape(x, 0.53, z, soft(2.15, 0.26, 1.56, 0.07, 0.05), clothMat);
      decor(x + turn * 1.16, 0.6, z, 0.1, 1.2, 1.7, oldWoodMat); decor(x - turn * 1.16, 0.35, z, 0.1, 0.7, 1.7, oldWoodMat); shape(x + turn * 0.8, 0.7, z - 0.1, soft(0.44, 0.16, 0.86, 0.075, 0.03), pillowMat, 0.12);
      shape(x - turn * 0.45, 0.6, z + 0.1, soft(1.22, 0.2, 1.68, 0.05, 0.04), sofaMat, 0.05);
    }
    const sofa = (x, z, face) => { // 푹 꺼진 방석, 둥근 팔걸이, 기울어진 등받이 쿠션
      solid(x, z, 2.8, 0.62, 1.1); solid(x, z - face * 0.62, 2.8, 1.08, 0.26); for (const a of [-1.35, 1.35]) solid(x + a, z, 0.24, 0.78, 1.1);
      shape(x, 0.27, z, soft(2.76, 0.36, 1.06, 0.05), sofaMat); shape(x, 0.6, z - face * 0.62, soft(2.8, 1, 0.3, 0.13), sofaMat);
      for (const a of [-1.35, 1.35]) shape(x + a, 0.41, z, soft(0.28, 0.78, 1.12, 0.12), sofaMat);
      for (const a of [-0.61, 0.61]) { shape(x + a, 0.54, z + face * 0.07, soft(1.17, 0.22, 0.9, 0.08, 0.05), sofaMat, decorKit.rnd(-0.03, 0.03)); shape(x + a, 0.84, z - face * 0.4, soft(1.12, 0.52, 0.22, 0.1), sofaMat, decorKit.rnd(-0.04, 0.04)).rotation.x = face * -0.16; }
      for (const a of [-1.25, 1.25]) for (const b of [-0.42, 0.42]) decor(x + a, 0.05, z + b, 0.09, 0.1, 0.09, oldWoodMat);
    };

    // 거실 (앞 왼쪽)
    sofa(-12, 8.6, -1); table(-12, 6, 1.8, 0.9); sofa(-12, 3, 1);
    shelf(-16.55, 9, 0.5, 2.6); shelf(-16.55, 1.2, 0.5, 2.6); addBox(-7, 9.9, 1.2, 1.1, 1.3, woodMat);
    shape(-12, 0.05, 6, rug(5, 4), decorKit.rugMats[0], 0.05);
    chair(-9.4, 6.2, -1.4); chair(-14.9, 6.4, 1.9, true);
    // 서재 (뒤 왼쪽): 벽난로와 책장
    shelf(-15, -1.45, 3, 0.5, 2.6); shelf(-8, -1.45, 2.4, 0.5, 2.6); shelf(-8.4, -10.55, 3.4, 0.5, 2.6);
    addBox(-11.3 - 4.2, -10.2, 2.2, 2, 1.1, stoneMat); addBox(-15.5, -10.5, 1.3, 10, 0.8, stoneMat);
    decor(-15.5, 0.55, -9.63, 1.1, 0.95, 0.08, glassMat);
    table(-11.3, -8.7, 2.2, 1); chair(-11.2, -7.7, 3.3); chair(-9.2, -8.2, 0.6, true);
    // 현관 홀: 기둥과 긴 식탁
    for (const x of [-3.4, 3.4]) for (const z of [-1, 7]) { addBox(x, z, 0.42, H, 0.42, oldWoodMat); decor(x, 0.15, z, 0.6, 0.3, 0.6, stoneMat); decor(x, H - 0.15, z, 0.6, 0.3, 0.6, oldWoodMat); }
    table(0, 2.6, 1.5, 4); chair(-1.3, 1.7, 1.5); chair(-1.3, 3.4, 1.7); chair(1.35, 2.2, -1.6); chair(1.7, 4, -0.9, true);
    addBox(-5.45, 1, 0.65, 1.15, 2, woodMat); addBox(5.4, 1.6, 0.75, 1.15, 2.2, woodMat); addBox(-5.3, 9.8, 0.9, 0.9, 1.4, woodMat);
    shape(0, 0.05, 7.6, rug(2.2, 5.6), decorKit.rugMats[0], -0.03);
    // 창고 (뒤 가운데)
    shelf(-5.55, -9, 0.5, 2.6); shelf(5.55, -9.7, 0.5, 2.2); shelf(3.6, -4.45, 2.6, 0.5);
    prop('crate', 3.4, 0, -10.2, 0.1, 1.4); prop('cratefull', 3.4, 0.42, -10.2, 0.1, 1.4); prop('crate', 3.45, 0.8, -10.2, 0.25, 1.4); solid(3.4, -10.2, 1.2, 1.2, 0.8);
    prop('toolchest', -3.4, 0, -4.65, Math.PI, 1.2); solid(-3.4, -4.6, 0.9, 0.8, 0.6);
    // 부엌 (앞 오른쪽)
    addBox(11.3, 10.35, 7.4, 0.95, 0.85, woodMat); decor(11.3, 0.98, 10.32, 7.5, 0.06, 0.95, stoneMat);
    solid(16.35, 1.9, 0.9, 2, 0.95); { const f = decorKit.fridge(); f.position.set(16.37, 0, 1.9); f.rotation.y = -Math.PI / 2; building.group.add(f); } addBox(16.35, 9, 0.85, 1, 1.1, rustMat); shelf(8, 0.45, 2.4, 0.5);
    table(10.6, 3.1, 2.4, 1.3); chair(9.7, 2, 0.1); chair(11.4, 2.1, -0.2); chair(12.6, 3.2, -1.5); chair(8.7, 3.9, 0.8, true);
    // 침실 (뒤 오른쪽)
    bed(15.4, -9.2, 1); bed(15.4, -1.9, 1); addBox(8, -0.6, 1.9, 2.3, 0.75, woodMat); shelf(6.55, -3.2, 0.5, 2.2); addBox(16.5, -7.4, 0.7, 0.65, 0.7, oldWoodMat);
    chair(12.6, -4.6, 0.7, true); shape(11.5, 0.05, -5.6, rug(3.6, 4.4), decorKit.rugMats[1], 0.07);

    // ----- 마당 -----
    // 돌문
    for (const x of [-2.9, 2.9]) { addBox(x, 27, 0.9, 3.2, 0.9, stoneMat); decor(x, 3.28, 27, 1.1, 0.16, 1.1, stoneMat); }
    solid(0, 27, 7, 3.9, 0.7, 3.36); decor(0, 3.62, 27, 7, 0.52, 0.6, oldWoodMat);
    for (const [x, w] of [[-7.4, 7.6], [7.4, 7.6]]) addBox(x, 27, w, 1.1, 0.5, stoneMat);
    // 우물
    addBox(9, 18.5, 2, 0.9, 2, stoneMat); decor(9, 0.92, 18.5, 1.4, 0.04, 1.4, glassMat);
    for (const x of [8.2, 9.8]) decor(x, 1.7, 18.5, 0.12, 1.8, 0.12, oldWoodMat);
    decor(9, 2.65, 18.5, 2.4, 0.1, 1.7, woodMat).rotation.z = 0.1;
    // 큰 헛간: 두 곳으로 드나들 수 있음
    {
      const x = -22, z = 20, w = 9.4, d = 8.4, h = 3.5;
      const side = (px, pz, ww, dd, y0 = 0) => { solid(px, pz, ww, h, dd, y0); decor(px, (h + y0) / 2, pz, ww, h - y0, dd, woodMat); };
      side(x - w / 2, z, 0.25, d); side(x, z + d / 2, w, 0.25);
      side(x - 3.05, z - d / 2, 3.3, 0.25); side(x + 3.05, z - d / 2, 3.3, 0.25); side(x, z - d / 2, 2.8, 0.25, 2.7);
      side(x + w / 2, z - 2.75, 0.25, 2.9); side(x + w / 2, z + 2.75, 0.25, 2.9); side(x + w / 2, z, 0.25, 2.6, 2.7);
      solid(x, z, w - 0.1, h + 0.35, d - 0.1, h);
      for (let k = -4.6; k <= 4.6; k += 0.62) if (rnd() > 0.12) decor(x + rnd(-0.1, 0.1), h + 0.2 + rnd(0, 0.05), z + k, w + 0.9, 0.08, 0.58, rnd() > 0.5 ? woodMat : oldWoodMat);
      for (const px of [-3, 3]) decor(x + px, h - 0.12, z, 0.2, 0.24, d, oldWoodMat);
      const hay = surface('leafy_grass', 1.1, { color: 0xc9a25a, roughnessMap: null });
      for (const [px, pz, py] of [[-3.6, 3.2, 0], [-2.1, 3.3, 0], [-3.7, 2.1, 0], [-3, 3.2, 1]]) { decor(x + px, py * 0.86 + 0.42, z + pz, 1.36, 0.84, 0.98, hay).rotation.y = rnd(-0.1, 0.1); if (!py) solid(x + px, z + pz, 1.36, 0.85, 0.98); }
      solid(x - 3, z + 3.2, 1.36, 1.7, 0.98, 0.85);
      shelf(x - 4.3, z - 2.4, 0.5, 2.4, 2); prop('trashcan', x + 3.8, 0, z + 3.5, 1, 1); solid(x + 3.8, z + 3.5, 0.6, 0.9, 0.6);
    }
    // 망루: 사다리 쪽 벽을 타고 올라갈 수 있음
    {
      const x = 22, z = 21, h = 3.3;
      for (const a of [-1.75, 1.75]) for (const b of [-1.75, 1.75]) addBox(x + a, z + b, 0.28, 5.7, 0.28, oldWoodMat);
      solid(x, z, 3.8, h, 3.8, h - 0.25); for (let k = -1.7; k <= 1.8; k += 0.5) decor(x, h - 0.06, z + k, 3.9, 0.1, 0.46, woodMat);
      for (const [a, b, w, d] of [[0, 1.85, 3.6, 0.08], [-1.85, 0, 0.08, 3.6], [1.85, 0, 0.08, 3.6]]) { decor(x + a, h + 0.9, z + b, w, 0.12, d, woodMat); decor(x + a, h + 0.45, z + b, w, 0.1, d, woodMat); }
      solid(x, z, 4.4, 5.95, 4.4, 5.7); decor(x, 5.95, z - 1.05, 4.7, 0.1, 2.4, woodMat).rotation.x = -0.25; decor(x, 5.95, z + 1.05, 4.7, 0.1, 2.4, woodMat).rotation.x = 0.25;
      solid(x, z - 1.95, 0.9, h, 0.14); for (const a of [-0.4, 0.4]) decor(x + a, h / 2 + 0.2, z - 1.98, 0.09, h + 0.4, 0.09, oldWoodMat);
      for (let y = 0.35; y < h; y += 0.36) decor(x, y, z - 1.98, 0.8, 0.07, 0.07, oldWoodMat);
      for (const a of [-1, 1]) { const m = decor(x + a * 1.77, 1.6, z, 0.1, 0.14, 4.3, oldWoodMat); m.rotation.x = 0.72 * a; }
    }
    // 물탱크
    {
      const x = 25.5, z = 11.5, tank = new THREE.CylinderGeometry(1.45, 1.45, 2.4, 28);
      const uv = tank.attributes.uv; for (let i = 0; i < uv.count; i++) uv.setXY(i, uv.getX(i) * 8, uv.getY(i) * 2.4);
      for (const a of [-1.05, 1.05]) for (const b of [-1.05, 1.05]) addBox(x + a, z + b, 0.18, 2.8, 0.18, rustMat);
      const m = new THREE.Mesh(tank, rustMat); m.position.set(x, 4, z); m.castShadow = m.receiveShadow = true; building.group.add(m);
      solid(x, z, 2.6, 5.2, 2.6, 2.8); decor(x, 2.78, z, 2.7, 0.12, 2.7, oldWoodMat);
    }
    // 녹슨 버스
    {
      const x = 24.5, z = -4;
      solid(x, z, 2.5, 2.9, 8.6); decor(x, 0.95, z, 2.5, 1.1, 8.6, rustMat); decor(x, 2.75, z, 2.5, 0.3, 8.6, rustMat); decor(x, 2.05, z, 2.38, 1.12, 8.4, glassMat);
      for (let k = -4.2; k <= 4.21; k += 1.2) for (const a of [-1.21, 1.21]) decor(x + a, 2.05, z + k, 0.09, 1.12, 0.16, rustMat);
      decor(x, 0.62, z + 4.4, 2.5, 0.24, 0.2, oldWoodMat); decor(x, 0.62, z - 4.4, 2.5, 0.24, 0.2, oldWoodMat);
      for (const a of [-1.22, 1.22]) for (const b of [-2.8, 2.7]) prop('tyre', x + a, 0.46, z + b, Math.PI / 2, 1.6);
      for (const [a, b] of [[-2.2, -2.5], [-2.35, -2.2]]) prop('tyre', x + a, 0.1, z + b, 0, 1.2, Math.PI / 2);
    }
    // 지나갈 수 있는 쇠 상자(컨테이너) 두 개
    const innerMat = surface('rusty_metal_02', 1.6, { color: 0x5a4c42, metalness: 0, roughness: 1, roughnessMap: null, metalnessMap: null, envMapIntensity: 0.3 });
    for (const [x, z, along] of [[-23.5, -7, 'z'], [21, -21.5, 'x']]) {
      const put = (a, b, w, h, d, y) => { const f = along === 'z' ? [x + a, z + b, w, d] : [x + b, z + a, d, w]; solid(f[0], f[1], f[2], y + h / 2, f[3], y - h / 2); decor(f[0], y, f[1], f[2], h, f[3], rustMat); };
      put(-1.35, 0, 0.12, 2.7, 6.6, 1.35); put(1.35, 0, 0.12, 2.7, 6.6, 1.35); put(0, 0, 2.6, 0.14, 6.5, 2.75);
      for (let k = -3; k <= 3; k += 0.5) for (const a of [-1.44, 1.44]) { const m = along === 'z' ? decor(x + a, 1.35, z + k, 0.08, 2.6, 0.2, rustMat) : decor(x + k, 1.35, z + a, 0.2, 2.6, 0.08, rustMat); m.castShadow = false; }
      decor(x, 0.03, z, along === 'z' ? 2.7 : 6.6, 0.06, along === 'z' ? 6.6 : 2.7, oldWoodMat);
      for (const a of [-1.27, 1.27]) (along === 'z' ? decor(x + a, 1.36, z, 0.03, 2.62, 6.5, innerMat) : decor(x, 1.36, z + a, 6.5, 2.62, 0.03, innerMat)).castShadow = false; decor(x, 2.67, z, along === 'z' ? 2.56 : 6.5, 0.02, along === 'z' ? 6.5 : 2.56, innerMat).castShadow = false; // 안쪽 벽과 천장은 그을리고 녹슬어 어두움
    }
    // 무너진 돌집
    {
      const x = -20, z = -21;
      const part = (px, pz, w, h, d) => { addBox(x + px, z + pz, w, h, d, stoneMat); };
      part(-4.5, -2.4, 0.5, 2.7, 3.2); part(-4.5, 2.6, 0.5, 1.7, 2.8); part(-3.2, 4, 3.1, 2.3, 0.5); part(3.4, 4, 2.7, 1.2, 0.5);
      part(4.5, 2.2, 0.5, 2.6, 3.2); part(4.5, -3, 0.5, 1.5, 2); part(-1.6, -4, 5.8, 3, 0.5); part(3.6, -4, 1.9, 1.9, 0.5); part(0.2, 0.4, 0.6, 2.2, 0.6);
      for (let i = 0; i < 46; i++) { const m = decor(x + rnd(-6, 6), rnd(0.03, 0.12), z + rnd(-5.4, 5.4), rnd(0.15, 0.55), rnd(0.12, 0.3), rnd(0.15, 0.5), stoneMat); m.rotation.set(rnd(0, 1), rnd(0, 3), rnd(0, 1)); }
      table(x + 2.4, z - 2.4, 1.6, 0.9);
    }
    // 무덤가
    for (let i = 0; i < 4; i++) for (let k = 0; k < 3; k++) {
      const x = 1.5 + i * 3.3 + rnd(-0.2, 0.2), z = -17 - k * 3.6 + rnd(-0.2, 0.2), h = rnd(0.8, 1.15);
      if (i === 2 && k === 1) continue;
      solid(x, z, 0.8, h, 0.3);
      const m = decor(x, h / 2 - 0.05, z, 0.78, h, 0.17, stoneMat); m.rotation.set(rnd(-0.12, 0.12), rnd(-0.1, 0.1), rnd(-0.09, 0.09));
      if (rnd() > 0.5) { decor(x, h + 0.2, z, 0.12, 0.55, 0.12, stoneMat); decor(x, h + 0.28, z, 0.4, 0.11, 0.11, stoneMat); }
      decor(x, 0.05, z + 1, 0.9, 0.16, 1.6, barkMat).rotation.set(0.02, 0, rnd(-0.03, 0.03));
    }
    addBox(8.1, -20.6, 1.5, 0.7, 1.5, stoneMat); addBox(8.1, -20.6, 0.8, 2.3, 0.8, stoneMat); decor(8.1, 2.75, -20.6, 0.2, 1, 0.2, stoneMat); decor(8.1, 2.85, -20.6, 0.72, 0.2, 0.2, stoneMat); // 큰 비석
    // 화장실, 장작더미, 자동차
    addBox(-11, -16.5, 1.8, 2.6, 1.8, woodMat); decor(-11, 2.7, -16.5, 2.2, 0.1, 2.2, oldWoodMat).rotation.x = 0.1; decor(-11, 1.15, -15.58, 0.9, 2.1, 0.05, oldWoodMat);
    const log = new THREE.CylinderGeometry(0.2, 0.2, 2.6, 10);
    for (const [x, z] of [[-19.2, 9], [13.5, -13.6]]) {
      solid(x, z, 1.8, 1.05, 2.6);
      for (let row = 0; row < 3; row++) for (let i = 0; i < 4 - row; i++) { const m = new THREE.Mesh(log.clone(), barkMat); m.position.set(x - 0.62 + row * 0.2 + i * 0.41, 0.2 + row * 0.35, z + rnd(-0.08, 0.08)); m.rotation.set(Math.PI / 2, rnd(0, 6), 0); m.castShadow = m.receiveShadow = true; building.group.add(m); }
    }
    addBox(21.5, -14.5, 2, 0.95, 4.6, rustMat); addBox(21.5, -14.2, 1.7, 1.6, 2.2, rustMat); decor(21.5, 1.28, -14.2, 1.76, 0.42, 1.9, glassMat);
    for (const x of [20.55, 22.45]) for (const z of [-16, -13]) prop('tyre', x, 0.33, z, Math.PI / 2, 1.15);
    // 나무 상자와 여러 소품
    [[-7, 17, 1.3], [-8.4, 17.3, 1.1], [15.5, 15, 1.3], [-26.5, -1, 1.3], [-25, 3.5, 1.2], [19.8, 6.4, 1.3], [-3, -15, 1.3], [-4.4, -15.3, 1.1], [-13, -22, 1.2], [15.5, -20, 1.2], [27.3, 4.5, 1.2]]
      .forEach(([x, z, k]) => addBox(x, z, k, k, k, woodMat));
    prop('table', 14.5, 0, 20.5, 0.4, 1); solid(14.5, 20.5, 2.2, 0.78, 2.6); prop('bench', -5.3, 0, 21.5, 0.5, 1); solid(-5.3, 21.5, 2.2, 0.8, 1.2);
    for (const [x, z, t] of [[4.6, 23.2, 0.3], [-10.5, 21.6, -0.4], [-20.2, -11.6, 0.2], [17.5, -10.5, 1.4]]) { prop('barrier', x, 0, z, t, 1.15); const w = Math.abs(Math.cos(t)) * 1.7 + 0.3, d = Math.abs(Math.sin(t)) * 1.7 + 0.5; solid(x, z, w, 0.93, d); }
    for (const [x, z] of [[18.1, 9.5], [-18, -9.6], [-15.6, 12], [27.6, 14.6]]) { prop('trashcan', x, 0, z, x, 1); solid(x, z, 0.6, 0.9, 0.55); }
    prop('utilitybox', 17.6, 0, -8, Math.PI / 2, 1.3); solid(17.6, -8, 0.6, 1.4, 0.7);
    // 부서진 울타리
    for (const [x0, z0, dx, dz, n] of [[-15, 24.5, 1, 0, 9], [13, 24.5, 1, 0, 6], [-28, -14, 0, 1, 5], [28, 17, 0, 1, 7], [0, -14.6, 1, 0, 11], [-1, -28, 1, 0, 14]])
      for (let i = 0; i < n; i++) if (rnd() > 0.25) {
        const p = decor(x0 + dx * i, rnd(0.4, 0.6), z0 + dz * i, dx ? 0.22 : 0.06, 1.2, dx ? 0.06 : 0.22, woodMat);
        p.rotation.set(rnd(-0.2, 0.2), 0, rnd(-0.2, 0.2));
      }
    lobbyKit.place(building.group, props);
    // 말라 죽은 나무
    const limb = new THREE.CylinderGeometry(0.55, 1, 1, 9), tips = [], trees = [];
    for (let i = 0, uv = limb.attributes.uv; i < uv.count; i++) uv.setXY(i, uv.getX(i) * 1.2, uv.getY(i) * 1.6);
    function branch(parent, len, r, depth) {
      const m = new THREE.Mesh(limb, barkMat);
      m.scale.set(r, len, r); m.position.y = len / 2; m.castShadow = true;
      parent.add(m); trees.push(m);
      if (!depth) { const tip = new THREE.Object3D(); tip.position.y = len * 0.9; parent.add(tip); tips.push(tip); return; }
      for (let i = 0; i < 3; i++) {
        const g = new THREE.Group();
        g.position.y = len * rnd(0.65, 0.98);
        g.rotation.set(rnd(0.4, 1), i * 2.1 + rnd(0, 1), 0, 'YXZ');
        parent.add(g);
        branch(g, len * rnd(0.5, 0.68), r * 0.5, depth - 1);
      }
    }
    for (const [x, z] of [[-12, 27], [11, 26], [-27, 7], [28, 27], [-27, -27], [16, -27], [28, -13], [-7, -26], [21, 3], [-20.5, 1], [-14, 15.5]]) {
      const g = new THREE.Group();
      g.position.set(x, 0, z);
      building.group.add(g);
      branch(g, rnd(2.8, 3.8), 0.3, 3);
      solid(x, z, 0.6, 3.5, 0.6);
    }
    building.group.updateMatrixWorld(true);
    for (const m of trees) building.group.attach(m);
    tips.forEach((t, i) => { tips[i] = [t.getWorldPosition(new V3()), rnd(0.7, 1.3)]; });
    for (let i = tips.length - 1; i >= 0; i--) if (rnd() > 0.72) tips.splice(i, 1); // 군데군데 앙상한 가지
    // 허전한 곳에 놓은 숨을 거리: 바위, 쓰러진 나무, 짐수레, 무너진 돌담, 넘어진 옷장
    {
      const rockMat = surface('worn_mossy_plasterwall', 2.2, { color: 0x74776f, normalScale: new THREE.Vector2(1.8, 1.8) });
      const q = decorKit.rnd, up = (m, n, w) => { m.geometry = m.geometry.clone(); const uv = m.geometry.attributes.uv; for (let i = 0; i < uv.count; i++) uv.setXY(i, uv.getX(i) * n, uv.getY(i) * w); return m; };
      for (const [x, z, r] of [[-5.8, -21.2, 1.15], [-7.5, -20.3, 0.6], [-10.5, -25, 0.95], [19.8, 14.4, 1.05], [21.1, 13.7, 0.55], [-25.2, 11.6, 1.05], [-24, 12.5, 0.5]]) {
        const g = new THREE.SphereGeometry(1, 26, 18), P = g.attributes.position, o = q(0, 9), v = new V3();
        for (let i = 0; i < P.count; i++) { // 울퉁불퉁 깎인 바위
          v.fromBufferAttribute(P, i);
          const k = 1 + Math.sin(v.x * 2.3 + o) * Math.cos(v.z * 2.9 + o) * 0.13 + Math.sin(v.y * 4.1 + v.x * 3 + o * 2) * 0.06 + Math.sin(v.z * 9 + o) * Math.sin(v.x * 8 + v.y * 7) * 0.025;
          v.multiplyScalar(k); v.y = Math.min(v.y, 0.82 + v.x * 0.12); P.setXYZ(i, v.x * r * 1.12, v.y * r * 1.25, v.z * r);
        }
        g.computeVertexNormals();
        up(shape(x, r * 0.3, z, g, rockMat, 0), r * 5, r * 2.4);
        solid(x, z, r * 1.95, r * 1.3, r * 1.75);
      }
      // 울타리를 덮친 나무
      const trunk = shape(17.5, 0.4, 23.6, new THREE.CylinderGeometry(0.36, 0.5, 4.4, 14, 6), barkMat); trunk.rotation.set(Math.PI / 2, 0, 0); up(trunk, 2.6, 4);
      solid(17.5, 23.6, 0.9, 0.86, 4.4);
      for (const [y, z, a, b] of [[0.7, 22.4, 0.5, 0.4], [0.75, 23.9, -0.35, -0.7], [0.65, 25, 0.8, 0.5]]) { const m = up(shape(17.5 + Math.sin(-b) * 0.35, y + 0.3, z, new THREE.CylinderGeometry(0.05, 0.11, 1.1, 8), barkMat), 0.6, 1); m.rotation.set(a, 0, b); }
      // 짐수레
      {
        const x = 4.4, z = 18.6, wheel = new THREE.TorusGeometry(0.5, 0.055, 8, 24).rotateY(Math.PI / 2);
        solid(x, z, 1.9, 1.3, 3.2); decor(x, 0.6, z, 1.6, 0.1, 3.2, woodMat);
        for (const a of [-0.8, 0.8]) for (const y of [0.78, 1.02, 1.24]) decor(x + a, y, z, 0.06, 0.2, 3.2, woodMat).rotation.x = q(-0.015, 0.015);
        for (const b of [-1.57, 1.57]) for (const y of [0.78, 1.02]) decor(x, y, z + b, 1.6, 0.2, 0.06, woodMat);
        for (const a of [-0.77, 0.77]) for (const b of [-1.5, 0, 1.5]) decor(x + a, 0.95, z + b, 0.1, 0.78, 0.1, oldWoodMat);
        for (const a of [-0.95, 0.95]) for (const b of [-1, 1]) {
          shape(x + a, 0.52, z + b, wheel, oldWoodMat);
          for (let k = 0; k < 4; k++) decor(x + a, 0.52, z + b, 0.05, 1, 0.06, oldWoodMat).rotation.x = k * Math.PI / 4 + 0.2;
          decor(x + a, 0.52, z + b, 0.14, 0.16, 0.16, rustMat);
        }
        for (const b of [-1, 1]) decor(x, 0.52, z + b, 1.8, 0.09, 0.09, oldWoodMat);
        decor(x, 0.36, z + 2.3, 0.1, 0.1, 1.7, oldWoodMat).rotation.x = 0.3;
        shape(x, 0.9, z - 0.3, soft(1.46, 0.6, 2.2, 0.2, 0, 0.12), clothMat); // 덮개를 씌운 짐
      }
      // 무너진 돌담
      for (const [x, w, h] of [[-4, 1, 0.95], [-3.05, 0.9, 1.35], [-2.2, 0.8, 1.1]]) addBox(x, 17.6, w, h, 0.5, stoneMat);
      for (let i = 0; i < 9; i++) decor(-3.2 + q(-1.9, 1.9), q(0.04, 0.12), 17.6 + q(-0.9, 0.9), q(0.2, 0.45), q(0.15, 0.3), q(0.2, 0.4), stoneMat).rotation.set(q(0, 1), q(0, 3), q(0, 1));
      // 침실의 넘어진 옷장
      solid(11.8, -6.4, 2.1, 0.8, 1); decor(11.8, 0.42, -6.4, 2.1, 0.72, 1, woodMat); for (const a of [-1.02, 1.02]) decor(11.8 + a, 0.42, -6.4, 0.08, 0.82, 1.08, oldWoodMat);
      decor(12, 0.82, -6.4, 0.04, 0.03, 1, oldWoodMat); decor(11.3, 0.9, -6.1, 0.95, 0.04, 0.9, oldWoodMat).rotation.z = 0.12;
    }
    // 바위에 걸쳐 쓰러진 나무. 밑으로 미끄러지거나 앉아서 지나감 (사람 키로는 못 지나감)
    {
      const stone = surface('worn_mossy_plasterwall', 2.2, { color: 0x74776f, normalScale: new THREE.Vector2(1.8, 1.8) });
      const rings = (() => { const c = document.createElement('canvas'); c.width = c.height = 256; const g = c.getContext('2d'); g.fillStyle = '#3a2b1e'; g.fillRect(0, 0, 256, 256); g.fillStyle = '#8a7150'; g.beginPath(); g.arc(128, 128, 116, 0, 7); g.fill();
        for (let r = 4; r < 116; r += 4 + (r * 7) % 5) { g.strokeStyle = `rgba(58,38,20,${0.25 + (r % 3) * 0.14})`; g.lineWidth = 1 + r % 2; g.beginPath(); for (let a = 0; a <= 6.3; a += 0.1) { const q = r + Math.sin(a * 3 + r * 0.05) * 2.4; g.lineTo(122 + (r / 116) * 6 + Math.cos(a) * q, 130 - (r / 116) * 2 + Math.sin(a) * q); } g.stroke(); }
        g.strokeStyle = 'rgba(28,18,10,.8)'; g.lineWidth = 3; for (const [a, l] of [[0.6, 84], [2.5, 60], [4.3, 100], [5.4, 46]]) { g.beginPath(); g.moveTo(122, 130); g.lineTo(122 + Math.cos(a) * l * 0.5 + 4, 130 + Math.sin(a) * l * 0.5); g.lineTo(122 + Math.cos(a) * l, 130 + Math.sin(a) * l); g.stroke(); }
        g.fillStyle = 'rgba(48,62,34,.4)'; for (let i = 0; i < 60; i++) { g.beginPath(); g.arc((i * 83) % 256, 130 + (i * 47) % 126, 3 + i % 9, 0, 7); g.fill(); } const map = new THREE.CanvasTexture(c); map.colorSpace = THREE.SRGBColorSpace; return new THREE.MeshStandardMaterial({ map, roughness: 0.95 }); })();
      const wrap = (m, n, w) => { const uv = m.geometry.attributes.uv; for (let i = 0; i < uv.count; i++) uv.setXY(i, uv.getX(i) * n, uv.getY(i) * w); return m; };
      for (const [x, z, s] of [[9.5, 14.6, 1], [-2, -25, -1]]) {
        const log = new THREE.CylinderGeometry(0.33, 0.4, 5.6, 16, 14, true), P = log.attributes.position;
        for (let i = 0; i < P.count; i++) { const y = P.getY(i), a = Math.atan2(P.getZ(i), P.getX(i)), k = 1 + Math.sin(a * 5 + y * 1.3) * 0.035 + Math.sin(y * 3.1 + a * 2) * 0.03; P.setXYZ(i, P.getX(i) * k + Math.sin(y * 0.9) * 0.05, y, P.getZ(i) * k); }
        log.computeVertexNormals(); wrap(shape(x, 1.66, z, log, barkMat), 2.6, 5).rotation.set(s * Math.PI / 2, 0, 0);
        for (const e of [-1, 1]) shape(x + Math.sin(2.8 * 0.9) * 0.05 * e, 1.66, z + e * 2.795, new THREE.CircleGeometry(e * s > 0 ? 0.335 : 0.4, 22), rings, e > 0 ? 0 : Math.PI); // 잘린 자리의 나이테
        solid(x, z, 0.8, 2.02, 5.4, 1.25, { low: true });
        for (const e of [-1, 1]) for (const [dx, dz, r, y] of [[0.1, 0, 0.66, 0.35], [-0.32, 0.16, 0.5, 0.75], [0.16, -0.1, 0.46, 1.02]]) { // 나무를 받친 바위들
          const g = new THREE.SphereGeometry(r, 18, 12), Q = g.attributes.position;
          for (let i = 0; i < Q.count; i++) { const a = Q.getX(i), b = Q.getY(i), c = Q.getZ(i), k = 1 + Math.sin(a * 5 + r * 9 + e) * Math.cos(c * 6 + b * 4) * 0.13; Q.setXYZ(i, a * k, b * k * 0.8, c * k); }
          g.computeVertexNormals(); wrap(shape(x + dx * e, y, z + e * 2.3 + dz * s, g, stone), r * 5, r * 2.4);
        }
        for (const e of [-1, 1]) solid(x, z + e * 2.3, 1.35, 1.3, 1.15);
        for (const [u, a, b, l] of [[-1.7, 0.5, 0.7, 1.3], [-0.4, -0.3, -0.5, 0.9], [0.9, 0.4, 0.35, 1.1], [2.2, -0.6, -0.8, 1.2]]) { const m = shape(x - Math.sin(b) * l * 0.5, 1.9 + Math.cos(b) * l * 0.42, z + u * s, new THREE.CylinderGeometry(0.03, 0.09, l, 8), barkMat); m.rotation.set(a * 0.6, 0, b); }
      }
    }
    // 바람에 흔들리는 풀. 집 안과 물건 위, 현관 앞길에는 자라지 않음
    houseKit.grass(building.group, rnd, HALF, (x, z) => {
      if (Math.abs(x) < X + 0.6 && Math.abs(z) < Z + 0.6) return 0;
      for (const b of building.boxes) if (!b.cameraOnly && b.y0 < 0.3 && x > b.x0 - 0.12 && x < b.x1 + 0.12 && z > b.z0 - 0.12 && z < b.z1 + 0.12) return 0;
      const path = z > Z ? clamp((Math.abs(x + Math.sin(z * 0.4) * 0.5) - 0.8) / 1.4, 0.03, 1) : 1;
      return path * clamp(0.75 + Math.sin(x * 0.35 + 2) * Math.cos(z * 0.41) * 0.5, 0.3, 1);
    });
    houseKit.leaves(building.group, rnd, tips);
    houseKit.drift(building.group, rnd, HALF);
    building.group.add(window.createNight(THREE, { haze: 0x1a2228, moon: [16, 14, -30] }));
    // 아직 켜져 있는 깜빡이는 등불
    const shadeMat = surface('rusty_metal_02', 1, { color: 0x6d7a70, metalness: 0.4, side: THREE.DoubleSide });
    for (const [x, z] of [[-10.5, 1.4], [0, 1], [11, 2.4]]) {
      const lamp = new THREE.PointLight(0xffb45e, 22, 17, 1.5);
      lamp.position.set(x, 3.2, z);
      building.group.add(lamp);
      building.lamps.push(lamp);
      decor(x, 3.74, z, 0.03, 0.9, 0.03, oldWoodMat).castShadow = false;
      const bulb = new THREE.Mesh(new THREE.SphereGeometry(0.055, 14, 10).scale(1, 1.25, 1), new THREE.MeshBasicMaterial({ color: 0xffe2b0, toneMapped: false }));
      bulb.position.set(x, 3.24, z); building.group.add(bulb);
      const cover = shape(x, 3.24, z, decorKit.shade(), shadeMat); cover.castShadow = false; lobbyKit.halo(building.group, x, 3.2, z, 1.5);
    }
    { // 오래 비어 있던 흔적: 담쟁이, 찢어진 커튼, 거미줄, 비뚤어진 액자, 바닥의 부스러기 (몸에 걸리지 않음)
      let own = 41; const q = (a = 0, b = 1) => { own = (own * 48271) % 2147483647; return a + own / 2147483647 * (b - a); }, out = 0.175, win = (...c) => c.map((x) => [x, 2.4, 1, 2.3]), door = (c, w) => [c, w, 0, 2.5];
      const south = [...win(-13.5, -9, 9, 13.5), door(0, 3)], north = [...win(-13), door(-1, 3.4), door(10, 2.4)], west = [door(-6, 3.4), ...win(5)], east = [...win(-5), door(6, 2.4)];
      houseKit.ivy(building.group, q, [['x', Z + out, 1, -17.1, -10.4, 4.1, south], ['x', Z + out, 1, 2.2, 7.6, 3.6, south], ['x', -Z - out, -1, 2, 8.4, 4, north], ['x', -Z - out, -1, -16.8, -10.6, 3.3, north], ['z', -X - out, -1, 0.4, 9.6, 4.1, west], ['z', X + out, 1, -10.6, -2.4, 3.9, east], ['z', X + out, 1, 7.4, 10.9, 3.4, east]]);
      houseKit.rags(building.group, q, decorKit.fabric(0x6f6a58), [['x', Z, -1, -13.5, 2.4], ['x', Z, -1, -9, 2.4], ['x', Z, -1, 9, 2.4], ['x', Z, -1, 13.5, 2.4], ['x', -Z, 1, -13, 2.4], ['z', -X, 1, 5, 2.4], ['z', X, -1, -5, 2.4]]);
      const webs = []; for (const [x0, x1, z0, z1] of [[-X, -6, -1, Z], [-X, -6, -Z, -1], [-6, 6, -4, Z], [-6, 6, -Z, -4], [6, X, 0, Z], [6, X, -Z, 0]]) for (const [x, z, t] of [[x0 + 0.18, z0 + 0.18, [1, 1]], [x1 - 0.18, z0 + 0.18, [-1, 1]], [x1 - 0.18, z1 - 0.18, [-1, -1]], [x0 + 0.18, z1 - 0.18, [1, -1]]]) if (q() < 0.95) webs.push([x, z, ...t, q(0.8, 1.5)]);
      houseKit.webs(building.group, q, webs);
      // 액자: 누구인지 알아볼 수 없게 바랜 옛 사진
      const art = [0, 1, 2].map((n) => { const c = document.createElement('canvas'); c.width = 192; c.height = 256; const g = c.getContext('2d'), fill = (r0, r1, a, b) => { const r = g.createRadialGradient(96, 110, r0, 96, 118, r1); r.addColorStop(0, a); r.addColorStop(1, b); return r; };
        g.fillStyle = fill(10, 170, '#7d6f55', '#1c1710'); g.fillRect(0, 0, 192, 256); g.filter = 'blur(3px)'; g.fillStyle = '#17120d';
        for (const [x, k] of n === 1 ? [[62, 0.72], [128, 0.8]] : [[96, 1]]) { g.beginPath(); g.ellipse(x, 104, 27 * k, 35 * k, 0, 0, 7); g.fill(); g.beginPath(); g.ellipse(x, 104 + 128 * k, 66 * k, 92 * k, 0, 0, 7); g.fill(); g.fillStyle = 'rgba(150,132,100,.55)'; g.beginPath(); g.ellipse(x, 109, 16 * k, 23 * k, 0, 0, 7); g.fill(); g.fillStyle = '#17120d'; if (n === 2) { g.beginPath(); g.ellipse(x, 84, 36, 22, 0, 0, 7); g.fill(); } }
        g.filter = 'none'; for (let i = 0; i < 260; i++) { g.fillStyle = q() < 0.5 ? 'rgba(0,0,0,.16)' : 'rgba(190,170,130,.1)'; g.beginPath(); g.arc(q(0, 192), q(0, 256), q(0.5, 4) ** 1.4, 0, 7); g.fill(); }
        g.strokeStyle = 'rgba(210,205,190,.35)'; for (let i = 0; i < 6; i++) { g.beginPath(); g.moveTo(130, 60); g.lineTo(130 + q(-140, 90), 60 + q(-70, 190)); g.stroke(); }
        const map = new THREE.CanvasTexture(c); map.colorSpace = THREE.SRGBColorSpace; return new THREE.MeshStandardMaterial({ map, roughness: 0.35 }); });
      for (const [i, [x, z, turn, k, tilt]] of [[-5.81, 1.4, Math.PI / 2, 1, 0.09], [-5.81, 8.7, Math.PI / 2, 0.8, -0.2], [5.81, 2.4, -Math.PI / 2, 1.1, -0.06], [5.81, 9.4, -Math.PI / 2, 0.75, 0.3], [-14.6, -0.81, 0, 0.9, 0.12], [-8, -1.19, Math.PI, 0.8, -0.1], [8.4, 0.19, 0, 0.95, -0.14], [15.4, -0.19, Math.PI, 0.8, 0.22]].entries()) {
        const f = new THREE.Group(); f.position.set(x, 2.15, z); f.rotation.set(0, turn, tilt, 'YXZ'); building.group.add(f); const w = 0.54 * k, h = 0.72 * k, a = new THREE.Mesh(new THREE.PlaneGeometry(w, h), art[i % 3]); a.position.z = 0.025; f.add(a);
        for (const [px, py, pw, ph] of [[0, h / 2, w + 0.12, 0.07], [0, -h / 2, w + 0.12, 0.07], [w / 2, 0, 0.07, h], [-w / 2, 0, 0.07, h]]) { const b = new THREE.Mesh(new THREE.BoxGeometry(pw, ph, 0.05), oldWoodMat); b.position.set(px, py, 0.025); f.add(b); }
        f.updateMatrixWorld(true); for (const b of [...f.children]) { b.receiveShadow = true; building.group.attach(b); } building.group.remove(f);
      }
      // 벽 밑에 떨어진 회벽 조각과 방 안으로 날려 온 낙엽
      const bits = 420, chip = new THREE.InstancedMesh(new THREE.DodecahedronGeometry(1, 0), new THREE.MeshStandardMaterial({ roughness: 0.95 }), bits), leaf = new THREE.InstancedMesh(new THREE.CircleGeometry(0.06, 6).scale(1, 0.55, 1), new THREE.MeshStandardMaterial({ roughness: 0.85, side: THREE.DoubleSide }), bits), m = new THREE.Matrix4(), r = new THREE.Quaternion(), e = new THREE.Euler(), p = new V3(), s = new V3(), tone = new THREE.Color();
      const lines = [['x', Z - 0.3], ['x', -Z + 0.3], ['z', -X + 0.3], ['z', X - 0.3], ['z', -6.32], ['z', -5.68], ['z', 5.68], ['z', 6.32]];
      for (let i = 0; i < bits; i++) {
        const [a, f] = lines[Math.floor(q(0, 8))], u = a === 'x' ? q(-X + 0.4, X - 0.4) : q(-Z + 0.4, Z - 0.4), d = f - Math.sign(f) * q(0, 0.7) ** 2 * (Math.abs(f) > 7 ? 1 : 0), k = q(0.012, 0.05);
        chip.setMatrixAt(i, m.compose(p.set(a === 'x' ? u : d, 0.03 + k * 0.4, a === 'x' ? d : u), r.setFromEuler(e.set(q(0, 6), q(0, 6), 0)), s.set(k, k * 0.6, k * 1.3))); chip.setColorAt(i, tone.setHSL(0.11, 0.12, q(0.05, 0.16)));
        leaf.setMatrixAt(i, m.compose(p.set(q(-X + 0.4, X - 0.4), 0.036 + q(0, 0.02), q(-Z + 0.4, Z - 0.4)), r.setFromEuler(e.set(-Math.PI / 2 + q(-0.3, 0.3), q(-0.3, 0.3), q(0, 6))), s.setScalar(q(0.7, 1.4)))); leaf.setColorAt(i, tone.setHSL(q(0.05, 0.12), q(0.35, 0.55), q(0.08, 0.2)));
      }
      for (const o of [chip, leaf]) { o.receiveShadow = true; o.computeBoundingSphere(); building.group.add(o); }
    }
    haunt = window.createHaunt(THREE, { solid, bake: (g) => houseKit.bake(g), surface, wood: woodMat, dark: oldWoodMat, cloth: clothMat, rust: rustMat }); building.group.add(haunt.group);
    // ----- 올라갈 곳: 망루에서 물탱크까지 나무 다리, 헛간, 버스, 쇠 상자, 지붕, 무너진 돌집 -----
    {
      const C = window.createClimbs(THREE, { building, solid }), { ladder, deck, brace, mats: Q } = C;
      ladder(22, 18.98, 's', 3.3, { draw: false, out: 0.1, land: 0.95 });
      deck(22.62, 23.58, 13.3, 19.2, 3.3, { mat: oldWoodMat, planks: woodMat, open: [['n'], ['s']], legs: [[22.68, 16.2], [23.52, 16.2]] }); for (const a of [22.68, 23.52]) { brace(oldWoodMat, [a, 1.7, 16.2], [a, 3.15, 14.9], 0.045); brace(oldWoodMat, [a, 1.7, 16.2], [a, 3.15, 17.5], 0.045); } brace(oldWoodMat, [22.68, 0.5, 16.2], [23.52, 2.6, 16.2], 0.04);
      deck(22.3, 24.15, 9.9, 13.3, 3.3, { mat: oldWoodMat, planks: woodMat, open: [['s', 22.62, 23.58], ['e', 10.1, 12.9], ['n', 22.75, 23.65]], legs: [[22.4, 10], [22.4, 13.2], [24.05, 10], [24.05, 13.2]] });
      ladder(23.2, 9.9, 's', 3.3, { mat: oldWoodMat, wood: true }); ladder(24.02, 11.5, 'e', 5.2, { y0: 3.3, mat: Q.rusty, land: 0.8 });
      { const n = 22, P = (k, h) => { const a = k / n * Math.PI * 2; return [25.5 + Math.cos(a) * 1.4, 5.2 + h, 11.5 + Math.sin(a) * 1.4]; }; for (let k = 0; k < n; k++) { if (k === 10 || k === 11) continue; for (const h of [0.5, 0.95]) C.rod(Q.rusty, P(k, h), P(k + 1, h), 0.018, 6); if (k % 2 === 0) C.rod(Q.rusty, P(k, 0), P(k, 0.95), 0.02, 6); } } // 물탱크 위의 난간
      ladder(-18.9, 15.66, 's', 3.85, { mat: oldWoodMat, wood: true, land: 0.9 });
      ladder(25.2, 0.42, 'n', 2.9, { mat: Q.rusty }); ladder(-22.06, -5.2, 'w', 2.82, { mat: Q.rusty }); ladder(19.4, -20.06, 'n', 2.82, { mat: Q.rusty });
      ladder(16.1, 12.02, 'n', 4.62, { mat: oldWoodMat, wood: true, out: 0.12, land: 0.8 });
      deck(-24.2, -19, -24.7, -23, 2.9, { mat: oldWoodMat, planks: woodMat, open: [['s', -20.9, -20], ['n']], legs: [[-24.1, -23.1], [-21.6, -23.1], [-19.1, -23.1], [-24.1, -24.55], [-19.1, -24.55]] }); ladder(-20.45, -23, 'n', 2.9, { mat: oldWoodMat, wood: true });
      C.finish();
    }
    for (const m of building.group.children) if (m.isMesh && !m.isInstancedMesh && m !== houseKit.sky && m.geometry.index) m.userData.still = true;
    houseKit.bake(building.group);
    streetLamps([[-6, 14], [-2, -18]]);
  }

  const maps = {
    lobby: { build: buildLobby, start: [0, 25], sky: 0x17151c, fog: [22, 150], light: [0x8fa3c8, 0x4a3a3c, 0.8], glow: 0.4, even: 1.3, sun: [0xd0a49c, 1.7], sunPos: [-38, 17, -14] },
    house: { build: buildHouse, start: [0, 20], sky: 0x1a2228, fog: [6, 48], light: [0xa9c0d6, 0x4a4a40, 0.6], glow: 0.45, even: 1.9, sun: [0xa9c4ee, 1.6], sunPos: [16, 27, -30] },
  };
  hospital.link.push = (p, r) => pushOut(p, r);
  hospital.link.sound = (s, k, fell) => { const from = heard(new V3(s.x, 0.4, s.z)); if (fell) { sound.play('hitmetal', { vol: 0.7, rate: 0.62, vary: 0.12, most: 3, from }); sound.play('hitwood', { vol: 0.4, rate: 0.6, most: 2, delay: 0.05, from }); } else { sound.play('drag', { vol: 0.2 + 0.4 * k, vary: 0.12, most: 3, from }); if (k > 0.35) sound.play('hitmetal', { vol: 0.35 * k, rate: 0.8, vary: 0.12, most: 2, from }); } };
  const buildHospital = () => hospital.build({ building, solid, decor, addFloor, sign, label, decorKit });
  Object.assign(maps, { hospital: { build: buildHospital, start: [0, 23.6], sky: 0x070b0c, fog: [8, 42], light: [0xb0c8c2, 0x565c50, 0.68], glow: 0.27, even: 0.6, sun: [0xcfe4dc, 0.75], sunPos: [7, 60, 10] } });
  let map, field = 'house', studio = null; // field: 지금 싸우는 맵
  // ---------- 낡은 등 ----------
  // 맵의 등마다 따로따로 가끔 깜빡임. 둘레에 번지는 빛과 전구도 같이 어두워짐. 도시와 정신병원은 city.js와 hospital.js가 따로 함
  function oldLamps(m) {
    const list = [], c = new V3(), q = new THREE.Matrix4(); m.group.updateMatrixWorld(true);
    const near = (p, far) => { let best = null, d = far; for (const e of list) { const k = Math.hypot(e.p.x - p.x, e.p.z - p.z); if (k < d) { d = k; best = e; } } return best; };
    const add = (p, l) => { const e = { p: p.clone(), l, power: l ? l.intensity : 0, k: 1, work: [] }; list.push(e); return e; };
    m.group.traverse((o) => { if (o.isPointLight && o.intensity < 70) add(o.getWorldPosition(c), o); });
    m.group.traverse((o) => {
      if (o.isSprite) { const e = near(o.getWorldPosition(c), 8) || add(c), s = o.scale.x; e.work.push((k) => o.scale.setScalar(s * (0.3 + 0.7 * k))); }
      else if (o.isInstancedMesh && (o.userData.kind === 'bulb' || o.userData.kind === 'glow')) for (let i = 0; i < o.count; i++) { // 전구: 꺼진 순간에는 안 보이게
        if (!o.geometry.boundingBox) o.geometry.computeBoundingBox(); o.getMatrixAt(i, q); o.geometry.boundingBox.getCenter(c).applyMatrix4(q).applyMatrix4(o.matrixWorld);
        const e = near(c, 8) || add(c), on = q.clone(), off = q.clone().scale(new V3(0.001, 0.001, 0.001)); let lit = true; e.work.push((k) => { const now = k > 0.5; if (now === lit) return; lit = now; o.setMatrixAt(i, now ? on : off); o.instanceMatrix.needsUpdate = true; });
      } else if (o.isPoints && o.geometry.attributes.size) { const P = o.geometry.attributes.position, z = o.geometry.attributes.size; for (let i = 0; i < P.count; i++) { const e = near(c.fromBufferAttribute(P, i), 2.5); if (!e || Math.abs(e.p.y - c.y) > 2.5) continue; const s = z.getX(i); e.work.push((k) => { z.setX(i, s * (0.25 + 0.75 * k)); z.needsUpdate = true; }); } }
    });
    return list;
  }
  function flickerLamps(t) {
    if (!map || town() || ward()) return;
    (map.old ??= oldLamps(map)).forEach((e, i) => { const k = window.oldLamp(i, t); if (k === e.k) return; e.k = k; if (e.l) e.l.intensity = e.power * k; for (const f of e.work) f(k); });
  }
  function streetLamps(list) { // 가로등이 없던 맵에 세우는 낡은 가로등
    lobbyKit.place(building.group, { lamp: list.map(([x, z]) => [x, 0, z, 0, 0.95]) });
    for (const [x, z] of list) { solid(x, z, 0.26, 3, 0.26); lobbyKit.halo(building.group, x, 3.12, z, 2.2); const l = new THREE.PointLight(0xffb469, 20, 15, 1.5); l.position.set(x, 3.0, z); building.group.add(l); }
  }
  const ward = () => map === maps.hospital, town = () => !!map && map === maps.city;
  // 병원 의자: 몸에 부딪히면 밀리고, 뛰어서 부딪히거나 총에 맞으면 넘어짐
  const pushers = [], lastAt = new WeakMap();
  function moveChairs(dt) {
    if (!(dt > 0)) return;
    let n = 0;
    const add = (who, p, big) => { const w = lastAt.get(who), b = pushers[n] ||= {}; n++; b.x = p.x; b.z = p.z; b.y = p.y; b.big = big; b.vx = b.vz = 0; if (w) { const x = (p.x - w.x) / dt, z = (p.z - w.z) / dt; if (x * x + z * z < 900) { b.vx = x; b.vz = z; } w.x = p.x; w.z = p.z; } else lastAt.set(who, { x: p.x, z: p.z }); };
    add(player, player.pos); for (const e of enemies) if (!(e.rise > 0)) add(e, e.pos, e === boss);
    pushers.length = n; hospital.moveSeats(dt, pushers);
  }
  let toys = null; // 쏘면 터지는 기름통과 소화기 (toys.js)
  function loadMap(id) {
    if (map) scene.remove(map.group);
    map = maps[id];
    if (toys && toys.PLACES[id] && !map.toys) toys.fill(map, id);
    scene.add(map.group);
    boxes.splice(0, boxes.length, ...map.boxes);
    scene.environment = map.environment || null;
    scene.environmentIntensity = map.glow || 1;
    scene.background.setHex(map.sky);
    scene.fog.color.setHex(map.sky);
    [scene.fog.near, scene.fog.far] = map.fog;
    skyLight.color.setHex(map.light[0]); skyLight.groundColor.setHex(map.light[1]); skyLight.intensity = map.light[2]; evenLight.intensity = map.even || 0;
    sun.color.setHex(map.sun[0]); sun.intensity = map.sun[1];
    sun.position.set(...map.sunPos);
    makeBlocked(); fire.day(1);
  }
  const coverMat = mat(0x7b8794);

  // ---------- 부딪힘 계산 ----------
  const LOW = 1.15; // 앉거나 미끄러질 때의 키. 서 있을 때는 1.7
  function pushOut(p, r, tall = 1.7) {
    let hits = 0; // 두 벽 사이 구석에서는 한 번 더 밀어내서 벽에 파묻히지 않게 함
    for (let again = 0; again < 3 && (!again || hits > 1); again++) { hits = 0; for (const b of boxes) {
      if (b.cameraOnly || p.y >= b.h - 0.05 || p.y + tall <= b.y0) continue;
      const cx = clamp(p.x, b.x0, b.x1), cz = clamp(p.z, b.z0, b.z1);
      const dx = p.x - cx, dz = p.z - cz, d2 = dx * dx + dz * dz;
      if (d2 >= r * r - 1e-9) continue;
      hits++;
      if (d2 > 1e-8) {
        const d = Math.sqrt(d2);
        p.x = cx + dx / d * r; p.z = cz + dz / d * r;
      } else {
        const l = p.x - b.x0, ri = b.x1 - p.x, n = p.z - b.z0, f = b.z1 - p.z, m = Math.min(l, ri, n, f);
        if (m === l) p.x = b.x0 - r; else if (m === ri) p.x = b.x1 + r;
        else if (m === n) p.z = b.z0 - r; else p.z = b.z1 + r;
      }
    } }
    const half = map && map.half || HALF;
    p.x = clamp(p.x, -half + r, half - r);
    p.z = clamp(p.z, -half + r, half - r);
  }
  // 머리 위에 있는 천장 높이
  function ceilingAt(p, y, tall = 1.7, r = 0.4) {
    let c = Infinity;
    for (const b of boxes) {
      if (b.cameraOnly || b.y0 < y + tall - 1e-6) continue;
      const dx = p.x - clamp(p.x, b.x0, b.x1), dz = p.z - clamp(p.z, b.z0, b.z1);
      if (dx * dx + dz * dz < r * r) c = Math.min(c, b.y0);
    }
    return c;
  }
  function groundAt(p) {
    let g = map && map.floorAt ? map.floorAt(p) : 0;
    for (const b of boxes) {
      if (b.cameraOnly || b.h > p.y + 0.05 || b.h < g) continue;
      const dx = p.x - clamp(p.x, b.x0, b.x1), dz = p.z - clamp(p.z, b.z0, b.z1);
      if (dx * dx + dz * dz < 0.09) g = b.h;
    }
    if (map && map.slopes && p.y > 3) { const y = roofAt(p.x, p.z); if (y > g && y < p.y + 0.3) g = y; }
    return g;
  }
  // 비스듬한 지붕의 높이. 판자가 빠진 구멍이면 -1
  function roofAt(x, z) {
    for (const s of map.slopes || []) { const out = z * s.side; if (out >= s.near && out <= s.far && x >= s.x0 && x <= s.x1) return map.house.R - out * 0.376; }
    return -1;
  }
  // 벽타기: 앞에 있는 벽을 찾음
  function wallAhead(p, dx, dz) {
    let best = null, near = 0.62;
    for (const b of boxes) {
      if (b.cameraOnly || b.h < p.y + 0.35 || b.y0 > p.y + 1.6) continue;
      const wx = clamp(p.x, b.x0, b.x1) - p.x, wz = clamp(p.z, b.z0, b.z1) - p.z, d = Math.hypot(wx, wz);
      if (d < 0.05 || d > near || (wx * dx + wz * dz) / d < 0.55) continue;
      near = d; best = { x: wx / d, z: wz / d, d, edge: b.edge, stair: b.stair };
    }
    return best;
  }
  // 벽 위에 올라설 자리. 머리 위가 막혀 있으면 안 됨
  function ledgeAt(p, w) {
    const x = p.x + w.x * (w.d + 0.17), z = p.z + w.z * (w.d + 0.17), on = (b, r) => x > b.x0 - r && x < b.x1 + r && z > b.z0 - r && z < b.z1 + r;
    let top = Infinity;
    for (const b of boxes) if (!b.cameraOnly && on(b, 0.02) && b.h > p.y + 0.3 && b.h < top && !boxes.some((o) => !o.cameraOnly && o.h > b.h + 0.05 && o.y0 < b.h + 1.7 && on(o, 0.1))) top = b.h;
    if (top === Infinity) return null;
    // 집 바깥벽 위에는 처마가 있어서 지붕 위로 올라섬
    if (map.house && Math.abs(top - map.house.H) < 0.1 && Math.abs(p.z) > map.house.Z + 0.2) { const s = Math.sign(p.z), out = map.house.Z + 0.45, y = roofAt(x, s * out); if (y > 0) return Object.assign(new V3(x, y, s * out), { roof: true }); }
    return new V3(x, top, z);
  }
  // 광선이 상자에 닿는 거리. 안 닿거나 상자 안에서 시작하면 Infinity
  function rayBox(o, d, x0, y0, z0, x1, y1, z1) {
    let tn = -Infinity, tf = Infinity;
    for (const [oo, dd, lo, hi] of [[o.x, d.x, x0, x1], [o.y, d.y, y0, y1], [o.z, d.z, z0, z1]]) {
      if (Math.abs(dd) < 1e-9) { if (oo < lo || oo > hi) return Infinity; continue; }
      const a = (lo - oo) / dd, b = (hi - oo) / dd;
      tn = Math.max(tn, Math.min(a, b)); tf = Math.min(tf, Math.max(a, b));
    }
    return tn <= tf && tn >= 0 ? tn : Infinity;
  }
  function rayWorld(o, d, forCamera) { // forCamera: 가로등 같은 가는 기둥은 카메라가 그냥 지나감
    let t = d.y < -1e-9 ? -o.y / d.y : Infinity;
    if (t < 0) t = Infinity;
    for (const b of boxes) if (forCamera ? b.x1 - b.x0 > 0.45 || b.z1 - b.z0 > 0.45 : !b.cameraOnly) if (!b.rail) t = Math.min(t, rayBox(o, d, b.x0, b.y0, b.z0, b.x1, b.h, b.z1));
    return t;
  }
  function raySphere(o, d, c, r) {
    const oc = o.clone().sub(c), b = oc.dot(d), disc = b * b - oc.lengthSq() + r * r;
    if (disc < 0) return Infinity;
    const t = -b - Math.sqrt(disc);
    return t >= 0 ? t : Infinity;
  }
  // 조준점이 가리키는 곳까지 내 눈에서 막힌 것이 없는지. 3인칭에서는 카메라에는 보여도 내 앞의 벽에 총알이 막힐 수 있어서, 막히는 자리에 ✕를 보여 줌
  let blockedAt = null, blockedOn = false;
  function lookAtTarget() {
    const d = lookDir(), eye = eyePos(), from = camera.position.clone().addScaledVector(d, Math.max(0, eye.clone().sub(camera.position).dot(d))), h = rayAll(from, d);
    blockedAt = null; if (seen1 || viewBlend < 0.5 || weapon.slot > 2 || !armed()) return !!h.enemy;
    const line = from.addScaledVector(d, Math.min(h.t, 120)).sub(eye), far = line.length(), wall = rayWorld(eye, line.divideScalar(far));
    if (wall > far - 0.4) return !!h.enemy;
    blockedAt = eye.addScaledVector(line, wall); return false;
  }
  function showBlocked() {
    const on = !!blockedAt && !$('cross').hidden; if (on !== blockedOn) { blockedOn = on; $('blocked').hidden = !on; } if (!on) return;
    const p = blockedAt.clone().project(camera); $('blocked').style.transform = `translate(${(p.x * innerWidth / 2).toFixed(1)}px, ${(-p.y * innerHeight / 2).toFixed(1)}px)`;
  }
  function rayAll(o, d, skip) {
    const hit = { t: rayWorld(o, d), enemy: null, head: false };
    for (const e of enemies) {
      if (skip && skip.includes(e)) continue;
      const p = e.pos, h = e.head;
      let tb, th;
      if (h) { // 사람 모양: 실제 머리 위치를 따라감
        const cx = (p.x + h.x) / 2, cz = (p.z + h.z) / 2;
        const k = e.size || 1;
        const w = (e.type === 'boss' ? 0.44 : 0.34) * k; // 보스는 어깨가 넓음
        tb = rayBox(o, d, cx - w, p.y, cz - w, cx + w, h.y - 0.17 * k, cz + w);
        th = raySphere(o, d, h, 0.2 * k);
      } else {
        tb = rayBox(o, d, p.x - 0.55, p.y, p.z - 0.55, p.x + 0.55, p.y + 1.55, p.z + 0.55);
        th = raySphere(o, d, new V3(p.x, p.y + 1.9, p.z), 0.4);
      }
      if (Math.min(tb, th) < hit.t) { hit.t = Math.min(tb, th); hit.enemy = e; hit.head = th <= tb; }
    }
    return hit;
  }
  function canSee(a, b) {
    const d = b.clone().sub(a), len = d.length();
    return rayWorld(a, d.divideScalar(len)) >= len;
  }

  // 바로 옆에 있어도 벽을 뚫고 때리지 않게. 낮은 상자나 창문 너머로는 팔이 닿음. 높은 곳에 올라간 나는 따로 막지 않음
  const armFrom = new V3(), armTo = new V3();
  const inReach = (p) => player.pos.y > 0.6 || canSee(armFrom.set(p.x, 1.6, p.z), armTo.set(player.pos.x, 1.5, player.pos.z));

  // 내가 침대나 상자 위에 서 있으면 팔을 위로 뻗어 조금 더 멀리 닿음. 올라서기만 하면 아무도 못 때리던 것을 막음
  const onThing = () => player.onGround && player.pos.y > 0.6 && player.pos.y < 2.25;
  const grasp = (p, d, r) => d < r || d < r + 0.7 && onThing() && canSee(armFrom.set(p.x, 1.5, p.z), armTo.set(player.pos.x, player.pos.y + 0.9, player.pos.z));

  // ---------- 로봇 길찾기 (플레이어까지의 거리 지도) ----------
  const N = HALF * 2, blocked = new Uint8Array(N * N), dist = new Int32Array(N * N), blockedBig = new Uint8Array(N * N), distBig = new Int32Array(N * N); // Big: 덩치 큰 보스용
  const cell = (v) => clamp(Math.floor(v + HALF), 0, N - 1);
  function makeBlocked() { for (let z = 0; z < N; z++) for (let x = 0; x < N; x++) {
    const wx = x - HALF + 0.5, wz = z - HALF + 0.5;
    const near = (r) => boxes.some((b) => !b.edge && b.y0 < 2 && wx > b.x0 - r && wx < b.x1 + r && wz > b.z0 - r && wz < b.z1 + r) ? 1 : 0;
    blocked[z * N + x] = near(0.55); blockedBig[z * N + x] = near(0.69);
  } }
  function updatePaths(blocked, dist, goal = player.pos) {
    dist.fill(-1);
    const px = cell(goal.x), pz = cell(goal.z), queue = [];
    for (let r = 0; r < 8 && !queue.length; r++)
      for (let z = Math.max(0, pz - r); z <= Math.min(N - 1, pz + r); z++)
        for (let x = Math.max(0, px - r); x <= Math.min(N - 1, px + r); x++)
          if (!blocked[z * N + x]) { dist[z * N + x] = 0; queue.push(z * N + x); }
    for (let i = 0; i < queue.length; i++) {
      const c = queue[i], x = c % N, z = (c - x) / N;
      for (const [dx, dz] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) {
        const nx = x + dx, nz = z + dz, n = nz * N + nx;
        if (nx < 0 || nz < 0 || nx >= N || nz >= N || blocked[n] || dist[n] >= 0) continue;
        dist[n] = dist[c] + 1; queue.push(n);
      }
    }
  }
  function pathDirection(p, out, big, map = big ? distBig : dist, goal = player.pos) {
    const shut = big ? blockedBig : blocked;
    const x = cell(p.x), z = cell(p.z);
    let best = Infinity;
    out.set(goal.x - p.x, 0, goal.z - p.z);
    for (let dz = -1; dz <= 1; dz++) for (let dx = -1; dx <= 1; dx++) {
      const nx = x + dx, nz = z + dz;
      if ((!dx && !dz) || nx < 0 || nz < 0 || nx >= N || nz >= N) continue;
      const v = map[nz * N + nx];
      if (v < 0 || (dx && dz && (shut[z * N + nx] || shut[nz * N + x]))) continue;
      const score = v + (dx && dz ? 0.4 : 0);
      if (score < best) { best = score; out.set(nx - HALF + 0.5 - p.x, 0, nz - HALF + 0.5 - p.z); }
    }
    return out.normalize();
  }

  // 한 줄로 졸졸 따라오지 않게: 셋 중 하나는 다른 길로 돌아오고, 앞이 트이면 저마다 조금씩 옆으로 벌려서 에워쌈
  const distSide = new Int32Array(N * N), blockedSide = new Uint8Array(N * N);
  let sideTurn = false, sideReady = false, lastHit = -9;
  function updateSidePaths() { // 많이 몰려오는 쪽을 막아 놓고 찾은 길
    let sx = 0, sz = 0, n = 0;
    for (const e of enemies) if (!e.flank && e !== boss && e.type !== 'rival') { const x = e.pos.x - player.pos.x, z = e.pos.z - player.pos.z, d = Math.hypot(x, z) || 1; if (d < 30) { sx += x / d; sz += z / d; n++; } }
    sideReady = n > 1 && Math.hypot(sx, sz) > 0.3 * n;
    if (!sideReady) return;
    const l = Math.hypot(sx, sz), cx = player.pos.x + sx / l * 5, cz = player.pos.z + sz / l * 5;
    for (let i = 0; i < N * N; i++) { const x = i % N - HALF + 0.5 - cx, z = Math.floor(i / N) - HALF + 0.5 - cz; blockedSide[i] = blocked[i] || x * x + z * z < 16 ? 1 : 0; }
    updatePaths(blockedSide, distSide);
  }
  function openWay(a, b, d) { // 두 자리 사이에 걸리는 것이 없는지
    for (let t = 0.5; t < d; t += 0.45) { const k = t / d, x = a.x + (b.x - a.x) * k, z = a.z + (b.z - a.z) * k; if (blocked[cell(z) * N + cell(x)]) return false; }
    return true;
  }
  // 내가 지붕이나 컨테이너 위에 오래 있으면, 돌이 닿는 자리로 모여서 돌을 던짐
  const distPerch = new Int32Array(N * N), perchGoal = new V3(), lobFrom = new V3();
  let high = 0, perch = false, perchWait = 0, perchLeft = 0, lastStone = 0, toldStone = false;
  function lob(from, vel) { // from에서 던진 돌이 막히지 않고 나에게 닿는지. vel: 던지는 빠르기
    const to = tmpA.set(player.pos.x, player.pos.y + 0.9, player.pos.z), time = clamp(from.distanceTo(to) / 8, 0.9, 1.7);
    vel.copy(to).sub(from).divideScalar(time); vel.y += 4.9 * time;
    const a = from.clone(), v = vel.clone(), dir = new V3(), n = 12, step = time / n;
    for (let i = 0; i < n - 1; i++) { dir.copy(v); dir.y -= 4.9 * step; const len = dir.length() * step; dir.normalize(); if (rayWorld(a, dir) < len) return false; a.addScaledVector(dir, len); v.y -= 9.8 * step; }
    return true;
  }
  const tmpA = new V3(), tmpV = new V3();
  function updatePerch(dt) {
    high = player.pos.y > 2.25 && !duel ? high + dt : Math.max(0, Math.min(high, 2.5) - dt * 2);
    if (high < 2) { perch = false; perchWait = perchLeft = 0; return; }
    if ((perchWait -= dt) > 0) return;
    if (!perchLeft) perchLeft = boss ? 30 : 14; let found = false; // 한 화면에 세 자리씩만 살펴봄
    for (let i = 0; i < 3 && perchLeft && !found; i++) { perchLeft--;
      const a = rand(0, 6.283), r = rand(5, 11), x = player.pos.x + Math.sin(a) * r, z = player.pos.z + Math.cos(a) * r;
      if (Math.abs(x) > HALF - 2 || Math.abs(z) > HALF - 2 || blocked[cell(z) * N + cell(x)] || dist[cell(z) * N + cell(x)] < 0 || (boss && blockedBig[cell(z) * N + cell(x)])) continue;
      if (lob(lobFrom.set(x, 1.7, z), tmpV)) { found = perch = true; perchGoal.set(x, 0, z); updatePaths(blocked, distPerch, perchGoal); }
    }
    if (found) perchLeft = 0; if (!perchLeft) { perchWait = 2.5; perch = found; }
  }
  function canLob(e, d, dt) { // 지금 선 자리에서 던질 수 있는지. 가끔씩만 다시 봄
    if (high < 2 || d > 15) return e.lob = false;
    if ((e.lobWait = (e.lobWait || 0) - dt) <= 0) { e.lobWait = rand(0.4, 0.7); e.lob = d > 2.5 && lob(lobFrom.set(e.pos.x, (e.size || 1) * 1.7, e.pos.z), tmpV); }
    return e.lob;
  }
  // ---------- 적이 사다리를 타고 올라옴 ----------
  // 사다리마다 위에서 걸어갈 수 있는 칸을 한 번만 찾아 두고, 내가 그 위에 있으면 가까운 적 몇이 그 사다리로 올라옴
  const CELL = 0.4, upPlans = new Map(); let upWait = 0, toldUp = false;
  function topCells(L) {
    if (L.cells) return L.cells;
    const Y = L.land.y, near = boxes.filter((b) => !b.cameraOnly && b.h > Y - 1.2 && b.y0 < Y + 3), cells = L.cells = new Map();
    const height = (x, z) => {
      let y = Y > 4 && map.slopes ? roofAt(x, z) : -1; for (const b of near) if (b.h > y && Math.abs(b.h - Y) < 0.3 && x > b.x0 - 0.05 && x < b.x1 + 0.05 && z > b.z0 - 0.05 && z < b.z1 + 0.05) y = b.h;
      if (y < 0) return null; for (const b of near) { if (b.h < y + 0.3 || b.y0 > y + 1.6) continue; const dx = x - clamp(x, b.x0, b.x1), dz = z - clamp(z, b.z0, b.z1); if (dx * dx + dz * dz < 0.0484) return null; }
      return y;
    };
    const add = (i, k, y) => { const c = { i, k, x: L.land.x + i * CELL, z: L.land.z + k * CELL, y, near: [] }; cells.set(i * 1000 + k, c); return c; }, first = add(0, 0, Y), todo = [first];
    for (let n = 0; n < todo.length && n < 900; n++) { const c = todo[n]; for (const [a, b] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) { let o = cells.get((c.i + a) * 1000 + c.k + b); if (!o) { const y = height(c.x + a * CELL, c.z + b * CELL); if (y === null || Math.abs(y - c.y) > 0.4) continue; o = add(c.i + a, c.k + b, y); todo.push(o); } c.near.push(o); } }
    L.home = spread(cells, first); return cells;
  }
  function spread(cells, from) { const next = new Map([[from, from]]), todo = [from]; for (let n = 0; n < todo.length; n++) for (const o of todo[n].near) if (!next.has(o)) { next.set(o, todo[n]); todo.push(o); } return next; } // 칸마다 다음에 갈 칸
  function nearCell(L, p, r = 0.7) { let best = null, m = r; for (const c of topCells(L).values()) { const d = Math.hypot(c.x - p.x, c.z - p.z); if (d < m && Math.abs(c.y - p.y) < 0.7) { m = d; best = c; } } return best; }
  function updateClimbers(dt) {
    if ((upWait -= dt) > 0) return; upWait = 0.35; upPlans.clear();
    if (duel || !map.ladders || player.pos.y < 2.25 || high < 2.5) return;
    let up = 0; for (const e of enemies) if (e.up) up++;
    const raw = map.ladders.find((L) => L.y0 < 0.5 && !L.cells); if (raw) { topCells(raw); upWait = 0; return; } // 처음 한 번은 한 화면에 하나씩 계산
    for (const L of map.ladders) {
      if (L.y0 > 0.5) continue; const c = nearCell(L, player.pos); if (!c) continue; upPlans.set(L, spread(L.cells, c));
      if (up >= 3 || enemies.some((e) => e.up && e.up.L === L && e.up.phase !== 'top')) continue;
      if (!L.dist) updatePaths(blocked, L.dist = new Int32Array(N * N), L);
      let pick = null, m = 26; for (const e of enemies) { if (e === boss || e.type === 'rival' || e.up || e.rise > 0 || e.kind === 'crawl' || e.freeze > 0 || e.lift > 0 || e.toss > 0 || e.act) continue; const n = L.dist[cell(e.pos.z) * N + cell(e.pos.x)]; if (n >= 0 && n < m) { m = n; pick = e; } }
      if (pick) { pick.up = { L, phase: 'go', t: 0, lost: 0 }; up++; }
    }
  }
  // 사다리 위아래와 꼭대기에서의 움직임. 땅에서 걸을 때는 false를 돌려주고 평소처럼 움직임
  function climbUp(e, dt, now) {
    const u = e.up; if (!u) return false; const L = u.L, r = e.group.rotation, plan = upPlans.get(L), base = L.y0, ladX = L.x + L.fx * 0.1, ladZ = L.z + L.fz * 0.1, runner = e.type === 'runner';
    if (u.phase === 'go') { if ((u.lost = plan ? 0 : u.lost + dt) > 1) e.up = null; else if (Math.hypot(e.pos.x - L.x, e.pos.z - L.z) < 0.55 && !(e.freeze > 0) && !(e.lift > 0) && !(e.blind > 0) && player.ladder !== L) { u.phase = 'climb'; e.swing = e.toss = 0; e.act = null; e.rig.keep(); if (e.ill !== undefined) speak(e, 'grunt', 0.8); else sound.play('growl', { vol: 0.8, rate: 0.85 + e.seed * 0.2, from: heard(e.pos) }); if (!toldUp) { toldUp = true; message('사다리를 타고 올라와요!', 2); } } else return false; if (!e.up) return false; }
    if (e.lift > 0 || (e.shove && e.shove.length() > 2)) { e.up = null; e.liftVel = 0; return false; } // 밀려나면 떨어짐
    const dx = player.pos.x - e.pos.x, dz = player.pos.z - e.pos.z, d = Math.hypot(dx, dz) || 0.001, dy = player.pos.y - e.pos.y, frozen = e.freeze > 0; let speed = 0, want = L.yaw; const wasY = e.pos.y;
    e.stagger = Math.max(0, e.stagger - dt * 2.5); e.numb = Math.max(0, (e.numb || 0) - dt); e.cool -= dt; e.blind = Math.max(0, (e.blind || 0) - dt); e.slow = Math.max(0, (e.slow || 0) - dt); e.trip = Math.max(0, (e.trip || 0) - dt); e.cry = Math.max(0, (e.cry || 0) - dt); if (frozen && (e.freeze -= dt) <= 0) thaw(e);
    const pace = frozen ? 0 : (1 - e.stagger * 0.8) * (e.slow > 0 ? 0.5 : 1) * (e.blind > 0 ? 0.2 : 1), slide = 1 - Math.exp(-10 * dt); u.lost = plan || player.ladder ? 0 : u.lost + dt;
    if (u.phase === 'climb' || u.phase === 'down') {
      const down = u.phase === 'down', v = (down ? 0.95 : runner ? 1 : 0.68) * pace; e.pos.x += (ladX - e.pos.x) * slide; e.pos.z += (ladZ - e.pos.z) * slide; e.pos.y += (down ? -v : v) * dt; e.walk += v * dt * 5.2; if (u.lost > 1.5) u.phase = 'down';
      if (!down && u.phase === 'climb' && e.pos.y > L.land.y - 0.85) { u.phase = 'over'; u.t = 0; u.from = e.pos.clone(); } else if (down && e.pos.y <= base) { e.pos.y = base; e.up = null; e.rig.keep(); }
    } else if (u.phase === 'over' || u.phase === 'under') {
      u.t = Math.min(1, u.t + dt / (runner ? 0.5 : 0.75) * pace); const k = u.phase === 'over' ? u.t : 1 - u.t, y = Math.min(1, k * 1.7), s = clamp(k * 1.7 - 0.7, 0, 1), y0 = L.land.y - 0.85; e.pos.set(ladX + (L.land.x - ladX) * s, y0 + (L.land.y - y0) * y, ladZ + (L.land.z - ladZ) * s); e.walk += dt * 5;
      if (u.t >= 1) { u.phase = u.phase === 'over' ? 'top' : 'down'; e.rig.keep(); }
    } else {
      const c = nearCell(L, e.pos, 1), go = u.lost > 1.5 ? L.home : plan, wait = enemies.some((o) => o !== e && o.up && o.up.L === L && o.up.phase === 'top' && Math.hypot(o.pos.x - e.pos.x, o.pos.z - e.pos.z) < 0.75 && o.pos.distanceTo(player.pos) < e.pos.distanceTo(player.pos));
      if (go === L.home && Math.hypot(e.pos.x - L.land.x, e.pos.z - L.land.z) < 0.35 && !enemies.some((o) => o.up && o.up.L === L && ['climb', 'over'].includes(o.up.phase))) { u.phase = 'under'; u.t = 0; e.rig.keep(); }
      else if (c && go && go.has(c)) { const n = go.get(c), m = go.get(n) || n, close = plan && d < 1.3 && Math.abs(dy) < 1, tx = (close ? player.pos.x : (n.x + m.x) / 2) - e.pos.x, tz = (close ? player.pos.z : (n.z + m.z) / 2) - e.pos.z, l = Math.hypot(tx, tz); want = close ? Math.atan2(-dx, -dz) : l > 0.05 ? Math.atan2(-tx, -tz) : r.y; if (l > 0.05 && !wait && !(close && d < 0.95)) { speed = ENEMY_TYPES[e.type].speed * 0.8 * (0.85 + e.seed * 0.3) * pace * (e.swing > 0 ? 0.15 : 1); const g = Math.min(l, speed * dt); e.pos.x += tx / l * g; e.pos.z += tz / l * g; } e.pos.y += (c.y - e.pos.y) * slide; }
      else if (!c) { e.up = null; return false; }
      if (!frozen && !(e.blind > 0) && d < 1.5 && Math.abs(dy) < 1.1 && !(e.swing > 0) && e.cool <= 0 && mayHit(now, e)) { e.swing = 0.8; e.hit = false; e.cry = 0.7; if (e.ill !== undefined) speak(e, 'grunt', 0.95); else sound.play('growl', { vol: 0.95, rate: 0.9 + e.seed * 0.2, from: heard(e.pos) }); }
      if (e.swing > 0) { e.swing -= dt; if (!e.hit && e.swing < 0.45) { e.hit = true; if (d < 1.9 && Math.abs(dy) < 1.3) hurtPlayer(ENEMY_TYPES[e.type].damage, e.pos); if (state !== 'play') return true; } if (e.swing <= 0) e.cool = 0.5; }
      e.walk += dt * (speed * 3 + 0.6);
    }
    if (!frozen) r.y += Math.atan2(Math.sin(want - r.y), Math.cos(want - r.y)) * (1 - Math.exp(-8 * dt));
    e.went = (e.went || 0) + speed * dt; if (e.rig.mix) e.rig.mix.k += dt / 0.3;
    if (!frozen || !e.iced) { const strike = e.swing > 0 ? 1 - e.swing / 0.8 : 0;
      if (e.up && u.phase !== 'top' && e.ill !== undefined) e.rig.patient({ kind: e.kind, far: e.went, speed: 0, climb: e.walk || 0.01, seed: e.seed, time: now, stagger: e.stagger, scream: Math.min(1, e.cry * 2), grin: 0.5 });
      else if (e.up && u.phase !== 'top') e.rig.zombie({ phase: e.walk, climb: 1, runner: false, attack: 0, seed: e.seed, time: now, stagger: e.stagger, cry: Math.min(1, e.cry * 2) });
      else if (e.ill !== undefined) e.rig.patient({ kind: e.kind, far: e.went, speed, act: strike ? { name: 'stab', t: strike } : null, look: 0, jolt: e.jolt || 0, tilt: e.tilt, nod: e.nod, trip: 0, stagger: e.stagger, scream: Math.min(1, e.cry * 2), grin: 0.4, seed: e.seed, time: now });
      else e.rig.undead({ far: e.went, speed, runner, strike, seed: e.seed, time: now, stagger: e.stagger, jolt: e.jolt || 0, tilt: e.tilt, nod: e.nod, trip: 0, toss: 0, look: 0, cry: Math.min(1, e.cry * 2) }); }
    if (u.phase !== 'top') rungSound(L, wasY, e.pos.y, 0.75, heard(e.pos)); else if (!frozen && speed > 0.2 && e.rig.stepped() && d < 16) footstep(e.pos, runner ? 0.5 : 0.36, runner ? 0.95 : 0.8, heard(e.pos)); // 올라오는 것과 지붕 위를 걷는 것을 귀로 알 수 있음
    e.iced = frozen; e.rig.crown(e.head).applyAxisAngle(UP, r.y).add(e.pos); e.flash -= dt; if (frozen && e.flash <= 0) e.rig.glow(0x1f6f9e); else e.main.emissive.setHex(e.flash > 0 && !(e.fire > 0) ? 1 : 0);
    return true;
  }
  function approach(e, out, d, dt) {
    if (e.up) { const L = e.up.L, m = Math.hypot(L.x - e.pos.x, L.z - e.pos.z); return m < 1.3 ? out.set((L.x - e.pos.x) / (m || 1), 0, (L.z - e.pos.z) / (m || 1)) : pathDirection(e.pos, out, false, L.dist, L); }
    if (perch) return pathDirection(e.pos, out, false, distPerch, perchGoal);
    e.flank ??= Math.random() < 0.34; e.side ??= rand(-1, 1);
    if ((e.sideWait = (e.sideWait || 0) - dt) <= 0) { e.sideWait = rand(0.15, 0.3); e.open = d < 15 && player.pos.y < 2.25 && openWay(e.pos, player.pos, d); }
    if (e.open) {
      const turn = e.side * 0.75 * clamp((d - 2) / 5, 0, 1), c = Math.cos(turn), s = Math.sin(turn), x = (player.pos.x - e.pos.x) / d, z = (player.pos.z - e.pos.z) / d;
      out.set(x * c - z * s, 0, x * s + z * c);
      if (d < 2 || !blocked[cell(e.pos.z + out.z * 0.9) * N + cell(e.pos.x + out.x * 0.9)]) return out;
      return out.set(x, 0, z);
    }
    const at = cell(e.pos.z) * N + cell(e.pos.x);
    if (d < 3.5 && onThing() && canSee(armFrom.set(e.pos.x, 1.5, e.pos.z), armTo.set(player.pos.x, player.pos.y + 0.9, player.pos.z))) return out.set((player.pos.x - e.pos.x) / d, 0, (player.pos.z - e.pos.z) / d); // 올라선 물건에 바싹 붙음
    return e.flank && sideReady && d > 5 && distSide[at] > 0 && distSide[at] < dist[at] + 16 ? pathDirection(e.pos, out, false, distSide) : pathDirection(e.pos, out);
  }
  // 등 뒤처럼 안 보이는 곳의 적은 조금 더 기다렸다가 때리고, 팔을 들 때 그쪽에 노란 표시가 뜸
  const unseen = (e) => { const x = e.pos.x - player.pos.x, z = e.pos.z - player.pos.z; return (-Math.sin(player.yaw) * x - Math.cos(player.yaw) * z) / (Math.hypot(x, z) || 1) < 0.45; };
  // 때리려고 팔을 든 적을 세게 맞히면(머리, 주먹, 칼, 폭탄, 또는 0.35초 안에 48 넘게) 공격이 끊김
  // 보스도 맞으면 움찔함. 공격을 준비하는 동안 머리를 많이 맞으면(100) 공격이 끊기고 잠깐 비틀거림. 한 번 끊기면 9초 동안은 버팀
  const WINDUP = { swipe: 0.6, slam: 1, throw: 0.7, charge: 1.1 };
  function hurtBoss(e, amount, isHead, right) {
    const k = Math.min(1, amount / 60); e.wince = Math.min(1, (e.wince || 0) + 0.22 + k * 0.6); e.winceSide = right > 0 ? -1 : 1; if (isHead) e.nod = Math.min(1, (e.nod || 0) + 0.25 + k * 0.6);
    if (!isHead || e.hp <= 0) return;
    const now = performance.now(); if (!(e.t < WINDUP[e.act]) || now < (e.breakWait || 0)) return;
    if (e.brokeAct !== e.act || e.t < e.brokeT) e.brunt = 0; e.brokeAct = e.act; e.brokeT = e.t; e.brunt += amount;
    if (e.brunt < 100) return;
    e.breakWait = now + 9000; e.brunt = 0; stats.broke = (stats.broke || 0) + 1; bossDo('stun', 1.5);
    sound.play('thump', { vol: 0.9, rate: 0.8, most: 2, from: heard(e.pos) }); bossSound('growl', 1.3, 0.75); shake = Math.max(shake, 0.4);
    message('머리를 맞혀서 보스의 공격을 끊었어요!', 1.8); taught.head = true;
  }
  function breakOff(e, amount, isHead, how) {
    if (e === boss || e.type === 'rival' || e.type === 'target' || how === 'burn' || e.hp <= 0) return;
    const now = performance.now(); e.brunt = (now - (e.bruntAt || 0) < 350 ? e.brunt : 0) + amount; if (e.brunt === amount) e.bruntAt = now;
    if (!isHead && how === 'gun' && e.brunt < 48) return;
    const act = e.act && ['stab', 'leap', 'hurl'].includes(e.act.name) && !e.act.hit, swing = e.swing > 0 && !e.hit || !!e.pounce && !e.pounce.hit && e.pounce.t < 0.85;
    if (!act && !swing && !(e.toss > 0 && !e.threw)) return;
    e.rig.keep(); e.act = e.pounce = null; e.swing = e.toss = 0; e.cool = Math.max(e.cool, 0.9); e.stagger = Math.max(e.stagger, 0.9); stats.broke = (stats.broke || 0) + 1;
    sound.play('thump', { vol: 0.4, rate: 1.35, vary: 0.06, most: 2, from: heard(e.pos) });
    if (e.ill !== undefined) speak(e, 'grunt', 0.8); else sound.play('growl', { vol: 0.75, rate: 1.4 + e.seed * 0.2, most: 3, from: heard(e.pos) }); // 아파서 움찔하는 목소리
    if (!toldBreak) { toldBreak = true; message('공격을 끊었어요!', 1.2); }
  }
  let toldBreak = false;
  const mayHit = (now, e) => { const back = unseen(e); if (now - lastHit < (back ? 0.95 : 0.6) || (boss && !boss.done && ['swipe', 'slam', 'charge'].includes(boss.act) && boss.pos.distanceTo(player.pos) < 7)) return false; /* 보스가 치려는 동안에는 부하들이 기다림 */ if (back) { feel.warn(e.pos); sound.play('behind', { vol: 0.75, vary: 0.08, most: 1, from: { ...heard(e.pos), back: 0 } }); } lastHit = now; return true; }; // 에워싸도 모두가 같은 순간에 때리지는 않음

  // ---------- 캐릭터와 총 모양 ----------
  function part(parent, material, w, h, d, x, y, z, shadow = true) {
    const m = new THREE.Mesh(unitBox, material);
    m.scale.set(w, h, d); m.position.set(x, y, z); m.castShadow = shadow;
    parent.add(m);
    return m;
  }
  const darkMat = mat(0x26313d, { metalness: 0.4, roughness: 0.45 }), gunMat = mat(0x3d4b59, { metalness: 0.5, roughness: 0.4 });
  const accentMat = mat(0xffc93c);
  const iceMat = new THREE.MeshBasicMaterial({ color: 0x9be8ff, transparent: true, opacity: 0.45, depthWrite: false, toneMapped: false });
  const bladeMat = mat(0xd5dde6, { metalness: 0.55, roughness: 0.25 });
  const greenMat = mat(0x2f9e63), orangeMat = mat(0xe8741e, { metalness: 0.3, roughness: 0.4 }), violetMat = new THREE.MeshBasicMaterial({ color: 0xa78bfa, toneMapped: false });
  const portalMats = [0x5dff9a, 0xff6fc8].map((color) => new THREE.MeshBasicMaterial({ color, toneMapped: false, side: THREE.DoubleSide }));
  const redMat = mat(0xb3261e, { metalness: 0.3, roughness: 0.4 }), stockMat = mat(0x7a4a2a), whiteMat = mat(0xe8edf2, { roughness: 0.35 }), laserMat = new THREE.MeshBasicMaterial({ color: 0x2ff3e0, toneMapped: false });
  const bullMat = mat(0xef4444);
  const flashMat = new THREE.MeshBasicMaterial({ color: 0xffe08a });

  arsenal.light(renderer);
  const makeGun = (id, shadow) => arsenal.make(id, shadow), makeBomb = (shadow) => arsenal.make('grenade', shadow), makeFlashbang = (shadow) => arsenal.make('flashbang', shadow);
  function makeLeg(parent, material, x, len, w) {
    const pivot = new THREE.Group();
    pivot.position.set(x, len, 0);
    part(pivot, material, w, len, w, 0, -len / 2, 0);
    parent.add(pivot);
    return pivot;
  }

  // 모서리가 둥근 상자 (캐릭터용)
  const softBox = new THREE.BoxGeometry(1, 1, 1, 10, 10, 10);
  {
    const p = softBox.attributes.position, n = softBox.attributes.normal, v = new V3(), inner = new V3();
    for (let i = 0; i < p.count; i++) {
      v.fromBufferAttribute(p, i);
      inner.copy(v).clampScalar(-0.2, 0.2);
      v.sub(inner).normalize();
      n.setXYZ(i, v.x, v.y, v.z);
      v.multiplyScalar(0.3).add(inner);
      p.setXYZ(i, v.x, v.y, v.z);
    }
  }
  const ballGeo = new THREE.SphereGeometry(0.5, 24, 18);
  function shape(geo, ...args) { const m = part(...args); m.geometry = geo; return m; }
  const soft = (...args) => shape(softBox, ...args), ball = (...args) => shape(ballGeo, ...args);

  const allGuns = (shadow) => Object.fromEntries([...LONG_GUNS, ...HAND_GUNS, 'karambit', 'balisong', ...SWINGS].map((id) => [id, makeGun(id, shadow)]));

  // 3인칭에서 보이는 주인공
  const heroes = {};
  const arms3 = { ...allGuns(true), fist: new THREE.Group(), grenade: makeBomb(true), flashbang: makeFlashbang(true) }; // 손에 드는 무기 한 벌을 고른 캐릭터가 넘겨받아 씀
  for (const c of CHARACTERS) heroes[c.id] = { rig: kit.create(c.id) };
  for (const w of Object.values(arms3)) { heroes.man.rig.aim.add(w); restHidden(w); }
  let character, body, heroRig, bodyWeapons;
  function setCharacter(id) {
    if (body) scene.remove(body);
    character = CHARACTERS.find((c) => c.id === id) || CHARACTERS[0];
    heroRig = heroes[character.id].rig; heroRig.mix = null; bodyWeapons = arms3;
    for (const w of Object.values(arms3)) heroRig.aim.add(w);
    body = heroRig.group;
    scene.add(body);
    body.visible = false;
    for (const [k, r] of Object.entries(viewArms)) r.group.visible = k === character.id;
  }

  // 1인칭에서 보이는 손과 총. 팔은 고른 캐릭터의 진짜 팔을 씀
  const viewModel = new THREE.Group(), viewGun = new THREE.Group(), viewArms = {};
  viewModel.add(viewGun);
  const viewWeapons = { ...allGuns(false), fist: new THREE.Group(), grenade: makeBomb(false), flashbang: makeFlashbang(false) };
  for (const g of Object.values(viewWeapons)) { viewGun.add(g); restHidden(g); }
  for (const c of CHARACTERS) {
    const rig = viewArms[c.id] = kit.create(c.id), neck = rig.t.rest[3].p;
    rig.armsOnly();
    for (const m of rig.materials) { m.envMapIntensity = 1.1; } // 소매와 장갑
    rig.group.position.set(0, -neck.y - 0.17, -neck.z - 0.19);
    viewModel.add(rig.group);
  }
  const FIST = { // 주먹 쥔 손
    right: { p: new V3(), dir: new V3(-0.3, 0.3, -1).normalize(), palm: new V3(-0.6, -1, 0).normalize(), curl: [1.12, 1.15, 1.17, 1.2], thumb: 0.45, out: 0 },
    left: { p: new V3(), dir: new V3(0.3, 0.4, -1).normalize(), palm: new V3(0.6, -1, 0).normalize(), curl: [1.12, 1.15, 1.17, 1.2], thumb: 0.45, out: 0 },
  };
  camera.add(viewModel);

  // 사격 연습장 표적: 나무 받침에 세운 사람 모양 종이판
  const targetLook = (() => {
    const c = document.createElement('canvas'); c.width = 512; c.height = 870;
    const g = c.getContext('2d'), X = (x) => (x + 0.5) * 512, Y = (y) => (2.3 - y) / 1.7 * 870;
    g.fillStyle = '#d9d0b8'; g.fillRect(0, 0, 512, 870);
    const shape = new THREE.Shape();
    shape.moveTo(-0.44, 0.62); shape.lineTo(0.44, 0.62); shape.lineTo(0.44, 1.38); shape.bezierCurveTo(0.44, 1.56, 0.2, 1.52, 0.15, 1.62); shape.lineTo(0.15, 1.68);
    shape.bezierCurveTo(0.33, 1.8, 0.3, 2.24, 0, 2.24); shape.bezierCurveTo(-0.3, 2.24, -0.33, 1.8, -0.15, 1.68); shape.lineTo(-0.15, 1.62); shape.bezierCurveTo(-0.2, 1.52, -0.44, 1.56, -0.44, 1.38);
    g.fillStyle = '#23262a'; g.beginPath(); shape.getPoints(20).forEach((q, i) => g[i ? 'lineTo' : 'moveTo'](X(q.x * 0.94), Y(1.4 + (q.y - 1.4) * 0.96))); g.fill();
    g.lineWidth = 4; g.strokeStyle = '#e7dfca'; g.fillStyle = '#e7dfca'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.font = 'bold 30px sans-serif';
    [0.36, 0.26, 0.16].forEach((w, i) => { g.beginPath(); g.ellipse(X(0), Y(1.08), w * 512, w * 512 * 1.05, 0, 0, 7); g.stroke(); g.fillText(7 + i, X(w - 0.05), Y(1.08)); });
    g.fillStyle = '#b3261e'; g.beginPath(); g.arc(X(0), Y(1.08), 34, 0, 7); g.fill();
    g.strokeStyle = '#e7dfca'; g.beginPath(); g.ellipse(X(0), Y(1.95), 66, 74, 0, 0, 7); g.stroke(); g.fillStyle = '#b3261e'; g.beginPath(); g.arc(X(0), Y(1.95), 20, 0, 7); g.fill();
    for (let i = 0; i < 26; i++) { const x = X(rand(-0.38, 0.38)), y = Y(rand(0.7, 1.45)); g.fillStyle = '#8f8672'; g.beginPath(); g.arc(x, y, 6.5, 0, 7); g.fill(); g.fillStyle = '#0b0b0b'; g.beginPath(); g.arc(x, y, 3.6, 0, 7); g.fill(); } // 총알 자국
    const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8; t.repeat.set(1, 1 / 1.7); t.offset.set(0.5, -0.6 / 1.7);
    return { map: t, plate: new THREE.ExtrudeGeometry(shape, { depth: 0.02, bevelEnabled: false, curveSegments: 14 }), wood: lobbyKit.surface('wooden_planks', 1) };
  })();
  function makeTarget() {
    const g = new THREE.Group(), main = new THREE.MeshStandardMaterial({ map: targetLook.map, roughness: 0.9 });
    const plate = new THREE.Mesh(targetLook.plate, main); plate.castShadow = plate.receiveShadow = true; plate.position.z = -0.03; g.add(plate);
    for (const x of [-0.3, 0.3]) { part(g, targetLook.wood, 0.06, 1.5, 0.05, x, 0.75, 0.02); part(g, targetLook.wood, 0.08, 0.07, 0.8, x, 0.035, 0.02); }
    part(g, targetLook.wood, 0.72, 0.06, 0.04, 0, 0.45, 0.02);
    return { group: g, main };
  }

  // ---------- 소리 ----------
  // 총과 폭발은 진짜로 녹음한 소리(sounds.js), 레이저나 단추 같은 작은 소리는 만들어서 냄
  const sound = window.createSoundKit();
  let audio, noise;
  function startAudio() {
    if (!audio) {
      audio = sound.start();
      if (!audio) return;
      noise = audio.createBuffer(1, audio.sampleRate * 0.3, audio.sampleRate);
      const data = noise.getChannelData(0);
      for (let i = 0; i < data.length; i++) data[i] = Math.random() * 2 - 1;
    }
    audio.resume();
  }
  function fade(source, vol, time) {
    const g = audio.createGain();
    g.gain.setValueAtTime(vol, audio.currentTime);
    g.gain.exponentialRampToValueAtTime(0.001, audio.currentTime + time);
    source.connect(g).connect(sound.out);
    source.start();
    source.stop(audio.currentTime + time);
  }
  function tone(from, to, time, vol = 0.12, type = 'square') {
    if (!audio) return;
    const o = audio.createOscillator();
    o.type = type;
    o.frequency.setValueAtTime(from, audio.currentTime);
    o.frequency.exponentialRampToValueAtTime(to, audio.currentTime + time);
    fade(o, vol, time);
  }
  let slideVoice = null, underLow = false;
  const slideSound = (p) => floorSound(p).replace('step', 'slide'); // 바닥마다 다른 미끄러지는 소리
  function scrape(vol, time, from, to) { // 쓸리는 소리
    if (!audio) return;
    const s = audio.createBufferSource(), low = audio.createBiquadFilter(), g = audio.createGain(), now = audio.currentTime;
    s.buffer = noise; s.loop = true; low.type = 'lowpass'; low.frequency.setValueAtTime(from, now); low.frequency.exponentialRampToValueAtTime(to, now + time);
    g.gain.setValueAtTime(0.001, now); g.gain.exponentialRampToValueAtTime(vol, now + 0.04); g.gain.exponentialRampToValueAtTime(0.001, now + time);
    s.connect(low).connect(g).connect(sound.out); s.start(); s.stop(now + time);
  }
  function bang(vol, time) {
    if (!audio) return;
    const s = audio.createBufferSource();
    s.buffer = noise;
    fade(s, vol, time);
  }

  // 어디서 난 소리인지: 멀수록 작고, 오른쪽에서 나면 오른쪽에서 들림
  // 소리가 난 곳과 내 귀 사이를 벽이 막고 있는지: 0 트임, 0.5 낮은 담 너머, 1 완전히 막힘
  function walled(p) {
    const c = camera.position; let shut = 0;
    for (const up of [0.4, 1.6]) {
      const dx = p.x - c.x, dy = p.y + up - c.y, dz = p.z - c.z, far = Math.hypot(dx, dy, dz), end = 1 - 0.45 / far;
      if (far < 1.5) return 0;
      for (const b of boxes) {
        if (b.cameraOnly || b.rail || b.x1 - b.x0 < 0.5 && b.z1 - b.z0 < 0.5) continue; // 기둥처럼 가는 것은 소리가 돌아 나옴
        let a = 0, z = end, u = (b.x0 - c.x) / dx, v = (b.x1 - c.x) / dx;
        if (u > v) [u, v] = [v, u]; if (u > a) a = u; if (v < z) z = v; if (a >= z) continue;
        u = (b.z0 - c.z) / dz; v = (b.z1 - c.z) / dz; if (u > v) [u, v] = [v, u]; if (u > a) a = u; if (v < z) z = v; if (a >= z) continue;
        u = (b.y0 - c.y) / dy; v = (b.h - c.y) / dy; if (u > v) [u, v] = [v, u]; if (u > a) a = u; if (v < z) z = v; if (a >= z) continue;
        shut += 0.5; break;
      }
    }
    return shut;
  }
  function heard(p) {
    const dx = p.x - camera.position.x, dz = p.z - camera.position.z, far = Math.hypot(dx, dz, p.y - camera.position.y);
    return { far, wall: inLobby ? 0 : walled(p), side: far < 0.5 ? 0 : clamp((dx * Math.cos(player.yaw) - dz * Math.sin(player.yaw)) / far, -1, 1), back: far < 1.5 ? 0 : clamp((dx * Math.sin(player.yaw) + dz * Math.cos(player.yaw)) / far, 0, 1) }; // back: 등 뒤에서 나면 조금 먹먹하게 들려서 앞뒤를 알 수 있음
  }
  const indoors = (p) => map.inside ? map.inside(p) : !!map.house && p.y < map.house.H - 1 && Math.abs(p.x) < map.house.X && Math.abs(p.z) < map.house.Z;
  const TREAD = { s: 'stephard', w: 'stepwood', m: 'stepmetal', d: 'stepgrass', c: 'stepsoft' };
  function standOn(p) { // 물건 위에 올라섰을 때 발밑의 상자
    let best = null, near = 0.09;
    for (const b of boxes) { const y = Math.abs(b.h - p.y); if (y < near && !b.cameraOnly && p.x > b.x0 - 0.3 && p.x < b.x1 + 0.3 && p.z > b.z0 - 0.3 && p.z < b.z1 + 0.3) { near = y; best = b; } }
    return best;
  }
  const floorSound = (p) => { const on = !inLobby && p.y > 0.1 && standOn(p); return on ? TREAD[boxFeel(on)] : bareFloor(p); };
  const bareFloor = (p) => map.ground ? map.ground(p) : inLobby || ward() || map === maps.port ? 'stephard' : p.y > 0.1 || indoors(p) ? 'stepwood' : 'stepgrass'; // 밟은 바닥에 따라 다른 발소리
  // 사다리 가로대를 잡고 디디는 소리: 두 칸(0.6미터)을 오르내릴 때마다 한 번. L이 없으면 도시의 쇠사다리
  const rungSound = (L, y0, y1, vol, from) => { const n = (y) => Math.floor((y - (L ? L.y0 : 0)) / 0.6 + 0.3); if (n(y0) !== n(y1)) sound.play(L && L.wood ? 'rungwood' : 'rungmetal', { vol, vary: 0.06, most: 4, from }); };
  const footstep = (p, vol, rate, from) => sound.play(floorSound(p), { vol, rate, vary: 0.07, most: 6, from });
  // 총알이 닿은 곳의 소리: 재질마다 다르고(models/hit-sounds.js 의 표), 가끔 튕겨 나가는 소리도 남. 멀수록 늦게 들림
  let struck = null, impactAt = 0, ricAt = 0, zipAt = 0;
  const FEEL = { s: 'hitstone', w: 'hitwood', m: 'hitmetal', d: 'hitdirt', c: 'hitsoft' }, FLOOR = { stephard: 's', stepwood: 'w', stepgrass: 'd', stepmetal: 'm', stepsoft: 'c', stepsand: 'd' };
  function boxFeel(b) {
    if (b.feel) return b.feel;
    const t = window.HIT_FEEL?.[Object.keys(maps).find((k) => maps[k] === map)], key = `|${Math.round(b.x0 * 10)},${Math.round(b.z0 * 10)},${Math.round(b.y0 * 10)}|`;
    if (b.edge) return b.feel = t?.edge || 's';
    return b.feel = t && Object.keys(FEEL).find((k) => t[k]?.includes(key)) || t?.rest || 's';
  }
  // 맞은 자리의 먼지와 부스러기: 재질마다 색과 모양이 다름
  function puffAt(p, n, kind, power) {
    kind ||= p.y > 0.02 ? n && struck ? boxFeel(struck) : 's' : FLOOR[floorSound(p)];
    if (map === maps.desert && (kind === 's' || kind === 'd')) kind = 'sand';
    fire.hit(p, n, kind, power);
  }
  const shotWay = new V3(); // 적이 맞았을 때 내가 있는 쪽에서 날아온 방향
  const wayFrom = (at) => shotWay.set(at.x - player.pos.x, 0, at.z - player.pos.z).normalize();
  function impact(p, vol = 1) {
    const now = performance.now(); if (now - impactAt < 45) { puffAt(p, p.y > 0.02 ? surfaceNormal(p) : null, null, 0.6); return; } impactAt = now; // 소리는 산탄이어도 한 번만
    const n = p.y > 0.02 ? surfaceNormal(p) : null, kind = p.y > 0.02 ? n && struck ? boxFeel(struck) : 's' : FLOOR[floorSound(p)], from = heard(p), delay = 0.02 + Math.min(0.3, from.far / 220);
    from.far *= 0.6; puffAt(p, n, kind, weapon.scope ? 1.6 : 1);
    sound.play(FEEL[kind], { vol: 0.62 * vol, vary: 0.1, most: 5, delay, from });
    if ((kind === 's' || kind === 'm') && from.far > 2.5 && now - ricAt > 350 && Math.random() < 0.2) { ricAt = now; sound.play('ric', { vol: 0.4 * vol, vary: 0.1, most: 2, delay: delay + 0.02, from }); }
  }
  // 상대 총알이 귀 옆을 스쳐 지나가는 소리
  function whiz(eye, dir, far) {
    const now = performance.now(), head = eyePos(), t = head.clone().sub(eye).dot(dir); if (t < 2 || t > far || now - zipAt < 70) return;
    const p = eye.clone().addScaledVector(dir, t), d = p.distanceTo(head); if (d > 2.2) return;
    zipAt = now; const from = heard(p); from.far = d; sound.play('zip', { vol: 0.85 * (1 - d / 3.2), vary: 0.12, most: 3, from });
  }
  let hitSound = 0; // 산탄처럼 한꺼번에 맞으면 한 번만
  // 무기마다 쏘는 소리와 장전하는 소리. after: 쏘고 나서 이어지는 소리 [이름, 기다리는 시간, 크기]
  const SHOTS = {
    rifle: { name: 'rifle', vol: 0.8, most: 5 }, pistol: { name: 'pistol', vol: 0.72, most: 4 }, burst: { name: 'burst', vol: 0.78, most: 4 },
    revolver: { name: 'revolver', vol: 0.95, most: 3 }, sniper: { name: 'sniper', vol: 1, most: 2, after: ['bolt', 0.42, 0.5] },
    shotgun: { name: 'shotgun', vol: 1, most: 2, after: ['pump', 0.24, 0.55] }, minigun: { name: 'mini', vol: 0.62, most: 4 },
    makarov: { name: 'makarov', vol: 0.66, most: 4 }, luger: { name: 'luger', vol: 0.76, most: 4 }, glock: { name: 'glock', vol: 0.68, most: 5 }, deagle: { name: 'deagle', vol: 1, most: 3 },
    m3: { name: 'grease', vol: 0.8, most: 5 }, uzi: { name: 'uzi', vol: 0.72, most: 5 }, mp5: { name: 'mp5', vol: 0.7, most: 5 }, suomi: { name: 'suomi', vol: 0.7, most: 5 },
    m4a1: { name: 'carbine', vol: 0.76, most: 5 }, p90: { name: 'pdw', vol: 0.68, most: 5 }, scar: { name: 'scar', vol: 0.84, most: 5 }, m249: { name: 'beltgun', vol: 0.82, most: 5 },
    m700: { name: 'hunter', vol: 0.94, most: 2, after: ['bolt', 0.36, 0.5] }, awm: { name: 'magnum', vol: 1, most: 2, after: ['bolt', 0.5, 0.5] },
    kar98k: { name: 'kar', vol: 0.98, most: 2, after: ['bolt', 0.4, 0.55] }, svd: { name: 'svd', vol: 0.92, most: 3 }, wa2000: { name: 'walther', vol: 0.95, most: 3 },
    m200: { name: 'longrange', vol: 1, most: 2, after: ['bolt', 0.55, 0.5] }, barrett: { name: 'fifty', vol: 1.05, most: 3 }, vss: { name: 'silent', vol: 0.62, most: 4 },
  };
  const LOADS = {
    rifle: 'rifleload', burst: 'rifleload', m4a1: 'rifleload', p90: 'rifleload', vss: 'rifleload', svd: 'rifleload', wa2000: 'rifleload',
    pistol: 'pistolload', makarov: 'pistolload', luger: 'pistolload', glock: 'pistolload', deagle: 'pistolload', rpg: 'pistolload', revolver: 'revload', shotgun: 'shell',
    m3: 'smgload', uzi: 'smgload', mp5: 'smgload', suomi: 'smgload', sniper: 'boltload', kar98k: 'boltload', m700: 'boltload',
    scar: 'heavyload', awm: 'heavyload', m200: 'heavyload', barrett: 'heavyload', m249: 'beltload',
  };
  let loading = [];
  const stopLoading = () => { for (const v of loading) if (v) v.stop(); loading = []; };
  function shotSound() {
    const s = SHOTS[weapon.id];
    if (!s) return false;
    stopLoading();
    sound.play(s.name, { ...s, echo: s.name === 'silent' ? 0.12 : 1 });
    if (s.after && ammo[weapon.id] > 0) loading = [sound.play(s.after[0], { delay: s.after[1], vol: s.after[2] })];
    return true;
  }
  // 불을 뿜는 동안 이어지는 소리
  let flameVoice = null, flameEnd = 0;
  function flameSound() {
    flameVoice ??= sound.play('flame', { vol: 0.6, loop: true });
    clearTimeout(flameEnd);
    flameEnd = setTimeout(() => { if (flameVoice) flameVoice.stop(0.25); flameVoice = null; }, 260);
  }
  // 장전 소리는 그 무기의 장전 시간에 맞춰 빠르기를 조금 바꿈
  function loadSound() {
    stopLoading();
    const name = LOADS[weapon.id];
    if (!name) { tone(300, 500, 0.12, 0.06); return; }
    if (name === 'shell') { loading = [sound.play('shell', { vol: 0.6 })]; return; }
    const long = sound.buffers[name] ? sound.buffers[name].duration : 1;
    if (reloadTime > long * 1.35) loading = [sound.play('clipout', { vol: 0.6, delay: 0.1 }), sound.play('clipin', { vol: 0.6, delay: reloadTime - long - 0.25 }), sound.play(name, { vol: 0.6, vary: 0, delay: reloadTime - long })];
    else loading = [sound.play(name, { vol: 0.6, vary: 0, rate: clamp(long / reloadTime, 0.85, 1.25) })];
  }

  // ---------- 게임 상태 ----------
  const player = { speed: 0, dir: { x: 0, z: -1 }, eye: 1.6, slide: 0, slideX: 0, slideZ: 0, pos: new V3(), vy: 0, onGround: true, yaw: 0, pitch: 0, hp: 0, walk: 0, airTime: 0, bob: 0, bobV: 0, lag: 0 };
  const enemies = [], shots = [], effects = [], packs = [], bombs = [];
  const keys = {};
  const mouse = { fire: false, click: false, aim: false };
  let state = 'menu'; // menu, play, pause, over
  let thirdPerson = false, viewBlend = 0, aimBlend = 0, gameView = 1;
  try { gameView = Number(localStorage.getItem('junigame.view')) || 1; } catch { /* 처음에는 1인칭 */ }
  let startWeapon = 0, spot = null;
  const ROOF_LADDER = 10; // 로비 옥상에서 사다리가 있는 자리 (z)
  let visiting = false, fading = false, arenas = null; // visiting: 도시를 불러올 때, fading: 화면이 어두워진 동안
  let waiting = true; // 시작 화면에서 "게임 시작"을 기다리는 중
  let startSlide = false, inLobby = true, downed = 0, lastDamage = 0;
  const respawns = []; // 사격 연습장에서 다시 나타날 표적
  let burst = null; // 이어서 나갈 총알 { left, gap, wait, spread }
  const timers = {}; // 수류탄 채우기, 바람 다시 쓰기
  const portals = [null, null], orbs = []; // 순간이동총이 연 문
  let regenWait = 0, blinded = 0;
  let spin = 0, spinSound = 0; // 미니건 총열이 도는 정도 (0~1)
  const loadout = WEAPONS.slice(); // 1~4번 칸에 넣은 무기
  let weapon = loadout[0], quick = null, quickTimer = 0, inspect = 0, punch = 0, jab = 9, jabPower = 1, jabHand = 1, levelTimer = 0;
  const ammo = {}, reserve = {}; // reserve: 탄창 말고 더 가진 총알
  let cutReload = null, altWait = 0; // cutReload: 벽이나 사다리를 잡느라 멈춘 장전. 손을 놓으면 다시 함
  let clickWait = 0, quickWait = 0, quickNext = null, rise = 0, risen = 0, sway = 0, swayed = 0, row = 0, sinceShot = 9, draw = 0, drawTime = 0.3, lastShown = '', runBlend = 0, spent = 0, carFov = 0, carBlend = 0; // 조작감: 조금 일찍 누른 것을 기억하고, 반동과 무기 꺼내기를 부드럽게
  let reloadTime = 1, reload, fireTimer, wave, waveTimer, toSpawn, spawnTimer, score, pathTimer, messageTimer = 0, hurt = 0, hitMark = 0, recoil = 0, flashTimer = 0;
  let best = 0, sensitivity = 1;
  try {
    best = Number(localStorage.getItem('junigame.best')) || 0;
    sensitivity = Number(localStorage.getItem('junigame.sens')) || 1;
  } catch { /* 저장을 못 쓰는 브라우저 */ }
  // 미션과 레벨은 게임을 꺼도 남아 있음
  let progress = {};
  try { progress = JSON.parse(localStorage.getItem('junigame.missions')) || {}; } catch { /* 처음부터 */ }
  const getLevel = () => 1 + (progress.set || 0) * MISSIONS.length + MISSIONS.filter((m) => (progress[m.id] || 0) >= m.goal).length;
  try { startWeapon = clamp(Number(localStorage.getItem('junigame.weapon')) || 0, 0, WEAPONS.length - 1); } catch { /* 처음 무기 */ }
  let waveHold = false; // 다섯 개를 다 깨서 새로 시작한 판에서는 라운드 미션이 바로 또 깨지지 않게 함
  function nextMissions() { // 다 깼으면 처음부터 다시. set: 다섯 개를 몇 번 다 깼는지
    if (MISSIONS.some((m) => (progress[m.id] || 0) < m.goal)) return;
    progress = { set: (progress.set || 0) + 1 }; waveHold = true;
    save('missions', JSON.stringify(progress));
  }
  // 레벨 보상: 몇 번 받았는지 저장해서 같은 보상을 두 번 주지 않음
  function levelGift() {
    const due = Math.floor(getLevel() / LEVEL_GIFT.every); let had = 0;
    try { had = Number(localStorage.getItem('junigame.levelgift')) || 0; localStorage.setItem('junigame.levelgift', Math.max(had, due)); } catch { return 0; }
    if (due <= had) return 0;
    const n = (due - had) * LEVEL_GIFT.points; addPoints(n); return n;
  }
  function oldGift() { // 보상이 생기기 전에 지나온 레벨의 것. 화면을 보고 있을 때 알려 주려고 처음 누른 다음에 줌
    if (state !== 'play') { setTimeout(oldGift, 500); return; }
    const n = levelGift(); if (!n) return;
    $('levelUp').innerHTML = `레벨 보상 ${n}포인트를 받았어요!<small>레벨이 ${LEVEL_GIFT.every} 오를 때마다 ${LEVEL_GIFT.points}포인트를 받아요</small>`;
    levelTimer = 4; sound.play('gift', { vol: 0.5, vary: 0 });
  }
  for (const k of ['click', 'keyup']) addEventListener(k, () => { if (!oldGift.on) { oldGift.on = true; setTimeout(oldGift, 600); } }, true);
  const save = (k, v) => { try { localStorage.setItem('junigame.' + k, v); } catch { /* 무시 */ } };
  // 포인트와 산 무기도 게임을 꺼도 남아 있음
  let points = 0, owned = [], refund = 0, mine = null; // mine: 사람과 대전하는 동안 맡겨 둔 내 무기
  function comma(n) { return n.toLocaleString('ko-KR'); }
  try {
    points = Math.max(0, Math.floor(Number(localStorage.getItem('junigame.points')) || 0));
    owned = [].concat(JSON.parse(localStorage.getItem('junigame.owned')) || []);
    const gone = REMOVED_WEAPONS.filter((w) => owned.includes(w.id));
    if (gone.length) {
      owned = owned.filter((id) => !gone.some((w) => w.id === id));
      for (const w of gone) refund += w.price;
      points += refund;
      save('owned', JSON.stringify(owned)); save('points', points);
    }
    for (const id of [].concat(JSON.parse(localStorage.getItem('junigame.loadout')) || [])) {
      const w = ALL_WEAPONS.find((x) => x.id === id);
      if (w && has(w)) loadout[w.slot - 1] = w;
    }
  } catch { /* 처음부터 */ }
  // maker: 만든 사람만 쓰는 무기. creator.js 파일이 있는 컴퓨터에서만 열림 (온라인 링크와 친구에게 주는 파일에는 넣지 않음).
  // 누구나 여는 주소에서는 만든 사람 열쇠를 가진 브라우저에서만 열림 (carry.js)
  // 사람과 하는 대전에서는 모두 0포인트로 시작하고, 기본 무기와 자기가 포인트로 산 무기만 씀. 만든 사람은 대전에서도 전용 무기를 쓰고, 다른 사람은 못 씀 (2027-01-02 사용자가 정함). 들고 있던 무기는 mine에 맡겨 두고 저장한 것은 건드리지 않아서, 어떻게 끝나도 그대로 돌아옴
  function fair(on) {
    if (on === !!mine) return;
    endTry(); if (on) { mine = loadout.slice(); WEAPONS.forEach((w, i) => { if (!has(loadout[i])) loadout[i] = w; }); } else { mine.forEach((w, i) => { loadout[i] = w; }); mine = null; }
    drawWeapons();
  }
  function has(w) { if (w.maker) return window.JUNI_CREATOR === true; return !w.soon && (!w.price || owned.includes(w.id)); }
  (async () => {
    if (window.JUNI_CREATOR === true) return;
    try {
      if (!(await window.Carry?.maker())) return;
      window.JUNI_CREATOR = true; showMade();
      const old = [].concat(JSON.parse(localStorage.getItem('junigame.loadout')) || []);
      for (const w of ALL_WEAPONS) if (w.maker && old.includes(w.id) && inLobby) equip(w); // 지난번에 들고 있던 것
      if (!$('shop').hidden) drawShop();
    } catch { /* 주인인지 모르면 잠긴 채로 둠 */ }
  })();
  function showMade() { $('made').textContent = `${window.JUNI_CREATOR === true ? '만든 사람 · ' : ''}고친 때 ${MADE}${perSecond ? ` · 1초에 ${perSecond}장` : ''}`; }
  function addPoints(n) {
    points += n;
    save('points', points);
    drawShopSign();
  }
  // 사격 연습장의 무기 통: 안 산 무기까지 모두 써 봄. 들고 온 무기는 tryout에 맡겨 두고, 산 무기와 저장한 것은 건드리지 않음. 연습장을 나가면 돌려받음
  let tryout = null, binOpen = false;
  const inYard = () => inLobby && !town() && player.pos.x > 14.4 && player.pos.z < 4.6;
  const canTry = (w) => !w.soon && (!w.maker || has(w)); // 만든 사람 전용 무기는 만든 사람에게만 보임
  function endTry() {
    if (!tryout) return;
    const i = Math.max(0, loadout.indexOf(weapon)); tryout.forEach((w, k) => { loadout[k] = w; }); tryout = null;
    if (weapon !== loadout[i]) { selectWeapon(i); lastSlot = i ? 0 : 1; }
    drawWeapons();
  }
  function tryWeapon(w) {
    tryout ??= loadout.slice();
    loadout[w.slot - 1] = w; if (!loadout.includes(weapon)) reload = 0;
    selectWeapon(w.slot - 1); drawWeapons();
  }
  function equip(w) {
    const old = loadout[w.slot - 1];
    loadout[w.slot - 1] = w;
    if (weapon === old) { weapon = w; reload = 0; }
    if (!mine) save('loadout', JSON.stringify(loadout.map((x) => x.id)));
    drawWeapons();
  }
  // 게임을 창 두 개로 켜 두었을 때: 다른 창에서 얻은 포인트와 산 무기를 이 창도 따라감. 예전 숫자로 덮어써서 잃어버리지 않게
  addEventListener('storage', (e) => {
    if (!e.key || !e.key.startsWith('junigame.') || e.newValue === null) return;
    try {
      const k = e.key.slice(9), v = e.newValue;
      if (k === 'points') { points = Math.max(0, Math.floor(Number(v) || 0)); drawShopSign(); if (!$('shop').hidden) drawShop(); }
      if (k === 'owned') { owned = [].concat(JSON.parse(v) || []); if (!$('shop').hidden) drawShop(); }
      if (k === 'missions') { progress = JSON.parse(v) || {}; drawMissions(); }
      if (k === 'best') best = Math.max(best, Number(v) || 0);
    } catch { /* 읽을 수 없으면 그대로 둠 */ }
  });
  function buy(w) {
    if (has(w) || w.soon || w.maker || points < w.price) return;
    owned.push(w.id);
    save('owned', JSON.stringify(owned));
    addPoints(-w.price);
    equip(w);
    sound.play('done', { vol: 0.4, vary: 0 }); sound.play('clipin', { vol: 0.6 });
  }
  function drawWeapons() { $('weapons').innerHTML = loadout.map((w, i) => `<span>${i + 1} ${w.name}</span>`).join(''); }
  let shopTab = 0; // 보고 있는 칸
  const SHOP_TABS = ['주무기', '보조무기', '근접 무기', '던지는 무기'];
  function drawShop() {
    $('shopTabs').replaceChildren(...SHOP_TABS.map((t, i) => { const b = document.createElement('button'); b.textContent = `${i + 1} ${t}`; b.className = i === shopTab ? 'on' : ''; b.onclick = () => { shopTab = i; drawShop(); $('shopList').scrollTop = 0; }; return b; }));
    $('shopPoints').textContent = `내 포인트 ${comma(points)}`;
    $('shopNote').textContent = SHOP_WEAPONS.length ? '' : '새로 살 수 있는 무기는 아직 준비 중이에요.';
    $('shopList').replaceChildren(...ALL_WEAPONS.filter((w) => w.slot === shopTab + 1).sort((a, b) => (a.price || 0) - (b.price || 0)).map((w) => {
      const row = document.createElement('div'), info = document.createElement('span'), b = document.createElement('button');
      info.innerHTML = `<b>${w.name}</b><br>${weaponStats(w)}${w.priceText ? `<br><small style="color:#ffd45e;word-break:break-all">가격 ${w.priceText}포인트</small>` : ''}`;
      const using = loadout[w.slot - 1] === w;
      b.textContent = w.soon ? '가격 정하는 중' : using ? '쓰는 중' : has(w) ? '쓰기' : w.maker ? '🔒 만든 사람 전용' : points >= w.price ? `${w.price}포인트로 사기` : `${w.price}포인트 (${w.price - points} 모자라요)`;
      b.disabled = w.soon || using || (!has(w) && (w.maker || points < w.price));
      b.onclick = () => { if (has(w)) equip(w); else buy(w); drawShop(); };
      const pic = document.createElement(icons[w.id] ? 'img' : 'em');
      if (icons[w.id]) { pic.src = icons[w.id]; pic.alt = ''; } else pic.textContent = '👊';
      row.append(pic, info, b);
      return row;
    }));
  }
  function openShop() {
    drawShop();
    state = 'shop';
    mouse.fire = mouse.click = mouse.aim = false;
    for (const k in keys) keys[k] = false;
    $('shop').hidden = false;
    if (document.pointerLockElement) document.exitPointerLock();
  }
  function closeShop() { $('shop').hidden = true; state = 'play'; }
  $('shopClose').onclick = () => { $('shopClose').blur(); closeShop(); lockMouse(); };
  // 대전을 시작하기 전에 맵부터 고름. 아직 없는 맵은 그림만 보여 줌
  const MAPS = [
    { id: 'house', name: '오래된 폐가', about: '넓은 풀밭에서 멀리서도 쏴요', ready: true },
    { id: 'hospital', name: '버려진 정신병원', about: '방과 복도뿐이라 가까이서 싸워요', ready: true },
    { id: 'port', name: '밤의 항구', about: '컨테이너 사이로 숨어 다녀요', ready: true },
    { id: 'school', name: '밤의 학교', about: '교실과 운동장을 오가며 싸워요', ready: true },
    { id: 'desert', name: '사막 마을', about: '지붕과 지붕을 다리로 건너요', ready: true },
  ];
  const mapCols = () => getComputedStyle($('mapList')).gridTemplateColumns.split(' ').length;
  let mapTeam = 1, mapPick = 'house';
  try { const m = localStorage.getItem('junigame.map'); if (MAPS.some((o) => o.id === m && o.ready)) mapPick = m; } catch { /* 처음 값 */ }
  function drawMaps() {
    $('mapsTitle').textContent = `${mapTeam}:${mapTeam} 대전 · 맵 고르기`;
    $('mapsNote').textContent = 'AI와 싸울 곳을 골라요. 먼저 5번 이기면 승리!';
    $('mapsGo').innerHTML = `대전 시작 <small>Enter키</small>`;
    $('mapList').replaceChildren(...MAPS.map((m) => {
      const b = document.createElement('button'), on = m.id === mapPick;
      b.className = on ? 'on' : ''; b.disabled = !m.ready;
      b.innerHTML = `<img src="${window.MAP_PICS?.[m.id] || ''}" alt=""><span>${MAPS.indexOf(m) + 1}. ${m.name}<small>${m.about}</small></span>${m.ready ? on ? '<b>골랐어요</b>' : '' : '<b>준비 중</b>'}`;
      b.onclick = () => { mapPick = m.id; drawMaps(); };
      return b;
    }));
  }
  function openMaps(n) {
    mapTeam = n; drawMaps();
    state = 'maps';
    mouse.fire = mouse.click = mouse.aim = false;
    for (const k in keys) keys[k] = false;
    $('maps').hidden = false;
    if (document.pointerLockElement) document.exitPointerLock();
  }
  function closeMaps() { $('maps').hidden = true; state = 'play'; }
  function startMap() {
    closeMaps(); save('map', mapPick);
    if (maps[mapPick]) { enterDuel(mapPick); return; }
    startAudio(); fadeTo('맵을 준비하는 중', async () => { await readyArena(mapPick); enterDuel(mapPick); });
  }
  $('mapsGo').onclick = () => { $('mapsGo').blur(); startMap(); };
  $('mapsClose').onclick = () => { $('mapsClose').blur(); closeMaps(); lockMouse(); };
  // 라운드가 끝날 때마다 가진 무기 중에서 다음 라운드에 쓸 것을 고름. 고르는 동안에는 좀비가 나오지 않음
  const icons = {};
  let picked = false, pickFirst = false, pickAt = 0, hand = null; // pickFirst: 연습이나 대전을 막 시작할 때. hand: 고르는 화면에서 마지막에 누른 칸
  function drawIcons() { // 무기 모습을 미리 작은 그림으로 찍어 둠
    const W = 240, H = 120, room = new THREE.Scene(), eye = new THREE.OrthographicCamera(-0.56, 0.56, 0.28, -0.28, 0.1, 10), sunny = new THREE.DirectionalLight(0xffffff, 3.2), box = new THREE.Box3(), size = new V3();
    room.background = new THREE.Color(0x1d3750); room.environment = studio;
    sunny.position.set(3, 4, 1); room.add(sunny, new THREE.HemisphereLight(0xffffff, 0x8899aa, 1.6));
    eye.position.set(5, 0, 0); eye.lookAt(0, 0, 0);
    const c = document.createElement('canvas'), g = c.getContext('2d'), ratio = renderer.getPixelRatio(), full = renderer.getSize(new THREE.Vector2());
    c.width = W; c.height = H;
    renderer.setPixelRatio(1); renderer.setSize(W, H, false);
    for (const w of ALL_WEAPONS) {
      if (w.look === 'fist') continue;
      const show = arsenal.display(w.look, 1);
      if (w.look === 'karambit') show.rotation.x = 1.1;
      if (w.look === 'balisong') show.rotation.x = -1.4; if (w.look === 'shield') show.rotation.y = -Math.PI / 2;
      box.setFromObject(show).getSize(size);
      const fit = new THREE.Group(); fit.add(show); show.position.sub(box.getCenter(new V3())); fit.scale.setScalar(Math.min(1.02 / size.z, 0.5 / size.y));
      room.add(fit); renderer.render(room, eye); g.drawImage(renderer.domElement, 0, 0, W, H); room.remove(fit);
      icons[w.id] = c.toDataURL('image/png');
    }
    renderer.setPixelRatio(ratio); renderer.setSize(full.x, full.y, false);
  }
  function drawPick() {
    $('pickList').className = ALL_WEAPONS.filter((w) => w.slot === 1 && (binOpen ? canTry(w) : has(w))).length > 3 ? 'many' : '';
    $('pickList').replaceChildren(...[1, 2, 3, 4].map((slot) => {
      const col = document.createElement('div'), cards = document.createElement('div'), h = document.createElement('h2');
      h.textContent = `${slot}번 칸`;
      cards.append(...ALL_WEAPONS.filter((w) => w.slot === slot && (binOpen ? canTry(w) : has(w))).map((w) => {
        const b = document.createElement('button'), on = loadout[slot - 1] === w;
        b.className = on ? 'on' : '';
        b.title = weaponStats(w);
        b.innerHTML = `${icons[w.id] ? `<img src="${icons[w.id]}" alt="">` : '<em>👊</em>'}${w.name}<small>${weapon === w ? (binOpen ? '손에 들었어요' : '손에 들고 시작') : on ? '골랐어요' : binOpen && !has(w) ? `${w.price}포인트` : ''}</small>`;
        b.onclick = () => { if (binOpen) tryWeapon(w); else { equip(w); selectWeapon(slot - 1); hand = slot - 1; } drawPick(); };
        return b;
      }));
      col.append(h, cards);
      return col;
    }));
  }
  function openBin() {
    binOpen = true; state = 'pick';
    mouse.fire = mouse.click = mouse.aim = false; for (const k in keys) keys[k] = false;
    $('pickTitle').textContent = '무기 통';
    $('pickNote').textContent = '연습이니까 안 산 무기도 모두 써 볼 수 있어요. 연습장을 나가면 원래 내 무기로 돌아와요.';
    $('pickGo').textContent = '이 무기로 연습하기';
    drawPick(); $('pick').hidden = false; $('pickList').scrollTop = 0;
    if (document.pointerLockElement) document.exitPointerLock();
  }
  function openPick(first) {
    binOpen = false; pickFirst = first === true; pickAt = performance.now(); hand = loadout.includes(weapon) ? loadout.indexOf(weapon) : null;
    state = 'pick';
    mouse.fire = mouse.click = mouse.aim = false;
    for (const k in keys) keys[k] = false;
    messageTimer = 0;
    $('pickTitle').textContent = duel ? `나 ${duel.me} : ${duel.foe} 상대` : `${wave}라운드 성공!`;
    $('pickNote').textContent = ALL_WEAPONS.some((w) => w.price && has(w)) ? '다음 라운드에 쓸 무기를 칸마다 하나씩 골라요. 마지막에 누른 무기를 손에 들고 시작해요.' : '다음 라운드에 쓸 무기를 골라요. 무기고의 무기 상점에서 산 무기도 여기에 나와요.';
    $('pickGo').textContent = wave + 1 >= SETTINGS.rounds ? '마지막 라운드 시작' : `${wave + 1}라운드 시작`;
    if (duel) $('pickGo').textContent = duel.net ? '준비됐어요' : '다음 판 시작';
    if (duel?.net) { $('pickTitle').textContent = `${net.n > 1 ? '우리 팀' : '나'} ${duel.me} : ${duel.foe} 상대`; $('pickNote').textContent = `기본 무기와 내가 포인트로 산 무기만 쓸 수 있어요. 모두 준비되거나 ${window.Together.RULES.pick}초가 지나면 시작해요.`; }
    if (pickFirst) {
      $('pickTitle').textContent = '무기 고르기';
      $('pickNote').textContent = '가진 무기 중에서 칸마다 하나씩 골라요. 마지막에 누른 무기를 손에 들고 시작해요.';
      if (duel?.net) $('pickNote').textContent = `기본 무기와 내가 포인트로 산 무기만 쓸 수 있어요. 모두 준비되거나 ${window.Together.RULES.pick}초가 지나면 시작해요.`;
      $('pickGo').textContent = duel?.net ? '준비됐어요' : duel ? '대전 시작' : '연습 시작';
    }
    drawPick();
    $('pick').hidden = false;
    if (document.pointerLockElement) document.exitPointerLock();
  }
  function closePick() {
    $('pick').hidden = true;
    if (binOpen) { binOpen = false; if (state === 'pick') { state = 'play'; lockMouse(); } return; }
    if (duel?.net) { state = 'play'; netSend({ t: 'ready' }); message('다른 사람을 기다리는 중…', 20); lockMouse(); return; }
    state = 'play';
    picked = true; waveTimer = 0.8;
    if (duel && !pickFirst) startRound(); else hand = null; // 첫 판은 자리를 이미 잡아 두었음
    pickFirst = false;
    lockMouse();
  }
  setInterval(() => { if (duel?.net && state === 'pick' && !binOpen) $('pickGo').textContent = `준비됐어요 (${Math.max(0, Math.ceil(window.Together.RULES.pick - (performance.now() - pickAt) / 1000))}초)`; }, 250); // 사람과 할 때는 남은 시간을 보여 줌
  const pickGo = () => { if (binOpen || performance.now() - pickAt > 350) closePick(); }; // 앞 화면을 두 번 누른 것이 이 화면까지 넘기지 않게
  $('pickGo').onclick = () => { $('pickGo').blur(); pickGo(); };
  $('quality').value = quality;
  $('quality').onchange = (e) => { setQuality(e.target.value); save('quality', quality); };
  let baseFov = 75, volume = 1;
  try {
    baseFov = clamp(Number(localStorage.getItem('junigame.fov')) || 75, 65, 100);
    volume = clamp(Number(localStorage.getItem('junigame.volume') ?? 1), 0, 1);
  } catch { /* 처음 값 */ }
  sound.volume = volume;
  $('fov').value = baseFov; $('volume').value = volume;
  $('fov').oninput = (e) => { baseFov = Number(e.target.value); save('fov', baseFov); };
  $('volume').oninput = (e) => { volume = Number(e.target.value); sound.volume = volume; save('volume', volume); };
  let aimSense = 1;
  try { aimSense = clamp(Number(localStorage.getItem('junigame.aimsens')) || 1, 0.3, 2.5); } catch { /* 처음 값 */ }
  $('aimSens').value = aimSense;
  $('aimSens').oninput = (e) => { aimSense = Number(e.target.value); save('aimsens', aimSense); };
  let rawMouse = true; try { rawMouse = localStorage.getItem('junigame.rawmouse') !== '0'; } catch { /* 처음 값 */ }
  $('rawMouse').value = rawMouse ? '1' : '0'; $('rawMouse').onchange = (e) => { rawMouse = e.target.value === '1'; save('rawmouse', e.target.value); };
  $('sens').value = sensitivity;
  $('sens').oninput = (e) => { sensitivity = Number(e.target.value); save('sens', sensitivity); };
  for (const [id, show] of [['sens', (v) => v.toFixed(2)], ['aimSens', (v) => v.toFixed(2)], ['fov', (v) => `${v}도`], ['volume', (v) => `${Math.round(v * 100)}%`]]) { // 지금 값을 숫자로도 보여 줌
    const el = $(id), put = () => { el.nextElementSibling.textContent = show(Number(el.value)); }; put(); el.addEventListener('input', put);
  }

  $('reset').onclick = () => { // 설정을 처음 값으로
    $('reset').blur(); for (const [id, v] of [['sens', 1], ['aimSens', 1], ['fov', 75], ['volume', 1]]) { $(id).value = v; $(id).dispatchEvent(new Event('input')); }
    $('quality').value = 'auto'; $('quality').dispatchEvent(new Event('change')); $('rawMouse').value = '1'; $('rawMouse').dispatchEvent(new Event('change'));
  };

  // 오늘의 임무: 날짜로 3개를 고르고, 얼마나 했는지 저장함
  let daily = { day: '', done: {} };
  function today() {
    const d = new Date(), day = `${d.getFullYear()}-${d.getMonth() + 1}-${d.getDate()}`;
    if (daily.day !== day) {
      try { const old = JSON.parse(localStorage.getItem('junigame.daily')); if (old && old.day === day && old.done) daily = old; } catch { /* 새로 시작 */ }
      if (daily.day !== day) daily = { day, done: {} };
    }
    const n = Math.floor(Date.UTC(d.getFullYear(), d.getMonth(), d.getDate()) / 864e5);
    return [0, 3, 5].map((k) => DAILY[(n + k) % DAILY.length]);
  }
  function addDaily(id, n = 1) {
    if (inLobby) return;
    const m = today().find((x) => x.id === id), before = daily.done[id] || 0;
    if (!m || before >= m.goal) return;
    daily.done[id] = Math.min(m.goal, before + n);
    save('daily', JSON.stringify(daily));
    if (daily.done[id] >= m.goal) {
      addPoints(DAILY_POINTS);
      $('levelUp').innerHTML = `오늘의 임무 성공!<small>${m.text} · 포인트 +${DAILY_POINTS}</small>`;
      levelTimer = 3;
      sound.play('done', { vol: 0.42, vary: 0 });
    }
    drawMissions();
  }
  function drawMissions() {
    const row = (m, n) => n >= m.goal ? `<div class="done">✔ ${m.text}</div>` : `<div>${m.text} <i>${n}/${m.goal}</i></div>`;
    const left = MISSIONS.filter((m) => (progress[m.id] || 0) < m.goal);
    $('missions').innerHTML = `<b>오늘의 임무 (하나에 ${DAILY_POINTS}포인트)</b>` + today().map((m) => row(m, daily.done[m.id] || 0)).join('') + (inLobby || !left.length ? '' : '<b>추가 미션</b>' + MISSIONS.map((m) => {
      const n = progress[m.id] || 0;
      return n >= m.goal ? `<div class="done">✔ ${m.text}</div>` : `<div>${m.text} <i>${n}/${m.goal}</i></div>`;
    }).join('')) + (() => { const next = (Math.floor(getLevel() / LEVEL_GIFT.every) + 1) * LEVEL_GIFT.every; return `<div class="gift">레벨 ${next} 보상 ${LEVEL_GIFT.points}포인트 <i>${next - getLevel()}레벨 남음</i></div>`; })();
    $('level').textContent = `레벨 ${getLevel()}`;
    drawBoard();
  }
  function setMission(id, value) {
    if (inLobby) return; // 사격 연습장에서는 미션이 오르지 않음
    const m = MISSIONS.find((x) => x.id === id), before = progress[id] || 0;
    if (before >= m.goal || value <= before || (id === 'wave' && waveHold)) return;
    progress[id] = Math.min(value, m.goal);
    save('missions', JSON.stringify(progress));
    const done = progress[id] >= m.goal; if (done) nextMissions();
    drawMissions();
    if (!done) return;
    const level = getLevel(), gift = levelGift();
    $('levelUp').innerHTML = `레벨 ${level}${'2459'.includes(String(level).slice(-1)) ? '가' : '이'} 됐어요!<small>미션 성공: ${m.text}${gift ? ` · 레벨 보상 +${gift}포인트` : ''}</small>`;
    levelTimer = gift ? 4 : 3;
    sound.play(gift ? 'gift' : 'level', { vol: 0.48, vary: 0 });
  }
  const addMission = (id) => setMission(id, (progress[id] || 0) + 1);

  let lastSlot = 1; // 바로 전에 들었던 칸. Q키로 다시 꺼냄
  function swapWeapon() { const now = loadout.indexOf(weapon); selectWeapon(lastSlot >= 0 && lastSlot !== now ? lastSlot : now === 0 ? 1 : 0); }
  function selectWeapon(i) {
    const w = loadout[(i + loadout.length) % loadout.length];
    if (w === weapon) return;
    lastSlot = loadout.indexOf(weapon);
    weapon = w;
    reload = quickTimer = inspect = spin = 0;
    burst = null;
    fireTimer = w.equip || 0.2;
    mouse.click = false; clickWait = quickWait = altWait = 0; cutReload = null;
    mouse.aim = !!mouse.hold && !w.alt; // 오른쪽 버튼을 누른 채로 바꾸면 이어서 조준
    stopLoading();
    if (atRange()) sound.play(w.slot === 3 ? 'swing' : 'clipout', { vol: 0.3 }); // 로비에서는 무기가 안 보이니 소리도 없음
  }

  const feel = window.createFeel(THREE, scene, camera), stats = {};
  let chain = 0, chainTime = -9, beat = 0; // 4초 안에 이어서 물리친 수
  function howName(how) { return how === 'gun' ? weapon.name : how === 'burn' ? '불' : how === 'fuel' ? '기름통' : (ALL_WEAPONS.find((w) => w.id === how) || weapon).name; }
  function countKill(e, isHead, how) {
    const gain = ENEMY_TYPES[e.type].score + (isHead ? 50 : 0), name = howName(how);
    stats.kills++; if (isHead) stats.heads++;
    chain = stats.time - chainTime < 4 ? chain + 1 : 1; chainTime = stats.time;
    stats.chain = Math.max(stats.chain, chain);
    feel.feed(name, (ward() ? { walker: '이상한 사람', runner: '달려드는 사람', boss: '괴물 의사' } : { walker: '걷는 좀비', runner: '달리는 좀비', boss: '거대 좀비' })[e.type], isHead);
    feel.banner(chain > 1 ? `${chain}연속!` : '', `${isHead ? '헤드샷 ' : ''}+${gain}`);
    if (chain > 1) sound.play('tick', { vol: 0.26, rate: 0.9 + Math.min(chain, 8) * 0.09, vary: 0, most: 2 });
    addDaily('kill'); if (isHead) addDaily('head');
    if (e.type === 'runner') addDaily('runner'); if (e.type === 'boss') addDaily('boss');
    if (chain === 3) addDaily('streak');
    const slot = how === 'gun' ? weapon.slot : (ALL_WEAPONS.find((w) => w.id === how) || {}).slot;
    if (slot === 3) addDaily('melee'); if (slot === 2) addDaily('pistol');
  }

  const corpses = []; // 쓰러진 좀비
  function clearCorpses() { for (const c of corpses) { scene.remove(c.e.group); c.e.main.dispose(); } corpses.length = 0; }
  function removeEnemy(e) { scene.remove(e.group); e.main.dispose(); enemies.splice(enemies.indexOf(e), 1); }
  function clearList(list) { for (const i of list) scene.remove(i.mesh); list.length = 0; }

  function resetGame() {
    endTry();
    sound.clear(); stopLoading(); // 장전 소리나 좀비 소리가 로비와 다음 판까지 따라오지 않게
    while (enemies.length) removeEnemy(enemies[0]);
    boss = null; slamMark.visible = dashMark.visible = false; shake = 0;
    rival = null; for (const m of mates.splice(0)) scene.remove(m.group); player.frozen = player.lifted = player.slowed = 0;
    player.car = null; city?.tidyCars(); if (shopIn) { shopIn = null; roomLight(false); }
    clearCorpses(); if (ward()) hospital.tidy(); for (const m of Object.values(maps)) toys.reset(m);
    [shots, effects, packs, bombs, jars, puddles].forEach(clearList);
    fire.clear(); haunt?.quiet();
    loadMap(inLobby ? visiting ? 'city' : 'lobby' : field);
    player.pos.set(map.start[0], 0, map.start[1]);
    Object.assign(player, { climbing: false, ladder: false, mantle: null, climbLeft: SETTINGS.climbTime, high: 0, slipped: false, eye: 1.6, slide: 0, vy: 0, onGround: true, airTime: 0, bob: 0, bobV: 0, lag: 0, yaw: 0, pitch: 0, hp: SETTINGS.playerHp });
    for (const w of ALL_WEAPONS) { ammo[w.id] = w.magazine; reserve[w.id] = w.reserve; }
    fair(!!duel?.net); weapon = loadout[duel && hand !== null ? hand : startWeapon]; hand = null; // 다음 판은 고르는 화면에서 마지막에 누른 무기를 들고 시작
    burst = null;
    clearPortals();
    clearList(rockets);
    blinded = 0;
    for (const k in timers) delete timers[k]; parryTime = rushTime = sawTime = 0; swingWait = null; shieldHp = 500;
    player.push = new V3(); player.vel = new V3(); player.jumpWait = 0; player.leapt = false;
    cutReload = null; player.spaceRest = false; clickWait = quickWait = altWait = rise = risen = sway = swayed = row = runBlend = 0;
    waveHold = false; jab = 9; turnTo = null; punch = levelTimer = quickTimer = inspect = spin = 0; toss = null; player.flinch = 0; player.downTime = 0;
    reload = fireTimer = wave = toSpawn = spawnTimer = score = pathTimer = hurt = 0;
    waveTimer = 1.5; picked = false; sideReady = false; // 다른 맵에서 찾아 둔 길을 쓰지 않게
    $('pick').hidden = true;
    binOpen = false;
    respawns.length = downed = lastDamage = 0;
    feel.clear(); chain = 0; Object.assign(stats, { shots: 0, hits: 0, kills: 0, heads: 0, chain: 0, time: 0 });
    if (inLobby && !visiting) TARGETS.forEach(spawnTarget);
  }
  function addEnemy(type, x, z, hp, extra) {
    let look;
    if (type === 'target') look = makeTarget();
    else {
      const who = 1 + Math.floor(Math.random() * 3), rig = kit.create((ward() ? 'ward' : 'zombie') + who);
      rig.group.rotation.order = 'YXZ';
      look = { rig, group: rig.group, head: new V3(x, 1.65, z), main: { emissive: { setHex: (c) => rig.glow(c ? 0x5a1410 : 0) }, dispose: () => rig.dispose() } };
      if (ward()) look.ill = who;
    }
    look.group.position.set(x, 0, z);
    scene.add(look.group);
    const seed = Math.random();
    if (look.ill) Object.assign(look, { kind: type === 'runner' ? 'dash' : seed < 0.5 ? 'stagger' : seed < 0.84 ? 'limp' : 'crawl', thrower: type === 'walker' && seed < 0.18, fun: 0, still: 0, rush: 0, plan: rand(3, 8), act: null });
    enemies.push({ ...look, type, pos: look.group.position, hp, seed, cool: 0, swing: 0, stagger: 0, hit: true, voice: rand(0, 3), flash: 0, walk: rand(0, 6), ...extra });
  }
  function spawnTarget(spot) { addEnemy('target', spot.x, spot.z, ENEMY_TYPES.target.hp, { spot, time: 0 }); }
  function updatePractice(dt) {
    for (const e of enemies) {
      if (e.freeze > 0) { if ((e.freeze -= dt) <= 0) thaw(e); }
      else e.time += dt * (e.spot.speed || 0);
      e.pos.x = e.spot.x + Math.sin(e.time) * (e.spot.move || 0);
      e.pos.z = e.spot.z;
      updateLift(e, dt);
      e.flash -= dt;
      e.main.emissive.setHex(e.flash > 0 ? 0x8a8a8a : 0);
      e.group.rotation.y = Math.PI + Math.atan2(player.pos.x - e.pos.x, player.pos.z - e.pos.z);
    }
    for (let i = respawns.length - 1; i >= 0; i--) {
      respawns[i].wait -= dt;
      if (respawns[i].wait <= 0) spawnTarget(respawns.splice(i, 1)[0].spot);
    }
  }
  function message(text, time = 2) { $('message').textContent = text; messageTimer = time; }

  const RISE = 1.3; // 땅속에서 기어 나오는 시간(초)
  // 라운드마다 오는 모습이 다름. 마릿수와 체력은 그대로. run: 달리는 적의 비율, group: 한 번에 오는 수, gap: 다음 무리까지, most: 한꺼번에 있는 수, side: one 한쪽에서만, all 네 쪽에서
  const ROUNDS = [null, { say: '하나둘씩 걸어와요', run: 0, group: 1, gap: 1.3, most: 8 }, { say: '한쪽에서 떼로 몰려와요!', run: 0.24, group: 5, gap: 5, most: 14, side: 'one' }, { say: '달리는 적이 많아요!', run: 0.5, group: 2, gap: 2, most: 8 }, { say: '사방에서 에워싸요!', run: 0.36, group: 4, gap: 4.5, most: 14, side: 'all' }];
  let pack = 0, packSide = 0, packAt = 0; // 이번 무리에서 나온 수, 나오는 쪽, 그쪽에서의 자리
  function nextSpawn(style) { // 한 마리를 내보내고 다음 것까지 기다릴 시간을 돌려줌
    if (pack === 0) { packSide = (packSide + 1 + Math.floor(Math.random() * 3)) % 4; packAt = rand(-18, 18); }
    spawnEnemy(style); if (++pack >= style.group) { pack = 0; return style.gap; } return 0.25;
  }
  const typeFor = (style) => Math.random() < (style ? style.run : 0.42) ? 'runner' : 'walker';
  function spawnEnemy(style) {
    let x, z, tries = 0; const from = !style || !style.side ? null : style.side === 'all' ? (packSide + pack) % 4 : packSide;
    if (ward()) { // 병원에서는 내가 안 보이는 방과 복도에서 일어남
      const eye = eyePos(), spot = new V3(), type = typeFor(style), wrong = () => from !== null && tries < 60 && Math.cos(Math.atan2(x - player.pos.x, z - player.pos.z) - from * Math.PI / 2) < 0.6;
      do { x = Math.floor(rand(-25, 25)) + 0.5; z = Math.floor(rand(-25, 25)) + 0.5; } while (++tries < 120 && (wrong() || blocked[cell(z) * N + cell(x)] || dist[cell(z) * N + cell(x)] < 0 || Math.hypot(x - player.pos.x, z - player.pos.z) < 10 || Math.hypot(x - player.pos.x, z - player.pos.z) > (tries < 80 ? 28 : 60) || canSee(eye, spot.set(x, 1.4, z))));
      addEnemy(type, x, z, ENEMY_TYPES[type].hp + (wave - 1) * 6, { rise: 1.5 });
      return;
    }
    do {
      const side = from !== null && tries < 20 ? from : Math.floor(Math.random() * 4), a = from !== null && style.side === 'one' && tries < 20 ? clamp(packAt + rand(-7, 7), -27, 27) : rand(-27, 27), b = side % 2 ? 28 : -28;
      [x, z] = side < 2 ? [a, b] : [b, a];
    } while (++tries < 30 && (Math.hypot(x - player.pos.x, z - player.pos.z) < 15 || blocked[cell(z) * N + cell(x)]));
    const type = typeFor(style);
    addEnemy(type, x, z, ENEMY_TYPES[type].hp + (wave - 1) * 6, { rise: RISE });
    enemies[enemies.length - 1].pos.y = -1.8;
  }

  function addEffect(geo, material, pos, life, vel) {
    const mesh = new THREE.Mesh(geo, material);
    mesh.position.copy(pos);
    scene.add(mesh);
    const e = { mesh, life, max: life, vel, size: 1 };
    effects.push(e);
    return e;
  }
  function sparks(pos, material, count, size, speed) {
    for (let i = 0; i < count; i++) {
      const e = addEffect(unitBox, material, pos, rand(0.25, 0.6), new V3(rand(-1, 1), rand(0.2, 1.4), rand(-1, 1)).multiplyScalar(speed));
      e.size = size;
      e.mesh.scale.setScalar(size);
    }
  }
  const beamMat = () => weapon.lift ? violetMat : laserMat;
  const tracerMat = new THREE.MeshBasicMaterial({ color: 0xffd27a, transparent: true, opacity: 0.75, blending: THREE.AdditiveBlending, depthWrite: false, toneMapped: false });
  function tracer(a, b, beam) {
    const full = a.distanceTo(b);
    if (!beam && full > 3) a = a.clone().lerp(b, 1.4 / full); // 총구 바로 앞은 불꽃만 보이고 줄은 조금 앞에서 시작
    const len = a.distanceTo(b);
    if (len < 0.5) return;
    const e = addEffect(unitBox, beam ? beamMat() : tracerMat, a.clone().add(b).multiplyScalar(0.5), beam ? 0.09 : 0.05);
    e.mesh.scale.set(beam ? 0.04 : 0.014, beam ? 0.04 : 0.014, len);
    e.mesh.lookAt(b);
  }

  const eyePos = () => new V3(player.pos.x, player.pos.y + player.eye, player.pos.z);
  function startReload() {
    if (!weapon.reload || reload > 0 || ammo[weapon.id] >= weapon.magazine) return;
    if (reserve[weapon.id] <= 0) { fireTimer = Math.max(fireTimer, 0.3); sound.play('dry', { vol: 0.6, most: 1 }); message('총알을 다 썼어요. 다음 라운드에 다시 채워져요', 1.2); return; }
    burst = null;
    reload = reloadTime = ammo[weapon.id] ? weapon.reload : weapon.emptyReload || weapon.reload;
    loadSound();
  }
  // 로비에서는 사격 연습장 안에서만 무기를 꺼냄
  const RANGE_LINE = -0.4; // 사격 연습장에서 무기를 드는 곳: 나무 받침대 바로 뒤까지. 돌아서 나오면 바로 손을 내림
  const atRange = () => !inLobby || (!town() && player.pos.x > 14.5 && player.pos.z < RANGE_LINE && !player.perch); // perch: 벽을 오르거나 담 위에 올라섰을 때. 땅에 내려오면 풀림
  const gripping = () => !!(player.climbing || (player.mantle && !player.mantle.step)); // 두 손으로 벽을 잡는 중. 낮은 상자에 올라설 때는 무기를 그대로 듦
  const armed = () => !gripping() && atRange();
  // ---------- 도시에서는 무기 없이 주먹만 휘두름. 맞은 사람은 깜짝 놀라 도망감 ----------
  const YELPS = ['으악!', '깜짝이야!', '왜 그래요?!', '살려 줘요!', '엄마야!', '아이고, 놀래라!'];
  let fistTime = 0, toldFist = false; // fistTime: 주먹을 내리기까지 남은 시간
  const cityFist = () => town() && fistTime > 0 && !gripping();
  function cityPunch() {
    if (player.car) { if (honkWait <= 0) { honkWait = 0.45; sound.play('honk', { vol: 0.45, vary: 0.01, most: 2 }); } return; }
    if (gripping() || player.ladder || fireTimer > 0) return;
    fireTimer = 0.35; fistTime = 1.1; toldFist = true; inspect = 0; jab = 0; jabPower = 1; jabHand = -jabHand; nudge(jabHand * 0.22);
    sound.play('swing', { vol: 0.3, rate: 0.8 });
    const look = lookDir().setY(0).normalize(), eye = eyePos(); let hit = null, near = SETTINGS.punchRange;
    for (const f of city.folks) {
      const x = f.pos.x - player.pos.x, z = f.pos.z - player.pos.z, d = Math.hypot(x, z);
      if (d < near && Math.abs(f.pos.y - player.pos.y) < 1.4 && (x * look.x + z * look.z) / (d || 1) > 0.6 && canSee(eye, new V3(f.pos.x, f.pos.y + 1.4, f.pos.z))) { near = d; hit = f; }
    }
    if (!hit) return;
    const from = heard(hit.pos), lady = hit.n % 2 === 0; city.startle(hit, player.pos); shake = Math.max(shake, 0.2);
    sound.play('punch', { vol: 0.7 }); sound.play(lady ? 'shriek4' : 'hurt', { vol: lady ? 0.16 : 0.5, rate: lady ? 1.15 : 1.12, vary: 0.08, most: 2, delay: 0.06, from });
    message(`“${any(YELPS)}”`, 1.3);
  }
  // ---------- 도시의 자동차를 빼앗아 몰기 ----------
  let honkWait = 0, lookWait = 0, leaving = false, crashWait = 0;
  const CARJACK = ['으악, 내 차!', '어어, 내 차 돌려줘요!', '깜짝이야! 내 차예요!'];
  function takeCar(c) {
    if (player.car || fading || gripping()) return;
    const { car, driver } = city.takeCar(c, cityOpen);
    Object.assign(player, { car, slide: 0, vy: 0, bob: 0, bobV: 0, speed: 0 }); player.vel.set(0, 0, 0); player.push.set(0, 0, 0); fistTime = 0; lookWait = 0; leaving = false; startSlide = false; mouse.fire = mouse.click = false;
    sound.play('cardoor', { vol: 0.55, most: 2 });
    if (driver) { const lady = driver.n % 2 === 0; sound.play(lady ? 'shriek4' : 'hurt', { vol: lady ? 0.16 : 0.5, rate: 1.12, delay: 0.1, from: heard(driver.pos) }); message(`“${any(CARJACK)}”`, 1.6); }
    if (!toldCar) { toldCar = true; setTimeout(() => player.car && message('W 앞 · S 뒤 · A D 방향 · 스페이스 멈춤 · 클릭 빵빵', 5), driver ? 1700 : 0); }
  }
  let toldCar = false;
  function leaveCar() { // 멈춘 다음 옆으로 내림
    const c = player.car, p = c.group.position, a = c.group.rotation.y, s = Math.sin(a), k = Math.cos(a);
    const at = [[-1.45, 0.1], [1.45, 0.1], [-1.45, 1.6], [1.45, 1.6], [-1.45, -1.6], [1.45, -1.6], [0, -2.85], [0, 2.85]].map(([side, back]) => [p.x + k * side + s * back, p.z - s * side + k * back]).find(([x, z]) => cityOpen(x, z, 0.42) && Math.abs(x) < city.HALF - 1 && Math.abs(z) < city.HALF - 1);
    leaving = false; if (!at) { message('내릴 자리가 없어요. 조금 움직여 보세요', 1.6); return; }
    city.leaveCar(c); player.car = null; player.pos.set(at[0], city.floorAt({ x: at[0], z: at[1] }), at[1]); player.vy = 0; player.onGround = true; player.airTime = 0; player.eye = 1.6; player.pitch = clamp(player.pitch, -0.3, 0.3); sound.play('cardoor', { vol: 0.5, rate: 0.95, most: 2 });
  }
  function driveCar(dt) {
    const c = player.car, r = city.drive(c, dt, { go: leaving ? 0 : (keys.KeyW ? 1 : 0) - (keys.KeyS ? 1 : 0), turn: (keys.KeyA ? 1 : 0) - (keys.KeyD ? 1 : 0), brake: leaving || !!keys.Space }, boxes, cityOpen);
    player.pos.copy(c.group.position); player.speed = 0; player.vy = 0; player.onGround = true; player.airTime = 0; player.eye = c.k.roof + 0.1; startSlide = false;
    player.yaw += r.turned; honkWait -= dt; crashWait -= dt;
    if ((lookWait -= dt) <= 0 && Math.abs(c.v) > 1.5) { const d = Math.atan2(Math.sin(c.group.rotation.y - player.yaw), Math.cos(c.group.rotation.y - player.yaw)), k = 1 - Math.exp(-2.6 * dt); player.yaw += d * k; player.pitch += ((thirdPerson ? -0.16 : -0.09) - player.pitch) * k; } // 마우스를 가만히 두면 앞을 봄
    if (r.crash > 1.5 && crashWait <= 0) { crashWait = 0.3; shake = Math.max(shake, Math.min(1.3, r.crash * 0.12)); sound.play('carcrash', { vol: clamp(r.crash * 0.075, 0.15, 0.8), rate: 1.15 - r.crash * 0.02, vary: 0.08, most: 2 }); }
    if (r.scared) { const f = r.scared, lady = f.n % 2 === 0; sound.play(lady ? 'shriek4' : 'hurt', { vol: lady ? 0.14 : 0.45, rate: 1.12, vary: 0.08, most: 2, from: heard(f.pos) }); if (messageTimer <= 0) message(`“${any(YELPS)}”`, 1); }
    if (leaving && c.speed < 0.6) leaveCar();
  }
  const cityOpen = (x, z, r = 0.3) => { for (const b of boxes) if (!b.cameraOnly && b.h > 0.35 && b.y0 < 1.5 && x > b.x0 - r && x < b.x1 + r && z > b.z0 - r && z < b.z1 + r) return false; return true; };
  function attack() {
    if (town()) { cityPunch(); return; }
    if (!armed()) return;
    if (reload > 0 && weapon.shell && ammo[weapon.id] > 0) reload = 0; // 샷건은 넣다가도 쏠 수 있음
    if (reload > 0 || fireTimer > 0 || burst) return;
    if (weapon.warm && spin < 1) return;
    if (weapon.fire === 'portal') { firePortal(0); return; }
    if (weapon.fire === 'rocket' && ammo[weapon.id] >= 1) { fireRocket(); return; }
    if (weapon.fire === 'flame' && ammo[weapon.id] >= 1) { fireFlame(); return; }
    if (weapon.slot === 3) punchHit(weapon.alt === 'flip' && !!mouse.hold);
    else if (!weapon.magazine || ammo[weapon.id] >= 1) {
      if (weapon.slot === 4) throwGrenade();
      else {
        if (weapon.burst) burst = { left: weapon.burst.count - 1, gap: weapon.burst.gap, wait: weapon.burst.gap };
        shoot();
      }
    }
    else if (weapon.reload) startReload();
    else if (weapon.regen) fireTimer = 0.3;
    else { fireTimer = 0.3; message(weapon.slot === 4 ? rechargeText(weapon) : '총알을 다 썼어요. 다음 라운드에 다시 채워져요', 1); }
  }
  const rechargeText = (w) => !w.recharge ? `${w.name}은 다음 라운드에 다시 채워져요` : `${w.name}은 ${Math.ceil(timers[w.id] || 0)}초 뒤에 다시 채워져요`;
  function altAttack() { // 오른쪽 클릭으로 쓰는 특별한 공격
    if (!armed() || reload > 0 || burst) return;
    if (weapon.alt === 'portal' && fireTimer <= 0) firePortal(1);
    if (weapon.alt === 'air') airBlast();
    if (weapon.alt === 'heavy' && fireTimer <= 0) punchHit(true);
    if (weapon.alt === 'parry' && !(timers.parry > 0) && !(parryTime > 0)) startParry();
    if (weapon.skill && !(timers.skill > 0) && (weapon.alt !== 'spin' || fireTimer <= 0)) useSkill();
    if (weapon.alt === 'fan' && fireTimer <= 0) {
      if (ammo[weapon.id] < 1) { startReload(); return; }
      burst = { left: ammo[weapon.id] - 1, gap: weapon.fan.gap, wait: weapon.fan.gap, spread: weapon.fan.spread };
      shoot();
    }
  }
  // 카타나: 1초 동안 날아오는 총알을 쏜 사람에게 튕겨 냄. 폭발과 불, 칼은 못 튕김
  let parryTime = 0, guardSent = false;
  const parrying = () => parryTime > 0 && weapon.alt === 'parry' && quickTimer <= 0 && player.hp > 0 && !(player.frozen > 0);
  function startParry() {
    parryTime = weapon.parry.time; timers.parry = weapon.parry.wait; inspect = 0; knife.cut = Math.max(knife.cut, 1);
    sound.play('swing', { vol: 0.35, rate: 1.35 }); sound.play('clink', { vol: 0.3, rate: 1.5, vary: 0.05 }); if (duel?.net) { netSend({ t: 'guard' }); guardSent = true; }
  }
  function clang(at, to, mine) { // 총알이 칼에 맞아 불꽃이 튀고 쏜 쪽으로 되돌아감
    sparks(at, tracerMat, 9, 0.035, 4.5); tracer(at, to); sound.play('parry', { vol: mine ? 0.75 : 0.9, vary: 0.07, most: 3, from: mine ? null : heard(at) });
    if (mine) { swings.katana.s.clash = 0; shake = Math.max(shake, 0.25); message('튕겨 냈어요!', 0.7); }
  }
  // 큰 낫은 앞으로 돌진, 전기톱은 잠깐 빨리 달리기, 도끼는 돌려 베기
  let rushTime = 0, sawTime = 0, sawBite = 0, sawVoice = null, sawEnd = 0, swingWait = null, shieldHp = 500;
  function useSkill() {
    const q = weapon.skill; timers.skill = q.wait; inspect = 0;
    if (weapon.alt === 'dash') { const s = Math.sin(player.yaw), c = Math.cos(player.yaw); player.push.set(-s * q.speed, 0, -c * q.speed); player.slide = 0; sound.play('whoosh', { vol: 0.8, rate: 1.15 }); }
    else if (weapon.alt === 'rev') { rushTime = q.time; sawSound(0.5); sound.play('whoosh', { vol: 0.4, rate: 0.9 }); }
    else punchHit(true);
  }
  function sawSound(time = 0.16) { // 누르고 있는 동안 이어지는 톱 소리
    sawVoice ??= sound.play('sawrun', { vol: 0.5, loop: true, vary: 0 }); clearTimeout(sawEnd);
    sawEnd = setTimeout(() => { if (sawVoice) sawVoice.stop(0.18); sawVoice = null; }, time * 1000 + 60);
  }
  const sawing = () => sawTime > 0 || rushTime > 0 && weapon.saw > 0;
  const spinChain = (g, on) => { const c = g.userData.chains, k = on && (performance.now() / 22 | 0) % 2 === 1; if (c) { c[0].visible = !k; c[1].visible = k; } };
  // 방패: 들고 있는 동안 앞쪽에서 오는 총알을 대신 맞음
  const shielding = () => !!weapon.shield && shieldHp > 0 && armed() && quickTimer <= 0 && player.hp > 0 && !(player.frozen > 0);
  const faces = (pos, yaw, from) => { const x = from.x - pos.x, z = from.z - pos.z; return (-Math.sin(yaw) * x - Math.cos(yaw) * z) / (Math.hypot(x, z) || 1) > 0.5; };
  function dent(at, mine, broke) { // 방패에 맞아 불꽃이 튐
    sparks(at, tracerMat, 6, 0.03, 3.5); sound.play('shieldhit', { vol: mine ? 0.6 : 0.8, vary: 0.1, most: 3, from: mine ? null : heard(at) });
    if (broke) { sound.play('shieldbreak', { vol: 0.9, from: mine ? null : heard(at) }); if (mine) message('방패가 부서졌어요! 다음 라운드에 새것이 돼요', 2); }
    if (mine) { swings.shield.s.clash = 0; shake = Math.max(shake, broke ? 0.6 : 0.16); }
  }
  function blockShot(amount, from) { shieldHp = Math.max(0, shieldHp - amount); dent(bladeSpot(player.pos, Math.atan2(player.pos.x - from.x, player.pos.z - from.z), player.eye - 0.3), true, shieldHp <= 0); }
  const bladeSpot = (pos, yaw, high = 1.35) => new V3(pos.x - Math.sin(yaw) * 0.55, pos.y + high, pos.z - Math.cos(yaw) * 0.55);
  const lookDir = () => new V3(0, 0, -1).applyQuaternion(camera.quaternion);
  let seen1 = true; // 손에 든 무기가 눈앞에 보이는 중인지
  const gunTip = () => (seen1 ? viewWeapons : bodyWeapons)[weapon.look].userData.muzzle.getWorldPosition(new V3());
  // 앞쪽 부채꼴 안에 있고 벽에 가리지 않은 적들
  function inFront(range, angle) {
    const eye = eyePos(), look = lookDir();
    return enemies.filter((e) => {
      const c = new V3(e.pos.x, e.pos.y + clamp(eye.y - e.pos.y, 0.3, 1.6), e.pos.z), to = c.clone().sub(eye), d = to.length();
      return d < range && Math.acos(clamp(to.normalize().dot(look), -1, 1)) < angle + Math.atan(0.35 * (e.size || 1) / d) && canSee(eye, c);
    });
  }
  const flameCore = new THREE.MeshBasicMaterial({ color: 0xffd257, transparent: true, opacity: 0.55, depthWrite: false, toneMapped: false });
  // 진짜 같은 불 (fire.js). jetTime 동안 총구에서 계속 뿜어져 나옴
  const fire = window.createFireKit(THREE), firePos = new V3(), BURN_SPOTS = ['Spine1', 'Spine2', 'Head', 'L_Forearm', 'R_Forearm', 'L_Thigh', 'R_Calf'];
  scene.add(fire.group);
  toys = window.createToys(THREE, { fire, sound, heard, canSee, player });
  const toyAct = { quiet: () => messageTimer <= 0, hint: (t) => message(t, 3), burst: (p) => { // 기름통이 터짐: 적도 나도 다침
    explode(p, 75, 4.5, 'fuel'); const c = new V3(player.pos.x, player.pos.y + 1.1, player.pos.z), d = c.distanceTo(p); if (d < 4.2 && canSee(p, c)) hurtPlayer(Math.round(36 * (1 - d / 4.2 * 0.7)), p);
  } };
  let jetTime = 0;
  function burnBody(e, dt, power) { // 몸 곳곳에서 타오르는 불
    e.group.updateMatrixWorld();
    if (!e.rig) { fire.burn(firePos.set(e.pos.x, e.pos.y + 1.1, e.pos.z), dt, 26 * power, 0.6); return; }
    for (const n of BURN_SPOTS) fire.burn(e.group.localToWorld(firePos.copy(e.rig.pos(n))), dt, (n.startsWith('Spine') ? 20 : 11) * power, n.startsWith('Spine') ? 0.62 : 0.4);
    fire.shine(e.group.localToWorld(firePos.copy(e.rig.pos('Spine2'))), 13 * power);
    e.char = Math.min(1, (e.char || 0) + dt * 0.5); // 점점 까맣게 그을림
    for (const m of e.rig.materials) m.color.copy(m.userData.clean ??= m.color.clone()).multiplyScalar(1 - 0.6 * e.char);
  }
  function updateFire(dt) {
    const shown = weapon.fire === 'flame' && armed() && state === 'play' && quickTimer <= 0;
    if (shown) {
      const tip = gunTip();
      if ((jetTime -= dt) > 0) {
        const eye = eyePos(), look = lookDir(), far = rayWorld(eye, look), goal = eye.clone().addScaledVector(look, Math.min(far, weapon.range)), dir = goal.clone().sub(tip), stop = dir.length();
        dir.normalize();
        const hit = far < weapon.range;
        fire.jet(tip, dir, weapon.range, hit ? stop : Infinity, dt, firePos.set(player.dir.x, 0, player.dir.z).multiplyScalar(player.speed * 0.6));
        if (hit && Math.random() < dt * 9) fire.pool(goal.addScaledVector(look, -0.12).add(new V3(rand(-0.4, 0.4), 0, rand(-0.4, 0.4))).setY(Math.max(0.12, goal.y)), 2.2);
        fire.shine(tip.clone().addScaledVector(dir, Math.min(stop, weapon.range) * 0.5).add(new V3(0, 0.3, 0)), 34);
      } else fire.pilot(tip);
    } else jetTime = 0;
    for (const e of enemies) if (e.fire > 0) { e.fire -= dt; burnBody(e, dt, Math.min(1, e.fire * 2)); }
    for (const c of corpses) if (c.e.fire > 0) { c.e.fire -= dt; burnBody(c.e, dt, Math.min(0.8, c.e.fire * 0.7)); }
    fire.update(dt, performance.now() / 1000, 0.45 + 0.55 * LEVELS[level].grass);
  }
  function fireFlame() {
    inspect = 0;
    if (!inLobby) ammo[weapon.id]--;
    fireTimer = weapon.delay + Math.max(fireTimer, -0.017);
    regenWait = 1;
    recoil = 0.25;
    jetTime = 0.2;
    flameSound(); toys.heat(map, eyePos(), lookDir(), weapon.range);
    for (const e of inFront(weapon.range, 0.14)) {
      e.burn = { rate: weapon.burn / weapon.burnTime, time: weapon.burnTime, tick: 0.5 }; e.fire = weapon.burnTime;
      damageEnemy(e, weapon.damage, false, new V3(e.pos.x, e.pos.y + 1.1, e.pos.z), 'gun');
    }
  }
  function airBlast() { // 적을 밀어내고 나는 반대쪽으로 밀려남
    if (timers.air > 0) return;
    timers.air = weapon.airDelay;
    const look = lookDir();
    fire.wind(gunTip(), look, 26);
    sound.play('whoosh', { vol: 0.9, rate: 1.3 });
    for (const e of inFront(weapon.range, 0.6)) if (e.rig) {
      e.shove = e.pos.clone().sub(player.pos).setY(0).normalize().multiplyScalar(e === boss ? 4 : 16);
      if (e.net) { sendFx(e, 'push', { x: r2(e.shove.x), z: r2(e.shove.z) }); continue; }
      if (e !== boss) { e.stagger = 1; e.swing = 0; e.cool = 0.8; }
    }
    player.push.set(-look.x * 9, 0, -look.z * 9);
    if (look.y < -0.2) { player.vy = -look.y * 9.5; player.onGround = false; }
  }
  function updateBurn(dt) {
    for (const e of [...enemies]) {
      if (!e.burn) continue;
      e.burn.time -= dt; e.burn.tick -= dt;
      if (e.burn.tick <= 0.001) {
        e.burn.tick += 0.5;
        const at = new V3(e.pos.x + rand(-0.2, 0.2), e.pos.y + rand(0.6, 1.5), e.pos.z + rand(-0.2, 0.2));
        const rate = e.burn.rate;
        if (e.burn.time <= 0.01) e.burn = null;
        damageEnemy(e, rate * 0.5, false, at, 'burn');
      }
    }
  }
  // 중력총: 공중에 떠 있으면 true
  function updateLift(e, dt) {
    e.liftWait = Math.max(0, (e.liftWait || 0) - dt);
    if (e.lift > 0) {
      e.lift -= dt;
      const up = (e === boss ? 0.35 : 1) * Math.min(1.2, Math.max(0, ceilingAt({ x: e.pos.x, z: e.pos.z }, 0.3) - 2));
      e.pos.y += (up + Math.sin(performance.now() / 300 + e.seed * 6) * 0.06 - e.pos.y) * (1 - Math.exp(-6 * dt));
      e.liftVel = 0;
      return true;
    }
    if (e.pos.y > 0) { e.liftVel = (e.liftVel || 0) + SETTINGS.gravity * dt; e.pos.y = Math.max(0, e.pos.y - e.liftVel * dt); return e.pos.y > 0; }
    return false;
  }

  // 순간이동총: 벽, 바닥, 천장에 문을 열고 다른 문으로 나옴
  const portalRing = new THREE.TorusGeometry(0.72, 0.06, 10, 40), portalDisc = new THREE.CircleGeometry(0.7, 36);
  const portalFill = portalMats.map((m) => new THREE.MeshBasicMaterial({ color: m.color, transparent: true, opacity: 0.12, side: THREE.DoubleSide, depthWrite: false }));
  function clearPortals() {
    for (let i = 0; i < 2; i++) { if (portals[i]) scene.remove(portals[i].mesh); portals[i] = null; }
    clearList(orbs);
  }
  function surfaceNormal(p) {
    if (p.y < 0.01) return new V3(0, 1, 0);
    let near = 0.02, n = null; struck = null;
    for (const b of boxes) {
      if (p.x < b.x0 - 0.02 || p.x > b.x1 + 0.02 || p.z < b.z0 - 0.02 || p.z > b.z1 + 0.02 || p.y < b.y0 - 0.02 || p.y > b.h + 0.02) continue;
      for (const [d, x, y, z] of [[p.x - b.x0, -1, 0, 0], [b.x1 - p.x, 1, 0, 0], [p.z - b.z0, 0, 0, -1], [b.z1 - p.z, 0, 0, 1], [p.y - b.y0, 0, -1, 0], [b.h - p.y, 0, 1, 0]])
        if (Math.abs(d) < near) { near = Math.abs(d); n = new V3(x, y, z); struck = b; }
    }
    return n;
  }
  // 문에서 나왔을 때 설 자리. 벽 속, 맵 밖, 지붕 위처럼 가면 안 되는 곳이면 null
  function portalExit(point, n) {
    const out = point.clone().addScaledVector(n, n.y ? 0 : 0.55);
    out.y = n.y > 0 ? point.y + 0.02 : n.y < 0 ? point.y - 1.75 : Math.max(0, point.y - 1);
    if (out.y < 0) out.y = 0;
    const want = out.clone();
    pushOut(out, 0.42); pushOut(out, 0.42);
    const again = out.clone();
    pushOut(again, 0.41);
    if (again.distanceTo(out) > 0.02 || out.distanceTo(want) > 0.6) return null;
    if (Math.max(Math.abs(out.x), Math.abs(out.z)) > HALF - 0.4 || groundAt(out) > 1.5 || out.y > 2.6) return null;
    if (!canSee(point.clone().addScaledVector(n, 0.08), new V3(out.x, out.y + 1, out.z))) return null;
    updatePaths(blocked, dist);
    const cx = cell(out.x), cz = cell(out.z);
    for (let z = Math.max(0, cz - 1); z <= Math.min(N - 1, cz + 1); z++) for (let x = Math.max(0, cx - 1); x <= Math.min(N - 1, cx + 1); x++) if (dist[z * N + x] >= 0) return out;
    return null;
  }
  function firePortal(i) {
    inspect = 0;
    fireTimer = weapon.delay;
    recoil = 0.6;
    tone(i ? 520 : 640, i ? 980 : 1180, 0.16, 0.08, 'sine');
    const dir = lookDir(), eye = eyePos();
    const from = camera.position.clone().addScaledVector(dir, Math.max(0, eye.clone().sub(camera.position).dot(dir)));
    const line = from.clone().addScaledVector(dir, Math.min(rayWorld(from, dir), 90)).sub(eye).normalize();
    const t = rayWorld(eye, line), start = gunTip();
    const to = eye.clone().addScaledVector(line, Math.min(t, 60)), n = t < 60 ? surfaceNormal(to) : null;
    const mesh = new THREE.Mesh(ballGeo, portalMats[i]);
    mesh.scale.setScalar(0.18); mesh.position.copy(start);
    scene.add(mesh);
    const time = Math.max(0.03, start.distanceTo(to) / 45);
    orbs.push({ mesh, i, start, to, n, exit: n && portalExit(to, n), time, life: time + 1 });
  }
  function openPortal(o) {
    const { i, to, n, exit } = o;
    if (!exit) { message('여기에는 문을 열 수 없어요', 1); tone(200, 120, 0.15, 0.08); return; }
    if (portals[i]) scene.remove(portals[i].mesh);
    const mesh = new THREE.Group();
    mesh.add(new THREE.Mesh(portalRing, portalMats[i]), new THREE.Mesh(portalDisc, portalFill[i]));
    mesh.position.copy(to).addScaledVector(n, 0.03);
    mesh.lookAt(mesh.position.clone().add(n));
    if (!n.y) mesh.scale.y = 1.3;
    scene.add(mesh);
    portals[i] = { mesh, pos: to.clone(), n, exit, hold: false };
    const [a, b] = portals;
    if (a && b) a.wait = b.wait = 0.15 + a.pos.distanceTo(b.pos) / 25; // 멀수록 늦게 열림
    tone(300, 900, 0.25, 0.08, 'triangle');
  }
  function updatePortals(dt) {
    updateList(orbs, dt, (o) => {
      const k = 1 - Math.max(0, o.life - 1) / o.time;
      o.mesh.position.lerpVectors(o.start, o.to, k);
      if (k >= 1) openPortal(o);
      return k >= 1;
    });
    const [a, b] = portals;
    for (const p of portals) if (p) { p.mesh.children[0].rotation.z += dt * 2; p.mesh.children[1].visible = !!(a && b); p.mesh.children[1].scale.setScalar(a && b ? clamp(1 - p.wait, 0.2, 1) : 1); }
    if (!a || !b) return;
    a.wait -= dt; b.wait -= dt;
    for (const [p, q] of [[a, b], [b, a]]) {
      const y = clamp(p.pos.y, player.pos.y, player.pos.y + 1.6);
      const near = Math.hypot(p.pos.x - player.pos.x, p.pos.y - y, p.pos.z - player.pos.z) < 0.75;
      if (!near) p.hold = false;
      else if (!p.hold && p.wait <= 0) {
        player.pos.copy(q.exit);
        player.vy = 0; player.slide = 0; player.climbing = false; player.mantle = null; player.push.set(0, 0, 0);
        if (!q.n.y) player.yaw = Math.atan2(-q.n.x, -q.n.z);
        p.hold = q.hold = true; // 나온 문에서 벗어나야 다시 들어갈 수 있음
        tone(900, 300, 0.3, 0.12, 'sine');
        break;
      }
    }
  }
  // F와 G: 무기를 바꾸지 않고 바로 주먹이나 수류탄 쓰기
  function quickAttack(w) {
    if (town()) { if (w.slot === 3) cityPunch(); return; }
    if (!armed() || (duel && (duel.phase !== 'fight' || player.hp <= 0 || player.frozen > 0))) return;
    if (fireTimer > 0) { quickNext = w; quickWait = 0.3; return; } // 쏘는 중에 눌러도 곧바로 이어서 나감
    if (w.slot === 4 && ammo[w.id] <= 0) { message(rechargeText(w), 1); return; }
    burst = null;
    quick = w;
    quickTimer = w.slot === 4 && !w.impact ? 0.66 : w.quick || 0.35;
    if (w.slot === 3) punchHit(); else throwGrenade();
  }
  function punchHit(heavy) { // 주먹과 칼. heavy: 칼의 센 공격
    const w = loadout[2];
    inspect = 0;
    if (w.saw) { const quickly = weapon !== w; fireTimer = quickly ? 0.5 : w.delay + Math.max(fireTimer, -0.017); sawTime = quickly ? 0.45 : 0.17; sawSound(sawTime); strike(w, false, quickly ? w.saw : w.damage); return; }
    fireTimer = heavy ? w.heavy.delay : w.delay;
    jab = 0; jabPower = heavy ? 1.4 : 1; if (w.id === 'fist') { jabHand = -jabHand; nudge(jabHand * 0.22); } else nudge(heavy ? -0.5 : -0.25); // 주먹은 왼손과 오른손을 번갈아
    parryTime = 0; knife.cut = 0; knife.heavy = !!heavy; if (net) net.cuts = (net.cuts || 0) + 1;
    sound.play('swing', { vol: w.id === 'fist' ? 0.3 : 0.5, rate: w.id === 'fist' ? 0.8 : w.windup ? 0.72 : w.parry ? 0.85 : 1.1, delay: w.windup ? w.windup * 0.6 : 0 });
    if (w.windup) swingWait = { w, heavy, t: w.windup }; else strike(w, heavy); // 무거운 것은 휘둘러 닿을 때 맞음
  }
  function strike(w, heavy, amount = w.damage) {
    const range = heavy ? w.heavy.range : w.range || SETTINGS.punchRange, cone = (heavy ? w.heavy.cone : w.cone) ?? 0.6, many = heavy || w.parry || w.sweep;
    const eye = eyePos(), look = lookDir(), found = [];
    for (const e of enemies) {
      const c = new V3(e.pos.x, clamp(eye.y, e.pos.y + 0.3, e.pos.y + 1.9), e.pos.z), to = c.clone().sub(eye), d = to.length();
      if (d < range + (e === boss ? 0.45 * e.size : 0) && to.normalize().dot(look) > cone && canSee(eye, c)) found.push({ e, c, d });
    }
    found.sort((p, q) => p.d - q.d);
    if (!found.length) return;
    if (!w.saw || sawBite <= 0) sound.play(w.id === 'fist' ? 'punch' : w.id === 'bat' ? 'batcrack' : w.id === 'shield' ? 'shieldhit' : 'stab', { vol: w.saw ? 0.5 : 0.85, vary: 0.06 }); if (w.saw && sawBite <= 0) sawBite = 0.22; if (w.id === 'axe') sound.play('thump', { vol: 0.5, rate: 1.15, most: 3 }); shake = Math.max(shake, w.saw ? 0.1 : heavy || w.id === 'axe' ? 0.4 : 0.22); // 닿았을 때만 손에 턱 걸리는 느낌
    if (found[0].e === boss) sound.play('thump', { vol: heavy ? 0.75 : 0.55, rate: w.id === 'fist' ? 1 : 1.2, vary: 0.08, most: 3 }); // 큰 몸은 묵직하게
    for (const { e, c } of many ? found : found.slice(0, 1)) { // 센 공격과 카타나, 큰 낫은 닿는 적을 모두 벰
      if (e.net && w.id === 'fist') { const d = e.pos.clone().sub(player.pos).setY(0).normalize(); sendFx(e, 'push', { x: r2(d.x * 3.4), z: r2(d.z * 3.4) }); }
      else if (w.id === 'fist') { // 주먹에 맞으면 뒤로 밀려남
        e.pos.addScaledVector(e.pos.clone().sub(player.pos).setY(0).normalize(), e === boss ? 0.12 : 0.8); // 큰 보스는 조금만 밀림
        pushOut(e.pos, 0.5);
      }
      if (w.push && e.rig) { // 방망이와 방패에 맞으면 뒤로 날아감
        e.shove = e.pos.clone().sub(player.pos).setY(0).normalize().multiplyScalar(e === boss ? 3 : w.push);
        if (e.net) sendFx(e, 'push', { x: r2(e.shove.x), z: r2(e.shove.z) }); else if (e !== boss) { e.stagger = 1; e.swing = 0; e.cool = Math.max(e.cool || 0, 0.7); }
      }
      // 적과 내가 같은 쪽을 보고 있으면 등 뒤 공격
      const r = e.group.rotation.y, back = heavy && w.heavy.back && e.rig && Math.cos(r - player.yaw) > 0.5;
      if (back) { if (w.alt !== 'flip') message('등 뒤 공격!', 0.8); tone(1300, 1900, 0.12, 0.1); }
      damageEnemy(e, heavy ? back ? w.heavy.back : w.heavy.damage : amount, false, c, w.id);
    }
  }
  const throwMeshes = { grenade: () => makeBomb(true), flashbang: () => makeFlashbang(true), freeze: () => { const m = new THREE.Mesh(ballGeo, iceMat); m.scale.setScalar(0.18); return m; } };
  function throwGrenade() { // 4번 칸의 던지는 무기와 얼음총
    const w = loadout[3];
    if (!inLobby) ammo[w.id]--; // 사격 연습장에서는 줄지 않음
    inspect = 0;
    fireTimer = w.delay;
    if (!w.impact) { toss = { t: 0, w, gone: false }; sound.play('clipout', { vol: 0.5, rate: 1.3 }); return; } // 핀을 뽑고 팔을 젖혔다가 던짐. 손에서 떠나는 것은 releaseGrenade
    jab = 9; punch = 0; recoil = 1;
    releaseGrenade(w);
  }
  // 수류탄을 들고 오른쪽 버튼을 누르고 있으면 날아갈 길과 멈추는 곳을 미리 보여 줌. 진짜로 던졌을 때와 같은 계산(moveBomb)을 씀
  const PATH = 44, pathDots = new THREE.InstancedMesh(new THREE.SphereGeometry(0.035, 8, 6), new THREE.MeshBasicMaterial({ color: 0xffe08a, transparent: true, opacity: 0.85, depthWrite: false, toneMapped: false }), PATH);
  const pathEnd = new THREE.Mesh(new THREE.RingGeometry(0.2, 0.28, 32).rotateX(-Math.PI / 2), new THREE.MeshBasicMaterial({ color: 0xff7a4d, transparent: true, opacity: 0.8, depthWrite: false, depthTest: false, toneMapped: false, side: THREE.DoubleSide }));
  const pathM = new THREE.Matrix4(), pathNone = new THREE.Matrix4().makeScale(0, 0, 0), pathBomb = { mesh: { position: new V3(), rotation: { x: 0 } }, vel: new V3() };
  pathDots.frustumCulled = pathEnd.frustumCulled = false; pathEnd.scale.setScalar(0); for (let i = 0; i < PATH; i++) pathDots.setMatrixAt(i, pathNone);
  scene.add(pathDots, pathEnd);
  let pathShown = false;
  const throwVel = (w) => { const v = lookDir().multiplyScalar(w.throwSpeed || 16); v.y += w.impact ? 1.5 : 4; return v; };
  function drawPath() {
    const w = loadout[3], on = state === 'play' && weapon === w && mouse.aim && armed() && ammo[w.id] >= 1 && !(toss && !toss.gone);
    if (!on) { if (pathShown) { pathShown = false; pathEnd.scale.setScalar(0); for (let i = 0; i < PATH; i++) pathDots.setMatrixAt(i, pathNone); pathDots.instanceMatrix.needsUpdate = true; } return; }
    pathShown = true;
    const b = pathBomb, p = b.mesh.position.copy(eyePos()), step = 1 / 60, life = w.impact ? 6 : w.fuse; b.vel.copy(throwVel(w)); b.w = w; b.rest = false;
    let n = 0, gone = 0, next = 2.2; const old = new V3().copy(p);
    for (let t = 0; t < life; t += step) {
      old.copy(p);
      if (w.impact) { const v = b.vel.clone(), go = v.length() * step, hit = rayWorld(p, v.normalize()); if (hit <= go + 0.1) { p.addScaledVector(v, Math.max(0, hit - 0.1)); break; } }
      moveBomb(b, step); gone += p.distanceTo(old);
      if (gone > next && n < PATH) { next += 0.45; const k = clamp(p.distanceTo(camera.position) * 0.11, 0.3, 1.8); // 멀어도 작아 보이지 않게
        pathDots.setMatrixAt(n, pathM.makeScale(k, k, k).setPosition(p)); n++; }
      if (b.rest || (!w.impact && b.vel.lengthSq() < 0.05 && p.y < 0.2)) break;
    }
    for (let i = n; i < PATH; i++) pathDots.setMatrixAt(i, pathNone);
    pathDots.instanceMatrix.needsUpdate = true;
    pathEnd.position.copy(p); pathEnd.position.y = Math.max(0.03, p.y - (b.rest ? 0.02 : 0.09)); pathEnd.scale.setScalar(1 + Math.min(1.2, p.distanceTo(player.pos) * 0.05));
  }
  const TOSS = { go: 0.3, end: 1 }; // characters.js의 던지기와 같은 시간(초)
  let toss = null;
  function updateToss(dt) {
    if (!toss) return;
    toss.t += toss.gone ? dt : dt * 1.7; // 던지기까지는 빠르게(0.18초), 던진 다음은 그대로
    if (!toss.gone && toss.t >= TOSS.go) { toss.gone = true; if (player.hp > 0) releaseGrenade(toss.w); }
    if (toss.t >= TOSS.end) toss = null;
  }
  function releaseGrenade(w) {
    const mesh = throwMeshes[w.look]();
    if (w.impact) mesh.scale.setScalar(0.28);
    else if (w.id === 'grenade') mesh.scale.multiplyScalar(1.7); // 바닥에 가만히 있어도 눈에 띄게
    mesh.position.copy(eyePos());
    scene.add(mesh);
    const vel = throwVel(w); nudge(0.45); player.bobV -= 0.5;
    bombs.push({ mesh, vel, w, life: w.impact ? 6 : w.fuse, n: duel?.net ? shotId() : 0 });
    if (duel?.net) netSend({ t: 'throw', k: w.id, n: bombs.at(-1).n, p: trio(mesh.position), v: trio(vel) });
    if (w.impact) tone(900, 300, 0.25, 0.1, 'sine'); else sound.play('swing', { vol: 0.4, rate: 0.75 });
  }
  function burstBomb(b) {
    const p = b.mesh.position, w = b.w;
    if (b.net) return; // 다른 사람이 던진 것은 그 사람이 터뜨림
    if (duel?.net) netSend({ t: 'boom', k: w.id, n: b.n, p: trio(p) });
    if (w.id === 'flashbang') flashBurst(p, w);
    else if (w.id === 'freeze') freezeBurst(p, w);
    else explode(p, w.damage, SETTINGS.grenadeRadius, w.id, null, b.foe);
  }
  // 섬광탄: 보이는 곳에 있으면 눈이 부심. 등지고 있으면 4분의 1만
  function flashBurst(p, w, by) { // by: 다른 사람이 던졌으면 foe나 mate
    addEffect(blastGeo, whiteBlast, p, 0.25).grow = 2.5;
    const from = heard(p);
    sound.play('flashbang', { vol: 1, from });
    if (from.far < 14) tone(3900, 3850, 2.2, 0.05, 'sine'); // 귀가 삐 울리는 소리
    if (!by) for (const e of [...enemies]) {
      const c = new V3(e.pos.x, e.pos.y + 1.6, e.pos.z), d = c.distanceTo(p);
      if (d > w.reach || !canSee(p, c)) continue;
      const facing = -Math.sin(e.group.rotation.y) * (p.x - e.pos.x) - Math.cos(e.group.rotation.y) * (p.z - e.pos.z) > 0;
      e.blind = Math.max(e.blind || 0, w.blind * (facing ? 1 : 0.25)); e.swing = 0; e.wander = rand(0, 6.28);
      if (e === boss) { bossDo('stun', e.blind * 0.5); e.blind = 0; }
      if (d < 1) damageEnemy(e, w.damage, false, c, w.id);
    }
    const eye = eyePos();
    if (by !== 'mate' && eye.distanceTo(p) < w.reach && canSee(p, eye)) blinded = Math.max(blinded, w.blind * (p.clone().sub(eye).normalize().dot(lookDir()) > 0.4 ? 1 : 0.25));
  }
  // 얼음총: 터진 곳 둘레의 적을 얼림. 맞으면 녹고, 녹은 뒤에는 잠시 느려짐
  function freezeBurst(p, w, show) { // show: 다른 사람이 쏜 것이라 모습만
    addEffect(blastGeo, iceMat, p, 0.35).grow = w.radius;
    sparks(p, iceMat, 18, 0.12, 5);
    tone(1800, 500, 0.4, 0.1, 'triangle'); bang(0.2, 0.2);
    if (show) return;
    for (const e of enemies) {
      const c = new V3(e.pos.x, e.pos.y + clamp(p.y - e.pos.y, 0.2, 1.6), e.pos.z);
      if (c.distanceTo(p) > w.radius || !(c.distanceTo(p) < 0.6 || canSee(p, c))) continue;
      if (e.net) { sendFx(e, 'freeze', { time: w.freeze }); hitMark = 0.15; continue; }
      const cold = e === boss ? 0.3 : 1; // 보스는 금방 얼음을 깨고 나옴
      if (e === boss && e.act !== 'rise' && e.act !== 'sink') bossDo('walk');
      e.freeze = w.freeze * cold; e.slow = w.freeze * cold + w.slow; e.swing = 0; e.burn = null; e.fire = 0;
      if (!e.ice) {
        e.ice = new THREE.Mesh(iceGeo, iceMat);
        e.ice.position.y = 0.95;
        e.group.add(e.ice);
      }
    }
  }
  function thaw(e) {
    e.freeze = 0;
    e.slow = Math.min(e.slow || 0, 2);
    if (e.ice) { e.group.remove(e.ice); e.ice = null; }
    sparks(new V3(e.pos.x, e.pos.y + 1.1, e.pos.z), iceMat, 10, 0.12, 3);
    tone(1400, 2400, 0.12, 0.06, 'triangle');
  }
  // RPG-7: 곧게 날아가다 닿으면 터짐
  const rockets = [];
  function fireRocket() {
    inspect = 0;
    ammo[weapon.id]--;
    fireTimer = weapon.delay;
    recoil = 2; flashTimer = 0.04; flare(gunTip(), 1.6);
    sound.play('shotgun', { vol: 0.5, rate: 0.7 }); sound.play('whoosh', { vol: 1, rate: 0.95 });
    const dir = lookDir(), eye = eyePos();
    const from = camera.position.clone().addScaledVector(dir, Math.max(0, eye.clone().sub(camera.position).dot(dir)));
    const line = from.addScaledVector(dir, Math.min(rayAll(from, dir).t, 120)).sub(eye).normalize();
    const mesh = new THREE.Group();
    mesh.add(arsenal.rocket()); part(mesh, flameCore, 0.05, 0.05, 0.16, 0, 0, 0.24, false);
    mesh.position.copy(eye).addScaledVector(line, 0.3);
    mesh.lookAt(mesh.position.clone().sub(line));
    scene.add(mesh);
    rockets.push({ mesh, dir: line, w: weapon, life: 4, n: duel?.net ? shotId() : 0 });
    if (duel?.net) netSend({ t: 'throw', k: weapon.id, n: rockets.at(-1).n, p: trio(mesh.position), v: [r3(line.x), r3(line.y), r3(line.z)] });
    if (ammo[weapon.id] <= 0) startReload();
  }
  function moveRocket(r, dt) {
    const p = r.mesh.position, go = r.w.speed * dt, hit = rayAll(p, r.dir);
    if (hit.t > go) {
      p.addScaledVector(r.dir, go);
      addEffect(ballGeo, smokeMat, p, 0.5, new V3(0, 0.4, 0)).puff = 0.35;
      return false;
    }
    p.addScaledVector(r.dir, Math.max(0, hit.t - 0.05));
    if (r.net) return true;
    if (duel?.net) netSend({ t: 'boom', k: r.w.id, n: r.n, p: trio(p) });
    if (hit.enemy) damageEnemy(hit.enemy, r.w.damage, false, p.clone(), r.w.id);
    explode(p, r.w.splash, r.w.radius, r.w.id, hit.enemy);
    // 가까이서 터지면 나도 밀려남 (로켓 점프). 피해는 없음
    const me = new V3(player.pos.x, player.pos.y + 0.9, player.pos.z), away = me.clone().sub(p), d = away.length();
    if (d < r.w.radius && canSee(p.clone().addScaledVector(r.dir, -0.1), me)) {
      away.normalize();
      const k = 1 - d / r.w.radius * 0.5;
      player.push.set(away.x * 12 * k, 0, away.z * 12 * k);
      if (away.y > 0.1) { player.vy = Math.max(player.vy, 0) + away.y * 11 * k; player.onGround = false; }
    }
    return true;
  }
  const iceGeo = new THREE.BoxGeometry(0.95, 1.95, 0.95);
  const whiteBlast = new THREE.MeshBasicMaterial({ color: 0xffffff, transparent: true, opacity: 0.8, depthWrite: false });
  const smokeMat = new THREE.MeshBasicMaterial({ color: 0xb8bec6, transparent: true, opacity: 0.35, depthWrite: false });
  const blastGeo = new THREE.SphereGeometry(1, 20, 14);
  function explode(p, damage, r, id, skip, foe) {
    const center = p.clone();
    center.y = Math.max(0.3, center.y);
    if (ward()) hospital.blastSeats(center, r); toys.blast(map, center, r);
    fire.blast(center, r); // 불덩이, 검은 연기, 불티, 흙먼지
    { const fall = rayWorld(center, new V3(0, -1, 0)); if (fall < 1.5) feel.burn(center.x, center.y - fall, center.z, r * 0.85); }
    for (let i = 0; i < 5; i++) fire.hit(center, null, i % 2 ? 'd' : 's', 2.2); // 튀는 파편
    shake = Math.max(shake, 1.1 * clamp(1 - center.distanceTo(camera.position) / 22, 0, 1));
    sound.play('boom', { vol: 1.9, most: 3, from: heard(center), echo: 0.7 });
    if (foe === 'show') return; // 다른 사람이 터뜨린 것: 다치는 것은 그 사람의 컴퓨터가 알려 줌
    if (foe) { // 대전 상대가 던진 것은 나만 다침
      const c = new V3(player.pos.x, player.pos.y + 1.1, player.pos.z), d = c.distanceTo(center);
      if (d < r && canSee(center, c)) hurtPlayer(Math.round(damage * (1 - d / r * 0.6)), center);
      return;
    }
    for (const e of [...enemies]) {
      const c = new V3(e.pos.x, e.pos.y + 1.2, e.pos.z), d = c.distanceTo(center);
      if (e !== skip && !(e.net && id === 'fuel') && d < r && canSee(center, c)) damageEnemy(e, damage * (1 - d / r * 0.6), false, c, id);
    }
  }
  const scoped = () => !!weapon.scope && mouse.aim && !(reload > 0) && aimBlend > 0.75; // 조준경을 들여다보는 중
  function flare(tip, size) { // 총구 불꽃의 크기와 방향을 쏠 때마다 다르게
    fire.muzzle(tip, lookDir(), size, weapon.delay < 0.09 ? 0.45 : 1); // 아주 빨리 쏘는 총은 화면이 어지럽게 번쩍이지 않게
    for (const list of [viewWeapons, bodyWeapons]) { const f = list[weapon.id] && list[weapon.id].userData.flash; if (f) { f.scale.setScalar(rand(0.36, 0.5) * size); f.material.rotation = rand(0, Math.PI * 2); } }
  }
  function shoot(more) { // more: 점사의 둘째 총알부터
    inspect = 0;
    if (weapon.magazine && (weapon.reload || !inLobby)) ammo[weapon.id]--;
    if (!more) fireTimer = weapon.delay + (weapon.auto ? Math.max(fireTimer, -0.017) : 0); // 늦게 쏜 만큼 다음 총알을 당김
    const spread = mouse.aim && (!weapon.scope || scoped()) ? weapon.aimSpread ?? 0.003 : burst && burst.spread || weapon.spread;
    const eye = eyePos(), tip = gunTip(), look = camera.quaternion.clone();
    let landed = false; const sent = duel?.net ? [] : null;
    const far = weapon.far, weak = (t) => far ? 1 - clamp((t - far.from) / (far.to - far.from), 0, 1) * (1 - far.damage / weapon.damage) : 1;
    for (let k = 0; k < (weapon.pellets || 1); k++) {
      // 화면 가운데가 가리키는 곳을 먼저 찾고, 주인공 눈에서 그곳까지 막힌 것이 없는지 확인
      const turn = rand(0, Math.PI * 2), off = Math.sqrt(Math.random()) * spread;
      const dir = new V3(Math.cos(turn) * off, Math.sin(turn) * off, -1).normalize().applyQuaternion(look);
      const from = camera.position.clone().addScaledVector(dir, Math.max(0, eye.clone().sub(camera.position).dot(dir)));
      const target = from.clone().addScaledVector(dir, Math.min(rayAll(from, dir).t, 120));
      const line = target.clone().sub(eye);
      const reach = line.length() + 0.1;
      line.normalize();
      const hit = rayAll(eye, line);
      const didHit = hit.t <= reach;
      const at = (t) => eye.clone().addScaledVector(line, t);
      const hits = hit.enemy && didHit ? [hit] : [];
      let wall = didHit ? hit.t : 0;
      if (weapon.pierce) for (let h = hits[0]; h;) { // 뚫고 지나가며 뒤에 있는 적도 맞힘
        h = rayAll(eye, line, hits.map((x) => x.enemy));
        wall = Math.min(h.t, 120);
        if (h.enemy && (weapon.pierce === true || hits.length <= weapon.pierce)) hits.push(h); else h = null;
      }
      const end = didHit ? at(wall) : target;
      if (!scoped()) tracer(tip, end, weapon.beam);
      if (hits.length) landed = true;
      sent?.push([r3(line.x), r3(line.y), r3(line.z), r2(end.distanceTo(eye)), hits.length ? 1 : 0]);
      if (ward()) hospital.shotSeats(eye, line, Math.min(end.distanceTo(eye), hit.t)); const onDrum = !weapon.lift && toys.shot(map, eye, line, end.distanceTo(eye));
      for (const h of hits) damageEnemy(h.enemy, (h.head ? weapon.headDamage : weapon.damage) * weak(h.t), h.head, at(h.t), 'gun');
      if (weapon.lift) for (const { enemy: e } of hits) if (e.hp > 0 && !(e.lift > 0) && !(e.liftWait > 0)) { e.lift = weapon.lift * (e === boss ? 0.33 : 1); if (e === boss && e.act !== 'rise' && e.act !== 'sink') bossDo('walk'); e.liftWait = weapon.lift + weapon.liftWait; e.swing = 0; if (e.net) sendFx(e, 'lift', { time: weapon.lift }); tone(200, 700, 0.5, 0.1, 'sine'); }
      if (didHit && (!hits.length || weapon.pierce)) { if (weapon.beam) sparks(end, beamMat(), 3, 0.03, 2); else if (hits.length) puffAt(end, end.y > 0.02 ? surfaceNormal(end) : null, null, 0.8); }
      if (didHit && !hits.length && !weapon.lift && !weapon.beam) impact(end);
      if (didHit && (!hits.length || weapon.pierce) && !weapon.lift && !onDrum) { const n = end.y > 0.02 ? surfaceNormal(end) : null; if (n) feel.hole(end, n, weapon.beam ? 0.09 : weapon.scope ? 0.17 : weapon.pellets ? 0.09 : 0.13); }
    }
    if (sent) netSend({ t: 'shot', w: weapon.id, o: trio(eye), d: sent });
    if (!inLobby) { stats.shots++; if (landed) stats.hits++; }
    feel.kick(weapon.pellets || (weapon.scope && !weapon.auto) ? 16 : weapon.warm || weapon.beam ? 2 : 6);
    if (weapon.magazine && !weapon.beam && !weapon.lift && !weapon.fan && weapon.id !== 'revolver') { // 탄피가 오른쪽으로 튀어나옴
      const at = seen1 ? camera.position.clone().add(new V3(0.13, -0.1, -0.42).applyQuaternion(look)) : tip.clone().add(new V3(0.03, 0, 0.35).applyQuaternion(look));
      feel.eject(at, look, player.onGround ? player.pos.y : groundAt(player.pos), !!weapon.pellets);
    }
    const heavy = (weapon.scope && !weapon.auto) || weapon.pellets;
    recoil = weapon.beam || weapon.warm ? 0.3 : heavy ? 2 : 1; flashTimer = 0.04;
    if (!weapon.beam && !weapon.warm && !weapon.lift) flare(tip, weapon.id === 'vss' ? 0.3 : heavy ? 1.5 : weapon.slot === 2 ? 0.85 : 1); // vss는 소음기가 달려서 작게
    if (!weapon.beam && !weapon.warm) { // 반동: 센 총일수록 크게 들리고, 이어서 쏘면 옆으로도 조금 흔들림. 조준하거나 앉으면 줄어듦
      row = sinceShot < 0.3 ? row + 1 : 0;
      const k = (heavy ? 0.02 : (0.0034 + weapon.damage * 0.00022) * (weapon.auto || burst ? 1 : 1.35)) * (mouse.aim ? 0.85 : 1) * (keys.KeyC && player.onGround ? 0.75 : 1);
      rise += k; sway += k * (Math.sin(row * 0.62 + 0.4) * Math.min(0.5, 0.15 + row * 0.05) + rand(-0.15, 0.15));
    }
    sinceShot = 0;
    if (shotSound()) { /* 녹음한 총소리 */ }
    else if (weapon.beam) tone(1500, 420, 0.09, 0.06, 'sawtooth');
    else if (heavy) { bang(0.5, 0.4); tone(130, 35, 0.35, 0.25, 'triangle'); }
    else { bang(0.22, 0.13); tone(190, 55, 0.1, 0.14); }
    if (ammo[weapon.id] === 0) { burst = null; if (weapon.reload) startReload(); }
  }
  function damageEnemy(e, amount, isHead, at, how) {
    if (!enemies.includes(e)) return; // 한꺼번에 여럿을 맞힐 때, 보스와 함께 이미 쓰러진 적을 두 번 세지 않게
    if (e.net && duel?.phase !== 'fight') return;
    if (e.freeze > 0) { amount /= 2; thaw(e); e.iced = 0.5; } // 얼어 있으면 절반만 다치고 바로 녹음
    if (e.net) { netHit(e, amount, isHead, at, how); e.hp = Math.max(1, e.hp - amount); } else e.hp -= amount; // 사람의 체력은 심판이 정함
    lastDamage = Math.round(amount);
    e.flash = 0.08;
    if (how !== 'burn') { // 맞은 쪽 어깨가 뒤로 돌아가고, 앞에서 맞으면 뒤로, 뒤에서 맞으면 앞으로 휘청
      const ry = e.group.rotation.y, fx = -Math.sin(ry), fz = -Math.cos(ry), gx = player.pos.x - e.pos.x, gz = player.pos.z - e.pos.z, l = Math.hypot(gx, gz) || 1, right = (at.x - e.pos.x) * -fz + (at.z - e.pos.z) * fx;
      e.front = (gx * fx + gz * fz) / l; // 1: 앞에서 맞음, -1: 뒤에서 맞음
      e.jolt = (Math.abs(right) < 0.05 ? Math.random() < 0.5 ? -1 : 1 : right > 0 ? -1 : 1) * (e.front < 0 ? -1 : 1);
      e.tilt = (e.front < -0.2 ? -0.6 : 0.4) * (isHead ? 0.6 : 1); e.nod = isHead ? (e.front < 0 ? -0.7 : 0.9) : e.front < 0 ? -0.1 : 0.2;
      if (how === 'gun' && !isHead && e.rig && e !== boss && e.type !== 'rival' && at.y < e.pos.y + 0.8) { e.trip = 0.7; e.tripSide = right > 0 ? 'R' : 'L'; }
      if (how === 'gun' && !isHead && e.rig && e !== boss && e.type !== 'rival' && Math.abs(right) > 0.15 && at.y > e.pos.y + 0.8 && at.y < e.pos.y + 1.5 && !(e.numb > 0.7)) { e.numb = 1.1; e.numbSide = right > 0 ? 'R' : 'L'; } // 팔에 맞으면 그 팔이 덜렁거림
      if (e === boss) hurtBoss(e, amount, isHead, right);
    }
    e.stagger = e === boss ? 0 : Math.min(1, e.stagger + amount / 70);
    breakOff(e, amount, isHead, how);
    if (how !== 'burn') hitMark = e.hp <= 0 ? 0.3 : 0.15;
    if (how !== 'burn') { $('hitMark').style.color = e.hp <= 0 ? '#ff4d3d' : isHead ? '#ffd45e' : '#fff'; $('hitMark').style.setProperty('--s', e.hp <= 0 ? 1.35 : 1); }
    feel.number(e, e.head && !isHead ? at.clone().setY(Math.max(at.y, e.pos.y + 1.2)) : at, amount, isHead);
    if (how !== 'burn') {
      tone(isHead ? 1300 : 850, isHead ? 1700 : 700, 0.04, 0.025);
      if (how !== 'fist' && e.rig && performance.now() - hitSound > 35) { hitSound = performance.now(); const from = heard(at); from.far *= 0.45; sound.play(isHead ? 'skull' : 'hit', { vol: isHead ? 0.8 : 0.6, vary: 0.08, most: 4, from }); } // 맞은 소리는 멀어도 들리게
    }
    if (!e.rig) fire.hit(at, wayFrom(at).negate(), 'w', 1); else if (how !== 'burn') fire.blood(at, wayFrom(at), isHead ? 1.7 : 1);
    if (e.hp > 0) return;
    if (e === rival) { rivalDown(e, isHead, how); return; }
    score += ENEMY_TYPES[e.type].score + (isHead ? 50 : 0);
    if (e.type === 'target') { downed++; respawns.push({ spot: e.spot, wait: 1.5 }); }
    if (isHead && e !== boss) { if (inLobby) message('헤드샷!', 0.8); addMission('head'); }
    if (!inLobby) countKill(e, isHead, how);
    if (how === 'fist' || how === 'grenade') addMission(how);
    addMission('kill');
    const c = e.pos.clone(); c.y = Math.max(0, e.pos.y) + 1.1;
    if (e.type === 'target') {
      for (let i = 0; i < 3; i++) fire.hit(c, wayFrom(c).negate(), 'w', 2);
      sound.play('wood', { vol: 0.8, from: heard(c) });
    } else {
      if (how !== 'burn') fire.blood(at, wayFrom(at), 1.6);
      if (e.ill) speak(e, 'shriek', 0.85); else sound.play('die', { vol: 0.9, rate: 0.85 + e.seed * 0.25, from: heard(c) });
      e.main.emissive.setHex(0);
      if (e.fire > 0) e.fire = 3.4; // 쓰러진 뒤에도 잠시 더 탐
      const far = Math.hypot(player.pos.x - e.pos.x, player.pos.z - e.pos.z), blast = how === 'grenade' || far < 3.5 || isHead;
      corpses.push({ e, time: 0, y: e.pos.y, base: e.up && e.up.phase === 'top' ? e.pos.y : 0, knock: blast ? 1.6 : 0.4, ...(e === boss ? {} : deathOf(blast, e.front)) });
      enemies.splice(enemies.indexOf(e), 1);
      if (e === boss) { bossDown(); return; }
      if (Math.random() < 0.25) dropPack(e.pos, false, e.up && e.up.phase === 'top');
      return;
    }
    removeEnemy(e);
  }
  const ENEMY_SPARK = { walker: mat(ENEMY_TYPES.walker.color), target: mat(ENEMY_TYPES.target.color) };

  function dropPack(p, bullets, roof) { // roof: 지붕 위에서 쓰러졌으면 그 자리에 떨어짐
    const mesh = bullets ? decorKit.ammo() : decorKit.pack(); let x = p.x, z = p.z;
    if (!roof && dist[cell(z) * N + cell(x)] < 0) { // 걸어갈 수 없는 자리면 가장 가까운 갈 수 있는 자리로 옮김
      let best = Infinity;
      for (let i = 0; i < N * N; i++) if (dist[i] >= 0) { const a = i % N - HALF + 0.5, b = Math.floor(i / N) - HALF + 0.5, d = Math.hypot(a - p.x, b - p.z); if (d < best) { best = d; x = a; z = b; } }
    }
    mesh.position.set(x, (roof ? p.y : 0) + 0.5, z);
    scene.add(mesh);
    packs.push({ mesh, life: 20 });
  }
  function hurtPlayer(amount, from) {
    if (state !== 'play' || (duel && duel.phase !== 'fight')) return;
    if (duel?.net) { netSend({ t: 'self', amount: r2(amount), how: 'fuel', at: from ? trio(from) : null }); return; }
    if (!duel && !inLobby && wave >= SETTINGS.rounds && waveTimer > 0) return; // 마지막 라운드를 이긴 뒤에는 남은 약병이나 불에 쓰러지지 않음
    player.hp -= amount; feelHit(amount, from);
    if (player.hp > 0) return;
    player.hp = 0;
    if (duel) { reload = 0; endRound(false); return; }
    showMenu('over', '게임 끝!', `${wave}라운드까지 갔어요. ${scoreText()}`, '다시 하기');
  }
  function feelHit(amount, from, soft) { // 맞은 느낌: 붉어짐, 화면 밀림, 소리. soft: 불에 조금씩 데는 것
    player.flinch = Math.min(1, 0.45 + amount / 60);
    hurt = duel ? Math.min(0.6, 0.15 + amount / 90) : 0.7; // 대전은 자주 맞아서 덜 붉게
    if (boss && from === boss.pos) lastHit = performance.now() / 1000; // 보스에게 맞은 바로 다음에 부하가 또 때리지 않게
    if (from && !soft) { // 맞은 쪽의 반대로 화면이 밀림
      feel.hurtFrom(from, amount); const x = from.x - player.pos.x, z = from.z - player.pos.z, l = Math.hypot(x, z) || 1, side = (x * Math.cos(player.yaw) - z * Math.sin(player.yaw)) / l, hard = clamp(0.35 + amount / 45, 0.4, 1.2);
      nudge((Math.abs(side) < 0.2 ? (Math.random() < 0.5 ? -0.4 : 0.4) : side) * hard * 1.1); player.bobV -= hard * 0.7;
    }
    sound.play('hurt', { vol: clamp(0.45 + amount / 60, 0.5, 0.95), vary: 0.08, most: 3 }); tone(110, 50, 0.16, 0.14, 'sine');
  }
  function statText() {
    const t = Math.round(stats.time);
    return `물리친 ${ward() ? '사람' : '좀비'} ${stats.kills} · 헤드샷 ${stats.heads} · 명중률 ${stats.shots ? Math.round(stats.hits / stats.shots * 100) : 0}%\n가장 길게 이어서 물리치기 ${stats.chain} · 걸린 시간 ${Math.floor(t / 60)}분 ${t % 60}초`;
  }
  function scoreText() { // 최고 기록도 함께 저장
    const record = score > best;
    if (record) { best = score; save('best', best); }
    return `점수 ${score}점\n${statText()}\n${record ? '새 최고 기록이에요!' : `최고 기록 ${best}점`}`;
  }

  // ---------- 매 순간 움직이기 ----------
  const tmp = new V3();

  // 벽타기: 벽에 붙어 앞으로 가면서 스페이스를 누르고 있으면 올라가고, 꼭대기에 닿으면 올라섬
  // 미끄러지지 않는 높은 곳: 사다리로 올라간 자리. 대전에서는 어디서나 버틸 수 있음
  const firm = () => !standOn(player.pos)?.slick && (!!duel || !!player.ladder || boxes.some((b) => b.stay && Math.abs(b.h - player.pos.y) < 0.2 && player.pos.x > b.x0 - 0.35 && player.pos.x < b.x1 + 0.35 && player.pos.z > b.z0 - 0.35 && player.pos.z < b.z1 + 0.35));
  const letGo = () => { player.climbing = false; if (mouse.hold && !weapon.alt) mouse.aim = true; };
  function climb(dt, f, dx, dz) {
    if (player.onGround && (inLobby || player.pos.y < 2.25 || firm())) player.climbLeft = SETTINGS.climbTime;
    const m = player.mantle;
    if (m) {
      m.t = Math.min(1, m.t + dt / m.time);
      const t = m.t, a = clamp(t / 0.6, 0, 1), b = clamp((t - 0.45) / 0.55, 0, 1), rise = 1 - (1 - a) ** 2, over = b * b * (3 - 2 * b);
      player.pos.lerpVectors(m.from, m.to, over); player.pos.y = m.from.y + (m.to.y - m.from.y) * rise;
      player.pos.addScaledVector(m.out, Math.sin(Math.PI * clamp(t / 0.8, 0, 1)) * m.wide); // 처마는 바깥으로 돌아서 넘어감
      player.vy = 0; player.onGround = false;
      if (t >= 1) { player.mantle = null; letGo(); player.vel.set(dx, 0, dz).multiplyScalar(f > 0 ? (keys.ShiftLeft && !mouse.aim ? SETTINGS.runSpeed : SETTINGS.walkSpeed) : 0); player.pos.copy(m.to); player.onGround = true; player.airTime = 0; if (m.hop) player.jumpWait = 0.1; else if (!m.step) player.spaceRest = !!keys.Space; player.bobV -= m.step ? 0.4 : 1; sound.play('land', { vol: 0.25, most: 2 }); }
      return true;
    }
    // 뛰어서 상자나 담에 거의 닿았으면, 스페이스를 안 누르고 있어도 앞으로 가는 동안 걸리지 않고 올라섬
    // 관람석처럼 계단으로 쓰는 곳(stair)은 걷기만 해도 한 칸씩 올라섬
    if (f > 0 && !player.climbing && !keys.Space && player.vy < 3 && player.slide <= 0 && !player.slipped) {
      const near = wallAhead(player.pos, dx, dz), top = near && !near.edge && (near.stair || !player.onGround) && ledgeAt(player.pos, near), up = top ? top.y - player.pos.y : 9;
      if (top && !top.roof && up > 0.05 && up < 0.75 && (top.y < 2.25 || firm())) {
        player.mantle = { t: 0, time: 0.16 + up * 0.2, from: player.pos.clone(), to: top, out: new V3(-near.x, 0, -near.z), wide: 0, step: true };
        scrape(0.08, 0.2, 700, 300); player.vy = 0;
        return true;
      }
    }
    player.offWall = player.climbing ? 0.25 : Math.max(0, (player.offWall || 0) - dt);
    if (player.offWall > 0 && f < 0 && keys.Space && !player.onGround && !player.slipped) { // 스페이스를 누른 채 S: 벽을 차고 뒤로 뜀
      letGo(); player.offWall = 0; player.vy = 5.5; player.bobV -= 0.6;
      player.push.set(Math.sin(player.wallYaw) * 5, 0, Math.cos(player.wallYaw) * 5);
      sound.play('wallkick', { vol: 0.5, vary: 0.06, most: 2 }); sound.play('swing', { vol: 0.2, rate: 0.7 });
      return false;
    }
    const w = keys.Space && f > 0 && wallWait <= 0 && !player.onGround && player.vy < 5.5 && player.climbLeft > 0 && player.slide <= 0 ? wallAhead(player.pos, dx, dz) : null;
    if (w && w.edge) { if (messageTimer <= 0) message('여기는 맵의 끝이에요!', 1); player.climbing = false; return false; }
    if (!w) {
      if (player.climbing && !keys.Space && f > 0) player.vy = 2; // 손을 놓을 때
      if (player.climbing) letGo();
      return false;
    }
    if (player.slipped && !inLobby) { if (messageTimer <= 0) message('조금 쉬어야 다시 벽을 탈 수 있어요', 1); player.climbing = false; return false; }
    const inside = map.house && Math.abs(player.pos.x) < map.house.X && Math.abs(player.pos.z) < map.house.Z && player.pos.y < map.house.H - 1; // 방 안에서는 천장까지만
    if (!player.climbing) { player.climbing = true; if (reload > 0) cutReload = weapon; reload = 0; burst = null; mouse.aim = false; sound.play('land', { vol: 0.2, rate: 1.4, most: 2 }); }
    player.wallYaw = Math.atan2(-w.x, -w.z);
    const top = ledgeAt(player.pos, w);
    const roof = top && top.roof; // 처마는 손이 닿으면 바로 바깥으로 돌아 넘음
    if (top && player.pos.y + (roof ? 1.95 : 1.15) >= top.y && !(inside && top.y > 1.85)) {
      player.mantle = { t: 0, time: roof ? 0.95 : clamp((top.y - player.pos.y) * 0.45, 0.28, 0.5), from: player.pos.clone(), to: top, out: new V3(-w.x, 0, -w.z), wide: roof ? 0.95 : 0 };
      scrape(0.12, 0.3, 700, 300); player.vy = 0;
      return true;
    }
    const old = player.pos.y, tired = clamp(player.climbLeft / 0.5, 0.25, 1), roofed = ceilingAt(player.pos, player.pos.y) - 1.72;
    player.climbLeft -= dt;
    player.pos.y = Math.max(old, Math.min(old + SETTINGS.climbSpeed * tired * dt, roofed, inside ? map.house.H - 1.8 : 99));
    player.pos.x += w.x * (w.d - 0.4) * Math.min(1, dt * 12); player.pos.z += w.z * (w.d - 0.4) * Math.min(1, dt * 12);
    const beat = Math.floor((player.climbPhase || 0) / Math.PI);
    player.climbPhase = (player.climbPhase || 0) + (player.pos.y - old) * 4.6;
    if (Math.floor(player.climbPhase / Math.PI) !== beat) { scrape(0.1, 0.16, 900, 400); sound.play('land', { vol: 0.12, rate: 1.7, most: 2 }); }
    player.vy = 0; player.airTime = 0.2; player.leapt = true; player.push.set(0, 0, 0); player.vel.set(0, 0, 0);
    if (player.climbLeft <= 0) { letGo(); message('힘이 빠졌어요! 땅에 내려오면 다시 탈 수 있어요', 1.4); }
    return true;
  }
  function updatePlayer(dt) {
    if (player.climbing || player.mantle) player.perch = true; else if (player.onGround) player.perch = player.pos.y > 1.3;
    player.frozen = Math.max(0, (player.frozen || 0) - dt); player.slowed = Math.max(0, (player.slowed || 0) - dt);
    if (!held()) { movePlayer(dt); return; }
    const wasY = player.pos.y, afloat = player.lifted > 0 && player.hp > 0; player.lifted = Math.max(0, (player.lifted || 0) - dt);
    const real = { ...keys }; // 누르고 있던 키는 시작할 때 그대로 이어짐
    for (const k in keys) delete keys[k];
    player.jumpWait = 0; movePlayer(dt);
    Object.assign(keys, real);
    if (afloat) { const g = groundAt(player.pos), up = Math.min(g + 1.2, ceilingAt(player.pos, wasY) - 1.75); player.pos.y = Math.max(g, wasY + (up - wasY) * (1 - Math.exp(-6 * dt))); player.vy = 0; player.onGround = false; } // 중력총에 맞아 떠 있는 동안
  }
  // 싸우는 맵의 사다리: 앞으로 걸어가 닿으면 저절로 잡음. 위에서는 사다리 쪽으로 걸어 나오면 잡고 내려감
  let ladderWait = 0, ladderRest = false, wallWait = 0; // ladderRest: 다 내려온 뒤 W를 뗄 때까지 다시 안 잡음, wallWait: 사다리에서 손을 놓은 뒤 벽을 안 잡는 시간
  function grabLadder(dt) {
    ladderWait = Math.max(0, ladderWait - dt); wallWait = Math.max(0, wallWait - dt); if (!keys.KeyW) ladderRest = false;
    if (!map.ladders || ladderWait > 0 || player.mantle || player.slide > 0) return false;
    const f = (keys.KeyW ? 1 : 0) - (keys.KeyS ? 1 : 0), s = (keys.KeyD ? 1 : 0) - (keys.KeyA ? 1 : 0); if (!f && !s) return false;
    const sin = Math.sin(player.yaw), cos = Math.cos(player.yaw), l = Math.hypot(f, s), dx = (-sin * f + cos * s) / l, dz = (-cos * f - sin * s) / l;
    const up = f > 0 && !ladderRest; // 올라갈 때는 사다리를 보며 앞으로 갈 때만. 뒷걸음치거나 옆으로 스칠 때는 안 잡음
    for (const L of map.ladders) {
      const x = player.pos.x - L.x, z = player.pos.z - L.z, y = player.pos.y, along = x * L.fx + z * L.fz, side = Math.abs(x * L.fz - z * L.fx), toward = dx * L.fx + dz * L.fz;
      if (side > 0.5) continue;
      const low = up && -sin * L.fx - cos * L.fz > 0.6 && y >= L.y0 - 0.1 && y < L.top - 0.7 && toward > 0.55 && along > -0.45 && along < 0.4, high = player.onGround && !keys.ShiftLeft && Math.abs(y - L.top) < 0.2 && toward < -0.55 && along > 0 && along < 0.85;
      if (!low && !high) continue;
      Object.assign(player, { ladder: L, climbing: true, letGo: false, mantle: null }); if (reload > 0) cutReload = weapon; reload = 0; burst = null; mouse.aim = false; turnTo = L.yaw;
      player.descend = high; if (high) { player.pos.y = L.top - 0.8; player.eye += 0.8; } // 눈높이는 천천히 따라 내려감
      sound.play('land', { vol: 0.2, rate: 1.5, most: 2 }); if (!player.toldLadder) { player.toldLadder = true; message('W 올라가기 · S 내려가기 · 스페이스 손 놓기', 2.5); }
      return true;
    }
    return false;
  }
  // 사다리: W로 올라가고 S로 내려감. Shift를 누르면 빠르게, 스페이스는 손 놓기
  // 지금 잡고 있는 사다리. 도시의 긴 사다리도 맵의 사다리처럼 가로대를 하나씩 잡음
  function holding() { return player.ladder === true ? holding.city ??= { x: city.LADDER.stand + 0.18, z: city.LADDER.z, y0: 0, yaw: -Math.PI / 2, fx: 1, fz: 0, gap: 0.31 } : player.ladder || null; }
  // 오르는 빠르기(1초에 몇 미터). 발로 밀 때 빨라지고 발을 옮길 때 느려져서 진짜로 한 칸씩 오르는 것처럼 보임
  const climbPace = (v, up, gap = 0.3) => v * (1 - 0.3 * Math.cos(((up + 0.16) / gap - 0.55) * Math.PI * 2));
  function onLadder(dt) {
    const M = player.ladder === true ? null : player.ladder, L = M ? { stand: M.x, z: M.z } : { stand: holding().x, z: city.LADDER.z }, low = M ? M.y0 : 0; if (player.descend && !(keys.KeyW || keys.KeyS || keys.KeyA || keys.KeyD)) player.descend = false; // 위에서 걸어 나온 그대로 누르고 있으면 계속 내려감
    const go = M && player.descend ? -1 : (keys.KeyW ? 1 : 0) - (keys.KeyS ? 1 : 0), v = climbPace(go * (keys.ShiftLeft ? 1.4 : 0.88), player.pos.y - low, holding().gap), old = player.pos.y;
    player.climbing = true; player.wallYaw = M ? M.yaw : -Math.PI / 2; player.speed = 0; player.vy = 0; player.airTime = 0.2; player.onGround = false; player.vel.set(0, 0, 0); player.push.set(0, 0, 0); player.eye += (1.6 - player.eye) * (1 - Math.exp(-11 * dt)); player.slide = 0; player.bob = 0;
    player.pos.x += (L.stand - player.pos.x) * Math.min(1, dt * 12); player.pos.z += (L.z - player.pos.z) * Math.min(1, dt * 12);
    player.pos.y = Math.max(low, old + v * dt);
    player.climbPhase = (player.climbPhase || 0) + (player.pos.y - old) * 5.07;
    rungSound(M, old, player.pos.y, 0.3);
    if (M && player.pos.y >= M.top - 0.75 && go > 0) { // 끝까지 오르면 위로 올라섬
      const to = M.land.clone(), roof = map.slopes ? roofAt(to.x, to.z) : -1; if (roof > 0 && Math.abs(roof - to.y) < 0.6) to.y = roof;
      player.ladder = false; ladderWait = 0.35; player.mantle = { t: 0, time: 0.42, from: player.pos.clone(), to, out: new V3(-M.fx, 0, -M.fz), wide: 0 }; return;
    }
    if (!M && player.pos.y >= city.ROOF - 1 && go > 0) { fadeTo('로비로 올라가는 중', () => { enterLobby(); player.pos.set(-28.7, 0, ROOF_LADDER); player.yaw = -Math.PI / 2; }); return; }
    if (player.pos.y <= low && go <= 0 || !M && keys.Space || player.letGo) { if (mouse.hold && !weapon.alt) mouse.aim = true; if (M) { ladderWait = wallWait = 0.4; ladderRest = !!keys.KeyW; if (player.pos.y > low + 0.3) player.push.set(-M.fx * 3, 0, -M.fz * 3); } player.ladder = player.climbing = player.letGo = false; player.climbLeft = M ? SETTINGS.climbTime : 0; player.leapt = player.jumped = true; if (player.pos.y <= low) { player.onGround = true; player.leapt = player.jumped = false; if (!keys.Space) sound.play('land', { vol: 0.3, most: 2 }); } }
  }
  // 한 번에 계산하는 시간이 길면(화면이 느리면) 점프와 던진 것이 덜 올라감. 1초에 60번 그릴 때와 늘 같게 맞추는 값
  const evenFall = (pull, dt) => pull * dt * (dt - 1 / 60) / 2;
  function movePlayer(dt) {
    if (player.car) { driveCar(dt); return; }
    if (player.ladder || ((!inLobby || map.ladders) && grabLadder(dt))) { onLadder(dt); return; }
    player.letGo = false;
    const f = (keys.KeyW ? 1 : 0) - (keys.KeyS ? 1 : 0), s = (keys.KeyD ? 1 : 0) - (keys.KeyA ? 1 : 0);
    const slipping = player.slipped && !inLobby && player.pos.y > 2.25; // 높은 곳에서 미끄러지는 중에는 버틸 수 없음
    const moving = (f !== 0 || s !== 0) && !slipping;
    const roofed = player.onGround && ceilingAt(player.pos, player.pos.y, LOW, 0.36) < player.pos.y + 1.7; // 낮은 틈 안에서는 C를 놓아도 앉아 있음
    const crouching = keys.KeyC || roofed, tall = crouching && player.onGround ? LOW : 1.7;
    const running = keys.ShiftLeft && f > 0 && !mouse.aim && !crouching;
    const spinning = weapon.warm && armed() && (mouse.fire || mouse.aim) && fireTimer < 0.3;
    spin = clamp(spin + (spinning ? dt / weapon.warm : -dt * 1.5), 0, 1);
    if (weapon.warm && spin > 0 && (spinSound -= dt) <= 0) { spinSound = 0.09; tone(60 + spin * 150, 70 + spin * 160, 0.1, 0.03, 'sawtooth'); }
    const speed = (!armed() ? 1 : spinning ? weapon.spinMove / (mouse.aim ? 0.6 : 1) : (weapon.move || 1) * (rushTime > 0 ? weapon.skill.speed : 1)) * (crouching && player.onGround ? SETTINGS.crouchSpeed : running ? SETTINGS.runSpeed : SETTINGS.walkSpeed * (mouse.aim ? 0.6 : 1)) * (player.slowed > 0 ? 0.5 : 1);
    const len = Math.hypot(f, s) || 1, sin = Math.sin(player.yaw), cos = Math.cos(player.yaw);
    const dirX = (-sin * f + cos * s) / len, dirZ = (-cos * f - sin * s) / len;
    player.slideWait = Math.max(0, (player.slideWait || 0) - dt);
    if (!crouching) startSlide = false;
    if (startSlide && player.onGround) { // 움직이다가 C를 누르면 미끄러지기. 공중에서 누르면 땅에 닿을 때 미끄러짐
      if (!moving) startSlide = false; // 방금 미끄러졌으면 다시 미끄러질 수 있을 때까지 기억함
      else if (player.slideWait <= 0) {
        startSlide = false;
        player.slide = SETTINGS.slideTime; player.slideWait = SETTINGS.slideTime + 0.25; player.slideX = dirX; player.slideZ = dirZ; player.bobV -= 0.5;
        slideVoice = sound.play(slideSound(player.pos), { vol: 0.42, vary: 0.05, most: 2 }); underLow = false; sound.play('whoosh', { vol: 0.2, rate: 1.3 });
      }
    }
    if (!keys.Space) player.spaceRest = false; // 벽을 다 오른 뒤에는 스페이스를 떼었다 다시 눌러야 뜀. 바로 앞에 또 벽이 있으면 이어서 오름
    const jumping = (keys.Space && !(player.spaceRest && !(f > 0 && wallAhead(player.pos, dirX, dirZ))) || player.jumpWait > 0) && player.onGround && !slipping && !roofed;
    player.jumpWait = Math.max(0, player.jumpWait - dt);
    if (player.slide > 0 && jumping) player.push.add(tmp.set(player.slideX, 0, player.slideZ).multiplyScalar(6 * player.slide / SETTINGS.slideTime)); // 미끄러지다 점프하면 멀리 뜀
    player.slide = crouching && (!keys.Space || roofed) && !jumping ? Math.max(0, player.slide - dt) : 0;
    if (slideVoice && player.slide <= 0) { slideVoice.stop(0.12); slideVoice = null; } // 벽에 닿거나 뛰어오르면 쓸리는 소리도 멈춤
    if (roofed && !underLow && player.slide > 0) sound.play('duck', { vol: 0.4, most: 1 }); underLow = !!roofed; // 낮은 틈을 스치고 지나감
    player.eye += ((player.slide > 0 ? 0.82 : crouching ? 1.1 : 1.6) - player.eye) * (1 - Math.exp(-16 * dt));
    if (climb(dt, f, dirX, dirZ)) { /* 벽에 매달려 있는 동안에는 걷기와 떨어지기를 하지 않음 */ } else {
    if (player.slide > 0) {
      if (moving) { // 누르는 쪽으로 조금씩 휘어짐
        const a = Math.atan2(player.slideX * dirZ - player.slideZ * dirX, player.slideX * dirX + player.slideZ * dirZ), b = Math.abs(a) > 2 ? 0 : clamp(a, -1.5 * dt, 1.5 * dt), c = Math.cos(b), n = Math.sin(b), x = player.slideX;
        player.slideX = x * c - player.slideZ * n; player.slideZ = x * n + player.slideZ * c;
      }
      const v = Math.max(SETTINGS.crouchSpeed, SETTINGS.slideSpeed * Math.pow(player.slide / SETTINGS.slideTime, 0.75));
      if (Math.random() < dt * 26) fire.dust(player.pos, 0.55, 1);
      player.pos.x += player.slideX * v * dt;
      player.pos.z += player.slideZ * v * dt;
      player.vel.set(player.slideX, 0, player.slideZ).multiplyScalar(Math.min(v, SETTINGS.runSpeed * 1.2)); // 일어나면 그 빠르기에서 걸음으로 이어짐
    } else {
      // 가려는 빠르기로 0.1초쯤 만에 부드럽게 바뀜. 공중에서는 조금 더 천천히
      const k = player.veer && moving ? 1 : 1 - Math.exp(-(player.onGround ? 24 : moving ? 11 : 5) * dt), goal = moving ? speed : 0;
      player.vel.x += (dirX * goal - player.vel.x) * k; player.vel.z += (dirZ * goal - player.vel.z) * k;
      player.veer = false;
      if (!moving && player.vel.lengthSq() < 0.003) player.vel.set(0, 0, 0);
      player.pos.x += player.vel.x * dt;
      player.pos.z += player.vel.z * dt;
    }
    if (jumping) { player.vy = SETTINGS.jumpPower; player.onGround = false; player.leapt = true; player.jumpWait = 0; player.bobV -= 0.9; }
    player.pos.addScaledVector(player.push, dt);
    player.push.multiplyScalar(Math.exp(-4 * dt));
    if (player.onGround && !jumping && moving && (player.pos.y < 2 || firm())) { // 무릎보다 낮은 턱은 걸어서 올라감
      const up = groundAt(tmp.set(player.pos.x + dirX * 0.15, player.pos.y + 0.32, player.pos.z + dirZ * 0.15)), rise = up - player.pos.y;
      if (rise > 0.05 && ceilingAt(player.pos, up) === Infinity) { player.pos.y = up; player.eye -= rise; }
    }
    if (town()) city.push(player.pos);
    const sx = player.pos.x, sz = player.pos.z;
    pushOut(player.pos, 0.4, tall);
    if (!player.toldLow && !inLobby && tall > LOW && moving && player.onGround && boxes.some((b) => b.low && Math.abs(player.pos.x - clamp(player.pos.x, b.x0, b.x1)) < 0.45 && Math.abs(player.pos.z - clamp(player.pos.z, b.z0, b.z1)) < 0.45)) { player.toldLow = true; message('달리다가 C를 누르면 밑으로 미끄러져 지나가요', 2.5); }
    if (player.slide > 0) { // 벽에 부딪힌 만큼 느려지고, 정면으로 부딪히면 멈춤. 비스듬하면 벽을 따라 미끄러짐
      const nx = player.pos.x - sx, nz = player.pos.z - sz, l = Math.hypot(nx, nz), into = l > 1e-4 ? -(player.slideX * nx + player.slideZ * nz) / l : 0;
      if (into > 0.75) { player.slide = 0; player.slideWait = 0.3; player.vel.set(0, 0, 0); player.bobV -= 0.8; sound.play('land', { vol: 0.3, rate: 1.2, most: 2 }); }
      else if (into > 0.02) { const x = player.slideX + nx / l * into, z = player.slideZ + nz / l * into, m = Math.hypot(x, z) || 1; player.slideX = x / m; player.slideZ = z / m; player.slide = Math.max(0.01, player.slide * (1 - into * 0.5)); }
    }
    const ground = groundAt(player.pos);
    const pull = player.vy > 0 ? SETTINGS.gravity : SETTINGS.fallGravity, went = (player.vy - pull * dt) * dt + evenFall(pull, dt);
    player.vy -= pull * dt;
    player.pos.y += went;
    const under = map.house && player.pos.y < map.house.H - 1 && Math.abs(player.pos.x) < map.house.X && Math.abs(player.pos.z) < map.house.Z;
    const ceiling = Math.min(under ? map.house.H : Infinity, ceilingAt(player.pos, player.pos.y - Math.max(0, went), tall));
    if (player.pos.y + tall > ceiling) { player.pos.y = ceiling - tall; player.vy = Math.min(0, player.vy); }
    if (player.onGround && player.vy <= 0 && ground > 3 && player.pos.y - ground < 0.3 && player.pos.y > ground) player.pos.y = ground; // 비스듬한 지붕에서 떠 있지 않게
    player.onGround = player.pos.y <= ground;
    if (player.onGround) {
      if (player.vy < -3 && player.airTime > 0.1) { player.bobV += Math.max(player.vy, -13) * 0.68; sound.play('land', { vol: clamp(-player.vy * 0.055, 0.22, 0.75), most: 2, vary: 0.06 }); footstep(player.pos, clamp(-player.vy * 0.05, 0.2, 0.6), 0.9); } // 착지: 작게 쿵
      player.pos.y = ground; player.vy = 0; player.jumped = player.leapt = false; player.airTime = 0;
    } else player.airTime += dt;
    player.bobV -= (player.bob * 150 + player.bobV * 17) * dt; // 무릎이 충격을 받아 눌렸다가 돌아옴
    player.bob = clamp(player.bob + player.bobV * dt, -0.32, 0.05);
    if (player.onGround && (ground < 2.25 || firm())) { player.high = Math.max(0, (player.high || 0) - dt * 1.5); if (player.high < 3) player.slipped = false; } // 내려와서 조금 쉬어야 다시 오를 수 있음
    else if (!inLobby && player.pos.y > 2.25) {
      const left = SETTINGS.highTime - (player.high = (player.high || 0) + dt * (standOn(player.pos)?.slick ? 4 : 1)); // slick: 천막 지붕처럼 미끄러운 천. 1.5초쯤 만에 미끄러짐
      if (left < 2.5 && left + dt >= 2.5) message('발밑이 흔들려요! 곧 미끄러져요!', 1.5);
    }
    if (slipping && !player.onGround && roofAt(player.pos.x, player.pos.z) > 0 && player.pos.y > 3) player.pos.z += Math.sign(player.pos.z || 1) * 8 * dt;
    if (!inLobby && player.onGround && ground > 2.25 && player.high > SETTINGS.highTime) { player.slipped = true; // 좀비가 못 올라오는 벽과 지붕 위에서는 조금 있다가 미끄러져 내려옴
      const roof = roofAt(player.pos.x, player.pos.z) > 0;
      if (roof) player.pos.z += Math.sign(player.pos.z || 1) * 8 * dt;
      const b = !roof && boxes.find((q) => !q.cameraOnly && Math.abs(q.h - ground) < 0.01 && player.pos.x > q.x0 - 0.35 && player.pos.x < q.x1 + 0.35 && player.pos.z > q.z0 - 0.35 && player.pos.z < q.z1 + 0.35);
      if (b) {
        if (b.x1 - b.x0 < b.z1 - b.z0) player.pos.x += (player.pos.x > (b.x0 + b.x1) / 2 ? 4 : -4) * dt;
        else player.pos.z += (player.pos.z > (b.z0 + b.z1) / 2 ? 4 : -4) * dt;
        if (messageTimer <= 0) message('너무 높아서 미끄러져요!', 1);
      }
    }
    }

    fireTimer -= dt;
    for (const w of loadout) if (w.recharge && ammo[w.id] < w.magazine) {
      timers[w.id] = timers[w.id] > 0 ? timers[w.id] - dt : w.recharge;
      if (timers[w.id] <= 0) { ammo[w.id]++; sound.play('pick', { vol: 0.22, vary: 0 }); }
    }
    timers.air = Math.max(0, (timers.air || 0) - dt); timers.parry = Math.max(0, (timers.parry || 0) - dt); parryTime = Math.max(0, parryTime - dt); timers.skill = Math.max(0, (timers.skill || 0) - dt); rushTime = weapon.saw ? Math.max(0, rushTime - dt) : 0; sawTime -= dt; sawBite -= dt;
    if (swingWait) { const q = swingWait; if (q.w !== loadout[2] || q.w !== weapon && quickTimer <= 0 || held() || state !== 'play') swingWait = null; else if ((q.t -= dt) <= 0) { swingWait = null; strike(q.w, q.heavy); } }
    if (guardSent && !parrying()) { guardSent = false; if (duel?.net) netSend({ t: 'guard', off: true }); } // 베거나 무기를 바꾸면 튕기기도 끝남
    regenWait -= dt;
    for (const w of loadout) if (w.regen && regenWait <= 0) ammo[w.id] = Math.min(w.magazine, ammo[w.id] + w.regen * dt);
    if (burst && (burst.wait -= dt) <= 0) {
      if (burst.left-- > 0) { burst.wait += burst.gap; shoot(true); }
      if (burst && burst.left <= 0) burst = null;
    }
    if (reload > 0) {
      reload -= dt;
      if (reload <= 0) { 
        const n = Math.min(weapon.shell ? 1 : Infinity, weapon.magazine - ammo[weapon.id], reserve[weapon.id] ?? Infinity);
        reload = 0;
        ammo[weapon.id] += n;
        if (weapon.reserve && !inLobby) reserve[weapon.id] -= n;
        if (!LOADS[weapon.id]) tone(500, 750, 0.1, 0.06);
        if (weapon.shell && ammo[weapon.id] < weapon.magazine && reserve[weapon.id] > 0) { reload = reloadTime; loadSound(); } // 한 발씩 넣기
      }
    }
    player.speed = moving ? speed : 0;
    if (moving) player.dir = { x: s / len, z: -f / len };
  }

  // 이단 점프: 공중에서 스페이스를 한 번 더. 벽에 매달려 있을 때는 벽타기가 먼저
  function secondJump() {
    if (player.car) return;
    if (!player.onGround && !player.leapt && player.airTime < 0.12 && player.vy <= 0 && !player.climbing && !player.mantle && !player.slipped) { // 끝에서 막 떨어진 순간에 누르면 보통 점프
      player.leapt = true; player.vy = SETTINGS.jumpPower; player.bobV -= 0.9; return;
    }
    if (!player.onGround && player.jumped) player.jumpWait = 0.14; // 땅에 닿기 바로 전에 누르면 닿자마자 뜀
    if (player.mantle) player.mantle.hop = true; // 벽을 넘는 중에 누르면 올라서자마자 뜀
    if (player.onGround) player.jumpWait = 0.1; // 아주 짧게 톡 눌러도 꼭 뛰게 기억함
    if (player.onGround || player.jumped || player.climbing || player.mantle || (player.slipped && !inLobby && player.pos.y > 2.25)) return;
    player.jumped = true; player.vy = SETTINGS.jumpPower; player.bobV -= 0.6; player.veer = true; // 두 번째로 뛸 때는 누르는 쪽으로 바로 방향이 바뀜
    fire.dust(tmp.set(player.pos.x, player.pos.y + 0.05, player.pos.z), 0.6, 5);
    sound.play('swing', { vol: 0.2, rate: 0.7 });
  }
  // 화면이 밀리는 느낌: 맞은 쪽, 주먹을 뻗은 쪽, 던진 쪽으로 살짝 기울었다가 용수철처럼 돌아옴. 조준하는 곳은 바뀌지 않음
  let tilt = 0, tiltV = 0, lastYaw = 0, lastPitch = 0, turnTo = null; const drag = { x: 0, y: 0, side: 0 };
  const nudge = (v) => { tiltV = clamp(tiltV + v, -1.6, 1.6); };
  // 주먹: 살짝 당겼다가 곧게 뻗고, 잠깐 버틴 뒤 천천히 돌아옴. t는 때린 뒤의 시간(초)
  const jabCurve = (t) => t < 0.075 ? 1 - (1 - t / 0.075) ** 3 : t < 0.12 ? 1 : t < 0.33 ? 1 - THREE.MathUtils.smoothstep(t, 0.12, 0.33) : 0;
  let shoulder = 1, side3 = 1, tight = false, near3 = 0; // 3인칭: 보는 어깨(오른쪽 1, 왼쪽 -1), 등 뒤가 막혀 물러날 곳이 없는지
  let fallen = 0, cameraBack = 0, shake = 0, slideBlend = 0, climbBlend = 0;
  function updateCamera(dt) {
    const ease = (a, b, speed) => a + (b - a) * (1 - Math.exp(-speed * dt));
    const back3 = (duel && player.hp <= 0) || thirdPerson && !(weapon.scope && mouse.aim && armed()) ? 1 : 0; // 조준경은 1인칭으로 들여다봄
    viewBlend = ease(viewBlend, back3, 14);
    if (Math.abs(viewBlend - back3) < 0.002) viewBlend = back3;
    aimBlend = ease(aimBlend, mouse.aim ? 1 : 0, 16);
    recoil = ease(recoil, 0, 18);
    sinceShot += dt; // 쏘면 화면이 부드럽게 들리고, 멈추면 천천히 제자리로 내려옴
    const up = rise * (1 - Math.exp(-38 * dt)), down = sinceShot > 0.16 ? risen * (1 - Math.exp(-7 * dt)) : 0;
    rise -= up; risen += up - down;
    player.pitch = clamp(player.pitch + up - down, -1.45, 1.5);
    const aside = sway * (1 - Math.exp(-38 * dt)), home = sinceShot > 0.16 ? swayed * (1 - Math.exp(-7 * dt)) : 0;
    sway -= aside; swayed += aside - home; player.yaw += aside - home;
    runBlend = ease(runBlend, player.onGround && keys.ShiftLeft && player.speed > SETTINGS.walkSpeed * 1.2 ? 1 : player.onGround ? 0 : runBlend, 7);
    draw = Math.max(0, draw - dt / drawTime);
    jab += dt; punch = jabPower * jabCurve(jab);
    for (let left = Math.min(dt, 0.1); left > 0; left -= 0.008) { const h = Math.min(left, 0.008); tiltV += (-tilt * 210 - tiltV * 19) * h; tilt += tiltV * h; }
    if (turnTo !== null) { const a = Math.atan2(Math.sin(turnTo - player.yaw), Math.cos(turnTo - player.yaw)); if (Math.abs(a) < 0.01 || !player.ladder) turnTo = null; else player.yaw += a * (1 - Math.exp(-11 * dt)); } // 사다리를 잡을 때 부드럽게 돌아봄
    { // 화면을 돌리면 손에 든 무기가 조금 늦게 따라오고, 옆으로 걸으면 살짝 기욺
      const dy = Math.atan2(Math.sin(player.yaw - lastYaw), Math.cos(player.yaw - lastYaw)) / Math.max(dt, 0.004), dp = (player.pitch - lastPitch) / Math.max(dt, 0.004); lastYaw = player.yaw; lastPitch = player.pitch;
      drag.x = ease(drag.x, clamp(-dy * 0.016, -0.085, 0.085), 13); drag.y = ease(drag.y, clamp(-dp * 0.014, -0.06, 0.06), 13);
      drag.side = ease(drag.side, player.onGround && player.slide <= 0 ? clamp((player.vel.x * Math.cos(player.yaw) - player.vel.z * Math.sin(player.yaw)) / SETTINGS.walkSpeed, -1, 1) : 0, 9);
    }
    shake *= Math.exp(-5 * dt); // 보스가 땅을 울릴 때 화면이 흔들림
    const jolt = shake > 0.01 ? shake * 0.02 : 0, jt = performance.now() / 1000;
    camera.rotation.set(player.pitch + Math.sin(jt * 61) * jolt, player.yaw + Math.sin(jt * 47 + 1) * jolt, Math.sin(jt * 53 + 2) * jolt * 0.8 + slideBlend * 0.06 + tilt * (1 - aimBlend * 0.5));
    slideBlend = ease(slideBlend, player.slide > 0 ? 1 : 0, 12);
    climbBlend = ease(climbBlend, gripping() ? 1 : 0, 16);
    const zoom = scoped() && armed(), fov = zoom ? 2 * THREE.MathUtils.radToDeg(Math.atan(Math.tan(THREE.MathUtils.degToRad(37.5)) / weapon.scope)) : baseFov - aimBlend * (baseFov - 50) + (slideBlend * 11 + runBlend * (1 - slideBlend) * 3.5) * (1 - aimBlend) + (carFov = ease(carFov, player.car ? Math.min(9, player.car.speed * 0.6) : 0, 4));
    $('scope').hidden = !zoom;
    if (Math.abs(camera.fov - fov) > 0.01) { camera.fov = fov; camera.updateProjectionMatrix(); }

    // 3인칭: 오른쪽 어깨 뒤에서 보기. 벽이 있으면 카메라를 앞으로 당김
    const eye = eyePos(), car = player.car; carBlend = ease(carBlend, car ? 1 : 0, 6);
    if (car && viewBlend < 1) { const k = car.k, a = car.group.rotation.y, z = (k.cab[0] * 0.55 + k.cab[1] * 0.45) * (1 - viewBlend); eye.x += Math.sin(a) * z; eye.z += Math.cos(a) * z; } // 1인칭이면 앞유리 바로 위에서 봄
    const back = viewBlend * (SETTINGS.thirdPersonDistance - aimBlend * 1.8 + carBlend * 2.8);
    const over = (s) => new V3(viewBlend * 0.75 * (1 - carBlend) * s, viewBlend * (0.25 + carBlend * 0.35), back).applyQuaternion(camera.quaternion);
    const roomTo = (d) => { // 카메라가 물러날 수 있는 거리. 창문은 뚫려 있어도 벽으로 봄 (카메라만 방 안에 들어가면 내가 안 보여서)
      const t = rayWorld(eye, d, true), k = Math.hypot(d.x, d.z); if (k < 0.3) return t;
      const flat = new V3(d.x / k, 0, d.z / k), low = rayWorld(new V3(eye.x, player.pos.y + 0.8, eye.z), flat, true) / k; if (low >= t) return t;
      return Math.abs(rayWorld(new V3(eye.x, player.pos.y + 2.85, eye.z), flat, true) / k - low) < 0.4 ? low : t;
    };
    if (viewBlend > 0.5) { // 오른쪽이 벽이면 왼쪽 어깨 너머로 봄. 오른쪽이 넉넉해지면 돌아옴
      const free = (s) => { const o = over(s), l = o.length(); return Math.min(1, (roomTo(o.divideScalar(l)) - 0.25) / l); }, r = free(1);
      if (side3 > 0 ? r < 0.75 : r < 0.95) { near3 += dt; if (near3 > 0.12) { const l = free(-1); side3 = l > r + (side3 > 0 ? 0.25 : 0) ? -1 : 1; near3 = 0; } } else { near3 = 0; side3 = 1; }
      shoulder = ease(shoulder, side3, 9);
    } else shoulder = side3 = 1;
    const offset = over(shoulder);
    const len = offset.length();
    camera.position.copy(eye);
    camera.position.y += player.bob * (0.75 - viewBlend * 0.45); // 착지할 때 화면도 같이 내려감
    player.lag = ease(player.lag, player.onGround ? 0 : clamp(player.vy / 8, -1.2, 1.2), 11);
    if (fallen > 0) { camera.rotation.x -= fallen * 0.32; offset.y += fallen * 0.9; }
    if (len > 0.001) {
      offset.divideScalar(len);
      // 벽에 가까워지면 빨리 당기고, 벽에서 벗어나면 천천히 물러남. 갑자기 툭 튀지 않게
      const room = clamp(roomTo(offset) - 0.25, 0.05, len);
      tight = viewBlend > 0.5 && !(fallen > 0) && atRange() && room < (tight ? 1.15 : 0.9); // 물러날 곳이 없으면 잠깐 눈으로 직접 봄 (손과 무기가 보임)
      if (tight) cameraBack = 0.02; else cameraBack = viewBlend < 1 ? room : room < cameraBack ? Math.max(room, ease(cameraBack, room, 22)) : ease(cameraBack, room, 5);
      camera.position.addScaledVector(offset, Math.min(cameraBack, len));
    }

    // 카메라가 몸에 너무 가까우면 몸을 숨김
    if (viewBlend <= 0.5) tight = false; const first = viewBlend < 0.3 || tight; seen1 = first;
    viewModel.visible = first && !car;
    body.visible = !first && !car && camera.position.distanceTo(eye) > 0.9;
    const dip = reload > 0 ? Math.sin((1 - reload / reloadTime) * Math.PI) : 0;
    inspect = Math.max(0, inspect - dt); // V: 무기 살펴보기
    flashTimer -= dt;
    quickTimer -= dt;
    fistTime -= dt; const shown = cityFist() ? 'fist' : !armed() ? 'none' : quickTimer > 0 ? quick.look : weapon.look;
    const hands = first && gripping(); // visible에는 꼭 true나 false만 넣어야 함 (null이면 숨지 않음)
    player.flinch = ease(player.flinch || 0, 0, 7);
    if (shown !== lastShown) { if (lastShown !== undefined && heroRig.D) { heroRig.keep(); if (shown === 'none') heroRig.mix.time = 0.13; }
      if (shown === 'none' && inLobby) stopLoading(); // 사격장을 나오면 장전하던 소리도 멈춤
      // 자세가 부드럽게 바뀜
      // 새로 꺼낸 무기는 아래에서 올라옴
      if (shown === 'balisong') startFlip(); lastShown = shown; draw = quickTimer > 0 || shown === 'none' || town() ? 0 : 1; drawTime = clamp(weapon.equip || 0.25, 0.2, 0.4);
    }
    viewModel.visible = first && !player.car && (shown !== 'none' || hands) && !zoom;
    if (shown === 'karambit') moveKnife(dt); else if (shown === 'balisong') moveFlip(dt); else knife.cut += dt;
    const swung = swings[shown]; if (swung) { swung.move(swung.s, knife.cut, shown === 'chainsaw' ? sawing() : parrying(), dt, knife.heavy); bodyWeapons[shown].userData.hold = swung.s.hold; for (const g of [viewWeapons[shown], bodyWeapons[shown]]) { spinChain(g, sawing()); if (g.userData.cracks) g.userData.cracks.visible = shieldHp <= 0; } }
    if (hands) poseClimb(); else if (viewModel.visible) poseView(shown, dip);
    // 걸음은 실제로 움직인 거리에 맞춤 (벽에 막히면 제자리)
    const mx = (player.pos.x - body.position.x) / (dt || 1), mz = (player.pos.z - body.position.z) / (dt || 1), jump = Math.hypot(mx, mz) > 16, cy = Math.cos(player.yaw), sy = Math.sin(player.yaw);
    const bodyVel = jump ? { x: 0, z: 0 } : { x: mx * cy - mz * sy, z: mx * sy + mz * cy };
    player.step = ease(player.step || 0, player.onGround ? clamp(player.speed / 7, 0, 1) : 0, 12);
    body.position.copy(player.pos);
    body.rotation.order = 'YXZ';
    body.rotation.y = player.yaw;
    fallen = duel && player.hp <= 0 ? Math.min(1, fallen + dt / 0.65) : 0; // 대전에서 졌을 때 쓰러짐
    body.rotation.x = 0; player.downTime = fallen > 0 ? (player.downTime || 0) + dt : 0;
    if (climbBlend > 0.01) { const a = (player.wallYaw || 0) - player.yaw; body.rotation.y += Math.atan2(Math.sin(a), Math.cos(a)) * climbBlend; }
    if (bodyWeapons[shown]) { // 3인칭에서 무기를 드는 자리 (어깨 기준)
      const g = bodyWeapons[shown];
      if (shown === 'minigun') g.position.set(0.16, -0.36, -0.2 + recoil * 0.03);
      else if (shown === 'rpg') g.position.set(0.17, 0.03, -0.4 + recoil * 0.04);
      else if (LONG_GUNS.includes(shown)) g.position.set(0.13, -0.09, -0.36 + recoil * 0.04);
      else if (HAND_GUNS.includes(shown)) g.position.set(0.12, -0.02, -0.52 + recoil * 0.05);
      else if (swung) { g.position.copy(swung.s.p).add(shown === 'shield' ? SHIELD_AT : SWORD_AT); g.quaternion.copy(swung.s.q); }
      else if (shown === 'karambit' || shown === 'balisong') { /* 손을 움직인 다음 아래에서 손가락에 끼움 */ }
      else { g.position.set(0.24 - punch * 0.1, 0.08, -0.22 - punch * 0.4); g.rotation.x = 1.1 * (1 - clamp(punch, 0, 1)); }
    }
    if (heroRig.mix) heroRig.mix.k += dt / (heroRig.mix.time || 0.25); // 무기를 바꾼 뒤 새 자세로 넘어감. 이게 없으면 바꾸기 전 자세로 굳어 버림
    if (fallen > 0) heroRig.drop({ fall: player.downTime, how: 'back', rate: 1.35 });
    else heroRig.hero(myPose = { climb: climbBlend > 0.02 ? climbBlend : 0, rungs: player.ladder ? [player.pos.y - holding().y0, holding().wood ? 0.33 : 0.36, holding().gap] : null, climbPhase: player.climbPhase || 0, mantle: player.mantle && !player.mantle.step ? player.mantle.t : 0, weapon: LONG_GUNS.includes(shown) ? 'rifle' : HAND_GUNS.includes(shown) ? 'pistol' : shown === 'flashbang' ? 'grenade' : shown, knife: knife.hold, slash: knife.at, lean: shown === 'balisong' ? knife.lean : null, pitch: player.pitch, vel: bodyVel, dt, turn: player.yaw, hurt: player.flinch, toss: toss && toss.w.look === shown ? toss.t : 0, crouch: Math.min(1, (1.6 - player.eye) / 0.5),
      slide: player.slide > 0 ? 1 : 0, air: !player.onGround && (player.airTime > 0.07 || player.vy > 2), vy: player.vy, bob: player.bob, lag: player.lag, dip, recoil, punch, hand: jabHand, time: performance.now() / 1000, gun: shown === 'none' || shown === 'fist' || shown === 'karambit' || shown === 'balisong' ? null : bodyWeapons[shown] });
    if (!(fallen > 0)) { // 총의 흔들림과 발소리를 실제 걸음에 맞춤
      const go = Math.hypot(player.vel.x, player.vel.z), down = heroRig.stepped();
      if (player.onGround && player.slide <= 0 && go > 0.8) {
        player.walk = ((heroRig.g ? heroRig.g.u : 0) * 2 + 0.24) * Math.PI; // 발이 닿을 때 총이 가장 낮아짐
        if (down && state === 'play') footstep(player.pos, (go > 6.5 ? 0.3 : go > 3.6 ? 0.22 : 0.08) * (inLobby ? 0.7 : 1), 1);
      }
    }
    if (shown === 'karambit' || shown === 'balisong') { heroRig.aim.updateMatrix(); putKnife(bodyWeapons[shown], heroRig, heroRig.aim.matrix); }
    if (isBomb(shown)) inPalm(bodyWeapons[shown], heroRig);
    for (const list of [viewWeapons, bodyWeapons]) for (const [id, g] of Object.entries(list)) {
      g.visible = id === shown && !(list === bodyWeapons && fallen > 0) && !(isBomb(id) && (toss ? toss.gone && (toss.t < 0.75 || ammo[loadout[3].id] <= 0) : ammo[loadout[3].id] <= 0 && list === bodyWeapons));
      if (g.userData.barrels) g.userData.barrels.rotation.z += spin * 0.55;
      if (!g.userData.flash) continue;
      g.userData.flash.visible = flashTimer > 0;
    }
    sweep(swung && !(fallen > 0) && swung.swing(knife.cut) ? (first ? viewWeapons : bodyWeapons)[shown] : null, swung);
  }

  // 무기를 휘두를 때 칼끝이 지나간 자리에 남는 옅은 빛
  const swings = Object.fromEntries(SWINGS.map((id) => { const m = window.createMeleeMoves(THREE, id); return [id, { ...m, s: m.create() }]; })), SWORD_AT = new V3(-0.01, 0.05, 0.06), SHIELD_AT = new V3(-0.01, 0.16, 0.06);
  const sweepN = 12, sweepPos = new Float32Array(sweepN * 6), sweepCol = new Float32Array(sweepN * 6), sweepGeo = new THREE.BufferGeometry(), sweepAt = [];
  sweepGeo.setAttribute('position', new THREE.BufferAttribute(sweepPos, 3)); sweepGeo.setAttribute('color', new THREE.BufferAttribute(sweepCol, 3));
  sweepGeo.setIndex(Array.from({ length: sweepN - 1 }, (_, i) => [i * 2, i * 2 + 1, i * 2 + 2, i * 2 + 2, i * 2 + 1, i * 2 + 3]).flat()); sweepGeo.setDrawRange(0, 0);
  const sweepMesh = new THREE.Mesh(sweepGeo, new THREE.MeshBasicMaterial({ vertexColors: true, transparent: true, opacity: 0.3, blending: THREE.AdditiveBlending, depthWrite: false, side: THREE.DoubleSide, toneMapped: false })); sweepMesh.frustumCulled = false; scene.add(sweepMesh);
  function sweep(g, kind) {
    if (g) { g.updateWorldMatrix(true, false); sweepAt.unshift(kind.trail.map((p) => p.clone().applyMatrix4(g.matrixWorld))); if (sweepAt.length > sweepN) sweepAt.pop(); } else if (sweepAt.length) { sweepAt.pop(); sweepAt.pop(); }
    const n = sweepAt.length; sweepGeo.setDrawRange(0, n > 1 ? (n - 1) * 6 : 0); if (n < 2) return;
    sweepAt.forEach(([a, b], i) => { a.toArray(sweepPos, i * 6); b.toArray(sweepPos, i * 6 + 3); const k = (1 - i / n) ** 1.5; sweepCol.fill(k * 0.25, i * 6, i * 6 + 3); sweepCol.fill(k, i * 6 + 3, i * 6 + 6); });
    sweepGeo.attributes.position.needsUpdate = sweepGeo.attributes.color.needsUpdate = true;
  }
  // 1인칭에서 무기와 팔의 자리
  const viewM = new THREE.Matrix4();
  // 카람빗: 들고 있는 동안 검지에 걸고 계속 돌리다가, 벨 때는 꽉 쥐고 휘두름
  const SPIN_HOLD = { p: new V3(0.02, -0.01, 0), dir: new V3(-0.12, 0.4, -0.9).normalize(), palm: new V3(-0.8, -0.6, -0.1).normalize(), curl: [0.07, 0.95, 1.02, 1.05], thumb: 0.75, out: 0.01 };
  const CUT_HOLD = { p: new V3(0, 0, 0), dir: new V3(-0.3, 0.25, -0.92).normalize(), palm: new V3(-0.95, 0, 0.3).normalize(), curl: [0.72, 0.9, 0.95, 1], thumb: 0.8, out: 0.02 };
  const knife = { time: 0, spin: 0, free: 1, cut: 9, heavy: false, at: new V3(), lean: new THREE.Euler(), turn: 0, tip: 0, bank: 0, point: 0, hold: { p: new V3(), dir: new V3(), palm: new V3(), curl: [0, 0, 0, 0], thumb: 0.7, out: 0.02 } }, knifeM = new THREE.Matrix4(), one = new V3();
  function moveKnife(dt) {
    knife.cut += dt;
    const t = knife.cut, busy = t < 0.36, TURN = Math.PI * 2;
    knife.time += dt;
    const flick = Math.max(0, Math.sin(knife.time * 1.35)) ** 6;
    knife.free += ((busy ? 0 : 1) - knife.free) * (1 - Math.exp(-(busy ? 45 : 11) * dt));
    if (busy) knife.spin += (Math.ceil(knife.spin / TURN - 1e-6) * TURN - knife.spin) * (1 - Math.exp(-45 * dt)); // 휘두르는 순간 손에 쥠
    else knife.spin += (12.5 + Math.sin(knife.spin - 0.6) * 3.2 + flick * 6) * knife.free * dt; // 날이 내려갈 때 빨라지고 올라갈 때 느려짐. 가끔 손목을 튕겨 더 세게 돌림
    if (knife.spin > TURN * 50) knife.spin -= TURN * 50;
    const s = THREE.MathUtils.smoothstep(t, 0, 0.17), out = Math.min(1, t / 0.03) * (1 - THREE.MathUtils.smoothstep(t, 0.2, 0.42));
    knife.at.set((-0.1 + 0.3 * s) * out, (knife.heavy ? 0.2 - 0.3 * s : 0.1 - 0.04 * s) * out, (0.08 + 0.12 * Math.sin(s * Math.PI)) * out);
    knife.turn = (-0.5 + 1.3 * s) * out; knife.tip = (knife.heavy ? 1.5 - 1.1 * s : 0.95) * out;
    const h = knife.hold, k = knife.free;
    for (const n of ['p', 'dir', 'palm']) h[n].copy(CUT_HOLD[n]).lerp(SPIN_HOLD[n], k);
    for (let i = 0; i < 4; i++) h.curl[i] = CUT_HOLD.curl[i] + (SPIN_HOLD.curl[i] - CUT_HOLD.curl[i]) * k;
    h.out = CUT_HOLD.out + (SPIN_HOLD.out - CUT_HOLD.out) * k;
    // 손도 같이 움직임: 손가락 끝이 칼보다 조금 앞서 작은 원을 그리고, 손목이 따라 돌고, 손잡이가 지나갈 때 나머지 손가락이 벌어졌다 오므라듦
    const a = knife.spin + 0.9, sx = Math.sin(a), cy = -Math.cos(a), pass = (0.5 + 0.5 * Math.cos(knife.spin - 0.35)) ** 2, big = k * (1 + flick * 0.5), T = knife.time;
    h.p.x += (sx * 0.013 + Math.sin(T * 1.1) * 0.008) * big; h.p.y += (cy * 0.015 + Math.sin(T * 1.7) * 0.006 + flick * 0.022) * big; h.p.z += (Math.sin(a * 0.5) * 0.004 - flick * 0.02) * big;
    h.dir.x += (sx * 0.17 + Math.sin(T * 0.9) * 0.05) * big; h.dir.y += (cy * 0.15 + flick * 0.12) * big;
    h.palm.x += cy * 0.12 * big; h.palm.y += (sx * 0.2 - flick * 0.18) * big; // 손목 비틀기
    h.curl[0] += (0.1 + sx * 0.08) * k;
    for (let i = 1; i < 4; i++) h.curl[i] -= (pass * (0.4 - i * 0.05) + 0.05 * Math.sin(T * 2.3 + i)) * k;
    h.thumb = 0.75 - pass * 0.35 * k;
    h.dir.normalize(); h.palm.normalize();
  }
  // 발리송. roll: 손가락을 타고 도는 각도, shut: 날이 접힌 각도(0 펼침, π 접힘), bite: 반대쪽 손잡이가 날에 대해 접힌 각도, lift: 손에서 떠오른 높이, twist: 떠 있는 동안 옆으로 도는 각도
  // 우클릭을 누르고 있으면 COMBO를 되풀이하고, 놓으면 다음 쉬는 자리까지 부드럽게 느려지며 쥠
  const flip = { grip: new V3(0.014, 0.036, -0.006), lean: -0.35, roll: 0, shut: 0, bite: 0, lift: 0, twist: 0, move: null, t: 0, style: 0, last: 9, from: [0, 0, 0, 0, 0], tilt: 0, tiltV: 0, hand: 0, handV: 0, click: false };
  const BALI_HOLD = { p: new V3(0, 0, 0), dir: new V3(-0.6, 0.2, -0.78).normalize(), palm: new V3(-0.78, 0.05, 0.6).normalize(), curl: [0.72, 0.86, 0.92, 0.96], thumb: 0.7, out: 0.02 };
  // 시간표대로 움직이는 값들. { 이름: [시각, 값, 시각, 값, ...] } 을 끊기지 않는 곡선으로 이어 줌 (꼭대기를 넘어 출렁이지 않음)
  function motion(tracks, tosses = []) {
    const T = {};
    for (const k in tracks) {
      const a = tracks[k], n = a.length / 2, t = [], v = [], m = [];
      for (let i = 0; i < n; i++) { t.push(a[i * 2]); v.push(a[i * 2 + 1]); }
      for (let i = 0; i < n; i++) {
        if (!i || i === n - 1) { m.push(0); continue; }
        const h0 = t[i] - t[i - 1], h1 = t[i + 1] - t[i], d0 = (v[i] - v[i - 1]) / h0, d1 = (v[i + 1] - v[i]) / h1;
        m.push(d0 * d1 <= 0 ? 0 : 3 * (h0 + h1) / ((2 * h1 + h0) / d0 + (h1 + 2 * h0) / d1));
      }
      T[k] = { t, v, m };
    }
    return (k, x) => {
      if (k === 'lift') { for (const [a, b, h] of tosses) if (x > a && x < b) { const u = (x - a) / (b - a); return 4 * h * u * (1 - u); } return 0; } // 던져 올린 것은 포물선으로
      const c = T[k]; if (!c) return 0;
      const { t, v, m } = c; let i = 0; if (x <= t[0]) return v[0];
      while (i < t.length - 1 && x > t[i + 1]) i++;
      if (i === t.length - 1) return v[i];
      const h = t[i + 1] - t[i], u = (x - t[i]) / h, w = 1 - u;
      return w * w * ((1 + 2 * u) * v[i] + u * h * m[i]) + u * u * ((3 - 2 * u) * v[i + 1] - w * h * m[i + 1]);
    };
  }
  // 돌리기: roll과 twist는 바퀴 수, shut과 bite는 1이 다 접힌 것. hx, hy는 손의 자리, wr은 손목 비틀기, nod는 손끝 들기
  const COMBO = {
    end: 5.3, rest: [0.66, 1.5, 2.08, 2.86, 3.5, 4.22, 5.3],
    at: motion({
      //     접었다 펴기 두 번        손가락 타고 세 바퀴              던져서 두 바퀴   거꾸로 두 바퀴                   옆으로 던지기   빠르게 접었다 펴기              크게 휘돌리기
      roll: [0, 0, 0.6, 0, 0.92, 1, 1.18, 2, 1.44, 3, 1.52, 3.05, 2.02, 5, 2.16, 5.12, 2.5, 4, 2.8, 3, 2.96, 2.96, 3.46, 4, 3.56, 4, 4.16, 4, 4.5, 5, 4.76, 6, 5.02, 7, 5.3, 8],
      shut: [0, 0, 0.2, 1, 0.4, 0, 0.52, 0.55, 0.64, 0, 1.0, 0, 1.17, 0.7, 1.36, 0, 2.2, 0, 2.42, 0.85, 2.66, 0, 3.5, 0, 3.66, 1, 3.82, 0, 3.94, 0.6, 4.05, 0, 4.42, 0, 4.66, 1, 4.9, 0],
      bite: [0.03, 0, 0.23, 1, 0.45, 0, 0.55, 0.35, 0.66, 0, 1.04, 0, 1.22, 1, 1.42, 0, 2.24, 0, 2.48, 1, 2.72, 0, 3.52, 0, 3.7, 1, 3.88, 0, 3.98, 0.4, 4.1, 0, 4.46, 0, 4.72, 1, 4.98, 0],
      twist: [2.96, 0, 3.46, 1],
      hx: [0, 0, 0.2, 0.012, 0.42, -0.01, 0.92, 0.03, 1.2, -0.025, 1.5, 0.005, 2.05, 0, 2.5, -0.035, 2.8, 0.02, 3.2, 0, 3.66, 0.015, 3.85, -0.012, 4.2, 0.01, 4.55, -0.05, 4.95, 0.035, 5.3, 0],
      hy: [0, 0, 0.18, 0.014, 0.4, -0.012, 0.6, 0, 0.92, 0.018, 1.2, 0.006, 1.42, -0.032, 1.56, 0.03, 1.94, 0.012, 2.08, -0.028, 2.3, 0, 2.84, -0.03, 2.99, 0.03, 3.38, 0.01, 3.52, -0.026, 3.68, 0.012, 4.1, 0, 4.4, 0.03, 4.75, -0.012, 5.05, 0.022, 5.3, 0],
      wr: [0, 0, 0.2, -0.45, 0.42, 0.3, 0.56, -0.12, 0.7, 0, 0.95, 0.28, 1.22, -0.22, 1.5, 0, 2.1, 0, 2.45, 0.42, 2.75, -0.15, 3.0, 0, 3.5, 0, 3.67, -0.4, 3.85, 0.25, 4.2, 0, 4.5, 0.5, 4.9, -0.42, 5.3, 0],
      nod: [0, 0, 0.2, 0.12, 0.42, -0.08, 0.7, 0, 1.4, -0.14, 1.58, 0.16, 2.08, -0.1, 2.4, 0.05, 2.82, -0.14, 3.02, 0.16, 3.5, -0.08, 3.7, 0.1, 4.2, 0, 4.55, 0.14, 4.95, -0.06, 5.3, 0],
    }, [[1.52, 2.02, 0.15], [2.96, 3.46, 0.17]]),
  };
  const OPENING = { end: 0.62, at: motion({ roll: [0, 0, 0.24, 0, 0.58, 1], shut: [0, 1, 0.24, 0], bite: [0, 1, 0.05, 1, 0.3, 0], wr: [0, 0, 0.14, -0.4, 0.34, 0.2, 0.6, 0], hy: [0, 0, 0.16, 0.02, 0.4, -0.01, 0.6, 0] }) }; // 꺼낼 때: 튕겨 펼치고 한 바퀴
  // 공격. x 왼쪽, y 위, z 앞으로 내미는 거리, tip 팔째 숙이기, point 손안에서 날끝을 앞으로, turn 옆으로 돌리기, bank 손목 눕히기, free 손가락에 걸고 돌리는 정도
  const CUTS = [
    { end: 0.6, at: motion({ x: [0, 0, 0.035, -0.09, 0.15, 0.2, 0.25, 0.2, 0.42, 0], y: [0, 0, 0.035, 0.1, 0.15, -0.01, 0.25, -0.02, 0.42, 0], z: [0, 0, 0.035, 0.02, 0.1, 0.12, 0.2, 0.05, 0.4, 0], tip: [0, 0, 0.03, 0.05, 0.15, -0.3, 0.25, -0.3, 0.4, 0], turn: [0, 0, 0.035, -0.45, 0.15, 0.35, 0.25, 0.38, 0.42, 0], bank: [0, 0, 0.035, -0.5, 0.15, 0.25, 0.25, 0.25, 0.42, 0], point: [0, 0, 0.035, -0.1, 0.15, -0.6, 0.25, -0.6, 0.36, 0], roll: [0.24, 0, 0.56, 1], free: [0.2, 0, 0.27, 1, 0.5, 1, 0.58, 0], wr: [0.24, 0, 0.38, 0.3, 0.58, 0] }) }, // 오른쪽 위에서 왼쪽 아래로
    { end: 0.6, at: motion({ x: [0, 0, 0.04, 0.2, 0.16, -0.06, 0.26, -0.07, 0.42, 0], y: [0, 0, 0.04, -0.02, 0.16, 0.09, 0.26, 0.08, 0.42, 0], z: [0, 0, 0.04, 0.04, 0.11, 0.14, 0.22, 0.04, 0.4, 0], tip: [0, 0, 0.04, -0.3, 0.16, -0.1, 0.26, 0, 0.4, 0], turn: [0, 0, 0.04, 0.4, 0.16, -0.35, 0.26, -0.35, 0.42, 0], bank: [0, 0, 0.04, 0.5, 0.16, -0.25, 0.26, -0.3, 0.42, 0], point: [0, 0, 0.04, -0.6, 0.16, -0.5, 0.26, -0.3, 0.36, 0], roll: [0.24, 0, 0.56, -1], free: [0.2, 0, 0.27, 1, 0.5, 1, 0.58, 0], wr: [0.24, 0, 0.38, -0.3, 0.58, 0] }) }, // 되받아 왼쪽 아래에서 오른쪽 위로
    { end: 0.6, at: motion({ x: [0, 0, 0.035, -0.02, 0.12, 0.08, 0.22, 0.08, 0.4, 0], y: [0, 0, 0.035, -0.03, 0.12, 0.06, 0.22, 0.06, 0.4, 0], z: [0, 0, 0.035, -0.08, 0.12, 0.2, 0.2, 0.18, 0.4, 0], tip: [0, 0, 0.05, -0.2, 0.22, -0.25, 0.4, 0], turn: [0, 0, 0.12, -0.12, 0.22, -0.12, 0.4, 0], bank: [0, 0, 0.05, -0.35, 0.13, 0.1, 0.22, 0.3, 0.4, 0], point: [0, 0, 0.05, -0.85, 0.22, -0.85, 0.36, 0], shut: [0.26, 0, 0.38, 1, 0.52, 0], bite: [0.28, 0, 0.41, 1, 0.56, 0], free: [0.2, 0, 0.27, 1, 0.5, 1, 0.58, 0], wr: [0.26, 0, 0.38, -0.4, 0.58, 0] }) }, // 손목을 비틀며 찌르기
  ];
  // 센 공격: 뒤로 당기며 칼을 한 바퀴 돌리고, 깊이 찔러 비튼 다음, 뽑으면서 던져 돌려 받음
  const THRUST = { end: 1.14, at: motion({
    x: [0, 0, 0.05, -0.05, 0.14, 0.09, 0.32, 0.09, 0.5, 0], y: [0, 0, 0.05, 0.03, 0.14, 0.07, 0.32, 0.05, 0.5, 0], z: [0, 0, 0.05, -0.1, 0.14, 0.26, 0.2, 0.22, 0.3, 0.25, 0.5, 0], tip: [0, 0, 0.06, -0.15, 0.14, -0.25, 0.33, -0.25, 0.5, 0], turn: [0, 0, 0.05, -0.2, 0.14, -0.12, 0.32, -0.1, 0.5, 0], bank: [0, 0, 0.05, -0.6, 0.14, -0.1, 0.2, -0.1, 0.31, 0.45, 0.5, 0], point: [0, 0, 0.09, -0.9, 0.32, -0.9, 0.42, 0],
    roll: [0, 0, 0.1, 1, 0.42, 1, 0.52, 1.06, 1.0, 3], twist: [0.54, 0, 1.0, 1], shut: [0.38, 0, 0.47, 0.5, 0.56, 0], bite: [0.4, 0, 0.5, 0.5, 0.6, 0], free: [0, 0.4, 0.08, 0, 0.34, 0, 0.42, 1, 1.04, 1, 1.12, 0], hy: [0.42, 0, 0.5, -0.03, 0.6, 0.03, 0.96, 0.01, 1.03, -0.026, 1.14, 0], wr: [0.36, 0, 0.47, -0.3, 0.6, 0], nod: [0.44, 0, 0.62, 0.14, 1.03, -0.08, 1.14, 0],
  }, [[0.54, 1.0, 0.15]]) };
  function startFlip() {
    const f = flip; Object.assign(f, { roll: 0, shut: Math.PI, bite: Math.PI, lift: 0, twist: 0, move: OPENING, t: 0, tilt: 0, tiltV: 0, hand: 0, handV: 0, last: 9 }); knife.free = 1;
    if (knife.cut < 0.1) { f.move = null; f.shut = f.bite = knife.free = 0; } else knife.cut = 9; // 빠른 공격으로 꺼냈으면 바로 휘두름
  }
  function moveFlip(dt) {
    knife.cut += dt; knife.time += dt;
    const f = flip, t = knife.cut, TURN = Math.PI * 2, T = knife.time, near = (a) => Math.atan2(Math.sin(a), Math.cos(a)), was = f.roll, wasFold = f.shut + f.bite;
    if (t < f.last) { f.from = [near(f.roll), f.shut, f.bite, f.lift, near(f.twist)]; f.move = null; if (!knife.heavy) f.style = (f.style + 1) % CUTS.length; } // 새 공격: 돌리던 것을 바로 펼쳐서 꽉 쥠
    f.last = t;
    const cut = knife.heavy ? THRUST : CUTS[f.style], busy = t < cut.end;
    if (!busy && !f.move && mouse.hold && armed()) { f.move = COMBO; f.t = 0; }
    const now = busy ? cut : f.move; let at = () => 0, free = 0;
    if (busy) { const k = Math.exp(-45 * t), at0 = f.from; f.t = t; at = (n) => cut.at(n, t); [f.roll, f.shut, f.bite, f.lift, f.twist] = [at('roll') * TURN + at0[0] * k, Math.max(0, at('shut') * Math.PI + at0[1] * k), Math.max(0, at('bite') * Math.PI + at0[2] * k), at('lift') + at0[3] * k, at('twist') * TURN + at0[4] * k]; free = at('free'); }
    else if (now) {
      let step = dt;
      if (now === COMBO && !(mouse.hold && armed())) { // 놓았음: 쉬는 자리에 가까워질수록 느려짐
        f.stop ??= COMBO.rest.find((x) => x > f.t + 0.02) ?? COMBO.end;
        step = Math.min(dt * clamp((f.stop - f.t) * 6 + 0.3, 0.3, 1), f.stop - f.t);
      } else f.stop = null;
      f.t += step;
      if (now === COMBO && f.stop == null && f.t >= COMBO.end) f.t -= COMBO.end;
      const u = f.t; at = (n) => now.at(n, u); free = now === OPENING ? 1 - THREE.MathUtils.smoothstep(u, 0.5, 0.62) : 1;
      f.roll = at('roll') * TURN; f.shut = at('shut') * Math.PI; f.bite = at('bite') * Math.PI; f.lift = at('lift'); f.twist = at('twist') * TURN;
      if (now === OPENING ? u >= OPENING.end : f.stop != null && u >= f.stop - 1e-4) { f.move = f.stop = null; f.roll = f.twist = 0; }
    } else f.roll = f.shut = f.bite = f.lift = f.twist = 0;
    const fold = f.shut + f.bite; // 손잡이끼리 부딪히는 작은 쇳소리
    if ((fold < 0.12 || fold > TURN - 0.12) !== f.click) { f.click = !f.click; if (f.click) sound.play('clipin', { vol: 0.13, rate: 2.1, most: 2 }); }
    knife.free += (free - knife.free) * (1 - Math.exp(-(busy ? 45 : 14) * dt));
    // 손목과 손: 칼의 무게에 끌려 조금 늦게 따라가는 용수철
    if (dt > 0) {
      const vr = clamp(near(f.roll - was) / dt, -30, 30) * (f.lift > 0 ? 0 : 1), vs = clamp((fold - wasFold) / dt, -45, 45), n = Math.ceil(dt / 0.008), h = dt / n;
      for (let i = 0; i < n; i++) {
        f.tiltV += ((-vr * 0.009 - vs * 0.011 - f.tilt) * 260 - f.tiltV * 24) * h; f.tilt += f.tiltV * h;
        f.handV += ((Math.abs(vr) * 0.0008 + Math.abs(vs) * 0.0006 - f.hand) * 190 - f.handV * 19) * h; f.hand += f.handV * h;
      }
    }
    const h = knife.hold, k = knife.free;
    if (busy) knife.at.set(at('x'), at('y'), at('z')); else knife.at.set(0, 0, 0);
    knife.tip = -0.2 * (1 - k) + (busy ? at('tip') : 0); knife.turn = busy ? at('turn') : 0; knife.bank = busy ? at('bank') : 0; knife.point = busy ? at('point') : 0; knife.lean.set(knife.tip, knife.turn, knife.bank);
    for (const n of ['p', 'dir', 'palm']) h[n].copy(BALI_HOLD[n]).lerp(SPIN_HOLD[n], k);
    for (let i = 0; i < 4; i++) h.curl[i] = BALI_HOLD.curl[i] + (SPIN_HOLD.curl[i] - BALI_HOLD.curl[i]) * k;
    h.out = BALI_HOLD.out + (SPIN_HOLD.out - BALI_HOLD.out) * k;
    const a = f.roll, held = 1 - clamp(f.lift / 0.04, 0, 1), turning = Math.sin(a / 2) ** 2, pass = Math.max(turning * held, Math.sin(f.bite / 2) ** 2 * 0.6, (1 - held) * 0.95), wr = at('wr');
    h.p.x += (Math.sin(a) * 0.01 * held + Math.sin(T * 1.1) * 0.003 + f.tilt * 0.05 + at('hx')) * k; h.p.y += (f.hand + at('hy')) * k + Math.sin(T * 1.6) * 0.002; h.p.z -= f.hand * 0.4 * k;
    h.dir.x += (Math.sin(a) * 0.1 * held - f.tilt * 0.25 - at('hx') * 2.5) * k; h.dir.y += (f.hand * 2.2 + at('nod')) * k;
    h.palm.y += (f.tilt * 0.8 + wr) * k; h.palm.x += (Math.cos(a) * 0.05 * held + Math.abs(wr) * 0.12) * k; // 손목 비틀기
    h.curl[0] += (0.1 + Math.sin(a) * 0.07 * held - (1 - held) * 0.08) * k;
    for (let i = 1; i < 4; i++) h.curl[i] -= pass * (0.4 - i * 0.055) * k; // 손잡이가 지나가거나 칼이 떠 있을 때 손가락이 벌어졌다 오므라듦
    h.thumb = BALI_HOLD.thumb + (0.75 - Math.max(turning * held, 1 - held) * 0.45 - BALI_HOLD.thumb) * k; // 도는 동안 엄지를 비켜 줌
    h.dir.normalize(); h.palm.normalize();
  }
  const isBomb = (id) => id === 'grenade' || id === 'flashbang';
  const palmM = new THREE.Matrix4(), palmTurn = new THREE.Matrix4();
  function inPalm(g, rig) { // 수류탄을 손바닥에 쥠
    rig.aim.updateMatrix(); rig.palm('R', palmM).premultiply(palmTurn.copy(rig.aim.matrix).invert());
    palmM.decompose(g.position, g.quaternion, one);
  }
  function putKnife(g, rig, parent) { // 칼을 손가락에 끼움
    if (g.userData.flip) { // 발리송: 손가락에 닿은 채로 돌고, 날과 반대쪽 손잡이는 핀을 따라 따로 돎
      const f = flip, d = g.userData.flip;
      rig.knife(0, knife.free, knifeM).multiply(palmTurn.makeRotationY(f.twist)).multiply(palmTurn.makeRotationX(f.roll + (f.lean + knife.point) * (1 - knife.free))).multiply(palmTurn.makeTranslation(f.grip.x * (1 - knife.free), f.grip.y + (0.024 - f.grip.y) * knife.free, f.grip.z + (0.017 - f.grip.z) * knife.free));
      d.blade.rotation.x = f.shut; d.bite.rotation.x = f.bite;
      knifeM.elements[13] += f.lift; knifeM.premultiply(tmpM.copy(parent).invert());
    } else rig.knife(knife.spin, knife.free, knifeM).premultiply(tmpM.copy(parent).invert());
    knifeM.decompose(g.position, g.quaternion, one);
  }
  const tmpM = new THREE.Matrix4();
  const GRIP = { // 벽을 짚는 손
    right: { p: new V3(), dir: new V3(-0.08, 1, -0.12).normalize(), palm: new V3(-0.1, -0.1, -1).normalize(), curl: [0.5, 0.52, 0.55, 0.6], thumb: 0.25, out: 0 },
    left: { p: new V3(), dir: new V3(0.08, 1, -0.12).normalize(), palm: new V3(0.1, -0.1, -1).normalize(), curl: [0.5, 0.52, 0.55, 0.6], thumb: 0.25, out: 0 },
  };
  const SHUT = [0.76, 0.8, 0.82, 0.84], OPEN = [0.28, 0.3, 0.33, 0.36], ladderQ = new THREE.Quaternion();
  const GRAB = { // 사다리 가로대를 잡는 손
    right: { p: new V3(), dir: new V3(-0.1, 0.94, -0.34).normalize(), palm: new V3(0, -0.34, -0.94), curl: SHUT, thumb: 0.7, out: 0.022 },
    left: { p: new V3(), dir: new V3(0.1, 0.94, -0.34).normalize(), palm: new V3(0, -0.34, -0.94), curl: SHUT, thumb: 0.7, out: 0.022 },
  };
  function poseClimb() { // 1인칭에서 벽을 타는 두 손
    const m = Math.sin(player.climbPhase || 0), over = player.mantle ? player.mantle.t : 0, turn = (player.wallYaw || 0) - player.yaw, rig = viewArms[character.id], M = holding();
    if (M && !over) { // 맵의 사다리: 손이 가로대를 잡고 그 자리에 있음
      const c = camera.position, dx = M.x - c.x, dz = M.z - c.z, far = dx * M.fx + dz * M.fz + (M.wood ? 0.33 : 0.36), side = -dx * M.fz + dz * M.fx;
      viewGun.position.set(0, 0, 0); viewGun.quaternion.copy(camera.quaternion).invert().multiply(ladderQ.setFromAxisAngle(UP, M.yaw));
      for (const [g, s] of [[GRAB.right, 1], [GRAB.left, -1]]) { const h = window.rungAt(player.pos.y - M.y0, 1.74, s > 0 ? 0 : 1, M.gap); g.out = M.wood ? 0.042 : 0.026; g.p.set(side + s * 0.13, player.pos.y + h.y - c.y + (M.wood ? 0.004 : 0.002), -far + 0.012 + h.off); g.curl = h.off > 0.03 ? OPEN : SHUT; }
      viewGun.updateMatrix(); viewM.copy(rig.group.matrix.compose(rig.group.position, rig.group.quaternion, rig.group.scale)).invert().multiply(viewGun.matrix); rig.view(GRAB.right, GRAB.left, viewM); return;
    }
    viewGun.rotation.set(-player.pitch * 0.85, 0, 0); viewGun.position.set(-clamp(Math.sin(turn), -0.5, 0.5) * 0.15, 0, 0);
    GRIP.right.p.set(0.17, -0.03 + m * 0.13 - over * 0.55, -0.36 + over * 0.05); GRIP.left.p.set(-0.17, -0.03 - m * 0.13 - over * 0.55, -0.36 + over * 0.05);
    viewGun.updateMatrix();
    viewM.copy(rig.group.matrix.compose(rig.group.position, rig.group.quaternion, rig.group.scale)).invert().multiply(viewGun.matrix);
    rig.view(GRIP.right, GRIP.left, viewM);
  }
  // 1인칭 수류탄: 왼손으로 핀 고리를 잡고 있다가 뽑고, 오른팔을 뒤로 젖혔다가 앞으로 던짐
  // [시간, 손의 이동 x y z, 기울기 x y z, 왼손이 떨어진 정도]
  const BOMB = [[0, 0, 0, 0, 0, 0, 0, 0], [0.12, 0.01, 0.005, 0.01, 0, 0.05, -0.08, 0.55], [0.22, 0.075, 0.1, 0.1, 0.7, 0, -0.3, 1], [0.29, 0.06, 0.15, 0.04, 0.5, 0, -0.2, 1], [0.36, -0.03, 0.07, -0.2, -0.5, 0.1, 0.1, 1], [0.46, -0.08, -0.16, -0.12, -0.8, 0.15, 0.2, 1], [0.6, -0.05, -0.46, 0.02, -0.7, 0.1, 0.1, 1], [0.78, 0, -0.36, 0.02, -0.4, 0, 0, 1], [1, 0, 0, 0, 0, 0, 0, 0]];
  const PIN = { p: new V3(), dir: new V3(0.86, 0.22, -0.46).normalize(), palm: new V3(-0.1, -0.75, 0.65).normalize(), curl: [0.5, 0.85, 1.05, 1.1], thumb: 0.7, out: 0.022, along: 0.92 };
  function poseBomb(t, g, show) {
    let i = 0; while (i < BOMB.length - 2 && BOMB[i + 1][0] <= t) i++;
    const a = BOMB[i], b = BOMB[i + 1], u = clamp((t - a[0]) / (b[0] - a[0]), 0, 1), s = u * u * (3 - 2 * u), v = (k) => a[k] + (b[k] - a[k]) * s;
    g.position.x += v(1); g.position.y += v(2); g.position.z += v(3); g.rotation.x += v(4); g.rotation.y += v(5); g.rotation.z += v(6);
    const off = v(7);
    PIN.p.set(-0.05 - off * 0.15, 0.05 - off * off * 0.34, -0.004 + off * 0.12);
    return off > 0.98 || show > 0.05 ? null : PIN;
  }
  function poseView(id, dip) {
    const t = performance.now() / 1000, step = player.step || 0, g = viewWeapons[id], k = g.userData;
    const show = Math.sin(inspect / 1.6 * Math.PI), bomb = isBomb(id), T = bomb && toss && toss.w.look === id ? toss.t : 0;
    const big = LONG_GUNS.includes(id), aim = k.sight && !weapon.alt && weapon.slot < 3 ? aimBlend : 0;
    const at = id === 'minigun' ? [0.2, -0.36, -0.46] : id === 'rpg' ? [0.17, -0.17, -0.52] : big ? [0.12, -0.195, -0.34] : HAND_GUNS.includes(id) ? [0.125, -0.15, -0.47] : id === 'karambit' ? [0.13, -0.14, -0.42] : id === 'balisong' ? [0.13, -0.17, -0.42] : swings[id] ? [0, 0, 0] : [0.17, -0.15, -0.4];
    viewGun.position.set(at[0] * (1 - aim) + Math.sin(player.walk) * 0.009 * step, at[1] * (1 - aim) - ((k.sight || 0) + 0.004) * aim + Math.abs(Math.cos(player.walk)) * 0.011 * step + Math.sin(t * 1.7) * 0.0016 - dip * 0.07 - player.lag * 0.028 * (1 - aim * 0.7) + player.bob * 0.16 * (1 - aim * 0.7), at[2] + (big ? -0.06 : -0.1) * aim + recoil * 0.045);
    viewGun.rotation.set(player.lag * -0.06 * (1 - aim) + player.bob * 0.5 * (1 - aim) + recoil * 0.055 * (1 - aim * 0.6) - dip * (id === 'rpg' ? 0.08 : 0.35) + show * 0.25, show * 0.9 + (big ? 0.02 : 0.035) * (1 - aim), dip * 0.35 + show * 0.35);
    const loose = 1 - aim * 0.93; // 조준하면 거의 흔들리지 않음
    viewGun.rotation.y += drag.x * loose; viewGun.rotation.x += drag.y * loose; viewGun.rotation.z += (drag.x * 0.5 - drag.side * 0.045) * loose; viewGun.position.x += (drag.x * 0.16 - drag.side * 0.006) * loose; viewGun.position.y -= drag.y * 0.12 * loose;
    viewGun.position.x -= show * 0.05;
    const low = draw * draw * (3 - 2 * draw);
    if (id === 'karambit' || id === 'balisong') {
      viewGun.position.x -= knife.at.x; viewGun.position.y += knife.at.y; viewGun.position.z -= knife.at.z;
      viewGun.rotation.x += knife.tip; viewGun.rotation.y += knife.turn; if (id === 'balisong') viewGun.rotation.z += knife.bank;
    }
    let hold = id === 'karambit' || id === 'balisong' ? { right: knife.hold, left: null } : swings[id] ? swings[id].s.hold : k.hold;
    if (id === 'fist') {
      hold = FIST;
      viewGun.rotation.set(show * 0.4 + drag.y * 0.7, drag.x * 0.7, show * 0.6 - drag.side * 0.03); viewGun.position.set(0, Math.sin(player.walk) * 0.008 * step, 0);
      const R = jabHand > 0 ? punch : 0, L = jabHand > 0 ? 0 : punch; // 한 손이 나가면 다른 손은 턱 쪽으로 당김
      FIST.right.p.set(0.15 - R * 0.12 + L * 0.02, -0.14 + R * 0.09 - L * 0.02, -0.43 - R * 0.24 + L * 0.07);
      FIST.left.p.set(-0.12 + L * 0.1, -0.13 + L * 0.085, -0.47 - L * 0.2 + R * 0.07);
    } else if (hold.left && dip) hold = { right: hold.right, left: { ...hold.left, p: hold.left.p.clone().add(new V3(-0.02 * dip, -0.13 * dip, 0.14 * dip)) } }; // 재장전할 때 왼손이 내려갔다 올라옴
    else if (hold.help && dip > 0.03) { const w = clamp(dip * 1.7, 0, 1), k = 1 - w * w * (3 - 2 * w), p = hold.help.p; hold = { right: hold.right, left: { ...hold.help, p: new V3(p.x - 0.012 - 0.16 * k, p.y - 0.085 - 0.42 * k, p.z + 0.02 + 0.12 * k) } }; } // 권총 재장전: 왼손이 아래에서 올라와 탄창을 끼움
    spent += (((bomb ? !toss : id === 'freeze') && ammo[loadout[3].id] <= 0 ? 1 : 0) - spent) * 0.15; // 던지고 나면 빈손을 내림
    viewGun.position.y -= spent * 0.32 + low * 0.24; viewGun.rotation.x -= low * 0.55; viewGun.rotation.z += low * 0.2;
    if (bomb) hold = { right: k.hold.right, left: poseBomb(T, viewGun, show) };
    if (k.rocket) k.rocket.visible = ammo.rpg > 0 || dip > 0.6;
    viewGun.updateMatrix();
    const rig = viewArms[character.id];
    viewM.copy(rig.group.matrix.compose(rig.group.position, rig.group.quaternion, rig.group.scale)).invert().multiply(viewGun.matrix);
    if (swings[id]) { const s = swings[id].s; g.position.copy(s.p); g.quaternion.copy(s.q); g.updateMatrix(); viewM.multiply(g.matrix); }
    rig.view(hold.right, hold.left, viewM);
    if (id === 'karambit' || id === 'balisong') putKnife(g, rig, viewM);
  }

  // 달리는 좀비의 덮치기: 몸을 웅크렸다가(0.4초) 그때 내가 있던 쪽으로 몸을 날림. 옆으로 비키거나 뛰어넘으면 비틀거려서 빈틈이 생김
  function pounce(e, d, dx, dz, dt, now, free) {
    const p = e.pounce;
    if (!p) {
      if (!free || e.type !== 'runner' || e.up || e.swing > 0 || e.toss > 0 || e.cool > 0 || e.trip > 0 || e.stagger > 0.3 || d < 2.6 || d > 4 || player.pos.y > 1 || !openWay(e.pos, player.pos, d) || !mayHit(now, e)) return false;
      e.pounce = { t: 0, x: dx / d, z: dz / d, hit: false }; e.cry = 0.9; sound.play('growl', { vol: 1, rate: 1.3 + e.seed * 0.15, from: heard(e.pos) });
      return true;
    }
    if (!free) { e.pounce = null; e.cool = 1; return false; }
    const was = p.t; p.t += dt;
    if (p.t < 0.32) { p.x = dx / d; p.z = dz / d; }
    if (was < 0.4 && p.t >= 0.4) { fire.dust(tmp.set(e.pos.x, 0.05, e.pos.z), 0.6, 4); sound.play('swing', { vol: 0.45, rate: 0.7, from: heard(e.pos) }); }
    if (p.t > 0.4 && p.t < 0.87) {
      const v = d < 1 && p.hit ? 1 : 7.2; e.pos.x += p.x * v * dt; e.pos.z += p.z * v * dt;
      if (!p.hit && d < 1.25 && player.pos.y < 1 && inReach(e.pos)) { p.hit = true; hurtPlayer(ENEMY_TYPES.runner.damage, e.pos); }
    }
    if (was < 0.85 && p.t >= 0.85) { fire.dust(tmp.set(e.pos.x, 0.05, e.pos.z), 0.6, 4); sound.play('land', { vol: 0.5, rate: 0.85, from: heard(e.pos) }); if (!p.hit) { e.stagger = 1; e.tilt = -0.5; e.nod = 0.3; } }
    if (p.t >= 1.15) { e.pounce = null; e.cool = p.hit ? 1.4 : 1.6; }
    return true;
  }
  function updateEnemies(dt) {
    pathTimer -= dt;
    if (pathTimer <= 0) { pathTimer = 0.25; updatePaths(blocked, dist); if ((sideTurn = !sideTurn) && !duel) updateSidePaths(); if (boss) updatePaths(blockedBig, distBig); }
    const now = performance.now() / 1000;
    updatePerch(dt); updateClimbers(dt);
    for (const e of [...enemies]) {
      if (e === boss) { updateBoss(e, dt); if (state !== 'play') return; continue; }
      if (e.net) { updateCrew(e, dt); continue; }
      if (e === rival) { updateRival(e, dt); continue; }
      if (e.up && climbUp(e, dt, now)) { if (state !== 'play') return; continue; }
      if (e.ill) { updatePatient(e, dt, now); if (state !== 'play') return; continue; }
      const info = ENEMY_TYPES[e.type];
      const dx = player.pos.x - e.pos.x, dz = player.pos.z - e.pos.z, d = Math.hypot(dx, dz) || 0.001;
      if (e.rise > 0) { // 두 팔부터 땅을 뚫고 나옴
        if (e.freeze > 0 || e.lift > 0 || e.shove) e.rise = 0; else e.rise -= dt;
        const u = 1 - Math.max(0, e.rise) / RISE;
        e.pos.y = e.rise > 0 ? -1.8 * (1 - THREE.MathUtils.smoothstep(u, 0, 0.92)) : 0;
        if (u < 0.85 && d < 32 && Math.random() < dt * 9) fire.dust(tmp.set(e.pos.x, 0.05, e.pos.z), 0.7, 2);
        e.group.rotation.y = Math.atan2(-dx, -dz) + (e.seed - 0.5) * 0.8;
        e.rig.zombie({ phase: e.walk, runner: false, attack: 0.5 * (1 - u), seed: e.seed, time: now, stagger: 0, cry: 1 });
        e.head.copy(e.rig.pos('Head')).add(HEAD_UP).applyAxisAngle(UP, e.group.rotation.y).add(e.pos);
        e.flash -= dt; e.main.emissive.setHex(e.flash > 0 && !(e.fire > 0) ? 1 : 0);
        continue;
      }
      const move = approach(e, tmp, d, dt), floating = updateLift(e, dt);
      e.stagger = Math.max(0, e.stagger - dt * 2.5); e.numb = Math.max(0, (e.numb || 0) - dt);
      e.cool -= dt;
      let speed = info.speed * (0.85 + e.seed * 0.3) * (1 - e.stagger * 0.8);
      if (e.type === 'walker') speed *= (1 + 0.38 * Math.sin(e.walk - 0.6)) / 0.92; // 덜컥 내딛고 질질 끎. 평균 빠르기는 그대로
      const close = grasp(e.pos, d, 1.9) && inReach(e.pos); // 벽 너머가 아니라 정말 가까이 있음
      if ((d < 1.25 && close && !e.up) || e.swing > 0) speed *= 0.15;
      if (e.trip > 0) { e.trip -= dt; speed *= 0.45; } // 다리를 맞으면 무릎이 꺾임
      const lobbing = !e.up && canLob(e, d, dt);
      if (lobbing || e.toss > 0) speed = 0;
      const frozen = e.freeze > 0, blind = e.blind > 0;
      if (frozen && (e.freeze -= dt) <= 0) thaw(e);
      e.blind = Math.max(0, (e.blind || 0) - dt);
      e.slow = Math.max(0, (e.slow || 0) - dt);
      if (e.slow > 0) speed *= 0.5;
      if (blind) { // 앞을 못 보고 헤맴
        e.wander += rand(-4, 4) * dt;
        move.x = Math.sin(e.wander); move.z = Math.cos(e.wander);
        speed *= 0.6;
      }
      if (pounce(e, d, dx, dz, dt, now, !floating && !frozen && !blind && !lobbing)) { if (state !== 'play') return; speed = 0; }
      if (floating || frozen) speed = 0;
      if (e.shove) { e.pos.addScaledVector(e.shove, dt); e.shove.multiplyScalar(Math.exp(-4 * dt)); }
      e.pos.x += move.x * speed * dt;
      e.pos.z += move.z * speed * dt;
      for (const o of enemies) { // 좀비끼리 겹치지 않기
        if (o === e) continue;
        const ox = e.pos.x - o.pos.x, oz = e.pos.z - o.pos.z, od = Math.hypot(ox, oz);
        if (od > 0.001 && od < 0.8) { e.pos.x += ox / od * (0.8 - od) * 0.5; e.pos.z += oz / od * (0.8 - od) * 0.5; }
      }
      const px = e.pos.x - player.pos.x, pz = e.pos.z - player.pos.z, pd = Math.hypot(px, pz);
      if (pd > 0.001 && pd < 1.05 && Math.abs(player.pos.y - e.pos.y) < 1.7) { const k = Math.min(1.05 - pd, 4 * dt); e.pos.x += px / pd * k; e.pos.z += pz / pd * k; } // 얼굴이 화면 안으로 파고들지 않게
      pushOut(e.pos, 0.45);

      // 천천히 몸을 돌림
      const want = frozen ? e.group.rotation.y : e.pounce ? Math.atan2(-e.pounce.x, -e.pounce.z) : (d < 3 || lobbing || e.toss > 0) && !blind ? Math.atan2(-dx, -dz) : Math.atan2(-move.x, -move.z), r = e.group.rotation;
      r.y += Math.atan2(Math.sin(want - r.y), Math.cos(want - r.y)) * (1 - Math.exp(-7 * dt));

      // 높은 곳에 있는 나에게 돌 던지기
      if (floating || frozen || blind) e.toss = 0;
      else if (e.toss > 0) {
        e.toss += dt;
        if (!e.threw && e.toss > 0.5) { e.threw = true; const from = e.rig.pos('R_Hand').clone().applyAxisAngle(UP, r.y).add(e.pos); throwJar(from, 8, false, 0, 1); }
        if (e.toss > 1.2) { e.toss = 0; e.cool = rand(2.6, 4.2); }
      } else if (lobbing && e.cool <= 0 && e.stagger < 0.3 && now - lastStone > 0.9) {
        lastStone = now; e.toss = 0.001; e.threw = false; e.cry = 0.6; sound.play('growl', { vol: 0.8, rate: 0.95 + e.seed * 0.2, from: heard(e.pos) });
        if (!toldStone) { toldStone = true; message('높은 곳에 오래 있으면 돌을 던져요!', 2); }
      }
      // 가까이 오면 팔을 뻗어 할큄
      if (!floating && !frozen && !blind && !e.pounce && grasp(e.pos, d, 1.5) && close && e.swing <= 0 && e.cool <= 0 && player.pos.y < 2.25 && mayHit(now, e)) { e.swing = 0.8; e.hit = false; e.cry = 0.7; sound.play('growl', { vol: 0.95, rate: 0.9 + e.seed * 0.2, from: heard(e.pos) }); }
      if (e.swing > 0) {
        e.swing -= dt;
        if (!e.hit && e.swing < 0.45) {
          e.hit = true;
          if (close && player.pos.y < 2.25) hurtPlayer(info.damage, e.pos);
          if (state !== 'play') return;
        }
        if (e.swing <= 0) e.cool = 0.5;
      }
      e.voice -= dt;
      if (e.voice <= 0) { e.voice = rand(3, 8); e.cry = 1.2; sound.play('moan', { vol: 0.8, rate: 0.85 + e.seed * 0.25, from: heard(e.pos) }); }
      if (e.type === 'runner' && !e.screamed && d < 14 && !frozen) { e.screamed = true; e.cry = 1.3; sound.play('scream', { vol: 1, from: heard(e.pos) }); } // 달려들 때 울부짖음
      e.cry = Math.max(0, (e.cry || 0) - dt);

      if (floating) e.stagger = Math.max(e.stagger, 0.6);
      // 가까워지면 고개를 돌려 나를 노려봄. 뒤에서 다가오면 낮게 그르렁거림
      const turnTo = Math.atan2(-dx, -dz) - r.y, stare = d < 13 && !blind && !frozen ? clamp(Math.atan2(Math.sin(turnTo), Math.cos(turnTo)), -1.15, 1.15) : 0;
      if (!frozen) e.look = (e.look || 0) + (stare - (e.look || 0)) * (1 - Math.exp(-4 * dt));
      if (d > 8) e.near = false;
      else if (d < 4.5 && !e.near) { e.near = true; if (!frozen && !blind && (-Math.sin(player.yaw) * -dx - Math.cos(player.yaw) * -dz) < 0) sound.play('growl', { vol: 0.75, rate: 0.72 + e.seed * 0.12, from: heard(e.pos) }); }
      e.walk += dt * (frozen ? 0 : floating ? 5 : 1) * (speed * (e.type === 'runner' ? 2.6 : 3) + 0.6);
      e.went = (e.went || 0) + (floating ? 2.2 : speed) * dt;
      if (!e.stood) { e.stood = true; e.rig.keep(); }
      if (e.rig.mix) e.rig.mix.k += dt / 0.3; // 기어 나온 자세에서 걷는 자세로 부드럽게
      if (!frozen || !e.iced) e.rig.undead({ far: e.went, speed: floating ? 2.2 : speed, runner: e.type === 'runner', strike: e.swing > 0 ? 1 - e.swing / 0.8 : 0, seed: e.seed, time: now, stagger: e.stagger, jolt: e.jolt || 0, tilt: e.tilt, nod: e.nod, trip: Math.max(0, e.trip || 0), tripSide: e.tripSide, numb: e.numb || 0, numbSide: e.numbSide, toss: e.toss || 0, leap: e.pounce ? e.pounce.t : 0, look: e.look || 0, cry: Math.min(1, e.cry * 2) });
      e.iced = frozen;
      if (!floating && !frozen && speed > 0.2 && e.rig.stepped() && d < 16) footstep(e.pos, e.type === 'runner' ? 0.5 : 0.36, e.type === 'runner' ? 0.95 : 0.78, heard(e.pos)); // 다가오는 발소리
      e.rig.crown(e.head).applyAxisAngle(UP, r.y).add(e.pos);
      e.flash -= dt;
      if (frozen && e.flash <= 0) e.rig.glow(0x1f6f9e); else e.main.emissive.setHex(e.flash > 0 && !(e.fire > 0) ? 1 : 0);
    }
  }
  // ---------- 정신병원의 사람들 ----------
  // 좀비와 다른 점: 걷다가 우뚝 멈춰 웃고, 갑자기 뛰어오고, 덮치고, 약병을 던짐
  const VOICE = { laugh: [['laugh2', 'laugh3'], ['laugh1']], sob: [['sob2'], ['sob1', 'sob3']], shriek: [['shriek2', 'shriek3', 'shriek4'], ['shriek1', 'shriek5']], grunt: [['grunt1', 'grunt2', 'grunt3'], ['shriek1']], whisper: [['whisper1', 'whisper2'], ['whisper1', 'whisper2']], pant: [['pant1'], ['sob3']] };
  function speak(e, what, vol = 1) { const l = VOICE[what][e.ill === 2 ? 1 : 0]; sound.play(l[Math.floor(Math.random() * l.length)], { vol, rate: 0.93 + e.seed * 0.14, vary: 0.04, most: 2, from: heard(e.pos) }); }
  function updatePatient(e, dt, now) {
    const info = ENEMY_TYPES[e.type], dx = player.pos.x - e.pos.x, dz = player.pos.z - e.pos.z, d = Math.hypot(dx, dz) || 0.001, r = e.group.rotation, runner = e.type === 'runner';
    const finish = () => { e.rig.crown(e.head).applyAxisAngle(UP, r.y).add(e.pos); e.flash -= dt; if (e.freeze > 0 && e.flash <= 0) e.rig.glow(0x1f6f9e); else e.main.emissive.setHex(e.flash > 0 && !(e.fire > 0) ? 1 : 0); };
    if (e.kind === 'crawl') e.rise = 0;
    if (e.rise > 0) { // 웅크리고 있다가 일어남
      if (e.freeze > 0 || e.lift > 0 || e.shove) e.rise = 0; else e.rise -= dt;
      if (e.rise > 0) { if (!e.woke) { e.woke = true; r.y = Math.atan2(-dx, -dz) + rand(-1, 1); } e.rig.patient({ kind: e.kind, far: 0, speed: 0, act: { name: 'getup', t: 1 - e.rise / 1.5 }, seed: e.seed, time: now, scream: 0, grin: 0.6 }); finish(); return; }
    }
    const move = approach(e, tmp, d, dt), floating = updateLift(e, dt), frozen = e.freeze > 0, blind = e.blind > 0, low = player.pos.y < 2.25;
    e.stagger = Math.max(0, e.stagger - dt * 2.5); e.numb = Math.max(0, (e.numb || 0) - dt); e.cool -= dt;
    if (frozen && (e.freeze -= dt) <= 0) thaw(e);
    e.blind = Math.max(0, (e.blind || 0) - dt); e.slow = Math.max(0, (e.slow || 0) - dt);
    e.still = Math.max(0, e.still - dt); e.rush = Math.max(0, e.rush - dt); e.cry = Math.max(0, (e.cry || 0) - dt); e.fun = Math.max(0, e.fun - dt);
    const free = !floating && !frozen && !blind, eye = d < 16 && free ? canSee(tmp2.set(e.pos.x, 1.3, e.pos.z), tmp3.set(player.pos.x, player.pos.y + 1.2, player.pos.z)) : false;
    // 갑자기 멈췄다가 뛰어옴
    if (free && !e.act && !runner && e.kind !== 'crawl' && d > 4 && d < 15 && eye && (e.plan -= dt) <= 0) { e.plan = rand(6, 12); e.still = rand(0.7, 1.3); e.rush = e.still + rand(1.2, 1.9); e.fun = e.still + 0.4; speak(e, 'laugh', 0.95); }
    if (free && runner && !e.screamed && d < 15 && eye) { e.screamed = true; e.act = { name: 'yell', t: 0, end: 0.55 }; e.cry = 1.1; speak(e, 'shriek', 1); }
    let speed = info.speed * (0.85 + e.seed * 0.3) * (1 - e.stagger * 0.8) * (e.rush > 0 && !e.still ? 1.8 : 1);
    if (e.still > 0 || (e.act && e.act.name === 'yell')) speed = 0;
    const close = grasp(e.pos, d, 1.9) && inReach(e.pos);
    if ((d < 1.25 && close && !e.up) || (e.act && e.act.name !== 'yell')) speed *= 0.15;
    if (e.slow > 0) speed *= 0.5;
    if (e.trip > 0) { e.trip -= dt; speed *= 0.45; }
    if (blind) { e.wander += rand(-4, 4) * dt; move.x = Math.sin(e.wander); move.z = Math.cos(e.wander); speed *= 0.6; }
    if (floating || frozen) speed = 0;
    if (e.shove) { e.pos.addScaledVector(e.shove, dt); e.shove.multiplyScalar(Math.exp(-4 * dt)); }
    // 공격: 가까우면 찌르기, 조금 멀면 덮치기, 더 멀면 약병 던지기
    if (free && !e.act && !e.still && e.cool <= 0 && low) {
      if (grasp(e.pos, d, 1.5) && close) { if (mayHit(now, e)) { e.act = { name: 'stab', t: 0 }; e.cry = 0.7; speak(e, 'grunt', 0.95); } }
      else if ((runner || e.rush > 0) && e.kind !== 'crawl' && d > 2.3 && d < 4.2 && eye && player.pos.y < 1 && mayHit(now, e)) { e.act = { name: 'leap', t: 0, x: dx / d, z: dz / d }; e.cry = 0.8; speak(e, 'shriek', 0.9); }
      else if (e.thrower && d > 5 && d < 13 && eye) { e.act = { name: 'hurl', t: 0 }; e.fun = 1; }
    }
    if (e.act && !floating && !frozen) {
      const a = e.act; a.t += dt / e.rig.playTime(a.name);
      if (a.name === 'stab' && !a.hit && a.t > 0.5) { a.hit = true; if (close && low) { hurtPlayer(info.damage, e.pos); if (state !== 'play') return; } }
      if (a.name === 'leap') { if (a.t > 0.18 && a.t < 0.85) { e.pos.x += a.x * 6 * dt; e.pos.z += a.z * 6 * dt; } if (!a.hit && a.t > 0.3 && a.t < 0.9 && d < 1.3 && close && player.pos.y < 1) { a.hit = true; hurtPlayer(info.damage, e.pos); if (state !== 'play') return; } }
      if (a.name === 'hurl' && !a.hit && a.t > 0.5) { a.hit = true; throwJar(e.head.clone(), 8, false); }
      if (a.t >= (a.end || 1)) { e.act = null; e.cool = { stab: 0.45, leap: 1.6, hurl: 3.5, yell: 0 }[a.name]; }
    } else if (floating || frozen) e.act = null;
    e.pos.x += move.x * speed * dt; e.pos.z += move.z * speed * dt;
    for (const o of enemies) { if (o === e) continue; const ox = e.pos.x - o.pos.x, oz = e.pos.z - o.pos.z, od = Math.hypot(ox, oz); if (od > 0.001 && od < 0.8) { e.pos.x += ox / od * (0.8 - od) * 0.5; e.pos.z += oz / od * (0.8 - od) * 0.5; } }
    const px = e.pos.x - player.pos.x, pz = e.pos.z - player.pos.z, pd = Math.hypot(px, pz);
    if (pd > 0.001 && pd < 1.05 && Math.abs(player.pos.y - e.pos.y) < 1.7) { const k = Math.min(1.05 - pd, 4 * dt); e.pos.x += px / pd * k; e.pos.z += pz / pd * k; }
    pushOut(e.pos, 0.45);
    const want = frozen ? r.y : (d < 3 || e.still > 0 || e.act) && !blind ? Math.atan2(-dx, -dz) : Math.atan2(-move.x, -move.z);
    r.y += Math.atan2(Math.sin(want - r.y), Math.cos(want - r.y)) * (1 - Math.exp(-(e.rush > 0 || runner ? 10 : 7) * dt));
    // 웃음, 흐느낌, 속삭임
    if ((e.voice -= dt) <= 0 && !frozen) { e.voice = rand(4, 10); const w = d < 6 ? any(['whisper', 'pant', 'laugh']) : any(['laugh', 'sob', 'sob', 'whisper', 'shriek']); if (w === 'laugh') e.fun = 1.8; if (w === 'shriek') e.cry = 1; speak(e, w, 0.75); }
    if (d > 8) e.near = false; else if (d < 4.5 && !e.near) { e.near = true; if (free && (-Math.sin(player.yaw) * -dx - Math.cos(player.yaw) * -dz) < 0) speak(e, 'whisper', 1); } // 등 뒤에서 속삭임
    if (floating) e.stagger = Math.max(e.stagger, 0.6);
    const turnTo = Math.atan2(-dx, -dz) - r.y, stare = d < 14 && !blind && !frozen ? clamp(Math.atan2(Math.sin(turnTo), Math.cos(turnTo)), -1.15, 1.15) : 0;
    if (!frozen) e.look = (e.look || 0) + (stare - (e.look || 0)) * (1 - Math.exp(-5 * dt));
    const pace = floating ? 2.2 : speed; e.went = (e.went || 0) + pace * dt;
    if (!frozen || !e.iced) e.rig.patient({ kind: e.rush > 0 && !e.still && e.kind !== 'crawl' ? 'dash' : e.kind, far: e.went, speed: pace, act: e.act, look: e.look || 0, jolt: e.jolt || 0, tilt: e.tilt, nod: e.nod, trip: Math.max(0, e.trip || 0), tripSide: e.tripSide, numb: e.numb || 0, numbSide: e.numbSide, stagger: e.stagger, scream: Math.min(1, e.cry * 2), grin: Math.min(1, e.fun * 2), seed: e.seed, time: now });
    if (e.rig.mix) e.rig.mix.k += dt / 0.3;
    e.iced = frozen;
    if (!floating && !frozen && speed > 0.2 && e.kind !== 'crawl' && e.rig.stepped() && d < 16) footstep(e.pos, runner || e.rush > 0 ? 0.5 : 0.34, runner ? 1 : 0.85, heard(e.pos));
    finish();
  }
  const tmp2 = new V3(), tmp3 = new V3(), any = (l) => l[Math.floor(Math.random() * l.length)];
  // 던지는 약병과 바닥에 고인 초록 약
  const jars = [], puddles = [], jarGeo = decorKit.bottle(0.06, 0.24), jarMat = new THREE.MeshStandardMaterial({ color: 0x1d7a2a, emissive: 0x38ff48, emissiveIntensity: 0.8, roughness: 0.15 });
  const puddleMat = (() => {
    const c = document.createElement('canvas'); c.width = c.height = 128; const g = c.getContext('2d');
    for (let i = 0; i < 60; i++) { const a = i / 60 * 6.283, k = 40 + Math.sin(a * 5) * 7 + Math.sin(a * 3 + 1) * 6; g.fillStyle = '#58ff5e66'; g.beginPath(); g.arc(64 + Math.cos(a) * k * 0.75, 64 + Math.sin(a) * k * 0.75, 15, 0, 7); g.fill(); }
    g.fillStyle = '#2f9a38d0'; g.beginPath(); g.arc(64, 64, 34, 0, 7); g.fill(); for (let i = 0; i < 14; i++) { g.fillStyle = '#b8ffb0b0'; g.beginPath(); g.arc(rand(36, 92), rand(36, 92), rand(1, 4), 0, 7); g.fill(); }
    return new THREE.MeshBasicMaterial({ map: new THREE.CanvasTexture(c), transparent: true, opacity: 0.85, depthWrite: false, toneMapped: false, polygonOffset: true, polygonOffsetFactor: -4 });
  })(), puddleGeo = new THREE.PlaneGeometry(2, 2).rotateX(-Math.PI / 2);
  const stoneGeo = (() => { const g = new THREE.IcosahedronGeometry(0.11, 1), p = g.attributes.position; for (let i = 0; i < p.count; i++) { const x = p.getX(i), y = p.getY(i), z = p.getZ(i), k = 1 + Math.sin(x * 47 + y * 31) * 0.14 + Math.sin(z * 53 + x * 19) * 0.12; p.setXYZ(i, x * k * 1.15, y * k * 0.85, z * k); } g.computeVertexNormals(); return g; })(), stoneMat = new THREE.MeshStandardMaterial({ color: 0x8a8378, roughness: 0.95, flatShading: true });
  function throwJar(from, damage, pool, side = 0, stone = 0) { // stone: 돌이면 크기, 아니면 0
    const up = player.pos.y > 2.25, to = new V3(player.pos.x, up ? player.pos.y + 0.9 : 0.1, player.pos.z), d = from.distanceTo(to); to.x += player.vel.x * 0.35 + rand(-0.5, 0.5) + side * (to.z - from.z) / d * 2.4; to.z += player.vel.z * 0.35 + rand(-0.5, 0.5) - side * (to.x - from.x) / d * 2.4;
    const time = up ? clamp(d / 8, 0.9, 1.7) : clamp(d / 9, 0.55, 1.4), vel = to.sub(from).divideScalar(time); vel.y += 0.5 * 9.8 * time; if (!up) vel.y = Math.min(vel.y, 5.2);
    const mesh = new THREE.Mesh(stone ? stoneGeo : jarGeo, stone ? stoneMat : jarMat); mesh.position.copy(from); mesh.scale.setScalar(stone || (pool ? 1.7 : 1.1)); mesh.castShadow = true; scene.add(mesh);
    jars.push({ mesh, vel, life: 4, damage, pool, stone }); sound.play('swing', { vol: 0.5, rate: 1.1, from: heard(from) });
  }
  function smash(j) {
    const p = j.mesh.position;
    if (j.back) { sound.play(j.stone ? 'hitstone' : 'glass', { vol: 0.8, vary: 0.1, from: heard(p) }); for (let i = 0; i < 2; i++) fire.hit(p, null, j.stone ? 's' : 'glass', 2); return; }
    if (j.stone) {
      sound.play('hitstone', { vol: j.stone > 1 ? 1 : 0.7, rate: j.stone > 1 ? 0.55 : 0.8, vary: 0.1, from: heard(p) }); if (j.stone > 1) sound.play('quake', { vol: 0.85, vary: 0.08, most: 2, from: heard(p) }); for (let i = 0; i < 3; i++) fire.hit(p, null, 's', j.stone > 1 ? 2.6 : 1.2); fire.dust(p, j.stone > 1 ? 1.4 : 0.5, j.stone > 1 ? 14 : 4);
      if (Math.hypot(p.x - player.pos.x, p.z - player.pos.z) < (j.stone > 1 ? 1.3 : 0.75) && p.y > player.pos.y - 0.4 && p.y < player.pos.y + 2.2) { if (j.stone > 1) { player.push.set(j.vel.x, 0, j.vel.z).setLength(7); shake = Math.max(shake, 0.8); } hurtPlayer(j.damage, p.clone()); }
      return;
    }
    sound.play('glass', { vol: 0.8, vary: 0.1, from: heard(p) }); tone(2600, 900, 0.09, 0.05, 'triangle'); for (let i = 0; i < 2; i++) fire.hit(p, null, 'glass', 2);
    const d = Math.hypot(p.x - player.pos.x, p.z - player.pos.z);
    if (d < (j.pool ? 1.6 : 1.2) && Math.abs(p.y - player.pos.y - 0.8) < 1.6) hurtPlayer(j.damage, p.clone());
    if (j.pool) { const fall = rayWorld(p, new V3(0, -1, 0)), floor = Math.max(0, p.y - Math.min(fall, 99)), mesh = new THREE.Mesh(puddleGeo, puddleMat); mesh.position.set(p.x, floor + 0.035 + puddles.length % 5 * 0.004, p.z); mesh.rotation.y = rand(0, 6); mesh.scale.setScalar(0.01); scene.add(mesh); puddles.push({ mesh, floor, life: 6.5, age: 0, tick: 0.5 }); if (puddles.length > 10) puddles[0].life = 0; }
  }
  function updateJars(dt) {
    updateList(jars, dt, (j) => {
      const p = j.mesh.position; j.vel.y -= 9.8 * dt; j.mesh.rotation.x += dt * 9; j.mesh.rotation.z += dt * 5;
      const go = j.vel.length() * dt, dir = tmp2.copy(j.vel).normalize(), t = rayWorld(p, dir), near = Math.hypot(p.x - player.pos.x, p.z - player.pos.z) < 0.5 && p.y > player.pos.y && p.y < player.pos.y + 1.8;
      if (j.back) { const e = enemies.find((q) => Math.hypot(p.x - q.pos.x, p.z - q.pos.z) < 0.6 * (q.size || 1) && p.y > q.pos.y - 0.2 && p.y < q.pos.y + 2 * (q.size || 1)); if (e) { smash(j); damageEnemy(e, 45, false, p.clone(), 'katana'); return true; } } // 튕겨 낸 병에 적이 맞음
      else if (near && parrying() && !(j.stone > 1)) { // 병과 작은 돌은 던진 쪽으로 되돌아감
        const e = enemies.filter((q) => q.hp > 0).sort((a, b) => a.pos.distanceTo(p) - b.pos.distanceTo(p)).find((q) => (q.pos.x - p.x) * -j.vel.x + (q.pos.z - p.z) * -j.vel.z > 0), to = e ? new V3(e.pos.x, e.pos.y + 1.2, e.pos.z) : p.clone().add(new V3(-j.vel.x, 1, -j.vel.z)), time = clamp(to.distanceTo(p) / 15, 0.12, 1);
        clang(p.clone(), to, true); j.vel.copy(to).sub(p).divideScalar(time); j.vel.y += 4.9 * time; j.back = true; j.life = 3; return false;
      }
      else if (near && shielding() && !(j.stone > 1) && faces(player.pos, player.yaw, tmp.copy(player.pos).addScaledVector(j.vel, -1))) { blockShot(10, tmp); j.back = true; smash(j); return true; } // 방패에 부딪혀 깨짐
      if (t <= go + 0.05 || near && !j.back) { if (!near) p.addScaledVector(dir, Math.max(0, t - 0.05)); smash(j); return true; }
      p.addScaledVector(j.vel, dt); return p.y < 0;
    });
    updateList(puddles, dt, (q) => {
      q.age += dt; const k = Math.min(1, q.age / 0.3) * Math.min(1, q.life / 0.6); q.mesh.scale.setScalar(Math.max(0.01, 1.35 * k * (1 + Math.sin(q.age * 5) * 0.02)));
      q.tick -= dt; if (q.tick <= 0 && k > 0.8 && Math.abs(player.pos.y - q.floor) < 0.4 && Math.hypot(q.mesh.position.x - player.pos.x, q.mesh.position.z - player.pos.z) < 1.15) { q.tick = 0.6; hurtPlayer(5, null); }
      return state !== 'play';
    });
  }
  const UP = new V3(0, 1, 0), HEAD_UP = new V3(0, 0.09, -0.03);
  // ---------- 1:1 대전 ----------
  // 상대는 두 부분으로 나뉨. think: 무엇을 할지 정함(움직일 방향, 볼 곳, 쏘기), moveRival: 그대로 몸을 움직임.
  // 나중에 친구가 들어오면 think 대신 친구 컴퓨터에서 온 값을 넣으면 됨.
  const DUEL = { wins: 5, hp: 150, ready: 3, over: 2.8, wobble: 1.25, late: 0.15, lazy: 1.2, best: 0.75 }; // AI 상대의 실력. wobble: 겨눌 때 흔들림, late: 보고 나서 더 기다리는 시간(초), lazy: 쏘고 쉬는 시간의 배수, best: 계속 이겨도 이보다 세지지 않음
  const RIVAL_GUNS = { rifle: { near: 12, burst: [4, 7], rest: [0.35, 0.7] }, burst: { near: 15, burst: [1, 1], rest: [0.25, 0.5] }, shotgun: { near: 5, burst: [1, 1], rest: [0.15, 0.4] }, revolver: { near: 11, burst: [1, 2], rest: [0.35, 0.6] }, m4a1: { near: 13, burst: [4, 7], rest: [0.45, 0.8] }, mp5: { near: 8, burst: [5, 9], rest: [0.35, 0.7] }, deagle: { near: 12, burst: [1, 1], rest: [0.45, 0.8] } };
  const DUEL_SPOTS = [[[6.7, 21], [-7, -18.5]], [[-26, 9], [27, 6.4]], [[-14, 25], [14, -26]], [[26, 17.5], [-27, -14]]]; // 서로 안 보이고 집까지의 거리와 숨을 곳이 비슷한 두 자리
  const WARD_SPOTS = [[[-6.5, -12.5], [6.5, 16.5]], [[-14.5, -6.5], [-6.5, 21.5]], [[20.5, -17.5], [15.5, 23.5]], [[-23.5, -19.5], [-20.5, 23.5]]]; // 시작하자마자 보이지 않고, 가운데까지의 거리와 트인 정도가 같은 두 자리
  const rivals = {}, distRival = new Int32Array(N * N), distGoal = new V3();
  let duel = null, rival = null, net = null; // net: 진짜 사람과 하는 대전 (방, 연결)
  const mates = []; // 사람과 하는 팀 대전에서 우리 팀
  const held = () => fading || !!duel && (duel.phase === 'ready' || duel.early || player.hp <= 0 || player.frozen > 0 || player.lifted > 0); // 시작을 기다리거나 쓰러져 있을 때
  const oneName = () => character.id === 'man' ? 'woman' : 'man'; // 상대는 내가 고르지 않은 캐릭터

  function makeRival(id) {
    const rig = kit.create(id), guns = {};
    for (const g of Object.keys(RIVAL_GUNS)) rig.aim.add(guns[g] = makeGun(g, true));
    rig.group.rotation.order = 'YXZ';
    return { rig, guns };
  }
  function spawnRival(x, z, gunId) {
    const { rig, guns } = rivals[oneName()] ??= makeRival(oneName());
    for (const m of rig.materials) if (m.userData.clean) m.color.copy(m.userData.clean);
    rig.glow(0);
    rig.group.position.set(x, 0, z); rig.group.rotation.set(0, 0, 0);
    scene.add(rig.group);
    const w = ALL_WEAPONS.find((g) => g.id === gunId);
    rival = { rig, guns, group: rig.group, pos: rig.group.position, head: new V3(x, 1.65, z), main: { emissive: { setHex: (c) => rig.glow(c ? 0x5a1410 : 0) }, dispose() {} },
      type: 'rival', hp: DUEL.hp, seed: 0.5, cool: 0, swing: 0, stagger: 0, flash: 0, walk: 0, shown: 0, w, ammo: w.magazine, reload: 0, wait: 0, more: 0, moreWait: 0, vy: 0, vel: new V3(), recoil: 0, spark: 0, foot: 0, was: new V3(x, 0, z),
      mind: { yaw: Math.atan2(x - player.pos.x, z - player.pos.z), pitch: 0, sight: 0, lost: 9, alert: 0, hp: DUEL.hp, last: player.pos.clone(), goal: null, goalTime: 0, path: 0, side: 1, turn: 0, shots: 0, rest: 0, hop: rand(2, 5), bombs: 1, bombWait: 0, cover: null, hid: 0, see: false } };
    enemies.push(rival);
  }
  const freeAt = (x, z) => Math.abs(x) < HALF - (ward() ? 4.6 : 1) && Math.abs(z) < HALF - (ward() ? 4.6 : 1) && !blocked[cell(z) * N + cell(x)];
  function pathTo(e, goal, out, dt) {
    const m = e.mind;
    if ((m.path -= dt) <= 0 || distGoal.distanceTo(goal) > 1.5) { m.path = 0.3; distGoal.copy(goal); updatePaths(blocked, distRival, goal); }
    return pathDirection(e.pos, out, false, distRival, goal);
  }
  function findCover(e) { // 내가 볼 수 없는 가까운 자리
    const eye = eyePos();
    let best = null, near = 99;
    for (let i = 0; i < 26; i++) {
      const a = rand(0, Math.PI * 2), r = rand(2, 11), p = new V3(e.pos.x + Math.sin(a) * r, 1.2, e.pos.z + Math.cos(a) * r);
      if (r > near || !freeAt(p.x, p.z) || Math.hypot(p.x - player.pos.x, p.z - player.pos.z) < 5 || canSee(eye, p)) continue;
      near = r; best = p.setY(0);
    }
    return best;
  }
  const wish = { dir: new V3(), run: false, jump: false, fire: false, bomb: false }, aimAt = new V3();
  function think(e, dt) {
    const m = e.mind, k = duel.skill, plan = RIVAL_GUNS[e.w.id], now = performance.now() / 1000;
    const eye = new V3(e.pos.x, e.pos.y + 1.6 - (e.low || 0) * 0.75, e.pos.z), face = eyePos(), dx = player.pos.x - e.pos.x, dz = player.pos.z - e.pos.z, d = Math.hypot(dx, dz) || 0.001;
    wish.dir.set(0, 0, 0); wish.run = wish.jump = wish.fire = wish.bomb = wish.slide = false; m.slip = (m.slip ?? rand(2, 4)) - dt;
    const struck = e.hp < m.hp;
    const blind = e.blind > 0, to = Math.atan2(-dx, -dz), off = Math.abs(Math.atan2(Math.sin(to - m.yaw), Math.cos(to - m.yaw)));
    aimAt.set(player.pos.x, player.pos.y + player.eye * 0.72, player.pos.z);
    if (e.hp < m.hp) { m.alert = 3; m.last.copy(player.pos); m.hp = e.hp; } // 맞으면 쏜 쪽을 봄
    if (flashTimer > 0 && d < 32 || sawing() && d < 40) { m.alert = Math.max(m.alert, 1.5); m.last.copy(player.pos); } // 총소리
    m.see = !blind && (off < 1.15 || m.alert > 0 || d < 3.5) && (canSee(eye, aimAt) || canSee(eye, face)) && (d < 2.5 || !toys.hides(map, eye, aimAt));
    m.alert -= dt;
    if (m.see) { m.goal = null; m.sight += dt; m.lost = 0; m.last.copy(player.pos); m.alert = Math.max(m.alert, 1.5); } else { m.sight = Math.max(0, m.sight - dt * 2); m.lost += dt; }

    // 다쳤거나 총알이 없으면 숨음. 한 번 숨으면 한동안은 다시 싸움
    m.hid -= dt;
    const empty = e.reload > 0.6; if (!(e.reload > 0)) m.tuck = false; m.look = (m.look || 0) - dt;
    if (m.see && !m.cover && m.look <= 0 && (empty ? !m.tuck : m.hid <= 0 && e.hp < 60)) { m.look = 0.3; m.cover = findCover(e); m.coverTime = 0; if (m.cover) { m.hid = rand(5, 9); m.tuck = empty; } } // 총알을 채울 때마다 숨을 곳을 찾고, 없으면 조금 뒤 다시 찾음
    if (m.cover) {
      m.coverTime += dt;
      const there = Math.hypot(m.cover.x - e.pos.x, m.cover.z - e.pos.z) < 0.7;
      if (m.coverTime > 5 || (there && !(e.reload > 0) && m.coverTime > 1.4)) m.cover = null;
      else if (!there) { pathTo(e, m.cover, wish.dir, dt); wish.run = true; }
    } else if (m.see) {
      if (d > plan.near * 1.4 && !empty) { pathTo(e, player.pos, wish.dir, dt); wish.run = d > plan.near * 2.2; }
      else { // 옆으로 움직이며 싸움
        if ((m.turn -= dt) <= 0) { m.turn = rand(0.45, 1.3); m.side = Math.random() < 0.6 ? -m.side : m.side; }
        const back = d < plan.near * 0.45 || empty ? -0.8 : d > plan.near ? 0.5 : 0;
        let room = false;
        for (let i = 0; i < 2; i++) {
          wish.dir.set(dx / d * back - dz / d * m.side, 0, dz / d * back + dx / d * m.side).normalize();
          if (room = freeAt(e.pos.x + wish.dir.x * 0.9, e.pos.z + wish.dir.z * 0.9)) break;
          m.side = -m.side;
        }
        if (!room) { if (d > 4) pathTo(e, player.pos, wish.dir, dt); else wish.dir.set(-dx / d, 0, -dz / d); } // 좁은 문에서는 제자리에서 떨지 않고 빠져나옴
      }
      if ((m.hop -= dt * (0.4 + k)) <= 0) { m.hop = rand(2, 5); wish.jump = true; m.again = Math.random() < 0.25 + 0.35 * k ? 0.26 : 0; }
      else if (m.again > 0 && (m.again -= dt) <= 0) { wish.jump = true; m.side = -m.side; } // 이단 점프로 방향을 바꿔 피함
    } else { // 마지막으로 본 곳으로 가고, 없으면 둘레를 찾아다님
      m.goalTime -= dt;
      if (!m.goal || m.goalTime <= 0 || Math.hypot(m.goal.x - e.pos.x, m.goal.z - e.pos.z) < 1.2) {
        if (m.lost < 4 && Math.hypot(m.last.x - e.pos.x, m.last.z - e.pos.z) > 1.5) { m.goal = m.last.clone(); m.goalTime = 1; }
        else for (let i = 0; i < 20; i++) { const x = player.pos.x + rand(-9, 9), z = player.pos.z + rand(-9, 9); if (freeAt(x, z)) { m.goal = new V3(x, 0, z); m.goalTime = 5; break; } }
      }
      if (m.goal) { pathTo(e, m.goal, wish.dir, dt); wish.run = m.lost > 2.5 && d > 14; }
      if (m.bombs > 0 && m.lost > 0.7 && m.lost < 3 && m.alert > -2) { const r = Math.hypot(m.last.x - e.pos.x, m.last.z - e.pos.z); if (r > 7 && r < 18) { m.bombs--; wish.bomb = true; } }
    }
    if (!e.up) wantLadder(e, d, dt);
    if (e.up && e.up.phase === 'go') { const u = e.up; if ((u.t += dt) > 14 || (u.chase && player.pos.y < 1.5 && !player.ladder)) e.up = null; else { m.cover = null; wish.jump = false; approach(e, wish.dir); wish.run = true; if (e.pos.y <= 0 && !(e.lift > 0) && player.ladder !== u.L && Math.hypot(e.pos.x - u.L.x, e.pos.z - u.L.z) < 0.7) { u.phase = 'climb'; u.t = 0; } } }
    else if (e.up && e.up.phase === 'top') roofPlay(e, d, dt);
    // 가려고 하는데 모서리에 걸려 못 가면 잠깐 가까운 빈칸 가운데로 비켜 나옴
    if (!footing(e)) {
      if ((m.stuckWait = (m.stuckWait ?? 0.6) - dt) <= 0) { m.stuckWait = 0.6; if (m.wished > 0.4 && m.from && Math.hypot(e.pos.x - m.from.x, e.pos.z - m.from.z) < 0.3) { let near = 9; m.free = null; for (let a = -1; a <= 1; a++) for (let b = -1; b <= 1; b++) { const x = cell(e.pos.x) + a - HALF + 0.5, z = cell(e.pos.z) + b - HALF + 0.5, q = Math.hypot(x - e.pos.x, z - e.pos.z) + rand(0, 1); if (q < near && freeAt(x, z)) { near = q; m.free = { x, z, t: 0.45 }; } } } m.from = e.pos.clone(); m.wished = 0; }
      if (wish.dir.lengthSq() > 0.1) m.wished = (m.wished || 0) + dt;
      if (m.free) { const x = m.free.x - e.pos.x, z = m.free.z - e.pos.z, l = Math.hypot(x, z); if ((m.free.t -= dt) <= 0 || l < 0.1) m.free = null; else wish.dir.set(x / l, 0, z / l); }
    }
    // 맞았을 때나 숨으러 달릴 때 가끔 미끄러지며 피함
    if (!e.up && m.slip <= 0 && wish.dir.lengthSq() > 0.1 && ((struck && Math.random() < 0.3 + 0.35 * k) || (m.cover && wish.run && Math.hypot(m.cover.x - e.pos.x, m.cover.z - e.pos.z) > 3.5))) { m.slip = rand(4, 8); wish.slide = true; }
    if (blind) { e.wander += rand(-4, 4) * dt; wish.dir.set(Math.sin(e.wander), 0, Math.cos(e.wander)); wish.run = false; }

    // 겨누기: 처음에는 많이 빗나가고, 오래 볼수록 정확해짐. 내가 빨리 움직이면 더 빗나감
    let yaw, pitch = 0;
    if (m.see) {
      const amp = DUEL.wobble * (0.062 - 0.042 * k) * (1 + 1.8 * Math.exp(-m.sight * 1.3)) * (1 + Math.min(player.speed, 9) * 0.07 + (player.onGround ? 0 : 0.5)) * (e.slide > 0 || e.pos.y > footing(e) + 0.1 ? 1.5 : 1);
      yaw = to + amp * (Math.sin(now * 2.1 + 1) * 0.6 + Math.sin(now * 3.7) * 0.4);
      pitch = Math.atan2(aimAt.y - eye.y, d) + amp * 0.7 * (Math.sin(now * 2.6 + 2) * 0.6 + Math.sin(now * 4.3 + 1) * 0.4);
    } else yaw = m.alert > 0 && !blind ? Math.atan2(e.pos.x - m.last.x, e.pos.z - m.last.z) : wish.dir.lengthSq() ? Math.atan2(-wish.dir.x, -wish.dir.z) + Math.sin(now * 1.6) * 0.5 : m.yaw;
    const diff = Math.atan2(Math.sin(yaw - m.yaw), Math.cos(yaw - m.yaw)), most = (4 + 4 * k) * dt;
    m.yaw += clamp(diff * (1 - Math.exp(-14 * dt)), -most, most);
    m.pitch += (pitch - m.pitch) * (1 - Math.exp(-12 * dt));

    m.rest -= dt;
    if (m.see && m.sight > DUEL.late + 0.7 - 0.4 * k && Math.abs(diff) < 0.2 && m.rest <= 0 && !m.cover) {
      if (m.shots <= 0) m.shots = Math.round(rand(...plan.burst));
      wish.fire = true;
    }
    return wish;
  }
  // ---------- 1:1 상대가 사다리를 탐 ----------
  // up: { L: 사다리, phase: go 가는 중, climb, over, top 위에서 싸움, under, down, stay: 위에 머물 시간, goal/plan: 위에서 갈 칸, prev: 한 층 아래 사다리 }
  const ladderOver = (c) => map.ladders.find((L) => L.y0 > 0.5 && nearCell(L, player.pos) && nearCell(c, { x: L.x, y: L.y0, z: L.z }, 1.2)); // 지붕 위에 또 있는 사다리
  const onRungs = (e) => !!e.up && !['go', 'top'].includes(e.up.phase), footing = (e) => !e.up || e.up.phase === 'go' ? 0 : e.up.phase === 'top' ? e.up.y : e.up.L.y0;
  function wantLadder(e, d, dt) { // 내가 높은 데 있으면 따라 올라오고, 가끔은 먼저 지붕에 올라가 있음
    const m = e.mind; m.above = player.pos.y > 2.25 ? (m.above || 0) + dt : 0; if (!map.ladders || (m.upWait = (m.upWait ?? rand(4, 9)) - dt) > 0) return;
    const raw = map.ladders.find((L) => !L.cells); if (raw) { topCells(raw); return; }
    m.upWait = rand(2, 4); if (m.cover || e.toss || e.pos.y > 0 || e.lift > 0 || e.shove?.length() > 2) return;
    const chase = m.above > 1.5; if (Math.random() > (chase ? 0.6 + 0.3 * duel.skill : m.see ? 0.08 : 0.3)) return;
    let pick = null, best = chase ? 45 : 26; const at = cell(e.pos.z) * N + cell(e.pos.x);
    for (const L of map.ladders) { if (L.y0 > 0.5 || player.ladder === L) continue;
      if (chase ? !nearCell(L, player.pos) && !ladderOver(L) : topCells(L).size < 12 || Math.abs(Math.hypot(L.land.x - player.pos.x, L.land.z - player.pos.z) - 15) > 8) continue; // 내가 보일 만한 7~23미터 거리의 지붕만
     
      if (!L.dist) updatePaths(blocked, L.dist = new Int32Array(N * N), L); const n = L.dist[at] < 0 ? 999 : L.dist[at] + (chase ? 0 : rand(0, 14)); if (n < best) { best = n; pick = L; } }
    if (pick) e.up = { L: pick, phase: 'go', t: 0, chase, stay: rand(9, 17), y: 0, wait: 0 };
  }
  function roofPlay(e, d, dt) { // 위에서: 보이면 조금씩 자리를 옮기며 쏘고, 안 보이면 나를 찾아다니다가 내려감
    const u = e.up, m = e.mind, L = u.L, c = nearCell(L, e.pos, 1); m.cover = null; wish.dir.set(0, 0, 0); wish.run = false; if (!c) return;
    const same = nearCell(L, player.pos), over = same ? null : ladderOver(L); u.stay -= dt * (m.see || same || over ? 0.35 : m.lost > 4 ? 3 : 1); // 위에서 나를 못 찾으면 얼른 내려감
   
    if (u.stay <= 0) { if (u.goal !== 'home') { u.goal = 'home'; u.plan = L.home; } if (Math.hypot(e.pos.x - L.land.x, e.pos.z - L.land.z) < 0.4 && player.ladder !== L) { u.phase = 'under'; u.t = 0; return; } }
    else if ((u.wait -= dt) <= 0) { const cells = [...L.cells.values()]; let g = null; u.wait = rand(0.6, 1.4); u.run = false;
      if (over) { g = nearCell(L, { x: over.x, y: over.y0, z: over.z }, 1.2); u.next = over; u.wait = 0.5; } else u.next = null;
      if (!g && same && (!m.see || d > RIVAL_GUNS[e.w.id].near)) { g = same; u.wait = 0.4; u.run = d > 6; }
      if (!g) { let far = -1; const reach = m.see ? 3 : 14; for (let i = 0; i < 9; i++) { const o = cells[Math.floor(Math.random() * cells.length)], q = Math.hypot(o.x - e.pos.x, o.z - e.pos.z); if (q > reach || (same && Math.hypot(o.x - player.pos.x, o.z - player.pos.z) < 2)) continue; const score = m.see ? q : 20 - Math.hypot(o.x - player.pos.x, o.z - player.pos.z) + rand(0, 6); if (score > far) { far = score; g = o; } } if (!m.see) u.wait = rand(1.8, 3.5); }
      if (g) { u.goal = g; u.plan = spread(L.cells, g); } }
    if (u.next && Math.hypot(e.pos.x - u.next.x, e.pos.z - u.next.z) < 0.75 && player.ladder !== u.next) { e.up = { L: u.next, phase: 'climb', t: 0, stay: rand(6, 12), y: 0, wait: 0, prev: u }; u.next = null; u.stay = Math.max(u.stay, 3); return; }
    if (u.plan && u.plan.has(c)) { const n = u.plan.get(c), q = u.plan.get(n) || n, tx = (n.x + q.x) / 2 - e.pos.x, tz = (n.z + q.z) / 2 - e.pos.z, l = Math.hypot(tx, tz); if (l > 0.12 && !(same && m.see && d < 2.2 && u.goal === same)) wish.dir.set(tx / l, 0, tz / l).multiplyScalar(Math.min(1, l * 4)); wish.run = !!u.run; }
  }
  function knockOff(e) { // 매달려 있을 때 중력총에 맞거나 폭탄에 세게 밀리면 사다리에서 떨어짐
    if (!(e.lift > 0) && !(e.shove?.length() > 3)) return false;
    e.up = e.up.prev || null; if (e.up) e.up.wait = 0; e.mind.upWait = rand(5, 9); e.mind.goal = null; return true;
  }
  function rungs(e, dt, frozen) { // 사다리에 매달려 있는 동안의 움직임
    const u = e.up, L = u.L, m = e.mind, x = L.x + L.fx * 0.06, z = L.z + L.fz * 0.06, slide = 1 - Math.exp(-10 * dt), pace = frozen ? 0 : (1 - e.stagger * 0.4) * (e.slow > 0 ? 0.5 : 1) * (e.blind > 0 ? 0.4 : 1), old = e.pos.y; e.vy = e.slide = 0; e.vel.set(0, 0, 0); if (e.shove) e.shove.set(0, 0, 0);
    m.yaw += Math.atan2(Math.sin(L.yaw - m.yaw), Math.cos(L.yaw - m.yaw)) * slide; m.pitch *= 1 - slide;
    if (u.phase === 'climb' || u.phase === 'down') { const down = u.phase === 'down'; e.pos.x += (x - e.pos.x) * slide; e.pos.z += (z - e.pos.z) * slide; e.pos.y += climbPace(down ? -0.95 : 0.85, e.pos.y - L.y0) * pace * dt;
      if (!down && e.pos.y > L.land.y - 0.85) { u.phase = 'over'; u.t = 0; }
      else if (down && e.pos.y <= L.y0) { e.pos.y = L.y0; if (e.up = u.prev || null) { u.prev.wait = 0; } m.upWait = rand(9, 16); m.goal = null; } }
    else { u.t = Math.min(1, u.t + dt / 0.55 * pace); const k = u.phase === 'over' ? u.t : 1 - u.t, s = clamp(k * 1.7 - 0.7, 0, 1), y0 = L.land.y - 0.85; e.pos.set(x + (L.land.x - x) * s, y0 + (L.land.y - y0) * Math.min(1, k * 1.7), z + (L.land.z - z) * s); if (u.t >= 1) { u.phase = u.phase === 'over' ? 'top' : 'down'; u.y = L.land.y; u.wait = 0; } }
    e.rung = (e.rung || 0) + (e.pos.y - old) * 5.07; rungSound(L, old, e.pos.y, 0.6, heard(e.pos));
  }
  const RESTING = { dir: new V3(), run: false, jump: false, fire: false, bomb: false, slide: false };
  function updateRival(e, dt) {
    const m = e.mind, frozen = e.freeze > 0, go = duel.phase === 'fight' && !frozen ? think(e, dt) : RESTING; if (onRungs(e)) go.fire = go.bomb = go.jump = go.slide = false;
    e.shown = m.see || e.spark > 0 ? 1.5 : e.shown - dt; // 작은 지도에는 보이거나 총을 쏠 때만 나옴
    if (frozen && (e.freeze -= dt) <= 0) thaw(e);
    e.blind = Math.max(0, (e.blind || 0) - dt); e.slow = Math.max(0, (e.slow || 0) - dt); e.stagger = Math.max(0, e.stagger - dt * 2.5);
    moveRival(e, go, dt, frozen);
    // 총
    e.wait -= dt; e.spark -= dt; e.recoil *= Math.exp(-18 * dt);
    if (e.reload > 0 && !frozen && (e.reload -= dt) <= 0) { e.ammo = Math.min(e.w.magazine, e.w.shell ? e.ammo + 1 : e.w.magazine); if (e.w.shell && e.ammo < e.w.magazine && !m.see) { e.reload = e.w.reload; e.loadAt = 0; } }
    if (e.reload > 0 && !frozen) rivalLoads(e);
    if (e.more > 0 && (e.moreWait -= dt) <= 0) { e.more--; e.moreWait = e.w.burst.gap; rivalShoot(e); }
    if (duel.phase !== 'fight' || frozen) { e.more = 0; return; }
    if (go.bomb) rivalThrow(e);
    if (e.toss) return;
    if (e.ammo < 1 || (!m.see && m.lost > 1.5 && e.ammo < e.w.magazine * 0.6)) { if (!(e.reload > 0)) { e.reload = e.w.reload; e.more = 0; e.loadAt = 0; } }
    if (go.fire && e.wait <= 0 && e.ammo >= 1 && (!(e.reload > 0) || e.w.shell)) {
      e.reload = 0; e.wait = e.w.delay;
      if (e.w.burst) { e.more = e.w.burst.count - 1; e.moreWait = e.w.burst.gap; }
      rivalShoot(e);
      if (--m.shots <= 0) m.rest = e.w.delay + rand(...RIVAL_GUNS[e.w.id].rest) * (1.4 - duel.skill * 0.8) * DUEL.lazy;
    }
  }
  function moveRival(e, go, dt, frozen) {
    const g = e.group, m = e.mind, hung = onRungs(e) && !knockOff(e), base = footing(e), wasX = e.pos.x, wasZ = e.pos.z, floating = !hung && e.lift > 0;
    if (hung) rungs(e, dt, frozen);
    else if (floating && base) { e.lift -= dt; e.pos.y += (base + 1.2 - e.pos.y) * (1 - Math.exp(-6 * dt)); e.vy = 0; }
    else if (floating) { updateLift(e, dt); e.vy = 0; } else {
      e.liftWait = Math.max(0, (e.liftWait || 0) - dt);
      if (go.jump && (e.pos.y <= base || !e.twice)) { e.twice = e.pos.y > base; if (e.twice) { fire.dust(tmp.set(e.pos.x, e.pos.y + 0.05, e.pos.z), 0.6, 5); sound.play('swing', { vol: 0.25, rate: 0.7, from: heard(e.pos) }); } else e.slide = 0; e.vy = SETTINGS.jumpPower; }
      if (go.slide && e.pos.y <= 0) { e.slide = 0.7; e.slideDir = go.dir.clone().normalize(); sound.play('whoosh', { vol: 0.3, rate: 1.3, from: heard(e.pos) }); sound.play(slideSound(e.pos), { vol: 0.75, vary: 0.05, most: 2, from: heard(e.pos) }); }
      if (e.vy > 0 || e.pos.y > base) { e.vy -= (e.vy > 0 ? SETTINGS.gravity : SETTINGS.fallGravity) * dt; e.pos.y = Math.max(base, e.pos.y + e.vy * dt); if (e.pos.y <= base) { e.vy = 0; sound.play('land', { vol: 0.3, from: heard(e.pos) }); } }
    }
    const speed = frozen || floating || hung ? 0 : (go.run ? SETTINGS.runSpeed * 0.92 : SETTINGS.walkSpeed) * (e.w.move || 1) * (e.slow > 0 ? 0.5 : 1) * (1 - e.stagger * 0.35);
    e.slide = speed ? Math.max(0, (e.slide || 0) - dt) : 0; e.low = (e.low || 0) + ((e.slide > 0 ? 1 : 0) - (e.low || 0)) * (1 - Math.exp(-14 * dt));
    if (e.slide > 0) { e.vel.copy(e.slideDir).multiplyScalar((3 + 11 * (e.slide / 0.7) ** 0.75) * (e.slow > 0 ? 0.5 : 1)); if (Math.random() < dt * 22) fire.dust(e.pos, 0.5, 1); }
    else e.vel.lerp(tmp.copy(go.dir).multiplyScalar(speed), 1 - Math.exp(-11 * dt));
    e.pos.x += e.vel.x * dt; e.pos.z += e.vel.z * dt;
    if (e.shove) { e.pos.x += e.shove.x * dt; e.pos.z += e.shove.z * dt; e.shove.multiplyScalar(Math.exp(-4 * dt)); }
    const ox = e.pos.x - player.pos.x, oz = e.pos.z - player.pos.z, od = Math.hypot(ox, oz);
    if (!hung && od > 0.001 && od < 0.85 && Math.abs(player.pos.y - e.pos.y) < 1.6) { e.pos.x += ox / od * (0.85 - od); e.pos.z += oz / od * (0.85 - od); }
    const bx = e.pos.x, bz = e.pos.z; if (!hung) pushOut(e.pos, base ? 0.3 : 0.42);
    if (base && !hung) { const c = nearCell(e.up.L, { x: e.pos.x, y: base, z: e.pos.z }, 0.45); if (c) { const on = e.pos.y <= base; e.up.y += (c.y - e.up.y) * (1 - Math.exp(-12 * dt)); if (on) e.pos.y = e.up.y; } else { e.pos.x = wasX; e.pos.z = wasZ; e.vel.set(0, 0, 0); const at = { x: wasX, y: base, z: wasZ }, n = !nearCell(e.up.L, at, 0.45) && nearCell(e.up.L, at, 2); if (n) { e.pos.x += (n.x - wasX) * Math.min(1, dt * 5); e.pos.z += (n.z - wasZ) * Math.min(1, dt * 5); } } } // 지붕 끝에서 멈춤
    e.hang = (e.hang || 0) + ((hung ? 1 : 0) - (e.hang || 0)) * (1 - Math.exp(-14 * dt));
    if (e.slide > 0 && Math.hypot(e.pos.x - bx, e.pos.z - bz) > e.vel.length() * dt * 0.6) e.slide = 0; // 벽에 부딪히면 멈춤
    g.rotation.y = m.yaw;
    // 몸짓은 주인공과 똑같은 동작을 씀
    const vx = (e.pos.x - e.was.x) / (dt || 1), vz = (e.pos.z - e.was.z) / (dt || 1), c = Math.cos(m.yaw), s = Math.sin(m.yaw), fast = Math.hypot(vx, vz);
    e.was.copy(e.pos);
    const long = LONG_GUNS.includes(e.w.id), gun = e.guns[e.w.id];
    rivalToss(e, frozen ? 0 : dt);
    for (const [id, o] of Object.entries(e.guns)) o.visible = id === e.w.id && !e.toss && !hung;
    if (long) gun.position.set(0.13, -0.09, -0.36 + e.recoil * 0.04); else gun.position.set(0.12, -0.02, -0.52 + e.recoil * 0.05);
    if (gun.userData.flash) { gun.userData.flash.visible = e.spark > 0; gun.userData.flash.rotation.z += 2; }
    e.rig.hero({ climb: e.hang > 0.02 ? e.hang : 0, rungs: hung && e.up ? [e.pos.y - e.up.L.y0, 0.28] : null, climbPhase: e.rung || 0, mantle: hung && e.up?.phase === 'over' ? e.up.t : 0, weapon: e.toss ? 'grenade' : long ? 'rifle' : 'pistol', toss: e.toss ? e.toss.t : 0, turn: m.yaw, hurt: Math.min(1, e.stagger * 1.4), knife: knife.hold, slash: knife.at, pitch: m.pitch, vel: fast > 16 ? { x: 0, z: 0 } : { x: vx * c - vz * s, z: vx * s + vz * c }, dt: frozen ? 0 : dt, crouch: e.low || 0, slide: e.slide > 0 ? 1 : 0,
      air: !hung && e.pos.y > base + 0.05, vy: e.vy, bob: 0, lag: 0, dip: e.reload > 0 ? Math.sin((1 - e.reload / e.w.reload) * Math.PI) : 0, recoil: e.recoil, punch: 0, time: frozen ? 0 : performance.now() / 1000 + 3, gun });
    if (e.rig.stepped() && !hung && e.pos.y <= base + 0.01 && !(e.slide > 0) && fast > 1 && fast < 16) footstep(e.pos, fast > 6.5 ? 0.6 : fast > 3.6 ? 0.42 : 0.1, 1, heard(e.pos)); // 상대의 발소리로 어디 있는지 알 수 있음
    e.head.copy(e.rig.pos('Head')).add(HEAD_UP).applyAxisAngle(UP, m.yaw).add(e.pos);
    e.flash -= dt;
    if (frozen && e.flash <= 0) e.rig.glow(0x1f6f9e); else e.main.emissive.setHex(e.flash > 0 && !(e.fire > 0) ? 1 : 0);
  }
  function rayPlayer(o, d) { // 상대 총알이 나에게 닿는 거리
    const top = player.pos.y + player.eye, th = raySphere(o, d, new V3(player.pos.x, top + 0.04, player.pos.z), 0.17), r = 0.28;
    const tb = rayBox(o, d, player.pos.x - r, player.pos.y, player.pos.z - r, player.pos.x + r, top - 0.14, player.pos.z + r);
    return { t: Math.min(th, tb), head: th < tb };
  }
  // 상대가 장전하는 소리: 탄창을 빼는 소리로 시작해서 다 끼울 때쯤 철컥 소리로 끝남. 듣고 달려들 때를 알 수 있음
  function rivalLoads(e) {
    const name = LOADS[e.w.id]; if (!name) return;
    const say = (n, o) => { const from = heard(e.pos); from.far *= 0.6; sound.play(n, { vol: 0.8, vary: 0.03, most: 2, ...o, from }); };
    const long = name === 'shell' ? 9 : sound.buffers[name]?.duration || 1, past = e.w.reload - e.reload;
    if (!(e.loadAt > 0)) { e.loadAt = 1; if (e.w.reload > long * 1.35) say('clipout'); else { say(name, { rate: name === 'shell' ? 1 : clamp(long / e.w.reload, 0.85, 1.25) }); e.loadAt = 3; } }
    if (e.loadAt === 1 && past > e.w.reload - long - 0.25) { e.loadAt = 2; say('clipin'); }
    if (e.loadAt === 2 && past > e.w.reload - long) { e.loadAt = 3; say(name); }
  }
  function rivalShoot(e) {
    const w = e.w, m = e.mind, eye = new V3(e.pos.x, e.pos.y + 1.6 - (e.low || 0) * 0.75, e.pos.z), look = new THREE.Quaternion().setFromEuler(new THREE.Euler(m.pitch, m.yaw, 0, 'YXZ'));
    if (e.ammo < 1) return;
    e.ammo--; e.recoil = w.pellets ? 2 : 1; e.spark = 0.05;
    e.group.updateMatrixWorld(true);
    const tip = e.guns[w.id].userData.muzzle.getWorldPosition(new V3());
    let total = 0;
    for (let i = 0; i < (w.pellets || 1); i++) {
      const a = rand(0, Math.PI * 2), r = Math.sqrt(Math.random()) * Math.min(w.spread, 0.114), dir = new V3(Math.cos(a) * r, Math.sin(a) * r, -1).normalize().applyQuaternion(look);
      const wall = Math.min(rayWorld(eye, dir), 120), hit = rayPlayer(eye, dir), end = eye.clone().addScaledVector(dir, Math.min(wall, hit.t));
      tracer(tip, end);
      if (hit.t >= wall) whiz(eye, dir, wall);
      if (hit.t < wall) total += (hit.head ? w.headDamage : w.damage) * (w.far ? 1 - clamp((hit.t - w.far.from) / (w.far.to - w.far.from), 0, 1) * (1 - w.far.damage / w.damage) : 1);
      else if (wall < 120) { const onDrum = toys.shot(map, eye, dir, wall); impact(end, 0.9); const n = end.y > 0.02 && !onDrum ? surfaceNormal(end) : null; if (n) feel.hole(end, n, w.pellets ? 0.09 : 0.13); }
    }
    const s = SHOTS[w.id];
    if (s) { const from = heard(e.pos); sound.play(s.name, { ...s, from, delay: Math.min(0.2, from.far / 340), echo: s.name === 'silent' ? 0.12 : 1 }); } // 멀리서 쏘면 조금 늦게 들림
    if (total > 0 && parrying() && duel?.phase === 'fight') { const to = new V3(e.pos.x, e.pos.y + 1.2, e.pos.z); clang(bladeSpot(player.pos, player.yaw, player.eye - 0.2), to, true); damageEnemy(e, Math.round(total), false, to, 'katana'); return; } // 카타나로 튕겨 낸 총알은 쏜 상대가 맞음
    if (total > 0 && shielding() && duel?.phase === 'fight' && faces(player.pos, player.yaw, e.pos)) { blockShot(Math.round(total), e.pos); return; }
    if (total > 0) hurtPlayer(Math.round(total), e.pos);
  }
  function rivalThrow(e) { // 팔을 젖혔다가 던짐
    if (e.toss) return;
    e.toss = { t: 0, gone: false, mesh: throwMeshes.grenade() }; e.group.add(e.toss.mesh);
    sound.play('clipout', { vol: 0.4, rate: 1.3, from: heard(e.pos) });
  }
  function rivalToss(e, dt) {
    const s = e.toss; if (!s) return;
    s.t += dt;
    if (!s.gone) { e.rig.palm('R', palmM).decompose(s.mesh.position, s.mesh.quaternion, one); if (s.t >= TOSS.go) { s.gone = true; rivalRelease(e, s.mesh); } }
    if (s.t >= 0.75) e.toss = null;
  }
  function rivalRelease(e, mesh) {
    e.group.remove(mesh);
    const m = e.mind, dx = m.last.x - e.pos.x, dz = m.last.z - e.pos.z, d = Math.hypot(dx, dz) || 1, w = WEAPONS[3];
    mesh.position.set(e.pos.x, e.pos.y + 1.6, e.pos.z); scene.add(mesh);
    bombs.push({ mesh, vel: new V3(dx / d, 0, dz / d).multiplyScalar(clamp(d * 1.05, 7, 16)).setY(5), w, life: w.fuse, foe: true });
    sound.play('swing', { vol: 0.35, rate: 0.75, from: heard(e.pos) });
  }
  function rivalDown(e, isHead, how) {
    stats.kills++; if (isHead) stats.heads++;
    feel.feed(howName(how), '상대', isHead);
    e.main.emissive.setHex(0); e.guns[e.w.id].userData.flash && (e.guns[e.w.id].userData.flash.visible = false);
    if (e.fire > 0) e.fire = 2.5;
    if (e.toss && !e.toss.gone) e.group.remove(e.toss.mesh);
    for (const o of Object.values(e.guns)) o.visible = false;
    corpses.push({ e, time: 0, y: e.pos.y, base: footing(e), knock: 0.5, ...deathOf(isHead || how === 'grenade', e.front) });
    enemies.splice(enemies.indexOf(e), 1); rival = null;
    endRound(true);
  }

  // 판 진행: ready(3, 2, 1) - fight - done - 무기 고르기 - 다음 판
  function enterDuel(where = 'house') {
    let saved = {};
    try { saved = JSON.parse(localStorage.getItem('junigame.duel')) || {}; } catch { /* 처음 값 */ }
    inLobby = false; thirdPerson = gameView === 3; viewBlend = thirdPerson ? 1 : 0; spot = null; field = where;
    duel = { me: 0, foe: 0, round: 0, phase: 'ready', wait: 0, skill: clamp(Number(saved.skill ?? 0.35) || 0, 0.05, DUEL.best), won: Number(saved.won) || 0, lost: Number(saved.lost) || 0 };
    startRound();
    resume(); openPick(true);
  }
  function startRound() {
    const keep = duel.round ? { ...stats } : null, spots = { hospital: WARD_SPOTS, ...arenas?.spots }[field] || DUEL_SPOTS, pair = spots[duel.round % spots.length], swap = Math.random() < 0.5, a = pair[swap ? 1 : 0], b = pair[swap ? 0 : 1], ids = Object.keys(RIVAL_GUNS);
    duel.round++;
    resetGame();
    if (keep) Object.assign(stats, keep);
    player.pos.set(a[0], 0, a[1]);
    player.yaw = Math.atan2(a[0], a[1]); // 가운데 쪽을 보고 시작
    duel.phase = 'ready'; duel.wait = DUEL.ready;
    spawnRival(b[0], b[1], duel.round === 1 ? 'rifle' : ids[Math.floor(Math.random() * ids.length)]);
    drawDuel();
  }
  function endRound(won) {
    if (!duel || duel.phase !== 'fight') return;
    duel.phase = 'done'; duel.wait = DUEL.over; duel.last = won;
    if (won) duel.me++; else duel.foe++;
    duel.skill = clamp(duel.skill + (won ? 0.07 : -0.1), 0.05, DUEL.best); // 이기면 상대가 조금 세지고, 지면 조금 약해짐
    mouse.fire = mouse.click = mouse.aim = false; burst = null;
    message(won ? '이번 판은 내가 이겼어요!' : '이번 판은 상대가 이겼어요', DUEL.over);
    sound.play(won ? 'level' : 'lose', { vol: 0.45, vary: 0 });
    drawDuel();
  }
  function updateDuel(dt) {
    if (duel.net) { updateNet(dt); return; }
    const old = duel.wait;
    if (duel.phase === 'fight') { stats.time += dt; return; }
    duel.wait -= dt;
    if (duel.phase === 'ready') {
      if (duel.wait <= 0) { duel.phase = 'fight'; message('시작!', 1); sound.play('go', { vol: 0.6, vary: 0 }); }
      else if (old === DUEL.ready || Math.ceil(old) !== Math.ceil(duel.wait)) { message(String(Math.ceil(duel.wait)), 1.1); sound.play('tick', { vol: 0.42, rate: 0.8, vary: 0 }); }
    } else if (duel.wait <= 0) {
      const over = Math.max(duel.me, duel.foe) >= DUEL.wins;
      if (!over) { openPick(); return; }
      const won = duel.me > duel.foe;
      if (won) { duel.won++; addPoints(SETTINGS.duelPoints); } else duel.lost++;
      save('duel', JSON.stringify({ skill: duel.skill, won: duel.won, lost: duel.lost }));
      const t = Math.round(stats.time);
      showMenu(won ? 'win' : 'over', won ? '대전에서 이겼어요!' : '아쉽게 졌어요', `${won ? `${SETTINGS.duelPoints}포인트를 받았어요! 내 포인트 ${comma(points)}\n` : ''}나 ${duel.me} : ${duel.foe} 상대\n명중률 ${stats.shots ? Math.round(stats.hits / stats.shots * 100) : 0}% · 헤드샷으로 이긴 판 ${stats.heads} · 싸운 시간 ${Math.floor(t / 60)}분 ${t % 60}초\n지금까지 ${duel.won}번 이기고 ${duel.lost}번 졌어요`, '한 번 더');
    }
  }
  function drawDuel() {
    const dots = (n) => '●'.repeat(n) + '○'.repeat(DUEL.wins - n);
    $('duel').innerHTML = `<span>${net?.n > 1 ? '우리 팀' : '나'} <i>${dots(duel.me)}</i></span><b>${duel.me} : ${duel.foe}</b><span><i>${dots(duel.foe)}</i> 상대</span>`;
  }


  // ---------- 진짜 사람과 하는 대전 ----------
  // 방과 판 진행, 체력과 점수는 together.js가 맡고, 여기서는 보여 주기와 보내기만 함.
  // 상대는 enemies에 type 'rival', net: 그 사람의 번호로 들어가고, 우리 팀은 mates에 들어감 (내 총알은 우리 팀을 지나감)
  const crews = new Map(), LOOKS = ['none', 'fist', 'grenade', 'flashbang', 'karambit', 'balisong', ...SWINGS, ...LONG_GUNS, ...HAND_GUNS];
  const r2 = (v) => Math.round(v * 100) / 100, r3 = (v) => Math.round(v * 1000) / 1000, trio = (v) => [r2(v.x), r2(v.y), r2(v.z)];
  const isTrio = (p) => Array.isArray(p) && p.length === 3 && p.every((v) => Number.isFinite(v) && Math.abs(v) < 500);
  const personOf = (id) => net?.room?.people.find((p) => p.id === id), myTeam = () => personOf(net.id)?.team ?? 0;
  const netSend = (m) => { if (net) net.table.send({ ...m, r: net.r }); };
  function quitNet() { const t = net; net = null; if (!t) return; t.table?.leave(); t.go?.(); for (const m of mates.splice(0)) scene.remove(m.group); for (const c of crews.values()) { scene.remove(c.rig.group); c.rig.dispose?.(); c.tag.material.map.dispose(); c.tag.material.dispose(); } crews.clear(); }
  addEventListener('pagehide', () => net?.table?.leave());

  async function joinTable(o) { // o: { host, code, n }
    const mine = net = { n: o.n, id: null, room: null, r: 0, table: null, busy: true, note: '' }; drawFriends();
    try {
      const t = await window.Together.open({ ...o, map: mapPick, maps: MAPS.filter((m) => m.ready).map((m) => m.id), me: { name: nickname, who: character.id, build: MADE }, on: (m) => { if (net === mine) guard('net', () => netHear(m)); }, closed: (why) => { if (net === mine) netClosed(why); } });
      if (net !== mine) { t.leave(); return; } // 기다리는 동안 그만둠
      net.table = t; net.code = t.code; net.busy = false;
    } catch (e) { if (net !== mine) return; net = null; friendsNote = window.Together.WHY[e.why] || window.Together.WHY.net; }
    drawFriends();
  }
  function netClosed(why) {
    const playing = !!duel?.net, waiting = net.go; quitNet(); friendsNote = why;
    if (playing) { enterLobby(); message(why, 5); } else if (waiting) { resume(); message(why, 5); } else if (state === 'friends') drawFriends();
  }

  function netHear(m) {
    const p = m.id && personOf(m.id);
    if (m.t === 'you') net.id = m.id;
    else if (m.t === 'room') {
      net.room = { ...m, people: m.people.slice(0, 8).map((q, i) => ({ id: String(q.id), name: window.Together.nick(q.name, `${i + 1}번 사람`), who: CHARACTERS.some((c) => c.id === q.who) ? q.who : 'man', team: q.team ? 1 : 0 })) };
      net.n = clamp(Math.round(m.n) || 1, 1, 4); if (MAPS.some((o) => o.id === m.map)) mapPick = m.map; if (state === 'friends') drawFriends();
    } else if (m.t === 'load') netLoad(m.map);
    else if (m.t === 'back') { net.go?.(); net.go = null; enterLobby(); openFriends(net.n); net.note = '한 사람이 나가서 처음부터 다시 모여요.'; drawFriends(); }
    else if (m.t === 'round') { netRound(m); net.go?.(); net.go = null; }
    else if (m.t === 'left') { crews.get(m.id)?.e && dropOut(crews.get(m.id).e); if (duel?.net) message(`${window.Together.nick(m.name, '한 사람')}님이 나갔어요`, 2.5); }
    else if (!duel?.net) return;
    else if (m.t === 'begin') { duel.phase = 'ready'; duel.early = pickFirst = false; duel.wait = DUEL.ready; duel.old = 9; hand = null; $('pick').hidden = true; if (state !== 'play') resume(); lockMouse(true); }
    else if (m.t === 'go') { duel.phase = 'fight'; message('시작!', 1); sound.play('go', { vol: 0.6, vary: 0 }); }
    else if (m.t === 'all') { if (m.r === net.r) for (const [id, s] of Object.entries(m.s)) if (id !== net.id) crews.get(id)?.track.push(s, performance.now() / 1000); }
    else if (m.t === 'hp') netHp(m, p);
    else if (m.t === 'down') netDown(m, p);
    else if (m.t === 'parry') netParry(m);
    else if (m.t === 'block') netBlock(m);
    else if (m.t === 'over') {
      const won = m.win === myTeam(); duel.phase = 'done'; duel.me = m.score[myTeam()]; duel.foe = m.score[1 - myTeam()]; mouse.fire = mouse.click = mouse.aim = false; burst = null;
      message(won ? `이번 판은 ${net.n > 1 ? '우리 팀이' : '내가'} 이겼어요!` : '이번 판은 상대가 이겼어요', DUEL.over); sound.play(won ? 'level' : 'lose', { vol: 0.45, vary: 0 }); drawDuel();
    } else if (m.t === 'pick') { duel.phase = 'pick'; if (state === 'pause') resume(); openPick(); }
    else if (m.t === 'wait') { if (duel.phase === 'pick' && m.left > 0) { net.left = m.left; if (state === 'pick') $('pickNote').textContent = `무기를 고르고 '준비됐어요'를 눌러요. ${m.left}명이 아직 고르는 중이에요.`; } }
    else if (m.t === 'end') netEnd(m);
    else if (m.t === 'shot') netShot(m);
    else if (m.t === 'throw') netThrow(m);
    else if (m.t === 'boom') netBoom(m);
    else if (m.t === 'fx') netFx(m);
  }
  function netLoad(where) {
    net.note = ''; $('friends').hidden = true; if (!MAPS.some((m) => m.id === where && m.ready)) return;
    if (!inLobby || visiting) enterLobby(); else resume();
    net.map = where; lockMouse(true); const mine = net;
    fadeTo('맵을 준비하는 중', async () => {
      if (!maps[where]) await readyArena(where);
      if (net !== mine) return;
      for (const p of net.room.people) if (p.id !== net.id) crewOf(p);
      $('fade').textContent = '다른 사람을 기다리는 중';
      await new Promise((ok) => { mine.go = ok; if (net === mine) netSend({ t: 'loaded' }); else ok(); });
    });
  }
  function crewOf(p) { // 한 사람의 몸과 무기, 머리 위 이름표. 한 번 만들어 대전이 끝날 때까지 씀
    let c = crews.get(p.id); if (c) return c;
    const rig = kit.create(p.who), cv = document.createElement('canvas'), g = cv.getContext('2d'); cv.width = 256; cv.height = 64; rig.group.rotation.order = 'YXZ';
    g.font = '900 34px "Malgun Gothic", sans-serif'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.lineWidth = 8; g.strokeStyle = '#06240f'; g.strokeText(p.name, 128, 32, 240); g.fillStyle = '#7dffa8'; g.fillText(p.name, 128, 32, 240);
    const map = new THREE.CanvasTexture(cv); map.colorSpace = THREE.SRGBColorSpace;
    const tag = new THREE.Sprite(new THREE.SpriteMaterial({ map, depthTest: false, depthWrite: false, toneMapped: false, fog: false, transparent: true })); tag.scale.set(1.2, 0.3, 1); tag.position.y = 2.15; tag.renderOrder = 9; tag.visible = false; rig.group.add(tag);
    crews.set(p.id, c = { rig, tag, guns: {}, track: window.Together.createTrack(), e: null });
    thinShadows(rig.group);
    return c;
  }
  function crewGun(e, look) { // 처음 드는 무기는 그때 만듦
    if (look === 'none' || look === 'fist') return null;
    if (!e.guns[look]) { const g = e.guns[look] = look === 'grenade' ? makeBomb(true) : look === 'flashbang' ? makeFlashbang(true) : makeGun(look, true); e.rig.aim.add(g); restHidden(g); thinShadows(g); }
    return e.guns[look];
  }
  function spotFor(slot, team, m) { // 같은 팀끼리 가까이, 벽 너머가 아닌 빈자리에 나란히 섬
    const spots = { hospital: WARD_SPOTS, ...arenas?.spots }[field] || DUEL_SPOTS, a = spots[m.pair % spots.length][team ^ (m.flip ? 1 : 0)], from = new V3(a[0], 1.2, a[1]), got = [[a[0], a[1]]];
    for (let r = 1.7; got.length <= slot && r < 9; r += 0.85) for (let i = 0; i < 12 && got.length <= slot; i++) {
      const x = a[0] + Math.sin(i * Math.PI / 6) * r, z = a[1] + Math.cos(i * Math.PI / 6) * r;
      if (freeAt(x, z) && canSee(from, new V3(x, 1.2, z)) && got.every(([u, v]) => Math.hypot(u - x, v - z) > 1.5)) got.push([x, z]);
    }
    return got[Math.min(slot, got.length - 1)];
  }
  function netRound(m) {
    const first = !duel?.net, keep = first ? null : { ...stats };
    if (first) { inLobby = false; thirdPerson = gameView === 3; viewBlend = thirdPerson ? 1 : 0; spot = null; field = net.map; duel = { net: true, me: 0, foe: 0, round: 0, phase: 'ready', wait: 0, skill: 0 }; }
    net.r = duel.round = m.round; duel.me = m.score[myTeam()]; duel.foe = m.score[1 - myTeam()]; net.sent = 0; net.left = 0; net.shield = false;
    resetGame(); if (keep) Object.assign(stats, keep);
    const mine = spotFor(m.slots[net.id] || 0, myTeam(), m); player.pos.set(mine[0], 0, mine[1]); player.yaw = Math.atan2(mine[0], mine[1]);
    duel.phase = 'ready'; duel.wait = DUEL.ready; duel.old = 9;
    for (const p of net.room.people) {
      if (p.id === net.id) continue;
      const c = crewOf(p), at = spotFor(m.slots[p.id] || 0, p.team, m), { rig, guns } = c, mate = p.team === myTeam();
      for (const q of rig.materials) if (q.userData.clean) q.color.copy(q.userData.clean);
      rig.glow(0); rig.mix = null; for (const g of Object.values(guns)) g.visible = false; c.track.clear(); c.tag.visible = mate;
      rig.group.position.set(at[0], 0, at[1]); rig.group.rotation.set(0, Math.atan2(at[0], at[1]), 0); rig.group.visible = true; scene.add(rig.group);
      const e = c.e = { net: p.id, name: p.name, mate, rig, guns, track: c.track, group: rig.group, pos: rig.group.position, head: new V3(at[0], 1.65, at[1]), main: { emissive: { setHex: (h) => rig.glow(h ? 0x5a1410 : 0) }, dispose() {} },
        type: 'rival', hp: DUEL.hp, seed: 0.5, cool: 0, swing: 0, stagger: 0, flash: 0, walk: 0, shown: 0, recoil: 0, spark: 0, freeze: 0, was: rig.group.position.clone(), look: 'none', w: WEAPONS[0], blade: { cut: 9, free: 0, spin: 0, at: new V3(), lean: new THREE.Euler(), hold: { p: new V3(), dir: new V3(), palm: new V3(), curl: [0, 0, 0, 0], thumb: 0.7, out: 0.02 } } };
      (mate ? mates : enemies).push(e);
    }
    drawDuel(); $('friends').hidden = true; if (state !== 'play') resume();
    if (m.first) { duel.phase = 'pick'; duel.early = true; openPick(true); } else lockMouse(true); // 첫 판은 무기부터 고름. 심판이 begin을 보내면 셋을 셈
  }
  function dropOut(e) { // 나간 사람은 그 자리에서 사라짐
    const list = e.mate ? mates : enemies, i = list.indexOf(e); if (i >= 0) { list.splice(i, 1); scene.remove(e.group); }
  }
  function updateNet(dt) {
    if (duel.phase === 'fight') stats.time += dt;
    if (duel.phase === 'ready') { duel.wait = Math.max(0.01, duel.wait - dt); const n = Math.ceil(duel.wait); if (n !== duel.old) { duel.old = n; message(String(n), 1.1); sound.play('tick', { vol: 0.42, rate: 0.8, vary: 0 }); } } // 시작은 심판이 알려 줄 때
    for (const e of [...mates]) updateCrew(e, dt);
    if (shielding() !== net.shield) { net.shield = shielding(); netSend({ t: 'guard', k: 'shield', on: net.shield }); }
    if ((net.sent -= dt) <= 0) { net.sent = 0.05; netSend({ t: 's', s: myState() }); }
  }
  let myPose = null; // 이번 순간 내 몸이 취한 자세 (updateCamera에서 채움)
  function myState() {
    const o = myPose || {}, L = player.ladder && player.ladder !== true;
    const flags = (o.air ? 1 : 0) | (o.slide ? 2 : 0) | (player.frozen > 0 ? 4 : 0) | (player.lifted > 0 ? 8 : 0) | (jetTime > 0 && weapon.fire === 'flame' && armed() ? 16 : 0) | (jabHand < 0 ? 32 : 0) | (knife.heavy ? 64 : 0) | (L ? 128 : 0) | (parrying() ? 256 : 0) | (sawing() ? 512 : 0);
    return [r3(performance.now() / 1000), r2(player.pos.x), r2(player.pos.y), r2(player.pos.z), r3(player.yaw), r3(player.pitch), flags, lastShown || 'none', r2(o.crouch || 0), r2(climbBlend), L ? r2(player.pos.y - L.y0) : 0, r2(player.climbPhase || 0), r2(o.mantle || 0), r2(o.toss || 0), r2(reload > 0 ? reload : 0), r2(punch), net.cuts || 0, r3(body.rotation.y), r2(player.vy), ALL_WEAPONS.indexOf(weapon)];
  }
  function updateCrew(e, dt) { // 다른 사람의 몸: 받은 값을 그대로 따라 함
    const now = performance.now() / 1000, s = e.track.at(now), g = e.group; e.flash -= dt; e.spark -= dt; e.shown -= dt; e.recoil *= Math.exp(-18 * dt); e.stagger = Math.max(0, e.stagger - dt * 2.5); e.liftWait = Math.max(0, (e.liftWait || 0) - dt); e.lift = Math.max(0, (e.lift || 0) - dt); e.iced = Math.max(0, (e.iced || 0) - dt);
    const v = (i, a, b) => s && Number.isFinite(s[i]) ? clamp(s[i], a, b) : 0, flags = v(6, 0, 1023) | 0;
    if (s) { e.pos.set(clamp(s[1], -HALF, HALF), clamp(s[2], -1, 40), clamp(s[3], -HALF, HALF)); e.yaw = s[4]; e.pitch = clamp(s[5], -1.5, 1.5); const w = ALL_WEAPONS[v(19, 0, 99) | 0]; if (w) e.w = w; }
    const look = s && LOOKS.includes(s[7]) ? s[7] : 'rifle', yaw = e.yaw ?? g.rotation.y, gun = crewGun(e, look), long = LONG_GUNS.includes(look), hand = HAND_GUNS.includes(look), toss = v(13, 0, 1.2);
    if (e.look !== look) { e.rig.keep(); e.look = look; }
    if (e.rig.mix) e.rig.mix.k += dt / (e.rig.mix.time || 0.25);
    for (const [id, o] of Object.entries(e.guns)) o.visible = id === look && !(isBomb(id) && toss > TOSS.go);
    const jab = v(15, -0.5, 1.5), recoil = e.recoil;
    if (gun) {
      if (look === 'minigun') gun.position.set(0.16, -0.36, -0.2 + recoil * 0.03); else if (look === 'rpg') gun.position.set(0.17, 0.03, -0.4 + recoil * 0.04); else if (long) gun.position.set(0.13, -0.09, -0.36 + recoil * 0.04); else if (hand) gun.position.set(0.12, -0.02, -0.52 + recoil * 0.05);
      const f = gun.userData.flash; if (f) { f.visible = e.spark > 0; if (f.visible) f.material.rotation = rand(0, 6.28); }
    }
    const frozen = !!(flags & 4) && e.iced <= 0; e.freeze = frozen ? 1 : 0;
    if (frozen && !e.ice) { e.ice = new THREE.Mesh(iceGeo, iceMat); e.ice.position.y = 0.95; g.add(e.ice); } else if (!frozen && e.ice) { g.remove(e.ice); e.ice = null; }
    const cuts = v(16, 0, 1e6); if (s && e.cuts !== undefined && cuts !== e.cuts) { e.blade.cut = 0; e.blade.heavy = !!(flags & 64); sound.play('swing', { vol: 0.5, rate: look === 'fist' ? 0.8 : 1.1, from: heard(e.pos) }); } if (s) e.cuts = cuts;
    const edge = look === 'karambit' || look === 'balisong'; if (edge) moveBlade(e.blade, look, dt);
    if (swings[look] && gun) {
      const m = swings[look], k = e.sword?.look === look ? e.sword : e.sword = Object.assign(m.create(), { look }), saw = !!(flags & 512); e.blade.cut += dt; m.move(k, e.blade.cut, look === 'chainsaw' ? saw : !!(flags & 256), dt, e.blade.heavy);
      gun.userData.hold = k.hold; gun.position.copy(k.p).add(look === 'shield' ? SHIELD_AT : SWORD_AT); gun.quaternion.copy(k.q); spinChain(gun, saw); if (gun.userData.cracks) gun.userData.cracks.visible = e.broke === duel.round;
      if (saw && !((e.roar = (e.roar || 0) - dt) > 0)) { e.roar = 0.36; sound.play('sawburst', { vol: 0.9, vary: 0.04, most: 4, from: heard(e.pos) }); }
    }
    const vx = (e.pos.x - e.was.x) / (dt || 1), vz = (e.pos.z - e.was.z) / (dt || 1), c = Math.cos(yaw), n = Math.sin(yaw), fast = Math.hypot(vx, vz), still = fast > 16; e.was.copy(e.pos);
    g.rotation.y = s && Number.isFinite(s[17]) ? s[17] : yaw;
    const left = v(14, 0, 10), full = e.w.reload || 1; if (left > 0 && !(e.reload > 0)) e.loadAt = 0; e.reload = left;
    if (left > 0 && e.w.reload) rivalLoads(e);
    const climbing = v(9, 0, 1), air = !!(flags & 1), sliding = !!(flags & 2);
    if (sliding && !e.sliding) { sound.play('whoosh', { vol: 0.3, rate: 1.3, from: heard(e.pos) }); sound.play(slideSound(e.pos), { vol: 0.75, vary: 0.05, most: 2, from: heard(e.pos) }); } e.sliding = sliding; e.low = v(8, 0, 1.6) * 0.5; if (sliding && Math.random() < dt * 22) fire.dust(e.pos, 0.5, 1);
    if (!air && e.air && v(18, -40, 20) <= 0) sound.play('land', { vol: 0.3, from: heard(e.pos) }); e.air = air;
    e.rig.hero({ climb: climbing > 0.02 ? climbing : 0, rungs: flags & 128 ? [v(10, 0, 40), 0.36] : null, climbPhase: v(11, 0, 1e5), mantle: v(12, 0, 1), weapon: long ? 'rifle' : hand ? 'pistol' : look === 'flashbang' ? 'grenade' : look, knife: e.blade.hold, slash: e.blade.at, lean: look === 'balisong' ? e.blade.lean : null, pitch: e.pitch || 0, vel: still ? { x: 0, z: 0 } : { x: vx * c - vz * n, z: vx * n + vz * c }, dt: frozen ? 0 : dt, turn: yaw, hurt: Math.min(1, e.stagger * 1.4), toss, crouch: v(8, 0, 1.6),
      slide: sliding ? 1 : 0, air, vy: v(18, -40, 20), bob: 0, lag: 0, dip: left > 0 ? Math.sin((1 - clamp(left / full, 0, 1)) * Math.PI) : 0, recoil, punch: jab, hand: flags & 32 ? -1 : 1, time: frozen ? 0 : now + 3, gun: !gun || edge ? null : gun });
    if (edge) { e.rig.aim.updateMatrix(); putBlade(gun, e); }
    if (isBomb(look) && gun) inPalm(gun, e.rig);
    if (e.rig.stepped() && !air && !sliding && climbing < 0.1 && fast > 1 && fast < 16) footstep(e.pos, fast > 6.5 ? 0.6 : fast > 3.6 ? 0.42 : 0.1, 1, heard(e.pos));
    if (flags & 16 && gun?.userData.muzzle) { const tip = gun.userData.muzzle.getWorldPosition(new V3()), dir = wayOf(yaw, e.pitch || 0), stop = rayWorld(tip, dir); fire.jet(tip, dir, 7.3, stop < 7.3 ? stop : Infinity, dt, firePos.set(0, 0, 0)); fire.shine(tip.addScaledVector(dir, Math.min(stop, 7.3) * 0.5), 30); if (!((e.roar = (e.roar || 0) - dt) > 0)) { e.roar = 0.35; sound.play('whoosh', { vol: 0.5, rate: 0.6, most: 2, from: heard(e.pos) }); } }
    e.head.copy(e.rig.pos('Head')).add(HEAD_UP).applyAxisAngle(UP, g.rotation.y).add(e.pos);
    if ((e.peek = (e.peek || 0) - dt) <= 0) { e.peek = 0.2; if (!e.mate && canSee(eyePos(), e.head)) e.shown = Math.max(e.shown, 1); }
    if (frozen && e.flash <= 0) e.rig.glow(0x1f6f9e); else e.main.emissive.setHex(e.flash > 0 && !(e.fire > 0) ? 1 : 0);
  }
  const wayOf = (yaw, pitch) => new V3(-Math.sin(yaw) * Math.cos(pitch), Math.sin(pitch), -Math.cos(yaw) * Math.cos(pitch));
  function moveBlade(b, look, dt) { // 다른 사람이 든 칼: 카람빗은 손가락에 걸고 돌리고, 발리송은 쥐고 있음. 벨 때는 휘두름
    b.cut += dt; const t = b.cut, busy = t < 0.36, grip = look === 'karambit' ? CUT_HOLD : BALI_HOLD, full = Math.PI * 2;
    b.free += ((busy || look !== 'karambit' ? 0 : 1) - b.free) * (1 - Math.exp(-(busy ? 45 : 11) * dt));
    b.spin = busy ? b.spin * Math.exp(-45 * dt) : (b.spin + 12.5 * b.free * dt) % full;
    const s = THREE.MathUtils.smoothstep(t, 0, 0.17), out = Math.min(1, t / 0.03) * (1 - THREE.MathUtils.smoothstep(t, 0.2, 0.42));
    b.at.set((-0.1 + 0.3 * s) * out, (b.heavy ? 0.2 - 0.3 * s : 0.1 - 0.04 * s) * out, (0.08 + 0.12 * Math.sin(s * Math.PI)) * out); b.lean.set(-0.2, (-0.4 + 0.75 * s) * out, 0);
    for (const k of ['p', 'dir', 'palm']) b.hold[k].copy(grip[k]).lerp(SPIN_HOLD[k], b.free); b.hold.dir.normalize(); b.hold.palm.normalize();
    for (let i = 0; i < 4; i++) b.hold.curl[i] = grip.curl[i] + (SPIN_HOLD.curl[i] - grip.curl[i]) * b.free; b.hold.out = grip.out + (SPIN_HOLD.out - grip.out) * b.free; b.hold.thumb = 0.75;
  }
  function putBlade(g, e) {
    const d = g.userData.flip;
    if (d) { e.rig.knife(0, 0, knifeM).multiply(palmTurn.makeRotationX(flip.lean)).multiply(palmTurn.makeTranslation(flip.grip.x, flip.grip.y, flip.grip.z)); d.blade.rotation.x = d.bite.rotation.x = 0; } else e.rig.knife(e.blade.spin, e.blade.free, knifeM);
    knifeM.premultiply(tmpM.copy(e.rig.aim.matrix).invert()).decompose(g.position, g.quaternion, one);
  }

  // 내가 맞힌 것은 심판에게 알리고, 체력이 줄었다는 답이 오면 그때 줄어듦
  function netHit(e, amount, isHead, at, how) { netSend({ t: 'hit', id: e.net, amount: r2(amount), head: !!isHead, how: how === 'gun' ? weapon.id : how, at: trio(at) }); }
  function netHp(m, p) {
    if (!p) return; const amount = clamp(m.amount, 0, 400);
    if (m.id === net.id) {
      player.hp = clamp(m.hp, 0, SETTINGS.playerHp); if (player.frozen > 0) { player.frozen = 0; player.slowed = Math.min(player.slowed || 0, 2); }
      const by = crews.get(m.by)?.e; if (player.hp > 0 || amount) feelHit(amount, by ? by.pos.clone() : isTrio(m.at) && !m.by ? new V3(...m.at) : null, m.how === 'burn'); return;
    }
    const e = crews.get(m.id)?.e; if (!e) return; e.hp = m.hp; e.flash = 0.08; e.stagger = Math.min(1, e.stagger + amount / 70); if (m.how === 'burn') e.fire = Math.max(e.fire || 0, 0.6);
    if (m.by !== net.id && isTrio(m.at)) { const at = new V3(...m.at); if (m.how !== 'burn') fire.blood(at, wayFrom(at), m.head ? 1.7 : 1); }
  }
  function netParry(m) { // 누가 카타나로 총알을 튕겨 냄. 튕긴 총알에 다친 것은 hp로 따로 옴
    const spot = (id) => id === net.id ? { pos: player.pos, yaw: player.yaw } : crews.get(id)?.e, q = spot(m.id), p = spot(m.by); if (!q || !p) return;
    const to = new V3(p.pos.x, p.pos.y + 1.2, p.pos.z), mine = m.id === net.id; clang(bladeSpot(q.pos, Math.atan2(q.pos.x - to.x, q.pos.z - to.z), mine ? player.eye - 0.2 : 1.35), to, mine);
    if (!mine) { q.hp = clamp(Number(m.hp) || 1, 1, 400); if (q.sword) q.sword.clash = 0; if (m.by === net.id) message('카타나에 튕겼어요!', 0.9); }
  }
  function netBlock(m) { // 누가 방패로 총알을 막음
    const mine = m.id === net.id, q = mine ? player : crews.get(m.id)?.e, p = m.by === net.id ? player : crews.get(m.by)?.e; if (!q || !p) return;
    const left = clamp(Number(m.left) || 0, 0, 500); dent(bladeSpot(q.pos, Math.atan2(q.pos.x - p.pos.x, q.pos.z - p.pos.z), 1.25), mine, left <= 0);
    if (mine) shieldHp = left; else { if (q.sword) q.sword.clash = 0; if (left <= 0) q.broke = duel.round; if (m.by === net.id) message(left > 0 ? '방패에 막혔어요!' : '방패를 부쉈어요!', 0.9); }
  }
  function netDown(m, p) {
    if (!p) return; const killer = personOf(m.by), how = howName(m.how), team = (q) => q && q.team === myTeam();
    if (m.id === net.id) {
      player.hp = 0; reload = 0; burst = null; player.frozen = player.lifted = 0; mouse.fire = mouse.aim = false; if (killer) message(`${killer.name}님에게 쓰러졌어요`, 2);
    } else {
      const e = crews.get(m.id)?.e, list = e && (e.mate ? mates : enemies), i = e ? list.indexOf(e) : -1; if (i < 0) return;
      if (m.by === net.id) { stats.kills++; if (m.head) stats.heads++; hitMark = 0.3; $('hitMark').style.color = '#ff4d3d'; $('hitMark').style.setProperty('--s', 1.35); }
      list.splice(i, 1); e.main.emissive.setHex(0); if (e.ice) { e.group.remove(e.ice); e.ice = null; } for (const g of Object.values(e.guns)) g.visible = false; const c = crews.get(m.id); c.tag.visible = false; if (e.fire > 0) e.fire = 2.5;
      corpses.push({ e, time: 0, y: e.pos.y, base: Math.max(0, groundAt(e.pos)), knock: 0.5, ...deathOf(m.head || m.how === 'grenade' || m.how === 'rpg', e.front) });
    }
    feel.feed(killer ? `${m.by === net.id ? '나' : killer.name} · ${how}` : how, m.id === net.id ? '나' : p.name, !!m.head); if (net.n > 1 && m.id !== net.id && team(p)) message(`${p.name}님이 쓰러졌어요`, 1.5);
  }
  function netEnd(m) {
    const won = m.win === myTeam(), t = Math.round(stats.time), score = `${net.n > 1 ? '우리 팀' : '나'} ${m.score[myTeam()]} : ${m.score[1 - myTeam()]} 상대`; duel.me = m.score[myTeam()]; duel.foe = m.score[1 - myTeam()]; duel.phase = 'done'; $('pick').hidden = true;
    if (m.why === 'left') { showMenu('over', '상대가 나갔어요', `대전이 끝났어요.\n${score}`, '방으로 돌아가기'); return; }
    if (won) addPoints(SETTINGS.duelPoints);
    showMenu(won ? 'win' : 'over', won ? '대전에서 이겼어요!' : '아쉽게 졌어요', `${won ? `${SETTINGS.duelPoints}포인트를 받았어요! 내 포인트 ${comma(points)}\n` : ''}${score}\n명중률 ${stats.shots ? Math.round(stats.hits / stats.shots * 100) : 0}% · 쓰러뜨린 사람 ${stats.kills} · 싸운 시간 ${Math.floor(t / 60)}분 ${t % 60}초`, '방으로 돌아가기');
  }
  function netShot(m) {
    const e = crews.get(m.from)?.e, w = ALL_WEAPONS.find((q) => q.id === m.w); if (!e || !w || !isTrio(m.o) || !Array.isArray(m.d)) return;
    const eye = new V3(...m.o), gun = crewGun(e, w.look || w.id); e.spark = 0.05; e.recoil = w.pellets ? 2 : 1; e.shown = 1.5; e.group.updateMatrixWorld(true);
    const tip = gun?.userData.muzzle ? gun.userData.muzzle.getWorldPosition(new V3()) : eye.clone();
    for (const d of m.d.slice(0, 12)) {
      if (!Array.isArray(d) || d.length !== 5 || !d.every(Number.isFinite)) continue;
      const dir = new V3(d[0], d[1], d[2]), len = clamp(d[3], 0.1, 120); if (dir.lengthSq() < 0.5) continue; dir.normalize(); const end = eye.clone().addScaledVector(dir, len);
      tracer(tip, end, w.beam); if (!e.mate) whiz(eye, dir, len);
      if (d[4] || len >= 119) continue;
      const drum = !w.lift && toys.shot(map, eye, dir, len); if (w.beam) continue; impact(end, 0.9); const n = end.y > 0.02 && !drum ? surfaceNormal(end) : null; if (n) feel.hole(end, n, w.pellets ? 0.09 : 0.13);
    }
    const s = SHOTS[w.id]; if (s) { const from = heard(e.pos); sound.play(s.name, { ...s, from, delay: Math.min(0.2, from.far / 340), echo: s.name === 'silent' ? 0.12 : 1 }); } else if (w.beam) tone(1500, 420, 0.06, 0.03, 'sawtooth');
  }
  const shotId = () => `${net.id}-${net.shots = (net.shots || 0) + 1}`;
  function netThrow(m) { // 다른 사람이 던진 것은 날아가는 모습만 보여 주고, 터지는 때와 자리는 던진 사람이 알려 줌
    const w = ALL_WEAPONS.find((q) => q.id === m.k); if (!w || !isTrio(m.p) || !isTrio(m.v)) return; const p = new V3(...m.p), v = new V3(...m.v), n = String(m.n);
    if (w.fire === 'rocket') {
      const mesh = new THREE.Group(); mesh.add(arsenal.rocket()); part(mesh, flameCore, 0.05, 0.05, 0.16, 0, 0, 0.24, false); mesh.position.copy(p); mesh.lookAt(p.clone().sub(v)); scene.add(mesh); rockets.push({ mesh, dir: v.normalize(), w, life: 4, net: n });
      const from = heard(p); sound.play('shotgun', { vol: 0.5, rate: 0.7, from }); sound.play('whoosh', { vol: 1, rate: 0.95, from }); const e = crews.get(m.from)?.e; if (e) { e.recoil = 2; e.spark = 0.05; } return;
    }
    if (!throwMeshes[w.look]) return; const mesh = throwMeshes[w.look](); if (w.impact) mesh.scale.setScalar(0.28); else if (w.id === 'grenade') mesh.scale.multiplyScalar(1.7); mesh.position.copy(p); scene.add(mesh);
    bombs.push({ mesh, vel: v, w, life: (w.impact ? 6 : w.fuse) + 0.4, net: n }); sound.play('swing', { vol: 0.4, rate: 0.75, from: heard(p) });
  }
  function netBoom(m) {
    const w = ALL_WEAPONS.find((q) => q.id === m.k); if (!w || !isTrio(m.p)) return; const p = new V3(...m.p), foe = !crews.get(m.from)?.e?.mate;
    for (const list of [bombs, rockets]) { const i = list.findIndex((b) => b.net === String(m.n)); if (i >= 0) { scene.remove(list[i].mesh); list.splice(i, 1); } }
    if (state !== 'play') return;
    if (w.id === 'flashbang') flashBurst(p, w, foe ? 'foe' : 'mate'); else if (w.id === 'freeze') freezeBurst(p, w, true); else explode(p, 0, w.radius || SETTINGS.grenadeRadius, w.id, null, 'show');
  }
  function sendFx(e, k, o) { netSend({ t: 'fx', id: e.net, k, ...o }); }
  function netFx(m) { // 내가 당한 것: 얼기, 공중에 뜨기, 밀리기
    if (player.hp <= 0) return;
    if (m.k === 'freeze') { player.frozen = clamp(Number(m.time) || 0, 0, 5); player.slowed = player.frozen + 2; reload = 0; burst = null; sparks(new V3(player.pos.x, player.pos.y + 1.1, player.pos.z), iceMat, 12, 0.12, 3); tone(1800, 500, 0.4, 0.1, 'triangle'); message('꽁꽁 얼었어요!', 1.5); }
    else if (m.k === 'lift') { player.lifted = clamp(Number(m.time) || 0, 0, 4); Object.assign(player, { climbing: false, ladder: false, mantle: null, slide: 0 }); tone(200, 700, 0.5, 0.1, 'sine'); message('몸이 떠올라요!', 1.5); }
    else if (m.k === 'push' && Number.isFinite(m.x) && Number.isFinite(m.z)) { player.push.set(clamp(m.x, -16, 16), 0, clamp(m.z, -16, 16)); }
  }
  function watchMate(dt) { // 쓰러진 뒤에는 살아 있는 우리 팀을 따라다니며 봄
    if (!net || !duel?.net || player.hp > 0 || !(player.downTime > 1.8)) { watching = null; return; }
    if (!mates.includes(watching)) { watching = mates[0] || null; if (watching) message(`${watching.name}님을 보고 있어요`, 2); } const e = watching; if (!e) return;
    const eye = new V3(e.pos.x, e.pos.y + 1.75, e.pos.z), back = wayOf(e.yaw || 0, (e.pitch || 0) * 0.5).negate(); back.y += 0.18; back.normalize();
    camera.position.copy(eye).addScaledVector(back, clamp(rayWorld(eye, back, true) - 0.25, 0.3, 3.6)); camera.rotation.set((e.pitch || 0) * 0.5 - 0.08, e.yaw || 0, 0); viewModel.visible = false; body.visible = true;
  }
  let watching = null;

  // ---------- AI와 할지 사람과 할지 고르기, 방 만들고 들어가기 ----------
  let nickname = '', friendsNote = '', friendsN = 1, askWho = false;
  try { nickname = window.Together.nick(localStorage.getItem('junigame.nick'), ''); } catch { /* 처음 */ }
  const el = (tag, text, cls) => { const e = document.createElement(tag); if (text !== undefined) e.textContent = text; if (cls) e.className = cls; return e; };
  function openFriends(n) {
    friendsN = n; askWho = n === 1 && !net; friendsNote = ''; state = 'friends'; mouse.fire = mouse.click = mouse.aim = false; for (const k in keys) keys[k] = false;
    $('friends').hidden = false; drawFriends(); if (document.pointerLockElement) document.exitPointerLock();
  }
  function closeFriends() { quitNet(); $('friends').hidden = true; state = 'play'; }
  function drawFriends() {
    const n = net?.room ? net.n : friendsN, room = net?.room, box = $('friendsBox'), host = room && room.host === net.id, again = (text, work, cls) => { const b = el('button', text, cls); b.onclick = () => { b.blur(); work(); }; return b; };
    $('friendsTitle').textContent = `${n}:${n} 대전`; $('friendsBack').textContent = net ? '방에서 나가기' : '로비로 돌아가기';
    if (askWho) {
      $('friendsSay').textContent = '누구와 싸울까요?';
      const row = el('div', undefined, 'two'), a = again('', () => { $('friends').hidden = true; openMaps(1); }), b = again('', () => { askWho = false; drawFriends(); }); a.append('AI와 하기', el('small', '컴퓨터 상대와 바로 시작해요')); b.append('사람과 하기', el('small', '친구가 방 번호로 들어와요')); row.append(a, b); box.replaceChildren(row); return;
    }
    if (net && !room) { $('friendsSay').textContent = net.busy && !net.table ? '잇는 중이에요. 조금만 기다려 주세요.' : '방에 들어가는 중이에요.'; box.replaceChildren(); return; }
    if (!net) {
      $('friendsSay').textContent = friendsNote || `한 사람이 방을 만들고, 나머지는 방 번호를 넣고 들어와요. 사람이 ${n * 2}명 모여야 시작할 수 있어요. 대전에서는 모두 0포인트로 시작하고, 기본 무기와 자기가 포인트로 산 무기만 쓸 수 있어요.`;
      const name = el('input'), code = el('input'), row = el('div', undefined, 'two'), make = el('div'), come = el('div'), line = el('label', '별명 '); name.id = 'friendsName'; name.maxLength = 8; name.value = nickname; name.placeholder = '진짜 이름 말고 별명'; line.append(name);
      name.oninput = () => { nickname = window.Together.nick(name.value, ''); save('nick', nickname); };
      code.id = 'friendsCode'; code.maxLength = 6; code.inputMode = 'numeric'; code.placeholder = '방 번호 6자리'; code.oninput = () => { code.value = code.value.replace(/\D/g, ''); }; const go = () => { if (code.value.length === 6) joinTable({ host: false, code: code.value, n }); else $('friendsSay').textContent = '방 번호는 숫자 6개예요.'; }; code.onkeydown = (e) => { if (e.key === 'Enter') go(); };
      make.append(el('h2', '내가 방 만들기'), again('방 만들기', () => joinTable({ host: true, n }))); come.append(el('h2', '친구 방에 들어가기'), code, again('들어가기', go)); row.append(make, come); box.replaceChildren(line, row); return;
    }
    const count = room.people.length, need = n * 2 - count; $('friendsSay').textContent = net.note || (need > 0 ? `${need}명이 더 와야 시작할 수 있어요. 친구에게 방 번호를 알려 주세요.` : host ? '모두 모였어요! 시작할 수 있어요.' : '모두 모였어요! 방을 만든 사람이 시작하기를 기다려요.');
    const num = el('p', undefined, 'code'); num.append('방 번호 ', el('b', net.code || '')); const teams = el('div', undefined, 'two');
    for (const t of [0, 1]) {
      const col = el('div', undefined, t ? 'red' : 'blue'); col.append(el('h2', t ? '빨강 팀' : '파랑 팀')); const list = room.people.filter((p) => p.team === t);
      for (let i = 0; i < n; i++) { const p = list[i], may = p && n > 1 && (p.id === net.id || host); const b = may ? again(`${p.name}${p.id === net.id ? ' (나)' : ''}`, () => net?.table?.send({ t: 'move', id: p.id })) : el('span', p ? `${p.name}${p.id === net.id ? ' (나)' : ''}` : '기다리는 중…', p ? '' : 'empty'); if (may) b.append(el('small', '누르면 팀 바꾸기')); col.append(b); }
      teams.append(col);
    }
    const where = el('div', undefined, 'where'); for (const m of MAPS.filter((q) => q.ready)) { const b = host ? again('', () => net?.table?.send({ t: 'map', map: m.id })) : el('span'); b.className = m.id === room.map ? 'on' : ''; const i = el('img'); i.src = window.MAP_PICS?.[m.id] || ''; i.alt = ''; b.append(i, m.name); where.append(b); }
    box.replaceChildren(num, teams, el('p', host ? '싸울 맵을 골라요' : '맵은 방을 만든 사람이 골라요'), where); if (host) { const b = again('대전 시작', () => net?.table?.send({ t: 'start' })); b.disabled = need > 0; box.append(b); }
  }
  $('friendsBack').onclick = () => { $('friendsBack').blur(); if (net) { quitNet(); askWho = false; friendsNote = ''; drawFriends(); } else { closeFriends(); lockMouse(); } };

  // ---------- 5라운드의 보스: 거대 좀비 ----------
  // act: rise 땅에서 솟기, roar 포효, walk 걷기, swipe 휘두르기, slam 땅 내리치기, charge 돌진, stun 어지러움, sink 땅속으로
  const BOSS_SIZE = 2.1, BOSS_DEEP = 4.6, slamMark = new THREE.Group(), dashMark = new THREE.Group(), SLAM = 4.6;
  {
    const red = (o) => new THREE.MeshBasicMaterial({ color: 0xff2a1a, transparent: true, depthWrite: false, side: THREE.DoubleSide, toneMapped: false, ...o });
    const c = document.createElement('canvas'); c.width = 4; c.height = 32;
    const g = c.getContext('2d'), f = g.createLinearGradient(0, 0, 0, 32); f.addColorStop(0, '#000'); f.addColorStop(1, '#fff'); g.fillStyle = f; g.fillRect(0, 0, 4, 32);
    const wall = red({ opacity: 0.75, alphaMap: new THREE.CanvasTexture(c) }), floor = red({ opacity: 0.2 });
    const rim = new THREE.Mesh(new THREE.CylinderGeometry(1, 1, 1, 64, 1, true).translate(0, 0.5, 0), wall), fill = new THREE.Mesh(new THREE.CircleGeometry(1, 48).rotateX(-Math.PI / 2), floor);
    rim.scale.set(SLAM, 0.8, SLAM); fill.position.y = 0.3; slamMark.add(rim, fill); slamMark.userData.fill = fill;
    for (const x of [-1.1, 1.1]) { const m = new THREE.Mesh(new THREE.PlaneGeometry(1, 0.7).rotateY(Math.PI / 2).translate(x, 0.35, -0.5), wall); dashMark.add(m); }
    dashMark.add(new THREE.Mesh(new THREE.PlaneGeometry(2.2, 1).rotateX(-Math.PI / 2).translate(0, 0.3, -0.5), floor));
    scene.add(slamMark, dashMark);
  }
  let boss = null, taught = {};
  const DOCTOR = { scream: ['laugh3', 1.35], growl: ['grunt3', 1.3], moan: ['whisper1', 1.3] }; // 의사의 목소리: [소리, 높낮이 조절]
  const bossSound = (name, vol, rate) => boss.rig.calm && DOCTOR[name] ? sound.play(DOCTOR[name][0], { vol, rate: rate * DOCTOR[name][1], vary: 0.05, from: heard(boss.pos) }) : sound.play(name, { vol, rate, vary: 0.05, from: heard(boss.pos) });
  function bossDo(act, time = 0) {
    boss.act = act; boss.t = 0; boss.last = time; boss.done = false; boss.brokeAct = null;
    slamMark.visible = dashMark.visible = false;
  }
  function bossSpot(near, far, outside) { // 몸이 들어가는 넓은 자리 고르기. 되도록 눈앞에
    const look = lookDir().setY(0).normalize(), eye = eyePos();
    let best = null, top = -Infinity;
    for (let i = 0; i < 260; i++) {
      const x = Math.floor(rand(1, N - 1)), z = Math.floor(rand(1, N - 1));
      if (blockedBig[z * N + x]) continue;
      const p = new V3(x - HALF + 0.5, 0, z - HALF + 0.5), to = p.clone().sub(player.pos).setY(0), d = to.length();
      if (d < near || d > far || (outside && !ward() && Math.abs(p.x) < 19 && Math.abs(p.z) < 13)) continue;
      const score = to.divideScalar(d).dot(look) * 2 + (canSee(eye, p.clone().setY(1.6)) ? 2 : 0) + (distBig[z * N + x] >= 0 ? 3 : 0) + Math.random() * 0.4;
      if (score > top) { top = score; best = p; }
    }
    return best;
  }
  function spawnBoss() {
    updatePaths(blockedBig, distBig);
    const p = bossSpot(9, 17, true) || bossSpot(5, 30) || new V3(0, 0, 14), doctor = ward(), rig = doctor ? kit.surgeon() : kit.monster(), size = doctor ? 1.56 : BOSS_SIZE;
    $('boss').firstChild.textContent = doctor ? '괴물 의사' : '거대 좀비';
    rig.group.rotation.order = 'YXZ'; rig.group.scale.set(size * 1.05, size, size * 1.05);
    rig.group.position.copy(p).setY(doctor ? 0 : -BOSS_DEEP); scene.add(rig.group);
    rig.group.rotation.y = Math.atan2(p.x - player.pos.x, p.z - player.pos.z);
    boss = { rig, group: rig.group, head: new V3(p.x, -1, p.z), main: { emissive: { setHex: (c) => rig.glow(c ? 0x3a0d0a : 0) }, dispose: () => { rig.dispose(); rig.group.traverse((m) => { if (m.isMesh && !m.isSkinnedMesh) m.geometry.dispose(); }); } }, type: 'boss', size, pos: rig.group.position,
      hp: ENEMY_TYPES.boss.hp, seed: 0.3, cool: 1.2, swing: 0, stagger: 0, voice: 3, flash: 0, walk: 0, duck: 0, pose: { run: 0, raise: 0, smash: 0, roar: 0, swipe: 0, stun: 0 }, gift: 0, still: 0, was: p.clone(), dir: new V3() };
    enemies.push(boss);
    bossDo('rise', 2.4);
    message(doctor ? '괴물이 된 의사가 나타났다!' : '보스가 나타났다!', 3);
    bossSound('scream', 1.3, 0.5);
  }
  function bossDown() { // 보스가 쓰러지면 남은 좀비도 함께 쓰러짐
    slamMark.visible = dashMark.visible = false;
    const at = boss; boss = null; toSpawn = 0;
    sound.play(at.rig.calm ? 'shriek2' : 'scream', { vol: 1.3, rate: at.rig.calm ? 0.6 : 0.42, from: heard(at.pos) });
    for (const e of [...enemies]) { if (e.freeze > 0) thaw(e); e.main.emissive.setHex(0); corpses.push({ e, time: -rand(0, 0.5), y: e.pos.y, ...(e.rig === at.rig ? {} : deathOf(false)) }); }
    enemies.length = 0;
  }
  function updateBoss(e, dt) {
    const info = ENEMY_TYPES.boss, now = performance.now() / 1000, angry = e.hp < info.hp * 0.4, dx = player.pos.x - e.pos.x, dz = player.pos.z - e.pos.z, d = Math.hypot(dx, dz) || 0.001;
    const floating = updateLift(e, dt), frozen = e.freeze > 0, want = { run: 0, raise: 0, smash: 0, roar: 0, swipe: 0, stun: 0 }, r = e.group.rotation;
    let speed = 0, turn = 0, face = Math.atan2(-dx, -dz), snap = 9;
    if (frozen && (e.freeze -= dt) <= 0) thaw(e);
    e.slow = Math.max(0, (e.slow || 0) - dt);
    if (!frozen && !floating) { e.t += dt; e.cool -= dt; }
    const t = e.t, end = (cool) => { bossDo('walk'); e.cool = cool * (angry ? 0.6 : 1); };
    if (e.act === 'rise') {
      if (e.rig.calm) { e.group.visible = true; e.pos.y = 0; } else e.pos.y = -BOSS_DEEP * (1 - THREE.MathUtils.smoothstep(t, 0, e.last * 0.8)); want.raise = t < e.last * 0.75 ? 0.8 : 0; want.roar = 1 - want.raise;
      shake = Math.max(shake, 0.35 * Math.min(1, 12 / d));
      if (Math.random() < dt * 14) fire.dust(e.pos, 1.6, 3);
      if (t >= e.last) { e.pos.y = 0; bossDo('roar', 1.3); }
    } else if (e.act === 'sink') { // 길이 막히면 땅속으로 들어가 가까운 곳에서 다시 나옴
      if (e.rig.calm) e.group.visible = t < e.last * 0.6; else e.pos.y = -BOSS_DEEP * THREE.MathUtils.smoothstep(t, 0, e.last); // 의사는 연기 속으로 사라짐
      want.raise = 0.6;
      if (Math.random() < dt * 14) fire.dust(e.pos, 1.6, 3);
      if (t >= e.last) { const p = perch ? perchGoal : bossSpot(3.5, 12) || bossSpot(3, 40); if (p) { e.pos.x = p.x; e.pos.z = p.z; } bossDo('rise', 1.6); }
    } else if (e.act === 'roar') {
      want.roar = 1; turn = 3;
      if (!e.done) { e.done = true; shake = Math.max(shake, 0.7 * Math.min(1, 12 / d)); bossSound('scream', 1.5, 0.55); bossSound('growl', 1.3, 0.5); }
      if (t >= e.last) end(0.5);
    } else if (e.act === 'stun') {
      want.stun = 1;
      if (t >= e.last) end(0.4);
    } else if (e.act === 'swipe') {
      want.swipe = t < 0.6 ? -1 : 1; snap = t < 0.6 ? 7 : 22; turn = t < 0.45 ? 4 : 0;
      if (t > 0.68 && !e.done) {
        e.done = true; bossSound('swing', 1, 0.5);
        const ahead = (-Math.sin(r.y) * dx - Math.cos(r.y) * dz) / d;
        if (d < 3 && ahead > 0.2 && player.pos.y < 2.25) { player.push.set(dx / d * 7, 0, dz / d * 7); hurtPlayer(info.damage, e.pos); if (state !== 'play') return; }
      }
      if (t > 1.15) end(1.1);
    } else if (e.act === 'slam') { // 두 팔을 치켜들었다가 1.1초 뒤에 내리침. 빨간 원 밖으로 나가거나 점프하면 피할 수 있음
      const hit = 1.1;
      want.raise = t < hit - 0.08 ? 1 : 0; want.smash = t >= hit - 0.08 ? 1 : 0; snap = t < hit - 0.08 ? 7 : 30; turn = t < 0.6 ? 3 : 0;
      slamMark.visible = t < hit; slamMark.position.set(e.pos.x, 0, e.pos.z); slamMark.userData.fill.scale.setScalar(Math.max(0.01, SLAM * Math.min(1, t / hit)));
      if (t >= hit && !e.done) {
        e.done = true; shake = Math.max(shake, 1.3 * Math.min(1, 9 / d)); fire.dust(e.pos, SLAM, 46);
        bossSound('boom', 1.2, 0.7); bossSound('land', 1.4, 0.5);
        if (d < SLAM && player.onGround && player.pos.y < 2.25) { player.push.set(dx / d * 9, 0, dz / d * 9); player.vy = 4; player.onGround = false; hurtPlayer(info.slam * (1 - 0.5 * d / SLAM), e.pos); if (state !== 'play') return; }
      }
      if (t > hit + 0.95) end(1.5);
    } else if (e.act === 'throw') { // 의사: 초록 약병 던지기. 깨진 자리에 약이 고여서 밟으면 아픔
      want.raise = t < 0.7 ? 0.9 : 0; want.swipe = t < 0.7 ? 0 : 1; snap = t < 0.7 ? 7 : 24; turn = 6;
      if (t > 0.78 && !e.done) { e.done = true; const from = e.head.clone().add(new V3(-Math.sin(r.y) * 0.6, -0.2, -Math.cos(r.y) * 0.6)); if (!e.rig.calm) throwJar(from.setY(e.pos.y + e.size * 1.9), 16, false, 0, 3.4); else for (const s of angry ? [-1, 0, 1] : Math.random() < 0.5 ? [0] : [-0.6, 0.6]) throwJar(from.clone(), 12, true, s); bossSound('swing', 1, 0.7); }
      if (t > 1.4) end(1.2);
    } else if (e.act === 'charge') { // 1.1초 동안 노려보다가 곧게 돌진. 옆으로 비키면 벽에 부딪혀 어지러워함
      const go = 1.1;
      if (t < go) {
        want.roar = 0.8; want.run = 0.5; turn = t < go - 0.3 ? 8 : 0; e.dir.set(-Math.sin(r.y), 0, -Math.cos(r.y));
        dashMark.visible = true; dashMark.position.set(e.pos.x, 0, e.pos.z); dashMark.rotation.y = r.y; dashMark.scale.z = Math.min(16, rayWorld(new V3(e.pos.x, 0.9, e.pos.z), e.dir)) * Math.min(1, t / 0.5);
      } else {
        dashMark.visible = false; want.run = 1;
        const from = e.pos.clone(), step = 12.5 * dt * (e.slow > 0 ? 0.6 : 1);
        if (!frozen && !floating) e.pos.addScaledVector(e.dir, step);
        const aim = e.pos.clone(); pushOut(e.pos, 0.68);
        e.walk += dt * 13;
        if (!e.done && d < 1.75 && player.pos.y < 2.25) { e.done = true; const side = e.dir.x * dz - e.dir.z * dx > 0 ? 1 : -1; player.push.set(e.dir.x * 9 - e.dir.z * side * 5, 0, e.dir.z * 9 + e.dir.x * side * 5); player.vy = 5; player.onGround = false; bossSound('punch', 1.3, 0.6); shake = Math.max(shake, 1); hurtPlayer(info.charge, e.pos); if (state !== 'play') return; }
        if (!frozen && !floating && from.distanceTo(e.pos) < step * 0.55 && aim.distanceTo(e.pos) > step * 0.4) { // 벽에 쾅
          shake = Math.max(shake, 1 * Math.min(1, 10 / d)); fire.dust(e.pos, 2.4, 26); bossSound('boom', 1, 0.8); bossSound('growl', 1.1, 0.6);
          bossDo('stun', 2.4); message('보스가 어지러워해요! 지금이에요!', 1.8);
        } else if (t > go + 1.35) end(1.4);
      }
    } else if (angry && !e.mad) { e.mad = true; bossDo('roar', 1.6); message('보스가 화났어요! 더 빨라져요!', 2);
    } else { // walk
      const move = pathDirection(e.pos, tmp, true);
      speed = info.speed * (angry ? 1.35 : 1) * (e.slow > 0 ? 0.5 : 1);
      if (d < 2.1) speed = 0;
      if (d > 3.5) face = Math.atan2(-move.x, -move.z);
      turn = 4;
      if (!frozen && !floating) {
        e.pos.x += move.x * speed * dt; e.pos.z += move.z * speed * dt;
        const see = canSee(new V3(e.pos.x, 1.1, e.pos.z), new V3(player.pos.x, player.pos.y + 1.1, player.pos.z));
        if (e.cool <= 0 && see && high < 2) {
          if (d < 2.7) bossDo(Math.random() < 0.55 ? 'swipe' : 'slam'); else if (d < 4.4) bossDo('slam'); else if (e.rig.calm && d < 14 && Math.random() < 0.62) bossDo('throw'); else if (d > 5.5 && d < 18) bossDo('charge'); else e.cool = 0.3;
          if (e.act !== 'walk') bossSound('growl', 1.3, e.act === 'charge' ? 0.62 : 0.5);
          if (e.act === 'throw' && !taught.throw) { taught.throw = true; message('약병을 던져요! 초록 웅덩이를 밟지 마세요!', 1.8); }
          if (e.act === 'slam' && !taught.slam) { taught.slam = true; message('빨간 원 밖으로 피하거나 점프하세요!', 1.6); }
          if (e.act === 'charge' && !taught.charge) { taught.charge = true; message('돌진! 옆으로 피하세요!', 1.6); }
        }
        if (high >= 2 && e.act === 'walk') { // 높은 곳에 있으면 큰 바위를 던짐. 던질 자리가 없으면 땅속으로 들어가 옮김
          if (canLob(e, d, dt)) { e.still = 0; speed = 0; face = Math.atan2(-dx, -dz); if (e.cool <= 0) { bossDo('throw'); bossSound('growl', 1.3, 0.5); if (!e.rockTold) { e.rockTold = true; message(e.rig.calm ? '높은 곳까지 약병을 던져요!' : '바위를 던져요! 내려오거나 피하세요!', 2); } } }
          else if ((e.badSpot = (e.badSpot || 0) + dt) > 2.5) { e.badSpot = 0; bossDo('sink', 0.9); }
        }
        // 4초 동안 거의 못 움직였으면 땅속으로
        if (d > 3 && e.act === 'walk') { if ((e.still += dt) > 3) { if (e.was.distanceTo(e.pos) < 1.2) bossDo('sink', 0.9); e.still = 0; e.was.copy(e.pos); } } else { e.still = 0; e.was.copy(e.pos); }
      }
    }
    if (e.shove) { e.pos.addScaledVector(e.shove, dt); e.shove.multiplyScalar(Math.exp(-4 * dt)); }
    if (e.act !== 'rise' && e.act !== 'sink' && !(e.act === 'charge' && t > 1.1) && !floating && player.pos.y < 2.25) { // 나와 겹쳐 서지 않게 물러섬. 겹치면 총이 안 맞고 화면도 가려짐
      const NEAR = 1.45, x = e.pos.x - player.pos.x, z = e.pos.z - player.pos.z, l = Math.hypot(x, z);
      if (l < NEAR) {
        const clear = (a) => freeAt(player.pos.x + Math.sin(a) * NEAR * 1.1, player.pos.z + Math.cos(a) * NEAR * 1.1); let at = l > 0.05 ? Math.atan2(x, z) : r.y;
        if (!clear(at)) for (let i = 1; i < 9; i++) { const p = at + Math.ceil(i / 2) * (i % 2 ? 1 : -1) * 0.785; if (clear(p)) { at = p; break; } } // 뒤가 벽이면 트인 쪽으로
        const gx = player.pos.x + Math.sin(at) * NEAR - e.pos.x, gz = player.pos.z + Math.cos(at) * NEAR - e.pos.z, g = Math.hypot(gx, gz) || 1, k = Math.min(g, 5 * dt) / g; e.pos.x += gx * k; e.pos.z += gz * k;
      }
    }
    if (e.act !== 'rise' && e.act !== 'sink') pushOut(e.pos, 0.68);
    if (!frozen && turn) r.y += Math.atan2(Math.sin(face - r.y), Math.cos(face - r.y)) * (1 - Math.exp(-turn * dt));

    // 피가 줄 때마다 도움 상자. 절반에서는 총알도 채워 줌
    if (e.gift < 3 && e.hp < info.hp * [0.75, 0.5, 0.25][e.gift]) {
      e.gift++; const p = e.pos.clone().setY(0), from = p.clone().setY(1.1);
      for (let i = 0; i < 40; i++) { const a = rand(0, 6.28), q = new V3(e.pos.x + Math.sin(a) * 2.5, 0, e.pos.z + Math.cos(a) * 2.5); if (freeAt(q.x, q.z) && dist[cell(q.z) * N + cell(q.x)] >= 0 && canSee(from, q.clone().setY(0.6))) { p.copy(q); break; } } // 벽 너머가 아닌 자리
      dropPack(p);
      if (e.gift === 2) { for (const w of loadout) if (w.reserve) reserve[w.id] = w.reserve; for (const w of loadout) if (w.magazine && !w.reload) ammo[w.id] = w.magazine; message('총알이 다시 가득 찼어요!', 2); }
    }
    // 총알이 모두 떨어지면 총알 상자가 가까이에 나타남. 주먹만으로 끝없이 싸우지 않게
    const empty = loadout.slice(0, 2).every((w) => w.reserve ? ammo[w.id] + reserve[w.id] <= 0 : w.magazine ? ammo[w.id] < 1 : false);
    e.dry = empty && !packs.length ? (e.dry || 0) + dt : 0;
    if (e.dry > 2) {
      e.dry = 0; let p = null;
      for (let i = 0; i < 40; i++) { const a = rand(0, 6.28), q = new V3(player.pos.x + Math.sin(a) * rand(3.5, 6), 0, player.pos.z + Math.cos(a) * rand(3.5, 6)); if (freeAt(q.x, q.z) && dist[cell(q.z) * N + cell(q.x)] >= 0 && q.distanceTo(e.pos) > 3 && canSee(eyePos(), q.clone().setY(0.6))) { p = q; break; } }
      if (p) { dropPack(p, true); sound.play('ammodrop', { vol: 0.8, most: 1, from: heard(p) }); message('총알 상자가 나타났어요! 가서 주우세요!', 2.2); }
    }
    // 발소리
    const old = Math.sin(e.walk); e.walk += frozen ? 0 : dt * speed * 1.75;
    if ((speed || (e.act === 'charge' && t > 1.1)) && Math.sign(old) !== Math.sign(Math.sin(e.walk))) e.foot = true;
    if (e.foot && (e.footWait = (e.footWait || 0) - dt) <= 0) { e.foot = false; e.footWait = 0.2; bossSound('land', 1.1, 0.55); shake = Math.max(shake, 0.28 * Math.max(0, 1 - d / 14)); }
    e.voice -= dt;
    if (e.voice <= 0) { e.voice = rand(3, 6); bossSound('moan', 1.2, 0.55); }

    // 낮은 문에서는 몸을 숙임
    const ahead = new V3(e.pos.x - Math.sin(r.y) * 0.9, 0, e.pos.z - Math.cos(r.y) * 0.9), low = Math.min(ceilingAt(e.pos, 0), ceilingAt(ahead, 0)) < (e.rig.calm ? 3.2 : 3.8) ? 1 : 0, k = (s) => 1 - Math.exp(-s * dt);
    e.duck += (low - e.duck) * k(7);
    if (!frozen) for (const n in want) e.pose[n] += (want[n] - e.pose[n]) * k(snap);
    e.wince = (e.wince || 0) * Math.exp(-7 * dt); e.nod = (e.nod || 0) * Math.exp(-6 * dt); e.leanTo = (e.leanTo || 0) + ((e.winceSide || 0) - (e.leanTo || 0)) * k(16);
    if (!taught.head && !e.toldHead && e.act === 'walk' && (e.fought = (e.fought || 0) + dt) > 5) { e.toldHead = true; message('공격을 준비할 때 머리를 맞히면 공격이 끊겨요!', 2.4); }
    e.rig.boss({ ...e.pose, wince: e.wince, side: e.leanTo, nod: e.nod, phase: e.walk, duck: e.duck, time: frozen ? 0 : now });
    e.head.copy(e.rig.pos('Head')).add(HEAD_UP).add(tmp.set(0, -0.05, -0.055)).multiply(e.group.scale).applyAxisAngle(UP, r.y).add(e.pos);
    e.flash -= dt;
    if (frozen && e.flash <= 0) e.rig.glow(0x1f6f9e); else if (e.flash > 0 && !(e.fire > 0)) e.rig.glow(0x3a0d0a); else e.rig.glow(angry ? 0x1c0502 : 0x060403);
  }
  const FALLS = { kneel: [1.5, 1.35], spin: [1.15, 0.95], back: [1.35, 1.05], blown: [1.3, 0.5] }; // 쓰러지는 모양: [빠르기, 땅에 닿는 때]
  const deathOf = (blast, front = 0.5) => { const how = front < -0.25 ? 'kneel' : blast ? 'blown' : any(front > 0.5 ? ['kneel', 'back', 'back', 'spin'] : ['kneel', 'spin', 'spin']) /* 뒤에서 맞으면 앞으로 엎어짐 */, rate = FALLS[how][0] * rand(0.92, 1.1); return { how, rate, lands: FALLS[how][1] }; };
  function updateCorpses(dt) { // 쓰러졌다가 조금 뒤 사라짐
    for (let i = corpses.length - 1; i >= 0; i--) {
      const c = corpses[i], g = c.e.group;
      c.time += dt;
      const big = c.e.size || 1, fall = clamp(c.time / (big > 1 ? 1.5 : 0.65 * (c.slow || 1)), 0, 1);
      if (big > 1) {
        if (c.time < 1.7) c.e.rig.boss({ phase: c.e.walk, time: c.time, dead: fall, stun: 1 - fall });
        if (fall === 1 && !c.thud) { c.thud = true; shake = Math.max(shake, 1.2); fire.dust(g.position, 3.2, 40); sound.play('boom', { vol: 0.9, rate: 0.6, from: heard(g.position) }); sound.play('land', { vol: 1, rate: 0.5 }); }
      } else if (c.e.type === 'rival') { if (c.time < 3) c.e.rig.drop({ fall: c.time, how: c.how, rate: c.rate }); } else if (c.time < 3) c.e.rig[c.e.ill ? 'patient' : 'undead']({ fall: c.time, how: c.how, rate: c.rate, seed: c.e.seed, kind: c.e.kind });
      if (c.knock && fall < 1 && c.time > 0) { const ax = g.position.x - player.pos.x, az = g.position.z - player.pos.z, l = Math.hypot(ax, az) || 1; g.position.x += ax / l * c.knock * (1 - fall) * dt; g.position.z += az / l * c.knock * (1 - fall) * dt; pushOut(g.position, 0.4); }
      if (c.how ? c.time > c.lands && !c.thud : fall === 1 && big === 1 && c.e.type !== 'rival' && !c.thud) { c.thud = true; fire.dust(tmp.set(g.position.x, 0.05, g.position.z), 0.9, 4); sound.play('fall', { vol: 0.75, rate: 0.95, vary: 0.08, from: heard(g.position) }); }
      if (!c.how) { g.rotation.x = fall * fall * Math.PI / 2 * (c.front ? -1 : 1); g.rotation.z = (c.lean || 0) * fall; }
      g.position.y = Math.max(c.base || 0, c.y - 10 * Math.max(0, c.time) ** 2) + Math.min(0, c.y) + (c.how ? 0.03 : fall * 0.13 * big) - Math.max(0, c.time - 5) * 0.4;
      if (c.time > 6) { scene.remove(g); c.e.main.dispose(); corpses.splice(i, 1); }
    }
  }

  function updateList(list, dt, fn) {
    for (let i = list.length - 1; i >= 0; i--) {
      const it = list[i];
      it.life -= dt;
      if (it.life <= 0 || fn(it)) { scene.remove(it.mesh); list.splice(i, 1); }
    }
  }
  function moveBomb(b, dt) {
    if (b.rest) return;
    const p = b.mesh.position, v = b.vel, stick = b.w.id === 'grenade'; // 수류탄은 바닥이나 물건 위에 닿으면 튕기지 않고 그 자리에 멈춤. 벽에서는 튕김
    const land = (y) => { p.y = y + 0.06; v.set(0, 0, 0); b.rest = true; if (b.life) { b.mesh.rotation.set(0, b.mesh.rotation.y, 1.45); { const k = y > 0.02 ? FLOOR[floorSound(p)] === 'd' ? 'w' : FLOOR[floorSound(p)] : FLOOR[floorSound(p)], from = heard(p); sound.play('clink', { vol: k === 'd' ? 0.16 : 0.42, rate: k === 'w' ? 0.88 : 1, vary: 0.06, from }); sound.play(k === 'd' ? 'hitdirt' : k === 'c' ? 'stepsoft' : k === 'w' ? 'stepwood' : 'stephard', { vol: k === 'd' ? 0.45 : 0.3, rate: 0.75, vary: 0.08, from }); } } };
    v.y -= 15 * dt;
    for (let i = 0; i < 4; i++) { // 잘게 나눠 움직여서 벽을 뚫지 않게 함
      const old = p.clone();
      p.addScaledVector(v, dt / 4); p.y += evenFall(15, dt) / 4;
      if (p.y < 0.12 && stick) return land(0);
      if (p.y < 0.12) { p.y = 0.12; v.y = Math.abs(v.y) * 0.4; v.x *= 0.7; v.z *= 0.7; }
      for (const w of boxes) {
        if (w.cameraOnly || p.y < w.y0 || p.x < w.x0 || p.x > w.x1 || p.z < w.z0 || p.z > w.z1 || p.y > w.h + 0.12) continue;
        if (old.y >= w.h + 0.12 && stick) return land(w.h);
        if (old.y >= w.h + 0.12) { p.y = w.h + 0.12; v.y = Math.abs(v.y) * 0.4; v.x *= 0.7; v.z *= 0.7; }
        else if (old.y < w.y0) { p.y = old.y; v.y = -Math.abs(v.y) * 0.4; }
        else if (old.x <= w.x0 || old.x >= w.x1) { p.x = old.x; v.x *= -0.5; }
        else { p.z = old.z; v.z *= -0.5; }
      }
    }
    b.mesh.rotation.x += dt * 7;
  }
  function updateThings(dt) {
    updateToss(dt);
    drawPath();
    updateBurn(dt);
    updatePortals(dt);
    for (const b of bombs) {
      if (b.w.impact) { // 닿으면 바로 터짐
        const p = b.mesh.position, v = b.vel.clone(), go = v.length() * dt, hit = rayAll(p, v.normalize());
        const close = enemies.some((e) => Math.hypot(e.pos.x - p.x, e.pos.z - p.z) < 0.6 && p.y > e.pos.y && p.y < e.pos.y + 1.9);
        if (close || hit.t <= go + 0.1) { if (!close) p.addScaledVector(v, Math.max(0, hit.t - 0.1)); burstBomb(b); b.life = 0; continue; }
      }
      moveBomb(b, dt);
      if (b.life <= dt) burstBomb(b);
    }
    updateList(rockets, dt, (r) => moveRocket(r, dt));
    if (jars.length || puddles.length) updateJars(dt);
    toys.update(map, dt, enemies, toyAct);
    updateList(bombs, dt, () => false);
    updateCorpses(dt);
    updateList(packs, dt, (p) => {
      p.mesh.rotation.y += dt * 2;
      const thirsty = loadout.filter((w) => w.reserve && reserve[w.id] < w.reserve);
      if ((player.hp >= SETTINGS.playerHp && !thirsty.length) || Math.hypot(p.mesh.position.x - player.pos.x, p.mesh.position.z - player.pos.z) > 1.2 || Math.abs(player.pos.y - p.mesh.position.y + 0.5) > 1.5) return false;
      const healed = player.hp < SETTINGS.playerHp; player.hp = Math.min(SETTINGS.playerHp, player.hp + 45);
      for (const w of thirsty) reserve[w.id] = Math.min(w.reserve, reserve[w.id] + Math.ceil(w.reserve * 0.3)); // 총알도 조금 채워 줌
      message([healed && '체력 +45', thirsty.length && '총알도 채웠어요'].filter(Boolean).join(' · '), 1);
      sound.play('pick', { vol: 0.45, vary: 0 }); if (thirsty.length) sound.play('ammoget', { vol: 0.45, most: 1 });
      return true;
    });
    updateList(effects, dt, (e) => {
      if (e.grow) e.mesh.scale.setScalar(e.grow * (1 - (e.life / e.max) ** 2));
      if (!e.vel) return false;
      if (e.puff) { e.mesh.position.addScaledVector(e.vel, dt); e.mesh.scale.setScalar(0.08 + e.puff * (1 - e.life / e.max)); return false; }
      e.vel.y -= 12 * dt;
      e.mesh.position.addScaledVector(e.vel, dt);
      e.mesh.rotation.x += dt * 8;
      e.mesh.scale.setScalar(e.size * e.life / e.max);
      return e.mesh.position.y < 0;
    });
  }

  function updateWaves(dt) {
    if (waveTimer > 0) {
      waveTimer -= dt;
      if (waveTimer <= 0 && wave >= SETTINGS.rounds) {
        showMenu('win', `${SETTINGS.rounds}라운드 모두 성공!`, `${SETTINGS.winPoints}포인트를 받았어요! 내 포인트 ${comma(points)}\n${scoreText()}`, '다시 하기');
      } else if (waveTimer <= 0 && wave > 0 && !picked) {
        openPick();
      } else if (waveTimer <= 0) {
        picked = false;
        wave++;
        toSpawn = wave === SETTINGS.rounds ? 8 : 4 + wave * 3; // 마지막 라운드는 보스와 좀비 몇 마리
        toys.reset(map); // 터진 통과 쓴 소화기는 라운드마다 새로 놓임
        for (const w of loadout) if (w.reserve || !w.reload) { ammo[w.id] = w.magazine; reserve[w.id] = w.reserve; }
        spawnTimer = pack = 0;
        if (wave === SETTINGS.rounds) { spawnTimer = 6; spawnBoss(); } else message(`${wave}라운드! ${ROUNDS[wave].say}`, 2.6);
        if (wave < SETTINGS.rounds) sound.play('go', { vol: 0.5, vary: 0 });
        if (map === maps.house) haunt.ring(wave); // 괘종시계가 라운드 수만큼 울림
      }
      return;
    }
    spawnTimer -= dt;
    if (toSpawn > 0 && spawnTimer <= 0 && enemies.length < (boss || !ROUNDS[wave] ? 5 : ROUNDS[wave].most)) { toSpawn--; if (boss || !ROUNDS[wave]) { spawnTimer = 3; spawnEnemy(); } else spawnTimer = nextSpawn(ROUNDS[wave]); }
    if (toSpawn > 0 && !enemies.length && !boss) spawnTimer = Math.min(spawnTimer, 0.8); // 다 잡았으면 오래 기다리지 않음
    if (toSpawn === 0 && enemies.length === 0) {
      const last = wave >= SETTINGS.rounds;
      waveTimer = last ? 4.5 : 2;
      player.hp = Math.min(SETTINGS.playerHp, player.hp + 40);
      message(last ? `${wave}라운드 성공! 포인트 +${SETTINGS.winPoints}` : `${wave}라운드 성공! 체력 +40`);
      if (last) addPoints(SETTINGS.winPoints);
      setMission('wave', wave); addDaily('round');
    }
  }

  let hpShown = -1, ammoShown = '', promptText = '', aimWait = 0, aimed = false, bossBar = 1;
  function updateHud(dt) {
    if (state === 'play') blinded = Math.max(0, blinded - dt);
    $('flash').style.opacity = Math.min(1, blinded / 1.5);
    messageTimer -= dt; hurt -= dt; hitMark -= dt;
    $('wave').textContent = inLobby ? town() ? shopIn ? shopIn.name : '도시' : '로비' : duel ? `${net?.n || 1}:${net?.n || 1} 대전` : wave ? `${wave} / ${SETTINGS.rounds} 라운드` : '준비!';
    $('boss').hidden = !boss;
    if (boss) { const to = Math.max(0, boss.hp / ENEMY_TYPES.boss.hp); bossBar += (to - bossBar) * Math.min(1, dt * 14); $('bossHp').style.transform = `scaleX(${bossBar.toFixed(4)})`; } else bossBar = 1;
    $('score').textContent = inLobby ? (armed() ? `맞힌 피해 ${lastDamage}` : '') : duel ? `${duel.round}번째 판` : `점수 ${score}`;
    $('points').textContent = `포인트 ${comma(mine ? 0 : points)}`;
    $('left').textContent = inLobby ? (armed() ? `맞혀서 넘긴 표적 ${downed}` : '') : duel?.net && net.n > 1 ? `우리 팀 ${mates.length + (player.hp > 0 ? 1 : 0)}명 · 상대 ${enemies.length}명` : duel ? `먼저 ${DUEL.wins}번 이기면 승리` : `남은 ${ward() ? '사람' : '좀비'} ${enemies.length + toSpawn}`;
    $('duel').hidden = !duel; $('missions').hidden = !!duel;
    $('view').textContent = thirdPerson ? '3인칭' : '1인칭';
    if (hpShown !== (hpShown = Math.ceil(player.hp))) $('hpText').innerHTML = `<i>♥</i>체력<b>${hpShown}</b><small>/ ${SETTINGS.playerHp}</small>`;
    $('hpFill').style.transform = `scaleX(${clamp(player.hp / SETTINGS.playerHp, 0, 1).toFixed(3)})`;
    $('hpFill').style.background = player.hp > SETTINGS.playerHp / 2 ? '#4ade80' : player.hp > SETTINGS.playerHp / 4 ? '#facc15' : '#f43f5e';
    const ready = armed();
    for (const id of ['ammo', 'weapons', 'cross']) $(id).hidden = !ready || (id === 'cross' && !$('scope').hidden);
    $('hpBox').hidden = false; // 로비와 도시에서도 늘 보임
    $('lobbyUi').hidden = !inLobby || state !== 'play' || fading; $('go').hidden = town(); $('goHome').hidden = !town();
    $('lobbyUi').style.bottom = ready ? '84px' : '30px';
    $('lookHint').hidden = locked() || freeMouse;
    $('keyHelp').hidden = $('lobbyUi').hidden || town() || ready || !homeSpot || Math.hypot(player.pos.x - homeSpot.x, player.pos.z - homeSpot.z) > 5; // 키 설명은 로비에 나타난 자리 근처에서만 보임
    $('prompt').hidden = !inLobby || !spot;
    if (inLobby && spot) {
      const text = spot.text + (spot.button ? `<b>E키 · ${spot.button}</b>` : '');
      if (text !== promptText) $('prompt').innerHTML = promptText = text;
    }
    const few = weapon.reload && !weapon.warm && ammo[weapon.id] <= Math.max(1, weapon.magazine * 0.25) && weapon.magazine > 2; // 총알이 조금 남으면 숫자가 주황색, 다 쓰면 빨간색
    $('loadBar').style.opacity = ready && reload > 0 ? 1 : 0;
    if (reload > 0) $('loadBar').firstElementChild.style.transform = `scaleX(${clamp(1 - reload / reloadTime, 0, 1).toFixed(3)})`;
    const ammoText = weapon.name + '<br>' + (reload > 0 ? '재장전 중...' : weapon.magazine ? `<b${few ? ` style="color:${ammo[weapon.id] < 1 ? '#ff6b5e' : '#ffb347'}"` : ''}>${Math.floor(ammo[weapon.id])}</b> / ${weapon.magazine}` : '<b>∞</b>') + (weapon.reserve ? `<br>남은 총알 ${inLobby ? '∞' : reserve[weapon.id]}` : '')
      + (weapon.recharge && timers[weapon.id] > 0 && ammo[weapon.id] < weapon.magazine ? `<br>${Math.ceil(timers[weapon.id])}초 뒤 채워짐` : '') + (weapon.alt === 'air' ? `<br>바람 ${timers.air > 0 ? Math.ceil(timers.air) + '초' : '준비됨'}` : '') + (weapon.parry ? `<br>튕겨 내기 ${parryTime > 0 ? '하는 중' : timers.parry > 0 ? Math.ceil(timers.parry) + '초' : '준비됨'}` : '') + (weapon.skill ? `<br>${weapon.skill.name} ${timers.skill > 0 ? Math.ceil(timers.skill) + '초' : '준비됨'}` : '') + (weapon.shield ? `<br>${shieldHp > 0 ? '방패 ' + Math.ceil(shieldHp / 5) + '%' : '방패 부서짐'}` : '') + (weapon.slot === 4 && !weapon.alt ? '<br><small>오른쪽 클릭: 날아갈 길 보기</small>' : '');
    if (ammoText !== ammoShown) $('ammo').innerHTML = ammoShown = ammoText;
    [...$('weapons').children].forEach((el, i) => el.classList.toggle('on', loadout[i] === weapon));
    levelTimer -= dt;
    $('levelUp').style.opacity = levelTimer > 0 ? 1 : 0;
    $('message').style.opacity = messageTimer > 0 ? 1 : 0;
    $('hurt').style.opacity = Math.max(0, hurt);
    $('hitMark').style.opacity = hitMark > 0 ? 1 : 0;
    $('radar').hidden = $('feed').hidden = $('streak').hidden = inLobby;
    if (state !== 'play') return;
    if (!inLobby && wave && waveTimer <= 0) stats.time += dt;
    const steady = mouse.aim && !weapon.scope, spread = weapon.slot > 2 || weapon.fire ? 0.012 : steady ? weapon.aimSpread ?? 0.003 : weapon.spread || 0.003;
    if (!$('cross').hidden) { aimWait -= dt; if (aimWait <= 0) { aimWait = 0.08; aimed = lookAtTarget(); } feel.cross(dt, spread, aimed); }
    showBlocked();
    if (!inLobby) feel.radar(dt, field, boxes, player, duel ? enemies.filter((e) => e.shown > 0) : enemies, packs, boss);
    feel.update(dt, player, (shell) => sound.play(shell ? 'hull' : 'brass', { vol: ['stepgrass', 'stepsand'].includes(floorSound(player.pos)) ? 0.05 : shell ? 0.2 : 0.13, vary: 0.12, most: 3 }));
    // 체력이 적으면 화면 가장자리가 붉어지고 심장 소리가 남
    const low = !inLobby && player.hp > 0 && player.hp <= SETTINGS.playerHp * 0.3;
    beat = low ? beat + dt * 1.4 : 0;
    $('low').style.opacity = low ? 0.3 + 0.35 * Math.max(0, Math.cos(beat % 1 * Math.PI * 2)) : 0;
    if (low && Math.floor(beat) !== Math.floor(beat - dt * 1.4)) { tone(62, 40, 0.14, 0.3, 'sine'); }
  }

  let airSound = [], windIn = -1, airAt = '', farOff = null; // farOff: 멀리서 들리는 소리. 맵을 나가면 함께 멈춤
  const calls = { creak: 6, crow: 9, owl: 18, ward: 5 };
  // 방 안에 들어가면 바람이 잦아들고 소리가 울림. 가끔 마루가 삐걱거리고 까마귀와 부엉이가 욺
  let dread = null; // 라운드가 올라갈수록, 남은 적이 많을수록 커지는 낮은 울림
  function tension() {
    if (!sound.ctx || !sound.buffers.dread) return;
    const on = !inLobby && !duel && wave > 1 && waveTimer <= 0 && state === 'play' && player.hp > 0 && enemies.some((e) => e.hp > 0), want = !on ? 0 : boss && !boss.done ? 0.34 : 0.07 + 0.055 * (Math.min(wave, 5) - 1);
    if (!dread && want) { dread = sound.play('dread', { vol: 0.0001, loop: true, vary: 0 }); dread.at = 0; }
    if (!dread || dread.at === want) return;
    dread.at = want; dread.g.gain.setTargetAtTime(want, sound.ctx.currentTime, want ? 2.2 : 0.7); dread.source.playbackRate.setTargetAtTime(0.94 + 0.04 * Math.min(wave || 1, 5), sound.ctx.currentTime, 1.5);
  }
  function airs(dt) {
    const inside = !inLobby && indoors(player.pos), want = inLobby ? 2 : inside ? 1 : 0;
    if (windIn !== want && sound.ctx && (inLobby || airSound.length)) { windIn = want; sound.room = town() ? 0.1 : [0.05, 0.5, 0.3][want]; sound.open(inside && !ward() ? 0.3 : 1); airAt === 'school' && airSound[2]?.g.gain.setTargetAtTime(inside ? 0.13 : 0.0001, sound.ctx.currentTime, 0.3); if (airSound.length && !inLobby && map !== maps.port) { airSound[0]?.g.gain.setTargetAtTime(inside ? 0.11 : 0.22, sound.ctx.currentTime, 0.3); airSound[1]?.g.gain.setTargetAtTime(ward() ? 0.12 : airAt === 'desert' ? inside ? 0.04 : 0.12 : inside ? 0.03 : 0.09, sound.ctx.currentTime, 0.3); } }
    if (town() && sound.ctx) { // 지나가는 차와 분수: 가까이 가면 커지고, 있는 쪽에서 들림
      const [, , engine, spring] = airSound, now = sound.ctx.currentTime, near = (v, p, reach, vol) => { const h = heard(p), u = h.far / reach; v.g.gain.setTargetAtTime(vol / (1 + u * u), now, 0.12); v.side?.setTargetAtTime(h.side * 0.7, now, 0.12); };
      if (engine && city.drivers.length) { let c = city.drivers[0], m = 1e9; for (const o of city.drivers) { const d = o.group.position.distanceToSquared(player.pos); if (d < m) { m = d; c = o; } } near(engine, c.group.position, 6, 0.32 + c.speed * 0.045); engine.source.playbackRate.setTargetAtTime(0.72 + c.speed * 0.055, now, 0.2); }
      calls.brake = (calls.brake || 0) - dt;
      for (const c of city.drivers) { // 급히 멈추는 소리, 내가 길을 막고 있으면 빵빵
        const slow = (c.was ?? c.speed) - c.speed; c.was = c.speed; c.hard = slow > dt * 4 ? (c.hard || 0) + slow : 0;
        if (c.hard > 2.4 && !c.told) { c.told = true; const from = heard(c.group.position); if (from.far < 20 && calls.brake <= 0) { calls.brake = 3; sound.play('brake', { vol: 0.5, vary: 0.08, most: 1, from }); } } else if (!c.hard && c.speed > c.max * 0.7) c.told = false;
        if (c.block > 2.2) { c.block = rand(-7, -4); sound.play('honk', { vol: 0.42, rate: 0.9 + (city.drivers.indexOf(c) % 3) * 0.1, vary: 0.01, most: 1, from: heard(c.group.position) }); }
      }
      if (spring) near(spring, tmp.set(-51, 1, 2), 6, 0.6);
      for (const f of city.folks) { // 지나가는 사람의 발소리
        if (f.v < 0.3) continue; f.trod = (f.trod || 0) + f.v * dt; if (f.trod < 0.72) continue; f.trod = 0;
        const h = heard(f.pos); if (h.far < 13) footstep(f.pos, 0.34, 0.9 + (f.n % 5) * 0.06, h);
      }
      if ((calls.door = (calls.door ?? 5) - dt) <= 0) { // 가까운 가게 문이 열리며 종이 울림
        calls.door = rand(9, 22); const close = city.doors.filter((d) => { const l = d.distanceTo(player.pos); return l > 3 && l < 22; });
        if (close.length) sound.play('doorbell', { vol: 0.34, vary: 0.04, most: 1, from: heard(any(close)) });
      }
      return;
    }
    if (inLobby) { eerie(dt); return; }
    if (map === maps.port) { // 멀리서 들리는 뱃고동과 쇳소리
      for (const [n, a, b, vol] of [['horn', 45, 95, 0.5], ['clank', 11, 26, 0.4], ['squeal', 24, 50, 0.3]]) if ((calls[n] = (calls[n] ?? rand(6, a)) - dt) <= 0) { calls[n] = rand(a, b); farOff = sound.play(n, { vol, vary: 0.08, from: { far: rand(14, 24), side: rand(-1, 1) } }); }
      return;
    }
    if (ward()) { // 멀리서 들리는 웃음과 울음
      if ((calls.ward -= dt) <= 0) { calls.ward = rand(9, 20); farOff = sound.play(any(['laugh1', 'laugh2', 'sob1', 'sob2', 'whisper1', 'shriek3', 'creak']), { vol: 0.34, vary: 0.1, from: { far: rand(16, 30), side: rand(-1, 1) } }); }
      return;
    }
    if (map === maps.school) { // 밤의 학교: 깃대를 때리는 줄, 혼자 흔들리는 그네, 아주 가끔 낡은 스피커의 종소리
      for (const [n, a, b, vol, x, y, z] of [['halyard', 7, 17, 0.5, -5.6, 6, -12.2], ['swing', 12, 26, 0.42, 24.6, 1.6, -2.6], ['chime', 70, 130, 0.5, 0, 3, -14]]) if ((calls[n] = (calls[n] ?? rand(3, a)) - dt) <= 0) { calls[n] = rand(a, b); farOff = sound.play(n, { vol, vary: n === 'chime' ? 0 : 0.06, most: 1, from: heard(new V3(x, y, z)) }); }
      return;
    }
    if (map.ground) { // 사막 마을: 펄럭이는 천막, 멀리서 우는 염소 방울, 우물 도르래. 밤에 우는 풀벌레와 부엉이는 없음
      for (const [n, a, b, vol, near] of [['flap', 5, 12, 0.3, 8], ['goatbell', 18, 40, 0.22, 26], ['pulley', 16, 34, 0.2, 14]]) if ((calls[n] = (calls[n] ?? rand(3, a)) - dt) <= 0) { calls[n] = rand(a, b); sound.play(n, { vol: vol * (inside ? 0.5 : 1), vary: 0.1, most: 1, from: { far: rand(near * 0.7, near * 1.3), side: rand(-1, 1) } }); }
      return;
    }
    for (const n of ['creak', 'crow', 'owl']) {
      if ((calls[n] -= dt) > 0) continue;
      calls[n] = n === 'creak' ? rand(8, 17) : n === 'crow' ? rand(14, 32) : rand(30, 60);
      const from = { far: rand(4, 12), side: rand(-1, 1) };
      if (n === 'creak') { if (inside && !duel) sound.play('creak', { vol: 0.42, vary: 0.12, from }); } // 대전에서는 발소리와 헷갈리지 않게 안 냄
      else sound.play(n, { vol: (n === 'crow' ? 0.3 : 0.34) * (inside ? 0.45 : 1), vary: 0.08, from: { far: from.far * 2, side: from.side } });
    }
  }
  function eerie(dt) { // 로비와 도시에서도 아주 가끔 멀리서 으스스한 소리가 들림
    if ((calls.eerie = (calls.eerie ?? 9) - dt) > 0) return; calls.eerie = rand(14, 30);
    const n = any(['owl', 'crow', 'whisper1', 'sob1', 'creak', 'shriek3']); sound.play(n, { vol: n === 'owl' || n === 'crow' ? 0.3 : 0.2, vary: 0.1, most: 1, from: { far: rand(16, 30), side: rand(-1, 1) } });
  }
  function ambience() { // 폐가에서는 바람 소리와 풀벌레 소리가 이어짐
    const airNow = town() ? 'city' : inLobby ? 'roof' : ward() ? 'ward' : map === maps.port ? 'port' : map === maps.school ? 'school' : map.ground ? 'desert' : 'house';
    if (airNow === airAt || !sound.ctx || ['wind', 'city', 'car', 'fountain', 'waves', 'hum', 'cricket', 'palms'].some((n) => !sound.buffers[n])) return;
    airAt = airNow; windIn = -1; sound.space(airNow);
    for (const v of [...airSound, farOff]) v?.stop(0.8); airSound = []; farOff = null;
    if (airNow === 'ward') airSound = [sound.play('wind', { vol: 0.12, rate: 0.6, loop: true, vary: 0 }), sound.play('hum', { vol: 0.16, loop: true, vary: 0 })];
    else if (airNow === 'port') airSound = [sound.play('wind', { vol: 0.2, rate: 0.8, loop: true, vary: 0 }), sound.play('hum', { vol: 0.07, rate: 0.7, loop: true, vary: 0 }), sound.play('waves', { vol: 0.7, loop: true, vary: 0 })];
    else if (airNow === 'roof') airSound = [sound.play('wind', { vol: 0.2, rate: 0.7, loop: true, vary: 0 }), sound.play('city', { vol: 0.16, rate: 0.8, loop: true, vary: 0 })];
    else if (airNow === 'city') airSound = [sound.play('wind', { vol: 0.15, rate: 0.7, loop: true, vary: 0 }), sound.play('city', { vol: 0.45, rate: 0.9, loop: true, vary: 0 }), sound.play('car', { vol: 0.0001, loop: true, vary: 0, from: { far: 0, side: 0 } }), sound.play('fountain', { vol: 0.0001, loop: true, vary: 0, from: { far: 0, side: 0 } })];
    else if (airNow === 'desert') airSound = [sound.play('wind', { vol: 0.2, rate: 1.12, loop: true, vary: 0 }), sound.play('palms', { vol: 0.12, loop: true, vary: 0 })];
    else if (airNow) airSound = [sound.play('wind', { vol: 0.22, loop: true, vary: 0 }), sound.play('cricket', { vol: 0.09, loop: true, vary: 0 }), airNow === 'school' && sound.play('hum', { vol: 0.0001, rate: 1.2, loop: true, vary: 0 })].filter(Boolean); // 학교 안에서는 낡은 형광등이 웅웅거림
  }
  // 한 부분에서 오류가 나도 게임 전체가 멈추지 않게 함. 오류는 junigame.errors 에 남음
  const errors = {};
  function guard(name, work) {
    try { work(); } catch (e) {
      const key = `${name}: ${e && e.message}`;
      if (!errors[key]) console.error(name, e);
      errors[key] = (errors[key] || 0) + 1;
    }
  }
  function useWeapon(dt) {
    const { alt, click } = mouse;
    if (duel && (duel.phase !== 'fight' || player.hp <= 0 || player.frozen > 0)) { mouse.alt = mouse.click = false; clickWait = quickWait = 0; return; }
    if (cutReload && !gripping() && !player.ladder) { if (cutReload === weapon) startReload(); cutReload = null; }
    const busy = reload > 0 && !weapon.shell || fireTimer > 0; // 무기를 꺼내거나 장전하는 동안 누른 클릭은 조금 더 기억하고, 누르고 있으면 준비되자마자 나감
    clickWait = click ? busy && (reload > 0 || sinceShot > weapon.delay) ? 0.35 : 0.16 : busy && mouse.fire && clickWait > 0 ? clickWait : clickWait - dt; quickWait -= dt;
    altWait = alt ? 0.35 : altWait - dt;
    if (quickWait > 0 && fireTimer <= 0) { quickWait = 0; quickAttack(quickNext); }
    mouse.alt = mouse.click = false; // 먼저 지워야 오류가 나도 다음 화면에서 되풀이되지 않음
    if (alt || altWait > 0 && fireTimer <= 0 && !(reload > 0) && !burst) { if (fireTimer <= 0 || weapon.alt === 'air') altWait = 0; altAttack(); }
    const early = clickWait > 0 && fireTimer <= 0 && !burst && !(reload > 0 && !weapon.shell); // 조금 일찍 누른 것도 쏨
    if (click && !early || (mouse.fire && (weapon.auto || town()) && !early)) attack();
    else if (early) { clickWait = 0; attack(); }
  }
  function step(dt) {
    guard('air', () => { ambience(); tension(); if (state === 'play') airs(dt); });
    guard('scenery', () => { // 꾸미는 것에서 오류가 나도 게임은 멈추지 않게
    flickerLamps(performance.now() / 1000);
    if (map.update) map.update(dt, performance.now() / 1000);
    else if (town()) { if (state === 'play') guard('city', () => city.update(dt, performance.now() / 1000, player, cityOpen)); }
    else if (map === maps.house) houseKit.update(performance.now() / 1000, camera, LEVELS[level].grass), haunt.update(dt, performance.now() / 1000, camera, player, state === 'play' && !duel && player.hp > 0 ? hauntSay : null); else if (ward()) { hospital.update(dt, performance.now() / 1000, player.pos); if (state === 'play') moveChairs(dt); }
    });
    if (state === 'play') {
      guard('player', () => updatePlayer(dt));
      guard('camera', () => { updateCamera(dt); watchMate(dt); });
      if (weapon.alt) mouse.aim = false;
      guard('weapon', () => useWeapon(dt));
      if (inLobby) {
        if (!town()) updatePractice(dt);
        if (tryout && !inYard()) endTry();
        spot = town() ? citySpot() : map.spots.find((p) => Math.hypot(p.x - player.pos.x, p.z - player.pos.z) < p.r) || null;
        const t = performance.now() / 1000;
        if (town() && !toldFist && player.onGround && !player.ladder && player.pos.y < 1 && messageTimer <= 0) { toldFist = true; message('클릭하면 주먹을 휘둘러요', 3.5); }
        if (!town()) statues.forEach((r, i) => r.hero({ weapon: 'none', pitch: Math.sin(t * 0.7 + i) * 0.03, crouch: 0, slide: 0, air: false, dip: 0, recoil: 0, punch: 0, time: t + i }));
      } else guard('enemies', () => updateEnemies(dt));
      guard('things', () => updateThings(dt));
      guard('fire', () => updateFire(dt));
      if (state === 'play' && !inLobby) guard('waves', () => duel ? updateDuel(dt) : updateWaves(dt));
    }
    guard('hud', () => updateHud(dt));
    guard('render', () => renderer.render(scene, camera));
  }

  for (const m of Object.values(maps)) {
    building = Object.assign(m, { group: new THREE.Group(), boxes: [], lamps: [], spots: [] });
    m.build();
  }
  studio = lobbyKit.environment(renderer); maps.lobby.environment = maps.house.environment = maps.hospital.environment = houseKit.environment(renderer); // studio: 무기 그림을 찍을 때만 쓰는 밝은 빛
  // 좀비와 폐가를 미리 한 번씩 그려 둠. 처음 나타날 때 화면이 멈칫하지 않게 하고, 이 좀비들은 지우지 않고 남겨서 다시 준비하지 않게 함
  const warm = ['zombie1', 'zombie2', 'zombie3'].map((n, i) => { const r = kit.create(n); r.group.position.set(i - 1, 0, 16); r.zombie({ phase: 0, runner: false, attack: 0, seed: 0.5, time: 0 }); return r; });
  {
    const eye = new THREE.PerspectiveCamera(75, 1.6, 0.05, 200), full = renderer.getSize(new THREE.Vector2()), ratio = renderer.getPixelRatio();
    const giant = kit.monster(); giant.boss({ phase: 0, time: 0 }); giant.group.position.set(2.5, 0, 16); warm.push(giant); const box = decorKit.pack(); box.position.set(-2.5, 0.5, 16); warm.push({ group: box }); const can = decorKit.ammo(); can.position.set(-3.3, 0.5, 16); warm.push({ group: can });
    for (const r of warm) r.group.traverse((m) => { m.frustumCulled = false; });
    const crowd = (on) => { for (const r of warm) on ? scene.add(r.group) : scene.remove(r.group); slamMark.visible = dashMark.visible = on; };
    for (const m of Object.values(maps)) thinShadows(m.group); for (const w of warm) thinShadows(w.group); for (const h of Object.values(heroes)) thinShadows(h.rig.group);
    // 그림 그리는 프로그램을 한꺼번에 준비시킴. 그리면서 하나씩 준비하면 처음 켤 때 훨씬 오래 걸림
    loadMap('lobby'); renderer.compile(scene, eye);
    loadMap('house'); crowd(true); renderer.compile(scene, eye); crowd(false);
    { // 폐가 입구 문 너머로 보이는 모습을 한 번 찍어 둠
      const door = new THREE.PerspectiveCamera(62, 3.6 / 3.5, 0.1, 120), c = document.createElement('canvas');
      c.width = 720; c.height = 700; renderer.setPixelRatio(1); renderer.setSize(720, 700, false);
      door.position.set(1.6, 1.7, 24.5); door.lookAt(-0.5, 2.4, 0);
      renderer.render(scene, door); c.getContext('2d').drawImage(renderer.domElement, 0, 0);
      renderer.setPixelRatio(ratio); renderer.setSize(full.x, full.y, false);
      const map = new THREE.CanvasTexture(c); map.colorSpace = THREE.SRGBColorSpace;
      houseView.material = new THREE.MeshBasicMaterial({ map, toneMapped: false });
    }
    crowd(true);
    const chip = new THREE.Mesh(stoneGeo, stoneMat); chip.castShadow = true; chip.position.set(0, 1.2, 19); chip.frustumCulled = false; scene.add(chip); // 던지는 돌
    for (const [x, z, turn] of [[0, 21, 0], [0, 21, Math.PI], [0, -2, 0], [0, -2, Math.PI], [-22, -20, 0], [22, 12, Math.PI]]) { eye.position.set(x, 1.6, z); eye.rotation.y = turn; renderer.render(scene, eye); }
    drawAll(eye); crowd(false); scene.remove(chip);
    { // 정신병원도 미리 그려 둠
      const jar = new THREE.Mesh(jarGeo, jarMat), pud = new THREE.Mesh(puddleGeo, puddleMat); jar.position.set(0, 1, 18); pud.position.set(0, 0.04, 18);
      const people = [1, 2, 3].map((n) => { const r = kit.create('ward' + n); r.group.position.set(n - 2, 0, 17); r.patient({ kind: 'stagger', far: 0, speed: 1, seed: 0.5, time: 0 }); return r; }), doc = kit.surgeon(); doc.boss({ phase: 0, time: 0 }); doc.group.position.set(2.3, 0, 17);
      const here = [...people, doc, { group: jar }, { group: pud }]; for (const r of here) { r.group.traverse((m) => { m.frustumCulled = false; }); thinShadows(r.group); scene.add(r.group); } warm.push(...here);
      loadMap('hospital'); hospital.update(0.1, 0, player.pos); slamMark.visible = dashMark.visible = true; renderer.compile(scene, eye);
      for (const [x, z, turn] of [[0, 24, 0], [0, 0, Math.PI / 2], [0, 0, -Math.PI / 2], [17, -10, 0], [17, -16, 0], [-17, 16, Math.PI], [-18, -10, 0]]) { eye.position.set(x, 1.6, z); eye.rotation.y = turn; renderer.render(scene, eye); }
      drawAll(eye);
      { // 병원 문 너머로 보이는 복도: 저 끝에 누가 서 있음
        const door = new THREE.PerspectiveCamera(48, 2.3 / 2.82, 0.1, 120), c = document.createElement('canvas'); c.width = 580; c.height = 711;
        slamMark.visible = dashMark.visible = false; for (const r of here) if (r !== people[1]) r.group.visible = false;
        people[1].group.position.set(-0.35, 0, 6.4); people[1].group.rotation.y = Math.PI; hospital.update(0.3, 0, new V3(0, 0, 8)); for (let i = 0; i < 6; i++) hospital.update(0.2, 0, new V3(0, 0, 8));
        renderer.setPixelRatio(1); renderer.setSize(580, 711, false); door.position.set(0, 1.55, 12.6); door.lookAt(0, 1.5, 0); renderer.render(scene, door); c.getContext('2d').drawImage(renderer.domElement, 0, 0);
        renderer.setPixelRatio(ratio); renderer.setSize(full.x, full.y, false); const map = new THREE.CanvasTexture(c); map.colorSpace = THREE.SRGBColorSpace; wardView.material = new THREE.MeshBasicMaterial({ map, toneMapped: false });
        for (const r of here) r.group.visible = true;
      }
      for (const r of here) scene.remove(r.group); slamMark.visible = dashMark.visible = false;
    }
    drawIcons();
    // 로비도 사방을 미리 그려 둠. 처음 돌아볼 때 멈칫하지 않게
    sound.prepare?.();
    loadMap('lobby'); drawAll(eye);
    for (const [x, z] of [[0, 25], [0, 8], [0, -10], [10, 24], [-15, 22], [21, 0]]) for (let k = 0; k < 4; k++) { eye.position.set(x, 1.8, z); eye.rotation.y = k * Math.PI / 2; renderer.render(scene, eye); }
  }

  PICTURES.release();

  // ---------- 메뉴와 조작 ----------
  const canvas = renderer.domElement;
  let everLocked = false, freeMouse = false; // freeMouse: 마우스 고정이 안 되는 브라우저용

  const locked = () => document.pointerLockElement === canvas;
  let menuAt = 0;
  function showMenu(next, title, sub, button) { // 잠깐 멈춤, 게임 끝
    state = next; menuAt = performance.now(); if (next === 'pause') sound.hush(true); // 멈춘 동안에는 소리도 멈춤
    mouse.fire = mouse.click = mouse.aim = mouse.hold = mouse.alt = false;
    for (const k in keys) keys[k] = false;
    $('title').textContent = title; $('sub').textContent = sub; $('play').textContent = button;
    $('home').hidden = false;
    $('menu').style.display = 'flex';
    if (document.pointerLockElement) document.exitPointerLock();
  }
  document.addEventListener('visibilitychange', () => sound.hush(document.hidden || state === 'pause')); // 창을 내려 두면 조용히
  function resume() { state = 'play'; sound.hush(false); $('menu').style.display = 'none'; }
  $('goHome').onclick = () => { $('goHome').blur(); goHome(); };
  const pause = () => { if (state === 'play' && !inLobby) showMenu('pause', '잠깐 멈춤', '준비되면 계속하기를 누르세요.', '계속하기'); };
  function lockFailed() {
    if (everLocked) { // 방금 Esc를 눌렀으면 브라우저가 1초쯤 막음
      pause();
      if (state !== 'play') $('sub').textContent = '1초만 기다렸다가 다시 눌러 주세요.';
    } else freeMouse = true;
  }
  // 마우스 잡기. 한 번 실패해도 다음에 누르거나 움직일 때 다시 잡음. gentle: 실패해도 게임을 멈추지 않고 조용히 넘어감
  let rawWorks = true, asking = false, askedAt = -1e9;
  function lockMouse(gentle) {
    gentle = gentle === true; startAudio();
    const now = performance.now(); if (locked() || (asking && now - askedAt < 1500)) return; // 앞의 부탁이 끝나기 전에 또 부탁하면 둘 다 실패함
    asking = true; askedAt = now;
    const ask = (raw) => {
      const fail = (e) => { if (askedAt !== now) return; if (raw) { if (e && e.name === 'NotSupportedError') rawWorks = false; ask(false); return; } asking = false; if (!gentle && !locked()) lockFailed(); }; // 가속 빼기가 안 되면 보통 방법으로 한 번 더
      try { const p = canvas.requestPointerLock(raw ? { unadjustedMovement: true } : undefined); if (p && p.then) { promised = true; p.then(() => { if (askedAt === now) asking = false; }, fail); } } catch (e) { fail(e); }
    };
    ask(rawMouse && rawWorks);
  }
  let promised = false, arrowHid = false;
  function hideArrow() { const hide = state === 'play' && (locked() || freeMouse); if (hide !== arrowHid) { arrowHid = hide; document.body.classList.toggle('noarrow', hide); } } // 마우스를 못 잡는 곳에서도 화살표는 안 보이게
  // ---------- 도시 ----------
  let city = null, cityComing = null, spotted = null;
  const fetched = {}, fetchScript = (src) => fetched[src] ??= new Promise((ok, no) => { const s = document.createElement('script'); s.src = src; s.onload = ok; s.onerror = () => { delete fetched[src]; no(new Error(src)); }; document.head.appendChild(s); });
  // 새로 지은 맵을 미리 한 번씩 그려 둠. 처음 볼 때 멈칫하지 않게
  // 맵에 있는 것을 화면 밖의 것까지 한 번에 모두 그림. 돌아다니다가 새 물건이 처음 보일 때 멈칫하지 않게
  function drawAll(eye, asleep) { // asleep: 멀어서 꺼 둔 것까지 켜서 그림
    const hid = [], off = []; map.group.traverse((m) => { if (m.frustumCulled) { hid.push(m); m.frustumCulled = false; } if (asleep && !m.visible) { off.push(m); m.visible = true; } });
    renderer.render(scene, eye); for (const m of hid) m.frustumCulled = true; for (const m of off) m.visible = false;
  }
  async function firstLook(id, views, warm) {
    const now = map, eye = new THREE.PerspectiveCamera(75, 1.6, 0.05, 260), old = Object.keys(maps).find((k) => maps[k] === now);
    // 그림 그리는 프로그램을 먼저 한꺼번에 준비시키고 끝날 때까지 기다림. 그리면서 하나씩 준비하면 몇 배 오래 걸림
    loadMap(id); thinShadows(map.group); const ready = renderer.compileAsync(scene, eye); loadMap(old); await Promise.race([ready, new Promise((r) => setTimeout(r, 20000))]);
    loadMap(id); warm?.(); thinShadows(map.group); eye.position.set(...views[0]); drawAll(eye, true); await new Promise((r) => setTimeout(r));
    for (const [x, y, z] of views) for (let k = 0; k < 4; k++) { eye.position.set(x, y, z); eye.rotation.y = k * Math.PI / 2; renderer.render(scene, eye); await new Promise((r) => setTimeout(r)); }
    loadMap(old); PICTURES.release();
  }
  // 대전 맵인 항구와 학교도 처음 고를 때 준비함
  const ARENAS = {
    port: { start: [0, 20], sky: 0x0a1016, fog: [14, 90], light: [0x93abd0, 0x443a32, 0.72], glow: 0.4, even: 1, sun: [0x9cb8e6, 1.35], sunPos: [-24, 40, -34] },
    school: { start: [0, 20], sky: 0x131a21, fog: [14, 85], light: [0x9fb6d0, 0x4c443c, 0.7], glow: 0.42, even: 1.1, sun: [0xa9c4ee, 1.45], sunPos: [22, 34, 26] },
    desert: { file: 'arenas2.js', start: [0, 20], sky: 0x1b1a22, fog: [16, 105], light: [0x93a6cc, 0x5c4a3a, 0.75], glow: 0.45, even: 1.2, sun: [0xa9bfe6, 1.8], sunPos: [-22, 27, 15] },
  };
  async function readyArena(id) {
    await Promise.all(['models/city-tex.js', 'builder.js', 'arenas.js'].map(fetchScript));
    arenas ??= await window.createArenas(THREE, { lobbyKit, houseKit, hospital });
    if (ARENAS[id]?.file && !arenas[id]) { await fetchScript(ARENAS[id].file); const more = await window.createArenas2(THREE, { lobbyKit, houseKit }); Object.assign(arenas, more, { spots: { ...arenas.spots, ...more.spots } }); }
    if (maps[id]) return;
    const m = { ...ARENAS[id], group: new THREE.Group(), boxes: [], lamps: [], spots: [], environment: maps[ARENAS[id].air || 'house'].environment }; building = m;
    arenas[id]({ building, solid, sign, label, edge: (h) => { const e = { edge: true }, w = HALF * 2 + 2; solid(0, -HALF - 0.5, w, h, 1, 0, e); solid(0, HALF + 0.5, w, h, 1, 0, e); solid(-HALF - 0.5, 0, 1, h, w, 0, e); solid(HALF + 0.5, 0, 1, h, w, 0, e); } });
    maps[id] = m; await firstLook(id, [[0, 1.6, 20], [20, 1.6, 10], [-20, 1.6, -20], [8, 1.6, -22]]);
  }
  // 도시는 처음 내려갈 때 준비함. 그래야 게임이 빨리 켜짐
  // 가게 창밖으로 보이는 거리: 가게 앞에서 한 장 찍어 둠
  function photoStreet(c) {
    const eye = new THREE.PerspectiveCamera(44.8, 10 / 3.3, 0.1, 260), shot = document.createElement('canvas'), full = renderer.getSize(new THREE.Vector2()), ratio = renderer.getPixelRatio(); shot.width = 1536; shot.height = 512;
    eye.position.set(-9, 1.65, -35.6); eye.rotation.y = Math.PI; c.update(0.02, 0, { pos: new V3(-9, 0, -34) });
    renderer.setPixelRatio(1); renderer.setSize(1536, 512, false); renderer.render(scene, eye); shot.getContext('2d').drawImage(renderer.domElement, 0, 0); renderer.setPixelRatio(ratio); renderer.setSize(full.x, full.y, false);
    c.view.map = new THREE.CanvasTexture(shot); c.view.map.colorSpace = THREE.SRGBColorSpace; c.view.toneMapped = false; c.view.needsUpdate = true;
  }
  // 가게 안팎과 옥상으로 옮기기. shopIn: 지금 들어와 있는 가게의 문
  let shopIn = null;
  function moveTo(x, y, z, yaw) { player.pos.set(x, y, z); player.vel.set(0, 0, 0); player.push.set(0, 0, 0); Object.assign(player, { vy: 0, yaw, pitch: -0.05, onGround: true, airTime: 0, slide: 0, bob: 0, bobV: 0, lag: 0, climbing: false, mantle: null, onRoof: false }); cameraBack = 0.5; }
  function roomLight(on) { maps.city.half = on ? 900 : city.HALF; sun.intensity = on ? 0 : maps.city.sun[1]; skyLight.intensity = on ? 0.2 : maps.city.light[2]; scene.environmentIntensity = on ? 0.8 : maps.city.glow; windIn = -1; }
  function goShop(door, stairs) { if (fading) return; fadeTo(door.name, () => { const r = city.rooms[door.kind]; shopIn = door; roomLight(true); if (stairs) moveTo(r.up[0] - 0.4, 0, r.up[1], Math.PI / 2); else { moveTo(r.out[0], 0, r.out[1] - 0.2, 0.35); sound.play('doorbell', { vol: 0.4, vary: 0.04, most: 1 }); } }); }
  function leaveShop(up) { if (fading) return; const d = shopIn; if (up && d.roof.lobby) { fadeTo('로비로 올라가는 중', enterLobby); return; } fadeTo(up ? '옥상' : '밖으로 나가는 중', () => { shopIn = null; roomLight(false); if (up) { moveTo(d.roof.x, d.roof.h, d.roof.z, Math.PI); } else { moveTo(d.x, 0, d.z, d.yaw); } }); }
  const SHOP_SPOT = { text: '', button: '들어가기', use() { goShop(this.door, this.stairs); } }, OUT_SPOT = { text: '나가는 곳', button: '나가기', use: () => leaveShop(false) }, UP_SPOT = { text: '계단', button: '옥상으로 올라가기', use: () => leaveShop(true) };
  function shopSpot() { // 가까운 가게 문이나 옥상 문
    const p = player.pos, by = (x, z) => Math.hypot(x - p.x, z - p.z);
    if (shopIn) { const r = city.rooms[shopIn.kind]; return by(...r.out) < 1.25 ? OUT_SPOT : by(...r.up) < 1.15 ? (UP_SPOT.button = shopIn.roof.lobby ? '로비로 올라가기' : '옥상으로 올라가기', UP_SPOT) : null; }
    let best = null, m = 1.35; const high = p.y > 5;
    for (const e of city.entries) { const d = high ? Math.abs(p.y - e.roof.h) < 0.4 ? by(e.roof.x, e.roof.z) : 9 : p.y < 1 ? by(e.x, e.z) : 9; if (d < m) { m = d; best = e; } }
    if (!best) return null; SHOP_SPOT.far = m; SHOP_SPOT.door = best; SHOP_SPOT.stairs = high; SHOP_SPOT.text = high ? '옥상 문' : best.name; SHOP_SPOT.button = high ? '건물 안으로 내려가기' : '들어가기'; return SHOP_SPOT;
  }
  function readyCity() {
    return cityComing ??= (async () => {
      await Promise.all(['models/city-tex.js', 'builder.js', 'shops.js', 'cars.js', 'rooms.js', 'street.js', 'city.js', ...[1, 2, 3, 4, 5, 6, 7, 8].map((n) => `models/folk${n}.js`)].map(fetchScript));
      await Promise.all([1, 2, 3, 4, 5, 6, 7, 8].map((n) => kit.load('folk' + n)));
      const c = await window.createCity(THREE, { kit, lobbyKit, houseKit });
      const m = { ...maps.lobby, start: [c.LADDER.stand, c.LADDER.z], fog: [18, 120], group: new THREE.Group(), boxes: [], lamps: [], spots: [] };
      building = m; c.build({ building, solid, sign, label }); m.environment = maps.lobby.environment;
      city = c; maps.city = m; await firstLook('city', [[-23, 11, 5], [-29, 1.6, 5], [0, 1.6, 30], [30, 1.6, 0], ...c.rooms.map((r) => [r.x, 1.6, 0])], () => { c.update(0.02, 0, { pos: new V3(...c.start) }); photoStreet(c); });
    })().catch((e) => { cityComing = null; throw e; });
  }
  // 화면을 잠깐 어둡게 하고 자리를 옮김
  function fadeTo(text, work) {
    if (fading) return;
    fading = true; $('fade').textContent = text; $('fade').classList.add('on');
    setTimeout(async () => {
      try { await work(); } catch (e) { console.error(e); message('불러오지 못했어요. 다시 해 보세요', 2.5); }
      setTimeout(() => { fading = false; $('fade').classList.remove('on'); }, 120);
    }, 330);
  }
  function goCity() {
    fadeTo('도시로 내려가는 중', async () => {
      await readyCity(); visiting = true; resetGame(); visiting = false; // 싸움이 없는 곳이라 로비처럼 움직임
      player.pos.set(...city.start); player.ladder = player.climbing = true; player.onGround = false; player.yaw = -Math.PI / 2; thirdPerson = true; viewBlend = 1; heroRig.mix = null; lastShown = 'none'; spot = null; drawMissions();
      message('S키를 누르고 있으면 내려가요', 3.5);
    });
  }
  const goHome = () => { if (town()) fadeTo('로비로 돌아가는 중', enterLobby); };
  const LADDER_SPOT = { text: '사다리 · W 올라가기 · S 내려가기 · Shift 빠르게 · 스페이스 손 놓기' };
  const CAR_SPOT = { text: '', button: '내리기', use() { leaving = true; } }, RIDE_SPOT = { text: '자동차', button: '타기', use() { if (this.car) takeCar(this.car); } };
  function citySpot() {
    if (player.ladder) return LADDER_SPOT;
    if (player.car) { CAR_SPOT.text = `시속 ${Math.round(player.car.speed * 3.6)}km`; return CAR_SPOT; }
    const l = map.spots.find((p) => Math.hypot(p.x - player.pos.x, p.z - player.pos.z) < p.r && player.pos.y < 1);
    if (l) { l.use ??= () => { player.ladder = true; player.pos.y = Math.max(0.05, player.pos.y); turnTo = -Math.PI / 2; message('W키를 누르고 있으면 올라가요', 2.5); }; return l; }
    const f = city.nearby(player.pos), door = shopSpot(); if (door && !(f && !shopIn && Math.hypot(f.pos.x - player.pos.x, f.pos.z - player.pos.z) < Math.min(0.8, door.far))) return door;
    const ride = city.carNear(player.pos); if (ride && (!f || Math.hypot(f.pos.x - player.pos.x, f.pos.z - player.pos.z) > 1.3)) { RIDE_SPOT.car = ride; RIDE_SPOT.button = ride.meshes || ride.own ? '타기' : '빼앗아 타기'; return RIDE_SPOT; }
    if (!f) return null;
    if (!spotted || spotted.f !== f) spotted = { f, line: '', button: '말 걸기', use() { this.line = city.hail(this.f); sound.play('pick', { vol: 0.14, rate: rand(0.85, 1.1) }); } };
    spotted.text = f.hail > 0 && spotted.line ? `“${spotted.line}”` : '동네 사람'; return spotted;
  }
  let homeSpot = null; // 로비에 나타나는 자리
  function enterLobby() {
    duel = null;
    $('hud').hidden = $('play').disabled = false;
    inLobby = thirdPerson = true;
    viewBlend = 1;
    resetGame();
    homeSpot = player.pos.clone();
    heroRig.mix = null; lastShown = 'none'; // 게임에서 나온 순간부터 손을 내린 모습
    drawMissions();
    resume();
  }
  function enterGame(where = 'house') { // 로비의 플레이 버튼, 폐가와 정신병원 입구
    duel = null; field = where;
    inLobby = false; thirdPerson = gameView === 3;
    viewBlend = thirdPerson ? 1 : 0;
    spot = null;
    resetGame();
    drawMissions();
    resume(); openPick(true);
  }
  $('go').onclick = () => { $('go').blur(); enterGame(); };
  $('home').onclick = () => { $('home').blur(); if ((state === 'over' || state === 'win') && performance.now() - menuAt < 700) return; quitNet(); enterLobby(); };
  $('play').onclick = () => {
    $('play').blur();
    if ((state === 'over' || state === 'win') && performance.now() - menuAt < 700) return; // 쏘던 클릭이 결과 화면을 바로 넘기지 않게
    if ((state === 'over' || state === 'win') && duel?.net) { const n = net?.n || 1; enterLobby(); openFriends(n); return; }
    if (state === 'over' || state === 'win') { if (duel) enterDuel(field); else enterGame(field); return; }
    resume();
    lockMouse();
  };
  document.addEventListener('pointerlockchange', () => {
    asking = false; if (locked()) { everLocked = true; freeMouse = false; if (state !== 'play' && !fading) document.exitPointerLock(); } else pause(); // 늦게 잡혀서 상점이나 메뉴에서 화살표가 없어지지 않게
  });
  document.addEventListener('pointerlockerror', () => { if (!promised) { asking = false; lockFailed(); } }); // 요즘 브라우저는 위의 lockMouse에서 처리함
  addEventListener('blur', () => { for (const k in keys) keys[k] = false; mouse.fire = mouse.aim = mouse.hold = false; pause(); });

  document.addEventListener('mousemove', (e) => {
    if (state !== 'play' || !(locked() || freeMouse)) return;
    if (Math.abs(e.movementX) > 700 || Math.abs(e.movementY) > 700) return; // 브라우저가 가끔 한 번씩 보내는 엉뚱하게 큰 값. 화면이 홱 돌아가지 않게 버림
    const wide = Math.tan(baseFov * Math.PI / 360), k = 0.0022 * sensitivity * (scoped() ? aimSense * Math.tan(37.5 * Math.PI / 180) / weapon.scope / wide : 1 + (Math.tan(25 * Math.PI / 180) / wide * aimSense - 1) * aimBlend); // 화면이 확대된 만큼 느려짐. 시야 넓이를 바꿔도 맞음
    lookWait = 1.4; turnTo = null; // 조준하는 동안 빠르기도 화면과 같이 부드럽게 바뀜
    player.yaw -= e.movementX * k;
    if (e.movementX * swayed > 0) swayed = Math.sign(swayed) * Math.max(0, Math.abs(swayed) - Math.abs(e.movementX) * k); // 옆으로 흔들린 것도 손으로 되돌렸으면 그만큼 뺌
    player.pitch = clamp(player.pitch - e.movementY * k, -1.45, 1.5);
    if (e.movementY > 0) risen = Math.max(0, risen - e.movementY * k); // 손으로 이미 내렸으면 그만큼은 저절로 내려오지 않음
  });
  document.addEventListener('mousedown', (e) => {
    if (waiting || state !== 'play' || e.target.closest('button, input')) return;
    if (!locked()) { lockMouse(freeMouse); if (!freeMouse) return; }
    if (e.button === 0) mouse.fire = mouse.click = true;
    if (e.button === 2) { mouse.hold = true; if (weapon.alt) mouse.alt = true; else mouse.aim = true; }
  });
  document.addEventListener('mouseup', (e) => {
    if (e.button === 0) mouse.fire = false;
    if (e.button === 2) mouse.aim = mouse.hold = false;
  });
  let rolled = 0, rolledAt = 0, turnedAt = 0;
  document.addEventListener('wheel', (e) => {
    if (state !== 'play' || !e.deltaY) return;
    const now = performance.now(), d = e.deltaY * (e.deltaMode ? 33 : 1); // 잘게 나뉘어 오는 휠은 모아서 한 칸으로 셈. 무기를 여러 개 건너뛰지 않게
    if (now - rolledAt > 200 || d * rolled < 0) rolled = Math.sign(d) * 60; else rolled += d;
    rolledAt = now;
    if (Math.abs(rolled) < 60 || now - turnedAt < 60) return;
    rolled = 0; turnedAt = now; selectWeapon(loadout.indexOf(weapon) + Math.sign(d));
  }, { passive: true });
  document.addEventListener('contextmenu', (e) => e.preventDefault());
  document.addEventListener('keydown', (e) => {
    if (state === 'shop' && e.code === 'KeyE' && !e.repeat) { closeShop(); lockMouse(); return; }
    if (state === 'shop' && e.code === 'Escape') closeShop();
    if (state === 'shop' && /^Digit[1-4]$/.test(e.code)) { shopTab = Number(e.code[5]) - 1; drawShop(); $('shopList').scrollTop = 0; }
    if (state === 'maps' && e.code === 'Escape') closeMaps();
    if (state === 'friends' && e.code === 'Escape' && !net) closeFriends();
    if (state === 'maps') { // 숫자키나 화살표로 고르기
      const n = /^(Digit|Numpad)[1-9]$/.test(e.code) ? Number(e.code.slice(-1)) - 1 : e.code.startsWith('Arrow') ? MAPS.findIndex((m) => m.id === mapPick) + { ArrowLeft: -1, ArrowRight: 1, ArrowUp: -mapCols(), ArrowDown: mapCols() }[e.code] : -1;
      if (MAPS[n]?.ready) { e.preventDefault(); mapPick = MAPS[n].id; drawMaps(); }
    }
    if (state === 'pause' && e.code === 'KeyO' && !e.repeat && e.target.tagName !== 'SELECT') { $('play').click(); return; }
    if (state === 'maps' && e.code === 'Enter') { e.preventDefault(); if (!e.repeat) startMap(); return; }
    if (state === 'pick' && binOpen && (e.code === 'KeyE' || e.code === 'Escape') && !e.repeat) { closePick(); return; }
    if (state === 'pick' && e.code === 'Enter') { e.preventDefault(); if (!e.repeat) pickGo(); return; }
    if (state !== 'play') return;
    if (['Space', 'Tab', 'AltLeft'].includes(e.code)) e.preventDefault();
    keys[e.code] = true;
    if (!e.repeat && !locked() && /^(Key[WASD]|Space|Arrow|Shift)/.test(e.code) && performance.now() - askedAt > 1500) lockMouse(true); // 걷기 시작하면 누르지 않아도 마우스를 잡음
    if (e.repeat || fading) return;
    if (e.code === 'KeyO') { if (inLobby) { showMenu('pause', '설정', '그래픽, 마우스 빠르기, 시야 넓이, 소리 크기를 바꿀 수 있어요.', '계속하기'); $('home').hidden = true; } else pause(); }
    if (e.code === 'KeyB') { thirdPerson = !thirdPerson; if (!inLobby) save('view', gameView = thirdPerson ? 3 : 1); } // 싸울 때 고른 시점은 다음 판에도 그대로
    if (e.code === 'KeyC') startSlide = true;
    if (e.code === 'KeyE') { if (inLobby && spot) { if (spot.use) spot.use(); } else { mouse.hold = true; if (weapon.alt) mouse.alt = true; else mouse.aim = true; } }
    if (e.code === 'Space') { if (player.ladder) player.letGo = true; else secondJump(); }
    if (e.code === 'KeyP' && inLobby && !town()) enterGame();
    if (e.code === 'KeyH') goHome();
    if (e.code === 'KeyF') quickAttack(loadout[2]);
    if (e.code === 'KeyG') quickAttack(loadout[3]);
    if (e.code === 'KeyV' && !reload) inspect = 1.6;
    if (e.code === 'KeyR') startReload();
    if (e.code === 'KeyQ') swapWeapon();
    if (/^(Digit|Numpad)[1-4]$/.test(e.code)) selectWeapon(Number(e.code.slice(-1)) - 1);
    if (e.code === 'Escape') pause();
  });
  document.addEventListener('keyup', (e) => { keys[e.code] = false; if (e.code === 'KeyE') mouse.aim = mouse.hold = false; });

  drawWeapons();
  function choose(id) {
    setCharacter(id);
    save('character', character.id);
  }
  let savedCharacter;
  try { savedCharacter = localStorage.getItem('junigame.character'); } catch { /* 기본 캐릭터 */ }
  choose(savedCharacter);
  nextMissions(); waveHold = false;
  drawMissions();
  enterLobby();
  if (refund) message(`순간이동총을 빼고 ${comma(refund)}포인트를 돌려드렸어요`, 6);
  if (window.Carry?.note) message(window.Carry.note, 6);

  { // 화면 위의 표시들(맞았을 때, 조준경, 물리친 기록)을 미리 그려 둠. 싸우다가 처음 나올 때 멈칫하지 않게
    const numbers = [...$('numbers').children].slice(0, 2);
    $('hud').classList.add('warm');
    [0, 80, 160, 240].forEach((t, i) => setTimeout(() => { $('bossHp').style.transform = `scaleX(${0.9371 - i * 0.2133})`; }, t)); // 보스가 처음 맞을 때 멈칫하지 않게 줄어든 막대도 그려 둠
    feel.feed('준비', '준비', true); feel.feed('준비', '준비', false); feel.banner('준비', '준비');
    numbers.forEach((el, i) => { el.textContent = '12'; el.className = i ? 'head' : ''; el.style.transform = 'translate(300px, 300px) scale(1.4)'; });
    setTimeout(() => { $('hud').classList.remove('warm'); feel.clear(); $('feed').replaceChildren(); $('streak').replaceChildren(); $('streak').style.opacity = 0; }, 500);
  }

  // 시작 화면(KILL OR DIE)은 준비가 끝나면 "게임 시작" 단추가 나오고, 누르면(엔터나 스페이스도 됨) 로비로 들어감
  const greet = messageTimer > 0 ? $('message').textContent : ''; // 시작 화면에 가려서 못 본 알림은 들어간 다음에 다시 보여 줌
  function begin() {
    if (!waiting || $('enter').hidden) return;
    waiting = false; removeEventListener('keydown', introKey, true);
    $('enter').blur(); $('intro').classList.add('gone'); startAudio(); sound.play('sting', { vol: 0.6, vary: 0 });
    if (greet) message(greet, 6);
    setTimeout(() => $('intro')?.remove(), 900); lockMouse(true);
  }
  function introKey(e) { // 시작하기 전에는 뒤에 있는 로비가 키를 듣지 않게
    e.stopImmediatePropagation();
    if (['Enter', 'NumpadEnter', 'Space'].includes(e.code)) { e.preventDefault(); if (!e.repeat) begin(); }
  }
  addEventListener('keydown', introKey, true); $('enter').onclick = begin;
  setTimeout(() => { $('enter').hidden = false; }, Math.max(900, 2600 - performance.now()));

  // 도시와 항구, 학교 파일은 로비에 있는 동안 조용히 받아만 둠. 처음 갈 때 덜 기다리게
  setTimeout(() => { for (const src of ['models/city-tex.js', 'builder.js', 'arenas.js', 'arenas2.js', 'shops.js', 'cars.js', 'rooms.js', 'street.js', 'city.js', ...[1, 2, 3, 4, 5, 6, 7, 8].map((n) => `models/folk${n}.js`)]) if (!fetched[src]) document.head.append(Object.assign(document.createElement('link'), { rel: 'prefetch', as: 'script', href: src })); }, 4000);

  let last = performance.now();
  renderer.setAnimationLoop((now) => {
    const dt = clamp((now - last) / 1000, 0, 0.05);
    if (state === 'play' && !waiting) watchSpeed(now - last);
    last = now; hideArrow();
    guard('step', () => step(dt));
  });

  // 시험해 볼 때 쓰는 도구 (개발자 도구에서 junigame 입력)
  showMade();
  window.junigame = { toys, heard, get map() { return map; }, hurtPlayer, get look() { return { tilt, drag, punch, jabHand, turnTo, view: viewGun.rotation }; }, damageEnemy, dropPack, get high() { return [high, perch]; }, get boss() { return boss; }, readyArena, goCity, goHome, town, fadeTo, get city() { return city; }, get fading() { return fading; }, get map() { return map; }, enterGame, hospital, jars, puddles, throwJar, errors, all: ALL_WEAPONS, icons, openShop, openPick, openMaps, startMap, enterDuel, get duel() { return duel; }, get rival() { return rival; }, flip, BALI_HOLD, knife, mouse, canSee, freeAt,  secondJump, feel, stats, today, get daily() { return daily; }, hurtPlayer, damageEnemy, get emote() { return emote; },  get boss() { return boss; }, bossDo, spawnBoss, setWave: (n) => { wave = n - 1; toSpawn = 0; waveTimer = 0.1; picked = true; while (enemies.length) removeEnemy(enemies[0]); }, fire, knife, sound, setQuality, renderer, get level() { return level; }, equip: (id) => { owned = [...new Set([...owned, id])]; equip(ALL_WEAPONS.find((w) => w.id === id)); }, FIST, viewArms, viewWeapons, bodyWeapons: () => bodyWeapons, hero: () => heroRig, render: () => renderer.render(scene, camera), rockets, get blinded() { return blinded; }, portals, orbs, timers, altAttack, player, enemies, shots, bombs, ammo, progress, attack, selectWeapon, packs, keys, mouse, camera, viewModel, choose, boxes, blocked, dist, get body() { return body; }, step, enterGame, enterLobby, pause, spawnEnemy, corpses, armed, heroes, rayWorld,
    get info() { return { field, points, owned, loadout: loadout.map((w) => w.id), state, inLobby, spot: spot && spot.text, freeMouse, startWeapon, character: character.id, downed, lastDamage, thirdPerson, viewBlend, weapon: weapon.id, level: getLevel(), reload, message: $('message').textContent, wave, score, toSpawn, waveTimer }; } };
}
