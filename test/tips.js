// 開場實驗的每個按鈕：按下去要說該看哪裡（畫面和旁白都要有），每一句也都要說得到。NODE_PATH=$(npm root -g) node test/tips.js <原始檔資料夾> [截圖資料夾]
const {chromium}=require('playwright'),http=require('http'),fs=require('fs'),path=require('path');
const [root,shots]=process.argv.slice(2),T={'.html':'text/html','.js':'text/javascript','.mp3':'audio/mpeg','.svg':'image/svg+xml','.png':'image/png'};
const QUIET=/^(停一下|重來|重新實驗|縮回去|重設|蓋回去|停止加熱|手拿開|圖固定|慢動作|正常速度|慢慢重播|暫停|播放|停止造波|再聽一次|看重點|去實驗|從頭再玩|玩下一個|打開旁白|關掉旁白|\d\. |[−＋]$)/;
const srv=http.createServer((q,r)=>{let p=path.join(root,decodeURIComponent(q.url.split(/[?#]/)[0]));if(p.endsWith('/'))p+='index.html';fs.readFile(p,(e,b)=>{r.writeHead(e?404:200,{'content-type':T[path.extname(p)]||'text/plain'});r.end(b)})}).listen(0);
(async()=>{const b=await chromium.launch(),errs=[],open=async o=>{const p=await(await b.newContext(o)).newPage();p.setDefaultTimeout(5000);await p.route(/googleapis|gstatic/,r=>r.abort());await p.goto(`http://localhost:${srv.address().port}/`);return p};
  const ids=await(await open({})).evaluate(()=>Object.keys(TIPS));let n=0;
  await Promise.all(ids.map(async id=>{const bad=x=>errs.push(`${id}：${x}`);try{const p=await open({viewport:{width:375,height:800}}),mp=[];p.on('pageerror',e=>bad(e.message));p.on('request',r=>{const k=r.url().match(/h-\w+-(\w+)\.mp3/)?.[1];if(k)mp.push(k)});p.on('response',r=>r.status()>=400&&bad('讀不到 '+r.url()));
    await p.evaluate(()=>localStorage.setItem('science-2a-v1-mute','0'));await p.reload();await p.evaluate(id=>FIND.hook(id),id);const tab=p.locator('#hook .tabs .chip');await tab.nth(await p.evaluate(id=>HOOKS[id].go?2:1,id)).click();
    const said=new Set(),want=await p.evaluate(id=>TIPS[id].map(x=>x[1]),id),steps=await p.evaluate(id=>HOOKS[id].lab.steps?.length||0,id);if(id==='mirror')await p.locator('#hook input').first().fill('80');
    const list=()=>p.locator('#hook .lg button:not([disabled])').evaluateAll(l=>l.map(e=>e.closest('.look')?'再聽一次':e.textContent));
    const press=async x=>{const q=p.locator('#hook .lg').getByRole('button',{name:x,exact:true}).first();if(await q.count()===0)return;const on=await q.getAttribute('aria-pressed'),was=mp.length;await q.evaluate(e=>e.click());const now=await q.count()?await q.getAttribute('aria-pressed'):null;
      if(on==='true'&&now==='false')return press(x);const t=await p.locator('#hook .look p').innerText(),i=want.indexOf(t);for(let k=0;k<20&&mp.length===was;k++)await p.waitForTimeout(25);const f=mp[was];if(i<0)return bad(`「${x}」沒有說明`);if(!/^b/.test(f||''))return bad(`「${x}」沒有旁白，先唸了 ${f}`);if(want[+f.slice(1)-1]!==t)bad(`「${x}」畫面和旁白不同`);said.add(t);n++};
    // 換了選項會出現新的按鈕，所以每個「頁」和「哪一種」都進去按一輪
    const round=async()=>{for(const x of [...new Set(await list())])if(!QUIET.test(x)&&!/^[ABC] /.test(x))await press(x)};
    if(id==='wave')await press('波長和振幅');await round();for(const v of [['sub','conv'],['sub','rad'],['sub','flask'],['sub','touch'],['sub','cond']])if(id==='trans'){await press('B 熱的三條路');await press({conv:'對流',rad:'輻射',flask:'保溫瓶解密',touch:'摸摸看',cond:'傳導'}[v[1]]);await round()}
    if(id==='trans'){for(const x of ['對流','水面加熱','底部加熱','重來一次','輻射','裝熱水放涼','照燈加熱','重來一次','保溫瓶解密','鍍銀鏡面','瓶塞','真空夾層','A 包起來比一比','金屬鍋盒','纖維空氣透視','保麗龍盒','纖維空氣透視'])await press(x)}
    if(id==='heat')for(const x of ['A 加熱和降溫','B 海風和陸風'])await press(x),await round();if(id==='atom'){await press('B 小原子拼裝');await round();await press('A 煉金實驗台')}if(id==='wave'){await press('波長和振幅');await press('連續造波');await press('波長和振幅')}
    if(id==='lens')for(const x of ['A 凸透鏡成像','一樣大：剛好 2F','黑紙遮上半部','黑紙遮上半部','黑紙遮下半部','黑紙遮下半部','放大鏡：F 裡面','黑紙遮下半部','自己移動紙屏','更多光線','B 視力矯正','近視眼','遠視眼','正常眼','戴凹透鏡','戴凸透鏡','不戴眼鏡','C 三種光學儀器','投影機','放大鏡','照相機','到 A 看光怎麼走'])await press(x);
    if(id==='parts'){await press('拉到最大');for(const x of ['A 放大鏡透視','B 沸點與分離','比較沸點','分離和分解'])await press(x),await round();for(const x of ['比較沸點','水＋酒精','食鹽水','分離和分解','通電電解','純水','通電電解','用線香試氣體','B 沸點與分離','C 粒子方塊挑戰','1','純物質','元素','化合物','混合物','3','純物質','元素','化合物','5','純物質','混合物'])await press(x)}
    if(id==='mirror'){await p.locator('#hook input').first().fill('60');await press('法線與角度');await press('虛像與延長線')}
    for(let i=0;i<steps;i++){const was=mp.length;await p.locator('#hook .side .pick .chip').nth(i).click();await p.waitForTimeout(200);if(mp[was]!=='s'+(i+1))bad(`第 ${i+1} 步沒有旁白`)}
    // 重點頁切換圖的按鈕
    const views=await p.evaluate(id=>(HOOKS[id].sum?.view||[]).map(v=>v[1]),id);if(views.length)await tab.last().click();for(const x of views){const was=mp.length;await p.locator('#hook .lg').getByRole('button',{name:x,exact:true}).click();for(let k=0;k<40&&mp.length===was;k++)await p.waitForTimeout(25);const t=await p.locator('#hook .say').first().innerText();if(!/^b/.test(mp[was]||'')||want[+mp[was].slice(1)-1]!==t)bad(`「${x}」沒有旁白`);said.add(t);n++}
    want.filter(t=>!said.has(t)).forEach(t=>bad('說不到：'+t));if(await p.evaluate(()=>document.documentElement.scrollWidth>innerWidth))bad('畫面太寬');if(shots){await p.screenshot({path:`${shots}/tips-${id}.png`})}}catch(e){bad(e.message.split('\n')[0])}}));
  console.log(errs.length?errs.join('\n'):`ok ${ids.length} 課，按了 ${n} 次按鈕，每一次都有說明和旁白`);await b.close();srv.close();process.exit(errs.length?1:0)})();
