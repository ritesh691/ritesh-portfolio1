const email = document.querySelector(".email");
const copyButton = document.querySelector("#copy");
const feedback = document.querySelector('.email-row [role="status"]');
let resetFeedback;

copyButton.hidden = false;
copyButton.addEventListener("click", async () => {
  try {
    await navigator.clipboard.writeText(email.textContent);
    feedback.textContent = "Email copied";
  } catch {
    const range = document.createRange();
    range.selectNodeContents(email);
    const selection = window.getSelection();
    selection.removeAllRanges();
    selection.addRange(range);
    feedback.textContent = "Email selected. Use your device’s Copy command.";
  }
  clearTimeout(resetFeedback);
  resetFeedback = setTimeout(() => { feedback.textContent = ""; }, 4000);
});

const cameo = document.querySelector(".cameo");
const initialCameo = cameo.cloneNode(true);
const portraitSwitch = cameo.querySelector(".portrait-switch");
const [sketch, photo] = cameo.querySelectorAll(".arch img");
portraitSwitch.hidden = false;
portraitSwitch.addEventListener("click", () => {
  sketch.hidden = !sketch.hidden;
  photo.hidden = !sketch.hidden;
  portraitSwitch.querySelector("span").textContent = sketch.hidden ? "Show sketch" : "Show photo";
  glide(sketch.hidden ? photo : sketch, [{opacity:.72}, {opacity:1}], 250);
});

// The editor is available only when opening the file directly on your computer.
if (location.protocol === "file:") {
  const openEditor = document.createElement("button");
  openEditor.className = "local";
  openEditor.textContent = "Edit portfolio";
  document.querySelector(".back-top").before(openEditor);
  const dialog = document.createElement("dialog");
  dialog.className = "local";
  dialog.setAttribute("aria-labelledby", "editor-heading");
  dialog.innerHTML = `
    <form>
      <h3 id="editor-heading">Edit portfolio</h3>
      <p>Download the updated index.html and put it in your portfolio folder alongside style.css.</p>
      <div id="fields"></div>
      <div class="controls">
        <button type="button">Cancel</button>
        <button class="button" type="submit">Download index.html</button>
      </div>
    </form>`;
  document.body.append(dialog);
  const fields = dialog.querySelector("#fields");
  const inputs = [];
  function addField(name, value, type, update) {
    const label = document.createElement("label");
    label.textContent = name;
    const input = document.createElement(type === "long" ? "textarea" : "input");
    if (type !== "long") input.type = type;
    if (type === "url") input.pattern = "https://.+";
    input.value = value;
    input.required = true;
    input.addEventListener("input", () => input.setCustomValidity(input.value.trim() ? "" : "Enter some text."));
    label.append(input);
    fields.append(label);
    inputs.push(() => update(input.value.trim()));
  }
  document.querySelectorAll("[data-edit]").forEach(node => {
    addField(node.dataset.edit, node.textContent, node.textContent.length > 55 ? "long" : "text",
      value => { node.textContent = value; });
  });
  addField("Email", email.textContent, "email", value => {
    document.querySelectorAll("#contact a[href^='mailto:'], .footer-dock a[href^='mailto:']").forEach(link => {
      link.href = "mailto:" + value;
    });
    email.textContent = value;
  });
  const linkedIn = document.querySelector("#linkedin");
  addField("LinkedIn URL", linkedIn.href, "url", value => { document.querySelectorAll("[data-linkedin]").forEach(link=>{link.href=value}); });
  openEditor.onclick = () => { dialog.showModal(); dialog.scrollTop = 0; };
  dialog.querySelector("button").onclick = () => dialog.close();
  dialog.querySelector("form").onsubmit = event => {
    event.preventDefault();
    inputs.forEach(apply => apply());
    dialog.close();
    const page = document.documentElement.cloneNode(true);
    renderSkills();
    page.querySelector(".mail-stream").replaceChildren();
    page.querySelector(".cameo").replaceWith(initialCameo.cloneNode(true));
    page.querySelector("#activity-view").replaceChildren();
    page.querySelector(".expo-gallery").classList.remove("moving");
    page.querySelector(".expo-controls").hidden=true;
    page.querySelector(".footer-theme").remove();
    page.querySelectorAll(".tags .tech").forEach(node=>node.remove());
    page.querySelector("#replay").hidden = true;
    page.querySelectorAll(".local").forEach(node => node.remove());
    page.querySelector("#filters").replaceChildren();
    page.querySelector("#filters").hidden = true;
    page.querySelectorAll(".skills div").forEach(row => { row.hidden = false; });
    page.querySelectorAll(".pointer-ring").forEach(node => node.remove());
    page.querySelectorAll(".preview").forEach(node => node.removeAttribute("style"));
    page.querySelectorAll("nav,.portrait,.reading-progress").forEach(el=>el.removeAttribute("style"));
    page.removeAttribute("data-theme");
    page.querySelector('meta[name="theme-color"]').content = "#071f20";
    page.querySelector("#copy").hidden = true;
    page.querySelector("#theme").hidden = true;
    page.querySelector("#music-toggle").hidden = true;
    page.querySelector("#theme").setAttribute("aria-pressed","false");
    page.querySelectorAll("nav a").forEach(a => a.removeAttribute("aria-current"));
    page.querySelector('nav a[href="#top"]').setAttribute("aria-current","location");
    page.querySelector("#story").replaceChildren();
    page.querySelector("#count").textContent = "";
    page.querySelector("#detail").removeAttribute("open");
    page.querySelector('.email-row [role="status"]').textContent = "";
    const file = new Blob(["<!doctype html>\n", page.outerHTML], {type: "text/html;charset=utf-8"});
    const link = document.createElement("a");
    link.href = URL.createObjectURL(file);
    link.download = "index.html";
    link.click();
    setTimeout(() => URL.revokeObjectURL(link.href), 30000);
  };
}

