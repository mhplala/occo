import { useMemo } from 'react';
import { MessageSquare, Plus, Users, Sparkles } from 'lucide-react';
import { useSessionStore } from '../../stores/sessionStore';
import { AgentItem } from './AgentItem';
import { TeamGroup } from './TeamGroup';
import { getOpenDialog } from '../../App';

export function SidebarAgent() {
  const sessions = useSessionStore((s) => s.sessions);
  const teams = useSessionStore((s) => s.teams);

  const standaloneSessions = useMemo(() => {
    return Array.from(sessions.values())
      .filter((s) => s.info.type === 'standalone')
      .map((s) => s.info);
  }, [sessions]);

  const teamList = useMemo(() => Array.from(teams.values()), [teams]);
  const hasContent = teamList.length > 0 || standaloneSessions.length > 0;

  return (
    <div style={{ height: '100%', display: 'flex', flexDirection: 'column', userSelect: 'none', overflow: 'hidden' }}>
      {/* Header */}
      <div style={{ height: '40px', display: 'flex', alignItems: 'center', justifyContent: 'space-between', padding: '0 12px', flexShrink: 0 }}>
        <span className="text-[10px] font-semibold uppercase tracking-[0.05em] text-[var(--text-tertiary)]">
          Agents
        </span>
        <div className="flex items-center gap-0.5">
          <button
            onClick={() => getOpenDialog()('new-session')}
            className="w-7 h-7 flex items-center justify-center rounded-md hover:bg-[var(--muted)] text-[var(--muted-foreground)] hover:text-[var(--foreground)] transition-all"
            title="New Session (Cmd+N)"
          >
            <Plus size={14} />
          </button>
          <button
            onClick={() => getOpenDialog()('new-team')}
            className="w-7 h-7 flex items-center justify-center rounded-md hover:bg-[var(--muted)] text-[var(--muted-foreground)] hover:text-[var(--foreground)] transition-all"
            title="New Team (Cmd+Shift+N)"
          >
            <Users size={14} />
          </button>
        </div>
      </div>

      {/* Content */}
      <div style={{ flex: 1, overflowY: 'auto', padding: '0 8px' }}>
        {hasContent ? (
          <div className="space-y-3 py-1">
            {/* Teams */}
            {teamList.length > 0 && (
              <div>
                <div className="flex items-center gap-1 px-2 pt-2 pb-1 text-[10px] font-semibold uppercase tracking-[0.05em] text-[var(--text-tertiary)]">
                  <Users size={10} className="shrink-0 text-[var(--text-tertiary)]" />
                  Teams
                </div>
                <div className="space-y-px">
                  {teamList.map((team) => (
                    <TeamGroup key={team.id} team={team} />
                  ))}
                </div>
              </div>
            )}

            {/* Standalone sessions */}
            {standaloneSessions.length > 0 && (
              <div>
                <div className="flex items-center gap-1 px-2 pt-2 pb-1 text-[10px] font-semibold uppercase tracking-[0.05em] text-[var(--text-tertiary)]">
                  <MessageSquare size={10} className="shrink-0 text-[var(--text-tertiary)]" />
                  Sessions
                </div>
                <div className="space-y-px">
                  {standaloneSessions.map((session) => (
                    <AgentItem key={session.id} session={session} />
                  ))}
                </div>
              </div>
            )}
          </div>
        ) : (
          /* Empty state — inviting design */
          <div className="flex flex-col items-center justify-center pt-12 pb-8 px-4 text-center">
            <div className="w-12 h-12 rounded-xl bg-[var(--primary-muted)] flex items-center justify-center mb-4">
              <Sparkles size={20} className="text-[var(--primary)]" />
            </div>
            <p className="text-[12px] font-semibold text-[var(--foreground)] mb-1">
              No active sessions
            </p>
            <p className="text-[11px] text-[var(--text-tertiary)] mb-4 leading-relaxed">
              Start a conversation with Claude
            </p>
            <button
              onClick={() => getOpenDialog()('new-session')}
              className="inline-flex items-center bg-[var(--primary)] text-[var(--primary-foreground)] hover:bg-[var(--primary-hover)] transition-colors"
              style={{ gap: 4, height: 24, paddingLeft: 8, paddingRight: 8, fontSize: 11, fontWeight: 500, borderRadius: 4 }}
            >
              <Plus size={11} />
              New Session
            </button>
          </div>
        )}
      </div>
    </div>
  );
}
