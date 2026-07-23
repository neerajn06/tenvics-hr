import { useState, useEffect } from "react";
import { api } from "../lib/api";
import { Layout } from "../components/Layout";

const STATUS_STYLES: Record<string, string> = {
  pending: "bg-amber-100 text-amber-700",
  approved: "bg-green-100 text-green-700",
  rejected: "bg-red-100 text-red-700",
};

const BALANCE_NAMES: Record<string, string> = {
  annual: "Annual Leave", sick: "Sick Leave", personal: "Personal Leave", comp_off: "Comp Off",
};

function initials(name: string) { return name.split(" ").map(n => n[0]).join("").slice(0, 2).toUpperCase(); }

export function Leave() {
  const [stats, setStats] = useState({ pending: 0, approvedMonth: 0, rejected: 0, onLeaveToday: 0 });
  const [balances, setBalances] = useState<{ leaveType: string; total: number; used: number }[]>([]);
  const [totalRemaining, setTotalRemaining] = useState(0);
  const [requests, setRequests] = useState<any[]>([]);
  const [filter, setFilter] = useState("all");
  const [showModal, setShowModal] = useState(false);
  const [form, setForm] = useState({ leaveType: "annual", startDate: "", endDate: "", reason: "" });

  const fetch = () => {
    api.get("/leave/stats").then(setStats);
    api.get("/leave/balances").then(d => { setBalances(d.balances); setTotalRemaining(d.totalRemaining); });
    api.get(`/leave/requests?status=${filter}`).then(setRequests);
  };

  useEffect(() => { fetch(); }, [filter]);

  const handleSubmit = async () => {
    await api.post("/leave/requests", form);
    setShowModal(false); fetch();
  };

  const approve = async (id: string) => { await api.put(`/leave/requests/${id}/approve`, {}); fetch(); };
  const reject = async (id: string) => { await api.put(`/leave/requests/${id}/reject`, {}); fetch(); };

  const today = new Date().toLocaleDateString("en-US", { month: "short", day: "numeric", year: "numeric" });

  return (
    <Layout>
      <div className="p-6 max-w-7xl mx-auto">
        <div className="flex items-center justify-between mb-6">
          <div>
            <h2 className="text-2xl font-bold text-gray-900">Leave Management</h2>
            <p className="text-sm text-gray-500">Manage leave requests and track balances</p>
          </div>
          <button onClick={() => setShowModal(true)} className="px-4 py-2 text-sm bg-indigo-600 text-white rounded-lg hover:bg-indigo-700">+ New Request</button>
        </div>

        <div className="grid grid-cols-4 gap-4 mb-8">
          {[
            { label: "Pending", value: stats.pending, color: "text-amber-600" },
            { label: "Approved This Month", value: stats.approvedMonth, color: "text-green-600" },
            { label: "Rejected", value: stats.rejected, color: "text-red-600" },
            { label: "On Leave Today", value: stats.onLeaveToday, color: "text-blue-600" },
          ].map(c => (
            <div key={c.label} className="bg-white rounded-xl p-5 shadow-sm border border-gray-100">
              <p className="text-sm text-gray-500">{c.label}</p>
              <p className={`text-3xl font-bold mt-1 ${c.color}`}>{c.value}</p>
            </div>
          ))}
        </div>

        {balances.length > 0 && (
          <div className="bg-white rounded-xl p-5 shadow-sm border border-gray-100 mb-8">
            <p className="text-sm font-semibold text-gray-700 mb-3">My Leave Balance</p>
            <div className="grid grid-cols-4 gap-4 mb-3">
              {balances.map(b => (
                <div key={b.leaveType}>
                  <p className="text-xs text-gray-500">{BALANCE_NAMES[b.leaveType] || b.leaveType}</p>
                  <p className="text-lg font-bold text-gray-900">{b.used}/{b.total} used</p>
                  <div className="w-full bg-gray-100 rounded-full h-1.5 mt-1">
                    <div className="bg-indigo-500 h-1.5 rounded-full" style={{ width: `${b.total ? (b.used / b.total) * 100 : 0}%` }} />
                  </div>
                </div>
              ))}
            </div>
            <p className="text-sm text-gray-500">Total remaining <strong className="text-gray-900">{totalRemaining}</strong> days</p>
          </div>
        )}

        <div className="flex gap-1 mb-4 bg-white p-1 rounded-lg border border-gray-200 w-fit">
          {["all", "pending", "approved", "rejected"].map(f => (
            <button key={f} onClick={() => setFilter(f)}
              className={`px-4 py-1.5 text-sm rounded-md capitalize transition ${filter === f ? "bg-indigo-600 text-white" : "text-gray-600 hover:text-gray-900"}`}>{f}</button>
          ))}
        </div>

        <div className="space-y-3">
          {requests.map(r => (
            <div key={r.id} className="bg-white rounded-xl p-4 border border-gray-100 shadow-sm flex items-center justify-between">
              <div className="flex items-center gap-4">
                <div className="w-10 h-10 rounded-full bg-indigo-100 text-indigo-600 flex items-center justify-center text-sm font-bold">{initials(r.user.name)}</div>
                <div>
                  <div className="flex items-center gap-2">
                    <p className="font-semibold text-gray-900">{r.user.name}</p>
                    <span className="text-xs text-gray-400">{r.user.department}</span>
                  </div>
                  <p className="text-sm text-gray-500">{r.leaveType} · {new Date(r.startDate).toLocaleDateString("en-US", { month: "short", day: "numeric" })} — {new Date(r.endDate).toLocaleDateString("en-US", { month: "short", day: "numeric" })} · {r.duration}d</p>
                </div>
              </div>
              <div className="flex items-center gap-3">
                <span className={`text-xs px-2 py-1 rounded-full font-medium ${STATUS_STYLES[r.status]}`}>{r.status.charAt(0).toUpperCase() + r.status.slice(1)}</span>
                {r.status === "pending" && (
                  <div className="flex gap-2">
                    <button onClick={() => reject(r.id)} className="text-xs px-3 py-1 border border-red-200 text-red-600 rounded-lg hover:bg-red-50">Reject</button>
                    <button onClick={() => approve(r.id)} className="text-xs px-3 py-1 bg-green-600 text-white rounded-lg hover:bg-green-700">Approve</button>
                  </div>
                )}
              </div>
            </div>
          ))}
        </div>
      </div>

      {showModal && (
        <div className="fixed inset-0 bg-black/40 flex items-center justify-center z-50" onClick={() => setShowModal(false)}>
          <div className="bg-white rounded-2xl p-6 w-full max-w-md mx-4 shadow-xl" onClick={e => e.stopPropagation()}>
            <h3 className="text-lg font-bold text-gray-900 mb-4">New Leave Request</h3>
            <div className="space-y-3">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Leave Type</label>
                <select value={form.leaveType} onChange={e => setForm({ ...form, leaveType: e.target.value })}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg text-sm outline-none focus:ring-2 focus:ring-indigo-500">
                  <option value="annual">Annual Leave</option>
                  <option value="sick">Sick Leave</option>
                  <option value="personal">Personal Leave</option>
                  <option value="comp_off">Comp Off</option>
                  <option value="maternity">Maternity Leave</option>
                </select>
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Start Date</label>
                  <input type="date" value={form.startDate} onChange={e => setForm({ ...form, startDate: e.target.value })}
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg text-sm outline-none focus:ring-2 focus:ring-indigo-500" />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">End Date</label>
                  <input type="date" value={form.endDate} onChange={e => setForm({ ...form, endDate: e.target.value })}
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg text-sm outline-none focus:ring-2 focus:ring-indigo-500" />
                </div>
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Reason</label>
                <textarea value={form.reason} onChange={e => setForm({ ...form, reason: e.target.value })} rows={3}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg text-sm outline-none focus:ring-2 focus:ring-indigo-500" />
              </div>
            </div>
            <div className="flex justify-end gap-3 mt-6">
              <button onClick={() => setShowModal(false)} className="px-4 py-2 text-sm border border-gray-300 rounded-lg text-gray-700">Cancel</button>
              <button onClick={handleSubmit} className="px-4 py-2 text-sm bg-indigo-600 text-white rounded-lg hover:bg-indigo-700">Submit</button>
            </div>
          </div>
        </div>
      )}
    </Layout>
  );
}
