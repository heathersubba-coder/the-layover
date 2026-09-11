import { createClient } from "@supabase/supabase-js";

// Service-role client — bypasses RLS entirely. Server-only: never import
// this from a Client Component or expose SUPABASE_SERVICE_ROLE_KEY to the
// browser. Used for the invite flow, where the person acting (an
// unauthenticated invitee, or an inviter spending their own invite count)
// doesn't yet have a session we can trust for RLS.
export function createAdminClient() {
  return createClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.SUPABASE_SERVICE_ROLE_KEY!,
    { auth: { autoRefreshToken: false, persistSession: false } }
  );
}
