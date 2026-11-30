# Handoff: design, UI and frontend

From 2026-11-30, design, UI and frontend work on Nouri is done in Cursor. Backend, data and release work stays separate. This page says who owns what, where things are, and what is open.

Cursor picks up `AGENTS.md` and the rules in `.cursor/rules/` (`design-system.mdc`, `frontend.mdc`) on its own. The full visual rules and their reasons are in `docs/design.md`.

## Who owns what

| Area | Owner | Paths |
| --- | --- | --- |
| Screens, layout, components, copy, motion, accessibility | UI (Cursor) | `src/app/**`, `src/components/**`, view files in `src/features/**` (`*-view.tsx`, sheets, rows, forms), `src/app/globals.css`, `docs/design.md` |
| Data access and sync | Backend | `src/services/repositories/**`, `src/features/food-diary/sync-queue.ts`, `queue-model.ts`, `src/infrastructure/**` |
| Database, catalog | Backend | `supabase/**`, `catalog/**`, `src/types/database.types.ts` (generated) |
| Nutrition and goal rules | Backend, with tests | `src/domain/**` |
| Feature hooks | Shared: UI may change how a hook is used; a new query or write starts on the backend side | `src/features/**/use-*.ts` |
| Android build, release | Backend | `android/**`, `capacitor.config.ts`, `docs/release.md` |

When a screen needs data or a write that doesn't exist yet, add it under "Requests for the data layer" below instead of reaching into a repository or the database.

Work on a branch (`ui/<short-name>`), keep commits in the `type(scope): summary` format, and run the checks in `AGENTS.md` plus a 375 px light and dark browser check before merging.

## Screens

| Screen | Route | View |
| --- | --- | --- |
| Home | `/` | `src/features/dashboard/home-view.tsx` (`calorie-summary.tsx`, `macro-list.tsx`) |
| Diary | `/diary/` (`?date=YYYY-MM-DD`) | `src/features/food-diary/diary-view.tsx`, `entry-row.tsx` |
| Discover | `/discover/` (`?meal=`, `?date=`) | `src/features/food-search/discover-view.tsx` |
| Food sheet | opened from Discover and Diary | `src/features/food-diary/food-sheet.tsx` |
| Progress | `/progress/` | `src/features/nutrition-history/progress-view.tsx` |
| Profile | `/profile/` | `src/features/profile/profile-view.tsx`, `goals-form.tsx`, `delete-account.tsx` |
| Sign in | `/sign-in/` | `src/features/auth/sign-in-view.tsx` |
| Onboarding | `/onboarding/` | `src/features/auth/onboarding-view.tsx` |

Main tabs sit inside `AuthGate` and the bottom nav (`src/app/(main)/layout.tsx`); sign-in and onboarding use `src/app/(auth)/layout.tsx`.

## How to see real data locally

`npm run dev` talks to the live Supabase project (URL and publishable key in `.env.local`). Create a throwaway account on the sign-in screen (email confirmation is off), and delete it afterwards from Profile → Delete account. There is no sample data any more; don't add fixtures to production screens.

## Open UI work

Ready now:

1. **Offline search fallback.** Offline, Discover search shows "Search needs a connection". It could instead search the foods already cached on the device (recent foods and the Filipino dishes list) by name.
2. **Macro split rounding.** "Where today's calories came from" on Progress rounds each share on its own, so the three can add up to 99 or 101%. Use largest-remainder rounding, or show one decimal place.
3. **Stepper from 2.** The quantity stepper moves in half steps, so going down from 2 lands on 1.5. Decide whether whole-piece servings (pandesal, eggs) should step by 1.
4. **docs/design.md upkeep.** Keep the screens table and shared-components list current as screens change.

Needs the data layer first (see requests):

5. **"About you" editor on Profile.** The rows show real values, but Edit only says "not built yet". The columns exist (height, weight, date of birth, activity, goal, dietary preference) with check constraints, and the client may update them.
6. **Favorites.** `food_favorites` exists with RLS (read, add and remove own), but no repository, hook or UI uses it yet. A star in the food sheet and a Favorites section in Discover would use it.

Blocked:

7. **App icon and splash.** Waiting for a designer. When the source art arrives, generate the Android sizes with `@capacitor/assets` and replace the Capacitor defaults in `android/app/src/main/res/`.
8. **Password reset and "check your email" screens.** Waiting for an email (SMTP) sender; see README, Sign-in.
9. **Store screenshots.** Take them from a release build on a phone with a real account (see `docs/release.md`).

## Requests for the data layer

Add a line here when a screen needs something new. The backend side picks it up.

| Request | For | Status |
| --- | --- | --- |
| `updateProfileDetails` repository call and `useUpdateProfile` hook (optimistic, rollback on error) | About you editor | Open |
| Favorites: repository calls, `useFavorites` / `useToggleFavorite` hooks | Favorites | Open |

## Things that look odd but are on purpose

- Progress charts are plain divs, not Recharts. They are small and need nothing more yet.
- Over-target bars are ink, not red and not accent.
- A diary entry still saving can be opened and edited; the edit queues behind the add.
- Every past day on Progress is compared with today's target (there is no target history yet). The screen says so.
