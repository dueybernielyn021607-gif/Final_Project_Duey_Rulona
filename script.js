const $=s=>document.querySelector(s),$$=s=>[...document.querySelectorAll(s)];
const store={get(k,d){try{const v=localStorage.getItem(k);return v?JSON.parse(v):d}catch(e){return d}},set(k,v){try{localStorage.setItem(k,JSON.stringify(v));return true}catch(e){return false}}};
const mem={users:store.get('bb_users',[]),session:store.get('bb_session',null),cart:store.get('bb_cart',{}),freq:store.get('bb_freq',{})};
let SUB_OFF=0.10;
const ADMIN_HASH='8f55b3032ceadea1367d7fac3f2c1c06fbf702bc6f53ddc1afd11bb97b60a04d'; /* demo only: this check runs in the browser */
const unit=(p,sub)=>sub?Math.round(p.price*(1-SUB_OFF)*100)/100:p.price;
let afterLogin=null,placing=false;
const inCart=id=>(mem.cart[id]||0)+(mem.cart[id+'~s']||0);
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
const routes=['home','about','products','contacts','login','signup','dashboard','checkout','account','track','subscriptions','faq','shipping','returns','notfound','admin'];
const siteRoutes=['home','about','products','contacts'];
function route(){let r=location.hash.slice(1);if(!routes.includes(r))r=r?'notfound':'home';
 if(r==='dashboard'&&!mem.session){r='login';history.replaceState(null,'','#login');info('Please log in to open the dashboard.')}
 if(r==='account'&&!mem.session){afterLogin='account';r='login';history.replaceState(null,'','#login');info('Log in to see your account.')}
 if(r==='checkout'&&mem.session?.admin){r='admin';history.replaceState(null,'','#admin')}
 if(r==='checkout'){
  if(!Object.keys(mem.cart).length){r='products';history.replaceState(null,'','#products');info('Your cart is empty.')}
  else if(!mem.session){afterLogin='checkout';r='login';history.replaceState(null,'','#login');info('Log in to check out.')}}
 if(r!=='login'&&r!=='signup')afterLogin=null;
 if((r==='login'||r==='signup')&&mem.session){r=mem.session.admin?'admin':'dashboard';history.replaceState(null,'','#'+r)}
 if(r==='admin'&&!mem.session?.admin){r='login';history.replaceState(null,'','#login');info('Log in as admin to open that page.')}
 if(mem.session?.admin&&r!=='admin'){r='admin';history.replaceState(null,'','#admin')}
 const site=siteRoutes.includes(r);
 $$('.view').forEach(v=>v.classList.toggle('on',v.id==='v-'+r||(site&&v.id==='v-site')));
 $$('#nav a').forEach(a=>a.classList.toggle('on',(site||r==='track'||r==='subscriptions')&&a.getAttribute('href')==='#'+r));
 renderAuth();if(site){renderProducts();renderReviews()}if(r==='dashboard')renderDash();
 if(r==='checkout'){renderCheckout();prefillCheckout()}
 if(r==='account')renderAccount();
 if(r==='admin'){renderAdmin();renderAdminReviews()}
 if(r==='track')renderTrack();
 if(r==='subscriptions')renderSubs();
 const target=site&&document.getElementById(r);if(target)target.scrollIntoView({block:'start'});else window.scrollTo(0,0)}
/* highlight the nav link of the section being read */
const spy=new IntersectionObserver(es=>es.forEach(e=>{if(e.isIntersecting)$$('#nav a').forEach(a=>a.classList.toggle('on',a.getAttribute('href')==='#'+e.target.id))}),{rootMargin:'-45% 0px -50% 0px'});
siteRoutes.forEach(id=>{const el=document.getElementById(id);if(el)spy.observe(el)});
window.addEventListener('hashchange',route);
const go=r=>{location.hash=r};

/* Modal */
function show(html,bind,cls){const mb=$('#mbox');mb.className='mbox'+(cls?' '+cls:'');mb.setAttribute('role','dialog');mb.setAttribute('aria-modal','true');mb.innerHTML=html;$('#modal').classList.add('on');bind&&bind();const f=$('#mbox [autofocus]')||$('#mbox button,#mbox input');f&&f.focus()}
function hide(){$('#modal').classList.remove('on')}
function success(msg,cb){show(`<h3>${esc(msg||'Successfully')}</h3><button class="ok" id="okb">OK</button>`,()=>$('#okb').onclick=()=>{hide();cb&&cb()})}
function info(msg){show(`<h3>${esc(msg)}</h3><button class="ok" id="okb">OK</button>`,()=>$('#okb').onclick=hide)}
$('#modal').addEventListener('click',e=>{if(e.target.id==='modal')hide()});
document.addEventListener('keydown',e=>{if(e.key==='Escape'){hide();$('#drawer').classList.remove('on')}});

/* Auth */
function renderAuth(){const a=$('#auth');
 $('#fc').textContent=myFavs().length;
 document.body.classList.toggle('is-admin',!!mem.session?.admin);
 if(mem.session?.admin)$('#drawer').classList.remove('on');
 a.innerHTML=mem.session?.admin?'<button class="hbtn" id="hlogout">Log out</button>':mem.session?`<button class="hbtn" data-go="account">My Account</button> <button class="hbtn" data-go="dashboard">Dashboard</button>`:`<button class="hbtn" data-go="login">Log in</button>`}
document.addEventListener('click',e=>{if(e.target.closest('#hlogout'))doLogout()});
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
 if(!id||!p)return er.textContent='Enter your username or email and password.';

 if(id==='admin'){if(await hash(p)!==ADMIN_HASH)return er.textContent='Wrong admin password.';
  mem.session={name:'Admin',email:'admin',admin:true};store.set('bb_session',mem.session);er.textContent='';e.target.reset();afterLogin=null;return go('admin')}
 const u=mem.users.find(x=>x.email===id||x.name.toLowerCase()===id);
 if(!u||u.pw!==await hash(p))return er.textContent='Wrong email or password. Check them and try again.';
 mem.session={name:u.name,email:u.email};store.set('bb_session',mem.session);er.textContent='';e.target.reset();
 success('Successfully logged in',()=>{const t=afterLogin||'dashboard';afterLogin=null;go(t)})});
$('#forgot').onclick=()=>info('Password reset is not available in this demo. Create a new account instead.');
const doLogout=()=>{mem.session=null;store.set('bb_session',null);store.set('bb_addr',null);$('#xf').reset();success('Logged out',()=>{go('home');route()})};
$('#logout').onclick=$('#alogout').onclick=doLogout;

/* Products + cart */
function renderProducts(){const q=$('#q').value.toLowerCase(),s=$('#sort').value,c=$('#cat').value;
 let l=products.filter(p=>(p.name+' '+p.category).toLowerCase().includes(q)&&(!c||p.category===c));
 if(s==='lo')l.sort((a,b)=>a.price-b.price);if(s==='hi')l.sort((a,b)=>b.price-a.price);if(s==='az')l.sort((a,b)=>a.name.localeCompare(b.name));
 $('#pgrid').innerHTML=l.length?l.map(cardHtml).join(''):'<div class="ocard oempty empty"><p>No products match your search.</p><button type="button" class="mini" data-clear>Show all products</button></div>'}
