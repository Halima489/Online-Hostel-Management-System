import { useState, useEffect, useRef } from "react";
import { X, CheckCircle2, Banknote } from "lucide-react";

const inputCls = "block w-full rounded-xl border border-slate-300 bg-white px-3.5 py-2.5 text-sm text-slate-900 placeholder:text-slate-400 focus:outline-none focus-visible:ring-2 focus-visible:ring-blue-500";
const focusRing = "focus:outline-none focus-visible:ring-2 focus-visible:ring-blue-500 focus-visible:ring-offset-2";

const BTN_BASE = `inline-flex items-center justify-center gap-2 rounded-xl font-semibold transition-colors ${focusRing}`;
const BTN_KIND = {
  primary: "bg-[#1E3A8A] text-white hover:bg-[#172554]",
  secondary: "border border-slate-300 bg-white text-slate-700 hover:bg-slate-50 shadow-sm",
};

const FLOORS = [1, 2, 3, 4];
const SEAT_RENT = 4000;
const MESS_CHARGE = 3500;
const MONTHLY_DUE = SEAT_RENT + MESS_CHARGE;
const PAY_METHODS = ["bKash", "Nagad", "Cash", "Bank transfer"];

const floorOf = (seat) => seat[0];

function Modal({ title, onClose, children }) {
  const panelRef = useRef(null);
  const closeRef = useRef(onClose);
  closeRef.current = onClose;

  useEffect(() => {
    const prev = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    const onKey = (e) => e.key === "Escape" && closeRef.current();
    document.addEventListener("keydown", onKey);
    panelRef.current?.focus();
    return () => {
      document.body.style.overflow = prev;
      document.removeEventListener("keydown", onKey);
    };
  }, []);

  return (
    <div className="fixed inset-0 z-[60] flex items-end justify-center sm:items-center sm:p-4">
      <div onClick={onClose} aria-hidden="true" className="absolute inset-0 bg-slate-900/40 backdrop-blur-sm" />
      <div
        ref={panelRef}
        tabIndex={-1}
        role="dialog"
        aria-modal="true"
        className="relative max-h-[92vh] w-full max-w-lg overflow-y-auto rounded-t-3xl border border-slate-200 bg-white p-6 shadow-2xl focus:outline-none sm:rounded-3xl"
      >
        <div className="mb-5 flex items-start justify-between gap-4">
          <h2 className="text-xl font-semibold text-slate-900">{title}</h2>
          <button onClick={onClose} aria-label="Close dialog" className={`rounded-lg p-1.5 text-slate-500 hover:bg-slate-100 ${focusRing}`}><X className="h-5 w-5" /></button>
        </div>
        {children}
      </div>
    </div>
  );
}

function SeatOptions({ seats }) {
  return FLOORS.map((f) => {
    const list = seats.filter((s) => floorOf(s) === String(f));
    return list.length ? (
      <optgroup key={f} label={`Floor ${f}`}>
        {list.map((s) => <option key={s} value={s}>{s}</option>)}
      </optgroup>
    ) : null;
  });
}

export function RoomModal({ student, vacantSeats, onSave, onClose }) {
  const [seat, setSeat] = useState(student.room || "");
  const seats = student.room ? [student.room, ...vacantSeats] : vacantSeats;
  return (
    <Modal title={student.room ? "Manage room assignment" : "Assign a room"} onClose={onClose}>
      <p className="mb-4 text-sm text-slate-600">{student.name} · {student.id} · currently {student.room ? `in seat ${student.room}` : "without a room"}</p>
      <form onSubmit={(e) => { e.preventDefault(); onSave(seat || null); }} className="space-y-4">
        <div>
          <label htmlFor="seat" className="mb-1.5 block text-sm font-medium text-slate-700">Seat</label>
          <select id="seat" value={seat} onChange={(e) => setSeat(e.target.value)} className={inputCls}>
            <option value="">Unassigned (vacate room)</option>
            <SeatOptions seats={seats} />
          </select>
          <p className="mt-1.5 text-sm text-slate-500">{vacantSeats.length} vacant seats available.</p>
        </div>
        <div className="flex flex-col-reverse gap-3 pt-2 sm:flex-row sm:justify-end">
          <button type="button" onClick={onClose} className={`${BTN_BASE} ${BTN_KIND.secondary} px-4 py-2.5 text-sm`}>Cancel</button>
          <button type="submit" disabled={seat === (student.room || "")} className={`${BTN_BASE} ${BTN_KIND.primary} px-4 py-2.5 text-sm`}>Save assignment</button>
        </div>
      </form>
    </Modal>
  );
}

export function ApproveRoomModal({ req, student, vacantSeats, onApprove, onClose }) {
  const [seat, setSeat] = useState(vacantSeats[0] || "");
  return (
    <Modal title="Approve room change" onClose={onClose}>
      <p className="mb-1 text-sm text-slate-800 font-semibold">{student?.name} · {student?.id}</p>
      <p className="mb-4 text-sm text-slate-500">Moving from seat {req.fromSeat}. Reason: {req.reason}. Preference: {req.preference}.</p>
      <form onSubmit={(e) => { e.preventDefault(); if (seat) onApprove(seat); }} className="space-y-4">
        <div>
          <label htmlFor="new-seat" className="mb-1.5 block text-sm font-medium text-slate-700">New seat</label>
          <select id="new-seat" value={seat} onChange={(e) => setSeat(e.target.value)} className={inputCls} disabled={!vacantSeats.length}>
            <SeatOptions seats={vacantSeats} />
          </select>
          <p className="mt-1.5 text-sm text-slate-500">{vacantSeats.length ? "The student is moved as soon as you approve." : "No vacant seats right now."}</p>
        </div>
        <div className="flex flex-col-reverse gap-3 pt-2 sm:flex-row sm:justify-end">
          <button type="button" onClick={onClose} className={`${BTN_BASE} ${BTN_KIND.secondary} px-4 py-2.5 text-sm`}>Cancel</button>
          <button type="submit" disabled={!seat} className={`${BTN_BASE} ${BTN_KIND.primary} px-4 py-2.5 text-sm`}><CheckCircle2 className="h-4 w-4" />Approve & move</button>
        </div>
      </form>
    </Modal>
  );
}

export function PaymentModal({ student, onConfirm, onClose }) {
  const [method, setMethod] = useState(PAY_METHODS[0]);
  return (
    <Modal title="Record payment" onClose={onClose}>
      <p className="mb-1 text-sm text-slate-600">{student.name} · {student.id} · Seat {student.room}</p>
      <p className="mb-4 text-2xl font-semibold text-slate-900">৳{MONTHLY_DUE.toLocaleString("en-US")}</p>
      <form onSubmit={(e) => { e.preventDefault(); onConfirm(method); }} className="space-y-4">
        <div>
          <label htmlFor="method" className="mb-1.5 block text-sm font-medium text-slate-700">Payment method</label>
          <select id="method" value={method} onChange={(e) => setMethod(e.target.value)} className={inputCls}>
            {PAY_METHODS.map((m) => <option key={m}>{m}</option>)}
          </select>
        </div>
        <div className="flex flex-col-reverse gap-3 pt-2 sm:flex-row sm:justify-end">
          <button type="button" onClick={onClose} className={`${BTN_BASE} ${BTN_KIND.secondary} px-4 py-2.5 text-sm`}>Cancel</button>
          <button type="submit" className={`${BTN_BASE} ${BTN_KIND.primary} px-4 py-2.5 text-sm`}><Banknote className="h-4 w-4" />Mark as paid</button>
        </div>
      </form>
    </Modal>
  );
}