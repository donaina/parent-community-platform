import { createClient } from "@/lib/supabase/server";
import { format } from "date-fns";
import { Shield, CheckCircle, Clock, XCircle, Coins } from "lucide-react";
import { adminToggleVerified } from "@/app/actions/admin";

const verStatusIcon = (status: string, isVerified: boolean) => {
  if (isVerified) return { icon: CheckCircle, color: "text-emerald-400", label: "Verified" };
  if (status === "pending") return { icon: Clock, color: "text-amber-400", label: "Under review" };
  if (status === "rejected") return { icon: XCircle, color: "text-red-400", label: "Rejected" };
  return { icon: Shield, color: "text-gray-500", label: "Not verified" };
};

export default async function AdminUsersPage() {
  const supabase = await createClient();

  const { data: users } = await supabase
    .from("profiles")
    .select("*")
    .order("created_at", { ascending: false });

  const total = users?.length ?? 0;
  const verified = users?.filter((u) => u.is_verified).length ?? 0;
  const admins = users?.filter((u) => u.is_admin).length ?? 0;

  return (
    <div className="space-y-6 max-w-5xl mx-auto">
      <div>
        <h1 className="text-2xl font-bold text-white">Users</h1>
        <p className="text-gray-400 text-sm mt-1">
          {total} total · {verified} verified · {admins} admin{admins !== 1 ? "s" : ""}
        </p>
      </div>

      {/* Summary cards */}
      <div className="grid grid-cols-3 gap-4">
        {[
          { label: "Total", value: total, color: "text-violet-400" },
          { label: "Verified", value: verified, color: "text-emerald-400" },
          { label: "Pending", value: users?.filter((u) => u.verification_status === "pending").length ?? 0, color: "text-amber-400" },
        ].map((s) => (
          <div key={s.label} className="bg-gray-900 border border-gray-800 rounded-xl p-4 text-center">
            <div className={`text-2xl font-black ${s.color}`}>{s.value}</div>
            <div className="text-xs text-gray-500 mt-0.5">{s.label}</div>
          </div>
        ))}
      </div>

      {/* Users table */}
      <div className="bg-gray-900 border border-gray-800 rounded-xl overflow-hidden">
        <div className="px-5 py-4 border-b border-gray-800">
          <h2 className="text-sm font-semibold text-white">All Users</h2>
        </div>
        <div className="divide-y divide-gray-800">
          {(users ?? []).map((user) => {
            const vs = verStatusIcon(user.verification_status ?? "none", user.is_verified);
            return (
              <div key={user.id} className="flex items-center gap-4 px-5 py-4">
                {/* Avatar */}
                <div className="w-9 h-9 rounded-full bg-gradient-to-br from-violet-500 to-indigo-600 flex items-center justify-center text-sm font-bold text-white shrink-0">
                  {user.full_name?.charAt(0)?.toUpperCase() ?? "?"}
                </div>

                {/* Info */}
                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-2 flex-wrap">
                    <p className="text-sm font-medium text-white truncate">{user.full_name}</p>
                    {user.is_super_admin && (
                      <span className="text-xs bg-amber-500/20 text-amber-400 px-1.5 py-0.5 rounded font-medium">
                        Super Admin
                      </span>
                    )}
                    {user.is_admin && !user.is_super_admin && (
                      <span className="text-xs bg-violet-500/20 text-violet-400 px-1.5 py-0.5 rounded font-medium">
                        Admin
                      </span>
                    )}
                  </div>
                  <p className="text-xs text-gray-500 truncate">{user.email}</p>
                  {user.location && (
                    <p className="text-xs text-gray-600">{user.location}</p>
                  )}
                </div>

                {/* Credits */}
                <div className="hidden sm:flex items-center gap-1 text-xs text-amber-400">
                  <Coins className="h-3.5 w-3.5" />
                  {user.credits}
                </div>

                {/* Verification status */}
                <div className="hidden sm:flex items-center gap-1.5 text-xs">
                  <vs.icon className={`h-3.5 w-3.5 ${vs.color}`} />
                  <span className={vs.color}>{vs.label}</span>
                </div>

                {/* Joined */}
                <div className="hidden lg:block text-xs text-gray-600 shrink-0">
                  {format(new Date(user.created_at), "MMM d, yyyy")}
                </div>

                {/* Toggle verify action */}
                <form action={adminToggleVerified.bind(null, user.id, user.is_verified)}>
                  <button
                    type="submit"
                    className={`px-3 py-1.5 rounded-lg text-xs font-medium transition-colors shrink-0 ${
                      user.is_verified
                        ? "border border-red-500/30 text-red-400 hover:bg-red-500/10"
                        : "border border-emerald-500/30 text-emerald-400 hover:bg-emerald-500/10"
                    }`}
                  >
                    {user.is_verified ? "Unverify" : "Verify"}
                  </button>
                </form>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}
