/* The page: builds every section from DATA, then drives the scenes from one eased scroll position. */
{
const{cars,V,PH,AR,TT,SRC}=window.DATA;
const $=i=>document.getElementById(i),$$=(s,r=document)=>[...r.querySelectorAll(s)];
const still=matchMedia('(prefers-reduced-motion:reduce)').matches,fine=matchMedia('(hover:hover)').matches,small=matchMedia('(max-width:760px),(max-height:620px)');
const cl=(x,a=0,b=1)=>Math.min(b,Math.max(a,x)),mix=(a,b,t)=>a+(b-a)*t,sm=(a,b,x)=>{x=cl((x-a)/(b-a));return x*x*(3-2*x)};
const img=(k,s)=>`img/${k}${s?'-s':''}.webp`,cut=(k,s)=>`c/${k}${s?'-s':''}.webp`,LS=window.LISTINGS,day=d=>new Date(d+'T12:00Z').toLocaleDateString('en-GB',{day:'numeric',month:'long',year:'numeric',timeZone:'UTC'});
// prices are kept in US dollars; other currencies are worked out at the rate dated in listings.js
const CU={USD:['$',1],CAD:['CA$',LS.rates.CAD],EUR:['€',LS.rates.EUR],GBP:['£',LS.rates.GBP]};let cur$='USD';try{const v=localStorage.getItem('pagani-cur');if(CU[v])cur$=v}catch(e){}
const mil=v=>CU[cur$][0]+(v*CU[cur$][1]/1e6).toFixed(2)+'M',usd=v=>cur$==='USD'?'$'+v.toLocaleString('en-US'):'≈ '+CU[cur$][0]+(Math.round(v*CU[cur$][1]/1000)*1000).toLocaleString('en-US');
const pick=c=>(c.y?c.y+' ':'')+c.n,price=c=>c.p?usd(c.p):c.s==='M'?'At auction':'On request',count=f=>cars.filter(c=>c.f===f).length;
const go=e=>e.scrollIntoView({behavior:still?'auto':'smooth'}),KC={Huayra:'#8a4a32',Utopia:'#3f7466',Zonda:'#3e5a94'},stage=(k,s,x='')=>`<span class="stg" style="--t:${TT[k]}"><img class="cr" src="${cut(k,s)}" alt="" ${x}></span>`;
const countries=[...new Set(cars.map(c=>c.c).filter(Boolean))].sort();
$$('.n').forEach(e=>e.textContent=cars.length);$$('.nc').forEach(e=>e.textContent=countries.length);$$('.chk').forEach(e=>e.textContent=day(LS.checked));
// what is new or repriced since this browser last opened the page
let known=null;try{known=JSON.parse(localStorage.getItem('pagani-known'));localStorage.setItem('pagani-known',JSON.stringify(Object.fromEntries(cars.map(c=>[c.u,c.p]))))}catch(e){}cars.forEach(c=>{c.new=!!known&&!(c.u in known);c.was=known&&known[c.u]&&c.p&&known[c.u]!==c.p?known[c.u]:0});const fresh=cars.filter(c=>c.new||c.was).length;

/* ---- menu ---- */
$('mega').innerHTML=['Zonda','Huayra','Utopia'].map(f=>`<div><h3>${f}</h3>${V.map((v,i)=>v.f===f?`<button data-v="${i}">${v.n}<small>${v.k}</small></button>`:'').join('')}</div>`).join('')+stage('hbc');
const nav=$('nav'),mg=$('mega'),mb=$('mb');let mt=0;const menu=on=>{clearTimeout(mt);mg.classList.toggle('on',on);mb.setAttribute('aria-expanded',on);nav.classList.toggle('m',on)};
mb.onclick=()=>menu(!mg.classList.contains('on'));if(fine){mb.onpointerenter=()=>menu(true);nav.onpointerleave=()=>mt=setTimeout(()=>menu(false),260);nav.onpointerenter=()=>clearTimeout(mt)}
const over=e=>{const b=e.target.closest('[data-v]');if(!b)return;const k=V[b.dataset.v].ph[0],s=mg.querySelector('.stg');s.style.setProperty('--t',TT[k]);s.firstElementChild.src=cut(k)};mg.addEventListener('pointerover',over);mg.addEventListener('focusin',over);
mg.onclick=e=>{const b=e.target.closest('[data-v]');if(b){menu(false);show({v:V[b.dataset.v].n})}};addEventListener('keydown',e=>{if(e.key==='Escape')menu(false)});$$('nav>a').forEach(a=>a.addEventListener('click',()=>menu(false)));

/* ---- price board ---- */
const pr=cars.filter(c=>c.p).sort((a,b)=>b.p-a.p);$('ph').textContent=`Only ${pr.length} of ${cars.length} sellers name a price`;
$('rows').innerHTML=pr.map(c=>`<button data-i="${c.i}"><img src="${cut(c.ph[0],1)}" alt=""><span>${pick(c)}</span><span class="c">${c.c}</span><i style="--w:${c.p/pr[0].p};--k:${KC[c.f]}">${mil(c.p)}</i></button>`).join('');const board=()=>{$$('#rows i').forEach((e,i)=>e.textContent=mil(pr[i].p));$('hint').textContent=cur$==='USD'?'US dollars, as shown or converted by the listing site.':`Converted from US dollars at the rate of ${day(LS.rates.date)}, so treat these as close, not exact.`};
const pf=$('pf'),pi=pf.firstElementChild;$('rows').addEventListener('pointerover',e=>{const b=e.target.closest('[data-i]');if(b){pi.src=cut(cars[b.dataset.i].ph[0]);pf.style.opacity=1}});$('rows').addEventListener('pointerleave',()=>pf.style.opacity=0);addEventListener('scroll',()=>{if(pf.style.opacity==='1')pf.style.opacity=0},{passive:true});
$('rows').onclick=e=>{const b=e.target.closest('[data-i]');if(b){pf.style.opacity=0;open(+b.dataset.i)}};

/* ---- three model scenes ---- */
$('models').innerHTML=[['Zonda','zcin','#233a30','The one that started it, built from 1999 to 2019. No turbos, just an AMG V12 and four exhausts bunched in the middle.'],['Huayra','h1','#5a1a1e','Arrived in 2011 with twin turbos and flaps that move as you drive, like a wing reading the air.'],['Utopia','u3','#2c5060','The current car, revealed in 2022. 864 hp, and you can have it with a proper manual gearbox.']].map(([f,k,c,t])=>`<article class="st stg" style="--t:${c};--ar:${AR[k]}"><span class="num" aria-hidden="true">${count(f)}</span><img class="cr" src="${cut(k)}" alt="Pagani ${f}"><div><h2>${count(f)} ${f}s are listed for sale.</h2><p>${t}</p><button class="btn" data-f="${f}">See every ${f}</button></div></article>`).join('');
$('models').onclick=e=>{const b=e.target.closest('[data-f]');if(b)show({f:b.dataset.f})};

/* ---- version slideshow ---- */
const sl=$('sl');sl.innerHTML=V.map((v,i)=>`<article class="stg" aria-label="${v.n}" style="--t:${TT[v.ph[0]]};--ar:${AR[v.ph[0]]};--n:${v.n.length+1}"><span class="bn">${v.n}</span><img class="cr" src="${cut(v.ph[0])}" alt="Pagani ${v.n}" draggable="false"><div class="t"><p>${v.t}</p><div class="sp">${v.sp?`<div><strong>${v.sp[0]} hp</strong>Power</div><div><strong>${v.sp[1]}</strong>Built</div>`:''}<div><strong>${v.k}</strong>Listed now</div><button class="btn" data-v="${i}">See ${v.k===1?'it':'them'}</button></div></div></article>`).join('');
$('th').innerHTML=V.map((v,i)=>`<button data-g="${i}">${stage(v.ph[0],1)}${v.n}</button>`).join('');
const arts=$$('article',sl),off=a=>a.offsetLeft+a.clientWidth/2-sl.scrollLeft-sl.clientWidth/2-sl.offsetLeft;let cur=-1;
const slide=i=>{i=(i+V.length)%V.length;const a=arts[i];sl.scrollTo({left:sl.scrollLeft+off(a),behavior:still?'auto':'smooth'})};
const mark=()=>{let b=0,d=1e9;arts.forEach((a,i)=>{const x=off(a);if(!still&&Math.abs(x)<sl.clientWidth*1.3)a.firstElementChild.style.setProperty('--s',x/sl.clientWidth*190+'px');if(Math.abs(x)<d)d=Math.abs(x),b=i});if(b===cur)return;cur=b;$('ct').textContent=`${b+1} of ${V.length}`;$$('button',$('th')).forEach((t,i)=>{t.setAttribute('aria-current',i===b);if(i===b)$('th').scrollTo({left:t.offsetLeft-$('th').clientWidth/2+66,behavior:still?'auto':'smooth'})})};
sl.onscroll=mark;$('pv').onclick=()=>slide(cur-1);$('nx').onclick=()=>slide(cur+1);sl.onkeydown=e=>{const d={ArrowLeft:-1,ArrowRight:1}[e.key];if(d&&e.target===sl){e.preventDefault();slide(cur+d)}};
$('th').onclick=e=>{const b=e.target.closest('button');if(b)slide(+b.dataset.g)};sl.onclick=e=>{const b=e.target.closest('[data-v]');if(b)show({v:V[b.dataset.v].n})};
let dg=null;sl.onpointerdown=e=>{if(e.pointerType==='mouse'&&!e.target.closest('button'))dg={x:e.clientX,l:sl.scrollLeft,c:cur,m:0}};
addEventListener('pointermove',e=>{if(!dg)return;dg.m=e.clientX-dg.x;if(Math.abs(dg.m)>4)sl.classList.add('dr');sl.scrollLeft=dg.l-dg.m*1.2});
addEventListener('pointerup',()=>{if(!dg)return;const{c,m}=dg;dg=null;if(Math.abs(m)<5)return sl.classList.remove('dr');slide(cl(cur!==c?cur:c-(Math.abs(m)>60?Math.sign(m):0),0,V.length-1));setTimeout(()=>sl.classList.remove('dr'),520)});

/* ---- ring ---- */
const RG=['Huayra Roadster','Zonda 760','Utopia','Huayra BC','Zonda F','Imola','Huayra Roadster BC','Zonda Tricolore','Huayra','Utopia Roadster','Huayra R','Zonda S'].map(n=>V.find(v=>v.n===n)),rp=$('rp');
rp.insertAdjacentHTML('beforeend',RG.map((v,i)=>`<button class="r" data-r="${i}" aria-label="Show ${v.n}"><span class="stg" style="--t:${TT[v.ph[0]]}"></span><img class="cr" src="${cut(v.ph[0],1)}" alt="" draggable="false"><em>${v.n}</em></button>`).join(''));
const rs=$$('.r');let word=0,hold=0,spin=0,vel=0,rd=null,rm=0;const setW=i=>{word=i;$('rw').textContent=RG[i].n};setW(0);
rs.forEach((e,i)=>{e.onpointerenter=()=>{hold=1;setW(i)};e.onpointerleave=()=>hold=0;e.onfocus=()=>setW(i);e.onclick=()=>{if(rm<8)show({v:RG[i].n})}});$('rb').onclick=()=>show({v:RG[word].n});
rp.onpointerdown=e=>{rd=e.clientX;rm=0};addEventListener('pointermove',e=>{if(rd===null)return;const d=e.clientX-rd;rd=e.clientX;rm+=Math.abs(d);if(rm>6)rp.classList.add('dr');vel=d*.0032*(e.clientY<innerHeight/2?1:-1);spin+=vel});for(const n of['pointerup','pointercancel'])addEventListener(n,()=>{if(rd!==null){rd=null;setTimeout(()=>rp.classList.remove('dr'),30)}});

/* ---- auction totals, credits ---- */
const sold=()=>$('sa').innerHTML=[[11.09e6,'2014 Zonda LM Roadster','RM Sotheby’s, December 2024'],[10.13e6,'2006 Zonda Riviera','RM Sotheby’s Abu Dhabi, December 2025'],[8.04e6,'2024 Huayra Roadster “Executor”','RM Sotheby’s Monterey, August 2026']].map(([p,n,w])=>`<div><strong>${mil(p)}</strong><a href="https://sportscardigest.com/market/pagani-market/" target="_blank" rel="noopener">${n}</a><p>${w}</p></div>`).join('');
const by=v=>`<a href="https://creativecommons.org/licenses/by-sa/${v}/" target="_blank" rel="noopener">CC BY-SA ${v}</a>`;
$('cr').innerHTML=Object.keys(PH).map(k=>`<li><a href="https://commons.wikimedia.org/wiki/File:${encodeURIComponent(PH[k][0].replace(/ /g,'_'))}.jpg" target="_blank" rel="noopener">${PH[k][0]}</a>, ${PH[k][1]}, ${/^(ht|nx)/.test(k)?'CC0':by({zr:'2.0',z760:'2.0',hr:'3.0',ztri:'3.0',zfr:'3.0'}[k]||'4.0')}</li>`).join('')+'<li>Engine sound: <a href="https://commons.wikimedia.org/wiki/File:Pagani_Huayra_-_engine_and_exhaust_sound_(YouTube_FbglaI_pVV8).opus" target="_blank" rel="noopener">Pagani Huayra BC Roadster</a>, TvdL Films (YouTube), <a href="https://creativecommons.org/licenses/by/3.0/" target="_blank" rel="noopener">CC BY 3.0</a>, cut and levelled</li><li>All photos from Wikimedia Commons, resized and cropped. In the studio views and the opening film the background was removed and small gaps retouched; those versions carry the same licence.</li>';

/* ---- listings ---- */
$('country').innerHTML='<option value="">All countries</option>'+countries.map(c=>`<option>${c}</option>`).join('')+(cars.some(c=>!c.c)?'<option value="?">Country not shown</option>':'');
const D={q:'',f:'All',v:'',c:'',s:'p-',priced:false,saved:false,fresh:false,all:false},S={...D,km:false};let fav=[];
try{fav=JSON.parse(localStorage.getItem('pagani-saved'))||[];S.km=localStorage.getItem('pagani-km')==='1'}catch(e){}
const store=()=>{try{localStorage.setItem('pagani-saved',JSON.stringify(fav));localStorage.setItem('pagani-km',S.km?'1':'0')}catch(e){}};
const dist=m=>m===null?'Mileage not shown':S.km?Math.round(m*1.609344).toLocaleString('en-US')+' km':m.toLocaleString('en-US')+' mi',star='<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M6 3.5h12v17l-6-4.6-6 4.6z"/></svg>';
const seen='IntersectionObserver'in window&&!still?new IntersectionObserver(es=>es.forEach(e=>{if(e.isIntersecting){e.target.classList.add('on');seen.unobserve(e.target)}}),{rootMargin:'0px 0px -7% 0px'}):null;
const draw=an=>{const pb=(a,on,t)=>`<button ${a} aria-pressed="${on}">${t}</button>`;
 $('q').value!==S.q&&($('q').value=S.q);$('country').value=S.c;$('sort').value=S.s;
 const w=S.q.toLowerCase().split(/\s+/).filter(Boolean),k=S.s[0],d=S.s[1]==='+'?1:-1,none=c=>k==='m'?c.m===null:!c[k];
 const r=cars.filter(c=>(S.f==='All'||c.f===S.f)&&(!S.v||c.v.n===S.v)&&(!S.c||(S.c==='?'?!c.c:c.c===S.c))&&(!S.priced||c.p)&&(!S.fresh||c.new||c.was)&&(!S.saved||fav.includes(c.u))&&w.every(x=>[c.y,c.n,c.f,c.c,c.d,c.t,SRC[c.s]].join(' ').toLowerCase().includes(x))).sort((a,b)=>none(a)-none(b)||(none(a)?b.y-a.y:(a[k]-b[k])*d)||b.y-a.y);
 $('ch').innerHTML=['All','Zonda','Huayra','Utopia'].map(f=>pb(`data-f="${f}"`,S.f===f&&!S.v,f)).join('')+(S.v?pb('data-t="v"',true,S.v+' ×'):'')+pb('data-t="priced"',S.priced,'Price shown')+pb('data-t="saved"',S.saved,`Saved ${fav.length||''}`)+(fresh?pb('data-t="fresh"',S.fresh,`New since your last visit ${fresh}`):'')+pb('data-t="km"',S.km,'Show km')+`<span aria-live="polite">${r.length} ${r.length===1?'car':'cars'}</span>`;
 const g=$('gr');g.innerHTML=(S.all?r:r.slice(0,12)).map(c=>`<li><button class="o1" data-i="${c.i}"><figure class="stg" style="--t:${TT[c.ph[0]]}" data-cur="Open"><img class="cr" src="${cut(c.ph[0],1)}" alt="${c.x?'This Pagani Zonda Nero':'Example of a Pagani '+c.v.n}" loading="lazy">${c.x?'<span class="nw">This exact car</span>':c.new?'<span class="nw">New</span>':c.was?`<span class="nw">${c.p<c.was?'Price cut':'Price up'}</span>`:''}</figure><h3><span>${pick(c)}</span><b>${c.p?mil(c.p):price(c)}</b></h3><p>${c.c||'Country not shown'}, ${dist(c.m).replace('Mileage','mileage')}${c.a?', added '+day(c.a).replace(/ \d+$/,''):''}</p></button><button class="sv" data-u="${c.i}" aria-pressed="${fav.includes(c.u)}" aria-label="Save ${pick(c)}">${star}</button></li>`).join('')||`<li class="em on">${S.saved&&!fav.length?'Nothing saved yet. Tap the bookmark on a car to keep it here.':'No car matches those filters.'}</li>`;
 g.classList.toggle('an',!!an&&!!seen);if(an&&seen)[...g.children].forEach((e,i)=>{e.style.setProperty('--d',i%4*.08+'s');seen.observe(e)});
 $('mo').style.display=S.all||r.length<=12?'none':'';$('mo').textContent=`Show all ${r.length} cars`};
const show=o=>{Object.assign(S,D,o);draw(1);go($('cars'))};
$('q').oninput=e=>{S.q=e.target.value;draw()};$('country').onchange=e=>{S.c=e.target.value;draw(1)};$('sort').onchange=e=>{S.s=e.target.value;draw(1)};
$('ch').onclick=e=>{const b=e.target.closest('button');if(!b)return;const{f,t}=b.dataset;if(f){S.f=f;S.v=''}else if(t==='v')S.v='';else S[t]=!S[t];store();draw(t!=='km');$('ch').querySelector(f?`[data-f=${f}]`:`[data-t=${t}]`)?.focus({preventScroll:true})};
$('mo').onclick=()=>{S.all=true;draw()};$('sb').onclick=()=>show({saved:true});$$('footer [data-f]').forEach(b=>b.onclick=()=>show({f:b.dataset.f}));
$('gr').onclick=e=>{const s=e.target.closest('[data-u]'),o=e.target.closest('[data-i]');if(s){const u=cars[s.dataset.u].u,on=!fav.includes(u);fav=on?[...fav,u]:fav.filter(x=>x!==u);store();if(S.saved)draw();else{s.setAttribute('aria-pressed',on);$('ch').querySelector('[data-t=saved]').textContent=`Saved ${fav.length||''}`}}else if(o)open(+o.dataset.i)};

/* ---- one car ---- */
const dlg=$('dlg'),view=(c,j)=>{$('ds').hidden=j>0;$('di').hidden=!j;if(j){$('di').src=img(c.ph[j-1]);$('di').alt=`Photo of a Pagani ${c.v.n}`}else{$('ds').style.setProperty('--t',TT[c.ph[0]]);$('dc').src=cut(c.ph[0]);$('dc').alt=`Example of a Pagani ${c.v.n}`}$$('button',$('dp')).forEach((b,i)=>b.setAttribute('aria-current',i===j))};
// every price we have recorded for this car
const hist=c=>{const h=c.h;if(!h.length)return'';if(h.length===1)return`<div class="hs"><h3>Price history</h3><p>${usd(h[0][1])} on ${day(h[0][0])}, our first record. Changes will show here.</p></div>`;
 const v=h.map(a=>a[1]),lo=Math.min(...v),hi=Math.max(...v),X=i=>8+i/(h.length-1)*284,Y=p=>hi===lo?30:52-(p-lo)/(hi-lo)*44;let d=`M${X(0)} ${Y(v[0])}`;for(let i=1;i<h.length;i++)d+=`H${X(i)}V${Y(v[i])}`;return`<div class="hs"><h3>Price history</h3><svg viewBox="0 0 300 60" aria-hidden="true"><path d="${d}"/><circle cx="${X(h.length-1)}" cy="${Y(v.at(-1))}" r="4"/></svg><ul>${h.slice().reverse().map(a=>`<li><span>${day(a[0])}</span><b>${usd(a[1])}</b></li>`).join('')}</ul></div>`};
let shown=-1;const open=i=>{const c=cars[shown=i];$('dp').innerHTML=`<button data-j="0" aria-label="Studio view">${stage(c.ph[0],1)}</button>`+c.ph.map((k,j)=>`<button data-j="${j+1}" aria-label="Photo ${j+1}"><img src="${img(k,1)}" alt=""></button>`).join('');$('dp').onclick=e=>{const b=e.target.closest('button');if(b)view(c,+b.dataset.j)};view(c,0);
 const f=[['Mileage',dist(c.m)],['Country',c.c||'Not shown'],['Seller',c.d||'See listing'],['Found on',SRC[c.s]+', checked '+day(LS.checked).replace(/ \d+$/,'')],['First seen',c.a?day(c.a):''],['Notes',c.t]].filter(x=>x[1]);
 $('dd').innerHTML=`<h2 id="dt">${pick(c)}</h2><p class="pr">${price(c)==='On request'?'Price on request':price(c)}</p><dl>${f.map(([a,b])=>`<dt>${a}</dt><dd>${b}</dd>`).join('')}</dl>${hist(c)}<p>${c.v.t}</p><a class="btn" href="${c.u}" target="_blank" rel="noopener">See this car’s real photos</a><small>${c.x?'Every picture here is this exact car, a one-off. The seller has more.':`The picture here is another ${c.v.n}, so you know the shape. Colour and details will differ.`}</small>`;dlg.open||dlg.showModal();dlg.scrollTop=0};
$('dx').onclick=()=>dlg.close();dlg.onclick=e=>{if(e.target===dlg)dlg.close()};
const map=window.CarMap?.({cars,still,name:pick,money:c=>c.p?mil(c.p):c.s==='M'?'Auction':'On request',onPick:i=>open(i),onAll:c=>show({c})});
const setCur=v=>{cur$=v;try{localStorage.setItem('pagani-cur',v)}catch(e){}$$('.cy').forEach(e=>e.value=v);board();sold();map?.refresh()};$$('.cy').forEach(e=>{e.innerHTML=Object.keys(CU).map(k=>`<option value="${k}">${k==='USD'?'US dollars':k==='CAD'?'Canadian dollars':k==='EUR'?'Euros':'Pounds'}</option>`).join('');e.onchange=()=>{setCur(e.value);draw()}});setCur(cur$);
draw(1);const start=d=>{for(const k in S)if(d&&k in d)S[k]=d[k];draw()},hot=window.claude?.hot;hot?.snapshot?.(()=>({...S}));hot?.ready?hot.ready(start):hot?.data&&start(hot.data);

/* ---- words and focus ---- */
const words=(e,mask)=>{const t=e.textContent;e.setAttribute('aria-label',t);if(!mask)e.setAttribute('role','text');e.innerHTML=t.split(' ').map((w,i)=>mask?`<span class="wd" aria-hidden="true" style="--d:${i*.065}s"><span>${w}</span></span>`:`<span aria-hidden="true">${w}</span>`).join(' ')};
const say=$('say').firstElementChild;words(say);const sayW=[...say.children];
if(seen){$$('#prices h2,.st h2,#versions h2,#cars h2,#sold h2,#method h2,#end h2,#fh').forEach(e=>{words(e,1);e.classList.add('rise');seen.observe(e)});$$('.fo').forEach(e=>seen.observe(e));$$('.st p').forEach(e=>words(e))}else $$('.fo').forEach(e=>e.classList.add('on'));
const fl=seen?$$('#fh .wd>span').flatMap(w=>{w.innerHTML=[...w.textContent].map(c=>`<b>${c}</b>`).join('');return[...w.children]}):[];
$('fh').addEventListener('pointermove',e=>fl.forEach(b=>{const r=b.getBoundingClientRect(),k=cl(1-Math.hypot(e.clientX-r.left-r.width/2,e.clientY-r.top-r.height/2)/210);b.style.transform=k?`translateY(${-k*.16}em)`:'';b.style.color=k>.05?`color-mix(in srgb,#e0b070 ${Math.round(k*100)}%,#fff)`:''}));$('fh').addEventListener('pointerleave',()=>fl.forEach(b=>b.style.transform=b.style.color=''));
if(seen){const co=new IntersectionObserver(es=>es.forEach(e=>{if(!e.isIntersecting)return;co.unobserve(e.target);const el=e.target,v=parseFloat(el.textContent.slice(1)),t0=performance.now(),f=n=>{const p=cl((n-t0)/1900),k=1-(1-p)**4;el.textContent=`$${(v*k).toFixed(2)}M`;if(p<1)requestAnimationFrame(f)};requestAnimationFrame(f)}),{threshold:.6});$$('#sa strong').forEach(e=>co.observe(e))}

/* ---- pointer: stage light, cursor label ---- */
let gx=innerWidth/2,gy=innerHeight/2,tx=0,ty=0,cx=gx,cy=gy,lab='',last=null;const cu=document.createElement('div');cu.id='cur';cu.setAttribute('aria-hidden','true');document.body.append(cu);
addEventListener('pointermove',e=>{gx=e.clientX;gy=e.clientY;const s=e.target.closest?.('.stg');if(last&&last!==s){last.style.setProperty('--px',0);last.style.setProperty('--py',0)}last=s;if(s){const r=s.getBoundingClientRect(),X=(gx-r.left)/r.width,Y=(gy-r.top)/r.height;s.style.setProperty('--lx',X*100+'%');s.style.setProperty('--ly',Y*100+'%');s.style.setProperty('--px',X-.5);s.style.setProperty('--py',Y-.5)}
 const c=e.target.closest?.('button:not(.o1),a,input,nav')?null:e.target.closest?.('[data-cur]');lab=c&&fine&&!(c.id==='tp'&&OP>.04)?c.dataset.cur:'';if(lab)cu.textContent=lab;cu.classList.toggle('on',!!lab)},{passive:true});

/* ---- opening: the film lifts off and splits into layers ---- */
let OP=0;const net=$('net'),nx=net.getContext('2d'),lines=window.FILM_ART?.lines||[],ORD=[...['Zonda','Huayra','Utopia'].flatMap(f=>cars.filter(c=>c.f===f))].sort((a,b)=>(a.i*37%97)-(b.i*37%97)),hubY={Zonda:-.27,Huayra:0,Utopia:.27},GC={Zonda:'120,165,255',Huayra:'255,150,105',Utopia:'120,235,200'};let NW=1,NH=1,hit=-1,dots=[];
const fitN=()=>{const d=Math.min(devicePixelRatio||1,1.5);NW=$('tp').clientWidth;NH=$('tp').clientHeight;net.width=NW*d;net.height=NH*d;nx.setTransform(d,0,0,d,0,0)};new ResizeObserver(fitN).observe($('tp'));fitN();
const FIRE=[1,12,5,8,3,10,6,7,2,11,4,9];
const layers=(P,t)=>{const E=sm(.055,.15,P)*(1-sm(.655,.735,P)),A=sm(.12,.17,P)*(1-sm(.31,.345,P)),B=sm(.34,.385,P)*(1-sm(.485,.52,P)),C=sm(.51,.555,P)*(1-sm(.64,.675,P)),turn=mix(-36,36,sm(.24,.56,P)),ry=(turn+(still?0:tx*9))*E,rx=(-7-(still?0:ty*7))*E,s=mix(1,small.matches?(NW<760?.56:.49):.49,E),up=-NH*(NW<760?.2:.185)*E;
 const hp=$('hp');hp.style.transform=E>.001?`translateY(${up}px) rotateX(${rx}deg) rotateY(${ry}deg) scale(${s})`:'none';hp.style.borderRadius=E*30+'px';hp.style.opacity=1-.45*Math.max(B,C);
 nx.clearRect(0,0,NW,NH);dots=[];if(E<.01){if(hit>=0){hit=-1;$('dl').style.opacity=0}return}
 const c1=Math.cos(ry*Math.PI/180),s1=Math.sin(ry*Math.PI/180),c2=Math.cos(rx*Math.PI/180),s2=Math.sin(rx*Math.PI/180),Z=Math.min(NW,NH*1.6)*.36*E;
 const pj=(x,y,z)=>{x*=s;y*=s;z*=s;const X=x*c1+z*s1,z1=-x*s1+z*c1,Y=y*c2-z1*s2,z2=y*s2+z1*c2,k=1600/(1600-z2);return[NW/2+X*k,NH/2+(Y+up)*k,k]};
 const frame=(z,a,w=1)=>{const hw=NW/2,hh=NH/2,r=30/s*.9;nx.beginPath();[[hw-r,-hh+r,-90],[hw-r,hh-r,0],[-hw+r,hh-r,90],[-hw+r,-hh+r,180]].forEach(([x,y,d],n)=>{for(let i=0;i<=5;i++){const g=(d+i*18)*Math.PI/180,p=pj(x+Math.cos(g)*r,y+Math.sin(g)*r,z);n||i?nx.lineTo(p[0],p[1]):nx.moveTo(p[0],p[1])}});nx.closePath();nx.strokeStyle=`rgba(255,255,255,${a})`;nx.lineWidth=w;nx.stroke()};
 const near=ry<0?1:-1;for(const[z,a]of[[Z*near*-1,.22],[Z*near*.55,.22],[Z*near*.78,.3],[Z*near,.85]])frame(z,a*E,1.2);
 nx.lineCap='round';
 if(A>.01){const zf=Z*near,zb=-Z*near;let best=22;const hv=hit;hit=-1;
  ORD.forEach((c,i)=>{const x=((i*.61803+.13)%1-.5)*NW*.86,y=((i+.5)/97-.5)*NH*.8,o=cl(A*2-i/97),hy=hubY[c.f]*NH*(1+0),hx=NW*.06,col=GC[c.f],p0=pj(x,y,zf);if(o<=0)return;
   nx.beginPath();for(let j=0;j<=12;j++){const u=j/12*o,e=u*u*(3-2*u),p=pj(mix(x,hx,Math.pow(e,2.2)),mix(y,hy,e),mix(zf,zb,u));j?nx.lineTo(p[0],p[1]):nx.moveTo(p[0],p[1])}nx.strokeStyle=`rgba(${col},${(i===hv?.95:.20)*A})`;nx.lineWidth=i===hv?1.8:.8;nx.stroke();
   const u=((t*.00022+i*.137)%1)*o,e=u*u*(3-2*u),q=pj(mix(x,hx,Math.pow(e,2.2)),mix(y,hy,e),mix(zf,zb,u));nx.fillStyle=`rgba(${col},${.9*A})`;nx.beginPath();nx.arc(q[0],q[1],1.5,0,7);nx.fill();
   const R=(i===hv?7:3.1)*p0[2];nx.fillStyle=`rgba(${col},${.22*A})`;nx.beginPath();nx.arc(p0[0],p0[1],R*2.4,0,7);nx.fill();nx.fillStyle=`rgba(255,255,255,${A})`;nx.beginPath();nx.arc(p0[0],p0[1],R*.8,0,7);nx.fill();
   if(A>.6&&!dlg.open){const d=Math.hypot(gx-p0[0],gy-p0[1]);if(d<best){best=d;hit=i}}});
  nx.textAlign='left';nx.textBaseline='middle';for(const f in hubY){const p=pj(NW*.06,hubY[f]*NH,zb);nx.fillStyle=`rgba(${GC[f]},${A})`;nx.beginPath();nx.arc(p[0],p[1],5,0,7);nx.fill();nx.font='500 18px "Host Grotesk",Inter,sans-serif';nx.fillStyle=`rgba(255,255,255,${A})`;nx.fillText(`${count(f)} ${f}`,p[0]+13,p[1])}
  const dl=$('dl');if(hit>=0){const c=ORD[hit];if(hit!==hv)dl.innerHTML=`${pick(c)}<small>${c.p?mil(c.p):'Price on request'}${c.c?', '+c.c:''}. Click to open</small>`;dl.style.opacity=1;dl.style.transform=`translate(${Math.min(gx+18,NW-dl.offsetWidth-12)}px,${gy-22}px)`}else dl.style.opacity=0}
 else if(hit>=0){hit=-1;$('dl').style.opacity=0}
 $('tp').style.cursor=hit>=0?'pointer':'';
 if(B>.01&&window.Film){const b=Film.box(),off=NW/2,oy=NH/2;for(const[z,a]of[[Z*near,.95],[Z*near*.78,.3],[Z*near*.55,.14]]){nx.beginPath();const n=lines.length*cl(B*1.25);for(let i=0;i<n;i++){const l=lines[i];for(let j=0;j<l.length;j+=2){const p=pj(b.x+l[j]*b.w-off,b.y+l[j+1]*b.h-oy,z);j?nx.lineTo(p[0],p[1]):nx.moveTo(p[0],p[1])}nx.closePath()}nx.strokeStyle=`rgba(255,236,214,${a*B})`;nx.lineWidth=.9;nx.stroke()}}
 if(C>.01){const step=t*.006%12,zz=Z*near;for(let i=0;i<12;i++){const col=i%6,row=i<6?-1:1,x=(col-2.5)*NW*.135,y=row*NH*.2,k=FIRE.indexOf(i+1),d=((step-k)%12+12)%12,g=still?.4:Math.exp(-d*.75),r=NH*.085;
   nx.beginPath();for(let j=0;j<=26;j++){const a=j/26*Math.PI*2,p=pj(x+Math.cos(a)*r,y+Math.sin(a)*r,zz);j?nx.lineTo(p[0],p[1]):nx.moveTo(p[0],p[1])}nx.strokeStyle=`rgba(255,255,255,${(.35+.65*g)*C})`;nx.lineWidth=1.2+g*1.6;nx.stroke();nx.fillStyle=`rgba(255,150,70,${g*.75*C})`;nx.fill();
   nx.beginPath();for(let j=0;j<=12;j++){const u=j/12,e=u*u*(3-2*u),p=pj(mix(x,0,e),mix(y,0,Math.pow(e,.8)),mix(zz,-zz,u));j?nx.lineTo(p[0],p[1]):nx.moveTo(p[0],p[1])}nx.strokeStyle=`rgba(255,${190-60*g|0},${150-80*g|0},${(.18+.8*g)*C})`;nx.lineWidth=1+g*1.4;nx.stroke()}
  nx.beginPath();for(let j=0;j<=40;j++){const a=j/40*Math.PI*2,p=pj(Math.cos(a)*NH*.12,Math.sin(a)*NH*.12,-zz);j?nx.lineTo(p[0],p[1]):nx.moveTo(p[0],p[1])}nx.strokeStyle=`rgba(255,255,255,${.7*C})`;nx.lineWidth=1.4;nx.stroke();const a=t*.0031,p=pj(0,0,-zz),q=pj(Math.cos(a)*NH*.12,Math.sin(a)*NH*.12,-zz);nx.beginPath();nx.moveTo(p[0],p[1]);nx.lineTo(q[0],q[1]);nx.stroke()}};
$('tp').addEventListener('click',e=>{if(e.target.closest('a,button'))return;if(hit>=0)open(ORD[hit].i);else window.Film?.gust()});
$('again').onclick=()=>{scrollTo(0,0);window.Film?.story()};if(!window.Film)document.documentElement.classList.add('done');
{const b=$('snd'),m=$('mu');let on=false;const show=v=>{on=v;b.setAttribute('aria-pressed',v);b.textContent=v?'Turn it off':'Hear the Huayra'},mt=v=>{m.setAttribute('aria-pressed',v);m.setAttribute('aria-label',v?'Turn sound on':'Mute sound');m.title=v?'Turn sound on':'Mute sound'};
 b.onclick=()=>{const v=!on;show(v);if(v&&window.Film?.muted()){Film.mute(false);mt(false)}window.Film?.sound(v,()=>show(false))};mt(!!window.Film?.muted());m.onclick=()=>{const v=!Film.muted();Film.mute(v);mt(v)}}

/* ---- scroll engine ---- */
const top=$('top'),tt=$('ttl'),ct=$('ctl'),sy=$('say'),caps=$$('.cap'),CP=[[.13,.165,.30,.33],[.35,.385,.475,.505],[.525,.56,.63,.66]],pz=$('prices'),bd=$('bd'),gh=$$('.gh'),ro=$('rows'),md=$('models'),st=$$('.st'),stw=st.map(e=>$$('p span',e)),rg=$('ring'),secs=$$('section');
let y=scrollY,ny=scrollY,lt=0,sw=0,first=1;
const tick=t=>{const dt=Math.min(50,t-lt||16);lt=t;y+=(scrollY-y)*(still?1:1-Math.exp(-dt/95));if(Math.abs(scrollY-y)<.3||Math.abs(scrollY-y)>innerHeight*3)y=scrollY;const vh=innerHeight,near=e=>y+vh>e.offsetTop&&y<e.offsetTop+e.offsetHeight;
 tx+=(gx/innerWidth-.5-tx)*.07;ty+=(gy/innerHeight-.5-ty)*.07;cx+=(gx-cx)*.2;cy+=(gy-cy)*.2;if(lab==='Click to rev'&&scrollY>innerHeight*.25){lab='';cu.classList.remove('on')}if(lab)cu.style.transform=`translate(${cx}px,${cy}px)`;if(pf.style.opacity>0)pf.style.transform=`translate(${cx}px,${cy}px) rotate(${cl((gx-cx)*.03,-9,9)}deg)`;
 const s=secs.findLast(e=>e.offsetTop<=scrollY+40)||top;nav.classList.toggle('g',s.dataset.nav==='g');nav.classList.toggle('s',scrollY>vh*.3&&s!==top);if(Math.abs(scrollY-ny)>6){nav.classList.toggle('up',scrollY>ny&&scrollY>vh*.5);if(scrollY>ny&&scrollY>vh*.5)menu(false);ny=scrollY}
 if(near(top)||first){/* the wind taking the car apart gets a third of the whole scroll, so it can be watched */const q=cl((y-top.offsetTop)/(top.offsetHeight-vh)),bl=cl((q-.548)/.325),P=OP=q<.548?q/.548*.735:q<.873?.735+bl*.095:.83+(q-.873)/.127*.17,o=1-sm(.012,.05,P);tt.style.opacity=o;tt.style.visibility=o?'visible':'hidden';tt.style.transform=`translateY(${-P*vh*1.6}px)`;if(P>.004){ct.style.animation='none';ct.style.opacity=1-sm(.01,.04,P)}else if(ct.style.opacity)ct.style.opacity=1;ct.style.visibility=P>.04?'hidden':'visible';
  window.Film?.scroll(P,bl<.12?bl/.12*.3:bl<.87?.3+(bl-.12)/.75*.5:.8+(bl-.87)/.13*.2,sm(.03,.10,P));layers(P,t);
  caps.forEach((c,i)=>{const[a,b,d,e]=CP[i],v=sm(a,b,P)*(1-sm(d,e,P));c.style.visibility=v>.01?'visible':'hidden';c.style.opacity=v;c.style.filter=v<.99&&!still?`blur(${(1-v)*16}px)`:'none';c.style.transform=`translateY(${(sm(a,b,P)<1?1-sm(a,b,P):-sm(d,e,P))*40}px)`});
  const w=cl((P-.822)/.105);sy.style.visibility=w>0?'visible':'hidden';sayW.forEach((x,j)=>x.style.setProperty('--o',cl(w*(sayW.length+4)-j,0,4)/4));sy.style.opacity=1-sm(.965,1,P)}
 if(near(pz)&&!small.matches&&!still){const p=sm(0,1,(y-pz.offsetTop+vh*.45)/(vh*1.5)),k=1-p;bd.style.transform=`rotateY(${-34*k+tx*6*p}deg) rotateX(${13*k-ty*5*p}deg) scale(${mix(.78,1,p)})`;gh[0].style.transform=`translate3d(${-90*k}px,${-24*k}px,${120*k}px)`;gh[1].style.transform=`translate3d(${90*k}px,${20*k}px,${-160*k}px)`;gh.forEach(g=>g.style.opacity=cl(k*3));ro.style.setProperty('--g',cl((p-.25)/.7));ro.style.filter=p<.99?`brightness(${mix(.5,1,p)})`:'none'}
 if(near(md)&&!still)st.forEach((e,i)=>{const n=st[i+1],q=n?cl((vh-n.getBoundingClientRect().top)/(vh-20)):0;e.style.transform=`scale(${1-.09*q})`;e.style.opacity=1-.92*q*q;const p=cl((vh*.7-e.getBoundingClientRect().top)/(vh*.6)),w=stw[i];w.forEach((x,j)=>x.style.setProperty('--o',mix(.12,1,cl(p*(w.length+5)-j,0,5)/5)))});
 if(near(rg)||first){const p=cl((y-rg.offsetTop)/(rg.offsetHeight-vh)),W=innerWidth,rx=Math.min(W*.4,900),r2=vh*.36,a0=p*3.4+spin+(still?0:t*.00006);if(rd===null){spin+=vel;vel*=Math.exp(-dt/520)}rs.forEach((e,i)=>{const a=a0+i/rs.length*Math.PI*2,g=.5-.5*Math.cos(a+.6);e.style.transform=`translate(${Math.cos(a)*rx}px,${Math.sin(a)*r2}px) scale(${mix(.42,1.06,g)})`;e.style.zIndex=Math.round(g*2)});if(!hold&&t-sw>1700&&!still){sw=t;setW((word+1)%RG.length)}}
 if(first){mark();first=0}requestAnimationFrame(tick)};
requestAnimationFrame(tick);
}
