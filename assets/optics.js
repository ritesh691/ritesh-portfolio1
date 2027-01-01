(()=>{
  const reduce=matchMedia('(prefers-reduced-motion: reduce)');
  const ns='http://www.w3.org/2000/svg';
  const svg=(tag,attrs,parent)=>{
    const node=document.createElementNS(ns,tag);
    for(const [key,value] of Object.entries(attrs))node.setAttribute(key,value);
    parent.append(node);
    return node;
  };
  // Radial displacement falls to zero at the rim to avoid a hard image seam.
  if(matchMedia('(any-pointer:fine)').matches && CSS.supports('backdrop-filter','url(#rp-glass)')){
    const map=document.createElement('canvas');
    map.width=map.height=50;
    const ctx=map.getContext('2d'),field=ctx.createImageData(50,50);
    for(let y=0;y<50;y++)for(let x=0;x<50;x++){
      const dx=x-24.5,dy=y-24.5;
      const strength=10*Math.max(0,1-(dx*dx+dy*dy)/625);
      field.data.set([128-dx*strength,128-dy*strength,0,255],4*(y*50+x));
    }
    ctx.putImageData(field,0,0);
    const defs=svg('svg',{width:0,height:0,'aria-hidden':true,style:'position:absolute'},document.body);
    const filter=svg('filter',{id:'rp-glass',x:0,y:0,width:'100%',height:'100%','color-interpolation-filters':'sRGB'},defs);
    svg('feImage',{href:map.toDataURL(),width:50,height:50,result:'field'},filter);
    svg('feDisplacementMap',{in:'SourceGraphic',in2:'field',scale:9,xChannelSelector:'R',yChannelSelector:'G'},filter);
  }
  for(const step of document.querySelectorAll('.journey li:not(:last-child)')){
    const light=document.createElement('span');
    light.className='track-light';
    light.setAttribute('aria-hidden','true');
    step.append(light);
  }
  const sky=document.querySelector('#footer .sky-motion');
  for(const [start,alt,wait] of [[87,5,.65],[64,2,1.12],[94,14,1.68],[40,6,6.45],[55,3,6.8],[77,8,9.3]]){
    const star=document.createElement('i');
    star.className='comet';
    star.style.cssText='--start:'+start+'%;--alt:'+alt+'%;--wait:'+wait+'s';
    sky.append(star);
  }
  const skills=document.querySelector('.skills'),pause=document.querySelector('#jump-toggle');
  // Keep the generated layer outside the definition list and its filter logic.
  const map=svg('svg',{'aria-hidden':true,class:'skill-map'},skills.parentElement);
  const path=svg('path',{},map);
  const nodes=Array.from({length:5},()=>svg('circle',{r:2},map));
  let frame=0,point,timer;
  function clear(){
    clearTimeout(timer);
    cancelAnimationFrame(frame);frame=0;
    map.style.display='none';
  }
  function draw(){
    frame=0;
    if(reduce.matches||pause.classList.contains('paused'))return clear();
    const box=skills.getBoundingClientRect(),host=skills.parentElement.getBoundingClientRect();
    const x=point.clientX-box.left,y=point.clientY-box.top;
    const near=Array.from(skills.querySelectorAll('.tech'),icon=>{
      const r=icon.getBoundingClientRect();
      const a=r.left+r.width/2-box.left,b=r.top+r.height/2-box.top;
      return {a,b,d:r.width?Math.hypot(a-x,b-y):Infinity};
    }).filter(p=>p.d<175&&p.d>23).sort((a,b)=>a.d-b.d).slice(0,5);
    if(!near.length)return clear();
    Object.assign(map.style,{display:'block',left:box.left-host.left+'px',top:box.top-host.top+'px',
      width:box.width+'px',height:box.height+'px'});
    let line='';
    nodes.forEach((node,i)=>{
      const p=near[i];
      node.style.display=p?'':'none';
      if(!p)return;
      const u=p.a+(x-p.a)*21/p.d,v=p.b+(y-p.b)*21/p.d;
      node.setAttribute('cx',u);node.setAttribute('cy',v);
      line+='M'+x+' '+y+'L'+u+' '+v;
    });
    path.setAttribute('d',line);
  }
  clear();
  function trace(e){
    clearTimeout(timer);
    point=e;
    if(!frame)frame=requestAnimationFrame(draw);
  }
  skills.addEventListener('pointermove',trace);
  skills.addEventListener('pointerdown',trace);
  skills.addEventListener('pointerleave',e=>{
    if(e.pointerType==='touch')timer=setTimeout(clear,1100);
    else clear();
  });
  skills.addEventListener('pointercancel',clear);
  window.addEventListener('scroll',clear,{passive:true});
  window.addEventListener('resize',clear);
  reduce.addEventListener('change',clear);
})();
