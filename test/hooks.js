// 每一課的懸念開場從頭走到過關：NODE_PATH=$(npm root -g) node test/hooks.js <原始檔資料夾> [截圖資料夾] [只測哪一課]
const {chromium}=require('playwright'),http=require('http'),fs=require('fs'),path=require('path');
const [root,shots,only]=process.argv.slice(2),T={'.html':'text/html','.js':'text/javascript','.mp3':'audio/mpeg','.svg':'image/svg+xml','.png':'image/png'};
const srv=http.createServer((q,r)=>{let p=path.join(root,decodeURIComponent(q.url.split(/[?#]/)[0]));if(p.endsWith('/'))p+='index.html';fs.readFile(p,(e,b)=>{r.writeHead(e?404:200,{'content-type':T[path.extname(p)]||'text/plain'});r.end(b)})}).listen(0);
(async()=>{const b=await chromium.launch(),errs=[],U=`http://localhost:${srv.address().port}/`;
  const open=async(o)=>{const c=await b.newContext(o),p=await c.newPage();p.setDefaultTimeout(5000);await p.route(/googleapis|gstatic/,r=>r.abort());await p.addInitScript(()=>{window.claude={hot:{snapshot:f=>window.snap=f}}});await p.goto(U,{waitUntil:'load'});return p};
  const first=await open({}),ids=only?[only]:await first.evaluate(()=>Object.keys(HOOKS));
  const run=async(id,name,o)=>{const bad=x=>errs.push(`${id} ${name}：${x}`);try{const p=await open(o),mp=[];p.on('pageerror',e=>bad(e.message));p.on('request',r=>/mp3/.test(r.url())&&mp.push(r.url().match(/h-\w+-(\w+)\.mp3/)[1]));p.on('response',r=>r.status()>=400&&bad('讀不到 '+r.url()));
    let n=0;const shot=async()=>{if(await p.evaluate(()=>document.documentElement.scrollWidth>innerWidth))bad('畫面太寬');if(/NaN|undefined/.test(await p.innerHTML('main')))bad('畫面有 NaN 或 undefined');if(shots)await p.screenshot({path:`${shots}/${id}-${name}-${String(n++).padStart(2,'0')}.png`})};
    const H=await p.evaluate(id=>{FIND.hook(id);const H=hookOf(id);return{a:H.a,lab:H.lab&&{on:H.lab.tog.map(t=>t[1]),n:H.lab.todo.length,qa:H.sum&&[H.sum.quiz].flat().map(q=>q.a),act:H.lab.act?.[0],thing:H.lab.move||'光束',slow:H.lab.slowmo?'慢動作':'慢慢重播',steps:H.lab.steps?.length||0},go:H.go?.length||0,auto:H.go?.[0].auto,lines:Object.keys(hookLines(id))}},id);
    await shot();if(mp.length)bad('旁白應該預設關閉');await p.getByRole('button',{name:'打開旁白'}).click();await p.locator('#hook .opt').nth(H.a).click();
    const go=p.locator('#hook .side .go:not(.act)'),range=p.locator('#hook input');
    // 每支拉桿一格一格拉到底，看到結果才往下
    for(let i=0;i<H.go;i++){const [lo,hi,step,v]=await range.evaluate(e=>[+e.min,+e.max,+e.step,+e.value]),to=v===hi?lo:hi,k=Math.round(Math.abs(to-v)/step);if(await go.count())bad('還沒動手就看到結果');
      for(let j=1;j<=k;j++){await range.fill(String(+(v+(to-v)*j/k).toFixed(4)));if(j===Math.round(k/2))await shot()}if(!await go.count())bad(`第 ${i+1} 段拉到底沒有結果`);await shot();await go.click()}
    // 自由操作的課：光點要會動，每支拉桿拉到兩頭和每一格都不出錯，任務做得完，再做會考題
    if(H.lab){const tf=()=>p.locator('#hook .pic').innerHTML(),a=await tf();await p.waitForTimeout(300);if(a===await tf())bad('光點沒有動');await shot();
      for(let i=0;i<H.lab.steps;i++){await p.locator('#hook .side .pick').first().locator('.chip').nth(i).click();await p.waitForTimeout(500);await shot()}
      const all=await range.all(),lim=await Promise.all(all.map(e=>e.evaluate(e=>[+e.min,+e.max,+e.step])));
      if(all.length)for(const v of [0,1])for(let j=0;j<all.length;j++){const [lo,hi,st]=lim[j];for(let x=lo;x<=hi+1e-9;x+=st)await all[j].fill(String(+x.toFixed(2)));await all[(j+1)%all.length].fill(String(lim[(j+1)%all.length][v]))}
      if(all.length){await all[0].fill(String(lim[0][0]));await p.waitForTimeout(200);await shot()}for(const x of H.lab.on){const c=p.getByRole('button',{name:x,exact:true});if(await c.getAttribute('aria-pressed')!=='true')await c.click()}if(id==='mirror')await all[0].fill('80');await shot();
      if(H.lab.act){const c=n=>p.getByRole('button',{name:n,exact:true}),b=await p.locator('#hook .pic').boundingBox();await all[0].fill('5');await c(H.lab.act).click();await p.waitForTimeout(600);await shot();for(const x of [.42,.75])await p.locator('#hook .pic').click({position:{x:b.width*x,y:b.height*.65}}),await p.waitForTimeout(1300),await shot();await p.waitForTimeout(1500);await c('下一刻往哪動').click();await c('波長和振幅').click();await c('連續造波').click();for(const x of ['0.5','1.5','1'])await all[1].fill(x),await p.waitForTimeout(1500);await shot();await c('波長和振幅').click();await c('下一刻往哪動').click();await p.waitForTimeout(200);await shot();await c('停止造波').click()}
      if(await p.locator('#hook .todo .d').count()!==H.lab.n)bad('任務沒有全部打勾');await p.getByRole('button',{name:'暫停'+H.lab.thing}).click();const s1=await tf();await p.waitForTimeout(200);if(s1!==await tf())bad('暫停後光點還在動');
      await p.getByRole('button',{name:H.lab.slow}).click();await p.waitForTimeout(5200);await shot();
      if(H.auto){const keep=mp.length;await p.locator('.tabs .chip').nth(1).click();await p.getByRole('button',{name:H.auto,exact:true}).click();await go.filter({hasNotText:'跳過'}).waitFor({timeout:9000});await go.click();await p.waitForTimeout(150);mp.length=keep}
      await go.click();if(H.lab.qa){for(let i=0;i<H.lab.qa.length;i++){const o=p.locator('#hook .opt'),q=H.lab.qa[i];await o.nth(i*4+(q?0:1)).click();if(await p.locator('#hook .say.no').count()!==1)bad('答錯沒有提示');await o.nth(i*4+q).click();if(await p.locator('#hook .say.ok').count()!==i+1)bad('答對沒有回應')}await shot();
      await p.locator('.tabs .chip').nth(1).click();if(await range.count()!==all.length)bad('回不到實驗');mp.pop();await p.locator('.tabs .chip').nth(2).click();mp.pop();await go.click()}}
    if(await p.isHidden('#lab'))bad('沒有進到實驗');if(mp.join()!==H.lines.join())bad(`旁白順序 ${mp} 應為 ${H.lines}`);
    await p.getByRole('button',{name:'開始上課'}).click();await shot();
    for(let i=0;i<40&&await p.isHidden('#end');i++){const q=await p.evaluate(()=>{const s=snap();return{k:s.q.kind,a:s.q.a}});if(q.k==='num'){await p.fill('#ans1',String(q.a));await p.click('#ask form .go')}else await p.locator('#ask .opt').nth(q.a).click();if(!i)await shot();await p.locator('#ask .go').first().click()}
    if(!await p.locator('.hkey').count())bad('過關沒有謎底');await p.locator('.hkey').scrollIntoViewIfNeeded();await shot();await p.context().close()}catch(e){bad(e.message.split('\n')[0])}};
  await Promise.all(ids.flatMap(id=>[run(id,'電腦',{viewport:{width:1100,height:760}}),run(id,'手機',{viewport:{width:375,height:800},colorScheme:'dark'})]));
  console.log(errs.length?errs.join('\n'):`ok ${ids.length} 課開場，電腦和手機都走到過關`);await b.close();srv.close();process.exit(errs.length?1:0)})();
