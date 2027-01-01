function buildArchitecture(index) {
  const steps = [
    [
      ["Search","Students filter jobs and internships by location and skill."],
      ["Express","The Node.js server handles requests from the search page."],
      ["MongoDB","MongoDB stores the listings imported from employers and AICTE."]
    ],[
      ["Web / App","A shared post link identifies the post by ID on the web and in the Capacitor app."],
      ["Express","Both clients use the same API. The server checks the author’s privacy settings before sharing a post."],
      ["MongoDB","The API uses MongoDB to look up the requested post."]
    ],[
      ["Booking","The visitor picks a time in the JavaScript booking interface."],
      ["Express","The browser submits the selected time to the Node.js server."],
      ["Slot check","The server checks availability again. When rescheduling, it excludes the current appointment."]
    ]
  ][index];
  const paths=["M3 4h18v14H3zM3 8h18M9 21h6M12 18v3","M3 4h18v6H3zM3 14h18v6H3zM6 7h2M6 17h2",
    index===2?"M3 5h18v16H3zM3 10h18M8 3v4M16 3v4M8 15l3 3 5-5":"M4 6a8 3 0 1 0 16 0 8 3 0 1 0-16 0v12a8 3 0 0 0 16 0V6M4 12a8 3 0 0 0 16 0"];
  const box=document.createElement("div");
  box.className="architecture";
  box.innerHTML='<strong>Project architecture</strong><div></div><p aria-live="polite"></p>';
  const row=box.querySelector("div");
  function choose(i){
    Array.from(row.children).forEach((button,j)=>button.setAttribute("aria-pressed",i===j));
    box.lastElementChild.textContent=steps[i][1];
    row.classList.toggle("flow-b");
  }
  steps.forEach(([name],i)=>{
    const button=document.createElement("button");
    button.type="button";
    button.innerHTML='<svg aria-hidden="true" viewBox="0 0 24 24"><path d="'+paths[i]+'"/></svg>'+name;
    button.onclick=()=>choose(i);
    row.append(button);
  });
  choose(0);
  return box;
}

(()=>{
  const cv=document.querySelector("#cv"), page=cv.querySelector(".cv-page");
  const [close,minus,fit,plus]=cv.querySelectorAll("button");
  let scale=100;
  function zoom(value){
    scale=value;
    page.firstElementChild.style.width=value+"%";
    fit.textContent=value+"%";
    minus.disabled=value<=100;
    plus.disabled=value>=300;
    if(value===100) page.scrollLeft=0;
  }
  minus.onclick=()=>zoom(scale-25);
  plus.onclick=()=>zoom(scale+25);
  fit.onclick=()=>zoom(100);
  close.onclick=()=>cv.close();
  const selector='a[href$="Ritesh-Prasad-Resume.pdf"]:not(#cv a)';
  document.querySelectorAll(selector).forEach(a=>{
    a.setAttribute("aria-haspopup","dialog");
    a.setAttribute("aria-label","View résumé");
  });
  document.addEventListener("click",e=>{
    const link=e.target.closest(selector);
    if(!link||e.ctrlKey||e.metaKey||e.shiftKey||e.altKey) return;
    e.preventDefault();
    zoom(100);
    cv.showModal();
    page.scrollTop=0;
  });

  const footer=document.querySelector("#footer"),select=footer.querySelector("select");
  const canvas=footer.querySelector("canvas"),ctx=canvas.getContext("2d");
  const motion=matchMedia("(prefers-reduced-motion: reduce)");
  let frame,last,time=0,width,height,particles=[];
  function resize(){
    width=footer.clientWidth;
    height=footer.clientHeight;
    const ratio=Math.min(devicePixelRatio,2);
    canvas.width=width*ratio;
    canvas.height=height*ratio;
    ctx.setTransform(ratio,0,0,ratio,0,0);
    particles=Array.from({length:Math.ceil(width*.32)},()=>({
      x:Math.random()*width,y:Math.random()*height,z:.35+.65*Math.random()
    }));
    refresh();
  }
  function draw(now){
    const dt=Math.min(.05,(now-last)/1000);
    last=now;
    time+=dt;
    const snow=select.value==="Snow";
    ctx.clearRect(0,0,width,height);
    ctx.lineWidth=1;
    for(const p of particles){
      p.y=(p.y+dt*p.z*(snow?68:620))%height;
      p.x=(width+p.x+dt*(snow?16+14*Math.sin(time+p.z*10):-110)*p.z)%width;
      ctx.globalAlpha=p.z*(snow?.86:.58)*Math.min(1,p.y/height*2);
      ctx.beginPath();
      if(snow) ctx.arc(p.x,p.y,2*p.z,0,Math.PI*2);
      else {ctx.moveTo(p.x,p.y);ctx.lineTo(p.x-3*p.z,p.y+17*p.z)}
      if(snow) ctx.fill(); else ctx.stroke();
    }
    if(select.value==="Storm" && time%9<1.6){
      ctx.globalAlpha=.75*Math.sin(Math.PI*(time%9)/1.6);
      ctx.lineWidth=1.8;
      ctx.beginPath();
      ctx.moveTo(width*.8,0);
      for(const [x,y] of [[.73,.16],[.76,.15],[.7,.31],[.72,.29],[.65,.51]]) ctx.lineTo(width*x,height*y);
      ctx.moveTo(width*.7,height*.31);
      ctx.lineTo(width*.66,height*.33);
      ctx.lineTo(width*.62,height*.41);
      ctx.stroke();
    }
    if(!footer.classList.contains("still")&&!motion.matches) frame=requestAnimationFrame(draw);
  }
  function refresh(){
    cancelAnimationFrame(frame);
    footer.dataset.weather=select.value;
    ctx.clearRect(0,0,width,height);
    if(!width||document.hidden||!footer.classList.contains("on-screen")||["Clouds","Clear"].includes(select.value)) return;
    ctx.strokeStyle=ctx.fillStyle=getComputedStyle(footer).getPropertyValue("--ink").trim();
    last=performance.now();
    draw(last);
  }
  select.onchange=()=>{time=.6;refresh()};
  new ResizeObserver(resize).observe(footer);
  new MutationObserver(refresh).observe(footer,{attributes:true,attributeFilter:["class"]});
  motion.addEventListener("change",refresh);
  document.addEventListener("visibilitychange",refresh);
})();

