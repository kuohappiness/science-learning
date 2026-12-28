#!/usr/bin/env python3
"""把理化APP的原始檔轉成網站版。用法：python3 tools/build.py <原始檔資料夾>
原始檔和 claude.ai 版共用；這裡只換掉 app.js 最後面的存檔段落，並改成登入後才載入程式。"""
import json, pathlib, re, shutil, sys
if len(sys.argv) != 2: sys.exit(__doc__)
src, out = pathlib.Path(sys.argv[1]), pathlib.Path(__file__).resolve().parent.parent
html, app = (src/'index.html').read_text(), (src/'app.js').read_text()
tags = re.findall(r'<script src="([\w.-]+)"></script>', html)
assert 'app.js' in tags and tags[-1] == 'search-board.js'
block = ''.join(f'<script src="{t}"></script>' for t in tags)
assert html.count(block) == 1
site = {'id': 'junior', 'label': '白板家教　國中理化', 'keys': ['science-2a-v1*'], 'scripts': tags}
html = html.replace(block, f'<script>window.SITE={json.dumps(site, ensure_ascii=False)}</script>\n<script src="config.js"></script><script src="google.js"></script>')
for a, b in (('</style></head>', '</style><link rel="stylesheet" href="google.css"></head>'),
             ('<section id="home">', '<section id="home"><div id="acct"></div>'),
             ('<small id="sync">紀錄存在這台裝置</small>', '<small id="sync" hidden></small>')):
    assert html.count(a) == 1, a
    html = html.replace(a, b)
html, n = re.subn(r'<meta name="claude:search"', '<meta name="description"', html); assert n == 1
start = "(async () => { try {\n  const [db, user] = await Promise.all([window.claude?.use?.('db')"
assert app.count(start) == 1 and app.rstrip().endswith("})();\n}")
hook = r'''/* 網站版的存檔接口，由 google.js 使用。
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
'''
app = app[:app.index(start)] + hook
(out/'index.html').write_text(html); (out/'app.js').write_text(app)
for t in tags:
    if t != 'app.js': shutil.copyfile(src/t, out/t)
for d in ('audio', 'icon'):
    if (out/d).exists(): shutil.rmtree(out/d)
    shutil.copytree(src/d, out/d)
print('ok', len(tags), '個程式')
