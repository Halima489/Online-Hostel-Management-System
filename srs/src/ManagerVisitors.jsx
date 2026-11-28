import { useMemo, useState } from "react";
import { UserCheck, Search, CheckCircle2, Clock, LogOut } from "lucide-react";

const STATUS_OPTIONS = ["Pending", "Inside Hostel", "Approved", "Checked Out", "Rejected"];

function normalizeStatus(status) {
  if (!status || String(status).trim().toLowerCase() === "pending") return "Pending";
  return String(status).trim();
}

function getBadgeStyle(status) {
  const s = normalizeStatus(status).toLowerCase();
  if (s === "inside hostel") {
    return "bg-emerald-100 text-emerald-800 ring-1 ring-emerald-300 hover:bg-emerald-200";
  }
  if (s === "approved") {
    return "bg-blue-100 text-blue-800 ring-1 ring-blue-300 hover:bg-blue-200";
  }
  if (s === "checked out") {
    return "bg-slate-200 text-slate-800 ring-1 ring-slate-300 hover:bg-slate-300";
  }
  if (s === "rejected") {
    return "bg-rose-100 text-rose-800 ring-1 ring-rose-300 hover:bg-rose-200";
  }
  return "bg-amber-100 text-amber-800 ring-1 ring-amber-300 hover:bg-amber-200";
}

