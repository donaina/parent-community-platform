import { createClient } from "@/lib/supabase/server";
import { format } from "date-fns";
import { Shield, CheckCircle, XCircle, Clock, User, MapPin, Calendar, CreditCard } from "lucide-react";
import { approveVerification } from "@/app/actions/admin";
import { RejectForm } from "./reject-form";

const ID_LABELS: Record<string, string> = {
  passport: "Passport",
  drivers_license: "Driver's License",
  national_id: "National ID Card",
};

const STATUS_STYLES: Record<string, string> = {
  pending: "bg-amber-500/10 text-amber-400 border border-amber-500/20",
  approved: "bg-emerald-500/10 text-emerald-400 border border-emerald-500/20",
  rejected: "bg-red-500/10 text-red-400 border border-red-500/20",
};

export default async function AdminVerificationsPage() {
  const supabase = await createClient();

  const { data: requests } = await supabase
    .from("verification_requests")
    .select("*, profile:profiles(full_name, email, location, created_at, is_verified)")
    .order("submitted_at", { ascending: false });

  const pending = (requests ?? []).filter((r) => r.status === "pending");
  const reviewed = (requests ?? []).filter((r) => r.status !== "pending");

  return (
    <div className="space-y-8 max-w-5xl mx-auto">
      <div>
        <h1 className="text-2xl font-bold text-white">Identity Verifications</h1>
        <p className="text-gray-400 text-sm mt-1">
          {pending.length} pending · {reviewed.length} reviewed
        </p>
      </div>

      {/* Pending */}
      {pending.length > 0 && (
        <div>
          <h2 className="text-sm font-semibold text-amber-400 uppercase tracking-wide mb-4 flex items-center gap-2">
            <Clock className="h-4 w-4" />
            Awaiting Review ({pending.length})
          </h2>
          <div className="space-y-4">
            {pending.map((req) => (
              <VerificationCard key={req.id} req={req} />
            ))}
          </div>
        </div>
      )}

      {pending.length === 0 && (
        <div className="bg-gray-900 border border-gray-800 rounded-xl p-10 text-center">
          <CheckCircle className="h-10 w-10 text-emerald-500 mx-auto mb-3" />
          <p className="text-white font-medium">All caught up!</p>
          <p className="text-gray-500 text-sm mt-1">No pending verification requests.</p>
        </div>
      )}

      {/* Reviewed */}
      {reviewed.length > 0 && (
        <div>
          <h2 className="text-sm font-semibold text-gray-500 uppercase tracking-wide mb-4">
            Previously Reviewed ({reviewed.length})
          </h2>
          <div className="space-y-3">
            {reviewed.map((req) => (
              <div
                key={req.id}
                className="bg-gray-900 border border-gray-800 rounded-xl px-5 py-4 flex items-center justify-between gap-4"
              >
                <div className="flex-1 min-w-0">
                  {/* eslint-disable-next-line @typescript-eslint/no-explicit-any */}
                  <p className="text-sm font-medium text-white">{(req.profile as any)?.full_name}</p>
                  {/* eslint-disable-next-line @typescript-eslint/no-explicit-any */}
                  <p className="text-xs text-gray-500">{(req.profile as any)?.email}</p>
                  {req.status === "rejected" && req.rejection_reason && (
                    <p className="text-xs text-red-400 mt-1 line-clamp-1">
                      Reason: {String(req.rejection_reason)}
                    </p>
                  )}
                </div>
                <div className="flex items-center gap-3 shrink-0">
                  <span className={`text-xs px-2.5 py-1 rounded-full font-medium ${STATUS_STYLES[req.status]}`}>
                    {req.status}
                  </span>
                  {req.reviewed_at && (
                    <span className="text-xs text-gray-600">
                      {format(new Date(req.reviewed_at), "MMM d, yyyy")}
                    </span>
                  )}
                </div>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}

function VerificationCard({ req }: { req: Record<string, unknown> }) {
  const profile = req.profile as Record<string, unknown> | null;

  return (
    <div className="bg-gray-900 border border-amber-500/20 rounded-xl overflow-hidden">
      {/* Header */}
      <div className="flex items-center justify-between px-5 py-4 border-b border-gray-800">
        <div className="flex items-center gap-3">
          <div className="w-9 h-9 rounded-full bg-gray-700 flex items-center justify-center text-sm font-bold text-white">
            {String(profile?.full_name ?? "?").charAt(0).toUpperCase()}
          </div>
          <div>
            <p className="font-semibold text-white text-sm">{String(profile?.full_name ?? "")}</p>
            <p className="text-xs text-gray-500">{String(profile?.email ?? "")}</p>
          </div>
        </div>
        <span className={`text-xs px-2.5 py-1 rounded-full font-medium ${STATUS_STYLES[String(req.status)]}`}>
          <Clock className="h-3 w-3 inline mr-1" />
          Pending Review
        </span>
      </div>

      {/* Details grid */}
      <div className="grid sm:grid-cols-2 gap-4 p-5">
        <div className="space-y-3">
          <DetailRow icon={User} label="Legal name" value={String(req.full_name ?? "")} />
          <DetailRow icon={Calendar} label="Date of birth" value={String(req.date_of_birth ?? "")} />
          <DetailRow icon={MapPin} label="Address" value={String(req.address ?? "")} />
          <DetailRow icon={CreditCard} label="ID type" value={ID_LABELS[String(req.id_type)] ?? String(req.id_type)} />
          <DetailRow
            icon={Clock}
            label="Submitted"
            value={format(new Date(String(req.submitted_at)), "MMM d, yyyy · h:mm a")}
          />
        </div>

        <div className="space-y-2">
          {req.id_doc_url ? (
            <div>
              <p className="text-xs text-gray-500 mb-1.5">ID Document</p>
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src={String(req.id_doc_url)}
                alt="ID Document"
                className="w-full h-32 object-cover rounded-lg border border-gray-700"
              />
            </div>
          ) : (
            <div className="bg-gray-800 rounded-lg p-4 text-center text-xs text-gray-500 h-32 flex flex-col items-center justify-center gap-1">
              <Shield className="h-6 w-6 text-gray-600" />
              ID document stored securely
            </div>
          )}
          {req.selfie_url ? (
            <div>
              <p className="text-xs text-gray-500 mb-1.5">Selfie</p>
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src={String(req.selfie_url)}
                alt="Selfie"
                className="w-full h-32 object-cover object-top rounded-lg border border-gray-700"
              />
            </div>
          ) : (
            <div className="bg-gray-800 rounded-lg p-4 text-center text-xs text-gray-500 h-32 flex flex-col items-center justify-center gap-1">
              <User className="h-6 w-6 text-gray-600" />
              Selfie stored securely
            </div>
          )}
        </div>
      </div>

      {/* Actions */}
      <div className="flex gap-3 px-5 py-4 border-t border-gray-800 bg-gray-950/50">
        <RejectForm userId={String(req.user_id)} />
        <form action={approveVerification.bind(null, String(req.user_id))} className="flex-1">
          <button
            type="submit"
            className="w-full flex items-center justify-center gap-2 py-2 px-4 rounded-lg bg-emerald-600 hover:bg-emerald-700 text-white text-sm font-medium transition-colors"
          >
            <CheckCircle className="h-4 w-4" />
            Approve
          </button>
        </form>
      </div>
    </div>
  );
}

function DetailRow({ icon: Icon, label, value }: { icon: React.ElementType; label: string; value: string }) {
  return (
    <div className="flex items-start gap-2.5">
      <Icon className="h-4 w-4 text-gray-500 mt-0.5 shrink-0" />
      <div className="min-w-0">
        <p className="text-xs text-gray-500">{label}</p>
        <p className="text-sm text-white leading-snug">{value}</p>
      </div>
    </div>
  );
}
