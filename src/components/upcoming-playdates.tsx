"use client";

import { useState } from "react";
import Link from "next/link";
import { createClient } from "@/lib/supabase/client";
import { PlaydateCard } from "@/components/playdate-card";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { joinPlaydate } from "@/app/actions/playdates";
import { Calendar, ArrowRight } from "lucide-react";
import type { Playdate } from "@/lib/types";

interface Props {
  initialPlaydates: Playdate[];
  initialJoinedIds: string[];
  userId: string;
}

export function UpcomingPlaydates({ initialPlaydates, initialJoinedIds, userId }: Props) {
  const [playdates, setPlaydates] = useState<Playdate[]>(initialPlaydates);
  const [joinedIds, setJoinedIds] = useState<Set<string>>(new Set(initialJoinedIds));
  const [joiningId, setJoiningId] = useState<string | null>(null);

  async function reload() {
    const supabase = createClient();
    const { data } = await supabase
      .from("playdates")
      .select("*, host:profiles(*)")
      .eq("status", "open")
      .gt("date", new Date().toISOString())
      .order("date", { ascending: true })
      .limit(4);

    if (data && data.length > 0) {
      const { data: counts } = await supabase
        .from("playdate_attendees")
        .select("playdate_id")
        .in("playdate_id", data.map((p) => p.id))
        .eq("status", "confirmed");

      const countMap: Record<string, number> = {};
      counts?.forEach((c) => { countMap[c.playdate_id] = (countMap[c.playdate_id] || 0) + 1; });

      setPlaydates(data.map((p) => ({ ...p, attendee_count: countMap[p.id] ?? 0 })) as unknown as Playdate[]);
    }
  }

  async function handleJoin(playdateId: string) {
    const pd = playdates.find((p) => p.id === playdateId);
    if (!pd) return;
    setJoiningId(playdateId);
    try {
      await joinPlaydate(playdateId, pd.credits_required);
      setJoinedIds((prev) => new Set([...prev, playdateId]));
      await reload();
    } catch (err) {
      alert((err as Error).message);
    } finally {
      setJoiningId(null);
    }
  }

  if (playdates.length === 0) {
    return (
      <Card>
        <CardContent className="p-8 text-center">
          <Calendar className="h-10 w-10 text-gray-300 mx-auto mb-3" />
          <p className="text-gray-500 text-sm">No open playdates yet.</p>
          <Link href="/playdates/create">
            <Button size="sm" className="mt-4">Host the first one!</Button>
          </Link>
        </CardContent>
      </Card>
    );
  }

  return (
    <>
      <div className="flex items-center justify-between mb-4">
        <h2 className="text-lg font-semibold text-gray-900">Open Playdates Near You</h2>
        <Link href="/playdates" className="text-sm text-indigo-600 hover:underline flex items-center gap-1">
          See all <ArrowRight className="h-3.5 w-3.5" />
        </Link>
      </div>
      <div className="grid sm:grid-cols-2 gap-4">
        {playdates.map((pd) => (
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
    </>
  );
}
