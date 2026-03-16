"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";

export async function submitVerification(formData: FormData) {
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) redirect("/login");

  const full_name = formData.get("fullName") as string;
  const date_of_birth = formData.get("dateOfBirth") as string;
  const address = formData.get("address") as string;
  const id_type = formData.get("idType") as string;
  const id_doc_url = formData.get("idDocUrl") as string | null;
  const selfie_url = formData.get("selfieUrl") as string | null;

  // Upsert the verification request (allow re-submission if rejected)
  const { error } = await supabase.from("verification_requests").upsert(
    {
      user_id: user.id,
      full_name,
      date_of_birth,
      address,
      id_type,
      id_doc_url,
      selfie_url,
      status: "pending",
      submitted_at: new Date().toISOString(),
    },
    { onConflict: "user_id" }
  );

  if (error) throw new Error(error.message);

  // Mark the profile as pending verification
  await supabase
    .from("profiles")
    .update({ verification_status: "pending" })
    .eq("id", user.id);

  revalidatePath("/profile");
  redirect("/profile/verify/submitted");
}
