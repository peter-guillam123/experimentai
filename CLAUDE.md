# Best practice for AI experimentation

A slide deck, and the trial run of the third edition of the Guardian deck kit.

Audience: desk heads and their desks (internal)
Voice: Chris's voice, plain and editorial, following the global house style
Design: Guardian (deck kit, third edition: the newspaper page)

- Not published. No GitHub repo yet. Ask before creating one.
- The kit that earlier decks use is untouched. If Chris approves this look,
  move `styles.css`, `motion.js` and these rules into the
  `guardian-deck-template` repo.

## Files

- `index.html`: the slides. Markup only.
- `styles.css`: the whole design, including the colour schemes.
- `motion.js`: the running head, the bands, the colour scheme key.
- `deck-stage.js`, `grid-overlay.js`: carried over from the second edition. Never edit.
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
5. Only the bands move. Slides arrive complete.
6. The smallest type is 23px, in the running head. Body text is 32px or more
   on most slides.

## Colour schemes

blue, red, green, orange, plum, yellow, dark. Set `data-scheme` on `<html>`
for the deck, or on one `<section>` for a slide. Press C while presenting to
step through them, or add `?scheme=green` to the address. A new scheme needs
all eleven colours, with 4.5:1 contrast for text on page, tint and field.

## Building slides

- `.hed` title, `.sell` standfirst, `.main` body (sits at the foot of the
  slide; `.main.top` sits under the title).
- `.side` headline in four columns, content in eight.
- `.cols` two to four newspaper columns. `.ledger` ruled list, with
  `.numbered` or `.quotes`. A plain `<table>` is ruled; `.roomy` is larger.
  Give every `td` a `data-col`, which phones use as its label.
- `.bands` takes `--from` and `--to` to show how much of a job the AI does.
- `.slot` is a gap for a real example. Replace its contents with an `<img>`.
- `data-section` puts a slide in the running head.
- Phones, short windows and browsers without JavaScript get the deck as a
  page to scroll. Check both after any change, and Cmd-P.