// Fly the original crest into the actual header at the curtain cue.
(()=>{
  const intro=document.querySelector(".opening");
  if(!intro.hidden){
    const mark=intro.querySelector(".monogram");
    const brand=document.querySelector(".brand .monogram");
    intro.addEventListener("animationstart",event=>{
      if(event.animationName!=="open-cover" || intro.hidden || intro.classList.contains("landing")) return;
      const a=mark.getBoundingClientRect(),b=brand.getBoundingClientRect();
      if(!a.width || !b.width) return;
      const x=b.left-a.left+(b.width-a.width)/2,y=b.top-a.top+(b.height-a.height)/2;
      intro.classList.add("landing");
      mark.animate([
        {transform:"none"},
        {transform:"translate("+x*.48+"px,"+y*.78+"px) scale(.86)",offset:.48},
        {transform:"translate("+x+"px,"+y+"px) scale("+b.width/a.width+","+b.height/a.height+")"}
      ],{duration:790,easing:"cubic-bezier(.53,.03,.23,1)",fill:"forwards"});
    });
  }

  // A repeatable star field stays clear of the signature and follows the landscape pause control.
  const stars=document.querySelector(".starlight");
  let seed=941;
  const random=()=>((seed=seed*16807%2147483647)/2147483647);
  const dots=[];
  for(let i=0;i<185;i++){
    const x=random()*100,y=random()*100;
    if(x>19&&x<81&&y>18&&y<67)continue;
    dots.push(x.toFixed(2)+"cqw "+y.toFixed(2)+"cqh "+(i%8===0?"2px .65px":"0 0"));
  }
  stars.style.setProperty("--stars",dots.join(","));
})();

// Keep a single silent preview active. A tap or keyboard action also works without hover.
(()=>{
  const hover=matchMedia("(hover:hover) and (pointer:fine) and (prefers-reduced-motion:no-preference)");
  let stopActive;
  for(const frame of document.querySelectorAll(".demo-frame")){
    const video=frame.querySelector("video"),toggle=frame.querySelector(".clip-toggle");
    const label=toggle.querySelector("span"),icon=toggle.querySelector("path");
    let active=false;
    function update(playing){
      active=playing;
      frame.classList.toggle("playing",playing);
      toggle.setAttribute("aria-label",(playing?"Stop ":"Play ")+toggle.dataset.title+" preview");
      label.textContent=playing?"Stop":"Preview";
      icon.setAttribute("d",playing?"M5 5h10v10H5z":"M6 4l10 6-10 6Z");
    }
    function stop(){
      if(!active)return;
      video.pause();
      update(false);
      if(stopActive===stop)stopActive=null;
    }
    function play(){
      if(active)return;
      stopActive?.();
      stopActive=stop;
      video.muted=true;
      video.currentTime=0;
      update(true);
      video.play().catch(error=>{if(error.name!=="AbortError")stop()});
    }
    let timer;
    function cancel(){clearTimeout(timer);stop()}
    frame.addEventListener("pointerenter",e=>{
      if(hover.matches && e.pointerType==="mouse" && !toggle.matches(":hover") && !frame.closest('.scanning'))timer=setTimeout(play,300);
    });
    frame.addEventListener("scanchange",cancel);
    frame.addEventListener("pointerleave",()=>{if(hover.matches)cancel()});
    toggle.addEventListener("click",()=>{clearTimeout(timer);active?stop():play()});
    frame.querySelector(".preview").addEventListener("click",cancel);
    video.addEventListener("ended",stop);
    video.addEventListener("error",()=>{stop();toggle.hidden=true});
    hover.addEventListener("change",cancel);
    if("IntersectionObserver" in window)new IntersectionObserver(([entry])=>{
      if(!entry.isIntersecting)cancel();
    }).observe(frame);
    document.addEventListener("visibilitychange",()=>{if(document.hidden)cancel()});
  }
})();
