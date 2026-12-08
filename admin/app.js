import{e,peso,ids,inp,f,S,db,pickPhoto,collection,doc,addDoc,setDoc,updateDoc,deleteDoc,onSnapshot,getDocs,mount,draw}from"../shared.js";
let adm=false,rests=[],riders=[],reqs=[];
const view=()=>!adm?`<p class="mu">This account is not the admin. Sign in with the admin Gmail.</p>`:
  `<div class="card"><h2>Add restaurant</h2>${inp("rname","Restaurant name")}${inp("rmail","Owner Google email","email")}${inp("rfee","Delivery fee in pesos","number")}<button data-act="radd">Add restaurant</button></div>`+
  rests.map(r=>`<div class="card"><div class="row"><b>${e(r.name)}</b><span class="mu">${r.active===false?"hidden":"live"}, fee ${peso(r.fee||0)}</span></div><div class="mu">${e(r.ownerEmail)}</div><div class="mu">Delivery: ${r.mode==="own"?"restaurant's own riders":"Liwliwa riders"}</div><div class="row" style="margin-top:8px"><button class="g" data-act="rtog" data-id="${r.id}">${r.active===false?"Show":"Hide"}</button><button class="g" data-act="rphoto" data-id="${r.id}">Photo</button><button class="g" data-act="rfeeset" data-id="${r.id}">Fee</button><button class="g" data-act="rmode" data-id="${r.id}">Riders</button><button class="g" data-act="rdel" data-id="${r.id}">Delete</button></div></div>`).join("")+
  `<h3>Rider applications</h3>`+(reqs.filter(x=>x.status==="pending").map(x=>`<div class="card"><b>${e(x.name)}</b><div class="mu">${e(x.id)}</div><div class="mu">${e(x.phone)}</div><div class="row" style="margin-top:8px"><button data-act="rapp" data-id="${x.id}">Approve</button><button class="g" data-act="rrej" data-id="${x.id}">Reject</button></div></div>`).join("")||`<div class="empty">No pending applications.</div>`)+
  `<h3>Approved riders</h3>`+(riders.map(x=>`<div class="card row"><div><b>${e(x.name||"")}</b><div class="mu">${e(x.id)}${x.phone?", "+e(x.phone):""}</div></div><button class="g" data-act="ridel" data-id="${x.id}">Remove</button></div>`).join("")||`<div class="empty">No riders yet.</div>`);
mount({
  googleOnly:true,
  gate:()=>true,view,
  start:()=>onSnapshot(collection(db,"restaurants"),s=>{rests=ids(s);draw()},()=>{}),
  onUser:async u=>{adm=false;riders=[];if(!u)return[];
    try{await getDocs(collection(db,"admins"));adm=true}catch{}
    return adm?[onSnapshot(collection(db,"riders"),s=>{riders=ids(s);draw()},()=>{}),onSnapshot(collection(db,"riderRequests"),s=>{reqs=ids(s);draw()},()=>{})]:[]},
  act:async(a,id,b,v)=>{
    const R=rests.find(x=>x.id===id);
    if(a==="radd"){if(!v("rname")||!v("rmail"))return alert("Enter the restaurant name and owner email.");await addDoc(collection(db,"restaurants"),{name:v("rname"),ownerEmail:v("rmail").toLowerCase(),fee:+f.rfee||0,mode:"pool",open:true,active:true});f.rname=f.rmail=f.rfee=""}
    else if(a==="rtog")await updateDoc(doc(db,"restaurants",id),{active:R.active===false});
    else if(a==="rphoto")pickPhoto([[640,.72,0],[1800,.85,900000]]).then(r=>r&&Promise.all([updateDoc(doc(db,"restaurants",id),{img:r[0]}),setDoc(doc(db,"restaurants",id,"media","cover"),{img:r[1]})])).catch(x=>alert(x.message));
    else if(a==="rfeeset"){const p=prompt("Delivery fee in pesos",R.fee||0);if(p!==null&&+p>=0)await updateDoc(doc(db,"restaurants",id),{fee:+p})}
    else if(a==="rmode")await updateDoc(doc(db,"restaurants",id),{mode:R.mode==="own"?"pool":"own"});
    else if(a==="rdel"&&confirm("Delete this restaurant?"))await deleteDoc(doc(db,"restaurants",id));
    else if(a==="rapp"){if(!confirm("Approve this rider? Check their identity first."))return;const x=reqs.find(q=>q.id===id);await setDoc(doc(db,"riders",id),{email:id,name:x.name,phone:x.phone});await updateDoc(doc(db,"riderRequests",id),{status:"approved"})}
    else if(a==="rrej"&&confirm("Reject this application?"))await updateDoc(doc(db,"riderRequests",id),{status:"rejected"});
    else if(a==="ridel"&&confirm("Remove this rider?")){await deleteDoc(doc(db,"riders",id));await deleteDoc(doc(db,"riderRequests",id))}
  }
});
