import { useState, useMemo } from "react";
import { Search, BedDouble, Droplet, Phone } from "lucide-react";

const card = "rounded-2xl border border-slate-200 bg-white shadow-sm p-5 sm:p-6";
const inner = "rounded-xl border border-slate-200 bg-slate-50 p-4";
const inputCls = "block w-full rounded-xl border border-slate-300 bg-white px-3.5 py-2.5 text-sm text-slate-900 placeholder:text-slate-400 focus:outline-none focus-visible:ring-2 focus-visible:ring-blue-500";
const focusRing = "focus:outline-none focus-visible:ring-2 focus-visible:ring-blue-500 focus-visible:ring-offset-2";

const BTN_BASE = `inline-flex items-center justify-center gap-2 rounded-xl font-semibold transition-colors ${focusRing}`;
const BTN_KIND = {
  primary: "bg-[#1E3A8A] text-white hover:bg-[#172554]",
  secondary: "border border-slate-300 bg-white text-slate-700 hover:bg-slate-50 shadow-sm",
};

function Badge({ status, children }) {
  const tone = status === "Assigned" ? "bg-emerald-100 text-emerald-800 ring-emerald-600/20" : "bg-amber-100 text-amber-800 ring-amber-600/20";
  return (
    <span className={`inline-flex items-center gap-1 rounded-full px-2.5 py-0.5 text-xs font-semibold ring-1 ring-inset ${tone}`}>
      {children || status}
    </span>
  );
}

const PAGE_SIZE = 10;

