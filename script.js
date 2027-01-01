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
    page.querySelector(".mail-burst")?.remove();
    page.querySelectorAll(".electric-edge,.meter").forEach(el=>el.remove());
    page.querySelectorAll("[data-decode]").forEach(el=>el.removeAttribute("data-decode"));
    page.querySelector(".cameo").replaceWith(initialCameo.cloneNode(true));
    page.querySelector("#activity-view").replaceChildren();
    page.querySelector(".social-rail").replaceChildren();
    page.querySelector(".quick-list").replaceChildren();
    page.querySelectorAll(".heart-trail,.click-wave").forEach(el=>el.remove());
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
    page.querySelectorAll(".stack-map,.stack-description").forEach(node=>node.remove());
    page.querySelectorAll(".gallery .preview").forEach(node=>node.removeAttribute("aria-describedby"));
    page.querySelector("#project-gallery").classList.remove("scanning");
    page.querySelector("#xray").setAttribute("aria-pressed","false");
    page.querySelector("#xray").hidden=true;
    page.querySelector("nav").removeAttribute("data-flow");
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
    if (document.hidden || startup.signal.aborted || toggle.contains(event?.target) || event?.target?.closest?.("#click-sounds")) return;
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
    const trace = glide(strokes,[{opacity:.15},{opacity:.15}],delay);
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
const milestones = [...document.querySelectorAll(".journey li")];
const landscape = document.querySelector("#footer");
const skyToggle = landscape.querySelector(".sky-toggle");
function updateLandscape() {
  skyToggle.hidden=reducedMotion.matches;
  const action=landscape.classList.contains("still")?"Play":"Pause";
  skyToggle.title=action+" landscape animation";
  skyToggle.setAttribute("aria-label",skyToggle.title);
  scheduleTrack();
}
skyToggle.addEventListener("click",()=>{
  landscape.classList.toggle("still");
  updateLandscape();
});
reducedMotion.addEventListener("change",updateLandscape);
document.querySelector(".journey").addEventListener("toggle",scheduleTrack,true);
function trackScenery() {
  const bounds=landscape.getBoundingClientRect();
  if(!landscape.classList.contains("still")) {
    const offset=Math.min(1,Math.max(0,(bounds.bottom-innerHeight)/bounds.height));
    landscape.style.setProperty("--depth",reducedMotion.matches?"0px":(-offset*54)+"px");
  }
  const boxes=milestones.map(item=>item.getBoundingClientRect());
  boxes.forEach(({top,height},index)=>{
    const amount=(innerHeight*.66-top-25)/height;
    milestones[index].style.setProperty("--draw",reducedMotion.matches?1:Math.min(1,Math.max(0,amount)));
    milestones[index].classList.toggle("reached",amount>=0);
    milestones[index].classList.toggle("tracking",amount>=0 && amount<1 && index<milestones.length-1);
  });
}
const navigation = [...nav.querySelectorAll("a")];
const journeyScene=document.querySelector("#journey");
const heroScene=document.querySelector(".hero");
function sceneDepth(section) {
  const box=section.getBoundingClientRect();
  if(box.top>innerHeight || box.bottom<0) return;
  const progress=(innerHeight-box.top)/(innerHeight+box.height);
  section.style.setProperty("--camera",reducedMotion.matches?0:Math.round((progress-.5)*2000)/1000);
}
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
    if (nav.scrollWidth>nav.clientWidth) {
      nav.scrollTo({left:selected.offsetLeft-(nav.clientWidth-selected.offsetWidth)/2,behavior:reducedMotion.matches?"instant":"smooth"});
    }
    lastSection=active;
  }
  nav.style.setProperty("--tab-size",selected.offsetWidth+"px");
  nav.style.setProperty("--tab-left",selected.offsetLeft+"px");
  const fraction = limit>0 ? Math.min(1,at/limit) : 0;
  progress.style.setProperty("--progress",fraction);
  const percent = Math.round(fraction*100)+"%";
  if (progress.firstElementChild.textContent !== percent) progress.firstElementChild.textContent = percent;
  const shift = reducedMotion.matches || innerWidth<=760 ? 0 : Math.min(at*.075,48);
  cover.style.setProperty("--shift",shift+"px");
  cover.style.setProperty("--push-in",reducedMotion.matches ? 1 : 1+.095*Math.min(at/innerHeight,1));
  trackScenery();
  sceneDepth(journeyScene);
  sceneDepth(landscape);
}
function scheduleTrack(){
  if(!navFrame) navFrame=requestAnimationFrame(trackSection);
}
window.addEventListener("scroll",scheduleTrack,{passive:true});
window.addEventListener("resize",scheduleTrack);
window.addEventListener("hashchange",scheduleTrack);
document.fonts.ready.then(scheduleTrack);
trackSection();
updateLandscape();
reducedMotion.addEventListener("change",()=>{
  if(reducedMotion.matches) transitions.forEach(a=>a.cancel());
  scheduleTrack();
});
function enterPortrait(){
  if(heroScene.getBoundingClientRect().bottom<=0)return;
  glide(cover,[{scale:"1.12",transformOrigin:"74% 38%"},{scale:"1",transformOrigin:"74% 38%"}],2150);
  rise(heroScene.querySelector(".role"),0,16);
  rise(document.querySelector("h1 span"),25,30);
  rise(document.querySelector("h1 em"),100,34);
  rise(document.querySelector(".lead"),190,22);
  rise(document.querySelector(".actions"),255,16);
}
if(!location.hash || location.hash==="#top"){
  if(!openingCover.hidden){
    const curtain=new MutationObserver(()=>{curtain.disconnect();enterPortrait()});
    curtain.observe(openingCover,{attributeFilter:["hidden"]});
  }else enterPortrait();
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
      } else if (!CSS.supports("animation-timeline: view()") || entry.target.matches(".bio")) rise(entry.target);
    }
  },{threshold:0.05});
  document.querySelectorAll(".section-head,.gallery,#activity-view,.skills,.academic-record,.certificate-entry,.bio,.showcase,.career-panel,.contact-intro,.journey details").forEach(el=>entering.observe(el));
  const skyObserver=new IntersectionObserver(([entry])=>landscape.classList.toggle("on-screen",entry.isIntersecting));
  skyObserver.observe(landscape);
}

