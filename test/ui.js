// 用假的登入和資料庫走一遍：NODE_PATH=$(npm root -g) node test/ui.js [截圖資料夾]
const {chromium}=require('playwright'),http=require('http'),fs=require('fs'),path=require('path'),assert=require('assert');
const root=path.join(__dirname,'..'),shots=process.argv[2];
const T={'.html':'text/html','.js':'text/javascript','.css':'text/css','.mp3':'audio/mpeg','.svg':'image/svg+xml','.png':'image/png'};
const srv=http.createServer((q,r)=>{let p=path.join(root,decodeURIComponent(q.url.split(/[?#]/)[0]));if(p.endsWith('/'))p+='index.html';
  fs.readFile(p,(e,b)=>{r.writeHead(e?404:200,{'content-type':T[path.extname(p)]||'text/plain'});r.end(b)})}).listen(0);
const store={};let writes=0,deny=false,down=false;
const db=(op,r,v,ver)=>{if(deny)return{err:'permission-denied'};if(down)return{err:'unavailable'};const c=store[r]||{ver:0};if(op=='get')return c;if(c.ver!==ver)return{};store[r]={v,ver:c.ver+1};writes++;return{ok:1}};
const cloud=u=>JSON.parse(store['scienceRecords/'+u].v.data).junior,sleep=ms=>new Promise(r=>setTimeout(r,ms));
(async()=>{const b=await chromium.launch(),U=`http://localhost:${srv.address().port}/`,errs=[];
  const device=async(next,o={})=>{const c=await b.newContext({viewport:{width:1100,height:800},...o});await c.exposeFunction('__db',db);
    await c.addInitScript(n=>{window.FIREBASE_SDK=location.origin+'/test/fake/';if(!localStorage.getItem('__next'))localStorage.setItem('__next',n)},next);
    await c.route(/fonts\.g/,r=>r.abort());const p=await c.newPage();p.on('pageerror',e=>errs.push(String(e)));p.on('response',r=>{if(r.status()==404)errs.push('404 '+r.url())});return p};
  const login=async p=>{await p.click('.gate .go:enabled');await p.waitForSelector('#gate',{state:'hidden'});await p.waitForSelector('#cards .go')};
  const saved=p=>p.waitForSelector('.acct-s[data-s=cloud]',{state:'attached'});
  const wrong=async(p,les=0)=>{await p.evaluate(i=>FIND.step(LESSONS[i].id,'base',LESSONS[i].base[0]),les);await p.click('#help button:last-child')}; // 進某一課，按「我不會」
  const D=p=>p.evaluate(()=>window.GW.snapshot()),n=d=>Object.values(d.sk).reduce((s,x)=>s+x.n,0);
  const shot=(p,f)=>shots?p.screenshot({path:`${shots}/${f}.png`}):0;

  const p=await device('a');await p.goto(U);await p.waitForSelector('.gate .go:enabled');assert(!await p.isVisible('#home'));assert.equal(await p.evaluate(()=>typeof LESSONS),'undefined');await shot(p,'1-登入');console.log('ok 沒登入看不到內容');
  await login(p);await saved(p);assert(!store['scienceRecords/a']);await shot(p,'2-首頁');
  await wrong(p);await saved(p);await sleep(300);assert.equal(n(cloud('a')),1);console.log('ok 答題後存到帳號');await p.click('#back');

  const q=await device('a',{viewport:{width:390,height:844}});await q.goto(U);await login(q);await saved(q);await sleep(200);assert.equal(n(await D(q)),1);await shot(q,'3-手機');console.log('ok 換裝置看得到紀錄');
  await wrong(q,1);await sleep(500);assert.equal(n(cloud('a')),2);assert.equal(n(await D(p)),2);console.log('ok 兩台同時開，紀錄會合併');
  await p.click('#look');await sleep(500);assert.equal(await q.evaluate(()=>GW.snapshot().fun.look),await p.evaluate(()=>GW.snapshot().fun.look));const w=writes;await sleep(600);assert.equal(writes,w);console.log('ok 外觀同步，沒有互相一直寫');
  assert.deepEqual(await p.evaluate(()=>{const m=GW.merge({sk:{},lab:{x:1},hook:{h:-1}},{sk:{},lab:{x:2,y:1},hook:{h:2,k:0}});return[m.lab,m.hook]}),[{x:3,y:1},{h:2,k:0}]);console.log('ok 實驗任務和開場猜測也會合併');

  await p.click('.acct button');await p.waitForSelector('.gate .go:enabled');await p.evaluate(()=>localStorage.setItem('__next','b'));await login(p);await saved(p);
  assert.equal(n(await D(p)),0);assert(!store['scienceRecords/b']);await wrong(p);await sleep(300);assert.equal(n(cloud('b')),1);assert.equal(n(cloud('a')),2);console.log('ok 換帳號，紀錄不會混在一起');

  const old={sk:{zz:{n:4,ok:3,miss:0,sec:9}},done:{zzbase:5},log:[{t:1,sk:'zz',p:'題目',you:'我不會',ans:'5'}],day:{},fun:{},lab:{zz:3},hook:{}},link='#old='+Buffer.from(JSON.stringify(old)).toString('base64url');
  await p.goto(U+'config.js');await p.goto(U+link);await p.waitForSelector('.old');await shot(p,'4-帶入舊紀錄');assert(!cloud('b').done.zzbase);
  await p.click('.old .go');await sleep(500);assert.equal(cloud('b').done.zzbase,5);assert.equal(cloud('b').lab.zz,3);assert.equal(n(cloud('b')),5);assert(!p.url().includes('old'));console.log('ok 舊紀錄帶入');

  down=true;await wrong(p,2);await p.waitForSelector('.acct-s[data-s=err]',{state:'attached'});const k=n(await D(p));down=false;for(let i=0;i<120&&n(cloud('b'))!==k;i++)await sleep(100);assert.equal(n(cloud('b')),k);console.log('ok 斷線時先存裝置，恢復後補存');
  deny=true;const r=await device('a');await r.goto(U);await login(r);await r.waitForSelector('.acct-s[data-s=readonly]',{state:'attached'});console.log('ok 規則還沒加時，仍可練習');deny=false;

  // iPhone：同一頁去 Google 再回來；取消登入會說明；帶舊紀錄的網址不會在登入途中弄丟
  const i=await device('a',{userAgent:'Mozilla/5.0 (iPhone; CPU iPhone OS 18_0 like Mac OS X) Safari/604.1'});let cancel=true,to;
  await i.route('https://accounts.google.com/**',r=>{const q=new URL(r.request().url()).searchParams;to=q.get('redirect_uri');const tk='x.'+Buffer.from(JSON.stringify({nonce:q.get('nonce'),uid:'a'})).toString('base64')+'.x';
    r.fulfill({contentType:'text/html',body:`<script>location.replace(${JSON.stringify(to+'#state='+q.get('state')+(cancel?'&error=access_denied':'&id_token='+tk))})</script>`})});
  await i.goto(U+link);await i.click('.gate .go:enabled');await i.waitForFunction(()=>/還沒有登入/.test(document.querySelector('#gate')?.textContent));
  cancel=false;await i.goto(U+'config.js');await i.goto(U+link);await i.click('.gate .go:enabled');await i.waitForSelector('.old');await saved(i);assert.equal(to,U);assert(n(await D(i))>=2);console.log('ok iPhone 同頁登入，舊紀錄網址還在');
  await i.goto(U+'config.js');await i.goto(U+'#state=x&id_token=y.z.w');assert(!i.url().includes('id_token'));

  // 每一課、旁白、圖示、搜尋
  assert.deepEqual(await r.evaluate(()=>LESSONS.flatMap(l=>['base','adv'].flatMap(v=>l[v].filter(k=>{FIND.step(l.id,v,k);return document.getElementById('name').textContent!==SK[k].name})))),[]);
  assert.deepEqual(await r.evaluate(async()=>{const u=[...document.querySelectorAll('link[rel*=icon]')].map(l=>l.href).concat(Object.keys(HOOKS).flatMap(h=>['q','r',...(HOOKS[h].x||[]).map((_,i)=>'x'+(i+1))].map(x=>`audio/h-${h}-${x}.mp3`)));const bad=[];for(const x of u)if(!(await fetch(x)).ok)bad.push(x);return bad}),[]);console.log('ok 每一課打得開，旁白和圖示都在');
  const f=await device('b');await f.goto(U);await login(f);await f.fill('.sb input','密度');await f.waitForSelector('.sb-h');await shot(f,'5-搜尋');await f.click('.sb-h');console.log('ok 關鍵字搜尋');
  assert.deepEqual(errs,[]);await b.close();srv.close()})().catch(e=>{console.error(e);process.exit(1)});
