"""Looks for spacing faults in the deck, by measuring the letters themselves.

    python3 tools/check_type.py            slides and phone view
    python3 tools/check_type.py --shots D  also save a picture of each slide in D

Faults it reports:
  collision  a letter hanging down comes too close to one standing up below it
  edge       large type whose ink doesn't start on the left margin
  orphan     a last line that is one short word
  break      a title line that ends on a small word (a, the, of, for…)
  tight      two blocks of text closer than they should be
  baseline   text side by side that doesn't sit on one line
  spill      text running out of its coloured block
  foot       text running into the bottom margin
  wide       anything wider than the screen
Needs Playwright for Python. Exits with an error if it finds anything.
"""
import functools, http.server, pathlib, sys, threading
from playwright.sync_api import sync_playwright

ROOT = pathlib.Path(__file__).resolve().parent.parent
SHOTS = sys.argv[sys.argv.index('--shots') + 1] if '--shots' in sys.argv else None

MEASURE = r'''(staged) => {
  const out = [], cx = document.createElement('canvas').getContext('2d');
  const SMALL = /^(a|an|the|of|to|in|on|at|and|or)$/i;
  // Every visible letter in a block, with the box its ink fills
  const letters = (el) => {
    const L = [], walk = document.createTreeWalker(el, NodeFilter.SHOW_TEXT);
    for (let n; (n = walk.nextNode());) {
      const cs = getComputedStyle(n.parentElement);
      cx.font = `${cs.fontWeight} ${cs.fontSize} ${cs.fontFamily}`;
      const fm = cx.measureText('x');
      for (let i = 0; i < n.length; i++) {
        if (/[\s­]/.test(n.data[i])) continue;
        const r = document.createRange(); r.setStart(n, i); r.setEnd(n, i + 1);
        const b = r.getBoundingClientRect(); if (!b.width) continue;
        const m = cx.measureText(n.data[i]);
        const base = b.top + (b.height - fm.fontBoundingBoxAscent - fm.fontBoundingBoxDescent) / 2 + fm.fontBoundingBoxAscent;
        L.push({ c: n.data[i], l: b.left - m.actualBoundingBoxLeft, r: b.left + m.actualBoundingBoxRight,
          t: base - m.actualBoundingBoxAscent, b: base + m.actualBoundingBoxDescent, base, s: parseFloat(cs.fontSize) });
      }
    }
    return L;
  };
  const linesOf = (L) => { const g = []; L.forEach((x) => { const h = g.find((q) => Math.abs(q[0].base - x.base) < x.s * .4); h ? h.push(x) : g.push([x]); }); return g.sort((a, b) => a[0].base - b[0].base); };
  document.querySelectorAll('deck-stage > section').forEach((sec, i) => {
    const S = sec.getBoundingClientRect(), say = (k, el, d) => out.push(`${k.padEnd(10)}${String(i + 1).padStart(3)}  ${d}  "${el.textContent.trim().replace(/\s+/g, ' ').slice(0, 46)}"`);
    const blocks = [...sec.querySelectorAll('h1,h2,h3,p,q,dd,dt,td,th,blockquote,.pieces li,.run,.end,.bands i,.month')].filter((e) => e.textContent.trim() && !e.querySelector('h3,p,q') && !e.closest('.folio') && (staged || !e.closest('thead')));
    blocks.forEach((el) => {
      const L = letters(el); if (!L.length) return;
      const lines = linesOf(L), size = L[0].s, title = el.matches('h1,h2,h3');
      for (let k = 1; k < lines.length; k++) {
        let worst = 9e9, pair = '';
        for (const a of lines[k - 1]) for (const b of lines[k])
          if (a.l < b.r + size * .03 && b.l < a.r + size * .03 && b.t - a.b < worst) { worst = b.t - a.b; pair = a.c + '/' + b.c; }
        if (worst < size * .04) say('collision', el, `${pair} ${(worst / size).toFixed(2)}em apart`);
      }
      if (size >= 80 && staged) { const d = Math.min(...L.map((x) => x.l)) - S.left; if (d < 200 && Math.abs(d - 96) > 6) say('edge', el, `ink starts at ${d.toFixed(0)}, margin is 96`); }
      if (lines.length > 1) {
        const w = (q) => Math.max(...q.map((x) => x.r)) - Math.min(...q.map((x) => x.l));
        const words = []; { const R = document.createRange(), tw = document.createTreeWalker(el, NodeFilter.SHOW_TEXT);
          for (let n; (n = tw.nextNode());) for (const m of n.data.matchAll(/\S+/g)) { R.setStart(n, m.index); R.setEnd(n, m.index + m[0].length); const b = R.getClientRects()[0]; if (b) words.push({ w: m[0].replace(/­/g, ''), y: b.top + b.height / 2 }); } }
        const last = words.at(-1), tail = words.filter((x) => Math.abs(x.y - last.y) < size * .4);
        if (title && el.matches('h1,h2') && lines.length === 2 && el.parentElement.matches('section,div') && Math.min(...lines.map(w)) < .4 * Math.max(...lines.map(w))) say('orphan', el, 'one line is much shorter than the other');
        if (staged && tail.length === 1 && w(lines.at(-1)) < .34 * Math.max(...lines.map(w)) ) say('orphan', el, `last line is "${last.w}"`);
        if (title) words.forEach((x, k) => { const nx = words[k + 1]; if (nx && nx.y - x.y > size * .4 && SMALL.test(x.w)) say('break', el, `line ends on "${x.w}"`); });
      }
      const inkB = Math.max(...L.map((x) => x.b)); if (staged && inkB > S.top + 1012) say('foot', el, `ink reaches ${(inkB - S.top).toFixed(0)} of 1080`);
      if (Math.max(...L.map((x) => x.r)) > S.right - (staged ? 90 : 14)) say('wide', el, 'runs into the right margin');
      if (el.matches('.bands i,.run')) { const b = el.getBoundingClientRect(); if (Math.max(...L.map((x) => x.r)) > b.right - 6) say('spill', el, 'text runs out of its coloured block'); }
      if (!staged && el.matches('td') && parseFloat(getComputedStyle(el).textIndent) < 0) say('edge', el, 'the label above it hangs off the margin');
      el._base = lines[0][0].base;
      el._ink = { t: Math.min(...L.map((x) => x.t)), b: inkB, l: Math.min(...L.map((x) => x.l)), r: Math.max(...L.map((x) => x.r)) };
    });
    if (staged) sec.querySelectorAll('.ledger li, tbody tr').forEach((row) => {
      const b = [...row.querySelectorAll('h3,p,q,th,td')].filter((e) => e._base && !(e.matches('p') && e.previousElementSibling && e.parentElement !== row));
      const d = Math.max(...b.map((e) => e._base)) - Math.min(...b.map((e) => e._base)); if (d > 2) say('baseline', row, `first lines are ${d.toFixed(0)}px out of step`); });
    if (staged) sec.querySelectorAll('.ledger li').forEach((li) => { const g = li.getBoundingClientRect().bottom - Math.max(...blocks.filter((e) => li.contains(e) && e._ink).map((e) => e._ink.b)); if (g < 18) say('tight', li, `${g.toFixed(0)}px above the next rule`); });
    for (const a of blocks) for (const b of blocks) if (a !== b && a._ink && b._ink && b._ink.t >= a._ink.t && a._ink.l < b._ink.r && b._ink.l < a._ink.r) {
      const g = b._ink.t - a._ink.b; if (g < (staged ? (a.matches('h1,h2') ? 22 : 10) : 4)) say('tight', b, `${g.toFixed(0)}px below "${a.textContent.trim().slice(0, 20)}"`); }
  });
  return out;
}'''

