const $=s=>document.querySelector(s), $$=s=>Array.from(document.querySelectorAll(s));
const root=document.documentElement;
const img=name=>'assets/'+name+'.webp';
const icon=name=>'<svg aria-hidden="true"><use href="#'+name+'"/></svg>';
const mod=(n,l)=>(n+l)%l;
const clamp=n=>Math.min(1,Math.max(0,n));
const motionQuery=matchMedia('(prefers-reduced-motion: reduce)');
let paused=motionQuery.matches, burger=0, review=0, selected=0, photo=0, currentAsset='';
const pln=new Intl.NumberFormat('pl-PL',{style:'currency',currency:'PLN',minimumFractionDigits:0,maximumFractionDigits:2});
const dishes=[
 [['Podwójny Bunzo',38,'double','Podwójna wołowina, cheddar i pikle','Dwa kotlety wołowe, roztopiony cheddar, ogórki z naszej marynaty, czerwona cebula, pomidor, sałata i sos Bunzo w opiekanej bułce z sezamem.'],
 ['Złoty Kurczak',32,'chicken','Chrupiący kurczak, surówka i majonez chili','Kurczak marynowany w maślance i smażony w chrupiącej panierce, surówka z czerwonej kapusty, ogórki konserwowe i majonez chili w bułce z sezamem.'],
 ['Zielony Olbrzym',30,'veggie','Kotlet z czarnej fasoli, awokado i sos aioli','Kotlet z czarnej fasoli z plastrami awokado, sałatą, czerwoną cebulą, pomidorem i sosem aioli w pełnoziarnistej bułce z sezamem.'],
 ['Dymny BBQ',40,'bbq','Wołowina, boczek i krążki cebulowe','Grillowana wołowina z cheddarem, chrupiącym boczkiem i krążkami cebulowymi. Całość podajemy z wędzonym sosem BBQ w bułce z sezamem.'],
 ['Ostry Meksyk',36,'chili','Wołowina, papryczki jalapeño i ser z chili','Wołowina, ser z chili, plastry jalapeño, czerwona cebula, pomidor i sałata w maślanej bułce z ostrym sosem paprykowym.'],
 ['Leśny Bunzo',37,'mushroom','Wołowina, pieczarki i karmelizowana cebula','Wołowina z podsmażonymi pieczarkami, karmelizowaną cebulą i roztopionym emmentalerem. Do tego rukola i majonez czosnkowy w maślanej bułce.'],
 ['Złoty Ananas',35,'tropical','Kurczak z grilla, ananas i salsa z mango','Grillowany filet z kurczaka z plastrem ananasa, salsą z mango, surówką z czerwonej kapusty i sałatą w bułce z sezamem.']],
 [['Frytki Bunzo',14,'dip','Sól morska, natka pietruszki i sos Bunzo','Cienkie, złociste frytki z solą morską i świeżą natką pietruszki. Podajemy je z naszym kremowym sosem Bunzo.'],
 ['Chrupiące pikle',16,'pickles','Ogórki w panierce i sos czosnkowy','Plasterki marynowanych ogórków w kukurydzianej panierce. Podajemy na gorąco z sosem aioli.'],
 ['Krążki cebulowe',17,'rings','Słodka cebula, panierka panko i majonez chili','Grube krążki cebuli w chrupiącej panierce panko z porcją majonezu chili.']],
 [['Truskawkowa chmurka',20,'shakes','Truskawki, wanilia i bita śmietana','Lody waniliowe zmiksowane ze świeżymi truskawkami, z bitą śmietaną i wisienką na wierzchu.'],
 ['Czekoladowy chrup',21,'cocoa','Czekolada, ziarna kakao i polewa','Lody czekoladowe, pełne mleko i gęsta polewa z gorzkiej czekolady. Na wierzchu chrupiące kawałki ziaren kakao.'],
 ['Banan z karmelem',19,'banana','Banan, słony karmel i orzeszki ziemne','Banan i lody waniliowe ze słonym karmelem, prażonymi orzeszkami ziemnymi i wisienką.']]
];
const gallery=[['shack','Nasza burgerownia'],['crispy','Złoty Kurczak'],['shakes','Truskawkowa chmurka'],['dip','Frytki Bunzo']];
const reviews=[
 ['Wpadłam na Podwójnego Bunzo, ale to sos do frytek skradł mi serce. Poprosiłam o dokładkę!','Lia M.'],
 ['Po deszczu złapaliśmy stolik pod palmami. Dwa szejki, koszyk frytek i popołudnie jak marzenie.','Rafa S.'],
 ['Zawsze zamawiam Zielonego Olbrzyma. Kotlet ma chrupiące brzegi, awokado jest w grubych plastrach, a bułka trzyma się do ostatniego kęsa.','Jo P.']
];
function animate(el,frames,duration=500,delay=0){
 if(!paused)return el.animate(frames,{duration,delay,easing:'cubic-bezier(.2,.8,.25,1)',fill:'backwards'});
}
function pop(el,direction=1){
 animate(el,[{opacity:0,transform:'translateX('+direction*50+'px) rotate('+direction*8+'deg) scale(.8)'},{opacity:1,transform:'none'}]);
}
function motion(value){
 paused=value;
 if(paused)mx=my=dx=dy=0;
 root.classList.toggle('paused',paused);
 root.classList.toggle('opted',!paused);
 if(paused){document.getAnimations().forEach(a=>a.cancel());$$('.rain').forEach(el=>el.remove());}
 $$('.motion').forEach(el=>el.textContent=paused?'Włącz animacje':'Wstrzymaj animacje');
 $('.seal').disabled=paused;
 $('.seal').title=paused?'Animacje wstrzymane':'Wywołaj deszcz frytek';
 layout();
 rotateLater();
}
motionQuery.addEventListener('change',()=>motion(motionQuery.matches));
$$('.motion').forEach(el=>el.onclick=()=>motion(!paused));
// Generate the scalloped ink stamp and penumbra of swaying leaves.
let sealPath='';
for(let i=0;i<360;i++){
 const a=i*Math.PI/180,r=69+2.55*Math.cos(a*18);
 sealPath+=(i?'L':'M')+(72+r*Math.cos(a))+','+(72+r*Math.sin(a));
}
$('#sealshape').setAttribute('d',sealPath+'Z');
const tree=Array.from({length:14},(_,i)=>{
 const x=12+i*25,y=12+i*10;
 return '<path d="M'+x+' '+y+'q'+(100-i*3)+' 50 '+(130-i*9)+' '+(270-i*12)+'Q'+(x+20)+' '+(y+70)+' '+x+' '+y+'M'+x+' '+y+'q95 -30 245 68Q'+(x+62)+' '+(y+42)+' '+x+' '+y+'"/>';
}).join('');
$$('.palm').forEach(el=>el.innerHTML='<svg viewBox="0 0 640 430" fill="currentColor">'+tree+'</svg>');
const floats=[
 // ingredient, position, width, angle, blur, mobile position and width
 ['fries',8,44,13,-21,.15,9,38,21],
 ['pickle',89,23,8,14,.2,88,16,14],
 ['tomato',96,72,14,92,2.4,101,57,23],
 ['lettuce',0,72,14,120,2.8,-1,62,20],
 ['onion',73,13,6,75,.3,25,13,11],
 ['fry',84,83,4.7,66,.6,87,79,10]
];
$('.flying').innerHTML=floats.map(([name,x,y,w,a,b,mx,my,mw],i)=>'<div class="float" style="--x:'+x+'%;--y:'+y+'%;--w:'+w+'vw;--a:'+a+'deg;--blur:'+b+'px;--mx:'+mx+'%;--my:'+my+'%;--mw:'+mw+'vw;--t:'+(3+i*.55)+'s;--delay:-'+i*1.5+'s"><div><img src="'+img(name)+'" alt=""></div></div>').join('');
const floatEls=$$('.float');
const layerNames=['base','cheese','meat','slices','leaf','crown'];
$('.layers').innerHTML=layerNames.map(name=>'<img alt="" src="'+img(name)+'">').join('');
const stack=$$('.layers img');
const home=$('#home'),inside=$('#inside'),food=$('.hero-food'),header=$('header'),letters=$$('h1 span'),shadow=$('.shadow'),heroItem=$('#hero-item');
let dx=0,dy=0,mx=0,my=0,frame,stackSize,stackCenter,topPos,homeHeight;
function layout(){
 stackSize=$('.layers').offsetWidth;
 const bounds=$('.layers').getBoundingClientRect();
 stackCenter=bounds.top+window.scrollY+bounds.height/2;
 topPos=inside.offsetTop;
 homeHeight=home.offsetHeight;
 draw();
}
function draw(){
 const scroll=window.scrollY;
 header.classList.toggle('down',scroll>50);
 const p=paused?0:clamp(scroll/homeHeight);
 if(scroll<=homeHeight+100||paused){
 food.style.transform='translate3d('+dx*13+'px,'+(dy*9+homeHeight*p*.27)+'px,0) rotate('+(p*34)+'deg) scale('+(1-.46*p)+')';
 heroItem.style.transform='rotateX('+(-dy*9)+'deg) rotateY('+(dx*12)+'deg)';
 shadow.style.opacity=1-p;
 floatEls.forEach((f,i)=>{
 const sign=i%2?1:-1;
 f.style.transform='translate3d('+(dx*(18+i*5)+sign*p*180)+'px,'+(dy*(15+i*4)-p*(130+i*48))+'px,0) rotate('+(sign*p*235)+'deg)';
 });
 letters.forEach((el,i)=>el.style.transform='translateY('+(-p*(130+Math.abs(2-i)*58))+'px) rotate('+((i-2)*p*10)+'deg)');
 }
 if(scroll+innerHeight>=topPos-100 && scroll<topPos+inside.offsetHeight || paused){
 // The stack opens as it crosses the viewport, without pinning the section.
 const position=(stackCenter-scroll)/innerHeight;
 const progress=clamp((1.02-position)/.94);
 const spread=paused ? .72 : Math.sin(progress*Math.PI);
 const fly=paused ? 0 : Math.pow(clamp((Math.abs(position-.55)-.35)/.32),2);
 stack.forEach((el,i)=>{
 const base=[.34,.19,.04,-.11,-.21,-.37][i],s=[.95,.99,1,.95,1.04,.96][i],sign=i%2?1:-1;
 const y=stackSize*(base+spread*(2.5-i)*.187);
 const side=sign;
 const spin=sign*(spread*9+fly*(62+11*i));
 const rise=y+(2.5-i)*fly*stackSize*.82;
 el.style.opacity=1-clamp(fly*2.85);
 el.style.transform='translate('+(side*spread*9+fly*(90+i*12))+'%,calc(-50% + '+rise+'px)) rotate('+spin+'deg) scale('+s+')';
 });
 }
}
function tick(){
 frame=null;
 dx+=(mx-dx)*.1;dy+=(my-dy)*.1;
 draw();
 if(Math.abs(mx-dx)+Math.abs(my-dy)>.006)requestDraw();
}
function requestDraw(){if(!frame)frame=requestAnimationFrame(tick)}
window.addEventListener('resize',layout);
window.addEventListener('scroll',requestDraw,{passive:true});
home.addEventListener('pointermove',e=>{
 if(paused||e.pointerType!='mouse')return;
 mx=(e.clientX/innerWidth-.5)*2;my=(e.clientY/innerHeight-.5)*2;requestDraw();
});
home.addEventListener('pointerleave',()=>{mx=my=0;requestDraw()});
$('.seal').onclick=()=>{
 if(paused)return;
 for(let i=0;i<34;i++){
  const el=document.createElement('div'),size=30+Math.random()*65;
  el.className='rain';el.style.width=size+'px';el.style.left=Math.random()*100+'%';
  el.innerHTML='<img alt="" src="'+img(i%6?'fry':'fries')+'">';
  document.body.append(el);
  const a=el.animate([{transform:'rotate(0)'},{transform:'translate('+(Math.random()*350-175)+'px,calc(100vh + 260px)) rotate('+(Math.random()*800-400)+'deg)'}],{duration:1150+Math.random()*950,delay:Math.random()*650,easing:'cubic-bezier(.43,0,.8,.47)'});
  a.onfinish=()=>el.remove();
 }
};
const burgers=dishes[0];
$('#total').textContent=String(burgers.length).padStart(2,'0');
let rotationTimer;
function rotateLater(){
 clearTimeout(rotationTimer);
 if(paused || document.hidden || scrollY>homeHeight*.45 || $('dialog[open]'))return;
 rotationTimer=setTimeout(()=>{
   if(home.querySelector(':focus-visible') || (matchMedia('(hover:hover)').matches && heroItem.matches(':hover')))return;
   changeBurger(1,true);
 },7000);
}
function changeBurger(dir,auto=false){
 burger=mod(burger+dir,burgers.length);
 $('.dish-label').setAttribute('aria-live',auto?'off':'polite');
 rotateLater();
 const [name,,asset]=dishes[0][burger];
 $('#num').textContent='0'+(burger+1);
 $('#dish-name').innerHTML=name.replace(' ','<br>');
 $('#dish').src=img(asset);$('#dish').alt=name;
 heroItem.setAttribute('aria-label','Sprawdź skład burgera '+name);
 pop($('#dish'),dir);pop($('.dish-label'),dir);
 floatEls.forEach((el,i)=>animate(el.firstChild,[{transform:'none'},{transform:'rotate('+dir*70+'deg) scale(1.2)'},{transform:'none'}],640,i*20));
}
function setupPager(parent,fn){
 $(parent+' .next').onclick=()=>fn(1);
 $(parent+' .prev').onclick=()=>fn(-1);
 let start;
 $(parent).addEventListener('touchstart',e=>start=e.touches[0],{passive:true});
 $(parent).addEventListener('touchend',e=>{
 if(!start)return;
 const t=e.changedTouches[0],x=t.clientX-start.clientX;
 if(Math.abs(x)>55 && Math.abs(x)>Math.abs(t.clientY-start.clientY)*1.5)fn(x<0?1:-1);
 start=null;
 });
}
setupPager('#home',changeBurger);
home.addEventListener('focusout',rotateLater);
heroItem.addEventListener('pointerleave',rotateLater);
document.addEventListener('visibilitychange',rotateLater);
window.addEventListener('scroll',rotateLater,{passive:true});
$$('dialog').forEach(el=>el.addEventListener('close',rotateLater));
function view(dialog){clearTimeout(rotationTimer);dialog.showModal();dialog.scrollTop=0}
function detail(item){
 const [name,price,asset,desc,full]=item;
 const media='<div><img src="'+img(asset)+'" alt=""></div>';
 $('.detail-body').innerHTML=media+'<h2 id="title">'+name+'</h2><p>'+full+'</p><h3>'+pln.format(price)+'</h3>';
 view($('#detail'));
}
heroItem.onclick=()=>detail(dishes[0][burger]);
$('#build-detail').onclick=()=>detail(dishes[0][0]);
function preview(asset){
 asset=asset||'shakes';
 if(asset===currentAsset)return;
 currentAsset=asset;
 $('.preview').className='preview '+(selected?'photo':'');
 $('.preview img').src=img(asset);
 pop($('.preview img'));
}
function menu(n){
 selected=n;
 $$('.filters button').forEach((el,i)=>el.setAttribute('aria-pressed',i===n));
 const items=$('.items');items.replaceChildren();
 dishes[n].forEach((item,i)=>{
 const el=document.createElement('button');
 el.className='item';el.setAttribute('aria-haspopup','dialog');
 el.innerHTML='<strong>'+item[0]+'</strong><b>'+pln.format(item[1])+'</b><small>'+item[3]+'</small>'+icon('plus');
 el.onfocus=el.onmouseenter=()=>preview(item[2]);
 el.onclick=()=>detail(item);items.append(el);
 animate(el,[{opacity:0,transform:'translateY(25px)'},{opacity:1,transform:'none'}],450,i*75);
 });
 preview(dishes[n][0][2]);
}
$$('.filters button').forEach((el,i)=>el.onclick=()=>menu(i));
function showPhoto(dir){
 photo=mod(photo+dir,4);
 const [src,caption]=gallery[photo];
 $('#lightbox img').src=img(src);$('#lightbox img').alt=caption;
 $('#lightbox span').textContent=caption+' · '+(photo+1)+' / 4';
 pop($('#lightbox img'),dir);
}
gallery.forEach(([asset,label],i)=>{
 const el=document.createElement('button');el.style.setProperty('--tilt',[-7,4,-4,7][i]+'deg');
 el.innerHTML='<img loading="lazy" src="'+img(asset)+'" alt="">'+label;
 el.setAttribute('aria-haspopup','dialog');
 el.onclick=()=>{photo=i;showPhoto(0);view($('#lightbox'))};
 $('.photos').append(el);
});
setupPager('#lightbox',showPhoto);
$('.stars').innerHTML=icon('star').repeat(5);
function showReview(dir){
 review=mod(review+dir,3);
 const [quote,name]=reviews[review];
 $('#quote').innerHTML='<blockquote>„'+quote+'”</blockquote><p>'+name+'</p>';
 $('#reviews .pager span').textContent='0'+(review+1)+' / 03';pop($('#quote'),dir);
}
setupPager('#reviews',showReview);
$('.trees').innerHTML=[[36,49],[89,97],[146,34],[204,90],[52,183],[415,35],[562,290],[471,367],[345,416],[567,398],[503,294],[182,418]].map(([x,y])=>'<path fill="#243e38" opacity=".55" transform="translate('+x+' '+y+')" d="M0 26V0Q-7-10-24 0Q-22-12-8-10Q-16-19-24-14Q-9-26 0-12Q10-29 24-14Q13-18 9-9Q22-12 26 1Q11-9 4 0V26Z"/>').join('');
$('#drawer nav').innerHTML=$('header nav').innerHTML;
$('#drawer .contact').append($('.details').cloneNode(true));
const navLinks=$$('header nav a');
$$('#drawer nav a').forEach(a=>{
 a.innerHTML+=icon('arrow');a.onclick=()=>$('#drawer').close();
});
$('.info').onclick=()=>view($('#drawer'));
$$('dialog').forEach(d=>{
 d.querySelector('.close').onclick=()=>d.close();
 d.onclick=e=>{if(e.target!==d)return;const r=d.getBoundingClientRect();if(e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom)d.close()};
});
document.addEventListener('keydown',e=>{
 if(!['ArrowLeft','ArrowRight'].includes(e.key))return;
 const dir=e.key==='ArrowRight'?1:-1;
 if($('#lightbox').open)showPhoto(dir);
 else if(!$('dialog[open]')){
  if(scrollY<homeHeight*.65)changeBurger(dir);
  else if(Math.abs($('#reviews').getBoundingClientRect().top)<innerHeight*.45)showReview(dir);
 }
});
const observer=new IntersectionObserver(entries=>entries.forEach(entry=>{
 if(entry.isIntersecting){
  entry.target.classList.remove('waiting');
  observer.unobserve(entry.target);
 }
}),{threshold:.08});
$$('.reveal').forEach(el=>{if(el.getBoundingClientRect().top>innerHeight)el.classList.add('waiting');observer.observe(el)});
const sections=new IntersectionObserver(entries=>entries.forEach(e=>{
 const a=navLinks.find(link=>link.hash==='#'+e.target.id);
 a?.classList.toggle('active',e.isIntersecting);
}),{rootMargin:'-25% 0px -45% 0px'});
$$('.block').forEach(el=>sections.observe(el));
layout();motion(paused);menu(0);showReview(0);
document.fonts.ready.then(layout);

