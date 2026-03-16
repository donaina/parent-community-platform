"use client";

import { useState, useTransition } from "react";
import { XCircle, AlertTriangle } from "lucide-react";
import { rejectVerification } from "@/app/actions/admin";

export function RejectForm({ userId }: { userId: string }) {
  const [open, setOpen] = useState(false);
  const [reason, setReason] = useState("");
  const [pending, startTransition] = useTransition();

  function handleReject() {
    startTransition(async () => {
      await rejectVerification(userId, reason);
    });
  }

  if (!open) {
    return (
      <button
        type="button"
        onClick={() => setOpen(true)}
        className="w-full flex items-center justify-center gap-2 py-2 px-4 rounded-lg border border-red-500/30 text-red-400 hover:bg-red-500/10 text-sm font-medium transition-colors"
      >
        <XCircle className="h-4 w-4" />
        Reject
      </button>
    );
  }

  return (
    <div className="flex-1 space-y-2">
      <div className="flex items-center gap-1.5 text-xs text-red-400 font-medium">
        <AlertTriangle className="h-3.5 w-3.5" />
        Rejection reason (shown to the user)
      </div>
      <textarea
        value={reason}
        onChange={(e) => setReason(e.target.value)}
        placeholder="e.g. ID photo is blurry or partially cut off. Please resubmit with a clearer image."
        rows={3}
        className="w-full rounded-lg bg-gray-800 border border-red-500/30 text-sm text-white placeholder:text-gray-600 px-3 py-2 focus:outline-none focus:border-red-500 resize-none"
        autoFocus
      />
      <div className="flex gap-2">
        <button
          type="button"
          onClick={() => { setOpen(false); setReason(""); }}
          className="flex-1 py-1.5 rounded-lg border border-gray-700 text-gray-400 hover:text-white text-xs font-medium transition-colors"
        >
          Cancel
        </button>
        <button
          type="button"
          onClick={handleReject}
          disabled={pending}
          className="flex-1 flex items-center justify-center gap-1.5 py-1.5 rounded-lg bg-red-600 hover:bg-red-700 text-white text-xs font-medium transition-colors disabled:opacity-60"
        >
          <XCircle className="h-3.5 w-3.5" />
          {pending ? "Rejecting…" : "Confirm Reject"}
        </button>
      </div>
    </div>
  );
}
