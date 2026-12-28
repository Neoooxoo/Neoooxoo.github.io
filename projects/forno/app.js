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
let paused=media.matches,active=0,cycle,photo=0;
const modal=$('#modal'),inside=$('.inside'),hero=$('.hero'),pie=$('#pie'),wheel=$('.wheel');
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
 open('navigation','<h2 id="modalName">Forno!</h2><nav>'+ $('header nav').innerHTML+'</nav>');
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
 $('#choose').setAttribute('aria-label','Zobacz skład pizzy '+name);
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
  btn.innerHTML='<img src="'+img(asset)+'" alt=""><h3>'+name+'</h3><p>'+copy+'</p><div class="row">od '+cost(price)+'<span class="round">'+icon('arrow')+'</span></div>';
  btn.onclick=()=>showPizza(i);btn.setAttribute('aria-haspopup','dialog');grid.append(btn);
  animate(btn,[{opacity:0,translate:'0 40px'},{opacity:1,translate:'0 0'}],530,grid.children.length*42);
 });
}
all('.filters button').forEach((el,i)=>el.onclick=()=>filter(i));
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
$('#custom').onclick=()=>showPizza(...combine);
function showPizza(i,j=null){
 const {name,price,copy,picture}=product(i,j);
 const line=(label,fee)=>'<div><dt>'+label+'</dt><dd>'+cost(fee)+'</dd></div>';
 open('recipe',picture+'<h2 class="'+(j===null?'':'pair-title')+'" id="modalName">'+name+'</h2><p>'+copy+'</p>'+
 '<dl class="diameters">'+line('30 cm',price)+line('36 cm',price+9)+'</dl>'+
 '<details><summary>Dodatki do brzegów</summary><dl>'+dips.map(d=>line(...d)).join('')+'</dl></details>');
}
['#choose','#name','.tag'].forEach(sel=>{
 const button=$(sel);button.setAttribute('aria-haspopup','dialog');button.onclick=()=>showPizza(active);
});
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
filter(0);setMotion(paused);

