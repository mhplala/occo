import type { SessionInfo } from '@shared/types';
import { cn } from '../../lib/utils';
import { AgentStatusDot } from './AgentStatusDot';
import { useSessionStore } from '../../stores/sessionStore';

interface AgentItemProps {
  session: SessionInfo;
}

export function AgentItem({ session }: AgentItemProps) {
  const activeSessionId = useSessionStore((s) => s.activeSessionId);
  const setActiveSession = useSessionStore((s) => s.setActiveSession);
  const isActive = session.id === activeSessionId;

  return (
    <button
      onClick={() => setActiveSession(session.id)}
      className={cn(
        'flex items-center gap-2 w-full px-3 py-1.5 text-left hover:bg-[var(--muted)] transition-colors rounded-sm mx-1',
        isActive && 'bg-[var(--muted)]'
      )}
      style={{ width: 'calc(100% - 8px)' }}
    >
      <AgentStatusDot status={session.status} />
      <div className="flex-1 min-w-0">
        <div className={cn(
          'text-[12px] truncate',
          isActive ? 'text-[var(--foreground)]' : 'text-[var(--muted-foreground)]'
        )}>
          {session.role ?? session.name}
        </div>
        {session.lastMessagePreview && (
          <div className="text-[10px] text-[var(--muted-foreground)] truncate opacity-70">
            {session.lastMessagePreview}
          </div>
        )}
      </div>
    </button>
  );
}
