import { create } from "zustand";
import { setAccessToken, api } from "@/lib/api";
import type { UserProfile } from "@prizecampaign/shared";

interface AuthState {
  user: UserProfile | null;
  isLoading: boolean;
  isAuthenticated: boolean;
  setUser: (user: UserProfile | null, token?: string) => void;
  logout: () => Promise<void>;
  initialize: () => Promise<void>;
}

export const useAuthStore = create<AuthState>((set) => ({
  user: null,
  isLoading: true,
  isAuthenticated: false,

  setUser: (user, token) => {
    if (token) setAccessToken(token);
    set({ user, isAuthenticated: !!user, isLoading: false });
  },

  logout: async () => {
    try { await api.post("/auth/logout"); } catch { /* ignore */ }
    setAccessToken(null);
    set({ user: null, isAuthenticated: false, isLoading: false });
  },

  initialize: async () => {
    try {
      // Try to refresh silently — if the httpOnly cookie exists the server issues a new access token
      const { data } = await api.post("/auth/refresh");
      setAccessToken(data.data.accessToken);
      const { data: me } = await api.get("/auth/me");
      set({ user: me.data, isAuthenticated: true, isLoading: false });
    } catch {
      set({ user: null, isAuthenticated: false, isLoading: false });
    }
  },
}));
