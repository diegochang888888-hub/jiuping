// 九坪的一天：俯視版畫面、操作、聲音。規則在 rules.js
(() => {
  const $ = i => document.getElementById(i), { Game, NAME, NEED, BOSS, DUR } = KG;
  const cv = $('cv'), cx = cv.getContext('2d'), WW = 1600, WH = 900;
  // ---- 圖
  const IMG = {}, load = n => new Promise(r => { const i = new Image(); i.onload = () => r(IMG[n] = i); i.onerror = () => r(null); i.src = (window.ART && ART[n]) || 'art/' + n + '.webp'; });
  const ARTS = ['room', 'p0_bedsitdown', 'p1_bedsitdown', 'p1_sweep', 'p1_water', 'p1_wipe', 'p1_pick', 'p1_hang', 'p1_fold', 'p1_trashwalk', 'p1_carryclothes', 'p1_traywipe', 'p0_traywipe', 'p0_laptop', 'p0_laptoptired', 'p0_laptopwalk', 'p0_laptopstretch', 'gr_takebaby', 'p0_despair', 'p1_phonecall', 'p0_cryingbaby', 'p0_rest', 'p0_sweep', 'p0_hang', 'p0_trashwalk', 'p0_carryclothes', 'p0_water', 'p0_pick', 'p0_fold', 'pr_washer', 'pr_washer_on', 'pr_basket_full', 'pr_basket', 'pr_rack', 'pr_rack_full', 'pr_bin', 'it_trash', 'door_jamb', 'door_leaf', 'bath_leaf', 'tray', 'p0_chair', 'p0_sitdown', 'p0_stretch', 'p0_yawn', 'p0_neck', 'p0_scratch', 'p0_drink', 'p0_chairstretch', 'p1_chair', 'p1_bedsit', 'p1_liedown', 'p1_stretch', 'p1_yawn', 'p1_neck', 'p1_drink', 'p1_sitdown', 'p0_sit', 'p0_diaper', 'p0_feed', 'p0_wipe', 'p0_give', 'p0_ouch', 'p0_wash', 'p0_blow', 'p1_sitphone', 'p1_meet', 'p1_wave', 'p1_take', 'p1_ouch', 'p1_rock2', 'p1_lie', 'p1_fridge', ...[0, 1, 2, 3].flatMap(i => ['p0_w' + i, 'p0_v' + i, 'p1_w' + i, 'p1_v' + i]), 'p0_bstand', 'p0_bwalk', 'p0_bwork', 'p0_rock', 'p1_bstand', 'p1_bwalk', 'p1_bwork', 'p1_rock', 'p0_stand', 'p0_walk', 'p0_carry', 'p0_throw', 'p1_stand', 'p1_walk', 'p1_carry', 'p1_throw', 'baby_ok', 'baby_cry', 'baby_eat', 'baby_sleep', 'mail', 'gas', 'down', 'next', 'it_bottle0', 'it_bottle1', 'it_bottle2', 'it_bowl0', 'it_bowl1', 'it_diaper', 'it_cash', 'it_slipper', 'it_pot', 'it_roach', 'it_diapers', 'it_dishes'];
  // ---- 地圖：腳底座標
  const ST = {
    sink: { at: [285, 215], s: [290, 378], n: '洗碗槽' }, kettle: { at: [393, 195], s: [395, 378], n: '熱水壺' }, cooker: { at: [478, 192], s: [482, 378], n: '電鍋' },
    formula: { at: [552, 198], s: [555, 378], n: '奶粉' }, rack: { at: [625, 198], s: [628, 378], n: '奶瓶架' }, bowls: { at: [182, 212], s: [200, 358], n: '碗櫃' },
    desk: { at: [1215, 240], s: [1222, 462], n: '筆電' }, diapers: { at: [1060, 765], s: [1050, 738], n: '尿布' }, wallet: { at: [868, 718], s: [880, 688], n: '錢包' },
    shoes: { at: [560, 795], s: [575, 765], n: '拖鞋' }, bath: { at: [228, 520], s: [338, 590], n: '浴室' },
    bin: { at: [648, 352], s: [648, 412], n: '垃圾桶' }, washer: { at: [372, 680], s: [440, 708], n: '洗衣機' }, basket: { at: [430, 772], s: [478, 752], n: '髒衣籃' },
    dry: { at: [1050, 340], s: [1050, 432], n: '曬衣架' }, plantA: { at: [940, 250], s: [928, 388], n: '盆栽' }, plantB: { at: [945, 690], s: [930, 655], n: '盆栽' }, bed: { at: [1300, 590], s: [1100, 700], n: '床（休息）' }, door: { at: [655, 800], s: [728, 772], n: '門口' }, baby: { at: [448, 452], s: [520, 500], n: '安安' }
  };
  const BABY = [452, 470], DOORP = [648, 897];
  const SPOT = { bedside: [1100, 640], bed: [848, 336], fridge: [745, 372], desk: [1222, 462], bath: [338, 640], sink: [300, 392], baby: [520, 520], door: [770, 762], cooker: [495, 392] };
  for (const k of ['washer', 'basket', 'dry', 'bin', 'plantA', 'plantB']) SPOT[k] = ST[k].s;
  // 能走的地方：幾個矩形相加，再扣掉家具
  const OPEN = [[325, 345, 1555, 798], [118, 340, 330, 372], [790, 292, 1078, 350], [612, 790, 698, 812]];
  const SOLID = [[340, 642, 404, 724], [372, 418, 512, 592], [1112, 455, 1558, 770], [815, 700, 975, 830], [1180, 330, 1290, 415], [1405, 320, 1490, 410], [895, 280, 985, 312]];
  const inR = (x, y, r) => x > r[0] && x < r[2] && y > r[1] && y < r[3], DOORLEAF = [580, 630, 722, 900];
  const walk = (x, y) => OPEN.some(r => inR(x, y, r)) && !SOLID.some(r => inR(x, y, r));

  let g = null, run = false, paused = false, ended = false;
  const P = { x: 800, y: 560, vx: 0, vy: 0, face: 1, step: 0, throwT: 0, squash: 0, stun: 0 }, Z = { x: 1080, y: 640, face: -1, step: 0, throwT: 0, hide: 0 };
  const shots = [], floor = [], pops = [], parts = [], puds = []; let idleT = 0;
  let shake = 0, slapT = 0, splatT = 0, flash = 0;

  // ---- 輸入：點哪裡，小雅就自己走過去做。可以連點，會排隊
  const desk = matchMedia('(hover:hover) and (pointer:fine)').matches; document.body.classList.toggle('desk', desk);
  const QU = []; let pendOpen = null, cur = null, workT = 0, workN = 0, aim = 0, path = [];
  // ---- 報告的校準：指針轉到亮的那一段時按空白鍵或點一下
  let qte = null, qteT = 0, qteNext = 5;
  function qteHit() { if (!qte) return; const p = qte.t / qte.dur, mid = qte.z0 + qte.zw / 2; const r = p >= qte.z0 && p <= qte.z0 + qte.zw ? (Math.abs(p - mid) < qte.zw * .18 ? 2 : 1) : 0; g.calib(r); qte = null; qteT = 0; qteNext = 4.5 + Math.random() * 4; }
  function qteTick(dt) {
    const typing = cur && ((cur.work === 'desk' && P.sitT > SEQ.scoot) || cur.work === 'bedtype');
    if (qte) { qte.t += dt; if (qte.t >= qte.dur || !typing) { if (typing) g.calib(0); qte = null; qteT = 0; qteNext = 4.5 + Math.random() * 4; } return; }
    if (!typing) return; qteT += dt; if (qteT > qteNext) { const zw = .14 + Math.random() * .04, first = !g.flags.qteSeen; g.flags.qteSeen = 1; qte = { t: 0, dur: first ? 4.2 : 3, z0: .35 + Math.random() * (.55 - zw), zw }; SFX.play('ui_msg', { g: .5, rate: 1.4 }); if (first) g.toast(desk ? '校準！指針轉到亮的地方時，按空白鍵' : '校準！指針轉到亮的地方時，點一下畫面'); }
  }
  function drawQte() {
    if (!qte) return; const x = 1213, y = 128, r = 50, a0 = -Math.PI / 2, A = p => a0 + p * Math.PI * 2;
    cx.fillStyle = 'rgba(20,18,16,.78)'; cx.beginPath(); cx.arc(x, y, r + 14, 0, 7); cx.fill();
    cx.lineWidth = 12; cx.strokeStyle = '#ffffff30'; cx.beginPath(); cx.arc(x, y, r, 0, 7); cx.stroke();
    cx.strokeStyle = '#f6b77d'; cx.beginPath(); cx.arc(x, y, r, A(qte.z0), A(qte.z0 + qte.zw)); cx.stroke();
    cx.strokeStyle = '#fff3c0'; cx.beginPath(); cx.arc(x, y, r, A(qte.z0 + qte.zw * .32), A(qte.z0 + qte.zw * .68)); cx.stroke();
    const p = A(qte.t / qte.dur); cx.strokeStyle = '#fff'; cx.lineWidth = 4; cx.beginPath(); cx.moveTo(x, y); cx.lineTo(x + Math.cos(p) * (r + 6), y + Math.sin(p) * (r + 6)); cx.stroke();
    cx.fillStyle = '#fff'; cx.font = '700 17px "Noto Sans TC",sans-serif'; cx.textAlign = 'center'; cx.fillText('校準', x, y - 4); cx.font = '600 13px "Noto Sans TC",sans-serif'; cx.fillStyle = '#f6d9b8'; cx.fillText(desk ? '空白鍵' : '點一下', x, y + 16);
  }
  // ---- 地上的家事：碎屑、玩具
  const crumbs = [], toys = []; let crumbT = 14, toyT = 26;
  function spawnFloor(list, near, r) { for (let k = 0; k < 40; k++) { const x = near ? near[0] + (Math.random() - .5) * r * 2 : 360 + Math.random() * 1100, y = near ? near[1] + 40 + Math.random() * r * .6 : 380 + Math.random() * 390; if (walk(x, y) && !inR(x, y, DOORLEAF) && Math.hypot(x - P.x, y - P.y) > 60) { list.push({ x, y, c: Math.floor(Math.random() * 4), r: Math.random() * 6 }); return true; } } return false; }
  function choresTick(dt) {
    if (g.phase === 2) return;
    if ((crumbT -= dt) <= 0) { crumbT = 20 + Math.random() * 8; if (crumbs.length < 5) spawnFloor(crumbs); }
    if ((toyT -= dt) <= 0) { toyT = 24 + Math.random() * 10; if (toys.length < 3 && !g.baby.need) { if (spawnFloor(toys, BABY, 150)) { g.say('p1', '安安又把玩具丟下去了。'); } } }
    // 踩到積木
    if (P.moving) for (const t of toys) if (!t.stepped && Math.hypot(P.x - t.x, P.y - t.y) < 18 && !(cur && cur.it === t)) { t.stepped = 1; P.stun = .7; g.say('p0', '啊！誰的積木！'); g.toast('踩到積木', 1); shake = 6; }
  }
  // 摺好的衣服留在床上：一疊五件
  function drawFolded() {
    const x = 1258, y = 640, cs = ['#9fc3dc', '#a8d4c0', '#f1dd9a', '#f3ead8', '#f2b8c0'];
    cx.fillStyle = 'rgba(40,40,50,.18)'; cx.beginPath(); cx.ellipse(x + 3, y + 3, 40, 12, 0, 0, 7); cx.fill();
    cs.forEach((c, i) => { const yy = y - i * 9; cx.fillStyle = c; rr(x - 34, yy - 10, 68, 12, 4); cx.fill(); cx.strokeStyle = 'rgba(0,0,0,.18)'; cx.lineWidth = 1.2; cx.stroke(); cx.fillStyle = 'rgba(255,255,255,.35)'; cx.fillRect(x - 28, yy - 8, 50, 2); });
  }
  function drawCrumbs() { for (const c of crumbs) { cx.fillStyle = 'rgba(120,90,60,.55)'; for (let i = 0; i < 7; i++) { const a = i * 2.4 + c.r, d = 6 + (i * 5) % 14; cx.beginPath(); cx.ellipse(c.x + Math.cos(a) * d, c.y + Math.sin(a) * d * .5, 2.2, 1.5, 0, 0, 7); cx.fill(); } cx.fillStyle = 'rgba(210,190,160,.6)'; cx.beginPath(); cx.ellipse(c.x + 4, c.y - 1, 5, 2.5, .3, 0, 7); cx.fill(); } }
  function drawToy(t) { const col = ['#e2574c', '#4f8fd0', '#f2c14e', '#6dbf73'][t.c]; cx.fillStyle = 'rgba(0,0,0,.18)'; cx.beginPath(); cx.ellipse(t.x, t.y + 2, 13, 5, 0, 0, 7); cx.fill(); if (t.c === 2) { cx.fillStyle = col; cx.beginPath(); cx.ellipse(t.x, t.y - 8, 12, 9, 0, 0, 7); cx.fill(); cx.beginPath(); cx.arc(t.x + 9, t.y - 18, 7, 0, 7); cx.fill(); cx.fillStyle = '#f08a2c'; cx.beginPath(); cx.moveTo(t.x + 15, t.y - 18); cx.lineTo(t.x + 22, t.y - 16); cx.lineTo(t.x + 15, t.y - 14); cx.fill(); cx.fillStyle = '#222'; cx.beginPath(); cx.arc(t.x + 10, t.y - 20, 1.4, 0, 7); cx.fill(); } else { cx.fillStyle = col; cx.fillRect(t.x - 10, t.y - 16, 20, 14); cx.fillStyle = 'rgba(255,255,255,.35)'; cx.fillRect(t.x - 10, t.y - 16, 20, 4); for (const dx of [-5, 5]) { cx.fillStyle = col; cx.beginPath(); cx.ellipse(t.x + dx, t.y - 17, 3.5, 2, 0, 0, 7); cx.fill(); } cx.strokeStyle = 'rgba(0,0,0,.3)'; cx.lineWidth = 1; cx.strokeRect(t.x - 10, t.y - 16, 20, 14); } }
  addEventListener('keydown', e => {
    if (!g) return; if (e.code === 'Escape') { if (aim) { aim = 0; return; } togglePause(); return; } if (paused || g.over) return;
    if (/^Digit[1-3]$/.test(e.code) && !$('talk').hidden) { const b = $('talk').querySelectorAll('button')[+e.code[5] - 1]; b && b.click(); return; }
    if (e.code === 'Space') { e.preventDefault(); if (qte) { qteHit(); return; } if (g.roach && g.roach.st === 'lens') g.mash(); }
    if (e.code === 'KeyQ' || e.code === 'KeyR') aimMode(); if (e.code === 'KeyF') g.callZe(); if (e.code === 'KeyC') { QU.length = 0; }
  });
  function toW(e) { const r = cv.getBoundingClientRect(); return [(e.clientX - r.left - view.ox) / view.s, (e.clientY - r.top - view.oy) / view.s]; }
  const mouse = { x: 0, y: 0 };
  cv.addEventListener('pointerdown', e => {
    if (!g || paused || g.over) return; e.preventDefault(); SFX.init(); startMusic(); const [x, y] = toW(e); mouse.x = x; mouse.y = y;
    if (g.roach && g.roach.st === 'lens') { g.mash(); return; }
    if (qte) { qteHit(); return; }
    if (e.button === 2 || aim) { aim = 0; const t = hitAt(x, y);
      if (t === 'baby') { if (g.held) { QU.push({ id: 'baby' }); g.toast('不能丟安安，改成拿過去'); } return; } toss(t === 'ze' ? [Z.x, Z.y] : t === 'door' ? DOORP : t === 'desk' ? [1215, 300] : t === 'baby' ? BABY : [x, y], t); return; }
    const id = hitAt(x, y);
    if (id === 'self') { if (g.held) { dropHere(); } return; }
    if (id === 'ze' && !g.held) { g.callZe(); Z.jolt = .3; return; }
    if (id) { if (QU.length >= 6) { g.toast('一次最多排 6 件', 1); return; } if (QU.length && QU[QU.length - 1].id === id && !/^floor/.test(id)) return; QU.push({ id, it: /^floor/.test(id) ? floor[+id.slice(5)] : /^pud/.test(id) ? puds[+id.slice(3)] : /^toy/.test(id) ? toys[+id.slice(3)] : /^crumb/.test(id) ? crumbs[+id.slice(5)] : null }); SFX.play('ui_tick', { g: .4, rate: 1.5 }); return; }
    if (walk(x, y)) { QU.push({ id: null, x, y }); }
  });
  cv.addEventListener('pointermove', e => { const [x, y] = toW(e); mouse.x = x; mouse.y = y; });
  cv.addEventListener('contextmenu', e => e.preventDefault());
  function aimMode() { if (!g || !g.held) { g && g.toast('手上沒東西可以丟', 1); return; } aim = 1; g.flinch(); g.toast('點一個人或一個地方，丟過去'); }
  // 點到什麼：自己、阿哲、蟑螂、地上的東西、站點
  function hitAt(x, y) {
    if (Math.hypot(x - P.x, y - (P.y - 70)) < 42) return 'self';
    if (!Z.hide) { const [zx, zy] = spotOf('p1', Z); if (Math.hypot(x - zx, y - (zy - 70)) < 60 || (poseOf('p1', Z) === 'lie' && Math.abs(x - zx) < 130 && Math.abs(y - zy + 45) < 50)) return 'ze'; }
    if (g.roach && g.roach.st === 'run' && Math.hypot(x - g.roach.x, y - g.roach.y) < 78) return 'roach';
    if (x > 598 && x < 712 && y > 660 && y < 900) return 'door';
    const f = floor.findIndex(o => Math.hypot(x - o.x, y - (o.y - 20)) < 40); if (f >= 0) return 'floor' + f;
    const u = puds.findIndex(o => Math.hypot((x - o.x) / 1.6, y - o.y) < 34); if (u >= 0) return 'pud' + u;
    const ty = toys.findIndex(o => Math.hypot(x - o.x, y - (o.y - 10)) < 28); if (ty >= 0) return 'toy' + ty;
    const cb = crumbs.findIndex(o => Math.hypot((x - o.x) / 1.5, y - o.y) < 26); if (cb >= 0) return 'crumb' + cb;
    if (x > 1135 && x < 1550 && y > 470 && y < 760) return 'bed';
    if (g.door[0] && g.door[0].st !== 'knock' && Math.hypot(x - DOORP[0], y - (DOORP[1] - 90)) < 75) return 'door';
    let best = null, bd = 1e9; for (const [id, s] of Object.entries(ST)) { const d = Math.min(Math.hypot(x - s.at[0], y - s.at[1]), Math.hypot(x - s.s[0], y - s.s[1]) + 20); if (d < (id === 'baby' ? 90 : 72) && d < bd) { bd = d; best = id; } }
    return best;
  }
  $('bToss').onclick = () => aimMode(); $('bCall').onclick = () => g && g.callZe(); $('bClear').onclick = () => { QU.length = 0; };
  // ---- 走路：格子 A*，再把路線拉直
  const GS = 20, GW = WW / GS, GH = WH / GS, free = new Uint8Array(GW * GH);
  for (let j = 0; j < GH; j++) for (let i = 0; i < GW; i++) free[j * GW + i] = walk(i * GS + GS / 2, j * GS + GS / 2) ? 1 : 0;
  const los = (a, b) => { const n = Math.ceil(Math.hypot(b[0] - a[0], b[1] - a[1]) / 10); for (let k = 1; k < n; k++) { const t = k / n; if (!walk(a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t)) return false; } return true; };
  function findPath(a, b) {
    if (los(a, b)) return [b];
    const ci = p => [Math.max(0, Math.min(GW - 1, Math.floor(p[0] / GS))), Math.max(0, Math.min(GH - 1, Math.floor(p[1] / GS)))];
    let [si, sj] = ci(a), [ti, tj] = ci(b); const N = GW * GH, G = new Float32Array(N).fill(1e9), F = new Int32Array(N).fill(-1), open = [[0, si, sj]]; G[sj * GW + si] = 0;
    while (open.length) { open.sort((p, q) => p[0] - q[0]); const [, i, j] = open.shift(); if (i === ti && j === tj) break;
      for (const [di, dj] of [[1, 0], [-1, 0], [0, 1], [0, -1], [1, 1], [1, -1], [-1, 1], [-1, -1]]) { const ni = i + di, nj = j + dj; if (ni < 0 || nj < 0 || ni >= GW || nj >= GH) continue; const k = nj * GW + ni; if (!free[k] && !(ni === ti && nj === tj)) continue; const c = G[j * GW + i] + Math.hypot(di, dj); if (c < G[k]) { G[k] = c; F[k] = j * GW + i; open.push([c + Math.hypot(ti - ni, tj - nj), ni, nj]); } } }
    const pts = []; let k = tj * GW + ti; if (F[k] < 0) return [b]; while (k >= 0 && k !== sj * GW + si) { pts.unshift([(k % GW) * GS + GS / 2, Math.floor(k / GW) * GS + GS / 2]); k = F[k]; }
    pts[pts.length - 1] = b; const out = []; let from = a, idx = 0; while (idx < pts.length) { let far = idx; for (let m = pts.length - 1; m > idx; m--) if (los(from, pts[m])) { far = m; break; } out.push(pts[far]); from = pts[far]; idx = far + 1; } return out;
  }
  const BEDT = [1108, 716];
  const targetOf = q => q.id === null ? [q.x, q.y] : q.id === 'bedtype' ? BEDT : q.id === 'ze' ? [Z.x + (P.x < Z.x ? -62 : 62), Z.y + 6] : q.id === 'roach' ? [g.roach ? g.roach.x : P.x, g.roach ? g.roach.y : P.y] : /^floor/.test(q.id) ? (q.it ? [q.it.x, q.it.y + 4] : [P.x, P.y]) : /^pud/.test(q.id) ? (q.it ? [q.it.x + 60, q.it.y + 6] : [P.x, P.y]) : /^(toy|crumb)/.test(q.id) ? (q.it ? [q.it.x + 34, q.it.y + 4] : [P.x, P.y]) : ST[q.id].s;
  // 到了以後做事
  const WORKPOSE = { sink: 'work', kettle: 'work', cooker: 'work', formula: 'work', rack: 'work', bowls: 'work', desk: 'work', diapers: 'stand', wallet: 'work', door: 'stand', shoes: 'stand' };
  function arrive(q) {
    const id = q.id; if (!id) return true;
    if (id === 'roach') { if (g.roach && Math.hypot(P.x - g.roach.x, P.y - g.roach.y) < 90) { if (g.stomp()) { shake = 10; burst(P.x, P.y, '#6a4a2a'); } return true; } return Math.random() < .02; }
    if (id === 'bedtype') { cur.work = 'bedtype'; workT = workN = 99; P.face = 1; return false; }
    if (/^pud/.test(id)) { if (!q.it || puds.indexOf(q.it) < 0) return true; P.face = -1; workT = workN = 1.2; cur.work = 'pud'; return false; }
    if (/^(toy|crumb)/.test(id)) { const L = id[0] === 't' ? toys : crumbs; if (!q.it || L.indexOf(q.it) < 0) return true; P.face = -1; workT = workN = id[0] === 't' ? .5 : 1; cur.work = id[0] === 't' ? 'toy' : 'crumb'; return false; }
    if (/^floor/.test(id)) { const o = q.it; if (!o || floor.indexOf(o) < 0) return true; if (g.held) { g.toast('手上有東西了', 1); return true; } floor.splice(floor.indexOf(o), 1); g.held = o.it; SFX.play('ui_pop'); P.squash = .2; return true; }
    if (ST[id]) P.face = ST[id].at[0] >= P.x - 4 ? 1 : -1;
    // 下一件事要空手，就先把手上的東西放在腳邊
    const h = g.held, b = g.baby;
    if (h && (['rack', 'bowls', 'diapers', 'wallet', 'shoes', 'desk', 'plantA', 'plantB'].includes(id) || (id === 'bed' && h.k !== 'clothes') || (id === 'baby' && (b.need === 'rock' || (b.need === 'milk' && h.k !== 'bottle2') || (b.need === 'zhou' && h.k !== 'bowl1') || (b.need === 'diaper' && h.k !== 'diaper'))) || (id === 'sink' && !/bottle|bowl/.test(h.k)) || (id === 'door' && g.door[0] && g.door[0].st !== 'cash' && h.k !== 'cash'))) { dropHere(); g.toast('先把手上的放下'); }
    if ((id === 'rack' && g.rack <= 0 || id === 'bowls' && g.bowls <= 0) && g.sink > 0) { if (g.held) dropHere(); g.flags.want = id; QU.unshift({ id }); cur.id = 'sink'; path = findPath([P.x, P.y], ST.sink.s); g.toast(id === 'rack' ? '先洗一個奶瓶' : '先洗一個碗'); return false; }
    const r = g.use(id);
    if (r === false && QU.length && /rack|bowls|formula|kettle|cooker|baby|diapers/.test(id)) { QU.length = 0; setTimeout(() => g && g.toast('前一步沒做成，後面排的先取消', 1), 900); }
    if (r === 'hold') { workT = id === 'desk' ? 3.5 : g.holdTime(id) * (g.sta.me < 30 ? 1.3 : 1); workN = workT; cur.work = id; return false; }
    if (r === 'bedtype') { cur.id = 'bedtype'; path = findPath([P.x, P.y], BEDT); g.toast('書桌被佔了，抱筆電去床邊打'); return false; }
    if (r === 'send') { workT = workN = 1.6; cur.work = 'send'; return false; }
    if (r === 'rest') { workT = workN = 99; cur.work = 'rest'; g.toast('躺一下，點別的東西就起來'); return false; }
    if (r === 'talk') { pendOpen = openTalk; cur.wait = 1; return false; }
    if (r === 'boss') { pendOpen = openBoss; cur.wait = 1; return false; }
    if (r === true) P.squash = .2;
    return true;
  }
  function queueTick(dt) {
    if (P.stun > 0) { P.stun -= dt; P.moving = 0; return; }
    if (P.lockT > 0) { P.lockT -= dt; P.moving = 0; return; }
    if (!cur && QU.length) { cur = QU.shift(); path = findPath([P.x, P.y], targetOf(cur)); cur.t = 0; if (cur.id === 'ze' && g.held) g.flinch(); }
    if (!cur) { P.moving = 0; return; }
    cur.t += dt;
    if (cur.wait) { if ($('talk').hidden && !pendOpen) cur = null; P.moving = 0; return; }
    if (cur.work) {
      P.moving = 0; const id = cur.work;
      if (id === 'desk') { while (QU.length && QU[0].id === 'desk') QU.shift(); if (QU.length || g.ze.st === 'meet' || g.rep.n >= g.rep.need) { cur = null; return; } if (g.boss.q) { pendOpen = openBoss; cur.work = null; cur.wait = 1; return; } if (P.sitT > SEQ.scoot) g.type(dt, g.sta.me < 30 ? .75 : 1); }
      if (id === 'bedtype') { while (QU.length && QU[0].id === 'desk' && g.ze.st === 'meet') QU.shift(); if (QU.length || g.rep.n >= g.rep.need) { cur = null; return; } if (g.boss.q) { pendOpen = openBoss; cur.work = null; cur.wait = 1; return; } g.type(dt, .7 * (g.sta.me < 30 ? .75 : 1)); if (g.ze.st !== 'meet' && !P.deskFreeSaid) { P.deskFreeSaid = 1; g.toast('書桌空了：點筆電回書桌打比較快'); } if (g.ze.st === 'meet') P.deskFreeSaid = 0; return; }
      if (id === 'rest') { g.sta.me = Math.min(100, g.sta.me + dt * 13); if (QU.length || g.sta.me >= 100) { if (g.sta.me >= 100) g.toast('體力滿了'); cur = null; } return; }
      workT -= dt * (g.sta.me < 30 ? .8 : 1); if (id === 'baby') P.face = BABY[0] > P.x ? 1 : -1;
      if (workT <= 0) {
        if (id === 'pud') { const i = puds.indexOf(cur.it); if (i >= 0) { puds.splice(i, 1); g.spill = puds.length; g.score += 20; pops.push({ x: P.x - 60, y: P.y - 120, text: '+20 擦乾淨', t: 0 }); SFX.play('ui_tick', { rate: 1.3 }); } cur = null; }
        else if (id === 'toy' || id === 'crumb') { const L = id === 'toy' ? toys : crumbs, i = L.indexOf(cur.it); if (i >= 0) { L.splice(i, 1); g.chore(id === 'toy' ? 'toy' : 'sweep', id === 'toy' ? 10 : 20, 'p0', id === 'toy' ? '收玩具' : '掃乾淨'); } cur = null; }
        else if (id === 'send') { g.finish('desk'); cur = null; }
        else if (id !== 'desk') { g.finish(id); cur = null; }
        else { workT = workN = 3.5; }
        P.squash = .25;
      } return;
    }
    // 目標會動（阿哲、蟑螂）就重算
    if ((cur.id === 'ze' || cur.id === 'roach') && cur.t % .4 < dt) path = findPath([P.x, P.y], targetOf(cur));
    const wp = path[0]; if (!wp) { if (arrive(cur)) cur = null; return; }
    const wet = puds.some(o => Math.hypot((P.x - o.x) / 1.6, P.y - o.y) < 30); if (wet) { P.wetT = 3; if (!P.slipSaid) { P.slipSaid = 1; g.toast('踩到了，好滑', 1); } }
    const dx = wp[0] - P.x, dy = wp[1] - P.y, L = Math.hypot(dx, dy), sp = 380 * (g.held ? .94 : 1) * (wet ? .45 : 1) * (g.sta.me < 30 ? .72 : 1) * dt;
    if (L <= sp) { P.x = wp[0]; P.y = wp[1]; path.shift(); if (!path.length) { P.moving = 0; if (arrive(cur)) cur = null; } }
    else { P.x += dx / L * sp; P.y += dy / L * sp; P.moving = 1; if (P.wetT > 0 && (P.fp = (P.fp || 0) + sp) > 40) { P.fp = 0; P.side = !P.side; decals.push({ x: P.x + (P.side ? 8 : -8), y: P.y, c: '#c9b896', t: 6, fp: 1 }); } P.dir = Math.atan2(dy, dx); if (Math.abs(dx) > 4) P.face = dx > 0 ? 1 : -1; }
    if (cur && cur.t > 12) cur = null;
  }
  function dropHere() { let x = P.x + P.face * 34, y = P.y + 8; if (inR(x, y, DOORLEAF) || !walk(x, y)) x = P.x - P.face * 34; if (inR(x, y, DOORLEAF)) x = DOORLEAF[2] + 20; floor.push({ it: g.held, x, y }); g.held = null; SFX.play('ui_tick', { g: .5 }); }

  // ---- 丟
  function toss(target, tgt) {
    if (!g || g.over || paused) return; const it = g.held; if (!it) { g.toast('手上沒東西可以丟', 1); return; }
    g.held = null; P.throwT = .35; let tx, ty;
    if (target) { tx = target[0]; ty = target[1]; } else { const lk = Z.hide ? null : [Z.x, Z.y]; const dx = lk ? lk[0] - P.x : 0; tx = P.x + P.face * 420; ty = P.y; if (lk && Math.sign(dx) === P.face && Math.abs(dx) < 700 && Math.abs(Z.y - P.y) < 260) { tx = Z.x; ty = Z.y; } }
    P.face = tx >= P.x ? 1 : -1;
    const d = Math.hypot(tx - P.x, ty - P.y), T = Math.max(.25, Math.min(.8, d / 900));
    shots.push({ it, x: P.x, y: P.y, z: 110, vx: (tx - P.x) / T, vy: (ty - P.y) / T, vz: 9.8 * 60 * T / 2 + (-110 / T), t: 0, T, rot: 0, hit: 0, tgt }); SFX.play('ui_swat', { g: .5, rate: 1.3 });
  }
  function throwBack(it) { if (!g || g.over) return; Z.throwT = .4; const d = Math.hypot(P.x - Z.x, P.y - Z.y), T = Math.max(.3, d / 900); shots.push({ it, x: Z.x, y: Z.y, z: 110, vx: (P.x - Z.x) / T, vy: (P.y - Z.y) / T, vz: 9.8 * 60 * T / 2 - 60 / T, t: 0, T, rot: 0, hit: 0, back: 1 }); g.say('p1', KG.ZE.back[Math.random() < .5 ? 0 : 1]); }
  function shotsTick(dt) {
    for (let i = shots.length - 1; i >= 0; i--) {
      const s = shots[i]; s.t += dt; if (!s.hit && !s.back && s.tgt === 'ze' && s.T - s.t > .04) { s.vx = (Z.x - s.x) / (s.T - s.t); s.vy = (Z.y - s.y) / (s.T - s.t); } s.x += s.vx * dt; s.y += s.vy * dt; s.vz -= 9.8 * 60 * dt; s.z += s.vz * dt; s.rot += dt * 12;
      if (!s.hit && s.z < 190 && s.z > 0) {
        if (s.back) { if (Math.hypot(s.x - P.x, s.y - P.y) < 50) { s.hit = 1; g.backHit(); splatT = .9; shake = 12; P.stun = .6; burst(P.x, P.y - 80, '#fff'); } }
        else if (!Z.hide && (!s.tgt || s.tgt === 'ze') && Math.hypot(s.x - Z.x, s.y - Z.y) < 55) { s.hit = 1; Z.jolt = .9; shake = 8; burst(Z.x, Z.y - 90, '#ffd23f'); const r = g.hit('ze', s.it); SFX.play('ui_swat', { g: .9, rate: .8 }); if (r === 'back') setTimeout(() => throwBack(s.it), 800); s.vx *= -.25; s.vy *= -.25; }
        else if (s.tgt === 'baby' && Math.hypot(s.x - BABY[0], s.y - BABY[1]) < 60) { s.hit = 1; g.hit('baby', s.it); s.vx *= -.3; s.vy *= -.3; shake = 6; }
        else if (g.door[0] && g.door[0].st !== 'knock' && (!s.tgt || s.tgt === 'door') && Math.hypot(s.x - DOORP[0], s.y - DOORP[1]) < 70) { s.hit = 1; g.hit('door', s.it); shake = 8; burst(DOORP[0], DOORP[1] - 90, '#ffd23f'); SFX.play('ui_swat', { g: .9, rate: .8 }); doorJolt = .5; s.vx *= -.3; s.vy *= -.3; }
        else if (s.tgt === 'desk' && Math.hypot(s.x - ST.desk.at[0], s.y - ST.desk.at[1] - 60) < 70) { s.hit = 1; g.hit('desk', s.it); }
      }
      if (!walk(s.x, s.y) && s.z < 60) { s.vx *= -.3; s.vy *= -.3; s.x += s.vx * dt * 2; s.y += s.vy * dt * 2; }
      if (s.z <= 0) { shots.splice(i, 1); if (s.back) continue; land(s); }
    }
  }
  function land(s) {
    const wet = /bottle2|bowl1|pot/.test(s.it.k); let x = s.x, y = s.y; for (let k = 0; k < 30 && (!walk(x, y) || inR(x, y, DOORLEAF)); k++) { x += (800 - x) * .1; y += (560 - y) * .1; }
    if (wet) { burst(x, y, s.it.k === 'bottle2' ? '#fbf6ea' : '#efe6cf', 14); g.sink++; g.toast('灑了一地，要擦', 1); SFX.play('ui_bad', { g: .4 }); spill(x, y, s.it.k === 'bottle2' ? '#fbf6ea' : '#e9dcbc'); return; }
    floor.push({ it: s.it, x, y }); SFX.play('ui_tick', { g: .4 });
  }
  const decals = [], bubbles = []; let doorJolt = 0;
  function steam(x, y, k, t) { for (let i = 0; i < 3; i++) { const p = (t * .5 + i / 3) % 1; cx.fillStyle = `rgba(255,255,255,${(1 - p) * .45 * k})`; cx.beginPath(); cx.arc(x + Math.sin(t * 2 + i * 2) * 8 * p, y - p * 70, 6 + p * 14, 0, 7); cx.fill(); } }
  function fidget(E, dt, free, list, seated) {
    if (E.fidT > 0) { E.fidT -= dt; if (E.fidT <= 0 || !free) E.fid = null; return; }
    E.calm = free ? (E.calm || 0) + dt : 0; if (E.calm > (seated ? 11 : 3.5) + Math.random() * 3) { E.calm = -6 - Math.random() * 6; const f = list[Math.floor(Math.random() * list.length)]; if (IMG[(E === P ? 'p0_' : 'p1_') + f]) { E.fid = f; E.fidT = 1.6; } }
  }
  function spill(x, y, c) { if (puds.length >= 4) puds.shift(); puds.push({ x, y, c, r: .8 + Math.random() * .4 }); g.spill = puds.length; P.slipSaid = 0; }
  function burst(x, y, c, n = 10) { for (let i = 0; i < n; i++) parts.push({ x, y, vx: (Math.random() - .5) * 400, vy: (Math.random() - .8) * 400, t: 0, c }); }

  // ---- 對話框
  const guard = b => { b.classList.add('wait'); setTimeout(() => b.classList.remove('wait'), 350); };
  function openTalk() { const T = g.talk; if (!T) return; const b = $('talk'); b.innerHTML = `<h3>${NAME[T.who]}</h3>` + (lastSaid[T.who] ? `<p class="q">「${lastSaid[T.who]}」</p>` : ''); T.o.forEach((o, i) => { const e = document.createElement('button'); e.innerHTML = `<kbd>${i + 1}</kbd>${o[0]}`; e.onclick = () => { b.hidden = true; const r = g.choose(i); if (r === 'talk') setTimeout(openTalk, 700); if (r === 'sign') QU.unshift({ id: 'door' }); if (r === 'cash') { QU.unshift({ id: 'wallet' }, { id: 'door' }); g.toast('去拿錢包'); } }; b.appendChild(e); }); b.hidden = false; guard(b); }
  function openBoss() { const q = g.boss.q; if (!q) return; const b = $('talk'); b.innerHTML = `<h3>主管點名中</h3><p class="q">「${BOSS[q].q}」</p>`; BOSS[q].o.forEach((o, i) => { const e = document.createElement('button'); e.innerHTML = `<kbd>${i + 1}</kbd>${o[0]}`; e.onclick = () => { b.hidden = true; g.answer(i); }; b.appendChild(e); }); b.hidden = false; guard(b); }

  // ---- 聲音、字幕
  let musicOn = 0; function startMusic() { if (musicOn) return; musicOn = 1; setTimeout(() => { if (musicOn && run) SFX.music('day'); }, 600); }
  // 一局結束或放棄時把配樂收掉，下一局才會重新開始
  function stopMusic() { musicOn = 0; SFX.music(''); }
  let subs = [], queue = [], talkQ = [], speakT = 0; const lastSaid = {};
  const IDLE = new Set([...KG.ZE.idle, KG.ZE.cry, KG.ZE.seeIdle, ...KG.ZE.flinch]);
  // 一次只講一句：排隊輪流講，阿哲的閒聊在忙的時候就省略
  function say(f) {
    lastSaid[f.who] = f.text;
    if (IDLE.has(f.text) && (speakT > 0 || talkQ.length)) return;
    if (talkQ.length >= 3) talkQ.shift(); talkQ.push({ f, at: performance.now() });
  }
  function speak(f) {
    if (f.who === 'p1' && !Z.moving && g.ze.st === 'idle') Z.face = P.x > Z.x ? 1 : -1; if (f.who === 'p0' && !P.moving && !(cur && cur.work)) P.face = Z.x > P.x ? 1 : -1;
    const pan = f.who === 'p1' ? (Z.x - 800) / 900 : f.who === 'boss' ? .5 : NAME[f.who] && f.who !== 'p0' ? -.1 : 0;
    const d = VOX.say(f.who, f.text, { pan }) || 0, e = document.createElement('p');
    e.innerHTML = `<b>${NAME[f.who] || f.who}</b>` + f.text.replace(/[<>&]/g, ''); e.className = f.who === 'p0' ? 'me' : f.who === 'boss' ? 'boss' : ''; $('sub').appendChild(e);
    const len = Math.max(1.1, d || f.text.length * .17); speakT = len + .25;
    subs.push({ e, t: len + .8 }); while (subs.length > 1) subs.shift().e.remove();
    talkers[f.who] = len;
  }
  function speechTick(dt) { speakT -= dt; if (speakT <= 0 && talkQ.length) { const q = talkQ.shift(); if (performance.now() - q.at > 2500 && IDLE.has(q.f.text)) return; speak(q.f); } }
  const talkers = {};
  function fx(dt) {
    for (const f of g.fx.splice(0)) {
      if (f.k === 'say') { if (f.d) queue.push({ f, t: f.d }); else say(f); }
      else if (f.k === 'sfx') SFX.play(f.n, { g: f.g ?? .6, rate: f.rate || 1 });
      else if (f.k === 'pop') { const a = { baby: [BABY[0] - 120, BABY[1] - 110], door: [DOORP[0] + 150, DOORP[1] - 170], desk: [1215, 200], p0: [P.x, P.y - 190], ze: [Z.x, Z.y - 190] }[f.at] || (ST[f.at] ? [ST[f.at].at[0], ST[f.at].at[1] - 40] : [P.x, P.y - 190]); pops.push({ x: a[0], y: a[1], text: f.text, bad: f.bad, t: 0 }); if (f.bad) shake = Math.max(shake, 6); else flash = .15; }
      else if (f.k === 'toast') toast(f.text, f.bad); else if (f.k === 'spill') { spill(BABY[0] + 110, BABY[1] + 60, '#fbf6ea'); toast('安安哭著揮手，打翻了', 1); } else if (f.k === 'slap') { slapT = .8; shake = 14; }
    }
    for (let i = queue.length - 1; i >= 0; i--) if ((queue[i].t -= dt) <= 0) { say(queue[i].f); queue.splice(i, 1); }
    speechTick(dt);
  }
  let toastT = 0; window.__toasts = []; function toast(t, bad) { window.__toasts.push(t); const e = $('toast'); e.textContent = t; e.className = bad ? 'bad on' : 'on'; toastT = 2; }

  // ---- 每一格
  function frame(dt) {
    g.flags.dlg = !$('talk').hidden || !!pendOpen; queueTick(dt); qteTick(dt); choresTick(dt);
    { const w = cur && cur.work; if (w !== 'rest' && g.phase < 2) g.sta.me = Math.max(0, g.sta.me - dt * (w === 'desk' ? 1.1 : w === 'bedtype' ? 1.9 : w ? 2 : P.moving ? .7 : .15));
      if (g.sta.me <= 0 && !P.slump) { P.slump = 3; P.stun = 3; cur = null; QU.length = 0; g.sta.me = 15; g.say('p0', '我先坐一下……'); g.toast('小雅撐不住，坐在地上了', 1); }
      if (P.slump > 0) P.slump -= dt; else P.slump = 0; } g.flags.typing = !!(cur && (cur.work === 'desk' || cur.work === 'bedtype')); g.flags.careMe = !!((cur && /^(rack|bowls|formula|kettle|cooker|diapers|baby)$/.test(cur.id)) || (g.held && /bottle|bowl|diaper/.test(g.held.k))); P.wetT = Math.max(0, (P.wetT || 0) - dt);
    // 有人正在安安旁邊餵奶、餵粥、哄、換尿布：安安的倒數停住，情緒不再往下掉
    { const zs = g.ze; g.flags.tending = !!(g.baby.need && ((cur && cur.work === 'baby') || (zs.st === 'job' && /rock|milk|zhou|diaper/.test(zs.job) && !Z.moving && NEAR(Z, SPOT.baby, 40)))); }
    if (g.ze.st === 'meet' && Math.hypot(P.x - SPOT.desk[0], P.y - SPOT.desk[1]) < 150) g.behind();
    idleT = !cur && !QU.length && !g.talk && !g.boss.q && !P.stun && $('talk').hidden ? idleT + dt : 0; if (idleT > 5 && (g.baby.need || g.door[0])) { g.meIdle(); idleT = -20; }
    g.update(dt); fx(dt); if (pendOpen) { const f = pendOpen; pendOpen = null; f(); }
    // 阿哲
    const zs = g.ze, zSpot = zs.st === 'idle' && P.seatTo && zs.spot === 'bedside' ? 'fridge' : zs.spot, tgt = Array.isArray(zSpot) ? zSpot : SPOT[zSpot] || SPOT.bed, dx = tgt[0] - Z.x, dy = tgt[1] - Z.y, zl = Math.hypot(dx, dy);
    if (Z.goal !== zSpot) { Z.goal = zSpot; Z.path = findPath([Z.x, Z.y], tgt); } const zw = Z.path && Z.path[0];
    const waitMe = cur && cur.id === 'ze' && g.held && zs.st === 'idle';
    if (waitMe && !Z.waitSaid) { Z.waitSaid = 1; Z.face = P.x > Z.x ? 1 : -1; } if (!waitMe) Z.waitSaid = 0;
    if (Z.lockT > 0) Z.lockT -= dt;
    if (zw && !waitMe && !(Z.lockT > 0)) { const ex = zw[0] - Z.x, ey = zw[1] - Z.y, el = Math.hypot(ex, ey), v = 175 * dt; if (el <= v) { Z.x = zw[0]; Z.y = zw[1]; Z.path.shift(); } else { Z.x += ex / el * v; Z.y += ey / el * v; Z.dir = Math.atan2(ey, ex); if (Math.abs(ex) > 4) Z.face = ex > 0 ? 1 : -1; } Z.moving = 1; } else Z.moving = 0;
    zs.arr = !Z.moving && zl < 30; zs.moving = Z.moving;
    if (zs.st === 'job' && /rock|milk|zhou/.test(zs.job) && !Z.moving && NEAR(Z, SPOT.baby)) { if (Z.took !== zs.t0) { Z.took = zs.t0; zs.atBaby = 1; Z.giveT = .45; if (cur && cur.work === 'baby' && Math.hypot(P.x - BABY[0], P.y - BABY[1]) < 200) { P.giveT = .8; Z.giveT = .8; cur = null; g.toast('交給阿哲'); } } }
    // 坐下、在床邊待多久
    const pSit = !!(cur && cur.work === 'desk'), zDesk = zs.st === 'meet' && NEAR(Z, SPOT.desk, 30) && !Z.moving, zSit = zDesk || (zs.st === 'idle' && NEAR(Z, SPOT.bedside) && !Z.moving);
    for (const [E, on] of [[P, pSit], [Z, zDesk]]) { if (on && !E.chairOn) { E.chairOn = 1; E.leaveT = null; E.face = 1; } else if (!on && E.chairOn) { E.chairOn = 0; E.leaveT = 0; E.lockT = .7; } }
    P.sitT = pSit ? (P.sitT || 0) + dt : 0; Z.sitT = zSit ? (Z.sitT || 0) + dt : 0; chairTick(dt); seatTick(dt); propsTick(dt);
    // 沒事做的小動作：伸懶腰、打哈欠、揉脖子、喝水
    const pBed = !!(cur && cur.work === 'bedtype'); fidget(P, dt, pSit || pBed || (!cur && !QU.length && !g.held && !P.stun), pSit || pBed ? ['chairstretch'] : ['stretch', 'yawn', 'neck', 'scratch', 'drink'], pSit || pBed);
    fidget(Z, dt, zs.st === 'idle' && !Z.moving && !NEAR(Z, SPOT.bedside) && !NEAR(Z, SPOT.bed) && !zs.gest, ['stretch', 'yawn', 'neck', 'drink', 'phonecall'], false);
    // 兩個人不疊在同一個位置：阿哲讓開
    const sd = Math.hypot(Z.x - P.x, Z.y - P.y);
    if (sd < 58 && !Z.hide && !zSit && !(zs.st === 'job' && !Z.moving && P.moving)) { const ux = sd > 1 ? (Z.x - P.x) / sd : 1, uy = sd > 1 ? (Z.y - P.y) / sd : 0, k = Math.min(58 - sd, 140 * dt) ; const nx = Z.x + ux * k, ny = Z.y + uy * k * .6; if (walk(nx, ny)) { Z.x = nx; Z.y = ny; } else if (walk(Z.x - uy * k, Z.y + ux * k)) { Z.x -= uy * k; Z.y += ux * k; } }
    // 端著奶或粥撞到阿哲，會灑
    if (sd < 46 && P.moving && Z.moving && g.held && /bottle2|bowl1|pot/.test(g.held.k) && g.t - (P.bumpT || -99) > 10 && Math.random() < .5) { P.bumpT = g.t; const it = g.held; g.held = null; g.sink++; spill(P.x + 20, P.y + 10, it.k === 'bottle2' ? '#fbf6ea' : '#e9dcbc'); burst(P.x, P.y - 60, '#fbf6ea', 12); shake = 8; g.say('p1', KG.ZE.bump); g.say('p0', KG.ME.bump, { d: 1.2 }); g.toast('撞到阿哲，灑了', 1); }
    if (zs.st !== 'job') Z.took = null; Z.giveT = Math.max(0, (Z.giveT || 0) - dt); P.giveT = Math.max(0, (P.giveT || 0) - dt);
    Z.hide = zs.spot === 'bath' && zl < 10 ? 1 : 0; if (zs.spot === 'door' && zl < 10) Z.face = -1; if (zs.spot === 'sink' || zs.spot === 'cooker') { if (zl < 10) Z.face = -1; }
    // 阿哲做家事到定點時，面向要做的東西（掃把、澆水壺、抹布才會對著它）
    if (zs.st === 'job' && zs.job === 'chore' && zl < 10 && !Z.moving) { const at = Array.isArray(zs.spot) ? null : zs.spot === 'baby' ? BABY : ST[zs.spot] ? ST[zs.spot].at : null; if (Array.isArray(zs.spot)) Z.face = -1; else if (at && Math.abs(at[0] - Z.x) > 8) Z.face = at[0] > Z.x ? 1 : -1; }
    // 物理、特效
    shotsTick(dt);
    for (let i = parts.length - 1; i >= 0; i--) { const p = parts[i]; p.t += dt; p.vy += 900 * dt; p.x += p.vx * dt; p.y += p.vy * dt; if (p.t > .7) parts.splice(i, 1); }
    for (let i = pops.length - 1; i >= 0; i--) { pops[i].t += dt; if (pops[i].t > 1.2) pops.splice(i, 1); }
    for (let i = decals.length - 1; i >= 0; i--) if ((decals[i].t -= dt) <= 0) decals.splice(i, 1);
    for (const o of floor) if (o.it.k === 'bowl1') o.it.hot = Math.max(0, (o.it.hot || 0) - dt * .4);
    if (g.roach) { const r = g.roach; if (r.st === 'run') {
      if (r.x == null) { r.x = 1060; r.y = 760; }
      if (!r.to || Math.hypot(r.to[0] - r.x, r.to[1] - r.y) < 12 || r.stopT > 0) { if (r.stopT > 0) r.stopT -= dt; else { for (let k = 0; k < 30; k++) { const a = Math.random() * 7, d = 120 + Math.random() * 260, p = [r.x + Math.cos(a) * d, r.y + Math.sin(a) * d * .7]; if (walk(p[0], p[1]) && !inR(p[0], p[1], DOORLEAF) && los([r.x, r.y], p)) { r.to = p; break; } } if (Math.random() < .35) r.stopT = .3 + Math.random() * .5; } }
      if (r.to && !(r.stopT > 0)) { const dx = r.to[0] - r.x, dy = r.to[1] - r.y, l = Math.hypot(dx, dy) || 1, v = 230 * dt; r.x += dx / l * Math.min(v, l); r.y += dy / l * Math.min(v, l); r.h = Math.atan2(dy, dx); r.legs = (r.legs || 0) + dt * 40; }
    } }
    shake = Math.max(0, shake - dt * 40); P.squash = Math.max(0, P.squash - dt); P.throwT = Math.max(0, P.throwT - dt); Z.throwT = Math.max(0, Z.throwT - dt); Z.jolt = Math.max(0, (Z.jolt || 0) - dt); doorJolt = Math.max(0, doorJolt - dt); flash = Math.max(0, flash - dt);
    for (const k in talkers) talkers[k] -= dt;
    hud(dt); if (g.over && !ended) outro();
  }

  // ---- 畫
  const view = { s: 1, ox: 0, oy: 0 };
  function size() { const w = innerWidth, h = innerHeight, dpr = Math.min(2, devicePixelRatio || 1); cv.width = w * dpr; cv.height = h * dpr; cv.style.width = w + 'px'; cv.style.height = h + 'px'; const s = Math.min(w / WW, h / WH); view.s = s; view.ox = (w - WW * s) / 2; view.oy = (h - WH * s) / 2; view.dpr = dpr; }
  addEventListener('resize', size); size();
  const SC = .74;
  function sprite(im, x, y, face, sc = SC, o = {}) {
    if (!im) { cx.fillStyle = o.c || '#888'; cx.beginPath(); cx.ellipse(x, y - 70, 30, 70, 0, 0, 7); cx.fill(); return; }
    const w = im.width * sc, h = im.height * sc, sq = o.sq || 0, bob = o.bob || 0;
    cx.save(); cx.translate(x, y + bob); if (o.rot) cx.rotate(o.rot); cx.scale(face * (1 + sq * .5), 1 - sq * .6); cx.drawImage(im, -w * .5, -h, w, h); cx.restore();
  }
  // 蟑螂：從上往下看，身體朝前進方向，壓扁成地板的透視
  function drawRoach(x, y, h, lg) {
    cx.save(); cx.translate(x, y); cx.scale(1, .62); cx.fillStyle = 'rgba(40,25,10,.28)'; cx.beginPath(); cx.ellipse(3, 5, 22, 13, h, 0, 7); cx.fill(); cx.rotate(h);
    cx.strokeStyle = '#3a2410'; cx.lineWidth = 2.2; for (let i = -1; i <= 1; i++) for (const sd of [-1, 1]) { const w = Math.sin(lg + i * 2 + (sd > 0 ? 1.5 : 0)) * 4; cx.beginPath(); cx.moveTo(i * 7, sd * 5); cx.lineTo(i * 7 + w - 3, sd * 15); cx.lineTo(i * 9 + w - 6, sd * 19); cx.stroke(); }
    cx.beginPath(); cx.moveTo(15, -2); cx.quadraticCurveTo(30, -14, 38, -10); cx.moveTo(15, 2); cx.quadraticCurveTo(30, 14, 38, 10); cx.lineWidth = 1.4; cx.stroke();
    const gr = cx.createLinearGradient(0, -9, 0, 9); gr.addColorStop(0, '#8a5226'); gr.addColorStop(.5, '#6b3a17'); gr.addColorStop(1, '#4a2810'); cx.fillStyle = gr; cx.beginPath(); cx.ellipse(-2, 0, 17, 9, 0, 0, 7); cx.fill();
    cx.fillStyle = '#3a200c'; cx.beginPath(); cx.ellipse(14, 0, 5, 6, 0, 0, 7); cx.fill(); cx.strokeStyle = 'rgba(255,220,170,.35)'; cx.lineWidth = 1.5; cx.beginPath(); cx.moveTo(-16, 0); cx.lineTo(10, 0); cx.stroke(); cx.restore();
  }
  function shadow(x, y, r = 34) { cx.fillStyle = 'rgba(60,40,20,.22)'; cx.beginPath(); cx.ellipse(x, y, r, r * .32, 0, 0, 7); cx.fill(); }
  function itemImg(it) { return IMG['it_' + it.k] || null; }
  function drawItem(it, x, y, sc = .5) {
    if (it.k === 'trash' && IMG.it_trash) { const im = IMG.it_trash; cx.drawImage(im, x - im.width * .45, y - im.height * .9, im.width * .9, im.height * .9); return; }
    if (it.k === 'laundry' || it.k === 'wet' || it.k === 'clothes') { const cs = it.k === 'clothes' ? ['#e8d6c0', '#9fb6c9', '#d98b7a'] : ['#c98b7a', '#7f9bb5', '#e6d2b5', '#8aa37a']; if (it.k === 'clothes') { cs.forEach((c, i) => { cx.fillStyle = c; cx.fillRect(x - 18, y - 10 - i * 8, 36, 8); cx.strokeStyle = 'rgba(0,0,0,.2)'; cx.strokeRect(x - 18, y - 10 - i * 8, 36, 8); }); return; } cs.forEach((c, i) => { cx.fillStyle = c; cx.beginPath(); cx.ellipse(x - 10 + i * 7, y - 16 - (i % 2) * 7, 13, 9, i, 0, 7); cx.fill(); }); if (it.k === 'wet') { cx.fillStyle = 'rgba(120,170,220,.35)'; cx.beginPath(); cx.ellipse(x, y - 18, 24, 15, 0, 0, 7); cx.fill(); cx.fillStyle = '#9cc6ee'; cx.beginPath(); cx.ellipse(x - 4, y + 2 + (performance.now() / 200) % 8, 2, 3, 0, 0, 7); cx.fill(); } return; }
    const im = itemImg(it); if (im) { const w = im.width * sc, h = im.height * sc; cx.drawImage(im, x - w / 2, y - h, w, h); } else { cx.fillStyle = { bottle0: '#eef', bottle1: '#f3e8cc', bottle2: '#fff7e0', bowl0: '#f6f3ec', bowl1: '#efe6cf', diaper: '#fff', cash: '#9bb8d6', slipper: '#4a7ab0', pot: '#c9ced2' }[it.k] || '#ccc'; cx.beginPath(); cx.arc(x, y - 18, 18, 0, 7); cx.fill(); cx.strokeStyle = '#5a4a40'; cx.lineWidth = 2; cx.stroke(); }
    if (it.k === 'bowl1' && (it.hot || 0) > .4) for (let i = 0; i < 3; i++) { cx.strokeStyle = 'rgba(255,255,255,.75)'; cx.lineWidth = 3; cx.beginPath(); const t = performance.now() / 300 + i; cx.moveTo(x - 10 + i * 10, y - 40); cx.quadraticCurveTo(x - 16 + i * 10 + Math.sin(t) * 6, y - 55, x - 8 + i * 10, y - 70); cx.stroke(); } }
  // 姿勢：做什麼事就換什麼圖
  const NEAR = (E, p, r = 40) => Math.hypot(E.x - p[0], E.y - p[1]) < r;
  // 阿哲做家事時手上要有道具：掃把、澆水壺、抹布……
  const ZPOSE = { '掃地': 'sweep', '澆花': 'water', '擦地': 'wipe', '收玩具': 'pick', '擦托盤': 'traywipe' };
  function zChorePose(E) {
    const zs = g.ze, has = k => IMG['p1_' + k] ? k : null;
    if (zs.carry === 'trash') return has('trashwalk');
    if (ZPOSE[zs.label]) return has(ZPOSE[zs.label]);
    if ((zs.label === '晾衣' && zs.carry === 'wet') || (zs.label === '收衣' && zs.carry !== 'clothes')) return NEAR(E, SPOT.dry, 45) ? has('hang') : null;
    if (zs.label === '收衣' && zs.carry === 'clothes') return NEAR(E, SPOT.bedside, 45) ? has('fold') : has('carryclothes');
    return null;
  }
  function poseOf(who, E) {
    const zs = g.ze, held = who === 'p0' ? g.held : null, job = who === 'p0' ? (cur && cur.work) : zs.st === 'job' ? zs.job : null, bneed = g.baby.need;
    if (E.throwT > 0) return 'throw';
    if (who === 'p0' && P.slump > 0) return IMG.p0_despair ? 'despair' : 'sit';
    if ((who === 'p0' && P.stun > 0) || (who === 'p1' && E.jolt > 0)) return 'ouch';
    if (who === 'p0' && E.giveT > .45) return 'give'; if (who === 'p1' && E.giveT > 0) return E.giveT < .45 || !(P.giveT > .45) ? 'take' : 'stand';
    if (E.leaveT != null && E.leaveT < .7) return E.leaveT < .2 ? 'sitdown' : 'bwork';
    if (!E.moving) {
      if (who === 'p0') {
        if (job === 'baby' && bneed === 'rock' && g.baby.cry && IMG.p0_cryingbaby) return 'cryingbaby';
        if (job === 'baby' && !bneed && g.ch.tray && IMG.p0_traywipe) return 'traywipe';
        if (job === 'baby') return bneed === 'rock' ? 'rock' : bneed === 'milk' ? 'feed' : bneed === 'zhou' ? 'blow' : bneed === 'diaper' ? 'diaper' : held ? 'carry' : 'stand';
        if (job === 'bedtype') return E.fid === 'chairstretch' && IMG.p0_laptopstretch ? 'laptopstretch' : g.sta.me < 30 && IMG.p0_laptoptired ? 'laptoptired' : IMG.p0_laptop ? 'laptop' : 'fold';
        if (job === 'pud') return 'wipe'; if (job === 'crumb') return 'sweep'; if (job === 'sink') return 'wash'; if (job === 'toy') return 'pick'; if (job === 'rest') return 'rest'; if (job === 'dry') return 'hang'; if (job === 'bed') return 'fold'; if (job === 'plantA' || job === 'plantB') return 'water'; if (job === 'kettle' && !g.held) return 'drink'; if (job === 'baby' && !bneed) return 'diaper';
        if (held && held.k === 'trash') return 'trashwalk'; if (held && held.k === 'clothes') return 'carryclothes';
        if (job === 'desk' && E.chairOn) return E.sitT < SEQ.pull ? 'bwork' : E.sitT < SEQ.down ? 'sitdown' : E.fid === 'chairstretch' ? 'chairstretch' : 'chair';
        if (job) return job === 'door' ? 'stand' : 'bwork';
      } else {
        if (E.chairOn) return E.sitT < SEQ.pull ? 'bwork' : E.sitT < SEQ.down ? 'sitdown' : 'chair';
        if (job && /rock|milk|zhou/.test(job) && NEAR(E, SPOT.baby)) return 'rock';
        if (job === 'chore') { const c = zChorePose(E); if (c) return c; }
        if (job) return job === 'door' || job === 'diaper' ? 'stand' : 'bwork';
        if (zs.st === 'steal') return 'bwork';
        if (zs.gest === 'wave') return 'wave';
        if (zs.st === 'idle') { if (NEAR(E, SPOT.bedside)) return !IMG.p1_bedsit ? 'lie' : E.sitT < 4 ? 'bedsit' : E.sitT < 4.5 ? 'liedown' : 'lie'; if (E.fid) return E.fid; if (NEAR(E, SPOT.bed)) return 'sitphone'; if (NEAR(E, SPOT.fridge)) return 'fridge'; }
      }
    }
    const up = E.moving && Math.sin(E.dir || 0) < -.35;
    if (who === 'p0' && E.moving && cur && cur.id === 'bedtype' && IMG.p0_laptopwalk) return 'laptopwalk';
    if (who === 'p0' && held && held.k === 'trash') return 'trashwalk'; if (who === 'p0' && held && held.k === 'clothes') return 'carryclothes';
    if (who === 'p1' && E.moving && zs.st === 'job' && zs.carry === 'trash' && IMG.p1_trashwalk) return 'trashwalk'; if (who === 'p1' && E.moving && zs.st === 'job' && zs.carry === 'clothes' && IMG.p1_carryclothes) return 'carryclothes';
    if (up) return 'bwalk'; if (held || (who === 'p1' && (zs.st === 'steal' || zs.carry))) return 'carry'; if (!E.moving && E.fid && who === 'p0' && !job) return E.fid; return E.moving ? 'walk' : 'stand';
  }
  // 背景裡會動的東西：大門、浴室門、冰箱門、電鍋蓋、餐椅托盤
  const FX = { door: 0, bath: 1, fridge: 0, lid: 0 };
  const ease = (k, t, dt, sp) => k + Math.max(-sp * dt, Math.min(sp * dt, t - k));
  function propsTick(dt) {
    const d0 = g.door[0], zs = g.ze, zj = zs.st === 'job' ? zs.job : null;
    FX.door = ease(FX.door, d0 && d0.st !== 'knock' ? 1 : 0, dt, 3.5);
    FX.bath = ease(FX.bath, Z.hide ? 0 : 1, dt, 3.5);
    FX.fridge = ease(FX.fridge, poseOf('p1', Z) === 'fridge' ? 1 : 0, dt, 3);
    FX.lid = ease(FX.lid, (cur && cur.work === 'cooker') || (zs.st === 'steal') || (zj === 'zhou' && NEAR(Z, SPOT.cooker, 30)) ? 1 : 0, dt, 5);
  }
  function drawDoor() {
    const k = FX.door, im = IMG.door_leaf, j = doorJolt > 0 && !(k > .1) ? Math.sin(doorJolt * 40) * 2 : 0;
    if (k > .02 && im) { cx.save(); cx.translate(691, 0); cx.scale(k, 1); cx.translate(-691, 0); cx.drawImage(im, 599, 660 + (1 - k) * 30); cx.restore(); } if (IMG.door_jamb) { cx.save(); const h = .14 + k * .86; cx.translate(0, 840); cx.scale(1, h); cx.translate(0, -840); cx.drawImage(IMG.door_jamb, 686, 648); cx.restore(); }
    if (k < .98) { cx.globalAlpha = 1 - k; const top = [[600 + j, 799], [691 + j, 836]];
      cx.beginPath(); cx.moveTo(600 + j, 808); cx.lineTo(691 + j, 845); cx.lineTo(691 + j, 900); cx.lineTo(600 + j, 900); cx.closePath(); const gr = cx.createLinearGradient(0, 808, 0, 900); gr.addColorStop(0, '#6e7075'); gr.addColorStop(1, '#5d5f64'); cx.fillStyle = gr; cx.fill(); cx.strokeStyle = '#46484c'; cx.lineWidth = 1.6; cx.stroke();
      cx.beginPath(); cx.moveTo(top[0][0], top[0][1]); cx.lineTo(top[1][0], top[1][1]); cx.lineTo(691 + j, 845); cx.lineTo(600 + j, 808); cx.closePath(); cx.fillStyle = '#55575b'; cx.fill(); cx.stroke();
      cx.strokeStyle = 'rgba(255,255,255,.12)'; cx.beginPath(); cx.moveTo(610 + j, 822); cx.lineTo(682 + j, 852); cx.lineTo(682 + j, 900); cx.stroke();
      cx.fillStyle = '#b9bcc2'; cx.beginPath(); cx.ellipse(672 + j, 864, 4, 3, 0, 0, 7); cx.fill(); cx.fillRect(664 + j, 862, 10, 3); cx.globalAlpha = 1; }
  }
  function drawBathDoor() {
    const k = FX.bath, im = IMG.bath_leaf;
    if (k > .02 && im) { cx.save(); cx.translate(304, 0); cx.scale(k, 1); cx.translate(-304, 0); cx.drawImage(im, 252, 521); cx.restore(); }
    if (k < .98) { cx.globalAlpha = 1 - k; const gr = cx.createLinearGradient(296, 0, 306, 0); gr.addColorStop(0, '#b88d5e'); gr.addColorStop(1, '#d9b27f'); cx.fillStyle = gr; cx.fillRect(296, 517, 10, 180); cx.strokeStyle = '#7d5c3a'; cx.lineWidth = 1.4; cx.strokeRect(296, 517, 10, 180); cx.fillStyle = '#8d9096'; cx.fillRect(292, 612, 5, 3); cx.globalAlpha = 1; }
  }
  function drawFridge() {
    const k = FX.fridge; if (k < .02) return; cx.globalAlpha = Math.min(1, k * 1.5);
    const gl = cx.createLinearGradient(0, 220, 0, 326); gl.addColorStop(0, '#fffaf0'); gl.addColorStop(1, '#e8e0d2'); cx.fillStyle = gl; cx.fillRect(690, 219, 96, 106); cx.strokeStyle = '#9a9286'; cx.lineWidth = 1.5; cx.strokeRect(690, 219, 96, 106);
    cx.strokeStyle = '#cfc6b6'; cx.lineWidth = 2; for (const y of [254, 290]) { cx.beginPath(); cx.moveTo(692, y); cx.lineTo(784, y); cx.stroke(); }
    const it = (x, y, w, h, c) => { cx.fillStyle = c; cx.fillRect(x, y - h, w, h); };
    it(700, 253, 14, 26, '#f4f4f4'); it(701, 235, 12, 8, '#4f8fd0'); it(722, 253, 22, 12, '#e9b24a'); it(752, 253, 20, 18, '#9fc58a'); it(702, 289, 34, 14, '#d77a5c'); it(746, 289, 14, 22, '#f2efe8'); it(764, 289, 16, 10, '#7a5a8a'); it(710, 323, 60, 16, '#a6c9a0');
    const rg = cx.createRadialGradient(738, 240, 4, 738, 240, 110); rg.addColorStop(0, 'rgba(255,250,225,.55)'); rg.addColorStop(1, 'rgba(255,250,225,0)'); cx.fillStyle = rg; cx.beginPath(); cx.arc(738, 260, 110, 0, 7); cx.fill();
    const a = (1 - k) * 1.2 + .25, fx2 = 787 + Math.cos(a) * 96, fy = Math.sin(a) * 96 * .55; cx.beginPath(); cx.moveTo(787, 218); cx.lineTo(fx2, 218 + fy); cx.lineTo(fx2, 326 + fy); cx.lineTo(787, 326); cx.closePath(); cx.fillStyle = '#e9e3d9'; cx.fill(); cx.strokeStyle = '#8e877c'; cx.stroke();
    cx.strokeStyle = '#cbc3b5'; cx.lineWidth = 3; for (const t of [.35, .7]) { cx.beginPath(); cx.moveTo(787 + (fx2 - 787) * .12, 218 + fy * .12 + 108 * t); cx.lineTo(787 + (fx2 - 787) * .9, 218 + fy * .9 + 108 * t); cx.stroke(); } cx.globalAlpha = 1;
  }
  function drawLid() {
    const k = FX.lid; if (k < .02) return; cx.globalAlpha = k;
    cx.fillStyle = '#f3efe4'; cx.beginPath(); cx.ellipse(477, 172, 33, 10, 0, 0, 7); cx.fill(); cx.strokeStyle = '#8a8580'; cx.lineWidth = 1.5; cx.stroke();
    const lg = cx.createLinearGradient(445, 120, 510, 160); lg.addColorStop(0, '#e9eaec'); lg.addColorStop(1, '#a9acb2'); cx.fillStyle = lg; cx.beginPath(); cx.ellipse(477, 150 - k * 8, 35, 20, 0, Math.PI, 0); cx.lineTo(512, 162); cx.ellipse(477, 162, 35, 6, 0, 0, Math.PI); cx.closePath(); cx.fill(); cx.strokeStyle = '#7d8086'; cx.stroke();
    cx.fillStyle = '#3c3e42'; cx.beginPath(); cx.ellipse(477, 130 - k * 8, 7, 4, 0, 0, 7); cx.fill(); cx.globalAlpha = 1;
  }
  // 書桌椅：從背景拆出來，自己畫。椅背朝向畫面，人坐下時椅背擋在前面
  const CH = { x: 1240, y: 412, out: 0, who: null };
  const CHP = (X, D, H, o) => [CH.x + X + o * 4, CH.y + o * 40 - D * .55 - H * .85];
  function chairPoly(pts, fill, line) { cx.beginPath(); pts.forEach((p, i) => i ? cx.lineTo(p[0], p[1]) : cx.moveTo(p[0], p[1])); cx.closePath(); cx.fillStyle = fill; cx.fill(); if (line) { cx.strokeStyle = line; cx.lineWidth = 1.6; cx.stroke(); } }
  function chairLeg(X, D, o, w) { const a = CHP(X, D, 0, o), b = CHP(X, D, 37, o); cx.lineCap = 'round'; cx.strokeStyle = '#5e4634'; cx.lineWidth = w + 2.4; cx.beginPath(); cx.moveTo(a[0], a[1]); cx.lineTo(b[0], b[1]); cx.stroke(); cx.strokeStyle = '#86674c'; cx.lineWidth = w; cx.stroke(); cx.strokeStyle = 'rgba(255,230,200,.25)'; cx.lineWidth = 1.2; cx.beginPath(); cx.moveTo(a[0] - w / 4, a[1] - 2); cx.lineTo(b[0] - w / 4, b[1] + 2); cx.stroke(); }
  const W2 = 34, DD = 50;
  function chairBase() {
    const o = CH.out, c0 = CHP(0, DD / 2, 0, o); cx.fillStyle = 'rgba(70,45,25,.22)'; cx.beginPath(); cx.ellipse(c0[0], c0[1] + 2, 44, 16, 0, 0, 7); cx.fill();
    chairLeg(-W2 + 4, DD - 3, o, 5); chairLeg(W2 - 4, DD - 3, o, 5);
    chairPoly([CHP(-W2, 0, 37, o), CHP(W2, 0, 37, o), CHP(W2, 0, 32, o), CHP(-W2, 0, 32, o)], '#6b4f39', '#5e4634');
    chairPoly([CHP(-W2, 0, 37, o), CHP(W2, 0, 37, o), CHP(W2, DD, 37, o), CHP(-W2, DD, 37, o)], '#84664c', '#5e4634');
    const q = [CHP(-W2 + 3, 3, 42, o), CHP(W2 - 3, 3, 42, o), CHP(W2 - 4, DD - 3, 41, o), CHP(-W2 + 4, DD - 3, 41, o)], g0 = cx.createLinearGradient(q[3][0], q[3][1], q[0][0], q[0][1]); g0.addColorStop(0, '#c7ab92'); g0.addColorStop(1, '#ad9079');
    chairPoly([CHP(-W2 + 3, 3, 37, o), CHP(W2 - 3, 3, 37, o), q[1], q[0]], '#9c806a'); chairPoly(q, g0, '#7c6250');
  }
  function chairFront() {
    const o = CH.out; chairLeg(-W2 + 4, 3, o, 6); chairLeg(W2 - 4, 3, o, 6);
    for (const X of [-W2 + 4, W2 - 4]) { const a = CHP(X, 2, 37, o), b = CHP(X, 2, 84, o); cx.strokeStyle = '#5e4634'; cx.lineWidth = 8.4; cx.beginPath(); cx.moveTo(a[0], a[1]); cx.lineTo(b[0], b[1]); cx.stroke(); cx.strokeStyle = '#86674c'; cx.lineWidth = 6; cx.stroke(); }
    const p = [CHP(-W2 - 1, 2, 84, o), CHP(W2 + 1, 2, 84, o), CHP(W2 + 1, 2, 62, o), CHP(-W2 - 1, 2, 62, o)], gb = cx.createLinearGradient(0, p[0][1], 0, p[3][1]); gb.addColorStop(0, '#9b7c60'); gb.addColorStop(1, '#7a5d45');
    cx.beginPath(); cx.moveTo(p[0][0], p[0][1]); cx.quadraticCurveTo((p[0][0] + p[1][0]) / 2, p[0][1] - 4, p[1][0], p[1][1]); cx.lineTo(p[2][0], p[2][1]); cx.quadraticCurveTo((p[2][0] + p[3][0]) / 2, p[2][1] - 4, p[3][0], p[3][1]); cx.closePath(); cx.fillStyle = gb; cx.fill(); cx.strokeStyle = '#5e4634'; cx.lineWidth = 1.8; cx.stroke();
    cx.strokeStyle = 'rgba(255,232,205,.3)'; cx.lineWidth = 1.5; cx.beginPath(); cx.moveTo(p[0][0] + 4, p[0][1] + 3); cx.quadraticCurveTo((p[0][0] + p[1][0]) / 2, p[0][1] - 1, p[1][0] - 4, p[1][1] + 3); cx.stroke();
  }
  // 坐下的過程：拉開椅子（0–.5 秒）→ 坐下（.5–.85）→ 往前挪（.85–1.15）；起身：站起來、推回去
  const SEQ = { pull: .5, down: .85, scoot: 1.15 }, HIP = 52;
  const seatPos = () => { const s = CHP(0, DD / 2 + 4, 0, CH.out); return [s[0], s[1] + 6]; };
  // 坐到床邊或躺上床（摺衣服、在床上打報告、休息）：先播「正要坐下」滑過去，起身時再滑回來，不要瞬間移動
  const SEAT = new Set(['fold', 'laptop', 'laptoptired', 'laptopstretch', 'bedsit', 'liedown', 'lie', 'rest']);
  function seatTick(dt) {
    for (const [who, E] of [['p0', P], ['p1', Z]]) {
      const p = poseOf(who, E);
      if (SEAT.has(p)) { if (!E.seatTo || E.seatUp) { if (!E.seatTo) E.seatK = 0; E.seatUp = 0; } E.seatTo = OFF[p]; E.seatK = Math.min(1, E.seatK + dt / .4); }
      else if (E.seatTo) { E.seatUp = 1; E.seatK = Math.max(0, E.seatK - dt / .35); if (E.seatK <= 0) { E.seatTo = null; E.seatUp = 0; } }
    }
  }
  const seatMid = E => !!(E.seatTo && E.seatK < 1);
  function seatPosOf(E) { const k = E.seatK * E.seatK * (3 - 2 * E.seatK); return [E.x + (E.seatTo[0] - E.x) * k, E.y + (E.seatTo[1] - E.y) * k]; }
  function chairTick(dt) {
    const sitter = P.chairOn ? P : Z.chairOn ? Z : null; let o = 0;
    if (sitter) { const t = sitter.sitT; o = t < SEQ.pull ? t / SEQ.pull : t < SEQ.down ? 1 : t < SEQ.scoot ? 1 - (t - SEQ.down) / (SEQ.scoot - SEQ.down) * .7 : .3; }
    for (const E of [P, Z]) if (E.leaveT != null && E.leaveT < .7) { E.leaveT += dt; const t = E.leaveT; o = t < .2 ? .3 + t / .2 * .7 : t < .7 ? 1 - (t - .2) / .5 : 0; }
    CH.out = o;
  }
  // 有些姿勢要畫在別的位置：躺到床上
  const OFF = { lie: [1300, 600], liedown: [1180, 640], bedsit: [1160, 648], rest: [1285, 640], fold: [1160, 712], laptop: [1160, 712], laptoptired: [1160, 712], laptopstretch: [1160, 712] };
  function spotOf(who, E) { if (seatMid(E)) return seatPosOf(E); const p = poseOf(who, E); const sp = seatPos(); if (E.chairOn && p === 'sitdown') { const k = Math.min(1, (E.sitT - SEQ.pull) / (SEQ.down - SEQ.pull)); return [E.x + (sp[0] - E.x) * k, E.y + (sp[1] - E.y) * k]; } if (E.chairOn && (p === 'chair' || p === 'chairstretch')) return sp; if (E.leaveT != null && E.leaveT < .2 && p === 'sitdown') return sp; return OFF[p] ? OFF[p] : [E.x, E.y]; }
  const BACK = new Set(['bstand', 'bwalk', 'bwork']), HAS = new Set(['laptop', 'laptoptired', 'laptopstretch', 'laptopwalk', 'cryingbaby', 'feed', 'blow', 'diaper', 'wipe', 'give', 'take', 'rock', 'ouch', 'trashwalk', 'carryclothes', 'hang', 'fold', 'sweep', 'water', 'pick', 'traywipe']);
  function person(who, E, now) {
    const pose = seatMid(E) ? (IMG[who + '_bedsitdown'] ? 'bedsitdown' : 'sitdown') : poseOf(who, E), held = who === 'p0' && !HAS.has(pose) && !seatMid(E) ? g.held : null, [ex, ey] = spotOf(who, E);
    E.fx = (E.fx ?? E.face) + (E.face - (E.fx ?? E.face)) * .45; const fx = Math.sign(E.fx || 1) * Math.max(.7, Math.abs(E.fx));
    const mv = Math.hypot(E.x - (E.px ?? E.x), E.y - (E.py ?? E.y)); E.px = E.x; E.py = E.y; E.dist = (E.dist || 0) + mv;
    const fr = Math.floor(E.dist / 34) % 4, bob = E.moving ? 0 : Math.sin(now * 2) * 1.2, sway = 0, j = E.jolt > 0 ? Math.sin(E.jolt * 30) * .08 : 0;
    const work = (pose === 'bwork' && !(E.chairOn || E.leaveT < .7)) || pose === 'wash' || pose === 'wipe' || pose === 'sit' || pose === 'chair' ? Math.sin(now * 14) * (pose === 'sit' || pose === 'chair' ? .8 : 2) : 0, rock = pose === 'rock' ? Math.sin(now * 3) * .06 : 0;
    const cyc = pose === 'walk' || (pose === 'carry' && E.moving) ? IMG[who + '_w' + fr] : pose === 'bwalk' ? IMG[who + '_v' + fr] : null;
    if (!['lie', 'chair', 'chairstretch', 'rest', 'fold', 'laptop', 'laptoptired', 'laptopstretch'].includes(pose)) shadow(ex, ey); const im = pose === 'rest' ? (IMG.p0_rest || IMG.p0_sit) : (pose === 'carry' && !E.moving ? IMG[who + '_carry'] : cyc) || (pose === 'rock' && IMG[who + '_rock2']) || IMG[who + '_' + pose] || IMG[who + '_' + (BACK.has(pose) ? pose.slice(1) : pose === 'rock' ? 'carry' : 'stand')];
    const back = BACK.has(pose), ff = ['laptop', 'laptoptired', 'laptopstretch'].includes(pose) ? -1 : ['chair', 'chairstretch', 'sitdown', 'bedsitdown', 'bedsit', 'liedown', 'fold'].includes(pose) || (pose === 'bwork' && (E.chairOn || E.leaveT < .7)) ? 1 : pose === 'lie' || pose === 'rest' ? -1 : fx, br = pose === 'sitphone' || pose === 'lie' ? Math.sin(now * 1.5) * 1.2 : 0;
    if (held && back) drawItem(held, ex + fx * 30, ey - 118 + bob, .55);
    sprite(im, ex + work, ey + br + (pose === 'chair' || pose === 'chairstretch' ? HIP - 52 : 0), ff, SC, { bob, sq: E.squash || 0, rot: sway + j + (pose === 'rock' ? rock : 0), c: who === 'p0' ? '#e8d8c4' : '#454648' });
    if (held && !back) drawItem(held, ex + fx * 46, ey - 96 + bob, .6);
    if (pose === 'rest') { cx.fillStyle = '#ffffffd8'; cx.font = '900 22px sans-serif'; cx.textAlign = 'center'; const z = (now * .7) % 1; cx.globalAlpha = 1 - z; cx.fillText('z', ex + 50 + z * 14, ey - 70 - z * 26); cx.globalAlpha = 1; }
    if (E.jolt > 0 || (who === 'p0' && P.stun > 0 && !P.slump)) for (let i = 0; i < 3; i++) { const a = now * 6 + i * 2.1; cx.fillStyle = '#ffd23f'; cx.font = '900 22px sans-serif'; cx.textAlign = 'center'; cx.fillText('★', ex + Math.cos(a) * 34, ey - 178 + Math.sin(a) * 10); }
    if (pose === 'sitphone' || pose === 'lie' || pose === 'wave' || pose === 'bedsit') { const gp = pose === 'sitphone' ? [ex + fx * 28, ey - 85] : pose === 'lie' ? [ex - 25, ey - 55] : pose === 'bedsit' ? [ex - 30, ey - 110] : [ex + fx * 38, ey - 140]; const gr = cx.createRadialGradient(gp[0], gp[1], 2, gp[0], gp[1], 40); gr.addColorStop(0, `rgba(190,225,255,${.5 + Math.sin(now * 3) * .1})`); gr.addColorStop(1, 'rgba(190,225,255,0)'); cx.fillStyle = gr; cx.beginPath(); cx.arc(gp[0], gp[1], 40, 0, 7); cx.fill(); }
    if (who === 'p1' && g.ze.carry && g.ze.st === 'job' && !HAS.has(pose) && !seatMid(E)) drawItem({ k: g.ze.carry, n: g.ze.n }, E.x + fx * 30, E.y - 110 + bob, .55);
    if (who === 'p1' && g.ze.st === 'steal') drawItem({ k: 'bowl1', hot: 1 }, E.x + fx * 30, E.y - 110 + bob, .55);
  }
  function ring(x, y, pct, text, hot) {
    cx.save(); cx.translate(x, y); if (hot) cx.rotate(Math.sin(performance.now() / 50) * .08);
    cx.font = '700 26px "Noto Sans TC",sans-serif'; const w = Math.max(70, cx.measureText(text).width + 64);
    cx.fillStyle = '#fffffff2'; rr(-w / 2, -26, w, 52, 26); cx.fill(); cx.strokeStyle = 'rgba(0,0,0,.12)'; cx.lineWidth = 2; cx.stroke();
    cx.beginPath(); cx.arc(-w / 2 + 26, 0, 17, 0, 7); cx.fillStyle = '#e3e6ea'; cx.fill();
    cx.beginPath(); cx.moveTo(-w / 2 + 26, 0); cx.arc(-w / 2 + 26, 0, 17, -Math.PI / 2, -Math.PI / 2 + Math.PI * 2 * Math.max(0, pct)); cx.fillStyle = pct < .3 ? '#d33a2a' : pct < .6 ? '#e0a02a' : '#5aa56a'; cx.fill();
    cx.fillStyle = '#24292e'; cx.textAlign = 'left'; cx.textBaseline = 'middle'; cx.fillText(text, -w / 2 + 52, 1); cx.restore();
  }
  function rr(x, y, w, h, r) { cx.beginPath(); cx.roundRect ? cx.roundRect(x, y, w, h, r) : cx.rect(x, y, w, h); }
  function draw() {
    const dpr = view.dpr, now = performance.now() / 1000; cx.setTransform(1, 0, 0, 1, 0, 0); cx.fillStyle = '#2b2622'; cx.fillRect(0, 0, cv.width, cv.height);
    const sx = (Math.random() - .5) * shake, sy = (Math.random() - .5) * shake; cx.setTransform(view.s * dpr, 0, 0, view.s * dpr, (view.ox + sx) * dpr, (view.oy + sy) * dpr);
    if (IMG.room) cx.drawImage(IMG.room, 0, 0, WW, WH); else { cx.fillStyle = '#d9b98a'; cx.fillRect(0, 0, WW, WH); }
    if (!g) return;
    for (const d of decals) { cx.fillStyle = d.c; cx.globalAlpha = Math.min(1, d.t / 3) * .85; cx.beginPath(); d.fp ? cx.ellipse(d.x, d.y, 9, 5, 0, 0, 7) : cx.ellipse(d.x, d.y, 46, 16, 0, 0, 7); cx.fill(); cx.globalAlpha = 1; }
    for (const u of puds) { cx.fillStyle = u.c; cx.globalAlpha = .9; cx.beginPath(); cx.ellipse(u.x, u.y, 54 * u.r, 18 * u.r, 0, 0, 7); cx.ellipse(u.x + 30 * u.r, u.y + 8, 22 * u.r, 8 * u.r, 0, 0, 7); cx.fill(); cx.globalAlpha = .5; cx.fillStyle = '#fff'; cx.beginPath(); cx.ellipse(u.x - 16, u.y - 5, 14, 4, 0, 0, 7); cx.fill(); cx.globalAlpha = 1; }
    // 站點上的東西：碗、奶瓶數、水槽的髒碗
    if (g.sink > 0 && IMG.it_dishes) { const k = Math.min(1.6, .55 + g.sink * .14), w = 125 * k * .55, h = 116 * k * .55; cx.drawImage(IMG.it_dishes, 285 - w / 2, 232 - h, w, h); }
    if (g.sink >= 4) { cx.font = '700 22px sans-serif'; cx.fillStyle = '#d33a2a'; cx.textAlign = 'center'; cx.fillText('髒碗 ' + g.sink, 285, 160); }
    if (IMG.it_diapers) cx.drawImage(IMG.it_diapers, 1022, 712, 76, 64); else { cx.fillStyle = '#f4f1ea'; cx.fillRect(1030, 730, 60, 40); cx.strokeStyle = '#a99'; cx.strokeRect(1030, 730, 60, 40); }
    if (IMG.it_slipper) { cx.drawImage(IMG.it_slipper, 538, 772, 44, 30); cx.drawImage(IMG.it_slipper, 562, 780, 44, 30); }
    // 滑鼠指到的東西
    const hov = desk && !aim ? hitAt(mouse.x, mouse.y) : null;
    if (hov && ST[hov]) { const t = ST[hov]; cx.strokeStyle = 'rgba(255,210,63,.95)'; cx.lineWidth = 5; cx.setLineDash([10, 8]); cx.lineDashOffset = -now * 30; cx.beginPath(); cx.ellipse(t.at[0], t.at[1] + 10, 58, 26, 0, 0, 7); cx.stroke(); cx.setLineDash([]); }
    // 生活細節：蒸氣、水、螢幕光、門縫的光
    const w = cur && cur.work, zj = g.ze.st === 'job' ? g.ze.job : null, zat = s => Math.hypot(Z.x - SPOT[s][0], Z.y - SPOT[s][1]) < 30;
    steam(400, 160, w === 'kettle' ? 1 : .25, now); steam(478, 150, w === 'cooker' || (zj === 'zhou' && zat('cooker')) ? 1 : .35, now + 1.7);
    if (w === 'sink' || w === 'kettle' || (zj === 'dishes' && zat('sink')) || (zj === 'milk' && zat('sink'))) { const fx0 = w === 'kettle' ? 395 : 286; cx.strokeStyle = 'rgba(200,230,255,.85)'; cx.lineWidth = 4 + Math.sin(now * 30); cx.beginPath(); cx.moveTo(fx0, w === 'kettle' ? 175 : 168); cx.lineTo(fx0 + Math.sin(now * 20) * 1.5, w === 'kettle' ? 200 : 214); cx.stroke(); if (Math.random() < .5) bubbles.push({ x: fx0 + (Math.random() - .5) * 40, y: 212, t: 0, r: 3 + Math.random() * 5 }); }
    for (let i = bubbles.length - 1; i >= 0; i--) { const u = bubbles[i]; u.t += .016; u.y -= .4; if (u.t > 1) { bubbles.splice(i, 1); continue; } cx.strokeStyle = `rgba(255,255,255,${.9 - u.t * .9})`; cx.lineWidth = 1.5; cx.beginPath(); cx.arc(u.x, u.y, u.r, 0, 7); cx.stroke(); }
    if (w === 'desk' || g.ze.st === 'meet') { const fl = .32 + Math.sin(now * 9) * .04 + (Math.random() < .1 ? .08 : 0), c0 = g.ze.st === 'meet' ? '150,200,255' : '255,240,205', gr = cx.createRadialGradient(1213, 222, 4, 1213, 222, 62); gr.addColorStop(0, `rgba(${c0},${fl})`); gr.addColorStop(1, `rgba(${c0},0)`); cx.fillStyle = gr; cx.beginPath(); cx.arc(1213, 222, 62, 0, 7); cx.fill(); }
    if (g.door[0] && g.door[0].st !== 'knock') { cx.fillStyle = 'rgba(255,240,200,.18)'; cx.beginPath(); cx.moveTo(610, 900); cx.lineTo(700, 900); cx.lineTo(760, 760); cx.lineTo(620, 760); cx.fill(); }
    // 依 y 排序畫人
    const list = [];
    for (const o of floor) list.push({ y: o.y, f: () => { shadow(o.x, o.y, 20); drawItem(o.it, o.x, o.y, .55); } });
    const inBath = cur && cur.id === 'bath' && cur.wait;
    if (!inBath) list.push({ y: P.chairOn && P.sitT >= SEQ.pull ? CH.y + CH.out * 40 - 1 : spotOf('p0', P)[1], f: () => person('p0', P, now) });
    if (Z.hide && IMG.p1_bedsit) list.push({ y: 745, f: () => { const s = SC; cx.save(); cx.translate(152, 742); cx.scale(-s, s); const im = IMG.p1_bedsit; cx.drawImage(im, -im.width / 2, -im.height); cx.restore(); const gr = cx.createRadialGradient(172, 652, 2, 172, 652, 30); gr.addColorStop(0, 'rgba(190,225,255,.5)'); gr.addColorStop(1, 'rgba(190,225,255,0)'); cx.fillStyle = gr; cx.beginPath(); cx.arc(172, 652, 30, 0, 7); cx.fill(); } });
    if (!Z.hide) list.push({ y: Z.chairOn && Z.sitT >= SEQ.pull ? CH.y + CH.out * 40 - 1 : spotOf('p1', Z)[1], f: () => person('p1', Z, now) });
    { const c = g.ch;
      const prop = (n, x, y, s = 1, dx = 0) => { const im = IMG[n]; if (!im) return; cx.drawImage(im, x - im.width * s / 2 + dx, y - im.height * s, im.width * s, im.height * s); };
      const tag = (x, y, t, col) => { cx.font = '700 15px "Noto Sans TC",sans-serif'; const w = cx.measureText(t).width + 18; cx.fillStyle = col || '#ffffffe8'; rr(x - w / 2, y - 26, w, 24, 12); cx.fill(); cx.fillStyle = '#3a3a3a'; cx.textAlign = 'center'; cx.fillText(t, x, y - 9); };
      list.push({ y: 380, f: () => { cx.fillStyle = 'rgba(0,0,0,.16)'; cx.beginPath(); cx.ellipse(648, 380, 22, 7, 0, 0, 7); cx.fill(); prop('pr_bin', 648, 382); if (c.trash >= 4) prop('it_trash', 672, 384, .75); if (c.trash >= 6) tag(648, 312, '滿了'); else if (g.truckOn() && c.trash >= 1) tag(648, 312, '垃圾車來了！', '#ffe3a8'); } });
      list.push({ y: 724, f: () => { cx.fillStyle = 'rgba(0,0,0,.16)'; cx.beginPath(); cx.ellipse(372, 724, 38, 9, 0, 0, 7); cx.fill(); const on = c.wash === 'washing', sh = on ? Math.sin(performance.now() / 25) * 1.2 : 0; prop(on || c.wash === 'washed' ? 'pr_washer_on' : 'pr_washer', 372, 726, 1, sh); if (on) tag(372, 618, '洗衣中 ' + Math.ceil(c.washT)); if (c.wash === 'washed') tag(372, 618, '洗好了', '#d6f2c8'); } });
      list.push({ y: 772, f: () => { cx.fillStyle = 'rgba(0,0,0,.14)'; cx.beginPath(); cx.ellipse(430, 772, 30, 8, 0, 0, 7); cx.fill(); prop(c.wash === 'dirty' ? 'pr_basket_full' : 'pr_basket', 430, 774); } });
      list.push({ y: 400, f: () => { const hang = c.wash === 'hanging' || c.wash === 'dry'; prop(hang ? 'pr_rack_full' : 'pr_rack', 1050, 402); if (c.wash === 'hanging') { tag(1050, 250, '晾乾中 ' + Math.ceil(c.washT)); if (Math.random() < .3) decals.push({ x: 1005 + Math.random() * 70, y: 396, c: 'rgba(120,160,200,.35)', t: 1.2, fp: 1 }); } if (c.wash === 'dry') tag(1050, 250, '乾了', '#d6f2c8'); } });
      [[0, 'plantA'], [1, 'plantB']].forEach(([i, id]) => { if (c.plants[i] >= .5) { const a = ST[id].at; list.push({ y: 9000, f: () => { const b = (performance.now() / 400) % 1; cx.fillStyle = '#ffffffe8'; rr(a[0] - 22, a[1] - 74 - b * 3, 44, 30, 14); cx.fill(); cx.fillStyle = '#5aa0e0'; cx.beginPath(); cx.moveTo(a[0], a[1] - 70 - b * 3); cx.quadraticCurveTo(a[0] + 9, a[1] - 56 - b * 3, a[0], a[1] - 50 - b * 3); cx.quadraticCurveTo(a[0] - 9, a[1] - 56 - b * 3, a[0], a[1] - 70 - b * 3); cx.fill(); } }); } });
      if (c.tray) list.push({ y: BABY[1] + .6, f: () => { cx.fillStyle = 'rgba(205,180,120,.7)'; for (let i = 0; i < 5; i++) { cx.beginPath(); cx.ellipse(430 + i * 13, 444 + (i % 2) * 6, 6, 3, i, 0, 7); cx.fill(); } } });
      if (c.wash === 'done') list.push({ y: 690, f: drawFolded });
      list.push({ y: 0, f: drawCrumbs }); for (const t of toys) list.push({ y: t.y, f: () => drawToy(t) });
    }
    list.push({ y: CH.y + CH.out * 40 - 80, f: chairBase }, { y: CH.y + CH.out * 40, f: chairFront }, { y: 860, f: drawDoor }, { y: 699, f: drawBathDoor }, { y: 330, f: drawFridge }, { y: 200, f: drawLid });
    const b = g.baby, bi = g.flags.sleep ? 'baby_sleep' : b.cry ? 'baby_cry' : b.need ? 'baby_ok' : g.t % 30 > 22 ? 'baby_sleep' : 'baby_ok';
    const pp = poseOf('p0', P), zp = poseOf('p1', Z), rocked0 = ['rock', 'feed', 'give', 'cryingbaby'].includes(pp) || ['rock', 'take'].includes(zp);
    const rocked = rocked0; list.push({ y: BABY[1] + .5, f: () => { const t = IMG.tray; if (t) cx.drawImage(t, 392, 424); } }); if (!rocked) list.push({ y: BABY[1], f: () => { const im = IMG[g.flags.eatT > 0 ? 'baby_eat' : bi]; if (im) { const s = SC, w = im.width * s, h = im.height * s, wob = b.cry ? Math.sin(now * 20) * 3 : 0; cx.drawImage(im, BABY[0] - w / 2 + wob, BABY[1] - 18 - h + (b.need || g.flags.sleep ? 0 : Math.abs(Math.sin(now * 4)) * -3), w, h); if (bi === 'baby_sleep') { cx.fillStyle = '#ffffffd0'; cx.font = '900 24px sans-serif'; cx.textAlign = 'center'; const z = (now * .6) % 1; cx.globalAlpha = 1 - z; cx.fillText('z', BABY[0] + 26 + z * 16, BABY[1] - 105 - z * 26); cx.globalAlpha = 1; } } else { cx.fillStyle = b.cry ? '#f5b0a0' : '#f6cdae'; cx.beginPath(); cx.arc(BABY[0], BABY[1] - 60, 26, 0, 7); cx.fill(); } } });
    const d0 = g.door[0];
    if (d0 && d0.st !== 'knock') list.push({ y: DOORP[1], f: () => { const im = IMG[d0.who], j = doorJolt > 0 ? Math.sin(doorJolt * 40) * .1 : 0; shadow(DOORP[0], DOORP[1]); sprite(im, DOORP[0], DOORP[1], 1, SC, { rot: j, bob: Math.sin(now * 3) * 2, c: '#7a9a8a' }); } });
    if (g.roach && g.roach.st === 'run') list.push({ y: g.roach.y - 30, f: () => { const r = g.roach; drawRoach(r.x, r.y, r.h || 0, r.legs || 0); } });
    list.sort((a, b) => a.y - b.y).forEach(o => { try { cx.save(); o.f(); } catch (e) { if (!window.__drawErr) { window.__drawErr = 1; console.error(e); } } finally { cx.restore(); } });
    // 提示指的地方
    if (g.hintAt && !aim) { const at = g.hintAt === 'self' ? [P.x, P.y - 70] : g.hintAt === 'roach' && g.roach ? [g.roach.x, g.roach.y] : g.hintAt === 'door' ? [DOORP[0], DOORP[1] - 60] : g.hintAt === 'baby' ? [BABY[0], BABY[1] - 60] : ST[g.hintAt] ? ST[g.hintAt].at : null; if (at) { const k = (now * 1.6) % 1; cx.strokeStyle = `rgba(255,150,40,${1 - k})`; cx.lineWidth = 6; cx.beginPath(); cx.ellipse(at[0], at[1] + 10, 40 + k * 40, 18 + k * 18, 0, 0, 7); cx.stroke(); cx.fillStyle = '#ff9628'; cx.beginPath(); const by = at[1] - 70 - Math.abs(Math.sin(now * 5)) * 12; cx.moveTo(at[0], by + 22); cx.lineTo(at[0] - 13, by); cx.lineTo(at[0] + 13, by); cx.fill(); } }
    { const mi = g.meetIn(); if (mi > 0 && !qte) { cx.font = '700 17px "Noto Sans TC",sans-serif'; const t = '阿哲 ' + Math.ceil(mi) + ' 秒後要開會', w = cx.measureText(t).width + 22; cx.fillStyle = mi < 5 ? '#ffd8c8f0' : '#ffffffe8'; rr(1215 - w / 2, 150, w, 30, 15); cx.fill(); cx.fillStyle = '#5a3a2a'; cx.textAlign = 'center'; cx.fillText(t, 1215, 171); } }
    drawQte();
    // 飛行物
    for (const s of shots) { shadow(s.x, s.y, 16); cx.save(); cx.translate(s.x, s.y - s.z); cx.rotate(s.rot); drawItem(s.it, 0, 20, .6); cx.restore(); }
    for (const p of parts) { cx.globalAlpha = 1 - p.t / .7; cx.fillStyle = p.c; cx.beginPath(); cx.arc(p.x, p.y, 7, 0, 7); cx.fill(); } cx.globalAlpha = 1;
    // 頭上的需求圈
    if (b.need) ring(BABY[0] - 128, BABY[1] - 52, b.pat / b.mp, NEED[b.need], b.cry);
    if (g.boss.q) ring(1215, 150, g.boss.t / (g.boss.mt || 14), '點名！', g.boss.t < 5);
    if (d0) ring(DOORP[0] + 150, DOORP[1] - 120, d0.pat / d0.mp, g.ze.st === 'job' && g.ze.job === 'door' ? '阿哲去開' : d0.st === 'knock' ? '叩叩' : d0.st === 'sign' ? '簽名' : d0.st === 'cash' ? '付錢' : NAME[d0.who], d0.pat < d0.mp * .3);
    if (g.door.length > 1) { cx.font = '700 22px sans-serif'; cx.lineWidth = 5; cx.strokeStyle = '#24292e'; cx.fillStyle = '#fff'; cx.textAlign = 'center'; cx.strokeText('門外還有 ' + (g.door.length - 1) + ' 人', DOORP[0] + 150, DOORP[1] - 162); cx.fillText('門外還有 ' + (g.door.length - 1) + ' 人', DOORP[0] + 150, DOORP[1] - 162); }
    
    const zr = Z.chairOn ? [CH.x + 150, CH.y - 120] : Math.hypot(Z.x - BABY[0], Z.y - BABY[1]) < 220 ? [Z.x + 150, Z.y - 120] : Z.y < 420 && Math.abs(Z.x - 800) < 380 ? [Z.x + (Z.x > 800 ? 170 : -170), Z.y - 110] : [Z.x, Z.y - 200];
    if (g.ze.st === 'job' && g.ze.job !== 'door') ring(zr[0], zr[1], Math.max(0, g.ze.t / (g.ze.jt || 7)), '阿哲' + (g.ze.job === 'chore' ? g.ze.label : { milk: '泡奶', zhou: '餵粥', rock: '哄', diaper: '換尿布', door: '應門', dishes: '洗碗' }[g.ze.job] || '在做'), 0);
    if (g.ze.st === 'meet') ring(zr[0], zr[1], Math.max(0, g.ze.meetT / 14), '阿哲開會中', 0);
    else if (g.ze.cd > 0 && g.ze.st === 'idle') { cx.font = '700 20px sans-serif'; cx.textAlign = 'center'; cx.lineWidth = 5; cx.strokeStyle = '#fff'; cx.fillStyle = '#7a6a5a'; const t = '叫不動 ' + Math.ceil(g.ze.cd); cx.strokeText(t, Z.x, Z.y - 175); cx.fillText(t, Z.x, Z.y - 175); }
    if (Z.hide) { cx.font = '700 20px "Noto Sans TC",sans-serif'; cx.textAlign = 'center'; const t = '阿哲在廁所'; cx.fillStyle = '#24292ee6'; rr(228 - 62, 430, 124, 32, 16); cx.fill(); cx.fillStyle = '#fff'; cx.fillText(t, 228, 453); }
    // 排隊的號碼
    const qs = (cur ? [cur] : []).concat(QU); qs.forEach((q, i) => { const p = q.id === null ? [q.x, q.y] : q.id === 'ze' ? [Z.x, Z.y - 150] : q.id === 'roach' && g.roach ? [g.roach.x, g.roach.y - 30] : /^floor/.test(q.id) && q.it ? [q.it.x, q.it.y - 40] : ST[q.id] ? [ST[q.id].at[0] + 34, ST[q.id].at[1] - 30] : null; if (!p) return; cx.fillStyle = i ? '#24292ee6' : '#c8702a'; cx.beginPath(); cx.arc(p[0], p[1], 17, 0, 7); cx.fill(); cx.fillStyle = '#fff'; cx.font = '900 20px sans-serif'; cx.textAlign = 'center'; cx.textBaseline = 'middle'; cx.fillText(q.id === null ? '•' : i + 1, p[0], p[1] + 1); cx.textBaseline = 'alphabetic'; });
    // 做事的進度
    if (cur && cur.work) { const p = cur.work === 'desk' ? 1 - workT / workN : 1 - workT / workN; cx.fillStyle = '#00000088'; rr(P.x - 52, P.y - 212, 104, 18, 9); cx.fill(); cx.fillStyle = cur.work === 'desk' ? '#f6b77d' : '#7cc58a'; rr(P.x - 50, P.y - 210, 100 * Math.min(1, p), 14, 7); cx.fill(); }
    if (aim) { cx.strokeStyle = 'rgba(200,60,40,.8)'; cx.lineWidth = 4; cx.setLineDash([12, 10]); cx.beginPath(); cx.moveTo(P.x, P.y - 90); cx.lineTo(mouse.x, mouse.y); cx.stroke(); cx.setLineDash([]); }
    // 跳分數
    for (const p of pops) { const k = p.t / 1.2; cx.globalAlpha = 1 - k * k; cx.font = `900 ${p.bad ? 30 : 36}px "Noto Sans TC",sans-serif`; cx.textAlign = 'center'; cx.lineWidth = 7; cx.strokeStyle = '#fff'; cx.fillStyle = p.bad ? '#c0392b' : '#e07a1f'; const y = p.y - k * 70; cx.strokeText(p.text, p.x, y); cx.fillText(p.text, p.x, y); } cx.globalAlpha = 1;
    if (hov && desk) { const lab = hov === 'self' ? (g.held ? '放下' : '小雅') : hov === 'ze' ? (g.ze.st === 'steal' ? '阻止阿哲' : '叫阿哲幫忙') : hov === 'roach' ? '踩死牠！' : /^floor/.test(hov) ? '撿起來' : hov === 'door' ? (g.door[0] ? NAME[g.door[0].who] : '門口') : /^pud/.test(hov) ? '擦乾' : /^toy/.test(hov) ? '撿玩具' : /^crumb/.test(hov) ? '掃地' : (ST[hov] || {}).n || ''; cx.font = '700 20px "Noto Sans TC",sans-serif'; cx.textAlign = 'left'; const w = cx.measureText(lab).width + 20; cx.fillStyle = '#24292ee6'; rr(mouse.x + 16, mouse.y + 12, w, 30, 15); cx.fill(); cx.fillStyle = '#fff'; cx.fillText(lab, mouse.x + 26, mouse.y + 34); }
    if (flash > 0) { cx.fillStyle = `rgba(255,236,180,${flash})`; cx.fillRect(0, 0, WW, WH); }
    if (g.phase === 2) { const k = Math.min(1, (g.t - (DUR - 10)) / 6); cx.fillStyle = `rgba(18,22,40,${k * .42})`; cx.fillRect(0, 0, WW, WH); }
  }

  // ---- HUD
  let lastHint = '';
  function hud(dt) {
    const left = Math.max(0, DUR - g.t); $('clk').textContent = Math.floor(left / 60) + ':' + String(Math.floor(left % 60)).padStart(2, '0'); $('tm').style.width = (g.t / DUR * 100) + '%'; $('clk').classList.toggle('hot', left < 20);
    $('score').textContent = g.score; $('combo').textContent = g.combo > 1 ? 'x' + g.combo : ''; $('combo').style.setProperty('--c', g.comboT / 12); $('wk').style.width = (g.rep.n >= g.rep.need ? 100 : g.rep.p) + '%'; $('repn').textContent = g.repPct() + '%'; $('sme').style.width = g.sta.me + '%'; $('smo').style.width = g.mood + '%'; $('smo').classList.toggle('low', g.mood < 30); $('sze').style.width = g.sta.ze + '%'; $('sme').classList.toggle('low', g.sta.me < 30); $('sze').classList.toggle('low', g.sta.ze < 25); $('jar').textContent = g.jar ? '髒話罐 $' + g.jar : '';
    const h = g.over ? '' : g.hint(); if (h !== lastHint) { $('hint').textContent = h; lastHint = h; }
    for (const s of subs) s.t -= dt; for (let i = subs.length - 1; i >= 0; i--) if (subs[i].t <= 0) { subs[i].e.remove(); subs.splice(i, 1); }
    if (toastT > 0 && (toastT -= dt) <= 0) $('toast').className = '';
    const r = g.roach; $('bug').hidden = !(r && r.st === 'lens'); $('bugt').hidden = $('bug').hidden;
    if (slapT > 0) { slapT -= dt; $('slap').hidden = false; } else $('slap').hidden = true; if (splatT > 0) splatT -= dt; $('splat').style.opacity = Math.max(0, Math.min(1, splatT * 2));
    document.querySelector('.keys').style.visibility = $('talk').hidden ? '' : 'hidden'; $('bCall').classList.toggle('off', g.ze.cd > 0 || g.ze.st === 'job' || g.ze.st === 'meet'); if (!$('talk').hidden && !g.talk && !g.boss.q) $('talk').hidden = true;
  }
  function togglePause() { if (!run || (g && g.over)) return; paused = !paused; $('pause').hidden = !paused; }
  function start() {
    g = Game((Math.random() * 1e9) | 0); g.hook = (() => { const lists = () => [['pud', puds], ['crumb', crumbs], ['toy', toys]], taken = o => (cur && cur.it === o) || QU.some(q => q.it === o);
      return { mine(...ids) { return [cur, ...QU].some(q => q && ids.includes(q.id)); }, pick() { let best = null, bd = 1e9; for (const [k, L] of lists()) for (const o of L) { if (taken(o)) continue; const d = Math.hypot(o.x - Z.x, o.y - Z.y); if (d < bd) { bd = d; const px = o.x + (k === 'pud' ? 60 : 34), py = o.y + 6; best = { k, o, pos: walk(px, py) ? [px, py] : [o.x, o.y + 6] }; } } return best; },
        has(o) { return lists().some(([k, L]) => L.indexOf(o) >= 0); },
        take(o) { for (const [k, L] of lists()) { const i = L.indexOf(o); if (i >= 0) { L.splice(i, 1); if (k === 'pud') g.spill = puds.length; return k; } } return null; } }; })(); ended = false; paused = false; Object.assign(P, { x: 800, y: 560, face: 1, stun: 0 }); Object.assign(Z, { x: 905, y: 330 }); shots.length = floor.length = pops.length = parts.length = decals.length = puds.length = crumbs.length = toys.length = 0; qte = null; qteT = 0; crumbT = 14; toyT = 26; P.slump = 0; idleT = 0; $('outro').hidden = true; $('outro').className = ''; QU.length = 0; cur = null; aim = 0;
    subs.forEach(s => s.e.remove()); subs = []; queue = []; talkQ = []; speakT = 0; $('title').hidden = true; $('end').hidden = true; $('hud').hidden = false; $('talk').hidden = true; run = true; VOX.stopAll(); SFX.init(); startMusic(); ['p0', 'p1', 'boss', 'next', 'down', 'gas', 'mail'].forEach(VOX.load);
    window.__g = { g, P, Z, floor, shots, ST, QU, cur: () => cur, toss, walk, hitAt, puds, spill, qte: () => qte, crumbs, toys, CH };
  }
  // ---- 排行榜：大家共用，每一局都能上榜（同一人可以佔好幾名）
  const LB = { db: null, user: null };
  // Google 試算表排行榜（HTML 檔、GitHub Pages、Claude 連結共用）。網址空白時只用 Claude 的共用資料。
  const GS_URL = 'https://script.google.com/macros/s/AKfycbw-kMWAXKcDxgMYg-nu2hLlTPP8_CLjakTTXw1zGr90H-8mSiKboo9RY_D6NZ57JB6h/exec';
  const myId = () => { try { let i = localStorage.getItem('jp_id'); if (!i) { i = 'p' + Math.random().toString(36).slice(2, 12) + Date.now().toString(36); localStorage.setItem('jp_id', i); } return i; } catch (e) { return 'anon'; } };
  async function gsTop() { if (!GS_URL) return null; const r = await withTimeout(fetch(GS_URL, { method: 'GET' }), 12000); const j = await r.json(); if (!j || !j.ok) throw new Error('gs'); LB.total = j.total; return j.rows; }
  async function gsSend(nm, sc, rep, fail) { const r = await withTimeout(fetch(GS_URL, { method: 'POST', headers: { 'Content-Type': 'text/plain;charset=utf-8' }, body: JSON.stringify({ name: nm, score: sc, rep: rep || 0, fail: !!fail, id: myId() }) }), 15000); const j = await r.json(); if (!j || !j.ok) throw new Error('gs'); return { rows: j.rows, mine: j.mine, rank: j.rank, total: j.total }; }
  (async () => { try { if (!window.claude || !window.claude.use) return; LB.db = await window.claude.use('db'); if (LB.db) LB.user = await window.claude.use('user'); } catch (e) { } })();
  const withTimeout = (p, ms = 10000) => Promise.race([p, new Promise((_, r) => setTimeout(() => r(new Error('timeout')), ms))]);
  const localLB = () => { try { return JSON.parse(localStorage.getItem('jp_lb') || '[]'); } catch (e) { return []; } };
  const LBN = 50; // 排行榜顯示幾名
  const saveLocal = (name, score, fail, rep) => { try { const l = localLB(); l.push({ name, score, rep: rep || 0, fail: !!fail, at: Date.now() }); l.sort((a, b) => b.score - a.score); localStorage.setItem('jp_lb', JSON.stringify(l.slice(0, LBN))); } catch (e) { } };
  async function lbTop() { LB.total = null; if (GS_URL) { try { return await gsTop(); } catch (e) { } } return dbTop(); }
  // Claude 共用資料：每人一份文件、存這人前 20 局；取前 200 份攤開排序，算名次，列前 LBN 名
  async function dbAll() { if (!LB.db) return null; const q = await withTimeout(LB.db.collection('scores').orderBy('score', 'desc').limit(200).get()); return q.docs.flatMap(d => { const v = d.data(); return (Array.isArray(v.runs) && v.runs.length ? v.runs : [v]).map(r => ({ id: d.id, k: d.id + ':' + (r.at || 0), name: r.name, score: r.score, rep: r.rep, fail: r.fail })); }).sort((a, b) => b.score - a.score); }
  async function dbTop() { const all = await dbAll(); if (!all) return null; LB.total = all.length; return all.slice(0, LBN); }
  function lbRender(el, rows, myId, note, mine) {
    el.textContent = ''; const h = document.createElement('div'); h.className = 'lbnote'; h.textContent = note || ''; if (note) el.appendChild(h);
    if (!rows || !rows.length) { const p = document.createElement('div'); p.className = 'lbnote'; p.textContent = '還沒有人上榜。'; el.appendChild(p); return; }
    let hit = null; rows.forEach((r, i) => { const d = document.createElement('div'); const me = mine != null ? r.k === mine : myId && r.id === myId; d.className = 'lbrow' + (me ? ' me' : ''); if (me && !hit) hit = d; const a = document.createElement('span'); a.textContent = (i + 1) + '. ' + (r.name || '無名氏'); const b = document.createElement('b'); b.textContent = r.score + ' 分' + (r.rep != null ? `　報告 ${r.rep}%` : '') + (r.fail ? '（失敗）' : ''); d.append(a, b); el.appendChild(d); });
    if (hit) requestAnimationFrame(() => { el.scrollTop = Math.max(0, hit.offsetTop - (el.clientHeight - hit.offsetHeight) / 2); });
  }
  const lbHead = () => '排行榜（前 ' + LBN + ' 名' + (LB.total ? '，共 ' + LB.total + ' 局' : '') + '）';
  function lbRankMsg(at, rank, total, rows) { if (at >= 0) return '上榜了！這一局排第 ' + (at + 1) + ' 名' + (total ? '（共 ' + total + ' 局）' : '') + '。'; if (rank) return '這一局排第 ' + rank + ' 名' + (total ? '（共 ' + total + ' 局）' : '') + (rows && rows.length >= LBN ? '。擠進前 ' + LBN + ' 名要 ' + rows[rows.length - 1].score + ' 分以上。' : '。'); return '已送出，這一局沒有擠進前 ' + LBN + ' 名。'; }
  async function lbLoad(el) {
    try { const rows = await lbTop(); if (rows) { const me = rows.some(r => r.id === myId()) ? myId() : LB.user ? await LB.user.id().catch(() => null) : null; lbRender(el, rows, me, lbHead()); return; } } catch (e) { }
    lbRender(el, localLB(), null, '連不上共用排行榜，先顯示這台電腦的紀錄。');
  }
  function lbShow(sc, fail, rep) {
    setTimeout(() => {
      const box = $('lbbox'); if (!box) return; const name = $('lbname'), btn = $('lbsend'), msg = $('lbmsg'), list = $('lblist');
      try { name.value = localStorage.getItem('jp_name') || ''; } catch (e) { }
      btn.disabled = false; btn.textContent = '送出分數'; msg.textContent = ''; lbLoad(list);
      btn.onclick = async () => {
        const nm = (name.value || '').trim().slice(0, 12); if (!nm) { msg.textContent = '先輸入暱稱'; name.focus(); return; }
        try { localStorage.setItem('jp_name', nm); } catch (e) { }
        btn.disabled = true; btn.textContent = '送出中…';
        if (GS_URL) { try { const o = await gsSend(nm, sc, rep, fail), at = o.rows.findIndex(r => o.mine != null ? r.k === o.mine : r.id === myId() && r.score === sc); btn.textContent = '已送出'; LB.total = o.total; msg.textContent = lbRankMsg(at, o.rank, o.total, o.rows); lbRender(list, o.rows, myId(), lbHead(), o.mine != null ? o.mine : undefined); return; } catch (e) { } }
        try {
          if (!LB.db || !LB.user) throw new Error('nodb');
          const id = await withTimeout(LB.user.id()); const ref = LB.db.doc('scores/' + id); const old = await withTimeout(ref.get()); const prev = old.exists ? old.data() : null;
          const now = Date.now(), run1 = { name: nm, score: sc, rep: rep || 0, fail: !!fail, at: now };
          const runs = (prev ? (Array.isArray(prev.runs) && prev.runs.length ? prev.runs : [{ name: prev.name, score: prev.score, rep: prev.rep || 0, fail: !!prev.fail, at: prev.at || 0 }]) : []).concat([run1]).sort((a, b) => b.score - a.score).slice(0, 20);
          await withTimeout(ref.set({ ...runs[0], runs }));
          const all = await dbAll(), k = id + ':' + now, ri = all ? all.findIndex(r => r.k === k) : -1, rows = all ? all.slice(0, LBN) : null, at = rows ? rows.findIndex(r => r.k === k) : -1; LB.total = all ? all.length : null;
          msg.textContent = lbRankMsg(at, ri >= 0 ? ri + 1 : 0, LB.total, rows);
          btn.textContent = '已送出'; lbRender(list, rows, null, lbHead(), k);
        } catch (e) {
          saveLocal(nm, sc, fail, rep); btn.textContent = '送出分數'; btn.disabled = false;
          msg.textContent = '沒能連上排行榜（可能沒有網路）。這次的分數先記在這台電腦。'; lbRender(list, localLB(), null, '這台電腦的紀錄');
        }
      };
    }, 50);
  }
  $('lbopen') && ($('lbopen').onclick = () => { $('lbc').hidden = false; lbLoad($('lbclist')); });
  $('lbclose') && ($('lbclose').onclick = () => { $('lbc').hidden = true; });
  function outro() {
    ended = true; $('talk').hidden = true; SFX.ambient({}); stopMusic(); const o = $('outro'); o.hidden = false; o.className = 'phone';
    const bf = g.over && g.over.fail === 'baby'; $('olock').textContent = bf ? $('clk').textContent.replace(/^(\d+):(\d+)$/, (s, a, b) => (17 - +a) + ':' + b) : '23:58'; $('ofrom').textContent = bf ? '媽　現在' : '保母　現在'; $('omsg').textContent = bf ? '樓下說安安哭了一整個下午。我現在過去，安安先跟我回台中顧幾天。' : '不好意思，我明天可能也沒辦法過去。';
    setTimeout(() => { SFX.play('ui_msg', { g: .8 }); o.className = 'phone msg'; }, 900);
    setTimeout(() => { o.className = 'phone msg black'; }, 5200);
    setTimeout(() => { o.hidden = true; end(); }, 6800);
    window.__outro = 1;
  }
  function end() {
    ended = true; $('talk').hidden = true; const o = g.over, sc = o.score, ST3 = [1400, 3000, 5200], st = o.fail ? 0 : ST3.filter(v => sc >= v).length;
    const me = g.did.me, zz = g.did.ze, pm = Math.round(me / Math.max(1, me + zz) * 100);
    const S = g.st, cm = Math.round(S.care.me / Math.max(1, S.care.me + S.care.ze) * 100);
    const C = g.ch.got, chs = [['掃地', C.sweep], ['垃圾', C.trash], ['洗曬摺衣', C.laundry], ['澆花', C.plant], ['收玩具', C.toy], ['擦托盤', C.tray]].filter(x => x[1]).map(x => x[0] + (x[1] > 1 ? ' ×' + x[1] : '')).join('、') || '沒做';
    const [title, why] = o.fail === 'baby' ? ['安安被外婆接走了', '安安哭了太久，一直沒人顧到她'] : o.fail ? ['主管正在輸入中……', `一份報告都沒交出去（打到 ${g.repPct()}%）`] : g.thrown >= 8 ? ['全家世界大戰', `丟了 ${g.thrown} 次東西`] : S.bossMiss >= 2 ? ['主管正在輸入中', `漏接點名 ${S.bossMiss} 次`] : S.cryKnock || g.cryT > 50 ? ['樓下鄰居的噩夢', '哭聲傳到樓下了'] : cm >= 85 && S.remind <= 2 ? ['偽單親家庭', '安安幾乎都是小雅在顧'] : S.remind >= 6 && zz >= 4 ? ['全職家庭指揮官', `叫了阿哲 ${S.remind} 次`] : zz >= 4 && !g.hitZe && S.stepIn ? ['難得的默契', '阿哲自己跳下來幫忙'] : st >= 2 && g.work >= 50 ? ['模範雙薪家庭', '工作和小孩都顧到了'] : g.jar >= 100 ? ['髒話罐冠軍', '罐子快滿了'] : ['明天再努力', '保母明天也不來'];
    const row = (k, a, b) => `<div class="kv2"><span>${k}</span><b>${a}</b><b>${b}</b></div>`, sec = x => Math.round(x) + ' 秒';
    let best = 0; try { best = +localStorage.getItem('jp_best') || 0; if (sc > best) { best = sc; localStorage.setItem('jp_best', sc); } } catch { }
    $('endbox').innerHTML = `<div class="stars">${'★'.repeat(st)}<i>${'★'.repeat(3 - st)}</i></div><h2>${title}</h2><div class="big">${sc}<small> 分</small></div><p class="why">★ ${ST3[0]}　★★ ${ST3[1]}　★★★ ${ST3[2]}${st < 3 && !o.fail ? `　（下一顆星還差 ${ST3[st] - sc} 分）` : ''}</p>
      <p class="why">${why}</p>${o.fail ? `<p class="why" style="color:#c0503c;font-weight:700">任務失敗：${o.fail === 'baby' ? '安安的情緒歸零' : '一份報告都沒交'}</p>` : ''}${o.fail === 'baby' && IMG.gr_takebaby ? '<img class="endpic" src="art/gr_takebaby.webp" alt="">' : ''}<div class="kv"><span>報告</span><span>${g.repPct()}%（交出 ${g.rep.n} 份${g.rep.bonus ? `，加分 +${g.rep.bonus}` : ''}）</span></div><div class="kv"><span>家事加分</span><span>+${g.ch.pts}（${chs}）</span></div>${g.ch.ptsZe ? `<div class="kv"><span>其中阿哲自己做的</span><span>+${g.ch.ptsZe} 分（${S.auto || 0} 件家事）</span></div>` : ''}
      <div class="split"><div style="width:${Math.max(18, pm)}%">小雅 ${me} 件</div><div>阿哲 ${zz} 件</div></div><p class="why" style="margin-top:-4px">件數＝完成安安、門口的需求和家事</p>
      <div class="inv"><h4>看不見的家務<small>（本局遊戲紀錄）</small></h4><div class="kv2 hd"><span></span><b>小雅</b><b>阿哲</b></div>
      ${row('先發現安安或門口要人', S.notice.me + ' 次', S.notice.ze + ' 次')}${row('開口叫對方幫忙', S.remind + ' 次', '0 次')}${row('工作被打斷', S.intr.me + ' 次', S.intr.ze + ' 次')}${row('最長連續工作', sec(S.best.me), sec(S.best.ze))}${row('顧安安的時間', sec(S.care.me), sec(S.care.ze))}
      <p class="ze">阿哲：「${KG.ZE.sum}」</p></div>
      <div class="lb" id="lbbox"><h4>排行榜</h4><div class="lbin"><input id="lbname" maxlength="12" placeholder="暱稱"><button id="lbsend">送出分數</button></div><div id="lbmsg" class="lbnote"></div><div id="lblist"></div></div>
<div class="kv"><span>安安哭了</span><span>${Math.round(g.cryT)} 秒</span></div><div class="kv"><span>失誤</span><span>${g.fails} 次</span></div><div class="kv"><span>丟中阿哲</span><span>${g.hitZe} 次</span></div>${g.jar ? `<div class="kv"><span>髒話罐</span><span>$${g.jar}</span></div>` : ''}<div class="kv"><span>最高分</span><span>${best}</span></div>
      <button class="go" id="again">再來一晚</button>`;
    { const lb = $('lbbox'), eb = $('endbox'), rp = eb.querySelector('.kv'); if (lb && rp) eb.insertBefore(lb, rp); }
    lbShow(sc, o.fail, g.repPct()); $('end').hidden = false; $('end').scrollTop = 0; $('endbox').scrollTop = 0; $('again').onclick = start; SFX.ambient({}); setTimeout(() => { if (ended && !$('end').hidden) VOX.say('p1', KG.ZE.sum, {}); }, 900);
  }
  $('go').onclick = start; $('resume').onclick = togglePause; $('gear').onclick = togglePause; $('quit').onclick = () => { paused = false; run = false; g = null; $('pause').hidden = true; $('hud').hidden = true; $('title').hidden = false; SFX.ambient({}); stopMusic(); VOX.stopAll(); };
  const amb = () => { const o = {}; if (!g || g.phase === 2) return o; if (g.baby.cry) o.cry = { n: 'cry', g: .32, pan: -.4 }; if (g.drill > 0) o.drill = { n: 'drill', g: .2, pan: -.3 }; if (g.roach) o.fly = { n: 'fly', g: .3 }; const w = cur && cur.work; if (w === 'kettle') o.w = { n: 'water', g: .5, rate: 1.2 }; if (w === 'sink') o.w = { n: 'wash', g: .5 }; if (w === 'desk') o.t = { n: 'type', g: .5, pan: .5 }; if (g.truckOn()) o.maiden = { n: 'maiden', g: .5, pan: .6 }; return o; };
  let last = performance.now(), ambT = 0;
  function tick() { requestAnimationFrame(tick); const now = performance.now(), dt = Math.min(.05, (now - last) / 1000); last = now; try { if (g && run && !paused && !g.over) { frame(dt); if ((ambT -= dt) <= 0) { ambT = .2; SFX.ambient(amb()); } } if (!window.__nr) draw(); } catch (e) { if (!window.__tickErr) { window.__tickErr = 1; console.error(e); } } }
  window.__frame = frame; window.__draw = draw; window.__start = start;
  Promise.all(ARTS.map(load)).then(() => { $('go').disabled = false; $('go').textContent = '開始'; });
  requestAnimationFrame(tick);
})();
