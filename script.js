const $=s=>document.querySelector(s),$$=s=>[...document.querySelectorAll(s)];
const store={get(k,d){try{const v=localStorage.getItem(k);return v?JSON.parse(v):d}catch(e){return d}},set(k,v){try{localStorage.setItem(k,JSON.stringify(v))}catch(e){}}};
const mem={users:store.get('bb_users',[]),session:store.get('bb_session',null),cart:store.get('bb_cart',{})};
const CATEGORIES=['Cleanser','Skincare','Makeup','Lips'];
const defaultProducts=[
 {id:1,name:'Face Wash',img:'images/face-wash.png',category:'Cleanser',desc:'Gentle daily foaming wash for all skin types.',price:10,old:12,stock:25,t:'pump'},
 {id:2,name:'Primer',img:'images/primer.png',category:'Makeup',desc:'Smooths skin and helps makeup last all day.',price:12,old:12,stock:18,t:'jar'},
 {id:3,name:'Setting Spray',img:'images/setting-spray.png',category:'Makeup',desc:'Light mist that locks makeup in place.',price:13,old:13,stock:3,t:'spray'},
 {id:4,name:'Makeup Remover',img:'images/makeup-remover.png',category:'Cleanser',desc:'Removes makeup and sunscreen without stinging.',price:11,old:12,stock:30,t:'pump'},
 {id:5,name:'Skin Cleansing Solution',img:'images/skin-cleansing-solution.png',category:'Cleanser',desc:'Micellar solution that cleans and soothes.',price:18,old:20,stock:12,t:'tube'},
 {id:6,name:'Rose Lip Tint',img:'images/rose-lip-tint.png',category:'Lips',desc:'Sheer rosy color with a moisturizing finish.',price:15,old:15,stock:0,t:'tube'},
 {id:7,name:'Glow Compact',img:'images/glow-compact.png',category:'Makeup',desc:'Pressed powder with a soft, glowing finish.',price:20,old:24,stock:9,t:'jar'},
 {id:8,name:'Night Repair Serum',img:'images/night-repair-serum.png',category:'Skincare',desc:'Overnight serum for firmer, smoother skin.',price:26,old:30,stock:15,t:'spray'},
 {id:9,name:'Hydrating Moisturizer',img:'images/hydrating-moisturizer.png',category:'Skincare',desc:'Lightweight cream that keeps skin soft for 24 hours.',price:22,old:22,stock:20,t:'jar'},
 {id:10,name:'Velvet Lipstick',img:'images/velvet-lipstick.png',category:'Lips',desc:'Creamy color with a comfortable matte finish.',price:16,old:18,stock:6,t:'tube'}];
let products=store.get('bb_products_v3',defaultProducts);
const money=n=>'$'+n.toFixed(2);
async function hash(s){try{const b=await crypto.subtle.digest('SHA-256',new TextEncoder().encode(s));return [...new Uint8Array(b)].map(x=>x.toString(16).padStart(2,'0')).join('')}catch(e){return btoa(s)}}
const esc=s=>s.replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
function bottle(t){const shapes={pump:'<rect x="14" y="28" width="22" height="48" rx="8" fill="#fff"/><rect x="21" y="12" width="8" height="18" fill="#ddd"/><rect x="21" y="10" width="18" height="5" rx="2" fill="#ccc"/>',jar:'<rect x="8" y="42" width="34" height="34" rx="8" fill="#fff"/><rect x="8" y="34" width="34" height="10" rx="3" fill="#ccc"/>',spray:'<rect x="14" y="30" width="22" height="46" rx="6" fill="#fff"/><rect x="19" y="14" width="12" height="18" rx="3" fill="#ddd"/>',tube:'<path d="M16 20h18l3 56H13z" fill="#fff"/><rect x="18" y="10" width="14" height="12" rx="2" fill="#bbb"/>'};return `<svg width="54" height="84" viewBox="0 0 50 84" aria-hidden="true">${shapes[t]||shapes.jar}</svg>`}

