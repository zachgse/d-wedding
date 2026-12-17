# Architecture

## Tech stack
| Layer | Choice |
|---|---|
| Framework | Next.js 16 App Router, React 19, TypeScript (strict) |
| UI | Tailwind CSS v4, shadcn/ui, `next/font` |
| Validation | Zod at every boundary (env, forms, route handlers, server actions) |
| Auth | Firebase Auth (email/password with a synthetic email) + Firebase session cookies |
| Database | Cloud Firestore (only database), live reads through the client SDK `onSnapshot` |
| File storage | Cloudinary free plan (upload, delivery, thumbnails) |
| Image prep | `browser-image-compression`, `heic2any` (fallback for HEIC) |
| ZIP | `client-zip` streamed to disk with the File System Access API |
| Drag to reorder | `@dnd-kit/sortable` (keyboard support built in) |
| Hosting | Vercel Hobby |
| Tests | Vitest (unit), `@firebase/rules-unit-testing` on the Firestore emulator, Playwright (one end-to-end flow) |
| Package manager | pnpm |

## File structure
```
d-wedding/
  docs/                          project docs (this folder)
  scripts/seed-admin.ts          creates the admin Auth user with the admin claim
  firestore.rules                security rules (all writes go through the server)
  firestore.indexes.json         composite indexes
  firebase.json                  emulator config (auth, firestore)
  tests/
    unit/                        pure logic: limits, env schema, validation
    rules/                       Firestore rules against the emulator
    e2e/                         Playwright: signup -> upload -> like -> delete
  src/
    proxy.ts                     redirects pages without a valid session cookie
    app/
      layout.tsx                 fonts, branding tokens, Toaster
      page.tsx                   landing: sign up or log in (reads ?code=)
      (auth)/login/  (auth)/signup/
      (guest)/layout.tsx         guest shell + bottom nav, requires guest session
      (guest)/feed/  (guest)/drive/
      admin/login/
      admin/(panel)/layout.tsx   admin shell, requires admin claim
      admin/(panel)/page.tsx     dashboard
      admin/(panel)/gallery/  admin/(panel)/guests/  admin/(panel)/settings/
      admin/(panel)/winners/     pick order, lock, "Reveal next"
      winners/page.tsx           public big-screen reveal (no login)
      api/session/route.ts       POST create / DELETE clear session cookie
      api/photos/route.ts        POST one photo (multipart), returns the photo
    features/                    one folder per feature: components, hooks, actions
      auth/  feed/  likes/  drive/  upload/  event-settings/
      admin-dashboard/  admin-gallery/  admin-guests/  download-all/
      winner-picks/  winner-reveal/  big-screen/
    components/
      ui/                        shadcn primitives (owned code)
      shared/                    InitialsAvatar, PhotoTile, MasonryGrid,
                                 InfiniteScrollSentinel, ClosedBanner, EmptyState
    lib/
      env.ts  env.client.ts      Zod-validated env (server / public)
      firebase/client.ts         client SDK (emulator aware)
      firebase/admin.ts          Admin SDK, server-only
      auth/session.ts            getSession(), requireGuest(), requireAdmin()
      photo-store/               PhotoStore interface + cloudinary.ts + fake.ts
      limits.ts                  pure: remainingSlots(), canReserve()
      winners.ts                 pure: canPick(), revealOrder(), nextReveal()
      blind.ts                   toBlindPhoto(): strips uid, authorName, likeCount
      usernames.ts               normalise username, build synthetic email
      types.ts  schemas.ts       shared types and Zod schemas
```
Each feature folder owns its UI and data hooks. Pages stay thin: they read the session and compose feature components. Shared, feature-agnostic pieces live in `components/shared`.

## Data flow

### Sign-up
1. `/signup?code=…` posts the form to the `signUp` server action.
2. The action validates with Zod, checks `EVENT_CODE` and `settings/event.signupEnabled`, then in a Firestore transaction creates `usernames/{usernameLower}` (fails if taken) and `users/{uid}`, after creating the Auth user `{usernameLower}@guests.{EVENT_ID}.local` with the Admin SDK. If the transaction fails, the Auth user is deleted.
3. The client signs in with the client SDK, then calls the session step below.

