import { useState, useEffect } from "react";
import { api } from "../lib/api";
import { Layout } from "../components/Layout";

const DEPARTMENTS = ["All", "Engineering", "Sales", "Marketing", "HR", "Finance", "Operations"];

const STATUS_STYLES: Record<string, string> = {
  active: "bg-green-100 text-green-700",
  remote: "bg-blue-100 text-blue-700",
  on_leave: "bg-amber-100 text-amber-700",
  inactive: "bg-gray-100 text-gray-500",
};

function initials(name: string) {
  return name.split(" ").map(n => n[0]).join("").slice(0, 2).toUpperCase();
}

interface Employee {
  id: string; name: string; email: string; role: string;
  department: string | null; position: string | null;
  phone: string | null; location: string | null;
  status: string; employeeId: string | null;
  joinDate: string | null; createdAt: string;
}

export function Employees() {
  const [employees, setEmployees] = useState<Employee[]>([]);
  const [dept, setDept] = useState("all");
  const [showModal, setShowModal] = useState(false);
  const [editing, setEditing] = useState<Employee | null>(null);
  const [form, setForm] = useState({ name: "", email: "", password: "", department: "", position: "", phone: "", location: "", status: "active", employeeId: "" });

  const fetchEmployees = () => {
    const params = dept !== "all" ? `?department=${dept}` : "";
    api.get(`/employees${params}`).then(setEmployees);
  };

  useEffect(() => { fetchEmployees(); }, [dept]);

  const openAdd = () => {
    setEditing(null);
    setForm({ name: "", email: "", password: "employee123", department: "", position: "", phone: "", location: "", status: "active", employeeId: "" });
    setShowModal(true);
  };

  const openEdit = (emp: Employee) => {
    setEditing(emp);
    setForm({
      name: emp.name, email: emp.email, password: "",
      department: emp.department || "", position: emp.position || "",
      phone: emp.phone || "", location: emp.location || "",
      status: emp.status, employeeId: emp.employeeId || "",
    });
    setShowModal(true);
  };

  const handleSave = async () => {
    if (editing) {
      const { password, ...rest } = form;
      await api.put(`/employees/${editing.id}`, rest);
    } else {
      await api.post("/employees", form);
    }
    setShowModal(false);
    fetchEmployees();
  };

  const handleDelete = async (id: string) => {
    if (!confirm("Delete this employee?")) return;
    await api.delete(`/employees/${id}`);
    fetchEmployees();
  };

  const handleExport = () => {
    const token = localStorage.getItem("token");
    window.open(`/api/employees/export?token=${token}`, "_blank");
  };

  const count = employees.length;

  return (
    <Layout>
      <div className="p-6 max-w-7xl mx-auto">
        <div className="flex items-center justify-between mb-6">
          <div>
            <h2 className="text-2xl font-bold text-gray-900">Employees</h2>
            <p className="text-sm text-gray-500">Manage your team of {count} employees</p>
          </div>
          <div className="flex gap-3">
            <button onClick={handleExport} className="px-4 py-2 text-sm border border-gray-300 rounded-lg text-gray-700 hover:bg-gray-50">Export</button>
            <button onClick={openAdd} className="px-4 py-2 text-sm bg-indigo-600 text-white rounded-lg hover:bg-indigo-700">+ Add Employee</button>
          </div>
        </div>

        <div className="flex gap-1 mb-6 bg-white p-1 rounded-lg border border-gray-200 w-fit">
          {DEPARTMENTS.map(d => (
            <button key={d} onClick={() => setDept(d === "All" ? "all" : d)}
              className={`px-4 py-1.5 text-sm rounded-md transition ${(dept === "all" && d === "All") || dept === d ? "bg-indigo-600 text-white" : "text-gray-600 hover:text-gray-900"}`}>
              {d}
            </button>
          ))}
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {employees.map(emp => (
            <div key={emp.id} className="bg-white rounded-xl p-5 border border-gray-100 shadow-sm hover:shadow-md transition cursor-pointer" onClick={() => openEdit(emp)}>
              <div className="flex items-start gap-4">
                <div className="w-10 h-10 rounded-full bg-indigo-100 text-indigo-600 flex items-center justify-center text-sm font-bold flex-shrink-0">
                  {initials(emp.name)}
                </div>
                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-2">
                    <p className="font-semibold text-gray-900 truncate">{emp.name}</p>
                    <span className={`text-xs px-2 py-0.5 rounded-full font-medium ${STATUS_STYLES[emp.status] || "bg-gray-100 text-gray-600"}`}>
                      {emp.status === "on_leave" ? "On Leave" : emp.status.charAt(0).toUpperCase() + emp.status.slice(1)}
                    </span>
                  </div>
                  <p className="text-sm text-gray-500 mt-0.5">{emp.position || "No role"}</p>
                  <p className="text-xs text-gray-400 mt-1 truncate">{emp.email}</p>
                  <div className="flex items-center gap-2 mt-2 text-xs text-gray-400">
                    {emp.location && <span>{emp.location}</span>}
                    {emp.department && <><span>·</span><span className="bg-gray-100 px-2 py-0.5 rounded">{emp.department}</span></>}
                  </div>
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>

      {showModal && (
        <div className="fixed inset-0 bg-black/40 flex items-center justify-center z-50" onClick={() => setShowModal(false)}>
          <div className="bg-white rounded-2xl p-6 w-full max-w-lg mx-4 shadow-xl" onClick={e => e.stopPropagation()}>
            <h3 className="text-lg font-bold text-gray-900 mb-4">{editing ? "Edit Employee" : "Add Employee"}</h3>
            <div className="space-y-3">
              {[
                { label: "Name", key: "name", required: true },
                { label: "Email", key: "email", type: "email", required: true },
                { label: "Password", key: "password", type: "password", required: !editing },
                { label: "Employee ID", key: "employeeId" },
              ].map(f => (
                <div key={f.key}>
                  <label className="block text-sm font-medium text-gray-700 mb-1">{f.label}</label>
                  <input type={f.type || "text"} required={f.required} value={(form as any)[f.key]}
                    onChange={e => setForm({ ...form, [f.key]: e.target.value })}
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg text-sm focus:ring-2 focus:ring-indigo-500 outline-none" />
                </div>
              ))}
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Department</label>
                  <select value={form.department} onChange={e => setForm({ ...form, department: e.target.value })}
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg text-sm focus:ring-2 focus:ring-indigo-500 outline-none">
                    <option value="">Select</option>
                    {DEPARTMENTS.filter(d => d !== "All").map(d => <option key={d} value={d}>{d}</option>)}
                  </select>
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Position</label>
                  <input type="text" value={form.position} onChange={e => setForm({ ...form, position: e.target.value })}
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg text-sm focus:ring-2 focus:ring-indigo-500 outline-none" />
                </div>
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Location</label>
                  <input type="text" value={form.location} onChange={e => setForm({ ...form, location: e.target.value })}
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg text-sm focus:ring-2 focus:ring-indigo-500 outline-none" />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Status</label>
                  <select value={form.status} onChange={e => setForm({ ...form, status: e.target.value })}
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg text-sm focus:ring-2 focus:ring-indigo-500 outline-none">
                    <option value="active">Active</option>
                    <option value="remote">Remote</option>
                    <option value="on_leave">On Leave</option>
                    <option value="inactive">Inactive</option>
                  </select>
                </div>
              </div>
            </div>
            <div className="flex justify-end gap-3 mt-6">
              {editing && <button onClick={() => handleDelete(editing.id)} className="px-4 py-2 text-sm text-red-600 hover:bg-red-50 rounded-lg">Delete</button>}
              <button onClick={() => setShowModal(false)} className="px-4 py-2 text-sm border border-gray-300 rounded-lg text-gray-700 hover:bg-gray-50">Cancel</button>
              <button onClick={handleSave} className="px-4 py-2 text-sm bg-indigo-600 text-white rounded-lg hover:bg-indigo-700">{editing ? "Save" : "Add"}</button>
            </div>
          </div>
        </div>
      )}
    </Layout>
  );
}
