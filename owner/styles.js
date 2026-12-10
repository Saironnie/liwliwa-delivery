// Owner-only styling. Loaded after shared.js, so these rules override the shared look.
const s=document.createElement("style");s.textContent=`
:root{--bg:#f6f7f9;--line:#e6e8ec;--s2:#f1f2f5;--mu:#6b7080;--tint:#fff3eb;--okt:#e9f7ee;--okd:#1c7a3b}
header{justify-content:flex-start;background:#fff}
header .brand{flex:1}
#auth{margin-left:auto}
#burger{display:none;flex:none;width:42px;min-height:42px;padding:0;place-items:center;background:var(--s2);color:var(--tx)}
body.linked #burger{display:grid}
body.linked #auth,body:not(.linked) nav{display:none!important}
.brand i{background-size:cover;background-position:center}
.card{border-radius:14px;box-shadow:0 1px 2px rgba(16,18,27,.05)}
h2.pg{font-size:20px;margin:2px 0 12px}
.lbl{display:block;font-size:13px;font-weight:600;margin:6px 0 2px}
.sec{font-size:12px;font-weight:700;letter-spacing:.06em;text-transform:uppercase;color:var(--mu);margin:22px 2px 8px}
.badge{display:inline-block;min-width:18px;margin-left:5px;padding:0 5px;border-radius:99px;background:var(--bad);color:#fff;font-size:11px;line-height:18px}

.sw{display:flex;justify-content:space-between;align-items:center;gap:12px;width:100%;min-height:62px;padding:10px 0;background:none;color:var(--tx);text-align:left;border-radius:0}
.sw+.sw{border-top:1px solid var(--line)}
.sw small{display:block;font-weight:400;color:var(--mu);font-size:13px}
.sw i{flex:none;position:relative;width:48px;height:28px;border-radius:99px;background:#cfd2d9;transition:background .15s}
.sw i::after{content:"";position:absolute;top:3px;left:3px;width:22px;height:22px;border-radius:50%;background:#fff;box-shadow:0 1px 3px rgba(0,0,0,.25);transition:left .15s}
.sw[aria-checked=true] i{background:var(--ok)}
.sw[aria-checked=true] i::after{left:23px}
.card.tight{padding:2px 16px}

.todo{display:flex;align-items:center;gap:10px;width:100%;min-height:44px;padding:0;background:none;color:var(--tx);text-align:left;font-weight:500}
.todo span{flex:none;width:22px;height:22px;border-radius:50%;border:2px solid #cfd2d9;display:grid;place-items:center;font-size:13px}
.todo.done{color:var(--mu)}
.todo.done span{background:var(--ok);border-color:var(--ok);color:#fff}

.seg{display:flex;gap:4px;padding:4px;background:var(--s2);border-radius:12px}
.seg button{flex:1;min-height:38px;padding:0 8px;background:none;color:var(--mu);font-size:14px;border-radius:9px}
.seg button.on{background:#fff;color:var(--tx);box-shadow:0 1px 4px rgba(16,18,27,.14)}
.seg button.on.ok{background:var(--ok);color:#fff}
.seg button.on.no{background:var(--bad);color:#fff}

.mi{padding:12px}
.mihead{display:flex;gap:12px;align-items:center;margin-bottom:10px}
.mi.out .mihead{opacity:.55}
.thumb{flex:none;position:relative;width:72px;height:72px;min-height:72px;padding:0;border-radius:12px;background:var(--s2) center/cover;color:var(--mu);font-size:12px;font-weight:600;display:grid;place-items:center;border:1.5px dashed #c6cad2}
.thumb.has{border:0}
.thumb.has,.shot.logo.has{background-size:contain;background-repeat:no-repeat;background-position:center;background-color:#fff}
.thumb .tick{position:absolute;right:-5px;top:-5px;width:22px;height:22px;border-radius:50%;background:var(--ok);color:#fff;border:2px solid #fff;display:grid;place-items:center;font-size:12px}
.busy::before{content:"Uploading…";position:absolute;inset:0;z-index:2;display:grid;place-items:center;border-radius:inherit;background:rgba(16,18,27,.62);color:#fff;font:600 12px Inter,system-ui,sans-serif}
.acts{display:grid;grid-template-columns:1fr 1fr;gap:6px;margin-top:8px}
.acts button{min-height:40px;padding:0 4px;font-size:13px;background:#fff;color:var(--tx);border:1px solid var(--line);border-radius:10px}
.acts button.on{background:var(--tint);color:#b94a06;border-color:var(--or)}
.acts button.del{color:var(--bad)}
.edit{display:flex;gap:8px;align-items:center;margin-top:8px}
.edit input{margin:0;min-height:44px}
.edit button{min-height:44px}

.shot{position:relative;display:block;width:100%;padding:0;border-radius:12px;background:var(--s2) center/cover;color:var(--mu);border:1.5px dashed #c6cad2;overflow:hidden}
.shot.has{border:0}
.shot.cov{height:150px}
.shot.logo{width:96px;height:96px;flex:none}
.ph{display:flex;justify-content:space-between;align-items:center;gap:8px;margin:0 0 8px}
.tag{font-size:12px;font-weight:600;padding:3px 9px;border-radius:99px;background:var(--s2);color:var(--mu)}
.tag.ok{background:var(--okt);color:var(--okd)}
.chip{border:1.5px solid transparent}
.chip.on{background:var(--tint);color:#b94a06;border-color:var(--or);font-weight:600}
.chip.on::before{content:"✓ "}

#scrim{position:fixed;inset:0;z-index:20;background:rgba(16,18,27,.45)}
#drawer{position:fixed;top:0;bottom:0;left:0;z-index:21;width:min(300px,84vw);background:#fff;padding:18px 14px;display:flex;flex-direction:column;gap:4px;overflow-y:auto;box-shadow:8px 0 30px rgba(0,0,0,.18)}
#drawer .who{padding:4px 8px 14px;margin-bottom:8px;border-bottom:1px solid var(--line);overflow-wrap:anywhere}
#drawer button{width:100%;text-align:left;background:none;color:var(--tx);padding:0 12px}
#drawer button.on{background:var(--tint);color:#b94a06}
#drawer .out{margin-top:auto;color:var(--bad)}
#toast{position:fixed;left:16px;right:16px;bottom:calc(76px + env(safe-area-inset-bottom));z-index:30;max-width:420px;margin:auto;padding:13px 16px;border-radius:12px;background:#1b1b1f;color:#fff;font-weight:600;text-align:center;pointer-events:none}
#toast.bad{background:var(--bad)}
`;
document.head.append(s);
