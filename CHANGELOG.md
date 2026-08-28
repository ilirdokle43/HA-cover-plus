# Changelog

## 2026.8.28

### Fixed

- Beside a taller card in the same stretched row, the card's outer box grew to
  the row height but the painted tile stayed square, so the bottom edges did not
  line up. The tile now fills the height it is given. Measured at 304, 374, 390,
  500 and 768px container widths, with one, two and three cards in the row: the
  tile matches the tallest neighbour to within 0.0px in every case.

### Unchanged

- A card on its own, in a vertical stack, or in a masonry column keeps exactly
  its previous size — the four-across reference tile is still 119x119 with a
  40px icon and an 11.9px name, to the pixel.
- Icon, name, padding and radius still scale with the tile's width only, so the
  extra height never enlarges them.
- A shorter neighbour does not stretch the card; it simply sets the row height.


## 1.1.0

Responsive rework. The tile now sizes itself from the width Home Assistant gives
it rather than from the browser window, so it behaves the same in a narrow
dashboard column as it does on a small phone.

### Fixed

- The name vanished entirely on tiles under about 85px — the fixed 40px icon and
  10px padding filled the tile and flexbox collapsed the label to nothing. This
  hit every 320–375px phone at four columns, and any dashboard column under
  roughly 350px.
- The icon overflowed the rounded background on tiles under about 60px.
- A single card in a full-width panel or section grew into an enormous square
  (1885 × 1885px on a 1920px display).
- Sizing keyed off `@media (max-width: 600px)`, which measures the window. A
  250px column on a 1920px monitor got full-size desktop metrics.
- Sections dashboards gave the card the full 12-column section width, because it
  declared no grid options.
- A scroll starting on a card fired `cover.toggle` on release: `pointercancel`
  and `pointerleave` cleared the long-press timer but not the tap itself.
- A large configured `font_size` pushed the label outside the tile.
- A card whose entity did not exist rendered as a completely blank square.
- Long names were cut after about eleven characters.
- The badge ring used a white tint that was invisible in light themes.

### Changed

- Padding, gap, corner radius, icon, name and badge are all derived from the
  tile width with `clamp()` and container query units. At the four-across
  desktop size every value matches the previous fixed sizing within a fraction
  of a pixel, so existing dashboards look unchanged.
- Names wrap to two lines before being ellipsised, drop to one line under 72px,
  and are hidden under 52px.
- Tiles stop growing at 200px, overridable with
  `--animated-cover-card-max-size`.
- `getGridOptions()` and `getLayoutOptions()` request 3 of 12 columns and 2 rows
  on Sections dashboards — four across. `getCardSize()` now returns 2.
- `touch-action: manipulation` removes the 300ms tap delay and double-tap zoom.
- Animations are skipped under `prefers-reduced-motion`.
- Browsers without container query units fall back to the 1.0.1 fixed sizing.

## 1.0.1

Initial release.

---

Versions are dated `YEAR.MONTH.DAY`. A second release on the same day
gets a `.1` suffix, a third `.2`, and so on.