/* Router */
const routes=['home','about','products','contacts','login','signup','dashboard'];
const siteRoutes=['home','about','products','contacts'];
function route(){let r=location.hash.slice(1);if(!routes.includes(r))r='home';
 if(r==='dashboard'&&!mem.session){r='login';history.replaceState(null,'','#login');info('Please log in to open the dashboard.')}
 if((r==='login'||r==='signup')&&mem.session){r='dashboard';history.replaceState(null,'','#dashboard')}
 const site=siteRoutes.includes(r);
 $$('.view').forEach(v=>v.classList.toggle('on',v.id==='v-'+r||(site&&v.id==='v-site')));
 $$('#nav a').forEach(a=>a.classList.toggle('on',site&&a.getAttribute('href')==='#'+r));
 renderAuth();if(site)renderProducts();if(r==='dashboard')renderDash();
 const target=site&&document.getElementById(r);if(target)target.scrollIntoView({block:'start'});else window.scrollTo(0,0)}
/* highlight the nav link of the section being read */
const spy=new IntersectionObserver(es=>es.forEach(e=>{if(e.isIntersecting)$$('#nav a').forEach(a=>a.classList.toggle('on',a.getAttribute('href')==='#'+e.target.id))}),{rootMargin:'-45% 0px -50% 0px'});
siteRoutes.forEach(id=>{const el=document.getElementById(id);if(el)spy.observe(el)});
window.addEventListener('hashchange',route);
const go=r=>{location.hash=r};

/* Modal */
function show(html,bind){$('#mbox').innerHTML=html;$('#modal').classList.add('on');bind&&bind();const f=$('#mbox button,#mbox input');f&&f.focus()}
function hide(){$('#modal').classList.remove('on')}
function success(msg,cb){show(`<h3>${esc(msg||'Successfully')}</h3><button class="ok" id="okb">OK</button>`,()=>$('#okb').onclick=()=>{hide();cb&&cb()})}
function info(msg){show(`<h3>${esc(msg)}</h3><button class="ok" id="okb">OK</button>`,()=>$('#okb').onclick=hide)}
$('#modal').addEventListener('click',e=>{if(e.target.id==='modal')hide()});
document.addEventListener('keydown',e=>{if(e.key==='Escape'){hide();$('#drawer').classList.remove('on')}});

/* Auth */
function renderAuth(){const a=$('#auth');
 a.innerHTML=mem.session?`<button class="hbtn" data-go="dashboard">Dashboard</button>`:`<button class="hbtn" data-go="login">Log in</button>`}
const emailOk=e=>/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(e);
$('#sform').addEventListener('submit',async e=>{e.preventDefault();
 const n=$('#sn').value.trim(),em=$('#se').value.trim().toLowerCase(),p=$('#sp').value,c=$('#sc').value,er=$('#serr');
 if(!n||!em||!p||!c)return er.textContent='Fill in every field.';
 if(!emailOk(em))return er.textContent='Enter a valid email address.';
 if(p.length<6)return er.textContent='Password needs at least 6 characters.';
 if(p!==c)return er.textContent='Passwords do not match.';
 if(mem.users.some(u=>u.email===em))return er.textContent='That email already has an account. Log in instead.';
 mem.users.push({name:n,email:em,pw:await hash(p)});store.set('bb_users',mem.users);er.textContent='';e.target.reset();
 success('Successfully signed up',()=>go('login'))});
$('#lform').addEventListener('submit',async e=>{e.preventDefault();
 const id=$('#lu').value.trim().toLowerCase(),p=$('#lp').value,er=$('#lerr');
 if(!id||!p)return er.textContent='Enter your email and password.';
 const u=mem.users.find(x=>x.email===id||x.name.toLowerCase()===id);
 if(!u||u.pw!==await hash(p))return er.textContent='Wrong email or password. Check them and try again.';
 mem.session={name:u.name,email:u.email};store.set('bb_session',mem.session);er.textContent='';e.target.reset();
 success('Successfully logged in',()=>go('dashboard'))});