const stockLabel=p=>p.stock<=0?'<span class="stock out">Out of stock</span>':p.stock<=5?`<span class="stock low">Only ${p.stock} left</span>`:`<span class="stock">${p.stock} in stock</span>`;
const imgHtml=p=>p.img?`<img class="pimg" src="${p.img}" alt="${esc(p.name)}" loading="lazy" onerror="this.outerHTML=bottle('${p.t}')">`:bottle(p.t);
const cardHtml=p=>`<div class="prod"><button type="button" class="fav" data-fav="${p.id}" aria-pressed="${isFav(p.id)}" aria-label="Favorite ${esc(p.name)}">♥</button><div class="pvw" data-view="${p.id}">${imgHtml(p)}</div><span class="tag">${esc(p.category||'')}</span><h3 class="pvt" data-view="${p.id}">${esc(p.name)}</h3><p class="desc">${esc(p.desc||'')}</p><div class="pr">${money(p.price)}${p.old>p.price?`<s>${money(p.old)}</s>`:''}</div>${stockLabel(p)}<button class="ghost" data-view="${p.id}" aria-label="View details for ${esc(p.name)}">View details</button><button data-add="${p.id}" ${p.stock<=0?'disabled':''}>${p.stock<=0?'Sold out':'Add to cart'}</button></div>`;
function tryAdd(key){if(mem.session?.admin)return'The admin account has no cart.';
 const id=parseInt(key,10),p=products.find(x=>x.id==id);
 if(!p||p.stock<=0)return'Sorry, this product is out of stock.';
 if(inCart(id)>=p.stock)return'Only '+p.stock+' of this product available.';
 mem.cart[key]=(mem.cart[key]||0)+1;saveCart();return''}
function addCart(key){const e=tryAdd(key);if(e)info(e)}
function saveCart(){store.set('bb_cart',mem.cart);renderCart()}
const cartLines=()=>Object.entries(mem.cart).map(([k,q])=>{const id=parseInt(k,10),sub=k.endsWith('~s'),p=products.find(x=>x.id==id);return p?{k,id,p,sub,q,pr:unit(p,sub)}:null}).filter(Boolean);
function renderCart(){let n=0,t=0;const rows=cartLines().map(l=>{n+=l.q;t+=l.q*l.pr;
 return `<div class="ci"><span>${esc(l.p.name)}${l.sub?' <em class="subtag">Subscribe &amp; save</em>':''}<br><small>${money(l.pr)}${l.sub?' · every '+(mem.freq[l.id]||30)+' days':''}</small></span><button data-dec="${l.k}" aria-label="Remove one">−</button><b>${l.q}</b><button data-inc="${l.k}" aria-label="Add one">+</button></div>`}).join('');
 $('#cc').textContent=n;$('#ctot').textContent=money(t);renderPromo(Math.round(t*100)/100);$('#cfree').textContent=n?freeMsg(Math.round(t*100)/100):'';$('#citems').innerHTML=rows||'<div class="oempty"><p>Your cart is empty.</p><button type="button" class="mini" data-browse>Browse products</button></div>';
 if(location.hash==='#checkout'&&!placing){Object.keys(mem.cart).length?renderCheckout():route()}}
/* Promo codes (demo: checked in the browser only) */
const PROMOS={BLOOM10:{label:'10% off',off:s=>s*.10},SAVE5:{label:'$5 off orders of $30 or more',min:30,off:()=>5},FREESHIP:{label:'free Standard delivery',ship:true,off:()=>0}};
let promo=store.get('bb_promo','');
const discountFor=s=>{const p=PROMOS[promo];return p&&s&&s>=(p.min||0)?Math.round(p.off(s)*100)/100:0};
function setPromo(c){promo=c;store.set('bb_promo',c)}
function renderPromo(s){const p=PROMOS[promo],d=discountFor(s),n=$('#pnote');
 $('#pcode').readOnly=!!p;$('#pcode').value=p?promo:$('#pcode').value;$('#pbtn').textContent=p?'Remove':'Apply';
 n.className='pnote';n.textContent=!p?'':s<(p.min||0)?`Add ${money(p.min-s)} more to use ${promo}.`:`${promo} applied: ${p.label}.`+(d?` You save ${money(d)}.`:'')}
$('#pform').addEventListener('submit',e=>{e.preventDefault();const i=$('#pcode'),c=i.value.trim().toUpperCase();
 if(promo){setPromo('');i.value='';return renderCart()}
 if(!PROMOS[c]){const n=$('#pnote');n.className='pnote bad';n.textContent=c?'That code is not valid. Check the spelling.':'Enter a promo code.';return}
 setPromo(c);renderCart()});

/* Product details */
function openDetails(id){const p=products.find(x=>x.id==id);if(!p)return;
 const out=p.stock<=0,f=mem.freq[p.id]||30,sp=unit(p,true),dis=out?'disabled':'';
 show(`<div class="pd"><button class="pdx" id="pdx" aria-label="Close details">×</button>
  <div class="pdimg">${imgHtml(p)}</div>
  <div class="pdinfo"><span class="tag">${esc(p.category||'')}</span><h2>${esc(p.name)}</h2>
   <p class="pdesc">${esc(p.desc||'')}</p>
   <div class="pdprice">${money(p.price)}${p.old>p.price?`<s>${money(p.old)}</s>`:''}</div>${stockLabel(p)}
   <div class="pdbtns">
    <button class="ok pdadd" id="pdadd" ${dis}>${out?'Sold out':'Add to cart'}</button>
    <button class="ok pdsub" id="pdsub" ${dis}>Subscribe &amp; save ${Math.round(SUB_OFF*100)}% · ${money(sp)}</button>
    <label class="pdfreq">Deliver every <select id="pdfreq" ${dis}>${[30,60,90].map(d=>`<option value="${d}" ${d===f?'selected':''}>${d} days</option>`).join('')}</select></label>
    <div class="pdmsg" id="pdmsg" role="status" aria-live="polite"></div>
   </div></div></div>`,()=>{
  const msg=t=>$('#pdmsg').innerHTML=t;
  const add=sub=>{const e=tryAdd(sub?p.id+'~s':String(p.id));
   msg(e?esc(e):`Added to cart (${inCart(p.id)} in cart). <button class="lnk" id="pdview">View cart</button>`);
   const v=$('#pdview');if(v)v.onclick=()=>{hide();$('#drawer').classList.add('on')}};
  $('#pdx').onclick=hide;$('#pdadd').onclick=()=>add(false);$('#pdsub').onclick=()=>add(true);
  $('#pdfreq').onchange=e=>{mem.freq[p.id]=+e.target.value;store.set('bb_freq',mem.freq);renderCart()};
  $('#pdadd').focus()},'wide')}
