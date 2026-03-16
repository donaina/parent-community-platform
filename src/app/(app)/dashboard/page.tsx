import { createClient } from "@/lib/supabase/server";
import { redirect } from "next/navigation";
import Link from "next/link";
import { format } from "date-fns";
import {
  Plus,
  Coins,
  Shield,
  TrendingUp,
  Users,
  Calendar,
  ArrowRight,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { UpcomingPlaydates } from "@/components/upcoming-playdates";
import type { Playdate } from "@/lib/types";

export default async function DashboardPage() {
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) redirect("/login");

  const [profileRes, hostedRes, joinedRes, upcomingRes, txRes] = await Promise.all([
    supabase.from("profiles").select("*").eq("id", user.id).single(),
    supabase
      .from("playdates")
      .select("*, host:profiles(*)")
      .eq("host_id", user.id)
      .order("date", { ascending: true })
      .limit(3),
    supabase
      .from("playdate_attendees")
      .select("playdate:playdates(*, host:profiles(*))")
      .eq("parent_id", user.id)
      .eq("status", "confirmed")
      .limit(3),
    supabase
      .from("playdates")
      .select("*, host:profiles(*)")
      .eq("status", "open")
      .gt("date", new Date().toISOString())
      .order("date", { ascending: true })
      .limit(4),
    supabase
      .from("credit_transactions")
      .select("*")
      .eq("user_id", user.id)
      .order("created_at", { ascending: false })
      .limit(5),
  ]);

  const profile = profileRes.data;
  const hosted = hostedRes.data ?? [];
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const joined = (joinedRes.data ?? []).map((r: any) => r.playdate).filter(Boolean) as Playdate[];
  const upcomingRaw = upcomingRes.data ?? [];
  const transactions = txRes.data ?? [];

  // Fetch confirmed attendee counts for the upcoming playdates
  const upcomingIds = upcomingRaw.map((p) => p.id);
  const { data: attendeeCounts } = upcomingIds.length
    ? await supabase
        .from("playdate_attendees")
        .select("playdate_id")
        .in("playdate_id", upcomingIds)
        .eq("status", "confirmed")
    : { data: [] };

  const countMap: Record<string, number> = {};
  (attendeeCounts ?? []).forEach((a) => {
    countMap[a.playdate_id] = (countMap[a.playdate_id] || 0) + 1;
  });

  const upcoming = upcomingRaw.map((p) => ({
    ...p,
    attendee_count: countMap[p.id] ?? 0,
  })) as unknown as Playdate[];

  // IDs of playdates the current user has already joined
  const joinedPlaydateIds = joined.map((p) => p.id);

  const stats = [
    {
      label: "Your Credits",
      value: profile?.credits ?? 0,
      icon: Coins,
      color: "text-amber-700",
      bg: "bg-gradient-to-br from-amber-400 to-orange-500",
      href: "/credits",
      light: "bg-amber-50",
    },
    {
      label: "Playdates Hosted",
      value: hosted.length,
      icon: Calendar,
      color: "text-violet-700",
      bg: "bg-gradient-to-br from-violet-500 to-indigo-600",
      href: "/playdates",
      light: "bg-violet-50",
    },
    {
      label: "Playdates Joined",
      value: joined.length,
      icon: Users,
      color: "text-emerald-700",
      bg: "bg-gradient-to-br from-emerald-400 to-teal-500",
      href: "/playdates",
      light: "bg-emerald-50",
    },
    {
      label: "Trust Status",
      value: profile?.is_verified ? "Verified" : "Pending",
      icon: Shield,
      color: profile?.is_verified ? "text-green-700" : "text-gray-400",
      bg: profile?.is_verified ? "bg-gradient-to-br from-green-400 to-emerald-500" : "bg-gradient-to-br from-gray-300 to-gray-400",
      href: "/profile",
      light: profile?.is_verified ? "bg-green-50" : "bg-gray-50",
    },
  ];

  return (
    <div className="space-y-8">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">
            Welcome back, {profile?.full_name?.split(" ")[0] ?? "there"} 👋
          </h1>
          <p className="text-gray-500 mt-1">
            {format(new Date(), "EEEE, MMMM d")} · {profile?.location ?? "Set your location"}
          </p>
        </div>
        <Link href="/playdates/create">
          <Button className="flex items-center gap-2 bg-gradient-to-r from-violet-600 to-indigo-600 hover:from-violet-700 hover:to-indigo-700 shadow-sm">
            <Plus className="h-4 w-4" />
            Host a Playdate
          </Button>
        </Link>
      </div>

      {/* Verification banner */}
      {!profile?.is_verified && (
        <div className="bg-amber-50 border border-amber-200 rounded-xl p-4 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3">
          <div className="flex items-start gap-3">
            <Shield className="h-5 w-5 text-amber-600 mt-0.5 shrink-0" />
            <div>
              <p className="font-medium text-amber-800 text-sm">Complete identity verification</p>
              <p className="text-amber-700 text-xs mt-0.5">
                Get verified to unlock full platform access and build community trust.
              </p>
            </div>
          </div>
          <Link href="/profile">
            <Button variant="outline" size="sm" className="border-amber-300 text-amber-700 hover:bg-amber-100">
              Verify now
            </Button>
          </Link>
        </div>
      )}

      {/* Stats grid */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        {stats.map((s) => (
          <Link key={s.label} href={s.href}>
            <Card className="hover:shadow-lg hover:-translate-y-0.5 transition-all duration-200 cursor-pointer overflow-hidden">
              <CardContent className="p-0">
                <div className={`${s.bg} p-4`}>
                  <s.icon className="h-6 w-6 text-white mb-2" />
                  <div className="text-3xl font-black text-white leading-none">{s.value}</div>
                </div>
                <div className="px-4 py-2.5">
                  <div className="text-xs font-medium text-gray-500">{s.label}</div>
                </div>
              </CardContent>
            </Card>
          </Link>
        ))}
      </div>

      <div className="grid lg:grid-cols-3 gap-6">
        {/* Upcoming nearby playdates */}
        <div className="lg:col-span-2">
          <UpcomingPlaydates
            initialPlaydates={upcoming}
            initialJoinedIds={joinedPlaydateIds}
            userId={user.id}
          />
        </div>

        {/* Recent activity */}
        <div className="space-y-4">
          <h2 className="text-lg font-semibold text-gray-900">Recent Activity</h2>
          <Card>
            <CardContent className="p-0">
              {transactions.length === 0 ? (
                <div className="p-6 text-center text-sm text-gray-500">No activity yet.</div>
              ) : (
                <div className="divide-y divide-gray-100">
                  {transactions.map((tx) => (
                    <div key={tx.id} className="flex items-start gap-3 p-4">
                      <div
                        className={`w-7 h-7 rounded-full flex items-center justify-center shrink-0 ${
                          tx.amount > 0 ? "bg-green-100" : "bg-red-100"
                        }`}
                      >
                        <TrendingUp
                          className={`h-3.5 w-3.5 ${tx.amount > 0 ? "text-green-600" : "text-red-500 rotate-180"}`}
                        />
                      </div>
                      <div className="flex-1 min-w-0">
                        <p className="text-xs text-gray-600 leading-snug">{tx.description}</p>
                        <p className="text-xs text-gray-400 mt-0.5">
                          {format(new Date(tx.created_at), "MMM d")}
                        </p>
                      </div>
                      <span
                        className={`text-sm font-semibold shrink-0 ${
                          tx.amount > 0 ? "text-green-600" : "text-red-500"
                        }`}
                      >
                        {tx.amount > 0 ? "+" : ""}{tx.amount}
                      </span>
                    </div>
                  ))}
                </div>
              )}
            </CardContent>
            {transactions.length > 0 && (
              <div className="p-3 border-t border-gray-100">
                <Link href="/credits" className="text-xs text-indigo-600 hover:underline flex items-center justify-center gap-1">
                  View full history <ArrowRight className="h-3 w-3" />
                </Link>
              </div>
            )}
          </Card>
        </div>
      </div>
    </div>
  );
}
