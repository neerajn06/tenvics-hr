import { useState, useEffect } from "react";
import { api } from "../lib/api";
import { Layout } from "../components/Layout";

const STATUS_STYLES: Record<string, string> = {
  available: "bg-green-100 text-green-700", assigned: "bg-blue-100 text-blue-700",
  maintenance: "bg-amber-100 text-amber-700", retired: "bg-gray-100 text-gray-500",
};

const ASSET_TYPES = ["Laptop", "Monitor", "Keyboard", "Mouse", "Phone", "Tablet", "Furniture", "Accessory", "Software", "Other"];

export function Assets() {
  const [data, setData] = useState<any>(null);
  const [showModal, setShowModal] = useState(false);
  const [editing, setEditing] = useState<any>(null);
  const [filter, setFilter] = useState("all");
  const [form, setForm] = useState({ name: "", type: "Laptop", serial: "", status: "available", assignedTo: "", cost: "", purchaseDate: "", notes: "" });

  const fetch = () => { api.get(`/assets?status=${filter}`).then(setData); };
  useEffect(() => { fetch(); }, [filter]);

  const openAdd = () => { setEditing(null); setForm({ name: "", type: "Laptop", serial: "", status: "available", assignedTo: "", cost: "", purchaseDate: "", notes: "" }); setShowModal(true); };
  const openEdit = (a: any) => { setEditing(a); setForm({ name: a.name, type: a.type, serial: a.serial || "", status: a.status, assignedTo: a.assignedTo || "", cost: a.cost?.toString() || "", purchaseDate: a.purchaseDate ? a.purchaseDate.split("T")[0] : "", notes: a.notes || "" }); setShowModal(true); };
  const handleSave = async () => {
    if (editing) { await api.put(`/assets/${editing.id}`, form); } else { await api.post("/assets", form); }
    setShowModal(false); fetch();
  };
  const handleDelete = async (id: string) => { if (confirm("Delete this asset?")) { await api.delete(`/assets/${id}`); fetch(); } };

  return (
    <Layout>
      <div className="p-6 max-w-7xl mx-auto">
        <div className="flex items-center justify-between mb-6">
          <div>
            <h2 className="text-2xl font-bold text-gray-900">Assets</h2>
            <p className="text-sm text-gray-500">{data?.count || 0} assets tracked</p>
          </div>
          <button onClick={openAdd} className="px-4 py-2 text-sm bg-brand-navy text-white rounded-lg">+ Add Asset</button>
        </div>

        {data && <div className="grid grid-cols-4 gap-4 mb-6">
          <div className="bg-white rounded-xl p-5 shadow-sm border border-gray-100"><p className="text-sm text-gray-500">Available</p><p className="text-2xl font-bold text-green-600">{data.available}</p></div>
          <div className="bg-white rounded-xl p-5 shadow-sm border border-gray-100"><p className="text-sm text-gray-500">Assigned</p><p className="text-2xl font-bold text-blue-600">{data.assigned}</p></div>
          <div className="bg-white rounded-xl p-5 shadow-sm border border-gray-100"><p className="text-sm text-gray-500">Maintenance</p><p className="text-2xl font-bold text-amber-600">{data.maintenance}</p></div>
          <div className="bg-white rounded-xl p-5 shadow-sm border border-gray-100"><p className="text-sm text-gray-500">Total Cost</p><p className="text-2xl font-bold text-brand-navy">₹{data.totalCost.toLocaleString()}</p></div>
        </div>}

        <div className="flex gap-1 mb-4 bg-white p-1 rounded-lg border border-gray-200 w-fit">
          {["all", "available", "assigned", "maintenance", "retired"].map(f => (
            <button key={f} onClick={() => setFilter(f)} className={`px-4 py-1.5 text-sm rounded-md capitalize ${filter === f ? "bg-brand-navy text-white" : "text-gray-600"}`}>{f}</button>
          ))}
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {data?.assets.map((a: any) => (
            <div key={a.id} className="bg-white rounded-xl p-5 border border-gray-100 shadow-sm hover:shadow-md transition cursor-pointer" onClick={() => openEdit(a)}>
              <div className="flex items-start justify-between mb-3">
                <div>
                  <p className="font-semibold text-gray-900">{a.name}</p>
                  <p className="text-sm text-gray-500">{a.type}{a.serial ? ` · ${a.serial}` : ""}</p>
                </div>
                <span className={`text-xs px-2 py-0.5 rounded-full font-medium ${STATUS_STYLES[a.status]}`}>{a.status}</span>
              </div>
              <div className="flex items-center gap-3 text-xs text-gray-400">
                {a.assignedTo && <span>Assigned to: {a.assignedTo}</span>}
                {a.cost && <span>₹{a.cost.toLocaleString()}</span>}
              </div>
            </div>
          ))}
        </div>
      </div>

      {showModal && <div className="fixed inset-0 bg-black/40 flex items-center justify-center z-50" onClick={() => setShowModal(false)}>
        <div className="bg-white rounded-2xl p-6 w-full max-w-lg mx-4 shadow-xl" onClick={e => e.stopPropagation()}>
          <h3 className="text-lg font-bold text-gray-900 mb-4">{editing ? "Edit Asset" : "Add Asset"}</h3>
          <div className="space-y-3">
            <input placeholder="Asset Name" value={form.name} onChange={e => setForm({ ...form, name: e.target.value })} className="w-full px-3 py-2 border rounded-lg text-sm" />
            <div className="grid grid-cols-2 gap-3">
              <select value={form.type} onChange={e => setForm({ ...form, type: e.target.value })} className="px-3 py-2 border rounded-lg text-sm">{ASSET_TYPES.map(t => <option key={t} value={t}>{t}</option>)}</select>
              <input placeholder="Serial Number" value={form.serial} onChange={e => setForm({ ...form, serial: e.target.value })} className="px-3 py-2 border rounded-lg text-sm" />
            </div>
            <div className="grid grid-cols-2 gap-3">
              <select value={form.status} onChange={e => setForm({ ...form, status: e.target.value })} className="px-3 py-2 border rounded-lg text-sm">
                <option value="available">Available</option><option value="assigned">Assigned</option><option value="maintenance">Maintenance</option><option value="retired">Retired</option>
              </select>
              <input placeholder="Cost (₹)" type="number" value={form.cost} onChange={e => setForm({ ...form, cost: e.target.value })} className="px-3 py-2 border rounded-lg text-sm" />
            </div>
            <div className="grid grid-cols-2 gap-3">
              <input placeholder="Assigned To" value={form.assignedTo} onChange={e => setForm({ ...form, assignedTo: e.target.value })} className="px-3 py-2 border rounded-lg text-sm" />
              <input type="date" value={form.purchaseDate} onChange={e => setForm({ ...form, purchaseDate: e.target.value })} className="px-3 py-2 border rounded-lg text-sm" />
            </div>
            <textarea placeholder="Notes" value={form.notes} onChange={e => setForm({ ...form, notes: e.target.value })} rows={2} className="w-full px-3 py-2 border rounded-lg text-sm" />
          </div>
          <div className="flex justify-end gap-3 mt-6">
            {editing && <button onClick={() => handleDelete(editing.id)} className="px-4 py-2 text-sm text-red-600 hover:bg-red-50 rounded-lg">Delete</button>}
            <button onClick={() => setShowModal(false)} className="px-4 py-2 text-sm border rounded-lg text-gray-700">Cancel</button>
            <button onClick={handleSave} className="px-4 py-2 text-sm bg-brand-navy text-white rounded-lg">{editing ? "Save" : "Add"}</button>
          </div>
        </div>
      </div>}
    </Layout>
  );
}
