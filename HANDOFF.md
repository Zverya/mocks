# Camera Settings Restructure — Dev Handoff

This is a static-HTML prototype hosted on Cloudflare Workers + Static Assets.
There is **no build step**: every page is plain `.html` + `.css` + `.js` you can
`view-source` and read top-to-bottom.

The intent is that an engineer can open any page, find the marker that says
"this maps to <real Lumana SCSS variable>", and port it 1:1 into
`lumanaai/lumix-cloud` without re-deriving styles or copy-pasting markup.

---

## 1. Pages

| Path                     | Purpose                                                          |
| ------------------------ | ---------------------------------------------------------------- |
| `camera/index.html`      | Single-camera live view with PTZ presets flow                    |
| `camera/edit.html`       | Per-camera settings editor (Details, Streams, Storage, …)        |
| `camera/bulk-edit.html`  | Devices list + bulk-edit modal + Review modal                    |

Each page links the three shared stylesheets below in `<head>`:

```html
<link rel="stylesheet" href="/assets/tokens.css">
<link rel="stylesheet" href="/assets/icons.css">
<link rel="stylesheet" href="/assets/components.css">
```

---

## 2. Shared assets

Everything in `/assets/` is the source of truth — change once, every page picks
it up. Don't re-inline these into individual pages.

### `assets/tokens.css` — design tokens

`:root` is split into **two blocks**:

1. **Canonical Lumana tokens** copied verbatim from
   `lumix-cloud/frontend/projects/web/src/app/theme/colors.scss` (same
   variable names, same hex values). On handoff this block becomes a no-op —
   the real `colors.scss` already defines them.
2. **Prototype short aliases** (`--text-primary`, `--bg-secondary`, …) that
   resolve via `var()` chains into the canonical tokens above. Every HTML/CSS
   file in the prototype references these aliases.

Two paths for handoff, pick one:

- **Quick path** — keep using the short aliases. Drop the repo's `colors.scss`
  into the project, delete block 1 from `tokens.css`, and every alias keeps
  working because the canonical tokens are now provided by the real stylesheet.
- **Clean path** — grep + replace each short alias with the canonical name:

| Prototype alias              | Canonical Lumana token                              |
| ---------------------------- | --------------------------------------------------- |
| `--text-primary`             | `--color-text-bold` (`#101828`)                     |
| `--text-secondary`           | `--color-text-default` (`#344054`)                  |
| `--text-tertiary`            | `--color-text-subtle` (`#667085`)                   |
| `--text-muted`               | `--color-text-subtlest` (`#98A2B3`)                 |
| `--bg-primary`               | `--color-elevation-surface-default` (`#FFFFFF`)     |
| `--bg-secondary`             | `--color-elevation-surface-subtle` (`#F9FAFB`)      |
| `--bg-tertiary`              | `--color-secondary-gray-200` (`#F2F4F7`)            |
| `--border-default`           | `--color-border-default` (`#EAECF0`)                |
| `--accent-primary`           | `--color-background-button-primary-default` (`#4367F6`) |
| `--accent-primary-border`    | `--color-border-button-primary-deafult` (`#3456E0`) (sic — repo spelling) |
| `--accent-primary-subtle`    | `--color-background-accent-primary-subtlest` (`#F4F6FE`) |
| `--status-ok`                | `--color-secondary-green-500` (`#22C55E`)           |
| `--status-warn`              | `--color-amber-500` (`#F59E0B`)                     |
| `--status-err`               | `--color-red-500` (`#EF4444`)                       |

**Note on the accent**: fill is `#4367F6`, border is `#3456E0`. They are
intentionally different so the primary CTA gets a subtle 1px outline. Don't
collapse them.

Legacy aliases (`--accent-green`, `--accent-amber`, `--accent-green-subtle`)
exist for back-compat with edit.html and point at the canonical `--status-*`
tokens — new code should use `--status-*` directly.

### `assets/icons.css` — icon system

Every nav/inline icon uses a single CSS-mask pattern:

```html
<i class="lic lic-camera"></i>          <!-- 20px (default) -->
<i class="lic lic-edit lic-16"></i>     <!-- 16px variant -->
```

- `.lic` is the base (mask config, `background-color: currentColor`).
- `.lic-<name>` points the mask at `/assets/icons/<name>.svg`.
- Size variants: `.lic-12`, `.lic-13`, `.lic-14`, `.lic-16`, `.lic-24`.

