import { create } from "zustand";
import { persist } from "zustand/middleware";
import { db } from "./db";

interface AppState {
  activeBoardId: string | null;
  setActiveBoardId: (id: string | null) => void;
  isSidebarOpen: boolean;
  setSidebarOpen: (isOpen: boolean) => void;
  theme: "light" | "dark" | "system";
  setTheme: (theme: "light" | "dark" | "system") => void;
  isCommandPaletteOpen: boolean;
  setCommandPaletteOpen: (isOpen: boolean) => void;
  isQuickAddOpen: boolean;
  setQuickAddOpen: (isOpen: boolean) => void;
  initializeBoard: () => Promise<void>;
}

export const useAppStore = create<AppState>()(
  persist(
    (set, get) => ({
      activeBoardId: null,
      setActiveBoardId: (id) => set({ activeBoardId: id }),
      
      isSidebarOpen: true,
      setSidebarOpen: (isOpen) => set({ isSidebarOpen: isOpen }),

      theme: "system",
      setTheme: (theme) => set({ theme }),

      isCommandPaletteOpen: false,
      setCommandPaletteOpen: (isOpen) => set({ isCommandPaletteOpen: isOpen }),

      isQuickAddOpen: false,
      setQuickAddOpen: (isOpen) => set({ isQuickAddOpen: isOpen }),

      initializeBoard: async () => {
        const { activeBoardId } = get();
        if (!activeBoardId) {
            // Delay load to prevent SSR issues with dexie, handle in a hook
        }
      },
    }),
    {
      name: "travelpack-app-settings",
    }
  )
);
