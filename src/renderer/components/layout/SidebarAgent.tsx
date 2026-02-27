import { MessageSquare } from 'lucide-react';

export function SidebarAgent() {
  return (
    <div className="h-full flex flex-col bg-[var(--background)]">
      <div className="h-10 flex items-center gap-2 px-3 text-xs font-semibold uppercase tracking-wider text-[var(--muted-foreground)] border-b border-[var(--border)]">
        <MessageSquare size={14} />
        <span>Agents</span>
      </div>
      <div className="flex-1 flex items-center justify-center text-sm text-[var(--muted-foreground)]">
        No sessions
      </div>
    </div>
  );
}