Because the icon is tinted via `currentColor`, **any container that changes
`color` automatically retints the icon** — see the sidebar's hover/active.

Two intentional substitutions vs. the lumix-cloud repo's icon set:

- `.lic-camera` → `cameras-cat.svg` (video-camera silhouette). The repo's
  `camera.svg` is a still-photo shape and is wrong for the nav. The still-photo
  shape is still available as `.lic-camera-still` if a context calls for it.
- `.lic-x` → local `close.svg` (plain Material-style X, two crossed strokes).
  The repo only ships `x-circle.svg`, which is the wrong semantic for a close
  affordance in a modal header / toolbar. `.lic-x-circle` stays available for
  error states (e.g. offline-device indicator).

Icon SVGs live in `/assets/icons/` and were pulled from
`lumix-cloud/frontend/projects/web/src/assets/icons` via `gh api`.

### `assets/components.css` + `assets/components.js` — reusable components

Components are **rendered at runtime by `components.js`**. Pages declare them
with a `data-mount` placeholder; on `DOMContentLoaded` the placeholder is
replaced with the real markup. No framework, no shadow DOM.

```html
<!-- Sidebar (64px left nav, sticky) — pick which item is active. -->
<div data-mount="sidebar" data-active="cameras"></div>

<!-- Reviewer-comment FAB (chat bubble, bottom-right). -->
<div data-mount="fab"></div>

<!-- Must load before comment-layer.js so the FAB exists when CL wires it. -->
<script src="/assets/components.js"></script>
```

Supported `data-active` values: `organization | cameras | search | alerts |
monitoring | dashboards | walls | archive | reports | folder | help | user`.

To add a new nav item: edit `SIDEBAR_NAV_TOP` / `SIDEBAR_NAV_BOTTOM` in
`components.js`. To restyle the sidebar globally: edit `.sb-*` rules in
`components.css`. Don't fork into per-page CSS.

### `assets/comment-layer.{css,js}` — reviewer comments

Independent of the prototype itself. Lets reviewers (PM/eng) hover any element
and leave a sticky note that persists in their localStorage. It's mounted via
the same FAB; toggling review mode adds `.pcl-review-mode` to `<body>`.

Not part of production handoff — strip these two files when the real app
inherits the styles.

---

## 3. Architecture decisions worth knowing before porting

These are choices the prototype made that should carry over (or be argued
against) in the real implementation.

### Settings IA (`edit.html`)

- **"Analytics" is its own top-level menu item**, not buried inside Streams.
  Reason: analytics governs detection pipelines (people/vehicle/zone), not
  encoder/bitrate choices. Pairing them with Streams reads as "video plumbing"
  and hides the most-touched setting.
- **"Encoding" is a single parent toggle that gates its children** (resolution,
  FPS, bitrate, etc.). When Encoding is off, child rows visibly dim and
  inputs are disabled but their values remain in the DOM (so re-enabling
  restores them rather than wiping).
- **Mixed-state legend** in bulk-edit: rows where the selected cameras
  disagree on a value show the existing mixed-values indicator + a small
  caption explaining "leave alone vs. overwrite". The legend is a real
  component in lumix-cloud already — reuse, don't redesign.

### Modal elevation pattern (`bulk-edit.html`, edit modal)

The real Lumana app uses a 3-tier surface system. The prototype follows it:

- Modal **header + footer** sit on `--bg-primary` (`#FFFFFF`).
- Modal **body** sits on `--bg-secondary` (`#F9FAFB`) — one stop darker.
- Field rows inside the body sit on `--bg-primary` cards within the
  `--bg-secondary` body.

The visual result is that the header/footer feel "raised" relative to the
form content — that's intentional, not a styling oversight.

### Sidebar `Cameras` link

The sidebar's Cameras item is currently wired to `/camera/bulk-edit.html` (the
devices list). When real routing lands, this should point at the cameras
landing page; the prototype just doesn't have one yet.

---

## 4. Component crosswalk — prototype → lumix-cloud

What each prototype surface maps to in the real Angular app (paths relative to
`github.com/lumanaai/lumix-cloud/tree/dev/frontend/projects/web/src`).

