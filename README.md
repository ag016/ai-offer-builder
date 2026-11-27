# Offer Builder

**Write the offer before you write the ad.**

Eight fields — audience, problem, outcome, deadline, deliverable, price, proof,
guarantee — become three copy-ready framings and a score against the four things
buyers actually weigh. The weak spot is named, with the specific fix.

Built and maintained by [Bifro Tech Inc.](https://bifro.ca)

---

## What it does

- **Three frames from the same inputs.** Outcome-first for cold traffic,
  problem-first for warm, mechanism-first for skeptics. Each has a headline,
  subhead, bullets, price line and CTA.
- **A 0–100 offer score.** Clarity, specificity, risk reversal and proof, 25
  points each. Every deduction comes with the fix, not just a number.
- **A gap list.** Missing proof, a deadline without a number, a vague audience —
  it says which fields are doing no work.
- **Copy per frame, or everything as Markdown.** Paste it into a landing page,
  a proposal, or an ad.
- **A worked example.** One button fills the form so the shape is obvious before
  you write your own.

Despite the name, there is no model call. The generator is a transparent template
engine plus a rubric, which means it works offline, costs nothing, and gives the
same answer every time. That is a feature when the output is going in front of a
customer.

## Quick start

```bash
git clone https://github.com/ag016/ai-offer-builder.git
cd ai-offer-builder
npm test        # scoring, frames, markdown export
npm run check   # no secrets, no network calls, no dangling DOM ids
npm start       # http://localhost:4174
```

Any static file server works; there is no build step. Opening `index.html`
directly will not work because browsers block ES modules on `file://`.

## Configuration

[config.js](config.js) holds the brand, the example that the "Load example"
button fills in, and the closing CTA. Set `cta.url` to `''` to remove the CTA.

The rubric weights live in [lib/offer.js](lib/offer.js) as plain arithmetic, not
in a config object, because changing them changes the documentation and the
tests. If you want a different rubric, edit both.

| File | What to change |
| --- | --- |
| `config.js` | Product name, wordmark, example offer, CTA destination |
| `lib/offer.js` | Scoring rules, frame templates |
| `styles.css` | Colours via the `:root` tokens |

## How the score works

| Dimension | Points | Earned by |
| --- | --- | --- |
| Clarity | 25 | Audience ≥ 10 characters, problem ≥ 15, outcome ≥ 15, neither vague |
| Specificity | 25 | A timeframe with a number and unit, a price with a digit, a described deliverable, a metric somewhere |
| Risk reversal | 25 | A guarantee (15), plus risk language such as refund, free, or "don't pay" (10) |
| Proof | 25 | Any proof (13), plus a number or named client (12) |

Bands: **Thin** under 40, **Workable** under 65, **Strong** under 85, **Sharp**
above. The scores are a checklist, not a prediction of demand.

Frames are assembled with the same field values in different orders. Optional
fields drop out cleanly; the tool never prints `undefined` into your copy.

## Deployment

GitHub Pages is configured in
[.github/workflows/deploy-pages.yml](.github/workflows/deploy-pages.yml): checks
run, public files are staged into `_site`, and the result deploys on pushes to
`main`. Enable Pages → Source: GitHub Actions once.

Any static host works. No environment variables, no server, no database.

## Changing the header, footer and logo

Every page shares one header and one footer, both driven by
[config.js](config.js).

1. Replace `assets/bifro-logo-light.png` with your own wordmark. Use a
   transparent PNG or SVG, roughly 3:1 wide, with dark artwork for the light
   paper background. Keep the filename, or point `brand.logo` at the new path.
2. Set `brand.logo` to that path. An empty string hides the image and leaves the
   product name in place.
3. Update `brand.logoAlt` so screen readers announce the right name.
4. Update `brand.product`, `brand.footerLine`, `brand.company` and `brand.url`
   for the rest of the chrome.
5. The copyright year is filled at runtime, so it never goes stale.

The markup is in `index.html`. Header and footer elements carry `data-config`
hooks that `app.js` fills from `config.js`, so a rebrand rarely touches HTML. For
a dark fork, point `brand.logo` at
`assets/bifro-logo-dark.png` and flip the CSS tokens in `:root`.

The Bifro name and logo are trademarks. If you deploy a fork, replace them with
your own unless you are Bifro.

## Theme and palette

The sage palette — `#edf2e6` paper, `#10251a` ink,
`#0f7249` accent — is a starting point, not a fixed brand. Every visual token sits at the top of
[`styles.css`](styles.css) in `:root`:

| Token | Default | What it controls |
| --- | --- | --- |
| `--paper` | `#edf2e6` | page background and dot grid |
| `--ink` | `#10251a` | headings, body text, rules and shadows |
| `--accent` | `#0f7249` | buttons, highlights and chart bars |
| `--line` | `#d3ddc8` | hairlines, borders and dividers |
| `--font` | Optima → Candara | body text and controls |
| `--serif` | Palatino Linotype → Book Antiqua | display headings |
| `--mono` | system monospace | eyebrows, labels and figures |

Change those values and the whole page follows: cards, meters, charts, focus
rings, shadows and the background dot grid all derive from the tokens. Swap the
font stacks for any installed family, or add a `<link>` to a web font in
`index.html`. Product name, wordmark, footer copy and links are configured
separately — see [Changing the header, footer and logo](#changing-the-header-footer-and-logo).

Everything visual — palette, typography, spacing, radii and shadows — is
customizable; nothing about the design is locked. It is plain CSS with no build step: edit
`styles.css`, refresh the page.

## Privacy

No cookies, no storage, no analytics, no external fonts or scripts. The score is
computed in the tab and disappears when you close it. `npm run check` fails the
build if `fetch`, `XMLHttpRequest`, a WebSocket or a known analytics script
appears in client code.

## Limitations

- Templates, not copywriting. A human still has to make it sound like a human.
- The rubric rewards specificity mechanically; it cannot tell whether the claim
  is true or whether the price is sane.
- English sentence structure only. The frames assume subject–verb–object phrasing.
- No market, competitor or willingness-to-pay analysis.

## Need this customised?

MIT licensed, free to use commercially. Bifro Tech Inc. white-labels this tool,
adapts the rubric to your sales motion, and writes the offer library behind it.

- **Email:** info@bifro.ca
- **Website:** [bifro.ca](https://bifro.ca)

## Contributing

Issues and pull requests are welcome. Read [CONTRIBUTING.md](CONTRIBUTING.md)
first — commits need a DCO sign-off. Rubric changes need a test that demonstrates
the new behaviour.

## Licence

MIT © [Bifro Tech Inc.](https://bifro.ca). See [LICENSE](LICENSE) and
[NOTICE.md](NOTICE.md). The Bifro name and logo are trademarks and are not
licensed by MIT.
