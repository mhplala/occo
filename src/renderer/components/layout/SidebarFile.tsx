import { Files } from 'lucide-react';

export function SidebarFile() {
  return (
    <div className="h-full flex flex-col bg-[var(--card)]">
      <div className="h-10 flex items-center gap-2 px-3 text-xs font-semibold uppercase tracking-wider text-[var(--muted-foreground)] border-b border-[var(--border)]">
        <Files size={14} />
        <span>Explorer</span>
      </div>
      <div className="flex-1 flex items-center justify-center text-sm text-[var(--muted-foreground)]">
        No folder open
      </div>
    </div>
  );
}
