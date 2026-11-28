import React, { useState, useEffect } from 'react';
import { User, Phone, Droplet, Shield, Edit3, Save, CheckCircle2 } from 'lucide-react';
import { STUDENT } from './mockData';

export default function ProfileEmergency({ onUpdateProfile = () => {} }) {
  const [isEditing, setIsEditing] = useState(false);
  const [profile, setProfile] = useState(() => {
    const saved = localStorage.getItem('student_profile_emergency');
    return saved ? JSON.parse(saved) : {
      name: STUDENT.name || 'Halima Begum',
      id: STUDENT.id || '2021-114-0457',
      room: STUDENT.room || '302-B',
      bloodGroup: 'B+',
      guardianName: 'Md. Abdul Karim',
      guardianPhone: '01711223344',
      relation: 'Father',
      address: 'Zindabazar, Sylhet',
      medicalNotes: 'None'
    };
  });

  const [toast, setToast] = useState('');

  useEffect(() => {
    localStorage.setItem('student_profile_emergency', JSON.stringify(profile));
  }, [profile]);

  useEffect(() => {
    if (!toast) return;
    const t = setTimeout(() => setToast(''), 3000);
    return () => clearTimeout(t);
  }, [toast]);

  const handleSave = (e) => {
    e.preventDefault();
    setIsEditing(false);
    onUpdateProfile(profile);
    setToast('Profile & emergency information updated successfully!');
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 bg-white p-6 rounded-2xl shadow-sm border border-slate-100">
        <div>
          <h2 className="text-xl font-bold text-slate-800 flex items-center gap-2">
            <User className="text-purple-600" /> Profile & Emergency Info
          </h2>
          <p className="text-sm text-slate-500 mt-1">View and manage your personal details and emergency contacts</p>
        </div>
        <button
          type="button"
          onClick={() => setIsEditing(!isEditing)}
          className="bg-purple-600 hover:bg-purple-700 text-white px-4 py-2.5 rounded-xl font-medium text-sm flex items-center gap-2 transition shadow-sm"
        >
          <Edit3 size={18} /> {isEditing ? 'Cancel Editing' : 'Edit Profile'}
        </button>
      </div>

      {toast && (
        <div className="p-4 bg-emerald-50 border border-emerald-200 text-emerald-700 rounded-xl text-sm flex items-center gap-2">
          <CheckCircle2 size={18} /> {toast}
        </div>
      )}

      {isEditing ? (
        <form onSubmit={handleSave} className="bg-white p-6 rounded-2xl shadow-md border border-purple-100 space-y-4 animate-fadeIn">
          <h3 className="font-semibold text-slate-700 border-b pb-2">Edit Emergency & Personal Details</h3>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-semibold text-slate-600 mb-1">Full Name</label>
              <input
                type="text"
                value={profile.name}
                onChange={(e) => setProfile({ ...profile, name: e.target.value })}
                className="w-full px-3 py-2 border rounded-xl text-sm focus:ring-2 focus:ring-purple-500"
                required
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-600 mb-1">Student ID</label>
              <input
                type="text"
                value={profile.id}
                onChange={(e) => setProfile({ ...profile, id: e.target.value })}
                className="w-full px-3 py-2 border rounded-xl text-sm focus:ring-2 focus:ring-purple-500"
                required
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-600 mb-1">Room / Seat</label>
              <input
                type="text"
                value={profile.room}
                onChange={(e) => setProfile({ ...profile, room: e.target.value })}
                className="w-full px-3 py-2 border rounded-xl text-sm focus:ring-2 focus:ring-purple-500"
                required
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-600 mb-1">Blood Group</label>
              <select
                value={profile.bloodGroup}
                onChange={(e) => setProfile({ ...profile, bloodGroup: e.target.value })}
                className="w-full px-3 py-2 border rounded-xl text-sm focus:ring-2 focus:ring-purple-500"
              >
                <option value="A+">A+</option>
                <option value="A-">A-</option>
                <option value="B+">B+</option>
                <option value="B-">B-</option>
                <option value="AB+">AB+</option>
                <option value="AB-">AB-</option>
                <option value="O+">O+</option>
                <option value="O-">O-</option>
              </select>
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-600 mb-1">Guardian Name</label>
              <input
                type="text"
                value={profile.guardianName}
                onChange={(e) => setProfile({ ...profile, guardianName: e.target.value })}
                className="w-full px-3 py-2 border rounded-xl text-sm focus:ring-2 focus:ring-purple-500"
                required
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-600 mb-1">Guardian Phone</label>
              <input
                type="text"
                value={profile.guardianPhone}
                onChange={(e) => setProfile({ ...profile, guardianPhone: e.target.value })}
                className="w-full px-3 py-2 border rounded-xl text-sm focus:ring-2 focus:ring-purple-500"
                required
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-600 mb-1">Home Address</label>
              <input
                type="text"
                value={profile.address}
                onChange={(e) => setProfile({ ...profile, address: e.target.value })}
                className="w-full px-3 py-2 border rounded-xl text-sm focus:ring-2 focus:ring-purple-500"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-600 mb-1">Medical Notes / Allergies</label>
              <input
                type="text"
                value={profile.medicalNotes}
                onChange={(e) => setProfile({ ...profile, medicalNotes: e.target.value })}
                className="w-full px-3 py-2 border rounded-xl text-sm focus:ring-2 focus:ring-purple-500"
              />
            </div>
          </div>
          <div className="flex justify-end gap-2 pt-2">
            <button
              type="button"
              onClick={() => setIsEditing(false)}
              className="px-4 py-2 border rounded-xl text-sm text-slate-600 hover:bg-slate-50"
            >
              Cancel
            </button>
            <button
              type="submit"
              className="px-5 py-2 bg-purple-600 hover:bg-purple-700 text-white rounded-xl text-sm font-medium shadow-sm flex items-center gap-2"
            >
              <Save size={16} /> Save Changes
            </button>
          </div>
        </form>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <div className="bg-white p-6 rounded-2xl shadow-sm border border-slate-100 space-y-4">
            <h3 className="font-semibold text-slate-700 text-sm border-b pb-2 flex items-center gap-2">
              <User size={16} className="text-purple-600" /> Personal Information
            </h3>
            <div className="space-y-3 text-sm">
              <div className="flex justify-between py-1 border-b border-slate-50">
                <span className="text-slate-500">Full Name</span>
                <span className="font-semibold text-slate-800">{profile.name}</span>
              </div>
              <div className="flex justify-between py-1 border-b border-slate-50">
                <span className="text-slate-500">Student ID</span>
                <span className="font-semibold text-slate-800">{profile.id}</span>
              </div>
              <div className="flex justify-between py-1 border-b border-slate-50">
                <span className="text-slate-500">Assigned Room</span>
                <span className="font-semibold text-slate-800">Room {profile.room}</span>
              </div>
              <div className="flex justify-between py-1">
                <span className="text-slate-500">Home Address</span>
                <span className="font-semibold text-slate-800">{profile.address}</span>
              </div>
            </div>
          </div>

          <div className="bg-white p-6 rounded-2xl shadow-sm border border-slate-100 space-y-4">
            <h3 className="font-semibold text-slate-700 text-sm border-b pb-2 flex items-center gap-2">
              <Shield size={16} className="text-rose-600" /> Emergency & Medical Info
            </h3>
            <div className="space-y-3 text-sm">
              <div className="flex justify-between items-center py-1 border-b border-slate-50">
                <span className="text-slate-500">Blood Group</span>
                <span className="bg-rose-100 text-rose-700 px-3 py-0.5 rounded-full font-bold flex items-center gap-1">
                  <Droplet size={13} /> {profile.bloodGroup}
                </span>
              </div>
              <div className="flex justify-between py-1 border-b border-slate-50">
                <span className="text-slate-500">Guardian Name</span>
                <span className="font-semibold text-slate-800">{profile.guardianName} ({profile.relation})</span>
              </div>
              <div className="flex justify-between py-1 border-b border-slate-50">
                <span className="text-slate-500">Guardian Phone</span>
                <span className="font-semibold text-slate-800 flex items-center gap-1">
                  <Phone size={13} className="text-slate-400" /> {profile.guardianPhone}
                </span>
              </div>
              <div className="flex justify-between py-1">
                <span className="text-slate-500">Medical Notes</span>
                <span className="font-semibold text-slate-800">{profile.medicalNotes}</span>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}