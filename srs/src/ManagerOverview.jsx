import { useEffect, useMemo, useState } from "react";
import { Users, BedDouble, DoorOpen, Wallet, AlertCircle, ArrowRight } from "lucide-react";

const STORAGE_KEY = "moonmoon.hostel.shared.v1";
const SYNC_EVENT = "moonmoon:hostel-data-updated";

function readShared() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return {};
    const parsed = JSON.parse(raw);
    return parsed && typeof parsed === "object" ? parsed : {};
  } catch {
    return {};
  }
}

function toNum(val) {
  if (typeof val === "number") return Number.isFinite(val) ? val : 0;
  if (typeof val === "string") {
    const n = Number(val.replace(/[^\d.-]/g, ""));
    return Number.isFinite(n) ? n : 0;
  }
  return 0;
}

function formatTk(amount) {
  return `৳${Number(amount || 0).toLocaleString("en-IN")}`;
}

export default function ManagerOverview({ data = {}, go = () => {} }) {
  const [tick, setTick] = useState(0);

  useEffect(() => {
    const onSync = () => setTick((t) => t + 1);
    window.addEventListener("storage", onSync);
    window.addEventListener(SYNC_EVENT, onSync);
    return () => {
      window.removeEventListener("storage", onSync);
      window.removeEventListener(SYNC_EVENT, onSync);
    };
  }, []);

  const stats = useMemo(() => {
    void tick;
    const saved = readShared();

    const rooms = Array.isArray(data?.rooms) && data.rooms.length > 0
      ? data.rooms
      : Array.isArray(saved?.rooms)
        ? saved.rooms
        : [];

    const roomStudentNames = rooms.flatMap((r) => (Array.isArray(r?.students) ? r.students : []));
    const studentsList = Array.isArray(data?.students) && data.students.length > 0
      ? data.students
      : Array.isArray(saved?.students) && saved.students.length > 0
        ? saved.students
        : roomStudentNames.map((name, idx) => ({ id: `S-${idx + 1}`, name }));

    const totalCapacity = rooms.reduce((sum, r) => sum + toNum(r?.capacity), 0);
    const bookedFromRooms = rooms.reduce((sum, r) => {
      const occ = toNum(r?.occupied);
      const listLen = Array.isArray(r?.students) ? r.students.length : 0;
      return sum + Math.max(occ, listLen);
    }, 0);

    const totalStudents = Math.max(studentsList.length, bookedFromRooms);
    const bookedSeats = Math.max(bookedFromRooms, studentsList.length);
    const vacantSeats = Math.max(0, totalCapacity - bookedSeats);

    const rawPayments =
      data?.payments ??
      data?.transactions ??
      saved?.payments ??
      saved?.transactions ??
      [];

    const paymentList = Array.isArray(rawPayments)
      ? rawPayments
      : rawPayments && typeof rawPayments === "object"
        ? Object.values(rawPayments)
        : [];

    const paidEntries = paymentList.filter(
      (p) => p && String(p.status || "").toLowerCase() === "paid"
    );
    const paidCount = paidEntries.length;
    const currentMonthCollection = paidEntries.reduce(
      (sum, p) => sum + toNum(p?.amount ?? p?.fee ?? p?.total ?? 0),
      0
    );

    const gatePasses = Array.isArray(data?.gatePasses) ? data.gatePasses : saved?.gatePasses || [];
    const roomChanges = Array.isArray(data?.roomChanges) ? data.roomChanges : saved?.roomChanges || [];
    const complaints = Array.isArray(data?.complaints) ? data.complaints : saved?.complaints || [];

    const pendingGate = gatePasses.filter((g) => g?.status === "Pending").length;
    const pendingRoom = roomChanges.filter((r) => r?.status === "Pending").length;
    const openComplaints = complaints.filter(
      (c) => c?.status !== "Resolved" && c?.status !== "Closed"
    ).length;

    return {
      totalStudents,
      bookedSeats,
      vacantSeats,
      currentMonthCollection,
      paidCount,
      pendingGate,
      pendingRoom,
      openComplaints,
      rooms,
    };
  }, [data, tick]);

  const todayLabel = new Date().toLocaleDateString("en-GB", {
    weekday: "long",
    day: "numeric",
    month: "long",
    year: "numeric",
  });

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-semibold tracking-tight text-slate-900 sm:text-3xl">
          Manager overview
        </h1>
        <p className="mt-1 text-sm text-slate-500">{todayLabel}</p>
      </div>

      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold uppercase tracking-wider text-slate-500">
              Total students
            </span>
            <Users className="h-5 w-5 text-[#1E3A8A]" />
          </div>
          <p className="mt-2 text-2xl font-bold text-slate-900">{stats.totalStudents}</p>
          <p className="mt-1 text-xs text-slate-500">Active hostel residents</p>
        </div>

        <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold uppercase tracking-wider text-slate-500">
              Booked seats
            </span>
            <BedDouble className="h-5 w-5 text-blue-600" />
          </div>
          <p className="mt-2 text-2xl font-bold text-slate-900">{stats.bookedSeats}</p>
          <p className="mt-1 text-xs text-slate-500">Occupied across rooms</p>
        </div>

        <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold uppercase tracking-wider text-slate-500">
              Vacant seats
            </span>
            <DoorOpen className="h-5 w-5 text-indigo-600" />
          </div>
          <p className="mt-2 text-2xl font-bold text-slate-900">{stats.vacantSeats}</p>
          <p className="mt-1 text-xs text-slate-500">Available to assign</p>
        </div>

        <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold uppercase tracking-wider text-slate-500">
              Collection
            </span>
            <Wallet className="h-5 w-5 text-emerald-600" />
          </div>
          <p className="mt-2 text-2xl font-bold text-emerald-700">
            {formatTk(stats.currentMonthCollection)}
          </p>
          <p className="mt-1 text-xs text-slate-500">
            {stats.paidCount} students paid · Current month
          </p>
        </div>
      </div>

      <div className="grid gap-6 lg:grid-cols-2">
        <section className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
          <div className="mb-4 flex items-center justify-between">
            <h2 className="flex items-center gap-2 text-base font-semibold text-slate-900">
              <AlertCircle className="h-5 w-5 text-amber-600" />
              Needs your attention
            </h2>
            <button
              type="button"
              onClick={() => go("requests", "gate")}
              className="inline-flex items-center gap-1 text-xs font-semibold text-[#1E3A8A] hover:underline"
            >
              Open Requests <ArrowRight className="h-3.5 w-3.5" />
            </button>
          </div>

          <div className="space-y-3 text-sm">
            <div className="flex items-center justify-between rounded-xl border border-slate-200 bg-slate-50 px-4 py-3">
              <span className="font-medium text-slate-700">Gate pass &amp; leave requests</span>
              <span className="rounded-full bg-amber-100 px-2.5 py-0.5 text-xs font-semibold text-amber-800">
                {stats.pendingGate} pending
              </span>
            </div>

            <div className="flex items-center justify-between rounded-xl border border-slate-200 bg-slate-50 px-4 py-3">
              <span className="font-medium text-slate-700">Room change requests</span>
              <span className="rounded-full bg-amber-100 px-2.5 py-0.5 text-xs font-semibold text-amber-800">
                {stats.pendingRoom} pending
              </span>
            </div>

            <div className="flex items-center justify-between rounded-xl border border-slate-200 bg-slate-50 px-4 py-3">
              <span className="font-medium text-slate-700">Maintenance &amp; complaints</span>
              <span className="rounded-full bg-blue-100 px-2.5 py-0.5 text-xs font-semibold text-blue-800">
                {stats.openComplaints} open
              </span>
            </div>
          </div>
        </section>

        <section className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
          <div className="mb-4 flex items-center justify-between">
            <h2 className="text-base font-semibold text-slate-900">Seat map overview</h2>
            <button
              type="button"
              onClick={() => go("students")}
              className="inline-flex items-center gap-1 text-xs font-semibold text-[#1E3A8A] hover:underline"
            >
              Manage Rooms <ArrowRight className="h-3.5 w-3.5" />
            </button>
          </div>

          <div className="grid gap-3 sm:grid-cols-2">
            {(stats.rooms || []).map((r) => {
              const occ = Math.max(toNum(r?.occupied), Array.isArray(r?.students) ? r.students.length : 0);
              const cap = toNum(r?.capacity);
              return (
                <div key={r.id || r.room} className="rounded-xl border border-slate-200 p-3.5">
                  <div className="flex items-center justify-between">
                    <span className="font-semibold text-slate-900">Room {r.room || r.id}</span>
                    <span className="text-xs font-medium text-slate-500">{r.floor || ""}</span>
                  </div>
                  <p className="mt-1 text-xs text-slate-600">
                    Occupied: {occ} / {cap} seats
                  </p>
                </div>
              );
            })}
          </div>
        </section>
      </div>
    </div>
  );
}