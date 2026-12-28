/* 關鍵字搜尋框，做法比照歷史 APP：打字就列出結果，分類別看，點一下直接打開。
   各站共用這個檔（數學、理化、國文國語各放一份，內容相同）。用法：
   SearchBox({ box, hint, kinds, rows, go })
     box    放搜尋框的元素
     hint   框裡的提示字
     kinds  類別 [[代號, 名稱]…]，照這個順序顯示
     rows   函式，回傳所有可以搜尋的資料（或 Promise），第一次搜尋時才會呼叫：
            { k 類別代號, t 標題, x 內文, w 在哪裡, …其他自己要用的 }。只放學生作答前就看得到的字，才不會洩漏答案
     go     點了一筆之後要做的事，收到那一筆資料 */
function SearchBox({ box, hint, kinds, rows, go }) {
  if (!document.getElementById('sb-css')) document.head.append(Object.assign(document.createElement('style'), { id: 'sb-css', textContent: `
.sb{--b:var(--board,var(--surface));--d:var(--dim,var(--muted));--s:var(--soft,var(--surface-2));--m:var(--hit,var(--hl));--a:var(--act,var(--accent));--o:var(--onact,var(--on));position:relative;margin:0 0 16px;z-index:4}
.sb input{width:100%;min-height:48px;font:inherit;font-size:17px;padding:8px 52px 8px 16px;border:1.5px solid var(--line);border-radius:12px;background:var(--b);color:var(--ink)}
.sb input::placeholder{color:var(--d);opacity:1}
.sb-x{position:absolute;right:2px;top:2px;width:44px;height:44px;min-height:0;padding:0;border:0;background:none;color:var(--d);font-size:17px}
.sb-r{position:absolute;left:0;right:0;top:calc(100% + 6px);max-height:min(66vh,560px);overflow-y:auto;overscroll-behavior:contain;background:var(--b);border:1.5px solid var(--line);border-radius:12px;box-shadow:0 10px 30px #0003;padding:0 8px 8px}
.sb-k{display:flex;flex-wrap:wrap;gap:6px;position:sticky;top:0;background:var(--b);padding:10px 4px 8px;z-index:1}
.sb-k button{min-height:44px;padding:4px 14px;border:1.5px solid var(--line);border-radius:10px;background:none;color:var(--ink);font-size:16px}.sb-k button[aria-pressed=true]{background:var(--a);color:var(--o);border-color:var(--a);font-weight:700}.sb-k button:disabled{opacity:.45}.sb-k span{margin-left:6px;font-variant-numeric:tabular-nums}
.sb-h{display:block;width:100%;min-height:48px;text-align:left;border:0;border-top:1px solid var(--line);border-radius:0;background:none;color:var(--ink);padding:10px 8px;line-height:1.55}.sb-h:hover,.sb-h.on{background:var(--s)}
.sb-h b,.sb-h small,.sb-h i{display:block;overflow-wrap:anywhere}.sb-h b{font-size:17px;font-weight:700}.sb-h small{font-size:14px;color:var(--d)}.sb-h i{font-style:normal;font-size:15px}
.sb mark{background:var(--m);color:inherit;border-radius:3px}.sb-n{margin:0;padding:12px 8px;color:var(--d);font-size:15px}` }));
  const MAX = 60, el = (t, c, x) => { const e = document.createElement(t); if (c) e.className = c; if (x != null) e.textContent = x; return e; };
  /* 比對用的字：全形轉半形、不分大小寫、台＝臺、忽略空格。at 記住每個字在原文的位置，標色時要用。
     注音的聲調符號不轉，不然「˙」會被拆開 */
  const fold = s => { let out = ''; const at = []; for (let i = 0; i < s.length; i++) { const c = s[i]; if (/\s/.test(c)) continue;
    const n = /[\u02b0-\u02ff]/.test(c) ? c : c.normalize('NFKC').toLowerCase().replace(/台/g, '臺').replace(/[−–—]/g, '-'); for (const u of n) { if (u === ' ') continue; out += u; for (let j = 0; j < u.length; j++) at.push(i); } } return { s: out, at }; };
  const inp = el('input'), clr = el('button', 'sb-x', '✕'), res = el('div', 'sb-r');
  Object.assign(inp, { type: 'text', autocomplete: 'off', enterKeyHint: 'search', placeholder: hint }); inp.setAttribute('aria-label', hint);
  clr.type = 'button'; clr.setAttribute('aria-label', '清除搜尋'); clr.hidden = res.hidden = true; box.classList.add('sb'); box.setAttribute('role', 'search'); box.append(inp, clr, res);
  let data = null, loading = null, terms = [], hits = {}, kind = '', picked = '', sel = -1, timer;
  const load = () => loading ||= Promise.resolve().then(rows).then(a => { data = a.map(r => ({ r, t: fold(r.t).s, x: fold(r.x || '').s, w: fold(r.w || '').s })); }).catch(e => { loading = null; throw e; });
  const ranges = text => { const f = fold(text), out = []; for (const w of terms) for (let i = f.s.indexOf(w); i >= 0; i = f.s.indexOf(w, i + w.length)) out.push([f.at[i], f.at[i + w.length - 1] + 1]);
    return out.sort((a, b) => a[0] - b[0]).reduce((o, r) => { const l = o.at(-1); if (l && r[0] <= l[1]) l[1] = Math.max(l[1], r[1]); else o.push(r); return o; }, []); };
  const mark = (e, text) => { let p = 0; for (const [a, b] of ranges(text)) { e.append(text.slice(p, a), el('mark', '', text.slice(a, b))); p = b; } e.append(text.slice(p)); return e; };
  const snip = text => { const r = ranges(text)[0], a = r && r[0] > 34 ? r[0] - 24 : 0, b = Math.min(text.length, a + 90); return (a ? '…' : '') + text.slice(a, b) + (b < text.length ? '…' : ''); };
  const find = k => data.map((d, i) => { if (d.r.k !== k) return null; let n = 0; for (const w of terms) { const a = d.t.indexOf(w), m = (a === 0 ? 10 : a > 0 ? 8 : 0) + (d.x.includes(w) ? 3 : 0) + (d.w.includes(w) ? 1 : 0); if (!m) return null; n += m; }
    if (d.t === terms.join('')) n += 20; return { r: d.r, n, i }; }).filter(Boolean).sort((a, b) => b.n - a.n || a.i - b.i).map(h => h.r);
  const note = t => { hits = {}; sel = -1; res.replaceChildren(el('p', 'sb-n', t)); res.hidden = false; };
  async function run() {
    const v = inp.value.trim(); clr.hidden = !inp.value; terms = [...new Set(v.split(/\s+/).map(w => fold(w).s).filter(Boolean))];
    if (!terms.length) { res.hidden = true; picked = ''; return; }
    if (!data) { note('正在準備搜尋…'); try { await load(); } catch (e) { console.error(e); return note('課程沒有讀取完整，請檢查網路後再試一次。'); } if (v !== inp.value.trim()) return; }
    for (const [k] of kinds) hits[k] = find(k);
    kind = hits[picked]?.length ? picked : (kinds.find(([k]) => hits[k].length) || kinds[0])[0]; draw();
  }
  function draw() {
    sel = -1; const H = hits[kind], bar = el('div', 'sb-k'); res.hidden = false; res.scrollTop = 0;
    if (!kinds.some(([k]) => hits[k].length)) return note(`找不到「${inp.value.trim()}」。試試較短的關鍵字，或換個說法。`);
    for (const [k, name] of kinds) { const b = el('button', '', name); b.type = 'button'; b.append(el('span', '', hits[k].length)); b.disabled = !hits[k].length; b.setAttribute('aria-pressed', k === kind); b.onclick = e => { e.stopPropagation(); kind = picked = k; draw(); }; bar.append(b); }
    res.replaceChildren(bar); if (H.length > MAX) res.append(el('p', 'sb-n', `先列出最相關的 ${MAX} 筆，多打一個詞可以縮小範圍。`));
    H.slice(0, MAX).forEach(r => { const b = el('button', 'sb-h'); b.type = 'button'; b.append(mark(el('b'), r.t), mark(el('small'), r.w || '')); if (r.x) b.append(mark(el('i'), snip(r.x))); b.onclick = () => open(r); res.append(b); });
  }
  const open = r => { res.hidden = true; inp.blur(); go(r); };
  const move = d => { const b = [...res.querySelectorAll('.sb-h')]; if (!b.length) return; sel = Math.max(0, Math.min(b.length - 1, sel + d)); b.forEach((e, i) => e.classList.toggle('on', i === sel)); b[sel].scrollIntoView({ block: 'nearest' }); };
  /* 注音選字時先不搜尋，選好字才找 */
  const later = () => { clearTimeout(timer); timer = setTimeout(run, 150); };
  inp.addEventListener('input', e => { if (!e.isComposing) later(); }); inp.addEventListener('compositionend', later);
  inp.addEventListener('focus', () => { load().catch(() => {}); if (inp.value.trim() && res.hidden) run(); });
  inp.addEventListener('keydown', async e => { if (e.isComposing) return;
    if (e.key === 'ArrowDown' || e.key === 'ArrowUp') { if (!res.hidden) { e.preventDefault(); move(e.key === 'ArrowDown' ? 1 : -1); } }
    else if (e.key === 'Escape') res.hidden = true;
    else if (e.key === 'Enter') { e.preventDefault(); clearTimeout(timer); const i = res.hidden ? -1 : sel; if (i < 0) await run(); const r = !res.hidden && hits[kind]?.[Math.max(0, i)]; if (r) open(r); } });
  clr.onclick = () => { inp.value = ''; run(); inp.focus(); };
  document.addEventListener('click', e => { if (!box.contains(e.target)) res.hidden = true; });
}
