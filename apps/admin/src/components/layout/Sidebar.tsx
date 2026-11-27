import { NavLink } from "react-router-dom";
import {
  LayoutDashboard, Users, Building2, Trophy,
  CreditCard, BarChart2, Settings, LogOut, Zap, Shield,
  FileCheck, ClipboardList, Award
} from "lucide-react";
import { cn } from "@/lib/utils";
import { useAdminAuth } from "@/store/auth.store";

const links = [
  { to: "/dashboard",      icon: LayoutDashboard, label: "Overview" },
  { to: "/users",          icon: Users,            label: "Users" },
  { to: "/verifications",  icon: FileCheck,        label: "Verifications" },
  { to: "/universities",   icon: Building2,        label: "Universities" },
  { to: "/campaigns",      icon: Trophy,           label: "Campaigns" },
  { to: "/winners",        icon: Award,            label: "Winners" },
  { to: "/payments",       icon: CreditCard,       label: "Payments" },
  { to: "/reports",        icon: BarChart2,        label: "Reports" },
  { to: "/audit",          icon: ClipboardList,    label: "Audit Log" },
  { to: "/settings",       icon: Settings,         label: "System" },
];

export function Sidebar() {
  const { user, logout } = useAdminAuth();
  return (
    <aside className="fixed inset-y-0 left-0 w-56 bg-navy-900 border-r border-surface-border flex flex-col z-40">
      {/* Logo */}
      <div className="h-16 flex items-center gap-2.5 px-5 border-b border-surface-border">
        <div className="w-7 h-7 rounded-lg bg-accent flex items-center justify-center shrink-0">
          <Zap size={14} className="text-white" />
        </div>
        <div>
          <div className="text-sm font-bold text-white leading-none">PrizeCampaign</div>
          <div className="text-xs text-slate-600 flex items-center gap-1 mt-0.5">
            <Shield size={10} /> Admin
          </div>
        </div>
      </div>

      {/* Nav */}
      <nav className="flex-1 px-3 py-4 space-y-0.5 overflow-y-auto">
        {links.map(({ to, icon: Icon, label }) => (
          <NavLink
            key={to}
            to={to}
            className={({ isActive }) =>
              cn(
                "flex items-center gap-2.5 px-3 py-2 rounded-xl text-sm transition-colors",
                isActive
                  ? "bg-accent/10 text-accent border border-accent/20"
                  : "text-slate-500 hover:text-white hover:bg-surface-raised"
              )
            }
          >
            <Icon size={16} />
            {label}
          </NavLink>
        ))}
      </nav>

      {/* User info + logout */}
      <div className="p-3 border-t border-surface-border">
        <div className="flex items-center gap-2.5 px-3 py-2 mb-1">
          <div className="w-7 h-7 rounded-full bg-accent/20 flex items-center justify-center text-xs font-bold text-accent shrink-0">
            {user?.fullName?.[0] ?? "A"}
          </div>
          <div className="min-w-0">
            <div className="text-xs font-medium text-white truncate">{user?.fullName}</div>
            <div className="text-xs text-slate-600 truncate">{user?.email}</div>
          </div>
        </div>
        <button
          onClick={logout}
          className="w-full flex items-center gap-2.5 px-3 py-2 rounded-xl text-sm text-slate-500 hover:text-white hover:bg-surface-raised transition-colors"
        >
          <LogOut size={15} /> Sign out
        </button>
      </div>
    </aside>
  );
}
