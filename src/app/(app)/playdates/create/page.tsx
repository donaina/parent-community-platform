import { createPlaydate } from "@/app/actions/playdates";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Calendar, MapPin, Users, Coins, ArrowLeft } from "lucide-react";
import Link from "next/link";

export default function CreatePlaydatePage() {
  return (
    <div className="max-w-2xl mx-auto space-y-6">
      <div>
        <Link
          href="/playdates"
          className="inline-flex items-center gap-1.5 text-sm text-gray-500 hover:text-gray-900 mb-4"
        >
          <ArrowLeft className="h-4 w-4" />
          Back to playdates
        </Link>
        <h1 className="text-2xl font-bold text-gray-900">Host a Playdate</h1>
        <p className="text-gray-500 mt-1 text-sm">
          Create a playdate and earn 5 credits when you host.
        </p>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>Playdate Details</CardTitle>
          <CardDescription>Fill in the details for your playdate event.</CardDescription>
        </CardHeader>
        <CardContent>
          <form action={createPlaydate} className="space-y-5">
            {/* Title */}
            <div className="space-y-1.5">
              <Label htmlFor="title">Title</Label>
              <Input
                id="title"
                name="title"
                placeholder="e.g. Afternoon at Riverside Park"
                required
              />
            </div>

            {/* Description */}
            <div className="space-y-1.5">
              <Label htmlFor="description">Description (optional)</Label>
              <textarea
                id="description"
                name="description"
                rows={3}
                placeholder="Tell parents what to expect, what to bring, etc."
                className="w-full rounded-md border border-gray-300 bg-white px-3 py-2 text-sm text-gray-900 placeholder:text-gray-400 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-500 resize-none"
              />
            </div>

            {/* Location */}
            <div className="space-y-1.5">
              <Label htmlFor="location">
                <span className="flex items-center gap-1.5">
                  <MapPin className="h-3.5 w-3.5 text-gray-400" />
                  Location
                </span>
              </Label>
              <Input
                id="location"
                name="location"
                placeholder="e.g. Central Park, New York"
                required
              />
            </div>

            {/* Date & time */}
            <div className="space-y-1.5">
              <Label htmlFor="date">
                <span className="flex items-center gap-1.5">
                  <Calendar className="h-3.5 w-3.5 text-gray-400" />
                  Date & Time
                </span>
              </Label>
              <Input
                id="date"
                name="date"
                type="datetime-local"
                required
                min={new Date().toISOString().slice(0, 16)}
              />
            </div>

            {/* Max children & age range */}
            <div className="space-y-1.5">
              <Label className="flex items-center gap-1.5">
                <Users className="h-3.5 w-3.5 text-gray-400" />
                Children capacity &amp; age range
              </Label>
              <div className="grid grid-cols-3 gap-3">
                <div>
                  <Input
                    id="maxChildren"
                    name="maxChildren"
                    type="number"
                    min={1}
                    max={20}
                    defaultValue={4}
                    required
                    placeholder="Max"
                  />
                  <p className="text-xs text-gray-400 mt-1 text-center">Max children</p>
                </div>
                <div>
                  <Input
                    id="ageRangeMin"
                    name="ageRangeMin"
                    type="number"
                    min={1}
                    max={17}
                    defaultValue={2}
                    required
                    placeholder="Min"
                  />
                  <p className="text-xs text-gray-400 mt-1 text-center">Min age</p>
                </div>
                <div>
                  <Input
                    id="ageRangeMax"
                    name="ageRangeMax"
                    type="number"
                    min={1}
                    max={17}
                    defaultValue={8}
                    required
                    placeholder="Max"
                  />
                  <p className="text-xs text-gray-400 mt-1 text-center">Max age</p>
                </div>
              </div>
            </div>

            {/* Credits required */}
            <div className="space-y-1.5">
              <Label htmlFor="creditsRequired">
                <span className="flex items-center gap-1.5">
                  <Coins className="h-3.5 w-3.5 text-amber-500" />
                  Credits required to join
                </span>
              </Label>
              <Input
                id="creditsRequired"
                name="creditsRequired"
                type="number"
                min={0}
                max={20}
                defaultValue={2}
                required
              />
              <p className="text-xs text-gray-500">
                Attendees will spend this many credits to join. Set to 0 to make it free.
              </p>
            </div>

            {/* Credit reward info */}
            <div className="bg-indigo-50 rounded-xl p-4">
              <p className="text-sm font-medium text-indigo-800">
                🎉 You&apos;ll earn 5 credits for hosting this playdate!
              </p>
              <p className="text-xs text-indigo-600 mt-1">
                Credits are added to your balance as soon as the playdate is created.
              </p>
            </div>

            <div className="flex gap-3 pt-2">
              <Link href="/playdates" className="flex-1">
                <Button type="button" variant="outline" className="w-full">
                  Cancel
                </Button>
              </Link>
              <Button type="submit" className="flex-1">
                Create Playdate
              </Button>
            </div>
          </form>
        </CardContent>
      </Card>
    </div>
  );
}
