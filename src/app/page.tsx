"use client";

import { useEffect, useState, useCallback } from "react";
import { useRouter } from "next/navigation";
import { useAuth } from "@/lib/auth-context";
import { api } from "@/lib/api";
import { SummaryCards } from "@/components/SummaryCards";
import { TransactionTable } from "@/components/TransactionTable";
import { TransactionForm } from "@/components/TransactionForm";
import type { Transaction, Summary, TransactionType } from "@/types";
import { INCOME_CATEGORIES, EXPENSE_CATEGORIES } from "@/types";
import { Plus, LogOut } from "lucide-react";

export default function DashboardPage() {
  const { user, loading: authLoading, logout } = useAuth();
  const router = useRouter();

  const [transactions, setTransactions] = useState<Transaction[]>([]);
  const [summary, setSummary] = useState<Summary | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [typeFilter, setTypeFilter] = useState<string>("");
  const [categoryFilter, setCategoryFilter] = useState<string>("");
  const [formOpen, setFormOpen] = useState(false);
  const [editing, setEditing] = useState<Transaction | null>(null);

  const loadData = useCallback(async () => {
    setLoading(true);
    setError("");
    try {
      const params: { type?: string; category?: string } = {};
      if (typeFilter) params.type = typeFilter;
      if (categoryFilter) params.category = categoryFilter;
      const [tx, sum] = await Promise.all([
        api.listTransactions(params),
        api.getSummary(params),
      ]);
      setTransactions(tx);
      setSummary(sum);
    } catch (err: any) {
      setError(err.message || "Failed to load data");
    } finally {
      setLoading(false);
    }
  }, [typeFilter, categoryFilter]);

  useEffect(() => {
    if (authLoading) return;
    if (!user) {
      router.replace("/login");
      return;
    }
    loadData();
  }, [user, authLoading, router, loadData]);

  const handleCreate = async (data: {
    title: string;
    amount: string;
    type: TransactionType;
    category: string;
    date: string;
  }) => {
    await api.createTransaction(data);
    await loadData();
  };

  const handleUpdate = async (data: {
    title: string;
    amount: string;
    type: TransactionType;
    category: string;
    date: string;
  }) => {
    if (!editing) return;
    await api.updateTransaction(editing.id, data);
    setEditing(null);
    await loadData();
  };

  const handleDelete = async (t: Transaction) => {
    if (!confirm(`Delete "${t.title}"?`)) return;
    try {
      await api.deleteTransaction(t.id);
      await loadData();
    } catch (err: any) {
      alert(err.message || "Delete failed");
    }
  };

  if (authLoading || (!user && !error)) {
    return (
      <div className="flex min-h-screen items-center justify-center text-slate-500">
        Loading…
      </div>
    );
  }

  const allCategories = [...INCOME_CATEGORIES, ...EXPENSE_CATEGORIES];

  return (
    <div className="min-h-screen">
      {/* Top bar */}
      <header className="border-b bg-white">
        <div className="mx-auto flex max-w-6xl items-center justify-between px-4 py-4 sm:px-6">
          <div className="flex items-center gap-3">
            <span className="text-xl font-bold tracking-tight text-sky-700">Spendly</span>
            <span className="hidden text-sm text-slate-400 sm:inline">Dashboard</span>
          </div>
          <div className="flex items-center gap-3">
            <div className="hidden text-right text-sm sm:block">
              <p className="font-medium text-slate-800">{user?.full_name || user?.email}</p>
              <p className="text-xs capitalize text-slate-500">{user?.role}</p>
            </div>
            <button
              onClick={() => {
                setEditing(null);
                setFormOpen(true);
              }}
              className="inline-flex items-center gap-1.5 rounded-lg bg-sky-600 px-3 py-2 text-sm font-medium text-white hover:bg-sky-700"
            >
              <Plus className="h-4 w-4" />
              <span className="hidden sm:inline">Add transaction</span>
            </button>
            <button
              onClick={logout}
              className="rounded-lg p-2 text-slate-500 hover:bg-slate-100"
              title="Log out"
            >
              <LogOut className="h-5 w-5" />
            </button>
          </div>
        </div>
      </header>

      <main className="mx-auto max-w-6xl space-y-6 px-4 py-8 sm:px-6">
        {error && (
          <div className="rounded-lg bg-rose-50 px-4 py-3 text-sm text-rose-700">
            {error}
            <button onClick={loadData} className="ml-3 font-medium underline">
              Retry
            </button>
          </div>
        )}

        <SummaryCards summary={summary} loading={loading} />

        {/* Filters */}
        <div className="flex flex-wrap items-center gap-3">
          <h2 className="text-lg font-semibold text-slate-800">Transactions</h2>
          <div className="ml-auto flex flex-wrap gap-2">
            <select
              value={typeFilter}
              onChange={(e) => setTypeFilter(e.target.value)}
              className="rounded-lg border border-slate-300 bg-white px-3 py-1.5 text-sm"
            >
              <option value="">Type: All</option>
              <option value="INCOME">Income</option>
              <option value="EXPENSE">Expense</option>
            </select>
            <select
              value={categoryFilter}
              onChange={(e) => setCategoryFilter(e.target.value)}
              className="rounded-lg border border-slate-300 bg-white px-3 py-1.5 text-sm"
            >
              <option value="">Category: All</option>
              {allCategories.map((c) => (
                <option key={c} value={c}>
                  {c}
                </option>
              ))}
            </select>
            {(typeFilter || categoryFilter) && (
              <button
                onClick={() => {
                  setTypeFilter("");
                  setCategoryFilter("");
                }}
                className="text-sm text-sky-600 hover:underline"
              >
                Clear filters
              </button>
            )}
          </div>
        </div>

        <TransactionTable
          transactions={transactions}
          loading={loading}
          onEdit={(t) => {
            setEditing(t);
            setFormOpen(true);
          }}
          onDelete={handleDelete}
        />
      </main>

      <TransactionForm
        open={formOpen}
        onClose={() => {
          setFormOpen(false);
          setEditing(null);
        }}
        onSubmit={editing ? handleUpdate : handleCreate}
        initial={editing}
      />
    </div>
  );
}
