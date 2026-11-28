import { useEffect, useMemo, useRef, useState } from "react";
import {
  LayoutDashboard,
  Users,
  Inbox,
  CreditCard,
  Megaphone,
  UtensilsCrossed,
  UserCheck,
  ShieldAlert,
  ScrollText,
  Phone,
  Plus,
  Trash2,
  Edit3,
  Check,
  Menu,
  X,
  LogOut,
  CheckCircle2,
  MapPin,
  Moon,
  ChevronDown,
} from "lucide-react";
import { HOSTEL, MANAGER, INITIAL_COMPLAINTS, TRANSACTIONS } from "./components/mockData";
import ManagerOverview from "./components/ManagerOverview";
import ManagerStudents from "./components/ManagerStudents";
import ManagerRequests from "./components/ManagerRequests";
import ManagerPayments from "./components/ManagerPayments";
import ManagerNotices from "./components/ManagerNotices";
import ManagerMeals from "./components/ManagerMeals";
import ManagerVisitors from "./components/ManagerVisitors";

const STORAGE_KEY = "moonmoon.hostel.shared.v1";

const DEFAULT_ROOMS = [
  { id: "R-101", room: "101", floor: "1st Floor", capacity: 4, occupied: 3, rate: 4500, students: ["Halima Begum", "Nusrat Jahan", "Tania Akter"] },
  { id: "R-102", room: "102", floor: "1st Floor", capacity: 4, occupied: 4, rate: 4500, students: ["Mim Akter", "Sadia Afrin", "Rima Begum", "Lamia Islam"] },
  { id: "R-201", room: "201", floor: "2nd Floor", capacity: 3, occupied: 2, rate: 5000, students: ["Farhana Mimi", "Sharmin Ara"] },
  { id: "R-204", room: "204", floor: "2nd Floor", capacity: 3, occupied: 3, rate: 5000, students: ["Anika Tabassum", "Sabrina Islam", "Mahia Rahman"] },
  { id: "R-302", room: "302", floor: "3rd Floor", capacity: 2, occupied: 1, rate: 6000, students: ["Rafia Sultana"] },
];

const DEFAULT_MEAL_SCHEDULE = {
  today: {
    breakfast: "Roti, Dal, Egg fry",
    lunch: "Plain rice, Chicken curry, Veg",
    dinner: "Plain rice, Fish bhuna, Dal",
  },
  tomorrow: {
    breakfast: "Khichuri, Egg bhuna, Pickle",
    lunch: "Polao, Roast, Salad",
    dinner: "Roti, Chicken curry, Dal",
  },
};

const DEFAULT_HOSTEL_RULES = [
  "Main hostel gate closes strictly at 10:00 PM every night. Late entry requires prior written permission from the superintendent.",
  "Visitors (including parents/guardians) are only allowed in the designated reception lounge during visiting hours (3:00 PM – 7:00 PM).",
  "Meal dining hours are fixed (7:30 AM – 9:00 AM, Lunch 1:00 PM – 2:30 PM, Dinner 8:00 PM – 10:00 PM).",
  "Using heavy electrical appliances (heaters, irons, induction stoves) inside rooms without permission is strictly prohibited.",
  "Keep corridors, washrooms, and common areas clean and respect quiet hours after 11:00 PM.",
];

const DEFAULT_EMERGENCY_CONTACTS = [
  { id: "c-1", title: "HOSTEL SUPERINTENDENT", name: "Dr. Nazma Sultana", phone: "01711-987654" },
  { id: "c-2", title: "ASSISTANT WARDEN", name: "Farhana Yasmin", phone: "01819-123456" },
  { id: "c-3", title: "HOSTEL SECURITY GUARD", name: "Gate Security Desk", phone: "01911-445566" },
  { id: "c-4", title: "MEDICAL EMERGENCY / AMBULANCE", name: "City Hospital Sylhet", phone: "01715-112233" },
];

const rulesCardCls = "rounded-2xl border border-slate-200 bg-white shadow-sm p-5 sm:p-6";
const rulesInputCls =
  "block w-full rounded-xl border border-slate-300 bg-white px-3.5 py-2.5 text-sm text-slate-900 placeholder:text-slate-400 focus:outline-none focus-visible:ring-2 focus-visible:ring-blue-500";

