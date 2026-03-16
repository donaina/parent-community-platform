import { createClient } from "@/lib/supabase/server";
import { redirect } from "next/navigation";
import { Crown, Trash2 } from "lucide-react";
import { setAdminRoles, removeAdminAccess } from "@/app/actions/admin";
import { CreateUserForm } from "./create-user-form";

// ─── Role definitions ─────────────────────────────────────────────────────────
const ROLES = [
  {
    value: "verification_reviewer",
    label: "Verification Reviewer",
    description: "View ID docs & selfies, approve or reject verifications.",
    color: "text-blue-400",
    activeBg: "bg-blue-500/20 border-blue-500/40",
    inactiveBg: "border-gray-700 text-gray-500",
  },
  {
    value: "playdate_moderator",
    label: "Playdate Moderator",
    description: "Cancel, reopen, and monitor playdates.",
    color: "text-emerald-400",
    activeBg: "bg-emerald-500/20 border-emerald-500/40",
    inactiveBg: "border-gray-700 text-gray-500",
  },
  {
    value: "user_manager",
    label: "User Manager",
    description: "View users, manually toggle verified status.",
    color: "text-amber-400",
    activeBg: "bg-amber-500/20 border-amber-500/40",
    inactiveBg: "border-gray-700 text-gray-500",
  },
  {
    value: "support_agent",
    label: "Support Agent",
    description: "Read-only access — no actions allowed.",
    color: "text-gray-400",
    activeBg: "bg-gray-600/30 border-gray-500/40",
    inactiveBg: "border-gray-700 text-gray-500",
  },
  {
    value: "general_admin",
    label: "General Admin",
    description: "Full access to verifications, playdates, and users.",
    color: "text-violet-400",
    activeBg: "bg-violet-500/20 border-violet-500/40",
    inactiveBg: "border-gray-700 text-gray-500",
  },
];
// ─────────────────────────────────────────────────────────────────────────────

