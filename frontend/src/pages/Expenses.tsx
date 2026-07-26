import { useState, useEffect } from "react";
import { api } from "../lib/api";
import { Layout } from "../components/Layout";

const CATEGORIES = ["Travel", "Office Supplies", "Software", "Food & Dining", "Equipment", "Transportation", "Utilities", "Other"];
const STATUS_STYLES: Record<string, string> = { pending: "bg-amber-100 text-amber-700", approved: "bg-green-100 text-green-700", rejected: "bg-red-100 text-red-700" };

export function Expenses() {
  const [data, setData] = useState<any>(null);
  const [showModal, setShowModal] = useState(false);
  const [form, setForm] = useState({ amount: "", category: "Travel", description: "", date: "" });
  const [filter, setFilter] = useState("all");

  const fetch = () => { api.get(`/expenses?status=${filter}`).then(setData); };
  useEffect(() => { fetch(); }, [filter]);

  const handleSubmit = async () => { await api.post("/expenses", form); setShowModal(false); fetch(); };
  const approve = async (id: string) => { await api.put(`/expenses/${id}/approve`, {}); fetch(); };
  const reject = async (id: string) => { await api.put(`/expenses/${id}/reject`, {}); fetch(); };
  const handleDelete = async (id: string) => { if (confirm("Delete this expense?")) { await api.delete(`/expenses/${id}`); fetch(); } };

  return (
    <Layout>
      <div className="p-6 max-w-7xl mx-auto">
        <div className="flex items-center justify-between mb-6">
          <div>
            <h2 className="text-2xl font-bold text-gray-900">Expenses</h2>
            <p className="text-sm text-gray-500">{data?.count || 0} records</p>
          </div>
          <button onClick={() => setShowModal(true)} className="px-4 py-2 text-sm bg-brand-navy text-white rounded-lg hover:bg-brand-600">+ New Expense</button>
        </div>

        {data && <div className="grid grid-cols-3 gap-4 mb-8">
          <div className="bg-white rounded-xl p-5 shadow-sm border border-gray-100"><p className="text-sm text-gray-500">Pending Total</p><p className="text-2xl font-bold text-amber-600">₹{data.totalPending.toLocaleString()}</p></div>
          <div className="bg-white rounded-xl p-5 shadow-sm border border-gray-100"><p className="text-sm text-gray-500">Approved Total</p><p className="text-2xl font-bold text-green-600">₹{data.totalApproved.toLocaleString()}</p></div>
          <div className="bg-white rounded-xl p-5 shadow-sm border border-gray-100"><p className="text-sm text-gray-500">Rejected Total</p><p className="text-2xl font-bold text-red-600">₹{data.totalRejected.toLocaleString()}</p></div>
        </div>}

        <div className="flex gap-1 mb-4 bg-white p-1 rounded-lg border border-gray-200 w-fit">
          {["all", "pending", "approved", "rejected"].map(f => (
            <button key={f} onClick={() => setFilter(f)} className={`px-4 py-1.5 text-sm rounded-md capitalize transition ${filter === f ? "bg-brand-navy text-white" : "text-gray-600 hover:text-gray-900"}`}>{f}</button>
          ))}
        </div>

        <div className="space-y-3">
          {data?.expenses.map((e: any) => (
            <div key={e.id} className="bg-white rounded-xl p-4 border border-gray-100 shadow-sm flex items-center justify-between">
              <div className="flex items-center gap-4">
                <div className="w-10 h-10 rounded-full bg-accent-100 text-brand-navy flex items-center justify-center text-sm font-bold">{e.category[0]}</div>
                <div>
                  <p className="font-semibold text-gray-900">₹{e.amount.toLocaleString()} <span className="text-sm font-normal text-gray-500">· {e.category}</span></p>
                  <p className="text-sm text-gray-500">{e.description || "No description"} · {e.user?.name} · {new Date(e.date).toLocaleDateString()}</p>
                </div>
              </div>
              <div className="flex items-center gap-3">
                <span className={`text-xs px-2 py-1 rounded-full font-medium ${STATUS_STYLES[e.status]}`}>{e.status}</span>
                {e.status === "pending" && <><button onClick={() => reject(e.id)} className="text-xs px-3 py-1 border border-red-200 text-red-600 rounded-lg">Reject</button><button onClick={() => approve(e.id)} className="text-xs px-3 py-1 bg-green-600 text-white rounded-lg">Approve</button></>}
                <button onClick={() => handleDelete(e.id)} className="text-xs text-gray-400 hover:text-red-500">✕</button>
              </div>
            </div>
          ))}
        </div>
      </div>

      {showModal && <div className="fixed inset-0 bg-black/40 flex items-center justify-center z-50" onClick={() => setShowModal(false)}>
        <div className="bg-white rounded-2xl p-6 w-full max-w-md mx-4 shadow-xl" onClick={e => e.stopPropagation()}>
          <h3 className="text-lg font-bold text-gray-900 mb-4">New Expense</h3>
          <div className="space-y-3">
            <div><label className="block text-sm font-medium text-gray-700 mb-1">Amount (₹)</label><input type="number" required value={form.amount} onChange={e => setForm({ ...form, amount: e.target.value })} className="w-full px-3 py-2 border rounded-lg text-sm outline-none focus:ring-2 focus:ring-accent-500" /></div>
            <div><label className="block text-sm font-medium text-gray-700 mb-1">Category</label><select value={form.category} onChange={e => setForm({ ...form, category: e.target.value })} className="w-full px-3 py-2 border rounded-lg text-sm outline-none focus:ring-2 focus:ring-accent-500">{CATEGORIES.map(c => <option key={c} value={c}>{c}</option>)}</select></div>
            <div><label className="block text-sm font-medium text-gray-700 mb-1">Description</label><textarea value={form.description} onChange={e => setForm({ ...form, description: e.target.value })} rows={2} className="w-full px-3 py-2 border rounded-lg text-sm outline-none focus:ring-2 focus:ring-accent-500" /></div>
            <div><label className="block text-sm font-medium text-gray-700 mb-1">Date</label><input type="date" value={form.date} onChange={e => setForm({ ...form, date: e.target.value })} className="w-full px-3 py-2 border rounded-lg text-sm outline-none focus:ring-2 focus:ring-accent-500" /></div>
          </div>
          <div className="flex justify-end gap-3 mt-6">
            <button onClick={() => setShowModal(false)} className="px-4 py-2 text-sm border rounded-lg text-gray-700">Cancel</button>
            <button onClick={handleSubmit} className="px-4 py-2 text-sm bg-brand-navy text-white rounded-lg">Submit</button>
          </div>
        </div>
      </div>}
    </Layout>
  );
}
