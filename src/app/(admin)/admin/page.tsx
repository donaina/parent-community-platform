import { createClient } from "@/lib/supabase/server";
import { Users, Calendar, ClipboardCheck, Shield, TrendingUp } from "lucide-react";
import Link from "next/link";
import { format } from "date-fns";

export default async function AdminDashboard() {
  const supabase = await createClient();

  const [usersRes, playdatesRes, pendingVerRes, verifiedRes, txRes] = await Promise.all([
    supabase.from("profiles").select("id", { count: "exact", head: true }),
    supabase.from("playdates").select("id", { count: "exact", head: true }),
    supabase.from("verification_requests").select("id", { count: "exact", head: true }).eq("status", "pending"),
    supabase.from("profiles").select("id", { count: "exact", head: true }).eq("is_verified", true),
    supabase
      .from("credit_transactions")
      .select("amount")
      .order("created_at", { ascending: false })
      .limit(100),
  ]);

  const totalCreditsIssued = (txRes.data ?? [])
    .filter((t) => t.amount > 0)
    .reduce((s, t) => s + t.amount, 0);

  const stats = [
    { label: "Total Users", value: usersRes.count ?? 0, icon: Users, color: "text-violet-400", href: "/admin/users" },
    { label: "Total Playdates", value: playdatesRes.count ?? 0, icon: Calendar, color: "text-sky-400", href: "/admin/playdates" },
    { label: "Pending Verifications", value: pendingVerRes.count ?? 0, icon: ClipboardCheck, color: "text-amber-400", href: "/admin/verifications", alert: (pendingVerRes.count ?? 0) > 0 },
    { label: "Verified Parents", value: verifiedRes.count ?? 0, icon: Shield, color: "text-emerald-400", href: "/admin/users" },
  ];

  // Recent verification requests
  const { data: recentVerifications } = await supabase
    .from("verification_requests")
    .select("*, profile:profiles(full_name, email)")
    .order("submitted_at", { ascending: false })
    .limit(5);

  // Recent playdates
  const { data: recentPlaydates } = await supabase
    .from("playdates")
    .select("*, host:profiles(full_name)")
    .order("created_at", { ascending: false })
    .limit(5);

  return (
    <div className="space-y-8 max-w-5xl mx-auto">
      <div>
        <h1 className="text-2xl font-bold text-white">Admin Overview</h1>
        <p className="text-gray-400 text-sm mt-1">{format(new Date(), "EEEE, MMMM d, yyyy")}</p>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        {stats.map((s) => (
          <Link
            key={s.label}
            href={s.href}
            className={`bg-gray-900 border rounded-xl p-5 hover:bg-gray-800 transition-colors relative ${s.alert ? "border-amber-500/50" : "border-gray-800"}`}
          >
            {s.alert && (
              <span className="absolute top-2 right-2 w-2 h-2 rounded-full bg-amber-400 animate-pulse" />
            )}
            <s.icon className={`h-5 w-5 ${s.color} mb-3`} />
            <div className="text-3xl font-black text-white">{s.value}</div>
            <div className="text-xs text-gray-500 mt-0.5">{s.label}</div>
          </Link>
        ))}
      </div>

      <div className="grid lg:grid-cols-2 gap-6">
        {/* Pending verifications */}
        <div className="bg-gray-900 border border-gray-800 rounded-xl overflow-hidden">
          <div className="flex items-center justify-between px-5 py-4 border-b border-gray-800">
            <h2 className="font-semibold text-white text-sm">Pending Verifications</h2>
            <Link href="/admin/verifications" className="text-xs text-violet-400 hover:underline">
              View all →
            </Link>
          </div>
          {(recentVerifications ?? []).filter((v) => v.status === "pending").length === 0 ? (
            <div className="p-6 text-center text-sm text-gray-500">No pending verifications</div>
          ) : (
            <div className="divide-y divide-gray-800">
              {(recentVerifications ?? [])
                .filter((v) => v.status === "pending")
                .map((v) => (
                  <div key={v.id} className="flex items-center justify-between px-5 py-3">
                    <div>
                      {/* eslint-disable-next-line @typescript-eslint/no-explicit-any */}
                      <p className="text-sm font-medium text-white">{(v.profile as any)?.full_name}</p>
                      {/* eslint-disable-next-line @typescript-eslint/no-explicit-any */}
                      <p className="text-xs text-gray-500">{(v.profile as any)?.email}</p>
                    </div>
                    <div className="text-right">
                      <span className="inline-block bg-amber-500/10 text-amber-400 text-xs px-2 py-0.5 rounded-full">
                        Pending
                      </span>
                      <p className="text-xs text-gray-600 mt-0.5">
                        {format(new Date(v.submitted_at), "MMM d")}
                      </p>
                    </div>
                  </div>
                ))}
            </div>
          )}
        </div>

        {/* Recent playdates */}
        <div className="bg-gray-900 border border-gray-800 rounded-xl overflow-hidden">
          <div className="flex items-center justify-between px-5 py-4 border-b border-gray-800">
            <h2 className="font-semibold text-white text-sm">Recent Playdates</h2>
            <Link href="/admin/playdates" className="text-xs text-violet-400 hover:underline">
              View all →
            </Link>
          </div>
          <div className="divide-y divide-gray-800">
            {(recentPlaydates ?? []).map((pd) => (
              <div key={pd.id} className="flex items-center justify-between px-5 py-3">
                <div className="flex-1 min-w-0">
                  <p className="text-sm font-medium text-white truncate">{pd.title}</p>
                  {/* eslint-disable-next-line @typescript-eslint/no-explicit-any */}
                  <p className="text-xs text-gray-500">by {(pd.host as any)?.full_name}</p>
                </div>
                <span className={`text-xs px-2 py-0.5 rounded-full ml-2 shrink-0 ${
                  pd.status === "open"
                    ? "bg-emerald-500/10 text-emerald-400"
                    : pd.status === "cancelled"
                    ? "bg-red-500/10 text-red-400"
                    : "bg-gray-700 text-gray-400"
                }`}>
                  {pd.status}
                </span>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
