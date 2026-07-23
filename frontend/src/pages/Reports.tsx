import { useState, useEffect } from "react";
import { PieChart, Pie, Cell, ResponsiveContainer, BarChart, Bar, XAxis, YAxis, Tooltip } from "recharts";
import { api } from "../lib/api";
import { Layout } from "../components/Layout";

const COLORS = ["#6366f1", "#22c55e", "#f59e0b", "#ef4444", "#3b82f6", "#8b5cf6"];

export function Reports() {
  const [headcount, setHeadcount] = useState<any>(null);
  const [attendance, setAttendance] = useState<any>(null);
  const [leave, setLeave] = useState<any>(null);
  const [tab, setTab] = useState("headcount");

  useEffect(() => {
    api.get("/reports/headcount").then(setHeadcount);
    api.get("/reports/attendance-summary").then(setAttendance);
    api.get("/reports/leave-summary").then(setLeave);
  }, []);

  return (
    <Layout>
      <div className="p-6 max-w-7xl mx-auto">
        <h2 className="text-2xl font-bold text-gray-900 mb-2">Reports</h2>
        <p className="text-sm text-gray-500 mb-6">View and analyze workforce data</p>

        <div className="flex gap-1 mb-6 bg-white p-1 rounded-lg border border-gray-200 w-fit">
          {["headcount", "attendance", "leave"].map(t => (
            <button key={t} onClick={() => setTab(t)}
              className={`px-4 py-1.5 text-sm rounded-md capitalize ${tab === t ? "bg-indigo-600 text-white" : "text-gray-600"}`}>{t}</button>
          ))}
        </div>

        {tab === "headcount" && headcount && (
          <div className="grid grid-cols-2 gap-6">
            <div className="bg-white rounded-xl p-5 shadow-sm border border-gray-100">
              <p className="text-sm font-semibold text-gray-700 mb-2">By Department</p>
              <p className="text-3xl font-bold text-indigo-600 mb-4">{headcount.total}</p>
              {headcount.byDept.map((d: any, i: number) => (
                <div key={d.department} className="flex items-center gap-2 mb-2 text-sm">
                  <span className="w-2 h-2 rounded-full" style={{ backgroundColor: COLORS[i % COLORS.length] }} />
                  <span className="text-gray-600 flex-1">{d.department}</span>
                  <span className="font-semibold">{d._count.id}</span>
                </div>
              ))}
            </div>
            <div className="bg-white rounded-xl p-5 shadow-sm border border-gray-100">
              <p className="text-sm font-semibold text-gray-700 mb-4">Employee Status</p>
              <ResponsiveContainer width="100%" height={200}>
                <PieChart>
                  <Pie data={headcount.byStatus} dataKey="_count.id" nameKey="status" cx="50%" cy="50%" outerRadius={70} label={({ status }) => status}>
                    {headcount.byStatus.map((_: any, i: number) => <Cell key={i} fill={COLORS[i % COLORS.length]} />)}
                  </Pie>
                </PieChart>
              </ResponsiveContainer>
            </div>
          </div>
        )}

        {tab === "attendance" && attendance && (
          <div className="bg-white rounded-xl p-5 shadow-sm border border-gray-100">
            <p className="text-sm font-semibold text-gray-700 mb-4">Attendance Summary</p>
            <div className="grid grid-cols-4 gap-4 mb-6">
              {[
                { label: "Present", value: attendance.present, color: "text-green-600" },
                { label: "Late", value: attendance.late, color: "text-amber-600" },
                { label: "Absent", value: attendance.absent, color: "text-red-600" },
                { label: "WFH", value: attendance.wfh, color: "text-blue-600" },
              ].map(c => (
                <div key={c.label} className="text-center">
                  <p className={`text-2xl font-bold ${c.color}`}>{c.value}</p>
                  <p className="text-xs text-gray-500">{c.label}</p>
                </div>
              ))}
            </div>
          </div>
        )}

        {tab === "leave" && leave && (
          <div className="grid grid-cols-2 gap-6">
            <div className="bg-white rounded-xl p-5 shadow-sm border border-gray-100">
              <p className="text-sm font-semibold text-gray-700 mb-4">Leave by Type</p>
              {Object.entries(leave.byType).map(([k, v]: any) => (
                <div key={k} className="flex items-center justify-between mb-2 text-sm">
                  <span className="text-gray-600 capitalize">{k.replace("_", " ")}</span>
                  <span className="font-semibold">{v} days</span>
                </div>
              ))}
            </div>
            <div className="bg-white rounded-xl p-5 shadow-sm border border-gray-100">
              <p className="text-sm font-semibold text-gray-700 mb-4">Leave by Department</p>
              {Object.entries(leave.byDept).map(([k, v]: any) => (
                <div key={k} className="flex items-center justify-between mb-2 text-sm">
                  <span className="text-gray-600">{k}</span>
                  <span className="font-semibold">{v} days</span>
                </div>
              ))}
              <p className="text-xs text-gray-400 mt-4">{leave.pending} pending requests</p>
            </div>
          </div>
        )}
      </div>
    </Layout>
  );
}
