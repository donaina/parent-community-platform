import { createClient } from "@/lib/supabase/server";
import { redirect } from "next/navigation";
import Link from "next/link";
import { Shield, Clock, CheckCircle, ArrowLeft, XCircle } from "lucide-react";
import { VerifyWizard } from "./verify-wizard";

export default async function VerifyPage() {
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) redirect("/login");

  const { data: profile } = await supabase
    .from("profiles")
    .select("verification_status, is_verified")
    .eq("id", user.id)
    .single();

  const status = profile?.verification_status ?? "none";
  const isVerified = profile?.is_verified ?? false;

  // Fetch rejection reason if rejected
  let rejectionReason: string | null = null;
  if (status === "rejected") {
    const { data: verReq } = await supabase
      .from("verification_requests")
      .select("rejection_reason")
      .eq("user_id", user.id)
      .single();
    rejectionReason = verReq?.rejection_reason ?? null;
  }

  // Already verified — nothing to do here
  if (isVerified) redirect("/profile");

  return (
    <div className="max-w-xl mx-auto space-y-6">
      {/* Back */}
      <Link
        href="/profile"
        className="inline-flex items-center gap-1.5 text-sm text-gray-500 hover:text-gray-900"
      >
        <ArrowLeft className="h-4 w-4" />
        Back to profile
      </Link>

      {/* Header */}
      <div className="text-center">
        <div className={`w-14 h-14 rounded-2xl flex items-center justify-center mx-auto mb-4 shadow-md ${
          status === "pending"
            ? "bg-gradient-to-br from-amber-400 to-orange-500"
            : "bg-gradient-to-br from-violet-500 to-indigo-600"
        }`}>
          {status === "pending"
            ? <Clock className="h-7 w-7 text-white" />
            : <Shield className="h-7 w-7 text-white" />
          }
        </div>
        <h1 className="text-2xl font-bold text-gray-900">
          {status === "pending" ? "Verification Pending" : "Identity Verification"}
        </h1>
        <p className="text-gray-500 text-sm mt-1">
          {status === "pending"
            ? "Your documents have been submitted and are under review."
            : "Complete verification to become a trusted parent on TrustCircle."}
        </p>
      </div>

      {/* Pending state — no wizard */}
      {status === "pending" && (
        <div className="bg-amber-50 border border-amber-200 rounded-2xl p-6 space-y-4">
          <div className="flex items-start gap-3">
            <Clock className="h-5 w-5 text-amber-600 mt-0.5 shrink-0" />
            <div>
              <h3 className="font-semibold text-amber-800 text-sm">Under Review</h3>
              <p className="text-amber-700 text-xs mt-1 leading-relaxed">
                We&apos;re reviewing your submitted documents. This typically takes 24–48 hours.
                You&apos;ll see your verified badge on your profile once approved.
              </p>
            </div>
          </div>

          {/* Timeline */}
          <div className="space-y-3 pt-2">
            {[
              { label: "Documents submitted", done: true },
              { label: "Under admin review", done: true, active: true },
              { label: "Verification complete", done: false },
            ].map(({ label, done, active }) => (
              <div key={label} className="flex items-center gap-3">
                <div className={`w-5 h-5 rounded-full flex items-center justify-center shrink-0 ${
                  done
                    ? active
                      ? "bg-amber-500"
                      : "bg-green-500"
                    : "bg-gray-200"
                }`}>
                  {done && <CheckCircle className="h-3 w-3 text-white" />}
                </div>
                <span className={`text-xs ${
                  active ? "text-amber-700 font-medium" : done ? "text-gray-600" : "text-gray-400"
                }`}>
                  {label}
                </span>
              </div>
            ))}
          </div>

          <Link href="/profile">
            <button
              type="button"
              className="w-full mt-2 py-2.5 rounded-xl border border-amber-300 text-amber-700 text-sm font-medium hover:bg-amber-100 transition-colors"
            >
              Back to Profile
            </button>
          </Link>
        </div>
      )}

      {/* Rejection reason banner */}
      {status === "rejected" && rejectionReason && (
        <div className="bg-red-50 border border-red-200 rounded-2xl p-5 flex items-start gap-3">
          <XCircle className="h-5 w-5 text-red-500 mt-0.5 shrink-0" />
          <div>
            <p className="text-sm font-semibold text-red-700">Why your verification was rejected</p>
            <p className="text-sm text-red-600 mt-1 leading-relaxed">{rejectionReason}</p>
            <p className="text-xs text-red-400 mt-2">Please address the issue above and resubmit below.</p>
          </div>
        </div>
      )}

      {/* Wizard — only shown when not yet submitted or rejected */}
      {(status === "none" || status === "rejected") && <VerifyWizard />}
    </div>
  );
}
