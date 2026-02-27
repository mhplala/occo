import { useEffect, useCallback } from 'react';
import { useSessionStore } from '../stores/sessionStore';
import type { CLIEvent, SessionStatus, ChatMessage, ContentBlock } from '../../shared/types';
import { randomUUID } from '../lib/uuid';

// Subscribe to session events from main process
export function useSessionEventListener() {
  const addMessage = useSessionStore((s) => s.addMessage);
  const updateSessionStatus = useSessionStore((s) => s.updateSessionStatus);
  const updateSessionPreview = useSessionStore((s) => s.updateSessionPreview);
  const appendToLastAssistantMessage = useSessionStore((s) => s.appendToLastAssistantMessage);

  useEffect(() => {
    const unsubEvent = window.api.session.onEvent((sessionId: string, event: CLIEvent) => {
      switch (event.type) {
        case 'message': {
          // New assistant message
          const msg: ChatMessage = {
            id: randomUUID(),
            sessionId,
            role: 'assistant',
            content: event.content,
            timestamp: Date.now(),
          };
          addMessage(sessionId, msg);

          // Update preview with first text content
          const textBlock = event.content.find(
            (b): b is Extract<ContentBlock, { type: 'text' }> => b.type === 'text'
          );
          if (textBlock) {
            updateSessionPreview(sessionId, textBlock.text.slice(0, 100));
          }
          break;
        }
        case 'system': {
          if (event.message) {
            const msg: ChatMessage = {
              id: randomUUID(),
              sessionId,
              role: 'system',
              content: [{ type: 'text', text: event.message }],
              timestamp: Date.now(),
            };
            addMessage(sessionId, msg);
          }
          break;
        }
        case 'result': {
          updateSessionStatus(sessionId, 'idle');
          break;
        }
      }
    });

    const unsubStatus = window.api.session.onStatus((sessionId: string, status: string) => {
      updateSessionStatus(sessionId, status as SessionStatus);
    });

    return () => {
      unsubEvent();
      unsubStatus();
    };
  }, [addMessage, updateSessionStatus, updateSessionPreview, appendToLastAssistantMessage]);
}

// Hook for sending messages to a session
export function useSendMessage() {
  const addMessage = useSessionStore((s) => s.addMessage);
  const updateSessionStatus = useSessionStore((s) => s.updateSessionStatus);

  return useCallback(
    async (sessionId: string, message: string) => {
      // Add user message to store immediately
      const userMsg: ChatMessage = {
        id: randomUUID(),
        sessionId,
        role: 'user',
        content: [{ type: 'text', text: message }],
        timestamp: Date.now(),
      };
      addMessage(sessionId, userMsg);
      updateSessionStatus(sessionId, 'running');

      // Send to main process
      await window.api.session.send(sessionId, message);
    },
    [addMessage, updateSessionStatus],
  );
}

// Hook for creating a new session
export function useCreateSession() {
  const addSession = useSessionStore((s) => s.addSession);
  const setActiveSession = useSessionStore((s) => s.setActiveSession);

  return useCallback(
    async (options: {
      name: string;
      workingDirectory: string;
      type?: 'standalone' | 'team-member';
      teamId?: string;
      role?: string;
    }) => {
      const sessionId = await window.api.session.create(options);

      addSession({
        id: sessionId,
        name: options.name,
        type: options.type ?? 'standalone',
        teamId: options.teamId,
        role: options.role,
        status: 'idle',
        workingDirectory: options.workingDirectory,
        createdAt: Date.now(),
      });

      setActiveSession(sessionId);
      return sessionId;
    },
    [addSession, setActiveSession],
  );
}
