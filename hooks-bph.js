/* 二下 3-3 pH 值，照 Kuo 2027-01-02 的 3_ph.html：A 酸鹼中和、B 加水稀釋、C 指示劑和翹翹板、D 盲測神探。格式見 hooks.js 檔頭。
   按鈕旁白（TIPS）和重點圖（PICS）也寫在這裡，標籤要放在 points.js 後面。
   改過的觀念：
   - 中和的濃度改成課本的 1 M。原本 0.1 M 只會升溫不到 1℃，不會到 28.5℃；這裡照 1 M 算，不算散到空氣的熱，最高約 31.9℃，升溫的線是彎的
   - 離子圖的標題和線不合：Cl⁻ 不變、H⁺ 變少，是把氫氧化鈉滴進鹽酸
   - 稀釋時，水分出來的 H⁺ 不是一直 10⁻⁷：鹽酸的 0.10 加水的 0.95，才是 1.05（×10⁻⁷）
   - 會考題的附圖不先寫出答案；酚酞在中性和酸性都沒有顏色，只用酚酞不能確定
   - 酚紅、[H⁺]×[OH⁻] 課本沒有，標成補充 */
{
const { K, P, C, R, N, L, svg, desk, arms, op, n1, pill, bar, DARK, INK } = DRAW, GOLD = '#ffd23f', RED = '#c0392b', BLUE = '#1f5fbf', OK = '#15803d', AMB = '#b45309', TEAL = '#0f766e', VIO = '#6d4bc3', GREY = '#52607a', LINE = '#ccd2e0', w = {};
const card = (x, y, a, h, f = '#fff', c = LINE) => R(x, y, a, h, f, 12, c, 2.4), clamp = (a, b, c) => Math.max(a, Math.min(b, c)), lg = Math.log10, f1 = x => x.toFixed(1), line = (d, c, z = 3.4, e = '') => P(d, 'none', z, c, e), dash = 'stroke-dasharray="7 6"';
const SUP = { '-': '⁻', 0: '⁰', 1: '¹', 2: '²', 3: '³', 4: '⁴', 5: '⁵', 6: '⁶', 7: '⁷', 8: '⁸', 9: '⁹' }, sup = n => [...String(n)].map(c => SUP[c]).join(''), sci = v => { let e = Math.floor(lg(v) + 1e-9), m = v / 10 ** e; if (m >= 9.995) { m /= 10; e++; } return `${m.toFixed(2)}×10${sup(e)}`; };
/* 水的 H⁺ 和 OH⁻ 都算進去：x² − c·x − 10⁻¹⁴ ＝ 0 */
const root = c => (c + Math.sqrt(c * c + 4e-14)) / 2, phOf = c => c >= 0 ? -lg(root(c)) : 14 + lg(root(-c));
/* A：1 M、20 mL 的瓶子，滴 1 M。中和 1 莫耳放熱 57.3 千焦，混合後 1 mL 的熱容量當作 4.18 焦 */
const titr = (v, dir) => { const a = dir === 'acid', e = Math.max(0, 20 - v), x = Math.max(0, v - 20); return { pH: phOf((a ? 20 - v : v - 20) / (20 + v)), T: 25 + 57.3 * Math.min(v, 20) / 4.18 / (20 + v), H: a ? e : x, OH: a ? x : e, Cl: a ? 20 : v, Na: a ? v : 20 }; };
const IND = { uni: '廣用', phe: '酚酞', lit: '石蕊', red: '酚紅' };
const hue = (k, p) => k === 'uni' ? p < 3 ? ['#e23b3b', '紅色'] : p < 5 ? ['#f27a1a', '橘色'] : p < 6.5 ? ['#eec31b', '黃色'] : p <= 7.5 ? ['#35b455', '綠色'] : p < 9.5 ? ['#149a94', '藍綠色'] : p < 11.5 ? ['#2f63dc', '藍色'] : ['#7a3fd0', '紫色']
  : k === 'phe' ? p < 8.2 ? ['#e6eef6', '沒有顏色'] : p < 9.5 ? ['#f7aecb', '淡紅色'] : ['#dd2f74', '紅色'] : k === 'lit' ? p < 5 ? ['#e04848', '紅色'] : p <= 8 ? ['#8d68cf', '紫色'] : ['#3a63d6', '藍色'] : p < 6.8 ? ['#eec31b', '黃色'] : p <= 8 ? ['#f2862a', '橘色'] : ['#d92f2f', '紅色'];
const SPEC = { H: ['H⁺', RED], OH: ['OH⁻', TEAL], Na: ['Na⁺', VIO], Cl: ['Cl⁻', AMB] };

const gear = (s, d) => { const a = s.dir === 'acid', T = w.time, x = 112, h = hue(s.ind, d.pH), ly = 252 - s.vol * .75, hw = y => 19 + (y - 176) * .46, full = 92 * (1 - s.vol / 40); let g = card(8, 8, 256, 330);
  g += R(x - 13, 18, 26, 100, '#f8fbff', 3, K, 2.4) + R(x - 11, n1(115 - full), 22, n1(full), a ? '#9fe0d8' : '#f6b4b4', 1, 'none', 0) + R(x - 20, 118, 40, 9, '#64748b', 3, K, 2) + P(`M${x - 4} 127V142L${x} 150L${x + 4} 142V127Z`, '#94a3b8', 2) + N(x + 22, 44, a ? '氫氧化鈉' : '鹽酸', 19, 'start', a ? TEAL : RED) + N(x + 22, 68, `滴 ${f1(s.vol)} mL`, 19, 'start', INK);
  if (w.drop > 0) g += C(x, n1(152 + (1 - w.drop) * (ly - 152)), 5.5, a ? TEAL : RED, '#fff', 1.4);
  g += P(`M${n1(x - hw(ly))} ${n1(ly)}H${n1(x + hw(ly))}L${x + 69} 286Q${x + 72} 293 ${x + 62} 293H${x - 62}Q${x - 72} 293 ${x - 69} 286Z`, h[0], 0, 'none') + P(`M${x - 19} 158V176L${x - 71} 284Q${x - 76} 295 ${x - 62} 295H${x + 62}Q${x + 76} 295 ${x + 71} 284L${x + 19} 176V158`, 'none', 3.2) + N(x, 288, a ? '原本：鹽酸' : '原本：氫氧化鈉', 18, 'middle', h[1] === '沒有顏色' || h[1] === '淡紅色' || h[1] === '黃色' ? INK : '#fff');
  const mh = clamp(8, 148, (w.T - 24) / 10 * 148); g += R(218, 96, 18, 168, '#f6f8fb', 9, K, 2.2) + C(227, 270, 14, '#d9483b', K, 2.2) + R(223, n1(260 - mh), 8, n1(mh + 4), '#d9483b', 3, 'none', 0) + N(224, 312, `${f1(w.T)}℃`, 20, 'middle', RED);
  return g + N(96, 325, `${IND[s.ind]}：${h[1]}`, 20, 'middle', INK); };
/* 右邊四種圖 */
const axes = (x0, x1, y0, y1, ys, my, unit) => ys.map(v => P(`M${x0} ${n1(my(v))}H${x1}`, 'none', 1.3, '#dfe5ee') + N(x0 - 8, n1(my(v) + 6), v, 18, 'end', GREY)).join('') + line(`M${x0} ${y0}V${y1}H${x1}`, K, 2.6) + unit;
const GX = v => 324 + v * 7.2, ticks = [0, 20, 40].map(v => N(GX(v), 296, v, 18, 'middle', GREY)).join('') + N(468, 322, '滴了幾 mL', 19, 'middle', INK);
const path = (f, n = 80) => Array.from({ length: n + 1 }, (_, i) => { const v = i * 40 / n, [x, y] = f(v); return `${i ? 'L' : 'M'}${n1(x)} ${n1(y)}`; }).join('');
const curve = (s, d) => { const my = p => 274 - p * 14; return N(450, 40, `現在 pH ${Math.abs(d.pH).toFixed(2)}`, 23, 'middle', d.pH < 6.9 ? RED : d.pH > 7.1 ? TEAL : OK) + axes(324, 618, 70, 274, [0, 7, 14], my, ticks) + line(`M324 ${my(7)}H618`, OK, 2.2, dash) + line('M468 70V274', '#94a3b8', 2, dash) + line(path(v => [GX(v), my(titr(v, s.dir).pH)], 160), BLUE) + (s.vol >= 20 ? N(s.dir === 'acid' ? 480 : 456, 204, '剛好中和', 19, s.dir === 'acid' ? 'start' : 'end', OK) : '') + C(n1(GX(s.vol)), n1(my(d.pH)), 8, '#fff', BLUE, 4); };
const heat = (s, d) => { const my = t => 274 - (t - 24) * 20; return N(450, 40, `現在 ${f1(d.T)}℃`, 23, 'middle', RED) + axes(324, 618, 70, 274, [25, 30], my, ticks) + line('M468 70V274', '#94a3b8', 2, dash) + line(path(v => [GX(v), my(titr(v, s.dir).T)]), '#e8b4ae', 3.4) + line(path(v => [GX(v * s.vol / 40), my(titr(v * s.vol / 40, s.dir).T)]), RED, 4.4) + C(n1(GX(s.vol)), n1(my(d.T)), 8, '#fff', RED, 4) + (s.vol >= 20 ? N(468, 96, '剛好中和，最熱', 19, 'middle', OK) : ''); };
const bars = (s, d) => N(452, 40, '瓶子裡有多少離子', 21, 'middle', INK) + [['H⁺', d.H, RED, 1], ['OH⁻', d.OH, TEAL, 1], ['Cl⁻', d.Cl, AMB, 0], ['Na⁺', d.Na, VIO, 0], ['總數', d.H + d.OH + d.Cl + d.Na, DARK, 0]].map(([t, v, c, re], i) => { const x = 286 + i * 69, h = Math.max(3, v * 2.5); return op(R(x, n1(286 - h), 48, n1(h), c, 5, 'none', 0) + N(x + 24, n1(278 - h), Math.round(v), 21, 'middle', c) + N(x + 24, 312, t, 20, 'middle', INK), s.spec && re ? .25 : 1); }).join('') + P('M276 287H624', 'none', 2.6);
const SLOT = { home: [1, 4, 7, 10], react: [0, 3, 6, 9], add: [2, 5, 8, 11, 12, 13, 14, 15] };
const lens = (s, d) => { const a = s.dir === 'acid', T = w.time, x = 450, y = 184, n = s.vol <= 20 ? Math.floor(s.vol / 5) : Math.ceil(s.vol / 5), list = [...SLOT.home.map(i => [i, a ? 'Cl' : 'Na']), ...SLOT.react.flatMap((i, j) => n <= 4 ? j < 4 - n ? [[i, a ? 'H' : 'OH']] : [] : j < n - 4 ? [[i, a ? 'OH' : 'H']] : []), ...SLOT.add.slice(0, n).map(i => [i, a ? 'Na' : 'Cl'])];
  return N(450, 36, s.spec ? '亮的離子沒有反應' : '放大看瓶子裡的離子', 20, 'middle', INK) + C(x, y, 138, '#14203a', '#64748b', 6) + list.map(([i, k]) => { const r = Math.sqrt((i + .6) / 16) * 112, g = i * 2.4 + .4, px = x + Math.cos(g) * r + Math.sin(T * 2 + i * 1.7) * 3.5, py = y + Math.sin(g) * r + Math.cos(T * 1.7 + i) * 3.5, [t, c] = SPEC[k], sp = k === 'Na' || k === 'Cl'; return op(C(n1(px), n1(py), 20, c, '#fff', s.spec && sp ? 3.4 : 1.8) + N(n1(px), n1(py + 6), t, 18, 'middle', '#fff'), s.spec && !sp ? .25 : 1); }).join('') + (w.spark > 0 ? op(R(372, 158, 156, 48, '#fff7d6', 12, '#e5a900', 3) + N(450, 190, 'H₂O＋熱！', 25, 'middle', AMB), n1(Math.min(1, w.spark * 2))) : ''); };
const titPic = s => { const d = titr(+s.vol, s.dir), a = s.dir === 'acid'; return R(0, 0, 640, 400, '#eef3f8') + gear(s, d) + card(272, 8, 360, 330) + ({ curve, bars, lens, heat })[s.see](s, d) + bar(s.vol === 0 ? '先看現在，再慢慢滴' : s.vol === 20 ? s.see === 'bars' ? '剛好中和：剩下 Na⁺ 和 Cl⁻' : '剛好中和：pH 是 7，溫度最高' : s.vol < 20 ? s.see === 'bars' ? '少一個，就補一個，總數沒有變' : `${a ? 'H⁺' : 'OH⁻'} 還有剩，還是${a ? '酸' : '鹼'}性` : s.see === 'heat' ? '後來滴的比較涼，溫度降下來' : s.see === 'bars' ? '沒有東西可以中和，總數開始增加' : `滴過頭了，變成${a ? '鹼' : '酸'}性`); };

/* B：加水稀釋 */
const FOLD = ['還沒加水', '10 倍', '100 倍', '1000 倍', '1 萬倍', '10 萬倍', '100 萬倍', '1000 萬倍', '1 億倍'], dil = (k, kind) => { const c = 10 ** (-2 - k), x = root(c), p = -lg(x); return { c, x, pH: kind === 'acid' ? p : 14 - p }; };
const show = p => Math.abs(p - 7) < .005 ? p.toFixed(4) : p.toFixed(2);
const dilPic = s => { const a = s.kind === 'acid', d = dil(w.k, s.kind), e = dil(+s.k, s.kind), T = w.time, c = a ? RED : TEAL, sg = a ? 'H⁺' : 'OH⁻', o = n1(.75 - w.k * .08), gx = k => 306 + k * 37.4, gy = p => 280 - p * 15; let g = R(0, 0, 640, 400, '#eef3f8') + card(8, 8, 252, 330) + card(268, 8, 364, 330);
  g += P('M20 34H92Q108 34 108 50V66', 'none', 13, '#7b8aa0') + R(46, 16, 34, 10, '#3b82c4', 4, K, 1.8) + (Math.abs(w.k - s.k) > .02 && s.k > w.k ? P(`M103 70V${122 + Math.sin(T * 20) * 2}H113V70Z`, '#5bb8e8', 0, 'none') : '') + op(P(`M48 122Q90 ${n1(122 + Math.sin(T * 2.4) * 5)} 132 122T216 122V178Q216 184 210 184H54Q48 184 48 178Z`, a ? '#ef6a6a' : '#2aa79b', 0, 'none'), o) + P('M46 88V178Q46 186 54 186H210Q218 186 218 178V88', 'none', 3.2) + N(132, 162, `pH ${show(e.pH)}`, 27, 'middle', INK) + N(176, 40, '加水到', 19, 'middle', GREY) + N(176, 66, FOLD[s.k], 22, 'middle', BLUE);
  const row = (y, t, v, k) => N(20, y, t, 19, 'start', k) + N(250, y, v, 20, 'end', k); g += R(14, 200, 240, 132, '#f5f8fc', 9, LINE, 1.8) + N(134, 224, `${sg} 從哪裡來（M）`, 19, 'middle', INK) + row(252, a ? '鹽酸' : '氫氧化鈉', sci(e.c), c) + row(280, '水自己', sci(e.x - e.c), BLUE) + P('M20 290H248', 'none', 2) + row(318, '合起來', sci(e.x), INK);
  g += [0, 2, 4, 7, 10, 12, 14].map(p => P(`M306 ${gy(p)}H618`, 'none', 1.2, '#e1e7ef') + (p === 7 ? '' : N(298, gy(p) + 6, p, 18, 'end', GREY))).join('') + N(298, gy(7) + 6, 7, 20, 'end', OK) + line('M306 58V280H618', K, 2.6) + [[0, '1'], [2, '100'], [4, '1 萬'], [6, '100 萬'], [8, '1 億']].map(([k, t]) => N(gx(k), 302, t, 18, 'middle', GREY)).join('') + N(462, 326, '加水到幾倍', 19, 'middle', INK) + N(286, 40, 'pH', 20, 'middle', INK) + line(`M306 ${gy(7)}H618`, OK, 3, dash);
  if (s.myth) g += line(`M306 ${gy(a ? 2 : 12)}L${gx(8)} ${gy(a ? 10 : 4)}`, RED, 3, dash) + R(a ? 330 : 330, a ? 62 : 234, 252, 32, '#fff1ee', 8, RED, 2) + N(456, a ? 85 : 257, `✕ 一直${a ? '加' : '減'} 1，穿過 7`, 20, 'middle', RED);
  g += line(Array.from({ length: 41 }, (_, i) => { const k = w.k * i / 40; return `${i ? 'L' : 'M'}${n1(gx(k))} ${n1(gy(dil(k, s.kind).pH))}`; }).join(''), c, 4.4) + C(n1(gx(w.k)), n1(gy(d.pH)), 8, '#fff', c, 4);
  return g + bar(+s.k === 0 ? '拉動拉桿加水，看 pH 怎麼變' : s.k < 5 ? `每稀釋 10 倍，pH ${a ? '加' : '減'} 1` : s.k === 5 ? '從這裡開始，不再是一次差 1 了' : a ? '很接近 7，可是永遠不會超過 7' : '很接近 7，可是永遠不會低於 7'); };

/* C：指示劑和翹翹板 */
const tube = (x, y, c, h = 92, W = 21) => P(`M${x - W + 2} ${y + 30}H${x + W - 2}V${y + h - W}A${W - 2} ${W - 2} 0 0 1 ${x - W + 2} ${y + h - W}Z`, c, 0, 'none') + P(`M${x - W} ${y}V${y + h - W}A${W} ${W} 0 0 0 ${x + W} ${y + h - W}V${y}M${x - W - 5} ${y}H${x + W + 5}`, 'none', 2.8);
const ten = (x, y, e, c) => N(+x, y, '10', 25, 'middle', c) + N(+x + 15, y - 11, `−${Number.isInteger(e) ? e : f1(e)}`, 18, 'start', c);
const indPic = s => { const p = +s.ph, red = p < 5 ? '#e04848' : p > 8 ? '#3a63d6' : '#e8888c', blu = p < 5 ? '#e04848' : p > 8 ? '#3a63d6' : '#86a5ea'; let g = R(0, 0, 640, 400, '#eef3f8') + card(8, 8, 624, 182);
  g += [['lit', 76], ['phe', 246], ['uni', 394], ['red', 548]].map(([k, x]) => { const h = hue(k, p); return N(x, 36, k === 'red' ? '酚紅（補充）' : IND[k], 21, 'middle', INK) + tube(k === 'lit' ? 50 : x, 48, h[0]) + (k === 'lit' ? [[84, red], [110, blu]].map(([a, c]) => R(a, 52, 18, 76, '#fbfbfb', 2, K, 1.8) + R(a + 1, 88, 16, 39, c, 1, 'none', 0)).join('') + N(106, 146, '試紙', 18, 'middle', GREY) : '') + N(x, 176, h[1], 21, 'middle', k === 'phe' && p < 8.2 ? GREY : INK); }).join('') + [168, 322, 466].map(x => P(`M${x} 20V180`, 'none', 1.6, LINE)).join('');
  const a = w.ang * Math.PI / 180, B = (sg, t, c, f, e) => { const x = 320 + sg * 196 * Math.cos(a), y = 262 + sg * 196 * Math.sin(a); return P(`M${n1(x)} ${n1(y)}v-8`, 'none', 4) + R(n1(x - 84), n1(y - 48), 168, 40, f, 8, c, 2.4) + N(n1(x - 46), n1(y - 20), t, 22, 'middle', c) + ten(n1(x + 14), n1(y - 20), e, c); };
  g += card(8, 196, 624, 142) + P('M320 264L300 304H340Z', '#64748b', 2.6) + line(`M${n1(320 - 210 * Math.cos(a))} ${n1(262 - 210 * Math.sin(a))}L${n1(320 + 210 * Math.cos(a))} ${n1(262 + 210 * Math.sin(a))}`, K, 7) + B(-1, '[H⁺]', RED, '#fff1ee', p) + B(1, '[OH⁻]', TEAL, '#e8f7f4', 14 - p) + pill(320, 218, 116, `pH ${f1(p)}`, p < 7 ? RED : p > 7 ? TEAL : OK, '#fff', 22) + N(320, 329, '補充：兩個相乘，永遠是 10⁻¹⁴', 18, 'middle', GREY);
  return g + bar(p < 7 ? `酸性：H⁺ 比 OH⁻ 多${p <= 2.5 ? '很多很多' : ''}` : p > 7 ? `鹼性：OH⁻ 比 H⁺ 多${p >= 11.5 ? '很多很多' : ''}` : '中性：H⁺ 和 OH⁻ 一樣多'); };

/* D：盲測神探 */
const CASE = [[[['phe', 3], ['lit', 3]], 0, '石蕊變紅色，就是酸性。酚酞沒有顏色，只能說它不是鹼性。'], [[['phe', 11], ['red', 11]], 2, '酚酞變成紅色，就是鹼性。'], [[['uni', 7], ['phe', 7]], 1, '廣用是綠色，pH 大約是 7，就是中性。'], [[['phe', 6]], 3, '酚酞在酸性和中性都沒有顏色，只用它分不出來。要再加石蕊或廣用。']];
const KIND = ['酸性', '中性', '鹼性', '不能確定'];
const casePic = s => { const [l, a] = CASE[s.qi], got = s.ans !== null, ok = s.ans === a; return R(0, 0, 640, 400, '#eef3f8') + R(8, 6, 624, 36, DARK, 9) + N(22, 31, `第 ${s.qi + 1} 個案子`, 20, 'start', GOLD) + CASE.map((_, i) => C(526 + i * 28, 24, 10, w.right[i] ? '#4ade80' : i === s.qi ? '#fff' : '#5a6785', '#fff', 1.6)).join('') + card(8, 50, 400, 288) + card(416, 50, 216, 288) + l.map(([k, p], i) => { const x = l.length > 1 ? 112 + i * 192 : 208, h = hue(k, p); return N(x, 88, `加${IND[k]}`, 24, 'middle', INK) + tube(x, 108 + Math.sin(w.time * 2 + i) * 2, h[0], 164, 34) + N(x, 318, h[1], 24, 'middle', INK); }).join('') + N(524, 90, '這杯是什麼？', 23, 'middle', INK) + N(524, 200, got ? KIND[s.ans] : '？', got ? 38 : 84, 'middle', got ? ok ? OK : RED : BLUE) + (got ? N(524, 250, ok ? '破案了！' : '再看一次顏色', 23, 'middle', ok ? OK : RED) : '') + bar(got ? ok ? '答對了！' : '再想想，哪一種液體會有這些顏色？' : '看顏色，再按下面的答案'); };
const go = (s, d) => { s.qi = (s.qi + d + CASE.length) % CASE.length; s.ans = null; };

/* 重點頁的圖 */
const two2 = () => { const ax = x => line(`M${x} 66V264H${x + 250}`, K, 2.8) + line(`M${x + 125} 66V264`, '#94a3b8', 2, dash) + N(x + 125, 288, '剛好中和', 19, 'middle', OK); const X = (x, v) => x + v * 6.25; return R(0, 0, 640, 400, '#fff') + card(8, 8, 306, 330, '#f8fafc') + card(326, 8, 306, 330, '#f8fafc') + N(161, 42, 'pH 和溫度', 23, 'middle', INK) + N(479, 42, '離子的個數', 23, 'middle', INK) + ax(42) + ax(360) + line(path(v => [X(42, v), 262 - titr(v, 'acid').pH * 13], 160), BLUE, 4) + line(path(v => [X(42, v), 238 - (titr(v, 'acid').T - 25) * 15]), RED, 4, 'stroke-dasharray="9 6"') + N(250, 122, 'pH', 22, 'middle', BLUE) + N(262, 196, '溫度', 21, 'middle', RED) + line('M360 142H485L610 76', DARK, 4.4) + line('M360 203H610', AMB, 4) + line('M360 203L485 264', RED, 4) + line('M360 264L610 142', VIO, 4) + line('M485 264L610 203', TEAL, 4) + N(408, 130, '總數', 20, 'middle', DARK) + N(560, 195, 'Cl⁻', 20, 'middle', AMB) + N(384, 236, 'H⁺', 20, 'middle', RED) + N(588, 142, 'Na⁺', 20, 'middle', VIO) + N(584, 248, 'OH⁻', 20, 'middle', TEAL) + N(320, 324, '氫氧化鈉滴進鹽酸', 21, 'middle', GREY).replace('x="320"', 'x="161"') + N(479, 324, '總數先不變，再增加', 20, 'middle', INK) + bar('剛好中和的時候，溫度最高'); };
const table = () => R(0, 0, 640, 400, '#fff') + card(8, 6, 624, 112, '#f8fafc') + line('M40 64H600', OK, 2.6, dash) + line('M40 108Q250 70 600 67', RED, 4) + line('M40 20Q250 58 600 61', TEAL, 4) + N(250, 108, '酸加水：接近 7，小於 7', 20, 'start', RED) + N(250, 34, '鹼加水：接近 7，大於 7', 20, 'start', TEAL) + N(612, 92, '7', 22, 'middle', OK) + R(8, 124, 624, 34, DARK, 7) + [['指示劑', 84], ['酸性', 244], ['中性', 400], ['鹼性', 556]].map(([t, x]) => N(x, 148, t, 21, 'middle', GOLD)).join('') + [['石蕊', '紅', '紫', '藍', '#e04848', '#8d68cf', '#3a63d6'], ['酚酞', '沒有顏色', '沒有顏色', '紅', '#e6eef6', '#e6eef6', '#dd2f74'], ['廣用', '紅、橘、黃', '綠', '藍、紫', '#f27a1a', '#35b455', '#2f63dc'], ['酚紅（補充）', '黃', '橘', '紅', '#eec31b', '#f2862a', '#d92f2f']].map((r, i) => { const y = 162 + i * 44; return R(8, y, 150, 40, '#e9edf4', 7) + N(83, y + 27, r[0], 20, 'middle', INK) + [1, 2, 3].map(j => { const x = 88 + j * 156, pale = r[j + 3] === '#e6eef6' || r[j + 3] === '#eec31b'; return R(x - 76, y, 152, 40, r[j + 3], 7, pale ? LINE : 'none', 1.6) + N(x, y + 27, r[j], 20, 'middle', pale ? INK : '#fff'); }).join(''); }).join('') + bar('加水只會接近 7，不會穿過 7');

/* 開場 */
const story = () => R(0, 0, 640, 400, '#f4ead8') + R(0, 300, 640, 100, '#c9b08a') + R(0, 297, 640, 6, '#a88c60') + desk(84, 304, '#4f86b8', 1.1) + R(8, 302, 152, 44, '#b98d5b', 4, K, 2.4) + arms(84, 304, '#4f86b8', 1.1) + R(0, 347, 640, 53, '#c9b08a', 0, 'none', 0) + R(10, 14, 246, 102, '#fff', 18, K, 2.6) + P('M74 114L82 136L102 114', '#fff') + R(76, 105, 25, 9, '#fff') + N(133, 46, '每 10 倍，pH 就加 1。', 20, 'middle', INK) + N(133, 73, '2＋6＝8，', 21, 'middle', INK) + N(133, 100, '變成鹼性了吧？', 21, 'middle', INK)
  + P('M210 196H470L446 334Q444 342 434 342H246Q236 342 234 334Z', '#fff', 3.4) + P('M216 226H464L446 332Q444 338 434 338H246Q237 338 235 332Z', '#bfe3f7', 0, 'none') + N(340, 282, '50 公升的水', 26, 'middle', '#0c4a6e') + N(340, 314, '大約半個浴缸', 20, 'middle', '#0c4a6e') + P('M333 64H347V128L340 148L333 128Z', '#f9c6c6', 2.8) + P('M328 64V34Q328 20 340 20Q352 20 352 34V64Z', '#d9483b', 2.8) + C(340, 172, 6, '#d9483b', '#fff', 1.6) + N(364, 84, 'pH 2 的鹽酸', 22, 'start', RED) + N(364, 112, '只滴一滴', 21, 'start', INK)
  + P('M444 264V180H520', 'none', 4, '#475569') + R(440, 258, 9, 42, '#475569', 4, K, 1.8) + R(494, 146, 134, 118, '#3b4766', 12, K, 3) + R(506, 158, 110, 58, '#0f172a', 7, '#64748b', 2) + N(561, 199, 'pH ?', 32, 'middle', GOLD) + N(561, 246, '酸鹼計', 21, 'middle', '#fff') + bar('一滴滴進 50 公升，等於稀釋一百萬倍');

const note = s => { if (s.page === 'A') { if (+s.vol === 20) w.mid = 1; if (s.spec && (s.see === 'lens' || s.see === 'bars')) w.sp = 1; if (s.see === 'heat' && s.vol >= 30) w.over = 1; } if (s.page === 'B' && s.k >= 6) w.far = 1; if (s.page === 'C' && (s.ph <= 2.5 || s.ph >= 11.5)) w.tip = 1; };
const step = (s, dt) => { const to = (v, t, k) => v + (t - v) * Math.min(1, dt * k); w.time += dt; w.drop = Math.max(0, w.drop - dt * 2.6); w.spark = Math.max(0, w.spark - dt * 1.1);
  if (s.page === 'A') { if (s.vol > w.v0) { w.drop = 1; if (w.v0 < 20) w.spark = 1; } w.v0 = +s.vol; w.T = to(w.T, titr(+s.vol, s.dir).T, 6); } if (s.page === 'B') w.k = Math.abs(w.k - s.k) < .01 ? +s.k : to(w.k, +s.k, 4); if (s.page === 'C') w.ang = to(w.ang, (s.ph - 7) * .8, 7); note(s); };
const live = (s, p) => p === 3 ? s.view === 'table' ? table() : two2() : ({ A: titPic, B: dilPic, C: indPic, D: casePic })[s.page](s);
const init = () => Object.assign(w, { time: 0, last: 0, drop: 0, spark: 0, v0: 0, T: 25, k: 0, ang: 0, right: {}, mid: 0, sp: 0, over: 0, far: 0, tip: 0 });

HOOKS.bph = { t: '酸一直加水，會變成鹼嗎？', q: '老師把一滴 pH 2 的鹽酸，滴進 50 公升的水裡，等於稀釋一百萬倍。同學說：「每稀釋 10 倍，pH 就加 1，所以會變成 8。」這桶水的 pH，最接近哪一個？', o: ['8，變成鹼性', '剛好 7，變成中性', '很接近 7，還是比 7 小一點點', '還是 2，加水不會變'], a: 2,
  s: { page: 'B', dir: 'acid', vol: 0, ind: 'uni', see: 'curve', spec: false, kind: 'acid', k: 0, myth: false, ph: 7, qi: 0, ans: null, view: 'two' }, end: {},
  lab: { t: '酸鹼實驗台', intro: '拉動圖下面的拉桿加水，看右邊的線，會不會穿過綠色的 7。', slow: '現在用慢動作看看，快到 7 的時候，線怎麼變。', move: '動畫', slowmo: true, live: true, on: [], cs: [], tog: [], start: init,
    groups: s => [['page', '選一個實驗', [['A', 'A 酸鹼中和'], ['B', 'B 加水稀釋'], ['C', 'C 指示劑變色'], ['D', 'D 盲測神探']]], ...({
      A: () => [['dir', '瓶子裡先裝什麼', [['acid', '先裝鹽酸'], ['base', '先裝氫氧化鈉']]], ['see', '右邊看什麼', [['curve', 'pH 曲線'], ['bars', '離子個數'], ['lens', '放大鏡'], ['heat', '溫度']]], ['vol', '直接跳到', [[20, '剛好中和 20 mL'], [35, '滴過頭 35 mL']]], ['ind', '加哪一種指示劑', Object.entries(IND)], ...(s.see === 'lens' || s.see === 'bars' ? [[null, '看更多', [['spec', '沒有反應的離子']]]] : [])],
      B: () => [['kind', '稀釋哪一種', [['acid', '鹽酸 pH 2'], ['base', '氫氧化鈉 pH 12']]], ['k', '直接跳到', [[1, '10 倍'], [3, '1000 倍'], [6, '100 萬倍'], [8, '1 億倍']]], [null, '看更多', [['myth', '常見的錯']]]],
      C: () => [['ph', '生活裡的東西', [[1.5, '胃液'], [2.5, '檸檬汁'], [5, '黑咖啡'], [7, '純水'], [8.5, '小蘇打水'], [10, '肥皂水'], [13, '水管疏通劑']]]],
      D: () => [['ans', '這杯是哪一種', KIND.map((t, i) => [i, t]), s.ans === null ? '看顏色想一想，再按。' : (s.ans === CASE[s.qi][1] ? '答對了！' : '再想想。') + CASE[s.qi][2]]] })[s.page]()],
    set: (s, k) => { if (k === 'dir') { s.vol = 0; w.v0 = 0; w.T = 25; } if (k === 'kind') w.k = 0; if (k === 'ans' && s.ans === CASE[s.qi][1]) w.right[s.qi] = 1; note(s); },
    tool: s => ({ A: [{ c: ['vol', '滴了多少', 0, 40, .5, 'mL'] }, { x: '滴 1 mL', main: true, f: () => { s.vol = Math.min(40, +s.vol + 1); } }, { x: '重新裝瓶', f: () => { s.vol = 0; w.v0 = 0; } }], B: [{ c: ['k', '加水到幾倍', 0, 8, 1, v => FOLD[v]] }], C: [{ c: ['ph', 'pH 值', 0, 14, .5, v => f1(+v)] }], D: [{ x: '下一個案子', main: true, f: () => go(s, 1) }, { x: '上一個案子', f: () => go(s, -1) }] })[s.page],
    say: s => { if (s.page === 'A') return s.see === 'heat' ? '酸和鹼中和會放熱。剛好中和的時候最熱，再滴下去，比較涼的水溶液會把溫度拉低。這裡沒有算散到空氣的熱，真的做會低一點。' : s.see === 'curve' ? s.ind === 'lit' ? '石蕊的顏色變得不明顯，做這個實驗不太用它。' : '快到 20 mL 的時候，只差一點點，pH 就跳很多。所以快到的時候，要一滴一滴慢慢加。' : s.dir === 'acid' ? 'H⁺ 和 OH⁻ 結合成水，所以 H⁺ 變少，Na⁺ 補進來。Cl⁻ 沒有反應，個數不變。' : 'OH⁻ 和 H⁺ 結合成水，所以 OH⁻ 變少，Cl⁻ 補進來。Na⁺ 沒有反應，個數不變。';
      if (s.page === 'B') return s.k < 5 ? 'pH 差 1，離子的濃度就差 10 倍。加水 10 倍，濃度變成十分之一。' : `水自己也會分出一點點 H⁺ 和 OH⁻。加了很多水以後，就不能不算它。${s.kind === 'acid' ? '酸的 H⁺ 再少，還是比 OH⁻ 多一點點。' : '鹼的 OH⁻ 再少，還是比 H⁺ 多一點點。'}`;
      if (s.page === 'C') return 'pH 變大 1，H⁺ 變成十分之一，OH⁻ 變成 10 倍。一邊變多，另一邊就變少。東西的 pH 都是大概的數字。';
      return '酚酞只在鹼性變紅色。沒有變色，可能是酸性，也可能是中性。'; },
    todo: [['把酸稀釋到 100 萬倍以上', () => w.far, s => s.page === 'B', '很接近 7，可是不會穿過 7。因為水自己也有 H⁺ 和 OH⁻。', s => s.page === 'B' && s.k >= 6],
      ['滴到剛好中和', () => w.mid, s => s.page === 'A', 'H⁺ 和 OH⁻ 一樣多，剛好結合成水，pH 是 7。', s => s.page === 'A' && +s.vol === 20],
      ['打開「沒有反應的離子」', () => w.sp, s => s.page === 'A', 'Na⁺ 和 Cl⁻ 沒有反應，一直留在水裡。蒸乾以後，就是食鹽。', s => s.page === 'A' && s.spec && (s.see === 'lens' || s.see === 'bars')],
      ['看溫度，再滴過頭到 30 mL 以上', () => w.over, s => s.page === 'A', '剛好中和的時候最熱。滴過頭，溫度就往下降。', s => s.page === 'A' && s.see === 'heat' && s.vol >= 30],
      ['找一個很酸或很鹼的東西', () => w.tip, s => s.page === 'C', 'pH 越小，H⁺ 越多，越酸。pH 越大，OH⁻ 越多，越鹼。', s => s.page === 'C' && (s.ph <= 2.5 || s.ph >= 11.5)],
      ['破三個案子', () => Object.keys(w.right || {}).length > 2, s => s.page === 'D', '酚酞沒有顏色，不一定是酸性，也可能是中性。', s => s.page === 'D' && s.ans === CASE[s.qi][1] && Object.keys(w.right).length > 2]] },
  sum: { t: '重點與會考題', pic: 3, view: [['two', '中和的曲線'], ['table', '稀釋和指示劑']], say: '會很接近 7，可是還是小一點點，大約是 6.98。水自己也有 H⁺ 和 OH⁻，酸加再多水，也不會變成鹼。',
    p: [['酸加水，不會變成鹼', '加水越多，pH 越接近 7，可是不會超過 7。鹼加水，也不會低於 7。'], ['pH 差 1，濃度差 10 倍', 'pH 越小，氫離子濃度越大，越酸。pH 2 的氫離子濃度，是 pH 4 的 100 倍。'], ['中和，就是氫離子碰到氫氧根離子', '它們結合成水，同時放出熱。剛好中和的時候，溫度最高。'], ['鈉離子和氯離子沒有反應', '把氫氧化鈉滴進鹽酸，氯離子的個數不變。離子的總數先不變，滴過頭才增加。'], ['酚酞沒有顏色，不一定是酸', '酸性和中性都沒有顏色，鹼性才變紅色。石蕊是酸紅鹼藍，廣用從紅、黃、綠、藍變到紫。']],
    quiz: [{ q: '把 1 M 的氫氧化鈉水溶液，慢慢滴進 20 mL、1 M 的鹽酸。溫度的變化如圖。哪一個說法正確？', fig: svg(R(0, 0, 400, 190, '#fff') + line('M50 20V146H376', K, 3) + line(Array.from({ length: 41 }, (_, v) => `${v ? 'L' : 'M'}${50 + v * 7.6} ${n1(134 - (titr(v, 'acid').T - 25) * 14)}`).join(''), RED, 4) + line('M202 34V146', '#94a3b8', 2, dash) + N(202, 170, '20', 20, 'middle', INK) + N(330, 170, '滴入 mL', 19, 'middle', INK) + N(32, 24, '溫', 20, 'middle', RED) + N(32, 46, '度', 20, 'middle', RED), '溫度先上升，在 20 mL 最高，再慢慢下降的圖', 400, 190), o: ['滴入 20 mL 時剛好中和，中和會放熱', '滴超過 20 mL，會繼續放熱，溫度更高', '滴入 20 mL 時，溶液是強鹼性', '中和會吸熱，所以溫度一直下降'], a: 0, yes: '答對了！一樣的濃度、一樣的體積，20 mL 剛好中和，所以最熱。', no: '看圖裡最高的地方，在滴入幾 mL？' },
      { q: '把 1 M 的氫氧化鈉水溶液，慢慢滴進 20 mL、1 M 的鹽酸，一直滴到 20 mL。氯離子的個數和離子的總數，會怎麼變？', o: ['氯離子變少，總數變少', '氯離子不變，總數也不變', '氯離子不變，總數變成兩倍', '氯離子變多，總數變多'], a: 1, yes: '答對了！少一個氫離子，就補進一個鈉離子，所以總數不變。', no: '回到 A，選「離子個數」，看氯離子和總數的長條。' },
      { q: '把 pH 2 的鹽酸一直加水。哪一條線，最能表示 pH 的變化？', fig: svg(R(0, 0, 400, 190, '#fff') + line('M50 14V160H376', K, 3) + line('M50 90H376', OK, 2.4, dash) + N(34, 97, '7', 22, 'middle', OK) + N(34, 142, '2', 20, 'middle', INK) + line('M50 136L350 28', RED, 3.6) + line('M50 136Q150 96 350 93', BLUE, 3.6) + line('M50 136H350', GREY, 3.6) + line('M50 136L350 156', AMB, 3.6) + N(368, 34, '甲', 21, 'middle', RED) + N(368, 86, '乙', 21, 'middle', BLUE) + N(368, 136, '丙', 21, 'middle', GREY) + N(368, 158, '丁', 21, 'middle', AMB) + N(212, 183, '加水越來越多 →', 19, 'middle', INK), '四條 pH 隨加水變化的線：甲穿過 7，乙接近 7，丙不變，丁下降', 400, 190), o: ['甲', '乙', '丙', '丁'], a: 1, yes: '答對了！越來越接近 7，可是不會穿過 7。', no: '回到 B，把拉桿拉到最右邊，看線停在哪裡。' },
      { q: '一杯無色的水溶液，加酚酞沒有顏色，另外取一份加石蕊溶液，變成紫色。它最可能是哪一個？', o: ['鹽酸', '食鹽水', '氫氧化鈉水溶液', '氨水'], a: 1, yes: '答對了！石蕊是紫色，表示中性。食鹽水就是中性。', no: '石蕊碰到酸變紅色，碰到鹼變藍色。紫色是哪一種？' },
      { q: '甲的 pH 是 2，乙的 pH 是 4。甲的氫離子濃度，是乙的幾倍？', o: ['2 倍', '20 倍', '100 倍', '乙比較大'], a: 2, yes: '答對了！差 1 是 10 倍，差 2 是 10 乘以 10，就是 100 倍。', no: 'pH 差 1，氫離子濃度就差 10 倍。差 2 呢？' }] },
  why: 'pH 真的會一直加 1 嗎？去加水試試看。',
  key: '不會變成鹼，大約是 6.98，還是比 7 小一點點。前面每稀釋 10 倍，pH 大約加 1。可是水自己也有 H⁺ 和 OH⁻，越接近 7，就變得越慢，不會穿過 7。',
  draw: (s, p) => { if (!p) return svg(story(), '一滴 pH 2 的鹽酸滴進 50 公升的水，酸鹼計上是問號，小朋友猜會變成 8', 640, 400); if (!w.right) init(); return svg(`<g class="live" data-p="${p}">${live(s, p)}</g>`, p === 3 ? s.view === 'table' ? '酸鹼加水接近 7 的線，和四種指示劑的顏色表' : '中和時 pH、溫度和離子個數的變化圖' : { A: '滴定管把水溶液滴進錐形瓶，右邊是變化的圖', B: '燒杯一直加水，右邊是 pH 接近 7 的線', C: '四種指示劑的顏色，和氫離子、氫氧根離子的翹翹板', D: '從指示劑的顏色，判斷是酸性、中性還是鹼性' }[s.page], 640, 400); },
  tick: (pic, s, t) => { const dt = Math.min(.1, t - w.last), g = pic.querySelector('.live'); w.last = t; if (dt > 0) step(s, dt); g.innerHTML = live(s, +g.dataset.p); } };

TIPS.bph = [
  ['page:A', '看上面的管子，一滴一滴滴進瓶子。瓶子的顏色會變。'],
  ['page:B', '看右邊的線，往綠色的 7 靠近。會不會穿過去？'],
  ['page:C', '拉動 pH，看四種指示劑一起變色。'],
  ['page:D', '只看顏色，猜猜這杯是酸性、中性還是鹼性。'],
  ['dir:acid', '瓶子裡先裝鹽酸，pH 很小。滴進去的是氫氧化鈉。'],
  ['dir:base', '反過來了。瓶子裡先裝氫氧化鈉，pH 會從大變小。'],
  ['see:curve', '看藍色的線。中間那一段，突然變得很陡。'],
  ['see:bars', '看總數的長條。剛好中和以前，它沒有變。'],
  ['see:lens', '紅色是氫離子，綠色是氫氧根離子。看它們碰到會變成什麼。'],
  ['see:heat', '看紅色的線，最高的地方在幾 mL。'],
  ['vol:20', '剛好中和了。看瓶子的顏色，再看溫度。'],
  ['vol:35', '滴過頭了。看溫度，是不是降下來了。'],
  ['ind:uni', '廣用有很多種顏色。綠色的時候，大約是中性。'],
  ['ind:phe', '酚酞在酸性沒有顏色。看它什麼時候變紅色。'],
  ['ind:lit', '石蕊在酸性是紅色，在鹼性是藍色。'],
  ['ind:red', '酚紅是補充的。酸性是黃色，鹼性是紅色。'],
  ['spec', '亮的是鈉離子和氯離子。它們沒有反應，一直留在水裡。'],
  ['滴 1 mL', '看瓶子的顏色，再看右邊的圖有沒有變。'],
  ['重新裝瓶', '回到還沒滴的時候，可以再做一次。'],
  ['kind:acid', '從 pH 2 開始加水，線會往上走。'],
  ['kind:base', '從 pH 12 開始加水，線會往下走。也不會穿過 7。'],
  ['k:1', '加水到 10 倍。看 pH 變了多少。'],
  ['k:3', '加水到 1000 倍，是 10 倍再 10 倍再 10 倍。pH 差多少？'],
  ['k:6', '100 萬倍了。看左邊，水自己的比較多，還是原本的比較多？'],
  ['k:8', '1 億倍了。看右邊的點，還是沒有穿過 7。'],
  ['myth', '看紅色的虛線，它直直穿過 7。這是很多人會想錯的地方。'],
  ['ph:1.5|ph:2.5|ph:5', '看翹翹板，氫離子那一邊比較重，是酸性。'],
  ['ph:7', '翹翹板是平的。兩種離子一樣多，是中性。'],
  ['ph:8.5|ph:10|ph:13', '看翹翹板，氫氧根離子那一邊比較重，是鹼性。'],
  ['ans:0|ans:1|ans:2|ans:3', '看按鈕下面的說明，是哪一個顏色告訴你的。'],
  ['下一個案子', '換一杯了。先看加了什麼，再看顏色。'],
  ['上一個案子', '回到前一杯，可以再想一次。'],
  ['view:two', '左邊看最熱的地方，右邊看離子的總數。'],
  ['view:table', '上面是加水的線，下面是指示劑的顏色。'],
];
if (typeof PICS !== 'undefined') { const cap = (x, W, t, c = DARK, z = 21, f = '#fff', y = 176) => R(x - W / 2, y - 16, W, 32, c, 7) + N(x, y + 7, t, z, 'middle', f), ion = (x, y, k, r = 22) => C(x, y, r, SPEC[k][1], K, 2.2) + N(x, y + 7, SPEC[k][0], 20, 'middle', '#fff'), arrow = (x, y, l = 30) => line(`M${x} ${y}h${l}m-10 -9l10 9l-10 9`, K, 4.6);
  PICS.bph = [
    [R(0, 0, 400, 200, '#eef5ff') + line('M44 16V144H384', K, 3) + line('M44 82H384', OK, 3, dash) + N(26, 89, '7', 24, 'middle', OK) + line('M46 138Q150 90 380 86', RED, 5) + line('M46 24Q150 72 380 78', TEAL, 5) + N(210, 128, '酸加水', 23, 'middle', RED) + N(210, 50, '鹼加水', 23, 'middle', TEAL) + cap(200, 300, '只會接近 7，不會穿過', DARK, 22, GOLD), '酸和鹼加水，pH 都接近 7，不會穿過 7'],
    [R(0, 0, 400, 200, '#fff8e4') + [['pH 2', '100', 70, RED, 96], ['pH 3', '10', 200, '#f27a1a', 42], ['pH 4', '1', 330, AMB, 14]].map(([a, b, x, c, h]) => R(x - 34, 122 - h, 68, h, c, 6, K, 2.2) + N(x, 146, a, 24, 'middle', INK) + N(x, 122 - h - 8 + (h > 80 ? 40 : 0), b, 24, 'middle', h > 80 ? '#fff' : c)).join('') + N(135, 60, '÷10', 23, 'middle', INK) + N(265, 60, '÷10', 23, 'middle', INK) + cap(200, 320, '差 1，氫離子濃度差 10 倍', AMB, 22), 'pH 2、3、4 的氫離子濃度，一次差十倍，長條是示意'],
    [R(0, 0, 400, 200, '#fff1ee') + ion(52, 76, 'H', 27) + N(97, 86, '＋', 30, 'middle', INK) + ion(144, 76, 'OH', 27) + arrow(184, 76, 38) + C(272, 76, 27, '#5bb8e8', K, 2.2) + N(272, 83, '水', 24, 'middle', '#fff') + N(316, 86, '＋', 30, 'middle', INK) + N(358, 87, '熱', 32, 'middle', RED) + N(200, 138, 'H⁺＋OH⁻ → H₂O', 23, 'middle', INK) + cap(200, 320, '剛好中和，溫度最高', RED, 22), '氫離子和氫氧根離子結合成水，放出熱'],
    [R(0, 0, 400, 200, '#f4f0ff') + C(96, 78, 62, '#14203a', '#64748b', 4) + ion(74, 56, 'Cl', 19) + ion(118, 56, 'H', 19) + ion(74, 100, 'H', 19) + ion(118, 100, 'Cl', 19) + arrow(176, 78, 40) + C(304, 78, 62, '#14203a', '#64748b', 4) + ion(282, 56, 'Cl', 19) + ion(326, 56, 'Na', 19) + ion(282, 100, 'Na', 19) + ion(326, 100, 'Cl', 19) + cap(200, 350, '鈉離子補上，總數沒有變', VIO, 22), '中和前後，氯離子不變，鈉離子補上氫離子的位置'],
    [R(0, 0, 400, 200, '#f3f6fa') + [['酸性', '#e6eef6', 70], ['中性', '#e6eef6', 200], ['鹼性', '#dd2f74', 330]].map(([t, c, x]) => tube(x, 16, c, 100, 24) + N(x, 146, t, 23, 'middle', INK)).join('') + cap(200, 340, '酚酞：只有鹼性變紅色', '#b81f5c', 22), '酚酞在酸性和中性沒有顏色，在鹼性變紅色'],
  ]; }
}