function ManagerRulesContacts({
  rules = DEFAULT_HOSTEL_RULES,
  contacts = DEFAULT_EMERGENCY_CONTACTS,
  onSaveRulesContacts,
}) {
  const [ruleList, setRuleList] = useState(() =>
    Array.isArray(rules) && rules.length ? rules : DEFAULT_HOSTEL_RULES
  );
  const [contactList, setContactList] = useState(() =>
    Array.isArray(contacts) && contacts.length ? contacts : DEFAULT_EMERGENCY_CONTACTS
  );

  const [newRule, setNewRule] = useState("");
  const [editingRuleIdx, setEditingRuleIdx] = useState(null);
  const [editingRuleText, setEditingRuleText] = useState("");

  const [contactForm, setContactForm] = useState({ title: "", name: "", phone: "" });
  const [editingContactId, setEditingContactId] = useState(null);

  const saveRef = useRef(onSaveRulesContacts);
  saveRef.current = onSaveRulesContacts;

  useEffect(() => {
    if (Array.isArray(rules) && rules.length) setRuleList(rules);
  }, [rules]);

  useEffect(() => {
    if (Array.isArray(contacts) && contacts.length) setContactList(contacts);
  }, [contacts]);

  const commitPayload = (nextRules, nextContacts) => {
    setRuleList(nextRules);
    setContactList(nextContacts);
    saveRef.current?.({
      rules: nextRules,
      contacts: nextContacts,
    });
  };

  const handleAddRule = (e) => {
    e.preventDefault();
    const clean = newRule.trim();
    if (!clean) return;
    commitPayload([...ruleList, clean], contactList);
    setNewRule("");
  };

  const startEditRule = (idx) => {
    setEditingRuleIdx(idx);
    setEditingRuleText(ruleList[idx]);
  };

  const saveEditRule = (idx) => {
    const clean = editingRuleText.trim();
    if (!clean) return;
    const nextRules = ruleList.map((r, i) => (i === idx ? clean : r));
    commitPayload(nextRules, contactList);
    setEditingRuleIdx(null);
    setEditingRuleText("");
  };

  const deleteRule = (idx) => {
    const nextRules = ruleList.filter((_, i) => i !== idx);
    if (editingRuleIdx === idx) {
      setEditingRuleIdx(null);
      setEditingRuleText("");
    }
    commitPayload(nextRules, contactList);
  };

  const handleSaveContact = (e) => {
    e.preventDefault();
    const title = contactForm.title.trim();
    const name = contactForm.name.trim();
    const phone = contactForm.phone.trim();
    if (!title || !name || !phone) return;

    const nextContacts = editingContactId
      ? contactList.map((c) => (c.id === editingContactId ? { ...c, title, name, phone } : c))
      : [...contactList, { id: `c-${Date.now()}`, title, name, phone }];

    commitPayload(ruleList, nextContacts);
    setEditingContactId(null);
    setContactForm({ title: "", name: "", phone: "" });
  };

  const startEditContact = (item) => {
    setEditingContactId(item.id);
    setContactForm({ title: item.title, name: item.name, phone: item.phone });
  };

  const cancelEditContact = () => {
    setEditingContactId(null);
    setContactForm({ title: "", name: "", phone: "" });
  };

  const deleteContact = (id) => {
    const nextContacts = contactList.filter((c) => c.id !== id);
    if (editingContactId === id) {
      setEditingContactId(null);
      setContactForm({ title: "", name: "", phone: "" });
    }
    commitPayload(ruleList, nextContacts);
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-semibold tracking-tight text-slate-900 sm:text-3xl">
            Rules &amp; Contacts Manager
          </h1>
          <p className="mt-1 text-slate-500">
            Add or update hostel rules and emergency helpline numbers shown on the student portal.
          </p>
        </div>

        <button
          type="button"
          onClick={() => saveRef.current?.({ rules: ruleList, contacts: contactList })}
          className="rounded-xl bg-[#1E3A8A] px-5 py-2.5 text-sm font-semibold text-white shadow-sm hover:bg-[#172554]"
        >
          Sync to Student Portal
        </button>
      </div>

      <div className="grid gap-6 xl:grid-cols-2">
        <section className={rulesCardCls}>
          <h2 className="mb-4 flex items-center gap-2 text-lg font-semibold text-slate-900">
            <ShieldAlert className="h-5 w-5 text-rose-600" />
            Emergency Helpline Numbers
          </h2>

          <form
            onSubmit={handleSaveContact}
            className="mb-5 space-y-3 rounded-xl border border-slate-200 bg-slate-50/70 p-4"
          >
            <p className="text-xs font-semibold uppercase tracking-wider text-slate-500">
              {editingContactId ? "Edit Helpline Contact" : "Add New Helpline Contact"}
            </p>
            <input
              type="text"
              placeholder="Role / Title (e.g., HOSTEL SUPERINTENDENT)"
              value={contactForm.title}
              onChange={(e) => setContactForm((p) => ({ ...p, title: e.target.value }))}
              className={rulesInputCls}
              required
            />
            <div className="grid gap-3 sm:grid-cols-2">
              <input
                type="text"
                placeholder="Name / Desk (e.g., Dr. Nazma Sultana)"
                value={contactForm.name}
                onChange={(e) => setContactForm((p) => ({ ...p, name: e.target.value }))}
                className={rulesInputCls}
                required
              />
              <input
                type="text"
                placeholder="Phone (e.g., 01711-987654)"
                value={contactForm.phone}
                onChange={(e) => setContactForm((p) => ({ ...p, phone: e.target.value }))}
                className={rulesInputCls}
                required
              />
            </div>
            <div className="flex items-center gap-2">
              <button
                type="submit"
                className="inline-flex items-center gap-1.5 rounded-xl bg-[#1E3A8A] px-4 py-2 text-sm font-semibold text-white hover:bg-[#172554]"
              >
                <Plus className="h-4 w-4" />
                {editingContactId ? "Save Contact" : "Add Contact"}
              </button>
              {editingContactId && (
                <button
                  type="button"
                  onClick={cancelEditContact}
                  className="inline-flex items-center gap-1 rounded-xl border border-slate-300 bg-white px-3.5 py-2 text-sm font-medium text-slate-700 hover:bg-slate-50"
                >
                  <X className="h-4 w-4" />
                  Cancel
                </button>
              )}
            </div>
          </form>

          <div className="space-y-3">
            {contactList.map((item) => (
              <div
                key={item.id}
                className="flex items-start justify-between gap-3 rounded-xl border border-slate-200 p-3.5"
              >
                <div className="min-w-0">
                  <p className="text-[11px] font-bold uppercase tracking-wide text-blue-700">
                    {item.title}
                  </p>
                  <p className="mt-0.5 font-semibold text-slate-900">{item.name}</p>
                  <p className="mt-1 inline-flex items-center gap-1.5 text-sm font-medium text-slate-700">
                    <Phone className="h-3.5 w-3.5 text-blue-600" />
                    {item.phone}
                  </p>
                </div>

                <div className="flex shrink-0 items-center gap-1">
                  <button
                    type="button"
                    onClick={() => startEditContact(item)}
                    title="Edit contact"
                    className="rounded-lg p-2 text-slate-600 hover:bg-slate-100"
                  >
                    <Edit3 className="h-4 w-4" />
                  </button>
                  <button
                    type="button"
                    onClick={() => deleteContact(item.id)}
                    title="Delete contact"
                    className="rounded-lg p-2 text-rose-600 hover:bg-rose-50"
                  >
                    <Trash2 className="h-4 w-4" />
                  </button>
                </div>
              </div>
            ))}
          </div>
        </section>

        <section className={rulesCardCls}>
          <h2 className="mb-4 flex items-center gap-2 text-lg font-semibold text-slate-900">
            <ScrollText className="h-5 w-5 text-blue-600" />
            General Code of Conduct &amp; Rules
          </h2>

          <form onSubmit={handleAddRule} className="mb-5 flex gap-2">
            <input
              type="text"
              placeholder="Write a new hostel rule..."
              value={newRule}
              onChange={(e) => setNewRule(e.target.value)}
              className={rulesInputCls}
            />
            <button
              type="submit"
              className="inline-flex shrink-0 items-center gap-1.5 rounded-xl bg-[#1E3A8A] px-4 py-2.5 text-sm font-semibold text-white hover:bg-[#172554]"
            >
              <Plus className="h-4 w-4" />
              Add
            </button>
          </form>

          <ol className="space-y-2.5">
            {ruleList.map((rule, idx) => (
              <li
                key={`${idx}-${rule.slice(0, 12)}`}
                className="flex items-start gap-3 rounded-xl border border-slate-200 p-3"
              >
                <span className="grid h-6 w-6 shrink-0 place-items-center rounded-full bg-blue-100 text-xs font-bold text-[#1E3A8A]">
                  {idx + 1}
                </span>

                {editingRuleIdx === idx ? (
                  <div className="flex flex-1 items-center gap-2">
                    <input
                      type="text"
                      value={editingRuleText}
                      onChange={(e) => setEditingRuleText(e.target.value)}
                      className={rulesInputCls}
                    />
                    <button
                      type="button"
                      onClick={() => saveEditRule(idx)}
                      title="Save rule"
                      className="rounded-lg bg-emerald-600 p-2 text-white hover:bg-emerald-700"
                    >
                      <Check className="h-4 w-4" />
                    </button>
                    <button
                      type="button"
                      onClick={() => setEditingRuleIdx(null)}
                      title="Cancel"
                      className="rounded-lg border border-slate-300 p-2 text-slate-600 hover:bg-slate-50"
                    >
                      <X className="h-4 w-4" />
                    </button>
                  </div>
                ) : (
                  <>
                    <p className="flex-1 text-sm leading-relaxed text-slate-700">{rule}</p>
                    <div className="flex shrink-0 items-center gap-1">
                      <button
                        type="button"
                        onClick={() => startEditRule(idx)}
                        title="Edit rule"
                        className="rounded-lg p-1.5 text-slate-600 hover:bg-slate-100"
                      >
                        <Edit3 className="h-4 w-4" />
                      </button>
                      <button
                        type="button"
                        onClick={() => deleteRule(idx)}
                        title="Delete rule"
                        className="rounded-lg p-1.5 text-rose-600 hover:bg-rose-50"
                      >
                        <Trash2 className="h-4 w-4" />
                      </button>
                    </div>
                  </>
                )}
              </li>
            ))}
          </ol>
        </section>
      </div>
    </div>
  );
}

