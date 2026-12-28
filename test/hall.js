// 生活謎題館：首頁入口、每一個謎題都能進去、重玩、接下一個、回來。NODE_PATH=$(npm root -g) node test/hall.js <原始檔資料夾> [截圖資料夾]
const {chromium}=require('playwright'),http=require('http'),fs=require('fs'),path=require('path');
const [root,shots]=process.argv.slice(2),T={'.html':'text/html','.js':'text/javascript','.svg':'image/svg+xml','.png':'image/png'};
const srv=http.createServer((q,r)=>{let p=path.join(root,decodeURIComponent(q.url.split(/[?#]/)[0]));if(p.endsWith('/'))p+='index.html';fs.readFile(p,(e,b)=>{r.writeHead(e?404:200,{'content-type':T[path.extname(p)]||'audio/mpeg'});r.end(b)})}).listen(0);
(async()=>{const b=await chromium.launch(),errs=[];
  for(const [name,o] of [['電腦',{viewport:{width:1100,height:760}}],['手機',{viewport:{width:375,height:800},colorScheme:'dark'}]]){const bad=x=>errs.push(`${name}：${x}`);try{
    const p=await(await b.newContext(o)).newPage();p.setDefaultTimeout(5000);p.on('pageerror',e=>bad(e.message));await p.route(/googleapis|gstatic/,r=>r.abort());await p.goto(`http://localhost:${srv.address().port}/`);
    const shot=async n=>{if(await p.evaluate(()=>document.documentElement.scrollWidth>innerWidth))bad(n+' 畫面太寬');if(shots)await p.screenshot({path:`${shots}/${name}-${n}.png`,fullPage:true})};
    const btn=x=>p.locator('#hook').getByRole('button',{name:x,exact:true}),title=()=>p.locator('#prob').innerText();
    const H=await p.evaluate(()=>[...LESSONS,...PLAN.filter(p=>!LESSONS.some(l=>l.id===p.id))].filter(l=>HOOKS[l.id]).map(l=>({id:l.id,t:HOOKS[l.id].t})));
    await shot('首頁');await p.click('#door');await shot('謎題館');const cards=p.locator('.hc');if(await cards.count()!==H.length)bad('謎題數量不對');
    if(await p.evaluate(()=>{const i=[...document.querySelectorAll('[id]')].map(e=>e.id);return i.filter((x,n)=>i.indexOf(x)!==n).join()}).then(x=>x&&bad('有重複的代號 '+x)))0;
    // 走到最後一步
    const finish=async()=>{const a=await p.locator('#hook .opt').count();if(!a)bad('重玩沒有回到猜題');await p.locator('#hook .opt').first().click();for(let i=0;i<8&&!await btn('從頭再玩一次').count();i++){const tab=p.locator('#hook .tabs .chip');if(await tab.count()){await tab.last().click();continue}const r=p.locator('#hook input');await r.evaluate(e=>{e.value=e.value===e.max?e.min:e.max;e.dispatchEvent(new Event('input'))});const g=p.locator('#hook .side .go:not(.act)');if(!await btn('從頭再玩一次').count())await g.click()}};
    for(let i=0;i<H.length;i++){await cards.nth(i).click();if(await title()!==H[i].t)bad(H[i].id+' 打開的不是這一題');for(let k=0;k<3;k++){await finish();if(!k&&!i)await shot('最後一步');await btn('從頭再玩一次').click()}
      await finish();await btn('玩下一個謎題').click();if(await title()!==H[(i+1)%H.length].t)bad(H[i].id+' 的下一題不對');await p.click('#back');if(await p.isHidden('#hall'))bad('沒有回到謎題館');if(await p.locator('.hc .mk').count()!==i+1)bad('玩過的記號不對')}
    await cards.nth(0).click();await finish();await btn('去實驗找原因').click();if(await p.isHidden('#lab'))bad('沒有進到實驗');await p.click('#back');if(await p.isHidden('#home'))bad('沒有回首頁');await shot('玩過後的首頁');
    await p.locator('.tease').first().click();if(await p.innerText('#back')!=='回首頁')bad('從課程進去，返回鍵應該是回首頁');await finish();if(await btn('玩下一個謎題').count())bad('從課程進去不該有下一個謎題');
  }catch(e){bad(e.message.split('\n')[0])}}
  console.log(errs.length?errs.join('\n'):'ok 謎題館在電腦和手機都能進去、重玩和回來');await b.close();srv.close();process.exit(errs.length?1:0)})();
