# CLAUDE.md: D-Wedding

## Overview
A photo-sharing web app for one wedding. Guests sign up with a username and password, upload up to `PHOTO_LIMIT` photos to a personal drive, and browse and like everyone's photos in a live feed. The admin judges photos blind (no names or likes), sees stats, moderates, closes uploads, picks up to `WINNER_LIMIT` ranked winners and reveals them one by one on a public big-screen page (`/winners`) that follows the admin's phone live. Stack: Next.js 16 App Router, TypeScript, Tailwind v4, shadcn/ui, Firebase Auth + Firestore, Cloudinary, Vercel.

## Commands
| Task | Command |
|---|---|
| Dev server | `pnpm dev` |
| Emulators (auth, firestore) | `pnpm emulators` |
| Build | `pnpm build` |
| Type check | `pnpm typecheck` |
| Lint | `pnpm lint` |
| Unit tests | `pnpm test` |
| Rules tests (emulator) | `pnpm test:rules` |
| End-to-end tests | `pnpm test:e2e` |
| Seed admin and settings | `pnpm seed:admin` |

## Context index
| File | Contains |
|---|---|
| `docs/requirements.md` | Scope: goal, users, requirements R1–R34, out of scope, acceptance |
| `docs/architecture.md` | Stack, file structure, data flows, env vars, decisions, constraints, risks, usage watching |
| `docs/database.md` | Firestore schemas, indexes, rules, integrity rules, seed |
| `docs/design-system.md` | Direction, tokens, type, layout, components, accessibility |
| `docs/implementation.md` | Phases 0–7 with verification, definition of done |
| `docs/deployment.md` | Production runbook: Firebase, Cloudinary, Vercel, seed, QR, verification |
| `docs/day-of-checklist.md` | Roles and checklist for the event day |
| `TODO.md` | Phase-by-phase task checklist |

Read only the docs a task needs.

## Agent guidelines
- Work through `TODO.md` in order, one phase at a time. Tick a task only when it is done and verified.
- Load skills for the task: `web-development` always; `nextjs-development` for routes, actions, proxy and caching; `react-development` for components and hooks; `react-component-maxing` for shared components; `firebase` and `database-design` for Firestore code and rules; `typescript-type-safety` for schemas; `ui-snippets` before any animation; `frontend-design` for new screens; `testing` for tests.
- New UI goes in a feature folder under `src/features/`. Pages compose feature components and stay thin. Only feature-agnostic pieces go in `src/components/shared`; shadcn primitives stay in `src/components/ui`.
- When a decision, schema, flow or env var changes, update the doc that owns it in the same change.

## Safety and quality
- Before a task is done: `pnpm typecheck`, `pnpm lint`, `pnpm test`, `pnpm build`; `pnpm test:rules` when rules or data access change; browser check for UI changes at phone width (and desktop for admin).
- Never read, print or commit `.env*` files, service-account JSON or Cloudinary secrets.
- No commits or pushes unless asked.

## Guardrails
- All Firestore writes go through the server (Admin SDK). Rules deny every client write. Never loosen this.
- The photo limit comes only from `PHOTO_LIMIT` on the server; never hardcode it or copy it to a `NEXT_PUBLIC_` variable.
- `photoCount`, `likeCount`, `contest/picks` and `reveal/current` change only inside transactions.
- The admin side is blind: admin photo data goes through `toBlindPhoto()` on the server and never includes `uid`, `authorName` or `likeCount`. Never read `photos` from the admin's browser.
- `reveal/current` holds only revealed winners; never write unrevealed picks to any doc a browser can read.
- Server-only modules (`firebase/admin`, `photo-store`, `env.ts`) import `server-only`.
- Do not add the out-of-scope features listed in requirements.md without asking.
- Do not touch the older `../wedding-photo-upload` project.
