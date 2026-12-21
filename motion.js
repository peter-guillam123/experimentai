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

  /* A typed prompt (.prompt.typed) types itself when its slide arrives, at
     the pace the earlier decks used. Every word is in place from the start
     and each letter is uncovered in turn, so no line moves. The marks and
     the notes beside it show when the typing ends. Arriving backwards, or
     with reduced motion, the slide is already complete. */
  const still = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
  let run = 0;
  const pairsOf = (prompt) => {
    if (!prompt._pairs) {
      prompt._pairs = texts(prompt).map((n) => {
        const done = document.createElement('span'), todo = document.createElement('span');
        done.className = 'done'; todo.className = 'todo';
        const pair = { done, todo, full: n.data };
        done.textContent = n.data;
        n.replaceWith(done, todo);
        return pair;
      });
    }
    return prompt._pairs;
  };
  const uncover = (pairs, k) => {
    let now = pairs[0];
    pairs.forEach((p) => {
      const c = Math.max(0, Math.min(p.full.length, k));
      p.done.textContent = p.full.slice(0, c);
      p.todo.textContent = p.full.slice(c);
      if (c) now = p;
      k -= p.full.length;
    });
    pairs.forEach((p) => p.done.classList.toggle('now', p === now));
  };
  const finish = (slide) => {
    const prompt = slide.querySelector('.prompt.typed');
    if (!prompt || !prompt._pairs) return;
    uncover(prompt._pairs, Infinity);
    slide.classList.remove('typing');
  };
  const type = async (slide) => {
    const prompt = slide.querySelector('.prompt.typed');
    if (!prompt) return;
    const mine = ++run, pairs = pairsOf(prompt);
    const total = pairs.reduce((n, p) => n + p.full.length, 0);
    uncover(pairs, 0);
    slide.classList.add('typing');
    await sleep(650);
    for (let k = 1; k <= total && mine === run; k++) {
      uncover(pairs, k);
      await sleep(11 + Math.random() * 8);
    }
    if (mine !== run) return;
    await sleep(400);
    if (mine === run) finish(slide);
  };

  const play = (slide, forwards) => {
    run++;
    slides.forEach((s) => { s.classList.toggle('play', s === slide); finish(s); });
    if (forwards && !still) type(slide);
  };
  stage.addEventListener('slidechange', (e) => play(e.detail.slide, e.detail.index > e.detail.previousIndex));
  const active = slides.find((s) => s.hasAttribute('data-deck-active'));
  if (active) play(active, true);
})();
