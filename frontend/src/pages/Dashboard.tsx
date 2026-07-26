import { useState, useEffect } from "react";
import { BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer, PieChart, Pie, Cell } from "recharts";
import { api } from "../lib/api";
import { Layout } from "../components/Layout";

const COLORS = ["#16315c", "#22c55e", "#f59e0b", "#ef4444", "#3b82f6", "#21b2d9"];

function initials(name: string) { return name.split(" ").map(n => n[0]).join("").slice(0, 2).toUpperCase(); }

const ACTIONS: Record<string, string> = {
  leave_applied: "Applied for leave",
  clocked_in: "Clocked in",
  clocked_out: "Clocked out",
  leave_approved: "Approved leave request",
  leave_rejected: "Rejected leave request",
  expense_submitted: "Submitted expense report",
  profile_updated: "Updated profile",
  timesheet_approved: "Approved timesheet",
};

export function Dashboard() {
  const [data, setData] = useState<any>(null);
  const today = new Date().toLocaleDateString("en-US", { month: "long", day: "numeric", year: "numeric" });

  useEffect(() => { api.get("/dashboard/summary").then(setData); }, []);

  if (!data) return <Layout><div className="p-8 text-center text-gray-400">Loading dashboard...</div></Layout>;

  const cards = [
    { label: "Total Employees", value: data.totalEmployees, change: `+${data.thisMonthEmployees} this month`, color: "text-brand-navy" },
    { label: "Present Today", value: data.presentToday, change: `${data.totalEmployees ? Math.round(data.presentToday / data.totalEmployees * 100) : 0}% this month`, color: "text-green-600" },
    { label: "On Leave", value: data.onLeave, change: `-${data.onLeave} this month`, color: "text-amber-600" },
    { label: "Pending Requests", value: data.pendingRequests, change: `+${data.pendingRequests} this month`, color: "text-red-600" },
  ];

  return (
    <Layout>
      <div className="p-6 max-w-7xl mx-auto">
        <div className="flex items-center justify-between mb-6">
          <div>
            <p className="text-sm text-gray-500">{today}</p>
            <h2 className="text-2xl font-bold text-gray-900">Dashboard</h2>
            <p className="text-gray-500">Welcome back. Here's your workforce overview for today.</p>
          </div>
          <div className="flex gap-2">
            {["Add Employee", "New Leave", "Clock In"].map(a => (
              <button key={a} className="px-4 py-2 text-sm bg-brand-navy text-white rounded-lg hover:bg-brand-600">{a}</button>
            ))}
          </div>
        </div>

        <div className="grid grid-cols-4 gap-4 mb-8">
          {cards.map(c => (
            <div key={c.label} className="bg-white rounded-xl p-5 shadow-sm border border-gray-100">
              <p className="text-sm text-gray-500">{c.label}</p>
              <p className={`text-3xl font-bold mt-1 ${c.color}`}>{c.value}</p>
              <p className="text-xs text-gray-400 mt-1">{c.change}</p>
            </div>
          ))}
        </div>

        <div className="grid grid-cols-3 gap-6 mb-8">
          <div className="col-span-2 bg-white rounded-xl p-5 shadow-sm border border-gray-100">
            <p className="text-sm font-semibold text-gray-700 mb-4">Attendance Trend</p>
            <ResponsiveContainer width="100%" height={220}>
              <BarChart data={data.weeklyData}>
                <XAxis dataKey="date" fontSize={12} />
                <YAxis fontSize={12} />
                <Tooltip />
                <Bar dataKey="present" fill="#21b2d9" name="Present" radius={[4, 4, 0, 0]} />
                <Bar dataKey="absent" fill="#ef4444" name="Absent" radius={[4, 4, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>

          <div className="bg-white rounded-xl p-5 shadow-sm border border-gray-100">
            <p className="text-sm font-semibold text-gray-700 mb-4">Department Breakdown</p>
            <div className="flex items-center gap-4">
              <ResponsiveContainer width={120} height={120}>
                <PieChart>
                  <Pie data={data.departments} dataKey="count" nameKey="name" cx="50%" cy="50%" innerRadius={25} outerRadius={50}>
                    {data.departments.map((_: any, i: number) => <Cell key={i} fill={COLORS[i % COLORS.length]} />)}
                  </Pie>
                </PieChart>
              </ResponsiveContainer>
              <div className="space-y-1.5">
                {data.departments.map((d: any, i: number) => (
                  <div key={d.name} className="flex items-center gap-2 text-xs">
                    <span className="w-2 h-2 rounded-full" style={{ backgroundColor: COLORS[i % COLORS.length] }} />
                    <span className="text-gray-600 w-20">{d.name}</span>
                    <span className="font-semibold text-gray-900">{d.count}</span>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>

        <div className="grid grid-cols-2 gap-6">
          <div className="bg-white rounded-xl p-5 shadow-sm border border-gray-100">
            <div className="flex items-center justify-between mb-4">
              <p className="text-sm font-semibold text-gray-700">Recent Activity</p>
                  <button className="text-xs text-accent-500">View all</button>
            </div>
            <div className="space-y-3">
              {data.recentActivity.length === 0 ? (
                <p className="text-sm text-gray-400 text-center py-4">No recent activity</p>
              ) : data.recentActivity.slice(0, 5).map((a: any) => (
                <div key={a.id} className="flex items-center gap-3">
                  <div className="w-8 h-8 rounded-full bg-gray-100 text-gray-600 flex items-center justify-center text-xs font-bold">
                    {initials(a.user.name)}
                  </div>
                  <div className="flex-1 min-w-0">
                    <p className="text-sm text-gray-900"><strong>{a.user.name}</strong> {ACTIONS[a.action] || a.action}</p>
                    <p className="text-xs text-gray-400">{new Date(a.createdAt).toLocaleDateString("en-US", { month: "short", day: "numeric" })}</p>
                  </div>
                  <span className="text-xs text-gray-400">{Math.floor((Date.now() - new Date(a.createdAt).getTime()) / 3600000)}h ago</span>
                </div>
              ))}
            </div>
          </div>

          <div className="bg-white rounded-xl p-5 shadow-sm border border-gray-100">
            <div className="flex items-center justify-between mb-4">
              <p className="text-sm font-semibold text-gray-700">Today's Schedule</p>
              <button className="text-xs text-accent-500">Full calendar</button>
            </div>
            <div className="space-y-3">
              {data.schedules.length === 0 ? (
                <div>
                  {["Team Standup", "Performance Review", "New Hire Orientation", "Payroll Processing"].map((e, i) => (
                    <div key={e} className="flex items-center gap-3 py-2 border-b border-gray-50 last:border-0">
                      <div className="w-1.5 h-1.5 rounded-full bg-accent-500" />
                      <p className="text-sm text-gray-900 flex-1">{e}</p>
                      <span className="text-xs text-gray-400">{["9:00 AM", "11:00 AM", "2:00 PM", "4:00 PM"][i]}</span>
                    </div>
                  ))}
                </div>
              ) : data.schedules.map((s: any) => (
                <div key={s.id} className="flex items-center gap-3 py-2 border-b border-gray-50 last:border-0">
                  <div className="w-1.5 h-1.5 rounded-full bg-accent-500" />
                  <p className="text-sm text-gray-900 flex-1">{s.title}{s.user?.name ? ` — ${s.user.name}` : ""}</p>
                  <span className="text-xs text-gray-400">{new Date(s.startTime).toLocaleTimeString("en-US", { hour: "2-digit", minute: "2-digit" })}</span>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </Layout>
  );
}
