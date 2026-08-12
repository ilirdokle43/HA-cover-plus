# Development harness

Local-only tooling for testing `animated-cover-card.js` responsively. **None of
this is part of the card bundle** â€” Home Assistant only ever loads
`../animated-cover-card.js`.

## Running

```bash
python -m http.server 8777 --directory .
```

Then open <http://localhost:8777/tests/harness.html>.

`file://` does not work â€” the harness loads the card with a relative `<script>`
tag and the browser blocks it.

## Files

| File | Purpose |
| --- | --- |
| `harness.html` | Interactive test page: scenarios, themes, name lengths, states |
| `ha-stub.js` | Minimal `ha-icon` element and fake `hass` object |
| `sweep.js` | Automated audit across every device size, driven through iframes |
| `baseline/animated-cover-card.baseline.js` | Frozen v1.0.1 for before/after comparison |

## Harness

`?v=fixed` (default) loads the working card, `?v=baseline` loads the frozen
v1.0.1 copy, so you can flip between them at the same width.

Scenarios emulate the containers Home Assistant actually puts cards in:

- **Grid card** â€” 1, 2, 3, 4, 6 and 8 cards at `columns: 4`, `square: true`
- **Column counts** â€” 8 cards at 1â€“8 columns
- **Sections** â€” a 12-column, 56px-row section grid at several card spans
- **Narrow parents** â€” fixed 400/350/300/250/200/160/120px parents, plus one
  card in a full-width panel slot
- **Stacks** â€” `horizontal-stack`, `vertical-stack`, masonry column
- **States & long names** â€” every cover state plus `font_size` extremes
- **Live resizable box** â€” drag the bottom-right corner to watch cards reflow

The narrow-parent scenario is the important one: run it at a 1920px viewport to
confirm the card sizes off its container rather than off the window.

## Programmatic hooks

The harness exposes `window.harness`:

- `harness.set({scenario, names, state, theme, hideBar})` â€” rebuild the page
- `harness.audit()` â€” returns document overflow plus any card that escapes its
  parent, overflows its own box, or has a sub-44px touch target
- `harness.probe()` â€” measured geometry of the first card

`sweep.js` adds `runSweep({version})`, which loads the harness in an off-screen
iframe at each of the 17 device sizes, runs all 7 scenarios, and reports every
combination that fails the audit.

```js
const s = document.createElement("script"); s.src = "./sweep.js";
s.onload = () => runSweep({version: "fixed"}).then(r => console.log(r));
document.head.appendChild(s);
```

## Test entities

Fixtures use `cover.test_cover_1` â€¦ `cover.test_cover_8`, labelled `Cover 1` â€¦
`Cover 8`, with a set of generic long names for truncation testing. No real
entity IDs or room names appear anywhere in this directory.
