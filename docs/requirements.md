# Requirements

## Goal
Guests at one wedding share photos from their phones during the event. Each guest gets a small personal drive of photos (a limit set by env, default 5). Uploading a photo posts it to a shared, live photo feed that guests can like. The couple's admin watches the numbers, browses every photo in a masonry gallery, removes anything unwanted, closes uploads when the event ends and downloads everything afterwards. The couple also judges the photos without seeing who took them, picks up to 10 winners, and reveals them one by one on a big screen that follows the admin's phone live.

## Users
| User | Situation | How they get in |
|---|---|---|
| Guest | 100–300 wedding guests on phones (iOS Safari, Android Chrome), often on weak venue Wi-Fi. Not technical. | Scans the QR code on the table card (it carries the event code), signs up with full name, username and password, then logs in with username and password. |
| Admin | The couple or an organiser, on a phone during the event and a desktop afterwards. Judges the photos blind and runs the winners reveal from their phone. | One account seeded from env (`ADMIN_USERNAME`, `ADMIN_PASSWORD`) by a script. Logs in at `/admin/login`. Manages only: cannot post or like. |
| Audience | Everyone at the reception watching a projector or TV during the winners reveal. | A venue laptop opens `/winners` with no login. |

## In scope

### Accounts
- **R1** Sign-up needs full name (1–50 chars), username (3–20 chars, `[a-z0-9_]`, case-insensitive, unique) and password (at least 6 chars). It also needs the event code, which the QR link fills in.
- **R2** Sign-up is refused if the event code is wrong or sign-up is turned off by the admin.
- **R3** Log in with username and password. The session lasts across visits on that device until logout.
- **R4** There is no password recovery. The admin can set a new password for any guest.
- **R5** A disabled guest is signed out and cannot log in again. Their photos stay until the admin deletes them.

### Guest: drive
- **R6** The drive (`/drive`) shows the guest's photos and how many slots are left (`PHOTO_LIMIT − current`).
- **R7** One picker opens the camera or the gallery and allows multi-select, capped at the slots left.
- **R8** Before upload each image is converted from HEIC if needed, resized to a long edge of at most 2560 px and re-encoded, which strips EXIF and GPS data.
- **R9** Each file shows its own progress and can be retried on failure. A slot is used only when its upload succeeds.
- **R10** The server enforces the limit and the posting toggle. Two tabs or a crafted request cannot exceed the limit.
- **R11** A guest can delete their own photo to free a slot. Deleting removes the photo, its likes and the stored file.
- **R12** Uploading a photo posts it to the feed at once. There are no captions.

### Guest: feed
- **R13** The feed (`/feed`) shows all photos, newest first, with the poster's full name and an initials avatar.
- **R14** The newest 20 photos update live. Older photos load by infinite scroll.
- **R15** New photos arriving while the guest is scrolled down show a "N new photos" pill instead of moving the page.
- **R16** A like button toggles the guest's like (one per guest per photo) and shows the live count. Who liked is not shown.

### Posting toggle
- **R17** When the admin turns posting off, uploads and deletes are refused by the server. Open guest screens disable those buttons and show "Uploads are closed" right away. Browsing and liking keep working.

### Admin
The admin side is **blind**: no admin screen shows who posted a photo or how many likes it has, so the couple can judge the photos fairly. The data the admin's browser receives for photos leaves out the owner and the like count; hiding them in the UI is not enough.

- **R18** The dashboard shows guests registered, photos uploaded, total likes, guests with 0 photos, the top 5 most-liked photos (photos only, no names or counts) and uploads per hour. It loads on open and has a refresh button.
- **R19** Settings has two switches: posting on/off and sign-up on/off.
- **R20** The gallery shows every photo in a masonry grid with infinite scroll. Space is reserved from stored dimensions so the grid does not jump.
- **R21** Clicking a photo opens a modal with the full image and actions to pick it as a winner, delete it, or "Disable this photo's owner". It shows no name and no like count.
- **R22** The guests page lists every guest (name, username, photo count, status) with actions to disable or enable them and to set a new password. It shows no photos.

### Winners
- **R26** From the gallery modal, the admin picks up to `WINNER_LIMIT` photos (env, default 10). A counter shows "n / 10 picked".
- **R27** The winners page (`/admin/winners`) lists the picks as photos only and lets the admin put them in rank order (1st to last) by dragging or with up/down buttons, and remove picks.
- **R28** "Lock winners" freezes the picks and turns posting off if it is still on. "Unlock" is available only until the first reveal. A picked photo cannot be deleted.
- **R29** After locking, the admin presses "Reveal next" on the winners page. Reveals go from the last rank up to 1st. The admin sees which rank is next and how many are left.
- **R30** `/winners` is a public, read-only big-screen page with no login. Before the first reveal it shows "Waiting for the reveal…". Each "Reveal next" appears on it live, without a refresh.
- **R31** Each reveal shows the photo full-screen first, then after about 2 s the rank and the winner's full name. Like counts are never shown.
- **R32** After the last reveal, `/winners` shows a final grid of all winners with rank and name.
- **R33** Winners that have not been revealed never reach the `/winners` page's browser, so the page source cannot spoil the result.
- **R34** Guests' feeds do not change when winners are announced (no badges).
- **R23** "Download all" (desktop Chrome or Edge only) streams a ZIP of every photo to disk with a progress bar. On small screens it is hidden with a note to use a computer.

### Config and branding
- **R24** The photo limit, winner limit, event code, event ID, admin credentials, Cloudinary keys and Firebase config come from env vars. They are validated at startup and the app refuses to start if any is missing or invalid.
- **R25** The couple's names, the date and the accent colour come from env vars.

## Out of scope
- More than one event or couple at a time (the `EVENT_ID` makes reuse possible, but there is no multi-tenancy).
- Captions, comments, showing who liked, profile pictures, direct messages.
- Winner badges in the guest feed, guest voting for winners, resetting a reveal to run it again.
- Email, password reset by email, social login.
- Video uploads.
- Signed or expiring image URLs (Cloudinary URLs are public but unguessable; the pages are behind login).
- Automatic expiry or deletion of photos.
- Native apps and offline upload queues that survive closing the tab.

## Acceptance
1. A guest scans the QR code, signs up, uploads 3 photos at once and sees them in the drive and at the top of the feed within a few seconds on a phone.
2. With 3 photos, the picker allows at most 2 more. Uploading 3 at once from two tabs ends with exactly 5 photos.
3. Deleting a photo frees a slot and removes it from every open feed.
4. Liking a photo on one phone updates the count on another phone without a refresh. Tapping again removes the like.
5. Turning posting off on the admin phone disables upload and delete on an open guest phone within a few seconds, and a crafted upload request returns an error.
6. A disabled guest is logged out on their next request and cannot log in.
7. The dashboard numbers match the data. The gallery scrolls through every photo with no layout jumps.
8. "Download all" on desktop Chrome saves a ZIP containing every photo.
9. No admin screen shows a poster's name or a like count for any photo, and the photo data sent to the admin's browser contains neither.
10. The admin picks 10 photos, orders them and locks them; picking an 11th is refused, and posting is off after locking.
11. With `/winners` open on a second device, each "Reveal next" on the admin phone shows the next winner (last rank first) within a few seconds, photo first and then rank and name. The final grid appears after the last one.
12. Before a winner is revealed, nothing about it appears in `/winners` network responses or page source.
13. Changing `PHOTO_LIMIT` or `WINNER_LIMIT` and restarting changes the limit everywhere, with no code change.
14. Type check, lint, unit tests, rules tests, the Playwright test and the build all pass.
