// Present source excerpts alongside the existing, locally recorded UI clips.
const demos = {
  "panel-0": ["Match skills", `p.matched = p.skills.filter(s => skills.includes(s))
p.missing = p.skills.filter(s => !skills.includes(s))
p.percent = Math.round(p.matched.length * 100 / p.skills.length)`],
  "panel-1": ["Switch forms", `document.getElementById('login-form').classList.add('hidden');
document.getElementById('forgot-password-form')?.classList.add('hidden');
document.getElementById('register-form').classList.remove('hidden');`],
  "panel-2": ["Open booking", `function navigateToAppointments() {
  document.getElementById('appointments').scrollIntoView({ behavior: 'smooth' });
}`]
};
let endReveal;
function projectReveal(project,visual){
  endReveal?.();
  const [feature,snippet]=demos[project.id];
  const box=document.createElement('div');
  box.className='reveal-demo';
  box.innerHTML='<div class="demo-bar"><strong>Code to Reality</strong><button type="button"><span aria-hidden="true">▶</span> Play demo</button></div><div class="demo-stage"><pre hidden><small></small><code></code></pre><video muted playsinline preload="none" hidden></video></div>';
  const stage=box.lastElementChild,pre=stage.querySelector('pre'),code=stage.querySelector('code');
  const clip=stage.querySelector('video'),play=box.querySelector('button');
  stage.prepend(visual);
  pre.querySelector('small').textContent='JavaScript  /  '+feature;
  const lines=snippet.split('\n');
  function write(count){
    const fragment=document.createDocumentFragment();
    let remaining=count;
    for(const line of lines){
      const row=document.createElement('span');
      row.className='code-row';
      for(const part of line.slice(0,Math.max(0,remaining)).split(/('.*?'|\b(?:function|document|Math|filter|includes|round|scrollIntoView|getElementById|classList)\b)/g)){
        const token=document.createElement('span');
        token.textContent=part;
        if(part.startsWith("'"))token.className='literal';
        else if(/^[A-Za-z]+$/.test(part))token.className='keyword';
        row.append(token);
      }
      fragment.append(row);
      remaining-=line.length+1;
    }
    code.replaceChildren(fragment);
  }
  clip.src=project.querySelector('video').getAttribute('src');
  clip.setAttribute('aria-label',project.querySelector('.clip-toggle').dataset.title);
  clip.muted=true;
  let frame,running=false;
  function reset(){
    running=false;
    cancelAnimationFrame(frame);
    clip.pause();
    pre.hidden=clip.hidden=true;
    visual.style.visibility='';
    play.textContent='▶ Replay demo';
  }
  endReveal=reset;
  function showClip(){
    cancelAnimationFrame(frame);
    pre.hidden=true;
    clip.hidden=false;
    play.textContent='Stop demo';
    clip.currentTime=0;
    clip.play().catch(e=>{if(e.name!=='AbortError')reset()});
    glide(clip,[{clipPath:'inset(0 0 100% 0)'},{clipPath:'inset(0)'}],430);
  }
  play.onclick=()=>{
    if(running)return pre.hidden?reset():showClip();
    running=true;
    const still=matchMedia('(prefers-reduced-motion: reduce)').matches;
    visual.style.visibility='hidden';
    pre.hidden=false;
    play.textContent='Show result →';
    write(snippet.length);
    if(stage.getBoundingClientRect().bottom>document.querySelector("#story").getBoundingClientRect().bottom)box.scrollIntoView({block:"center",behavior:still?"instant":"smooth"});
    if(still)return;
    let typed=-1;
    const start=performance.now();
    function type(now){
      const elapsed=now-start;
      const amount=Math.min(snippet.length,Math.ceil(snippet.length*elapsed/1650));
      if(amount!==typed){write(amount);typed=amount}
      if(elapsed>2850)showClip();
      else frame=requestAnimationFrame(type);
    }
    frame=requestAnimationFrame(type);
  };
  clip.onended=reset;
  return box;
}
document.querySelector('#detail').addEventListener('close',()=>endReveal?.());

