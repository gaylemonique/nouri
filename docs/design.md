# Design

The visual rules for Nouri and why each one was chosen. UI work happens in Cursor, which reads the short version in `.cursor/rules/design-system.mdc`; ownership and open work are in `docs/handoff-ui.md`. A browsable copy lives in Claude Design (link in `docs/handoff-ui.md`); this file wins when they differ. Tokens live in `src/app/globals.css`; change them there, not in components.

## What the app is for

People log meals several times a day, often one-handed, often while eating. Every screen should answer one question in a glance: how am I doing today, what did I eat, what is this food worth. Numbers are the content, so they get the clearest type and the most space. Decoration gets none.

## Direction

Friendly and a little playful, like a kitchen notebook, not a fitness dashboard. Colour comes from food (pandan, tomato, mango, ube) on a soft white page. Green marks actions and progress only; it no longer fills cards, chips or the nav, which made the app feel heavy. The macro tints stay for the food sheet tiles. More colours than these turn into noise.

## Colour

| Token | Light | Dark | Why |
| --- | --- | --- | --- |
| `paper` | `#fafaf7` | `#161716` | Soft white, a touch warm so it isn't clinical. Dark is neutral charcoal; the earlier green-black read as muddy. |
| `surface` | `#ffffff` | `#202120` | Cards and the nav bar sit one step off the page. |
| `ink` | `#29382c` | `#f1f1ee` | Dark green-charcoal instead of black, matching the green accent. |
| `ink-muted` | `#5a6857` | `#a8a9a4` | Secondary text. At least 4.5:1 on paper, surface and every soft tint in both themes. |
| `line` | `#e8e6df` | `#34352f` | Hairline borders only. Cards are white with a hairline, not tinted. |
| `accent` | `#237a4a` | `#86d6a0` | Pandan green: the active tab, the one primary action per screen, progress toward a target, text links. |
| `protein` / `protein-soft` | `#d4503a` / `#ffe4dc` | `#f39079` / `#43271f` | Tomato. |
| `carbs` / `carbs-soft` | `#b97d10` / `#ffefc2` | `#f4c45c` / `#3d3118` | Mango. Its soft tint also backs the offline line. |
| `fat` / `fat-soft` | `#7a5fc4` / `#ece5fb` | `#bba6f2` / `#2e2846` | Ube. |

One colour per macro, so a bar can be read without its label. The strong macro colours are for marks (bars, dots) and pass 3:1 against every ground; text on a tint stays `ink` or `ink-muted`. Soft tints fill whole tiles or cards with no border.

Light is the default. People can pick Light, Dark or Match phone in Profile > App settings (`src/features/settings/`). The choice is applied by a small script in `<head>` before the first paint, as `data-theme` on `<html>`, so dark never flashes white.

## Type

- **Nunito** for everything people read and tap. Rounded terminals make it friendly without being childish, and its figures are tabular (the body sets `font-variant-numeric: tabular-nums`), so `1111` and `8888` take the same width and nutrition columns line up.
- **Fredoka** at bold for screen titles and the hero numbers (kcal left on Home, kcal in the food sheet, the Progress summary figures). Round and soft, so the biggest things on screen feel warm. Never used for body text or controls.

Both are bundled by `next/font` at build time, so the native app works offline.

## Shape and space

- Radii: cards 16 px (`rounded-card`), controls 12 px (`rounded-xl`), chart bars 8 px, sheets 24 px at the top. Choice chips and round icon buttons are fully round; nothing else is.
- Borders and tints, not shadows. A sheet or dialog is the only thing that floats.
- 16 px side gutter, content column capped at 448 px, so a phone held in landscape or a tablet doesn't stretch lines across the screen.

## Navigation

Five tabs fixed to the bottom: Home, Diary, Discover, Progress, Profile. Labels are always visible (icons alone are guesswork). Each tab is at least 56 px tall. The bar pads itself with `env(safe-area-inset-bottom)` so it clears the iPhone home indicator and Android gesture bar, and `viewport-fit=cover` lets the paper colour run behind the status bar.