class Quiet(http.server.SimpleHTTPRequestHandler):
    def log_message(self, *a): pass

srv = http.server.ThreadingHTTPServer(('127.0.0.1', 0), functools.partial(Quiet, directory=str(ROOT)))
threading.Thread(target=srv.serve_forever, daemon=True).start()
url = f'http://127.0.0.1:{srv.server_port}/index.html'
found = 0
with sync_playwright() as p:
    browser = p.chromium.launch()
    for name, w, h in [('slides', 1920, 1080), ('phone', 390, 844), ('small phone', 320, 640)]:
        page = browser.new_page(viewport={'width': w, 'height': h}, reduced_motion='reduce')
        page.goto(url, wait_until='networkidle'); page.evaluate('document.fonts.ready')
        faults = page.evaluate(MEASURE, w > 760)
        if page.evaluate('document.documentElement.scrollWidth') > w: faults.append('wide       the page scrolls sideways')
        print(f'{name}: {len(faults) or "no"} faults'); [print('  ' + f) for f in faults]; found += len(faults)
        if SHOTS and w > 760:
            page.add_style_tag(content='.scheme-note{display:none}')
            page.evaluate("document.querySelector('deck-stage').shadowRoot.querySelector('.overlay').style.display='none'")
            for i in range(page.evaluate("document.querySelectorAll('deck-stage>section').length")):
                page.evaluate("i=>document.querySelector('deck-stage').goTo(i)", i); page.wait_for_timeout(120)
                page.screenshot(path=f'{SHOTS}/{i+1:02}.png')
    browser.close()
sys.exit(1 if found else 0)