$('#cartBtn').onclick=$('#dcart').onclick=()=>$('#drawer').classList.add('on');
$('#closeCart').onclick=()=>$('#drawer').classList.remove('on');
$('#checkout').onclick=()=>{if(!Object.keys(mem.cart).length)return info('Your cart is empty.');$('#drawer').classList.remove('on');go('checkout')};
$('#cat').innerHTML='<option value="">All categories</option>'+CATEGORIES.map(c=>`<option>${c}</option>`).join('');
$('#q').oninput=$('#sort').onchange=$('#cat').onchange=renderProducts;

/* Mock payment. Demo only: nothing is charged, and card numbers / CVV are never stored. */
const PAY={cod:'Cash on delivery',ewallet:'E-wallet',card:'Card'};
let payMode='cod';
const luhn=n=>{let t=0,alt=false;for(let i=n.length-1;i>=0;i--){let d=+n[i];if(alt){d*=2;if(d>9)d-=9}t+=d;alt=!alt}return t%10===0};
const P=[
 {id:'xw',mode:'ewallet',test:v=>v?'':'Choose GCash or Maya.'},
 {id:'xcn',mode:'card',test:v=>{const n=v.replace(/\s/g,'');return !/^\d{16}$/.test(n)?'Enter a 16-digit card number.':!luhn(n)?'That card number is not valid.':''}},
 {id:'xce',mode:'card',test:v=>{const m=/^(0[1-9]|1[0-2])\/(\d{2})$/.exec(v);if(!m)return'Enter expiry as MM/YY.';return new Date(2000+ +m[2],+m[1],1)<=new Date()?'This card has expired.':''}},
 {id:'xcc',mode:'card',test:v=>/^\d{3}$/.test(v)?'':'Enter the 3-digit CVV.'}];
const payFields=()=>P.filter(f=>f.mode===payMode);
const payLabel=()=>payMode==='cod'&&shipMode==='pickup'?'Pay at store':PAY[payMode];
function applyPay(){$$('input[name=xpm]').forEach(r=>r.checked=r.value===payMode);
 $('#xpew').hidden=payMode!=='ewallet';$('#xpcard').hidden=payMode!=='card';
 $('#paysub-cod').textContent=shipMode==='pickup'?'Pay at the store when you pick up':'Pay when your order arrives'}
$('#xpay').addEventListener('change',e=>{if(e.target.name==='xpm'){payMode=e.target.value;renderCheckout()}});
$('#xcn').addEventListener('input',e=>{e.target.value=e.target.value.replace(/\D/g,'').slice(0,16).replace(/(.{4})/g,'$1 ').trim()});
$('#xce').addEventListener('input',e=>{const d=e.target.value.replace(/\D/g,'').slice(0,4);e.target.value=d.length>2?d.slice(0,2)+'/'+d.slice(2):d});
$('#xcc').addEventListener('input',e=>{e.target.value=e.target.value.replace(/\D/g,'').slice(0,3)});

/* Checkout */
/* Delivery options */
let FREE_OVER=50;                         /* Standard delivery is free for orders of this subtotal or more */
const PICKUP_LOCATION='Blossom Beauty store'; /* put your store address here */
const SHIP={standard:{name:'Standard',fee:3,days:[3,5]},express:{name:'Express',fee:8,days:[1,2]},pickup:{name:'Store pickup',fee:0,days:[1,1]}};
const HOLIDAYS=['1-1','4-9','5-1','6-12','11-30','12-25','12-30']; /* fixed-date PH regular holidays (month-day) */
let shipMode='standard';
function addBizDays(n){const d=new Date();let k=0;while(k<n){d.setDate(d.getDate()+1);const w=d.getDay();if(w!==0&&w!==6&&!HOLIDAYS.includes((d.getMonth()+1)+'-'+d.getDate()))k++}return d}
const fmtD=d=>d.toLocaleDateString('en-PH',{weekday:'short',month:'short',day:'numeric'});
function etaRange(m){const [a,b]=SHIP[m].days,x=fmtD(addBizDays(a)),y=fmtD(addBizDays(b));return x===y?x:x+' – '+y}
const etaText=m=>(m==='pickup'?'Ready for pickup ':'Estimated delivery ')+etaRange(m);
const subtotal=()=>Math.round(cartLines().reduce((t,l)=>t+l.q*l.pr,0)*100)/100;
const feeFor=(m,sub)=>m==='pickup'||(m==='standard'&&(sub>=FREE_OVER||PROMOS[promo]?.ship))?0:SHIP[m].fee;
const freeMsg=sub=>PROMOS[promo]?.ship?'Free Standard delivery with your code.':sub>=FREE_OVER?'Free Standard delivery unlocked!':'Add '+money(FREE_OVER-sub)+' more for free Standard delivery.';
function applyMode(){const p=shipMode==='pickup';$('#xaddr').hidden=p;$('#xh').textContent=p?'Contact details':'Delivery details'}
const activeFields=()=>shipMode==='pickup'?X.filter(f=>f.id==='xn'||f.id==='xp'):X;
$('#xship').addEventListener('change',e=>{if(e.target.name==='xm'){shipMode=e.target.value;renderCheckout()}});

/* Philippine address combo boxes */
const PH_PROVS=Object.keys(PH).sort((a,b)=>a.localeCompare(b));
const PH_ALIAS={'ncr':'Metro Manila','national capital region':'Metro Manila'};
const phProv=v=>{v=v.trim().toLowerCase();return PH_ALIAS[v]||PH_PROVS.find(p=>p.toLowerCase()===v)||''};
$('#plist').innerHTML=PH_PROVS.map(p=>`<option value="${esc(p)}">`).join('');
let lastProv='';
function fillCities(){const pv=phProv($('#xv').value),cl=$('#xc');
 if(lastProv&&pv!==lastProv&&(PH[lastProv]||[]).includes(cl.value))cl.value='';
 lastProv=pv;$('#clist').innerHTML=(PH[pv]||[]).map(c=>`<option value="${esc(c)}">`).join('')}
