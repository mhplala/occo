import { MessageSquare, Plus, Users } from 'lucide-react';

export function SidebarAgent() {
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

      {/* Agent list */}
      <div className="flex-1 overflow-y-auto py-0.5">
        {/* Teams section */}
        <div className="px-1">
          <div className="flex items-center gap-1.5 px-2 py-[3px] text-[11px] font-semibold uppercase tracking-wider text-[var(--muted-foreground)]">
            <Users size={10} className="shrink-0" />
            Teams
          </div>
          <p className="pl-6 pr-2 py-1 text-[11px] text-[var(--muted-foreground)]">
            No active teams
          </p>
        </div>

        {/* Standalone sessions */}
        <div className="px-1 mt-0.5">
          <div className="flex items-center gap-1.5 px-2 py-[3px] text-[11px] font-semibold uppercase tracking-wider text-[var(--muted-foreground)]">
            <MessageSquare size={10} className="shrink-0" />
            Sessions
          </div>
          <p className="pl-6 pr-2 py-1 text-[11px] text-[var(--muted-foreground)]">
            No active sessions
          </p>
        </div>

        {/* Empty state CTA */}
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
      </div>
    </div>
  );
}
