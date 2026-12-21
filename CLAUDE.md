# Best practice for AI experimentation

A slide deck, and the trial run of the third edition of the Guardian deck kit.

Status: probably an alternative to the existing deck template, not a replacement (Chris,
17 December 2026).

Audience: visual journalists at the Guardian (internal). They have a very high
bar for whether a graphic is useful.
Voice: Chris's voice, plain and editorial, following the global house style
Design: Guardian (deck kit, third edition: the newspaper page)

- Published, on Chris's say (21 December 2026):
  https://peter-guillam123.github.io/experimentai/ from the public repo
  `peter-guillam123/experimentai`. A push to `main` deploys it. Both pages ask
  search engines not to list them. No card on the github.io index unless Chris
  asks.
- Parked on 21 December 2026, "for now": the closing slide ("To begin, you
  need") and the two example slides ("[Example: a whole job]", "[Example: the
  same work, twice]"). Their markup is in commit `dd1e17f` of `index.html`.
  The About link moved to the last slide.
- The template that earlier decks use is untouched, and stays the default.
  Use this kit only when Chris asks for the newspaper look.

## Files

- `index.html`: the slides. Markup only.
- `styles.css`: the whole design, including the colour schemes.
- `motion.js`: the running head, the bands, the colour scheme key.
- `deck-stage.js`, `grid-overlay.js`: carried over from the second edition. Never edit.
- `tools/check_type.py`: the spacing check.
- `about.html`: what this is, and the diary. Update it with each real change.

## The look

1. Chris's words go in as written. Suggest changes, don't make them silently.
2. White page, bold headline, thin rules, columns. Full flat colour for the
   cover, the openers and one or two slides that need weight.
3. These are out, because they are what made the second edition look
   machine-made: cream paper, grain, shadows, cards with a coloured edge,
   capitals with wide spacing, a label above every title, monospace type,
   01/02/03, one italic word in each title, outlined ghost numerals, word by
   word reveals. Number a list only when the count or the order matters.
4. Colour carries meaning. Black is the desk and the scheme colour is the AI (on full-colour slides, `--on-field` and `--field-ai`).
   Prompts are always in the AI colour.
5. A graphic has to tell people something the words don't. If it only adds
   interest, leave it out. Real work (screenshots, charts, two versions side by
   side) beats any diagram of a process.
6. Say a thing once. No slide that lists what later slides will say, and no
   recap. Openers carry the argument for their section in two sentences or so.
7. Only the cover bands and a typed prompt move. Every other slide arrives
   complete. The typed prompt is Chris's call (21 December 2026): it shows what
   was entered, as the earlier decks did.
8. The smallest type is 23px, in the running head. Body text is 32px or more
   on most slides.

## Spacing and line breaks

Run `python3 tools/check_type.py` after any change to words, sizes or layout.
It measures the letters themselves, on slides and on two sizes of phone, and
must report no faults. Add `--shots <folder>` to save every slide, then look
at them as well: it can't judge whether a slide is ugly.

1. **Lines never touch.** Headings use `--lead` for line spacing. Don't set a
   tighter one on a single slide. If a p still hits a letter below, change
   the line break.
2. **Letters never touch.** Headings use `--track`. Openers may go to
   -0.02em, nothing tighter.
3. **Openers are one line.** All openers share one size, set by the longest
   ("Real learning in safety"). If a title won't fit, shorten it, or shrink all of them.
4. **No stranded words.** No title line ends on a small word (a, the, of, to)
   and no paragraph ends on one word. Hyphenated words stay on one line. `motion.js` ties these together, so
   don't add `<br>` or `&nbsp;` by hand, except on the cover.
5. **One left edge.** All text starts on the 96px margin. Coloured blocks may
   hang outside it so that the words inside still line up. Opening quote
   marks hang outside too. No negative margins to nudge a big letter.
6. **Text side by side shares a baseline.** Use `.ledger` or a table, which
   do this. In `.cols`, text under the headings starts on one line even when
   a heading runs to two, and the columns are equal.
7. **Room under a title.** 30px before a standfirst, 44px on an opener,
   measured from the line box. Nothing closer than 22px to a hanging p or j.
8. **Clear of the foot.** No text below 1012px of 1080, where the controls
   appear. Each row of a ledger keeps 18px above the next rule.
9. **Fix the cause.** If a slide looks off, change the shared style or the
   words. Don't add a one-off adjustment to that slide.

## Colour schemes

blue, red, green, orange, plum, yellow, dark. Set `data-scheme` on `<html>`
for the deck, or on one `<section>` for a slide. Press C while presenting to
step through them, or add `?scheme=green` to the address. A new scheme needs
all eleven colours, with 4.5:1 contrast for text on page, tint and field.

## Building slides

- `.hed` title, `.sell` standfirst, `.main` body (sits at the foot of the
  slide; `.main.top` sits under the title).
- `.side` headline in four columns, content in eight.
- `.cols` two to four newspaper columns (add `.four` for four). `.ledger` ruled list, with
  `.numbered`, `.quotes`, `.large` or `.plain` (headings only). A plain `<table>` is ruled; `.roomy` is larger.
  Give every `td` a `data-col`, which phones use as its label.
- `.bands` is the colour key on the cover. `.record` is a grid of labelled
  notes. `.prompt.huge` fills a slide with one prompt.
- `.marked` sets a prompt beside `.notes` (a `dl`). Wrap a phrase of the
  prompt in `<mark>` and repeat it as the `dt` of its note. Add `.typed` to
  the prompt and it types itself when the slide arrives going forwards, then
  shows the marks and notes. Phones, print and reduced motion get it complete.
- `.slot` is a gap for a real example. Replace its contents with an `<img>`.
- `data-section` puts a slide in the running head.
- Phones, short windows and browsers without JavaScript get the deck as a
  page to scroll. Check both after any change, and Cmd-P.
