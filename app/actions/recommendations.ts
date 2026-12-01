"use server";

import { revalidatePath } from "next/cache";
import { headers } from "next/headers";
import { after } from "next/server";
import { createClient } from "@/lib/supabase/server";
import { notifyNewPost } from "@/lib/notify";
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

  const { data: created, error } = await supabase
    .from("recommendations")
    .insert({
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
    })
    .select("id")
    .single();

  if (error || !created) {
    throw new Error(error?.message ?? "Could not add that entry");
  }

  const origin =
    (await headers()).get("origin") ?? "https://www.layoverbook.com";
  after(() => notifyNewPost({ recommendationId: created.id, origin }));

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
  },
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
