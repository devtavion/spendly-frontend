const API_BASE = process.env.NEXT_PUBLIC_API_BASE_URL || "http://localhost:8000";

function getToken(): string | null {
  if (typeof window === "undefined") return null;
  return localStorage.getItem("token");
}

async function request<T>(
  path: string,
  options: RequestInit = {}
): Promise<T> {
  const token = getToken();
  const headers: HeadersInit = {
    "Content-Type": "application/json",
    ...(options.headers || {}),
  };
  if (token) {
    (headers as Record<string, string>)["Authorization"] = `Bearer ${token}`;
  }

  const res = await fetch(`${API_BASE}${path}`, {
    ...options,
    headers,
  });

  if (res.status === 204) {
    return undefined as T;
  }

  const data = await res.json().catch(() => ({}));
  if (!res.ok) {
    const message = data?.detail || data?.error?.message || "Request failed";
    throw new Error(typeof message === "string" ? message : JSON.stringify(message));
  }
  return data as T;
}

export const api = {
  // Auth
  register: (body: { email: string; password: string; full_name?: string; role?: string }) =>
    request("/api/auth/register", { method: "POST", body: JSON.stringify(body) }),

  login: async (email: string, password: string) => {
    const form = new URLSearchParams();
    form.append("username", email);
    form.append("password", password);
    const res = await fetch(`${API_BASE}/api/auth/login`, {
      method: "POST",
      headers: { "Content-Type": "application/x-www-form-urlencoded" },
      body: form,
    });
    const data = await res.json();
    if (!res.ok) throw new Error(data?.detail || "Login failed");
    return data as { access_token: string; token_type: string };
  },

  me: () => request<import("@/types").User>("/api/auth/me"),

  // Transactions
  listTransactions: (params?: { type?: string; category?: string }) => {
    const q = new URLSearchParams();
    if (params?.type) q.set("type", params.type);
    if (params?.category) q.set("category", params.category);
    const qs = q.toString() ? `?${q}` : "";
    return request<import("@/types").Transaction[]>(`/api/transactions${qs}`);
  },

  getSummary: (params?: { type?: string; category?: string }) => {
    const q = new URLSearchParams();
    if (params?.type) q.set("type", params.type);
    if (params?.category) q.set("category", params.category);
    const qs = q.toString() ? `?${q}` : "";
    return request<import("@/types").Summary>(`/api/transactions/summary${qs}`);
  },

  createTransaction: (body: {
    title: string;
    amount: string;
    type: string;
    category: string;
    date: string;
  }) => request("/api/transactions", { method: "POST", body: JSON.stringify(body) }),

  updateTransaction: (
    id: number,
    body: Partial<{
      title: string;
      amount: string;
      type: string;
      category: string;
      date: string;
    }>
  ) =>
    request(`/api/transactions/${id}`, {
      method: "PUT",
      body: JSON.stringify(body),
    }),

  deleteTransaction: (id: number) =>
    request(`/api/transactions/${id}`, { method: "DELETE" }),
};
