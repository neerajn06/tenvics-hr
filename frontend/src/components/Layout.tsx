import { Link, useLocation } from "react-router-dom";
import { useAuth } from "../lib/auth";

interface NavItem { path: string; label: string; icon: string }

const GROUPS: { label: string; items: NavItem[] }[] = [
  {
    label: "Overview",
    items: [{ path: "/", label: "Dashboard", icon: "▦" }],
  },
  {
    label: "People",
    items: [
      { path: "/employees", label: "Employees", icon: "👥" },
      { path: "/performance", label: "Performance", icon: "⭐" },
      { path: "/onboarding", label: "Onboarding", icon: "🚀" },
    ],
  },
  {
    label: "Operations",
    items: [
      { path: "/attendance", label: "Attendance", icon: "📋" },
      { path: "/leave", label: "Leave", icon: "📅" },
      { path: "/expenses", label: "Expenses", icon: "💳" },
    ],
  },
  {
    label: "Finance",
    items: [{ path: "/payroll", label: "Payroll", icon: "💰" }],
  },
  {
    label: "Talent",
    items: [
      { path: "/hiring", label: "Hiring", icon: "🎯" },
      { path: "/surveys", label: "Surveys", icon: "📊" },
    ],
  },
  {
    label: "Support",
    items: [
      { path: "/tickets", label: "Helpdesk", icon: "🎫" },
      { path: "/assets", label: "Assets", icon: "📦" },
    ],
  },
  {
    label: "Data",
    items: [
      { path: "/reports", label: "Reports", icon: "📈" },
      { path: "/settings", label: "Settings", icon: "⚙" },
    ],
  },
];

export function Layout({ children }: { children: React.ReactNode }) {
  const { pathname } = useLocation();
  const { user, logout } = useAuth();

  return (
    <div className="flex min-h-screen bg-gray-50">
      <aside className="w-60 bg-white border-r border-gray-200 flex flex-col flex-shrink-0">
        <div className="p-5 border-b border-gray-100">
          <div className="flex justify-center">
            <img src="/logo.png" alt="TENVIC Sports" className="h-8 w-auto" />
          </div>
        </div>
        <nav className="flex-1 p-3 space-y-4 overflow-y-auto">
          {GROUPS.map(g => (
            <div key={g.label}>
              <p className="text-[10px] font-semibold text-gray-400 uppercase tracking-wider px-3 mb-1">{g.label}</p>
              <div className="space-y-0.5">
                {g.items.map(n => (
                  <Link key={n.path} to={n.path}
                    className={`flex items-center gap-3 px-3 py-2 rounded-lg text-sm transition ${pathname === n.path ? "bg-accent-50 text-brand-navy font-medium" : "text-gray-600 hover:bg-gray-50"}`}>
                    <span className="text-base">{n.icon}</span>
                    <span>{n.label}</span>
                  </Link>
                ))}
              </div>
            </div>
          ))}
        </nav>
        <div className="p-4 border-t border-gray-100">
          <div className="flex items-center gap-3">
            <div className="w-8 h-8 rounded-full bg-accent-100 text-brand-navy flex items-center justify-center text-xs font-bold">
              {user?.name?.split(" ").map(n => n[0]).join("").slice(0, 2).toUpperCase()}
            </div>
            <div className="flex-1 min-w-0">
              <p className="text-sm font-medium text-gray-900 truncate">{user?.name}</p>
              <p className="text-xs text-gray-400 capitalize">{user?.role === "admin" ? "HR Admin" : user?.role}</p>
            </div>
            <button onClick={logout} className="text-xs text-gray-400 hover:text-gray-600 px-2 py-1 rounded hover:bg-gray-100" title="Sign out">⏻</button>
          </div>
        </div>
      </aside>
      <main className="flex-1 overflow-auto">{children}</main>
    </div>
  );
}