$('#xv').addEventListener('input',fillCities);
$('#xv').addEventListener('change',()=>{const pv=phProv($('#xv').value);if(pv)$('#xv').value=pv;fillCities()});
const X=[
 {id:'xn',test:v=>v.length<2?'Enter your full name.':!/^\p{L}[\p{L} .'-]+$/u.test(v)?'Use letters, spaces, . \' and - only.':''},
 {id:'xp',test:v=>!/^(\+?63|0)9\d{9}$/.test(v.replace(/[\s-]/g,''))?'Enter a mobile number like 0917 123 4567.':''},
 {id:'xs',test:v=>v.length<5?'Enter your house or unit number and street.':''},
 {id:'xc',test:v=>v.length<2?'Enter your city or municipality.':!/^\p{L}[\p{L}\d .'’()-]+$/u.test(v)?'Use letters, numbers, spaces, . \' ( ) and - only.':''},
 {id:'xv',test:v=>v?(phProv(v)?'':'Choose a province in the Philippines from the list.'):'Select your province.'},
 {id:'xz',test:v=>!/^\d{4}$/.test(v)?'Postal code must be 4 digits.':''}];
function checkField(f){const el=$('#'+f.id),m=f.test(el.value.trim());$('#'+f.id+'-e').textContent=m;el.setAttribute('aria-invalid',m?'true':'false');return m}
[...X,...P].forEach(f=>{$('#'+f.id).addEventListener('blur',()=>{if($('#'+f.id).value||$('#'+f.id+'-e').textContent)checkField(f)});$('#'+f.id).addEventListener('input',()=>{if($('#'+f.id).getAttribute('aria-invalid')==='true')checkField(f)})});
function prefillCheckout(){const a=store.get('bb_addr',{})||{};X.forEach(f=>{const el=$('#'+f.id);if(!el.value)el.value=a[f.id]||(f.id==='xn'&&mem.session?mem.session.name:'')});fillCities()}
function renderCheckout(){let save=0;
 $$('input[name=xm]').forEach(r=>r.checked=r.value===shipMode);
 const sub=subtotal(),fee=feeFor(shipMode,sub),disc=discountFor(sub);
 const rows=cartLines().map(l=>{if(l.sub)save+=l.q*(l.p.price-l.pr);
  return `<div class="xl"><span>${esc(l.p.name)} × ${l.q}${l.sub?` <em class="subtag">Subscribe &amp; save</em><br><small>every ${mem.freq[l.id]||30} days</small>`:''}</span><b>${money(l.q*l.pr)}</b></div>`}).join('');
 $('#xsum').innerHTML=rows+`<div class="xl"><span>Subtotal</span><b>${money(sub)}</b></div>`
  +(disc?`<div class="xl xsave"><span>Promo ${esc(promo)}</span><b>−${money(disc)}</b></div>`:'')
  +`<div class="xl"><span>${SHIP[shipMode].name}</span><b>${fee?money(fee):'Free'}</b></div>`
  +(save>0.001?`<div class="xl xsave"><span>You save</span><b>${money(save)}</b></div>`:'')
  +`<div class="xtot"><span>Total</span><b>${money(sub-disc+fee)}</b></div><p class="xeta">${esc(etaText(shipMode))}</p><p class="xeta">Payment: ${esc(payLabel())} <span class="demo">Demo payment</span></p>`;
 Object.keys(SHIP).forEach(m=>{const f=feeFor(m,sub);$('#fee-'+m).textContent=f?money(f):'Free';$('#eta-'+m).textContent=(m==='pickup'?'Ready ':'Arrives ')+etaRange(m)});
 $('#xfree').textContent=freeMsg(sub);applyMode();applyPay()}
$('#xedit').onclick=()=>$('#drawer').classList.add('on');
$('#xf').addEventListener('submit',e=>{e.preventDefault();
 const m=shipMode,pm=payMode,addrFields=activeFields();
 const pv0=phProv($('#xv').value);if(pv0)$('#xv').value=pv0;
 const bad=addrFields.concat(payFields()).filter(checkField);if(bad.length)return $('#'+bad[0].id).focus();
 if(!Object.keys(mem.cart).length)return info('Your cart is empty.');
 const short=cartLines().find(l=>inCart(l.id)>l.p.stock);
 if(short)return info('Only '+short.p.stock+' of '+short.p.name+' left. Please update your cart.');
 const a=Object.fromEntries(addrFields.map(f=>[f.id,$('#'+f.id).value.trim()]));
 store.set('bb_addr',{...(store.get('bb_addr',{})||{}),...a});
 const sub=subtotal(),fee=feeFor(m,sub),disc=discountFor(sub),when=etaText(m),ref='BB-'+Date.now().toString(36).toUpperCase();
 const detail=pm==='ewallet'?$('#xw').value:pm==='card'?'•••• '+$('#xcn').value.replace(/\D/g,'').slice(-4):'';
 const payText=payLabel()+(detail?' ('+detail+')':'');
 /* save the order (no card number or CVV is ever stored) */
 const order={ref,placedAt:new Date().toISOString(),customer:mem.session?mem.session.email:'',status:'Placed (demo)',
  items:cartLines().map(l=>({id:l.id,name:l.p.name,qty:l.q,price:l.pr,subscribe:l.sub,everyDays:l.sub?(mem.freq[l.id]||30):null})),
  subtotal:sub,deliveryFee:fee,discount:disc,promo:disc||PROMOS[promo]?.ship?promo:'',total:Math.round((sub-disc+fee)*100)/100,
  delivery:{method:SHIP[m].name,estimate:when,...(m==='pickup'?{pickupAt:PICKUP_LOCATION}:{address:{street:a.xs,city:a.xc,province:a.xv,postal:a.xz,country:'Philippines'}})},
  contact:{name:a.xn,phone:a.xp},payment:{method:PAY[pm],detail,demo:true}};
 const orders=store.get('bb_orders',[])||[];orders.unshift(order);if(!store.set('bb_orders',orders.slice(0,50)))return info('Your order could not be saved, so it was not placed. Allow site data or free up browser storage, then try again.');
 order.items.forEach(i=>{const p=products.find(x=>x.id===i.id);if(p)p.stock=Math.max(0,p.stock-i.qty)});store.set('bb_products_v3',products);
 addProductSubs(order);
 placing=true;setPromo('');$('#pcode').value='';mem.cart={};saveCart();placing=false;e.target.reset();shipMode='standard';payMode='cod';applyMode();applyPay();fillCities();go('products');

 const pk=m==='pickup',n=order.items.reduce((t,i)=>t+i.qty,0),first=a.xn.split(' ')[0];
 show(`<div class="conf"><div class="tick" aria-hidden="true">✓</div>
  <h3>Order confirmed</h3><p class="csub">Thank you, ${esc(first)}! This is a demo order.</p>
  <div class="cbox"><span>Order number</span><div class="cref"><b id="cref">${ref}</b><button type="button" class="cpy" id="ccopy">Copy</button></div></div>
  <div class="cbox"><span>${pk?'Ready for pickup':'Estimated delivery'}</span><b>${esc(etaRange(m))}</b></div>
  <dl class="cdet">
   <dt>${pk?'Pick up at':'Deliver to'}</dt><dd>${pk?esc(PICKUP_LOCATION):`${esc(a.xs)}, ${esc(a.xc)}, ${esc(a.xv)} ${esc(a.xz)}, Philippines`}</dd>
   <dt>Method</dt><dd>${esc(SHIP[m].name)}</dd>
   <dt>Payment</dt><dd>${esc(payText)} · Demo payment</dd>
   <dt>Items</dt><dd>${n}</dd>
   <dt>Total</dt><dd><b>${money(order.total)}</b>${fee?'':' (free delivery)'}</dd>
  </dl><button class="ok" id="okb" autofocus>Continue shopping</button><button type="button" class="lnk" id="cacct">View my orders</button></div>`,()=>{
  $('#okb').onclick=hide;$('#cacct').onclick=()=>{hide();go('account')};
  $('#ccopy').onclick=async()=>{const b=$('#ccopy');try{await navigator.clipboard.writeText(ref);b.textContent='Copied ✓'}catch(e){const r=document.createRange();r.selectNodeContents($('#cref'));const sel=getSelection();sel.removeAllRanges();sel.addRange(r);b.textContent='Selected'}setTimeout(()=>b.textContent='Copy',1500)}},'conf')});

/* My Account */
const getOrders=()=>{const o=store.get('bb_orders',[]);return Array.isArray(o)?o:[]};
const fmtDT=iso=>{const d=new Date(iso);return isNaN(d)?'':d.toLocaleString('en-PH',{year:'numeric',month:'short',day:'numeric',hour:'numeric',minute:'2-digit'})};
const num=x=>+x||0;
function orderHtml(o,open){const d=o.delivery||{},ad=d.address,p=o.payment||{},c=o.contact||{};
 const items=(o.items||[]).map(i=>`<li><span>${num(i.qty)} × ${esc(String(i.name||''))}${i.subscribe?` <em class="subtag">Subscribe &amp; save</em> <small>every ${num(i.everyDays)||30} days</small>`:''} ${reviewBtn(o,i)}</span><b>${money(num(i.qty)*num(i.price))}</b></li>`).join('');
 const where=ad?`${esc(String(ad.street||''))}, ${esc(String(ad.city||''))}, ${esc(String(ad.province||''))} ${esc(String(ad.postal||''))}, ${esc(String(ad.country||'Philippines'))}`:esc(String(d.pickupAt||''));
 return `<details class="ocard"${open?' open':''}><summary><span class="oref">${esc(String(o.ref||''))}</span><span class="odate">${esc(fmtDT(o.placedAt))}</span><span class="otot">${money(num(o.total))}</span><em class="ost">${esc(orderStatus(o))}</em></summary>
  <ul class="oitems">${items}</ul>
  <div class="oline"><span>Subtotal</span><b>${money(num(o.subtotal))}</b></div>
  ${num(o.discount)?`<div class="oline"><span>Promo ${esc(String(o.promo||''))}</span><b>−${money(num(o.discount))}</b></div>`:''}
  <div class="oline"><span>Delivery fee</span><b>${num(o.deliveryFee)?money(num(o.deliveryFee)):'Free'}</b></div>
  <div class="oline otl"><span>Total</span><b>${money(num(o.total))}</b></div>
  <dl class="cdet"><dt>${ad?'Deliver to':'Pick up at'}</dt><dd>${where}</dd>
   <dt>Method</dt><dd>${esc(String(d.method||''))}</dd><dt>Estimate</dt><dd>${esc(String(d.estimate||''))}</dd>
   <dt>Payment</dt><dd>${esc(String(p.method||''))}${p.detail?' ('+esc(String(p.detail))+')':''}${p.demo?' · Demo payment':''}</dd>
   <dt>Contact</dt><dd>${esc(String(c.name||''))}, ${esc(String(c.phone||''))}</dd></dl><button type="button" class="mini" data-track="${esc(String(o.ref||''))}">Track order</button></details>`}
function renderAccount(){if(!mem.session)return;
 renderAccountSubs();renderFavs();
 const mine=getOrders().filter(o=>o&&o.customer===mem.session.email);
 $('#an').textContent=mem.session.name;$('#ae').textContent=mem.session.email;$('#ac').textContent=mine.length;
 const a=store.get('bb_addr',{})||{};
 $('#asaved').innerHTML=a.xs?`<h3>Saved address</h3><p class="asv">${esc(a.xn||'')}<br>${esc(a.xs)}, ${esc(a.xc||'')}, ${esc(a.xv||'')} ${esc(a.xz||'')}, Philippines</p><button type="button" class="lnk" id="aclr">Remove saved address</button>`:'';
 const clr=$('#aclr');if(clr)clr.onclick=()=>{store.set('bb_addr',null);renderAccount()};
 $('#aorders').innerHTML=mine.length?mine.map((o,i)=>orderHtml(o,i===0)).join(''):'<div class="ocard oempty"><p>You have no orders yet.</p><button class="cta" type="button" data-go="products" style="font-size:18px;padding:8px 26px">Browse products</button></div>'}

/* Track Order. Demo only: there is no courier, so the status is worked out from the time since the order was placed. */
/* hours of business days (weekends and PH holidays don't count) before each step is reached */
const STEPS=['Placed','Packed','Shipped','Out for delivery','Delivered'];
const STEP_HOURS={Standard:[0,8,24,64,72],Express:[0,3,8,20,24],'Store pickup':[0,8,24]};
const stepsFor=o=>(o.delivery||{}).method==='Store pickup'?['Placed','Packed','Ready for pickup']:STEPS;
function bizHours(iso){let t=new Date(iso).getTime(),h=0;const now=Date.now();
 while(t+36e5<=now&&h<200){t+=36e5;const d=new Date(t),w=d.getDay();if(w!==0&&w!==6&&!HOLIDAYS.includes((d.getMonth()+1)+'-'+d.getDate()))h++}return h}
function stepIndex(o){const set=stepsFor(o).indexOf(o.setStatus);if(set>=0)return set;
 const need=STEP_HOURS[(o.delivery||{}).method]||STEP_HOURS.Standard,h=bizHours(o.placedAt)||0;return need.filter(n=>h>=n).length-1}
const orderStatus=o=>stepsFor(o)[stepIndex(o)];
let trackRef='';
function showTrack(){const ref=$('#tn').value.trim().toUpperCase(),box=$('#tres'),er=$('#terr');
 box.hidden=true;er.textContent='';
 if(!ref)return er.textContent='Enter your order number.';
 const o=getOrders().find(x=>x&&String(x.ref).toUpperCase()===ref);
 if(!o)return er.textContent='No order with that number on this device. Check the number and try again.';
 const d=o.delivery||{},at=stepIndex(o),steps=stepsFor(o),done=at===steps.length-1;
 box.innerHTML=`<h3>${esc(steps[at])}</h3><p class="asv">Order ${esc(String(o.ref))}, placed ${esc(fmtDT(o.placedAt))}${done?'':`<br>${d.method==='Store pickup'?'Ready for pickup':'Estimated delivery'}: ${esc(String(d.estimate||'').replace(/^(Ready for pickup|Estimated delivery) /,''))}`}</p>
  <ol class="tsteps">${steps.map((s,i)=>`<li class="${i<at||done?'done':i===at?'now':''}"${i===at?' aria-current="step"':''}><span>${s}</span></li>`).join('')}</ol><p class="asv">Demo tracking: the status updates over time.</p>`;
 box.hidden=false}
function renderTrack(){if(trackRef){$('#tn').value=trackRef;trackRef=''}if($('#tn').value)showTrack();else{$('#tres').hidden=true;$('#terr').textContent=''}}
$('#tform').addEventListener('submit',e=>{e.preventDefault();showTrack()});
document.addEventListener('click',e=>{const t=e.target.closest('[data-track]');if(t){trackRef=t.dataset.track;go('track')}});

/* Subscriptions (demo: saved in this browser, nothing is charged or shipped) */
const PLANS=[{id:'daily',name:'Daily Basics',off:.10,items:[1,9]},{id:'glow',name:'Glow Routine',off:.15,items:[1,8,9]},{id:'ritual',name:'Full Ritual',off:.20,items:[1,4,2,9,8]}];
const FREQ={'2w':'Every 2 weeks','1m':'Monthly','30d':'Every 30 days','60d':'Every 60 days','90d':'Every 90 days'};
/* a plan, or a single product bought with Subscribe & save (id like "p3") */
function planOf(id,qty){const pl=PLANS.find(p=>p.id===id);if(pl)return pl;
 const p=products.find(x=>'p'+x.id===id),q=qty||1;return p?{id,name:p.name+(q>1?' × '+q:''),off:SUB_OFF,items:Array(q).fill(p.id)}:null}
function addProductSubs(o){o.items.filter(i=>i.subscribe).forEach(i=>{const plan='p'+i.id,freq=i.everyDays+'d';
 const rest=getSubs().filter(s=>!(s.customer===o.customer&&s.plan===plan));
 rest.push({customer:o.customer,plan,freq,qty:i.qty,next:nextDate(freq),paused:false});store.set('bb_subs',rest)})}
const getSubs=()=>{const s=store.get('bb_subs',[]);return Array.isArray(s)?s:[]};
const mySubs=()=>mem.session?getSubs().filter(s=>s.customer===mem.session.email).map(s=>{let next=s.next;while(!s.paused&&new Date(next)<new Date())next=nextDate(s.freq,next);return{...s,next}}):[];
const subFreq=()=>$('input[name=sf]:checked').value;
function nextDate(f,from){const d=from?new Date(from):new Date();if(f.endsWith('d'))d.setDate(d.getDate()+parseInt(f,10));else if(f==='2w')d.setDate(d.getDate()+14);else{const day=d.getDate();d.setDate(1);d.setMonth(d.getMonth()+1);d.setDate(Math.min(day,new Date(d.getFullYear(),d.getMonth()+1,0).getDate()))}return d.toISOString()}
function planInfo(pl){const list=pl.items.map(id=>products.find(p=>p.id===id)||defaultProducts.find(p=>p.id===id)),full=list.reduce((t,p)=>t+p.price,0);return{list,full,price:Math.round(full*(1-pl.off)*100)/100}}
function renderSubs(){const mine=mySubs(),f=subFreq();
 $('#plans').innerHTML=PLANS.map(pl=>{const i=planInfo(pl),cur=mine.find(s=>s.plan===pl.id),same=cur&&cur.freq===f;
  return `<div class="plan"><h2>${pl.name}</h2><div class="pr">${money(i.price)} <s>${money(i.full)}</s></div><small>per delivery, ${Math.round(pl.off*100)}% off</small><ul>${i.list.map(p=>`<li>${esc(p.name)}</li>`).join('')}</ul><button class="mini" data-plan="${pl.id}" ${same?'disabled':''}>${same?'Subscribed':cur?'Change to '+FREQ[f].toLowerCase():'Subscribe'}</button></div>`}).join('');
 $('#mysubs').innerHTML=mine.length?'<h2>Your subscriptions</h2>'+mine.map(s=>{const pl=planOf(s.plan,s.qty);return pl?`<div class="ocard msub"><span><b>${pl.name}</b>, ${FREQ[s.freq].toLowerCase()}, ${money(planInfo(pl).price)}<br><small>${s.paused?'Paused':'Next delivery: '+fmtD(new Date(s.next))}</small></span><button class="mini" data-unsub="${s.plan}">Cancel</button></div>`:''}).join(''):''}
const saveSubs=(id,add)=>{const rest=getSubs().filter(s=>!(s.customer===mem.session.email&&s.plan===id));if(add)rest.push(add);store.set('bb_subs',rest);renderSubs();renderAccountSubs()};
$('#sfreq').addEventListener('change',renderSubs);
$('#v-subscriptions').addEventListener('click',e=>{const b=e.target.closest('[data-plan],[data-unsub]');if(!b)return;
 if(!mem.session){afterLogin='subscriptions';go('login');return}
 const id=b.dataset.plan||b.dataset.unsub,f=subFreq();
 if(b.dataset.plan){saveSubs(id,{customer:mem.session.email,plan:id,freq:f,next:nextDate(f),paused:!!mySubs().find(s=>s.plan===id)?.paused});success('Subscription saved')}
 else confirmCancel(id)});
function confirmCancel(id){show('<h3>Cancel this subscription?</h3><button class="ok" id="uyes">Cancel it</button><button class="lnk" id="uno">Keep it</button>',()=>{$('#uyes').onclick=()=>{hide();saveSubs(id)};$('#uno').onclick=hide})}
function renderAccountSubs(){const mine=mySubs();
 $('#asubs').innerHTML=mine.length?mine.map(s=>{const pl=planOf(s.plan,s.qty);if(!pl)return'';const b=(act,t)=>`<button type="button" class="mini" data-act="${act}" data-id="${s.plan}">${t}</button>`;
  return `<div class="ocard msub"><span><b>${pl.name}</b>, ${FREQ[s.freq].toLowerCase()}, ${money(planInfo(pl).price)}<br><small>${s.paused?'Paused. No deliveries until you resume.':'Next delivery: '+fmtD(new Date(s.next))}</small></span><span class="sacts">${s.paused?b('resume','Resume'):b('pause','Pause')+b('skip','Skip next delivery')}${b('cancel','Cancel')}</span></div>`}).join(''):'<div class="ocard"><p>You have no subscriptions.</p><button type="button" class="mini" data-go="subscriptions">See plans</button></div>'}
$('#asubs').addEventListener('click',e=>{const b=e.target.closest('[data-act]');if(!b||!mem.session)return;
 const {act,id}=b.dataset,s=mySubs().find(x=>x.plan===id);if(!s)return;
 if(act==='cancel')return confirmCancel(id);
 if(act==='pause')s.paused=true;
 if(act==='resume'){s.paused=false;if(new Date(s.next)<new Date())s.next=nextDate(s.freq)}
 if(act==='skip')s.next=nextDate(s.freq,s.next);
 saveSubs(id,s);if(act==='skip')info('Skipped. Your next delivery is '+fmtD(new Date(s.next))+'.')});

/* Admin settings (saved in this browser) */
const ALL_PROMOS={...PROMOS},settings=store.get('bb_settings',null);
if(settings){SHIP.standard.fee=settings.std;SHIP.express.fee=settings.exp;FREE_OVER=settings.free;SUB_OFF=settings.sub/100;(settings.disabled||[]).forEach(c=>delete PROMOS[c])}
$('#p-std').textContent=money(SHIP.standard.fee);$('#p-exp').textContent=money(SHIP.express.fee);$('#p-free').textContent=money(FREE_OVER);
function renderAdmin(){renderOrderTable();
 $('#s-std').value=SHIP.standard.fee;$('#s-exp').value=SHIP.express.fee;$('#s-free').value=FREE_OVER;$('#s-sub').value=Math.round(SUB_OFF*100);
 const orders=getOrders().filter(Boolean);
 $('#s-promos').innerHTML=Object.entries(ALL_PROMOS).map(([c,p])=>{const used=orders.filter(o=>o.promo===c),saved=used.reduce((t,o)=>t+num(o.discount),0);
  return `<div class="pcard"><label><input type="checkbox" value="${c}" ${PROMOS[c]?'checked':''}> <b>${c}</b></label><span>${p.label}</span><small>Used on ${used.length} order${used.length===1?'':'s'}${saved?', '+money(saved)+' off in total':''}</small>${used.length?`<ul>${used.map(o=>`<li>${esc(String(o.contact?.name||o.customer))}, ${esc(String(o.ref))}</li>`).join('')}</ul>`:''}</div>`}).join('');
 const subs=getSubs();
 $('#asubrows').innerHTML=subs.length?subs.map(x=>{const pl=planOf(x.plan,x.qty),u=mem.users.find(u=>u.email===x.customer);let next=x.next;while(!x.paused&&new Date(next)<new Date())next=nextDate(x.freq,next);
  return `<tr><td>${esc(u?u.name:'')}<br><small>${esc(String(x.customer))}</small></td><td>${esc(pl?pl.name:String(x.plan))}</td><td>${FREQ[x.freq]||''}</td><td>${x.paused?'Paused':'Active'}</td><td>${x.paused?'None while paused':fmtD(new Date(next))}</td></tr>`}).join(''):'<tr><td colspan="5">No subscribers yet. Customers who subscribe show up here.</td></tr>';
 $('#s-prods').innerHTML=products.map(p=>`<tr><td>${esc(p.name)}</td><td><input type="number" min="0.01" step="0.01" value="${p.price}" data-price="${p.id}" aria-label="Price of ${esc(p.name)}"></td><td><input type="number" min="0" step="1" value="${p.stock}" data-stock="${p.id}" aria-label="Stock of ${esc(p.name)}"></td></tr>`).join('')}
$('#setf').addEventListener('submit',e=>{e.preventDefault();if(!mem.session?.admin)return;
 const n=el=>el.value.trim()===''?NaN:+el.value,er=$('#s-err');
 const s={std:n($('#s-std')),exp:n($('#s-exp')),free:n($('#s-free')),sub:n($('#s-sub')),disabled:$$('#s-promos input:not(:checked)').map(i=>i.value)};
 if(![s.std,s.exp,s.free,s.sub].every(v=>v>=0)||s.sub>90||!$$('[data-price]').every(i=>n(i)>0)||!$$('[data-stock]').every(i=>Number.isInteger(n(i))&&n(i)>=0))
  return er.textContent='Check the numbers: prices above 0, fees and stock 0 or more, discount 0 to 90.';
 products.forEach(p=>{const price=n($(`[data-price="${p.id}"]`));if(price!==p.price)p.old=Math.max(price,p.old);p.price=price;p.stock=n($(`[data-stock="${p.id}"]`))});
 if(!store.set('bb_settings',s)||!store.set('bb_products_v3',products))return er.textContent='Could not save. Allow site data and try again.';
 er.textContent='';success('Changes saved',()=>location.reload())});

/* Favorites, kept per customer */
const allFavs=()=>store.get('bb_favs',{})||{};
function myFavs(){return mem.session?allFavs()[mem.session.email]||[]:[]}
function isFav(id){return myFavs().includes(id)}
function renderFavs(){const list=myFavs().map(id=>products.find(p=>p.id===id)).filter(Boolean);
 $('#afavs').innerHTML=list.length?list.map(p=>`<div class="ocard msub"><span><b>${esc(p.name)}</b>, ${money(p.price)}</span><span class="sacts">${p.stock>0?`<button type="button" class="mini" data-add="${p.id}">Add to cart</button>`:'<small>Out of stock</small>'}<button type="button" class="mini" data-fav="${p.id}">Remove</button></span></div>`).join(''):'<div class="ocard"><p>No favorites yet. Tap the heart on a product to save it.</p><button type="button" class="mini" data-go="products">Browse products</button></div>'}
document.addEventListener('click',e=>{const b=e.target.closest('[data-fav]');if(!b)return;
 if(!mem.session)return info('Log in to save favorites.');
 const id=+b.dataset.fav,all=allFavs(),mine=myFavs();
 all[mem.session.email]=mine.includes(id)?mine.filter(x=>x!==id):[...mine,id];
 if(!store.set('bb_favs',all))return info('Your favorite could not be saved.');
 $('#fc').textContent=myFavs().length;
 $$(`.fav[data-fav="${id}"]`).forEach(f=>f.setAttribute('aria-pressed',isFav(id)));
 if(location.hash==='#account')renderFavs()});

$('#favBtn').onclick=()=>{if(!mem.session)return info('Log in to see your favorites.');
 go('account');setTimeout(()=>$('#afavs').scrollIntoView({block:'center'}),50)};

/* Reviews: shown to everyone using this browser, managed by the admin */
const SAMPLE_REVIEWS=[
 {id:'s1',name:'Andrea',product:'Face Wash',rating:5,text:'Gentle and leaves my skin soft.',shown:true,sample:true},
 {id:'s2',name:'Camille',product:'Velvet Lipstick',rating:4,text:'Lovely color and comfortable to wear.',shown:true,sample:true},
 {id:'s3',name:'Joy',product:'Night Repair Serum',rating:5,text:'My skin feels smoother in the morning.',shown:true,sample:true}];
const getReviews=()=>{const r=store.get('bb_reviews',null);return Array.isArray(r)?r:SAMPLE_REVIEWS.map(x=>({...x}))};
const stars=n=>'★'.repeat(n)+'☆'.repeat(5-n);
const revHead=r=>`<span class="rstars" aria-label="${num(r.rating)} out of 5 stars">${stars(Math.min(5,Math.max(1,num(r.rating))))}</span> <b>${esc(String(r.name))}</b> on ${esc(String(r.product))}${r.sample?' <em class="subtag">Sample</em>':''}`;
function renderReviews(){const l=getReviews().filter(r=>r.shown);
 $('#rlist').innerHTML=l.length?l.map(r=>`<div class="ocard">${revHead(r)}<p>${esc(String(r.text))}</p></div>`).join(''):'<p>No reviews yet. Order something and be the first to review it.</p>'}
const reviewed=(ref,pid)=>getReviews().some(r=>r.ref===ref&&r.pid===pid&&r.email===mem.session?.email);
function reviewBtn(o,i){return reviewed(o.ref,i.id)?'<small>Reviewed</small>':`<button type="button" class="mini" data-review="${num(i.id)}" data-ref="${esc(String(o.ref))}">Write a review</button>`}
document.addEventListener('click',e=>{const b=e.target.closest('[data-review]');if(!b||!mem.session)return;
 const ref=b.dataset.ref,pid=+b.dataset.review,o=getOrders().find(x=>x&&x.ref===ref&&x.customer===mem.session.email),item=o&&o.items.find(i=>i.id===pid);if(!item)return;
 show(`<h3>Review ${esc(item.name)}</h3><select id="rrate" aria-label="Rating">${[5,4,3,2,1].map(n=>`<option value="${n}">${stars(n)} (${n})</option>`).join('')}</select><textarea id="rtext" rows="4" maxlength="300" placeholder="What did you think?" aria-label="Your review" autofocus></textarea><div id="rerr" role="alert"></div><button class="ok" id="rsave">Post review</button><button class="lnk" id="rcancel">Cancel</button>`,()=>{
  $('#rcancel').onclick=hide;
  $('#rsave').onclick=()=>{const text=$('#rtext').value.trim();if(text.length<3)return $('#rerr').textContent='Write a few words about the product.';
   if(reviewed(ref,pid))return hide();
   const list=getReviews();list.push({id:'r'+Date.now(),email:mem.session.email,name:mem.session.name.split(' ')[0],product:item.name,pid,ref,rating:+$('#rrate').value,text,shown:true});
   if(!store.set('bb_reviews',list))return $('#rerr').textContent='Your review could not be saved.';
   renderAccount();success('Review posted')}},'conf')});
function renderAdminReviews(){const l=getReviews();
 $('#arevs').innerHTML=l.length?l.map(r=>`<div class="pcard arev"><span>${revHead(r)}</span><span>${esc(String(r.text))}</span><span class="sacts"><label><input type="checkbox" data-show="${esc(r.id)}" ${r.shown?'checked':''}> Show on site</label><button type="button" class="mini" data-del="${esc(r.id)}">Delete</button></span></div>`).join(''):'<p>No reviews yet.</p>'}
$('#arevs').addEventListener('change',e=>{if(!mem.session?.admin)return;const l=getReviews(),r=l.find(x=>x.id===e.target.dataset.show);if(r){r.shown=e.target.checked;store.set('bb_reviews',l)}});
$('#arevs').addEventListener('click',e=>{const b=e.target.closest('[data-del]');if(!b||!mem.session?.admin)return;
 show('<h3>Delete this review?</h3><button class="ok" id="dyes">Delete</button><button class="lnk" id="dno">Keep it</button>',()=>{$('#dno').onclick=hide;$('#dyes').onclick=()=>{store.set('bb_reviews',getReviews().filter(r=>r.id!==b.dataset.del));hide();renderAdminReviews()}})});

/* Dashboard */
const data={7:{products:[14210,'+48'],orders:[9820,'+71'],views:[33140,'+312'],cust:'48k',seg:['24k','15k','9k'],f:'3K+'},30:{products:[60455,'+203'],orders:[43965,'+302'],views:[148455,'+1,265'],cust:'105k',seg:['52k','33k','20k'],f:'15K+'},90:{products:[171200,'+640'],orders:[120380,'+910'],views:[402900,'+3,980'],cust:'260k',seg:['128k','82k','50k'],f:'41K+'}};
function countUp(el,to){const t0=performance.now();(function f(t){const k=Math.min(1,(t-t0)/800);el.textContent=Math.round(to*k).toLocaleString();if(k<1)requestAnimationFrame(f)})(t0)}
function renderDash(){$('#addP').hidden=!mem.session?.admin;$('#uname').textContent=mem.session?mem.session.name:'';const d=data[$('#range').value];
 $$('[data-k]').forEach(el=>{countUp(el,d[el.dataset.k][0]);$(`[data-d="${el.dataset.k}"]`).textContent=d[el.dataset.k][1]});
 $('#ctotal').textContent=d.cust;$('#fcount').textContent=d.f;$$('.bar i').forEach((b,i)=>{b.textContent=d.seg[i];b.style.width='0';requestAnimationFrame(()=>requestAnimationFrame(()=>b.style.width=b.dataset.w+'%'))});
 $('#rp').innerHTML=products.slice(-4).map(cardHtml).join('')}
function renderOrderTable(){const all=getOrders().filter(Boolean);
 $('#aord').innerHTML=all.length?all.map(o=>{const ref=esc(String(o.ref||'')),now=orderStatus(o),c=o.contact||{};
  return `<tr><td>${ref}</td><td>${esc(String(c.name||''))}<br><small>${esc(String(o.customer||''))}</small></td><td>${esc(fmtDT(o.placedAt))}</td><td>${money(num(o.total))}</td><td><select data-ref="${ref}" aria-label="Status of order ${ref}">${stepsFor(o).map(s=>`<option ${s===now?'selected':''}>${s}</option>`).join('')}</select></td></tr>`}).join(''):'<tr><td colspan="5">No orders yet. Orders placed at checkout show up here.</td></tr>'}
$('#aord').addEventListener('change',e=>{const all=getOrders(),o=all.find(x=>x&&String(x.ref)===e.target.dataset.ref);if(!o)return;
 o.setStatus=e.target.value;store.set('bb_orders',all)});
$('#range').onchange=renderDash;
$('#dtheme').onclick=()=>{const r=document.documentElement,dark=r.dataset.theme?r.dataset.theme==='dark':matchMedia('(prefers-color-scheme:dark)').matches;r.dataset.theme=dark?'light':'dark'};
$('#addP').onclick=$('#adAdd').onclick=()=>show(`<h3>Add product</h3><input id="np" placeholder="Product name"><input id="npr" type="number" min="0" step="0.01" placeholder="Price"><input id="nst" type="number" min="0" step="1" placeholder="Stock quantity"><select id="ncat" style="width:100%;padding:8px;border-radius:16px;margin:8px 0">${CATEGORIES.map(c=>`<option>${c}</option>`).join("")}</select><input id="nds" placeholder="Short description"><div class="err" id="nerr" style="color:#b3261e;font:13px system-ui"></div><button class="ok" id="nsave">Save</button>`,()=>{
 $('#nsave').onclick=()=>{const n=$('#np').value.trim(),pr=parseFloat($('#npr').value),st=parseInt($('#nst').value,10);
  if(!n||!(pr>0)||!(st>=0))return $('#nerr').textContent='Enter a name, a price above 0, and a stock quantity.';
  products.push({id:Date.now(),name:n,category:$('#ncat').value,desc:$('#nds').value.trim(),price:pr,old:pr,stock:st,t:['pump','jar','spray','tube'][products.length%4]});store.set('bb_products_v3',products);hide();location.hash==='#admin'?renderAdmin():renderDash();success('Product added')}});

/* Empty-state buttons */
document.addEventListener('click',e=>{
 if(e.target.closest('[data-clear]')){$('#q').value=$('#cat').value=$('#sort').value='';renderProducts()}
 if(e.target.closest('[data-browse]')){$('#drawer').classList.remove('on');go('products')}});

/* Global clicks */
document.addEventListener('click',e=>{const t=e.target.closest('[data-add],[data-inc],[data-dec],[data-go],[data-view]');if(!t)return;
 if(t.dataset.add){addCart(t.dataset.add);t.textContent='Added ✓';setTimeout(()=>t.textContent='Add to cart',900)}
 else if(t.dataset.view)openDetails(t.dataset.view);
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