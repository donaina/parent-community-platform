"use client"

import { format } from "date-fns"
import { MapPin, Calendar, Users, Coins, Shield } from "lucide-react"
import { Card, CardContent, CardFooter, CardHeader } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar"
import { Playdate } from "@/lib/types"
import Link from "next/link"

interface PlaydateCardProps {
  playdate: Playdate
  showJoinButton?: boolean
  onJoin?: (id: string) => void
  isJoining?: boolean
  isJoined?: boolean
  currentUserId?: string
}

export function PlaydateCard({
  playdate,
  showJoinButton = true,
  onJoin,
  isJoining,
  isJoined,
  currentUserId,
}: PlaydateCardProps) {
  const spotsLeft = playdate.max_children - (playdate.attendee_count ?? 0)
  const isHost = currentUserId === playdate.host_id
  const isFull = spotsLeft <= 0

  const hostInitials = playdate.host?.full_name
    ? playdate.host.full_name.split(" ").map(n => n[0]).join("").toUpperCase().slice(0, 2)
    : "?"

  return (
    <Card className="hover:shadow-md transition-shadow duration-200 flex flex-col">
      <CardHeader className="pb-3">
        <div className="flex items-start justify-between gap-2">
          <div className="flex-1 min-w-0">
            <Link href={`/playdates/${playdate.id}`} className="hover:text-indigo-600 transition-colors">
              <h3 className="font-semibold text-gray-900 truncate text-base">{playdate.title}</h3>
            </Link>
            <div className="flex items-center gap-1.5 mt-1">
              <Badge variant={playdate.status === "open" ? "success" : playdate.status === "closed" ? "secondary" : "destructive"}>
                {playdate.status}
              </Badge>
              {isFull && <Badge variant="warning">Full</Badge>}
            </div>
          </div>
        </div>
      </CardHeader>

      <CardContent className="pb-3 flex-1">
        {playdate.description && (
          <p className="text-sm text-gray-500 mb-3 line-clamp-2">{playdate.description}</p>
        )}

        <div className="space-y-2">
          <div className="flex items-center gap-2 text-sm text-gray-600">
            <MapPin className="h-4 w-4 text-indigo-400 shrink-0" />
            <span className="truncate">{playdate.location}</span>
          </div>
          <div className="flex items-center gap-2 text-sm text-gray-600">
            <Calendar className="h-4 w-4 text-indigo-400 shrink-0" />
            <span>{format(new Date(playdate.date), "MMM d, yyyy 'at' h:mm a")}</span>
          </div>
          <div className="flex items-center gap-2 text-sm text-gray-600">
            <Users className="h-4 w-4 text-indigo-400 shrink-0" />
            <span>{spotsLeft} spot{spotsLeft !== 1 ? "s" : ""} left of {playdate.max_children}</span>
          </div>
          <div className="flex items-center gap-2 text-sm text-gray-600">
            <Coins className="h-4 w-4 text-amber-400 shrink-0" />
            <span>{playdate.credits_required} credits required</span>
          </div>
        </div>

        <div className="mt-3 pt-3 border-t border-gray-100">
          <p className="text-xs text-gray-500 mb-1.5">Ages {playdate.age_range_min}–{playdate.age_range_max}</p>
          {playdate.host && (
            <div className="flex items-center gap-2">
              <Avatar className="h-6 w-6">
                <AvatarImage src={playdate.host.avatar_url} />
                <AvatarFallback className="text-xs">{hostInitials}</AvatarFallback>
              </Avatar>
              <div className="flex items-center gap-1">
                <span className="text-xs text-gray-600">Hosted by {playdate.host.full_name}</span>
                {playdate.host.is_verified && (
                  <span title="Verified parent"><Shield className="h-3 w-3 text-indigo-500" /></span>
                )}
              </div>
            </div>
          )}
        </div>
      </CardContent>

      {showJoinButton && !isHost && (
        <CardFooter className="pt-0">
          <Button
            className="w-full"
            variant={isJoined ? "outline" : "default"}
            disabled={isJoining || (isFull && !isJoined) || playdate.status !== "open"}
            onClick={() => onJoin?.(playdate.id)}
            size="sm"
          >
            {isJoining ? "Processing..." : isJoined ? "Leave Playdate" : isFull ? "Playdate Full" : "Join Playdate"}
          </Button>
        </CardFooter>
      )}

      {isHost && (
        <CardFooter className="pt-0">
          <Link href={`/playdates/${playdate.id}`} className="w-full">
            <Button variant="secondary" size="sm" className="w-full">
              View Details (You&apos;re hosting)
            </Button>
          </Link>
        </CardFooter>
      )}
    </Card>
  )
}