Icons are Lucide at 1.6 stroke. The active tab is green with a 2.1 stroke, an extra-bold label and a short green bar at the top edge, so it never relies on colour alone. The active tab also gets an extra-bold label and a 3 px green bar at the top edge, so it does not rely on colour alone (the active green and inactive grey are close in brightness). They are used only in the nav and on add buttons, where a picture helps people find things faster.

## Screens

| Screen | The question it answers | Main pieces |
| --- | --- | --- |
| Home | How much can I still eat today? | kcal left as the largest number, one calorie bar, three macro bars, meals with an add button each |
| Diary | What did I eat, and is it right? | day switcher, day totals, meals with every entry; tapping an entry opens it for editing |
| Discover | What is this food worth? | search by English or Tagalog name, type filters, favorites, recent foods, Filipino dishes |
| Food sheet | How much am I adding? | live kcal and macros for the chosen serving and quantity, serving choice or grams, meal, one primary button |
| Progress | Am I close to my targets over time? | 7-day bars against a dashed target line, 30-day grid of days within target, today's macro split |
| Sign in | How do I get in? | one form with a Sign in / Create account switch, password show toggle, errors in plain words |
| Onboarding | What should each day aim for? | optional name, calorie target, optional macro targets with a "Fill from calories" helper |
| Profile | What are my targets and details? | account, daily targets (edit in a sheet), optional body details, where the numbers come from, sign out |

Rules that came out of building them:

- Over target is never shown in the accent green. Bars past 100% fill in ink, and the summary says "over target" in words.
- Today is still in progress, so it is drawn on charts but left out of averages and counts.
- Nutrients without a source value say "No data for this food" instead of showing 0.
- Estimated foods say so in every list row and in the food sheet.
- A queued entry shows "Saving…" online and "Waiting for connection" offline, and can still be edited or removed. An add the server refused says "Not saved" with Retry and Remove, and is left out of totals.
- Offline, one quiet line at the top of every tab says so and how many changes are waiting. Nothing else changes colour or layout.
- A macro without a target shows its grams and "no target" with an empty dashed track instead of a bar.
- Lists are full-width rows, not cards. Cards are kept for the calorie summary, the meals on Home, the day totals in Diary and the sign-in panel.
- The calorie card is pandan-tinted while the day is within target and turns plain white once it is over, so the colour itself never says "good" when it isn't.
- The food sheet's macro tiles take their macro's soft tint, with a short bar in the strong colour.

## Shared components

`components/ui`: `ProgressBar` (aria progressbar, ink past 100%), `Sheet` (native `<dialog>`, so focus trapping and Escape need no library), `Stepper` (half-serving steps, 44 px buttons), `ChoiceGroup` (radio semantics, wraps instead of scrolling sideways), `TextField` (label, hint, error and suffix wired for screen readers; takes react-hook-form's `register`). `components/shared/screen.tsx`: `ScreenHeader`, `SectionTitle`. Diary rows and their states: `EntryRow`; offline and failure lines: `SyncStatus`, `DiaryNotice` (all in `features/food-diary`).

## Real data only

Every screen reads and writes Supabase; the design-time fixtures are gone. Loading shows nothing rather than placeholder numbers, errors say what happened with a Try again button, and empty states say why they are empty and what to do next.

On Progress, a day with nothing logged is a flat grey mark on the week chart and a dashed cell on the month grid, never a 0 kcal bar.

## Motion

Colour transitions of 150 ms on interactive elements, bar widths ease over 300 ms when a value changes, and the food sheet rises 24 px over 200 ms (off with reduced motion). Nothing loops or bounces.

## Honesty rules for screens

- No sample numbers on real screens. A section that isn't wired to data shows what it will contain and says "Not built yet".
- Empty states say why they are empty and what to do next.
- Estimated foods are labelled as estimates wherever their numbers appear.