// Small pulls toward the pointer, while the actual hit boxes stay put.
$$('.circle,.main-cta,.info').forEach(button=>{
 const child=button.querySelector('svg');
 button.addEventListener('pointermove',e=>{
  if(paused||e.pointerType!=='mouse')return;
  const r=button.getBoundingClientRect();
  child.style.translate=((e.clientX-r.left)/r.width-.5)*11+'px '+((e.clientY-r.top)/r.height-.5)*11+'px';
 });
 button.onpointerleave=()=>child.style.translate='';
});

// Pick a print up, throw it, and let it spring back into its place.
$$('.photos button').forEach(card=>{
 let grab,dragged=false;
 card.addEventListener('pointerdown',e=>{
  if(e.pointerType!=='mouse'||e.button!==0||paused)return;
  grab={x:e.clientX,y:e.clientY};dragged=false;
  card.setPointerCapture(e.pointerId);
 });
 card.addEventListener('pointermove',e=>{
  if(!grab)return;
  const x=e.clientX-grab.x,y=e.clientY-grab.y;
  if(!dragged && Math.hypot(x,y)<5)return;
  dragged=true;
  card.classList.add('dragging');
  card.style.transform='translate('+x+'px,'+y+'px) rotate('+x*.065+'deg)';
 });
 card.addEventListener('lostpointercapture',()=>{
  grab=null;
  if(!dragged)return;
  card.classList.remove('dragging');
  animate(card,[{transform:card.style.transform},{transform:'translate(0,0) rotate(-4deg)',offset:.7},{transform:'none'}],640);
  card.style.transform='';
  setTimeout(()=>dragged=false,25);
 });
 card.addEventListener('click',e=>{if(dragged)e.stopImmediatePropagation()},true);
});
const entrances=new IntersectionObserver(events=>events.forEach(({target,isIntersecting})=>{
 if(!isIntersecting)return;
 entrances.unobserve(target);
 if(target.matches('.photos')){
  [...target.children].forEach((photo,i)=>animate(photo,[
   {opacity:0,transform:'translate('+(1.5-i)*77+'%,100px) rotate('+(i-1.5)*35+'deg) scale(.8)'},
   {opacity:1,transform:'none'}],840,i*90));
 }else if(target.matches('.stars')){
  [...target.children].forEach((star,i)=>animate(star,[{transform:'scale(0) rotate(-150deg)'},{transform:'scale(1.3)',offset:.65},{transform:'none'}],500,i*100));
 }else if(target.matches('.menu-body')){
  animate($('.preview'),[{transform:'translateX(-70%) rotate(-85deg)',opacity:0},{transform:'none',opacity:1}],840);
  $$('.item').forEach((row,i)=>animate(row,[{opacity:0,transform:'translateX(50px)'},{opacity:1,transform:'none'}],650,100*i));
 }else{
  animate(target,[{transform:'translateY(-45px) scaleY(.1)'},{transform:'scaleY(1.15)',offset:.8},{transform:'none'}],1000);
 }
}),{threshold:.12});
$$('.photos,.stars,.menu-body,.sauce').forEach(el=>entrances.observe(el));

