import { Ticket, ArrowRightLeft, Wrench, CheckCircle2, XCircle, Undo2 } from "lucide-react";

const card = "rounded-2xl border border-slate-200 bg-white shadow-sm p-5";
const inner = "rounded-xl border border-slate-200 bg-slate-50 p-4";
const inputCls =
  "block w-full rounded-xl border border-slate-300 bg-white px-3.5 py-2.5 text-sm text-slate-900 placeholder:text-slate-400 focus:outline-none focus-visible:ring-2 focus-visible:ring-blue-500";
const focusRing =
  "focus:outline-none focus-visible:ring-2 focus-visible:ring-blue-500 focus-visible:ring-offset-2";

const BTN_BASE = `inline-flex items-center justify-center gap-2 rounded-xl font-semibold transition-colors ${focusRing}`;
const BTN_KIND = {
  primary: "bg-[#1E3A8A] text-white hover:bg-[#172554]",
  secondary: "border border-slate-300 bg-white text-slate-700 hover:bg-slate-50 shadow-sm",
  danger: "border border-rose-200 bg-rose-50 text-rose-700 hover:bg-rose-100",
};

const TONE = {
  green: "bg-emerald-100 text-emerald-800 ring-emerald-600/20",
  amber: "bg-amber-100 text-amber-800 ring-amber-600/20",
  rose: "bg-rose-100 text-rose-800 ring-rose-600/20",
  blue: "bg-blue-100 text-blue-800 ring-blue-600/20",
  slate: "bg-slate-100 text-slate-800 ring-slate-600/20",
};
const STATUS_TONE = {
  Paid: "green",
  Pending: "amber",
  Approved: "green",
  Rejected: "rose",
  Resolved: "green",
  "In Progress": "blue",
};

function Badge({ status }) {
  const tone = TONE[STATUS_TONE[status] || "slate"];
  return (
    <span className={`inline-flex items-center gap-1 rounded-full px-2.5 py-0.5 text-xs font-semibold ring-1 ring-inset ${tone}`}>
      {status || "Pending"}
    </span>
  );
}

function safeDate(iso) {
  if (!iso) return null;
  const str = String(iso).trim();
  const d = new Date(str.length === 10 ? `${str}T00:00:00` : str);
  return Number.isNaN(d.getTime()) ? null : d;
}

function fmtDate(iso) {
  const d = safeDate(iso);
  return d ? d.toLocaleDateString("en-GB", { day: "numeric", month: "short", year: "numeric" }) : String(iso || "—");
}

function fmtDateTime(iso) {
  const d = safeDate(iso);
  return d
    ? d.toLocaleString("en-GB", { day: "numeric", month: "short", hour: "2-digit", minute: "2-digit" })
    : String(iso || "—");
}

function StudentLine({ student, fallbackName, fallbackId, fallbackRoom }) {
  const name = student?.name || fallbackName;
  const id = student?.id || fallbackId;
  const room = student?.room || fallbackRoom;

  if (!name && !id) {
    return <p className="text-sm text-slate-500">Unknown student</p>;
  }

  return (
    <p className="text-sm">
      <span className="font-semibold text-slate-900">{name || "Student"}</span>
      <span className="text-slate-500">
        {id ? ` · ${id}` : ""} · {room ? `Seat ${room}` : "No room yet"}
      </span>
    </p>
  );
}

