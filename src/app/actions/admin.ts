"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import { createAdminClient } from "@/lib/supabase/admin";

// ─── Role → permissions map (single source of truth) ─────────────────────────
const ROLE_PERMISSIONS: Record<string, string[]> = {
  verification_reviewer: ["verifications"],
  playdate_moderator: ["playdates"],
  user_manager: ["users"],
  support_agent: [],
  general_admin: ["verifications", "playdates", "users"],
};

function permissionsForRoles(roles: string[]): string[] {
  const set = new Set<string>();
  for (const role of roles) {
    for (const perm of ROLE_PERMISSIONS[role] ?? []) set.add(perm);
  }
  return Array.from(set);
}
// ─────────────────────────────────────────────────────────────────────────────

async function requireAdmin() {
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) redirect("/login");

  const { data: profile } = await supabase
    .from("profiles")
    .select("is_admin, is_super_admin, admin_permissions")
    .eq("id", user.id)
    .single();

  if (!profile?.is_admin) redirect("/dashboard");
  return { supabase, user, profile };
}

async function requireSuperAdmin() {
  const { supabase, user, profile } = await requireAdmin();
  if (!profile.is_super_admin) redirect("/admin");
  return { supabase, user };
}

export async function approveVerification(userId: string) {
  const { supabase } = await requireAdmin();

  await supabase
    .from("verification_requests")
    .update({ status: "approved", reviewed_at: new Date().toISOString() })
    .eq("user_id", userId);

  await supabase
    .from("profiles")
    .update({ is_verified: true, verification_status: "verified" })
    .eq("id", userId);

  const { data: profile } = await supabase
    .from("profiles")
    .select("credits")
    .eq("id", userId)
    .single();

  await supabase
    .from("profiles")
    .update({ credits: (profile?.credits ?? 0) + 5 })
    .eq("id", userId);

  await supabase.from("credit_transactions").insert({
    user_id: userId,
    amount: 5,
    type: "bonus",
    description: "Earned 5 credits for completing identity verification",
  });

  revalidatePath("/admin/verifications");
}

export async function rejectVerification(userId: string, reason: string) {
  const { supabase } = await requireAdmin();

  await supabase
    .from("verification_requests")
    .update({
      status: "rejected",
      reviewed_at: new Date().toISOString(),
      rejection_reason: reason.trim() || null,
    })
    .eq("user_id", userId);

  await supabase
    .from("profiles")
    .update({ verification_status: "rejected" })
    .eq("id", userId);

  revalidatePath("/admin/verifications");
}

export async function adminCancelPlaydate(playdateId: string) {
  const { supabase } = await requireAdmin();

  await supabase
    .from("playdates")
    .update({ status: "cancelled" })
    .eq("id", playdateId);

  revalidatePath("/admin/playdates");
}

export async function adminReopenPlaydate(playdateId: string) {
  const { supabase } = await requireAdmin();

  await supabase
    .from("playdates")
    .update({ status: "open" })
    .eq("id", playdateId);

  revalidatePath("/admin/playdates");
}

export async function setAdminRoles(userId: string, roles: string[]) {
  await requireSuperAdmin();
  const adminClient = createAdminClient();

  const permissions = permissionsForRoles(roles);

  await adminClient
    .from("profiles")
    .update({ is_admin: true, admin_roles: roles, admin_permissions: permissions })
    .eq("id", userId);

  revalidatePath("/admin/admins");
}

export async function removeAdminAccess(userId: string) {
  await requireSuperAdmin();
  const adminClient = createAdminClient();

  await adminClient
    .from("profiles")
    .update({ is_admin: false, admin_roles: [], admin_permissions: [] })
    .eq("id", userId);

  revalidatePath("/admin/admins");
}

export async function createAdminUser(formData: FormData) {
  await requireSuperAdmin();
  const adminClient = createAdminClient();

  const email = formData.get("email") as string;
  const fullName = formData.get("fullName") as string;
  const password = formData.get("password") as string;
  const roles = formData.getAll("roles") as string[];

  // Create the auth user (email_confirm skips verification email)
  const { data: authData, error: authError } = await adminClient.auth.admin.createUser({
    email,
    password,
    user_metadata: { full_name: fullName },
    email_confirm: true,
  });

  if (authError) throw new Error(authError.message);

  const userId = authData.user.id;

  // If roles are assigned, elevate to admin
  if (roles.length > 0) {
    const permissions = permissionsForRoles(roles);
    await adminClient
      .from("profiles")
      .update({ is_admin: true, admin_roles: roles, admin_permissions: permissions })
      .eq("id", userId);
  }

  revalidatePath("/admin/admins");
}

export async function adminToggleVerified(userId: string, currentState: boolean) {
  const { supabase } = await requireAdmin();

  await supabase
    .from("profiles")
    .update({
      is_verified: !currentState,
      verification_status: !currentState ? "verified" : "none",
    })
    .eq("id", userId);

  revalidatePath("/admin/users");
}
