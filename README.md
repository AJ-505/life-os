# Life OS

Everything, in one place.

Life OS is a place to run your life. Projects, tasks, deadlines, and focus — without juggling five different apps.

Live at **https://lifeos-track.vercel.app**

---

## What it is

Most people split their life across a task app, a calendar, a notes app, and whatever their team uses for collaboration. Life OS keeps it in one board. Private by default, collaborative when you want it to be.

## Board

The board is a grid of projects. Each project has its own colour, its own tasks, and lives in a column you can rearrange by dragging. Tasks drag between projects and reorder inside them.

Inside a task you get notes, subtasks, a due date with a 24-hour time, and the option to move it to another project. Subtasks are simple checkable items. Everything saves as you go.

Keyboard: hover any task and hit `f` to focus it, `e` to open it. `]` toggles the Focus panel, `[` toggles the sidebar.

## Calendar

The board has two views, switched from its header: **Board** and **Calendar** (`?view=calendar`). Calendar is a week grid, Monday first, with an all-day row on top. A dated task sits at its time as a one-hour block. A task due at midnight counts as all-day. Project target dates show as flags in the all-day row.

- Click a task to open it, the same dialog as on the board.
- Click an empty slot to add a task there. Pick its project in the popover.
- Drag a task to another day or time. It snaps to 15 minutes, and the top edge of the block is the new start. Drop it on the all-day row to clear the time.
- Drag a task from the Focus panel onto the grid to schedule it, or drag a block onto Focus to focus it.
- Give a dated task a repeat rule (daily, weekdays, weekly, monthly, yearly) in its details. Every occurrence shows in the week, and completing one moves the series to its next date instead of closing it. Clearing the date ends the series.

Spaces get the same view. A task that syncs to Google Calendar moves there too when you reschedule it. The pulled-back calendar is personal only: one member's Google calendar is not a feed a whole space should read.

## Focus

Focus is a second view of your tasks that doesn't move them out of their projects. Hit the crosshair on any task or drag it to the panel on the right. It stays where it was — Focus just holds a reference. Reorder, check off, or clear done items when you're finished. On mobile it slides in as a sheet.

## Timeline

Every dated task shows up in Timeline, grouped so you can scan what's actually urgent:

**Overdue · This hour · Today · Tomorrow · This week · Later**

Project target dates appear there too. You can check tasks off or add them to Focus without leaving the view.

## Goals

Goals is a personal progress tracker, separate from projects. Give a goal a name, then move its slider as you get closer. A goal is a percent, or a real number with a unit, such as 9 of 24 books.

- **Slider.** Drag it, tap it, or use the arrow keys. Click the big number to type an exact value. Every change saves at once.
- **History.** Each move is kept. The card shows a sparkline and how much you moved this week.
- **Target date.** Optional. A marker on the slider shows where an even pace would put you, and the card tells you if you are ahead or behind.
- **Order.** Drag the grip to reorder the cards. On a phone, press and hold the grip.
- **Reached.** At the target, the card celebrates, then moves to Library, under Accomplished. Undo in the toast brings it back. Reopen it from the Library at any time.

Goals are private to you. They never appear in a Space.

## Library

Where finished things live:

- **Shelf** — projects you've shelved to get them off the board. Restore or finish them later.
- **Accomplished** — reached goals, finished projects, and completed tasks grouped by month.
- **Archived** — tasks you've hidden from a project without deleting them.

No separate archive app. It's all in the sidebar.

## Spaces

Your board is private. When you need to work with others, create a Space: a shared board at `/space/<id>` with an invite link at `/join/<code>`. Anyone with the link can join. Live sync keeps everyone on the same page, and members can create, edit and finish work on the same projects.

Two things stay personal, and the app enforces it rather than hiding it:

- **Focus.** Focus is one flag on a task row, so a shared board has no Focus rail.
- **Calendar.** A task's Google event belongs to whoever pushed it, so only personal tasks sync.

Leaving a space is a real action. A member leaves and loses access; an owner hands ownership to the longest-standing member and the invite code rotates. The last member of a space is asked to delete it instead of leaving it ownerless.

> **Not released.** Spaces is behind `VITE_ENABLE_SPACES=1`. Without it the routes render a placeholder and no space query runs.

## Google Calendar