export default async function ManageAdminsPage() {
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) redirect("/login");

  const { data: currentProfile } = await supabase
    .from("profiles")
    .select("is_super_admin")
    .eq("id", user.id)
    .single();

  if (!currentProfile?.is_super_admin) redirect("/admin");

  const { data: users } = await supabase
    .from("profiles")
    .select("id, full_name, email, is_admin, is_super_admin, admin_roles, admin_permissions, created_at")
    .order("created_at", { ascending: true });

  const admins = (users ?? []).filter((u) => u.is_admin);
  const nonAdmins = (users ?? []).filter((u) => !u.is_admin);

  return (
    <div className="space-y-8 max-w-4xl mx-auto">
      <div className="flex items-start justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-white flex items-center gap-2">
            <Crown className="h-6 w-6 text-amber-400" />
            Manage Admins
          </h1>
          <p className="text-gray-400 text-sm mt-1">
            Create users, assign multiple roles. Permissions are automatically computed from roles.
          </p>
        </div>
        <CreateUserForm />
      </div>

      {/* Current admins */}
      <div>
        <h2 className="text-sm font-semibold text-gray-400 uppercase tracking-wider mb-3">
          Current Admins ({admins.length})
        </h2>
        <div className="space-y-4">
          {admins.map((u) => {
            const isSelf = u.id === user.id;
            const assignedRoles: string[] = u.admin_roles ?? [];
            return (
              <div key={u.id} className="bg-gray-900 border border-gray-800 rounded-xl p-5">
                {/* Header row */}
                <div className="flex items-center justify-between gap-4 mb-4">
                  <div className="flex items-center gap-3">
                    <div className="w-9 h-9 rounded-full bg-gradient-to-br from-violet-500 to-indigo-600 flex items-center justify-center text-sm font-bold text-white shrink-0">
                      {u.full_name?.charAt(0)?.toUpperCase() ?? "?"}
                    </div>
                    <div>
                      <div className="flex items-center gap-2 flex-wrap">
                        <p className="text-sm font-semibold text-white">{u.full_name}</p>
                        {u.is_super_admin && (
                          <span className="text-xs bg-amber-500/20 text-amber-400 border border-amber-500/30 px-1.5 py-0.5 rounded font-medium">
                            Super Admin
                          </span>
                        )}
                        {isSelf && (
                          <span className="text-xs bg-gray-700 text-gray-400 px-1.5 py-0.5 rounded">You</span>
                        )}
                      </div>
                      <p className="text-xs text-gray-500">{u.email}</p>
                    </div>
                  </div>

                  {!isSelf && !u.is_super_admin && (
                    <form action={removeAdminAccess.bind(null, u.id)}>
                      <button
                        type="submit"
                        className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-red-500/30 text-red-400 hover:bg-red-500/10 text-xs font-medium transition-colors shrink-0"
                      >
                        <Trash2 className="h-3.5 w-3.5" />
                        Remove Admin
                      </button>
                    </form>
                  )}
                </div>

                {/* Role picker — multi-select, not shown for super admins */}
                {!u.is_super_admin && (
                  <form
                    action={async (fd: FormData) => {
                      "use server";
                      const roles = fd.getAll("roles") as string[];
                      await setAdminRoles(u.id, roles);
                    }}
                  >
                    <p className="text-xs text-gray-500 mb-2">Roles <span className="text-gray-600">(select all that apply)</span></p>
                    <div className="grid grid-cols-2 sm:grid-cols-3 gap-2 mb-3">
                      {ROLES.map((role) => {
                        const active = assignedRoles.includes(role.value);
                        return (
                          <label
                            key={role.value}
                            className={`flex items-start gap-2 px-3 py-2.5 rounded-lg border cursor-pointer transition-colors ${
                              active ? `${role.activeBg} ${role.color}` : role.inactiveBg
                            }`}
                          >
                            <input
                              type="checkbox"
                              name="roles"
                              value={role.value}
                              defaultChecked={active}
                              className="mt-0.5 accent-violet-500 shrink-0"
                            />
                            <div>
                              <p className="text-xs font-medium leading-tight">{role.label}</p>
                              <p className={`text-xs mt-0.5 leading-tight ${active ? "opacity-70" : "text-gray-600"}`}>
                                {role.description}
                              </p>
                            </div>
                          </label>
                        );
                      })}
                    </div>
                    <button
                      type="submit"
                      className="px-4 py-1.5 rounded-lg bg-gray-800 hover:bg-gray-700 text-white text-xs font-medium border border-gray-700 transition-colors"
                    >
                      Save Roles
                    </button>
                  </form>
                )}

                {u.is_super_admin && (
                  <p className="text-xs text-amber-500/70">Super admins have full access to all sections and cannot be restricted.</p>
                )}
              </div>
            );
          })}
        </div>
      </div>

      {/* Non-admin users — quick grant */}
      {nonAdmins.length > 0 && (
        <div>
          <h2 className="text-sm font-semibold text-gray-400 uppercase tracking-wider mb-3">
            Regular Users ({nonAdmins.length})
          </h2>
          <div className="bg-gray-900 border border-gray-800 rounded-xl divide-y divide-gray-800">
            {nonAdmins.map((u) => (
              <div key={u.id} className="flex items-center gap-4 px-5 py-3.5">
                <div className="w-8 h-8 rounded-full bg-gray-700 flex items-center justify-center text-sm font-bold text-white shrink-0">
                  {u.full_name?.charAt(0)?.toUpperCase() ?? "?"}
                </div>
                <div className="flex-1 min-w-0">
                  <p className="text-sm font-medium text-white truncate">{u.full_name}</p>
                  <p className="text-xs text-gray-500 truncate">{u.email}</p>
                </div>
                <form
                  action={async (fd: FormData) => {
                    "use server";
                    await setAdminRoles(u.id, ["general_admin"]);
                  }}
                >
                  <button
                    type="submit"
                    className="px-3 py-1.5 rounded-lg border border-violet-500/30 text-violet-400 hover:bg-violet-500/10 text-xs font-medium transition-colors whitespace-nowrap"
                  >
                    + Make Admin
                  </button>
                </form>
              </div>
            ))}
          </div>
          <p className="text-xs text-gray-600 mt-2">
            Quick-granting gives General Admin access. You can adjust roles above after granting.
          </p>
        </div>
      )}
    </div>
  );
}
