# Camera settings restructure — state doc

Static HTML mockups that restructure Lumana's camera settings flow + camera-page view, with a shared reviewer-commenting layer. This doc captures the current shape and the *why* behind recent decisions so a fresh chat can pick up cleanly.

**Files (no build, plain HTML/CSS/JS):**
- `~/camera-settings-restructure/camera/index.html` — camera page (live preview + PTZ overlay + timeline), served at `/camera`
- `~/camera-settings-restructure/camera/edit.html` — edit-camera flow (settings), served at `/camera/edit`
- `~/camera-settings-restructure/camera/bulk-edit.html` — full Devices list page (Lumana app shell: sidebar identical to edit.html, top tabs, breadcrumb `Devices › Devices list`, filter row, location-grouped device tables, floating selection bar) + "Edit selected" bulk-edit modal. Served at `/camera/bulk-edit.html`. Clicking a device name links to `/camera`; the per-row pencil links to `/camera/edit`.
- `~/camera-settings-restructure/assets/comment-layer.css`, `comment-layer.js`, `floating-button.html` — shared reviewer-comment layer assets used by all three pages (index, edit, bulk-edit)
- `~/camera-settings-restructure/src/index.js` — Cloudflare Worker, handles `/api/comments`, redirects `/` → `/camera`, falls through to static assets
- `~/camera-settings-restructure/migrations/0001_init.sql` — D1 schema
- `~/camera-settings-restructure/wrangler.jsonc` — Worker config (Static Assets binding + pinned D1 binding `COMMENTS_DB`)

**Hosting:** Cloudflare Workers + Static Assets + D1 (migrated off Netlify on 2026-05-13 due to Blobs pricing). Auto-deploys from GitHub on every push.

