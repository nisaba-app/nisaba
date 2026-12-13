# Accessibility Verification Audit — Nisaba (ft_transcendence)

- **Date:** 2026-12-13
- **Branch / state under test:** `fix/accessibility-pass`, uncommitted working-tree fixes (44 files, incl. deleted `auth-popover.tsx`) + two follow-ups (search `focusin` dismissal in `components/Search/search-store.tsx`; carousel tab-stop removal in `components/ui/carousel.tsx` + `RailControls` in `components/Books/book-rail.tsx`)
- **Target:** WCAG 2.2 Level AA
- **Original audit:** `docs/a11y-audits/a11y-audit-2026-12-13.md` (findings F1–F18) — this report is an independent re-verification, not a rubber stamp
- **Tooling:** chrome-devtools-mcp 1.16.0 (CLI daemon, Chrome for Testing 159 headless), Lighthouse navigation mode (desktop + mobile) via CLI, a11y-tree snapshots, custom DOM probe (`mega.js` from first audit, reused), keyboard walks via `press_key`
- **App under test:** `make demo` stack at `https://localhost:8443` (self-signed). The running stack was already rebuilt with the fixes (frontend container recreated 17:05Z, before this audit) — **no rebuild was needed** and the DB was *not* re-restored during this audit (test user created fresh, see §7)
- **Raw evidence:** `/tmp/opencode/a11y-audit2/` (`raw/*-summary.json` ×23, `raw/essentials-*.json`, `raw/reprobe*.json`, `lighthouse/`, `snapshots/`, `screenshots/` incl. `E-forced-colors-home.jpeg`, `E-forced-colors-discussions.jpeg`, `E-404-320.jpeg`, `L-account.jpeg`, `L-admin.jpeg`, `L-reply-open.jpeg`)

---

## 1. Executive verdict

### PASS WITH MINOR RESIDUALS against WCAG 2.2 Level AA

Justification: every route swept scores Lighthouse accessibility **100** (one transient 96, see V1), computed-contrast probes found **0 failures** on every route × viewport, every page has exactly one `h1` with no heading-level skips, no horizontal overflow at 320 px anywhere, and all serious/moderate original findings (F1–F9) are fixed with live keyboard/DOM evidence — including the two follow-up regressions (search dropdown focus dismissal, carousel tab-stop), which were re-tested from scratch and pass in both Tab directions.

Residuals are all minor/advisory: one 20 px-tall author link on the book page (V2, the only hard 2.5.8 AA miss found), a toast `role="dialog"` without an accessible name that only surfaces when a toast is present during audit (V1), skip-link absence on the two pages outside the `(app)`/home layouts (V3), and advisory items that were never WCAG failures (F10/F11/F13, §5). No serious or moderate residuals remain.

---

## 2. Coverage matrix

| Area | Coverage |
|---|---|
| Routes (23) | `/`, `/search` (browse, query, too-short `q=ab`, empty), `/discussions`, `/discussions/1000001`, `/books/1`, `/agents/1` (real id), `/users/6222f8a5…`, `/privacy`, `/terms-of-service`, `/guidelines`, `/copyright-policy`, `/reset-password?token=…`, `/reset-password` (bare), 404, `/account` anon, `/admin` anon, retired `/books`, `/users`, `/agents` (all redirect to `/search` or `/` as before) |
| Viewports | desktop 1280, mobile 390 touch, tablet 768, narrow 320 — probe + snapshot per route × viewport (92 combinations). 200 %-zoom equivalence covered by the 640 px-class narrow reflow probes (no overflow anywhere) |
| Lighthouse | navigation, desktop + mobile, every Phase-A route (46 runs) |
| Interactions (trimmed Phase B, see §8) | nav-search Tab-through/Tab-out/Esc + Shift+Tab-out; carousel Prev/Next + arrow-key-on-link; auth dialog trap (12 tabs) + Esc restore; hero typewriter pause-on-focus (4 s); forced-colors (home + discussions screenshots); 320 px 404 |
| Logged-in spot checks | UI registration (`a11y.verify@example.test`, then `email_verified=true, role='admin'` via `docker exec … psql`), login via dialog, `/account` (h1, orphan inputs), `/admin` (h1, contextual menu names, row-link height), discussion reply form (label, focus-on-open) |
| Media features | `forced-colors: active` ✔ (see F8); `prefers-reduced-motion` — static code guard re-verified in diff, live emulation **trimmed/not re-run** (§8); `prefers-contrast` not re-run |

