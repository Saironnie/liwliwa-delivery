// Delivery location picker: map with a centre pin (OpenStreetMap) plus "use my location".
// Lives outside the app's main area so live updates never reset the map.
const HOME=[15.0619,120.07]; // San Felipe, Zambales
const CDN="https://unpkg.com/leaflet@1.9.4/dist/";
let lib;
function loadMap(){
  return lib||(lib=new Promise((ok,no)=>{
    const c=document.createElement("link");c.rel="stylesheet";c.href=CDN+"leaflet.css";c.integrity="sha384-sHL9NAb7lN7rfvG5lfHpm643Xkcjzp4jFvuavGOndn6pjVqS6ny56CAt3nsEVT4H";c.crossOrigin="";
    const s=document.createElement("script");s.src=CDN+"leaflet.js";s.integrity="sha384-cxOPjt7s7Iz04uaHJceBmS+qpjv2JkIHNVcuOrM+YHwZOmJGBXI00mdUXEq65HTH";s.crossOrigin="";
    c.onload=()=>document.head.append(s);s.onload=()=>ok(window.L);
    c.onerror=s.onerror=()=>{c.remove();s.remove();lib=null;no(new Error("map"))};
    document.head.append(c);
  }));
}
export const PIN='<svg viewBox="0 0 24 24" aria-hidden="true"><path fill="currentColor" d="M12 2a7.5 7.5 0 0 0-7.5 7.5C4.5 15 12 22 12 22s7.5-7 7.5-12.5A7.5 7.5 0 0 0 12 2z"/><circle cx="12" cy="9.5" r="2.8" fill="#fff"/></svg>';

export function openPicker({address,pin},save){
  let point=pin||null,map=null,closed=false;
  const o=document.createElement("div");o.className="picker";o.setAttribute("role","dialog");o.setAttribute("aria-label","Delivery location");
  o.innerHTML=`<div class="pk"><div class="pkhead"><button class="pkx" aria-label="Close">‹</button><b>Delivery location</b></div>
  <div class="mapbox"><div class="map"></div><span class="centre">${PIN}</span><p class="mapmsg">Loading map...</p></div>
  <div class="pkfoot"><p class="pkstat" role="status"></p><button class="g pkgps">Use my current location</button>
  <label for="locaddr">House number, street or landmark</label><input id="locaddr" maxlength="200" autocomplete="street-address">
  <button class="pksave">Save location</button><button class="pkclear">Remove pin</button></div></div>`;
  document.body.append(o);document.body.style.overflow="hidden";
  const q=s=>o.querySelector(s),input=q("#locaddr");input.value=address||"";
  const status=msg=>{q(".pkstat").textContent=msg||(point?"✓ Pin set. Move the map to adjust it.":"No pin yet. Move the map under the pin, or use your location.");q(".pkclear").hidden=!point;q(".centre").classList.toggle("set",!!point)};
  const round=n=>Math.round(n*1e6)/1e6;
  const set=(lat,lng)=>{point={lat:round(lat),lng:round(lng)};status()};
  const close=()=>{closed=true;if(map)map.remove();o.remove();document.body.style.overflow=""};
  status();
  loadMap().then(L=>{
    if(closed)return;
    q(".mapmsg").remove();
    map=L.map(q(".map"),{zoomControl:true}).setView(point?[point.lat,point.lng]:HOME,point?17:14);
    L.tileLayer("https://tile.openstreetmap.org/{z}/{x}/{y}.png",{maxZoom:19,attribution:'© <a href="https://www.openstreetmap.org/copyright" target="_blank" rel="noopener">OpenStreetMap</a>'}).addTo(map);
    const take=()=>{const c=map.getCenter();set(c.lat,c.lng)};
    map.on("dragend",take);
    map.on("click",x=>{set(x.latlng.lat,x.latlng.lng);map.panTo(x.latlng)});
    map.on("zoomend",()=>{if(point)map.panTo([point.lat,point.lng],{animate:false})});
  }).catch(()=>{if(!closed)q(".mapmsg").textContent="Map could not load. You can still use your current location."});
  q(".pkgps").onclick=()=>{
    if(!navigator.geolocation)return status("This phone cannot share its location.");
    status("Finding you...");
    navigator.geolocation.getCurrentPosition(p=>{
      if(closed)return;
      const{latitude:a,longitude:b,accuracy:m}=p.coords;
      set(a,b);if(map)map.setView([a,b],17,{animate:false});
      status(`✓ Pin set to your location (within about ${Math.round(m)} m).`);
    },x=>{if(!closed)status(x.code===1?"Location is blocked. Allow it in your browser settings, or move the map instead.":"Could not find you. Move the map instead.")},{enableHighAccuracy:true,timeout:15000});
  };
  q(".pkclear").onclick=()=>{point=null;status()};
  q(".pkx").onclick=close;
  q(".pksave").onclick=()=>{save({address:input.value.trim(),pin:point});close()};
}
