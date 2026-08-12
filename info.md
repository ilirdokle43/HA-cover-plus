# Cover Plus

A compact square Lovelace tile for a single `cover` entity: a large state-coloured
icon, the name beneath it, a live position readout while the cover moves, and a
slow idle glow that shows at a glance whether it is open or closed.

![Cover Plus](https://raw.githubusercontent.com/ilirdokle43/HA-cover-plus/master/screenshot.png)

- Tap to toggle, hold for more-info
- Green when open, red when closed, amber while opening, orange while closing
- Position percentage over the icon, and a bouncing arrow badge while moving
- Sizes itself from the width Home Assistant gives it, not the browser window —
  correct in a 250px dashboard column on a 1920px monitor and on a 320px phone
- Caps at 200px so a lone card never becomes a giant square
- Long names wrap to two lines instead of being cut after a few characters
- Light and dark themes, and `prefers-reduced-motion` support
- GUI editor — no hand-written YAML needed
- One file, no build step, no external dependencies

```yaml
type: grid
columns: 4
square: true
cards:
  - type: custom:animated-cover-card
    entity: cover.demo_living_room_blind
  - type: custom:animated-cover-card
    entity: cover.demo_kitchen_shutter
```

See the [README](https://github.com/ilirdokle43/HA-cover-plus) for every option.
