import { create } from "zustand";

type ThemeMode = "light" | "dark";

interface UIState {
  sidebarCollapsed: boolean;
  toggleSidebar: () => void;
  theme: ThemeMode;
  setTheme: (theme: ThemeMode) => void;
  toggleTheme: () => void;
  quickCaptureOpen: boolean;
  openQuickCapture: () => void;
  closeQuickCapture: () => void;
  selectedDate: string; // ISO date, drives Today/Calendar day focus
  setSelectedDate: (date: string) => void;
}

const storedTheme = typeof window !== "undefined" ? window.localStorage.getItem("aurora.theme") : null;
const initialTheme: ThemeMode = storedTheme === "dark" || storedTheme === "light" ? storedTheme : "light";

export const useUIStore = create<UIState>((set) => ({
  sidebarCollapsed: false,
  toggleSidebar: () => set((s) => ({ sidebarCollapsed: !s.sidebarCollapsed })),
  theme: initialTheme,
  setTheme: (theme) =>
    set(() => {
      if (typeof window !== "undefined") {
        window.localStorage.setItem("aurora.theme", theme);
      }
      return { theme };
    }),
  toggleTheme: () =>
    set((s) => {
      const theme = s.theme === "dark" ? "light" : "dark";
      if (typeof window !== "undefined") {
        window.localStorage.setItem("aurora.theme", theme);
      }
      return { theme };
    }),
  quickCaptureOpen: false,
  openQuickCapture: () => set({ quickCaptureOpen: true }),
  closeQuickCapture: () => set({ quickCaptureOpen: false }),
  selectedDate: new Date().toISOString().slice(0, 10),
  setSelectedDate: (date) => set({ selectedDate: date }),
}));
