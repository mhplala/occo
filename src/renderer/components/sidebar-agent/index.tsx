import { MessageSquare, Plus, Users } from 'lucide-react';
import { useSessionStore } from '../../stores/sessionStore';
import type { SessionInfo } from '@shared/types';
import { AgentItem } from './AgentItem';
import { TeamGroup } from './TeamGroup';

export function SidebarAgent() {
  const teams = useSessionStore((s) => s.teams);
  const standaloneSessions = useSessionStore((s) => {
    const result: SessionInfo[] = [];
    for (const [, session] of s.sessions) {
      if (session.info.type === 'standalone') {
        result.push(session.info);
      }
    }
    return result;
  });
  const teamList = Array.from(teams.values());
  const hasContent = teamList.length > 0 || standaloneSessions.length > 0;

  return (
    <div className="h-full flex flex-col bg-[var(--background)] select-none">
      {/* Header */}
      <div className="h-10 flex items-center justify-between px-3 border-b border-[var(--border)] shrink-0">
        <span className="text-[11px] font-semibold uppercase tracking-wider text-[var(--muted-foreground)]">
          Agents
        </span>
        <div className="flex items-center gap-0.5">
          <button
            className="p-1 rounded hover:bg-[var(--muted)] text-[var(--muted-foreground)] hover:text-[var(--foreground)] transition-colors"
            title="New Session"
          >
            <Plus size={14} />
          </button>
          <button
            className="p-1 rounded hover:bg-[var(--muted)] text-[var(--muted-foreground)] hover:text-[var(--foreground)] transition-colors"
            title="New Team"
          >
            <Users size={14} />
          </button>
        </div>
      </div>

      {/* Content */}
      <div className="flex-1 overflow-y-auto">
        {hasContent ? (
          <>
            {/* Teams */}
            {teamList.length > 0 && (
              <div className="py-0.5">
                <div className="flex items-center gap-1.5 px-3 py-[3px] text-[11px] font-semibold uppercase tracking-wider text-[var(--muted-foreground)]">
                  <Users size={10} className="shrink-0" />
                  Teams
                </div>
                {teamList.map((team) => (
                  <TeamGroup key={team.id} team={team} />
                ))}
              </div>
            )}

            {/* Standalone sessions */}
            {standaloneSessions.length > 0 && (
              <div className="py-0.5">
                <div className="flex items-center gap-1.5 px-3 py-[3px] text-[11px] font-semibold uppercase tracking-wider text-[var(--muted-foreground)]">
                  <MessageSquare size={10} className="shrink-0" />
                  Sessions
                </div>
                {standaloneSessions.map((session) => (
                  <AgentItem key={session.id} session={session} />
                ))}
              </div>
            )}
          </>
        ) : (
          /* Empty state */
          <div className="flex flex-col items-center justify-center pt-12 pb-8 px-4 text-center">
            <MessageSquare size={28} className="text-[var(--muted-foreground)] mb-2 opacity-30" />
            <p className="text-[11px] text-[var(--muted-foreground)] mb-3 leading-relaxed">
              Start a conversation
              <br />
              with Claude
            </p>
            <button className="flex items-center gap-1.5 px-3 py-1.5 text-[11px] rounded-md bg-[var(--primary)] text-[var(--primary-foreground)] hover:opacity-90 transition-opacity">
              <Plus size={12} />
              New Session
            </button>
          </div>
        )}
      </div>
    </div>
  );
}
