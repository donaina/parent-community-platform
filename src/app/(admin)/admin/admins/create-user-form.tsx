"use client";

import { useState, useTransition, useRef } from "react";
import { UserPlus, X, Eye, EyeOff, Loader2 } from "lucide-react";
import { createAdminUser } from "@/app/actions/admin";

const ROLES = [
  { value: "verification_reviewer", label: "Verification Reviewer", color: "bg-blue-500/20 text-blue-400 border-blue-500/30" },
  { value: "playdate_moderator", label: "Playdate Moderator", color: "bg-emerald-500/20 text-emerald-400 border-emerald-500/30" },
  { value: "user_manager", label: "User Manager", color: "bg-amber-500/20 text-amber-400 border-amber-500/30" },
  { value: "support_agent", label: "Support Agent", color: "bg-gray-500/20 text-gray-400 border-gray-500/30" },
  { value: "general_admin", label: "General Admin", color: "bg-violet-500/20 text-violet-400 border-violet-500/30" },
];

export function CreateUserForm() {
  const [open, setOpen] = useState(false);
  const [showPass, setShowPass] = useState(false);
  const [selectedRoles, setSelectedRoles] = useState<string[]>([]);
  const [error, setError] = useState<string | null>(null);
  const [pending, startTransition] = useTransition();
  const formRef = useRef<HTMLFormElement>(null);

  function toggleRole(role: string) {
    setSelectedRoles((prev) =>
      prev.includes(role) ? prev.filter((r) => r !== role) : [...prev, role]
    );
  }

  function handleSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setError(null);
    const fd = new FormData(e.currentTarget);
    // Append selected roles manually (checkboxes may not serialize correctly with multiple same-name)
    selectedRoles.forEach((r) => fd.append("roles", r));

    startTransition(async () => {
      try {
        await createAdminUser(fd);
        setOpen(false);
        setSelectedRoles([]);
        formRef.current?.reset();
      } catch (err) {
        setError(err instanceof Error ? err.message : "Failed to create user.");
      }
    });
  }

  if (!open) {
    return (
      <button
        type="button"
        onClick={() => setOpen(true)}
        className="flex items-center gap-2 px-4 py-2.5 rounded-xl bg-violet-600 hover:bg-violet-700 text-white text-sm font-medium transition-colors"
      >
        <UserPlus className="h-4 w-4" />
        Create User
      </button>
    );
  }

  return (
    <div className="bg-gray-900 border border-violet-500/30 rounded-2xl p-6 space-y-5">
      <div className="flex items-center justify-between">
        <h3 className="text-white font-semibold flex items-center gap-2">
          <UserPlus className="h-4 w-4 text-violet-400" />
          Create New User
        </h3>
        <button
          type="button"
          onClick={() => { setOpen(false); setSelectedRoles([]); setError(null); }}
          className="text-gray-500 hover:text-white transition-colors"
        >
          <X className="h-4 w-4" />
        </button>
      </div>

      <form ref={formRef} onSubmit={handleSubmit} className="space-y-4">
        <div className="grid sm:grid-cols-2 gap-4">
          <div className="space-y-1.5">
            <label className="text-xs text-gray-400 font-medium">Full Name</label>
            <input
              name="fullName"
              required
              placeholder="Jane Smith"
              className="w-full bg-gray-800 border border-gray-700 rounded-lg px-3 py-2 text-sm text-white placeholder:text-gray-600 focus:outline-none focus:border-violet-500"
            />
          </div>
          <div className="space-y-1.5">
            <label className="text-xs text-gray-400 font-medium">Email Address</label>
            <input
              name="email"
              type="email"
              required
              placeholder="jane@example.com"
              className="w-full bg-gray-800 border border-gray-700 rounded-lg px-3 py-2 text-sm text-white placeholder:text-gray-600 focus:outline-none focus:border-violet-500"
            />
          </div>
        </div>

        <div className="space-y-1.5">
          <label className="text-xs text-gray-400 font-medium">Temporary Password</label>
          <div className="relative">
            <input
              name="password"
              type={showPass ? "text" : "password"}
              required
              minLength={8}
              placeholder="Min. 8 characters"
              className="w-full bg-gray-800 border border-gray-700 rounded-lg px-3 py-2 pr-10 text-sm text-white placeholder:text-gray-600 focus:outline-none focus:border-violet-500"
            />
            <button
              type="button"
              onClick={() => setShowPass((s) => !s)}
              className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-500 hover:text-gray-300"
            >
              {showPass ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
            </button>
          </div>
          <p className="text-xs text-gray-600">The user can change this after they log in.</p>
        </div>

        {/* Role picker */}
        <div className="space-y-2">
          <label className="text-xs text-gray-400 font-medium">
            Admin Roles <span className="text-gray-600">(optional — select one or more)</span>
          </label>
          <div className="grid grid-cols-2 sm:grid-cols-3 gap-2">
            {ROLES.map((role) => {
              const active = selectedRoles.includes(role.value);
              return (
                <button
                  key={role.value}
                  type="button"
                  onClick={() => toggleRole(role.value)}
                  className={`text-left px-3 py-2.5 rounded-lg border text-xs font-medium transition-all ${
                    active ? role.color : "border-gray-700 text-gray-500 hover:border-gray-600 hover:text-gray-300"
                  }`}
                >
                  {active && <span className="mr-1">✓</span>}
                  {role.label}
                </button>
              );
            })}
          </div>
          {selectedRoles.length === 0 && (
            <p className="text-xs text-gray-600">No roles selected — user will be a regular member.</p>
          )}
        </div>

        {error && (
          <p className="text-xs text-red-400 bg-red-500/10 border border-red-500/20 rounded-lg px-3 py-2">
            {error}
          </p>
        )}

        <div className="flex gap-3 pt-1">
          <button
            type="button"
            onClick={() => { setOpen(false); setSelectedRoles([]); setError(null); }}
            className="flex-1 py-2 rounded-lg border border-gray-700 text-gray-400 hover:text-white text-sm font-medium transition-colors"
          >
            Cancel
          </button>
          <button
            type="submit"
            disabled={pending}
            className="flex-1 flex items-center justify-center gap-2 py-2 rounded-lg bg-violet-600 hover:bg-violet-700 text-white text-sm font-medium transition-colors disabled:opacity-60"
          >
            {pending ? <Loader2 className="h-4 w-4 animate-spin" /> : <UserPlus className="h-4 w-4" />}
            {pending ? "Creating…" : "Create User"}
          </button>
        </div>
      </form>
    </div>
  );
}
