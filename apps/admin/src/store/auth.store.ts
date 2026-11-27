import { create } from "zustand";
import { setToken, api } from "@/lib/api";

interface AdminAuthState {
  user: any | null;
  isLoading: boolean;
  isAuthenticated: boolean;
  setUser: (u: any, token?: string) => void;
  logout: () => Promise<void>;
  initialize: () => Promise<void>;
}

export const useAdminAuth = create<AdminAuthState>((set) => ({
  user: null, isLoading: true, isAuthenticated: false,
  setUser: (user, token) => {
    if (token) setToken(token);
    set({ user, isAuthenticated: !!user, isLoading: false });
  },
  logout: async () => {
    try { await api.post("/auth/logout"); } catch {}
    setToken(null);
    set({ user: null, isAuthenticated: false, isLoading: false });
  },
  initialize: async () => {
    try {
      const { data: ref } = await api.post("/auth/refresh");
      setToken(ref.data.accessToken);
      const { data: me } = await api.get("/auth/me");
      if (me.data.role !== "ADMIN") throw new Error("Not admin");
      set({ user: me.data, isAuthenticated: true, isLoading: false });
    } catch {
      set({ user: null, isAuthenticated: false, isLoading: false });
    }
  },
}));
