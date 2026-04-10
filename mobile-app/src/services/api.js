import axios from "axios";
import * as SecureStore from "expo-secure-store";
import { API_BASE_URL } from "../constants";

const api = axios.create({
  baseURL: API_BASE_URL,
  timeout: 15000,
  headers: { "Content-Type": "application/json" },
});

// Request interceptor — token যোগ করা
api.interceptors.request.use(async (config) => {
  const token = await SecureStore.getItemAsync("accessToken");
  if (token) config.headers.Authorization = `Bearer ${token}`;
  return config;
});

// Response interceptor — token expire হলে refresh করা
api.interceptors.response.use(
  (response) => response,
  async (error) => {
    const original = error.config;
    if (error.response?.status === 401 && error.response?.data?.code === "TOKEN_EXPIRED" && !original._retry) {
      original._retry = true;
      try {
        const refreshToken = await SecureStore.getItemAsync("refreshToken");
        const { data } = await axios.post(`${API_BASE_URL}/auth/refresh`, { refreshToken });
        await SecureStore.setItemAsync("accessToken",  data.accessToken);
        await SecureStore.setItemAsync("refreshToken", data.refreshToken);
        original.headers.Authorization = `Bearer ${data.accessToken}`;
        return api(original);
      } catch {
        await SecureStore.deleteItemAsync("accessToken");
        await SecureStore.deleteItemAsync("refreshToken");
        // navigation এ logout করা হবে store থেকে
      }
    }
    return Promise.reject(error);
  }
);

// ─── Auth ─────────────────────────────────────────────────────────────────────
export const authAPI = {
  signup:  (data) => api.post("/auth/signup", data),
  login:   (data) => api.post("/auth/login", data),
  logout:  ()     => api.post("/auth/logout"),
  getMe:   ()     => api.get("/auth/me"),
  updateMe:(data) => api.patch("/auth/me", data),
};

// ─── Transactions ─────────────────────────────────────────────────────────────
export const transactionAPI = {
  getAll:    (params) => api.get("/transactions", { params }),
  create:    (data)   => api.post("/transactions", data),
  update:    (id, data) => api.patch(`/transactions/${id}`, data),
  remove:    (id)     => api.delete(`/transactions/${id}`),
  getSummary:(params) => api.get("/transactions/summary", { params }),
};

// ─── Reports ──────────────────────────────────────────────────────────────────
export const reportAPI = {
  breakdown:   (params) => api.get("/reports/breakdown",    { params }),
  trend:       (params) => api.get("/reports/trend",        { params }),
  salaryRatio: (params) => api.get("/reports/salary-ratio", { params }),
};

// ─── Categories ───────────────────────────────────────────────────────────────
export const categoryAPI = {
  getAll: (params) => api.get("/categories", { params }),
  create: (data)   => api.post("/categories", data),
  remove: (id)     => api.delete(`/categories/${id}`),
};

// ─── Loans ────────────────────────────────────────────────────────────────────
export const loanAPI = {
  getAll:       (params)   => api.get("/loans", { params }),
  create:       (data)     => api.post("/loans", data),
  recordPayment:(id, data) => api.patch(`/loans/${id}/pay`, data),
  remove:       (id)       => api.delete(`/loans/${id}`),
};

// ─── Budgets ───────────────────────────────────────────────────────────────────
export const budgetAPI = {
  getAll:         (params) => api.get("/budgets", { params }),
  createOrUpdate: (data)   => api.post("/budgets", data),
  remove:         (id)     => api.delete(`/budgets/${id}`),
};

export default api;
