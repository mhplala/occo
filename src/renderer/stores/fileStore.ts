import { create } from 'zustand';
import type { FileNode } from '@shared/types';

interface FileStore {
  fileTree: FileNode | null;
  openFiles: string[]; // file paths
  activeFilePath: string | null;
  workingDirectory: string | null;

  // Actions
  setFileTree: (tree: FileNode) => void;
  setWorkingDirectory: (dir: string) => void;
  openFile: (path: string) => void;
  closeFile: (path: string) => void;
  setActiveFile: (path: string | null) => void;
  updateNode: (path: string, updates: Partial<FileNode>) => void;
}

export const useFileStore = create<FileStore>((set) => ({
  fileTree: null,
  openFiles: [],
  activeFilePath: null,
  workingDirectory: null,

  setFileTree: (tree) => set({ fileTree: tree }),

  setWorkingDirectory: (dir) => set({ workingDirectory: dir }),

  openFile: (path) =>
    set((state) => {
      if (state.openFiles.includes(path)) {
        return { activeFilePath: path };
      }
      return {
        openFiles: [...state.openFiles, path],
        activeFilePath: path,
      };
    }),

  closeFile: (path) =>
    set((state) => {
      const openFiles = state.openFiles.filter((f) => f !== path);
      let activeFilePath = state.activeFilePath;
      if (activeFilePath === path) {
        const idx = state.openFiles.indexOf(path);
        activeFilePath = openFiles[Math.min(idx, openFiles.length - 1)] ?? null;
      }
      return { openFiles, activeFilePath };
    }),

  setActiveFile: (path) => set({ activeFilePath: path }),

  updateNode: (path, updates) =>
    set((state) => {
      if (!state.fileTree) return state;
      const fileTree = updateNodeInTree(state.fileTree, path, updates);
      return { fileTree };
    }),
}));

function updateNodeInTree(node: FileNode, targetPath: string, updates: Partial<FileNode>): FileNode {
  if (node.path === targetPath) {
    return { ...node, ...updates };
  }
  if (node.children) {
    return {
      ...node,
      children: node.children.map((child) => updateNodeInTree(child, targetPath, updates)),
    };
  }
  return node;
}
