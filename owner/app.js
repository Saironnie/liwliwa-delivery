import{e,peso,ids,byNew,beep,lc,pickPhoto,CATS,catsOf,rate,starsTxt,f,S,db,collection,doc,addDoc,setDoc,updateDoc,deleteDoc,onSnapshot,query,where,orderCard,mount,draw,$,auth}from"../shared.js";
import"./styles.js";
let rests=[],menu=[],oo=[],rv=[],rid=null,mu=null,ru=null;
const FLOW=o=>({new:["preparing","Accept order"],preparing:["ready","Ready for pickup"],ready:o.mode==="own"?["delivered","Delivered"]:null})[o.status]||null;
function watch(id){rid=id;menu=[];rv=[];if(mu)mu();if(ru)ru();mu=id?onSnapshot(collection(db,"restaurants",id,"menu"),s=>{menu=ids(s);draw()}):null;ru=id?onSnapshot(query(collection(db,"reviews"),where("restaurantId","==",id)),s=>{rv=ids(s);draw()},()=>{}):null}
let loaded=false,drawer=false,edit=null,addMode="one",tt=null;
const up=new Set(); // photos currently uploading
const mine=()=>S.U&&S.U.emailVerified?rests.find(r=>r.ownerEmail===lc()):null;
const bg=u=>u?` style="background-image:url('${e(u)}')"`:"";
const initial=n=>e((n||"?")[0].toUpperCase());
const live=()=>oo.filter(o=>!["delivered","rejected"].includes(o.status)).sort(byNew);

function toast(msg,bad){const t=$("#toast");t.textContent=msg;t.className=bad?"bad":"";t.hidden=false;clearTimeout(tt);tt=setTimeout(()=>t.hidden=true,bad?5000:2500)}
// Show "Uploading…" on the photo until the server confirms the save.
function photo(key,spec,save,label){
  pickPhoto(spec).then(async d=>{if(!d)return;up.add(key);draw(true);
    try{await save(d);toast(label+" saved")}finally{up.delete(key);draw(true)}
  }).catch(x=>toast(label+" not saved. "+x.message,true));
}

// Runs on every redraw: keeps the header, bottom bar and side menu in step with the sign-in state.
function tabs(){
  const R=mine(),n=live().filter(o=>o.status==="new").length;
  document.body.classList.toggle("linked",!!R);
  if(!R){drawer=false;if(S.tab&&S.tab!=="orders")S.tab="orders"}
  $("header h1").textContent=R?R.name:"Liwliwa Owner";
  const i=$(".brand i");i.classList.toggle("mark",!R);i.textContent=!R||R.logo?"":(R.name||"?")[0].toUpperCase();i.style.backgroundImage=R&&R.logo?`url('${R.logo}')`:"";
  $("#scrim").hidden=$("#drawer").hidden=!drawer;
  if(R)$("#drawer").innerHTML=`<div class="who"><b>${e(R.name)}</b><div class="mu">${e(S.U.email)}</div></div>${[["profile","Restaurant profile"],["orders","Orders"],["menu","Menu"],["reviews","Reviews"]].map(([k,l])=>`<button data-act="go" data-id="${k}" class="${S.tab===k?"on":""}">${l}</button>`).join("")}<button class="out" data-act="signout">Sign out</button>`;
  return [["orders",n?`Orders<b class="badge">${n}</b>`:"Orders"],["menu","Menu"],["reviews","Reviews"]];
}

