import { useState, useEffect } from "react";
import { api } from "../lib/api";
import { Layout } from "../components/Layout";

const STAGES = ["applied", "screening", "interview", "offer", "hired", "rejected"];
const STAGE_COLORS: Record<string, string> = {
  applied: "bg-gray-100 text-gray-600", screening: "bg-blue-100 text-blue-700",
  interview: "bg-purple-100 text-purple-700", offer: "bg-amber-100 text-amber-700",
  hired: "bg-green-100 text-green-700", rejected: "bg-red-100 text-red-700",
};

export function Hiring() {
  const [tab, setTab] = useState("jobs");
  const [jobs, setJobs] = useState<any[]>([]);
  const [selectedJob, setSelectedJob] = useState<any>(null);
  const [showModal, setShowModal] = useState(false);
  const [modalMode, setModalMode] = useState("");
  const [form, setForm] = useState<any>({});
  const [filter, setFilter] = useState("all");

  const fetch = () => { api.get(`/hiring/jobs?status=${filter}`).then(setJobs); };
  useEffect(() => { fetch(); }, [filter]);

  const openJob = async (id: string) => { const j = await api.get(`/hiring/jobs/${id}`); setSelectedJob(j); setTab("detail"); };
  const openModal = (mode: string) => { setModalMode(mode); setForm({}); setShowModal(true); };

  const handleSubmit = async () => {
    if (modalMode === "job") await api.post("/hiring/jobs", form);
    if (modalMode === "candidate") await api.post("/hiring/candidates", form);
    if (modalMode === "interview") await api.post("/hiring/interviews", form);
    setShowModal(false); fetch();
    if (selectedJob) api.get(`/hiring/jobs/${selectedJob.id}`).then(setSelectedJob);
  };

  const updateCandidate = async (id: string, data: any) => {
    await api.put(`/hiring/candidates/${id}`, data);
    if (selectedJob) api.get(`/hiring/jobs/${selectedJob.id}`).then(setSelectedJob);
  };

  const totalCandidates = jobs.reduce((s, j) => s + (j._count?.candidates || 0), 0);
  const openJobs = jobs.filter(j => j.status === "open").length;

  return (
    <Layout>
      <div className="p-6 max-w-7xl mx-auto">
        <div className="flex items-center justify-between mb-6">
          <div>
            <h2 className="text-2xl font-bold text-gray-900">Hiring & ATS</h2>
            <p className="text-sm text-gray-500">Manage job posts, candidates, and interviews</p>
          </div>
          <div className="flex gap-2">
            {tab !== "detail" && <button onClick={() => openModal("candidate")} className="px-4 py-2 text-sm border border-gray-300 rounded-lg text-gray-700">+ Add Candidate</button>}
            {tab !== "detail" && <button onClick={() => openModal("job")} className="px-4 py-2 text-sm bg-brand-navy text-white rounded-lg">+ New Job</button>}
            {tab === "detail" && <button onClick={() => setTab("jobs")} className="px-4 py-2 text-sm border border-gray-300 rounded-lg text-gray-700">← Back</button>}
          </div>
        </div>

        {tab !== "detail" && <>
          <div className="grid grid-cols-3 gap-4 mb-6">
            <div className="bg-white rounded-xl p-5 shadow-sm border border-gray-100"><p className="text-sm text-gray-500">Open Positions</p><p className="text-2xl font-bold text-accent-500">{openJobs}</p></div>
            <div className="bg-white rounded-xl p-5 shadow-sm border border-gray-100"><p className="text-sm text-gray-500">Total Candidates</p><p className="text-2xl font-bold text-amber-600">{totalCandidates}</p></div>
            <div className="bg-white rounded-xl p-5 shadow-sm border border-gray-100"><p className="text-sm text-gray-500">Total Jobs</p><p className="text-2xl font-bold text-green-600">{jobs.length}</p></div>
          </div>

          <div className="flex gap-1 mb-4 bg-white p-1 rounded-lg border border-gray-200 w-fit">
            {["all", "open", "closed", "draft"].map(f => (
              <button key={f} onClick={() => setFilter(f)} className={`px-4 py-1.5 text-sm rounded-md capitalize ${filter === f ? "bg-brand-navy text-white" : "text-gray-600"}`}>{f}</button>
            ))}
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {jobs.map(j => (
              <div key={j.id} onClick={() => openJob(j.id)} className="bg-white rounded-xl p-5 border border-gray-100 shadow-sm hover:shadow-md transition cursor-pointer">
                <div className="flex items-start justify-between mb-2">
                  <p className="font-semibold text-gray-900">{j.title}</p>
                  <span className={`text-xs px-2 py-0.5 rounded-full ${j.status === "open" ? "bg-green-100 text-green-700" : "bg-gray-100 text-gray-500"}`}>{j.status}</span>
                </div>
                <p className="text-sm text-gray-500">{j.department} · {j.location} · {j.type}</p>
                <div className="flex items-center gap-4 mt-3 text-xs text-gray-400">
                  <span>{j._count?.candidates || 0} candidates</span>
                  {j.salary && <span>{j.salary}</span>}
                </div>
              </div>
            ))}
          </div>
        </>}

        {tab === "detail" && selectedJob && <>
          <div className="bg-white rounded-xl p-6 shadow-sm border border-gray-100 mb-6">
            <div className="flex items-start justify-between mb-4">
              <div>
                <h3 className="text-xl font-bold text-gray-900">{selectedJob.title}</h3>
                <p className="text-sm text-gray-500">{selectedJob.department} · {selectedJob.location} · {selectedJob.type} · {selectedJob.salary}</p>
              </div>
              <span className={`text-xs px-3 py-1 rounded-full ${selectedJob.status === "open" ? "bg-green-100 text-green-700" : "bg-gray-100 text-gray-500"}`}>{selectedJob.status}</span>
            </div>
            {selectedJob.description && <p className="text-sm text-gray-600 mb-2">{selectedJob.description}</p>}
            {selectedJob.requirements && <p className="text-sm text-gray-600"><strong>Requirements:</strong> {selectedJob.requirements}</p>}
          </div>

          <div className="space-y-3">
            <div className="flex items-center justify-between"><p className="font-semibold text-gray-900">{selectedJob.candidates?.length || 0} Candidates</p></div>
            {selectedJob.candidates?.map((c: any) => (
              <div key={c.id} className="bg-white rounded-xl p-4 border border-gray-100 shadow-sm">
                <div className="flex items-center justify-between mb-2">
                  <div><p className="font-semibold text-gray-900">{c.name}</p><p className="text-sm text-gray-500">{c.email}{c.phone ? ` · ${c.phone}` : ""}</p></div>
                  <select value={c.stage} onChange={e => updateCandidate(c.id, { stage: e.target.value })}
                    className={`text-xs px-2 py-1 rounded-full font-medium border-0 ${STAGE_COLORS[c.stage] || "bg-gray-100"}`}>
                    {STAGES.map(s => <option key={s} value={s}>{s}</option>)}
                  </select>
                </div>
                {c.score && <div className="flex items-center gap-2 text-xs text-gray-400"><span>Score: {c.score}</span></div>}
                {c.interviews?.map((iv: any) => (
                  <div key={iv.id} className="mt-2 p-2 bg-gray-50 rounded-lg text-xs text-gray-600">
                    {iv.type} with {iv.interviewer} · {new Date(iv.date).toLocaleDateString()} · {iv.duration}min · {iv.status}
                  </div>
                ))}
              </div>
            ))}
            <button onClick={() => openModal("candidate")} className="w-full py-3 border-2 border-dashed border-gray-200 rounded-xl text-sm text-gray-400 hover:text-accent-500 hover:border-accent-300">+ Add Candidate</button>
          </div>
        </>}
      </div>

      {showModal && <div className="fixed inset-0 bg-black/40 flex items-center justify-center z-50" onClick={() => setShowModal(false)}>
        <div className="bg-white rounded-2xl p-6 w-full max-w-lg mx-4 shadow-xl" onClick={e => e.stopPropagation()}>
          <h3 className="text-lg font-bold text-gray-900 mb-4 capitalize">
            {modalMode === "job" ? "New Job Post" : modalMode === "candidate" ? "Add Candidate" : "Schedule Interview"}
          </h3>
          <div className="space-y-3">
            {modalMode === "job" && <>
              <input placeholder="Job Title" value={form.title || ""} onChange={e => setForm({ ...form, title: e.target.value })} className="w-full px-3 py-2 border rounded-lg text-sm" />
              <div className="grid grid-cols-2 gap-3">
                <input placeholder="Department" value={form.department || ""} onChange={e => setForm({ ...form, department: e.target.value })} className="px-3 py-2 border rounded-lg text-sm" />
                <input placeholder="Location" value={form.location || ""} onChange={e => setForm({ ...form, location: e.target.value })} className="px-3 py-2 border rounded-lg text-sm" />
              </div>
              <select value={form.type || "full-time"} onChange={e => setForm({ ...form, type: e.target.value })} className="w-full px-3 py-2 border rounded-lg text-sm">
                <option value="full-time">Full Time</option><option value="part-time">Part Time</option><option value="contract">Contract</option><option value="internship">Internship</option>
              </select>
              <input placeholder="Salary range" value={form.salary || ""} onChange={e => setForm({ ...form, salary: e.target.value })} className="w-full px-3 py-2 border rounded-lg text-sm" />
              <textarea placeholder="Description" value={form.description || ""} onChange={e => setForm({ ...form, description: e.target.value })} rows={3} className="w-full px-3 py-2 border rounded-lg text-sm" />
            </>}
            {modalMode === "candidate" && <>
              <input placeholder="Full Name" value={form.name || ""} onChange={e => setForm({ ...form, name: e.target.value })} className="w-full px-3 py-2 border rounded-lg text-sm" />
              <div className="grid grid-cols-2 gap-3">
                <input placeholder="Email" type="email" value={form.email || ""} onChange={e => setForm({ ...form, email: e.target.value })} className="px-3 py-2 border rounded-lg text-sm" />
                <input placeholder="Phone" value={form.phone || ""} onChange={e => setForm({ ...form, phone: e.target.value })} className="px-3 py-2 border rounded-lg text-sm" />
              </div>
              <select value={form.jobPostId || ""} onChange={e => setForm({ ...form, jobPostId: e.target.value })} className="w-full px-3 py-2 border rounded-lg text-sm">
                <option value="">Select job</option>
                {jobs.map((j: any) => <option key={j.id} value={j.id}>{j.title}</option>)}
              </select>
              <input placeholder="Source (e.g. LinkedIn)" value={form.source || ""} onChange={e => setForm({ ...form, source: e.target.value })} className="w-full px-3 py-2 border rounded-lg text-sm" />
            </>}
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