// Keep the player out of the header until the optional local track is available.
function setupMusic() {
  const audio = document.querySelector("#portfolio-music");
  const toggle = document.querySelector("#music-toggle");
  audio.volume = .25;
  const startup = new AbortController();
  const cancelStartup = () => startup.abort();
  // A fresh browser may require a user gesture. Never restart after a manual pause.
  function startMusic(event) {
    if (document.hidden || startup.signal.aborted || toggle.contains(event?.target)) return;
    if (event?.type === "keydown" && (event.repeat || !["Enter"," "].includes(event.key))) return;
    audio.play().catch(error => {
      if (error.name !== "NotAllowedError") cancelStartup();
      syncMusic();
    });
  }
  for (const type of ["click","keydown","visibilitychange"]) {
    document.addEventListener(type,startMusic,{signal:startup.signal,capture:true});
  }
  audio.addEventListener("playing",cancelStartup,{once:true});
  function syncMusic() {
    const playing = !audio.paused && !audio.ended;
    const label = playing ? "Pause music" : "Play music";
    toggle.classList.toggle("playing",playing);
    toggle.setAttribute("aria-label",label);
  }
  function hideMusic() {
    cancelStartup();
    toggle.hidden = true;
  }
  audio.addEventListener("loadedmetadata",() => {
    syncMusic();
    toggle.hidden = false;
  });
  audio.addEventListener("error",hideMusic,true);
  for (const event of ["play","pause","ended"]) audio.addEventListener(event,syncMusic);
  toggle.addEventListener("click",async () => {
    cancelStartup();
    if (!audio.paused) return audio.pause();
    try {
      audio.currentTime = 0;
      await audio.play();
    }
    catch (error) {
      if (error.name === "NotSupportedError") hideMusic();
      else syncMusic();
    }
  });
  window.addEventListener("pagehide",() => { cancelStartup(); audio.pause(); });
  if (audio.readyState >= HTMLMediaElement.HAVE_METADATA) {
    syncMusic();
    toggle.hidden = false;
  }
  startMusic();
}
setupMusic();

// Store the theme on this device. A new visitor starts with the night palette.
const theme = document.querySelector("#theme");
const footerTheme = theme.cloneNode(true);
footerTheme.removeAttribute("id");
footerTheme.removeAttribute("title");
footerTheme.removeAttribute("aria-pressed");
footerTheme.className = "footer-theme";
document.querySelector(".footer-dock").append(footerTheme);
function setTheme(dark) {
  document.documentElement.dataset.theme = dark ? "dark" : "light";
  theme.setAttribute("aria-pressed", String(dark));
  footerTheme.setAttribute("aria-label", dark ? "Light mode" : "Dark mode");
  document.querySelector('meta[name="theme-color"]').content = dark ? "#071f20" : "#faf8ef";
}
let dark = true;
try { dark = localStorage.getItem("rp-portfolio-theme") !== "light"; } catch {}
setTheme(dark);
theme.hidden = false;
footerTheme.hidden = false;
footerTheme.onclick = () => theme.click();
theme.onclick = () => {
  dark = !dark;
  setTheme(dark);
  try { localStorage.setItem("rp-portfolio-theme",dark ? "dark" : "light"); } catch {}
};

const reducedMotion = matchMedia("(prefers-reduced-motion: reduce)");

