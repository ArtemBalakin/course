/* AB/digital — новая главная: меню, появление кейсов, смена экранов, форма заявки. */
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

  // Cases: reveal with a short stagger, then cycle phone screens while visible
  const cases=[...document.querySelectorAll('.case')];
  const timers=new Map();
  function startCycle(phone,offset){
    if(still||timers.has(phone))return;
    const imgs=[...phone.querySelectorAll('img')];
    if(imgs.length<2)return;
    phone.setAttribute('data-ready','');
    let i=phone._i||0;
    imgs.forEach((img,k)=>img.classList.toggle('is-on',k===i));
    const tick=()=>{imgs[i].classList.remove('is-on');i=(i+1)%imgs.length;phone._i=i;imgs[i].classList.add('is-on');};
    const t0=setTimeout(()=>{tick();timers.set(phone,setInterval(tick,2600));},1400+offset);
    timers.set(phone,t0);
  }
  function stopCycle(phone){const t=timers.get(phone);if(t){clearTimeout(t);clearInterval(t);timers.delete(phone);}}

  if('IntersectionObserver' in window){
    const reveal=new IntersectionObserver(entries=>{
      entries.forEach(en=>{if(!en.isIntersecting)return;en.target.classList.add('is-in');reveal.unobserve(en.target);});
    },{rootMargin:'0px 0px -10% 0px'});
    cases.forEach((c,i)=>{c.style.setProperty('--d',(i%3)*0.12+'s');reveal.observe(c);});
    const cyc=new IntersectionObserver(entries=>{
      entries.forEach(en=>{
        const p=en.target;
        if(en.isIntersecting)startCycle(p,cases.indexOf(p.closest('.case'))%3*500);else stopCycle(p);
      });
    },{threshold:0.35});
    document.querySelectorAll('[data-cycle]').forEach(p=>cyc.observe(p));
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
