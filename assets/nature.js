(()=>{
  const reduced=matchMedia('(prefers-reduced-motion: reduce)');
  const $=s=>document.querySelector(s);
  const all=s=>[...document.querySelectorAll(s)];
  function layer(parent,name,tag='span'){
    const el=document.createElement(tag);
    el.dataset.nature='';
    el.className=name;
    el.setAttribute('aria-hidden','true');
    parent.append(el);
    return el;
  }
  function once(elements,fn,threshold=.25){
    const observer=new IntersectionObserver(entries=>{
      for(const entry of entries)if(entry.isIntersecting&&entry.intersectionRatio>=threshold){
        observer.unobserve(entry.target);
        if(!reduced.matches)fn(entry.target);
      }
    },{threshold});
    elements.forEach(el=>observer.observe(el));
  }
  function place(el,x,y){
    el.style.left=x+'px';el.style.top=y+'px';
  }

  const hero=$('.hero'),pause=$('#hero-motion'),rays=layer(hero,'sun-shafts');
  let lastRing=0;
  function ripple(event){
    const now=performance.now();
    if(reduced.matches||pause.classList.contains('paused')||now-lastRing<190||event.target.closest('button,a'))return;
    const r=hero.getBoundingClientRect(),x=event.clientX-r.left,y=event.clientY-r.top;
    if(x>r.width*.58&&y<r.height*.72)return;
    lastRing=now;
    const ring=layer(hero,'water-ring');
    place(ring,x,y);
    setTimeout(()=>ring.remove(),1550);
  }
  hero.addEventListener('pointermove',ripple,{passive:true});
  hero.addEventListener('pointerdown',ripple,{passive:true});
  function syncRays(){
    const paused=pause.classList.contains('paused')||!hero.classList.contains('lit-sky');
    rays.style.animationPlayState=paused?'paused':'running';
    if(paused)all('.water-ring').forEach(r=>r.remove());
  }
  new IntersectionObserver(([e])=>{hero.classList.toggle('lit-sky',e.isIntersecting);syncRays()}).observe(hero);
  new MutationObserver(syncRays).observe(pause,{attributeFilter:['class']});

  // Sample just the letters under the pointer. The real heading stays selectable.
  let lastBurst=-Infinity;
  function scatter(event){
    const h=event.currentTarget;
    if(reduced.matches||performance.now()-lastBurst<1050||h.classList.contains('scattering'))return;
    const rect=h.getBoundingClientRect(),x=event.clientX-rect.left,y=event.clientY-rect.top;
    const canvas=document.createElement('canvas'),ctx=canvas.getContext('2d',{willReadFrequently:true});
    canvas.width=canvas.height=256;
    const walker=document.createTreeWalker(h,NodeFilter.SHOW_TEXT);
    for(let n=walker.nextNode();n;n=walker.nextNode()){
      if(n.parentElement.closest('[aria-hidden=true],.fluid-ink'))continue;
      const range=document.createRange();range.selectNodeContents(n);
      const b=range.getBoundingClientRect(),font=getComputedStyle(n.parentElement);
      ctx.font=font.fontStyle+' '+font.fontWeight+' '+font.fontSize+' '+font.fontFamily;
      ctx.textBaseline='middle';ctx.fillStyle=font.color;
      ctx.fillText(n.textContent,128+b.left-event.clientX,128+b.top+b.height/2-event.clientY);
    }
    const data=ctx.getImageData(0,0,256,256).data,points=[];
    for(let i=-36;i<=36;i+=2)for(let j=-36;j<=36;j+=2){
      const k=((128+j)*256+i+128)*4;
      if(data[k+3]<80||Math.hypot(i,j)>36)continue;
      const a=Math.atan2(j,i)+Math.random()-.5,d=14+Math.random()*65;
      points.push([i,j,Math.cos(a)*d,Math.sin(a)*d,'rgb('+data[k]+','+data[k+1]+','+data[k+2]+')']);
    }
    if(!points.length)return;
    lastBurst=performance.now();
    const dust=layer(h.parentElement,'letter-dust','canvas');
    dust.width=dust.height=256;
    const bounds=dust.offsetParent.getBoundingClientRect();
    place(dust,event.clientX-bounds.left-128,event.clientY-bounds.top-128);
    const pen=dust.getContext('2d');
    h.style.setProperty('--burst-x',x+'px');h.style.setProperty('--burst-y',y+'px');h.classList.add('scattering');
    const start=performance.now();
    function draw(now){
      const t=Math.max(0,(now-start)/850);
      if(t>=1||reduced.matches){
        dust.remove();h.classList.remove('scattering');
        for(const key of ['--hole','--burst-x','--burst-y'])h.style.removeProperty(key);
        return;
      }
      const p=Math.sin(Math.PI*t)**2;
      h.style.setProperty('--hole',p*27+'px');
      pen.clearRect(0,0,256,256);pen.globalAlpha=Math.min(1,p*6);
      for(const [u,v,dx,dy,color] of points){
        pen.fillStyle=color;pen.fillRect(128+u+p*dx,128+v+p*dy,1.7,1.7);
      }
      requestAnimationFrame(draw);
    }
    requestAnimationFrame(draw);
  }
  for(const heading of all('main section h2:not(.role)')){
    heading.addEventListener('pointermove',scatter,{passive:true});
    heading.addEventListener('pointerdown',scatter,{passive:true});
  }

  // Two hinged halves of the existing screenshot rejoin before interaction.
  once(all('.gallery .preview'),preview=>{
    const original=preview.querySelector('.artwork');
    const leaf=original.cloneNode(true);
    leaf.dataset.nature='';leaf.setAttribute('aria-hidden','true');leaf.classList.add('fold-leaf');
    original.after(leaf);preview.classList.add('folding');
    function finish(){
      preview.classList.remove('folding');leaf.remove();
      for(const kind of ['focus','pointerenter','pointerdown'])preview.removeEventListener(kind,finish);
    }
    for(const kind of ['focus','pointerenter','pointerdown'])preview.addEventListener(kind,finish);
    setTimeout(finish,870);
  });

  const seams=all('#skills,#education,#hackathons').map(section=>{
    section.classList.add('fold-host');
    return layer(section,'paper-curl');
  });
  let pageFrame=0;
  function turn(){
    pageFrame=0;
    for(const seam of seams){
      const top=seam.parentElement.getBoundingClientRect().top;
      const t=Math.max(0,Math.min(1,(innerHeight-top)/(innerHeight*.62)));
      const f=Math.sin(t*Math.PI);
      seam.style.scale=String(f<.001?0:f);
      seam.style.transform='perspective(480px) rotate3d(1,1,0,'+(t-.5)*155+'deg)';
    }
  }
  function schedule(){if(!pageFrame&&!reduced.matches)pageFrame=requestAnimationFrame(turn)}
  addEventListener('scroll',schedule,{passive:true});addEventListener('resize',schedule);schedule();

  // Overlapping ink blooms uncover the unmodified image.
  const photos=all('.campus img,.hack-photo img,.certificate-frame img');
  once(photos,img=>{
    const blooms=[[22,46,1],[55,30,.86],[80,66,.95],[41,77,.77],[94,15,.55],[4,90,.6]];
    const start=performance.now();
    img.classList.add('ink-wash');
    function paint(now){
      const t=(now-start)/1100;
      if(t>=1||reduced.matches||img.parentElement.matches(':focus-within,:hover')){
        img.classList.remove('ink-wash');img.style.removeProperty('mask-image');return;
      }
      img.style.maskImage=blooms.map(([x,y,s],i)=>{
        const r= Math.max(0,1-(1-Math.max(0,t-i*.046))**2)*s*87;
        return 'radial-gradient(ellipse '+(r+.1)+'% '+(1.4*r+.1)+'% at '+x+'% '+y+'%,black 42%,transparent 78%)';
      }).join(',');
      requestAnimationFrame(paint);
    }
    requestAnimationFrame(paint);
  },.12);
  for(const photo of all('.campus,.hack-photo a')){
    const img=photo.querySelector('img');
    let lens;
    function clear(){lens?.remove();lens=null}
    function glass(e){
      if(reduced.matches||!img.naturalWidth)return;
      const b=img.getBoundingClientRect(),host=photo.getBoundingClientRect();
      const radius=Math.min(68,b.width*.2,b.height*.31),x=e.clientX-b.left,y=e.clientY-b.top;
      if(!lens)lens=layer(photo,'glass-detail');
      place(lens,e.clientX-host.left-photo.clientLeft-radius,e.clientY-host.top-photo.clientTop-radius);
      const scale=1.55*Math.max(b.width/img.naturalWidth,b.height/img.naturalHeight);
      const w=img.naturalWidth*scale,h=img.naturalHeight*scale;
      const [u,v]=getComputedStyle(img).objectPosition.split(' ').map(n=>parseFloat(n)/100);
      Object.assign(lens.style,{width:2*radius+'px',height:2*radius+'px',
        backgroundImage:'url("'+img.currentSrc+'")',backgroundSize:w+'px '+h+'px',
        backgroundPosition:(radius-x*1.55+(b.width*1.55-w)*u)+'px '+(radius-y*1.55+(b.height*1.55-h)*v)+'px'});
    }
    photo.addEventListener('pointermove',glass,{passive:true});
    photo.addEventListener('pointerdown',glass,{passive:true});
    for(const event of ['pointerleave','pointerup','pointercancel'])photo.addEventListener(event,clear);
    reduced.addEventListener('change',clear);
  }
  // Fly to the last text fragment, perch briefly, then lift away.
  once(all('#about-heading,#journey-heading,#expo-title'),heading=>{
    const range=document.createRange();range.selectNodeContents(heading);
    const rect=range.getBoundingClientRect(),parent=heading.parentElement;
    const moth=layer(parent,'gold-moth');
    const wing='<svg viewBox="0 0 20 32"><path d="M19 19C-2 16-3-6 9 4Q17 8 19 19M19 19C-6 12 10 42 19 19" fill="currentColor"/><path d="M18 18Q12 10 5 7M18 19L10 23M18 18L5 12" stroke="var(--paper)"/><circle cx="7" cy="8" r="2" fill="var(--paper)"/></svg>';
    moth.innerHTML=wing+wing;
    const origin=moth.offsetParent.getBoundingClientRect();
    place(moth,Math.min(innerWidth-50,rect.right-35)-origin.left,rect.top-origin.top-16);
    const d=Math.min(210,Math.max(60,rect.right*.44));
    const fly=moth.animate([
      {translate:-d+'px 70px',rotate:'-32deg',opacity:0},
      {translate:-d*.66+'px -40px',rotate:'24deg',opacity:1,offset:.18},
      {translate:'-32px -15px',rotate:'-20deg',opacity:1,offset:.3},
      {translate:'0px 0px',rotate:'10deg',opacity:1,offset:.4},
      {translate:'0px 0px',rotate:'10deg',opacity:1,offset:.72},
      {translate:'-42px -60px',rotate:'-24deg',opacity:1,offset:.86},
      {translate:-d+'px -88px',rotate:'-8deg',opacity:0}
    ],{duration:4500,easing:'ease-in-out'});
    fly.onfinish=()=>moth.remove();
  },.65);

  const footer=$('#footer'),sky=footer.querySelector('.sky-motion');
  const lights=layer(sky,'aurora-field','canvas'),flies=layer(sky,'firefly-field','canvas');
  const glow=lights.getContext('2d'),bugs=flies.getContext('2d');
  const seeds=Array.from({length:54},()=>[Math.random(),Math.random(),Math.random()*6.28,.6+Math.random()*1.4]);
  let clock=0,previous=0,frame=0,accent,blue;
  function size(){
    for(const c of [lights,flies]){
      c.width=Math.max(1,Math.min(1250,c.clientWidth));
      c.height=Math.max(1,Math.round(c.clientHeight*c.width/Math.max(c.clientWidth,1)));
    }
    colour();
  }
  function colour(){
    const palette=getComputedStyle(footer);
    accent=palette.getPropertyValue('--accent').trim();
    blue=getComputedStyle(hero).getPropertyValue('--mist').trim()||accent;
    if(!reduced.matches)paintNight();
  }
  function paintNight(){
    const w=lights.width,h=lights.height,t=clock;
    glow.clearRect(0,0,w,h);
    if(!['Rain','Storm'].includes(footer.dataset.weather)){
      for(let k=0;k<2;k++){
        const band=glow.createLinearGradient(0,0,0,h*.46);
        band.addColorStop(0,'transparent');band.addColorStop(.78,k?accent:blue);
        band.addColorStop(.9,k?accent:blue);band.addColorStop(1,'transparent');
        glow.fillStyle=band;
        for(let x=0;x<w+h*.1;x+=2){
          const u=x/w;
          const y=h*(.04+.18*k+.13*Math.sin(u*6+t*.24+k)+.06*Math.sin(u*11-t*.31+2*k)+.018*Math.cos(32*u+t*.36));
          glow.globalAlpha=(k?.15:.87)*(.66+.16*Math.sin(u*140+t)+.18*Math.cos(u*261+t*.6))*(.88-.46*Math.sin(Math.PI*u));
          glow.setTransform(1,0,-.19,1,x,y);
          glow.fillRect(0,0,2.5,h*.46);
        }
        glow.resetTransform();
      }
    }
    const fw=flies.width,fh=flies.height;
    bugs.clearRect(0,0,fw,fh);
    bugs.fillStyle=accent;bugs.shadowColor=accent;
    for(const [a,b,p,r] of seeds.slice(0,Math.min(54,Math.ceil(fw/23)))){
      const x=fw*a+Math.sin(t*.49+p)*26+Math.sin(t*.8+b*12)*9;
      const y=fh*(.14+b*.63)+Math.cos(t*.65+p)*16;
      const f=(1+Math.sin(p+t*(.75+b)))/2;
      bugs.globalAlpha=f*.22;bugs.shadowBlur=9;
      bugs.beginPath();bugs.arc(x,y,r*3,0,Math.PI*2);bugs.fill();
      bugs.globalAlpha=f;bugs.shadowBlur=5;
      bugs.beginPath();bugs.arc(x,y,r,0,Math.PI*2);bugs.fill();
    }
  }
  function animate(now){
    if(now-previous>=40){
      clock+=Math.min(.1,(now-previous)/1000);
      previous=now;paintNight();
    }
    frame=requestAnimationFrame(animate);
  }
  function sync(){
    cancelAnimationFrame(frame);
    if(document.hidden||reduced.matches||!footer.classList.contains('on-screen')||footer.classList.contains('still'))return;
    previous=performance.now();frame=requestAnimationFrame(animate);
  }
  new ResizeObserver(size).observe(footer);
  new MutationObserver(sync).observe(footer,{attributeFilter:['class']});
  new MutationObserver(colour).observe(document.documentElement,{attributeFilter:['data-theme']});
  document.addEventListener('visibilitychange',sync);
  reduced.addEventListener('change',()=>{schedule();sync();syncRays()});
  size();sync();
})();
