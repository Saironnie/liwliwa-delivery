import{$,e,peso,ids,byNew,inp,f,S,LBL,db,collection,doc,onSnapshot,query,where,addDoc,serverTimestamp,increment,writeBatch,rate,starsTxt,mount,draw}from"./shared.js";
let seen=false;try{seen=localStorage.getItem("lw_seen")==="1"}catch{}
const mark=()=>{seen=true;try{localStorage.setItem("lw_seen","1")}catch{}};
const showWelcome=()=>S.ready&&!S.U&&!seen&&!S.login;
const welcomeV=()=>`<div class="welcome"><div class="wlogo">L</div><h1>Liwliwa Delivery</h1><p class="mu">Local food, delivered to your door.</p><ul class="wlist"><li>Order from Liwliwa's local kitchens</li><li>Track your order step by step</li><li>Pay cash on delivery</li></ul><button class="big" data-act="start">Get started</button><button class="g big" data-act="wsign">I already have an account</button></div>`;
let rests=[],menu=[],rid=null,crid=null,cart={},mo=[],mu=null,ru=null,rv=[],myRev={},stars=0,chip="all",co=false,trk=null;
const count=()=>Object.values(cart).reduce((s,i)=>s+i.qty,0),subt=()=>Object.values(cart).reduce((s,i)=>s+i.qty*i.price,0);
const pic=x=>`<span class="img"${x.img?` style="background-image:url('${e(x.img)}')"`:""}>${x.img?"":e((x.name||"?")[0].toUpperCase())}</span>`;
const feeOf=()=>(rests.find(x=>x.id===crid)||{}).fee||0;
function watch(id){rid=id;menu=[];rv=[];if(mu)mu();if(ru)ru();mu=id?onSnapshot(collection(db,"restaurants",id,"menu"),s=>{menu=ids(s);draw()}):null;ru=id?onSnapshot(query(collection(db,"reviews"),where("restaurantId","==",id)),s=>{rv=ids(s);draw()},()=>{}):null}

