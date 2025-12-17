"use client";

import { useEffect } from "react";
import { useAuthStore } from "@/store/useAuthStore";
import { supabase } from "@/lib/supabseClient";

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const { setUser, fetchUser } = useAuthStore();

  useEffect(() => {
    fetchUser();

    // Listen for login/logout changes
    const { data: listener } = supabase.auth.onAuthStateChange((_event, session) => {
      setUser(session?.user || null);
    });

    return () => {
      listener.subscription.unsubscribe();
    };
  }, [fetchUser, setUser]);

  return <>{children}</>;
}
