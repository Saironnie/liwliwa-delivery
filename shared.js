import{initializeApp}from"https://www.gstatic.com/firebasejs/10.12.2/firebase-app.js";
import{getAuth,onAuthStateChanged,GoogleAuthProvider,signInWithPopup,signInWithEmailAndPassword,createUserWithEmailAndPassword,signOut,setPersistence,browserLocalPersistence}from"https://www.gstatic.com/firebasejs/10.12.2/firebase-auth.js";
import{getFirestore}from"https://www.gstatic.com/firebasejs/10.12.2/firebase-firestore.js";
export{collection,doc,addDoc,setDoc,getDoc,updateDoc,deleteDoc,onSnapshot,query,where,getDocs,serverTimestamp,increment,writeBatch}from"https://www.gstatic.com/firebasejs/10.12.2/firebase-firestore.js";
const NAME=["owner","rider","admin"].find(n=>location.pathname.startsWith("/"+n+"/"))||"customer";
const app=initializeApp({apiKey:"AIzaSyCnTKSubgcOg_-iawLnc48vnt346EkvqdU",authDomain:"liwliwa-delivery.firebaseapp.com",projectId:"liwliwa-delivery",storageBucket:"liwliwa-delivery.firebasestorage.app",messagingSenderId:"837261615973",appId:"1:837261615973:web:2e8a1c3b745cf274aab78c",measurementId:"G-GGVEMLXJW2"},NAME);
export const auth=getAuth(app),db=getFirestore(app);
setPersistence(auth,browserLocalPersistence).catch(()=>{});
const css=document.createElement("style");css.textContent=`
:root{--bg:#fff;--s2:#f5f5f7;--line:#ececf0;--or:#f26a1b;--or2:#ff8f4a;--tx:#1b1b1f;--mu:#8a8a94;--ok:#2fb457;--bad:#e5484d}
*{box-sizing:border-box;-webkit-tap-highlight-color:transparent}
[hidden]{display:none!important}
body{margin:0;background:var(--bg);color:var(--tx);font:15px/1.45 Inter,system-ui,sans-serif;padding-bottom:calc(88px + env(safe-area-inset-bottom))}
h1,h2,h3{margin:0;font-weight:700;letter-spacing:-.01em}
h2{font-size:21px}
h3{font-size:17px;margin:22px 0 10px}
header{position:sticky;top:0;z-index:5;display:flex;justify-content:space-between;align-items:center;gap:10px;padding:12px 16px;background:rgba(255,255,255,.93);backdrop-filter:blur(10px);-webkit-backdrop-filter:blur(10px);border-bottom:1px solid var(--line)}
.brand{display:flex;align-items:center;gap:10px;min-width:0}
.brand i{flex:none;width:34px;height:34px;border-radius:10px;background:linear-gradient(135deg,var(--or2),var(--or));color:#fff;display:grid;place-items:center;font:700 17px Inter,system-ui,sans-serif;font-style:normal}
.brand i.mark{width:50px;border-radius:0;background:url("${new URL("./img/logo/mark.png",import.meta.url).href}") center/contain no-repeat}
.biglogo{display:block;width:min(240px,70%);height:auto;margin:4px auto 16px}
header h1{font-size:18px;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
#auth{min-height:36px;padding:0 14px;font-size:13px;flex:none}
main{padding:16px;max-width:560px;margin:auto}
.card{background:#fff;border:1px solid var(--line);border-radius:16px;padding:16px;margin-bottom:12px;box-shadow:0 2px 10px rgba(20,20,30,.04)}
button{background:var(--or);color:#fff;border:0;border-radius:12px;min-height:46px;padding:0 18px;font:600 15px Inter,system-ui,sans-serif;transition:transform .12s,opacity .12s}
button:active{transform:scale(.97)}
button:disabled{opacity:.55}
button.g{background:#fff;color:var(--or);border:1px solid var(--or)}
button.big{width:100%;min-height:54px;font-size:16px;margin-top:12px;border-radius:14px}
button:focus-visible,input:focus-visible,textarea:focus-visible{outline:2px solid var(--or);outline-offset:2px}
input,textarea{width:100%;min-height:48px;padding:12px 14px;margin:5px 0 10px;background:var(--s2);color:var(--tx);border:1px solid transparent;border-radius:12px;font:16px Inter,system-ui,sans-serif}
input:focus,textarea:focus{border-color:var(--or);background:#fff}
.row{display:flex;justify-content:space-between;align-items:center;gap:10px;flex-wrap:wrap}
.mu{color:var(--mu);font-size:14px}
.empty{text-align:center;color:var(--mu);padding:56px 16px;border:1px dashed var(--line);border-radius:16px}
.banner{border-radius:18px;padding:18px;background:linear-gradient(135deg,var(--or2),var(--or));color:#fff;margin:12px 0 14px}
.banner b{display:block;font-size:18px;line-height:1.25;margin-bottom:4px}
.banner span{font-size:13px;opacity:.92}
.chips{display:flex;gap:8px;overflow-x:auto}
.chip{flex:none;min-height:36px;padding:0 14px;background:var(--s2);color:var(--tx);font-weight:500;font-size:14px;border-radius:99px}
.chip.on{background:var(--or);color:#fff}
.img{flex:none;width:68px;height:68px;border-radius:14px;background:linear-gradient(135deg,#ffe9db,#ffd2b3) center/cover;color:var(--or);display:grid;place-items:center;font:700 24px Inter,system-ui,sans-serif}
.rcard{display:flex;align-items:center;gap:14px;width:100%;text-align:left;background:#fff;color:var(--tx);border:1px solid var(--line);border-radius:16px;padding:12px;margin-bottom:12px;min-height:92px;box-shadow:0 2px 10px rgba(20,20,30,.04)}
.rt{flex:1;min-width:0;display:flex;flex-direction:column;gap:1px}
.rt b{font-size:16px}
.rt small{color:var(--mu);font-size:13px}
.rt em{font-style:normal;font-size:12px;font-weight:600;color:var(--ok)}
.rt em.off{color:var(--bad)}
.chev{color:var(--or);font-size:26px}
.cover{position:relative;height:190px;border-radius:20px;background:linear-gradient(135deg,#ffe9db,#ffc9a3) center/cover;display:grid;place-items:center;font:700 64px Inter,system-ui,sans-serif;color:var(--or)}
.cover .back{position:absolute;left:12px;top:12px;width:40px;min-height:40px;padding:0;border-radius:50%;background:#fff;color:var(--tx);font-size:24px;box-shadow:0 2px 8px rgba(0,0,0,.15)}
.item{display:flex;align-items:center;gap:12px;padding:12px 0;border-bottom:1px solid var(--line)}
.it{flex:1;min-width:0}
.price{color:var(--or);font-weight:700}
.step{display:flex;align-items:center;gap:8px}
.step b{min-width:18px;text-align:center}
.step button,.addb{width:36px;min-height:36px;padding:0;border-radius:50%;font-size:20px}
.cartbar{position:fixed;left:16px;right:16px;bottom:calc(76px + env(safe-area-inset-bottom));z-index:4;display:flex;justify-content:space-between;align-items:center;min-height:54px;border-radius:16px;box-shadow:0 8px 24px rgba(242,106,27,.35)}
.total{font-weight:700;font-size:17px}
.total span:last-child{color:var(--or)}
.pay{display:flex;align-items:center;gap:12px}
.pay.off{opacity:.5}
.radio{width:20px;height:20px;border-radius:50%;border:2px solid var(--line);flex:none}
.radio.on{border:6px solid var(--or)}
.ocard{display:block;width:100%;text-align:left;background:#fff;color:var(--tx);border:1px solid var(--line);border-radius:16px;padding:14px;margin-bottom:12px;min-height:0;font-weight:400;box-shadow:0 2px 10px rgba(20,20,30,.04)}
.steps{display:flex;margin:22px 0}
.stp{flex:1;text-align:center;position:relative;font-size:12px;color:var(--mu)}
.stp span{position:relative;z-index:1;display:grid;place-items:center;width:30px;height:30px;margin:0 auto 6px;border-radius:50%;background:var(--s2);font-weight:700}
.stp.on{color:var(--tx)}
.stp.on span{background:var(--ok);color:#fff}
.stp+.stp::before{content:"";position:absolute;top:14px;right:50%;width:100%;height:2px;background:var(--line)}
.stp+.stp.on::before{background:var(--ok)}
.success{text-align:center;padding:20px 0 4px}
.check{display:grid;place-items:center;width:84px;height:84px;margin:0 auto 14px;border-radius:50%;background:var(--ok);color:#fff;font-size:44px}
.acct{display:flex;align-items:center;gap:14px;margin:6px 0 18px}
.avatar{width:56px;height:56px;border-radius:50%;background:var(--s2);color:var(--or);display:grid;place-items:center;font:700 22px Inter,system-ui,sans-serif}
.rowb{display:flex;justify-content:space-between;align-items:center;width:100%;background:var(--s2);color:var(--tx);min-height:52px;margin-bottom:10px;border-radius:14px}
.st{font-size:12px;font-weight:600;padding:4px 10px;border-radius:99px;background:#fff1e8;color:var(--or)}
.s-ready,.s-claimed,.s-out{background:#e4f4f2;color:#1d8f87}
.s-delivered{background:#e8f7ed;color:var(--ok)}
.s-rejected{background:#fdecec;color:var(--bad)}
.prog{display:flex;gap:4px;margin:12px 0 4px}
.prog i{flex:1;height:3px;border-radius:2px;background:var(--line)}
.prog i.on{background:var(--or)}
nav{position:fixed;bottom:0;left:0;right:0;z-index:5;display:flex;background:#fff;border-top:1px solid var(--line);padding-bottom:env(safe-area-inset-bottom)}
nav button{flex:1;display:flex;flex-direction:column;align-items:center;gap:3px;background:none;color:var(--mu);border-radius:0;min-height:62px;padding:8px 2px;font-size:12px;font-weight:500}
nav button.on{color:var(--or)}
.welcome{display:flex;flex-direction:column;align-items:center;text-align:center;min-height:calc(100vh - 120px);justify-content:center;padding:16px 4px}
.wlogo{width:92px;height:92px;border-radius:26px;background:linear-gradient(135deg,var(--or2),var(--or));color:#fff;display:grid;place-items:center;font:700 44px Inter,system-ui,sans-serif;box-shadow:0 14px 34px rgba(242,106,27,.35)}
.welcome h1{font-size:30px;margin:22px 0 6px}
.wlist{list-style:none;padding:0;margin:22px 0 8px;text-align:left;width:100%}
.wlist li{display:flex;gap:12px;align-items:center;padding:10px 0}
.wlist li::before{content:"✓";flex:none;width:26px;height:26px;border-radius:50%;background:#fff1e8;color:var(--or);display:grid;place-items:center;font-weight:700;font-size:14px}
.ds{color:var(--mu);font-size:13px;display:-webkit-box;-webkit-line-clamp:2;-webkit-box-orient:vertical;overflow:hidden}
.star{color:#f5a524}
.stars{display:flex;gap:2px;margin:6px 0}
.stars button{background:none;color:#d6d6dc;font-size:34px;min-height:44px;padding:0 4px}
.stars button.on{color:#f5a524}
.rv{padding:12px 0;border-bottom:1px solid var(--line)}
.pill{display:inline-block;padding:3px 10px;border-radius:99px;background:#fff1e8;color:var(--or);font-size:12px;font-weight:600}
.chips.wrap{flex-wrap:wrap;overflow:visible}
.maplink{display:flex;align-items:center;justify-content:center;min-height:46px;margin-top:10px;border:1px solid var(--or);border-radius:12px;color:var(--or);font-weight:600;text-decoration:none}
[data-sec]{scroll-margin-top:56px}
.cover2{position:relative;height:210px;margin:-16px -16px 0;background:linear-gradient(135deg,#ffe9db,#ffc9a3) center/cover}
.cbtns{position:absolute;left:12px;right:12px;top:12px;display:flex;justify-content:space-between;gap:8px}
.cgrp{display:flex;gap:8px}
.cb{width:44px;height:44px;min-height:44px;padding:0;border-radius:50%;background:#fff;color:var(--tx);box-shadow:0 2px 8px rgba(0,0,0,.18);display:grid;place-items:center}
.cb svg{width:20px;height:20px}
.scard{position:relative;margin-top:-44px;background:#fff;border:1px solid var(--line);border-radius:22px;padding:16px;box-shadow:0 4px 18px rgba(20,20,30,.08)}
.srow{display:flex;gap:14px;align-items:center}
.slogo{flex:none;width:76px;height:76px;border-radius:16px;border:1px solid var(--line);background:#fff center/cover;display:grid;place-items:center;font:700 28px Inter,system-ui,sans-serif;color:var(--or)}
.scard h2{font-size:20px;line-height:1.2}
.rchip{display:inline-flex;gap:4px;align-items:center;background:var(--s2);border-radius:8px;padding:4px 8px;font-weight:700;font-size:14px;margin-top:6px}
.meta{display:flex;flex-wrap:wrap;gap:6px 16px;margin-top:14px;font-weight:600;font-size:14px}
.vcards{display:flex;gap:10px;overflow-x:auto;margin:14px -16px 0;padding:0 16px 2px}
.vc{flex:none;min-width:220px;border:1.5px solid var(--tx);border-radius:16px;padding:12px 14px;background:#fff}
.vc.ok{background:#eaf6ee;border-color:var(--ok)}
.mtabs{display:flex;gap:6px;overflow-x:auto;position:sticky;top:0;z-index:4;background:#fff;margin:14px -16px 0;padding:8px 16px;border-bottom:1px solid var(--line)}
.mtabs button{flex:none;background:var(--s2);color:var(--tx);min-height:38px;padding:0 14px;font-weight:600;border-radius:99px}
.hrow{display:flex;gap:12px;overflow-x:auto;margin:0 -16px;padding:0 16px 4px}
.fcard{flex:none;width:158px}
.fcard b{display:block;margin-top:8px}
.fimg{position:relative;height:158px;border-radius:18px;background:linear-gradient(135deg,#d7efe9,#bfe3d9) center/cover;display:grid;place-items:center;font:700 40px Inter,system-ui,sans-serif;color:var(--or)}
.fimg .addb{position:absolute;right:8px;bottom:8px;width:42px;min-height:42px;background:#fff;color:var(--or);box-shadow:0 2px 8px rgba(0,0,0,.18)}
.cartbar.bar{background:#fff;color:var(--mu);border:1px solid var(--line);box-shadow:0 4px 16px rgba(20,20,30,.1);justify-content:center;font-weight:600}
@media (prefers-reduced-motion:reduce){button{transition:none}}
`;
document.head.append(css);
const fl=document.createElement("link");fl.rel="stylesheet";fl.href="https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600;700&display=swap";document.head.append(fl);

