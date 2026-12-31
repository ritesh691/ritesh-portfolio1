(() => {
  const hero=document.querySelector(".hero");
  const sky=hero.querySelector(".constellation");
  const ctx=sky.getContext("2d");
  const pause=hero.querySelector("#hero-motion");
  const name=hero.querySelector("#name");
  const splash=document.querySelector(".opening");
  let w,h,points=[],visible=false,paused=false,frame=0,last=0,elapsed=0;
  let pointer=null, decoded=false, timer;
  function layout(){
    w=hero.clientWidth; h=hero.clientHeight;
    const density=Math.min(devicePixelRatio,2);
    sky.width=w*density; sky.height=h*density;
    ctx.setTransform(density,0,0,density,0,0);
    points=Array.from({length:Math.round(Math.min(85,w*h/12800+9))},()=>({
      x:Math.random()*w*.75,y:Math.random()*h,phase:Math.random()*6.28,size:.7+Math.random()*1.45
    }));
    if(!reducedMotion.matches) draw();
  }
  function draw(){
    const t=elapsed/1000;
    const colors=getComputedStyle(hero);
    const accent=colors.getPropertyValue("--accent");
    ctx.clearRect(0,0,w,h);
    ctx.strokeStyle=accent;
    ctx.fillStyle=accent;
    for(const p of points){
      p.u=p.x+Math.cos(t*.33+p.phase)*21;
      p.v=p.y+Math.sin(t*.47+p.phase)*17;
      if(pointer){
        const dx=p.u-pointer.x,dy=p.v-pointer.y;
        const repel=Math.max(0,1-Math.hypot(dx,dy)/135)*1.3;
        p.u+=dx*repel; p.v+=dy*repel;
      }
    }
    const radius=w>760?142:95;
    points.forEach((p,i)=>{
      for(let j=0;j<i;j++){
        const q=points[j],d=Math.hypot(p.u-q.u,p.v-q.v);
        if(d>=radius) continue;
        ctx.globalAlpha=.34*(1-d/radius);
        ctx.beginPath();ctx.moveTo(p.u,p.v);ctx.lineTo(q.u,q.v);ctx.stroke();
      }
      ctx.globalAlpha=.46+.25*Math.sin(t*1.8+p.phase);
      ctx.beginPath();ctx.arc(p.u,p.v,p.size,0,Math.PI*2);ctx.fill();
    });
  }
  function tick(now){
    if(now-last>=32){
      elapsed+=Math.min(now-last,60);last=now;
      draw();
    }
    frame=requestAnimationFrame(tick);
  }
  function decode(){
    if(decoded || reducedMotion.matches || !visible || !splash.hidden || paused) return;
    decoded=true;
    const lines=[...name.querySelectorAll(":scope > span,:scope > em")];
    const glyphs="01{}<>+*/";
    let step=0;
    function reveal(){
      step++;
      lines.forEach((line,index)=>{
        const text=line.textContent;
        const n=Math.max(0,step-index*3);
        if(n>=text.length || paused || reducedMotion.matches) line.removeAttribute("data-decode");
        else line.dataset.decode=text.slice(0,n)+Array.from(text.slice(n),()=>glyphs[Math.floor(Math.random()*glyphs.length)]).join("");
      });
      if(step<10 && !paused && !reducedMotion.matches) timer=setTimeout(reveal,85);
    }
    reveal();
  }
  function sync(){
    cancelAnimationFrame(frame);
    pause.hidden=reducedMotion.matches;
    pause.classList.toggle("paused",paused);
    pause.title=(paused?"Resume":"Pause")+" background animation";
    pause.setAttribute("aria-label",pause.title);
    if(!visible || paused || document.hidden || reducedMotion.matches || !splash.hidden){
      clearTimeout(timer);
      name.querySelectorAll("[data-decode]").forEach(el=>el.removeAttribute("data-decode"));
      return;
    }
    decode();frame=requestAnimationFrame(tick);
  }
  hero.addEventListener("pointermove",e=>{
    const box=hero.getBoundingClientRect();
    pointer={x:e.clientX-box.left,y:e.clientY-box.top};
  });
  hero.addEventListener("pointerleave",()=>pointer=null);
  pause.onclick=()=>{paused=!paused;sync()};
  new ResizeObserver(layout).observe(hero);
  new IntersectionObserver(([entry])=>{visible=entry.isIntersecting;sync()}).observe(hero);
  new MutationObserver(sync).observe(splash,{attributeFilter:["hidden"]});
  reducedMotion.addEventListener("change",sync);
  document.addEventListener("visibilitychange",sync);
})();

