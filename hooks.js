/* 懸念開場，三段式：下注（先猜）→ 動手（拉出結果）→ 透視（在同一個畫面接到考卷上的圖，光點會跑）。流程在 app.js 的 hook()，新增一課只要在這裡加一筆。
   HOOKS[課的代號] = { t 標題, q 懸念和問題, o 選項, a 正解是第幾個, s 起始狀態, end 過關時謎底圖的狀態, why 留給實驗的懸念, key 過關後的謎底,
     go 動手，可以有好幾段：[{ t 頁名, do 指示, c 拉桿 [狀態代號, 名稱, 最小, 最大, 間隔, 單位], auto 自動拉到底的按鈕（可以不寫）, set 進這一段時改哪些狀態, done(s) 算看到結果, r 結果, ask 帶到下一段的問題, next 按鈕的字 }],
     lab 透視或自由實驗，光點一直跑：{ t 頁名, intro 旁白, cs 拉桿, tog 開關 [狀態代號, 名稱], on 重播時要打開的開關, len 動畫一圈幾秒, slow 重播的旁白, say(s) 看到什麼, todo 任務 [說明, 做到了沒], steps 分步 [名稱, 從第幾秒開始, 說明]，有 steps 就不用 say；
       會一直往前跑、不重播的課（例子是 wave）：不寫 len，slowmo 用慢動作代替重播，live 每一格都檢查 say 和 todo，start(s) 進來時做什麼，act 主要按鈕 [字, 做什麼]，flip 一開一關的按鈕 [狀態代號, 關的字, 開的字]，tap(s, x, y) 點圖時做什麼，move 會動的是什麼 }，
     sum 重點頁：{ t 頁名, say 旁白, p 重點 [標題, 說明], quiz { q, o, a, yes 答對, no 提示 }，好幾題就用陣列 },
     draw(s, p, n) 畫圖：p 是 0 還沒猜、1 動手、2 透視，n 是第幾段；tick(pic, s, t) 只移動圖上的光點，不重畫整張圖 }
   go、lab、sum 都可以省略。有 lab 的課，上面會有分頁可以隨時切換。例子：refr 有 go 和 lab，mirror 有 lab 和 sum。
   先寫好的幾課用簡寫：一支拉桿 c [名稱, 最小, 最大, 間隔, 起始, 單位]、todo、done(v)、r、draw(v, p)。檔案最後的 hookOf 會轉成上面的格式。
   猜完之前，圖上不能露出答案。旁白在 audio/，由網站的 tools/voice.py 照 hookLines 產生，改了字重跑就好。 */
