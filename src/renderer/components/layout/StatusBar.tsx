import { useMemo } from 'react';
import { Circle, GitBranch, Folder, Cpu } from 'lucide-react';
import { useSessionStore } from '../../stores/sessionStore';
import { useFileStore } from '../../stores/fileStore';

export function StatusBar() {
  const sessions = useSessionStore((s) => s.sessions);
  const activeSessionId = useSessionStore((s) => s.activeSessionId);
  const activeSession = useMemo(
    () => (activeSessionId ? sessions.get(activeSessionId) : undefined),
    [sessions, activeSessionId]
  );
  const workingDirectory = useFileStore((s) => s.workingDirectory);

  const agentCount = sessions.size;
  const runningCount = useMemo(
    () => Array.from(sessions.values()).filter((s) => s.info.status === 'running').length,
    [sessions]
  );

  const statusText = activeSession
    ? activeSession.info.status === 'running'
      ? 'Running'
      : activeSession.info.status === 'idle'
        ? 'Idle'
        : activeSession.info.status
    : 'Ready';

  const isRunning = activeSession?.info.status === 'running';

  return (
    <div
      className="shrink-0 border-t border-[var(--border-subtle)]"
      style={{
        height: '28px',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'space-between',
        padding: '0 12px',
        fontSize: '10px',
        userSelect: 'none',
        background: 'linear-gradient(180deg, var(--statusbar-from) 0%, var(--statusbar-to) 100%)',
        color: 'var(--muted-foreground)',
      }}
    >
      {/* Left */}
      <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
        <span style={{ display: 'flex', alignItems: 'center', gap: '4px', color: 'var(--text-secondary)' }}>
          <GitBranch size={10} />
          <span style={{ fontWeight: 500 }}>main</span>
        </span>
        {workingDirectory && (
          <span style={{ display: 'flex', alignItems: 'center', gap: '4px', color: 'var(--text-tertiary)' }}>
            <Folder size={10} />
            {workingDirectory.split('/').pop()}
          </span>
        )}
      </div>
      {/* Right */}
      <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
        <span style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
          <Circle
            size={6}
            style={{
              fill: isRunning
                ? 'var(--status-running)'
                : activeSession
                  ? 'var(--status-idle)'
                  : 'var(--text-quaternary)',
              color: isRunning
                ? 'var(--status-running)'
                : activeSession
                  ? 'var(--status-idle)'
                  : 'var(--text-quaternary)',
            }}
          />
          <span style={{ fontWeight: 500 }}>{statusText}</span>
        </span>
        <span style={{ display: 'flex', alignItems: 'center', gap: '4px', color: 'var(--text-tertiary)' }}>
          <Cpu size={10} />
          {runningCount > 0 ? `${runningCount}/${agentCount}` : `${agentCount}`} agents
        </span>
      </div>
    </div>
  );
}