// Loop while the availability dot is visible, reusing the same seven icons.
function watchAvailability() {
  if (!window.IntersectionObserver || !Element.prototype.animate) return;
  function stopTrail(trail) {
    if (!trail) return;
    trail.getAnimations({subtree:true}).forEach(animation => animation.cancel());
    trail.remove();
  }
  const observer = new IntersectionObserver(entries => {
    for (const {target, intersectionRatio} of entries) {
      const old = target.querySelector(".heart-trail");
      if (intersectionRatio < .5) {
        stopTrail(old);
        continue;
      }
      if (old || reducedMotion.matches || !/^open to\b/i.test(target.textContent.trim())) continue;
      const trail = document.createElement("span");
      const rise = target.closest(".hero-foot") ? (innerWidth <= 760 ? .54 : .72) : .3;
      trail.className = "heart-trail";
      trail.setAttribute("aria-hidden", "true");
      target.append(trail);
      const heart = "M12 21C9 18 1 13 1 7.5A6 6 0 0 1 12 4.5A6 6 0 0 1 23 7.5C23 13 15 18 12 21Z";
      const star = "M12 0Q13 11 23 12Q13 13 12 24Q11 13 1 12Q11 11 12 0";
      [12,-9,30,4,20,-5,35].forEach((x,i) => {
        const sparkle = i % 2;
        const icon = document.createElementNS("http://www.w3.org/2000/svg","svg");
        icon.setAttribute("viewBox","0 0 24 24");
        icon.innerHTML = '<path d="' + (sparkle ? star : heart) + '"/>';
        icon.style.color = sparkle ? "var(--gold, #eab453)" : i % 4 ? "var(--green)" : "#22b578";
        trail.append(icon);
        const size = sparkle ? .65 : 1.08 - i * .05;
        icon.animate([
          {opacity:0,transform:"translateY(-4px) scale(.15)"},
          {opacity:1,transform:`translate(${x*.4}px,-${10+18*rise}px) rotate(-12deg) scale(${size})`,offset:.22},
          {opacity:.87,transform:`translate(${x+6}px,-${10+49*rise}px) rotate(13deg) scale(${size*.88})`,offset:.62},
          {opacity:0,transform:`translate(${x}px,-${10+(82+i*2)*rise}px) rotate(-8deg) scale(.4)`}
        ],{duration:2800,delay:i*400,iterations:Infinity});
      });
    }
  },{threshold:.5});
  function syncTrails() {
    observer.disconnect();
    document.querySelectorAll(".heart-trail").forEach(stopTrail);
    if (!reducedMotion.matches) document.querySelectorAll(".status").forEach(el => observer.observe(el));
  }
  syncTrails();
  reducedMotion.addEventListener("change", syncTrails);
}
const openingCover = document.querySelector(".opening");
if (openingCover && !openingCover.hidden) {
  const dismissal = new MutationObserver(() => {
    if (!openingCover.hidden) return;
    dismissal.disconnect();
    watchAvailability();
  });
  dismissal.observe(openingCover,{attributeFilter:["hidden"]});
} else watchAvailability();
const ease = "cubic-bezier(.2,.75,.22,1)";
const transitions = new Set();
function glide(node,frames,duration=460,delay=0,easing=ease) {
  if (!node || reducedMotion.matches || !node.animate) return;
  const animation = node.animate(frames,{duration,delay,easing,fill:"backwards"});
  transitions.add(animation);
  const release = () => transitions.delete(animation);
  animation.onfinish = animation.oncancel = release;
  return animation;
}
function rise(element,delay=0,amount=18) {
  glide(element,[{transform:"translateY("+amount+"px)",opacity:.68},
                 {transform:"translateY(0)",opacity:1}],620,delay);
}
// Trace the autograph once on arrival, then only on request.
const signatureButton = document.querySelector(".replay-signature");
if (signatureButton && signatureButton.animate) {
  const syncReplay = () => { signatureButton.disabled = reducedMotion.matches; };
  syncReplay();
  reducedMotion.addEventListener("change",syncReplay);
  function signName() {
    if (signatureButton.disabled) return;
    const strokes = signatureButton.querySelector("#signature-strokes");
    // Keep the complete name legible beneath the moving pen.
    strokes.getAnimations().forEach(animation => animation.cancel());
    strokes.nextElementSibling?.remove();
    const pen = strokes.cloneNode(true);
    pen.removeAttribute("id");
    strokes.after(pen);
    let delay = 0;
    for (const stroke of pen.querySelectorAll("path")) {
      const duration = stroke.getTotalLength() * .53;
      glide(stroke,{strokeDasharray:["1","1"],strokeDashoffset:["1","0"]},duration,delay,"linear");
      delay += duration;
    }
    const trace = glide(strokes,[{opacity:.46},{opacity:.46}],delay);
    trace.finished.then(() => pen.remove(), () => pen.remove());
  }
  signatureButton.addEventListener("click",signName);
  if ("IntersectionObserver" in window) {
    const observer = new IntersectionObserver(([entry]) => {
      if (entry.intersectionRatio < .65) return;
      observer.disconnect();
      signName();
    },{threshold:.65});
    observer.observe(signatureButton);
  }
}

