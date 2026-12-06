export type UserRole = "manager" | "user";
export type TransactionType = "INCOME" | "EXPENSE";

export interface User {
  id: number;
  email: string;
  full_name: string | null;
  role: UserRole;
  is_active: boolean;
  created_at: string;
}

export interface Transaction {
  id: number;
  title: string;
  amount: string; // Decimal as string from API
  type: TransactionType;
  category: string;
  date: string; // YYYY-MM-DD
  user_id: number;
  created_at: string;
  updated_at: string;
}

export interface Summary {
  total_income: string;
  total_expenses: string;
  balance: string;
}

export interface AuthResponse {
  access_token: string;
  token_type: string;
}

export const INCOME_CATEGORIES = ["Salary", "Freelance", "Investment", "Other income"] as const;
export const EXPENSE_CATEGORIES = [
  "Food",
  "Transport",
  "Shopping",
  "Housing",
  "Entertainment",
  "Bills",
  "Other expense",
] as const;
