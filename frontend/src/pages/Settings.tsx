import { useState, useEffect } from "react";
import { api } from "../lib/api";
import { Layout } from "../components/Layout";

export function Settings() {
  const [org, setOrg] = useState({ name: "", email: "", phone: "", address: "" });
  const [profile, setProfile] = useState({ name: "", email: "", phone: "", position: "", department: "", location: "" });
  const [saved, setSaved] = useState(false);

  useEffect(() => {
    api.get("/settings/organization").then(setOrg);
    api.get("/settings/profile").then(setProfile);
  }, []);

  const saveOrg = async () => { await api.put("/settings/organization", org); setSaved(true); setTimeout(() => setSaved(false), 2000); };
  const saveProfile = async () => { await api.put("/settings/profile", profile); setSaved(true); setTimeout(() => setSaved(false), 2000); };

  return (
    <Layout>
      <div className="p-6 max-w-3xl mx-auto">
        <div className="flex items-center justify-between mb-6">
          <h2 className="text-2xl font-bold text-gray-900">Settings</h2>
          {saved && <span className="text-sm text-green-600 bg-green-50 px-3 py-1 rounded-lg">Saved!</span>}
        </div>

        <div className="bg-white rounded-xl p-6 shadow-sm border border-gray-100 mb-6">
          <p className="text-sm font-semibold text-gray-700 mb-4">Organization</p>
          <div className="space-y-3">
            <input placeholder="Company name" value={org.name} onChange={e => setOrg({ ...org, name: e.target.value })} className="w-full px-3 py-2 border rounded-lg text-sm" />
            <div className="grid grid-cols-2 gap-3">
              <input placeholder="Email" value={org.email || ""} onChange={e => setOrg({ ...org, email: e.target.value })} className="px-3 py-2 border rounded-lg text-sm" />
              <input placeholder="Phone" value={org.phone || ""} onChange={e => setOrg({ ...org, phone: e.target.value })} className="px-3 py-2 border rounded-lg text-sm" />
            </div>
            <input placeholder="Address" value={org.address || ""} onChange={e => setOrg({ ...org, address: e.target.value })} className="w-full px-3 py-2 border rounded-lg text-sm" />
            <button onClick={saveOrg} className="px-4 py-2 text-sm bg-indigo-600 text-white rounded-lg">Save</button>
          </div>
        </div>

        <div className="bg-white rounded-xl p-6 shadow-sm border border-gray-100">
          <p className="text-sm font-semibold text-gray-700 mb-4">My Profile</p>
          <div className="space-y-3">
            <div className="grid grid-cols-2 gap-3">
              <input placeholder="Name" value={profile.name} onChange={e => setProfile({ ...profile, name: e.target.value })} className="px-3 py-2 border rounded-lg text-sm" />
              <input placeholder="Email" value={profile.email} onChange={e => setProfile({ ...profile, email: e.target.value })} className="px-3 py-2 border rounded-lg text-sm" />
            </div>
            <div className="grid grid-cols-2 gap-3">
              <input placeholder="Phone" value={profile.phone || ""} onChange={e => setProfile({ ...profile, phone: e.target.value })} className="px-3 py-2 border rounded-lg text-sm" />
              <input placeholder="Position" value={profile.position || ""} onChange={e => setProfile({ ...profile, position: e.target.value })} className="px-3 py-2 border rounded-lg text-sm" />
            </div>
            <div className="grid grid-cols-2 gap-3">
              <input placeholder="Department" value={profile.department || ""} onChange={e => setProfile({ ...profile, department: e.target.value })} className="px-3 py-2 border rounded-lg text-sm" />
              <input placeholder="Location" value={profile.location || ""} onChange={e => setProfile({ ...profile, location: e.target.value })} className="px-3 py-2 border rounded-lg text-sm" />
            </div>
            <button onClick={saveProfile} className="px-4 py-2 text-sm bg-indigo-600 text-white rounded-lg">Save</button>
          </div>
        </div>
      </div>
    </Layout>
  );
}
