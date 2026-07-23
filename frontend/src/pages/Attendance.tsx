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
  const today = new Date().toLocaleDateString("en-US", { month: "short", day: "numeric", year: "numeric" });

  const fetch = () => { api.get("/attendance/today").then(setStats); api.get("/attendance/weekly").then(setWeekly); };
  useEffect(() => { fetch(); }, []);

  const clockIn = async () => { await api.post("/attendance/clock-in", {}); fetch(); };
  const clockOut = async () => { await api.post("/attendance/clock-out", {}); fetch(); };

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
                  <th className="p-3 pr-5 font-medium">Hours</th>
                </tr>
              </thead>
              <tbody>
                {stats.records.map(r => (
                  <tr key={r.id} className="border-b border-gray-50 hover:bg-gray-50">
                    <td className="p-3 pl-5">
                      <div className="flex items-center gap-3">
                        <div className="w-8 h-8 rounded-full bg-indigo-100 text-indigo-600 flex items-center justify-center text-xs font-bold">{initials(r.name)}</div>
                        <span className="font-medium text-gray-900">{r.name}</span>
                      </div>
                    </td>
                    <td className="p-3 text-gray-500">{r.department || "-"}</td>
                    <td className="p-3 text-gray-700">{r.clockIn ? new Date(r.clockIn).toLocaleTimeString("en-US", { hour: "2-digit", minute: "2-digit" }) : "--"}</td>
                    <td className="p-3 text-gray-700">{r.clockOut ? new Date(r.clockOut).toLocaleTimeString("en-US", { hour: "2-digit", minute: "2-digit" }) : "--"}</td>
                    <td className="p-3"><span className={`text-xs px-2 py-0.5 rounded-full font-medium ${STATUS_STYLES[r.status]}`}>{r.status.charAt(0).toUpperCase() + r.status.slice(1)}</span></td>
                    <td className="p-3 pr-5 text-gray-700">{r.hours ? `${r.hours}h` : "--"}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </div>
    </Layout>
  );
}