// Leave scrolling to the browser. The active link follows the reading position.
const nav = document.querySelector("nav");
const progress = document.querySelector(".reading-progress");
const cover = document.querySelector(".portrait");
const header = document.querySelector("header");
const navigation = [...nav.querySelectorAll("a")];
const sections = navigation.map(link=>document.querySelector(link.hash));
let navFrame = 0, lastSection = -1;
function trackSection() {
  navFrame = 0;
  const at = Math.max(0,scrollY);
  const limit = document.documentElement.scrollHeight-innerHeight;
  const threshold = Math.max(header.offsetHeight+20, innerHeight*.31);
  let active=0;
  sections.forEach((section,i)=>{
    if(section.getBoundingClientRect().top<=threshold) active=i;
  });
  if (at>=limit-3 && at>0) {
    const requested = navigation.findIndex(link=>link.hash===location.hash);
    active=requested>0 && sections[requested].getBoundingClientRect().top>=0 ? requested : navigation.length-1;
  }
  const selected=navigation[active];
  if(active!==lastSection){
    navigation.forEach(a=>a.removeAttribute("aria-current"));
    selected.setAttribute("aria-current","location");
    lastSection=active;
  }
  nav.style.setProperty("--tab-size",selected.offsetWidth+"px");
  nav.style.setProperty("--tab-left",selected.offsetLeft+"px");
  progress.style.setProperty("--progress",limit>0 ? Math.min(1,at/limit) : 0);
  const shift = reducedMotion.matches || innerWidth<=760 ? 0 : Math.min(at*.075,48);
  cover.style.setProperty("--shift",shift+"px");
}
function scheduleTrack(){
  if(!navFrame) navFrame=requestAnimationFrame(trackSection);
}
window.addEventListener("scroll",scheduleTrack,{passive:true});
window.addEventListener("resize",scheduleTrack);
window.addEventListener("hashchange",scheduleTrack);
document.fonts.ready.then(scheduleTrack);
trackSection();
reducedMotion.addEventListener("change",()=>{
  if(reducedMotion.matches) transitions.forEach(a=>a.cancel());
  scheduleTrack();
});
if(!location.hash || location.hash==="#top"){
  rise(document.querySelector(".role"),0,9);
  rise(document.querySelector("h1 span"),25,20);
  rise(document.querySelector("h1 em"),90,26);
  rise(document.querySelector(".lead"),140,14);
  rise(document.querySelector(".actions"),175,10);
}
if ("IntersectionObserver" in window) {
  const entering=new IntersectionObserver(entries=>{
    for(const entry of entries) {
      if(!entry.isIntersecting) continue;
      entering.unobserve(entry.target);
      if(entry.target.matches(":focus-within")) continue;
      if(entry.target.matches(".showcase")) {
        // Spread the prints once. Their titles stay in place for keyboard and touch.
        const offsets = [[5, -9, 5], [17, 12, 7], [-17, 12, -5]];
        entry.target.querySelectorAll(".sample-art").forEach((art,i)=>{
          const [x,y,angle]=offsets[i];
          glide(art,[
            {transform:`translate(${x}%,${y}%) rotate(${angle}deg) scale(.94)`},
            {transform:"none"}
          ],760,i===0 ? 125 : 0);
        });
      } else rise(entry.target);
    }
  },{threshold:0.05});
  document.querySelectorAll(".section-head,.gallery,#activity-view,.skills,.academic-record,.certificate-entry,.bio,.showcase,.career-panel,.contact-intro").forEach(el=>entering.observe(el));
}

const projects = [...document.querySelectorAll(".project")];
const detail = document.querySelector("#detail");
const story = document.querySelector("#story");
let current = 0;
function showProject(index) {
  const direction=Math.sign(index-current);
  current = (index + projects.length) % projects.length;
  const project = projects[current];
  const title = document.createElement("h3");
  title.textContent = project.querySelector("h3").textContent;
  title.tabIndex = -1;
  const tags = project.querySelector(".tags").cloneNode(true);
  tags.hidden = false;
  const overview = project.querySelector(".project-text [data-edit]").cloneNode(true);
  overview.removeAttribute("data-edit");
  const visual = project.querySelector(".preview img").cloneNode(true);
  visual.className = project.querySelector(".preview").classList[1];
  title.id = "project-title";
  document.querySelector("#count").textContent = "Project " + (current + 1) + " of " + projects.length;
  story.replaceChildren(title,overview,tags,visual,
    project.querySelector("template").content.cloneNode(true),
    project.querySelector(".links").cloneNode(true));
  if (!detail.open) {
    detail.showModal();
    rise(detail,0,20);
  } else {
    glide(story,[{transform:"translateX("+(direction*26)+"px)",opacity:.7},{transform:"translateX(0)",opacity:1}],340);
  }
  title.focus({preventScroll:true});
  story.scrollTop = 0;
}
projects.forEach((project,i) => {
  project.querySelectorAll("button[aria-haspopup=dialog]").forEach(button=>{
    button.addEventListener("click",()=>{
      button.focus({preventScroll:true});
      showProject(i);
    });
  });
});
document.querySelectorAll(".sample[data-project]").forEach(button=>{
  button.addEventListener("click",()=>{
    const index=projects.findIndex(project=>project.id===button.dataset.project);
    if(index<0) return;
    button.focus({preventScroll:true});
    showProject(index);
  });
});
document.querySelector("#previous").onclick = () => showProject(current-1);
document.querySelector("#next").onclick = () => showProject(current+1);
document.querySelector("#close").onclick = () => detail.close();
detail.addEventListener("keydown",event => {
  if (event.altKey || event.ctrlKey || event.metaKey) return;
  if (event.key==="ArrowRight") showProject(current+1);
  if (event.key==="ArrowLeft") showProject(current-1);
});
detail.addEventListener("click",event => {
  if (event.target !== detail) return;
  const box=detail.getBoundingClientRect();
  if (event.clientX<box.left || event.clientX>box.right || event.clientY<box.top || event.clientY>box.bottom) detail.close();
});

