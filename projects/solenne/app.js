const $=q=>document.querySelector(q), all=q=>[...document.querySelectorAll(q)];
const img=n=>'assets/'+n+'.webp';
const icon=n=>'<svg aria-hidden="true"><use href="#'+n+'"/></svg>';
const price=n=>String(n).replace(/(\d)(?=(\d{3})+$)/g,'$1 ')+' zł';
const ids=[0,4,8,3,9,5,2,10,6,1,7,11];
const families=['Perla','Selva','Terra'],groups=['Wszystko','Kolczyki','Pierścionki','Naszyjniki','Bransoletki'];
const slides=[
 ['W świetle','pereł','ear','luna','#260807',.85,.61],
 ['Głębia','zieleni','ring','olive','#101208',.86,.58],
 ['Zapisane','w złocie','neck','stone','#0d0a08',.87,.67]
];
const catalog=[
 ['Kolczyki Perla',1,1490,'Złoto 585 · Perły barokowe','Dwie perły o nieregularnej powierzchni, każda na ruchomym ogniwie. Gładkie, zaokrąglone koła delikatnie odbijają światło.','Długość 32 mm. Zapięcie zatrzaskowe. Cena za parę.'],
 ['Naszyjnik Perla',3,1290,'Złoto 585 · Perła barokowa','Pojedyncza perła na smukłym łańcuszku. Naturalne załamania masy perłowej sprawiają, że każda zawieszka ma własny odcień.','Łańcuszek 42 cm z przedłużką 3 cm. Perła ok. 14 mm.'],
 ['Pierścionek Perla',2,890,'Złoto 585 · Perła słodkowodna','Drobna perła pomiędzy dwoma złotymi punktami. Wąska obrączka pozwala zestawiać ją z innymi pierścionkami.','Średnica perły ok. 5 mm. Szerokość obrączki 1,4 mm.'],
 ['Bransoletka Perla',4,640,'Perły słodkowodne · Złoto 585','Sznur niewielkich, lekko podłużnych pereł. Regulowane złote zapięcie jest zakończone drobną kulką.','Długość od 16 do 19 cm. Zapięcie karabińczyk.'],
 ['Pierścionek Selva',2,2890,'Złoto 585 · Szmaragd','Owalny szmaragd w szerokiej, wypolerowanej oprawie. Łagodnie wygięte brzegi i płasko osadzony kamień tworzą miękką linię.','Szerokość u góry 10 mm. Szmaragd o szlifie owalnym 6 × 4 mm.'],
 ['Naszyjnik Selva',3,1890,'Złoto 585 · Szmaragd','Owalny kamień jest zawieszony poziomo, bez dodatkowego kółka. Dzięki temu łańcuszek biegnie wprost do oprawy.','Długość 42 cm z przedłużką 3 cm. Kamień 7 × 5 mm.'],
 ['Kolczyki Selva',1,1190,'Złoto 585 · Szmaragdy','Małe szmaragdy otacza cienki rant żółtego złota. Sztyfty dobrze układają się przy uchu.','Zapięcie na sztyft. Kamienie 5 × 4 mm. Cena za parę.'],
 ['Bransoletka Selva',4,990,'Złoto 585 · Szmaragdy','Trzy zielone punkty na delikatnym łańcuszku. Każdy z kamieni ma własną, okrągłą oprawę ze złota.','Długość 18 cm. Kamienie o średnicy 2 mm.'],
 ['Naszyjnik Terra',3,1690,'Złoto 585 · Medalion','Nieregularny, ręcznie młotkowany medalion. Ślady każdego uderzenia tworzą na powierzchni drobne płaszczyzny, które łapią światło.','Średnica medalionu ok. 20 mm. Długość łańcuszka 48 cm.'],
 ['Kolczyki Terra',1,1390,'Złoto 585 · Polerowane','Wypukłe, spiralne żłobienia okalają złote koła. W środku są puste, dzięki czemu zachowują lekkość.','Średnica 21 mm. Zapięcie angielskie. Cena za parę.'],
 ['Bransoletka Terra',4,3490,'Złoto 585 · Młotkowane','Otwarta bransoleta z cienkiego arkusza złota. Ręcznie formowane krawędzie podążają za kształtem nadgarstka.','Szerokość 17 mm. Obwód nadgarstka 16–17 cm.'],
 ['Pierścionek Terra',2,1590,'Złoto 585 · Polerowane','Dwa falujące pasma łączą się w jeden pierścionek. Wypolerowane krawędzie odbijają światło przy każdym ruchu dłoni.','Szerokość od 3 do 7 mm. Wykończenie na wysoki połysk.']
].map(([name,type,value,material,copy,spec],id)=>({name,type,value,material,copy,spec,id,family:Math.floor(id/4)}));
const hero=$('.hero'),panel=$('#panel'),content=$('.content'),media=matchMedia('(prefers-reduced-motion: reduce)');
let paused=media.matches,active=0,timer,frame=0,group=0,family=-1,limit=8,trail=[],gift=false,note='',delivery=0;
function load(key){
 try{const a=JSON.parse(localStorage.getItem('solenne-'+key));return Array.isArray(a)?a:[]}catch{return []}
}
let likes=load('likes').filter(i=>Number.isInteger(i)&&catalog[i]);
let bag=load('bag').filter(c=>c&&Number.isInteger(c.id)&&catalog[c.id]&&Number.isInteger(c.qty)&&c.qty>0&&Number.isInteger(c.size));
const animate=(el,frames,duration=700,delay=0)=>!paused&&el.animate(frames,{duration,delay,easing:'cubic-bezier(.16,.76,.19,1)',fill:'backwards'});
const reveal=(el,delay=0)=>animate(el,[{opacity:0,translate:'0 30px'},{opacity:1,translate:'none'}],780,delay);
function schedule(){
 clearTimeout(timer);
 const track=$('.track div');track.getAnimations().forEach(a=>a.cancel());
 if(paused||document.hidden||panel.open||scrollY>hero.offsetHeight*.57){
  track.style.scale=((active+1)/3)+' 1';return;
 }
 track.style.scale='none';
 track.animate([{transform:'scaleX(0)'},{transform:'scaleX(1)'}],{duration:9500,fill:'both'});
 timer=setTimeout(()=>{if(!hero.querySelector(':focus-visible')&&!$('#spot').matches(':hover'))slide(active+1)},9500);
}
function slide(n){
 active=(n+3)%3;
 const [first,second,,,color]=slides[active];
 const item=catalog[active*4];
 all('.slide').forEach((el,i)=>{el.classList.toggle('active',i===active);el.setAttribute('aria-hidden',i!==active)});
 $('.overline b').textContent='Kolekcja '+families[active];
 hero.style.setProperty('--shade',color);
 $('h1 span').textContent=first;
 $('h1 em').textContent=second;
 $('#count').textContent='0'+(active+1);
 $('#featured span').textContent=item.name;
 $('#featured').setAttribute('aria-label','Zobacz produkt · '+item.name);
 $('#spot').setAttribute('aria-label','Zobacz produkt · '+item.name);
 reveal($('.campaign .overline'));
 [$('h1 span'),$('h1 em')].forEach((el,i)=>animate(el,[{opacity:0,clipPath:'inset(0 -20% 100% -20%)',translate:'0 28%'},{opacity:1,clipPath:'inset(-50% -20% -50% -20%)',translate:'0 0'}],1150,i*110));
 reveal($('#featured span'));
 animate($('#spot'),[{opacity:0,scale:.4},{opacity:1,scale:1}],650,500);
 positionSpot();schedule();
}
function positionSpot(){
 const box=$('.scene'),w=box.clientWidth,h=box.clientHeight;
 const [,,,,,u,v]=slides[active];
 const renderedW=Math.max(w,h*1672/941),renderedH=Math.max(h,w*941/1672);
 const anchor=parseFloat(getComputedStyle($('.slide img')).objectPosition)/100;
 const left=Math.max(32,Math.min(w-42,renderedW*u-(renderedW-w)*anchor));
 $('#spot').style.left=left+'px';
 $('#spot').style.top=Math.min(h*.83,Math.max(108,v*renderedH-(renderedH-h)/2))+'px';
}
function paint(){
 frame=0;const top=scrollY;
 $('header').classList.toggle('paper',top>45);
 const distance=paused?0:Math.min(hero.offsetHeight,top)*.18;
 $('.scene').style.translate='0 '+distance+'px';
 $('#spot').style.marginTop=distance+'px';
 $('.rosette').style.rotate=paused?'0deg':top*.06+'deg';
 const photo=$('.atelier-photo').getBoundingClientRect();
 $('.atelier-photo img').style.translate=paused?'none':'0 '+(-12*Math.max(0,Math.min(1,(innerHeight-photo.top)/(innerHeight+photo.height))))+'%';
}
function motion(value){
 paused=value;
 document.documentElement.classList.toggle('still',paused);
 document.documentElement.classList.toggle('enabled',!paused);
 if(paused)document.getAnimations().forEach(a=>a.cancel());
 const label=paused?'Włącz animacje':'Wstrzymaj animacje';
 $('#motion').innerHTML=icon(paused?'play':'pause');
 $('#motion').title=label;
 $('#motion').setAttribute('aria-label',label);
 $('[data-pause]').textContent=label;
 paint();schedule();
}
$('.slider .prev').onclick=()=>slide(active-1);
$('.slider .next').onclick=()=>slide(active+1);
$('#motion').onclick=$('[data-pause]').onclick=()=>motion(!paused);
media.onchange=()=>motion(media.matches);
$('#spot').onpointerleave=schedule;
hero.onfocusout=()=>setTimeout(schedule);
document.addEventListener('visibilitychange',schedule);
window.addEventListener('resize',()=>{positionSpot();paint()});
window.addEventListener('scroll',()=>{if(!frame)frame=requestAnimationFrame(paint);schedule()},{passive:true});
let touch;
hero.addEventListener('touchstart',e=>touch=e.touches[0],{passive:true});
hero.addEventListener('touchend',e=>{
 if(!touch)return;
 const t=e.changedTouches[0],delta=t.clientX-touch.clientX;
 if(Math.abs(delta)>58 && Math.abs(delta)>Math.abs(t.clientY-touch.clientY)*1.5)slide(active+(delta<0?1:-1));
 touch=null;
});
document.addEventListener('keydown',e=>{
 if(!panel.open&&scrollY<hero.offsetHeight*.5&&['ArrowLeft','ArrowRight'].includes(e.key))slide(active+(e.key==='ArrowRight'?1:-1));
});
function likeButton(id){
 return '<button class="love icon" data-like="'+id+'" aria-pressed="'+likes.includes(id)+'" aria-label="Ulubione · '+catalog[id].name+'">'+icon('heart')+'</button>';
}
function update(){
 try{localStorage.setItem('solenne-bag',JSON.stringify(bag));localStorage.setItem('solenne-likes',JSON.stringify(likes))}catch{}
 const count=bag.reduce((sum,c)=>sum+c.qty,0);
 $('#bagBtn span').textContent=count;
 $('#bagBtn').setAttribute('aria-label','Torba, liczba produktów: '+count);
 $('#likesBtn i').hidden=!likes.length;
 $('#likesBtn').setAttribute('aria-label','Ulubione: '+likes.length);
 all('[data-like]').forEach(el=>el.setAttribute('aria-pressed',likes.includes(+el.dataset.like)));
}
function render(){
 const list=ids.map(i=>catalog[i]).filter(p=>(family===-1||p.family===family)&&(!group||group===p.type));
 const by=+$('#sort').value;
 if(by)list.sort((a,b)=>(a.value-b.value)*(by===1?1:-1));
 $('#family').value=family;
 $('#sklep h2').textContent=family===-1?'Biżuteria':families[family];
 $('#clear').hidden=family===-1&&!group&&!by;
 all('.tabs button').forEach((btn,i)=>btn.setAttribute('aria-pressed',i===group));
 $('.grid').innerHTML=list.slice(0,limit).map(({name,id,value,material})=>'<article class="product"><button class="card-btn" data-p="'+id+'" aria-haspopup="dialog"><span class="card-photo"><img loading="lazy" src="'+img('p'+id)+'" alt=""></span><span class="name">'+name+'</span><span class="meta">'+material+'</span><span class="price">'+price(value)+'</span></button>'+likeButton(id)+'</article>').join('');
 all('.product').forEach((el,i)=>reveal(el,i%4*72));
 $('#more').hidden=list.length<=limit;
}
function selectFamily(index){
 group=0;family=index;limit=8;$('#sort').value=0;render();
}
$('.tabs').innerHTML=groups.map(t=>'<button>'+t+'</button>').join('');
all('.tabs button').forEach((b,i)=>b.onclick=()=>{group=i;limit=8;render()});
$('#sort').onchange=render;
$('#family').onchange=()=>{family=+$('#family').value;limit=8;render()};
$('#clear').onclick=()=>selectFamily(-1);
$('#more').onclick=()=>{
 const next=limit;limit=12;render();
 all('.card-btn')[next]?.focus({preventScroll:true});
 all('.card-btn')[next]?.scrollIntoView({block:'center'});
};
$('#discover').onclick=()=>selectFamily(active);
all('[data-family]').forEach(el=>el.onclick=()=>selectFamily(+el.dataset.family));
all('[data-all]').forEach(el=>el.onclick=()=>selectFamily(-1));
function show(kind,body,save=true){
 if(!panel.open)trail=[];
 else if(save){
 const nodes=document.createDocumentFragment(),top=panel.scrollTop,previous=panel.className,focused=document.activeElement;
 nodes.append(...content.childNodes);
 trail.push({nodes,top,previous,focused});
 }
 panel.className=kind;content.innerHTML=body;
 $('.back').hidden=trail.length===0;
 if(!panel.open)panel.showModal();
 panel.scrollTop=0;$('.close').focus({preventScroll:true});schedule();
 reveal(content);
}
function back(){
 if(!trail.length){panel.close();return}
 const {nodes,top,previous,focused}=trail.pop();
 panel.className=previous;content.replaceChildren(nodes);panel.scrollTop=top;
 $('.back').hidden=!trail.length;update();
 if(previous==='saved')populateSaved();
 if(focused?.isConnected)focused.focus({preventScroll:true});else $('.close').focus();
}
$('.close').onclick=()=>panel.close();$('.back').onclick=back;
panel.addEventListener('close',()=>{if(!panel.open){trail=[];schedule()}});
panel.onclick=e=>{
 if(e.target!==panel)return;const r=panel.getBoundingClientRect();
 if(e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom)panel.close();
};
$('.navToggle').onclick=()=>{
 show('mobile','<h2 id="heading">Solenne</h2><div class="panel-links">'+$('header nav').innerHTML+'<a href="#kontakt">Kontakt</a></div>');
 all('.panel-links a').forEach(el=>el.onclick=()=>{if(el.hasAttribute('data-all'))selectFamily(-1);panel.close()});
};
function mini(id){
 const p=catalog[id];
 return '<div class="mini"><button data-p="'+id+'"><img alt="" src="'+img('p'+id)+'"><span><span class="name">'+p.name+'</span><span class="price">'+price(p.value)+'</span></span></button><button class="icon" data-remove="'+id+'" aria-label="Usuń z ulubionych · '+p.name+'">'+icon('close')+'</button></div>';
}
const emptyLink='<a class="outline" href="#sklep" data-shop>Przejdź do sklepu '+icon('arrow')+'</a>';
function populateSaved(){
 $('.saved-list').innerHTML=likes.length?likes.map(mini).join(''):'<p>Tu pojawią się Twoje ulubione produkty. Wybierz serce przy zdjęciu, żeby zapisać biżuterię na później.</p>'+emptyLink;
}
function saved(){
 show('saved','<h2 id="heading">Ulubione</h2><div class="saved-list"></div>');populateSaved();
}
$('#likesBtn').onclick=$('[data-likes]').onclick=saved;
function textKey(s){return s.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g,'').replace(/ł/g,'l').trim()}
function result(p){
 return '<button class="mini" data-p="'+p.id+'"><img src="'+img('p'+p.id)+'" alt=""><span><span class="name">'+p.name+'</span><span class="meta">'+p.material+'</span><span class="price">'+price(p.value)+'</span></span></button>';
}
$('#searchBtn').onclick=()=>{
 show('search','<h2 id="heading">Szukaj</h2><label class="search-field">'+icon('search')+'<input type="search" placeholder="Nazwa, materiał lub kolekcja" aria-label="Szukaj biżuterii"></label><div class="results" aria-live="polite"></div>');
 const input=$('.search-field input');
 input.oninput=()=>{
 const key=textKey(input.value);
 const results=key?catalog.filter(p=>key.split(/\s+/).every(word=>textKey([p.name,p.material,groups[p.type],p.copy].join(' ')).includes(word))):ids.slice(0,4).map(i=>catalog[i]);
 $('.results').innerHTML=results.length?'<p class="result-count">'+(key?'Liczba wyników: '+results.length:'Nasze propozycje')+'</p>'+results.map(result).join(''):'<p>Brak wyników. Spróbuj wyszukać „perła” lub „złoto”.</p><button class="link">Wyczyść wyszukiwanie</button>';
 if(!results.length)$('.results button').onclick=()=>{input.value='';input.oninput();input.focus()};
 };
 input.oninput();input.focus();
};
const guideText='<p>Zmierz wewnętrzną średnicę pierścionka, który dobrze leży na wybranym palcu. W tabeli znajdź najbliższą wartość.</p><table><thead><tr><th>Rozmiar PL</th><th>Średnica</th><th>Obwód</th></tr></thead><tbody>'+[10,12,14,16,18,20].map(n=>'<tr><td>'+n+'</td><td>'+((n+40)/Math.PI).toFixed(1).replace('.',',')+' mm</td><td>'+(n+40)+' mm</td></tr>').join('')+'</tbody></table>';
const infoText='Pakujemy biżuterię w bordowe pudełko. W torbie możesz dodać bezpłatną dedykację. Wysyłka kurierem na terenie Polski kosztuje 19 zł. Odbiór w pracowni jest bezpłatny.';
$('[data-guide]').onclick=()=>show('guide','<h2 id="heading">Rozmiar pierścionka</h2>'+guideText);
$('[data-info]').onclick=()=>show('guide','<h2 id="heading">Dostawa i pakowanie</h2><img src="'+img('gift')+'" alt="Opakowanie prezentowe"><p>'+infoText+'</p><small>Projekt demonstracyjny. Wysyłka i odbiór są symulowane.</small>');
function product(id){
 const p=catalog[id],f=p.family;
 const shots=['p'+id,...(id%4===0?[slides[f][2]]:[]),slides[f][3]];
 let selected=p.type===2?null:0;
 const sizes=p.type===2?'<div class="flex">Rozmiar PL<button id="guideBtn" class="text-btn">Jak zmierzyć?</button></div><div class="sizes" role="group" aria-label="Rozmiar pierścionka">'+[10,12,14,16,18,20].map(n=>'<button aria-pressed="false">'+n+'</button>').join('')+'</div><small role="alert" hidden>Wybierz rozmiar, aby dodać pierścionek do torby.</small>':'';
 show('detail','<div class="visual"><button class="zoom" aria-label="Powiększ zdjęcie"><img src="'+img(shots[0])+'" alt="'+p.name+'"><span class="zoom-label">'+icon('plus')+'</span></button><div class="thumbs">'+shots.map((asset,k)=>'<button aria-label="Zdjęcie '+(k+1)+'" aria-pressed="'+(k===0)+'"><img alt="" src="'+img(asset)+'" style="object-position:77% center"></button>').join('')+'</div></div><div class="product-info"><p class="overline">Kolekcja '+families[f]+'</p><h2 id="heading">'+p.name+'</h2><span class="meta">'+p.material+'</span><span class="price">'+price(p.value)+'</span><p>'+p.copy+'</p>'+sizes+'<div class="buy"><button class="solid" id="addBtn">Dodaj do torby '+icon('bag')+'</button>'+likeButton(id)+'</div><details><summary>Wymiary i wykonanie</summary><p>'+p.spec+'</p></details><details><summary>Dostawa i pakowanie</summary><p>'+infoText+'</p></details></div>');
 const zoom=$('.zoom'),image=$('.zoom img');
 function magnify(on){
  zoom.classList.toggle('large',on);$('.zoom-label').innerHTML=icon(on?'minus':'plus');
  zoom.setAttribute('aria-label',on?'Pomniejsz zdjęcie':'Powiększ zdjęcie');
 }
 function origin(e){
 const r=zoom.getBoundingClientRect();
 image.style.transformOrigin=e.clientX||e.clientY?((e.clientX-r.left)*100/r.width)+'% '+((e.clientY-r.top)*100/r.height)+'%':'center';
 }
 zoom.onclick=e=>{origin(e);magnify(!zoom.classList.contains('large'))};
 zoom.onpointermove=e=>{if(zoom.classList.contains('large'))origin(e)};
 const thumbs=all('.thumbs button');
 thumbs.forEach((b,i)=>b.onclick=()=>{
  magnify(false);image.src=img(shots[i]);image.style.objectPosition=i===1&&id%4===0?'77% 55%':'center';
  thumbs.forEach((a,k)=>a.setAttribute('aria-pressed',i===k));
  animate(image,[{opacity:.3},{opacity:1}]);
 });
 if(p.type===2){
 $('#guideBtn').onclick=()=>show('guide','<h2 id="heading">Rozmiar pierścionka</h2>'+guideText);
 const buttons=all('.sizes button');
 buttons.forEach(b=>b.onclick=()=>{
  selected=Number(b.textContent);buttons.forEach(t=>t.setAttribute('aria-pressed',b===t));$('.product-info small').hidden=true;
 });
 }
 $('#addBtn').onclick=()=>{
  if(selected===null){$('.product-info small').hidden=false;$('.sizes button').focus();return}
  const current=bag.find(c=>c.id===id&&c.size===selected);
  if(current)current.qty++;else bag.push({id,size:selected,qty:1});
  update();trail=[];basket(false);
 };
}
$('#spot').onclick=$('#featured').onclick=()=>product(active*4);
document.addEventListener('click',e=>{
 const item=e.target.closest('[data-p]'),like=e.target.closest('[data-like],[data-remove]'),shop=e.target.closest('[data-shop]');
 if(item)product(+item.dataset.p);
 if(shop){selectFamily(-1);panel.close()}
 if(!like)return;
 const id=+(like.dataset.like??like.dataset.remove),exists=likes.includes(id);
 likes=exists?likes.filter(n=>n!==id):[...likes,id];update();
 $('#status').textContent=catalog[id].name+(exists?' — usunięto z ulubionych':' — dodano do ulubionych');
 if(panel.classList.contains('saved')&&panel.open){populateSaved();$('.saved-list button,.saved-list a')?.focus()}
 else animate(like,[{scale:1},{scale:1.28,offset:.36},{scale:1}],450);
});
function subtotal(){return bag.reduce((sum,c)=>sum+catalog[c.id].value*c.qty,0)}
function basket(save=true,focus=null){
 const oldTop=focus==null?0:panel.scrollTop;
 if(!bag.length){gift=false;note='';delivery=0;show('basket','<h2 id="heading">Twoja torba</h2><p>Torba jest pusta.</p>'+emptyLink,save);return}
 const lines=bag.map(({id,size,qty},i)=>{
 const p=catalog[id];
 return '<div class="mini"><img src="'+img('p'+id)+'" alt=""><div class="item-info"><span class="name">'+p.name+'</span><span class="meta">'+(size?'Rozmiar '+size+' · ':'')+price(p.value)+'</span><div class="step"><button aria-label="Odejmij · '+p.name+'" data-i="'+i+'">'+icon('minus')+'</button>'+qty+'<button aria-label="Dodaj · '+p.name+'" data-i="'+i+'" data-plus="1">'+icon('plus')+'</button><span>'+price(qty*p.value)+'</span></div></div></div>';
 }).join('');
 show('basket','<h2 id="heading">Twoja torba</h2>'+lines+'<label class="check"><input id="gift" type="checkbox">Na prezent · bezpłatnie</label><div id="giftCard" hidden><label>Dedykacja (opcjonalnie)<textarea rows="3" maxlength="140" placeholder="Wpisz maksymalnie 140 znaków"></textarea></label><div class="note"></div></div><div class="flex total">Produkty <b>'+price(subtotal())+'</b></div><button class="solid" id="summary">Przejdź do podsumowania '+icon('arrow')+'</button><small>Wersja demonstracyjna. Zamówienia nie są wysyłane.</small>',save);
 const input=$('#gift'),card=$('#giftCard'),message=$('#giftCard textarea'),sample=$('#giftCard .note');
 input.checked=gift;card.hidden=!gift;message.value=note;
 message.oninput=()=>{note=message.value;sample.textContent=note.trim()||'Tu pojawi się Twoja dedykacja.'};
 message.oninput();
 input.onchange=()=>{gift=input.checked;card.hidden=!gift;if(gift)message.focus()};
 const btns=all('.step button');
 btns.forEach((b,index)=>b.onclick=()=>{
  bag[+b.dataset.i].qty+=b.dataset.plus?1:-1;bag=bag.filter(c=>c.qty);
  update();basket(false,index);
 });
 panel.scrollTop=oldTop;
 if(focus!=null)btns[Math.min(focus,btns.length-1)].focus({preventScroll:true});
 $('#summary').onclick=checkout;
}
$('#bagBtn').onclick=()=>basket();
function checkout(){
 show('checkout','<h2 id="heading">Podsumowanie</h2><div class="flex">Produkty <b>'+price(subtotal())+'</b></div><h3>Forma dostawy</h3><label class="check"><input type="radio" name="delivery" value="0">Odbiór w Gdańsku · bezpłatnie</label><label class="check"><input type="radio" name="delivery" value="19">Kurier na terenie Polski · 19 zł</label>'+(gift?'<p>Opakowanie prezentowe · bezpłatnie</p>'+(note.trim()?'<div class="note"></div>':''):'')+'<div class="flex total">Razem <b></b></div><p>To symulacja. Nie musisz podawać adresu ani danych do płatności.</p><button class="solid" id="confirm">Zamów w wersji demo '+icon('arrow')+'</button>');
 if($('.checkout .note'))$('.checkout .note').textContent=note;
 const total=$('.checkout .total b');
 total.textContent=price(subtotal()+delivery);
 all('[name=delivery]').forEach(r=>{
 r.checked=+r.value===delivery;
 r.onchange=()=>{delivery=+r.value;total.textContent=price(subtotal()+delivery)};
 });
 $('#confirm').onclick=()=>{
  bag=[];gift=false;note='';delivery=0;trail=[];update();
  show('done','<h2 id="heading">Dziękujemy</h2><p>Wartość próbnego zamówienia wyniosła '+total.textContent+'.</p><p>To koniec symulacji. Nie pobraliśmy płatności ani nie wysłaliśmy zamówienia.</p><button class="solid">Zamknij</button>',false);
  $('.done .solid').onclick=()=>panel.close();
 };
}
function quiz(budget=null,style=null){
 const question=budget===null?'Jaki masz budżet?':'Jaki styl lubi ta osoba?';
 const choices=budget===null?['Do 1 000 zł','Do 1 500 zł','Do 2 000 zł','Bez limitu']:['Delikatne perły','Głęboka zieleń','Rzeźbiarskie złoto'];
 if(style===null){
 show('quiz','<p class="overline">Wybór prezentu · '+(budget===null?'1':'2')+' / 2</p><h2 id="heading">'+question+'</h2>'+choices.map(c=>'<button class="choice">'+c+icon('arrow')+'</button>').join(''));
 all('.quiz .choice').forEach((b,i)=>b.onclick=()=>budget===null?quiz([1000,1500,2000,Infinity][i]):quiz(budget,i));
 return;
 }
 const matches=ids.map(i=>catalog[i]).filter(p=>p.value<=budget&&p.family===style);
 const list=matches.length?matches:catalog.filter(p=>p.value<=budget);
 show('quiz','<h2 id="heading">Pomysły na prezent</h2><p>'+(matches.length?families[style]+(budget<Infinity?' · do '+price(budget):' · wszystkie ceny'):'W kolekcji '+families[style]+' nie ma produktów w tej cenie. Oto inne propozycje w Twoim budżecie.')+'</p>'+list.map(result).join('')+'<button id="restart" class="link">Wybierz ponownie '+icon('arrow')+'</button>');
 $('#restart').onclick=()=>{trail=[];panel.close();quiz()};
}
$('#findGift').onclick=()=>quiz();
const entering=new IntersectionObserver(events=>events.forEach(e=>{
 if(!e.isIntersecting)return;
 entering.unobserve(e.target);
 if(e.target.matches('.collections'))all('.collections a').forEach((el,i)=>animate(el,[{clipPath:'inset(100% 0 0)'},{clipPath:'inset(0 0 0)'}],1080,110*i));
 else if(e.target.matches('.grid'))all('.product').forEach((el,i)=>reveal(el,i%4*85));
 else reveal(e.target);
}),{threshold:.04});
all('.head,.grid,.collections,.atelier-text,.atelier-photo,.gift-copy,.gift>img').forEach(el=>entering.observe(el));
render();update();motion(paused);slide(0);


