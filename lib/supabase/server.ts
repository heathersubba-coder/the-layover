import { createServerClient } from "@supabase/ssr";
import { cookies } from "next/headers";

// Bound to the current request's cookies — respects RLS as the signed-in
// member. Safe to use in Server Components (read-only) and Server
// Functions/Route Handlers (can also write auth cookies).
export async function createClient() {
  const cookieStore = await cookies();

  return createServerClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!,
    {
      cookies: {
        getAll() {
          return cookieStore.getAll();
        },
        setAll(cookiesToSet) {
          try {
            cookiesToSet.forEach(({ name, value, options }) =>
              cookieStore.set(name, value, options)
            );
          } catch {
            // Called from a Server Component that can't write cookies —
            // fine as long as proxy.ts is refreshing the session.
          }
        },
      },
    }
  );
}
