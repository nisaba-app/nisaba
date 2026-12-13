# Independent Verification — Accessible Auth Popover Recovery

- **Date:** 2026-12-13
- **Branch / HEAD:** `fix/accessibility-pass` at `eaa5949`, all changes uncommitted (verified: `git status` shows the Auth changes plus the wider audit-pass working tree; nothing was committed by this verifier)
- **Target:** WCAG 2.2 Level AA
- **Verifier role:** independent re-test of the implementing agent's claims. Implementer's evidence in `/tmp/opencode/popover-verify/` was consulted but every claim below was re-run fresh. No code was fixed, no commits made, no existing report touched.
- **App under test:** already-running demo stack at `https://localhost:8443` (frontend/backend healthy, not rebuilt — the running frontend was ~30 min old and matched the source under review; `make demo` was deliberately **not** run because it wipes the DB, including the test user needed for claim 8). Chrome DevTools CLI daemon (Chrome for Testing 159, headless, `--acceptInsecureCerts`), restarted mid-verification with `--experimentalVision=true` solely to enable real-pointer `click_at` for the outside-click tests. Recipe per `docs/a11y-audits/a11y-audit-2026-12-13.md` §6 (the audit and its verification now live in `docs/a11y-audits/`).
- **My raw evidence:** `/tmp/opencode/popover-verify-mine/` (`results.json` … `results5.json`, `verify.py` … `verify5.py`, `snapshots/`, `screenshots/`, `lh-desktop-closed/`, `lh-mobile-closed/`, `lh-snapshot-open/`).
- **Test user:** `popover.test@example.test` already present in the demo DB with `email_verified = true` (created by the implementer via UI registration + psql). Used for claim 8, then signed out via UI. No new user created, DB not wiped.

## Final verdict: PASS WITH RESIDUALS

The popover recovery does what it claims on every core point: modal `trap-focus` trapping in both directions, focus in Email on open, dialog naming, Esc/Close restoration to the *visible* navbar trigger, keyboard mode-switch round trip, no overflow/duplication at 320/390 px, Lighthouse 100 with the popover open, and no regression in the centred `AuthDialog`. The residuals are (a) one pre-existing shared-form defect (focus lost to `<body>` after a failed submit — identical in the Dialog variant, not introduced here), and (b) two behaviour quirks that I explicitly **accept** with follow-up recommendations (outside-click dual activation, body-focus after successful login). Details and severity grading below.

---

## 1. Per-claim verdicts