$('#forgot').onclick=()=>info('Password reset is not available in this demo. Create a new account instead.');
$('#logout').onclick=()=>{mem.session=null;store.set('bb_session',null);success('Logged out',()=>{go('home');route()})};

/* Products + cart */
function renderProducts(){const q=$('#q').value.toLowerCase(),s=$('#sort').value,c=$('#cat').value;
 let l=products.filter(p=>(p.name+' '+p.category).toLowerCase().includes(q)&&(!c||p.category===c));
 if(s==='lo')l.sort((a,b)=>a.price-b.price);if(s==='hi')l.sort((a,b)=>b.price-a.price);if(s==='az')l.sort((a,b)=>a.name.localeCompare(b.name));
 $('#pgrid').innerHTML=l.length?l.map(cardHtml).join(''):'<p>No products match your search. Try a different word.</p>'}
const stockLabel=p=>p.stock<=0?'<span class="stock out">Out of stock</span>':p.stock<=5?`<span class="stock low">Only ${p.stock} left</span>`:`<span class="stock">${p.stock} in stock</span>`;
const cardHtml=p=>`<div class="prod">${p.img?`<img class="pimg" src="${p.img}" alt="${esc(p.name)}" loading="lazy" onerror="this.outerHTML=bottle('${p.t}')">`:bottle(p.t)}<span class="tag">${esc(p.category||'')}</span><h3>${esc(p.name)}</h3><p class="desc">${esc(p.desc||'')}</p><div class="pr">${money(p.price)}${p.old>p.price?`<s>${money(p.old)}</s>`:''}</div>${stockLabel(p)}<button data-add="${p.id}" ${p.stock<=0?'disabled':''}>${p.stock<=0?'Sold out':'Add to cart'}</button></div>`;
function addCart(id){const p=products.find(x=>x.id==id);if(!p||p.stock<=0)return info('Sorry, this product is out of stock.');
 if((mem.cart[id]||0)>=p.stock)return info('Only '+p.stock+' of this product available.');
 mem.cart[id]=(mem.cart[id]||0)+1;saveCart()}
function saveCart(){store.set('bb_cart',mem.cart);renderCart()}
function renderCart(){let n=0,t=0;const rows=Object.entries(mem.cart).map(([id,q])=>{const p=products.find(x=>x.id==id);if(!p)return'';n+=q;t+=q*p.price;
 return `<div class="ci"><span>${esc(p.name)}<br><small>${money(p.price)}</small></span><button data-dec="${id}" aria-label="Remove one">−</button><b>${q}</b><button data-inc="${id}" aria-label="Add one">+</button></div>`}).join('');
 $('#cc').textContent=n;$('#ctot').textContent=money(t);$('#citems').innerHTML=rows||'<p>Your cart is empty. Add something from Products.</p>'}
$('#cartBtn').onclick=$('#dcart').onclick=()=>$('#drawer').classList.add('on');
$('#closeCart').onclick=()=>$('#drawer').classList.remove('on');
$('#checkout').onclick=()=>{if(!Object.keys(mem.cart).length)return info('Your cart is empty.');
 if(!mem.session){$('#drawer').classList.remove('on');go('login');return info('Log in to check out.')}
 mem.cart={};saveCart();$('#drawer').classList.remove('on');success('Order placed successfully')};
$('#cat').innerHTML='<option value="">All categories</option>'+CATEGORIES.map(c=>`<option>${c}</option>`).join('');
$('#q').oninput=$('#sort').onchange=$('#cat').onchange=renderProducts;

