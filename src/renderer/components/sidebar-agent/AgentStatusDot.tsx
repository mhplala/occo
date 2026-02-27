import type { SessionStatus } from '@shared/types';
import { cn } from '../../lib/utils';

const STATUS_STYLES: Record<SessionStatus, { color: string; animate: boolean }> = {
  running: { color: 'bg-[var(--status-running)]', animate: true },
  idle: { color: 'bg-[var(--status-idle)]', animate: false },
  stopped: { color: 'bg-[var(--status-stopped)]', animate: false },
  error: { color: 'bg-[var(--status-error)]', animate: false },
};

export function AgentStatusDot({ status, size = 7 }: { status: SessionStatus; size?: number }) {
  const { color, animate } = STATUS_STYLES[status];
  return (
    <span className="relative inline-flex shrink-0" style={{ width: size, height: size }}>
      <span className={cn('absolute inset-0 rounded-full', color)} />
      {animate && (
        <span className={cn('absolute inset-0 rounded-full animate-ping opacity-40', color)} />
      )}
    </span>
  );
}
