// Counts from the public github.com/ritesh691 calendar. Omitted dates have zero contributions.
(() => {
  const snapshot = {through:"2026-12-31", counts:{
    "2025-09-16": 1,
    "2026-03-17": 2,
    "2026-03-26": 2,
    "2026-03-29": 1,
    "2026-03-30": 3,
    "2026-03-31": 2,
    "2026-07-10": 1,
    "2026-07-11": 1,
    "2026-08-01": 4,
    "2026-08-04": 1,
    "2026-08-07": 1,
    "2026-08-08": 5,
    "2026-08-09": 1,
    "2026-08-10": 2,
    "2026-08-11": 1,
    "2026-08-13": 1,
    "2026-08-14": 3,
    "2026-08-15": 3,
    "2026-08-16": 1,
    "2026-08-18": 3,
    "2026-08-19": 3,
    "2026-08-31": 1,
    "2026-09-02": 1,
    "2026-09-04": 1,
    "2026-09-05": 1,
    "2026-09-08": 1,
    "2026-09-09": 2,
    "2026-09-10": 2,
    "2026-09-11": 10,
    "2026-09-12": 2,
    "2026-09-13": 3,
    "2026-09-14": 1,
    "2026-09-16": 1,
    "2026-09-20": 1,
    "2026-09-22": 2,
    "2026-09-23": 2,
    "2026-09-24": 2,
    "2026-09-25": 2,
    "2026-10-02": 8,
    "2026-10-19": 1,
    "2026-10-20": 2,
    "2026-10-22": 1,
    "2026-10-23": 4,
    "2026-10-24": 2,
    "2026-10-26": 2,
    "2026-11-28": 2,
    "2026-11-30": 1,
    "2026-12-01": 4,
    "2026-12-02": 6,
    "2026-12-03": 4,
    "2026-12-04": 1,
    "2026-12-06": 1,
    "2026-12-08": 1,
    "2026-12-09": 5,
    "2026-12-12": 1,
    "2026-12-15": 1,
    "2026-12-17": 2,
    "2026-12-21": 2,
    "2026-12-22": 3,
    "2026-12-23": 2,
    "2026-12-24": 3,
    "2026-12-25": 3,
    "2026-12-26": 5,
    "2026-12-27": 14,
    "2026-12-28": 2,
    "2026-12-29": 1,
    "2026-12-30": 3,
    "2026-12-31": 6
  }};
  const joined = "2025-09-16";
  const day = 86400000;
  const iso = ms => new Date(ms).toISOString().slice(0,10);
  const format = new Intl.DateTimeFormat("en-GB",{timeZone:"UTC",day:"numeric",month:"short",year:"numeric"});
  const month = new Intl.DateTimeFormat("en-GB",{timeZone:"UTC",month:"short"});
  const plural = n => n===1 ? "contribution" : "contributions";
  const view = document.getElementById("activity-view");
  view.innerHTML = `
    <div class="activity-bar">
      <div>
        <p class="activity-summary" role="status" aria-atomic="true"></p>
        <p class="activity-source"></p>
      </div>
      <div class="activity-years" role="group" aria-label="Contribution period"></div>
      <div class="month-scroll" role="group" aria-label="Scroll calendar" hidden>
        <button type="button" aria-label="Earlier months"><svg aria-hidden="true"><use href="#forward"/></svg></button>
        <button type="button" aria-label="Later months"><svg aria-hidden="true"><use href="#forward"/></svg></button>
      </div>
    </div>
    <p class="sr-only" id="calendar-help">Scroll horizontally for more months. Arrow keys move by day or week. Home and End move to the first and last date. Use the buttons below to visit active days.</p>
    <dl class="gh-stats">
      <div><dt>Public repositories</dt><dd id="repo-count">21</dd><small id="repo-date">31 Dec 2026 · Saved</small></div>
      <div><dt>Current streak</dt><dd id="streak-now"></dd><small id="streak-date"></small></div>
      <div><dt>Longest streak</dt><dd id="streak-best"></dd><small>Since joining GitHub</small></div>
    </dl>
    <div class="calendar" role="group" aria-label="Daily contributions" aria-describedby="calendar-help">
      <div class="calendar-scroll"></div>
    </div>
    <div class="calendar-foot">
      <div class="activity-inspector">
        <button type="button" aria-label="Previous active day"><svg aria-hidden="true"><use href="#forward"/></svg></button>
        <output aria-live="polite"></output>
        <button type="button" aria-label="Next active day"><svg aria-hidden="true"><use href="#forward"/></svg></button>
      </div>
      <button type="button" class="snake-toggle">
        <svg viewBox="0 0 24 24" aria-hidden="true">
          <path class="snake-pause" stroke-width="3" d="M8 5v14m8-14v14"/>
          <path class="snake-play" d="M6 4l13 8-13 8Z" fill="currentColor"/>
        </svg>
        <span>Play snake</span>
      </button>
      <div class="scale" aria-hidden="true">Less <i></i><i data-level="1"></i><i data-level="2"></i><i data-level="3"></i><i data-level="4"></i> More</div>
      <span class="sr-only">Brighter squares show more contributions.</span>
    </div>`;
  const years = view.querySelector(".activity-years");
  const calendar = view.querySelector(".calendar");
  const scroller = calendar.querySelector(".calendar-scroll");
  const monthScroll=view.querySelector(".month-scroll");
  const [earlier,later]=monthScroll.querySelectorAll("button");
  function updateMonthScroll() {
    const limit=scroller.scrollWidth-scroller.clientWidth;
    monthScroll.hidden=limit<=1;
    earlier.disabled=scroller.scrollLeft<=1;
    later.disabled=scroller.scrollLeft>=limit-1;
  }
  function moveMonth(direction) {
    const months=scroller.querySelectorAll(".month");
    const start=months[0].getBoundingClientRect().left+scroller.scrollLeft;
    const offsets=Array.from(months,m=>m.getBoundingClientRect().left-start);
    const offset=direction<0 ? offsets.findLast(x=>x< -2) : offsets.find(x=>x>2);
    scroller.scrollBy({left:offset ?? direction*scroller.clientWidth,behavior:reduceMotion.matches?"instant":"smooth"});
  }
  earlier.onclick=()=>moveMonth(-1);
  later.onclick=()=>moveMonth(1);
  // Hide partial month names where they slide beneath the fixed weekday axis.
  const monthVisibility = new IntersectionObserver(entries=>{
    for (const entry of entries) {
      entry.target.style.visibility=entry.intersectionRatio>.98 ? "visible" : "hidden";
    }
  }, {root:scroller,rootMargin:"0px 0px 0px -31px",threshold:.98});
  const tip = document.createElement("span");
  tip.className="day-label";
  tip.setAttribute("aria-hidden","true");
  tip.hidden=true;
  calendar.append(tip);
  const summary = view.querySelector(".activity-summary");
  const source = view.querySelector(".activity-source");
  const output = view.querySelector("output");
  const [previous, next] = view.querySelectorAll(".activity-inspector button");
  let history = snapshot;
  let profile = {start:"2025-12-28",through:snapshot.through,counts:snapshot.counts};
  let period = "Last year";
  let verified=false;
  let selected;
  let cells = [];
  let active = [];
  const label = cell => cell.getAttribute("aria-label");
  const level = count => count>=7 ? 4 : count>=4 ? 3 : count>=2 ? 2 : count;

  // Trace visible weeks only. The snake is painted over the cells, never into the data.
  const snakeButton=view.querySelector(".snake-toggle");
  const reduceMotion=matchMedia("(prefers-reduced-motion: reduce)");
  let running=!reduceMotion.matches, inView=false;
  let route=[], trail=[], cursor=0, snakeTimer;

  function snakePath() {
    const bounds=scroller.getBoundingClientRect();
    const weeks=new Map();
    for(const cell of cells) {
      const rect=cell.getBoundingClientRect();
      if(rect.left<bounds.left+31 || rect.right>bounds.right+1) continue;
      const col=Number(cell.style.gridColumnStart);
      if(!weeks.has(col)) weeks.set(col,[]);
      weeks.get(col)[Number(cell.style.gridRowStart)]=cell;
    }
    const path=[];
    let row=5;
    for(const [col,week] of weeks) {
      const rows=week.map((_,i)=>i).filter(Boolean);
      const first=rows[0], last=rows.at(-1);
      row=Math.min(last,Math.max(first,row));
      const target=rows.find(i=>week[i].dataset.level!=="0" && Math.abs(i-row)<=2)
        ?? Math.round(5+2.7*Math.sin(col*.61));
      const end=Math.min(last,Math.max(first,target));
      path.push({cell:week[row],angle:0});
      while(row!==end) {
        const step=Math.sign(end-row);
        row+=step;
        path.push({cell:week[row],angle:step*90});
      }
    }
    return path;
  }
  function clearSegment(cell) {
    cell.classList.remove("snake","snake-head");
    for(const name of ["--angle","--size","--strength"]) cell.style.removeProperty(name);
  }
  function tick() {
    if (!route.length) route=snakePath();
    const head=route[cursor++];
    if (trail.length) trail[0].classList.remove("snake-head");
    if (head) {
      head.cell.classList.add("snake-head");
      head.cell.style.setProperty("--angle",head.angle+"deg");
      trail.unshift(head.cell);
    }
    if (trail.length>8 || (!head && trail.length)) clearSegment(trail.pop());
    trail.forEach((cell,i)=>{
      cell.classList.add("snake");
      cell.style.setProperty("--size",1-i*.065);
      cell.style.setProperty("--strength",1-i*.09);
    });
    if (!head && !trail.length) {
      running=false;
      syncSnake();
    }
  }
  function syncSnake() {
    clearInterval(snakeTimer);
    snakeButton.toggleAttribute("data-playing",running);
    snakeButton.querySelector("span").textContent=running ? "Pause snake" : cursor>route.length ? "Replay snake" : "Play snake";
    if(running && inView && !document.hidden && !waveActive) snakeTimer=setInterval(tick,115);
  }
  function resetSnake() {
    trail.forEach(clearSegment);
    trail=[];
    route=[];
    cursor=0;
    syncSnake();
  }
  let waveActive=false, wavePlayed=false, countFrame=0;
  const waveAnimations=new Set();
  function finishEntrance() {
    cancelAnimationFrame(countFrame);
    waveAnimations.forEach(animation=>animation.cancel());
    waveAnimations.clear();
    view.querySelectorAll("[data-counter]").forEach(node=>node.removeAttribute("data-counter"));
    waveActive=false;
    syncSnake();
  }
  function showActivity() {
    if (wavePlayed || reduceMotion.matches || !calendar.animate) return;
    wavePlayed=waveActive=true;
    const visible=scroller.getBoundingClientRect();
    const bounds=cells.map(cell=>cell.getBoundingClientRect());
    bounds.forEach((box,index)=>{
      if(box.right<visible.left || box.left>visible.right) return;
      // Sweep the visible weeks diagonally, completing before the snake starts.
      const column=Math.min(1,Math.max(0,(box.left-visible.left)/visible.width));
      const row=Math.min(1,Math.max(0,(box.top-visible.top)/visible.height));
      const delay=column*510+row*120;
      waveAnimations.add(cells[index].animate([
        {opacity:.35,transform:"translateY(4px) scale(.64)"},
        {opacity:1,transform:"translateY(-4px) scale(1.12)",offset:.52},
        {opacity:1,transform:"none"}
      ],{duration:380,delay,fill:"backwards",easing:"ease-out"}));
    });
    // Keep the source values intact for screen readers and feed refreshes.
    const numbers=[...view.querySelectorAll(".gh-stats dd,.activity-summary strong,.activity-summary span")];
    const start=performance.now();
    function update(now) {
      const t=Math.min(1,(now-start)/1020);
      if(t>=1) return finishEntrance();
      numbers.forEach(node=>{
        node.dataset.counter=node.textContent.replace(/^[\d,]+/,value=>
          Math.floor(Number(value.replaceAll(",",""))*(1-(1-t)**3)).toLocaleString("en-US"));
      });
      countFrame=requestAnimationFrame(update);
    }
    update(start);
  }
  snakeButton.onclick=()=>{
    if(waveActive) finishEntrance();
    if (cursor>route.length) resetSnake();
    running=!running;
    syncSnake();
  };
  reduceMotion.addEventListener("change",()=>{
    if (reduceMotion.matches) {running=false;finishEntrance();resetSnake();}
  });
  document.addEventListener("visibilitychange",syncSnake);
  new IntersectionObserver(([entry])=>{
    inView=entry.intersectionRatio>=.5;
    if(inView) showActivity();
    else if(waveActive) finishEntrance();
    syncSnake();
  },{threshold:.5}).observe(calendar);

  // Keep the chosen day clear of the sticky weekday labels.
  function reveal(cell) {
    const bounds=scroller.getBoundingClientRect();
    const rect=cell.getBoundingClientRect();
    if (rect.left<bounds.left+40) scroller.scrollLeft+=rect.left-bounds.left-40;
    else if (rect.right>bounds.right-6) scroller.scrollLeft+=rect.right-bounds.right+6;
  }

  function showDay(cell) {
    tip.textContent=label(cell);
    tip.hidden=false;
    const rect=cell.getBoundingClientRect();
    const bounds=calendar.getBoundingClientRect();
    const left=rect.left-bounds.left+(rect.width-tip.offsetWidth)/2;
    tip.style.left=Math.max(0,Math.min(left,calendar.clientWidth-tip.offsetWidth))+"px";
    tip.style.top=rect.top-bounds.top+"px";
  }

  function select(cell, focus=false) {
    if (!cell) return;
    if (selected) {
      selected.tabIndex=-1;
      selected.setAttribute("aria-pressed","false");
    }
    cell.tabIndex=0;
    cell.setAttribute("aria-pressed","true");
    selected=cell;
    output.textContent=label(cell);
    previous.disabled=next.disabled=active.length===0 || (active.length===1 && cell===active[0]);
    reveal(cell);
    if (focus) cell.focus({preventScroll:true});
  }

  // One continuous calendar for every viewport, with a column for each week.
  function draw(keepDate=false) {
    if(waveActive) finishEntrance();
    // Streaks use the full history, independent of calendar filters.
    let streak=0, best=0;
    for(let t=Date.parse(joined);t<=Date.parse(history.through);t+=day){
      streak=history.counts[iso(t)]>0 ? streak+1 : 0;
      best=Math.max(best,streak);
    }
    const duration=n=>n+(n===1?" day":" days");
    view.querySelector("#streak-now").textContent=duration(streak);
    view.querySelector("#streak-best").textContent=duration(best);
    view.querySelector("#streak-date").textContent="As of "+format.format(Date.parse(history.through));
    const currentDate=keepDate && selected?.dataset.date;
    const refocus=calendar.contains(document.activeElement);
    const rolling=period==="Last year";
    const all=period==="All time";
    const end=Date.parse(rolling ? profile.through : all ? history.through : [history.through,period+"-12-31"].sort()[0]);
    const start=Date.parse(rolling ? profile.start : all ? joined : period+"-01-01");
    const counts=rolling ? profile.counts : history.counts;
    const firstMonth=new Date(start).getUTCMonth();
    const year=new Date(start).getUTCFullYear();
    const from=Date.UTC(year,firstMonth,1);
    const sunday=from-new Date(from).getUTCDay()*day;
    const lastMonth=Date.UTC(new Date(end).getUTCFullYear(),new Date(end).getUTCMonth()+1,1);
    const band=document.createElement("div");
    band.className="calendar-band";
    band.style.setProperty("--weeks",Math.ceil((lastMonth-sunday)/(7*day)));
    const axis=document.createElement("div");
    axis.className="day-axis";
    band.append(axis);
    let total=0;
    cells=[];
    active=[];
    for (const [row,word] of [[3,"Mon"],[5,"Wed"],[7,"Fri"]]) {
      const marker=document.createElement("span");
      marker.textContent=word;
      marker.ariaHidden="true";
      marker.style.gridArea=row+" / 1";
      axis.append(marker);
    }
    for (let t=from;t<=end;t+=day) {
      const date=new Date(t);
      const week=Math.floor((t-sunday)/(day*7))+2;
      if (date.getUTCDate()===1) {
        const marker=document.createElement("span");
        marker.className="month";
        marker.ariaHidden="true";
        const title=document.createElement("span");
        title.textContent=month.format(t)+((date.getUTCMonth()===0 || t===from) ? " ’"+String(date.getUTCFullYear()).slice(2) : "");
        marker.append(title);
        const nextMonth=Date.UTC(date.getUTCFullYear(),date.getUTCMonth()+1,1);
        const stop=nextMonth===lastMonth ? -1 : Math.floor((nextMonth-sunday)/(day*7))+2;
        marker.style.gridArea="1 / "+week+" / 2 / "+stop;
        band.append(marker);
      }
      if(t<start) continue;
      const key=iso(t);
      const n=counts[key] || 0;
      const cell=document.createElement("button");
      cell.type="button";
      cell.className="calendar-day";
      cell.style.gridArea=(date.getUTCDay()+2)+" / "+week;
      cell.dataset.date=key;
      cell.dataset.level=level(n);
      cell.setAttribute("aria-label",format.format(t)+" · "+n+" "+plural(n));
      cell.setAttribute("aria-pressed","false");
      cell.tabIndex=-1;
      total+=n;
      cells.push(cell);
      if(n) active.push(cell);
      band.append(cell);
    }
    tip.hidden=true;
    monthVisibility.disconnect();
    scroller.replaceChildren(band);
    for (const title of band.querySelectorAll(".month span")) monthVisibility.observe(title);
    if (!keepDate) scroller.scrollLeft=scroller.scrollWidth;
    const number=document.createElement("strong");
    number.textContent=total.toLocaleString("en-US");
    const days=document.createElement("span");
    days.textContent=active.length+" active "+(active.length===1?"day":"days");
    summary.replaceChildren(number," "+plural(total)+" ",days);
    summary.setAttribute("aria-label",period+", "+total+" "+plural(total)+", "+days.textContent);
    source.textContent=(verified ? "GitHub" : !rolling && history!==snapshot ? "Public feed" : "Saved")+
      " · "+format.format(start)+" – "+format.format(end);
    for(const button of years.children) button.setAttribute("aria-pressed",String(button.textContent===period));
    select(cells.find(cell=>cell.dataset.date===currentDate) || active.at(-1) || cells.at(-1),refocus);
    updateMonthScroll();
    resetSnake();
  }

  function periods() {
    const options=["Last year","All time"];
    for(let y=Number(history.through.slice(0,4));y>=Number(joined.slice(0,4));y--) options.push(String(y));
    years.replaceChildren(...options.map(text=>{
      const button=document.createElement("button");
      button.type="button";
      button.textContent=text;
      button.onclick=()=>{ period=text; draw(); };
      return button;
    }));
  }

  calendar.addEventListener("click",e=>{
    if (e.target.matches(".calendar-day")) {select(e.target);showDay(e.target);}
  });
  calendar.addEventListener("focusin",e=>{
    if(e.target.matches(".calendar-day")) {
      reveal(e.target);
      showDay(e.target);
    }
  });
  scroller.addEventListener("scroll",()=>{
    updateMonthScroll();
    if (route.length) resetSnake();
    if (tip.hidden) return;
    const cell=document.activeElement;
    if (scroller.contains(cell) && cell.matches(".calendar-day")) {
      const rect=cell.getBoundingClientRect();
      const bounds=scroller.getBoundingClientRect();
      if (rect.left>=bounds.left+31 && rect.right<=bounds.right) return showDay(cell);
    }
    tip.hidden=true;
  });
  calendar.addEventListener("focusout",()=>{tip.hidden=true;});
  document.addEventListener("pointerdown",e=>{if(!calendar.contains(e.target)) tip.hidden=true;});
  calendar.addEventListener("keydown",e=>{
    if(e.key==="Escape") tip.hidden=true;
    if(e.altKey || e.metaKey || e.ctrlKey) return;
    const i=cells.indexOf(e.target);
    const destination={ArrowLeft:i-7,ArrowRight:i+7,ArrowUp:i-1,ArrowDown:i+1,Home:0,End:cells.length-1}[e.key];
    if(i<0 || destination===undefined) return;
    e.preventDefault();
    select(cells[destination],true);
  });
  calendar.addEventListener("pointerover",e=>{
    if (e.pointerType==="mouse" && e.target.matches(".calendar-day")) showDay(e.target);
  });
  calendar.addEventListener("pointerleave",e=>{if(e.pointerType==="mouse") tip.hidden=true;});
  previous.onclick=()=>select(active.findLast(cell=>cell.dataset.date<selected.dataset.date) || active.at(-1));
  next.onclick=()=>select(active.find(cell=>cell.dataset.date>selected.dataset.date) || active[0]);
  periods();
  draw();
  if ("ResizeObserver" in window) {
    new ResizeObserver(()=>{
      tip.hidden=true;
      if(selected) reveal(selected);
      updateMonthScroll();
      resetSnake();
    }).observe(scroller);
  }

  // The browser-readable mirror supplies daily counts. Never replace the local
  // history with a partial year, duplicate day, invalid date or inconsistent sum.
  function readFeed(feed) {
    let through=iso(Date.now());
    const start=Date.UTC(Number(joined.slice(0,4)),0,1);
    if (!Array.isArray(feed?.contributions) || !feed.total) return;
    const tomorrow=iso(Date.now()+day);
    const daily=new Map();
    for (const {date,count} of feed.contributions) {
      if (!Number.isSafeInteger(count) || count<0 || daily.has(date)) return;
      daily.set(date,count);
      // A contributor's local date may already be tomorrow in UTC.
      if (count && date===tomorrow) through=tomorrow;
    }
    const counts={};
    let sum=0;
    for (let time=start;time<=Date.parse(through);time+=day) {
      const key=iso(time);
      const n=daily.get(key);
      if (n===undefined) return;
      if (n>0) counts[key]=n;
      sum+=n;
      if (key.endsWith("-12-31") || key===through) {
        if (feed.total[key.slice(0,4)]!==sum) return;
        sum=0;
      }
    }
    // A cached or empty response must not roll back the verified snapshot.
    const total=data=>Object.values(data).reduce((sum,n)=>sum+n,0);
    if (total(counts)<total(snapshot.counts)) return;
    return {through,counts};
  }

  async function load(url) {
    const controller=new AbortController();
    const timer=setTimeout(()=>controller.abort(),8000);
    try {
      const response=await fetch(url,{
        credentials:"omit",referrerPolicy:"no-referrer",signal:controller.signal
      });
      if (response.ok) return await response.json();
    } catch {
      // Static hosting, a timeout or a network failure can leave this source unavailable.
    } finally {clearTimeout(timer);}
  }
  async function refresh() {
    if(!navigator.onLine || document.hidden) return;
    const data=location.protocol!=="file:" && await load("./api/contributions");
    const lastYear=history.through.slice(0,4);
    if (data?.profile?.counts && data?.history?.counts) {
      if (verified && JSON.stringify(data.profile)===JSON.stringify(profile) &&
          JSON.stringify(data.history)===JSON.stringify(history)) return;
      profile=data.profile;
      history=data.history;
      verified=true;
    } else {
      if (verified) return;
      const mirror=readFeed(await load("https://github-contributions-api.jogruber.de/v4/ritesh691"));
      if (!mirror) return;
      history=mirror;
      profile={start:iso(Date.parse(mirror.through)-364*day),through:mirror.through,counts:mirror.counts};
    }
    if (lastYear!==history.through.slice(0,4)) periods();
    draw(true);
  }
  async function refreshDashboard() {
    refresh();
    if (!navigator.onLine || document.hidden) return;
    const user=await load("https://api.github.com/users/ritesh691");
    if (user?.login==="ritesh691" && Number.isInteger(user.public_repos)) {
      view.querySelector("#repo-count").textContent=user.public_repos;
      view.querySelector("#repo-date").textContent="GitHub · "+format.format(Date.now());
    }
  }
  refreshDashboard();
  window.addEventListener("online",refreshDashboard);
  setInterval(refreshDashboard,300000);
})();