const sw=(act,on,title,sub)=>`<button class="sw" role="switch" aria-checked="${on}" data-act="${act}"><span>${title}<small>${sub}</small></span><i></i></button>`;
function setupCard(R){
  const steps=[["profile","Add your logo",!!R.logo],["profile","Add a cover photo",!!R.img],["profile","Choose food categories",catsOf(R).length>0],["menu","Add your menu items",menu.length>0]];
  const done=steps.filter(x=>x[2]).length;
  return done===steps.length?"":`<div class="card"><div class="row"><b>Finish your setup</b><span class="mu">${done} of ${steps.length} done</span></div>${steps.map(([k,l,d])=>`<button class="todo${d?" done":""}" data-act="go" data-id="${k}"><span>${d?"✓":""}</span>${l}</button>`).join("")}</div>`;
}
function ordersV(R){
  const L=live();
  return `<div class="card tight">${sw("open1",R.open!==false,R.open===false?"Closed":"Open for orders",R.open===false?"Customers cannot order right now":"Customers can order now")}${sw("auto",!!R.autoAccept,"Auto-accept orders",R.autoAccept?"New orders go straight to Preparing":"You accept each order yourself")}</div>${setupCard(R)}<div class="sec">Active orders (${L.length})</div>`+
  (L.map(o=>orderCard(o,FLOW(o),true,o.status==="new"?`<button class="g big" data-act="st" data-id="${o.id}" data-s="rejected">Reject</button>`:"")).join("")||`<div class="empty">No active orders.<br>Keep this page open to hear new orders.</div>`);
}

function itemV(i){
  const out=i.available===false,busy=up.has(i.id),ed=edit===i.id;
  return `<div class="card mi${out?" out":""}"><div class="mihead"><button class="thumb${i.img?" has":""}${busy?" busy":""}" data-act="iphoto" data-id="${i.id}"${bg(i.img)} aria-label="${i.img?"Change":"Add"} photo for ${e(i.name)}">${i.img?(busy?"":`<span class="tick">✓</span>`):"+ Photo"}</button><div class="it"><b>${e(i.name)}</b>${i.size?`<div class="mu">${e(i.size)}</div>`:""}<div class="price">${peso(i.price)}</div><span class="tag${i.img?" ok":""}">${busy?"Uploading photo…":i.img?"Photo added":"No photo yet"}</span></div></div>
  <div class="seg" role="group" aria-label="Stock"><button class="${out?"":"on ok"}" data-act="avail" data-id="${i.id}" data-s="1" aria-pressed="${!out}">Available</button><button class="${out?"on no":""}" data-act="avail" data-id="${i.id}" data-s="0" aria-pressed="${out}">Sold out</button></div>
  <div class="acts"><button class="${i.feat?"on":""}" data-act="feat" data-id="${i.id}" aria-pressed="${!!i.feat}">${i.feat?"★ Featured":"☆ Feature"}</button><button class="${ed?"on":""}" data-act="price" data-id="${i.id}" aria-expanded="${ed}">Edit price/size</button><button data-act="iphoto" data-id="${i.id}">${i.img?"Change photo":"Add photo"}</button><button class="del" data-act="delitem" data-id="${i.id}">Remove</button></div>
  ${ed?`<div class="edit" style="flex-wrap:wrap"><input id="np" type="number" inputmode="decimal" min="1" aria-label="New price in pesos" value="${e(f.np??i.price)}" style="flex:1;min-width:90px"><input id="ns" placeholder="Size / serving (optional)" aria-label="Size or serving" value="${e(f.ns??i.size??"")}" style="flex:2;min-width:150px"><button data-act="saveprice" data-id="${i.id}">Save</button></div>`:""}</div>`;
}
function menuV(){
  const groups={};[...menu].sort((a,b)=>a.name.localeCompare(b.name)).forEach(i=>{const k=i.mcat||"Menu";(groups[k]=groups[k]||[]).push(i)});
  const inp=(id,ph,extra="")=>`<input id="${id}" placeholder="${ph}" aria-label="${ph}" value="${e(f[id]||"")}" ${extra}>`;
  return `<h2 class="pg">Menu</h2><div class="card"><div class="seg"><button class="${addMode==="one"?"on":""}" data-act="mode" data-id="one" aria-pressed="${addMode==="one"}">Add one item</button><button class="${addMode==="bulk"?"on":""}" data-act="mode" data-id="bulk" aria-pressed="${addMode==="bulk"}">Paste a list</button></div><div style="margin-top:10px">`+
  (addMode==="one"?`${inp("iname","Item name")}${inp("iprice","Price in pesos",'type="number" inputmode="decimal" min="1"')}${inp("isize","Size / serving, like 330ml or Good for 2 (optional)")}${inp("isec","Section, like Drinks (optional)")}<button class="big" style="margin-top:0" data-act="additem">Add item</button>`
  :`<textarea id="bulk" rows="6" aria-label="Menu list" placeholder="One item per line. Start a section with #&#10;# Cakes&#10;Blueberry Cheesecake slice 21&#10;# Drinks&#10;San Miguel 330ml 40">${e(f.bulk||"")}</textarea><button class="big" style="margin-top:0" data-act="bulk">Add all items</button>`)+
  `</div></div>`+
  (Object.keys(groups).map(k=>`<div class="sec">${e(k)} (${groups[k].length})</div>${groups[k].map(itemV).join("")}`).join("")||`<div class="empty">No menu items yet.<br>Add your first item above.</div>`);
}

