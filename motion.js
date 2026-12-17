/* motion.js, third edition. Four small jobs:
   the running head, the replay of the bands on each visit,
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
