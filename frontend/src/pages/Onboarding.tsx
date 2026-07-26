import { useState, useEffect } from "react";
import { api } from "../lib/api";
import { Layout } from "../components/Layout";

const DEFAULT_TASKS = ["Welcome email sent", "Workstation setup", "Email & tools access", "HR documents signed", "Team introduction", "Training plan created", "Benefits enrollment", "First week review"];

function initials(name: string) { return name.split(" ").map(n => n[0]).join("").slice(0, 2).toUpperCase(); }

export function Onboarding() {
  const [data, setData] = useState<any[]>([]);
  const [stats, setStats] = useState<any>(null);
  const [employees, setEmployees] = useState<any[]>([]);
  const [showModal, setShowModal] = useState(false);
  const [form, setForm] = useState({ userId: "", startDate: "" });
  const [expandedId, setExpandedId] = useState<string | null>(null);

  const fetch = () => { api.get("/onboarding").then(setData); api.get("/onboarding/stats").then(setStats); api.get("/employees").then(setEmployees); };
  useEffect(() => { fetch(); }, []);

  const handleCreate = async () => {
    await api.post("/onboarding", { ...form, tasks: DEFAULT_TASKS });
    setShowModal(false); fetch();
  };

  const updateProgress = async (id: string, progress: number) => {
    const status = progress >= 100 ? "completed" : progress > 0 ? "in_progress" : "pending";
    await api.put(`/onboarding/${id}`, { progress, status });
    fetch();
  };

  const toggleTask = (tasks: string[], index: number): string[] => {
    const updated = [...tasks];
    updated[index] = updated[index].startsWith("✓ ") ? updated[index].replace("✓ ", "") : "✓ " + updated[index];
    return updated;
  };

  return (
    <Layout>
      <div className="p-6 max-w-7xl mx-auto">
        <div className="flex items-center justify-between mb-6">
          <div>
            <h2 className="text-2xl font-bold text-gray-900">Onboarding</h2>
            <p className="text-sm text-gray-500">New employee onboarding checklists</p>
          </div>
          <button onClick={() => setShowModal(true)} className="px-4 py-2 text-sm bg-brand-navy text-white rounded-lg">+ New Onboarding</button>
        </div>

        {stats && <div className="grid grid-cols-4 gap-4 mb-6">
          {[
            { label: "Total", value: stats.total, color: "text-gray-900" },
            { label: "Pending", value: stats.pending, color: "text-amber-600" },
            { label: "In Progress", value: stats.inProgress, color: "text-blue-600" },
            { label: "Completed", value: stats.completed, color: "text-green-600" },
          ].map(c => (
            <div key={c.label} className="bg-white rounded-xl p-5 shadow-sm border border-gray-100">
              <p className="text-sm text-gray-500">{c.label}</p>
              <p className={`text-2xl font-bold mt-1 ${c.color}`}>{c.value}</p>
            </div>
          ))}
        </div>}

        <div className="space-y-4">
          {data.map(r => {
            const tasks: string[] = typeof r.tasks === "string" ? JSON.parse(r.tasks) : r.tasks || [];
            const checked = tasks.filter((t: string) => t.startsWith("✓ ")).length;
            const progress = tasks.length > 0 ? Math.round((checked / tasks.length) * 100) : 0;

            return <div key={r.id} className="bg-white rounded-xl border border-gray-100 shadow-sm overflow-hidden">
              <div className="p-4 flex items-center justify-between cursor-pointer" onClick={() => setExpandedId(expandedId === r.id ? null : r.id)}>
                <div className="flex items-center gap-4">
                  <div className="w-10 h-10 rounded-full bg-accent-100 text-brand-navy flex items-center justify-center text-sm font-bold">{initials(r.user.name)}</div>
                  <div>
                    <p className="font-semibold text-gray-900">{r.user.name}</p>
                    <p className="text-sm text-gray-500">{r.user.position} · {r.user.department}</p>
                  </div>
                </div>
                <div className="flex items-center gap-4">
                  <div className="w-32"><div className="bg-gray-100 rounded-full h-2"><div className="bg-accent-500 h-2 rounded-full" style={{ width: `${Math.round(progress)}%` }} /></div></div>
                  <span className="text-sm font-semibold text-gray-700 w-12">{Math.round(progress)}%</span>
                  <span className={`text-xs px-2 py-1 rounded-full font-medium ${r.status === "completed" ? "bg-green-100 text-green-700" : r.status === "in_progress" ? "bg-blue-100 text-blue-700" : "bg-amber-100 text-amber-700"}`}>{r.status?.replace("_", " ")}</span>
                </div>
              </div>
              {expandedId === r.id && <div className="px-4 pb-4 border-t border-gray-50 pt-3">
                <p className="text-xs text-gray-400 mb-2">Started {new Date(r.startDate).toLocaleDateString()}</p>
                <div className="space-y-1.5">
                  {tasks.map((t: string, i: number) => (
                    <label key={i} className="flex items-center gap-2 text-sm cursor-pointer">
                      <input type="checkbox" checked={t.startsWith("✓ ")} onChange={() => { const newTasks = toggleTask(tasks, i); updateProgress(r.id, Math.round(((checked + (t.startsWith("✓ ") ? -1 : 1)) / tasks.length) * 100)); }}
                        className="rounded border-gray-300 text-accent-500 focus:ring-accent-500" />
                      <span className={t.startsWith("✓ ") ? "line-through text-gray-400" : "text-gray-700"}>{t.replace("✓ ", "")}</span>
                    </label>
                  ))}
                </div>
              </div>}
            </div>;
          })}
          {data.length === 0 && <p className="text-center text-gray-400 py-8">No onboarding records yet.</p>}
        </div>
      </div>

      {showModal && <div className="fixed inset-0 bg-black/40 flex items-center justify-center z-50" onClick={() => setShowModal(false)}>
        <div className="bg-white rounded-2xl p-6 w-full max-w-md mx-4 shadow-xl" onClick={e => e.stopPropagation()}>
          <h3 className="text-lg font-bold text-gray-900 mb-4">New Onboarding</h3>
          <div className="space-y-3">
            <select value={form.userId} onChange={e => setForm({ ...form, userId: e.target.value })} className="w-full px-3 py-2 border rounded-lg text-sm">
              <option value="">Select employee</option>
              {employees.filter((e: any) => e.status === "active" || e.status === "remote").map((e: any) => <option key={e.id} value={e.id}>{e.name}</option>)}
            </select>
            <input type="date" value={form.startDate} onChange={e => setForm({ ...form, startDate: e.target.value })} className="w-full px-3 py-2 border rounded-lg text-sm" />
          </div>
          <div className="flex justify-end gap-3 mt-6">
            <button onClick={() => setShowModal(false)} className="px-4 py-2 text-sm border rounded-lg text-gray-700">Cancel</button>
            <button onClick={handleCreate} className="px-4 py-2 text-sm bg-brand-navy text-white rounded-lg">Create</button>
          </div>
        </div>
      </div>}
    </Layout>
  );
}