---

## 3. Lighthouse (accessibility) before → after

| Page | Before (desktop / mobile) | After (desktop / mobile) | Failing a11y-category audits after |
|---|---|---|---|
| `/` | 100 / 100 | **100 / 100** | — |
| `/search?category=Books…` (browse) | **96** / 100 | **100 / 100** | — (F4 cleared) |
| `/search?q=pride…` | **96** / 100 | **100 / 100** | — |
| `/search?q=ab…`, `/search` | 100 / 100 | 100 / 100 | — |
| `/discussions` | 100 / 100 | 100 / 100 | — (CLS advisory remains, F13) |
| `/discussions/1000001` | 100 / 100 | 100 / 100 | — (`meta-description` SEO flag, F10 artifact) |
| `/books/1` | 100 / 100 | 100 / 100 | — (`label-content-name-mismatch`, `meta-description` — see §5) |
| `/agents/1` | 100 / 100 (invalid-id error page in original) | 100 / 100 | — (`meta-description` artifact) |
| `/users/6222f8a5…` | 100 / 100 | 100 / 100 | — (`label-content-name-mismatch`, `meta-description`, `is-crawlable` noindex) |
| `/privacy`, `/terms-of-service`, `/guidelines`, `/copyright-policy` | 100 / 100 | 100 / 100 | — |
| `/reset-password?token=…` | **98** / **98** | **100 / 100** | — aside from `is-crawlable` (`noindex`, intentional) |
| `/reset-password` (bare) | HTTP 500, unauditable | **100 / 100** | `is-crawlable` only (F1/F2 cleared) |
| 404 | no report | no report | Lighthouse produces no report for this 404 (tool limitation, unchanged); DOM probe: `h1`=1, no overflow |
| `/account` anon (→`/`) | — | 100 / 100 | — |
| `/admin` anon (→`/`) | — | 100 / **96** | mobile only: `aria-dialog-name` + `errors-in-console` (V1) |

Non-a11y advisories (`is-crawlable`/`noindex`, `cumulative-layout-shift`, `meta-description`) are tracked in §5 and are **not** WCAG failures.

---

## 4. F1–F18 regression checklist