function buildInitialStudentsFromRooms(rooms = DEFAULT_ROOMS) {
  const list = [];
  (Array.isArray(rooms) ? rooms : []).forEach((roomItem) => {
    const names = Array.isArray(roomItem?.students) ? roomItem.students : [];
    names.forEach((studentName, idx) => {
      list.push({
        id: `STU-${roomItem.room || roomItem.id}-${idx + 1}`,
        name: studentName,
        room: roomItem.room || "",
        floor: roomItem.floor || "",
        rate: roomItem.rate || 0,
        status: "Active",
      });
    });
  });
  return list;
}

function buildInitial() {
  return {
    students: buildInitialStudentsFromRooms(DEFAULT_ROOMS),
    rooms: DEFAULT_ROOMS,
    meals: DEFAULT_MEAL_SCHEDULE,
    complaints: Array.isArray(INITIAL_COMPLAINTS) ? INITIAL_COMPLAINTS : [],
    roomChanges: [],
    gatePasses: [
      {
        id: "GP-101",
        studentId: "2021-174-0457",
        studentName: "Halima Begum",
        type: "Home Leave",
        fromDate: "2026-12-02",
        toDate: "2026-12-05",
        reason: "Family event in Sylhet",
        status: "Pending",
      },
      {
        id: "GP-102",
        studentId: "2022-174-0118",
        studentName: "Nusrat Jahan",
        type: "Late Gate Pass",
        fromDate: "2026-11-29",
        toDate: "2026-11-29",
        reason: "University lab work",
        status: "Approved",
      },
    ],
    payments: Array.isArray(TRANSACTIONS) ? TRANSACTIONS : [],
    notices: [
      {
        id: "N-1",
        title: "December Term Exam & Gate Timing",
        date: "2026-11-25",
        body: "Students preparing for exams may request study hall extension before 8:00 PM.",
      },
    ],
    visitors: [
      {
        id: "V-1",
        studentId: "2021-174-0457",
        visitorName: "Mrs. Salma Begum",
        relation: "Mother",
        date: "2026-11-28",
        time: "4:00 PM",
        status: "Approved",
      },
    ],
    rules: DEFAULT_HOSTEL_RULES,
    contacts: DEFAULT_EMERGENCY_CONTACTS,
  };
}

