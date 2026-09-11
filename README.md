# The Layover

An invite-only travel recommendations app — real accounts, a real Postgres
database, screens rebuilt to match the reference prototype in
[`reference/`](reference/the-layover-reference-prototype.html).

Stack: **Next.js** (App Router, TypeScript) + **Supabase** (Postgres + Auth) +
**Vercel** for hosting.

## 1. Create a Supabase project

1. Go to [supabase.com](https://supabase.com), sign in, and create a new project
   (free tier is plenty to start).
2. In the project dashboard, go to **Settings → API** and copy:
   - Project URL
   - `anon` `public` key
   - `service_role` `secret` key (keep this one secret — never commit it or
     send it to the browser)
3. Copy `.env.example` to `.env.local` and fill in the three values:

   ```bash
   cp .env.example .env.local
   ```

## 2. Run the schema migration

In the Supabase dashboard, open the **SQL Editor**, paste the contents of
[`supabase/migrations/0001_init.sql`](supabase/migrations/0001_init.sql), and
run it. This creates the `members`, `invites`, and `recommendations` tables,
Row Level Security policies, and the earned-invite trigger (+3 invites every
10 recommendations a member adds).

If you'd rather use the Supabase CLI:

```bash
brew install supabase/tap/supabase   # or see supabase.com/docs/guides/cli
supabase link --project-ref <your-project-ref>
supabase db push
```

## 3. Seed the founding member

The app is invite-only end to end — there's no signup form, only invite
acceptance — so the very first member has to be created by hand:

1. In the Supabase dashboard, go to **Authentication → Users → Add user**,
   create an account for yourself (email + password), and copy the new
   user's UUID.
2. In the **SQL Editor**, run:

   ```sql
   insert into members (id, name, email, invites_remaining)
   values ('<uuid-from-step-1>', 'Your Name', 'you@example.com', 5);
   ```

   (Founding members get a few extra invites — 5 instead of the usual 2 —
   matching the brief.)

## 4. Send real invite emails (optional but recommended)

Without this step, invites still work — the Invite tab just shows you a
copyable link instead of emailing it. To have the app send the email itself:

1. Create a free account at [resend.com](https://resend.com) and grab an API
   key from the dashboard.
2. Add it to `.env.local`:

   ```
   RESEND_API_KEY=re_...
   ```

3. Without a verified sending domain, Resend's shared sandbox address
   (`onboarding@resend.dev`) only delivers to the email you signed up to
   Resend with — fine for testing solo, but to actually invite other people
   you'll need to verify a domain you own in the Resend dashboard and set
   `RESEND_FROM_EMAIL` to an address on it (e.g. `The Layover <invites@yourdomain.com>`).

## 5. Run it locally

```bash
npm install
npm run dev
```

Visit `http://localhost:3000`, sign in as the founding member, send an
invite from the **Invite** tab, then open the generated `/join/[code]` link
in a private/incognito window to try the invite-acceptance flow as a second
member.

## 6. Deploy

Push this repo to GitHub, then import it on [Vercel](https://vercel.com/new)
and add the same environment variables from `.env.local` in the project's
settings. No server to manage — Supabase, Resend, and Vercel all run as
hosted services.

## What's intentionally not built yet

Per the brief, these are open product decisions deferred out of v1:

- Photos on entries
- Search beyond city filter chips
- Member profile pages
- A real domain (thelayover.com or a close alternative)
