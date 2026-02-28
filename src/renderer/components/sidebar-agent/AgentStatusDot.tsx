import type { SessionStatus } from '@shared/types';

const STATUS_COLORS: Record<SessionStatus, string> = {
  running: 'var(--status-running)',
  idle: 'var(--status-idle)',
  stopped: 'var(--status-stopped)',
  error: 'var(--status-error)',
};

export function AgentStatusDot({ status, size = 8 }: { status: SessionStatus; size?: number }) {
  const color = STATUS_COLORS[status];
  const shouldAnimate = status === 'running';

  return (
    <span style={{
      position: 'relative',
      display: 'inline-flex',
      flexShrink: 0,
      width: size,
      height: size,
    }}>
      <span style={{
        position: 'absolute',
        inset: 0,
        borderRadius: '9999px',
        background: color,
        boxShadow: status === 'running' || status === 'error'
          ? `0 0 0 2px color-mix(in srgb, ${color} 30%, transparent)`
          : undefined,
      }} />
      {shouldAnimate && (
        <span style={{
          position: 'absolute',
          inset: 0,
          borderRadius: '9999px',
          background: color,
          opacity: 0.3,
          animation: 'subtle-pulse 2s ease-in-out infinite',
        }} />
      )}
    </span>
  );
}
