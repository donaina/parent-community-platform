import { createClient } from "@/lib/supabase/server";
import { format } from "date-fns";
import { Calendar, MapPin, Users, Coins, Shield } from "lucide-react";
import { adminCancelPlaydate, adminReopenPlaydate } from "@/app/actions/admin";

const STATUS_STYLES: Record<string, string> = {
  open: "bg-emerald-500/10 text-emerald-400 border border-emerald-500/20",
  closed: "bg-gray-700 text-gray-400 border border-gray-600",
  cancelled: "bg-red-500/10 text-red-400 border border-red-500/20",
};

export default async function AdminPlaydatesPage() {
  const supabase = await createClient();

  const { data: playdates } = await supabase
    .from("playdates")
    .select("*, host:profiles(full_name, email, is_verified)")
    .order("created_at", { ascending: false });

  const open = (playdates ?? []).filter((p) => p.status === "open").length;
  const cancelled = (playdates ?? []).filter((p) => p.status === "cancelled").length;

  return (
    <div className="space-y-6 max-w-5xl mx-auto">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-white">Playdates</h1>
          <p className="text-gray-400 text-sm mt-1">
            {open} open · {cancelled} cancelled · {(playdates ?? []).length} total
          </p>
        </div>
      </div>

      {/* Filter chips */}
      <div className="flex gap-2 flex-wrap">
        {["all", "open", "cancelled", "closed"].map((f) => (
          <span
            key={f}
            className="px-3 py-1 rounded-full text-xs font-medium bg-gray-800 text-gray-300 capitalize"
          >
            {f}
          </span>
        ))}
      </div>

      <div className="space-y-3">
        {(playdates ?? []).map((pd) => {
          const host = pd.host as Record<string, unknown> | null;
          return (
            <div
              key={pd.id}
              className="bg-gray-900 border border-gray-800 rounded-xl p-5"
            >
              <div className="flex items-start justify-between gap-4 mb-4">
                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-2 mb-1">
                    <h3 className="font-semibold text-white truncate">{pd.title}</h3>
                    <span className={`text-xs px-2 py-0.5 rounded-full shrink-0 ${STATUS_STYLES[pd.status]}`}>
                      {pd.status}
                    </span>
                  </div>
                  {pd.description && (
                    <p className="text-xs text-gray-500 line-clamp-1">{pd.description}</p>
                  )}
                </div>

                {/* Actions */}
                <div className="flex gap-2 shrink-0">
                  {pd.status === "open" && (
                    <form action={adminCancelPlaydate.bind(null, pd.id)}>
                      <button
                        type="submit"
                        className="px-3 py-1.5 rounded-lg border border-red-500/30 text-red-400 hover:bg-red-500/10 text-xs font-medium transition-colors"
                      >
                        Cancel
                      </button>
                    </form>
                  )}
                  {pd.status === "cancelled" && (
                    <form action={adminReopenPlaydate.bind(null, pd.id)}>
                      <button
                        type="submit"
                        className="px-3 py-1.5 rounded-lg border border-emerald-500/30 text-emerald-400 hover:bg-emerald-500/10 text-xs font-medium transition-colors"
                      >
                        Reopen
                      </button>
                    </form>
                  )}
                </div>
              </div>

              <div className="grid sm:grid-cols-2 gap-x-6 gap-y-2 text-xs text-gray-400">
                <div className="flex items-center gap-1.5">
                  <MapPin className="h-3.5 w-3.5 text-gray-600" />
                  {pd.location}
                </div>
                <div className="flex items-center gap-1.5">
                  <Calendar className="h-3.5 w-3.5 text-gray-600" />
                  {format(new Date(pd.date), "MMM d, yyyy · h:mm a")}
                </div>
                <div className="flex items-center gap-1.5">
                  <Users className="h-3.5 w-3.5 text-gray-600" />
                  Max {pd.max_children} children · Ages {pd.age_range_min}–{pd.age_range_max}
                </div>
                <div className="flex items-center gap-1.5">
                  <Coins className="h-3.5 w-3.5 text-gray-600" />
                  {pd.credits_required} credits to join
                </div>
              </div>

              <div className="mt-3 pt-3 border-t border-gray-800 flex items-center gap-2">
                <div className="w-5 h-5 rounded-full bg-gray-700 flex items-center justify-center text-xs text-white font-bold">
                  {String(host?.full_name ?? "?").charAt(0)}
                </div>
                <span className="text-xs text-gray-500">
                  Hosted by <span className="text-gray-300">{String(host?.full_name ?? "")}</span>
                </span>
                {Boolean(host?.is_verified) && (
                  <span title="Verified host"><Shield className="h-3 w-3 text-indigo-400" /></span>
                )}
                <span className="text-xs text-gray-600 ml-auto">
                  Created {format(new Date(pd.created_at), "MMM d, yyyy")}
                </span>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
