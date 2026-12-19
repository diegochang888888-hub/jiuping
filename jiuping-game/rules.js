// 九坪的一天：俯視版規則。只管數字和事件，不碰畫面。node 和瀏覽器都能跑
(function (root) {
  const DUR = 240;
  const NAME = { zb: '阿哲的主管（訊息）', nanny: '保母（訊息）', next: '隔壁太太', down: '樓下阿嬤', gas: '瓦斯行', mail: '郵差', p1: '阿哲', p0: '小雅', boss: '主管' };
  const NEED = { milk: '奶', zhou: '粥', rock: '哄', diaper: '尿布' };
  const rng = s => () => (s = (s + 0x6D2B79F5) | 0, (Math.imul(s ^ s >>> 15, 1 | s) + (s ^ Math.imul(s ^ s >>> 7, 61 | s ^ s)) ^ s >>> 14) >>> 0) / 4294967296;
  const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
  // 台詞（多半已有配音）
  const ZE = {
    idle: ['我滑一下手機就好。', '我看一下群組在吵什麼。', '冰箱還有什麼可以吃嗎？', '我不行了，讓我坐五分鐘。'], phone: ['我滑一下手機就好。', '我看一下群組在吵什麼。', '這個影片好好笑，妳要不要看？'], lie: '我躺一下就好。', rest: '好，我休息一下下。', tiredL: '我不行了，讓我坐五分鐘。', fridge: '冰箱還有什麼可以吃嗎？', bump: '欸，小心啦！',
    yes: ['好啦好啦。', '我來我來。', '好，我去。'], no: ['我已經連做三件了欸。', '怎麼都是我啦！', '我才剛坐下欸，齁。'], swallow: '衝三……怎樣啦？', busy: '好啦，在動了在動了。',
    done: { diaper: '換好了，有夠臭。', rock: '睡了睡了，小聲一點。', dishes: '碗洗好了。', door: '樓下阿姨啦，來問安安的。' },
    hit: ['蛤？你又丟我喔！', '你最好想清楚喔。', '你先開始的喔！', '欸，這個不好玩。', '來啊來啊，怕你喔。'], back: ['還你啦！', '接好喔！'],
    item: { slipper: '拖鞋？你認真？', bottle: '奶瓶又要重新消毒了啦！', diaper: '幹……乾脆整籃丟過來啊！' },
    cry: '安安在哭欸，妳要不要去看一下？', steal: '那我先喝一點喔。', caught: '好啦好啦。',
    jar: ['欸！嘴巴！安安在聽欸！', '欸！又來了，罰五十！', '你再講，她第一句話就學這個喔！'],
    nag: ['我就說等一下了啊！', '妳一直叫我，我怎麼工作？'], giveIn: '好啦好啦好啦！我去就是了！', grudge: '妳剛剛才丟我欸，自己去。',
    flinch: ['妳又要幹嘛？', '欸欸欸，妳手上拿那什麼？', '我先說喔，我今天沒惹妳喔。'], auto: { laundry: ['衣服再不洗要發酵了，我來。', '洗衣機我來啦。'], wet: ['洗好了，我去晾。'], dry: ['衣服曬好了，我來收。'], trash: ['垃圾車來了，我去倒。', '垃圾車來了欸。'], plant: ['花都快渴死了，我來澆。'], tray: ['托盤我來擦。'], crumb: ['地上這個我來掃。'], toy: ['安安的積木，我來收。', '安安又把玩具丟下去了。'], pud: ['這攤我來擦。'], dishes: ['碗我來洗啦。', '碗堆成山了啦。'], slack: ['我先滑一下，等一下做。', '我滑一下手機就好。'], done: ['好了，換妳休息。', '搞定。我是不是很勤勞？', '好，我休息一下下。'] }, stepIn: '好啦，我來，妳先去開會。', stepIn2: '好啦，我來。妳去忙。',
    seeIdle: '妳在發呆喔？安安在等欸。', meet: '我要開會了，書桌借我一下喔。', meetNo: '我在開會啦！等一下！', meetCry: '妳可以讓她小聲一點嗎？我在跟客戶講話！',
    behind: '欸欸欸，妳不要從我後面走過去啦，我開鏡頭欸！', meetEnd: '好，開完了，書桌還妳。', hush: '……她睡了喔。', sum: '我今天明明也做了很多啊。',
    roach: '不要動不要動，我來！', roachHit: '打到了！啊你的臉還好嗎？', roachSorry: '就叫你不要動了嘛。', babyHit: '欸欸，安安在那邊啦！'
  };
  const ME = { start: '好，撐過今天晚上就好。', fed: '喝光光了，很會喝欸。', slept: '睡了睡了，小聲一點。', dishes: '碗洗好了。', callBaby: '安安在哭啦，你去看一下好不好，拜託。', callDiaper: '看三……看什麼看，幫我拿尿布啦。', callAny: '等一下換你喔。', roach: '你不要過來，不要過來！', swat: '打到了！超大隻，嚇死我。', low: '我現在也快爆炸了。', win: '好，今天到這裡。', bump: '你走路不看路喔！', thief: '阿哲，那是安安的粥啦！', slapped: '你是故意的吧！', bath: '我躲廁所講，等我一下。', hush: '噓。' };
  const ZB = { start: '阿哲，正式環境掛了。阿哲？阿哲？？？', behind: '阿哲，你後面那個是誰啊？', cry: '阿哲，你那邊好吵喔。' };
  const BOSS = {
    num: { q: '小雅，這個數字你怎麼看？', o: [['我覺得可以再保守一點。', '嗯，有道理喔。', 1], ['我看一下喔。', '好，啊等你喔。', .5], ['可以可以。', '哈哈，很幽默喔。下一位。', 0]] },
    wed: { q: '小雅，下禮拜三可以齁？', o: [['可以可以。', '好，那就這樣喔。', 1], ['我看一下喔。', '好，啊等你喔。', .5]] },
    bg: { q: '小雅，你那個背景是真的喔？', o: [['假的啦，模糊背景。', '難怪一直在飄。', .5], ['真的啊，後面在曬圍兜。', '喔，好真喔。', 1]] },
    cry: { q: '小雅，你那邊是不是有小孩在哭啊？', o: [['沒有啦，樓上的。', '喔，樓上也太慘。', .5], ['對啦，我家的。', '好啦，那我們講快一點。', 1]] },
    fly: { q: '欸小雅，剛剛飛過去的那個是什麼東西？', o: [['蛤？我沒看到欸。', '十二個人都看到了啦。', 0], ['家人在運動啦。', '運動喔，很激烈喔。', 1]] },
    back: { q: '小雅，你後面那個是誰啊？', o: [['我家的啦，當作沒看到。', '哈哈，很幽默喔。下一位。', 1], ['哪有人，你看錯了。', '我看到了啦，他在比耶。', .5]] },
    skip: '好，沒聲音喔，那我們先往下。'
  };
  // 門口：act = 接下來要做的事
  const DOOR = {
    mail: { hi: '掛號喔！啊你們兩個今天都沒上班喔？', wait: '靠，我車上還有四十幾件欸。', leave: '你們家的信，下次自己來郵局拿啦，幹。', hit: '蛤？這個也要寄喔？', sign: '來，這邊簽一下。', bye: '歹勢歹勢，我以後敲一下就好。',
      o: [['有啦，都在家上班。', '齁，在家上班最爽啦。', 'more'], ['好啦好啦，我簽。', null, 'sign']], more: [['爽個屁，你來顧看看。', '不要，我寧願騎車淋雨。', 'sign'], ['你要不要進來顧五分鐘？', '不要，我寧願騎車淋雨。', 'sign']] },
    gas: { hi: '瓦斯來囉！啊現金有沒有？沒有也沒關係啦。', wait: '小雅！瓦斯！付錢喔！', leave: '恁自己下來搬啦，哭枵。', hit: '欸欸欸，幹，我扛瓦斯欸！', bye: '免緊張啦。啊囡仔會爬了沒？',
      o: [['等我一下，我找錢包。', null, 'cash'], ['可以轉帳嗎？', '可以啊，我孫子教我的，我很潮欸。', 'xfer']], xfer: ['我轉好了，你看。', '靠北，你這個是按讚，錢咧？'] },
    down: { hi: '少年欸，食飽未？我湯煮太多了啦，這鍋拿去。', wait: '睡啥小，沒在睡的啦。', leave: '湯我拿回去囉，餓死你們啦。', hit: '夭壽喔！你是咧創啥小！', bye: '三八喔，有囡仔聲才好啦。湯趁熱喝。',
      o: [['謝啦。', null, 'pot'], ['免啦，不用那麼客氣。', '我一個人要喝三天，喝到會靠北。拿去！', 'pot']] },
    next: { hi: '歹勢餒，我們家在裝潢啦，有沒有吵到你們？', wait: '喔，今天喔，看師傅心情啦。', leave: '好，師傅，給他鑽下去！', hit: '欸，你丟我喔？',
      o: [['拜託，她才剛睡欸。', '哎唷，那我叫師傅先去吃飯，他很會吃。', 'quiet'], ['沒差啦，要弄到幾點？', '喔，今天喔，看師傅心情啦。', 'drill'], ['幹，牆都快通了欸，是在挖什麼？', '做收納啦。通了也好，借醬油不用按電鈴。', 'jar']] }
  };
  DOOR.downcry = { hi: '樓上的，囡仔哭到我那邊都聽到了啦！', wait: '我在這邊等喔，你們是不會顧喔？', leave: '好，我去叫管委會。', hit: '夭壽！還丟我！', bye: '好啦，囡仔就是會哭，你們也辛苦。',
    o: [['不好意思，我馬上哄。', '緊去啦，哭到我頭殼痛。', 'ok'], ['她在長牙啦。', '長牙喔？用冰的毛巾給她咬啦。', 'ok']] };
  // 時間：多久做完一個按住的動作
  const HOLD = { kettle: 1.1, cooker: .8, sink: .9, rock: 2.2, diaper: 1.8, sign: 1.4, type: 99, bin: .6, washer: .8, basket: .5, plantA: 1.2, plantB: 1.2 };

  function Game(seed = 1) {
    const R = rng(seed), pick = a => a[Math.floor(R() * a.length)];
    const g = {
      DUR, t: 0, over: null, fx: [], score: 0, combo: 0, comboT: 0, best: 0, done: 0, fails: 0, jar: 0, thrown: 0, hitZe: 0, cryT: 0, work: 0, did: { me: 0, ze: 0 },
      held: null, rack: 2, bowls: 2, sink: 1, zhou: 6, counter: [], // 檯面上放的東西：{item, spot}
      baby: { need: null, pat: 0, mp: 0, next: 7, cry: 0, prog: 0 }, boss: { q: null, t: 0, next: 52, asked: {} }, door: [], doorPlan: [], talk: null,
      ze: { st: 'idle', spot: 'bed', t: 6, talkT: 6, tired: 0, job: null, cd: 0, nextSteal: 70, autoT: 0, nag: 0, nagT: 0, meets: [64, 124, 186], meetT: 0, mi: {} }, roach: null, roachAt: 196, dirtT: 0, phase: 0,
      st: { notice: { me: 0, ze: 0 }, remind: 0, intr: { me: 0, ze: 0 }, streak: { me: 0, ze: 0 }, best: { me: 0, ze: 0 }, care: { me: 0, ze: 0 }, bossMiss: 0, stepIn: 0, cryKnock: 0 },
      drill: 0, lastThrow: -99, flags: {}, nid: 1,
      rep: { n: 0, p: 0, need: 5, sent: false }, sta: { me: 100, ze: 100 }, mood: 100,
      ch: { trash: 1, truck: [150, 174], wash: 'dirty', washT: 0, plants: [.2, .5], tray: 0, got: { sweep: 0, trash: 0, laundry: 0, plant: 0, toy: 0, tray: 0 }, pts: 0, ptsZe: 0 }
    };
    const say = (who, text, o = {}) => g.fx.push({ k: 'say', who, text, ...o });
    const sfx = (n, o = {}) => g.fx.push({ k: 'sfx', n, ...o });
    const pop = (text, at, bad) => g.fx.push({ k: 'pop', text, at, bad });
    const toast = (text, bad) => g.fx.push({ k: 'toast', text, bad });
    Object.assign(g, { say, sfx, pop, toast, R });
    g.doorPlan = ['mail', 'down', 'gas', 'next'].sort(() => R() - .5).map((w, i) => ({ who: w, at: 72 + i * 36 + R() * 8 }));
    const NEEDS = ['milk', 'zhou', 'rock', 'milk', 'diaper', 'zhou', 'rock', 'milk', 'zhou', 'diaper'];
    let ni = 0;

    // 分數：連續完成會加倍
    function win(base, at, by = 'me') {
      if (by === 'me') { g.combo = g.comboT > 0 ? Math.min(4, g.combo + 1) : 1; g.comboT = 12; }
      const pts = Math.round(base * (by === 'me' ? g.combo : 1)); g.score += pts; g.done++; g.did[by]++;
      pop('+' + pts + (by === 'me' && g.combo > 1 ? '  x' + g.combo : ''), at); sfx('ui_done', { g: .6 });
    }
    function fail(pen, at, why) { g.score = Math.max(0, g.score - pen); g.combo = 0; g.comboT = 0; g.fails++; pop('-' + pen + (why ? ' ' + why : ''), at, 1); toast('-' + pen + (why ? '　' + why : ''), 1); sfx('ui_bad', { g: .6 }); }
    g.win = win; g.fail = fail;
    // 看不見的家務：誰先發現、誰被打斷
    function notice(by) { const b = g.baby, d = g.door[0]; if (b.need && !b.noticed) { b.noticed = 1; g.st.notice[by]++; } else if (d && !d.noticed && by === 'ze') { d.noticed = 1; g.st.notice.ze++; } }
    function noticeDoor(by) { const d = g.door[0]; if (d && !d.noticed) { d.noticed = 1; g.st.notice[by]++; } }
    function interrupt() { if (g.flags.typing) g.st.intr.me++; }
    g.notice = notice;

    // ---- 安安
    function babyNeed(n) { const b = g.baby; b.need = n; b.noticed = 0; interrupt(); b.mp = (n === 'rock' ? 24 : n === 'zhou' ? 38 : 30) + (g.t < 60 ? 25 : 0); b.pat = b.mp; b.prog = 0; }
    function babyDone(by) {
      const b = g.baby, n = b.need; if (!n) return; if ((n === 'milk' || n === 'zhou') && ((b.cry && R() < .6) || (by === 'ze' && R() < .25))) g.fx.push({ k: 'spill' }); b.need = null; b.cry = 0; b.prog = 0; b.next = Math.max(2.5, 8 - g.t / 40) + R() * 4 + (g.t < 60 ? 6 : 0);
      win(n === 'rock' ? 80 : 100 + Math.round(b.pat / b.mp * 50), 'baby', by); g.mood = Math.min(100, g.mood + 6);
      if (n === 'milk' || n === 'zhou') { g.sink++; g.flags.eatT = 2.5; if (n === 'zhou') g.ch.tray = 1; g.ch.trash = Math.min(6, g.ch.trash + .5); }
      if (n === 'diaper') g.ch.trash = Math.min(6, g.ch.trash + 1);
    }
    g.babyDone = babyDone;

    // ---- 拿和放
    const mk = k => ({ k, id: g.nid++ });
    g.mk = mk;
    // 站點互動：回傳 'hold' 表示要按住，'talk' 表示開對話框
    g.use = (id) => {
      const h = g.held, b = g.baby;
      if (b.need && /rack|bowls|formula|kettle|cooker|diapers|baby/.test(id)) notice('me'); if (id === 'door' || id === 'wallet') noticeDoor('me');
      if (id === 'desk' && g.ze.st === 'meet') { if (g.boss.q) return no('阿哲在用書桌，去浴室接主管'); if (g.held) return no('先把手上的放下'); if (g.rep.n >= g.rep.need) return no('五份都交了，休息一下吧'); return 'bedtype'; }
      switch (id) {
        case 'rack': if (h) return no('手上有東西了'); if (g.rack <= 0) return no('奶瓶都髒了，去洗碗槽洗'); g.rack--; g.held = mk('bottle0'); sfx('ui_pop'); return true;
        case 'bowls': if (h) return no('手上有東西了'); if (g.bowls <= 0) return no('碗都髒了，去洗碗槽洗'); g.bowls--; g.held = mk('bowl0'); sfx('ui_pop'); return true;
        case 'formula': if (!h || h.k !== 'bottle0') return no(h ? '奶粉要裝奶瓶' : '先拿奶瓶'); h.k = 'bottle1'; sfx('ui_tick', { rate: .8 }); g.score += 5; pop('+5 兩匙', 'formula'); return true;
        case 'kettle': if (!h && g.sta.me < 90 && g.t - (g.flags.coffeeT || -99) > 40) return 'hold'; if (!h && g.sta.me < 90) return no('剛喝過咖啡了'); if (!h || h.k !== 'bottle1') return no(!h ? '先拿奶瓶' : h.k === 'bottle0' ? '先舀奶粉' : '這個不用倒熱水'); return 'hold';
        case 'cooker': if (g.ze.st === 'steal') return g.stopZe(); if (!h || h.k !== 'bowl0') return no(h ? '要用空碗裝' : '先拿碗'); if (g.zhou <= 0) return no('粥沒了'); return 'hold';
        case 'sink': if (h && /bottle|bowl/.test(h.k)) { g.held = null; g.sink++; sfx('ui_tick', { rate: .7 }); pop('丟進水槽', 'sink'); return true; } if (h) return no('先把手上的放下'); if (g.sink <= 0) return no('沒有要洗的'); return 'hold';
        case 'diapers': if (h) return no('手上有東西了'); g.held = mk('diaper'); sfx('ui_pop'); return true;
        case 'wallet': if (h) return no('手上有東西了'); g.held = mk('cash'); sfx('ui_pop'); return true;
        case 'shoes': if (h) return no('手上有東西了'); g.held = mk('slipper'); sfx('ui_pop'); return true;
        case 'baby': return babyUse();
        case 'desk': if (g.boss.q) return 'boss'; if (h) return no('先把手上的放下'); if (g.rep.n >= g.rep.need) return no('五份都交了，休息一下吧'); return 'hold';
        case 'bed': if (h && h.k === 'clothes') return 'hold'; if (h) return no('先把手上的放下'); return 'rest';
        case 'bin': return binUse(); case 'washer': return washerUse(); case 'basket': return basketUse(); case 'dry': return dryUse(); case 'plantA': case 'plantB': return plantUse(id);
        case 'door': if (h && h.k === 'trash') return g.trashOut(); return doorUse();
        case 'bath': if (g.boss.q) { say('p0', ME.bath); return 'boss'; } toast('主管點名時，可以躲進來接'); return false;
        case 'ze': if (g.ze.st === 'steal') return g.stopZe(); if (h) { const it = h; g.held = null; return g.give('ze', it); } g.callZe(); return true;
      }
      return false;
    };
    const no = t => { toast(t, 1); sfx('ui_bad', { g: .3 }); return false; };
    function babyUse() {
      const h = g.held, b = g.baby;
      { const z = g.ze; if (b.need && z.st === 'job' && /rock|milk|zhou|diaper/.test(z.job)) { if (z.atBaby || (z.spot === 'baby' && z.job !== 'rock' && z.job !== 'diaper')) return no('阿哲在顧安安了'); z.st = 'idle'; z.t = 4; z.spot = 'bed'; z.cd = 6; z.nextSteal = Math.max(z.nextSteal || 0, g.t + 20); say('p1', '好啦好啦。'); } }
      if (!b.need) { if (!h && g.ch.tray) return 'hold'; if (h) return no('安安現在不需要'); toast('安安在玩手指'); return false; }
      if (b.need === 'milk') { if (!h) return no('安安要喝奶'); if (h.k !== 'bottle2') return no(/bottle/.test(h.k) ? '奶還沒泡好' : '她要喝奶'); return 'hold'; }
      if (b.need === 'zhou') { if (!h) return no('安安要吃粥'); if (h.k !== 'bowl1') return no(h.k === 'bowl0' ? '碗是空的' : '她要吃粥'); if (h.hot > .4) { toast('太燙了，先吹一吹'); return 'hold'; } g.held = null; babyDone('me'); return true; }
      if (b.need === 'diaper') { if (!h || h.k !== 'diaper') return no('要拿尿布'); return 'hold'; }
      if (b.need === 'rock') { if (h) return no('空手才能抱'); return 'hold'; }
    }
    // 按住動作完成
    g.finish = (id) => {
      const h = g.held, b = g.baby;
      if (id === 'kettle' && h && h.k === 'bottle1') { h.k = 'bottle2'; g.score += 5; pop('+5 泡好了', 'kettle'); sfx('ui_on'); }
      else if (id === 'cooker' && h && h.k === 'bowl0') { h.k = 'bowl1'; h.hot = 1; g.zhou--; g.score += 5; pop('+5 好燙', 'cooker'); sfx('ui_pop', { rate: .7 }); }
      else if (id === 'sink' && g.sink > 0) { g.sink--; const w = g.flags.want; g.flags.want = null; if (w === 'rack' || (!w && R() < .5)) g.rack++; else g.bowls++; sfx('ui_tick', { rate: 1.4 }); if (!g.sink) { pop('洗完了', 'sink'); g.score += 30; } }
      else if (id === 'baby' && b.need === 'diaper' && h && h.k === 'diaper') { g.held = null; babyDone('me'); }
      else if (id === 'baby' && b.need === 'rock') { say('p0', ME.slept); babyDone('me'); }
      else if (id === 'baby' && b.need === 'milk' && h && h.k === 'bottle2') { g.held = null; say('p0', ME.fed); babyDone('me'); }
      else if (id === 'baby' && b.need === 'zhou' && h && h.k === 'bowl1') { g.held = null; babyDone('me'); }
      else if (id === 'door') { const d = g.door[0]; if (d && d.st === 'sign') doorDone(d, 'me'); }
      else if (id === 'kettle' && !h) { g.flags.coffeeT = g.t; g.sta.me = Math.min(100, g.sta.me + 25); pop('+25 體力（咖啡）', 'kettle'); say('p0', '先來杯咖啡。'); }
      else if (id === 'desk' && g.rep.n >= g.rep.need && !g.rep.sent) { g.rep.sent = true; win(300, 'desk'); say('p0', '寄出去了。'); say('boss', '收到，辛苦了。下週也麻煩妳。', { d: 1.4 }); toast('報告寄出！', 0); }
      else if (id === 'bed' && h && h.k === 'clothes') { g.held = null; g.ch.wash = 'done'; chore('laundry', 60, 'bed', '摺好了'); }
      else if (id === 'baby' && !b.need && g.ch.tray) { g.ch.tray = 0; chore('tray', 15, 'baby', '托盤擦乾淨'); }
      else if (id === 'dry') dryDone();
      else if (/^plant/.test(id)) { g.ch.plants[id === 'plantA' ? 0 : 1] = 0; chore('plant', 15, id, '澆好了'); }
    };
    g.holdTime = id => id === 'desk' ? 1.6 : id === 'bed' ? 2 : id === 'dry' ? (g.ch.wash === 'wet' ? 1.6 : 1) : id === 'kettle' && !g.held ? 1.5 : id === 'baby' && !g.baby.need ? 1 : id === 'baby' ? (g.baby.need === 'diaper' ? HOLD.diaper : g.baby.need === 'zhou' ? 1.6 : g.baby.need === 'milk' ? 1.5 : HOLD.rock) : id === 'door' ? HOLD.sign : HOLD[id] || 1;
    // ---- 報告：五份，像第五人格的密碼機，進度不會消失
    function addRep(x) {
      const r = g.rep; if (r.n >= r.need) return; r.p = Math.max(0, r.p + x);
      while (r.p >= 100 && r.n < r.need) { r.p -= 100; r.n++; sfx('ui_power', { g: .7 });
        if (r.n === 1) { r.sent = true; g.score += 300; pop('+300 第 1 份報告寄出', 'desk'); toast('第一份寄出，任務達成！再多打一份都算加分', 0); say('p0', '好，先寄一份。'); say('boss', '收到第一份了。', { d: 1.4 }); }
        else { r.bonus = (r.bonus || 0) + 250; g.score += 250; pop(`+250 加分：第 ${r.n} 份報告`, 'desk'); }
        if (r.n === r.need) { r.p = 0; r.doneT = g.t; toast('五份全交了，報告 500%！', 0); say('p0', '好，五份都交了。'); } }
      g.work = Math.min(100, (r.n * 100 + r.p) / r.need);
    }
    g.addRep = addRep; g.repPct = () => Math.min(500, Math.floor(g.rep.n * 100 + (g.rep.n < g.rep.need ? g.rep.p : 0)));
    g.meetIn = () => { const z = g.ze; return z.meets.length && z.meets[0] - g.t <= 15 && z.meets[0] - g.t > 0 ? z.meets[0] - g.t : 0; };
    g.type = (dt, k = 1) => { addRep(dt * 9 * k); g.st.streak.me += dt; g.st.best.me = Math.max(g.st.best.me, g.st.streak.me); };
    g.calib = ok => {
      if (ok === 2) { addRep(22); g.score += 20; pop('+20 完美校準', 'desk'); sfx('ui_on', { g: .6 }); return; }
      if (ok) { addRep(12); g.score += 10; pop('+10 校準', 'desk'); sfx('ui_tick', { rate: 1.3 }); return; }
      addRep(-8); g.st.calibFail = (g.st.calibFail || 0) + 1; sfx('ui_bad', { g: .5 }); pop('-8% 校準失敗', 'desk', 1);
      const b = g.baby;
      if (g.phase < 2 && !b.need) { babyNeed('rock'); b.cry = 1; b.pat = b.mp * .7; toast('鍵盤敲太大聲，安安被吵醒了', 1); say('p0', '啊……'); }
      else if (b.need) { b.pat = Math.max(1, b.pat - 6); toast('安安被嚇到，更不耐煩了', 1); }
    };
    // 放下：放到最近的檯面位置（view 給 spot）
    g.drop = spot => { if (!g.held) return false; g.counter.push({ it: g.held, spot }); g.held = null; sfx('ui_tick', { g: .5 }); return true; };
    g.lift = i => { if (g.held) return no('手上有東西了'); const c = g.counter.splice(i, 1)[0]; if (!c) return false; g.held = c.it; sfx('ui_pop'); return true; };

    // ---- 家事：不急，做了加分；放著不管會慢慢變糟
    function chore(k, pts, at, txt) { g.ch.got[k]++; g.ch.pts += pts; g.score += pts; pop('+' + pts + ' ' + txt, at); sfx('ui_done', { g: .5, rate: 1.2 }); }
    g.chore = chore;
    const truckOn = () => g.t >= g.ch.truck[0] && g.t < g.ch.truck[1];
    g.truckOn = truckOn;
    function binUse() { const h = g.held, c = g.ch; if (h && h.k === 'trash') { c.trash = Math.min(6, c.trash + h.n); g.held = null; toast('先放回垃圾桶'); return true; } if (h) return no('手上有東西了'); if (c.trash < 1) return no('垃圾桶還很空'); g.held = { ...mk('trash'), n: c.trash }; c.trash = 0; sfx('ui_pop', { rate: .7 }); if (!truckOn()) toast(g.t < c.truck[0] ? `垃圾車還沒來（約 ${Math.ceil((c.truck[0] - g.t))} 秒後）` : '垃圾車走了……'); return true; }
    g.trashOut = () => { const h = g.held; if (!h || h.k !== 'trash') return false; if (!truckOn()) return no(g.t < g.ch.truck[0] ? '垃圾車還沒來' : '垃圾車已經走了'); g.held = null; say('p0', '垃圾！等一下！'); chore('trash', 40 + Math.round(h.n * 10), 'door', '倒垃圾'); return true; };
    function basketUse() { if (g.ze.job === 'chore' && /laundry|wet|clothes/.test(g.ze.carry || '')) return no('阿哲在弄衣服了'); const h = g.held, c = g.ch; if (h && h.k === 'laundry') { g.held = null; c.wash = 'dirty'; return true; } if (h) return no('手上有東西了'); if (c.wash !== 'dirty') return no(c.wash === 'done' ? '衣服都收好了' : '衣服在洗了'); g.held = mk('laundry'); c.wash = 'carry'; g.score += 5; pop('+5 抱起髒衣服', 'basket'); return true; }
    function washerUse() { if (g.ze.job === 'chore' && /laundry|wet|clothes/.test(g.ze.carry || '')) return no('阿哲在弄衣服了'); const h = g.held, c = g.ch; if (h && h.k === 'laundry') { g.held = null; c.wash = 'washing'; c.washT = 32; g.score += 10; pop('+10 開始洗', 'washer'); sfx('ui_on', { g: .5 }); return true; } if (c.wash === 'washing') return no(`還在洗（${Math.ceil(c.washT)} 秒）`); if (c.wash === 'washed') { if (h) return no('先把手上的放下'); g.held = mk('wet'); c.wash = 'wetcarry'; sfx('ui_pop'); return true; } return no(h ? '洗衣機只能放髒衣服' : '洗衣機是空的'); }
    function dryUse() { const h = g.held, c = g.ch; if (h && h.k === 'wet') return 'hold'; if (c.wash === 'hanging') return no(`還沒乾（${Math.ceil(c.washT)} 秒）`); if (c.wash === 'dry') { if (h) return no('先把手上的放下'); return 'hold'; } return no('曬衣架是空的'); }
    function dryDone() { if (g.ze.job === 'chore' && /laundry|wet|clothes/.test(g.ze.carry || '')) return no('阿哲在弄衣服了'); const h = g.held, c = g.ch; if (h && h.k === 'wet') { g.held = null; c.wash = 'hanging'; c.washT = 36; g.score += 15; pop('+15 晾好了', 'dry'); } else if (c.wash === 'dry') { g.held = mk('clothes'); c.wash = 'clothes'; pop('收下來了，拿到床上摺', 'dry'); } }
    function plantUse(id) { const i = id === 'plantA' ? 0 : 1; if (g.held) return no('先把手上的放下'); if (g.ch.plants[i] < .5) return no('還不用澆'); return 'hold'; }

    // ---- 主管
    function bossAsk() { const B = g.boss; let k; if (g.baby.cry && !B.asked.cry) k = 'cry'; else if (g.t - g.lastThrow < 8 && !B.asked.fly) k = 'fly'; else if (g.ze.spot === 'desk' && !B.asked.back) k = 'back'; else k = pick(['num', 'wed', 'bg'].filter(x => !B.asked[x]).concat('num')); B.asked[k] = 1; B.q = k; B.t = g.ze.st === 'meet' ? 22 : 14; B.mt = B.t; interrupt(); say('boss', BOSS[k].q); sfx('ui_msg', { g: .7 }); }
    g.answer = i => { const B = g.boss; if (!B.q) return; const [me, re, w] = BOSS[B.q].o[i] || BOSS[B.q].o[0]; say('p0', me); say('boss', re, { d: 1.6 }); win(60 + w * 80, 'desk'); addRep(w * 8); B.q = null; B.next = Math.max(16, 28 - g.t / 15) + R() * 8; };

    // ---- 門口
    function doorUse() {
      const d = g.door[0], h = g.held; if (!d) return no('沒有人在門口');
      if (d.st === 'knock') { if (g.ze.st === 'job' && g.ze.job === 'door') { g.ze.st = 'idle'; g.ze.spot = 'bed'; g.ze.t = 5; say('p1', '好啦好啦。'); } d.st = 'talk'; say(d.who, DOOR[d.k || d.who].hi); g.talk = { who: d.who, k: d.k, o: DOOR[d.k || d.who].o }; return 'talk'; }
      if (d.st === 'talk') { g.talk = g.talk || { who: d.who, k: d.k, o: DOOR[d.k || d.who].o }; return 'talk'; }
      if (d.st === 'sign') return 'hold';
      if (d.st === 'cash') { if (h && h.k === 'cash') { g.held = null; doorDone(d, 'me'); return true; } return no('去鞋櫃拿錢包'); }
      return false;
    }
    g.choose = i => {
      const T = g.talk, d = g.door[0]; g.talk = null; if (!T || !d) return; const opt = T.o[i]; if (!opt) return; const [me, re, act] = opt, D = DOOR[d.k || d.who];
      say('p0', me); if (re) say(d.who, re, { d: 1.4 });
      if (/幹|靠北|三小|屁/.test(me) && /幹|靠北|三小/.test(me)) { g.jar += 50; say('p1', pick(ZE.jar), { d: 2.6 }); pop('髒話罐 +50', 'p0', 1); }
      if (act === 'more') { g.talk = { who: d.who, k: d.k, o: D.more }; return 'talk'; }
      if (act === 'ok') { doorDone(d, 'me'); return; }
      if (act === 'sign') { d.st = 'sign'; say(d.who, D.sign, { d: re ? 3 : 1 }); return 'sign'; }
      if (act === 'cash') { d.st = 'cash'; return 'cash'; }
      if (act === 'xfer') { d.st = 'cash'; say('p0', D.xfer[0], { d: 3.4 }); say('gas', D.xfer[1], { d: 5 }); return 'cash'; }
      if (act === 'pot') { const it = mk('pot'); if (!g.held) g.held = it; else g.counter.push({ it, spot: 'door' }); doorDone(d, 'me'); return; }
      if (act === 'quiet') { g.drill = 0; g.flags.quiet = 1; doorDone(d, 'me'); return; }
      doorDone(d, 'me'); g.drill = 20;
    };
    function doorDone(d, by) { const i = g.door.indexOf(d); if (i < 0) return; g.door.splice(i, 1); if (DOOR[d.k || d.who].bye) say(d.who, DOOR[d.k || d.who].bye, { d: .8 }); win(120 + Math.round(d.pat / d.mp * 60), 'door', by); if (g.talk && g.talk.who === d.who) g.talk = null; }
    g.doorDone = doorDone;

    // ---- 阿哲
    function zeTake(job) {
      const z = g.ze; if (z.job === 'chore') zAbort(); if (z.st === 'job') { say('p1', ZE.busy); return false; }
      if (z.st === 'meet') { g.st.remind--; g.st.intr.ze++; z.nag++; z.nagT = 15; if (z.nag >= 3) { say('p1', ZE.giveIn); endMeet(1); } else { say('p1', z.nag >= 2 ? ZE.nag[1] : ZE.meetNo); return false; } }
      else if (z.cd > 0 || (z.tired >= 3 && R() < .7) || g.t - (g.flags.hitT || -99) < 20) {
        z.nag++; z.nagT = 15;
        if (z.nag >= 3) { say('p1', ZE.giveIn); z.mood = 'mad'; z.moodT = 4; }
        else { z.gest = 'wave'; z.gT = 1.8; say('p1', z.nag >= 2 ? pick(ZE.nag) : g.t - (g.flags.hitT || -99) < 20 ? ZE.grudge : R() < .25 ? ZE.swallow : pick(ZE.no)); z.cd = Math.max(z.cd, 8); return false; }
      }
      z.nag = 0;
      if (g.sta.ze < 20) { say('p1', '我真的不行了，讓我躺一下。'); z.st = 'idle'; z.spot = 'bedside'; z.t = 14; z.cd = 10; return false; }
      startJob(job); if (!z.mood) say('p1', pick(ZE.yes)); return true;
    }
    const JT = { milk: 9, zhou: 8, rock: 6, diaper: 6, door: 6, dishes: 7 }, JS = { milk: 'sink', zhou: 'cooker', dishes: 'sink', door: 'door' };
    function startJob(job, t) { const z = g.ze; z.t0 = g.nid++; z.atBaby = 0; z.st = 'job'; z.job = job; z.t = t || JT[job]; z.jt = z.t; z.spot = JS[job] || 'baby'; }
    g.callZe = () => {
      const b = g.baby, d = g.door[0], z = g.ze; let job = null;
      if (z.job === 'chore') zAbort();
      if (z.st === 'job') { say('p1', ZE.busy); return false; }
      if (b.need) job = b.need; else if (d && d.st === 'knock') job = 'door'; else if (g.sink >= 2) job = 'dishes';
      if (!job) { toast('現在沒有要阿哲做的事'); return false; }
      g.st.remind++;
      if (g.ze.cd <= 0 && g.ze.st !== 'meet') say('p0', job === 'diaper' ? ME.callDiaper : job === 'door' ? '阿哲，門口啦。' : ME.callBaby);
      if (job === 'door') noticeDoor('me'); else if (job !== 'dishes') notice('me');
      return zeTake(job);
    };
    g.stopZe = () => { const z = g.ze; if (z.st !== 'steal') return false; z.st = 'idle'; z.t = 5; z.spot = 'bed'; z.nextSteal = g.t + 50; say('p0', ME.thief); say('p1', ZE.caught, { d: 1.6 }); g.zhou++; pop('抓到', 'cooker'); return true; };
    g.give = (who, it) => { if (who === 'ze') {
      const b = g.baby, fit = (b.need === 'milk' && it.k === 'bottle2') || (b.need === 'zhou' && it.k === 'bowl1') || (b.need === 'diaper' && it.k === 'diaper');
      if (fit && g.ze.st !== 'meet') { if (g.ze.job === 'chore') zAbort(); notice('me'); g.st.remind++; startJob(b.need, 3.2); g.ze.spot = 'baby'; say('p0', '你拿去餵，我先忙這個。'); say('p1', pick(ZE.yes), { d: 1.4 }); return true; } if (it.k === 'cash') { g.held = it; return no('自己拿去門口'); } say('p1', '幹嘛給我這個？'); g.counter.push({ it, spot: 'ze' }); return true; } };
    function endMeet(cut) { const z = g.ze; z.st = 'idle'; z.t = 4; z.spot = 'bed'; z.streak = 0; if (!cut) say('p1', ZE.meetEnd); }
    g.flinch = () => { if (g.hitZe > 0 && g.t - (g.flags.flinchT || -99) > 12) { g.flags.flinchT = g.t; say('p1', pick(ZE.flinch)); } };
    g.behind = () => { const z = g.ze; if (z.st !== 'meet' || z.mi.behind) return; z.mi.behind = 1; g.st.intr.ze++; z.streak = 0; say('zb', ZB.behind); say('p1', ZE.behind, { d: 1.4 }); };
    g.meIdle = () => { if (g.phase === 2 || g.ze.st === 'meet' || g.t - (g.flags.idleSaid || -99) < 30) return; g.flags.idleSaid = g.t; say('p1', ZE.seeIdle); };

    // ---- 阿哲自己找事做：算進同一個總分（沒有連擊加成），另外記在阿哲名下
    function zChore(k, pts, txt) { chore(k, pts, 'ze', txt); g.ch.ptsZe = (g.ch.ptsZe || 0) + pts; g.did.ze++; g.st.auto = (g.st.auto || 0) + 1; }
    const zTruck = () => truckOn() && g.ch.truck[1] - g.t > 9;
    function zAbort() { const z = g.ze, c = g.ch; if (z.job !== 'chore') return; if (z.carry === 'laundry') c.wash = 'dirty'; else if (z.carry === 'wet') c.wash = 'washed'; else if (z.carry === 'clothes') c.wash = 'dry'; else if (z.carry === 'trash') c.trash = Math.min(6, c.trash + (z.n || 1)); z.carry = null; z.plan = null; z.job = null; z.st = 'idle'; z.t = 3; z.spot = 'bed'; z.cd = Math.max(z.cd, 3); }
    g.zAbort = zAbort;
    function zPlan(label, steps, line) { const z = g.ze; z.st = 'job'; z.job = 'chore'; z.label = label; z.plan = steps; z.pi = 0; z.stepT = 0; z.hereT = 0; z.arr = false; z.carry = null; z.spot = steps[0].spot; z.t = steps[0].w; z.jt = steps[0].w; z.t0 = g.nid++; z.atBaby = 0; if (line) say('p1', line); }
    function zeChorePlan(kind) {
      const c = g.ch, b = g.baby, A = ZE.auto, ln = a => pick(a);
      if (kind === 'laundry') {
        if (c.wash === 'dirty') zPlan('洗衣', [{ spot: 'basket', w: 1, chk: () => c.wash === 'dirty', fn: () => { c.wash = 'carry'; g.ze.carry = 'laundry'; } }, { spot: 'washer', w: 1, chk: () => c.wash === 'carry', fn: () => { c.wash = 'washing'; c.washT = 32; g.ze.carry = null; g.score += 10; pop('+10 開始洗', 'washer'); sfx('ui_on', { g: .5 }); } }], ln(A.laundry));
        else if (c.wash === 'washed') zPlan('晾衣', [{ spot: 'washer', w: 1, chk: () => c.wash === 'washed', fn: () => { c.wash = 'wetcarry'; g.ze.carry = 'wet'; } }, { spot: 'dry', w: 1.4, chk: () => c.wash === 'wetcarry', fn: () => { c.wash = 'hanging'; c.washT = 36; g.ze.carry = null; g.score += 15; pop('+15 晾好了', 'dry'); } }], ln(A.wet));
        else if (c.wash === 'dry') zPlan('收衣', [{ spot: 'dry', w: 1.1, chk: () => c.wash === 'dry', fn: () => { c.wash = 'clothes'; g.ze.carry = 'clothes'; } }, { spot: 'bedside', w: 2, chk: () => c.wash === 'clothes', fn: () => { c.wash = 'done'; g.ze.carry = null; zChore('laundry', 60, '摺好了'); } }], ln(A.dry));
        else return false; return true;
      }
      if (kind === 'trash') { if (!(zTruck() && c.trash >= 1)) return false; zPlan('倒垃圾', [{ spot: 'bin', w: .6, chk: () => c.trash >= 1 && zTruck(), fn: () => { g.ze.n = c.trash; c.trash = 0; g.ze.carry = 'trash'; } }, { spot: 'door', w: .8, chk: () => g.ze.carry === 'trash', fn: () => { const n = g.ze.n || 1; g.ze.carry = null; if (truckOn()) zChore('trash', 40 + Math.round(n * 10), '倒垃圾'); else c.trash = Math.min(6, c.trash + n); } }], ln(A.trash)); return true; }
      if (kind === 'plant') { const i = c.plants[0] >= c.plants[1] ? 0 : 1; if (c.plants[i] < .5) return false; const id = i ? 'plantB' : 'plantA'; zPlan('澆花', [{ spot: id, w: 1.4, chk: () => c.plants[i] >= .5, fn: () => { c.plants[i] = 0; zChore('plant', 15, '澆好了'); } }], ln(A.plant)); return true; }
      if (kind === 'tray') { if (!c.tray || b.need) return false; zPlan('擦托盤', [{ spot: 'baby', w: 1.2, chk: () => c.tray && !b.need, fn: () => { c.tray = 0; zChore('tray', 15, '托盤擦乾淨'); } }], ln(A.tray)); return true; }
      if (kind === 'floor') { const h = g.hook && g.hook.pick(); if (!h) return false; zPlan(h.k === 'toy' ? '收玩具' : h.k === 'pud' ? '擦地' : '掃地', [{ spot: h.pos, w: h.k === 'crumb' ? 1.6 : 1.2, chk: () => g.hook.has(h.o), fn: () => { const k = g.hook.take(h.o); if (k === 'crumb') zChore('sweep', 20, '掃乾淨'); else if (k === 'toy') zChore('toy', 10, '收玩具'); else if (k === 'pud') { g.score += 20; g.did.ze++; g.st.auto = (g.st.auto || 0) + 1; pop('+20 擦乾淨', 'ze'); } } }], ln(A[h.k])); return true; }
      return false;
    }
    function zePick() {
      const c = g.ch, b = g.baby, d = g.door[0], z = g.ze;
      if (z.meets.length && z.meets[0] - g.t < 7) return null;
      if (b.need && !g.flags.careMe && b.mp - b.pat >= 5 && /milk|zhou|rock|diaper/.test(b.need)) return { job: b.need };
      if (d && d.st === 'knock' && d.mp - d.pat >= 7) return { job: 'door' };
      if (g.talk || g.roach || b.need === 'rock' && b.cry) return null;
      const o = [], mine = (...ids) => !!(g.hook && g.hook.mine && g.hook.mine(...ids));
      if (zTruck() && c.trash >= 1 && !mine('bin', 'door')) o.push('trash', 'trash');
      if (g.sink >= 2 && !mine('sink')) o.push('dishes');
      if ((c.wash === 'dirty' || c.wash === 'washed' || c.wash === 'dry') && !mine('basket', 'washer', 'dry')) o.push('laundry', 'laundry');
      if (Math.max(c.plants[0], c.plants[1]) >= .5 && !mine('plantA', 'plantB')) o.push('plant');
      if (c.tray && !b.need && !mine('baby')) o.push('tray');
      if (g.hook && g.hook.pick()) o.push('floor', 'floor');
      return o.length ? { chore: pick(o) } : null;
    }
    function zeChoreTick(dt) {
      const z = g.ze, s = z.plan && z.plan[z.pi];
      if (!s || g.phase === 2 || (z.meets.length && g.t > z.meets[0] + 1)) { zAbort(); return; }
      if (s.chk && !s.chk()) { zAbort(); return; }
      z.stepT += dt; z.hereT = z.arr ? z.hereT + dt : 0;
      if (z.hereT < .3) { if (z.stepT > 14) zAbort(); return; }
      if ((z.t -= dt) > 0) return;
      s.fn(); z.pi++; z.stepT = 0; z.hereT = 0; z.arr = false;
      if (z.pi >= z.plan.length) { const lbl = z.label; z.plan = null; z.job = null; z.st = 'idle'; z.t = 4; z.spot = 'bed'; z.cd = 3; z.carry = null; z.tired += .4; z.doneT = g.t; if (R() < .35) say('p1', pick(ZE.auto.done)); return; }
      const n = z.plan[z.pi]; z.spot = n.spot; z.t = n.w; z.jt = n.w;
    }
    function zeTick(dt) {
      const z = g.ze; g.sta.ze = Math.max(0, Math.min(100, g.sta.ze + dt * (z.st === 'job' ? (z.job === 'chore' ? -1.5 : -3) : z.st === 'meet' ? -1 : z.spot === 'bedside' ? 9 : 1.2))); z.cd = Math.max(0, z.cd - dt); if (z.gT > 0 && (z.gT -= dt) <= 0) z.gest = null; if (z.moodT > 0 && (z.moodT -= dt) <= 0) z.mood = null; if (z.nagT > 0 && (z.nagT -= dt) <= 0) z.nag = 0;
      if (g.phase === 2) { if (z.job === 'chore') zAbort(); if (z.st !== 'idle' || z.spot !== 'bed') { z.st = 'idle'; z.spot = 'bed'; } return; }
      // 阿哲也要開會：書桌只有一張
      if (z.st === 'meet') {
        z.meetT -= dt; z.streak = (z.streak || 0) + dt; g.st.best.ze = Math.max(g.st.best.ze, z.streak);
        if (g.baby.cry && !z.mi.cry) { z.mi.cry = 1; g.st.intr.ze++; z.streak = 0; say('zb', ZB.cry); say('p1', ZE.meetCry, { d: 1.4 }); }
        if (z.meetT <= 0) endMeet(); return;
      }
      if (z.meets.length && z.meets[0] - g.t <= 15 && g.flags.meetWarn !== z.meets[0] && g.phase < 2) { g.flags.meetWarn = z.meets[0]; say('p1', '我要開會了，書桌借我一下喔。'); toast('阿哲 15 秒後要開會，書桌會被佔走'); }
      if (z.meets.length && g.t > z.meets[0] && (z.st === 'idle')) { z.meets.shift(); if (g.boss.q) g.boss.t = Math.max(g.boss.t, 14), g.boss.mt = Math.max(g.boss.mt || 14, g.boss.t); z.st = 'meet'; z.meetT = 14; z.spot = 'desk'; z.mi = {}; z.streak = 0; say('p1', ZE.meet); say('zb', ZB.start, { d: 2.2 }); return; }
      if (z.st === 'job' && z.job === 'chore') { zeChoreTick(dt); return; }
      if (z.st === 'job') {
        if (/rock|milk|zhou|diaper/.test(z.job) && g.baby.need !== z.job) { z.st = 'idle'; z.t = 4; z.spot = 'bed'; z.cd = 6; z.atBaby = 0; return; }
        z.t -= dt; if ((z.job === 'milk' || z.job === 'zhou') && z.t < 3.2) z.spot = 'baby'; if (z.t > 0) return; const j = z.job, b = g.baby; z.st = 'idle'; z.t = 5; z.cd = 10; z.tired++; z.spot = 'bed'; z.doneT = g.t;
        if (b.need === j && /diaper|rock|milk|zhou/.test(j)) { if (ZE.done[j]) say('p1', ZE.done[j]); babyDone('ze'); }
        else if (j === 'dishes') { const n = g.sink; g.sink = 0; g.rack += Math.ceil(n / 2); g.bowls += Math.floor(n / 2); say('p1', ZE.done.dishes); g.did.ze++; }
        else if (j === 'door') { const d = g.door[0]; if (d && d.st === 'knock') { say('p1', d.who === 'gas' ? '可以轉帳嗎？' : d.who === 'mail' ? '好啦好啦，我簽。' : d.who === 'down' ? ZE.done.door : '拜託，她才剛睡欸。'); doorDone(d, 'ze'); if (d.who === 'down') g.counter.push({ it: mk('pot'), spot: 'door' }); } }
        return;
      }
      if (z.st === 'steal') { z.t -= dt; if (z.t <= 0) { z.st = 'idle'; z.t = 6; z.spot = 'bed'; z.nextSteal = g.t + 60; g.sink++; toast('阿哲把一碗粥喝掉了', 1); } return; }
      z.t -= dt; z.talkT -= dt; z.tired = Math.max(0, z.tired - dt / 30);
      if (z.t <= 0) { z.spot = pick(['bed', 'bed', 'bedside', 'bedside', 'fridge', 'bath']); z.t = 8 + R() * 6; }
      if (z.talkT <= 0) { const l = g.t - (z.doneT || -99) < 15 ? ZE.rest : z.tired >= 2 ? ZE.tiredL : z.spot === 'bedside' ? ZE.lie : z.spot === 'fridge' ? ZE.fridge : z.spot === 'bath' ? null : pick(ZE.phone); if (l) say('p1', l); z.talkT = 18 + R() * 10; }
      if (g.t > z.nextSteal && g.zhou > 1) { z.st = 'steal'; z.t = 7; z.spot = 'cooker'; say('p1', ZE.steal); }
      if (g.baby.cry && g.t - (g.flags.zeCryT || -99) > 30) { g.flags.zeCryT = g.t; say('p1', ZE.cry); }
      // 阿哲閒著的時候自己找事做（小雅忙不過來時更積極）
      if (z.st === 'idle' && z.cd <= 0 && g.sta.ze > 35 && g.hitZe < 3 && g.t - (g.flags.hitT || -99) > 20 && g.t - (z.autoT || 0) > 6 && g.t > 12) {
        z.autoT = g.t - 4 + R() * 3; const p = zePick();
        if (p && !p.job && R() < .15) { z.autoT = g.t; say('p1', pick(ZE.auto.slack)); }
        else if (p && p.job) { z.autoT = g.t; g.st.stepIn++; g.flags.helpT = g.t; if (p.job === 'door') noticeDoor('ze'); else notice('ze'); startJob(p.job); say('p1', g.boss.q ? ZE.stepIn : ZE.stepIn2); }
        else if (p && p.chore === 'dishes') { z.autoT = g.t; startJob('dishes'); say('p1', pick(ZE.auto.dishes)); }
        else if (p && zeChorePlan(p.chore)) z.autoT = g.t;
      }
    }
    // 丟中
    g.hit = (target, it) => {
      g.thrown++; g.lastThrow = g.t; const wet = /bottle2|bowl1|pot/.test(it.k);
      if (target === 'ze') { g.hitZe++; g.flags.hitT = g.t; say('p1', ZE.item[it.k] || pick(ZE.hit)); g.ze.mood = 'mad'; g.ze.moodT = 2.5; g.score += 10; pop('+10 爽', 'ze'); if (g.ze.st === 'steal') g.stopZe(); return R() < .4 ? 'back' : null; }
      if (target === 'door') { const d = g.door[0]; if (!d || d.st === 'knock') return; say(d.who, DOOR[d.k || d.who].hit); d.pat = Math.max(1, d.pat - (wet ? 99 : 12)); return; }
      if (target === 'baby') { say('p1', ZE.babyHit); fail(40, 'baby'); return; }
      if (target === 'desk' && g.boss.q === null) g.boss.next = Math.min(g.boss.next, 2);
      if (target === 'desk' && g.ze.st === 'meet') { g.st.intr.ze++; g.ze.streak = 0; say('p1', pick(ZE.hit)); }
    };
    g.backHit = () => { fail(20, 'p0', '被反擊'); };
    g.stomp = () => { if (!g.roach || g.roach.st !== 'run') return false; g.roach = null; say('p0', ME.swat); win(150, 'p0'); sfx('ui_swat', { g: 1 }); return true; };
    g.mash = () => { const r = g.roach; if (!r || r.st !== 'lens') return; r.n++; sfx('ui_swat', { g: .5, rate: 1.3 }); if (r.n >= 6) { g.roach = null; win(60, 'p0'); } };

    // ---- 每一格
    g.update = dt => {
      if (g.over) return; g.t += dt; const b = g.baby, B = g.boss;
      if (!g.flags.typing) g.st.streak.me = 0;
      { const c = g.ch; if (c.wash === 'washing' && (c.washT -= dt) <= 0) { c.wash = 'washed'; toast('衣服洗好了，拿去晾'); sfx('ui_msg', { g: .5 }); } if (c.wash === 'hanging' && (c.washT -= dt) <= 0) { c.wash = 'dry'; toast('衣服乾了，可以收'); }
        c.plants[0] = Math.min(1, c.plants[0] + dt / 70); c.plants[1] = Math.min(1, c.plants[1] + dt / 85);
        if (g.t >= c.truck[0] && !g.flags.truckSaid) { g.flags.truckSaid = 1; toast('〈少女的祈禱〉……垃圾車來了！', 0); say('p1', '垃圾車來了欸。'); }
        if (c.trash >= 6) g.dirtT += dt * .5; }
      if (b.need) { const zb = g.ze.st === 'job' && /rock|diaper|milk|zhou/.test(g.ze.job); if (zb) g.st.care.ze += dt; else if (g.flags.careMe) g.st.care.me += dt; }
      // 節奏：最後十秒，安安睡著，全部安靜下來
      if (g.phase < 2 && g.t >= DUR - 10) { g.phase = 2; b.need = null; b.cry = 0; b.next = 99; B.q = null; g.door.length = 0; g.doorPlan.length = 0; g.talk = null; g.drill = 0; g.roach = null; g.flags.sleep = 1; zAbort(); Object.assign(g.ze, { st: 'idle', spot: 'bed', t: 99 }); say('p1', ZE.hush); say('p0', ME.hush, { d: 1.6 }); }
      else if (g.phase < 1 && g.t >= DUR - 40) { g.phase = 1; toast(g.rep.n < 1 ? '最後四十秒！至少要交出一份報告' : '最後四十秒，撐住', 1); }
      if (g.phase === 2) { if (g.t >= DUR) g.over = { score: g.score, fail: !g.rep.sent }; return; }
      g.comboT = Math.max(0, g.comboT - dt); if (g.flags.eatT > 0) g.flags.eatT -= dt; if (!g.comboT) g.combo = 0;
      if (!b.need) { b.next -= dt; if (b.next <= 0) babyNeed(NEEDS[ni++ % NEEDS.length]); }
      else { if (!g.flags.tending) b.pat -= dt * (1 + g.t / 300) * (g.drill > 0 ? 1.3 : 1); b.cry = b.pat < b.mp * .5 ? 1 : 0; if (b.cry) g.cryT += dt; if (b.pat <= 0) { fail(150, 'baby', '安安等太久，崩潰大哭'); g.mood -= 22; b.need = null; b.cry = 0; b.next = 6; } }
      if (g.phase < 2) { g.mood = Math.min(100, g.mood + dt * (g.flags.tending ? 0 : b.cry ? -2.2 : b.need ? -.25 : .6)); if (g.mood < 30 && !g.flags.moodWarn) { g.flags.moodWarn = 1; toast('安安快崩潰了！再不顧她，阿嬤會來把她帶走', 1); say('down', '樓上的，囡仔哭成這樣，你們是在做啥？'); } if (g.mood > 45) g.flags.moodWarn = 0; if (g.mood <= 0) { g.mood = 0; g.over = { score: g.score, fail: 'baby' }; return; } }
      if (B.q) { if (!g.talk && !g.flags.dlg) B.t -= dt; if (B.t <= 0) { say('boss', BOSS.skip); B.q = null; fail(40, 'desk', '漏接點名'); g.st.bossMiss++; B.next = 20 + R() * 8; } } else { B.next -= dt; if (B.next <= 0) { if (g.roach || g.talk || g.flags.dlg || (g.door[0] && g.door[0].st !== 'knock')) B.next = 5; else bossAsk(); } }
      if (g.doorPlan.length && g.t > g.doorPlan[0].at && (g.door.length || B.q || g.roach)) g.doorPlan[0].at = g.t + 6;
      while (g.doorPlan.length && g.t > g.doorPlan[0].at) { const w = g.doorPlan.shift().who; g.door.push({ who: w, pat: 34, mp: 34, st: 'knock', id: g.nid++ }); sfx('knock', { g: .8 }); interrupt(); }
      // 連鎖：安安哭太久，樓下阿嬤上來敲門
      b.cryRun = b.cry && !g.flags.tending ? (b.cryRun || 0) + dt : 0;
      if (b.cryRun > 11 && !g.flags.cryKnock && !g.door.some(d => d.who === 'down')) { g.flags.cryKnock = 1; g.st.cryKnock++; g.door.push({ who: 'down', k: 'downcry', pat: 30, mp: 30, st: 'knock', id: g.nid++ }); sfx('knock', { g: 1 }); toast('哭太久，樓下上來了', 1); interrupt(); }
      // 連鎖：髒碗堆著、地上灑了沒擦，蟑螂就來了
      const dirty = (g.sink >= 4 ? 1 : 0) + Math.min(2, g.spill || 0);
      g.dirtT = dirty ? g.dirtT + dt * dirty : Math.max(0, g.dirtT - dt * .5);
      if (!g.roach && (g.dirtT > 14 || g.t > g.roachAt) && g.t > 60 && !B.q && !g.talk && g.t - (g.flags.roachT || -99) > 40) { g.dirtT = 0; g.roachAt = 1e9; g.flags.roachT = g.t; g.roach = { st: 'run', t: 6, n: 0 }; sfx('fly', { g: .5 }); toast(dirty ? '髒東西放太久，蟑螂來了！踩牠！' : '蟑螂！踩牠！', 1); interrupt(); }
      for (let i = g.door.length - 1; i >= 0; i--) { const d = g.door[i]; d.pat -= dt * (i ? .4 : 1); if (d.pat < d.mp * .45 && !d.said && i === 0) { d.said = 1; say(d.who, DOOR[d.k || d.who].wait); } if (d.pat <= 0) { say(d.who, DOOR[d.k || d.who].leave); g.door.splice(i, 1); fail(50, 'door', '氣走了'); if (d.who === 'next') g.drill = 20; if (g.talk && g.talk.who === d.who) g.talk = null; } }
      if (g.held && g.held.k === 'bowl1') g.held.hot = Math.max(0, g.held.hot - dt * .22); for (const c of g.counter) if (c.it.k === 'bowl1') c.it.hot = Math.max(0, c.it.hot - dt * .4);
      if (g.drill > 0) g.drill -= dt; if (!g.flags.quiet && !g.flags.d2 && g.t > 130) { g.flags.d2 = 1; g.drill = 12; }
      if (g.sink >= 5 && !g.flags.pileSaid) { g.flags.pileSaid = 1; say('p1', '碗堆成山了啦。'); } if (g.sink < 3) g.flags.pileSaid = 0;
      zeTick(dt);

      if (g.roach) { const r = g.roach; r.t -= dt; if (r.st === 'run' && r.t <= 0) { r.st = 'lens'; r.t = 4.5; say('p0', ME.roach); if (R() < .6) { r.ze = 1.6; say('p1', ZE.roach, { d: .6 }); } } else if (r.st === 'lens') { if (r.ze > 0 && (r.ze -= dt) <= 0) { g.roach = null; g.fx.push({ k: 'slap' }); say('p1', ZE.roachHit); say('p0', ME.slapped, { d: 1.6 }); say('p1', ZE.roachSorry, { d: 3.2 }); } else if (r.t <= 0) { g.roach = null; fail(50, 'p0', '嚇到腿軟'); } } }
      
    };
    // 提示文字，同時記下要點哪裡（畫面會在那裡閃）
    g.hint = () => { const [t, at] = hint0(); g.hintAt = at || null; return t; };
    function hint0() {
      const h = g.held, b = g.baby, d = g.door[0], zj = g.ze.st === 'job' ? g.ze.job : null;
      if (g.phase === 2) return ['安安睡了。'];
      if (g.mood < 30) { const bn2 = b.need; if (bn2) return ['安安快崩潰了！先顧她', bn2 === 'diaper' ? 'diapers' : bn2 === 'milk' ? 'rack' : bn2 === 'zhou' ? 'bowls' : 'baby']; }
      if (g.sta.me < 20 && !g.held) return ['小雅快撐不住了：點床躺一下，或點熱水壺泡咖啡', 'bed'];
      if (g.roach) return g.roach.st === 'lens' ? [''] : ['蟑螂！點牠，走過去踩', 'roach'];
      if (g.talk) return ['選一句回話'];
      if (g.boss.q) return g.ze.st === 'meet' ? ['主管點名！書桌被阿哲佔了，點浴室躲進去接', 'bath'] : ['主管點名！點筆電回話（書桌被佔走時才去浴室）', 'desk'];
      const bn = b.need && zj !== b.need ? b.need : null;
      if (h && bn && ((/bottle/.test(h.k) && bn !== 'milk') || (/bowl/.test(h.k) && bn !== 'zhou') || (h.k === 'diaper' && bn !== 'diaper'))) return ['安安現在要' + NEED[bn] + '：點小雅自己，先放下手上的', 'self'];
      if (h) { const k = h.k; if (k === 'bottle0') return ['點奶粉罐', 'formula']; if (k === 'bottle1') return ['點熱水壺倒熱水', 'kettle']; if (k === 'bottle2') return ['拿給安安（也可以點阿哲交給他餵）', 'baby']; if (k === 'bowl0') return ['點電鍋舀粥', 'cooker']; if (k === 'bowl1') return ['點安安餵她，太燙會先吹涼', 'baby']; if (k === 'diaper') return ['點安安換尿布', 'baby']; if (k === 'cash') return ['拿去門口付錢', 'door']; if (k === 'laundry') return ['拿去洗衣機', 'washer']; if (k === 'wet') return ['拿去窗邊的曬衣架晾', 'dry']; if (k === 'clothes') return ['拿到床上摺', 'bed']; if (k === 'trash') return truckOn() ? ['拿去門口', 'door'] : ['先放回垃圾桶', 'bin']; return ['點小雅自己放下；右鍵點人丟出去', 'self']; }
      if (d && zj !== 'door') { if (d.st === 'knock') return ['有人敲門，點門口', 'door']; if (d.st === 'sign' || d.st === 'talk') return ['點門口', 'door']; if (d.st === 'cash') return ['去鞋櫃上拿錢包，再拿去門口', 'wallet']; }
      if (bn === 'milk') return g.rack ? ['安安要喝奶：點奶瓶架，再點奶粉、熱水壺、安安', 'rack'] : ['奶瓶都髒了：點奶瓶架，小雅會先洗一個', 'rack'];
      if (bn === 'zhou') return g.bowls ? ['安安要吃粥：點左上的碗櫃，再點電鍋、安安', 'bowls'] : ['碗都髒了：點碗櫃，小雅會先洗一個', 'bowls'];
      const orZe = g.ze.st === 'idle' && g.ze.cd <= 0 ? '；或叫阿哲（F）' : '';
      if (bn === 'rock') return ['安安在哭：點安安抱起來哄' + orZe, 'baby']; if (bn === 'diaper') return ['安安要換尿布：點床尾的尿布，再點安安' + orZe, 'diapers'];
      if (h && h.k === 'trash') return truckOn() ? ['拿去門口丟給垃圾車', 'door'] : ['垃圾車還沒來，先放回垃圾桶', 'bin'];
      if (g.truckOn() && g.ch.trash >= 1) return ['垃圾車來了！點垃圾桶，拿去門口', 'bin'];
      if (g.spill) return ['地上灑了，點那攤擦乾（放著會引來蟑螂）']; if (g.sink >= 3) return ['碗堆起來了，點洗碗槽洗（堆著會引來蟑螂）', 'sink'];
      if (g.rep.n >= g.rep.need) return ['五份報告全交了。有空就做點家事加分'];
      return g.ze.st === 'meet' ? ['書桌被阿哲佔了：點筆電，小雅會抱自己的筆電去床邊打（比較慢、比較累）', 'desk'] : [g.rep.n ? `空檔：多打一份報告加分（${g.repPct()}%）` : `空檔：點筆電打報告，至少交一份（${g.repPct()}%）`, 'desk'];
    }
    say('p0', ME.start);
    return g;
  }
  const API = { Game, DUR, NAME, NEED, ZE, ME, BOSS, DOOR, ZB, HOLD, rng };
  if (typeof module !== 'undefined') module.exports = API; else root.KG = API;
})(typeof window !== 'undefined' ? window : globalThis);
