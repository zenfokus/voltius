import { create } from "zustand";
import { persist } from "zustand/middleware";

/** Device-local terminal chrome, using the existing persisted-store infrastructure. */
export const useMobileTerminalPreferences = create<{
  snippetBarVisible: boolean;
  setSnippetBarVisible: (visible: boolean) => void;
}>()(persist((set) => ({
  snippetBarVisible: true,
  setSnippetBarVisible: (snippetBarVisible) => set({ snippetBarVisible }),
}), { name: "voltius-mobile-terminal-preferences" }));
