/* 白板家教：國中理化的流程，做法和國中數學一樣，多了「玩實驗」。
   上課：每個觀念先教學題，再一題確認；答錯就退回前一步（stack），補練答對後才繼續；最後驗收。
   複習：依範圍、難度、出題方式和題數（或時間）排題。紀錄存在瀏覽器，登入時也同步到帳號。 */
{
const $ = i => document.getElementById(i), KEY = 'science-2a-v1';
const put = (e, t) => { e.replaceChildren(); t = String(t ?? ''); let i = 0;
  for (const m of t.matchAll(/\\f\{([^{}]*)\}\{([^}]*)\}/g)) { const f = el('span', 'fr'); f.setAttribute('role', 'img'); f.setAttribute('aria-label', m[2] + ' 分之 ' + m[1]); f.append(el('span', '', m[1]), el('i', '', m[2])); e.append(t.slice(i, m.index), f); i = m.index + m[0].length; }
  e.append(t.slice(i)); return e; };
const el = (t, c, x) => { const e = document.createElement(t); if (c) e.className = c; if (x != null) put(e, x); return e; };
const btn = (p, c, x, f) => { const b = el('button', c, x); b.type = 'button'; b.onclick = f; p.append(b); return b; };
const flat = s => String(s).replace(/\\f\{([^}]*)\}\{([^}]*)\}/g, '$1/$2');

/* ---- 紀錄 ---- */
let D = { sk: {}, log: [], done: {}, day: {}, fun: {}, lab: {}, hook: {} }, cloud = null, saving = 0, again = 0;
try { D = { ...D, ...JSON.parse(localStorage.getItem(KEY)) }; } catch {}
const merge = (a, b) => { const o = { ...b, ...a, sk: { ...a.sk }, done: { ...a.done }, day: { ...a.day }, log: [], fun: { ...b.fun, ...a.fun }, lab: { ...a.lab }, hook: { ...b.hook, ...a.hook } };
  for (const k in b.lab || {}) o.lab[k] = (o.lab[k] || 0) | b.lab[k];
  for (const k in b.day || {}) if (!o.day[k] || b.day[k].n > o.day[k].n) o.day[k] = b.day[k];
  for (const k in b.sk || {}) if (!o.sk[k] || b.sk[k].n > o.sk[k].n) o.sk[k] = b.sk[k];
  for (const k in b.done || {}) o.done[k] = Math.max(o.done[k] || 0, b.done[k]);
  const m = new Map([...(a.log || []), ...(b.log || [])].map(r => [r.t + r.p, r])); o.log = [...m.values()].sort((x, y) => y.t - x.t).slice(0, 200); return o; };
