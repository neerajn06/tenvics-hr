import { useState, useEffect } from "react";
import { api } from "../lib/api";
import { Layout } from "../components/Layout";

const PRIORITY_COLORS: Record<string, string> = {
  low: "bg-gray-100 text-gray-600", medium: "bg-blue-100 text-blue-700",
  high: "bg-red-100 text-red-700", critical: "bg-purple-100 text-purple-700",
};
const STATUS_COLORS: Record<string, string> = {
  open: "bg-red-100 text-red-700", in_progress: "bg-blue-100 text-blue-700",
  resolved: "bg-green-100 text-green-700", closed: "bg-gray-100 text-gray-500",
};

function initials(name: string) { return name.split(" ").map(n => n[0]).join("").slice(0, 2).toUpperCase(); }

export function Tickets() {
  const [data, setData] = useState<any[]>([]);
  const [stats, setStats] = useState<any>(null);
  const [showModal, setShowModal] = useState(false);
  const [filter, setFilter] = useState("all");
  const [form, setForm] = useState({ subject: "", description: "", priority: "medium" });

  const fetch = () => { api.get(`/tickets?status=${filter}`).then(setData); api.get("/tickets/stats").then(setStats); };
  useEffect(() => { fetch(); }, [filter]);

  const handleCreate = async () => { await api.post("/tickets", form); setShowModal(false); fetch(); };
  const updateStatus = async (id: string, status: string) => { await api.put(`/tickets/${id}`, { status }); fetch(); };

  return (
    <Layout>
      <div className="p-6 max-w-7xl mx-auto">
        <div className="flex items-center justify-between mb-6">
          <div>
            <h2 className="text-2xl font-bold text-gray-900">Helpdesk</h2>
            <p className="text-sm text-gray-500">Support tickets and requests</p>
          </div>
          <button onClick={() => setShowModal(true)} className="px-4 py-2 text-sm bg-brand-navy text-white rounded-lg">+ New Ticket</button>
        </div>

        {stats && <div className="grid grid-cols-4 gap-4 mb-6">
          {[
            { label: "Open", value: stats.open, color: "text-red-600" },
            { label: "In Progress", value: stats.inProgress, color: "text-blue-600" },
            { label: "Resolved", value: stats.resolved, color: "text-green-600" },
            { label: "Total", value: stats.total, color: "text-gray-900" },
          ].map(c => (
            <div key={c.label} className="bg-white rounded-xl p-5 shadow-sm border border-gray-100">
              <p className="text-sm text-gray-500">{c.label}</p>
              <p className={`text-2xl font-bold mt-1 ${c.color}`}>{c.value}</p>
            </div>
          ))}
        </div>}

        <div className="flex gap-1 mb-4 bg-white p-1 rounded-lg border border-gray-200 w-fit">
          {["all", "open", "in_progress", "resolved", "closed"].map(f => (
            <button key={f} onClick={() => setFilter(f)}
              className={`px-4 py-1.5 text-sm rounded-md capitalize ${filter === f ? "bg-brand-navy text-white" : "text-gray-600 hover:text-gray-900"}`}>
              {f.replace("_", " ")}
            </button>
          ))}
        </div>

        <div className="space-y-3">
          {data.map(t => (
            <div key={t.id} className="bg-white rounded-xl p-4 border border-gray-100 shadow-sm">
              <div className="flex items-center justify-between mb-2">
                <div className="flex items-center gap-3">
                  <div className="w-8 h-8 rounded-full bg-accent-100 text-brand-navy flex items-center justify-center text-xs font-bold">{initials(t.user.name)}</div>
                  <div>
                    <p className="font-semibold text-gray-900">{t.subject}</p>
                    <p className="text-xs text-gray-400">{t.user.name} · {t.user.department} · {new Date(t.createdAt).toLocaleDateString()}</p>
                  </div>
                </div>
                <div className="flex items-center gap-2">
                  <span className={`text-xs px-2 py-0.5 rounded-full font-medium ${PRIORITY_COLORS[t.priority]}`}>{t.priority}</span>
                  <select value={t.status} onChange={e => updateStatus(t.id, e.target.value)}
                    className={`text-xs px-2 py-1 rounded-full font-medium border-0 ${STATUS_COLORS[t.status] || "bg-gray-100"}`}>
                    <option value="open">Open</option><option value="in_progress">In Progress</option>
                    <option value="resolved">Resolved</option><option value="closed">Closed</option>
                  </select>
                </div>
              </div>
              {t.description && <p className="text-sm text-gray-600 ml-11">{t.description}</p>}
            </div>
          ))}
          {data.length === 0 && <p className="text-center text-gray-400 py-8">No tickets found.</p>}
        </div>
      </div>

      {showModal && <div className="fixed inset-0 bg-black/40 flex items-center justify-center z-50" onClick={() => setShowModal(false)}>
        <div className="bg-white rounded-2xl p-6 w-full max-w-md mx-4 shadow-xl" onClick={e => e.stopPropagation()}>
          <h3 className="text-lg font-bold text-gray-900 mb-4">New Ticket</h3>
          <div className="space-y-3">
            <input placeholder="Subject" value={form.subject} onChange={e => setForm({ ...form, subject: e.target.value })} className="w-full px-3 py-2 border rounded-lg text-sm" />
            <textarea placeholder="Describe your issue..." value={form.description} onChange={e => setForm({ ...form, description: e.target.value })} rows={3} className="w-full px-3 py-2 border rounded-lg text-sm" />
            <select value={form.priority} onChange={e => setForm({ ...form, priority: e.target.value })} className="w-full px-3 py-2 border rounded-lg text-sm">
              <option value="low">Low</option><option value="medium">Medium</option><option value="high">High</option><option value="critical">Critical</option>
            </select>
          </div>
          <div className="flex justify-end gap-3 mt-6">
            <button onClick={() => setShowModal(false)} className="px-4 py-2 text-sm border rounded-lg text-gray-700">Cancel</button>
            <button onClick={handleCreate} className="px-4 py-2 text-sm bg-brand-navy text-white rounded-lg">Submit</button>
          </div>
        </div>
      </div>}
    </Layout>
  );
}