function shot(R,key,act,url,cls,title){
  const busy=up.has(key);
  return `<div class="ph"><span class="lbl" style="margin:0">${title}</span><span class="tag${url?" ok":""}">${busy?"Uploading…":url?"✓ Uploaded":"Not added"}</span></div><button class="shot ${cls}${url?" has":""}${busy?" busy":""}" data-act="${act}"${bg(url)} aria-label="${url?"Change":"Add"} ${title.toLowerCase()}">${url?"":"+ Add photo"}</button><button class="g" style="margin:8px 0 14px;min-height:40px" data-act="${act}">${url?"Change":"Upload"} ${title.toLowerCase()}</button>`;
}
function profileV(R){
  const desc=f.desc??R.desc??"",n=catsOf(R).length;
  return `<button class="g" data-act="go" data-id="orders" style="min-height:38px">‹ Back</button><h2 class="pg" style="margin-top:14px">Restaurant profile</h2>
  <div class="sec">Photos</div><div class="card">${shot(R,"logo","logo",R.logo,"logo","Logo")}${shot(R,"cover","rphoto",R.img,"cov","Cover photo")}</div>
  <div class="sec">Food categories (${n} of 4)</div><div class="card"><div class="chips wrap">${CATS.map(c=>{const on=catsOf(R).includes(c);return `<button class="chip${on?" on":""}" data-act="cat" data-id="${e(c)}" aria-pressed="${on}">${e(c)}</button>`}).join("")}</div></div>
  <div class="sec">Details</div><div class="card"><label class="lbl" for="desc">Description</label><textarea id="desc" rows="3" maxlength="160" placeholder="What do you serve? Specialties, opening hours...">${e(desc)}</textarea><label class="lbl" for="mino">Minimum order in pesos (optional)</label><input id="mino" type="number" inputmode="numeric" min="0" value="${e(f.mino??R.minOrder??"")}"><button class="big" style="margin-top:0" data-act="savedesc">Save details</button></div>`;
}
function reviewsV(R){
  return `<h2 class="pg">Reviews</h2><div class="card row"><b>Your rating</b><span>${rate(R)}</span></div>`+
  ([...rv].sort(byNew).slice(0,20).map(x=>`<div class="card"><span class="star">${starsTxt(x.rating)}</span> <b>${e(x.name||"Customer")}</b><div class="mu">${e(x.comment||"")}</div></div>`).join("")||`<div class="empty">No reviews yet.</div>`);
}
function view(){
  if(!loaded)return `<div class="empty">Loading...</div>`;
  const R=mine();
  if(!R)return `<p class="mu">No restaurant is linked to ${e(S.U.email)}. Sign in with the Google account the admin registered for your restaurant.</p>`;
  if(rid!==R.id)watch(R.id);
  return ({orders:ordersV,menu:menuV,reviews:reviewsV,profile:profileV})[S.tab](R);
}
mount({
  googleOnly:true,hint:"Restaurant owners: sign in with the Google account the admin registered for your restaurant.",
  gate:()=>true,view,tabs,
  start:()=>onSnapshot(collection(db,"restaurants"),s=>{rests=ids(s);loaded=true;draw()},()=>{loaded=true;draw()}),
  onUser:u=>{oo=[];edit=null;drawer=false;delete f.desc;delete f.mino;if(!u||!u.emailVerified)return[];let first=true;
    return [onSnapshot(query(collection(db,"orders"),where("ownerEmail","==",lc())),s=>{if(!first&&s.docChanges().some(c=>c.type==="added"))beep();first=false;oo=ids(s);draw()},()=>{})]},
  act:async(a,id,b,v)=>{
    const R=rests.find(x=>x.id===rid),rest=()=>doc(db,"restaurants",rid),item=i=>doc(db,"restaurants",rid,"menu",i);
    if(a==="drawer")drawer=!drawer;
    else if(a==="go"){S.tab=id;drawer=false;edit=null;scrollTo(0,0)}
    else if(a==="signout"){if(confirm("Sign out of your account?")){drawer=false;await auth.signOut()}}
    else if(a==="st"){
      if((b.dataset.s==="rejected"&&!confirm("Reject this order?"))||(b.dataset.s==="delivered"&&!confirm("Mark this order as delivered?")))return;
      await updateDoc(doc(db,"orders",id),{status:b.dataset.s});
    }
    else if(a==="open1")await updateDoc(rest(),{open:R.open===false});
    else if(a==="auto")await updateDoc(rest(),{autoAccept:!R.autoAccept});
    else if(a==="mode")addMode=id;
    else if(a==="additem"){
      const name=v("iname"),price=+v("iprice"),sec=v("isec"),size=v("isize");
      if(!name||!(price>0))return toast("Enter the item name and a price.",true);
      await addDoc(collection(db,"restaurants",rid,"menu"),{name,price,available:true,...(sec?{mcat:sec}:{}),...(size?{size}:{})});
      f.iname=f.iprice=f.isize="";toast(name+" added");
    }
    else if(a==="bulk"){
      let cur="";const L=[];
      for(const raw of v("bulk").split("\n")){const l=raw.trim(),h=l.match(/^#\s*(.+)$/);if(h){cur=h[1].trim();continue}const m=l.match(/^(.+?)\s*[-–:₱]*\s*(\d+(?:\.\d+)?)$/);if(m)L.push([m[1].trim(),+m[2],cur])}
      if(!L.length)return toast("Use one item per line, like: Tapsilog 130",true);
      for(const x of L)await addDoc(collection(db,"restaurants",rid,"menu"),x[2]?{name:x[0],price:x[1],mcat:x[2],available:true}:{name:x[0],price:x[1],available:true});
      f.bulk="";toast(L.length+(L.length>1?" items added":" item added"));
    }
    else if(a==="avail")await updateDoc(item(id),{available:b.dataset.s==="1"});
    else if(a==="feat"){const i=menu.find(x=>x.id===id);await updateDoc(item(id),{feat:!i.feat})}
    else if(a==="price"){edit=edit===id?null:id;delete f.np;delete f.ns}
    else if(a==="saveprice"){
      const p=+(f.np??menu.find(x=>x.id===id).price);
      if(!(p>0))return toast("Enter a price above 0.",true);
      await updateDoc(item(id),{price:p,size:(f.ns??menu.find(x=>x.id===id).size??"").trim()});edit=null;delete f.np;delete f.ns;toast("Saved");
    }
    else if(a==="iphoto")photo(id,320,d=>updateDoc(item(id),{img:d}),"Item photo");
    else if(a==="logo")photo("logo",256,d=>updateDoc(rest(),{logo:d}),"Logo");
    else if(a==="rphoto")photo("cover",[[640,.72,0],[1800,.85,900000]],r=>Promise.all([updateDoc(rest(),{img:r[0]}),setDoc(doc(db,"restaurants",rid,"media","cover"),{img:r[1]})]),"Cover photo");
    else if(a==="cat"){const cur=catsOf(R),nx=cur.includes(id)?cur.filter(x=>x!==id):[...cur,id];if(nx.length>4)return toast("Choose up to 4 categories.",true);await updateDoc(rest(),{cats:nx})}
    else if(a==="savedesc"){await updateDoc(rest(),{desc:(f.desc!==undefined?f.desc.trim():R.desc||"").slice(0,160),minOrder:f.mino!==undefined?Math.max(0,+f.mino||0):R.minOrder||0});delete f.desc;delete f.mino;toast("Profile saved")}
    else if(a==="delitem"){const i=menu.find(x=>x.id===id);if(confirm("Remove "+i.name+" from your menu?")){await deleteDoc(item(id));toast("Item removed")}}
  }
});
