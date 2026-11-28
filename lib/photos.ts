import { createClient } from "@/lib/supabase/client";

const BUCKET = "entry-photos";
const MAX_EDGE = 1600;

export function photoUrl(path: string) {
  return `${process.env.NEXT_PUBLIC_SUPABASE_URL}/storage/v1/object/public/${BUCKET}/${path}`;
}

/** Shrinks the picked image to a web-friendly JPEG and uploads it to the signed-in member's folder. */
export async function uploadPhoto(file: File): Promise<string> {
  const supabase = createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) throw new Error("Not signed in");

  let bitmap: ImageBitmap;
  try {
    bitmap = await createImageBitmap(file);
  } catch {
    throw new Error("We couldn't read that image — try a JPG or PNG.");
  }

  const scale = Math.min(1, MAX_EDGE / Math.max(bitmap.width, bitmap.height));
  const canvas = document.createElement("canvas");
  canvas.width = Math.round(bitmap.width * scale);
  canvas.height = Math.round(bitmap.height * scale);
  canvas.getContext("2d")!.drawImage(bitmap, 0, 0, canvas.width, canvas.height);
  bitmap.close();

  const blob: Blob | null = await new Promise((resolve) =>
    canvas.toBlob(resolve, "image/jpeg", 0.85)
  );
  if (!blob) throw new Error("We couldn't process that image — try another.");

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
