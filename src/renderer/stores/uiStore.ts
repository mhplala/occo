import { create } from 'zustand';

type PanelTab = 'conversation' | 'code';

interface UIStore {
  sidebarFileWidth: number;
  sidebarAgentWidth: number;
  activePanelTab: PanelTab;
  isSidebarFileVisible: boolean;
  isSidebarAgentVisible: boolean;

  // Actions
  setSidebarFileWidth: (width: number) => void;
  setSidebarAgentWidth: (width: number) => void;
  setActivePanelTab: (tab: PanelTab) => void;
  toggleSidebarFile: () => void;
  toggleSidebarAgent: () => void;
}

export const useUIStore = create<UIStore>((set) => ({
  sidebarFileWidth: 200,
  sidebarAgentWidth: 240,
  activePanelTab: 'conversation',
  isSidebarFileVisible: true,
  isSidebarAgentVisible: true,

  setSidebarFileWidth: (width) => set({ sidebarFileWidth: width }),
  setSidebarAgentWidth: (width) => set({ sidebarAgentWidth: width }),
  setActivePanelTab: (tab) => set({ activePanelTab: tab }),
  toggleSidebarFile: () => set((s) => ({ isSidebarFileVisible: !s.isSidebarFileVisible })),
  toggleSidebarAgent: () => set((s) => ({ isSidebarAgentVisible: !s.isSidebarAgentVisible })),
}));
