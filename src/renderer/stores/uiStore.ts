import { create } from 'zustand';

interface UIStore {
  sidebarFileWidth: number;
  sidebarAgentWidth: number;
  isSidebarFileVisible: boolean;
  isSidebarAgentVisible: boolean;
  isPreviewPanelVisible: boolean;
  previewAutoFollow: boolean;

  // Actions
  setSidebarFileWidth: (width: number) => void;
  setSidebarAgentWidth: (width: number) => void;
  toggleSidebarFile: () => void;
  toggleSidebarAgent: () => void;
  showPreviewPanel: () => void;
  hidePreviewPanel: () => void;
  setPreviewAutoFollow: (v: boolean) => void;
}

export const useUIStore = create<UIStore>((set) => ({
  sidebarFileWidth: 200,
  sidebarAgentWidth: 240,
  isSidebarFileVisible: true,
  isSidebarAgentVisible: true,
  isPreviewPanelVisible: false,
  previewAutoFollow: true,

  setSidebarFileWidth: (width) => set({ sidebarFileWidth: width }),
  setSidebarAgentWidth: (width) => set({ sidebarAgentWidth: width }),
  toggleSidebarFile: () => set((s) => ({ isSidebarFileVisible: !s.isSidebarFileVisible })),
  toggleSidebarAgent: () => set((s) => ({ isSidebarAgentVisible: !s.isSidebarAgentVisible })),

  showPreviewPanel: () => set({ isPreviewPanelVisible: true }),

  hidePreviewPanel: () => set({ isPreviewPanelVisible: false, previewAutoFollow: false }),

  setPreviewAutoFollow: (v) => set({ previewAutoFollow: v }),
}));
