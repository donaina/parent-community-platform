"use server";

import { revalidatePath } from "next/cache";
import { createClient } from "@/lib/supabase/server";

export async function updateProfile(formData: FormData) {
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) return;

  const full_name = formData.get("fullName") as string;
  const bio = formData.get("bio") as string;
  const location = formData.get("location") as string;
  const childrenAgesRaw = formData.get("childrenAges") as string;
  const children_ages = childrenAgesRaw
    ? childrenAgesRaw.split(",").map((a) => a.trim()).filter(Boolean)
    : [];

  await supabase
    .from("profiles")
    .update({ full_name, bio, location, children_ages, updated_at: new Date().toISOString() })
    .eq("id", user.id);

  revalidatePath("/profile");
}
