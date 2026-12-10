// Customer-only styling. Loaded after shared.js, so these rules override the shared look.
// Orange is dark enough for white text to stay readable in sunlight.
const s=document.createElement("style");s.textContent=`
:root{--or:#c94705;--or2:#d4500a;--tx:#17171a;--mu:#55555f;--line:#e3e1de;--s2:#f5efe7;--ok:#187a37;--bad:#c4262c}
body{font-size:16px;padding-bottom:calc(96px + env(safe-area-inset-bottom))}
h2{font-size:23px}
h3{font-size:19px;margin:24px 0 12px}
.mu,.ds,.rt small{font-size:14px}
button{min-height:50px;font-size:16px}
input,textarea{border-color:var(--line)}
input::placeholder,textarea::placeholder{color:#66666f;opacity:1}
.chip{min-height:42px;padding:0 16px;font-size:15px;font-weight:600}
.chip.on{background:var(--tx);color:#fff}
.st,.pill{font-size:13px}
nav{box-shadow:0 -2px 12px rgba(20,20,30,.07)}
nav button{min-height:68px;font-size:13px;font-weight:600;color:#63636c;gap:4px}
nav button svg{width:26px;height:26px;stroke-width:1.8}
nav button.on{color:var(--or);font-weight:700}
.cartbar{bottom:calc(80px + env(safe-area-inset-bottom));min-height:58px}
.step button,.addb{width:42px;min-height:42px;font-size:22px}
.stars button{min-height:44px;font-size:34px}
.price{font-size:16px}
.mtabs button{min-height:42px;font-size:15px}
.cover .back,.cb{min-height:44px}

.hero{margin:-16px -16px 0;padding:calc(18px + env(safe-area-inset-top)) 16px 20px;background:var(--or);color:#fff;border-radius:0 0 24px 24px}
.herotop{display:flex;align-items:center;gap:10px}
.herologo{flex:none;display:grid;place-items:center;width:68px;height:48px;border-radius:14px;background:#fff}
.herologo img{width:54px;height:auto}
.loc{flex:1;min-width:0;display:flex;align-items:center;gap:10px;width:100%;min-height:48px;padding:0;background:none;color:#fff;text-align:left}
.loc svg{flex:none;width:30px;height:30px}
.loc span{min-width:0}
.loc small{display:block;font-size:13px;font-weight:500}
.loc b{display:block;font-size:18px;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
.loc i{font-style:normal}
.hero input{margin:10px 0 0;min-height:54px;border:0;border-radius:99px;padding:0 20px;background:#fff;box-shadow:0 4px 14px rgba(0,0,0,.14)}
.hero input:focus-visible{outline:3px solid var(--tx)}
.tiles{display:grid;grid-template-columns:repeat(auto-fill,minmax(72px,1fr));gap:8px;margin:18px 0 0;padding:0}
.tile{display:flex;flex-direction:column;align-items:center;gap:6px;min-width:0;min-height:0;padding:6px 4px 8px;border:2px solid transparent;border-radius:18px;background:var(--s2);color:var(--tx);font-size:12px;font-weight:600;line-height:1.2}
.timg{display:grid;place-items:center;width:100%;aspect-ratio:1;border-radius:13px;background:#e9dfd2 center/cover no-repeat}
.timg.logo{background-color:#fff;background-size:80%;background-repeat:no-repeat}
.tlbl{display:-webkit-box;-webkit-line-clamp:2;-webkit-box-orient:vertical;overflow:hidden;text-align:center;min-height:2.4em}
.tile.on{border-color:var(--or);background:#fff}
/* Product and logo photos: show the whole picture inside its box, whatever the upload's shape. */
.fimg,.item .img,.rbody .img,.slogo{background-size:contain;background-repeat:no-repeat;background-position:center;background-color:#fff}
.fimg{background-color:var(--s2)}
.hit{color:var(--or)!important;font-weight:600}
.hit:empty{display:none}
.promo{margin-top:18px;padding:20px;border-radius:20px;background:var(--s2);border-left:8px solid var(--or)}
.promo b{display:block;font-size:21px;line-height:1.25;margin-bottom:4px}
.filters{display:flex;gap:8px;overflow-x:auto;margin:16px -16px 0;padding:0 16px 4px;scrollbar-width:none}
.filters::-webkit-scrollbar{display:none}
.rest{display:block;width:100%;min-height:0;padding:0;margin-bottom:18px;background:#fff;color:var(--tx);text-align:left;border:1px solid var(--line);border-radius:18px;overflow:hidden;box-shadow:0 3px 12px rgba(20,20,30,.07)}
.rest:disabled{opacity:1}
.rpic{position:relative;display:grid;place-items:center;height:150px;background:var(--s2) center/cover;color:var(--or);font-size:52px;font-weight:700}
.rest:disabled .rpic{filter:grayscale(1)}
.flag{position:absolute;left:10px;top:10px;padding:5px 11px;border-radius:8px;background:var(--tx);color:#fff;font-size:13px;font-weight:700}
.rbody{display:flex;gap:12px;align-items:center;padding:12px}
.rbody .img{width:56px;height:56px;border:1px solid var(--line)}
.rbody .rt b{font-size:18px}
.rbody .rt small{font-weight:400}
.rbody .rt em{font-size:14px;color:var(--tx)}
.pinrow{display:flex;align-items:center;gap:10px;width:100%;padding:8px 14px;text-align:left;background:#fff;color:var(--or);border:1.5px dashed var(--or);font-size:15px}
.pinrow svg{flex:none;width:24px;height:24px}
.pinrow.on{border-style:solid;border-color:var(--ok);color:var(--ok)}
.picker{position:fixed;inset:0;z-index:2000;background:#fff;overflow:auto}
.pk{display:flex;flex-direction:column;height:100%;min-height:560px;max-width:560px;margin:auto}
.pkhead{display:flex;align-items:center;gap:10px;padding:calc(10px + env(safe-area-inset-top)) 16px 10px;font-size:18px}
.pkx{width:44px;min-height:44px;padding:0;border-radius:50%;background:var(--s2);color:var(--tx);font-size:26px}
.mapbox{position:relative;flex:1;min-height:200px;background:var(--s2);isolation:isolate}
.map{position:absolute;inset:0}
.mapmsg{position:absolute;left:24px;right:24px;top:20px;margin:0;text-align:center;color:var(--mu)}
.centre{position:absolute;left:50%;top:50%;width:46px;height:46px;transform:translate(-50%,-92%);z-index:1000;pointer-events:none;color:#8a8a93;filter:drop-shadow(0 3px 3px rgba(0,0,0,.35))}
.centre.set{color:var(--or)}
.centre svg{width:100%;height:100%}
.pkfoot{padding:10px 16px calc(14px + env(safe-area-inset-bottom))}
.pkfoot button{width:100%}
.pkfoot label{display:block;margin-top:10px;font-size:14px;font-weight:600}
.pkstat{margin:0 0 8px;font-size:14px;font-weight:600}
.pkclear{background:none;color:var(--bad);min-height:40px;margin-top:4px;font-size:14px}
`;
document.head.append(s);
