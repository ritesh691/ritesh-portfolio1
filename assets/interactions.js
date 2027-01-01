(() => {
  const reduced = matchMedia('(prefers-reduced-motion: reduce)');
  const nav = document.querySelector('.bar nav');
  const links = [...nav.querySelectorAll('a')];
  let hovered, previous;

  // Animate both ends of the highlight independently. Track the real link
  // bounds so the highlight can cross rows on a phone without moving links.
  function highlight(instant = false) {
    const target = hovered || nav.querySelector('a:focus-visible') || nav.querySelector('[aria-current]');
    if (!target) return;
    const pad = Math.min(7, parseFloat(getComputedStyle(nav).columnGap) / 2 || 0);
    const left = target.offsetLeft;
    const right = nav.clientWidth - left - target.offsetWidth;
    const top = target.offsetTop + (target.offsetHeight - 32) / 2;
    const rowChange = !previous || top !== previous.top;
    nav.dataset.flow = instant || !previous ? 'snap' : rowChange ? 'row' :
      left > previous.left ? 'right' : 'left';
    nav.style.setProperty('--flow-pad', pad + 'px');
    nav.style.setProperty('--flow-left', left + 'px');
    nav.style.setProperty('--flow-right', right + 'px');
    nav.style.setProperty('--flow-top', top + 'px');
    previous = {left, top};
  }
  for (const link of links) {
    link.addEventListener('pointerenter', e => {
      if (e.pointerType !== 'mouse') return;
      hovered = link;
      highlight();
    });
    link.addEventListener('focus', () => { hovered = null; highlight(); });
  }
  nav.addEventListener('pointerleave', () => { hovered = null; highlight(); });
  nav.addEventListener('focusout', e => { if (!nav.contains(e.relatedTarget)) highlight(); });
  new MutationObserver(() => highlight()).observe(nav, {subtree:true, attributeFilter:['aria-current']});
  const layout = new ResizeObserver(() => highlight(true));
  [nav, ...links].forEach(el => layout.observe(el));
  highlight(true);

  const gallery = document.querySelector('#project-gallery');
  const toggle = document.querySelector('#xray');
  // Use the same labels and logo artwork as the visible technology lists.
  const layers = {
    'panel-0': [['Search', 'JavaScript'], ['API', 'Node.js', 'Express'], ['Listings', 'MongoDB']],
    'panel-1': [['Clients', 'JavaScript', 'Capacitor'], ['API', 'Node.js', 'Express'], ['Posts', 'MongoDB']],
    'panel-2': [['Layout', 'HTML & CSS'], ['Booking', 'JavaScript'], ['Server', 'Node.js', 'Express']]
  };
  const frames = [...gallery.querySelectorAll('.demo-frame')];
  function setScan(on) {
    toggle.setAttribute('aria-pressed', String(on));
    gallery.classList.toggle('scanning', on);
    for (const frame of frames) {
      frame.dispatchEvent(new CustomEvent('scanchange', {detail:on}));
    }
  }
  for (const frame of frames) {
    const card = frame.closest('.project');
    const screen = frame.querySelector('.preview');
    const tags = new Map([...card.querySelectorAll('.tags li')].map(el => [el.textContent.trim(),el]));
    const map = document.createElement('span');
    map.className = 'stack-map';
    map.setAttribute('aria-hidden','true');
    const description = document.createElement('span');
    description.className = 'stack-description';
    description.hidden = true;
    description.id = card.id + '-stack';
    frame.append(description);
    const stack = document.createElement('span');
    stack.className = 'stack-trace';
    for (const [title,...names] of layers[card.id] || [['Stack',...tags.keys()]]) {
      description.append(title + ': ' + names.join(', ') + '. ');
      const row = document.createElement('span');
      row.className = 'stack-row';
      const label = document.createElement('span');
      label.textContent = title;
      row.append(label);
      for (const name of names) {
        const part = document.createElement('span');
        part.className = 'stack-part';
        for (const icon of tags.get(name)?.querySelectorAll('.tech') || []) part.append(icon.cloneNode(true));
        part.append(name);
        row.append(part);
      }
      stack.append(row);
    }
    map.append(stack);
    screen.querySelector('.enlarge').before(map);
    let idle;
    function reveal() {
      clearTimeout(idle);
      map.classList.remove('scrubbing');
      map.style.removeProperty('--scan');
    }
    frame.addEventListener('scanchange', e => {
      reveal();
      if (e.detail) screen.setAttribute('aria-describedby', description.id);
      else screen.removeAttribute('aria-describedby');
    });
    screen.addEventListener('pointermove', e => {
      if (e.pointerType !== 'mouse' || reduced.matches || !gallery.classList.contains('scanning')) return;
      const rect = screen.getBoundingClientRect();
      const position = Math.max(0, Math.min(1,(e.clientX - rect.left) / rect.width));
      map.classList.add('scrubbing');
      map.style.setProperty('--scan', position * 100 + '%');
      // Finish the sweep if the visitor stops mid-label.
      clearTimeout(idle);
      idle = setTimeout(reveal, 800);
    });
    screen.addEventListener('pointerleave', reveal);
    screen.addEventListener('focus', reveal);
    reduced.addEventListener('change', reveal);
    // A deliberate Play action always takes precedence over the inspection layer.
    frame.querySelector('.clip-toggle').addEventListener('click', () => {
      if (gallery.classList.contains('scanning')) setScan(false);
    }, true);
  }
  toggle.addEventListener('click', () => setScan(toggle.getAttribute('aria-pressed') !== 'true'));
  toggle.hidden = false;
})();
