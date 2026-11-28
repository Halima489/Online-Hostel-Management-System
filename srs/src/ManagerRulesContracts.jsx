import { useEffect, useRef, useState } from "react";
import { ShieldAlert, ScrollText, Phone, Plus, Trash2, Edit3, Check, X } from "lucide-react";

export const DEFAULT_HOSTEL_RULES = [
  "Main hostel gate closes strictly at 10:00 PM every night. Late entry requires prior written permission from the superintendent.",
  "Visitors (including parents/guardians) are only allowed in the designated reception lounge during visiting hours (3:00 PM – 7:00 PM).",
  "Meal dining hours are fixed (7:30 AM – 9:00 AM, Lunch 1:00 PM – 2:30 PM, Dinner 8:00 PM – 10:00 PM).",
  "Using heavy electrical appliances (heaters, irons, induction stoves) inside rooms without permission is strictly prohibited.",
  "Keep corridors, washrooms, and common areas clean and respect quiet hours after 11:00 PM.",
];

export const DEFAULT_EMERGENCY_CONTACTS = [
  { id: "c-1", title: "HOSTEL SUPERINTENDENT", name: "Dr. Nazma Sultana", phone: "01711-987654" },
  { id: "c-2", title: "ASSISTANT WARDEN", name: "Farhana Yasmin", phone: "01819-123456" },
  { id: "c-3", title: "HOSTEL SECURITY GUARD", name: "Gate Security Desk", phone: "01911-445566" },
  { id: "c-4", title: "MEDICAL EMERGENCY / AMBULANCE", name: "City Hospital Sylhet", phone: "01715-112233" },
];

const rulesCardCls = "rounded-2xl border border-slate-200 bg-white shadow-sm p-5 sm:p-6";
const rulesInputCls =
  "block w-full rounded-xl border border-slate-300 bg-white px-3.5 py-2.5 text-sm text-slate-900 placeholder:text-slate-400 focus:outline-none focus-visible:ring-2 focus-visible:ring-blue-500";

export default function ManagerRulesContacts({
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