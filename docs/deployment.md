# Deployment runbook

Do these in order. Never commit `.env*` files or the service-account JSON. Use your real event values in place of the examples.

## 1. Firebase
1. Create a Firebase project (Spark plan). Note the project ID.
2. Authentication → Sign-in method → enable **Email/Password**.
3. Firestore Database → create in **production mode**, in a region close to the venue.
4. Project settings → General → add a **Web app**. Copy its six config values into the `NEXT_PUBLIC_FIREBASE_*` variables.
5. Project settings → Service accounts → **Generate new private key**. Put the JSON on one line in `FIREBASE_SERVICE_ACCOUNT_KEY`. Delete the downloaded file afterwards.
6. Deploy rules and indexes:
   `pnpm exec firebase login`, then
   `pnpm exec firebase deploy --only firestore:rules,firestore:indexes --project <project-id>`
7. After the first Vercel deploy: Authentication → Settings → **Authorized domains** → add the Vercel domain.

## 2. Cloudinary
1. Create a free account. Copy the cloud name, API key and API secret.
2. Set `CLOUDINARY_CLOUD_NAME`, `CLOUDINARY_API_KEY`, `CLOUDINARY_API_SECRET` (server) and `NEXT_PUBLIC_CLOUDINARY_CLOUD_NAME` (same cloud name).
3. Settings → Security: leave "Restricted image types" as they are; JPEG and WebP are used.
4. **CORS check for Download all** (after the first real upload):
   `curl -sI -H "Origin: https://<your-vercel-domain>" "<an original photo url>" | grep -i access-control`
   You should see `access-control-allow-origin`. If not, Download all will fail: use the fallback in architecture.md › Known risks.

## 3. Vercel
1. Push the project to a Git repository and import it in Vercel (framework: Next.js).
2. Environment variables (Production):

| Variable | Value |
|---|---|
| `EVENT_ID` | e.g. `anna-ben-2027` (lowercase, digits, dashes) |
| `EVENT_CODE` | the sign-up code printed in the QR link |
| `PHOTO_LIMIT`, `WINNER_LIMIT` | e.g. `5`, `10` |
| `PHOTO_STORE` | `cloudinary` |
| `FIREBASE_SERVICE_ACCOUNT_KEY` | the one-line JSON |
| `CLOUDINARY_*` | from step 2 |
| `NEXT_PUBLIC_FIREBASE_*` | from step 1 |
| `NEXT_PUBLIC_USE_EMULATORS` | `false` |
| `NEXT_PUBLIC_CLOUDINARY_CLOUD_NAME` | cloud name |
| `NEXT_PUBLIC_COUPLE_NAMES`, `NEXT_PUBLIC_EVENT_DATE`, `NEXT_PUBLIC_ACCENT_COLOR` | branding (`#` hex) |

`ADMIN_USERNAME` and `ADMIN_PASSWORD` are not needed on Vercel; they are only read by the seed script.
3. Deploy. The build fails with a clear message if a variable is missing or invalid.

## 4. Seed the production admin
Run the seed from your computer against the **production** project, with the production values in a temporary env file (not committed):
`pnpm exec tsx --conditions=react-server --env-file=.env.production.local scripts/seed-admin.ts`
Use a long `ADMIN_PASSWORD`. It is safe to run twice. Then delete the temporary env file.

## 5. QR code
`pnpm qr https://<your-vercel-domain>` writes `qr/guest-signup.svg` and `.png` (print the SVG). The QR opens `/signup?code=…` with the code filled in. Print a table card with the plain URL and the code too, for guests whose camera does not scan.

## 6. Verify on production
- Guest flow on a real iPhone and a real Android phone **over mobile data**: sign up, upload 3 photos (include one HEIC from the iPhone camera), see them in the feed, like, delete.
- Admin on your phone: dashboard numbers, toggle uploads off (guest phone shows "Uploads are closed" within seconds), set a guest password, disable and enable a guest.
- On a desktop: Download all opens a valid ZIP.
- Winners rehearsal: pick, lock, unlock, lock again, reveal with `/winners` open on the venue laptop and projector. Then **reset test data**: delete test guests and photos from the Firebase console, and set `contest/picks` back to `photoIds: [], locked: false, revealedCount: 0` and `reveal/current` to `status: "waiting", total: 0, items: []`.
- Acceptance checks 1–14 in requirements.md.
