import{byNew,beep,lc,e,inp,f,S,db,collection,doc,setDoc,onSnapshot,updateDoc,query,where,ids,serverTimestamp,orderCard,mount,draw}from"../shared.js";
let isR=false,req=null,ro=[],rm=[];
const RIDER={ready:["claimed","Claim this order"],claimed:["out","Picked up"],out:["delivered","Delivered"]};
const gate=()=>!S.U.emailVerified?`<p class="mu">Please sign in with Google to continue.</p>`:
  req?.status==="pending"?`<div class="card"><h2>Application sent</h2><p class="mu">The admin will review it. This page updates by itself when you are approved.</p></div>`:
  req?.status==="rejected"?`<div class="card"><h2>Application not approved</h2><p class="mu">Please contact the admin.</p></div>`:
  `<div class="card"><h2>Become a Liwliwa rider</h2><p class="mu">Signed in as ${e(S.U.email)}. Send your details and the admin will approve you.</p>${inp("rn","Full name")}${inp("rp","Mobile number","tel")}<button class="big" data-act="apply">Apply to be a rider</button></div>`;
mount({
  googleOnly:true,hint:"New rider? Sign in with Google to apply. Approved riders sign in the same way.",
  gate:()=>true,
  view:()=>!isR?gate():
    `<h3>Orders to pick up</h3>`+(ro.map(o=>orderCard(o,RIDER[o.status],true)).join("")||`<div class="empty">No orders waiting.<br>Keep this page open to hear new orders.</div>`)+
    `<h3>My deliveries</h3>`+(rm.filter(o=>o.status!=="delivered").sort(byNew).map(o=>orderCard(o,RIDER[o.status],true)).join("")||`<div class="empty">None yet.</div>`),
  onUser:u=>{
    isR=false;req=null;ro=[];rm=[];if(!u||!u.emailVerified)return[];
    const em=lc();let inner=[],first=true;
    const stop=()=>{inner.forEach(x=>x());inner=[]};
    const a=onSnapshot(doc(db,"riders",em),s=>{
      const was=isR;isR=s.exists();
      if(isR&&!was)inner=[
        onSnapshot(query(collection(db,"orders"),where("mode","==","pool"),where("status","==","ready")),t=>{if(!first&&t.docChanges().some(c=>c.type==="added"))beep();first=false;ro=ids(t);draw()},()=>{}),
        onSnapshot(query(collection(db,"orders"),where("riderEmail","==",em)),t=>{rm=ids(t);draw()},()=>{})];
      if(!isR){stop();ro=[];rm=[]}
      draw();
    },()=>{});
    const b=onSnapshot(doc(db,"riderRequests",em),s=>{req=s.exists()?s.data():null;draw()},()=>{});
    return [a,b,stop];
  },
  act:async(a,id,b,v)=>{
    if(a==="st"&&((b.dataset.s==="claimed"&&!confirm("Claim this order? You must deliver it."))||(b.dataset.s==="delivered"&&!confirm("Mark this order as delivered?"))))return;
    if(a==="st")await updateDoc(doc(db,"orders",id),b.dataset.s==="claimed"?{status:"claimed",riderEmail:lc()}:{status:b.dataset.s});
    else if(a==="apply"){
      if(!v("rn")||!v("rp"))return alert("Please enter your name and mobile number.");
      await setDoc(doc(db,"riderRequests",lc()),{email:lc(),name:v("rn"),phone:v("rp"),status:"pending",createdAt:serverTimestamp()});
    }
  }
});
