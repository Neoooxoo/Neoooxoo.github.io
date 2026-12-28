const $=s=>document.querySelector(s),all=s=>Array.from(document.querySelectorAll(s));
const img=n=>'assets/'+n+'.webp';
const icon=n=>'<svg aria-hidden="true"><use href="#'+n+'"/></svg>';
const cost=n=>n+' zł';
const pizzas=[
 ['Diavola',39,'Sos pomidorowy, mozzarella, pikantne salami i świeża bazylia.','diavola',[2]],
 ['Margherita',32,'Pomidory San Marzano, mozzarella fior di latte, bazylia i oliwa.','margherita',[1]],
 ['Funghi',38,'Krem śmietankowy, pieczarki, mozzarella, czosnek i natka pietruszki.','funghi',[1,3]],
 ['Parma',46,'Sos pomidorowy, mozzarella, szynka parmeńska, rukola i parmezan.','parma',[]],
 ['Ortolana',37,'Sos pomidorowy, mozzarella, cukinia, papryka, oliwki i czerwona cebula.','orto',[1]],
 ['Quattro formaggi',42,'Mozzarella, gorgonzola, provolone, parmezan i czarny pieprz.','quattro',[1,3]],
 ['Pistacchio',47,'Mozzarella, mortadela, burrata i prażone pistacje.','pistacchio',[3]],
 ['Piccante',43,'Sos pomidorowy, mozzarella, salsiccia, czerwona cebula i chili.','piccante',[2]]
];
const gallery=[['house','Forno! na Kazimierzu'],['dough','Ręcznie rozciągane ciasto'],['oven','Przy piecu'],['slice','Pierwszy kawałek']];
const dips=[['Oliwa z chili',4],['Sos czosnkowy',5],['Pesto bazyliowe',6]];
const media=matchMedia('(prefers-reduced-motion: reduce)');
let paused=media.matches,active=0,cycle,feedback,cart=[],photo=0;
const modal=$('#modal'),inside=$('.inside'),hero=$('.hero'),pie=$('#pie'),wheel=$('.wheel');
try{
 const saved=JSON.parse(localStorage.getItem('forno-bag-v1'));
 if(Array.isArray(saved))cart=saved.filter(c=>c&&Number.isInteger(c.i)&&pizzas[c.i]&&
 (c.j===null||Number.isInteger(c.j)&&pizzas[c.j]&&c.j!==c.i)&&[30,36].includes(c.size)&&
 Number.isSafeInteger(c.qty)&&c.qty>0&&Array.isArray(c.extra)&&c.extra.every(i=>Number.isInteger(i)&&dips[i]))
 .map(({i,j,size,qty,extra})=>({id:[i,j,size,...extra].join('-'),i,j,size,qty,extra,unit:product(i,j).price+(size===36?9:0)+extra.reduce((sum,k)=>sum+dips[k][1],0)}));
}catch{}
function animate(node,frames,ms=550,delay=0){
 if(!paused)return node.animate(frames,{duration:ms,delay,easing:'cubic-bezier(.16,.76,.22,1)',fill:'backwards'});
}
function open(type,body){
 modal.className=type;inside.innerHTML=body;
 if(!modal.open)modal.showModal();
 modal.scrollTop=0;clearTimeout(cycle);
}
$('.close').onclick=()=>modal.close();
modal.addEventListener('click',e=>{
 if(e.target!==modal)return;
 const r=modal.getBoundingClientRect();
 if(e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom)modal.close();
});
modal.addEventListener('close',schedule);
$('#openNav').onclick=()=>{
 open('cart','<h2 id="modalName">Forno!</h2><nav>'+ $('header nav').innerHTML+'</nav>');
 all('.inside nav a').forEach(el=>el.onclick=()=>modal.close());
};
const outline=Array.from({length:360},(_,i)=>{
 const a=i*Math.PI/180,r=65+3.4*Math.cos(a*17);
 return (i?'L':'M')+(70+r*Math.cos(a))+','+(70+r*Math.sin(a));
}).join('')+'Z';
$('#badge').setAttribute('d',outline);
function schedule(){
 clearTimeout(cycle);
 if(paused||document.hidden||modal.open||scrollY>hero.offsetHeight*.45)return;
 cycle=setTimeout(()=>{
  if(wheel.querySelector(':focus-visible') || (matchMedia('(hover:hover)').matches && $('#choose').matches(':hover')))return;
  change(1);
 },7500);
}
function change(direction){
 active=(active+direction+pizzas.length)%pizzas.length;
 const [name,price,,image]=pizzas[active];
 $('#name').textContent=name;
 $('#name').classList.toggle('long',name.length>12);
 $('#choose').setAttribute('aria-label','Wybierz pizzę '+name);
 $('.tag strong').textContent=cost(price);
 pie.alt=name;pie.src=img(image);
 animate(pie,[{opacity:.3,transform:'rotate('+direction*75+'deg) scale(.64)'},{opacity:1,transform:'rotate(0) scale(1)'}],740);
 animate($('.tag'),[{transform:'scale(.25) rotate(-36deg)'},{transform:'scale(1.09)',offset:.72},{transform:'none'}],580);
 animate($('#name'),[{opacity:0,translate:direction*20+'px'},{opacity:1,translate:'none'}]);
 schedule();
}
$('.flavor .prev').onclick=()=>change(-1);
$('.flavor .next').onclick=()=>change(1);
$('#choose').addEventListener('pointerleave',schedule);
wheel.addEventListener('focusout',schedule);
document.addEventListener('visibilitychange',schedule);
function swipe(el,cb){
 let x,y;
 el.addEventListener('touchstart',e=>{x=e.touches[0].clientX;y=e.touches[0].clientY;clearTimeout(cycle)},{passive:true});
 el.addEventListener('touchend',e=>{
 const dx=e.changedTouches[0].clientX-x,dy=e.changedTouches[0].clientY-y;
 if(Math.abs(dx)>50&&Math.abs(dx)>Math.abs(dy)*1.3)cb(dx<0?1:-1);
 schedule();
 },{passive:true});
}
swipe(wheel,change);
swipe(modal,n=>{if(modal.classList.contains('viewer'))viewPhoto(photo+n)});
document.addEventListener('keydown',e=>{
 if(!['ArrowLeft','ArrowRight'].includes(e.key))return;
 const dir=e.key==='ArrowRight'?1:-1;
 if(modal.open){if(modal.classList.contains('viewer'))viewPhoto(photo+dir)}
 else if(scrollY<hero.offsetHeight*.55)change(dir);
});
function setMotion(value){
 paused=value;
 document.documentElement.classList.toggle('still',paused);
 document.documentElement.classList.toggle('enabled',!paused);
 const btn=$('#motion');
 btn.innerHTML=icon(paused?'play':'pause');
 btn.title=paused?'Włącz animacje':'Wstrzymaj animacje';btn.setAttribute('aria-label',btn.title);
 if(paused){document.getAnimations().forEach(a=>a.cancel());all('.burst').forEach(el=>el.remove())}
 schedule();paint();
}
$('#motion').onclick=()=>setMotion(!paused);
media.onchange=()=>setMotion(media.matches);
let px=0,py=0,dx=0,dy=0,raf;
const garnish=all('.flying img');
function paint(){
 raf=0;
 dx+=(px-dx)*.1;dy+=(py-dy)*.1;
 $('header').classList.toggle('small',scrollY>35);
 const p=paused?0:Math.min(1,scrollY/hero.offsetHeight);
 $('#choose').style.rotate=p*125+'deg';
 $('.show').style.translate=paused?'none':(dx*12)+'px '+(dy*10-p*16)+'px';
 garnish.forEach((g,i)=>g.style.transform=paused?'none':'translate('+(dx*(18+i*5)+p*(i%2?70:-70))+'px,'+(dy*(12+i*3)-p*(130+45*i))+'px) rotate('+((i%2?1:-1)*p*180)+'deg)');
 const oven=$('.oven').getBoundingClientRect();
 $('.oven img').style.translate=paused?'none':'0 '+(-12*Math.max(0,Math.min(1,(innerHeight-oven.top)/(innerHeight+oven.height))))+'%';
 if(Math.abs(dx-px)+Math.abs(dy-py)>.006)draw();
}
function draw(){if(!raf)raf=requestAnimationFrame(paint)}
window.addEventListener('scroll',()=>{draw();schedule()},{passive:true});
window.addEventListener('resize',draw);
hero.onpointermove=e=>{if(e.pointerType==='mouse'&&!paused){px=e.clientX/innerWidth*2-1;py=e.clientY/innerHeight*2-1;draw()}};
hero.onpointerleave=()=>{px=py=0;draw()};
$('.tom').onclick=()=>{
 if(paused||$('.burst'))return;
 const box=$('.tom').getBoundingClientRect();
 for(let i=0;i<20;i++){
 const leaf=new Image();leaf.src=img(i%4?'leaf':'tomato');leaf.alt='';leaf.className='burst';
 leaf.style.left=box.left+box.width*.5+'px';leaf.style.top=box.top+'px';document.body.append(leaf);
 const x=Math.random()*920-460, y=Math.random()*-230-70;
 leaf.animate([{transform:'scale(.15)'},{transform:'translate('+x*.6+'px,'+y+'px) rotate(140deg)',offset:.35},{transform:'translate('+x+'px,100vh) rotate(570deg)'}],{duration:1300+Math.random()*800,easing:'ease-in'}).onfinish=()=>leaf.remove();
 }
};
function filter(index){
 all('.filters button').forEach((el,i)=>el.setAttribute('aria-pressed',i===index));
 const grid=$('.pizzas');grid.replaceChildren();
 pizzas.forEach(([name,price,copy,asset,tags],i)=>{
  if(index&&!tags.includes(index))return;
  const btn=document.createElement('button');btn.className='pizza';
  btn.innerHTML='<img src="'+img(asset)+'" alt=""><h3>'+name+'</h3><p>'+copy+'</p><div class="row">od '+cost(price)+'<span class="round">'+icon('plus')+'</span></div>';
  btn.onclick=()=>configure(i);btn.setAttribute('aria-haspopup','dialog');grid.append(btn);
  animate(btn,[{opacity:0,translate:'0 40px'},{opacity:1,translate:'0 0'}],530,grid.children.length*42);
 });
}
all('.filters button').forEach((el,i)=>el.onclick=()=>filter(i));
function sync(){
 const num=cart.reduce((sum,c)=>sum+c.qty,0);
 $('#bagBtn span').textContent=num;
 $('#bagBtn').setAttribute('aria-label','Koszyk, liczba pizz: '+num);
 try{localStorage.setItem('forno-bag-v1',JSON.stringify(cart))}catch{}
}
const combine=[3,5],menus=all('.pair select'),parts=all('.duo-plate img');
function product(i,j=null){
 const [name,price,copy,asset]=pizzas[i];
 if(j===null)return {name,price,copy,picture:'<img alt="" src="'+img(asset)+'">'};
 const other=pizzas[j];
 return {name:name+' + '+other[0],price:Math.max(price,other[1])+2,copy:'<b>'+name+'</b> · '+copy+'<br><b>'+other[0]+'</b> · '+other[2],
 picture:'<span class="half"><img alt="" src="'+img(asset)+'"><img alt="" src="'+img(other[3])+'"></span>'};
}
function pair(){
 menus.forEach((select,k)=>{
  select.value=combine[k];
  [...select.options].forEach((opt,n)=>opt.disabled=combine[1-k]===n);
  const asset=img(pizzas[combine[k]][3]);
  if(parts[k].getAttribute('src')!==asset){
   parts[k].src=asset;
   animate(parts[k],[{opacity:0,translate:(k?38:-38)+'% 0'},{opacity:1,translate:(k?1.4:-1.4)+'% 0'}],570);
  }
 });
 $('#custom b').textContent='od '+cost(product(...combine).price);
}
menus.forEach((select,k)=>{
 pizzas.forEach(([name],i)=>select.add(new Option(name,i)));
 select.onchange=()=>{combine[k]=Number(select.value);pair()};
 all('.duo-plate .round')[k].onclick=()=>{
  do{combine[k]=(combine[k]+1)%pizzas.length}while(combine[k]===combine[1-k]);
  pair();
 };
});
pair();
$('#custom').onclick=()=>configure(...combine);
function configure(i,j=null){
 const {name,price,copy,picture}=product(i,j);
 open('config','<form>'+picture+'<h2 class="'+(j==null?'':'pair-title')+'" id="modalName">'+name+'</h2><p>'+copy+'</p><fieldset><legend>Średnica</legend>'+
 [30,36].map((d,j)=>'<label class="option"><input type="radio" name="size" value="'+d+'" '+(j?'':'checked')+'>'+d+' cm<span>'+cost(price+j*9)+'</span></label>').join('')+
 '</fieldset><fieldset><legend>Dodatki do brzegów</legend>'+dips.map(([label,fee],k)=>'<label class="option"><input type="checkbox" name="dip" value="'+k+'">'+label+'<span>+ '+cost(fee)+'</span></label>').join('')+
 '</fieldset><button class="pill" type="submit">Dodaj do koszyka <b></b></button></form>');
 const form=$('.inside form');
 function selection(){
 const data=new FormData(form),size=Number(data.get('size')),extra=data.getAll('dip').map(Number);
 const unit=price+(size===36?9:0)+extra.reduce((s,j)=>s+dips[j][1],0);
 return {id:[i,j,size,...extra].join('-'),i,j,size,extra,unit,qty:1};
 }
 form.onchange=()=>form.querySelector('button[type=submit] b').textContent=cost(selection().unit);
 form.onchange();
 form.onsubmit=e=>{
 e.preventDefault();
 const item=selection(),prev=cart.find(c=>c.id===item.id);
 if(prev)prev.qty++;else cart.push(item);
 sync();modal.close();
 animate($('#bagBtn'),[{scale:1},{scale:1.13,offset:.4},{scale:1}]);
 clearTimeout(feedback);$('#toast').textContent='W koszyku: '+name+' · '+cost(item.unit);$('#toast').classList.add('on');
 feedback=setTimeout(()=>$('#toast').classList.remove('on'),2500);
 };
}
['#choose','#name','.tag'].forEach(sel=>$(sel).onclick=()=>configure(active));
function bag(focus){
 const total=cart.reduce((s,item)=>s+item.qty*item.unit,0);
 const oldTop=modal.open?modal.scrollTop:0;
 const pickup=$('.cart select')?.value;
 const stampParts=Object.fromEntries(new Intl.DateTimeFormat('pl-PL',{timeZone:'Europe/Warsaw',hourCycle:'h23',weekday:'short',hour:'2-digit',minute:'2-digit',day:'2-digit',month:'2-digit',year:'numeric'}).formatToParts(new Date()).map(part=>[part.type,part.value]));
 const now=new Date(+stampParts.year,stampParts.month-1,+stampParts.day,+stampParts.hour,+stampParts.minute),hour=now.getHours(), slots=[];
 for(let day=0;day<3;day++){
 const stamp=new Date(now);stamp.setDate(now.getDate()+day);
 const end=[21,22,22,22,22,23,23][stamp.getDay()];
 for(let m=12*60+30;m<end*60;m+=30){
 if(!day && m<hour*60+now.getMinutes()+30)continue;
 slots.push(['Dzisiaj','Jutro','Pojutrze'][day]+', '+Math.floor(m/60)+':'+(m%60?'30':'00'));
 }
 }
 const lines=cart.map(({i,j,qty,size,unit,extra},k)=>{
 const {name,picture}=product(i,j);
 return '<div class="line">'+picture+'<div><strong>'+name+'</strong><small>'+[size+' cm',...extra.map(d=>dips[d][0])].join(' · ')+'</small><div class="step"><button data-k="'+k+'" aria-label="Odejmij: '+name+'">'+icon('minus')+'</button>'+qty+'<button data-k="'+k+'" data-add="1" aria-label="Dodaj: '+name+'">'+icon('plus')+'</button><b>'+cost(unit*qty)+'</b></div></div></div>';
 }).join('');
 open('cart','<h2 id="modalName">Twój koszyk</h2>'+(lines?lines+'<div class="row">Razem <b>'+cost(total)+'</b></div><p>Odbiór osobisty na Kazimierzu, ul. Pomidorowa 8.</p><label>Termin odbioru (czas w Krakowie)<select>'+slots.map(t=>'<option'+(t===pickup?' selected':'')+'>'+t+'</option>').join('')+'</select></label><button class="pill" id="confirm">Zamów w wersji demo '+icon('arrow')+'</button><p class="fine">Symulacja bez płatności. Zamówienie nie zostanie wysłane do restauracji.</p>':'<p>Koszyk jest pusty. Wybierz pizzę z karty i dodaj do niej ulubiony sos.</p><a class="pill" href="#menu">Zobacz menu '+icon('arrow')+'</a>'));
 if(!lines){$('.inside a').onclick=()=>modal.close();return}
 modal.scrollTop=oldTop;
 const buttons=all('.step button');
 buttons.forEach((b,k)=>b.onclick=()=>{
 const item=cart[Number(b.dataset.k)];
 item.qty+=b.dataset.add?1:-1;
 cart=cart.filter(v=>v.qty>0);sync();bag(k);
 });
 if(focus!=null)buttons[Math.min(focus,buttons.length-1)].focus({preventScroll:true});
 $('#confirm').onclick=()=>{
 const when=$('.cart select').value;
 cart=[];sync();
 open('cart','<h2 id="modalName">Grazie!</h2><p>To było zamówienie próbne. Nie pobraliśmy płatności ani nie wysłaliśmy zamówienia.</p><p><b>'+when+' · '+cost(total)+'</b></p><button class="pill">Wróć do strony '+icon('arrow')+'</button>');
 $('.inside button').onclick=()=>modal.close();$('.inside button').focus();
 };
}
$('#bagBtn').onclick=()=>bag();
function viewPhoto(i){
 photo=(i+gallery.length)%gallery.length;
 const [asset,label]=gallery[photo],focused=document.activeElement?.classList.contains('prev')?'.prev':'.next';
 open('viewer','<img src="'+img(asset)+'" alt="'+label+'"><div class="photo-controls"><button class="round prev" aria-label="Poprzednie zdjęcie">'+icon('arrow')+'</button><span id="modalName">'+label+'</span><button class="round next" aria-label="Następne zdjęcie">'+icon('arrow')+'</button></div>');
 $('.inside .prev').onclick=()=>viewPhoto(photo-1);$('.inside .next').onclick=()=>viewPhoto(photo+1);
 $('.inside '+focused).focus({preventScroll:true});animate($('.inside img'),[{opacity:.4,scale:.96},{opacity:1,scale:1}]);
}
gallery.forEach(([asset,label],i)=>{
 const btn=document.createElement('button');
 btn.innerHTML='<img src="'+img(asset)+'" alt="'+label+'"><span class="round">'+icon('plus')+'</span>';
 btn.onclick=()=>viewPhoto(i);$('.photos').append(btn);
});
const enter=new IntersectionObserver(events=>events.forEach(e=>{
 if(!e.isIntersecting)return;
 enter.unobserve(e.target);
 if(e.target.matches('.pizzas,.photos'))[...e.target.children].forEach((el,i)=>animate(el,[{opacity:0,translate:'0 65px',rotate:(i%2?5:-5)+'deg'},{opacity:1,translate:'none',rotate:'0deg'}],680,i*64));
 else animate(e.target,[{opacity:0,translate:'0 45px'},{opacity:1,translate:'none'}],650);
}),{threshold:.03});
all('.topline,.pizzas,.duo>div,.photos,.story>div,.footer-grid').forEach(el=>enter.observe(el));
const current=new IntersectionObserver(events=>events.forEach(e=>$('header nav a[href="#'+e.target.id+'"]')?.classList.toggle('active',e.isIntersecting)),{rootMargin:'-20% 0px -25%'});
all('.block').forEach(el=>current.observe(el));
filter(0);sync();setMotion(paused);

