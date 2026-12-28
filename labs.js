/* 互動實驗。每個實驗是 LABS.id = { t 標題, d 說明, s 起始狀態, c 控制項, todo 任務, draw(s, 秒) 畫圖, say(s) 說明, anim 會不會動 }
   控制項：[代號, 名稱, 最小, 最大, 間隔, 單位] 是拉桿；[代號, 名稱, [[值, 文字]…]] 是選項。
   s.q = 1 代表出題用的圖，不能把答案寫在圖上。 */
const M = n => String(n).replace('-', '−');
const LABS = {};
{
const T = (x, y, t, s = 18, a = 'middle', c = 'ink') => `<text x="${x}" y="${y}" font-size="${s}" text-anchor="${a}" style="fill:var(--${c})">${t}</text>`;
const ln = (x1, y1, x2, y2, c = 'ink', w = 2.5, x = '') => `<line x1="${x1}" y1="${y1}" x2="${x2}" y2="${y2}" style="stroke:var(--${c})" stroke-width="${w}" ${x}/>`;
const re = (x, y, w, h, f, r = 0, st = 'none', sw = 2) => `<rect x="${x}" y="${y}" width="${Math.max(0, w)}" height="${Math.max(0, h)}" rx="${r}" style="fill:${f};stroke:${st}" stroke-width="${sw}"/>`;
const ci = (x, y, r, f, st = 'none', sw = 2) => `<circle cx="${x}" cy="${y}" r="${Math.max(0, r)}" style="fill:${f};stroke:${st}" stroke-width="${sw}"/>`;
const pa = (d, st = 'var(--ink)', w = 2.5, f = 'none', x = '') => `<path d="${d}" style="fill:${f};stroke:${st}" stroke-width="${w}" stroke-linejoin="round" stroke-linecap="round" ${x}/>`;
const v = c => `var(--${c})`, mix = (c, p) => `color-mix(in srgb,var(--${c}) ${p}%,var(--board))`, WA = mix('b', 32), INK = v('ink');
const DASH = 'stroke-dasharray="7 6"';
/* 箭頭：從 (x1,y1) 到 (x2,y2)，at 是箭頭放在線上的位置 */
const ar = (x1, y1, x2, y2, c = 'a', w = 3.5, at = 1, x = '') => { const a = Math.atan2(y2 - y1, x2 - x1), X = x1 + (x2 - x1) * at, Y = y1 + (y2 - y1) * at, p = d => `${X + 11 * Math.cos(a + d)} ${Y + 11 * Math.sin(a + d)}`; return ln(x1, y1, x2, y2, c, w, x) + `<path d="M${X} ${Y}L${p(2.65)}L${p(-2.65)}Z" style="fill:var(--${c})"/>`; };
const svg = (b, h = 300, w = 480) => `<svg viewBox="0 0 ${w} ${h}" role="img">${b}</svg>`;
const r1 = n => Math.round(n * 10) / 10, r2 = n => Math.round(n * 100) / 100;
const rnd = i => { const x = Math.sin(i * 127.1 + 11.7) * 43758.5453; return x - Math.floor(x); };
const flame = (x, y, k = 1) => `<g transform="translate(${x},${y}) scale(${k})"><path d="M0 0C-15 -9 -9 -25 0 -42C9 -25 15 -9 0 0Z" style="fill:#e8873a"/><path d="M0 -2C-7 -8 -4 -16 0 -24C4 -16 7 -8 0 -2Z" style="fill:#f7d774"/></g>`;
/* 畫座標軸 */
const axes = (x, y, w, h, xl, yl) => ar(x, y, x + w, y, 'ink', 2.5) + ar(x, y, x, y - h, 'ink', 2.5) + T(x + w, y + 24, xl, 16, 'end') + T(x - 4, y - h - 10, yl, 16, 'start');

/* ===== 第 1 章 ===== */
LABS.ruler = { t: '兩把尺量同一枝筆', d: '拉動筆尖，再換一把刻度更細的尺，看測量結果多了哪一位。', s: { len: 73, u: 'cm' },
  c: [['u', '尺的最小刻度', [['cm', '1 公分'], ['mm', '1 毫米']]], ['len', '筆的長度', 20, 115, .5, '']],
  todo: [['用最小刻度 1 公分的尺量一次', s => s.u === 'cm'], ['換成 1 毫米的尺，讓筆尖停在兩條刻度中間', s => s.u === 'mm' && s.len % 1 === .5], ['讓筆尖剛好對齊 1 公分尺的刻度，看估計值寫多少', s => s.u === 'cm' && s.len % 10 === 0]],
  draw: s => { const X = m => 30 + m * 3.6, e = X(s.len); let g = '';
    for (let i = 0; i <= 115; i++) { const cm = i % 10 === 0; if (cm || s.u === 'mm') g += ln(X(i), 160, X(i), 160 + (cm ? 34 : i % 5 === 0 ? 24 : 15), 'ink', cm ? 2.5 : 1.3); if (cm) g += T(X(i), 216, i / 10, 18); }
    return svg(re(16, 160, 448, 74, mix('c', 30), 6, INK) + g + pa(`M30 100H${e - 26}L${e} 118L${e - 26} 136H30Z`, INK, 2.5, mix('a', 55)) + pa(`M${e - 9} 112L${e} 118L${e - 9} 124Z`, INK, 1, INK) + ln(e, 118, e, 166, 'a', 2, DASH) + T(456, 258, '單位：公分', 16, 'end', 'dim') + (s.q ? '' : T(240, 62, s.u === 'cm' ? `${(s.len / 10).toFixed(1)} 公分` : `${s.len.toFixed(1)} 毫米`, 32)), 270); },
  say: s => { const cm = s.u === 'cm', a = cm ? Math.floor(s.len / 10) : Math.floor(s.len), b = cm ? r1(s.len / 10 - a) : s.len - a; return `準確數值 ${a}，估計數值 ${b.toFixed(1)}。${b < .05 ? '剛好對齊刻度，估計的那一位也要寫 0，才知道這把尺有多細。' : cm ? '1 公分以下沒有刻度，只能估一位。' : `同一枝筆，現在準確到毫米。寫成公分是 ${(s.len / 10).toFixed(2)} 公分。`}`; } };

LABS.cyl = { t: '把東西丟進量筒', d: '排水法量的是「被擠上來的水」。換不同的東西，看看什麼時候會失準。', s: { w: 40, v: 15, k: '石' },
  c: [['k', '丟進去的東西', [['石', '石頭'], ['球', '桌球'], ['糖', '砂糖']]], ['v', '它的體積', 0, 30, 1, 'cm³'], ['w', '原來的水', 30, 60, 5, 'mL']],
  todo: [['丟石頭，讓水面剛好上升 20 mL', s => s.k === '石' && s.v === 20], ['改丟桌球，看讀數對不對', s => s.k === '球' && s.v > 5], ['改丟砂糖，看讀數對不對', s => s.k === '糖' && s.v > 5]],
  draw: s => { const Y = m => 270 - m * 2.4, up = s.k === '石' ? s.v : s.k === '球' ? s.v * .08 : s.v * .6, top = s.w + up; let g = '';
    const cyl = (x, l, t) => { let q = re(x, Y(l), 90, 270 - Y(l), WA); for (let i = 10; i <= 100; i += 5) { const b = i % 10 === 0; q += ln(x, Y(i), x + (b ? 26 : 14), Y(i), 'ink', b ? 2 : 1.2); if (i % 20 === 0) q += T(x - 8, Y(i) + 6, i, 15, 'end'); } return q + pa(`M${x} 20V270H${x + 90}V20`) + T(x + 45, 294, t, 17); };
    g += cyl(80, s.w, '放入前') + cyl(300, top, '放入後') + ln(80, Y(s.w), 400, Y(s.w), 'b', 1.8, DASH) + ar(200, 150, 270, 150, 'ink', 3);
    const rr = Math.cbrt(s.v) * 7.2; if (s.v) g += s.k === '石' ? pa(`M${345 - rr} 268l${rr * .3} ${-rr * 1.1}l${rr * .8} ${-rr * .3}l${rr * .8} ${rr * .7}l${rr * .1} ${rr * .7}Z`, INK, 2.5, v('dim')) : s.k === '球' ? ci(345, Y(top) - rr * .72, rr, v('board'), INK) : Array.from({ length: 26 }, (_, i) => ci(308 + rnd(i) * 74, 264 - rnd(i + 50) * (top * 2.4 - 14), 2, v('dim'))).join('');
    return svg(g + (s.q ? '' : T(408, Y(top) + 6, r1(top), 20, 'start', 'a')), 304); },
  say: s => s.k === '石' ? `水面從 ${s.w} 升到 ${s.w + s.v}，差 ${s.v} mL，就是石頭的體積 ${s.v} cm³。` : s.k === '球' ? '桌球浮著，只有一小部分在水裡，擠上來的水太少。要用細針把它壓到完全沒入，才量得準。' : '砂糖溶進水裡，水面上升的量不等於糖的體積。會溶於水的東西不能用排水法。' };

const dcol = d => d < 1 ? mix('c', 65) : d < 1.005 ? mix('b', 65) : mix('a', 60);
LABS.dens = { t: '調質量和體積，看密度', d: '左邊是水槽，右邊是質量與體積關係圖。點往上往下跑，看它什麼時候會浮。', s: { m: 40, v: 80 },
  c: [['m', '質量', 10, 100, 5, 'g'], ['v', '體積', 10, 100, 5, 'cm³']],
  todo: [['讓它浮起來', s => s.m < s.v], ['體積不變，加質量，讓它沉下去', s => s.m > s.v], ['讓它的點剛好落在水的線上', s => s.m === s.v]],
  draw: s => { const d = s.m / s.v, a = Math.cbrt(s.v) * 17, sub = Math.min(1, d), y = d < 1 ? 130 - a * (1 - sub) : d === 1 ? 170 : 262 - a, G = n => 268 + n * 1.85, H = n => 250 - n * 2;
    const k = Math.min(100 / s.v, 100 / s.m, 9);
    return svg(re(14, 130, 200, 132, WA) + pa('M14 80V262H214V80') + re(114 - a / 2, y, a, a, dcol(d), 4, INK) + T(114, y + a / 2 + 7, `${s.m} g`, 17) + T(114, 288, '水的密度 1 g/cm³', 15, 'middle', 'dim')
      + axes(268, 250, 200, 215, '體積 (cm³)', '質量 (g)') + ln(268, 250, G(100), H(100), 'b', 3) + T(G(88), H(98), '水', 17, 'middle', 'b') + ln(268, 250, G(s.v * k), H(s.m * k), 'a', 2.5, DASH) + ci(G(s.v), H(s.m), 8, v('a'), INK) + (s.q ? '' : ln(G(s.v), 250, G(s.v), H(s.m), 'dim', 1.5, DASH) + ln(268, H(s.m), G(s.v), H(s.m), 'dim', 1.5, DASH))); },
  say: s => { const d = s.m / s.v; return `密度 = ${s.m} ÷ ${s.v} = ${r2(d)} g/cm³。${d < 1 ? '比水小，會浮。點在水的線下面。' : d > 1 ? '比水大，會沉。點在水的線上面。' : '和水一樣，停在水中。'}從原點連到這一點的線越陡，密度越大。`; } };

/* ===== 第 2 章 ===== */
LABS.state = { t: '推推看：固體、液體、氣體', d: '把活塞往下壓，看粒子之間還有沒有空間可以縮。', s: { k: '氣', p: 0 }, anim: 1,
  c: [['k', '裝了什麼', [['固', '固體'], ['液', '液體'], ['氣', '氣體']]], ['p', '往下推的力', 0, 100, 5, '']],
  todo: [['用力推氣體，把體積壓到剩一半左右', s => s.k === '氣' && s.p >= 80], ['用同樣的力推液體', s => s.k === '液' && s.p >= 80], ['用同樣的力推固體', s => s.k === '固' && s.p >= 80]],
  draw: (s, t) => { const gas = s.k === '氣', top = gas ? 60 + s.p * 1.05 : 160, L = 130, W = 220, B = 270; let g = re(L, top, W, B - top, gas ? mix('c', 12) : s.k === '液' ? WA : mix('dim', 18));
    if (s.k === '固') for (let r = 0; r < 4; r++) for (let c = 0; c < 8; c++) g += ci(146 + c * 27 + Math.sin(t * 9 + r * 3 + c) * 1.6, 256 - r * 27 + Math.cos(t * 8 + c * 2 + r) * 1.6, 11, mix('a', 60), INK, 1.5);
    else if (s.k === '液') for (let i = 0; i < 32; i++) { const r = Math.floor(i / 8), c = i % 8; g += ci(146 + c * 27 + Math.sin(t * 1.4 + i * 1.7) * 7, 256 - r * 27 + Math.cos(t * 1.2 + i * 2.3) * 5, 11, mix('b', 65), INK, 1.5); }
    else for (let i = 0; i < 16; i++) { const f = (a, w) => { const q = (a % 2 + 2) % 2; return (q < 1 ? q : 2 - q) * w; }; g += ci(L + 12 + f(rnd(i) * 2 + t * (.25 + rnd(i + 9) * .35), W - 24), top + 12 + f(rnd(i + 40) * 2 + t * (.3 + rnd(i + 70) * .35), B - top - 24), 10, mix('c', 75), INK, 1.5); }
    return svg(g + pa(`M${L} 20V${B}H${L + W}V20`, INK, 4) + re(L + 3, top - 16, W - 6, 15, v('dim'), 3, INK) + re(L + W / 2 - 7, 14, 14, top - 30, v('dim')) + (s.p ? ar(415, 40, 415, 40 + s.p * .9, 'a', 4 + s.p / 25) : '') + (s.p ? T(415, 28, '推', 18, 'middle', 'a') : ''), 284); },
  say: s => ({ 固: '粒子排得又緊又整齊，只能在原地抖動。形狀固定，體積也固定。', 液: '粒子靠得很近，但是可以滑動。形狀跟著容器變，體積幾乎壓不動。', 氣: s.p >= 50 ? '粒子之間空位很多，一推就擠在一起。粒子本身沒有變小，是空隙變小了。' : '粒子離得很遠，到處亂跑，會充滿整個容器。形狀、體積都不固定。' })[s.k] };

LABS.sep = { t: '把沙子和食鹽分開', d: '混合物先加水攪拌，再過濾，最後加熱濾液。你決定濾材的孔有多大、加熱多久。', s: { p: 5, h: 0 },
  c: [['p', '濾材的孔洞大小', 1, 20, 1, ''], ['h', '加熱濾液', 0, 100, 5, '%']],
  todo: [['選一個能擋住沙子的孔洞', s => s.p < 10], ['故意選太大的孔洞，看沙子跑到哪裡', s => s.p >= 10], ['沙子擋住以後，把水完全蒸乾', s => s.p < 10 && s.h === 100]],
  draw: s => { const ok = s.p < 10, w = 1 - s.h / 100; let g = '', sand = (x, y, i) => ci(x, y, 5.5, mix('c', 85), INK, 1.2);
    g += pa('M40 50L120 140V175H136V140L216 50', INK, 3, mix('b', 12)) + pa('M62 62L128 140L194 62', v('dim'), 3, v('board'), `stroke-dasharray="${14 - s.p * .4} ${s.p * .55 + 1}"`);
    for (let i = 0; i < 14; i++) if (ok) g += sand(128 + (rnd(i) - .5) * 36, 122 - rnd(i + 20) * 26, i); else if (i < 6) g += sand(128 + (rnd(i) - .5) * 8, 150 + i * 14, i);
    g += re(76, 205, 104, 66, WA) + pa('M76 185V271H180V185'); for (let i = 0; i < 12; i++) g += ci(84 + rnd(i + 60) * 88, 214 + rnd(i + 90) * 50, 2.4, v('ink')); if (!ok) for (let i = 0; i < 9; i++) g += sand(86 + i * 11, 264 - (i % 2) * 6, i);
    g += T(128, 32, '過濾', 18) + T(128, 296, '濾液', 17) + ar(200, 240, 262, 240, 'ink', 3) + T(362, 32, '加熱濾液', 18);
    const lv = 218 - 40 * w; g += w ? `<clipPath id="dish"><path d="M278 170Q362 270 446 170Z"/></clipPath><rect x="270" y="${lv - 0}" width="190" height="80" clip-path="url(#dish)" style="fill:${WA}"/>` : '';
    g += pa('M278 170Q362 270 446 170'); const n = Math.round(s.h / 8); for (let i = 0; i < n; i++) { const x = 326 + rnd(i + 130) * 72; g += re(x, 205 - Math.abs(x - 362) * .28, 7, 7, v('board'), 0, INK, 1.5); } if (!ok) for (let i = 0; i < 6; i++) g += sand(338 + i * 9, 211 - Math.abs(i - 2.5) * 2, i);
    if (s.h) g += flame(362, 280, .9) + (w ? [320, 362, 404].map(x => pa(`M${x} 150q-9 -14 0 -28t0 -28`, v('dim'), 2.5)).join('') : ''); return svg(g, 304); },
  say: s => (s.p < 10 ? '沙子顆粒比孔洞大，留在濾紙上；食鹽溶成很小的粒子，跟著水穿過去。' : '孔洞太大，沙子也漏下去了，等於沒有分開。') + (s.h === 100 ? (s.p < 10 ? '\n水的沸點低，先蒸發掉，留下食鹽晶體。兩樣都分開了。' : '\n蒸乾以後，沙子和食鹽又混在一起。') : s.h ? '\n水正在蒸發，食鹽留在蒸發皿裡。' : '') };

LABS.sol = { t: '調一杯食鹽水', d: '加鹽、加水，看濃度怎麼變。加到某個程度，鹽就不肯再溶了。', s: { g: 10, w: 100 },
  c: [['g', '加入的食鹽', 0, 80, 1, 'g'], ['w', '水', 50, 200, 10, 'g']],
  todo: [['調出 10% 的食鹽水（四捨五入也可以）', s => s.g <= s.w * .36 && Math.round(s.g / (s.g + s.w) * 100) === 10], ['一直加鹽，加到杯底有沉澱', s => s.g > s.w * .36], ['留著沉澱，再繼續加鹽，看濃度還會不會變', s => s.g >= s.w * .36 + 10]],
  draw: s => { const d = Math.min(s.g, s.w * .36), un = s.g - d, H = 70 + s.w * .62, top = 262 - H; let g = re(120, top, 170, H, `color-mix(in srgb,var(--b) ${Math.round(16 + d / s.w * 120)}%,var(--board))`) + pa('M120 40V262H290V40', INK, 3.5);
    for (let i = 0; i < Math.round(d * 1.1); i++) g += ci(128 + rnd(i) * 154, top + 10 + rnd(i + 200) * (H - 22), 3, INK); const n = Math.round(un * .9); for (let i = 0; i < n; i++) { const r = Math.floor(i / 17); g += re(124 + (i % 17) * 9.6, 253 - r * 8, 8, 7, v('board'), 0, INK, 1.2); }
    const c = d / (d + s.w) * 100; return svg(g + (s.q ? '' : T(392, 70, '濃度', 18, 'middle', 'dim') + T(392, 112, r1(c) + '%', 34) + T(392, 160, un > 0 || d === s.w * .36 ? '飽和溶液' : '未飽和溶液', 18, 'middle', un > 0 ? 'a' : 'ok') + T(392, 206, `溶解 ${r1(d)} g`, 17) + T(392, 234, `沉澱 ${r1(un)} g`, 17)), 280); },
  say: s => { const m = r1(s.w * .36), d = Math.min(s.g, s.w * .36); return s.g > s.w * .36 ? `${s.w} g 的水（25℃）最多溶解 ${m} g 食鹽。多出來的沉在杯底，不算溶質，濃度停在 ${r1(d / (d + s.w) * 100)}%。` : `濃度 = ${s.g} ÷ (${s.g} + ${s.w}) = ${r1(s.g / (s.g + s.w) * 100)}%。分母是整杯溶液，鹽也要算進去。`; } };

LABS.air = { t: '改變瓶子裡的氧氣', d: '點燃的線香放進瓶子裡。拉動氧氣的比例，其餘都是氮氣。', s: { o: 21 }, anim: 1,
  c: [['o', '氧氣的比例', 0, 100, 1, '%']],
  todo: [['調成和一般空氣一樣（約 21%）', s => s.o === 21], ['讓線香熄滅', s => s.o < 14], ['讓線香燒得比平常旺很多', s => s.o >= 60]],
  draw: (s, t) => { const k = s.o < 14 ? 0 : .35 + (s.o - 14) / 86 * 1.5; let g = re(150, 70, 180, 200, mix('c', 6 + s.o * .1), 14); for (let i = 0; i < 60; i++) { const o = i < s.o * .6; g += ci(162 + rnd(i) * 156 + Math.sin(t + i) * 4, 92 + rnd(i + 80) * 164 + Math.cos(t * .8 + i * 2) * 4, 5, o ? mix('a', 80) : mix('b', 40)); }
    g += pa('M170 40V62Q150 68 150 92V256Q150 270 164 270H316Q330 270 330 256V92Q330 68 310 62V40', INK, 3.5) + ln(240, 10, 240, 190, 'dim', 5) + (k ? flame(240, 196 + 20 * k, k * (1 + Math.sin(t * 9) * .05)) : ci(240, 194, 4, v('dim')) + pa('M240 184q-8 -16 0 -30t0 -30', v('dim'), 2.5));
    return svg(g + ci(366, 110, 7, mix('a', 80)) + T(382, 116, `氧 ${s.o}%`, 17, 'start') + ci(366, 144, 7, mix('b', 40)) + T(382, 150, `氮 ${100 - s.o}%`, 17, 'start')); },
  say: s => s.o < 14 ? '氧氣太少，線香熄了。氮氣不會幫忙燃燒。' : s.o < 30 ? '和平常的空氣差不多，線香慢慢燒。' : '氧氣越多燒得越旺。氧氣自己不會燒起來，它是幫別人燃燒，這叫「助燃性」。' };

/* ===== 第 3 章 ===== */
LABS.wave = { t: '自己抖出一道波', d: '盯著紅色那一點。波一直往右走，它有沒有跟著走？', s: { k: '橫', A: 30, f: 1, v: 60 }, anim: 1,
  c: [['k', '哪一種波', [['橫', '橫波'], ['縱', '縱波']]], ['f', '頻率', .5, 2, .25, 'Hz'], ['A', '振幅', 10, 45, 5, 'cm'], ['v', '波速（換介質）', 40, 100, 10, 'cm/s']],
  todo: [['把頻率調到 2 Hz，看波長變長還是變短', s => s.f === 2], ['只加大振幅，看波長有沒有變', s => s.A >= 40], ['換成縱波，看紅點往哪個方向振動', s => s.k === '縱']],
  draw: (s, t) => { const L = s.v / s.f, px = 1.9, X = x => 24 + x * px, ph = x => 2 * Math.PI * (s.f * t - x / L), mx = 230; let g = '';
    if (s.k === '橫') { let d = ''; for (let x = 0; x <= mx; x += 2) d += `${x ? 'L' : 'M'}${X(x)} ${150 - Math.sin(ph(x)) * s.A * 1.6}`; g += ln(20, 150, 464, 150, 'line', 2, DASH) + pa(d, v('b'), 4); const px0 = 90; g += ln(X(px0), 150 - s.A * 1.6, X(px0), 150 + s.A * 1.6, 'a', 1.5, DASH) + ci(X(px0), 150 - Math.sin(ph(px0)) * s.A * 1.6, 9, v('a'), INK);
      if (!s.q) { const c = ((s.f * t - .25) % 1 + 1) % 1 * L; let a = c; while (a < 100) a += L; if (a + L > mx) a -= L; if (a >= 0 && a + L <= mx + 1) g += ln(X(a), 54, X(a + L), 54, 'ink', 2) + ln(X(a), 47, X(a), 61, 'ink', 2) + ln(X(a + L), 47, X(a + L), 61, 'ink', 2) + T(X(a + L / 2), 42, `波長 ${r1(L)} cm`, 17); } }
    else { for (let x = 0; x <= mx; x += 4) { const q = x === 88, xx = X(x) + Math.sin(ph(x)) * s.A * .28 * Math.min(1, L / 60) * px * .5; g += ln(xx, 100, xx, 200, q ? 'a' : 'b', q ? 5 : 2.4); } g += ar(X(88) - 4, 226, X(88) - 34, 226, 'a', 3) + ar(X(88) + 4, 226, X(88) + 34, 226, 'a', 3); if (!s.q) g += T(240, 42, `波長 ${r1(L)} cm（密部到密部）`, 17); }
    return svg(g + ar(330, 262, 440, 262, 'ink', 3) + T(318, 268, '波前進', 17, 'end'), 284); },
  say: s => `波速 ${s.v} = 頻率 ${s.f} × 波長 ${r1(s.v / s.f)}，週期 ${r2(1 / s.f)} 秒。\n` + (s.k === '橫' ? '紅點只有上下振動，和波前進的方向垂直，這是橫波。' : '紅線左右來回，和波前進的方向平行，這是縱波。空氣中的聲波就是縱波。') + '介質留在原地，往前傳的是能量。' };

const vs = s => s.m === '水' ? 1500 : r1(331 + .6 * s.T);
LABS.echo = { t: '對著遠方喊一聲', d: '聲音走過去，再走回來。距離、溫度和介質都會影響你等多久。', s: { m: '氣', d: 680, T: 15 }, anim: 1,
  c: [['m', '在哪裡', [['氣', '山谷（空氣）'], ['水', '船（海水聲納）']]], ['d', '到障礙物的距離', 10, 1500, 10, 'm'], ['T', '氣溫', 0, 40, 5, '℃']],
  todo: [['在山谷，讓回聲大約 2 秒後回來', s => s.m === '氣' && Math.abs(2 * s.d / vs(s) - 2) < .05], ['距離不變，把氣溫調到 40℃，看時間變長還是變短', s => s.m === '氣' && s.T === 40], ['換成海水，量出 1500 公尺深', s => s.m === '水' && s.d === 1500]],
  draw: (s, t) => { const w = s.m === '水', V = vs(s), tm = 2 * s.d / V, p = (t % 4) / 3, go = Math.min(1, p), f = go < .5 ? go * 2 : 2 - go * 2; let g = '';
    if (w) { const D = 80 + s.d / 1500 * 160, y = 78 + (D - 0) * f * .98; g = re(0, 70, 480, 230, WA) + pa(`M0 300V${80 + D}Q120 ${66 + D} 240 ${80 + D}T480 ${76 + D}V300Z`, INK, 2.5, mix('c', 60)) + pa('M170 50H310L290 76H190Z', INK, 2.5, mix('a', 60)) + re(215, 26, 46, 24, v('board'), 3, INK); for (const k of [10, 20, 30]) g += pa(`M${240 - k} ${y - (go < .5 ? 0 : -8)}q${k} ${go < .5 ? 14 : -14} ${k * 2} 0`, v('a'), 3); }
    else { const E = 130 + s.d / 1500 * 270, x = 80 + (E - 90) * f; g = re(0, 250, 480, 50, mix('ok', 40)) + pa(`M${E} 250L${E + 6} 90L${E + 60} 60L490 90V250Z`, INK, 2.5, mix('dim', 60)) + ci(46, 172, 17, mix('c', 50), INK) + pa('M46 190V226M46 226L32 250M46 226L60 250M46 200L70 180', INK, 4); for (const k of [10, 20, 30]) g += pa(`M${x + (go < .5 ? 0 : 0)} ${175 - k}q${go < .5 ? 14 : -14} ${k} 0 ${k * 2}`, v('a'), 3); }
    return svg(g + T(w ? 20 : 240, w ? 30 : 34, `聲速 ${V} m/s`, 18, w ? 'start' : 'middle') + (s.q ? '' : T(w ? 460 : 240, w ? 30 : 64, `${r2(tm * go).toFixed(2)} 秒`, 24, w ? 'end' : 'middle', 'a'))); },
  say: s => `聲音來回一共 ${2 * s.d} 公尺，${2 * s.d} ÷ ${vs(s)} ≒ ${r2(2 * s.d / vs(s))} 秒。\n${s.m === '水' ? '海水中的聲速比空氣快得多，和氣溫拉桿無關。' : `氣溫每升高 1℃，聲速每秒大約快 0.6 公尺。`}算距離時，記得除以 2。` };

const fq = s => Math.round(262 * 40 / s.L * Math.sqrt(s.T / 4) * 2 / s.r);
LABS.string = { t: '調一條弦', d: '改變弦的長度、鬆緊、粗細，再決定用多大力撥。按「撥一下」聽聽看。', s: { L: 40, T: 4, r: 2, A: 3, w: 'triangle' }, anim: 1,
  c: [['L', '弦的長度', 20, 60, 5, 'cm'], ['T', '拉緊的程度', 1, 9, 1, ''], ['r', '弦的粗細', 1, 4, 1, ''], ['A', '撥的力氣', 1, 5, 1, ''], ['w', '音色', [['sine', '音叉'], ['triangle', '像弦'], ['sawtooth', '像小號']]]],
  todo: [['讓聲音變高：超過 500 Hz', s => fq(s) > 500], ['讓聲音變低：低於 150 Hz', s => fq(s) < 150], ['音調不變，把聲音變大', s => s.A === 5]],
  act: ['撥一下', s => { const C = LABS.string.ac ||= new (window.AudioContext || window.webkitAudioContext)(), o = C.createOscillator(), g = C.createGain(); C.resume(); o.type = s.w; o.frequency.value = fq(s); g.gain.setValueAtTime(s.A * .05 * (s.w === 'sawtooth' ? .5 : 1), C.currentTime); g.gain.exponentialRampToValueAtTime(.0005, C.currentTime + 1.5); o.connect(g).connect(C.destination); o.start(); o.stop(C.currentTime + 1.5); }],
  draw: (s, t) => { const w = s.L * 7, x = 240 - w / 2, a = s.A * 5 * Math.sin(t * 24), f = fq(s), n = f / 110; let d = ''; for (let i = 0; i <= 300; i++) { const p = (i / 300 * n + 0) % 1, y = s.w === 'sine' ? Math.sin(p * 6.283) : s.w === 'triangle' ? (p < .25 ? p * 4 : p < .75 ? 2 - p * 4 : p * 4 - 4) : 1 - 2 * p; d += `${i ? 'L' : 'M'}${60 + i * 1.2} ${205 - y * s.A * 10}`; }
    return svg(re(20, 96, 440, 14, mix('c', 50), 4, INK) + ci(x, 70, 6, INK) + ci(x + w, 70, 6, INK) + pa(`M${x} 70Q240 ${70 + a * 2} ${x + w} 70`, v('a'), 1 + s.r * 1.4) + pa(`M${x} 70Q240 ${70 - a * 2} ${x + w} 70`, v('a'), 1, 'none', 'opacity=".35"') + ln(60, 205, 424, 205, 'line', 2) + pa(d, v('b'), 3) + T(60, 145, '波形', 16, 'start', 'dim') + (s.q ? '' : T(424, 146, `${f} Hz`, 24, 'end')) + T(240, 288, '波越密，頻率越高；波越高，聲音越大', 16, 'middle', 'dim')); },
  say: s => `頻率 ${fq(s)} Hz 決定音調高低。弦越短、越緊、越細，音調越高。\n撥得用力，振幅變大，響度變大，頻率不變。換音色，變的是波形。` };

/* ===== 第 4 章 ===== */
LABS.pin = { t: '針孔照相機', d: '光走直線，穿過小孔以後上下顛倒。拉動距離，看像變大還是變小。', s: { u: 20, v: 15, h: 1 },
  c: [['u', '蠟燭到針孔', 10, 40, 1, 'cm'], ['v', '針孔到紙屏', 5, 20, 1, 'cm'], ['h', '孔的大小', 1, 8, 1, 'mm']],
  todo: [['讓像和蠟燭一樣大', s => s.u === s.v], ['讓像變成蠟燭的一半', s => s.u === s.v * 2], ['把孔開到最大，看像怎麼了', s => s.h === 8]],
  draw: s => { const X = 300, k = 6.6, a = X - s.u * k, b = X + s.v * k, H = 56, h = H * s.v / s.u, y = 150, gp = s.h * 1.6, bl = (s.h - 1) * 1.1 * (1 + s.v / s.u);
    let img = `<g transform="translate(${b - 5},${y}) scale(${h / 42 * .55},${-h / 42})"><path d="M0 0C-15 -9 -9 -25 0 -42C9 -25 15 -9 0 0Z" style="fill:#e8873a"/></g>`, g = '';
    if (bl > 1) { img = ''; for (let i = -2; i <= 2; i++) img += `<g opacity=".28" transform="translate(${b - 5},${y + i * bl}) scale(${h / 42 * .55},${-h / 42})"><path d="M0 0C-15 -9 -9 -25 0 -42C9 -25 15 -9 0 0Z" style="fill:#e8873a"/></g>`; }
    return svg(re(a - 8, y, 16, 90, mix('c', 30), 2, INK) + `<g transform="translate(${a},${y}) scale(${H / 42})"><path d="M0 0C-15 -9 -9 -25 0 -42C9 -25 15 -9 0 0Z" style="fill:#e8873a"/></g>` + ln(a, y - H, b, y + h, 'a', 2) + ln(a, y, b, y, 'a', 2) + re(X - 4, 30, 8, y - 30 - gp / 2, INK) + re(X - 4, y + gp / 2, 8, 110 - gp / 2, INK) + re(b, 20, 6, 250, v('dim')) + img + T(X, 290, '針孔', 16) + T(Math.min(b + 3, 450), 290, '紙屏', 16) + T(a, 290, '蠟燭', 16), 300); },
  say: s => `像的大小 : 蠟燭的大小 = ${s.v} : ${s.u}，是 ${r2(s.v / s.u)} 倍。上下顛倒、左右相反，而且是真的有光打在紙屏上的實像。${s.h > 3 ? '\n孔太大，每一點的光散成一片，疊在一起就模糊了。' : ''}` };

LABS.refl = { t: '轉動入射光', d: '角度要從法線開始量，不是從鏡面。拉動入射角，看反射光怎麼跟。', s: { i: 35 },
  c: [['i', '入射角', 0, 80, 5, '°']],
  todo: [['讓入射光和反射光垂直', s => s.i === 45], ['讓入射光和鏡面夾 30°', s => s.i === 60], ['讓反射光沿原路回去', s => s.i === 0]],
  draw: s => { const a = s.i * Math.PI / 180, L = 200, x = 240, y = 240, sx = Math.sin(a), cy = Math.cos(a), arc = (r, sg) => pa(`M${x} ${y - r}A${r} ${r} 0 0 ${sg > 0 ? 1 : 0} ${x + sg * r * sx} ${y - r * cy}`, v('ink'), 2);
    return svg(re(60, 240, 360, 14, mix('b', 40), 0, INK) + Array.from({ length: 18 }, (_, i) => ln(64 + i * 20, 268, 76 + i * 20, 255, 'dim', 1.5)).join('') + ln(x, 30, x, y, 'dim', 2, DASH) + T(x + 8, 28, '法線', 16, 'start', 'dim') + ar(x - L * sx, y - L * cy, x, y, 'a', 4, .55) + ar(x, y, x + (s.i ? L * sx : 10), y - L * cy, 'b', 4, .55) + (s.i ? arc(62, -1) + arc(62, 1) : '') + (s.q || !s.i ? '' : T(x - 88 * Math.sin(a / 2) - 4, y - 88 * Math.cos(a / 2), s.i + '°', 18) + T(x + 88 * Math.sin(a / 2) + 6, y - 88 * Math.cos(a / 2), s.i + '°', 18)) + T(50, 28, '入射光', 17, 'start', 'a') + T(430, 28, '反射光', 17, 'end', 'b'), 280); },
  say: s => s.i ? `入射角 ${s.i}°，反射角也是 ${s.i}°。入射光和鏡面夾 ${90 - s.i}°，那不是入射角。` : '沿著法線射進去，入射角是 0°，反射光就照原路回來。' };

LABS.mirror = { t: '鏡子裡的你', d: '從上往下看。你靠近鏡子，鏡子裡的你會怎麼動？', s: { d: 100 },
  c: [['d', '你離鏡子', 20, 200, 10, 'cm']],
  todo: [['讓你和像相距 100 公分', s => s.d === 50], ['站到最遠，看像的大小有沒有變', s => s.d === 200], ['站到最近', s => s.d === 20]],
  draw: s => { const k = .98, x = 240 - s.d * k, X = 240 + s.d * k, y = 170, me = (px, c, o = '') => `<g ${o}>${ci(px, y, 18, c, INK)}${ci(px + (px < 240 ? 10 : -10), y - 7, 3, INK)}${ci(px + (px < 240 ? 10 : -10), y + 7, 3, INK)}${ci(px, y - 24, 7, v('c'), INK)}</g>`, ey = 60;
    return svg(re(236, 30, 8, 220, mix('b', 70), 0, INK) + T(240, 22, '平面鏡', 16) + ci(60, ey, 8, INK) + T(60, 40, '朋友的眼睛', 16) + ln(x, y, 240, y + (ey - y) * (s.d * k) / (s.d * k + 180), 'a', 2.5) + ar(240, y + (ey - y) * (s.d * k) / (s.d * k + 180), 68, ey + 2, 'a', 2.5) + ln(240, y + (ey - y) * (s.d * k) / (s.d * k + 180), X, y, 'a', 2, DASH) + me(x, mix('a', 60)) + me(X, mix('a', 30), 'opacity=".65"') + (s.q ? '' : ln(x, 222, 236, 222, 'ink', 2) + ln(244, 222, X, 222, 'ink', 2) + T((x + 238) / 2, 246, s.d, 17) + T((X + 242) / 2, 246, s.d, 17)) + T(x, 280, '你', 17) + T(X, 280, '像', 17), 292); },
  say: s => `物距 ${s.d} 公分，像距也是 ${s.d} 公分，你和像相距 ${s.d * 2} 公分。像永遠和你一樣大，左右相反。\n虛線的地方沒有真的光，紙放在鏡子後面接不到像，所以是虛像。` };

/* 平面鏡的像在哪裡，只給題目用：從側面看，鏡子在中間，人離鏡子 80 公分。ans 是 1 時畫出正解 */
LABS.mpos = { t: '平面鏡成像圖', s: {},
  draw: s => { const X = 200, G = 236, u = 1.25, d = 80 * u, man = (x, f, c, o = '') => `<g ${o}>${ci(x, G - 104, 15, c, INK, 2.5)}${pa(`M${x} ${G - 89}V${G - 38}M${x} ${G - 38}L${x - 13} ${G}M${x} ${G - 38}L${x + 13} ${G}M${x - 17} ${G - 60}L${x} ${G - 78}L${x + 17} ${G - 60}`, INK, 4)}${ci(x + 6 * f, G - 106, 2.5, INK)}</g>`, dim = (a, b, t) => ln(a, 258, b, 258, 'ink', 2) + ln(a, 251, a, 265, 'ink', 2) + ln(b, 251, b, 265, 'ink', 2) + T((a + b) / 2, 284, t, 17);
    let g = re(0, G, 480, 8, mix('c', 45)) + re(X - 4, 50, 8, G - 50, mix('b', 70), 0, INK) + T(X, 38, '平面鏡', 17) + man(X - d, 1, mix('a', 60)) + dim(X - d, X, '80 公分');
    if (s.ans) return svg(g + man(X + d, -1, mix('a', 30), 'opacity=".6"') + dim(X, X + d, '80 公分') + T(X + d, 112, '虛像', 17) + ln(X - d + 15, G - 104, X, G - 104, 'a', 3) + ln(X, G - 104, X + d - 15, G - 104, 'a', 3, DASH));
    for (const [x, n] of [[X, 1], [X + d, 2], [X + 2 * d, 3]]) g += (n > 1 ? ln(x, 120, x, G, 'dim', 2, DASH) : '') + ci(x, 104, 15, v('board'), INK, 2) + T(x, 110, n, 17); return svg(g); } };

LABS.curve = { t: '凹面鏡和凸面鏡', d: '移動燈泡，看反射光是聚在一起、平行，還是散開。', s: { k: '凹', p: 30 },
  c: [['k', '哪一種鏡子', [['凹', '凹面鏡'], ['凸', '凸面鏡']]], ['p', '燈泡離鏡子', 5, 40, 1, 'cm']],
  todo: [['用凹面鏡做出平行光（車頭燈）', s => s.k === '凹' && s.p === 10], ['讓燈泡在凹面鏡焦點外，光聚成一點', s => s.k === '凹' && s.p > 11], ['換凸面鏡，光聚得起來嗎？', s => s.k === '凸']],
  draw: s => { const c = s.k === '凹', X = 400, y = 145, k = 9, f = c ? 10 : -10, px = X - s.p * k, q = 1 / (1 / f - 1 / s.p), par = Math.abs(1 / f - 1 / s.p) < 1e-9; let g = ln(16, y, 470, y, 'dim', 1.5, DASH) + pa(c ? `M${X - 24} 25Q${X + 24} ${y} ${X - 24} 265` : `M${X + 24} 25Q${X - 24} ${y} ${X + 24} 265`, v('b'), 6);
    for (const h of [-78, -40, 40, 78]) { const mx = X + (c ? -1 : 1) * 18 * (h / 100) ** 2; g += ar(px, y, mx, y + h, 'a', 2, .6); let sl = par ? 0 : -h / (q * k); const len = 380, ex = mx - len, ey = y + h + sl * len; g += ar(mx, y + h, ex, ey, 'b', 2, .35); if (!par && q < 0) { const L = Math.min(75, -q * k); g += ln(mx, y + h, mx + L, y + h - sl * L, 'b', 1.5, DASH); } }
    return svg(g + ci(px, y, 9, v('c'), INK) + (c ? ci(X - 90, y, 5, INK) + T(X - 90, y + 26, '焦點', 16) : ci(X + 60, y, 4, INK) + T(X + 52, y + 26, '焦點', 15)) + T(20, 292, '黃點是燈泡', 16, 'start', 'dim')); },
  say: s => s.k === '凸' ? '凸面鏡讓光散開，看到的像是正立縮小的，但是看得比較廣，所以裝在路口和商店牆角。' : s.p === 10 ? '燈泡在焦點上，反射光變成平行光，手電筒和車頭燈就是這樣做的。反過來，平行光射進來會聚在焦點。' : s.p > 10 ? '燈泡在焦點外，反射光聚到鏡前一點。燈泡越遠，聚的位置越靠近焦點，太陽爐就是這樣。' : '燈泡比焦點還近，反射光散開，好像從鏡子後面來。靠近凹面鏡照臉，會看到放大的臉。' };

LABS.refr = { t: '光進到水裡會轉彎', d: '改變角度，再換成從水裡射出來，看光往哪邊偏。', s: { k: '入', i: 50 },
  c: [['k', '方向', [['入', '空氣 → 水'], ['出', '水 → 空氣']]], ['i', '入射角', 0, 75, 5, '°']],
  todo: [['從空氣射入水，讓入射角大於 60°', s => s.k === '入' && s.i > 60], ['讓光完全不轉彎', s => s.i === 0], ['改成從水射向空氣，看折射角變大還是變小', s => s.k === '出' && s.i >= 20 && s.i <= 45]],
  /* 扇形畫在光線和法線之間：最常錯的是把光線和水面的夾角當成入射角 */
  draw: s => { const a = s.i * Math.PI / 180, n = s.k === '入' ? 1 / 1.33 : 1.33, sr = Math.sin(a) * n, tir = sr > 1, b = tir ? 0 : Math.asin(sr), x = 240, y = 150, L = 135, u = s.k === '入' ? -1 : 1, bd = Math.round(b * 180 / Math.PI);
    const fan = (g, sx, sy, c, r) => g < .02 ? '' : pa(`M${x} ${y}L${x} ${y + sy * r}A${r} ${r} 0 0 ${sx * sy > 0 ? 0 : 1} ${x + sx * r * Math.sin(g)} ${y + sy * r * Math.cos(g)}Z`, v(c), 2.5, mix(c, 45)), /* 角度大時寫在光線和法線中間，角度小時寫在光線外側，才不會壓到線 */ lab = (g, sx, sy, t) => T(x + sx * (g > .7 ? 10 : L * Math.sin(g) + 14), y + sy * (g > .7 ? 112 : L * Math.cos(g)) + 6, t, 18, sx < 0 ? 'end' : 'start');
    return svg(re(0, 150, 480, 150, WA) + fan(a, -1, u, 'c', 50) + (tir ? fan(a, 1, u, 'b', 50) : fan(b, 1, -u, 'b', 50)) + ln(0, 150, 480, 150, 'b', 3) + ln(x, 8, x, 292, 'dim', 2, DASH) + T(x + 8, u < 0 ? 22 : 290, '法線', 16, 'start', 'dim') + T(470, 142, '空氣（光速快）', 16, 'end') + T(470, 172, '水（光速慢）', 16, 'end')
      + ar(x - L * Math.sin(a), y + u * L * Math.cos(a), x, y, 'a', 4.5, .4) + ar(x, y, x + L * (tir ? 1 : .8) * Math.sin(a), y + u * L * (tir ? 1 : .8) * Math.cos(a), tir ? 'a' : 'dim', tir ? 4.5 : 1.8, .7) + (tir ? T(470, 108, '全反射', 22, 'end', 'a') : ar(x, y, x + L * Math.sin(b), y - u * L * Math.cos(b), 'a', 4.5, .7) + ln(x, y, x + L * Math.sin(a), y - u * L * Math.cos(a), 'line', 2.5, DASH))
      + (s.q || !s.i ? '' : lab(a, -1, u, `入射角 ${s.i}°`) + (tir ? lab(a, 1, u, `反射角 ${s.i}°`) : lab(b, 1, -u, `折射角 ${bd}°`)))); },
  say: s => { const n = s.k === '入' ? 1 / 1.33 : 1.33, sr = Math.sin(s.i * Math.PI / 180) * n, trap = `\n小心：角度要從法線量。光線和水面夾的 ${90 - s.i}° 不是入射角。`; if (!s.i) return '沿著法線射進去，光速變了，但是方向不變。'; if (sr > 1) return `角度太大，光出不去，全部被水面彈回水裡，這叫「全反射」。光纖就是讓光在裡面一路這樣彈，把訊號送到遠方。高中才會細講，先知道有這件事就好。`; const b = Math.round(Math.asin(sr) * 180 / Math.PI); return (s.k === '入' ? `入射角 ${s.i}°，折射角約 ${b}°。進到水裡變慢，光偏向法線。虛線是原本會走的方向。` : `入射角 ${s.i}°，折射角約 ${b}°。進到空氣變快，光偏離法線。`) + trap; } };

/* 水底石頭的光路圖，只給題目用。k 是「路」：光出水後走哪一條；k 是「像」：看到的石頭在哪裡。ans 是 1 時畫出正解。
   位置照折射定律算：水中入射角 39.8°，空氣中折射角 58.4° */
LABS.stone = { t: '水底石頭的光路圖', s: { k: '路' },
  draw: s => { const X = 230, Y = 130, sx = 330, sy = 250, vy = 191, rock = (y, c, d = '') => `<ellipse cx="${sx}" cy="${y}" rx="17" ry="10" style="fill:${c};stroke:${INK}" stroke-width="2.5" ${d}/>`, num = (x, y, t, on) => ci(x, y, 14, on ? v('ok') : v('board'), INK, 2) + `<text x="${x}" y="${y + 6}" font-size="17" text-anchor="middle" style="fill:var(--${on ? 'board' : 'ink'})">${t}</text>`, eye = pa('M58 34Q78 14 98 34Q78 54 58 34Z', INK, 2.5, v('board')) + ci(80, 34, 7, INK) + T(108, 28, '眼睛', 17, 'start');
    let g = re(0, Y, 480, 170, WA) + re(0, 262, 480, 38, mix('c', 45)) + ln(0, Y, 480, Y, 'b', 3) + ln(X, 14, X, 246, 'dim', 2, DASH) + T(X + 8, 28, '法線', 16, 'start', 'dim') + T(464, 118, '空氣', 17, 'end') + T(464, 156, '水', 17, 'end') + rock(sy + 4, mix('a', 60)) + ar(sx, sy, X, Y, 'a', 4.5, .55);
    if (s.k === '路') { const P = [[204, 40, 1], [155, 40, 2], [84, 40, 3]]; for (const [x, y, n] of P) if (!s.ans || n === 3) g += ar(X, Y, x, y, s.ans ? 'a' : 'ink', s.ans ? 4.5 : 3, .75, s.ans ? '' : DASH); for (const [x, y, n] of P) if (!s.ans || n === 3) g += num(x - (n === 3 ? 10 : 4), y - 14, n, s.ans); return svg(g + T(sx + 26, sy + 8, '石頭', 17, 'start')); }
    g += ar(X, Y, 90, 44, 'a', 4.5, .6) + eye; if (s.ans) g += ln(X, Y, sx, vy, 'a', 3, DASH) + rock(vy, mix('a', 25), 'stroke-dasharray="5 4"') + T(sx + 26, vy + 6, '看到的虛像', 17, 'start') + T(sx + 26, sy + 8, '真正的石頭', 17, 'start'); else g += num(sx + 40, vy, 1) + num(sx + 40, sy - 2, 2) + num(sx + 40, 284, 3) + [vy, 284].map(y => ci(sx, y, 5, INK)).join(''); return svg(g); } };

LABS.lens = { t: '移動蠟燭找像', d: '透鏡的焦距是 10 公分。把蠟燭從遠處慢慢推近，看像的大小、正倒，還有虛實。', s: { k: '凸', u: 30 },
  c: [['k', '哪一種透鏡', [['凸', '凸透鏡'], ['凹', '凹透鏡']]], ['u', '蠟燭到透鏡', 4, 36, 1, 'cm']],
  todo: [['倒立、縮小的實像（照相機）', s => s.k === '凸' && s.u > 20], ['像和蠟燭一樣大', s => s.k === '凸' && s.u === 20], ['倒立、放大的實像（投影機）', s => s.k === '凸' && s.u > 10 && s.u < 20], ['正立、放大的虛像（放大鏡）', s => s.k === '凸' && s.u < 10], ['換凹透鏡，試試看能不能放大', s => s.k === '凹']],
  draw: s => { const cx = s.k === '凸', f = cx ? 10 : -10, k = 5.9, X = 236, y = 150, H = 34, x0 = X - s.u * k, none = s.u === f, V = none ? 1e6 : s.u * f / (s.u - f), m = none ? 0 : -V / s.u, vx = X + V * k, vh = m * H;
    let g = ln(6, y, 474, y, 'dim', 1.8) + pa(cx ? `M${X} 40Q${X + 24} ${y} ${X} 260Q${X - 24} ${y} ${X} 40Z` : `M${X - 14} 40H${X + 14}Q${X - 4} ${y} ${X + 14} 260H${X - 14}Q${X + 4} ${y} ${X - 14} 40Z`, v('b'), 2.5, mix('b', 25));
    for (const n of [-2, -1, 1, 2]) g += ln(X + n * 10 * k, y - 6, X + n * 10 * k, y + 6, 'ink', 2) + T(X + n * 10 * k, y + 26, Math.abs(n) === 2 ? '2F' : 'F', 16);
    const e = X + 400, s1 = cx ? H / (10 * k) : -H / (10 * k), s2 = H / (s.u * k); g += ln(x0, y - H, X, y - H, 'a', 2) + ln(X, y - H, e, y - H + s1 * 400, 'a', 2) + ln(x0, y - H, e, y - H + s2 * (e - x0), 'a', 2);
    if (!none && V < 0) g += ln(X, y - H, vx, y - vh, 'a', 1.5, DASH) + ln(x0, y - H, vx, y - vh, 'a', 1.5, DASH);
    const can = (x, h, o) => `<g ${o}>${ln(x, y, x, y - h * .5, 'ink', 6)}<g transform="translate(${x},${y - h * .45}) scale(${h / 76})"><path d="M0 0C-15 -9 -9 -25 0 -42C9 -25 15 -9 0 0Z" style="fill:#e8873a;stroke:var(--ink)" stroke-width="1.5"/></g></g>`;
    g += can(x0, H, ''); const off = !none && (vx > 474 || vx < 6); if (!none && !off && !s.q) g += can(vx, vh, V < 0 ? 'opacity=".5"' : ''); if (off && !s.q) g += T(470, 284, V > 0 ? `像在右邊 ${r1(V)} 公分處，畫面外` : `像在左邊 ${r1(-V)} 公分處，畫面外`, 16, 'end', 'a'); if (none) g += T(470, 284, '光線平行，沒有像', 17, 'end', 'a');
    return svg(g + T(x0, 128 - H - 12, '蠟燭', 16)); },
  say: s => { if (s.k === '凹') return '凹透鏡讓光散開。不管蠟燭放哪裡，都只看到正立、縮小的虛像。'; if (s.u === 10) return '蠟燭在焦點上，折射出去的光互相平行，不會成像。'; const V = 10 * s.u / (s.u - 10); return s.u > 20 ? `在兩倍焦距外：倒立、縮小的實像，像距 ${r1(V)} 公分。照相機和眼睛就是這種。` : s.u === 20 ? '剛好在兩倍焦距：倒立、一樣大的實像，像距也是 20 公分。' : s.u > 10 ? `在焦點和兩倍焦距之間：倒立、放大的實像，像距 ${r1(V)} 公分。投影機就是這種。` : '比焦點還近：正立、放大的虛像，像和蠟燭在同一側，紙屏接不到。放大鏡就是這樣用。'; } };

LABS.eye = { t: '幫眼睛配眼鏡', d: '光要剛好聚在視網膜上才看得清楚。先改變眼球，再挑鏡片。', s: { e: 2, p: 0 },
  c: [['e', '眼球長度', [['2', '太長'], ['0', '正常'], ['-2', '太短']]], ['p', '鏡片（左凹、右凸）', -3, 3, 1, '']],
  todo: [['眼球太長（近視）：配到看得清楚', s => +s.e === 2 && s.p === -2], ['眼球太短（遠視）：配到看得清楚', s => +s.e === -2 && s.p === 2], ['正常的眼睛，不用鏡片', s => +s.e === 0 && s.p === 0]],
  draw: s => { const e = +s.e, er = e + s.p, R = 400 + e * 14, F = Math.max(250, R - er * 14), y = 145, X = 262; let g = `<ellipse cx="${(230 + R) / 2}" cy="${y}" rx="${(R - 230) / 2}" ry="86" style="fill:var(--board);stroke:var(--ink)" stroke-width="3"/>` + pa(`M${R - 26} ${y - 62}Q${R + 14} ${y} ${R - 26} ${y + 62}`, v('a'), 7) + `<ellipse cx="${X}" cy="${y}" rx="14" ry="42" style="fill:${mix('b', 45)};stroke:var(--ink)" stroke-width="2"/>`;
    const lx = 130, p = s.p; if (p) { const t = 7 + Math.abs(p) * 4; g += p > 0 ? pa(`M${lx} 75Q${lx + t} ${y} ${lx} 215Q${lx - t} ${y} ${lx} 75Z`, v('b'), 2.5, mix('b', 25)) : pa(`M${lx - t} 75H${lx + t}Q${lx} ${y} ${lx + t} 215H${lx - t}Q${lx} ${y} ${lx - t} 75Z`, v('b'), 2.5, mix('b', 25)); }
    for (const h of [-26, 26]) { const h2 = h * (1 - p * .13), sl = -h2 / (F - X), end = Math.max(R, F); g += ln(10, y + h, lx, y + h, 'c', 3) + ln(lx, y + h, X, y + h2, 'c', 3) + ln(X, y + h2, R, y + h2 + sl * (R - X), 'c', 3) + (F > R ? ln(R, y + h2 + sl * (R - X), F, y, 'c', 2, DASH) : ''); }
    return svg(g + ci(F, y, 6, v(er ? 'bad' : 'ok'), INK) + T(R - 6, 262, '視網膜', 16) + T(X, 262, '水晶體', 16) + (p ? T(lx, 250, p > 0 ? '凸透鏡' : '凹透鏡', 16) : '') + T(240, 26, er ? (er > 0 ? '聚在視網膜前面，看不清楚' : '聚在視網膜後面，看不清楚') : '剛好在視網膜上，看得清楚', 18, 'middle', er ? 'bad' : 'ok'), 276); },
  say: s => +s.e === 2 ? '近視：遠方的像落在視網膜前方。凹透鏡先把光散開一點，像就往後移到視網膜上。' : +s.e === -2 ? '遠視：近處的像落在視網膜後方。凸透鏡先把光聚起來，像就往前移。（這裡用平行光簡化表示。）' : '正常的眼睛會自己調整水晶體，讓像落在視網膜上。戴錯鏡片反而看不清楚。' };

const RGB = { 白: [1, 1, 1], 紅: [1, 0, 0], 綠: [0, 1, 0], 藍: [0, 0, 1], 黑: [0, 0, 0], 黃: [1, 1, 0] }, hex = a => `rgb(${a.map(x => x ? 226 : 26).join()})`, seen = s => RGB[s.l].map((x, i) => x * RGB[s.p][i]), nm = a => ({ '111': '白', '100': '紅', '010': '綠', '001': '藍', '000': '黑' })[a.join('')];
LABS.color = { t: '換燈光，換紙的顏色', d: '東西看起來是什麼顏色，要看它反射了什麼光回來。', s: { m: '紙', l: '白', p: '紅' },
  c: [['l', '燈光', ['白', '紅', '綠', '藍'].map(x => [x, x + '光'])], ['m', '光碰到', [['紙', '不透明的紙'], ['片', '透明玻璃紙']]], ['p', '它在白光下的顏色', ['白', '紅', '綠', '藍', '黑'].map(x => [x, x])]],
  todo: [['讓紅紙看起來是黑色', s => s.m === '紙' && s.p === '紅' && 'x綠藍'.includes(s.l)], ['讓白紙看起來是綠色', s => s.m === '紙' && s.p === '白' && s.l === '綠'], ['用玻璃紙，從白光裡只留下藍光', s => s.m === '片' && s.l === '白' && s.p === '藍']],
  draw: s => { const o = seen(s), cs = ['#d94a4a', '#3fa558', '#3f6fd9'], on = RGB[s.l], tr = s.m === '片'; let g = re(0, 0, 480, 300, '#22282c', 12) + pa('M40 40H110L92 92H58Z', '#888', 2, '#555');
    on.forEach((x, i) => { if (!x) return; const k = i * 16; g += tr ? `<line x1="${62 + k}" y1="96" x2="${196 + k * .4}" y2="${166 + k * .4}" stroke="${cs[i]}" stroke-width="7"/>` : `<line x1="${62 + k}" y1="96" x2="${208 + k}" y2="212" stroke="${cs[i]}" stroke-width="7"/>`; if (o[i]) g += tr ? `<line x1="${226 + k * .4}" y1="${182 + k * .4}" x2="${352 + k * .4}" y2="${240 + k * .4}" stroke="${cs[i]}" stroke-width="7"/>` : `<line x1="${222 + k}" y1="212" x2="${368 + k * .3}" y2="${92 + k * .5}" stroke="${cs[i]}" stroke-width="7"/>`; });
    const W = (x, y, t, a = 'middle') => `<text x="${x}" y="${y}" font-size="17" text-anchor="${a}" style="fill:#fff">${t}</text>`, base = s.q ? RGB[s.p] : o;
    g += tr ? `<path d="M196 130L236 118V232L196 244Z" fill="${hex(RGB[s.p])}" fill-opacity=".75" stroke="#fff" stroke-width="2"/>` + W(216, 270, s.p === '黑' ? '黑色片' : s.p === '白' ? '透明片' : s.p + '色玻璃紙') : `<path d="M150 214H330L350 262H130Z" fill="${s.q ? '#777' : hex(o)}" stroke="#fff" stroke-width="2"/>` + W(240, 288, s.p + '色的紙');
    g += `<ellipse cx="410" cy="${tr ? 262 : 84}" rx="30" ry="17" fill="#fff" stroke="#000"/>` + `<circle cx="402" cy="${tr ? 262 : 84}" r="9" fill="#333"/>`; if (!s.q) g += `<rect x="364" y="${tr ? 176 : 126}" width="92" height="46" rx="8" fill="${hex(o)}" stroke="#fff" stroke-width="2"/>` + W(410, tr ? 168 : 192, '看到' + nm(o) + '色'); return svg(g + W(75, 30, s.l + '光')); },
  say: s => { const o = nm(seen(s)), v = s.m === '紙' ? '反射' : '讓它通過'; return `${s.p === '黑' ? '黑色把每一種光都吸收。' : s.p === '白' ? (s.m === '紙' ? '白紙把照到的光全部反射。' : '透明片讓所有的光通過。') : `${s.p}色的東西只會${s.m === '紙' ? '反射' : '讓'}${s.p}光${s.m === '紙' ? '' : '通過'}，其他的吸收掉。`}${o === '黑' ? '沒有光進到眼睛，看起來是黑色。' : `所以看到${o}色。`}`; } };

/* ===== 第 5 章 ===== */
const F = c => r1(c * 1.8 + 32);
LABS.temp = { t: '同一個溫度，兩種說法', d: '拉動溫度，看攝氏和華氏各走了幾格。', s: { c: 25 },
  c: [['c', '攝氏溫度', -40, 110, 1, '℃']],
  todo: [['調到水的冰點', s => s.c === 0], ['調到水的沸點', s => s.c === 100], ['找出攝氏和華氏數字一樣的溫度', s => s.c === -40]],
  draw: s => { const Y = c => 232 - (c + 40) * 1.24; let g = ''; const th = (x, l, tk, val) => { g += re(x - 11, 30, 22, 214, v('board'), 11, INK) + re(x - 6, Y(s.c), 12, 250 - Y(s.c), v('a')) + ci(x, 256, 20, v('a'), INK) + T(x, 22, l, 17); tk.forEach(([c, t]) => g += ln(x + 13, Y(c), x + 26, Y(c), 'ink', 2) + T(x + 32, Y(c) + 6, t, 16, 'start')); };
    th(90, '攝氏 ℃', [-40, 0, 50, 100].map(c => [c, M(c)])); th(230, '華氏 ℉', [-40, 0, 50, 100].map(c => [c, M(F(c))])); g += ln(300, Y(0), 346, Y(0), 'b', 1.5, DASH) + ln(300, Y(100), 346, Y(100), 'b', 1.5, DASH);
    return svg(g + T(390, Y(0) + 6, '水的冰點', 16, 'middle', 'b') + T(390, Y(100) + 6, '水的沸點', 16, 'middle', 'b') + (s.q ? '' : T(390, 132, `${M(s.c)}℃`, 28) + T(390, 168, `${M(F(s.c))}℉`, 28)), 282); },
  say: s => `${M(s.c)} × \\f{9}{5} + 32 = ${M(F(s.c))}。冰點到沸點，攝氏分 100 格，華氏分 180 格，所以攝氏 1 格等於華氏 1.8 格。${s.c === -40 ? '\n−40 度是唯一不用換算的溫度。' : ''}` };

const SH = { 水: 1, 甘油: .57, 沙: .2 }, dT = (S, m, t) => 500 * t / (S * m);
LABS.heat = { t: '用一樣的火加熱', d: '左杯固定是 100 公克的水。右杯換物質、換質量，看誰升溫快。', s: { k: '水', m: 200, t: 3 },
  c: [['k', '右杯裝什麼', [['水', '水'], ['甘油', '甘油'], ['沙', '沙子']]], ['m', '右杯的質量', 50, 300, 50, 'g'], ['t', '加熱時間', 0, 5, .5, '分']],
  todo: [['右杯裝水，讓它的升溫只有左杯的一半', s => s.k === '水' && s.m === 200 && s.t > 0], ['質量都是 100 公克，讓右杯升溫比較快', s => s.k !== '水' && s.m === 100 && s.t > 0], ['右杯不是水，但是升溫比左杯慢', s => s.k !== '水' && SH[s.k] * s.m > 100 && s.t > 0]],
  draw: s => { const a = dT(1, 100, s.t), b = dT(SH[s.k], s.m, s.t), cup = (x, m, c, l, d) => { const h = 34 + m * .22; return re(x, 206 - h, 76, h, c) + pa(`M${x} 90V206H${x + 76}V90`, INK, 3) + (s.t ? flame(x + 38, 252, .85) : '') + T(x + 38, 276, l, 15) + (s.q ? '' : T(x + 38, 76, `+${r1(d)}℃`, 18, 'middle', 'a')); };
    const X = t => 262 + t * 38, Y = d => 240 - Math.min(d, 48) * 4, li = (S, m, c) => { const e = Math.min(5, 48 * S * m / 500); return ln(262, 240, X(e), Y(dT(S, m, e)), c, 3.5); };
    return svg(cup(18, 100, WA, '水 100 g', a) + cup(130, s.m, s.k === '水' ? WA : s.k === '沙' ? mix('c', 60) : mix('ok', 40), `${s.k === '沙' ? '沙子' : s.k} ${s.m} g`, b) + axes(262, 240, 206, 200, '時間（分）', '上升溫度（℃）') + li(1, 100, 'b') + li(SH[s.k], s.m, 'a') + ci(X(s.t), Y(a), 6, v('b'), INK) + (b <= 48 ? ci(X(s.t), Y(b), 6, v('a'), INK) : '') + T(276, 62, '藍：左杯　紅：右杯', 15, 'start', 'dim'), 284); },
  say: s => `假設每分鐘供應 500 卡，加熱 ${s.t} 分鐘是 ${500 * s.t} 卡。\n右杯：${500 * s.t} ÷ (${s.m} × ${SH[s.k]}) = ${r1(dT(SH[s.k], s.m, s.t))}℃。${s.k === '水' ? '同樣是水，質量越大升溫越慢。' : `${s.k === '沙' ? '沙子' : s.k}的比熱約 ${SH[s.k]}，比水小，同質量時升溫比較快。`}` };

const Vw = T => 1 + .0000082 * (T - 4) ** 2;
LABS.four = { t: '4℃ 的水最特別', d: '把水從 0℃ 慢慢加溫。大部分東西越熱越脹，水一開始卻不是。', s: { T: 0 },
  c: [['T', '水溫', 0, 12, 1, '℃']],
  todo: [['找出體積最小的溫度', s => s.T === 4], ['從 0℃ 升到 2℃，體積變大還是變小？', s => s.T === 2], ['升到 10℃ 以上，體積變大還是變小？', s => s.T >= 10]],
  draw: s => { const X = t => 230 + t * 18, Y = v => 236 - (v - 1) * 2.9e5, d = Array.from({ length: 25 }, (_, i) => `${i ? 'L' : 'M'}${X(i / 2)} ${Y(Vw(i / 2))}`).join(''), h = 60 + (Vw(s.T) - 1) * 2.1e5;
    return svg(re(50, 220 - h, 60, h, WA) + pa('M50 40V220H110V40', INK, 3) + ln(40, 160, 128, 160, 'a', 1.8, DASH) + T(80, 246, '1 公克的水', 16) + T(80, 268, '（變化放大很多倍）', 14, 'middle', 'dim') + axes(230, 244, 236, 200, '', '體積') + T(466, 234, '溫度（℃）', 16, 'end') + [0, 4, 8, 12].map(t => T(X(t), 264, t, 16)).join('') + pa(d, v('b'), 4) + ln(X(4), 60, X(4), 244, 'dim', 1.5, DASH) + ci(X(s.T), Y(Vw(s.T)), 8, v('a'), INK), 284); },
  say: s => s.T < 4 ? `${s.T}℃：從 0℃ 升到 4℃，水越熱體積反而越小，密度越來越大。` : s.T === 4 ? '4℃：同質量的水體積最小、密度最大。冬天湖底的水就停在 4℃，魚可以在下面過冬。' : `${s.T}℃：超過 4℃，就和其他東西一樣，越熱體積越大，密度越小。` };

const ice = t => t < 10 ? -20 + 2 * t : t < 30 ? 0 : t < 60 ? (t - 30) / .3 : t < 90 ? 100 : 100 + (t - 90) * 2;
const iph = t => t < 10 ? 'A' : t <= 30 ? 'B' : t < 60 ? 'C' : t <= 90 ? 'D' : 'E', IP = { A: '冰', B: '冰＋水', C: '水', D: '水＋水蒸氣', E: '水蒸氣' };
LABS.melt = { t: '把冰一路加熱到變成水蒸氣', d: '火一直沒有關，溫度卻有兩段不會上升。熱跑去哪裡了？', s: { t: 5 }, anim: 1,
  c: [['t', '加熱時間', 0, 100, 1, '']],
  todo: [['停在冰和水同時存在的時候', s => iph(s.t) === 'B'], ['停在水正在沸騰的時候', s => iph(s.t) === 'D'], ['加熱到只剩水蒸氣', s => iph(s.t) === 'E']],
  draw: (s, t) => { const X = a => 56 + a * 2.5, Y = c => 218 - c * 1.35, p = [0, 10, 30, 60, 90, 100].map((a, i) => `${i ? 'L' : 'M'}${X(a)} ${Y(ice(a))}`).join(''), ph = iph(s.t); let g = ar(56, 218, 322, 218, 'ink', 2.5) + ar(56, 262, 56, 40, 'ink', 2.5) + T(60, 28, '溫度（℃）', 16, 'start') + T(320, 242, '加熱時間', 16, 'end') + ln(56, Y(100), 310, Y(100), 'line', 2, DASH) + T(48, Y(100) + 6, 100, 16, 'end') + T(48, Y(0) + 6, 0, 16, 'end') + pa(p, v('b'), 4) + ci(X(s.t), Y(ice(s.t)), 8, v('a'), INK);
    if (s.q) g += [['甲', 3, -26], ['乙', 20, 0], ['丙', 45, 50], ['丁', 75, 100], ['戊', 97, 112]].map(([n, a, c]) => T(X(a) + (n === '丙' ? -16 : 0), Y(c) - (n === '甲' ? -10 : 12), n, 18, 'middle', 'a')).join('');
    const fr = ph === 'A' ? 1 : ph === 'B' ? 1 - (s.t - 10) / 20 : 0, gs = ph === 'E' ? 1 : ph === 'D' ? (s.t - 60) / 30 : 0; g += pa('M350 70V240H462V70', INK, 3); for (let i = 0; i < 20; i++) { const c = i % 5, r = Math.floor(i / 5), z = i / 20; const st = z < fr ? 0 : z >= 1 - gs ? 2 : 1; const x = 366 + c * 20, y = 226 - r * 20; g += st === 0 ? ci(x + Math.sin(t * 8 + i) * 1.2, y, 8.5, mix('b', 85), INK, 1.2) : st === 1 ? ci(x + Math.sin(t * 1.6 + i * 2) * 6, y + Math.cos(t * 1.3 + i) * 4, 8.5, mix('b', 45), INK, 1.2) : ci(362 + ((rnd(i) * 88 + t * 22 * (rnd(i + 5) + .5)) % 88), 60 + ((rnd(i + 9) * 170 + t * 26) % 170), 8.5, mix('c', 45), INK, 1.2); }
    return svg(s.q ? g.split(pa('M350 70V240H462V70', INK, 3))[0] : g + flame(406, 288, .9) + T(406, 50, IP[ph], 19), 294, s.q ? 340 : 480); },
  say: s => ({ A: '全部是冰，溫度一直上升。', B: '冰正在熔化。熱被用來拆開排列整齊的粒子，溫度停在 0℃。', C: '全部是水，溫度一直上升。', D: '水正在沸騰。熱被用來讓粒子離開液體，溫度停在 100℃。', E: '全部是水蒸氣，溫度又開始上升。' })[iph(s.t)] };

LABS.trans = { t: '熱的三條路', d: '切換傳熱方式，拉動時間，看熱是怎麼走過去的。', s: { k: '導', t: 0 }, anim: 1,
  c: [['k', '哪一條路', [['導', '傳導'], ['流', '對流'], ['射', '輻射']]], ['t', '經過時間', 0, 100, 5, '']],
  todo: [['傳導：看銅棒和木棒，哪一根的蠟先掉光', s => s.k === '導' && s.t >= 80], ['對流：看熱水往哪裡跑', s => s.k === '流' && s.t >= 50], ['輻射：比較黑罐和白罐的溫度', s => s.k === '射' && s.t >= 80]],
  draw: (s, t) => { let g = ''; const p = s.t / 100;
    if (s.k === '導') [['銅棒', 70, 1.15], ['木棒', 180, .14]].forEach(([n, y, r], j) => { const L = 110, W = 320; for (let i = 0; i < 32; i++) { const hot = Math.max(0, Math.min(1, (p * r * 1.25 - i / 32) * 2.4)); g += re(L + i * 10, y, 10.5, 20, `color-mix(in srgb,#d9482b ${Math.round(hot * 90)}%,${j ? '#b58a5a' : '#c98a62'})`); } g += re(L, y, W, 20, 'none', 0, INK) + flame(L + 8, y + 66, .85) + T(56, y + 17, n, 18); for (let i = 1; i <= 5; i++) { const x = L + i * 58, off = p * r * 1.25 > i * 58 / W + .08; g += off ? pa(`M${x - 6} ${y + 62}h12`, v('dim'), 6) : re(x - 6, y + 20, 12, 13, v('board'), 5, INK) + ln(x, y + 32, x, y + 44, 'dim', 3); } });
    else if (s.k === '流') { g += re(130, 60, 220, 180, WA) + pa('M130 40V240H350V40', INK, 3.5) + flame(170, 288, .95); if (s.t) for (let i = 0; i < 22; i++) { const q = ((i / 22 + t * .08) % 1), seg = q * 4; let x, y; if (seg < 1) { x = 170; y = 225 - seg * 145; } else if (seg < 2) { x = 170 + (seg - 1) * 140; y = 80; } else if (seg < 3) { x = 310; y = 80 + (seg - 2) * 145; } else { x = 310 - (seg - 3) * 140; y = 225; } const h = seg < 1.5 ? 1 : seg < 2 ? .5 : 0; g += ci(x + (rnd(i) - .5) * 26, y + (rnd(i + 7) - .5) * 14, 7, h ? `color-mix(in srgb,#d9482b ${h * 80}%,var(--board))` : mix('b', 80)); } if (s.t) g += ar(212, 200, 212, 110, 'a', 4) + T(228, 160, '熱水上升', 16, 'start') + ar(368, 110, 368, 200, 'b', 4) + T(382, 160, '冷水下沉', 16, 'start'); }
    else { g += ci(56, 60, 32, '#f0b63c', INK); [0, 1, 2, 3].forEach(i => g += pa(`M${92 + i * 6} ${50 + i * 16}q16 -8 28 6t28 6t28 6`, '#e8873a', 3)); [['黑罐', 220, '#2b2f33', 26 + p * 20], ['白罐', 350, '#f4f4f0', 26 + p * 8]].forEach(([n, x, c, T0]) => g += re(x, 120, 84, 120, c, 8, INK) + re(x + 36, 40, 12, 110, v('board'), 6, INK) + re(x + 39, 150 - (T0 - 16) * 2.6, 6, (T0 - 16) * 2.6, v('a')) + T(x + 42, 266, n, 18) + T(x + 42, 28, r1(T0) + '℃', 18, 'middle', 'a')); }
    return svg(g, 296); },
  say: s => ({ 導: '熱從一個粒子傳給隔壁的粒子，粒子自己留在原地。金屬傳得快，木頭傳得慢，所以鍋子用金屬，把手用木頭或塑膠。', 流: '底部的水受熱，體積變大、密度變小，往上升；上面較冷的水往下沉。熱跟著水一起跑，液體和氣體才會這樣。', 射: '太陽和罐子之間不需要任何東西，熱照樣過來。深色表面吸收得快，也放得快；淺色比較慢。' })[s.k] };

/* ===== 第 6 章 ===== */
const MT = { 鐵: ['#8b9298', 1, 1], 鋅: ['#a9b2ba', 1, 1], 銅: ['#c57b4a', 1, 1], 石墨: ['#3d4145', 1, 0], 硫: ['#e0c33e', 0, 0] };
LABS.metal = { t: '通電、敲打，分出金屬', d: '選一種元素接上電路，再用鐵鎚敲。', s: { k: '銅', h: 0 },
  c: [['k', '元素', Object.keys(MT).map(k => [k, k])], ['h', '敲打', 0, 100, 10, '下']],
  todo: [['找一種金屬，把它敲扁', s => MT[s.k][2] && s.h >= 80], ['找一種不導電的元素', s => !MT[s.k][1]], ['找出會導電、但是一敲就碎的元素', s => s.k === '石墨' && s.h >= 30]],
  draw: s => { const [c, on, soft] = MT[s.k], br = !soft && s.h >= 30, w = soft ? 90 + s.h * 1.1 : 90, h = soft ? 44 - s.h * .34 : 44, x = 240, lit = on && !br; let g = pa('M130 230H60V70H110M150 70H210M270 70H420V230H350', INK, 3) + ln(118, 48, 118, 92, 'ink', 4) + ln(134, 58, 134, 82, 'ink', 8) + T(126, 116, '電池', 16);
    if (lit) g += ci(240, 62, 44, 'color-mix(in srgb,#f5cf4a 45%,transparent)'); g += ci(240, 62, 26, lit ? '#f8dc6b' : v('board'), INK) + pa('M228 70L234 56L240 70L246 56L252 70', INK, 2) + T(240, 128, lit ? '燈亮了' : '燈不亮', 17, 'middle', lit ? 'ok' : 'dim');
    if (br) for (let i = 0; i < 9; i++) g += pa(`M${x - 74 + i * 17} ${244 - rnd(i) * 26}l8 -12l10 5l-3 12Z`, INK, 1.5, c); else g += re(x - w / 2, 252 - h, w, h, c, 4, INK) + (MT[s.k][2] ? pa(`M${x - w / 2 + 10} ${252 - h + 7}h${w * .35}`, '#fff', 3) : ''); g += pa(`M130 230L${br ? 156 : x - w / 2} 240M350 230L${br ? 322 : x + w / 2} 240`, INK, 3);
    return svg(g + ln(90, 254, 390, 254, 'dim', 4) + T(240, 282, s.k, 19), 294); },
  say: s => { const [, on, soft] = MT[s.k]; return `${s.k}${on ? '會導電' : '不導電'}。${s.h < 30 ? '再敲敲看。' : soft ? '敲不碎，只會變扁，這叫展性；拉成細線叫延性。' : '一敲就碎，沒有延性和展性。'}${s.k === '石墨' ? '\n石墨是碳做的，是非金屬裡少數會導電的例外。' : ''}` } };

const EL = 'H氫 He氦 Li鋰 Be鈹 B硼 C碳 N氮 O氧 F氟 Ne氖 Na鈉 Mg鎂 Al鋁 Si矽 P磷 S硫 Cl氯 Ar氬 K鉀 Ca鈣 Sc鈧 Ti鈦 V釩 Cr鉻 Mn錳 Fe鐵 Co鈷 Ni鎳 Cu銅 Zn鋅 Ga鎵 Ge鍺 As砷 Se硒 Br溴 Kr氪'.split(' ').map(x => [x.slice(0, -1), x.slice(-1)]);
const pos = z => z === 1 ? [1, 1] : z === 2 ? [1, 18] : z <= 4 ? [2, z - 2] : z <= 10 ? [2, z + 8] : z <= 12 ? [3, z - 10] : z <= 18 ? [3, z] : [4, z - 18], NM = [1, 2, 6, 7, 8, 9, 10, 15, 16, 17, 18, 34, 35, 36], SM = [5, 14, 32, 33];
LABS.table = { t: '在週期表上走一走', d: '原子序一次加 1，看它往哪裡走，什麼時候換行。', s: { z: 11 },
  c: [['z', '原子序', 1, 36, 1, '']],
  todo: [['找到一個鹼金屬（第 1 族的鋰、鈉、鉀）', s => [3, 11, 19].includes(s.z)], ['找到一個鈍氣（第 18 族）', s => [2, 10, 18, 36].includes(s.z)], ['找到和氯同一族的另一個元素', s => [9, 35].includes(s.z)]],
  draw: s => { const [P, G] = pos(s.z); let g = ''; EL.forEach(([a, b], i) => { const z = i + 1, [p, c] = pos(z), x = 12 + (c - 1) * 25.4, y = 118 + (p - 1) * 42, me = z === s.z, k = NM.includes(z) ? mix('c', 45) : SM.includes(z) ? mix('ok', 40) : mix('b', 30); g += re(x, y, 24, 40, me ? v('a') : k, 2, c === G && !s.q ? INK : 'none', 2) + `<text x="${x + 12}" y="${y + 25}" font-size="13.5" text-anchor="middle" style="fill:${me ? '#fff' : INK}">${a}</text>`; });
    const e = EL[s.z - 1]; g += re(150, 8, 84, 92, v('board'), 6, INK) + T(160, 28, s.z, 16, 'start') + T(192, 64, e[0], 34) + T(192, 90, e[1], 18); if (!s.q) g += T(252, 40, `第 ${P} 週期`, 18, 'start') + T(252, 68, `第 ${G} 族`, 18, 'start') + T(252, 94, NM.includes(s.z) ? '非金屬' : SM.includes(s.z) ? '類金屬' : '金屬', 17, 'start', 'dim'); return svg(g + T(12, 306, '藍：金屬　綠：類金屬　黃：非金屬', 15, 'start', 'dim'), 314); },
  say: s => { const [P, G] = pos(s.z), n = EL[s.z - 1][1]; return `${n}在第 ${P} 週期（橫列）、第 ${G} 族（縱行）。同一族的元素化學性質相似。${G === 1 && s.z > 1 ? '\n鹼金屬遇到水反應很劇烈，水溶液是鹼性。' : G === 18 ? '\n鈍氣很難和別的東西反應。' : s.z === 1 ? '\n氫在第 1 族，但它是非金屬，不是鹼金屬。' : ''}`; } };

LABS.atom = { t: '自己組一個原子', d: '質子決定它是誰，中子改變它多重，電子決定它帶不帶電。', s: { p: 3, n: 4, e: 3 },
  c: [['p', '質子（正電）', 1, 18, 1, '個'], ['n', '中子（不帶電）', 0, 22, 1, '個'], ['e', '電子（負電）', 0, 18, 1, '個']],
  todo: [['組出 ⁹Be：4 個質子、5 個中子，而且是電中性', s => s.p === 4 && s.n === 5 && s.e === 4], ['質子不動，只改中子，看元素有沒有變', s => s.p === 4 && s.n !== 5], ['拿走一個電子，看它帶什麼電', s => s.e === s.p - 1]],
  draw: s => { let g = '', x = 160, y = 150, k = 0, left = s.e; const N = s.p + s.n; [54, 90, 126].forEach((r, i) => { const c = [2, 8, 8][i], n = Math.min(left, c); if (i === 0 || left > 0) g += `<circle cx="${x}" cy="${y}" r="${r}" style="fill:none;stroke:var(--line)" stroke-width="2"/>`; for (let j = 0; j < n; j++) { const a = j / n * 6.283 - 1.57 + i * .4; g += ci(x + r * Math.cos(a), y + r * Math.sin(a), 8, v('b'), INK, 1.5) + ln(x + r * Math.cos(a) - 4, y + r * Math.sin(a), x + r * Math.cos(a) + 4, y + r * Math.sin(a), 'board', 2); } left -= n; });
    const sc = Math.min(1, 5.2 / Math.sqrt(N)); for (let i = 0; i < N; i++) { const a = i * 2.4, r = 7.4 * sc * Math.sqrt(i), isP = (i * s.p) % N < s.p; g += ci(x + r * Math.cos(a), y + r * Math.sin(a), 7.5 * sc + 1, isP ? v('a') : mix('dim', 45), INK, 1); }
    const e = EL[s.p - 1], q = s.p - s.e; return svg(g + T(392, 92, e[0], 56) + (s.q ? '' : T(352, 54, N, 20, 'end') + T(352, 104, s.p, 20, 'end') + T(392, 124, e[1], 20)) + ci(330, 170, 8, v('a'), INK, 1) + T(346, 176, `質子 ${s.q ? '' : s.p}`, 17, 'start') + ci(330, 200, 8, mix('dim', 45), INK, 1) + T(346, 206, `中子 ${s.q ? '' : s.n}`, 17, 'start') + ci(330, 230, 8, v('b'), INK, 1) + T(346, 236, `電子 ${s.q ? '' : s.e}`, 17, 'start') + (s.q ? '' : T(330, 272, q ? `帶 ${Math.abs(q)} 個${q > 0 ? '正' : '負'}電` : '電中性', 18, 'start', q ? 'a' : 'ok')), 296); },
  say: s => `原子序 = 質子數 = ${s.p}，所以是${EL[s.p - 1][1]}。質量數 = ${s.p} + ${s.n} = ${s.p + s.n}。\n${s.p === s.e ? '質子和電子一樣多，正負抵銷。' : s.p > s.e ? '電子比質子少，整體帶正電。' : '電子比質子多，整體帶負電。'}（示意圖，真的原子核小得多，也不保證每一種組合都穩定存在。）` };

const MOL = { 'C0H2O0': ['H₂', '氫氣', 1], 'C0H0O2': ['O₂', '氧氣', 1], 'C0H0O3': ['O₃', '臭氧', 1], 'C0H2O1': ['H₂O', '水'], 'C0H2O2': ['H₂O₂', '過氧化氫（雙氧水的溶質）'], 'C1H0O1': ['CO', '一氧化碳'], 'C1H0O2': ['CO₂', '二氧化碳'], 'C1H4O0': ['CH₄', '甲烷（天然氣）'], 'C2H6O1': ['C₂H₆O', '酒精（乙醇）'] };
const LAY = { 'C0H2O0': 'H-14 0 H14 0', 'C0H0O2': 'O-22 0 O22 0', 'C0H0O3': 'O-38 18 O0 -10 O38 18', 'C0H2O1': 'H-32 24 H32 24 O0 -4', 'C0H2O2': 'H-50 -26 H50 26 O-22 0 O22 0', 'C1H0O1': 'O24 0 C-22 0', 'C1H0O2': 'O-46 0 O46 0 C0 0', 'C1H4O0': 'H-34 -28 H34 -28 H-34 28 H34 28 C0 0', 'C2H6O1': 'H-74 0 H-44 -36 H-44 36 H0 -40 H0 40 H78 18 C-44 0 C0 0 O44 0' };
LABS.mol = { t: '動手拼分子', d: '調整原子的數目，拼出真的存在的分子。', s: { C: 0, H: 1, O: 1 },
  c: [['C', '碳原子', 0, 2, 1, '個'], ['H', '氫原子', 0, 6, 1, '個'], ['O', '氧原子', 0, 3, 1, '個']],
  todo: [['拼出水', s => s.C === 0 && s.H === 2 && s.O === 1], ['拼出一種元素的分子（只有一種原子）', s => !!MOL[`C${s.C}H${s.H}O${s.O}`]?.[2]], ['拼出你呼出來的二氧化碳', s => s.C === 1 && s.H === 0 && s.O === 2], ['隱藏版：用到全部三種原子', s => s.C === 2 && s.H === 6 && s.O === 1]],
  draw: s => { const k = `C${s.C}H${s.H}O${s.O}`, m = MOL[k], R = { C: 28, H: 18, O: 26 }, f = { C: '#4a5055', H: '#eef0ee', O: '#d25a4a' }, at = (e, x, y) => ci(x, y, R[e], f[e], '#26282d', 2.5) + `<text x="${x}" y="${y + 7}" font-size="19" text-anchor="middle" style="fill:${e === 'H' ? '#26282d' : '#fff'}">${e}</text>`; let g = '';
    if (m) { const a = LAY[k].match(/[CHO]-?\d+ -?\d+/g); g = a.map(q => { const [x, y] = q.slice(1).split(' ').map(Number); return at(q[0], 240 + x * 1.15, 135 + y * 1.15); }).join(''); } else { let i = 0; for (const e of ['C', 'H', 'O']) for (let j = 0; j < s[e]; j++, i++) g += at(e, 70 + (i % 6) * 68, 80 + Math.floor(i / 6) * 74); }
    return svg(g + (m ? T(240, 250, s.q ? '' : m[0], 32) + T(240, 280, s.q ? '' : m[1], 18) : T(240, 262, '這個組合不是這裡收錄的分子', 17, 'middle', 'dim')), 294); },
  say: s => { const m = MOL[`C${s.C}H${s.H}O${s.O}`], n = [s.C, s.H, s.O].filter(Boolean).length; return m ? `${m[1]}，化學式 ${m[0]}。${m[2] ? '只有一種原子，是元素。' : '不同的原子用固定比例結合，是化合物。'}化學式右下角的數字是原子的個數，1 可以省略。` : n ? '數目差一個，就不是同一種東西。原子要照固定的比例結合。' : '先加幾個原子進來。'; } };
LABS.EL = EL; LABS.pos = pos;
/* 給 labs2.js 用的畫圖工具 */
LABS.kit = { T, ln, re, ci, pa, v, mix, WA, INK, DASH, ar, svg, r1, r2, rnd, flame, axes };
}