export default function StudentsTab({ students = [], openModal = () => {} }) {
  const [q, setQ] = useState("");
  const [filter, setFilter] = useState("all");
  const [blood, setBlood] = useState("all");
  const [page, setPage] = useState(0);

  const safeStudents = Array.isArray(students) ? students.filter(Boolean) : [];

  const bloodGroups = useMemo(
    () => [...new Set(safeStudents.map((s) => s?.blood).filter(Boolean))].sort(),
    [safeStudents]
  );

  const rows = useMemo(() => {
    const t = q.trim().toLowerCase();
    return safeStudents.filter((s) => {
      if (filter === "assigned" && !s?.room) return false;
      if (filter === "waiting" && s?.room) return false;
      if (blood !== "all" && s?.blood !== blood) return false;
      return !t || [s?.name, s?.id, s?.room, s?.dept].some((v) => String(v ?? "").toLowerCase().includes(t));
    });
  }, [safeStudents, q, filter, blood]);

  const pages = Math.max(1, Math.ceil(rows.length / PAGE_SIZE));
  const safePage = Math.min(page, pages - 1);
  const visible = rows.slice(safePage * PAGE_SIZE, (safePage + 1) * PAGE_SIZE);
  const reset = (fn) => (v) => {
    fn(v);
    setPage(0);
  };

  const action = (s) => (
    <button
      type="button"
      onClick={() => openModal({ type: "room", studentId: s?.id })}
      className={`${BTN_BASE} ${s?.room ? BTN_KIND.secondary : BTN_KIND.primary} px-3 py-1.5 text-xs`}
    >
      <BedDouble className="h-4 w-4" />
      {s?.room ? "Manage room" : "Assign room"}
    </button>
  );

  return (
    <>
      <div className="mb-6">
        <h1 className="text-2xl font-semibold tracking-tight text-slate-900 sm:text-3xl">Students &amp; Rooms</h1>
        <p className="mt-1 text-slate-500">Hostel directory, room allocation and emergency contacts.</p>
      </div>

      <section className={card}>
        <div className="mb-4 flex flex-wrap items-center gap-3">
          <div className="relative min-w-[14rem] flex-1">
            <Search className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
            <input type="search" value={q} onChange={reset(setQ)} placeholder="Search name, ID, seat or department" className={`${inputCls} pl-10`} />
          </div>
          <select value={blood} onChange={(e) => reset(setBlood)(e.target.value)} className={`${inputCls} !w-auto`}>
            <option value="all">All blood groups</option>
            {bloodGroups.map((b) => (
              <option key={b} value={b}>
                {b}
              </option>
            ))}
          </select>
        </div>

        <div className="flex flex-wrap gap-2">
          {[
            { id: "all", label: "All", count: safeStudents.length },
            { id: "assigned", label: "Assigned", count: safeStudents.filter((s) => s?.room).length },
            { id: "waiting", label: "Waiting", count: safeStudents.filter((s) => !s?.room).length },
          ].map(({ id, label, count }) => (
            <button
              key={id}
              type="button"
              onClick={() => reset(setFilter)(id)}
              className={`inline-flex items-center gap-2 rounded-full px-4 py-2 text-sm font-semibold transition-colors ${focusRing} ${
                filter === id ? "bg-[#1E3A8A] text-white shadow-sm" : "border border-slate-200 bg-white text-slate-700 hover:bg-slate-50"
              }`}
            >
              {label}
              <span className={`rounded-full px-2 py-0.5 text-xs ${filter === id ? "bg-white/20 text-white" : "bg-slate-100 text-slate-600"}`}>
                {count}
              </span>
            </button>
          ))}
        </div>

        <div className="mt-5">
          {visible.length === 0 ? (
            <p className={`${inner} text-center text-sm text-slate-500`}>No students match your search.</p>
          ) : (
            <>
              <ul className="space-y-3 md:hidden">
                {visible.map((s, idx) => (
                  <li key={s?.id ?? idx} className={inner}>
                    <div className="flex items-start justify-between gap-3">
                      <div className="min-w-0">
                        <p className="font-semibold text-slate-900">{s?.name || "Unnamed"}</p>
                        <p className="text-sm text-slate-500">
                          {s?.id || ""} · {s?.dept || ""}, {s?.batch || ""}
                        </p>
                      </div>
                      <Badge status={s?.room ? "Assigned" : "Waiting"}>{s?.room ? `Seat ${s.room}` : "Waiting"}</Badge>
                    </div>
                    <p className="mt-3 flex items-center gap-2 text-sm text-slate-700">
                      <Droplet className="h-4 w-4 text-rose-500" />
                      Blood group {s?.blood || "N/A"}
                    </p>
                    <p className="mt-1 text-sm text-slate-600">
                      {s?.ecName || "N/A"} ({s?.ecRelation || ""}) ·{" "}
                      {s?.ecPhone ? (
                        <a className="font-medium text-blue-600 underline" href={`tel:${s.ecPhone}`}>
                          {s.ecPhone}
                        </a>
                      ) : (
                        "No phone"
                      )}
                    </p>
                    <div className="mt-3">{action(s)}</div>
                  </li>
                ))}
              </ul>

              <div className="hidden overflow-x-auto md:block">
                <table className="w-full text-left text-sm">
                  <thead>
                    <tr className="border-b border-slate-200 text-slate-500">
                      <th className="px-3 py-3 font-semibold">Student</th>
                      <th className="px-3 py-3 font-semibold">Student ID</th>
                      <th className="px-3 py-3 font-semibold">Room / seat</th>
                      <th className="px-3 py-3 font-semibold">Blood</th>
                      <th className="px-3 py-3 font-semibold">Emergency contact</th>
                      <th className="px-3 py-3 font-semibold"><span className="sr-only">Actions</span></th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100">
                    {visible.map((s, idx) => (
                      <tr key={s?.id ?? idx} className="hover:bg-slate-50/50">
                        <td className="px-3 py-3.5">
                          <p className="font-semibold text-slate-900">{s?.name || "Unnamed"}</p>
                          <p className="text-xs text-slate-500">
                            {s?.dept || ""} · Batch {s?.batch || ""}
                          </p>
                        </td>
                        <td className="px-3 py-3.5 text-slate-600">{s?.id || ""}</td>
                        <td className="px-3 py-3.5">
                          {s?.room ? <Badge status="Assigned">Seat {s.room}</Badge> : <Badge status="Waiting">Waiting</Badge>}
                        </td>
                        <td className="px-3 py-3.5">
                          <span className="inline-flex items-center gap-1.5 font-semibold text-rose-600">
                            <Droplet className="h-4 w-4" />
                            {s?.blood || "N/A"}
                          </span>
                        </td>
                        <td className="px-3 py-3.5">
                          <p className="text-slate-800">
                            {s?.ecName || "N/A"} <span className="text-slate-500">({s?.ecRelation || ""})</span>
                          </p>
                          {s?.ecPhone ? (
                            <a className="inline-flex items-center gap-1 text-xs font-medium text-blue-600 underline" href={`tel:${s.ecPhone}`}>
                              <Phone className="h-3 w-3" />
                              {s.ecPhone}
                            </a>
                          ) : (
                            <span className="text-xs text-slate-400">No phone</span>
                          )}
                        </td>
                        <td className="px-3 py-3.5 text-right">{action(s)}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </>
          )}

          {rows.length > 0 && (
            <div className="mt-4 flex items-center justify-between text-sm text-slate-500">
              <span>
                Showing {safePage * PAGE_SIZE + 1}–{Math.min(rows.length, (safePage + 1) * PAGE_SIZE)} of {rows.length}
              </span>
              <div className="flex gap-2">
                <button
                  type="button"
                  onClick={() => setPage((prev) => Math.max(0, prev - 1))}
                  disabled={safePage === 0}
                  className={`${BTN_BASE} ${BTN_KIND.secondary} px-3 py-1.5 text-xs`}
                >
                  Prev
                </button>
                <button
                  type="button"
                  onClick={() => setPage((prev) => Math.min(pages - 1, prev + 1))}
                  disabled={safePage >= pages - 1}
                  className={`${BTN_BASE} ${BTN_KIND.secondary} px-3 py-1.5 text-xs`}
                >
                  Next
                </button>
              </div>
            </div>
          )}
        </div>
      </section>
    </>
  );
}