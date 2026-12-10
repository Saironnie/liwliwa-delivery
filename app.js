import{$,e,peso,ids,byNew,inp,f,S,LBL,db,collection,doc,onSnapshot,query,where,addDoc,serverTimestamp,increment,writeBatch,rate,starsTxt,catsOf,mount,draw,getDocs}from"./shared.js";
import"./styles.js";
import{openPicker,PIN}from"./location.js";
try{f.address=localStorage.getItem("lw_addr")||""}catch{}
let pin=null;try{const p=JSON.parse(localStorage.getItem("lw_pin"));if(p&&Number.isFinite(p.lat)&&Number.isFinite(p.lng))pin={lat:p.lat,lng:p.lng}}catch{}
const pickLoc=()=>openPicker({address:f.address,pin},x=>{pin=x.pin;f.address=x.address.slice(0,200);try{localStorage.setItem("lw_addr",f.address);localStorage.setItem("lw_pin",JSON.stringify(pin))}catch{}draw(true)});
let seen=false;try{seen=localStorage.getItem("lw_seen")==="1"}catch{}
const mark=()=>{seen=true;try{localStorage.setItem("lw_seen","1")}catch{}};
const showWelcome=()=>S.ready&&!S.U&&!seen&&!S.login;
const welcomeV=()=>`<div class="welcome"><img class="biglogo" src="img/logo/full.png" alt="Liwliwa Delivery"><p class="mu">Local food, delivered to your door.</p><ul class="wlist"><li>Order from Liwliwa's local kitchens</li><li>Track your order step by step</li><li>Pay cash on delivery</li></ul><button class="big" data-act="start">Get started</button><button class="g big" data-act="wsign">I already have an account</button></div>`;
let favs=[];try{favs=JSON.parse(localStorage.getItem("lw_fav")||"[]")}catch{}
let msearch=false,hashDone=false;
const ICON={back:'<path d="M15 5l-7 7 7 7"/>',heart:'<path d="M12 20s-7-4.4-7-10a4 4 0 0 1 7-2.6A4 4 0 0 1 19 10c0 5.6-7 10-7 10z"/>',share:'<path d="M12 3v12M8 7l4-4 4 4M5 12v8h14v-8"/>',search:'<circle cx="11" cy="11" r="6"/><path d="M20 20l-4.5-4.5"/>'};
const ic=(k,fill)=>`<svg viewBox="0 0 24 24" fill="${fill?"currentColor":"none"}" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${ICON[k]}</svg>`;
let rests=[],menu=[],rid=null,crid=null,cart={},mo=[],mu=null,ru=null,hu=null,hero=null,rv=[],myRev={},stars=0,chip="all",co=false,trk=null;
const count=()=>Object.values(cart).reduce((s,i)=>s+i.qty,0),subt=()=>Object.values(cart).reduce((s,i)=>s+i.qty*i.price,0);
const pic=x=>`<span class="img"${x.img?` style="background-image:url('${e(x.img)}')"`:""}>${x.img?"":e((x.name||"?")[0].toUpperCase())}</span>`;
const feeOf=()=>(rests.find(x=>x.id===crid)||{}).fee||0;
function watch(id){rid=id;menu=[];rv=[];hero=null;if(mu)mu();if(ru)ru();if(hu)hu();mu=id?onSnapshot(collection(db,"restaurants",id,"menu"),s=>{menu=ids(s);draw()}):null;ru=id?onSnapshot(query(collection(db,"reviews"),where("restaurantId","==",id)),s=>{rv=ids(s);draw()},()=>{}):null;hu=id?onSnapshot(doc(db,"restaurants",id,"media","cover"),s=>{hero=s.exists()?s.data().img:null;draw()},()=>{}):null}

