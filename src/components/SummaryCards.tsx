"use client";

import { formatMoney } from "@/lib/utils";
import type { Summary } from "@/types";

interface Props {
  summary: Summary | null;
  loading?: boolean;
}

export function SummaryCards({ summary, loading }: Props) {
  if (loading || !summary) {
    return (
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        {[1, 2, 3].map((i) => (
          <div key={i} className="h-24 rounded-xl bg-slate-100 animate-pulse" />
        ))}
      </div>
    );
  }

  const cards = [
    {
      label: "Total Income",
      value: summary.total_income,
      color: "text-emerald-600",
      bg: "bg-emerald-50 border-emerald-100",
    },
    {
      label: "Total Expenses",
      value: summary.total_expenses,
      color: "text-rose-600",
      bg: "bg-rose-50 border-rose-100",
    },
    {
      label: "Current Balance",
      value: summary.balance,
      color: parseFloat(summary.balance) >= 0 ? "text-sky-700" : "text-rose-700",
      bg: "bg-sky-50 border-sky-100",
    },
  ];

  return (
    <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
      {cards.map((c) => (
        <div
          key={c.label}
          className={`rounded-xl border p-5 ${c.bg}`}
        >
          <p className="text-sm font-medium text-slate-500">{c.label}</p>
          <p className={`mt-1 text-2xl font-semibold ${c.color}`}>
            {formatMoney(c.value)}
          </p>
        </div>
      ))}
    </div>
  );
}
