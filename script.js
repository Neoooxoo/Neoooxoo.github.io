(function(){ 
  var D={"pl": {"title": "Adam Majcherczyk – programista", "n1": "O mnie", "n2": "Nauka", "n3": "Kontakt", "name": "Adam Majcherczyk", "nameDot": "Adam Majcherczyk.", "l1": "Napisz do mnie", "l2": "Czego się uczę", "slimeAlt": "Pixelartowy zielony slime, moja maskotka", "mascot": "Maskotka", "h2a": "O mnie.", "outH": "Cechy charakteru", "outP": "Szczery, spokojny pod presją, szybko się uczę, ekstrawertyk.", "h2b": "Czego używam i czego się uczę.", "db": "PHP, MySQL, bazy danych", "know": "umiem", "basics": "trochę znam, dalej się uczę", "now": "uczę się teraz", "next": "w planach", "h2c": "Kontakt.", "cp": "Napisz, jeśli masz pytanie.", "foot": "Adam Majcherczyk", "dl": "Pobierz", "dlFail": "Pobieranie niedostępne"}, "en": {"title": "Adam Majcherczyk – Programmer", "n1": "About", "n2": "Learning", "n3": "Contact", "name": "Adam Majcherczyk", "nameDot": "Adam Majcherczyk.", "l1": "Get in touch", "l2": "What I’m learning", "slimeAlt": "Green pixel-art slime, my mascot", "mascot": "Mascot", "h2a": "About me.", "outH": "Character traits", "outP": "Sincere, calm under pressure, a fast learner, extrovert.", "h2b": "What I use and what I’m learning.", "db": "PHP, MySQL, databases", "know": "I know it", "basics": "know the basics, still learning", "now": "learning now", "next": "up next", "h2c": "Contact.", "cp": "Write to me if you have a question.", "foot": "Adam Majcherczyk", "dl": "Download", "dlFail": "Download unavailable"}};
  var cur='pl';
  function setLang(l){
    cur=l;
    document.documentElement.lang=l;
    document.title=D[l].title;
    document.querySelectorAll('[data-i18n]').forEach(function(e){var v=D[l][e.getAttribute('data-i18n')];if(v!==undefined)e.innerHTML=v;});
    document.querySelectorAll('[data-i18n-aria]').forEach(function(e){var v=D[l][e.getAttribute('data-i18n-aria')];if(v!==undefined)e.setAttribute('aria-label',v);});
    document.querySelectorAll('.sw button').forEach(function(b){b.setAttribute('aria-pressed',b.getAttribute('data-lang')===l?'true':'false');});
    try{localStorage.setItem('lang',l);}catch(e){}
  }
  document.querySelectorAll('.sw button').forEach(function(b){b.addEventListener('click',function(){setLang(b.getAttribute('data-lang'));});});
  var saved='pl';
  try{saved=localStorage.getItem('lang')||'pl';}catch(e){}
  setLang(saved==='en'?'en':'pl');

  var items=document.querySelectorAll('section h2,section .row,section .lang,.contact .say,.contact p,.contact .links,.contact .mini');
  if('IntersectionObserver' in window){
    var io=new IntersectionObserver(function(es){es.forEach(function(e){if(e.isIntersecting){e.target.classList.add('in');io.unobserve(e.target);}});},{threshold:.15,rootMargin:'0px 0px -40px 0px'});
    items.forEach(function(el){el.classList.add('reveal');io.observe(el);});
  }

  var b=document.getElementById('dl');
  if(!b)return;
  function payload(){return '{\n'+document.querySelector('.code .in').textContent+'\n}\n';}
  b.hidden=false;
  b.addEventListener('click',function(){
    var a=document.createElement('a');
    a.href=URL.createObjectURL(new Blob([payload()],{type:'application/json'}));
    a.download='AboutMe.json';
    document.body.appendChild(a);a.click();a.remove();
  });
})();
