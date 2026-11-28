import { useEffect, useMemo, useState } from "react";
import { UtensilsCrossed, Save, UserMinus } from "lucide-react";

const STORAGE_KEY = "moonmoon.hostel.shared.v1";
const SYNC_EVENT = "moonmoon:hostel-data-updated";

const DEFAULT_MEALS = {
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

function readSharedBundle() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return {};
    const parsed = JSON.parse(raw);
    return parsed && typeof parsed === "object" ? parsed : {};
  } catch {
    return {};
  }
}

export default function ManagerMeals({ meals, onSaveMeals = () => {} }) {
  const [form, setForm] = useState(() => ({
    today: {
      breakfast: meals?.today?.breakfast ?? DEFAULT_MEALS.today.breakfast,
      lunch: meals?.today?.lunch ?? DEFAULT_MEALS.today.lunch,
      dinner: meals?.today?.dinner ?? DEFAULT_MEALS.today.dinner,
    },
    tomorrow: {
      breakfast: meals?.tomorrow?.breakfast ?? DEFAULT_MEALS.tomorrow.breakfast,
      lunch: meals?.tomorrow?.lunch ?? DEFAULT_MEALS.tomorrow.lunch,
      dinner: meals?.tomorrow?.dinner ?? DEFAULT_MEALS.tomorrow.dinner,
    },
  }));

  const [syncTick, setSyncTick] = useState(0);

  useEffect(() => {
    if (meals && typeof meals === "object") {
      setForm((prev) => ({
        today: {
          breakfast: meals?.today?.breakfast ?? prev.today.breakfast,
          lunch: meals?.today?.lunch ?? prev.today.lunch,
          dinner: meals?.today?.dinner ?? prev.today.dinner,
        },
        tomorrow: {
          breakfast: meals?.tomorrow?.breakfast ?? prev.tomorrow.breakfast,
          lunch: meals?.tomorrow?.lunch ?? prev.tomorrow.lunch,
          dinner: meals?.tomorrow?.dinner ?? prev.tomorrow.dinner,
        },
      }));
    }
  }, [meals]);

  useEffect(() => {
    const handleSync = () => setSyncTick((t) => t + 1);
    window.addEventListener("storage", handleSync);
    window.addEventListener(SYNC_EVENT, handleSync);
    return () => {
      window.removeEventListener("storage", handleSync);
      window.removeEventListener(SYNC_EVENT, handleSync);
    };
  }, []);

  const skippedMeals = useMemo(() => {
    void syncTick;
    const saved = readSharedBundle();
    return Array.isArray(saved.skippedMeals) ? saved.skippedMeals : [];
  }, [syncTick]);

  const handleFieldChange = (dayKey, mealKey, value) => {
    setForm((prev) => ({
      ...prev,
      [dayKey]: {
        ...prev[dayKey],
        [mealKey]: value,
      },
    }));
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    const saved = readSharedBundle();
    const nextBundle = {
      ...saved,
      meals: form,
    };
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(nextBundle));
      window.dispatchEvent(new CustomEvent(SYNC_EVENT, { detail: nextBundle }));
    } catch {
      // ignore storage error
    }
    onSaveMeals(form);
  };

  const inputCls =
    "block w-full rounded-xl border border-slate-300 bg-white px-3.5 py-2 text-sm text-slate-900 placeholder:text-slate-400 focus:outline-none focus-visible:ring-2 focus:visible:ring-[#1E3A8A]";

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-semibold tracking-tight text-slate-900 sm:text-3xl">
          Mess &amp; Meal Planner
        </h1>
        <p className="mt-1 text-slate-500">
          Update daily meal menus and view meals skipped by students in real time.
        </p>
      </div>

      <section className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm sm:p-6">
        <div className="mb-4 flex items-center justify-between gap-2">
          <h2 className="flex items-center gap-2 text-base font-semibold text-slate-900">
            <UserMinus className="h-5 w-5 text-amber-600" />
            Skipped Meals by Students
          </h2>
          <span className="rounded-full bg-amber-100 px-3 py-1 text-xs font-semibold text-amber-800">
            Total Skipped: {skippedMeals.length}
          </span>
        </div>

        {skippedMeals.length === 0 ? (
          <p className="rounded-xl border border-slate-200 bg-slate-50 px-4 py-6 text-center text-sm text-slate-500">
            No skipped meals reported by students yet.
          </p>
        ) : (
          <div className="overflow-x-auto">
            <table className="min-w-full divide-y divide-slate-200 text-left text-sm">
              <thead className="bg-slate-50 text-xs font-semibold uppercase tracking-wider text-slate-500">
                <tr>
                  <th className="px-4 py-3">Student</th>
                  <th className="px-4 py-3">Day</th>
                  <th className="px-4 py-3">Meal</th>
                  <th className="px-4 py-3">Menu</th>
                  <th className="px-4 py-3">Date</th>
                  <th className="px-4 py-3">Status</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-200 bg-white">
                {skippedMeals.map((item) => (
                  <tr key={item.id} className="hover:bg-slate-50/80">
                    <td className="whitespace-nowrap px-4 py-3 font-medium text-slate-900">
                      {item.studentName}
                      {item.room ? ` · Room ${item.room}` : ""}
                    </td>
                    <td className="whitespace-nowrap px-4 py-3 text-slate-700">{item.day}</td>
                    <td className="whitespace-nowrap px-4 py-3 font-semibold text-slate-900">
                      {item.mealType}
                    </td>
                    <td className="px-4 py-3 text-slate-600">{item.menu || "—"}</td>
                    <td className="whitespace-nowrap px-4 py-3 text-slate-600">{item.date}</td>
                    <td className="whitespace-nowrap px-4 py-3">
                      <span className="inline-flex rounded-full bg-amber-100 px-2.5 py-0.5 text-xs font-semibold text-amber-800">
                        Skipped
                      </span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </section>

      <form onSubmit={handleSubmit} className="space-y-6">
        <div className="grid gap-6 lg:grid-cols-2">
          {["today", "tomorrow"].map((dayKey) => (
            <section
              key={dayKey}
              className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm sm:p-6"
            >
              <h2 className="mb-4 flex items-center gap-2 text-base font-semibold capitalize text-slate-900">
                <UtensilsCrossed className="h-5 w-5 text-[#1E3A8A]" />
                {dayKey} Meals
              </h2>

              <div className="space-y-3.5">
                {["breakfast", "lunch", "dinner"].map((mealKey) => (
                  <div key={mealKey}>
                    <label className="mb-1 block text-xs font-semibold uppercase tracking-wider text-slate-500">
                      {mealKey}
                    </label>
                    <input
                      type="text"
                      value={form[dayKey][mealKey]}
                      onChange={(e) => handleFieldChange(dayKey, mealKey, e.target.value)}
                      className={inputCls}
                    />
                  </div>
                ))}
              </div>
            </section>
          ))}
        </div>

        <div className="flex justify-end">
          <button
            type="submit"
            className="inline-flex items-center gap-2 rounded-xl bg-[#1E3A8A] px-5 py-2.5 text-sm font-semibold text-white shadow-sm hover:bg-[#172554]"
          >
            <Save className="h-4 w-4" />
            Save Meal Schedule
          </button>
        </div>
      </form>
    </div>
  );
}