| # | Claim | Verdict | Key fresh evidence |
|---|---|---|---|
| 1 | Keyboard open lands in Email; AX dialog "Sign in to Nisaba"; `aria-haspopup`/`aria-expanded` correct | **Confirmed** | Tab walk from body: Skip link → Nisaba → Toggle filter panel → Search → Submit search → Toggle theme → **Log in trigger** (7 Tabs). Enter → focus `#login-email` inside `[data-slot="popover-content"]`. AX: `button "Log in" expandable expanded haspopup="dialog"`, `dialog "Sign in to Nisaba"`. Closed: `aria-expanded="false"`, `aria-haspopup="dialog"`, `aria-controls` absent; open: `expanded="true"`, `aria-controls` set to popup id. |
| 2 | Trap: ≥15 Tabs each way never reach background; wrap includes Close and mode-switch group | **Confirmed** | 18 forward Tabs and 16 Shift+Tabs, every stop `inPop=true`, cycling Email→Password→Show password→Login→Google→42→Forgot→Close→Sign in(toggle)→Email… No background stop in either direction, at 1280, 390 and 320 px. |
| 3 | Esc and Close button close and restore focus to visible "Log in" trigger | **Confirmed** | Esc from inside → focus on the *visible* trigger (`base-ui-_R_vtp5fjb_`, w=81 px at desktop; the mobile copy at 390 px, see claim 7), popup removed, `aria-expanded="false"`. Keyboard path to Close (Tab …→Close→Enter) → same restoration. |
| 4 | Mode-switch round trip keyboard-only (login→register→login), focus stays inside, register `autoFocus` noted | **Confirmed** | From `#login-email`, Shift+Tab → selected segment "Sign in" (see §2.1); ArrowRight → focus "Create account" (selection unchanged); Enter → register form, focus jumps via `autoFocus` to `#register-full_name`. Back: Shift+Tab → "Create account" segment, ArrowLeft → "Sign in", Enter → login form, focus `#login-email` (login `autoFocus`). Focus never left the popup. Note: the implementer's first scripted attempt at the return leg failed (`results2.json: e2-back-to-login-kbd pass:false`); with the correct Shift+Tab→arrow sequence it passes — the sequence is not discoverable from the control alone (§2.1, PV-4). |
| 5 | Wrong-password alert inside popover announces (`role=alert`), form stays open | **Partially** | Alert present inside popup: `[role="alert"]` "Invalid email or password", popup stays open named "Sign in to Nisaba". **But focus is lost to `<body>`** while the popup remains open (PV-1) — not in the implementer's claim wording, recorded in their own `results.json` (`f_focus: BODY`) without being flagged. |
| 6 | Outside click under `trap-focus` dismisses **and** activates the clicked background control | **Confirmed (behaviour); Accepted with residual** | Real-pointer (`click_at`) tests, see §3.1. Verdict: acceptable Base UI `trap-focus` semantics, not a WCAG AA failure; logged as PV-2 (Minor) with a recommendation. |
| 7 | 320 px: no overflow, popover fully visible; 200% zoom equivalence; 390 px visible-trigger correctness with 3 mounted nav copies | **Confirmed** | 320×700: popup x=15 w=288 right=303 (≤320), `scrollWidth == innerWidth`, no overflow, trap intact, Esc restores to the (w=44) mobile trigger. 640×400 (≈200% zoom at 1280): popup x=255 w=320 right=575, no overflow, focus Email. 390×844: exactly one visible trigger (mobile copy, w=44, x=329; tablet/desktop copies w=0 under `display:none` wrappers), its popover opens/traps/Esc-restores to it; **zero duplicate IDs** in DOM closed or open at 1280/390/320 (see §4). |
| 8 | Successful login closes popover, avatar replaces trigger, focus lands on `<body>` | **Confirmed (behaviour); Accepted with residual** | Logged in as `popover.test@example.test` by keyboard through the popover → popup gone, 0 popover triggers, "Open account menu for Popover Test" present, focus = BODY; first Tab → "Skip to content". See §3.2 — accepted, PV-3 (Minor/Advisory). |
| 9 | Lighthouse home desktop+mobile closed; snapshot-open incl. `aria-dialog-name` | **Confirmed** | Desktop closed **100**, mobile closed **100**, snapshot with popover open **100** accessibility; `aria-dialog-name` score 1 in the open snapshot (notApplicable when closed); 0 failed audits in all three runs. Reports in `/tmp/opencode/popover-verify-mine/lh-*/report.json`. |
| 10 | Shared-shell regression: in-content `AuthDialog` (rating star, `/books/1` logged-out) centred, traps, named; Esc→body at the trigger-less site is pre-existing | **Confirmed** | Star click → dialog centred (x=416 w=448 cx=640 == vw/2 at 1280), named "Sign in to Nisaba", 12 Tabs trapped inside, initial focus `#login-email`. Esc → BODY at this trigger-less controlled site (`user-ratings.tsx:165`, no `trigger` prop). **Pre-existing, not introduced:** `git show HEAD:auth-dialog.tsx` has the identical Dialog structure with no trigger/finalFocus logic; the refactor diff only swaps the body for `AuthFormContent` and adds reset-on-close-complete. Contrast: the trigger-equipped dialog (Follow button, `/users/6222f8a5…`) Esc-restores focus to the Follow trigger — verified live. |
| 11 | Static review of Auth files + `ui/popover.tsx`; `initialFocus` correctness for non-login modes; forgot-password keyboard flow | **Confirmed (no defects introduced); residuals PV-1/PV-5 are pre-existing** | See §4. Forgot flow tested live: activating "Forgot password?" unmounts the button and focus lands on the popup **container** (`tabindex=-1`, stays inside), Tab → `#forgot-password-email` first, trap intact both ways, Esc restores to trigger. Sensible, if not ideal (PV-5). |

---

## 2. The segmented control (claim 2 sub-question)

Fresh DOM evidence (popover **and** dialog, identical): the selected segment has `tabindex="0"`, the other `tabindex="-1"` — a single Tab stop (roving tabindex). ArrowRight/ArrowLeft move **focus and the tabindex** but do **not** change `aria-pressed` (after ArrowRight onto "Create account": Sign in still `pressed="true"`, Create account `pressed="false"`). Enter/Space then activates the focused toggle, switches the form, and `autoFocus` (register `#register-full_name` / login `#login-email`) takes focus into the new form. The dialog variant behaves byte-for-byte the same (same exported `AuthModeSwitch` via the shared shell).

