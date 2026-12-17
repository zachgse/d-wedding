# Implementation

## Phases
Each phase ends usable and verified. There are eight phases, 0 to 7. Do them in order; `TODO.md` has the task checkboxes.

### Phase 0: Setup
1. Scaffold Next.js 16 with pnpm, TypeScript strict, Tailwind v4, ESLint, `src/`, `@/*` alias. Add Prettier with the Tailwind plugin.
2. Init shadcn/ui and map the design tokens into `@theme` (see design-system.md).
3. Add dependencies: `firebase`, `firebase-admin`, `zod`, `cloudinary`, `browser-image-compression`, `heic2any`, `client-zip`, `@dnd-kit/core`, `@dnd-kit/sortable`, `server-only`; dev: `vitest`, `@firebase/rules-unit-testing`, `firebase-tools`, `@playwright/test`, `tsx`.
4. Write `src/lib/env.ts` and `env.client.ts` with Zod, and `.env.example` (architecture.md › Environment variables).
5. Add `firebase.json` (auth + firestore emulators), `firestore.rules` (deny all), `firestore.indexes.json`.
6. Scripts: `dev`, `build`, `lint`, `typecheck`, `test`, `test:rules`, `test:e2e`, `emulators`, `seed:admin`.
7. `git init` and `.gitignore` (`.env*` except `.env.example`, service-account files, emulator logs).

**Verify:** `pnpm typecheck`, `pnpm lint`, `pnpm build` pass; a missing env var stops the dev server with a clear message (unit test on the env schema).

### Phase 1: Data layer and rules
1. `types.ts` and `schemas.ts` for every doc in database.md, plus form schemas.
2. Pure logic in `limits.ts` (`remainingSlots`, `canReserve`), `usernames.ts` (normalise, synthetic emails), `winners.ts` (`canPick`, `revealOrder`, `nextReveal`) and `blind.ts` (`toBlindPhoto`).
3. Firebase client (emulator aware) and Admin SDK (`server-only`).
4. Real `firestore.rules` and indexes from database.md.
5. `PhotoStore` interface with `cloudinary.ts` and `fake.ts`.
6. `scripts/seed-admin.ts` (admin, `settings/event`, `contest/picks`, `reveal/current`).

**Verify:** unit tests for limits, usernames, winners, `toBlindPhoto` and schemas; rules tests on the emulator prove guests cannot write anything, can read photos only when signed in, can read only their own likes and user doc, the admin can read users, nobody can read `contest/picks`, and anyone (signed out too) can read `reveal/current`; seed script runs twice against the emulator without error.

### Phase 2: Auth
1. `signUp` server action (event code, sign-up toggle, transaction, Auth user rollback).
2. Login form (client sign-in) and `POST/DELETE /api/session`.
3. `auth/session.ts`: `getSession`, `requireGuest`, `requireAdmin` with `checkRevoked`.
4. `proxy.ts` redirects; guest and admin layouts guard by role.
5. Landing page reads `?code=` and carries it to sign-up. Admin login page. `/winners` stays public.
6. Logout in both shells.

**Verify:** unit tests for the sign-up action (taken username, wrong code, sign-up off); manual check in the browser: sign up, reload stays logged in, logout, guest cannot open `/admin`, admin cannot open `/drive`.

### Phase 3: Drive and upload
1. Image prep in the browser: HEIC fallback, resize to 2560 px, re-encode, read dimensions.
2. `POST /api/photos`: validate, reserve, upload to `PhotoStore`, commit, compensate on failure.
3. `useUploadQueue` hook (parallel XHR with progress, retry) and `UploadQueue` component.
4. Drive page: live own photos, slots left, picker capped at remaining slots, `DriveSlot`.
5. `deletePhoto` server action and confirm dialog.
6. Live `settings/event` listener; `ClosedBanner`; buttons disabled when posting is off.

**Verify:** unit tests for reserve/compensate logic and the route's validation; an emulator test that 6 parallel reserves with limit 5 give exactly 5; browser check on a phone viewport: multi-upload 3, cap at 2 more, delete frees a slot, toggle off blocks upload and delete (UI and a direct request).