| Prototype file / fragment                    | Target Angular component(s)                                          |
| -------------------------------------------- | -------------------------------------------------------------------- |
| `camera/index.html`                          | `app/cameras/camera-view-v2/camera-view-v2.component.{ts,html,scss}` |
| `camera/edit.html`                           | `app/cameras/camera-edit-v2/camera-edit-v2.component.{ts,html,scss}` |
| `camera/bulk-edit.html` (devices list)       | `app/cameras/devices-list/devices-list.component.{ts,html,scss}` (or successor) |
| `camera/bulk-edit.html` (Edit / Review modal) | New `app/cameras/bulk-edit-modal/` (no current equivalent — split per tab if useful) |
| Selection bar (floating, bottom-center)      | New `app/cameras/devices-list/selection-bar/`                        |
| Sidebar (64px left rail)                     | `app/shared/sidebar/sidebar.component.{ts,html,scss}`                |
| Header breadcrumb on every page              | `app/shared/breadcrumb/`                                             |
| Camera hover toolbar (zoom / quality / snapshot / fullscreen) | `app/shared/webrtc-v2/camera-controls/camera-controls.component.{ts,html,scss}` |
| PTZ overlay (preset pill + d-pad + cam-options) | `app/shared/ptz/ptz-overlay.component.{ts,html,scss}` (new — no current equivalent) |
| Reviewer FAB / comment layer                 | n/a — prototype-only, strip on port                                  |

---

## 5. JS state shapes — what becomes component fields vs. store state

All in-memory state in the prototype lives in plain `let`/`const` inside the
IIFE of each page. Listed here in approximate order of "needs to survive a
navigation" — anything that touches multiple components or persists across
routes is a candidate for NgRx / signal-store; the rest can live on the
component.

| State                | Where                                  | Shape                                                       | Recommended home                          |
| -------------------- | -------------------------------------- | ----------------------------------------------------------- | ----------------------------------------- |
| `selected`           | `bulk-edit.html` (devices list)        | `Set<cameraId>`                                              | Devices-list feature store + URL query    |
| `liveSettings`       | `bulk-edit.html` (review modal)         | `Map<cameraId, settings>` — pending edits, not yet saved    | Component-local                            |
| `dirtyTabs`          | `bulk-edit.html` (review modal)         | `Set<tabIndex>`                                              | Component-local                            |
| `activeReviewTab`    | `bulk-edit.html` (review modal)         | `number`                                                    | Component-local                            |
| `reviewMode`         | `bulk-edit.html` (review modal)         | `'edit' \| 'health'`                                         | Component-local (driven by entry button)  |
| `reviewSort`         | `bulk-edit.html` (review modal)         | `{ key: string \| null, dir: 'asc' \| 'desc' }`              | Component-local per tab                    |
| `pwState`            | `bulk-edit.html` (Passwords tab)        | `'form' \| 'loading' \| 'results'`                           | Component-local; resets on modal close    |
| `pwRowTimers`        | `bulk-edit.html` (Passwords progress)   | `setTimeout` handles                                        | Component-local; cancel on `ngOnDestroy`  |
| `tlIsLive` / `tlPosition` / `tlPlayTimer` | `camera/index.html` (timeline) | playback head state                                          | Live-view feature store                    |
| `ptzPresets` (if added) | `camera/index.html`                   | `Array<{ name, position }>`                                  | Per-camera resource via existing PTZ API  |
| `comments` (review)  | `comment-layer.js`                     | `localStorage` JSON                                          | n/a — prototype-only                       |

The two state machines worth designing as actual finite-state machines on the
port: **Passwords flow** (`form → loading → results → done`) and the
**Unsaved-changes guard** (`clean → dirty → toast-visible → save | discard`).

---

## 6. What's wired vs. what's mocked

The prototype's job is to lock down UI + flow; the actual data + persistence
all stub out to the nearest reasonable client-side fake. Don't trust any of
these in production sense — when you wire the real services in, expect to
replace this layer wholesale.

**Mocked (no backend, will need real APIs):**

- `bulk-edit.html` → `locations` array: 3 locations × ~8 cameras each, all
  hard-coded. The real Devices list uses the locations + cameras resources.
- `bulk-edit.html` → `settingsFor(cam)` seed: deterministic per-camera settings
  derived from the camera id hash. Real values come from the per-camera
  settings endpoint.
