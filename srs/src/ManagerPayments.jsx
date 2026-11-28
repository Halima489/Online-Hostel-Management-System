import { useEffect, useMemo, useState } from "react";
import { CreditCard, CheckCircle2, Search, PlusCircle } from "lucide-react";

const STORAGE_KEY = "moonmoon.hostel.shared.v1";
const SYNC_EVENT = "moonmoon:hostel-data-updated";

function readStorageBundle() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return {};
    const parsed = JSON.parse(raw);
    return parsed && typeof parsed === "object" ? parsed : {};
  } catch {
    return {};
  }
}

function broadcastStorageUpdate(nextBundle) {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(nextBundle));
    window.dispatchEvent(new CustomEvent(SYNC_EVENT, { detail: nextBundle }));
  } catch {
    // ignore storage error
  }
}

function toAmount(val) {
  if (typeof val === "number") return Number.isFinite(val) ? val : 0;
  if (typeof val === "string") {
    const digits = Number(val.replace(/[^\d.-]/g, ""));
    return Number.isFinite(digits) ? digits : 0;
  }
  return 0;
}

function getFallbackStudent(data, saved, students) {
  const pool = [
    data?.student,
    data?.currentStudent,
    data?.user,
    data?.currentUser,
    data?.profile,
    saved?.student,
    saved?.currentStudent,
    saved?.user,
    saved?.currentUser,
    saved?.profile,
  ].filter((x) => x && typeof x === "object");

  const firstStudent = Array.isArray(students) && students.length > 0 ? students[0] : null;
  const src = pool[0] || firstStudent || {};

  return {
    name: src?.name || src?.fullName || src?.studentName || "Halima Begum",
    id: src?.id || src?.studentId || src?.roll || "2021-174-0457",
    room: src?.room || src?.seat || src?.roomNo || "204-B",
  };
}

function normalizeRows(source, fallbackStudent) {
  if (!source) return [];

  const buildRow = (rawItem, key, index) => {
    const obj = rawItem && typeof rawItem === "object" ? rawItem : {};

    const description =
      obj.description ||
      obj.title ||
      obj.label ||
      obj.feeType ||
      obj.purpose ||
      obj.note ||
      obj.month ||
      "Hostel Fee";

    const studentName =
      obj.studentName ||
      obj.student ||
      obj.userName ||
      obj.payerName ||
      fallbackStudent.name;

    const studentId =
      obj.studentId ||
      obj.sid ||
      obj.roll ||
      obj.userId ||
      fallbackStudent.id;

    const room = obj.room || obj.seat || obj.roomNo || fallbackStudent.room || "";
    const date = obj.date || obj.paidDate || obj.dueDate || obj.createdAt || "—";
    const method = obj.method || obj.paymentMethod || obj.channel || "—";
    const amount = toAmount(
      obj.amount ?? obj.fee ?? obj.total ?? obj.paidAmount ?? obj.due ?? obj.tk ?? 0
    );
    const status = obj.status || obj.paymentStatus || "Pending";

    return {
      id: obj.id ?? obj.txId ?? obj.invoiceId ?? key ?? `PAY-${index + 1}`,
      description,
      studentName,
      studentId,
      room,
      date,
      method,
      amount,
      status,
      raw: obj,
    };
  };

  if (Array.isArray(source)) {
    return source
      .filter((item) => item !== null && item !== undefined)
      .map((item, idx) => buildRow(item, null, idx));
  }

  if (typeof source === "object") {
    return Object.entries(source).map(([k, v], idx) => buildRow(v, k, idx));
  }

  return [];
}

function formatTk(num) {
  return `৳${Number(num || 0).toLocaleString("en-IN")}`;
}

