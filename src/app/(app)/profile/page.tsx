import { createClient } from "@/lib/supabase/server";
import { redirect } from "next/navigation";
import Link from "next/link";
import { updateProfile } from "@/app/actions/profile";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Shield, CheckCircle, Clock, User, MapPin, FileText, Baby } from "lucide-react";
import { format } from "date-fns";

export default async function ProfilePage() {
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) redirect("/login");

  const { data: profile } = await supabase
    .from("profiles")
    .select("*")
    .eq("id", user.id)
    .single();

  const { data: playdatesHosted } = await supabase
    .from("playdates")
    .select("id", { count: "exact" })
    .eq("host_id", user.id);

  const { data: playdatesJoined } = await supabase
    .from("playdate_attendees")
    .select("id", { count: "exact" })
    .eq("parent_id", user.id)
    .eq("status", "confirmed");

  const initials = profile?.full_name
    ? profile.full_name.split(" ").map((n: string) => n[0]).join("").toUpperCase().slice(0, 2)
    : "TC";

  return (
    <div className="max-w-2xl mx-auto space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-gray-900">Your Profile</h1>
        <p className="text-gray-500 mt-1 text-sm">Manage your information and trust status.</p>
      </div>

      {/* Profile summary card */}
      <Card>
        <CardContent className="p-6">
          <div className="flex items-start gap-4">
            <Avatar className="h-16 w-16">
              <AvatarImage src={profile?.avatar_url} />
              <AvatarFallback className="text-lg">{initials}</AvatarFallback>
            </Avatar>
            <div className="flex-1">
              <div className="flex items-center gap-2 flex-wrap">
                <h2 className="text-xl font-bold text-gray-900">{profile?.full_name}</h2>
                {profile?.is_verified ? (
                  <Badge variant="success" className="flex items-center gap-1">
                    <CheckCircle className="h-3 w-3" />
                    Verified Parent
                  </Badge>
                ) : profile?.verification_status === "pending" ? (
                  <Badge variant="warning" className="flex items-center gap-1">
                    <Clock className="h-3 w-3" />
                    Under Review
                  </Badge>
                ) : profile?.verification_status === "rejected" ? (
                  <Badge variant="destructive" className="flex items-center gap-1">
                    <Shield className="h-3 w-3" />
                    Verification Failed
                  </Badge>
                ) : (
                  <Badge variant="secondary" className="flex items-center gap-1">
                    <Shield className="h-3 w-3" />
                    Not Verified
                  </Badge>
                )}
              </div>
              <p className="text-sm text-gray-500 mt-0.5">{profile?.email}</p>
              {profile?.location && (
                <p className="text-sm text-gray-600 flex items-center gap-1 mt-1">
                  <MapPin className="h-3.5 w-3.5 text-gray-400" />
                  {profile.location}
                </p>
              )}
              <p className="text-xs text-gray-400 mt-2">
                Member since {profile?.created_at ? format(new Date(profile.created_at), "MMMM yyyy") : "—"}
              </p>
            </div>
          </div>

          {/* Mini stats */}
          <div className="grid grid-cols-3 gap-4 mt-5 pt-5 border-t border-gray-100">
            <div className="text-center">
              <div className="text-2xl font-bold text-gray-900">{profile?.credits ?? 0}</div>
              <div className="text-xs text-gray-500 mt-0.5">Credits</div>
            </div>
            <div className="text-center">
              <div className="text-2xl font-bold text-gray-900">{playdatesHosted?.length ?? 0}</div>
              <div className="text-xs text-gray-500 mt-0.5">Hosted</div>
            </div>
            <div className="text-center">
              <div className="text-2xl font-bold text-gray-900">{playdatesJoined?.length ?? 0}</div>
              <div className="text-xs text-gray-500 mt-0.5">Attended</div>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Verification status banner */}
      {profile?.is_verified ? (
        <Card className="border-green-200 bg-green-50">
          <CardContent className="p-5 flex items-center gap-3">
            <CheckCircle className="h-6 w-6 text-green-600 shrink-0" />
            <div>
              <h3 className="font-semibold text-green-800 text-sm">Identity Verified</h3>
              <p className="text-green-700 text-xs mt-0.5">
                Your verified badge is visible to all community members.
              </p>
            </div>
          </CardContent>
        </Card>
      ) : profile?.verification_status === "pending" ? (
        <Card className="border-amber-200 bg-amber-50">
          <CardContent className="p-5 flex items-start gap-3">
            <Clock className="h-5 w-5 text-amber-600 mt-0.5 shrink-0" />
            <div>
              <h3 className="font-semibold text-amber-800 text-sm">Verification Under Review</h3>
              <p className="text-amber-700 text-xs mt-1 leading-relaxed">
                Your documents have been submitted and are being reviewed. This typically takes 24–48 hours.
                We&apos;ll notify you when your verification is complete.
              </p>
            </div>
          </CardContent>
        </Card>
      ) : (
        <Card className="border-violet-200 bg-gradient-to-br from-violet-50 to-indigo-50">
          <CardContent className="p-5">
            <div className="flex items-start gap-3">
              <Shield className="h-5 w-5 text-violet-600 mt-0.5 shrink-0" />
              <div className="flex-1">
                <h3 className="font-semibold text-violet-800 text-sm">
                  {profile?.verification_status === "rejected"
                    ? "Verification Failed — Please Resubmit"
                    : "Get Identity Verified"}
                </h3>
                <p className="text-violet-700 text-xs mt-1 leading-relaxed">
                  Verified parents get a trust badge, higher visibility, and unlock
                  full platform features. The process takes under 5 minutes.
                </p>
                <div className="mt-3 grid grid-cols-3 gap-2">
                  {[
                    { icon: "🪪", text: "Gov. ID upload" },
                    { icon: "🤳", text: "Selfie check" },
                    { icon: "🏠", text: "Address confirm" },
                  ].map((item) => (
                    <div key={item.text} className="bg-white/70 rounded-lg p-2 text-center">
                      <div className="text-lg mb-0.5">{item.icon}</div>
                      <div className="text-xs text-violet-700 font-medium">{item.text}</div>
                    </div>
                  ))}
                </div>
                <Link href="/profile/verify">
                  <Button
                    size="sm"
                    className="mt-4 bg-gradient-to-r from-violet-600 to-indigo-600 hover:from-violet-700 hover:to-indigo-700"
                  >
                    <Shield className="h-3.5 w-3.5 mr-1.5" />
                    {profile?.verification_status === "rejected" ? "Resubmit Verification" : "Start Verification"}
                  </Button>
                </Link>
              </div>
            </div>
          </CardContent>
        </Card>
      )}

      {/* Edit profile form */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2 text-base">
            <User className="h-4 w-4 text-gray-400" />
            Edit Profile
          </CardTitle>
          <CardDescription>Update your personal information.</CardDescription>
        </CardHeader>
        <CardContent>
          <form action={updateProfile} className="space-y-5">
            <div className="space-y-1.5">
              <Label htmlFor="fullName">Full name</Label>
              <Input
                id="fullName"
                name="fullName"
                defaultValue={profile?.full_name ?? ""}
                required
              />
            </div>

            <div className="space-y-1.5">
              <Label htmlFor="location">
                <span className="flex items-center gap-1.5">
                  <MapPin className="h-3.5 w-3.5 text-gray-400" />
                  Neighbourhood / City
                </span>
              </Label>
              <Input
                id="location"
                name="location"
                placeholder="e.g. Brooklyn, NY"
                defaultValue={profile?.location ?? ""}
              />
            </div>

            <div className="space-y-1.5">
              <Label htmlFor="bio">
                <span className="flex items-center gap-1.5">
                  <FileText className="h-3.5 w-3.5 text-gray-400" />
                  About you
                </span>
              </Label>
              <textarea
                id="bio"
                name="bio"
                rows={3}
                placeholder="Tell other parents a bit about yourself and your family…"
                defaultValue={profile?.bio ?? ""}
                className="w-full rounded-md border border-gray-300 bg-white px-3 py-2 text-sm placeholder:text-gray-400 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-500 resize-none"
              />
            </div>

            <div className="space-y-1.5">
              <Label htmlFor="childrenAges">
                <span className="flex items-center gap-1.5">
                  <Baby className="h-3.5 w-3.5 text-gray-400" />
                  Children&apos;s ages
                </span>
              </Label>
              <Input
                id="childrenAges"
                name="childrenAges"
                placeholder="e.g. 3, 6, 9  (comma-separated)"
                defaultValue={profile?.children_ages?.join(", ") ?? ""}
              />
              <p className="text-xs text-gray-400">Separate ages with commas.</p>
            </div>

            <Button type="submit" className="w-full">Save Changes</Button>
          </form>
        </CardContent>
      </Card>
    </div>
  );
}
