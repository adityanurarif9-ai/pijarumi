# Verification

The user flow is: open the responsive PWA → sign in via Supabase Auth (or restore an existing session) → complete a quiz → save an immutable event locally → synchronize only the current account's events through RLS → continue on another device.

## Automated checks

Run `npm ci`, `npm run build`, `npm run check`, and `npm test`.

- Progress tests cover offline merges, idempotent synchronization, pass/fail XP, legacy migration, account isolation, and malformed storage.
- PWA tests cover relative URLs for GitHub Pages, real 192/512 PNG sizes, complete precache assets, excluding auth/database traffic from caching, and offline navigation fallback.
- Syntax checks cover the application, authentication, progress store, PWA controller, service worker, and local server.
- Entry-flow tests cover login-first rendering, preventing dismissal before login, restoring a signed-in session, returning to login on sign-out, and opening password recovery before the dashboard.

## Backend checks performed

The `pijarumi_events` table in the selected Saku_Pintar project has RLS enabled. Anonymous access is revoked. Authenticated accounts have SELECT and INSERT only, both constrained by `auth.uid() = user_id`. Events cannot be updated through the API.

Transactional checks confirmed that the owner can insert and read an event; a different account cannot read it or insert events for the owner. Test events were removed in the same transaction. No user credentials were created or changed.

The project security advisor reported no findings on `pijarumi_events`. It also reported pre-existing findings on Saku_Pintar functions and Auth settings. Those shared settings were not changed as part of Pijarumi. Review the [Supabase security advisor](https://supabase.com/dashboard/project/muclpkrlxcvfypibjjgz/advisors/security) separately.

## Browser checks

The refreshed desktop dashboard, account dialog, sign-up form, and real Supabase invalid-login response were checked. A known-invalid test login correctly showed an Indonesian error without authenticating. Earlier quiz grading and persistence were checked, and the new progress store is covered by automated tests.

## Authentication redirect configuration

On 2026-11-28, the production URL `https://adityanurarif9-ai.github.io/pijarumi/` and local URL `http://127.0.0.1:5187/` were added through the Supabase dashboard. The dashboard confirmed “Successfully added 2 URLs” and showed three allowed URLs in total. The existing Saku_Pintar Site URL and redirect URL were preserved.

## Remaining manual checks

- Complete an actual email verification and successful login using your own account; credentials are entered by the account owner.
- Install on a physical Android/iPhone and test airplane-mode reopening after the first online load. Installation prompts differ by browser.
- Check SMTP before inviting general users: Supabase's built-in email provider can restrict recipients and sending rates. See [custom SMTP](https://supabase.com/docs/guides/auth/auth-smtp).