export default function ManagerPayments({
  students = [],
  payments,
  data = {},
  onMarkPaid = () => {},
  onUpdatePaymentStatus,
  onAddDue,
}) {
  const [query, setQuery] = useState("");
  const [statusFilter, setStatusFilter] = useState("All");
  const [localRows, setLocalRows] = useState([]);
  const [storageTick, setStorageTick] = useState(0);

  const [dueInput, setDueInput] = useState({
    studentName: "",
    studentId: "",
    room: "",
    description: "",
    amount: "",
    date: new Date().toISOString().slice(0, 10),
    method: "Due",
  });

  useEffect(() => {
    const onSync = () => setStorageTick((t) => t + 1);
    window.addEventListener("storage", onSync);
    window.addEventListener(SYNC_EVENT, onSync);
    return () => {
      window.removeEventListener("storage", onSync);
      window.removeEventListener(SYNC_EVENT, onSync);
    };
  }, []);

  const paymentRows = useMemo(() => {
    void storageTick;
    const saved = readStorageBundle();
    const fallbackStudent = getFallbackStudent(data, saved, students);

    const candidate =
      payments ??
      data?.payments ??
      data?.transactions ??
      data?.paymentHistory ??
      saved?.payments ??
      saved?.transactions ??
      saved?.paymentHistory ??
      [];

    const baseRows = normalizeRows(candidate, fallbackStudent);
    const mergedMap = new Map();

    localRows.forEach((r) => {
      if (r?.id) mergedMap.set(String(r.id), r);
    });

    baseRows.forEach((r) => {
      const key = String(r.id);
      if (mergedMap.has(key)) {
        mergedMap.set(key, { ...r, ...mergedMap.get(key) });
      } else {
        mergedMap.set(key, r);
      }
    });

    const studentMap = {};
    (Array.isArray(students) ? students : []).forEach((s) => {
      if (s?.id) studentMap[s.id] = s;
      if (s?.studentId) studentMap[s.studentId] = s;
      if (s?.name) studentMap[s.name.toLowerCase()] = s;
    });

    return Array.from(mergedMap.values()).map((row) => {
      const matched =
        (row.studentId && studentMap[row.studentId]) ||
        (row.studentName && studentMap[row.studentName.toLowerCase()]) ||
        null;

      return {
        ...row,
        studentName: matched?.name || matched?.fullName || row.studentName,
        studentId: matched?.id || matched?.studentId || row.studentId,
        room: matched?.room || matched?.seat || row.room,
      };
    });
  }, [payments, data, students, localRows, storageTick]);

  const filteredRows = useMemo(() => {
    const q = query.trim().toLowerCase();
    return paymentRows.filter((row) => {
      const st = String(row.status || "Pending").toLowerCase();
      if (statusFilter !== "All" && st !== statusFilter.toLowerCase()) return false;
      if (!q) return true;
      return [
        row.id,
        row.description,
        row.studentName,
        row.studentId,
        row.room,
        row.date,
        row.method,
        row.status,
        String(row.amount),
      ]
        .join(" ")
        .toLowerCase()
        .includes(q);
    });
  }, [paymentRows, query, statusFilter]);

  const duesTotal = useMemo(
    () =>
      paymentRows
        .filter((r) => String(r.status || "").toLowerCase() !== "paid")
        .reduce((sum, r) => sum + (Number(r.amount) || 0), 0),
    [paymentRows]
  );

  const paidTotal = useMemo(
    () =>
      paymentRows
        .filter((r) => String(r.status || "").toLowerCase() === "paid")
        .reduce((sum, r) => sum + (Number(r.amount) || 0), 0),
    [paymentRows]
  );

  const syncListToStorage = (updaterFn) => {
    const saved = readStorageBundle();
    const currentPayments = Array.isArray(saved.payments)
      ? saved.payments
      : Array.isArray(payments)
        ? payments
        : [];
    const currentTx = Array.isArray(saved.transactions)
      ? saved.transactions
      : Array.isArray(data?.transactions)
        ? data.transactions
        : currentPayments;

    const nextPayments = updaterFn(currentPayments);
    const nextTx = updaterFn(currentTx);

    broadcastStorageUpdate({
      ...saved,
      payments: nextPayments,
      transactions: nextTx,
    });
  };

  const handleMarkPaid = (row) => {
    setLocalRows((prev) =>
      prev.map((item) => (item.id === row.id ? { ...item, status: "Paid" } : item))
    );
    syncListToStorage((list) =>
      list.map((p) =>
        p?.id === row.id || p?.txId === row.id ? { ...p, status: "Paid" } : p
      )
    );
    if (typeof onMarkPaid === "function") onMarkPaid(row.id, row.raw);
    if (typeof onUpdatePaymentStatus === "function") onUpdatePaymentStatus(row.id, "Paid", row.raw);
  };

  const handleAddDueSubmit = (e) => {
    e.preventDefault();
    const title = dueInput.description.trim();
    const amt = toAmount(dueInput.amount);
    if (!title || amt <= 0) return;

    const newDue = {
      id: `DUE-${Date.now()}`,
      description: title,
      title,
      studentName: dueInput.studentName.trim() || "Halima Begum",
      studentId: dueInput.studentId.trim() || "2021-174-0457",
      room: dueInput.room.trim() || "204-B",
      date: dueInput.date || new Date().toISOString().slice(0, 10),
      method: dueInput.method.trim() || "Due",
      amount: amt,
      status: "Pending",
    };

    setLocalRows((prev) => [newDue, ...prev]);
    syncListToStorage((list) => [newDue, ...list]);

    if (typeof onAddDue === "function") {
      onAddDue(newDue);
    }

    setDueInput((prev) => ({
      ...prev,
      description: "",
      amount: "",
    }));
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-semibold tracking-tight text-slate-900 sm:text-3xl">
            Payments &amp; Dues
          </h1>
          <p className="mt-1 text-slate-500">
            Student payments sync here automatically, and dues added here update the student portal too.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          <div className="relative">
            <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
            <input
              type="text"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Search student or fee..."
              className="rounded-xl border border-slate-300 bg-white py-2 pl-9 pr-3.5 text-sm text-slate-900 placeholder:text-slate-400 focus:outline-none focus-visible:ring-2 focus-visible:ring-blue-500"
            />
          </div>

          <select
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value)}
            aria-label="Filter payments by status"
            className="rounded-xl border border-slate-300 bg-white px-3.5 py-2 text-sm font-medium text-slate-700 focus:outline-none focus-visible:ring-2 focus-visible:ring-blue-500"
          >
            <option value="All">All Status</option>
            <option value="Pending">Pending</option>
            <option value="Paid">Paid</option>
          </select>
        </div>
      </div>

      <form
        onSubmit={handleAddDueSubmit}
        className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm"
      >
        <h2 className="mb-3 flex items-center gap-2 text-base font-semibold text-slate-900">
          <PlusCircle className="h-5 w-5 text-[#1E3A8A]" />
          Add Student Due / Bill (Syncs with Student Portal)
        </h2>

        <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-6">
          <input
            type="text"
            placeholder="Student Name"
            value={dueInput.studentName}
            onChange={(e) => setDueInput((p) => ({ ...p, studentName: e.target.value }))}
            className="rounded-xl border border-slate-300 bg-white px-3.5 py-2 text-sm text-slate-900 placeholder:text-slate-400"
          />
          <input
            type="text"
            placeholder="Student ID"
            value={dueInput.studentId}
            onChange={(e) => setDueInput((p) => ({ ...p, studentId: e.target.value }))}
            className="rounded-xl border border-slate-300 bg-white px-3.5 py-2 text-sm text-slate-900 placeholder:text-slate-400"
          />
          <input
            type="text"
            placeholder="Seat / Room"
            value={dueInput.room}
            onChange={(e) => setDueInput((p) => ({ ...p, room: e.target.value }))}
            className="rounded-xl border border-slate-300 bg-white px-3.5 py-2 text-sm text-slate-900 placeholder:text-slate-400"
          />
          <input
            type="text"
            placeholder="Fee Description (e.g., Mess Bill)"
            value={dueInput.description}
            onChange={(e) => setDueInput((p) => ({ ...p, description: e.target.value }))}
            className="rounded-xl border border-slate-300 bg-white px-3.5 py-2 text-sm text-slate-900 placeholder:text-slate-400"
            required
          />
          <input
            type="number"
            min="1"
            step="1"
            placeholder="Amount (৳)"
            value={dueInput.amount}
            onChange={(e) => setDueInput((p) => ({ ...p, amount: e.target.value }))}
            className="rounded-xl border border-slate-300 bg-white px-3.5 py-2 text-sm text-slate-900 placeholder:text-slate-400"
            required
          />
          <button
            type="submit"
            className="inline-flex items-center justify-center gap-1.5 rounded-xl bg-[#1E3A8A] px-4 py-2 text-sm font-semibold text-white hover:bg-[#172554]"
          >
            <PlusCircle className="h-4 w-4" />
            Add Due
          </button>
        </div>
      </form>

      <div className="grid gap-4 sm:grid-cols-2">
        <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
          <p className="text-xs font-semibold uppercase tracking-wider text-slate-500">
            Dues to Pay
          </p>
          <p className="mt-1.5 text-2xl font-bold text-amber-700">{formatTk(duesTotal)}</p>
        </div>

        <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
          <p className="text-xs font-semibold uppercase tracking-wider text-slate-500">
            Total Paid
          </p>
          <p className="mt-1.5 text-2xl font-bold text-emerald-700">{formatTk(paidTotal)}</p>
        </div>
      </div>

      <div className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm">
        <div className="flex items-center justify-between border-b border-slate-200 px-5 py-4">
          <h2 className="flex items-center gap-2 text-base font-semibold text-slate-900">
            <CreditCard className="h-5 w-5 text-[#1E3A8A]" />
            Payments &amp; Dues List
          </h2>
          <span className="text-xs font-medium text-slate-500">Total: {filteredRows.length}</span>
        </div>

        <div className="overflow-x-auto">
          <table className="min-w-full divide-y divide-slate-200 text-left text-sm">
            <thead className="bg-slate-50 text-xs font-semibold uppercase tracking-wider text-slate-500">
              <tr>
                <th className="px-4 py-3">Description</th>
                <th className="px-4 py-3">Student</th>
                <th className="px-4 py-3">Date</th>
                <th className="px-4 py-3">Method</th>
                <th className="px-4 py-3">Amount</th>
                <th className="px-4 py-3">Status</th>
                <th className="px-4 py-3 text-right">Action</th>
              </tr>
            </thead>

            <tbody className="divide-y divide-slate-200 bg-white">
              {filteredRows.length === 0 ? (
                <tr>
                  <td colSpan={7} className="px-4 py-8 text-center text-slate-500">
                    No payment or due records found.
                  </td>
                </tr>
              ) : (
                filteredRows.map((row) => {
                  const isPaid = String(row.status || "").toLowerCase() === "paid";
                  return (
                    <tr key={row.id} className="hover:bg-slate-50/80">
                      <td className="px-4 py-3.5 font-medium text-slate-900">{row.description}</td>
                      <td className="whitespace-nowrap px-4 py-3.5 text-slate-700">
                        <span className="font-medium text-slate-900">{row.studentName}</span>
                        {row.studentId ? ` · ${row.studentId}` : ""}
                        {row.room ? ` · Seat ${row.room}` : ""}
                      </td>
                      <td className="whitespace-nowrap px-4 py-3.5 text-slate-600">{row.date}</td>
                      <td className="whitespace-nowrap px-4 py-3.5 text-slate-600">{row.method}</td>
                      <td className="whitespace-nowrap px-4 py-3.5 font-semibold text-slate-900">
                        {formatTk(row.amount)}
                      </td>
                      <td className="whitespace-nowrap px-4 py-3.5">
                        <span
                          className={`inline-flex items-center rounded-full px-2.5 py-0.5 text-xs font-semibold ${
                            isPaid
                              ? "bg-emerald-100 text-emerald-800"
                              : "bg-amber-100 text-amber-800"
                          }`}
                        >
                          {row.status || "Pending"}
                        </span>
                      </td>
                      <td className="whitespace-nowrap px-4 py-3.5 text-right">
                        {!isPaid ? (
                          <button
                            type="button"
                            onClick={() => handleMarkPaid(row)}
                            className="inline-flex items-center gap-1 rounded-lg bg-[#1E3A8A] px-3 py-1.5 text-xs font-semibold text-white hover:bg-[#172554]"
                          >
                            <CheckCircle2 className="h-3.5 w-3.5" />
                            Mark Paid
                          </button>
                        ) : (
                          <span className="text-xs font-medium text-slate-400">Paid</span>
                        )}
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