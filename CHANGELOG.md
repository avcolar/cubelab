# Changelog

Newest first. One section per commit (short hash, date). Add the entry in the same commit as the change.

## 9afb3c8 - 2026-12-11
- Home page is kept alive across navigation, preserving cube state and canvas size.
- Cube repaints after a WebGL context loss/restore (mobile backgrounding).
- Cube state can be reset/updated in place when `initialMoves` change.
- Label materials are cached across renderer instances.
- Tab switching: static route imports, no tab ripple, `content-visibility` on case rows.
- Disabled `preFetch` in Quasar config.

## 71750af - 2026-12-11
- PLL previews show arrows for swapped/cycled pieces; case page shows a small OLL/PLL image.
- Bottom nav: outlined icons inactive, rounded active, indicator hidden; controls sit 16px above it.

## 321dc4a - 2026-12-10
- Algorithms are grouped (sexy moves, sledgehammers) with brackets and collapsed repeats (x2).

## 69d93c1 - 2026-12-10
- SVG pattern previews for F2L, OLL and PLL; category page is a vertical list.
- Descriptive names and unique ids for OLL/F2L cases.

## a389931 - 2026-12-09
- "Free look" button; smooth return to default view replaces view snapping.

## 6c73455 - 2026-12-09
- Reset button; solid-colour glass buttons; mobile safe-area padding fix.
