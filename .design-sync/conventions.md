## Rhythmus design system — conventions

**No provider needed.** These components take plain props only — no context, no router, no auth. Compose them directly.

**Dark by default — always give components a surface to sit on.** The app is dark-first: `body` sets `background: var(--color-bg)` and `color: var(--color-ink)` globally, so `text-ink` (a near-white `#f4ede7`) is only legible on a dark ground. When composing a layout with these components, wrap sections in a container with `bg-bg` (page background) or `bg-surface` (card background, `#221a2a`) — never leave text-bearing content on a bare white ground.

**Color tokens** (Tailwind v4 `@theme` custom properties, used as utility classes — `bg-*`, `text-*`, `border-*`):
- `bg`, `surface`, `surface-alt` — page background, card background, and a slightly lighter card variant
- `ink`, `ink-soft` — primary text (near-white) and secondary/muted text (soft lavender-grey)
- `accent`, `accent-ink` — the brand gold (`#d8a657`) and the dark text color to put ON the gold (e.g. a filled gold button's label)
- `phase-menstruation`, `phase-follikel`, `phase-ovulation`, `phase-luteal` (each with a `-soft` background-tint variant) — the four menstrual-cycle-phase colors, used for phase badges/pills throughout the app. `phase-<name>-soft` is a translucent tint meant as the pill's background, with `phase-<name>` as its text/dot color.

A light theme exists (`:root[data-theme="light"]` overrides every token above to a cream/white palette with the same names) but is not part of this sync — build with the dark values shown here.

**Typography**: `font-serif` (Fraunces, a warm display serif) for headings/names/prices; default sans (Inter) for everything else. Both load from Google Fonts at runtime — not bundled — so they won't appear in a static asset list, but do render in the DS pane.

**Real usage patterns** (from the shipped app, not invented):
- Bottom-nav icons: `h-5 w-5`, colored `text-accent` when the tab is active, `text-ink-soft` when inactive (see `IconToday`/`IconCalendar`/etc. previews).
- Small inline utility icons (download, share, chevron): `h-3.5 w-3.5` to `h-4 w-4`, `text-ink-soft` or `text-ink`.
- List/card components (`EditableShoppingList`, `ExerciseLogRow`) already carry their own `bg-surface`/`rounded-2xl` card chrome in some contexts but not others — check the component's own markup before wrapping it in another card.

**Source of truth**: `styles.css` (root) is the only stylesheet a built design should rely on — it `@import`s the compiled Tailwind output and token definitions. Read it directly rather than guessing class names.