**Assessment:** this matches the APG *toolbar / toggle-button group* pattern (Tab stops on the group, arrows move focus, Space/Enter activates) and it satisfies WCAG: focus never changes context by itself (3.2.1/3.2.2 are not engaged by arrowing), activation is the standard button key. It diverges from the *radio group / iOS segmented control* expectation that selection follows focus, which is a usability/confusion risk (focus ring on "Create account" while the pressed styling still says "Sign in"), compounded by the register submit button sharing the accessible name "Create account" with the segment. **Not a WCAG failure; logged as PV-4 (Advisory).** Either pattern is defensible; if the team wants segmented semantics, switch the group to a radiogroup — but that is a product decision, not a blocker for this recovery.

## 3. Explicit judgements requested

### 3.1 Outside-click dual activation (claim 6) — ACCEPTED, with residual PV-2

Real-pointer results (each from a freshly opened popover):

| Clicked target | Popover | Activated? | Focus afterwards |
|---|---|---|---|
| Theme toggle (1152,40) | closed | **Yes** — `light → dark`, restored after | Toggle theme button; next Tab → Log in trigger |
| Non-interactive hero DIV (100,200) | closed | n/a | `main#content`; next Tab → first card link in DOM order |
| "Join a discussion" button | closed | **Yes** — navigated to `/discussions` | BODY (new page) |
| "Browse books" button | closed | **Yes** (its action ran) | Nav search input |

