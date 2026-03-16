import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import Link from "next/link";
import {
  Shield,
  LayoutDashboard,
  Calendar,
  Users,
  ClipboardCheck,
  LogOut,
  Crown,
} from "lucide-react";
import { logout } from "@/app/actions/auth";

const allAdminNav = [
  { href: "/admin", label: "Overview", icon: LayoutDashboard, permission: null, exact: true },
  { href: "/admin/verifications", label: "Verifications", icon: ClipboardCheck, permission: "verifications" },
  { href: "/admin/playdates", label: "Playdates", icon: Calendar, permission: "playdates" },
  { href: "/admin/users", label: "Users", icon: Users, permission: "users" },
  { href: "/admin/admins", label: "Manage Admins", icon: Crown, permission: "super_admin" },
];

export default async function AdminLayout({ children }: { children: React.ReactNode }) {
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) redirect("/login");

  const { data: profile } = await supabase
    .from("profiles")
    .select("is_admin, is_super_admin, admin_roles, admin_permissions, full_name, email")
    .eq("id", user.id)
    .single();

  if (!profile?.is_admin) redirect("/dashboard");

  const permissions: string[] = profile.admin_permissions ?? [];
  const isSuperAdmin = profile.is_super_admin ?? false;

  const visibleNav = allAdminNav.filter(({ permission }) => {
    if (!permission) return true;                    // Overview — always shown
    if (permission === "super_admin") return isSuperAdmin;
    return isSuperAdmin || permissions.includes(permission);
  });

  return (
    <div className="flex min-h-screen bg-gray-950">
      {/* Dark sidebar */}
      <aside className="hidden md:flex flex-col w-60 bg-gray-900 border-r border-gray-800">
        <div className="p-5 border-b border-gray-800">
          <Link href="/admin" className="flex items-center gap-2">
            <div className="w-8 h-8 rounded-lg bg-gradient-to-br from-violet-500 to-indigo-600 flex items-center justify-center">
              <Shield className="h-4 w-4 text-white" />
            </div>
            <div>
              <p className="text-sm font-bold text-white">TrustCircle</p>
              <p className="text-xs text-gray-500">Admin Panel</p>
            </div>
          </Link>
        </div>

        <nav className="flex-1 p-3 space-y-0.5">
          {visibleNav.map(({ href, label, icon: Icon }) => (
            <Link
              key={href}
              href={href}
              className="flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm text-gray-400 hover:bg-gray-800 hover:text-white transition-colors"
            >
              <Icon className="h-4 w-4" />
              {label}
            </Link>
          ))}
        </nav>

        <div className="p-3 border-t border-gray-800 space-y-3">
          <div className="px-3 py-2">
            <div className="flex items-center gap-1.5 mb-0.5">
              <p className="text-xs font-medium text-white truncate">{profile.full_name}</p>
              {isSuperAdmin && (
                <span className="text-xs bg-amber-500/20 text-amber-400 px-1.5 py-0.5 rounded font-medium shrink-0">
                  Super Admin
                </span>
              )}
            </div>
            <p className="text-xs text-gray-500 truncate">{profile.email}</p>
          </div>
          <div className="flex gap-2">
            <Link
              href="/dashboard"
              className="flex-1 text-center text-xs text-gray-400 hover:text-white py-1.5 rounded-md hover:bg-gray-800 transition-colors"
            >
              User view
            </Link>
            <form action={logout} className="flex-1">
              <button
                type="submit"
                className="w-full text-xs text-gray-400 hover:text-red-400 py-1.5 rounded-md hover:bg-gray-800 transition-colors flex items-center justify-center gap-1"
              >
                <LogOut className="h-3 w-3" />
                Logout
              </button>
            </form>
          </div>
        </div>
      </aside>

      {/* Main */}
      <div className="flex-1 flex flex-col min-w-0">
        {/* Mobile top bar */}
        <header className="md:hidden flex items-center justify-between px-4 h-14 bg-gray-900 border-b border-gray-800">
          <div className="flex items-center gap-2">
            <div className="w-7 h-7 rounded-lg bg-gradient-to-br from-violet-500 to-indigo-600 flex items-center justify-center">
              <Shield className="h-3.5 w-3.5 text-white" />
            </div>
            <span className="text-sm font-bold text-white">Admin Panel</span>
          </div>
          <div className="flex items-center gap-2">
            {visibleNav.map(({ href, icon: Icon }) => (
              <Link key={href} href={href} className="p-1.5 text-gray-400 hover:text-white">
                <Icon className="h-4 w-4" />
              </Link>
            ))}
          </div>
        </header>

        <main className="flex-1 p-4 sm:p-6 bg-gray-950 text-white">
          {children}
        </main>
      </div>
    </div>
  );
}
