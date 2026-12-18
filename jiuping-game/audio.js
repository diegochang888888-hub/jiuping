// 聲音：真實錄音音效、依位置左右聲道與遠近、日夜兩首配樂
const SFX = (() => {
  const FX = ['cry', 'cry2', 'sob', 'type', 'knock', 'truck', 'maiden', 'drip', 'wash', 'water', 'eat', 'step', 'fly', 'alarm', 'drill', 'ui_click', 'ui_done', 'ui_bad', 'ui_pop', 'ui_msg', 'ui_zero', 'ui_swat', 'ui_power', 'ui_on', 'ui_tick'];
  const load = window.SNDDATA ? async n => Uint8Array.from(atob(window.SNDDATA[n]), c => c.charCodeAt(0)).buffer : async n => { const r = await fetch('snd/' + n + '.mp3'); if (!r.ok) throw 0; return r.arrayBuffer(); };
  let ac, lim, fxBus, muBus, lp, buf = {}, loops = {}, mu = null, muKey = '', vol = { mu: .5, fx: .8, vo: 1 }, timer = 0, hushed = false;
  async function init() {
    if (ac) { ac.resume?.(); return; } const C = window.AudioContext || window.webkitAudioContext; if (!C) return; ac = new C(); ac.resume?.();
    lim = ac.createDynamicsCompressor(); lim.connect(ac.destination); fxBus = ac.createGain(); muBus = ac.createGain(); lp = ac.createBiquadFilter(); lp.type = 'lowpass'; lp.frequency.value = 18000; fxBus.connect(lim); muBus.connect(lp).connect(lim); set(vol);
    const get = async n => { try { const a = await load(n); buf[n] = await new Promise((y, x) => { const p = ac.decodeAudioData(a, y, x); p?.then?.(y, x); }); } catch { } };
    await Promise.all(FX.map(get)); await get('day'); if (muKey) { const k = muKey; muKey = ''; music(k); } await get('night');
  }
  function set(v) { vol = v; if (!ac) return; fxBus.gain.value = vol.fx; muBus.gain.value = vol.mu * .5 * (hushed ? .08 : 1); }
  function hush(v) { if (v === hushed) return; hushed = v; if (ac) muBus.gain.setTargetAtTime(vol.mu * .5 * (v ? .08 : 1), ac.currentTime, v ? .5 : 1.2); }
  function play(n, o = {}) { if (!ac || !buf[n] || vol.fx <= 0) return; const s = ac.createBufferSource(), g = ac.createGain(); s.buffer = buf[n]; s.playbackRate.value = o.rate || 1; g.gain.value = o.g ?? .6; s.connect(g); if (o.pan != null && ac.createStereoPanner) { const p = ac.createStereoPanner(); p.pan.value = o.pan; g.connect(p).connect(fxBus); } else g.connect(fxBus); s.start(); if (o.len) { g.gain.setTargetAtTime(0, ac.currentTime + o.len, .08); s.stop(ac.currentTime + o.len + .4); } }
  // want：{鍵: {n, g, pan, rate}}，持續的聲音每一格更新
  function ambient(want) {
    hush(!!want.maiden); if (!ac) return; const t = ac.currentTime;
    for (const k in want) { const w = want[k]; let l = loops[k]; if (!l || l.n !== w.n) { if (!buf[w.n]) continue; l?.s.stop(t + .3); const s = ac.createBufferSource(), g = ac.createGain(), p = ac.createStereoPanner?.(); s.buffer = buf[w.n]; s.loop = true; s.playbackRate.value = w.rate || 1; g.gain.value = 0; s.connect(g); p ? g.connect(p).connect(fxBus) : g.connect(fxBus); s.start(); l = loops[k] = { n: w.n, s, g, p }; } l.g.gain.setTargetAtTime(w.g, t, .12); l.p?.pan.setTargetAtTime(Math.max(-.9, Math.min(.9, w.pan || 0)), t, .08); }
    for (const k in loops) if (!want[k]) { const l = loops[k]; l.g.gain.setTargetAtTime(0, t, .1); l.s.stop(t + .6); delete loops[k]; }
  }
  // 配樂頭尾重疊，接起來聽不出斷點
  function music(k) { if (k === muKey) return; muKey = k; clearTimeout(timer); if (!ac) return; const t = ac.currentTime; if (mu) { mu.g.gain.cancelScheduledValues(t); mu.g.gain.setTargetAtTime(0, t, .9); mu.s.stop(t + 5); mu = null; } if (k && buf[k]) cue(k, 1.6); else if (k) timer = setTimeout(() => { if (muKey === k) { muKey = ''; music(k); } }, 700); }
  function cue(k, fade) { const t = ac.currentTime, s = ac.createBufferSource(), g = ac.createGain(); s.buffer = buf[k]; g.gain.setValueAtTime(.0001, t); g.gain.linearRampToValueAtTime(1, t + fade); s.connect(g).connect(muBus); s.start(); mu = { s, g }; timer = setTimeout(() => { if (muKey === k) cue(k, .6); }, Math.max(1, s.buffer.duration - 2.2) * 1000); }
  let tkT = 0; function talking(d) { if (!ac) return; const t = ac.currentTime; tkT = Math.max(tkT, t + d); muBus.gain.cancelScheduledValues(t); muBus.gain.setTargetAtTime(vol.mu * .5 * (hushed ? .08 : .38), t, .12); muBus.gain.setTargetAtTime(vol.mu * .5 * (hushed ? .08 : 1), tkT + .2, .5); }
  return { talking, get ctx() { return ac; }, get out() { return lim; }, init, set, hush, play, ambient, music, duck: v => { if (ac) lp.frequency.setTargetAtTime(v ? 380 : 18000, ac.currentTime, .25); }, quiet: v => { if (ac) v ? ac.suspend() : ac.resume(); }, get ready() { return !!buf.cry; }, get state() { return { ctx: ac?.state, n: Object.keys(buf).length, loops: Object.keys(loops), mu: muKey }; } };
})();
// 配音：每個人一個檔，裡面一句接一句，要說哪句才解開哪句
const VOX = (() => {
  const raw = {}, cur = {}, B = typeof VOICE === 'undefined' ? {} : VOICE; let on = 1;
  const load = async sp => { if (raw[sp] || !B[sp]) return; raw[sp] = 1; try { const r = await fetch('snd/x_' + sp + '.mp3'); if (!r.ok) throw 0; raw[sp] = await r.arrayBuffer(); } catch { raw[sp] = 0; } };
  // 回傳這句大概幾秒；沒有配音就回 0
  function say(sp, text, o = {}) {
    const e = B[sp]?.[text]; if (!e || !on) return 0; const a = raw[sp], ac = SFX.ctx; if (!ac || !a || a === 1) { load(sp); return 0; }
    const id = cur[sp] = (cur[sp] || 0) + 1; SFX.talking(e[2]);
    ac.decodeAudioData(a.slice(e[0], e[0] + e[1]), b => { if (cur[sp] !== id) return; stop(sp, 1); const s = ac.createBufferSource(), g = ac.createGain(); s.buffer = b; g.gain.value = (o.g ?? 1) * on; s.connect(g); let n = g; if (o.phone) { const h = ac.createBiquadFilter(), l = ac.createBiquadFilter(); h.type = 'highpass'; h.frequency.value = 420; l.type = 'lowpass'; l.frequency.value = 3000; n.connect(h); h.connect(l); n = l; } if (o.pan && ac.createStereoPanner) { const p = ac.createStereoPanner(); p.pan.value = o.pan; n.connect(p); n = p; } n.connect(SFX.out); s.start(); cur['n' + sp] = s; }, () => { });
    return e[2];
  }
  function stop(sp, keep) { try { cur['n' + sp]?.stop(); } catch { } cur['n' + sp] = null; if (!keep) cur[sp] = (cur[sp] || 0) + 1; }
  return { load, say, stop, stopAll: () => Object.keys(B).forEach(k => stop(k)), vol: v => { on = v; }, has: (sp, t) => !!B[sp]?.[t], get loaded() { return Object.keys(raw).filter(k => raw[k] && raw[k] !== 1); } };
})();
