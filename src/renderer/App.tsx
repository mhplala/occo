import { useState, useEffect, useCallback } from 'react';
import { AppLayout } from './components/layout/AppLayout';
import { NewSessionDialog } from './components/dialogs/NewSessionDialog';
import { NewTeamDialog } from './components/dialogs/NewTeamDialog';
import { useSessionEventListener, useCreateSession } from './hooks/useSession';
import { useAutoFollow } from './hooks/useAutoFollow';
import { useSessionStore } from './stores/sessionStore';
import { useFileStore } from './stores/fileStore';
import { useUIStore } from './stores/uiStore';

type DialogType = 'new-session' | 'new-team' | null;

// Expose dialog opener globally so sidebar buttons can trigger it
let openDialog: (type: DialogType) => void = () => {};
export function getOpenDialog() { return openDialog; }

export function App() {
  const [activeDialog, setActiveDialog] = useState<DialogType>(null);
  const createSession = useCreateSession();

  // Expose dialog setter for external components
  openDialog = setActiveDialog;

  // Subscribe to session events from main process
  useSessionEventListener();

  // Auto-follow agent file operations in preview panel
  useAutoFollow();

  // Hydrate sessions from database on mount
  useEffect(() => {
    useSessionStore.getState().hydrate().catch((err) => {
      console.error('[App] hydrate failed:', err);
    });
  }, []);

  // Keyboard shortcuts
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      const meta = e.metaKey || e.ctrlKey;

      if (meta && e.key === 'n' && !e.shiftKey) {
        e.preventDefault();
        setActiveDialog('new-session');
      } else if (meta && e.key === 'N' && e.shiftKey) {
        e.preventDefault();
        setActiveDialog('new-team');
      } else if (meta && e.key === 'o' && !e.shiftKey) {
        e.preventDefault();
        window.api.dialog.openDir().then((dir) => {
          if (dir) useFileStore.getState().setWorkingDirectory(dir);
        });
      } else if (meta && e.key === 'b') {
        e.preventDefault();
        useUIStore.getState().toggleSidebarFile();
      } else if (meta && e.key === 'j') {
        e.preventDefault();
        useUIStore.getState().toggleSidebarAgent();
      } else if (meta && e.key === 'w') {
        e.preventDefault();
        const { activeFilePath, closeFile } = useFileStore.getState();
        if (activeFilePath) closeFile(activeFilePath);
      }
    };

    document.addEventListener('keydown', handleKeyDown);
    return () => document.removeEventListener('keydown', handleKeyDown);
  }, []);

  const handleCreateSession = useCallback(
    async (config: { name: string; workingDirectory: string }) => {
      await createSession({
        name: config.name,
        workingDirectory: config.workingDirectory,
      });
      useFileStore.getState().setWorkingDirectory(config.workingDirectory);
      // activePanelTab removed — conversation is always visible when session is active
    },
    [createSession]
  );

  const handleCreateTeam = useCallback(
    async (config: { name: string; workingDirectory: string; templateId: string }) => {
      await createSession({
        name: `${config.name} - Lead`,
        workingDirectory: config.workingDirectory,
      });
      useFileStore.getState().setWorkingDirectory(config.workingDirectory);
      // activePanelTab removed — conversation is always visible when session is active
    },
    [createSession]
  );

  return (
    <>
      <AppLayout />

      {activeDialog === 'new-session' && (
        <NewSessionDialog
          onClose={() => setActiveDialog(null)}
          onCreate={handleCreateSession}
        />
      )}

      {activeDialog === 'new-team' && (
        <NewTeamDialog
          onClose={() => setActiveDialog(null)}
          onCreate={handleCreateTeam}
        />
      )}
    </>
  );
}
