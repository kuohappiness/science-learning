const {chromium}=require('playwright'),http=require('http'),fs=require('fs'),path=require('path');
const [root,shots]=process.argv.slice(2),T={'.html':'text/html','.js':'text/javascript','.svg':'image/svg+xml','.png':'image/png'};
const srv=http.createServer((q,r)=>{let p=path.join(root,decodeURIComponent(q.url.split(/[?#]/)[0]));if(p.endsWith('/'))p+='index.html';fs.readFile(p,(e,b)=>{r.writeHead(e?404:200,{'content-type':T[path.extname(p)]||'text/plain'});r.end(b)})}).listen(0);
// 會考題：首頁入口、專區、課內挑戰（答錯退回再重做）、考前複習、每一題的圖。NODE_PATH=$(npm root -g) node test/cap.js <原始檔資料夾> [截圖資料夾]
(async()=>{const b=await chromium.launch(),errs=[];
for(const [name,o] of [['電腦',{viewport:{width:1100,height:760}}],['手機',{viewport:{width:375,height:800},colorScheme:'dark',hasTouch:true,isMobile:true}]]){const bad=x=>errs.push(`${name}：${x}`);try{
  const p=await(await b.newContext(o)).newPage();p.setDefaultTimeout(5000);p.on('pageerror',e=>bad(e.message));await p.route(/googleapis|gstatic/,r=>r.abort());
  // 讓測試看得到現在這一題的答案
  await p.addInitScript(()=>{window.claude={hot:{snapshot:f=>window.snap=f}}});await p.goto(`http://localhost:${srv.address().port}/`);
  const shot=async n=>{if(await p.evaluate(()=>document.documentElement.scrollWidth>innerWidth))bad(n+' 畫面太寬');if(/NaN|undefined/.test(await p.innerHTML('main')))bad(n+' 有 NaN 或 undefined');if(shots)await p.screenshot({path:`${shots}/${name}-${n}.png`,fullPage:true})};
  const st=()=>p.evaluate(()=>window.snap()),has=async x=>(await p.locator('main:visible, header').allInnerTexts()).join().includes(x);
  const ans=async right=>{const s=await st(),q=s.q;if(!right)return p.getByRole('button',{name:'我不會，教我'}).click();if(q.kind==='opt')await p.locator('#ask .opt').nth(q.a).click();else{await p.fill('#ans1',String(q.a));await p.getByRole('button',{name:'送出'}).click()}if(!(await st()).ok)bad('正解被判錯 '+q.p)};
  const nextB=()=>p.locator('#ask .go').click();
  await shot('首頁');const N=await p.evaluate(()=>CAPS.length);
  await p.click('#capdoor');if(await p.locator('.zq').count()!==N)bad('專區題數不對');await shot('專區');
  const e=await p.locator('.ze small').allInnerTexts(),v=e.map(x=>+x.match(/\d+/)[0]);if(v.some((x,i)=>i&&x>v[i-1]))bad('沒有照錯誤率排');
  for(const x of ['最常考的章','照課本','照年份','第 5 章 8 題'])await p.getByRole('button',{name:x,exact:true}).click();if(await p.locator('.zq').count()!==8)bad('第 5 章題數不對');
  // 一輪：先錯一題，會再出一次；做完回專區
  await p.locator('#zone>.go').click();if(!await has('會考專區'))bad('標題不對');if(!await has('年會考第'))bad('沒有標題號');await ans(false);await shot('答錯');await nextB();for(let i=0;i<30&&(await st()).v==='work';i++){await ans(true);await nextB()}await shot('專區做完');await p.getByRole('button',{name:'回會考專區'}).last().click();if(!await has('答對了'))bad('答對沒有打勾');
  await p.locator('.zq').first().click();if(await p.locator('#back').innerText()!=='回會考專區')bad('返回鍵不對');await p.click('#back');if(!await p.isVisible('#zone'))bad('沒有回到專區');await p.click('#back');
  // 課內：基礎過關才出現，過程中答錯要退回前一步，再做一題類似的；完成度不能變
  if(await p.locator('.capgo').count())bad('還沒過關就出現');await p.evaluate(()=>{const k='science-2a-v1',d=JSON.parse(localStorage[k]);LESSONS.forEach(l=>d.done[l.id+'base']=1);localStorage[k]=JSON.stringify(d)});await p.reload();await p.getByRole('button',{name:'第 5 章',exact:false}).first().click();await p.getByRole('button',{name:'5-2 ',exact:false}).first().click();await shot('課程卡片');
  await p.locator('.capgo').first().click();const s0=await st();await ans(false);if(!(await p.locator('#ask .go').innerText()).startsWith('退回一步'))bad('答錯沒有退回前一步');await nextB();if((await st()).kind!=='fix')bad('沒有補練');await ans(true);await nextB();const s1=await st();if(s1.q.sk!==s0.q.sk||s1.kind!=='cap')bad('沒有再做一題類似的');await shot('課內挑戰');for(let i=0;i<20&&(await st()).v==='work';i++){await ans(true);await nextB()}if(!await has('會考挑戰過關'))bad('沒有過關');await shot('過關');await p.click('#back');if(!await has('會考挑戰 ✓'))bad('卡片沒有打勾');
  await p.click('#to-review');await p.getByRole('button',{name:'會考題',exact:true}).click();if(!/題/.test(await p.locator('#p-sum').innerText()))bad('複習排不出會考題');await shot('複習');await p.click('#p-go');if(!(await st()).q.sk.startsWith('cap'))bad('複習出的不是會考題');await p.click('#back');
  await p.click('#to-book');if(!await has('練類似題'))bad('錯題紀錄沒有');await p.click('#back');await p.click('#to-prog');if(!await has('會考題答對'))bad('進度沒有會考題');await shot('進度');await p.click('#back');
  // 每一題都看一次圖（題目和答完各一張）
  for(const id of await p.evaluate(()=>CAPS)){await p.click('#capdoor');await p.getByRole('button',{name:'照課本'}).click();await p.getByRole('button',{name:/^全部/}).click();await p.locator('.zq').filter({hasText:await p.evaluate(k=>SK[k].name,id)}).first().click();const q=await st();if(q.q.sk!==id)bad(id+' 打開的題目不對 '+q.q.sk);await shot('題-'+id);await ans(true);await shot('題-'+id+'-答');await p.click('#back');await p.click('#back')}
}catch(e){bad(e.message.split('\n').slice(0,3).join(' '))}}
await b.close();srv.close();console.log(errs.length?errs.join('\n'):'全部通過');process.exit(errs.length?1:0)})();