function readSavedStorage() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw);
    return parsed && typeof parsed === "object" ? parsed : null;
  } catch {
    return null;
  }
}

export default function ManagerDashboard({
  onLogout = () => {},
  sharedData = null,
  onSyncSharedData = () => {},
}) {
  const [tab, setTab] = useState("overview");
  const [reqTab, setReqTab] = useState("gate");
  const [requestsOpen, setRequestsOpen] = useState(true);
  const [drawerOpen, setDrawerOpen] = useState(false);
  const [profileOpen, setProfileOpen] = useState(false);
  const [toast, setToast] = useState("");
  const profileRef = useRef(null);
  const syncRef = useRef(onSyncSharedData);
  syncRef.current = onSyncSharedData;

  const [localData, setLocalData] = useState(() => {
    const base = buildInitial();
    const saved = readSavedStorage();
    return saved ? { ...base, ...saved } : base;
  });

  const data = useMemo(() => {
    const base = buildInitial();
    const saved = readSavedStorage();
    const source = {
      ...base,
      ...(saved || {}),
      ...(sharedData && typeof sharedData === "object" ? sharedData : {}),
      ...localData,
    };

    const resolvedRooms = Array.isArray(source?.rooms) && source.rooms.length ? source.rooms : base.rooms;
    const resolvedStudents =
      Array.isArray(source?.students) && source.students.length
        ? source.students
        : buildInitialStudentsFromRooms(resolvedRooms);

    const resolvedRules = Array.isArray(localData?.rules)
      ? localData.rules
      : Array.isArray(saved?.rules)
        ? saved.rules
        : Array.isArray(sharedData?.rules)
          ? sharedData.rules
          : base.rules;

    const resolvedContacts = Array.isArray(localData?.contacts)
      ? localData.contacts
      : Array.isArray(saved?.contacts)
        ? saved.contacts
        : Array.isArray(sharedData?.contacts)
          ? sharedData.contacts
          : base.contacts;

    return {
      ...base,
      ...source,
      students: resolvedStudents,
      rooms: resolvedRooms,
      meals: source?.meals || base.meals,
      complaints: Array.isArray(source?.complaints) ? source.complaints : base.complaints,
      roomChanges: Array.isArray(source?.roomChanges) ? source.roomChanges : base.roomChanges,
      gatePasses: Array.isArray(source?.gatePasses) ? source.gatePasses : base.gatePasses,
      payments:
        Array.isArray(source?.payments) || (source?.payments && typeof source.payments === "object")
          ? source.payments
          : base.payments,
      notices: Array.isArray(source?.notices) ? source.notices : base.notices,
      visitors: Array.isArray(source?.visitors) ? source.visitors : base.visitors,
      rules: resolvedRules,
      contacts: resolvedContacts,
    };
  }, [sharedData, localData]);

  const byId = useMemo(() => {
    const map = {};
    (data.students || []).forEach((s) => {
      if (s && s.id) map[s.id] = s;
    });
    return map;
  }, [data.students]);

  const persistAndSync = (nextData) => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(nextData));
    } catch {
      // ignore storage quota error
    }
    syncRef.current?.(nextData);
  };

  useEffect(() => {
    if (!toast) return;
    const t = setTimeout(() => setToast(""), 3500);
    return () => clearTimeout(t);
  }, [toast]);

  useEffect(() => {
    if (!profileOpen) return;
    const onDown = (e) => profileRef.current && !profileRef.current.contains(e.target) && setProfileOpen(false);
    const onKey = (e) => e.key === "Escape" && setProfileOpen(false);
    document.addEventListener("mousedown", onDown);
    document.addEventListener("keydown", onKey);
    return () => {
      document.removeEventListener("mousedown", onDown);
      document.removeEventListener("keydown", onKey);
    };
  }, [profileOpen]);

  useEffect(() => {
    if (!drawerOpen) return;
    const onKey = (e) => e.key === "Escape" && setDrawerOpen(false);
    document.addEventListener("keydown", onKey);
    return () => document.removeEventListener("keydown", onKey);
  }, [drawerOpen]);

  const updateData = (updater) => {
    setLocalData((prev) => {
      const base = buildInitial();
      const saved = readSavedStorage();
      const current = {
        ...base,
        ...(saved || {}),
        ...(sharedData && typeof sharedData === "object" ? sharedData : {}),
        ...prev,
      };
      const next = typeof updater === "function" ? updater(current) : { ...current, ...updater };
      persistAndSync(next);
      return next;
    });
  };

  const go = (id, subId = null) => {
    setTab(id);
    if (id === "requests") {
      setRequestsOpen(true);
      setReqTab(subId === "maintenance" ? "complaints" : subId || "gate");
    }
    setDrawerOpen(false);
    setProfileOpen(false);
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  const pendingGate = (data.gatePasses || []).filter((g) => g?.status === "Pending").length;
  const pendingRoom = (data.roomChanges || []).filter((r) => r?.status === "Pending").length;
  const openComplaints = (data.complaints || []).filter((c) => c?.status !== "Resolved" && c?.status !== "Closed").length;
  const totalPendingRequests = pendingGate + pendingRoom + openComplaints;

  const requestSubcategories = [
    { id: "gate", label: "Gate pass and leave", count: pendingGate },
    { id: "room", label: "Room change", count: pendingRoom },
    { id: "complaints", label: "Maintenance and complaint", count: openComplaints },
  ];

  const mainNav = [
    { id: "overview", label: "Overview", icon: LayoutDashboard },
    { id: "students", label: "Students & Rooms", icon: Users },
    { id: "payments", label: "Payments & Dues", icon: CreditCard },
    { id: "notices", label: "Notices & Announcements", icon: Megaphone },
    { id: "meals", label: "Mess & Meal Planner", icon: UtensilsCrossed },
    { id: "visitors", label: "Visitor Logs", icon: UserCheck },
    { id: "rules", label: "Rules & Contacts", icon: ShieldAlert },
  ];

  const renderSidebarContent = () => (
    <div className="space-y-2">
      <button
        type="button"
        onClick={() => go("overview")}
        className={`flex w-full items-center gap-3 rounded-xl px-3.5 py-2.5 text-left text-sm font-semibold transition-colors ${
          tab === "overview" ? "bg-[#1E3A8A] text-white shadow-sm" : "text-slate-700 hover:bg-white"
        }`}
      >
        <LayoutDashboard className="h-4 w-4 shrink-0" />
        <span>Overview</span>
      </button>

      <button
        type="button"
        onClick={() => go("students")}
        className={`flex w-full items-center gap-3 rounded-xl px-3.5 py-2.5 text-left text-sm font-semibold transition-colors ${
          tab === "students" ? "bg-[#1E3A8A] text-white shadow-sm" : "text-slate-700 hover:bg-white"
        }`}
      >
        <Users className="h-4 w-4 shrink-0" />
        <span>Students &amp; Rooms</span>
      </button>

      <div>
        <button
          type="button"
          onClick={() => {
            setTab("requests");
            setRequestsOpen((o) => (tab === "requests" ? !o : true));
          }}
          className={`flex w-full items-center justify-between gap-2 rounded-xl px-3.5 py-2.5 text-left text-sm font-semibold transition-colors ${
            tab === "requests" ? "bg-[#1E3A8A] text-white shadow-sm" : "text-slate-700 hover:bg-white"
          }`}
        >
          <span className="flex items-center gap-3">
            <Inbox className="h-4 w-4 shrink-0" />
            <span>Requests Center</span>
          </span>
          {totalPendingRequests > 0 && (
            <span className="rounded-full bg-amber-100 px-2 py-0.5 text-xs font-semibold text-amber-800">
              {totalPendingRequests}
            </span>
          )}
        </button>

        {requestsOpen && (
          <div className="ml-2.5 mt-1 space-y-1.5 border-l-2 border-blue-200 pl-2.5 pt-1">
            {requestSubcategories.map((sub) => {
              const normalizedReqTab = reqTab === "maintenance" ? "complaints" : reqTab;
              const subActive = tab === "requests" && normalizedReqTab === sub.id;
              return (
                <button
                  key={sub.id}
                  type="button"
                  onClick={() => go("requests", sub.id)}
                  className={`flex w-full items-center justify-between gap-2 rounded-lg px-3 py-2 text-left text-[13px] font-semibold leading-snug transition-colors ${
                    subActive
                      ? "bg-blue-100/90 text-[#1E3A8A] ring-1 ring-[#1E3A8A]/20"
                      : "text-slate-700 hover:bg-white hover:text-slate-900"
                  }`}
                >
                  <span>{sub.label}</span>
                  {sub.count > 0 && (
                    <span className="shrink-0 rounded-full bg-amber-100 px-2 py-0.5 text-xs font-semibold text-amber-800">
                      {sub.count}
                    </span>
                  )}
                </button>
              );
            })}
          </div>
        )}
      </div>

      {mainNav.slice(2).map(({ id, label, icon: Icon }) => {
        const active = tab === id;
        return (
          <button
            key={id}
            type="button"
            onClick={() => go(id)}
            className={`flex w-full items-center gap-3 rounded-xl px-3.5 py-2.5 text-left text-sm font-semibold transition-colors ${
              active ? "bg-[#1E3A8A] text-white shadow-sm" : "text-slate-700 hover:bg-white"
            }`}
          >
            <Icon className="h-4 w-4 shrink-0" />
            <span>{label}</span>
          </button>
        );
      })}
    </div>
  );

  const btnPrimary =
    "inline-flex items-center justify-center gap-2 rounded-xl bg-[#1E3A8A] px-4 py-2 text-sm font-semibold text-white transition-colors hover:bg-[#172554]";

  const applyPaymentStatus = (id, nextStatus = "Paid") => {
    updateData((d) => ({
      ...d,
      payments: Array.isArray(d.payments)
        ? d.payments.map((p) => (p?.id === id || p?.txId === id ? { ...p, status: nextStatus } : p))
        : {
            ...(d.payments || {}),
            [id]: { ...(d.payments?.[id] || {}), status: nextStatus },
          },
    }));
    setToast(`Payment marked as ${nextStatus}.`);
  };

  return (
    <div className="relative isolate min-h-screen bg-gradient-to-br from-pink-50 via-rose-50 to-purple-100 text-slate-900">
      <div aria-hidden="true" className="pointer-events-none fixed inset-0 -z-10 overflow-hidden">
        <div className="absolute -left-24 -top-24 h-96 w-96 rounded-full bg-blue-300/40 blur-3xl" />
        <div className="absolute -right-24 top-1/3 h-96 w-96 rounded-full bg-indigo-300/40 blur-3xl" />
        <div className="absolute -bottom-32 left-1/3 h-96 w-96 rounded-full bg-sky-200/60 blur-3xl" />
      </div>

      <header className="sticky top-0 z-40 border-b border-slate-200/80 bg-white/85 backdrop-blur-md">
        <div className="flex h-16 items-center gap-3 px-4 sm:px-6">
          <button
            type="button"
            onClick={() => setDrawerOpen(true)}
            aria-label="Open menu"
            className="rounded-lg p-2 text-[#1E3A8A] hover:bg-slate-100 lg:hidden"
          >
            <Menu className="h-6 w-6" />
          </button>

          <div className="flex min-w-0 items-center gap-3">
            <span className="grid h-10 w-10 shrink-0 place-items-center rounded-xl bg-[#1E3A8A] text-white shadow-sm">
              <Moon className="h-5 w-5" />
            </span>
            <div className="min-w-0 leading-tight">
              <p className="truncate text-sm font-semibold text-[#1E3A8A] sm:text-base">{HOSTEL.name}</p>
              <p className="hidden items-center gap-1 truncate text-xs text-slate-600 sm:flex">
                <MapPin className="h-3 w-3 shrink-0" />
                {HOSTEL.address}
              </p>
            </div>
          </div>

          <div className="ml-auto flex items-center gap-2">
            <div ref={profileRef} className="relative">
              <button
                type="button"
                onClick={() => setProfileOpen((o) => !o)}
                className="flex items-center gap-2 rounded-xl p-1.5 pr-2.5 hover:bg-slate-100"
              >
                <span className="grid h-9 w-9 place-items-center rounded-full bg-[#1E3A8A] text-sm font-semibold text-white">
                  {MANAGER?.initials || "MG"}
                </span>
                <span className="hidden text-left leading-tight md:block">
                  <span className="block text-sm font-semibold text-slate-900">
                    {MANAGER?.name || "Hostel Manager"}
                  </span>
                  <span className="block text-xs text-slate-500">Manager Portal</span>
                </span>
                <ChevronDown className="h-4 w-4 text-slate-500" />
              </button>

              {profileOpen && (
                <div className="absolute right-0 mt-2 w-60 rounded-2xl border border-slate-200 bg-white p-2 shadow-xl">
                  <div className="px-3 py-2">
                    <p className="text-sm font-semibold text-slate-900">
                      {MANAGER?.name || "Hostel Manager"}
                    </p>
                    <p className="text-xs text-slate-500">{HOSTEL.name}</p>
                  </div>
                  <button
                    type="button"
                    onClick={onLogout}
                    className="flex w-full items-center gap-2 rounded-lg px-3 py-2 text-sm font-medium text-rose-600 hover:bg-rose-50"
                  >
                    <LogOut className="h-4 w-4" />
                    Log out
                  </button>
                </div>
              )}
            </div>

            <button type="button" onClick={onLogout} className={btnPrimary}>
              <LogOut className="h-4 w-4" />
              <span className="hidden sm:inline">Logout</span>
            </button>
          </div>
        </div>
      </header>

      {drawerOpen && (
        <div className="fixed inset-0 z-50 lg:hidden">
          <div onClick={() => setDrawerOpen(false)} className="absolute inset-0 bg-slate-900/40 backdrop-blur-sm" />
          <aside className="relative flex h-full w-72 max-w-[85vw] flex-col overflow-y-auto bg-slate-50 p-4 shadow-2xl">
            <div className="mb-4 flex items-center justify-between">
              <span className="text-sm font-bold text-[#1E3A8A]">Manager Portal</span>
              <button
                type="button"
                onClick={() => setDrawerOpen(false)}
                className="rounded-lg p-1.5 text-slate-600 hover:bg-slate-200"
              >
                <X className="h-5 w-5" />
              </button>
            </div>
            {renderSidebarContent()}
          </aside>
        </div>
      )}

      <div className="mx-auto flex max-w-[1500px]">
        <aside className="hidden w-64 shrink-0 lg:block">
          <div className="sticky top-16 h-[calc(100vh-4rem)] overflow-y-auto border-r border-slate-200/70 bg-slate-50/70 p-4">
            {renderSidebarContent()}
          </div>
        </aside>

        <main className="min-w-0 flex-1 px-4 py-6 sm:px-6 lg:px-8 lg:py-8">
          {tab === "overview" && <ManagerOverview data={data} go={go} />}

          {tab === "students" && (
            <ManagerStudents
              students={data.students}
              rooms={data.rooms}
              onAddStudent={(roomId, studentName) => {
                updateData((d) => ({
                  ...d,
                  rooms: (d.rooms || []).map((r) =>
                    r.id === roomId && r.occupied < r.capacity
                      ? { ...r, occupied: r.occupied + 1, students: [...(r.students || []), studentName] }
                      : r
                  ),
                }));
                setToast("Student assigned to room.");
              }}
            />
          )}

          {tab === "requests" && (
            <ManagerRequests
              data={data}
              byId={byId}
              reqTab={reqTab}
              setReqTab={setReqTab}
              activeSubTab={reqTab}
              setActiveSubTab={setReqTab}
              gatePasses={data.gatePasses}
              roomChanges={data.roomChanges}
              complaints={data.complaints}
              actions={{
                decideGate: (g, status) => {
                  updateData((d) => ({
                    ...d,
                    gatePasses: (d.gatePasses || []).map((item) =>
                      item?.id === g?.id ? { ...item, status } : item
                    ),
                  }));
                  setToast(`Gate pass marked as ${status}.`);
                },
                openApproveRoom: (r) => {
                  updateData((d) => ({
                    ...d,
                    roomChanges: (d.roomChanges || []).map((item) =>
                      item?.id === r?.id ? { ...item, status: "Approved" } : item
                    ),
                  }));
                  setToast("Room change request approved.");
                },
                rejectRoom: (r) => {
                  updateData((d) => ({
                    ...d,
                    roomChanges: (d.roomChanges || []).map((item) =>
                      item?.id === r?.id ? { ...item, status: "Rejected" } : item
                    ),
                  }));
                  setToast("Room change request rejected.");
                },
                reopenRoom: (r) => {
                  updateData((d) => ({
                    ...d,
                    roomChanges: (d.roomChanges || []).map((item) =>
                      item?.id === r?.id ? { ...item, status: "Pending" } : item
                    ),
                  }));
                  setToast("Room change request reopened.");
                },
                setComplaint: (c, status) => {
                  updateData((d) => ({
                    ...d,
                    complaints: (d.complaints || []).map((item) =>
                      item?.id === c?.id ? { ...item, status } : item
                    ),
                  }));
                  setToast(`Complaint status updated to ${status}.`);
                },
              }}
            />
          )}

          {tab === "payments" && (
            <ManagerPayments
              data={data}
              students={data.students}
              payments={data.payments}
              onMarkPaid={(id) => applyPaymentStatus(id, "Paid")}
              onUpdatePaymentStatus={(id, status) => applyPaymentStatus(id, status)}
              onAddDue={(newDue) => {
                updateData((d) => {
                  const currentPayments = Array.isArray(d.payments) ? d.payments : [];
                  const currentTx = Array.isArray(d.transactions) ? d.transactions : [];
                  return {
                    ...d,
                    payments: [newDue, ...currentPayments],
                    transactions: [newDue, ...currentTx],
                  };
                });
                setToast("New due added and synced to student portal.");
              }}
            />
          )}

          {tab === "notices" && (
            <ManagerNotices
              notices={data.notices}
              onAddNotice={(notice) => {
                updateData((d) => ({
                  ...d,
                  notices: [
                    { id: `N-${Date.now()}`, date: new Date().toLocaleDateString("en-CA"), ...notice },
                    ...(d.notices || []),
                  ],
                }));
                setToast("Notice published to student portal.");
              }}
            />
          )}

          {tab === "meals" && (
            <ManagerMeals
              meals={data.meals}
              onSaveMeals={(nextMeals) => {
                updateData((d) => ({ ...d, meals: nextMeals }));
                setToast("Meal schedule updated successfully.");
              }}
            />
          )}

          {tab === "visitors" && (
            <ManagerVisitors
              visitors={data.visitors}
              onUpdateVisitorStatus={(id, status) => {
                const safeStatus = status || "Updated";
                updateData((d) => ({
                  ...d,
                  visitors: (d.visitors || []).map((v) => (v?.id === id ? { ...v, status: safeStatus } : v)),
                }));
                setToast(`Visitor request ${safeStatus.toLowerCase()}.`);
              }}
            />
          )}

          {tab === "rules" && (
            <ManagerRulesContacts
              rules={data.rules}
              contacts={data.contacts}
              onSaveRulesContacts={({ rules: nextRules, contacts: nextContacts }) => {
                updateData((d) => ({
                  ...d,
                  rules: nextRules,
                  contacts: nextContacts,
                }));
                setToast("Rules & contacts saved and synced.");
              }}
            />
          )}
        </main>
      </div>

      {toast && (
        <div
          role="status"
          aria-live="polite"
          className="fixed bottom-4 left-1/2 z-[70] flex w-[calc(100%-2rem)] max-w-md -translate-x-1/2 items-center gap-3 rounded-xl bg-[#1E3A8A] px-4 py-3 text-sm font-medium text-white shadow-xl"
        >
          <CheckCircle2 className="h-5 w-5 shrink-0" />
          <span>{toast}</span>
        </div>
      )}
    </div>
  );
}