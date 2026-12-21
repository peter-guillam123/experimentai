# Best practice for AI experimentation

A deck for Guardian desks on trying AI tools for three months, on real work,
without publishing what they make. The closing slide and two slides for examples from our own work are parked
for now (see `CLAUDE.md`).

It also tests a new look, probably an alternative to the Guardian deck
template rather than a replacement.

## Presenting it

It is at https://peter-guillam123.github.io/experimentai/ and a push to `main`
updates it.

Arrow keys or space to move, R to go back to the start, C to change the
colour scheme, G to show the grid, Cmd-P to save a PDF. The fonts load from
Guardian servers, so it needs a network connection.

On a phone it becomes a page to scroll.

To run it on your own machine:

```bash
python3 -m http.server 8821
```

After changing any words or layout, check the spacing:

```bash
python3 tools/check_type.py
```

The diary of changes is in `about.html`. The rules for building slides are in
`CLAUDE.md`.
