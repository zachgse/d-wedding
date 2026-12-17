# Design system

## Direction
Quiet and elegant, like a well-printed wedding invitation: warm paper tones, a refined serif for names and headings, and the photos as the only strong colour. Mobile-first for guests holding a phone in one hand at a reception. The admin side uses the same tokens in a denser, desktop-friendly layout. The big-screen reveal (`/winners`) flips to a dark theater mode so photos glow on a projector. No gradients, glows or emoji labels.

## Tokens
```css
:root {
  /* colour */
  --bg: #faf7f2;          /* paper */
  --surface: #ffffff;
  --surface-muted: #f3eee6;
  --ink: #2b2622;         /* main text */
  --ink-muted: #6f655c;   /* secondary text, at least 4.5:1 on --bg */
  --line: #e6ded3;
  --accent: var(--event-accent, #8a6a4f); /* from NEXT_PUBLIC_ACCENT_COLOR */
  --accent-ink: #ffffff;  /* text on accent; check contrast for custom accents */
  --danger: #a33a2c;
  --like: #b8433a;

  /* spacing (4 px base) */
  --space-1: 4px; --space-2: 8px; --space-3: 12px; --space-4: 16px;
  --space-6: 24px; --space-8: 32px; --space-12: 48px;

  /* radii */
  --radius-sm: 6px; --radius-md: 10px; --radius-lg: 16px; --radius-full: 999px;

  /* shadow */
  --shadow-card: 0 1px 2px rgb(43 38 34 / 0.06), 0 4px 12px rgb(43 38 34 / 0.05);
  --shadow-modal: 0 12px 40px rgb(43 38 34 / 0.18);

  /* motion */
  --ease-out: cubic-bezier(0.2, 0.8, 0.2, 1);
  --dur-fast: 120ms; --dur-base: 200ms; --dur-slow: 320ms;
}
```
```css
/* big screen (/winners) only */
[data-theme="stage"] {
  --bg: #14110f;
  --ink: #f6f1ea;
  --ink-muted: #b9aea3;
  --line: #2e2824;
  --dur-reveal: 900ms;     /* photo fade-in */
  --reveal-delay: 2000ms;  /* pause before rank and name */
}
```
These map to Tailwind v4 `@theme` variables so shadcn components pick them up.

## Type
| Use | Font | Size |
|---|---|---|
| Couple's names (landing) | Cormorant Garamond 500 | 40 px mobile, 56 px desktop |
| Page titles | Cormorant Garamond 500 | 28 px |
| Section headings | Figtree 600 | 18 px |
| Body, buttons, inputs | Figtree 400/500 | 16 px (never smaller on inputs, to stop iOS zoom) |
| Meta (names on tiles, counts, time) | Figtree 500 | 13–14 px |
| Dashboard numbers | Figtree 600, tabular figures | 32 px |
| Big screen: rank ("3rd place") | Figtree 600, uppercase, tracking 0.12em | `clamp(20px, 2.5vw, 40px)` |
| Big screen: winner's name | Cormorant Garamond 500 | `clamp(48px, 6vw, 112px)` |
| Big screen: waiting title | Cormorant Garamond 500 | `clamp(40px, 5vw, 88px)` |

Both fonts load through `next/font/google` with `display: swap`.

## Layout
```
Guest (phone)                    Admin (desktop)
+----------------------+         +--------+-----------------------------+
| Anna & Ben   [menu]  |         | Logo   | Dashboard                   |
+----------------------+         | Dash   | [stat][stat][stat][stat]    |
| [banner if closed]   |         | Gallery| [top 5]      [per hour]     |
| +------------------+ |         | Guests |                             |
| | (JD) Juan D.     | |         | Setting|                             |
| | [   photo      ] | |         |        |                             |
| | (heart) 12       | |         +--------+-----------------------------+
| +------------------+ |
+----------------------+
| Feed  |  My drive    |  bottom nav, 56 px, safe-area padding
+----------------------+
```
- Breakpoints: base (360+), `sm` 640, `md` 768, `lg` 1024.
- Guest content is one column, max width 560 px, centred on larger screens.
- Admin: sidebar from `lg`; below that, a top bar with a menu sheet.
- Masonry gallery: CSS `columns` 2 (base), 3 (`md`), 4 (`lg`), 5 (1440+), gap 8 px. Tiles use `break-inside: avoid` and `aspect-ratio: width / height`.
- Drive: 2-column grid of slots; empty slots show a dashed "Add photo" tile.
- Admin winners page: a vertical ranked list (rank number, thumbnail, up/down, remove, drag handle), the "n / 10 picked" counter, then a lock button. After locking, the list becomes read-only and a large "Reveal next: 4th place" button sits at the bottom, thumb-reachable on a phone, with "6 of 10 revealed" above it.

