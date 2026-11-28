/** Server-side checks for the optional website link and photo on an entry. */

export function normalizeUrl(raw: string | null | undefined): string | null {
  const trimmed = (raw ?? "").trim();
  if (!trimmed) return null;
  const withScheme = /^[a-z][a-z0-9+.-]*:\/\//i.test(trimmed) ? trimmed : `https://${trimmed}`;
  let parsed: URL;
  try {
    parsed = new URL(withScheme);
  } catch {
    throw new Error("That website link doesn't look right");
  }
  if (parsed.protocol !== "https:" && parsed.protocol !== "http:") {
    throw new Error("That website link doesn't look right");
  }
  if (!parsed.hostname.includes(".") || withScheme.length > 500) {
    throw new Error("That website link doesn't look right");
  }
  return parsed.toString();
}

/** A photo path must live in the member's own folder and look like one we generated. */
export function checkPhotoPath(path: string | null | undefined, userId: string): string | null {
  if (!path) return null;
  const pattern = /^[0-9a-f-]{36}\/[0-9a-f-]{36}\.jpg$/;
  if (!pattern.test(path) || !path.startsWith(`${userId}/`)) {
    throw new Error("That photo isn't valid");
  }
  return path;
}