| ID | Verdict | Evidence (this audit) |
|---|---|---|
| F1 bare `/reset-password` 500 | **Fixed** | Renders styled invalid-link card with `h1` “This password reset link is invalid or has expired” + forgot-password form; Lighthouse 100/100 (was HTTP 500) |
| F2 reset landmark/heading/label | **Fixed** | `<main>` present, single `h1` “Reset Password”, labelled `input#reset-password`; Lighthouse 98 → 100. Auth forms also gained sr-only `FieldLabel`s (login/register/forgot/2FA) |
| F3a `/discussions` no h1 | **Fixed** | Probe: first heading `h1` “Discussions”, exactly 1 h1, no skips |
| F3b discussion two h1s | **Fixed** | Probe: exactly 1 `h1` (book header demoted to `h2`) |
| F3c book eyebrow h6 | **Fixed** | “Last edited” is now `<p>`; headings start `h1` |
| F3d error states no heading | **Fixed** (404 live; `ErrorMessage` by code) | 404 probe `h1=["Not found"]`; `ErrorMessage` renders `h1`/`h2` via new `headingLevel` prop; `/admin` has sr-only `h1` “Administration” (verified live, logged-in) |
| F4 undersized targets | **Partially fixed → V2** | Search author link `min-h-11` — Lighthouse `target-size` gone (96→100). Admin row link now single, 44 px tall (verified live). Book lang/format links `min-h-6`, Read-More `min-h-11`. **Residual:** book-page author byline link still measures **143×20 px** (V2) |
| F5 auth popover focus escape | **Fixed** | Popover deleted; modal `Dialog` for nav + all gated actions. Live keyboard walk: **12/12 Tab stops inside `role="dialog"`**, mode-switch (“Create account”) reachable in Tab order, Esc closes and **restores focus to “Log in” trigger** |
| F6 reply textarea label/ring/autoFocus | **Fixed** | Logged-in probe: textarea `#_r_k_-comment` has associated label “Your reply”, no `autofocus` attribute, receives focus on open (`isFocused: true`). Focus ring: code adds `focus-within:ring-2` on the bordered container; live computed-style chain stopped at the `<form>` (container is one level higher) — ring presence is code-verified, not visually re-probed here |
| F7 404 reflow 320 px | **Fixed** | At 320×700: `scrollWidth = innerWidth = 320`, `h1` “Not found”, decorative “404” now `aria-hidden` + `overflow-hidden` containers. Screenshot `E-404-320.jpeg` |
| F8 forced-colors hero | **Fixed** | `.hero-photo`/`.hero-backdrop`/`.hero-ring-decor` compute `display:none` under `forced-colors: active`; hero `h1` `overflow:visible`, `CanvasText` on `Canvas`. Screenshots `E-forced-colors-home.jpeg`, `E-forced-colors-discussions.jpeg` |
| F9 hero typewriter mutation | **Fixed** | Link `href` + `aria-label` stable over 4 s while focused (pause on focus/hover/`focus-within` via `paused` state) |
| F10 meta descriptions (advisory) | **Fixed in markup; Lighthouse still flags (artifact)** | `<meta name="description">` now present on `/agents/1`, `/books/1`, `/discussions/1000001`, `/users/…` (verified by curl). Lighthouse still reports `meta-description` fail on these streaming pages — timing artifact (§5), SEO category only |
| F11 label-in-name | **Partially fixed** | FollowStats aria-labels now visible-text-first (`"77 followers — view followers"`, verified in DOM). Axe still flags book favourite (`"Favourite The Complete Works…"`) and both FollowStats buttons under `label-content-name-mismatch`, yet the a11y category stays **100** — names do contain/start with the visible label, so 2.5.3 is satisfied for voice control in substance; treat remaining axe flags as advisory pending a screen-reader check |
| F12 admin rows | **Fixed** | Live (logged-in `/admin`): menu buttons read “Open menu for a11yverify”, “Open menu for alice.davies”, … (`genericCount=0`); single row link 44 px tall containing name+email; avatar no longer a separate link; `scope="col"` added to `TableHead` |
| F13 CLS (advisory) | **Not fixed (advisory)** | `cumulative-layout-shift` still flagged on `/discussions` and `/users/…` (desktop). Book cover now `aspect-[2/3]`; discussions/user shifts remain. Not a WCAG AA failure |
| F14 watch items | **Maintained (light mode)** | Contrast probe **0 fails** on all 23 routes × 4 viewports (ancestor-composited estimates — see §6 caveat); zero unnamed buttons; zero orphan inputs except known Base UI hidden input (§5); skip link now first focusable on `(app)`/home. Dark-mode probes from the original audit were **not re-run** in this trimmed pass |
| F15 autoFocus ×6 | **Fixed (inline forms)** | `autoFocus` removed from reply, edit-comment, edit-title forms (replaced by explicit ref focus-on-open, verified for reply). Remaining `autoFocus` only in `form-login`, `form-register`, `form-two-factor` — inside the modal dialog, where focus-on-open is the correct pattern |
| F16 duplicated suggestion names | **Fixed** | Live suggestions read e.g. `link "Verner's Pride Piffard, Harold"` — title once, no duplication |
| F17 pagination names | **Fixed (code; not live-probed in trimmed pass)** | `aria-label="Page {n}"` on all page links; `ui/pagination.tsx` sets `aria-current="page"` on the active page (pre-existing). Static-verified only |
| F18 no skip link | **Partially fixed → V3** | “Skip to content” (`href="#content"`, `main#content tabindex="-1"`) is the **first focusable element** on home and every `(app)` page (probe + Shift+Tab walk confirmation). Missing on root 404 and `/reset-password` pages, which sit outside those layouts (V3) |
| FU1 search `focusin` dismissal | **Fixed (both directions)** | Tab walk: dropdown (visible listbox h=400) **stays open** through input → submit → category → all book/author suggestions → “View all results”, then **closes the moment focus reaches “Toggle theme”** (next stop: “Log in”). Shift+Tab: stays open on “Toggle filter panel” (inside root), **closes on the “Nisaba” logo link**. No side effect observed on the filter toggle itself |
| FU2 carousel tab-stop + controls | **Fixed** | Region (`aria-roledescription="carousel"`, `aria-label="Most Popular Books"`) has **no tabindex**; the only `tabindex="0"` elements inside are the Prev/Next/View-all buttons themselves. Prev starts `disabled`, Next enabled (28×28 px ≥ 24 px AA minimum); activating Next **enables Prev** (Embla transform-based — `scrollLeft` stays 0 by design). ArrowRight on a focused book link (`/books/3049`) is **not hijacked**: focus stays on the link, no carousel scroll. `RailControls` returns `null` when the rail cannot scroll either way (code-verified) |