```
Big screen (/winners), 16:9, dark stage
+--------------------------------------------------+
|                                                  |
|            [  winning photo, contained  ]        |
|                                                  |
|                   3RD PLACE                      |
|               Juan Dela Cruz                     |
+--------------------------------------------------+
Final: grid of all winners, 1st place larger, rank + name under each.
```
- The photo is `object-fit: contain` within about 75 vh, so no photo is cropped. Rank and name sit below it.
- A "Full screen" button (Fullscreen API) in the corner, hidden after 3 s without mouse movement. The cursor hides too.
- Designed for 1920x1080; readable from the back of a room at 1280x720.

## Components
| Component | Notes |
|---|---|
| `Button` (shadcn) | Variants: primary (accent), secondary (surface, line border), ghost, destructive. Min height 48 px on guest screens. |
| `Input`, `Label`, `Form` (shadcn) | Errors under the field in `--danger`, linked with `aria-describedby`. |
| `InitialsAvatar` | Circle with up to 2 initials on `--surface-muted`. Sizes 32 / 40. |
| `PhotoTile` | Image with reserved aspect ratio, blur-up placeholder colour, optional footer slot. Used by feed, drive and gallery. |
| `FeedCard` | `InitialsAvatar` + name + relative time, `PhotoTile`, `LikeButton`. |
| `LikeButton` | Heart outline / filled `--like`, count beside it, `aria-pressed`. Small pop on like (from `ui-snippets`), none with reduced motion. |
| `NewPhotosPill` | Floating pill at the top of the feed, scrolls to top on tap. |
| `MasonryGrid` | CSS columns wrapper. Takes items and a render function. |
| `InfiniteScrollSentinel` | IntersectionObserver trigger with a loading row and an "end" state. |
| `DriveSlot` | Filled (thumbnail + delete) or empty (add). Shows upload progress over the thumbnail. |
| `UploadQueue` | Per-file row: thumbnail, progress bar, retry or error text. |
| `ClosedBanner` | Full-width notice in `--surface-muted` with the text "Uploads are closed". |
| `PhotoModal` (shadcn `Dialog`) | Admin only and blind: full image plus actions (pick / unpick as winner with the "n / 10" count, delete, disable this photo's owner). No name, no like count. Esc and backdrop close it. |
| `PickBadge` | Small accent ribbon on gallery tiles that are picked, showing the current rank. |
| `RankedPickList` | Sortable list (`@dnd-kit/sortable`) with drag handles and up/down buttons for keyboard and touch. |
| `RevealControl` | Admin "Reveal next" button with the next rank, progress ("6 of 10 revealed"), disabled while the action runs. |
| `StageReveal` | Big screen: photo fades in, then rank and name rise in after `--reveal-delay`. |
| `StageWaiting` | Couple's names and "Waiting for the reveal…", with a slow breathing dot. |
| `StageFinale` | Final grid of all winners, 1st place spanning two columns. |
| `StatCard` | Label + big number. |
| `ConfirmDialog` (shadcn `AlertDialog`) | For delete photo, disable guest, close uploads. |
| `Toaster` (shadcn `Sonner`) | Success and error toasts. |
| `EmptyState` | Short serif line plus one action, for an empty feed, drive or gallery. |

## Accessibility
- Text contrast at least 4.5:1, large text and icons at least 3:1. The accent from env is checked at startup and `--accent-ink` switches to `--ink` if white fails.
- Visible focus ring: 2 px `--accent` outline with 2 px offset on every interactive element.
- Everything works with a keyboard: the modal traps focus and returns it to the tile; the gallery tiles are buttons.
- Images have alt text such as "Photo by Juan Dela Cruz".
- Upload progress uses `role="progressbar"` with values; toasts are announced with `aria-live`.
- Tap targets at least 48x48 px on guest screens.
- `prefers-reduced-motion` turns off the like pop, the pill slide and fade-ins. On the big screen the photo and the name still appear in the same order, without movement.
- The big screen announces each reveal in an `aria-live="polite"` region ("3rd place: Juan Dela Cruz"), and its photos have alt text "Winning photo, 3rd place".
- Ranks in `RankedPickList` can be changed with the keyboard (up/down buttons and dnd-kit's keyboard sensor).
