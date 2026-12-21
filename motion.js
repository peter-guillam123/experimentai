/* motion.js, third edition. Small jobs only:
   tidy line breaks, the running head, the replay of the bands on each visit,
   the colour scheme key (C), and nothing else that moves. */
(() => {
  const root = document.documentElement;
  const stage = document.querySelector('deck-stage');
  const slides = [...document.querySelectorAll('deck-stage > section')];
  const SCHEMES = ['blue', 'red', 'green', 'orange', 'plum', 'yellow', 'dark'];

  /* Press C to step through the schemes. The choice goes in the address,
     so a link like ?scheme=green opens the deck in that scheme. */
  const note = document.createElement('div');
  note.className = 'scheme-note';
  note.setAttribute('role', 'status');
  document.body.append(note);
  let hide;
  addEventListener('keydown', (e) => {
    if (e.key.toLowerCase() !== 'c' || e.metaKey || e.ctrlKey || e.altKey) return;
    const next = SCHEMES[(SCHEMES.indexOf(root.dataset.scheme) + 1) % SCHEMES.length];
    root.dataset.scheme = next;
    const url = new URL(location);
    url.searchParams.set('scheme', next);
    history.replaceState(null, '', url);
    note.textContent = 'Colour scheme: ' + next;
    clearTimeout(hide);
    hide = setTimeout(() => { note.textContent = ''; }, 1600);
  });

  /* Line breaks. No heading line ends on a small word (a, the, of), and no
     paragraph ends with one word on its own: both are tied to a neighbour.
     A hyphenated word (end-to-end) stays on one line. */
  const NB = '\u00a0', JOIN = '\u2060';
  const texts = (el) => {
    const w = document.createTreeWalker(el, NodeFilter.SHOW_TEXT), out = [];
    while (w.nextNode()) out.push(w.currentNode);
    return out;
  };
  document.querySelectorAll('.slide h1, .slide h2, .slide h3').forEach((h) => texts(h).forEach((n) => {
    n.data = n.data.replace(/\b(a|an|the|of|to|in|on|at|and|or) (?=\S)/gi, '$1' + NB);
  }));
  document.querySelectorAll('.slide p, .slide q, .slide td, .slide dd, .slide blockquote').forEach((p) => {
    texts(p).forEach((n) => { n.data = n.data.replace(/([a-z])-(?=[a-z])/gi, '$1-' + JOIN); });
    if (p.querySelector('q') || p.textContent.trim().split(/\s+/).length < 4) return;
    const last = texts(p).filter((n) => n.data.trim()).pop();
    if (last) last.data = last.data.replace(/ (\S+)\s*$/, NB + '$1');
  });

  if (!root.classList.contains('staged')) return;   // reading view needs no more

  /* Running head, built from each slide's data-section */
  const sections = [...new Set(slides.map((s) => s.dataset.section).filter(Boolean))];
  slides.forEach((slide, i) => {
    if (slide.classList.contains('cover')) return;
    const folio = document.createElement('div');
    folio.className = 'folio';
    folio.setAttribute('aria-hidden', 'true');
    const add = (cls, text) => {
      const s = document.createElement('span');
      s.className = cls; s.textContent = text; folio.append(s);
    };
    add('name', stage.dataset.name);
    sections.forEach((name) => add(name === slide.dataset.section ? 'here' : '', name));
    add('page', i + 1);
    slide.prepend(folio);
  });

  const play = (slide) => {
    slides.forEach((s) => s.classList.toggle('play', s === slide));
  };
  stage.addEventListener('slidechange', (e) => play(e.detail.slide));
  const active = slides.find((s) => s.hasAttribute('data-deck-active'));
  if (active) play(active);
})();
