import { createClient } from "@/lib/supabase/client";

const BUCKET = "entry-photos";
const MAX_EDGE = 1600;

export function photoUrl(path: string) {
  return `${process.env.NEXT_PUBLIC_SUPABASE_URL}/storage/v1/object/public/${BUCKET}/${path}`;
}

/**
 * Shrinks a picked image to a web-friendly JPEG. Decoding through an <img> element
 * (not createImageBitmap) means the photo's rotation flag is honored, so portrait
 * iPhone photos don't come out sideways.
 */
export async function prepareImage(file: File): Promise<Blob> {
  const objectUrl = URL.createObjectURL(file);
  try {
    const img = new Image();
    img.src = objectUrl;
    try {
      await img.decode();
    } catch {
      throw new Error("We couldn't read that image — try a JPG or PNG.");
    }

    const width = img.naturalWidth;
    const height = img.naturalHeight;
    const scale = Math.min(1, MAX_EDGE / Math.max(width, height));
    const canvas = document.createElement("canvas");
    canvas.width = Math.max(1, Math.round(width * scale));
    canvas.height = Math.max(1, Math.round(height * scale));
    canvas.getContext("2d")!.drawImage(img, 0, 0, canvas.width, canvas.height);

    const blob: Blob | null = await new Promise((resolve) =>
      canvas.toBlob(resolve, "image/jpeg", 0.85),
    );
    if (!blob) throw new Error("We couldn't process that image — try another.");
    return blob;
  } finally {
    URL.revokeObjectURL(objectUrl);
  }
}

/** Uploads the picked photo into the signed-in member's folder and returns its storage path. */
export async function uploadPhoto(file: File): Promise<string> {
  const supabase = createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) throw new Error("Not signed in");

  const blob = await prepareImage(file);
  const path = `${user.id}/${crypto.randomUUID()}.jpg`;
  const { error } = await supabase.storage
    .from(BUCKET)
    .upload(path, blob, { contentType: "image/jpeg" });
  if (error) throw new Error("The photo didn't upload — try again.");
  return path;
}

/** Best-effort cleanup of a photo that's no longer used. */
export async function deletePhoto(path: string) {
  try {
    await createClient().storage.from(BUCKET).remove([path]);
  } catch {
    // an orphaned file is harmless
  }
}
