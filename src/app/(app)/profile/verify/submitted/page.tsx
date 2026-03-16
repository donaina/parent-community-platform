import Link from "next/link";
import { Shield, Clock, CheckCircle, Bell } from "lucide-react";
import { Button } from "@/components/ui/button";

export default function VerificationSubmittedPage() {
  return (
    <div className="max-w-md mx-auto text-center py-12 space-y-6">
      <div className="relative inline-block">
        <div className="w-20 h-20 rounded-full bg-gradient-to-br from-violet-500 to-indigo-600 flex items-center justify-center mx-auto shadow-lg">
          <Shield className="h-10 w-10 text-white" />
        </div>
        <div className="absolute -bottom-1 -right-1 w-7 h-7 bg-amber-400 rounded-full flex items-center justify-center shadow">
          <Clock className="h-4 w-4 text-white" />
        </div>
      </div>

      <div>
        <h1 className="text-2xl font-bold text-gray-900 mb-2">Verification Submitted!</h1>
        <p className="text-gray-500 text-sm leading-relaxed">
          Your documents are under review. We typically complete verification within{" "}
          <strong className="text-gray-700">24–48 hours</strong>.
        </p>
      </div>

      {/* Status steps */}
      <div className="bg-white rounded-2xl border border-gray-200 p-5 text-left space-y-4">
        {[
          { icon: CheckCircle, label: "Documents submitted", done: true, color: "text-green-500" },
          { icon: Clock, label: "Under review by our team", done: false, color: "text-amber-500" },
          { icon: Bell, label: "You'll be notified of the decision", done: false, color: "text-gray-300" },
          { icon: Shield, label: "Verified badge added to your profile", done: false, color: "text-gray-300" },
        ].map(({ icon: Icon, label, done, color }) => (
          <div key={label} className="flex items-center gap-3">
            <Icon className={`h-5 w-5 shrink-0 ${color}`} />
            <span className={`text-sm ${done ? "font-medium text-gray-900" : "text-gray-400"}`}>
              {label}
            </span>
          </div>
        ))}
      </div>

      <div className="bg-indigo-50 rounded-xl p-4 text-sm text-indigo-700">
        Your account is <strong>fully active</strong> while under review. You can still browse and join playdates.
      </div>

      <div className="flex flex-col gap-3">
        <Link href="/dashboard">
          <Button className="w-full bg-gradient-to-r from-violet-600 to-indigo-600 hover:from-violet-700 hover:to-indigo-700">
            Go to Dashboard
          </Button>
        </Link>
        <Link href="/playdates">
          <Button variant="outline" className="w-full">Browse Playdates</Button>
        </Link>
      </div>
    </div>
  );
}
