import { Circle } from 'lucide-react';

export function StatusBar() {
  return (
    <div className="h-7 flex items-center justify-between px-3 bg-[var(--card)] border-t border-[var(--border)] text-xs text-[var(--muted-foreground)] select-none">
      <div className="flex items-center gap-3">
        <span className="flex items-center gap-1">
          <Circle size={8} className="fill-[var(--accent)] text-[var(--accent)]" />
          Ready
        </span>
      </div>
      <div className="flex items-center gap-3">
        <span>0 agents</span>
      </div>
    </div>
  );
}
