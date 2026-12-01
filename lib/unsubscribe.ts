import { createHmac, timingSafeEqual } from "node:crypto";

/**
 * Signed, per-member tokens for the one-click "stop new-find emails" link.
 * Server-only: derived from the service key, which never leaves the server.
 */
function sign(memberId: string) {
  return createHmac("sha256", process.env.SUPABASE_SERVICE_ROLE_KEY!)
    .update(`unsubscribe:${memberId}`)
    .digest("hex");
}

export function makeUnsubscribeToken(memberId: string) {
  return `${memberId}.${sign(memberId)}`;
}

/** Returns the member id if the token is genuine, otherwise null. */
export function readUnsubscribeToken(
  token: string | undefined | null,
): string | null {
  if (!token) return null;
  const [memberId, signature] = token.split(".");
  if (!memberId || !signature) return null;
  const expected = Buffer.from(sign(memberId));
  const given = Buffer.from(signature);
  if (expected.length !== given.length || !timingSafeEqual(expected, given))
    return null;
  return memberId;
}
