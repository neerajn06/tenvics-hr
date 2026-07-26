import { useState, useEffect } from "react";
import { api } from "../lib/api";
import { Layout } from "../components/Layout";

function initials(name: string) { return name.split(" ").map(n => n[0]).join("").slice(0, 2).toUpperCase(); }

export function Surveys() {
  const [surveys, setSurveys] = useState<any[]>([]);
  const [showModal, setShowModal] = useState(false);
  const [showRespond, setShowRespond] = useState(false);
  const [selectedSurvey, setSelectedSurvey] = useState<any>(null);
  const [form, setForm] = useState({ title: "", description: "", questions: [{ question: "", type: "rating" }] });
  const [answers, setAnswers] = useState<Record<number, string>>({});

  const fetch = () => { api.get("/surveys").then(setSurveys); };
  useEffect(() => { fetch(); }, []);

  const handleCreate = async () => {
    await api.post("/surveys", form);
    setShowModal(false); setForm({ title: "", description: "", questions: [{ question: "", type: "rating" }] }); fetch();
  };

  const openRespond = async (s: any) => {
    setSelectedSurvey(s);
    const qs = typeof s.questions === "string" ? JSON.parse(s.questions) : s.questions;
    setAnswers({});
    setShowRespond(true);
  };

  const submitResponse = async () => {
    const qs = typeof selectedSurvey.questions === "string" ? JSON.parse(selectedSurvey.questions) : selectedSurvey.questions;
    const ans = qs.map((q: any, i: number) => ({ question: q.question, answer: answers[i] || "" }));
    await api.post(`/surveys/${selectedSurvey.id}/respond`, { answers: ans });
    setShowRespond(false); fetch();
  };

  const addQuestion = () => setForm({ ...form, questions: [...form.questions, { question: "", type: "rating" }] });

  return (
    <Layout>
      <div className="p-6 max-w-7xl mx-auto">
        <div className="flex items-center justify-between mb-6">
          <div>
            <h2 className="text-2xl font-bold text-gray-900">Surveys</h2>
            <p className="text-sm text-gray-500">Employee engagement pulse surveys</p>
          </div>
          <button onClick={() => setShowModal(true)} className="px-4 py-2 text-sm bg-brand-navy text-white rounded-lg">+ New Survey</button>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {surveys.map(s => (
            <div key={s.id} className="bg-white rounded-xl p-5 border border-gray-100 shadow-sm hover:shadow-md transition">
              <div className="flex items-center justify-between mb-3">
                <span className={`text-xs px-2 py-0.5 rounded-full font-medium ${s.status === "active" ? "bg-green-100 text-green-700" : s.status === "draft" ? "bg-gray-100 text-gray-500" : "bg-blue-100 text-blue-700"}`}>{s.status}</span>
                <span className="text-xs text-gray-400">{s.responseCount || 0} responses</span>
              </div>
              <p className="font-semibold text-gray-900 mb-1">{s.title}</p>
              {s.description && <p className="text-sm text-gray-500 mb-3">{s.description}</p>}
              <div className="flex gap-2 mt-auto">
                {s.status === "active" && <button onClick={() => openRespond(s)} className="px-3 py-1.5 text-xs bg-brand-navy text-white rounded-lg">Respond</button>}
              </div>
            </div>
          ))}
          {surveys.length === 0 && <div className="col-span-3 text-center text-gray-400 py-8">No surveys yet.</div>}
        </div>
      </div>

      {showModal && <div className="fixed inset-0 bg-black/40 flex items-center justify-center z-50" onClick={() => setShowModal(false)}>
        <div className="bg-white rounded-2xl p-6 w-full max-w-lg mx-4 shadow-xl" onClick={e => e.stopPropagation()}>
          <h3 className="text-lg font-bold text-gray-900 mb-4">New Survey</h3>
          <div className="space-y-3 max-h-96 overflow-y-auto">
            <input placeholder="Survey Title" value={form.title} onChange={e => setForm({ ...form, title: e.target.value })} className="w-full px-3 py-2 border rounded-lg text-sm" />
            <textarea placeholder="Description (optional)" value={form.description} onChange={e => setForm({ ...form, description: e.target.value })} rows={2} className="w-full px-3 py-2 border rounded-lg text-sm" />
            {form.questions.map((q, i) => (
              <div key={i} className="p-3 bg-gray-50 rounded-lg">
                <div className="flex items-center gap-2 mb-2">
                  <span className="text-xs font-medium text-gray-500">Q{i + 1}</span>
                  <button onClick={() => { const qs = form.questions.filter((_: any, j: number) => j !== i); setForm({ ...form, questions: qs }); }} className="text-xs text-red-500 ml-auto">✕</button>
                </div>
                <input placeholder="Question" value={q.question} onChange={e => { const qs = [...form.questions]; qs[i].question = e.target.value; setForm({ ...form, questions: qs }); }} className="w-full px-3 py-2 border rounded-lg text-sm mb-2" />
                <select value={q.type} onChange={e => { const qs = [...form.questions]; qs[i].type = e.target.value; setForm({ ...form, questions: qs }); }} className="w-full px-3 py-2 border rounded-lg text-sm">
                  <option value="rating">Rating (1-5)</option><option value="text">Text</option><option value="yesno">Yes/No</option>
                </select>
              </div>
            ))}
            <button onClick={addQuestion} className="w-full py-2 border-2 border-dashed border-gray-200 rounded-lg text-sm text-gray-400 hover:text-accent-500">+ Add Question</button>
          </div>
          <div className="flex justify-end gap-3 mt-6">
            <button onClick={() => setShowModal(false)} className="px-4 py-2 text-sm border rounded-lg text-gray-700">Cancel</button>
            <button onClick={handleCreate} className="px-4 py-2 text-sm bg-brand-navy text-white rounded-lg">Create</button>
          </div>
        </div>
      </div>}

      {showRespond && selectedSurvey && <div className="fixed inset-0 bg-black/40 flex items-center justify-center z-50" onClick={() => setShowRespond(false)}>
        <div className="bg-white rounded-2xl p-6 w-full max-w-lg mx-4 shadow-xl" onClick={e => e.stopPropagation()}>
          <h3 className="text-lg font-bold text-gray-900 mb-1">{selectedSurvey.title}</h3>
          {selectedSurvey.description && <p className="text-sm text-gray-500 mb-4">{selectedSurvey.description}</p>}
          <div className="space-y-4">
            {(typeof selectedSurvey.questions === "string" ? JSON.parse(selectedSurvey.questions) : selectedSurvey.questions).map((q: any, i: number) => (
              <div key={i}>
                <p className="text-sm font-medium text-gray-700 mb-1">{q.question}</p>
                {q.type === "rating" && <div className="flex gap-2">{[1, 2, 3, 4, 5].map(n => (
                  <button key={n} onClick={() => setAnswers({ ...answers, [i]: n.toString() })}
                    className={`w-10 h-10 rounded-full text-sm font-medium ${answers[i] === n.toString() ? "bg-brand-navy text-white" : "bg-gray-100 text-gray-600 hover:bg-gray-200"}`}>{n}</button>
                ))}</div>}
                {q.type === "yesno" && <div className="flex gap-2">
                  {["Yes", "No"].map(o => <button key={o} onClick={() => setAnswers({ ...answers, [i]: o })}
                    className={`px-4 py-2 rounded-lg text-sm font-medium ${answers[i] === o ? "bg-brand-navy text-white" : "bg-gray-100 text-gray-600"}`}>{o}</button>)}
                </div>}
                {q.type === "text" && <textarea value={answers[i] || ""} onChange={e => setAnswers({ ...answers, [i]: e.target.value })} rows={2} className="w-full px-3 py-2 border rounded-lg text-sm" />}
              </div>
            ))}
          </div>
          <div className="flex justify-end gap-3 mt-6">
            <button onClick={() => setShowRespond(false)} className="px-4 py-2 text-sm border rounded-lg text-gray-700">Cancel</button>
            <button onClick={submitResponse} className="px-4 py-2 text-sm bg-brand-navy text-white rounded-lg">Submit</button>
          </div>
        </div>
      </div>}
    </Layout>
  );
}
