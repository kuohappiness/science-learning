/* 二下 6-4 浮力，照 Kuo 2026-12-28 的 6 (2).html：A 浮力實驗台、B 溢水杯、C 比一比和兩張圖。格式見 hooks.js 檔頭。
   這一課的按鈕旁白（TIPS）和重點圖（PICS）也寫在這裡，所以標籤要放在 tips.js 和 points.js 後面。
   改過的觀念：B 的木塊浮住就不再往下，流出的水提起來也不會自己回來；水壓箭頭的長度照深度畫，上下的差固定；C 的左圖橫軸改成放下多深，木塊浮住就停、石塊整個在水裡以後變水平 */
{
const { K, P, C, R, N, L, svg, desk, arms, n1, pill, bar, INK, DARK } = DRAW, GOLD = '#ffd23f', UP = '#15803d', DN = '#c0392b', PULL = '#4f46e5', SUP = '#b45309', GREY = '#52607a', LINE = '#ccd2e0', w = {};
const f1 = v => String(+v.toFixed(1)), f2 = v => v.toFixed(2), H = 60;
const OB = { foam: ['保麗龍', 30, '#f8fafc', '#64748b'], wood: ['木塊', 60, '#d6a46f', '#7c5333'], egg: ['雞蛋', 108, '#fde9c4', '#b45309'], stone: ['石塊', 250, '#94a3b8', '#334155'] };
const liqN = d => d < .9 ? '酒精' : d < 1.05 ? '水' : '鹽水', liqC = d => d < .9 ? '#d9d2f3' : d < 1.05 ? '#9fdcee' : d < 1.15 ? '#8fd3cf' : '#74c3b8', LQ = [[.8, '酒精 0.8'], [1, '水 1.0'], [1.2, '濃鹽水 1.2']];
const block = (k, x, y, W = 64, h = H, t = 1) => { const [n, , f, c] = OB[k] || k; return R(n1(x - W / 2), n1(y - h), W, h, f, k === 'egg' ? 27 : k === 'stone' ? 15 : 5, c, 2.6) + (k === 'wood' ? P(`M${n1(x - W / 2 + 6)} ${n1(y - h + 12)}h${W - 12}M${n1(x - W / 2 + 6)} ${n1(y - 11)}h${W - 12}`, 'none', 1.6, '#b07a45') : '') + (t ? N(n1(x), n1(y - h / 2 + 7), n, 19, 'middle', INK) : ''); };
const ar = (x, y1, y2, c, W = 5) => { const d = y2 > y1 ? 1 : -1, h = Math.min(11, Math.abs(y2 - y1) * .6); return P(`M${n1(x)} ${n1(y1)}V${n1(y2 - d * 2)}M${n1(x - h * .75)} ${n1(y2 - d * h)}L${n1(x)} ${n1(y2)}L${n1(x + h * .75)} ${n1(y2 - d * h)}`, 'none', W, c); };
const card = (x, y, a, h, f = '#fff', c = LINE) => R(x, y, a, h, f, 12, c, 2.4), lcd = (x, y, W, t, z = 22, c = GOLD) => R(x - W / 2, y, W, 36, '#0f172a', 6, '#64748b', 2) + N(x, y + 26, t, z, 'middle', c);
const spring = (x, y, t) => R(x - 62, y, 124, 40, '#eef2ff', 9, PULL, 2.6) + N(x, y + 28, t, 21, 'middle', PULL);

/* A：水槽。東西的底在 y，水面隨著液面下的體積升高 */
const RT = .3, S0 = 150, BOT = 262, AIR = 140, yOf = p => AIR + p / 100 * (BOT - AIR);
const lab = s => { const [n, W] = OB[s.obj], h = Math.max(0, Math.min(H, (w.y - S0) / (1 - RT))), V = h / H * 100, B = V * s.d, surf = S0 - h * RT, low = w.y >= BOT - .8, T = !s.free && !low && W > B ? W - B : 0, F = !s.free && B > W + .05 ? B - W : 0, Nf = low && W > B ? W - B : 0; return { n, W, h, V, B, surf, low, T, F, Nf, add: s.free ? Math.abs(w.y - goal(s)) < .6 ? W : B : low && W > B ? W : B }; };
const goal = s => { const D = OB[s.obj][1] / 100; return D > s.d + 1e-6 ? BOT : S0 + H * D / s.d * (1 - RT); };
const rest = s => s.free && Math.abs(w.y - goal(s)) < .6;
const tankA = s => { const m = lab(s), cx = 132, y = w.y, top = y - H, mid = y - H / 2, big = m.n; let g = R(0, 0, 640, 400, '#eef3f8') + R(14, 64, 236, BOT - 60, '#fbfeff', 8, K, 3) + R(17, n1(m.surf), 230, n1(BOT - m.surf), liqC(s.d), 4) + (m.h > 1 ? P(`M18 ${S0}H246`, 'none', 1.8, '#64748b', 'stroke-dasharray="6 6"') : '');
  g += (!s.free ? m.F ? P(`M${cx} 10V${n1(top)}`, 'none', 9, PULL) + R(cx - 24, n1(top - 6), 48, 7, PULL, 3) + spring(cx, 8, `壓 ${f1(m.F)}`) : P(`M${cx} 46V${n1(top)}`, 'none', 2.4, PULL) + spring(cx, 8, `秤 ${f1(m.T)}`) : '') + P(`M17 ${n1(m.surf)}Q132 ${n1(m.surf + Math.sin(w.time * 3) * 2)} 247 ${n1(m.surf)}`, 'none', 3, '#2b8aa8') + block(s.obj, cx, y, 64, H, 0);
  if (s.vsub && m.h > 0) g += R(cx - 32, n1(y - m.h), 64, n1(m.h), '#0f9d8f', 4).replace('/>', ' opacity=".5"/>') + P(`M${cx - 38} ${n1(y - m.h)}h-7V${n1(y)}h7`, 'none', 3, '#0f766e') + L(cx - 51, n1(y - 3), f1(m.V), 20, '#0f766e', 'end');
  g += R(6, BOT + 6, 252, 74, '#3b4766', 10, K, 2.6) + lcd(132, BOT + 40, 232, `${f1(1000 + m.add)}（多 ${f1(m.add)}）`, 21);
  if (s.press && m.h > 0) { const z = .3 * s.d, a = Math.max(0, top - m.surf) * z, b = (y - m.surf) * z; g += [-20, 0, 20].map(i => (a > 1 ? ar(cx + i, top - 2 - a, top - 2, '#0369a1', 3) : '') + ar(cx + i, y + 2 + b, y + 2, '#0369a1', 3)).join(''); }
  if (s.vec) { const k = .27; g += (m.B > 1 ? ar(cx - 14, mid, mid - m.B * k, UP, 6) + L(cx - 51, n1(mid - Math.max(16, m.B * k) + 4), '浮力', 18, UP, 'end') : '') + ar(cx + 14, mid, mid + m.W * k, DN, 6) + L(cx + 38, n1(Math.min(BOT - 6, mid + m.W * k + 6)), '重力', 18, DN, 'start'); }
  const B = (y, t, parts) => { let x = 338; const r = N(338, y - 7, t, 18, 'start', INK) + R(338, y, 284, 18, '#e6eaf2', 5); return r + parts.filter(q => q[0] > .05).map(([v, c]) => { const W = Math.max(3, v * 284 / 260), o = R(n1(x), y, n1(W), 18, c, 4); x += W; return o; }).join(''); };
  const extra = m.T ? `＋拉力 ${f1(m.T)}` : m.Nf ? `＋底部撐住 ${f1(m.Nf)}` : '';
  g += card(266, 8, 366, 330) + N(282, 38, `${big}　100 cm³　${m.W} 公克重`, 21, 'start', INK) + N(282, 66, `${liqN(s.d)}的密度 ${f2(s.d)}　液面下 ${f1(m.V)} cm³`, 19, 'start', '#0f766e') + R(276, 78, 346, 44, '#edf8f2', 9, UP, 2.2) + N(449, 108, `浮力＝${f1(m.V)} × ${f2(s.d)} ＝ ${f1(m.B)}`, 23, 'middle', UP);
  g += N(282, 162, '向上', 19, 'start', UP) + N(282, 214, '向下', 19, 'start', DN) + B(148, `浮力 ${f1(m.B)}${extra}`, [[m.B, UP], [m.T, PULL], [m.Nf, SUP]]) + B(200, `重力 ${m.W}${m.F ? `＋往下壓 ${f1(m.F)}` : ''}`, [[m.W, DN], [m.F, PULL]]);
  const box = (y, t, c, f) => R(276, y, 346, 46, f, 9, c, 2.4) + N(449, y + 31, t, 20, 'middle', c);
  g += s.press ? box(236, m.h >= H ? '越深，上下水壓都變大，差不變' : m.h > 0 ? '下面有水壓往上推，上面還沒有' : '還沒碰到水，沒有水壓', '#0369a1', '#eaf4ff') : ''; g += s.trap ? box(288, m.low && m.W > m.B ? '✕ 沉在底部，浮力＝重力' : m.F || m.T ? '✕ 放得越深，浮力越大' : '✕ 浮得越高，浮力越大', DN, '#fff1ee') : '';
  if (!s.press && !s.trap) g += R(276, 236, 346, 98, '#f4f6fa', 9, LINE, 2) + N(449, 270, '下面的電子秤，多了 ' + f1(m.add), 21, 'middle', INK) + N(449, 304, m.low && m.W > m.B ? '沉在底部，多的是整個石塊的重量'.replace('石塊', m.n) : m.add ? '多出來的，剛好等於浮力' : '還沒碰到水，沒有增加', 20, 'middle', GREY);
  return g + bar(m.low && m.W > m.B ? `沉在底部：浮力 ${f1(m.B)}，比重力 ${m.W} 小` : m.F ? `用手往下壓：浮力 ${f1(m.B)}，比重力大` : m.T ? m.B ? `吊著：秤少了 ${f1(m.B)}，就是浮力` : `在空氣中：秤的讀數是 ${m.W}` : rest(s) ? `靜止浮著：浮力＝重力＝${m.W} 公克重` : '放手，看它停在哪裡'); };

/* B：溢水杯。miss 是杯子離出水口還差幾 mL，水流出去就不會自己回來 */
const RB = .4, SP = 142, yB = p => 112 + p / 100 * 96;
const cup = s => { const [n, W] = OB[s.bo], cap = Math.min(1, W / 100 / s.bd) * H, y0 = SP + w.miss * .24; let h = Math.max(0, Math.min(cap, (yB(s.bp) - y0) / (1 - RB))), y = y0 - RB * h; if (y < SP) { y = SP; h = Math.max(0, Math.min(cap, yB(s.bp) - SP)); w.miss = Math.max(w.miss, h / .6); } const V = h / .6, B = V * s.bd, gap = s.gap ? 30 : 0, out = Math.max(0, w.miss - gap); return { n, W, y, h, V, B, gap, out, wo: out * s.bd, T: Math.max(0, W - B), bot: h ? y + h : yB(s.bp), up: V < w.miss - .5 && out > 0, full: h >= cap - .3 }; };
const fill = s => { w.miss = s.gap ? 30 : 0; s.bp = 0; w.drop = 0; };
const cupB = s => { const m = cup(s), c = liqC(s.bd), ok = Math.abs(m.wo - m.B) < .6, sh = m.out * .86; let g = R(0, 0, 640, 400, '#eef3f8') + R(40, 104, 160, 150, '#fbfeff', 6, K, 3) + R(43, n1(m.y), 154, n1(251 - m.y), c, 3) + P(`M43 ${n1(m.y)}H197`, 'none', 3, '#2b8aa8') + P(`M199 ${SP}L240 ${SP + 14}V${SP + 26}L199 ${SP + 13}`, '#fbfeff', 2.6) + (m.T > .05 ? P(`M120 46V${n1(m.bot - H)}`, 'none', 2.4, PULL) : P(`M120 46Q138 62 120 ${n1(m.bot - H)}`, 'none', 2.2, PULL)) + spring(120, 6, `秤 ${f1(m.T)}`) + block(s.bo, 120, m.bot);
  g += R(262, 158, 96, 96, '#fbfeff', 5, K, 2.8) + R(265, n1(251 - sh), 90, n1(sh), c, 3) + (w.flow > 0 ? P(`M238 ${SP + 20}Q300 ${SP + 18} 306 ${n1(250 - sh)}`, 'none', 5, '#2b8aa8') : '') + R(250, 256, 120, 6, '#3b4766', 2) + N(310, 148, `${f1(m.out)} mL`, 20, 'middle', '#0f766e') + lcd(310, 264, 122, f1(m.wo), 22) + N(120, 288, s.gap ? '水沒有裝滿' : '水裝到剛好滿', 20, 'middle', s.gap ? DN : INK);
  g += card(388, 8, 244, 292) + N(510, 38, `${m.n}在${liqN(s.bd)}裡`, 21, 'middle', INK) + [['秤少了多少', `${m.W}－${f1(m.T)}＝${f1(m.W - m.T)}`, PULL], ['流出的水有多重', f1(m.wo), '#0f766e'], ['浮力', `${f1(m.V)} × ${f1(s.bd)} ＝ ${f1(m.B)}`, UP]].map(([t, v, col], i) => N(404, 74 + i * 78, t, 19, 'start', GREY) + N(510, 106 + i * 78, v, 24, 'middle', col)).join('') + R(8, 306, 624, 34, m.up ? '#fff6e6' : ok ? '#edf8f2' : '#fff1ee', 8, m.up ? SUP : ok ? UP : DN, 2.2) + N(320, 330, m.up ? '流出去的水不會自己回來，要重新裝滿再量' : ok ? `秤少的 ${f1(m.B)} ＝ 流出的水重 ${f1(m.wo)} ＝ 浮力 ${f1(m.B)}` : `少裝了 30 mL，流出的水只有 ${f1(m.wo)}，比浮力 ${f1(m.B)} 小`, 20, 'middle', m.up ? SUP : ok ? UP : DN);
  return g + bar(m.up ? `提起來一點，秤的讀數又變大了` : m.B < .1 ? '把東西慢慢放進水裡，看水流出多少' : m.full && m.T < .05 ? `${m.n}浮住了，不用拉，秤的讀數是 0` : m.full ? '整個都在水裡了，浮力不再變大' : '放得越多，流出的水越多，秤就越輕'); };

/* C：同體積、同質量、兩張圖 */
const SETS = { vol: [['保麗龍', 30, 100, '#f8fafc', '#64748b'], ['木塊', 60, 100, '#d6a46f', '#7c5333'], ['鐵塊', 780, 100, '#8a97ab', '#1e293b']], mass: [['木塊', 60, 100, '#d6a46f', '#7c5333'], ['膠球', 60, 60, '#c4b5fd', '#5b21b6'], ['石塊', 60, 20, '#94a3b8', '#334155']] };
const three = s => { const l = SETS[s.sub]; return R(0, 0, 640, 400, '#eef3f8') + R(14, 62, 612, 138, '#fbfeff', 8, K, 3) + R(17, 104, 606, 93, liqC(s.cd), 4) + P('M17 104H623', 'none', 3, '#2b8aa8') + l.map(([n, W, V, f, c], i) => { const x = 118 + i * 202, D = W / V, fl = D <= s.cd, sub = fl ? W / s.cd : V, B = sub * s.cd, z = Math.sqrt(V / 100), a = 68 * z, h = 54 * z, mid = Math.abs(D - s.cd) < .01, y = mid ? 160 : fl ? 104 + h * D / s.cd : 196, k = 96 / 130; return N(x, 30, `${n}　${W} 公克重`, 20, 'middle', INK) + N(x, 54, `體積 ${V} cm³`, 18, 'middle', GREY) + (n === '膠球' ? C(x, n1(y - h / 2), n1(h / 2), f, c, 2.6) : R(n1(x - a / 2), n1(y - h), n1(a), n1(h), f, n === '石塊' ? 8 : 4, c, 2.6)) + L(x + 48, n1(Math.min(186, y - 4)), mid ? '懸浮' : fl ? '浮' : '沉', 20, fl ? UP : DN, 'start') + R(x - 34, n1(318 - B * k), 68, n1(B * k), UP, 4) + L(x, n1(312 - B * k), `浮力 ${f1(B)}`, 21, UP) + N(x, 338, `液面下 ${f1(sub)}`, 18, 'middle', GREY); }).join('') + P('M30 319H610', 'none', 2.4) + bar(s.sub === 'vol' ? '一樣大：在液面下越多，浮力越大' : s.cd < 1 ? '一樣重：木塊浮著最大，沉下去的比較小' : '一樣重：浮的和懸浮的一樣大，沉的最小', GOLD, 23); };
const graph = s => { const x = u => 58 + u / 2 * 236, y = b => 272 - b / 150 * 200, X = d => 378 + (d - .6) / .9 * 236, st = v => Math.min(1, v) * 100, u = s.cp / 100, ax = a => P(`M${a} 62V272H${a + 246}`, 'none', 3), tick = (a, b) => N(a - 8, y(b) + 6, b, 18, 'end', GREY), dot = (a, b, c) => C(n1(a), n1(b), 8, c, '#fff', 2.6), wd = '#a8672a', sc = '#475569';
  return R(0, 0, 640, 400, '#fff') + N(170, 30, '在水裡，慢慢放下去', 21, 'middle', INK) + N(496, 30, '換密度不同的液體', 21, 'middle', INK) + P('M320 14V336', 'none', 2, LINE) + ax(58) + ax(378) + N(58, 54, '浮力', 18, 'middle', INK) + N(378, 54, '浮力', 18, 'middle', INK) + tick(58, 60) + tick(58, 100) + tick(378, 60) + tick(378, 108) + P(`M58 ${y(100)}H294M176 272V${y(100)}`, 'none', 1.4, '#a9b4c6', 'stroke-dasharray="5 5"')
    + P(`M58 272L${x(1)} ${y(100)}H294`, 'none', 4.6, sc) + P(`M58 272L${n1(x(.6))} ${y(60)}`, 'none', 4.6, wd) + L(x(1.5), y(100) - 14, '石塊', 20, sc) + L(n1(x(.6)) + 16, y(60) + 22, '木塊浮住就停', 19, wd, 'start') + N(176, 296, '剛好整個在水裡', 18, 'middle', GREY) + N(294, 324, '放下多深 →', 18, 'end', GREY) + dot(x(u), y(st(u)), sc) + dot(x(Math.min(.6, u)), y(Math.min(60, u * 100)), wd)
    + P(`M378 ${y(60)}L614 ${n1(y(150))}`, 'none', 4.6, sc) + P(`M378 ${y(60)}L${n1(X(1.08))} ${n1(y(108))}H614`, 'none', 4.6, DN) + P(`M378 ${y(60)}H614`, 'none', 4.6, wd) + L(556, 78, '石塊', 20, sc, 'end') + L(612, n1(y(108)) + 26, '雞蛋', 20, DN, 'end') + L(612, y(60) + 26, '木塊', 20, wd, 'end') + P(`M${n1(X(1.08))} ${n1(y(108))}V272`, 'none', 1.8, DN, 'stroke-dasharray="5 5"') + N(n1(X(1.08)), 296, '1.08', 19, 'middle', DN) + N(378, 296, '0.6', 18, 'middle', GREY) + N(614, 296, '1.5', 18, 'middle', GREY) + N(614, 324, '液體的密度 →', 18, 'end', GREY) + dot(X(s.cx), y(s.cx * 100), sc) + dot(X(s.cx), y(Math.min(108, s.cx * 100)), DN) + dot(X(s.cx), y(60), wd)
    + bar(s.cx >= 1.08 ? '雞蛋浮起來了，浮力停在 108，不再變大' : '沉著的，液體越濃浮力越大；浮著的不會變', GOLD, 22); };

/* 重點頁的圖 */
const sumTab = () => R(0, 0, 640, 400, '#fff') + N(320, 34, '先看是浮的，還是沉的', 26, 'middle', INK) + [['浮著', '密度比液體小', '浮力＝重力', '一部分在液面下', UP, '#edf8f2', 18], ['懸浮', '密度一樣大', '浮力＝重力', '整個在液體裡', '#2563eb', '#eaf1ff', 44], ['沉底', '密度比液體大', '浮力 ＜ 重力', '底部幫忙撐住', DN, '#fff1ee', 66]].map(([t, a, b, d, c, f, y], i) => { const Y = 50 + i * 92; return R(14, Y, 612, 84, f, 12, c, 2.8) + R(28, Y + 8, 96, 68, '#fbfeff', 5, K, 2.2) + R(30, Y + 26, 92, 48, '#9fdcee', 3) + R(62, Y + y - 6, 28, 16, c, 3, K, 1.8) + N(176, Y + 52, t, 27, 'middle', c) + N(326, Y + 37, a, 20, 'middle', INK) + N(326, Y + 65, d, 19, 'middle', GREY) + N(524, Y + 52, b, 26, 'middle', c); }).join('') + R(14, 330, 612, 60, DARK, 12) + N(320, 369, '浮力 ＝ 液面下的體積 × 液體的密度', 28, 'middle', GOLD);

/* 開場：同一塊木塊，加鹽以後浮得比較高，浮力寫問號 */
const story = () => { const tank = (x, W, b, c) => R(x, 158, W, 130, '#f8fdff', 8, K, 3) + R(x + 3, 200, W - 6, 85, c, 5) + P(`M${x + 3} 200H${x + W - 3}`, 'none', 3, '#fff') + block('wood', x + W / 2, b, 72, 60) + ar(x + W / 2, b + 32, b + 4, UP, 6) + N(x + W / 2 + 14, b + 28, '？', 24, 'start', DN); return R(0, 0, 640, 400, '#f4ead8') + desk(82, 288, '#4f86b8', 1.12) + R(0, 292, 640, 108, '#c79a66') + R(0, 286, 640, 9, '#a87b48') + arms(82, 288, '#4f86b8', 1.12) + tank(166, 180, 236, '#9fdcee') + tank(420, 180, 230, '#74c3b8') + P('M358 226H404M392 214L406 226L392 238', 'none', 5, SUP) + N(382, 202, '加鹽', 21, 'middle', SUP) + '<g transform="rotate(38 470 92)">' + R(440, 62, 64, 40, '#fff', 6, K, 2.4) + N(472, 90, '鹽', 22, 'middle', INK) + '</g>' + [[508, 128], [516, 142], [502, 146], [520, 160], [507, 168], [514, 184]].map(([x, y]) => C(x, y, 3, '#fff', '#8a97ab', 1.4)).join('') + R(20, 14, 320, 74, '#fff', 22, K) + P('M62 74L74 112L110 84', '#fff') + R(60, 68, 54, 16, '#fff') + N(180, 45, '同一塊木塊，', 23, 'middle', INK) + N(180, 74, '加鹽以後浮得比較高！', 23, 'middle', INK) + pill(256, 324, 150, '水 1.0', '#fff', INK, 21) + pill(510, 324, 170, '濃鹽水 1.2', '#fff', INK, 21) + R(14, 352, 612, 40, DARK, 10) + N(320, 380, '浮得比較高，浮力有變大嗎？', 24, 'middle', GOLD); };

const note = s => { if (s.page === 'A') { if (rest(s)) { if (s.obj === 'wood' && s.d === 1.2) w.wood = 1; if (s.obj === 'egg' && s.d >= 1.08) w.egg = 1; } if (hang(s)) w.hang = 1; if (deep(s)) w.deep = 1; } else if (s.page === 'B') { if (good(s)) w.cup = 1; } else if (s.sub === 'mass') w.mass = 1; };
const hang = s => { const m = lab(s); return s.obj === 'stone' && m.T > 0 && m.V > 20; }, deep = s => s.obj === 'stone' && s.press && !s.free && s.pos >= 75, good = s => { const m = cup(s); return !s.gap && m.full && m.B > 0 && !m.up; };
const step = (s, dt) => { w.time += dt; if (s.page === 'A') { if (s.pos !== w.pos) { s.free = false; w.y = yOf(s.pos); } else if (s.free) { w.y += (goal(s) - w.y) * Math.min(1, dt * 5); if (Math.abs(w.y - goal(s)) < .3) w.y = goal(s); s.pos = Math.max(0, Math.min(100, Math.round((w.y - AIR) / (BOT - AIR) * 100))); } w.pos = s.pos; }
  if (s.page === 'B') { const m0 = w.miss; if (w.drop) { s.bp = Math.min(100, s.bp + dt * 34); if (s.bp >= 100) w.drop = 0; } cup(s); w.flow = w.miss > m0 + .01 ? .25 : Math.max(0, w.flow - dt); } note(s); };
const live = (s, p) => p === 3 ? s.view === 'graph' ? graph({ cp: 160, cx: 1.2 }) : sumTab() : s.page === 'A' ? tankA(s) : s.page === 'B' ? cupB(s) : s.sub === 'graph' ? graph(s) : three(s);

HOOKS.bfloat = { t: '木塊在鹽水裡浮得比較高，浮力變大了嗎？', q: '你把一塊木塊放進水盆，它浮在水面上。你倒了好多鹽，攪一攪，木塊竟然浮得更高了！同一塊木塊，現在受到的浮力，和剛才比起來怎麼樣？', o: ['變大了', '一樣大', '變小了', '要看木塊的形狀才知道'], a: 1,
  s: { page: 'A', obj: 'wood', d: 1, pos: 36, free: true, vec: true, vsub: false, press: false, trap: false, bo: 'stone', bd: 1, bp: 0, gap: false, sub: 'vol', cd: 1, cp: 100, cx: 1, view: 'table' }, end: {},
  lab: { t: '浮力實驗', intro: '木塊正浮在水上。看右邊的浮力和重力，一樣大嗎？接著把水換成濃鹽水，看浮力有沒有變。', slow: '現在用慢動作看看。東西停下來的時候，向上和向下的力剛好一樣大。', move: '動畫', slowmo: true, live: true, on: [], cs: [], tog: [],
    start: s => Object.assign(w, { time: 0, last: 0, y: goal(s), pos: s.pos, miss: 0, drop: 0, flow: 0, wood: 0, egg: 0, hang: 0, deep: 0, cup: 0, mass: 0 }),
    groups: s => [['page', '選一個實驗', [['A', 'A 浮力實驗台'], ['B', 'B 溢水杯'], ['C', 'C 比一比']]], ...(s.page === 'A' ? [['obj', '放什麼（都是 100 cm³）', Object.entries(OB).map(([k, v]) => [k, v[0]])], ['d', '用什麼液體', LQ], ['d', '自己選液體的密度', { c: ['d', '液體的密度', .6, 1.5, .02, v => f2(v)] }], [null, '看更多', [['vec', '力的箭頭'], ['vsub', '液面下的體積'], ['press', '水壓'], ['trap', '常見的錯']]]]
      : s.page === 'B' ? [['bo', '放什麼', [['stone', '石塊'], ['wood', '木塊'], ['egg', '雞蛋']]], ['bd', '用什麼液體', LQ], [null, '看更多', [['gap', '少裝 30 mL']]]]
      : [['sub', '比什麼', [['vol', '一樣大'], ['mass', '一樣重'], ['graph', '看兩張圖']]], ...(s.sub === 'graph' ? [] : [['cd', '用什麼液體', LQ]])])],
    set: (s, k) => { s.d = +(+s.d).toFixed(2); if (k === 'obj' && !s.free) w.y = yOf(s.pos); if (k === 'bo' || k === 'bd' || k === null) if (s.page === 'B') fill(s); note(s); },
    tool: s => s.page === 'A' ? [{ c: ['pos', '放下多深', 0, 100, 1, v => v ? `${v}%` : '空中'] }, { x: '放手', main: true, f: () => { s.free = true; w.pos = s.pos; } }, { x: '拉回空中', f: () => { s.pos = 0; } }, { x: '放到深處', f: () => { s.pos = 88; } }]
      : s.page === 'B' ? [{ c: ['bp', '放下多少', 0, 100, 1, v => v ? `${Math.round(v)}%` : '空中'] }, { x: '慢慢放下', main: true, f: () => { if (s.bp >= 100 || cup(s).up) fill(s); w.drop = 1; } }, { x: '提回空中', f: () => { w.drop = 0; s.bp = 0; } }, { x: '重新裝滿', f: () => fill(s) }]
      : s.sub === 'graph' ? [{ c: ['cp', '左圖：放下多深', 0, 200, 5, v => v < 100 ? '還沒整個進水' : v > 100 ? '更深' : '剛好整個進水'] }, { c: ['cx', '右圖：液體的密度', .6, 1.5, .02, v => f2(v)] }] : [],
    say: s => { if (s.page === 'B') { const m = cup(s); return s.gap ? '水沒有裝滿，前面 30 毫升只是把杯子補滿，沒有流出來。所以量到的水會太少。' : m.up ? '東西提起來，水面就下降了。流出去的水不會自己回來。' : m.B < .1 ? `${m.n}在空氣中是 ${m.W} 公克重。慢慢放下去，看秤少了多少。` : m.full && m.T < .05 ? `${m.n}浮住了。流出的水重，剛好等於${m.n}的重量。` : '秤少了多少，流出的水就有多重。這就是浮力。'; }
      if (s.page === 'C') return s.sub === 'graph' ? '左圖看石塊：整個進水以後，放得再深，浮力也不變。右圖看雞蛋：浮起來以後，浮力就不再變大。' : s.sub === 'vol' ? '三個一樣大。誰在液面下的體積比較多，誰的浮力就比較大。' : '三個一樣重。浮著和懸浮的，浮力等於重力。沉下去的，浮力比重力小。';
      const m = lab(s), q = liqN(s.d); return m.F ? `用手把${m.n}往下壓，液面下的體積變多，浮力就比重力大。一放手，它就會往上浮。` : m.low && m.W > m.B ? `${m.n}沉在底部。浮力比重力小，不夠的部分由底部撐住。` : m.T ? m.B < .1 ? `${m.n}在空氣中，秤的讀數就是它的重量。` : m.h >= H ? '已經整個在液體裡。再放深一點，浮力也不會變。' : '放進去越多，浮力越大，秤的讀數越小。' : s.obj === 'wood' && s.d === 1.2 ? '木塊浮得比較高，液面下只剩 50 立方公分。可是浮力還是 60 公克重，沒有變。' : rest(s) ? `${m.n}靜止浮在${q}上，浮力等於重力，都是 ${m.W} 公克重。` : `看${m.n}最後停在哪裡。`; },
    todo: [['把木塊放進濃鹽水 1.2，看浮力', () => w.wood, s => s.page === 'A', '木塊靜止浮著，浮力就等於重力。木塊沒有變重，所以浮力一樣大。', s => s.page === 'A' && rest(s) && s.obj === 'wood' && s.d === 1.2],
      ['讓雞蛋浮起來', () => w.egg, s => s.page === 'A', '雞蛋的密度是 1.08。液體的密度比它大，或是一樣大，雞蛋才不會沉。', s => s.page === 'A' && rest(s) && s.obj === 'egg' && s.d >= 1.08],
      ['用秤吊著石塊放進水裡，不要碰到底', () => w.hang, s => s.page === 'A', '上面的秤少了多少，下面的電子秤就多了多少，兩個都等於浮力。', s => s.page === 'A' && hang(s)],
      ['打開「水壓」，把石塊放到深處', () => w.deep, s => s.page === 'A', '越深，上面和下面的水壓都變大。可是兩個的差不變，所以浮力不變。', s => s.page === 'A' && deep(s)],
      ['用裝滿的溢水杯，把東西整個放下去', () => w.cup, s => s.page === 'B', '秤少了多少，流出的水就有多重。這兩個都等於浮力。', s => s.page === 'B' && good(s)],
      ['比一比三個一樣重的東西', () => w.mass, s => s.page === 'C', '一樣重的時候，浮著和懸浮的浮力一樣大，沉下去的最小。', s => s.page === 'C' && s.sub === 'mass']] },
  sum: { t: '重點與會考題', pic: 3, view: [['table', '浮或沉的判斷'], ['graph', '兩張浮力圖']], say: '木塊浮得比較高，浮力卻一樣大。因為木塊靜止浮著的時候，浮力永遠等於它的重力。',
    p: [['浮力看兩件事', '液面下的體積，乘以液體的密度，就是浮力。東西自己有多重，不在算式裡。'], ['先看是浮的，還是沉的', '靜止浮著或懸浮，浮力等於重力。沉在底部，浮力比重力小。'], ['整個進水以後，再深也一樣', '越深，上面和下面的水壓都變大，可是兩個的差不變。所以浮力不變。'], ['比浮力的大小', '一樣大的東西，比誰在液面下的體積多。一樣重的東西，浮的和懸浮的一樣大，沉的最小。'], ['兩個秤，一個少，一個多', '吊著放進水裡，上面的秤少多少，下面的秤就多多少，都等於浮力。如果放手沉到底，下面的秤就多了整個東西的重量。']],
    quiz: [{ q: '同一塊木塊，放在甲液體裡，有 60% 在液面下。放在乙液體裡，有 50% 在液面下。兩次都靜止浮著，哪一個正確？', o: ['甲的浮力比較大，甲的密度也比較大', '兩次浮力一樣大，乙的密度比較大', '乙的浮力比較大，乙的密度也比較大', '兩次浮力一樣大，甲的密度比較大'], a: 1, yes: '答對了！兩次都浮著，浮力都等於木塊的重力。乙只要比較少的體積就夠了，所以乙的密度比較大。', no: '先問自己，木塊兩次都靜止浮著嗎？那浮力要等於什麼？' },
      { q: '一個石塊在空氣中重 250 公克重。用彈簧秤吊著，整個放進水裡，沒有碰到底，讀數變成 150 公克重。石塊的體積是多少？放在水槽下面的電子秤，會增加多少？', o: ['100 cm³，增加 100 公克重', '150 cm³，增加 150 公克重', '100 cm³，增加 250 公克重', '250 cm³，增加 100 公克重'], a: 0, yes: '答對了！少了 100 公克重，就是浮力。水的密度是 1，所以體積是 100 立方公分。沒有碰到底，下面的秤也多 100。', no: '彈簧秤少了多少？那就是浮力。下面的電子秤，會多出一樣的重量。' },
      { q: '木塊、膠球和鐵塊，質量都是 60 公克。放進水裡，木塊浮在水面，膠球懸浮在水中，鐵塊沉到底。浮力的大小怎麼排？', o: ['木塊＞膠球＞鐵塊', '木塊＝膠球＞鐵塊', '鐵塊＞膠球＞木塊', '三個一樣大'], a: 1, yes: '答對了！木塊和膠球的浮力都等於重力，都是 60 公克重。鐵塊沉下去，浮力比 60 小。', no: '先看誰浮、誰沉。浮著和懸浮的，浮力都等於自己的重力。' },
      { q: '一顆實心鐵球已經整個在水裡，從 5 公分深，慢慢放到 20 公分深，還沒有碰到底。哪一個正確？', o: ['上下的水壓都變大，差也變大，所以浮力變大', '上下的水壓都變大，差不變，所以浮力不變', '只有下面的水壓變大，所以浮力變大', '上下的水壓和浮力都不變'], a: 1, yes: '答對了！越深水壓越大，但是上面和下面增加的一樣多，差不變，浮力就不變。', no: '越深水壓越大，這個上面和下面都一樣。那兩個的差呢？' }] },
  why: '木塊浮得比較高，浮力真的變大了嗎？去實驗裡看看兩個力。',
  key: '一樣大。木塊靜止浮著的時候，向上的浮力剛好等於向下的重力。加了鹽，木塊沒有變重，所以浮力也沒有變。鹽水的密度比較大，只要比較少的體積在液面下，就能撐住木塊，所以它浮得比較高。',
  draw: (s, p) => { if (!p) return svg(story(), '兩個水盆，同一塊木塊在濃鹽水裡浮得比較高，浮力是問號', 640, 400); if (w.y == null || s.still) Object.assign(w, { time: 1, y: s.free ? goal(s) : yOf(s.pos), pos: s.pos, miss: 0, flow: 0, drop: 0 }); return svg(`<g class="live" data-p="${p}">${live(s, p)}</g>`, p === 3 ? s.view === 'graph' ? '浮力和放下深度、浮力和液體密度的圖' : '浮著、懸浮、沉底的判斷表' : s.page === 'A' ? '水槽裡的浮力和重力，下面有電子秤' : s.page === 'B' ? '溢水杯，比較秤少掉的重量和流出的水重' : '比較三個東西的浮力', 640, 400); },
  tick: (pic, s, t) => { const dt = t - w.last, g = pic.querySelector('.live'); w.last = t; if (dt > 0) step(s, dt); g.innerHTML = live(s, +g.dataset.p); } };

TIPS.bfloat = [
  ['page:A', '看右邊兩條長條。綠色向上，紅色向下，比比看誰比較長。'],
  ['page:B', '看兩個秤。左邊吊著東西，右邊秤流出來的水。'],
  ['page:C', '看綠色的柱子，越高就是浮力越大。'],
  ['obj:foam', '保麗龍很輕。看它有多少在液面下。'],
  ['obj:wood', '看木塊在液面下的部分，再看浮力是多少。'],
  ['obj:egg', '雞蛋的密度是 1.08，比水大一點點。看它會浮還是會沉。'],
  ['obj:stone', '石塊重 250 公克重。看浮力夠不夠撐住它。'],
  ['d:0.8', '酒精的密度比水小。看看東西是不是沉得比較多。'],
  ['d:1', '水的密度是 1。液面下的體積是多少，浮力就是多少。'],
  ['d:1.2', '濃鹽水的密度比較大。先看它浮得多高，再看浮力的數字。'],
  ['vec', '看綠色和紅色的箭頭。靜止浮著的時候，兩個一樣長。'],
  ['vsub', '看塗上顏色的部分。只有在液面下的體積，才能拿來算浮力。'],
  ['press', '看上面和下面的藍色箭頭。下面比較深，所以箭頭比較長。'],
  ['trap', '看打叉的那一行。這是考試最常見的錯。'],
  ['放手', '手放開了。看它最後停在哪裡。'],
  ['拉回空中', '看上面的秤。這是東西在空氣中的重量。'],
  ['放到深處', '看浮力的數字。整個進水以後，再深有沒有變大？'],
  ['bo:stone', '石塊會整個進到水裡。看秤少了多少。'],
  ['bo:wood', '木塊放到一半就會浮住，不會再往下。看秤變成多少。'],
  ['bo:egg', '看雞蛋整個進水以後，秤還剩下多少。'],
  ['bd:0.8', '杯子裡換成酒精了。流出一樣多的體積，會比較輕。'],
  ['bd:1', '杯子裡是水。流出幾毫升，就是幾公克重。'],
  ['bd:1.2', '杯子裡換成濃鹽水。流出一樣多的體積，會比較重。'],
  ['gap', '看杯子的水面，比出水口低。先想想看，流出的水會太多還是太少。'],
  ['慢慢放下', '一邊看左邊的秤變少，一邊看右邊的水變多。'],
  ['提回空中', '看杯子的水面變低了。流出去的水，還留在右邊的杯子裡。'],
  ['重新裝滿', '水又裝滿了，可以重新量一次。'],
  ['sub:vol', '三個一樣大。看誰在液面下的部分比較多。'],
  ['sub:mass', '三個一樣重。先看誰浮誰沉，再看綠色的柱子。'],
  ['sub:graph', '拉動下面的拉桿，看圓點走到哪裡，線就變成水平。'],
  ['cd:0.8', '換成酒精。看哪一個從浮的變成沉的。'],
  ['cd:1', '換成水。看哪一個浮、哪一個沉。'],
  ['cd:1.2', '換成濃鹽水。看誰的浮力變大，誰的浮力沒有變。'],
  ['view:table', '先看左邊的圖，是浮、懸浮還是沉，再看右邊的浮力。'],
  ['view:graph', '看線從斜的變成水平的地方。那裡就是考試的重點。'],
];
if (typeof PICS !== 'undefined') { const cap = (x, y, W, t, c = DARK, z = 20) => R(x - W / 2, y - 15, W, 30, c, 7) + N(x, y + 7, t, z), half = (a, b) => R(0, 0, 199, 200, a) + R(201, 0, 199, 200, b) + R(199, 0, 2, 200, '#fff'), tk = (x, W, c, y = 52, h = 98) => R(x, 24, W, y + h - 24, '#fbfeff', 6, K, 2.6) + R(x + 3, y, W - 6, h - 3, c, 3);
  PICS.bfloat = [
    [R(0, 0, 400, 200, '#f6f8fc') + tk(20, 150, '#9fdcee', 66, 84) + block('wood', 95, 104, 64, 60, 0) + R(63, 66, 64, 38, '#0f9d8f', 2).replace('/>', ' opacity=".6"/>') + ar(95, 138, 108, UP, 6) + N(290, 60, '液面下的體積', 22, 'middle', '#0f766e') + N(290, 92, '×', 24, 'middle', INK) + N(290, 124, '液體的密度', 22, 'middle', '#2b59c3') + cap(200, 180, 340, '乘起來，就是浮力', UP, 21), '浮力等於液面下的體積乘以液體的密度'],
    [half('#edf8f2', '#fff1ee') + tk(24, 152, '#9fdcee') + block('wood', 100, 88, 58, 52, 0) + ar(88, 62, 40, UP, 6) + ar(112, 62, 84, DN, 6) + tk(224, 152, '#9fdcee') + block('stone', 300, 148, 58, 50, 0) + ar(288, 122, 100, UP, 6) + ar(312, 112, 146, DN, 6) + cap(100, 178, 170, '浮力＝重力', UP) + cap(300, 178, 170, '浮力＜重力', DN), '浮著的浮力等於重力，沉底的浮力比重力小'],
    [R(0, 0, 400, 200, '#f6f8fc') + tk(30, 340, '#9fdcee', 28, 124) + [[120, 78, 6], [280, 112, 18]].map(([x, y, a]) => R(x - 26, y - 34, 52, 34, '#94a3b8', 6, K, 2.4) + ar(x, y - 38 - a, y - 36, '#0369a1', 4) + ar(x, y + 4 + a + 12, y + 2, '#0369a1', 4)).join('') + cap(200, 178, 340, '上下的差不變，浮力不變', '#0369a1', 21), '石塊在淺處和深處，上下水壓的差一樣'],
    [R(0, 0, 400, 200, '#f6f8fc') + tk(20, 360, '#9fdcee', 48, 100) + R(66, 24, 56, 40, '#d6a46f', 4, K, 2.4) + C(200, 100, 19, '#c4b5fd', K, 2.4) + R(302, 122, 24, 22, '#94a3b8', 5, K, 2.4) + N(94, 90, '浮', 20, 'middle', UP) + N(238, 107, '懸浮', 20, 'start', UP) + N(338, 140, '沉', 20, 'start', DN) + cap(200, 178, 370, '一樣重：浮＝懸浮，沉的最小', UP, 21), '一樣重的三個東西，浮的和懸浮的浮力一樣大，沉的最小'],
    [half('#eef2ff', '#fff6e6') + [100, 300].map((x, i) => tk(x - 58, 116, '#9fdcee', 62, 72) + (i ? block('stone', x, 131, 48, 40, 0) : P(`M${x} 30V74`, 'none', 2.6, PULL) + block('stone', x, 114, 48, 40, 0)) + R(x - 66, 136, 132, 10, '#3b4766', 3)).join('') + cap(100, 24, 130, '秤少了浮力', PULL) + cap(100, 176, 180, '下面多了浮力', PULL) + cap(300, 176, 180, '多了整個石塊', SUP), '吊著時下面的秤多了浮力，沉到底時多了整個石塊的重量'],
  ]; }
}
