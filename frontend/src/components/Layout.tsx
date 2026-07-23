import { Link, useLocation } from "react-router-dom";
import { useAuth } from "../lib/auth";

const NAV = [
  { path: "/", label: "Dashboard", icon: "▦" },
  { path: "/employees", label: "Employees", icon: "👥" },
  { path: "/attendance", label: "Attendance", icon: "📋" },
  { path: "/leave", label: "Leave", icon: "📅" },
  { path: "/payroll", label: "Payroll", icon: "💰" },
  { path: "/reports", label: "Reports", icon: "📊" },
  { path: "/settings", label: "Settings", icon: "⚙" },
];

export function Layout({ children }: { children: React.ReactNode }) {
  const { pathname } = useLocation();
  const { user, logout } = useAuth();

  return (
    <div className="flex min-h-screen bg-gray-50">
      <aside className="w-56 bg-white border-r border-gray-200 flex flex-col">
        <div className="p-5 border-b border-gray-100">
          <h1 className="text-lg font-bold text-gray-900">HR Suite Pro</h1>
          <p className="text-xs text-gray-400">Workforce Management</p>
        </div>
        <nav className="flex-1 p-3 space-y-1">
          {NAV.map(n => (
            <Link key={n.path} to={n.path}
              className={`flex items-center gap-3 px-3 py-2 rounded-lg text-sm transition ${pathname === n.path ? "bg-indigo-50 text-indigo-700 font-medium" : "text-gray-600 hover:bg-gray-50"}`}>
              <span>{n.icon}</span> {n.label}
            </Link>
          ))}
        </nav>
        <div className="p-4 border-t border-gray-100">
          <div className="flex items-center gap-3">
            <div className="w-8 h-8 rounded-full bg-indigo-100 text-indigo-600 flex items-center justify-center text-xs font-bold">
              {user?.name?.split(" ").map(n => n[0]).join("").slice(0, 2).toUpperCase()}
            </div>
            <div className="flex-1 min-w-0">
              <p className="text-sm font-medium text-gray-900 truncate">{user?.name}</p>
              <p className="text-xs text-gray-400">{user?.role === "admin" ? "HR Admin" : "Employee"}</p>
            </div>
            <button onClick={logout} className="text-xs text-gray-400 hover:text-gray-600">⏻</button>
          </div>
        </div>
      </aside>
      <main className="flex-1 overflow-auto">{children}</main>
    </div>
  );
}