async function push() { if (!cloud) return; if (saving) { again = 1; return; } saving = 1; try { await cloud.set(JSON.parse(JSON.stringify(D))); $('sync').textContent = '紀錄已存到你的帳號'; } catch { $('sync').textContent = '紀錄存在這台裝置'; } saving = 0; if (again) { again = 0; push(); } }
const save = () => { try { localStorage.setItem(KEY, JSON.stringify(D)); } catch {} push(); };
const stat = id => D.sk[id] ||= { n: 0, ok: 0, miss: 0, sec: 0 };
const dayKey = t => { const d = new Date(t); return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`; };
function record(q, right, mine) {
  const s = stat(q.sk), sec = Math.min(240, (Date.now() - st.t0) / 1000);
  s.n++; s.sec += Math.round(sec);
  const y = (D.day ||= {})[dayKey(Date.now())] ||= { n: 0, ok: 0, sec: 0 }; y.n++; y.sec += Math.round(sec); if (right) y.ok++;
  if (right) { s.ok++; s.miss = Math.max(0, s.miss - 1); } else { s.miss = Math.min(4, s.miss + 2); D.log.unshift({ t: Date.now(), sk: q.sk, p: q.full || q.p, you: mine, ans: q.show }); D.log.length = Math.min(200, D.log.length); }
  save();
}

/* ---- 外觀：0 素面版、1 活潑版，跟著紀錄存。活潑版的回話、笑話和謎語都在 fun.js、jokes.js ---- */
const isFun = () => (D.fun ||= {}).look !== 0, dress = () => { document.body.classList.toggle('fun', isFun()); $('look').textContent = isFun() ? '換素面版' : '換活潑版'; };
$('look').onclick = () => { D.fun.look = isFun() ? 0 : 1; save(); dress(); if (!$('home').hidden) home(); };

/* ---- 手機的題目鎖定（樣式在 index.html 的手機段落） ---- */
const PHONE = matchMedia('(max-width:760px),(max-height:500px) and (pointer:coarse)'), BC = document.body.classList;
function peek(on) {
  if (on === BC.contains('peek')) return; const G = $('grid'), h = $('board').offsetHeight;
  if (on) BC.remove('typing');
  BC.toggle('peek', on); G.style.paddingTop = on && innerWidth <= 760 ? h + 18 + 'px' : '';
  $('peek').textContent = on ? '收圖' : '看圖'; $('peek').setAttribute('aria-expanded', on); place();
}
/* 浮出的圖一直貼在題目列下面 */
function place() { if (BC.contains('peek')) document.body.style.setProperty('--pt', document.querySelector('header').getBoundingClientRect().bottom + 8 + 'px'); }
addEventListener('scroll', place, { passive: true }); addEventListener('resize', place);
function unlock() { peek(false); BC.remove('typing'); }
$('peek').onclick = () => peek(!BC.contains('peek'));
new ResizeObserver(() => document.body.style.setProperty('--hd', $('qrow').offsetTop + 'px')).observe(document.querySelector('header'));
$('ask').addEventListener('focusin', e => {
  if (e.target.tagName !== 'INPUT' || !PHONE.matches) return; peek(false); BC.add('typing'); if (document.querySelector('.qcopy')) return;
  const c = el('div', 'qcopy'), t = el('span'); t.append(...[...$('prob').childNodes].map(n => n.cloneNode(true))); t.setAttribute('aria-hidden', 'true'); c.append(t);
  btn(c, 'pk', '看圖', () => { document.activeElement?.blur(); peek(true); }); $('ask').prepend(c);
});
/* 等一下再收，免得按「送出」時按鈕先移位 */
$('ask').addEventListener('focusout', () => setTimeout(() => { if (!$('ask').contains(document.activeElement)) BC.remove('typing'); }, 300));

/* ---- 共用畫面 ---- */
let st = { v: 'home' }, clock;
const show = v => { unlock(); document.body.classList.toggle('lock', v === 'work'); for (const i of ['home', 'zone', 'hall', 'hook', 'lab', 'review', 'book', 'prog', 'work', 'end']) $(i).hidden = i !== v; $('back').hidden = v === 'home'; $('back').textContent = v === 'hook' && st.hall ? '回謎題館' : st.cap ? '回會考專區' : '回首頁'; $('look').hidden = v === 'work'; dress(); voice(); clearInterval(clock); $('left').textContent = ''; };
const head = (a, b) => { $('src').textContent = a; put($('prob'), b); $('prob').classList.toggle('long', flat(b).length > 30); };
const top = () => scrollTo(0, 0);
/* ---- 互動實驗（內容在 labs.js）----
   mount 把一個實驗放進畫面：圖、控制項、說明。after 在學生動過手之後呼叫，用來檢查任務。 */
const calm = matchMedia('(prefers-reduced-motion:reduce)');
const still = (id, s, pre) => LABS[id].draw({ ...LABS[id].s, ...s }, .6).replace(/( id="|url\(#)/g, '$1' + pre);
function mount(id, s0, pic, ctl, say, after) {
  const L = LABS[id], s = { ...L.s, ...s0 }; let t = .6, last = 0, run = L.anim && !calm.matches;
  const draw = () => pic.innerHTML = L.draw(s, t), upd = () => { draw(); put(say, L.say(s)); }, rows = [];
  for (const [k, name, lo, hi, step, unit] of L.c) { const g = el('div', 'ctl'); g.setAttribute('role', 'group'); g.setAttribute('aria-label', name); ctl.append(g);
    if (Array.isArray(lo)) { g.append(el('b', '', name)); const w = el('div', 'pick'); g.append(w); const bs = lo.map(([v, x]) => { const b = btn(w, 'chip', x, () => { s[k] = v; sync(); after?.(s); }); return b; }), sync = () => { bs.forEach((b, i) => b.setAttribute('aria-pressed', String(lo[i][0]) === String(s[k]))); upd(); }; rows.push(() => bs.forEach((b, i) => b.setAttribute('aria-pressed', String(lo[i][0]) === String(s[k])))); }
    else { const h = el('b', '', name), o = el('output'), w = el('div', 'drag'), r = el('input'); h.append(o); g.append(h, w); Object.assign(r, { type: 'range', min: lo, max: hi, step }); r.setAttribute('aria-label', name);
      const tx = () => /* 尺和眼鏡的數字寫在說明裡 */ id === 'ruler' || id === 'eye' ? '' : M(s[k]) + (unit ? ' ' + unit : ''), sync = () => { r.value = s[k]; o.textContent = tx(); r.setAttribute('aria-valuetext', tx() || M(s[k])); }, set = v => { s[k] = +Math.min(hi, Math.max(lo, v)).toFixed(4); sync(); upd(); };
      const a = btn(w, '', '−', () => { set(s[k] - step); after?.(s); }); w.append(r); const b = btn(w, '', '＋', () => { set(s[k] + step); after?.(s); }); a.setAttribute('aria-label', name + '減少'); b.setAttribute('aria-label', name + '增加');
      r.oninput = () => set(+r.value); r.onchange = () => after?.(s); rows.push(sync); } }
  const x = el('div', 'two'); if (L.act) btn(x, 'go', L.act[0], () => { L.act[1](s); after?.(s); });
  const loop = n => { if (!run || !pic.isConnected || !pic.offsetParent) return; if (n - last > 32) { t += Math.min(.1, (n - last) / 1000); last = n; draw(); } requestAnimationFrame(loop); };
  if (L.anim) { const p = btn(x, 'line', run ? '暫停動畫' : '播放動畫', () => { run = !run; p.textContent = run ? '暫停動畫' : '播放動畫'; if (run) { last = performance.now(); requestAnimationFrame(loop); } }); if (run) requestAnimationFrame(n => { last = n; loop(n); }); }
  if (x.children.length) ctl.append(x);
  rows.forEach(f => f()); upd();
}
/* ---- 懸念開場（內容在 hooks.js）----
   先看生活怪事、先猜，再拉出結果，原因留到實驗找。沒看過開場的課，第一次進去先走這裡。D.hook 記學生猜第幾個，-1 是跳過 */
const enter = id => HOOKS[id] && !(id in (D.hook ||= {})) ? hook(id) : lab(id);
/* 旁白預設關閉，在教室也能用；只在換步驟時唸，拉拉桿不會重唸 */
const au = new Audio(); let mute = true; try { mute = localStorage.getItem(KEY + '-mute') !== '0'; } catch {}
let brief = false; const later = []; let turn = 0, talking = false, hush = null;
function voice(f) { later.length = 0; sound(f, mute); }
/* claude.ai 版一頁最多 512 個檔，旁白包成一課一個檔（packs.js 記位置）；網站版一句一個檔。整課抓好後切成一句一句，下次直接用 */
const clips = {}, packs = {}; function clip(f) { const id = f.split('-')[1], T = window.claude?.use && window.PACK?.[id]; if (!T?.[f]) return `audio/${f}.mp3`; if (clips[f]) return clips[f];
  packs[id] ||= fetch(`packs/voice-${id}.mp3`).then(r => r.ok ? r.arrayBuffer() : Promise.reject(r.status)).then(b => { /* 有的地方會在檔案最前面加標記，所以從後面往前算位置 */ const off = b.byteLength - Object.values(T).reduce((n, c) => n + c[1], 0); for (const k in T) clips[k] = URL.createObjectURL(new Blob([b.slice(T[k][0] && T[k][0] + off, T[k][0] + T[k][1] + off)], { type: 'audio/mpeg' })); }).catch(e => { delete packs[id]; throw e; }); return packs[id].then(() => clips[f]); }
/* 唸完一句才唸下一句。換句時舊的會被打斷，turn 用來分辨是不是現在這一句 */
function sound(f, quiet, then) { au.pause(); const stop = hush, me = ++turn; hush = null; brief = /-b\d+$/.test(f); stop?.(); talking = !!f && !quiet; if (!talking) return; const next = () => { if (me !== turn) return; talking = false; if (then) return then(); if (later.length) sound(later.shift(), mute); }; au.onended = next; const go = u => { if (me !== turn) return; au.src = u; au.play().catch(next); }, p = clip(f); typeof p === 'string' ? go(p) : p.then(go, next); }
/* 任務打勾的重點：第一次正在唸別的就排隊，最多留最新的兩句，免得聽到時早就在做別的；再做一次時，剛好有空，或正在唸按鈕的旁白（brief），才提醒 */
function cue(f, again) { if (mute) return; if (!talking) sound(f, false); else if ((!again || brief) && !later.includes(f)) { later.push(f); if (later.length > 2) later.shift(); } }
function hook(id, inHall) {
  const real = LESSONS.find(l => l.id === id), l = real || PLAN.find(l => l.id === id), /* 準備中的課只有開場，看完回首頁 */ out = () => real ? lab(id) : home(), H = hookOf(id), s = { ...H.s }; D.hook ||= {}; setCh(l.at); st = { v: 'hook', les: id, hall: !!inHall }; show('hook'); head(l.title, H.t);
  const G = el('div', 'lg'), left = el('div', 'lpic'), pic = el('div', 'pic'), side = el('div', 'side'), say = el('p', 'say'), act = el('div', 'side'), r = el('div', 'two'); say.setAttribute('aria-live', 'polite');
  const bar2 = el('div', 'ptool'); bar2.hidden = true; left.append(pic, bar2); side.append(say, act, r); G.append(left, side); $('hook').replaceChildren(G);
  let now, after = out, guess; const speak = k => { now = k; voice(k && `h-${id}-${k}`); }, draw = (p, n) => pic.innerHTML = H.draw(s, p, n);
  const go = btn(r, 'line', '跳過開場', () => { if (!(id in D.hook)) { D.hook[id] = -1; save(); } after(); }), main = (x, f) => { go.className = 'go'; go.textContent = x; after = f; };
  const m = btn(r, 'line', '', () => { mute = !mute; try { localStorage.setItem(KEY + '-mute', mute ? '1' : '0'); } catch {} m.textContent = mute ? '打開旁白' : '關掉旁白'; speak(now); }); m.textContent = mute ? '打開旁白' : '關掉旁白';
  /* 拉桿：改狀態 s 的一個值，每動一下就重畫 */
  const slider = ([k, name, lo, hi, step, unit], upd, host = act) => { const g = el('div', 'ctl'), h = el('b', '', name), o = el('output'), w = el('div', 'drag'), a = el('input'); Object.assign(a, { type: 'range', min: lo, max: hi, step }); a.setAttribute('aria-label', name); h.append(o); g.append(h, w); host.append(g);
    const paint = () => { a.value = s[k]; const x = unit.call ? unit(s[k]) : unit && `${s[k]} ${unit}`; o.textContent = x; a.setAttribute('aria-valuetext', x || s[k]); }, set = x => { s[k] = +Math.min(hi, Math.max(lo, x)).toFixed(2); paint(); upd(); }; set.paint = paint;
    btn(w, '', '−', () => set(s[k] - step)).setAttribute('aria-label', name + '減少'); w.append(a); btn(w, '', '＋', () => set(s[k] + step)).setAttribute('aria-label', name + '增加'); a.oninput = () => set(+a.value); set(s[k]); if (host === act && act.querySelectorAll('input').length < 2) a.focus({ preventScroll: true }); return set; };
  /* 走到最後：可以去實驗、從頭再玩；從謎題館進來的還能接著玩下一個 */
  const finale = (f, x) => { main(real ? x || '去實驗找原因' : `回${bookOf(l.at).name}其他課`, f); const b = el('div', 'two again'); btn(b, 'line', '從頭再玩一次', () => hook(id, inHall)); if (inHall) { const n = puzzles[(puzzles.findIndex(l => l.id === id) + 1) % puzzles.length].id; btn(b, 'line', '玩下一個謎題', () => hook(n, true)); } act.append(b); };
  const back = (...l) => { const b = el('div', 'two'); l.forEach(([x, f]) => btn(b, 'line', x, f)); act.append(b); };
  /* 有透視的課，上面放分頁 */
  let page = 0, bar; const pages = [['ask', '先猜猜看', () => ask()], H.go && ['go', H.go[0].t, () => play(0)], H.lab && ['lab', H.lab.t, () => beam()], H.sum && ['sum', H.sum.t, () => sum()]].filter(Boolean); if (H.lab) { bar = el('div', 'pick tabs'); $('hook').prepend(bar); }
  const tabs = k => { page++; $('hook').dataset.p = k; bar?.replaceChildren(); if (bar) pages.forEach(([q, x, f], i) => btn(bar, 'chip', `${i + 1}. ${x}`, f).setAttribute('aria-pressed', q === k)); say.className = 'say'; pic.onclick = null; pic.style.cursor = ''; bar2.replaceChildren(); bar2.hidden = true; };
  const mine = () => guess >= 0 ? `你猜：${H.o[guess]}` : '你還沒猜。', verdict = () => guess >= 0 ? guess === H.a ? '你猜對了。' : '和你猜的不一樣。' : '', skip = () => { go.className = 'line'; go.textContent = '跳過開場'; after = out; }, leave = () => { if (!(id in D.hook)) { D.hook[id] = -1; save(); } out(); };
  /* 1 下注 */
  function ask() { tabs('ask'); act.replaceChildren(); skip(); put(say, H.q); draw(0); speak('q'); H.o.forEach((x, i) => btn(act, 'opt', x, () => { D.hook[id] = guess = i; save(); H.go ? play(0) : beam(); })); }
  ask();
  /* 2 動手：拉到看見結果，才出現下一步。最後一段才說猜得對不對 */
  function play(i) { tabs('go'); const g = H.go[i], last = i === H.go.length - 1, here = page; let seen = false; speak(''); Object.assign(s, H.s, g.set); put(say, g.do); act.replaceChildren(el('p', '', mine())); skip();
    const [k, , lo, hi] = g.c, set = slider(g.c, () => { draw(1, i + 1); if (seen || !g.done(s)) return; seen = true; put(say, (last ? verdict() : '') + g.r); act.append(el('p', 'why', g.ask || H.why)); if (last && !H.lab) finale(leave, g.next); else main(g.next || '去實驗找原因', last ? beam : () => play(i + 1)); speak(g.id || `g${i + 1}`); });
    /* 自動拉到底：學生一碰拉桿就停 */
    if (g.auto) { const b = el('div', 'two'); act.append(b); btn(b, 'line', g.auto, () => { let v = s[k] >= hi ? lo : s[k], then = 0; const walk = n => { if (page !== here || !pic.isConnected || !pic.offsetParent || Math.abs(s[k] - v) > .02) return; if (then) set(v = +Math.min(hi, v + (hi - lo) * Math.min(.1, (n - then) / 1000) / 5).toFixed(2)); then = n; if (v < hi) requestAnimationFrame(walk); }; set(v); requestAnimationFrame(walk); }); }
    if (i) back(['上一步', () => play(i - 1)]); }
  /* 自由操作的課：光點一直跑，拉拉桿只重畫圖，不會中斷光點。離開這一頁就停 */
  function run(slow, from = 0) { const here = page, L = H.lab; let last = 0; run.t = from; run.on = !calm.matches || !!slow; run.slow = !!slow;
    const step = n => { if (here !== page || !pic.isConnected || !pic.offsetParent) return; if (last && run.on) { run.t += Math.min(.1, (n - last) / 1000) * (run.slow ? .6 : 1); if (run.t >= L.len) { run.t = 0; run.slow = false; } H.tick(pic, s, run.t); run.step?.(); } last = n; requestAnimationFrame(step); }; requestAnimationFrame(step); }
  /* 點圖也能玩的課，換算成圖上的座標。鍵盤用按鈕做一樣的事 */
  function tap(wake) { const f = H.lab?.tap; pic.onclick = f ? e => { const b = pic.getBoundingClientRect(), v = pic.querySelector('svg').viewBox.baseVal; f(s, (e.clientX - b.left) / b.width * v.width, (e.clientY - b.top) / b.height * v.height); wake?.(); } : null; pic.style.cursor = f ? 'pointer' : ''; }
  function beam() { tabs('lab'); say.className = 'say hold'; let told; /* 高度固定，拉的時候拉桿才不會跳 */ Object.assign(s, H.s); const L = H.lab, thing = L.move || '光束', done = L.todo.map(() => false), seen = L.todo.map(() => 0), ul = el('ul', 'todo'), marks = L.todo.map(([x]) => { const e = el('li', '', x); ul.append(e); return e; }), tools = el('div', 'pick'), check = () => { const x = L.say?.(s); if (x && x !== told) put(say, told = x); L.todo.forEach(([x, ok, , tip, now = ok], i) => { const f = `h-${id}-t${i + 1}`, t = performance.now(), on = now(s); if (!done[i] && ok(s)) { done[i] = true; marks[i].className = 'd new'; marks[i].setAttribute('aria-label', x + '，完成'); if (tip) { const e = el('p', 'tip', tip); btn(e, '', '再聽一次', () => { later.length = 0; sound(f); }); marks[i].append(e); cue(f); } } else if (tip && done[i] && on && t - seen[i] > 2500) { marks[i].classList.remove('new'); void marks[i].offsetWidth; marks[i].classList.add('new'); cue(f, true); } if (on) seen[i] = t; }); if (L.tool) paintTool(); }, upd = () => { draw(2); paintPick(); check(); };
    /* 按鈕的旁白（內容在 tips.js）：按下去就說要看哪裡，同一句也寫在畫面上。要在重畫之前呼叫，任務打勾的重點才會排在後面 */
    const look = el('div', 'look'), tell = (k, on = true) => { const i = on ? tipAt(k) : -1; if (i < 0) return; const f = `b${i + 1}`; look.replaceChildren(el('p', '', TIPS[id][i][1])); btn(look, '', '再聽一次', () => { later.length = 0; sound(`h-${id}-${f}`); }); speak(f); };
    /* 會跟著狀態變的選項：內容變了才重建，不然只改亮起來的那一個，按鈕才不會失去焦點 */
    const wake = () => { if (!busy && !run.on) hold.click(); }, picks = el('div', 'side'), stuck = el('button', 'chip'); let sig = [], tset = [], busy; stuck.type = 'button'; const pin = () => stuck.textContent = `圖固定：${left.classList.contains('free') ? '關' : '開'}`; pin(); stuck.onclick = () => { left.classList.toggle('free'); pin(); };
    const paintPick = () => { if (!L.groups || busy) return; const g = L.groups(s), k = JSON.stringify(g.map(([a, b, c]) => [a, b, c])); if (k !== sig[0]) { sig[0] = k; busy = true; picks.replaceChildren(...g.map(([key, name, list, tip]) => { const d = el('div', 'grp'); if (list.c) { d.set = slider(list.c, () => { L.set?.(s, key); upd(); wake(); }, d); return d; } const row = el('div', 'pick'); d.append(el('b', '', name), row); list.forEach(([v, x]) => { const b = btn(row, 'chip', x, () => { if (key) s[key] = v; else s[v] = !s[v]; L.set?.(s, key); tell(key ? `${key}:${v}` : v, key || s[v]); upd(); wake(); }); b.lit = () => key ? s[key] === v : !!s[v]; }); if (tip) d.append(el('small')); return d; })); busy = false; } picks.querySelectorAll('.chip').forEach(b => b.setAttribute('aria-pressed', b.lit())); [...picks.children].forEach((d, i) => { d.set?.paint(); if (g[i]?.[3]) d.lastChild.textContent = g[i][3]; }); L.todo.forEach(([, , when], i) => marks[i].hidden = !!when && !when(s)); };
    const paintTool = () => { const l = L.tool(s), k = JSON.stringify(l.map(i => i.c ? i.c[0] : 1)); if (k !== sig[1]) { sig[1] = k; const row = el('div', 'two'); tset = []; bar2.replaceChildren(); bar2.hidden = false; l.forEach((i, n) => { if (i.c) tset[n] = slider(i.c, upd, bar2); else { const b = btn(row, 'line', '', () => { const i = L.tool(s)[n]; tell(i.x); i.f(); upd(); wake(); }); tset[n] = { paint: i => { if (b.textContent !== i.x) b.textContent = i.x; b.className = i.main ? 'go act' : 'line'; } }; } }); row.append(stuck); bar2.append(row); } l.forEach((i, n) => tset[n]?.paint(i)); };
    act.replaceChildren(el('p', '', mine())); if (TIPS[id]) { look.append(el('p', 'hint', '按任何一個按鈕，我會告訴你要看哪裡。')); act.append(look); } L.start?.(s); upd(); if (L.act) { const w = el('div', 'two'); btn(w, 'go act', L.act[0], () => { tell(L.act[0]); L.act[1](s); sync(); upd(); if (!run.on) hold.click(); }); L.btns?.forEach(([x, f]) => btn(w, 'line', x, () => { tell(x); f(s); upd(); if (!run.on) hold.click(); })); if (L.flip) { const [k, x, y] = L.flip, f = btn(w, 'line', s[k] ? y : x, () => { s[k] = !s[k]; f.textContent = s[k] ? y : x; f.setAttribute('aria-pressed', s[k]); tell(k, s[k]); upd(); if (!run.on) hold.click(); }); } act.append(w); } tap(() => { if (!run.on) hold.click(); }); if (L.groups) act.append(picks); L.cs.forEach(c => slider(c, upd));
    /* 分步：動畫跑到哪一步，就亮哪一步、換說明；也可以直接跳過去 */
    run.step = L.live ? check : null; if (L.steps) { const w = el('div', 'pick'); let at = -1; const bs = L.steps.map(([x, t], i) => btn(w, 'chip', `${i + 1}. ${x}`, () => { run.t = t; H.tick(pic, s, t); run.step(); speak(`s${i + 1}`); })); act.append(w); run.step = () => { const n = L.steps.findLastIndex(x => run.t >= x[1]); if (n === at) return; at = n; put(say, L.steps[n][2]); bs.forEach((b, i) => b.setAttribute('aria-pressed', i === n)); }; }
    const chips = L.tog.map(([k, x]) => [k, btn(tools, 'chip', x, () => { s[k] = !s[k]; sync(); tell(k, s[k]); upd(); H.tick(pic, s, run.t); })]), sync = () => chips.forEach(([k, b]) => b.setAttribute('aria-pressed', !!s[k])), b = el('div', 'two'); sync();
    const hold = el('button', 'line', ''); hold.type = 'button'; const paintHold = () => hold.textContent = (run.on ? '暫停' : '播放') + thing; hold.onclick = () => { run.on = !run.on; paintHold(); };
    if (L.slowmo) { const m = btn(b, 'line', '慢動作', () => { run.slow = !run.slow; m.textContent = run.slow ? '正常速度' : '慢動作'; if (run.slow) speak('r2'); }); }
    else btn(b, 'line', '慢慢重播', () => { L.on.forEach(k => s[k] = true); sync(); upd(); page++; run(true); paintHold(); speak('r2'); });
    b.append(hold);
    act.append(tools, b); if (L.todo.length) act.append(el('h2', '', '試試看'), ul); if (H.sum) main('看重點，做會考題', sum); else { act.append(el('p', 'why', H.why)); finale(leave); } speak('r1'); run(false, calm.matches && L.len ? L.len - .5 : 0); paintHold(); run.step?.(); }
  const tipAt = k => TIPS[id]?.findIndex(([m, , when]) => m.split('|').includes(k) && (!when || when(s))) ?? -1;
  function sum() { tabs('sum'); run.step = null; Object.assign(s, H.s, H.end); H.lab.start?.(s); draw(H.sum.pic ?? 2); run(); tap(); const S = H.sum; put(say, verdict() + S.say); const ul = el('ul', 'pts'); const items = S.p.map(([h, x], i) => { const e = el('li'), d = PICS[id]?.[i], b = el('div', 'two'); e.append(el('b', '', h)); if (d) { const f = el('div'); f.innerHTML = pointPic(d, `p${i}-`); e.append(f); } e.append(el('p', '', x), b); const y = btn(b, 'line', '聽這一點', () => y.textContent === '停止' ? voice('') : read(i)); ul.append(e); return [e, y]; });
    /* 唸到哪一點，就亮哪一點；依序播放時會捲到那一點 */
    const all = btn(act, 'line', '依序播放重點', () => all.textContent === '停止播放' ? voice('') : read(0, true)), read = (i, on) => { const [e, y] = items[i]; later.length = 0; sound(`h-${id}-p${i + 1}`, false, () => { hush?.(); hush = null; if (on && items[i + 1]) read(i + 1, true); }); e.classList.add('on'); y.textContent = '停止'; if (on) { all.textContent = '停止播放'; e.scrollIntoView({ block: 'nearest', behavior: calm.matches ? 'auto' : 'smooth' }); } hush = () => { e.classList.remove('on'); y.textContent = '聽這一點'; all.textContent = '依序播放重點'; }; };
    act.replaceChildren(all, ul); if (S.view) { const v = el('div', 'pick'); act.prepend(v); const bs = S.view.map(([k, x]) => btn(v, 'chip', x, () => { s.view = k; draw(S.pic); show(); const i = tipAt(`view:${k}`); if (i >= 0) { put(say, TIPS[id][i][1]); speak(`b${i + 1}`); } })), show = () => bs.forEach((b, i) => b.setAttribute('aria-pressed', S.view[i][0] === s.view)); show(); } [S.quiz].flat().forEach((Q, n, all) => { const f = el('p', 'say'); f.hidden = true; f.setAttribute('aria-live', 'polite'); act.append(el('h2', '', (all.length > 1 ? `${n + 1}. ` : '') + Q.q)); if (Q.fig) { const g = el('div'); g.innerHTML = Q.fig; act.append(g); } const bs = Q.o.map((x, i) => btn(act, 'opt', x, () => { bs.forEach((b, j) => b.classList.toggle('pickd', j === i)); f.hidden = false; f.className = i === Q.a ? 'say ok' : 'say no'; put(f, i === Q.a ? Q.yes : Q.no); })); /* 看圖選答案：每個選項前面放一張小圖 */ Q.pics?.forEach((x, i) => { bs[i].classList.add('pic'); bs[i].insertAdjacentHTML('afterbegin', x); }); act.append(f); });
    act.append(el('p', 'why', H.why)); finale(leave); speak('x1'); top(); }
  top();
}
/* 重點頁的小圖。漸層代號要改名才不會互相抓錯；系統設定少一點動畫時，拿掉會動的部分 */
const pointPic = ([b, alt], pre) => { const x = `<svg viewBox="0 0 400 200" role="img" aria-label="${alt}">${b}</svg>`.replaceAll('hk-', pre); return calm.matches ? x.replace(/<animate[^>]*\/>/g, '') : x; };
/* 過關時揭曉開場的謎底 */
function answerKey(id) { const H = hookOf(id), i = D.hook?.[id]; if (!H) return ''; const b = el('div', 'hkey'), p = el('div', 'pic'), z = { ...H.s, ...H.end, still: true }; /* 漸層代號要改名，不然會抓到藏起來的開場畫面 */ p.innerHTML = H.draw(z, H.sum?.pic ?? (H.lab ? 2 : 1), H.go?.length).replaceAll('hk-', 'he-'); b.append(p, el('h2', '', H.t)); if (i >= 0) b.append(el('small', '', `你一開始猜「${H.o[i]}」${i === H.a ? '，猜對了' : ''}`)); b.append(el('p', '', H.key)); return b; }
/* 實驗畫面：大圖、拉桿和任務。做完任務不算進完成度，只打勾 */
function lab(id, go) {
  const l = LESSONS.find(l => l.id === id), L = LABS[l.lab], first = !(id in (D.lab ||= {})); setCh(l.at); st = { v: 'lab', les: id, go }; show('lab'); head(`${l.title}　實驗`, L.t); D.lab[id] ||= 0; if (first) save();
  const B = $('lab'), G = el('div', 'lg'), left = el('div', 'lpic'), pic = el('div', 'pic'), side = el('div', 'side'), ctl = el('div', 'ctls'), say = el('p', 'say'), ul = el('ul', 'todo'), r = el('div', 'two'); say.setAttribute('aria-live', 'polite'); left.append(pic); side.append(el('p', '', L.d), ctl, say, el('h2', '', '試試看'), ul, r); G.append(left, side); B.replaceChildren(G);
  const marks = L.todo.map(([x]) => { const e = el('li', '', x); ul.append(e); return e; }), paintTodo = () => marks.forEach((e, i) => { const d = D.lab[id] >> i & 1; e.className = d ? 'd' : ''; e.setAttribute('aria-label', L.todo[i][0] + (d ? '，完成' : '')); });
  mount(l.lab, {}, pic, ctl, say, s => { let m = D.lab[id]; L.todo.forEach(([, ok], i) => { if (ok(s)) m |= 1 << i; }); if (m !== D.lab[id]) { const add = m & ~D.lab[id]; D.lab[id] = m; save(); paintTodo(); marks.forEach((e, i) => e.classList.toggle('new', !!(add >> i & 1))); } });
  btn(r, 'go', begun(l, 'base') ? '繼續上課' : '開始上課', () => start(id, 'base')); if (HOOKS[id]) btn(r, 'line', '看開場', () => hook(id)); btn(r, 'line', '回首頁', home); paintTodo(); top();
}
function board(b, cap, eq) {
  put($('cap'), cap || ''); put($('eq'), eq || ''); const P = $('pic'); P.replaceChildren();
  if (!b) { P.className = 'none'; return; } P.className = ''; const pic = el('div', 'pic'); P.append(pic);
  if (b.t === 'pic') { pic.innerHTML = still(b.id, b.s, 'q-'); return; }
  const c = el('div', 'ctls'), s = el('p', 'say'); P.append(c, s); mount(b.id, b.s, pic, c, s);
}
const weak = () => Object.keys(SK).filter(k => D.sk[k]?.miss > 0).sort((a, b) => D.sk[b].miss - D.sk[a].miss);

/* 首頁一次看一節；考前複習預設也是這一節 */
/* 冊、章、節的清單在 books.js。每課的 bk 是冊、ch 是節；at 是「冊/節」 */
const CH = BOOKS.flatMap(b => b.secs.map(([c, x]) => [b.id + '/' + c, x])).filter(k => LESSONS.some(l => l.at === k[0]));
const BKS = BOOKS.filter(b => CH.some(k => bkOf(k[0]) === b.id)), bookOf = c => BOOKS.find(b => b.id === bkOf(c));
/* 檔案是分批寫的，這裡照課本順序排好，「下一課」才會接對 */
{ const o = c => CH.findIndex(k => k[0] === c); LESSONS.sort((a, b) => o(a.at) - o(b.at)); }
/* 首頁還會列出準備中的課（plan.js）；其他畫面只看做好的課 */
const SOON = PLAN.filter(p => !LESSONS.some(l => l.id === p.id)), HC = BOOKS.flatMap(b => b.secs.map(([c, x]) => [b.id + '/' + c, x])).filter(k => [...LESSONS, ...SOON].some(l => l.at === k[0])), HB = BOOKS.filter(b => HC.some(k => bkOf(k[0]) === b.id));
const chapsOf = (b, C = CH) => [...new Set(C.filter(k => bkOf(k[0]) === b).map(k => secOf(k[0])[0]))], inN = (b, n, C = CH) => C.filter(k => bkOf(k[0]) === b && secOf(k[0])[0] === n);
let ch = '2a/1-1'; try { let c = localStorage.getItem(KEY + '-ch'); if (c && !c.includes('/')) c = '2a/' + c; if (HC.some(k => k[0] === c)) ch = c; } catch {}
const setCh = c => { if (c === ch) return; ch = c; if (inCh(c).length) { F.bk = bkOf(c); F.les = inCh(c); } try { localStorage.setItem(KEY + '-ch', c); } catch {} };
/* ---- 完成度 ----
   一個觀念算懂：答對至少 2 題，而且錯過的都補回來。基礎（或進階）的每個觀念一格，最後驗收一格；驗收過關才是 100%。
   課、節、章、冊的完成度只看基礎，進階另外標。 */
const knows = k => D.sk[k]?.ok >= 2 && !D.sk[k].miss;
/* 百分比：過關是 100%；還沒過關就看懂了幾個觀念，驗收也算一格 */
const pct = l => passed(l) ? 100 : Math.round(l.base.filter(knows).length / (l.base.length + 1) * 100), avg = L => Math.floor(L.reduce((s, l) => s + pct(l), 0) / L.length);
const passed = (l, lv = 'base') => !!D.done[l.id + lv], begun = (l, lv) => !passed(l, lv) && l[lv].some(knows);
const tick = x => { const e = el('span', 'mk', x || '✓'); if (!x) { e.setAttribute('role', 'img'); e.setAttribute('aria-label', '完成'); } return e; };
/* ---- 生活謎題館：把有開場的課集中在一頁，隨時可以重玩。新增開場後會自動出現，不用改這裡 ---- */
const puzzles = [...LESSONS, ...SOON].filter(l => HOOKS[l.id]), played = l => D.hook?.[l.id] >= 0;
let sceneNo = 0; const scene = id => { const H = hookOf(id), e = el('span', 'scene'), pre = `hl${++sceneNo}-`; e.setAttribute('aria-hidden', 'true'); e.innerHTML = H.draw({ ...H.s }, 0).replaceAll('hk-', pre).replace('<svg ', '<svg preserveAspectRatio="xMidYMid slice" '); return e; };
/* 首頁的入口，先放還沒玩過的三張圖 */
function door() {
  const b = $('door'), t = el('span', 'dt'), p = el('span', 'dp'), n = puzzles.filter(played).length; b.hidden = !puzzles.length;
  t.append(el('b', '', '生活謎題館'), el('span', '', `${puzzles.length} 支互動影片，先猜再動手，每一支都可以一直重玩。`), el('small', '', n ? `玩過 ${n}／${puzzles.length}` : '從這裡開始玩'));
  p.append(...[...puzzles].sort((x, y) => played(x) - played(y)).slice(0, 3).map(l => scene(l.id))); b.replaceChildren(t, p); b.onclick = () => hall();
}
function hall(id) {
  st = { v: 'hall' }; show('hall'); head('生活謎題館', '挑一個生活謎題，先猜再動手'); const G = $('hall'), n = puzzles.filter(played).length; let at;
  G.replaceChildren(el('p', '', `每一支都可以一直重玩，猜錯也沒關係。${n ? `你玩過 ${n} 支，共 ${puzzles.length} 支。` : ''}`));
  const g = el('div', 'hg'); G.append(g);
  for (const l of puzzles) { const b = btn(g, 'hc', '', () => hook(l.id, true)), t = el('span', 'ht'); t.append(el('b', '', HOOKS[l.id].t), el('small', '', `${HB.length > 1 ? BOOKS.find(b => b.id === l.bk).name : ''}第 ${l.ch[0]} 章　${l.ch} ${l.title}`)); if (played(l)) t.append(tick('✓ 玩過，再玩一次')); b.append(scene(l.id), t); if (l.id === id) at = b; }
  if (at) { at.scrollIntoView({ block: 'center' }); at.focus({ preventScroll: true }); } else top();
}
/* ---- 會考題（內容在 cap.js）：課裡是「會考挑戰」，首頁是「會考專區」，兩邊用同一批題目和紀錄。不算進完成度 ---- */
const LV = { base: '基礎', adv: '進階', cap: '會考挑戰' }, capOk = k => D.sk[k]?.ok > 0 && !D.sk[k].miss, capN = c => CAPS.filter(k => SK[k].cap.ch === c).length;
const capRef = k => `${SK[k].cap.y} 年第 ${SK[k].cap.n} 題`, capErr = k => { const e = SK[k].cap.err; return e == null ? '' : `原題每 100 人約有 ${Math.round(e * 100)} 人答錯`; }, capFrom = k => `參考 ${SK[k].cap.y} 年會考第 ${SK[k].cap.n} 題改寫。${capErr(k) && capErr(k) + '。'}`;
/* 考前複習的加權：越多人錯、那一章越常考，越容易排到。沒有錯誤率的用中間值 */
const capWt = k => { const c = SK[k].cap; return c ? (c.err ?? .4) + capN(c.ch) / 20 : 0; };
const Z = { ch: 'all', by: 'err' };
function capDoor() { const n = CAPS.filter(capOk).length, b = $('capdoor'); b.replaceChildren(el('b', '', '會考專區'), el('span', '', `${CAPS.length} 題參考 111 到 115 年會考改寫，可以先練最多人錯的。`), el('small', '', n ? `答對 ${n}／${CAPS.length}` : '從這裡開始練')); b.onclick = () => zone(); }
function zone() {
  st = { v: 'zone' }; show('zone'); head('會考專區', '挑一題，或讓我排 10 題'); const G = $('zone'), lesOf = k => LESSONS.find(l => l.id === SK[k].cap.les), at = k => CH.findIndex(c => c[0] === lesOf(k).at), e = k => SK[k].cap.err ?? -1;
  const paint = () => { const L = CAPS.filter(k => Z.ch === 'all' || SK[k].cap.ch === Z.ch).sort({ err: (a, b) => e(b) - e(a), freq: (a, b) => capN(SK[b].cap.ch) - capN(SK[a].cap.ch) || e(b) - e(a), book: (a, b) => at(a) - at(b), year: (a, b) => SK[b].cap.y - SK[a].cap.y || SK[a].cap.n - SK[b].cap.n }[Z.by]), left = L.filter(k => !capOk(k)), go = (left.length ? left : L).slice(0, 10);
    const row = (name, items, key) => { const d = el('div', 'zf'), w = el('div', 'pick'); d.setAttribute('role', 'group'); d.setAttribute('aria-label', name); d.append(el('b', '', name), w); items.forEach(([v, x], i) => btn(w, 'chip', x, () => { Z[key] = v; paint(); G.querySelectorAll('.zf')[key === 'ch' ? 0 : 1].querySelectorAll('.chip')[i].focus(); }).setAttribute('aria-pressed', Z[key] === v)); return d; };
    G.replaceChildren(el('p', '', '題目參考會考考過的觀念，換了情境和數字。答錯的，等一下會再出一題類似的。'), row('範圍', [['all', `全部 ${CAPS.length} 題`], ...[...new Set(LESSONS.map(l => l.ch[0]))].filter(capN).map(c => [c, `第 ${c} 章 ${capN(c)} 題`])], 'ch'), row('順序', [['err', '最多人錯'], ['freq', '最常考的章'], ['book', '照課本'], ['year', '照年份']], 'by'));
    const start = btn(G, 'go', left.length ? `練前面 ${go.length} 題還沒答對的` : `再練一次前面 ${go.length} 題`, () => run(go, 0, true)); start.style.justifySelf = 'start';
    const u = el('ul', 'zl'); L.forEach(k => { const li = el('li'), b = btn(li, 'zq', '', () => run([k], 0, true)), t = el('span'), s = D.sk[k], c = SK[k].cap; t.append(el('b', '', SK[k].name), el('small', '', `參考 ${capRef(k)}　${lesOf(k).ch} ${lesOf(k).title}`)); if (capOk(k)) t.lastChild.append(tick('✓ 答對了')); else if (s?.n) t.lastChild.append(el('span', 'zr', '還要再練')); b.append(t); if (c.err != null) { const m = el('span', 'ze'), i = el('i'), z = el('span', 'meter'); i.style.width = c.err * 100 + '%'; z.append(i); z.setAttribute('aria-hidden', 'true'); m.append(el('small', '', `原題 ${Math.round(c.err * 100)}% 答錯`), z); b.append(m); } u.append(li); });
    G.append(u, el('small', '', '答錯率是原題的全國數字，改寫後的難度會有一點不同。')); };
  paint(); top();
}
function home() {
  const B = bookOf(ch), n0 = secOf(ch)[0];
  st = { v: 'home' }; show('home'); head(`${B.name}理化 第 ${n0} 章`, B.chaps[n0]);
  const chip = (box, items, on, go) => $(box).replaceChildren(...items.map(([v, x], i) => { const b = el('button', 'chip', x); b.type = 'button'; b.setAttribute('aria-pressed', on(v)); const mine = l => box === 'books' ? l.bk === v : box === 'tabs' ? l.at === v : l.bk === B.id && l.ch[0] === v; if (!SOON.some(mine) && LESSONS.filter(mine).every(l => passed(l))) b.append(tick()); b.onclick = () => { go(v); home(); $(box).children[i].focus(); }; return b; }));
  $('books').hidden = HB.length < 2; chip('books', HB.map(b => [b.id, b.name]), v => v === B.id, v => { if (v !== B.id) setCh(HC.find(k => bkOf(k[0]) === v)[0]); });
  chip('chaps', chapsOf(B.id, HC).map(n => [n, `第 ${n} 章`]), n => n === n0, n => { if (n !== n0) setCh(inN(B.id, n, HC)[0][0]); });
  chip('tabs', inN(B.id, n0, HC).map(([c, x]) => [c, `${secOf(c)} ${x}`]), c => c === ch, setCh);
  $('cards').replaceChildren(...LESSONS.filter(l => l.at === ch).map((l, i) => { const c = el('article'), th = el('div', 'th'); th.innerHTML = still(l.lab, { q: 1 }, i + '-');
    const t = el('div', 'ti'); t.append(el('h2', '', `${i + 1}. ${l.title}`)); if (passed(l)) t.append(tick('✓ 完成')); c.append(th, t, el('p', '', l.note)); if (HOOKS[l.id]) btn(c, 'opt tease', `${D.hook?.[l.id] >= 0 ? '再看一次' : '先猜猜看'}：${HOOKS[l.id].t}`, () => hook(l.id)); const r = el('div', 'two');
    btn(r, 'line', '玩實驗', () => enter(l.id)); btn(r, 'go', passed(l, 'base') ? '基礎 ✓' : begun(l, 'base') ? '繼續基礎' : '基礎', () => l.id in (D.lab ||= {}) || begun(l, 'base') || passed(l) ? start(l.id, 'base') : enter(l.id)); btn(r, 'line', passed(l, 'adv') ? '進階 ✓' : begun(l, 'adv') ? '繼續進階' : '進階', () => start(l.id, 'adv')); c.append(r); if (l.cap) { if (passed(l)) btn(c, 'line capgo', passed(l, 'cap') ? '會考挑戰 ✓' : `會考挑戰 ${l.cap.length} 題`, () => start(l.id, 'cap')); else c.append(el('small', '', `基礎過關後，有 ${l.cap.length} 題會考挑戰`)); } return c; }));
  /* 準備中的課只說會學什麼，沒有可以按的東西 */
  const k0 = $('cards').children.length; $('cards').append(...SOON.filter(p => p.at === ch).map((p, i) => { const c = el('article', 'soon'), t = el('div', 'ti'); t.append(el('h2', '', `${k0 + i + 1}. ${p.title}`), el('span', 'mk wait', HOOKS[p.id] ? '題目準備中' : '準備中')); c.append(t, el('p', '', p.note)); if (HOOKS[p.id]) btn(c, 'opt tease', '先猜猜看：' + HOOKS[p.id].t, () => hook(p.id)); else [['先猜猜看', p.ask], ['動手玩', p.lab]].forEach(([a, b]) => { const e = el('p'); e.append(el('b', '', a + '：'), b); c.append(e); }); return c; }));
  door(); capDoor(); $('hi').hidden = !isFun(); if (isFun()) { FUN.cat($('hicat'), ''); $('hitext').textContent = FUN.hello(D.fun, weak().length); }
  const w = weak(); $('weak').textContent = w.length ? `還不穩的觀念：${w.slice(0, 3).map(k => SK[k].name).join('、')}` : D.log.length ? '錯過的觀念都補起來了。' : '還沒有錯題。'; top();
}

/* ---- 上課 ---- */
const les = () => LESSONS.find(l => l.id === st.les), track = () => les()[st.lv];
/* 上到一半離開：從第一個還沒懂的觀念接著上；都懂了就直接驗收。過關的課再按一次是從頭練 */
function start(id, lv) { const l = LESSONS.find(l => l.id === id), k = l[lv].findIndex(k => !(lv === 'cap' ? capOk : knows)(k)); setCh(l.at); st = { v: 'work', mode: 'learn', les: id, lv, pos: D.done[id + lv] || lv === 'cap' && k < 0 ? 0 : k < 0 ? l[lv].length : k, taught: false, exam: 0, stack: [], seen: [] }; next(); }
function next() {
  let q, kind;
  if (st.mode === 'review') { if (st.i >= st.plan.length || st.end && Date.now() >= st.end) return finish(); q = make(st.plan[st.i], st.seen); kind = 'review'; }
  else {
    while (st.stack.length && !st.stack.at(-1).need) st.stack.pop();
    const T = track(), s = st.stack.at(-1);
    if (s) { q = make(s.sk, st.seen); kind = 'fix'; }
    else if (st.lv === 'cap') { if (st.pos >= T.length) return finish(); q = make(T[st.pos], st.seen); kind = 'cap'; }
    else if (st.pos < T.length) { const k = T[st.pos]; if (!st.taught) { q = { ...TEACH[k], sk: k }; kind = 'teach'; } else { q = make(k, st.seen); kind = 'check'; } }
    else if (st.exam < T.length) { q = make(T[st.exam], st.seen); kind = 'exam'; }
    else return finish();
  }
  st.seen = [q.u || q.p, ...st.seen].slice(0, 12);
  const say = kind === 'teach' ? q.say : [{ fix: st.stack.at(-1)?.back ? `先退回一步，把「${SK[q.sk].name}」弄穩。` : `再練一題「${SK[q.sk].name}」。`, check: '換一題，這次自己來。答對就到下一步。', exam: `驗收第 ${st.exam + 1} 題，沒有提示。`, review: '先自己想，卡住了可以按提示。', cap: st.redo === st.pos ? '換一題類似的，再試一次。' : '先自己想，卡住了可以按提示。' }[kind]]; if (SK[q.sk].cap) say.unshift(capFrom(q.sk));
  const pos = st.mode === 'learn' ? { teach: `第 ${st.pos + 1} 步，共 ${track().length} 步`, check: `第 ${st.pos + 1} 步的確認題`, fix: '補練，答對就回到剛才的地方', exam: `驗收 ${st.exam + 1}／${track().length}`, cap: `會考挑戰第 ${st.pos + 1} 題，共 ${track().length} 題` }[kind] : SK[q.sk].cap ? '會考題' : SK[q.sk].adv ? '進階' : '基礎';
  Object.assign(st, { q, kind, posText: pos, ok: null, alt: 0, t0: Date.now(), log: say.map(x => ['say', x]) });
  if (kind === 'fix' && !SK[q.sk].pre) { st.log.push(['say', q.hint[0]]); st.alt = 1; }
  paint(1); top();
}
function paint(fresh) {
  const q = st.q; show('work'); FUN.cat($('cat'), !isFun() || st.ok == null ? '' : st.ok ? 'joy' : 'think');
  head(st.mode === 'review' ? `${st.cap ? '會考專區' : '考前複習'}　第 ${st.i + 1} 題，共 ${st.plan.length} 題` : `${les().title}　${LV[st.lv]}`, q.p);
  const shown = st.ok != null; board(shown ? q.b2 || q.b : q.b, shown ? q.cap2 || (q.b2 ? '動手拉一拉，對一次' : '正解') : q.cap || (q.b?.t === 'lab' ? '先動手拉拉看' : q.kind === 'num' ? '先在紙上算' : '先想一想，再選'), shown ? q.eq2 || q.show : q.eq || '');
  $('name').textContent = SK[q.sk].name;
  const T = st.mode === 'learn' ? track() : null;
  $('pos').textContent = st.posText;
  $('steps').replaceChildren(...(T ? [...T.map((k, i) => { const e = el('span', i < st.pos ? 'd' : i === st.pos ? 'n' : '', SK[k].name); return e; }), ...(st.lv === 'cap' ? [] : [el('span', st.pos >= T.length ? 'n' : '', '驗收')])] : []));
  if (st.end) { const tick = () => { const s = Math.max(0, Math.round((st.end - Date.now()) / 1000)); $('left').textContent = s ? `剩 ${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')}` : '時間到，做完這題就好'; }; tick(); clock = setInterval(tick, 1000); }
  talk(fresh);
}
function talk(fresh) {
  const q = st.q, A = $('ask'), H = $('help'), old = fresh ? 0 : $('log').children.length; unlock(); BC.toggle('haspic', $('pic').className !== 'none'); A.replaceChildren(); H.replaceChildren();
  $('log').replaceChildren(...st.log.map(([c, x], k) => { const e = el('div', c, x); if (k < old) e.style.animation = 'none'; return e; }));
  let first;
  if (st.ok != null) {
    const p = st.stack.at(-1), label = st.mode === 'review' ? st.i >= st.plan.length ? '看結果' : '下一題' : st.ok ? '繼續' : p?.back ? `退回一步：${SK[p.sk].name}` : '再練一題';
    first = btn(A, 'go', label, next); first.style.justifySelf = 'start';
  } else if (q.kind === 'opt') q.opts.forEach((x, k) => btn(A, 'opt', x, () => answer(k, x)));
  else {
    const f = el('form'), a = el('input'), tip = el('p', 'tip'); a.id = 'ans1'; a.autocomplete = 'off'; a.inputMode = q.sk === 't2' ? 'text' : 'decimal'; a.setAttribute('aria-label', '你的答案');
    f.append(el('span', '', '答案：'), a); if (q.unit) f.append(el('span', '', q.unit)); f.append(el('button', 'go', '送出'), tip);
    const norm = () => a.value.normalize('NFKC').replace(/[−–—ー]/g, '-').replace(/[\s,]/g, '');
    f.onsubmit = e => { e.preventDefault(); const v = norm(), m = v.match(/^([-+]?(?:\d+\.?\d*|\.\d+))(?:\/(\d+))?$/); if (!m || m[2] && !+m[2]) { tip.textContent = '請填數字，例如 3 或 2.5。'; a.focus(); return; } answer(m[2] ? m[1] / m[2] : +m[1], M(v) + (q.unit ? ' ' + q.unit : '')); };
    A.append(f); first = a;
  }
  if (st.ok == null) {
    if (st.kind !== 'exam' && st.alt < q.hint.length) btn(H, '', st.alt ? '還是不懂，再換一種' : st.kind === 'teach' ? '看不懂，換個講法' : '給我提示', () => { st.log.push(['say', q.hint[st.alt++]]); talk(); });
    btn(H, '', '我不會，教我', () => answer(null, '我不會'));
  }
  H.hidden = !H.children.length;
  if (first && !PHONE.matches) first.focus({ preventScroll: true }); else if (!fresh) A.scrollIntoView({ block: 'nearest' });
}
function answer(v, text) {
  const q = st.q, right = v !== null && (key(v) === key(q.a) || q.kind === 'num' && !!q.near && Math.abs(v - q.a) <= q.near); st.log.push(['me', text]); st.ok = right; const sec = (Date.now() - st.t0) / 1000; D.fun.last = Date.now(); record(q, right, text);
  /* 活潑版先說一句看情況的話，再講解；素面版只有講解 */
  const said = FUN.cheer(st, q, right, v, sec), word = isFun() ? said : '';
  if (right) st.log.push(['say ok', word ? `${word}\n${q.ok}` : (q.kind !== 'opt' && !/^對/.test(q.ok) ? '對。' : '') + q.ok]);
  else st.log.push(['say no', v === null ? word || '沒關係，我們一起看。' : word ? word + (q.no[key(v)] ? '\n' + q.no[key(v)] : '') : q.no[key(v)] || '還不對。'], ['say', `答案是「${q.show}」。\n${q.ok.replace(/^對[，。]/, '')}`]);
  if (st.mode === 'review') { st.res.push([q.sk, right]); if (!right && st.res.filter(r => r[0] === q.sk && !r[1]).length < 3) { if (st.end && st.plan.length > st.i + 2) st.plan.pop(); st.plan.splice(Math.min(st.plan.length, st.i + 3), 0, q.sk); st.log.push(['say', '等一下會再出一題類似的。']); } st.i++; }
  else if (right) { const s = st.stack.at(-1); if (st.kind === 'fix') s.need--; else if (st.kind === 'teach') st.taught = true; else if (st.kind === 'check' || st.kind === 'cap') { st.pos++; st.taught = false; } else st.exam++; }
  else { if (st.kind === 'fix') st.stack.at(-1).need = 2; else if (st.kind === 'cap') st.redo = st.pos; else { if (st.kind === 'teach') st.taught = true; st.stack.push({ sk: q.sk, need: 1 }); }
    const pre = SK[q.sk].pre; if (pre) st.stack.push({ sk: pre, need: 1, back: 1 }); }
  const i = st.i; if (st.mode === 'review') st.i--; paint(); if (st.mode === 'review') { st.i = i; talk(); }
}
function finish() {
  const E = $('end'); show('end'); E.replaceChildren();
  if (st.mode === 'review') {
    const ok = st.res.filter(r => r[1]).length, bad = [...new Set(st.res.filter(r => !r[1]).map(r => r[0]))]; const cap = st.cap; head(cap ? '會考專區' : '考前複習', cap ? '這一輪做完了' : '今天的複習完成了');
    E.append(el('p', 'big', `${st.res.length} 題，答對 ${ok} 題`)); if (isFun() && st.res.length) { E.append(el('p', '', FUN.reviewed(st.res.length, ok))); FUN.gift(E, '', false, false, D.fun, save); }
    E.append( el('p', '', bad.length ? '這些觀念還要再練：' : '這次沒有錯題。')); const u = el('ul'); bad.forEach(k => u.append(el('li', '', SK[k].name))); if (bad.length) E.append(u);
    const r = el('div', 'two'); if (bad.length) btn(r, 'go', '再練剛才錯的', () => run(bad.flatMap(k => [k, k]), 0, cap)); if (cap) btn(r, bad.length ? 'line' : 'go', '回會考專區', () => zone()); btn(r, 'line', '回首頁', home); E.append(r);
  } else {
    const own = st.lv === 'base' && !D.done[st.les + 'base']; D.done[st.les + st.lv] = Date.now(); save(); const l = les(), nx = LESSONS[LESSONS.indexOf(l) + 1]; head(l.title, `${LV[st.lv]}過關`);
    E.append(el('p', 'big', '每一步都確認過了')); if (isFun()) { E.append(el('p', '', FUN.done(st))); FUN.gift(E, l.id, own, st.lv === 'base' && inCh(l.at).every(i => D.done[i + 'base']), D.fun, save); } E.append(el('p', '', '這一段學會了：')); const u = el('ul'); track().forEach(k => u.append(el('li', '', SK[k].name))); E.append(u); if (st.lv === 'base') E.append(answerKey(l.id));
    const r = el('div', 'two'), id = st.les; if (st.lv === 'base') btn(r, 'go', '挑戰進階', () => start(id, 'adv')); if (st.lv !== 'cap' && l.cap) btn(r, 'line', `會考挑戰 ${l.cap.length} 題`, () => start(id, 'cap')); if (st.lv === 'cap') btn(r, 'line', '看其他會考題', () => zone()); if (nx) btn(r, st.lv === 'base' ? 'line' : 'go', '下一課：' + nx.title, () => enter(nx.id)); btn(r, 'line', '回首頁', home); E.append(r);
  }
  st = { v: 'home' }; top();
}

/* ---- 考前複習 ---- */
const inCh = c => LESSONS.filter(l => l.at === c).map(l => l.id);
const F0 = inCh(ch).length ? ch : CH[0][0], F = { bk: bkOf(F0), les: inCh(F0), lv: 'mix', src: 'mix', by: 'time', n: 10, min: 15 };
const cost = id => { const s = D.sk[id]; return 12 + (s?.n >= 3 ? Math.min(SK[id].sec * 2, Math.max(SK[id].sec / 2, s.sec / s.n)) : SK[id].sec); };
function plan() {
  let pool = LESSONS.filter(l => F.les.includes(l.id)).flatMap(l => [...('base mix'.includes(F.lv) ? l.base : []), ...('adv mix'.includes(F.lv) ? l.adv : []), ...('cap mix'.includes(F.lv) ? l.cap || [] : [])]), note = '';
  if (F.src === 'miss') { const w = pool.filter(k => D.sk[k]?.miss > 0); if (w.length) pool = w; else note = '這個範圍目前沒有待補的錯題，先用混合題。'; }
  if (!pool.length) return { list: [], note: F.les.length ? '這個範圍還沒有會考題，請多選幾課。' : '請至少選一課。' };
  const cnt = {}, list = []; let sec = 0;
  while (list.length < 60) { let k;
    if (F.src === 'rand') k = pick(pool); else { const w = i => (1 + 1.5 * (D.sk[i]?.miss || 0) + (D.sk[i]?.n ? 0 : .5) + capWt(i)) / ((cnt[i] || 0) + 1), m = Math.max(...pool.map(w)); k = pick(pool.filter(i => w(i) > m - 1e-9)); }
    if (F.by === 'n' ? list.length >= F.n : list.length && sec + cost(k) > F.min * 60) break;
    list.push(k); cnt[k] = (cnt[k] || 0) + 1; sec += cost(k); }
  const s = shuf(list); return { list: [...s.filter(k => !SK[k].adv), ...s.filter(k => SK[k].adv)], sec, note };
}
let cur;
function review() {
  st = { v: 'review' }; show('review'); if (!F.les.length) { const c = inCh(ch).length ? ch : CH[0][0]; F.les = inCh(c); F.bk = bkOf(c); } head('考前複習', '選範圍，再選題數或時間');
  const chips = (id, items, on, set) => (id.replaceChildren ? id : $(id)).replaceChildren(...items.map(([v, x]) => { const b = el('button', 'chip', x); b.type = 'button'; b.setAttribute('aria-pressed', on(v)); b.onclick = () => { set(v); review.draw(); }; return b; }));
  review.draw = () => {
    const tog = (all, on) => { F.les = on ? F.les.filter(x => !all.includes(x)) : [...new Set([...F.les, ...all])]; }, full = all => all.every(x => F.les.includes(x)), some = all => all.some(x => F.les.includes(x)), inC = (b, n) => inN(b, n).flatMap(k => inCh(k[0]));
    const cnt = b => chapsOf(b).filter(n => some(inC(b, n))).length;
    $('f-book').hidden = BKS.length < 2; chips('f-book', BKS.map(b => [b.id, b.name + (b.id !== F.bk && cnt(b.id) ? `（選了 ${cnt(b.id)} 章）` : '')]), v => F.bk === v, v => F.bk = v);
    chips('f-chap', [['all', '整冊'], ...chapsOf(F.bk).map(n => [n, `第 ${n} 章`])], n => n === 'all' ? chapsOf(F.bk).every(n => full(inC(F.bk, n))) : some(inC(F.bk, n)), n => { const all = n === 'all' ? chapsOf(F.bk).flatMap(n => inC(F.bk, n)) : inC(F.bk, n); tog(all, n === 'all' ? full(all) : some(all)); });
    $('f-les').replaceChildren(...CH.filter(([c]) => bkOf(c) === F.bk && some(inC(F.bk, secOf(c)[0]))).map(([c]) => { const d = el('div', 'set'), all = inCh(c);
      chips(d, [[c, secOf(c) + ' 整節'], ...LESSONS.filter(l => l.at === c).map(l => [l.id, l.title])], v => v === c ? full(all) : F.les.includes(v), v => { const g = v === c ? all : [v]; tog(g, full(g)); }); return d; }));
    chips('f-lv', [['base', '基礎'], ['adv', '進階'], ['cap', '會考題'], ['mix', '都要']], v => F.lv === v, v => F.lv = v);
    chips('f-src', [['miss', '只練錯過的'], ['mix', '錯過的多一點'], ['rand', '隨機']], v => F.src === v, v => F.src = v);
    chips('f-by', [['time', '看我有多少時間'], ['n', '自己選題數']], v => F.by === v, v => F.by = v);
    chips('f-n', F.by === 'n' ? [5, 10, 15, 20].map(n => [n, n + ' 題']) : [5, 10, 15, 20, 30].map(n => [n, n + ' 分鐘']), v => (F.by === 'n' ? F.n : F.min) === v, v => F.by === 'n' ? F.n = v : F.min = v);
    cur = plan(); const c = {}; cur.list.forEach(k => c[k] = (c[k] || 0) + 1);
    $('p-sum').textContent = cur.list.length ? `今天 ${cur.list.length} 題，大約 ${Math.max(1, Math.round(cur.sec / 60))} 分鐘` : ''; $('p-note').textContent = cur.note;
    const mx = Math.max(...Object.values(c)); $('p-list').replaceChildren(...Object.keys(SK).filter(k => c[k]).map(k => { const r = el('li'), b = el('i'); b.style.width = c[k] / mx * 100 + '%'; const w = el('span', 'bar'); w.append(b); r.append(el('span', '', SK[k].name + (D.sk[k]?.miss ? '（錯過）' : '')), w, el('b', '', c[k] + ' 題')); return r; }));
    $('p-go').disabled = !cur.list.length;
  }; review.draw(); top();
}
$('p-go').onclick = () => run(cur.list, F.by === 'time' ? F.min : 0);
function run(list, min, cap) { st = { v: 'work', mode: 'review', cap: !!cap, plan: [...list], i: 0, res: [], seen: [], stack: [], end: min ? Date.now() + min * 6e4 : 0 }; next(); }

/* ---- 錯題紀錄 ---- */
function book() {
  st = { v: 'book' }; show('book'); head('錯題紀錄', D.log.length ? '點「練類似題」，會換數字再出三題' : '還沒有錯題'); const B = $('book'); B.replaceChildren();
  const g = {}; D.log.forEach(r => SK[r.sk] && (g[r.sk] ||= []).push(r));
  Object.keys(g).sort((a, b) => (D.sk[b]?.miss || 0) - (D.sk[a]?.miss || 0)).forEach(k => { const s = el('section'), h = el('div', 'bh'), t = el('div'), m = D.sk[k]?.miss || 0;
    t.append(el('h2', '', SK[k].name), el('small', '', `錯 ${g[k].length} 次　${m ? `再答對 ${m} 題就算補好` : '已經補好了'}`)); h.append(t); btn(h, 'go', '練類似題', () => run([k, k, k])); s.append(h);
    g[k].slice(0, 5).forEach(r => { const d = new Date(r.t), e = el('div', 'rec'); e.append(el('p', '', r.p), el('small', '', `${d.getMonth() + 1}/${d.getDate()}　你答：${flat(r.you)}　正解：${flat(r.ans)}`)); s.append(e); }); B.append(s); });
  if (!D.log.length) B.append(el('p', '', '上課或複習時答錯的題目，會自動記在這裡。')); top();
}
/* ---- 學習進度：給家長每週看。題數和時間從 D.day 來，完成的課從 D.done 的時間來 ---- */
let wk = 0;
function prog() {
  st = { v: 'prog' }; show('prog'); const now = new Date(), a = new Date(now.getFullYear(), now.getMonth(), now.getDate() - (now.getDay() + 6) % 7 + wk * 7), z = new Date(a.getFullYear(), a.getMonth(), a.getDate() + 7), md = d => `${d.getMonth() + 1}/${d.getDate()}`, last = new Date(z - 1);
  head('學習進度', `${wk === 0 ? '這一週' : wk === -1 ? '上一週' : '那一週'}　${md(a)} 到 ${md(last)}`);
  const P = $('prog'), nav = el('div', 'two'); P.replaceChildren(nav); btn(nav, 'line', '看前一週', () => { wk--; prog(); }); if (wk < 0) btn(nav, 'line', '看後一週', () => { wk++; prog(); });
  const days = Object.keys(D.day || {}).filter(k => k >= dayKey(a) && k < dayKey(z)).map(k => D.day[k]), sum = f => days.reduce((s, y) => s + y[f], 0), n = sum('n');
  const kv = el('dl'); [['練習', `${days.length} 天`], ['題數', `${n} 題`], ['答對', n ? `${Math.round(sum('ok') / n * 100)}%` : '－'], ['時間', `約 ${Math.round(sum('sec') / 60)} 分鐘`]].forEach(([k, v]) => { const g = el('div'); g.append(el('dt', '', k), el('dd', '', v)); kv.append(g); }); P.append(kv);
  const sec = (t, items, none) => { const s = el('section'); s.append(el('h2', '', t)); if (items.length) { const u = el('ul'); items.forEach(x => u.append(el('li', '', x))); s.append(u); } else s.append(el('p', '', none)); return s; };
  const nm = l => `${BOOKS.find(b => b.id === l.bk).name} ${l.ch}　${l.title}`, inWk = t => t >= +a && t < +z;
  const won = LESSONS.flatMap(l => Object.entries(LV).filter(([v]) => inWk(D.done[l.id + v])).map(([, x]) => `${nm(l)}（${x}）`)), w = weak();
  const cols = el('div', 'cols'); cols.append(sec(wk ? '那週過關的課' : '這週過關的課', won, '還沒有過關的課。'), sec('目前還不穩的觀念', w.slice(0, 6).map(k => SK[k].name).concat(w.length > 6 ? [`還有 ${w.length - 6} 個`] : []), '目前沒有。')); P.append(cols);
  /* 完成度：總共、每一章、每一課。點一章可以看裡面的課 */
  const T = el('section'), bar = p => { const m = el('span', 'meter'), i = el('i'); i.style.width = p + '%'; m.append(i); m.setAttribute('aria-hidden', 'true'); return m; };
  BKS.forEach(b => { const L = LESSONS.filter(l => l.bk === b.id), all = el('div', 'total'); T.append(el('h2', '', `${b.name}理化完成度`)); all.append(el('b', 'big', avg(L) + '%'), bar(avg(L))); T.append(all, el('small', '', `過關 ${L.filter(l => passed(l)).length}／${L.length} 課。學會一個觀念就會往前，驗收過關是 100%。`));
    chapsOf(b.id).forEach(n => { const C = L.filter(l => l.ch[0] === n), d = el('details'), s = el('summary'); d.open = b.id === bkOf(ch) && n === secOf(ch)[0]; s.append(el('b', '', `${n} ${b.chaps[n]}`), bar(avg(C)), el('span', '', avg(C) + '%')); d.append(s);
      C.forEach(l => { const r = el('div', 'row'), p = pct(l); r.append(el('span', '', `${l.ch} ${l.title}`), bar(p), el('span', p === 100 ? 'ok' : '', (p === 100 ? '✓ ' : '') + p + '%'), el('small', '', [`實驗任務 ${LABS[l.lab].todo.filter((_, i) => (D.lab?.[l.id] || 0) >> i & 1).length}／${LABS[l.lab].todo.length}`, passed(l, 'adv') ? '進階過關' : begun(l, 'adv') ? '進階練習中' : '進階還沒開始', ...(l.cap ? [`會考題答對 ${l.cap.filter(capOk).length}／${l.cap.length}`] : [])].join('　'))); d.append(r); }); T.append(d); }); }); P.append(T); top();
}
/* 底色：學生選過就記住，沒選過就跟著 App 或系統 */
const root = document.documentElement, night = matchMedia('(prefers-color-scheme:dark)');
const isDark = () => (root.dataset.mode || root.dataset.theme || (night.matches ? 'dark' : 'light')) === 'dark';
const label = () => $('mode').textContent = isDark() ? '換淺底' : '換深底';
try { const m = localStorage.getItem(KEY + '-mode'); if (m === 'dark' || m === 'light') root.dataset.mode = m; } catch {}
$('mode').onclick = () => { const m = isDark() ? 'light' : 'dark'; root.dataset.mode = m; label(); try { localStorage.setItem(KEY + '-mode', m); } catch {} };
night.onchange = label; new MutationObserver(label).observe(root, { attributeFilter: ['data-theme'] }); label();
$('back').onclick = () => st.v === 'hook' && st.hall ? hall(st.les) : st.cap ? zone() : home(); $('to-review').onclick = review; $('to-book').onclick = book; $('to-prog').onclick = () => { wk = 0; prog(); };

/* 搜尋結果要打開的地方，由 search-board.js 使用。每一步都要答對、最後要驗收，所以從中間開始上也不會提早過關 */
{ const step = (id, lv, k) => { start(id, lv); const i = les()[lv].indexOf(k); if (i >= 0) { st.pos = i; st.taught = false; st.exam = 0; next(); } };
  const card = id => { const l = LESSONS.find(l => l.id === id); setCh(l.at); home(); const c = $('cards').children[LESSONS.filter(x => x.at === l.at).indexOf(l)]; c.scrollIntoView({ block: 'center' }); c.querySelector('.go').focus({ preventScroll: true }); };
  window.FIND = { card, step, lab, hook }; }

const boot = d => { if (d?.v === 'work' && d.q) { st = d; paint(1); } else if (d?.v === 'hall') hall(); else if (d?.v === 'zone') zone(); else if (d?.v === 'hook') hook(d.les, d.hall); else if (d?.v === 'lab') lab(d.les); else if (d?.v === 'review') review(); else if (d?.v === 'book') book(); else if (d?.v === 'prog') prog(); else home(); };
const h = window.claude?.hot; h?.snapshot?.(() => JSON.parse(JSON.stringify(st))); h?.ready ? h.ready(boot) : boot(h?.data);
/* 網站版的存檔接口，由 google.js 使用。
   同一個觀念或同一天，取做得比較多的那一筆；一樣多時用固定規則選，兩台裝置才會得到相同結果 */
{ const more = (a, b) => !a ? b : !b ? a : a.n !== b.n ? (a.n > b.n ? a : b) : str(a) >= str(b) ? a : b;
  const str = o => JSON.stringify(o, (k, v) => v && typeof v === 'object' && !Array.isArray(v) ? Object.fromEntries(Object.keys(v).sort().map(k => [k, v[k]])) : v);
  const each = (a = {}, b = {}, f) => Object.fromEntries([...new Set([...Object.keys(a), ...Object.keys(b)])].map(k => [k, f(a[k], b[k])]));
  const join = (a, b) => { const m = new Map([...(b.log || []), ...(a.log || [])].map(r => [r.t + r.p, r])), n = k => Math.max(a.fun?.[k] || 0, b.fun?.[k] || 0), fun = { ...b.fun, ...a.fun };
    for (const k of ['last', 'jk', 'rd']) if (n(k)) fun[k] = n(k);
    return { ...b, ...a, sk: each(a.sk, b.sk, more), day: each(a.day, b.day, more), done: each(a.done, b.done, (x, y) => Math.max(x || 0, y || 0)), log: [...m.values()].sort((x, y) => y.t - x.t || (x.p < y.p ? -1 : 1)).slice(0, 200), fun,
      lab: each(a.lab, b.lab, (x, y) => (x || 0) | (y || 0)), hook: each(a.hook, b.hook, (x, y) => x == null ? y : y == null ? x : Math.max(x, y)) }; };
  const copy = o => JSON.parse(JSON.stringify(o)), GW = window.GW = { snapshot: () => copy(D), merge: join, onSave: null };
  cloud = { set: async () => GW.onSave?.() };
  /* 外觀跟著最近一次存到雲端的選擇，所以比對時不看 look，兩台裝置才不會一直互相改。
     沒有新東西就不重畫；過關畫面（#end）也不重畫。D.fun 要保留同一個物件，過關卡片還拿著它 */
  const bare = o => str({ sk: o.sk || {}, day: o.day || {}, done: o.done || {}, log: join(o, {}).log, lab: o.lab || {}, hook: o.hook || {}, fun: { ...o.fun, look: 0 } });
  GW.receive = c => { const was = str(D), look = c.fun?.look ?? D.fun?.look, n = copy(join(D, c)); if (look != null) n.fun.look = look;
    if (str(n) !== was) { const fun = Object.assign(D.fun ||= {}, n.fun); D = n; D.fun = fun; try { localStorage.setItem(KEY, JSON.stringify(D)); } catch {}
      dress(); if (!$('home').hidden) home(); else if (!$('book').hidden) book(); else if (!$('prog').hidden) prog(); }
    return bare(D) !== bare(c); }; }
}
