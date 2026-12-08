import{e,peso,ids,byNew,beep,lc,pickPhoto,CATS,catsOf,rate,starsTxt,f,S,db,collection,doc,addDoc,setDoc,updateDoc,deleteDoc,onSnapshot,query,where,orderCard,mount,draw}from"../shared.js";
let rests=[],menu=[],oo=[],rv=[],rid=null,mu=null,ru=null;
const FLOW=o=>({new:["preparing","Accept order"],preparing:["ready","Ready for pickup"],ready:o.mode==="own"?["delivered","Delivered"]:null})[o.status]||null;
function watch(id){rid=id;menu=[];rv=[];if(mu)mu();if(ru)ru();mu=id?onSnapshot(collection(db,"restaurants",id,"menu"),s=>{menu=ids(s);draw()}):null;ru=id?onSnapshot(query(collection(db,"reviews"),where("restaurantId","==",id)),s=>{rv=ids(s);draw()},()=>{}):null}
function view(){
  const my=rests.filter(r=>r.ownerEmail===lc());
  if(!S.U.emailVerified||!my.length)return `<p class="mu">No restaurant is linked to ${e(S.U.email)}. Sign in with the Google account the admin registered for your restaurant.</p>`;
  const R=my[0];if(rid!==R.id)watch(R.id);
  const prof=`<h3>Restaurant profile</h3><div class="card"><div class="row"><span class="img"${R.logo?` style="background-image:url('${e(R.logo)}')"`:""}>${R.logo?"":e((R.name||"?")[0].toUpperCase())}</span><div class="row" style="gap:8px"><button class="g" data-act="logo">${R.logo?"Change logo":"Add logo"}</button><button class="g" data-act="rphoto">${R.img?"Change cover":"Add cover"}</button></div></div><h3 style="font-size:15px">Food categories (choose up to 4)</h3><div class="chips wrap">${CATS.map(c=>`<button class="chip${catsOf(R).includes(c)?" on":""}" data-act="cat" data-id="${e(c)}">${e(c)}</button>`).join("")}</div><h3 style="font-size:15px">Description</h3><textarea id="desc" rows="3" maxlength="160" placeholder="What do you serve? Specialties, opening hours...">${e(f.desc??R.desc??"")}</textarea><input id="mino" type="number" placeholder="Minimum order in pesos (optional)" value="${e(f.mino??R.minOrder??"")}"><button data-act="savedesc">Save profile</button></div>`;
  const live=oo.filter(o=>!["delivered","rejected"].includes(o.status)).sort(byNew);
  return `<h2>${e(R.name)}</h2>
  <button class="big ${R.open===false?"g":""}" data-act="open1">${R.open===false?"CLOSED. Tap to open":"OPEN. Tap to close"}</button>
  <button class="g big" data-act="auto">${R.autoAccept?"Auto-accept is ON":"Auto-accept is OFF"}</button>
  ${prof}
  <h3>Orders</h3>`+(live.map(o=>orderCard(o,FLOW(o),true,o.status==="new"?`<button class="g big" data-act="st" data-id="${o.id}" data-s="rejected">Reject</button>`:"")).join("")||`<p class="mu">No active orders. Keep this page open to hear new orders.</p>`)+
  `<h3>Reviews ${rate(R)}</h3>${[...rv].sort(byNew).slice(0,10).map(x=>`<div class="rv"><span class="star">${starsTxt(x.rating)}</span> <b>${e(x.name||"Customer")}</b><div class="mu">${e(x.comment||"")}</div></div>`).join("")||`<p class="mu">No reviews yet.</p>`}<h3>Menu</h3><div class="card"><textarea id="bulk" rows="5" placeholder="Paste menu. Start a section with #&#10;# Cakes&#10;Blueberry Cheesecake 21&#10;# Drinks&#10;Iced Tea 40">${e(f.bulk||"")}</textarea><button data-act="bulk">Add all items</button></div>`+
  menu.map(i=>`<div class="card"><div class="row"><b>${e(i.name)}</b><span>${peso(i.price)}</span></div><div class="row" style="margin-top:8px"><button class="g" data-act="avail" data-id="${i.id}">${i.available===false?"Sold out":"Available"}</button><button class="g" data-act="feat" data-id="${i.id}">${i.feat?"Featured":"Feature"}</button><button class="g" data-act="price" data-id="${i.id}">Price</button><button class="g" data-act="iphoto" data-id="${i.id}">Photo</button><button class="g" data-act="delitem" data-id="${i.id}">Remove</button></div></div>`).join("");
}
mount({
  googleOnly:true,hint:"Restaurant owners: sign in with the Google account the admin registered for your restaurant.",
  gate:()=>true,view,
  start:()=>onSnapshot(collection(db,"restaurants"),s=>{rests=ids(s);draw()},()=>{}),
  onUser:u=>{oo=[];if(!u||!u.emailVerified)return[];let first=true;
    return [onSnapshot(query(collection(db,"orders"),where("ownerEmail","==",lc())),s=>{if(!first&&s.docChanges().some(c=>c.type==="added"))beep();first=false;oo=ids(s);draw()},()=>{})]},
  act:async(a,id,b,v)=>{
    const R=rests.find(x=>x.id===rid);
    if(a==="st"&&((b.dataset.s==="rejected"&&!confirm("Reject this order?"))||(b.dataset.s==="delivered"&&!confirm("Mark this order as delivered?"))))return;
    if(a==="st")await updateDoc(doc(db,"orders",id),{status:b.dataset.s});
    else if(a==="open1")await updateDoc(doc(db,"restaurants",rid),{open:R.open===false});
    else if(a==="auto")await updateDoc(doc(db,"restaurants",rid),{autoAccept:!R.autoAccept});
    else if(a==="bulk"){
      let cur="";const L=[];
      for(const raw of v("bulk").split("\n")){const l=raw.trim(),h=l.match(/^#\s*(.+)$/);if(h){cur=h[1].trim();continue}const m=l.match(/^(.+?)\s*[-–:₱]*\s*(\d+(?:\.\d+)?)$/);if(m)L.push([m[1].trim(),+m[2],cur])}
      if(!L.length)return alert("Use one item per line, like: Tapsilog 130");
      for(const x of L)await addDoc(collection(db,"restaurants",rid,"menu"),x[2]?{name:x[0],price:x[1],mcat:x[2],available:true}:{name:x[0],price:x[1],available:true});
      f.bulk="";
    }
    else if(a==="avail"){const i=menu.find(x=>x.id===id);await updateDoc(doc(db,"restaurants",rid,"menu",id),{available:i.available===false})}
    else if(a==="feat"){const i=menu.find(x=>x.id===id);await updateDoc(doc(db,"restaurants",rid,"menu",id),{feat:!i.feat})}
    else if(a==="price"){const p=prompt("New price in pesos");if(+p>0)await updateDoc(doc(db,"restaurants",rid,"menu",id),{price:+p})}
    else if(a==="iphoto")pickPhoto(320).then(d=>d&&updateDoc(doc(db,"restaurants",rid,"menu",id),{img:d})).catch(x=>alert(x.message));
    else if(a==="logo")pickPhoto(256).then(d=>d&&updateDoc(doc(db,"restaurants",rid),{logo:d})).catch(x=>alert(x.message));
    else if(a==="cat"){const cur=catsOf(R),nx=cur.includes(id)?cur.filter(x=>x!==id):[...cur,id];if(nx.length>4)return alert("Choose up to 4 categories.");await updateDoc(doc(db,"restaurants",rid),{cats:nx})}
    else if(a==="savedesc"){await updateDoc(doc(db,"restaurants",rid),{desc:(f.desc!==undefined?f.desc.trim():R.desc||"").slice(0,160),minOrder:f.mino!==undefined?Math.max(0,+f.mino||0):R.minOrder||0});delete f.desc;delete f.mino}
    else if(a==="rphoto")pickPhoto([[640,.72,0],[1800,.85,900000]]).then(r=>r&&Promise.all([updateDoc(doc(db,"restaurants",rid),{img:r[0]}),setDoc(doc(db,"restaurants",rid,"media","cover"),{img:r[1]})])).catch(x=>alert(x.message));
    else if(a==="delitem")await deleteDoc(doc(db,"restaurants",rid,"menu",id));
  }
});
