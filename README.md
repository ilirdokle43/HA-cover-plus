# Cover Plus

A compact square Lovelace tile for a single `cover` entity: a large state-coloured
icon, the name beneath it, a live position readout while the cover moves, and a
slow idle glow that tells you at a glance whether it is open or closed.

Tap to toggle, hold for more-info. One file, no build step, no dependencies.

![Cover Plus](docs/dark.png)

The tile sizes itself from **the width Home Assistant actually gives it**, not the
width of the browser window — so it looks right in a 250px dashboard column on a
1920px monitor just as it does on a 320px phone.

| Phone, four across | Narrow column, two across |
| --- | --- |
| ![On a phone](docs/mobile.png) | ![In a narrow column](docs/narrow.png) |

Light and dark themes are both supported:

![Light theme](docs/light.png)

## Install

### HACS (custom repository)

1. HACS → Frontend → ⋮ → **Custom repositories**
2. Add `https://github.com/ilirdokle43/HA-cover-plus` as category **Lovelace**
3. Install **Cover Plus**, then reload your browser

### Manual

1. Copy `animated-cover-card.js` to `config/www/`
2. Settings → Dashboards → ⋮ → **Resources** → Add resource
   - URL `/local/animated-cover-card.js?v=2026.8.28.1`
   - Type **JavaScript Module**

Bump the `?v=` value whenever you replace the file — browsers and the companion
app's service worker cache module resources by URL.

## Usage

One card per cover. Add several to a `grid` card to get the tile wall:

```yaml
type: grid
columns: 4
square: true
cards:
  - type: custom:animated-cover-card
    entity: cover.demo_living_room_blind
  - type: custom:animated-cover-card
    entity: cover.demo_kitchen_shutter
  - type: custom:animated-cover-card
    entity: cover.demo_bedroom_curtain
  - type: custom:animated-cover-card
    entity: cover.demo_balcony_awning
```

A visual editor is included, so none of this has to be written by hand.

## Options

| Option | Type | Default | Description |
| --- | --- | --- | --- |
| `entity` | string | **required** | Any `cover.*` entity |
| `name` | string | friendly name | Label under the icon |
| `show_state_text` | boolean | `true` | Replace the name with a status word while the cover moves |
| `opening_text` | string | `Opening…` | Shown while opening, if `show_state_text` is on |
| `closing_text` | string | `Closing…` | Shown while closing, if `show_state_text` is on |
| `font_size` | number | `12` | Name size in px at a ~119px tile; scales with the tile |
| `font_family` | string | theme font | Any of the fonts offered in the editor |
| `color_open` | string | `#2e7d32` | Icon and glow colour when open |
| `color_closed` | string | `#b71c1c` | Icon and glow colour when closed |
| `color_opening` | string | `#ffc107` | Icon, badge and label colour while opening |
| `color_closing` | string | `#f57c00` | Icon, badge and label colour while closing |

```yaml
type: custom:animated-cover-card
entity: cover.demo_living_room_blind
name: Balcony
color_open: "#1e88e5"
font_size: 14
show_state_text: false
```

## Behaviour

![Every state](docs/states.png)

- **Tap** — `cover.toggle`
- **Hold** (500 ms) — opens the more-info dialog
- **Position** — the percentage is drawn over the icon while the cover is moving,
  and whenever it is resting part-way open
- **Badge** — a bouncing up/down arrow appears while moving
- **Idle animation** — open tiles sway and glow green, closed tiles breathe and
  glow red, on a slow loop
- **Unavailable / unknown** — neutral grey, animations off, name still readable
- A cover whose entity is missing renders as an unavailable tile rather than a
  blank square

Motion is skipped entirely when the operating system asks for reduced motion.

## Sizing

Every dimension — padding, gap, corner radius, icon, name, badge — is derived
from the tile's own width with `clamp()` and container query units, so the
proportions hold at any size:

| Tile width | Where you see it | Icon | Name |
| --- | --- | --- | --- |
| 69px | 4 columns on a 320px phone | 23px | 8px |
| 87px | 4 columns on a 390px phone | 29px | 9px |
| 119px | 4 columns in a 500px column | 40px | 12px |
| 177px | 4 columns on a 768px tablet | 60px | 18px |

The tile stops growing at **200px** so a single card in a wide panel or section
does not become an enormous square. Override it per-card or theme-wide:

```yaml
card_mod:
  style: |
    :host { --animated-cover-card-max-size: 260px; }
```

On a Sections dashboard the card asks for 3 of the 12 columns and 2 rows — four
across — and can be resized from there in the UI.

### Matching a taller card in the same row

Placed beside a taller card in a `horizontal-stack` or `grid`, the tile grows to
the row's height instead of leaving a gap under it, so the bottom edges line up.
The icon and name stay centred as a group and keep their size — they scale with
the tile's *width*, never its height. On its own, or in a vertical stack or
masonry column, there is nothing to match and the tile stays square as before.

This is automatic: no option to set, and nothing in the card looks at its
neighbours.

In a **Sections** view the same applies to the card's grid cell — but two cards
only share a height there if they sit in the same grid row track. A card asking
for 2 rows gets its own 120px track no matter how tall its neighbour is. To line
them up, either give the card 1 row in the layout editor or put both cards in a
`horizontal-stack`.

### Layout notes

- Works in Sections, Masonry and Panel views, and inside `grid`,
  `vertical-stack` and `horizontal-stack` cards.
- Four columns is the sweet spot on phones. At 6–8 columns a 320px phone gives
  each tile 31–36px, below the 44px comfortable touch target — that is a limit of
  the available width, not of the card.
- With a `grid` card at 1–3 columns, set `square: false`. HA reserves a square
  cell as wide as the column, and the capped tile then centres in a much taller
  box.

## Requirements

Home Assistant 2024.11 or newer for the Sections grid sizing, and a browser with
container query support (Chrome 105+, Safari 16+, released early 2023). Older
browsers fall back to the fixed sizing of v1.0.1 rather than breaking.

## License

MIT
