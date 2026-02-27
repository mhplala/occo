import { useEffect, useCallback } from 'react';
import { useFileStore } from '../stores/fileStore';
import type { FileNode } from '../../shared/types';

export function useFileTree() {
  const fileTree = useFileStore((s) => s.fileTree);
  const workingDirectory = useFileStore((s) => s.workingDirectory);
  const setFileTree = useFileStore((s) => s.setFileTree);
  const setWorkingDirectory = useFileStore((s) => s.setWorkingDirectory);
  const openFile = useFileStore((s) => s.openFile);
  const openFiles = useFileStore((s) => s.openFiles);
  const activeFilePath = useFileStore((s) => s.activeFilePath);

  // Load file tree when working directory changes
  useEffect(() => {
    if (!workingDirectory) return;

    window.api.fs.readDir(workingDirectory).then((nodes) => {
      const root: FileNode = {
        name: workingDirectory.split('/').pop() ?? workingDirectory,
        path: workingDirectory,
        isDirectory: true,
        children: nodes,
      };
      setFileTree(root);
    }).catch((err) => {
      console.error('Failed to load directory:', err);
    });
  }, [workingDirectory, setFileTree]);

  // Subscribe to file change events
  useEffect(() => {
    if (!workingDirectory) return;

    const unsub = window.api.fs.onChange((): void => {
      window.api.fs.readDir(workingDirectory).then((nodes) => {
        const root: FileNode = {
          name: workingDirectory.split('/').pop() ?? workingDirectory,
          path: workingDirectory,
          isDirectory: true,
          children: nodes,
        };
        setFileTree(root);
      });
    });
    return () => { unsub(); };
  }, [workingDirectory, setFileTree]);

  const refresh = useCallback(() => {
    if (!workingDirectory) return;
    window.api.fs.readDir(workingDirectory).then((nodes) => {
      const root: FileNode = {
        name: workingDirectory.split('/').pop() ?? workingDirectory,
        path: workingDirectory,
        isDirectory: true,
        children: nodes,
      };
      setFileTree(root);
    });
  }, [workingDirectory, setFileTree]);

  const selectDirectory = useCallback(async () => {
    const dir = await window.api.dialog.openDir();
    if (dir) setWorkingDirectory(dir);
  }, [setWorkingDirectory]);

  const loadChildren = useCallback(async (dirPath: string) => {
    try {
      const nodes = await window.api.fs.readDir(dirPath);
      useFileStore.getState().updateNode(dirPath, { children: nodes });
    } catch (err) {
      console.error('Failed to load children:', err);
    }
  }, []);

  return {
    fileTree,
    workingDirectory,
    openFiles,
    activeFilePath,
    openFile,
    refresh,
    selectDirectory,
    setWorkingDirectory,
    loadChildren,
  };
}