**Live:** https://mocks.sasha-zabersky.workers.dev (`/` redirects to `/camera` = camera page; `/camera/edit` = edit-camera settings flow)
**GitHub:** https://github.com/sashazabersky-source/mocks
**Deploy:** `git push origin main` (no separate deploy command; Cloudflare's GitHub integration takes it from there)

---

## Current rail / panel structure

```
Header
├── Comments toggle (id="reviewModeBtn") — reviewer commenting layer
├── Disable camera (id="disableCameraBtn") — power icon, header-level
└── Delete

Rail
├── Basics & Location
│   ├── Basics (Name, Tags, Camera type)
│   ├── Location (Address, Map)
│   └── Hardware (collapsed) — read-only device specs
├── Streams (formerly "Connection & Streams")
│   ├── Source — IP, RTSP Port, Username, Password, TCP, Test connection
│   │            + Main/Sub tabs (each: Path + Enable audio toggle, Substream toggle gates Sub tab)
│   ├── Analytics input — Bandwidth mode radio (Standard / High quality)
│   │                     → drives which stream feeds AI (substream / mainstream)
│   └── Live view — HQ/MQ/SQ tabs with Adaptive mode toggle (HQ only), Codec, Max/Min/Start Bitrate
├── Storage
│   ├── Snapshot retention days
│   ├── Video storage group (Storage enabled, stream, retention, max storage, schedule, Smart storage + Pre/Post)
│   ├── Additional storage (toggle → external storage + retention)
│   └── Video to backup (Storage SQ, Alerts HQ + Event types, upload time)
├── Analytics
│   ├── Behavior — Analytic mode (Enabled/Disabled/Thumbnails), Analytic training mode (Customized/Disabled/Locked), Reset training button (Customized only)
│   └── Advanced features — Protective gear, Forklift, Shopping cart, Container, Zone Dwell, Advanced fall detection (toggles)
├── Configurations (rail-parent, expandable, collapsed by default)
│   ├── PTZ (only when Camera type contains "PTZ")
│   ├── Zone regions
│   └── Shortcuts
├── Camera (rail-parent, expandable) — direct camera-side admin
│   ├── Streams — Lumana optimized toggle (locks fields), Stream type, Resolution, Bitrate type, Video quality, Max bitrate, Framerate, Codec, Iframe interval, Audio Enabled, URL
│   ├── Users — table with admin row + Add button
│   └── System — Model, Firmware, Serial, Brand + Reboot / Reset Proper Fitting
└── Monitoring — Stream metrics (X/Y axis, time range chart)
```

---

## Key naming decisions (recent)

| Old | New | Why |
|---|---|---|
| Identity & Placement → Identity & Location → Basics & Location | Basics & Location | The internal subsections are Basics + Location — title now matches |
| Connection & Streams | Streams | After trimming, the panel is mostly per-stream config; cleaner one-word |
| Encoding (subsection) | Live view | User said it better reflects what those settings control |
| Network profile → Bandwidth mode | Bandwidth mode | The control is the customer's bandwidth/quality decision |
| High quality / Low bandwidth → Standard / Reduced → High quality / Standard | High quality (mainstream) / Standard (substream) | "Standard" = substream is the default operating mode; "High quality" = override to mainstream for critical cameras |
| Status (subsection) | Analytics → moved to top-level Analytics panel | Renaming + promotion happened in two steps |
| Detection features | Advanced features | User's preferred name |
| Settings (rail group) → Configurations | Configurations | Less generic than "Settings" |
| System panel | (removed) | Hardware → Basics & Location, Integrations → removed entirely |

---

## Important model insight (drives the design)

The architecture has three sides:

```
[Camera firmware]   ←→   [Lumana Core]   ←→   [Lumana Cloud]
```

Almost every panel in this app configures the **Lumana side** (Core behavior). **Camera API is the only panel configuring the camera side** — what the camera firmware actually emits. The two have intentionally overlapping fields (e.g., both have "Streams") because they configure different things.

**Bandwidth mode** in Streams > Analytics input is a customer-network decision:
- Standard → substream feeds analytics (default — saves bandwidth, lower recognition accuracy)
- High quality → mainstream feeds analytics (best recognition accuracy)

It's user-driven, not automatic. The customer chooses based on their site's bandwidth and how critical the camera is. Disabling substream gates the "Standard" option (it requires substream to be on).

**HQ Adaptive mode** (in Streams > Live view > HQ tab):
- Off (Native) = camera stream relayed as-is by the Core
- On (Adaptive) = Core adjusts encoding based on connection quality
- Independent of Bandwidth mode

The user clarified the deck does NOT explicitly define this, but the Native/Adaptive language strongly implies passthrough vs transcode.

---

## Open engineering questions

These need engineering input before further design work on the affected areas.

### 1. ~~Are HQ/MQ/SQ encoding fields editable?~~ ANSWERED
**Resolution (2026-05-13):** Core transcodes the camera's stream into Lumana's pipeline formats. So the HQ/MQ/SQ encoding fields (Live view subsection) are **editable Lumana-side settings** that drive what Core re-encodes to — not mirrors of camera state. The Camera (formerly Camera API) section configures the camera's native output, but because Core transcodes everything, those values don't propagate downstream to analytics/storage/live view. Camera-section settings are effectively informational + camera-side admin; nothing in the main settings depends on them.

Design implication: keep reinforcing the visual separation between "Lumana-side" (main panels) and "Camera-side" (the Camera section). Reviewers shouldn't expect Camera changes to affect anything elsewhere.

### 2. Permission gate on these fields
User mentioned developer permissions unlock more editability but doesn't remember the specifics. Confirm:
- Which exact fields flip to editable with developer permission
- What the role is called (Developer / Admin / Owner)
- Whether the permission is per-camera or global

### 3. PTZ subtitle still mentions "mirroring"
PTZ panel subtitle: *"Driver, mirroring, speed, and patrol behavior."* — but mirroring isn't really a PTZ-specific concern. Should it move (to a per-camera image/orientation setting) or stay?

### 4. "Only when needed" semantics
We removed this from MQ/SQ. The user clarified HQ "Only when needed" was meant for detail-heavy tasks (face recognition, license plate) while substream handles general analytics. Confirm this is the actual product behavior and not a future state.

### 5. ~~"Reset Proper Fitting" button~~ REMOVED
Removed from the prototype (2026-05-13) — no longer needed.

### 6. Camera VPN ↔ Camera panel overlap
Camera > Streams now exposes a **Camera VPN** button (tunnels into the camera's native admin UI). But the Lumana Camera section *also* shows camera-side stream parameters (Resolution, Bitrate, Codec, etc.). Both surfaces edit/show the same underlying camera-side settings.

Two plausible product models, narrowed by the user:
- **(2) Curated subset + escape hatch** — Lumana panel exposes the parameters reviewers/admins commonly need; Camera VPN is the power-user route to the camera firmware's full UI for advanced/legacy settings Lumana doesn't surface.
- **(3) Two independent paths to the same setting** — both edit the same underlying values. Risk: concurrent edits, sync confusion.

The user (2026-05-13) said it's "either 2 or 3" and will confirm with engineering. Design implication:
- If (2): keep Lumana panel editable, mark VPN as "advanced / full firmware UI"
- If (3): potentially make the Lumana panel read-only (show "what the camera reports") and route all edits through Camera VPN — or accept the conflict-risk and add a sync indicator.

---

## Reviewer comment layer (new feature)

A `body.review-mode` toggle in the header (chat icon, id `reviewModeBtn`) enables a per-element commenting overlay. Markers appear next to every panel-title, subsection-title, field-label, toggle-row label, radio name. Click → popover → post comment. Stored in localStorage keyed by hierarchical path (`Panel › Subsection › Field`). Count badge on header button shows total.

The implementation has been extracted to a reusable skill at:
**`~/.claude/skills/prototype-comment-layer/`** — drop-in CSS/HTML/JS for any static HTML prototype.

---

## How to keep iterating in a fresh session

When starting a new chat, just say: *"Read /Users/sashazabersky/camera-settings-restructure/CONTEXT.md and continue."*

For everyday changes: ask for the change, I edit the relevant file under `camera/` (or `assets/` for the comment layer), verify in preview, then `git push origin main` — Cloudflare's GitHub integration auto-deploys.

For visual checks: run `wrangler dev` locally, or hit the live URL after pushing.
</content>
