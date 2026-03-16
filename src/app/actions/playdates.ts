"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";

export async function createPlaydate(formData: FormData) {
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) redirect("/login");

  const title = formData.get("title") as string;
  const description = formData.get("description") as string;
  const location = formData.get("location") as string;
  const date = formData.get("date") as string;
  const maxChildren = parseInt(formData.get("maxChildren") as string, 10);
  const ageRangeMin = parseInt(formData.get("ageRangeMin") as string, 10);
  const ageRangeMax = parseInt(formData.get("ageRangeMax") as string, 10);
  const creditsRequired = parseInt(formData.get("creditsRequired") as string, 10);

  const { data: playdate, error } = await supabase
    .from("playdates")
    .insert({
      host_id: user.id,
      title,
      description,
      location,
      date,
      max_children: maxChildren,
      age_range_min: ageRangeMin,
      age_range_max: ageRangeMax,
      credits_required: creditsRequired,
      status: "open",
    })
    .select()
    .single();

  if (error) throw new Error(error.message);

  // Reward host with credits
  const { data: currentProfile } = await supabase
    .from("profiles")
    .select("credits")
    .eq("id", user.id)
    .single();

  await supabase
    .from("profiles")
    .update({ credits: (currentProfile?.credits ?? 0) + 5 })
    .eq("id", user.id);

  await supabase.from("credit_transactions").insert({
    user_id: user.id,
    amount: 5,
    type: "earned",
    description: `Earned 5 credits for hosting "${title}"`,
  });

  revalidatePath("/playdates");
  redirect(`/playdates/${playdate.id}`);
}

export async function joinPlaydate(playdateId: string, creditsRequired: number) {
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) redirect("/login");

  // Check user credits
  const { data: profile } = await supabase
    .from("profiles")
    .select("credits")
    .eq("id", user.id)
    .single();

  if (!profile || profile.credits < creditsRequired) {
    throw new Error("Insufficient credits to join this playdate.");
  }

  const { error: joinError } = await supabase.from("playdate_attendees").insert({
    playdate_id: playdateId,
    parent_id: user.id,
    status: "confirmed",
  });

  if (joinError) throw new Error(joinError.message);

  // Deduct credits
  await supabase
    .from("profiles")
    .update({ credits: profile.credits - creditsRequired })
    .eq("id", user.id);

  await supabase.from("credit_transactions").insert({
    user_id: user.id,
    amount: -creditsRequired,
    type: "spent",
    description: `Spent ${creditsRequired} credits to join a playdate`,
  });

  revalidatePath(`/playdates/${playdateId}`);
}

export async function cancelPlaydate(playdateId: string) {
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) redirect("/login");

  await supabase
    .from("playdates")
    .update({ status: "cancelled" })
    .eq("id", playdateId)
    .eq("host_id", user.id);

  revalidatePath(`/playdates/${playdateId}`);
  revalidatePath("/playdates");
}