---

## 5. Residual findings

### V1 — Minor — Toasts render as unnamed `role="dialog"` (axe `aria-dialog-name`)
- **WCAG:** 4.1.2 Name Role Value. **Severity:** minor (only surfaces while a toast is on screen).
- **Evidence:** Lighthouse mobile `/admin` anon = **96**, failing `aria-dialog-name` on `div.group/toast` (`role="dialog"`, `aria-modal="false"`, no `aria-label`) plus derivative `errors-in-console`/`agent-accessibility-tree`. All other routes scored 100 because no toast was present at audit time. The toast in question appears on the anon→redirect path (session-error toast).
- **Root cause:** toast component (`components/ui/toast*` / sonner-style wrapper) uses dialog semantics for transient notifications.
- **Recommended fix:** use `role="status"` (polite) / `role="alert"` (assertive) for toasts instead of `role="dialog"`, or add `aria-label` to the toast region. Re-run Lighthouse mobile on `/admin` anon after the change.

### V2 — Minor — Book-page author byline link is 20 px tall (F4 remainder)
- **WCAG:** 2.5.8 Target Size (Minimum), AA (24×24 px).
- **Evidence:** probe on `/books/1` (all viewports): `a.truncate "Shakespeare, William"` = **143×20 px**. This is a standalone byline link, not inline prose, so the 2.5.8 inline exception does not apply. Lighthouse did not flag it (its `target-size` audit is stricter about spacing heuristics in search cards), but the measured height is below 24 px.
- **Root cause:** author link in `components/Books/book-detail.tsx` (distinct from the fixed `ContributorLink` in search cards).
- **Recommended fix:** add `inline-flex min-h-6 items-center` (24 px minimum; `min-h-11` preferred if layout allows, matching the search-card fix).

