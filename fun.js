/* 兩種外觀。素面版照原來的樣子；活潑版多了貓的表情、會看情況的回話、過關笑話和謎語。
   app.js 只呼叫 FUN 裡的函式；笑話在 jokes.js。畫面上的字都用 textContent 放進去。 */
const FUN = (() => {
/* 回話：先看學生剛才的情況，再從那一組輪流挑。說的都是真的發生的事，不誇張、不哄小孩。新增句子直接加在後面 */
const LINES = {
  one: ['這題你自己走完的。', '一次就對，我準備的話都用不到了。', '乾淨俐落。', '我偷偷驗算過，跟你一樣。', '對，而且沒有繞路。', '這個觀念開始聽你的話了。', '好，這題可以劃掉了。', '你剛剛的想法是對的，記住那個感覺。'],
  exam: ['驗收題沒有提示，這分是你自己拿的。', '沒有人幫忙，還是對了。這個觀念是你的了。', '考場上就是這種感覺，你剛剛過了一次。', '驗收題也沒攔住你。'],
  hint: ['提示只講了一半，另一半是你補的。', '知道什麼時候要看提示，也是一種實力。', '我只指了方向，路是你走的。', '有看提示沒關係，下次就少看一行。'],
  back: ['剛才卡住的就是這種題，現在過了。', '剛才它贏，這次你贏，一比一。', '換了數字，這次沒有騙到你。', '你回頭把它補起來了。很多人會直接跳過。'],
  run: ['連對三題，手感來了。', '三題連過。我先去喝口水，你繼續。', '又是三題。題目開始有點怕你了。', '連對三題。這不是運氣，運氣沒有這麼穩。'],
  slow: ['這題花了點時間，但是你沒有放掉它。', '想得久不等於不會，你剛剛證明了。', '慢慢想出來的，通常記得比較久。'],
  know: ['我看得出這個答案怎麼來的，只差一個地方。', '這個錯很有名，很多人都踩過。', '方向有對，中間有個彎轉錯了。', '這題就是設計來騙人的，我們把它拆開看。'],
  lost: ['先別擦掉，留著對照，就看得出差在哪。', '這題沒抓到很正常，我們從頭來一次。', '錯在這裡比錯在考卷上划算。', '沒事，現在錯是免費的。'],
  twice: ['又是它。那我們走慢一點，把步子切小。', '同一種題錯兩次，表示我們找到真正要補的地方了。', '煩的話先深呼吸一次，它不會跑掉，我也不會。'],
  skip: ['會說「我不會」很省時間，我直接講。', '好，換我來。你先看，下一題再換你。', '不會就先看懂，這也算進度。', '可以，這題我示範。']
};
const at = {}, line = k => { const a = LINES[k]; at[k] = at[k] == null ? R(0, a.length - 1) : (at[k] + 1) % a.length; return a[at[k]]; };
/* 答完一題後說哪一句，沒有要說就回傳空字串。st 是目前的狀態，sec 是花的秒數 */
function cheer(st, q, right, v, sec) {
  const miss = st.miss ||= {}, had = miss[q.sk] || 0; st.spent = (st.spent || 0) + Math.min(240, sec);
  if (!right) { st.run = 0; st.bad = (st.bad || 0) + 1; miss[q.sk] = had + 1; return line(v === null ? 'skip' : had ? 'twice' : q.no[key(v)] ? 'know' : 'lost'); }
  const helped = st.alt > 0; st.run = helped ? 0 : (st.run || 0) + 1;
  if (had) { miss[q.sk] = 0; return line('back'); }
  if (helped) return line('hint'); if (st.run % 3 === 0) return line('run'); if (sec > Math.max(120, SK[q.sk].sec * 2)) return line('slow');
  if (st.kind === 'exam') return line('exam');
  /* 普通答對時隔一題才說，每題都誇就不像真的了 */
  return (st.hush = !st.hush) ? line('one') : '';
}
/* 過關時說的話：用這一課真實的錯題數和時間 */
function done(st) {
  const n = st.bad || 0, m = Math.round((st.spent || 0) / 60);
  if (n >= 5) return `這一課錯了 ${n} 次，你還是把它走完了。這比一次就對更難。`;
  if (n) return `中間錯了 ${n} 次，每一次都補回來了。`;
  return m >= 10 ? `專心了 ${m} 分鐘，一題都沒錯。站起來走一走吧。` : '從頭到尾沒有錯。要炫耀的話，我可以作證。';
}
function reviewed(n, ok) { return ok === n ? '全對。今天可以理直氣壯地休息了。' : ok / n >= .7 ? '大部分都穩了，剩下的已經知道是哪幾個，這就是複習的目的。' : '今天錯的這些，都是考試前先找到的。先找到就賺到。'; }
/* 首頁的招呼：看時間、多久沒來、還有幾個觀念沒補好 */
function hello(keep, weak, now = new Date()) {
  const h = now.getHours(), days = keep.last ? Math.floor((now - keep.last) / 864e5) : 0;
  if (h >= 23 || h < 5) return '很晚了。想練的話挑一課就好，進度會留著，睡覺比較重要。';
  if (!keep.last) return '挑一課開始吧。答錯沒關係，我會帶你退一步再走。';
  if (days >= 3) return `${days} 天沒見。進度都還在，從上次的地方接著就好。`;
  if (weak) return `有 ${weak} 個觀念還沒補好。不用一次補完，今天挑一個就好。`;
  return '錯過的都補好了。今天想往前走，還是休息，都可以。';
}

/* 謎語：[題目, 猜什麼, 選項, 第幾個是答案, 猜錯的提示, 猜對的說明]。WORD 是猜理化名詞，BRAIN 是動腦題；兩種輪流出 */
const WORD = [
  ['吃飽了，也跟弟弟和好了。', ['飽和', '溶解', '熱平衡'], 0, '取「吃飽」和「和好」各一個字。', '吃飽又和好，就是「飽和」。'],
  ['姓金的一家人。', ['合金', '金屬', '非金屬'], 1, '一家人也叫「家屬」。', '金家的家屬，就是「金屬」。'],
  ['媽媽在樓下叫，你應了一句。', ['噪音', '音調', '回聲'], 2, '你「回」了一「聲」。', '回了一聲，就是「回聲」。'],
  ['早餐被弟弟吃掉，全身都在生氣。', ['氣體', '液體', '固體'], 0, '氣的是整個身體。', '生氣的身體，就是「氣體」。'],
  ['健身三年，練得非常結實。', ['晶體', '固體', '液體'], 1, '身體很堅「固」。', '堅固的身體，就是「固體」。'],
  ['兩個人都說自己那邊的天氣比較燙。', ['比熱', '輻射', '沸點'], 0, '他們在「比」什麼？', '比誰熱，就是「比熱」。'],
  ['值日生每七天輪一次。', ['頻率', '週期', '族'], 1, '固定時間重複一次叫什麼？', '固定一段時間輪一次，就是「週期」。'],
  ['兩邊的人潮迎面走過。', ['傳導', '對流', '輻射'], 1, '兩股人「流」，面「對」面。', '相對的人流，就是「對流」。'],
  ['把糖果分給每一個孩子。', ['分子', '電子', '原子'], 0, '「分」給孩「子」。', '分給孩子，就是「分子」。'],
  ['搞了半天，他是原來那個兒子。', ['中子', '質子', '原子'], 2, '「原」來的兒「子」。', '原來的兒子，就是「原子」。'],
  ['量一量，這件事有多祕密。', ['濃度', '密度', '溫度'], 1, '祕密的程度。', '祕密的程度，就是「密度」。'],
  ['聽力考試，全班只有我沒聽到題目。', ['聲納', '音色', '超聲波'], 2, '人聽不到的聲音叫什麼？', '人聽不到的，就是「超聲波」。（老師說這個理由不成立。）']
];
const BRAIN = [
  ['杯子裡的水剛好全滿，上面浮著一塊冰。冰完全熔化後，水會溢出來嗎？', ['會', '不會', '水面會下降'], 1, '冰露出水面的那一塊，熔化後會變成多少水？', '冰變成水後體積變小，剛好填滿它原來在水面下占的位置。'],
  ['跑步比賽，你超過了第二名。你現在是第幾名？', ['第一名', '第二名', '第三名'], 1, '你站到的是誰的位置？', '你換到第二名的位置，第一名還在前面。'],
  ['夏天很熱，把冰箱門一直開著，房間最後會怎樣？', ['變涼', '變熱', '沒有變化'], 1, '冰箱把裡面的熱搬到哪裡去了？', '冰箱把熱搬到背後放出來，馬達自己也會發熱，房間反而更熱。'],
  ['池塘的浮萍每天變成兩倍，第 30 天長滿整個池塘。第幾天長到一半？', ['第 15 天', '第 20 天', '第 29 天'], 2, '從最後一天倒著想回去。', '每天變兩倍，長滿的前一天就是一半。'],
  ['在月球上，羽毛和鐵鎚從同樣高度同時放手。誰先落地？', ['鐵鎚', '羽毛', '同時'], 2, '羽毛在地球上掉得慢，是被什麼擋住？', '月球沒有空氣阻力，兩個同時落地。1971 年真的有太空人試過。'],
  ['5 台機器 5 分鐘做 5 個零件。100 台機器做 100 個，要幾分鐘？', ['5 分鐘', '20 分鐘', '100 分鐘'], 0, '先想：一台機器做一個要多久？', '一台做一個要 5 分鐘，100 台同時做，還是 5 分鐘。'],
  ['1 公斤的鐵和 1 公斤的棉花，誰比較重？', ['鐵', '棉花', '一樣重'], 2, '再看一次題目裡的數字。', '都是 1 公斤。棉花只是比較大一包。'],
  ['蝸牛在 10 公尺深的井底，白天爬 3 公尺，晚上滑下 2 公尺。第幾天爬出來？', ['第 8 天', '第 9 天', '第 10 天'], 0, '爬出井口那天，晚上還會滑下去嗎？', '7 天後在 7 公尺高的地方，第 8 天白天再爬 3 公尺就出來了。'],
  ['黑白兩隻貓都躲在完全沒有光的房間裡。你先看到哪一隻？', ['白貓', '黑貓', '都看不到'], 2, '要看見東西，需要什麼進到眼睛？', '沒有光可以反射，什麼都看不到。'],
  ['一條繩子對摺 3 次，從正中間剪一刀，變成幾段？', ['8 段', '9 段', '16 段'], 1, '先試對摺 1 次剪一刀，是 3 段。', '對摺 3 次有 8 層，等於把繩子剪了 8 刀，變成 9 段。'],
  ['班上隨便找 23 個人，有兩個人生日同一天的機率大約是多少？', ['不到 10%', '大約 25%', '超過 50%'], 2, '23 個人可以配成很多對，不只 22 對。', '23 人可以配成 253 對，算出來大約 50.7%。'],
  ['三個箱子分別裝蘋果、橘子、混合，但是標籤全部貼錯。最少拿出幾顆水果，就能知道每一箱裝什麼？', ['1 顆', '2 顆', '3 顆'], 0, '從標「混合」的那一箱拿。它一定不是混合。', '標「混合」的箱子只裝一種，拿 1 顆就知道，另外兩箱跟著推出來。']
];
const RID = []; for (let i = 0; i < Math.max(WORD.length, BRAIN.length); i++) { if (WORD[i]) RID.push([WORD[i][0], '猜一個理化名詞', ...WORD[i].slice(1)]); if (BRAIN[i]) RID.push([BRAIN[i][0], '動腦題', ...BRAIN[i].slice(1)]); }

/* 貓的表情：joy 答對、think 一起想，其他是平常的樣子 */
function cat(box, m) {
  const joy = m === 'joy', th = m === 'think', x = th ? 0 : 2, y = th ? 54 : 55;
  const eye = joy ? '<path d="M28 59q7-9 14 0M58 59q7-9 14 0" fill="none" stroke="#26282d" stroke-width="3.5" stroke-linecap="round"/>' : `<circle cx="35" cy="57" r="5"/><circle cx="65" cy="57" r="5"/><circle cx="${35 + x}" cy="${y}" r="1.6" fill="#fff"/><circle cx="${65 + x}" cy="${y}" r="1.6" fill="#fff"/>`;
  const mouth = joy ? '<path d="M41 70q9 13 18 0z" fill="#8d3b34" stroke="#26282d" stroke-width="2" stroke-linejoin="round"/>' : th ? '<path d="M45 74h9" stroke="#26282d" stroke-width="2.5" stroke-linecap="round"/><path d="M72 97q-3-16 8-17 9 0 8 12z" fill="#dcb482" stroke="#26282d" stroke-width="2.5"/>' : '<path d="M50 69q-6 8-11 2M50 69q6 8 11 2" fill="none" stroke="#26282d" stroke-width="2" stroke-linecap="round"/>';
  box.innerHTML = `<path d="M16 50L17 10l26 18zM84 50l-1-40-26 18z" fill="#cfa06a" stroke="#26282d" stroke-width="2.5" stroke-linejoin="round"/><path d="M22 34l1-13 11 9zM78 34l-1-13-11 9z" fill="#f4a9a0"/><ellipse cx="50" cy="56" rx="38" ry="34" fill="#dcb482" stroke="#26282d" stroke-width="2.5"/><ellipse cx="50" cy="69" rx="19" ry="14" fill="#fff3df"/>${eye}<g fill="#cfe3ea" fill-opacity=".45" stroke="#3d6275" stroke-width="3"><circle cx="35" cy="57" r="13"/><circle cx="65" cy="57" r="13"/><path d="M48 55q2-2 4 0M22 54l-8-4M78 54l8-4" fill="none"/></g><path d="M46 64h8l-4 5z" fill="#c5604f"/>${mouth}<path d="M12 62l15 3M12 72l15-2M88 62l-15 3M88 72l-15-2" fill="none" stroke="#26282d" stroke-width="2" stroke-linecap="round"/>`;
}

/* 過關卡片。keep 是存進紀錄的計數，讓通用的笑話和謎語輪完一遍才重複 */
const el = (t, c, x) => { const e = document.createElement(t); if (c) e.className = c; if (x != null) e.textContent = x; return e; };
const btn = (p, c, x, f) => { const b = el('button', c, x); b.type = 'button'; b.onclick = f; p.append(b); return b; };
const turn = (keep, k, a) => { const i = keep[k] || 0; keep[k] = i + 1; return a[i % a.length]; };
/* own：基礎第一次過關，這一課有自己的笑話就先用；full：這一節的基礎都過關了，多一題謎語。
   笑話先出現前半段，按一下才看到笑點 */
function gift(E, id, own, full, keep, save) {
  const box = el('div', 'gift'), p = el('p'), end = el('p', 'q'), row = el('div', 'two'); end.setAttribute('aria-live', 'polite'); E.append(box);
  const buttons = open => { row.replaceChildren(); if (!open) return btn(row, 'go', /？$/.test(p.textContent) ? '答案是？' : '然後呢？', () => { end.textContent = tail; buttons(true).focus({ preventScroll: true }); });
    const b = btn(row, 'line', '再聽一則', () => tell(turn(keep, 'jk', JOKES.any))); if (full) btn(row, 'line', '這一節全過了，猜一題', () => riddle(box, keep, save)); return b; };
  let tail; const tell = s => { [p.textContent, tail] = s.split('|'); end.textContent = ''; save(); return buttons(!tail); };
  box.append(el('b', '', '休息一下'), p, end, row); tell(own && JOKES.byLesson[id] || turn(keep, 'jk', JOKES.any));
}
function riddle(box, keep, save) {
  const q = turn(keep, 'rd', RID), row = el('div', 'two'), say = el('p'), end = el('div', 'two'); save(); say.setAttribute('aria-live', 'polite');
  box.replaceChildren(el('b', '', q[1]), el('p', 'q', q[0]), row, say, end);
  /* 選項的順序每次重排 */
  q[2].map((x, i) => [x, i]).sort(() => Math.random() - .5).forEach(([x, i]) => { const b = btn(row, 'opt', x, () => { if (i === q[3]) { say.textContent = '答對了。' + q[5]; [...row.children].forEach(o => o.disabled = o !== b); b.classList.add('yes'); } else { b.disabled = true; say.textContent = '不是這個。' + q[4]; } }); });
  btn(end, 'line', '換一題', () => riddle(box, keep, save));
}
return { cheer, done, reviewed, hello, cat, gift, LINES, RID };
})();