export default function ManagerVisitors({
  visitors = [],
  onUpdateVisitorStatus,
  onUpdateStatus,
  onStatusChange,
}) {
  const [query, setQuery] = useState("");
  const [statusFilter, setStatusFilter] = useState("All");

  const handleStatusUpdate = (visitor, nextStatus) => {
    const id = visitor?.id ?? visitor?.visitorId ?? visitor?._id;
    const fn = onUpdateVisitorStatus || onUpdateStatus || onStatusChange;
    if (typeof fn === "function") {
      if (id !== undefined && id !== null) {
        fn(id, nextStatus, visitor);
      } else {
        fn(visitor, nextStatus);
      }
    }
  };

  const handleQuickInside = (visitor) => {
    const current = normalizeStatus(visitor?.status);
    const nextStatus = current === "Inside Hostel" ? "Checked Out" : "Inside Hostel";
    handleStatusUpdate(visitor, nextStatus);
  };

  const filteredVisitors = useMemo(() => {
    const list = Array.isArray(visitors) ? visitors : [];
    const q = query.trim().toLowerCase();

    return list.filter((v) => {
      if (!v) return false;
      const currentStatus = normalizeStatus(v.status);
      const matchesFilter =
        statusFilter === "All" || currentStatus.toLowerCase() === statusFilter.toLowerCase();
      if (!matchesFilter) return false;

      if (!q) return true;
      const hay = [
        v.visitorName,
        v.name,
        v.studentName,
        v.visitingStudent,
        v.studentId,
        v.relation,
        v.phone,
        v.date,
        v.time,
        currentStatus,
      ]
        .filter(Boolean)
        .join(" ")
        .toLowerCase();

      return hay.includes(q);
    });
  }, [visitors, query, statusFilter]);

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-semibold tracking-tight text-slate-900 sm:text-3xl">
            Visitor Logs
          </h1>
          <p className="mt-1 text-slate-500">
            Monitor guests and visitor entries inside the hostel premises. Click status to mark Inside Hostel.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          <div className="relative">
            <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
            <input
              type="text"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Search visitor or student..."
              className="rounded-xl border border-slate-300 bg-white py-2 pl-9 pr-3.5 text-sm text-slate-900 placeholder:text-slate-400 focus:outline-none focus-visible:ring-2 focus-visible:ring-blue-500"
            />
          </div>

          <select
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value)}
            aria-label="Filter by status"
            className="rounded-xl border border-slate-300 bg-white px-3.5 py-2 text-sm font-medium text-slate-700 focus:outline-none focus-visible:ring-2 focus-visible:ring-blue-500"
          >
            <option value="All">All Status</option>
            {STATUS_OPTIONS.map((st) => (
              <option key={st} value={st}>
                {st}
              </option>
            ))}
          </select>
        </div>
      </div>

      <div className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm">
        <div className="flex items-center justify-between border-b border-slate-200 px-5 py-4">
          <h2 className="flex items-center gap-2 text-base font-semibold text-slate-900">
            <UserCheck className="h-5 w-5 text-[#1E3A8A]" />
            Recent Visitors
          </h2>
          <span className="text-xs font-medium text-slate-500">
            Total: {filteredVisitors.length}
          </span>
        </div>

        <div className="overflow-x-auto">
          <table className="min-w-full divide-y divide-slate-200 text-left text-sm">
            <thead className="bg-slate-50 text-xs font-semibold uppercase tracking-wider text-slate-500">
              <tr>
                <th className="px-4 py-3">Visitor Name</th>
                <th className="px-4 py-3">Visiting Student</th>
                <th className="px-4 py-3">Relation</th>
                <th className="px-4 py-3">Phone</th>
                <th className="px-4 py-3">Date &amp; Time</th>
                <th className="px-4 py-3">Status</th>
                <th className="px-4 py-3 text-right">Action</th>
              </tr>
            </thead>

            <tbody className="divide-y divide-slate-200 bg-white">
              {filteredVisitors.length === 0 ? (
                <tr>
                  <td colSpan={7} className="px-4 py-8 text-center text-slate-500">
                    No visitor log entries found.
                  </td>
                </tr>
              ) : (
                filteredVisitors.map((v, idx) => {
                  const rowKey = v.id ?? v.visitorId ?? `visitor-${idx}`;
                  const currentStatus = normalizeStatus(v.status);
                  const isInside = currentStatus.toLowerCase() === "inside hostel";

                  return (
                    <tr key={rowKey} className="hover:bg-slate-50/80">
                      <td className="whitespace-nowrap px-4 py-3.5 font-medium text-slate-900">
                        {v.visitorName || v.name || "—"}
                      </td>
                      <td className="whitespace-nowrap px-4 py-3.5 text-slate-700">
                        {v.studentName || v.visitingStudent || v.studentId || "—"}
                      </td>
                      <td className="whitespace-nowrap px-4 py-3.5 text-slate-600">
                        {v.relation || "—"}
                      </td>
                      <td className="whitespace-nowrap px-4 py-3.5 text-slate-600">
                        {v.phone || "—"}
                      </td>
                      <td className="whitespace-nowrap px-4 py-3.5 text-slate-600">
                        {[v.date, v.time].filter(Boolean).join(" at ") || "—"}
                      </td>
                      <td className="whitespace-nowrap px-4 py-3.5">
                        <button
                          type="button"
                          onClick={() => handleQuickInside(v)}
                          title="Click to toggle Inside Hostel"
                          className={`inline-flex cursor-pointer items-center gap-1.5 rounded-full px-3 py-1 text-xs font-semibold transition ${getBadgeStyle(
                            currentStatus
                          )}`}
                        >
                          {isInside ? (
                            <CheckCircle2 className="h-3.5 w-3.5" />
                          ) : (
                            <Clock className="h-3.5 w-3.5" />
                          )}
                          <span>{currentStatus}</span>
                        </button>
                      </td>
                      <td className="whitespace-nowrap px-4 py-3.5 text-right">
                        <div className="inline-flex items-center gap-2">
                          {!isInside ? (
                            <button
                              type="button"
                              onClick={() => handleStatusUpdate(v, "Inside Hostel")}
                              className="inline-flex items-center gap-1 rounded-lg bg-emerald-600 px-2.5 py-1.5 text-xs font-semibold text-white hover:bg-emerald-700"
                            >
                              <CheckCircle2 className="h-3.5 w-3.5" />
                              Inside Hostel
                            </button>
                          ) : (
                            <button
                              type="button"
                              onClick={() => handleStatusUpdate(v, "Checked Out")}
                              className="inline-flex items-center gap-1 rounded-lg border border-slate-300 bg-white px-2.5 py-1.5 text-xs font-semibold text-slate-700 hover:bg-slate-100"
                            >
                              <LogOut className="h-3.5 w-3.5" />
                              Check Out
                            </button>
                          )}

                          <select
                            value={
                              STATUS_OPTIONS.includes(currentStatus) ? currentStatus : "Pending"
                            }
                            onChange={(e) => handleStatusUpdate(v, e.target.value)}
                            aria-label={`Change status for ${v.visitorName || "visitor"}`}
                            className="rounded-lg border border-slate-300 bg-white px-2 py-1 text-xs font-medium text-slate-700 focus:outline-none focus-visible:ring-2 focus-visible:ring-blue-500"
                          >
                            {STATUS_OPTIONS.map((opt) => (
                              <option key={opt} value={opt}>
                                {opt}
                              </option>
                            ))}
                          </select>
                        </div>
                      </td>
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}