import { useState, useEffect } from "react";
import { BarChart, Bar, XAxis, YAxis, Tooltip, Legend, ResponsiveContainer } from "recharts";
import { api } from "../lib/api";
import { Layout } from "../components/Layout";

const STATUS_STYLES: Record<string, string> = {
  present: "bg-green-100 text-green-700",
  late: "bg-amber-100 text-amber-700",
  absent: "bg-red-100 text-red-700",
  wfh: "bg-blue-100 text-blue-700",
  short: "bg-purple-100 text-purple-700",
};

function initials(name: string) { return name.split(" ").map(n => n[0]).join("").slice(0, 2).toUpperCase(); }

export function Attendance() {
  const [stats, setStats] = useState({ total: 0, present: 0, absent: 0, late: 0, remote: 0, records: [] as any[] });
  const [weekly, setWeekly] = useState<any[]>([]);
  const [showAdmin, setShowAdmin] = useState(false);
  const [employees, setEmployees] = useState<any[]>([]);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [adminForm, setAdminForm] = useState({ userId: "", date: "", clockIn: "", clockOut: "", status: "present", hours: "" });
  const today = new Date().toLocaleDateString("en-US", { month: "short", day: "numeric", year: "numeric" });

  const fetch = () => { api.get("/attendance/today").then(setStats); api.get("/attendance/weekly").then(setWeekly); };
  useEffect(() => { fetch(); }, []);

  const clockIn = async () => { await api.post("/attendance/clock-in", {}); fetch(); };
  const clockOut = async () => { await api.post("/attendance/clock-out", {}); fetch(); };

  const openAdmin = () => { setEditingId(null); setAdminForm({ userId: "", date: "", clockIn: "", clockOut: "", status: "present", hours: "" }); api.get("/employees").then(setEmployees); setShowAdmin(true); };

  const openEdit = (r: any) => {
    setEditingId(r.id);
    const dateStr = r.clockIn ? new Date(r.clockIn).toISOString().split("T")[0] : new Date().toISOString().split("T")[0];
    const toTime = (d: string) => d ? new Date(d).toTimeString().slice(0, 5) : "";
    setAdminForm({ userId: r.id, date: dateStr, clockIn: toTime(r.clockIn), clockOut: toTime(r.clockOut), status: r.status || "present", hours: String(r.hours || "") });
    api.get("/employees").then(setEmployees);
    setShowAdmin(true);
  };

  const submitAdmin = async () => { await api.post("/attendance/admin/manual", adminForm); setShowAdmin(false); fetch(); };

  const deleteRecord = async (id: string) => { if (!confirm("Delete this attendance record?")) return; await api.delete(`/attendance/admin/${id}`); fetch(); };

  const cards = [
    { label: "Present", value: stats.present, color: "text-green-600" },
    { label: "Absent", value: stats.absent, color: "text-red-600" },
    { label: "Late", value: stats.late, color: "text-amber-600" },
    { label: "Remote / WFH", value: stats.remote, color: "text-blue-600" },
  ];

  return (
    <Layout>
      <div className="p-6 max-w-7xl mx-auto">
        <div className="flex items-center justify-between mb-6">
          <div>
            <h2 className="text-2xl font-bold text-gray-900">Attendance</h2>
            <p className="text-sm text-gray-500">Track and manage employee attendance for {today}</p>
          </div>
          <div className="flex gap-2">
            <button onClick={clockIn} className="px-4 py-2 text-sm bg-green-600 text-white rounded-lg hover:bg-green-700">Clock In</button>
            <button onClick={clockOut} className="px-4 py-2 text-sm bg-red-600 text-white rounded-lg hover:bg-red-700">Clock Out</button>
            <button onClick={openAdmin} className="px-4 py-2 text-sm border border-gray-300 rounded-lg text-gray-700 hover:bg-gray-50">Manage</button>
          </div>
        </div>

        <div className="grid grid-cols-4 gap-4 mb-8">
          {cards.map(c => (
            <div key={c.label} className="bg-white rounded-xl p-5 shadow-sm border border-gray-100">
              <p className="text-sm text-gray-500">{c.label}</p>
              <p className={`text-3xl font-bold mt-1 ${c.color}`}>{c.value}</p>
            </div>
          ))}
        </div>

        {weekly.length > 0 && (
          <div className="bg-white rounded-xl p-5 shadow-sm border border-gray-100 mb-8">
            <p className="text-sm font-semibold text-gray-700 mb-4">Weekly Attendance Overview</p>
            <ResponsiveContainer width="100%" height={200}>
              <BarChart data={weekly}>
                <XAxis dataKey="date" fontSize={12} />
                <YAxis fontSize={12} />
                <Tooltip />
                <Legend />
                <Bar dataKey="present" fill="#22c55e" name="Present" radius={[4, 4, 0, 0]} />
                <Bar dataKey="late" fill="#f59e0b" name="Late" radius={[4, 4, 0, 0]} />
                <Bar dataKey="absent" fill="#ef4444" name="Absent" radius={[4, 4, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        )}

        <div className="bg-white rounded-xl shadow-sm border border-gray-100 overflow-hidden">
          <p className="text-sm font-semibold text-gray-700 p-5 pb-0">Today's Records</p>
          <div className="overflow-x-auto">
            <table className="w-full text-sm mt-3">
              <thead>
                <tr className="border-b border-gray-100 text-left text-gray-500 text-xs">
                  <th className="p-3 pl-5 font-medium">Employee</th>
                  <th className="p-3 font-medium">Department</th>
                  <th className="p-3 font-medium">Clock In</th>
                  <th className="p-3 font-medium">Clock Out</th>
                  <th className="p-3 font-medium">Status</th>
                  <th className="p-3 font-medium">Hours</th>
                  <th className="p-3 pr-5 font-medium"></th>
                </tr>
              </thead>
              <tbody>
                {stats.records.map(r => (
                  <tr key={r.id} className="border-b border-gray-50 hover:bg-gray-50">
                    <td className="p-3 pl-5">
                      <div className="flex items-center gap-3">
                        <div className="w-8 h-8 rounded-full bg-accent-100 text-brand-navy flex items-center justify-center text-xs font-bold">{initials(r.name)}</div>
                        <span className="font-medium text-gray-900">{r.name}</span>
                      </div>
                    </td>
                    <td className="p-3 text-gray-500">{r.department || "-"}</td>
                    <td className="p-3 text-gray-700">{r.clockIn ? new Date(r.clockIn).toLocaleTimeString("en-US", { hour: "2-digit", minute: "2-digit" }) : "--"}</td>
                    <td className="p-3 text-gray-700">{r.clockOut ? new Date(r.clockOut).toLocaleTimeString("en-US", { hour: "2-digit", minute: "2-digit" }) : "--"}</td>
                    <td className="p-3"><span className={`text-xs px-2 py-0.5 rounded-full font-medium ${STATUS_STYLES[r.status]}`}>{r.status.charAt(0).toUpperCase() + r.status.slice(1)}</span></td>
                    <td className="p-3 text-gray-700">{r.hours ? `${r.hours}h` : "--"}</td>
                    <td className="p-3 pr-5">
                      <div className="flex gap-1">
                        <button onClick={() => openEdit(r)} className="text-xs px-2 py-1 border rounded text-gray-600 hover:bg-gray-50">Edit</button>
                        {r.clockIn && <button onClick={() => deleteRecord(r.id)} className="text-xs px-2 py-1 border rounded text-red-600 hover:bg-red-50">Del</button>}
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </div>

      {showAdmin && <div className="fixed inset-0 bg-black/40 flex items-center justify-center z-50" onClick={() => setShowAdmin(false)}>
        <div className="bg-white rounded-2xl p-6 w-full max-w-md mx-4 shadow-xl" onClick={e => e.stopPropagation()}>
          <h3 className="text-lg font-bold text-gray-900 mb-4">Manage Attendance</h3>
          <div className="space-y-3">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Employee</label>
              <select value={adminForm.userId} onChange={e => setAdminForm({ ...adminForm, userId: e.target.value })}
                className="w-full px-3 py-2 border rounded-lg text-sm outline-none focus:ring-2 focus:ring-accent-500">
                <option value="">Select employee</option>
                {employees.map((e: any) => <option key={e.id} value={e.id}>{e.name}</option>)}
              </select>
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Date</label>
              <input type="date" value={adminForm.date} onChange={e => setAdminForm({ ...adminForm, date: e.target.value })}
                className="w-full px-3 py-2 border rounded-lg text-sm outline-none focus:ring-2 focus:ring-accent-500" />
            </div>
            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Clock In</label>
                <input type="time" value={adminForm.clockIn} onChange={e => setAdminForm({ ...adminForm, clockIn: e.target.value })}
                  className="w-full px-3 py-2 border rounded-lg text-sm outline-none focus:ring-2 focus:ring-accent-500" />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Clock Out</label>
                <input type="time" value={adminForm.clockOut} onChange={e => setAdminForm({ ...adminForm, clockOut: e.target.value })}
                  className="w-full px-3 py-2 border rounded-lg text-sm outline-none focus:ring-2 focus:ring-accent-500" />
              </div>
            </div>
            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Status</label>
                <select value={adminForm.status} onChange={e => setAdminForm({ ...adminForm, status: e.target.value })}
                  className="w-full px-3 py-2 border rounded-lg text-sm">
                  <option value="present">Present</option>
                  <option value="late">Late</option>
                  <option value="absent">Absent</option>
                  <option value="wfh">WFH</option>
                  <option value="short">Short</option>
                </select>
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Hours</label>
                <input type="number" step="0.5" value={adminForm.hours} onChange={e => setAdminForm({ ...adminForm, hours: e.target.value })}
                  className="w-full px-3 py-2 border rounded-lg text-sm outline-none focus:ring-2 focus:ring-accent-500" />
              </div>
            </div>
          </div>
          <div className="flex justify-end gap-3 mt-6">
            <button onClick={() => setShowAdmin(false)} className="px-4 py-2 text-sm border rounded-lg text-gray-700">Cancel</button>
            <button onClick={submitAdmin} className="px-4 py-2 text-sm bg-brand-navy text-white rounded-lg">Save</button>
          </div>
        </div>
      </div>}
    </Layout>
  );
}