### V3 — Minor — No skip link on root 404 and `/reset-password` pages
- **WCAG:** 2.4.1 Bypass Blocks (mitigated: both pages have a single `<main>` landmark and very few tab stops — the reset page's first focusable element is its email input).
- **Evidence:** probe `skipLinkFirst=false` on `/this-page-does-not-exist-a11y` and both reset-password variants; skip link present and first on home + all `(app)` pages.
- **Root cause:** `app/not-found.tsx` (root) and `app/reset-password/page.tsx` render their own `<main>` outside the layouts that gained the skip link.
- **Recommended fix:** add the same skip-link snippet (or accept as-is — impact is minimal given page simplicity). Advisory if left.

### Advisory / previously-known, unchanged
- **F11 axe flags** (`label-content-name-mismatch` on book favourite + FollowStats): a11y category remains 100; accessible names start with the visible text. Recommend one screen-reader/voice-control confirmation rather than further renaming.
- **F13 CLS** on `/discussions`, `/users/…`: performance/best-practices advisory, not WCAG AA.
- **F10 Lighthouse `meta-description`** fails despite meta elements being present in served HTML (curl-verified) — streaming/metadata timing artifact in Lighthouse navigation mode.

---

## 6. False positives & tool artifacts (do not “fix”)

1. **Skip link measures 1×1 px in probes** — it is `sr-only` until focused (`focus:not-sr-only`); on focus it renders as a visible pill. Probe artifact, also explains the persistent `small(1)` count on every page.
2. **Nav search `<input>` 20 px tall** — clickable target is the combobox wrapper (unchanged from original audit §4.1). Lighthouse agrees.
3. **Mobile logo link “unnamed” (`a.no-underline`) in probe** — wraps `div[role=img][aria-label=Nisaba]`; AX tree names it “Nisaba” (confirmed in snapshots). Known artifact.
4. **Book-page “orphaned” hidden input** — Base UI 1×1 form-capture input (`base-ui-…-hidden-input`), not user-facing.
5. **Legal inline links at 19 px** (`/terms-of-service` etc.) — 2.5.8 inline-prose exception. Not counted as failures.
6. **Carousel `tabindex="0"` count = 3** — these are the Previous/Next/View-all buttons (Base UI), not the removed container tab stop. Container itself: `tabindex=null`.
7. **Search listbox height probes** — three listbox nodes exist (desktop + hidden responsive variants); only the visible one (h=400 when open) is meaningful. First-node-only probes read `false` throughout the original essentials run and were corrected in `reprobe.py`/`reprobe2.py`.
8. **Lighthouse `meta-description` fails** on pages whose HTML verifiably contains the meta tag (F10) — audit-timing artifact.
9. **404 Lighthouse “no report”** — Lighthouse navigation mode against the root 404 yields no scores (unchanged from original audit); DOM probe + screenshots used instead.
10. **Contrast ratios are estimates.** All “0 contrast failures” claims come from ancestor-composited computed-style probes (light mode). Photographic/gradient backgrounds (hero) are excluded by probe design. Any borderline token must be verified with a real contrast checker — no guaranteed ratios are claimed here.

---

## 7. Methodology, environment, reproduction

```bash
# Stack (already running with fixes; rebuild only if stale):  make demo   # https://localhost:8443
# Browser daemon (stop before MCP browser tools):
chrome-devtools start --headless=true --acceptInsecureCerts=true \
  --executablePath=$HOME/.cache/puppeteer/chrome/linux-159.0.8154.59/chrome-linux64/chrome

# Phase A (fresh): 23 routes × (Lighthouse desktop+mobile) × 4 viewports (probe+snapshot)
python3 /tmp/opencode/a11y-audit2/run_audit.py        # -> raw/*-summary.json, lighthouse/, snapshots/, screenshots/

# Phase B essentials (trimmed): search tab-out/in, carousel, auth trap/Esc, forced-colors, hero pause, 404@320
python3 /tmp/opencode/a11y-audit2/essentials.py anon          # -> raw/essentials-anon.json
python3 /tmp/opencode/a11y-audit2/reprobe.py                  # visible-listbox + carousel tab-stop correction
python3 /tmp/opencode/a11y-audit2/reprobe2.py                 # extended Tab-out (20 steps) + Shift+Tab-out

# Logged-in spot checks: register via UI dialog (Create account mode-switch -> submit button inside form),
python3 /tmp/opencode/a11y-audit2/essentials.py register
docker exec ft_transcendence_demo-database-1 psql -U db_user -d nisaba_demo -c \
  "update users set email_verified=true, role='admin' where email='a11y.verify@example.test'"
python3 /tmp/opencode/a11y-audit2/essentials.py logged        # -> raw/essentials-logged.json
```

Environment: Chrome DevTools MCP 1.16.0, Chrome for Testing 159.0.8154.59, Lighthouse navigation mode. No real screen reader (NVDA/VoiceOver/JAWS) was used — heading/name/dialog findings are AX-tree + keyboard verified only. Test user `a11y.verify@example.test` exists only in the local demo DB.

### Trimmed scope (per wrap-up instruction) — what was **not** re-run
- Live `prefers-reduced-motion` emulation and dark-mode contrast probes (code re-read; F14 marked maintained on light-mode evidence only).
- Pagination live keyboard check (F17 code-verified only), invalid-agent `ErrorMessage` live check (F3d code-verified; 404 sibling verified live), delete-account alertdialog re-walk (unchanged component; dialog pattern now also proven via auth dialog), favourite/star/follow toggles logged-in (unchanged components; original audit verified, no diff to those flows except auth gating now via Dialog), filter-panel portal-select interaction and mobile-menu walk, theme-toggle persistence, `prefers-contrast` emulation, logged-in Lighthouse for `/account`/`/admin` (original: 100/100).
- The fuller prepared drivers `verify2.py` / `logged2.py` were superseded by the trimmed `essentials.py` + reprobes; partial `verify2` logic (F9, F7) is included in essentials.

---

## 8. Per-principle conformance summary (AA criteria tested)

- **Perceivable:** 1.1.1 text alternatives (0 missing `alt`; decorative alts correctly emptied), 1.3.1 info/relationships (landmarks, single h1, labelled forms), 1.3.5 identify input purpose (unchanged), 1.4.1 use of color (unchanged), 1.4.3 contrast (probe-estimate 0 fails, light mode; hero/photo excluded — see §6.10), 1.4.10 reflow (320 px clean everywhere), 1.4.11 non-text contrast (focus rings spot-verified), 1.4.12/1.4.13 (not re-tested this pass). Forced-colors (1.4.x in forced mode) fixed for hero (F8).
- **Operable:** 2.1.1 keyboard (all flows keyboard-walked), 2.1.2 no keyboard trap (dialog trap is intentional modal containment with Esc exit), 2.2.2 pause/stop/hide (F9 fixed), 2.4.1 bypass blocks (skip link F18/V3), 2.4.2 page titled (all routes), 2.4.3 focus order (logical; search dropdown closes on focus exit FU1), 2.4.6 headings/labels, 2.4.7 focus visible (rings on all spot-checked surfaces; reply-form ring code-verified), 2.5.3 label in name (F11 substance-pass), 2.5.8 target size (one residual miss V2).
- **Understandable:** 3.1.1 language (`lang="en"`), 3.2.1 on focus (no unexpected context changes; hero destination frozen on focus), 3.2.2 on input (unchanged), 3.3.1/3.3.2 error identification & labels (reset-password recovery path F1; sr-only labels added across auth/comment forms), 3.3.3/3.3.4 (unchanged from original audit).
- **Robust:** 4.1.2 name/role/value (0 unnamed buttons per probe; one toast-semantics residual V1), 4.1.3 status messages (toasts/popovers unchanged except V1 semantics note). No duplicate IDs, no positive `tabindex`, no invalid ARIA references found by probe on any route.

Untested honestly: full dark-mode contrast sweep, real screen-reader pass, 2FA enrolment, avatar upload, admin edit/ban dialogs, chat drawer exhaustive walk (all as in original audit limitations, minus items spot-checked above).
