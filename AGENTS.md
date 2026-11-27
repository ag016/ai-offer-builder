# AGENTS.md

Notes for anyone — human or agent — changing this repository.

## What this is

A static offer builder: eight inputs, a 0–100 rubric, three copy-ready frames.
No build step, no dependencies, no server, no network calls, no model calls.

## Layout

```
index.html        markup, rubric explainer
styles.css        tokens plus builder-specific components
config.js         brand, example offer, CTA
lib/offer.js      scoreOffer(), buildOffers(), offerToMarkdown()
app.js            input binding, score panel, frame rendering, copy/download
tests/            node:test suites for the engine
scripts/check.mjs static checks (run in CI)
```

## Commands

```bash
npm test        # engine tests
npm run check   # secret scan, offline check, DOM id and asset checks
npm run verify  # both, in CI order
npm start       # http://localhost:4174
```

## Rules

1. **No model calls and no network.** The repo is named "ai-offer-builder"
   because of what it produces, not how. Do not add an API key or a provider.
2. **Templates stay editable.** Score weights and frame wording are plain
   arithmetic and string templates in `lib/offer.js`. Keep them readable enough
   that a non-developer can change a sentence.
3. **Never emit `undefined`.** Optional fields must drop out of headlines,
   subheads and bullets. The empty-input test covers this; extend it when adding
   a template.
4. **Escape user text at the render boundary.** `app.js` owns `escapeHtml`; the
   library returns raw strings so tests can assert on them.
5. **Copy is plain.** No hype, no invented statistics, no promised revenue.
6. **The score is a checklist.** Do not describe it as a prediction or a grade of
   the business.
7. **Accessibility is part of done.** Every input has a label and hint, the score
   panel is `aria-live`, and buttons work from the keyboard.

## Design tokens

The interface is themed entirely through CSS custom properties at the top of
`styles.css` (`:root`). Each tool has its own base palette and type pairing; both
are documented in `README.md` as public customization points, so treat them as
configuration rather than incidental styling.

- Use `var(--paper)`, `var(--ink)`, `var(--accent)`, `var(--line)`, `var(--font)`,
  `var(--serif)` and `var(--mono)` in rules. Do not hardcode hex values outside
  `:root`, or a retheme will leave stray colours behind.
- For transparency over ink, use
  `color-mix(in srgb, var(--ink) N%, transparent)` instead of a fixed `rgba()` so
  the tint follows the palette.
- `--paper` and the `theme-color` meta in `index.html` must match.
- Structure is stable; colours, fonts, radii and shadows are editable. The
  semantic HTML, the no-network rule and the tests are not.

## Tests

`node --test tests/*.test.mjs`. The suite asserts scoring rules directly, checks
that the bundled example reaches the top band, and verifies that partial input
still produces usable copy.

9. **Keep the brand chrome standard.** The header and footer are shared markup.
   Swap copy and the wordmark through `config.js` (`brand.*`), not with one-off
   HTML edits; changing the logo should stay a one-line change.
