(()=>{
  const scene=document.querySelector('.mail-scene');
  const toys=document.createElement('div');
  toys.className='toys';
  toys.dataset.nature='';
  toys.setAttribute('aria-hidden','true');
  scene.prepend(toys);
  function toy(kind,x,y,w,i){
    const el=document.createElement('span');
    el.className=kind;
    el.style.cssText='--x:'+x+'%;--y:'+y+'%;--w:'+w+'%;--angle:'+(i%2?8:-24)+'deg;--phase:'+(-i*.73)+'s;--period:'+(3+i*.37)+'s';
    toys.append(el);
    return el;
  }
  [['HTML',13,13,12],['CSS',91,49,10],['React',7,78,13],['JavaScript',70,88,11],['GitHub',32,88,10]].forEach(([name,x,y,w],i)=>{
    const tile=toy('keycap'+(i===2||i===4?' round':''),x,y,w,i);
    for(let n=0;n<7;n++){
      const rim=document.createElement('i');
      rim.style.setProperty('--z',n*.22+'cqw');
      tile.append(rim);
    }
    const face=document.createElement('span');
    face.className='cap-face';face.append(technologyIcon(name));tile.append(face);
  });
  const fish=toy('puffer',84,14,25,1);
  fish.innerHTML=`<svg viewBox="0 0 140 100">
    <defs>
      <radialGradient id="puffGold" cx=".36" cy=".22" r=".79">
        <stop stop-color="var(--ink)"/><stop offset=".42" stop-color="var(--accent)"/>
        <stop offset=".85" stop-color="var(--accent)"/><stop offset="1" stop-color="var(--deep)"/>
      </radialGradient>
      <linearGradient id="puffFin" x2="0" y2="1"><stop stop-color="var(--ink)"/><stop offset=".55" stop-color="var(--accent)"/><stop offset="1" stop-color="var(--deep)"/></linearGradient>
    </defs>
    <g class="fins" fill="url(#puffFin)"><path d="M91 48Q143 10 135 42L130 69Q126 82 91 48"/><path d="M101 50l30-7m-30 7 29 6" fill="none" stroke="var(--deep)" opacity=".32"/></g>
    <g fill="url(#puffFin)">${Array.from({length:19},(_,i)=>'<path d="M51 14Q55 -8 59 5L65 16Z" transform="rotate('+(i*15-49)+' 57 50)"/>').join('')}</g>
    <ellipse cx="57" cy="50" rx="48" ry="42" fill="url(#puffGold)"/>
    <g fill="url(#puffFin)">${Array.from({length:12},(_,i)=>'<path d="M-4 4Q1 -10 3 0L5 4Z" transform="translate('+(52+(i%4)*12)+' '+(18+Math.floor(i/4)*12+i%3*3)+')"/>').join('')}</g>
    <ellipse cx="32" cy="38" rx="12" ry="14" fill="var(--deep)"/><circle cx="28" cy="33" r="4" fill="var(--ink)"/>
    <ellipse cx="12" cy="57" rx="11" ry="9" fill="url(#puffFin)"/><ellipse cx="9" cy="57" rx="5" ry="3" fill="var(--deep)"/>
    <path class="fins" d="M64 51Q90 46 92 68Q65 77 64 51" fill="url(#puffFin)"/>
  </svg>`;
  for(let i=0;i<3;i++)toy('bubble',67-i*2,13-i*1.6,2+i*.75,i+1);
  let visible=false;
  const jump=document.querySelector('#jump-toggle');
  function sync(){toys.classList.toggle('active',visible&&!document.hidden&&!jump.classList.contains('paused'))}
  new IntersectionObserver(([e])=>{visible=e.isIntersecting;sync()}).observe(scene);
  new MutationObserver(sync).observe(jump,{attributeFilter:['class']});
  document.addEventListener('visibilitychange',sync);
})();

// Short damped resonances and a spring return. No samples, network calls or music changes.
(()=>{
  const toggle=document.querySelector('#click-sounds');
  const Audio=window.AudioContext||window.webkitAudioContext;
  if(!Audio)return;
  let enabled=false,ctx;
  toggle.hidden=false;
  function click(){
    if(!enabled)return;
    ctx??=new Audio();
    if(ctx.state==='suspended')ctx.resume().catch(()=>{});
    const buffer=ctx.createBuffer(1,Math.ceil(ctx.sampleRate*.094),ctx.sampleRate);
    const out=buffer.getChannelData(0),pitch=.96+Math.random()*.08;
    for(const [delay,freq,power] of [[0,740,.14],[.038,1160,.065]]){
      for(let i=Math.ceil(delay*ctx.sampleRate);i<out.length;i++){
        const t=i/ctx.sampleRate-delay,a=t*pitch*freq*2*Math.PI;
        out[i]+=power*Math.min(1,t*2500)*((Math.random()-.5)*1.6*Math.exp(-420*t)+
          Math.sin(a)*Math.exp(-180*t)+.6*Math.sin(a*2.67)*Math.exp(-270*t)+.32*Math.sin(a*.41)*Math.exp(-105*t));
      }
    }
    const sound=ctx.createBufferSource();sound.buffer=buffer;sound.connect(ctx.destination);sound.start();
  }
  toggle.onclick=()=>{
    enabled=!enabled;toggle.setAttribute('aria-pressed',enabled);
    toggle.querySelector('span').textContent=enabled?'Clicks on':'Clicks off';
    click();
  };
  document.addEventListener('click',e=>{
    const target=e.target.closest('button,a,summary');
    if(e.isTrusted&&target&&target!==toggle)click();
  },true);
})();