// Each album uses the same viewer with its own navigation. Links still open the full image without JavaScript.
const viewer=document.querySelector("#certificate-viewer");
if (typeof viewer.showModal==="function") {
  const caption=viewer.querySelector(".expo-caption");
  const closeImage=viewer.querySelector("#certificate-close");
  const previousImage=viewer.querySelector("#certificate-prev");
  const nextImage=viewer.querySelector("#certificate-next");
  let entries=[];
  let albumTitle="";
  const stage=viewer.querySelector(".certificate-stage");
  const heading=viewer.querySelector("#certificate-heading");
  const zoom=viewer.querySelector("#certificate-zoom");
  let index=0;

  function setZoom(enlarged) {
    stage.classList.toggle("zoomed",enlarged);
    zoom.textContent=enlarged ? "Fit image" : "Zoom in";
    stage.scrollTo({left:0,top:0,behavior:"instant"});
  }
  function displayImage(i) {
    index=(i+entries.length)%entries.length;
    const image=entries[index].querySelector("img").cloneNode();
    image.loading="eager";
    const description=entries[index].querySelector("figcaption div");
    heading.textContent=description ? albumTitle+" · "+(index+1)+" / "+entries.length : entries[index].querySelector("h3").textContent;
    caption.hidden=!description;
    if (description) caption.replaceChildren(description.cloneNode(true));
    stage.replaceChildren(image);
    setZoom(false);
    if (!viewer.open) viewer.showModal();
    rise(image,0,10);
  }
  function connectAlbum(selector,label,title="") {
    const album=[...document.querySelectorAll(selector)];
    album.forEach((entry,i)=>{
      const link=entry.querySelector("a");
      link.setAttribute("aria-haspopup","dialog");
      link.setAttribute("aria-controls",viewer.id);
      link.addEventListener("click",event=>{
        if (event.altKey || event.ctrlKey || event.metaKey || event.shiftKey) return;
        event.preventDefault();
        link.focus({preventScroll:true});
        entries=album;
        albumTitle=title;
        stage.setAttribute("aria-label",title ? title+" photo" : "Certificate image");
        closeImage.setAttribute("aria-label","Close "+label);
        previousImage.setAttribute("aria-label","Previous "+label);
        nextImage.setAttribute("aria-label","Next "+label);
        displayImage(i);
      });
    });
  }
  connectAlbum(".certificate-entry","certificate");
  connectAlbum(".hack-photo","photo","Hackathon");
  connectAlbum(".expo-photo","photo","AI Summit");
  closeImage.onclick=()=>viewer.close();
  previousImage.onclick=()=>displayImage(index-1);
  nextImage.onclick=()=>displayImage(index+1);
  zoom.onclick=()=>setZoom(!stage.classList.contains("zoomed"));
  viewer.addEventListener("keydown",event=>{
    if(event.altKey || event.ctrlKey || event.metaKey || stage.classList.contains("zoomed")) return;
    if(event.key==="ArrowLeft" || event.key==="ArrowRight"){
      event.preventDefault();
      displayImage(index+(event.key==="ArrowLeft"?-1:1));
    }
  });
  stage.addEventListener("click",event=>{if(event.target===stage) viewer.close();});
  viewer.addEventListener("close",()=>{
    stage.replaceChildren();
    caption.hidden=true;
    caption.replaceChildren();
    heading.textContent="";
    setZoom(false);
  });
}

