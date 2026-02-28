import { useState } from 'react';
import type { SessionInfo } from '@shared/types';
import { AgentStatusDot } from './AgentStatusDot';
import { useSessionStore } from '../../stores/sessionStore';
import { useFileStore } from '../../stores/fileStore';

interface AgentItemProps {
  session: SessionInfo;
}

export function AgentItem({ session }: AgentItemProps) {
  const activeSessionId = useSessionStore((s) => s.activeSessionId);
  const setActiveSession = useSessionStore((s) => s.setActiveSession);
  const isActive = session.id === activeSessionId;
  const [hovered, setHovered] = useState(false);

  return (
    <button
      onClick={() => {
        setActiveSession(session.id);
        if (session.workingDirectory) {
          useFileStore.getState().setWorkingDirectory(session.workingDirectory);
        }
      }}
      onMouseEnter={() => setHovered(true)}
      onMouseLeave={() => setHovered(false)}
      style={{
        display: 'flex',
        alignItems: 'center',
        gap: '8px',
        width: '100%',
        padding: '8px',
        textAlign: 'left',
        borderRadius: '6px',
        border: 'none',
        cursor: 'pointer',
        transition: 'background 0.15s ease',
        background: isActive
          ? 'var(--muted)'
          : hovered
            ? 'var(--sidebar-hover)'
            : 'transparent',
      }}
    >
      <AgentStatusDot status={session.status} />
      <div style={{ flex: 1, minWidth: 0 }}>
        <div style={{
          fontSize: '12px',
          fontWeight: isActive ? 500 : 400,
          color: isActive ? 'var(--foreground)' : 'var(--muted-foreground)',
          overflow: 'hidden',
          textOverflow: 'ellipsis',
          whiteSpace: 'nowrap',
          lineHeight: 1.3,
        }}>
          {session.role ?? session.name}
        </div>
        {session.lastMessagePreview && (
          <div style={{
            fontSize: '10px',
            color: 'var(--text-quaternary)',
            overflow: 'hidden',
            textOverflow: 'ellipsis',
            whiteSpace: 'nowrap',
            marginTop: '2px',
            lineHeight: 1.3,
          }}>
            {session.lastMessagePreview}
          </div>
        )}
      </div>
    </button>
  );
}