Reasoning: (a) For **keyboard** users nothing here is reachable — the trap is airtight (claim 2), so 2.4.3/3.2.1 Focus Order/On Focus failures do not arise. (b) For **pointer** users, the click lands exactly on the control they aimed at; that control doing its thing is user-initiated activation (3.2.2 is about input *unexpectedly* changing context — here the change is the clicked control's own action), and focus lands predictably on the clicked control (or the new page), never stranded. (c) Light-dismiss-on-outside-click is the conventional popover contract, and `modal="trap-focus"` is Base UI's named hybrid semantics (focus-trapped, pointer passes through).

The genuine wart is the **model mismatch**: `role="dialog"` + focus trap + `aria-hidden` background (observed on the theme buttons while open) tells assistive tech "inert modal", while sighted pointer users can activate anything behind a popover that has no backdrop/dimming to signal otherwise. A first click meant only to dismiss can therefore alsofire e.g. a navigation or, on other pages, a consequential background action. That is a Minor consistency/usability residual (PV-2), **not** a WCAG 2.2 AA failure in my judgement, and I accept the behaviour for this recovery. Recommended follow-up (product's choice): intercept the first outside pointerdown to dismiss-only, or use a full modal `AuthDialog` in the navbar.

### 3.2 Body-focus after successful login (claim 8) — ACCEPTED, with residual PV-3

The trigger unmounts because `NavAuthControl` returns `UserAvatar` once a session exists, so Base UI's default `finalFocus` has no element to restore to and focus falls to `<body>`; the next Tab goes to "Skip to content" — a predictable restart at the top, never stranded mid-page and never lost *inside* a still-open modal (unlike PV-1). Against 2.4.3: the context change here is the user-initiated, successful completion of the very task they were focused on; landing at the top of the (refreshed) page is an acceptable focus order for that transition. I accept it. Improvement (optional): `finalFocus` to the account-menu button or `main#content`, plus an SR announcement of sign-in success. PV-3, Minor/Advisory — not a blocker.

---

## 4. Static review (claim 11)

Diff audited: `auth-dialog.tsx`, `auth-popover.tsx`, `nav-auth-control.tsx`, `ui/popover.tsx` (+ the new `auth-form-content.tsx` / `auth-popover.test.tsx`). Findings:

- **Shared shell is faithful.** `auth-form-content.tsx` reproduces the old dialog body exactly (header callback, `AuthModeSwitch`, form, footer buttons), with state owned by each wrapper. The only behavioural addition in `AuthDialog` is reset-to-login in `onOpenChangeComplete` — which the old popover already had and the old dialog lacked; harmless and arguably a consistency fix.
- **Public API unchanged** for `AuthDialog` (all five call sites compile, typecheck passes); `AuthPopover`'s new API is only consumed by `nav-auth-control.tsx`. The old popover's internal trigger (`isPending` prop) moved into `NavAuthControl` verbatim.
- **`ui/popover.tsx` (+7 lines):** clean `PopoverClose` export, correctly documented as the trap-enabler. No other changes.
- **`initialFocus={() => document.getElementById("login-email") ?? true}`:** correct for every reachable path. The callback runs at open time, when the form is always login (closed-state reset + `NavAuthControl` starts closed/login), so `#login-email` exists. Internal switches to register/forgot do not re-run `initialFocus` — they rely on `autoFocus`/trap-refocus (verified live, claim 4/forgot). The `?? true` fallback (default first-focusable) is a safe degradation. Fragility note only: a global `getElementById` assumes a single mounted auth popup; verified true (below), and unreachable to violate via UI since a second popup cannot be opened while one is trapping.
- **Duplicate IDs:** none. `NavBar` mounts mobile/tablet/desktop copies (3 `NavAuthControl` → 3 triggers), but two wrappers are `display:none` at any viewport and closed popups unmount their content. DOM id scan (closed and open, 1280/390/320) returned zero duplicates; only the visible trigger ever gets `aria-expanded="true"`. The hard-coded ids in the forms (`login-email`, `register-*`, `forgot-password-email`) exist once at a time because only one popup/dialog content is mounted.
- **No `finalFocus` override** in the popover — correct, the primitive restores to the trigger; the successful-login body-focus is the unmount consequence judged in §3.2, not a missing-config bug.

## 5. New / residual findings

| ID | Severity | WCAG | Finding | Repro / pointer |
|---|---|---|---|---|
| PV-1 | **Moderate** (pre-existing, shared) | 2.4.3 Focus Order (A), 2.4.7 Focus Visible (AA) | After a failed login submit the focused submit button is disabled (`isSubmitting`), focus drops to `<body>` while the modal popover/dialog stays open; the next Tab re-enters mid-form at "Continue with Google", skipping Email/Password/Login. The `role="alert"` error does announce, which mitigates for SR users, but sighted keyboard users lose their place with no visible focus. | Keyboard: open popover → type wrong credentials → Tab to Login → Enter → focus BODY, Tab → Google button. Identical in `AuthDialog` (verified on `/books/1`). Mechanism in `form-login.tsx` (`disabled={isSubmitting}` on submit) — untouched by this change (branch diff to that file is sr-only labels); affects both variants equally. Fix direction: restore focus to the email field (or the error) on submit error. |
| PV-2 | Minor (residual) | 3.2.2 On Input (AA) — judged **not** a failure, see §3.1 | Outside pointer click both dismisses the popover and activates the background control, despite `role="dialog"`/trap/`aria-hidden` background implying inertness. | §3.1 table. `auth-popover.tsx` (`modal="trap-focus"`, no backdrop). |
| PV-3 | Minor/Advisory | 2.4.3 (A) — judged acceptable, see §3.2 | Focus → `<body>` after successful login because the trigger unmounts. | Claim 8 evidence. `nav-auth-control.tsx:30` (session → `UserAvatar`). |
| PV-4 | Advisory | — (no WCAG failure; §2) | Mode-switch arrows move focus without selecting; Enter required; "Create account" segment and submit share an accessible name. Identical in dialog. | §2 evidence. `auth-mode-switch.tsx`. |
| PV-5 | Minor (pre-existing) | 2.4.7 Focus Visible (AA), momentary | Switching to forgot-password leaves focus on the popup container (`tabindex=-1`, `outline-hidden`) rather than the email field — register/login have `autoFocus`, forgot (`form-forgot-password.tsx`) does not. Trap remains intact and Tab reaches the field first; Esc still restores. | Claim 11 evidence. |

No finding is a regression introduced by the shared-shell refactor: PV-1/PV-5 live in the untouched form components, PV-4 in the pre-existing switch, PV-2/PV-3 are inherent to the adopted Base UI semantics and were disclosed/observed by the implementer.

## 6. Automated checks (read-only, run fresh)

| Check | Result |
|---|---|
| `npm run typecheck` (`tsc --noEmit`) | **Pass** (exit 0, no errors) |
| ESLint on touched files (`auth-popover`, `auth-dialog`, `auth-form-content`, `nav-auth-control`, `ui/popover`, `auth-popover.test`) | **Pass** (0 problems) |
| Prettier `--check` on the same files | **Pass** ("All matched files use Prettier code style!") |
| Vitest full suite | **21 files / 87 tests passed** — matches the implementer's reported counts exactly, including the new `auth-popover.test.tsx` (1 test) |

## 7. Not tested / limitations

- Real screen-reader run (NVDA/VoiceOver): AX-tree evidence only; alert announcement inferred from `role="alert"` + DOM presence.
- `forced-colors` / `prefers-reduced-motion` rendering of the popover; actual browser zoom (640 px viewport used as the 200% equivalent).
- Dialog call sites other than rating-star and Follow (`create-discussion-dialog`, `reply-root-form`, `CreateConversationButton`) — covered statically (API unchanged, typecheck green), not clicked through.
- Post-register / post-forgot-password / two-factor screens inside the popover (register *form* switch was tested; its submit success screen was not re-run).
- Touch gestures (mouse `click_at` only); simultaneous popover+dialog mounting (unreachable via UI, argued in §4).
- The switch to register from a *mouse* click on the segment (keyboard path covers the component's contract).
