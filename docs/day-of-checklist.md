# Day-of checklist

Fill in the names before the day and share this page with the couple.

| Role | Who |
|---|---|
| Watches usage | ______ |
| Closes uploads | ______ |
| Judges and locks winners | ______ |
| Runs the reveal (admin phone) | ______ |
| Runs the big screen laptop | ______ |

## Days before
- [ ] Production deployed, rules and indexes deployed, admin seeded.
- [ ] Rehearsal done on the venue laptop and projector; test data reset.
- [ ] QR table cards printed (with plain URL and code as backup).
- [ ] Admin logged in on the organiser's phone; password stored safely (there is no recovery).
- [ ] Laptop for `/winners` on wired internet or a phone hotspot, screen sleep off.

## During the event
- [ ] Check usage every hour: Firebase console → Firestore → Usage (reads vs 50k a day), Cloudinary → Usage (credits vs 25), Vercel → Usage → Functions (errors).
- [ ] If Firestore reads pass about 40k, close uploads early or ask guests to close the feed tab.
- [ ] A guest forgot their password: Admin → Guests → Set password.
- [ ] Unwanted photo: Admin → Gallery → open it → Delete (or disable its owner).

## Judging and winners
- [ ] When to close uploads: ______ (Admin → Settings → Uploads and deletes off). Locking winners also closes uploads.
- [ ] Judge in Admin → Gallery; pick up to the winner limit; order them on Admin → Winners.
- [ ] Lock winners (you can unlock until the first reveal).
- [ ] Open `/winners` on the laptop, press Full screen, test it shows "Waiting for the reveal…".
- [ ] On the admin phone press "Reveal next" once per winner, last place first. Wait for the name to appear before pressing again.
- [ ] If the screen goes blank or reloads: it shows the latest reveal on its own. Do not press Reveal again.

## After the event
- [ ] Download all (desktop Chrome or Edge, Admin → Gallery). Open the ZIP and check the file count against the dashboard.
- [ ] Keep the app running for guests to browse for as long as you like; Cloudinary and Firebase free limits apply.