const projects = [...document.querySelectorAll(".project")];
const detail = document.querySelector("#detail");
const story = document.querySelector("#story");
let current = 0;
function expandFrom(panel,source) {
  if (!source || reducedMotion.matches) return;
  const from=source.getBoundingClientRect(),to=panel.getBoundingClientRect();
  const dx=from.left+from.width/2-to.left-to.width/2;
  const dy=from.top+from.height/2-to.top-to.height/2;
  const scale=Math.max(.24,Math.min(.86,from.width/to.width,from.height/to.height));
  glide(panel,[{transform:`translate(${dx}px,${dy}px) scale(${scale})`,opacity:.64},
    {transform:"translate(0,0) scale(1)",opacity:1}],520);
}
function showProject(index,source) {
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
  document.querySelector("#count").textContent = "Case study " + (current + 1) + " of " + projects.length;
  story.replaceChildren(title,overview,tags,
    project.querySelector("template").content.cloneNode(true),
    buildArchitecture(current),projectReveal(project,visual),
    project.querySelector(".links").cloneNode(true));
  if (!detail.open) {
    detail.showModal();
    expandFrom(detail,source || project.querySelector(".preview"));
  } else {
    glide(story,[{transform:"translateX("+(direction*54)+"px)",opacity:.55},{transform:"translateX(0)",opacity:1}],420);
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
    showProject(index,button.querySelector(".sample-art"));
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
    const direction=Math.sign(i-index);
    index=(i+entries.length)%entries.length;
    const image=entries[index].querySelector("img").cloneNode();
    image.loading="eager";
    const description=entries[index].querySelector("figcaption div");
    heading.textContent=description ? albumTitle+" · "+(index+1)+" / "+entries.length : entries[index].querySelector("h3").textContent;
    caption.hidden=!description;
    if (description) caption.replaceChildren(description.cloneNode(true));
    stage.replaceChildren(image);
    setZoom(false);
    if (!viewer.open) {
      viewer.showModal();
      const thumb=entries[index].querySelector("img");
      if(albumTitle==="AI Summit" && !reducedMotion.matches){
        const from=thumb.getBoundingClientRect();
        const to=image.getBoundingClientRect();
        if(to.width && to.height){
          const dx=from.left-to.left+(from.width-to.width)/2;
          const dy=from.top-to.top+(from.height-to.height)/2;
          glide(image,[{transform:"translate("+dx+"px,"+dy+"px) scale("+Math.min(from.width/to.width,from.height/to.height)+")",borderRadius:"18px"},
            {transform:"none",borderRadius:"0px"}],610);
          glide(viewer,[{opacity:.5},{opacity:1}],280);
        }else expandFrom(viewer,thumb);
      }else expandFrom(viewer,thumb);
    } else {
      glide(image,[{opacity:.52,transform:"translateX("+direction*52+"px) scale(.96)"},{opacity:1,transform:"none"}],420);
    }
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
      item.style.setProperty("--beat",list.childElementCount);
      const label=document.createElement("span");
      label.textContent=name;
      item.append(technologyIcon(name),label);
      list.append(item);
    }
    description.replaceChildren(list);
  }
}
renderSkills();
const skillGrid=document.querySelector(".skills");
const jumpToggle=document.querySelector("#jump-toggle");
function syncJumps() {
  const paused=skillGrid.classList.contains("jumps-paused");
  jumpToggle.hidden=reducedMotion.matches;
  jumpToggle.title=paused?"Resume skill icons":"Pause skill icons";
  jumpToggle.setAttribute("aria-label",jumpToggle.title);
  jumpToggle.classList.toggle("paused",paused);
}
jumpToggle.onclick=()=>{
  skillGrid.classList.toggle("jumps-paused");
  syncJumps();
};
syncJumps();
reducedMotion.addEventListener("change",syncJumps);
if ("IntersectionObserver" in window) {
  new IntersectionObserver(([entry])=>{
    skillGrid.classList.toggle("out-of-view",!entry.isIntersecting);
  }).observe(skillGrid);
}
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
  scene.querySelector(".mail-burst")?.remove();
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

  // Launch the selected skills in two fans, then gather them back into the pocket.
  const burst=document.createElement("div");
  burst.className="mail-burst";
  scene.prepend(burst);
  const outer=icons.size>9 ? Math.ceil(icons.size*.56) : icons.size;
  const closing=2360+icons.size*54;
  const end=closing+1600;
  function firework(at,origin,radius,count) {
    for(let j=0;j<count;j++){
      const ray=document.createElement("i");
      ray.className=j%3===0?"glint":"ray";
      ray.style.top=origin;
      burst.append(ray);
      const angle=j*360/count;
      const reach=radius*(.73+.26*Math.cos(j*2.4));
      const pose=(d,k)=>`rotate(${angle}deg) translateY(-${d}cqw) scale(${k})`;
      animate(ray,[
        {transform:pose(3,.1),opacity:0,easing:"ease-out"},
        {transform:pose(reach*.72,1),opacity:1,offset:.43,easing:"ease-out"},
        {transform:pose(reach,.2),opacity:0}
      ],750+(j%4)*48,at+(j%3)*22);
    }
    for (let j=0;j<2;j++) {
      const halo=document.createElement("i");
      halo.className="halo";
      halo.style.top=origin;
      burst.append(halo);
      animate(halo,[
        {transform:"translate(-50%,-50%) scale(.12)",opacity:.95,easing:"ease-out"},
        {transform:"translate(-50%,-50%) scale(1)",opacity:0}
      ],710,at+j*105);
    }
  }
  firework(390,"44%",42,32);
  firework(closing+695,"55%",48,45);
  animate(scene.querySelector(".postmark"),[{opacity:1},{opacity:.15,offset:.16},{opacity:.15,offset:closing/end},{opacity:1}],end);
  let i=0;
  for (const icon of icons.values()) {
    const token=document.createElement("span");
    token.className="token";
    token.append(icon.cloneNode(true));
    stream.append(token);
    const inner=i>=outer;
    const count=inner?icons.size-outer:outer;
    const slot=inner?i-outer:i;
    const angle=(count===1?0:slot/(count-1)-.5)*Math.min(2.96,(count-1)*(inner?.5:.38));
    const x=Math.sin(angle)*(inner?28:43);
    const y=-Math.cos(angle)*(inner?19:32);
    const pose=(dx,dy,r,k)=>`translate(${dx}cqw,${dy}cqw) rotate(${r}deg) scale(${k})`;
    const launch=440+i*32;
    const gather=1850+i*54;
    const duration=gather+510-launch;
    animate(token,[
      {transform:pose(0,12,angle*95,.3),opacity:0},
      {transform:pose(x*.22,0,angle*55,.68),opacity:1,offset:140/duration,easing:ease},
      {transform:pose(x*1.02,y-1,angle*14,1.07),offset:685/duration,easing:"ease-in-out"},
      {transform:pose(x,y,angle*9,1),offset:(gather-launch)/duration,easing:"ease-in"},
      {transform:pose(x*.33,3,-angle*16,.73),opacity:1,offset:1-140/duration},
      {transform:pose(0,18,0,.35),opacity:0}
    ],duration,launch);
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
    {opacity:0,transform:"scale(2.1) rotate(-28deg)",offset:(closing+500)/end,easing:"ease-in"},
    {opacity:1,transform:"scale(.84)",offset:(closing+710)/end,easing:ease},
    {opacity:1,transform:"scale(1.1)",offset:(closing+840)/end,easing:ease},
    {opacity:1,transform:"scale(1)",offset:(closing+1030)/end},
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
// Keep each button's hit area stable and limit the attraction to a few pixels.
for (const target of document.querySelectorAll(".actions .button,.compose-email,.social,.gallery .project")) {
  const spotlight=target.matches(".project");
  function release() {
    target.style.removeProperty("--mx");
    target.style.removeProperty("--my");
  }
  target.addEventListener("pointermove",event=>{
    if(!motion.matches || event.pointerType!=="mouse") return;
    const rect=target.getBoundingClientRect();
    const dx=event.clientX-rect.left, dy=event.clientY-rect.top;
    target.style.setProperty("--mx",(spotlight?dx:(dx/rect.width-.5)*15)+"px");
    target.style.setProperty("--my",(spotlight?dy:(dy/rect.height-.5)*10)+"px");
  });
  target.addEventListener("pointerleave",release);
  target.addEventListener("pointercancel",release);
  motion.addEventListener("change",release);
}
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
  ring.classList.toggle("over",!!event.target.closest("a,button,summary"));
  const target=event.target.closest(".preview");
  if (target!==card && card) card.removeAttribute("style");
  card=target;
  if (card) {
    const rect=card.getBoundingClientRect();
    const dx=(aimX-rect.left)/rect.width-.5;
    const dy=(aimY-rect.top)/rect.height-.5;
    card.style.setProperty("--tiltX",(-Math.max(-.5, Math.min(.5,dy))*14)+"deg");
    card.style.setProperty("--tiltY",(Math.max(-.5, Math.min(.5,dx))*17)+"deg");
  }
  if (!frame) frame=requestAnimationFrame(animatePointer);
});
document.addEventListener("pointerdown",resetPointer);
document.documentElement.addEventListener("pointerleave",resetPointer);
window.addEventListener("blur",resetPointer);
window.addEventListener("scroll",resetPointer,{passive:true});
motion.addEventListener("change",resetPointer);