// Food items of every restaurant, fetched once when the customer first types in the search box.
const allMenus={};let loadingMenus=false;
const base=r=>[r.name,catsOf(r).join(" "),r.desc].join(" ").toLowerCase();
const hitsOf=(r,q)=>q?(allMenus[r.id]||[]).filter(i=>(i.name+" "+(i.mcat||"")).toLowerCase().includes(q)).map(i=>i.name):[];
const matches=(r,q)=>!q||base(r).includes(q)||hitsOf(r,q).length>0;
const hitText=h=>h.length?"Has: "+h.slice(0,2).join(", "):"";
function applySearch(raw){
  const q=(raw||"").toLowerCase().trim();let shown=0;
  document.querySelectorAll(".rest[data-rid]").forEach(c=>{
    const r=rests.find(x=>x.id===c.dataset.rid);if(!r)return;
    const h=hitsOf(r,q),ok=!q||base(r).includes(q)||h.length>0;
    c.hidden=!ok;if(ok)shown++;
    const el=c.querySelector(".hit");if(el)el.textContent=hitText(h);
  });
  const n=$("#nomatch");if(n)n.hidden=shown>0;
}
async function loadMenus(){
  if(loadingMenus)return;
  const todo=rests.filter(r=>r.active!==false&&!allMenus[r.id]);if(!todo.length)return;
  loadingMenus=true;
  try{await Promise.all(todo.map(async r=>{allMenus[r.id]=ids(await getDocs(collection(db,"restaurants",r.id,"menu"))).filter(i=>i.available!==false)}))}catch{}
  loadingMenus=false;applySearch(($("#q")||{}).value??f.q);
}
function homeV(){
  const q=(f.q||"").toLowerCase().trim(),act=rests.filter(r=>r.active!==false),cats=[...new Set(act.flatMap(catsOf))];
  const list=act.filter(r=>chip==="all"||(chip==="open"&&r.open!==false)||(chip==="fav"&&favs.includes(r.id))||catsOf(r).includes(chip)).sort((x,y)=>(x.open===false)-(y.open===false));
  const shown=list.filter(r=>matches(r,q)).length;
  const card=r=>{const off=r.open===false,c=catsOf(r).slice(0,3).join(", "),h=hitsOf(r,q);return `<button class="rest" data-rid="${r.id}"${matches(r,q)?"":" hidden"} ${off?"disabled":`data-act="open" data-id="${r.id}"`}><span class="rpic"${r.img?` style="background-image:url('${e(r.img)}')"`:""}>${r.img?"":e((r.name||"?")[0].toUpperCase())}${off?`<span class="flag">Closed</span>`:""}</span><span class="rbody">${pic({img:r.logo,name:r.name})}<span class="rt"><b>${e(r.name)}</b><small>${rate(r)}${c?" · "+e(c):""}</small><em>${r.fee?peso(r.fee)+" delivery":"Free delivery"}${r.minOrder?" · Min. "+peso(r.minOrder):""}</em><small class="hit">${e(hitText(h))}</small></span></span></button>`};
  // Category tile: a photo from one of the restaurants in that category (no stock art).
  const photo=c=>(act.find(r=>catsOf(r).includes(c)&&r.img)||{}).img;
  // Your own picture wins: put img/cat/<name>.jpg (or .png) in the repository. Otherwise a restaurant photo, then the first letter.
  const slug=c=>c.toLowerCase().replace(/[^a-z0-9]+/g,"-").replace(/^-|-$/g,"");
  const letter=c=>"data:image/svg+xml,"+encodeURIComponent(`<svg xmlns="http://www.w3.org/2000/svg" width="80" height="80"><text x="40" y="54" font-family="Arial,sans-serif" font-size="40" font-weight="700" text-anchor="middle" fill="#c94705">${e(c[0].toUpperCase())}</text></svg>`);
  const tile=(k,label,img,logo)=>{const own=`img/cat/${slug(label)}`,bgs=logo?[`url('${img}')`]:[`url('${own}.jpg')`,`url('${own}.png')`,...(img?[`url('${e(img)}')`]:[]),`url('${letter(label)}')`];return `<button class="tile${chip===k?" on":""}" data-act="chip" data-id="${e(k)}" aria-pressed="${chip===k}"><span class="timg${logo?" logo":""}" style="background-image:${bgs.join(",")}"></span><span class="tlbl">${e(label)}</span></button>`};
  return `<div class="hero"><div class="herotop"><button class="loc" data-act="loc">${PIN}<span><small>Deliver to${pin?" · pin set":""}</small><b>${e(f.address||(pin?"Pinned location":"Set your location"))}</b></span><i aria-hidden="true">▾</i></button><span class="herologo"><img src="img/logo/mark.png" alt="Liwliwa Delivery"></span></div><input id="q" type="search" placeholder="Search for food or restaurants" aria-label="Search for food or restaurants" value="${e(f.q||"")}" autocomplete="off"></div>`+
    (cats.length?`<div class="tiles">${tile("all","All food","img/logo/mark.png",1)}${cats.map(c=>tile(c,c,photo(c))).join("")}</div>`:"")+
    `<div class="filters" role="group" aria-label="Quick filters">${[["open","Open now"],...(favs.length?[["fav","Favorites"]]:[])].map(([k,l])=>`<button class="chip${chip===k?" on":""}" data-act="chip" data-id="${k}" aria-pressed="${chip===k}">${l}</button>`).join("")}</div><h3>Restaurants</h3>`+
    list.map(card).join("")+`<div class="empty" id="nomatch"${list.length&&shown?" hidden":""}>${q?"Nothing matches your search.":"No restaurants match."}</div>`;
}
function menuV(){
  const r=rests.find(x=>x.id===rid)||{},items=menu.filter(i=>i.available!==false),n=count(),fee=r.fee||0,mn=r.minOrder||0,sb=subt();
  const groups={};items.forEach(i=>{const k=i.mcat||"Menu";(groups[k]=groups[k]||[]).push(i)});
  const feat=items.filter(i=>i.feat),names=Object.keys(groups),fav=favs.includes(rid),qty=i=>cart[i.id]?.qty||0,lg=r.logo||r.img;
  const row=i=>{const q=qty(i);return `<div class="item" data-mn="${e(i.name.toLowerCase())}">${pic(i)}<div class="it"><b>${e(i.name)}</b>${i.size?`<div class="mu">${e(i.size)}</div>`:""}<div class="price">${peso(i.price)}</div></div><div class="step">${q?`<button class="g" data-act="dec" data-id="${i.id}" aria-label="Remove one">−</button><b>${q}</b>`:""}<button class="addb" data-act="inc" data-id="${i.id}" aria-label="Add ${e(i.name)}">+</button></div></div>`};
  const card=i=>`<div class="fcard" data-mn="${e(i.name.toLowerCase())}"><div class="fimg"${i.img?` style="background-image:url('${e(i.img)}')"`:""}>${i.img?"":e((i.name||"?")[0].toUpperCase())}<button class="addb" data-act="inc" data-id="${i.id}" aria-label="Add ${e(i.name)}">+</button></div><b>${e(i.name)}</b>${i.size?`<div class="mu">${e(i.size)}</div>`:""}<div class="price">${peso(i.price)}</div></div>`;
  const need=mn&&sb<mn;
  return `<div class="cover2"${(hero||r.img)?` style="background-image:url('${e(hero||r.img)}')"`:""}><div class="cbtns"><button class="cb" data-act="back" aria-label="Back">${ic("back")}</button><div class="cgrp"><button class="cb" data-act="fav" aria-label="Favorite">${ic("heart",fav)}</button><button class="cb" data-act="share" aria-label="Share">${ic("share")}</button><button class="cb" data-act="msearch" aria-label="Search this menu">${ic("search")}</button></div></div></div>`+
  `<div class="scard"><div class="srow"><span class="slogo"${lg?` style="background-image:url('${e(lg)}')"`:""}>${lg?"":e((r.name||"?")[0].toUpperCase())}</span><div style="min-width:0"><h2>${e(r.name)}</h2><div class="ds">${e(catsOf(r).join(", ")||r.desc||"")}</div><span class="rchip">${rate(r)}</span></div></div><div class="meta"><span>30-40 mins</span><span>${fee?peso(fee)+" delivery":"Free delivery"}</span><span>${r.mode==="own"?"Delivered by the restaurant":"Delivered by Liwliwa riders"}</span></div>${r.desc&&catsOf(r).length?`<div class="mu" style="margin-top:10px">${e(r.desc)}</div>`:""}</div>`+
  `<div class="vcards"><div class="vc${fee?"":" ok"}"><b>${fee?"Delivery fee "+peso(fee):"Free delivery on your order"}</b><div class="mu">${fee?"Pay cash on delivery":"Applied"}</div></div>${mn?`<div class="vc"><b>Minimum order ${peso(mn)}</b><div class="mu">Add items to start your order</div></div>`:""}</div>`+
  `<div class="mtabs">${(feat.length?["Featured"]:[]).concat(names).map(t=>`<button data-act="sec" data-id="${e(t)}">${e(t)}</button>`).join("")}</div>`+
  (msearch?`<input id="ms" type="search" placeholder="Search this menu" autocomplete="off" style="margin-top:12px">`:"")+
  (feat.length?`<h3 data-sec="Featured">Featured</h3><div class="hrow">${feat.map(card).join("")}</div>`:"")+
  (names.map(t=>`<h3 data-sec="${e(t)}">${e(t)}</h3>${groups[t].map(row).join("")}`).join("")||`<div class="empty" style="margin-top:14px">No items available right now.</div>`)+
  `<h3>Reviews</h3>`+([...rv].sort(byNew).slice(0,5).map(x=>`<div class="rv"><span class="star">${starsTxt(x.rating)}</span> <b>${e(x.name||"Customer")}</b><div class="mu">${e(x.comment||"")}</div></div>`).join("")||`<p class="mu">No reviews yet.</p>`)+
  (n||mn?`<div style="height:70px"></div>`:"")+
  (n&&!need?`<button class="cartbar" data-act="gocart"><span>View cart, ${n} item${n>1?"s":""}</span><b>${peso(sb)}</b></button>`:need?`<div class="cartbar bar">Add ${peso(mn-sb)}${sb?" more":""} to start your order</div>`:"");
}
function cartV(){
  if(!count())return `<div class="empty">Your cart is empty.<br>Pick something tasty on Home.</div>`;
  const r=rests.find(x=>x.id===crid)||{},fee=feeOf();
  return `<h2>Your cart</h2><p class="mu">${e(r.name)}</p>`+Object.entries(cart).map(([id,i])=>`<div class="item"><div class="it"><b>${e(i.name)}</b>${i.size?`<div class="mu">${e(i.size)}</div>`:""}<div class="price">${peso(i.price)}</div></div><div class="step"><button class="g" data-act="dec" data-id="${id}" aria-label="Remove one">−</button><b>${i.qty}</b><button class="addb" data-act="inc" data-id="${id}" aria-label="Add one">+</button></div></div>`).join("")+
    `<div class="card" style="margin-top:16px"><div class="row"><span class="mu">Subtotal</span><span>${peso(subt())}</span></div><div class="row"><span class="mu">Delivery fee</span><span>${peso(fee)}</span></div><div class="row total" style="margin-top:6px"><span>Total</span><span>${peso(subt()+fee)}</span></div></div>${(r.minOrder||0)>subt()?`<p class="mu" style="margin-top:12px">Minimum order is ${peso(r.minOrder)}. Add ${peso(r.minOrder-subt())} more.</p>`:""}<button class="big" data-act="tocheckout"${(r.minOrder||0)>subt()?" disabled":""}>Proceed to checkout</button>`;
}
const checkoutV=()=>`<button class="g" data-act="cobk">‹ Cart</button><h2 style="margin-top:14px">Checkout</h2><h3>Delivery address</h3><div class="card">${inp("name","Your name")}${inp("phone","Mobile number","tel")}${inp("address","House number, street or landmark in Liwliwa")}<button class="pinrow${pin?" on":""}" data-act="loc">${PIN}<span>${pin?"Map pin added. Tap to check it":"Add map pin so the rider can find you"}</span></button></div><h3>Delivery time</h3><div class="card row"><b>Now</b><span class="mu">About 30 to 40 min</span></div><h3>Payment method</h3><div class="card pay"><span class="radio on"></span><b>Cash on delivery</b></div><div class="card pay off"><span class="radio"></span><span>GCash <span class="mu">coming soon</span></span></div><div class="card"><div class="row total"><span>Total</span><span>${peso(subt()+feeOf())}</span></div></div><button class="big" data-act="place">${S.U?"Place order":"Sign in to order"}</button>`;
const ordersV=()=>`<h2 style="margin-bottom:14px">My orders</h2>`+(mo.length?[...mo].sort(byNew).map(o=>`<button class="ocard" data-act="track" data-id="${o.id}"><div class="row"><b>${e(o.restaurantName)}</b><span class="st s-${o.status}">${LBL[o.status]||e(o.status)}</span></div><div class="mu" style="margin:6px 0">${o.items.map(i=>i.qty+"× "+e(i.name)+(i.size?" ("+e(i.size)+")":"")).join(", ")}</div><div class="row total"><span class="mu">Track order ›</span><span>${peso(o.total+(o.fee||0))}</span></div></button>`).join(""):`<div class="empty">No orders yet.<br>Your orders will show here.</div>`);
const reviewCard=o=>{const r=myRev[o.id];return r?`<div class="card"><b>Your review</b><div class="star">${starsTxt(r.rating)}</div><div class="mu">${e(r.comment||"")}</div></div>`:`<div class="card"><b>Rate your order</b><div class="stars">${[1,2,3,4,5].map(n=>`<button class="${n<=stars?"on":""}" data-act="star" data-id="${n}" aria-label="${n} stars">★</button>`).join("")}</div><textarea id="rvc" rows="3" maxlength="300" placeholder="Tell others about your order (optional)">${e(f.rvc||"")}</textarea><button class="big" data-act="review">Submit review</button></div>`};
function trackV(){
  const o=mo.find(x=>x.id===trk);if(!o)return `<button class="g" data-act="tobk">‹ My orders</button><div class="empty" style="margin-top:14px">Order not found.</div>`;
  const C={new:0,preparing:2,ready:2,claimed:2,out:3,delivered:4}[o.status]||0,done=o.status==="delivered",rej=o.status==="rejected";
  return `<button class="g" data-act="tobk">‹ My orders</button>`+(done?`<div class="success"><span class="check">✓</span><h2>Order delivered!</h2><p class="mu">Enjoy your meal.</p></div>`:`<h2 style="margin-top:14px">Track your order</h2><p class="mu">${rej?"The restaurant could not accept this order.":LBL[o.status]||""}</p>`)+
    (rej?"":`<div class="steps">${["Confirmed","Preparing","On the way","Delivered"].map((t,i)=>`<div class="stp${i<C?" on":""}"><span>${i<C?"✓":i+1}</span>${t}</div>`).join("")}</div>`)+
    `<div class="card"><b>${e(o.restaurantName)}</b>${o.items.map(i=>`<div class="row"><span>${i.qty}× ${e(i.name)}${i.size?" ("+e(i.size)+")":""}</span><span>${peso(i.price*i.qty)}</span></div>`).join("")}<div class="row mu"><span>Delivery</span><span>${peso(o.fee||0)}</span></div><div class="row total"><span>Total</span><span>${peso(o.total+(o.fee||0))}</span></div></div><div class="card"><b>Delivering to</b><div>${e(o.name)}, ${e(o.phone)}</div><div class="mu">${e(o.address)}</div></div>`+(done?reviewCard(o):"");
}
function accountV(){
  if(!S.U)return `<div class="empty">Sign in to see your account.</div><button class="big" data-act="signinbtn">Sign in</button>`;
  const em=S.U.email||"",nm=em.endsWith("@liwliwa.app")?"0"+em.split("@")[0].slice(2):em;
  return `<div class="acct"><span class="avatar">${e((nm[0]||"?").toUpperCase())}</span><div><b>${e(nm)}</b><div class="mu">Customer</div></div></div><button class="rowb" data-act="myorders"><b>My orders</b><span>›</span></button><button class="g big" data-act="logout">Sign out</button>`;
}
document.addEventListener("input",ev=>{const t=ev.target.id;if(t==="q"){applySearch(ev.target.value);if(ev.target.value.trim())loadMenus()}else if(t==="ms"){const q=ev.target.value.toLowerCase();document.querySelectorAll("[data-mn]").forEach(c=>{c.hidden=!c.dataset.mn.includes(q)})}});
mount({
  tabs:()=>[["home","Home"],["cart",count()?`Cart (${count()})`:"Cart"],["orders","Orders"],["account","Account"]],
  gate:t=>t==="orders",
  hideNav:showWelcome,
  hideHead:()=>S.tab==="home"&&!S.login&&!showWelcome(),
  view:()=>showWelcome()?welcomeV():({home:()=>rid?menuV():homeV(),cart:()=>co?checkoutV():cartV(),orders:()=>trk?trackV():ordersV(),account:accountV})[S.tab](),
  start:()=>onSnapshot(collection(db,"restaurants"),s=>{rests=ids(s);if(!hashDone&&rests.length){hashDone=true;const m=location.hash.match(/^#r=(\w+)/);if(m&&rests.find(x=>x.id===m[1]))watch(m[1])}draw()},()=>{}),
  onUser:u=>{mo=[];myRev={};if(u&&u.email&&u.email.endsWith("@liwliwa.app")&&!f.phone)f.phone="0"+u.email.split("@")[0].slice(2);
    return u?[onSnapshot(query(collection(db,"orders"),where("customerUid","==",u.uid)),s=>{mo=ids(s);draw()},()=>{}),onSnapshot(query(collection(db,"reviews"),where("customerUid","==",u.uid)),s=>{myRev={};ids(s).forEach(x=>{myRev[x.id]=x});draw()},()=>{})]:[]},
  act:async(a,id,b,v)=>{
    if(a==="open"){if(count()&&crid!==id&&!confirm("Start a new cart? Your current cart will be cleared."))return;if(count()&&crid!==id)cart={};watch(id)}
    else if(a==="back"){watch(null);msearch=false}
    else if(a==="chip")chip=chip===id&&id!=="all"?"all":id;
    else if(a==="loc")pickLoc();
    else if(a==="inc"){const i=cart[id]||menu.find(x=>x.id===id);if(!count())crid=rid;cart[id]={name:i.name,price:i.price,...(i.size?{size:i.size}:{}),qty:(cart[id]?.qty||0)+1}}
    else if(a==="dec"){const c=cart[id];if(c){c.qty--;if(c.qty<=0)delete cart[id]}if(!count())co=false}
    else if(a==="star")stars=+id;
    else if(a==="review"){
      const o=mo.find(x=>x.id===trk);if(!o)return;
      if(!stars)return alert("Tap the stars to rate your order.");
      const w=writeBatch(db);
      w.set(doc(db,"reviews",o.id),{restaurantId:o.restaurantId,customerUid:S.U.uid,rating:stars,comment:v("rvc").slice(0,300),name:(o.name||"").split(" ")[0],createdAt:serverTimestamp()});
      w.update(doc(db,"restaurants",o.restaurantId),{rSum:increment(stars),rCount:increment(1),lastReview:o.id});
      await w.commit();stars=0;f.rvc="";
    }
    else if(a==="fav"){favs=favs.includes(rid)?favs.filter(x=>x!==rid):[...favs,rid];try{localStorage.setItem("lw_fav",JSON.stringify(favs))}catch{}}
    else if(a==="share"){const u=location.origin+"/#r="+rid,r=rests.find(x=>x.id===rid)||{};if(navigator.share)navigator.share({title:r.name,text:"Order from "+r.name+" on Liwliwa Delivery",url:u}).catch(()=>{});else{if(navigator.clipboard)navigator.clipboard.writeText(u);alert("Link copied")}}
    else if(a==="msearch")msearch=!msearch;
    else if(a==="sec")setTimeout(()=>{const x=[...document.querySelectorAll("[data-sec]")].find(h=>h.dataset.sec===id);if(x)x.scrollIntoView({behavior:"smooth",block:"start"})},60);
    else if(a==="start")mark();
    else if(a==="wsign"){mark();S.login=true}
    else if(a==="gocart"){S.tab="cart"}
    else if(a==="tocheckout")co=true;
    else if(a==="cobk")co=false;
    else if(a==="track")trk=id;
    else if(a==="tobk")trk=null;
    else if(a==="myorders"){S.tab="orders";trk=null}
    else if(a==="logout")$("#auth").click();
    else if(a==="signinbtn")S.login=true;
    else if(a==="place"){
      if(!S.U){S.login=true;return}
      const r=rests.find(x=>x.id===crid)||{},items=Object.values(cart).map(i=>({name:i.name,price:i.price,...(i.size?{size:i.size}:{}),qty:i.qty}));
      if(!items.length)return;
      if((r.minOrder||0)>subt())return alert("Minimum order is "+peso(r.minOrder)+".");
      if(r.open===false)return alert("This restaurant just closed.");
      if(!v("name")||!v("phone")||!v("address"))return alert("Please fill in your name, phone number and address.");
      if(!confirm("Place this order for "+peso(items.reduce((s,i)=>s+i.price*i.qty,0)+(r.fee||0))+"? You will pay cash on delivery."))return;
      const ref=await addDoc(collection(db,"orders"),{restaurantId:crid,restaurantName:r.name,ownerEmail:r.ownerEmail,mode:r.mode==="own"?"own":"pool",fee:r.fee||0,items,total:items.reduce((s,i)=>s+i.price*i.qty,0),customerUid:S.U.uid,name:v("name"),phone:v("phone"),address:v("address"),...(pin?{pin}:{}),status:r.autoAccept?"preparing":"new",createdAt:serverTimestamp()});
      cart={};co=false;S.tab="orders";trk=ref.id;
    }
  }
});
