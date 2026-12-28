/* 理化學習網的 Google 登入與紀錄。做法和數學學習網（math-site 的 google.js）相同：
   先登入才看得到內容，紀錄存在 Firestore scienceRecords/{uid}，只有本人能讀寫。
   index.html 在載入這個檔之前先設定 window.SITE：
     id       這一版的代號。紀錄在文件裡照代號分開放，以後要加別的版本也不會互相影響
     label    登入畫面上的小字
     keys     用到的 localStorage 名稱，結尾 * 表示開頭相同的都算。換帳號時會跟著收起來
     scripts  登入後才依序載入的程式
   app.js 要提供 window.GW：
     snapshot()       取出全部紀錄（可以轉成 JSON 的物件）
     merge(這裡, 雲端)  合併兩份紀錄並回傳，不可以弄丟任何一邊的進度
     receive(雲端)     把雲端紀錄併進來、更新畫面；這裡有雲端沒有的進度就回傳 true
     onSave           由這個檔填入，每次存檔後呼叫
   帳號列放在頁面的 #acct。 */
(function(){
  const V='10.12.2', base=window.FIREBASE_SDK||`https://www.gstatic.com/firebasejs/${V}/`, SITE=window.SITE, ROOT=new URL('.',document.currentScript.src).href;
  const OWN=`sci-${SITE.id}-owner`,ACC=`sci-${SITE.id}-acct-`;
  const ls={get:k=>{try{return localStorage.getItem(k)}catch{return null}},set:(k,v)=>{try{localStorage.setItem(k,v)}catch{}},del:k=>{try{localStorage.removeItem(k)}catch{}}};
  const parse=t=>{try{const o=JSON.parse(t);return o&&typeof o=='object'&&!Array.isArray(o)?o:null}catch{return null}};
  const el=(t,p,...kids)=>{const e=Object.assign(document.createElement(t),p);e.append(...kids);return e};
  let user=null,ready=false,err=null,auth,A,started=false;

  /* ---------- iPhone、iPad 的登入 ----------
     Firebase 的登入視窗在 iPhone、iPad 會失敗，所以比照歷史 APP：同一頁前往 Google，登入後帶著 id_token 回來。
     一律回到網站首頁（ROOT），再補回原本的網址，所以 Google Cloud 的「已授權的重新導向 URI」只要登記首頁一個。 */
  const UA=navigator.userAgent,IOS=/iPhone|iPad|iPod/.test(UA)||(/Macintosh/.test(UA)&&navigator.maxTouchPoints>1),TRIP='sci-oauth';
  function goGoogle(){
    const rnd=()=>[...crypto.getRandomValues(new Uint8Array(16))].map(b=>b.toString(16).padStart(2,'0')).join(''),o={state:rnd(),nonce:rnd(),to:location.href};
    try{localStorage.setItem(TRIP,JSON.stringify(o))}catch{render('這個瀏覽器不能存資料，請關掉私密瀏覽再試一次。');return}
    location.assign('https://accounts.google.com/o/oauth2/v2/auth?'+new URLSearchParams({client_id:window.FIREBASE_CONFIG.googleClientId,redirect_uri:ROOT,
      response_type:'id_token',scope:'openid email profile',nonce:o.nonce,state:o.state,prompt:'select_account'}))}
  // 從 Google 回來：先把 token 從網址拿掉，再核對是不是這台裝置剛才送出的登入
  const back=(()=>{const q=new URLSearchParams(location.hash.slice(1));if(!q.has('state')||!(q.has('id_token')||q.has('error')))return null;
    const o=parse(ls.get(TRIP))||{};ls.del(TRIP);history.replaceState(null,'',location.pathname);
    if(!o.state||q.get('state')!==o.state)return{error:'state-mismatch'};
    const to=String(o.to||'').startsWith(ROOT)?o.to:ROOT;if(q.has('error'))return{error:q.get('error'),to};
    const c=(()=>{try{return JSON.parse(atob(q.get('id_token').split('.')[1].replace(/-/g,'+').replace(/_/g,'/')))}catch{return{}}})();
    return c.nonce===o.nonce?{token:q.get('id_token'),to}:{error:'nonce-mismatch',to}})();

  /* ---------- 登入畫面 ---------- */
  const btn=el('button',{type:'button',className:'go',disabled:true,textContent:'用 Google 登入'}),status=el('p',{className:'gate-s'});
  status.setAttribute('role','status');
  const gate=el('section',{className:'gate',id:'gate'},el('div',{className:'gate-card'},
    el('p',{className:'gate-s',textContent:SITE.label}),el('h1',{textContent:'理化學習網'}),
    el('p',{textContent:'請先用 Google 帳號登入。練習紀錄會存在你的帳號，換手機、平板或電腦也能接著學。'}),btn,status));
  document.body.append(gate);
  const render=msg=>{gate.hidden=!!user;document.body.classList.toggle('gated',!user);btn.disabled=!ready;
    status.textContent=msg||(err?`登入服務載入失敗（${err}），請重新整理頁面再試一次。`:ready?'只會用到你的名字和大頭貼，紀錄只有你自己看得到。':'正在連線登入服務…')};

  /* ---------- 帳號列與存檔狀態 ---------- */
  const TXT={wait:'正在讀取紀錄…',cloud:'紀錄已存到你的帳號',readonly:'帳號還不能存紀錄，先存在這台裝置',err:'雲端暫時連不上，先存在這台裝置'};
  const pill=el('p',{className:'acct-s'}),box=document.getElementById('acct');
  pill.setAttribute('role','status');box.className='acct';
  const sync=m=>{pill.textContent=TXT[m];pill.dataset.s=m};
  function account(){box.replaceChildren();
    if(/^https:\/\//.test(user.photoURL||''))box.append(el('img',{src:user.photoURL,alt:'',referrerPolicy:'no-referrer'}));
    const out=el('button',{type:'button',textContent:'登出'});out.onclick=async()=>{out.disabled=true;
      await Promise.race([last(),new Promise(r=>setTimeout(r,4000))]);try{await A.signOut(auth)}catch{out.disabled=false}};
    box.append(el('span',{textContent:user.displayName||user.email||'已登入'}),out,...(SITE.links||[]).map(([href,textContent])=>el('a',{href,textContent})));
    if(SITE.id)box.append(pill)}

  /* ---------- 存檔：先讀雲端、合併、再寫回，兩台裝置不會互相蓋掉 ---------- */
  let last=async()=>{};
  function link(F,db,uid){
    const GW=window.GW,ref=F.doc(db,'scienceRecords',uid);let dirty=false,busy=null,retry;
    const read=s=>(s.exists()&&parse(s.data().data))||{},denied=e=>e?.code==='permission-denied';
    async function write(){
      clearTimeout(retry);dirty=false;let late=false,timer;
      // 網路半斷時交易會一直等；逾時就作廢這一次，免得晚到的舊紀錄蓋掉新的
      const limit=new Promise((_,no)=>{timer=setTimeout(()=>{late=true;no(new Error('timeout'))},12000)});
      try{if(navigator.onLine===false)throw new Error('offline');const now=GW.snapshot();
        const job=F.runTransaction(db,async tx=>{const all=read(await tx.get(ref));if(late)throw new Error('late');
          all[SITE.id]=all[SITE.id]?GW.merge(now,all[SITE.id]):now;
          tx.set(ref,{v:1,updated:Date.now(),data:JSON.stringify(all),savedAt:F.serverTimestamp()})});
        job.catch(()=>{});await Promise.race([job,limit]);if(!dirty)sync('cloud')}
      catch(e){dirty=true;sync(denied(e)?'readonly':'err');if(!denied(e))retry=setTimeout(flush,8000)}
      finally{clearTimeout(timer)}}
    const flush=async()=>{if(busy)await busy;if(dirty)await(busy=write().finally(()=>{busy=null}))};
    GW.onSave=()=>{dirty=true;flush()};
    addEventListener('online',()=>flush());
    document.addEventListener('visibilitychange',()=>{if(document.visibilityState=='hidden')flush()});
    (function listen(){F.onSnapshot(ref,{includeMetadataChanges:true},s=>{if(s.metadata.fromCache||s.metadata.hasPendingWrites)return;
      const mine=read(s)[SITE.id];if(mine?GW.receive(mine):['sk','lab','hook'].some(k=>Object.keys(GW.snapshot()[k]||{}).length)){dirty=true;flush()}else if(!dirty)sync('cloud')},
      e=>{sync(denied(e)?'readonly':'err');if(!denied(e))setTimeout(listen,8000)})})();
    return()=>{dirty=true;return flush()}}

  /* ---------- 搬舊紀錄：網址後面的 #old=…，按了才會併進目前的帳號 ---------- */
  function moveOld(){
    const m=location.hash.match(/^#old=([\w-]+)$/);if(!m||!window.GW)return;
    let o=null;try{o=parse(new TextDecoder().decode(Uint8Array.from(atob(m[1].replace(/-/g,'+').replace(/_/g,'/')),c=>c.charCodeAt(0))))}catch{}
    if(!o)return;
    const done=()=>{p.remove();history.replaceState(null,'',location.pathname)},yes=el('button',{type:'button',className:'go',textContent:'帶進這個帳號'}),no=el('button',{type:'button',className:'line',textContent:'先不要'});
    const p=el('div',{className:'old'},el('p',{textContent:`要把舊頁面的練習紀錄帶進「${user.displayName||user.email||'這個帳號'}」嗎？不會蓋掉這個帳號原本的紀錄。`}),el('div',{className:'two'},yes,no));
    yes.onclick=()=>{GW.receive(o);done();last()};no.onclick=done;box.after(p)}

  /* ---------- 換人：localStorage 只留目前這個人的紀錄 ---------- */
  const mine=()=>{try{return Object.keys(localStorage).filter(k=>(SITE.keys||[]).some(p=>p.endsWith('*')?k.startsWith(p.slice(0,-1)):k===p))}catch{return[]}};
  function stash(){const o=ls.get(OWN);if(!o)return;const all={};for(const k of mine()){all[k]=ls.get(k);ls.del(k)}
    ls.set(ACC+o,JSON.stringify(all));ls.del(OWN)}
  function restore(uid){if(ls.get(OWN)===uid)return;stash();const all=parse(ls.get(ACC+uid));
    if(all){for(const k in all)ls.set(k,all[k]);ls.del(ACC+uid)}ls.set(OWN,uid)}

  function enter(F,db,u){
    if(started){if(user.uid!==u.uid)location.reload();return}
    started=true;user=u;if(SITE.id)restore(u.uid);
    sync('wait');render();account();
    (SITE.scripts||[]).reduce((p,src)=>p.then(()=>new Promise((ok,no)=>document.body.append(el('script',{src,onload:ok,onerror:()=>no(new Error(src))})))),Promise.resolve())
      .then(()=>{if(window.GW){last=link(F,db,u.uid);moveOld()}})
      .catch(e=>{console.error(e);gate.hidden=false;document.body.classList.add('gated');status.textContent='網頁沒有載入完整，請重新整理。'})}
  function leave(){if(SITE.id)stash();if(started)location.reload();else render()}

  /* ---------- 啟動 ---------- */
  render();
  setTimeout(()=>{if(!ready&&!err){err='連線逾時';render()}},15000);
  (async()=>{try{
    const[{initializeApp},a,F]=await Promise.all(['firebase-app.js','firebase-auth.js','firebase-firestore.js'].map(f=>import(base+f)));A=a;
    const app=initializeApp(window.FIREBASE_CONFIG),db=F.getFirestore(app);auth=A.getAuth(app);
    const fail=c=>render(c=='access_denied'?'還沒有登入，請再按一次。':`登入失敗（${c||'請再試一次'}）。如果是從 LINE 或 FB 開啟，請改用 Safari 或 Chrome。`);
    let bad=back?.error;
    if(back?.token)try{await A.signInWithCredential(auth,A.GoogleAuthProvider.credential(back.token));if(back.to.split('#')[0]!==ROOT){location.replace(back.to);return}history.replaceState(null,'',back.to)}catch(e){bad=e?.code||'unknown'}
    btn.onclick=async()=>{if(IOS)return goGoogle();const p=new A.GoogleAuthProvider;p.setCustomParameters({prompt:'select_account'});
      try{await A.signInWithPopup(auth,p)}catch(e){const c=e?.code||'';if(c=='auth/popup-closed-by-user'||c=='auth/cancelled-popup-request')return;
        render(c=='auth/popup-blocked'?'登入視窗被瀏覽器擋住了，請允許彈出式視窗再試一次。':c=='auth/unauthorized-domain'?'這個網址還沒加入 Firebase 的授權網域，請通知家長。':'');if(!['auth/popup-blocked','auth/unauthorized-domain'].includes(c))fail(c)}};
    A.onAuthStateChanged(auth,u=>{ready=true;err=null;u?.providerData.some(p=>p.providerId=='google.com')?enter(F,db,u):leave();if(bad&&!user){fail(bad);bad=null}})
  }catch(e){console.error(e);err=String(e?.code||e?.message||'unknown').slice(0,80);render()}})();
})();
