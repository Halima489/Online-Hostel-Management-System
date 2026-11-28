import { ShieldAlert, Phone, ScrollText } from "lucide-react";

const DEFAULT_CONTACTS = [
  { id: "c-1", title: "HOSTEL SUPERINTENDENT", name: "Dr. Nazma Sultana", phone: "01711-987654" },
  { id: "c-2", title: "ASSISTANT WARDEN", name: "Farhana Yasmin", phone: "01819-123456" },
  { id: "c-3", title: "HOSTEL SECURITY GUARD", name: "Gate Security Desk", phone: "01911-445566" },
  { id: "c-4", title: "MEDICAL EMERGENCY / AMBULANCE", name: "City Hospital Sylhet", phone: "01715-112233" },
];

const DEFAULT_RULES = [
  "Main hostel gate closes strictly at 10:00 PM every night. Late entry requires prior written permission from the superintendent.",
  "Visitors (including parents/guardians) are only allowed in the designated reception lounge during visiting hours (3:00 PM – 7:00 PM).",
  "Meal dining hours are fixed (7:30 AM – 9:00 AM, Lunch 1:00 PM – 2:30 PM, Dinner 8:00 PM – 10:00 PM).",
  "Using heavy electrical appliances (heaters, irons, induction stoves) inside rooms without permission is strictly prohibited.",
  "Keep corridors, washrooms, and common areas clean and respect quiet hours after 11:00 PM.",
];

export default function HostelRules({ rules, contacts }) {
  const contactList = Array.isArray(contacts) && contacts.length > 0 ? contacts : DEFAULT_CONTACTS;
  const ruleList = Array.isArray(rules) && rules.length > 0 ? rules : DEFAULT_RULES;

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-semibold tracking-tight text-slate-900 sm:text-3xl">
          Hostel Rules &amp; Emergency Contacts
        </h1>
        <p className="mt-1 text-slate-500">
          Important hostel guidelines, timings, and emergency contact numbers.
        </p>
      </div>

      <section className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm sm:p-6">
        <h2 className="mb-4 flex items-center gap-2 text-lg font-semibold text-slate-900">
          <ShieldAlert className="h-5 w-5 text-rose-600" />
          Emergency Helpline Numbers
        </h2>

        <div className="grid gap-4 sm:grid-cols-2">
          {contactList.map((item, idx) => (
            <div
              key={item.id || `${item.title}-${idx}`}
              className="rounded-xl border border-slate-200 bg-slate-50/60 p-4"
            >
              <p className="text-xs font-bold uppercase tracking-wide text-[#1E3A8A]">
                {item.title}
              </p>
              <p className="mt-1 text-base font-semibold text-slate-900">{item.name}</p>
              <p className="mt-1.5 inline-flex items-center gap-1.5 text-sm font-medium text-slate-700">
                <Phone className="h-4 w-4 text-blue-600" />
                {item.phone}
              </p>
            </div>
          ))}
        </div>
      </section>

      <section className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm sm:p-6">
        <h2 className="mb-4 flex items-center gap-2 text-lg font-semibold text-slate-900">
          <ScrollText className="h-5 w-5 text-[#1E3A8A]" />
          General Code of Conduct &amp; Rules
        </h2>

        <ol className="space-y-3">
          {ruleList.map((rule, idx) => (
            <li
              key={`${idx}-${String(rule).slice(0, 14)}`}
              className="flex items-start gap-3 rounded-xl border border-slate-100 bg-slate-50/40 p-3.5"
            >
              <span className="grid h-6 w-6 shrink-0 place-items-center rounded-full bg-blue-100 text-xs font-bold text-[#1E3A8A]">
                {idx + 1}
              </span>
              <p className="text-sm leading-relaxed text-slate-700">{rule}</p>
            </li>
          ))}
        </ol>
      </section>
    </div>
  );
}