const HOOKS = {};
{
const K = '#26324a', T = (x, y, t, s = 17, a = 'middle') => `<text x="${x}" y="${y}" font-size="${s}" text-anchor="${a}">${t}</text>`;
const W = (x, y, t, s) => `<text x="${x}" y="${y}" font-size="${s}" text-anchor="middle" style="fill:#fff;stroke:none">${t}</text>`;
const P = (d, f = 'none', w = 2.5, s = K, x = '') => `<path d="${d}" fill="${f}" stroke="${s}" stroke-width="${w}" stroke-linejoin="round" stroke-linecap="round" ${x}/>`;
const C = (x, y, r, f, s = 'none', w = 2) => `<circle cx="${x}" cy="${y}" r="${r}" fill="${f}" stroke="${s}" stroke-width="${w}"/>`;
const R = (x, y, w, h, f, r = 0, s = 'none', sw = 2.5) => `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="${r}" fill="${f}" stroke="${s}" stroke-width="${sw}"/>`;
const svg = (b, alt, w = 480, h = 300) => `<svg viewBox="0 0 ${w} ${h}" role="img" aria-label="${alt}"><defs><linearGradient id="hk-s" x2="0" y2="1"><stop stop-color="#bfe0ee"/><stop offset="1" stop-color="#f3f4df"/></linearGradient><linearGradient id="hk-w" x2="0" y2="1"><stop stop-color="#8fd0d3"/><stop offset="1" stop-color="#3f93a5"/></linearGradient></defs>${b}</svg>`;
const SKY = 'url(#hk-s)', SEA = 'url(#hk-w)', WALL = '#f4ead8', WOOD = '#c79a66', rnd = i => { const x = Math.sin(i * 127.1 + 11.7) * 43758.5453; return x - Math.floor(x); };
/* 人，腳底在 (x, y)，原始高度 208。front 是正面，sw 是走路時兩腿張開的角度 */
const kid = (x, y, c = '#4f86b8', k = 1, f = 1, o = 1, front, sw = 0) => `<g transform="translate(${x},${y}) scale(${k * f},${k})" opacity="${o}" stroke="${K}" stroke-width="2.5" stroke-linejoin="round" stroke-linecap="round">${sw ? [[-8, 'M-15 -104L-17 -6H-3L-1 -104Z', 'M-19 -8H1V0H-19Z', 'M-15 -112L-18 -66H-2L2 -112Z'], [8, 'M15 -104L17 -6H3L1 -104Z', 'M1 -8H22V0H1Z', 'M15 -112L18 -66H2L-2 -112Z']].map(([h, leg, shoe, pants], i) => `<g transform="translate(0,${104 * (1 - Math.cos(sw * Math.PI / 180))}) rotate(${i ? -sw : sw} ${h} -104)"><path d="${leg}" fill="#f0c49c"/><path d="${shoe}" fill="#fff"/><path d="${pants}" fill="#3e5b8c"/></g>`).join('') : `<path d="M-15 -104L-17 -6H-3L-1 -92L3 -6H17L15 -104Z" fill="#f0c49c"/><path d="M-19 -8H-1V0H-19ZM1 -8H22V0H1Z" fill="#fff"/><path d="M-15 -112L-18 -66H-2L0 -84L2 -66H18L15 -112Z" fill="#3e5b8c"/>`}${['', ' transform="scale(-1,1)"'].map(t => `<g fill="#f0c49c"${t}><path d="M22 -124L25 -94H33L32 -124Z"/><path d="M24 -96L20 -89Q20 -86 24 -88Q24 -79 30 -79Q36 -80 34 -96Z"/></g>`).join('')}<path d="M-19 -160L-32 -118L-24 -114L-18 -136V-104H18V-136L24 -114L32 -118L19 -160Q0 -170 -19 -160Z" fill="${c}"/><rect x="-6" y="-172" width="12" height="12" fill="#f0c49c"/><circle cy="-188" r="19" fill="#f0c49c"/><path d="M-20 -186Q-22 -212 2 -210Q21 -208 19 -192Q8 -192 4 -201Q-4 -192 -12 -192L-13 -182Z" fill="#33291f"/>${front ? `<g fill="${K}" stroke="none"><circle cx="-7" cy="-184" r="2.2"/><circle cx="7" cy="-184" r="2.2"/></g><path d="M-5 -176Q0 -172 5 -176" fill="none"/>` : `<circle cx="9" cy="-186" r="2.2" fill="${K}" stroke="none"/><path d="M5 -177Q10 -174 14 -178" fill="none"/>`}</g>`;
const cat = (x, y) => `<g transform="translate(${x - 28},${y - 48})">${P('M12 48Q8 22 28 22T46 48Z', '#dcb482')}${P('M12 8L13 -10L25 -2ZM44 8L43 -10L31 -2Z', '#cfa06a', 2)}<ellipse cx="28" cy="13" rx="18" ry="15" fill="#dcb482" stroke="${K}" stroke-width="2.5"/><ellipse cx="28" cy="19" rx="9" ry="6" fill="#fff3df"/>${C(21, 11, 2.4, K)}${C(35, 11, 2.4, K)}<path d="M26 16H30L28 18.5Z" fill="#c5604f"/></g>`;
const flame = (x, y, k) => `<g transform="translate(${x},${y}) scale(${k})"><path d="M0 0C-15 -9 -9 -25 0 -42C9 -25 15 -9 0 0Z" fill="#e8873a"/><path d="M0 -2C-7 -8 -4 -16 0 -24C4 -16 7 -8 0 -2Z" fill="#f7d774"/></g>`;

/* 1-2 密度：100 公克的鐵，從實心塊敲成碗。V 是連同裡面空間的體積，超過 100 立方公分就會浮 */
const ironV = v => 100 / 7.9 * Math.pow(200 / (100 / 7.9), v / 10);
HOOKS.dens = { t: '小鐵釘會沉，大鐵船為什麼浮得起來？', q: '同樣是鐵，小鐵釘丟進水裡，馬上沉下去。幾萬噸的鐵船，卻浮在海上。給你一塊 100 公克的鐵，有辦法讓它浮起來嗎？',
  o: ['沒辦法，鐵一定會沉', '可以，切成很小的碎片', '可以，敲成碗的形狀'], a: 2, c: ['把鐵塊敲開成碗', 0, 10, 1, 0, ''], todo: '鐵的重量不變，把它慢慢敲開，看會發生什麼事。', done: v => v >= 9,
  r: '浮起來了。鐵還是 100 公克，只是撐開以後，佔的空間變大了。', why: '重量沒有變，為什麼佔的空間變大就會浮？去實驗調調看質量和體積。',
  key: '會不會浮，要看整體的密度。鐵的密度大約 7.9 g/cm³，比水大，所以實心的鐵會沉。敲成碗以後，連裡面的空氣一起算，平均密度小於 1 g/cm³，就浮起來了。大鐵船也是這樣。',
  draw: (v, p) => { if (!p) return svg(R(0, 0, 480, 130, SKY) + P('M150 92H440L408 152H184Z', '#a5524a') + R(236, 56, 130, 36, '#f7f5ee', 3, K) + R(286, 24, 28, 32, '#d8694f', 2, K) + [256, 286, 316, 346].map(x => C(x, 74, 6, '#8fb8cf', K)).join('') + `<rect y="126" width="480" height="174" fill="${SEA}" opacity=".9"/>` + P('M0 126H480', 'none', 4, '#fff') + `<g transform="translate(70,238) rotate(28)">${P('M-5 -34L-3 26L0 36L3 26L5 -34Z', '#9aa3ab')}${P('M-12 -38H12V-32H-12Z', '#9aa3ab')}</g>` + P('M70 150V190M60 182L70 192L80 182', 'none', 3, '#fff') + T(110, 262, '鐵釘', 17, 'start') + T(296, 190, '鐵船'), '鐵船浮在海上，鐵釘往下沉');
    const V = ironV(v), k = V / ironV(0), w = 52 * k ** .4, h = 30 * k ** .2, b = Math.min(h / 2, 15 * k ** -.6), up = V > 100, W = 120, top = up ? W - h * (1 - 100 / V) : 262 - h, x = 200;
    return svg(R(0, 0, 480, 300, WALL) + R(30, W, 340, 142, SEA) + `<g transform="translate(${x},${top})">${v ? P(`M${-w / 2} 0L${-w * .36} ${h}H${w * .36}L${w / 2} 0H${w / 2 - b * 1.3}L${w * .36 - b} ${h - b}H${-w * .36 + b}L${-w / 2 + b * 1.3} 0Z`, '#8b949d') : P(`M${-w / 2} 0H${w / 2}V${h}H${-w / 2}Z`, '#8b949d')}</g>` + P('M30 90V262H370V90', 'none', 4) + P(`M32 ${W}H368`, 'none', 3, '#fff') + T(425, 96, '鐵的質量', 15) + T(425, 122, '100 公克', 20) + T(425, 176, '佔的體積', 15) + T(425, 202, `${Math.round(V)} cm³`, 20) + T(200, 52, up ? '浮起來了' : '還是沉在水底', 22), up ? '鐵碗浮在水面' : '鐵沉在水底'); } };

/* 2-2 溶液：左邊秤，右邊同步放大看粒子 */
HOOKS.sol = { t: '糖不見了，它跑去哪裡？', q: '把 20 公克的糖放進 100 公克的水裡，攪一攪，糖不見了。這杯糖水現在多重？', o: ['100 公克，糖已經不見了', '比 100 公克多一點，不到 120', '剛好 120 公克'], a: 2,
  c: ['攪拌', 0, 10, 1, 0, ''], todo: '一邊攪拌，一邊看左邊的秤，再看右邊放大的樣子。', done: v => v >= 10, r: '糖看不見了，秤上還是 120 公克。糖沒有消失，它散開來，躲在水粒子中間。', why: '那一直加下去，糖或鹽會不會有溶不進去的時候？去實驗加加看。',
  key: '溶液的質量 = 糖 + 水，100 + 20 = 120 公克。所以算濃度的時候，分母是整杯 120 公克，不是只有水的 100 公克。加到飽和以後，多的糖就會留在杯底。',
  draw: (v, p) => { const x = 130, left = 1 - v / 10; let g = R(0, 0, 480, 300, WALL) + R(0, 262, 480, 38, WOOD) + R(x - 66, 222, 132, 40, '#566179', 6, K) + R(x - 74, 212, 148, 12, '#cdd3de', 4, K) + R(x - 38, 230, 76, 24, '#dfeccf', 4) + `<text x="${x}" y="248" font-size="17" text-anchor="middle">${p ? '120 g' : '? g'}</text>` + R(x - 44, 120, 88, 88, '#a9dbe4', 4) + P(`M${x - 48} 78L${x - 44} 210H${x + 44}L${x + 48} 78`, 'none', 4);
    if (!p) return svg(g + [[-14, 52], [12, 44], [-2, 88]].map(([a, b]) => R(x + a - 9, b, 18, 18, '#fff', 2, K)).join('') + T(330, 120, '水 100 公克', 22) + T(330, 160, '糖 20 公克', 22) + T(330, 212, '一共多重？', 24), '糖正要放進秤上的水杯');
    for (let i = 0; i < 9; i++) { const s = 17 * Math.sqrt(left); if (s > 1) g += R(x - 28 + i % 5 * 13 + (17 - s) / 2, 191 - (i > 4 ? 17 : 0) + 17 - s, s, s, '#fff', 2, K, 1.5); }
    g += P(`M${x + 24} 40L${x + Math.sin(v * 1.6) * 20} 196`, 'none', 5, '#8b6b45'); let z = '';
    for (let i = 0; i < 70; i++) { const a = i * 2.39996, r = 10.8 * Math.sqrt(i + .5); z += C(350 + r * Math.cos(a), 140 + r * Math.sin(a), 5.5, '#6fb2d1'); }
    for (let i = 0; i < 14; i++) { const x0 = 317 + i % 7 * 11, y0 = 212 - Math.floor(i / 7) * 11, a = i * 2.39996 + .6, r = 23 * Math.sqrt(i + .5), f = Math.max(0, Math.min(1, v / 10 * 1.6 - (13 - i) * .045)); z += C(x0 + (350 + r * Math.cos(a) - x0) * f, y0 + (140 + r * Math.sin(a) - y0) * f, 7, '#fff', '#a9543c', 2.5); }
    return svg(g + P(`M${x + 44} 150L258 110M${x + 44} 180L262 180`, 'none', 2, '#8a93aa', 'stroke-dasharray="5 6"') + C(350, 140, 98, '#d9eef3', K, 4) + z + T(350, 284, '放大示意：藍色是水，白色是糖', 15), '秤上的糖水和放大後的粒子'); } };

/* 3-1 波，照 Kuo 2026-12-28 的版本：丟石頭、水花、水分子透視、波峰和能量。1 單位 = 1.07 公分，波速固定每秒 120 公分。
   丟一顆石頭是一小段波（q），從落水的地方往兩邊傳。連續造波時，把落水處（SRC）過去 4 秒的高度記在 past，離它 d 的水面就是 d ÷ 波速 秒前的高度，所以波是一路傳出去的，不會整池一起動 */
{ const W = 248, L0 = 112, R0 = 546, SRC = 162, BALL = 356, U = 1.07, V = 120 / U, DT = 1 / 120, FLY = .45, AMP = [14, 22, 30, 38, 46], RAD = [5, 7.5, 10, 12.5, 15], dots = Array.from({ length: 23 }, (_, i) => 130 + i * 18), ORG = 274, OR = '#e8792b', SUN = '#ffd23f';
const w = {}, reset = () => Object.assign(w, { past: Array(520).fill(0), phase: 0, amp: 0, t: 0, last: 0, stones: [], pulses: [], rings: [], pass: 0, big: 0 }); reset();
const toss = (size, x = SRC, solo = true) => w.stones.push({ at: w.t, size, x, solo });
const move = (s, dt) => { for (let n = Math.round(dt / DT); n > 0; n--) { w.t += DT; const before = w.phase + s.f * FLY; if (s.cont || w.amp > .5) w.phase += s.f * DT; w.amp += ((s.cont ? AMP[s.size - 1] * .72 : 0) - w.amp) * DT * 3; if (s.cont && Math.floor(before) !== Math.floor(w.phase + s.f * FLY)) toss(s.size, SRC, false); w.past.unshift(-w.amp * Math.sin(2 * Math.PI * w.phase)); w.past.length = 520; }
  w.stones.forEach(q => { if (q.hit || w.t - q.at < FLY) return; q.hit = 1; w.rings.push({ at: w.t, size: q.size, x: q.x }); if (q.solo) w.pulses.push({ at: w.t, size: q.size, x: q.x }); }); w.stones = w.stones.filter(q => w.t - q.at < FLY + 1.1); w.rings = w.rings.filter(q => w.t - q.at < .9);
  w.pulses.forEach(q => { if (!q.done && w.t - q.at > Math.abs(BALL - q.x) / V + .5) { q.done = 1; w.pass = 1; if (q.size > 3) w.big = 1; } }); w.pulses = w.pulses.filter(q => w.t - q.at < 5); };
/* 水面高度，往上是正。ahead 是再過幾秒 */
const high = (s, x, ahead = 0) => { const far = Math.abs(x - SRC); if (s.still) return AMP[s.size - 1] * .72 * Math.sin(2 * Math.PI * (far * s.f / V - .1 - s.f * ahead)); const k = Math.max(0, (far / V - ahead) / DT), i = Math.min(518, Math.floor(k)); let y = w.past[i] + (w.past[i + 1] - w.past[i]) * Math.min(1, k - i);
  w.pulses.forEach(q => { const d = Math.abs(x - q.x), u = w.t + ahead - q.at, z = d - u * V; y += AMP[q.size - 1] * Math.exp(-((z / 56) ** 2)) * Math.sin(z / 22) * (1 - Math.exp(-d / 18)) * Math.min(1, u / .15); }); return Math.max(-54, Math.min(54, y)); };
const D = (x, y, t, z = 20, a = 'middle', f = '#fff', b = '#26304a') => `<text x="${x}" y="${y}" font-size="${z}" text-anchor="${a}" style="fill:${f};stroke:${b}">${t}</text>`, tag = (x, y, wd, t) => R(x, y, wd, 30, '#26304a', 7) + D(x + wd / 2, y + 22, t), arrow = (x, y, dy, c, z = 4) => { const e = y - dy, q = Math.sign(dy) * 7; return P(`M${x} ${y}V${e}M${x - 6} ${e + q}L${x} ${e}L${x + 6} ${e + q}`, 'none', z, c); };
const beach = (y, a = 0) => `<g transform="translate(${BALL},${y}) rotate(${a})">${C(0, 0, 23, '#fff7ec', K, 2.5)}${P('M0 -23A23 23 0 0 1 23 0L0 0Z', '#e86a33', 1.8)}${P('M0 23A23 23 0 0 1 -23 0L0 0Z', '#e86a33', 1.8)}${P('M-11 -20Q-3.5 0 -11 20M11 -20Q3.5 0 11 20', 'none', 1.8)}${C(0, 0, 5.5, SUN, K, 1.8)}</g>`;
/* 會動的部分，每一格重畫 */
const live = s => { let top = ''; for (let x = L0; x <= R0; x += 4) top += `L${x} ${(W - high(s, x)).toFixed(1)}`; const h = high(s, BALL); let g = P(`M${L0} 400${top}V400Z`, SEA, 0, 'none') + P('M' + top.slice(1), 'none', 4, '#fff');
  /* 石頭落水後慢慢沉下去 */
  w.stones.filter(q => q.hit).forEach(q => { const u = (w.t - q.at - FLY) / 1.1; g += C(q.x, W + 8 + u * 120, RAD[q.size - 1], '#7f8794', K).replace('/>', ` opacity="${.75 * (1 - u)}"/>`) + [0, 1, 2].map(i => C(q.x + (i - 1) * 9, W + 4 + u * (70 - i * 18), 3, 'none', '#fff', 1.5).replace('/>', ` opacity="${1 - u}"/>`)).join(''); });
  if (s.guide) g += P(`M${L0} ${W}H${R0}`, 'none', 1.8, '#fff', 'stroke-dasharray="6 6" opacity=".65"') + P(`M${BALL} 92V326`, 'none', 2.5, SUN, 'stroke-dasharray="7 6"') + D(BALL + 6, 344, '左右移動 0 公分', 20, 'start');
  if (s.mol) { g += P(`M${ORG} ${W - 54}V${W + 54}`, 'none', 2, OR, 'stroke-dasharray="4 4"'); [[66, .4, 3, .5], [34, .65, 4, .7]].forEach(([y, k, z, o]) => dots.forEach(x => g += C(x, (W + y - high(s, x) * k).toFixed(1), z, x === ORG ? OR : '#d8f3ff').replace('/>', ` opacity="${o}"/>`)));
    dots.forEach(x => { const y = (W - high(s, x)).toFixed(1); g += x === ORG ? C(x, y, 13, OR).replace('/>', ' opacity=".32"/>') + C(x, y, 7.5, OR, '#fff', 2.2) : C(x, y, 5, '#4fa8d6', '#fff', 1.4); }); g += D(ORG, 344, '原地上下動', 20, 'middle', '#ffc795'); }
  if (s.dir) dots.forEach((x, i) => { if (i % 2 || Math.abs(x - BALL) < 20) return; const y = W - high(s, x), v = (high(s, x, .04) - high(s, x)) / .04, a = Math.sign(v) * Math.min(40, 14 + Math.abs(v) * .14); if (Math.abs(v) > 18) g += arrow(x, y - Math.sign(v) * 11, a, K, 7) + arrow(x, y - Math.sign(v) * 11, a, v > 0 ? SUN : '#b9f1ff'); });
  if (s.guide && Math.abs(h) > 26) g += P(`M${BALL + 32} ${W}V${W - h}`, 'none', 4, SUN);
  g += beach((W - h - 4).toFixed(1), ((high(s, BALL - 10) - high(s, BALL + 10)) * 1.3).toFixed(1));
  const crest = []; for (let x = L0 + 14; x <= R0 - 6; x += 2) { const y = high(s, x); if (y > 6 && y > high(s, x - 2) && y >= high(s, x + 2)) crest.push([x, y]); }
  if (s.crest && crest.length) { const [x, y] = crest.reduce((a, b) => b[1] - Math.abs(b[0] - 330) / 12 > a[1] - Math.abs(a[0] - 330) / 12 ? b : a), f = high(s, x + 5, .04) >= high(s, x - 5, .04) ? 1 : -1, q = s.rul ? 104 : W - y - (Math.abs(x - BALL) < 44 ? 44 : 26), d = `M${x - 22 * f} ${q}H${x + 24 * f}M${x + 13 * f} ${q - 9}L${x + 24 * f} ${q}L${x + 13 * f} ${q + 9}`; g += C(x, W - y, 7.5, SUN, K) + P(d, 'none', 9, K) + P(d, 'none', 5, SUN); if (!s.rul) g += T(Math.min(460, Math.max(200, x)), q - 16, '波峰和能量往前走', 20); }
  if (s.rul) { const [m, n] = crest.filter(c => c[0] > SRC + 8), L = V / s.f; if ((s.cont || s.still) && n) { const a = m[0], b = n[0], q = W - 76; g += P(`M${a} ${W - m[1] - 4}V${q - 8}M${b} ${W - n[1] - 4}V${q - 8}`, 'none', 2, K, 'stroke-dasharray="4 4"') + P(`M${a} ${q}H${b}M${a + 9} ${q - 6}L${a} ${q}L${a + 9} ${q + 6}M${b - 9} ${q - 6}L${b} ${q}L${b - 9} ${q + 6}`, 'none', 3.5, '#c0392b') + T((a + b) / 2, q - 12, Math.abs(b - a - L) < L * .12 ? `波長 ${Math.round(120 / s.f)} 公分` : '波長正在變', 23); if (m[1] > 12) g += P(`M${a} ${W}V${W - m[1]}M${a - 6} ${W}H${a + 6}`, 'none', 4, '#c0392b') + T(a + 10, W + 24, '振幅', 21, 'start'); }
    }
  if (s.rul && (s.cont || s.still)) g += R(L0 + 8, 358, R0 - L0 - 16, 36, '#26304a', 8) + D((L0 + R0) / 2, 383, `每秒 ${s.f} 次 × 波長 ${Math.round(120 / s.f)} ＝ 波速 120 公分`, 21);
  else g += D((L0 + R0) / 2, 386, '點水面，就把石頭丟到那裡！', 22);
  w.stones.filter(q => !q.hit).forEach(q => { const u = Math.min(1, (w.t - q.at) / FLY), at = z => [86 + (q.x - 86) * z, 166 + (W - 166) * z - Math.sin(z * Math.PI) * (58 + (q.x - SRC) * .12)]; g += [.18, .1].map((b, i) => u > b ? C(...at(u - b), RAD[q.size - 1] * .8, '#7f8794').replace('/>', ` opacity="${.2 + i * .15}"/>`) : '').join('') + C(...at(u), RAD[q.size - 1], '#7f8794', K); });
  /* 水花：兩圈漣漪，水滴往上噴再落下 */
  w.rings.forEach(q => { const u = (w.t - q.at) / .9, o = (1 - u).toFixed(2), z = 26 + q.size * 13; g += `<g opacity="${o}">` + [44, 26].map(k => `<ellipse cx="${q.x}" cy="${W}" rx="${8 + u * (k + q.size * 5)}" ry="${3 + u * 10}" fill="none" stroke="#fff" stroke-width="3"/>`).join('') + [-1, -.62, -.28, 0, .28, .62, 1].map((k, i) => C(q.x + k * (6 + u * (24 + q.size * 6)), W - Math.sin(u * Math.PI) * z * (1 - Math.abs(k) * .45), 3 + q.size * .5 - i % 2, '#e9fbff', '#3f93a5', 1.5)).join('') + '</g>'; });
  const cm = Math.round(h * U); return g + R(124, 8, 508, 36, '#26304a', 8) + D(378, 33, `水波往外傳　球左右移動 0 公分｜上下 ${cm > 0 ? '+' : ''}${cm} 公分`, 21); };
HOOKS.wave = { t: '水波能把球送到對岸嗎？', q: '你的球掉進池塘，漂在水中間，手碰不到。你想：往水裡丟石頭，做出水波，讓水波把球推到對岸，再走過去撿。水波經過球的時候，球會怎麼動？', o: ['跟著水波漂到對岸', '在原地上下晃', '被推回你這邊'], a: 1,
  s: { size: 3, f: .8, guide: true, mol: true, crest: false, dir: false, rul: false, cont: false, still: false }, end: { cont: true, crest: true },
  lab: { t: '水波實驗', intro: '試著丟石頭，看水波通過球的時候，球有沒有離開直直的虛線。', slow: '現在用慢動作看看。水波把能量往外傳，球和水分子都在原地上下跳動。', move: '水波', slowmo: true, live: true, on: [],
    start: s => { reset(); toss(s.size); }, act: ['丟一顆石頭', s => toss(s.size)], flip: ['cont', '連續造波', '停止造波'], tap: (s, x, y) => { if (y > 150 && x > L0 && x < R0) toss(s.size, Math.abs(x - BALL) < 34 ? BALL + (x < BALL ? -34 : 34) : Math.min(R0 - 18, Math.max(L0 + 18, x))); },
    cs: [['size', '石頭大小（振幅）', 1, 5, 1, '級'], ['f', '丟石頭快慢（頻率）', .5, 1.5, .1, '次/秒']], tog: [['guide', '定位虛線與位移'], ['mol', '水分子透視'], ['crest', '波峰與能量箭頭'], ['dir', '下一刻往哪動'], ['rul', '波長和振幅']],
    say: s => s.dir ? '箭頭是水分子下一刻要動的方向。波往旁邊傳，箭頭卻只有往上和往下。' : s.rul && !s.cont ? '波長是一個波峰到下一個波峰。按「連續造波」，就看得到一個接一個的波峰。' : s.cont ? `連續造波中。每秒丟 ${s.f} 次，波長 ${Math.round(120 / s.f)} 公分。丟得越快，波長越短，波速始終一樣。` : w.big ? '石頭變大，浪變得更高，球和橘色水分子跳得更大力，左右移動還是 0 公分！' : w.pass ? '波已經通過球了！你看，球只在原地上下跳，沒有往對岸漂。換大一點的石頭，或點球的另一邊再丟一次。' : '按「丟一顆石頭」，或直接點水面，看水波衝過球的時候會發生什麼事！',
    todo: [['丟一顆石頭，看波通過後，球有沒有離開虛線', () => w.pass], ['把石頭大小調到 4 以上再丟一次，看大浪推不推得動球', () => w.big], ['盯著橘色水分子，打開「波峰與能量箭頭」，比比看兩個的方向', s => s.mol && s.crest], ['打開「下一刻往哪動」，找找看有沒有往旁邊的箭頭', s => s.dir]] },
  sum: { t: '重點與會考題', say: '波只傳遞能量，不傳遞介質。石頭再大，水波也推不走漂在水上的球。', p: [['傳能量，不傳介質', '水波把能量傳過去，讓球跳起來。但是球和水分子都在原地上下晃，沒有被波帶走。'], ['橫波（高低波）的兩個方向', '波前進的方向是水平，介質振動的方向是垂直，兩者互相垂直。（真實的水分子會畫小圓圈，平均位置還是留在原地。國中先用理想的橫波來理解。）'], ['波速看介質，不看石頭大小', '在同一池水裡，丟大石頭只會讓振幅變大，波更高、能量更強，不會讓波跑得更快。丟得快一點，頻率變高、波長變短，波速還是一樣。']],
    quiz: [{ q: '一條繩波（橫波）正從左往右傳，繩子上做記號的紅點，現在在平衡位置。向右移動的波峰正要經過紅點，下一瞬間紅點會怎麼動？', o: ['往右邊移動', '往左邊移動', '向上振動，之後回到原位', '先往上，再一路向右飛'], a: 2, yes: '答對了！橫波的介質只會在原地上下振動，波峰經過時向上移動，過後回到原位。', no: '再想想。繩子本身不會跟著波跑。波峰要經過的時候，紅點會往哪裡？' },
      { q: '小美在平靜的池塘丟小石頭產生水波，接著改丟一顆更重的大石頭（同一池水，水深不變）。哪一項會明顯變大？', o: ['波前進的速度', '球上下跳動的振幅', '球往對岸漂走的距離', '波傳到對岸需要的時間'], a: 1, yes: '答對了！同一池水的波速不變，大石頭只會增加能量，讓振幅明顯變大。', no: '再想想。水沒有換，波速會變嗎？球會被推走嗎？回到實驗，只改石頭大小看看。' }] },
  why: '大石頭不能讓波跑更快，那到底是什麼決定波速？去實驗換換看。',
  key: '波往前傳的是能量，水只在原地附近振動，所以球也跟著上下動，不會被波送走。真的池塘裡球會慢慢漂，主要是風和水流推的。',
  draw: (s, p) => { const g = R(0, 0, 640, 310, SKY) + P('M70 310V250Q180 120 310 185Q440 85 590 250V310Z', '#9cc3a0', 0, 'none') + P('M100 310V262Q340 150 450 205Q520 175 600 250V310Z', '#76a883', 0, 'none') + R(L0 - 10, W + 50, R0 - L0 + 20, 120, '#4b9dac'), bank = P('M0 206H122L112 400H0Z', '#8a7550', 0, 'none') + R(0, 200, 124, 14, '#6f9f5c') + P('M540 206H640V400H546Z', '#8a7550', 0, 'none') + R(538, 200, 102, 14, '#6f9f5c') + kid(66, 206, '#4f86b8', .72) + C(86, 166, RAD[s.size - 1], '#7f8794', K) + cat(596, 206) + T(594, 250, '對岸', 24);
    if (!p) return svg(g + P(`M${L0} 400V${W}H${R0}V400Z`, SEA, 0, 'none') + P(`M${L0} ${W}H${R0}`, 'none', 4, '#fff') + bank + beach(W - 4) + P('M394 212Q456 170 516 204M500 206L517 205L513 188', 'none', 4, '#c0392b', 'stroke-dasharray="9 7"') + P(`M178 ${W - 28}H262M250 ${W - 37}L262 ${W - 28}L250 ${W - 19}`, 'none', 4, '#fff') + T(220, W - 44, '水波', 24) + T(340, 92, '球會漂到對岸嗎？', 30), '球漂在池塘中間，一個人在左邊的岸上準備丟石頭，對岸有一隻貓', 640, 400);
    return svg(g + `<g class="live">${live(s)}</g>` + bank, '水波經過漂在池塘中間的球，球在原地上下動', 640, 400) + ''; },
  tick: (pic, s, t) => { const dt = t - w.last; w.last = t; if (dt > 0) move(s, dt); pic.querySelector('.live').innerHTML = live(s); } }; }

/* 3-2 聲速：雷聲從右邊走到左邊，每秒約 340 公尺 */
HOOKS.echo = { t: '數三秒才打雷，閃電離你多遠？', q: '閃電亮了。你開始數：一秒、兩秒、三秒，雷聲才傳到。閃電離你多遠？', o: ['大約 100 公尺', '大約 1 公里', '大約 30 公里'], a: 1,
  c: ['閃電亮了以後', 0, 3, .25, 0, '秒'], todo: '拉動時間，看雷聲走了多遠才到你的耳朵。', done: v => v >= 3, r: '三秒走了大約 1020 公尺，差不多一公里。光快太多了，幾乎一亮你就看到。', why: '如果聲音是撞到山壁再彈回來，等三秒，山也在一公里外嗎？去山谷喊一聲看看。',
  key: '空氣中的聲音每秒大約走 340 公尺，所以數到 3 秒，大約是 1 公里。換成回聲就要除以 2，因為聲音走了一趟來回：3 秒的回聲，山壁大約在 510 公尺外。提醒你，聽得到雷聲就該進室內了。',
  draw: (v, p) => { const x = 404 - 318 * v / 3; let g = R(0, 0, 480, 300, '#56627f') + P('M0 250Q120 206 240 240T480 226V300H0Z', '#38465a', 0, 'none') + `<g fill="#8b95ab"><ellipse cx="404" cy="52" rx="66" ry="26"/><ellipse cx="368" cy="60" rx="40" ry="20"/><ellipse cx="440" cy="62" rx="38" ry="20"/><ellipse cx="404" cy="36" rx="34" ry="22"/></g>` + P('M410 76L386 136H406L392 196L432 122H410L424 76Z', '#ffe27a', 2, '#fff6cf') + kid(60, 262, '#d8694f', .72) + cat(24, 262);
    if (p) { for (const k of [0, 14, 28]) if (v) g += P(`M${x + k} 108Q${x + k - 18} 148 ${x + k} 188`, 'none', 4, '#fff', `opacity="${1 - k / 40}"`); g += P('M78 274H404M78 266V282M404 266V282', 'none', 3, '#fff') + P(`M404 274H${x}`, 'none', 7, '#ffe27a') + W(180, 44, `雷聲走了 ${Math.round(340 * v)} 公尺`, 22); }
    else g += W(200, 100, '1、2、3……轟！', 26);
    return svg(g, '遠方打雷，一個人在數秒'); } };

/* 4-2 平面鏡，照 Kuo 2026-12-28 的版本：側面看，1 公分 = 1.45 單位，左右距離另外縮小（1 公尺 = 70 單位），反射的高度不受影響。
   身高 160、眼睛高 143，所以頭頂和腳底的反射點在 151.5 和 71.5 公分，中間是 111.5。鏡子高 m，從中間往上下縮。
   鏡子裡看得到的範圍是 80 + m 到 80 − m 公分，算式裡沒有距離 d，所以後退沒有用。m = 80 剛好看到 160 到 0，也就是全身 */
{ const M = 270, G = 340, k = 1.45, y = c => G - c * k, HI = y(151.5), LO = y(71.5), EY = y(143), HEAD = '#ffd23f', FOOT = '#5fe0d6', at = s => { const x = M - s.d * 70, e = x + 9 * 160 / 208 * k; return { x, X: 2 * M - x, e, E: 2 * M - e, ok: s.m >= 80 }; };
const me = (x, f = 1, o = 1) => kid(x, G, '#4f86b8', 160 * k / 208, f, o), D = (x, yy, t, z = 20, a = 'middle', f = '#fff', c = '') => `<text class="${c}" x="${x}" y="${yy}" font-size="${z}" text-anchor="${a}" style="fill:${f};stroke:#26304a">${t}</text>`, ln = (a, b, c, d, f, w, x = '') => P(`M${a} ${b}L${c} ${d}`, 'none', w, f, x), dot = (n, f) => `<g class="${n}">${C(0, 0, 13, f).replace('/>', ' opacity=".35"/>')}${C(0, 0, 6.5, '#fff', f, 3)}</g>`, cross = yy => C(M, yy, 11, '#d9483b', '#fff', 2) + ln(M - 4, yy - 4, M + 4, yy + 4, '#fff', 3) + ln(M + 4, yy - 4, M - 4, yy + 4, '#fff', 3);
const see = s => [Math.min(174, 80 + s.m), Math.max(-12, 80 - s.m)], room = R(0, 0, M, G, '#3d4a69') + R(M, 0, 370, G, '#313c58') + R(0, G, 640, 44, '#26304a');
/* 右邊的小窗：鏡子裡真正看到的樣子，和你面對面，外面淡淡的是被切掉的部分 */
const inset = s => { const q = 1.5, F = 318, [a, b] = see(s), t = F - a * q, h = (a - b) * q, man = o => kid(580, F, '#4f86b8', 160 * q / 208, 1, o, 1); return R(526, 6, 108, 372, '#26304a', 10, '#66749a', 2) + D(580, 32, '鏡中的你', 22) + man(.13) + `<clipPath id="hk-c"><rect x="532" y="${t}" width="96" height="${h}"/></clipPath><g clip-path="url(#hk-c)">${R(532, t, 96, h, '#f4ead8')}${R(532, F, 96, 30, WOOD)}${man(1)}</g>` + R(532, t, 96, h, 'none', 3, '#8fd0ee', 5) + D(580, 366, s.m >= 80 ? '看得到全身' : '頭腳切掉了', 19, 'middle', s.m >= 80 ? '#8ff0c8' : '#ffa69b'); };
const say3 = ok => ok ? ['① 頭頂和腳底的光，射向鏡子', '② 鏡子把光反射，進到眼睛', '③ 大腦沿直線往回找，看到虛像'] : ['① 頭頂和腳底的光，往鏡子射', '② 沒照到鏡子，光照在牆上', '③ 進不了眼睛，頭和腳看不到'];
HOOKS.mirror = { t: '照全身，鏡子要多大？', q: '你身高 160 公分，想買一面掛在牆上的鏡子，剛好照出從頭頂到腳底的全身。鏡子最少要多高？', o: ['至少 160 公分，和人一樣高', '只要 80 公分，身高的一半', '小鏡子也可以，站遠一點就好'], a: 1,
  s: { m: 120, d: 1.5, vir: true }, end: { m: 80, d: 2, vir: true, geo: true },
  lab: { t: '光束實驗', intro: '拉動鏡子的高度，再試著往後退，看頭頂和腳底的光，能不能進到眼睛。', cs: [['m', '鏡子高度', 40, 160, 5, '公分'], ['d', '你離鏡子', 1, 3, .1, '公尺']], tog: [['nor', '法線與角度'], ['vir', '虛像與延長線'], ['geo', '為什麼是一半']], on: ['vir'], len: 6,
    slow: '第一步，頭頂和腳底的光射向鏡子。第二步，光在鏡子反射，進到眼睛。第三步，大腦以為光走直線，往鏡子後面找，就看到了虛像。',
    say: s => s.m === 80 ? '剛剛好！80 公分是身高的一半，頭和腳的光剛好碰到鏡子的上緣和下緣。' : s.m > 80 ? `鏡子 ${s.m} 公分，看得到全身。再縮短看看，最短可以到多少？` : `鏡子 ${s.m} 公分，頭和腳的光照在牆上，進不了眼睛。${s.d >= 2 ? `你已經退到 ${s.d} 公尺，還是看不到。` : '往後退看看，會不會變好？'}`,
    todo: [['把鏡子調到剛好看得到全身的高度', s => s.m === 80], ['鏡子縮到 60 公分以下，再退到 2.5 公尺以上，看腳會不會跑出來', s => s.m <= 60 && s.d >= 2.5], ['打開「為什麼是一半」，看兩個反射點在哪裡', s => s.geo]] },
  sum: { t: '重點與會考題', say: '鏡子最少要身高的一半，而且和你離鏡子多遠沒有關係。', p: [['最少要身高的一半', '鏡子剛好在你和虛像的正中間，所以 160 公分的人，只要 80 公分的鏡子。鏡子掛的高度也要對。'], ['和距離無關', '你退後，虛像也跟著退後，兩個反射點的高度都不變。鏡子太短，退再遠也看不到腳。'], ['虛像在鏡子後面', '虛像和你一樣高、一樣正立，離鏡子也一樣遠。光沒有真的到鏡子後面。']],
    quiz: { q: '小華身高 170 公分，站在鏡子前 2 公尺。他再往後退 1 公尺，想看到全身，最短的鏡子會怎麼變？', o: ['變長，因為人變遠了', '變短，因為看得比較廣', '不變，還是 85 公分', '不變，還是 170 公分'], a: 2, yes: '答對了。170 的一半是 85 公分，和距離沒有關係。', no: '再想想。往後退的時候，兩個反射點的高度有變嗎？最短的鏡子是身高的幾分之幾？' } },
  why: '鏡子裡的你，到底離鏡子多遠？去實驗量量看。',
  key: '鏡子裡的你和你，離鏡子一樣遠，所以鏡子剛好在眼睛和像的正中間，只要身高的一半。你退後，像也退後，這個一半不會變。鏡子掛的高度也要對，上緣要在眼睛和頭頂的中間。',
  draw: (s, p) => { if (!p) return svg(room + R(M - 8, 70, 13, 240, 'none', 3, '#ffd23f').replace('/>', ' stroke-dasharray="8 7"/>') + me(130) + cat(40, G) + D(440, 170, '鏡子最少', 34) + D(440, 214, '要多高？', 34), '一個人站在鏡子前面', 640, 384);
    const { x, X, e, E, ok } = at(s), [a, b] = see(s), top = y(111.5 + s.m / 2), tone = (f, o) => `opacity="${o}"`; let g = room + ln(M, 40, M, G, '#8a93aa', 5);
    if (s.geo) g += P(`M${e} ${EY}L${E} ${y(160)}V${G}Z`, HEAD, 0, 'none', 'opacity=".2"');
    if (s.vir) { g += me(X, -1, .13) + `<clipPath id="hk-i"><rect x="${M}" y="${y(a)}" width="256" height="${(a - b) * k}"/></clipPath><clipPath id="hk-j"><rect class="sweep" x="${M}" y="0" width="256" height="384"/></clipPath><g clip-path="url(#hk-i)">${me(X, -1, .3)}<g clip-path="url(#hk-j)" class="im">${me(X, -1, .95)}</g></g>`; if (ok) g += ln(M, HI, E, y(160), HEAD, 2.5, 'stroke-dasharray="7 7" opacity=".45"') + ln(M, LO, E, G, FOOT, 2.5, 'stroke-dasharray="7 7" opacity=".45"') + `<g class="ext">${ln(M, HI, E, y(160), HEAD, 4, 'stroke-dasharray="9 7" class="e1"')}${ln(M, LO, E, G, FOOT, 4, 'stroke-dasharray="9 7" class="e2"')}</g>`; }
    g += me(x) + R(M - 5, top, 10, s.m * k, '#8fd0ee', 2, '#fff', 1.5) + ln(e, y(160), M, HI, HEAD, 3, tone(0, .6)) + ln(e, G, M, LO, FOOT, 3, tone(0, .6)); if (ok) g += ln(M, HI, e, EY, HEAD, 3, tone(0, .9)) + ln(M, LO, e, EY, FOOT, 3, tone(0, .9));
    if (s.nor) { const n = Math.min(74, M - e - 6), v = Math.atan2(LO - EY, M - e), w = 44, arc = f => P(`M${M} ${LO}L${M - w} ${LO}A${w} ${w} 0 0 ${f > 0 ? 1 : 0} ${M - w * Math.cos(v)} ${LO - f * w * Math.sin(v)}Z`, f > 0 ? '#ffd23f' : '#5fe0d6', 0, 'none', 'opacity=".55"'); g += (ok ? arc(1) + arc(-1) + D(M + 12, LO + 30, '入射角＝反射角', 20, 'start') : '') + ln(M - n, HI, M, HI, '#fff', 2, 'stroke-dasharray="5 5"') + ln(M - n, LO, M, LO, '#fff', 2, 'stroke-dasharray="5 5"') + D(M + 12, LO + 6, '法線', 20, 'start'); }
    if (s.geo) g += ln(M, HI, M, LO, HEAD, 6) + D(M - 10, y(104), '80', 26, 'end', HEAD) + ln(X, y(160), X, G, HEAD, 4) + D(X, y(74), '160', 26, 'middle', HEAD);
    if (!ok) g += cross(HI) + cross(LO) + R(M + 18, LO - 16, 168, 32, '#d9483b', 6) + D(M + 102, LO + 7, '光沒有照到鏡子', 21).replace('stroke:#26304a', 'stroke:none');
    g += D(M, Math.min(top - 8, 98), `鏡子 ${s.m} 公分`, 21) + ln(x, 351, X, 351, '#8a93aa', 2) + ln(M, 345, M, 357, '#8a93aa', 2) + [(x + M) / 2, (X + M) / 2].map(v => D(v, 358, `${s.d} m`, 20)).join('') + D(x, 380, '你', 20) + (s.vir ? D(X, 380, '虛像', 20) : '') + R(0, 0, 520, 32, '#26304a') + D(10, 23, say3(ok)[2], 20, 'start', '#fff', 'cap') + dot('p1', HEAD) + dot('p2', FOOT) + inset(s);
    return svg(g, `鏡子高 ${s.m} 公分，你離鏡子 ${s.d} 公尺，${ok ? '看得到全身' : '看不到頭和腳'}`, 640, 384).replaceAll('class="p1"', 'class="p1" visibility="hidden"').replaceAll('class="p2"', 'class="p2" visibility="hidden"'); },
  /* 光點跑一圈 6 秒：射向鏡子、反射進眼睛、虛線往鏡子後面長出去，虛像跟著顯現。t 是這一圈的第幾秒 */
  tick: (pic, s, t) => { const { X, e, E, ok } = at(s), $ = c => pic.querySelector('.' + c), n = t < 1.3 ? 0 : t < 2.6 ? 1 : 2, u = Math.min(1, n ? n < 2 ? (t - 1.3) / 1.3 : (t - 2.6) / 1.5 : t / 1.3), mix = (a, b) => a + (b - a) * u, c = say3(ok)[n]; if ($('cap').textContent !== c) $('cap').textContent = c;
    [['p1', y(160), HI], ['p2', G, LO]].forEach(([q, from, hit]) => { const p = $(q), end = q === 'p1' ? y(160) : G, [px, py, o] = !n ? [mix(e, M), mix(from, hit), 1] : !ok ? [M, hit, n < 2 ? 1 - u : 0] : n < 2 ? [mix(M, e), mix(hit, EY), 1] : [mix(M, E), mix(hit, end), s.vir ? .8 * (1 - Math.max(0, u - .85) / .15) : 0]; p.setAttribute('transform', `translate(${px},${py})`); p.setAttribute('opacity', o); p.setAttribute('visibility', 'visible'); });
    if (!s.vir) return; $('sweep').setAttribute('width', n < 2 ? 0 : (X + 45 - M) * u); $('im').setAttribute('opacity', u < 1 ? 1 : .82 + .18 * Math.cos((t - 4.1) * 5)); if (ok) [['e1', HI, y(160)], ['e2', LO, G]].forEach(([q, a, b]) => $(q).setAttribute('d', n < 2 ? `M${M} ${a}` : `M${M} ${a}L${mix(M, E)} ${mix(a, b)}`)); } }; }

/* 4-3 折射，光點動畫照 Kuo 2026-12-28 的版本。水底看起來的位置照折射定律算（n = 1.333，溪中間水深 80 公分，眼睛離水面 150 公分，1 公分 = 1.3 單位）。
   狀態 v 是從岸邊往前走幾公分，水底從岸邊斜斜往下，走到 156 公分左右變平 */
{ const S = 1.3, W = 225, EX = 112, H = 150, N = 1.333, rad = Math.PI / 180, X0 = 103, D = 80, B = W + D * S, EY = W - H * S, SX = 330, SUN = '#ffd97a', IMG = '#ffab9b';
const deep = x => { const u = Math.min(1, Math.max(0, (x - 118) / 188)); return D * u * u * (3 - 2 * u); }, bed = x => W + S * deep(x);
/* 眼睛往下看的角度 a 和水深 d，決定看到水底哪一點，還有那一點看起來多深 */
const look = (a, d) => { const tw = Math.tan(Math.asin(Math.sin(a * rad) / N)), ta = Math.tan(a * rad); return { x: EX + S * (H * ta + d * tw), d: a < .1 ? d / N : d * tw / ta }; };
const aim = (x, d) => { let lo = 0, hi = 75; for (let i = 0; i < 40; i++) { const m = (lo + hi) / 2; look(m, d).x < x ? lo = m : hi = m; } return lo; }, seen = x => W + S * look(aim(x, deep(x)), deep(x)).d;
const curve = f => { let o = ''; for (let x = 118; x <= 646; x += 6) o += `L${x} ${f(x).toFixed(1)}`; return o; }, real = curve(bed), fake = curve(seen), VY = seen(SX), HIT = EX + S * H * Math.tan(aim(SX, D) * rad), MID = X0 + 240 * S;
const stone = f => [175, 228, 275, 480, 545, 610].map((x, i) => `<ellipse cx="${x}" cy="${f(x) + 3}" rx="${13 + i % 3 * 6}" ry="${6 + i % 2 * 3}" fill="${['#8c8f86', '#a59b86', '#77807f'][i % 3]}" stroke="#4c554f" stroke-width="1.5"/>`).join('');
const pebble = (y, x = '') => `<ellipse cx="${SX}" cy="${y - 5}" rx="19" ry="11" fill="#e08a3c" stroke="${K}" stroke-width="2.5" ${x}/>`, sand = c => P(`M112 400V${W}${c}V400Z`, '#b9a27a', 0, 'none');
const L = (x, y, t, z = 22, c = '', a = 'start') => `<text class="${c}" x="${x}" y="${y}" font-size="${z}" text-anchor="${a}" style="fill:#fff;stroke:#26304a">${t}</text>`, spot = (c, f) => `<g class="${c}" visibility="hidden">${C(0, 0, 10, f).replace('/>', ' opacity=".28"/>')}${C(0, 0, 4.5, '#fff', f, 2)}</g>`;
const cap = ['① 石頭的光，從水底射向水面', '② 光離開水面就轉彎，偏離法線', '③ 大腦往回直直找，看到虛像'];
HOOKS.refr = { t: '溪水看起來很淺，真的嗎？', q: '夏天的溪邊，水很清，一眼就看到底，看起來只到膝蓋。真的走下去，水會到哪裡？', o: ['還不到膝蓋', '剛好到膝蓋', '到大腿根'], a: 2,
  s: { v: 0, nor: true, vir: true }, end: {},
  go: [{ id: 'r', t: '走下水', do: '換你走下水。慢慢往前走，看水會淹到哪裡。', c: ['v', '往前走', 0, 240, 5, '公分'], auto: '自動走過去', done: s => s.v >= 240, r: '走到溪中間，水深 80 公分，水到大腿根，比看起來深多了。', ask: '眼睛是怎麼被騙的？回到岸上，打開光線透視看看。', next: '打開光線透視' }],
  lab: { t: '光線透視', intro: '看金色的光點。它從石頭出發，在水面轉彎，再進到你的眼睛。', cs: [], tog: [['nor', '法線'], ['vir', '虛像與延長線']], on: ['vir'], len: 6.6, todo: [],
    slow: '石頭的光從水底出發，一離開水面就轉彎，偏離法線，再進到你的眼睛。可是大腦以為光只會走直線，所以直直往回找，看到比較高的虛像，水就變淺了。',
    steps: [['水中出發', 0, '石頭的光從水底出發，射向水面。光在水裡走得比較慢。'], ['水面轉彎', 1.6, '光一離開水面，進到空氣就變快，同時轉彎，偏離法線，再進到你的眼睛。'], ['看到虛像', 2.8, '可是大腦以為光只會走直線，所以直直往回找。找到的地方比較高，那是石頭的虛像，水就變淺了。']] },
  why: '光為什麼在水面會轉彎？什麼時候又完全不轉彎？去實驗找出來。',
  key: '光從水進到空氣會偏離法線，大腦卻以為光走直線，所以看到的是比較高的虛像，水就變淺了。去溪邊或水池，千萬別用眼睛判斷深淺。',
  draw: (s, p) => { const walk = p === 1 && s.v > 0, x = X0 + s.v * S, foot = x < 118 ? 220 : Math.max(220, bed(x)), wet = deep(x), bare = !p || p === 1 && !walk;
    let g = R(0, 0, 640, 230, SKY) + P('M130 225Q220 96 330 160Q430 70 640 150V225Z', '#9cc3a0', 0, 'none') + P('M250 225Q380 150 470 186Q560 150 640 190V225Z', '#76a883', 0, 'none') + R(100, W, 540, 175, SEA) + (bare ? sand(fake) + stone(seen) + pebble(VY) : sand(real) + stone(bed) + pebble(B));
    const bank = P('M0 222H126L118 400H0Z', '#8a7550', 0, 'none') + R(0, 218, 128, 14, '#6f9f5c') + cat(42, 222);
    if (p === 2) g += bank + R(0, 0, 640, 400, '#1f2a44').replace('/>', ' opacity=".52"/>') + pebble(B) + P('M' + fake.slice(1), 'none', 2.5, '#fff', 'stroke-dasharray="3 8" opacity=".55"') + P(`M126 ${W}H640`, 'none', 2.5, '#d8eef2') + kid(X0, 220);
    else { g += bank + kid(x, foot, '#4f86b8', 1, 1, 1, 0, walk ? 17 * Math.sin(s.v / 40 * Math.PI) : 0);
      /* 整片水蓋在人的前面，水面下的身體自然變淡，不會有方框 */
      if (walk) g += P(`M118 ${W}${real}V${W}Z`, '#58b0bb', 0, 'none', 'opacity=".4"') + P('M' + fake.slice(1), 'none', 3.5, '#fff', 'stroke-dasharray="4 8"');
      g += P(`M126 ${W}H640`, 'none', 4, '#fff'); if (wet > 3) { const w = 24 + 5 * Math.abs(Math.cos(s.v / 40 * Math.PI)); g += `<g fill="none" stroke="#fff"><ellipse cx="${x}" cy="${W}" rx="${w}" ry="4.5" stroke-width="2.5"/><ellipse cx="${x}" cy="${W}" rx="${w + 16}" ry="7.5" stroke-width="2" opacity=".55"/></g>`; } }
    const gauge = (gx, y) => P(`M${gx} ${W + 5}V${y - 3}M${gx - 9} ${W + 5}H${gx + 9}M${gx - 9} ${y - 3}H${gx + 9}`, 'none', 4);
    if (!p) g += gauge(400, seen(400)) + T(416, (W + seen(400)) / 2 + 10, '看起來只到膝蓋', 24, 'start');
    if (walk) g += (wet > 12 ? gauge(x + 54, foot) + T(x + 68, (W + foot) / 2 + 18, `水深 ${Math.round(wet)} 公分`, 24, 'start') : '') + T(380, 388, '白色虛線：剛才看到的水底', 24);
    if (p === 2) { const seg = (a, b, c, d, f, w, z = '') => P(`M${a} ${b}L${c} ${d}`, 'none', w, f, z);
      if (s.nor) g += seg(HIT, W - 74, HIT, W + 84, '#fff', 2, 'stroke-dasharray="6 6" opacity=".8"') + L(HIT + 10, W - 52, '法線');
      g += seg(SX, B - 6, HIT, W, SUN, 2.5, 'opacity=".75"') + seg(HIT, W, EX, EY, SUN, 2.5, 'opacity=".75"') + L(SX + 28, B + 22, '真正的石頭');
      if (s.vir) g += seg(HIT, W, SX, VY - 5, IMG, 2.5, 'class="ext" stroke-dasharray="7 7"') + pebble(VY, 'class="img" opacity=".75"') + L(SX + 28, VY + 4, '看到的石頭（虛像）', 22, 'img');
      g += C(HIT, W, 5, 'none', SUN, 2).replace('/>', ' class="ring" opacity="0"/>') + spot('p1', SUN) + spot('p2', IMG) + R(150, 8, 482, 38, '#26304a', 8) + L(164, 35, cap[2], 23, 'cap'); }
    return svg(g, p === 2 ? '石頭的光在水面偏離法線進入眼睛，往回延長的虛線指向比較高的虛像' : walk ? `一個人從岸邊走進溪水，水深 ${Math.round(wet)} 公分` : '一個人站在溪邊看水底', 640, 400); },
  /* 一圈 6.6 秒：水裡慢慢走到水面，轉彎後變快進到眼睛，虛線往回長，虛像再慢慢浮現 */
  tick: (pic, s, t) => { const $ = c => pic.querySelector('.' + c), n = t < 1.6 ? 0 : t < 2.8 ? 1 : 2, mix = (a, b, u) => a + (b - a) * u, put = (e, x, y, o) => { e.setAttribute('transform', `translate(${x},${y})`); e.setAttribute('opacity', o); e.setAttribute('visibility', 'visible'); }, c = n > 1 && !s.vir ? '③ 打開「虛像與延長線」看看' : cap[n]; if ($('cap').textContent !== c) $('cap').textContent = c;
    const u = n ? Math.min(1, (t - 1.6) / 1.2) : t / 1.6, ring = Math.min(1, Math.max(0, (t - 1.6) / .7)); n ? put($('p1'), mix(HIT, EX, u), mix(W, EY, u), n > 1 ? 0 : Math.min(1, (1 - u) * 6)) : put($('p1'), mix(SX, HIT, u), mix(B - 6, W, u), 1);
    $('ring').setAttribute('r', 5 + ring * 16); $('ring').setAttribute('opacity', ring && ring < 1 ? .6 * (1 - ring) : 0); if (!s.vir) return;
    const e = Math.min(1, Math.max(0, (t - 2.8) / 1.5)), x = mix(HIT, SX, e), y = mix(W, VY - 5, e), show = Math.min(1, Math.max(0, (t - 4) / .9)); $('ext').setAttribute('d', `M${HIT} ${W}L${x} ${y}`); put($('p2'), x, y, e > 0 && e < 1 ? .9 : 0);
    pic.querySelectorAll('.img').forEach((q, i) => q.setAttribute('opacity', i ? show : show < 1 ? show * .85 : .7 + .15 * Math.cos((t - 4.9) * 5))); } }; }

/* 5-3 沸騰：火力只改變氣泡和水蒸氣，不改變溫度 */
HOOKS.melt = { t: '水滾了再開大火，麵會更快熟嗎？', q: '水已經滾了，麵還在鍋子裡煮。把火開到最大，水會變得更燙嗎？', o: ['會，火越大，水越燙', '會，但只高一點點', '不會，水還是一樣燙'], a: 2,
  c: ['火力', 1, 10, 1, 2, ''], todo: '把火慢慢開大，看溫度計，也看鍋子裡和鍋子上面。', done: v => v >= 10, r: '火開到最大，溫度計還是 100℃。變多的是水蒸氣，水會比較快燒乾。', why: '火給的熱變多了，水卻沒有更燙。多出來的熱跑去哪裡了？去實驗找找看。',
  key: '沸騰的時候，熱都拿去把水變成水蒸氣，所以溫度停在沸點。水滾以後轉小火，只要保持沸騰，麵一樣會熟，還可以省瓦斯。壓力鍋煮得快，是因為鍋內壓力大，沸點變高了。',
  draw: (v, p) => { const f = p ? v : 2; let g = R(0, 0, 480, 300, WALL) + R(60, 262, 280, 38, '#566179', 4, K); for (let i = 0; i < 6; i++) g += flame(110 + i * 36, 262, .45 + f * .055);
    g += P('M84 100H316V214Q316 228 302 228H98Q84 228 84 214Z', '#a9dbe4', 0, 'none'); for (let i = 0; i < 5; i++) g += P(`M${106 + i * 40} 196q10 -14 20 0t20 0`, 'none', 5, '#f0d58c'); for (let i = 0; i < f * 7; i++) g += C(96 + rnd(i) * 208, 112 + rnd(i + 50) * 106, 3 + rnd(i + 99) * 5, '#ffffffb0', '#5b9fb8', 1.5);
    g += P('M80 78V214Q80 232 98 232H302Q320 232 320 214V78M80 120H52V136H80M320 120H348V136H320', 'none', 5); for (let i = 0; i < f; i++) { const x = 96 + (i * 67 % 208); g += P(`M${x} 88q-12 -14 0 -28t0 -28`, 'none', 5, '#ffffff', 'opacity=".85"'); }
    g += R(404, 40, 22, 180, '#fff', 11, K) + C(415, 232, 20, '#d8694f', K, 2.5) + R(410, p ? 92 : 214, 10, p ? 130 : 8, '#d8694f'); 
    return svg(g + (p ? P('M396 92H434', 'none', 3) + T(415, 30, '100℃', 24) : T(415, 30, '幾度？', 22)), '爐子上一鍋滾水和溫度計'); } };

/* 5-4 熱的傳播：示意，包毛巾的融得慢 */
HOOKS.trans = { t: '冰塊包上毛巾，會更快融化嗎？', q: '夏天的桌上有兩塊一樣大的冰。一塊直接放在盤子上，一塊用毛巾包起來。哪一塊會先融化？', o: ['包毛巾的，毛巾很保暖', '沒包的那一塊', '兩塊一樣快'], a: 1,
  c: ['過了幾分鐘', 0, 60, 5, 0, '分鐘'], todo: '拉動時間，看兩塊冰剩下多少。右邊的毛巾掀開一角給你看。', done: v => v >= 60, r: '沒包的先融完，包毛巾的還剩一大塊。毛巾沒有讓冰變暖，反而替它擋住了熱。', why: '冬天的棉被讓你變暖，夏天的毛巾讓冰不融化。它們到底做了什麼？去實驗看熱怎麼走。',
  key: '毛巾和棉被自己不會發熱，只是裡面有很多不太流動的空氣，熱很難傳過去。外面的熱進不來，冰就融得慢；身體的熱出不去，你就覺得暖。保溫瓶能保冰也能保溫，道理一樣。',
  draw: (v, p) => { const ice = (x, k) => { const s = 74 * Math.cbrt(Math.max(0, k)); return s < 6 ? '' : R(x - s / 2, 214 - s, s, s, '#c9ecf5', 7, '#4f93ac') + P(`M${x - s * .3} ${214 - s * .75}L${x - s * .05} ${214 - s * .75}`, 'none', 4, '#fff'); }, pud = (x, k) => k > .02 ? `<ellipse cx="${x}" cy="216" rx="${26 + 52 * k}" ry="${3 + 5 * k}" fill="#7cc4da"/>` : '', plate = x => `<ellipse cx="${x}" cy="220" rx="92" ry="13" fill="#fff" stroke="${K}" stroke-width="2.5"/>`, a = v / 60, b = a * .35;
    return svg(R(0, 0, 480, 300, WALL) + C(430, 44, 24, '#f7c948') + R(0, 216, 480, 84, WOOD) + plate(125) + pud(125, a) + ice(125, 1 - a) + plate(355) + pud(355, b * .8) + ice(355, 1 - b) + P('M282 214Q274 132 318 126L352 124Q346 170 366 214Z', '#e79a86') + P('M296 204Q294 150 322 140M318 206Q320 158 338 136', 'none', 2, '#c26f5b') + (p ? P('M352 124Q404 120 420 150Q396 142 376 156Q362 140 352 124Z', '#e79a86') : P('M340 125Q432 118 430 214H350Z', '#e79a86') + P('M372 204Q372 152 362 138M402 204Q402 160 388 142', 'none', 2, '#c26f5b')) + T(125, 268, p ? `沒包：剩 ${Math.round((1 - a) * 100)}%` : '直接放', 18) + T(355, 268, p ? `包毛巾：剩 ${Math.round((1 - b) * 100)}%` : '包毛巾', 18) + (p ? T(20, 34, '示意圖，快慢會隨室溫和毛巾改變', 14, 'start') : ''), '兩塊冰，一塊包著毛巾'); } };

/* 6-3 原子：鉛 82、鉈 81、汞 80、金 79 */
HOOKS.atom = { t: '鉛能不能變成金？', q: '鉛很便宜，金子很貴。古時候的煉金術士，一輩子都想把鉛變成金。你覺得要怎麼做才行？', o: ['用非常高的溫度燒它', '泡進最強的酸', '從原子核拿走 3 個質子'], a: 2,
  c: ['拿走的質子', 0, 3, 1, 0, '個'], todo: '從鉛的原子核，一次拿走一個質子，看它變成誰。', done: v => v >= 3, r: '82 減 3 等於 79，它就變成金了。用火燒、泡酸，都動不到原子核。', why: '少一個質子，就換一種元素。那少一個中子，或少一個電子呢？去實驗拆拆看。',
  key: '質子數決定它是哪一種元素。中子數變了，還是同一種元素，只是質量不同；電子數變了，會變成離子。科學家真的用粒子加速器做出過極少量的金，花的錢比金子貴太多了。',
  draw: (v, p) => { if (!p) return svg(R(0, 0, 480, 300, '#4b4560') + R(0, 226, 480, 74, '#6d5138') + P('M66 226L84 172H182L200 226Z', '#8f97a3') + P('M84 172L100 158H196L182 172M182 172L200 226L214 208L196 158', '#a9b1bc') + T(134, 206, '鉛', 24) + P('M290 226L308 172H406L424 226Z', '#f0c040') + P('M308 172L324 158H420L406 172M406 172L424 226L438 208L420 158', '#ffe08a') + T(358, 206, '金', 24) + P('M222 190H270M256 176L272 190L256 204', 'none', 6, '#fff') + T(246, 160, '？', 34), '一塊鉛和一塊金');
    const [n, s, z] = [['鉛', 'Pb', 82], ['鉈', 'Tl', 81], ['汞', 'Hg', 80], ['金', 'Au', 79]][v]; let g = ''; for (let i = 130; i >= 0; i--) { const a = i * 2.39996, r = 8.4 * Math.sqrt(i + .5); g += C(148 + r * Math.cos(a), 148 + r * Math.sin(a), 8.5, i % 5 < 2 ? '#d8694f' : '#a7b0c0', K, 1); }
    for (let i = 0; i < v; i++) g += C(56 + i * 32, 278, 11, '#d8694f', K); return svg(R(0, 0, 480, 300, WALL) + g + (v ? T(150, 284, `拿走了 ${v} 個`, 16, 'start') : '') + R(290, 56, 150, 170, v === 3 ? '#ffd968' : '#e3e7ef', 12, K, 3) + T(306, 88, z, 24, 'start') + T(365, 150, s, 54) + T(365, 204, n, 34) + T(365, 256, `質子 ${z} 個`, 19) + T(148, 24, '原子核示意圖，紅色是質子', 14), `質子 ${z} 個，是${n}`); } };
}
const hookOf = id => { const H = HOOKS[id]; if (!H || H.go || H.lab) return H; const [name, lo, hi, step, v, unit] = H.c;
  return { ...H, s: { v }, end: { v: hi }, go: [{ id: 'r', do: H.todo, c: ['v', name, lo, hi, step, unit], done: s => H.done(s.v), r: H.r }], draw: (s, p) => H.draw(s.v, p) }; };
/* 每一句旁白：{ 檔名結尾: 文字 }。q 是懸念，r 是動手的結果，r1、r2 是透視的開頭和重播，x1 是重點 */
const hookLines = id => { const H = hookOf(id), o = { q: H.q }; H.go?.forEach((g, i) => o[g.id || `g${i + 1}`] = g.r + (g.ask || (i === H.go.length - 1 ? H.why : ''))); if (H.lab) { o.r1 = H.lab.intro; o.r2 = H.lab.slow; } if (H.sum) o.x1 = H.sum.say; return o; };