(()=>{
  const dialog=document.querySelector('#recruiter');
  const find=s=>document.querySelector(s);
  function add(parent,tag,value){
    const el=document.createElement(tag);el.textContent=value;parent.append(el);return el;
  }
  function link(parent,original,title){
    const a=add(parent,'a',title);
    a.href=original.href;
    if(a.protocol==='https:'){a.target='_blank';a.rel='noopener'}
    return a;
  }
  find('.recruit-open').onclick=()=>{
    find('.brief-title p').textContent=find('.intro .role').textContent+' · '+find('.hero-foot .status').textContent;
    find('.brief-lead').textContent=find('.hero .lead').textContent;
    const contacts=find('.brief-links'),work=find('.brief-work'),skills=find('.brief-tech'),school=find('.brief-school');
    for(const el of [contacts,work,skills,school])el.replaceChildren();
    for(const a of document.querySelectorAll('.contact-links a'))link(contacts,a,a.textContent.trim());
    document.querySelectorAll('.gallery .project').forEach(project=>{
      const item=add(work,'article','');
      add(item,'h4',project.querySelector('h3').textContent.trim());
      add(item,'p',project.querySelector('.project-text [data-edit]').textContent);
      const links=add(item,'div','');
      project.querySelectorAll('.links a').forEach(a=>link(links,a,a.textContent.trim()||'Source code'));
    });
    document.querySelectorAll('.skills dt').forEach(dt=>{
      add(skills,'dt',dt.textContent);
      add(skills,'dd',Array.from(dt.nextElementSibling.querySelectorAll('li span'),el=>el.textContent).join(', '));
    });
    for(const field of ['Degree and branch','College','Affiliating university','College batch'])add(school,'p',find('[data-edit="'+field+'"]').textContent);
    dialog.showModal();dialog.scrollTop=0;
  };
  dialog.querySelector('button').onclick=()=>dialog.close();
})();

// Pendulum with angular momentum, damping and a fixed suspension point.
(()=>{
  const pivot=document.querySelector('.badge-pivot'),card=pivot.querySelector('button');
  const reduced=matchMedia('(prefers-reduced-motion: reduce)');
  let angle=0,velocity=0,drag=null,raf=0,last=0;
  let arc=.42;
  function resize(){
    const room=(pivot.parentElement.clientWidth-pivot.offsetWidth)/2-7;
    arc=Math.max(.06,Math.min(.42,room/Math.max(1,pivot.offsetHeight)));
  }
  new ResizeObserver(resize).observe(pivot.parentElement);
  const limit=n=>Math.max(-arc,Math.min(arc,n));
  function paint(){pivot.style.transform='rotate('+angle+'rad)'}
  function tick(now){
    const dt=Math.min(.032,(now-last)/1000);last=now;
    velocity+=(-33*Math.sin(angle)-3.45*velocity)*dt;
    angle=limit(angle+velocity*dt);
    if(Math.abs(angle)+Math.abs(velocity)<.003){angle=0;raf=0}
    else raf=requestAnimationFrame(tick);
    paint();
  }
  function release(){
    drag=null;cancelAnimationFrame(raf);
    if(reduced.matches){angle=velocity=0;paint();return}
    last=performance.now();raf=requestAnimationFrame(tick);
  }
  card.onpointerdown=e=>{
    if(!e.isPrimary||e.button!==0)return;
    cancelAnimationFrame(raf);
    drag={id:e.pointerId,x:e.clientX,start:angle,moved:false};
    velocity=0;last=performance.now();card.setPointerCapture(e.pointerId);
  };
  card.onpointermove=e=>{
    if(e.pointerId!==drag?.id)return;
    const now=performance.now(),delta=e.clientX-drag.x;
    const next=limit(drag.start-delta/275);
    velocity=Math.max(-1.5,Math.min(1.5,(next-angle)*1000/Math.max(10,now-last)));
    angle=next;last=now;paint();
    if(Math.abs(delta)>4)drag.moved=true;
  };
  card.onlostpointercapture=e=>{
    if(e.pointerId!==drag?.id)return;
    if(!drag.moved)velocity=1.6;
    else if(performance.now()-last>100)velocity=0;
    release();
  };
  card.onclick=e=>{if(!e.detail){velocity=1.6;release()}};
  card.onkeydown=e=>{
    if(['ArrowLeft','ArrowRight'].includes(e.key)){
      e.preventDefault();velocity=e.key==='ArrowLeft'?1.8:-1.8;release();
    }
  };
  reduced.addEventListener('change',release);
})();
