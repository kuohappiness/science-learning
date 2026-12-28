// 測試用的假資料庫：資料放在測試程式裡（__db），所以不同瀏覽器看得到同一份
export const getFirestore=()=>({}),doc=(d,c,id)=>c+'/'+id,serverTimestamp=()=>0;
const snap=v=>({exists:()=>!!v,data:()=>v,metadata:{fromCache:false,hasPendingWrites:false}});
export const runTransaction=async(d,f)=>{for(;;){const w={};let ver;await f({get:async r=>{const x=await window.__db('get',r);if(x.err)throw{code:x.err};ver=x.ver;return snap(x.v)},set:(r,v)=>{w.r=r;w.v=v}});
  const o=await window.__db('set',w.r,w.v,ver);if(o.err)throw{code:o.err};if(o.ok)return}};
export const onSnapshot=(r,o,f,e)=>{let ver=-1;const go=async()=>{const x=await window.__db('get',r);if(x.err)return e({code:x.err});if(x.ver!==ver){ver=x.ver;f(snap(x.v))}setTimeout(go,60)};go();return()=>{}};