### Login and session
1. The client calls `signInWithEmailAndPassword` with the synthetic email.
2. It posts the ID token to `POST /api/session`, which calls `createSessionCookie` (14 days) and sets an httpOnly, secure, sameSite=lax cookie.
3. `proxy.ts` sends visitors without the cookie to `/login` or `/admin/login`. Public paths: `/`, `/login`, `/signup`, `/admin/login`, `/winners`. Layouts and every server action call `verifySessionCookie(cookie, checkRevoked: true)`, so disabled users are rejected. The admin layout also requires the `admin` claim.
4. The client SDK stays signed in so `onSnapshot` listeners pass Firestore rules.

### Upload one photo
1. The drive caps the picker at `remainingSlots`. Each file is converted (HEIC), resized to 2560 px and re-encoded in the browser.
2. Each file is sent with XHR (for progress) to `POST /api/photos`. Several run in parallel.
3. The handler verifies the session, checks the type (JPEG or WebP) and size (at most 4 MB).
4. **Reserve:** a transaction reads `settings/event` and `users/{uid}`. It refuses if posting is off or `photoCount >= PHOTO_LIMIT`, else it increments `photoCount`.
5. The file goes to the `PhotoStore` (Cloudinary `upload_stream`, folder `d-wedding/{EVENT_ID}` (no uid, so asset URLs never reveal the owner to the blind admin), tag `EVENT_ID`).
6. **Commit:** `photos/{id}` is written with the URL, public ID and dimensions. If step 5 or 6 fails, a transaction decrements `photoCount` (and the stored file is destroyed if it exists).
7. Feeds and the drive see the new doc through `onSnapshot`.

### Delete a photo
`deletePhoto` server action: verify session (owner or admin), refuse for guests if posting is off. A transaction deletes `photos/{id}` and decrements the owner's `photoCount`. Then the likes subcollection is deleted in batches and the Cloudinary asset destroyed. A failure after the transaction is logged; the photo is already gone from every feed.

### Like
`toggleLike` server action: a transaction reads `photos/{id}/likes/{uid}`. If it exists it is deleted and `likeCount` decremented, else created and incremented. The button updates optimistically and repeat taps within about 1 s are ignored. Counts sync through `onSnapshot`.

### Feed
- A live query: `photos` ordered by `createdAt desc`, limit 20. Docs that arrive while the user is scrolled down are held and shown by the "N new photos" pill.
- Older pages: `getDocs` with `startAfter(lastDoc)`, triggered by an IntersectionObserver sentinel.
- Older tiles that are on screen subscribe to their own doc to keep the like count live, and unsubscribe when they leave the screen.
- "Did I like this": a live `collectionGroup('likes')` query where `uid == me`.

### Admin
- **Blind data:** the admin's browser never reads `photos` from Firestore directly. Every admin photo list (gallery pages, dashboard top 5, winner picks) comes from a server action or server component that maps docs through `toBlindPhoto()`, which keeps only `id`, `publicId`, `url`, `width`, `height` and `createdAt`. Owner-related actions take a photo ID and the server finds the owner.
- Dashboard: server component using Admin SDK aggregations (`count()`, `sum('likeCount')`, `count()` where `photoCount == 0`), the top 5 by `likeCount` (blind), and uploads per hour as one `count()` per hour between the first photo and now (at most 24 buckets).
- Gallery: `listGalleryPage(cursor)` server action, 30 blind photos per page, newest first. Not live; new uploads appear on the next page load.
- Settings: `updateEventSettings` server action writes `settings/event`. Guest screens listen to that doc.
- Moderation: `disablePhotoOwner(photoId)` (from the modal) and `disableGuest(uid)` (from the guests page) set Auth `disabled`, revokes refresh tokens and sets `users/{uid}.disabled`. `setGuestPassword` updates the Auth password.
- Download all: the browser gets the full blind photo list from a server action, asks for a save location (`showSaveFilePicker`), then streams `client-zip` over `fetch(url)` of each original into the file.

### Winners: pick and lock
1. In the gallery modal, `togglePick(photoId)` runs a transaction on `contest/picks`: refused if locked or if adding would pass `WINNER_LIMIT`; otherwise the ID is appended to or removed from `photoIds` (index 0 = 1st place).
2. `/admin/winners` loads the picks as blind photos. Reordering calls `reorderPicks(photoIds)`, which checks the set is unchanged and not locked.
3. `lockWinners()` sets `locked: true` and, in the same transaction, `settings/event.postingEnabled = false`. `deletePhoto` refuses any photo in `photoIds`.
4. `unlockWinners()` is refused once `revealedCount > 0`.

