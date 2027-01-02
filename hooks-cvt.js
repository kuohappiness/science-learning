/* 三上 1-4 等加速度運動和 v-t 圖，照 Kuo 2027-01-02 的 1_x_t_v_t.html：A 跑車和三張圖、B 折返和追趕、C 打點計時器和自由落體。格式見 hooks.js 檔頭。
   按鈕旁白（TIPS）和重點圖（PICS）也寫在這裡，標籤要放在 points.js 後面。
   改過的觀念：
   - 羽毛在空氣中不是「慢一點的等加速度」，是很快就變成差不多等速飄落
   - 1：3：5：7 只用在從靜止開始的等加速度運動，有空氣時的羽毛不標
   - 「v-t 圖的交點相距最遠」「面積相等就追上」，都要同時同地出發才成立，題目和說明都寫清楚
   - 兩種打點頻率用的是同一條紙帶，所以是「算出來」的速度變 2 倍
   - 車子跑很遠時，圖的刻度會跟著變大，不會跑出圖外
   - 加速度是負的，不一定是變慢（加了一個任務） */
{
const { K, P, C, R, N, svg, kid, op, n1, pill, bar, DARK, INK } = DRAW, GOLD = '#ffd23f', RED = '#c0392b', BLUE = '#1f5fbf', OK = '#15803d', AMB = '#b45309', TEAL = '#0f766e', GREY = '#52607a', LINE = '#ccd2e0', w = {};
const card = (x, y, a, h, f = '#fff', c = LINE) => R(x, y, a, h, f, 12, c, 2.4), clamp = (a, b, c) => Math.max(a, Math.min(b, c)), f1 = x => Math.abs(+x).toFixed(1), line = (d, c, z = 3.4, e = '') => P(d, 'none', z, c, e), dash = 'stroke-dasharray="7 6"';
/* 有正負號的數字；sg0 是整數就不寫小數 */
const sg = (x, d = 1) => { const t = Math.abs(x).toFixed(d); return (+t === 0 ? '' : x > 0 ? '+' : '−') + t; }, sg0 = x => sg(x, Number.isInteger(+x) ? 0 : 1), minus = v => String(v).replace('-', '−');
const arrow = (x, y, x2, y2, c, z = 5) => { const a = Math.atan2(y2 - y, x2 - x), q = b => `${n1(x2 - 11 * Math.cos(a + b))} ${n1(y2 - 11 * Math.sin(a + b))}`; return line(`M${n1(x)} ${n1(y)}L${n1(x2)} ${n1(y2)}M${q(.55)}L${n1(x2)} ${n1(y2)}L${q(-.55)}`, c, z); };
const dot = (x, y, c) => op(C(n1(x), n1(y), n1(12 + Math.sin((w.time || 0) * 4) * 3), c), .25) + C(n1(x), n1(y), 6.5, '#fff', c, 3.6), fill = (d, c, o = .28) => `<path d="${d}" fill="${c}" opacity="${o}"/>`;
const car = (x, y, c, k = 1) => `<g transform="translate(${n1(x)},${n1(y)}) scale(${k})">${P('M-14 -14L-8 -26H9L16 -14Z', '#dff1fa', 2)}${R(-24, -15, 48, 15, c, 5, K, 2)}${C(-13, 0, 6, '#334155', '#fff', 1.6)}${C(13, 0, 6, '#334155', '#fff', 1.6)}</g>`;
/* 等加速度：位置、速度、路徑長、有沒有折返 */
const at = (v0, a, t) => { const x = v0 * t + a * t * t / 2, v = v0 + a * t, q = a ? -v0 / a : -1, back = q > 1e-9 && q < t - 1e-9, m = v0 * q + a * q * q / 2; return { x, v, q, back, far: m, path: back ? Math.abs(m) + Math.abs(x - m) : Math.abs(x) }; };
/* 刻度：把最小到最大分成 4 格上下 */
const nice = (...v) => { let lo = Math.min(0, ...v), hi = Math.max(0, ...v); if (hi - lo < 8) hi = lo + 8; const st = [2, 4, 5, 10, 20, 30, 50, 100, 200].find(q => Math.ceil(hi / q) - Math.floor(lo / q) <= 5); lo = Math.floor(lo / st) * st; hi = Math.ceil(hi / st) * st; return { lo, hi, ticks: Array.from({ length: Math.round((hi - lo) / st) + 1 }, (_, i) => lo + i * st) }; };
const run = (f, a, b, n = 40) => Array.from({ length: n + 1 }, (_, i) => { const t = a + (b - a) * i / n; return [t, f(t)]; });
/* 一張圖：x0 到 x1 是 0 到 T 秒 */
const plot = (x0, x1, y0, y1, d, T, tt) => { const X = t => x0 + t / T * (x1 - x0), Y = v => y1 - (v - d.lo) / (d.hi - d.lo) * (y1 - y0), path = (f, a, b, n) => run(f, a, b, n).map(([t, v], i) => `${i ? 'L' : 'M'}${n1(X(t))} ${n1(Y(v))}`).join('');
  return { X, Y, path, base: d.ticks.map(v => P(`M${x0} ${n1(Y(v))}H${x1}`, 'none', 1.2, '#dfe5ee') + N(x0 - 6, n1(Y(v) + 6), minus(v), 18, 'end', GREY)).join('') + line(`M${x0} ${y0 - 4}V${y1}M${x0} ${n1(Y(0))}H${x1 + 4}`, K, 2.4) + tt.map((t, i) => N(X(t), y1 + 20, i === tt.length - 1 ? t + ' 秒' : t, 18, 'middle', GREY)).join('') }; };

/* A：跑車和三張圖 */
const carPic = s => { const { v0, a, t } = s, k = at(v0, a, t), z = at(v0, a, 8), D = nice(z.x, z.back ? z.far : 0), V = nice(v0, z.v), X = x => 94 + (x - D.lo) / (D.hi - D.lo) * 452, cx = X(k.x), zero = X(0); let g = R(0, 0, 640, 400, '#eef3f8') + card(8, 8, 624, 146) + R(22, 82, 596, 24, '#d5dbe5', 6);
  g += D.ticks.map(v => P(`M${n1(X(v))} 82v8`, 'none', 2, '#8b98ab') + N(n1(X(v)), 125, minus(v), 18, 'middle', GREY)).join('') + P(`M${n1(zero)} 82V40`, 'none', 2.4) + P(`M${n1(zero)} 40l-20 7l20 7Z`, RED, 1.6) + N(604, 146, '公尺', 18, 'middle', GREY);
  for (let i = 0; i <= Math.floor(t + 1e-6); i++) g += op(C(n1(X(at(v0, a, i).x)), 76, 4, BLUE), .45);
  if (s.mark) { const q = k.back ? X(k.far) : cx; g += line(`M${n1(zero)} 90H${n1(q)}${k.back ? `V99H${n1(cx)}` : ''}`, AMB, 4); if (Math.abs(cx - zero) > 9) g += arrow(zero, 138, cx, 138, RED, 5); else g += C(n1(zero), 138, 5, RED); const side = zero > 440 ? -1 : 1; g += cx > 470 || zero > 440 ? N(n1(Math.min(cx, zero) - 8), 145, '位移', 18, 'end', RED) : N(n1(Math.max(cx, zero) + 10), 145, '位移', 18, 'start', RED); }
  g += car(cx, 78, BLUE); { const tag = (y, v, k, c, t) => { if (Math.abs(v) < .05) return y > 40 ? N(n1(cx + (cx > 480 ? -30 : 30)), y + 6, t + ' 0', 18, cx > 480 ? 'end' : 'start', c) : ''; const L = clamp(20, Math.abs(v) * k, 74) * Math.sign(v), e = cx + L, r = e > 490 ? -1 : e < 150 ? 1 : Math.sign(v), p = r === Math.sign(v) ? e + r * 8 : cx - Math.sign(v) * 8; return arrow(cx, y, e, y, c, 5) + N(n1(p), y + 6, `${t} ${sg0(+v.toFixed(1))}`, 18, r > 0 ? 'start' : 'end', c); }; g += tag(42, k.v, 4, TEAL, '速度') + tag(22, +a, 11, AMB, '加速度'); }
  [[8, '位置（公尺）', BLUE, D, q => at(v0, a, q).x], [218, '速度（公尺／秒）', TEAL, V, q => v0 + a * q], [428, '加速度（公尺／秒²）', AMB, { lo: -5, hi: 5, ticks: [-5, 0, 5] }, () => +a]].forEach(([x, n, c, d, f], i) => { const q = plot(x + 50, x + 178, 198, 312, d, 8, [0, 4, 8]); g += card(x, 160, 204, 178) + N(x + 102, 182, n, 18, 'middle', c) + q.base;
    if (i === 1) { const u = k.back ? k.q : t, y = n1(q.Y(0)), A = (p, r) => r - p > .01 ? fill(`M${n1(q.X(p))} ${y}L${n1(q.X(p))} ${n1(q.Y(f(p)))}L${n1(q.X(r))} ${n1(q.Y(f(r)))}V${y}Z`, f((p + r) / 2) >= 0 ? TEAL : RED) : ''; g += A(0, u) + (k.back ? A(u, t) : ''); }
    g += line(q.path(f, 0, 8), '#aab4c4', 2, 'stroke-dasharray="5 5"') + (t > 0 ? line(q.path(f, 0, t), c, 4) : '') + dot(q.X(t), q.Y(f(t)), c); });
  return g + bar(k.back ? `位移 ${sg(k.x)}，路徑長 ${f1(k.path)} 公尺` : Math.abs(k.v) < .05 && t > 0 && a ? '速度是 0，準備折返' : `位移 ${sg(k.x)}，路徑長 ${f1(k.path)} 公尺`); };

/* B1：折返 */
const turnPic = s => { const t = +s.t, k = at(12, -3, t), X = x => 80 + x * 18.5; let g = R(0, 0, 640, 400, '#eef3f8') + card(8, 8, 624, 104) + R(30, 66, 580, 16, '#d5dbe5', 5) + [0, 6, 12, 18, 24].map(v => P(`M${X(v)} 66v8`, 'none', 2, '#8b98ab') + N(X(v), 102, v, 18, 'middle', GREY)).join('') + N(592, 102, '公尺', 18, 'middle', GREY) + line(`M${X(24)} 18V66`, RED, 2.4, dash) + N(X(24) + 8, 30, t >= 4 ? '最遠 24' : '', 19, 'start', RED) + car(X(k.x), 62, BLUE);
  if (Math.abs(k.v) > .1) g += arrow(X(k.x), 26, X(k.x) + clamp(18, Math.abs(k.v) * 4, 50) * Math.sign(k.v), 26, TEAL);
  const q = plot(66, 590, 142, 312, { lo: -12, hi: 12, ticks: [-12, -6, 0, 6, 12] }, 8, [0, 2, 4, 6, 8]), y = q.Y(0), u = Math.min(4, t), f = z => 12 - 3 * z; g += card(8, 118, 624, 220) + q.base + N(590, 142, '速度（公尺／秒）', 19, 'end', TEAL);
  if (u > .02) g += fill(`M${q.X(0)} ${y}V${q.Y(12)}L${n1(q.X(u))} ${n1(q.Y(f(u)))}V${y}Z`, TEAL); if (t > 4.02) g += fill(`M${q.X(4)} ${y}L${n1(q.X(t))} ${n1(q.Y(f(t)))}V${y}Z`, RED);
  g += line(q.path(f, 0, 8, 1), TEAL, 4) + (t >= 2 ? N(q.X(1.3), y - 18, `前進 ${n1(12 * u - 1.5 * u * u)}`, 21, 'middle', TEAL) : '') + (t >= 6 ? N(q.X(6.9), y + 30, `往回 ${n1(k.far - k.x)}`, 21, 'middle', RED) : '') + (t >= 4 ? N(q.X(4) + 10, y - 14, '折返', 21, 'start', RED) + C(q.X(4), y, 7, RED, '#fff', 2) : '') + dot(q.X(t), q.Y(f(t)), TEAL);
  return g + bar(t > 7.95 ? '回到原點：位移 0，路徑長 48 公尺' : t > 4.05 ? `往回開：位移 ${sg(k.x)}，路徑長 ${f1(k.path)}` : t >= 3.95 ? '速度是 0，停在最遠的 24 公尺' : `速度還是正的，往前開了 ${f1(k.x)} 公尺`); };

/* B2：追趕，甲等速 10，乙從靜止每秒加快 2.5 */
const chasePic = s => { const t = +s.t, A = 10 * t, B = 1.25 * t * t, gap = A - B, X = x => 60 + x * 6.3, same = Math.abs(t - 4) < .06, meet = t > 7.95; let g = R(0, 0, 640, 400, '#eef3f8') + card(8, 8, 624, 132) + [56, 112].map(y => R(22, y, 596, 12, '#d5dbe5', 5)).join('') + N(18, 50, '甲', 20, 'start', RED).replace('x="18"', 'x="20"') + N(20, 106, '乙', 20, 'start', BLUE) + car(X(A), 54, RED, .92) + car(X(B), 110, BLUE, .92);
  if (gap > .6) { const a = X(B), b = X(A); g += P(`M${n1(a)} 82V70M${n1(b)} 70V82`, 'none', 2, AMB) + line(`M${n1(a)} 76H${n1(b)}`, AMB, 3) + N(n1(b + 12), 84, `差 ${f1(gap)} 公尺`, 19, 'start', AMB).replace(/x="[\d.]+"/, `x="${n1(b > 480 ? a - 12 : b + 12)}"`).replace('"start"', b > 480 ? '"end"' : '"start"'); }
  const v = plot(54, 288, 184, 312, { lo: 0, hi: 20, ticks: [0, 10, 20] }, 8, [0, 4, 8]), x = plot(376, 594, 184, 312, { lo: 0, hi: 80, ticks: [0, 40, 80] }, 8, [0, 4, 8]), y = v.Y(0); g += card(8, 146, 308, 192) + card(324, 146, 308, 192) + N(162, 170, 'v-t 圖：速度', 20, 'middle', TEAL) + N(478, 170, 'x-t 圖：位置', 20, 'middle', BLUE) + v.base + x.base;
  if (t > .02) g += fill(`M${v.X(0)} ${y}V${v.Y(10)}H${n1(v.X(t))}V${y}Z`, RED, .2) + fill(`M${v.X(0)} ${y}L${n1(v.X(t))} ${n1(v.Y(2.5 * t))}V${y}Z`, BLUE, .3);
  g += [[v, () => 10, q => 2.5 * q, 10, 2.5 * t], [x, q => 10 * q, q => 1.25 * q * q, A, B]].map(([p, a, b, m, n]) => line(p.path(a, 0, 8), RED, 3.6) + line(p.path(b, 0, 8), BLUE, 3.6) + dot(p.X(t), p.Y(m), RED) + dot(p.X(t), p.Y(n), BLUE)).join('');
  if (t >= 3.95) g += C(v.X(4), v.Y(10), 9, 'none', AMB, 3.4) + N(v.X(4) - 4, v.Y(10) - 16, '一樣快', 20, 'end', AMB); if (meet) g += C(x.X(8), x.Y(80), 9, 'none', OK, 3.4) + N(x.X(8) - 16, x.Y(80) + 8, '相遇', 20, 'end', OK);
  return g + bar(meet ? '面積一樣大，追上了！在 80 公尺的地方' : same ? '一樣快，卻差最遠：20 公尺' : t < 4 ? '乙比較慢，越差越遠' : '乙比較快了，正在追'); };

/* C1：打點計時器。G 是每一段幾公分，紙帶被車子往右拉，所以先打的點跑到最右邊 */
const MOT = { const: { t: '等速度', G: [4, 4, 4, 4, 4], X: u => 4 * u }, accel: { t: '越來越快', G: [2, 3, 4, 5, 6], X: u => 1.5 * u + .5 * u * u }, decel: { t: '越來越慢', G: [6, 5, 4, 3, 2], X: u => 6.5 * u - .5 * u * u } };
const tapePic = s => { const m = MOT[s.mot], u = w.u, end = 128 + m.X(u) * 19.5, dt = 1 / s.hz, px = i => 128 + (m.X(u) - m.X(i)) * 19.5, n = Math.floor(u + 1e-6), v = m.G.map(q => Math.round(q / dt)); let g = R(0, 0, 640, 400, '#eef3f8') + card(8, 8, 624, 152);
  g += R(118, 62, n1(end - 118 + 26), 32, '#fffbe8', 3, K, 2) + R(22, 48, 100, 62, '#334155', 9, K, 2.4) + N(72, 74, '打點', 19) + N(72, 98, '計時器', 19) + P(`M128 46V${u < 5 && Math.sin(w.time * 20) > 0 ? 74 : 62}`, 'none', 5, '#64748b') + car(end + 50, 88, BLUE, .92) + N(560, 34, '車子往右 →', 19, 'middle', BLUE);
  for (let i = 0; i <= n; i++) g += C(n1(px(i)), 78, 5, INK); if (u > .3) g += N(n1(px(0)), 54, '最先', 18, 'middle', RED);
  for (let i = 0; i < n; i++) { const a = px(i + 1), b = px(i); g += line(`M${n1(a + 2)} 104V110H${n1(b - 2)}V104`, TEAL, 2.4) + N(n1((a + b) / 2), 132, m.G[i], 19, 'middle', TEAL); } g += N(620, 152, '每一段幾公分', 18, 'end', GREY).replace('x="620"', 'x="622"');
  g += card(8, 166, 330, 172) + card(346, 166, 286, 172) + N(173, 188, '剪下來排好，就是 v-t 圖', 19, 'middle', INK) + line('M40 318H326M40 200V318', K, 2.4) + m.G.map((q, i) => i < n ? R(54 + i * 54, 316 - q * 15, 40, q * 15, '#a7ddd5', 2, TEAL, 2.4) + N(74 + i * 54, 308, i + 1, 18, 'middle', TEAL) + (q * 15 > 70 || 1 ? N(74 + i * 54, 316 - q * 15 - 5, v[i], 18, 'middle', INK) : '') : '').join('');
  const d = m.G[1] - m.G[0], acc = Math.round(d / dt / dt); g += N(360, 192, `每 ${dt} 秒打一個點`, 19, 'start', INK) + (n ? N(360, 222, `第 1 段 ${m.G[0]}÷${dt}＝${v[0]}`, 20, 'start', TEAL) : '') + (n > 4 ? N(360, 250, `第 5 段 ${m.G[4]}÷${dt}＝${v[4]}`, 20, 'start', TEAL) + N(360, 274, '（每秒幾公分）', 18, 'start', GREY) + N(360, 302, '加速度', 20, 'start', AMB) + N(360, 328, `${minus(acc)} 公分／秒²`, 21, 'start', AMB) : N(360, 302, '正在打點……', 20, 'start', GREY));
  return g + bar(u < 5 ? '看新的點從哪一邊冒出來' : { const: '距離都一樣，是等速度', accel: '先打的比較密，越來越快', decel: '先打的比較疏，越來越慢' }[s.mot]); };

/* C2：自由落體，高 20 公尺。羽毛有空氣阻力時，很快就到每秒 2 公尺左右，不再變快 */
const VT = 2, drop = t => 5 * t * t, soft = t => VT * VT / 10 * Math.log(Math.cosh(10 * t / VT)), softV = t => VT * Math.tanh(10 * t / VT);
const leaf = (x, y, r = 0) => `<g transform="translate(${n1(x)},${n1(y)}) rotate(${n1(r)})">${P('M-17 6Q-10 -12 17 -8Q10 8 -17 6Z', '#f7b267', 2)}${P('M-22 9L12 -6', 'none', 1.8)}</g>`;
const fallPic = s => { const t = +s.ft, vac = s.air === 'vac', Y = d => 50 + d * 13.4, fy = vac ? drop(t) : soft(t); let g = R(0, 0, 640, 400, '#eef3f8') + R(8, 8, 318, 330, vac ? '#e6edf9' : '#e2f3ee', 12, vac ? '#6b7f9e' : LINE, vac ? 4 : 2.4) + R(20, 330, 294, 6, '#94a3b8', 2) + N(20, 30, vac ? '真空' : '有空氣', 20, 'start', GREY);
  [.5, 1, 1.5, 2].forEach((q, i) => { if (t < q - .001) return; const a = Y(drop(q - .5)), b = Y(drop(q)); g += op(C(170, n1(b - 10), 11, '#475569'), .3) + op(vac ? leaf(262, b - 10) : leaf(262, Y(soft(q)) - 10), .35) + line(`M112 ${n1(a + 1)}H104V${n1(b - 1)}H112`, TEAL, 2.4) + N(96, n1((a + b) / 2 + 7), `${i * 2 + 1} 份`, 20, 'end', TEAL); });
  g += C(170, n1(Y(drop(t)) - 11), 12, '#475569', K, 2.4) + leaf(262, Y(fy) - 11, vac ? 0 : Math.sin(w.time * 5) * 14) + card(334, 8, 298, 330) + N(483, 34, '速度（公尺／秒）', 20, 'middle', TEAL);
  const p = plot(382, 594, 60, 300, { lo: 0, hi: 20, ticks: [0, 5, 10, 15, 20] }, 2, [0, 1, 2]); g += p.base + line(p.path(q => 10 * q, 0, 2, 1), '#aab4c4', 2, 'stroke-dasharray="5 5"') + (t > 0 ? line(p.path(q => 10 * q, 0, t, 1), '#475569', vac ? 9 : 4.5) + line(p.path(vac ? q => 10 * q : softV, 0, t, 30), '#e8873a', 4) : '') + dot(p.X(t), p.Y(10 * t), '#475569') + dot(p.X(t), p.Y(vac ? 10 * t : softV(t)), '#c2661a');
  if (t > 1.4) g += N(p.X(1.25), p.Y(15), vac ? '兩條重疊' : '鐵球', 20, 'end', INK) + (vac ? '' : N(p.X(1.3), p.Y(2) - 14, '羽毛', 20, 'middle', '#a8500f'));
  return g + bar(t >= 1.99 ? vac ? '同時落地！和重量沒有關係' : '鐵球落地了，羽毛還在飄' : t > 0 ? vac ? '每過 1 秒，每秒就多快 10 公尺' : '羽毛被空氣擋住，很快就不再變快' : '同時放手，誰先落地？'); };

/* 重點頁的圖 */
const sumTrap = () => { let g = R(0, 0, 640, 400, '#fff') + card(8, 8, 308, 330, '#f8fafc') + card(324, 8, 308, 330, '#f8fafc') + N(162, 36, '折返：線穿過時間軸', 21, 'middle', TEAL) + N(478, 36, '追趕：同時同地出發', 21, 'middle', BLUE);
  g += fill('M40 164V70L174 164Z', TEAL) + fill('M174 164L298 251V164Z', RED) + line('M40 54V262M40 164H304', K, 3) + line('M40 70L298 251', TEAL, 5) + C(174, 164, 8, RED, '#fff', 2) + N(182, 146, '折返', 22, 'start', RED) + N(80, 148, '往前', 20, 'middle', TEAL) + N(268, 196, '往回', 20, 'middle', RED) + N(162, 292, '位移：相減', 22, 'middle', INK) + N(162, 322, '路徑長：相加', 22, 'middle', INK);
  g += fill('M360 250V164H604V250Z', RED, .16) + fill('M360 250L604 78V250Z', BLUE, .2) + line('M360 54V250H612', K, 3) + line('M360 164H604', RED, 5) + line('M360 250L604 78', BLUE, 5) + C(482, 164, 8, AMB, '#fff', 2) + N(474, 146, '一樣快', 22, 'end', AMB) + N(482, 273, '4 秒', 19, 'middle', GREY) + N(604, 273, '8 秒', 19, 'middle', GREY) + N(478, 300, '交點：差最遠', 21, 'middle', AMB) + N(478, 326, '面積一樣大：追上', 21, 'middle', OK); return g + bar('斜線往下是變慢，穿過 0 才折返'); };
const sumTable = () => R(0, 0, 640, 400, '#fff') + R(8, 8, 624, 44, '#eaf0f8', 10) + N(74, 37, '看什麼', 20, 'middle', INK) + N(250, 37, 'x-t 圖（位置）', 21, 'middle', BLUE) + N(496, 37, 'v-t 圖（速度）', 21, 'middle', TEAL) + [['傾斜度', '速度', '加速度'], ['水平線', '停著不動', '等速度'], ['兩線交點', '相遇', '一樣快，不是相遇'], ['線下面積', '不用看', '位移（軸下是負的）']].map(([a, b, c], i) => R(8, 58 + i * 71, 624, 64, i % 2 ? '#fff' : '#f6f8fb', 10, LINE, 2) + N(74, 97 + i * 71, a, 21, 'middle', INK) + N(250, 97 + i * 71, b, 23, 'middle', BLUE) + N(496, 97 + i * 71, c, 23, 'middle', TEAL)).join('') + bar('先看清楚，縱軸是位置還是速度');

/* 開場：只圈出前 4 秒，不標「停住」和「折返」 */
const story = () => { const q = plot(262, 594, 62, 232, { lo: -6, hi: 12, ticks: [-6, 0, 6, 12] }, 6, []); return R(0, 0, 640, 400, '#dfeef5') + R(0, 300, 640, 100, '#cfd6df') + P('M0 372H640', 'none', 4, '#fff', 'stroke-dasharray="34 24"') + kid(88, 330, '#4f86b8', 1) + R(8, 8, 184, 84, '#fff', 18, K, 2.6) + P('M76 91L86 112L104 91', '#fff') + R(78, 82, 25, 9, '#fff') + N(100, 40, '線一直往下掉，', 21, 'middle', INK) + N(100, 70, '車子在倒退吧？', 21, 'middle', INK)
  + R(204, 8, 428, 270, '#fffdf7', 10, K, 3) + q.base + N(418, 34, '速度和時間的圖', 21, 'middle', TEAL) + R(262, n1(q.Y(12)), n1(q.X(4) - 262), n1(q.Y(0) - q.Y(12)), '#ffd23f33', 4, AMB, 2.6).replace('/>', ' stroke-dasharray="8 6"/>') + line(q.path(t => 12 - 3 * t, 0, 6, 1), TEAL, 5) + N(q.X(2.9), q.Y(8.6), '前 4 秒', 22, 'middle', AMB) + [2, 4, 6].map(t => N(q.X(t), n1(q.Y(0) + 22), t, 18, 'middle', GREY)).join('') + N(594, 262, '時間（秒）', 18, 'end', GREY) + car(300, 330, BLUE, 1.4) + arrow(350, 314, 424, 314, BLUE, 6) + N(470, 321, '正的方向', 20, 'start', BLUE).replace('x="470"', 'x="434"') + bar('前 4 秒，車子往哪裡開？'); };

const PRE = { go: [10, 0], rush: [0, 2.5], turn: [12, -3], neg: [-2, -2] };
const note = s => { const t = +s.t; if (s.page === 'A') { const k = at(s.v0, s.a, t); if (k.back) w.fold = 1; if (k.v < -.5 && s.a < 0 && s.v0 <= 0 && t >= 2) w.neg = 1; } if (s.page === 'B') { if (s.sub === 'turn' && t > 7.95) w.zero = 1; if (s.sub === 'chase' && Math.abs(t - 4) < .09) w.same = 1; if (s.sub === 'chase' && t > 7.95) w.meet = 1; } if (s.page === 'C') { if (s.csub === 'tape' && w.u >= 5) w.tapes[s.mot] = 1; if (s.csub === 'fall' && s.ft > 1.99) w.falls[s.air] = 1; } };
const step = (s, dt) => { w.time += dt; /* 拉桿被拉過，就停下來讓學生自己看 */ if (w.play && Math.abs((s.page === 'C' ? s.ft : s.t) - w.was) > .001) w.play = false; if (w.play) { if (s.page !== 'C') { s.t = Math.min(8, s.t + dt); if (s.t >= 8) w.play = false; } else if (s.csub === 'fall') { s.ft = Math.min(2, s.ft + dt * .6); if (s.ft >= 2) w.play = false; } } if (s.page === 'C' && s.csub === 'tape') w.u = Math.min(5, w.u + dt * 1.6); w.was = s.page === 'C' ? s.ft : s.t; note(s); };
const live = (s, p) => p === 3 ? s.view === 'table' ? sumTable() : sumTrap() : s.page === 'A' ? carPic(s) : s.page === 'B' ? s.sub === 'turn' ? turnPic(s) : chasePic(s) : s.csub === 'tape' ? tapePic(s) : fallPic(s);
const go = (s, k, v = .01) => { s[k] = v; w.was = v; w.play = true; }, init = s => { Object.assign(w, { time: 0, last: 0, u: 0, play: true, was: 0, fold: 0, neg: 0, zero: 0, same: 0, meet: 0, tapes: {}, falls: {} }); };
const playBtn = (k, end, name) => s => w.play ? { x: '停一下', main: true, f: () => w.play = false } : { x: name, main: true, f: () => go(s, k, s[k] >= end ? .01 : s[k] + .01) };
const PLAY = playBtn('t', 8, '開始跑'), DROP = playBtn('ft', 2, '放手');

HOOKS.cvt = { t: 'v-t 圖的線往下掉，車子在倒退嗎？', q: '小安看到一張速度和時間的圖。從 0 到 4 秒，線一直往右下方掉。這 4 秒裡，車子是怎麼走的？', o: ['一直往後倒退，回到出發的地方', '還在往前開，只是越來越慢', '停在原地不動', '先往前開，第 2 秒就開始倒退'], a: 1,
  s: { page: 'A', t: 0, pre: 'turn', v0: 12, a: -3, mark: true, sub: 'turn', csub: 'tape', mot: 'accel', hz: 10, air: 'vac', ft: 0, view: 'trap' }, end: {},
  lab: { t: '運動實驗台', intro: '車子出發了。一邊看它往哪裡開，一邊看中間那張速度的圖。', slow: '現在用慢動作看看，車子和圖上的點怎麼一起動。', move: '動畫', slowmo: true, live: true, on: [], cs: [], tog: [], start: init,
    groups: s => [['page', '選一個實驗', [['A', 'A 跑車和三張圖'], ['B', 'B 折返和追趕'], ['C', 'C 打點和自由落體']]], ...({
      A: () => [['pre', '怎麼開', [['turn', '減速後折返'], ['go', '等速度前進'], ['rush', '從靜止加速'], ['neg', '往負的方向加速']]], ['v0', '', { c: ['v0', '一開始的速度', -10, 15, 1, v => `每秒 ${sg0(v)} 公尺`] }], ['a', '', { c: ['a', '加速度', -5, 5, .5, v => `${sg0(v)} 公尺／秒²`] }], [null, '看更多', [['mark', '位移和路徑長']]]],
      B: () => [['sub', '看哪一種', [['turn', '一台車折返'], ['chase', '兩台車追趕']]], ['t', '直接跳到', [[0, '0 秒'], [4, '4 秒'], [8, '8 秒']]]],
      C: () => [['csub', '看哪一種', [['tape', '打點計時器'], ['fall', '自由落體']]], ...(s.csub === 'tape' ? [['mot', '車子怎麼動', [['const', '等速度'], ['accel', '越來越快'], ['decel', '越來越慢']]], ['hz', '打點的快慢', [[10, '每秒 10 點'], [20, '每秒 20 點']]]] : [['air', '在哪裡掉', [['vac', '真空'], ['air', '有空氣']]]])] })[s.page]()],
    set: (s, k) => { if (k === 'pre') { [s.v0, s.a] = PRE[s.pre]; go(s, 't'); } if (k === 'v0' || k === 'a') s.pre = Object.keys(PRE).find(q => PRE[q][0] === +s.v0 && PRE[q][1] === +s.a) || ''; if (k === 'page') { s.t = s.ft = 0; w.u = 0; w.was = 0; w.play = false; if (s.page === 'B') go(s, 't'); } if (k === 'sub') go(s, 't'); if (k === 't') w.play = false; if (k === 'csub') { s.ft = 0; w.u = 0; w.was = 0; w.play = false; } if (k === 'mot') w.u = 0; if (k === 'air') go(s, 'ft'); note(s); },
    tool: s => s.page === 'C' ? s.csub === 'tape' ? [{ x: '再打一次', main: true, f: () => w.u = 0 }] : [{ c: ['ft', '過了多久', 0, 2, .1, v => `${(+v).toFixed(1)} 秒`] }, DROP(s), { x: '重來', f: () => { s.ft = 0; w.play = false; } }] : [{ c: ['t', '過了多久', 0, 8, .1, v => `${(+v).toFixed(1)} 秒`] }, PLAY(s), { x: '重來', f: () => { s.t = 0; w.play = false; } }],
    say: s => { const t = +s.t; if (s.page === 'A') { const { v0, a } = s, k = at(v0, a, t); return !a ? v0 ? '加速度是 0，速度一直不變。v-t 圖是水平線，x-t 圖是斜直線。' : '速度和加速度都是 0，車子一直停著。' : k.back ? '線穿過時間軸，速度換了正負號，車子就折返了。這時候，路徑長比位移的大小還要大。' : Math.abs(k.v) < .05 ? '速度剛好是 0，車子停住的這一瞬間。' : k.v * a < 0 ? `速度和加速度方向相反，所以越來越慢。可是速度還是${k.v > 0 ? '正的，車子還在往前開' : '負的，車子還在往後開'}。` : `速度和加速度方向相同，所以越來越快，${k.v > 0 ? '往正的方向開' : '往負的方向開'}。`; }
      if (s.page === 'B') return s.sub === 'turn' ? t > 4.05 ? '線掉到時間軸下面，速度變成負的，車子往回開。紅色的面積是往回走的距離。' : '線在時間軸上面，速度就是正的，車子往前開。綠色的面積，就是往前走的距離。' : t < 4.05 ? '兩台車同時從同一個地方出發。甲等速，乙從靜止開始加速。線下的面積，就是走了多遠。' : '交點以後，乙比甲快，開始追了。要等到兩塊面積一樣大，才會追上。';
      return s.csub === 'tape' ? s.hz === 20 ? '同一條紙帶，如果每秒打 20 點，每一段的時間只有一半，算出來的速度就是 2 倍。' : '紙帶跟著車子往右走。先打的點離計時器最遠，要從那一頭開始看。' : s.air === 'vac' ? '沒有空氣的時候，只受到重力。鐵球和羽毛的加速度一樣，所以一起掉。這裡把重力加速度當成 10，比較好算。' : '羽毛很輕又很寬，空氣擋得很明顯，很快就不再變快，慢慢飄下來。鐵球幾乎不受影響。'; },
    todo: [['讓車子開出去，再折回來', () => w.fold, s => s.page === 'A', '線往下掉，只是變慢。穿過時間軸，車子才真的往回開。', s => s.page === 'A' && at(s.v0, s.a, +s.t).back],
      ['找出加速度是負的，卻越來越快', () => w.neg, s => s.page === 'A', '速度也是負的，和加速度同方向，所以越來越快。加速度是負的，不一定是變慢。', s => s.page === 'A' && s.a < 0 && s.v0 <= 0 && +s.t >= 2],
      ['一台車折返，跑到第 8 秒', () => w.zero, s => s.page === 'B', '回到原點，位移是 0，路徑長是 48 公尺。位移要相減，路徑長要相加。', s => s.page === 'B' && s.sub === 'turn' && +s.t > 7.95],
      ['兩台車追趕，停在第 4 秒', () => w.same, s => s.page === 'B', 'v-t 圖的交點，是兩台車一樣快。這時候差最遠，還沒有追上。', s => s.page === 'B' && s.sub === 'chase' && Math.abs(+s.t - 4) < .09],
      ['兩台車追趕，跑到第 8 秒', () => w.meet, s => s.page === 'B', '兩塊面積一樣大，才是追上。x-t 圖的交點，才是相遇。', s => s.page === 'B' && s.sub === 'chase' && +s.t > 7.95],
      ['三種紙帶都看過', () => Object.keys(w.tapes || {}).length > 2, s => s.page === 'C', '先找最先打的點，它離計時器最遠。從那裡開始看，越來越疏就是越來越快。', s => s.page === 'C' && s.csub === 'tape' && w.u >= 5],
      ['真空和有空氣，都放手到落地', () => Object.keys(w.falls || {}).length > 1, s => s.page === 'C', '沒有空氣的時候，輕的和重的同時落地。每過 0.5 秒，掉的距離是 1 比 3 比 5 比 7。', s => s.page === 'C' && s.csub === 'fall' && +s.ft > 1.99]] },
  sum: { t: '重點與會考題', pic: 3, view: [['trap', '折返和追趕'], ['table', '兩張圖比一比']], say: '前 4 秒，車子還在往前開。線往下掉，只是越來越慢。第 4 秒速度是 0，之後才折返。',
    p: [['斜線往下，不是倒退', '只要線還在時間軸上面，速度就是正的，車子往前開。穿過時間軸，才是折返。'], ['線的傾斜度和面積', 'x-t 圖的線越斜，速度越大。v-t 圖的線越斜，加速度越大，線和時間軸之間的面積是位移，在時間軸下面的算負的。'], ['位移相減，路徑長相加', '有折返的時候，位移是上面的面積減掉下面的面積。路徑長是兩塊面積加起來。'], ['v-t 圖的交點，不是相遇', '交點是兩台車一樣快。同時從同一個地方出發，要等到兩塊面積一樣大，才會追上。追趕的題目是補充，課本沒有教。'], ['紙帶要從最先打的點看起', '紙帶跟著車子走，最先打的點離計時器最遠。越來越疏是越來越快，越來越密是越來越慢。'], ['自由落體和重量沒有關係', '沒有空氣的時候，輕的和重的同時落地。從靜止開始，每段相同的時間，掉的距離是 1 比 3 比 5 比 7。這個比例是補充，課本沒有教。']],
    quiz: [{ q: '一台車在直線上運動，v-t 圖如圖。從 0 到 6 秒，車子的位移和路徑長各是多少？', fig: svg(R(0, 0, 400, 190, '#fff') + fill('M70 110V26L238 110Z', TEAL) + fill('M238 110L322 152V110Z', RED) + line('M70 14V168M70 110H360', K, 3) + line('M70 26L322 152', TEAL, 4) + N(60, 33, '12', 20, 'end', INK) + N(60, 117, '0', 20, 'end', INK) + N(330, 166, '−6', 20, 'start', RED) + N(238, 100, '4', 20, 'start', INK).replace('x="238"', 'x="244"') + N(322, 100, '6', 20, 'middle', INK) + N(386, 117, '秒', 19, 'middle', INK) + N(84, 20, '速度（公尺／秒）', 19, 'start', INK).replace('x="84"', 'x="130"').replace('y="20"', 'y="26"'), 'v-t 圖：0 秒時速度 12，4 秒時是 0，6 秒時是 −6', 400, 190), o: ['位移 18 公尺，路徑長 30 公尺', '位移 30 公尺，路徑長 18 公尺', '位移 18 公尺，路徑長 18 公尺', '位移 24 公尺，路徑長 30 公尺'], a: 0, yes: '答對了！上面的面積是 24，下面的面積是 6。位移是 24 減 6，路徑長是 24 加 6。', no: '先算兩個三角形的面積。位移要相減，路徑長要相加。' },
      { q: '同一張圖，從第 1 秒到第 3 秒，車子怎麼運動？加速度是什麼方向？', o: ['往正的方向前進，加速度是正的', '往正的方向前進，加速度是負的', '往負的方向倒退，加速度是負的', '停著不動'], a: 1, yes: '答對了！速度是正的，所以還在往前。線往下斜，所以加速度是負的，越來越慢。', no: '先看速度是正的還是負的，再看線往上斜還是往下斜。' },
      { q: '甲、乙兩台車同時從同一個地方出發，往同一個方向開，v-t 圖如圖。哪一個說法是對的？', fig: svg(R(0, 0, 400, 190, '#fff') + line('M70 14V154H360', K, 3) + line('M70 92H330', RED, 4) + line('M70 154L330 30', BLUE, 4) + line('M200 92V154M330 92V154', '#94a3b8', 2, dash) + N(60, 99, '10', 20, 'end', INK) + N(200, 177, '4', 20, 'middle', INK) + N(330, 177, '8', 20, 'middle', INK) + N(372, 177, '秒', 19, 'middle', INK) + N(342, 99, '甲', 22, 'start', RED) + N(342, 36, '乙', 22, 'start', BLUE) + N(84, 28, '速度（公尺／秒）', 19, 'start', INK), 'v-t 圖：甲是每秒 10 公尺的水平線，乙從 0 開始往上，第 4 秒和甲相交', 400, 190), o: ['第 4 秒差最遠，也在第 4 秒追上', '第 4 秒差最遠，第 8 秒追上', '第 8 秒差最遠，第 4 秒追上', '乙永遠追不上甲'], a: 1, yes: '答對了！第 4 秒一樣快，差 20 公尺，最遠。第 8 秒兩塊面積都是 80，才追上。', no: '交點是一樣快，不是相遇。算算看，什麼時候兩條線下的面積一樣大。' },
      { q: '滑車往右拉紙帶，每 0.1 秒打一個點，結果如圖。滑車怎麼運動？', fig: svg(R(0, 0, 400, 190, '#fff') + R(16, 56, 92, 62, '#334155', 8, K, 2.4) + N(62, 82, '打點', 19) + N(62, 106, '計時器', 19) + R(108, 72, 268, 32, '#fffbe8', 3, K, 2) + [124, 214, 284, 334, 364].map(x => C(x, 88, 5, INK)).join('') + arrow(250, 42, 350, 42, BLUE, 5) + N(178, 49, '紙帶往右', 20, 'middle', BLUE), '打點計時器在左邊，紙帶往右拉，左邊的點比較疏，右邊的點比較密', 400, 190), o: ['越來越快', '越來越慢', '等速度', '先變慢，再變快'], a: 0, yes: '答對了！右邊的點是先打的，比較密。後來打的比較疏，所以越來越快。', no: '哪一個點是最先打的？從離計時器最遠的那一頭開始看。' },
      { q: '在沒有空氣的玻璃管裡，把鐵球和羽毛從同樣的高度同時放手。哪一個說法是對的？', o: ['鐵球比較重，所以先落地', '兩個的加速度一樣，同時落地', '羽毛比較輕，會飄在半空中', '兩個都用一樣的速度，等速落下'], a: 1, yes: '答對了！只受到重力時，加速度都一樣，和重量沒有關係，所以同時落地。', no: '回到 C，選「真空」再放手一次，看看誰先落地。' }] },
  why: '線往下掉，車子就在倒退嗎？看著車子，再看一次圖。',
  key: '前 4 秒，車子一直往前開，只是越來越慢。第 4 秒速度變成 0，停在最遠的 24 公尺。線穿過時間軸以後，車子才真的往回開。',
  draw: (s, p) => { if (!p) return svg(story(), '小安看著速度和時間的圖，線從 12 一直往右下方掉，前 4 秒用虛線框起來', 640, 400); if (!w.tapes) init(s); return svg(`<g class="live" data-p="${p}">${live(s, p)}</g>`, p === 3 ? s.view === 'table' ? 'x-t 圖和 v-t 圖的比較表：傾斜度、水平線、交點、面積' : '左邊是折返的 v-t 圖，右邊是追趕的 v-t 圖' : s.page === 'A' ? '上面是跑車和跑道，下面是位置、速度、加速度三張圖' : s.page === 'B' ? s.sub === 'turn' ? '上面是折返的車子，下面是 v-t 圖和兩塊面積' : '上面是甲乙兩台車，下面是 v-t 圖和 x-t 圖' : s.csub === 'tape' ? '打點計時器和紙帶，下面是每一段的長條' : '鐵球和羽毛一起落下，右邊是速度和時間的圖', 640, 400); },
  tick: (pic, s, t) => { const dt = Math.min(.1, t - w.last), g = pic.querySelector('.live'); w.last = t; if (dt > 0) step(s, dt); g.innerHTML = live(s, +g.dataset.p); } };

TIPS.cvt = [
  ['page:A', '看上面的車子，再看下面三張圖的點，是一起動的。'],
  ['page:B', '看綠色和紅色的面積，是怎麼長出來的。'],
  ['page:C', '看計時器旁邊。新的點，從哪一邊冒出來？'],
  ['pre:turn', '看中間那張圖。線還在時間軸上面時，車子往哪裡開？'],
  ['pre:go', '看中間那張圖，是水平線。速度一直不變。'],
  ['pre:rush', '看左邊的圖。線越來越陡，表示越來越快。'],
  ['pre:neg', '看兩個箭頭，都往左。車子是越來越快，還是越來越慢？'],
  ['mark', '黃色的線是走過的路。紅色的箭頭是位移，從起點直接指到現在的位置。'],
  ['sub:turn', '只有一台車。看它什麼時候停住，什麼時候往回開。'],
  ['sub:chase', '甲等速，乙從靜止開始加速。看它們差多遠。'],
  ['t:0', '回到剛出發的時候。'],
  ['t:4', '看上面的車子。速度是 0，停在最遠的地方。', s => s.sub === 'turn'],
  ['t:4', '看左邊圖上的交點，再看兩台車差多遠。'],
  ['t:8', '看兩塊面積，一樣大。車子回到哪裡了？', s => s.sub === 'turn'],
  ['t:8', '看兩台車，還有右邊圖上的交點。追上了。'],
  ['開始跑', '看車子往哪裡開，再看圖上的點。'],
  ['csub:tape', '紙帶往右走。看最先打的點，跑到哪裡去了。'],
  ['csub:fall', '鐵球和羽毛，從 20 公尺高的地方同時放手。猜猜看誰先落地。'],
  ['mot:const', '看每一段的距離，都一樣長。'],
  ['mot:accel', '從最右邊開始看。每一段越來越長。'],
  ['mot:decel', '從最右邊開始看。每一段越來越短。'],
  ['hz:10', '每 0.1 秒打一個點。用距離除以 0.1，就是這一段的平均速度。'],
  ['hz:20', '每 0.05 秒打一個點。看右邊算出來的速度，變成幾倍？'],
  ['再打一次', '再看一次，點是怎麼打上去的。'],
  ['air:vac', '把空氣抽光了。看鐵球和羽毛，誰先到地上。'],
  ['air:air', '現在有空氣。看右邊的圖，羽毛的線很快就變平了。'],
  ['放手', '看左邊的括號，每 0.5 秒掉的距離，越來越長。'],
  ['view:trap', '左邊看折返，右邊看追趕。先找線和線的交點。'],
  ['view:table', '一列一列比。同樣是交點，兩張圖的意思不一樣。'],
];
if (typeof PICS !== 'undefined') { const cap = (x, W, t, c = DARK, z = 22, f = '#fff', y = 176) => R(x - W / 2, y - 16, W, 32, c, 7) + N(x, y + 8, t, z, 'middle', f);
  PICS.cvt = [
    [R(0, 0, 400, 200, '#eefaf6') + fill('M50 92V22L190 92Z', TEAL) + line('M50 14V146M50 92H370', K, 3) + line('M50 22L290 142', TEAL, 5) + C(190, 92, 8, RED, '#fff', 2) + N(150, 40, '還在往前', 22, 'start', TEAL) + N(202, 82, '折返', 22, 'start', RED) + N(300, 126, '往回開', 22, 'start', RED) + N(374, 84, '時間', 19, 'end', GREY) + cap(200, 300, '穿過時間軸，才是折返', TEAL), 'v-t 圖的斜線往下，在時間軸上面時車子還在往前'],
    [R(0, 0, 400, 200, '#f3f6fa') + line('M34 20V138H180', K, 3) + line('M34 138L164 44', BLUE, 5) + N(44, 36, 'x-t 圖', 21, 'start', BLUE) + N(128, 122, '越斜越快', 20, 'middle', BLUE) + fill('M232 138V104L366 44V138Z', TEAL) + line('M232 20V138H380', K, 3) + line('M232 104L366 44', TEAL, 5) + N(242, 36, 'v-t 圖', 21, 'start', TEAL) + N(304, 126, '面積＝位移', 20, 'middle', INK) + cap(106, 180, '傾斜看速度', BLUE, 21) + cap(304, 180, '傾斜看加速度', TEAL, 21), 'x-t 圖越斜速度越大，v-t 圖越斜加速度越大、面積是位移'],
    [R(0, 0, 400, 200, '#fff8e4') + R(20, 74, 360, 12, '#d5dbe5', 5) + C(50, 80, 7, INK) + line('M50 52H330V64H230', AMB, 5) + arrow(50, 108, 230, 108, RED, 6) + car(230, 72, BLUE, .8) + N(140, 42, '去 24', 21, 'middle', AMB) + N(300, 42, '回 6', 21, 'middle', AMB) + N(246, 115, '位移 24－6＝18', 20, 'start', RED).replace('x="246"', 'x="242"') + N(200, 145, '路徑長 24＋6＝30', 21, 'middle', AMB) + cap(200, 320, '位移相減，路徑長相加', DARK, 22, GOLD, 178), '往前 24 公尺再往回 6 公尺，位移 18 公尺，路徑長 30 公尺'],
    [R(0, 0, 400, 200, '#eef5ff') + line('M40 16V140H200', K, 3) + line('M40 84H190', RED, 5) + line('M40 140L190 28', BLUE, 5) + C(115, 84, 8, AMB, '#fff', 2) + N(106, 70, '一樣快', 21, 'end', AMB) + R(212, 50, 176, 10, '#d5dbe5', 4) + R(212, 110, 176, 10, '#d5dbe5', 4) + car(350, 48, RED, .8) + car(252, 108, BLUE, .8) + line('M252 76H350', AMB, 3.4) + N(320, 98, '差最遠', 20, 'middle', AMB) + cap(200, 300, '交點是一樣快，不是相遇', BLUE), 'v-t 圖的交點代表一樣快，這時兩台車差最遠'],
    [R(0, 0, 400, 200, '#f4f0ff') + R(10, 50, 84, 58, '#334155', 8, K, 2.4) + N(52, 74, '打點', 18) + N(52, 97, '計時器', 18) + R(94, 64, 286, 32, '#fffbe8', 3, K, 2) + [110, 206, 282, 336, 366].map(x => C(x, 80, 5, INK)).join('') + N(366, 50, '最先打', 20, 'end', RED).replace('x="366"', 'x="386"') + N(112, 50, '最後打', 20, 'start', BLUE) + arrow(330, 128, 150, 128, AMB, 5) + N(240, 152, '從這一頭往回看', 20, 'middle', AMB) + cap(200, 300, '越來越疏，是越來越快', DARK, 22, '#fff', 180), '最先打的點離計時器最遠，要從那一頭開始看'],
    [R(0, 0, 400, 200, '#e6edf9') + [0, 8, 32, 72, 128].map((d, i) => op(C(160, 14 + d, 9, '#475569'), i === 4 ? 1 : .4) + op(leaf(232, 14 + d), i === 4 ? 1 : .4)).join('') + [[14, 22, 1], [22, 46, 3], [46, 86, 5], [86, 142, 7]].map(([a, b, n]) => line(`M124 ${a + 1}H116V${b - 1}H124`, TEAL, 2.4) + N(n < 2 ? 92 : 108, n1((a + b) / 2 + 7), n, 20, 'end', TEAL)).join('') + N(270, 52, '鐵球和羽毛', 21, 'start', INK) + N(270, 80, '同時落地', 21, 'start', INK) + cap(200, 300, '真空裡，和重量無關', DARK, 22, GOLD, 181), '真空中鐵球和羽毛同時落下，每段時間掉的距離是 1、3、5、7 份'],
  ]; }
}
