import { useEffect } from "react";
import { useAuthStore } from "@/store/auth.store";

/** Call once at app root to restore session from httpOnly cookie */
export function useAuthInit() {
  const initialize = useAuthStore((s) => s.initialize);
  useEffect(() => {
    initialize();
    // Listen for logout events triggered by the axios interceptor
    const handler = () => useAuthStore.getState().logout();
    window.addEventListener("auth:logout", handler);
    return () => window.removeEventListener("auth:logout", handler);
  }, [initialize]);
}
