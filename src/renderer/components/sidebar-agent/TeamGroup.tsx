import { useState, useMemo } from 'react';
import { ChevronRight, ChevronDown, Users } from 'lucide-react';
import type { TeamInfo, SessionInfo } from '@shared/types';
import { useSessionStore } from '../../stores/sessionStore';
import { AgentItem } from './AgentItem';

interface TeamGroupProps {
  team: TeamInfo;
}

export function TeamGroup({ team }: TeamGroupProps) {
  const [expanded, setExpanded] = useState(true);
  const [hovered, setHovered] = useState(false);
  const sessions = useSessionStore((s) => s.sessions);
  const members = useMemo(() => {
    return team.members
      .map((id) => sessions.get(id)?.info)
      .filter((info): info is SessionInfo => !!info);
  }, [sessions, team.members]);
  const runningCount = members.filter((m) => m.status === 'running').length;

  return (
    <div>
      <button
        onClick={() => setExpanded((e) => !e)}
        onMouseEnter={() => setHovered(true)}
        onMouseLeave={() => setHovered(false)}
        style={{
          display: 'flex',
          alignItems: 'center',
          gap: '4px',
          width: '100%',
          padding: '8px',
          textAlign: 'left',
          border: 'none',
          borderRadius: '6px',
          cursor: 'pointer',
          transition: 'background 0.15s ease',
          background: hovered ? 'var(--sidebar-hover)' : 'transparent',
          color: 'inherit',
        }}
      >
        {expanded ? (
          <ChevronDown size={10} style={{ color: 'var(--muted-foreground)', flexShrink: 0 }} />
        ) : (
          <ChevronRight size={10} style={{ color: 'var(--muted-foreground)', flexShrink: 0 }} />
        )}
        <Users size={12} style={{ color: 'var(--primary)', flexShrink: 0 }} />
        <span style={{
          fontSize: '12px',
          fontWeight: 500,
          overflow: 'hidden',
          textOverflow: 'ellipsis',
          whiteSpace: 'nowrap',
          flex: 1,
        }}>{team.name}</span>
        <span style={{
          fontSize: '10px',
          color: 'var(--text-tertiary)',
          fontFamily: "'SF Mono', monospace",
          fontVariantNumeric: 'tabular-nums',
        }}>
          {runningCount}/{members.length}
        </span>
      </button>
      {expanded && (
        <div style={{ paddingLeft: '16px', marginTop: '1px' }}>
          {members.map((member) => (
            <AgentItem key={member.id} session={member} />
          ))}
        </div>
      )}
    </div>
  );
}
