import { Brain } from 'lucide-react';

export function ThinkingBlock() {
  return (
    <div className="flex items-center gap-2 px-3 py-2 rounded-lg bg-[var(--muted)] border border-[var(--border)]">
      <Brain size={14} className="text-[var(--primary)] shrink-0 animate-pulse" />
      <span className="text-xs text-[var(--muted-foreground)] italic">Thinking...</span>
    </div>
  );
}