document.addEventListener("pointerdown",event=>{
  if (!motion.matches || event.pointerType!=="mouse" || event.button!==0 ||
      event.target.closest("dialog,input,textarea,[contenteditable]")) return;
  const wave=document.createElement("i");
  wave.className="click-wave";
  wave.setAttribute("aria-hidden","true");
  wave.style.left=event.clientX+"px";
  wave.style.top=event.clientY+"px";
  document.body.append(wave);
  const ripple=wave.animate([{transform:"scale(.14)",opacity:.95},{transform:"scale(1)",opacity:0}],{duration:480,easing:"ease-out"});
  ripple.onfinish=ripple.oncancel=()=>wave.remove();
});

// Use the same destinations as the footer and header, including local edits.
(() => {
  const rail=document.querySelector(".social-rail");
  const palette=document.querySelector("#quick");
  const trigger=document.querySelector("#quick-open");
  const search=palette.querySelector("input");
  const list=palette.querySelector(".quick-list");
  const empty=palette.querySelector("[role=status]");
  const profiles=[...document.querySelectorAll(".footer-dock a")];
  const names=["GitHub","LinkedIn","Email","View Resume"];
  profiles.forEach((link,i)=>{
    const copy=link.cloneNode(true);
    copy.setAttribute("aria-label",names[i]);
    copy.dataset.label=names[i];
    rail.append(copy);
  });
  function add(label,source,icon) {
    const row=document.createElement(source?"a":"button");
    if (source) {
      row.href=source.getAttribute("href");
      if (source.target) {row.target=source.target;row.rel="noopener";}
    } else row.type="button";
    row.append(icon.cloneNode(true),document.createTextNode(label));
    row.addEventListener("click",()=>{
      palette.close();
      if (!source) theme.click();
    });
    list.append(row);
  }
  const available=()=>[...list.children].filter(row=>!row.hidden);
  search.addEventListener("input",()=>{
    const term=search.value.trim().toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g,"");
    for(const row of list.children) row.hidden=!row.textContent.toLowerCase().includes(term);
    empty.hidden=available().length>0;
    list.scrollTop=0;
  });
  function openActions(){
    if (document.querySelector("dialog[open]")) return;
    resetPointer();
    search.value="";
    list.replaceChildren();
    empty.hidden=true;
    const arrow=document.querySelector(".project .notes-link svg");
    const profile=i=>add(names[i],profiles[i],profiles[i].querySelector("svg"));
    profile(3);
    add("Explore projects",nav.querySelector('[href="#projects"]'),arrow);
    [0,1,2].forEach(profile);
    add("Toggle theme",null,theme.querySelector("svg.sun"));
    for (const link of navigation) {
      if(link.hash==="#projects") continue;
      add(link.hash==="#hackathons"?"Hackathons":link.textContent,link,arrow);
    }
    palette.showModal();
    list.scrollTop=0;
    glide(palette,[{opacity:0,transform:"translateY(-8px)"},{opacity:1,transform:"none"}],180);
  }
  trigger.hidden=false;
  if (/Mac|iPhone|iPad/.test(navigator.platform)) trigger.querySelector("kbd").textContent="⌘ K";
  trigger.addEventListener("click",openActions);
  palette.querySelector("button").onclick=()=>palette.close();
  palette.addEventListener("click",event=>{
    if (event.target===palette) palette.close();
  });
  document.addEventListener("keydown",event=>{
    if ((event.ctrlKey||event.metaKey) && event.key.toLowerCase()==="k" && !event.altKey && !event.shiftKey) {
      if (!palette.open && document.querySelector("dialog[open]")) return;
      event.preventDefault();
      if (!event.repeat) palette.open ? palette.close() : openActions();
    }
  });
  palette.addEventListener("keydown",event=>{
    const rows=available();
    if (event.key==="Enter" && event.target===search) {
      event.preventDefault();
      rows[0]?.click();
    }
    if (!rows.length || !["ArrowDown","ArrowUp"].includes(event.key)) return;
    event.preventDefault();
    const index=rows.indexOf(document.activeElement);
    const next=index+(event.key==="ArrowDown"?1:-1);
    if (index===-1) (next===0?rows[0]:rows.at(-1)).focus();
    else (rows[next]||search).focus();
  });
})();