// Use a common linear timeline, one frame apart. Each original wraps offscreen,
// so there are no duplicate photos, links or captions for keyboard and screen reader users.
function setupExpoStrip() {
  const strip=document.querySelector(".expo-gallery");
  const controls=document.querySelector(".expo-controls");
  if (!strip.animate || !window.IntersectionObserver) return;
  const frames=[...strip.children];
  const toggle=controls.querySelector(".expo-toggle");
  const interval=10000;
  const duration=interval*frames.length;
  let paused=reducedMotion.matches;
  let visible=false;
  let touch=null;
  let stepAnimation=0;

  const tracks=frames.map((frame,i)=>{
    const track=frame.animate([
      {transform:"translateX("+((frames.length-1)*100)+"%)"},
      {transform:"translateX(-100%)"}
    ],{duration,delay:(i+1)*interval-duration,iterations:Infinity,easing:"linear"});
    track.pause();
    track.currentTime=0;
    return track;
  });
  strip.classList.add("moving");
  controls.hidden=false;

  function showPlayback(button,stopped,label) {
    button.toggleAttribute("data-paused",stopped);
    button.querySelector("path").setAttribute("d",stopped ? "M6 3 21 12 6 21Z" : "M7 5v14M17 5v14");
    button.setAttribute("aria-label",label);
    button.title=label;
  }
  function sync() {
    const active=visible && !document.hidden && !viewer.open;
    const play=active && !paused && !touch && !stepAnimation && !strip.querySelector("a:focus-visible");
    for (const track of tracks) {
      if (play) track.play();
      else track.pause();
    }
  }
  function setPaused(value) {
    paused=value;
    showPlayback(toggle,paused,paused ? "Play gallery" : "Pause gallery");
    sync();
  }
  function seek(time) {
    const position=((time%duration)+duration)%duration;
    for (const track of tracks) track.currentTime=position;
  }
  function step(direction) {
    cancelAnimationFrame(stepAnimation);
    const start=tracks[0].currentTime;
    const end=(Math.round(start/interval)+direction)*interval;
    const began=performance.now();
    function glideToFrame(now) {
      const t=reducedMotion.matches ? 1 : Math.min(1,Math.max(0,(now-began)/420));
      seek(start+(end-start)*(1-(1-t)**3));
      if (t<1) stepAnimation=requestAnimationFrame(glideToFrame);
      else {stepAnimation=0;sync();}
    }
    stepAnimation=requestAnimationFrame(glideToFrame);
    sync();
  }
  controls.querySelector(".expo-back").onclick=()=>step(-1);
  controls.querySelector(".expo-next").onclick=()=>step(1);
  toggle.onclick=()=>setPaused(!paused);
  strip.addEventListener("focusin",event=>{
    if (!event.target.matches("a:focus-visible")) return;
    cancelAnimationFrame(stepAnimation);
    stepAnimation=0;
    sync();
    const frame=event.target.closest("figure");
    const rect=frame.getBoundingClientRect();
    const bounds=strip.getBoundingClientRect();
    if(rect.left<bounds.left-1 || rect.right>bounds.right+1) seek(frames.indexOf(frame)*interval);
  });
  strip.addEventListener("focusout",()=>queueMicrotask(sync));
  strip.addEventListener("touchstart",event=>{
    touch=event.touches.length===1 ? event.touches[0] : null;
    sync();
  },{passive:true});
  strip.addEventListener("touchend",event=>{
    const origin=touch;
    touch=null;
    const end=event.changedTouches[0];
    if(origin && Math.abs(end.clientX-origin.clientX)>Math.max(35,Math.abs(end.clientY-origin.clientY))) {
      step(end.clientX<origin.clientX ? 1 : -1);
    } else sync();
  },{passive:true});
  strip.addEventListener("touchcancel",()=>{touch=null;sync();});
  reducedMotion.addEventListener("change",()=>{ if (reducedMotion.matches) setPaused(true); });
  window.addEventListener("pagehide",()=>{ visible=false;sync(); });
  document.addEventListener("visibilitychange",sync);
  new MutationObserver(sync).observe(viewer,{attributes:true,attributeFilter:["open"]});
  const section=strip.closest("section");
  // Load all eleven frames on approach, including those translated beyond the viewport.
  const preload=new IntersectionObserver(([entry])=>{
    if (!entry.isIntersecting) return;
    preload.disconnect();
    frames.forEach(frame=>{frame.querySelector("img").loading="eager";});
  },{rootMargin:"900px 0px"});
  preload.observe(section);
  const observer=new IntersectionObserver(entries=>{
    const entry=entries[entries.length-1];
    visible=entry.isIntersecting && entry.intersectionRatio>=0.15;
    sync();
  },{threshold:0.15,rootMargin:"-80px 0px 0px"});
  observer.observe(section);
  window.addEventListener("pageshow",event=>{
    if (event.persisted) {observer.unobserve(section);observer.observe(section);}
  });
  setPaused(paused);
}
setupExpoStrip();

const technology = new Map([
  ["html","html"], ["css","css"], ["javascript","js"], ["react","react"],
  ["node.js","node"], ["express","express"], ["mongodb","mongo"], ["rest apis","rest"],
  ["c","c"], ["c++","cpp"], ["java","java"], ["python","python"],
  ["github","git"], ["vercel","vercel"], ["capacitor","capacitor"], ["cloudinary","cloudinary"]
]);
function technologyIcon(name) {
  const key=technology.get(name.toLowerCase()) || "code";
  const ns="http://www.w3.org/2000/svg";
  const svg=document.createElementNS(ns,"svg");
  svg.classList.add("tech");
  svg.dataset.icon=key;
  svg.setAttribute("aria-hidden","true");
  const use=document.createElementNS(ns,"use");
  use.setAttribute("href",key==="git" ? "#git" : "#tech-"+key);
  svg.append(use);
  return svg;
}

