import { useEffect, useCallback } from 'react';
import { useSessionStore } from '../stores/sessionStore';
import { useUIStore } from '../stores/uiStore';
import type { CLIEvent, CLIStreamEvent, SessionStatus, ChatMessage } from '../../shared/types';

// Subscribe to session events from main process
export function useSessionEventListener() {
  const addMessage = useSessionStore((s) => s.addMessage);
  const updateMessage = useSessionStore((s) => s.updateMessage);
  const updateSessionStatus = useSessionStore((s) => s.updateSessionStatus);
  const updateSessionPreview = useSessionStore((s) => s.updateSessionPreview);
  const updateSessionMeta = useSessionStore((s) => s.updateSessionMeta);

  useEffect(() => {
    // Listen for new ChatMessage objects pushed from main process
    const unsubMessage = window.api.session.onMessage((msg: ChatMessage) => {
      console.log(`[renderer:onMessage] role=${msg.role} session=${msg.sessionId.slice(0, 8)} blocks=${msg.content.map(b => b.type).join(',')}`);
      addMessage(msg.sessionId, msg);

      // Update preview for assistant text messages
      if (msg.role === 'assistant') {
        const textBlock = msg.content.find((b) => b.type === 'text');
        if (textBlock && 'text' in textBlock) {
          updateSessionPreview(msg.sessionId, textBlock.text.slice(0, 100));
        }
      }
    });

    // Listen for message updates (accumulated assistant content blocks)
    const unsubMessageUpdate = window.api.session.onMessageUpdate((msg: ChatMessage) => {
      console.log(`[renderer:onMessageUpdate] role=${msg.role} session=${msg.sessionId.slice(0, 8)} blocks=${msg.content.length}`);
      updateMessage(msg.sessionId, msg);

      // Update preview with latest text
      if (msg.role === 'assistant') {
        const textBlock = msg.content.find((b) => b.type === 'text');
        if (textBlock && 'text' in textBlock) {
          updateSessionPreview(msg.sessionId, textBlock.text.slice(0, 100));
        }
      }
    });

    // Listen for raw events — extract metadata (model, usage, tool activity)
    const unsubEvent = window.api.session.onEvent((sessionId: string, event: CLIEvent) => {
      if (event.type === 'result') {
        // result event = one agentic turn is done. Clear tool state and mark idle.
        updateSessionMeta(sessionId, {
          totalCostUsd: event.total_cost_usd,
          currentToolName: undefined,
          lastToolOutput: undefined,
          lastEventAt: Date.now(),
        });
        updateSessionStatus(sessionId, 'idle');
      } else if (event.type === 'system' && event.subtype === 'init') {
        if (event.model) {
          updateSessionMeta(sessionId, { model: event.model });
        }
      } else if (event.type === 'stream_event') {
        // Real-time streaming events from --include-partial-messages
        const streamEvt = (event as CLIStreamEvent).event;

        if (streamEvt.type === 'content_block_start' && streamEvt.content_block) {
          // New content block starting — detect tool_use to show tool name
          const block = streamEvt.content_block;
          if (block.type === 'tool_use') {
            updateSessionMeta(sessionId, {
              currentToolName: block.name,
              lastToolOutput: undefined,
              lastEventAt: Date.now(),
            });
          }
        } else if (streamEvt.type === 'content_block_delta') {
          // Activity heartbeat — update lastEventAt so ThinkingBlock stays green
          updateSessionMeta(sessionId, { lastEventAt: Date.now() });
        } else if (streamEvt.type === 'message_delta') {
          // message_delta contains usage for this API call
          const usage = streamEvt.usage;
          if (usage) {
            const currentMeta = useSessionStore.getState().sessions.get(sessionId)?.meta;
            updateSessionMeta(sessionId, {
              totalInputTokens: (currentMeta?.totalInputTokens ?? 0) + usage.input_tokens,
              totalOutputTokens: (currentMeta?.totalOutputTokens ?? 0) + usage.output_tokens,
              lastEventAt: Date.now(),
            });
          }
        }
      } else if (event.type === 'assistant') {
        // Authoritative assistant event — update activity timestamp.
        // Token usage is already tracked via stream_event message_delta,
        // so we don't accumulate from assistant events (they contain totals, not deltas).
        updateSessionMeta(sessionId, { lastEventAt: Date.now() });

        // Track tool results (tool_result blocks indicate a tool finished)
        const content = event.message.content;
        const toolResult = content.find((b) => b.type === 'tool_result');
        if (toolResult && toolResult.type === 'tool_result') {
          const summary = toolResult.content.slice(0, 60);
          updateSessionMeta(sessionId, {
            currentToolName: undefined,
            lastToolOutput: summary,
          });
        }
      }
    });

    const unsubStatus = window.api.session.onStatus((sessionId: string, status: string) => {
      updateSessionStatus(sessionId, status as SessionStatus);
    });

    return () => {
      unsubMessage();
      unsubMessageUpdate();
      unsubEvent();
      unsubStatus();
    };
  }, [addMessage, updateMessage, updateSessionStatus, updateSessionPreview, updateSessionMeta]);
}

// Hook for sending messages to a session
export function useSendMessage() {
  const addMessage = useSessionStore((s) => s.addMessage);
  const updateSessionStatus = useSessionStore((s) => s.updateSessionStatus);
  const updateSessionMeta = useSessionStore((s) => s.updateSessionMeta);

  return useCallback(
    async (sessionId: string, message: string) => {
      // Mark as running immediately to prevent duplicate sends
      updateSessionStatus(sessionId, 'running');
      // Clear stale tool state from previous turn so ThinkingBlock starts fresh
      updateSessionMeta(sessionId, { currentToolName: undefined, lastToolOutput: undefined });
      // Reset auto-follow so preview panel tracks file ops in this new turn
      useUIStore.getState().setPreviewAutoFollow(true);
      // Send to main process — returns the persisted user message
      const userMsg: ChatMessage = await window.api.session.send(sessionId, message);
      addMessage(sessionId, userMsg);
    },
    [addMessage, updateSessionStatus, updateSessionMeta],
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
