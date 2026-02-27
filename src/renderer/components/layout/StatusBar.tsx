import { Circle, GitBranch } from 'lucide-react';

export function StatusBar() {
  return (
    <div className="h-6 flex items-center justify-between px-2 bg-[var(--primary)] text-[var(--primary-foreground)] text-[11px] select-none shrink-0">
      {/* Left */}
      <div className="flex items-center gap-3">
        <span className="flex items-center gap-1">
          <GitBranch size={12} />
          main
        </span>
      </div>
      {/* Right */}
      <div className="flex items-center gap-3">
        <span className="flex items-center gap-1">
          <Circle size={7} className="fill-current opacity-60" />
          No active session
        </span>
        <span>0 agents</span>
      </div>
    </div>
  );
}