Connect Google Calendar in Settings, then a dated personal task can push to your calendar. Set a date and time, pick a reminder (5, 15, 30, or 60 minutes), enable "Add to calendar."

The event follows the task for its whole life: it is created once, renamed and re-timed in place, and removed when the due date is cleared, the task is completed or archived, the task or its project is deleted, or you turn sync off. A repeating task keeps one event that moves to each next occurrence. Events you delete in Google Calendar are respected rather than recreated; **Repair calendar** in Settings is the explicit way to put them back.

Two details worth knowing:

- The event carries your timezone explicitly, so a 09:00 task stays at 09:00 in your calendar.
- Turning sync off deletes the events Life OS created, and the confirmation says so first.

### The calendar, pulled back

Push is one direction, so it misses half the picture: the meetings and classes
that already live in your Google calendar. Opening the personal Calendar view
pulls a window of those events in and draws them on the grid as dashed, neutral
cards, next to your own tasks but never mistaken for them. They cannot be
dragged, resized or completed — they are your calendar shown here, not a plan.

- Clicking one explains it (time, location, notes) and offers **Add as task**,
  which copies it into a project you choose. The import is an idempotent copy,
  not a link: deleting the task brings the event back into the grid, and edits
  on either side after the fact do not propagate in either direction.
- An imported task is never pushed back, so one slot never becomes two events.
- The pull is on demand (on view open, on window change, then every five
  minutes while the view is open); the cache is a shadow Life OS can discard,
  so nothing is lost by not opening the app. A recurring series arrives as its
  occurrences, so importing one meeting imports one meeting.
- Life OS's own pushed events are filtered out of the pull by an extended
  property they carry, so the grid never draws a task twice.

> **Not released.** Calendar sync is behind `VITE_ENABLE_CALENDAR=1`. Without it the task and settings surfaces render a placeholder and no calendar query runs.

## Link previews

A shared link is read by someone who is never logged in, so what a person sees
in WhatsApp, Slack or iMessage is decided entirely by the server-rendered
`<head>`. `src/seo.ts` builds that head, and `__root.tsx` is its only caller:
one builder for the whole document, keyed off the matched route, so a page can
never end up with two `og:title` elements for a crawler to choose between.

`/join/<inviteCode>` is the link that matters — it is the one a person pastes
into a chat, and the first thing a crawler ever sees. It renders its own title
and description, plus `noindex, nofollow`, so invite codes never reach a search
index.

The card itself is `public/og.png`: 1200x630, rendered from the same oklch
tokens in `src/styles.css` and the same `@fontsource` webfonts the app loads,
then quantised to a 256-colour palette so a shared link carries 27KB rather
than 510KB. It is a committed asset, not a build step — changing the copy on
it means re-rendering the PNG by hand. `public/favicon.svg`, `icon-192.png`,
`icon-512.png` and `favicon.ico` carry the same mark and are referenced from
the head alongside it.

That mark is the sidebar wordmark's `OS` badge: an orange rounded square
(`--signal`) with the letters knocked out in near-black (`--signal-foreground`
in dark mode). The letters are real outlines extracted from the `Fragment Mono`
file `@fontsource/fragment-mono` ships, plus a stroke for the bold the browser
fakes — Fragment Mono has only a 400 weight, so `<span class="font-bold">`
renders as a stroked regular, and the icon reproduces that rather than picking
a different typeface. The generator lives outside the repo, at
`~/code/artifacts/life-os/scripts/generate-favicon.py` (SVG) and
`generate-favicon-raster.py` (PNGs and ICO); both are run by hand, matching
`og.png`'s committed-asset contract.

`og:image` and `og:url` must be absolute, and a cold fetch gives us no
request-time location we control, so the origin comes from `VITE_SITE_URL`
(default `https://lifeos-track.vercel.app`). Vite inlines it, so changing the
domain needs a rebuild.

## Backup

Export your data as JSON from the sidebar and import it back anytime. A backup covers your **personal** board and your goals, with their history: a space's projects belong to everyone in it, so they are not captured and a restore never touches them. Tasks keep their calendar association across a round trip, and an event whose task the snapshot drops is removed rather than orphaned.

---

## Running locally

```bash
pnpm dev    # runs Vite + Convex together (via portless)
```

