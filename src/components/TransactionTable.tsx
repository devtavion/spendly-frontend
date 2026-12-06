"use client";

import { formatMoney } from "@/lib/utils";
import type { Transaction } from "@/types";
import { Pencil, Trash2 } from "lucide-react";

interface Props {
  transactions: Transaction[];
  loading?: boolean;
  onEdit: (t: Transaction) => void;
  onDelete: (t: Transaction) => void;
}

export function TransactionTable({ transactions, loading, onEdit, onDelete }: Props) {
  if (loading) {
    return (
      <div className="rounded-xl border bg-white p-8 text-center text-slate-500">
        Loading transactions…
      </div>
    );
  }

  if (transactions.length === 0) {
    return (
      <div className="rounded-xl border border-dashed bg-white p-12 text-center">
        <p className="text-slate-600">No transactions yet.</p>
        <p className="mt-1 text-sm text-slate-400">
          Add your first income or expense to get started.
        </p>
      </div>
    );
  }

  return (
    <div className="overflow-x-auto rounded-xl border bg-white">
      <table className="min-w-full divide-y divide-slate-200 text-sm">
        <thead className="bg-slate-50">
          <tr>
            <th className="px-4 py-3 text-left font-medium text-slate-600">Date</th>
            <th className="px-4 py-3 text-left font-medium text-slate-600">Description</th>
            <th className="px-4 py-3 text-left font-medium text-slate-600">Category</th>
            <th className="px-4 py-3 text-left font-medium text-slate-600">Type</th>
            <th className="px-4 py-3 text-right font-medium text-slate-600">Amount</th>
            <th className="px-4 py-3 text-right font-medium text-slate-600">Actions</th>
          </tr>
        </thead>
        <tbody className="divide-y divide-slate-100">
          {transactions.map((t) => (
            <tr key={t.id} className="hover:bg-slate-50">
              <td className="whitespace-nowrap px-4 py-3 text-slate-600">
                {t.date}
              </td>
              <td className="px-4 py-3 font-medium text-slate-900">{t.title}</td>
              <td className="px-4 py-3 text-slate-600">{t.category}</td>
              <td className="px-4 py-3">
                <span
                  className={`inline-flex rounded-full px-2 py-0.5 text-xs font-medium ${
                    t.type === "INCOME"
                      ? "bg-emerald-100 text-emerald-800"
                      : "bg-rose-100 text-rose-800"
                  }`}
                >
                  {t.type}
                </span>
              </td>
              <td
                className={`whitespace-nowrap px-4 py-3 text-right font-medium ${
                  t.type === "INCOME" ? "text-emerald-600" : "text-rose-600"
                }`}
              >
                {t.type === "INCOME" ? "+" : "-"}
                {formatMoney(t.amount)}
              </td>
              <td className="px-4 py-3 text-right">
                <div className="flex justify-end gap-2">
                  <button
                    onClick={() => onEdit(t)}
                    className="rounded p-1.5 text-slate-500 hover:bg-slate-100 hover:text-sky-600"
                    title="Edit"
                  >
                    <Pencil className="h-4 w-4" />
                  </button>
                  <button
                    onClick={() => onDelete(t)}
                    className="rounded p-1.5 text-slate-500 hover:bg-rose-50 hover:text-rose-600"
                    title="Delete"
                  >
                    <Trash2 className="h-4 w-4" />
                  </button>
                </div>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