export default function RequestsTab({
  data = {},
  byId = {},
  reqTab = "gate",
  setReqTab = () => {},
  activeSubTab,
  setActiveSubTab,
  gatePasses: gatePassesProp,
  roomChanges: roomChangesProp,
  complaints: complaintsProp,
  actions = {},
  onUpdateGatePass,
  onUpdateRoomChange,
  onUpdateComplaintStatus,
}) {
  const rawTab = activeSubTab || reqTab || "gate";
  const currentTab = rawTab === "maintenance" ? "complaints" : rawTab;

  const changeTab = (nextId) => {
    setReqTab?.(nextId);
    setActiveSubTab?.(nextId);
  };

  const gatePasses = Array.isArray(gatePassesProp)
    ? gatePassesProp
    : Array.isArray(data?.gatePasses)
      ? data.gatePasses
      : [];

  const roomChanges = Array.isArray(roomChangesProp)
    ? roomChangesProp
    : Array.isArray(data?.roomChanges)
      ? data.roomChanges
      : [];

  const complaints = Array.isArray(complaintsProp)
    ? complaintsProp
    : Array.isArray(data?.complaints)
      ? data.complaints
      : [];

  const studentMap = byId && typeof byId === "object" ? byId : {};

  const gatePending = gatePasses.filter((g) => g?.status === "Pending").length;
  const roomPending = roomChanges.filter((r) => r?.status === "Pending").length;
  const openComplaints = complaints.filter((c) => c?.status !== "Resolved" && c?.status !== "Closed").length;

  const sortPending = (list) =>
    [...(Array.isArray(list) ? list : [])].sort(
      (a, b) => (a?.status === "Pending" ? 0 : 1) - (b?.status === "Pending" ? 0 : 1)
    );

  const handleGate = (g, status) => {
    if (actions?.decideGate) return actions.decideGate(g, status);
    onUpdateGatePass?.(g?.id, status);
  };

  const handleRoomApprove = (r) => {
    if (actions?.openApproveRoom) return actions.openApproveRoom(r);
    onUpdateRoomChange?.(r?.id, "Approved");
  };

  const handleRoomReject = (r) => {
    if (actions?.rejectRoom) return actions.rejectRoom(r);
    onUpdateRoomChange?.(r?.id, "Rejected");
  };

  const handleRoomReopen = (r) => {
    if (actions?.reopenRoom) return actions.reopenRoom(r);
    onUpdateRoomChange?.(r?.id, "Pending");
  };

  const handleComplaint = (c, status) => {
    if (actions?.setComplaint) return actions.setComplaint(c, status);
    onUpdateComplaintStatus?.(c?.id, status);
  };

  return (
    <div>
      <div className="mb-6">
        <h1 className="text-2xl font-semibold tracking-tight text-slate-900 sm:text-3xl">Requests Center</h1>
        <p className="mt-1 text-slate-500">Approve or reject student passes, room changes and maintenance issues.</p>
      </div>

      <div className="flex flex-wrap gap-2">
        {[
          { id: "gate", label: "Gate pass & leave", count: gatePending },
          { id: "room", label: "Room changes", count: roomPending },
          { id: "complaints", label: "Maintenance & complaints", count: openComplaints },
        ].map(({ id, label, count }) => (
          <button
            key={id}
            type="button"
            onClick={() => changeTab(id)}
            className={`inline-flex items-center gap-2 rounded-full px-4 py-2 text-sm font-semibold transition-colors ${focusRing} ${
              currentTab === id
                ? "bg-[#1E3A8A] text-white shadow-sm"
                : "border border-slate-200 bg-white text-slate-700 hover:bg-slate-50"
            }`}
          >
            {label}
            {count > 0 && (
              <span
                className={`rounded-full px-2 py-0.5 text-xs ${
                  currentTab === id ? "bg-white/20 text-white" : "bg-amber-100 text-amber-800"
                }`}
              >
                {count}
              </span>
            )}
          </button>
        ))}
      </div>

      <ul className="mt-5 space-y-4">
        {currentTab === "gate" &&
          (gatePasses.length === 0 ? (
            <p className={`${inner} text-center text-sm text-slate-500`}>No gate pass or leave requests.</p>
          ) : (
            sortPending(gatePasses).map((g, idx) => {
              const s = studentMap[g?.studentId];
              const startVal = g?.out ?? g?.fromDate;
              const endVal = g?.back ?? g?.toDate;
              const isLeave = String(g?.type || "").toLowerCase().includes("leave");
              const span = isLeave ? `${fmtDate(startVal)} → ${fmtDate(endVal)}` : `${fmtDateTime(startVal)} → ${fmtDateTime(endVal)}`;

              return (
                <li key={g?.id ?? idx} className={card}>
                  <div className="flex flex-wrap items-start justify-between gap-3">
                    <div className="min-w-0">
                      <StudentLine
                        student={s}
                        fallbackName={g?.studentName}
                        fallbackId={g?.studentId}
                        fallbackRoom={g?.room}
                      />
                      <p className="mt-2 flex items-center gap-2 text-sm text-slate-800">
                        <Ticket className="h-4 w-4 shrink-0 text-blue-600" />
                        <span className="font-semibold">{g?.type || "Pass"}</span>
                        {g?.reason ? ` · ${g.reason}` : ""}
                      </p>
                      <p className="mt-1 text-sm text-slate-500">
                        {g?.destination ? `${g.destination} · ` : ""}
                        {span}
                      </p>
                    </div>
                    <Badge status={g?.status} />
                  </div>

                  <div className="mt-4 flex flex-wrap gap-2">
                    {g?.status === "Pending" ? (
                      <>
                        <button
                          type="button"
                          onClick={() => handleGate(g, "Approved")}
                          className={`${BTN_BASE} ${BTN_KIND.primary} px-3 py-1.5 text-xs`}
                        >
                          <CheckCircle2 className="h-4 w-4" />
                          Approve
                        </button>
                        <button
                          type="button"
                          onClick={() => handleGate(g, "Rejected")}
                          className={`${BTN_BASE} ${BTN_KIND.danger} px-3 py-1.5 text-xs`}
                        >
                          <XCircle className="h-4 w-4" />
                          Reject
                        </button>
                      </>
                    ) : (
                      <button
                        type="button"
                        onClick={() => handleGate(g, "Pending")}
                        className={`${BTN_BASE} ${BTN_KIND.secondary} px-3 py-1.5 text-xs`}
                      >
                        <Undo2 className="h-4 w-4" />
                        Undo decision
                      </button>
                    )}
                  </div>
                </li>
              );
            })
          ))}

        {currentTab === "room" &&
          (roomChanges.length === 0 ? (
            <p className={`${inner} text-center text-sm text-slate-500`}>No room change requests.</p>
          ) : (
            sortPending(roomChanges).map((r, idx) => {
              const s = studentMap[r?.studentId];
              return (
                <li key={r?.id ?? idx} className={card}>
                  <div className="flex flex-wrap items-start justify-between gap-3">
                    <div className="min-w-0">
                      <StudentLine
                        student={s}
                        fallbackName={r?.studentName}
                        fallbackId={r?.studentId}
                        fallbackRoom={r?.fromSeat}
                      />
                      <p className="mt-2 flex items-center gap-2 text-sm text-slate-800">
                        <ArrowRightLeft className="h-4 w-4 shrink-0 text-blue-600" />
                        From seat {r?.fromSeat || "N/A"}
                        {r?.newSeat ? ` → ${r.newSeat}` : ""}
                      </p>
                      <p className="mt-1 text-sm text-slate-500">
                        {r?.reason || "No reason given"} · Preference: {r?.preference || "Any"} · Sent {fmtDate(r?.date)}
                      </p>
                    </div>
                    <Badge status={r?.status} />
                  </div>

                  <div className="mt-4 flex flex-wrap gap-2">
                    {r?.status === "Pending" && (
                      <>
                        <button
                          type="button"
                          onClick={() => handleRoomApprove(r)}
                          className={`${BTN_BASE} ${BTN_KIND.primary} px-3 py-1.5 text-xs`}
                        >
                          <CheckCircle2 className="h-4 w-4" />
                          Approve
                        </button>
                        <button
                          type="button"
                          onClick={() => handleRoomReject(r)}
                          className={`${BTN_BASE} ${BTN_KIND.danger} px-3 py-1.5 text-xs`}
                        >
                          <XCircle className="h-4 w-4" />
                          Reject
                        </button>
                      </>
                    )}
                    {r?.status === "Rejected" && (
                      <button
                        type="button"
                        onClick={() => handleRoomReopen(r)}
                        className={`${BTN_BASE} ${BTN_KIND.secondary} px-3 py-1.5 text-xs`}
                      >
                        <Undo2 className="h-4 w-4" />
                        Reopen
                      </button>
                    )}
                  </div>
                </li>
              );
            })
          ))}

        {currentTab === "complaints" &&
          (complaints.length === 0 ? (
            <p className={`${inner} text-center text-sm text-slate-500`}>No maintenance issues or complaints.</p>
          ) : (
            sortPending(complaints).map((c, idx) => {
              const s = studentMap[c?.studentId];
              const currentStatus = c?.status || "Pending";
              return (
                <li key={c?.id ?? idx} className={card}>
                  <div className="flex flex-wrap items-start justify-between gap-3">
                    <div className="min-w-0">
                      <StudentLine
                        student={s}
                        fallbackName={c?.studentName}
                        fallbackId={c?.studentId}
                        fallbackRoom={c?.room}
                      />
                      <p className="mt-2 flex items-center gap-2 text-sm font-semibold text-slate-900">
                        <Wrench className="h-4 w-4 shrink-0 text-blue-600" />
                        {c?.subject || c?.title || "Maintenance issue"}
                      </p>
                      <p className="mt-1 text-sm text-slate-500">
                        {[c?.id, c?.category, c?.location, fmtDate(c?.date)].filter(Boolean).join(" · ")}
                      </p>
                    </div>
                    <Badge status={currentStatus} />
                  </div>

                  <div className="mt-4 flex items-center gap-3">
                    <label htmlFor={`st-${c?.id ?? idx}`} className="text-sm font-medium text-slate-700">
                      Status
                    </label>
                    <select
                      id={`st-${c?.id ?? idx}`}
                      value={currentStatus}
                      onChange={(e) => handleComplaint(c, e.target.value)}
                      className={`${inputCls} !w-auto !py-1.5`}
                    >
                      {["Pending", "In Progress", "Resolved"].map((st) => (
                        <option key={st} value={st}>
                          {st}
                        </option>
                      ))}
                    </select>
                  </div>
                </li>
              );
            })
          ))}
      </ul>
    </div>
  );
}