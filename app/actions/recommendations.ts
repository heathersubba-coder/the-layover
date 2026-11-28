"use server";

import { revalidatePath } from "next/cache";
import { createClient } from "@/lib/supabase/server";
import type { Category, Verdict } from "@/lib/types";
import { checkPhotoPath, normalizeUrl } from "@/lib/entry-fields";

export async function addRecommendation(input: {
  city: string;
  lat: number | null;
  lng: number | null;
  category: Category;
  name: string;
  note: string;
  verdict: Verdict;
  url?: string | null;
  photoPath?: string | null;
}) {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    throw new Error("Not signed in");
  }

  const { error } = await supabase.from("recommendations").insert({
    author_id: user.id,
    city: input.city,
    lat: input.lat,
    lng: input.lng,
    category: input.category,
    name: input.name,
    note: input.note || "…",
    verdict: input.verdict,
    url: normalizeUrl(input.url),
    photo_path: checkPhotoPath(input.photoPath, user.id),
  });

  if (error) {
    throw new Error(error.message);
  }

  revalidatePath("/book");
}

export async function updateRecommendation(
  id: string,
  input: {
    category: Category;
    name: string;
    note: string;
    verdict: Verdict;
    url?: string | null;
    photoPath?: string | null;
  }
) {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    throw new Error("Not signed in");
  }

  const { data, error } = await supabase
    .from("recommendations")
    .update({
      category: input.category,
      name: input.name,
      note: input.note || "…",
      verdict: input.verdict,
      url: normalizeUrl(input.url),
      photo_path: checkPhotoPath(input.photoPath, user.id),
    })
    .eq("id", id)
    .eq("author_id", user.id)
    .select("id");

  if (error) {
    throw new Error(error.message);
  }
  if (!data || data.length === 0) {
    throw new Error("Could not update that entry");
  }

  revalidatePath("/book");
}