export const $=s=>document.querySelector(s);
export const e=s=>String(s??"").replace(/[&<>"']/g,c=>"&#"+c.charCodeAt(0)+";");
export const peso=n=>"₱"+Math.round(n);
export const ids=s=>s.docs.map(d=>({id:d.id,...d.data()}));
export const byNew=(a,b)=>(b.createdAt?.seconds||9e9)-(a.createdAt?.seconds||9e9);
export const beep=()=>{try{const c=new AudioContext(),o=c.createOscillator();o.connect(c.destination);o.frequency.value=880;o.start();o.stop(c.currentTime+.6)}catch{}};
const draw2=(im,w,q)=>{const k=Math.min(1,w/Math.max(im.width,im.height)),c=document.createElement("canvas");c.width=Math.round(im.width*k);c.height=Math.round(im.height*k);c.getContext("2d").drawImage(im,0,0,c.width,c.height);return c.toDataURL("image/jpeg",q)};
export const pickPhoto=(spec=640)=>new Promise((res,rej)=>{const many=Array.isArray(spec),specs=many?spec:[[spec,.72,0]],i=document.createElement("input");i.type="file";i.accept="image/*";i.onchange=()=>{const fl=i.files[0];if(!fl)return res(null);const im=new Image(),u=URL.createObjectURL(fl);im.onload=()=>{const out=specs.map(([w,q,cap])=>{let d=draw2(im,w,q),t=0;while(cap&&d.length>cap&&t++<6){w*=.85;q=Math.max(.5,q-.05);d=draw2(im,w,q)}return d});URL.revokeObjectURL(u);res(many?out:out[0])};im.onerror=()=>rej(new Error("That photo could not be read. Please choose a JPG or PNG."));im.src=u};i.click()});
export const CATS=["Filipino","Burgers","Pizza","Chicken","Seafood","Noodles & rice","Coffee & drinks","Desserts","Other"];
export const catsOf=r=>Array.isArray(r.cats)?r.cats:(r.cat?[r.cat]:[]);
export const rate=r=>r.rCount?`<span class="star">★</span> ${(r.rSum/r.rCount).toFixed(1)} (${r.rCount})`:"New";
export const starsTxt=n=>"★".repeat(n)+"☆".repeat(5-n);
export const f={};
export const S={U:null,login:false,tab:null,ready:false};
export const lc=()=>S.U.email.toLowerCase();
export const inp=(id,ph,t="text")=>`<input id="${id}" type="${t}" placeholder="${ph}" value="${e(f[id]||"")}">`;
export const LBL={new:"Waiting for restaurant",preparing:"Preparing",ready:"Ready, waiting for rider",claimed:"Rider going to restaurant",out:"Out for delivery",delivered:"Delivered",rejected:"Rejected"};
const P={new:1,preparing:2,ready:2,claimed:3,out:3,delivered:4};
const mapLink=p=>p&&Number.isFinite(p.lat)&&Number.isFinite(p.lng)?`<a class="maplink" href="https://www.google.com/maps/search/?api=1&query=${p.lat},${p.lng}" target="_blank" rel="noopener">📍 Open customer pin in Maps</a>`:"";
export const orderCard=(o,nx,cust,extra="")=>`<div class="card"><div class="row"><b class="rn">${e(o.restaurantName)}</b><span class="st s-${o.status}">${LBL[o.status]||e(o.status)}</span></div><div class="mu" style="margin-top:6px">${o.items.map(i=>i.qty+"× "+e(i.name)+(i.size?" ("+e(i.size)+")":"")).join(", ")}</div>${!cust&&!nx&&P[o.status]?`<div class="prog">${[1,2,3,4].map(n=>`<i class="${n<=P[o.status]?"on":""}"></i>`).join("")}</div>`:""}<div class="row total" style="margin-top:10px"><span class="mu">Cash on delivery, includes ${peso(o.fee||0)} delivery</span><span>${peso(o.total+(o.fee||0))}</span></div>${cust?`<div style="margin-top:8px">${e(o.name)}, ${e(o.phone)}</div><div class="mu">${e(o.address)}</div>${mapLink(o.pin)}`:""}${nx?`<button class="big" data-act="st" data-id="${o.id}" data-s="${nx[0]}">${nx[1]}</button>`:""}${extra}</div>`;
const loginFull=()=>`<div class="card"><h2>Sign in</h2><p class="mu">${cfg.phone?"Sign in to place and track your orders.":"Restaurants, riders and admin: use the Google account registered for you."}</p><button data-act="google">Continue with Google</button><p class="mu">${cfg.phone?"Or use your mobile number":"Or use email"}</p>${cfg.phone?inp("em","Mobile number, like 09123456789","tel"):inp("em","Email","email")}${inp("pw","Password, 6 or more characters","password")}<div class="row"><button data-act="signin">Sign in</button><button class="g" data-act="signup">Create account</button></div></div>`;

const logo=()=>`<img class="biglogo" src="${new URL("./img/logo/full.png",import.meta.url).href}" alt="Liwliwa Delivery" width="600" height="521">`;
const loginV=()=>logo()+(cfg.googleOnly?`<div class="card"><h2>Sign in</h2><p class="mu">${cfg.hint||"Sign in with the Google account registered for you."}</p><button class="big" data-act="google">Continue with Google</button></div>`:loginFull());
const IC={menu:'<path d="M8 6h12M8 12h12M8 18h12M4 6h.01M4 12h.01M4 18h.01"/>',reviews:'<path d="M12 4l2.4 5 5.4.7-4 3.8 1 5.4-4.8-2.7L7.2 19l1-5.4-4-3.8 5.4-.7z"/>',home:'<path d="M3 11l9-8 9 8M5 10v10h5v-6h4v6h5V10"/>',cart:'<path d="M3 4h2l2.4 11h10.2L20 7H6.5M10 20h.01M17 20h.01"/>',orders:'<path d="M6 3h12v18l-3-2-3 2-3-2-3 2zM9 8h6M9 12h6"/>',account:'<circle cx="12" cy="8" r="4"/><path d="M4 21c1-4 4-6 8-6s7 2 8 6"/>'};
let cfg;
const tabs=()=>typeof cfg.tabs==="function"?cfg.tabs():cfg.tabs;
const mail=s=>{if(!cfg.phone)return s;let n=s.replace(/\D/g,"");if(n.startsWith("0"))n="63"+n.slice(1);if(!/^639\d{9}$/.test(n))throw new Error("Enter a valid mobile number, like 09123456789.");return n+"@liwliwa.app"};
export function draw(force){
  const a=document.activeElement;
  if(!force&&a&&a.closest("#m")&&/INPUT|TEXTAREA/.test(a.tagName))return;
  if(!S.ready){$("#m").innerHTML='<div class="empty">Loading...</div>';return}
  $("#auth").textContent=S.U?"Sign out":"Sign in";
  const T=tabs();if(T)$("#nav").innerHTML=T.map(([k,l])=>`<button data-act="tab" data-id="${k}" class="${S.tab===k?"on":""}"><svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${IC[k]||""}</svg><span>${l}</span></button>`).join("");
  const hn=!!(cfg.hideNav&&cfg.hideNav());$("header").hidden=hn||!!(cfg.hideHead&&cfg.hideHead());if(T)$("#nav").style.display=hn?"none":"";
  $("#m").innerHTML=(S.login||(!S.U&&cfg.gate(S.tab)))?loginV():cfg.view();
}
export function mount(c){
  cfg=c;const T0=tabs();S.tab=T0?T0[0][0]:null;
  if(!T0)$("#nav").style.display="none";
  $("#auth").onclick=()=>{if(S.U){if(confirm("Sign out of your account?"))signOut(auth)}else{S.login=true;draw(true)}};
  let busy=false;
  document.addEventListener("input",x=>{if(x.target.id)f[x.target.id]=x.target.value});
  document.addEventListener("click",async ev=>{
    const b=ev.target.closest("[data-act]");if(!b)return;
    const a=b.dataset.act,id=b.dataset.id,v=k=>(f[k]||"").trim();
    if(busy)return;busy=true;
    try{
      if(a==="tab"){S.tab=id;S.login=false}
      else if(a==="google"){await signInWithPopup(auth,new GoogleAuthProvider());S.login=false}
      else if(a==="signin"||a==="signup"){await(a==="signin"?signInWithEmailAndPassword:createUserWithEmailAndPassword)(auth,mail(v("em")),f.pw||"");S.login=false}
      else await c.act(a,id,b,v);
    }catch(x){alert(x.message)}
    busy=false;draw(true);
  });
  let un=[];
  onAuthStateChanged(auth,async u=>{S.U=u;un.forEach(x=>x());un=(await c.onUser(u))||[];S.ready=true;draw(true)});
  setTimeout(()=>{if(!S.ready){S.ready=true;draw(true)}},4000);
  c.start&&c.start();
  draw(true);
}
