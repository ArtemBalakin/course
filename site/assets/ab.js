/* AB/digital: меню на всех страницах; на главной — появление кейсов и прокрутка экранов в телефонах.
 * Форму заявки обслуживает contact.js. */
(function(){
  'use strict';
  document.documentElement.classList.add('js');
  const tr=v=>(window.AB_TRANSLATIONS&&window.AB_TRANSLATIONS[v])||v;
  const still=window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  // Шапка страницы услуги ведёт по её разделам: подсвечиваем раздел, который сейчас на экране
  const secLinks=[...document.querySelectorAll('.top-sections .nav a[href^="#"]')];
  if(secLinks.length&&'IntersectionObserver' in window){
    const byId=new Map(secLinks.map(a=>[a.getAttribute('href').slice(1),a]));
    const seen=new Map();
    const io=new IntersectionObserver(es=>{
      es.forEach(e=>seen.set(e.target.id,e.isIntersecting));
      const cur=[...byId.keys()].find(id=>seen.get(id));
      secLinks.forEach(a=>a.classList.toggle('is-on',a===byId.get(cur)));
    },{rootMargin:'-120px 0px -55% 0px'});
    byId.forEach((a,id)=>{const el=document.getElementById(id);if(el)io.observe(el);});
  }

  // Mobile menu
  const btn=document.querySelector('.menu-btn');
  const menu=document.getElementById('m-nav');
  if(btn&&menu){
    const set=open=>{btn.setAttribute('aria-expanded',String(open));btn.setAttribute('aria-label',tr(open?'Закрыть меню':'Открыть меню'));menu.hidden=!open;};
    btn.addEventListener('click',()=>set(menu.hidden));
    menu.addEventListener('click',e=>{if(e.target.closest('a'))set(false);});
    document.addEventListener('keydown',e=>{if(e.key==='Escape'&&!menu.hidden){set(false);btn.focus();}});
  }

  // Phones: шапка и нижняя панель неподвижны, лента между ними плавно листается вниз,
  // как запись экрана. У лент Mini App последний кадр повторяет первый; у чатов (data-loop="fade") обои стоят на месте, а сообщения в конце гаснут и начинаются сначала.
  const cases=[...document.querySelectorAll('.case')];
  const phones=[...document.querySelectorAll('[data-scroll]')];
  const EASE='transform 1.4s cubic-bezier(.45,.05,.2,1)';
  function step(ph){
    if(ph._hold){ph._hold=false;return;}
    const view=ph._view,mid=ph._mid,H=mid.offsetHeight,V=view.offsetHeight;
    if(!H||!V)return;
    const loop=(H-V)/H*100,stepPct=V/H*100*0.45;
    let f=ph._f+stepPct;
    if(f>=loop-0.5){
      f=loop;
      if(view.dataset.loop==='fade'){
        // чат: в конце ленты сообщения гаснут и лента начинается заново, обои остаются на месте
        setTimeout(()=>{mid.style.transition='opacity .45s ease';mid.style.opacity='0';},1500);
        setTimeout(()=>{mid.style.transition='none';mid.style.transform='translateY(0)';ph._f=0;void mid.offsetHeight;mid.style.transition='opacity .45s ease';mid.style.opacity='1';ph._hold=true;setTimeout(()=>{mid.style.transition=EASE;},500);},2000);
      }else setTimeout(()=>{mid.style.transition='none';mid.style.transform='translateY(0)';ph._f=0;void mid.offsetHeight;mid.style.transition=EASE;},1600);
    }
    ph._f=f;mid.style.transform='translateY(-'+f.toFixed(3)+'%)';
  }
  phones.forEach(ph=>{ph._view=ph.querySelector('.s-view');ph._mid=ph.querySelector('.s-mid');ph._f=0;if(ph._mid)ph._mid.style.transition=EASE;});
  const timers=new Map();
  function start(ph,offset){
    if(still||timers.has(ph)||!ph._mid)return;
    timers.set(ph,setTimeout(()=>{step(ph);timers.set(ph,setInterval(()=>step(ph),2600));},700+offset));
  }
  function stop(ph){const t=timers.get(ph);if(t){clearTimeout(t);clearInterval(t);timers.delete(ph);}}

  if('IntersectionObserver' in window){
    const reveal=new IntersectionObserver(entries=>{
      entries.forEach(en=>{if(!en.isIntersecting)return;en.target.classList.add('is-in');reveal.unobserve(en.target);});
    },{rootMargin:'0px 0px -8% 0px'});
    cases.forEach((c,i)=>{c.style.setProperty('--d',(i%2)*0.12+'s');reveal.observe(c);});
    const vis=new IntersectionObserver(entries=>{
      entries.forEach(en=>{
        const c=en.target.closest('.case');
        if(en.isIntersecting)start(en.target,c?cases.indexOf(c)%2*900:0);else stop(en.target);
      });
    },{threshold:0.25});
    phones.forEach(p=>vis.observe(p));
  }else{
    cases.forEach(c=>c.classList.add('is-in'));
  }

})();

/* Цены по стране посетителя: ₸ — Казахстан, ₽ — Россия, $ — остальные.
 * Страна берётся из часового пояса браузера, IP не используется. В HTML и Schema.org цены остаются в тенге.
 * Курсы округлённые: поменять здесь и поднять ?v= у ab.js. Проверка: ?cur=kzt|rub|usd */
(function(){
  var RATE={rub:6.25,usd:500};
  var els=document.querySelectorAll('[data-kzt]');
  if(!els.length)return;
  var cur=(new URLSearchParams(location.search).get('cur')||'').toLowerCase();
  if(!RATE[cur]&&cur!=='kzt'){
    var tz='';try{tz=Intl.DateTimeFormat().resolvedOptions().timeZone||''}catch(e){}
    var KZ=/^Asia\/(Almaty|Qostanay|Aqtobe|Aqtau|Atyrau|Oral|Qyzylorda)$/;
    var RU=/^(Europe\/(Moscow|Kaliningrad|Samara|Volgograd|Saratov|Ulyanovsk|Astrakhan|Kirov)|Asia\/(Yekaterinburg|Omsk|Novosibirsk|Barnaul|Tomsk|Novokuznetsk|Krasnoyarsk|Irkutsk|Chita|Yakutsk|Khandyga|Vladivostok|Ust-Nera|Magadan|Sakhalin|Srednekolymsk|Kamchatka|Anadyr))$/;
    cur=document.documentElement.lang==='kk'||KZ.test(tz)?'kzt':RU.test(tz)?'rub':'usd';
  }
  if(cur==='kzt')return;
  var en=document.documentElement.lang==='en';
  var fmt=function(n){return en?n.toLocaleString('en-US'):String(n).replace(/\B(?=(\d{3})+(?!\d))/g,' ')};
  els.forEach(function(el){
    var v=+el.getAttribute('data-kzt')/RATE[cur];
    if(cur==='rub'){v=Math.round(v/1000)*1000;el.textContent=fmt(v)+' ₽'}
    else{v=v>=1000?Math.round(v/50)*50:Math.round(v/10)*10;el.textContent='$'+fmt(v)}
    el.setAttribute('title',(+el.getAttribute('data-kzt')).toLocaleString('ru-RU')+' ₸');
  });
})();
