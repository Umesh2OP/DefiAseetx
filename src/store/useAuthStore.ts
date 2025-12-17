"use client";

import { create } from "zustand";
import { supabase } from "@/lib/supabseClient";

interface AuthState {
  user: any;
  loading: boolean;
  setUser: (user: any) => void;
  logout: () => Promise<void>;
  fetchUser: () => Promise<void>;
}

export const useAuthStore = create<AuthState>((set) => ({
  user: null,
  loading: true,

  // Set user manually (useful after login/signup)
  setUser: (user) => set({ user }),

  // Logout function
  logout: async () => {
    await supabase.auth.signOut();
    set({ user: null });
  },

  // Fetch the current user session
  fetchUser: async () => {
    const { data } = await supabase.auth.getSession();
    set({ user: data.session?.user || null, loading: false });
  },
}));
