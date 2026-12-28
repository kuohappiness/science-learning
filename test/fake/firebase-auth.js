// 測試用的假登入：localStorage __user 是目前登入的人，__next 是登入視窗會選的人
const U=id=>id&&{uid:id,displayName:{a:'小安',b:'小貝'}[id],providerData:[{providerId:'google.com'}]};let cb;
export const getAuth=()=>({}),signOut=async()=>{localStorage.removeItem('__user');setTimeout(()=>cb(null))};
export class GoogleAuthProvider{static credential(t){return JSON.parse(atob(t.split('.')[1])).uid}setCustomParameters(){}}
export const signInWithPopup=async()=>{const u=localStorage.getItem('__next');localStorage.setItem('__user',u);setTimeout(()=>cb(U(u)))};
export const signInWithCredential=async(a,u)=>localStorage.setItem('__user',u);
export const onAuthStateChanged=(a,f)=>{cb=f;setTimeout(()=>f(U(localStorage.getItem('__user'))))};
