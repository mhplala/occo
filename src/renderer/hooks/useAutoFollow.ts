import { useEffect, useRef } from 'react';
import { useSessionStore } from '../stores/sessionStore';
import { useFileStore } from '../stores/fileStore';
import { useUIStore } from '../stores/uiStore';

/**
 * Auto-follow hook: when the active session's agent performs a file operation
 * (Read, Edit, Write), automatically open that file in the preview panel.
 */

const FILE_TOOL_NAMES = new Set(['Read', 'Edit', 'Write', 'NotebookEdit']);

export function useAutoFollow() {
  const activeSessionId = useSessionStore((s) => s.activeSessionId);
  const sessions = useSessionStore((s) => s.sessions);
  const autoFollow = useUIStore((s) => s.previewAutoFollow);

  // Track how many content blocks we've already processed to avoid re-processing
  const processedCountRef = useRef(0);
  const lastSessionIdRef = useRef<string | null>(null);

  useEffect(() => {
    if (!activeSessionId || !autoFollow) return;

    // Reset counter when switching sessions
    if (lastSessionIdRef.current !== activeSessionId) {
      lastSessionIdRef.current = activeSessionId;
      processedCountRef.current = 0;
    }

    const messages = sessions.get(activeSessionId)?.messages ?? [];

    // Flatten all content blocks and count them
    let totalBlocks = 0;
    let latestFilePath: string | null = null;

    for (const msg of messages) {
      for (const block of msg.content) {
        totalBlocks++;
        if (totalBlocks <= processedCountRef.current) continue;

        // Detect file tool_use blocks
        if (block.type === 'tool_use' && FILE_TOOL_NAMES.has(block.name)) {
          const input = block.input as Record<string, unknown>;
          const filePath = (input.file_path ?? input.notebook_path) as string | undefined;
          if (filePath && typeof filePath === 'string') {
            latestFilePath = filePath;
          }
        }
      }
    }

    processedCountRef.current = totalBlocks;

    // Open the latest file if we found one
    if (latestFilePath) {
      useFileStore.getState().openFile(latestFilePath);
      useUIStore.getState().showPreviewPanel();
    }
  }, [activeSessionId, sessions, autoFollow]);
}
