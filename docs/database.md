# Database

## Type
Cloud Firestore (Firebase, free Spark plan) is the only database. Photos themselves live in Cloudinary; Firestore stores their metadata. The client SDK only reads (live `onSnapshot` listeners). Every write goes through the server with the Admin SDK, so security rules deny all client writes. Local development and tests use the Firebase emulators (auth, firestore) with project ID `demo-d-wedding`.

## Schemas
```ts
// users/{uid}
type UserDoc = {
  name: string;            // full name, 1-50 chars, shown in feed and admin
  username: string;        // as typed, for display
  usernameLower: string;   // lowercased, used for login and uniqueness
  photoCount: number;      // includes slots reserved by in-flight uploads
  disabled: boolean;
  createdAt: Timestamp;
};

// usernames/{usernameLower}
type UsernameDoc = {
  uid: string;             // created in the same transaction as users/{uid}
};

// photos/{photoId}
type PhotoDoc = {
  uid: string;             // owner
  authorName: string;      // copied from users/{uid}.name at upload
  publicId: string;        // Cloudinary public ID, used to delete
  url: string;             // Cloudinary secure_url of the original
  width: number;
  height: number;
  bytes: number;
  likeCount: number;
  createdAt: Timestamp;    // server timestamp
};

// photos/{photoId}/likes/{uid}
type LikeDoc = {
  uid: string;             // same as the doc ID; needed for the collection-group query
  createdAt: Timestamp;
};

// settings/event   (one doc)
type EventSettingsDoc = {
  postingEnabled: boolean; // uploads and deletes
  signupEnabled: boolean;
  updatedAt: Timestamp;
};
```
```ts
// contest/picks   (one doc, admin-only, never read by any browser)
type PicksDoc = {
  photoIds: string[];      // ranked: index 0 = 1st place; length <= WINNER_LIMIT
  locked: boolean;
  lockedAt: Timestamp | null;
  revealedCount: number;   // 0 until the first reveal
  updatedAt: Timestamp;
};

// reveal/current   (one doc, public read, written only by revealNext)
type RevealDoc = {
  status: "waiting" | "revealing" | "done";
  total: number;           // photoIds.length at lock time
  items: Array<{           // in reveal order: last place first, 1st place last
    rank: number;          // 1 = winner
    publicId: string;
    url: string;
    width: number;
    height: number;
    name: string;          // owner's full name, copied at reveal time
  }>;
  updatedAt: Timestamp;
};
```

The admin has no `users` doc. The admin is identified by the Auth custom claim `admin: true`.

Thumbnail URLs are not stored. They are built from `publicId` with the transformation `c_limit,w_600,f_auto,q_auto`.

## Design

### Indexes
| Query | Index |
|---|---|
| Feed and gallery: `photos` order by `createdAt desc` | single-field (automatic) |
| Drive: `photos` where `uid ==` order by `createdAt desc` | composite `uid ASC, createdAt DESC` |
| Top 5: `photos` order by `likeCount desc` | single-field (automatic) |
| Uploads per hour: `photos` where `createdAt >= a` and `< b`, `count()` | single-field (automatic) |
| Guests with 0 photos: `users` where `photoCount == 0`, `count()` | single-field (automatic) |
| My likes: collection group `likes` where `uid ==` | collection-group single-field exemption on `likes.uid` (ascending) |
| Guests page: `users` order by `name` | single-field (automatic) |

### Security rules (summary)
```
users/{uid}                 read: own doc, or admin          write: none
usernames/{name}            read: none                       write: none
photos/{id}                 read: signed in                  write: none
photos/{id}/likes/{uid}     read: resource.data.uid == me    write: none
{path=**}/likes/{uid}       read: resource.data.uid == me    (collection group)
settings/event              read: signed in                  write: none
contest/picks               read: none                       write: none
reveal/current              read: anyone (no auth)           write: none
everything else             deny
```
`reveal/current` is the only doc readable without signing in. It only ever holds winners that have already been revealed.

The admin is signed in, so rules would let the admin's client read `photos`. The app never does this: admin screens get photos only through server code that strips `uid`, `authorName` and `likeCount` (architecture.md › D13). A rules test does not cover this; a unit test on `toBlindPhoto()` and a check of the admin pages' network data do.
"Admin" in rules means `request.auth.token.admin == true`. Sign-up and the sign-up toggle are checked by the server with the Admin SDK, so no rule needs to allow reads before login.

### Integrity rules
- **Username uniqueness:** `usernames/{usernameLower}` and `users/{uid}` are created in one transaction. The Auth email `{usernameLower}@guests.{EVENT_ID}.local` is a second guard.
- **Photo limit:** `photoCount` is only changed inside transactions: +1 on reserve (refused if `>= PHOTO_LIMIT` or posting is off), −1 on failed upload or delete.
- **Like count:** the like doc and `likeCount` change together in one transaction. `likeCount` never goes below 0.
- **Delete order:** transaction (photo doc + `photoCount`), then likes in batches of up to 500, then the Cloudinary asset.
- **Picks:** `contest/picks` changes only inside transactions. A pick is refused when locked or when `photoIds.length == WINNER_LIMIT`. Reorder must keep the same set of IDs.
- **Lock:** `lockWinners` sets `locked: true`, `reveal/current` to `{ status: "waiting", total, items: [] }` and `settings/event.postingEnabled = false` in one transaction. `unlockWinners` is refused when `revealedCount > 0`.
- **Winning photos:** `deletePhoto` refuses any ID in `contest/picks.photoIds`, for the admin too.
- **Reveal:** `revealNext` appends exactly one item and increments `revealedCount` in one transaction; the next rank is `photoIds.length − revealedCount`. Refused when not locked or when all are revealed.
- **Recount:** `scripts/recount-photos.ts` (only if needed) sets each `photoCount` to the number of that user's `photos` docs.

### Seed
`pnpm seed:admin` reads `ADMIN_USERNAME` and `ADMIN_PASSWORD`, creates or updates the Auth user `{adminUsernameLower}@admin.{EVENT_ID}.local`, sets the custom claim `admin: true`, and creates these docs if they do not exist: `settings/event` with `postingEnabled: true`, `signupEnabled: true`; `contest/picks` with `photoIds: []`, `locked: false`, `revealedCount: 0`; `reveal/current` with `status: "waiting"`, `total: 0`, `items: []`. It is safe to run more than once.

## Migrations
Firestore has no schema migrations. Changes are made in code with Zod schemas as the source of truth (`src/lib/schemas.ts`). When a field is added, readers treat a missing field as its default until a one-off script under `scripts/` backfills it.

| # | Change | Script |
|---|---|---|
| 1 | Initial schema (this doc), including `contest/picks` and `reveal/current` | `seed-admin.ts` |
