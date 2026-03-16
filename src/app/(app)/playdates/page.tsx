"use client";

import { useState, useEffect } from "react";
import Link from "next/link";
import { createClient } from "@/lib/supabase/client";
import { PlaydateCard } from "@/components/playdate-card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { joinPlaydate } from "@/app/actions/playdates";
import { Plus, Search, Filter, Calendar } from "lucide-react";
import type { Playdate } from "@/lib/types";

export default function PlaydatesPage() {
  const [playdates, setPlaydates] = useState<Playdate[]>([]);
  const [joinedIds, setJoinedIds] = useState<Set<string>>(new Set());
  const [joiningId, setJoiningId] = useState<string | null>(null);
  const [search, setSearch] = useState("");
  const [ageFilter, setAgeFilter] = useState("");
  const [loading, setLoading] = useState(true);
  const [userId, setUserId] = useState<string | undefined>();

  useEffect(() => {
    loadData();
  }, []);

  async function loadData() {
    const supabase = createClient();
    const { data: { user } } = await supabase.auth.getUser();
    setUserId(user?.id);

    const { data } = await supabase
      .from("playdates")
      .select("*, host:profiles(*)")
      .eq("status", "open")
      .gt("date", new Date().toISOString())
      .order("date", { ascending: true });

    const rows = data ?? [];

    if (rows.length > 0) {
      const { data: counts } = await supabase
        .from("playdate_attendees")
        .select("playdate_id")
        .in("playdate_id", rows.map((p) => p.id))
        .eq("status", "confirmed");

      const countMap: Record<string, number> = {};
      (counts ?? []).forEach((c) => { countMap[c.playdate_id] = (countMap[c.playdate_id] || 0) + 1; });

      setPlaydates(rows.map((p) => ({ ...p, attendee_count: countMap[p.id] ?? 0 })) as unknown as Playdate[]);
    } else {
      setPlaydates([]);
    }

    if (user) {
      const { data: attendees } = await supabase
        .from("playdate_attendees")
        .select("playdate_id")
        .eq("parent_id", user.id)
        .eq("status", "confirmed");
      setJoinedIds(new Set((attendees ?? []).map((a) => a.playdate_id)));
    }

    setLoading(false);
  }

  async function handleJoin(playdateId: string) {
    const pd = playdates.find((p) => p.id === playdateId);
    if (!pd) return;
    setJoiningId(playdateId);
    try {
      await joinPlaydate(playdateId, pd.credits_required);
      setJoinedIds((prev) => new Set([...prev, playdateId]));
      await loadData();
    } catch (err) {
      alert((err as Error).message);
    } finally {
      setJoiningId(null);
    }
  }

  const filtered = playdates.filter((pd) => {
    const q = search.toLowerCase();
    const matchSearch =
      !q ||
      pd.title.toLowerCase().includes(q) ||
      pd.location.toLowerCase().includes(q) ||
      pd.host?.full_name?.toLowerCase().includes(q);

    const age = parseInt(ageFilter);
    const matchAge =
      !ageFilter ||
      isNaN(age) ||
      (pd.age_range_min <= age && pd.age_range_max >= age);

    return matchSearch && matchAge;
  });

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Browse Playdates</h1>
          <p className="text-gray-500 mt-1 text-sm">
            {playdates.length} open playdate{playdates.length !== 1 ? "s" : ""} near you
          </p>
        </div>
        <Link href="/playdates/create">
          <Button className="flex items-center gap-2">
            <Plus className="h-4 w-4" />
            Host a Playdate
          </Button>
        </Link>
      </div>

      {/* Filters */}
      <div className="flex flex-col sm:flex-row gap-3">
        <div className="relative flex-1">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-gray-400" />
          <Input
            placeholder="Search by title, location or host…"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="pl-9"
          />
        </div>
        <div className="relative w-full sm:w-48">
          <Filter className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-gray-400" />
          <Input
            placeholder="Child's age"
            type="number"
            min={1}
            max={17}
            value={ageFilter}
            onChange={(e) => setAgeFilter(e.target.value)}
            className="pl-9"
          />
        </div>
      </div>

      {/* Grid */}
      {loading ? (
        <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {[1, 2, 3, 4, 5, 6].map((n) => (
            <div key={n} className="bg-white rounded-xl border border-gray-200 h-64 animate-pulse" />
          ))}
        </div>
      ) : filtered.length === 0 ? (
        <div className="text-center py-20">
          <Calendar className="h-12 w-12 text-gray-300 mx-auto mb-4" />
          <h3 className="text-lg font-semibold text-gray-700 mb-1">No playdates found</h3>
          <p className="text-gray-500 text-sm mb-6">
            {search || ageFilter
              ? "Try adjusting your filters."
              : "Be the first to host one in your area!"}
          </p>
          <Link href="/playdates/create">
            <Button>Host a Playdate</Button>
          </Link>
        </div>
      ) : (
        <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {filtered.map((pd) => (
            <PlaydateCard
              key={pd.id}
              playdate={pd}
              currentUserId={userId}
              isJoined={joinedIds.has(pd.id)}
              isJoining={joiningId === pd.id}
              onJoin={handleJoin}
            />
          ))}
        </div>
      )}
    </div>
  );
}
