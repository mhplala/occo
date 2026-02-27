import { cn } from '../../lib/utils';

interface ResizeHandleProps {
  onMouseDown: (e: React.MouseEvent) => void;
  className?: string;
}

export function ResizeHandle({ onMouseDown, className }: ResizeHandleProps) {
  return (
    <div
      onMouseDown={onMouseDown}
      className={cn(
        'w-[1px] shrink-0 cursor-col-resize bg-[var(--border)] hover:bg-[var(--primary)] active:bg-[var(--primary)] transition-colors relative',
        'before:content-[""] before:absolute before:inset-y-0 before:-left-1 before:-right-1',
        className
      )}
    />
  );
}
