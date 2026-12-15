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

  // Phones: build screen (island + tap marker), then play it like a screen recording:
  // a tap appears, the next screen pushes in from the right (iOS navigation).
  const cases=[...document.querySelectorAll('.case')];
  const phones=[...document.querySelectorAll('[data-cycle]')];
  phones.forEach(ph=>{
    const imgs=[...ph.querySelectorAll('img')];
    const scr=document.createElement('div');scr.className='scr';
    imgs.forEach(i=>scr.appendChild(i));
    const isl=document.createElement('span');isl.className='island';
    const tap=document.createElement('span');tap.className='tap';
    scr.append(isl,tap);ph.appendChild(scr);
    imgs[0].classList.add('is-on');
    Object.assign(ph,{_imgs:imgs,_tap:tap,_i:0});
  });
  function step(ph){
    const imgs=ph._imgs,cur=imgs[ph._i],n=(ph._i+1)%imgs.length,nxt=imgs[n],tap=ph._tap;
    tap.style.left=(28+Math.random()*44)+'%';tap.style.top=(52+Math.random()*30)+'%';
    tap.classList.remove('go');void tap.offsetWidth;tap.classList.add('go');
    setTimeout(()=>{
      nxt.style.transition='none';nxt.classList.remove('is-out');void nxt.offsetWidth;nxt.style.transition='';
      cur.classList.remove('is-on');cur.classList.add('is-out');nxt.classList.add('is-on');ph._i=n;
    },260);
  }
  const timers=new Map();
  function startCycle(ph,offset){
    if(still||timers.has(ph)||ph._imgs.length<2)return;
    timers.set(ph,setTimeout(()=>{step(ph);timers.set(ph,setInterval(()=>step(ph),2900));},900+offset));
  }
  function stopCycle(ph){const t=timers.get(ph);if(t){clearTimeout(t);clearInterval(t);timers.delete(ph);}}

  if('IntersectionObserver' in window){
    const reveal=new IntersectionObserver(entries=>{
      entries.forEach(en=>{if(!en.isIntersecting)return;en.target.classList.add('is-in');reveal.unobserve(en.target);});
    },{rootMargin:'0px 0px -10% 0px'});
    cases.forEach((c,i)=>{c.style.setProperty('--d',(i%3)*0.12+'s');reveal.observe(c);});
    const cyc=new IntersectionObserver(entries=>{
      entries.forEach(en=>{
        const c=en.target.closest('.case');
        if(en.isIntersecting)startCycle(en.target,c?cases.indexOf(c)%3*700:0);else stopCycle(en.target);
      });
    },{threshold:0.3});
    phones.forEach(p=>cyc.observe(p));
  }else{
    cases.forEach(c=>c.classList.add('is-in'));
  }

  // Scroll-linked 3D: phones and sites "stand up" as their card rises; hero layers drift apart.
  if(!still){
    const media=[...document.querySelectorAll('.case-media')];
    const hero=document.querySelector('.hero'),hv=document.querySelector('.hero-visual');
    const clamp=v=>Math.min(1,Math.max(0,v));
    let queued=false;
    const frame=()=>{
      queued=false;const vh=innerHeight;
      media.forEach(m=>{
        const r=m.getBoundingClientRect();
        if(r.bottom<-200||r.top>vh+200)return;
        m.style.setProperty('--p',clamp((vh-r.top)/(vh*0.8)).toFixed(3));
      });
      if(hero&&hv){const r=hero.getBoundingClientRect();hv.style.setProperty('--s',clamp(-r.top/r.height).toFixed(3));}
    };
    addEventListener('scroll',()=>{if(!queued){queued=true;requestAnimationFrame(frame);}},{passive:true});
    addEventListener('resize',frame);frame();

    // Tilt toward the cursor (mouse only), eased so it never jumps.
    if(matchMedia('(hover:hover) and (pointer:fine)').matches){
      const tilt=(zone,target,k)=>{
        let tx=0,ty=0,gx=0,gy=0,raf=0;
        const loop=()=>{tx+=(gx-tx)*.08;ty+=(gy-ty)*.08;target.style.setProperty('--tx',tx.toFixed(2));target.style.setProperty('--ty',ty.toFixed(2));
          raf=Math.abs(gx-tx)+Math.abs(gy-ty)>.01?requestAnimationFrame(loop):0;};
        const go=()=>{if(!raf)raf=requestAnimationFrame(loop);};
        zone.addEventListener('pointermove',e=>{const r=zone.getBoundingClientRect();gx=((e.clientX-r.left)/r.width-.5)*k;gy=-((e.clientY-r.top)/r.height-.5)*k;go();});
        zone.addEventListener('pointerleave',()=>{gx=gy=0;go();});
      };
      media.forEach(m=>tilt(m,m,16));
      if(hero&&hv)tilt(hero,hv,10);
    }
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