/* Dashboard */
const data={7:{products:[14210,'+48'],orders:[9820,'+71'],views:[33140,'+312'],cust:'48k',f:'3K+'},30:{products:[60455,'+203'],orders:[43965,'+302'],views:[148455,'+1,265'],cust:'105k',f:'15K+'},90:{products:[171200,'+640'],orders:[120380,'+910'],views:[402900,'+3,980'],cust:'260k',f:'41K+'}};
function countUp(el,to){const t0=performance.now();(function f(t){const k=Math.min(1,(t-t0)/800);el.textContent=Math.round(to*k).toLocaleString();if(k<1)requestAnimationFrame(f)})(t0)}
function renderDash(){$('#uname').textContent=mem.session?mem.session.name:'';const d=data[$('#range').value];
 $$('[data-k]').forEach(el=>{countUp(el,d[el.dataset.k][0]);$(`[data-d="${el.dataset.k}"]`).textContent=d[el.dataset.k][1]});
 $('#ctotal').textContent=d.cust;$('#fcount').textContent=d.f;$$('.bar i').forEach(b=>{b.textContent=d.cust;b.style.width='0';requestAnimationFrame(()=>requestAnimationFrame(()=>b.style.width=b.dataset.w+'%'))});
 $('#rp').innerHTML=products.slice(-4).map(cardHtml).join('')}
$('#range').onchange=renderDash;
$('#dtheme').onclick=()=>{const r=document.documentElement,dark=r.dataset.theme?r.dataset.theme==='dark':matchMedia('(prefers-color-scheme:dark)').matches;r.dataset.theme=dark?'light':'dark'};
$('#addP').onclick=()=>show(`<h3>Add product</h3><input id="np" placeholder="Product name"><input id="npr" type="number" min="0" step="0.01" placeholder="Price"><input id="nst" type="number" min="0" step="1" placeholder="Stock quantity"><select id="ncat" style="width:100%;padding:8px;border-radius:16px;margin:8px 0">${CATEGORIES.map(c=>`<option>${c}</option>`).join("")}</select><input id="nds" placeholder="Short description"><div class="err" id="nerr" style="color:#b3261e;font:13px system-ui"></div><button class="ok" id="nsave">Save</button>`,()=>{
 $('#nsave').onclick=()=>{const n=$('#np').value.trim(),pr=parseFloat($('#npr').value),st=parseInt($('#nst').value,10);
  if(!n||!(pr>0)||!(st>=0))return $('#nerr').textContent='Enter a name, a price above 0, and a stock quantity.';
  products.push({id:Date.now(),name:n,category:$('#ncat').value,desc:$('#nds').value.trim(),price:pr,old:pr,stock:st,t:['pump','jar','spray','tube'][products.length%4]});store.set('bb_products_v3',products);hide();renderDash();success('Product added')}});

/* Global clicks */
document.addEventListener('click',e=>{const t=e.target.closest('[data-add],[data-inc],[data-dec],[data-go]');if(!t)return;
 if(t.dataset.add){addCart(t.dataset.add);t.textContent='Added ✓';setTimeout(()=>t.textContent='Add to cart',900)}
 else if(t.dataset.inc)addCart(t.dataset.inc);
 else if(t.dataset.dec){const id=t.dataset.dec;if(--mem.cart[id]<=0)delete mem.cart[id];saveCart()}
 else if(t.dataset.go)go(t.dataset.go)});
$('#start').onclick=()=>go(mem.session?'dashboard':'signup');
const toTop=()=>{if(!location.hash||location.hash==='#home')window.scrollTo({top:0,behavior:'smooth'});else go('home')};
$('#logo').onclick=toTop;
$('#logo').onkeydown=e=>{if(e.key==='Enter')toTop()};
$('#cform').addEventListener('submit',e=>{e.preventDefault();const er=$('#cerr');
 if(!$('#cn').value.trim()||!$('#cm').value.trim())return er.textContent='Enter your name and a message.';
 if(!emailOk($('#ce').value.trim()))return er.textContent='Enter a valid email address.';
 er.textContent='';e.target.reset();success('Message sent successfully')});


