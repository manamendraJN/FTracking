# FTracking

FTracking is a private, personal work and money tracker built with Astro SSR, React, TypeScript, Tailwind CSS, and Supabase. It does not connect to an employer or require company access. Google Calendar sync is optional and connects to your own Google account.

This guide covers a clean setup while keeping any existing Supabase project and data intact. If you want a completely clean start, create a **new Supabase project** and leave the old one untouched until you have confirmed the new one works.

## 1. What you need

- Node.js **22.23.4 or newer supported even-numbered release**. Check with `node --version`.
- npm (included with Node.js). Check with `npm --version`.
- A Supabase account and project.
- A terminal opened in the FTracking project folder.

Astro's current install guide lists Node.js 22.23.4 as the minimum for this release line. See [Astro install requirements](https://docs.astro.build/en/install-and-setup/).

## 2. Create or choose your Supabase project

1. Open Supabase and create a project for your personal tracker, or select your existing FTracking project.
2. Keep the database password somewhere private. The application does not need that password.
3. In the Supabase Dashboard, open the project's **Connect** dialog or **Settings → API Keys**.
4. Copy the **Project URL** and **Publishable key**. A legacy `anon` key also works with this code. Do not use a `secret` or `service_role` key in this app. Supabase describes publishable keys as low-privilege keys protected by RLS, while secret keys bypass RLS; see [Supabase API keys](https://supabase.com/docs/guides/getting-started/api-keys).

The app's existing environment variable is named `PUBLIC_SUPABASE_ANON_KEY`; put the publishable key value in it if using the new key format. Despite the variable name, either the publishable key or legacy anon key works.

## 3. Install the database schema

### For a new, empty Supabase project

Use the SQL Editor so you can run each short file separately. Do not paste the entire 001 migration as one large query; earlier large pastes were truncated.

1. In the Dashboard, open **SQL Editor** and create a new query.
2. Open `supabase/manual/01-core-work.sql`, copy its full contents, paste them into the editor, and run it. Wait for success before continuing.
3. Repeat for `02-leave-salary.sql`, `03-finance-calendar.sql`, `04-security-policies.sql`, and `05-user-seeds-indexes.sql`, in that exact order. Run one file per query.
4. Then run `supabase/migrations/202612100002_leave_policy_defaults.sql`, followed by `202612100003_calendar_schedule_unique.sql`, `202612100004_authenticated_table_grants.sql`, `202612100005_leave_type_paid_status_nullable.sql`, and `202612100006_salary_profiles_updated_at.sql`, one at a time.
5. The SQL Editor may display a general warning about table creation or RLS. These project scripts enable RLS. Choose **Run and enable RLS**. Do not choose **Run without RLS**.

The five manual files together are the base schema (`202612100001_initial_schema.sql`). They create the tables, row-level security policies, user defaults, and authenticated-user table grants. Migrations 002–004 apply additional fixes in order.

### If this Supabase project already has FTracking data

- Do **not** delete tables, reset the database, or rerun the five base-schema chunks just to fix an error.
- If the app shows PostgreSQL `42501` permission errors for FTracking tables, run only `supabase/migrations/202612100004_authenticated_table_grants.sql` in SQL Editor. It grants table privileges to the signed-in `authenticated` role; RLS remains enabled and still limits records to your user.
- If default leave-type setup reports that `leave_types.is_paid` violates a not-null constraint, run `supabase/migrations/202612100005_leave_type_paid_status_nullable.sql` in SQL Editor, then retry **Add default types**. It preserves existing rows and allows paid status to stay unconfigured.
- If restore stops at `salary_profiles` with `record "new" has no field "updated_at"`, run `supabase/migrations/202612100006_salary_profiles_updated_at.sql` in SQL Editor, then retry the same backup. Earlier restored sections are safe to retry.
- If an earlier schema query failed or was cut off, the database may have only some tables or old table definitions. `CREATE TABLE IF NOT EXISTS` does not repair an existing table with missing columns or constraints. Keep the current project intact and inspect the actual database error before applying a repair. For a clean setup, create a second Supabase project and follow the new-project steps above.
- Apply only new numbered migrations when updating a working database. Do not replay the base chunks against an existing installation.

## 4. Create your personal login

The app currently has sign-in but no public sign-up page.

1. After the schema is installed, open **Authentication → Users** in Supabase.
2. Choose **Add user**, enter your personal email and a password, and create/confirm the user.
3. The database trigger creates your private profile, settings, work categories, and default leave labels.
4. Sign in to FTracking with that email and password at `/login`.

Do not enable public sign-ups unless you specifically want anyone to be able to create an account on your private tracker.

### Optional Google sign-in

Google sign-in is separate from Google Calendar access. FTracking uses Supabase Auth for the login and the login session; Calendar permission is a second, optional connection.

1. In Google Cloud, create a **Web application** OAuth client for sign-in.
2. Add the app origin under **Authorized JavaScript origins** (for example `http://localhost:4321` during local development and your deployed HTTPS origin in production).
3. Add the Supabase callback URL under **Authorized redirect URIs**: `https://<project-ref>.supabase.co/auth/v1/callback`. Find the exact value in Supabase **Authentication → Providers → Google**.
4. Enable Google in Supabase **Authentication → Providers**, and enter the Google client ID and secret.
5. In Supabase **Authentication → URL Configuration**, set the Site URL to the deployed app URL and add these redirect URLs: `http://localhost:4321/api/auth/callback` and `https://your-domain.example/api/auth/callback`.
6. Enable user sign-ups in Supabase only if people should be able to create new FTracking accounts themselves. When sign-ups are disabled, Google sign-in is available only to users who already have an Auth account.

The FTracking sign-in button uses a server-side PKCE flow. For multiple users, configure this provider once in Supabase; each user signs in with their own Google account. On mobile web, the same callback flow works in the browser. Native Android/iOS apps require native-specific OAuth clients and flows. Keep the sign-in client separate from the optional Calendar client so each integration can request only its own scopes.

### Session timeout and browser security

The app signs out the current browser session after 30 minutes without activity and after 12 hours total. Manual sign-out applies to the current browser session. For stronger server-enforced time limits, configure Supabase Auth **Sessions → Inactivity timeout** and **Time-box user sessions** when those controls are available on your plan. Supabase notes that project session limits are checked as sessions refresh, so existing sessions can remain valid until a subsequent refresh. See [Supabase session controls](https://supabase.com/docs/guides/auth/sessions).

## 5. Configure the local application

From the project root in PowerShell:

```powershell
Copy-Item .env.example .env
npm install
```

Open `.env` and enter the values from your Supabase project:

```dotenv
PUBLIC_SUPABASE_URL=https://your-project-ref.supabase.co
PUBLIC_SUPABASE_ANON_KEY=your-publishable-or-legacy-anon-key

# Leave these empty unless you set up Google Calendar sync.
GOOGLE_CLIENT_ID=
GOOGLE_CLIENT_SECRET=
GOOGLE_TOKEN_ENCRYPTION_KEY=
GOOGLE_REDIRECT_URI=
```

Do not add quotes around the values. Never put a Supabase secret/service-role key in this file. `.env` is ignored by Git and must stay private. Restart the dev server after changing environment variables.

Start the app:

```powershell
npm run dev
```

Open the local URL printed in the terminal (normally `http://localhost:4321`) and sign in. To verify the build:

```powershell
npx tsc --noEmit
npm run build
```

## 6. First-use order

1. Open **Settings** and set your display name, Sri Lanka timezone (`Asia/Colombo`), and currency (normally `LKR`).
2. Open **Attendance** and try Check in, then Check out. The dashboard overview should show the checkout time and mark the date complete. If you checked out early by mistake, use the secondary resume option; it starts a separately timed session so time away is not counted.
3. Open **Salary & payments** and create a salary profile with the correct method, amount, currency, and effective date.
4. Add allowances or deductions. They appear under **Configured allowances & deductions**. Use the trash button on an item to remove an accidental duplicate; a confirmation appears first, and saved salary calculations remain unchanged. The amount is included in a salary calculation only when the item's effective dates overlap the pay period. If you add or remove an item after calculating an unfinalized period, calculate that period again. A finalized period keeps its historical snapshot.
5. Enter the pay-period start and end dates and calculate. Verify the figures yourself; no employer policy, tax, unpaid leave, or overtime assumptions are applied automatically.
6. Add projects, tasks, schedules, leave, and personal finance entries as needed.

### Recording personal leave

1. On **Leave**, use **Add default types** if your list is empty. If Supabase reports a `leave_types.is_paid` not-null error, run migration `202612100005_leave_type_paid_status_nullable.sql` first, then retry.
2. Use **Edit** on any leave card to customize its name, paid status, entitlement, accrual, weekend/public-holiday counting, and half-day setting. Defaults count weekdays and exclude weekends.
3. Click **Apply for leave**, choose the leave type and first/last day away, then **Save leave**. In this personal tracker it records the time away as approved; no company approval process is involved. Change the status in the record list if you need to cancel or mark it pending.

### Free backup and restore

1. Open **Reports & exports** and choose **Download backup** to save a complete JSON archive of your FTracking records. Keep the file somewhere private; it contains salary, attendance, leave, and financial details.
2. To restore, choose the backup JSON file and click **Restore backup**. The app merges records into the currently signed-in account: matching record IDs are updated, and records not present in the backup are left as they are. Restore the same backup again if an interrupted restore needs to be retried.
3. Enable **Automatic daily backup** to download at most one backup per Sri Lanka calendar day when you open FTracking in that browser. Turn it off from the same switch. The setting is local to that browser and account.

Automatic backup is free and uses your browser's downloads; no paid storage or cloud service is used. It cannot run while the browser is closed, and browser download settings may ask you to allow repeated downloads. Keep a copy outside the computer if you need protection from device loss. Restore does not include login credentials or Google Calendar OAuth tokens; reconnect Google Calendar after restoring. The app's schema and database setup are not included in the JSON archive, so install the schema first when restoring into a new Supabase project.

### Configure notifications

1. Open **Settings → In-app notification settings**, choose the reminder types you want, then click **Save notification settings**.
2. Open **Notifications → Open inbox** to see the reminders. These are in-app cards only; this app does not send email, SMS, or browser push notifications. Task due dates, upcoming schedules, outstanding salary, and open attendance are calculated when you load the inbox. Leave updates, payment status changes, and Calendar sync errors are saved as inbox entries when their setting is enabled.

### Google Calendar setup

1. In Google Cloud Console, create/select a personal project and enable **Google Calendar API**.
2. Configure the OAuth consent screen with an app name and support email. If the app is in **Testing**, add the same Google account you will connect as a test user.
3. Create an OAuth client with application type **Web application**. In **Authorized redirect URIs**, paste the exact callback shown in **FTracking → Settings → Google Calendar**. Local development normally uses `http://localhost:4321/api/google/callback`; use the displayed HTTPS callback for your deployed app. Google requires an exact match.
4. Set `GOOGLE_CLIENT_ID`, `GOOGLE_CLIENT_SECRET`, and `GOOGLE_TOKEN_ENCRYPTION_KEY` in the server environment. Generate the encryption key with the Node command below. Set `GOOGLE_REDIRECT_URI` only when the actual public callback differs from the app origin's default callback. Restart the server after changing environment variables.
5. Sign in to FTracking, choose **Connect Google Calendar**, sign into the same Google account, and approve access. Return to Settings and choose **Sync now**.

Sync is manual: it does not run in the background. It sends FTracking schedules in a rolling window (30 days back through 90 days ahead) to the primary Google Calendar. Google events in that same window are saved as linked Calendar records and shown read-only under **Work schedule**; they do not become editable FTracking work schedules. The integration uses Google's OAuth web-server flow with offline access so it can refresh credentials, and requires the exact registered redirect URI. See Google's [OAuth web-server guide](https://developers.google.com/identity/protocols/oauth2/web-server) and [Calendar API authorization scopes](https://developers.google.com/workspace/calendar/api/auth).

For a hosted multi-user app, the app owner configures one shared OAuth web client and server secrets for the deployment. Each signed-in FTracking account then connects its own Google account; its encrypted credentials are stored against that FTracking user's record. A user does not need access to Google Cloud or the server environment. On a phone using the mobile website, they sign into the same FTracking account and its connection is available there. A native Android/iOS app would need platform-specific OAuth clients and a native OAuth flow.

The current implementation is a starting point rather than a public-production calendar integration: sync is manual. Before opening this to general users, the owner needs a verified production setup, an owned HTTPS domain, public privacy/terms information as required, review of Google's scope verification for the requested Calendar access, and a tested recovery flow for revoked tokens. The current app requests `calendar.events`, which can view and edit events on all calendars the user can access; reduce it to the narrowest scope that still supports the intended feature before requesting public verification. Google's policy requires production projects to follow its verification rules for sensitive/restricted scopes and requires secure owned domains for public OAuth apps.

## 7. Optional Google Calendar setup

Follow the step-by-step **Google Calendar setup** above. The `GOOGLE_TOKEN_ENCRYPTION_KEY` command is in section 5. Google credentials and tokens are server-side only; do not commit them or paste them into chat.

## 8. Deploying to Vercel

This project uses Astro's official Vercel adapter. Vercel runs the server-rendered pages and API routes as functions; keep the Vercel project root set to the repository root and do not set a custom output directory. See the [Astro Vercel adapter guide](https://docs.astro.build/en/guides/integrations-guide/vercel/).

In Vercel, open **Project → Settings → Environment Variables** and add `PUBLIC_SUPABASE_URL` and `PUBLIC_SUPABASE_ANON_KEY` for Production (and Preview if you use preview deployments). Use the Supabase project URL and publishable/legacy anon key. Add the `GOOGLE_*` server variables only when setting up Calendar sync. Never add a Supabase secret/service-role key. Redeploy after changing environment variables.

The Vercel production project URL is used as the app's canonical site URL. In Supabase **Authentication → URL Configuration**, set the Site URL to `https://f-tracking.vercel.app` and allow `https://f-tracking.vercel.app/api/auth/callback` as a redirect URL. Update these URLs if you later use a custom domain. For Google sign-in, register the Supabase provider callback as the Google OAuth client's redirect URI; for Calendar, register the app's `/api/google/callback` shown in Settings. See the [Vercel Astro deployment guide](https://vercel.com/docs/frameworks/frontend/astro).

## 9. Troubleshooting

| Message | What to do |
| --- | --- |
| `42501 permission denied` on an FTracking table | Run migration `202612100004_authenticated_table_grants.sql`. Keep RLS enabled. |
| `23502` null value in `leave_types.is_paid` | Run migration `202612100005_leave_type_paid_status_nullable.sql`, then click **Add default types** again. |
| `42830 no unique constraint matching referenced keys` | The base schema likely did not complete in order, or an older partial table exists. Do not drop data or rerun all base chunks on that database; use the complete error to prepare a targeted repair or set up a second clean Supabase project. |
| `42601 syntax error near "nul"` or an incomplete SQL line | The SQL paste was truncated. Run one manual chunk per query and wait for each to finish. |
| Login says invalid credentials | Create/confirm the user under Supabase **Authentication → Users**; this app has no sign-up form. |
| Allowance not included in a salary result | Check the item's effective date against the calculated period, then recalculate an unfinalized period. |
| Supabase not configured | Check the URL and publishable/anon key in `.env`, then restart `npm run dev`. |

Do not share your Supabase database password, API secret key, Google client secret, or encryption key when asking for help. The app uses a publishable/anon key with the signed-in user's session; RLS is what scopes the user's records.

## Implemented modules and limits

The current application includes dashboard, attendance and manual attendance entry, schedules, tasks and timers, projects, leave, salary profiles/allowances/deductions/payments, finances and allocations, analytics, reports with CSV/JSON export, settings, notifications, and optional Google Calendar sync. Attendance duration and task-tracked time are separate.

Follow-up items include editing/correcting existing attendance records with a full audit workflow, leave document uploads, PDF/XLSX exports, and broader configurable payroll rules. Salary calculations are personal estimates based only on the values you enter; verify them before relying on them.
