import { createClient } from "@/lib/supabase/server";
import { redirect } from "next/navigation";
import { format } from "date-fns";
import Link from "next/link";
import {
  Coins,
  TrendingUp,
  TrendingDown,
  Gift,
  Calendar,
  ArrowRight,
  Info,
} from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { CreditBadge } from "@/components/credit-badge";
import type { CreditTransaction } from "@/lib/types";

function txIcon(type: string, amount: number) {
  if (type === "registration" || type === "bonus") return Gift;
  return amount > 0 ? TrendingUp : TrendingDown;
}

function txColor(amount: number) {
  return amount > 0 ? "text-green-600" : "text-red-500";
}

function txBg(amount: number) {
  return amount > 0 ? "bg-green-100" : "bg-red-100";
}

export default async function CreditsPage() {
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) redirect("/login");

  const [profileRes, txRes] = await Promise.all([
    supabase.from("profiles").select("credits, full_name").eq("id", user.id).single(),
    supabase
      .from("credit_transactions")
      .select("*")
      .eq("user_id", user.id)
      .order("created_at", { ascending: false }),
  ]);

  const profile = profileRes.data;
  const transactions = (txRes.data ?? []) as CreditTransaction[];

  const totalEarned = transactions
    .filter((t) => t.amount > 0)
    .reduce((sum, t) => sum + t.amount, 0);
  const totalSpent = transactions
    .filter((t) => t.amount < 0)
    .reduce((sum, t) => sum + Math.abs(t.amount), 0);

  const howToEarn = [
    { action: "Host a playdate", credits: "+5 credits", icon: Calendar },
    { action: "Sign up bonus", credits: "+10 credits", icon: Gift },
    { action: "Refer a friend (Phase 2)", credits: "+15 credits", icon: TrendingUp },
    { action: "Complete verification", credits: "+5 credits", icon: TrendingUp },
  ];

  return (
    <div className="max-w-2xl mx-auto space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-gray-900">Credits</h1>
        <p className="text-gray-500 mt-1 text-sm">
          Earn credits by hosting, spend them to attend playdates.
        </p>
      </div>

      {/* Balance + stats */}
      <div className="grid grid-cols-3 gap-4">
        <Card className="col-span-1 sm:col-span-1 bg-indigo-600 text-white border-indigo-600">
          <CardContent className="p-4">
            <Coins className="h-5 w-5 text-indigo-200 mb-2" />
            <div className="text-3xl font-bold">{profile?.credits ?? 0}</div>
            <div className="text-indigo-200 text-xs mt-0.5">Current balance</div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-4">
            <TrendingUp className="h-5 w-5 text-green-500 mb-2" />
            <div className="text-2xl font-bold text-gray-900">{totalEarned}</div>
            <div className="text-gray-500 text-xs mt-0.5">Total earned</div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-4">
            <TrendingDown className="h-5 w-5 text-red-400 mb-2" />
            <div className="text-2xl font-bold text-gray-900">{totalSpent}</div>
            <div className="text-gray-500 text-xs mt-0.5">Total spent</div>
          </CardContent>
        </Card>
      </div>

      {/* How to earn */}
      <Card>
        <CardHeader className="pb-3">
          <CardTitle className="text-base flex items-center gap-2">
            <Info className="h-4 w-4 text-indigo-500" />
            How to earn credits
          </CardTitle>
        </CardHeader>
        <CardContent className="pt-0">
          <div className="divide-y divide-gray-100">
            {howToEarn.map((item) => (
              <div key={item.action} className="flex items-center justify-between py-3">
                <div className="flex items-center gap-3">
                  <div className="w-8 h-8 rounded-lg bg-indigo-50 flex items-center justify-center">
                    <item.icon className="h-4 w-4 text-indigo-600" />
                  </div>
                  <span className="text-sm text-gray-700">{item.action}</span>
                </div>
                <Badge variant="success" className="text-xs">{item.credits}</Badge>
              </div>
            ))}
          </div>
          <div className="mt-4">
            <Link href="/playdates/create">
              <Button className="w-full" size="sm">
                Host a Playdate · Earn 5 Credits
                <ArrowRight className="h-3.5 w-3.5 ml-1.5" />
              </Button>
            </Link>
          </div>
        </CardContent>
      </Card>

      {/* Subscription upsell */}
      <Card className="bg-gradient-to-br from-indigo-600 to-purple-700 border-0 text-white">
        <CardContent className="p-5">
          <div className="flex items-start justify-between gap-4">
            <div>
              <div className="text-xs font-medium text-indigo-200 uppercase tracking-wide mb-1">
                Coming soon · Phase 3
              </div>
              <h3 className="font-bold text-lg">TrustCircle Premium</h3>
              <p className="text-indigo-200 text-sm mt-1 leading-relaxed">
                $80/year · Unlimited credits, priority verification, advanced search filters, and
                exclusive community events.
              </p>
            </div>
            <div className="text-3xl font-black text-indigo-200 shrink-0">$80</div>
          </div>
          <Button
            variant="outline"
            size="sm"
            className="mt-4 border-white/30 text-white hover:bg-white/10 hover:text-white"
          >
            Join waitlist
          </Button>
        </CardContent>
      </Card>

      {/* Transaction history */}
      <Card>
        <CardHeader className="pb-3">
          <CardTitle className="text-base">Transaction History</CardTitle>
        </CardHeader>
        <CardContent className="pt-0">
          {transactions.length === 0 ? (
            <div className="py-8 text-center">
              <Coins className="h-10 w-10 text-gray-200 mx-auto mb-3" />
              <p className="text-sm text-gray-500">No transactions yet. Start by hosting a playdate!</p>
            </div>
          ) : (
            <div className="divide-y divide-gray-100">
              {transactions.map((tx) => {
                const Icon = txIcon(tx.type, tx.amount);
                return (
                  <div key={tx.id} className="flex items-center gap-3 py-3">
                    <div className={`w-8 h-8 rounded-full flex items-center justify-center shrink-0 ${txBg(tx.amount)}`}>
                      <Icon className={`h-4 w-4 ${txColor(tx.amount)}`} />
                    </div>
                    <div className="flex-1 min-w-0">
                      <p className="text-sm text-gray-800 leading-snug">{tx.description}</p>
                      <p className="text-xs text-gray-400 mt-0.5">
                        {format(new Date(tx.created_at), "MMM d, yyyy · h:mm a")}
                      </p>
                    </div>
                    <div className={`font-semibold text-sm shrink-0 ${txColor(tx.amount)}`}>
                      {tx.amount > 0 ? "+" : ""}{tx.amount}
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