- `bulk-edit.html` → `hasApi`: roughly 1 in 5 cameras pretends not to support
  the configuration API. The real value comes from the camera's capabilities
  manifest.
- **Passwords change** — `submitPasswords()` stagger-resolves a fake per-row
  spinner with every 4th camera "failing". No password actually leaves the
  browser. Wire to the real bulk-password endpoint + per-camera POST.
- **Patrol active** chip on `camera/index.html` — just toggles a CSS class. No
  PTZ patrol is dispatched.
- **Timeline scrubber** — `tlPosition` is animated by `setInterval`, not bound
  to a real playback session.
- **Snapshot / Fullscreen** buttons on the hover toolbar — UI only.

**Wired (real behaviour you can copy):**

- All hover/focus/active states + transitions.
- Tab switch, dirty-tab tracking, unsaved-changes toast aggregation, save toast.
- Column sorting per tab (asc / desc / clear cycle, sort-within-Core).
- Bulk-apply row → setValue per cam → per-cell update.
- API-support gating UI (footer note, dimmed rows, "Not supported" cells).
- Passwords flow state machine (form / loading / results, cancellable timers).
- Edit-camera breadcrumb that reflects the rail selection.

**Prototype-only, strip on port:**

- `assets/comment-layer.{css,js}` and the reviewer FAB.
- Any `localStorage` use.
- The `data-mount` runtime in `components.js` — replace with normal Angular
  component imports.
- `assets/fonts/lumix-icons/` (font-icon files we shipped for one-off icons —
  the real app already includes these).

---

## 7. Live screens

Latest deployed mock: `<paste the latest Cloudflare URL here before sending>`

Key flows to walk:

- `/camera/bulk-edit.html` — devices list, select a couple of rows, hit `Edit`
  on the floating bar → opens the review modal on `Streams`.
  - Cycle through every tab (Streams · Live view · Analytics · Storage ·
    Camera · Tags · Passwords) to see the column-comparison layout per tab.
  - On Camera tab note the API-gating footer note + dimmed rows.
  - On Passwords tab, enter a value + hit `Change passwords` to see the
    per-row spinner → check/error animation.
- `/camera/bulk-edit.html` → `Stream health` button → read-only single-tab
  modal with per-row Edit pencil deep-link.
- `/camera/edit.html` — single-camera settings; click each left-rail item to
  watch the breadcrumb update (`… › Edit camera › <section>` and
  `… › Configurations › PTZ` for nested items).
- `/camera/index.html` — single-camera view; hover the video to reveal the
  PTZ overlay + bottom hover toolbar (both share the same dark blurred-pill
  aesthetic from the real app's `<app-camera-controls>`).

---

## 8. File-by-file map

```
camera-settings-restructure/
├── CONTEXT.md            – design rationale + open questions for eng
├── HANDOFF.md            – this file
├── wrangler.jsonc        – Cloudflare Worker config (static assets only)
├── camera/
│   ├── index.html        – single-camera view
│   ├── edit.html         – per-camera settings
│   └── bulk-edit.html    – devices list + bulk-edit modal
├── assets/
│   ├── tokens.css        – design tokens (annotated to lumix-cloud SCSS)
│   ├── icons.css         – .lic-* mask classes
│   ├── components.css    – .sidebar styles
│   ├── components.js     – data-mount runtime (sidebar, FAB)
│   ├── comment-layer.css – reviewer comment layer styles (prototype-only)
│   ├── comment-layer.js  – reviewer comment layer runtime (prototype-only)
│   └── icons/            – SVGs pulled from lumix-cloud + 1 local (close.svg)
└── src/                  – Worker entry (serves static assets)
```

---

## 9. Local dev

```bash
# from camera-settings-restructure/
python3 -m http.server 7799
# open http://localhost:7799/camera/edit.html
```

Or use the Cloudflare deploy (auto-deploys on `git push` to
`sashazabersky-source/mocks`).

---

## 10. Open eng questions

See `CONTEXT.md` for the list of design decisions still waiting on engineering
answers (bitrate range constraints, schedule-recording edge cases, analytics
license gating, etc.). Don't try to derive these from the mockup — the mockup
deliberately picks one answer to be reviewable; the real answer lives with
firmware/cloud.