### Phase 4: Feed and likes
1. Feed: live first 20, older pages by cursor with `InfiniteScrollSentinel`, `NewPhotosPill`.
2. `FeedCard`, `InitialsAvatar`, `PhotoTile` with thumbnails.
3. `toggleLike` server action, optimistic `LikeButton` with throttle, live "my likes" collection-group query.
4. Per-tile live listener for older tiles while visible.
5. Empty, loading and error states.

**Verify:** unit tests for the like transaction (toggle twice returns to 0, never negative); browser check with two tabs: a like in one updates the other, a new upload shows the pill when scrolled down, deleting removes the card.

### Phase 5: Admin
1. Admin shell with sidebar / sheet.
2. Dashboard: `StatCard`s from aggregations, blind top 5, uploads per hour, refresh button.
3. Settings page with both switches and confirm on closing uploads.
4. Gallery: `listGalleryPage` server action returning blind photos, `MasonryGrid`, infinite scroll, blind `PhotoModal` with delete photo and disable this photo's owner.
5. Guests page: table with disable/enable and set password.
6. Download all: desktop-only, `showSaveFilePicker` + `client-zip` stream + progress. Check Cloudinary CORS first.

**Verify:** dashboard numbers match a seeded emulator dataset (unit test on the stats function); the network responses of every admin page contain no `uid`, `authorName` or `likeCount` for photos; browser check: toggle off reflects on a guest tab, delete from the modal removes the photo everywhere, a disabled guest's next request redirects to login, ZIP of a seeded set opens with every file.

### Phase 6: Winners
1. `togglePick`, `reorderPicks`, `lockWinners`, `unlockWinners` server actions with the transactions in database.md › Integrity rules; `deletePhoto` refuses picked photos.
2. Pick / unpick in `PhotoModal` with the "n / 10" counter, `PickBadge` on gallery tiles.
3. `/admin/winners`: `RankedPickList` (drag and up/down), remove, lock with confirm ("This also closes uploads"), unlock until the first reveal.
4. `revealNext` server action and `RevealControl` on `/admin/winners`.
5. `/winners` public page: `onSnapshot` on `reveal/current`, `StageWaiting`, `StageReveal` (photo, 2 s pause, rank and name), `StageFinale`, full-screen button, stage theme.

**Verify:** unit tests for pick limits, reorder set check, lock (also closes posting), unlock refused after a reveal, reveal order (last place first), double `revealNext` reveals one; rules test that `reveal/current` is readable signed out; browser check with `/winners` on a second window: each reveal shows within a few seconds, reload mid-reveal shows the latest, the finale appears after 1st place, and `/winners` network data holds only revealed winners.

### Phase 7: Polish and release
1. Design pass against design-system.md; check with the `unslop` skill.
2. Accessibility: focus, keyboard, contrast (including the env accent), reduced motion.
3. Responsive check at 360, 768 and 1280 px.
4. Playwright e2e with `PHOTO_STORE=fake` on the emulators: sign up → upload 2 → like → delete; admin picks 2 → locks → reveals both while a second page on `/winners` shows them.
5. Full review with the `code-reviewer` skill.
6. Production: Firebase project, Cloudinary account, Vercel project and env vars, deploy rules and indexes, run `seed:admin`.
7. QR code with the production URL and `?code=`; a real-phone test on iOS and Android over mobile data; a rehearsal of the reveal on the venue laptop and projector.
8. Day-of checklist: who watches usage (architecture.md › Watching usage on the day), when to close uploads, when to judge and lock winners, who runs the reveal, when to download.

**Verify:** every acceptance check in requirements.md passes on the production URL.

## Definition of done
A task counts as done only when:
- `pnpm typecheck`, `pnpm lint`, `pnpm test` and `pnpm build` pass; `pnpm test:rules` passes if rules or data access changed; `pnpm test:e2e` passes from Phase 7 on.
- UI changes are checked in the browser at a phone width and, for admin screens, a desktop width.
- No secrets are read, printed or committed; server-only modules import `server-only`.
- The doc that owns any changed decision, schema or flow is updated in the same change.
- The task is ticked in `TODO.md`.