### Winners: reveal
1. `revealNext(expectedRank)` (admin only) runs a transaction: requires `locked`, `revealedCount < photoIds.length` and that the next rank equals `expectedRank` (the rank shown on the button). The next rank is `photoIds.length − revealedCount` (last place first). It reads that photo and its owner's name, appends `{ rank, publicId, url, width, height, name }` to `reveal/current.items`, increments `revealedCount`, and sets `status` to `revealing`, or `done` after rank 1.
2. `/winners` (public) listens to `reveal/current` with `onSnapshot`. Firestore rules let anyone read only that doc. It holds only revealed winners, so unrevealed ones never reach the browser.
3. When a new item arrives, the big screen shows the photo full-screen, then rank and name after about 2 s. When `status` is `done` it shows the final grid.
4. The big screen keeps no state of its own: reloading it, or opening it late, shows the latest revealed item (or the final grid).
5. `revealNext` is idempotent per press: the admin button is disabled while the action runs, and the transaction compares `expectedRank` with the next rank, so a double tap or two admin devices reveal only one.

## Integrations
| Service | Used for |
|---|---|
| Firebase Auth | Guest and admin accounts, session cookies, custom `admin` claim |
| Cloud Firestore | All app data, live listeners, aggregation queries |
| Cloudinary | Storing photos, delivering originals and `c_limit,w_600,f_auto,q_auto` thumbnails |
| Vercel | Hosting the Next.js app |

## Environment variables
All are validated with Zod in `src/lib/env.ts` (server) and `src/lib/env.client.ts` (public). The app fails to start if one is missing or invalid. `.env.example` lists them with placeholders.

| Variable | Side | Example / default | Purpose |
|---|---|---|---|
| `EVENT_ID` | server | `anna-ben-2027` | Cloudinary folder and tag, synthetic email domain |
| `EVENT_CODE` | server | `rose-garden-42` | Required to sign up; printed into the QR link |
| `PHOTO_LIMIT` | server | `5` | Photos per guest (integer 1–50) |
| `WINNER_LIMIT` | server | `10` | Most winners the admin can pick (integer 1–50) |
| `ADMIN_USERNAME` | seed script | `couple` | Admin login |
| `ADMIN_PASSWORD` | seed script | (secret) | Admin login |
| `FIREBASE_SERVICE_ACCOUNT_KEY` | server | (JSON, secret) | Admin SDK |
| `CLOUDINARY_CLOUD_NAME` | server | `my-cloud` | Uploads |
| `CLOUDINARY_API_KEY` | server | (secret) | Uploads |
| `CLOUDINARY_API_SECRET` | server | (secret) | Uploads, deletes |
| `PHOTO_STORE` | server | `cloudinary` or `fake` | `fake` for e2e tests and offline dev |
| `NEXT_PUBLIC_FIREBASE_*` | public | 6 keys from the Firebase console | Client SDK |
| `NEXT_PUBLIC_USE_EMULATORS` | public | `false` | Point SDKs at local emulators |
| `NEXT_PUBLIC_CLOUDINARY_CLOUD_NAME` | public | `my-cloud` | Building thumbnail URLs |
| `NEXT_PUBLIC_COUPLE_NAMES` | public | `Anna & Ben` | Branding |
| `NEXT_PUBLIC_EVENT_DATE` | public | `14 June 2027` | Branding |
| `NEXT_PUBLIC_ACCENT_COLOR` | public | `#8a6a4f` | Branding (hex) |

