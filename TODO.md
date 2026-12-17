# TODO: D-Wedding

Tick a task (`- [x]`) only when it is done and verified. Details for each phase are in docs/implementation.md.

## Phase 0: Setup
- [x] Scaffold Next.js 16 (pnpm, TypeScript strict, Tailwind v4, ESLint, `src/`, `@/*`)
- [x] Add Prettier with the Tailwind plugin
- [x] Init shadcn/ui and map design tokens into `@theme`
- [x] Install runtime and dev dependencies
- [x] Write `env.ts` / `env.client.ts` (Zod) and `.env.example`
- [x] Add `firebase.json`, deny-all `firestore.rules`, `firestore.indexes.json`
- [x] Add package scripts (dev, build, lint, typecheck, test, test:rules, test:e2e, emulators, seed:admin)
- [x] `git init` and `.gitignore`
- [x] Unit test: env schema rejects missing and invalid values
- [x] Check: typecheck, lint, build pass

## Phase 1: Data layer and rules
- [x] `types.ts` and `schemas.ts` for all docs and forms
- [x] `limits.ts`, `usernames.ts`, `winners.ts`, `blind.ts` with unit tests
- [x] Firebase client (emulator aware) and Admin SDK (`server-only`)
- [x] Firestore rules and indexes from database.md
- [x] `PhotoStore` interface, Cloudinary and fake implementations
- [x] `scripts/seed-admin.ts` (admin user, claim, `settings/event`, `contest/picks`, `reveal/current`)
- [x] Rules tests on the emulator
- [x] Check: unit tests, rules tests, seed runs twice cleanly

## Phase 2: Auth
- [x] `signUp` server action (code, toggle, transaction, rollback)
- [x] Login form and `/api/session` (create and clear)
- [x] `auth/session.ts` guards with `checkRevoked`
- [x] `proxy.ts` redirects and role-guarded layouts
- [x] Landing page with `?code=`, sign-up page, admin login page
- [x] Logout for guests and admin
- [x] Unit tests for sign-up errors
- [x] Check: browser flow (sign up, reload, logout, role redirects)

## Phase 3: Drive and upload
- [x] Image prep: HEIC fallback, resize to 2560 px, re-encode, dimensions
- [x] `POST /api/photos` with reserve, upload, commit, compensate
- [x] `useUploadQueue` and `UploadQueue` (parallel, progress, retry)
- [x] Drive page with slots left and capped picker
- [x] `deletePhoto` action and confirm dialog
- [x] Live settings listener, `ClosedBanner`, disabled buttons
- [x] Tests: route validation, reserve/compensate, 6 parallel reserves give 5
- [x] Check: phone-width browser test of upload, cap, delete, toggle

## Phase 4: Feed and likes
- [x] Live first 20 + cursor pages + `InfiniteScrollSentinel`
- [x] `NewPhotosPill`
- [x] `FeedCard`, `InitialsAvatar`, `PhotoTile` with thumbnails
- [x] `toggleLike` action, optimistic throttled `LikeButton`, live "my likes"
- [x] Per-tile listeners for visible older tiles
- [x] Empty, loading and error states
- [x] Unit tests for the like transaction
- [x] Check: two-tab browser test of likes, pill and delete

## Phase 5: Admin
- [x] Admin shell (sidebar and mobile sheet)
- [x] Dashboard stats, blind top 5, uploads per hour, refresh
- [x] Settings switches with confirm
- [x] `listGalleryPage` blind server action
- [x] Masonry gallery with infinite scroll and blind `PhotoModal` actions
- [x] Guests page: disable/enable, set password
- [ ] Verify Cloudinary CORS for originals
- [x] Download all (desktop, streamed ZIP, progress)
- [x] Unit test for the stats function
- [x] Check: admin network data has no owner or like fields for photos
- [x] Check: browser test of toggle, moderation, disable, ZIP

## Phase 6: Winners
- [x] `togglePick`, `reorderPicks`, `lockWinners`, `unlockWinners` actions; `deletePhoto` refuses picked photos
- [x] Pick / unpick in `PhotoModal` with counter, `PickBadge` on tiles
- [x] `/admin/winners` with `RankedPickList`, remove, lock and unlock
- [x] `revealNext` action and `RevealControl`
- [x] `/winners` public page: waiting, reveal, finale, full screen, stage theme
- [x] Unit tests: pick limit, reorder, lock closes posting, unlock rule, reveal order, double reveal
- [x] Rules test: `reveal/current` readable signed out, `contest/picks` unreadable
- [x] Check: two-window reveal test, reload mid-reveal, no unrevealed data on `/winners`

## Phase 7: Polish and release
- [x] Design pass and `unslop` check
- [x] Accessibility pass (focus, keyboard, contrast, reduced motion)
- [x] Responsive check at 360, 768, 1280 px
- [x] Playwright e2e on emulators with the fake store (guest flow and winners reveal)
- [x] `code-reviewer` review and fixes
- [ ] Production Firebase, Cloudinary, Vercel and env vars
- [ ] Deploy rules and indexes, run `seed:admin` on production
- [ ] QR code with production URL and code
- [ ] Real-phone test on iOS and Android over mobile data
- [ ] Reveal rehearsal on the venue laptop and projector
- [ ] Day-of checklist written and shared with the couple
- [ ] Check: all acceptance checks in requirements.md pass on production