// Two short, jagged arcs chase each other around the rounded project frame.
for(const project of document.querySelectorAll(".gallery .project")){
  let edge,frame,last;
  function stop(){
    cancelAnimationFrame(frame);
    edge?.remove();edge=null;
  }
  function start(){
    if(edge || reducedMotion.matches) return;
    const ns="http://www.w3.org/2000/svg";
    edge=document.createElementNS(ns,"svg");
    edge.classList.add("electric-edge");edge.setAttribute("aria-hidden","true");
    const w=project.offsetWidth,h=project.offsetHeight;
    const outline=document.createElementNS(ns,"rect");
    for(const [key,value] of Object.entries({x:7,y:7,width:w,height:h,rx:16,stroke:"none"}))outline.setAttribute(key,value);
    edge.append(outline);
    const strokes=[0,1].map(()=>edge.appendChild(document.createElementNS(ns,"path")));
    project.append(edge);
    const length=outline.getTotalLength();
    last=0;
    function travel(time){
      if(time-last>=48){
        last=time;
        strokes.forEach((arc,i)=>{
          let path="";
          for(let k=0;k<=46;k++){
            const p=outline.getPointAtLength((time*.59+length*i/2+k*4)%length);
            const jitter=Math.sin(k*Math.PI/46)*6;
            path+=(k?"L":"M")+(p.x+(Math.random()-.5)*jitter)+" "+(p.y+(Math.random()-.5)*jitter);
          }
          arc.setAttribute("d",path);
        });
      }
      frame=requestAnimationFrame(travel);
    }
    frame=requestAnimationFrame(travel);
  }
  project.addEventListener("pointerenter",e=>{if(e.pointerType==="mouse")start()});
  project.addEventListener("pointerleave",()=>{
    if(!project.querySelector(":focus-visible"))stop();
  });
  project.addEventListener("focusin",e=>{if(e.target.matches(":focus-visible"))start()});
  project.addEventListener("focusout",()=>{
    if(!project.matches(":hover"))stop();
  });
  reducedMotion.addEventListener("change",stop);
  window.addEventListener("blur",stop);
}