// The offline editor reads and saves ordinary comma-separated names.
function renderSkills(){
  for (const description of document.querySelectorAll(".skills dd")) {
    const list=document.createElement("ul");
    list.className="skill-list";
    for (const name of description.textContent.split(",").map(text=>text.trim()).filter(Boolean)) {
      const item=document.createElement("li");
      const label=document.createElement("span");
      label.textContent=name;
      item.append(technologyIcon(name),label);
      list.append(item);
    }
    description.replaceChildren(list);
  }
}
renderSkills();
for (const tag of document.querySelectorAll(".project .tags li")) {
  const names=tag.textContent.split(" & ");
  tag.prepend(...names.map(technologyIcon));
}

const scene=document.querySelector(".mail-scene");
const letter=scene.querySelector(".letter");
const flap=scene.querySelector(".flap");
const seal=scene.querySelector(".seal");
const stream=scene.querySelector(".mail-stream");
const replay=document.querySelector("#replay");
const mailAnimations=new Set();
function resetLetter(){
  for (const animation of mailAnimations) animation.cancel();
  mailAnimations.clear();
  stream.replaceChildren();
}
function playLetter(){
  resetLetter();
  if (reducedMotion.matches || !letter.animate) return;
  const icons=new Map();
  for (const icon of document.querySelectorAll(".skills > div:not([hidden]) .tech")) {
    icons.set(icon.dataset.icon==="code" ? icon.parentElement.textContent : icon.dataset.icon,icon);
  }
  if (!icons.size) return;
  const animate=(el,frames,duration,delay=0)=>{
    const animation=el.animate(frames,{duration,delay,fill:"both"});
    mailAnimations.add(animation);
    return animation;
  };

  // Offset the next pass through each lane so the tokens fall separately.
  const step=icons.size>6 ? 146 : 200;
  const fall=870;
  const start=490;
  const closing=start+(icons.size-1)*step+fall;
  const end=closing+940;
  let i=0;
  for (const icon of icons.values()) {
    const token=document.createElement("span");
    token.className="token";
    const lane=[1,3,0,2][i%4];
    token.style.left=(5+lane*24)+"%";
    token.append(icon.cloneNode(true));
    stream.append(token);
    const angle=(lane%2===0 ? -1 : 1)*(12+i%4*5);
    animate(token,[
      {transform:"translateY(-311%) rotate("+angle+"deg) scale(.62)",opacity:0,easing:"ease-out"},
      {transform:"translateY(-263%) rotate("+angle+"deg) scale(1)",opacity:1,offset:.2,easing:"cubic-bezier(.33,.08,.66,.67)"},
      {transform:"translateY(228%) rotate("+(-angle*.46)+"deg)",opacity:1}
    ],fall,start+i*step);
    i++;
  }

  const closed="perspective(900px) rotateX(0deg)";
  const open="perspective(900px) rotateX(180deg)";
  animate(letter,[
    {transform:"translateY(0)",easing:ease},
    {transform:"translateY(32%)",offset:530/end},
    {transform:"translateY(32%)",offset:closing/end,easing:ease},
    {transform:"translateY(0)",offset:(closing+650)/end},
    {transform:"translateY(0)"}
  ],end);
  animate(flap,[
    {transform:closed,zIndex:4},
    {transform:closed,zIndex:4,offset:150/end,easing:"ease-in-out"},
    {transform:open,zIndex:1,offset:650/end},
    {transform:open,zIndex:1,offset:closing/end,easing:"ease-in-out"},
    {transform:closed,zIndex:4,offset:(closing+560)/end},
    {transform:closed,zIndex:4}
  ],end);
  const stamp=animate(seal,[
    {opacity:1,transform:"scale(1)"},
    {opacity:0,transform:"scale(.64)",offset:150/end},
    {opacity:0,transform:"scale(1.36)",offset:(closing+500)/end,easing:"ease-in"},
    {opacity:1,transform:"scale(.93)",offset:(closing+740)/end,easing:ease},
    {opacity:1,transform:"scale(1)"}
  ],end);
  stamp.onfinish=()=>{ if (mailAnimations.has(stamp)) resetLetter(); };
}
function updateLetter(){
  resetLetter();
  replay.hidden=reducedMotion.matches || !letter.animate;
}
updateLetter();
reducedMotion.addEventListener("change",updateLetter);
replay.onclick=playLetter;
if ("IntersectionObserver" in window) {
  const arrival=new IntersectionObserver(([entry])=>{
    if (entry.intersectionRatio<.55) return;
    arrival.disconnect();
    playLetter();
  },{threshold:.55});
  arrival.observe(scene);
}

const filters = document.querySelector("#filters");
const groups = [...document.querySelectorAll(".skills div")];
const categories = ["All", ...groups.map(row => row.querySelector("dt").textContent)];
categories.forEach((category, index) => {
  const filter = document.createElement("button");
  filter.textContent = category;
  filter.type = "button";
  filter.setAttribute("aria-pressed", String(index === 0));
  filter.onclick = () => {
    [...filters.children].forEach(btn => btn.setAttribute("aria-pressed",String(btn === filter)));
    groups.forEach((row,i) => {
      row.hidden = index !== 0 && index !== i + 1;
      if(!row.hidden) rise(row,index===0?45*i:0,10);
    });
    playLetter();
    scheduleTrack();
  };
  filters.append(filter);
});
filters.hidden = false;

