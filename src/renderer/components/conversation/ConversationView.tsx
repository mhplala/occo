import { useEffect, useRef, useCallback, useMemo, useState } from 'react';
import { MessageBubble } from './MessageBubble';
import { ThinkingBlock } from './ThinkingBlock';
import { InputBar } from './InputBar';
import { AskUserQuestionPanel } from './AskUserQuestionPanel';
import { useSessionStore } from '../../stores/sessionStore';
import { useSendMessage } from '../../hooks/useSession';
import type { ChatMessage, ContentBlock } from '@shared/types';

const EMPTY_MESSAGES: ChatMessage[] = [];

export function ConversationView() {
  const activeSessionId = useSessionStore((s) => s.activeSessionId);
  const sessions = useSessionStore((s) => s.sessions);
  const session = useMemo(
    () => (activeSessionId ? sessions.get(activeSessionId) : undefined),
    [sessions, activeSessionId]
  );
  const messages = session?.messages ?? EMPTY_MESSAGES;
  const scrollRef = useRef<HTMLDivElement>(null);
  const sendMessage = useSendMessage();
  const updateSessionStatus = useSessionStore((s) => s.updateSessionStatus);

  const isRunning = session?.info.status === 'running';
  const [dismissedQuestionId, setDismissedQuestionId] = useState<string | null>(null);

  // Reset dismissed question state when switching sessions
  useEffect(() => {
    setDismissedQuestionId(null);
  }, [activeSessionId]);

  // Detect pending AskUserQuestion (tool_use with no matching tool_result)
  const pendingQuestion = useMemo(() => {
    if (!messages.length) return null;
    // Collect all tool_result ids for quick lookup
    const answeredIds = new Set<string>();
    for (const msg of messages) {
      for (const block of msg.content) {
        if (block.type === 'tool_result') answeredIds.add(block.tool_use_id);
      }
    }
    // Find last unanswered AskUserQuestion
    for (let i = messages.length - 1; i >= 0; i--) {
      const msg = messages[i];
      for (let j = msg.content.length - 1; j >= 0; j--) {
        const block = msg.content[j];
        if (
          block.type === 'tool_use' &&
          block.name === 'AskUserQuestion' &&
          !answeredIds.has(block.id)
        ) {
          const input = block.input as { questions?: Array<{
            question: string;
            header?: string;
            options: Array<{ label: string; description?: string }>;
            multiSelect?: boolean;
          }> };
          if (input.questions?.length) return { id: block.id, questions: input.questions };
        }
      }
    }
    return null;
  }, [messages]);

  // Lazy-load messages from database when switching to a session
  useEffect(() => {
    if (activeSessionId && session && session.messages.length === 0) {
      useSessionStore.getState().loadSessionMessages(activeSessionId);
    }
  }, [activeSessionId, session]);

  // Auto-scroll to bottom on new messages or content updates
  const lastMsg = messages[messages.length - 1];
  const scrollTrigger = lastMsg
    ? `${lastMsg.id}:${lastMsg.content.length}`
    : '';

  useEffect(() => {
    if (scrollRef.current) {
      scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
    }
  }, [scrollTrigger]);

  const handleSend = useCallback(
    (message: string) => {
      if (!activeSessionId) return;
      sendMessage(activeSessionId, message);
    },
    [activeSessionId, sendMessage]
  );

  const updateSessionMeta = useSessionStore((s) => s.updateSessionMeta);

  const handleStop = useCallback(() => {
    if (!activeSessionId) return;
    window.api.session.stop(activeSessionId);
    updateSessionStatus(activeSessionId, 'idle');
    // Clear stale tool state so ThinkingBlock doesn't show old tool name on next turn
    updateSessionMeta(activeSessionId, { currentToolName: undefined, lastToolOutput: undefined });
  }, [activeSessionId, updateSessionStatus, updateSessionMeta]);

  return (
    <div style={{ height: '100%', display: 'flex', flexDirection: 'column', background: 'var(--background)' }}>
      {/* Messages */}
      <div ref={scrollRef} style={{ flex: 1, overflowY: 'auto' }}>
        {messages.length === 0 ? (
          <div style={{
            display: 'flex',
            flexDirection: 'column',
            alignItems: 'center',
            justifyContent: 'center',
            height: '100%',
            textAlign: 'center',
            padding: '32px',
          }}>
            <div style={{
              width: '48px',
              height: '48px',
              borderRadius: '16px',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              marginBottom: '16px',
              background: 'var(--primary-muted)',
            }}>
              <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="var(--primary)" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round">
                <path d="M12 8V4H8" />
                <rect width="16" height="12" x="4" y="8" rx="2" />
                <path d="M2 14h2" />
                <path d="M20 14h2" />
                <path d="M15 13v2" />
                <path d="M9 13v2" />
              </svg>
            </div>
            <p style={{
              fontSize: '13px',
              fontWeight: 600,
              color: 'var(--foreground)',
              marginBottom: '4px',
            }}>
              Start a conversation
            </p>
            <p style={{
              fontSize: '12px',
              color: 'var(--text-tertiary)',
              lineHeight: 1.5,
              maxWidth: '240px',
            }}>
              Send a message to begin working with Claude
            </p>
          </div>
        ) : (
          <div style={{ maxWidth: '768px', margin: '0 auto', paddingTop: '8px', paddingBottom: '16px' }}>
            {messages.map((msg, i) => (
              <div key={msg.id} style={i > 0 ? { marginTop: '4px' } : undefined}>
                <MessageBubble message={msg} />
              </div>
            ))}
            {isRunning && (
              <div style={{ padding: '8px 20px 4px' }}>
                <ThinkingBlock toolName={session?.meta.currentToolName} lastEventAt={session?.meta.lastEventAt} />
              </div>
            )}
          </div>
        )}
      </div>

      {/* AskUserQuestion panel */}
      {pendingQuestion && pendingQuestion.id !== dismissedQuestionId && (
        <AskUserQuestionPanel
          questions={pendingQuestion.questions}
          onAnswer={(answer) => {
            if (!activeSessionId) return;
            setDismissedQuestionId(pendingQuestion.id);
            // Use dedicated answer API — appends tool_result instead of creating a user message
            updateSessionStatus(activeSessionId, 'running');
            window.api.session.answer(activeSessionId, pendingQuestion.id, answer);
          }}
        />
      )}

      {/* Input */}
      <InputBar
        onSend={handleSend}
        onStop={handleStop}
        isRunning={isRunning}
        disabled={!activeSessionId}
      />
    </div>
  );
}
