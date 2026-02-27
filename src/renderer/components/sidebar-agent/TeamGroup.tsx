import { useState } from 'react';
import { ChevronRight, ChevronDown, Users } from 'lucide-react';
import type { TeamInfo, SessionInfo } from '@shared/types';
import { useSessionStore } from '../../stores/sessionStore';
import { AgentItem } from './AgentItem';

interface TeamGroupProps {
  team: TeamInfo;
}

export function TeamGroup({ team }: TeamGroupProps) {
  const [expanded, setExpanded] = useState(true);
  const members = useSessionStore((s) => {
    return team.members
      .map((id) => s.sessions.get(id)?.info)
      .filter((info): info is SessionInfo => !!info);
  });
  const runningCount = members.filter((m) => m.status === 'running').length;

  return (
    <div>
      <button
        onClick={() => setExpanded((e) => !e)}
        className="flex items-center gap-1.5 w-full px-3 py-1 text-left hover:bg-[var(--muted)] transition-colors"
      >
        {expanded ? (
          <ChevronDown size={10} className="text-[var(--muted-foreground)] shrink-0" />
        ) : (
          <ChevronRight size={10} className="text-[var(--muted-foreground)] shrink-0" />
        )}
        <Users size={12} className="text-[var(--primary)] shrink-0" />
        <span className="text-[12px] font-medium truncate flex-1">{team.name}</span>
        <span className="text-[10px] text-[var(--muted-foreground)]">
          {runningCount}/{members.length}
        </span>
      </button>
      {expanded && (
        <div className="pl-2">
          {members.map((member) => (
            <AgentItem key={member.id} session={member} />
          ))}
        </div>
      )}
    </div>
  );
}