## Decisions
| # | Decision | Why |
|---|---|---|
| D1 | Cloudinary for files | Free with no card. Firebase Storage now needs the Blaze plan; Supabase is used by other projects. Built-in thumbnails make the gallery fast. |
| D2 | Firestore only, no RTDB | `onSnapshot` gives live likes and feed without websockets in Next.js. One database means one set of rules. |
| D3 | Every write goes through the server (Admin SDK); rules deny all client writes | The limit, the toggle and like counts cannot be bypassed from the browser. |
| D4 | Upload through a route handler, one photo per request | Simplest place to enforce the limit. A compressed photo fits Vercel's 4.5 MB body cap. XHR gives progress. |
| D5 | Reserve then commit with `photoCount` | Parallel uploads and two tabs cannot exceed the limit, and failed uploads give the slot back. |
| D6 | Session cookies with `checkRevoked` | Server-rendered guards without a loading flash; disabling a guest takes effect on their next request. |
| D7 | Synthetic emails, separate domains for guests and admin | Firebase Auth needs an email; guests never see it, and a guest username cannot collide with the admin. |
| D8 | `PHOTO_LIMIT` read only on the server and passed as a prop | One source of truth; no `NEXT_PUBLIC_` copy to drift. |
| D9 | Compressed image is the stored original | About 2560 px is enough for 8x10 prints, keeps uploads fast on venue Wi-Fi and strips GPS data. |
| D10 | `PhotoStore` interface with a fake implementation | Cloudinary has no emulator; tests and local dev can run without network. |
| D11 | Server actions for likes, deletes and admin actions; route handlers only for upload and session | Server actions are less code; upload needs streaming progress and session needs to set cookies from a token exchange. |
| D12 | CSS columns for masonry, dimensions stored on upload | No library, no layout shift. |
| D13 | Blind admin: photos reach the admin browser only through `toBlindPhoto()` on the server | Fair judging. Hiding fields in the UI would still leave names and likes in the network data. |
| D14 | Revealed winners live in a separate public doc, `reveal/current`, filled one at a time by the server | `/winners` can be public with no login, and unrevealed winners can never leak to it. |
| D15 | The admin's phone drives the reveal; the big screen only listens | Matches how a host runs the moment; a reload or late join of the big screen never loses its place. |
| D16 | Ranked picks revealed from last place to 1st | Builds to a climax; rank is simply the index in `photoIds`. |
| D17 | Locking winners also closes posting | The set of photos cannot change after judging, and owners cannot delete a winning photo. |

## Constraints
- Vercel functions accept request bodies up to 4.5 MB. The client targets at most about 2 MB per photo; the server rejects over 4 MB.
- Cloudinary free plan: 25 credits a month (1 credit = 1 GB storage, 1 GB bandwidth or 1,000 transformations), 10 MB max image size. Estimated use for 300 guests: 1,500 photos at about 1 MB = 1.5 GB storage, about 3,000 transformations, a few GB of bandwidth.
- Firestore free tier: 50k reads, 20k writes, 20k deletes per day.
- Mobile-first: works on the last two versions of iOS Safari and Android Chrome, down to 360 px wide.
- Secrets (`CLOUDINARY_API_SECRET`, `FIREBASE_SERVICE_ACCOUNT_KEY`, `ADMIN_PASSWORD`) are server-only and never reach the client bundle (`server-only` imports).

## Known risks
| Risk | Mitigation |
|---|---|
| Firestore reads near 50k/day with 300 live feeds and heavy liking | Live window capped at 20 docs; like throttle; per-tile listeners only while visible. Watch usage on the day (below). |
| `photoCount` drifts if a function dies between reserve and commit | Compensating transaction on every handled failure. An admin script can recount from `photos` if needed. |
| Cloudinary CORS blocks streaming originals for the ZIP | Verify in Phase 5. If blocked, add a `fl_attachment` URL or a small streaming proxy route. |
| A disabled guest's open tab keeps reading for up to 1 hour | Reads only; any action or page load is rejected at once by `checkRevoked`. |
| HEIC not converted by some iPhone browsers | `heic2any` fallback when the file type is `image/heic` or `image/heif`. |
| Venue Wi-Fi drops mid-upload | Per-file retry; slots given back on failure. |
| Venue Wi-Fi drops on the big-screen laptop during the reveal | Firestore reconnects on its own and the page shows the latest item; prefer a wired or phone-hotspot connection for that laptop. |
| A winner's owner is disabled or their account removed before the reveal | The reveal still uses the name stored in `users/{uid}`; disabling never deletes the user doc. |
| The admin judges from their own memory of who took a photo | Out of the app's control; the app only guarantees it shows no names or likes. |

## Watching usage on the day
- **Firestore:** Firebase console → Firestore → Usage. Check reads per day against 50k.
- **Cloudinary:** Console → Settings → Account / Usage. Check credits used against 25.
- **Vercel:** Project → Usage → Functions for errors and invocation counts.
- If Firestore reads pass about 40k, turn posting off early or ask guests to close the feed tab.
