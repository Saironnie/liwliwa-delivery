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
.loc{display:block;max-width:100%;min-height:44px;padding:0;background:none;color:#fff;text-align:left;font-weight:500;font-size:17px;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
.hero input{margin:10px 0 0;min-height:54px;border:0;border-radius:99px;padding:0 20px;background:#fff;box-shadow:0 4px 14px rgba(0,0,0,.14)}
.hero input:focus-visible{outline:3px solid var(--tx)}
.tiles{display:grid;grid-template-columns:repeat(4,1fr);gap:10px;margin-top:18px}
.tile{display:flex;flex-direction:column;align-items:center;justify-content:center;gap:6px;min-width:0;min-height:96px;padding:8px 4px;border:2px solid transparent;border-radius:18px;background:var(--s2);color:var(--tx);font-size:13px;font-weight:600;line-height:1.2}
.tile span{font-size:34px;line-height:1}
.tile.on{border-color:var(--or);background:#fff}
.promo{margin-top:18px;padding:20px;border-radius:20px;background:var(--s2);border-left:8px solid var(--or)}
.promo b{display:block;font-size:21px;line-height:1.25;margin-bottom:4px}
.filters{display:flex;gap:8px;overflow-x:auto;margin-top:20px}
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
`;
document.head.append(s);
