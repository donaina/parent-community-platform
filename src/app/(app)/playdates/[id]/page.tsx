import { createClient } from "@/lib/supabase/server";
import { notFound, redirect } from "next/navigation";
import Link from "next/link";
import { format } from "date-fns";
import {
  MapPin,
  Calendar,
  Users,
  Coins,
  Shield,
  ArrowLeft,
  Clock,
  CheckCircle,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent } from "@/components/ui/card";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { joinPlaydate, cancelPlaydate } from "@/app/actions/playdates";

interface PageProps {
  params: Promise<{ id: string }>;
}

export default async function PlaydateDetailPage({ params }: PageProps) {
  const { id } = await params;
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) redirect("/login");

  const { data: playdate } = await supabase
    .from("playdates")
    .select("*, host:profiles(*)")
    .eq("id", id)
    .single();

  if (!playdate) notFound();

  const [attendeesRes, userProfileRes] = await Promise.all([
    supabase
      .from("playdate_attendees")
      .select("*, parent:profiles(*)")
      .eq("playdate_id", id)
      .eq("status", "confirmed"),
    supabase.from("profiles").select("credits").eq("id", user.id).single(),
  ]);

  const attendees = attendeesRes.data ?? [];
  const userCredits = userProfileRes.data?.credits ?? 0;
  const isHost = user.id === playdate.host_id;
  const isAttending = attendees.some((a) => a.parent_id === user.id);
  const spotsLeft = playdate.max_children - attendees.length;
  const isFull = spotsLeft <= 0;
  const isPast = new Date(playdate.date) < new Date();

  const hostInitials = playdate.host?.full_name
    ? playdate.host.full_name.split(" ").map((n: string) => n[0]).join("").toUpperCase().slice(0, 2)
    : "?";

  return (
    <div className="max-w-2xl mx-auto space-y-6">
      <Link
        href="/playdates"
        className="inline-flex items-center gap-1.5 text-sm text-gray-500 hover:text-gray-900"
      >
        <ArrowLeft className="h-4 w-4" />
        Back to playdates
      </Link>

      {/* Main card */}
      <Card>
        <CardContent className="p-6 space-y-5">
          {/* Title + status */}
          <div>
            <div className="flex items-start justify-between gap-3 mb-2">
              <h1 className="text-2xl font-bold text-gray-900">{playdate.title}</h1>
              <Badge
                variant={
                  playdate.status === "open"
                    ? "success"
                    : playdate.status === "cancelled"
                    ? "destructive"
                    : "secondary"
                }
              >
                {playdate.status}
              </Badge>
            </div>
            {playdate.description && (
              <p className="text-gray-600 text-sm leading-relaxed">{playdate.description}</p>
            )}
          </div>

          {/* Details grid */}
          <div className="grid sm:grid-cols-2 gap-3">
            <div className="flex items-center gap-2.5 text-sm text-gray-600 bg-gray-50 rounded-lg p-3">
              <MapPin className="h-4 w-4 text-indigo-500 shrink-0" />
              <span>{playdate.location}</span>
            </div>
            <div className="flex items-center gap-2.5 text-sm text-gray-600 bg-gray-50 rounded-lg p-3">
              <Calendar className="h-4 w-4 text-indigo-500 shrink-0" />
              <span>{format(new Date(playdate.date), "MMM d, yyyy")}</span>
            </div>
            <div className="flex items-center gap-2.5 text-sm text-gray-600 bg-gray-50 rounded-lg p-3">
              <Clock className="h-4 w-4 text-indigo-500 shrink-0" />
              <span>{format(new Date(playdate.date), "h:mm a")}</span>
            </div>
            <div className="flex items-center gap-2.5 text-sm text-gray-600 bg-gray-50 rounded-lg p-3">
              <Users className="h-4 w-4 text-indigo-500 shrink-0" />
              <span>{spotsLeft} spot{spotsLeft !== 1 ? "s" : ""} left (ages {playdate.age_range_min}–{playdate.age_range_max})</span>
            </div>
            <div className="flex items-center gap-2.5 text-sm text-gray-600 bg-gray-50 rounded-lg p-3">
              <Coins className="h-4 w-4 text-amber-500 shrink-0" />
              <span>{playdate.credits_required} credits to attend</span>
            </div>
          </div>

          {/* Host */}
          <div className="border-t border-gray-100 pt-4">
            <p className="text-xs text-gray-400 font-medium uppercase tracking-wide mb-3">Hosted by</p>
            <div className="flex items-center gap-3">
              <Avatar className="h-10 w-10">
                <AvatarImage src={playdate.host?.avatar_url} />
                <AvatarFallback>{hostInitials}</AvatarFallback>
              </Avatar>
              <div>
                <div className="flex items-center gap-1.5">
                  <p className="font-medium text-gray-900 text-sm">{playdate.host?.full_name}</p>
                  {playdate.host?.is_verified && (
                    <span title="Verified parent"><Shield className="h-3.5 w-3.5 text-indigo-500" /></span>
                  )}
                </div>
                {playdate.host?.location && (
                  <p className="text-xs text-gray-500">{playdate.host.location}</p>
                )}
              </div>
            </div>
          </div>

          {/* Action */}
          {!isPast && playdate.status === "open" && (
            <div className="border-t border-gray-100 pt-4">
              {isHost ? (
                <div className="space-y-3">
                  <div className="bg-indigo-50 rounded-xl p-4 text-sm text-indigo-700">
                    You&apos;re hosting this playdate. {attendees.length} parent{attendees.length !== 1 ? "s" : ""} joined so far.
                  </div>
                  <form action={cancelPlaydate.bind(null, id)}>
                    <Button type="submit" variant="destructive" size="sm">
                      Cancel Playdate
                    </Button>
                  </form>
                </div>
              ) : isAttending ? (
                <div className="flex items-center gap-2 text-green-700 bg-green-50 rounded-xl p-4">
                  <CheckCircle className="h-5 w-5 shrink-0" />
                  <div>
                    <p className="font-medium text-sm">You&apos;re attending!</p>
                    <p className="text-xs mt-0.5">{playdate.credits_required} credits were deducted from your balance.</p>
                  </div>
                </div>
              ) : isFull ? (
                <Button disabled className="w-full">Playdate Full</Button>
              ) : userCredits < playdate.credits_required ? (
                <div className="space-y-3">
                  <div className="bg-red-50 border border-red-100 rounded-xl p-4 text-sm text-red-700">
                    You need {playdate.credits_required} credits to join. You have {userCredits}.
                    <Link href="/credits" className="underline ml-1">Earn more credits →</Link>
                  </div>
                  <Button disabled className="w-full">Insufficient Credits</Button>
                </div>
              ) : (
                <form action={joinPlaydate.bind(null, id, playdate.credits_required)}>
                  <Button type="submit" className="w-full">
                    Join Playdate · {playdate.credits_required} credits
                  </Button>
                </form>
              )}
            </div>
          )}
        </CardContent>
      </Card>

      {/* Attendees */}
      {attendees.length > 0 && (
        <Card>
          <CardContent className="p-6">
            <p className="text-sm font-medium text-gray-700 mb-4">
              Attending ({attendees.length}/{playdate.max_children})
            </p>
            <div className="flex flex-wrap gap-3">
              {attendees.map((a) => {
                const initials = a.parent?.full_name
                  ? a.parent.full_name.split(" ").map((n: string) => n[0]).join("").toUpperCase().slice(0, 2)
                  : "?";
                return (
                  <div key={a.id} className="flex items-center gap-2">
                    <Avatar className="h-8 w-8">
                      <AvatarImage src={a.parent?.avatar_url} />
                      <AvatarFallback className="text-xs">{initials}</AvatarFallback>
                    </Avatar>
                    <div>
                      <p className="text-xs font-medium text-gray-800">{a.parent?.full_name}</p>
                      {a.parent?.is_verified && (
                        <div className="flex items-center gap-0.5">
                          <Shield className="h-2.5 w-2.5 text-indigo-500" />
                          <span className="text-xs text-indigo-500">Verified</span>
                        </div>
                      )}
                    </div>
                  </div>
                );
              })}
            </div>
          </CardContent>
        </Card>
      )}
    </div>
  );
}
