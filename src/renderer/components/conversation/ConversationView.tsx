import { useEffect, useRef } from 'react';
import { MessageBubble } from './MessageBubble';
import { ThinkingBlock } from './ThinkingBlock';
import { InputBar } from './InputBar';
import { useSessionStore } from '../../stores/sessionStore';

export function ConversationView() {
  const activeSessionId = useSessionStore((s) => s.activeSessionId);
  const session = useSessionStore((s) =>
    activeSessionId ? s.sessions.get(activeSessionId) : undefined
  );
  const messages = useSessionStore((s) => {
    if (!activeSessionId) return [];
    return s.sessions.get(activeSessionId)?.messages ?? [];
  });
  const scrollRef = useRef<HTMLDivElement>(null);

  const isRunning = session?.info.status === 'running';

  // Auto-scroll to bottom on new messages
  useEffect(() => {
    if (scrollRef.current) {
      scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
    }
  }, [messages.length]);

  const handleSend = (_message: string) => {
    // Will be connected to IPC in integration phase
  };

  const handleStop = () => {
    // Will be connected to IPC in integration phase
  };

  return (
    <div className="h-full flex flex-col">
      {/* Messages */}
      <div ref={scrollRef} className="flex-1 overflow-y-auto">
        {messages.length === 0 ? (
          <div className="flex items-center justify-center h-full text-sm text-[var(--muted-foreground)]">
            Start a conversation...
          </div>
        ) : (
          <div className="divide-y divide-[var(--border)]">
            {messages.map((msg) => (
              <MessageBubble key={msg.id} message={msg} />
            ))}
            {isRunning && (
              <div className="px-4 py-3">
                <ThinkingBlock />
              </div>
            )}
          </div>
        )}
      </div>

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
