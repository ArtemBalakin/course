/* AB/digital — новая главная: меню, появление кейсов, прокрутка экранов в телефонах, форма заявки. */
(function(){
  'use strict';
  document.documentElement.classList.add('js');
  const still=window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  // Mobile menu
  const btn=document.querySelector('.menu-btn');
  const menu=document.getElementById('mobile-nav');
  if(btn&&menu){
    const set=open=>{btn.setAttribute('aria-expanded',String(open));btn.setAttribute('aria-label',open?'Закрыть меню':'Открыть меню');menu.hidden=!open;};
    btn.addEventListener('click',()=>set(menu.hidden));
    menu.addEventListener('click',e=>{if(e.target.closest('a'))set(false);});
    document.addEventListener('keydown',e=>{if(e.key==='Escape'&&!menu.hidden){set(false);btn.focus();}});
  }

  // Phones: шапка и нижняя панель неподвижны, лента между ними плавно листается вниз,
  // как запись экрана. Последний кадр ленты повторяет первый, поэтому возврат в начало не виден.
  const cases=[...document.querySelectorAll('.case')];
  const phones=[...document.querySelectorAll('[data-scroll]')];
  const EASE='transform 1.4s cubic-bezier(.45,.05,.2,1)';
  function step(ph){
    const view=ph._view,mid=ph._mid,H=mid.offsetHeight,V=view.offsetHeight;
    if(!H||!V)return;
    const loop=(H-V)/H*100,stepPct=V/H*100*0.45;
    let f=ph._f+stepPct;
    if(f>=loop-0.5){
      f=loop;
      setTimeout(()=>{mid.style.transition='none';mid.style.transform='translateY(0)';ph._f=0;void mid.offsetHeight;mid.style.transition=EASE;},1600);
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

  // Lead form → /api/lead (same service as the main site)
  const form=document.getElementById('lead-form');
  if(!form)return;
  const status=document.getElementById('lead-status');
  const submit=form.querySelector('button[type="submit"]');
  const say=(text,state)=>{status.textContent=text;status.dataset.state=state||'';};
  let busy=false;
  form.addEventListener('submit',async e=>{
    e.preventDefault();
    if(busy)return;
    let bad=null;
    form.querySelectorAll('[required]').forEach(f=>{const empty=!f.value.trim();f.setAttribute('aria-invalid',String(empty));if(empty&&!bad)bad=f;});
    if(bad){say('Заполните имя, контакт и описание задачи.','error');bad.focus();return;}
    const d=new FormData(form);
    const q=new URLSearchParams(location.search);
    const body={
      id:window.crypto?.randomUUID?crypto.randomUUID():'',
      name:String(d.get('name')).trim(),contact:String(d.get('contact')).trim(),
      service:String(d.get('service')||''),details:String(d.get('details')).trim(),
      consent:String(d.get('consent')||''),company_site:String(d.get('company_site')||''),
      source:String(d.get('source')||''),landing:location.pathname,referrer:document.referrer.slice(0,500),
      utm_source:(q.get('utm_source')||'').slice(0,100),utm_medium:(q.get('utm_medium')||'').slice(0,100),
      utm_campaign:(q.get('utm_campaign')||'').slice(0,160),utm_content:(q.get('utm_content')||'').slice(0,160),utm_term:(q.get('utm_term')||'').slice(0,160)
    };
    busy=true;submit.disabled=true;submit.textContent='Отправляем…';say('');
    let ok=false;
    try{
      const ctrl=new AbortController();const t=setTimeout(()=>ctrl.abort(),12000);
      const r=await fetch(form.action,{method:'POST',headers:{'content-type':'application/json'},body:JSON.stringify(body),signal:ctrl.signal});
      clearTimeout(t);
      ok=r.ok&&(await r.json()).saved===true;
    }catch{ok=false;}
    window.abTrack?.(ok?'lead_submit':'lead_error');
    if(ok){form.reset();say('Заявка отправлена. Ответим в ближайшее время.','ok');}
    else say('Не получилось отправить заявку. Данные остались в форме — попробуйте ещё раз или напишите в Telegram @ArtemBalakin.','error');
    busy=false;submit.disabled=false;submit.textContent='Отправить заявку';
  });
  form.addEventListener('input',e=>{if(e.target.getAttribute('aria-invalid')==='true'&&e.target.value.trim())e.target.setAttribute('aria-invalid','false');});
})();