// Only connect audio once the browser has unlocked a running audio context.
(() => {
  const audio=document.querySelector("#portfolio-music");
  const toggle=document.querySelector("#music-toggle");
  if(!window.AudioContext || location.protocol==="file:") return;
  const meter=document.createElement("span");
  meter.className="meter";meter.hidden=true;meter.setAttribute("aria-hidden","true");
  toggle.append(meter);
  const bars=Array.from({length:5},()=>meter.appendChild(document.createElement("i")));
  let context,analyser,levels,frame,last=0;
  function stop(){
    cancelAnimationFrame(frame);
    meter.hidden=true;
  }
  function paint(now){
    if(audio.paused || document.hidden || reducedMotion.matches || context.state!=="running")return stop();
    if(now-last>=32){
      last=now;
      analyser.getByteFrequencyData(levels);
      const bands=[1,4,9,22,48,120];
      bars.forEach((bar,i)=>{
        let peak=0;
        for(let j=bands[i];j<bands[i+1];j++)peak=Math.max(peak,levels[j]);
        bar.style.transform="scaleY("+Math.max(.09,peak/255)+")";
      });
      meter.hidden=false;
    }
    frame=requestAnimationFrame(paint);
  }
  async function sync(){
    stop();
    if(audio.paused || document.hidden || reducedMotion.matches)return;
    try{
      if(!context){
        context=new AudioContext();
        context.addEventListener("statechange",()=>{if(context.state==="running")sync()});
      }
      if(context.state!=="running"){
        await context.resume();
        if(context.state!=="running" || audio.paused || reducedMotion.matches)return;
      }
      if(!analyser){
        const node=context.createAnalyser();
        node.fftSize=512;node.smoothingTimeConstant=.68;
        levels=new Uint8Array(node.frequencyBinCount);
        const source=context.createMediaElementSource(audio);
        source.connect(node);
        node.connect(context.destination);
        analyser=node;
      }
      cancelAnimationFrame(frame);
      frame=requestAnimationFrame(paint);
    }catch{stop()}
  }
  audio.addEventListener("playing",sync);
  for(const event of ["pause","ended","waiting","error"])audio.addEventListener(event,stop);
  document.addEventListener("visibilitychange",sync);
  reducedMotion.addEventListener("change",sync);
  document.addEventListener("pointerdown",()=>{if(context?.state==="suspended")context.resume().catch(()=>{})});
  if(!audio.paused)sync();
})();

// Reveal only images and decorative details, keeping captions and links accessible.
(() => {
  const flight=document.querySelector(".flight");
  const route=flight.querySelector(".flight-route");
  const plane=flight.querySelector(".paper-plane");
  const length=route.getTotalLength();
  let flying=0;
  function land(){
    cancelAnimationFrame(flying);
    flying=0;
    plane.setAttribute("transform","translate(462 24) rotate(-40)");
  }
  function launch(){
    if(flying || reducedMotion.matches) return;
    const start=performance.now();
    function move(now){
      const t=Math.min(1,(now-start)/2450);
      const d=length*t*(2-t);
      const point=route.getPointAtLength(d);
      const next=route.getPointAtLength(Math.min(length,d+3));
      const angle=Math.atan2(next.y-point.y,next.x-point.x)*180/Math.PI;
      if(t>=1)return land();
      plane.setAttribute("transform","translate("+point.x+" "+point.y+") rotate("+angle+")");
      flying=requestAnimationFrame(move);
    }
    flying=requestAnimationFrame(move);
  }
  reducedMotion.addEventListener("change",land);
  const mail=document.querySelector(".compose-email");
  mail.addEventListener("pointerenter",launch);
  mail.addEventListener("focus",launch);
  for(const preview of document.querySelectorAll(".gallery .preview")){
    const prop=preview.matches(".bridge")?"--reveal":"--detail-x";
    preview.addEventListener("pointermove",event=>{
      if(event.pointerType!=="mouse")return;
      const box=preview.getBoundingClientRect();
      const fraction=(event.clientX-box.left)/box.width;
      preview.style.setProperty(prop,Math.min(100,Math.max(0,(fraction-.08)*150))+"%");
    });
    preview.addEventListener("pointerleave",()=>preview.style.removeProperty(prop));
  }
  if(!window.IntersectionObserver)return;
  const arrivals=new IntersectionObserver(entries=>{
    for(const entry of entries){
      const el=entry.target;
      if(!entry.isIntersecting)continue;
      if(el===flight){launch();continue;}
      arrivals.unobserve(el);
      if(reducedMotion.matches)continue;
      if(el.matches("h2"))el.classList.add("ink-stroke");
      else if(el.matches(".preview,.certificate-frame")){
        el.classList.add("shine-in");
        setTimeout(()=>el.classList.remove("shine-in"),1200);
      }
      else glide(el,[{clipPath:"inset(0 100% 0 0)"},{clipPath:"inset(0 0% 0 0)"}],890);
    }
  },{threshold:.2});
  document.querySelectorAll("main h2:not(.role),.campus img,.hack-photo img,.gallery .preview,.certificate-frame,.flight").forEach(el=>arrivals.observe(el));
})();