// Render the gradient on a non-interactive layer. Generated text keeps project
// titles, the editor, text selection and screen readers on the original heading.
const headingSelector = "h1,h2,h3,h4,h5,h6,.replay-signature,.contact-intro > p";
let fluidTarget = null;
function clearFluid() {
  if (!fluidTarget) return;
  const layer = fluidTarget.querySelector(".fluid-ink");
  fluidTarget.classList.remove("fluid-heading");
  layer?.remove();
  fluidTarget = null;
}
function followHeading(event) {
  if (reducedMotion.matches) return;
  const heading = event.target.closest(headingSelector);
  const target = heading?.querySelector("button") || heading;
  if (fluidTarget !== target) clearFluid();
  if (!target) return;
  const bounds = target.getBoundingClientRect();
  let layer = target.querySelector(".fluid-ink");
  if (!layer && target === signatureButton) {
    layer = target.querySelector(".autograph").cloneNode(false);
    layer.classList.add("fluid-ink");
    const highlight = document.createElementNS("http://www.w3.org/2000/svg","use");
    highlight.setAttribute("href","#signature-strokes");
    layer.append(highlight);
  } else if (!layer) {
    layer = document.createElement("i");
    layer.className = "fluid-ink";
    layer.setAttribute("aria-hidden","true");
    for (const node of target.childNodes) {
      const part = document.createElement(node.matches?.("em,span") ? node.localName : "i");
      part.dataset.ink = node.textContent;
      layer.append(part);
    }
  }
  layer.style.setProperty("--fluid-x",event.clientX - bounds.left + "px");
  layer.style.setProperty("--fluid-y",event.clientY - bounds.top + "px");
  if (!layer.isConnected) {
    target.classList.add("fluid-heading");
    fluidTarget = target;
    target.append(layer);
    glide(layer,[{opacity:0},{opacity:1}],180);
  }
}
if (CSS.supports("mask-image","radial-gradient(black,transparent)")) {
  document.addEventListener("pointermove",followHeading);
  document.addEventListener("pointerdown",followHeading);
}
document.addEventListener("pointerup",event => {
  if (event.pointerType !== "mouse") clearFluid();
});
document.addEventListener("pointercancel",clearFluid);
document.documentElement.addEventListener("pointerleave",clearFluid);
window.addEventListener("blur",clearFluid);
window.addEventListener("scroll",clearFluid,{passive:true});
reducedMotion.addEventListener("change",clearFluid);

// The native cursor handles the hit point. The decorative ring never captures input.
const motion = matchMedia("(hover: hover) and (pointer: fine) and (prefers-reduced-motion: no-preference)");
const ring = document.createElement("div");
ring.className = "pointer-ring";
ring.setAttribute("aria-hidden","true");
document.body.append(ring);
let x=0, y=0, aimX=0, aimY=0, frame=0, card=null;
function animatePointer() {
  x += (aimX-x)*.32;
  y += (aimY-y)*.32;
  ring.style.transform = "translate3d(" + x + "px," + y + "px,0)";
  frame = Math.abs(aimX-x)+Math.abs(aimY-y) > .2 ? requestAnimationFrame(animatePointer) : 0;
}
function resetPointer() {
  ring.className="pointer-ring";
  if (card) card.removeAttribute("style");
  card=null;
  cancelAnimationFrame(frame);
  frame=0;
}
document.addEventListener("pointermove",event => {
  if (!motion.matches || event.pointerType !== "mouse" || event.target.closest("input,textarea,[contenteditable],.calendar-day")) {
    if (ring.classList.contains("visible")) resetPointer();
    return;
  }
  aimX=event.clientX;
  aimY=event.clientY;
  if (!ring.classList.contains("visible")) { x=aimX; y=aimY; }
  if (event.target.closest("dialog")) {
    ring.classList.remove("visible");
    return;
  }
  ring.classList.add("visible");
  ring.classList.toggle("over",!!event.target.closest("a,button"));
  const target=event.target.closest(".preview");
  if (target!==card && card) card.removeAttribute("style");
  card=target;
  if (card) {
    const rect=card.getBoundingClientRect();
    const dx=(aimX-rect.left)/rect.width-.5;
    const dy=(aimY-rect.top)/rect.height-.5;
    card.style.setProperty("--tiltX",(-Math.max(-.5, Math.min(.5,dy))*3)+"deg");
    card.style.setProperty("--tiltY",(Math.max(-.5, Math.min(.5,dx))*3)+"deg");
  }
  if (!frame) frame=requestAnimationFrame(animatePointer);
});
document.addEventListener("pointerdown",resetPointer);
document.documentElement.addEventListener("pointerleave",resetPointer);
window.addEventListener("blur",resetPointer);
window.addEventListener("scroll",resetPointer,{passive:true});
motion.addEventListener("change",resetPointer);