/* Media player (About section) */
(function(){
 const v=$('#pv'),box=$('#player');if(!v||!box)return;
 const fmt=s=>{s=Math.max(0,Math.floor(s||0));return Math.floor(s/60)+':'+String(s%60).padStart(2,'0')};
 const seek=$('#pseek'),vol=$('#pvol');let dragging=false;
 const dur=()=>isFinite(v.duration)&&v.duration>0?v.duration:30;
 const ui=()=>{const p=v.paused;box.classList.toggle('playing',!p);const b=$('#pplay');b.innerHTML=p?'&#9654;':'&#10074;&#10074;';b.setAttribute('aria-label',p?(v.ended?'Replay':'Play'):'Pause');$('#pbig').setAttribute('aria-label',v.ended?'Replay video':'Play video')};
 const msg=t=>{const m=$('#pmsg');m.hidden=!t;m.textContent=t||''};
 const toggle=()=>{msg('');if(v.paused){if(v.ended)v.currentTime=0;const p=v.play();p&&p.catch(()=>msg('Playback was blocked. Press play again.'))}else v.pause()};
 const time=()=>{$('#ptime').textContent=fmt(v.currentTime)+' / '+fmt(dur());if(!dragging)seek.value=Math.round(v.currentTime/dur()*1000)};
 const mute=()=>{v.muted=!v.muted;syncVol()};
 const syncVol=()=>{$('#pmute').innerHTML=v.muted||v.volume===0?'&#128263;':'&#128266;';$('#pmute').setAttribute('aria-label',v.muted?'Unmute':'Mute');vol.value=v.muted?0:Math.round(v.volume*100)};
 const skip=d=>{v.currentTime=Math.min(dur(),Math.max(0,v.currentTime+d));time()};
 const fsEl=()=>document.fullscreenElement||document.webkitFullscreenElement;
 const fs=()=>{if(fsEl())(document.exitFullscreen||document.webkitExitFullscreen).call(document);else(box.requestFullscreen||box.webkitRequestFullscreen||(()=>msg('Full screen is not supported here.'))).call(box)};
 v.volume=(store.get('bb_vol',80))/100;syncVol();
 $('#pplay').onclick=$('#pbig').onclick=v.onclick=toggle;
 $('#pmute').onclick=mute;$('#pfs').onclick=fs;
 vol.oninput=()=>{v.muted=false;v.volume=vol.value/100;store.set('bb_vol',+vol.value);syncVol()};
 $('#prate').onchange=e=>{v.playbackRate=+e.target.value};
 seek.oninput=()=>{dragging=true;v.currentTime=seek.value/1000*dur();$('#ptime').textContent=fmt(v.currentTime)+' / '+fmt(dur())};
 seek.onchange=()=>{dragging=false};
 ['play','pause','ended'].forEach(e=>v.addEventListener(e,ui));
 ['timeupdate','loadedmetadata','durationchange'].forEach(e=>v.addEventListener(e,time));
 v.addEventListener('error',()=>msg('The video could not load. Check that promo.mp4 is uploaded to the video folder.'));
 box.addEventListener('keydown',e=>{const k=e.key.toLowerCase(),onField=['INPUT','SELECT','BUTTON'].includes(e.target.tagName);
  if((k===' '||k==='k')&&!onField){e.preventDefault();toggle()}
  else if(k==='m'&&e.target.tagName!=='SELECT'){mute()}
  else if(k==='f'&&e.target.tagName!=='SELECT'){fs()}
  else if((k==='arrowleft'||k==='arrowright')&&!onField){e.preventDefault();skip(k==='arrowleft'?-5:5)}});
 /* pause when the player is scrolled out of view */
 new IntersectionObserver(es=>es.forEach(en=>{if(!en.isIntersecting&&!v.paused&&!fsEl())v.pause()}),{threshold:.25}).observe(box);
 ui();time();
})();

renderCart();route();
