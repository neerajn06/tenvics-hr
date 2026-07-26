import { useState, useEffect } from "react";
import { api } from "../lib/api";
import { Layout } from "../components/Layout";

function initials(name: string) { return name.split(" ").map(n => n[0]).join("").slice(0, 2).toUpperCase(); }

export function Performance() {
  const [tab, setTab] = useState("okrs");
  const [okrs, setOkrs] = useState<any[]>([]);
  const [reviews, setReviews] = useState<any[]>([]);
  const [feedback, setFeedback] = useState<any[]>([]);
  const [employees, setEmployees] = useState<any[]>([]);
  const [showModal, setShowModal] = useState(false);
  const [modalType, setModalType] = useState("");
  const [form, setForm] = useState<any>({});

  const fetch = () => {
    api.get("/performance/okrs").then(setOkrs);
    api.get("/performance/reviews").then(setReviews);
    api.get("/performance/feedback").then(setFeedback);
    api.get("/employees").then(setEmployees);
  };
  useEffect(() => { fetch(); }, []);

  const openModal = (type: string) => { setModalType(type); setForm({}); setShowModal(true); };

  const handleSubmit = async () => {
    if (modalType === "okr") await api.post("/performance/okrs", form);
    else if (modalType === "review") await api.post("/performance/reviews", form);
    else if (modalType === "feedback") await api.post("/performance/feedback", form);
    setShowModal(false); fetch();
  };

  const progressColor = (p: number) => p >= 75 ? "bg-green-500" : p >= 40 ? "bg-amber-500" : "bg-red-500";

  const okrActive = okrs.filter(o => o.status === "active");
  const revPending = reviews.filter(r => r.status === "pending");

  return (
    <Layout>
      <div className="p-6 max-w-7xl mx-auto">
        <div className="flex items-center justify-between mb-6">
          <div>
            <h2 className="text-2xl font-bold text-gray-900">Performance & Culture</h2>
            <p className="text-sm text-gray-500">OKRs, reviews, and continuous feedback</p>
          </div>
          <div className="flex gap-2">
            {tab === "okrs" && <button onClick={() => openModal("okr")} className="px-4 py-2 text-sm bg-brand-navy text-white rounded-lg">+ New OKR</button>}
            {tab === "reviews" && <button onClick={() => openModal("review")} className="px-4 py-2 text-sm bg-brand-navy text-white rounded-lg">+ New Review</button>}
            {tab === "feedback" && <button onClick={() => openModal("feedback")} className="px-4 py-2 text-sm bg-brand-navy text-white rounded-lg">+ Give Feedback</button>}
          </div>
        </div>

        <div className="grid grid-cols-3 gap-4 mb-6">
          <div className="bg-white rounded-xl p-5 shadow-sm border border-gray-100"><p className="text-sm text-gray-500">Active OKRs</p><p className="text-2xl font-bold text-brand-navy">{okrActive.length}</p></div>
          <div className="bg-white rounded-xl p-5 shadow-sm border border-gray-100"><p className="text-sm text-gray-500">Pending Reviews</p><p className="text-2xl font-bold text-amber-600">{revPending.length}</p></div>
          <div className="bg-white rounded-xl p-5 shadow-sm border border-gray-100"><p className="text-sm text-gray-500">Feedback Given</p><p className="text-2xl font-bold text-green-600">{feedback.length}</p></div>
        </div>

        <div className="flex gap-1 mb-6 bg-white p-1 rounded-lg border border-gray-200 w-fit">
          {["okrs", "reviews", "feedback"].map(t => (
            <button key={t} onClick={() => setTab(t)} className={`px-4 py-1.5 text-sm rounded-md capitalize ${tab === t ? "bg-brand-navy text-white" : "text-gray-600 hover:text-gray-900"}`}>{t}</button>
          ))}
        </div>

        {tab === "okrs" && <div className="space-y-3">
          {okrs.map(o => (
            <div key={o.id} className="bg-white rounded-xl p-5 border border-gray-100 shadow-sm">
              <div className="flex items-start justify-between mb-3">
                <div>
                  <p className="font-semibold text-gray-900">{o.title}</p>
                  <p className="text-sm text-gray-500">{o.user?.name} · {o.quarter} {o.year}{o.description ? ` · ${o.description}` : ""}</p>
                </div>
                <span className={`text-xs px-2 py-1 rounded-full font-medium ${o.status === "active" ? "bg-green-100 text-green-700" : "bg-gray-100 text-gray-600"}`}>{o.status}</span>
              </div>
              <div className="flex items-center gap-3">
                <div className="flex-1 bg-gray-100 rounded-full h-2"><div className={`${progressColor(o.progress)} h-2 rounded-full transition-all`} style={{ width: `${o.progress}%` }} /></div>
                <span className="text-sm font-semibold text-gray-700">{o.progress}%</span>
              </div>
            </div>
          ))}
          {okrs.length === 0 && <p className="text-center text-gray-400 py-8">No OKRs yet. Create your first one!</p>}
        </div>}

        {tab === "reviews" && <div className="space-y-3">
          {reviews.map(r => (
            <div key={r.id} className="bg-white rounded-xl p-4 border border-gray-100 shadow-sm flex items-center justify-between">
              <div className="flex items-center gap-4">
                <div className="w-10 h-10 rounded-full bg-accent-100 text-brand-navy flex items-center justify-center text-sm font-bold">{initials(r.reviewee.name)}</div>
                <div>
                  <p className="font-semibold text-gray-900">{r.reviewee.name} <span className="text-sm font-normal text-gray-500">· {r.reviewee.department}</span></p>
                  <p className="text-sm text-gray-500">{r.period} · Reviewed by {r.reviewer.name}{r.rating ? ` · Rating: ${r.rating}/5` : ""}</p>
                </div>
              </div>
              <span className={`text-xs px-2 py-1 rounded-full font-medium ${r.status === "completed" ? "bg-green-100 text-green-700" : "bg-amber-100 text-amber-700"}`}>{r.status}</span>
            </div>
          ))}
          {reviews.length === 0 && <p className="text-center text-gray-400 py-8">No reviews yet.</p>}
        </div>}

        {tab === "feedback" && <div className="space-y-3">
          {feedback.map(f => (
            <div key={f.id} className="bg-white rounded-xl p-4 border border-gray-100 shadow-sm">
              <div className="flex items-center gap-3 mb-2">
                <div className="w-8 h-8 rounded-full bg-accent-100 text-brand-navy flex items-center justify-center text-xs font-bold">{initials(f.from.name)}</div>
                <div>
                  <p className="text-sm font-semibold text-gray-900">{f.from.name} → {f.to.name}</p>
                  <p className="text-xs text-gray-400">{new Date(f.createdAt).toLocaleDateString()} · {f.category}</p>
                </div>
              </div>
              <p className="text-sm text-gray-600 ml-11">{f.message}</p>
            </div>
          ))}
          {feedback.length === 0 && <p className="text-center text-gray-400 py-8">No feedback yet.</p>}
        </div>}
      </div>

      {showModal && <div className="fixed inset-0 bg-black/40 flex items-center justify-center z-50" onClick={() => setShowModal(false)}>
        <div className="bg-white rounded-2xl p-6 w-full max-w-lg mx-4 shadow-xl" onClick={e => e.stopPropagation()}>
          <h3 className="text-lg font-bold text-gray-900 mb-4 capitalize">New {modalType}</h3>
          <div className="space-y-3">
            {modalType === "okr" && <>
              <input placeholder="Title" value={form.title || ""} onChange={e => setForm({ ...form, title: e.target.value })} className="w-full px-3 py-2 border rounded-lg text-sm" />
              <textarea placeholder="Description (optional)" value={form.description || ""} onChange={e => setForm({ ...form, description: e.target.value })} rows={2} className="w-full px-3 py-2 border rounded-lg text-sm" />
              <div className="grid grid-cols-2 gap-3">
                <input placeholder="Quarter (e.g. Q3)" value={form.quarter || "Q3"} onChange={e => setForm({ ...form, quarter: e.target.value })} className="px-3 py-2 border rounded-lg text-sm" />
                <input placeholder="Year" type="number" value={form.year || 2026} onChange={e => setForm({ ...form, year: e.target.value })} className="px-3 py-2 border rounded-lg text-sm" />
              </div>
            </>}
            {modalType === "review" && <>
              <select value={form.revieweeId || ""} onChange={e => setForm({ ...form, revieweeId: e.target.value })} className="w-full px-3 py-2 border rounded-lg text-sm">
                <option value="">Select employee to review</option>
                {employees.map((e: any) => <option key={e.id} value={e.id}>{e.name}</option>)}
              </select>
              <input placeholder="Period (e.g. H1 2026)" value={form.period || ""} onChange={e => setForm({ ...form, period: e.target.value })} className="w-full px-3 py-2 border rounded-lg text-sm" />
              <textarea placeholder="Feedback" value={form.feedback || ""} onChange={e => setForm({ ...form, feedback: e.target.value })} rows={3} className="w-full px-3 py-2 border rounded-lg text-sm" />
            </>}
            {modalType === "feedback" && <>
              <select value={form.toId || ""} onChange={e => setForm({ ...form, toId: e.target.value })} className="w-full px-3 py-2 border rounded-lg text-sm">
                <option value="">Send feedback to...</option>
                {employees.map((e: any) => <option key={e.id} value={e.id}>{e.name}</option>)}
              </select>
              <textarea placeholder="Your feedback" value={form.message || ""} onChange={e => setForm({ ...form, message: e.target.value })} rows={3} className="w-full px-3 py-2 border rounded-lg text-sm" />
              <select value={form.category || "general"} onChange={e => setForm({ ...form, category: e.target.value })} className="w-full px-3 py-2 border rounded-lg text-sm">
                <option value="general">General</option>
                <option value="praise">Praise</option>
                <option value="improvement">Improvement</option>
                <option value="coaching">Coaching</option>
              </select>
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
