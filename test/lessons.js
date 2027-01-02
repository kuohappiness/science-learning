// 二下、三上正式課程從實驗、上課、驗收走到進階過關，一課一課答對到底，再各答錯一次。用法：NODE_PATH=$(npm root -g) node test/lessons.js <原始檔資料夾> [截圖資料夾] [只測哪一課]
const {chromium}=require('playwright'),http=require('http'),fs=require('fs'),path=require('path');
const [root,shots,only]=process.argv.slice(2),T={'.html':'text/html','.js':'text/javascript','.svg':'image/svg+xml','.png':'image/png'};
const srv=http.createServer((q,r)=>{let p=path.join(root,decodeURIComponent(q.url.split(/[?#]/)[0]));if(p.endsWith('/'))p+='index.html';fs.readFile(p,(e,b)=>{r.writeHead(e?404:200,{'content-type':T[path.extname(p)]||'audio/mpeg'});r.end(b)})}).listen(0);
(async()=>{const b=await chromium.launch(),errs=[],U=`http://localhost:${srv.address().port}/`;let asked=0;
  const open=async o=>{const c=await b.newContext(o),p=await c.newPage();p.setDefaultTimeout(5000);await p.route(/googleapis|gstatic/,r=>r.abort());await p.goto(U);await p.waitForSelector('#cards article');
    await p.evaluate(()=>{window.KEY=q=>q.p+JSON.stringify(q.b?.t==='pic'?q.b:'');window.QA=new Map(Object.values(TEACH).map(q=>[KEY(q),q]));for(const k in SK){const g=SK[k].gen;SK[k].gen=()=>{const q=g();QA.set(KEY(q),q);return q}}});return p};
  const first=await open({}),ids=only?[only]:await first.evaluate(()=>LESSONS.filter(l=>l.bk!=='2a').map(l=>l.id));
  const jobs=ids.flatMap(id=>[['電腦',{viewport:{width:1200,height:850}}],['手機',{viewport:{width:390,height:844}}]].map(o=>[id,...o]));
  const one=async([id,n,o])=>{const bad=x=>errs.push(`${id} ${n}：${x}`);try{const p=await open(o);p.on('pageerror',e=>bad(e.message));let k=0;
    const shot=async()=>{if(await p.evaluate(()=>document.documentElement.scrollWidth>innerWidth))bad('畫面太寬');if(/NaN|undefined/.test(await p.innerHTML('main')))bad('有 NaN 或 undefined');if(shots)await p.screenshot({path:`${shots}/${id}-${n}-${String(k++).padStart(2,'0')}.png`,fullPage:true})};
    await p.evaluate(id=>FIND.lab(id),id);await shot();await p.getByRole('button',{name:'開始上課'}).click();
    for(const lv of ['base','adv']){let miss=lv==='base';for(let i=0;i<60;i++){if(await p.locator('#end').isVisible())break;const go=p.locator('#ask > button.go');if(await go.count()){if(i<6||miss===false&&i<12)await shot();await go.click();continue}
        const q=await p.evaluate(()=>{const q=[...QA.values()].find(q=>document.body.innerText.includes(q.p)&&(q.b?.t!=='pic'||(()=>{const d=document.createElement('div');d.innerHTML=LABS[q.b.id].draw({...LABS[q.b.id].s,...q.b.s},.6).replace(/( id="|url\(#)/g,'$1q-');return d.innerHTML===document.querySelector('#pic .pic')?.innerHTML})())&&(q.kind==='num')===!!document.querySelector('#ask form'));return q&&{kind:q.kind,a:q.a,show:q.show}});if(!q){bad('找不到題目');break}asked++;
        if(miss&&i>2){miss=false;await p.getByRole('button',{name:'我不會，教我'}).click();continue}
        if(q.kind==='opt')await p.locator('#ask').getByRole('button',{name:q.show,exact:true}).click();else{await p.fill('#ans1',String(q.a));await p.locator('#ask form button').click()}
        if(!await p.locator('#log .ok').count())bad(`答對卻沒有算對：${q.show}`)}
      if(!await p.locator('#end').isVisible())bad(lv+' 沒有走到過關');await shot();if(lv==='base')await p.getByRole('button',{name:'挑戰進階'}).click()}
    await p.context().close()}catch(e){bad(e.message.split('\n')[0])}};
  await Promise.all([1,2,3].map(async()=>{while(jobs.length)await one(jobs.shift())}));
  console.log(errs.length?errs.join('\n'):`ok ${ids.length} 課，電腦和手機都走到進階過關，答了 ${asked} 題`);await b.close();srv.close();process.exit(errs.length?1:0)})();
