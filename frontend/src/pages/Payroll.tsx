import { useState, useEffect } from "react";
import { BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer } from "recharts";
import { api } from "../lib/api";
import { Layout } from "../components/Layout";

export function Payroll() {
  const [data, setData] = useState<any>(null);
  const [showModal, setShowModal] = useState(false);
  const [form, setForm] = useState({ userId: "", period: "", grossPay: "", netPay: "", deductions: "0" });
  const [employees, setEmployees] = useState<any[]>([]);

  const fetch = () => {
    api.get("/payroll/summary").then(setData);
    api.get("/employees").then(setEmployees);
  };

  useEffect(() => { fetch(); }, []);

  const handleCreate = async () => {
    await api.post("/payroll/records", { ...form, grossPay: parseFloat(form.grossPay), netPay: parseFloat(form.netPay), deductions: parseFloat(form.deductions) });
    setShowModal(false); fetch();
  };

  if (!data) return <Layout><div className="p-8 text-gray-400">Loading...</div></Layout>;

  const chartData = data.records.slice(0, 10).reverse().map((r: any) => ({
    name: r.user.name.split(" ")[0], Gross: r.grossPay, Net: r.netPay,
  }));

  return (
    <Layout>
      <div className="p-6 max-w-7xl mx-auto">
        <div className="flex items-center justify-between mb-6">
          <div>
            <h2 className="text-2xl font-bold text-gray-900">Payroll</h2>
            <p className="text-sm text-gray-500">{data.count} payroll records</p>
          </div>
          <button onClick={() => setShowModal(true)} className="px-4 py-2 text-sm bg-indigo-600 text-white rounded-lg">+ Add Record</button>
        </div>

        <div className="grid grid-cols-3 gap-4 mb-8">
          {[
            { label: "Total Gross Pay", value: `₹${(data.totalGross / 100000).toFixed(1)}L`, color: "text-indigo-600" },
            { label: "Total Net Pay", value: `₹${(data.totalNet / 100000).toFixed(1)}L`, color: "text-green-600" },
            { label: "Total Deductions", value: `₹${(data.totalDeductions / 100000).toFixed(1)}L`, color: "text-red-600" },
          ].map(c => (
            <div key={c.label} className="bg-white rounded-xl p-5 shadow-sm border border-gray-100">
              <p className="text-sm text-gray-500">{c.label}</p>
              <p className={`text-2xl font-bold mt-1 ${c.color}`}>{c.value}</p>
            </div>
          ))}
        </div>

        {chartData.length > 0 && (
          <div className="bg-white rounded-xl p-5 shadow-sm border border-gray-100 mb-8">
            <p className="text-sm font-semibold text-gray-700 mb-4">Payroll Overview (Gross vs Net)</p>
            <ResponsiveContainer width="100%" height={250}>
              <BarChart data={chartData}>
                <XAxis dataKey="name" fontSize={12} />
                <YAxis fontSize={12} />
                <Tooltip />
                <Bar dataKey="Gross" fill="#6366f1" radius={[4, 4, 0, 0]} />
                <Bar dataKey="Net" fill="#22c55e" radius={[4, 4, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        )}

        <div className="bg-white rounded-xl shadow-sm border border-gray-100 overflow-hidden">
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b border-gray-100 text-left text-gray-500 text-xs">
                <th className="p-3 pl-5 font-medium">Employee</th>
                <th className="p-3 font-medium">Period</th>
                <th className="p-3 font-medium">Gross</th>
                <th className="p-3 font-medium">Deductions</th>
                <th className="p-3 pr-5 font-medium">Net Pay</th>
              </tr>
            </thead>
            <tbody>
              {data.records.map((r: any) => (
                <tr key={r.id} className="border-b border-gray-50">
                  <td className="p-3 pl-5 font-medium text-gray-900">{r.user.name}</td>
                  <td className="p-3 text-gray-500">{r.period}</td>
                  <td className="p-3 text-gray-700">₹{r.grossPay.toLocaleString()}</td>
                  <td className="p-3 text-red-600">₹{(r.deductions || 0).toLocaleString()}</td>
                  <td className="p-3 pr-5 font-medium text-green-600">₹{r.netPay.toLocaleString()}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {showModal && (
        <div className="fixed inset-0 bg-black/40 flex items-center justify-center z-50" onClick={() => setShowModal(false)}>
          <div className="bg-white rounded-2xl p-6 w-full max-w-md mx-4 shadow-xl" onClick={e => e.stopPropagation()}>
            <h3 className="text-lg font-bold mb-4">Add Payroll Record</h3>
            <div className="space-y-3">
              <select value={form.userId} onChange={e => setForm({ ...form, userId: e.target.value })} className="w-full px-3 py-2 border rounded-lg text-sm">
                <option value="">Select employee</option>
                {employees.map((e: any) => <option key={e.id} value={e.id}>{e.name}</option>)}
              </select>
              <input placeholder="Period (e.g. Jul 2026)" value={form.period} onChange={e => setForm({ ...form, period: e.target.value })} className="w-full px-3 py-2 border rounded-lg text-sm" />
              <input type="number" placeholder="Gross Pay" value={form.grossPay} onChange={e => setForm({ ...form, grossPay: e.target.value })} className="w-full px-3 py-2 border rounded-lg text-sm" />
              <input type="number" placeholder="Deductions" value={form.deductions} onChange={e => setForm({ ...form, deductions: e.target.value })} className="w-full px-3 py-2 border rounded-lg text-sm" />
              <input type="number" placeholder="Net Pay" value={form.netPay} onChange={e => setForm({ ...form, netPay: e.target.value })} className="w-full px-3 py-2 border rounded-lg text-sm" />
            </div>
            <div className="flex justify-end gap-3 mt-6">
              <button onClick={() => setShowModal(false)} className="px-4 py-2 text-sm border rounded-lg">Cancel</button>
              <button onClick={handleCreate} className="px-4 py-2 text-sm bg-indigo-600 text-white rounded-lg">Save</button>
            </div>
          </div>
        </div>
      )}
    </Layout>
  );
}
