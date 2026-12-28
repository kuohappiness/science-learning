/* 共用工具。SK 是觀念清單，每個觀念有一題教學（TEACH）和一個出題器（gen）。
   pre 是答錯時要退回的前一步；sec 是預估作答秒數，用來安排考前複習。 */
const R = (a, b) => a + Math.floor(Math.random() * (b - a + 1)), pick = a => a[R(0, a.length - 1)];
const shuf = a => { a = [...a]; for (let i = a.length - 1; i > 0; i--) { const j = R(0, i); [a[i], a[j]] = [a[j], a[i]]; } return a; };
const key = v => typeof v === 'string' ? v : String(+(+v).toFixed(6));
const LESSONS = [], SK = {}, TEACH = {};
/* 冊別清單。之後加二下、三上，就在這裡加一冊 */
const BOOKS = [{ id: '2a', name: '二上', chaps: { 1: '基本測量', 2: '物質的世界', 3: '波動與聲音', 4: '光', 5: '溫度與熱', 6: '探索物質組成' }, secs: [
  ['1-1', '長度與體積'], ['1-2', '質量與密度'], ['2-1', '認識物質'], ['2-2', '水溶液'], ['2-3', '空氣的組成'], ['3-1', '波的傳播'], ['3-2', '聲波與回聲'], ['3-4', '多變的聲音'],
  ['4-1', '光的傳播'], ['4-2', '反射與面鏡'], ['4-3', '折射與透鏡'], ['4-4', '光學儀器'], ['4-5', '光與顏色'], ['5-1', '溫度與溫度計'], ['5-2', '熱量與比熱'], ['5-3', '熱對物質的影響'], ['5-4', '熱的傳播'],
  ['6-1', '元素的探索'], ['6-2', '元素週期表'], ['6-3', '原子的結構'], ['6-4', '分子與化學式']] }];
const bkOf = c => c.split('/')[0], secOf = c => c.split('/')[1];

const D2 = n => Math.round(n * 100) / 100;
/* 錯誤說明：先放的優先，跟正解一樣的自動拿掉 */
const no = (a, list) => { const o = {}; for (const [v, t] of list) { const k = key(v); if (k !== key(a) && !(k in o)) o[k] = t; } return o; };
const num = (p, a, unit, wrong, ok, hint, x = {}) => ({ p, kind: 'num', a, unit, no: no(a, wrong), ok, hint: [].concat(hint), show: M(a) + (unit ? ' ' + unit : ''), ...x });
/* opts：[文字, 錯誤說明]，沒有說明的是正解。x.sort：照 ①②③ 的順序排，給看圖選編號的題目用 */
const opt = (p, opts, ok, hint, x = {}) => { const o = x.keep ? opts : x.sort ? [...opts].sort((a, b) => a[0] < b[0] ? -1 : 1) : shuf(opts), a = o.findIndex(i => !i[1]); return { p, kind: 'opt', opts: o.map(i => i[0]), a, no: Object.fromEntries(o.map((i, k) => [k, i[1]]).filter(i => i[1])), ok, hint: [].concat(hint), show: o[a][0], ...x }; };
/* 白板上的實驗：V 可以拉，P 是出題用的靜態圖（不顯示答案） */
const V = (id, s = {}) => ({ t: 'lab', id, s }), P = (id, s = {}) => ({ t: 'pic', id, s: { ...s, q: 1 } });
/* 題庫：每題 [題目, 正解, [[錯的選項, 為什麼錯]…], 說明, 提示, 其他] */
const B = (...items) => { const mk = ([p, r, w, ok, hint, x]) => opt(p, [[r], ...w], ok, hint, x), g = () => mk(pick(items)); g.first = () => mk(items[0]); return g; };
/* 分類題：groups 是 [問法, [[東西, 說明]…]]，正解從一組挑，錯的從其他組挑 */
const C = (hint, ...groups) => { const mk = (g, i, w) => opt(`下面哪一個${groups[g][0]}？`, [[groups[g][1][i][0]], ...w], `「${groups[g][1][i][0]}」：${groups[g][1][i][1]}`, hint), oth = g => groups.flatMap((x, i) => i === g ? [] : x[1]);
  const gen = () => { const g = R(0, groups.length - 1); return mk(g, R(0, groups[g][1].length - 1), shuf(oth(g)).slice(0, 3)); }; gen.first = () => mk(0, 0, oth(0).slice(0, 3)); return gen; };
/* def：代號、名稱、前一步、秒數、是不是進階、出題器、教練的開場、教學題的白板（q 可以指定教學題） */
const def = (id, name, pre, sec, adv, gen, say, T = {}) => { SK[id] = { id, name, pre, sec, adv, gen }; const { q, ...o } = T; TEACH[id] = { ...(q || (gen.first || gen)()), say, ...o }; };
const lesson = (ch, id, title, note, lab, base, adv) => LESSONS.push({ bk: '2a', ch, at: '2a/' + ch, id, title, note, lab, base, adv });
const make = (id, seen = []) => { let q, n = 0; do { q = SK[id].gen(); q.u = q.p + '|' + q.show; } while (seen.includes(q.u) && ++n < 20); return { ...q, sk: id }; };
