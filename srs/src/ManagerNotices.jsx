import { useState } from "react";
import { Megaphone } from "lucide-react";

const card = "rounded-2xl border border-slate-200 bg-white shadow-sm p-5 sm:p-6";
const inputCls = "block w-full rounded-xl border border-slate-300 bg-white px-3.5 py-2.5 text-sm text-slate-900 placeholder:text-slate-400 focus:outline-none focus-visible:ring-2 focus-visible:ring-blue-500";

export default function ManagerNotices({ notices, onAddNotice }) {
  const [title, setTitle] = useState("");
  const [priority, setPriority] = useState("Medium priority");
  const [content, setContent] = useState("");

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!title.trim()) return;
    onAddNotice({ title, priority, content });
    setTitle("");
    setContent("");
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-semibold tracking-tight text-slate-900 sm:text-3xl">Notices & Announcements</h1>
        <p className="mt-1 text-slate-500">Publish hostel announcements that will instantly appear in student dashboards.</p>
      </div>

      <div className={card}>
        <h2 className="mb-4 text-lg font-semibold text-slate-900 flex items-center gap-2">
          <Megaphone className="h-5 w-5 text-blue-600" /> Publish New Notice
        </h2>
        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="mb-1 block text-sm font-medium text-slate-700">Notice Title</label>
            <input type="text" value={title} onChange={(e) => setTitle(e.target.value)} placeholder="e.g. Water supply maintenance" className={inputCls} required />
          </div>
          <div>
            <label className="mb-1 block text-sm font-medium text-slate-700">Priority</label>
            <select value={priority} onChange={(e) => setPriority(e.target.value)} className={inputCls}>
              <option>High priority</option>
              <option>Medium priority</option>
              <option>Low priority</option>
            </select>
          </div>
          <div>
            <label className="mb-1 block text-sm font-medium text-slate-700">Content / Details</label>
            <textarea value={content} onChange={(e) => setContent(e.target.value)} placeholder="Write notice details..." rows={3} className={inputCls} required />
          </div>
          <button type="submit" className="rounded-xl bg-[#1E3A8A] px-5 py-2.5 text-sm font-semibold text-white shadow-sm hover:bg-[#172554]">Publish Notice</button>
        </form>
      </div>

      <div className={card}>
        <h2 className="mb-4 text-lg font-semibold text-slate-900">Active Notices ({notices.length})</h2>
        <div className="space-y-3">
          {notices.map((n) => (
            <div key={n.id} className="rounded-xl border border-slate-200 bg-slate-50 p-4">
              <div className="flex items-center justify-between">
                <h3 className="font-semibold text-slate-900">{n.title}</h3>
                <span className="rounded-full bg-amber-100 px-2.5 py-0.5 text-xs font-semibold text-amber-800">{n.priority}</span>
              </div>
              <p className="mt-1 text-sm text-slate-600">{n.content}</p>
              <p className="mt-2 text-xs text-slate-400">Published on: {n.date}</p>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}