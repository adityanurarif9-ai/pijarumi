# Verification

The user flow is: open the responsive PWA → sign in via Supabase Auth (or restore an existing session) → complete a quiz → save an immutable event locally → synchronize only the current account's events through RLS → continue on another device.

## Automated checks

Run `npm ci`, `npm run build`, `npm run check`, and `npm test`.

- Progress tests cover offline merges, idempotent synchronization, pass/fail XP, legacy migration, account isolation, and malformed storage.
- PWA tests cover relative URLs for GitHub Pages, real 192/512 PNG sizes, complete precache assets, excluding auth/database traffic from caching, and offline navigation fallback.
- Syntax checks cover the application, authentication, progress store, PWA controller, service worker, and local server.
- Entry-flow tests cover login-first rendering, preventing dismissal before login, restoring a signed-in session, returning to login on sign-out, and opening password recovery before the dashboard.
- Verification tests cover rejecting unconfirmed sessions, holding signup at the email-verification screen even if a session is returned, unconfirmed-login guidance, and the password-reset email redirect. Email delivery itself is not simulated as a successful real delivery.
- Install controls are tested before authentication, including native install prompts, Android/iPhone help, and installed-state labels on both buttons. Welcome-dialog tests verify that it appears after verified sign-in, can be skipped, closes on logout, and does not replay on token refresh.

## Backend checks performed

The `pijarumi_events` table in the selected Saku_Pintar project has RLS enabled. Anonymous access is revoked. Authenticated accounts have SELECT and INSERT only, both constrained by `auth.uid() = user_id`. Events cannot be updated through the API.

Transactional checks confirmed that the owner can insert and read an event; a different account cannot read it or insert events for the owner. Test events were removed in the same transaction. No user credentials were created or changed.

The project security advisor reported no findings on `pijarumi_events`. It also reported pre-existing findings on Saku_Pintar functions and Auth settings. Those shared settings were not changed as part of Pijarumi. Review the [Supabase security advisor](https://supabase.com/dashboard/project/muclpkrlxcvfypibjjgz/advisors/security) separately.

## Browser checks

The refreshed desktop dashboard, account dialog, sign-up form, and real Supabase invalid-login response were checked. A known-invalid test login correctly showed an Indonesian error without authenticating. Earlier quiz grading and persistence were checked, and the new progress store is covered by automated tests.

The 2026-11-29 visual refresh adds a local SVG Lumi garden, a dark welcome panel, roomier form controls, and revised learning cards through `polish.css`. Build, syntax checks, and all 14 existing tests passed. The local preview returned HTTP 200, but the browser automation service timed out twice before a visual inspection was available. Desktop/mobile screenshot QA for this latest styling pass remains unverified.

During the subsequent installation update, browser access recovered. Desktop and 390×844 mobile login screenshots were checked, including the Lumi garden and the install button above the login form. The install-help dialog opened successfully while the login dialog remained active, showing Android and iPhone instructions. The expanded suite has 17 passing tests. Native installation on a physical phone and the visual animation after a real sign-in remain manual checks; welcome-dialog state transitions are covered by tests.

The firefly-logo/mobile simplification was checked at 390×844. The new brand mark, install control, Indonesian login heading, fields, sign-up link, and recovery link were visible; the document scroll width matched its 390px client width. The install-help dialog still opened before login. App icons were regenerated from the same firefly mark, and all 17 tests passed.

## Authentication redirect configuration

On 2026-11-28, the production URL `https://adityanurarif9-ai.github.io/pijarumi/` and local URL `http://127.0.0.1:5187/` were added through the Supabase dashboard. The dashboard confirmed “Successfully added 2 URLs” and showed three allowed URLs in total. The existing Saku_Pintar Site URL and redirect URL were preserved.

The Auth settings endpoint confirms that email login is enabled, signup is enabled, and automatic email confirmation is disabled. The dashboard also shows custom SMTP enabled through Resend with sender name SakuPintar. Both signup confirmation and password-reset templates use `{{ .ConfirmationURL }}`. Existing sender credentials and shared templates were not changed. Callbacks use the canonical application directory, excluding the installed-PWA query string.

## Remaining manual checks

- Complete an actual email verification and successful login using your own account; credentials are entered by the account owner.
- Install on a physical Android/iPhone and test airplane-mode reopening after the first online load. Installation prompts differ by browser.
- Verify actual inbox delivery with your own address. Custom SMTP is configured, but provider acceptance, recipient delivery, and spam placement have not been tested by sending real emails.

## Responsive design refinement — 2026-12-01

- Added a consistent inline SVG icon set for navigation, lesson nodes, and learning facts. Kept the firefly brand.
- Refined login cards, install entry, text contrast, lesson paths, and answer selection states. Service-worker shell bumped to v9.
- Browser QA: login at 390 × 844 and 1440 × 960; checked 320px login width (document scroll width equals viewport width). Install help opens from login.
- Dashboard and quiz appearance checked at 390px and desktop using an isolated local UI fixture with auth script omitted; the fixture is not included in production. Selecting Halo and checking the answer produced the correct feedback.
- Authentication and cloud data flows were not exercised with a real account during this visual-only change. Existing automated auth/install/progress/PWA tests: 17 passed; syntax check and production build passed.