function homeV(){
  const q=(f.q||"").toLowerCase(),cats=[...new Set(rests.filter(r=>r.active!==false&&r.cat).map(r=>r.cat))];
  const list=rests.filter(r=>r.active!==false&&(chip==="all"||(chip==="open"&&r.open!==false)||r.cat===chip));
  return `<input id="q" type="search" placeholder="Search restaurants or food type" value="${e(f.q||"")}" autocomplete="off"><div class="banner"><b>Local food, delivered to your door</b><span>Liwliwa, San Felipe. Pay cash on delivery.</span></div><div class="chips">${[["all","All"],["open","Open now"],...cats.map(c=>[c,c])].map(([k,l])=>`<button class="chip${chip===k?" on":""}" data-act="chip" data-id="${e(k)}">${e(l)}</button>`).join("")}</div><h3>Restaurants</h3>`+
    (list.length?list.map(r=>{const off=r.open===false,n=[r.name,r.cat,r.desc].join(" ").toLowerCase();return `<button class="rcard" data-n="${e(n)}"${q&&!n.includes(q)?" hidden":""} ${off?"disabled":`data-act="open" data-id="${r.id}"`}>${pic({img:r.logo||r.img,name:r.name})}<span class="rt"><b>${e(r.name)}</b><small>${r.cat?e(r.cat)+", ":""}${rate(r)}</small>${r.desc?`<small class="ds">${e(r.desc)}</small>`:""}<em class="${off?"off":""}">${off?"Closed":"Open now"}, delivery ${peso(r.fee||0)}</em></span><span class="chev">›</span></button>`}).join(""):`<div class="empty">No restaurants match.</div>`);
}
function menuV(){
  const r=rests.find(x=>x.id===rid)||{},items=menu.filter(i=>i.available!==false),n=count();
  return `<div class="cover"${r.img?` style="background-image:url('${e(r.img)}')"`:""}><button class="back" data-act="back" aria-label="Back">‹</button>${r.img?"":e((r.name||"?")[0].toUpperCase())}</div><h2 style="margin-top:14px">${e(r.name)}</h2><p class="mu">${r.cat?`<span class="pill">${e(r.cat)}</span> `:""}${rate(r)}, delivery ${peso(r.fee||0)}</p>${r.desc?`<p>${e(r.desc)}</p>`:""}<h3>Menu</h3>`+
    (items.map(i=>{const q=cart[i.id]?.qty||0;return `<div class="item">${pic(i)}<div class="it"><b>${e(i.name)}</b><div class="price">${peso(i.price)}</div></div><div class="step">${q?`<button class="g" data-act="dec" data-id="${i.id}" aria-label="Remove one">−</button><b>${q}</b>`:""}<button class="addb" data-act="inc" data-id="${i.id}" aria-label="Add ${e(i.name)}">+</button></div></div>`}).join("")||`<div class="empty">No items available right now.</div>`)+
    `<h3>Reviews</h3>`+([...rv].sort(byNew).slice(0,5).map(x=>`<div class="rv"><span class="star">${starsTxt(x.rating)}</span> <b>${e(x.name||"Customer")}</b><div class="mu">${e(x.comment||"")}</div></div>`).join("")||`<p class="mu">No reviews yet.</p>`)+
    (n?`<div style="height:70px"></div><button class="cartbar" data-act="gocart"><span>View cart, ${n} item${n>1?"s":""}</span><b>${peso(subt())}</b></button>`:"");
}
function cartV(){
  if(!count())return `<div class="empty">Your cart is empty.<br>Pick something tasty on Home.</div>`;
  const r=rests.find(x=>x.id===crid)||{},fee=feeOf();
  return `<h2>Your cart</h2><p class="mu">${e(r.name)}</p>`+Object.entries(cart).map(([id,i])=>`<div class="item"><div class="it"><b>${e(i.name)}</b><div class="price">${peso(i.price)}</div></div><div class="step"><button class="g" data-act="dec" data-id="${id}" aria-label="Remove one">−</button><b>${i.qty}</b><button class="addb" data-act="inc" data-id="${id}" aria-label="Add one">+</button></div></div>`).join("")+
    `<div class="card" style="margin-top:16px"><div class="row"><span class="mu">Subtotal</span><span>${peso(subt())}</span></div><div class="row"><span class="mu">Delivery fee</span><span>${peso(fee)}</span></div><div class="row total" style="margin-top:6px"><span>Total</span><span>${peso(subt()+fee)}</span></div></div><button class="big" data-act="tocheckout">Proceed to checkout</button>`;
}
const checkoutV=()=>`<button class="g" data-act="cobk">‹ Cart</button><h2 style="margin-top:14px">Checkout</h2><h3>Delivery address</h3><div class="card">${inp("name","Your name")}${inp("phone","Mobile number","tel")}${inp("address","House number, street or landmark in Liwliwa")}</div><h3>Delivery time</h3><div class="card row"><b>Now</b><span class="mu">About 30 to 40 min</span></div><h3>Payment method</h3><div class="card pay"><span class="radio on"></span><b>Cash on delivery</b></div><div class="card pay off"><span class="radio"></span><span>GCash <span class="mu">coming soon</span></span></div><div class="card"><div class="row total"><span>Total</span><span>${peso(subt()+feeOf())}</span></div></div><button class="big" data-act="place">${S.U?"Place order":"Sign in to order"}</button>`;
const ordersV=()=>`<h2 style="margin-bottom:14px">My orders</h2>`+(mo.length?[...mo].sort(byNew).map(o=>`<button class="ocard" data-act="track" data-id="${o.id}"><div class="row"><b>${e(o.restaurantName)}</b><span class="st s-${o.status}">${LBL[o.status]||e(o.status)}</span></div><div class="mu" style="margin:6px 0">${o.items.map(i=>i.qty+"× "+e(i.name)).join(", ")}</div><div class="row total"><span class="mu">Track order ›</span><span>${peso(o.total+(o.fee||0))}</span></div></button>`).join(""):`<div class="empty">No orders yet.<br>Your orders will show here.</div>`);
const reviewCard=o=>{const r=myRev[o.id];return r?`<div class="card"><b>Your review</b><div class="star">${starsTxt(r.rating)}</div><div class="mu">${e(r.comment||"")}</div></div>`:`<div class="card"><b>Rate your order</b><div class="stars">${[1,2,3,4,5].map(n=>`<button class="${n<=stars?"on":""}" data-act="star" data-id="${n}" aria-label="${n} stars">★</button>`).join("")}</div><textarea id="rvc" rows="3" maxlength="300" placeholder="Tell others about your order (optional)">${e(f.rvc||"")}</textarea><button class="big" data-act="review">Submit review</button></div>`};
function trackV(){
  const o=mo.find(x=>x.id===trk);if(!o)return `<button class="g" data-act="tobk">‹ My orders</button><div class="empty" style="margin-top:14px">Order not found.</div>`;
  const C={new:0,preparing:2,ready:2,claimed:2,out:3,delivered:4}[o.status]||0,done=o.status==="delivered",rej=o.status==="rejected";
  return `<button class="g" data-act="tobk">‹ My orders</button>`+(done?`<div class="success"><span class="check">✓</span><h2>Order delivered!</h2><p class="mu">Enjoy your meal.</p></div>`:`<h2 style="margin-top:14px">Track your order</h2><p class="mu">${rej?"The restaurant could not accept this order.":LBL[o.status]||""}</p>`)+
    (rej?"":`<div class="steps">${["Confirmed","Preparing","On the way","Delivered"].map((t,i)=>`<div class="stp${i<C?" on":""}"><span>${i<C?"✓":i+1}</span>${t}</div>`).join("")}</div>`)+
    `<div class="card"><b>${e(o.restaurantName)}</b>${o.items.map(i=>`<div class="row"><span>${i.qty}× ${e(i.name)}</span><span>${peso(i.price*i.qty)}</span></div>`).join("")}<div class="row mu"><span>Delivery</span><span>${peso(o.fee||0)}</span></div><div class="row total"><span>Total</span><span>${peso(o.total+(o.fee||0))}</span></div></div><div class="card"><b>Delivering to</b><div>${e(o.name)}, ${e(o.phone)}</div><div class="mu">${e(o.address)}</div></div>`+(done?reviewCard(o):"");
}
function accountV(){
  if(!S.U)return `<div class="empty">Sign in to see your account.</div><button class="big" data-act="signinbtn">Sign in</button>`;
  const em=S.U.email||"",nm=em.endsWith("@liwliwa.app")?"0"+em.split("@")[0].slice(2):em;
  return `<div class="acct"><span class="avatar">${e((nm[0]||"?").toUpperCase())}</span><div><b>${e(nm)}</b><div class="mu">Customer</div></div></div><button class="rowb" data-act="myorders"><b>My orders</b><span>›</span></button><button class="g big" data-act="logout">Sign out</button>`;
}
document.addEventListener("input",ev=>{if(ev.target.id==="q"){const q=ev.target.value.toLowerCase();document.querySelectorAll("[data-n]").forEach(c=>{c.hidden=!c.dataset.n.includes(q)})}});
mount({
  tabs:()=>[["home","Home"],["cart",count()?`Cart (${count()})`:"Cart"],["orders","Orders"],["account","Account"]],
  gate:t=>t==="orders",
  hideNav:showWelcome,
  view:()=>showWelcome()?welcomeV():({home:()=>rid?menuV():homeV(),cart:()=>co?checkoutV():cartV(),orders:()=>trk?trackV():ordersV(),account:accountV})[S.tab](),
  start:()=>onSnapshot(collection(db,"restaurants"),s=>{rests=ids(s);draw()},()=>{}),
  onUser:u=>{mo=[];myRev={};if(u&&u.email&&u.email.endsWith("@liwliwa.app")&&!f.phone)f.phone="0"+u.email.split("@")[0].slice(2);
    return u?[onSnapshot(query(collection(db,"orders"),where("customerUid","==",u.uid)),s=>{mo=ids(s);draw()},()=>{}),onSnapshot(query(collection(db,"reviews"),where("customerUid","==",u.uid)),s=>{myRev={};ids(s).forEach(x=>{myRev[x.id]=x});draw()},()=>{})]:[]},
  act:async(a,id,b,v)=>{
    if(a==="open"){if(count()&&crid!==id&&!confirm("Start a new cart? Your current cart will be cleared."))return;if(count()&&crid!==id)cart={};watch(id)}
    else if(a==="back")watch(null);
    else if(a==="chip")chip=id;
    else if(a==="inc"){const i=cart[id]||menu.find(x=>x.id===id);if(!count())crid=rid;cart[id]={name:i.name,price:i.price,qty:(cart[id]?.qty||0)+1}}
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
      const r=rests.find(x=>x.id===crid)||{},items=Object.values(cart).map(i=>({name:i.name,price:i.price,qty:i.qty}));
      if(!items.length)return;
      if(r.open===false)return alert("This restaurant just closed.");
      if(!v("name")||!v("phone")||!v("address"))return alert("Please fill in your name, phone number and address.");
      if(!confirm("Place this order for "+peso(items.reduce((s,i)=>s+i.price*i.qty,0)+(r.fee||0))+"? You will pay cash on delivery."))return;
      const ref=await addDoc(collection(db,"orders"),{restaurantId:crid,restaurantName:r.name,ownerEmail:r.ownerEmail,mode:r.mode==="own"?"own":"pool",fee:r.fee||0,items,total:items.reduce((s,i)=>s+i.price*i.qty,0),customerUid:S.U.uid,name:v("name"),phone:v("phone"),address:v("address"),status:r.autoAccept?"preparing":"new",createdAt:serverTimestamp()});
      cart={};co=false;S.tab="orders";trk=ref.id;
    }
  }
});
