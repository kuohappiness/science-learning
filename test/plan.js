// 準備中的課（原始檔的 plan.js）：首頁切得到每一冊每一節，做好的課才會進完成度和複習。用法和 test/hall.js 相同
const {chromium}=require('playwright'),http=require('http'),fs=require('fs'),path=require('path'),assert=require('assert');
const [root,shots]=process.argv.slice(2),T={'.html':'text/html','.js':'text/javascript','.svg':'image/svg+xml','.png':'image/png'};
const srv=http.createServer((q,r)=>{let p=path.join(root,decodeURIComponent(q.url.split(/[?#]/)[0]));if(p.endsWith('/'))p+='index.html';fs.readFile(p,(e,b)=>{r.writeHead(e?404:200,{'content-type':T[path.extname(p)]||'audio/mpeg'});r.end(b)})}).listen(0);
(async()=>{const b=await chromium.launch(),U=`http://localhost:${srv.address().port}/`,errs=[];
  for(const [n,o] of [['電腦',{viewport:{width:1200,height:900}}],['手機',{viewport:{width:390,height:844}}]]){const c=await b.newContext(o);await c.route(/fonts\.g/,r=>r.abort());const p=await c.newPage();p.on('pageerror',e=>errs.push(n+' '+e));await p.goto(U);await p.waitForSelector('#cards article');
    const shot=f=>shots?p.screenshot({path:`${shots}/${n}-${f}.png`,fullPage:true}):0;
    const {plan,ids,dup}=await p.evaluate(()=>({plan:PLAN.filter(x=>!LESSONS.some(l=>l.id===x.id)),ids:PLAN.length,dup:PLAN.length-new Set(PLAN.map(x=>x.id)).size}));assert.equal(dup,0);
    const names=await p.locator('#books .chip').allInnerTexts();assert.deepEqual(names.map(x=>x.slice(0,2)),['二上','二下','三上']);let seen=0;
    for(const k of [1,2]){await p.locator('#books .chip').nth(k).click();await shot(names[k]);for(let i=0;i<await p.locator('#chaps .chip').count();i++){await p.locator('#chaps .chip').nth(i).click();for(let j=0;j<await p.locator('#tabs .chip').count();j++){await p.locator('#tabs .chip').nth(j).click();seen+=await p.locator('#cards .soon').count();assert.equal(await p.locator('#chaps .mk,#tabs .mk').count(),0);assert(await p.evaluate(()=>document.documentElement.scrollWidth<=innerWidth),'超出畫面')}}await shot(names[k]+'最後一節')}
    assert.equal(seen,plan.length);
    await p.locator('#books .chip').nth(1).click();await p.reload();await p.waitForSelector('#cards article');await p.click('#to-review');assert(await p.locator('#p-go').isEnabled());assert((await p.innerText('#review')).includes('二下'));await p.click('#back');
    await p.click('#to-prog');assert((await p.innerText('#prog')).includes('二下理化完成度'));await p.click('#back');
    await p.locator('#books .chip').first().click();await p.locator('#cards .go').first().click();console.log('ok',n,ids,'課');}
  assert.deepEqual(errs,[]);await b.close();srv.close()})().catch(e=>{console.error(e);process.exit(1)});