// One canvas for the active footer icon. Touch and keyboard get a single volley.
(()=>{
  const dock=document.querySelector('.footer-dock'),footer=document.querySelector('#footer');
  const reduced=matchMedia('(prefers-reduced-motion: reduce)');
  let stop;
  function burst(target,repeat=false){
    stop?.();
    const now=performance.now();
    if(reduced.matches||footer.classList.contains('still'))return;
    const box=target.getBoundingClientRect(),base=footer.getBoundingClientRect();
    const canvas=document.createElement('canvas'),pen=canvas.getContext('2d');
    const ratio=Math.min(devicePixelRatio,2);
    canvas.width=260*ratio;canvas.height=220*ratio;
    canvas.dataset.nature='';canvas.className='dock-sparks';canvas.setAttribute('aria-hidden','true');
    canvas.style.cssText='width:260px;height:220px;position:absolute;z-index:2;pointer-events:none;left:'+(box.left+box.width/2-base.left-130)+'px;top:'+(box.top-base.top-220)+'px';
    footer.append(canvas);pen.scale(ratio,ratio);pen.lineCap='round';
    // Leave the hover label unobstructed.
    pen.beginPath();pen.rect(0,0,260,174);pen.clip();
    const style=getComputedStyle(footer);
    const palette=['--accent','--ink','--green','--text'].map(key=>style.getPropertyValue(key).trim()||style.color);
    const shade=style.getPropertyValue('--deep').trim();
    let sparks=[],frame,next=.48,side=1;
    stop=()=>{
      cancelAnimationFrame(frame);
      canvas.remove();
      stop=null;
    };
    function fire(x,y,delay,count,speed){
      for(let i=0;i<count;i++){
        const a=(i+Math.random()*.46)*2*Math.PI/count,v=speed*(.59+Math.random()*.58);
        sparks.push({x,y,delay,vx:Math.cos(a)*v,vy:Math.sin(a)*v,color:palette[i%4],life:.52+Math.random()*.35});
      }
    }
    fire(130,98,0,24,190);
    fire(66,61,.16,14,102);
    fire(198,97,.27,15,104);
    function paint(time){
      const age=(time-now)/1000;
      if(document.hidden||reduced.matches||footer.classList.contains('still'))return stop();
      if(repeat&&age>=next){
        side*=-1;
        fire(130+side*(18+Math.random()*32),74+Math.random()*42,age+.22,22,158);
        next=age+.31+Math.random()*.14;
      }
      sparks=sparks.filter(s=>age<s.delay+s.life);
      if(!sparks.length&&!repeat)return stop();
      pen.clearRect(0,0,260,220);
      const rocket=sparks.find(s=>s.delay>age);
      if(rocket){
        const u=Math.max(0,1-(rocket.delay-age)/.22);
        pen.strokeStyle=palette[0];pen.lineWidth=2;pen.globalAlpha=.9;
        pen.beginPath();
        for(const t of [Math.max(0,u-.15),u]){
          pen.lineTo(130+(rocket.x-130)*t,174+(rocket.y-174)*t*(2-t));
        }
        pen.stroke();
      }
      for(const s of sparks){
        const t=age-s.delay;
        if(t<0||t>s.life)continue;
        const progress=t/s.life;
        const d=(1-Math.exp(-2.1*t))/2.1,tail=Math.max(0,t-.29*(1-progress*.65)),b=(1-Math.exp(-2.1*tail))/2.1;
        const x=s.x+d*s.vx,y=s.y+d*s.vy+60*t*t;
        pen.strokeStyle=pen.fillStyle=s.color;
        pen.globalAlpha=1-progress**2.4;pen.lineWidth=3.6-progress*2.2;
        pen.beginPath();pen.moveTo(s.x+b*s.vx,s.y+b*s.vy+60*tail*tail);pen.lineTo(x,y);pen.shadowColor=shade;pen.shadowBlur=3;pen.strokeStyle=shade;pen.lineWidth+=1.6;pen.stroke();pen.shadowBlur=0;pen.lineWidth-=1.6;pen.strokeStyle=s.color;pen.stroke();
        pen.beginPath();pen.arc(x,y,2.35-progress,0,Math.PI*2);pen.fill();
      }
      frame=requestAnimationFrame(paint);
    }
    frame=requestAnimationFrame(paint);
  }
  document.addEventListener('visibilitychange',()=>{if(document.hidden)stop?.()});
  for(const control of dock.querySelectorAll('a,button')){
    control.addEventListener('pointerenter',e=>{if(e.pointerType!=='touch')burst(control,true)});
    control.addEventListener('pointerleave',e=>{if(e.pointerType!=='touch')stop?.()});
    control.addEventListener('pointercancel',()=>stop?.());
    control.addEventListener('pointerdown',e=>{if(e.pointerType==='touch')burst(control)});
    control.addEventListener('focus',()=>{if(!stop&&control.matches(':focus-visible'))burst(control)});
  }
})();