`pnpm dev` starts both the app and `convex dev` in one command. It writes `VITE_CONVEX_URL` to `.env.local` on first run.

To step through the code in Zed, see [docs/debugging.md](docs/debugging.md).

### The two secrets, and where each one lives

Auth and the calendar push need two values on the **Convex deployment**, not in the front-end env:

```bash
npx convex env set CLERK_JWT_ISSUER_DOMAIN https://<your>.clerk.accounts.dev
npx convex env set CLERK_SECRET_KEY sk_...
```

- `CLERK_JWT_ISSUER_DOMAIN` is how Convex verifies the session JWT.
- `CLERK_SECRET_KEY` is how the calendar action asks Clerk for a Google access token. Without it, sync reports "not configured on the server" and nothing is lost: the task keeps its intent and its event id stays empty.

`.env.example` carries the same list with the reasoning. A front-end build only needs `VITE_CLERK_PUBLISHABLE_KEY`, `VITE_CONVEX_URL`, and whichever feature flags you are shipping.

## Checks

```bash
pnpm typecheck   # tsc over the app and over convex
pnpm lint        # oxlint
pnpm test        # vitest: app logic under node, Convex functions under the edge runtime
```

The test suite is small and deliberate. It guards the authorization and
lifecycle rules the UI cannot prove, plus a `known bugs` block. Each known-bug
case uses `it.fails`: it states the behaviour we want and is red on purpose, so
the suite stays green while the bug is open. When a fix lands the case starts
passing, `it.fails` turns that into a failure, and the `.fails` comes off.

## Deploying

Vercel builds the front end; Convex deploys its own functions.

> **One deployment is serving production right now.** Vercel points at the
> _development_ deployment `elated-egret-903`, so `pnpm dev` and `convex dev`
> push straight to the app your users are on. While that is true, the public
> function contract is append-only: never make an argument required, never
> remove one, and never delete a public function, because a browser out there is
> still running the previous bundle and it will fail on the server. Check before
> every push:
>
> ```bash
> node scripts/check-convex-contract.mjs
> ```
>
> It fetches the live chunks, replays every argument object the deployed client
> sends, and fails on a newly required field or a field that no longer exists.
> Run it by hand before a push (`pnpm check:contract`). It is not wired into
> CI, because it reads the deployment URL from `.env.local` and probes the live
> front end, neither of which CI has. The fix for the coupling is to give Vercel
> its own deployment (see the runbook in the report); until then this check is
> what keeps the contract honest.

1. **Convex.** `npx convex deploy` from the repo root. The two secrets above must already be set on the production deployment.
2. **Vercel.** Build env: `VITE_CLERK_PUBLISHABLE_KEY`, `VITE_CONVEX_URL`, `VITE_ENABLE_SPACES`, `VITE_ENABLE_CALENDAR`. Vite inlines all four at build time, so changing a flag needs a rebuild, not just a redeploy.
3. **Clerk.** A **production** instance, with Google enabled as a social connection and `https://www.googleapis.com/auth/calendar.events` declared as a sensitive scope on the consent screen. A development instance works locally; it cannot be verified for a sensitive scope, which is a Google review with lead time rather than a code change.
4. **CI.** `.github/workflows/ci.yml` runs lint, a typecheck and the test suite on every push.

Order matters: deploy Convex and set its secrets before the front end that points at it, and flip a feature flag only after the surface it unlocks has been deployed.

## Known limits

- The board query reads a user's whole board and a space's whole board in one call. That is deliberate: a bounded read would silently truncate a board. At a few thousand tasks per board it is well inside Convex's per-function read budget.
- `pnpm check` (Prettier) reports pre-existing offenders in files this project has not touched since. Run `pnpm format` if you want the whole tree normalized.

## License

Life OS is fair source under the [Functional Source License, Version 1.1, ALv2 Future License](LICENSE.md) (FSL-1.1-ALv2). Each release becomes Apache 2.0 two years after it ships.

- **Can I self-host it?** Yes, for yourself or inside your company, Spaces included.
- **Can I fork it, change it, and hack on it?** Yes.
- **Can I sell it, or run it as a hosted product that competes with Life OS?** No, not until that release turns Apache 2.0.

The Life OS name and logo are not covered by the license. Forks should use their own.
