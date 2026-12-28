/* 白板家教（國中數學、國小數學、國中理化）的搜尋內容。搜尋框本身在 search.js。
   資料直接取自 LESSONS、SK、TEACH，新增課程後不用改這裡。
   app.js 要提供 window.FIND：card(課) 回首頁看那一課、step(課, 難度, 觀念) 從那個觀念開始上；理化另有 lab(課)、hook(課)。 */
{
  const flat = s => String(s ?? '').replace(/\\f\{([^}]*)\}\{([^}]*)\}/g, ' $1/$2').replace(/\s+/g, ' ').trim(), has = f => { try { return !!f(); } catch { return false; } };
  const byBook = has(() => BOOKS), labs = has(() => LABS), hooks = has(() => HOOKS);
  const gr = id => '四五六'['456'.indexOf(id[0])] + (id.split('-')[0].endsWith('b') ? '下' : '上'), no = id => id.replace(/^(\d)-/, '$1a-').split('-').map((x, i) => i ? x.padStart(2, '0') : x).join('-');
  const where = l => { if (byBook) { const b = BOOKS.find(b => b.id === l.bk); return `${b.name} ${l.ch} ${b.secs.find(s => s[0] === l.ch)[1]}`; } return `${gr(l.ch)} 第 ${l.ch.split('-')[1]} 單元 ${UNITS.find(u => u[0] === l.ch)[1]}`; };
  const chap = l => byBook ? BOOKS.find(b => b.id === l.bk).chaps[l.ch[0]] : '';
  /* 選項照字的順序排，才看不出哪個是答案 */
  const opts = q => q.kind === 'opt' ? [...q.opts].map(flat).sort().join('／') : '';
  const rows = () => {
    const out = [], seen = new Set(), L = byBook ? LESSONS : [...LESSONS].sort((a, b) => no(a.ch) < no(b.ch) ? -1 : no(a.ch) > no(b.ch) ? 1 : 0);
    for (const l of L) { const w = where(l); out.push({ k: 'les', t: flat(l.title), x: flat(l.note), w: [w, chap(l)].filter(Boolean).join('　'), id: l.id });
      if (labs) { const b = LABS[l.lab]; out.push({ k: 'lab', t: flat(b.t), x: flat([b.d, '可以調整：' + b.c.map(c => c[1]).join('、'), ...b.todo.map(t => t[0])].join('　')), w: `${w}　${flat(l.title)}`, id: l.id }); }
      if (hooks && HOOKS[l.id]) out.push({ k: 'hook', t: flat(HOOKS[l.id].t), x: flat(HOOKS[l.id].q), w: `${w}　${flat(l.title)}`, id: l.id }); }
    for (const l of L) for (const lv of ['base', 'adv']) for (const s of l[lv]) { if (seen.has(s)) continue; seen.add(s);
      const q = TEACH[s], at = { w: `${where(l)}　${flat(l.title)}（${lv === 'base' ? '基礎' : '進階'}）`, id: l.id, lv, s };
      out.push({ k: 'sk', t: flat(SK[s].name), x: flat([].concat(q.say || []).join('　')), ...at }, { k: 'qu', t: flat(q.p), x: opts(q), ...at }); }
    return out;
  };
  const box = document.createElement('div'), home = document.getElementById('home'), acct = document.getElementById('acct'); acct ? acct.after(box) : home.prepend(box);
  SearchBox({ box, hint: labs ? '搜尋課程、實驗、觀念、題目' : '搜尋課程、觀念、題目', kinds: [['les', '課程'], ...(labs ? [['lab', '實驗']] : []), ...(hooks ? [['hook', '生活問題']] : []), ['sk', '觀念'], ['qu', '題目']], rows,
    go: r => r.k === 'les' ? FIND.card(r.id) : r.k === 'lab' || r.k === 'hook' ? FIND[r.k](r.id) : FIND.step(r.id, r.lv, r.s) });
}
